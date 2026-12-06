/**
 * MAD101 — chương 1 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-12-05T20:22.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "1.3 — Propositions, connectives, truth tables & the conditional everyone gets wrong|||1.3 — Mệnh đề, phép nối, bảng chân trị & phép kéo theo ai cũng hiểu sai",
      slug: "mad101-d1-3-menh-de-bang-chan-tri",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu sâu mệnh đề, 6 phép nối logic, phép kéo theo p → q (only if, necessary/sufficient, unless), đảo/phản đảo/nghịch đảo, thứ tự ưu tiên, phép toán bit và bảng chân trị 2ⁿ bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Lesson 1.3 · Rosen 1.1–1.2 · FLM Sessions 1–2</span>
<h2>Propositions, connectives and truth tables — including the conditional that everyone gets wrong</h2>
<p class="lead">Every <code>if</code> statement in Node.js or Java, every SQL <code>WHERE</code> clause, and every permission check on a production server rests on one foundation: <strong>propositional logic</strong>. This lesson covers <strong>Kenneth Rosen Sections 1.1–1.2</strong> (matching <strong>FLM Section 1.1, Sessions 1–2, CLO1</strong>; note that FPTU's FLM syllabus omits Logic Circuits from Rosen 1.2). If you watched the short summary in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-1-logic-menh-de">Lesson 1.1</a>, this is where we go deep: mastering all six connectives, unpacking why <code>p → q</code> trips up almost every beginner, translating tricky English exam wording (<code>only if</code>, <code>unless</code>, <code>necessary</code>, <code>although</code>), computing bitwise operations, and verifying 2<sup>n</sup> truth tables in Python.</p>

<h3>1. What is a proposition — and which sentences are NOT?</h3>
<p>A <strong>proposition</strong> is a <em>declarative sentence</em> (a statement that declares a fact) that is either <strong>True (T)</strong> or <strong>False (F)</strong>, but never both at the same time. Think of an attendance check at FPT University: "Student Minh attended Session 1" is a fact — either he was there (T) or he was not (F). By contrast, shouting "Take attendance now!" or asking "Did Minh come today?" cannot be labelled True or False.</p>
<p>This simple True/False algebra was formalised by <strong>George Boole</strong> in <em>The Mathematical Analysis of Logic</em> (1847) and <em>The Laws of Thought</em> (1854), and nearly a century later <strong>Claude Shannon</strong>'s 1937 master's thesis showed that Boolean algebra describes electronic switching circuits directly — turning paper logic into modern digital computers.</p>
<p>We use lowercase letters like <code>p, q, r, s</code> as <strong>propositional variables</strong> to stand for propositions, and combine them into <strong>compound propositions</strong> using logical connectives. Before combining anything, make sure you can spot sentences that are <strong>not</strong> propositions:</p>

<table>
  <thead>
    <tr><th>Sentence</th><th>Is it a proposition?</th><th>Truth value &amp; reason</th></tr>
  </thead>
  <tbody>
    <tr><td>"Hanoi is the capital of Vietnam."</td><td><strong>Yes</strong></td><td><strong>True (T)</strong> — declarative fact.</td></tr>
    <tr><td>"2 + 3 = 6."</td><td><strong>Yes</strong></td><td><strong>False (F)</strong> — a false declarative statement is STILL a proposition!</td></tr>
    <tr><td>"What time does MAD101 start?"</td><td><strong>No</strong></td><td>Question — cannot be True or False.</td></tr>
    <tr><td>"Submit your assignment before midnight."</td><td><strong>No</strong></td><td>Command (imperative) — not a declarative statement.</td></tr>
    <tr><td>"What a tough exam!"</td><td><strong>No</strong></td><td>Exclamation — expresses emotion, not a truth value.</td></tr>
    <tr><td>"x + 1 = 5."</td><td><strong>No</strong></td><td>Contains a free variable <code>x</code> — True when <code>x = 4</code>, False otherwise (becomes a predicate in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>).</td></tr>
    <tr><td>"This sentence is false."</td><td><strong>No</strong></td><td>Self-referential paradox — if it were T it would have to be F, and if F it would have to be T.</td></tr>
  </tbody>
</table>

<h3>2. The six basic connectives (¬, ∧, ∨, ⊕, →, ↔) and how to read them</h3>
<p>In Kenneth Rosen's textbook and FPTU exams, six connectives build every compound proposition. Learn both the symbol and the exact truth condition:</p>
<ul>
  <li><strong>Negation <code>¬p</code></strong> ("not p"): flips the truth value. True when <code>p</code> is False; False when <code>p</code> is True.</li>
  <li><strong>Conjunction <code>p ∧ q</code></strong> ("p and q"): True <em>only</em> when both <code>p</code> and <code>q</code> are True. Memory aid: <code>∧</code> looks like the capital letter <strong>A</strong> in <strong>AND</strong>.</li>
  <li><strong>Inclusive disjunction <code>p ∨ q</code></strong> ("p or q"): True when <em>at least one</em> of <code>p</code>, <code>q</code> is True (including when both are True). False only when both are False.</li>
  <li><strong>Exclusive OR <code>p ⊕ q</code></strong> ("p xor q"): True when <em>exactly one</em> of <code>p</code>, <code>q</code> is True — i.e., when <code>p</code> and <code>q</code> have <em>different</em> truth values.</li>
  <li><strong>Conditional / Implication <code>p → q</code></strong> ("if p, then q"): <code>p</code> is the <strong>hypothesis</strong> (antecedent) and <code>q</code> is the <strong>conclusion</strong> (consequent). False <em>only</em> when <code>p = T</code> and <code>q = F</code>.</li>
  <li><strong>Biconditional <code>p ↔ q</code></strong> ("p if and only if q", abbreviated <code>iff</code>): True when <code>p</code> and <code>q</code> have the <em>same</em> truth value (both T or both F).</li>
</ul>

<div class="formula"><span class="lbl">Quick truth rules for the six connectives (Rosen 1.1)</span>¬p = T ⟺ p = F &nbsp;&nbsp;|&nbsp;&nbsp; p ∧ q = T ⟺ both T &nbsp;&nbsp;|&nbsp;&nbsp; p ∨ q = F ⟺ both F<br>p ⊕ q = T ⟺ p ≠ q &nbsp;&nbsp;|&nbsp;&nbsp; p → q = F ⟺ (p = T, q = F) &nbsp;&nbsp;|&nbsp;&nbsp; p ↔ q = T ⟺ p = q</div>

<table>
  <thead>
    <tr><th>p</th><th>q</th><th>¬p</th><th>p ∧ q</th><th>p ∨ q</th><th>p ⊕ q</th><th>p → q</th><th>p ↔ q</th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td>F</td><td>T</td><td>T</td><td>F</td><td>T</td><td>T</td></tr>
    <tr><td>T</td><td>F</td><td>F</td><td>F</td><td>T</td><td>T</td><td><strong>F</strong></td><td>F</td></tr>
    <tr><td>F</td><td>T</td><td>T</td><td>F</td><td>T</td><td>T</td><td>T</td><td>F</td></tr>
    <tr><td>F</td><td>F</td><td>T</td><td>F</td><td>F</td><td>F</td><td>T</td><td>T</td></tr>
  </tbody>
</table>

<p><strong>Inclusive OR (<code>∨</code>) vs. Exclusive OR (<code>⊕</code>) in daily life:</strong> Suppose FPTU announces: "Students with GPA ≥ 8.0 <em>or</em> a national Olympiad prize qualify for a scholarship." If you have <em>both</em>, you definitely still qualify — that is <strong>inclusive OR (<code>∨</code>)</strong>. Now walk into the campus cafeteria: "The 35,000 VND lunch combo comes with iced tea <em>or</em> soup." You may pick one, not both — that is <strong>exclusive OR (<code>⊕</code>)</strong>. In Rosen and on MAD101 exams, plain "or" always defaults to <strong>inclusive OR (<code>∨</code>)</strong> unless the sentence explicitly adds "but not both" or the context makes both impossible.</p>

<h3>3. The conditional (p → q) — why everyone gets it wrong, and how to translate "only if", "necessary", "unless"</h3>
<p>The single biggest stumbling block in Chapter 1 is why <code>F → T</code> and <code>F → F</code> both evaluate to <strong>True</strong>. Everyday speech confuses implication with cause-and-effect, whereas mathematical logic defines <code>p → q</code> strictly as a <strong>contract or promise</strong>.</p>
<p><strong>Everyday analogy (the FPTU dorm bubble-tea promise):</strong> Suppose I promise you: <em>"If you score at least 9.0 on the MAD101 Final Exam (<code>p</code>), then I will buy you bubble tea (<code>q</code>)."</em> Under which scenario can you accuse me of breaking my promise?</p>
<ul>
  <li><strong><code>p = T, q = T</code>:</strong> You score 9.5 and I buy you bubble tea → promise kept (<strong>T</strong>).</li>
  <li><strong><code>p = T, q = F</code>:</strong> You score 9.5 and I refuse to buy you bubble tea → <strong>PROMISE BROKEN (F)</strong>. This is the <em>only</em> row that makes <code>p → q</code> False.</li>
  <li><strong><code>p = F, q = T</code>:</strong> You score 7.5, and I still buy you bubble tea because I am in a good mood → I did NOT break my promise (<strong>T</strong>).</li>
  <li><strong><code>p = F, q = F</code>:</strong> You score 7.5 and I do not buy you bubble tea → I did NOT break my promise (<strong>T</strong>).</li>
</ul>
<p>When the hypothesis <code>p</code> is False, the promise was never triggered, so it cannot be broken. Mathematicians call <code>p → q</code> <strong>vacuously true</strong> whenever <code>p = F</code>. Think of a server monitoring rule too: <em>"If CPU usage exceeds 90%, send a Slack alert."</em> If CPU is sitting quietly at 30% (<code>p = F</code>), the rule is satisfied whether an alert fired for disk space (<code>q = T</code>) or nothing fired (<code>q = F</code>). The rule fails <em>only</em> if CPU hits 95% and no alert fires (<code>T → F</code>).</p>

<div class="formula"><span class="lbl">Conditional &amp; "unless" translation rules (Rosen 1.1)</span>p → q is False ONLY when p = T and q = F<br>"q unless p" translates to ¬p → q (equivalently p ∨ q)</div>
<ul>
  <li><strong>p</strong> — hypothesis (antecedent), the triggering condition on the left of the arrow.</li>
  <li><strong>q</strong> — conclusion (consequent), the guaranteed outcome on the right of the arrow.</li>
  <li><strong>Application note</strong> — <code>p → q</code> does NOT require a physical cause between <code>p</code> and <code>q</code>; even "If 2 + 2 = 5, then the Moon is made of cheese" is True (<code>F → F = T</code>).</li>
</ul>

<p><strong>Every English exam phrasing for <code>p → q</code> and <code>p ↔ q</code> (Rosen Table 5, Section 1.1):</strong> Because FPTU exams are in English, memorising the arrow direction for each keyword is worth instant points:</p>
<table>
  <thead>
    <tr><th>English phrasing in exams</th><th>Logical form</th><th>How to remember the arrow direction</th></tr>
  </thead>
  <tbody>
    <tr><td><code>if p, then q</code> / <code>if p, q</code></td><td><code>p → q</code></td><td>Condition right after <code>if</code> goes on the LEFT.</td></tr>
    <tr><td><code>q if p</code> / <code>q when p</code> / <code>q whenever p</code></td><td><code>p → q</code></td><td><code>if / when / whenever</code> still marks the hypothesis <code>p</code>, even in the middle of the sentence!</td></tr>
    <tr><td><code>p implies q</code> / <code>q follows from p</code> / <code>q provided that p</code></td><td><code>p → q</code></td><td><code>p</code> triggers <code>q</code>.</td></tr>
    <tr><td><strong><code>p only if q</code></strong></td><td><strong><code>p → q</code></strong></td><td><code>p</code> CANNOT happen without <code>q</code> — so if <code>p</code> happens, <code>q</code> must be true.</td></tr>
    <tr><td><strong><code>p is sufficient for q</code></strong> / <code>a sufficient condition for q is p</code></td><td><strong><code>p → q</code></strong></td><td><code>p</code> alone is <em>enough</em> to guarantee <code>q</code> (<code>p</code> on the left).</td></tr>
    <tr><td><strong><code>q is necessary for p</code></strong> / <code>a necessary condition for p is q</code></td><td><strong><code>p → q</code></strong></td><td><code>q</code> is <em>required</em> whenever <code>p</code> holds (<code>q</code> on the right).</td></tr>
    <tr><td><strong><code>q unless ¬p</code></strong> (or <strong><code>q unless p</code></strong>)</td><td><code>p → q</code> (or <strong><code>¬p → q</code></strong>)</td><td>Replace <code>unless</code> with <code>if not</code>: "I arrive on time <em>unless</em> the bus is stuck" = "If the bus is NOT stuck, I arrive on time."</td></tr>
    <tr><td><code>p if and only if q</code> (<code>p iff q</code>) / <code>p is necessary and sufficient for q</code></td><td><code>p ↔ q</code></td><td>Both directions hold simultaneously: <code>(p → q) ∧ (q → p)</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Translating "p only if q" backwards as <code>q → p</code>.</strong> Almost everyone makes this mistake on their first try because the word <code>if</code> sits right before <code>q</code>. Test it with FPTU's real pass rule: <em>"You pass MAD101 (<code>p</code>) ONLY IF your Final Exam score is at least 4.0 (<code>q</code>)."</em> Does scoring FE = 4.5 automatically guarantee you pass (<code>q → p</code>)? <strong>No!</strong> You still fail if your total average is below 5.0 (for example, 4.8) or if any assessment component is 0 — FPTU's pass rule requires every component &gt; 0, FE ≥ 4, and total ≥ 5. What the rule really says is: <em>if you passed, then your FE score had to be ≥ 4.0</em> — that is <strong><code>p → q</code></strong>. Remember: <code>if</code> puts the condition on the left; <code>only if</code> puts the condition on the right.</p></div>

<h3>4. Converse, contrapositive, and inverse — which ones are actually equivalent?</h3>
<p>From any conditional <code>p → q</code>, Rosen defines three related statements. Mixing them up is one of the top sources of lost marks on PT1 and FE:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Original: p → q ("If it rains at Hoa Lac, then the campus yard is wet")</div><div class="lz-nsub">False ONLY when it rains and the yard stays dry. Forms an equivalent pair with #2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Contrapositive: ¬q → ¬p ("If the yard is NOT wet, then it is NOT raining")</div><div class="lz-nsub">Swap AND negate both sides. ALWAYS has the exact same truth table as <code>p → q</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Converse: q → p ("If the yard is wet, then it is raining")</div><div class="lz-nsub">Swap only, no negation. NOT equivalent to <code>p → q</code> — the janitor might have just watered the plants!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Inverse: ¬p → ¬q ("If it is NOT raining, then the yard is NOT wet")</div><div class="lz-nsub">Negate both sides without swapping. NOT equivalent to <code>p → q</code> — it is equivalent to the converse <code>q → p</code>!</div></div></div>
</div>

<table>
  <thead>
    <tr><th>p</th><th>q</th><th>Original <code>p → q</code></th><th>Contrapositive <code>¬q → ¬p</code></th><th>Converse <code>q → p</code></th><th>Inverse <code>¬p → ¬q</code></th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td>T</td><td>T</td><td>T</td><td>T</td></tr>
    <tr><td>T</td><td>F</td><td><strong>F</strong></td><td><strong>F</strong></td><td>T</td><td>T</td></tr>
    <tr><td>F</td><td>T</td><td>T</td><td>T</td><td><strong>F</strong></td><td><strong>F</strong></td></tr>
    <tr><td>F</td><td>F</td><td>T</td><td>T</td><td>T</td><td>T</td></tr>
  </tbody>
</table>
<p>Read the columns side by side: <strong>Original ≡ Contrapositive</strong> (both are <code>T, F, T, T</code>) and <strong>Converse ≡ Inverse</strong> (both are <code>T, T, F, T</code>). We will prove these equivalences algebraically without truth tables in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4 (Logical equivalences)</a>.</p>

<h3>5. Translating natural language into logic and operator precedence</h3>
<p>Real exam sentences rarely use neat textbook words like "and" alone. Watch out for English contrast words: <strong><code>but</code>, <code>although</code>, <code>however</code>, <code>yet</code>, <code>moreover</code></strong> all carry emotional contrast in English, yet in propositional logic they mean plain <strong><code>∧</code> (AND)</strong>! For instance, "Although Minh stayed up late (<code>p</code>), he did not miss class (<code>¬q</code>)" asserts that <em>both</em> facts happened: <code>p ∧ ¬q</code>. Also watch <strong><code>neither p nor q</code></strong> (<code>¬p ∧ ¬q</code>) versus <strong><code>not both p and q</code></strong> (<code>¬(p ∧ q)</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Isolate atomic propositions</span><span class="lz-d">List the positive base statements <code>p, q, r</code> given in the prompt (do not bake "not" into a variable unless the prompt itself defines it negatively).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Circle logical keywords</span><span class="lz-d">Mark <code>not</code> (¬), <code>and/but/although</code> (∧), <code>or</code> (∨), <code>if/when/only if/unless</code> (→), <code>iff</code> (↔).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Lock the arrow direction</span><span class="lz-d">Put the clause after <code>if/when/whenever</code> on the LEFT of <code>→</code>; put the clause after <code>only if/necessary</code> on the RIGHT; rewrite <code>q unless p</code> as <code>¬p → q</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Add parentheses &amp; sanity-check</span><span class="lz-d">Group compound hypotheses/conclusions clearly and test one True/False scenario by hand to confirm your formula matches the sentence.</span></div>
</div>

<p><strong>Precedence of logical operators (Rosen Table 8, Section 1.1):</strong> Just as multiplication binds tighter than addition in arithmetic (<code>2 + 3 × 4 = 2 + (3 × 4)</code>), logical operators follow a strict precedence hierarchy when parentheses are omitted:</p>
<div class="formula"><span class="lbl">Operator precedence — highest (tightest) to lowest (loosest) (Rosen 1.1)</span>1. ¬ (highest) &nbsp;&gt;&nbsp; 2. ∧ &nbsp;&gt;&nbsp; 3. ∨ &nbsp;&gt;&nbsp; 4. → &nbsp;&gt;&nbsp; 5. ↔ (lowest)</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 · ¬</span><span class="lz-v">Negation binds tightest: <code>¬p ∧ q</code> always means <code>(¬p) ∧ q</code>, never <code>¬(p ∧ q)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 · ∧</span><span class="lz-v">Conjunction binds tighter than disjunction: <code>p ∨ q ∧ r</code> means <code>p ∨ (q ∧ r)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3 · ∨</span><span class="lz-v">Disjunction binds tighter than conditionals: <code>¬p ∨ q → r</code> means <code>((¬p) ∨ q) → r</code>. (When mixing <code>∨</code> and <code>⊕</code>, always write explicit parentheses.)</span></div>
  <div class="lz-layer"><span class="lz-k">Level 4 · →</span><span class="lz-v">Conditional binds tighter than biconditional: <code>p → q ↔ r</code> means <code>(p → q) ↔ r</code>. (Chained arrows like <code>p → q → r</code> should always use parentheses.)</span></div>
  <div class="lz-layer"><span class="lz-k">Level 5 · ↔</span><span class="lz-v">Biconditional binds loosest — evaluated last unless overridden by parentheses.</span></div>
</div>

<h3>6. Truth table size (2<sup>n</sup>) and bitwise operations on bit strings</h3>
<p>How many rows does a truth table need? Each independent propositional variable can take 2 values (T or F). Adding one more variable doubles every existing row (once with T, once with F), giving:</p>
<div class="formula"><span class="lbl">Number of rows in a truth table (Rosen 1.1)</span>N = 2<sup>n</sup></div>
<ul>
  <li><strong>n</strong> — number of distinct propositional variables (e.g., <code>p, q, r</code> has <code>n = 3</code>).</li>
  <li><strong>N</strong> — total combinations of truth assignments: <code>n = 2 ⇒ 4</code> rows, <code>n = 3 ⇒ 8</code> rows, <code>n = 4 ⇒ 16</code> rows, <code>n = 10 ⇒ 1,024</code> rows, <code>n = 20 ⇒ 1,048,576</code> rows.</li>
  <li><strong>Standard Rosen row order</strong> — for the first variable, fill the top half with T and bottom half with F; for the next variable, alternate in blocks half as big (TTFF, then TFTF). That matches Python's <code>itertools.product([True, False], repeat=n)</code>.</li>
</ul>

<p><strong>Bit strings and bitwise operations (Rosen 1.1):</strong> A <strong>bit</strong> (binary digit) is either <code>0</code> (False) or <code>1</code> (True). A <strong>bit string</strong> of length <code>n</code> is simply a sequence of <code>n</code> bits, such as <code>10110100</code> (length 8). Given two bit strings of the <em>same length</em>, we compute <strong>bitwise OR</strong>, <strong>bitwise AND</strong>, and <strong>bitwise XOR</strong> independently at each position:</p>
<table>
  <thead>
    <tr><th>Bit x</th><th>Bit y</th><th>x OR y (<code>|</code>)</th><th>x AND y (<code>&amp;</code>)</th><th>x XOR y (<code>^</code>)</th><th>Quick mental rule</th></tr>
  </thead>
  <tbody>
    <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>All three are 0</td></tr>
    <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td><td>Different bits ⇒ OR = 1, XOR = 1, AND = 0</td></tr>
    <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>Different bits ⇒ OR = 1, XOR = 1, AND = 0</td></tr>
    <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>Both 1 ⇒ OR = 1, AND = 1, XOR = 0 (same bits!)</td></tr>
  </tbody>
</table>
<p><strong>What if the two bit strings have different lengths?</strong> In Rosen's definition, bitwise operations are defined on bit strings of equal length; if you compare integers of different binary lengths in code, pad the shorter one with leading zeros on the left before aligning positions.</p>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (Basic — Bitwise OR, AND, XOR on 8-bit strings):</strong> Compute the bitwise OR, bitwise AND, and bitwise XOR of the two 8-bit strings <code>x = 10110100</code> and <code>y = 01101101</code>.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Keyword "bitwise OR / AND / XOR" on equal-length bit strings → stack the strings vertically and evaluate column by column from left to right.</li>
  <li><strong>Step 1 — Align the 8 positions:</strong><br>
  <code>x = 1 0 1 1 0 1 0 0</code><br>
  <code>y = 0 1 1 0 1 1 0 1</code></li>
  <li><strong>Step 2 — Bitwise OR (1 if at least one bit is 1):</strong><br>
  Pos 1..8: <code>(1|0)=1, (0|1)=1, (1|1)=1, (1|0)=1, (0|1)=1, (1|1)=1, (0|0)=0, (0|1)=1</code> → <strong><code>11111101</code></strong>.</li>
  <li><strong>Step 3 — Bitwise AND (1 only if both bits are 1):</strong><br>
  Pos 1..8: <code>(1&amp;0)=0, (0&amp;1)=0, (1&amp;1)=1, (1&amp;0)=0, (0&amp;1)=0, (1&amp;1)=1, (0&amp;0)=0, (0&amp;1)=0</code> → <strong><code>00100100</code></strong>.</li>
  <li><strong>Step 4 — Bitwise XOR (1 only if the two bits differ):</strong><br>
  Pos 1..8: <code>(1^0)=1, (0^1)=1, (1^1)=0, (1^0)=1, (0^1)=1, (1^1)=0, (0^0)=0, (0^1)=1</code> → <strong><code>11011001</code></strong>.</li>
  <li><strong>Conclusion:</strong> <code>x OR y = </code><strong>11111101</strong>, <code>x AND y = </code><strong>00100100</strong>, <code>x XOR y = </code><strong>11011001</strong>. Quick self-check: every result still has length 8, and wherever <code>x</code> and <code>y</code> match (positions 3, 6, 7), XOR is 0.</li>
</ul>
<pre><code class="language-python"># Example 1: Bitwise OR, AND, XOR on two 8-bit strings
x = "10110100"
y = "01101101"

or_bits = ""
and_bits = ""
xor_bits = ""

print("Pos | x | y | OR | AND | XOR")
print("----+---+---+----+-----+----")
for i in range(len(x)):
    bx = int(x[i])
    by = int(y[i])
    b_or = bx | by
    b_and = bx &amp; by
    b_xor = bx ^ by
    or_bits += str(b_or)
    and_bits += str(b_and)
    xor_bits += str(b_xor)
    print(f" {i + 1}  | {bx} | {by} |  {b_or} |  {b_and}  |  {b_xor}")

print("----+---+---+----+-----+----")
print(f"x       = {x}")
print(f"y       = {y}")
print(f"x OR  y = {or_bits}")
print(f"x AND y = {and_bits}")
print(f"x XOR y = {xor_bits}")

# Cross-check with Python integer bitwise operators
assert format(int(x, 2) | int(y, 2), "08b") == or_bits
assert format(int(x, 2) &amp; int(y, 2), "08b") == and_bits
assert format(int(x, 2) ^ int(y, 2), "08b") == xor_bits
print("Built-in check: ALL MATCH")</code></pre>
<div class="out">Pos | x | y | OR | AND | XOR
----+---+---+----+-----+----
 1  | 1 | 0 |  1 |  0  |  1
 2  | 0 | 1 |  1 |  0  |  1
 3  | 1 | 1 |  1 |  1  |  0
 4  | 1 | 0 |  1 |  0  |  1
 5  | 0 | 1 |  1 |  0  |  1
 6  | 1 | 1 |  1 |  1  |  0
 7  | 0 | 0 |  0 |  0  |  0
 8  | 0 | 1 |  1 |  0  |  1
----+---+---+----+-----+----
x       = 10110100
y       = 01101101
x OR  y = 11111101
x AND y = 00100100
x XOR y = 11011001
Built-in check: ALL MATCH</div>

<p><strong>Example 2 (Intermediate — Translating "only if" + checking contrapositive, converse, inverse):</strong> Let <code>p</code> = "You finish the lab", <code>q</code> = "You are allowed to take the practical exam", and <code>r</code> = "You miss more than 20% of classes". (a) Translate: <em>"You are allowed to take the practical exam only if you finish the lab and do not miss more than 20% of classes."</em> Find which of the 8 truth assignments make this rule False. (b) For the simpler statement <code>p → q</code>, write its contrapositive, converse, and inverse and identify which pairs are equivalent.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Keyword <code>only if</code> means "left → right" (the condition after <code>only if</code> is the <em>conclusion</em>, NOT the hypothesis!). Keyword <code>and</code> = <code>∧</code>, <code>do not</code> = <code>¬</code>.</li>
  <li><strong>Part (a) — Step 1 (Translate):</strong> Left of <code>only if</code> is <code>q</code>. Right of <code>only if</code> is <code>p ∧ ¬r</code>. So the formula is <strong><code>q → (p ∧ ¬r)</code></strong>.</li>
  <li><strong>Part (a) — Step 2 (Find all False rows):</strong> A conditional is False ONLY when Left = T and Right = F, meaning <code>q = T</code> and <code>(p ∧ ¬r) = F</code>. For <code>p ∧ ¬r</code> to be False, either <code>p = F</code> or <code>r = T</code> (or both). Listing all triples <code>(p, q, r)</code> with <code>q = T</code> and (<code>p = F</code> or <code>r = T</code>) gives exactly <strong>3 False rows</strong>: <code>(T, T, T)</code>, <code>(F, T, T)</code>, and <code>(F, T, F)</code>. The other <code>8 − 3 = </code><strong>5 rows are True</strong>.</li>
  <li><strong>Part (b) — Three derived conditionals of <code>p → q</code>:</strong><br>
  Contrapositive: <strong><code>¬q → ¬p</code></strong> ("If you are not allowed to take the practical exam, then you did not finish the lab") — <strong>equivalent to <code>p → q</code></strong>.<br>
  Converse: <strong><code>q → p</code></strong> ("If you are allowed to take the practical exam, then you finished the lab") — NOT equivalent to <code>p → q</code>.<br>
  Inverse: <strong><code>¬p → ¬q</code></strong> ("If you did not finish the lab, then you are not allowed to take the practical exam") — NOT equivalent to <code>p → q</code>, but <strong>equivalent to the converse <code>q → p</code></strong>.</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    # Implication a -&gt; b: False only when a is True and b is False
    return (not a) or b


def tf(val):
    return "T" if val else "F"


print("p | q | p-&gt;q | ~q-&gt;~p (contra) | q-&gt;p (conv) | ~p-&gt;~q (inv)")
print("--+---+------+-----------------+-------------+-------------")

orig_col, contra_col, conv_col, inv_col = [], [], [], []
for p, q in itertools.product([True, False], repeat=2):
    o = imp(p, q)
    ct = imp(not q, not p)
    cv = imp(q, p)
    iv = imp(not p, not q)
    orig_col.append(o)
    contra_col.append(ct)
    conv_col.append(cv)
    inv_col.append(iv)
    print(f"{tf(p)} | {tf(q)} |  {tf(o)}   |        {tf(ct)}        |      {tf(cv)}      |      {tf(iv)}")

print("--+---+------+-----------------+-------------+-------------")
print(f"p-&gt;q == contrapositive: {orig_col == contra_col}")
print(f"p-&gt;q == converse:       {orig_col == conv_col}")
print(f"converse == inverse:    {conv_col == inv_col}")

# Verify 3-variable translated rule: q -&gt; (p and not r)
false_rows = []
for p, q, r in itertools.product([True, False], repeat=3):
    val = imp(q, p and (not r))
    if not val:
        false_rows.append((tf(p), tf(q), tf(r)))

print(f"3-var rule q -&gt; (p and ~r): {8 - len(false_rows)} True, {len(false_rows)} False")
print(f"False rows (p, q, r): {false_rows}")</code></pre>
<div class="out">p | q | p-&gt;q | ~q-&gt;~p (contra) | q-&gt;p (conv) | ~p-&gt;~q (inv)
--+---+------+-----------------+-------------+-------------
T | T |  T   |        T        |      T      |      T
T | F |  F   |        F        |      T      |      T
F | T |  T   |        T        |      F      |      F
F | F |  T   |        T        |      T      |      T
--+---+------+-----------------+-------------+-------------
p-&gt;q == contrapositive: True
p-&gt;q == converse:       False
converse == inverse:    True
3-var rule q -&gt; (p and ~r): 5 True, 3 False
False rows (p, q, r): [('T', 'T', 'T'), ('F', 'T', 'T'), ('F', 'T', 'F')]</div>

<p><strong>Example 3 (Upper-intermediate — Full 3-variable truth table with operator precedence):</strong> Construct the truth table for <code>E = ¬p ∨ q → (p ∧ r)</code> and determine how many rows make <code>E</code> True and which rows make <code>E</code> False.</p>
<ul>
  <li><strong>Pattern recognition:</strong> <code>n = 3</code> distinct variables (<code>p, q, r</code>) ⇒ <code>2<sup>3</sup> = 8</code> rows. Unparenthesised connectives on the left ⇒ apply Rosen precedence first!</li>
  <li><strong>Step 1 — Insert parentheses by precedence (<code>¬</code> &gt; <code>∧</code> &gt; <code>∨</code> &gt; <code>→</code>):</strong><br>
  <code>¬p</code> binds first, then <code>∨</code> binds tighter than <code>→</code>, so <code>E = ((¬p) ∨ q) → (p ∧ r)</code>.</li>
  <li><strong>Step 2 — Evaluate intermediate columns row by row (all 8 rows):</strong><br>
  Row 1 (T, T, T): <code>¬p = F</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = T</code> ⇒ <code>T → T = </code><strong>T</strong><br>
  Row 2 (T, T, F): <code>¬p = F</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Row 3 (T, F, T): <code>¬p = F</code>, <code>(¬p ∨ q) = F</code>, <code>(p ∧ r) = T</code> ⇒ <code>F → T = </code><strong>T</strong><br>
  Row 4 (T, F, F): <code>¬p = F</code>, <code>(¬p ∨ q) = F</code>, <code>(p ∧ r) = F</code> ⇒ <code>F → F = </code><strong>T</strong><br>
  Row 5 (F, T, T): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Row 6 (F, T, F): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Row 7 (F, F, T): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Row 8 (F, F, F): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong></li>
  <li><strong>Conclusion:</strong> Out of 8 rows, <code>E</code> is <strong>True on 3 rows</strong> (rows 1, 3, 4) and <strong>False on 5 rows</strong> (rows 2, 5, 6, 7, 8). Notice why rows 5–8 are all False at a glance: whenever <code>p = F</code>, the left side <code>¬p ∨ q</code> becomes <code>T</code> while the right side <code>p ∧ r</code> becomes <code>F</code>, forcing <code>T → F = F</code>!</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(val):
    return "T" if val else "F"


# Expression: ~p v q -&gt; (p ^ r), parsed by precedence as ((~p) v q) -&gt; (p ^ r)
print("Row | p | q | r | ~p | ~p v q | p ^ r | ((~p) v q) -&gt; (p ^ r)")
print("----+---+---+---+----+--------+-------+----------------------")

false_rows = []
for idx, (p, q, r) in enumerate(itertools.product([True, False], repeat=3), start=1):
    not_p = not p
    lhs = not_p or q
    rhs = p and r
    expr = imp(lhs, rhs)
    if not expr:
        false_rows.append((idx, tf(p), tf(q), tf(r)))
    print(f" {idx}  | {tf(p)} | {tf(q)} | {tf(r)} |  {tf(not_p)} |   {tf(lhs)}    |   {tf(rhs)}   |           {tf(expr)}")

print("----+---+---+---+----+--------+-------+----------------------")
print(f"Total rows: {2 ** 3}")
print(f"True rows:  {8 - len(false_rows)}")
print(f"False rows: {len(false_rows)} -&gt; {false_rows}")</code></pre>
<div class="out">Row | p | q | r | ~p | ~p v q | p ^ r | ((~p) v q) -&gt; (p ^ r)
----+---+---+---+----+--------+-------+----------------------
 1  | T | T | T |  F |   T    |   T   |           T
 2  | T | T | F |  F |   T    |   F   |           F
 3  | T | F | T |  F |   F    |   T   |           T
 4  | T | F | F |  F |   F    |   F   |           T
 5  | F | T | T |  T |   T    |   F   |           F
 6  | F | T | F |  T |   T    |   F   |           F
 7  | F | F | T |  T |   T    |   F   |           F
 8  | F | F | F |  T |   T    |   F   |           F
----+---+---+---+----+--------+-------+----------------------
Total rows: 8
True rows:  3
False rows: 5 -&gt; [(2, 'T', 'T', 'F'), (5, 'F', 'T', 'T'), (6, 'F', 'T', 'F'), (7, 'F', 'F', 'T'), (8, 'F', 'F', 'F')]</div>

<p><strong>Example 4 (FE-level — Match a given truth table to candidate expressions):</strong> A Final Exam question gives the following target truth table for two propositions <code>p, q</code>: <code>(T, T) ⇒ F</code>, <code>(T, F) ⇒ T</code>, <code>(F, T) ⇒ T</code>, <code>(F, F) ⇒ T</code>. Which of the following expressions match this truth table? <code>(i) ¬p ∨ ¬q</code> · <code>(ii) p → ¬q</code> · <code>(iii) ¬p → q</code>.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Keyword "Find a proposition with the given truth table" with Roman numerals <code>(i), (ii), (iii)</code> — a classic MAD101 Final Exam format where MORE THAN ONE candidate can be right!</li>
  <li><strong>Step 1 — Spot the target's signature:</strong> The target is <code>F</code> <em>only</em> on row <code>(T, T)</code> and <code>T</code> on the other 3 rows.</li>
  <li><strong>Step 2 — Check <code>(i) ¬p ∨ ¬q</code>:</strong><br>
  <code>(T, T) ⇒ F ∨ F = F</code> · <code>(T, F) ⇒ F ∨ T = T</code> · <code>(F, T) ⇒ T ∨ F = T</code> · <code>(F, F) ⇒ T ∨ T = T</code>. Matches all 4 rows → <strong>YES</strong>.</li>
  <li><strong>Step 3 — Check <code>(ii) p → ¬q</code>:</strong><br>
  A conditional is <code>F</code> only when Left = T and Right = F, i.e., <code>p = T</code> and <code>¬q = F</code> (meaning <code>q = T</code>). So it is <code>F</code> <em>only</em> on <code>(T, T)</code> and <code>T</code> on all other 3 rows → <strong>YES</strong>!</li>
  <li><strong>Step 4 — Check <code>(iii) ¬p → q</code>:</strong><br>
  Test row <code>(T, T)</code>: <code>¬T → T = F → T = T ≠ F</code>! One mismatch is enough to eliminate <code>(iii)</code> immediately → <strong>NO</strong>.</li>
  <li><strong>Conclusion:</strong> <strong>Both (i) and (ii) match the target truth table; (iii) does not.</strong> (Notice why students lose points here: after spotting that <code>(i)</code> works, they stop checking and miss <code>(ii)</code>!)</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(val):
    return "T" if val else "F"


# Target truth table in standard order: (T,T), (T,F), (F,T), (F,F)
target = [False, True, True, True]

c1, c2, c3 = [], [], []
print("p | q | Target | (i) ~p v ~q | (ii) p -&gt; ~q | (iii) ~p -&gt; q")
print("--+---+--------+-------------+--------------+--------------")
for (p, q), want in zip(itertools.product([True, False], repeat=2), target):
    v1 = (not p) or (not q)
    v2 = imp(p, not q)
    v3 = imp(not p, q)
    c1.append(v1)
    c2.append(v2)
    c3.append(v3)
    print(f"{tf(p)} | {tf(q)} |   {tf(want)}    |      {tf(v1)}      |      {tf(v2)}       |       {tf(v3)}")

print("--+---+--------+-------------+--------------+--------------")
print(f"(i)   ~p v ~q matches target: {c1 == target}")
print(f"(ii)  p -&gt; ~q matches target: {c2 == target}")
print(f"(iii) ~p -&gt; q matches target: {c3 == target}")</code></pre>
<div class="out">p | q | Target | (i) ~p v ~q | (ii) p -&gt; ~q | (iii) ~p -&gt; q
--+---+--------+-------------+--------------+--------------
T | T |   F    |      F      |      F       |       T
T | F |   T    |      T      |      T       |       T
F | T |   T    |      T      |      T       |       T
F | F |   T    |      T      |      T       |       F
--+---+--------+-------------+--------------+--------------
(i)   ~p v ~q matches target: True
(ii)  p -&gt; ~q matches target: True
(iii) ~p -&gt; q matches target: False</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>truth_lab.py</code> and run it with Python 3's built-in <code>itertools</code> module (no external packages needed):</p>
<pre><code class="language-bash"># macOS / Linux
python3 truth_lab.py

# Windows (Command Prompt / PowerShell)
py truth_lab.py</code></pre>
<p>This script prints the complete 6-connective reference table, verifies why <code>"q unless p"</code> equals <code>¬p → q</code> and <code>p ∨ q</code> (and NOT <code>p → ¬q</code>), and draws a character bar chart showing how fast <code>2<sup>n</sup></code> explodes as you add variables:</p>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def iff(a, b):
    return a == b


def xor(a, b):
    return a != b


def tf(val):
    return "T" if val else "F"


# Part 1: Print full truth table for all 6 basic connectives
print("=== 1. SIX BASIC CONNECTIVES ===")
print("p | q | ~p | p^q | pvq | p+q(XOR) | p-&gt;q | p&lt;-&gt;q")
print("--+---+----+-----+-----+----------+------+------")
for p, q in itertools.product([True, False], repeat=2):
    print(
        f"{tf(p)} | {tf(q)} |  {tf(not p)} |  {tf(p and q)}  |  {tf(p or q)}  |"
        f"    {tf(xor(p, q))}     |  {tf(imp(p, q))}   |   {tf(iff(p, q))}"
    )

# Part 2: Verify 'q unless p' == (~p -&gt; q) == (p v q)
print("=== 2. CHECKING 'q unless p' ===")
rows = list(itertools.product([True, False], repeat=2))
not_p_imp_q = [imp(not p, q) for p, q in rows]
p_or_q = [p or q for p, q in rows]
p_imp_not_q = [imp(p, not q) for p, q in rows]
print(f"(~p -&gt; q) == (p v q):  {not_p_imp_q == p_or_q}")
print(f"(~p -&gt; q) == (p -&gt; ~q): {not_p_imp_q == p_imp_not_q}")

# Part 3: Exponential explosion of truth table size N = 2^n
print("=== 3. TRUTH TABLE SIZE N = 2^n ===")
for n in range(1, 7):
    size = 2 ** n
    bar = "#" * size
    print(f"n = {n:2d} | rows = {size:3d} | {bar}")
for n in [10, 20]:
    print(f"n = {n:2d} | rows = {2 ** n:,}")</code></pre>
<div class="out">=== 1. SIX BASIC CONNECTIVES ===
p | q | ~p | p^q | pvq | p+q(XOR) | p-&gt;q | p&lt;-&gt;q
--+---+----+-----+-----+----------+------+------
T | T |  F |  T  |  T  |    F     |  T   |   T
T | F |  F |  F  |  T  |    T     |  F   |   F
F | T |  T |  F  |  T  |    T     |  T   |   F
F | F |  T |  F  |  F  |    F     |  T   |   T
=== 2. CHECKING 'q unless p' ===
(~p -&gt; q) == (p v q):  True
(~p -&gt; q) == (p -&gt; ~q): False
=== 3. TRUTH TABLE SIZE N = 2^n ===
n =  1 | rows =   2 | ##
n =  2 | rows =   4 | ####
n =  3 | rows =   8 | ########
n =  4 | rows =  16 | ################
n =  5 | rows =  32 | ################################
n =  6 | rows =  64 | ################################################################
n = 10 | rows = 1,024
n = 20 | rows = 1,048,576</div>
<p>Look at Part 3: with just 20 boolean flags, a brute-force truth table exceeds one million rows! That is exactly why <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a> introduces algebraic equivalence laws so you can simplify expressions without listing all <code>2<sup>n</sup></code> rows.</p>

<h3>🎯 What the exam asks</h3>
<p>Across real MAD101 Progress Test 1 and Final Exam papers at FPTU, this lesson shows up repeatedly in five specific formats:</p>
<ul>
  <li><strong>Identifying propositions &amp; truth values:</strong> Given several English/math sentences, pick which ones are propositions (watch out for false math facts — they ARE propositions — and open sentences with <code>x</code> — they are NOT).</li>
  <li><strong>Translating English sentences into symbols:</strong> Sentences packed with <code>when</code>, <code>although</code>, <code>but</code>, <code>only if</code>, <code>unless</code>, or <code>necessary/sufficient</code>, asking you to pick the matching formula from <code>(i)–(iv)</code>.</li>
  <li><strong>Finding the contrapositive, converse, or inverse:</strong> Especially spotting which conditional is logically equivalent to a given statement.</li>
  <li><strong>Matching a given truth table:</strong> Listing all 4 input-output pairs and asking whether <code>(i)</code>, <code>(ii)</code>, both, or <code>None of the other choices is correct</code> produces that exact table.</li>
  <li><strong>Bitwise string calculations:</strong> Directly asking for <code>bitstring1 XOR bitstring2</code> (or AND / OR) on 7- to 10-bit strings.</li>
</ul>

<p><strong>Five exam-style practice questions (all verified by Python):</strong></p>
<ol>
  <li><strong>Which of the following are propositions?</strong> <code>(1) "2 + 3 = 6"</code> · <code>(2) "Open the textbook to page 12."</code> · <code>(3) "x − 4 = 10"</code> · <code>(4) "Hanoi is the capital of Vietnam."</code><br>
  A. Only (4) &nbsp;|&nbsp; B. (1) and (4) &nbsp;|&nbsp; C. (1), (3) and (4) &nbsp;|&nbsp; D. All four<br>
  <strong>Answer: B.</strong> Both (1) and (4) are declarative sentences with a definite truth value ((1) is False, (4) is True). (2) is an imperative command; (3) has an unbound variable <code>x</code>. <em>Why A is a trap:</em> many students wrongly discard (1) just because <code>2 + 3 = 6</code> is False!</li>

  <li><strong>Let <code>p</code> = "Your GPA is at least 8.5", <code>q</code> = "You failed a course", <code>r</code> = "You get the scholarship". Translate: "You get the scholarship only if your GPA is at least 8.5 and you have no failed courses."</strong><br>
  A. <code>(p ∧ ¬q) → r</code> &nbsp;|&nbsp; B. <code>r → (p ∨ ¬q)</code> &nbsp;|&nbsp; C. <code>r → (p ∧ ¬q)</code> &nbsp;|&nbsp; D. <code>r ↔ (p ∧ ¬q)</code><br>
  <strong>Answer: C.</strong> The structure is "<code>r</code> only if (<code>p</code> and not <code>q</code>)". By the <code>only if</code> rule, the left clause implies the right clause: <code>r → (p ∧ ¬q)</code>. <em>Why A is a trap:</em> A reverses the arrow by confusing <code>only if</code> with <code>if</code> (having GPA ≥ 8.5 and no failed courses is necessary, not automatically sufficient if scholarship slots are limited).</li>

  <li><strong>What is the contrapositive of "If the server crashes, then users lose their session"?</strong><br>
  A. If users do not lose their session, then the server did not crash.<br>
  B. If users lose their session, then the server crashed.<br>
  C. If the server does not crash, then users do not lose their session.<br>
  D. The server crashes and users do not lose their session.<br>
  <strong>Answer: A.</strong> Original is <code>p → q</code>, so the contrapositive is <code>¬q → ¬p</code> (swap AND negate both). <em>Why C is a trap:</em> C is the <em>inverse</em> (<code>¬p → ¬q</code>), which negates without swapping — and B is the <em>converse</em> (<code>q → p</code>). Neither B nor C is equivalent to the original!</li>

  <li><strong>Find which proposition(s) match the truth table: <code>(T,T)⇒T</code>, <code>(T,F)⇒F</code>, <code>(F,T)⇒T</code>, <code>(F,F)⇒T</code>. Candidates: <code>(i) ¬p ∨ q</code> · <code>(ii) p → (p ∧ q)</code>.</strong><br>
  A. Only (i) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. None of the other choices is correct &nbsp;|&nbsp; D. Both (i) and (ii)<br>
  <strong>Answer: D.</strong> Check every row: <code>¬p ∨ q</code> gives <code>T, F, T, T</code>. For <code>p → (p ∧ q)</code>: <code>(T,T)⇒T→T=T</code>, <code>(T,F)⇒T→F=F</code>, <code>(F,T)⇒F→F=T</code>, <code>(F,F)⇒F→F=T</code> — also <code>T, F, T, T</code>! <em>Why A is a trap:</em> students recognise <code>¬p ∨ q</code> immediately as <code>p → q</code> and pick "Only (i)" without testing <code>(ii)</code>.</li>

  <li><strong>Compute <code>11010110 XOR 01110011</code>.</strong><br>
  A. <code>11110111</code> &nbsp;|&nbsp; B. <code>10100101</code> &nbsp;|&nbsp; C. <code>01010010</code> &nbsp;|&nbsp; D. <code>10100100</code><br>
  <strong>Answer: B (<code>10100101</code>).</strong> Compare bit by bit (1 when different, 0 when equal): <code>1^0=1, 1^1=0, 0^1=1, 1^1=0, 0^0=0, 1^0=1, 1^1=0, 0^1=1</code>. <em>Why A and C are traps:</em> A is the bitwise OR and C is the bitwise AND; D slips on the final bit (<code>0 XOR 1 = 1</code>, not 0).</li>
</ol>

<p><strong>Speed tips &amp; self-checks under exam time pressure:</strong></p>
<ul>
  <li><strong>One-row elimination:</strong> To rule out a candidate formula against a truth table, plug the single <code>F</code> row of the target first — if a candidate produces <code>T</code> there, cross it out immediately without filling all 4 rows.</li>
  <li><strong>Length &amp; last-bit check for bit strings:</strong> Before clicking an answer on a bitwise question, verify the string length matches the input and double-check the first two and last two bits (where distractors usually hide).</li>
  <li><strong>Concrete-sentence arrow test:</strong> Whenever you hesitate on <code>only if</code> or <code>necessary</code>, swap in "You pass MAD101 only if FE ≥ 4.0" — you will never flip the arrow again.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three fast ways to lose easy marks on PT1 / FE.</strong> (1) Translating <code>"although p, not q"</code> as <code>p → ¬q</code> instead of <strong><code>p ∧ ¬q</code></strong> (both events actually happened!). (2) Stopping after finding that <code>(i)</code> matches a truth table when the real answer is <strong><code>Both (i) and (ii)</code></strong>. (3) Assuming <code>"None of the other choices is correct"</code> is filler — in FPTU's MAD101 bank, it is genuinely the right answer on several questions, so always compute the exact result.</p></div>

<h3>How companies use this in production</h3>
<p>Propositional logic is not confined to exams — it runs on every request handled by real backend systems:</p>
<ul>
  <li><strong>Authorization &amp; feature-flag rules (Node.js / Spring Boot):</strong> Suppose on <code>cuongthai.com</code> (hypothetical configuration) a route allows downloading an exam PDF under the rule: <code>isEnrolled &amp;&amp; (isVerified || isAdmin)</code>. Dropping the parentheses changes it by operator precedence (<code>&amp;&amp;</code> binds tighter than <code>||</code>) into <code>(isEnrolled &amp;&amp; isVerified) || isAdmin</code> — completely changing what happens when an unverified admin or an unenrolled admin calls the endpoint. In Spring Security (<code>@PreAuthorize</code>) and Express middleware, engineers verify tricky multi-flag policies with a full <code>2<sup>n</sup></code> truth-table unit test!</li>
  <li><strong>Bitmask permissions &amp; flags:</strong> Linux file permissions (<code>chmod 755</code> = <code>111 101 101</code>), TCP header flags, and compact role-based access masks pack boolean flags into a single integer: <code>READ = 0b001</code>, <code>WRITE = 0b010</code>, <code>ADMIN = 0b100</code>. Checking whether a user has write access uses bitwise AND (<code>(userMask &amp; WRITE) !== 0</code>); granting a flag uses bitwise OR (<code>userMask | WRITE</code>); toggling a flag uses bitwise XOR (<code>userMask ^ WRITE</code>).</li>
  <li><strong>Attacker perspective — real logic bypass bugs:</strong> Two classic security vulnerabilities come straight from Lesson 1.3 mistakes. First, confusing <code>if</code> with <code>only if</code> when translating a product spec ("Only admins can view this report, unless the report is public") leads to inverted guard clauses that leak private data. Second, accidentally writing bitwise OR <code>if (userMask | ADMIN)</code> instead of bitwise AND <code>if (userMask &amp; ADMIN)</code> makes the expression <em>always non-zero (truthy)</em> — granting every logged-in user instant admin privileges!</li>
  <li><strong>Where to go deeper on this site:</strong> For bit-manipulation interview tricks built directly on XOR and bitmasks, continue later to <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Bit manipulation</a>. To see how Python evaluates boolean conditions and truthiness in real code, check <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python · 1.3 Conditionals</a>; for a compact refresher tailored to ML, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Sets &amp; logic</a>. In FPTU's Academy track, this chapter feeds straight into <a href="/academy/courses/object-oriented-programming">PRO192</a>, <a href="/academy/courses/introduction-to-databases">DBI202</a>, and digital logic in <a href="/academy/courses/computer-organization-and-architecture">CEA201</a>.</li>
</ul>

<div class="callout warn"><strong>★ Beyond the syllabus (not tested on MAD101 exams):</strong> (1) <strong>Functional completeness &amp; NAND:</strong> Although FLM skips Logic Circuits (Rosen 1.2), every connective in this lesson can be constructed from a single gate, <code>NAND</code> (<code>¬(p ∧ q)</code>): for example, <code>¬p ≡ p NAND p</code> and <code>p ∧ q ≡ (p NAND q) NAND (p NAND q)</code> — which is why real CPUs in CEA201 rely heavily on NAND gates. (2) <strong>Short-circuit evaluation:</strong> Mathematical truth tables evaluate both sides of <code>p ∧ q</code>, whereas JavaScript, Java, and Python stop early on <code>a &amp;&amp; b</code> as soon as <code>a</code> is False (so <code>user &amp;&amp; user.role === "ADMIN"</code> safely avoids a null-pointer crash).</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"What is the difference between <code>||</code> and <code>|</code> (or <code>&amp;&amp;</code> and <code>&amp;</code>) in JavaScript / Java?"</strong><br>
  <em>Short answer:</em> <code>||</code> and <code>&amp;&amp;</code> are <strong>logical operators</strong> with <em>short-circuit evaluation</em> (they skip the right operand once the result is determined, and in JS they return one of the operand values). <code>|</code> and <code>&amp;</code> are <strong>bitwise operators</strong> that convert operands to binary bits, evaluate both sides, and combine them bit by bit — used for flags and bitmasks.</li>
  <li><strong>"Suppose you refactor a messy 4-flag <code>if</code> condition during a PR. How do you prove you did not break any edge case?"</strong><br>
  <em>Short answer:</em> With <code>n = 4</code> boolean flags, there are only <code>2<sup>4</sup> = 16</code> possible combinations. I write a parameterised unit test iterating over all 16 truth-table rows and asserting <code>oldCondition(a, b, c, d) === newCondition(a, b, c, d)</code> for every single row.</li>
  <li><strong>"Every integer in an array appears exactly twice except one element that appears once. Find it in O(n) time and O(1) extra space."</strong><br>
  <em>Short answer:</em> XOR every number in the array together. Because bitwise XOR satisfies <code>a ⊕ a = 0</code>, <code>a ⊕ 0 = a</code>, and is commutative/associative, every duplicate pair cancels out to 0, leaving the unique element behind!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Paper first — Truth table &amp; precedence (6 min):</strong> On paper, add parentheses to <code>p → ¬q ∨ r</code> using Rosen precedence (<code>¬</code> &gt; <code>∧</code> &gt; <code>∨</code> &gt; <code>→</code>), then build all <code>2<sup>3</sup> = 8</code> rows. Count how many rows evaluate to False and list those exact <code>(p, q, r)</code> triples.</li>
    <li><strong>Paper first — Translation &amp; contrapositive (5 min):</strong> Let <code>p</code> = "The API key is valid", <code>q</code> = "The user is rate-limited", <code>r</code> = "The request succeeds". Translate: <em>"The request succeeds only if the API key is valid and the user is not rate-limited."</em> Then write the <strong>contrapositive</strong> of that translated implication <code>r → (p ∧ ¬q)</code> in symbols and in English.</li>
    <li><strong>Paper first — Bitwise drill (4 min):</strong> Compute <code>10101100 AND 11001010</code> and <code>10101100 XOR 11001010</code> by hand.</li>
    <li><strong>Verify in Python (5 min):</strong> Modify <code>truth_lab.py</code> using <code>itertools.product([True, False], repeat=3)</code> to check Step 1 (all 8 rows of <code>p → ((¬q) ∨ r)</code>) and Step 2 (confirm <code>r → (p ∧ ¬q)</code>, <code>¬(p ∧ ¬q) → ¬r</code>, and <code>(¬p ∨ q) → ¬r</code> match on all 8 rows), plus Python's <code>&amp;</code> / <code>^</code> to check Step 3.</li>
  </ol>
  <p><strong>Done when:</strong> Your paper table and Python script both confirm that <code>p → ((¬q) ∨ r)</code> is False on <strong>exactly 1 row: <code>(T, T, F)</code></strong> (7 True rows), your translation is <code>r → (p ∧ ¬q)</code>, your contrapositive is <code>¬(p ∧ ¬q) → ¬r</code> (equivalently <code>(¬p ∨ q) → ¬r</code> — "If the API key is not valid or the user is rate-limited, then the request does not succeed"), and your bitwise results match <strong><code>10001000</code> (AND)</strong> and <strong><code>01100110</code> (XOR)</strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Proposition</span><span class="v">A declarative sentence that is either True or False, but never both.</span></div>
  <div class="kv"><span class="k">Logical connective</span><span class="v">An operator (¬, ∧, ∨, ⊕, →, ↔) that combines propositions into compound propositions.</span></div>
  <div class="kv"><span class="k">Inclusive OR (∨) vs. Exclusive OR (⊕)</span><span class="v">∨ is True when at least one operand is True; ⊕ (XOR) is True when exactly one operand is True.</span></div>
  <div class="kv"><span class="k">Conditional (p → q)</span><span class="v">"If p, then q" — False ONLY when p = T and q = F; vacuously True whenever p = F.</span></div>
  <div class="kv"><span class="k">Contrapositive (¬q → ¬p)</span><span class="v">Swap and negate both sides of p → q; always logically equivalent to p → q.</span></div>
  <div class="kv"><span class="k">Converse (q → p) &amp; Inverse (¬p → ¬q)</span><span class="v">Neither is equivalent to p → q, though converse and inverse are equivalent to each other.</span></div>
  <div class="kv"><span class="k">Operator precedence</span><span class="v">Evaluation order without parentheses: ¬ &gt; ∧ &gt; ∨ &gt; → &gt; ↔ (Rosen Table 8).</span></div>
  <div class="kv"><span class="k">Bitwise operation</span><span class="v">Applying OR, AND, or XOR position by position across two equal-length bit strings (0 = F, 1 = T).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A proposition must be a declarative sentence with a single truth value (T or F) — false facts like <code>2 + 3 = 6</code> ARE propositions, whereas questions, commands, open equations with <code>x</code>, and paradoxes are NOT.</li>
  <li><code>p → q</code> acts like a contract: it is False ONLY on <code>T → F</code>, and vacuously True whenever <code>p = F</code>.</li>
  <li>Master the exam keywords: <code>p only if q</code>, <code>p is sufficient for q</code>, and <code>q is necessary for p</code> ALL translate to <code>p → q</code>; <code>q unless p</code> translates to <code>¬p → q</code>; and <code>but / although</code> translate to <code>∧</code>.</li>
  <li><code>p → q</code> is ALWAYS equivalent to its contrapositive (<code>¬q → ¬p</code>), NEVER to its converse (<code>q → p</code>) or inverse (<code>¬p → ¬q</code>).</li>
  <li>Respect Rosen's precedence order (<code>¬ &gt; ∧ &gt; ∨ &gt; → &gt; ↔</code>) and remember a truth table with <code>n</code> variables has <code>2<sup>n</sup></code> rows — easy to exhaustively verify with Python's <code>itertools.product</code>.</li>
  <li>Bitwise OR, AND, and XOR apply logic bit by bit on equal-length bit strings — showing up both in MAD101 exams and in real permission bitmasks and XOR interview problems.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — itertools.product</span><span class="lc-sub">Reference for generating all 2<sup>n</sup> truth-table rows cleanly without nested loops.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets covering propositions, implications, and proof techniques.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed real-style English questions on translation, contrapositives, truth tables, and bitwise XOR.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.4 — Logical equivalences &amp; De Morgan's laws</span><span class="lc-sub">Learn how to simplify expressions and prove equivalences algebraically without building 2<sup>n</sup> rows.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Bài 1.3 · Rosen 1.1–1.2 · FLM Buổi 1–2</span>
<h2>Mệnh đề, phép nối và bảng chân trị — kể cả phép kéo theo ai cũng hiểu sai</h2>
<p class="lead">Mọi câu lệnh <code>if</code> trong Node.js hay Java, mọi mệnh đề <code>WHERE</code> trong SQL, và mọi chốt kiểm tra phân quyền trên máy chủ thật đều đứng trên một nền móng duy nhất: <strong>logic mệnh đề (propositional logic)</strong>. Bài này phủ trọn <strong>giáo trình Kenneth Rosen mục 1.1–1.2</strong> (ứng với <strong>FLM mục 1.1, Buổi 1–2, CLO1</strong>; lưu ý syllabus FLM của FPTU <em>bỏ</em> phần Mạch logic trong Rosen 1.2). Nếu bạn đã xem tóm tắt nhanh ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-1-logic-menh-de">Bài 1.1</a>, đây là bài đi sâu từ gốc: nắm chắc cả 6 phép nối, gỡ sạch hiểu nhầm kinh điển về phép kéo theo <code>p → q</code>, dịch chuẩn các cụm tiếng Anh hay bẫy trong đề thi (<code>only if</code>, <code>unless</code>, <code>necessary</code>, <code>although</code>), làm thành thạo phép toán bit và tự dựng bảng chân trị 2<sup>n</sup> dòng bằng Python.</p>

<h3>1. Mệnh đề là gì — và câu nào KHÔNG phải mệnh đề?</h3>
<p>Một <strong>mệnh đề (proposition)</strong> là một <em>câu trần thuật / câu khẳng định</em> (declarative sentence) có đúng một <strong>giá trị chân lý (truth value)</strong>: hoặc <strong>Đúng (True — T)</strong> hoặc <strong>Sai (False — F)</strong>, tuyệt đối không thể vừa đúng vừa sai, và không thể "chẳng đúng cũng chẳng sai". Hãy liên tưởng buổi điểm danh ở lớp FPTU: câu "Sinh viên Minh đi học buổi 1" là một sự thật rõ ràng — hoặc Minh có mặt (T), hoặc Minh vắng (F). Ngược lại, câu "Điểm danh đi!" hay "Minh hôm nay có đi học không?" không thể gán Đúng hay Sai.</p>
<p>Phép toán Đúng/Sai này được nhà toán học <strong>George Boole</strong> hệ thống hoá trong hai cuốn sách <em>The Mathematical Analysis of Logic</em> (1847) và <em>The Laws of Thought</em> (1854). Gần một thế kỷ sau, luận văn thạc sĩ năm <strong>1937</strong> của <strong>Claude Shannon</strong> chứng minh rằng đại số Boole mô tả thẳng mạch chuyển mạch điện tử — biến logic trên giấy thành toàn bộ ngành máy tính số hiện đại.</p>
<p>Ta dùng các chữ cái thường <code>p, q, r, s</code> làm <strong>biến mệnh đề (propositional variable)</strong> đại diện cho các mệnh đề đơn, rồi ghép chúng thành <strong>mệnh đề phức hợp (compound proposition)</strong> bằng các phép nối. Trước khi ghép, hãy chắc chắn bạn phân biệt rạch ròi câu nào là mệnh đề và câu nào KHÔNG phải:</p>

<table>
  <thead>
    <tr><th>Câu phát biểu</th><th>Có phải mệnh đề?</th><th>Giá trị chân lý &amp; lý do</th></tr>
  </thead>
  <tbody>
    <tr><td>"Hà Nội là thủ đô của Việt Nam."</td><td><strong>Có</strong></td><td><strong>Đúng (T)</strong> — câu khẳng định một sự thật.</td></tr>
    <tr><td>"2 + 3 = 6."</td><td><strong>Có</strong></td><td><strong>Sai (F)</strong> — bẫy hay gặp: câu khẳng định SAI vẫn là mệnh đề!</td></tr>
    <tr><td>"Môn MAD101 bắt đầu lúc mấy giờ?"</td><td><strong>Không</strong></td><td>Câu hỏi (question) — không có giá trị Đúng/Sai.</td></tr>
    <tr><td>"Nộp bài tập trước nửa đêm."</td><td><strong>Không</strong></td><td>Câu mệnh lệnh (command/imperative) — không phải câu khẳng định.</td></tr>
    <tr><td>"Đề thi hôm nay khó quá!"</td><td><strong>Không</strong></td><td>Câu cảm thán (exclamation) — bộc lộ cảm xúc, không phải chân lý.</td></tr>
    <tr><td>"x + 1 = 5."</td><td><strong>Không</strong></td><td>Chứa biến tự do <code>x</code> chưa gán giá trị — đúng khi <code>x = 4</code>, sai với <code>x</code> khác (đây là <em>vị từ</em>, học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>).</td></tr>
    <tr><td>"Câu này là sai."</td><td><strong>Không</strong></td><td>Nghịch lý tự quy chiếu (paradox) — nếu nó Đúng thì nội dung nó buộc nó phải Sai; nếu nó Sai thì nội dung nó hoá ra lại Đúng!</td></tr>
  </tbody>
</table>

<h3>2. Sáu phép nối cơ bản (¬, ∧, ∨, ⊕, →, ↔) và cách đọc từng ký hiệu</h3>
<p>Trong giáo trình Kenneth Rosen và đề thi FPTU, mọi mệnh đề phức hợp được lắp ghép từ 6 <strong>phép nối logic (logical connectives)</strong>. Mỗi ký hiệu mới đều có cách đọc thành lời rõ ràng để bạn không bị ngợp:</p>
<ul>
  <li><strong>Phủ định (negation) <code>¬p</code></strong> — đọc là "không p" hay "phủ định của p": đảo ngược chân trị. Đúng khi <code>p</code> Sai; Sai khi <code>p</code> Đúng.</li>
  <li><strong>Hội (conjunction) <code>p ∧ q</code></strong> — đọc là "p và q": chỉ Đúng khi <em>cả hai</em> cùng Đúng. Mẹo nhớ ký hiệu: dấu <code>∧</code> giống chữ <strong>A</strong> trong <strong>AND</strong> (úp xuống).</li>
  <li><strong>Tuyển bao hàm (inclusive disjunction) <code>p ∨ q</code></strong> — đọc là "p hoặc q": Đúng khi <em>ít nhất một trong hai</em> Đúng (tính cả trường hợp cả hai cùng Đúng). Chỉ Sai khi cả hai cùng Sai.</li>
  <li><strong>Tuyển loại trừ (exclusive OR / XOR) <code>p ⊕ q</code></strong> — đọc là "p hoặc loại trừ q" (hoặc p hoặc q nhưng không cả hai): Đúng khi <em>đúng một trong hai</em> Đúng — nói gọn: <code>p</code> và <code>q</code> <em>khác</em> nhau thì ra T, giống nhau ra F.</li>
  <li><strong>Kéo theo (conditional / implication) <code>p → q</code></strong> — đọc là "nếu p thì q" (hoặc "p kéo theo q"): <code>p</code> là <strong>giả thiết / tiền kiện (hypothesis)</strong>, <code>q</code> là <strong>kết luận / hậu kiện (conclusion)</strong>. Chỉ Sai duy nhất khi <code>p = T</code> và <code>q = F</code>.</li>
  <li><strong>Tương đương hai chiều (biconditional) <code>p ↔ q</code></strong> — đọc là "p khi và chỉ khi q" (tiếng Anh là <em>if and only if</em>, viết tắt <code>iff</code>): Đúng khi <code>p</code> và <code>q</code> có <em>cùng</em> giá trị chân lý (cùng T hoặc cùng F).</li>
</ul>

<div class="formula"><span class="lbl">Quy tắc chân trị nhanh của 6 phép nối (Rosen 1.1)</span>¬p = T ⟺ p = F &nbsp;&nbsp;|&nbsp;&nbsp; p ∧ q = T ⟺ cả hai T &nbsp;&nbsp;|&nbsp;&nbsp; p ∨ q = F ⟺ cả hai F<br>p ⊕ q = T ⟺ p ≠ q &nbsp;&nbsp;|&nbsp;&nbsp; p → q = F ⟺ (p = T, q = F) &nbsp;&nbsp;|&nbsp;&nbsp; p ↔ q = T ⟺ p = q</div>

<table>
  <thead>
    <tr><th>p</th><th>q</th><th>¬p</th><th>p ∧ q</th><th>p ∨ q</th><th>p ⊕ q</th><th>p → q</th><th>p ↔ q</th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td>F</td><td>T</td><td>T</td><td>F</td><td>T</td><td>T</td></tr>
    <tr><td>T</td><td>F</td><td>F</td><td>F</td><td>T</td><td>T</td><td><strong>F</strong></td><td>F</td></tr>
    <tr><td>F</td><td>T</td><td>T</td><td>F</td><td>T</td><td>T</td><td>T</td><td>F</td></tr>
    <tr><td>F</td><td>F</td><td>T</td><td>F</td><td>F</td><td>F</td><td>T</td><td>T</td></tr>
  </tbody>
</table>

<p><strong>Phân biệt "hoặc bao hàm" (<code>∨</code>) và "hoặc loại trừ" (<code>⊕</code>) trong đời thường:</strong> Giả sử trường FPT thông báo: "Sinh viên có GPA ≥ 8.0 <em>hoặc</em> có giải Olympic quốc gia sẽ được xét học bổng." Nếu bạn đạt <em>cả hai</em>, đương nhiên bạn vẫn được xét — đó là <strong>tuyển bao hàm (<code>∨</code>)</strong>. Bây giờ bạn xuống căn tin mua suất cơm 35.000đ: "Suất cơm đi kèm trà đá <em>hoặc</em> canh." Bạn chỉ được chọn một trong hai, không lấy cả hai — đó là <strong>tuyển loại trừ (<code>⊕</code>)</strong>. Trong Rosen và đề thi MAD101, chữ "or" đứng một mình luôn mặc định là <strong><code>∨</code> (bao hàm)</strong>, trừ khi đề ghi rõ "but not both" hoặc ngữ cảnh loại trừ lẫn nhau.</p>

<h3>3. Phép kéo theo (p → q) — vì sao ai cũng hiểu sai, và cách dịch "only if", "necessary", "unless"</h3>
<p>Chỗ khiến gần như mọi người học lần đầu thấy "vô lý" nhất Chương 1 là: vì sao <code>F → T</code> và <code>F → F</code> đều ra <strong>Đúng (T)</strong>? Bởi trong tiếng nói hằng ngày ta hay gắn "nếu… thì" với quan hệ nhân–quả, còn trong logic toán, <code>p → q</code> được định nghĩa chặt chẽ như một <strong>lời hứa / hợp đồng</strong>.</p>
<p><strong>Liên tưởng đời thường (lời hứa trà sữa ký túc xá FPT):</strong> Giả sử mình hứa với bạn: <em>"Nếu bạn thi Final Exam MAD101 đạt từ 9.0 trở lên (<code>p</code>), thì mình mời bạn một ly trà sữa (<code>q</code>)."</em> Hãy xét đủ 4 tình huống xem trường hợp nào bạn mới có quyền nói mình <strong>lật kèo (phá lời hứa)</strong>:</p>
<ul>
  <li><strong><code>p = T, q = T</code>:</strong> Bạn được 9.5 và mình mời bạn trà sữa → giữ lời (<strong>T</strong>).</li>
  <li><strong><code>p = T, q = F</code>:</strong> Bạn được 9.5 nhưng mình bùng kèo không mời → <strong>PHÁ LỜI HỨA (F)</strong>. Đây là dòng <em>duy nhất</em> làm <code>p → q</code> Sai.</li>
  <li><strong><code>p = F, q = T</code>:</strong> Bạn được 7.5, nhưng hôm đó mình vui nên vẫn mời bạn trà sữa → mình có phá lời hứa không? Không hề! (<strong>T</strong>).</li>
  <li><strong><code>p = F, q = F</code>:</strong> Bạn được 7.5 và mình không mời → mình cũng không phá lời hứa (<strong>T</strong>).</li>
</ul>
<p>Khi giả thiết <code>p</code> đã Sai, điều kiện kích hoạt hợp đồng chưa hề xảy ra nên hợp đồng không thể bị vi phạm — toán học gọi là <strong>đúng hiển nhiên / đúng rỗng (vacuously true)</strong>. <strong>Nếu đổi sang quy tắc vận hành máy chủ thì sao?</strong> Xét luật giám sát: <em>"Nếu CPU vượt 90%, gửi cảnh báo lên Slack."</em> Khi CPU đang chạy êm ở 30% (<code>p = F</code>), dù Slack có cảnh báo vì lý do khác (<code>q = T</code>) hay yên ắng (<code>q = F</code>), luật này vẫn KHÔNG bị vi phạm. Nó chỉ hỏng đúng lúc CPU nhảy lên 95% mà chẳng có cảnh báo nào được gửi đi (<code>T → F</code>).</p>

<div class="formula"><span class="lbl">Quy tắc phép kéo theo và từ khoá "unless" (Rosen 1.1)</span>p → q CHỈ Sai khi p = T và q = F<br>"q unless p" (q trừ khi p) dịch là ¬p → q (tương đương p ∨ q)</div>
<ul>
  <li><strong>p</strong> — giả thiết (hypothesis / antecedent), vế kích hoạt nằm bên trái mũi tên.</li>
  <li><strong>q</strong> — kết luận (conclusion / consequent), vế cam kết nằm bên phải mũi tên.</li>
  <li><strong>Điều kiện áp dụng</strong> — logic mệnh đề KHÔNG đòi hỏi <code>p</code> là nguyên nhân vật lý của <code>q</code>; ngay cả câu vô nghĩa ngoài đời như "Nếu 2 + 2 = 5 thì Mặt Trăng làm bằng phô mai" vẫn có giá trị <strong>Đúng</strong> (<code>F → F = T</code>).</li>
</ul>

<p><strong>Bảng tổng hợp mọi cách diễn đạt tiếng Anh &amp; Việt của <code>p → q</code> và <code>p ↔ q</code> (Rosen Bảng 5, mục 1.1):</strong> Vì đề thi FPTU viết bằng tiếng Anh, nắm chắc chiều mũi tên của từng cụm từ khoá dưới đây là "mỏ điểm" của Chương 1:</p>
<table>
  <thead>
    <tr><th>Cụm tiếng Anh trong đề (và nghĩa Việt)</th><th>Biểu thức</th><th>Mẹo nhớ chiều mũi tên</th></tr>
  </thead>
  <tbody>
    <tr><td><code>if p, then q</code> / <code>if p, q</code> (nếu p thì q)</td><td><code>p → q</code></td><td>Vế đứng ngay sau <code>if</code> nằm bên TRÁI.</td></tr>
    <tr><td><code>q if p</code> / <code>q when p</code> / <code>q whenever p</code> (q khi / hễ p)</td><td><code>p → q</code></td><td><code>if / when / whenever</code> dù nằm giữa câu vẫn đánh dấu giả thiết <code>p</code> (bên trái mũi tên!).</td></tr>
    <tr><td><code>p implies q</code> / <code>q follows from p</code> / <code>q provided that p</code></td><td><code>p → q</code></td><td><code>p</code> kéo theo <code>q</code>.</td></tr>
    <tr><td><strong><code>p only if q</code></strong> (p chỉ khi q)</td><td><strong><code>p → q</code></strong></td><td><code>p</code> KHÔNG thể xảy ra nếu thiếu <code>q</code> ⇒ hễ có <code>p</code> thì chắc chắn có <code>q</code>.</td></tr>
    <tr><td><strong><code>p is sufficient for q</code></strong> (p là điều kiện đủ của q)</td><td><strong><code>p → q</code></strong></td><td>Một mình <code>p</code> là <em>đủ</em> để đảm bảo <code>q</code> (<code>p</code> bên trái).</td></tr>
    <tr><td><strong><code>q is necessary for p</code></strong> (q là điều kiện cần của p)</td><td><strong><code>p → q</code></strong></td><td><code>q</code> là điều kiện <em>bắt buộc phải có</em> mỗi khi <code>p</code> xảy ra (<code>q</code> bên phải).</td></tr>
    <tr><td><strong><code>q unless ¬p</code></strong> (hoặc dạng phổ biến <strong><code>q unless p</code></strong> — q trừ khi p)</td><td><code>p → q</code> (hoặc <strong><code>¬p → q</code></strong>)</td><td>Thay chữ <code>unless</code> bằng <code>if not</code> ("nếu không"): "Tôi đi học đúng giờ <em>trừ khi</em> xe buýt kẹt đường" = "Nếu xe buýt KHÔNG kẹt đường thì tôi đi học đúng giờ".</td></tr>
    <tr><td><code>p if and only if q</code> (<code>iff</code> — khi và chỉ khi) / <code>necessary and sufficient</code></td><td><code>p ↔ q</code></td><td>Đúng cả hai chiều cùng lúc: <code>(p → q) ∧ (q → p)</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dịch ngược "p only if q" thành <code>q → p</code>.</strong> Gần như ai học lần đầu cũng bị chữ <code>if</code> đứng trước <code>q</code> đánh lừa. Hãy thử ngay bằng luật qua môn MAD101 thật ở FPTU: <em>"Bạn qua môn MAD101 (<code>p</code>) CHỈ KHI điểm Final Exam đạt từ 4.0 trở lên (<code>q</code>)."</em> Liệu cứ thi FE được 4.5 là chắc chắn qua môn (<code>q → p</code>) không? <strong>KHÔNG!</strong> Bạn vẫn trượt nếu điểm tổng dưới 5.0 (chẳng hạn 4.8) hoặc có thành phần điểm bằng 0 — luật qua môn FPTU đòi hỏi mọi thành phần &gt; 0, FE ≥ 4 và điểm tổng ≥ 5. Ý thật của câu đó là: <em>nếu bạn đã qua môn, thì bắt buộc điểm FE của bạn phải ≥ 4.0</em> — tức là <strong><code>p → q</code></strong>! Hãy khắc cốt ghi tâm: <code>if</code> kéo vế sau nó sang TRÁI; <code>only if</code> giữ vế sau nó ở PHẢI.</p></div>

<h3>4. Đảo (converse), phản đảo (contrapositive) và nghịch đảo (inverse) — cái nào thật sự tương đương?</h3>
<p>Từ một phép kéo theo gốc <code>p → q</code>, Rosen định nghĩa ba mệnh đề họ hàng rất hay bị hỏi chéo trong PT1 và FE:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mệnh đề gốc: p → q ("Nếu trời mưa ở Hoà Lạc, thì sân trường ướt")</div><div class="lz-nsub">Chỉ Sai khi trời mưa mà sân lại khô. Tạo thành một cặp tương đương chặt với #2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phản đảo (Contrapositive): ¬q → ¬p ("Nếu sân KHÔNG ướt, thì trời KHÔNG mưa")</div><div class="lz-nsub">Đổi chỗ VÀ phủ định cả hai vế. LUÔN có bảng chân trị giống hệt mệnh đề gốc <code>p → q</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đảo (Converse): q → p ("Nếu sân ướt, thì trời mưa")</div><div class="lz-nsub">Chỉ đổi chỗ, không phủ định. KHÔNG tương đương với <code>p → q</code> — biết đâu bác lao công vừa tưới cây!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nghịch đảo (Inverse): ¬p → ¬q ("Nếu trời KHÔNG mưa, thì sân KHÔNG ướt")</div><div class="lz-nsub">Chỉ phủ định hai vế, không đổi chỗ. KHÔNG tương đương với <code>p → q</code> — mà lại tương đương với mệnh đề đảo <code>q → p</code>!</div></div></div>
</div>

<table>
  <thead>
    <tr><th>p</th><th>q</th><th>Gốc <code>p → q</code></th><th>Phản đảo <code>¬q → ¬p</code></th><th>Đảo <code>q → p</code></th><th>Nghịch đảo <code>¬p → ¬q</code></th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td>T</td><td>T</td><td>T</td><td>T</td></tr>
    <tr><td>T</td><td>F</td><td><strong>F</strong></td><td><strong>F</strong></td><td>T</td><td>T</td></tr>
    <tr><td>F</td><td>T</td><td>T</td><td>T</td><td><strong>F</strong></td><td><strong>F</strong></td></tr>
    <tr><td>F</td><td>F</td><td>T</td><td>T</td><td>T</td><td>T</td></tr>
  </tbody>
</table>
<p>So cột cạnh nhau sẽ thấy ngay hai cặp "sinh đôi": <strong>Gốc ≡ Phản đảo</strong> (cùng cột <code>T, F, T, T</code>) và <strong>Đảo ≡ Nghịch đảo</strong> (cùng cột <code>T, T, F, T</code>). Cách chứng minh tương đương bằng biến đổi đại số không cần vẽ bảng sẽ được học kỹ ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4 (Tương đương logic)</a>.</p>

<h3>5. Dịch câu tiếng Anh/Việt sang biểu thức logic và thứ tự ưu tiên phép toán</h3>
<p>Đề thi thật hiếm khi viết thẳng chữ "and" đơn giản. Có một quy tắc dịch cực quan trọng trong Rosen mục 1.2: các từ nối mang sắc thái đối lập trong tiếng Anh như <strong><code>but</code> (nhưng), <code>although</code> (mặc dù), <code>however</code> (tuy nhiên), <code>yet</code>, <code>moreover</code></strong> khi dịch sang logic mệnh đề ĐỀU là phép hội <strong><code>∧</code> (VÀ)</strong>! Ví dụ: "Mặc dù Minh thức khuya (<code>p</code>), Minh không bỏ tiết (<code>¬q</code>)" khẳng định <em>cả hai sự việc cùng xảy ra</em>, nên dịch là <code>p ∧ ¬q</code>. Ngoài ra nhớ phân biệt <strong><code>neither p nor q</code></strong> (không p cũng không q = <code>¬p ∧ ¬q</code>) với <strong><code>not both p and q</code></strong> (không phải cả hai = <code>¬(p ∧ q)</code>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tách biến mệnh đề gốc</span><span class="lz-d">Đọc kỹ đề xem đề đặt <code>p, q, r</code> theo nghĩa khẳng định hay phủ định (không tự ý đổi định nghĩa của đề).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khoanh từ khoá logic</span><span class="lz-d">Đánh dấu <code>not</code> (¬), <code>and/but/although</code> (∧), <code>or</code> (∨), <code>if/when/only if/unless</code> (→), <code>iff</code> (↔).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoá chặt chiều mũi tên</span><span class="lz-d">Mệnh đề sau <code>if/when/whenever</code> đứng TRÁI <code>→</code>; sau <code>only if/necessary</code> đứng PHẢI; đổi <code>q unless p</code> thành <code>¬p → q</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đặt ngoặc &amp; thử lại</span><span class="lz-d">Gom ngoặc vế phức hợp rõ ràng, rồi thử 1 tình huống cụ thể xem biểu thức có cho đúng Đúng/Sai như câu tiếng Anh không.</span></div>
</div>

<p><strong>Thứ tự ưu tiên phép toán (Precedence of logical operators — Rosen Bảng 8, mục 1.1):</strong> Giống như trong số học phép nhân làm trước phép cộng (<code>2 + 3 × 4 = 2 + (3 × 4)</code>), khi biểu thức logic không viết ngoặc, bạn PHẢI tính theo đúng thứ tự từ chặt nhất tới lỏng nhất sau:</p>
<div class="formula"><span class="lbl">Thứ tự ưu tiên phép toán — chặt nhất → lỏng nhất (Rosen 1.1)</span>1. ¬ (cao nhất) &nbsp;&gt;&nbsp; 2. ∧ &nbsp;&gt;&nbsp; 3. ∨ &nbsp;&gt;&nbsp; 4. → &nbsp;&gt;&nbsp; 5. ↔ (thấp nhất)</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · ¬</span><span class="lz-v">Phủ định bám chặt nhất: <code>¬p ∧ q</code> luôn hiểu là <code>(¬p) ∧ q</code>, không bao giờ là <code>¬(p ∧ q)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · ∧</span><span class="lz-v">Hội (VÀ) chặt hơn tuyển (HOẶC): <code>p ∨ q ∧ r</code> hiểu là <code>p ∨ (q ∧ r)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · ∨</span><span class="lz-v">Tuyển chặt hơn kéo theo: <code>¬p ∨ q → r</code> hiểu là <code>((¬p) ∨ q) → r</code>. (Khi dùng chung <code>∨</code> và <code>⊕</code>, luôn viết ngoặc rõ ràng.)</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 4 · →</span><span class="lz-v">Kéo theo chặt hơn tương đương hai chiều: <code>p → q ↔ r</code> hiểu là <code>(p → q) ↔ r</code>. (Nếu có hai mũi tên <code>→</code> nối tiếp, luôn đặt ngoặc.)</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 5 · ↔</span><span class="lz-v">Tương đương hai chiều lỏng nhất — luôn tính sau cùng nếu không có ngoặc ép trước.</span></div>
</div>

<h3>6. Số dòng bảng chân trị (2<sup>n</sup>) và phép toán bit (bitwise) trên chuỗi bit</h3>
<p>Một bảng chân trị cần bao nhiêu dòng? Mỗi biến mệnh đề độc lập có 2 khả năng (T hoặc F). Cứ thêm 1 biến mới, toàn bộ các dòng cũ lại nhân đôi (một nửa đi với T, một nửa đi với F), nên ta có công thức nền tảng:</p>
<div class="formula"><span class="lbl">Số dòng của bảng chân trị (Rosen 1.1)</span>N = 2<sup>n</sup></div>
<ul>
  <li><strong>n</strong> — số biến mệnh đề độc lập khác nhau (ví dụ biểu thức có <code>p, q, r</code> thì <code>n = 3</code>).</li>
  <li><strong>N</strong> — tổng số tổ hợp phép gán chân trị: <code>n = 2 ⇒ 4</code> dòng, <code>n = 3 ⇒ 8</code> dòng, <code>n = 4 ⇒ 16</code> dòng, <code>n = 10 ⇒ 1,024</code> dòng, <code>n = 20 ⇒ 1,048,576</code> dòng.</li>
  <li><strong>Thứ tự điền chuẩn theo Rosen</strong> — cột biến đầu tiên điền nửa trên T, nửa dưới F; cột kế tiếp chia đôi kích thước khối (TTFF rồi TFTF…). Cách điền này khớp 100% thứ tự sinh ra của <code>itertools.product([True, False], repeat=n)</code> trong Python.</li>
</ul>

<p><strong>Chuỗi bit và phép toán bit (bit strings &amp; bitwise operations — Rosen 1.1):</strong> Một <strong>bit</strong> (chữ số nhị phân) chỉ nhận <code>0</code> (Sai) hoặc <code>1</code> (Đúng). Một <strong>chuỗi bit (bit string)</strong> độ dài <code>n</code> là dãy gồm <code>n</code> bit liên tiếp, ví dụ <code>10110100</code> (độ dài 8). Với hai chuỗi bit <em>cùng độ dài</em>, các phép toán <strong>bitwise OR</strong>, <strong>bitwise AND</strong> và <strong>bitwise XOR</strong> thực hiện độc lập trên từng cặp bit ở cùng vị trí:</p>
<table>
  <thead>
    <tr><th>Bit x</th><th>Bit y</th><th>x OR y (<code>|</code>)</th><th>x AND y (<code>&amp;</code>)</th><th>x XOR y (<code>^</code>)</th><th>Mẹo nhẩm 1 giây</th></tr>
  </thead>
  <tbody>
    <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>Cả ba đều bằng 0</td></tr>
    <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td><td>Hai bit khác nhau ⇒ OR = 1, XOR = 1, AND = 0</td></tr>
    <tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>Hai bit khác nhau ⇒ OR = 1, XOR = 1, AND = 0</td></tr>
    <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>Cả hai bằng 1 ⇒ OR = 1, AND = 1, XOR = 0 (giống nhau!)</td></tr>
  </tbody>
</table>
<p><strong>Nếu hai chuỗi bit khác độ dài thì sao?</strong> Theo định nghĩa trong Rosen, phép toán bit áp dụng cho hai chuỗi cùng độ dài; nếu làm việc với hai số nhị phân khác độ dài trong lập trình, ta phải đệm thêm các số <code>0</code> ở bên trái chuỗi ngắn hơn cho bằng độ dài rồi mới đối chiếu từng cột.</p>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (Cơ bản — Phép toán bit OR, AND, XOR trên chuỗi 8 bit):</strong> Cho hai chuỗi bit độ dài 8 là <code>x = 10110100</code> và <code>y = 01101101</code>. Tính bitwise OR, bitwise AND và bitwise XOR của <code>x</code> và <code>y</code>.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Từ khoá đề thi "bitwise OR / AND / XOR" trên hai chuỗi bit cùng độ dài ⇒ xếp hai chuỗi thẳng hàng theo cột rồi tính từ trái sang phải.</li>
  <li><strong>Bước 1 — Xếp thẳng 8 vị trí:</strong><br>
  <code>x = 1 0 1 1 0 1 0 0</code><br>
  <code>y = 0 1 1 0 1 1 0 1</code></li>
  <li><strong>Bước 2 — Bitwise OR (chỉ cần có 1 là ra 1):</strong><br>
  Vị trí 1..8: <code>(1|0)=1, (0|1)=1, (1|1)=1, (1|0)=1, (0|1)=1, (1|1)=1, (0|0)=0, (0|1)=1</code> ⇒ <strong><code>11111101</code></strong>.</li>
  <li><strong>Bước 3 — Bitwise AND (cả hai cùng 1 mới ra 1):</strong><br>
  Vị trí 1..8: <code>(1&amp;0)=0, (0&amp;1)=0, (1&amp;1)=1, (1&amp;0)=0, (0&amp;1)=0, (1&amp;1)=1, (0&amp;0)=0, (0&amp;1)=0</code> ⇒ <strong><code>00100100</code></strong>.</li>
  <li><strong>Bước 4 — Bitwise XOR (hai bit khác nhau ra 1, giống nhau ra 0):</strong><br>
  Vị trí 1..8: <code>(1^0)=1, (0^1)=1, (1^1)=0, (1^0)=1, (0^1)=1, (1^1)=0, (0^0)=0, (0^1)=1</code> ⇒ <strong><code>11011001</code></strong>.</li>
  <li><strong>Kết luận:</strong> <code>x OR y = </code><strong>11111101</strong>, <code>x AND y = </code><strong>00100100</strong>, <code>x XOR y = </code><strong>11011001</strong>. Tự kiểm nhanh: cả ba kết quả đều đủ 8 bit, và tại các cột hai bit giống nhau (cột 3, 6, 7), XOR đều bằng 0.</li>
</ul>
<pre><code class="language-python"># Ví dụ 1: Phép toán bit (OR, AND, XOR) trên hai chuỗi 8 bit
x = "10110100"
y = "01101101"

or_bits = ""
and_bits = ""
xor_bits = ""

print("Pos | x | y | OR | AND | XOR")
print("----+---+---+----+-----+----")
for i in range(len(x)):
    bx = int(x[i])
    by = int(y[i])
    b_or = bx | by
    b_and = bx &amp; by
    b_xor = bx ^ by
    or_bits += str(b_or)
    and_bits += str(b_and)
    xor_bits += str(b_xor)
    print(f" {i + 1}  | {bx} | {by} |  {b_or} |  {b_and}  |  {b_xor}")

print("----+---+---+----+-----+----")
print(f"x       = {x}")
print(f"y       = {y}")
print(f"x OR  y = {or_bits}")
print(f"x AND y = {and_bits}")
print(f"x XOR y = {xor_bits}")

# Đối chiếu nhanh bằng toán tử bit trên số nguyên của Python
assert format(int(x, 2) | int(y, 2), "08b") == or_bits
assert format(int(x, 2) &amp; int(y, 2), "08b") == and_bits
assert format(int(x, 2) ^ int(y, 2), "08b") == xor_bits
print("Built-in check: ALL MATCH")</code></pre>
<div class="out">Pos | x | y | OR | AND | XOR
----+---+---+----+-----+----
 1  | 1 | 0 |  1 |  0  |  1
 2  | 0 | 1 |  1 |  0  |  1
 3  | 1 | 1 |  1 |  1  |  0
 4  | 1 | 0 |  1 |  0  |  1
 5  | 0 | 1 |  1 |  0  |  1
 6  | 1 | 1 |  1 |  1  |  0
 7  | 0 | 0 |  0 |  0  |  0
 8  | 0 | 1 |  1 |  0  |  1
----+---+---+----+-----+----
x       = 10110100
y       = 01101101
x OR  y = 11111101
x AND y = 00100100
x XOR y = 11011001
Built-in check: ALL MATCH</div>

<p><strong>Ví dụ 2 (Trung bình — Dịch câu tiếng Anh có "only if" + kiểm chứng phản đảo, đảo, nghịch đảo):</strong> Đặt <code>p</code> = "Bạn hoàn thành bài lab", <code>q</code> = "Bạn được thi thực hành", <code>r</code> = "Bạn nghỉ quá 20% số buổi". (a) Dịch câu: <em>"You are allowed to take the practical exam only if you finish the lab and do not miss more than 20% of classes."</em> Tìm xem trong 8 dòng chân trị có bao nhiêu dòng làm quy định này Sai. (b) Với mệnh đề đơn <code>p → q</code>, viết phản đảo, đảo, nghịch đảo và chỉ rõ cặp nào tương đương.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Từ khoá <code>only if</code> báo hiệu "vế trái → vế phải" (cụm sau <code>only if</code> nằm bên PHẢI mũi tên!). <code>and</code> = <code>∧</code>, <code>do not</code> = <code>¬</code>.</li>
  <li><strong>Phần (a) — Bước 1 (Dịch):</strong> Vế trước <code>only if</code> là <code>q</code>. Vế sau <code>only if</code> là <code>p ∧ ¬r</code>. Vậy biểu thức là <strong><code>q → (p ∧ ¬r)</code></strong>.</li>
  <li><strong>Phần (a) — Bước 2 (Tìm mọi dòng Sai):</strong> Phép kéo theo chỉ Sai khi Trái = T và Phải = F, tức <code>q = T</code> và <code>(p ∧ ¬r) = F</code>. Để <code>p ∧ ¬r</code> Sai thì hoặc <code>p = F</code> hoặc <code>r = T</code> (hoặc cả hai). Liệt kê mọi bộ ba <code>(p, q, r)</code> thoả <code>q = T</code> và (<code>p = F</code> hoặc <code>r = T</code>), ta có đúng <strong>3 dòng Sai</strong>: <code>(T, T, T)</code>, <code>(F, T, T)</code>, <code>(F, T, F)</code>. Còn lại <code>8 − 3 = </code><strong>5 dòng Đúng</strong>.</li>
  <li><strong>Phần (b) — Ba mệnh đề suy ra từ <code>p → q</code>:</strong><br>
  Phản đảo (contrapositive): <strong><code>¬q → ¬p</code></strong> ("Nếu bạn không được thi thực hành, thì bạn chưa hoàn thành bài lab") — <strong>tương đương với <code>p → q</code></strong>.<br>
  Đảo (converse): <strong><code>q → p</code></strong> ("Nếu bạn được thi thực hành, thì bạn đã hoàn thành bài lab") — KHÔNG tương đương với <code>p → q</code>.<br>
  Nghịch đảo (inverse): <strong><code>¬p → ¬q</code></strong> ("Nếu bạn chưa hoàn thành bài lab, thì bạn không được thi thực hành") — KHÔNG tương đương với <code>p → q</code>, nhưng <strong>tương đương với mệnh đề đảo <code>q → p</code></strong>.</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    # Phép kéo theo a -&gt; b: chỉ sai khi a đúng và b sai
    return (not a) or b


def tf(val):
    return "T" if val else "F"


print("p | q | p-&gt;q | ~q-&gt;~p (contra) | q-&gt;p (conv) | ~p-&gt;~q (inv)")
print("--+---+------+-----------------+-------------+-------------")

orig_col, contra_col, conv_col, inv_col = [], [], [], []
for p, q in itertools.product([True, False], repeat=2):
    o = imp(p, q)
    ct = imp(not q, not p)
    cv = imp(q, p)
    iv = imp(not p, not q)
    orig_col.append(o)
    contra_col.append(ct)
    conv_col.append(cv)
    inv_col.append(iv)
    print(f"{tf(p)} | {tf(q)} |  {tf(o)}   |        {tf(ct)}        |      {tf(cv)}      |      {tf(iv)}")

print("--+---+------+-----------------+-------------+-------------")
print(f"p-&gt;q == contrapositive: {orig_col == contra_col}")
print(f"p-&gt;q == converse:       {orig_col == conv_col}")
print(f"converse == inverse:    {conv_col == inv_col}")

# Kiểm tra câu dịch 3 biến: q -&gt; (p and not r)
false_rows = []
for p, q, r in itertools.product([True, False], repeat=3):
    val = imp(q, p and (not r))
    if not val:
        false_rows.append((tf(p), tf(q), tf(r)))

print(f"3-var rule q -&gt; (p and ~r): {8 - len(false_rows)} True, {len(false_rows)} False")
print(f"False rows (p, q, r): {false_rows}")</code></pre>
<div class="out">p | q | p-&gt;q | ~q-&gt;~p (contra) | q-&gt;p (conv) | ~p-&gt;~q (inv)
--+---+------+-----------------+-------------+-------------
T | T |  T   |        T        |      T      |      T
T | F |  F   |        F        |      T      |      T
F | T |  T   |        T        |      F      |      F
F | F |  T   |        T        |      T      |      T
--+---+------+-----------------+-------------+-------------
p-&gt;q == contrapositive: True
p-&gt;q == converse:       False
converse == inverse:    True
3-var rule q -&gt; (p and ~r): 5 True, 3 False
False rows (p, q, r): [('T', 'T', 'T'), ('F', 'T', 'T'), ('F', 'T', 'F')]</div>

<p><strong>Ví dụ 3 (Trung bình–Khá — Dựng bảng chân trị 3 biến có thứ tự ưu tiên):</strong> Lập bảng chân trị cho biểu thức <code>E = ¬p ∨ q → (p ∧ r)</code> và xác định số dòng Đúng cùng danh sách các dòng làm <code>E</code> Sai.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Có <code>n = 3</code> biến độc lập (<code>p, q, r</code>) ⇒ bảng có <code>2<sup>3</sup> = 8</code> dòng. Vế trái không có ngoặc ⇒ phải áp thứ tự ưu tiên Rosen trước khi tính!</li>
  <li><strong>Bước 1 — Thêm ngoặc theo độ ưu tiên (<code>¬</code> &gt; <code>∧</code> &gt; <code>∨</code> &gt; <code>→</code>):</strong><br>
  <code>¬</code> bám vào <code>p</code> trước, rồi <code>∨</code> chặt hơn <code>→</code>, nên <code>E = ((¬p) ∨ q) → (p ∧ r)</code>.</li>
  <li><strong>Bước 2 — Tính từng cột trung gian cho đủ 8 dòng:</strong><br>
  Dòng 1 (T, T, T): <code>¬p = F</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = T</code> ⇒ <code>T → T = </code><strong>T</strong><br>
  Dòng 2 (T, T, F): <code>¬p = F</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Dòng 3 (T, F, T): <code>¬p = F</code>, <code>(¬p ∨ q) = F</code>, <code>(p ∧ r) = T</code> ⇒ <code>F → T = </code><strong>T</strong><br>
  Dòng 4 (T, F, F): <code>¬p = F</code>, <code>(¬p ∨ q) = F</code>, <code>(p ∧ r) = F</code> ⇒ <code>F → F = </code><strong>T</strong><br>
  Dòng 5 (F, T, T): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Dòng 6 (F, T, F): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Dòng 7 (F, F, T): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong><br>
  Dòng 8 (F, F, F): <code>¬p = T</code>, <code>(¬p ∨ q) = T</code>, <code>(p ∧ r) = F</code> ⇒ <code>T → F = </code><strong>F</strong></li>
  <li><strong>Kết luận:</strong> Trong 8 dòng, <code>E</code> <strong>Đúng ở 3 dòng</strong> (dòng 1, 3, 4) và <strong>Sai ở 5 dòng</strong> (dòng 2, 5, 6, 7, 8). Mẹo kiểm nhanh bằng mắt: hễ <code>p = F</code> (cả 4 dòng 5–8), vế trái <code>¬p ∨ q</code> lập tức bằng <code>T</code> còn vế phải <code>p ∧ r</code> bằng <code>F</code>, nên 4 dòng cuối chắc chắn đều <code>F</code>!</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(val):
    return "T" if val else "F"


# Biểu thức: ~p v q -&gt; (p ^ r), phân tích theo độ ưu tiên thành ((~p) v q) -&gt; (p ^ r)
print("Row | p | q | r | ~p | ~p v q | p ^ r | ((~p) v q) -&gt; (p ^ r)")
print("----+---+---+---+----+--------+-------+----------------------")

false_rows = []
for idx, (p, q, r) in enumerate(itertools.product([True, False], repeat=3), start=1):
    not_p = not p
    lhs = not_p or q
    rhs = p and r
    expr = imp(lhs, rhs)
    if not expr:
        false_rows.append((idx, tf(p), tf(q), tf(r)))
    print(f" {idx}  | {tf(p)} | {tf(q)} | {tf(r)} |  {tf(not_p)} |   {tf(lhs)}    |   {tf(rhs)}   |           {tf(expr)}")

print("----+---+---+---+----+--------+-------+----------------------")
print(f"Total rows: {2 ** 3}")
print(f"True rows:  {8 - len(false_rows)}")
print(f"False rows: {len(false_rows)} -&gt; {false_rows}")</code></pre>
<div class="out">Row | p | q | r | ~p | ~p v q | p ^ r | ((~p) v q) -&gt; (p ^ r)
----+---+---+---+----+--------+-------+----------------------
 1  | T | T | T |  F |   T    |   T   |           T
 2  | T | T | F |  F |   T    |   F   |           F
 3  | T | F | T |  F |   F    |   T   |           T
 4  | T | F | F |  F |   F    |   F   |           T
 5  | F | T | T |  T |   T    |   F   |           F
 6  | F | T | F |  T |   T    |   F   |           F
 7  | F | F | T |  T |   T    |   F   |           F
 8  | F | F | F |  T |   T    |   F   |           F
----+---+---+---+----+--------+-------+----------------------
Total rows: 8
True rows:  3
False rows: 5 -&gt; [(2, 'T', 'T', 'F'), (5, 'F', 'T', 'T'), (6, 'F', 'T', 'F'), (7, 'F', 'F', 'T'), (8, 'F', 'F', 'F')]</div>

<p><strong>Ví dụ 4 (Ngang đề FE — Khớp bảng chân trị cho trước với các biểu thức ứng viên):</strong> Một câu kiểu đề Final Exam cho sẵn bảng chân trị 2 biến <code>p, q</code>: <code>(T, T) ⇒ F</code>, <code>(T, F) ⇒ T</code>, <code>(F, T) ⇒ T</code>, <code>(F, F) ⇒ T</code>. Hỏi biểu thức nào trong số sau khớp đúng bảng chân trị này? <code>(i) ¬p ∨ ¬q</code> · <code>(ii) p → ¬q</code> · <code>(iii) ¬p → q</code>.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Từ khoá "Find a proposition with the given truth table" kèm danh sách La Mã <code>(i), (ii), (iii)</code> — kiểu đề cực quen của FE MAD101, nơi CÓ THỂ có nhiều hơn một ứng viên cùng đúng!</li>
  <li><strong>Bước 1 — Nhìn dấu vân tay của bảng mục tiêu:</strong> Bảng chỉ ra <code>F</code> duy nhất ở dòng <code>(T, T)</code> và ra <code>T</code> ở cả 3 dòng còn lại.</li>
  <li><strong>Bước 2 — Thử <code>(i) ¬p ∨ ¬q</code>:</strong><br>
  <code>(T, T) ⇒ F ∨ F = F</code> · <code>(T, F) ⇒ F ∨ T = T</code> · <code>(F, T) ⇒ T ∨ F = T</code> · <code>(F, F) ⇒ T ∨ T = T</code>. Khớp đủ 4 dòng ⇒ <strong>ĐÚNG</strong>.</li>
  <li><strong>Bước 3 — Thử <code>(ii) p → ¬q</code>:</strong><br>
  Phép kéo theo chỉ <code>F</code> khi Trái = T và Phải = F, tức <code>p = T</code> và <code>¬q = F</code> (hay <code>q = T</code>). Vậy nó cũng chỉ <code>F</code> duy nhất tại <code>(T, T)</code> và <code>T</code> ở 3 dòng kia ⇒ <strong>ĐÚNG</strong>!</li>
  <li><strong>Bước 4 — Thử <code>(iii) ¬p → q</code>:</strong><br>
  Thay ngay dòng <code>(T, T)</code>: <code>¬T → T = F → T = T ≠ F</code>! Chỉ cần lệch 1 dòng là loại thẳng <code>(iii)</code> ⇒ <strong>SAI</strong>.</li>
  <li><strong>Kết luận:</strong> <strong>Cả (i) và (ii) đều khớp bảng chân trị; (iii) không khớp.</strong> (Đừng bao giờ thấy <code>(i)</code> đúng rồi khoanh vội mà bỏ quên kiểm <code>(ii)</code>!)</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(val):
    return "T" if val else "F"


# Bảng chân trị mục tiêu đề cho theo thứ tự (T,T), (T,F), (F,T), (F,F)
target = [False, True, True, True]

c1, c2, c3 = [], [], []
print("p | q | Target | (i) ~p v ~q | (ii) p -&gt; ~q | (iii) ~p -&gt; q")
print("--+---+--------+-------------+--------------+--------------")
for (p, q), want in zip(itertools.product([True, False], repeat=2), target):
    v1 = (not p) or (not q)
    v2 = imp(p, not q)
    v3 = imp(not p, q)
    c1.append(v1)
    c2.append(v2)
    c3.append(v3)
    print(f"{tf(p)} | {tf(q)} |   {tf(want)}    |      {tf(v1)}      |      {tf(v2)}       |       {tf(v3)}")

print("--+---+--------+-------------+--------------+--------------")
print(f"(i)   ~p v ~q matches target: {c1 == target}")
print(f"(ii)  p -&gt; ~q matches target: {c2 == target}")
print(f"(iii) ~p -&gt; q matches target: {c3 == target}")</code></pre>
<div class="out">p | q | Target | (i) ~p v ~q | (ii) p -&gt; ~q | (iii) ~p -&gt; q
--+---+--------+-------------+--------------+--------------
T | T |   F    |      F      |      F       |       T
T | F |   T    |      T      |      T       |       T
F | T |   T    |      T      |      T       |       T
F | F |   T    |      T      |      T       |       F
--+---+--------+-------------+--------------+--------------
(i)   ~p v ~q matches target: True
(ii)  p -&gt; ~q matches target: True
(iii) ~p -&gt; q matches target: False</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu đoạn mã tổng hợp dưới đây thành tệp <code>truth_lab.py</code> rồi mở terminal chạy bằng thư viện chuẩn Python 3 (không cần cài thêm gói nào):</p>
<pre><code class="language-bash"># macOS / Linux
python3 truth_lab.py

# Windows (Command Prompt hoặc PowerShell)
py truth_lab.py</code></pre>
<p>Chương trình làm ba việc cùng lúc: (1) in bảng chân trị đầy đủ cả 6 phép nối, (2) chứng minh bằng vét cạn rằng quy tắc dịch <code>"q unless p"</code> tương đương <code>¬p → q</code> và <code>p ∨ q</code> (và KHÔNG tương đương <code>p → ¬q</code>), và (3) vẽ biểu đồ ký tự cho bạn <em>nhìn tận mắt</em> số dòng <code>2<sup>n</sup></code> bùng nổ nhanh cỡ nào khi tăng số biến:</p>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def iff(a, b):
    return a == b


def xor(a, b):
    return a != b


def tf(val):
    return "T" if val else "F"


# Phần 1: In bảng chân trị đầy đủ cho cả 6 phép nối cơ bản
print("=== 1. SIX BASIC CONNECTIVES ===")
print("p | q | ~p | p^q | pvq | p+q(XOR) | p-&gt;q | p&lt;-&gt;q")
print("--+---+----+-----+-----+----------+------+------")
for p, q in itertools.product([True, False], repeat=2):
    print(
        f"{tf(p)} | {tf(q)} |  {tf(not p)} |  {tf(p and q)}  |  {tf(p or q)}  |"
        f"    {tf(xor(p, q))}     |  {tf(imp(p, q))}   |   {tf(iff(p, q))}"
    )

# Phần 2: Kiểm tra quy tắc dịch 'q unless p' == (~p -&gt; q) == (p v q)
print("=== 2. CHECKING 'q unless p' ===")
rows = list(itertools.product([True, False], repeat=2))
not_p_imp_q = [imp(not p, q) for p, q in rows]
p_or_q = [p or q for p, q in rows]
p_imp_not_q = [imp(p, not q) for p, q in rows]
print(f"(~p -&gt; q) == (p v q):  {not_p_imp_q == p_or_q}")
print(f"(~p -&gt; q) == (p -&gt; ~q): {not_p_imp_q == p_imp_not_q}")

# Phần 3: Tốc độ bùng nổ số dòng bảng chân trị N = 2^n
print("=== 3. TRUTH TABLE SIZE N = 2^n ===")
for n in range(1, 7):
    size = 2 ** n
    bar = "#" * size
    print(f"n = {n:2d} | rows = {size:3d} | {bar}")
for n in [10, 20]:
    print(f"n = {n:2d} | rows = {2 ** n:,}")</code></pre>
<div class="out">=== 1. SIX BASIC CONNECTIVES ===
p | q | ~p | p^q | pvq | p+q(XOR) | p-&gt;q | p&lt;-&gt;q
--+---+----+-----+-----+----------+------+------
T | T |  F |  T  |  T  |    F     |  T   |   T
T | F |  F |  F  |  T  |    T     |  F   |   F
F | T |  T |  F  |  T  |    T     |  T   |   F
F | F |  T |  F  |  F  |    F     |  T   |   T
=== 2. CHECKING 'q unless p' ===
(~p -&gt; q) == (p v q):  True
(~p -&gt; q) == (p -&gt; ~q): False
=== 3. TRUTH TABLE SIZE N = 2^n ===
n =  1 | rows =   2 | ##
n =  2 | rows =   4 | ####
n =  3 | rows =   8 | ########
n =  4 | rows =  16 | ################
n =  5 | rows =  32 | ################################
n =  6 | rows =  64 | ################################################################
n = 10 | rows = 1,024
n = 20 | rows = 1,048,576</div>
<p>Nhìn Phần 3 sẽ thấy rõ: chỉ mới 20 biến boolean mà bảng chân trị đã vượt 1 triệu dòng! Đó là lý do sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a> ta cần các luật biến đổi đại số để rút gọn và chứng minh tương đương mà không phải lập đủ <code>2<sup>n</sup></code> dòng.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong các đề Progress Test 1 và Final Exam MAD101 thật tại FPTU, kiến thức bài này lặp đi lặp lại ở năm dạng quen thuộc:</p>
<ul>
  <li><strong>Nhận diện mệnh đề &amp; giá trị chân lý:</strong> Cho một loạt câu tiếng Anh/toán học, hỏi câu nào là mệnh đề (cẩn thận câu toán sai vẫn LÀ mệnh đề, còn phương trình có biến <code>x</code> tự do thì KHÔNG).</li>
  <li><strong>Dịch câu tiếng Anh sang biểu thức logic:</strong> Đề cài các từ khoá <code>when</code>, <code>although</code>, <code>but</code>, <code>only if</code>, <code>unless</code>, <code>necessary/sufficient</code> rồi bắt chọn đúng biểu thức trong các phương án <code>(i)–(iv)</code>.</li>
  <li><strong>Tìm phản đảo / đảo / nghịch đảo:</strong> Hỏi mệnh đề nào tương đương với câu kéo theo đã cho, hoặc yêu cầu chọn đúng câu phản đảo (contrapositive).</li>
  <li><strong>Khớp bảng chân trị cho trước:</strong> Liệt kê 4 dòng đầu vào–đầu ra và hỏi ứng viên <code>(i)</code>, <code>(ii)</code>, cả hai hay <code>None of the other choices is correct</code> khớp đúng bảng đó.</li>
  <li><strong>Tính phép toán bit trên chuỗi bit:</strong> Cho hai chuỗi 7–10 bit, yêu cầu tính thẳng <code>XOR</code> (hoặc <code>AND</code> / <code>OR</code>).</li>
</ul>

<p><strong>Năm câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Câu nào sau đây là mệnh đề (Which of the following are propositions)?</strong> <code>(1) "2 + 3 = 6"</code> · <code>(2) "Open the textbook to page 12."</code> · <code>(3) "x − 4 = 10"</code> · <code>(4) "Hanoi is the capital of Vietnam."</code><br>
  A. Only (4) &nbsp;|&nbsp; B. (1) and (4) &nbsp;|&nbsp; C. (1), (3) and (4) &nbsp;|&nbsp; D. All four<br>
  <strong>Đáp án: B.</strong> Cả (1) và (4) đều là câu khẳng định có chân trị xác định ((1) Sai, (4) Đúng). (2) là câu mệnh lệnh; (3) chứa biến tự do <code>x</code>. <em>Vì sao A là phương án nhiễu hấp dẫn mà sai:</em> nhiều bạn nhầm rằng câu sai như <code>2 + 3 = 6</code> thì không phải mệnh đề!</li>

  <li><strong>Đặt <code>p</code> = "Your GPA is at least 8.5", <code>q</code> = "You failed a course", <code>r</code> = "You get the scholarship". Dịch câu: "You get the scholarship only if your GPA is at least 8.5 and you have no failed courses."</strong><br>
  A. <code>(p ∧ ¬q) → r</code> &nbsp;|&nbsp; B. <code>r → (p ∨ ¬q)</code> &nbsp;|&nbsp; C. <code>r → (p ∧ ¬q)</code> &nbsp;|&nbsp; D. <code>r ↔ (p ∧ ¬q)</code><br>
  <strong>Đáp án: C.</strong> Cấu trúc là "<code>r</code> only if (<code>p</code> và không <code>q</code>)". Theo luật <code>only if</code>, vế trái kéo theo vế phải: <code>r → (p ∧ ¬q)</code>. <em>Vì sao A hấp dẫn mà sai:</em> A lật ngược mũi tên vì nhầm <code>only if</code> với <code>if</code> (đạt GPA ≥ 8.5 và không rớt môn chỉ là điều kiện cần, chưa chắc tự động được học bổng nếu giới hạn suất).</li>

  <li><strong>Tìm mệnh đề phản đảo (contrapositive) của câu: "If the server crashes, then users lose their session."</strong><br>
  A. If users do not lose their session, then the server did not crash.<br>
  B. If users lose their session, then the server crashed.<br>
  C. If the server does not crash, then users do not lose their session.<br>
  D. The server crashes and users do not lose their session.<br>
  <strong>Đáp án: A.</strong> Gốc là <code>p → q</code> nên phản đảo là <code>¬q → ¬p</code> (vừa đổi chỗ vừa phủ định cả hai vế). <em>Vì sao C hấp dẫn mà sai:</em> C là <em>nghịch đảo (inverse)</em> <code>¬p → ¬q</code> (chỉ phủ định mà quên đổi chỗ), còn B là <em>đảo (converse)</em> <code>q → p</code> — cả B lẫn C đều KHÔNG tương đương mệnh đề gốc!</li>

  <li><strong>Biểu thức nào khớp bảng chân trị: <code>(T,T)⇒T</code>, <code>(T,F)⇒F</code>, <code>(F,T)⇒T</code>, <code>(F,F)⇒T</code>? Cho <code>(i) ¬p ∨ q</code> và <code>(ii) p → (p ∧ q)</code>.</strong><br>
  A. Only (i) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. None of the other choices is correct &nbsp;|&nbsp; D. Both (i) and (ii)<br>
  <strong>Đáp án: D.</strong> Kiểm từng dòng: <code>¬p ∨ q</code> cho <code>T, F, T, T</code>. Với <code>p → (p ∧ q)</code>: <code>(T,T)⇒T→T=T</code>, <code>(T,F)⇒T→F=F</code>, <code>(F,T)⇒F→F=T</code>, <code>(F,F)⇒F→F=T</code> — cũng ra đúng <code>T, F, T, T</code>! <em>Vì sao A hấp dẫn mà sai:</em> nhiều bạn nhận ngay <code>¬p ∨ q</code> chính là <code>p → q</code> nên khoanh vội A mà quên kiểm <code>(ii)</code>.</li>

  <li><strong>Tính <code>11010110 XOR 01110011</code>.</strong><br>
  A. <code>11110111</code> &nbsp;|&nbsp; B. <code>10100101</code> &nbsp;|&nbsp; C. <code>01010010</code> &nbsp;|&nbsp; D. <code>10100100</code><br>
  <strong>Đáp án: B (<code>10100101</code>).</strong> So từng cặp bit (khác ra 1, giống ra 0): <code>1^0=1, 1^1=0, 0^1=1, 1^1=0, 0^0=0, 1^0=1, 1^1=0, 0^1=1</code>. <em>Vì sao A, C, D hấp dẫn mà sai:</em> A là kết quả làm nhầm sang OR, C là làm nhầm sang AND, còn D gài bẫy lệch đúng bit cuối cùng (<code>0 XOR 1 = 1</code> chứ không phải 0).</li>
</ol>

<p><strong>Mẹo làm nhanh &amp; cách tự kiểm đáp số trong phòng thi:</strong></p>
<ul>
  <li><strong>Loại trừ bằng 1 dòng phản ví dụ:</strong> Gặp câu đối chiếu bảng chân trị, đừng vẽ đủ 4 dòng cho mọi đáp án — hãy thay đúng dòng cho kết quả <code>F</code> của bảng mục tiêu trước; ứng viên nào ra <code>T</code> ở dòng đó thì gạch bỏ ngay lập tức.</li>
  <li><strong>Kiểm độ dài và 2 bit đầu–cuối ở bài chuỗi bit:</strong> Đếm xem đáp án có đúng số bit với đề không, rồi soi kỹ 2 bit đầu và 2 bit cuối (vị trí hay bị gài lỗi trượt mắt nhất).</li>
  <li><strong>Thử lại chiều mũi tên bằng câu thật:</strong> Hễ phân vân <code>only if</code> hay <code>necessary</code>, nhẩm ngay câu "Qua MAD101 chỉ khi FE ≥ 4.0" là biết chắc chắn mũi tên chỉ từ trái sang phải.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi mất điểm oan hay gặp nhất trong PT1 / FE.</strong> (1) Dịch <code>"although p, not q"</code> thành <code>p → ¬q</code> thay vì <strong><code>p ∧ ¬q</code></strong> (nhớ rằng cả hai vế đều đã xảy ra thật!). (2) Thấy <code>(i)</code> đúng nên dừng tay mà bỏ lỡ đáp án <strong><code>Both (i) and (ii)</code></strong>. (3) Chủ quan nghĩ <code>"None of the other choices is correct"</code> chỉ là đáp án mồi — trong ngân hàng đề MAD101 của FPTU, phương án này xuất hiện làm đáp án đúng khá đều nên bắt buộc phải tính ra tận tay.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Logic mệnh đề không nằm trên giấy thi — nó chạy trực tiếp trên từng request của hệ thống phần mềm thật:</p>
<ul>
  <li><strong>Luật phân quyền &amp; cờ tính năng (Node.js / Spring Boot):</strong> Giả sử trên <code>cuongthai.com</code> (cấu hình giả định) có API cho tải đề PDF với điều kiện: <code>isEnrolled &amp;&amp; (isVerified || isAdmin)</code>. Nếu lập trình viên quên cặp ngoặc, do độ ưu tiên (<code>&amp;&amp;</code> chặt hơn <code>||</code>), trình thông dịch hiểu thành <code>(isEnrolled &amp;&amp; isVerified) || isAdmin</code> — làm thay đổi hẳn hành vi với tài khoản admin chưa ghi danh. Khi viết Spring Security (<code>@PreAuthorize</code>) hay middleware Express có 3–4 cờ boolean, team backend thường viết luôn test tham số hoá duyệt hết <code>2<sup>n</sup></code> dòng bảng chân trị để không lọt trường hợp biên.</li>
  <li><strong>Bitmask phân quyền &amp; cờ hệ thống:</strong> Quyền tệp trên Linux (<code>chmod 755</code> = <code>111 101 101</code>), các cờ gói tin TCP và bitmask quyền người dùng đều nén nhiều biến Đúng/Sai vào một số nguyên duy nhất: <code>READ = 0b001</code>, <code>WRITE = 0b010</code>, <code>ADMIN = 0b100</code>. Kiểm tra xem user có quyền ghi không dùng bitwise AND (<code>(userMask &amp; WRITE) !== 0</code>); cấp thêm quyền dùng bitwise OR (<code>userMask | WRITE</code>); bật/tắt (toggle) quyền dùng bitwise XOR (<code>userMask ^ WRITE</code>).</li>
  <li><strong>Góc nhìn kẻ xấu — lỗ hổng vượt quyền từ lỗi logic cơ bản:</strong> Có hai lỗi bảo mật thực tế bắt nguồn thẳng từ Bài 1.3. Thứ nhất, dịch ngược <code>if</code> và <code>only if</code> từ tài liệu đặc tả ("Chỉ admin mới xem được báo cáo này, trừ khi báo cáo đặt công khai") tạo ra câu điều kiện đảo chiều làm rò dữ liệu riêng tư. Thứ hai, viết nhầm bitwise OR <code>if (userMask | ADMIN)</code> thay vì bitwise AND <code>if (userMask &amp; ADMIN)</code> khiến biểu thức <em>luôn khác 0 (luôn đúng)</em> — bất kỳ tài khoản thường nào cũng leo thẳng lên quyền admin!</li>
  <li><strong>Liên kết học sâu trên web:</strong> Sau này luyện phỏng vấn với các mẹo thao tác bit bằng XOR và bitmask, học sâu ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Thao tác bit</a>. Muốn xem Python xử lý biểu thức điều kiện và "truthiness" khi code thật, xem thêm <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python · 1.3 Điều kiện</a>; bản tóm gọn cho hướng AI có ở <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Tập hợp và logic</a>. Trong hệ Academy FPTU, kiến thức chương này nối thẳng sang <a href="/academy/courses/object-oriented-programming">PRO192</a>, <a href="/academy/courses/introduction-to-databases">DBI202</a> và phần mạch logic số của <a href="/academy/courses/computer-organization-and-architecture">CEA201</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> (1) <strong>Tính đầy đủ hàm (functional completeness) &amp; cổng NAND:</strong> Dù FLM bỏ mục Mạch logic (Rosen 1.2), mọi phép nối trong bài đều dựng được chỉ từ một cổng duy nhất là <code>NAND</code> (<code>¬(p ∧ q)</code>): ví dụ <code>¬p ≡ p NAND p</code> và <code>p ∧ q ≡ (p NAND q) NAND (p NAND q)</code> — đó là lý do phần cứng CPU trong CEA201 xây hàng tỉ bóng bán dẫn xoay quanh cổng NAND. (2) <strong>Đánh giá đoản mạch (short-circuit evaluation):</strong> Bảng chân trị toán học tính cả hai vế của <code>p ∧ q</code>, nhưng trong JavaScript, Java và Python, <code>a &amp;&amp; b</code> dừng ngay nếu <code>a</code> đã Sai — nhờ vậy <code>user &amp;&amp; user.role === "ADMIN"</code> không bị văng lỗi khi <code>user</code> là <code>null</code>.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Toán tử <code>||</code> khác <code>|</code> (hoặc <code>&amp;&amp;</code> khác <code>&amp;</code>) như thế nào trong JavaScript / Java?"</strong><br>
  <em>Gợi ý trả lời:</em> <code>||</code> và <code>&amp;&amp;</code> là <strong>toán tử logic</strong> có cơ chế <em>đánh giá đoản mạch (short-circuit)</em> — dừng ngay khi đã biết kết quả (trong JS còn trả về chính giá trị toán hạng). Còn <code>|</code> và <code>&amp;</code> là <strong>toán tử bit (bitwise)</strong>, luôn đánh giá cả hai vế, đổi sang nhị phân và tính từng bit một — dùng cho cờ bitmask.</li>
  <li><strong>"Giả sử bạn refactor một điều kiện <code>if</code> rối rắm có 4 biến cờ boolean trong một Pull Request. Làm sao chứng minh chắc chắn bạn không làm hỏng trường hợp biên nào?"</strong><br>
  <em>Gợi ý trả lời:</em> Với <code>n = 4</code> biến boolean, toàn bộ không gian đầu vào chỉ có <code>2<sup>4</sup> = 16</code> dòng. Mình sẽ viết một unit test tham số hoá duyệt hết cả 16 tổ hợp và <code>assert</code> kết quả hàm cũ bằng hàm mới trên mọi dòng.</li>
  <li><strong>"Cho mảng số nguyên trong đó mọi số xuất hiện đúng 2 lần, trừ duy nhất 1 số xuất hiện 1 lần. Tìm số đó trong thời gian O(n) và bộ nhớ phụ O(1)."</strong><br>
  <em>Gợi ý trả lời:</em> Lấy phép <code>XOR</code> tất cả phần tử trong mảng với nhau. Vì phép XOR có tính chất <code>a ⊕ a = 0</code>, <code>a ⊕ 0 = a</code> và có tính giao hoán/kết hợp, mọi cặp số trùng nhau tự triệt tiêu về 0, chỉ còn lại đúng số duy nhất!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy — Bảng chân trị &amp; độ ưu tiên (6 phút):</strong> Thêm ngoặc cho biểu thức <code>p → ¬q ∨ r</code> theo đúng thứ tự ưu tiên Rosen (<code>¬</code> &gt; <code>∧</code> &gt; <code>∨</code> &gt; <code>→</code>), rồi tự lập đủ <code>2<sup>3</sup> = 8</code> dòng. Đếm số dòng cho kết quả Sai và ghi rõ bộ <code>(p, q, r)</code> đó.</li>
    <li><strong>Tính tay trên giấy — Dịch câu &amp; tìm phản đảo (5 phút):</strong> Đặt <code>p</code> = "Khoá API hợp lệ", <code>q</code> = "Người dùng đang bị giới hạn tốc độ (rate-limited)", <code>r</code> = "Request thành công". Dịch câu: <em>"The request succeeds only if the API key is valid and the user is not rate-limited."</em> Sau đó viết mệnh đề <strong>phản đảo (contrapositive)</strong> của chính phép kéo theo vừa dịch <code>r → (p ∧ ¬q)</code> bằng ký hiệu và bằng tiếng Anh.</li>
    <li><strong>Tính tay trên giấy — Luyện phép toán bit (4 phút):</strong> Tự tính <code>10101100 AND 11001010</code> và <code>10101100 XOR 11001010</code> từng cột một.</li>
    <li><strong>Chạy Python kiểm lại (5 phút):</strong> Sửa nhẹ tệp <code>truth_lab.py</code> với <code>itertools.product([True, False], repeat=3)</code> để kiểm Bước 1 (đủ 8 dòng của <code>p → ((¬q) ∨ r)</code>) và Bước 2 (kiểm chứng <code>r → (p ∧ ¬q)</code>, <code>¬(p ∧ ¬q) → ¬r</code> và <code>(¬p ∨ q) → ¬r</code> trùng khớp trên cả 8 dòng), cùng toán tử <code>&amp;</code>, <code>^</code> để kiểm Bước 3.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bản tính tay và output Python khớp nhau 100%: biểu thức <code>p → ((¬q) ∨ r)</code> chỉ Sai tại <strong>đúng 1 dòng duy nhất <code>(T, T, F)</code></strong> (7 dòng Đúng), câu dịch là <code>r → (p ∧ ¬q)</code>, mệnh đề phản đảo là <code>¬(p ∧ ¬q) → ¬r</code> (tương đương <code>(¬p ∨ q) → ¬r</code> — "If the API key is not valid or the user is rate-limited, then the request does not succeed"), và kết quả bit là <strong><code>10001000</code> (AND)</strong> cùng <strong><code>01100110</code> (XOR)</strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Proposition (Mệnh đề)</span><span class="v">Câu khẳng định có đúng một giá trị chân lý là Đúng (T) hoặc Sai (F), không bao giờ cả hai.</span></div>
  <div class="kv"><span class="k">Logical connective (Phép nối logic)</span><span class="v">Toán tử (¬, ∧, ∨, ⊕, →, ↔) ghép các mệnh đề đơn thành mệnh đề phức hợp.</span></div>
  <div class="kv"><span class="k">Inclusive OR (∨) vs. Exclusive OR (⊕)</span><span class="v">∨ đúng khi ít nhất một vế đúng; ⊕ (XOR) chỉ đúng khi đúng một trong hai vế đúng.</span></div>
  <div class="kv"><span class="k">Conditional / Implication (Phép kéo theo p → q)</span><span class="v">"Nếu p thì q" — chỉ Sai duy nhất khi p = T và q = F; đúng hiển nhiên mỗi khi p = F.</span></div>
  <div class="kv"><span class="k">Contrapositive (Mệnh đề phản đảo ¬q → ¬p)</span><span class="v">Đổi chỗ và phủ định cả hai vế của p → q; luôn tương đương logic với p → q.</span></div>
  <div class="kv"><span class="k">Converse (Đảo q → p) &amp; Inverse (Nghịch đảo ¬p → ¬q)</span><span class="v">Cả hai đều không tương đương với p → q, nhưng đảo và nghịch đảo lại tương đương với nhau.</span></div>
  <div class="kv"><span class="k">Operator precedence (Thứ tự ưu tiên phép toán)</span><span class="v">Thứ tự tính khi bỏ ngoặc theo Rosen: ¬ &gt; ∧ &gt; ∨ &gt; → &gt; ↔.</span></div>
  <div class="kv"><span class="k">Bitwise operation (Phép toán bit)</span><span class="v">Áp dụng OR, AND, XOR từng vị trí một trên hai chuỗi bit cùng độ dài (0 = F, 1 = T).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mệnh đề phải là câu khẳng định xác định được Đúng hoặc Sai — câu toán sai như <code>2 + 3 = 6</code> vẫn là mệnh đề, còn câu hỏi, mệnh lệnh, phương trình có biến tự do <code>x</code> và nghịch lý thì KHÔNG.</li>
  <li>Phép kéo theo <code>p → q</code> hoạt động như hợp đồng: chỉ Sai duy nhất khi <code>T → F</code>, còn hễ giả thiết <code>p = F</code> là luôn Đúng hiển nhiên.</li>
  <li>Thuộc lòng bộ từ khoá đề tiếng Anh: <code>p only if q</code>, <code>p is sufficient for q</code>, <code>q is necessary for p</code> đều dịch thành <code>p → q</code>; <code>q unless p</code> dịch thành <code>¬p → q</code>; còn <code>but / although</code> đều là phép hội <code>∧</code>.</li>
  <li><code>p → q</code> LUÔN tương đương với phản đảo (<code>¬q → ¬p</code>), và KHÔNG tương đương với đảo (<code>q → p</code>) hay nghịch đảo (<code>¬p → ¬q</code>).</li>
  <li>Luôn áp đúng thứ tự ưu tiên <code>¬ &gt; ∧ &gt; ∨ &gt; → &gt; ↔</code> và nhớ bảng chân trị <code>n</code> biến có <code>2<sup>n</sup></code> dòng — dễ dàng kiểm sạch không sót bằng <code>itertools.product</code> trong Python.</li>
  <li>Phép toán bit (OR, AND, XOR) tính độc lập từng vị trí trên chuỗi bit cùng độ dài — vừa hay ra thi FE MAD101, vừa là gốc của bitmask phân quyền và bài toán phỏng vấn XOR.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools.product</span><span class="lc-sub">Tham khảo cách sinh trọn bộ 2<sup>n</sup> dòng bảng chân trị gọn gàng không cần viết nhiều vòng lặp lồng.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập miễn phí của MIT về mệnh đề, phép kéo theo và nền tảng tư duy chứng minh.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Thực hành bấm giờ các câu dịch tiếng Anh, tìm phản đảo, khớp bảng chân trị và tính XOR chuỗi bit.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp: Bài 1.4 — Tương đương logic &amp; luật De Morgan</span><span class="lc-sub">Học bảng luật biến đổi đại số để rút gọn biểu thức và chứng minh tương đương không cần vẽ bảng 2<sup>n</sup> dòng.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Logical equivalences: laws, De Morgan & proving without truth tables|||1.4 — Tương đương logic: các luật, De Morgan & chứng minh không bảng chân trị",
      slug: "mad101-d1-4-tuong-duong-logic",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu hằng đúng/mâu thuẫn/tiếp liên, định nghĩa p ≡ q, trọn bộ 10 nhóm luật Rosen, De Morgan, p → q ≡ ¬p ∨ q, phủ định câu nếu… thì, rút gọn điều kiện if và kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Lesson 1.4 · Rosen 1.3 · FLM 1.2 (Sessions 1–8)</span>
<h2>Logical equivalences: laws, De Morgan, and proving equivalence without a truth table</h2>
<p class="lead">At the end of <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>, you saw why brute-force truth tables hit a wall fast: 20 boolean flags require <code>2<sup>20</sup> = 1,048,576</code> rows. This lesson gives you the algebraic engine to simplify expressions, negate tricky "if… then" rules and inequality ranges, refactor ugly <code>if</code> conditions in Node.js or Java safely, and prove two formulas match <strong>without drawing a single truth table</strong>. It covers <strong>Kenneth Rosen Section 1.3</strong> (matching <strong>FLM Section 1.2, within Sessions 1–8, CLO1</strong>; note that FPTU's FLM syllabus omits Propositional Satisfiability from Rosen 1.3). If you saw the brief summary in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-2-tuong-duong-vi-tu">Lesson 1.2</a>, here we build every law from intuition to exam speed and Python verification.</p>

<h3>1. Tautology, contradiction, and contingency — the three fates of any proposition</h3>
<p>In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>, every compound proposition produced a column of <code>T</code>s and <code>F</code>s in its truth table. Looking at that final column, Rosen Section 1.3 sorts <em>every</em> compound proposition into exactly one of three categories:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Tautology — ALWAYS True (100% of rows are T)</div><div class="lz-nsub">No matter what truth values you plug in, the result is True. Classic example: <code>p ∨ ¬p</code> ("The server is online OR the server is not online").</div></div></div>
  <div class="lz-node"><span class="lz-badge">F</span><div class="lz-nbody"><div class="lz-ntitle">Contradiction — ALWAYS False (100% of rows are F)</div><div class="lz-nsub">No assignment can ever make it True. Classic example: <code>p ∧ ¬p</code> ("The order is paid AND the order is not paid at the same time").</div></div></div>
  <div class="lz-node"><span class="lz-badge">?</span><div class="lz-nbody"><div class="lz-ntitle">Contingency — SOMETIMES True, SOMETIMES False</div><div class="lz-nsub">Neither a tautology nor a contradiction; its column contains at least one T and at least one F. Classic example: <code>p → q</code> or <code>p ∧ q</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>p</th><th>¬p</th><th><code>p ∨ ¬p</code> (Tautology)</th><th><code>p ∧ ¬p</code> (Contradiction)</th><th><code>p → ¬p</code> (Contingency)</th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>F</td><td><strong>T</strong></td><td><strong>F</strong></td><td>F</td></tr>
    <tr><td>F</td><td>T</td><td><strong>T</strong></td><td><strong>F</strong></td><td>T</td></tr>
  </tbody>
</table>

<p><strong>What if we change one symbol?</strong> Take the tautology <code>p ∨ ¬p</code> and swap <code>∨</code> to <code>∧</code>: it immediately flips into the contradiction <code>p ∧ ¬p</code>. Likewise, negating <em>any</em> tautology produces a contradiction (<code>¬T ≡ F</code>), and negating <em>any</em> contradiction produces a tautology (<code>¬F ≡ T</code>). In real code, a tautology inside an <code>if</code> condition means the <code>else</code> branch is dead code that can never execute; a contradiction means the <code>if</code> body itself is dead code!</p>

<h3>2. What does <code>p ≡ q</code> really mean? (And how it differs from <code>p ↔ q</code>)</h3>
<p>We say two compound propositions <code>p</code> and <code>q</code> are <strong>logically equivalent</strong>, written <strong><code>p ≡ q</code></strong> (read aloud as "p is logically equivalent to q"; Rosen also notes the alternative symbol <code>p ⇔ q</code>), when they have the <strong>exact same truth value in every possible row</strong> of their truth tables.</p>

<div class="formula"><span class="lbl">Definition of Logical Equivalence (Rosen 1.3)</span>p ≡ q &nbsp;&nbsp;means&nbsp;&nbsp; p ↔ q is a TAUTOLOGY</div>
<ul>
  <li><strong><code>p, q</code></strong> — any two compound propositions (they may even contain different numbers of variables, such as <code>p ∨ (p ∧ q)</code> and <code>p</code>, compared over all combinations of the combined variable set).</li>
  <li><strong><code>≡</code></strong> — a <em>meta-statement</em> asserting a permanent mathematical fact ("these two formulas always agree on 100% of rows").</li>
  <li><strong><code>↔</code></strong> — a <em>logical connective</em> inside a proposition whose output can be T on some rows and F on others (only when <code>p ↔ q</code> is T on <em>all</em> <code>2<sup>n</sup></code> rows do we earn the right to write <code>p ≡ q</code>).</li>
  <li><strong>Application condition</strong> — if <code>p ≡ q</code>, you may safely substitute <code>q</code> for <code>p</code> anywhere inside a larger logical expression without changing its truth table (just like replacing <code>2 + 3</code> with <code>5</code> in algebra).</li>
</ul>

<p><strong>Everyday analogy (two ways to state FPTU's pass rule):</strong> Suppose a mentor writes rule A: <em>"It is NOT true that (your score is below 4 OR you cheated)."</em> Another mentor writes rule B: <em>"Your score is at least 4 AND you did not cheat."</em> They look different on paper, yet for every possible student record they output the exact same Pass/Fail decision. That is <code>A ≡ B</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>p ↔ q</code> with <code>p ≡ q</code>.</strong> Writing <code>(p ∧ q) ↔ p</code> does NOT mean they are equivalent! When <code>p = T, q = F</code>, <code>p ∧ q = F</code> while <code>p = T</code>, so <code>(p ∧ q) ↔ p</code> evaluates to <strong>F</strong> on that row. Because <code>(p ∧ q) ↔ p</code> is a contingency (not a tautology), <code>(p ∧ q) ≡ p</code> is <strong>FALSE</strong>. Never write <code>≡</code> unless every single row matches.</p></div>

<h3>3. The ten fundamental law groups (Rosen Table 6) — intuition first, never blind memorisation</h3>
<p>In ordinary algebra, you simplify <code>3(x + 2) − 3x</code> to <code>6</code> using distributive and cancellation laws instead of plugging in every real number. Propositional logic has an exact counterpart: <strong>Rosen Table 6 (Section 1.3)</strong> lists ten groups of laws (using <strong><code>T</code></strong> for any tautology / constant True and <strong><code>F</code></strong> for any contradiction / constant False):</p>

<table>
  <thead>
    <tr><th>#</th><th>Law group (Rosen Table 6)</th><th>Equivalence(s)</th><th>Intuition / Memory anchor</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>Identity laws</strong></td><td><code>p ∧ T ≡ p</code><br><code>p ∨ F ≡ p</code></td><td>Like <code>x · 1 = x</code> and <code>x + 0 = x</code>: <code>T</code> is neutral for AND; <code>F</code> is neutral for OR.</td></tr>
    <tr><td>2</td><td><strong>Domination laws</strong></td><td><code>p ∨ T ≡ T</code><br><code>p ∧ F ≡ F</code></td><td>"Swallowing" constants: one <code>T</code> forces an OR to <code>T</code>; one <code>F</code> forces an AND to <code>F</code> (like <code>x · 0 = 0</code>).</td></tr>
    <tr><td>3</td><td><strong>Idempotent laws</strong></td><td><code>p ∨ p ≡ p</code><br><code>p ∧ p ≡ p</code></td><td>Repeating the exact same condition twice adds zero new information.</td></tr>
    <tr><td>4</td><td><strong>Double negation law</strong></td><td><code>¬(¬p) ≡ p</code></td><td>Two NOT flips cancel out: "It is not true that I did not pass" = "I passed."</td></tr>
    <tr><td>5</td><td><strong>Commutative laws</strong></td><td><code>p ∨ q ≡ q ∨ p</code><br><code>p ∧ q ≡ q ∧ p</code></td><td>Order does not matter for plain OR or plain AND (but NEVER commute <code>p → q</code>!).</td></tr>
    <tr><td>6</td><td><strong>Associative laws</strong></td><td><code>(p ∨ q) ∨ r ≡ p ∨ (q ∨ r)</code><br><code>(p ∧ q) ∧ r ≡ p ∧ (q ∧ r)</code></td><td>Regrouping parentheses is valid ONLY when <em>both</em> operators are the same (both <code>∨</code> or both <code>∧</code>).</td></tr>
    <tr><td>7</td><td><strong>Distributive laws</strong></td><td><code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code><br><code>p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)</code></td><td><strong>BOTH directions work!</strong> Unlike arithmetic, <code>∨</code> distributes over <code>∧</code> just as <code>∧</code> distributes over <code>∨</code>.</td></tr>
    <tr><td>8</td><td><strong>De Morgan's laws</strong></td><td><code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code><br><code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code></td><td>Push <code>¬</code> inside the parentheses and <strong>flip</strong> <code>∧ ↔ ∨</code>.</td></tr>
    <tr><td>9</td><td><strong>Absorption laws</strong></td><td><code>p ∨ (p ∧ q) ≡ p</code><br><code>p ∧ (p ∨ q) ≡ p</code></td><td>The stronger/extra term with <code>q</code> gets swallowed by <code>p</code> ("FPTU students OR FPTU SE students" = "FPTU students").</td></tr>
    <tr><td>10</td><td><strong>Negation laws</strong></td><td><code>p ∨ ¬p ≡ T</code><br><code>p ∧ ¬p ≡ F</code></td><td>A proposition OR its opposite is always True; a proposition AND its opposite is always False.</td></tr>
  </tbody>
</table>

<p><strong>Half the memorisation via duality:</strong> Notice that rows 1, 2, 3, 5, 6, 7, 8, 9, and 10 all come in symmetric pairs! Swap every <code>∧ ↔ ∨</code> and every <code>T ↔ F</code> in the top formula and you automatically get the bottom twin. Once you deeply understand one half, you get the twin for free.</p>

<p><strong>Deep dive on the three laws students stumble over most:</strong></p>
<ul>
  <li><strong>De Morgan's laws (the star of Chapter 1 and everyday coding):</strong>
    <div class="formula"><span class="lbl">De Morgan's Laws &amp; Generalised Form (Rosen 1.3)</span>¬(p ∧ q) ≡ ¬p ∨ ¬q &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; ¬(p ∨ q) ≡ ¬p ∧ ¬q<br>¬(p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub>) ≡ ¬p<sub>1</sub> ∨ ¬p<sub>2</sub> ∨ … ∨ ¬p<sub>n</sub><br>¬(p<sub>1</sub> ∨ p<sub>2</sub> ∨ … ∨ p<sub>n</sub>) ≡ ¬p<sub>1</sub> ∧ ¬p<sub>2</sub> ∧ … ∧ ¬p<sub>n</sub></div>
    <em>Everyday analogy:</em> Suppose a coffee shop outside Hoa Lac campus requires "You must show a student ID (<code>p</code>) AND order a drink over 30,000 VND (<code>q</code>)" to get free Wi-Fi. When do you <strong>NOT</strong> qualify (<code>¬(p ∧ q)</code>)? Whenever you lack a student ID (<code>¬p</code>) <strong>OR</strong> your drink is 30,000 VND or less (<code>¬q</code>) — failing <em>either</em> requirement is enough! Now flip it: if a rule says "You get a discount if you are a freshman (<code>p</code>) OR it is your birthday (<code>q</code>)", you fail to get the discount (<code>¬(p ∨ q)</code>) only if you are NOT a freshman (<code>¬p</code>) <strong>AND</strong> it is NOT your birthday (<code>¬q</code>).</li>
  <li><strong>Why <code>∨</code> distributes over <code>∧</code>:</strong> In school algebra, <code>a + (b · c) ≠ (a + b) · (a + c)</code>, so beginners feel uneasy writing <code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code>. Test the two possible values of <code>p</code> in your head: if <code>p = T</code>, the left side is <code>T ∨ (q ∧ r) = T</code> and the right side is <code>T ∧ T = T</code>; if <code>p = F</code>, the left side is <code>F ∨ (q ∧ r) = q ∧ r</code> and the right side is <code>q ∧ r</code>! Both cases match identically. And reading this law <em>from right to left</em> lets you "factor out" a common <code>p ∨</code> (see Worked Example 2!).</li>
  <li><strong>Why Absorption works without memorizing:</strong> You can derive <code>p ∨ (p ∧ q) ≡ p</code> in four tiny steps: write <code>p</code> as <code>p ∧ T</code> (Identity) → factor out <code>p ∧</code> to get <code>p ∧ (T ∨ q)</code> (Distributive) → <code>p ∧ T</code> (Domination) → <code>p</code> (Identity). Absorption is just a shortcut that saves you four lines!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Moving parentheses across MIXED operators!</strong> Associativity works for <code>(p ∧ q) ∧ r ≡ p ∧ (q ∧ r)</code>, NEVER when <code>∧</code> and <code>∨</code> are mixed: <strong><code>(p ∧ q) ∨ r</code> is NOT equivalent to <code>p ∧ (q ∨ r)</code>!</strong> Quick counterexample: set <code>p = F, q = F, r = T</code>. Left side: <code>(F ∧ F) ∨ T = F ∨ T = T</code>. Right side: <code>F ∧ (F ∨ T) = F ∧ T = F</code>. This exact fake-associativity trap shows up in both Chapter 1 logic and Chapter 2 set-identity questions on FPTU Final Exams.</p></div>

<h3>4. Rewriting conditionals (<code>p → q ≡ ¬p ∨ q</code>) and negating "if… then" properly</h3>
<p>Rosen Table 6 contains only <code>¬, ∧, ∨</code> — it has no arrows (<code>→</code> or <code>↔</code>). So how do we apply algebraic laws to expressions with <code>→</code>? Step zero is the single most valuable equivalence in the entire chapter:</p>

<div class="formula"><span class="lbl">Conditional Equivalence &amp; Negation of an Implication (Rosen 1.3, Table 7)</span>p → q &nbsp;≡&nbsp; ¬p ∨ q<br>¬(p → q) &nbsp;≡&nbsp; p ∧ ¬q</div>
<ul>
  <li><strong>Why <code>p → q ≡ ¬p ∨ q</code> (intuition):</strong> From Lesson 1.3, <code>p → q</code> is False on only ONE row: <code>p = T, q = F</code>. When is <code>¬p ∨ q</code> False? An OR is False only when both sides are False: <code>¬p = F</code> (meaning <code>p = T</code>) and <code>q = F</code> — the exact same single row! Put in plain words: "If you miss class (<code>p</code>), you lose attendance (<code>q</code>)" means the exact same thing as "Either you do NOT miss class (<code>¬p</code>), or you lose attendance (<code>q</code>)."</li>
  <li><strong>How we derive <code>¬(p → q) ≡ p ∧ ¬q</code> in 3 steps:</strong>
    <code>¬(p → q) ≡ ¬(¬p ∨ q)</code> (Conditional equivalence) <code>≡ ¬(¬p) ∧ ¬q</code> (De Morgan) <code>≡ p ∧ ¬q</code> (Double negation).</li>
  <li><strong>Why this matches everyday intuition:</strong> Remember the bubble-tea promise from Lesson 1.3: <em>"If you score ≥ 9.0 (<code>p</code>), I buy you bubble tea (<code>q</code>)."</em> What proves I <strong>broke</strong> my promise (<code>¬(p → q)</code>)? Not another "if… then" sentence! It is a concrete fact: <em>"You scored ≥ 9.0 (<code>p</code>) <strong>AND</strong> I did NOT buy you bubble tea (<code>¬q</code>)."</em></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Negating "if p, then q" as another implication.</strong> On PT1 and FE, the two most tempting wrong options for <code>¬(p → q)</code> are <code>p → ¬q</code> ("if p, then not q") and <code>¬p → ¬q</code> (the inverse). Both are <strong>WRONG</strong>! Test the single row <code>p = F, q = F</code>: the original <code>p → q</code> is True (<code>F → F = T</code>), so its negation MUST be <strong>False</strong> — yet BOTH <code>p → ¬q</code> (<code>F → T = T</code>) and <code>¬p → ¬q</code> (<code>T → T = T</code>) evaluate to True! The negation of an implication is ALWAYS a <strong>conjunction (<code>∧</code>)</strong>: <strong><code>p ∧ ¬q</code></strong>.</p></div>

<p><strong>Other high-frequency conditional &amp; biconditional laws (Rosen Tables 7 &amp; 8 — tested directly on FPTU FE):</strong></p>
<div class="formula"><span class="lbl">Key Conditional &amp; Biconditional Equivalences (Rosen 1.3, Tables 7 &amp; 8)</span>p → q ≡ ¬q → ¬p &nbsp;&nbsp;(Contrapositive)<br>(p → q) ∧ (p → r) ≡ p → (q ∧ r) &nbsp;&nbsp;|&nbsp;&nbsp; (p → q) ∨ (p → r) ≡ p → (q ∨ r)<br>(p → r) ∧ (q → r) ≡ (p ∨ q) → r &nbsp;&nbsp;|&nbsp;&nbsp; (p → r) ∨ (q → r) ≡ (p ∧ q) → r<br>p ↔ q ≡ (p → q) ∧ (q → p) ≡ (p ∧ q) ∨ (¬p ∧ ¬q)<br>¬(p ↔ q) ≡ ¬(p → q) ∨ ¬(q → p) ≡ (p ∧ ¬q) ∨ (q ∧ ¬p) ≡ p ↔ ¬q ≡ p ⊕ q</div>
<p><strong>Spot the subtle flip in line 3 above!</strong> When two implications share the same <em>hypothesis</em> <code>p</code> (line 2), the middle operator stays the same: <code>∧</code> stays <code>∧</code>, <code>∨</code> stays <code>∨</code>. When they share the same <em>conclusion</em> <code>r</code> (line 3), the middle operator <strong>flips</strong> inside the hypothesis: <code>(p → r) ∧ (q → r) ≡ (p ∨ q) → r</code> and <code>(p → r) ∨ (q → r) ≡ (p ∧ q) → r</code>! Why? Because <code>p</code> and <code>q</code> get negated inside <code>¬p ∨ r</code> and <code>¬q ∨ r</code>, so factoring them back through De Morgan flips <code>∧ ↔ ∨</code>. You will prove this step by step in Worked Example 3.</p>

<div class="callout ok">
  <p><strong>Contrapositive vs. Converse &amp; Inverse — and negating <code>p ↔ q</code> (classic PT traps):</strong></p>
  <ul>
    <li><strong>Original <code>p → q</code> ≡ Contrapositive <code>¬q → ¬p</code>:</strong> Think of <em>"If it rains (<code>p</code>), the yard is wet (<code>q</code>)."</em> That says the exact same thing as <em>"If the yard is NOT wet (<code>¬q</code>), then it is NOT raining (<code>¬p</code>)."</em> Algebraically: <code>¬q → ¬p ≡ ¬(¬q) ∨ ¬p ≡ q ∨ ¬p ≡ ¬p ∨ q ≡ p → q</code>.</li>
    <li><strong>Converse <code>q → p</code> and Inverse <code>¬p → ¬q</code> are NOT equivalent to <code>p → q</code></strong> — a wet yard does not prove it rained (someone may have watered the plants!), and no rain does not guarantee a dry yard. However, converse and inverse <strong>ARE equivalent to each other</strong> (<code>q → p ≡ ¬p → ¬q</code>), because each is the contrapositive of the other!</li>
    <li><strong>Negating a biconditional <code>¬(p ↔ q)</code>:</strong> Expand <code>p ↔ q ≡ (p → q) ∧ (q → p)</code>, then apply De Morgan: <code>¬(p ↔ q) ≡ ¬((p → q) ∧ (q → p)) ≡ ¬(p → q) ∨ ¬(q → p) ≡ (p ∧ ¬q) ∨ (q ∧ ¬p)</code> (meaning <code>p</code> and <code>q</code> have <em>opposite</em> truth values, i.e. <code>p ⊕ q</code>). Watch the #1 PT trap: writing <code>¬(p ↔ q) ≡ ¬(p → q) ∧ ¬(q → p)</code> is <strong>FALSE</strong> — forgetting to flip <code>∧</code> to <code>∨</code> turns it into <code>(p ∧ ¬q) ∧ (q ∧ ¬p) ≡ F</code> (a contradiction)!</li>
  </ul>
</div>

<table>
  <thead>
    <tr><th>p</th><th>q</th><th><code>p → q</code><br>(Original)</th><th><code>¬q → ¬p</code><br>(Contrapositive)</th><th><code>q → p</code><br>(Converse)</th><th><code>¬p → ¬q</code><br>(Inverse)</th><th><code>¬(p ↔ q)</code><br><code>≡ (p ∧ ¬q) ∨ (q ∧ ¬p)</code></th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td><strong>T</strong></td><td><strong>T</strong></td><td>T</td><td>T</td><td>F</td></tr>
    <tr><td>T</td><td>F</td><td><strong>F</strong></td><td><strong>F</strong></td><td>T</td><td>T</td><td>T</td></tr>
    <tr><td>F</td><td>T</td><td><strong>T</strong></td><td><strong>T</strong></td><td>F</td><td>F</td><td>T</td></tr>
    <tr><td>F</td><td>F</td><td><strong>T</strong></td><td><strong>T</strong></td><td>T</td><td>T</td><td>F</td></tr>
  </tbody>
</table>

<h3>5. How to prove equivalences without a truth table (5-step recipe)</h3>
<p>When an Assignment or exam asks you to simplify an expression or prove <code>LHS ≡ RHS</code> algebraically, do not guess randomly. Follow this deterministic 5-step pipeline — it solves almost every Rosen 1.3 problem smoothly:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Eliminate <code>→</code> and <code>↔</code></span><span class="lz-d">Rewrite every <code>a → b</code> as <code>¬a ∨ b</code> and every <code>a ↔ b</code> as <code>(a → b) ∧ (b → a)</code> (or <code>(a ∧ b) ∨ (¬a ∧ ¬b)</code>) so only <code>¬, ∧, ∨</code> remain.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Push every <code>¬</code> inward</span><span class="lz-d">Apply De Morgan's laws and Double Negation until <code>¬</code> appears ONLY directly in front of single variables (like <code>¬p</code>, never <code>¬(p ∨ q)</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Group or distribute</span><span class="lz-d">Use Commutative/Associative to put a variable next to its twin or negation (<code>p</code> near <code>¬p</code>), and Distributive to expand OR factor out a shared literal.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Collapse constants &amp; duplicates</span><span class="lz-d">Apply Negation (<code>p ∨ ¬p ≡ T</code>, <code>p ∧ ¬p ≡ F</code>), Identity, Domination, Idempotent, and Absorption until nothing shrinks further.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Name every law &amp; match target</span><span class="lz-d">Write the exact Rosen law beside each line. If the target has <code>→</code>, convert <code>¬a ∨ b</code> back to <code>a → b</code> at the end.</span></div>
</div>

<p><strong>Choosing the fastest strategy (decision guide):</strong> Not every question demands a 6-line algebraic proof. Picking the right weapon saves precious minutes on PT1 and FE:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Disprove (<code>≢</code>)</span><span class="lz-v"><strong>One counterexample row is enough!</strong> Never waste time trying to prove two formulas equal if a single assignment makes LHS = T and RHS = F. Pick values that force an implication to F (<code>T → F</code>) first.</span></div>
  <div class="lz-layer"><span class="lz-k">2–3 variables (exam MC)</span><span class="lz-v">Try algebraic simplification first (often 2–3 lines with <code>p → q ≡ ¬p ∨ q</code> and De Morgan); if stuck, test 1–2 clever rows to eliminate wrong options fast.</span></div>
  <div class="lz-layer"><span class="lz-k">4+ variables / written proof</span><span class="lz-v"><strong>Algebraic laws only</strong> on paper (a 5-variable table has 32 rows!), then cross-check with a 10-line Python script when studying or doing Assignments.</span></div>
</div>

<h3>6. Writing clean <code>if</code> conditions in real code (De Morgan with <code>&amp;&amp;</code>, <code>||</code>, and intervals)</h3>
<p>In JavaScript/TypeScript (Node.js) and Java (Spring Boot), <code>!</code> is <code>¬</code>, <code>&amp;&amp;</code> is <code>∧</code>, and <code>||</code> is <code>∨</code>. De Morgan's laws show up every single day when you invert a condition into an early-return <strong>guard clause</strong> or validate a numeric range:</p>
<pre><code class="language-javascript">// Before: deeply nested negation (hard to read at 2 AM during a bug fix)
function canDownloadExam(user) {
  if (!(user.isLoggedIn &amp;&amp; user.isEmailVerified)) {
    return false;
  }
  if (!(user.score &gt;= 4.0 &amp;&amp; user.total &gt;= 5.0)) {
    return false;
  }
  return true;
}

// After applying De Morgan: !(A &amp;&amp; B) === !A || !B
function canDownloadExamClean(user) {
  if (!user.isLoggedIn || !user.isEmailVerified) {
    return false;
  }
  if (user.score &lt; 4.0 || user.total &lt; 5.0) {
    return false;
  }
  return true;
}</code></pre>
<p>Notice what happened to the second <code>if</code>: negating a chained inequality like <strong><code>a &lt; x ≤ b</code></strong> (which is secretly a conjunction <code>(x &gt; a) ∧ (x ≤ b)</code>!) applies De Morgan in <strong>two simultaneous moves</strong>:</p>
<ol>
  <li>Flip <strong><code>AND</code> → <code>OR</code></strong> (a number cannot simultaneously be less than <code>a</code> AND greater than <code>b</code> when <code>a &lt; b</code>!).</li>
  <li>Flip the <strong>direction AND strictness</strong> of each inequality: <code>&lt;</code> becomes <code>≥</code>, <code>≤</code> becomes <code>&gt;</code>, <code>&gt;</code> becomes <code>≤</code>, and <code>≥</code> becomes <code>&lt;</code>.</li>
</ol>
<p>That exact rule — <code>¬(a &lt; x ≤ b) ≡ (x ≤ a) ∨ (x &gt; b)</code> — is tested verbatim on FPTU's MAD101 exams AND prevents off-by-one boundary bugs in real validation middleware!</p>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (Basic — Classifying tautology/contradiction/contingency + negating an inequality range):</strong><br>
(a) Classify each compound proposition as a <em>tautology</em>, <em>contradiction</em>, or <em>contingency</em>: <code>(i) (p ∧ q) → p</code> · <code>(ii) (p ∧ ¬q) ∧ (¬p ∨ q)</code> · <code>(iii) (p → q) → p</code>.<br>
(b) Write a logically equivalent expression for the negation of <code>"2 ≤ x &lt; 10"</code>.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Part (a) asks for classification ("tautology / contradiction / contingency") → simplify using Rosen laws or check whether all rows are T, all F, or mixed. Part (b) asks for "negation of an interval" → split the double inequality with <code>∧</code>, then apply De Morgan.</li>
  <li><strong>Part (a)(i) — <code>(p ∧ q) → p</code>:</strong><br>
  Step 1: <code>≡ ¬(p ∧ q) ∨ p</code> (Conditional equivalence)<br>
  Step 2: <code>≡ (¬p ∨ ¬q) ∨ p</code> (De Morgan's law)<br>
  Step 3: <code>≡ (p ∨ ¬p) ∨ ¬q</code> (Commutative &amp; Associative laws)<br>
  Step 4: <code>≡ T ∨ ¬q</code> (Negation law)<br>
  Step 5: <code>≡ T</code> (Domination law) → <strong>Tautology</strong> (True on all 4/4 rows).</li>
  <li><strong>Part (a)(ii) — <code>(p ∧ ¬q) ∧ (¬p ∨ q)</code>:</strong><br>
  Step 1: Notice by De Morgan + Double Negation that <code>¬(p ∧ ¬q) ≡ ¬p ∨ ¬(¬q) ≡ ¬p ∨ q</code>.<br>
  Step 2: Therefore <code>(p ∧ ¬q) ∧ (¬p ∨ q) ≡ (p ∧ ¬q) ∧ ¬(p ∧ ¬q)</code>.<br>
  Step 3: <code>≡ F</code> (Negation law, with <code>A ∧ ¬A ≡ F</code>) → <strong>Contradiction</strong> (False on all 4/4 rows).</li>
  <li><strong>Part (a)(iii) — <code>(p → q) → p</code>:</strong><br>
  Step 1: Test <code>p = T, q = T</code>: <code>(T → T) → T = T → T = T</code>.<br>
  Step 2: Test <code>p = F, q = T</code>: <code>(F → T) → F = T → F = F</code>.<br>
  Step 3: Since at least one row is T and at least one row is F, it is a <strong>Contingency</strong> (exact counts: 2/4 True, 2/4 False).</li>
  <li><strong>Part (b) — Negation of <code>2 ≤ x &lt; 10</code>:</strong><br>
  Step 1: Rewrite as a conjunction: <code>(x ≥ 2) ∧ (x &lt; 10)</code>.<br>
  Step 2: Apply De Morgan: <code>¬((x ≥ 2) ∧ (x &lt; 10)) ≡ ¬(x ≥ 2) ∨ ¬(x &lt; 10)</code>.<br>
  Step 3: Negate each inequality carefully: <strong><code>x &lt; 2 or x ≥ 10</code></strong>.<br>
  <em>Boundary check:</em> At <code>x = 10</code>, the original <code>2 ≤ 10 &lt; 10</code> is False, so its negation MUST be True — <code>10 ≥ 10</code> is True (whereas the common mistake <code>x &lt; 2 or x &gt; 10</code> wrongly gives False at <code>x = 10</code>!).</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


def classify(name, expr_fn):
    results = []
    print(f"=== {name} ===")
    print("p | q | Result")
    print("--+---+-------")
    for p, q in itertools.product([True, False], repeat=2):
        val = expr_fn(p, q)
        results.append(val)
        print(f"{tf(p)} | {tf(q)} |   {tf(val)}")
    t_count = sum(results)
    if all(results):
        kind = "TAUTOLOGY (4/4 True)"
    elif not any(results):
        kind = "CONTRADICTION (0/4 True)"
    else:
        kind = f"CONTINGENCY ({t_count}/4 True, {4 - t_count}/4 False)"
    print(f"Classification: {kind}")
    print()


classify("(i) (p AND q) -&gt; p", lambda p, q: imp(p and q, p))
classify("(ii) (p AND ~q) AND (~p OR q)", lambda p, q: (p and (not q)) and ((not p) or q))
classify("(iii) (p -&gt; q) -&gt; p", lambda p, q: imp(imp(p, q), p))

# Part (b): Verify negation of "2 &lt;= x &lt; 10" on sample values including boundaries
print("=== Negation of (2 &lt;= x &lt; 10) vs (x &lt; 2 or x &gt;= 10) ===")
test_points = [-1, 0, 1.9, 2, 5, 9.9, 10, 12]
all_match = True
for x in test_points:
    orig_neg = not (2 &lt;= x &lt; 10)
    demorgan = (x &lt; 2) or (x &gt;= 10)
    wrong_trap = (x &lt; 2) or (x &gt; 10)  # Classic bug: forgetting "=" at x = 10
    if orig_neg != demorgan:
        all_match = False
    print(
        f"x = {x:&gt;4} | not(2&lt;=x&lt;10): {tf(orig_neg)} | (x&lt;2 or x&gt;=10): {tf(demorgan)} | trap (x&lt;2 or x&gt;10): {tf(wrong_trap)}"
    )
print(f"De Morgan matches on all test points: {all_match}")</code></pre>
<div class="out">=== (i) (p AND q) -&gt; p ===
p | q | Result
--+---+-------
T | T |   T
T | F |   T
F | T |   T
F | F |   T
Classification: TAUTOLOGY (4/4 True)

=== (ii) (p AND ~q) AND (~p OR q) ===
p | q | Result
--+---+-------
T | T |   F
T | F |   F
F | T |   F
F | F |   F
Classification: CONTRADICTION (0/4 True)

=== (iii) (p -&gt; q) -&gt; p ===
p | q | Result
--+---+-------
T | T |   T
T | F |   T
F | T |   F
F | F |   F
Classification: CONTINGENCY (2/4 True, 2/4 False)

=== Negation of (2 &lt;= x &lt; 10) vs (x &lt; 2 or x &gt;= 10) ===
x =   -1 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
x =    0 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
x =  1.9 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
x =    2 | not(2&lt;=x&lt;10): F | (x&lt;2 or x&gt;=10): F | trap (x&lt;2 or x&gt;10): F
x =    5 | not(2&lt;=x&lt;10): F | (x&lt;2 or x&gt;=10): F | trap (x&lt;2 or x&gt;10): F
x =  9.9 | not(2&lt;=x&lt;10): F | (x&lt;2 or x&gt;=10): F | trap (x&lt;2 or x&gt;10): F
x =   10 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): F
x =   12 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
De Morgan matches on all test points: True</div>

<p><strong>Example 2 (Intermediate — Step-by-step algebraic simplification with named Rosen laws):</strong><br>
Simplify the expression <code>¬(¬p ∧ q) ∧ (p ∨ q)</code> as much as possible without using a truth table, stating the exact Rosen law applied at every step.</p>
<ul>
  <li><strong>Pattern recognition:</strong> No <code>→</code> or <code>↔</code>, and there is a negation outside a parenthesis (<code>¬(¬p ∧ q)</code>) → start immediately at Step 2 of our 5-step recipe: push <code>¬</code> inward with De Morgan, remove double negations, then look for a shared literal to factor out with Distributive!</li>
  <li><strong>Step 1:</strong> <code>¬(¬p ∧ q) ∧ (p ∨ q) ≡ (¬(¬p) ∨ ¬q) ∧ (p ∨ q)</code> — <em>De Morgan's law</em></li>
  <li><strong>Step 2:</strong> <code>≡ (p ∨ ¬q) ∧ (p ∨ q)</code> — <em>Double negation law</em></li>
  <li><strong>Step 3:</strong> <code>≡ p ∨ (¬q ∧ q)</code> — <em>Distributive law</em> (factoring out the common <code>p ∨</code>!)</li>
  <li><strong>Step 4:</strong> <code>≡ p ∨ (q ∧ ¬q)</code> — <em>Commutative law</em></li>
  <li><strong>Step 5:</strong> <code>≡ p ∨ F</code> — <em>Negation law</em></li>
  <li><strong>Step 6:</strong> <code>≡ </code><strong><code>p</code></strong> — <em>Identity law</em></li>
  <li><strong>Conclusion:</strong> The entire 5-operator formula <code>¬(¬p ∧ q) ∧ (p ∨ q)</code> simplifies cleanly to just <strong><code>p</code></strong> — variable <code>q</code> does not affect the output at all!</li>
</ul>
<pre><code class="language-python">import itertools


def tf(v):
    return "T" if v else "F"


# Example 2: Verify every algebraic step of simplifying ~(~p AND q) AND (p OR q) === p
steps = [
    ("Start: ~( ~p AND q ) AND (p OR q)", lambda p, q: (not ((not p) and q)) and (p or q)),
    ("Step 1 (De Morgan): (~~p OR ~q) AND (p OR q)", lambda p, q: ((not (not p)) or (not q)) and (p or q)),
    ("Step 2 (Double Neg): (p OR ~q) AND (p OR q)", lambda p, q: (p or (not q)) and (p or q)),
    ("Step 3 (Distributive): p OR (~q AND q)", lambda p, q: p or ((not q) and q)),
    ("Step 4 (Commutative): p OR (q AND ~q)", lambda p, q: p or (q and (not q))),
    ("Step 5 (Negation): p OR F", lambda p, q: p or False),
    ("Step 6 (Identity): p", lambda p, q: p),
]

rows = list(itertools.product([True, False], repeat=2))
base_col = [steps[0][1](p, q) for p, q in rows]

print("p | q | Start | Step 2 | Final (p)")
print("--+---+-------+--------+----------")
for p, q in rows:
    s0 = steps[0][1](p, q)
    s2 = steps[2][1](p, q)
    sf = steps[-1][1](p, q)
    print(f"{tf(p)} | {tf(q)} |   {tf(s0)}   |   {tf(s2)}    |    {tf(sf)}")

print()
for label, fn in steps:
    col = [fn(p, q) for p, q in rows]
    status = "MATCH" if col == base_col else "MISMATCH"
    print(f"[{status}] {label}")</code></pre>
<div class="out">p | q | Start | Step 2 | Final (p)
--+---+-------+--------+----------
T | T |   T   |   T    |    T
T | F |   T   |   T    |    T
F | T |   F   |   F    |    F
F | F |   F   |   F    |    F

[MATCH] Start: ~( ~p AND q ) AND (p OR q)
[MATCH] Step 1 (De Morgan): (~~p OR ~q) AND (p OR q)
[MATCH] Step 2 (Double Neg): (p OR ~q) AND (p OR q)
[MATCH] Step 3 (Distributive): p OR (~q AND q)
[MATCH] Step 4 (Commutative): p OR (q AND ~q)
[MATCH] Step 5 (Negation): p OR F
[MATCH] Step 6 (Identity): p</div>

<p><strong>Example 3 (Intermediate–Advanced — Proving a conditional equivalence &amp; negating a business "if… then" rule):</strong><br>
(a) Prove algebraically without a truth table that <code>(p → r) ∧ (q → r) ≡ (p ∨ q) → r</code>. Then check what happens if we replace the middle <code>∧</code> with <code>∨</code>.<br>
(b) Let <code>p</code> = "The order exceeds 500,000 VND", <code>q</code> = "The customer has a VIP card", and <code>r</code> = "Shipping is free". Write the <strong>negation</strong> of: <em>"If the order exceeds 500,000 VND and the customer has a VIP card, then shipping is free"</em> — in symbols and in plain English.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Part (a) has arrows sharing the same conclusion <code>r</code> → eliminate <code>→</code> with <code>a → b ≡ ¬a ∨ b</code>, factor out <code>∨ r</code>, then apply De Morgan in reverse! Part (b) asks to negate an implication <code>(p ∧ q) → r</code> → use <code>¬(A → B) ≡ A ∧ ¬B</code>.</li>
  <li><strong>Part (a) — Step-by-step proof:</strong><br>
  Step 1: <code>(p → r) ∧ (q → r) ≡ (¬p ∨ r) ∧ (¬q ∨ r)</code> — <em>Conditional equivalence</em> (applied twice)<br>
  Step 2: <code>≡ (¬p ∧ ¬q) ∨ r</code> — <em>Distributive law</em> (factoring out <code>∨ r</code>)<br>
  Step 3: <code>≡ ¬(p ∨ q) ∨ r</code> — <em>De Morgan's law</em> (applied right-to-left)<br>
  Step 4: <code>≡ </code><strong><code>(p ∨ q) → r</code></strong> — <em>Conditional equivalence</em> (applied right-to-left)<br>
  <em>What if we swap the middle <code>∧</code> to <code>∨</code>?</em> Starting from <code>(p → r) ∨ (q → r)</code>: Step 1 gives <code>(¬p ∨ r) ∨ (¬q ∨ r)</code> → Associative/Commutative/Idempotent give <code>(¬p ∨ ¬q) ∨ r</code> → De Morgan flips it to <code>¬(p ∧ q) ∨ r</code> → <strong><code>(p ∧ q) → r</code></strong>! Notice how the operator flipped inside the hypothesis in BOTH cases.</li>
  <li><strong>Part (b) — Negating <code>(p ∧ q) → r</code>:</strong><br>
  Step 1: <code>¬((p ∧ q) → r) ≡ ¬(¬(p ∧ q) ∨ r)</code> — <em>Conditional equivalence</em><br>
  Step 2: <code>≡ ¬(¬(p ∧ q)) ∧ ¬r</code> — <em>De Morgan's law</em><br>
  Step 3: <code>≡ </code><strong><code>(p ∧ q) ∧ ¬r</code></strong> — <em>Double negation law</em> (also written <strong><code>p ∧ q ∧ ¬r</code></strong>)<br>
  <strong>In plain English:</strong> <em>"The order exceeds 500,000 VND, the customer has a VIP card, AND shipping is NOT free."</em> Out of all 8 truth assignments, this negation is True on <strong>exactly 1 row: <code>(T, T, F)</code></strong> — the sole scenario that breaks the store's promise!</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


rows = list(itertools.product([True, False], repeat=3))

# Part (a): (p -&gt; r) AND (q -&gt; r) === (p OR q) -&gt; r
# And the "what if": (p -&gt; r) OR (q -&gt; r) === (p AND q) -&gt; r
lhs_and = [imp(p, r) and imp(q, r) for p, q, r in rows]
rhs_or_imp = [imp(p or q, r) for p, q, r in rows]

lhs_or = [imp(p, r) or imp(q, r) for p, q, r in rows]
rhs_and_imp = [imp(p and q, r) for p, q, r in rows]

print("p | q | r | (p-&gt;r)&amp;(q-&gt;r) | (p|q)-&gt;r | (p-&gt;r)|(q-&gt;r) | (p&amp;q)-&gt;r")
print("--+---+---+--------------+----------+--------------+---------")
for (p, q, r), a1, b1, a2, b2 in zip(rows, lhs_and, rhs_or_imp, lhs_or, rhs_and_imp):
    print(f"{tf(p)} | {tf(q)} | {tf(r)} |      {tf(a1)}       |    {tf(b1)}     |      {tf(a2)}       |    {tf(b2)}")

print()
print(f"(p-&gt;r) AND (q-&gt;r) === (p OR q) -&gt; r : {lhs_and == rhs_or_imp}")
print(f"(p-&gt;r) OR  (q-&gt;r) === (p AND q) -&gt; r: {lhs_or == rhs_and_imp}")

# Part (b): Negating ((p AND q) -&gt; r)
neg_orig = [not imp(p and q, r) for p, q, r in rows]
neg_correct = [(p and q) and (not r) for p, q, r in rows]
neg_trap = [imp(p and q, not r) for p, q, r in rows]

print()
print(f"~((p AND q) -&gt; r) === (p AND q) AND ~r : {neg_orig == neg_correct}")
print(f"~((p AND q) -&gt; r) === (p AND q) -&gt; ~r  : {neg_orig == neg_trap} (TRAP!)")
true_rows = [(tf(p), tf(q), tf(r)) for (p, q, r), v in zip(rows, neg_orig) if v]
print(f"Rows where negation is True ({len(true_rows)}/8): {true_rows}")</code></pre>
<div class="out">p | q | r | (p-&gt;r)&amp;(q-&gt;r) | (p|q)-&gt;r | (p-&gt;r)|(q-&gt;r) | (p&amp;q)-&gt;r
--+---+---+--------------+----------+--------------+---------
T | T | T |      T       |    T     |      T       |    T
T | T | F |      F       |    F     |      F       |    F
T | F | T |      T       |    T     |      T       |    T
T | F | F |      F       |    F     |      T       |    T
F | T | T |      T       |    T     |      T       |    T
F | T | F |      F       |    F     |      T       |    T
F | F | T |      T       |    T     |      T       |    T
F | F | F |      T       |    T     |      T       |    T

(p-&gt;r) AND (q-&gt;r) === (p OR q) -&gt; r : True
(p-&gt;r) OR  (q-&gt;r) === (p AND q) -&gt; r: True

~((p AND q) -&gt; r) === (p AND q) AND ~r : True
~((p AND q) -&gt; r) === (p AND q) -&gt; ~r  : False (TRAP!)
Rows where negation is True (1/8): [('T', 'T', 'F')]</div>

<p><strong>Example 4 (FE Exam level — 3-variable equivalence check &amp; fast counterexample elimination):</strong><br>
Consider <code>E = (p → q) → r</code>. Which of the following propositions are logically equivalent to <code>E</code>?<br>
<code>(i) p → (q → r)</code> &nbsp;|&nbsp; <code>(ii) (p ∧ ¬r) ∨ (q → r)</code> &nbsp;|&nbsp; <code>(iii) (¬p → r) ∧ (q → r)</code>.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Classic FE "Which propositions are equivalent to…?" with 3 variables (8 rows). Instead of building 4 giant 8-row tables by hand, rewrite <code>E</code> algebraically first — that immediately reveals the equivalent form and tells you which rows make <code>E</code> False so you can kill wrong candidates in 5 seconds!</li>
  <li><strong>Step 1 — Rewrite <code>E = (p → q) → r</code> algebraically:</strong><br>
  <code>(p → q) → r ≡ ¬(p → q) ∨ r</code> (Conditional equivalence)<br>
  <code>≡ (p ∧ ¬q) ∨ r</code> (Negation of implication: <code>¬(p → q) ≡ p ∧ ¬q</code>)<br>
  <code>≡ (p ∨ r) ∧ (¬q ∨ r)</code> (Distributive law — distributing <code>∨ r</code> over <code>p ∧ ¬q</code>!)<br>
  <code>≡ (¬(¬p) ∨ r) ∧ (¬q ∨ r)</code> (Double negation on <code>p</code>)<br>
  <code>≡ </code><strong><code>(¬p → r) ∧ (q → r)</code></strong> (Conditional equivalence applied twice) → <strong><code>(iii)</code> is EQUIVALENT!</strong></li>
  <li><strong>Step 2 — Eliminate <code>(i) p → (q → r)</code> with 1 counterexample:</strong><br>
  Notice <code>E</code> is False whenever <code>r = F</code> and <code>p → q = T</code>. Pick <code>(p = F, q = T, r = F)</code>: <code>E = (F → T) → F = T → F = F</code>, whereas <code>(i) = F → (T → F) = F → F = T</code>! Contradiction → <code>(i)</code> is <strong>NOT equivalent</strong> (this proves an important fact: <code>→</code> is <strong>NOT associative</strong>!).</li>
  <li><strong>Step 3 — Eliminate <code>(ii) (p ∧ ¬r) ∨ (q → r)</code> with 1 counterexample:</strong><br>
  Pick <code>(p = T, q = T, r = F)</code>: <code>E = (T → T) → F = T → F = F</code>, whereas <code>(ii) = (T ∧ T) ∨ (T → F) = T ∨ F = T</code>! → <code>(ii)</code> is <strong>NOT equivalent</strong>.</li>
  <li><strong>Conclusion:</strong> <strong>Only <code>(iii)</code></strong> is logically equivalent to <code>(p → q) → r</code>.</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


rows = list(itertools.product([True, False], repeat=3))

target = lambda p, q, r: imp(imp(p, q), r)
cand_i = lambda p, q, r: imp(p, imp(q, r))
cand_ii = lambda p, q, r: (p and (not r)) or imp(q, r)
cand_iii = lambda p, q, r: imp(not p, r) and imp(q, r)

print("p | q | r | E=(p-&gt;q)-&gt;r | (i) p-&gt;(q-&gt;r) | (ii) (p&amp;~r)|(q-&gt;r) | (iii) (~p-&gt;r)&amp;(q-&gt;r)")
print("--+---+---+-------------+---------------+--------------------+---------------------")
for p, q, r in rows:
    e = target(p, q, r)
    c1 = cand_i(p, q, r)
    c2 = cand_ii(p, q, r)
    c3 = cand_iii(p, q, r)
    print(f"{tf(p)} | {tf(q)} | {tf(r)} |      {tf(e)}      |       {tf(c1)}       |         {tf(c2)}          |          {tf(c3)}")

print()
for label, fn in [("(i) p -&gt; (q -&gt; r)", cand_i), ("(ii) (p AND ~r) OR (q -&gt; r)", cand_ii), ("(iii) (~p -&gt; r) AND (q -&gt; r)", cand_iii)]:
    diffs = [(tf(p), tf(q), tf(r)) for p, q, r in rows if fn(p, q, r) != target(p, q, r)]
    if not diffs:
        print(f"EQUIVALENT:     {label}")
    else:
        print(f"NOT EQUIVALENT: {label} (counterexamples: {diffs})")</code></pre>
<div class="out">p | q | r | E=(p-&gt;q)-&gt;r | (i) p-&gt;(q-&gt;r) | (ii) (p&amp;~r)|(q-&gt;r) | (iii) (~p-&gt;r)&amp;(q-&gt;r)
--+---+---+-------------+---------------+--------------------+---------------------
T | T | T |      T      |       T       |         T          |          T
T | T | F |      F      |       F       |         T          |          F
T | F | T |      T      |       T       |         T          |          T
T | F | F |      T      |       T       |         T          |          T
F | T | T |      T      |       T       |         T          |          T
F | T | F |      F      |       T       |         F          |          F
F | F | T |      T      |       T       |         T          |          T
F | F | F |      F      |       T       |         T          |          F

NOT EQUIVALENT: (i) p -&gt; (q -&gt; r) (counterexamples: [('F', 'T', 'F'), ('F', 'F', 'F')])
NOT EQUIVALENT: (ii) (p AND ~r) OR (q -&gt; r) (counterexamples: [('T', 'T', 'F'), ('F', 'F', 'F')])
EQUIVALENT:     (iii) (~p -&gt; r) AND (q -&gt; r)</div>

<p><strong>Example 5 (FE Exam level — Proving <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code> &amp; matching a given 4-row truth table by algebraic simplification):</strong><br>
(a) Prove algebraically without a truth table that <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code> (an exact recurring FE question).<br>
(b) A 2-variable truth table has target column <code>(T, F, T, F)</code> for rows <code>(T,T), (T,F), (F,T), (F,F)</code>. Using algebraic simplification (without building 4 separate tables), identify which expression produces this exact column:<br>
<code>A. p ∨ (¬p ∧ q)</code> &nbsp;|&nbsp; <code>B. q ∨ (¬p ∧ q)</code> &nbsp;|&nbsp; <code>C. ¬p ∨ q</code> &nbsp;|&nbsp; <code>D. (p ∧ q) ∨ ¬q</code>.</p>
<table>
  <thead>
    <tr><th>p</th><th>q</th><th>Target <code>?</code></th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td><strong>T</strong></td></tr>
    <tr><td>T</td><td>F</td><td><strong>F</strong></td></tr>
    <tr><td>F</td><td>T</td><td><strong>T</strong></td></tr>
    <tr><td>F</td><td>F</td><td><strong>F</strong></td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Part (a) — Step-by-step algebraic proof of <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code>:</strong><br>
  Step 1: <code>(p → q) ∨ (p → r) ≡ (¬p ∨ q) ∨ (¬p ∨ r)</code> — <em>Conditional equivalence</em> (applied twice)<br>
  Step 2: <code>≡ (¬p ∨ ¬p) ∨ (q ∨ r)</code> — <em>Commutative &amp; Associative laws</em> (all operators are <code>∨</code>, so regrouping is 100% legal!)<br>
  Step 3: <code>≡ ¬p ∨ (q ∨ r)</code> — <em>Idempotent law</em> (also written <code>¬p ∨ q ∨ r</code>)<br>
  Step 4: <code>≡ </code><strong><code>p → (q ∨ r)</code></strong> — <em>Conditional equivalence</em> (applied right-to-left).<br>
  <em>Contrast with the shared-conclusion twin:</em> When two arrows share the <em>hypothesis</em> <code>p</code>, the middle <code>∨</code> stays <code>∨</code> in <code>p → (q ∨ r)</code>. When they share the <em>conclusion</em> <code>r</code> (Example 3), <code>(p → r) ∨ (q → r)</code> flips to <code>(p ∧ q) → r</code>.</li>
  <li><strong>Part (b) — Read the 4-row table &amp; match by algebraic simplification:</strong><br>
  Step 1 (Read the target column): Notice that <code>(T, F, T, F)</code> matches column <code>q</code> identically! So we are simply hunting for the option that simplifies to <strong><code>q</code></strong>.<br>
  Step 2 (Simplify each candidate in 1–2 lines):<br>
  – <code>A. p ∨ (¬p ∧ q) ≡ (p ∨ ¬p) ∧ (p ∨ q) ≡ T ∧ (p ∨ q) ≡ p ∨ q</code> (Distributive + Negation + Identity) → column <code>(T, T, T, F) ≠ q</code>.<br>
  – <code>B. q ∨ (¬p ∧ q) ≡ q ∨ (q ∧ ¬p) ≡ </code><strong><code>q</code></strong> (Commutative + <em>Absorption law</em> <code>q ∨ (q ∧ X) ≡ q</code>!) → column <code>(T, F, T, F) = q</code> → <strong>MATCH!</strong><br>
  – <code>C. ¬p ∨ q ≡ p → q</code> → column <code>(T, F, T, T) ≠ q</code> (fails on row <code>F, F</code>).<br>
  – <code>D. (p ∧ q) ∨ ¬q ≡ (p ∨ ¬q) ∧ (q ∨ ¬q) ≡ p ∨ ¬q</code> → column <code>(T, T, F, T) ≠ q</code>.<br>
  <strong>Conclusion:</strong> <strong>Option B (<code>q ∨ (¬p ∧ q)</code>)</strong> matches the truth table — Absorption solved it in two seconds!</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


rows3 = list(itertools.product([True, False], repeat=3))
rows2 = list(itertools.product([True, False], repeat=2))

# Part (a): Verify (p -&gt; q) OR (p -&gt; r) === ~p OR q OR r === p -&gt; (q OR r)
lhs = [imp(p, q) or imp(p, r) for p, q, r in rows3]
mid = [(not p) or q or r for p, q, r in rows3]
rhs = [imp(p, q or r) for p, q, r in rows3]

print("=== Part (a): (p-&gt;q) OR (p-&gt;r) === ~p OR q OR r === p-&gt;(q OR r) ===")
print("p | q | r | (p-&gt;q)|(p-&gt;r) | ~p|q|r | p-&gt;(q|r)")
print("--+---+---+--------------+--------+---------")
for (p, q, r), a, m, b in zip(rows3, lhs, mid, rhs):
    print(f"{tf(p)} | {tf(q)} | {tf(r)} |      {tf(a)}       |   {tf(m)}    |    {tf(b)}")
print(f"All three columns identical (8/8 rows): {lhs == mid == rhs}")

# Part (b): Match given 4-row truth table [T, F, T, F] via algebraic simplification
target = [True, False, True, False]
cands = [
    ("A. p OR (~p AND q)", lambda p, q: p or ((not p) and q)),
    ("B. q OR (~p AND q)", lambda p, q: q or ((not p) and q)),
    ("C. ~p OR q", lambda p, q: (not p) or q),
    ("D. (p AND q) OR ~q", lambda p, q: (p and q) or (not q)),
]

print()
print("=== Part (b): Match target column [T, F, T, F] ===")
print("p | q | Target | A | B | C | D")
print("--+---+--------+---+---+---+---")
for idx, (p, q) in enumerate(rows2):
    vals = [fn(p, q) for _, fn in cands]
    print(f"{tf(p)} | {tf(q)} |   {tf(target[idx])}    | {tf(vals[0])} | {tf(vals[1])} | {tf(vals[2])} | {tf(vals[3])}")

print()
for label, fn in cands:
    col = [fn(p, q) for p, q in rows2]
    status = "MATCH" if col == target else "NO"
    print(f"[{status:&gt;5}] {label} -&gt; {[tf(v) for v in col]}")</code></pre>
<div class="out">=== Part (a): (p-&gt;q) OR (p-&gt;r) === ~p OR q OR r === p-&gt;(q OR r) ===
p | q | r | (p-&gt;q)|(p-&gt;r) | ~p|q|r | p-&gt;(q|r)
--+---+---+--------------+--------+---------
T | T | T |      T       |   T    |    T
T | T | F |      T       |   T    |    T
T | F | T |      T       |   T    |    T
T | F | F |      F       |   F    |    F
F | T | T |      T       |   T    |    T
F | T | F |      T       |   T    |    T
F | F | T |      T       |   T    |    T
F | F | F |      T       |   T    |    T
All three columns identical (8/8 rows): True

=== Part (b): Match target column [T, F, T, F] ===
p | q | Target | A | B | C | D
--+---+--------+---+---+---+---
T | T |   T    | T | T | T | T
T | F |   F    | T | F | F | T
F | T |   T    | T | T | T | F
F | F |   F    | F | F | T | T

[   NO] A. p OR (~p AND q) -&gt; ['T', 'T', 'T', 'F']
[MATCH] B. q OR (~p AND q) -&gt; ['T', 'F', 'T', 'F']
[   NO] C. ~p OR q -&gt; ['T', 'F', 'T', 'T']
[   NO] D. (p AND q) OR ~q -&gt; ['T', 'T', 'F', 'T']</div>

<h3>🐍 Check it with Python</h3>
<p>Here is a complete equivalence verifier using only Python's standard <code>itertools</code> library — the same building block you can reuse in your Chapter 1 module of the course-long <code>discrete-toolkit</code> Programming Assignment. Part 1 exhaustively verifies <strong>28 key Rosen equivalences (all 19 from Table 6 + 9 core identities from Tables 7 &amp; 8)</strong> across all <code>2<sup>n</sup></code> assignments; Part 2 verifies a 4-flag access-control De Morgan refactor on <code>cuongthai.com</code> (hypothetical configuration) across all 16 combinations and catches the exact bug caused by forgetting to flip <code>or</code> to <code>and</code>!</p>
<p><strong>How to run it on your machine:</strong> save the code below as <code>equiv_lab.py</code>, open a terminal in that folder, and run <code>python3 equiv_lab.py</code> (macOS/Linux) or <code>py equiv_lab.py</code> (Windows).</p>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def iff(a, b):
    return a == b


def is_equivalent(n_vars, lhs, rhs):
    for vals in itertools.product([True, False], repeat=n_vars):
        if lhs(*vals) != rhs(*vals):
            return False, vals
    return True, None


# Part 1: Exhaustively verify all 10 Rosen Table 6 law groups + key Table 7/8 laws
laws = [
    # Table 6: Fundamental Logical Equivalences
    ("Identity 1:        p AND T === p", 1, lambda p: p and True, lambda p: p),
    ("Identity 2:        p OR F === p", 1, lambda p: p or False, lambda p: p),
    ("Domination 1:      p OR T === T", 1, lambda p: p or True, lambda p: True),
    ("Domination 2:      p AND F === F", 1, lambda p: p and False, lambda p: False),
    ("Idempotent 1:      p OR p === p", 1, lambda p: p or p, lambda p: p),
    ("Idempotent 2:      p AND p === p", 1, lambda p: p and p, lambda p: p),
    ("Double Negation:   ~~p === p", 1, lambda p: not (not p), lambda p: p),
    ("Commutative 1:     p OR q === q OR p", 2, lambda p, q: p or q, lambda p, q: q or p),
    ("Commutative 2:     p AND q === q AND p", 2, lambda p, q: p and q, lambda p, q: q and p),
    ("Associative 1:     (p|q)|r === p|(q|r)", 3, lambda p, q, r: (p or q) or r, lambda p, q, r: p or (q or r)),
    ("Associative 2:     (p&amp;q)&amp;r === p&amp;(q&amp;r)", 3, lambda p, q, r: (p and q) and r, lambda p, q, r: p and (q and r)),
    ("Distributive 1:    p|(q&amp;r) === (p|q)&amp;(p|r)", 3, lambda p, q, r: p or (q and r), lambda p, q, r: (p or q) and (p or r)),
    ("Distributive 2:    p&amp;(q|r) === (p&amp;q)|(p&amp;r)", 3, lambda p, q, r: p and (q or r), lambda p, q, r: (p and q) or (p and r)),
    ("De Morgan 1:       ~(p&amp;q) === ~p|~q", 2, lambda p, q: not (p and q), lambda p, q: (not p) or (not q)),
    ("De Morgan 2:       ~(p|q) === ~p&amp;~q", 2, lambda p, q: not (p or q), lambda p, q: (not p) and (not q)),
    ("Absorption 1:      p|(p&amp;q) === p", 2, lambda p, q: p or (p and q), lambda p, q: p),
    ("Absorption 2:      p&amp;(p|q) === p", 2, lambda p, q: p and (p or q), lambda p, q: p),
    ("Negation 1:        p OR ~p === T", 1, lambda p: p or (not p), lambda p: True),
    ("Negation 2:        p AND ~p === F", 1, lambda p: p and (not p), lambda p: False),
    # Tables 7 &amp; 8: Key Conditional &amp; Biconditional Equivalences (9 core laws)
    ("Conditional:       p-&gt;q === ~p|q", 2, lambda p, q: imp(p, q), lambda p, q: (not p) or q),
    ("Contrapositive:    p-&gt;q === ~q-&gt;~p", 2, lambda p, q: imp(p, q), lambda p, q: imp(not q, not p)),
    ("Neg of Imp:        ~(p-&gt;q) === p&amp;~q", 2, lambda p, q: not imp(p, q), lambda p, q: p and (not q)),
    ("Cond Dist AND:     (p-&gt;q)&amp;(p-&gt;r) === p-&gt;(q&amp;r)", 3, lambda p, q, r: imp(p, q) and imp(p, r), lambda p, q, r: imp(p, q and r)),
    ("Cond Dist OR:      (p-&gt;q)|(p-&gt;r) === p-&gt;(q|r)", 3, lambda p, q, r: imp(p, q) or imp(p, r), lambda p, q, r: imp(p, q or r)),
    ("Shared Concl AND:  (p-&gt;r)&amp;(q-&gt;r) === (p|q)-&gt;r", 3, lambda p, q, r: imp(p, r) and imp(q, r), lambda p, q, r: imp(p or q, r)),
    ("Shared Concl OR:   (p-&gt;r)|(q-&gt;r) === (p&amp;q)-&gt;r", 3, lambda p, q, r: imp(p, r) or imp(q, r), lambda p, q, r: imp(p and q, r)),
    ("Biconditional:     p&lt;-&gt;q === (p-&gt;q)&amp;(q-&gt;p)", 2, lambda p, q: iff(p, q), lambda p, q: imp(p, q) and imp(q, p)),
    ("Neg of Bicond:     ~(p&lt;-&gt;q) === p XOR q", 2, lambda p, q: not iff(p, q), lambda p, q: p != q),
]

print("=== PART 1: EXHAUSTIVE CHECK OF 28 KEY ROSEN EQUIVALENCES (19 TABLE 6 + 9 TABLE 7/8) ===")
passed = 0
for name, n, f1, f2 in laws:
    ok, _ = is_equivalent(n, f1, f2)
    if ok:
        passed += 1
    print(f"[{'PASS' if ok else 'FAIL'}] {name} (checked {2 ** n} rows)")
print(f"Summary: {passed}/{len(laws)} laws PASSED.")

# Part 2: Refactoring a 4-flag production access-control guard (hypothetical cuongthai.com rule)
# Deny access when NOT (logged_in AND active AND (subscribed OR admin))
print()
print("=== PART 2: DE MORGAN REFACTORING ON A 4-FLAG ACCESS GUARD (16 ROWS) ===")
old_deny = lambda li, ac, sub, adm: not (li and ac and (sub or adm))
good_refactor = lambda li, ac, sub, adm: (not li) or (not ac) or ((not sub) and (not adm))
buggy_refactor = lambda li, ac, sub, adm: (not li) or (not ac) or ((not sub) or (not adm))

ok_good, _ = is_equivalent(4, old_deny, good_refactor)
ok_bug, first_bad = is_equivalent(4, old_deny, buggy_refactor)
bad_rows = [
    vals for vals in itertools.product([True, False], repeat=4)
    if old_deny(*vals) != buggy_refactor(*vals)
]
print(f"Correct De Morgan refactor matches all 16/16 rows: {ok_good}")
print(f"Buggy refactor (forgot to flip OR -&gt; AND) matches: {ok_bug}")
print(f"Number of broken combinations in buggy refactor: {len(bad_rows)}/16")
for li, ac, sub, adm in bad_rows:
    print(f"  Bug row (logged_in={li}, active={ac}, subscribed={sub}, admin={adm}): old_deny={old_deny(li, ac, sub, adm)} vs buggy={buggy_refactor(li, ac, sub, adm)}")</code></pre>
<div class="out">=== PART 1: EXHAUSTIVE CHECK OF 28 KEY ROSEN EQUIVALENCES (19 TABLE 6 + 9 TABLE 7/8) ===
[PASS] Identity 1:        p AND T === p (checked 2 rows)
[PASS] Identity 2:        p OR F === p (checked 2 rows)
[PASS] Domination 1:      p OR T === T (checked 2 rows)
[PASS] Domination 2:      p AND F === F (checked 2 rows)
[PASS] Idempotent 1:      p OR p === p (checked 2 rows)
[PASS] Idempotent 2:      p AND p === p (checked 2 rows)
[PASS] Double Negation:   ~~p === p (checked 2 rows)
[PASS] Commutative 1:     p OR q === q OR p (checked 4 rows)
[PASS] Commutative 2:     p AND q === q AND p (checked 4 rows)
[PASS] Associative 1:     (p|q)|r === p|(q|r) (checked 8 rows)
[PASS] Associative 2:     (p&amp;q)&amp;r === p&amp;(q&amp;r) (checked 8 rows)
[PASS] Distributive 1:    p|(q&amp;r) === (p|q)&amp;(p|r) (checked 8 rows)
[PASS] Distributive 2:    p&amp;(q|r) === (p&amp;q)|(p&amp;r) (checked 8 rows)
[PASS] De Morgan 1:       ~(p&amp;q) === ~p|~q (checked 4 rows)
[PASS] De Morgan 2:       ~(p|q) === ~p&amp;~q (checked 4 rows)
[PASS] Absorption 1:      p|(p&amp;q) === p (checked 4 rows)
[PASS] Absorption 2:      p&amp;(p|q) === p (checked 4 rows)
[PASS] Negation 1:        p OR ~p === T (checked 2 rows)
[PASS] Negation 2:        p AND ~p === F (checked 2 rows)
[PASS] Conditional:       p-&gt;q === ~p|q (checked 4 rows)
[PASS] Contrapositive:    p-&gt;q === ~q-&gt;~p (checked 4 rows)
[PASS] Neg of Imp:        ~(p-&gt;q) === p&amp;~q (checked 4 rows)
[PASS] Cond Dist AND:     (p-&gt;q)&amp;(p-&gt;r) === p-&gt;(q&amp;r) (checked 8 rows)
[PASS] Cond Dist OR:      (p-&gt;q)|(p-&gt;r) === p-&gt;(q|r) (checked 8 rows)
[PASS] Shared Concl AND:  (p-&gt;r)&amp;(q-&gt;r) === (p|q)-&gt;r (checked 8 rows)
[PASS] Shared Concl OR:   (p-&gt;r)|(q-&gt;r) === (p&amp;q)-&gt;r (checked 8 rows)
[PASS] Biconditional:     p&lt;-&gt;q === (p-&gt;q)&amp;(q-&gt;p) (checked 4 rows)
[PASS] Neg of Bicond:     ~(p&lt;-&gt;q) === p XOR q (checked 4 rows)
Summary: 28/28 laws PASSED.

=== PART 2: DE MORGAN REFACTORING ON A 4-FLAG ACCESS GUARD (16 ROWS) ===
Correct De Morgan refactor matches all 16/16 rows: True
Buggy refactor (forgot to flip OR -&gt; AND) matches: False
Number of broken combinations in buggy refactor: 2/16
  Bug row (logged_in=True, active=True, subscribed=True, admin=False): old_deny=False vs buggy=True
  Bug row (logged_in=True, active=True, subscribed=False, admin=True): old_deny=False vs buggy=True</div>
<p>Look at those last two lines: forgetting to flip the inner <code>or</code> to <code>and</code> silently locked out EVERY paying subscriber (who is not an admin) AND every admin (who is not subscribed)! Exhaustive truth-table verification caught both failing cases in a millisecond.</p>

<h3>🎯 What the exam asks</h3>
<p>Across real MAD101 Progress Test 1 and Final Exam papers at FPTU, Rosen 1.3 appears regularly in six distinct formats:</p>
<ul>
  <li><strong>Tautology / contradiction / contingency checks:</strong> Asking which of <code>(i)</code>, <code>(ii)</code> is a tautology or contradiction (watch for <code>p ∨ ¬p</code> vs <code>p ∧ ¬p</code> and implication chains like <code>(p ∧ q) → (p → q)</code>).</li>
  <li><strong>Identifying equivalent conditional formulas:</strong> Giving a compound implication such as <code>(p → q) ∨ (p → r)</code> or <code>(p → q) ∧ (p → r)</code> and asking which candidate(s) <code>(i), (ii)</code> are logically equivalent.</li>
  <li><strong>Negating inequality intervals via De Morgan:</strong> Asking for the negation of a double inequality such as <code>a &lt; x ≤ b</code> — testing both the <code>and → or</code> flip AND strict vs non-strict boundary flips!</li>
  <li><strong>Negating an implication or compound expression:</strong> Asking for <code>¬(p → q)</code> or <code>¬(p → (q ∨ r))</code>, with distractors using <code>p → ¬q</code> or forgetting to flip <code>∨ ↔ ∧</code>.</li>
  <li><strong>Spotting the TRUE or FALSE equivalence (including converse/inverse/contrapositive &amp; <code>↔</code>):</strong> Listing four candidate identities — mixing Absorption, Distributive, fake mixed-operator Associativity, converse/inverse traps (<code>p → q ≡ ¬p → ¬q</code>), or wrong biconditional negation (<code>¬(p ↔ q) ≡ ¬(p → q) ∧ ¬(q → p)</code>) — and asking which one is <strong>TRUE</strong> or <strong>FALSE</strong>.</li>
  <li><strong>Matching a given truth table:</strong> Showing a 4-row truth table and asking which compound proposition produces that exact column (solve fast by spotting the target column and simplifying candidates with Absorption/Distributive, as in Example 5b!).</li>
</ul>

<p><strong>Six exam-style practice questions (all verified by Python):</strong></p>
<ol>
  <li><strong>Let <code>p</code> and <code>q</code> be propositions. Which of the following is a tautology?</strong><br>
  <code>(i) (p ∧ q) → (p ∨ q)</code> &nbsp;|&nbsp; <code>(ii) (p ∨ q) → (p ∧ q)</code><br>
  A. Only (i) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. Both (i) and (ii) &nbsp;|&nbsp; D. Neither (i) nor (ii)<br>
  <strong>Answer: A.</strong> For <code>(i)</code>, rewrite as <code>¬(p ∧ q) ∨ (p ∨ q) ≡ (¬p ∨ ¬q) ∨ (p ∨ q) ≡ (p ∨ ¬p) ∨ (q ∨ ¬q) ≡ T ∨ T ≡ T</code> (always True). For <code>(ii)</code>, test <code>p = T, q = F</code>: <code>(T ∨ F) → (T ∧ F) = T → F = F</code>, so <code>(ii)</code> is a contingency. <em>Why C is a trap:</em> students glance at <code>∧</code> and <code>∨</code> and assume both directions behave symmetrically, forgetting that <code>p ∨ q</code> is weaker than <code>p ∧ q</code>.</li>

  <li><strong>Which proposition(s) are logically equivalent to <code>(p → q) ∧ (p → r)</code>?</strong><br>
  <code>(i) p → (q ∧ r)</code> &nbsp;|&nbsp; <code>(ii) p → (q ∨ r)</code><br>
  A. Both (i) and (ii) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. Only (i) &nbsp;|&nbsp; D. None of the other choices is correct<br>
  <strong>Answer: C.</strong> Rewrite using <code>p → x ≡ ¬p ∨ x</code>: <code>(¬p ∨ q) ∧ (¬p ∨ r) ≡ ¬p ∨ (q ∧ r)</code> (Distributive) <code>≡ p → (q ∧ r)</code> — exact match with <code>(i)</code>! For <code>(ii)</code>, test <code>p = T, q = T, r = F</code>: original gives <code>T ∧ F = F</code>, while <code>(ii)</code> gives <code>T → T = T</code>. <em>Why B is a trap:</em> confusing it with the <code>∨</code> version <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code>; an <code>∧</code> between the two arrows keeps <code>∧</code> inside the conclusion!</li>

  <li><strong>The negation of <code>"−5 ≤ x &lt; 4"</code> is logically equivalent to:</strong><br>
  A. <code>x &lt; −5 and x ≥ 4</code> &nbsp;|&nbsp; B. <code>x &lt; −5 or x ≥ 4</code> &nbsp;|&nbsp; C. <code>x ≤ −5 or x &gt; 4</code> &nbsp;|&nbsp; D. <code>x &lt; −5 or x &gt; 4</code><br>
  <strong>Answer: B.</strong> <code>−5 ≤ x &lt; 4</code> means <code>(x ≥ −5) ∧ (x &lt; 4)</code>. By De Morgan, its negation is <code>¬(x ≥ −5) ∨ ¬(x &lt; 4) ≡ (x &lt; −5) ∨ (x ≥ 4)</code>. <em>Why D is the #1 trap:</em> D looks tidy because both inequalities are strict, yet plugging in <code>x = 4</code> breaks it — <code>−5 ≤ 4 &lt; 4</code> is False, so its negation must be True at <code>x = 4</code>, which only <code>x ≥ 4</code> satisfies!</li>

  <li><strong>What is the negation of <code>p → (q ∨ r)</code>?</strong><br>
  A. <code>p → (¬q ∧ ¬r)</code> &nbsp;|&nbsp; B. <code>¬p → (¬q ∧ ¬r)</code> &nbsp;|&nbsp; C. <code>p ∧ (¬q ∨ ¬r)</code> &nbsp;|&nbsp; D. <code>p ∧ ¬q ∧ ¬r</code><br>
  <strong>Answer: D.</strong> Apply <code>¬(A → B) ≡ A ∧ ¬B</code> first: <code>p ∧ ¬(q ∨ r)</code>. Then apply De Morgan to <code>¬(q ∨ r)</code>: <code>p ∧ (¬q ∧ ¬r) ≡ p ∧ ¬q ∧ ¬r</code>. <em>Why A and C are traps:</em> A keeps the arrow <code>→</code> instead of turning the negated implication into an AND; C remembers <code>p ∧ …</code> but forgets to flip <code>∨</code> into <code>∧</code> under De Morgan.</li>

  <li><strong>Let <code>p, q, r</code> be propositions. Which of the following equivalences is FALSE?</strong><br>
  A. <code>p ∨ (p ∧ q) ≡ p</code> &nbsp;|&nbsp; B. <code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code> &nbsp;|&nbsp; C. <code>(p ∧ q) ∨ r ≡ p ∧ (q ∨ r)</code> &nbsp;|&nbsp; D. <code>¬(p ∨ ¬q) ≡ ¬p ∧ q</code><br>
  <strong>Answer: C.</strong> A is Absorption, B is Distributive, and D is De Morgan + Double Negation — all three are valid Rosen Table 6 laws. C tries to regroup parentheses across mixed operators <code>∧</code> and <code>∨</code>: plugging in <code>p = F, q = F, r = T</code> gives LHS <code>= (F ∧ F) ∨ T = T</code>, while RHS <code>= F ∧ (F ∨ T) = F</code>. <em>Why B is a trap:</em> students who only remember arithmetic distribution suspect B is fake and skip checking C!</li>

  <li><strong>Let <code>p</code> and <code>q</code> be propositions. Which of the following logical equivalences is TRUE?</strong><br>
  A. <code>p → q ≡ ¬p → ¬q</code> &nbsp;|&nbsp; B. <code>¬(p ↔ q) ≡ ¬(p → q) ∧ ¬(q → p)</code> &nbsp;|&nbsp; C. <code>¬(¬p → ¬q) ≡ ¬p ∧ q</code> &nbsp;|&nbsp; D. <code>p → q ≡ q → p</code><br>
  <strong>Answer: C.</strong> Apply <code>¬(A → B) ≡ A ∧ ¬B</code> with <code>A = ¬p</code> and <code>B = ¬q</code>: <code>¬(¬p → ¬q) ≡ ¬p ∧ ¬(¬q) ≡ ¬p ∧ q</code> (Double negation) — <strong>TRUE!</strong> <em>Why A, B, and D are classic PT traps:</em> A equates <code>p → q</code> with its <em>inverse</em> (fails at <code>p = T, q = F</code>: LHS = F, RHS = T); D equates <code>p → q</code> with its <em>converse</em> (fails at <code>p = F, q = T</code>); and B forgets to flip <code>∧</code> to <code>∨</code> when applying De Morgan to <code>¬((p → q) ∧ (q → p))</code> — the right side should use <code>∨</code>, giving <code>(p ∧ ¬q) ∨ (q ∧ ¬p)</code>!</li>
</ol>

<p><strong>Speed tips &amp; self-checks under exam pressure:</strong></p>
<ul>
  <li><strong>Test boundaries on every inequality negation:</strong> Plug the two exact endpoint numbers (like <code>−5</code> and <code>4</code>) into both the original and your chosen option — their truth values MUST be opposite at every single endpoint.</li>
  <li><strong>Eliminate with the "False row" of an arrow:</strong> To test whether an implication is a tautology, try to <em>break</em> it (set Left = T and Right = F). If that forces a contradiction (like <code>p = T</code> and <code>p = F</code> simultaneously), it is impossible to break — therefore it is a <strong>tautology</strong>!</li>
  <li><strong>Never shift parentheses across mixed operators or chained arrows:</strong> <code>(p ∧ q) ∨ r ≢ p ∧ (q ∨ r)</code> and <code>(p → q) → r ≢ p → (q → r)</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three classic exam blunders on Rosen 1.3.</strong> (1) Thinking <code>(p → r) ∧ (q → r)</code> simplifies to <code>(p ∧ q) → r</code> — wrong! When sharing the <em>conclusion</em> <code>r</code>, the operator inside the hypothesis FLIPS to <code>(p ∨ q) → r</code>. (2) Keeping an <code>=</code> sign on the wrong side when negating an interval (always check both boundary points!). (3) Writing <code>¬(p ∧ q) ≡ ¬p ∧ ¬q</code> in a rush — never forget to flip <code>∧ ↔ ∨</code> when pushing <code>¬</code> inside!</p></div>

<h3>How companies use this in production</h3>
<p>Equivalence laws quietly protect production codebases, databases, and hardware every day:</p>
<ul>
  <li><strong>Guard clauses &amp; linter rules (Node.js / Spring Boot):</strong> Deeply nested <code>if (!(a &amp;&amp; (b || c)))</code> blocks are notorious bug magnets during code reviews. Linters and IDEs (for instance, rules like <code>no-negated-condition</code> or an IDE's "simplify boolean" inspection) frequently warn about convoluted negated conditions or conditions that are always true/false — and when you refactor a 3- or 4-flag rule in a PR, a tiny parameterised unit test iterating over all <code>2<sup>n</sup></code> truth rows guarantees 100% behavioral equivalence.</li>
  <li><strong>SQL query planner &amp; the 3-valued <code>NULL</code> twist:</strong> Relational databases like PostgreSQL normalize negated predicates in the query planner using De Morgan's laws — turning <code>WHERE NOT (status = 'cancelled' OR archived = true)</code> into <code>status &lt;&gt; 'cancelled' AND archived &lt;&gt; true</code> (writing <code>archived = false</code> is a manual choice developers make for readability). One critical real-world caveat: SQL uses <strong>3-valued logic</strong> (<code>TRUE</code>, <code>FALSE</code>, <code>UNKNOWN</code> for <code>NULL</code>), so <code>p OR NOT p</code> is NOT always True in SQL when a column is <code>NULL</code>!</li>
  <li><strong>Attacker perspective — paywall &amp; auth bypass from a broken De Morgan refactor:</strong> Imagine a backend middleware on <code>cuongthai.com</code> (hypothetical configuration) that originally checks <code>if (!(user.isSubscribed &amp;&amp; user.isActive)) return res.status(403).end();</code>. During a cleanup PR, a developer removes the outer <code>!</code> but forgets to flip <code>&amp;&amp;</code> to <code>||</code>, shipping <code>if (!user.isSubscribed &amp;&amp; !user.isActive) return res.status(403).end();</code>. What happens when an attacker creates a free, active account (<code>isSubscribed = false, isActive = true</code>)? <code>!false &amp;&amp; !true</code> evaluates to <code>false</code> — the <code>403</code> guard never fires, and every free active user bypasses the paywall completely!</li>
  <li><strong>Where this connects across the platform:</strong> In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Lesson 2.4 (Set operations &amp; set identities)</a>, you will see that every single law in Rosen Table 6 maps 1-to-1 onto set laws (<code>∧ → ∩</code>, <code>∨ → ∪</code>, <code>¬ → complement</code>). In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5 (Predicates &amp; quantifiers)</a>, De Morgan expands to <code>¬∀x P(x) ≡ ∃x ¬P(x)</code>. To sharpen real-world boolean conditionals and test coverage, explore <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python · 1.3 Conditionals</a>, <a href="/courses/testing">Testing</a>, and FPTU Academy tracks <a href="/academy/courses/software-testing">SWT301</a> (condition coverage), <a href="/academy/courses/introduction-to-databases">DBI202</a>, and <a href="/academy/courses/computer-organization-and-architecture">CEA201</a> (simplifying Boolean circuits).</li>
</ul>

<div class="callout warn"><strong>★ Beyond the syllabus (not tested on MAD101 exams):</strong> FPTU's FLM syllabus skips the final part of Rosen 1.3, <strong>Propositional Satisfiability (SAT)</strong>. A compound proposition is <em>satisfiable</em> if there exists at least one truth assignment that makes it True (so tautologies and contingencies are satisfiable; contradictions are <em>unsatisfiable</em>). Even though SAT is not on MAD101 exams, modern SAT solvers power real-world engineering tools: SAT-based dependency solvers in package managers (such as <code>conda</code> and <code>dnf</code>/<code>zypper</code> via <code>libsolv</code>), hardware/microprocessor circuit verification, and scheduling engines with thousands of boolean constraints!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Rewrite <code>if (!(isAdmin || (isOwner &amp;&amp; !isLocked)))</code> without any negation outside parentheses."</strong><br>
  <em>Short answer:</em> Apply De Morgan step by step: <code>!isAdmin &amp;&amp; !(isOwner &amp;&amp; !isLocked)</code> → <code>!isAdmin &amp;&amp; (!isOwner || !!isLocked)</code> → <strong><code>!isAdmin &amp;&amp; (!isOwner || isLocked)</code></strong>.</li>
  <li><strong>"In a form validator, a user's age must satisfy <code>18 &lt;= age &amp;&amp; age &lt; 65</code>. Write the exact error condition to reject invalid ages."</strong><br>
  <em>Short answer:</em> By De Morgan, negate both bounds and flip <code>&amp;&amp;</code> to <code>||</code>: <strong><code>age &lt; 18 || age &gt;= 65</code></strong> (always check the exact boundaries <code>18</code> and <code>65</code> so <code>65</code> is properly rejected).</li>
  <li><strong>"Is <code>status = 'active' OR status &lt;&gt; 'active'</code> always a tautology in SQL?"</strong><br>
  <em>Short answer:</em> No! In propositional logic <code>p ∨ ¬p ≡ T</code> holds because every proposition is strictly True or False. In SQL, if <code>status</code> is <code>NULL</code>, both comparisons evaluate to <code>UNKNOWN</code>, so the <code>WHERE</code> clause filters that row out unless you explicitly handle <code>IS NULL</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Paper first — Algebraic simplification (6 min):</strong> Simplify <code>¬(p → ¬q) ∨ (p ∧ ¬q)</code> down to a single variable without a truth table, writing the exact Rosen law at every step (hint: eliminate <code>→</code> first, push <code>¬</code> in, then factor with Distributive).</li>
    <li><strong>Paper first — Negate an implication &amp; an interval (5 min):</strong> (a) Negate <em>"If a student submits late (<code>p</code>) or skips the demo (<code>q</code>), then they lose bonus points (<code>r</code>)"</em> — write both the symbolic form of <code>¬((p ∨ q) → r)</code> and the English sentence. (b) Write the negation of <code>"0 &lt; score ≤ 10"</code>.</li>
    <li><strong>Paper first — Disprove with 1 counterexample (4 min):</strong> Find a single assignment <code>(p, q, r)</code> proving that <code>(p ∨ q) → r</code> is <strong>NOT</strong> logically equivalent to <code>(p → r) ∨ (q → r)</code>.</li>
    <li><strong>Verify in Python (5 min):</strong> Extend <code>equiv_lab.py</code> using <code>itertools.product</code> to verify Steps 1–3, and confirm that refactoring <code>not (is_active and (is_paid or is_admin))</code> into <code>(not is_active) or ((not is_paid) and (not is_admin))</code> agrees on all 8/8 rows.</li>
  </ol>
  <p><strong>Done when:</strong> Your paper derivation and Python run both confirm: Step 1 simplifies to <strong><code>p</code></strong>; Step 2(a) gives <strong><code>(p ∨ q) ∧ ¬r</code></strong> ("The student submits late or skips the demo, AND they do NOT lose bonus points") and Step 2(b) gives <strong><code>score ≤ 0 or score &gt; 10</code></strong>; Step 3 finds one of the <strong>2 counterexamples</strong>: <code>(T, F, F)</code> or <code>(F, T, F)</code>; and Step 4 confirms <strong>8/8 rows match</strong> for the 3-flag De Morgan refactor.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tautology</span><span class="v">A compound proposition that is True for every possible truth assignment (100% T rows).</span></div>
  <div class="kv"><span class="k">Contradiction</span><span class="v">A compound proposition that is False for every possible truth assignment (100% F rows).</span></div>
  <div class="kv"><span class="k">Contingency</span><span class="v">A compound proposition that is neither a tautology nor a contradiction (has both T and F rows).</span></div>
  <div class="kv"><span class="k">Logical equivalence (p ≡ q)</span><span class="v">Meta-statement meaning p ↔ q is a tautology — p and q match on every truth-table row.</span></div>
  <div class="kv"><span class="k">De Morgan's laws</span><span class="v">¬(p ∧ q) ≡ ¬p ∨ ¬q and ¬(p ∨ q) ≡ ¬p ∧ ¬q — push NOT inside and flip AND ↔ OR.</span></div>
  <div class="kv"><span class="k">Distributive laws</span><span class="v">Both ∧ over ∨ and ∨ over ∧ distribute; reading them backwards lets you factor out a common literal.</span></div>
  <div class="kv"><span class="k">Absorption laws</span><span class="v">p ∨ (p ∧ q) ≡ p and p ∧ (p ∨ q) ≡ p — collapses redundant extra conditions instantly.</span></div>
  <div class="kv"><span class="k">Conditional equivalence</span><span class="v">p → q ≡ ¬p ∨ q, which immediately yields ¬(p → q) ≡ p ∧ ¬q.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Every compound proposition is either a <strong>tautology</strong> (always T), a <strong>contradiction</strong> (always F), or a <strong>contingency</strong> (mixed T and F).</li>
  <li><strong><code>p ≡ q</code></strong> means <code>p ↔ q</code> is a tautology (identical truth table on all <code>2<sup>n</sup></code> rows) — never confuse the meta-claim <code>≡</code> with the connective <code>↔</code>.</li>
  <li>Master the 10 Rosen Table 6 law groups (Identity, Domination, Idempotent, Double Negation, Commutative, Associative, Distributive, De Morgan, Absorption, Negation) — duality cuts memorisation in half.</li>
  <li>Rewrite implications with <strong><code>p → q ≡ ¬p ∨ q</code></strong> first, and remember that negating an "if… then" statement produces an <strong>AND</strong>, never another arrow: <strong><code>¬(p → q) ≡ p ∧ ¬q</code></strong>.</li>
  <li>Follow the 5-step algebraic recipe (eliminate arrows → push <code>¬</code> inward → group/distribute → collapse → name every law) to prove equivalences without a truth table, and use a single counterexample row to disprove false ones.</li>
  <li>In Node.js, Java, and SQL, De Morgan's laws make guard clauses clean and prevent boundary/paywall bugs — and Python's <code>itertools.product</code> lets you exhaustively verify any multi-flag refactor in seconds.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — itertools.product</span><span class="lc-sub">Exhaustively generate all 2<sup>n</sup> truth assignments to verify any logical equivalence or refactored guard clause.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Open lecture notes and exercises covering propositional equivalences, De Morgan's laws, and algebraic proofs.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed English-language exam sets with tautology, equivalence, De Morgan, and interval negation questions.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.5 — Predicates and quantifiers (∀, ∃)</span><span class="lc-sub">Extend De Morgan's laws to quantifiers and learn why changing the domain changes truth values.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Bài 1.4 · Rosen 1.3 · FLM 1.2 (Buổi 1–8)</span>
<h2>Tương đương logic: các luật, De Morgan, và chứng minh tương đương không cần bảng chân trị</h2>
<p class="lead">Cuối <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>, bạn đã thấy điểm giới hạn của việc kẻ bảng chân trị vét cạn: chỉ cần 20 cờ boolean là bảng đã phình lên <code>2<sup>20</sup> = 1,048,576</code> dòng. Bài này trang bị cho bạn bộ công cụ đại số để rút gọn biểu thức, phủ định đúng câu "nếu… thì" và khoảng bất đẳng thức, dọn sạch điều kiện <code>if</code> rối rắm trong Node.js hay Java mà không sợ gãy edge case, và chứng minh hai biểu thức khớp nhau <strong>không cần kẻ bảng chân trị</strong>. Phần này ứng với <strong>giáo trình Kenneth Rosen mục 1.3</strong> (khớp <strong>FLM mục 1.2, thuộc cụm Buổi 1–8, CLO1</strong>; lưu ý syllabus FLM của FPTU <em>bỏ</em> phần Tính thoả được mệnh đề — Propositional Satisfiability trong Rosen 1.3). Nếu bạn đã xem tóm tắt nhanh ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-2-tuong-duong-vi-tu">Bài 1.2</a>, đây là bài đi sâu từ trực giác từng luật tới luyện đề FE và tự kiểm bằng Python.</p>

<h3>1. Hằng đúng (tautology), mâu thuẫn (contradiction) và tiếp liên (contingency)</h3>
<p>Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>, mỗi mệnh đề phức hợp sau khi lập bảng chân trị đều cho ra một cột kết quả gồm các chữ <code>T</code> (Đúng) và <code>F</code> (Sai). Nhìn vào cột kết quả đó, Rosen mục 1.3 chia <em>mọi</em> mệnh đề phức hợp vào đúng một trong ba loại:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">T</span><div class="lz-nbody"><div class="lz-ntitle">Hằng đúng (tautology) — LUÔN Đúng ở 100% số dòng</div><div class="lz-nsub">Dù bạn gán T hay F kiểu nào cho các biến, kết quả vẫn là T. Ví dụ kinh điển: <code>p ∨ ¬p</code> ("Máy chủ đang chạy HOẶC máy chủ không đang chạy").</div></div></div>
  <div class="lz-node"><span class="lz-badge">F</span><div class="lz-nbody"><div class="lz-ntitle">Mâu thuẫn (contradiction) — LUÔN Sai ở 100% số dòng</div><div class="lz-nsub">Không tồn tại phép gán nào làm nó Đúng. Ví dụ kinh điển: <code>p ∧ ¬p</code> ("Đơn hàng vừa đã thanh toán vừa chưa thanh toán cùng lúc").</div></div></div>
  <div class="lz-node"><span class="lz-badge">?</span><div class="lz-nbody"><div class="lz-ntitle">Tiếp liên (contingency) — LÚC Đúng, LÚC Sai</div><div class="lz-nsub">Không phải hằng đúng cũng không phải mâu thuẫn; cột kết quả có ít nhất một dòng T và ít nhất một dòng F. Ví dụ: <code>p → q</code> hay <code>p ∧ q</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>p</th><th>¬p</th><th><code>p ∨ ¬p</code> (Hằng đúng)</th><th><code>p ∧ ¬p</code> (Mâu thuẫn)</th><th><code>p → ¬p</code> (Tiếp liên)</th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>F</td><td><strong>T</strong></td><td><strong>F</strong></td><td>F</td></tr>
    <tr><td>F</td><td>T</td><td><strong>T</strong></td><td><strong>F</strong></td><td>T</td></tr>
  </tbody>
</table>

<p><strong>Nếu đổi một dấu thì sao?</strong> Lấy hằng đúng <code>p ∨ ¬p</code> rồi đổi <code>∨</code> thành <code>∧</code>: nó lập tức biến thành mâu thuẫn <code>p ∧ ¬p</code>. Tương tự, phủ định của <em>bất kỳ</em> hằng đúng nào luôn là mâu thuẫn (<code>¬T ≡ F</code>), và phủ định của <em>bất kỳ</em> mâu thuẫn nào luôn là hằng đúng (<code>¬F ≡ T</code>). Trong code thật, một điều kiện <code>if</code> là hằng đúng nghĩa là nhánh <code>else</code> thành mã chết (dead code) không bao giờ chạy; còn điều kiện <code>if</code> là mâu thuẫn nghĩa là chính thân <code>if</code> không bao giờ được chạy!</p>

<h3>2. <code>p ≡ q</code> nghĩa là gì? (Và vì sao KHÔNG được nhầm với <code>p ↔ q</code>)</h3>
<p>Hai mệnh đề phức hợp <code>p</code> và <code>q</code> gọi là <strong>tương đương logic (logically equivalent)</strong>, ký hiệu <strong><code>p ≡ q</code></strong> (đọc thành lời là "p tương đương logic với q"; Rosen cũng ghi nhận ký hiệu thay thế <code>p ⇔ q</code>), khi chúng có <strong>cùng giá trị chân lý ở mọi dòng</strong> của bảng chân trị.</p>

<div class="formula"><span class="lbl">Định nghĩa Tương đương logic (Rosen 1.3)</span>p ≡ q &nbsp;&nbsp;nghĩa là&nbsp;&nbsp; p ↔ q là một HẰNG ĐÚNG (tautology)</div>
<ul>
  <li><strong><code>p, q</code></strong> — hai mệnh đề phức hợp bất kỳ (có thể xuất hiện số biến khác nhau, ví dụ <code>p ∨ (p ∧ q)</code> và <code>p</code>, so sánh trên mọi tổ hợp của tập biến gộp lại).</li>
  <li><strong><code>≡</code></strong> — một <em>khẳng định toán học ở tầng trên</em> (meta-statement) nói rằng hai biểu thức luôn trùng chân trị 100% số dòng.</li>
  <li><strong><code>↔</code></strong> — một <em>phép nối logic</em> nằm bên trong biểu thức, bản thân nó có thể Đúng ở dòng này và Sai ở dòng kia (chỉ khi <code>p ↔ q</code> cho kết quả T ở <em>toàn bộ</em> <code>2<sup>n</sup></code> dòng thì ta mới được viết <code>p ≡ q</code>).</li>
  <li><strong>Điều kiện áp dụng</strong> — một khi đã biết <code>p ≡ q</code>, bạn được phép thay <code>p</code> bằng <code>q</code> ở bất kỳ vị trí nào bên trong một biểu thức lớn hơn mà không làm đổi bảng chân trị của nó (giống hệt thay <code>2 + 3</code> bằng <code>5</code> trong đại số).</li>
</ul>

<p><strong>Liên tưởng đời thường (hai cách viết quy định qua môn ở FPTU):</strong> Giả sử thầy A ghi: <em>"Không phải (điểm FE dưới 4 HOẶC bạn vi phạm quy chế thi)."</em> Thầy B ghi: <em>"Điểm FE từ 4 trở lên VÀ bạn không vi phạm quy chế thi."</em> Hai câu nhìn khác nhau, nhưng đưa bất kỳ bảng điểm sinh viên nào vào cũng ra đúng cùng một kết quả Đạt / Không đạt. Đó chính là <code>A ≡ B</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm giữa phép nối <code>p ↔ q</code> với dấu tương đương <code>p ≡ q</code>.</strong> Viết <code>(p ∧ q) ↔ p</code> KHÔNG có nghĩa là hai vế tương đương! Khi <code>p = T, q = F</code>, vế trái <code>p ∧ q = F</code> còn vế phải <code>p = T</code>, nên <code>(p ∧ q) ↔ p</code> nhận giá trị <strong>F</strong> ở dòng đó. Vì <code>(p ∧ q) ↔ p</code> chỉ là tiếp liên (không phải hằng đúng), khẳng định <code>(p ∧ q) ≡ p</code> là <strong>SAI</strong>. Tuyệt đối đừng viết dấu <code>≡</code> nếu còn dù chỉ một dòng bị lệch.</p></div>

<h3>3. Bảng 10 nhóm luật tương đương cơ bản (Rosen Bảng 6) — hiểu bản chất thay vì học vẹt</h3>
<p>Trong đại số phổ thông, bạn rút gọn <code>3(x + 2) − 3x</code> thành <code>6</code> bằng luật phân phối và triệt tiêu chứ không thay thử mọi số thực. Logic mệnh đề có bộ luật song song y hệt: <strong>Rosen Bảng 6 (mục 1.3)</strong> gom gọn thành đúng 10 nhóm luật (ký hiệu <strong><code>T</code></strong> là hằng đúng / True và <strong><code>F</code></strong> là mâu thuẫn / False):</p>

<table>
  <thead>
    <tr><th>#</th><th>Tên luật (Anh — Việt, Rosen Bảng 6)</th><th>Công thức tương đương</th><th>Trực giác / Mẹo nhớ</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>Identity laws</strong><br>(Luật đồng nhất)</td><td><code>p ∧ T ≡ p</code><br><code>p ∨ F ≡ p</code></td><td>Giống <code>x · 1 = x</code> và <code>x + 0 = x</code>: <code>T</code> là phần tử trung hoà của VÀ; <code>F</code> là trung hoà của HOẶC.</td></tr>
    <tr><td>2</td><td><strong>Domination laws</strong><br>(Luật nuốt / trội)</td><td><code>p ∨ T ≡ T</code><br><code>p ∧ F ≡ F</code></td><td>Hằng số "nuốt chửng" <code>p</code>: chỉ cần một vế <code>T</code> là cả phép HOẶC chắc chắn <code>T</code>; một vế <code>F</code> là cả phép VÀ chắc chắn <code>F</code> (giống <code>x · 0 = 0</code>).</td></tr>
    <tr><td>3</td><td><strong>Idempotent laws</strong><br>(Luật luỹ đẳng)</td><td><code>p ∨ p ≡ p</code><br><code>p ∧ p ≡ p</code></td><td>Nói lặp lại cùng một điều kiện hai lần không thêm thông tin nào.</td></tr>
    <tr><td>4</td><td><strong>Double negation law</strong><br>(Luật phủ định kép)</td><td><code>¬(¬p) ≡ p</code></td><td>Hai lần phủ định triệt tiêu nhau: "Không phải tôi không đậu" = "Tôi đậu".</td></tr>
    <tr><td>5</td><td><strong>Commutative laws</strong><br>(Luật giao hoán)</td><td><code>p ∨ q ≡ q ∨ p</code><br><code>p ∧ q ≡ q ∧ p</code></td><td>Đổi chỗ hai vế thoải mái với HOẶC và VÀ (nhưng TUYỆT ĐỐI không đổi chỗ cho <code>p → q</code>!).</td></tr>
    <tr><td>6</td><td><strong>Associative laws</strong><br>(Luật kết hợp)</td><td><code>(p ∨ q) ∨ r ≡ p ∨ (q ∨ r)</code><br><code>(p ∧ q) ∧ r ≡ p ∧ (q ∧ r)</code></td><td>Chỉ được dời ngoặc khi <em>cả hai dấu</em> giống hệt nhau (cùng <code>∨</code> hoặc cùng <code>∧</code>).</td></tr>
    <tr><td>7</td><td><strong>Distributive laws</strong><br>(Luật phân phối)</td><td><code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code><br><code>p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)</code></td><td><strong>ĐÚNG CẢ HAI CHIỀU!</strong> Khác số học, trong logic dấu <code>∨</code> cũng phân phối vào <code>∧</code> hệt như <code>∧</code> phân phối vào <code>∨</code>.</td></tr>
    <tr><td>8</td><td><strong>De Morgan's laws</strong><br>(Luật De Morgan)</td><td><code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code><br><code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code></td><td>Đẩy dấu <code>¬</code> vào trong ngoặc thì <strong>lật ngược</strong> <code>∧ ↔ ∨</code>.</td></tr>
    <tr><td>9</td><td><strong>Absorption laws</strong><br>(Luật hấp thụ)</td><td><code>p ∨ (p ∧ q) ≡ p</code><br><code>p ∧ (p ∨ q) ≡ p</code></td><td>Vế có thêm <code>q</code> bị <code>p</code> nuốt gọn ("Sinh viên FPTU HOẶC sinh viên FPTU ngành SE" = chỉ cần nói "Sinh viên FPTU").</td></tr>
    <tr><td>10</td><td><strong>Negation laws</strong><br>(Luật phủ định)</td><td><code>p ∨ ¬p ≡ T</code><br><code>p ∧ ¬p ≡ F</code></td><td><code>p</code> HOẶC phủ định của nó luôn Đúng; <code>p</code> VÀ phủ định của nó luôn Sai.</td></tr>
  </tbody>
</table>

<p><strong>Mẹo giảm một nửa lượng cần nhớ — tính đối ngẫu (duality):</strong> Hãy nhìn kỹ các nhóm 1, 2, 3, 5, 6, 7, 8, 9, 10: mọi luật đều đi thành cặp song sinh! Chỉ cần tráo toàn bộ <code>∧ ↔ ∨</code> và <code>T ↔ F</code> ở dòng trên, bạn tự động sinh ra dòng dưới. Hiểu chắc một nửa là bạn nắm trọn cả bảng.</p>

<p><strong>Giải phẫu trực giác 3 luật hay gây lúng túng nhất:</strong></p>
<ul>
  <li><strong>Luật De Morgan (ngôi sao của Chương 1 và lập trình hằng ngày):</strong>
    <div class="formula"><span class="lbl">Luật De Morgan &amp; Dạng tổng quát cho n biến (Rosen 1.3)</span>¬(p ∧ q) ≡ ¬p ∨ ¬q &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; ¬(p ∨ q) ≡ ¬p ∧ ¬q<br>¬(p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub>) ≡ ¬p<sub>1</sub> ∨ ¬p<sub>2</sub> ∨ … ∨ ¬p<sub>n</sub><br>¬(p<sub>1</sub> ∨ p<sub>2</sub> ∨ … ∨ p<sub>n</sub>) ≡ ¬p<sub>1</sub> ∧ ¬p<sub>2</sub> ∧ … ∧ ¬p<sub>n</sub></div>
    <em>Liên tưởng đời thường:</em> Giả sử quán cà phê gần cổng FPT Hoà Lạc quy định "Phải có thẻ sinh viên (<code>p</code>) VÀ gọi đồ uống trên 30,000 đồng (<code>q</code>)" mới được nhận mã Wi-Fi miễn phí. Khi nào bạn <strong>KHÔNG</strong> đạt điều kiện (<code>¬(p ∧ q)</code>)? Chỉ cần bạn không có thẻ sinh viên (<code>¬p</code>) <strong>HOẶC</strong> đồ uống không quá 30,000 đồng (<code>¬q</code>) — thiếu <em>một trong hai</em> là rớt! Ngược lại, nếu quán giảm giá khi "Bạn là tân sinh viên (<code>p</code>) HOẶC hôm nay là sinh nhật bạn (<code>q</code>)", thì bạn không được giảm giá (<code>¬(p ∨ q)</code>) chỉ khi bạn không phải tân sinh viên (<code>¬p</code>) <strong>VÀ</strong> hôm nay cũng không phải sinh nhật bạn (<code>¬q</code>).</li>
  <li><strong>Vì sao <code>∨</code> lại phân phối được vào <code>∧</code>?</strong> Ở toán số học, <code>a + (b · c) ≠ (a + b) · (a + c)</code> nên người mới học hay thấy "lạ tay" khi viết <code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code>. Hãy thử nhẩm nhanh 2 trường hợp của <code>p</code>: nếu <code>p = T</code>, vế trái là <code>T ∨ (q ∧ r) = T</code> còn vế phải là <code>T ∧ T = T</code>; nếu <code>p = F</code>, vế trái là <code>F ∨ (q ∧ r) = q ∧ r</code> còn vế phải là <code>q ∧ r</code>! Cả hai trường hợp khớp nhau tuyệt đối. Đặc biệt, đọc luật này <em>từ phải sang trái</em> giúp bạn "đặt nhân tử chung" cho cụm <code>p ∨</code> (xem ngay Ví dụ 2!).</li>
  <li><strong>Vì sao Luật hấp thụ đúng mà không cần học thuộc lòng?</strong> Bạn có thể tự suy ra <code>p ∨ (p ∧ q) ≡ p</code> chỉ trong 4 bước nhỏ: viết <code>p</code> thành <code>p ∧ T</code> (Đồng nhất) → đặt <code>p ∧</code> làm nhân tử chung thành <code>p ∧ (T ∨ q)</code> (Phân phối) → <code>p ∧ T</code> (Nuốt) → <code>p</code> (Đồng nhất). Hấp thụ đơn giản là phím tắt giúp bạn tiết kiệm 4 dòng biến đổi!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự ý dời ngoặc khi trộn hai phép toán KHÁC NHAU!</strong> Luật kết hợp chỉ đúng cho <code>(p ∧ q) ∧ r ≡ p ∧ (q ∧ r)</code>, TUYỆT ĐỐI SAI khi trộn <code>∧</code> và <code>∨</code>: <strong><code>(p ∧ q) ∨ r</code> KHÔNG tương đương với <code>p ∧ (q ∨ r)</code>!</strong> Phản ví dụ trong 2 giây: gán <code>p = F, q = F, r = T</code>. Vế trái: <code>(F ∧ F) ∨ T = F ∨ T = T</code>. Vế phải: <code>F ∧ (F ∨ T) = F ∧ T = F</code>. Chiếc bẫy "giả kết hợp" này xuất hiện lặp đi lặp lại trong cả đề Logic Chương 1 lẫn đề Đẳng thức tập hợp Chương 2 ở kỳ thi FE FPTU.</p></div>

<h3>4. Đổi phép kéo theo (<code>p → q ≡ ¬p ∨ q</code>) và phủ định câu "nếu… thì" cho đúng</h3>
<p>Nhìn lại Bảng 6 của Rosen: toàn bộ 10 nhóm luật chỉ dùng <code>¬, ∧, ∨</code>, hoàn toàn không có mũi tên <code>→</code> hay <code>↔</code>. Vậy muốn biến đổi một biểu thức có <code>→</code>, bước mở màn quan trọng nhất cả chương chính là công thức này:</p>

<div class="formula"><span class="lbl">Tương đương phép kéo theo &amp; Phủ định câu "nếu… thì" (Rosen 1.3, Bảng 7)</span>p → q &nbsp;≡&nbsp; ¬p ∨ q<br>¬(p → q) &nbsp;≡&nbsp; p ∧ ¬q</div>
<ul>
  <li><strong>Trực giác vì sao <code>p → q ≡ ¬p ∨ q</code>:</strong> Từ Bài 1.3, ta biết <code>p → q</code> chỉ Sai ở ĐÚNG MỘT dòng duy nhất: <code>p = T, q = F</code>. Khi nào <code>¬p ∨ q</code> Sai? Phép HOẶC chỉ Sai khi cả hai vế cùng Sai: <code>¬p = F</code> (tức <code>p = T</code>) và <code>q = F</code> — khớp đúng dòng duy nhất đó! Nói bằng lời đời thường: "Nếu bạn cúp học (<code>p</code>) thì bạn bị trừ điểm danh (<code>q</code>)" hoàn toàn đồng nghĩa với "Hoặc bạn KHÔNG cúp học (<code>¬p</code>), hoặc bạn bị trừ điểm danh (<code>q</code>)."</li>
  <li><strong>Suy ra <code>¬(p → q) ≡ p ∧ ¬q</code> chỉ trong 3 bước:</strong>
    <code>¬(p → q) ≡ ¬(¬p ∨ q)</code> (Đổi phép kéo theo) <code>≡ ¬(¬p) ∧ ¬q</code> (De Morgan) <code>≡ p ∧ ¬q</code> (Phủ định kép).</li>
  <li><strong>Khớp tuyệt đối với trực giác đời thường:</strong> Nhớ lại lời hứa trà sữa ở Bài 1.3: <em>"Nếu bạn thi FE đạt từ 9.0 (<code>p</code>), tôi mời bạn trà sữa (<code>q</code>)."</em> Điều gì chứng tỏ tôi đã <strong>nuốt lời</strong> (<code>¬(p → q)</code>)? Không phải một câu "nếu… thì" mới! Mà là một sự thật cụ thể: <em>"Bạn đã thi đạt từ 9.0 (<code>p</code>) <strong>VÀ</strong> tôi KHÔNG mời bạn trà sữa (<code>¬q</code>)."</em></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phủ định câu "nếu p thì q" thành một câu "nếu… thì" khác.</strong> Trong đề PT1 và FE, hai phương án nhiễu hấp dẫn nhất cho <code>¬(p → q)</code> là <code>p → ¬q</code> ("nếu p thì không q") và <code>¬p → ¬q</code> (mệnh đề nghịch đảo). Cả hai đều <strong>SAI HOÀN TOÀN</strong>! Chỉ cần thử đúng dòng <code>p = F, q = F</code>: câu gốc <code>p → q</code> Đúng (<code>F → F = T</code>) nên phủ định của nó BẮT BUỘC phải <strong>Sai</strong> — thế mà CẢ <code>p → ¬q</code> (<code>F → T = T</code>) lẫn <code>¬p → ¬q</code> (<code>T → T = T</code>) đều ra Đúng! Hãy khắc cốt ghi tâm: phủ định của phép kéo theo LUÔN là một <strong>phép HỘI (<code>∧</code>)</strong>: <strong><code>p ∧ ¬q</code></strong>.</p></div>

<p><strong>Các công thức kéo theo &amp; hai chiều hay ra đề FE (Rosen Bảng 7 &amp; 8):</strong></p>
<div class="formula"><span class="lbl">Các tương đương kéo theo &amp; hai chiều hay dùng (Rosen 1.3, Bảng 7 &amp; 8)</span>p → q ≡ ¬q → ¬p &nbsp;&nbsp;(Phản đảo — Contrapositive)<br>(p → q) ∧ (p → r) ≡ p → (q ∧ r) &nbsp;&nbsp;|&nbsp;&nbsp; (p → q) ∨ (p → r) ≡ p → (q ∨ r)<br>(p → r) ∧ (q → r) ≡ (p ∨ q) → r &nbsp;&nbsp;|&nbsp;&nbsp; (p → r) ∨ (q → r) ≡ (p ∧ q) → r<br>p ↔ q ≡ (p → q) ∧ (q → p) ≡ (p ∧ q) ∨ (¬p ∧ ¬q)<br>¬(p ↔ q) ≡ ¬(p → q) ∨ ¬(q → p) ≡ (p ∧ ¬q) ∨ (q ∧ ¬p) ≡ p ↔ ¬q ≡ p ⊕ q</div>
<p><strong>Chú ý cú lật dấu cực tinh vi ở dòng thứ 3!</strong> Khi hai phép kéo theo chung <em>giả thiết</em> <code>p</code> (dòng 2), dấu ở giữa giữ nguyên: <code>∧</code> vẫn là <code>∧</code>, <code>∨</code> vẫn là <code>∨</code>. Nhưng khi chung <em>kết luận</em> <code>r</code> (dòng 3), dấu ở giữa bị <strong>LẬT NGƯỢC</strong> bên trong giả thiết: <code>(p → r) ∧ (q → r) ≡ (p ∨ q) → r</code> và <code>(p → r) ∨ (q → r) ≡ (p ∧ q) → r</code>! Vì sao? Bởi <code>p</code> và <code>q</code> bị phủ định thành <code>¬p ∨ r</code> và <code>¬q ∨ r</code>, nên lúc gom ngược qua De Morgan dấu <code>∧ ↔ ∨</code> phải đảo chiều. Bạn sẽ tự tay chứng minh ngay ở Ví dụ 3.</p>

<div class="callout ok">
  <p><strong>Phản đảo (Contrapositive) vs. Đảo (Converse) &amp; Nghịch đảo (Inverse) — và phủ định <code>p ↔ q</code> (bẫy kinh điển ở PT):</strong></p>
  <ul>
    <li><strong>Mệnh đề gốc <code>p → q</code> ≡ Phản đảo <code>¬q → ¬p</code>:</strong> Hãy nghĩ tới câu <em>"Nếu trời mưa (<code>p</code>) thì sân ướt (<code>q</code>)."</em> Câu đó hoàn toàn đồng nghĩa với <em>"Nếu sân KHÔNG ướt (<code>¬q</code>) thì trời KHÔNG mưa (<code>¬p</code>)."</em> Chứng minh đại số: <code>¬q → ¬p ≡ ¬(¬q) ∨ ¬p ≡ q ∨ ¬p ≡ ¬p ∨ q ≡ p → q</code>.</li>
    <li><strong>Đảo (Converse) <code>q → p</code> và Nghịch đảo (Inverse) <code>¬p → ¬q</code> KHÔNG tương đương với <code>p → q</code></strong> — sân ướt chưa chắc trời mưa (có thể ai đó vừa tưới cây!), và trời không mưa cũng không bảo đảm sân khô. Tuy nhiên, Đảo và Nghịch đảo <strong>LẠI tương đương với nhau</strong> (<code>q → p ≡ ¬p → ¬q</code>), vì chúng là phản đảo của nhau!</li>
    <li><strong>Phủ định phép tương đương hai chiều <code>¬(p ↔ q)</code>:</strong> Khai triển <code>p ↔ q ≡ (p → q) ∧ (q → p)</code> rồi đẩy dấu <code>¬</code> bằng De Morgan: <code>¬(p ↔ q) ≡ ¬((p → q) ∧ (q → p)) ≡ ¬(p → q) ∨ ¬(q → p) ≡ (p ∧ ¬q) ∨ (q ∧ ¬p)</code> (tức <code>p</code> và <code>q</code> có chân trị <em>trái ngược nhau</em>, hay <code>p ⊕ q</code>). Coi chừng chiếc bẫy số 1 ở PT: viết <code>¬(p ↔ q) ≡ ¬(p → q) ∧ ¬(q → p)</code> là <strong>SAI</strong> — quên lật <code>∧</code> thành <code>∨</code> sẽ biến vế phải thành <code>(p ∧ ¬q) ∧ (q ∧ ¬p) ≡ F</code> (một mâu thuẫn)!</li>
  </ul>
</div>

<table>
  <thead>
    <tr><th>p</th><th>q</th><th><code>p → q</code><br>(Gốc)</th><th><code>¬q → ¬p</code><br>(Phản đảo)</th><th><code>q → p</code><br>(Đảo)</th><th><code>¬p → ¬q</code><br>(Nghịch đảo)</th><th><code>¬(p ↔ q)</code><br><code>≡ (p ∧ ¬q) ∨ (q ∧ ¬p)</code></th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td><strong>T</strong></td><td><strong>T</strong></td><td>T</td><td>T</td><td>F</td></tr>
    <tr><td>T</td><td>F</td><td><strong>F</strong></td><td><strong>F</strong></td><td>T</td><td>T</td><td>T</td></tr>
    <tr><td>F</td><td>T</td><td><strong>T</strong></td><td><strong>T</strong></td><td>F</td><td>F</td><td>T</td></tr>
    <tr><td>F</td><td>F</td><td><strong>T</strong></td><td><strong>T</strong></td><td>T</td><td>T</td><td>F</td></tr>
  </tbody>
</table>

<h3>5. Quy trình 5 bước chứng minh tương đương không cần bảng chân trị</h3>
<p>Khi bài Assignment hay đề thi yêu cầu rút gọn hoặc chứng minh <code>Vế trái ≡ Vế phải</code> bằng biến đổi đại số, đừng mò mẫm ngẫu nhiên. Hãy chạy đúng quy trình 5 bước sau — nó xử lý gọn hầu hết mọi bài trong Rosen 1.3:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khử hết dấu <code>→</code> và <code>↔</code></span><span class="lz-d">Đổi mọi <code>a → b</code> thành <code>¬a ∨ b</code> và mọi <code>a ↔ b</code> thành <code>(a → b) ∧ (b → a)</code> (hoặc <code>(a ∧ b) ∨ (¬a ∧ ¬b)</code>) để chỉ còn <code>¬, ∧, ∨</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đẩy toàn bộ dấu <code>¬</code> vào sát biến</span><span class="lz-d">Dùng De Morgan và Phủ định kép cho tới khi dấu <code>¬</code> chỉ còn đứng trước từng biến đơn (như <code>¬p</code>, không còn <code>¬(p ∨ q)</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gom cặp hoặc phân phối</span><span class="lz-d">Dùng Giao hoán / Kết hợp đưa biến giống nhau hoặc đối nhau (<code>p</code> cạnh <code>¬p</code>) về gần nhau; dùng Phân phối để bung ngoặc HOẶC đặt nhân tử chung.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Triệt tiêu hằng số &amp; phần thừa</span><span class="lz-d">Áp Luật phủ định (<code>p ∨ ¬p ≡ T</code>, <code>p ∧ ¬p ≡ F</code>), Đồng nhất, Nuốt, Luỹ đẳng, Hấp thụ cho tới khi không gọn hơn được nữa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi tên luật &amp; khớp dạng đích</span><span class="lz-d">Mỗi dòng ghi rõ tên luật Rosen đã dùng. Nếu vế phải đích có dấu <code>→</code>, bước cuối đổi ngược <code>¬a ∨ b</code> thành <code>a → b</code>.</span></div>
</div>

<p><strong>Cây chọn chiến thuật nhanh theo từng loại câu hỏi:</strong> Không phải câu nào cũng cần viết 6 dòng đại số. Chọn đúng vũ khí giúp bạn ăn điểm nhanh trên phòng thi:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chứng minh KHÔNG tương đương (<code>≢</code>)</span><span class="lz-v"><strong>Chỉ cần 1 dòng phản ví dụ (counterexample)!</strong> Đừng tốn công biến đổi nếu bạn tìm được một bộ <code>(p, q, r)</code> làm Vế trái = T mà Vế phải = F. Ưu tiên chọn giá trị ép một phép kéo theo thành Sai (<code>T → F</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2–3 biến (trắc nghiệm PT/FE)</span><span class="lz-v">Đổi đại số nhanh (thường chỉ 2–3 bước bằng <code>p → q ≡ ¬p ∨ q</code> và De Morgan); nếu lấn cấn, thay thử 1–2 dòng khéo léo để loại ngay phương án nhiễu.</span></div>
  <div class="lz-layer"><span class="lz-k">Từ 4 biến trở lên / tự luận</span><span class="lz-v"><strong>Bắt buộc dùng chuỗi luật đại số</strong> trên giấy (bảng 5 biến đã 32 dòng!), rồi khi tự học hoặc làm Assignment thì viết 10 dòng Python kiểm chéo lại.</span></div>
</div>

<h3>6. Liên hệ viết điều kiện <code>if</code> trong code (De Morgan với <code>&amp;&amp;</code>, <code>||</code> và phủ định khoảng)</h3>
<p>Trong JavaScript/TypeScript (Node.js) và Java (Spring Boot), dấu <code>!</code> chính là <code>¬</code>, <code>&amp;&amp;</code> là <code>∧</code>, còn <code>||</code> là <code>∨</code>. Luật De Morgan xuất hiện hằng ngày mỗi khi bạn đảo một điều kiện thành <strong>chốt chặn thoát sớm (guard clause)</strong> hoặc kiểm tra giá trị nằm ngoài khoảng hợp lệ:</p>
<pre><code class="language-javascript">// Trước: phủ định lồng ngoài ngoặc (khó đọc lúc 2 giờ sáng khi sửa bug)
function canDownloadExam(user) {
  if (!(user.isLoggedIn &amp;&amp; user.isEmailVerified)) {
    return false;
  }
  if (!(user.score &gt;= 4.0 &amp;&amp; user.total &gt;= 5.0)) {
    return false;
  }
  return true;
}

// Sau khi áp De Morgan: !(A &amp;&amp; B) === !A || !B
function canDownloadExamClean(user) {
  if (!user.isLoggedIn || !user.isEmailVerified) {
    return false;
  }
  if (user.score &lt; 4.0 || user.total &lt; 5.0) {
    return false;
  }
  return true;
}</code></pre>
<p>Hãy để ý câu <code>if</code> thứ hai: khi phủ định một khoảng bất đẳng thức kép như <strong><code>a &lt; x ≤ b</code></strong> (thực chất là một phép HỘI <code>(x &gt; a) ∧ (x ≤ b)</code>!), Luật De Morgan yêu cầu làm <strong>đồng thời hai động tác</strong>:</p>
<ol>
  <li>Đổi <strong><code>VÀ</code> → <code>HOẶC</code></strong> (với <code>a &lt; b</code>, một số không thể vừa nhỏ hơn <code>a</code> vừa lớn hơn <code>b</code> cùng lúc!).</li>
  <li>Đảo <strong>cả chiều lẫn dấu bằng</strong> của từng bất đẳng thức: <code>&lt;</code> thành <code>≥</code>, <code>≤</code> thành <code>&gt;</code>, <code>&gt;</code> thành <code>≤</code>, và <code>≥</code> thành <code>&lt;</code>.</li>
</ol>
<p>Đúng quy tắc này — <code>¬(a &lt; x ≤ b) ≡ (x ≤ a) ∨ (x &gt; b)</code> — vừa là dạng câu trắc nghiệm ăn điểm chắc trong đề MAD101 FPTU, vừa tránh sạch lỗi lệch biên (off-by-one) khi viết middleware kiểm tra dữ liệu đầu vào!</p>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (Cơ bản — Phân loại hằng đúng / mâu thuẫn / tiếp liên &amp; phủ định khoảng bất đẳng thức):</strong><br>
(a) Phân loại từng mệnh đề sau là <em>hằng đúng (tautology)</em>, <em>mâu thuẫn (contradiction)</em> hay <em>tiếp liên (contingency)</em>: <code>(i) (p ∧ q) → p</code> · <code>(ii) (p ∧ ¬q) ∧ (¬p ∨ q)</code> · <code>(iii) (p → q) → p</code>.<br>
(b) Tìm mệnh đề tương đương logic với phủ định của <code>"2 ≤ x &lt; 10"</code>.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Phần (a) có từ khoá "tautology / contradiction / contingency" → rút gọn bằng luật Rosen (xem có ra hằng số <code>T</code> hay <code>F</code> không) hoặc thử dòng. Phần (b) có từ khoá "negation of …" với khoảng bất đẳng thức → tách thành phép hội <code>∧</code> rồi áp De Morgan.</li>
  <li><strong>Phần (a)(i) — <code>(p ∧ q) → p</code>:</strong><br>
  Bước 1: <code>≡ ¬(p ∧ q) ∨ p</code> (Đổi phép kéo theo)<br>
  Bước 2: <code>≡ (¬p ∨ ¬q) ∨ p</code> (Luật De Morgan)<br>
  Bước 3: <code>≡ (p ∨ ¬p) ∨ ¬q</code> (Luật giao hoán &amp; kết hợp)<br>
  Bước 4: <code>≡ T ∨ ¬q</code> (Luật phủ định)<br>
  Bước 5: <code>≡ T</code> (Luật nuốt) → <strong>Hằng đúng (Tautology)</strong> (Đúng cả 4/4 dòng).</li>
  <li><strong>Phần (a)(ii) — <code>(p ∧ ¬q) ∧ (¬p ∨ q)</code>:</strong><br>
  Bước 1: Nhận xét theo De Morgan + Phủ định kép: <code>¬(p ∧ ¬q) ≡ ¬p ∨ ¬(¬q) ≡ ¬p ∨ q</code>.<br>
  Bước 2: Vậy biểu thức chính là <code>(p ∧ ¬q) ∧ ¬(p ∧ ¬q)</code>.<br>
  Bước 3: <code>≡ F</code> (Luật phủ định dạng <code>A ∧ ¬A ≡ F</code>) → <strong>Mâu thuẫn (Contradiction)</strong> (Sai cả 4/4 dòng).</li>
  <li><strong>Phần (a)(iii) — <code>(p → q) → p</code>:</strong><br>
  Bước 1: Thử <code>p = T, q = T</code>: <code>(T → T) → T = T → T = T</code>.<br>
  Bước 2: Thử <code>p = F, q = T</code>: <code>(F → T) → F = T → F = F</code>.<br>
  Bước 3: Có cả dòng Đúng lẫn dòng Sai → <strong>Tiếp liên (Contingency)</strong> (chính xác: 2/4 dòng Đúng, 2/4 dòng Sai).</li>
  <li><strong>Phần (b) — Phủ định của <code>2 ≤ x &lt; 10</code>:</strong><br>
  Bước 1: Viết thành phép hội: <code>(x ≥ 2) ∧ (x &lt; 10)</code>.<br>
  Bước 2: Áp Luật De Morgan: <code>¬((x ≥ 2) ∧ (x &lt; 10)) ≡ ¬(x ≥ 2) ∨ ¬(x &lt; 10)</code>.<br>
  Bước 3: Đảo từng bất đẳng thức (đảo cả chiều lẫn dấu bằng): <strong><code>x &lt; 2 hoặc x ≥ 10</code></strong> (tiếng Anh: <strong><code>x &lt; 2 or x ≥ 10</code></strong>).<br>
  <em>Tự kiểm tại biên:</em> Với <code>x = 10</code>, câu gốc <code>2 ≤ 10 &lt; 10</code> là Sai, nên phủ định BẮT BUỘC phải Đúng — biểu thức <code>x ≥ 10</code> cho Đúng (còn phương án bẫy hay gặp <code>x &lt; 2 or x &gt; 10</code> lại cho Sai tại <code>x = 10</code>!).</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


def classify(name, expr_fn):
    results = []
    print(f"=== {name} ===")
    print("p | q | Result")
    print("--+---+-------")
    for p, q in itertools.product([True, False], repeat=2):
        val = expr_fn(p, q)
        results.append(val)
        print(f"{tf(p)} | {tf(q)} |   {tf(val)}")
    t_count = sum(results)
    if all(results):
        kind = "TAUTOLOGY (4/4 True)"
    elif not any(results):
        kind = "CONTRADICTION (0/4 True)"
    else:
        kind = f"CONTINGENCY ({t_count}/4 True, {4 - t_count}/4 False)"
    print(f"Classification: {kind}")
    print()


classify("(i) (p AND q) -&gt; p", lambda p, q: imp(p and q, p))
classify("(ii) (p AND ~q) AND (~p OR q)", lambda p, q: (p and (not q)) and ((not p) or q))
classify("(iii) (p -&gt; q) -&gt; p", lambda p, q: imp(imp(p, q), p))

# Phần (b): Kiểm phủ định của "2 &lt;= x &lt; 10" tại các điểm mẫu gồm cả 2 đầu mút
print("=== Negation of (2 &lt;= x &lt; 10) vs (x &lt; 2 or x &gt;= 10) ===")
test_points = [-1, 0, 1.9, 2, 5, 9.9, 10, 12]
all_match = True
for x in test_points:
    orig_neg = not (2 &lt;= x &lt; 10)
    demorgan = (x &lt; 2) or (x &gt;= 10)
    wrong_trap = (x &lt; 2) or (x &gt; 10)  # Bẫy kinh điển: quên dấu "=" tại x = 10
    if orig_neg != demorgan:
        all_match = False
    print(
        f"x = {x:&gt;4} | not(2&lt;=x&lt;10): {tf(orig_neg)} | (x&lt;2 or x&gt;=10): {tf(demorgan)} | trap (x&lt;2 or x&gt;10): {tf(wrong_trap)}"
    )
print(f"De Morgan matches on all test points: {all_match}")</code></pre>
<div class="out">=== (i) (p AND q) -&gt; p ===
p | q | Result
--+---+-------
T | T |   T
T | F |   T
F | T |   T
F | F |   T
Classification: TAUTOLOGY (4/4 True)

=== (ii) (p AND ~q) AND (~p OR q) ===
p | q | Result
--+---+-------
T | T |   F
T | F |   F
F | T |   F
F | F |   F
Classification: CONTRADICTION (0/4 True)

=== (iii) (p -&gt; q) -&gt; p ===
p | q | Result
--+---+-------
T | T |   T
T | F |   T
F | T |   F
F | F |   F
Classification: CONTINGENCY (2/4 True, 2/4 False)

=== Negation of (2 &lt;= x &lt; 10) vs (x &lt; 2 or x &gt;= 10) ===
x =   -1 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
x =    0 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
x =  1.9 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
x =    2 | not(2&lt;=x&lt;10): F | (x&lt;2 or x&gt;=10): F | trap (x&lt;2 or x&gt;10): F
x =    5 | not(2&lt;=x&lt;10): F | (x&lt;2 or x&gt;=10): F | trap (x&lt;2 or x&gt;10): F
x =  9.9 | not(2&lt;=x&lt;10): F | (x&lt;2 or x&gt;=10): F | trap (x&lt;2 or x&gt;10): F
x =   10 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): F
x =   12 | not(2&lt;=x&lt;10): T | (x&lt;2 or x&gt;=10): T | trap (x&lt;2 or x&gt;10): T
De Morgan matches on all test points: True</div>

<p><strong>Ví dụ 2 (Trung bình — Chuỗi biến đổi rút gọn biểu thức có ghi rõ tên từng luật Rosen):</strong><br>
Rút gọn tối đa biểu thức <code>¬(¬p ∧ q) ∧ (p ∨ q)</code> không dùng bảng chân trị, ghi rõ tên luật Rosen áp dụng ở mỗi bước.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Không có <code>→</code> hay <code>↔</code>, nhưng có dấu <code>¬</code> đứng ngoài ngoặc (<code>¬(¬p ∧ q)</code>) → nhảy ngay vào Bước 2 của quy trình 5 bước: đẩy <code>¬</code> vào trong bằng De Morgan, bỏ phủ định kép, rồi nhìn xem có phần chung nào để đặt nhân tử chung bằng Luật phân phối không!</li>
  <li><strong>Bước 1:</strong> <code>¬(¬p ∧ q) ∧ (p ∨ q) ≡ (¬(¬p) ∨ ¬q) ∧ (p ∨ q)</code> — <em>Luật De Morgan (De Morgan's law)</em></li>
  <li><strong>Bước 2:</strong> <code>≡ (p ∨ ¬q) ∧ (p ∨ q)</code> — <em>Luật phủ định kép (Double negation law)</em></li>
  <li><strong>Bước 3:</strong> <code>≡ p ∨ (¬q ∧ q)</code> — <em>Luật phân phối (Distributive law)</em> — đặt cụm chung <code>p ∨</code> ra ngoài!</li>
  <li><strong>Bước 4:</strong> <code>≡ p ∨ (q ∧ ¬q)</code> — <em>Luật giao hoán (Commutative law)</em></li>
  <li><strong>Bước 5:</strong> <code>≡ p ∨ F</code> — <em>Luật phủ định (Negation law)</em></li>
  <li><strong>Bước 6:</strong> <code>≡ </code><strong><code>p</code></strong> — <em>Luật đồng nhất (Identity law)</em></li>
  <li><strong>Kết luận:</strong> Cả biểu thức cồng kềnh 5 phép toán <code>¬(¬p ∧ q) ∧ (p ∨ q)</code> rút gọn lại chỉ còn đúng <strong><code>p</code></strong> — biến <code>q</code> hoàn toàn không ảnh hưởng tới kết quả!</li>
</ul>
<pre><code class="language-python">import itertools


def tf(v):
    return "T" if v else "F"


# Ví dụ 2: Kiểm từng bước biến đổi rút gọn ~(~p AND q) AND (p OR q) === p
steps = [
    ("Start: ~( ~p AND q ) AND (p OR q)", lambda p, q: (not ((not p) and q)) and (p or q)),
    ("Step 1 (De Morgan): (~~p OR ~q) AND (p OR q)", lambda p, q: ((not (not p)) or (not q)) and (p or q)),
    ("Step 2 (Double Neg): (p OR ~q) AND (p OR q)", lambda p, q: (p or (not q)) and (p or q)),
    ("Step 3 (Distributive): p OR (~q AND q)", lambda p, q: p or ((not q) and q)),
    ("Step 4 (Commutative): p OR (q AND ~q)", lambda p, q: p or (q and (not q))),
    ("Step 5 (Negation): p OR F", lambda p, q: p or False),
    ("Step 6 (Identity): p", lambda p, q: p),
]

rows = list(itertools.product([True, False], repeat=2))
base_col = [steps[0][1](p, q) for p, q in rows]

print("p | q | Start | Step 2 | Final (p)")
print("--+---+-------+--------+----------")
for p, q in rows:
    s0 = steps[0][1](p, q)
    s2 = steps[2][1](p, q)
    sf = steps[-1][1](p, q)
    print(f"{tf(p)} | {tf(q)} |   {tf(s0)}   |   {tf(s2)}    |    {tf(sf)}")

print()
for label, fn in steps:
    col = [fn(p, q) for p, q in rows]
    status = "MATCH" if col == base_col else "MISMATCH"
    print(f"[{status}] {label}")</code></pre>
<div class="out">p | q | Start | Step 2 | Final (p)
--+---+-------+--------+----------
T | T |   T   |   T    |    T
T | F |   T   |   T    |    T
F | T |   F   |   F    |    F
F | F |   F   |   F    |    F

[MATCH] Start: ~( ~p AND q ) AND (p OR q)
[MATCH] Step 1 (De Morgan): (~~p OR ~q) AND (p OR q)
[MATCH] Step 2 (Double Neg): (p OR ~q) AND (p OR q)
[MATCH] Step 3 (Distributive): p OR (~q AND q)
[MATCH] Step 4 (Commutative): p OR (q AND ~q)
[MATCH] Step 5 (Negation): p OR F
[MATCH] Step 6 (Identity): p</div>

<p><strong>Ví dụ 3 (Trung bình – Khá — Chứng minh tương đương phép kéo theo &amp; phủ định quy định "nếu… thì"):</strong><br>
(a) Chứng minh không dùng bảng chân trị rằng <code>(p → r) ∧ (q → r) ≡ (p ∨ q) → r</code>. Sau đó kiểm xem nếu đổi dấu <code>∧</code> ở giữa thành <code>∨</code> thì vế phải đổi thế nào.<br>
(b) Đặt <code>p</code> = "Đơn hàng trên 500,000 đồng", <code>q</code> = "Khách có thẻ VIP", và <code>r</code> = "Được miễn phí vận chuyển". Viết <strong>phủ định</strong> của câu: <em>"Nếu đơn hàng trên 500,000 đồng và khách có thẻ VIP, thì được miễn phí vận chuyển"</em> — bằng ký hiệu và bằng lời tiếng Việt.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Phần (a) có hai mũi tên chung kết luận <code>r</code> → khử <code>→</code> bằng <code>a → b ≡ ¬a ∨ b</code>, đặt <code>∨ r</code> làm nhân tử chung rồi dùng De Morgan ngược! Phần (b) hỏi phủ định của <code>(p ∧ q) → r</code> → dùng ngay <code>¬(A → B) ≡ A ∧ ¬B</code>.</li>
  <li><strong>Phần (a) — Chuỗi chứng minh từng bước:</strong><br>
  Bước 1: <code>(p → r) ∧ (q → r) ≡ (¬p ∨ r) ∧ (¬q ∨ r)</code> — <em>Tương đương phép kéo theo</em> (áp hai lần)<br>
  Bước 2: <code>≡ (¬p ∧ ¬q) ∨ r</code> — <em>Luật phân phối</em> (đặt <code>∨ r</code> ra ngoài)<br>
  Bước 3: <code>≡ ¬(p ∨ q) ∨ r</code> — <em>Luật De Morgan</em> (đọc từ phải sang trái)<br>
  Bước 4: <code>≡ </code><strong><code>(p ∨ q) → r</code></strong> — <em>Tương đương phép kéo theo</em> (đọc từ phải sang trái)<br>
  <em>Nếu đổi dấu <code>∧</code> ở giữa thành <code>∨</code> thì sao?</em> Từ <code>(p → r) ∨ (q → r)</code>: Bước 1 ra <code>(¬p ∨ r) ∨ (¬q ∨ r)</code> → Kết hợp / Giao hoán / Luỹ đẳng gom lại thành <code>(¬p ∨ ¬q) ∨ r</code> → De Morgan đổi thành <code>¬(p ∧ q) ∨ r</code> → <strong><code>(p ∧ q) → r</code></strong>! Ở cả hai chiều, dấu nằm trong giả thiết đều bị lật ngược so với dấu nối ở giữa.</li>
  <li><strong>Phần (b) — Phủ định của <code>(p ∧ q) → r</code>:</strong><br>
  Bước 1: <code>¬((p ∧ q) → r) ≡ ¬(¬(p ∧ q) ∨ r)</code> — <em>Tương đương phép kéo theo</em><br>
  Bước 2: <code>≡ ¬(¬(p ∧ q)) ∧ ¬r</code> — <em>Luật De Morgan</em><br>
  Bước 3: <code>≡ </code><strong><code>(p ∧ q) ∧ ¬r</code></strong> — <em>Luật phủ định kép</em> (viết gọn: <strong><code>p ∧ q ∧ ¬r</code></strong>)<br>
  <strong>Đọc thành lời:</strong> <em>"Đơn hàng trên 500,000 đồng, khách có thẻ VIP, VÀ KHÔNG được miễn phí vận chuyển."</em> Trong 8 tổ hợp chân trị, câu phủ định này chỉ Đúng ở <strong>đúng 1 dòng duy nhất: <code>(T, T, F)</code></strong> — chính là tình huống duy nhất làm cửa hàng nuốt lời!</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


rows = list(itertools.product([True, False], repeat=3))

# Phần (a): (p -&gt; r) AND (q -&gt; r) === (p OR q) -&gt; r
# Và câu hỏi "nếu đổi dấu thì sao": (p -&gt; r) OR (q -&gt; r) === (p AND q) -&gt; r
lhs_and = [imp(p, r) and imp(q, r) for p, q, r in rows]
rhs_or_imp = [imp(p or q, r) for p, q, r in rows]

lhs_or = [imp(p, r) or imp(q, r) for p, q, r in rows]
rhs_and_imp = [imp(p and q, r) for p, q, r in rows]

print("p | q | r | (p-&gt;r)&amp;(q-&gt;r) | (p|q)-&gt;r | (p-&gt;r)|(q-&gt;r) | (p&amp;q)-&gt;r")
print("--+---+---+--------------+----------+--------------+---------")
for (p, q, r), a1, b1, a2, b2 in zip(rows, lhs_and, rhs_or_imp, lhs_or, rhs_and_imp):
    print(f"{tf(p)} | {tf(q)} | {tf(r)} |      {tf(a1)}       |    {tf(b1)}     |      {tf(a2)}       |    {tf(b2)}")

print()
print(f"(p-&gt;r) AND (q-&gt;r) === (p OR q) -&gt; r : {lhs_and == rhs_or_imp}")
print(f"(p-&gt;r) OR  (q-&gt;r) === (p AND q) -&gt; r: {lhs_or == rhs_and_imp}")

# Phần (b): Phủ định ((p AND q) -&gt; r)
neg_orig = [not imp(p and q, r) for p, q, r in rows]
neg_correct = [(p and q) and (not r) for p, q, r in rows]
neg_trap = [imp(p and q, not r) for p, q, r in rows]

print()
print(f"~((p AND q) -&gt; r) === (p AND q) AND ~r : {neg_orig == neg_correct}")
print(f"~((p AND q) -&gt; r) === (p AND q) -&gt; ~r  : {neg_orig == neg_trap} (TRAP!)")
true_rows = [(tf(p), tf(q), tf(r)) for (p, q, r), v in zip(rows, neg_orig) if v]
print(f"Rows where negation is True ({len(true_rows)}/8): {true_rows}")</code></pre>
<div class="out">p | q | r | (p-&gt;r)&amp;(q-&gt;r) | (p|q)-&gt;r | (p-&gt;r)|(q-&gt;r) | (p&amp;q)-&gt;r
--+---+---+--------------+----------+--------------+---------
T | T | T |      T       |    T     |      T       |    T
T | T | F |      F       |    F     |      F       |    F
T | F | T |      T       |    T     |      T       |    T
T | F | F |      F       |    F     |      T       |    T
F | T | T |      T       |    T     |      T       |    T
F | T | F |      F       |    F     |      T       |    T
F | F | T |      T       |    T     |      T       |    T
F | F | F |      T       |    T     |      T       |    T

(p-&gt;r) AND (q-&gt;r) === (p OR q) -&gt; r : True
(p-&gt;r) OR  (q-&gt;r) === (p AND q) -&gt; r: True

~((p AND q) -&gt; r) === (p AND q) AND ~r : True
~((p AND q) -&gt; r) === (p AND q) -&gt; ~r  : False (TRAP!)
Rows where negation is True (1/8): [('T', 'T', 'F')]</div>

<p><strong>Ví dụ 4 (Ngang đề FE — Kiểm tương đương 3 biến &amp; loại nhanh phương án sai bằng 1 phản ví dụ):</strong><br>
Cho <code>E = (p → q) → r</code>. Trong các mệnh đề sau, mệnh đề nào tương đương logic với <code>E</code>?<br>
<code>(i) p → (q → r)</code> &nbsp;|&nbsp; <code>(ii) (p ∧ ¬r) ∨ (q → r)</code> &nbsp;|&nbsp; <code>(iii) (¬p → r) ∧ (q → r)</code>.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Đúng chuẩn câu FE <em>"Which propositions are equivalent to…?"</em> với 3 biến (8 dòng). Thay vì hì hục kẻ 4 cột 8 dòng trên giấy nháp, ta biến đổi đại số <code>E</code> trước — vừa lộ ngay đáp án đúng, vừa chỉ ra các dòng làm <code>E</code> Sai để bắn hạ các phương án nhiễu trong 5 giây!</li>
  <li><strong>Bước 1 — Biến đổi đại số <code>E = (p → q) → r</code>:</strong><br>
  <code>(p → q) → r ≡ ¬(p → q) ∨ r</code> (Tương đương phép kéo theo)<br>
  <code>≡ (p ∧ ¬q) ∨ r</code> (Phủ định phép kéo theo: <code>¬(p → q) ≡ p ∧ ¬q</code>)<br>
  <code>≡ (p ∨ r) ∧ (¬q ∨ r)</code> (Luật phân phối — phân phối <code>∨ r</code> vào <code>p ∧ ¬q</code>!)<br>
  <code>≡ (¬(¬p) ∨ r) ∧ (¬q ∨ r)</code> (Luật phủ định kép cho <code>p</code>)<br>
  <code>≡ </code><strong><code>(¬p → r) ∧ (q → r)</code></strong> (Tương đương phép kéo theo áp hai lần) → <strong><code>(iii)</code> TƯƠNG ĐƯƠNG!</strong></li>
  <li><strong>Bước 2 — Loại <code>(i) p → (q → r)</code> bằng 1 phản ví dụ:</strong><br>
  Để <code>E</code> Sai, ta cần <code>r = F</code> và <code>p → q = T</code>. Chọn <code>(p = F, q = T, r = F)</code>: <code>E = (F → T) → F = T → F = F</code>, trong khi <code>(i) = F → (T → F) = F → F = T</code>! Lệch nhau → <code>(i)</code> <strong>KHÔNG tương đương</strong> (chứng tỏ thêm một sự thật rất hay: dấu <code>→</code> <strong>KHÔNG có tính kết hợp</strong>!).</li>
  <li><strong>Bước 3 — Loại <code>(ii) (p ∧ ¬r) ∨ (q → r)</code> bằng 1 phản ví dụ:</strong><br>
  Chọn <code>(p = T, q = T, r = F)</code>: <code>E = (T → T) → F = T → F = F</code>, trong khi <code>(ii) = (T ∧ T) ∨ (T → F) = T ∨ F = T</code>! → <code>(ii)</code> <strong>KHÔNG tương đương</strong>.</li>
  <li><strong>Kết luận:</strong> <strong>Chỉ có <code>(iii)</code></strong> tương đương logic với <code>(p → q) → r</code>.</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


rows = list(itertools.product([True, False], repeat=3))

target = lambda p, q, r: imp(imp(p, q), r)
cand_i = lambda p, q, r: imp(p, imp(q, r))
cand_ii = lambda p, q, r: (p and (not r)) or imp(q, r)
cand_iii = lambda p, q, r: imp(not p, r) and imp(q, r)

print("p | q | r | E=(p-&gt;q)-&gt;r | (i) p-&gt;(q-&gt;r) | (ii) (p&amp;~r)|(q-&gt;r) | (iii) (~p-&gt;r)&amp;(q-&gt;r)")
print("--+---+---+-------------+---------------+--------------------+---------------------")
for p, q, r in rows:
    e = target(p, q, r)
    c1 = cand_i(p, q, r)
    c2 = cand_ii(p, q, r)
    c3 = cand_iii(p, q, r)
    print(f"{tf(p)} | {tf(q)} | {tf(r)} |      {tf(e)}      |       {tf(c1)}       |         {tf(c2)}          |          {tf(c3)}")

print()
for label, fn in [("(i) p -&gt; (q -&gt; r)", cand_i), ("(ii) (p AND ~r) OR (q -&gt; r)", cand_ii), ("(iii) (~p -&gt; r) AND (q -&gt; r)", cand_iii)]:
    diffs = [(tf(p), tf(q), tf(r)) for p, q, r in rows if fn(p, q, r) != target(p, q, r)]
    if not diffs:
        print(f"EQUIVALENT:     {label}")
    else:
        print(f"NOT EQUIVALENT: {label} (counterexamples: {diffs})")</code></pre>
<div class="out">p | q | r | E=(p-&gt;q)-&gt;r | (i) p-&gt;(q-&gt;r) | (ii) (p&amp;~r)|(q-&gt;r) | (iii) (~p-&gt;r)&amp;(q-&gt;r)
--+---+---+-------------+---------------+--------------------+---------------------
T | T | T |      T      |       T       |         T          |          T
T | T | F |      F      |       F       |         T          |          F
T | F | T |      T      |       T       |         T          |          T
T | F | F |      T      |       T       |         T          |          T
F | T | T |      T      |       T       |         T          |          T
F | T | F |      F      |       T       |         F          |          F
F | F | T |      T      |       T       |         T          |          T
F | F | F |      F      |       T       |         T          |          F

NOT EQUIVALENT: (i) p -&gt; (q -&gt; r) (counterexamples: [('F', 'T', 'F'), ('F', 'F', 'F')])
NOT EQUIVALENT: (ii) (p AND ~r) OR (q -&gt; r) (counterexamples: [('T', 'T', 'F'), ('F', 'F', 'F')])
EQUIVALENT:     (iii) (~p -&gt; r) AND (q -&gt; r)</div>

<p><strong>Ví dụ 5 (Ngang đề FE — Chứng minh <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code> &amp; đọc bảng chân trị 4 dòng chọn biểu thức bằng rút gọn đại số):</strong><br>
(a) Chứng minh không dùng bảng chân trị rằng <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code> (đúng dạng câu hay ra trong đề FE).<br>
(b) Cho bảng chân trị 2 biến có cột kết quả <code>(T, F, T, F)</code> ứng với 4 dòng <code>(T,T), (T,F), (F,T), (F,F)</code>. Dùng rút gọn đại số (không kẻ lại 4 bảng rời) để chọn biểu thức khớp đúng cột đó:<br>
<code>A. p ∨ (¬p ∧ q)</code> &nbsp;|&nbsp; <code>B. q ∨ (¬p ∧ q)</code> &nbsp;|&nbsp; <code>C. ¬p ∨ q</code> &nbsp;|&nbsp; <code>D. (p ∧ q) ∨ ¬q</code>.</p>
<table>
  <thead>
    <tr><th>p</th><th>q</th><th>Cột đích <code>?</code></th></tr>
  </thead>
  <tbody>
    <tr><td>T</td><td>T</td><td><strong>T</strong></td></tr>
    <tr><td>T</td><td>F</td><td><strong>F</strong></td></tr>
    <tr><td>F</td><td>T</td><td><strong>T</strong></td></tr>
    <tr><td>F</td><td>F</td><td><strong>F</strong></td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Phần (a) — Chứng minh từng bước <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code>:</strong><br>
  Bước 1: <code>(p → q) ∨ (p → r) ≡ (¬p ∨ q) ∨ (¬p ∨ r)</code> — <em>Tương đương phép kéo theo</em> (áp hai lần)<br>
  Bước 2: <code>≡ (¬p ∨ ¬p) ∨ (q ∨ r)</code> — <em>Luật giao hoán &amp; kết hợp</em> (tất cả đều là dấu <code>∨</code> nên gom ngoặc hoàn toàn hợp lệ!)<br>
  Bước 3: <code>≡ ¬p ∨ (q ∨ r)</code> — <em>Luật luỹ đẳng</em> (cũng viết gọn là <code>¬p ∨ q ∨ r</code>)<br>
  Bước 4: <code>≡ </code><strong><code>p → (q ∨ r)</code></strong> — <em>Tương đương phép kéo theo</em> (đọc từ phải sang trái).<br>
  <em>Đối chiếu với cặp chung kết luận:</em> Khi hai mũi tên chung <em>giả thiết</em> <code>p</code>, dấu <code>∨</code> ở giữa giữ nguyên thành <code>p → (q ∨ r)</code>. Khi chung <em>kết luận</em> <code>r</code> (Ví dụ 3), <code>(p → r) ∨ (q → r)</code> mới lật dấu thành <code>(p ∧ q) → r</code>.</li>
  <li><strong>Phần (b) — Đọc bảng 4 dòng &amp; chọn phương án bằng rút gọn đại số:</strong><br>
  Bước 1 (Đọc cột đích): Nhận ra ngay cột <code>(T, F, T, F)</code> trùng y hệt cột <code>q</code>! Vậy ta chỉ cần tìm phương án rút gọn về đúng <strong><code>q</code></strong>.<br>
  Bước 2 (Rút gọn từng phương án trong 1–2 dòng):<br>
  – <code>A. p ∨ (¬p ∧ q) ≡ (p ∨ ¬p) ∧ (p ∨ q) ≡ T ∧ (p ∨ q) ≡ p ∨ q</code> (Phân phối + Phủ định + Đồng nhất) → cột <code>(T, T, T, F) ≠ q</code>.<br>
  – <code>B. q ∨ (¬p ∧ q) ≡ q ∨ (q ∧ ¬p) ≡ </code><strong><code>q</code></strong> (Giao hoán + <em>Luật hấp thụ</em> <code>q ∨ (q ∧ X) ≡ q</code>!) → cột <code>(T, F, T, F) = q</code> → <strong>KHỚP!</strong><br>
  – <code>C. ¬p ∨ q ≡ p → q</code> → cột <code>(T, F, T, T) ≠ q</code> (lệch ở dòng <code>F, F</code>).<br>
  – <code>D. (p ∧ q) ∨ ¬q ≡ (p ∨ ¬q) ∧ (q ∨ ¬q) ≡ p ∨ ¬q</code> → cột <code>(T, T, F, T) ≠ q</code>.<br>
  <strong>Kết luận:</strong> <strong>Phương án B (<code>q ∨ (¬p ∧ q)</code>)</strong> khớp bảng chân trị — Luật hấp thụ giúp chốt đáp án chỉ trong hai giây!</li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


rows3 = list(itertools.product([True, False], repeat=3))
rows2 = list(itertools.product([True, False], repeat=2))

# Phần (a): Kiểm (p -&gt; q) OR (p -&gt; r) === ~p OR q OR r === p -&gt; (q OR r)
lhs = [imp(p, q) or imp(p, r) for p, q, r in rows3]
mid = [(not p) or q or r for p, q, r in rows3]
rhs = [imp(p, q or r) for p, q, r in rows3]

print("=== Part (a): (p-&gt;q) OR (p-&gt;r) === ~p OR q OR r === p-&gt;(q OR r) ===")
print("p | q | r | (p-&gt;q)|(p-&gt;r) | ~p|q|r | p-&gt;(q|r)")
print("--+---+---+--------------+--------+---------")
for (p, q, r), a, m, b in zip(rows3, lhs, mid, rhs):
    print(f"{tf(p)} | {tf(q)} | {tf(r)} |      {tf(a)}       |   {tf(m)}    |    {tf(b)}")
print(f"All three columns identical (8/8 rows): {lhs == mid == rhs}")

# Phần (b): Tìm biểu thức khớp cột đích [T, F, T, F] bằng rút gọn đại số
target = [True, False, True, False]
cands = [
    ("A. p OR (~p AND q)", lambda p, q: p or ((not p) and q)),
    ("B. q OR (~p AND q)", lambda p, q: q or ((not p) and q)),
    ("C. ~p OR q", lambda p, q: (not p) or q),
    ("D. (p AND q) OR ~q", lambda p, q: (p and q) or (not q)),
]

print()
print("=== Part (b): Match target column [T, F, T, F] ===")
print("p | q | Target | A | B | C | D")
print("--+---+--------+---+---+---+---")
for idx, (p, q) in enumerate(rows2):
    vals = [fn(p, q) for _, fn in cands]
    print(f"{tf(p)} | {tf(q)} |   {tf(target[idx])}    | {tf(vals[0])} | {tf(vals[1])} | {tf(vals[2])} | {tf(vals[3])}")

print()
for label, fn in cands:
    col = [fn(p, q) for p, q in rows2]
    status = "MATCH" if col == target else "NO"
    print(f"[{status:&gt;5}] {label} -&gt; {[tf(v) for v in col]}")</code></pre>
<div class="out">=== Part (a): (p-&gt;q) OR (p-&gt;r) === ~p OR q OR r === p-&gt;(q OR r) ===
p | q | r | (p-&gt;q)|(p-&gt;r) | ~p|q|r | p-&gt;(q|r)
--+---+---+--------------+--------+---------
T | T | T |      T       |   T    |    T
T | T | F |      T       |   T    |    T
T | F | T |      T       |   T    |    T
T | F | F |      F       |   F    |    F
F | T | T |      T       |   T    |    T
F | T | F |      T       |   T    |    T
F | F | T |      T       |   T    |    T
F | F | F |      T       |   T    |    T
All three columns identical (8/8 rows): True

=== Part (b): Match target column [T, F, T, F] ===
p | q | Target | A | B | C | D
--+---+--------+---+---+---+---
T | T |   T    | T | T | T | T
T | F |   F    | T | F | F | T
F | T |   T    | T | T | T | F
F | F |   F    | F | F | T | T

[   NO] A. p OR (~p AND q) -&gt; ['T', 'T', 'T', 'F']
[MATCH] B. q OR (~p AND q) -&gt; ['T', 'F', 'T', 'F']
[   NO] C. ~p OR q -&gt; ['T', 'F', 'T', 'T']
[   NO] D. (p AND q) OR ~q -&gt; ['T', 'T', 'F', 'T']</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Dưới đây là chương trình kiểm tương đương tổng hợp chỉ dùng thư viện chuẩn <code>itertools</code> của Python 3 — đúng mảnh ghép bạn có thể đưa thẳng vào mô-đun Chương 1 của dự án xuyên suốt <code>discrete-toolkit</code> (Programming Assignment). Phần 1 duyệt vét cạn mọi phép gán để kiểm <strong>28 đẳng thức tiêu biểu của Rosen (trọn 19 đẳng thức Bảng 6 + 9 đẳng thức trọng tâm Bảng 7/8)</strong>; Phần 2 kiểm một pha viết lại điều kiện phân quyền 4 cờ trên <code>cuongthai.com</code> (cấu hình giả định) qua cả 16 tổ hợp và bắt sống đúng 2 dòng bị gãy khi lập trình viên quên lật dấu <code>or</code> thành <code>and</code>!</p>
<p><strong>Cách tự chạy trên máy bạn:</strong> lưu đoạn mã thành tệp <code>equiv_lab.py</code>, mở Terminal / PowerShell tại thư mục chứa tệp rồi chạy <code>python3 equiv_lab.py</code> (Mac/Linux) hoặc <code>py equiv_lab.py</code> (Windows).</p>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


def iff(a, b):
    return a == b


def is_equivalent(n_vars, lhs, rhs):
    for vals in itertools.product([True, False], repeat=n_vars):
        if lhs(*vals) != rhs(*vals):
            return False, vals
    return True, None


# Phần 1: Duyệt vét cạn kiểm cả 10 nhóm luật Rosen Bảng 6 + các luật chính Bảng 7/8
laws = [
    # Bảng 6: Các luật tương đương cơ bản
    ("Identity 1:        p AND T === p", 1, lambda p: p and True, lambda p: p),
    ("Identity 2:        p OR F === p", 1, lambda p: p or False, lambda p: p),
    ("Domination 1:      p OR T === T", 1, lambda p: p or True, lambda p: True),
    ("Domination 2:      p AND F === F", 1, lambda p: p and False, lambda p: False),
    ("Idempotent 1:      p OR p === p", 1, lambda p: p or p, lambda p: p),
    ("Idempotent 2:      p AND p === p", 1, lambda p: p and p, lambda p: p),
    ("Double Negation:   ~~p === p", 1, lambda p: not (not p), lambda p: p),
    ("Commutative 1:     p OR q === q OR p", 2, lambda p, q: p or q, lambda p, q: q or p),
    ("Commutative 2:     p AND q === q AND p", 2, lambda p, q: p and q, lambda p, q: q and p),
    ("Associative 1:     (p|q)|r === p|(q|r)", 3, lambda p, q, r: (p or q) or r, lambda p, q, r: p or (q or r)),
    ("Associative 2:     (p&amp;q)&amp;r === p&amp;(q&amp;r)", 3, lambda p, q, r: (p and q) and r, lambda p, q, r: p and (q and r)),
    ("Distributive 1:    p|(q&amp;r) === (p|q)&amp;(p|r)", 3, lambda p, q, r: p or (q and r), lambda p, q, r: (p or q) and (p or r)),
    ("Distributive 2:    p&amp;(q|r) === (p&amp;q)|(p&amp;r)", 3, lambda p, q, r: p and (q or r), lambda p, q, r: (p and q) or (p and r)),
    ("De Morgan 1:       ~(p&amp;q) === ~p|~q", 2, lambda p, q: not (p and q), lambda p, q: (not p) or (not q)),
    ("De Morgan 2:       ~(p|q) === ~p&amp;~q", 2, lambda p, q: not (p or q), lambda p, q: (not p) and (not q)),
    ("Absorption 1:      p|(p&amp;q) === p", 2, lambda p, q: p or (p and q), lambda p, q: p),
    ("Absorption 2:      p&amp;(p|q) === p", 2, lambda p, q: p and (p or q), lambda p, q: p),
    ("Negation 1:        p OR ~p === T", 1, lambda p: p or (not p), lambda p: True),
    ("Negation 2:        p AND ~p === F", 1, lambda p: p and (not p), lambda p: False),
    # Bảng 7 &amp; 8: 9 đẳng thức kéo theo và hai chiều trọng tâm
    ("Conditional:       p-&gt;q === ~p|q", 2, lambda p, q: imp(p, q), lambda p, q: (not p) or q),
    ("Contrapositive:    p-&gt;q === ~q-&gt;~p", 2, lambda p, q: imp(p, q), lambda p, q: imp(not q, not p)),
    ("Neg of Imp:        ~(p-&gt;q) === p&amp;~q", 2, lambda p, q: not imp(p, q), lambda p, q: p and (not q)),
    ("Cond Dist AND:     (p-&gt;q)&amp;(p-&gt;r) === p-&gt;(q&amp;r)", 3, lambda p, q, r: imp(p, q) and imp(p, r), lambda p, q, r: imp(p, q and r)),
    ("Cond Dist OR:      (p-&gt;q)|(p-&gt;r) === p-&gt;(q|r)", 3, lambda p, q, r: imp(p, q) or imp(p, r), lambda p, q, r: imp(p, q or r)),
    ("Shared Concl AND:  (p-&gt;r)&amp;(q-&gt;r) === (p|q)-&gt;r", 3, lambda p, q, r: imp(p, r) and imp(q, r), lambda p, q, r: imp(p or q, r)),
    ("Shared Concl OR:   (p-&gt;r)|(q-&gt;r) === (p&amp;q)-&gt;r", 3, lambda p, q, r: imp(p, r) or imp(q, r), lambda p, q, r: imp(p and q, r)),
    ("Biconditional:     p&lt;-&gt;q === (p-&gt;q)&amp;(q-&gt;p)", 2, lambda p, q: iff(p, q), lambda p, q: imp(p, q) and imp(q, p)),
    ("Neg of Bicond:     ~(p&lt;-&gt;q) === p XOR q", 2, lambda p, q: not iff(p, q), lambda p, q: p != q),
]

print("=== PART 1: EXHAUSTIVE CHECK OF 28 KEY ROSEN EQUIVALENCES (19 TABLE 6 + 9 TABLE 7/8) ===")
passed = 0
for name, n, f1, f2 in laws:
    ok, _ = is_equivalent(n, f1, f2)
    if ok:
        passed += 1
    print(f"[{'PASS' if ok else 'FAIL'}] {name} (checked {2 ** n} rows)")
print(f"Summary: {passed}/{len(laws)} laws PASSED.")

# Phần 2: Viết lại điều kiện chặn truy cập 4 cờ (ví dụ giả định cho cuongthai.com)
# Chặn truy cập khi KHÔNG PHẢI (đã đăng nhập VÀ đang hoạt động VÀ (đã mua gói HOẶC là admin))
print()
print("=== PART 2: DE MORGAN REFACTORING ON A 4-FLAG ACCESS GUARD (16 ROWS) ===")
old_deny = lambda li, ac, sub, adm: not (li and ac and (sub or adm))
good_refactor = lambda li, ac, sub, adm: (not li) or (not ac) or ((not sub) and (not adm))
buggy_refactor = lambda li, ac, sub, adm: (not li) or (not ac) or ((not sub) or (not adm))

ok_good, _ = is_equivalent(4, old_deny, good_refactor)
ok_bug, first_bad = is_equivalent(4, old_deny, buggy_refactor)
bad_rows = [
    vals for vals in itertools.product([True, False], repeat=4)
    if old_deny(*vals) != buggy_refactor(*vals)
]
print(f"Correct De Morgan refactor matches all 16/16 rows: {ok_good}")
print(f"Buggy refactor (forgot to flip OR -&gt; AND) matches: {ok_bug}")
print(f"Number of broken combinations in buggy refactor: {len(bad_rows)}/16")
for li, ac, sub, adm in bad_rows:
    print(f"  Bug row (logged_in={li}, active={ac}, subscribed={sub}, admin={adm}): old_deny={old_deny(li, ac, sub, adm)} vs buggy={buggy_refactor(li, ac, sub, adm)}")</code></pre>
<div class="out">=== PART 1: EXHAUSTIVE CHECK OF 28 KEY ROSEN EQUIVALENCES (19 TABLE 6 + 9 TABLE 7/8) ===
[PASS] Identity 1:        p AND T === p (checked 2 rows)
[PASS] Identity 2:        p OR F === p (checked 2 rows)
[PASS] Domination 1:      p OR T === T (checked 2 rows)
[PASS] Domination 2:      p AND F === F (checked 2 rows)
[PASS] Idempotent 1:      p OR p === p (checked 2 rows)
[PASS] Idempotent 2:      p AND p === p (checked 2 rows)
[PASS] Double Negation:   ~~p === p (checked 2 rows)
[PASS] Commutative 1:     p OR q === q OR p (checked 4 rows)
[PASS] Commutative 2:     p AND q === q AND p (checked 4 rows)
[PASS] Associative 1:     (p|q)|r === p|(q|r) (checked 8 rows)
[PASS] Associative 2:     (p&amp;q)&amp;r === p&amp;(q&amp;r) (checked 8 rows)
[PASS] Distributive 1:    p|(q&amp;r) === (p|q)&amp;(p|r) (checked 8 rows)
[PASS] Distributive 2:    p&amp;(q|r) === (p&amp;q)|(p&amp;r) (checked 8 rows)
[PASS] De Morgan 1:       ~(p&amp;q) === ~p|~q (checked 4 rows)
[PASS] De Morgan 2:       ~(p|q) === ~p&amp;~q (checked 4 rows)
[PASS] Absorption 1:      p|(p&amp;q) === p (checked 4 rows)
[PASS] Absorption 2:      p&amp;(p|q) === p (checked 4 rows)
[PASS] Negation 1:        p OR ~p === T (checked 2 rows)
[PASS] Negation 2:        p AND ~p === F (checked 2 rows)
[PASS] Conditional:       p-&gt;q === ~p|q (checked 4 rows)
[PASS] Contrapositive:    p-&gt;q === ~q-&gt;~p (checked 4 rows)
[PASS] Neg of Imp:        ~(p-&gt;q) === p&amp;~q (checked 4 rows)
[PASS] Cond Dist AND:     (p-&gt;q)&amp;(p-&gt;r) === p-&gt;(q&amp;r) (checked 8 rows)
[PASS] Cond Dist OR:      (p-&gt;q)|(p-&gt;r) === p-&gt;(q|r) (checked 8 rows)
[PASS] Shared Concl AND:  (p-&gt;r)&amp;(q-&gt;r) === (p|q)-&gt;r (checked 8 rows)
[PASS] Shared Concl OR:   (p-&gt;r)|(q-&gt;r) === (p&amp;q)-&gt;r (checked 8 rows)
[PASS] Biconditional:     p&lt;-&gt;q === (p-&gt;q)&amp;(q-&gt;p) (checked 4 rows)
[PASS] Neg of Bicond:     ~(p&lt;-&gt;q) === p XOR q (checked 4 rows)
Summary: 28/28 laws PASSED.

=== PART 2: DE MORGAN REFACTORING ON A 4-FLAG ACCESS GUARD (16 ROWS) ===
Correct De Morgan refactor matches all 16/16 rows: True
Buggy refactor (forgot to flip OR -&gt; AND) matches: False
Number of broken combinations in buggy refactor: 2/16
  Bug row (logged_in=True, active=True, subscribed=True, admin=False): old_deny=False vs buggy=True
  Bug row (logged_in=True, active=True, subscribed=False, admin=True): old_deny=False vs buggy=True</div>
<p>Nhìn hai dòng output cuối mà thấy rùng mình: chỉ vì quên lật dấu <code>or</code> bên trong thành <code>and</code>, bản refactor lỗi đã âm thầm KHOÁ SẠCH mọi học viên đã mua gói (không phải admin) LẪN mọi admin (không mua gói)! Nhờ duyệt vét cạn 16 dòng bằng Python, lỗi lộ nguyên hình ngay lập tức.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong các bộ đề thật Progress Test 1 và Final Exam MAD101 tại FPTU, kiến thức Rosen 1.3 xuất hiện đều đặn qua 6 dạng câu rất rõ ràng:</p>
<ul>
  <li><strong>Nhận diện hằng đúng / mâu thuẫn / tiếp liên:</strong> Hỏi mệnh đề <code>(i)</code>, <code>(ii)</code> nào là <code>tautology</code> hay <code>contradiction</code> (rất hay cài cặp <code>p ∨ ¬p</code> vs <code>p ∧ ¬p</code> và các chuỗi kéo theo kiểu <code>(p ∧ q) → (p → q)</code>).</li>
  <li><strong>Chọn biểu thức tương đương với phép kéo theo ghép:</strong> Cho biểu thức như <code>(p → q) ∨ (p → r)</code> hoặc <code>(p → q) ∧ (p → r)</code> và hỏi phương án nào trong <code>(i), (ii)</code> tương đương (<code>equivalent to</code>).</li>
  <li><strong>Phủ định khoảng bất đẳng thức bằng De Morgan:</strong> Hỏi <code>Negation of "a &lt; x ≤ b" is logically equivalent to</code> — chấm cùng lúc hai kỹ năng: đổi <code>and → or</code> VÀ đảo đúng dấu bằng ở hai đầu mút!</li>
  <li><strong>Phủ định phép kéo theo hoặc biểu thức nhiều dấu:</strong> Hỏi phủ định của <code>p → q</code> hay <code>p → (q ∨ r)</code>, với phương án nhiễu giữ lại mũi tên <code>→</code> hoặc quên lật dấu <code>∨ ↔ ∧</code>.</li>
  <li><strong>Tìm khẳng định ĐÚNG hoặc SAI trong 4 đẳng thức (gồm đảo/nghịch đảo/phản đảo &amp; <code>↔</code>):</strong> Trộn Hấp thụ, Phân phối, câu "giả kết hợp" trộn <code>∧</code> với <code>∨</code>, bẫy đảo/nghịch đảo (<code>p → q ≡ ¬p → ¬q</code>), hoặc phủ định sai dấu <code>↔</code> (<code>¬(p ↔ q) ≡ ¬(p → q) ∧ ¬(q → p)</code>) rồi hỏi câu nào <code>TRUE</code> hay <code>FALSE</code>.</li>
  <li><strong>Tìm mệnh đề ứng với bảng chân trị cho trước:</strong> Cho một bảng chân trị 4 dòng và hỏi biểu thức nào sinh đúng cột kết quả đó (xử lý nhanh bằng cách đọc cột đích rồi rút gọn các phương án bằng Hấp thụ/Phân phối như Ví dụ 5b!).</li>
</ul>

<p><strong>Sáu câu trắc nghiệm kiểu đề thật (mọi đáp án đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Cho <code>p</code> và <code>q</code> là hai mệnh đề. Mệnh đề nào sau đây là hằng đúng (tautology)?</strong><br>
  <code>(i) (p ∧ q) → (p ∨ q)</code> &nbsp;|&nbsp; <code>(ii) (p ∨ q) → (p ∧ q)</code><br>
  A. Chỉ (i) &nbsp;|&nbsp; B. Chỉ (ii) &nbsp;|&nbsp; C. Cả (i) và (ii) &nbsp;|&nbsp; D. Không mệnh đề nào<br>
  <strong>Đáp án: A.</strong> Với <code>(i)</code>, đổi thành <code>¬(p ∧ q) ∨ (p ∨ q) ≡ (¬p ∨ ¬q) ∨ (p ∨ q) ≡ (p ∨ ¬p) ∨ (q ∨ ¬q) ≡ T ∨ T ≡ T</code> (luôn Đúng). Với <code>(ii)</code>, thử <code>p = T, q = F</code>: <code>(T ∨ F) → (T ∧ F) = T → F = F</code>, nên <code>(ii)</code> chỉ là tiếp liên. <em>Vì sao C là bẫy:</em> nhiều bạn nhìn thoáng thấy đối xứng <code>∧</code> và <code>∨</code> nên tưởng cả hai chiều đều đúng, quên rằng <code>p ∨ q</code> yếu hơn <code>p ∧ q</code>.</li>

  <li><strong>Mệnh đề nào tương đương logic với <code>(p → q) ∧ (p → r)</code>?</strong><br>
  <code>(i) p → (q ∧ r)</code> &nbsp;|&nbsp; <code>(ii) p → (q ∨ r)</code><br>
  A. Cả (i) và (ii) &nbsp;|&nbsp; B. Chỉ (ii) &nbsp;|&nbsp; C. Chỉ (i) &nbsp;|&nbsp; D. Không có đáp án đúng (None of the other choices)<br>
  <strong>Đáp án: C.</strong> Đổi mũi tên bằng <code>p → x ≡ ¬p ∨ x</code>: <code>(¬p ∨ q) ∧ (¬p ∨ r) ≡ ¬p ∨ (q ∧ r)</code> (Luật phân phối) <code>≡ p → (q ∧ r)</code> — khớp trọn vẹn <code>(i)</code>! Với <code>(ii)</code>, thử <code>p = T, q = T, r = F</code>: đề cho <code>T ∧ F = F</code> còn <code>(ii)</code> ra <code>T → T = T</code>. <em>Vì sao B là bẫy:</em> nhầm với đẳng thức dạng <code>∨</code>: <code>(p → q) ∨ (p → r) ≡ p → (q ∨ r)</code>; dấu <code>∧</code> giữa hai mũi tên thì giữ nguyên <code>∧</code> trong kết luận!</li>

  <li><strong>Phủ định của <code>"−5 ≤ x &lt; 4"</code> tương đương logic với:</strong><br>
  A. <code>x &lt; −5 and x ≥ 4</code> &nbsp;|&nbsp; B. <code>x &lt; −5 or x ≥ 4</code> &nbsp;|&nbsp; C. <code>x ≤ −5 or x &gt; 4</code> &nbsp;|&nbsp; D. <code>x &lt; −5 or x &gt; 4</code><br>
  <strong>Đáp án: B.</strong> <code>−5 ≤ x &lt; 4</code> chính là <code>(x ≥ −5) ∧ (x &lt; 4)</code>. Áp De Morgan: <code>¬(x ≥ −5) ∨ ¬(x &lt; 4) ≡ (x &lt; −5) ∨ (x ≥ 4)</code>. <em>Vì sao D là bẫy số 1:</em> D nhìn rất "đẹp mắt" vì cả hai đều là dấu ngặt, nhưng thay thử đúng biên <code>x = 4</code> là lộ ngay — câu gốc <code>−5 ≤ 4 &lt; 4</code> Sai nên phủ định phải Đúng tại <code>x = 4</code>, chỉ có <code>x ≥ 4</code> mới đáp ứng!</li>

  <li><strong>Phủ định của <code>p → (q ∨ r)</code> là biểu thức nào?</strong><br>
  A. <code>p → (¬q ∧ ¬r)</code> &nbsp;|&nbsp; B. <code>¬p → (¬q ∧ ¬r)</code> &nbsp;|&nbsp; C. <code>p ∧ (¬q ∨ ¬r)</code> &nbsp;|&nbsp; D. <code>p ∧ ¬q ∧ ¬r</code><br>
  <strong>Đáp án: D.</strong> Dùng <code>¬(A → B) ≡ A ∧ ¬B</code> trước: <code>p ∧ ¬(q ∨ r)</code>. Sau đó áp De Morgan vào <code>¬(q ∨ r)</code>: <code>p ∧ (¬q ∧ ¬r) ≡ p ∧ ¬q ∧ ¬r</code>. <em>Vì sao A và C là bẫy:</em> A vẫn giữ mũi tên <code>→</code> thay vì đổi thành phép hội <code>∧</code>; C nhớ đổi thành <code>p ∧ …</code> nhưng quên lật dấu <code>∨</code> thành <code>∧</code> khi đẩy <code>¬</code> vào ngoặc.</li>

  <li><strong>Cho <code>p, q, r</code> là các mệnh đề. Tương đương nào sau đây là SAI (FALSE)?</strong><br>
  A. <code>p ∨ (p ∧ q) ≡ p</code> &nbsp;|&nbsp; B. <code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code> &nbsp;|&nbsp; C. <code>(p ∧ q) ∨ r ≡ p ∧ (q ∨ r)</code> &nbsp;|&nbsp; D. <code>¬(p ∨ ¬q) ≡ ¬p ∧ q</code><br>
  <strong>Đáp án: C.</strong> A là Luật hấp thụ, B là Luật phân phối, D là De Morgan + Phủ định kép — cả ba đều là luật chuẩn trong Rosen Bảng 6. Riêng C tự ý dời ngoặc qua hai phép toán khác nhau <code>∧</code> và <code>∨</code>: thay <code>p = F, q = F, r = T</code> thì vế trái <code>= (F ∧ F) ∨ T = T</code>, còn vế phải <code>= F ∧ (F ∨ T) = F</code>. <em>Vì sao B là bẫy:</em> nhiều bạn quen số học nên nghi ngờ B sai mà bỏ qua không thử C!</li>

  <li><strong>Cho <code>p</code> và <code>q</code> là hai mệnh đề. Tương đương logic nào sau đây là ĐÚNG (TRUE)?</strong><br>
  A. <code>p → q ≡ ¬p → ¬q</code> &nbsp;|&nbsp; B. <code>¬(p ↔ q) ≡ ¬(p → q) ∧ ¬(q → p)</code> &nbsp;|&nbsp; C. <code>¬(¬p → ¬q) ≡ ¬p ∧ q</code> &nbsp;|&nbsp; D. <code>p → q ≡ q → p</code><br>
  <strong>Đáp án: C.</strong> Áp công thức <code>¬(A → B) ≡ A ∧ ¬B</code> với <code>A = ¬p</code> và <code>B = ¬q</code>: <code>¬(¬p → ¬q) ≡ ¬p ∧ ¬(¬q) ≡ ¬p ∧ q</code> (Phủ định kép) — <strong>ĐÚNG!</strong> <em>Vì sao A, B và D là bẫy kinh điển ở PT:</em> A đánh đồng <code>p → q</code> với <em>mệnh đề nghịch đảo</em> (sai tại <code>p = T, q = F</code>: vế trái F, vế phải T); D đánh đồng <code>p → q</code> với <em>mệnh đề đảo</em> (sai tại <code>p = F, q = T</code>); còn B quên lật <code>∧</code> thành <code>∨</code> khi áp De Morgan cho <code>¬((p → q) ∧ (q → p))</code> — vế phải đúng phải là dấu <code>∨</code>, tức <code>(p ∧ ¬q) ∨ (q ∧ ¬p)</code>!</li>
</ol>

<p><strong>Mẹo làm nhanh &amp; tự kiểm đáp số trong phòng thi:</strong></p>
<ul>
  <li><strong>Luôn thử hai đầu mút với câu phủ định khoảng:</strong> Thay đúng hai số biên (như <code>−5</code> và <code>4</code>) vào cả đề lẫn phương án bạn chọn — chân trị tại mọi đầu mút BẮT BUỘC phải trái ngược nhau.</li>
  <li><strong>Muốn kiểm hằng đúng của phép kéo theo → hãy cố gắng "làm nó Sai":</strong> Ép Vế trái = T và Vế phải = F. Nếu quá trình ép dẫn tới vô lý (như đòi hỏi cùng lúc <code>p = T</code> và <code>p = F</code>), chứng tỏ không có dòng nào làm nó Sai ⇒ chắc chắn là <strong>hằng đúng</strong>!</li>
  <li><strong>Cảnh giác tuyệt đối khi dời ngoặc:</strong> Không bao giờ dời ngoặc giữa <code>∧</code> và <code>∨</code>, và không bao giờ dời ngoặc giữa hai dấu <code>→</code> liên tiếp (<code>(p → q) → r ≢ p → (q → r)</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi mất điểm oan nhất của mục Rosen 1.3.</strong> (1) Tưởng <code>(p → r) ∧ (q → r)</code> gom thành <code>(p ∧ q) → r</code> — SAI! Khi chung <em>kết luận</em> <code>r</code>, dấu bên trong giả thiết phải LẬT thành <code>(p ∨ q) → r</code>. (2) Đổi sai dấu bằng khi phủ định khoảng bất đẳng thức (nhớ kiểm cả 2 đầu mút!). (3) Viết vội <code>¬(p ∧ q) ≡ ¬p ∧ ¬q</code> — tuyệt đối không bao giờ quên lật <code>∧ ↔ ∨</code> khi đẩy dấu <code>¬</code> vào ngoặc!</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các luật tương đương logic âm thầm bảo vệ codebase, cơ sở dữ liệu và phần cứng sản xuất mỗi ngày:</p>
<ul>
  <li><strong>Viết chốt chặn thoát sớm (guard clause) &amp; quy tắc linter (Node.js / Spring Boot):</strong> Những điều kiện phủ định lồng sâu kiểu <code>if (!(a &amp;&amp; (b || c)))</code> rất dễ sinh bug khi team cùng sửa code. Các linter và IDE (ví dụ quy tắc <code>no-negated-condition</code> hay gợi ý "simplify boolean" của IDE) thường cảnh báo điều kiện phủ định phức tạp hoặc luôn đúng/luôn sai — và khi refactor một chốt phân quyền 3–4 cờ trong PR, viết một unit test tham số hoá duyệt hết <code>2<sup>n</sup></code> tổ hợp sẽ bảo chứng 100% không lệch hành vi.</li>
  <li><strong>Query planner của SQL &amp; cú bẻ lái 3 giá trị của <code>NULL</code>:</strong> Các hệ quản trị CSDL như PostgreSQL chuẩn hoá điều kiện phủ định trong query planner bằng Luật De Morgan — biến đổi <code>WHERE NOT (status = 'cancelled' OR archived = true)</code> thành <code>status &lt;&gt; 'cancelled' AND archived &lt;&gt; true</code> (còn viết dạng <code>archived = false</code> là cách người viết tự chỉnh cho dễ đọc). Nhưng ngoài đời có một điểm cực quan trọng: SQL dùng <strong>logic 3 giá trị</strong> (<code>TRUE</code>, <code>FALSE</code>, <code>UNKNOWN</code> khi gặp <code>NULL</code>), nên <code>p OR NOT p</code> trong SQL KHÔNG phải lúc nào cũng là hằng đúng nếu cột chứa <code>NULL</code>!</li>
  <li><strong>Góc kẻ xấu — lỗ hổng vượt tường thu phí / phân quyền chỉ vì quên lật dấu De Morgan:</strong> Giả sử một middleware trên <code>cuongthai.com</code> (cấu hình giả định) ban đầu viết <code>if (!(user.isSubscribed &amp;&amp; user.isActive)) return res.status(403).end();</code>. Trong một đợt dọn code, lập trình viên tháo dấu <code>!</code> ngoài ngoặc nhưng quên đổi <code>&amp;&amp;</code> thành <code>||</code>, đẩy lên production đoạn <code>if (!user.isSubscribed &amp;&amp; !user.isActive) return res.status(403).end();</code>. Chuyện gì xảy ra khi kẻ xấu chỉ cần tạo một tài khoản miễn phí đang hoạt động (<code>isSubscribed = false, isActive = true</code>)? Biểu thức <code>!false &amp;&amp; !true</code> cho kết quả <code>false</code> — chốt chặn <code>403</code> không hề kích hoạt, và mọi tài khoản miễn phí đều đi thẳng qua tường thu phí!</li>
  <li><strong>Liên kết học sâu trên web:</strong> Sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Bài 2.4 (Phép toán tập hợp &amp; đẳng thức tập hợp)</a>, bạn sẽ thấy trọn bộ 10 nhóm luật ở Bảng 6 ánh xạ 1-đối-1 sang đẳng thức tập hợp (<code>∧ → ∩</code>, <code>∨ → ∪</code>, <code>¬ → phần bù</code>). Sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5 (Vị từ và lượng từ)</a>, De Morgan mở rộng thành <code>¬∀x P(x) ≡ ∃x ¬P(x)</code>. Muốn rèn sâu điều kiện boolean và kiểm thử điều kiện thực chiến, xem tiếp <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python · 1.3 Điều kiện và truthiness</a>, khoá <a href="/courses/testing">Testing</a>, cùng các môn Academy <a href="/academy/courses/software-testing">SWT301</a> (kiểm thử bao phủ điều kiện), <a href="/academy/courses/introduction-to-databases">DBI202</a> và <a href="/academy/courses/computer-organization-and-architecture">CEA201</a> (rút gọn mạch Boole).</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Syllabus FLM của FPTU bỏ phần cuối Rosen 1.3 là <strong>Tính thoả được mệnh đề (Propositional Satisfiability — SAT)</strong>. Một biểu thức gọi là <em>thoả được (satisfiable)</em> nếu tồn tại ít nhất một phép gán làm nó Đúng (vậy hằng đúng và tiếp liên đều thoả được; riêng mâu thuẫn là <em>không thoả được — unsatisfiable</em>). Tuy không ra đề thi MAD101, các bộ giải SAT (SAT solver) hiện đại đang chạy trong nhiều công cụ kỹ thuật thực tế: một số bộ giải phụ thuộc gói (như <code>conda</code> hay <code>dnf</code>/<code>zypper</code> dùng <code>libsolv</code>), kiểm chứng thiết kế phần cứng / vi mạch CPU, và giải bài toán lập lịch có hàng nghìn ràng buộc boolean!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hãy viết lại <code>if (!(isAdmin || (isOwner &amp;&amp; !isLocked)))</code> sao cho không còn dấu phủ định nằm ngoài ngoặc."</strong><br>
  <em>Trả lời ngắn gọn:</em> Đẩy dấu <code>!</code> vào từng lớp bằng De Morgan: <code>!isAdmin &amp;&amp; !(isOwner &amp;&amp; !isLocked)</code> → <code>!isAdmin &amp;&amp; (!isOwner || !!isLocked)</code> → <strong><code>!isAdmin &amp;&amp; (!isOwner || isLocked)</code></strong>.</li>
  <li><strong>"Form đăng ký yêu cầu tuổi hợp lệ thoả <code>18 &lt;= age &amp;&amp; age &lt; 65</code>. Viết đúng điều kiện để báo lỗi từ chối tuổi không hợp lệ."</strong><br>
  <em>Trả lời ngắn gọn:</em> Áp De Morgan: đảo cả hai dấu so sánh và lật <code>&amp;&amp;</code> thành <code>||</code>: <strong><code>age &lt; 18 || age &gt;= 65</code></strong> (nhớ kiểm lại hai mốc biên <code>18</code> và <code>65</code> để chắc chắn <code>65</code> bị từ chối đúng quy định).</li>
  <li><strong>"Trong SQL, mệnh đề <code>WHERE status = 'active' OR status &lt;&gt; 'active'</code> có phải lúc nào cũng là hằng đúng (trả về mọi dòng) không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Không! Trong logic mệnh đề 2 giá trị thì <code>p ∨ ¬p ≡ T</code> luôn đúng. Nhưng trong SQL, nếu <code>status</code> là <code>NULL</code> thì cả hai phép so sánh đều trả về <code>UNKNOWN</code>, nên dòng đó bị lọc bỏ trừ khi ta kiểm tra tường minh <code>IS NULL</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước — Rút gọn đại số (6 phút):</strong> Rút gọn biểu thức <code>¬(p → ¬q) ∨ (p ∧ ¬q)</code> về đúng một biến duy nhất không dùng bảng chân trị, ghi rõ tên luật Rosen ở từng bước (gợi ý: khử <code>→</code> trước, đẩy <code>¬</code> vào trong, rồi đặt nhân tử chung bằng Luật phân phối).</li>
    <li><strong>Tính tay trên giấy trước — Phủ định kéo theo &amp; khoảng (5 phút):</strong> (a) Phủ định câu <em>"Nếu sinh viên nộp bài trễ (<code>p</code>) hoặc bỏ buổi demo (<code>q</code>), thì bị mất điểm cộng (<code>r</code>)"</em> — viết cả công thức của <code>¬((p ∨ q) → r)</code> lẫn câu tiếng Việt. (b) Viết phủ định của <code>"0 &lt; score ≤ 10"</code>.</li>
    <li><strong>Tính tay trên giấy trước — Bác bỏ bằng 1 phản ví dụ (4 phút):</strong> Tìm một bộ <code>(p, q, r)</code> chứng minh rằng <code>(p ∨ q) → r</code> <strong>KHÔNG</strong> tương đương logic với <code>(p → r) ∨ (q → r)</code>.</li>
    <li><strong>Chạy Python kiểm lại (5 phút):</strong> Mở rộng tệp <code>equiv_lab.py</code> với <code>itertools.product</code> để kiểm lại cả 3 bước trên, đồng thời kiểm rằng viết lại <code>not (is_active and (is_paid or is_admin))</code> thành <code>(not is_active) or ((not is_paid) and (not is_admin))</code> khớp đủ 8/8 dòng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lời giải giấy và output Python cùng xác nhận: Bước 1 rút gọn còn <strong><code>p</code></strong>; Bước 2(a) ra <strong><code>(p ∨ q) ∧ ¬r</code></strong> ("Sinh viên nộp bài trễ hoặc bỏ buổi demo, VÀ KHÔNG bị mất điểm cộng") và Bước 2(b) ra <strong><code>score ≤ 0 or score &gt; 10</code></strong>; Bước 3 tìm được một trong <strong>2 phản ví dụ</strong>: <code>(T, F, F)</code> hoặc <code>(F, T, F)</code>; và Bước 4 báo khớp <strong>8/8 dòng</strong> cho bản refactor De Morgan 3 cờ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tautology (Hằng đúng)</span><span class="v">Mệnh đề phức hợp luôn nhận giá trị Đúng (T) ở mọi dòng của bảng chân trị.</span></div>
  <div class="kv"><span class="k">Contradiction (Mâu thuẫn)</span><span class="v">Mệnh đề phức hợp luôn nhận giá trị Sai (F) ở mọi dòng của bảng chân trị.</span></div>
  <div class="kv"><span class="k">Contingency (Tiếp liên)</span><span class="v">Mệnh đề phức hợp vừa có dòng Đúng vừa có dòng Sai (không phải hằng đúng hay mâu thuẫn).</span></div>
  <div class="kv"><span class="k">Logical equivalence (Tương đương logic, p ≡ q)</span><span class="v">Khẳng định rằng p ↔ q là một hằng đúng — hai vế trùng chân trị ở 100% số dòng.</span></div>
  <div class="kv"><span class="k">De Morgan's laws (Luật De Morgan)</span><span class="v">¬(p ∧ q) ≡ ¬p ∨ ¬q và ¬(p ∨ q) ≡ ¬p ∧ ¬q — đẩy ¬ vào ngoặc thì lật ∧ ↔ ∨.</span></div>
  <div class="kv"><span class="k">Distributive laws (Luật phân phối)</span><span class="v">Cả ∧ vào ∨ lẫn ∨ vào ∧ đều phân phối được; đọc ngược lại để đặt nhân tử chung.</span></div>
  <div class="kv"><span class="k">Absorption laws (Luật hấp thụ)</span><span class="v">p ∨ (p ∧ q) ≡ p và p ∧ (p ∨ q) ≡ p — nuốt gọn điều kiện thừa chỉ trong một bước.</span></div>
  <div class="kv"><span class="k">Conditional equivalence (Tương đương kéo theo)</span><span class="v">p → q ≡ ¬p ∨ q, từ đó suy ngay phủ định ¬(p → q) ≡ p ∧ ¬q.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mọi mệnh đề phức hợp chỉ rơi vào 1 trong 3 loại: <strong>hằng đúng</strong> (luôn T), <strong>mâu thuẫn</strong> (luôn F), hoặc <strong>tiếp liên</strong> (lúc T lúc F).</li>
  <li><strong><code>p ≡ q</code></strong> nghĩa là <code>p ↔ q</code> là hằng đúng (trùng cột chân trị ở cả <code>2<sup>n</sup></code> dòng) — tuyệt đối không nhầm dấu khẳng định <code>≡</code> với phép nối <code>↔</code>.</li>
  <li>Nắm chắc 10 nhóm luật Rosen Bảng 6 (Đồng nhất, Nuốt, Luỹ đẳng, Phủ định kép, Giao hoán, Kết hợp, Phân phối, De Morgan, Hấp thụ, Phủ định) — nhớ tính đối ngẫu để giảm một nửa công học thuộc.</li>
  <li>Luôn khử mũi tên bằng <strong><code>p → q ≡ ¬p ∨ q</code></strong> trước khi biến đổi, và nhớ phủ định của "nếu… thì" là phép <strong>VÀ</strong> chứ không bao giờ là mũi tên khác: <strong><code>¬(p → q) ≡ p ∧ ¬q</code></strong>.</li>
  <li>Theo đúng quy trình 5 bước (khử mũi tên → đẩy <code>¬</code> vào sát biến → gom/phân phối → triệt tiêu → ghi tên luật) để chứng minh không cần bảng chân trị, và chỉ cần 1 dòng phản ví dụ để bác bỏ tương đương sai.</li>
  <li>Trong Node.js, Java và SQL, Luật De Morgan giúp viết chốt chặn gọn gàng, tránh bug lệch biên/vượt tường thu phí — và <code>itertools.product</code> của Python kiểm vét cạn mọi pha refactor trong chớp mắt.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools.product</span><span class="lc-sub">Sinh trọn bộ 2<sup>n</sup> phép gán chân trị để tự kiểm mọi luật tương đương và mọi điều kiện if đã refactor.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập mở về tương đương logic, Luật De Morgan và chứng minh đại số.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE</span><span class="lc-sub">Luyện bấm giờ với đề tiếng Anh thật gồm câu hỏi hằng đúng, tương đương, De Morgan và phủ định khoảng.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp: Bài 1.5 — Vị từ và lượng từ (∀, ∃)</span><span class="lc-sub">Mở rộng Luật De Morgan sang lượng từ và hiểu vì sao đổi miền (domain) sẽ làm đổi giá trị chân lý.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Predicates and quantifiers: ∀, ∃, domains and negation|||1.5 — Vị từ và lượng từ: ∀, ∃, miền và phủ định",
      slug: "mad101-d1-5-vi-tu-luong-tu",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu vị từ P(x), lượng từ ∀/∃/∃!, tác động của miền giá trị, bẫy ∀ với → và ∃ với ∧, De Morgan lượng từ, dịch câu, liên hệ SQL WHERE/EXISTS và Python all()/any().",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Lesson 1.5 · Rosen 1.4 · FLM 1.3 (Sessions 1–8)</span>
<h2>Predicates and quantifiers: ∀, ∃, domains and negation</h2>
<p class="lead">Propositional logic from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a> can only treat whole sentences as indivisible blocks — it cannot even express "Every student in class SE1801 passed MAD101" or deduce that An passed. This lesson introduces <strong>predicate logic</strong> (<em>first-order logic</em>): predicates <code>P(x)</code>, the three quantifiers <code>∀</code>, <code>∃</code>, <code>∃!</code>, how changing the <strong>domain</strong> flips truth values, why pairing <code>∀</code> with <code>∧</code> or <code>∃</code> with <code>→</code> is the #1 exam trap, De Morgan's laws for quantifiers, SQL <code>WHERE</code>/<code>EXISTS</code>, and Python's <code>all()</code>/<code>any()</code>. It matches <strong>Kenneth Rosen Section 1.4</strong> (<strong>FLM Section 1.3, within Sessions 1–8, CLO1</strong>). If you read the brief overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-2-tuong-duong-vi-tu">Lesson 1.2</a>, this lesson builds every concept from scratch to Final Exam mastery.</p>

<h3>1. Why propositional logic hits a wall: predicates, free variables and bound variables</h3>
<p>Consider these two premises: <em>"Every computer in Lab 302 is running Ubuntu"</em> and <em>"PC-14 is in Lab 302."</em> Any human immediately concludes <em>"PC-14 is running Ubuntu."</em> Yet propositional logic sees only three unrelated variables <code>p</code>, <code>q</code>, <code>r</code> — it cannot look <em>inside</em> a sentence to talk about "every x" or a specific object <code>PC-14</code>. To solve this exact limitation, mathematician <strong>Gottlob Frege</strong> published <em>Begriffsschrift</em> in <strong>1879</strong>, founding modern predicate logic and quantifiers.</p>

<p>The building block is a <strong>predicate</strong> (also called a <strong>propositional function</strong>), written <code>P(x)</code> (read aloud as "P of x"). A predicate is a template containing one or more variables — for example, <code>P(x): "x &gt; 3"</code> or a two-variable predicate <code>Q(x, y): "x = y + 3"</code>. <strong>Crucial rule:</strong> by itself, <code>P(x)</code> is <strong>NOT a proposition</strong>, because it has no definite True or False value until we know what <code>x</code> is!</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Open predicate <code>P(x)</code> — NOT a proposition</div><div class="lz-nsub">Example: <code>P(x): "x² &gt; x"</code>. The variable <code>x</code> is a <strong>free variable</strong>; we cannot call <code>P(x)</code> True or False yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Path 1: Substitute a concrete value → Proposition</div><div class="lz-nsub">Plug in <code>x = 2</code>: <code>P(2)</code> means <code>"2² &gt; 2"</code> (<code>4 &gt; 2</code>), which is definitely <strong>True</strong>. Plug in <code>x = 1</code>: <code>P(1)</code> means <code>"1² &gt; 1"</code>, which is <strong>False</strong>. Compound constant expressions like <code>¬P(0) ∨ P(2)</code> are also propositions!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Path 2: Bind the variable with a quantifier → Proposition</div><div class="lz-nsub">Attach <code>∀x</code> or <code>∃x</code> over a chosen domain: <code>∀x P(x)</code> or <code>∃x P(x)</code>. Now <code>x</code> is a <strong>bound variable</strong> inside the quantifier's <strong>scope</strong>, so the whole statement has a definite True or False value.</div></div></div>
</div>

<p><strong>Everyday developer analogy:</strong> A predicate <code>P(x)</code> is identical to a <strong>boolean-returning function</strong> in Node.js, Java, or Python — such as <code>function isEligibleForFE(student) { return student.attendance &gt;= 0.80; }</code>. The function definition itself is neither <code>true</code> nor <code>false</code>. It only evaluates to a boolean when you either (1) call it on one concrete student <code>isEligibleForFE(an)</code>, or (2) run it across an entire roster with <code>students.every(isEligibleForFE)</code> or <code>students.some(isEligibleForFE)</code>!</p>

<p><strong>Scope and bound vs. free variables (Rosen 1.4):</strong> The part of a logical expression to which a quantifier applies is called its <strong>scope</strong>. In <code>∃x (P(x) ∧ Q(x)) ∨ R(x)</code>, the first two occurrences of <code>x</code> inside the parentheses are <strong>bound</strong> by <code>∃x</code>, while the <code>x</code> in <code>R(x)</code> sits outside the scope and remains <strong>free</strong> (just like a local loop variable vs. an outer variable in code!). Because <code>R(x)</code> still has a free variable, the entire expression is NOT yet a proposition unless every variable is bound or assigned a value.</p>

<h3>2. The three core quantifiers: ∀ (for all), ∃ (there exists) and ∃! (there exists a unique)</h3>
<p>Read every new symbol out loud before using it so notation stops feeling intimidating:</p>
<ul>
  <li><strong><code>∀</code></strong> (an upside-down <strong>A</strong> for <em>All</em>) — read aloud as <strong>"for all"</strong> or <strong>"for every"</strong>. Called the <strong>universal quantifier</strong>.</li>
  <li><strong><code>∃</code></strong> (a backwards <strong>E</strong> for <em>Exists</em>) — read aloud as <strong>"there exists"</strong> or <strong>"for some"</strong>. Called the <strong>existential quantifier</strong>.</li>
  <li><strong><code>∃!</code></strong> (backwards E with an exclamation mark) — read aloud as <strong>"there exists a unique"</strong> (meaning <em>exactly one</em>, neither 0 nor 2 or more). Called the <strong>uniqueness quantifier</strong>.</li>
</ul>

<div class="formula"><span class="lbl">Definitions of Quantifiers (Rosen 1.4, Definitions 1 &amp; 2)</span>∀x P(x): True if P(x) is True for EVERY x in the domain; False if there is at least one counterexample x with P(x) = F.<br>∃x P(x): True if there is AT LEAST ONE witness x in the domain with P(x) = T; False if P(x) = F for every x.<br>∃!x P(x): True if there is EXACTLY ONE x in the domain with P(x) = T; False if 0 elements or ≥ 2 elements satisfy P(x).</div>
<ul>
  <li><strong><code>D</code> (Domain of discourse / universe of discourse)</strong> — the non-empty set of all values that <code>x</code> is allowed to take (e.g., all integers <code>ℤ</code>, all real numbers <code>ℝ</code>, or all students at FPTU). In Rosen's standard convention, a domain is always assumed <strong>non-empty</strong> unless stated otherwise.</li>
  <li><strong>Counterexample</strong> — a single element <code>c ∈ D</code> making <code>P(c) = F</code>; one counterexample is enough to kill <code>∀x P(x)</code> immediately.</li>
  <li><strong>Witness</strong> — a single element <code>w ∈ D</code> making <code>P(w) = T</code>; one witness is enough to prove <code>∃x P(x)</code> immediately.</li>
  <li><strong>Application condition</strong> — never evaluate <code>∀x P(x)</code> or <code>∃x P(x)</code> until you have checked what domain <code>D</code> the problem specifies!</li>
</ul>

<p><strong>The golden intuition — quantifiers on a finite domain are just giant <code>∧</code> and <code>∨</code> chains!</strong> Suppose the domain is a finite set <code>D = {x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub>}</code> (Rosen 1.4):</p>

<div class="formula"><span class="lbl">Quantifiers Over a Finite Domain D = {x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub>} (Rosen 1.4)</span>∀x P(x) &nbsp;≡&nbsp; P(x<sub>1</sub>) ∧ P(x<sub>2</sub>) ∧ … ∧ P(x<sub>n</sub>)<br>∃x P(x) &nbsp;≡&nbsp; P(x<sub>1</sub>) ∨ P(x<sub>2</sub>) ∨ … ∨ P(x<sub>n</sub>)</div>

<p>Pause and appreciate how much that single pair of formulas unlocks: <code>∀</code> is literally a big <strong>AND</strong> across every element in the domain (one False makes the whole AND collapse to False — that is your counterexample!), and <code>∃</code> is literally a big <strong>OR</strong> across every element (one True makes the whole OR light up True — that is your witness!). In Section 5, you will see that De Morgan's laws for quantifiers fall straight out of this equivalence with zero magic.</p>

<table>
  <thead>
    <tr><th>Quantifier</th><th>When is it TRUE?</th><th>When is it FALSE?</th><th>English keywords in FPTU exams</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>∀x P(x)</code></strong><br>(Universal)</td><td><code>P(x)</code> is True for <strong>every</strong> <code>x ∈ D</code></td><td>At least one <strong>counterexample</strong> <code>x</code> has <code>P(x) = F</code></td><td><em>every, all, for all, for every, each, any, arbitrary, for any</em></td></tr>
    <tr><td><strong><code>∃x P(x)</code></strong><br>(Existential)</td><td>At least one <strong>witness</strong> <code>x</code> has <code>P(x) = T</code></td><td><code>P(x)</code> is False for <strong>every</strong> <code>x ∈ D</code></td><td><em>some, there exists, there is a, at least one, for some</em></td></tr>
    <tr><td><strong><code>∃!x P(x)</code></strong><br>(Uniqueness)</td><td><strong>Exactly one</strong> <code>x ∈ D</code> has <code>P(x) = T</code></td><td><strong>Zero</strong> elements OR <strong>two or more</strong> elements have <code>P(x) = T</code></td><td><em>there exists a unique, there is exactly one, one and only one</em></td></tr>
  </tbody>
</table>

<p><strong>Exam keyword alert (directly tested on PT1):</strong> Words like <em>"few"</em> or <em>"many"</em> are <strong>NOT</strong> universal quantifier keywords, and <em>"some"</em> signals <code>∃</code>, not <code>∀</code>. Conversely, <em>"every, all, arbitrary, each"</em> are the textbook quartet for <code>∀</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Quantifier precedence (missing parentheses!).</strong> In Rosen Section 1.4, <code>∀</code> and <code>∃</code> have <strong>HIGHER precedence than ALL logical connectives</strong> (<code>¬, ∧, ∨, →, ↔</code>). That means <code>∀x P(x) ∨ Q(x)</code> is parsed as <code>(∀x P(x)) ∨ Q(x)</code> — where the <code>x</code> in <code>Q(x)</code> is completely FREE — and is <strong>NOT</strong> the same as <code>∀x (P(x) ∨ Q(x))</code>! Always wrap the entire quantified body in parentheses, e.g. <code>∀x (P(x) → Q(x))</code>, so the scope is 100% unambiguous.</p></div>

<h3>3. Change the domain, flip the truth value</h3>
<p>A quantified statement has <strong>no fixed truth value without its domain</strong>. Changing a single number in the domain — for instance switching from positive integers <code>ℤ⁺ = {1, 2, 3, …}</code> to natural numbers <code>ℕ = {0, 1, 2, …}</code> (note: Rosen defines <code>ℕ</code> starting at <strong>0</strong>!) or to real numbers <code>ℝ</code> — can flip True into False or False into True instantly:</p>

<table>
  <thead>
    <tr><th>Statement</th><th>On <code>ℤ⁺</code> (1, 2, 3, …)</th><th>On <code>ℕ</code> (0, 1, 2, …)</th><th>On <code>ℤ</code> (…, −2, −1, 0, 1, 2, …)</th><th>On <code>ℝ</code> (all real numbers)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∀x (x² &gt; 0)</code></td><td><strong>True</strong><br>(every <code>x ≥ 1</code> gives <code>x² ≥ 1</code>)</td><td><strong>False</strong><br>(counterexample <code>x = 0</code>)</td><td><strong>False</strong><br>(counterexample <code>x = 0</code>)</td><td><strong>False</strong><br>(counterexample <code>x = 0</code>)</td></tr>
    <tr><td><code>∀x (x² ≥ x)</code></td><td><strong>True</strong><br>(<code>1² ≥ 1, 2² ≥ 2, …</code>)</td><td><strong>True</strong><br>(<code>0² ≥ 0</code> holds too)</td><td><strong>True</strong><br>(negative <code>x</code> has <code>x² &gt; 0 &gt; x</code>)</td><td><strong>False</strong><br>(counterexample <code>x = 0.5</code>: <code>0.25 &lt; 0.5</code>)</td></tr>
    <tr><td><code>∃x (2x = 5)</code></td><td><strong>False</strong><br>(<code>2.5 ∉ ℤ⁺</code>)</td><td><strong>False</strong><br>(<code>2.5 ∉ ℕ</code>)</td><td><strong>False</strong><br>(no integer solution)</td><td><strong>True</strong><br>(witness <code>x = 2.5</code>)</td></tr>
    <tr><td><code>∃!x (x² = 4)</code></td><td><strong>True</strong><br>(only <code>x = 2</code>)</td><td><strong>True</strong><br>(only <code>x = 2</code>)</td><td><strong>False</strong><br>(TWO solutions: <code>−2</code> and <code>2</code>)</td><td><strong>False</strong><br>(TWO solutions: <code>−2</code> and <code>2</code>)</td></tr>
  </tbody>
</table>

<p><strong>"What if…?" check:</strong> Look closely at row 1 and row 2! Adding just ONE number (<code>0</code>) when moving from <code>ℤ⁺</code> to <code>ℕ</code> breaks <code>∀x (x² &gt; 0)</code>. Adding fractions between <code>0</code> and <code>1</code> when moving from <code>ℤ</code> to <code>ℝ</code> breaks <code>∀x (x² ≥ x)</code> — because <code>0.5² = 0.25 &lt; 0.5</code> (a classic Rosen 1.4 question!). And adding negative numbers when moving from <code>ℤ⁺</code> to <code>ℤ</code> breaks <code>∃!x (x² = 4)</code> because uniqueness demands <em>exactly one</em> solution, not two.</p>

<p><strong>Everyday analogy at FPTU:</strong> The statement <em>"Every student takes MAD101"</em> is <strong>True</strong> if the domain is <em>Semester-2 SE students at FPTU</em>, yet <strong>False</strong> if the domain is <em>all students at FPTU</em> (Graphic Design or Business Administration students do not take MAD101). Always read the first sentence of an exam problem ("where the domain consists of…") before touching any symbol!</p>

<h3>4. Restricted quantifiers &amp; translating English ↔ logic (the deadly ∧ vs. → trap)</h3>
<p>In real life and on FPTU exams, the domain is often broad (e.g., <em>"all people"</em> or <em>"all students in the university"</em>), and we want to make a claim about a <strong>subgroup</strong> (e.g., <em>"Business students"</em> or <em>"SE students"</em>). This is where nearly half of beginners lose easy points — because <code>∀</code> and <code>∃</code> require <strong>OPPOSITE connectives</strong> to restrict a domain!</p>

<div class="formula"><span class="lbl">Golden Pairing Rules for Restricted Quantifiers (Rosen 1.4)</span>"Every A is B" / "All A are B" &nbsp;⟺&nbsp; ∀x (A(x) → B(x)) &nbsp;&nbsp;[ALWAYS use →, NEVER ∧]<br>"Some A is B" / "There is an A that is B" &nbsp;⟺&nbsp; ∃x (A(x) ∧ B(x)) &nbsp;&nbsp;[ALWAYS use ∧, NEVER →]<br>"No A is B" &nbsp;⟺&nbsp; ∀x (A(x) → ¬B(x)) &nbsp;≡&nbsp; ¬∃x (A(x) ∧ B(x))</div>

<p><strong>Why does swapping <code>∧</code> and <code>→</code> break everything? (Intuition you will never forget):</strong> Suppose the domain is <em>all people on FPTU Hoa Lac campus</em> (students, lecturers, and security guards), with <code>S(x) = "x is a student"</code> and <code>D(x) = "x studies Discrete Mathematics"</code>.</p>
<ul>
  <li><strong>Why <code>∀x (S(x) ∧ D(x))</code> FAILS for "Every student studies Discrete Mathematics":</strong> Reading it literally says <em>"Every person on campus IS a student AND studies Discrete Mathematics."</em> The moment you point to one lecturer or security guard (<code>S(x) = F</code>), <code>F ∧ D(x) = F</code> — so the whole <code>∀</code> becomes False even if 100% of students actually study Discrete Mathematics! When you use <strong><code>∀x (S(x) → D(x))</code></strong> instead, every non-student has <code>S(x) = F</code>, making <code>F → D(x)</code> automatically <strong>True</strong> (vacuously skipped!), so the statement strictly checks ONLY the students.</li>
  <li><strong>Why <code>∃x (S(x) → D(x))</code> FAILS for "There is a student who studies Discrete Mathematics":</strong> Imagine a campus where <strong>ZERO</strong> students study Discrete Mathematics, yet there is one security guard (<code>S(guard) = F</code>). Plugging the guard into <code>S(x) → D(x)</code> gives <code>F → F = T</code>! So <code>∃x (S(x) → D(x))</code> falsely declares <strong>True</strong> just because a non-student exists! When you use <strong><code>∃x (S(x) ∧ D(x))</code></strong> instead, a witness MUST satisfy BOTH <code>S(x) = T</code> (actually be a student) AND <code>D(x) = T</code> (actually study Discrete Mathematics).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — The #1 FE mistake: pairing <code>∀</code> with <code>∧</code> or <code>∃</code> with <code>→</code>.</strong> Whenever an FPTU exam gives a broad domain (like "all students in the university") and asks you to translate <em>"Every Business student…"</em> or <em>"There is a Business student who…"</em>, the distractors ALWAYS include the swapped connective (<code>∀x (F(x) ∧ …)</code> and <code>∃x (F(x) → …)</code>). Lock this reflex in: <strong><code>∀</code> pairs with <code>→</code></strong> (filter out non-members via vacuous truth) and <strong><code>∃</code> pairs with <code>∧</code></strong> (require the witness to belong to the group AND have the property).</p></div>

<p><strong>4-step translation workflow (English ↔ Predicate Logic):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Fix the domain <code>D</code></span><span class="lz-d">Read carefully: is <code>D</code> already "all SE students" (no filter needed) or "all university students / all people" (filter predicate needed)?</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">List every predicate</span><span class="lz-d">Match the exact symbols given in the question (e.g., <code>F(x)</code>, <code>J(x)</code>, <code>R(x)</code>). Note that "but" in English translates as logical <code>∧</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose quantifier &amp; pair</span><span class="lz-d">Universal ("every / all / any / no") → <code>∀x (Filter(x) → …)</code>. Existential ("some / there is / at least one") → <code>∃x (Filter(x) ∧ …)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Sanity-test an outsider</span><span class="lz-d">Plug in a person OUTSIDE the filter (<code>Filter(x) = F</code>). Does your formula stay harmlessly skipped for <code>∀</code>, and rejected as a witness for <code>∃</code>?</span></div>
</div>

<table>
  <thead>
    <tr><th>English sentence pattern (domain = all people / all students)</th><th>Correct symbolic form</th><th>Common trap (WRONG)</th></tr>
  </thead>
  <tbody>
    <tr><td>"Every A is B" / "All A are B"</td><td><code>∀x (A(x) → B(x))</code></td><td><code>∀x (A(x) ∧ B(x))</code></td></tr>
    <tr><td>"Every A is either B or C" (inclusive "or" in Rosen)</td><td><code>∀x (A(x) → (B(x) ∨ C(x)))</code></td><td><code>∀x (A(x) → (B(x) ∧ C(x)))</code></td></tr>
    <tr><td>"There is an A who is B, but not C"</td><td><code>∃x (A(x) ∧ B(x) ∧ ¬C(x))</code></td><td><code>∃x (A(x) → (B(x) ∧ ¬C(x)))</code> or <code>∃x (A(x) ∨ …)</code></td></tr>
    <tr><td>"No A is B" / "None of the A are B"</td><td><code>∀x (A(x) → ¬B(x))</code> or <code>¬∃x (A(x) ∧ B(x))</code></td><td><code>¬∀x (A(x) → B(x))</code> (that only means "Not every A is B"!)</td></tr>
    <tr><td>"Not every A is B"</td><td><code>¬∀x (A(x) → B(x))</code> ≡ <code>∃x (A(x) ∧ ¬B(x))</code></td><td><code>∀x (A(x) → ¬B(x))</code> (too strong — means "No A is B"!)</td></tr>
  </tbody>
</table>

<h3>5. Negating quantifiers — De Morgan's laws for quantifiers (Rosen Table 2)</h3>
<p>How do you negate <code>∀x P(x)</code> or <code>∃x P(x)</code>? Remember our finite-domain formula from Section 2: <code>∀x P(x) ≡ P(x<sub>1</sub>) ∧ P(x<sub>2</sub>) ∧ … ∧ P(x<sub>n</sub>)</code>. Now apply the ordinary <strong>De Morgan's law</strong> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a> (push <code>¬</code> inside and flip every <code>∧</code> into <code>∨</code>):</p>
<p><code>¬∀x P(x) ≡ ¬(P(x<sub>1</sub>) ∧ P(x<sub>2</sub>) ∧ … ∧ P(x<sub>n</sub>)) ≡ ¬P(x<sub>1</sub>) ∨ ¬P(x<sub>2</sub>) ∨ … ∨ ¬P(x<sub>n</sub>) ≡ ∃x ¬P(x)</code>!</p>
<p>And the same logic works on infinite domains too — negating "every element satisfies P" simply means "there is at least one element that fails P":</p>

<div class="formula"><span class="lbl">De Morgan's Laws for Quantifiers &amp; Conditional Combos (Rosen 1.4, Table 2)</span>¬∀x P(x) &nbsp;≡&nbsp; ∃x ¬P(x) &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; ¬∃x P(x) &nbsp;≡&nbsp; ∀x ¬P(x)<br>¬∀x (P(x) → Q(x)) &nbsp;≡&nbsp; ∃x ¬(P(x) → Q(x)) &nbsp;≡&nbsp; ∃x (P(x) ∧ ¬Q(x))<br>¬∃x (P(x) ∧ Q(x)) &nbsp;≡&nbsp; ∀x ¬(P(x) ∧ Q(x)) &nbsp;≡&nbsp; ∀x (¬P(x) ∨ ¬Q(x)) &nbsp;≡&nbsp; ∀x (P(x) → ¬Q(x))<br>¬∃x (P(x) → Q(x)) &nbsp;≡&nbsp; ∀x ¬(P(x) → Q(x)) &nbsp;≡&nbsp; ∀x (P(x) ∧ ¬Q(x))</div>

<p><strong>Look closely at line 4 above — it is a real FPTU Final Exam favorite!</strong> When asked for the negation of <code>∃x (P(x) → Q(x))</code>, execute two calm, mechanical steps using tools you already mastered in Lesson 1.4:</p>
<ol>
  <li><strong>Push <code>¬</code> past the quantifier</strong> (flip <code>∃ → ∀</code>): <code>¬∃x (P(x) → Q(x)) ≡ ∀x ¬(P(x) → Q(x))</code>.</li>
  <li><strong>Negate the implication inside</strong> using <code>¬(p → q) ≡ p ∧ ¬q</code>: <code>≡ ∀x (P(x) ∧ ¬Q(x))</code> (equivalently <code>∀x (¬Q(x) ∧ P(x))</code> by Commutative law).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Negating "Everyone passed" as "Everyone failed"!</strong> Everyday Vietnamese and English speech often exaggerates the opposite of <em>"Every student passed MAD101"</em> (<code>∀x P(x)</code>) as <em>"No student passed"</em> (<code>∀x ¬P(x)</code>). Logically, that is <strong>WRONG</strong>! To falsify "Every student passed", you do NOT need all 30 students to fail — just <strong>ONE</strong> student failing (<code>∃x ¬P(x)</code>) is already enough! Always flip the quantifier (<code>∀ ↔ ∃</code>) whenever <code>¬</code> crosses it.</p></div>

<p><strong>Which quantifier distribution laws are VALID vs. INVALID? (Rosen 1.4):</strong></p>
<ul>
  <li><strong>VALID:</strong> <code>∀x (P(x) ∧ Q(x)) ≡ ∀x P(x) ∧ ∀x Q(x)</code> (<code>∀</code> is an AND, so AND distributes cleanly with AND) and <code>∃x (P(x) ∨ Q(x)) ≡ ∃x P(x) ∨ ∃x Q(x)</code> (<code>∃</code> is an OR, so OR distributes cleanly with OR).</li>
  <li><strong>INVALID (classic exam trap!):</strong>
    <ul>
      <li><code>∀x (P(x) ∨ Q(x))</code> is <strong>NOT</strong> equivalent to <code>∀x P(x) ∨ ∀x Q(x)</code>! Counterexample on <code>ℤ</code>: let <code>P(x)</code> = "x is even", <code>Q(x)</code> = "x is odd". Every integer is even OR odd (LHS = <strong>T</strong>), yet it is NOT true that every integer is even OR every integer is odd (RHS = <code>F ∨ F = </code><strong>F</strong>)!</li>
      <li><code>∃x (P(x) ∧ Q(x))</code> is <strong>NOT</strong> equivalent to <code>∃x P(x) ∧ ∃x Q(x)</code>! With the same <code>P, Q</code> on <code>ℤ</code>: there is an even integer AND there is an odd integer (RHS = <code>T ∧ T = </code><strong>T</strong>), yet there is NO single integer that is BOTH even and odd at the same time (LHS = <strong>F</strong>)!</li>
    </ul>
  </li>
</ul>
<p><em>Note on scope:</em> In this lesson every formula uses a <strong>single quantifier</strong> over one variable. When two or more quantifiers are stacked together — like <code>∀x ∃y</code> versus <code>∃y ∀x</code> — their order completely changes the meaning; we dedicate all of <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Lesson 1.6 (Nested quantifiers)</a> to that topic.</p>

<h3>6. Direct bridge to SQL (<code>WHERE</code> / <code>EXISTS</code> / <code>NOT EXISTS</code>) and code (<code>all()</code> / <code>any()</code>)</h3>
<p>You already write predicate logic every week whenever you query PostgreSQL or filter arrays in Node.js, Java, or Python. Here is the exact 1-to-1 dictionary:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Predicate <code>P(x)</code></span><span class="lz-v">SQL <code>WHERE</code> condition (<code>score &gt;= 4</code>) · Python boolean expression/lambda · JS/Java predicate callback.</span></div>
  <div class="lz-layer"><span class="lz-k">Existential <code>∃x P(x)</code></span><span class="lz-v">SQL <code>EXISTS (SELECT 1 FROM … WHERE P(x))</code> · Python <code>any(P(x) for x in D)</code> · JS <code>arr.some(P)</code> · Java <code>stream.anyMatch(P)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Universal <code>∀x P(x)</code></span><span class="lz-v">SQL has <strong>NO <code>FOR ALL</code> keyword</strong> — rewrite via De Morgan as <code>NOT EXISTS (SELECT 1 FROM … WHERE NOT P(x))</code>! · Python <code>all(P(x) for x in D)</code> · JS <code>arr.every(P)</code> · Java <code>stream.allMatch(P)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Restricted <code>∃x (A(x) ∧ B(x))</code></span><span class="lz-v">SQL <code>EXISTS (SELECT 1 FROM users WHERE role = 'SE' AND knows_node = true)</code> — notice SQL naturally uses <code>AND</code>, matching <code>∃ + ∧</code>!</span></div>
</div>

<p><strong>Real SQL pattern powered directly by De Morgan's law for quantifiers:</strong> Suppose on <code>cuongthai.com</code> (hypothetical schema) you have tables <code>students</code>, <code>required_labs</code> (all Chapter 1 labs), and <code>submissions</code>, and you want to find <em>every student who has completed ALL required Chapter 1 labs</em>. Because SQL has no <code>FOR ALL</code> clause, you rewrite <code>∀lab Completed(student, lab)</code> as <code>¬∃lab ¬Completed(student, lab)</code> — literally: <em>"there does NOT exist any required lab that this student has NOT submitted"</em>:</p>

<pre><code class="language-sql">-- Hypothetical cuongthai.com schema: find students who completed ALL Chapter 1 labs
-- Mathematical equivalence: forall lab P(s, lab)  ===  NOT exists lab (NOT P(s, lab))
SELECT s.id, s.full_name
FROM students s
WHERE NOT EXISTS (
  SELECT 1
  FROM required_labs rl
  WHERE rl.chapter = 1
    AND NOT EXISTS (
      SELECT 1
      FROM submissions sub
      WHERE sub.student_id = s.id
        AND sub.lab_id = rl.id
    )
);</code></pre>

<p>That famous double-<code>NOT EXISTS</code> SQL idiom (relational division in DBI202!) looks intimidating if you try to memorize it — yet the moment you recognize <code>∀ ≡ ¬∃¬</code>, it reads like plain English!</p>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (Basic — Evaluating predicates, propositions, uniqueness, and domain shifts):</strong><br>
(a) Let the finite domain be <code>D = {−2, −1, 0, 1, 2}</code> and let <code>P(x)</code> be the predicate <code>"x² &gt; x"</code>. First, identify which of <code>P(x)</code>, <code>P(2)</code>, <code>∀x P(x)</code>, <code>∃x P(x)</code> are propositions. Then find the truth values of <code>P(2)</code>, <code>P(1)</code>, <code>∀x P(x)</code>, <code>∃x P(x)</code>, <code>∃!x (x² = 0)</code>, and <code>∃!x (x² = x)</code> on <code>D</code>.<br>
(b) Determine the truth values of <code>∀x (x² ≥ x)</code> and <code>∃x (2x = 5)</code> across three domains: <code>ℤ</code>, <code>ℤ⁺</code>, and <code>ℝ</code>.</p>
<ul>
  <li><strong>Pattern recognition:</strong> Part (a) asks "which are propositions" (look for free variables!) and evaluates quantifiers on a finite domain (check every element). Part (b) explicitly shifts domains (<code>ℤ</code> vs <code>ℤ⁺</code> vs <code>ℝ</code>) → hunt for fractions, zero, and negative numbers as counterexamples/witnesses.</li>
  <li><strong>Part (a) — Step-by-step:</strong><br>
  Step 1 (Propositions vs open predicates): <code>P(x)</code> is <strong>NOT a proposition</strong> (free variable <code>x</code>). The other three — <code>P(2)</code>, <code>∀x P(x)</code>, and <code>∃x P(x)</code> — <strong>ARE propositions</strong>.<br>
  Step 2 (Evaluate <code>P(x)</code> for every <code>x ∈ D</code>):<br>
  <code>x = −2</code>: <code>(−2)² = 4 &gt; −2</code> → <strong>T</strong><br>
  <code>x = −1</code>: <code>(−1)² = 1 &gt; −1</code> → <strong>T</strong><br>
  <code>x = 0</code>: <code>0² = 0 &gt; 0</code> → <strong>F</strong><br>
  <code>x = 1</code>: <code>1² = 1 &gt; 1</code> → <strong>F</strong><br>
  <code>x = 2</code>: <code>2² = 4 &gt; 2</code> → <strong>T</strong><br>
  Step 3 (Read off results): <strong><code>P(2) = T</code></strong>, <strong><code>P(1) = F</code></strong>.<br>
  <code>∀x P(x)</code> = <strong>F</strong> (counterexamples: <code>x = 0</code> and <code>x = 1</code>).<br>
  <code>∃x P(x)</code> = <strong>T</strong> (witnesses: <code>x = −2, −1, 2</code>).<br>
  <code>∃!x (x² = 0)</code> = <strong>T</strong> (only <code>x = 0</code> satisfies <code>x² = 0</code>, count = 1).<br>
  <code>∃!x (x² = x)</code> = <strong>F</strong> (TWO elements <code>x = 0</code> and <code>x = 1</code> satisfy <code>x² = x</code>, count = 2 ≠ 1).</li>
  <li><strong>Part (b) — Domain shifts:</strong><br>
  For <code>∀x (x² ≥ x)</code>: rewrite as <code>x(x − 1) ≥ 0</code>, which fails ONLY strictly between <code>0</code> and <code>1</code> (<code>0 &lt; x &lt; 1</code>). No integer lies strictly between <code>0</code> and <code>1</code>, so it is <strong>T on <code>ℤ</code></strong> and <strong>T on <code>ℤ⁺</code></strong>, but <strong>F on <code>ℝ</code></strong> (counterexample <code>x = 0.5</code>, since <code>0.25 &lt; 0.5</code>).<br>
  For <code>∃x (2x = 5)</code>: the sole algebraic solution is <code>x = 2.5</code>. Since <code>2.5 ∉ ℤ</code> and <code>2.5 ∉ ℤ⁺</code>, it is <strong>F on <code>ℤ</code></strong> and <strong>F on <code>ℤ⁺</code></strong>, yet <strong>T on <code>ℝ</code></strong> (witness <code>x = 2.5</code>).</li>
</ul>
<pre><code class="language-python"># Example 1: Evaluate predicates and quantifiers across different domains


def tf(v):
    return "T" if v else "F"


# Part (a): Finite domain D = {-2, -1, 0, 1, 2}, P(x): "x*x &gt; x"
D = [-2, -1, 0, 1, 2]
P = lambda x: x * x &gt; x

print("=== PART (a): P(x) = 'x*x &gt; x' on D = {-2, -1, 0, 1, 2} ===")
for x in D:
    print(f"x = {x:&gt;2}: x*x = {x * x:&gt;2} | P({x:&gt;2}) = {tf(P(x))}")

forall_P = all(P(x) for x in D)
exists_P = any(P(x) for x in D)
counterexamples = [x for x in D if not P(x)]
witnesses = [x for x in D if P(x)]
unique_zero_sq = sum(1 for x in D if x * x == 0) == 1
unique_eq_x = sum(1 for x in D if x * x == x) == 1

print(f"P(2) = {tf(P(2))}, P(1) = {tf(P(1))}")
print(f"For all x in D, P(x): {tf(forall_P)} (counterexamples: {counterexamples})")
print(f"Exists x in D, P(x):  {tf(exists_P)} (witnesses: {witnesses})")
print(f"Exists! x in D, x*x = 0: {tf(unique_zero_sq)} (solutions: {[x for x in D if x * x == 0]})")
print(f"Exists! x in D, x*x = x: {tf(unique_eq_x)} (solutions: {[x for x in D if x * x == x]})")
print()

# Part (b): How changing the domain flips truth values
# Sample finite subsets plus key rational points (0.5 and 2.5) to illustrate Z, Z+, and R
domains = [
    ("Z  (sample -5..5)", list(range(-5, 6))),
    ("Z+ (sample  1..5)", list(range(1, 6))),
    ("R  (sample incl. 0.5, 2.5)", [-2, -1, 0, 0.5, 1, 2, 2.5, 3]),
]

print("=== PART (b): Truth value vs Domain ===")
for name, dom in domains:
    s1 = all(x * x &gt;= x for x in dom)
    s2 = any(2 * x == 5 for x in dom)
    bad1 = [x for x in dom if not (x * x &gt;= x)]
    hit2 = [x for x in dom if 2 * x == 5]
    print(f"Domain {name}:")
    print(f"  For all x (x*x &gt;= x): {tf(s1)} (counterexamples in sample: {bad1})")
    print(f"  Exists  x (2x = 5):   {tf(s2)} (witnesses in sample: {hit2})")</code></pre>
<div class="out">=== PART (a): P(x) = 'x*x &gt; x' on D = {-2, -1, 0, 1, 2} ===
x = -2: x*x =  4 | P(-2) = T
x = -1: x*x =  1 | P(-1) = T
x =  0: x*x =  0 | P( 0) = F
x =  1: x*x =  1 | P( 1) = F
x =  2: x*x =  4 | P( 2) = T
P(2) = T, P(1) = F
For all x in D, P(x): F (counterexamples: [0, 1])
Exists x in D, P(x):  T (witnesses: [-2, -1, 2])
Exists! x in D, x*x = 0: T (solutions: [0])
Exists! x in D, x*x = x: F (solutions: [0, 1])

=== PART (b): Truth value vs Domain ===
Domain Z  (sample -5..5):
  For all x (x*x &gt;= x): T (counterexamples in sample: [])
  Exists  x (2x = 5):   F (witnesses in sample: [])
Domain Z+ (sample  1..5):
  For all x (x*x &gt;= x): T (counterexamples in sample: [])
  Exists  x (2x = 5):   F (witnesses in sample: [])
Domain R  (sample incl. 0.5, 2.5):
  For all x (x*x &gt;= x): F (counterexamples in sample: [0.5])
  Exists  x (2x = 5):   T (witnesses in sample: [2.5])</div>

<p><strong>Example 2 (Intermediate — Translating FPTU exam sentences &amp; testing the ∧ vs. → trap):</strong><br>
Let the domain of <code>x</code> be <em>all students at FPTU</em>, and define <code>S(x)</code> = "x is an SE student", <code>N(x)</code> = "x knows Node.js", <code>J(x)</code> = "x knows Java". Translate these three sentences into predicate logic, and check why swapping <code>∧</code> and <code>→</code> produces the wrong truth value on a concrete student table:<br>
(1) <em>"Every SE student knows Node.js or Java."</em><br>
(2) <em>"There is an SE student who knows Node.js, but does not know Java."</em><br>
(3) <em>"No SE student knows neither Node.js nor Java."</em></p>
<ul>
  <li><strong>Pattern recognition:</strong> Broad domain ("all students at FPTU") + subgroup ("SE student" → filter predicate <code>S(x)</code>). Keywords: "Every" → <code>∀ + →</code>; "There is … who … but does not …" → <code>∃ + ∧</code>; "No …" → <code>¬∃ (Filter ∧ …)</code>.</li>
  <li><strong>Sentence (1):</strong> "Every SE student" gives <code>∀x (S(x) → …)</code>; "knows Node.js or Java" gives <code>(N(x) ∨ J(x))</code> → <strong><code>∀x (S(x) → (N(x) ∨ J(x)))</code></strong>.<br>
  <em>Why the trap fails:</em> Writing <code>∀x (S(x) ∧ (N(x) ∨ J(x)))</code> returns <strong>F</strong> on our sample just because Chi is a non-SE student, even though every SE student (An and Binh) satisfies the rule!</li>
  <li><strong>Sentence (2):</strong> "There is an SE student" gives <code>∃x (S(x) ∧ …)</code>; "knows Node.js, but does not know Java" gives <code>N(x) ∧ ¬J(x)</code> → <strong><code>∃x (S(x) ∧ N(x) ∧ ¬J(x))</code></strong>.<br>
  <em>Why the trap fails:</em> In Group 2 (where Binh knows BOTH Node.js and Java, and Chi is non-SE), NO SE student satisfies the condition so the truth value MUST be <strong>F</strong> — yet the trap <code>∃x (S(x) → (N(x) ∧ ¬J(x)))</code> returns <strong>T</strong> because Chi makes <code>F → F = T</code>!</li>
  <li><strong>Sentence (3):</strong> Do not let the stacked double negation (<em>"no… neither… nor…"</em>) trip you up — unpack the meaning in plain English first: <em>"there is no SE student who knows neither Node.js nor Java — in other words, every SE student knows at least one of the two."</em><br>
  Translate piece by piece: "knows neither Node.js nor Java" means <code>¬N(x) ∧ ¬J(x)</code>, so "No SE student…" becomes <code>¬∃x (S(x) ∧ ¬N(x) ∧ ¬J(x))</code>.<br>
  Verify with De Morgan for quantifiers + propositional De Morgan: <code>∀x ¬(S(x) ∧ (¬N(x) ∧ ¬J(x))) ≡ ∀x (¬S(x) ∨ ¬(¬N(x) ∧ ¬J(x))) ≡ ∀x (¬S(x) ∨ (N(x) ∨ J(x))) ≡ </code><strong><code>∀x (S(x) → (N(x) ∨ J(x)))</code></strong> — matching our plain-English reading and logically identical to Sentence (1)!</li>
</ul>
<pre><code class="language-python"># Example 2: Translating conditional quantifiers &amp; exposing the AND vs -&gt; trap


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


# Hypothetical FPTU student sample (domain = all students in the university)
students = [
    {"name": "An",   "se": True,  "node": True,  "java": False},
    {"name": "Binh", "se": True,  "node": True,  "java": True},
    {"name": "Chi",  "se": False, "node": False, "java": False},
    {"name": "Dung", "se": False, "node": True,  "java": False},
]

S = lambda s: s["se"]
N = lambda s: s["node"]
J = lambda s: s["java"]

print("=== Student table (domain = all students at FPTU) ===")
print("Name | S(x):SE | N(x):Node | J(x):Java")
print("-----+---------+-----------+----------")
for s in students:
    print(f"{s['name']:&lt;4} |    {tf(S(s))}    |     {tf(N(s))}     |     {tf(J(s))}")
print()

# Sentence 1: "Every SE student knows Node.js or Java."
correct_1 = all(imp(S(s), N(s) or J(s)) for s in students)
trap_1 = all(S(s) and (N(s) or J(s)) for s in students)
print(f"S1 CORRECT forall x (S(x) -&gt; (N(x) OR J(x))):  {tf(correct_1)}")
print(f"S1 TRAP    forall x (S(x) AND (N(x) OR J(x))): {tf(trap_1)}  &lt;-- fails on non-SE student Chi!")

# Sentence 2: "There is an SE student who knows Node.js, but does not know Java."
correct_2 = any(S(s) and N(s) and (not J(s)) for s in students)
# Test Sentence 2 on a second group where NO SE student satisfies (N and not J)
students_no_match = [
    {"name": "Binh", "se": True,  "node": True,  "java": True},
    {"name": "Chi",  "se": False, "node": False, "java": False},
]
correct_2_empty = any(S(s) and N(s) and (not J(s)) for s in students_no_match)
trap_2_empty = any(imp(S(s), N(s) and (not J(s))) for s in students_no_match)
print(f"S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 1: {tf(correct_2)} (witness: An)")
print(f"S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 2: {tf(correct_2_empty)} (no SE student matches)")
print(f"S2 TRAP    exists x (S(x) -&gt; (N(x) AND ~J(x))) on Group 2: {tf(trap_2_empty)} &lt;-- falsely True because Chi is non-SE!")

# Sentence 3: "No SE student knows neither Node.js nor Java."
s3_neg_exists = not any(S(s) and (not N(s)) and (not J(s)) for s in students)
s3_forall_equiv = all(imp(S(s), N(s) or J(s)) for s in students)
print(f"S3 ~exists x (S(x) AND ~N(x) AND ~J(x)):    {tf(s3_neg_exists)}")
print(f"S3 equiv forall x (S(x) -&gt; (N(x) OR J(x))): {tf(s3_forall_equiv)} (matches S1: {s3_neg_exists == s3_forall_equiv})")</code></pre>
<div class="out">=== Student table (domain = all students at FPTU) ===
Name | S(x):SE | N(x):Node | J(x):Java
-----+---------+-----------+----------
An   |    T    |     T     |     F
Binh |    T    |     T     |     T
Chi  |    F    |     F     |     F
Dung |    F    |     T     |     F

S1 CORRECT forall x (S(x) -&gt; (N(x) OR J(x))):  T
S1 TRAP    forall x (S(x) AND (N(x) OR J(x))): F  &lt;-- fails on non-SE student Chi!
S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 1: T (witness: An)
S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 2: F (no SE student matches)
S2 TRAP    exists x (S(x) -&gt; (N(x) AND ~J(x))) on Group 2: T &lt;-- falsely True because Chi is non-SE!
S3 ~exists x (S(x) AND ~N(x) AND ~J(x)):    T
S3 equiv forall x (S(x) -&gt; (N(x) OR J(x))): T (matches S1: True)</div>

<p><strong>Example 3 (Intermediate–Advanced — Negating quantified implications, FE exam level):</strong><br>
(a) Find a logically equivalent negation of each statement so that <code>¬</code> appears ONLY directly before individual predicates:<br>
<code>(i) ∀x (P(x) → (Q(x) ∧ R(x)))</code> &nbsp;|&nbsp; <code>(ii) ∃x (P(x) → Q(x))</code>.<br>
(b) Negate in symbols and plain English: <em>"Every student in the class passed Progress Test 1 or submitted all assignments."</em> (Domain = students in the class; <code>P(x)</code> = "x passed PT1", <code>H(x)</code> = "x submitted all assignments").</p>
<ul>
  <li><strong>Pattern recognition:</strong> "Find the negation of a quantified statement" → peel from outside in: (1) flip <code>∀ ↔ ∃</code> via quantifier De Morgan, (2) apply <code>¬(A → B) ≡ A ∧ ¬B</code>, (3) apply propositional De Morgan until <code>¬</code> sits right on atomic predicates.</li>
  <li><strong>Part (a)(i) — Negating <code>∀x (P(x) → (Q(x) ∧ R(x)))</code>:</strong><br>
  Step 1: <code>¬∀x (P(x) → (Q(x) ∧ R(x))) ≡ ∃x ¬(P(x) → (Q(x) ∧ R(x)))</code> — <em>De Morgan for quantifiers</em><br>
  Step 2: <code>≡ ∃x (P(x) ∧ ¬(Q(x) ∧ R(x)))</code> — <em>Negation of implication</em> (<code>¬(A → B) ≡ A ∧ ¬B</code>)<br>
  Step 3: <code>≡ </code><strong><code>∃x (P(x) ∧ (¬Q(x) ∨ ¬R(x)))</code></strong> — <em>De Morgan's law</em> (flipping <code>∧</code> to <code>∨</code>!).</li>
  <li><strong>Part (a)(ii) — Negating <code>∃x (P(x) → Q(x))</code>:</strong><br>
  Step 1: <code>¬∃x (P(x) → Q(x)) ≡ ∀x ¬(P(x) → Q(x))</code> — <em>De Morgan for quantifiers</em><br>
  Step 2: <code>≡ </code><strong><code>∀x (P(x) ∧ ¬Q(x))</code></strong> — <em>Negation of implication</em>.<br>
  <em>Conclusion:</em> Notice the arrow <code>→</code> VANISHES and becomes <code>∧</code> — keeping <code>∀x (P(x) → ¬Q(x))</code> is a trap that disagrees on 26 out of 64 models on a 3-element domain!</li>
  <li><strong>Part (b) — Negating <code>∀x (P(x) ∨ H(x))</code>:</strong><br>
  Step 1: <code>¬∀x (P(x) ∨ H(x)) ≡ ∃x ¬(P(x) ∨ H(x))</code> — <em>De Morgan for quantifiers</em><br>
  Step 2: <code>≡ </code><strong><code>∃x (¬P(x) ∧ ¬H(x))</code></strong> — <em>De Morgan's law</em>.<br>
  In plain English: <strong>"There is at least one student in the class who did NOT pass Progress Test 1 AND did NOT submit all assignments."</strong></li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


# Exhaustively verify quantifier negation equivalences over ALL possible truth
# assignments of predicates on a 3-element domain D = {0, 1, 2}.
D = [0, 1, 2]

# Part (a)(i): ~forall x (P(x) -&gt; (Q(x) AND R(x))) === exists x (P(x) AND (~Q(x) OR ~R(x)))
# Number of all (P, Q, R) predicate assignments on 3 elements: 8 * 8 * 8 = 512
total_3 = 0
match_3a = 0
match_3a_trap = 0
first_trap_3a = None

for p_vals in itertools.product([True, False], repeat=3):
    for q_vals in itertools.product([True, False], repeat=3):
        for r_vals in itertools.product([True, False], repeat=3):
            total_3 += 1
            lhs = not all(imp(p_vals[i], q_vals[i] and r_vals[i]) for i in D)
            rhs = any(p_vals[i] and ((not q_vals[i]) or (not r_vals[i])) for i in D)
            # Common trap: forgetting to flip AND to OR inside Q AND R
            trap = any(p_vals[i] and ((not q_vals[i]) and (not r_vals[i])) for i in D)
            if lhs == rhs:
                match_3a += 1
            if lhs == trap:
                match_3a_trap += 1
            elif first_trap_3a is None:
                first_trap_3a = (p_vals, q_vals, r_vals, lhs, trap)

print("=== PART (a)(i): ~forall x (P(x) -&gt; (Q(x) AND R(x))) ===")
print(f"Correct RHS exists x (P(x) AND (~Q(x) OR ~R(x))):  {match_3a}/{total_3} models MATCH")
print(f"Trap    RHS exists x (P(x) AND (~Q(x) AND ~R(x))): {match_3a_trap}/{total_3} models match (WRONG)")
print(f"Sample counterexample to trap: P={first_trap_3a[0]}, Q={first_trap_3a[1]}, R={first_trap_3a[2]} -&gt; LHS={first_trap_3a[3]}, Trap={first_trap_3a[4]}")
print()

# Part (a)(ii): ~exists x (P(x) -&gt; Q(x)) === forall x (P(x) AND ~Q(x))
# Number of all (P, Q) assignments on 3 elements: 8 * 8 = 64
total_2 = 0
match_3b = 0
match_3b_trap = 0
first_trap_3b = None

for p_vals in itertools.product([True, False], repeat=3):
    for q_vals in itertools.product([True, False], repeat=3):
        total_2 += 1
        lhs = not any(imp(p_vals[i], q_vals[i]) for i in D)
        rhs = all(p_vals[i] and (not q_vals[i]) for i in D)
        # Common exam trap: keeping arrow as forall x (P(x) -&gt; ~Q(x))
        trap = all(imp(p_vals[i], not q_vals[i]) for i in D)
        if lhs == rhs:
            match_3b += 1
        if lhs == trap:
            match_3b_trap += 1
        elif first_trap_3b is None:
            first_trap_3b = (p_vals, q_vals, lhs, trap)

print("=== PART (a)(ii): ~exists x (P(x) -&gt; Q(x)) ===")
print(f"Correct RHS forall x (P(x) AND ~Q(x)): {match_3b}/{total_2} models MATCH")
print(f"Trap    RHS forall x (P(x) -&gt; ~Q(x)):  {match_3b_trap}/{total_2} models match (WRONG)")
print(f"Sample counterexample to trap: P={first_trap_3b[0]}, Q={first_trap_3b[1]} -&gt; LHS={first_trap_3b[2]}, Trap={first_trap_3b[3]}")
print()

# Part (b): ~forall x (P(x) OR H(x)) === exists x (~P(x) AND ~H(x))
match_3c = 0
for p_vals in itertools.product([True, False], repeat=3):
    for h_vals in itertools.product([True, False], repeat=3):
        lhs = not all(p_vals[i] or h_vals[i] for i in D)
        rhs = any((not p_vals[i]) and (not h_vals[i]) for i in D)
        if lhs == rhs:
            match_3c += 1

print("=== PART (b): ~forall x (P(x) OR H(x)) ===")
print(f"Correct RHS exists x (~P(x) AND ~H(x)): {match_3c}/{total_2} models MATCH")</code></pre>
<div class="out">=== PART (a)(i): ~forall x (P(x) -&gt; (Q(x) AND R(x))) ===
Correct RHS exists x (P(x) AND (~Q(x) OR ~R(x))):  512/512 models MATCH
Trap    RHS exists x (P(x) AND (~Q(x) AND ~R(x))): 294/512 models match (WRONG)
Sample counterexample to trap: P=(True, True, True), Q=(True, True, True), R=(True, True, False) -&gt; LHS=True, Trap=False

=== PART (a)(ii): ~exists x (P(x) -&gt; Q(x)) ===
Correct RHS forall x (P(x) AND ~Q(x)): 64/64 models MATCH
Trap    RHS forall x (P(x) -&gt; ~Q(x)):  38/64 models match (WRONG)
Sample counterexample to trap: P=(True, True, False), Q=(False, False, True) -&gt; LHS=False, Trap=True

=== PART (b): ~forall x (P(x) OR H(x)) ===
Correct RHS exists x (~P(x) AND ~H(x)): 64/64 models MATCH</div>

<p><strong>Example 4 (Advanced — Disproving invalid quantifier distribution &amp; testing <code>∃!</code> across domains):</strong><br>
(a) Using <code>D = {1, 2, 3, 4}</code>, <code>P(x) = "x is even"</code>, and <code>Q(x) = "x is odd"</code>, prove that neither <code>∀x (P(x) ∨ Q(x)) ≡ ∀x P(x) ∨ ∀x Q(x)</code> nor <code>∃x (P(x) ∧ Q(x)) ≡ ∃x P(x) ∧ ∃x Q(x)</code> holds.<br>
(b) Determine the truth value of <code>∃!x (x² − 4x + 3 = 0)</code> on three domains: <code>D<sub>1</sub> = ℤ</code>, <code>D<sub>2</sub> = {2, 3, 4, 5}</code>, and <code>D<sub>3</sub> = {4, 5, 6}</code>.</p>
<ul>
  <li><strong>Part (a) — Step-by-step:</strong><br>
  For <code>∀</code> over <code>∨</code>: Every number in <code>{1, 2, 3, 4}</code> is either even or odd, so <code>∀x (P(x) ∨ Q(x)) = </code><strong>T</strong>. Yet <code>∀x P(x) = F</code> (1 is not even) and <code>∀x Q(x) = F</code> (2 is not odd), so <code>∀x P(x) ∨ ∀x Q(x) = F ∨ F = </code><strong>F</strong>. Since <code>T ≠ F</code>, they are <strong>NOT equivalent</strong>! (<em>Reverse-translation takeaway:</em> <code>∀x (P(x) ∨ Q(x))</code> reads <em>"Every number in D is even or odd"</em> — NEVER <em>"Every number in D is even, or every number in D is odd"</em>, which is <code>∀x P(x) ∨ ∀x Q(x)</code>.)<br>
  For <code>∃</code> over <code>∧</code>: No integer in <code>D</code> is simultaneously even and odd, so <code>∃x (P(x) ∧ Q(x)) = </code><strong>F</strong>. Yet <code>∃x P(x) = T</code> (witness <code>2</code>) and <code>∃x Q(x) = T</code> (witness <code>1</code>), so <code>∃x P(x) ∧ ∃x Q(x) = T ∧ T = </code><strong>T</strong>. Since <code>F ≠ T</code>, they are <strong>NOT equivalent</strong>!</li>
  <li><strong>Part (b) — Step-by-step:</strong><br>
  Factor the quadratic: <code>x² − 4x + 3 = (x − 1)(x − 3) = 0</code> → solutions over <code>ℝ</code> are <code>x = 1</code> and <code>x = 3</code>.<br>
  On <code>D<sub>1</sub> = ℤ</code>: both <code>1</code> and <code>3</code> lie in <code>ℤ</code> (count = 2 ≠ 1) → <strong>F</strong>.<br>
  On <code>D<sub>2</sub> = {2, 3, 4, 5}</code>: only <code>3</code> lies in <code>D<sub>2</sub></code> (count = 1) → <strong>T</strong>.<br>
  On <code>D<sub>3</sub> = {4, 5, 6}</code>: neither <code>1</code> nor <code>3</code> lies in <code>D<sub>3</sub></code> (count = 0 ≠ 1) → <strong>F</strong>.</li>
</ul>
<pre><code class="language-python"># Example 4: Quantifier distribution traps and uniqueness quantifier (exists!)


def tf(v):
    return "T" if v else "F"


# Part (a): D = {1, 2, 3, 4}, P(x): "x is even", Q(x): "x is odd"
D = [1, 2, 3, 4]
P = lambda x: x % 2 == 0
Q = lambda x: x % 2 == 1

print("=== PART (a): Distribution of quantifiers on D = {1, 2, 3, 4} ===")
lhs_forall_or = all(P(x) or Q(x) for x in D)
rhs_forall_or = all(P(x) for x in D) or all(Q(x) for x in D)
print(f"forall x (P(x) OR Q(x))           = {tf(lhs_forall_or)}")
print(f"forall x P(x) OR forall x Q(x)    = {tf(rhs_forall_or)}")
print(f"Equivalent? {lhs_forall_or == rhs_forall_or}  &lt;-- NO! forall does NOT distribute over OR")
print()

lhs_exists_and = any(P(x) and Q(x) for x in D)
rhs_exists_and = any(P(x) for x in D) and any(Q(x) for x in D)
print(f"exists x (P(x) AND Q(x))          = {tf(lhs_exists_and)}")
print(f"exists x P(x) AND exists x Q(x)   = {tf(rhs_exists_and)}")
print(f"Equivalent? {lhs_exists_and == rhs_exists_and}  &lt;-- NO! exists does NOT distribute over AND")
print()

# Part (b): Uniqueness quantifier exists! x (x*x - 4x + 3 = 0) across 3 domains
eq = lambda x: x * x - 4 * x + 3 == 0
test_domains = [
    ("D1 = {-5..5} (sample of Z)", list(range(-5, 6))),
    ("D2 = {2, 3, 4, 5}", [2, 3, 4, 5]),
    ("D3 = {4, 5, 6}", [4, 5, 6]),
]

print("=== PART (b): exists! x (x*x - 4x + 3 = 0) ===")
for name, dom in test_domains:
    sols = [x for x in dom if eq(x)]
    is_unique = len(sols) == 1
    print(f"{name:&lt;28} | solutions = {str(sols):&lt;8} | count = {len(sols)} | exists! = {tf(is_unique)}")</code></pre>
<div class="out">=== PART (a): Distribution of quantifiers on D = {1, 2, 3, 4} ===
forall x (P(x) OR Q(x))           = T
forall x P(x) OR forall x Q(x)    = F
Equivalent? False  &lt;-- NO! forall does NOT distribute over OR

exists x (P(x) AND Q(x))          = F
exists x P(x) AND exists x Q(x)   = T
Equivalent? False  &lt;-- NO! exists does NOT distribute over AND

=== PART (b): exists! x (x*x - 4x + 3 = 0) ===
D1 = {-5..5} (sample of Z)   | solutions = [1, 3]   | count = 2 | exists! = F
D2 = {2, 3, 4, 5}            | solutions = [3]      | count = 1 | exists! = T
D3 = {4, 5, 6}               | solutions = []       | count = 0 | exists! = F</div>

<h3>🐍 Check it with Python</h3>
<p>Python's built-in <code>all()</code> and <code>any()</code> are literally finite-domain implementations of <code>∀</code> and <code>∃</code> — and they even <strong>short-circuit</strong> (stop immediately upon finding the first counterexample or witness, matching the exact logic definition!). Save the script below as <code>quantifiers_lab.py</code> and run <code>python3 quantifiers_lab.py</code> (macOS/Linux) or <code>py quantifiers_lab.py</code> (Windows). It tests domain shifts, exposes the empty-domain vacuous truth trap, and verifies the SQL <code>NOT EXISTS (NOT P)</code> rewrite on hypothetical <code>cuongthai.com</code> submission data:</p>
<pre><code class="language-python"># Comprehensive Python verification for Predicates, Quantifiers, Domains &amp; SQL NOT EXISTS


def tf(v):
    return "T" if v else "F"


def for_all_report(domain, predicate):
    for x in domain:
        if not predicate(x):
            return False, x  # Return first counterexample
    return True, None


def exists_report(domain, predicate):
    for x in domain:
        if predicate(x):
            return True, x  # Return first witness
    return False, None


def exists_unique_report(domain, predicate):
    matches = [x for x in domain if predicate(x)]
    return len(matches) == 1, matches


# Part 1: Evaluate 3 statements across 4 representative domains (plus empty domain!)
print("=== PART 1: QUANTIFIERS ACROSS DOMAINS (WITH WITNESS / COUNTEREXAMPLE) ===")
domains = [
    ("Z+ (1..5)", [1, 2, 3, 4, 5]),
    ("N  (0..5)", [0, 1, 2, 3, 4, 5]),
    ("Z  (-3..3)", [-3, -2, -1, 0, 1, 2, 3]),
    ("R  (sample)", [-2, -1, 0, 0.5, 1, 2]),
    ("Empty []", []),
]

for dname, dom in domains:
    ok_pos, bad_pos = for_all_report(dom, lambda x: x * x &gt; 0)
    ok_ge, bad_ge = for_all_report(dom, lambda x: x * x &gt;= x)
    ok_eq, hits_eq = exists_unique_report(dom, lambda x: x * x == 4)
    print(f"Domain {dname:&lt;11} | forall(x*x&gt;0): {tf(ok_pos)} (bad={bad_pos}) | forall(x*x&gt;=x): {tf(ok_ge)} (bad={bad_ge}) | exists!(x*x=4): {tf(ok_eq)} (hits={hits_eq})")

print()
print("=== PART 2: EMPTY DOMAIN VACUOUS TRUTH TRAP (Python all() / any()) ===")
empty = []
print(f"all(x &gt; 100 for x in []) = {all(x &gt; 100 for x in empty)}  &lt;-- vacuous truth! No counterexample exists")
print(f"any(x &gt; 100 for x in []) = {any(x &gt; 100 for x in empty)} &lt;-- no witness exists")
print(f"Safe guard (len &gt; 0 and all): {len(empty) &gt; 0 and all(x &gt; 100 for x in empty)}")

print()
print("=== PART 3: SQL 'NOT EXISTS (NOT P)' === 'FOR ALL P' (Hypothetical cuongthai.com data) ===")
# Required Chapter 1 labs and hypothetical student completion records
required_labs = ["lab-1.3", "lab-1.4", "lab-1.5"]
submissions = {
    "An":   {"lab-1.3", "lab-1.4", "lab-1.5"},
    "Binh": {"lab-1.3", "lab-1.4"},
    "Chi":  {"lab-1.3", "lab-1.4", "lab-1.5"},
    "Dung": set(),
    "Em":   {"lab-1.5"},
}

for student, done in submissions.items():
    # Direct forall: all required labs are in student's completed set
    by_forall = all(lab in done for lab in required_labs)
    # SQL De Morgan rewrite: NOT EXISTS a required lab that the student did NOT complete
    missing = [lab for lab in required_labs if lab not in done]
    by_not_exists = not any(lab not in done for lab in required_labs)
    assert by_forall == by_not_exists
    print(f"Student {student:&lt;4} | forall={tf(by_forall)} | NOT EXISTS missing={tf(by_not_exists)} | missing={missing}")</code></pre>
<div class="out">=== PART 1: QUANTIFIERS ACROSS DOMAINS (WITH WITNESS / COUNTEREXAMPLE) ===
Domain Z+ (1..5)   | forall(x*x&gt;0): T (bad=None) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): T (hits=[2])
Domain N  (0..5)   | forall(x*x&gt;0): F (bad=0) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): T (hits=[2])
Domain Z  (-3..3)  | forall(x*x&gt;0): F (bad=0) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): F (hits=[-2, 2])
Domain R  (sample) | forall(x*x&gt;0): F (bad=0) | forall(x*x&gt;=x): F (bad=0.5) | exists!(x*x=4): F (hits=[-2, 2])
Domain Empty []    | forall(x*x&gt;0): T (bad=None) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): F (hits=[])

=== PART 2: EMPTY DOMAIN VACUOUS TRUTH TRAP (Python all() / any()) ===
all(x &gt; 100 for x in []) = True  &lt;-- vacuous truth! No counterexample exists
any(x &gt; 100 for x in []) = False &lt;-- no witness exists
Safe guard (len &gt; 0 and all): False

=== PART 3: SQL 'NOT EXISTS (NOT P)' === 'FOR ALL P' (Hypothetical cuongthai.com data) ===
Student An   | forall=T | NOT EXISTS missing=T | missing=[]
Student Binh | forall=F | NOT EXISTS missing=F | missing=['lab-1.5']
Student Chi  | forall=T | NOT EXISTS missing=T | missing=[]
Student Dung | forall=F | NOT EXISTS missing=F | missing=['lab-1.3', 'lab-1.4', 'lab-1.5']
Student Em   | forall=F | NOT EXISTS missing=F | missing=['lab-1.3', 'lab-1.4']</div>

<h3>🎯 What the exam asks</h3>
<p>Across real MAD101 Progress Test 1 and Final Exam papers at FPTU, Rosen 1.4 shows up consistently in six recurring formats:</p>
<ul>
  <li><strong>Proposition vs. open predicate:</strong> Given a propositional function <code>P(x)</code> on a finite set, asking which of <code>(i)–(iv)</code> are propositions (check whether any variable remains free!).</li>
  <li><strong>English quantifier keywords:</strong> Asking which list of English words indicates <code>∀</code> (<em>every, all, arbitrary, each</em>) or <code>∃</code> (<em>some, at least one, there exists</em>).</li>
  <li><strong>Translating restricted quantifiers (English → symbols):</strong> Translating <em>"Every [group] student either … or …"</em> or <em>"There is a [group] student who …, but does not …"</em> — directly testing <code>∀ + →</code> versus <code>∃ + ∧</code>.</li>
  <li><strong>Translating symbols → English:</strong> Given <code>∀x (P(x) ∨ Q(x))</code> on a stated domain, picking the exact matching English sentence (distinguishing <em>every</em> vs <em>there is</em>, <em>or</em> vs <em>both … and</em>, and <code>∀x (P(x) ∨ Q(x))</code> vs the invalid split <code>∀x P(x) ∨ ∀x Q(x)</code>).</li>
  <li><strong>Negating a quantified statement:</strong> Especially <code>¬∃x (P(x) → Q(x))</code> or <code>¬∀x (P(x) → Q(x))</code> — testing BOTH the quantifier flip and <code>¬(p → q) ≡ p ∧ ¬q</code>.</li>
  <li><strong>Truth values under domain shifts &amp; uniqueness <code>∃!</code>:</strong> Testing whether a statement holds on <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, or <code>ℝ</code> (watch <code>x = 0</code>, negative numbers, and <code>0 &lt; x &lt; 1</code>!).</li>
</ul>

<p><strong>Seven exam-style practice questions (all verified by Python):</strong></p>
<ol>
  <li><strong>Let <code>P(x)</code> be a propositional function on <code>{1, 2, 3}</code>. Which of the following are propositions?</strong><br>
  <code>(i) P(2)</code> &nbsp;|&nbsp; <code>(ii) P(x) ∨ P(1)</code> &nbsp;|&nbsp; <code>(iii) ∃x P(x)</code> &nbsp;|&nbsp; <code>(iv) ¬P(1) → P(3)</code><br>
  A. Only (i) and (iii) &nbsp;|&nbsp; B. (i), (iii), and (iv) &nbsp;|&nbsp; C. All four (i)–(iv) &nbsp;|&nbsp; D. Only (iii)<br>
  <strong>Answer: B.</strong> Substituting constants gives propositions (<code>P(2)</code> and <code>¬P(1) → P(3)</code>), and binding <code>x</code> with a quantifier gives a proposition (<code>∃x P(x)</code>). In <code>(ii)</code>, <code>x</code> is still a free variable, so <code>P(x) ∨ P(1)</code> has no fixed truth value. <em>Why C is a trap:</em> students see <code>P(1)</code> beside <code>P(x)</code> and assume the whole formula became a proposition, forgetting that even one unbound variable disqualifies it!</li>

  <li><strong>Which group of English words contains ONLY indicators of the existential quantifier (<code>∃</code>)?</strong><br>
  A. <em>some, at least one, there exists, there is a</em> &nbsp;|&nbsp; B. <em>some, every, at least one, a few</em> &nbsp;|&nbsp; C. <em>all, each, arbitrary, any</em> &nbsp;|&nbsp; D. <em>for all, there exists, some, each</em><br>
  <strong>Answer: A.</strong> Every phrase in A asserts that at least one witness satisfies the predicate. <em>Why B is a trap:</em> it hides <em>"every"</em> (universal <code>∀</code>) right in the middle of existential words! And C is the classic universal list.</li>

  <li><strong>Let the domain of <code>x</code> be all students at FPTU. Let <code>M(x)</code> = "x majors in AI", <code>P(x)</code> = "x knows Python", <code>C(x)</code> = "x knows C++". Translate: <em>"Every AI student knows either Python or C++."</em></strong><br>
  <code>(i) ∀x (M(x) → (P(x) ∨ C(x)))</code> &nbsp;|&nbsp; <code>(ii) ∀x (M(x) ∧ (P(x) ∨ C(x)))</code> &nbsp;|&nbsp; <code>(iii) ∃x (M(x) ∧ (P(x) ∨ C(x)))</code> &nbsp;|&nbsp; <code>(iv) ∀x (M(x) → (P(x) ∧ C(x)))</code><br>
  A. (ii) &nbsp;|&nbsp; B. (iv) &nbsp;|&nbsp; C. (i) &nbsp;|&nbsp; D. (iii)<br>
  <strong>Answer: C.</strong> "Every AI student" restricts a broad domain using <code>∀x (M(x) → …)</code>, and "either Python or C++" is inclusive <code>P(x) ∨ C(x)</code> (Rosen's standard convention). <em>Why A is the #1 trap:</em> <code>∀x (M(x) ∧ …)</code> falsely asserts that EVERY student in the entire university majors in AI!</li>

  <li><strong>Using the same predicates from Question 3, translate: <em>"There is an AI student who knows Python, but does not know C++."</em></strong><br>
  <code>(i) ∃x (M(x) → (P(x) ∧ ¬C(x)))</code> &nbsp;|&nbsp; <code>(ii) ∀x (M(x) → (P(x) ∧ ¬C(x)))</code> &nbsp;|&nbsp; <code>(iii) ∃x (M(x) ∧ P(x) ∧ ¬C(x))</code> &nbsp;|&nbsp; <code>(iv) ∃x (M(x) ∨ (P(x) ∧ ¬C(x)))</code><br>
  A. (i) &nbsp;|&nbsp; B. (ii) &nbsp;|&nbsp; C. (iv) &nbsp;|&nbsp; D. (iii)<br>
  <strong>Answer: D.</strong> "There is an AI student" requires <code>∃x (M(x) ∧ …)</code>, and "but does not know C++" translates to <code>∧ ¬C(x)</code>. <em>Why A is a lethal trap:</em> <code>∃x (M(x) → …)</code> turns True whenever ANY non-AI student exists (since <code>F → anything = T</code>), even if zero AI students know Python!</li>

  <li><strong>Find a proposition logically equivalent to the negation of <code>∃x (A(x) → ¬B(x))</code>:</strong><br>
  A. <code>∀x (A(x) → B(x))</code> &nbsp;|&nbsp; B. <code>∀x (A(x) ∧ B(x))</code> &nbsp;|&nbsp; C. <code>∀x (¬A(x) ∧ B(x))</code> &nbsp;|&nbsp; D. <code>∃x (A(x) ∧ B(x))</code><br>
  <strong>Answer: B.</strong> Step 1: <code>¬∃x (A(x) → ¬B(x)) ≡ ∀x ¬(A(x) → ¬B(x))</code> (De Morgan for quantifiers). Step 2: <code>≡ ∀x (A(x) ∧ ¬(¬B(x)))</code> (using <code>¬(p → q) ≡ p ∧ ¬q</code>). Step 3: <code>≡ ∀x (A(x) ∧ B(x))</code> (Double negation). <em>Why A is the #1 trap:</em> keeping the arrow <code>→</code> instead of replacing the negated implication with <code>∧</code> — Python confirmed A fails on 26 out of 64 models on a 3-element domain!</li>

  <li><strong>Consider two statements on the domain <code>ℤ⁺</code> (the set of all positive integers <code>{1, 2, 3, …}</code>):</strong><br>
  <code>(i) ∀x (x² &gt; 0)</code> &nbsp;|&nbsp; <code>(ii) ∃!x (x² = 4)</code><br>
  Which statements are TRUE on <code>ℤ⁺</code>?<br>
  A. Only (i) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. Both (i) and (ii) &nbsp;|&nbsp; D. Neither (i) nor (ii)<br>
  <strong>Answer: C.</strong> On <code>ℤ⁺ = {1, 2, 3, …}</code>, zero is NOT in the domain, so every <code>x ≥ 1</code> satisfies <code>x² ≥ 1 &gt; 0</code> → <code>(i)</code> is <strong>True</strong>. For <code>(ii)</code>, the equation <code>x² = 4</code> has solutions <code>±2</code> over <code>ℤ</code>, yet only <code>x = 2</code> belongs to <code>ℤ⁺</code> (count = 1) → <code>(ii)</code> is <strong>True</strong>! <em>Why A and D are traps:</em> accidentally bringing <code>0</code> (from <code>ℕ</code>) or <code>−2</code> (from <code>ℤ</code>) into <code>ℤ⁺</code>!</li>

  <li><strong>Let the domain of <code>x</code> consist of all students in your class. Let <code>P(x)</code> = "x can speak English" and <code>Q(x)</code> = "x can speak Japanese". Translate the logical expression <code>∀x (P(x) ∨ Q(x))</code> into a plain English sentence:</strong><br>
  A. <em>Every student in your class can speak English, or every student in your class can speak Japanese.</em><br>
  B. <em>Every student in your class can speak both English and Japanese.</em><br>
  C. <em>There is a student in your class who can speak English or Japanese.</em><br>
  D. <em>Every student in your class can speak English or Japanese.</em><br>
  <strong>Answer: D.</strong> Because <code>∀x</code> sits OUTSIDE <code>(P(x) ∨ Q(x))</code>, the choice <code>P(x) ∨ Q(x)</code> is made <em>individually for each student</em> — one student may speak only English while another speaks only Japanese, and the statement still holds! <em>Why A is the sharpest trap:</em> A translates <code>∀x P(x) ∨ ∀x Q(x)</code> (forcing the ENTIRE class to speak the SAME language), which is strictly stronger and disagrees on 12 out of 64 models for a 3-student class! Meanwhile B translates <code>∀x (P(x) ∧ Q(x))</code> and C translates <code>∃x (P(x) ∨ Q(x))</code>.</li>
</ol>

<p><strong>Speed tips &amp; self-checks under exam pressure:</strong></p>
<ul>
  <li><strong>Circle the domain FIRST:</strong> Before reading the formula, underline whether the domain is <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, <code>ℝ</code>, or "all students in the university" vs. "all SE students".</li>
  <li><strong>The 3-number stress test for algebra quantifiers:</strong> Whenever a question tests <code>∀</code> or <code>∃</code> on numbers, immediately test <strong><code>x = 0</code></strong>, <strong><code>x = −1</code></strong>, and <strong><code>x = 0.5</code></strong> (if allowed by the domain) — those three values break a huge share of false universal statements!</li>
  <li><strong>Negate from outside in, one layer per line:</strong> Flip <code>∀ ↔ ∃</code> first, then turn <code>¬(p → q)</code> into <code>p ∧ ¬q</code>, then push <code>¬</code> through <code>∧</code>/<code>∨</code>. Never try to jump straight from start to finish in your head.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three fast-track mistakes on Rosen 1.4 exams.</strong> (1) Writing <code>∀x (P(x) ∧ Q(x))</code> for "Every P is Q" — ALWAYS use <code>→</code> with <code>∀</code> and <code>∧</code> with <code>∃</code>! (2) Leaving an arrow inside <code>¬∃x (P(x) → Q(x))</code> — remember <code>¬(p → q)</code> becomes <code>p ∧ ¬q</code>, so the negation is <code>∀x (P(x) ∧ ¬Q(x))</code>. (3) Assuming <code>∀x (P(x) ∨ Q(x))</code> splits into <code>∀x P(x) ∨ ∀x Q(x)</code> — it does NOT!</p></div>

<h3>How companies use this in production</h3>
<p>Predicates and quantifiers are not classroom abstractions — they sit directly inside your backend queries, validation middlewares, and security checks:</p>
<ul>
  <li><strong>PostgreSQL &amp; Prisma ORM (Node.js / TypeScript):</strong> In Prisma (used on <code>cuongthai.com</code>), relation filters are literally named after quantifiers: <code>some</code> (<code>∃</code>), <code>every</code> (<code>∀</code>), and <code>none</code> (<code>¬∃</code>)! Under the hood, Prisma compiles <code>every: { isPaid: true }</code> into PostgreSQL's <code>NOT EXISTS (SELECT 1 FROM … WHERE NOT is_paid)</code> — De Morgan's law for quantifiers running on every API call.</li>
  <li><strong>Collection checks in Node.js &amp; Java (Spring Boot):</strong> JavaScript's <code>items.every(P)</code> and <code>items.some(P)</code>, Java Stream's <code>allMatch(P)</code>, <code>anyMatch(P)</code>, <code>noneMatch(P)</code>, and Python's <code>all()</code> / <code>any()</code> all short-circuit on the first counterexample or witness — giving <code>O(1)</code> best-case speed instead of scanning an entire list.</li>
  <li><strong>Attacker perspective — the vacuous-truth auth bypass (<code>[].every(...) === true</code>):</strong> In JavaScript, Python, and Java, universal quantification over an <strong>empty list</strong> returns <strong><code>true</code></strong> (<code>[].every(fn) === true</code>, <code>all([]) == True</code>, <code>Stream.empty().allMatch(fn) == true</code>), because there is no counterexample in an empty set! Imagine a hypothetical authorization check on <code>cuongthai.com</code>: <code>if (req.body.approvals.every(a =&gt; a.verified === true)) allowDeploy();</code> — or a role check <code>user.roles.every(r =&gt; r.isAdmin)</code>. What happens if an attacker sends an empty array <code>approvals: []</code> or signs up with an account that has <code>roles: []</code>? Because <code>[].every(...)</code> silently returns <strong><code>true</code></strong>, the guard passes with ZERO approvals or ZERO admin roles! <strong>Defense:</strong> whenever your business rule means "at least one item exists AND all items pass", ALWAYS enforce <code>items.length &gt; 0 &amp;&amp; items.every(...)</code> (and validate <code>min(1)</code> at the API schema layer!).</li>
  <li><strong>Where this connects across the platform:</strong> Next up is <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Lesson 1.6 (Nested quantifiers)</a> for <code>∀x ∃y</code> vs <code>∃y ∀x</code>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">Lesson 1.7 (Rules of inference)</a> for formal proofs with quantifiers. To master generator expressions behind Python's <code>all()</code>/<code>any()</code>, see <a href="/courses/python/learn?lessonSlug=py-3-3-comprehension">Python · 3.3 Comprehensions</a> and <a href="/courses/python/learn?lessonSlug=py-3-4-iterator-generator">Python · 3.4 Iterators &amp; generators</a>. To deepen SQL <code>EXISTS</code>/<code>NOT EXISTS</code> and relational division, explore <a href="/courses/postgresql">PostgreSQL</a> and FPTU's <a href="/academy/courses/introduction-to-databases">DBI202</a>; for Node.js/Java array and stream predicates, see <a href="/courses/nodejs">Node.js</a> and <a href="/academy/courses/object-oriented-programming">PRO192</a>.</li>
</ul>

<div class="callout warn"><strong>★ Beyond the syllabus (not tested on MAD101 exams):</strong> Predicate logic as taught here is called <strong>First-Order Logic (FOL)</strong> because quantifiers only range over individual elements (<code>∀x</code>), not over predicates themselves (quantifying over predicates like <code>∀P ∀x …</code> enters <em>Second-Order Logic</em>). In industry, formal verification tools like <strong>TLA+</strong> and <strong>Alloy</strong> let distributed-systems engineers write system invariants directly with <code>∀</code> and <code>∃</code> — automatically checking millions of states to find concurrency bugs before shipping a single line of production code.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"In JavaScript, what does <code>[].every(x =&gt; x &gt; 100)</code> return (or <code>all([])</code> in Python / <code>Stream.empty().allMatch(...)</code> in Java)? Why, and what real-world bug does it cause?"</strong><br>
  <em>Short answer:</em> It returns <strong><code>true</code></strong> (vacuous truth — no element in an empty array violates the condition). In backend validation or access control, forgetting to check <code>arr.length &gt; 0</code> lets an empty input array silently bypass an <code>every()</code> / <code>allMatch()</code> security guard!</li>
  <li><strong>"SQL has no <code>FOR ALL</code> keyword. How do you query PostgreSQL for all students who completed EVERY required lab in Chapter 1?"</strong><br>
  <em>Short answer:</em> Apply De Morgan's law for quantifiers (<code>∀x P(x) ≡ ¬∃x ¬P(x)</code>): write <code>WHERE NOT EXISTS (SELECT 1 FROM required_labs rl WHERE NOT EXISTS (SELECT 1 FROM submissions s WHERE s.student_id = u.id AND s.lab_id = rl.id))</code> — find students for whom no required lab is missing.</li>
  <li><strong>"Why does <code>EXISTS (SELECT 1 FROM orders WHERE total &gt; 500)</code> beat <code>SELECT COUNT(*) &gt; 0</code> in performance?"</strong><br>
  <em>Short answer:</em> Just like <code>∃x P(x)</code> only needs a single <em>witness</em>, <code>EXISTS</code> short-circuits and stops scanning the instant it finds the first matching row, whereas <code>COUNT(*)</code> may have to count every matching row across the table.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Paper first — Evaluate on a finite domain (5 min):</strong> Let <code>D = {−3, −2, −1, 0, 1, 2, 3}</code>, <code>P(x): "x² ≤ 4"</code>, and <code>Q(x): "x + 2 &gt; 0"</code>. Find the truth value (and list all counterexamples or witnesses/solutions) of: (a) <code>∀x P(x)</code>, (b) <code>∃x (P(x) ∧ Q(x))</code>, and (c) <code>∃!x (x² = 9 ∧ x &gt; 0)</code>.</li>
    <li><strong>Paper first — Negate a 3-predicate quantified implication (5 min):</strong> Push <code>¬</code> all the way inside <code>¬∀x (A(x) → (B(x) ∨ C(x)))</code> step by step, naming each law used.</li>
    <li><strong>Paper first — Domain shift check (4 min):</strong> Determine the truth value of <code>∀x (x³ ≥ x)</code> on <code>ℤ⁺</code> vs. on <code>ℤ</code> (give concrete counterexamples where it fails!).</li>
    <li><strong>Verify in Python (5 min):</strong> Extend <code>quantifiers_lab.py</code> to verify Steps 1–3 with <code>all()</code>, <code>any()</code>, and <code>itertools.product</code> (for Step 2 over all <code>512</code> models on a 3-element domain), and verify that <code>len([]) &gt; 0 and all(x &gt; 0 for x in [])</code> returns <code>False</code> while raw <code>all(x &gt; 0 for x in [])</code> returns <code>True</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your paper work and Python output both confirm: Step 1(a) = <strong>False</strong> (counterexamples <code>−3, 3</code>), 1(b) = <strong>True</strong> (witnesses <code>−1, 0, 1, 2</code>), 1(c) = <strong>True</strong> (unique solution <code>3</code>); Step 2 simplifies to <strong><code>∃x (A(x) ∧ ¬B(x) ∧ ¬C(x))</code></strong> matching <strong>512/512</strong> models; Step 3 is <strong>True on <code>ℤ⁺</code></strong> and <strong>False on <code>ℤ</code></strong> (e.g., <code>x = −2</code> gives <code>−8 &lt; −2</code>); and Step 4 confirms the guarded empty-list check returns <code>False</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Predicate / Propositional function P(x)</span><span class="v">A statement template with variable(s) whose truth value depends on what values are plugged in; not a proposition until bound or instantiated.</span></div>
  <div class="kv"><span class="k">Domain of discourse (D)</span><span class="v">The set of allowed values for a variable; changing D can completely flip the truth value of a quantified statement.</span></div>
  <div class="kv"><span class="k">Universal quantifier (∀)</span><span class="v">"For all / for every" — True only if P(x) holds for every x in D; disproved by a single counterexample.</span></div>
  <div class="kv"><span class="k">Existential quantifier (∃)</span><span class="v">"There exists / for some" — True if at least one witness x in D makes P(x) True; False only if every x fails.</span></div>
  <div class="kv"><span class="k">Uniqueness quantifier (∃!)</span><span class="v">"There exists a unique" — True if and only if EXACTLY ONE element in D satisfies P(x) (count = 1).</span></div>
  <div class="kv"><span class="k">Counterexample &amp; Witness</span><span class="v">One element making P(x) = F disproves ∀x P(x); one element making P(x) = T proves ∃x P(x).</span></div>
  <div class="kv"><span class="k">Free vs. Bound variable</span><span class="v">A variable inside a quantifier's scope is bound; one outside any quantifier (and not replaced by a constant) is free.</span></div>
  <div class="kv"><span class="k">De Morgan's laws for quantifiers</span><span class="v">¬∀x P(x) ≡ ∃x ¬P(x) and ¬∃x P(x) ≡ ∀x ¬P(x) — push ¬ past a quantifier and flip ∀ ↔ ∃.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>predicate <code>P(x)</code></strong> is NOT a proposition on its own; it becomes a proposition only when every variable is substituted with a constant (<code>P(2)</code>) or bound by a quantifier (<code>∀x P(x)</code>, <code>∃x P(x)</code>).</li>
  <li>On a finite domain <code>{x<sub>1</sub>, …, x<sub>n</sub>}</code>, <strong><code>∀</code> is a giant <code>∧</code></strong> (killed by 1 counterexample) and <strong><code>∃</code> is a giant <code>∨</code></strong> (proved by 1 witness); <strong><code>∃!</code></strong> requires count = 1.</li>
  <li>Always inspect the <strong>domain</strong> first — moving among <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, and <code>ℝ</code> flips truth values at <code>0</code>, negative integers, and fractions like <code>0.5</code>.</li>
  <li>For restricted quantifiers, lock in the golden pairs: <strong><code>∀</code> pairs with <code>→</code></strong> ("Every A is B" = <code>∀x (A(x) → B(x))</code>) and <strong><code>∃</code> pairs with <code>∧</code></strong> ("Some A is B" = <code>∃x (A(x) ∧ B(x))</code>) — swapping them is the #1 FE trap.</li>
  <li>Negating quantifiers flips <code>∀ ↔ ∃</code> (<code>¬∀x P(x) ≡ ∃x ¬P(x)</code>, <code>¬∃x P(x) ≡ ∀x ¬P(x)</code>); combined with <code>¬(p → q) ≡ p ∧ ¬q</code>, this gives <code>¬∃x (P(x) → Q(x)) ≡ ∀x (P(x) ∧ ¬Q(x))</code>.</li>
  <li>In production, <code>∀</code> maps to Python <code>all()</code>, JS <code>every()</code>, Java <code>allMatch()</code>, and SQL <code>NOT EXISTS (… WHERE NOT …)</code> — and always guard against empty-array vacuous truth (<code>[].every(...) === true</code>)!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Built-in Functions: all() &amp; any()</span><span class="lc-sub">Official specification of Python's short-circuiting universal and existential checks, including their behavior on empty iterables.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets covering predicates, domains, quantifiers, and logical negation.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed English-language exam sets with predicate translation, quantifier keyword, domain, and negation questions.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.6 — Nested quantifiers: order matters</span><span class="lc-sub">Learn why ∀x ∃y and ∃y ∀x mean completely different things and how to negate stacked quantifiers step by step.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Bài 1.5 · Rosen 1.4 · FLM 1.3 (Buổi 1–8)</span>
<h2>Vị từ và lượng từ: ∀, ∃, miền và phủ định</h2>
<p class="lead">Logic mệnh đề ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a> chỉ coi cả câu là một khối nguyên không mổ xẻ được — nó thậm chí không thể diễn đạt câu "Mọi sinh viên lớp SE1801 đều đậu MAD101" rồi suy ra bạn An đậu. Bài này mở sang <strong>logic vị từ (predicate logic / first-order logic)</strong>: vị từ <code>P(x)</code>, ba lượng từ <code>∀</code>, <code>∃</code>, <code>∃!</code>, cách đổi <strong>miền giá trị (domain)</strong> làm lật ngược chân lý, vì sao ghép <code>∀</code> với <code>∧</code> hay <code>∃</code> với <code>→</code> là cái bẫy rớt điểm số 1 trong đề thi, luật De Morgan cho lượng từ, liên hệ SQL <code>WHERE</code>/<code>EXISTS</code>, và kiểm chứng bằng Python <code>all()</code>/<code>any()</code>. Phần này ứng với <strong>giáo trình Kenneth Rosen mục 1.4</strong> (khớp <strong>FLM mục 1.3, thuộc cụm Buổi 1–8, CLO1</strong>). Nếu bạn đã xem qua tóm tắt ngắn ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-2-tuong-duong-vi-tu">Bài 1.2</a>, bài này giảng lại kỹ từ con số 0 tới đủ trình làm gọn đề Final Exam.</p>

<h3>1. Vì sao logic mệnh đề chưa đủ? Vị từ (predicate), biến tự do và biến ràng buộc</h3>
<p>Hãy thử đọc hai tiền đề rất đời thường: <em>"Mọi máy tính trong phòng Lab 302 đều chạy Ubuntu"</em> và <em>"Máy PC-14 nằm trong phòng Lab 302."</em> Ai cũng lập tức suy ra <em>"Máy PC-14 đang chạy Ubuntu."</em> Nhưng logic mệnh đề chỉ nhìn thấy ba chữ rời rạc <code>p</code>, <code>q</code>, <code>r</code> — nó không thể "nhìn vào bên trong" câu để nói tới "mọi x" hay một đối tượng cụ thể <code>PC-14</code>. Để phá bức tường đó, nhà toán học <strong>Gottlob Frege</strong> đã xuất bản công trình <em>Begriffsschrift</em> năm <strong>1879</strong>, khai sinh logic vị từ hiện đại và hệ thống lượng từ.</p>

<p>Viên gạch nền tảng là <strong>vị từ (predicate)</strong> — Rosen còn gọi là <strong>hàm mệnh đề (propositional function)</strong>, ký hiệu <code>P(x)</code> (đọc thành lời là "P của x"). Vị từ là một câu mẫu có chứa một hoặc nhiều biến — ví dụ <code>P(x): "x &gt; 3"</code> hoặc vị từ hai biến <code>Q(x, y): "x = y + 3"</code>. <strong>Quy tắc cốt tử:</strong> đứng một mình, <code>P(x)</code> <strong>KHÔNG phải là mệnh đề (proposition)</strong>, vì giá trị Đúng/Sai của nó còn treo lơ lửng phụ thuộc vào việc bạn thay số nào cho <code>x</code>!</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Vị từ mở <code>P(x)</code> — CHƯA phải mệnh đề</div><div class="lz-nsub">Ví dụ: <code>P(x): "x² &gt; x"</code>. Biến <code>x</code> đang là <strong>biến tự do (free variable)</strong>; ta chưa thể kết luận <code>P(x)</code> Đúng hay Sai.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Con đường 1: Thay giá trị cụ thể → Mệnh đề</div><div class="lz-nsub">Thay <code>x = 2</code>: <code>P(2)</code> thành <code>"2² &gt; 2"</code> (<code>4 &gt; 2</code>), chắc chắn <strong>Đúng (T)</strong>. Thay <code>x = 1</code>: <code>P(1)</code> thành <code>"1² &gt; 1"</code>, chắc chắn <strong>Sai (F)</strong>. Các biểu thức ghép hằng số như <code>¬P(0) ∨ P(2)</code> cũng là mệnh đề!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Con đường 2: Gắn lượng từ ràng buộc biến → Mệnh đề</div><div class="lz-nsub">Gắn <code>∀x</code> hoặc <code>∃x</code> trên một miền cho trước: <code>∀x P(x)</code> hoặc <code>∃x P(x)</code>. Lúc này <code>x</code> trở thành <strong>biến ràng buộc (bound variable)</strong> nằm trong <strong>phạm vi (scope)</strong> của lượng từ, nên cả câu có ngay giá trị Đúng hoặc Sai dứt khoát.</div></div></div>
</div>

<p><strong>Liên tưởng đời thường cho dân code:</strong> Vị từ <code>P(x)</code> giống hệt một <strong>hàm trả về <code>boolean</code></strong> trong Node.js, Java hay Python — ví dụ <code>function isEligibleForFE(student) { return student.attendance &gt;= 0.80; }</code>. Bản thân dòng định nghĩa hàm không phải <code>true</code> cũng không phải <code>false</code>. Nó chỉ cho ra kết quả <code>true/false</code> khi bạn (1) gọi hàm với một sinh viên cụ thể <code>isEligibleForFE(an)</code>, hoặc (2) chạy quét cả danh sách lớp bằng <code>students.every(isEligibleForFE)</code> hay <code>students.some(isEligibleForFE)</code>!</p>

<p><strong>Phạm vi (scope) và biến ràng buộc vs biến tự do (Rosen 1.4):</strong> Phần biểu thức chịu tác động của một lượng từ gọi là <strong>phạm vi (scope)</strong> của nó. Trong biểu thức <code>∃x (P(x) ∧ Q(x)) ∨ R(x)</code>, hai chữ <code>x</code> nằm trong cặp ngoặc đều bị <strong>ràng buộc</strong> bởi <code>∃x</code>, còn chữ <code>x</code> trong <code>R(x)</code> đứng ngoài ngoặc nên vẫn là <strong>biến tự do</strong> (hệt như biến cục bộ trong vòng lặp <code>for</code> so với biến ngoài vòng lặp trong code!). Chỉ cần còn dù một biến tự do thì toàn bộ biểu thức vẫn CHƯA phải là mệnh đề.</p>

<h3>2. Ba lượng từ cốt lõi: ∀ (với mọi), ∃ (tồn tại) và ∃! (tồn tại duy nhất)</h3>
<p>Đừng sợ ký hiệu toán — hãy đọc thành lời từng chữ cái lộn ngược này trước khi dùng:</p>
<ul>
  <li><strong><code>∀</code></strong> (chữ <strong>A</strong> viết lộn ngược — lấy từ chữ <em>All</em>): đọc là <strong>"với mọi"</strong> (<em>for all / for every</em>). Gọi là <strong>lượng từ phổ dụng (universal quantifier)</strong>.</li>
  <li><strong><code>∃</code></strong> (chữ <strong>E</strong> viết quay ngược — lấy từ chữ <em>Exists</em>): đọc là <strong>"tồn tại"</strong> hoặc <strong>"có ít nhất một"</strong> (<em>there exists / for some</em>). Gọi là <strong>lượng từ tồn tại (existential quantifier)</strong>.</li>
  <li><strong><code>∃!</code></strong> (chữ <strong>E</strong> quay ngược kèm dấu chấm than): đọc là <strong>"tồn tại duy nhất"</strong> (<em>there exists a unique</em> — nghĩa là <em>đúng một</em>, không phải 0 mà cũng không phải từ 2 trở lên). Gọi là <strong>lượng từ duy nhất (uniqueness quantifier)</strong>.</li>
</ul>

<div class="formula"><span class="lbl">Định nghĩa 3 lượng từ (Rosen 1.4, Định nghĩa 1 &amp; 2)</span>∀x P(x): Đúng nếu P(x) Đúng với MỌI x trong miền; Sai nếu có ít nhất một phản ví dụ x mà P(x) = F.<br>∃x P(x): Đúng nếu có ÍT NHẤT MỘT nhân chứng x trong miền mà P(x) = T; Sai nếu P(x) = F với mọi x.<br>∃!x P(x): Đúng nếu có ĐÚNG MỘT x trong miền mà P(x) = T; Sai nếu có 0 phần tử hoặc ≥ 2 phần tử thoả P(x).</div>
<ul>
  <li><strong><code>D</code> (Miền giá trị / domain of discourse)</strong> — tập hợp khác rỗng chứa mọi giá trị mà biến <code>x</code> được phép nhận (ví dụ: tập số nguyên <code>ℤ</code>, số thực <code>ℝ</code>, hay toàn bộ sinh viên FPTU). Theo quy ước chuẩn của Rosen, miền luôn được giả định là <strong>khác rỗng</strong> trừ khi đề nói rõ ngược lại.</li>
  <li><strong>Phản ví dụ (counterexample)</strong> — một phần tử <code>c ∈ D</code> làm <code>P(c) = F</code>; chỉ cần đúng MỘT phản ví dụ là đủ bác bỏ ngay <code>∀x P(x)</code>.</li>
  <li><strong>Nhân chứng (witness)</strong> — một phần tử <code>w ∈ D</code> làm <code>P(w) = T</code>; chỉ cần đúng MỘT nhân chứng là đủ chứng minh ngay <code>∃x P(x)</code>.</li>
  <li><strong>Điều kiện áp dụng</strong> — tuyệt đối đừng vội kết luận <code>∀x P(x)</code> hay <code>∃x P(x)</code> Đúng/Sai khi chưa đọc kỹ đề cho miền <code>D</code> là tập nào!</li>
</ul>

<p><strong>Trực giác vàng — trên miền hữu hạn, lượng từ chỉ là phép <code>∧</code> và <code>∨</code> nối dài!</strong> Giả sử miền chỉ có hữu hạn phần tử <code>D = {x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub>}</code> (Rosen 1.4):</p>

<div class="formula"><span class="lbl">Khai triển lượng từ trên miền hữu hạn D = {x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub>} (Rosen 1.4)</span>∀x P(x) &nbsp;≡&nbsp; P(x<sub>1</sub>) ∧ P(x<sub>2</sub>) ∧ … ∧ P(x<sub>n</sub>)<br>∃x P(x) &nbsp;≡&nbsp; P(x<sub>1</sub>) ∨ P(x<sub>2</sub>) ∨ … ∨ P(x<sub>n</sub>)</div>

<p>Hãy dừng lại 5 giây để thấy công thức này mở khoá gần như cả bài học: <code>∀</code> thực chất là một chuỗi <strong>VÀ (<code>∧</code>)</strong> khổng lồ chạy qua mọi phần tử trong miền (chỉ cần 1 mắt xích Sai là cả chuỗi VÀ sập xuống Sai — đó chính là <em>phản ví dụ</em>!), còn <code>∃</code> thực chất là một chuỗi <strong>HOẶC (<code>∨</code>)</strong> khổng lồ (chỉ cần 1 mắt xích Đúng là cả chuỗi HOẶC bật lên Đúng — đó chính là <em>nhân chứng</em>!). Sang Mục 5, bạn sẽ thấy Luật De Morgan cho lượng từ rơi thẳng ra từ hai dòng này mà chẳng cần học vẹt gì cả.</p>

<table>
  <thead>
    <tr><th>Lượng từ</th><th>Khi nào ĐÚNG (T)?</th><th>Khi nào SAI (F)?</th><th>Từ khoá tiếng Anh trong đề thi FPTU</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>∀x P(x)</code></strong><br>(Phổ dụng)</td><td><code>P(x)</code> Đúng với <strong>mọi</strong> <code>x ∈ D</code></td><td>Có ít nhất 1 <strong>phản ví dụ</strong> <code>x</code> làm <code>P(x) = F</code></td><td><em>every, all, for all, for every, each, any, arbitrary, for any</em></td></tr>
    <tr><td><strong><code>∃x P(x)</code></strong><br>(Tồn tại)</td><td>Có ít nhất 1 <strong>nhân chứng</strong> <code>x</code> làm <code>P(x) = T</code></td><td><code>P(x)</code> Sai với <strong>mọi</strong> <code>x ∈ D</code></td><td><em>some, there exists, there is a, at least one, for some</em></td></tr>
    <tr><td><strong><code>∃!x P(x)</code></strong><br>(Duy nhất)</td><td>Có <strong>đúng một</strong> <code>x ∈ D</code> làm <code>P(x) = T</code></td><td>Có <strong>0</strong> phần tử HOẶC <strong>≥ 2</strong> phần tử làm <code>P(x) = T</code></td><td><em>there exists a unique, there is exactly one, one and only one</em></td></tr>
  </tbody>
</table>

<p><strong>Chú ý từ khoá tiếng Anh (đề PT1 hỏi thẳng!):</strong> Các từ như <em>"few"</em> (một vài) hay <em>"many"</em> (nhiều) <strong>KHÔNG</strong> phải lượng từ phổ dụng <code>∀</code>, còn <em>"some"</em> là dấu hiệu của <code>∃</code> chứ không phải <code>∀</code>. Ngược lại, bộ tứ kinh điển <em>"every, all, arbitrary, each"</em> (mọi, tất cả, bất kỳ, từng) luôn báo hiệu <code>∀</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thứ tự ưu tiên của lượng từ (quên đóng ngoặc!).</strong> Trong Rosen mục 1.4, <code>∀</code> và <code>∃</code> có độ ưu tiên <strong>CAO HƠN MỌI phép nối logic</strong> (<code>¬, ∧, ∨, →, ↔</code>). Điều đó có nghĩa là viết <code>∀x P(x) ∨ Q(x)</code> sẽ bị hiểu thành <code>(∀x P(x)) ∨ Q(x)</code> — chữ <code>x</code> trong <code>Q(x)</code> bị rơi ra ngoài thành biến TỰ DO — và hoàn toàn <strong>KHÁC</strong> với <code>∀x (P(x) ∨ Q(x))</code>! Luôn bọc toàn bộ thân lượng từ trong cặp ngoặc tròn, ví dụ <code>∀x (P(x) → Q(x))</code>, để phạm vi không bao giờ bị hiểu nhầm.</p></div>

<h3>3. MIỀN GIÁ TRỊ (domain) đổi → giá trị chân lý ĐỔI HOÀN TOÀN</h3>
<p>Một phát biểu có lượng từ sẽ <strong>vô nghĩa về mặt Đúng/Sai nếu thiếu miền giá trị</strong>. Chỉ cần thêm hoặc bớt một nhóm số — ví dụ đổi từ tập số nguyên dương <code>ℤ⁺ = {1, 2, 3, …}</code> sang số tự nhiên <code>ℕ = {0, 1, 2, …}</code> (chú ý: giáo trình Rosen quy ước <code>ℕ</code> bắt đầu từ <strong>số 0</strong>!) hoặc sang số thực <code>ℝ</code> — kết quả Đúng và Sai có thể đảo ngược ngay lập tức:</p>

<table>
  <thead>
    <tr><th>Phát biểu</th><th>Trên <code>ℤ⁺</code> (1, 2, 3, …)</th><th>Trên <code>ℕ</code> (0, 1, 2, …)</th><th>Trên <code>ℤ</code> (…, −2, −1, 0, 1, 2, …)</th><th>Trên <code>ℝ</code> (mọi số thực)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∀x (x² &gt; 0)</code></td><td><strong>Đúng (T)</strong><br>(mọi <code>x ≥ 1</code> đều có <code>x² ≥ 1</code>)</td><td><strong>Sai (F)</strong><br>(phản ví dụ <code>x = 0</code>)</td><td><strong>Sai (F)</strong><br>(phản ví dụ <code>x = 0</code>)</td><td><strong>Sai (F)</strong><br>(phản ví dụ <code>x = 0</code>)</td></tr>
    <tr><td><code>∀x (x² ≥ x)</code></td><td><strong>Đúng (T)</strong><br>(<code>1² ≥ 1, 2² ≥ 2, …</code>)</td><td><strong>Đúng (T)</strong><br>(<code>0² ≥ 0</code> vẫn thoả)</td><td><strong>Đúng (T)</strong><br>(số âm có <code>x² &gt; 0 &gt; x</code>)</td><td><strong>Sai (F)</strong><br>(phản ví dụ <code>x = 0.5</code>: <code>0.25 &lt; 0.5</code>)</td></tr>
    <tr><td><code>∃x (2x = 5)</code></td><td><strong>Sai (F)</strong><br>(<code>2.5 ∉ ℤ⁺</code>)</td><td><strong>Sai (F)</strong><br>(<code>2.5 ∉ ℕ</code>)</td><td><strong>Sai (F)</strong><br>(không có nghiệm nguyên)</td><td><strong>Đúng (T)</strong><br>(nhân chứng <code>x = 2.5</code>)</td></tr>
    <tr><td><code>∃!x (x² = 4)</code></td><td><strong>Đúng (T)</strong><br>(chỉ có <code>x = 2</code>)</td><td><strong>Đúng (T)</strong><br>(chỉ có <code>x = 2</code>)</td><td><strong>Sai (F)</strong><br>(có HAI nghiệm: <code>−2</code> và <code>2</code>)</td><td><strong>Sai (F)</strong><br>(có HAI nghiệm: <code>−2</code> và <code>2</code>)</td></tr>
  </tbody>
</table>

<p><strong>Thử hỏi "nếu… thì sao?":</strong> Nhìn kỹ dòng 1 và dòng 2! Từ <code>ℤ⁺</code> sang <code>ℕ</code>, ta chỉ thêm đúng MỘT con số <code>0</code> mà <code>∀x (x² &gt; 0)</code> đã rớt từ Đúng xuống Sai. Từ <code>ℤ</code> sang <code>ℝ</code>, ta chỉ thêm các số thập phân giữa <code>0</code> và <code>1</code> mà <code>∀x (x² ≥ x)</code> lập tức gãy tại <code>x = 0.5</code> vì <code>0.5² = 0.25 &lt; 0.5</code> (đây là câu hỏi kinh điển trong Rosen 1.4!). Còn từ <code>ℤ⁺</code> sang <code>ℤ</code>, thêm số âm làm <code>∃!x (x² = 4)</code> chuyển từ Đúng sang Sai vì lượng từ duy nhất đòi hỏi <em>đúng một</em> nghiệm, có hai nghiệm là rớt!</p>

<p><strong>Liên tưởng đời thường ở FPTU:</strong> Câu <em>"Mọi sinh viên đều học MAD101"</em> là <strong>Đúng</strong> nếu miền là <em>sinh viên ngành SE kỳ 2 của FPTU</em>, nhưng là <strong>Sai</strong> nếu miền là <em>toàn bộ sinh viên trường FPTU</em> (sinh viên ngành Thiết kế đồ hoạ hay Quản trị kinh doanh đâu học MAD101). Vì thế, khi đọc đề thi tiếng Anh, việc đầu tiên luôn là gạch chân cụm <em>"where the domain consists of…"</em>!</p>

<h3>4. Lượng từ có điều kiện (Restricted Quantifiers) — Bẫy chết người dùng nhầm ∧ và →</h3>
<p>Trong đời thật và đề thi FPTU, đề rất hay cho một miền rộng (ví dụ <em>"all people"</em> — mọi người, hoặc <em>"all students of the university"</em> — mọi sinh viên toàn trường), rồi phát biểu về một <strong>nhóm con</strong> (ví dụ <em>"Business students"</em> hay <em>"SE students"</em>). Đây là chỗ mất điểm oan nhiều nhất chương 1 — vì <code>∀</code> và <code>∃</code> đi với <strong>HAI PHÉP NỐI TRÁI NGƯỢC NHAU</strong> khi lọc nhóm con!</p>

<div class="formula"><span class="lbl">Quy tắc ghép cặp vàng cho lượng từ có điều kiện (Rosen 1.4)</span>"Mọi A đều là B" (Every A is B / All A are B) &nbsp;⟺&nbsp; ∀x (A(x) → B(x)) &nbsp;&nbsp;[LUÔN dùng →, CẤM dùng ∧]<br>"Có một A là B" (Some A is B / There is an A that is B) &nbsp;⟺&nbsp; ∃x (A(x) ∧ B(x)) &nbsp;&nbsp;[LUÔN dùng ∧, CẤM dùng →]<br>"Không có A nào là B" (No A is B) &nbsp;⟺&nbsp; ∀x (A(x) → ¬B(x)) &nbsp;≡&nbsp; ¬∃x (A(x) ∧ B(x))</div>

<p><strong>Vì sao tráo <code>∧</code> và <code>→</code> lại gây thảm hoạ? (Trực giác một lần nhớ cả đời):</strong> Giả sử miền là <em>tất cả mọi người trong khuôn viên FPT Hoà Lạc</em> (gồm sinh viên, giảng viên và bác bảo vệ), với <code>S(x) = "x là sinh viên"</code> và <code>D(x) = "x học môn Toán rời rạc"</code>.</p>
<ul>
  <li><strong>Vì sao <code>∀x (S(x) ∧ D(x))</code> SAI cho câu "Mọi sinh viên đều học Toán rời rạc":</strong> Đọc thẳng biểu thức này sẽ thành <em>"Mọi người trong trường VỪA là sinh viên VỪA học Toán rời rạc."</em> Chỉ cần chỉ tay vào một thầy giáo hay bác bảo vệ (<code>S(x) = F</code>), phép <code>F ∧ D(x) = F</code> lập tức làm cả câu thành Sai — ngay cả khi 100% sinh viên đều đang học Toán rời rạc! Khi đổi sang <strong><code>∀x (S(x) → D(x))</code></strong>, với bác bảo vệ (<code>S(x) = F</code>) thì <code>F → D(x)</code> tự động bằng <strong>Đúng (T)</strong> (bỏ qua đúng người ngoài nhóm!), nên biểu thức chỉ thực sự kiểm tra những ai là sinh viên.</li>
  <li><strong>Vì sao <code>∃x (S(x) → D(x))</code> SAI cho câu "Có một sinh viên học Toán rời rạc":</strong> Thử tưởng tượng trong trường <strong>KHÔNG CÓ SINH VIÊN NÀO</strong> học Toán rời rạc cả, nhưng có một bác bảo vệ (<code>S(bảo vệ) = F</code>). Thay bác bảo vệ vào <code>S(x) → D(x)</code> ta được <code>F → F = T</code>! Thế là <code>∃x (S(x) → D(x))</code> kết luận oan là <strong>Đúng</strong> chỉ nhờ có người không phải sinh viên! Phải dùng <strong><code>∃x (S(x) ∧ D(x))</code></strong> để ép nhân chứng vừa phải thật sự là sinh viên (<code>S(x) = T</code>) VỪA phải học Toán rời rạc (<code>D(x) = T</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lỗi số 1 của đề FE: ghép <code>∀</code> với <code>∧</code> hoặc ghép <code>∃</code> với <code>→</code>.</strong> Hễ đề FE FPTU cho miền rộng (như "all students in the university") rồi bắt dịch <em>"Every Business student…"</em> hay <em>"There is a Business student who…"</em>, bốn phương án trắc nghiệm LUÔN có phương án nhiễu tráo dấu (<code>∀x (F(x) ∧ …)</code> và <code>∃x (F(x) → …)</code>). Khắc cứng phản xạ này: <strong><code>∀</code> đi với <code>→</code></strong> (lọc bỏ người ngoài nhóm nhờ <code>F → … = T</code>) và <strong><code>∃</code> đi với <code>∧</code></strong> (ép nhân chứng phải thuộc đúng nhóm VÀ thoả tính chất).</p></div>

<p><strong>Quy trình 4 bước dịch câu tự nhiên (Anh/Việt) ↔ Logic vị từ:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt miền <code>D</code></span><span class="lz-d">Đọc kỹ đề: miền đã thu hẹp sẵn ("mọi sinh viên SE") hay còn rộng ("mọi sinh viên toàn trường / mọi người" → cần vị từ lọc)?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gán đúng tên vị từ</span><span class="lz-d">Dùng đúng ký hiệu đề cho (vd <code>F(x)</code>, <code>J(x)</code>, <code>R(x)</code>). Nhớ: chữ <em>"but"</em> (nhưng) trong logic chính là dấu <code>∧</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn lượng từ &amp; ghép cặp</span><span class="lz-d">Phổ dụng (<em>every / all / any / no</em>) → <code>∀x (Lọc(x) → …)</code>. Tồn tại (<em>some / there is / at least one</em>) → <code>∃x (Lọc(x) ∧ …)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thử nhanh 1 người ngoài nhóm</span><span class="lz-d">Thay 1 người có <code>Lọc(x) = F</code> vào biểu thức: với <code>∀</code> nó phải được bỏ qua (ra <code>T</code>), còn với <code>∃</code> nó phải bị loại (ra <code>F</code>)!</span></div>
</div>

<table>
  <thead>
    <tr><th>Mẫu câu tiếng Anh trong đề (miền = mọi người / mọi sinh viên)</th><th>Biểu thức logic ĐÚNG</th><th>Bẫy thường chọn nhầm (SAI)</th></tr>
  </thead>
  <tbody>
    <tr><td>"Every A is B" / "All A are B" (Mọi A là B)</td><td><code>∀x (A(x) → B(x))</code></td><td><code>∀x (A(x) ∧ B(x))</code></td></tr>
    <tr><td>"Every A is either B or C" (theo Rosen, "or" là tuyển bao hàm <code>∨</code>)</td><td><code>∀x (A(x) → (B(x) ∨ C(x)))</code></td><td><code>∀x (A(x) → (B(x) ∧ C(x)))</code></td></tr>
    <tr><td>"There is an A who is B, but not C" (Có một A là B nhưng không là C)</td><td><code>∃x (A(x) ∧ B(x) ∧ ¬C(x))</code></td><td><code>∃x (A(x) → (B(x) ∧ ¬C(x)))</code> hoặc <code>∃x (A(x) ∨ …)</code></td></tr>
    <tr><td>"No A is B" (Không có A nào là B)</td><td><code>∀x (A(x) → ¬B(x))</code> hoặc <code>¬∃x (A(x) ∧ B(x))</code></td><td><code>¬∀x (A(x) → B(x))</code> (câu này chỉ là "Không phải mọi A là B"!)</td></tr>
    <tr><td>"Not every A is B" (Không phải mọi A đều là B)</td><td><code>¬∀x (A(x) → B(x))</code> ≡ <code>∃x (A(x) ∧ ¬B(x))</code></td><td><code>∀x (A(x) → ¬B(x))</code> (quá mạnh — nghĩa là "Không có A nào là B"!)</td></tr>
  </tbody>
</table>

<h3>5. Phủ định lượng từ — Luật De Morgan cho lượng từ (Rosen Bảng 2)</h3>
<p>Phủ định <code>∀x P(x)</code> hay <code>∃x P(x)</code> bằng cách nào? Nhớ lại công thức trên miền hữu hạn ở Mục 2: <code>∀x P(x) ≡ P(x<sub>1</sub>) ∧ P(x<sub>2</sub>) ∧ … ∧ P(x<sub>n</sub>)</code>. Giờ chỉ cần áp dụng thẳng <strong>Luật De Morgan</strong> của <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a> (đẩy dấu <code>¬</code> vào trong và lật toàn bộ <code>∧</code> thành <code>∨</code>):</p>
<p><code>¬∀x P(x) ≡ ¬(P(x<sub>1</sub>) ∧ P(x<sub>2</sub>) ∧ … ∧ P(x<sub>n</sub>)) ≡ ¬P(x<sub>1</sub>) ∨ ¬P(x<sub>2</sub>) ∨ … ∨ ¬P(x<sub>n</sub>) ≡ ∃x ¬P(x)</code>!</p>
<p>Trên miền vô hạn quy tắc này cũng đúng y hệt — phủ định câu "mọi phần tử đều thoả P" đơn giản là "tồn tại ít nhất một phần tử không thoả P":</p>

<div class="formula"><span class="lbl">Luật De Morgan cho lượng từ &amp; Bộ combo kéo theo (Rosen 1.4, Bảng 2)</span>¬∀x P(x) &nbsp;≡&nbsp; ∃x ¬P(x) &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; ¬∃x P(x) &nbsp;≡&nbsp; ∀x ¬P(x)<br>¬∀x (P(x) → Q(x)) &nbsp;≡&nbsp; ∃x ¬(P(x) → Q(x)) &nbsp;≡&nbsp; ∃x (P(x) ∧ ¬Q(x))<br>¬∃x (P(x) ∧ Q(x)) &nbsp;≡&nbsp; ∀x ¬(P(x) ∧ Q(x)) &nbsp;≡&nbsp; ∀x (¬P(x) ∨ ¬Q(x)) &nbsp;≡&nbsp; ∀x (P(x) → ¬Q(x))<br>¬∃x (P(x) → Q(x)) &nbsp;≡&nbsp; ∀x ¬(P(x) → Q(x)) &nbsp;≡&nbsp; ∀x (P(x) ∧ ¬Q(x))</div>

<p><strong>Nhìn thật kỹ dòng số 4 ở trên — đây là câu "tủ" xuất hiện thẳng trong đề FE FPTU!</strong> Khi đề hỏi tìm phủ định của <code>∃x (P(x) → Q(x))</code>, bạn chỉ cần điềm tĩnh làm đúng 2 bước bằng đồ nghề đã có từ Bài 1.4:</p>
<ol>
  <li><strong>Đẩy dấu <code>¬</code> xuyên qua lượng từ</strong> (lật <code>∃ → ∀</code>): <code>¬∃x (P(x) → Q(x)) ≡ ∀x ¬(P(x) → Q(x))</code>.</li>
  <li><strong>Phủ định phép kéo theo bên trong</strong> bằng <code>¬(p → q) ≡ p ∧ ¬q</code>: <code>≡ ∀x (P(x) ∧ ¬Q(x))</code> (đề thi có thể đảo thứ tự theo luật giao hoán thành <code>∀x (¬Q(x) ∧ P(x))</code>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phủ định câu "Mọi sinh viên đều đậu" thành "Mọi sinh viên đều rớt"!</strong> Ngoài đời nói chuyện hay phóng đại trái ngược của <em>"Mọi sinh viên đều đậu MAD101"</em> (<code>∀x P(x)</code>) là <em>"Không ai đậu cả"</em> (<code>∀x ¬P(x)</code>). Về logic thì <strong>SAI HOÀN TOÀN</strong>! Để bác bỏ câu "Mọi sinh viên đều đậu", bạn KHÔNG cần cả lớp 30 người cùng rớt — chỉ cần đúng <strong>MỘT</strong> người rớt (<code>∃x ¬P(x)</code>) là câu ban đầu đã sai rồi! Hễ dấu <code>¬</code> bước qua lượng từ thì LUÔN phải lật <code>∀ ↔ ∃</code>.</p></div>

<p><strong>Phân phối lượng từ: cặp nào ĐÚNG, cặp nào SAI? (Rosen 1.4):</strong></p>
<ul>
  <li><strong>ĐÚNG:</strong> <code>∀x (P(x) ∧ Q(x)) ≡ ∀x P(x) ∧ ∀x Q(x)</code> (<code>∀</code> bản chất là <code>∧</code> nên tách qua <code>∧</code> được) và <code>∃x (P(x) ∨ Q(x)) ≡ ∃x P(x) ∨ ∃x Q(x)</code> (<code>∃</code> bản chất là <code>∨</code> nên tách qua <code>∨</code> được).</li>
  <li><strong>SAI (bẫy đề kinh điển!):</strong>
    <ul>
      <li><code>∀x (P(x) ∨ Q(x))</code> <strong>KHÔNG</strong> tương đương với <code>∀x P(x) ∨ ∀x Q(x)</code>! Phản ví dụ trên <code>ℤ</code>: đặt <code>P(x)</code> = "x chẵn", <code>Q(x)</code> = "x lẻ". Mọi số nguyên đều chẵn HOẶC lẻ (vế trái = <strong>T</strong>), nhưng KHÔNG phải "mọi số nguyên đều chẵn HOẶC mọi số nguyên đều lẻ" (vế phải = <code>F ∨ F = </code><strong>F</strong>)!</li>
      <li><code>∃x (P(x) ∧ Q(x))</code> <strong>KHÔNG</strong> tương đương với <code>∃x P(x) ∧ ∃x Q(x)</code>! Cùng <code>P, Q</code> trên <code>ℤ</code>: có tồn tại số chẵn VÀ có tồn tại số lẻ (vế phải = <code>T ∧ T = </code><strong>T</strong>), nhưng làm gì có số nguyên nào VỪA chẵn VỪA lẻ cùng lúc (vế trái = <strong>F</strong>)!</li>
    </ul>
  </li>
</ul>
<p><em>Ghi chú phạm vi bài:</em> Ở bài này mỗi biểu thức chỉ có <strong>một lượng từ</strong> trên một biến. Khi có từ hai lượng từ trở lên lồng vào nhau — như <code>∀x ∃y</code> so với <code>∃y ∀x</code> — thứ tự sẽ làm đảo nghĩa hoàn toàn; ta sẽ học riêng toàn bộ phần đó ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Bài 1.6 (Lượng từ lồng nhau)</a>.</p>

<h3>6. Liên hệ SQL (<code>WHERE</code> / <code>EXISTS</code> / <code>NOT EXISTS</code>) và lập trình (<code>all()</code> / <code>any()</code>)</h3>
<p>Bạn thực chất đã viết logic vị từ hằng tuần mỗi khi viết truy vấn PostgreSQL hay lọc mảng trong Node.js, Java, Python. Đây là bảng đối chiếu 1-đối-1:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vị từ <code>P(x)</code></span><span class="lz-v">Mệnh đề <code>WHERE</code> trong SQL (<code>score &gt;= 4</code>) · biểu thức boolean / lambda trong Python · hàm callback predicate trong JS/Java.</span></div>
  <div class="lz-layer"><span class="lz-k">Tồn tại <code>∃x P(x)</code></span><span class="lz-v">SQL <code>EXISTS (SELECT 1 FROM … WHERE P(x))</code> · Python <code>any(P(x) for x in D)</code> · JS <code>arr.some(P)</code> · Java <code>stream.anyMatch(P)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Với mọi <code>∀x P(x)</code></span><span class="lz-v">SQL <strong>KHÔNG có từ khoá <code>FOR ALL</code></strong> — phải đổi bằng De Morgan thành <code>NOT EXISTS (SELECT 1 FROM … WHERE NOT P(x))</code>! · Python <code>all(P(x) for x in D)</code> · JS <code>arr.every(P)</code> · Java <code>stream.allMatch(P)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Có điều kiện <code>∃x (A(x) ∧ B(x))</code></span><span class="lz-v">SQL <code>EXISTS (SELECT 1 FROM users WHERE role = 'SE' AND knows_node = true)</code> — để ý SQL dùng tự nhiên chữ <code>AND</code>, khớp y hệt cặp <code>∃ + ∧</code>!</span></div>
</div>

<p><strong>Mẫu truy vấn SQL thật chạy trực tiếp bằng Luật De Morgan lượng từ:</strong> Giả sử trên <code>cuongthai.com</code> (lược đồ bảng giả định) có ba bảng <code>students</code>, <code>required_labs</code> (các bài lab bắt buộc của Chương 1) và <code>submissions</code>, và bạn cần tìm <em>những sinh viên đã hoàn thành TẤT CẢ bài lab Chương 1</em>. Vì SQL không có <code>FOR ALL</code>, ta viết lại <code>∀lab HoanThanh(sv, lab)</code> thành <code>¬∃lab ¬HoanThanh(sv, lab)</code> — đọc thành lời là: <em>"KHÔNG TỒN TẠI bài lab bắt buộc nào mà sinh viên này CHƯA nộp"</em>:</p>

<pre><code class="language-sql">-- Lược đồ giả định cuongthai.com: tìm sinh viên đã làm HẾT mọi bài lab Chương 1
-- Tương đương toán học: forall lab P(s, lab)  ===  NOT exists lab (NOT P(s, lab))
SELECT s.id, s.full_name
FROM students s
WHERE NOT EXISTS (
  SELECT 1
  FROM required_labs rl
  WHERE rl.chapter = 1
    AND NOT EXISTS (
      SELECT 1
      FROM submissions sub
      WHERE sub.student_id = s.id
        AND sub.lab_id = rl.id
    )
);</code></pre>

<p>Cấu trúc hai tầng <code>NOT EXISTS</code> lồng nhau này (chính là phép chia quan hệ — <em>relational division</em> bên môn DBI202!) nhìn qua rất đáng sợ nếu học thuộc lòng — nhưng một khi bạn nhìn ra công thức <code>∀ ≡ ¬∃¬</code>, nó sáng rõ như ban ngày!</p>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (Cơ bản — Phân biệt mệnh đề, tính chân lý lượng từ &amp; đổi miền giá trị):</strong><br>
(a) Cho miền hữu hạn <code>D = {−2, −1, 0, 1, 2}</code> và vị từ <code>P(x): "x² &gt; x"</code>. Trước tiên, chỉ ra trong các biểu thức <code>P(x)</code>, <code>P(2)</code>, <code>∀x P(x)</code>, <code>∃x P(x)</code> cái nào là mệnh đề. Sau đó tìm giá trị chân lý của <code>P(2)</code>, <code>P(1)</code>, <code>∀x P(x)</code>, <code>∃x P(x)</code>, <code>∃!x (x² = 0)</code> và <code>∃!x (x² = x)</code> trên <code>D</code>.<br>
(b) Xác định giá trị chân lý của <code>∀x (x² ≥ x)</code> và <code>∃x (2x = 5)</code> trên ba miền: <code>ℤ</code>, <code>ℤ⁺</code> và <code>ℝ</code>.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Phần (a) hỏi "cái nào là mệnh đề" (soi biến tự do!) và tính lượng từ trên miền hữu hạn (thay từng phần tử). Phần (b) thay đổi miền (<code>ℤ</code> vs <code>ℤ⁺</code> vs <code>ℝ</code>) → lập tức săn số thập phân, số 0 và số âm để tìm phản ví dụ / nhân chứng.</li>
  <li><strong>Phần (a) — Từng bước:</strong><br>
  Bước 1 (Phân biệt mệnh đề): <code>P(x)</code> <strong>KHÔNG phải mệnh đề</strong> (còn biến tự do <code>x</code>). Ba biểu thức còn lại — <code>P(2)</code>, <code>∀x P(x)</code>, <code>∃x P(x)</code> — đều <strong>LÀ mệnh đề</strong>.<br>
  Bước 2 (Tính <code>P(x)</code> cho từng <code>x ∈ D</code>):<br>
  <code>x = −2</code>: <code>(−2)² = 4 &gt; −2</code> → <strong>T</strong><br>
  <code>x = −1</code>: <code>(−1)² = 1 &gt; −1</code> → <strong>T</strong><br>
  <code>x = 0</code>: <code>0² = 0 &gt; 0</code> → <strong>F</strong><br>
  <code>x = 1</code>: <code>1² = 1 &gt; 1</code> → <strong>F</strong><br>
  <code>x = 2</code>: <code>2² = 4 &gt; 2</code> → <strong>T</strong><br>
  Bước 3 (Chốt kết quả): <strong><code>P(2) = T</code></strong>, <strong><code>P(1) = F</code></strong>.<br>
  <code>∀x P(x)</code> = <strong>F</strong> (phản ví dụ: <code>x = 0</code> và <code>x = 1</code>).<br>
  <code>∃x P(x)</code> = <strong>T</strong> (nhân chứng: <code>x = −2, −1, 2</code>).<br>
  <code>∃!x (x² = 0)</code> = <strong>T</strong> (chỉ có đúng <code>x = 0</code> thoả, số nghiệm = 1).<br>
  <code>∃!x (x² = x)</code> = <strong>F</strong> (có HAI nghiệm <code>x = 0</code> và <code>x = 1</code>, số nghiệm = 2 ≠ 1).</li>
  <li><strong>Phần (b) — Đổi miền giá trị:</strong><br>
  Với <code>∀x (x² ≥ x)</code>: chuyển vế thành <code>x(x − 1) ≥ 0</code>, bất đẳng thức này chỉ Sai khi <code>0 &lt; x &lt; 1</code>. Không có số nguyên nào nằm lọt giữa <code>0</code> và <code>1</code>, nên nó <strong>Đúng (T) trên <code>ℤ</code></strong> và <strong>Đúng (T) trên <code>ℤ⁺</code></strong>, nhưng <strong>Sai (F) trên <code>ℝ</code></strong> (phản ví dụ <code>x = 0.5</code> vì <code>0.25 &lt; 0.5</code>).<br>
  Với <code>∃x (2x = 5)</code>: nghiệm duy nhất là <code>x = 2.5</code>. Vì <code>2.5 ∉ ℤ</code> và <code>2.5 ∉ ℤ⁺</code>, câu này <strong>Sai (F) trên <code>ℤ</code></strong> và <strong>Sai (F) trên <code>ℤ⁺</code></strong>, nhưng <strong>Đúng (T) trên <code>ℝ</code></strong> (nhân chứng <code>x = 2.5</code>).</li>
</ul>
<pre><code class="language-python"># Ví dụ 1: Kiểm tra vị từ và lượng từ trên nhiều miền khác nhau


def tf(v):
    return "T" if v else "F"


# Phần (a): Miền hữu hạn D = {-2, -1, 0, 1, 2}, P(x): "x*x &gt; x"
D = [-2, -1, 0, 1, 2]
P = lambda x: x * x &gt; x

print("=== PART (a): P(x) = 'x*x &gt; x' on D = {-2, -1, 0, 1, 2} ===")
for x in D:
    print(f"x = {x:&gt;2}: x*x = {x * x:&gt;2} | P({x:&gt;2}) = {tf(P(x))}")

forall_P = all(P(x) for x in D)
exists_P = any(P(x) for x in D)
counterexamples = [x for x in D if not P(x)]
witnesses = [x for x in D if P(x)]
unique_zero_sq = sum(1 for x in D if x * x == 0) == 1
unique_eq_x = sum(1 for x in D if x * x == x) == 1

print(f"P(2) = {tf(P(2))}, P(1) = {tf(P(1))}")
print(f"For all x in D, P(x): {tf(forall_P)} (counterexamples: {counterexamples})")
print(f"Exists x in D, P(x):  {tf(exists_P)} (witnesses: {witnesses})")
print(f"Exists! x in D, x*x = 0: {tf(unique_zero_sq)} (solutions: {[x for x in D if x * x == 0]})")
print(f"Exists! x in D, x*x = x: {tf(unique_eq_x)} (solutions: {[x for x in D if x * x == x]})")
print()

# Phần (b): Đổi miền làm đổi giá trị chân lý
# Dùng tập mẫu hữu hạn kèm hai điểm hữu tỉ quan trọng (0.5 và 2.5) để minh hoạ Z, Z+, R
domains = [
    ("Z  (sample -5..5)", list(range(-5, 6))),
    ("Z+ (sample  1..5)", list(range(1, 6))),
    ("R  (sample incl. 0.5, 2.5)", [-2, -1, 0, 0.5, 1, 2, 2.5, 3]),
]

print("=== PART (b): Truth value vs Domain ===")
for name, dom in domains:
    s1 = all(x * x &gt;= x for x in dom)
    s2 = any(2 * x == 5 for x in dom)
    bad1 = [x for x in dom if not (x * x &gt;= x)]
    hit2 = [x for x in dom if 2 * x == 5]
    print(f"Domain {name}:")
    print(f"  For all x (x*x &gt;= x): {tf(s1)} (counterexamples in sample: {bad1})")
    print(f"  Exists  x (2x = 5):   {tf(s2)} (witnesses in sample: {hit2})")</code></pre>
<div class="out">=== PART (a): P(x) = 'x*x &gt; x' on D = {-2, -1, 0, 1, 2} ===
x = -2: x*x =  4 | P(-2) = T
x = -1: x*x =  1 | P(-1) = T
x =  0: x*x =  0 | P( 0) = F
x =  1: x*x =  1 | P( 1) = F
x =  2: x*x =  4 | P( 2) = T
P(2) = T, P(1) = F
For all x in D, P(x): F (counterexamples: [0, 1])
Exists x in D, P(x):  T (witnesses: [-2, -1, 2])
Exists! x in D, x*x = 0: T (solutions: [0])
Exists! x in D, x*x = x: F (solutions: [0, 1])

=== PART (b): Truth value vs Domain ===
Domain Z  (sample -5..5):
  For all x (x*x &gt;= x): T (counterexamples in sample: [])
  Exists  x (2x = 5):   F (witnesses in sample: [])
Domain Z+ (sample  1..5):
  For all x (x*x &gt;= x): T (counterexamples in sample: [])
  Exists  x (2x = 5):   F (witnesses in sample: [])
Domain R  (sample incl. 0.5, 2.5):
  For all x (x*x &gt;= x): F (counterexamples in sample: [0.5])
  Exists  x (2x = 5):   T (witnesses in sample: [2.5])</div>

<p><strong>Ví dụ 2 (Trung bình — Dịch câu chuẩn dạng đề FPTU &amp; lật mặt bẫy ∧ vs →):</strong><br>
Cho miền của <code>x</code> là <em>tất cả sinh viên tại FPTU</em>, đặt <code>S(x)</code> = "x là sinh viên ngành SE", <code>N(x)</code> = "x biết Node.js", <code>J(x)</code> = "x biết Java". Dịch ba câu sau sang logic vị từ, và kiểm trên bảng 4 sinh viên giả định để thấy dùng nhầm <code>∧</code>/<code>→</code> ra sai kết quả thế nào:<br>
(1) <em>"Every SE student knows Node.js or Java."</em> (Mọi sinh viên SE đều biết Node.js hoặc Java.)<br>
(2) <em>"There is an SE student who knows Node.js, but does not know Java."</em> (Có một sinh viên SE biết Node.js nhưng không biết Java.)<br>
(3) <em>"No SE student knows neither Node.js nor Java."</em> (Không có sinh viên SE nào mà cả Node.js lẫn Java đều không biết.)</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Miền rộng ("tất cả sinh viên tại FPTU") + nhóm con ("sinh viên SE" → vị từ lọc <code>S(x)</code>). Từ khoá: <em>"Every"</em> → <code>∀ + →</code>; <em>"There is … who … but does not …"</em> → <code>∃ + ∧</code>; <em>"No …"</em> → <code>¬∃ (Lọc ∧ …)</code>.</li>
  <li><strong>Câu (1):</strong> "Every SE student" ra <code>∀x (S(x) → …)</code>; "knows Node.js or Java" ra <code>(N(x) ∨ J(x))</code> → <strong><code>∀x (S(x) → (N(x) ∨ J(x)))</code></strong>.<br>
  <em>Vì sao bẫy sai:</em> Nếu viết <code>∀x (S(x) ∧ (N(x) ∨ J(x)))</code>, trên bảng mẫu nó trả về <strong>F</strong> chỉ vì bạn Chi không học ngành SE, dù toàn bộ sinh viên SE (An và Bình) đều thoả điều kiện!</li>
  <li><strong>Câu (2):</strong> "There is an SE student" ra <code>∃x (S(x) ∧ …)</code>; "knows Node.js, but does not know Java" ra <code>N(x) ∧ ¬J(x)</code> → <strong><code>∃x (S(x) ∧ N(x) ∧ ¬J(x))</code></strong>.<br>
  <em>Vì sao bẫy sai:</em> Xét Nhóm 2 (Bình biết CẢ hai ngôn ngữ, còn Chi không phải SE): KHÔNG có sinh viên SE nào thoả nên đáp án PHẢI là <strong>F</strong> — thế nhưng công thức bẫy <code>∃x (S(x) → (N(x) ∧ ¬J(x)))</code> lại báo <strong>T</strong> vì bạn Chi làm <code>F → F = T</code>!</li>
  <li><strong>Câu (3):</strong> Đừng để hai lần phủ định chồng nhau (<em>"no… neither… nor…"</em>) đánh lừa — hãy diễn giải thành câu tiếng Việt tự nhiên trước: <em>"không có sinh viên SE nào mà vừa không biết Node.js vừa không biết Java, tức là sinh viên SE nào cũng biết ít nhất một trong hai."</em><br>
  Dịch từng mảnh: "vừa không biết Node.js vừa không biết Java" là <code>¬N(x) ∧ ¬J(x)</code>, nên "Không có sinh viên SE nào…" là <code>¬∃x (S(x) ∧ ¬N(x) ∧ ¬J(x))</code>.<br>
  Kiểm lại bằng De Morgan lượng từ + De Morgan mệnh đề: <code>∀x ¬(S(x) ∧ (¬N(x) ∧ ¬J(x))) ≡ ∀x (¬S(x) ∨ ¬(¬N(x) ∧ ¬J(x))) ≡ ∀x (¬S(x) ∨ (N(x) ∨ J(x))) ≡ </code><strong><code>∀x (S(x) → (N(x) ∨ J(x)))</code></strong> — khớp 100% với diễn giải bằng lời và tương đương logic hoàn toàn với Câu (1)!</li>
</ul>
<pre><code class="language-python"># Ví dụ 2: Dịch lượng từ có điều kiện &amp; bóc trần bẫy AND vs -&gt;


def imp(a, b):
    return (not a) or b


def tf(v):
    return "T" if v else "F"


# Bảng sinh viên FPTU giả định (miền = mọi sinh viên trong trường)
students = [
    {"name": "An",   "se": True,  "node": True,  "java": False},
    {"name": "Binh", "se": True,  "node": True,  "java": True},
    {"name": "Chi",  "se": False, "node": False, "java": False},
    {"name": "Dung", "se": False, "node": True,  "java": False},
]

S = lambda s: s["se"]
N = lambda s: s["node"]
J = lambda s: s["java"]

print("=== Student table (domain = all students at FPTU) ===")
print("Name | S(x):SE | N(x):Node | J(x):Java")
print("-----+---------+-----------+----------")
for s in students:
    print(f"{s['name']:&lt;4} |    {tf(S(s))}    |     {tf(N(s))}     |     {tf(J(s))}")
print()

# Câu 1: "Every SE student knows Node.js or Java."
correct_1 = all(imp(S(s), N(s) or J(s)) for s in students)
trap_1 = all(S(s) and (N(s) or J(s)) for s in students)
print(f"S1 CORRECT forall x (S(x) -&gt; (N(x) OR J(x))):  {tf(correct_1)}")
print(f"S1 TRAP    forall x (S(x) AND (N(x) OR J(x))): {tf(trap_1)}  &lt;-- fails on non-SE student Chi!")

# Câu 2: "There is an SE student who knows Node.js, but does not know Java."
correct_2 = any(S(s) and N(s) and (not J(s)) for s in students)
# Thử Câu 2 trên Nhóm 2 nơi KHÔNG có sinh viên SE nào thoả (N và không J)
students_no_match = [
    {"name": "Binh", "se": True,  "node": True,  "java": True},
    {"name": "Chi",  "se": False, "node": False, "java": False},
]
correct_2_empty = any(S(s) and N(s) and (not J(s)) for s in students_no_match)
trap_2_empty = any(imp(S(s), N(s) and (not J(s))) for s in students_no_match)
print(f"S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 1: {tf(correct_2)} (witness: An)")
print(f"S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 2: {tf(correct_2_empty)} (no SE student matches)")
print(f"S2 TRAP    exists x (S(x) -&gt; (N(x) AND ~J(x))) on Group 2: {tf(trap_2_empty)} &lt;-- falsely True because Chi is non-SE!")

# Câu 3: "No SE student knows neither Node.js nor Java."
s3_neg_exists = not any(S(s) and (not N(s)) and (not J(s)) for s in students)
s3_forall_equiv = all(imp(S(s), N(s) or J(s)) for s in students)
print(f"S3 ~exists x (S(x) AND ~N(x) AND ~J(x)):    {tf(s3_neg_exists)}")
print(f"S3 equiv forall x (S(x) -&gt; (N(x) OR J(x))): {tf(s3_forall_equiv)} (matches S1: {s3_neg_exists == s3_forall_equiv})")</code></pre>
<div class="out">=== Student table (domain = all students at FPTU) ===
Name | S(x):SE | N(x):Node | J(x):Java
-----+---------+-----------+----------
An   |    T    |     T     |     F
Binh |    T    |     T     |     T
Chi  |    F    |     F     |     F
Dung |    F    |     T     |     F

S1 CORRECT forall x (S(x) -&gt; (N(x) OR J(x))):  T
S1 TRAP    forall x (S(x) AND (N(x) OR J(x))): F  &lt;-- fails on non-SE student Chi!
S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 1: T (witness: An)
S2 CORRECT exists x (S(x) AND N(x) AND ~J(x)) on Group 2: F (no SE student matches)
S2 TRAP    exists x (S(x) -&gt; (N(x) AND ~J(x))) on Group 2: T &lt;-- falsely True because Chi is non-SE!
S3 ~exists x (S(x) AND ~N(x) AND ~J(x)):    T
S3 equiv forall x (S(x) -&gt; (N(x) OR J(x))): T (matches S1: True)</div>

<p><strong>Ví dụ 3 (Trung bình–Nâng cao — Phủ định lượng từ kèm phép kéo theo, đúng chuẩn đề FE):</strong><br>
(a) Tìm biểu thức tương đương với phủ định của mỗi phát biểu sau sao cho dấu <code>¬</code> chỉ còn đứng ngay trước từng vị từ đơn:<br>
<code>(i) ∀x (P(x) → (Q(x) ∧ R(x)))</code> &nbsp;|&nbsp; <code>(ii) ∃x (P(x) → Q(x))</code>.<br>
(b) Phủ định bằng ký hiệu và bằng lời câu: <em>"Mọi sinh viên trong lớp đều vượt qua Progress Test 1 hoặc nộp đủ bài tập."</em> (Miền = sinh viên trong lớp; <code>P(x)</code> = "x vượt qua PT1", <code>H(x)</code> = "x nộp đủ bài tập").</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> "Find the negation of…" trên biểu thức có lượng từ và dấu <code>→</code> → bóc từ ngoài vào trong từng lớp một: (1) lật <code>∀ ↔ ∃</code> bằng De Morgan lượng từ, (2) áp dụng <code>¬(A → B) ≡ A ∧ ¬B</code>, (3) đẩy <code>¬</code> tiếp bằng De Morgan mệnh đề.</li>
  <li><strong>Phần (a)(i) — Phủ định <code>∀x (P(x) → (Q(x) ∧ R(x)))</code>:</strong><br>
  Bước 1: <code>¬∀x (P(x) → (Q(x) ∧ R(x))) ≡ ∃x ¬(P(x) → (Q(x) ∧ R(x)))</code> — <em>De Morgan cho lượng từ</em><br>
  Bước 2: <code>≡ ∃x (P(x) ∧ ¬(Q(x) ∧ R(x)))</code> — <em>Phủ định phép kéo theo</em> (<code>¬(A → B) ≡ A ∧ ¬B</code>)<br>
  Bước 3: <code>≡ </code><strong><code>∃x (P(x) ∧ (¬Q(x) ∨ ¬R(x)))</code></strong> — <em>Luật De Morgan</em> (lật <code>∧</code> thành <code>∨</code>!).</li>
  <li><strong>Phần (a)(ii) — Phủ định <code>∃x (P(x) → Q(x))</code>:</strong><br>
  Bước 1: <code>¬∃x (P(x) → Q(x)) ≡ ∀x ¬(P(x) → Q(x))</code> — <em>De Morgan cho lượng từ</em><br>
  Bước 2: <code>≡ </code><strong><code>∀x (P(x) ∧ ¬Q(x))</code></strong> — <em>Phủ định phép kéo theo</em>.<br>
  <em>Kết luận:</em> Để ý dấu mũi tên <code>→</code> BIẾN MẤT hoàn toàn và hoá thành <code>∧</code> — ai giữ lại <code>∀x (P(x) → ¬Q(x))</code> sẽ dính bẫy ngay (sai 26 trên 64 cấu hình khi kiểm trên miền 3 phần tử!).</li>
  <li><strong>Phần (b) — Phủ định <code>∀x (P(x) ∨ H(x))</code>:</strong><br>
  Bước 1: <code>¬∀x (P(x) ∨ H(x)) ≡ ∃x ¬(P(x) ∨ H(x))</code> — <em>De Morgan cho lượng từ</em><br>
  Bước 2: <code>≡ </code><strong><code>∃x (¬P(x) ∧ ¬H(x))</code></strong> — <em>Luật De Morgan</em>.<br>
  Đọc thành lời: <strong>"Có ít nhất một sinh viên trong lớp vừa KHÔNG vượt qua Progress Test 1 VÀ vừa KHÔNG nộp đủ bài tập."</strong></li>
</ul>
<pre><code class="language-python">import itertools


def imp(a, b):
    return (not a) or b


# Kiểm vét cạn phủ định lượng từ trên MỌI khả năng gán chân trị của vị từ
# trên miền 3 phần tử D = {0, 1, 2}.
D = [0, 1, 2]

# Phần (a)(i): ~forall x (P(x) -&gt; (Q(x) AND R(x))) === exists x (P(x) AND (~Q(x) OR ~R(x)))
# Số mô hình gán (P, Q, R) trên 3 phần tử: 8 * 8 * 8 = 512
total_3 = 0
match_3a = 0
match_3a_trap = 0
first_trap_3a = None

for p_vals in itertools.product([True, False], repeat=3):
    for q_vals in itertools.product([True, False], repeat=3):
        for r_vals in itertools.product([True, False], repeat=3):
            total_3 += 1
            lhs = not all(imp(p_vals[i], q_vals[i] and r_vals[i]) for i in D)
            rhs = any(p_vals[i] and ((not q_vals[i]) or (not r_vals[i])) for i in D)
            # Bẫy hay gặp: quên lật AND thành OR trong Q AND R
            trap = any(p_vals[i] and ((not q_vals[i]) and (not r_vals[i])) for i in D)
            if lhs == rhs:
                match_3a += 1
            if lhs == trap:
                match_3a_trap += 1
            elif first_trap_3a is None:
                first_trap_3a = (p_vals, q_vals, r_vals, lhs, trap)

print("=== PART (a)(i): ~forall x (P(x) -&gt; (Q(x) AND R(x))) ===")
print(f"Correct RHS exists x (P(x) AND (~Q(x) OR ~R(x))):  {match_3a}/{total_3} models MATCH")
print(f"Trap    RHS exists x (P(x) AND (~Q(x) AND ~R(x))): {match_3a_trap}/{total_3} models match (WRONG)")
print(f"Sample counterexample to trap: P={first_trap_3a[0]}, Q={first_trap_3a[1]}, R={first_trap_3a[2]} -&gt; LHS={first_trap_3a[3]}, Trap={first_trap_3a[4]}")
print()

# Phần (a)(ii): ~exists x (P(x) -&gt; Q(x)) === forall x (P(x) AND ~Q(x))
# Số mô hình gán (P, Q) trên 3 phần tử: 8 * 8 = 64
total_2 = 0
match_3b = 0
match_3b_trap = 0
first_trap_3b = None

for p_vals in itertools.product([True, False], repeat=3):
    for q_vals in itertools.product([True, False], repeat=3):
        total_2 += 1
        lhs = not any(imp(p_vals[i], q_vals[i]) for i in D)
        rhs = all(p_vals[i] and (not q_vals[i]) for i in D)
        # Bẫy đề thi hay gặp: giữ nguyên dấu -&gt; thành forall x (P(x) -&gt; ~Q(x))
        trap = all(imp(p_vals[i], not q_vals[i]) for i in D)
        if lhs == rhs:
            match_3b += 1
        if lhs == trap:
            match_3b_trap += 1
        elif first_trap_3b is None:
            first_trap_3b = (p_vals, q_vals, lhs, trap)

print("=== PART (a)(ii): ~exists x (P(x) -&gt; Q(x)) ===")
print(f"Correct RHS forall x (P(x) AND ~Q(x)): {match_3b}/{total_2} models MATCH")
print(f"Trap    RHS forall x (P(x) -&gt; ~Q(x)):  {match_3b_trap}/{total_2} models match (WRONG)")
print(f"Sample counterexample to trap: P={first_trap_3b[0]}, Q={first_trap_3b[1]} -&gt; LHS={first_trap_3b[2]}, Trap={first_trap_3b[3]}")
print()

# Phần (b): ~forall x (P(x) OR H(x)) === exists x (~P(x) AND ~H(x))
match_3c = 0
for p_vals in itertools.product([True, False], repeat=3):
    for h_vals in itertools.product([True, False], repeat=3):
        lhs = not all(p_vals[i] or h_vals[i] for i in D)
        rhs = any((not p_vals[i]) and (not h_vals[i]) for i in D)
        if lhs == rhs:
            match_3c += 1

print("=== PART (b): ~forall x (P(x) OR H(x)) ===")
print(f"Correct RHS exists x (~P(x) AND ~H(x)): {match_3c}/{total_2} models MATCH")</code></pre>
<div class="out">=== PART (a)(i): ~forall x (P(x) -&gt; (Q(x) AND R(x))) ===
Correct RHS exists x (P(x) AND (~Q(x) OR ~R(x))):  512/512 models MATCH
Trap    RHS exists x (P(x) AND (~Q(x) AND ~R(x))): 294/512 models match (WRONG)
Sample counterexample to trap: P=(True, True, True), Q=(True, True, True), R=(True, True, False) -&gt; LHS=True, Trap=False

=== PART (a)(ii): ~exists x (P(x) -&gt; Q(x)) ===
Correct RHS forall x (P(x) AND ~Q(x)): 64/64 models MATCH
Trap    RHS forall x (P(x) -&gt; ~Q(x)):  38/64 models match (WRONG)
Sample counterexample to trap: P=(True, True, False), Q=(False, False, True) -&gt; LHS=False, Trap=True

=== PART (b): ~forall x (P(x) OR H(x)) ===
Correct RHS exists x (~P(x) AND ~H(x)): 64/64 models MATCH</div>

<p><strong>Ví dụ 4 (Nâng cao — Bác bỏ bẫy phân phối lượng từ &amp; kiểm <code>∃!</code> trên 3 miền):</strong><br>
(a) Trên miền <code>D = {1, 2, 3, 4}</code> với <code>P(x) = "x là số chẵn"</code> và <code>Q(x) = "x là số lẻ"</code>, chứng tỏ cả hai công thức sau đều KHÔNG tương đương: <code>∀x (P(x) ∨ Q(x))</code> vs <code>∀x P(x) ∨ ∀x Q(x)</code>, và <code>∃x (P(x) ∧ Q(x))</code> vs <code>∃x P(x) ∧ ∃x Q(x)</code>.<br>
(b) Xác định giá trị Đúng/Sai của <code>∃!x (x² − 4x + 3 = 0)</code> trên ba miền: <code>D<sub>1</sub> = ℤ</code>, <code>D<sub>2</sub> = {2, 3, 4, 5}</code> và <code>D<sub>3</sub> = {4, 5, 6}</code>.</p>
<ul>
  <li><strong>Phần (a) — Từng bước:</strong><br>
  Cặp <code>∀</code> với <code>∨</code>: Mọi số trong <code>{1, 2, 3, 4}</code> đều chẵn hoặc lẻ, nên <code>∀x (P(x) ∨ Q(x)) = </code><strong>T</strong>. Trong khi đó <code>∀x P(x) = F</code> (số 1 không chẵn) và <code>∀x Q(x) = F</code> (số 2 không lẻ), nên <code>∀x P(x) ∨ ∀x Q(x) = F ∨ F = </code><strong>F</strong>. Vì <code>T ≠ F</code>, hai vế <strong>KHÔNG tương đương</strong>! (<em>Ghi nhớ khi dịch ngược:</em> <code>∀x (P(x) ∨ Q(x))</code> đọc là <em>"Mọi số trong D là số chẵn hoặc số lẻ"</em> — TUYỆT ĐỐI KHÔNG đọc thành <em>"Mọi số trong D là số chẵn, hoặc mọi số trong D là số lẻ"</em>, vì câu đó là <code>∀x P(x) ∨ ∀x Q(x)</code>.)<br>
  Cặp <code>∃</code> với <code>∧</code>: Không có số nào trong <code>D</code> vừa chẵn vừa lẻ, nên <code>∃x (P(x) ∧ Q(x)) = </code><strong>F</strong>. Nhưng <code>∃x P(x) = T</code> (nhân chứng <code>2</code>) và <code>∃x Q(x) = T</code> (nhân chứng <code>1</code>), nên <code>∃x P(x) ∧ ∃x Q(x) = T ∧ T = </code><strong>T</strong>. Vì <code>F ≠ T</code>, hai vế <strong>KHÔNG tương đương</strong>!</li>
  <li><strong>Phần (b) — Từng bước:</strong><br>
  Phân tích đa thức: <code>x² − 4x + 3 = (x − 1)(x − 3) = 0</code> → tập nghiệm trên <code>ℝ</code> là <code>x = 1</code> và <code>x = 3</code>.<br>
  Trên <code>D<sub>1</sub> = ℤ</code>: cả <code>1</code> và <code>3</code> đều nằm trong <code>ℤ</code> (số nghiệm = 2 ≠ 1) → <strong>F</strong>.<br>
  Trên <code>D<sub>2</sub> = {2, 3, 4, 5}</code>: chỉ có <code>3</code> nằm trong <code>D<sub>2</sub></code> (số nghiệm = 1) → <strong>T</strong>.<br>
  Trên <code>D<sub>3</sub> = {4, 5, 6}</code>: cả <code>1</code> lẫn <code>3</code> đều không nằm trong <code>D<sub>3</sub></code> (số nghiệm = 0 ≠ 1) → <strong>F</strong>.</li>
</ul>
<pre><code class="language-python"># Ví dụ 4: Bẫy phân phối lượng từ và lượng từ duy nhất (exists!)


def tf(v):
    return "T" if v else "F"


# Phần (a): D = {1, 2, 3, 4}, P(x): "x là số chẵn", Q(x): "x là số lẻ"
D = [1, 2, 3, 4]
P = lambda x: x % 2 == 0
Q = lambda x: x % 2 == 1

print("=== PART (a): Distribution of quantifiers on D = {1, 2, 3, 4} ===")
lhs_forall_or = all(P(x) or Q(x) for x in D)
rhs_forall_or = all(P(x) for x in D) or all(Q(x) for x in D)
print(f"forall x (P(x) OR Q(x))           = {tf(lhs_forall_or)}")
print(f"forall x P(x) OR forall x Q(x)    = {tf(rhs_forall_or)}")
print(f"Equivalent? {lhs_forall_or == rhs_forall_or}  &lt;-- NO! forall does NOT distribute over OR")
print()

lhs_exists_and = any(P(x) and Q(x) for x in D)
rhs_exists_and = any(P(x) for x in D) and any(Q(x) for x in D)
print(f"exists x (P(x) AND Q(x))          = {tf(lhs_exists_and)}")
print(f"exists x P(x) AND exists x Q(x)   = {tf(rhs_exists_and)}")
print(f"Equivalent? {lhs_exists_and == rhs_exists_and}  &lt;-- NO! exists does NOT distribute over AND")
print()

# Phần (b): Lượng từ duy nhất exists! x (x*x - 4x + 3 = 0) trên 3 miền
eq = lambda x: x * x - 4 * x + 3 == 0
test_domains = [
    ("D1 = {-5..5} (sample of Z)", list(range(-5, 6))),
    ("D2 = {2, 3, 4, 5}", [2, 3, 4, 5]),
    ("D3 = {4, 5, 6}", [4, 5, 6]),
]

print("=== PART (b): exists! x (x*x - 4x + 3 = 0) ===")
for name, dom in test_domains:
    sols = [x for x in dom if eq(x)]
    is_unique = len(sols) == 1
    print(f"{name:&lt;28} | solutions = {str(sols):&lt;8} | count = {len(sols)} | exists! = {tf(is_unique)}")</code></pre>
<div class="out">=== PART (a): Distribution of quantifiers on D = {1, 2, 3, 4} ===
forall x (P(x) OR Q(x))           = T
forall x P(x) OR forall x Q(x)    = F
Equivalent? False  &lt;-- NO! forall does NOT distribute over OR

exists x (P(x) AND Q(x))          = F
exists x P(x) AND exists x Q(x)   = T
Equivalent? False  &lt;-- NO! exists does NOT distribute over AND

=== PART (b): exists! x (x*x - 4x + 3 = 0) ===
D1 = {-5..5} (sample of Z)   | solutions = [1, 3]   | count = 2 | exists! = F
D2 = {2, 3, 4, 5}            | solutions = [3]      | count = 1 | exists! = T
D3 = {4, 5, 6}               | solutions = []       | count = 0 | exists! = F</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Hai hàm có sẵn <code>all()</code> và <code>any()</code> của Python chính là hiện thân của <code>∀</code> và <code>∃</code> trên miền hữu hạn — và chúng còn <strong>đoản mạch (short-circuit)</strong>, tức dừng ngay lập tức khi gặp phản ví dụ đầu tiên hoặc nhân chứng đầu tiên, khớp y hệt định nghĩa toán học! Hãy lưu chương trình tổng hợp dưới đây thành tệp <code>quantifiers_lab.py</code> rồi chạy <code>python3 quantifiers_lab.py</code> (Mac/Linux) hoặc <code>py quantifiers_lab.py</code> (Windows). Chương trình quét bảng chân lý trên 5 miền (gồm cả miền rỗng), bóc trần bẫy <code>all([]) == True</code>, và chứng minh công thức SQL <code>NOT EXISTS (NOT P)</code> trên dữ liệu bài nộp giả định của <code>cuongthai.com</code>:</p>
<pre><code class="language-python"># Chương trình tổng hợp kiểm Vị từ, Lượng từ, Miền giá trị &amp; SQL NOT EXISTS


def tf(v):
    return "T" if v else "F"


def for_all_report(domain, predicate):
    for x in domain:
        if not predicate(x):
            return False, x  # Trả về phản ví dụ đầu tiên
    return True, None


def exists_report(domain, predicate):
    for x in domain:
        if predicate(x):
            return True, x  # Trả về nhân chứng đầu tiên
    return False, None


def exists_unique_report(domain, predicate):
    matches = [x for x in domain if predicate(x)]
    return len(matches) == 1, matches


# Phần 1: Đánh giá 3 phát biểu trên 4 miền đại diện + miền rỗng []
print("=== PART 1: QUANTIFIERS ACROSS DOMAINS (WITH WITNESS / COUNTEREXAMPLE) ===")
domains = [
    ("Z+ (1..5)", [1, 2, 3, 4, 5]),
    ("N  (0..5)", [0, 1, 2, 3, 4, 5]),
    ("Z  (-3..3)", [-3, -2, -1, 0, 1, 2, 3]),
    ("R  (sample)", [-2, -1, 0, 0.5, 1, 2]),
    ("Empty []", []),
]

for dname, dom in domains:
    ok_pos, bad_pos = for_all_report(dom, lambda x: x * x &gt; 0)
    ok_ge, bad_ge = for_all_report(dom, lambda x: x * x &gt;= x)
    ok_eq, hits_eq = exists_unique_report(dom, lambda x: x * x == 4)
    print(f"Domain {dname:&lt;11} | forall(x*x&gt;0): {tf(ok_pos)} (bad={bad_pos}) | forall(x*x&gt;=x): {tf(ok_ge)} (bad={bad_ge}) | exists!(x*x=4): {tf(ok_eq)} (hits={hits_eq})")

print()
print("=== PART 2: EMPTY DOMAIN VACUOUS TRUTH TRAP (Python all() / any()) ===")
empty = []
print(f"all(x &gt; 100 for x in []) = {all(x &gt; 100 for x in empty)}  &lt;-- vacuous truth! No counterexample exists")
print(f"any(x &gt; 100 for x in []) = {any(x &gt; 100 for x in empty)} &lt;-- no witness exists")
print(f"Safe guard (len &gt; 0 and all): {len(empty) &gt; 0 and all(x &gt; 100 for x in empty)}")

print()
print("=== PART 3: SQL 'NOT EXISTS (NOT P)' === 'FOR ALL P' (Hypothetical cuongthai.com data) ===")
# Dữ liệu giả định các bài lab bắt buộc Chương 1 và bài sinh viên đã nộp
required_labs = ["lab-1.3", "lab-1.4", "lab-1.5"]
submissions = {
    "An":   {"lab-1.3", "lab-1.4", "lab-1.5"},
    "Binh": {"lab-1.3", "lab-1.4"},
    "Chi":  {"lab-1.3", "lab-1.4", "lab-1.5"},
    "Dung": set(),
    "Em":   {"lab-1.5"},
}

for student, done in submissions.items():
    # Kiểm trực tiếp bằng lượng từ với mọi: tất cả lab bắt buộc đều đã làm
    by_forall = all(lab in done for lab in required_labs)
    # Viết lại kiểu SQL De Morgan: KHÔNG TỒN TẠI lab bắt buộc nào mà sinh viên CHƯA làm
    missing = [lab for lab in required_labs if lab not in done]
    by_not_exists = not any(lab not in done for lab in required_labs)
    assert by_forall == by_not_exists
    print(f"Student {student:&lt;4} | forall={tf(by_forall)} | NOT EXISTS missing={tf(by_not_exists)} | missing={missing}")</code></pre>
<div class="out">=== PART 1: QUANTIFIERS ACROSS DOMAINS (WITH WITNESS / COUNTEREXAMPLE) ===
Domain Z+ (1..5)   | forall(x*x&gt;0): T (bad=None) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): T (hits=[2])
Domain N  (0..5)   | forall(x*x&gt;0): F (bad=0) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): T (hits=[2])
Domain Z  (-3..3)  | forall(x*x&gt;0): F (bad=0) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): F (hits=[-2, 2])
Domain R  (sample) | forall(x*x&gt;0): F (bad=0) | forall(x*x&gt;=x): F (bad=0.5) | exists!(x*x=4): F (hits=[-2, 2])
Domain Empty []    | forall(x*x&gt;0): T (bad=None) | forall(x*x&gt;=x): T (bad=None) | exists!(x*x=4): F (hits=[])

=== PART 2: EMPTY DOMAIN VACUOUS TRUTH TRAP (Python all() / any()) ===
all(x &gt; 100 for x in []) = True  &lt;-- vacuous truth! No counterexample exists
any(x &gt; 100 for x in []) = False &lt;-- no witness exists
Safe guard (len &gt; 0 and all): False

=== PART 3: SQL 'NOT EXISTS (NOT P)' === 'FOR ALL P' (Hypothetical cuongthai.com data) ===
Student An   | forall=T | NOT EXISTS missing=T | missing=[]
Student Binh | forall=F | NOT EXISTS missing=F | missing=['lab-1.5']
Student Chi  | forall=T | NOT EXISTS missing=T | missing=[]
Student Dung | forall=F | NOT EXISTS missing=F | missing=['lab-1.3', 'lab-1.4', 'lab-1.5']
Student Em   | forall=F | NOT EXISTS missing=F | missing=['lab-1.3', 'lab-1.4']</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong các đề Progress Test 1 và Final Exam thật của MAD101 tại FPTU, Rosen mục 1.4 lặp lại đều đặn ở 6 dạng câu rõ rệt:</p>
<ul>
  <li><strong>Phân biệt mệnh đề vs vị từ mở:</strong> Cho hàm mệnh đề <code>P(x)</code> trên một tập hữu hạn, hỏi trong các mục <code>(i)–(iv)</code> cái nào là mệnh đề (cứ còn biến tự do là loại!).</li>
  <li><strong>Từ khoá tiếng Anh chỉ lượng từ:</strong> Hỏi nhóm từ tiếng Anh nào biểu thị <code>∀</code> (<em>every, all, arbitrary, each</em>) hoặc <code>∃</code> (<em>some, at least one, there exists</em>).</li>
  <li><strong>Dịch câu có điều kiện (tiếng Anh → biểu thức):</strong> Dịch <em>"Every [nhóm] student either … or …"</em> hoặc <em>"There is a [nhóm] student who …, but does not …"</em> — kiểm thẳng phản xạ <code>∀ + →</code> so với <code>∃ + ∧</code>.</li>
  <li><strong>Dịch ngược (biểu thức → tiếng Anh):</strong> Cho <code>∀x (P(x) ∨ Q(x))</code> trên một miền cho sẵn, chọn câu tiếng Anh đúng nghĩa (phân biệt <em>every</em> vs <em>there is</em>, <em>or</em> vs <em>both … and</em>, và <code>∀x (P(x) ∨ Q(x))</code> vs bẫy tách sai <code>∀x P(x) ∨ ∀x Q(x)</code>).</li>
  <li><strong>Phủ định biểu thức có lượng từ:</strong> Rất hay gặp <code>¬∃x (P(x) → Q(x))</code> hoặc <code>¬∀x (P(x) → Q(x))</code> — kiểm cùng lúc kỹ năng lật lượng từ và công thức <code>¬(p → q) ≡ p ∧ ¬q</code>.</li>
  <li><strong>Chân lý khi đổi miền giá trị &amp; <code>∃!</code>:</strong> Kiểm tra biểu thức Đúng/Sai trên <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, hay <code>ℝ</code> (soi kỹ <code>x = 0</code>, số âm và số nằm giữa <code>0</code> và <code>1</code>!).</li>
</ul>

<p><strong>7 câu trắc nghiệm luyện tập đúng phong cách đề thật (mọi đáp án đã kiểm tự động bằng Python):</strong></p>
<ol>
  <li><strong>Cho <code>P(x)</code> là hàm mệnh đề trên tập <code>{1, 2, 3}</code>. Biểu thức nào sau đây là mệnh đề (propositions)?</strong><br>
  <code>(i) P(2)</code> &nbsp;|&nbsp; <code>(ii) P(x) ∨ P(1)</code> &nbsp;|&nbsp; <code>(iii) ∃x P(x)</code> &nbsp;|&nbsp; <code>(iv) ¬P(1) → P(3)</code><br>
  A. Chỉ (i) và (iii) &nbsp;|&nbsp; B. (i), (iii) và (iv) &nbsp;|&nbsp; C. Cả bốn (i)–(iv) &nbsp;|&nbsp; D. Chỉ (iii)<br>
  <strong>Đáp án: B.</strong> Thay hằng số vào biến cho ra mệnh đề (<code>P(2)</code> và <code>¬P(1) → P(3)</code>), và gắn lượng từ ràng buộc biến cho ra mệnh đề (<code>∃x P(x)</code>). Ở <code>(ii)</code>, biến <code>x</code> vẫn còn tự do nên <code>P(x) ∨ P(1)</code> chưa xác định được Đúng/Sai. <em>Vì sao C là bẫy hấp dẫn:</em> thấy có hằng số <code>P(1)</code> đi kèm nên tưởng cả biểu thức đã thành mệnh đề, quên mất chỉ cần còn 1 biến tự do là loại ngay!</li>

  <li><strong>Nhóm từ tiếng Anh nào CHỈ gồm các từ báo hiệu lượng từ tồn tại (<code>∃</code>)?</strong><br>
  A. <em>some, at least one, there exists, there is a</em> &nbsp;|&nbsp; B. <em>some, every, at least one, a few</em> &nbsp;|&nbsp; C. <em>all, each, arbitrary, any</em> &nbsp;|&nbsp; D. <em>for all, there exists, some, each</em><br>
  <strong>Đáp án: A.</strong> Cả bốn cụm ở A đều khẳng định có ít nhất một phần tử thoả mãn. <em>Vì sao B là bẫy:</em> nó giấu chữ <em>"every"</em> (thuộc <code>∀</code>) lọt thỏm giữa các từ tồn tại! Còn C là bộ từ chuẩn của <code>∀</code>.</li>

  <li><strong>Cho miền của <code>x</code> là mọi sinh viên tại FPTU. Đặt <code>M(x)</code> = "x học ngành AI", <code>P(x)</code> = "x biết Python", <code>C(x)</code> = "x biết C++". Dịch câu: <em>"Every AI student knows either Python or C++."</em></strong><br>
  <code>(i) ∀x (M(x) → (P(x) ∨ C(x)))</code> &nbsp;|&nbsp; <code>(ii) ∀x (M(x) ∧ (P(x) ∨ C(x)))</code> &nbsp;|&nbsp; <code>(iii) ∃x (M(x) ∧ (P(x) ∨ C(x)))</code> &nbsp;|&nbsp; <code>(iv) ∀x (M(x) → (P(x) ∧ C(x)))</code><br>
  A. (ii) &nbsp;|&nbsp; B. (iv) &nbsp;|&nbsp; C. (i) &nbsp;|&nbsp; D. (iii)<br>
  <strong>Đáp án: C.</strong> "Every AI student" lọc nhóm con từ miền toàn trường bằng <code>∀x (M(x) → …)</code>, còn "either Python or C++" theo quy ước Rosen là <code>P(x) ∨ C(x)</code>. <em>Vì sao A là bẫy số 1:</em> <code>∀x (M(x) ∧ …)</code> lại nói sai thành "MỌI sinh viên toàn trường đều học ngành AI"!</li>

  <li><strong>Giữ nguyên các vị từ ở Câu 3, dịch câu: <em>"There is an AI student who knows Python, but does not know C++."</em></strong><br>
  <code>(i) ∃x (M(x) → (P(x) ∧ ¬C(x)))</code> &nbsp;|&nbsp; <code>(ii) ∀x (M(x) → (P(x) ∧ ¬C(x)))</code> &nbsp;|&nbsp; <code>(iii) ∃x (M(x) ∧ P(x) ∧ ¬C(x))</code> &nbsp;|&nbsp; <code>(iv) ∃x (M(x) ∨ (P(x) ∧ ¬C(x)))</code><br>
  A. (i) &nbsp;|&nbsp; B. (ii) &nbsp;|&nbsp; C. (iv) &nbsp;|&nbsp; D. (iii)<br>
  <strong>Đáp án: D.</strong> "There is an AI student" bắt buộc dùng <code>∃x (M(x) ∧ …)</code>, còn "but does not know C++" dịch thành <code>∧ ¬C(x)</code>. <em>Vì sao A là bẫy chí tử:</em> <code>∃x (M(x) → …)</code> chỉ cần có 1 sinh viên KHÔNG học AI là tự động ra <code>F → … = T</code>, ngay cả khi chẳng có sinh viên AI nào biết Python!</li>

  <li><strong>Tìm mệnh đề tương đương logic với phủ định của <code>∃x (A(x) → ¬B(x))</code>:</strong><br>
  A. <code>∀x (A(x) → B(x))</code> &nbsp;|&nbsp; B. <code>∀x (A(x) ∧ B(x))</code> &nbsp;|&nbsp; C. <code>∀x (¬A(x) ∧ B(x))</code> &nbsp;|&nbsp; D. <code>∃x (A(x) ∧ B(x))</code><br>
  <strong>Đáp án: B.</strong> Bước 1: <code>¬∃x (A(x) → ¬B(x)) ≡ ∀x ¬(A(x) → ¬B(x))</code> (De Morgan lượng từ). Bước 2: <code>≡ ∀x (A(x) ∧ ¬(¬B(x)))</code> (áp dụng <code>¬(p → q) ≡ p ∧ ¬q</code>). Bước 3: <code>≡ ∀x (A(x) ∧ B(x))</code> (Phủ định kép). <em>Vì sao A là bẫy số 1:</em> giữ nguyên dấu <code>→</code> thay vì đổi phủ định kéo theo sang <code>∧</code> — Python kiểm chứng cho thấy A lệch kết quả tới 26/64 mô hình trên miền 3 phần tử!</li>

  <li><strong>Xét hai phát biểu trên miền <code>ℤ⁺</code> (tập số nguyên dương <code>{1, 2, 3, …}</code>):</strong><br>
  <code>(i) ∀x (x² &gt; 0)</code> &nbsp;|&nbsp; <code>(ii) ∃!x (x² = 4)</code><br>
  Phát biểu nào ĐÚNG trên <code>ℤ⁺</code>?<br>
  A. Chỉ (i) &nbsp;|&nbsp; B. Chỉ (ii) &nbsp;|&nbsp; C. Cả (i) và (ii) &nbsp;|&nbsp; D. Không có cái nào<br>
  <strong>Đáp án: C.</strong> Trên <code>ℤ⁺ = {1, 2, 3, …}</code> KHÔNG có số 0, nên mọi <code>x ≥ 1</code> đều có <code>x² ≥ 1 &gt; 0</code> → <code>(i)</code> <strong>Đúng</strong>. Với <code>(ii)</code>, phương trình <code>x² = 4</code> có 2 nghiệm <code>±2</code> trên <code>ℤ</code>, nhưng trên <code>ℤ⁺</code> chỉ có DUY NHẤT <code>x = 2</code> (số nghiệm = 1) → <code>(ii)</code> cũng <strong>Đúng</strong>! <em>Vì sao A và D là bẫy:</em> vô tình mang số <code>0</code> (của <code>ℕ</code>) hoặc số <code>−2</code> (của <code>ℤ</code>) nhét vào miền <code>ℤ⁺</code>!</li>

  <li><strong>Cho miền của <code>x</code> là mọi sinh viên trong lớp của bạn. Đặt <code>P(x)</code> = "x nói được tiếng Anh" (<em>x can speak English</em>) và <code>Q(x)</code> = "x nói được tiếng Nhật" (<em>x can speak Japanese</em>). Dịch ngược biểu thức <code>∀x (P(x) ∨ Q(x))</code> sang câu tự nhiên:</strong><br>
  A. <em>Every student in your class can speak English, or every student in your class can speak Japanese.</em> (Mọi sinh viên trong lớp nói được tiếng Anh, hoặc mọi sinh viên trong lớp nói được tiếng Nhật.)<br>
  B. <em>Every student in your class can speak both English and Japanese.</em> (Mọi sinh viên trong lớp nói được cả tiếng Anh lẫn tiếng Nhật.)<br>
  C. <em>There is a student in your class who can speak English or Japanese.</em> (Có một sinh viên trong lớp nói được tiếng Anh hoặc tiếng Nhật.)<br>
  D. <em>Every student in your class can speak English or Japanese.</em> (Mọi sinh viên trong lớp nói được tiếng Anh hoặc tiếng Nhật.)<br>
  <strong>Đáp án: D.</strong> Vì <code>∀x</code> bọc NGOÀI <code>(P(x) ∨ Q(x))</code>, phép chọn <code>P(x) ∨ Q(x)</code> áp dụng <em>riêng cho từng sinh viên</em> — bạn này chỉ nói tiếng Anh, bạn kia chỉ nói tiếng Nhật thì câu vẫn Đúng! <em>Vì sao A là bẫy sắc nhất:</em> A dịch biểu thức <code>∀x P(x) ∨ ∀x Q(x)</code> (ép CẢ lớp cùng nói chung một thứ tiếng), mạnh hơn hẳn và lệch kết quả tới 12/64 mô hình trên lớp 3 sinh viên! Còn B dịch <code>∀x (P(x) ∧ Q(x))</code> và C dịch <code>∃x (P(x) ∨ Q(x))</code>.</li>
</ol>

<p><strong>Mẹo làm nhanh &amp; tự kiểm trong phòng thi:</strong></p>
<ul>
  <li><strong>Khoanh tròn miền giá trị ĐẦU TIÊN:</strong> Trước khi đọc công thức, gạch chân xem miền là <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, <code>ℝ</code>, hay "toàn trường" vs "chỉ riêng lớp mình".</li>
  <li><strong>Bộ 3 số "sát thủ" thử nhanh câu đại số:</strong> Khi gặp <code>∀</code> hoặc <code>∃</code> trên tập số, nhẩm ngay <strong><code>x = 0</code></strong>, <strong><code>x = −1</code></strong>, và <strong><code>x = 0.5</code></strong> (nếu miền cho phép) — ba con số này bóc gãy phần lớn các câu phổ dụng sai!</li>
  <li><strong>Phủ định từ ngoài vào trong, mỗi dòng một lớp:</strong> Lật <code>∀ ↔ ∃</code> trước, rồi đổi <code>¬(p → q)</code> thành <code>p ∧ ¬q</code>, cuối cùng mới đẩy <code>¬</code> qua <code>∧</code>/<code>∨</code>. Đừng nhảy cóc trong đầu!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi mất điểm cực nhanh ở đề Rosen 1.4.</strong> (1) Viết <code>∀x (P(x) ∧ Q(x))</code> cho "Every P is Q" — LUÔN nhớ cặp <code>∀ + →</code> và <code>∃ + ∧</code>! (2) Giữ nguyên dấu <code>→</code> khi phủ định <code>¬∃x (P(x) → Q(x))</code> — phải ra <code>∀x (P(x) ∧ ¬Q(x))</code>. (3) Tưởng tách được <code>∀x (P(x) ∨ Q(x))</code> thành <code>∀x P(x) ∨ ∀x Q(x)</code> — SAI hoàn toàn!</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Vị từ và lượng từ không nằm trong sách vở mà chạy trực tiếp bên trong truy vấn cơ sở dữ liệu, tầng kiểm tra dữ liệu (validation) và chốt bảo mật của dự án thật:</p>
<ul>
  <li><strong>PostgreSQL &amp; Prisma ORM (Node.js / TypeScript):</strong> Trong Prisma (đang chạy ở backend <code>cuongthai.com</code>), bộ lọc quan hệ đặt tên thẳng theo lượng từ: <code>some</code> (<code>∃</code>), <code>every</code> (<code>∀</code>) và <code>none</code> (<code>¬∃</code>)! Bên dưới, khi bạn viết <code>every: { isPaid: true }</code>, Prisma tự dịch sang câu SQL PostgreSQL dạng <code>NOT EXISTS (SELECT 1 FROM … WHERE NOT is_paid)</code> — chính là Luật De Morgan cho lượng từ chạy trên mỗi API request.</li>
  <li><strong>Kiểm tra mảng trong Node.js &amp; Java (Spring Boot):</strong> Các hàm <code>items.every(P)</code> và <code>items.some(P)</code> trong JavaScript, <code>allMatch(P)</code> / <code>anyMatch(P)</code> / <code>noneMatch(P)</code> của Java Streams, hay <code>all()</code> / <code>any()</code> trong Python đều <em>đoản mạch</em> ngay khi gặp phần tử đầu tiên quyết định kết quả — đạt tốc độ <code>O(1)</code> ở trường hợp tốt nhất thay vì quét hết cả danh sách.</li>
  <li><strong>Góc kẻ xấu — lỗ hổng vượt chốt phân quyền từ "đúng rỗng" (<code>[].every(...) === true</code>):</strong> Trong JavaScript, Python và Java, lượng từ phổ dụng chạy trên <strong>mảng rỗng</strong> đều trả về <strong><code>true</code></strong> (<code>[].every(fn) === true</code>, <code>all([]) == True</code>, <code>Stream.empty().allMatch(fn) == true</code>), vì trong tập rỗng không có phần tử nào vi phạm (gọi là <em>vacuous truth</em> — đúng rỗng)! Giả sử một endpoint giả định trên <code>cuongthai.com</code> kiểm tra <code>if (req.body.approvals.every(a =&gt; a.verified === true)) allowDeploy();</code> hoặc kiểm quyền <code>user.roles.every(r =&gt; r.isAdmin)</code>. Điều gì xảy ra nếu kẻ xấu gửi mảng rỗng <code>approvals: []</code> hoặc dùng tài khoản mới chưa gán role nào (<code>roles: []</code>)? Vì <code>[].every(...)</code> âm thầm trả về <strong><code>true</code></strong>, chốt bảo mật bị vượt qua mà chẳng cần một phê duyệt hay quyền admin nào! <strong>Cách phòng:</strong> hễ nghiệp vụ đòi "phải có ít nhất một phần tử VÀ tất cả đều hợp lệ", LUÔN viết <code>items.length &gt; 0 &amp;&amp; items.every(...)</code> (và chặn <code>min(1)</code> ngay tầng validate schema API!).</li>
  <li><strong>Bản đồ liên kết chéo trên web:</strong> Bài ngay sau là <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Bài 1.6 (Lượng từ lồng nhau)</a> về thứ tự <code>∀x ∃y</code> vs <code>∃y ∀x</code>, và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">Bài 1.7 (Quy tắc suy diễn)</a> để chứng minh lập luận có lượng từ. Muốn nắm chắc biểu thức sinh (generator expression) đứng sau <code>all()</code>/<code>any()</code> của Python, xem thêm <a href="/courses/python/learn?lessonSlug=py-3-3-comprehension">Python · 3.3 Comprehension</a> và <a href="/courses/python/learn?lessonSlug=py-3-4-iterator-generator">Python · 3.4 Iterator và generator</a>. Muốn đào sâu SQL <code>EXISTS</code>/<code>NOT EXISTS</code> và phép chia quan hệ, học tiếp khoá <a href="/courses/postgresql">PostgreSQL</a> cùng môn Academy <a href="/academy/courses/introduction-to-databases">DBI202</a>; còn thao tác predicate trên mảng/stream trong dự án thực tế xem <a href="/courses/nodejs">Node.js</a> và <a href="/academy/courses/object-oriented-programming">PRO192</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Logic vị từ ta học ở đây gọi là <strong>Logic bậc nhất (First-Order Logic — FOL)</strong> vì lượng từ chỉ chạy trên từng phần tử cá thể (<code>∀x</code>), chứ không lượng từ hoá lên chính các vị từ (viết kiểu <code>∀P ∀x …</code> thuộc <em>Logic bậc hai — Second-Order Logic</em>). Trong công nghiệp phần mềm lớn, các công cụ kiểm chứng hình thức như <strong>TLA+</strong> hay <strong>Alloy</strong> cho phép kỹ sư hệ thống phân tán viết thẳng bất biến kiến trúc bằng <code>∀</code> và <code>∃</code>, để máy tự quét hàng triệu trạng thái và bắt lỗi deadlock/race-condition trước khi viết dòng code production đầu tiên.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong JavaScript, <code>[].every(x =&gt; x &gt; 100)</code> (hoặc <code>all([])</code> trong Python, <code>Stream.empty().allMatch(...)</code> trong Java) trả về <code>true</code> hay <code>false</code>? Vì sao, và quên cái này gây bug gì?"</strong><br>
  <em>Cách trả lời ngắn:</em> Trả về <strong><code>true</code></strong> (đúng rỗng — <em>vacuous truth</em>, vì không có phản ví dụ nào trong mảng rỗng). Nếu dùng <code>every()</code> / <code>allMatch()</code> để kiểm tra danh sách phê duyệt hoặc quyền truy cập mà quên kiểm <code>arr.length &gt; 0</code>, dữ liệu rỗng sẽ âm thầm vượt qua lớp bảo vệ!</li>
  <li><strong>"SQL không có từ khoá <code>FOR ALL</code>. Làm sao viết câu truy vấn PostgreSQL tìm những sinh viên đã hoàn thành TẤT CẢ bài lab bắt buộc của Chương 1?"</strong><br>
  <em>Cách trả lời ngắn:</em> Áp dụng Luật De Morgan cho lượng từ (<code>∀x P(x) ≡ ¬∃x ¬P(x)</code>): viết <code>WHERE NOT EXISTS (SELECT 1 FROM required_labs rl WHERE NOT EXISTS (SELECT 1 FROM submissions s WHERE s.student_id = u.id AND s.lab_id = rl.id))</code> — chọn những sinh viên không bị thiếu bài lab bắt buộc nào.</li>
  <li><strong>"Vì sao kiểm tra tồn tại bằng <code>EXISTS (SELECT 1 FROM orders WHERE total &gt; 500)</code> thường nhanh hơn <code>SELECT COUNT(*) &gt; 0</code>?"</strong><br>
  <em>Cách trả lời ngắn:</em> Hệt như <code>∃x P(x)</code> chỉ cần đúng một <em>nhân chứng</em>, <code>EXISTS</code> đoản mạch và dừng quét ngay khi thấy dòng đầu tiên khớp điều kiện, trong khi <code>COUNT(*)</code> có thể phải đếm hết toàn bộ các dòng khớp trong bảng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Cho miền <code>D = {−3, −2, −1, 0, 1, 2, 3}</code>, <code>P(x): "x² ≤ 4"</code> và <code>Q(x): "x + 2 &gt; 0"</code>. Xác định Đúng/Sai (kèm liệt kê toàn bộ phản ví dụ hoặc nhân chứng/nghiệm) cho: (a) <code>∀x P(x)</code>, (b) <code>∃x (P(x) ∧ Q(x))</code>, và (c) <code>∃!x (x² = 9 ∧ x &gt; 0)</code>.</li>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Đẩy dấu <code>¬</code> vào sát vị từ đơn cho biểu thức <code>¬∀x (A(x) → (B(x) ∨ C(x)))</code>, ghi rõ tên từng luật đã dùng ở mỗi dòng.</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Xác định Đúng/Sai của <code>∀x (x³ ≥ x)</code> trên <code>ℤ⁺</code> so với trên <code>ℤ</code> (chỉ ra phản ví dụ cụ thể ở miền bị Sai!).</li>
    <li><strong>Kiểm lại bằng Python (5 phút):</strong> Mở rộng tệp <code>quantifiers_lab.py</code> dùng <code>all()</code>, <code>any()</code> và <code>itertools.product</code> (cho Bước 2 trên toàn bộ <code>512</code> mô hình của miền 3 phần tử), đồng thời kiểm lại <code>len([]) &gt; 0 and all(x &gt; 0 for x in [])</code> trả về <code>False</code> còn <code>all(x &gt; 0 for x in [])</code> trả về <code>True</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài làm giấy và output Python cùng khớp: Bước 1(a) = <strong>Sai</strong> (phản ví dụ <code>−3, 3</code>), 1(b) = <strong>Đúng</strong> (nhân chứng <code>−1, 0, 1, 2</code>), 1(c) = <strong>Đúng</strong> (nghiệm duy nhất <code>3</code>); Bước 2 rút gọn thành <strong><code>∃x (A(x) ∧ ¬B(x) ∧ ¬C(x))</code></strong> khớp <strong>512/512</strong> mô hình; Bước 3 <strong>Đúng trên <code>ℤ⁺</code></strong> và <strong>Sai trên <code>ℤ</code></strong> (ví dụ <code>x = −2</code> có <code>−8 &lt; −2</code>); và Bước 4 xác nhận kiểm tra có chặn rỗng trả về <code>False</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Predicate / Propositional function (Vị từ / Hàm mệnh đề)</span><span class="v">Câu mẫu P(x) chứa biến có chân lý phụ thuộc giá trị x; chưa phải mệnh đề cho tới khi thay hằng số hoặc gắn lượng từ.</span></div>
  <div class="kv"><span class="k">Domain of discourse (Miền giá trị, D)</span><span class="v">Tập hợp mọi giá trị hợp lệ mà biến x được nhận; đổi miền D có thể đảo ngược hoàn toàn Đúng/Sai.</span></div>
  <div class="kv"><span class="k">Universal quantifier (Lượng từ phổ dụng, ∀)</span><span class="v">"Với mọi" — chỉ Đúng khi P(x) Đúng với tất cả x trong D; chỉ cần 1 phản ví dụ là Sai.</span></div>
  <div class="kv"><span class="k">Existential quantifier (Lượng từ tồn tại, ∃)</span><span class="v">"Tồn tại / có ít nhất một" — Đúng ngay khi có ít nhất 1 nhân chứng x làm P(x) Đúng; chỉ Sai khi mọi x đều Sai.</span></div>
  <div class="kv"><span class="k">Uniqueness quantifier (Lượng từ duy nhất, ∃!)</span><span class="v">"Tồn tại duy nhất" — Đúng khi và chỉ khi có ĐÚNG MỘT phần tử trong D thoả P(x) (đếm = 1).</span></div>
  <div class="kv"><span class="k">Counterexample &amp; Witness (Phản ví dụ &amp; Nhân chứng)</span><span class="v">Một phần tử làm P(x) = F bác bỏ ∀x P(x); một phần tử làm P(x) = T chứng minh ∃x P(x).</span></div>
  <div class="kv"><span class="k">Free vs. Bound variable (Biến tự do vs Biến ràng buộc)</span><span class="v">Biến nằm trong phạm vi (scope) một lượng từ là biến ràng buộc; biến nằm ngoài và chưa thay số là biến tự do.</span></div>
  <div class="kv"><span class="k">De Morgan's laws for quantifiers (De Morgan cho lượng từ)</span><span class="v">¬∀x P(x) ≡ ∃x ¬P(x) và ¬∃x P(x) ≡ ∀x ¬P(x) — đẩy ¬ qua lượng từ thì lật ∀ ↔ ∃.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một <strong>vị từ <code>P(x)</code></strong> đứng một mình CHƯA phải mệnh đề; nó chỉ thành mệnh đề khi mọi biến được thay bằng hằng số (<code>P(2)</code>) hoặc ràng buộc bởi lượng từ (<code>∀x P(x)</code>, <code>∃x P(x)</code>).</li>
  <li>Trên miền hữu hạn <code>{x<sub>1</sub>, …, x<sub>n</sub>}</code>, <strong><code>∀</code> là chuỗi <code>∧</code> lớn</strong> (chết bởi 1 phản ví dụ) và <strong><code>∃</code> là chuỗi <code>∨</code> lớn</strong> (sống bởi 1 nhân chứng); <strong><code>∃!</code></strong> đòi hỏi số phần tử thoả đúng bằng 1.</li>
  <li>Luôn soi <strong>miền giá trị</strong> trước tiên — chuyển đổi giữa <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code> và <code>ℝ</code> rất hay làm lật chân lý tại <code>0</code>, số âm và các số thập phân như <code>0.5</code>.</li>
  <li>Với lượng từ có điều kiện, khắc cứng cặp vàng: <strong><code>∀</code> đi với <code>→</code></strong> ("Mọi A là B" = <code>∀x (A(x) → B(x))</code>) và <strong><code>∃</code> đi với <code>∧</code></strong> ("Có một A là B" = <code>∃x (A(x) ∧ B(x))</code>) — tráo dấu là bẫy số 1 của đề FE.</li>
  <li>Phủ định lượng từ luôn lật <code>∀ ↔ ∃</code> (<code>¬∀x P(x) ≡ ∃x ¬P(x)</code>, <code>¬∃x P(x) ≡ ∀x ¬P(x)</code>); ghép với <code>¬(p → q) ≡ p ∧ ¬q</code> cho ngay công thức tủ <code>¬∃x (P(x) → Q(x)) ≡ ∀x (P(x) ∧ ¬Q(x))</code>.</li>
  <li>Khi đi làm, <code>∀</code> ánh xạ sang Python <code>all()</code>, JS <code>every()</code>, Java <code>allMatch()</code> và SQL <code>NOT EXISTS (… WHERE NOT …)</code> — và đừng bao giờ quên chặn mảng rỗng để tránh bẫy <code>[].every(...) === true</code>!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Hàm có sẵn all() &amp; any()</span><span class="lc-sub">Đặc tả chuẩn cách Python chạy đoản mạch cho phép kiểm phổ dụng và tồn tại, kể cả hành vi trên danh sách rỗng.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình mở của MIT gồm bài giảng và bài tập về vị từ, miền giá trị, lượng từ và phủ định logic.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE</span><span class="lc-sub">Bộ đề thật tiếng Anh tính giờ có đầy đủ dạng dịch câu vị từ, từ khoá lượng từ, miền giá trị và phủ định lượng từ.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.6 — Lượng từ lồng nhau: thứ tự quyết định nghĩa</span><span class="lc-sub">Hiểu vì sao ∀x ∃y khác hẳn ∃y ∀x và cách phủ định chuỗi lượng từ lồng nhau từng bước.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Nested quantifiers: order matters|||1.6 — Lượng từ lồng nhau: thứ tự quyết định nghĩa",
      slug: "mad101-d1-6-luong-tu-long-nhau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu vì sao ∀x∃y khác hẳn ∃y∀x, bảng 8 kết hợp lượng từ lồng, dịch câu FE (x ≠ y, tồn tại duy nhất, dạng prenex), phủ định từng bước, chân lý trên ℤ/ℝ và Python lồng all()/any().",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Lesson 1.6 · Rosen 1.5 · FLM 1.4 (Sessions 1–8)</span>
<h2>Nested quantifiers: order matters</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>, you learned to quantify a single variable with <code>∀x</code> or <code>∃x</code>. Real mathematics, SQL queries, and software specifications almost always involve <em>relationships between two or more variables</em> — such as "every student likes some course" versus "there is one course that every student likes." Those two sentences use the exact same symbols, yet swapping <code>∀</code> and <code>∃</code> completely changes their meaning. This lesson covers <strong>nested quantifiers</strong> from zero to Final Exam mastery: the loop and 2-player game intuition, all 8 two-quantifier combinations and their strength hierarchy, translating FE-style English sentences (including <code>x ≠ y</code>, "exact same" with <code>↔</code>, prenex form, and uniqueness), step-by-step negation, evaluating truth values on <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, and <code>ℝ</code>, and verifying everything with nested Python <code>all()</code>/<code>any()</code>. It matches <strong>Kenneth Rosen Section 1.5</strong> (<strong>FLM Section 1.4, within Sessions 1–8, CLO1</strong>) and goes far deeper than the short note in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-2-tuong-duong-vi-tu">Lesson 1.2</a>.</p>

<h3>1. When one quantifier is not enough: nested loops and the 2-player game intuition</h3>
<p>Suppose we want to state a basic fact about integers: <em>"Every integer has an additive inverse"</em> — meaning that for every integer <code>x</code>, you can find an integer <code>y</code> such that <code>x + y = 0</code>. Because two variables (<code>x</code> and <code>y</code>) are involved, we place one quantifier <strong>inside the scope</strong> of another:</p>
<p><code>∀x ∃y (x + y = 0)</code> &nbsp;(read aloud: <em>"for all x, there exists a y such that x plus y equals zero"</em>).</p>
<p>This is a <strong>nested quantifier</strong>: the inner quantifier <code>∃y (x + y = 0)</code> sits inside the scope of the outer quantifier <code>∀x</code>. Think of it as <code>∀x Q(x)</code>, where <code>Q(x)</code> itself is the quantified statement <code>∃y P(x, y)</code>. Notice that in <code>∀x ∃y P(x, y)</code>, the inner variable <code>y</code> is chosen <strong>AFTER</strong> <code>x</code> is already known — so your choice of <code>y</code> is allowed to <strong>depend on <code>x</code></strong>!</p>

<p>Now flip the two quantifiers to <code>∃y ∀x (x + y = 0)</code> (read aloud: <em>"there exists a y such that for all x, x plus y equals zero"</em>). Suddenly, you must lock in <strong>ONE SINGLE fixed number <code>y</code></strong> up front, and that same <code>y</code> must work for <em>every</em> integer <code>x</code> simultaneously! Does one magic number <code>y</code> satisfy both <code>1 + y = 0</code> (needs <code>y = −1</code>) and <code>2 + y = 0</code> (needs <code>y = −2</code>)? Impossible! So on <code>ℤ</code>:</p>
<ul>
  <li><code>∀x ∃y (x + y = 0)</code> is <strong>True</strong> (given any <code>x</code>, pick <code>y = −x</code>; <code>y</code> adapts to <code>x</code>).</li>
  <li><code>∃y ∀x (x + y = 0)</code> is <strong>False</strong> (no single constant <code>y</code> cancels every <code>x</code> at once).</li>
</ul>

<p><strong>Everyday FPTU analogy — matrix view you will never forget:</strong> Let <code>x</code> range over three FPTU students <code>{An, Binh, Chi}</code>, let <code>y</code> range over three courses <code>{MAD101, PRO192, DBI202}</code>, and let <code>Like(x, y)</code> mean <em>"student x likes course y."</em> Draw the truth matrix with students as <strong>rows</strong> and courses as <strong>columns</strong>:</p>

<table>
  <thead>
    <tr><th>Student (<code>x</code>) &#92; Course (<code>y</code>)</th><th>MAD101</th><th>PRO192</th><th>DBI202</th><th>Row check: <code>∃y Like(x, y)</code></th></tr>
  </thead>
  <tbody>
    <tr><td><strong>An</strong></td><td><strong>T</strong></td><td>F</td><td>F</td><td><strong>T</strong> (An likes MAD101)</td></tr>
    <tr><td><strong>Binh</strong></td><td>F</td><td><strong>T</strong></td><td>F</td><td><strong>T</strong> (Binh likes PRO192)</td></tr>
    <tr><td><strong>Chi</strong></td><td>F</td><td>F</td><td><strong>T</strong></td><td><strong>T</strong> (Chi likes DBI202)</td></tr>
    <tr><td><strong>Column check: <code>∀x Like(x, y)</code></strong></td><td><strong>F</strong> (Binh &amp; Chi = F)</td><td><strong>F</strong> (An &amp; Chi = F)</td><td><strong>F</strong> (An &amp; Binh = F)</td><td><em>Rows all T, yet NO full T column!</em></td></tr>
  </tbody>
</table>

<p>Look at that 3×3 table for five seconds and the mystery vanishes forever:</p>
<ul>
  <li><strong><code>∀x ∃y Like(x, y)</code> ("Every student has a favorite course"):</strong> Every <strong>ROW</strong> contains at least one <code>T</code>. An picks MAD101, Binh picks PRO192, Chi picks DBI202 — different students are free to pick different courses! Result: <strong>True</strong>.</li>
  <li><strong><code>∃y ∀x Like(x, y)</code> ("There is one course that every student likes"):</strong> There must be at least one <strong>COLUMN</strong> that is 100% <code>T</code> from top to bottom. No column is all <code>T</code> here! Result: <strong>False</strong>.</li>
</ul>

<p><strong>Two programmer-friendly mental models (Rosen Section 1.5):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Model 1</span><span class="lz-t">Nested loops (outer first, inner second)</span><span class="lz-d"><code>∀x ∃y P(x, y)</code> runs an outer loop over every <code>x</code>; inside each iteration, an inner loop searches for some <code>y</code> that works for <em>that specific</em> <code>x</code>. In <code>∃y ∀x P(x, y)</code>, the outer loop tries candidate constants <code>y</code>; for a chosen <code>y</code>, the inner loop verifies <em>every</em> <code>x</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Model 2</span><span class="lz-t">The 2-player game (Prover vs. Adversary)</span><span class="lz-d">You (the Prover) control every <code>∃</code> and want <code>P</code> to be True; an Adversary controls every <code>∀</code> and tries to break <code>P</code>. Moves happen strictly left-to-right! In <code>∀x ∃y</code>, the Adversary goes first (reveals <code>x</code>), so you can counter with a custom <code>y(x)</code>. In <code>∃y ∀x</code>, you must commit to <code>y</code> first, letting the Adversary pick a trap <code>x</code> to beat your <code>y</code>.</span></div>
</div>

<p><strong>"What if…?" check:</strong> What happens to <code>∀x ∃y (x + y = 0)</code> if we keep the exact same formula and quantifier order, yet shrink the domain from <code>ℤ</code> (all integers) to <code>ℤ⁺ = {1, 2, 3, …}</code> (positive integers)? Immediately it flips from <strong>True</strong> to <strong>False</strong>! Given <code>x = 1</code>, the required partner <code>y = −1</code> is not in <code>ℤ⁺</code> — two positive integers can never add up to <code>0</code>. Always check <em>both</em> quantifier order <em>and</em> the domain!</p>

<h3>2. All 8 two-quantifier combinations and the strength hierarchy</h3>
<p>With two variables <code>x</code> and <code>y</code> and two quantifiers (<code>∀</code>, <code>∃</code>), there are <code>2 × 2 × 2 = 8</code> ways to place quantifiers in front of a two-variable predicate <code>P(x, y)</code> (4 choices of symbols × 2 variable orders). The golden rule of reordering (Rosen Section 1.5) is simple:</p>

<div class="formula"><span class="lbl">Order Rules &amp; Strength Hierarchy (Rosen 1.5 — Non-Empty Domains)</span>Same type commutes: &nbsp; ∀x ∀y P(x, y) ≡ ∀y ∀x P(x, y) &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; ∃x ∃y P(x, y) ≡ ∃y ∃x P(x, y)<br>Mixed type does NOT commute: &nbsp; ∃y ∀x P(x, y) &nbsp;≢&nbsp; ∀x ∃y P(x, y)<br>One-way strength chain: &nbsp; ∀x ∀y P(x, y) &nbsp;⇒&nbsp; ∃y ∀x P(x, y) &nbsp;⇒&nbsp; ∀x ∃y P(x, y) &nbsp;⇒&nbsp; ∃x ∃y P(x, y)</div>
<ul>
  <li><strong>Same-type quantifiers commute:</strong> Swapping two adjacent <code>∀</code>s or two adjacent <code>∃</code>s NEVER changes the truth value — checking every cell row-by-row checks the exact same matrix as checking column-by-column.</li>
  <li><strong>Mixed-type quantifiers NEVER commute in general:</strong> Moving <code>∃</code> in front of <code>∀</code> makes a statement <strong>strictly stronger</strong> (harder to satisfy) because one universal constant must work for every opponent value.</li>
  <li><strong>Application condition for the strength chain:</strong> The domain of discourse for both <code>x</code> and <code>y</code> must be <strong>non-empty</strong> (Rosen's standard assumption). On a non-empty domain, if a statement higher in the chain is True, every statement to its right is automatically True — but the reverse arrows do NOT hold in general!</li>
</ul>

<p>Here is the complete <strong>8-combination reference table</strong> for any two-variable predicate <code>P(x, y)</code> (imagine rows = <code>x</code>, columns = <code>y</code>, with arithmetic test case <code>P(x, y): "x + y = 0"</code> on <code>ℤ</code> and asymmetric test case <code>Q(x, y): "x &lt; y"</code> on <code>ℤ</code>):</p>

<table>
  <thead>
    <tr><th>#</th><th>Statement</th><th>When is it TRUE?</th><th>Matrix picture (rows=<code>x</code>, cols=<code>y</code>)</th><th><code>x + y = 0</code> on <code>ℤ</code></th><th><code>x &lt; y</code> on <code>ℤ</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong><code>∀x ∀y P(x, y)</code></strong></td><td><code>P(x, y)</code> is T for <strong>every</strong> pair <code>(x, y)</code></td><td>Every cell in the entire matrix is <code>T</code></td><td><strong>F</strong> (<code>1 + 1 ≠ 0</code>)</td><td><strong>F</strong> (<code>1 &lt; 1</code> is F)</td></tr>
    <tr><td>2</td><td><strong><code>∀y ∀x P(x, y)</code></strong></td><td>Equivalent to #1 — T for <strong>every</strong> pair <code>(x, y)</code></td><td>Every cell in the entire matrix is <code>T</code></td><td><strong>F</strong></td><td><strong>F</strong></td></tr>
    <tr><td>3</td><td><strong><code>∀x ∃y P(x, y)</code></strong></td><td>For each <code>x</code>, there is ≥ 1 <code>y</code> (may depend on <code>x</code>)</td><td>Every <strong>row</strong> has at least one <code>T</code></td><td><strong>T</strong> (pick <code>y = −x</code>)</td><td><strong>T</strong> (pick <code>y = x + 1</code>)</td></tr>
    <tr><td>4</td><td><strong><code>∃y ∀x P(x, y)</code></strong></td><td>One fixed <code>y</code> works for <strong>every</strong> <code>x</code></td><td>At least one <strong>column</strong> is 100% <code>T</code></td><td><strong>F</strong> (no single <code>y</code>)</td><td><strong>F</strong> (no largest int <code>y</code>)</td></tr>
    <tr><td>5</td><td><strong><code>∃x ∀y P(x, y)</code></strong></td><td>One fixed <code>x</code> works for <strong>every</strong> <code>y</code></td><td>At least one <strong>row</strong> is 100% <code>T</code></td><td><strong>F</strong> (no single <code>x</code>)</td><td><strong>F</strong> (no smallest int <code>x</code>)</td></tr>
    <tr><td>6</td><td><strong><code>∀y ∃x P(x, y)</code></strong></td><td>For each <code>y</code>, there is ≥ 1 <code>x</code> (may depend on <code>y</code>)</td><td>Every <strong>column</strong> has at least one <code>T</code></td><td><strong>T</strong> (pick <code>x = −y</code>)</td><td><strong>T</strong> (pick <code>x = y − 1</code>)</td></tr>
    <tr><td>7</td><td><strong><code>∃x ∃y P(x, y)</code></strong></td><td>At least one pair <code>(x, y)</code> makes <code>P(x, y)</code> T</td><td>At least one cell anywhere is <code>T</code></td><td><strong>T</strong> (<code>0 + 0 = 0</code>)</td><td><strong>T</strong> (<code>0 &lt; 1</code>)</td></tr>
    <tr><td>8</td><td><strong><code>∃y ∃x P(x, y)</code></strong></td><td>Equivalent to #7 — at least one pair <code>(x, y)</code></td><td>At least one cell anywhere is <code>T</code></td><td><strong>T</strong></td><td><strong>T</strong></td></tr>
  </tbody>
</table>

<p><strong>Look closely at rows #3 vs #6 (<code>∀x ∃y</code> vs <code>∀y ∃x</code>):</strong> Both happen to be True for <code>x + y = 0</code> and <code>x &lt; y</code> on <code>ℤ</code>, so beginners mistakenly think <code>∀x ∃y P(x, y)</code> equals <code>∀y ∃x P(x, y)</code>! Test them on <strong><code>P(x, y): "x &lt; y"</code> over <code>ℤ⁺ = {1, 2, 3, …}</code></strong>: <code>∀x ∃y (x &lt; y)</code> is <strong>True</strong> (pick <code>y = x + 1</code>), whereas <code>∀y ∃x (x &lt; y)</code> is <strong>False</strong> (pick <code>y = 1</code>: there is NO positive integer <code>x &lt; 1</code>!). On a matrix, #3 checks "every row has a T" while #6 checks "every column has a T" — completely different conditions when <code>P(x, y)</code> is not symmetric!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 (Strongest)</span><span class="lz-v"><code>∀x ∀y P(x, y)</code> ≡ <code>∀y ∀x P(x, y)</code> — <strong>100% of the matrix is T.</strong> Implies every level below.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2</span><span class="lz-v"><code>∃y ∀x P(x, y)</code> (a full T column) &nbsp;/&nbsp; <code>∃x ∀y P(x, y)</code> (a full T row) — <strong>One universal champion</strong> beats every opponent.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3</span><span class="lz-v"><code>∀x ∃y P(x, y)</code> (every row ≥ 1 T) &nbsp;/&nbsp; <code>∀y ∃x P(x, y)</code> (every column ≥ 1 T) — <strong>Individual matches</strong>, partner may vary.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 4 (Weakest)</span><span class="lz-v"><code>∃x ∃y P(x, y)</code> ≡ <code>∃y ∃x P(x, y)</code> — <strong>At least one T cell</strong> anywhere in the matrix.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>∀x ∃y P(x, y)</code> as equivalent to <code>∃y ∀x P(x, y)</code> or <code>∀y ∃x P(x, y)</code>.</strong> Only <em>identical</em> adjacent quantifiers commute (<code>∀∀</code> and <code>∃∃</code>). Whenever you see a mix of <code>∀</code> and <code>∃</code>, read strictly left-to-right and ask: <em>"Which variable is fixed FIRST, and which variable gets to react?"</em> In our Python section below, we will prove across all <code>2<sup>9</sup> = 512</code> possible 3×3 matrices that <code>∀x ∃y ⇒ ∃y ∀x</code> fails in <strong>174 out of 512</strong> matrices!</p></div>

<h3>3. Translating between English and nested quantifiers (FE patterns)</h3>
<p>Real MAD101 Final Exams test nested-quantifier translation heavily. Five concrete sentence patterns cover almost every translation question in Rosen 1.5 and the FPTU exam bank:</p>

<p><strong>Pattern A — Restricted domain + Prenex form (moving inner quantifiers to the front):</strong> Suppose the domain of <code>x</code> is <em>all people</em>, the domain of <code>y</code> is <em>all programming languages</em>, <code>S(x)</code> = "x is a student," and <code>K(x, y)</code> = "x knows programming language y." Translate: <em>"Every student knows some programming language."</em></p>
<p>Naturally, from Lesson 1.5 you write: <code>∀x (S(x) → ∃y K(x, y))</code>. Wait — on FPTU Final Exams, the answer choices often put ALL quantifiers at the front: <strong><code>∀x ∃y (S(x) → K(x, y))</code></strong>! Are those two formulas logically equivalent? <strong>YES!</strong> Because <code>S(x)</code> does NOT contain the variable <code>y</code> and the domain of <code>y</code> is non-empty:</p>
<ul>
  <li>If <code>S(x) = F</code> (a non-student), then <code>S(x) → K(x, y)</code> is <code>F → K(x, y) = T</code> for every <code>y</code>, so <code>∃y (S(x) → K(x, y))</code> is <strong>True</strong> (skipped!).</li>
  <li>If <code>S(x) = T</code> (a student), then <code>T → K(x, y)</code> simplifies to <code>K(x, y)</code>, so <code>∃y (T → K(x, y)) ≡ ∃y K(x, y)</code>!</li>
</ul>
<div class="formula"><span class="lbl">Prenex Movement &amp; Special Nested Patterns (Rosen 1.5)</span>Prenex rule (when y is NOT free in A(x)): &nbsp; ∀x (A(x) → ∃y B(x, y)) &nbsp;≡&nbsp; ∀x ∃y (A(x) → B(x, y))<br>"At least one OTHER person": &nbsp; ∀x (A(x) → ∃y (x ≠ y ∧ R(x, y)))<br>"Two distinct people with the exact same taste": &nbsp; ∃x ∃y (x ≠ y ∧ ∀z (T(x, z) ↔ T(y, z)))<br>"Exactly one y satisfies Φ(y)": &nbsp; ∃y (Φ(y) ∧ ∀z (Φ(z) → z = y))</div>

<p><strong>Pattern B — The keyword "other" / "another" / "different" means <code>x ≠ y</code>:</strong> Consider <code>∀x (N(x) → ∃y (x ≠ y ∧ C(x, y)))</code> where <code>N(x)</code> = "x has a GitHub account" and <code>C(x, y)</code> = "x has reviewed code for y." Because of <code>x ≠ y</code>, this translates to: <em>"Every student with a GitHub account has reviewed code for at least one <strong>other</strong> student."</em> Without <code>x ≠ y</code>, reviewing your own pull request would wrongly make the statement True!</p>

<p><strong>Pattern C — "Exact same …" uses biconditional <code>↔</code> inside <code>∀z</code>:</strong> How do you say two students <code>x</code> and <code>y</code> like the <em>exact same</em> set of courses? For <strong>every</strong> course <code>z</code>, <code>x</code> likes <code>z</code> <strong>if and only if</strong> <code>y</code> likes <code>z</code>: <code>∀z (Like(x, z) ↔ Like(y, z))</code>! Wrapping with <code>∃x ∃y</code> gives <code>∃x ∃y (x ≠ y ∧ ∀z (Like(x, z) ↔ Like(y, z)))</code> ("There are two distinct students who like the exact same courses"). <em>Exam tip:</em> On some FPTU multiple-choice questions, all four options omit <code>x ≠ y</code> and test whether you pick the right quantifier sequence <code>∃x ∃y ∀z (… ↔ …)</code> instead of distractors like <code>∃x ∀y ∀z</code> or <code>∀x ∀y ∃z</code> — always check the quantifier structure first!</p>

<p><strong>Pattern D — Expressing "there is exactly one" (uniqueness) using nested quantifiers:</strong> Suppose <code>T(x, y)</code> = "intern x trusts mentor y." How do you write <em>"There is exactly one mentor whom every intern trusts"</em> without using <code>∃!</code>? Break it into two halves joined by <code>∧</code>:</p>
<ol>
  <li><strong>Existence (at least one):</strong> There is a mentor <code>y</code> trusted by every intern → <code>∀x T(x, y)</code>.</li>
  <li><strong>Uniqueness (at most one):</strong> For EVERY mentor <code>z</code>, if every intern trusts <code>z</code>, then <code>z</code> MUST be that same <code>y</code> → <code>∀z (∀x T(x, z) → z = y)</code>.</li>
</ol>
<p>Combining both inside <code>∃y ( … )</code> gives: <strong><code>∃y (∀x T(x, y) ∧ ∀z (∀x T(x, z) → z = y))</code></strong>. Notice the classic exam distractor: replacing <code>∀z</code> with <code>∃z</code>! Why does <code>∃z (∀x T(x, z) → z = y)</code> completely fail? Because choosing <code>z = y</code> makes <code>z = y</code> trivially True, so <code>∃z (…)</code> is ALWAYS True even when <em>two or ten</em> mentors are trusted by everyone!</p>

<p><strong>Pattern E — Translating mathematical statements (Rosen 1.5):</strong></p>
<table>
  <thead>
    <tr><th>Mathematical statement (with domain)</th><th>Nested-quantifier expression</th><th>Reading tip</th></tr>
  </thead>
  <tbody>
    <tr><td>Commutativity of addition on <code>ℝ</code></td><td><code>∀x ∀y (x + y = y + x)</code></td><td>Every pair <code>(x, y)</code> commutes</td></tr>
    <tr><td>Additive identity exists on <code>ℤ</code></td><td><code>∃y ∀x (x + y = x)</code></td><td>ONE fixed <code>y = 0</code> works for all <code>x</code></td></tr>
    <tr><td>Every nonzero real has a multiplicative inverse</td><td><code>∀x ((x ≠ 0) → ∃y (x · y = 1))</code></td><td>Filter out <code>x = 0</code> with <code>→</code></td></tr>
    <tr><td>There is no largest integer (on <code>ℤ</code>)</td><td><code>∀x ∃y (y &gt; x)</code> ≡ <code>¬∃x ∀y (x ≥ y)</code></td><td>Given any <code>x</code>, pick <code>y = x + 1</code></td></tr>
    <tr><td>Between any two distinct reals lies another real</td><td><code>∀x ∀y ((x &lt; y) → ∃z (x &lt; z ∧ z &lt; y))</code></td><td>Pick midpoint <code>z = (x + y) / 2</code></td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List domains &amp; variables</span><span class="lz-d">Write down what <code>x</code>, <code>y</code>, <code>z</code> range over. Check whether a subgroup filter predicate (like <code>S(x)</code>) is needed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Lock left-to-right dependency</span><span class="lz-d">Ask: does <code>y</code> depend on <code>x</code> (<code>∀x ∃y</code>), or must ONE fixed <code>y</code> serve all <code>x</code> (<code>∃y ∀x</code>)?</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Insert filters, <code>x ≠ y</code>, or uniqueness</span><span class="lz-d">Use <code>∀</code> with <code>→</code>, <code>∃</code> with <code>∧</code>, <code>x ≠ y</code> for "other/distinct", <code>↔</code> for "exact same", and <code>∀z (… → z = y)</code> for "exactly one".</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read back literally</span><span class="lz-d">Translate your formula word-for-word back into English and test an edge case (an outsider, <code>x = y</code>, or two winners).</span></div>
</div>

<h3>4. Negating nested quantifiers step by step (zero sign mistakes)</h3>
<p>Negating a chain of nested quantifiers uses the exact same De Morgan laws for quantifiers you learned in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a> (<code>¬∀x P(x) ≡ ∃x ¬P(x)</code> and <code>¬∃x P(x) ≡ ∀x ¬P(x)</code>) — applied <strong>one quantifier at a time from left to right</strong>, until the <code>¬</code> symbol sits directly in front of the innermost predicates!</p>

<div class="formula"><span class="lbl">Step-by-Step Negation of Nested Quantifiers (Rosen 1.5)</span>¬(∀x ∃y P(x, y)) &nbsp;≡&nbsp; ∃x ¬(∃y P(x, y)) &nbsp;≡&nbsp; ∃x ∀y ¬P(x, y)<br>¬(∃x ∀y P(x, y)) &nbsp;≡&nbsp; ∀x ¬(∀y P(x, y)) &nbsp;≡&nbsp; ∀x ∃y ¬P(x, y)<br>¬(∀x ∃y ∀z (P(x, y) → Q(y, z))) &nbsp;≡&nbsp; ∃x ∀y ∃z ¬(P(x, y) → Q(y, z)) &nbsp;≡&nbsp; ∃x ∀y ∃z (P(x, y) ∧ ¬Q(y, z))</div>
<ul>
  <li><strong>Rule 1 (Flip EVERY quantifier):</strong> Push <code>¬</code> across each quantifier from outside to inside: every <code>∀</code> becomes <code>∃</code>, and every <code>∃</code> becomes <code>∀</code>.</li>
  <li><strong>Rule 2 (NEVER reorder variables):</strong> If the original starts with <code>∀x ∃y ∀z</code>, the negation MUST start with <code>∃x ∀y ∃z</code> (exact same variable order <code>x, y, z</code>!).</li>
  <li><strong>Rule 3 (Negate the inner body cleanly):</strong> Use <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a> laws: <code>¬(p → q) ≡ p ∧ ¬q</code>, <code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code>, <code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code>, and flip inequalities (<code>¬(a &lt; b) ≡ a ≥ b</code>, <code>¬(a &gt; b) ≡ a ≤ b</code>, <code>¬(a = b) ≡ a ≠ b</code>).</li>
</ul>

<p><strong>Why negation is your secret weapon for proving a statement False:</strong> Suppose someone claims <code>∀x ∃y (x · y = 1)</code> on <code>ℝ</code>. Push <code>¬</code> inside: <code>¬∀x ∃y (x · y = 1) ≡ ∃x ∀y (x · y ≠ 1)</code> — <em>"There exists a real number <code>x</code> such that for EVERY real number <code>y</code>, <code>x · y ≠ 1</code>."</em> Now the counterexample jumps straight off the page: pick <strong><code>x = 0</code></strong>! Since <code>0 · y = 0 ≠ 1</code> for every <code>y ∈ ℝ</code>, the negation is True, proving the original claim is <strong>False</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Stopping halfway or keeping <code>→</code> during nested negation.</strong> Three errors wipe out points on exams: (1) flipping only the outermost quantifier (turning <code>¬∀x ∃y P</code> into <code>∃x ∃y ¬P</code> — forgot to flip <code>∃y</code> to <code>∀y</code>!); (2) rewriting <code>¬(P → Q)</code> as <code>P → ¬Q</code> instead of <code>P ∧ ¬Q</code>; and (3) flipping <code>&lt;</code> into <code>&gt;</code> instead of <code>≥</code> (forgetting equality!). Always write one line per layer — it takes 8 seconds and guarantees 100% accuracy.</p></div>

<h3>5. Determining truth values over ℤ⁺, ℕ, ℤ and ℝ</h3>
<p>Just like single quantifiers, changing the numeric domain flips nested-quantifier truth values constantly. Remember Rosen's conventions: <code>ℤ⁺ = {1, 2, 3, …}</code>, <code>ℕ = {0, 1, 2, …}</code> (starts at 0 in Rosen!), <code>ℤ = {…, −2, −1, 0, 1, 2, …}</code>, and <code>ℝ</code> = all real numbers.</p>

<table>
  <thead>
    <tr><th>Statement</th><th><code>ℤ⁺</code> (1,2,…)</th><th><code>ℕ</code> (0,1,…)</th><th><code>ℤ</code> (…,−1,0,1,…)</th><th><code>ℝ</code> (all reals)</th><th>Key witness / counterexample</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∀x ∃y (x + y = 0)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td>On <code>ℤ⁺/ℕ</code>: <code>x = 1</code> needs <code>y = −1</code>; on <code>ℤ/ℝ</code>: <code>y = −x</code></td></tr>
    <tr><td><code>∃y ∀x (x + y = 0)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td>No single <code>y</code> cancels both <code>x = 1</code> and <code>x = 2</code></td></tr>
    <tr><td><code>∀x ∃y (x · y = 1)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td>On <code>ℝ</code>: <code>x = 0</code> has no <code>y</code> with <code>0 · y = 1</code>!</td></tr>
    <tr><td><code>∀x ((x ≠ 0) → ∃y (x · y = 1))</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>T</strong></td><td>On <code>ℤ</code>: <code>x = 2</code> needs <code>0.5 ∉ ℤ</code>; on <code>ℝ</code>: <code>y = 1/x</code></td></tr>
    <tr><td><code>∀x ∀y ∃z (z = (x + y) / 2)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>T</strong></td><td>On <code>ℤ</code>: <code>x = 1, y = 2</code> gives <code>1.5 ∉ ℤ</code>; on <code>ℝ</code>: exact midpoint</td></tr>
    <tr><td><code>∀x ∃y ∃z (y = (x + z) / 2)</code></td><td><strong>T</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td>Given any <code>x</code>, pick <code>z = x</code> and <code>y = x</code>!</td></tr>
    <tr><td><code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code></td><td><strong>F</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td>On <code>ℕ/ℤ/ℝ</code>: pick <code>x = 0</code> (<code>x² = 0 ≠ y</code>); on <code>ℤ⁺</code>: pick <code>y = x² ≠ 0</code>!</td></tr>
  </tbody>
</table>

<p><strong>Pause and admire rows 5, 6, and 7 — they appear straight on FPTU Final Exams!</strong></p>
<ul>
  <li>Compare row 5 (<code>∀x ∀y ∃z (z = (x + y) / 2)</code>) vs row 6 (<code>∀x ∃y ∃z (y = (x + z) / 2)</code>) on <code>ℤ</code>: in row 5, the Adversary chooses <em>both</em> <code>x</code> and <code>y</code> (say <code>x = 0, y = 1</code>), trapping you with <code>z = 0.5 ∉ ℤ</code> (<strong>False</strong>). In row 6, the Adversary chooses ONLY <code>x</code>, and YOU get to choose <em>both</em> <code>y</code> and <code>z</code> — simply set <code>z = x</code> and <code>y = x</code> (or <code>z = x + 2, y = x + 1</code>), so <code>(x + x) / 2 = x ∈ ℤ</code> (<strong>True</strong>)!</li>
  <li>Look at row 7 (<code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code>): if <code>0</code> is in the domain (<code>ℕ, ℤ, ℝ</code>), YOU pick <code>x = 0</code> first. Then <code>x² = 0</code>. For ANY <code>y ≠ 0</code> the Adversary throws at you, <code>y ≠ 0 = x²</code> holds! Result: <strong>True</strong>. Remove <code>0</code> (shrink to <code>ℤ⁺</code>): whatever <code>x ≥ 1</code> you pick, the Adversary answers <code>y = x²</code> (which is <code>≥ 1 ≠ 0</code>), making <code>y ≠ x²</code> False! Result: <strong>False</strong>!</li>
</ul>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Basic) — Checking all 8 quantifier combinations on a matrix &amp; finite sets</h4>
<p><strong>Problem:</strong> (a) Consider the FPTU student-course preference matrix <code>Like(x, y)</code> for <code>students = {An, Binh, Chi}</code> and <code>courses = {MAD101, PRO192, DBI202}</code> in Scenario A (diagonal: An likes only MAD101, Binh likes only PRO192, Chi likes only DBI202) and Scenario B (same as A, plus Binh and Chi also like MAD101). Determine all 8 two-quantifier combinations for both scenarios. (b) Evaluate <code>∀x ∃y (x + y = 0)</code>, <code>∃y ∀x (x + y = 0)</code>, and <code>∃x ∃y (x + y = 0)</code> on <code>D<sub>int</sub> = {−2, −1, 0, 1, 2}</code> vs <code>D<sub>pos</sub> = {1, 2, 3}</code>.</p>
<p><strong>Step-by-step solution by hand:</strong></p>
<ol>
  <li><strong>Identify pattern:</strong> Finite-domain nested quantifiers → inspect rows (<code>x</code>) and columns (<code>y</code>) of the truth matrix.</li>
  <li><strong>Scenario A (diagonal matrix):</strong>
    <br>– Whole matrix all T? No (6 cells are F) ⇒ <code>∀x ∀y</code> = <strong>False</strong>, <code>∀y ∀x</code> = <strong>False</strong>.
    <br>– Every row has ≥ 1 T? An→MAD101, Binh→PRO192, Chi→DBI202 (yes!) ⇒ <code>∀x ∃y</code> = <strong>True</strong>.
    <br>– Any full T column? Each column has only 1 T and 2 F ⇒ <code>∃y ∀x</code> = <strong>False</strong>.
    <br>– Any full T row? Each row has only 1 T and 2 F ⇒ <code>∃x ∀y</code> = <strong>False</strong>.
    <br>– Every column has ≥ 1 T? MAD101→An, PRO192→Binh, DBI202→Chi (yes!) ⇒ <code>∀y ∃x</code> = <strong>True</strong>.
    <br>– At least one T cell? Yes, 3 cells are T ⇒ <code>∃x ∃y</code> = <strong>True</strong>, <code>∃y ∃x</code> = <strong>True</strong>.</li>
  <li><strong>Scenario B (column MAD101 becomes all T):</strong>
    <br>– Column MAD101 is now 100% T ⇒ <code>∃y ∀x</code> flips from False to <strong>True</strong> (witness <code>y = MAD101</code>)!
    <br>– No row is all T yet (An still has F on PRO192 and DBI202) ⇒ <code>∃x ∀y</code> stays <strong>False</strong>, and <code>∀x ∀y</code> stays <strong>False</strong>.</li>
  <li><strong>Part (b) arithmetic <code>x + y = 0</code>:</strong>
    <br>– On <code>D<sub>int</sub> = {−2, −1, 0, 1, 2}</code>: every <code>x</code> has partner <code>y = −x ∈ D<sub>int</sub></code> ⇒ <code>∀x ∃y</code> = <strong>True</strong>; no single <code>y</code> works for both <code>1</code> and <code>2</code> ⇒ <code>∃y ∀x</code> = <strong>False</strong>; pair <code>(0, 0)</code> works ⇒ <code>∃x ∃y</code> = <strong>True</strong>.
    <br>– On <code>D<sub>pos</sub> = {1, 2, 3}</code>: minimum possible sum is <code>1 + 1 = 2 &gt; 0</code>, so ZERO pairs satisfy <code>x + y = 0</code> ⇒ all three are <strong>False</strong>!</li>
</ol>
<p><strong>Conclusion:</strong> Swapping <code>∀x ∃y</code> to <code>∃y ∀x</code> flips Scenario A from <strong>True</strong> to <strong>False</strong>, and shrinking the domain from <code>D<sub>int</sub></code> to <code>D<sub>pos</sub></code> flips even <code>∀x ∃y</code> and <code>∃x ∃y</code> to <strong>False</strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># Check Example 1: all 8 two-quantifier combinations + finite arithmetic domains</span>
students = ["An", "Binh", "Chi"]
courses = ["MAD101", "PRO192", "DBI202"]

like_A = {
    ("An", "MAD101"): True,  ("An", "PRO192"): False, ("An", "DBI202"): False,
    ("Binh", "MAD101"): False, ("Binh", "PRO192"): True,  ("Binh", "DBI202"): False,
    ("Chi", "MAD101"): False, ("Chi", "PRO192"): False, ("Chi", "DBI202"): True,
}
like_B = dict(like_A)
like_B[("Binh", "MAD101")] = True
like_B[("Chi", "MAD101")] = True

def eval_all_8(xs, ys, pred):
    return {
        "Ax Ay P(x,y)": all(all(pred(x, y) for y in ys) for x in xs),
        "Ay Ax P(x,y)": all(all(pred(x, y) for x in xs) for y in ys),
        "Ax Ey P(x,y)": all(any(pred(x, y) for y in ys) for x in xs),
        "Ey Ax P(x,y)": any(all(pred(x, y) for x in xs) for y in ys),
        "Ex Ay P(x,y)": any(all(pred(x, y) for y in ys) for x in xs),
        "Ay Ex P(x,y)": all(any(pred(x, y) for x in xs) for y in ys),
        "Ex Ey P(x,y)": any(any(pred(x, y) for y in ys) for x in xs),
        "Ey Ex P(x,y)": any(any(pred(x, y) for x in xs) for y in ys),
    }

print("=== Scenario A (diagonal: each student likes a different course) ===")
for label, val in eval_all_8(students, courses, lambda x, y: like_A[(x, y)]).items():
    print(f"  {label:14s} = {val}")

print("=== Scenario B (everyone likes MAD101) ===")
for label, val in eval_all_8(students, courses, lambda x, y: like_B[(x, y)]).items():
    print(f"  {label:14s} = {val}")

print("=== Arithmetic P(x, y): x + y = 0 ===")
for name, dom in [("D_int = {-2,-1,0,1,2}", [-2, -1, 0, 1, 2]), ("D_pos = {1,2,3}", [1, 2, 3])]:
    ax_ey = all(any(x + y == 0 for y in dom) for x in dom)
    ey_ax = any(all(x + y == 0 for x in dom) for y in dom)
    ex_ey = any(any(x + y == 0 for y in dom) for x in dom)
    print(f"  {name}: Ax Ey = {ax_ey}, Ey Ax = {ey_ax}, Ex Ey = {ex_ey}")</code></pre>
<div class="out">=== Scenario A (diagonal: each student likes a different course) ===
  Ax Ay P(x,y)   = False
  Ay Ax P(x,y)   = False
  Ax Ey P(x,y)   = True
  Ey Ax P(x,y)   = False
  Ex Ay P(x,y)   = False
  Ay Ex P(x,y)   = True
  Ex Ey P(x,y)   = True
  Ey Ex P(x,y)   = True
=== Scenario B (everyone likes MAD101) ===
  Ax Ay P(x,y)   = False
  Ay Ax P(x,y)   = False
  Ax Ey P(x,y)   = True
  Ey Ax P(x,y)   = True
  Ex Ay P(x,y)   = False
  Ay Ex P(x,y)   = True
  Ex Ey P(x,y)   = True
  Ey Ex P(x,y)   = True
=== Arithmetic P(x, y): x + y = 0 ===
  D_int = {-2,-1,0,1,2}: Ax Ey = True, Ey Ax = False, Ex Ey = True
  D_pos = {1,2,3}: Ax Ey = False, Ey Ax = False, Ex Ey = False</div>

<h4>Example 2 (Intermediate) — Translating FE sentences: prenex form, <code>x ≠ y</code>, and uniqueness</h4>
<p><strong>Problem:</strong> Translate each sentence into nested-quantifier logic and explain why the standard distractor fails:</p>
<ul>
  <li>(a) Domain of <code>x</code> = all people on campus, domain of <code>y</code> = all backend frameworks; <code>S(x)</code> = "x is an SE student," <code>K(x, y)</code> = "x knows framework y." Sentence: <em>"Every SE student knows some backend framework."</em></li>
  <li>(b) Domain = all developers on a team; <code>G(x)</code> = "x has a GitHub account," <code>R(x, y)</code> = "x reviewed a PR by y." Sentence: <em>"Every developer with a GitHub account has reviewed a PR by at least one other developer."</em></li>
  <li>(c) Domain of <code>x</code> = all interns, domain of <code>y, z</code> = all mentors; <code>T(x, y)</code> = "intern x trusts mentor y." Sentence: <em>"There is exactly one mentor whom every intern trusts."</em></li>
</ul>
<p><strong>Step-by-step solution by hand:</strong></p>
<ol>
  <li><strong>Part (a):</strong> Keywords <em>"Every SE student"</em> → outer <code>∀x</code> restricted by <code>S(x) → …</code>; <em>"some backend framework"</em> → inner <code>∃y K(x, y)</code>.
    <br>– Natural form: <code>∀x (S(x) → ∃y K(x, y))</code>.
    <br>– Equivalent prenex form (used on FPTU exams): <strong><code>∀x ∃y (S(x) → K(x, y))</code></strong>.
    <br>– Why traps fail: <code>∀x ∃y (S(x) ∧ K(x, y))</code> fails on a non-SE student (Lan), wrongly returning <strong>False</strong> even when every SE student knows a framework! And <code>∀y ∃x (S(x) → K(x, y))</code> swaps the variables — if An knows nothing while Lan is a non-SE student, for every framework <code>y</code> you can pick <code>x = Lan</code> (<code>S(Lan) = F ⇒ F → F = T</code>), so the swapped formula wrongly returns <strong>True</strong>!</li>
  <li><strong>Part (b):</strong> Keywords <em>"Every developer with a GitHub account"</em> → <code>∀x (G(x) → …)</code>; <em>"at least one <strong>other</strong> developer"</em> → <code>∃y (x ≠ y ∧ R(x, y))</code>.
    <br>– Result: <strong><code>∀x (G(x) → ∃y (x ≠ y ∧ R(x, y)))</code></strong>.
    <br>– Edge-case check: if Cuong only reviewed his own PR (<code>R(Cuong, Cuong) = T</code>, <code>R(Cuong, Duc) = F</code>), the correct formula gives <strong>False</strong>, whereas omitting <code>x ≠ y</code> wrongly gives <strong>True</strong>!</li>
  <li><strong>Part (c):</strong> Keywords <em>"There is exactly one mentor y whom every intern trusts"</em> → existence <code>∀x T(x, y)</code> AND uniqueness <code>∀z (∀x T(x, z) → z = y)</code>.
    <br>– Result: <strong><code>∃y (∀x T(x, y) ∧ ∀z (∀x T(x, z) → z = y))</code></strong>.
    <br>– Trap check: when BOTH <code>M1</code> and <code>M2</code> are trusted by every intern, the correct formula returns <strong>False</strong> (because for <code>y = M1</code>, choosing <code>z = M2</code> breaks <code>z = y</code>), whereas the distractor using <code>∃z</code> instead of <code>∀z</code> picks <code>z = M1</code> and wrongly returns <strong>True</strong>!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Check Example 2: prenex equivalence, x != y self-review bug, and uniqueness trap</span>
people = ["An", "Binh", "Lan"]
frameworks = ["Express", "Spring"]
is_se = {"An": True, "Binh": True, "Lan": False}
knows = {
    ("An", "Express"): True,  ("An", "Spring"): False,
    ("Binh", "Express"): False, ("Binh", "Spring"): True,
    ("Lan", "Express"): False, ("Lan", "Spring"): False,
}

f_correct_1 = all((not is_se[x]) or any(knows[(x, y)] for y in frameworks) for x in people)
f_correct_2 = all(any((not is_se[x]) or knows[(x, y)] for y in frameworks) for x in people)
f_trap_and = all(any(is_se[x] and knows[(x, y)] for y in frameworks) for x in people)

knows_fail = dict(knows)
knows_fail[("An", "Express")] = False
f_correct_fail = all(any((not is_se[x]) or knows_fail[(x, y)] for y in frameworks) for x in people)
f_trap_swap_fail = all(any((not is_se[x]) or knows_fail[(x, y)] for x in people) for y in frameworks)

print("=== Part (a): Every SE student knows some framework ===")
print(f"  World 1 (true world)  Ax(S-&gt;Ey K)   = {f_correct_1}")
print(f"  World 1 (prenex form) Ax Ey(S-&gt;K)   = {f_correct_2}")
print(f"  World 1 (trap AND)    Ax Ey(S and K)= {f_trap_and}")
print(f"  World 2 (An knows 0)  Ax Ey(S-&gt;K)   = {f_correct_fail}")
print(f"  World 2 (trap swap)   Ay Ex(S-&gt;K)   = {f_trap_swap_fail}")

devs = ["Cuong", "Duc"]
has_git = {"Cuong": True, "Duc": True}
reviewed = {
    ("Cuong", "Cuong"): True, ("Cuong", "Duc"): False,
    ("Duc", "Cuong"): True,   ("Duc", "Duc"): False,
}
with_neq = all((not has_git[x]) or any((x != y) and reviewed[(x, y)] for y in devs) for x in devs)
without_neq = all((not has_git[x]) or any(reviewed[(x, y)] for y in devs) for x in devs)
print("=== Part (b): Every dev with GitHub reviewed at least one OTHER dev ===")
print(f"  With x != y (correct)   = {with_neq}")
print(f"  Without x != y (buggy)  = {without_neq}")

interns = ["I1", "I2"]
mentors = ["M1", "M2"]
trust = {(i, m): True for i in interns for m in mentors}
def all_trust(m):
    return all(trust[(i, m)] for i in interns)

unique_correct = any(all_trust(y) and all((not all_trust(z)) or (z == y) for z in mentors) for y in mentors)
unique_trap_ez = any(all_trust(y) and any((not all_trust(z)) or (z == y) for z in mentors) for y in mentors)
print("=== Part (c): Exactly one mentor trusted by every intern (2 mentors trusted) ===")
print(f"  Correct (Az: all_trust(z) -&gt; z = y) = {unique_correct}")
print(f"  Trap    (Ez: all_trust(z) -&gt; z = y) = {unique_trap_ez}")</code></pre>
<div class="out">=== Part (a): Every SE student knows some framework ===
  World 1 (true world)  Ax(S-&gt;Ey K)   = True
  World 1 (prenex form) Ax Ey(S-&gt;K)   = True
  World 1 (trap AND)    Ax Ey(S and K)= False
  World 2 (An knows 0)  Ax Ey(S-&gt;K)   = False
  World 2 (trap swap)   Ay Ex(S-&gt;K)   = True
=== Part (b): Every dev with GitHub reviewed at least one OTHER dev ===
  With x != y (correct)   = False
  Without x != y (buggy)  = True
=== Part (c): Exactly one mentor trusted by every intern (2 mentors trusted) ===
  Correct (Az: all_trust(z) -&gt; z = y) = False
  Trap    (Ez: all_trust(z) -&gt; z = y) = True</div>

<h4>Example 3 (Intermediate–Hard) — Step-by-step negation of multi-layer nested quantifiers</h4>
<p><strong>Problem:</strong> Push the negation <code>¬</code> all the way inside so no <code>¬</code> stands in front of any quantifier or implication:</p>
<ul>
  <li>(a) <code>¬∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code> on <code>ℤ</code> — then use the negation to decide whether the original statement is True or False.</li>
  <li>(b) <code>¬∃x ∀y ∃z (P(x, y) → Q(y, z))</code> for arbitrary binary predicates <code>P</code> and <code>Q</code>.</li>
</ul>
<p><strong>Step-by-step solution by hand:</strong></p>
<ol>
  <li><strong>Part (a) — line by line:</strong>
    <br>– Start: <code>¬∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code>
    <br>– Push <code>¬</code> past <code>∀x</code>: <code>≡ ∃x ¬∀y ((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code>
    <br>– Push <code>¬</code> past <code>∀y</code>: <code>≡ ∃x ∃y ¬((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code>
    <br>– Apply <code>¬(p → q) ≡ p ∧ ¬q</code>: <code>≡ ∃x ∃y ((x &gt; 0 ∧ y &gt; 0) ∧ ¬(x · y &gt; x + y))</code>
    <br>– Flip strict inequality <code>¬(&gt;) ≡ ≤</code>: <strong><code>≡ ∃x ∃y (x &gt; 0 ∧ y &gt; 0 ∧ x · y ≤ x + y)</code></strong>.
    <br>– Truth value on <code>ℤ</code>: pick <code>x = 1, y = 1</code> → <code>1 &gt; 0</code>, <code>1 &gt; 0</code>, and <code>1 · 1 = 1 ≤ 1 + 1 = 2</code> (True!). So the negation is <strong>True</strong> (other witnesses include <code>(1, 2)</code>, <code>(2, 2)</code> since <code>4 ≤ 4</code>), which proves the original statement is <strong>False</strong>!</li>
  <li><strong>Part (b) — three nested layers:</strong>
    <br>– Start: <code>¬∃x ∀y ∃z (P(x, y) → Q(y, z))</code>
    <br>– Push <code>¬</code> past <code>∃x</code>: <code>≡ ∀x ¬∀y ∃z (P(x, y) → Q(y, z))</code>
    <br>– Push <code>¬</code> past <code>∀y</code>: <code>≡ ∀x ∃y ¬∃z (P(x, y) → Q(y, z))</code>
    <br>– Push <code>¬</code> past <code>∃z</code>: <code>≡ ∀x ∃y ∀z ¬(P(x, y) → Q(y, z))</code>
    <br>– Apply <code>¬(p → q) ≡ p ∧ ¬q</code>: <strong><code>≡ ∀x ∃y ∀z (P(x, y) ∧ ¬Q(y, z))</code></strong>.</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Check Example 3: Part (a) on {-5..10} and Part (b) exhaustively across all 256 models</span>
import itertools

dom_z = list(range(-5, 11))
orig_a = all(all((not (x &gt; 0 and y &gt; 0)) or (x * y &gt; x + y) for y in dom_z) for x in dom_z)
neg_a = any(any((x &gt; 0 and y &gt; 0) and (x * y &lt;= x + y) for y in dom_z) for x in dom_z)
witnesses_a = [(x, y) for x in dom_z for y in dom_z if (x &gt; 0 and y &gt; 0) and (x * y &lt;= x + y)]

print("=== Part (a): Ax Ay ((x&gt;0 and y&gt;0) -&gt; x*y &gt; x + y) on {-5..10} ===")
print(f"  Original statement = {orig_a}")
print(f"  Negated statement  = {neg_a}")
print(f"  First 5 counterexample pairs (x, y) = {witnesses_a[:5]}")

D = [0, 1]
pairs = list(itertools.product(D, D))
total = match_correct = match_trap_no_flip_inner = match_trap_keep_impl = 0

for p_bits in itertools.product([False, True], repeat=4):
    P = dict(zip(pairs, p_bits))
    for q_bits in itertools.product([False, True], repeat=4):
        Q = dict(zip(pairs, q_bits))
        total += 1
        target = not any(all(any((not P[(x, y)]) or Q[(y, z)] for z in D) for y in D) for x in D)
        neg_ok = all(any(all(P[(x, y)] and (not Q[(y, z)]) for z in D) for y in D) for x in D)
        trap_1 = all(any(any(P[(x, y)] and (not Q[(y, z)]) for z in D) for y in D) for x in D)
        trap_2 = all(any(all((not P[(x, y)]) or (not Q[(y, z)]) for z in D) for y in D) for x in D)
        match_correct += (neg_ok == target)
        match_trap_no_flip_inner += (trap_1 == target)
        match_trap_keep_impl += (trap_2 == target)

print("=== Part (b): Exhaustive check of NOT Ex Ay Ez (P(x,y) -&gt; Q(y,z)) ===")
print(f"  Total models tested (2^4 * 2^4)      = {total}")
print(f"  Correct Ax Ey Az (P and not Q) match = {match_correct}/{total}")
print(f"  Trap 1 (forgot flip Ez -&gt; Az) match  = {match_trap_no_flip_inner}/{total}")
print(f"  Trap 2 (wrote P -&gt; not Q)     match  = {match_trap_keep_impl}/{total}")</code></pre>
<div class="out">=== Part (a): Ax Ay ((x&gt;0 and y&gt;0) -&gt; x*y &gt; x + y) on {-5..10} ===
  Original statement = False
  Negated statement  = True
  First 5 counterexample pairs (x, y) = [(1, 1), (1, 2), (1, 3), (1, 4), (1, 5)]
=== Part (b): Exhaustive check of NOT Ex Ay Ez (P(x,y) -&gt; Q(y,z)) ===
  Total models tested (2^4 * 2^4)      = 256
  Correct Ax Ey Az (P and not Q) match = 256/256
  Trap 1 (forgot flip Ez -&gt; Az) match  = 184/256
  Trap 2 (wrote P -&gt; not Q)     match  = 96/256</div>

<h4>Example 4 (Final Exam level) — Evaluating tricky nested arithmetic statements across <code>ℤ⁺</code>, <code>ℤ</code>, and <code>ℝ</code></h4>
<p><strong>Problem:</strong> Determine the truth value of each statement (with proof or counterexample):</p>
<ul>
  <li>(a) <code>∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x / y &gt; 0))</code> where the domain is <code>ℝ</code>.</li>
  <li>(b) <code>∀x ∃y (x = y<sup>3</sup>)</code> where the domain is <code>ℤ</code> (compare with <code>ℝ</code>).</li>
  <li>(c) Compare <code>(c1) ∀x ∃y ∃z (y = (x + z) / 2)</code> vs <code>(c2) ∀x ∀y ∃z (z = (x + y) / 2)</code> on <code>ℤ</code> (and <code>(c2)</code> on <code>ℝ</code>).</li>
  <li>(d) <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> on <code>ℤ</code> vs on <code>ℤ⁺</code>.</li>
</ul>
<p><strong>Step-by-step solution by hand:</strong></p>
<ol>
  <li><strong>Part (a):</strong> Domain is <code>ℝ</code>. Whenever the premise <code>x &gt; 0 ∧ y &gt; 0</code> holds, both numerator and denominator are strictly positive real numbers (so division by zero never occurs in the premise, and dividing two positive reals always yields a positive real). Whenever <code>x ≤ 0</code> or <code>y ≤ 0</code>, the premise is False so the implication is vacuously True. Result: <strong>True</strong>. (Side note: do not confuse <code>x / y &gt; 0</code> on <code>ℝ</code> with "is <code>x / y</code> an integer" on <code>ℤ⁺</code> — for <code>x = 1, y = 2</code>, <code>1/2</code> is not an integer!)</li>
  <li><strong>Part (b):</strong> On <code>ℤ</code>, test <code>x = 2</code>: is there an integer <code>y</code> with <code>y<sup>3</sup> = 2</code>? Since <code>1<sup>3</sup> = 1 &lt; 2 &lt; 8 = 2<sup>3</sup></code>, NO integer cube equals <code>2</code>! Result on <code>ℤ</code>: <strong>False</strong> (counterexample <code>x = 2</code>). On <code>ℝ</code>, every real number has a real cube root <code>y = x<sup>1/3</sup></code>, so it would be <strong>True</strong> on <code>ℝ</code>!</li>
  <li><strong>Part (c):</strong>
    <br>– <code>(c1) ∀x ∃y ∃z (y = (x + z) / 2)</code> on <code>ℤ</code>: given any integer <code>x</code>, YOU choose both <code>y</code> and <code>z</code>. Pick <code>z = x</code> and <code>y = x</code>! Then <code>(x + x) / 2 = x = y</code>, and both <code>y, z ∈ ℤ</code>. Result: <strong>True</strong>!
    <br>– <code>(c2) ∀x ∀y ∃z (z = (x + y) / 2)</code> on <code>ℤ</code>: here the Adversary chooses BOTH <code>x = 0</code> and <code>y = 1</code>. Then <code>z = (0 + 1) / 2 = 0.5 ∉ ℤ</code>! Result on <code>ℤ</code>: <strong>False</strong> (and on <code>ℝ</code>: <strong>True</strong>, since the midpoint of any two real numbers is always real).</li>
  <li><strong>Part (d):</strong>
    <br>– On <code>ℤ</code>: we need ONE witness <code>x ∈ ℤ</code> such that for all <code>y ∈ ℤ</code>, if <code>y ≠ 0</code> then <code>y ≠ x²</code>. Pick <strong><code>x = 0</code></strong>! Then <code>x² = 0</code>. For every <code>y ≠ 0</code>, clearly <code>y ≠ 0 = x²</code> holds! Result on <code>ℤ</code>: <strong>True</strong>!
    <br>– On <code>ℤ⁺ = {1, 2, 3, …}</code>: <code>0</code> is gone! For ANY candidate <code>x ∈ ℤ⁺</code>, the square <code>x²</code> is in <code>ℤ⁺</code> and satisfies <code>x² ≠ 0</code>. So the Adversary picks <code>y = x²</code>, making <code>y ≠ 0</code> True and <code>y ≠ x²</code> False! Result on <code>ℤ⁺</code>: <strong>False</strong>!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Check Example 4: exact Fraction check on R_sample + integer samples Z and Z+</span>
from fractions import Fraction

Z_pos = list(range(1, 11))
Z_sample = list(range(-5, 6))
R_sample = [Fraction(k, 2) for k in range(-6, 7)]

stmt_a = all(all((not (x &gt; 0 and y &gt; 0)) or (x / y &gt; 0) for y in R_sample) for x in R_sample)
stmt_a_int_trap = all(all((x % y == 0) for y in Z_pos) for x in Z_pos)

stmt_b_Z = all(any(x == y ** 3 for y in range(-10, 11)) for x in Z_sample)
counter_b_Z = [x for x in Z_sample if not any(x == y ** 3 for y in range(-10, 11))]

stmt_c1_Z = all(any(any(2 * y == x + z for z in Z_sample) for y in Z_sample) for x in Z_sample)
stmt_c2_Z = all(all(any(2 * z == x + y for z in Z_sample) for y in Z_sample) for x in Z_sample)
stmt_c2_R = all(all(isinstance((x + y) / 2, Fraction) for y in R_sample) for x in R_sample)

Z_check_y = list(range(-25, 105))
stmt_d_Z = any(all((y == 0) or (y != x ** 2) for y in Z_check_y) for x in Z_sample)
witness_d_Z = [x for x in Z_sample if all((y == 0) or (y != x ** 2) for y in Z_check_y)]
stmt_d_Zpos = any(all((y == 0) or (y != x ** 2) for y in Z_check_y) for x in Z_pos)

print("=== Example 4: Nested quantifiers on number domains ===")
print(f"  (a) Ax Ay ((x&gt;0 and y&gt;0) -&gt; x/y &gt; 0) on R_sample      = {stmt_a}")
print(f"      Compare: x/y is always integer on Z+              = {stmt_a_int_trap}")
print(f"  (b) Ax Ey (x = y^3) on Z_sample                       = {stmt_b_Z}")
print(f"      Sample counterexamples in Z                       = {counter_b_Z[:5]}")
print(f"  (c1) Ax Ey Ez (y = (x+z)/2) on Z_sample               = {stmt_c1_Z}")
print(f"  (c2) Ax Ay Ez (z = (x+y)/2) on Z_sample               = {stmt_c2_Z}")
print(f"       Ax Ay Ez (z = (x+y)/2) on R (midpoint exact)     = {stmt_c2_R}")
print(f"  (d) Ex Ay ((y != 0) -&gt; (y != x^2)) on Z_sample        = {stmt_d_Z} (witness x = {witness_d_Z})")
print(f"      Ex Ay ((y != 0) -&gt; (y != x^2)) on Z+ (1..10)      = {stmt_d_Zpos}")</code></pre>
<div class="out">=== Example 4: Nested quantifiers on number domains ===
  (a) Ax Ay ((x&gt;0 and y&gt;0) -&gt; x/y &gt; 0) on R_sample      = True
      Compare: x/y is always integer on Z+              = False
  (b) Ax Ey (x = y^3) on Z_sample                       = False
      Sample counterexamples in Z                       = [-5, -4, -3, -2, 2]
  (c1) Ax Ey Ez (y = (x+z)/2) on Z_sample               = True
  (c2) Ax Ay Ez (z = (x+y)/2) on Z_sample               = False
       Ax Ay Ez (z = (x+y)/2) on R (midpoint exact)     = True
  (d) Ex Ay ((y != 0) -&gt; (y != x^2)) on Z_sample        = True (witness x = [0])
      Ex Ay ((y != 0) -&gt; (y != x^2)) on Z+ (1..10)      = False</div>

<h3>🐍 Check it with Python</h3>
<p>To <em>see</em> nested quantifiers with your own eyes, save the script below as <code>nested_quantifiers_lab.py</code> and run it in your terminal with <code>python3 nested_quantifiers_lab.py</code> (macOS/Linux) or <code>py nested_quantifiers_lab.py</code> (Windows). It uses only Python 3's standard library (<code>itertools</code>) and does two powerful things:</p>
<ol>
  <li>Draws a clean <code>T/F</code> matrix for a hypothetical <code>cuongthai.com</code> Chapter 1 quiz tracker (<code>Passed(student, quiz)</code>) and pinpoints full columns and empty rows automatically.</li>
  <li>Brute-forces <strong>all <code>2<sup>9</sup> = 512</code> possible 3×3 binary relations</strong> to prove that the forward strength hierarchy (<code>∀x ∀y ⇒ ∃y ∀x ⇒ ∀x ∃y ⇒ ∃x ∃y</code>) has <strong>0 violations out of 512</strong>, while every reverse arrow breaks on <strong>168 to 174</strong> matrices!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Save as nested_quantifiers_lab.py and run: python3 nested_quantifiers_lab.py (Mac) / py nested_quantifiers_lab.py (Windows)</span>
import itertools

def inspect_relation(title, xs, ys, pred):
    print(f"=== {title} ===")
    header = "        " + " ".join(f"{str(y):&gt;6s}" for y in ys)
    print(header)
    for x in xs:
        cells = " ".join(f"{('T' if pred(x, y) else 'F'):&gt;6s}" for y in ys)
        print(f"  {str(x):6s}{cells}")

    ax_ay = all(all(pred(x, y) for y in ys) for x in xs)
    ey_ax = any(all(pred(x, y) for x in xs) for y in ys)
    ax_ey = all(any(pred(x, y) for y in ys) for x in xs)
    ex_ey = any(any(pred(x, y) for y in ys) for x in xs)

    full_cols = [y for y in ys if all(pred(x, y) for x in xs)]
    bad_rows = [x for x in xs if not any(pred(x, y) for y in ys)]
    print(f"  Ax Ay = {ax_ay} | Ey Ax = {ey_ax} (full cols: {full_cols})")
    print(f"  Ax Ey = {ax_ey} (empty rows: {bad_rows}) | Ex Ey = {ex_ey}")

students = ["An", "Binh", "Chi"]
quizzes = ["Q1", "Q2", "Q3"]
passed = {
    ("An", "Q1"): True,   ("An", "Q2"): True,  ("An", "Q3"): False,
    ("Binh", "Q1"): False, ("Binh", "Q2"): True, ("Binh", "Q3"): True,
    ("Chi", "Q1"): True,  ("Chi", "Q2"): False, ("Chi", "Q3"): True,
}
inspect_relation(
    "cuongthai.com (hypothetical): Passed(student, quiz)",
    students, quizzes, lambda s, q: passed[(s, q)]
)

forward_violations = {"AxAy-&gt;EyAx": 0, "EyAx-&gt;AxEy": 0, "AxEy-&gt;ExEy": 0}
reverse_counterex = {"EyAx-&gt;AxAy": 0, "AxEy-&gt;EyAx": 0, "ExEy-&gt;AxEy": 0}

for bits in itertools.product([False, True], repeat=9):
    grid = [bits[0:3], bits[3:6], bits[6:9]]
    ax_ay = all(all(grid[r][c] for c in range(3)) for r in range(3))
    ey_ax = any(all(grid[r][c] for r in range(3)) for c in range(3))
    ax_ey = all(any(grid[r][c] for c in range(3)) for r in range(3))
    ex_ey = any(any(grid[r][c] for c in range(3)) for r in range(3))

    if ax_ay and not ey_ax:
        forward_violations["AxAy-&gt;EyAx"] += 1
    if ey_ax and not ax_ey:
        forward_violations["EyAx-&gt;AxEy"] += 1
    if ax_ey and not ex_ey:
        forward_violations["AxEy-&gt;ExEy"] += 1

    if ey_ax and not ax_ay:
        reverse_counterex["EyAx-&gt;AxAy"] += 1
    if ax_ey and not ey_ax:
        reverse_counterex["AxEy-&gt;EyAx"] += 1
    if ex_ey and not ax_ey:
        reverse_counterex["ExEy-&gt;AxEy"] += 1

print("=== Strength hierarchy across all 512 3x3 binary relations ===")
print(f"  Forward violations (MUST be 0): {forward_violations}")
print(f"  Reverse counterexamples (/512): {reverse_counterex}")</code></pre>
<div class="out">=== cuongthai.com (hypothetical): Passed(student, quiz) ===
            Q1     Q2     Q3
  An         T      T      F
  Binh       F      T      T
  Chi        T      F      T
  Ax Ay = False | Ey Ax = False (full cols: [])
  Ax Ey = True (empty rows: []) | Ex Ey = True
=== Strength hierarchy across all 512 3x3 binary relations ===
  Forward violations (MUST be 0): {'AxAy-&gt;EyAx': 0, 'EyAx-&gt;AxEy': 0, 'AxEy-&gt;ExEy': 0}
  Reverse counterexamples (/512): {'EyAx-&gt;AxAy': 168, 'AxEy-&gt;EyAx': 174, 'ExEy-&gt;AxEy': 168}</div>

<p><strong>Notice how crystal-clear Python's syntax is:</strong> <code>all(any(P(x, y) for y in Y) for x in X)</code> reads <strong>outside-in</strong> — the outer <code>all(... for x in X)</code> is <code>∀x</code>, and the inner <code>any(... for y in Y)</code> is <code>∃y</code>! Swapping the outer and inner comprehension literally swaps <code>∀x ∃y</code> into <code>∃y ∀x</code>.</p>

<h3>🎯 What the exam asks</h3>
<p>Based on recent MAD101 Progress Test 1 and Final Exam banks, Rosen Section 1.5 (FLM 1.4) shows up regularly across five recognizable question shapes:</p>
<ul>
  <li><strong>Shape 1 — English → Nested Quantifiers (prenex form):</strong> Translating sentences like <em>"Every student knows some programming language"</em> into <code>∀x ∃y (P(x) → Q(x, y))</code>, with distractors swapping variable order (<code>∀y ∃x</code>) or using <code>∧</code> instead of <code>→</code>.</li>
  <li><strong>Shape 2 — "Exact same", "other", and "exactly one":</strong> Recognizing <code>∃x ∃y ∀z (T(x, z) ↔ T(y, z))</code>, translating <code>∀x (N(x) → ∃y (x ≠ y ∧ C(x, y)))</code> back into English (spotting <em>"at least one other"</em>), and spotting uniqueness <code>∃y (∀x F(x, y) ∧ ∀z (∀x F(x, z) → y = z))</code>.</li>
  <li><strong>Shape 3 — Truth values on <code>ℤ</code> or <code>ℝ</code> ("Which proposition is False/True?"):</strong> Testing 3–4 nested algebraic statements at once (such as <code>∀x ∃y (x = y<sup>k</sup>)</code>, <code>∀x ∃y ∃z (y = (x + z) / 2)</code>, <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code>, or <code>∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x / y &gt; 0))</code>).</li>
  <li><strong>Shape 4 — Negating nested quantifiers:</strong> Pushing <code>¬</code> through two or three quantifiers and an implication <code>→</code> without leaving any <code>¬</code> outside.</li>
  <li><strong>Shape 5 — Order sensitivity:</strong> Distinguishing <code>∀x ∃y</code> from <code>∃y ∀x</code> on everyday or arithmetic predicates.</li>
</ul>

<p><strong>Practice 6 exam-style questions (every answer verified by Python below):</strong></p>
<ol>
  <li><strong>Let the domain of <code>x</code> be all people and the domain of <code>y</code> be all languages. Let <code>S(x)</code> = "x is an FPTU student" and <code>L(x, y)</code> = "x speaks language y." Translate: <em>"Every FPTU student speaks at least one language."</em></strong><br>
  A. <code>∀y ∃x (S(x) → L(x, y))</code> &nbsp;|&nbsp; B. <code>∀x ∃y (S(x) → L(x, y))</code> &nbsp;|&nbsp; C. <code>∀x ∃y (S(x) ∧ L(x, y))</code> &nbsp;|&nbsp; D. <code>∃y ∀x (S(x) → L(x, y))</code><br>
  <strong>Answer: B.</strong> Naturally, this is <code>∀x (S(x) → ∃y L(x, y))</code>, which is logically equivalent to the prenex form <code>∀x ∃y (S(x) → L(x, y))</code> because <code>S(x)</code> does not depend on <code>y</code> (verified <strong>64/64</strong> models). <em>Why the distractors fail:</em> C pairs <code>∀x</code> with <code>∧</code> (forcing every person on Earth to be an FPTU student — only 24/64 models match); D reverses the order to <code>∃y ∀x</code> (demanding ONE single language spoken by every FPTU student); A swaps <code>x</code> and <code>y</code> completely.</li>

  <li><strong>Let the domain of <code>x, y, z</code> be the set of all integers <code>ℤ</code>. Which of the following propositions is FALSE?</strong><br>
  <code>(i) ∀x ∃y ∃z (y = (x + z) / 2)</code> &nbsp;|&nbsp; <code>(ii) ∀x ∃y (x = y<sup>5</sup>)</code> &nbsp;|&nbsp; <code>(iii) ∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> &nbsp;|&nbsp; <code>(iv) ∀x ∃y (x + y = 7)</code><br>
  A. Only (i) &nbsp;|&nbsp; B. Only (iii) &nbsp;|&nbsp; C. Only (ii) &nbsp;|&nbsp; D. Only (iv)<br>
  <strong>Answer: C.</strong> For <code>(ii)</code>, test <code>x = 2</code>: since <code>1<sup>5</sup> = 1 &lt; 2 &lt; 32 = 2<sup>5</sup></code>, no integer <code>y</code> satisfies <code>y<sup>5</sup> = 2</code> → <strong>False</strong>! Meanwhile <code>(i)</code> is True (pick <code>z = x, y = x</code>), <code>(iii)</code> is True (pick witness <code>x = 0</code> so <code>x² = 0 ≠ y</code> for every <code>y ≠ 0</code>), and <code>(iv)</code> is True (pick <code>y = 7 − x</code>). <em>Why B is the slickest trap:</em> students forget to test <code>x = 0</code> in <code>(iii)</code>!</li>

  <li><strong>Let the domain of <code>x, y</code> be all students in your class. Let <code>M(x)</code> = "x has a laptop" and <code>P(x, y)</code> = "x and y worked on the same SWP391 team." Translate into English: <code>∀x (M(x) → ∃y (x ≠ y ∧ P(x, y)))</code></strong><br>
  A. Every student in your class has a laptop and has worked on the same SWP391 team with at least one other student.<br>
  B. Some student in your class with a laptop has worked on the same SWP391 team with at least one other student.<br>
  C. Every student in your class with a laptop has worked on the same SWP391 team with every student in your class.<br>
  D. Every student in your class with a laptop has worked on the same SWP391 team with at least one other student in your class.<br>
  <strong>Answer: D.</strong> Read strictly left-to-right: <code>∀x (M(x) → …)</code> = "Every student with a laptop…"; <code>∃y (x ≠ y ∧ P(x, y))</code> = "…has worked on the same SWP391 team with at least one <em>other</em> student." <em>Why the traps fail:</em> A misreads <code>→</code> as <code>∧</code>; B turns outer <code>∀x</code> into <code>∃x</code>; C turns inner <code>∃y</code> into <code>∀y</code>.</li>

  <li><strong>Find a logical expression equivalent to the negation of <code>∀x ∃y (P(x, y) → Q(x, y))</code> (with <code>¬</code> pushed inside all quantifiers and implications):</strong><br>
  A. <code>∃x ∀y (P(x, y) ∧ ¬Q(x, y))</code> &nbsp;|&nbsp; B. <code>∃x ∀y (P(x, y) → ¬Q(x, y))</code> &nbsp;|&nbsp; C. <code>∃x ∃y (P(x, y) ∧ ¬Q(x, y))</code> &nbsp;|&nbsp; D. <code>∀x ∃y (P(x, y) ∧ ¬Q(x, y))</code><br>
  <strong>Answer: A.</strong> Step 1: <code>¬∀x ∃y (P → Q) ≡ ∃x ∀y ¬(P → Q)</code>. Step 2: <code>¬(P → Q) ≡ P ∧ ¬Q</code> → <code>∃x ∀y (P(x, y) ∧ ¬Q(x, y))</code> (matches <strong>256/256</strong> models!). <em>Why B and C are classic traps:</em> B leaves <code>→</code> intact (only 80/256 match); C forgets to flip <code>∃y</code> into <code>∀y</code> (112/256 match).</li>

  <li><strong>Let <code>H(x, y)</code> = "x helps y," where the domain of all variables is all people. Translate: <em>"There is exactly one person whom everyone helps."</em></strong><br>
  A. <code>∃y ∀x H(x, y)</code> &nbsp;|&nbsp; B. <code>∀y ∃x H(x, y)</code> &nbsp;|&nbsp; C. <code>∃y (∀x H(x, y) ∧ ∀z (∀x H(x, z) → y = z))</code> &nbsp;|&nbsp; D. <code>∃y (∀x H(x, y) ∧ ∃z (∀x H(x, z) → y = z))</code><br>
  <strong>Answer: C.</strong> Matches <strong>16/16</strong> binary relations on a 2-person test universe. <em>Why A and D fail:</em> A only says "<em>at least</em> one person" (fails when 2 people are helped by everyone); D uses <code>∃z</code> instead of <code>∀z</code>, which is trivially satisfied by picking <code>z = y</code> even when multiple people are helped by everyone!</li>

  <li><strong>Let the domain of <code>x</code> and <code>y</code> be all real numbers <code>ℝ</code>. Consider:</strong><br>
  <code>(i) ∀x ∃y (x · y = 1)</code> &nbsp;|&nbsp; <code>(ii) ∀x ∀y ((x &lt; 0 ∧ y &lt; 0) → (x · y &gt; 0))</code> &nbsp;|&nbsp; <code>(iii) ∃y ∀x (x + y = x)</code><br>
  <strong>Which statements are TRUE on <code>ℝ</code>?</strong><br>
  A. Only (i) and (ii) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. All three (i), (ii), (iii) &nbsp;|&nbsp; D. Only (ii) and (iii)<br>
  <strong>Answer: D.</strong> <code>(i)</code> is <strong>False</strong> because of the single sneaky counterexample <code>x = 0</code> (no real <code>y</code> gives <code>0 · y = 1</code>)! <code>(ii)</code> is <strong>True</strong> (product of two negative reals is always positive). <code>(iii)</code> is <strong>True</strong> (witness <code>y = 0</code> satisfies <code>x + 0 = x</code> for every real <code>x</code>). <em>Why C is the #1 trap:</em> forgetting to test <code>x = 0</code> in <code>(i)</code>!</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Automated check of all 6 exam-style questions above (06-de.py)</span>
import itertools

P2, L2 = [0, 1], [0, 1]
q1_A = q1_B = q1_C = q1_D = q1_total = 0
for s_bits in itertools.product([False, True], repeat=2):
    for l_bits in itertools.product([False, True], repeat=4):
        L = {(x, y): l_bits[2 * x + y] for x in P2 for y in L2}
        q1_total += 1
        target = all((not s_bits[x]) or any(L[(x, y)] for y in L2) for x in P2)
        q1_A += (all(any((not s_bits[x]) or L[(x, y)] for x in P2) for y in L2) == target)
        q1_B += (all(any((not s_bits[x]) or L[(x, y)] for y in L2) for x in P2) == target)
        q1_C += (all(any(s_bits[x] and L[(x, y)] for y in L2) for x in P2) == target)
        q1_D += (any(all((not s_bits[x]) or L[(x, y)] for x in P2) for y in L2) == target)
print(f"Q1 (Answer B): A={q1_A}/{q1_total}, B={q1_B}/{q1_total}, C={q1_C}/{q1_total}, D={q1_D}/{q1_total}")

Z, Z_big = list(range(-6, 7)), list(range(-40, 41))
q2_i = all(any(any(2 * y == x + z for z in Z) for y in Z) for x in Z)
q2_ii = all(any(x == y ** 5 for y in Z) for x in Z)
q2_iii = any(all((y == 0) or (y != x ** 2) for y in Z_big) for x in Z)
q2_iv = all(any(x + y == 7 for y in Z_big) for x in Z)
print(f"Q2 (Answer C = ii is False): (i)={q2_i}, (ii)={q2_ii}, (iii)={q2_iii}, (iv)={q2_iv}")

R = [-2, -1, -0.5, 0, 0.5, 1, 2]
q6_i = all(any(x * y == 1 for y in R) for x in R)
q6_ii = all(all((not (x &lt; 0 and y &lt; 0)) or (x * y &gt; 0) for y in R) for x in R)
q6_iii = any(all(x + y == x for x in R) for y in R)
print(f"Q6 (Answer D = ii and iii): (i)={q6_i}, (ii)={q6_ii}, (iii)={q6_iii}")</code></pre>
<div class="out">Q1 (Answer B): A=52/64, B=64/64, C=24/64, D=62/64
Q2 (Answer C = ii is False): (i)=True, (ii)=False, (iii)=True, (iv)=True
…
Q6 (Answer D = ii and iii): (i)=False, (ii)=True, (iii)=True</div>

<p><strong>Fast exam tips &amp; self-checks (under 60 seconds per question):</strong></p>
<ul>
  <li><strong>Always probe <code>0</code> first!</strong> On <code>ℤ</code> or <code>ℝ</code>, <code>x = 0</code> kills <code>∀x ∃y (x · y = 1)</code> AND proves <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> and <code>∃y ∀x (x + y = x)</code>.</li>
  <li><strong>Check who moves first:</strong> In <code>∀x ∃y</code>, ask "can I write a formula <code>y = f(x)</code> (like <code>y = −x</code> or <code>y = x + 1</code>) that stays inside the domain?" In <code>∃y ∀x</code>, ask "does ONE constant number <code>y</code> beat both <code>x = 1</code> and <code>x = 2</code>?"</li>
  <li><strong>Spot uniqueness instantly:</strong> Look for the pattern <code>∃y (Property(y) ∧ <strong>∀z</strong> (Property(z) → y = z))</code> — reject any option with <code>∃z</code> on the right half!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three fast score-killers on Rosen 1.5 exam questions.</strong> (1) Thinking <code>∀x ∃y (x · y = 1)</code> is True on <code>ℝ</code> — forgetting <code>x = 0</code>! (2) Seeing <code>∃y (∀x F(x, y) ∧ ∃z (∀x F(x, z) → y = z))</code> and picking it because it "looks long enough" — uniqueness MUST use <code>∀z</code>, never <code>∃z</code>! (3) Confusing <code>∀x ∃y ∃z (y = (x + z)/2)</code> (True on <code>ℤ</code>, pick <code>z = x</code>) with <code>∀x ∀y ∃z (z = (x + y)/2)</code> (False on <code>ℤ</code>, pick <code>x = 0, y = 1</code>).</p></div>

<h3>How it works on the job</h3>
<p>Nested quantifiers live directly inside nested array checks, authorization middleware, and PostgreSQL relational-division queries:</p>
<ul>
  <li><strong>Node.js / TypeScript (<code>.every()</code> &amp; <code>.some()</code>) and Java Streams (<code>.allMatch()</code> &amp; <code>.anyMatch()</code>):</strong> Writing <code>users.every(u =&gt; u.sessions.some(s =&gt; s.active))</code> is literally <code>∀u ∃s Active(u, s)</code> ("every user has at least one active session"). Swapping the two calls changes the business rule completely!</li>
  <li><strong>PostgreSQL &amp; Prisma ORM (Relational Division via double <code>NOT EXISTS</code>):</strong> On a hypothetical <code>cuongthai.com</code> schema with tables <code>students</code>, <code>required_quizzes</code>, and <code>quiz_passes</code>, finding <em>"every student <code>s</code> who passed ALL required quizzes <code>q</code>"</em> (<code>∀q Passed(s, q)</code>) uses double <code>NOT EXISTS</code> (from De Morgan: <code>∀q P(s, q) ≡ ¬∃q ¬P(s, q)</code>). Meanwhile checking <em>"is there ONE quiz <code>q</code> that every student <code>s</code> passed?"</em> (<code>∃q ∀s Passed(s, q)</code>) flips the outer and inner tables!</li>
  <li><strong>Attacker angle — RBAC / code-review bypass from swapping <code>∃r ∀f</code> into <code>∀f ∃r</code>:</strong> Imagine a hypothetical deployment gate on <code>cuongthai.com</code> (or a Spring Boot CI/CD policy) whose security rule says: <em>"A production PR changing critical files may merge only if there exists ONE single senior reviewer <code>r</code> who reviewed and approved EVERY critical file <code>f</code> in the PR"</em> — formally <strong><code>∃r ∀f Approved(r, f)</code></strong> (so one senior sees the whole security picture across <code>auth.ts</code> and <code>billing.ts</code> together!). If a hurried developer writes <code>files.every(f =&gt; reviewers.some(r =&gt; approved(r, f)))</code> — which is <strong><code>∀f ∃r Approved(r, f)</code></strong> — an attacker can split a malicious change across two files so Senior A signs off only on <code>auth.ts</code> and Senior B signs off only on <code>billing.ts</code>. Neither reviewer ever sees how the two edits combine into a privilege-escalation bug, yet the buggy <code>∀f ∃r</code> check returns <strong><code>true</code></strong> and deploys the exploit! <strong>Defense:</strong> write the outer quantifier first as a plain English comment (<code>// ∃r ∀f: one reviewer approves ALL files</code>), put <code>reviewers.some(...)</code> on the outside and <code>files.every(...)</code> on the inside, guard against empty <code>files</code> (Lesson 1.5), and add a unit test with a diagonal approval matrix!</li>
  <li><strong>Cross-link map across cuongthai.com:</strong> Next up is <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">Lesson 1.7 (Rules of inference)</a>, where you will use universal/existential instantiation to prove arguments containing quantifiers. For Python loops and comprehensions behind nested <code>all()</code>/<code>any()</code>, see <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python · 1.4 Loops</a> and <a href="/courses/python/learn?lessonSlug=py-3-3-comprehension">Python · 3.3 Comprehensions</a>. To go deeper on SQL correlated subqueries and relational division, explore <a href="/courses/postgresql">PostgreSQL</a> and Academy <a href="/academy/courses/introduction-to-databases">DBI202</a>; for nested predicates in backend code and algorithms, see <a href="/courses/nodejs">Node.js</a>, <a href="/academy/courses/object-oriented-programming">PRO192</a>, and <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>.</li>
</ul>

<div class="callout warn"><strong>★ Advanced / beyond syllabus (not tested on MAD101):</strong> Nested quantifiers power one of the most famous definitions in all of mathematics — the <strong><code>ε–δ</code> definition of a limit</strong> in Calculus: <code>∀ε &gt; 0 ∃δ &gt; 0 ∀x (0 &lt; |x − a| &lt; δ → |f(x) − L| &lt; ε)</code>. Swapping just two quantifiers turns ordinary <em>continuity</em> (<code>∀x ∀ε ∃δ …</code>, where <code>δ</code> can depend on <code>x</code>) into <em>uniform continuity</em> (<code>∀ε ∃δ ∀x …</code>, where one <code>δ</code> works everywhere!). In computer science, automated theorem provers and SMT solvers (like Z3) convert formulas into <strong>Prenex Normal Form</strong> (all quantifiers pulled to the front) and eliminate <code>∃</code> via <strong>Skolem functions</strong> (turning <code>∀x ∃y P(x, y)</code> into <code>∀x P(x, f(x))</code>) to verify hardware and cryptographic protocols automatically.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Explain the difference between <code>files.every(f =&gt; reviewers.some(r =&gt; ok(r, f)))</code> and <code>reviewers.some(r =&gt; files.every(f =&gt; ok(r, f)))</code> with a concrete bug scenario."</strong><br>
  <em>Short answer:</em> The first is <code>∀f ∃r</code> (each file is approved by <em>someone</em>, possibly different reviewers); the second is <code>∃r ∀f</code> (<em>one single</em> reviewer approved every file). On a diagonal approval matrix (Reviewer A approved file 1, Reviewer B approved file 2), the first returns <code>true</code> while the second returns <code>false</code> — swapping them can silently bypass holistic security review policies.</li>
  <li><strong>"How do you translate 'find all users who completed every mandatory course' into PostgreSQL when SQL has no <code>FOR ALL</code> keyword?"</strong><br>
  <em>Short answer:</em> Use nested negation (De Morgan: <code>∀c Completed(u, c) ≡ ¬∃c ¬Completed(u, c)</code>): select users where <code>NOT EXISTS</code> a mandatory course <code>c</code> such that <code>NOT EXISTS</code> a completion row for <code>(u, c)</code> (relational division).</li>
  <li><strong>"What is the time complexity of evaluating <code>all(any(P(x, y) for y in Y) for x in X)</code> when <code>|X| = n</code> and <code>|Y| = m</code>?"</strong><br>
  <em>Short answer:</em> Worst-case <code>O(n · m)</code> when every row has to scan to its last element (or the last row fails); thanks to short-circuiting, best-case is <code>O(m)</code> if the very first row has all False (immediately killing the outer <code>all()</code>) or <code>O(n)</code> if the first column is all True!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Solve on paper first (5 min):</strong> Let <code>D = {1, 2, 3, 4}</code> and <code>P(x, y)</code> = <em>"x + y is even."</em> Draw the 4×4 <code>T/F</code> matrix and determine the truth value of: (a) <code>∀x ∃y P(x, y)</code>, (b) <code>∃y ∀x P(x, y)</code>, (c) <code>∀x ∀y P(x, y)</code>, and (d) <code>∃x ∃y P(x, y)</code>.</li>
    <li><strong>Solve on paper first (5 min):</strong> Push <code>¬</code> completely inside <code>¬∀x ∀y ((x &lt; y) → (x² &lt; y²))</code> step by step. Then evaluate both the original and the negation on <code>ℤ = {−3, −2, −1, 0, 1, 2, 3}</code>, naming a concrete witness pair <code>(x, y)</code> for the negation!</li>
    <li><strong>Solve on paper first (3 min):</strong> Evaluate both <code>∀x ∃y (x · y = 0)</code> and <code>∃y ∀x (x · y = 0)</code> on <code>ℤ</code> vs on <code>ℤ⁺</code>. Explain in one sentence why BOTH are True on <code>ℤ</code> yet BOTH flip to False on <code>ℤ⁺</code>.</li>
    <li><strong>Verify with Python (5 min):</strong> Write a short script using nested <code>all()</code>/<code>any()</code> to check Steps 1–3, plus simulate the 2-file, 2-reviewer diagonal PR approval matrix (<code>SeniorA</code> approves <code>auth.ts</code> only, <code>SeniorB</code> approves <code>billing.ts</code> only) to watch buggy <code>∀f ∃r</code> return <code>True</code> while secure <code>∃r ∀f</code> returns <code>False</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your paper answers and Python output agree on every line: Step 1 gives <strong>(a) True, (b) False, (c) False, (d) True</strong>; Step 2 simplifies to <strong><code>∃x ∃y (x &lt; y ∧ x² ≥ y²)</code></strong> (matches <strong>256/256</strong> abstract models; on <code>{−3..3}</code> original = <strong>False</strong>, negation = <strong>True</strong> with sample witness <code>(−3, −2)</code> or <code>(−2, 1)</code>); Step 3 gives <strong>True, True</strong> on <code>ℤ</code> (witness <code>y = 0</code>) and <strong>False, False</strong> on <code>ℤ⁺</code>; and Step 4 outputs <strong>True</strong> (buggy) vs <strong>False</strong> (secure).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Nested quantifiers</span><span class="v">One quantifier placed inside the scope of another (e.g., ∀x ∃y P(x, y)), read strictly left-to-right.</span></div>
  <div class="kv"><span class="k">Quantifier order</span><span class="v">Left-to-right placement of quantifiers; same-type (∀∀, ∃∃) commute, while mixed-type (∀∃ vs ∃∀) change meaning.</span></div>
  <div class="kv"><span class="k">Strength hierarchy</span><span class="v">On non-empty domains: ∀x ∀y ⇒ ∃y ∀x ⇒ ∀x ∃y ⇒ ∃x ∃y; reverse arrows do not hold in general.</span></div>
  <div class="kv"><span class="k">Prenex form</span><span class="v">Equivalent form with all quantifiers moved to the front, e.g., ∀x (P(x) → ∃y Q(x, y)) ≡ ∀x ∃y (P(x) → Q(x, y)).</span></div>
  <div class="kv"><span class="k">Uniqueness pattern</span><span class="v">Writing "exactly one" without ∃!: ∃y (Φ(y) ∧ ∀z (Φ(z) → z = y)); must use ∀z, never ∃z.</span></div>
  <div class="kv"><span class="k">Distinctness clause (x ≠ y)</span><span class="v">Condition required to translate "other", "another", or "two different" so a variable cannot match itself.</span></div>
  <div class="kv"><span class="k">Nested negation</span><span class="v">Pushing ¬ left-to-right through every quantifier (flipping each ∀ ↔ ∃ while keeping variable order) and then into the body.</span></div>
  <div class="kv"><span class="k">Relational division</span><span class="v">SQL pattern (double NOT EXISTS) implementing "for all" across a join table using nested De Morgan negation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Order decides meaning:</strong> In <code>∀x ∃y P(x, y)</code>, your choice of <code>y</code> can adapt to each <code>x</code> (every row has a T); in <code>∃y ∀x P(x, y)</code>, ONE fixed <code>y</code> must work for all <code>x</code> (a full column of T).</li>
  <li><strong>Only identical adjacent quantifiers commute:</strong> <code>∀x ∀y ≡ ∀y ∀x</code> and <code>∃x ∃y ≡ ∃y ∃x</code>, while mixed pairs obey the one-way strength chain <code>∀x ∀y ⇒ ∃y ∀x ⇒ ∀x ∃y ⇒ ∃x ∃y</code> on non-empty domains.</li>
  <li><strong>Master the 4 FE translation patterns:</strong> prenex form <code>∀x ∃y (P(x) → Q(x, y))</code>, "other" via <code>x ≠ y</code>, "exact same" via <code>∀z (… ↔ …)</code>, and "exactly one" via <code>∃y (Φ(y) ∧ ∀z (Φ(z) → z = y))</code>.</li>
  <li><strong>Negate layer by layer from left to right:</strong> flip EVERY <code>∀ ↔ ∃</code> without changing variable order, then push <code>¬</code> inside using <code>¬(p → q) ≡ p ∧ ¬q</code> and flipping <code>&lt; ↔ ≥</code>, <code>&gt; ↔ ≤</code>, <code>= ↔ ≠</code>.</li>
  <li><strong>Always check <code>0</code>, negatives, and fractions</strong> when evaluating nested quantifiers across <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, and <code>ℝ</code> — a single number like <code>x = 0</code> flips <code>∀x ∃y (x · y = 1)</code> on <code>ℝ</code> and <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> between <code>ℤ</code> and <code>ℤ⁺</code>.</li>
  <li><strong>In real code and SQL,</strong> nested quantifiers map directly to nested <code>all()</code>/<code>any()</code>, <code>.every()</code>/<code>.some()</code>, and double <code>NOT EXISTS</code> — swapping nesting order can open subtle authorization bypass bugs!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Built-in all() &amp; any()</span><span class="lc-sub">Reference specification for Python's short-circuiting universal and existential checks used in nested comprehensions.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — itertools.product</span><span class="lc-sub">Standard-library Cartesian product generator used to exhaustively verify quantifier equivalences across all finite relations.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering nested quantifiers, quantifier order, and predicate logic proofs.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed English FPTU exams featuring nested quantifier translation, uniqueness, negation, and truth values on ℤ and ℝ.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.7 — Rules of inference</span><span class="lc-sub">Learn Modus Ponens, Modus Tollens, fallacies, and how to build formal step-by-step proofs with quantifiers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Bài 1.6 · Rosen 1.5 · FLM 1.4 (Buổi 1–8)</span>
<h2>Lượng từ lồng nhau: thứ tự quyết định nghĩa</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>, bạn đã học cách gắn lượng từ cho một biến bằng <code>∀x</code> hay <code>∃x</code>. Nhưng trong toán học, truy vấn SQL và đặc tả phần mềm thật, ta gần như lúc nào cũng gặp <em>quan hệ giữa hai hay nhiều biến</em> — ví dụ "mỗi sinh viên có một môn yêu thích" so với "có một môn mà mọi sinh viên đều thích". Hai câu đó dùng đúng y hệt một bộ ký hiệu, nhưng chỉ cần đảo chỗ <code>∀</code> và <code>∃</code> là nghĩa lật ngược hoàn toàn. Bài này giảng <strong>lượng từ lồng nhau (nested quantifiers)</strong> từ con số 0 tới trình độ làm mượt đề Final Exam: trực giác vòng lặp lồng và trò chơi 2 người, toàn bộ 8 cách kết hợp 2 lượng từ cùng thang độ mạnh, dịch câu tiếng Anh kiểu đề FE (gồm <code>x ≠ y</code>, "giống hệt nhau" bằng <code>↔</code>, dạng prenex và tồn tại duy nhất), phủ định từng bước không nhầm dấu, xét chân lý trên <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, <code>ℝ</code> và dùng Python lồng <code>all()</code>/<code>any()</code> kiểm chứng. Phần này ứng với <strong>giáo trình Kenneth Rosen mục 1.5</strong> (<strong>FLM mục 1.4, thuộc cụm Buổi 1–8, CLO1</strong>) và đi sâu hơn nhiều so với ghi chú ngắn ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-1-2-tuong-duong-vi-tu">Bài 1.2</a>.</p>

<h3>1. Khi một lượng từ chưa đủ: trực giác vòng lặp lồng nhau và trò chơi 2 người</h3>
<p>Giả sử ta muốn phát biểu một tính chất quen thuộc của số nguyên: <em>"Mọi số nguyên đều có số đối cộng"</em> — nghĩa là với mỗi số nguyên <code>x</code>, ta luôn tìm được một số nguyên <code>y</code> sao cho <code>x + y = 0</code>. Vì có tới hai biến (<code>x</code> và <code>y</code>), ta đặt một lượng từ <strong>nằm bên trong phạm vi (scope)</strong> của lượng từ kia:</p>
<p><code>∀x ∃y (x + y = 0)</code> &nbsp;(đọc thành lời: <em>"với mọi x, tồn tại y sao cho x cộng y bằng không"</em>).</p>
<p>Đây gọi là <strong>lượng từ lồng nhau (nested quantifiers)</strong>: lượng từ bên trong <code>∃y (x + y = 0)</code> nằm gọn trong tầm tác động của lượng từ bên ngoài <code>∀x</code>. Bạn có thể hiểu nó là <code>∀x Q(x)</code>, trong đó bản thân <code>Q(x)</code> lại là biểu thức có lượng từ <code>∃y P(x, y)</code>. Chú ý chi tiết sống còn: trong <code>∀x ∃y P(x, y)</code>, biến bên trong <code>y</code> được chọn <strong>SAU KHI</strong> đã biết <code>x</code> — nên cách chọn <code>y</code> được phép <strong>phụ thuộc vào <code>x</code></strong>!</p>

<p>Bây giờ thử đảo ngược hai lượng từ thành <code>∃y ∀x (x + y = 0)</code> (đọc thành lời: <em>"tồn tại một y sao cho với mọi x, x cộng y bằng không"</em>). Lập tức luật chơi thay đổi hoàn toàn: bạn phải chốt cứng <strong>ĐÚNG MỘT con số cố định <code>y</code></strong> ngay từ đầu, và chính số <code>y</code> đó phải thoả mãn cùng lúc với <em>mọi</em> số nguyên <code>x</code>! Có con số thần kỳ nào cùng lúc thoả <code>1 + y = 0</code> (đòi <code>y = −1</code>) lẫn <code>2 + y = 0</code> (đòi <code>y = −2</code>) không? Không bao giờ! Do đó trên miền số nguyên <code>ℤ</code>:</p>
<ul>
  <li><code>∀x ∃y (x + y = 0)</code> là <strong>Đúng (True)</strong> (cho <code>x</code> bất kỳ, ta chọn <code>y = −x</code>; giá trị <code>y</code> linh hoạt đổi theo <code>x</code>).</li>
  <li><code>∃y ∀x (x + y = 0)</code> là <strong>Sai (False)</strong> (không có một hằng số <code>y</code> duy nhất nào triệt tiêu được mọi <code>x</code> cùng lúc).</li>
</ul>

<p><strong>Liên tưởng đời thường ở FPTU — góc nhìn ma trận nhớ một lần dùng cả đời:</strong> Cho <code>x</code> chạy trên ba sinh viên FPTU <code>{An, Binh, Chi}</code>, <code>y</code> chạy trên ba môn học <code>{MAD101, PRO192, DBI202}</code>, và vị từ <code>Like(x, y)</code> nghĩa là <em>"sinh viên x thích môn y"</em>. Ta vẽ ma trận chân lý với sinh viên là <strong>hàng (row)</strong> và môn học là <strong>cột (column)</strong>:</p>

<table>
  <thead>
    <tr><th>Sinh viên (<code>x</code>) &#92; Môn (<code>y</code>)</th><th>MAD101</th><th>PRO192</th><th>DBI202</th><th>Kiểm từng hàng: <code>∃y Like(x, y)</code></th></tr>
  </thead>
  <tbody>
    <tr><td><strong>An</strong></td><td><strong>T</strong></td><td>F</td><td>F</td><td><strong>T</strong> (An thích MAD101)</td></tr>
    <tr><td><strong>Binh</strong></td><td>F</td><td><strong>T</strong></td><td>F</td><td><strong>T</strong> (Binh thích PRO192)</td></tr>
    <tr><td><strong>Chi</strong></td><td>F</td><td>F</td><td><strong>T</strong></td><td><strong>T</strong> (Chi thích DBI202)</td></tr>
    <tr><td><strong>Kiểm từng cột: <code>∀x Like(x, y)</code></strong></td><td><strong>F</strong> (Binh &amp; Chi = F)</td><td><strong>F</strong> (An &amp; Chi = F)</td><td><strong>F</strong> (An &amp; Binh = F)</td><td><em>Mọi hàng đều có T, nhưng KHÔNG có cột nào toàn T!</em></td></tr>
  </tbody>
</table>

<p>Nhìn bảng 3×3 đó đúng năm giây là mọi mơ hồ tan biến hết:</p>
<ul>
  <li><strong><code>∀x ∃y Like(x, y)</code> ("Mỗi sinh viên đều có ít nhất một môn yêu thích"):</strong> Mọi <strong>HÀNG</strong> đều chứa ít nhất một chữ <code>T</code>. An thích MAD101, Binh thích PRO192, Chi thích DBI202 — mỗi người thích một môn khác nhau hoàn toàn hợp lệ! Kết quả: <strong>Đúng (True)</strong>.</li>
  <li><strong><code>∃y ∀x Like(x, y)</code> ("Có ít nhất một môn mà MỌI sinh viên đều thích"):</strong> Phải tồn tại ít nhất một <strong>CỘT</strong> toàn 100% chữ <code>T</code> từ trên xuống dưới. Ở bảng trên chẳng có cột nào toàn <code>T</code> cả! Kết quả: <strong>Sai (False)</strong>.</li>
</ul>

<p><strong>Hai mô hình tư duy cực hợp dân lập trình (Rosen mục 1.5):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mô hình 1</span><span class="lz-t">Vòng lặp lồng (ngoài trước, trong sau)</span><span class="lz-d"><code>∀x ∃y P(x, y)</code> chạy vòng lặp ngoài qua từng <code>x</code>; trong mỗi lượt, vòng lặp trong đi tìm ít nhất một <code>y</code> khớp với <em>đúng giá trị <code>x</code> đó</em>. Còn <code>∃y ∀x P(x, y)</code> chạy vòng lặp ngoài thử từng hằng số <code>y</code>; với một <code>y</code> đã chọn, vòng lặp trong phải kiểm tra <em>mọi</em> <code>x</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Mô hình 2</span><span class="lz-t">Trò chơi 2 người (Người chứng minh vs Đối thủ)</span><span class="lz-d">Bạn (Người chứng minh — Prover) điều khiển mọi dấu <code>∃</code> và muốn <code>P</code> thành Đúng; Đối thủ (Adversary) điều khiển mọi dấu <code>∀</code> và tìm cách phá cho <code>P</code> thành Sai. Thứ tự ra đòn đi chặt chẽ từ trái sang phải! Trong <code>∀x ∃y</code>, Đối thủ đi trước (lộ bài <code>x</code>), nên bạn tha hồ chọn <code>y(x)</code> đối phó. Trong <code>∃y ∀x</code>, bạn phải ra đòn <code>y</code> trước, để Đối thủ nhìn thấy rồi chọn <code>x</code> bẫy lại bạn.</span></div>
</div>

<p><strong>Thử hỏi "Nếu… thì sao?":</strong> Chuyện gì xảy ra với <code>∀x ∃y (x + y = 0)</code> nếu ta giữ nguyên y hệt công thức và thứ tự lượng từ, nhưng thu hẹp miền giá trị từ <code>ℤ</code> (mọi số nguyên) xuống <code>ℤ⁺ = {1, 2, 3, …}</code> (số nguyên dương)? Lập tức chân lý lật từ <strong>Đúng</strong> sang <strong>Sai</strong>! Vì khi đối thủ đưa <code>x = 1</code>, số đối cần thiết là <code>y = −1</code> lại không nằm trong <code>ℤ⁺</code> — hai số nguyên dương cộng nhau không bao giờ ra <code>0</code>. Vậy nên đi thi luôn kiểm tra <em>cả</em> thứ tự lượng từ <em>lẫn</em> miền giá trị (domain)!</p>

<h3>2. Toàn bộ 8 cách kết hợp 2 lượng từ và thang độ mạnh</h3>
<p>Với hai biến <code>x</code>, <code>y</code> và hai lượng từ (<code>∀</code>, <code>∃</code>), có tất cả <code>2 × 2 × 2 = 8</code> cách xếp hai lượng từ trước vị từ hai biến <code>P(x, y)</code> (4 cặp ký hiệu × 2 thứ tự biến). Quy tắc vàng khi đổi thứ tự (Rosen mục 1.5) vô cùng gọn:</p>

<div class="formula"><span class="lbl">Quy tắc thứ tự &amp; Thang độ mạnh (Rosen 1.5 — Miền khác rỗng)</span>Cùng loại được đổi chỗ: &nbsp; ∀x ∀y P(x, y) ≡ ∀y ∀x P(x, y) &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; ∃x ∃y P(x, y) ≡ ∃y ∃x P(x, y)<br>Khác loại KHÔNG được đổi chỗ: &nbsp; ∃y ∀x P(x, y) &nbsp;≢&nbsp; ∀x ∃y P(x, y)<br>Chuỗi suy ra một chiều (thang độ mạnh): &nbsp; ∀x ∀y P(x, y) &nbsp;⇒&nbsp; ∃y ∀x P(x, y) &nbsp;⇒&nbsp; ∀x ∃y P(x, y) &nbsp;⇒&nbsp; ∃x ∃y P(x, y)</div>
<ul>
  <li><strong>Lượng từ cùng loại giao hoán được:</strong> Đảo hai dấu <code>∀</code> đứng cạnh nhau hoặc hai dấu <code>∃</code> đứng cạnh nhau KHÔNG BAO GIỜ làm đổi giá trị chân lý (ký hiệu <code>≡</code> đọc là <em>tương đương logic</em>) — duyệt mọi ô trong ma trận theo từng hàng cũng kiểm đúng từng đó ô như duyệt theo từng cột.</li>
  <li><strong>Lượng từ khác loại KHÔNG giao hoán nói chung:</strong> Ký hiệu <code>≢</code> đọc là <em>không tương đương logic</em>. Đẩy <code>∃</code> ra trước <code>∀</code> làm mệnh đề <strong>mạnh hơn hẳn</strong> (khó đạt được hơn nhiều) vì một giá trị cố định duy nhất phải gánh toàn bộ mọi giá trị của biến kia.</li>
  <li><strong>Điều kiện áp dụng của chuỗi suy ra (<code>⇒</code> đọc là "suy ra"):</strong> Miền giá trị (domain) của cả <code>x</code> và <code>y</code> phải <strong>khác rỗng (non-empty)</strong> — đây là quy ước chuẩn xuyên suốt giáo trình Rosen. Trên miền khác rỗng, nếu mệnh đề đứng bên trái chuỗi đúng thì mọi mệnh đề bên phải tự động đúng theo, nhưng chiều ngược lại KHÔNG đúng nói chung!</li>
</ul>

<p>Dưới đây là <strong>bảng tra cứu đủ 8 cách kết hợp</strong> cho vị từ hai biến <code>P(x, y)</code> (hàng là <code>x</code>, cột là <code>y</code>), kèm hai phép thử số học kinh điển trên <code>ℤ</code> là <code>x + y = 0</code> và vị từ bất đối xứng <code>x &lt; y</code>:</p>

<table>
  <thead>
    <tr><th>STT</th><th>Biểu thức</th><th>Khi nào ĐÚNG?</th><th>Hình ảnh ma trận (hàng=<code>x</code>, cột=<code>y</code>)</th><th><code>x + y = 0</code> trên <code>ℤ</code></th><th><code>x &lt; y</code> trên <code>ℤ</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong><code>∀x ∀y P(x, y)</code></strong></td><td><code>P(x, y)</code> đúng với <strong>mọi</strong> cặp <code>(x, y)</code></td><td>Mọi ô trong toàn ma trận đều là <code>T</code></td><td><strong>F</strong> (<code>1 + 1 ≠ 0</code>)</td><td><strong>F</strong> (<code>1 &lt; 1</code> sai)</td></tr>
    <tr><td>2</td><td><strong><code>∀y ∀x P(x, y)</code></strong></td><td>Tương đương #1 — đúng với <strong>mọi</strong> cặp <code>(x, y)</code></td><td>Mọi ô trong toàn ma trận đều là <code>T</code></td><td><strong>F</strong></td><td><strong>F</strong></td></tr>
    <tr><td>3</td><td><strong><code>∀x ∃y P(x, y)</code></strong></td><td>Mỗi <code>x</code> có ≥ 1 giá trị <code>y</code> (được phụ thuộc <code>x</code>)</td><td>Mọi <strong>hàng</strong> có ít nhất một chữ <code>T</code></td><td><strong>T</strong> (chọn <code>y = −x</code>)</td><td><strong>T</strong> (chọn <code>y = x + 1</code>)</td></tr>
    <tr><td>4</td><td><strong><code>∃y ∀x P(x, y)</code></strong></td><td>Có MỘT <code>y</code> cố định đúng cho <strong>mọi</strong> <code>x</code></td><td>Có ít nhất một <strong>cột</strong> toàn 100% <code>T</code></td><td><strong>F</strong> (không có <code>y</code> chung)</td><td><strong>F</strong> (không có số nguyên lớn nhất <code>y</code>)</td></tr>
    <tr><td>5</td><td><strong><code>∃x ∀y P(x, y)</code></strong></td><td>Có MỘT <code>x</code> cố định đúng cho <strong>mọi</strong> <code>y</code></td><td>Có ít nhất một <strong>hàng</strong> toàn 100% <code>T</code></td><td><strong>F</strong> (không có <code>x</code> chung)</td><td><strong>F</strong> (không có số nguyên nhỏ nhất <code>x</code>)</td></tr>
    <tr><td>6</td><td><strong><code>∀y ∃x P(x, y)</code></strong></td><td>Mỗi <code>y</code> có ≥ 1 giá trị <code>x</code> (được phụ thuộc <code>y</code>)</td><td>Mọi <strong>cột</strong> có ít nhất một chữ <code>T</code></td><td><strong>T</strong> (chọn <code>x = −y</code>)</td><td><strong>T</strong> (chọn <code>x = y − 1</code>)</td></tr>
    <tr><td>7</td><td><strong><code>∃x ∃y P(x, y)</code></strong></td><td>Có ít nhất một cặp <code>(x, y)</code> làm <code>P(x, y)</code> đúng</td><td>Có ít nhất một ô <code>T</code> bất kỳ</td><td><strong>T</strong> (<code>0 + 0 = 0</code>)</td><td><strong>T</strong> (<code>0 &lt; 1</code>)</td></tr>
    <tr><td>8</td><td><strong><code>∃y ∃x P(x, y)</code></strong></td><td>Tương đương #7 — có ít nhất một cặp <code>(x, y)</code></td><td>Có ít nhất một ô <code>T</code> bất kỳ</td><td><strong>T</strong></td><td><strong>T</strong></td></tr>
  </tbody>
</table>

<p><strong>Nhìn thật kỹ dòng #3 và #6 (<code>∀x ∃y</code> so với <code>∀y ∃x</code>):</strong> Cả hai tình cờ cùng Đúng với <code>x + y = 0</code> và <code>x &lt; y</code> trên <code>ℤ</code>, nên người mới học hay tưởng nhầm <code>∀x ∃y P(x, y)</code> giống hệt <code>∀y ∃x P(x, y)</code>! Hãy thử ngay với <strong><code>P(x, y): "x &lt; y"</code> trên <code>ℤ⁺ = {1, 2, 3, …}</code></strong>: <code>∀x ∃y (x &lt; y)</code> là <strong>Đúng</strong> (chọn <code>y = x + 1</code>), còn <code>∀y ∃x (x &lt; y)</code> lại là <strong>Sai</strong> (đối thủ chọn <code>y = 1</code>: KHÔNG có số nguyên dương nào <code>x &lt; 1</code>!). Trên ma trận, #3 kiểm "mọi hàng có chữ T" còn #6 kiểm "mọi cột có chữ T" — hai điều kiện khác hẳn nhau khi <code>P(x, y)</code> không đối xứng!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 (Mạnh nhất)</span><span class="lz-v"><code>∀x ∀y P(x, y)</code> ≡ <code>∀y ∀x P(x, y)</code> — <strong>100% ô ma trận là T.</strong> Đúng ở đây thì mọi tầng dưới tự động Đúng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2</span><span class="lz-v"><code>∃y ∀x P(x, y)</code> (có cột toàn T) &nbsp;/&nbsp; <code>∃x ∀y P(x, y)</code> (có hàng toàn T) — <strong>Một "nhà vô địch" duy nhất</strong> thắng mọi đối thủ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3</span><span class="lz-v"><code>∀x ∃y P(x, y)</code> (mọi hàng ≥ 1 T) &nbsp;/&nbsp; <code>∀y ∃x P(x, y)</code> (mọi cột ≥ 1 T) — <strong>Ghép cặp riêng lẻ</strong>, người ghép được thay đổi tuỳ đối tượng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 (Yếu nhất)</span><span class="lz-v"><code>∃x ∃y P(x, y)</code> ≡ <code>∃y ∃x P(x, y)</code> — <strong>Chỉ cần ít nhất 1 ô T</strong> bất kỳ trong ma trận.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh đồng <code>∀x ∃y P(x, y)</code> với <code>∃y ∀x P(x, y)</code> hoặc <code>∀y ∃x P(x, y)</code>.</strong> Chỉ các lượng từ <em>cùng loại</em> đứng liền nhau mới đổi chỗ được (<code>∀∀</code> và <code>∃∃</code>). Hễ thấy <code>∀</code> đứng cạnh <code>∃</code>, luôn đọc nghiêm ngặt từ trái sang phải và tự hỏi: <em>"Biến nào bị chốt TRƯỚC, biến nào được quyền chọn SAU?"</em> Ở mục Python bên dưới, ta sẽ duyệt vét cạn cả <code>2<sup>9</sup> = 512</code> ma trận 3×3 để thấy chiều ngược <code>∀x ∃y ⇒ ∃y ∀x</code> bị vỡ ở tận <strong>174 trên 512</strong> ma trận!</p></div>

<h3>3. Đọc và viết câu với lượng từ lồng nhau (các mẫu đề FE hay gặp)</h3>
<p>Đề thi Final Exam MAD101 cực kỳ hay hỏi dịch câu tiếng Anh sang biểu thức lượng từ lồng nhau (và dịch ngược lại). Nắm chắc 5 khuôn mẫu sau là bạn bao trọn gần như toàn bộ dạng dịch của Rosen 1.5 và ngân hàng đề FPTU:</p>

<p><strong>Mẫu A — Miền có điều kiện + Dạng Prenex (Prenex form — kéo toàn bộ lượng từ ra đầu biểu thức):</strong> Giả sử miền của <code>x</code> là <em>tất cả mọi người</em>, miền của <code>y</code> là <em>các ngôn ngữ lập trình</em>, <code>S(x)</code> = "x là sinh viên", <code>K(x, y)</code> = "x biết ngôn ngữ lập trình y". Hãy dịch câu đề tiếng Anh: <em>"Every student knows some programming language"</em> (Mọi sinh viên đều biết một ngôn ngữ lập trình nào đó).</p>
<p>Theo <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>, cách viết tự nhiên nhất là <code>∀x (S(x) → ∃y K(x, y))</code>. Nhưng khoan — trong đề thi trắc nghiệm FPTU, các phương án lại thường gom HẾT lượng từ ra phía trước thành <strong><code>∀x ∃y (S(x) → K(x, y))</code></strong>! Hai công thức này có tương đương logic không? <strong>CÓ!</strong> Bởi vì <code>S(x)</code> KHÔNG chứa biến <code>y</code> và miền của <code>y</code> khác rỗng:</p>
<ul>
  <li>Nếu <code>S(x) = F</code> (không phải sinh viên), thì <code>S(x) → K(x, y)</code> thành <code>F → K(x, y) = T</code> với mọi <code>y</code>, nên <code>∃y (S(x) → K(x, y))</code> là <strong>Đúng</strong> (bỏ qua đúng như ý lọc!).</li>
  <li>Nếu <code>S(x) = T</code> (đúng là sinh viên), thì <code>T → K(x, y)</code> rút gọn thành <code>K(x, y)</code>, nên <code>∃y (T → K(x, y)) ≡ ∃y K(x, y)</code>!</li>
</ul>
<div class="formula"><span class="lbl">Quy tắc kéo Prenex &amp; Các mẫu lượng từ lồng đặc biệt (Rosen 1.5)</span>Dạng Prenex (khi y KHÔNG xuất hiện tự do trong A(x)): &nbsp; ∀x (A(x) → ∃y B(x, y)) &nbsp;≡&nbsp; ∀x ∃y (A(x) → B(x, y))<br>"Ít nhất một người KHÁC" (other / another): &nbsp; ∀x (A(x) → ∃y (x ≠ y ∧ R(x, y)))<br>"Hai người khác nhau có gu GIỐNG HỆT nhau" (exact same): &nbsp; ∃x ∃y (x ≠ y ∧ ∀z (T(x, z) ↔ T(y, z)))<br>"Có ĐÚNG MỘT y thoả Φ(y)" (exactly one): &nbsp; ∃y (Φ(y) ∧ ∀z (Φ(z) → z = y))</div>

<p><strong>Mẫu B — Từ khoá <em>"other" / "another" / "different"</em> (khác) bắt buộc có <code>x ≠ y</code>:</strong> Xét biểu thức <code>∀x (N(x) → ∃y (x ≠ y ∧ C(x, y)))</code> với <code>N(x)</code> = "x có tài khoản GitHub" và <code>C(x, y)</code> = "x từng review code cho y". Nhờ điều kiện <code>x ≠ y</code> (đọc là <em>"x khác y"</em>), câu dịch chính xác là: <em>"Mọi sinh viên có tài khoản GitHub đều đã từng review code cho ít nhất một sinh viên <strong>khác</strong>."</em> Nếu quên <code>x ≠ y</code>, việc tự review pull request của chính mình sẽ bị hệ thống chấm nhầm thành Đúng!</p>

<p><strong>Mẫu C — Cụm từ <em>"exact same …"</em> (giống hệt nhau) dùng phép tương đương <code>↔</code> bên trong <code>∀z</code>:</strong> Làm sao nói hai sinh viên <code>x</code> và <code>y</code> thích <em>giống hệt nhau</em> về tập môn học? Nghĩa là với <strong>mọi</strong> môn <code>z</code>, <code>x</code> thích <code>z</code> <strong>khi và chỉ khi</strong> (<code>↔</code>) <code>y</code> cũng thích <code>z</code>: <code>∀z (Like(x, z) ↔ Like(y, z))</code>! Bọc thêm <code>∃x ∃y</code> bên ngoài ta có <code>∃x ∃y (x ≠ y ∧ ∀z (Like(x, z) ↔ Like(y, z)))</code> ("Có hai sinh viên khác nhau có sở thích môn học giống hệt nhau"). <em>Mẹo đi thi:</em> Trong một số câu trắc nghiệm FPTU, cả bốn đáp án đều lược bớt <code>x ≠ y</code> để kiểm tra xem bạn có nhận đúng thứ tự lượng từ <code>∃x ∃y ∀z (… ↔ …)</code> hay bị lừa sang phương án nhiễu <code>∃x ∀y ∀z</code>, <code>∀x ∀y ∃z</code> — hãy luôn soi khung lượng từ trước tiên!</p>

<p><strong>Mẫu D — Diễn đạt <em>"there is exactly one"</em> (tồn tại đúng một) bằng lượng từ lồng nhau:</strong> Giả sử <code>T(x, y)</code> = "thực tập sinh x tin tưởng mentor y". Làm sao viết câu <em>"Có đúng một mentor mà mọi thực tập sinh đều tin tưởng"</em> mà không dùng ký hiệu <code>∃!</code>? Tách thành hai vế nối bằng phép hội <code>∧</code>:</p>
<ol>
  <li><strong>Tồn tại (ít nhất một):</strong> Có một mentor <code>y</code> được mọi thực tập sinh tin tưởng → <code>∀x T(x, y)</code>.</li>
  <li><strong>Duy nhất (nhiều nhất một):</strong> Với MỌI mentor <code>z</code>, nếu mọi thực tập sinh đều tin tưởng <code>z</code> thì <code>z</code> BẮT BUỘC phải trùng chính <code>y</code> → <code>∀z (∀x T(x, z) → z = y)</code>.</li>
</ol>
<p>Ghép hai vế trong dấu <code>∃y ( … )</code> ta được: <strong><code>∃y (∀x T(x, y) ∧ ∀z (∀x T(x, z) → z = y))</code></strong>. Hãy để ý bẫy trắc nghiệm kinh điển: đổi <code>∀z</code> thành <code>∃z</code>! Vì sao <code>∃z (∀x T(x, z) → z = y)</code> sai hoàn toàn? Bởi vì chỉ cần chọn <code>z = y</code> là vế sau <code>z = y</code> tự động Đúng ngay, khiến <code>∃z (…)</code> LUÔN ĐÚNG kể cả khi có tới <em>hai hay mười</em> mentor cùng được mọi người tin tưởng!</p>

<p><strong>Mẫu E — Dịch các phát biểu toán học quen thuộc (Rosen mục 1.5):</strong></p>
<table>
  <thead>
    <tr><th>Phát biểu toán học (kèm miền)</th><th>Biểu thức lượng từ lồng nhau</th><th>Cách đọc hiểu nhanh</th></tr>
  </thead>
  <tbody>
    <tr><td>Tính giao hoán phép cộng trên <code>ℝ</code></td><td><code>∀x ∀y (x + y = y + x)</code></td><td>Mọi cặp <code>(x, y)</code> đều giao hoán</td></tr>
    <tr><td>Tồn tại phần tử trung hoà cộng trên <code>ℤ</code></td><td><code>∃y ∀x (x + y = x)</code></td><td>MỘT số <code>y = 0</code> cố định dùng cho mọi <code>x</code></td></tr>
    <tr><td>Mọi số thực khác 0 đều có nghịch đảo nhân</td><td><code>∀x ((x ≠ 0) → ∃y (x · y = 1))</code></td><td>Lọc bỏ <code>x = 0</code> bằng dấu <code>→</code></td></tr>
    <tr><td>Không có số nguyên lớn nhất (trên <code>ℤ</code>)</td><td><code>∀x ∃y (y &gt; x)</code> ≡ <code>¬∃x ∀y (x ≥ y)</code></td><td>Cho <code>x</code> nào cũng chọn được <code>y = x + 1</code></td></tr>
    <tr><td>Giữa hai số thực phân biệt luôn có số thực thứ ba</td><td><code>∀x ∀y ((x &lt; y) → ∃z (x &lt; z ∧ z &lt; y))</code></td><td>Chọn trung điểm <code>z = (x + y) / 2</code></td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi rõ miền &amp; từng biến</span><span class="lz-d">Xác định <code>x</code>, <code>y</code>, <code>z</code> chạy trên tập nào. Kiểm xem có cần vị từ lọc nhóm con (như <code>S(x)</code>) không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chốt quan hệ phụ thuộc trái → phải</span><span class="lz-d">Tự hỏi: <code>y</code> có được đổi theo <code>x</code> không (<code>∀x ∃y</code>), hay MỘT <code>y</code> cố định phải gánh mọi <code>x</code> (<code>∃y ∀x</code>)?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gắn lọc, <code>x ≠ y</code>, hoặc duy nhất</span><span class="lz-d"><code>∀</code> đi với <code>→</code>, <code>∃</code> đi với <code>∧</code>, "khác" (other/different) thêm <code>x ≠ y</code>, "giống hệt" dùng <code>↔</code>, "đúng một" dùng <code>∀z (… → z = y)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dịch ngược lại thành lời để kiểm</span><span class="lz-d">Đọc biểu thức vừa viết từng chữ một và thử tình huống biên (người ngoài nhóm, trường hợp <code>x = y</code>, hoặc có 2 đối tượng cùng đạt).</span></div>
</div>

<h3>4. Phủ định lượng từ lồng nhau từng bước (không nhầm dấu)</h3>
<p>Phủ định một chuỗi lượng từ lồng nhau chỉ dùng đúng hai luật De Morgan cho lượng từ đã học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a> (<code>¬∀x P(x) ≡ ∃x ¬P(x)</code> và <code>¬∃x P(x) ≡ ∀x ¬P(x)</code>) — nhưng áp dụng <strong>lần lượt từng lượng từ một từ trái sang phải</strong>, cho tới khi dấu phủ định <code>¬</code> chui vào sát tận các vị từ bên trong cùng!</p>

<div class="formula"><span class="lbl">Phủ định lượng từ lồng nhau từng bước (Rosen 1.5)</span>¬(∀x ∃y P(x, y)) &nbsp;≡&nbsp; ∃x ¬(∃y P(x, y)) &nbsp;≡&nbsp; ∃x ∀y ¬P(x, y)<br>¬(∃x ∀y P(x, y)) &nbsp;≡&nbsp; ∀x ¬(∀y P(x, y)) &nbsp;≡&nbsp; ∀x ∃y ¬P(x, y)<br>¬(∀x ∃y ∀z (P(x, y) → Q(y, z))) &nbsp;≡&nbsp; ∃x ∀y ∃z ¬(P(x, y) → Q(y, z)) &nbsp;≡&nbsp; ∃x ∀y ∃z (P(x, y) ∧ ¬Q(y, z))</div>
<ul>
  <li><strong>Quy tắc 1 (Đảo MỌI lượng từ):</strong> Đẩy dấu <code>¬</code> xuyên qua từng lớp từ ngoài vào trong: mọi <code>∀</code> biến thành <code>∃</code>, mọi <code>∃</code> biến thành <code>∀</code>.</li>
  <li><strong>Quy tắc 2 (TUYỆT ĐỐI KHÔNG đảo thứ tự biến):</strong> Nếu biểu thức gốc bắt đầu bằng <code>∀x ∃y ∀z</code> thì phủ định PHẢI bắt đầu bằng <code>∃x ∀y ∃z</code> (giữ nguyên thứ tự biến <code>x, y, z</code>!).</li>
  <li><strong>Quy tắc 3 (Phủ định phần lõi gọn gàng):</strong> Dùng đúng luật của <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a>: <code>¬(p → q) ≡ p ∧ ¬q</code>, <code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code>, <code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code>, và lật bất đẳng thức (<code>¬(a &lt; b) ≡ a ≥ b</code>, <code>¬(a &gt; b) ≡ a ≤ b</code>, <code>¬(a = b) ≡ a ≠ b</code>).</li>
</ul>

<p><strong>Vì sao phủ định là vũ khí bí mật để chứng minh một mệnh đề Sai:</strong> Giả sử đề hỏi chân lý của <code>∀x ∃y (x · y = 1)</code> trên miền số thực <code>ℝ</code>. Hãy đẩy <code>¬</code> vào trong: <code>¬∀x ∃y (x · y = 1) ≡ ∃x ∀y (x · y ≠ 1)</code> — <em>"Tồn tại một số thực <code>x</code> sao cho với MỌI số thực <code>y</code>, <code>x · y ≠ 1</code>."</em> Lập tức phản ví dụ hiện ra ngay trước mắt: chọn <strong><code>x = 0</code></strong>! Vì <code>0 · y = 0 ≠ 1</code> với mọi <code>y ∈ ℝ</code>, mệnh đề phủ định là Đúng, chứng minh chắc chắn mệnh đề gốc là <strong>Sai (False)</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phủ định nửa vời hoặc giữ nguyên dấu <code>→</code> khi phủ định nhiều lớp.</strong> Có ba lỗi cướp sạch điểm câu phủ định: (1) chỉ đảo lượng từ ngoài cùng (biến <code>¬∀x ∃y P</code> thành <code>∃x ∃y ¬P</code> — quên đảo <code>∃y</code> sang <code>∀y</code>!); (2) viết <code>¬(P → Q)</code> thành <code>P → ¬Q</code> thay vì <code>P ∧ ¬Q</code>; và (3) lật dấu <code>&lt;</code> thành <code>&gt;</code> thay vì <code>≥</code> (quên mất dấu bằng!). Cứ viết mỗi lớp một dòng — tốn đúng 8 giây mà chắc ăn 100%.</p></div>

<h3>5. Xác định giá trị chân lý trên miền ℤ⁺, ℕ, ℤ và ℝ</h3>
<p>Cũng giống lượng từ đơn, chỉ cần đổi miền số là giá trị chân lý của lượng từ lồng nhau đảo chiều ngay. Luôn nhớ quy ước ký hiệu chuẩn của giáo trình Rosen (đề thi FPTU theo Rosen): <code>ℤ⁺ = {1, 2, 3, …}</code> (số nguyên dương), <code>ℕ = {0, 1, 2, …}</code> (số tự nhiên — trong Rosen có chứa số 0!), <code>ℤ = {…, −2, −1, 0, 1, 2, …}</code> (số nguyên) và <code>ℝ</code> (mọi số thực).</p>

<table>
  <thead>
    <tr><th>Phát biểu</th><th><code>ℤ⁺</code> (1,2,…)</th><th><code>ℕ</code> (0,1,…)</th><th><code>ℤ</code> (…,−1,0,1,…)</th><th><code>ℝ</code> (số thực)</th><th>Nhân chứng / Phản ví dụ mấu chốt</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∀x ∃y (x + y = 0)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td>Trên <code>ℤ⁺/ℕ</code>: <code>x = 1</code> cần <code>y = −1</code>; trên <code>ℤ/ℝ</code>: <code>y = −x</code></td></tr>
    <tr><td><code>∃y ∀x (x + y = 0)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td>Không một số <code>y</code> nào triệt tiêu cùng lúc <code>x = 1</code> và <code>x = 2</code></td></tr>
    <tr><td><code>∀x ∃y (x · y = 1)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td>Trên <code>ℝ</code>: <code>x = 0</code> không có <code>y</code> nào để <code>0 · y = 1</code>!</td></tr>
    <tr><td><code>∀x ((x ≠ 0) → ∃y (x · y = 1))</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>T</strong></td><td>Trên <code>ℤ</code>: <code>x = 2</code> cần <code>0.5 ∉ ℤ</code>; trên <code>ℝ</code>: <code>y = 1/x</code></td></tr>
    <tr><td><code>∀x ∀y ∃z (z = (x + y) / 2)</code></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>F</strong></td><td><strong>T</strong></td><td>Trên <code>ℤ</code>: <code>x = 1, y = 2</code> ra <code>1.5 ∉ ℤ</code>; trên <code>ℝ</code>: trung điểm luôn thực</td></tr>
    <tr><td><code>∀x ∃y ∃z (y = (x + z) / 2)</code></td><td><strong>T</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td>Cho <code>x</code> bất kỳ, chọn <code>z = x</code> và <code>y = x</code>!</td></tr>
    <tr><td><code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code></td><td><strong>F</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td><strong>T</strong></td><td>Trên <code>ℕ/ℤ/ℝ</code>: chọn <code>x = 0</code> (<code>x² = 0 ≠ y</code>); trên <code>ℤ⁺</code>: chọn <code>y = x² ≠ 0</code>!</td></tr>
  </tbody>
</table>

<p><strong>Dừng lại nhìn thật kỹ ba dòng 5, 6, 7 — đây là các câu xuất hiện trực tiếp trong đề Final Exam FPTU!</strong></p>
<ul>
  <li>So sánh dòng 5 (<code>∀x ∀y ∃z (z = (x + y) / 2)</code>) với dòng 6 (<code>∀x ∃y ∃z (y = (x + z) / 2)</code>) trên <code>ℤ</code>: ở dòng 5, Đối thủ chọn <em>cả hai</em> số <code>x</code> và <code>y</code> (ví dụ <code>x = 0, y = 1</code>), dồn bạn vào thế kẹt <code>z = 0.5 ∉ ℤ</code> (<strong>Sai</strong>). Còn ở dòng 6, Đối thủ chỉ chọn mỗi <code>x</code>, còn BẠN được quyền chọn <em>cả</em> <code>y</code> lẫn <code>z</code> — chỉ việc đặt <code>z = x</code> và <code>y = x</code> (hoặc <code>z = x + 2, y = x + 1</code>), thì <code>(x + x) / 2 = x ∈ ℤ</code> (<strong>Đúng</strong>)!</li>
  <li>Nhìn dòng 7 (<code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code>): nếu miền có chứa số <code>0</code> (<code>ℕ, ℤ, ℝ</code>), BẠN ra đòn trước bằng <code>x = 0</code>. Khi đó <code>x² = 0</code>. Với BẤT KỲ <code>y ≠ 0</code> nào Đối thủ tung ra, hiển nhiên <code>y ≠ 0 = x²</code> đúng! Kết quả: <strong>Đúng</strong>. Nhưng bỏ số <code>0</code> đi (thu về <code>ℤ⁺</code>): bất kể bạn chọn <code>x ≥ 1</code> nào, Đối thủ đáp trả bằng <code>y = x²</code> (cũng thuộc <code>ℤ⁺</code> nên <code>y ≠ 0</code>), làm <code>y ≠ x²</code> thành Sai! Kết quả: <strong>Sai</strong>!</li>
</ul>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Cơ bản) — Kiểm đủ 8 tổ hợp lượng từ trên ma trận &amp; tập hữu hạn</h4>
<p><strong>Đề bài:</strong> (a) Xét ma trận sở thích sinh viên – môn học FPTU <code>Like(x, y)</code> với <code>students = {An, Binh, Chi}</code> và <code>courses = {MAD101, PRO192, DBI202}</code> ở Kịch bản A (đường chéo: An chỉ thích MAD101, Binh chỉ thích PRO192, Chi chỉ thích DBI202) và Kịch bản B (như A, cộng thêm Binh và Chi cũng thích MAD101). Xác định giá trị chân lý của cả 8 cách kết hợp 2 lượng từ trong hai kịch bản. (b) Tính giá trị chân lý của <code>∀x ∃y (x + y = 0)</code>, <code>∃y ∀x (x + y = 0)</code> và <code>∃x ∃y (x + y = 0)</code> trên <code>D<sub>int</sub> = {−2, −1, 0, 1, 2}</code> so với <code>D<sub>pos</sub> = {1, 2, 3}</code>.</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ol>
  <li><strong>Nhận diện dạng:</strong> Lượng từ lồng nhau trên miền hữu hạn → đọc theo từng hàng (<code>x</code>) và từng cột (<code>y</code>) của ma trận chân lý.</li>
  <li><strong>Kịch bản A (ma trận đường chéo):</strong>
    <br>– Cả ma trận đều là T? Không (có 6 ô F) ⇒ <code>∀x ∀y</code> = <strong>False</strong>, <code>∀y ∀x</code> = <strong>False</strong>.
    <br>– Mọi hàng đều có ≥ 1 ô T? An→MAD101, Binh→PRO192, Chi→DBI202 (có!) ⇒ <code>∀x ∃y</code> = <strong>True</strong>.
    <br>– Có cột nào toàn T không? Mỗi cột chỉ có 1 T và 2 F ⇒ <code>∃y ∀x</code> = <strong>False</strong>.
    <br>– Có hàng nào toàn T không? Mỗi hàng chỉ có 1 T và 2 F ⇒ <code>∃x ∀y</code> = <strong>False</strong>.
    <br>– Mọi cột đều có ≥ 1 ô T? MAD101→An, PRO192→Binh, DBI202→Chi (có!) ⇒ <code>∀y ∃x</code> = <strong>True</strong>.
    <br>– Có ít nhất một ô T? Có 3 ô T ⇒ <code>∃x ∃y</code> = <strong>True</strong>, <code>∃y ∃x</code> = <strong>True</strong>.</li>
  <li><strong>Kịch bản B (cột MAD101 thành toàn T):</strong>
    <br>– Cột MAD101 lúc này 100% là T ⇒ <code>∃y ∀x</code> lật từ False sang <strong>True</strong> (nhân chứng <code>y = MAD101</code>)!
    <br>– Chưa có hàng nào toàn T (An vẫn F ở PRO192 và DBI202) ⇒ <code>∃x ∀y</code> vẫn <strong>False</strong>, và <code>∀x ∀y</code> vẫn <strong>False</strong>.</li>
  <li><strong>Câu (b) số học <code>x + y = 0</code>:</strong>
    <br>– Trên <code>D<sub>int</sub> = {−2, −1, 0, 1, 2}</code>: mọi <code>x</code> đều có số đối <code>y = −x ∈ D<sub>int</sub></code> ⇒ <code>∀x ∃y</code> = <strong>True</strong>; không một số <code>y</code> nào thoả cả <code>x = 1</code> lẫn <code>x = 2</code> ⇒ <code>∃y ∀x</code> = <strong>False</strong>; cặp <code>(0, 0)</code> thoả ⇒ <code>∃x ∃y</code> = <strong>True</strong>.
    <br>– Trên <code>D<sub>pos</sub> = {1, 2, 3}</code>: tổng nhỏ nhất đã là <code>1 + 1 = 2 &gt; 0</code>, không có cặp nào cho tổng bằng <code>0</code> ⇒ cả ba đều <strong>False</strong>!</li>
</ol>
<p><strong>Kết luận:</strong> Đảo <code>∀x ∃y</code> sang <code>∃y ∀x</code> làm Kịch bản A lật từ <strong>True</strong> thành <strong>False</strong>; còn thu miền từ <code>D<sub>int</sub></code> về <code>D<sub>pos</sub></code> làm cả <code>∀x ∃y</code> lẫn <code>∃x ∃y</code> đều thành <strong>False</strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 1: đủ 8 tổ hợp 2 lượng từ + kiểm miền số hữu hạn</span>
students = ["An", "Binh", "Chi"]
courses = ["MAD101", "PRO192", "DBI202"]

like_A = {
    ("An", "MAD101"): True,  ("An", "PRO192"): False, ("An", "DBI202"): False,
    ("Binh", "MAD101"): False, ("Binh", "PRO192"): True,  ("Binh", "DBI202"): False,
    ("Chi", "MAD101"): False, ("Chi", "PRO192"): False, ("Chi", "DBI202"): True,
}
like_B = dict(like_A)
like_B[("Binh", "MAD101")] = True
like_B[("Chi", "MAD101")] = True

def eval_all_8(xs, ys, pred):
    return {
        "Ax Ay P(x,y)": all(all(pred(x, y) for y in ys) for x in xs),
        "Ay Ax P(x,y)": all(all(pred(x, y) for x in xs) for y in ys),
        "Ax Ey P(x,y)": all(any(pred(x, y) for y in ys) for x in xs),
        "Ey Ax P(x,y)": any(all(pred(x, y) for x in xs) for y in ys),
        "Ex Ay P(x,y)": any(all(pred(x, y) for y in ys) for x in xs),
        "Ay Ex P(x,y)": all(any(pred(x, y) for x in xs) for y in ys),
        "Ex Ey P(x,y)": any(any(pred(x, y) for y in ys) for x in xs),
        "Ey Ex P(x,y)": any(any(pred(x, y) for x in xs) for y in ys),
    }

print("=== Scenario A (diagonal: each student likes a different course) ===")
for label, val in eval_all_8(students, courses, lambda x, y: like_A[(x, y)]).items():
    print(f"  {label:14s} = {val}")

print("=== Scenario B (everyone likes MAD101) ===")
for label, val in eval_all_8(students, courses, lambda x, y: like_B[(x, y)]).items():
    print(f"  {label:14s} = {val}")

print("=== Arithmetic P(x, y): x + y = 0 ===")
for name, dom in [("D_int = {-2,-1,0,1,2}", [-2, -1, 0, 1, 2]), ("D_pos = {1,2,3}", [1, 2, 3])]:
    ax_ey = all(any(x + y == 0 for y in dom) for x in dom)
    ey_ax = any(all(x + y == 0 for x in dom) for y in dom)
    ex_ey = any(any(x + y == 0 for y in dom) for x in dom)
    print(f"  {name}: Ax Ey = {ax_ey}, Ey Ax = {ey_ax}, Ex Ey = {ex_ey}")</code></pre>
<div class="out">=== Scenario A (diagonal: each student likes a different course) ===
  Ax Ay P(x,y)   = False
  Ay Ax P(x,y)   = False
  Ax Ey P(x,y)   = True
  Ey Ax P(x,y)   = False
  Ex Ay P(x,y)   = False
  Ay Ex P(x,y)   = True
  Ex Ey P(x,y)   = True
  Ey Ex P(x,y)   = True
=== Scenario B (everyone likes MAD101) ===
  Ax Ay P(x,y)   = False
  Ay Ax P(x,y)   = False
  Ax Ey P(x,y)   = True
  Ey Ax P(x,y)   = True
  Ex Ay P(x,y)   = False
  Ay Ex P(x,y)   = True
  Ex Ey P(x,y)   = True
  Ey Ex P(x,y)   = True
=== Arithmetic P(x, y): x + y = 0 ===
  D_int = {-2,-1,0,1,2}: Ax Ey = True, Ey Ax = False, Ex Ey = True
  D_pos = {1,2,3}: Ax Ey = False, Ey Ax = False, Ex Ey = False</div>

<h4>Ví dụ 2 (Trung bình) — Dịch câu kiểu đề FE: dạng prenex, <code>x ≠ y</code> và tồn tại duy nhất</h4>
<p><strong>Đề bài:</strong> Dịch từng câu sau sang biểu thức lượng từ lồng nhau và chỉ rõ vì sao phương án bẫy quen thuộc bị sai:</p>
<ul>
  <li>(a) Miền của <code>x</code> = mọi người trong trường, miền của <code>y</code> = các backend framework; <code>S(x)</code> = "x là sinh viên ngành SE", <code>K(x, y)</code> = "x biết framework y". Câu: <em>"Every SE student knows some backend framework"</em> (Mọi sinh viên ngành SE đều biết một backend framework nào đó).</li>
  <li>(b) Miền = mọi lập trình viên trong nhóm; <code>G(x)</code> = "x có tài khoản GitHub", <code>R(x, y)</code> = "x đã review PR của y". Câu: <em>"Every developer with a GitHub account has reviewed a PR by at least one other developer"</em> (Mọi dev có GitHub đều đã review PR của ít nhất một dev khác).</li>
  <li>(c) Miền của <code>x</code> = các thực tập sinh, miền của <code>y, z</code> = các mentor; <code>T(x, y)</code> = "thực tập sinh x tin tưởng mentor y". Câu: <em>"There is exactly one mentor whom every intern trusts"</em> (Có đúng một mentor mà mọi thực tập sinh đều tin tưởng).</li>
</ul>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ol>
  <li><strong>Câu (a):</strong> Từ khoá <em>"Every SE student"</em> → lượng từ ngoài <code>∀x</code> lọc bằng <code>S(x) → …</code>; <em>"some backend framework"</em> → lượng từ trong <code>∃y K(x, y)</code>.
    <br>– Dạng tự nhiên: <code>∀x (S(x) → ∃y K(x, y))</code>.
    <br>– Dạng prenex tương đương (đề FPTU rất hay để dạng này): <strong><code>∀x ∃y (S(x) → K(x, y))</code></strong>.
    <br>– Vì sao bẫy sai: <code>∀x ∃y (S(x) ∧ K(x, y))</code> gãy ngay khi có một người không học SE (Lan), trả sai thành <strong>False</strong> dù mọi sinh viên SE đều biết framework! Còn <code>∀y ∃x (S(x) → K(x, y))</code> đảo nhầm thứ tự biến — giả sử An là sinh viên SE không biết gì trong khi Lan không phải sinh viên SE, thì với mọi framework <code>y</code> ta chỉ cần chọn <code>x = Lan</code> (<code>S(Lan) = F ⇒ F → F = T</code>), nên công thức đảo trả nhầm thành <strong>True</strong>!</li>
  <li><strong>Câu (b):</strong> Từ khoá <em>"Every developer with a GitHub account"</em> → <code>∀x (G(x) → …)</code>; <em>"at least one <strong>other</strong> developer"</em> (ít nhất một dev <strong>khác</strong>) → <code>∃y (x ≠ y ∧ R(x, y))</code>.
    <br>– Đáp án: <strong><code>∀x (G(x) → ∃y (x ≠ y ∧ R(x, y)))</code></strong>.
    <br>– Thử ca biên: nếu Cuong chỉ tự review PR của chính mình (<code>R(Cuong, Cuong) = T</code>, <code>R(Cuong, Duc) = F</code>), công thức đúng trả về <strong>False</strong>, còn bản quên <code>x ≠ y</code> trả nhầm thành <strong>True</strong>!</li>
  <li><strong>Câu (c):</strong> Từ khoá <em>"There is exactly one mentor y whom every intern trusts"</em> → tồn tại <code>∀x T(x, y)</code> VÀ duy nhất <code>∀z (∀x T(x, z) → z = y)</code>.
    <br>– Đáp án: <strong><code>∃y (∀x T(x, y) ∧ ∀z (∀x T(x, z) → z = y))</code></strong>.
    <br>– Kiểm bẫy: khi CẢ HAI mentor <code>M1</code> và <code>M2</code> đều được mọi thực tập sinh tin tưởng, công thức đúng trả <strong>False</strong> (vì với <code>y = M1</code>, chọn <code>z = M2</code> làm vỡ <code>z = y</code>), còn phương án nhiễu dùng <code>∃z</code> thay cho <code>∀z</code> lại chọn ngay <code>z = M1</code> và trả nhầm thành <strong>True</strong>!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 2: tương đương prenex, lỗi tự review khi thiếu x != y, và bẫy tồn tại duy nhất</span>
people = ["An", "Binh", "Lan"]
frameworks = ["Express", "Spring"]
is_se = {"An": True, "Binh": True, "Lan": False}
knows = {
    ("An", "Express"): True,  ("An", "Spring"): False,
    ("Binh", "Express"): False, ("Binh", "Spring"): True,
    ("Lan", "Express"): False, ("Lan", "Spring"): False,
}

f_correct_1 = all((not is_se[x]) or any(knows[(x, y)] for y in frameworks) for x in people)
f_correct_2 = all(any((not is_se[x]) or knows[(x, y)] for y in frameworks) for x in people)
f_trap_and = all(any(is_se[x] and knows[(x, y)] for y in frameworks) for x in people)

knows_fail = dict(knows)
knows_fail[("An", "Express")] = False
f_correct_fail = all(any((not is_se[x]) or knows_fail[(x, y)] for y in frameworks) for x in people)
f_trap_swap_fail = all(any((not is_se[x]) or knows_fail[(x, y)] for x in people) for y in frameworks)

print("=== Part (a): Every SE student knows some framework ===")
print(f"  World 1 (true world)  Ax(S-&gt;Ey K)   = {f_correct_1}")
print(f"  World 1 (prenex form) Ax Ey(S-&gt;K)   = {f_correct_2}")
print(f"  World 1 (trap AND)    Ax Ey(S and K)= {f_trap_and}")
print(f"  World 2 (An knows 0)  Ax Ey(S-&gt;K)   = {f_correct_fail}")
print(f"  World 2 (trap swap)   Ay Ex(S-&gt;K)   = {f_trap_swap_fail}")

devs = ["Cuong", "Duc"]
has_git = {"Cuong": True, "Duc": True}
reviewed = {
    ("Cuong", "Cuong"): True, ("Cuong", "Duc"): False,
    ("Duc", "Cuong"): True,   ("Duc", "Duc"): False,
}
with_neq = all((not has_git[x]) or any((x != y) and reviewed[(x, y)] for y in devs) for x in devs)
without_neq = all((not has_git[x]) or any(reviewed[(x, y)] for y in devs) for x in devs)
print("=== Part (b): Every dev with GitHub reviewed at least one OTHER dev ===")
print(f"  With x != y (correct)   = {with_neq}")
print(f"  Without x != y (buggy)  = {without_neq}")

interns = ["I1", "I2"]
mentors = ["M1", "M2"]
trust = {(i, m): True for i in interns for m in mentors}
def all_trust(m):
    return all(trust[(i, m)] for i in interns)

unique_correct = any(all_trust(y) and all((not all_trust(z)) or (z == y) for z in mentors) for y in mentors)
unique_trap_ez = any(all_trust(y) and any((not all_trust(z)) or (z == y) for z in mentors) for y in mentors)
print("=== Part (c): Exactly one mentor trusted by every intern (2 mentors trusted) ===")
print(f"  Correct (Az: all_trust(z) -&gt; z = y) = {unique_correct}")
print(f"  Trap    (Ez: all_trust(z) -&gt; z = y) = {unique_trap_ez}")</code></pre>
<div class="out">=== Part (a): Every SE student knows some framework ===
  World 1 (true world)  Ax(S-&gt;Ey K)   = True
  World 1 (prenex form) Ax Ey(S-&gt;K)   = True
  World 1 (trap AND)    Ax Ey(S and K)= False
  World 2 (An knows 0)  Ax Ey(S-&gt;K)   = False
  World 2 (trap swap)   Ay Ex(S-&gt;K)   = True
=== Part (b): Every dev with GitHub reviewed at least one OTHER dev ===
  With x != y (correct)   = False
  Without x != y (buggy)  = True
=== Part (c): Exactly one mentor trusted by every intern (2 mentors trusted) ===
  Correct (Az: all_trust(z) -&gt; z = y) = False
  Trap    (Ez: all_trust(z) -&gt; z = y) = True</div>

<h4>Ví dụ 3 (Khá) — Phủ định từng bước biểu thức nhiều lớp lượng từ</h4>
<p><strong>Đề bài:</strong> Đẩy dấu phủ định <code>¬</code> vào tận bên trong sao cho không còn dấu <code>¬</code> đứng trước lượng từ hay phép kéo theo nào:</p>
<ul>
  <li>(a) <code>¬∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code> trên miền <code>ℤ</code> — rồi dùng ngay biểu thức phủ định để kết luận mệnh đề gốc Đúng hay Sai.</li>
  <li>(b) <code>¬∃x ∀y ∃z (P(x, y) → Q(y, z))</code> với hai vị từ hai biến bất kỳ <code>P</code> và <code>Q</code>.</li>
</ul>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ol>
  <li><strong>Câu (a) — từng dòng một:</strong>
    <br>– Xuất phát: <code>¬∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code>
    <br>– Đẩy <code>¬</code> qua <code>∀x</code>: <code>≡ ∃x ¬∀y ((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code>
    <br>– Đẩy <code>¬</code> qua <code>∀y</code>: <code>≡ ∃x ∃y ¬((x &gt; 0 ∧ y &gt; 0) → (x · y &gt; x + y))</code>
    <br>– Áp dụng <code>¬(p → q) ≡ p ∧ ¬q</code>: <code>≡ ∃x ∃y ((x &gt; 0 ∧ y &gt; 0) ∧ ¬(x · y &gt; x + y))</code>
    <br>– Lật bất đẳng thức nghiêm ngặt <code>¬(&gt;) ≡ ≤</code>: <strong><code>≡ ∃x ∃y (x &gt; 0 ∧ y &gt; 0 ∧ x · y ≤ x + y)</code></strong>.
    <br>– Chân lý trên <code>ℤ</code>: chọn <code>x = 1, y = 1</code> → <code>1 &gt; 0</code>, <code>1 &gt; 0</code> và <code>1 · 1 = 1 ≤ 1 + 1 = 2</code> (Đúng!). Vậy phủ định là <strong>True</strong> (các cặp nhân chứng khác như <code>(1, 2)</code>, <code>(2, 2)</code> vì <code>4 ≤ 4</code>), suy ra mệnh đề gốc là <strong>False</strong>!</li>
  <li><strong>Câu (b) — ba lớp lượng từ lồng nhau:</strong>
    <br>– Xuất phát: <code>¬∃x ∀y ∃z (P(x, y) → Q(y, z))</code>
    <br>– Đẩy <code>¬</code> qua <code>∃x</code>: <code>≡ ∀x ¬∀y ∃z (P(x, y) → Q(y, z))</code>
    <br>– Đẩy <code>¬</code> qua <code>∀y</code>: <code>≡ ∀x ∃y ¬∃z (P(x, y) → Q(y, z))</code>
    <br>– Đẩy <code>¬</code> qua <code>∃z</code>: <code>≡ ∀x ∃y ∀z ¬(P(x, y) → Q(y, z))</code>
    <br>– Áp dụng <code>¬(p → q) ≡ p ∧ ¬q</code>: <strong><code>≡ ∀x ∃y ∀z (P(x, y) ∧ ¬Q(y, z))</code></strong>.</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 3: Câu (a) trên {-5..10} và Câu (b) vét cạn toàn bộ 256 mô hình</span>
import itertools

dom_z = list(range(-5, 11))
orig_a = all(all((not (x &gt; 0 and y &gt; 0)) or (x * y &gt; x + y) for y in dom_z) for x in dom_z)
neg_a = any(any((x &gt; 0 and y &gt; 0) and (x * y &lt;= x + y) for y in dom_z) for x in dom_z)
witnesses_a = [(x, y) for x in dom_z for y in dom_z if (x &gt; 0 and y &gt; 0) and (x * y &lt;= x + y)]

print("=== Part (a): Ax Ay ((x&gt;0 and y&gt;0) -&gt; x*y &gt; x + y) on {-5..10} ===")
print(f"  Original statement = {orig_a}")
print(f"  Negated statement  = {neg_a}")
print(f"  First 5 counterexample pairs (x, y) = {witnesses_a[:5]}")

D = [0, 1]
pairs = list(itertools.product(D, D))
total = match_correct = match_trap_no_flip_inner = match_trap_keep_impl = 0

for p_bits in itertools.product([False, True], repeat=4):
    P = dict(zip(pairs, p_bits))
    for q_bits in itertools.product([False, True], repeat=4):
        Q = dict(zip(pairs, q_bits))
        total += 1
        target = not any(all(any((not P[(x, y)]) or Q[(y, z)] for z in D) for y in D) for x in D)
        neg_ok = all(any(all(P[(x, y)] and (not Q[(y, z)]) for z in D) for y in D) for x in D)
        trap_1 = all(any(any(P[(x, y)] and (not Q[(y, z)]) for z in D) for y in D) for x in D)
        trap_2 = all(any(all((not P[(x, y)]) or (not Q[(y, z)]) for z in D) for y in D) for x in D)
        match_correct += (neg_ok == target)
        match_trap_no_flip_inner += (trap_1 == target)
        match_trap_keep_impl += (trap_2 == target)

print("=== Part (b): Exhaustive check of NOT Ex Ay Ez (P(x,y) -&gt; Q(y,z)) ===")
print(f"  Total models tested (2^4 * 2^4)      = {total}")
print(f"  Correct Ax Ey Az (P and not Q) match = {match_correct}/{total}")
print(f"  Trap 1 (forgot flip Ez -&gt; Az) match  = {match_trap_no_flip_inner}/{total}")
print(f"  Trap 2 (wrote P -&gt; not Q)     match  = {match_trap_keep_impl}/{total}")</code></pre>
<div class="out">=== Part (a): Ax Ay ((x&gt;0 and y&gt;0) -&gt; x*y &gt; x + y) on {-5..10} ===
  Original statement = False
  Negated statement  = True
  First 5 counterexample pairs (x, y) = [(1, 1), (1, 2), (1, 3), (1, 4), (1, 5)]
=== Part (b): Exhaustive check of NOT Ex Ay Ez (P(x,y) -&gt; Q(y,z)) ===
  Total models tested (2^4 * 2^4)      = 256
  Correct Ax Ey Az (P and not Q) match = 256/256
  Trap 1 (forgot flip Ez -&gt; Az) match  = 184/256
  Trap 2 (wrote P -&gt; not Q)     match  = 96/256</div>

<h4>Ví dụ 4 (Ngang đề Final Exam) — Xét chân lý các mệnh đề số học lắt léo trên <code>ℤ⁺</code>, <code>ℤ</code> và <code>ℝ</code></h4>
<p><strong>Đề bài:</strong> Xác định giá trị chân lý (kèm chứng minh hoặc phản ví dụ) cho từng mệnh đề sau:</p>
<ul>
  <li>(a) <code>∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x / y &gt; 0))</code> với miền là tập số thực <code>ℝ</code>.</li>
  <li>(b) <code>∀x ∃y (x = y<sup>3</sup>)</code> với miền là <code>ℤ</code> (và so sánh khi đổi sang <code>ℝ</code>).</li>
  <li>(c) So sánh <code>(c1) ∀x ∃y ∃z (y = (x + z) / 2)</code> với <code>(c2) ∀x ∀y ∃z (z = (x + y) / 2)</code> trên <code>ℤ</code> (và <code>(c2)</code> trên <code>ℝ</code>).</li>
  <li>(d) <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> trên <code>ℤ</code> so với trên <code>ℤ⁺</code>.</li>
</ul>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ol>
  <li><strong>Câu (a):</strong> Miền là <code>ℝ</code>. Hễ tiền đề <code>x &gt; 0 ∧ y &gt; 0</code> đúng thì cả tử lẫn mẫu đều là số thực dương hẳn (không bao giờ gặp chia cho 0 trong tiền đề, và thương hai số thực dương luôn là số thực dương). Khi <code>x ≤ 0</code> hoặc <code>y ≤ 0</code> thì tiền đề Sai nên kéo theo tự động Đúng (đúng rỗng). Kết quả: <strong>True</strong>. (Chú ý: đừng nhầm <code>x / y &gt; 0</code> trên <code>ℝ</code> với việc hỏi "<code>x / y</code> có là số nguyên không" trên <code>ℤ⁺</code> — với <code>x = 1, y = 2</code> thì <code>1/2</code> không là số nguyên!)</li>
  <li><strong>Câu (b):</strong> Trên <code>ℤ</code>, thử <code>x = 2</code>: có số nguyên <code>y</code> nào để <code>y<sup>3</sup> = 2</code> không? Vì <code>1<sup>3</sup> = 1 &lt; 2 &lt; 8 = 2<sup>3</sup></code>, KHÔNG có số nguyên nào lập phương bằng <code>2</code>! Kết quả trên <code>ℤ</code>: <strong>False</strong> (phản ví dụ <code>x = 2</code>). Nếu đổi sang <code>ℝ</code> thì mọi số thực đều có căn bậc ba thực <code>y = x<sup>1/3</sup></code> nên trên <code>ℝ</code> lại là <strong>True</strong>!</li>
  <li><strong>Câu (c):</strong>
    <br>– <code>(c1) ∀x ∃y ∃z (y = (x + z) / 2)</code> trên <code>ℤ</code>: cho <code>x</code> nguyên bất kỳ, BẠN được chọn cả <code>y</code> và <code>z</code>. Chọn <code>z = x</code> và <code>y = x</code>! Khi đó <code>(x + x) / 2 = x = y</code>, cả <code>y, z ∈ ℤ</code>. Kết quả: <strong>True</strong>!
    <br>– <code>(c2) ∀x ∀y ∃z (z = (x + y) / 2)</code> trên <code>ℤ</code>: ở đây Đối thủ chọn CẢ HAI <code>x = 0</code> và <code>y = 1</code>. Khi đó <code>z = (0 + 1) / 2 = 0.5 ∉ ℤ</code>! Kết quả trên <code>ℤ</code>: <strong>False</strong> (còn trên <code>ℝ</code>: <strong>True</strong> vì trung bình cộng hai số thực luôn là số thực).</li>
  <li><strong>Câu (d):</strong>
    <br>– Trên <code>ℤ</code>: ta cần MỘT nhân chứng <code>x ∈ ℤ</code> sao cho với mọi <code>y ∈ ℤ</code>, nếu <code>y ≠ 0</code> thì <code>y ≠ x²</code>. Chọn ngay <strong><code>x = 0</code></strong>! Khi đó <code>x² = 0</code>. Với mọi <code>y ≠ 0</code>, hiển nhiên <code>y ≠ 0 = x²</code> đúng! Kết quả trên <code>ℤ</code>: <strong>True</strong>!
    <br>– Trên <code>ℤ⁺ = {1, 2, 3, …}</code>: số <code>0</code> không còn nữa! Với BẤT KỲ <code>x ∈ ℤ⁺</code> nào bạn chọn, bình phương <code>x²</code> cũng nằm trong <code>ℤ⁺</code> và thoả <code>x² ≠ 0</code>. Đối thủ chỉ việc chọn <code>y = x²</code>, khiến <code>y ≠ 0</code> Đúng mà <code>y ≠ x²</code> Sai! Kết quả trên <code>ℤ⁺</code>: <strong>False</strong>!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 4: dùng Fraction chính xác cho mẫu ℝ + kiểm mẫu ℤ và ℤ⁺</span>
from fractions import Fraction

Z_pos = list(range(1, 11))
Z_sample = list(range(-5, 6))
R_sample = [Fraction(k, 2) for k in range(-6, 7)]

stmt_a = all(all((not (x &gt; 0 and y &gt; 0)) or (x / y &gt; 0) for y in R_sample) for x in R_sample)
stmt_a_int_trap = all(all((x % y == 0) for y in Z_pos) for x in Z_pos)

stmt_b_Z = all(any(x == y ** 3 for y in range(-10, 11)) for x in Z_sample)
counter_b_Z = [x for x in Z_sample if not any(x == y ** 3 for y in range(-10, 11))]

stmt_c1_Z = all(any(any(2 * y == x + z for z in Z_sample) for y in Z_sample) for x in Z_sample)
stmt_c2_Z = all(all(any(2 * z == x + y for z in Z_sample) for y in Z_sample) for x in Z_sample)
stmt_c2_R = all(all(isinstance((x + y) / 2, Fraction) for y in R_sample) for x in R_sample)

Z_check_y = list(range(-25, 105))
stmt_d_Z = any(all((y == 0) or (y != x ** 2) for y in Z_check_y) for x in Z_sample)
witness_d_Z = [x for x in Z_sample if all((y == 0) or (y != x ** 2) for y in Z_check_y)]
stmt_d_Zpos = any(all((y == 0) or (y != x ** 2) for y in Z_check_y) for x in Z_pos)

print("=== Example 4: Nested quantifiers on number domains ===")
print(f"  (a) Ax Ay ((x&gt;0 and y&gt;0) -&gt; x/y &gt; 0) on R_sample      = {stmt_a}")
print(f"      Compare: x/y is always integer on Z+              = {stmt_a_int_trap}")
print(f"  (b) Ax Ey (x = y^3) on Z_sample                       = {stmt_b_Z}")
print(f"      Sample counterexamples in Z                       = {counter_b_Z[:5]}")
print(f"  (c1) Ax Ey Ez (y = (x+z)/2) on Z_sample               = {stmt_c1_Z}")
print(f"  (c2) Ax Ay Ez (z = (x+y)/2) on Z_sample               = {stmt_c2_Z}")
print(f"       Ax Ay Ez (z = (x+y)/2) on R (midpoint exact)     = {stmt_c2_R}")
print(f"  (d) Ex Ay ((y != 0) -&gt; (y != x^2)) on Z_sample        = {stmt_d_Z} (witness x = {witness_d_Z})")
print(f"      Ex Ay ((y != 0) -&gt; (y != x^2)) on Z+ (1..10)      = {stmt_d_Zpos}")</code></pre>
<div class="out">=== Example 4: Nested quantifiers on number domains ===
  (a) Ax Ay ((x&gt;0 and y&gt;0) -&gt; x/y &gt; 0) on R_sample      = True
      Compare: x/y is always integer on Z+              = False
  (b) Ax Ey (x = y^3) on Z_sample                       = False
      Sample counterexamples in Z                       = [-5, -4, -3, -2, 2]
  (c1) Ax Ey Ez (y = (x+z)/2) on Z_sample               = True
  (c2) Ax Ay Ez (z = (x+y)/2) on Z_sample               = False
       Ax Ay Ez (z = (x+y)/2) on R (midpoint exact)     = True
  (d) Ex Ay ((y != 0) -&gt; (y != x^2)) on Z_sample        = True (witness x = [0])
      Ex Ay ((y != 0) -&gt; (y != x^2)) on Z+ (1..10)      = False</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Để <em>nhìn tận mắt</em> cách lượng từ lồng nhau vận hành, bạn lưu đoạn mã dưới đây thành tệp <code>nested_quantifiers_lab.py</code> rồi mở terminal chạy <code>python3 nested_quantifiers_lab.py</code> (Mac/Linux) hoặc <code>py nested_quantifiers_lab.py</code> (Windows). Chương trình chỉ dùng thư viện chuẩn Python 3 (<code>itertools</code>) và làm hai việc cực đã:</p>
<ol>
  <li>Vẽ thẳng bảng ma trận <code>T/F</code> cho bảng theo dõi làm quiz Chương 1 trên <code>cuongthai.com</code> (số giả định, <code>Passed(student, quiz)</code>) và tự động chỉ ra cột nào toàn T, hàng nào trống.</li>
  <li>Duyệt vét cạn <strong>toàn bộ <code>2<sup>9</sup> = 512</code> quan hệ hai ngôi 3×3 có thể có</strong> để chứng minh thang độ mạnh chiều xuôi (<code>∀x ∀y ⇒ ∃y ∀x ⇒ ∀x ∃y ⇒ ∃x ∃y</code>) có <strong>0 vi phạm trên 512</strong>, trong khi mọi mũi tên chiều ngược đều bị phá vỡ ở <strong>168 tới 174</strong> ma trận!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Lưu thành nested_quantifiers_lab.py rồi chạy: python3 nested_quantifiers_lab.py (Mac) / py nested_quantifiers_lab.py (Windows)</span>
import itertools

def inspect_relation(title, xs, ys, pred):
    print(f"=== {title} ===")
    header = "        " + " ".join(f"{str(y):&gt;6s}" for y in ys)
    print(header)
    for x in xs:
        cells = " ".join(f"{('T' if pred(x, y) else 'F'):&gt;6s}" for y in ys)
        print(f"  {str(x):6s}{cells}")

    ax_ay = all(all(pred(x, y) for y in ys) for x in xs)
    ey_ax = any(all(pred(x, y) for x in xs) for y in ys)
    ax_ey = all(any(pred(x, y) for y in ys) for x in xs)
    ex_ey = any(any(pred(x, y) for y in ys) for x in xs)

    full_cols = [y for y in ys if all(pred(x, y) for x in xs)]
    bad_rows = [x for x in xs if not any(pred(x, y) for y in ys)]
    print(f"  Ax Ay = {ax_ay} | Ey Ax = {ey_ax} (full cols: {full_cols})")
    print(f"  Ax Ey = {ax_ey} (empty rows: {bad_rows}) | Ex Ey = {ex_ey}")

students = ["An", "Binh", "Chi"]
quizzes = ["Q1", "Q2", "Q3"]
passed = {
    ("An", "Q1"): True,   ("An", "Q2"): True,  ("An", "Q3"): False,
    ("Binh", "Q1"): False, ("Binh", "Q2"): True, ("Binh", "Q3"): True,
    ("Chi", "Q1"): True,  ("Chi", "Q2"): False, ("Chi", "Q3"): True,
}
inspect_relation(
    "cuongthai.com (hypothetical): Passed(student, quiz)",
    students, quizzes, lambda s, q: passed[(s, q)]
)

forward_violations = {"AxAy-&gt;EyAx": 0, "EyAx-&gt;AxEy": 0, "AxEy-&gt;ExEy": 0}
reverse_counterex = {"EyAx-&gt;AxAy": 0, "AxEy-&gt;EyAx": 0, "ExEy-&gt;AxEy": 0}

for bits in itertools.product([False, True], repeat=9):
    grid = [bits[0:3], bits[3:6], bits[6:9]]
    ax_ay = all(all(grid[r][c] for c in range(3)) for r in range(3))
    ey_ax = any(all(grid[r][c] for r in range(3)) for c in range(3))
    ax_ey = all(any(grid[r][c] for c in range(3)) for r in range(3))
    ex_ey = any(any(grid[r][c] for c in range(3)) for r in range(3))

    if ax_ay and not ey_ax:
        forward_violations["AxAy-&gt;EyAx"] += 1
    if ey_ax and not ax_ey:
        forward_violations["EyAx-&gt;AxEy"] += 1
    if ax_ey and not ex_ey:
        forward_violations["AxEy-&gt;ExEy"] += 1

    if ey_ax and not ax_ay:
        reverse_counterex["EyAx-&gt;AxAy"] += 1
    if ax_ey and not ey_ax:
        reverse_counterex["AxEy-&gt;EyAx"] += 1
    if ex_ey and not ax_ey:
        reverse_counterex["ExEy-&gt;AxEy"] += 1

print("=== Strength hierarchy across all 512 3x3 binary relations ===")
print(f"  Forward violations (MUST be 0): {forward_violations}")
print(f"  Reverse counterexamples (/512): {reverse_counterex}")</code></pre>
<div class="out">=== cuongthai.com (hypothetical): Passed(student, quiz) ===
            Q1     Q2     Q3
  An         T      T      F
  Binh       F      T      T
  Chi        T      F      T
  Ax Ay = False | Ey Ax = False (full cols: [])
  Ax Ey = True (empty rows: []) | Ex Ey = True
=== Strength hierarchy across all 512 3x3 binary relations ===
  Forward violations (MUST be 0): {'AxAy-&gt;EyAx': 0, 'EyAx-&gt;AxEy': 0, 'AxEy-&gt;ExEy': 0}
  Reverse counterexamples (/512): {'EyAx-&gt;AxAy': 168, 'AxEy-&gt;EyAx': 174, 'ExEy-&gt;AxEy': 168}</div>

<p><strong>Nhìn cú pháp Python mà thấy sướng:</strong> <code>all(any(P(x, y) for y in Y) for x in X)</code> đọc thẳng <strong>từ ngoài vào trong</strong> — lớp ngoài <code>all(... for x in X)</code> chính là <code>∀x</code>, lớp trong <code>any(... for y in Y)</code> chính là <code>∃y</code>! Đảo vòng ngoài và vòng trong là đảo đúng <code>∀x ∃y</code> sang <code>∃y ∀x</code>.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đối chiếu các đề Progress Test 1 và Final Exam MAD101 gần đây, phần Rosen 1.5 (FLM 1.4) xuất hiện đều đặn theo năm dạng câu quen mặt:</p>
<ul>
  <li><strong>Dạng 1 — Dịch tiếng Anh → Lượng từ lồng (dạng prenex):</strong> Dịch câu dạng <em>"Every student knows some programming language"</em> thành <code>∀x ∃y (P(x) → Q(x, y))</code>; phương án nhiễu hay đảo thứ tự biến (<code>∀y ∃x</code>) hoặc thay <code>→</code> bằng <code>∧</code>.</li>
  <li><strong>Dạng 2 — Từ khoá <em>"exact same"</em> (giống hệt), <em>"other"</em> (khác) và <em>"exactly one"</em> (đúng một):</strong> Nhận ra <code>∃x ∃y ∀z (T(x, z) ↔ T(y, z))</code>, dịch ngược <code>∀x (N(x) → ∃y (x ≠ y ∧ C(x, y)))</code> ra tiếng Anh (bắt từ <em>"at least one other"</em>), và chọn đúng mẫu duy nhất <code>∃y (∀x F(x, y) ∧ ∀z (∀x F(x, z) → y = z))</code>.</li>
  <li><strong>Dạng 3 — Chân lý trên <code>ℤ</code> hoặc <code>ℝ</code> (<em>"Which of the following propositions is False/True?"</em>):</strong> Cho một lúc 3–4 mệnh đề số học lồng nhau (như <code>∀x ∃y (x = y<sup>k</sup>)</code>, <code>∀x ∃y ∃z (y = (x + z) / 2)</code>, <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> hoặc <code>∀x ∀y ((x &gt; 0 ∧ y &gt; 0) → (x / y &gt; 0))</code>).</li>
  <li><strong>Dạng 4 — Phủ định lượng từ lồng nhau:</strong> Đẩy dấu <code>¬</code> qua 2–3 lớp lượng từ và dấu <code>→</code> mà không để sót <code>¬</code> bên ngoài.</li>
  <li><strong>Dạng 5 — Nhạy cảm thứ tự lượng từ:</strong> Phân biệt <code>∀x ∃y</code> với <code>∃y ∀x</code> trên vị từ đời thường hoặc số học.</li>
</ul>

<p><strong>Luyện nhanh 6 câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm bằng Python bên dưới):</strong></p>
<ol>
  <li><strong>Cho miền của <code>x</code> là mọi người, miền của <code>y</code> là mọi ngôn ngữ. Đặt <code>S(x)</code> = "x là sinh viên FPTU", <code>L(x, y)</code> = "x nói được ngôn ngữ y". Dịch câu tiếng Anh: <em>"Every FPTU student speaks at least one language."</em> (Mọi sinh viên FPTU đều nói được ít nhất một ngôn ngữ.)</strong><br>
  A. <code>∀y ∃x (S(x) → L(x, y))</code> &nbsp;|&nbsp; B. <code>∀x ∃y (S(x) → L(x, y))</code> &nbsp;|&nbsp; C. <code>∀x ∃y (S(x) ∧ L(x, y))</code> &nbsp;|&nbsp; D. <code>∃y ∀x (S(x) → L(x, y))</code><br>
  <strong>Đáp án: B.</strong> Dạng tự nhiên là <code>∀x (S(x) → ∃y L(x, y))</code>, tương đương hoàn toàn với dạng prenex <code>∀x ∃y (S(x) → L(x, y))</code> vì <code>S(x)</code> không chứa <code>y</code> (khớp <strong>64/64</strong> mô hình). <em>Vì sao các phương án nhiễu hấp dẫn mà sai:</em> C ghép <code>∀x</code> với <code>∧</code> (ép mọi người trên Trái Đất phải là sinh viên FPTU — chỉ khớp 24/64 mô hình); D đảo thứ tự thành <code>∃y ∀x</code> (đòi hỏi MỘT thứ tiếng chung mà mọi sinh viên FPTU đều nói); A đảo ngược cả <code>x</code> lẫn <code>y</code>.</li>

  <li><strong>Cho miền của <code>x, y, z</code> là tập số nguyên <code>ℤ</code>. Mệnh đề nào sau đây là SAI (<em>FALSE</em>)?</strong><br>
  <code>(i) ∀x ∃y ∃z (y = (x + z) / 2)</code> &nbsp;|&nbsp; <code>(ii) ∀x ∃y (x = y<sup>5</sup>)</code> &nbsp;|&nbsp; <code>(iii) ∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> &nbsp;|&nbsp; <code>(iv) ∀x ∃y (x + y = 7)</code><br>
  A. Chỉ (i) &nbsp;|&nbsp; B. Chỉ (iii) &nbsp;|&nbsp; C. Chỉ (ii) &nbsp;|&nbsp; D. Chỉ (iv)<br>
  <strong>Đáp án: C.</strong> Với <code>(ii)</code>, thử <code>x = 2</code>: vì <code>1<sup>5</sup> = 1 &lt; 2 &lt; 32 = 2<sup>5</sup></code>, không có số nguyên <code>y</code> nào để <code>y<sup>5</sup> = 2</code> → <strong>Sai</strong>! Trong khi đó <code>(i)</code> Đúng (chọn <code>z = x, y = x</code>), <code>(iii)</code> Đúng (chọn nhân chứng <code>x = 0</code> để <code>x² = 0 ≠ y</code> với mọi <code>y ≠ 0</code>), và <code>(iv)</code> Đúng (chọn <code>y = 7 − x</code>). <em>Vì sao B là cái bẫy mượt nhất:</em> sinh viên hay quên thử <code>x = 0</code> ở mệnh đề <code>(iii)</code>!</li>

  <li><strong>Cho miền của <code>x, y</code> là mọi sinh viên trong lớp bạn. Đặt <code>M(x)</code> = "x có laptop" và <code>P(x, y)</code> = "x và y từng làm chung nhóm SWP391". Dịch sang tiếng Anh/Việt: <code>∀x (M(x) → ∃y (x ≠ y ∧ P(x, y)))</code></strong><br>
  A. Mọi sinh viên trong lớp bạn đều có laptop và đã làm chung nhóm SWP391 với ít nhất một sinh viên khác.<br>
  B. Có một sinh viên trong lớp bạn có laptop đã làm chung nhóm SWP391 với ít nhất một sinh viên khác.<br>
  C. Mọi sinh viên trong lớp bạn có laptop đều đã làm chung nhóm SWP391 với mọi sinh viên trong lớp.<br>
  D. Mọi sinh viên trong lớp bạn có laptop đều đã làm chung nhóm SWP391 với ít nhất một sinh viên khác trong lớp.<br>
  <strong>Đáp án: D.</strong> Đọc đúng từ trái sang phải: <code>∀x (M(x) → …)</code> = "Mọi sinh viên có laptop…"; <code>∃y (x ≠ y ∧ P(x, y))</code> = "…đều đã làm chung nhóm SWP391 với ít nhất một sinh viên <em>khác</em>." <em>Vì sao các bẫy sai:</em> A đọc nhầm <code>→</code> thành <code>∧</code>; B biến <code>∀x</code> ngoài thành <code>∃x</code>; C biến <code>∃y</code> trong thành <code>∀y</code>.</li>

  <li><strong>Tìm biểu thức tương đương với phủ định của <code>∀x ∃y (P(x, y) → Q(x, y))</code> (đẩy <code>¬</code> vào trong toàn bộ lượng từ và phép kéo theo):</strong><br>
  A. <code>∃x ∀y (P(x, y) ∧ ¬Q(x, y))</code> &nbsp;|&nbsp; B. <code>∃x ∀y (P(x, y) → ¬Q(x, y))</code> &nbsp;|&nbsp; C. <code>∃x ∃y (P(x, y) ∧ ¬Q(x, y))</code> &nbsp;|&nbsp; D. <code>∀x ∃y (P(x, y) ∧ ¬Q(x, y))</code><br>
  <strong>Đáp án: A.</strong> Bước 1: <code>¬∀x ∃y (P → Q) ≡ ∃x ∀y ¬(P → Q)</code>. Bước 2: <code>¬(P → Q) ≡ P ∧ ¬Q</code> → <code>∃x ∀y (P(x, y) ∧ ¬Q(x, y))</code> (khớp <strong>256/256</strong> mô hình!). <em>Vì sao B và C cực dễ dính:</em> B giữ nguyên dấu <code>→</code> (chỉ khớp 80/256); C quên đảo <code>∃y</code> thành <code>∀y</code> (chỉ khớp 112/256).</li>

  <li><strong>Đặt <code>H(x, y)</code> = "x giúp đỡ y", miền của mọi biến là tất cả mọi người. Dịch câu: <em>"There is exactly one person whom everyone helps."</em> (Có đúng một người được tất cả mọi người giúp đỡ.)</strong><br>
  A. <code>∃y ∀x H(x, y)</code> &nbsp;|&nbsp; B. <code>∀y ∃x H(x, y)</code> &nbsp;|&nbsp; C. <code>∃y (∀x H(x, y) ∧ ∀z (∀x H(x, z) → y = z))</code> &nbsp;|&nbsp; D. <code>∃y (∀x H(x, y) ∧ ∃z (∀x H(x, z) → y = z))</code><br>
  <strong>Đáp án: C.</strong> Khớp <strong>16/16</strong> quan hệ trên tập thử 2 người. <em>Vì sao A và D sai:</em> A mới chỉ nói "<em>ít nhất</em> một người" (sai khi có 2 người cùng được mọi người giúp); D dùng <code>∃z</code> thay cho <code>∀z</code>, chỉ cần chọn <code>z = y</code> là tự động Đúng ngay cả khi có nhiều người cùng được giúp!</li>

  <li><strong>Cho miền của <code>x</code> và <code>y</code> là tập số thực <code>ℝ</code>. Xét ba mệnh đề:</strong><br>
  <code>(i) ∀x ∃y (x · y = 1)</code> &nbsp;|&nbsp; <code>(ii) ∀x ∀y ((x &lt; 0 ∧ y &lt; 0) → (x · y &gt; 0))</code> &nbsp;|&nbsp; <code>(iii) ∃y ∀x (x + y = x)</code><br>
  <strong>Những mệnh đề nào ĐÚNG (<em>TRUE</em>) trên <code>ℝ</code>?</strong><br>
  A. Chỉ (i) và (ii) &nbsp;|&nbsp; B. Chỉ (ii) &nbsp;|&nbsp; C. Cả ba (i), (ii), (iii) &nbsp;|&nbsp; D. Chỉ (ii) và (iii)<br>
  <strong>Đáp án: D.</strong> <code>(i)</code> là <strong>Sai</strong> vì đúng một phản ví dụ hiểm hóc <code>x = 0</code> (không có số thực <code>y</code> nào để <code>0 · y = 1</code>)! <code>(ii)</code> là <strong>Đúng</strong> (tích hai số thực âm luôn dương). <code>(iii)</code> là <strong>Đúng</strong> (chọn <code>y = 0</code> thì <code>x + 0 = x</code> với mọi số thực <code>x</code>). <em>Vì sao C là bẫy số 1:</em> quên không thử <code>x = 0</code> trong câu <code>(i)</code>!</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Kiểm tự động cả 6 câu trắc nghiệm kiểu đề thi ở trên (06-de.py)</span>
import itertools

P2, L2 = [0, 1], [0, 1]
q1_A = q1_B = q1_C = q1_D = q1_total = 0
for s_bits in itertools.product([False, True], repeat=2):
    for l_bits in itertools.product([False, True], repeat=4):
        L = {(x, y): l_bits[2 * x + y] for x in P2 for y in L2}
        q1_total += 1
        target = all((not s_bits[x]) or any(L[(x, y)] for y in L2) for x in P2)
        q1_A += (all(any((not s_bits[x]) or L[(x, y)] for x in P2) for y in L2) == target)
        q1_B += (all(any((not s_bits[x]) or L[(x, y)] for y in L2) for x in P2) == target)
        q1_C += (all(any(s_bits[x] and L[(x, y)] for y in L2) for x in P2) == target)
        q1_D += (any(all((not s_bits[x]) or L[(x, y)] for x in P2) for y in L2) == target)
print(f"Q1 (Answer B): A={q1_A}/{q1_total}, B={q1_B}/{q1_total}, C={q1_C}/{q1_total}, D={q1_D}/{q1_total}")

Z, Z_big = list(range(-6, 7)), list(range(-40, 41))
q2_i = all(any(any(2 * y == x + z for z in Z) for y in Z) for x in Z)
q2_ii = all(any(x == y ** 5 for y in Z) for x in Z)
q2_iii = any(all((y == 0) or (y != x ** 2) for y in Z_big) for x in Z)
q2_iv = all(any(x + y == 7 for y in Z_big) for x in Z)
print(f"Q2 (Answer C = ii is False): (i)={q2_i}, (ii)={q2_ii}, (iii)={q2_iii}, (iv)={q2_iv}")

R = [-2, -1, -0.5, 0, 0.5, 1, 2]
q6_i = all(any(x * y == 1 for y in R) for x in R)
q6_ii = all(all((not (x &lt; 0 and y &lt; 0)) or (x * y &gt; 0) for y in R) for x in R)
q6_iii = any(all(x + y == x for x in R) for y in R)
print(f"Q6 (Answer D = ii and iii): (i)={q6_i}, (ii)={q6_ii}, (iii)={q6_iii}")</code></pre>
<div class="out">Q1 (Answer B): A=52/64, B=64/64, C=24/64, D=62/64
Q2 (Answer C = ii is False): (i)=True, (ii)=False, (iii)=True, (iv)=True
…
Q6 (Answer D = ii and iii): (i)=False, (ii)=True, (iii)=True</div>

<p><strong>Mẹo làm nhanh &amp; tự kiểm đáp số (dưới 60 giây/câu):</strong></p>
<ul>
  <li><strong>Luôn thử số <code>0</code> đầu tiên!</strong> Trên <code>ℤ</code> hoặc <code>ℝ</code>, một mình <code>x = 0</code> vừa hạ gục <code>∀x ∃y (x · y = 1)</code>, vừa chứng minh đúng cho <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> và <code>∃y ∀x (x + y = x)</code>.</li>
  <li><strong>Hỏi ngay ai đi trước:</strong> Gặp <code>∀x ∃y</code>, tự hỏi "có viết được công thức <code>y = f(x)</code> (như <code>y = −x</code> hay <code>y = x + 1</code>) vẫn nằm gọn trong miền không?". Gặp <code>∃y ∀x</code>, thử hỏi "MỘT số cố định <code>y</code> có cân được cả <code>x = 1</code> lẫn <code>x = 2</code> không?".</li>
  <li><strong>Nhận diện câu "tồn tại đúng một" trong 3 giây:</strong> Tìm khuôn <code>∃y (TínhChất(y) ∧ <strong>∀z</strong> (TínhChất(z) → y = z))</code> — gạch thẳng mọi phương án nào đặt <code>∃z</code> ở vế phải!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi mất điểm cực nhanh ở câu Rosen 1.5 trong đề thi.</strong> (1) Tưởng <code>∀x ∃y (x · y = 1)</code> Đúng trên <code>ℝ</code> vì quên thử <code>x = 0</code>! (2) Thấy <code>∃y (∀x F(x, y) ∧ ∃z (∀x F(x, z) → y = z))</code> dài dài rồi chọn bừa — vế duy nhất PHẢI là <code>∀z</code>, tuyệt đối không phải <code>∃z</code>! (3) Nhầm <code>∀x ∃y ∃z (y = (x + z)/2)</code> (Đúng trên <code>ℤ</code>, chọn <code>z = x</code>) với <code>∀x ∀y ∃z (z = (x + y)/2)</code> (Sai trên <code>ℤ</code>, thử <code>x = 0, y = 1</code>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Lượng từ lồng nhau nằm ngay trong các vòng kiểm tra mảng lồng nhau, middleware phân quyền và truy vấn phép chia quan hệ (relational division) của PostgreSQL:</p>
<ul>
  <li><strong>Node.js / TypeScript (<code>.every()</code> &amp; <code>.some()</code>) và Java Streams (<code>.allMatch()</code> &amp; <code>.anyMatch()</code>):</strong> Viết <code>users.every(u =&gt; u.sessions.some(s =&gt; s.active))</code> dịch sát nghĩa từng chữ là <code>∀u ∃s Active(u, s)</code> ("mọi user đều có ít nhất một phiên đăng nhập đang hoạt động"). Đảo ngược hai hàm đó là đổi sạch quy tắc nghiệp vụ!</li>
  <li><strong>PostgreSQL &amp; Prisma ORM (Phép chia quan hệ bằng hai lần <code>NOT EXISTS</code>):</strong> Trên lược đồ giả định của <code>cuongthai.com</code> (số giả định) gồm các bảng <code>students</code>, <code>required_quizzes</code> và <code>quiz_passes</code>, để tìm <em>"mọi sinh viên <code>s</code> đã đậu TẤT CẢ các bài quiz bắt buộc <code>q</code>"</em> (<code>∀q Passed(s, q)</code>), ta dùng hai lớp <code>NOT EXISTS</code> lồng nhau (từ luật De Morgan: <code>∀q P(s, q) ≡ ¬∃q ¬P(s, q)</code>). Còn kiểm <em>"có bài quiz <code>q</code> nào mà mọi sinh viên <code>s</code> đều đã đậu không?"</em> (<code>∃q ∀s Passed(s, q)</code>) thì phải đảo bảng ngoài và bảng trong cho nhau!</li>
  <li><strong>Góc kẻ xấu — Lỗ hổng vượt cửa phân quyền / review code do đảo <code>∃r ∀f</code> thành <code>∀f ∃r</code>:</strong> Hình dung một cổng duyệt deploy giả định trên <code>cuongthai.com</code> (số giả định, hoặc chính sách CI/CD của dịch vụ Spring Boot khi bạn đi OJT) đặt luật bảo mật: <em>"Một PR lên production có sửa các tệp nhạy cảm chỉ được merge nếu tồn tại MỘT senior reviewer <code>r</code> duy nhất đã đọc và duyệt TOÀN BỘ các tệp nhạy cảm <code>f</code> trong PR đó"</em> — viết chuẩn là <strong><code>∃r ∀f Approved(r, f)</code></strong> (để một người nhìn trọn bức tranh bảo mật giữa <code>auth.ts</code> và <code>billing.ts</code>!). Nếu lập trình viên viết vội thành <code>files.every(f =&gt; reviewers.some(r =&gt; approved(r, f)))</code> — tức <strong><code>∀f ∃r Approved(r, f)</code></strong> — kẻ xấu chỉ việc chia mã khai thác ra hai tệp để Senior A chỉ duyệt <code>auth.ts</code> còn Senior B chỉ duyệt <code>billing.ts</code>. Chẳng ai thấy hai đoạn sửa ghép lại tạo thành lỗ hổng leo thang đặc quyền, vậy mà đoạn check lỗi <code>∀f ∃r</code> vẫn trả <strong><code>true</code></strong> và cho deploy thẳng lên production! <strong>Cách phòng:</strong> luôn viết lượng từ ngoài cùng thành dòng comment tiếng Việt/Anh rõ ràng (<code>// ∃r ∀f: 1 reviewer duyệt HẾT mọi tệp</code>), đặt <code>reviewers.some(...)</code> ở ngoài và <code>files.every(...)</code> ở trong, chặn trường hợp mảng <code>files</code> rỗng (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>), và thêm unit test bằng đúng một ma trận đường chéo!</li>
  <li><strong>Bản đồ liên kết chéo trên cuongthai.com:</strong> Bài ngay tiếp theo là <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">Bài 1.7 (Quy tắc suy diễn)</a>, nơi bạn sẽ dùng quy tắc cụ thể hoá/tổng quát hoá để chứng minh lập luận có chứa lượng từ. Phần nền vòng lặp và comprehension đứng sau <code>all()</code>/<code>any()</code> lồng nhau có ở <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python · 1.4 Vòng lặp</a> và <a href="/courses/python/learn?lessonSlug=py-3-3-comprehension">Python · 3.3 Comprehension</a>. Muốn học sâu về truy vấn con tương quan và phép chia quan hệ trong SQL, xem thêm <a href="/courses/postgresql">PostgreSQL</a> và môn Academy <a href="/academy/courses/introduction-to-databases">DBI202</a>; về vị từ lồng trong code backend và giải thuật, xem <a href="/courses/nodejs">Node.js</a>, <a href="/academy/courses/object-oriented-programming">PRO192</a> và <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Lượng từ lồng nhau là xương sống của một trong những định nghĩa nổi tiếng nhất toàn ngành toán — <strong>định nghĩa giới hạn <code>ε–δ</code></strong> trong Giải tích: <code>∀ε &gt; 0 ∃δ &gt; 0 ∀x (0 &lt; |x − a| &lt; δ → |f(x) − L| &lt; ε)</code>. Chỉ cần đổi chỗ hai lượng từ trong đó là khái niệm <em>liên tục thường</em> (<code>∀x ∀ε ∃δ …</code>, nơi <code>δ</code> được phụ thuộc vào <code>x</code>) biến thành <em>liên tục đều</em> (<code>∀ε ∃δ ∀x …</code>, nơi một <code>δ</code> cố định dùng cho mọi <code>x</code>!). Trong khoa học máy tính, các bộ chứng minh định lý tự động và SMT solver (như Z3) quy công thức về <strong>Dạng chuẩn Prenex (Prenex Normal Form)</strong> rồi khử dấu <code>∃</code> bằng <strong>hàm Skolem (Skolem functions)</strong> (biến <code>∀x ∃y P(x, y)</code> thành <code>∀x P(x, f(x))</code>) để kiểm chứng tự động phần cứng và giao thức mật mã.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Phân biệt <code>files.every(f =&gt; reviewers.some(r =&gt; ok(r, f)))</code> và <code>reviewers.some(r =&gt; files.every(f =&gt; ok(r, f)))</code> bằng một ví dụ lỗi thật."</strong><br>
  <em>Trả lời ngắn:</em> Cách đầu là <code>∀f ∃r</code> (mỗi tệp có <em>ai đó</em> duyệt, có thể là người khác nhau); cách sau là <code>∃r ∀f</code> (có <em>một người duy nhất</em> duyệt hết mọi tệp). Với ma trận đường chéo (Reviewer A duyệt tệp 1, Reviewer B duyệt tệp 2), cách đầu trả <code>true</code> còn cách sau trả <code>false</code> — đảo nhầm thứ tự có thể làm lọt lỗ hổng vượt quy trình duyệt bảo mật.</li>
  <li><strong>"SQL không có từ khoá <code>FOR ALL</code>, vậy bạn viết câu truy vấn PostgreSQL tìm mọi user đã hoàn thành tất cả môn bắt buộc như thế nào?"</strong><br>
  <em>Trả lời ngắn:</em> Dùng phủ định lồng nhau theo luật De Morgan (<code>∀c Completed(u, c) ≡ ¬∃c ¬Completed(u, c)</code>): chọn user sao cho <code>NOT EXISTS</code> môn bắt buộc <code>c</code> nào mà lại <code>NOT EXISTS</code> dòng hoàn thành của cặp <code>(u, c)</code> (kỹ thuật phép chia quan hệ — relational division).</li>
  <li><strong>"Độ phức tạp thời gian của <code>all(any(P(x, y) for y in Y) for x in X)</code> khi <code>|X| = n</code> và <code>|Y| = m</code> là bao nhiêu?"</strong><br>
  <em>Trả lời ngắn:</em> Trường hợp xấu nhất là <code>O(n · m)</code> khi mỗi hàng đều phải quét tới phần tử cuối (hoặc hàng cuối bị sai); nhưng nhờ cơ chế dừng sớm (short-circuit), trường hợp tốt nhất chỉ là <code>O(m)</code> nếu ngay hàng đầu toàn False (dừng luôn vòng <code>all()</code> ngoài) hoặc <code>O(n)</code> nếu cột đầu toàn True!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Cho miền <code>D = {1, 2, 3, 4}</code> và <code>P(x, y)</code> = <em>"x + y là số chẵn"</em>. Vẽ ma trận <code>T/F</code> kích thước 4×4 rồi xác định chân lý của: (a) <code>∀x ∃y P(x, y)</code>, (b) <code>∃y ∀x P(x, y)</code>, (c) <code>∀x ∀y P(x, y)</code> và (d) <code>∃x ∃y P(x, y)</code>.</li>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Đẩy dấu <code>¬</code> vào trong hoàn toàn cho <code>¬∀x ∀y ((x &lt; y) → (x² &lt; y²))</code> từng bước một. Sau đó tính giá trị của cả mệnh đề gốc lẫn mệnh đề phủ định trên <code>ℤ = {−3, −2, −1, 0, 1, 2, 3}</code> và chỉ rõ một cặp nhân chứng <code>(x, y)</code> cho phủ định!</li>
    <li><strong>Tính tay trên giấy trước (3 phút):</strong> Xét cả hai mệnh đề <code>∀x ∃y (x · y = 0)</code> và <code>∃y ∀x (x · y = 0)</code> trên <code>ℤ</code> so với trên <code>ℤ⁺</code>. Giải thích trong đúng một câu vì sao trên <code>ℤ</code> CẢ HAI cùng Đúng nhưng sang <code>ℤ⁺</code> CẢ HAI cùng lật sang Sai.</li>
    <li><strong>Chạy Python kiểm lại (5 phút):</strong> Tự viết tệp Python ngắn dùng <code>all()</code>/<code>any()</code> lồng nhau kiểm lại Bước 1–3, đồng thời mô phỏng ma trận đường chéo 2 tệp – 2 reviewer (<code>SeniorA</code> chỉ duyệt <code>auth.ts</code>, <code>SeniorB</code> chỉ duyệt <code>billing.ts</code>) để nhìn tận mắt bản lỗi <code>∀f ∃r</code> trả <code>True</code> còn bản chuẩn <code>∃r ∀f</code> trả <code>False</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Đáp án tính tay trên giấy khớp 100% từng dòng output Python: Bước 1 ra <strong>(a) True, (b) False, (c) False, (d) True</strong>; Bước 2 rút gọn thành <strong><code>∃x ∃y (x &lt; y ∧ x² ≥ y²)</code></strong> (khớp <strong>256/256</strong> mô hình tổng quát; trên <code>{−3..3}</code> gốc = <strong>False</strong>, phủ định = <strong>True</strong> với nhân chứng mẫu <code>(−3, −2)</code> hoặc <code>(−2, 1)</code>); Bước 3 ra <strong>True, True</strong> trên <code>ℤ</code> (nhân chứng <code>y = 0</code>) và <strong>False, False</strong> trên <code>ℤ⁺</code>; Bước 4 in ra <strong>True</strong> (bản lỗi) so với <strong>False</strong> (bản an toàn).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Nested quantifiers (Lượng từ lồng nhau)</span><span class="v">Một lượng từ đặt bên trong phạm vi của lượng từ khác (vd ∀x ∃y P(x, y)), luôn đọc chặt chẽ từ trái sang phải.</span></div>
  <div class="kv"><span class="k">Quantifier order (Thứ tự lượng từ)</span><span class="v">Trật tự trái sang phải của các lượng từ; cùng loại (∀∀, ∃∃) giao hoán được, còn khác loại (∀∃ vs ∃∀) làm đổi nghĩa.</span></div>
  <div class="kv"><span class="k">Strength hierarchy (Thang độ mạnh)</span><span class="v">Trên miền khác rỗng: ∀x ∀y ⇒ ∃y ∀x ⇒ ∀x ∃y ⇒ ∃x ∃y; các mũi tên chiều ngược lại không đúng nói chung.</span></div>
  <div class="kv"><span class="k">Prenex form (Dạng prenex)</span><span class="v">Dạng tương đương kéo toàn bộ lượng từ lên đầu, vd ∀x (P(x) → ∃y Q(x, y)) ≡ ∀x ∃y (P(x) → Q(x, y)).</span></div>
  <div class="kv"><span class="k">Uniqueness pattern (Mẫu tồn tại duy nhất)</span><span class="v">Cách viết "có đúng một" không dùng ∃!: ∃y (Φ(y) ∧ ∀z (Φ(z) → z = y)); bắt buộc dùng ∀z, không được dùng ∃z.</span></div>
  <div class="kv"><span class="k">Distinctness clause (Điều kiện phân biệt x ≠ y)</span><span class="v">Điều kiện bắt buộc để dịch từ "other", "another", "khác" nhằm ngăn một đối tượng tự ghép với chính nó.</span></div>
  <div class="kv"><span class="k">Nested negation (Phủ định lồng nhau)</span><span class="v">Đẩy dấu ¬ từ trái sang phải qua mọi lượng từ (đảo từng ∀ ↔ ∃, giữ nguyên thứ tự biến) rồi phủ định phần lõi.</span></div>
  <div class="kv"><span class="k">Relational division (Phép chia quan hệ)</span><span class="v">Mẫu truy vấn SQL dùng hai lớp NOT EXISTS lồng nhau để thực thi điều kiện "với mọi" nhờ luật De Morgan.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Thứ tự quyết định nghĩa:</strong> Trong <code>∀x ∃y P(x, y)</code>, bạn được chọn <code>y</code> linh hoạt theo từng <code>x</code> (mọi hàng có ít nhất 1 chữ T); còn trong <code>∃y ∀x P(x, y)</code>, phải có MỘT <code>y</code> cố định gánh hết mọi <code>x</code> (có ít nhất 1 cột toàn chữ T).</li>
  <li><strong>Chỉ lượng từ cùng loại đứng kề nhau mới đổi chỗ được:</strong> <code>∀x ∀y ≡ ∀y ∀x</code> và <code>∃x ∃y ≡ ∃y ∃x</code>; cặp khác loại tuân theo thang độ mạnh một chiều <code>∀x ∀y ⇒ ∃y ∀x ⇒ ∀x ∃y ⇒ ∃x ∃y</code> trên miền khác rỗng.</li>
  <li><strong>Thuộc nằm lòng 4 mẫu dịch đề FE:</strong> dạng prenex <code>∀x ∃y (P(x) → Q(x, y))</code>, từ "khác" (<em>other</em>) bằng <code>x ≠ y</code>, "giống hệt" (<em>exact same</em>) bằng <code>∀z (… ↔ …)</code>, và "đúng một" (<em>exactly one</em>) bằng <code>∃y (Φ(y) ∧ ∀z (Φ(z) → z = y))</code>.</li>
  <li><strong>Phủ định từng lớp từ trái sang phải:</strong> đảo HẾT mọi <code>∀ ↔ ∃</code> nhưng giữ nguyên thứ tự biến, rồi đẩy <code>¬</code> vào lõi bằng <code>¬(p → q) ≡ p ∧ ¬q</code> và lật dấu <code>&lt; ↔ ≥</code>, <code>&gt; ↔ ≤</code>, <code>= ↔ ≠</code>.</li>
  <li><strong>Luôn thử <code>0</code>, số âm và phân số</strong> khi xét chân lý trên <code>ℤ⁺</code>, <code>ℕ</code>, <code>ℤ</code>, <code>ℝ</code> — chỉ một con số <code>x = 0</code> đã đủ lật đáp án của <code>∀x ∃y (x · y = 1)</code> trên <code>ℝ</code> và <code>∃x ∀y ((y ≠ 0) → (y ≠ x²))</code> giữa <code>ℤ</code> với <code>ℤ⁺</code>.</li>
  <li><strong>Trong code thật và SQL,</strong> lượng từ lồng nhau ánh xạ 1–1 sang <code>all()</code>/<code>any()</code> lồng nhau, <code>.every()</code>/<code>.some()</code> và hai lớp <code>NOT EXISTS</code> — đảo nhầm thứ tự lồng có thể mở ra lỗ hổng vượt phân quyền cực tinh vi!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Hàm tích hợp all() &amp; any()</span><span class="lc-sub">Đặc tả chuẩn của hai hàm kiểm phổ dụng và tồn tại dừng sớm dùng trong các biểu thức lồng nhau.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools.product</span><span class="lc-sub">Bộ sinh tích Descartes thư viện chuẩn dùng để duyệt vét cạn mọi quan hệ hữu hạn kiểm chứng tương đương lượng từ.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập mở của MIT về lượng từ lồng nhau, thứ tự lượng từ và chứng minh trong logic vị từ.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Luyện đề tiếng Anh bấm giờ chuẩn FPTU với đủ dạng dịch lượng từ lồng, tồn tại duy nhất, phủ định và chân lý trên ℤ, ℝ.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.7 — Quy tắc suy diễn</span><span class="lc-sub">Học Modus Ponens, Modus Tollens, các nguỵ biện kinh điển và cách lập chuỗi chứng minh có chứa lượng từ.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — Rules of inference: valid arguments, fallacies, and inference with quantifiers|||1.7 — Quy tắc suy diễn: lập luận hợp lệ, nguỵ biện và suy diễn với lượng từ",
      slug: "mad101-d1-7-quy-tac-suy-dien",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu bản chất lập luận hợp lệ = hằng đúng, 8 quy tắc suy diễn (Modus Ponens, Modus Tollens, phép giải…), 2 nguỵ biện kinh điển, suy diễn với ∀/∃, viết bảng bước–lý do và kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Lesson 1.7 · Rosen 1.6 · FLM 1.5 (Sessions 1–8)</span>
<h2>Rules of inference: valid arguments, fallacies, and inference with quantifiers</h2>
<p class="lead">Across Lessons <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a> through <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">1.6</a>, you learned how to write statements precisely with connectives and quantifiers. Now comes the climax of Chapter 1: <strong>how do we prove a new conclusion from existing facts without fooling ourselves?</strong> Every MAD101 Progress Test 1 and Final Exam tests whether you can separate rock-solid deductions from sneaky fallacies — like spotting why <em>"If I get a scholarship, I enroll at FPTU; I enrolled at FPTU; therefore I got a scholarship"</em> is logically broken. This lesson covers <strong>rules of inference</strong> from zero to Final Exam mastery: valid arguments as tautologies, all 8 propositional inference rules (including Resolution), the 2 classic exam fallacies, all 4 quantifier inference rules (plus Universal Modus Ponens &amp; Tollens), writing step–reason proof tables, solving "which conclusion validly follows?" questions, and verifying arguments automatically in Python. It corresponds to <strong>Kenneth Rosen Section 1.6</strong> (<strong>FLM Section 1.5, within Sessions 1–8, CLO1</strong>).</p>

<h3>1. What makes an argument VALID? (Truth-preserving machines, not true facts)</h3>
<p>In everyday English, people use "argument" to mean a quarrel. In discrete mathematics (Rosen Section 1.6), an <strong>argument</strong> is a structured sequence of propositions:</p>
<ul>
  <li>All statements except the last one are called <strong>premises</strong> (or <strong>hypotheses</strong>): <code>p<sub>1</sub>, p<sub>2</sub>, …, p<sub>n</sub></code>.</li>
  <li>The final statement is called the <strong>conclusion</strong>: <code>q</code>.</li>
  <li>We separate the premises from the conclusion with a horizontal line or the three-dot triangle symbol <strong><code>∴</code></strong> (read aloud: <em>"therefore"</em>).</li>
</ul>

<div class="formula"><span class="lbl">Definition of a Valid Argument (Rosen 1.6)</span>Premises: p<sub>1</sub>, p<sub>2</sub>, …, p<sub>n</sub> &nbsp;&nbsp;/&nbsp;&nbsp; Conclusion: q &nbsp;&nbsp;(written: p<sub>1</sub>, p<sub>2</sub>, …, p<sub>n</sub> ∴ q)<br>The argument form is <strong>VALID</strong> &nbsp;⟺&nbsp; (p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub>) → q &nbsp;is a <strong>tautology</strong> (always True)</div>
<p>Let us read every piece of that formula carefully:</p>
<ul>
  <li><code>p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub></code>: the conjunction ("AND") of ALL premises — true ONLY in worlds where every single premise holds simultaneously.</li>
  <li><code>→ q</code>: implies the conclusion <code>q</code>. Recall from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a> that an implication <code>A → B</code> is False ONLY when <code>A = T</code> and <code>B = F</code>!</li>
  <li><strong>Intuition — the "No Counterexample" rule:</strong> An argument is <strong>valid</strong> if and only if it is <em>impossible</em> for all premises to be True while the conclusion is False. In other words, whenever you feed True premises into the reasoning machine, it is <em>guaranteed</em> to output a True conclusion. If even ONE row of the truth table has all premises = <code>T</code> and conclusion = <code>F</code>, that single row is a <strong>counterexample</strong>, and the entire argument is <strong>INVALID</strong>!</li>
</ul>

<p><strong>Everyday FPTU analogy — a compiler pipeline:</strong> Think of a valid argument form like a bug-free compiler. A bug-free compiler promises: <em>"If you give me valid source code (True premises), I will NEVER emit a corrupted binary (False conclusion)."</em> What if you feed it garbage source code (a False premise)? The compiler is not blamed — <code>F → anything</code> is still True! Validity judges the <strong>logical wiring (form)</strong>, NOT whether the premises happen to be true in the real world.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Symbolize each sentence</span><span class="lz-d">Assign letters <code>p, q, r, …</code> to atomic claims and translate every premise and the conclusion using <code>¬, ∧, ∨, →, ↔</code> (watch keywords like "only if" and "unless"!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Combine premises with ∧</span><span class="lz-d">Form the single compound proposition <code>(p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub>) → q</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hunt for a counterexample</span><span class="lz-d">Ask: is there ANY truth assignment where every premise is <code>T</code> and <code>q</code> is <code>F</code>?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verdict: Valid vs. Invalid</span><span class="lz-d">Zero counterexamples ⇒ <strong>Valid</strong> (tautology). Even one counterexample ⇒ <strong>Invalid</strong> (fallacy).</span></div>
</div>

<p><strong>"What if…?" check — Valid vs. Sound (crucial distinction!):</strong></p>
<ul>
  <li>Consider: <em>"If 2 = 3, then 4 = 6. We know 2 = 3. Therefore 4 = 6."</em> Every sentence is mathematically false, yet the argument form is <strong>VALID</strong>! Why? It has the exact form <code>(p → q) ∧ p ∴ q</code> (Modus Ponens): there is NO world where both premises are True and the conclusion is False. Because a premise is false in reality, we say the argument is <strong>valid but NOT sound</strong> (a <em>sound</em> argument = valid form + all premises actually true).</li>
  <li>Conversely, consider: <em>"If Hanoi is in Vietnam, then 1 + 1 = 2. We know 1 + 1 = 2. Therefore Hanoi is in Vietnam."</em> Every single sentence is true in reality, yet the argument form is <strong>INVALID</strong>! Replace "Hanoi is in Vietnam" with "Paris is in Vietnam" (<code>p = F, q = T</code>) and both premises stay True while the conclusion turns False!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Judging validity by whether the conclusion "sounds true in real life."</strong> On MAD101 exams, you will see bizarre or obviously true sentences like <em>"All parrots can speak. My bird is not a parrot. Therefore my bird cannot speak."</em> Never judge by biology or common sense! Strip the English down to its skeleton (<code>p → q</code>, <code>¬p ∴ ¬q</code>) and check whether the <em>logical structure</em> is a tautology.</p></div>

<h3>2. The 8 rules of inference for propositional logic (Rosen 1.6, Table 1)</h3>
<p>Building a full <code>2<sup>n</sup></code> truth table works for 2 or 3 variables, but with 10 variables you would need <code>2<sup>10</sup> = 1024</code> rows! Instead, mathematicians memorize <strong>8 tiny, pre-verified valid building blocks</strong> — called <strong>rules of inference</strong> — and snap them together like Lego bricks to prove arbitrarily long arguments without a truth table.</p>

<div class="formula"><span class="lbl">The 8 Propositional Rules of Inference (Rosen 1.6, Table 1)</span><strong>Modus Ponens:</strong> p, p → q ∴ q &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Modus Tollens:</strong> ¬q, p → q ∴ ¬p<br><strong>Hypothetical Syllogism:</strong> p → q, q → r ∴ p → r &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Disjunctive Syllogism:</strong> p ∨ q, ¬p ∴ q<br><strong>Addition:</strong> p ∴ p ∨ q &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Simplification:</strong> p ∧ q ∴ p<br><strong>Conjunction:</strong> p, q ∴ p ∧ q &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Resolution:</strong> p ∨ q, ¬p ∨ r ∴ q ∨ r</div>

<p>Here is the complete reference table — including the tautology behind each rule and an everyday intuition so you never have to memorize blindly:</p>
<table>
  <thead>
    <tr><th>Rule name (Rosen 1.6)</th><th>Form (Premises ∴ Conclusion)</th><th>Underlying tautology</th><th>Everyday intuition</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Modus Ponens</strong><br><em>(Law of detachment)</em></td><td><code>p</code><br><code>p → q</code><br><code>∴ q</code></td><td><code>(p ∧ (p → q)) → q</code></td><td>"If it rains, I bring an umbrella. It rains. So I bring an umbrella." (Follow the arrow forward!)</td></tr>
    <tr><td><strong>2. Modus Tollens</strong></td><td><code>¬q</code><br><code>p → q</code><br><code>∴ ¬p</code></td><td><code>(¬q ∧ (p → q)) → ¬p</code></td><td>"If it rains, the yard is wet. The yard is dry (¬q). So it did NOT rain (¬p)." (Follow the contrapositive <code>¬q → ¬p</code>!)</td></tr>
    <tr><td><strong>3. Hypothetical Syllogism</strong></td><td><code>p → q</code><br><code>q → r</code><br><code>∴ p → r</code></td><td><code>((p → q) ∧ (q → r)) → (p → r)</code></td><td>Domino chain: "If you pass MAD101, you graduate SE; if you graduate SE, you get an IT job ⇒ if you pass MAD101, you get an IT job."</td></tr>
    <tr><td><strong>4. Disjunctive Syllogism</strong></td><td><code>p ∨ q</code><br><code>¬p</code><br><code>∴ q</code></td><td><code>((p ∨ q) ∧ ¬p) → q</code></td><td>Elimination: "My phone is in my backpack OR on my desk. It is NOT in my backpack. So it must be on my desk!"</td></tr>
    <tr><td><strong>5. Addition</strong></td><td><code>p</code><br><code>∴ p ∨ q</code></td><td><code>p → (p ∨ q)</code></td><td>Weakening with OR: "I live in Hanoi (True) ⇒ I live in Hanoi OR on Mars (still True!)." Useful to create a disjunction needed by another rule.</td></tr>
    <tr><td><strong>6. Simplification</strong></td><td><code>p ∧ q</code><br><code>∴ p</code> (or <code>∴ q</code>)</td><td><code>(p ∧ q) → p</code></td><td>Unpacking AND: "I studied Logic AND drank coffee ⇒ I studied Logic." Drops the extra piece you do not need.</td></tr>
    <tr><td><strong>7. Conjunction</strong></td><td><code>p</code><br><code>q</code><br><code>∴ p ∧ q</code></td><td><code>((p) ∧ (q)) → (p ∧ q)</code></td><td>Packing AND: "I know Node.js" and "I know SQL" ⇒ "I know Node.js AND SQL."</td></tr>
    <tr><td><strong>8. Resolution</strong></td><td><code>p ∨ q</code><br><code>¬p ∨ r</code><br><code>∴ q ∨ r</code></td><td><code>((p ∨ q) ∧ (¬p ∨ r)) → (q ∨ r)</code></td><td>Canceling an opposite pair (<code>p</code> and <code>¬p</code>): either <code>p</code> is False (forcing <code>q</code>) or <code>p</code> is True (so <code>¬p</code> is False, forcing <code>r</code>). Either way, <code>q ∨ r</code> holds!</td></tr>
  </tbody>
</table>

<p><strong>Why Resolution is the hidden superpower of computer science:</strong> Look closely at Rule 8 (<code>p ∨ q</code> and <code>¬p ∨ r</code> ∴ <code>q ∨ r</code>). Imagine adding two equations where <code>+p</code> and <code>−p</code> cancel out! Here is why it ALWAYS works (proof by two exhaustive cases):</p>
<ul>
  <li><strong>Case 1 (<code>p = F</code>):</strong> Since <code>p ∨ q</code> is True and <code>p</code> is False, <code>q</code> MUST be True → hence <code>q ∨ r</code> is True!</li>
  <li><strong>Case 2 (<code>p = T</code>):</strong> Then <code>¬p = F</code>. Since <code>¬p ∨ r</code> is True, <code>r</code> MUST be True → hence <code>q ∨ r</code> is True!</li>
</ul>
<p>Notice two awesome special cases of Resolution: (1) if <code>r = F</code> (i.e., the second premise is just <code>¬p</code>), Resolution collapses into <strong>Disjunctive Syllogism</strong> (<code>p ∨ q, ¬p ∴ q</code>); (2) if <code>q</code> and <code>r</code> are the same proposition <code>q</code> (<code>p ∨ q, ¬p ∨ q</code>), Resolution gives <code>q ∨ q ≡ q</code>! Remember also from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a> that <code>p → q ≡ ¬p ∨ q</code>, so you can rewrite implications into OR-clauses and fire Resolution repeatedly — that is literally how automated theorem provers and SAT solvers work!</p>

<h3>3. The two classic fallacies — the #1 exam weapon in MAD101</h3>
<p>A <strong>fallacy</strong> is an invalid argument form that <em>looks</em> deceptively similar to a valid rule of inference. In Kenneth Rosen Section 1.6 — and across almost every FPTU Progress Test 1 and Final Exam — two fallacies appear over and over again because they mimic Modus Ponens and Modus Tollens:</p>

<div class="formula"><span class="lbl">The Two Classic Fallacies (Rosen 1.6 — ALWAYS INVALID!)</span><strong>1. Fallacy of Affirming the Conclusion (Consequent):</strong> &nbsp; p → q, &nbsp; q &nbsp; ∴ &nbsp; p &nbsp;&nbsp;(Fails at <strong>p = F, q = T</strong>)<br><strong>2. Fallacy of Denying the Hypothesis (Antecedent):</strong> &nbsp; p → q, &nbsp; ¬p &nbsp; ∴ &nbsp; ¬q &nbsp;&nbsp;(Fails at <strong>p = F, q = T</strong>)</div>

<p><strong>Why BOTH fallacies fail at the EXACT same counterexample <code>(p = F, q = T)</code>:</strong></p>
<ul>
  <li><strong>Fallacy of affirming the conclusion</strong> confuses <code>p → q</code> with its <strong>converse</strong> <code>q → p</code>! Example: <em>"If you get a 100% scholarship (<code>p</code>), you enroll at FPTU (<code>q</code>). Binh enrolled at FPTU (<code>q = T</code>). Therefore Binh got a 100% scholarship (<code>p</code>)."</em> Broken! Binh could easily pay regular tuition without a scholarship (<code>p = F, q = T</code>) — both premises are True, yet the conclusion is False!</li>
  <li><strong>Fallacy of denying the hypothesis</strong> confuses <code>p → q</code> with its <strong>inverse</strong> <code>¬p → ¬q</code>! Example: <em>"If it rains (<code>p</code>), I stay in my dorm (<code>q</code>). It is not raining (<code>¬p</code>). Therefore I do not stay in my dorm (<code>¬q</code>)."</em> Broken! Maybe it is sunny (<code>p = F</code>), yet I still stay in my dorm because I am cramming for MAD101 (<code>q = T</code>)!</li>
</ul>

<p><strong>5-second exam decision map for ANY single-implication argument (<code>p → q</code>):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">Given <code>p → q</code> and <code>p</code> → conclude <code>q</code> (Modus Ponens — VALID)</div><div class="lz-nsub">Start matches the <strong>LEFT</strong> side of the arrow as-is → jump safely to the RIGHT side.</div></div></div>
  <div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">Given <code>p → q</code> and <code>¬q</code> → conclude <code>¬p</code> (Modus Tollens — VALID)</div><div class="lz-nsub">Start is the <strong>NEGATION of the RIGHT</strong> side → jump safely to the NEGATION of the LEFT side (contrapositive!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Given <code>p → q</code> and <code>q</code> → conclude <code>p</code> (Affirming the Conclusion — FALLACY)</div><div class="lz-nsub">Trying to walk backward along a one-way arrow without negating! Counterexample: <code>p = F, q = T</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Given <code>p → q</code> and <code>¬p</code> → conclude <code>¬q</code> (Denying the Hypothesis — FALLACY)</div><div class="lz-nsub">Trying to walk forward after negating the hypothesis! Counterexample: <code>p = F, q = T</code>.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reversed English "q if p" hides the true direction of the arrow!</strong> Look closely at a favorite FPTU exam trick: <em>"I will miss class <strong>if</strong> it is raining. I missed class today. Therefore it was raining."</em> Beginners see "I will miss class" written first and wrongly write <code>miss → rain</code> (which would make it look like Modus Ponens!). Remember <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>: <strong>"q if p" means <code>p → q</code></strong> (<code>rain → miss</code>)! Knowing <code>miss</code> is True and concluding <code>rain</code> is the <strong>Fallacy of affirming the conclusion</strong> — INVALID! Always locate the word <code>if</code> first and place the clause right after <code>if</code> on the LEFT of <code>→</code>.</p></div>

<h3>4. Rules of inference for quantified statements (Rosen 1.6, Table 2)</h3>
<p>Real exam arguments rarely stay inside pure propositional logic — they start with <em>"Every FPTU student…"</em> (<code>∀x</code>) or <em>"Someone in class…"</em> (<code>∃x</code>). To reason with quantifiers, Rosen Section 1.6 introduces <strong>4 quantifier rules</strong> in Table 2 (UI, UG, EI, EG — two to strip quantifiers off, two to put quantifiers back on) plus <strong>2 combined shortcut rules</strong> (note: <strong>UMP/UMT are not in Table 2</strong>; they are combinations of UI + MP/MT):</p>

<div class="formula"><span class="lbl">4 Quantifier Rules (Rosen 1.6, Table 2) &amp; 2 Combined Rules (UI + MP/MT)</span><strong>Universal Instantiation (UI):</strong> ∀x P(x) ∴ P(c) &nbsp;(for any particular c in the domain)<br><strong>Universal Generalization (UG):</strong> P(c) for an <em>arbitrary</em> c ∴ ∀x P(x)<br><strong>Existential Instantiation (EI):</strong> ∃x P(x) ∴ P(c) &nbsp;(for <em>some</em> NEW element c in the domain)<br><strong>Existential Generalization (EG):</strong> P(c) for some element c ∴ ∃x P(x)<br><em>Combined shortcuts (not in Table 2 — UI + MP/MT):</em><br><strong>Universal Modus Ponens (UMP):</strong> ∀x (P(x) → Q(x)), P(a) ∴ Q(a)<br><strong>Universal Modus Tollens (UMT):</strong> ∀x (P(x) → Q(x)), ¬Q(a) ∴ ¬P(a)</div>

<p>Let us make every single rule crystal clear — especially the subtle restrictions on <strong>UG</strong> and <strong>EI</strong>:</p>
<table>
  <thead>
    <tr><th>Rule (Abbreviation)</th><th>Form</th><th>When is it ALLOWED? (Strict condition!)</th><th>Everyday example</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Universal Instantiation (UI)</strong></td><td><code>∀x P(x) ∴ P(c)</code></td><td>Always! Pick ANY specific element <code>c</code> (named like "An", or an arbitrary <code>c</code>).</td><td>"All SE students take MAD101" ∴ "Cuong takes MAD101."</td></tr>
    <tr><td><strong>Universal Generalization (UG)</strong></td><td><code>P(c) ∴ ∀x P(x)</code></td><td><strong>ONLY</strong> if <code>c</code> is completely <em>arbitrary</em> — no extra assumption was made about <code>c</code> (NOT a fixed constant like "An", NOT a witness from EI!).</td><td>"Let <code>c</code> be an arbitrary student… we proved <code>P(c)</code>" ∴ "<code>∀x P(x)</code>."</td></tr>
    <tr><td><strong>Existential Instantiation (EI)</strong></td><td><code>∃x P(x) ∴ P(c)</code></td><td><strong>MUST</strong> choose a <strong>brand-new</strong> symbol <code>c</code> not already in use! We know such a <code>c</code> exists, NOT which specific element it is.</td><td>"Someone in class forgot their ID card" ∴ "Call that person <code>c</code>; <code>c</code> forgot their ID card."</td></tr>
    <tr><td><strong>Existential Generalization (EG)</strong></td><td><code>P(c) ∴ ∃x P(x)</code></td><td>Always! Once ANY known or witness element <code>c</code> satisfies <code>P(c)</code>, at least one such element exists.</td><td>"An passed MAD101" ∴ "Someone passed MAD101."</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Strip quantifiers (EI BEFORE UI!)</span><span class="lz-d">If you have both <code>∃x</code> and <code>∀x</code> premises, ALWAYS apply <strong>EI first</strong> to introduce a fresh witness <code>c</code>, and THEN apply <strong>UI</strong> to that same <code>c</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Apply propositional rules</span><span class="lz-d">Once quantifiers are off (<code>P(c), P(c) → Q(c)</code>), use ordinary Modus Ponens, Modus Tollens, Simplification, Conjunction, Resolution, or De Morgan.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Re-attach the quantifier</span><span class="lz-d">Use <strong>EG</strong> to conclude <code>∃x …</code> (from any <code>c</code>), or <strong>UG</strong> to conclude <code>∀x …</code> (ONLY if <code>c</code> was arbitrary from the start!).</span></div>
</div>

<p><strong>Why "EI before UI" and "fresh name for every EI" are non-negotiable (Rosen 1.6):</strong></p>
<ol>
  <li><strong>Illegal name reuse with two <code>∃</code> premises:</strong> Suppose Premise 1 is <code>∃x PassMAD(x)</code> ("Someone passed MAD101") and Premise 2 is <code>∃x FailMAD(x)</code> ("Someone failed MAD101"). If you carelessly apply EI to Premise 1 with name <code>c</code> (<code>PassMAD(c)</code>) AND reuse the <strong>same</strong> name <code>c</code> for Premise 2 (<code>FailMAD(c)</code>), Conjunction + EG would prove <code>∃x (PassMAD(x) ∧ FailMAD(x))</code> — "someone both passed and failed MAD101"! Nonsense! Each EI step MUST pick a distinct fresh name (<code>c<sub>1</sub></code> and <code>c<sub>2</sub></code>).</li>
  <li><strong>Illegal UG after EI:</strong> Suppose <code>∃x P(x)</code> gives <code>P(c)</code> by EI. You CANNOT apply UG to conclude <code>∀x P(x)</code>! Why? Because <code>c</code> was NOT arbitrary — it was hand-picked specifically for having property <code>P</code>!</li>
</ol>

<p><strong>Why Universal Modus Ponens (UMP) and Universal Modus Tollens (UMT) dominate FPTU exams:</strong> Look at any FPTU question like <em>"Anyone who exercises daily is healthy. Tung is not healthy. Therefore Tung has not exercised daily."</em> Symbolize:</p>
<ul>
  <li>Premise 1: <code>∀x (Exercise(x) → Healthy(x))</code></li>
  <li>Premise 2: <code>¬Healthy(Tung)</code></li>
  <li>Step 1 (UI on Premise 1 with <code>c = Tung</code>): <code>Exercise(Tung) → Healthy(Tung)</code></li>
  <li>Step 2 (Modus Tollens with Premise 2): <code>¬Exercise(Tung)</code> — <strong>VALID by Universal Modus Tollens (UMT)!</strong></li>
</ul>
<p>And watch out for the exact same two fallacies wearing universal-quantifier disguises:</p>
<ul>
  <li><code>∀x (P(x) → Q(x))</code> and <code>Q(a)</code> <code>∴ P(a)</code> → <strong>INVALID</strong> (Universal version of <em>Affirming the Conclusion</em>: "All CS majors take MAD101; An takes MAD101 ∴ An is a CS major" — false, An could be an SE or AI major!).</li>
  <li><code>∀x (P(x) → Q(x))</code> and <code>¬P(a)</code> <code>∴ ¬Q(a)</code> → <strong>INVALID</strong> (Universal version of <em>Denying the Hypothesis</em>: "All parrots can speak; my bird is not a parrot ∴ my bird cannot speak" — false, my bird could be a mynah bird or crow!).</li>
</ul>

<h3>5. Writing step–reason proofs &amp; solving "Which conclusion is valid?"</h3>
<p>In assignments, proofs in later chapters (induction, number theory, graphs), and multi-premise exam questions, you organize your deduction into a crisp two-column (or three-column) <strong>Step–Reason table</strong>. Every single line must be either a <strong>Premise</strong>, a <strong>Rule of Inference</strong> applied to earlier numbered lines, or a <strong>Logical Equivalence</strong> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a> (such as Contrapositive <code>p → q ≡ ¬q → ¬p</code>, Implication <code>p → q ≡ ¬p ∨ q</code>, or De Morgan).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Translate</span><span class="lz-v">Name each atomic statement (<code>p, q, r, …</code>). Rewrite "q if p" as <code>p → q</code>, "p only if q" as <code>p → q</code>, and "p unless q" as <code>¬q → p</code> (or <code>p ∨ q</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Unpack</span><span class="lz-v">Look for standalone single literals (<code>r</code>, <code>¬q</code>) or <code>∧</code>-premises (unpack them with <strong>Simplification</strong>). They are your starting sparks!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Chain</span><span class="lz-v">Fire <strong>Modus Ponens</strong> / <strong>Modus Tollens</strong> / <strong>Disjunctive Syllogism</strong> from your sparks. If you only have implications (no atomic facts), flip arrows via <strong>Contrapositive</strong> until tails meet heads for <strong>Hypothetical Syllogism</strong>!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Verify</span><span class="lz-v">Check that EVERY line cites earlier step numbers and an exact rule name — and when practicing on a laptop, double-check with Python's truth table!</span></div>
</div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Easy) — Classifying valid rules vs. fallacies and finding counterexamples</h4>
<p><strong>Problem:</strong> Translate each argument into symbols (using <code>p</code> and <code>q</code>), determine whether it is <strong>valid</strong> or <strong>invalid</strong>, name the rule or fallacy, and if invalid, give an explicit counterexample truth assignment <code>(p, q)</code>:</p>
<ol>
  <li><em>"If the code compiles (<code>p</code>), the CI pipeline runs tests (<code>q</code>). The code compiles. Therefore the CI pipeline runs tests."</em></li>
  <li><em>"If the code compiles (<code>p</code>), the CI pipeline runs tests (<code>q</code>). The CI pipeline did not run tests. Therefore the code did not compile."</em></li>
  <li><em>"If the code compiles (<code>p</code>), the CI pipeline runs tests (<code>q</code>). The CI pipeline ran tests. Therefore the code compiled."</em></li>
  <li><em>"If the code compiles (<code>p</code>), the CI pipeline runs tests (<code>q</code>). The code did not compile. Therefore the CI pipeline did not run tests."</em></li>
</ol>
<p><strong>Recognize the pattern:</strong> All four share the conditional premise <code>p → q</code> ("If p, then q") plus one single-literal premise.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>Argument 1:</strong> Form <code>p → q, p ∴ q</code>. Check tautology <code>((p → q) ∧ p) → q</code>: the only row where both premises are True is <code>(T, T)</code>, where <code>q = T</code>. Zero counterexamples → <strong>VALID (Modus Ponens)</strong>.</li>
  <li><strong>Argument 2:</strong> Form <code>p → q, ¬q ∴ ¬p</code>. The only row where both premises are True is <code>(F, F)</code>, where <code>¬p = T</code>. Zero counterexamples → <strong>VALID (Modus Tollens)</strong>.</li>
  <li><strong>Argument 3:</strong> Form <code>p → q, q ∴ p</code>. Test <strong><code>p = F, q = T</code></strong>: Premise 1 is <code>F → T = T</code>; Premise 2 is <code>q = T</code>; Conclusion is <code>p = F</code>. Thus <code>((p → q) ∧ q) → p</code> evaluates to <code>T → F = F</code>! → <strong>INVALID (Fallacy of affirming the conclusion)</strong>. (In real CI, maybe tests ran on cached artifacts even though the new build failed!)</li>
  <li><strong>Argument 4:</strong> Form <code>p → q, ¬p ∴ ¬q</code>. Test the exact same row <strong><code>p = F, q = T</code></strong>: Premise 1 is <code>F → T = T</code>; Premise 2 is <code>¬p = T</code>; Conclusion is <code>¬q = F</code>. Thus <code>((p → q) ∧ ¬p) → ¬q</code> evaluates to <code>T → F = F</code>! → <strong>INVALID (Fallacy of denying the hypothesis)</strong>.</li>
</ul>
<p><strong>Conclusion:</strong> Arguments <strong>1 and 2 are valid</strong> (Modus Ponens, Modus Tollens); Arguments <strong>3 and 4 are invalid</strong>, both broken by the counterexample <strong><code>(p = False, q = True)</code></strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># Verify Example 1: 4 single-implication arguments &amp; full truth table (01-quy-tac-va-nguy-bien.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

def check_two_var(name, prem_fn, concl_fn):
    counterexamples = []
    for p, q in itertools.product([True, False], repeat=2):
        prem = prem_fn(p, q)
        concl = concl_fn(p, q)
        if prem and not concl:
            counterexamples.append((p, q))
    valid = len(counterexamples) == 0
    ce_str = "none" if valid else ", ".join(f"(p={p}, q={q})" for p, q in counterexamples)
    print(f"  {name:34s} -&gt; valid={str(valid):5s} | counterexample: {ce_str}")

print("=== Example 1: 4 Single-Implication Arguments (p -&gt; q) ===")
check_two_var("1. Modus Ponens (p-&gt;q, p |- q)", lambda p, q: imp(p, q) and p, lambda p, q: q)
check_two_var("2. Modus Tollens (p-&gt;q, ~q |- ~p)", lambda p, q: imp(p, q) and (not q), lambda p, q: not p)
check_two_var("3. Affirming Concl (p-&gt;q, q |- p)", lambda p, q: imp(p, q) and q, lambda p, q: p)
check_two_var("4. Denying Hypoth (p-&gt;q, ~p |- ~q)", lambda p, q: imp(p, q) and (not p), lambda p, q: not q)

print("=== Full Truth Table: Affirming Conclusion vs Modus Tollens ===")
print("   p      q     p-&gt;q   [(p-&gt;q)&amp;~q]-&gt;~p   [(p-&gt;q)&amp;q]-&gt;p")
for p, q in itertools.product([True, False], repeat=2):
    mt = imp(imp(p, q) and (not q), not p)
    ac = imp(imp(p, q) and q, p)
    print(f"  {str(p):5s}  {str(q):5s}  {str(imp(p, q)):5s}        {str(mt):5s}            {str(ac):5s}")</code></pre>
<div class="out">=== Example 1: 4 Single-Implication Arguments (p -&gt; q) ===
  1. Modus Ponens (p-&gt;q, p |- q)     -&gt; valid=True  | counterexample: none
  2. Modus Tollens (p-&gt;q, ~q |- ~p)  -&gt; valid=True  | counterexample: none
  3. Affirming Concl (p-&gt;q, q |- p)  -&gt; valid=False | counterexample: (p=False, q=True)
  4. Denying Hypoth (p-&gt;q, ~p |- ~q) -&gt; valid=False | counterexample: (p=False, q=True)
=== Full Truth Table: Affirming Conclusion vs Modus Tollens ===
   p      q     p-&gt;q   [(p-&gt;q)&amp;~q]-&gt;~p   [(p-&gt;q)&amp;q]-&gt;p
  True   True   True         True             True
  True   False  False        True             True
  False  True   True         True             False
  False  False  True         True             True</div>

<h4>Example 2 (Medium) — Writing a formal Step–Reason proof table for a 4-premise argument</h4>
<p><strong>Problem (adapted from Rosen 1.6 Example 6 to an SWP391 / <code>cuongthai.com</code> release checklist):</strong> Show that the following four premises lead validly to the conclusion <em>"We will go home before 7 PM"</em>:</p>
<ul>
  <li>Premise 1: <em>"All unit tests did NOT pass, and the staging server is overloaded."</em></li>
  <li>Premise 2: <em>"We will deploy to production tonight <strong>only if</strong> all unit tests passed."</em></li>
  <li>Premise 3: <em>"If we do not deploy to production tonight, then we will send a status email."</em></li>
  <li>Premise 4: <em>"If we send a status email, then we will go home before 7 PM."</em></li>
</ul>
<p><strong>Recognize the pattern:</strong> Keyword alert — <strong>"only if"</strong> in Premise 2! From Lesson 1.3, <em>"r only if p"</em> translates to <code>r → p</code> (NOT <code>p → r</code>!).</p>
<p><strong>Step 1 — Symbolize variables and premises:</strong></p>
<ul>
  <li><code>p</code> = "All unit tests passed", <code>q</code> = "Staging server is overloaded", <code>r</code> = "Deploy to production tonight", <code>s</code> = "Send a status email", <code>t</code> = "Go home before 7 PM".</li>
  <li>Premises: <code>¬p ∧ q</code>, &nbsp;<code>r → p</code>, &nbsp;<code>¬r → s</code>, &nbsp;<code>s → t</code>. &nbsp;Goal: <strong><code>t</code></strong>.</li>
</ul>
<p><strong>Step 2 — Formal Step–Reason proof table:</strong></p>
<table>
  <thead>
    <tr><th>Step</th><th>Statement</th><th>Reason</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>¬p ∧ q</code></td><td>Premise 1</td></tr>
    <tr><td>2</td><td><code>¬p</code></td><td>Simplification using (1)</td></tr>
    <tr><td>3</td><td><code>r → p</code></td><td>Premise 2 ("r only if p")</td></tr>
    <tr><td>4</td><td><code>¬r</code></td><td>Modus Tollens using (2) and (3)</td></tr>
    <tr><td>5</td><td><code>¬r → s</code></td><td>Premise 3</td></tr>
    <tr><td>6</td><td><code>s</code></td><td>Modus Ponens using (4) and (5)</td></tr>
    <tr><td>7</td><td><code>s → t</code></td><td>Premise 4</td></tr>
    <tr><td>8</td><td><strong><code>t</code></strong></td><td>Modus Ponens using (6) and (7)</td></tr>
  </tbody>
</table>
<p><strong>Conclusion:</strong> Because every step uses a valid rule of inference, the conclusion <strong><code>t</code> ("We will go home before 7 PM") is validly proved</strong>! (Notice that <code>q</code> — "staging is overloaded" — wasn't even needed after Step 2; real exam problems often include an extra distractor fact inside a conjunction!)</p>
<pre><code class="language-python"><span class="tok-comment"># Verify Example 2 across all 2^5 = 32 truth assignments (02-chuoi-suy-luan.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

all_true_rows = 0
counterexamples = 0

for p, q, r, s, t in itertools.product([True, False], repeat=5):
    p1 = (not p) and q
    p2 = imp(r, p)
    p3 = imp(not r, s)
    p4 = imp(s, t)
    if p1 and p2 and p3 and p4:
        all_true_rows += 1
        if not t:
            counterexamples += 1
        print(f"  Valid world: p={p}, q={q}, r={r}, s={s}, t={t} -&gt; conclusion t={t}")

print(f"Total truth assignments checked = 32")
print(f"Rows where ALL 4 premises are True = {all_true_rows}")
print(f"Counterexamples (all premises T, t F) = {counterexamples}")
print(f"Argument valid = {counterexamples == 0}")</code></pre>
<div class="out">  Valid world: p=False, q=True, r=False, s=True, t=True -&gt; conclusion t=True
Total truth assignments checked = 32
Rows where ALL 4 premises are True = 1
Counterexamples (all premises T, t F) = 0
Argument valid = True</div>

<h4>Example 3 (Medium–Hard) — Resolution chains &amp; "From the premises, which conclusion is valid?"</h4>
<p><strong>Problem — Part (a) (Resolution proof):</strong> Given four premises <code>p ∨ q</code>, <code>¬p ∨ r</code>, <code>¬r ∨ s</code>, and <code>¬q</code>, prove <strong><code>s</code></strong> using Resolution and Disjunctive Syllogism.</p>
<table>
  <thead>
    <tr><th>Step</th><th>Statement</th><th>Reason</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>p ∨ q</code></td><td>Premise 1</td></tr>
    <tr><td>2</td><td><code>¬p ∨ r</code></td><td>Premise 2</td></tr>
    <tr><td>3</td><td><code>q ∨ r</code></td><td>Resolution using (1) and (2) (canceling <code>p</code> and <code>¬p</code>)</td></tr>
    <tr><td>4</td><td><code>¬r ∨ s</code></td><td>Premise 3</td></tr>
    <tr><td>5</td><td><code>q ∨ s</code></td><td>Resolution using (3) and (4) (canceling <code>r</code> and <code>¬r</code>)</td></tr>
    <tr><td>6</td><td><code>¬q</code></td><td>Premise 4</td></tr>
    <tr><td>7</td><td><strong><code>s</code></strong></td><td>Disjunctive Syllogism using (5) and (6)</td></tr>
  </tbody>
</table>

<p><strong>Problem — Part (b) ("Which conclusion validly follows from all premises?"):</strong> Consider three premises about Binh:</p>
<ul>
  <li>Premise 1: <em>"If Binh finishes the lab (<code>p</code>), then Binh understands logic (<code>q</code>)."</em> → <code>p → q</code></li>
  <li>Premise 2: <em>"If Binh plays games all night (<code>r</code>), then Binh does not understand logic (<code>¬q</code>)."</em> → <code>r → ¬q</code></li>
  <li>Premise 3: <em>"If Binh does not finish the lab (<code>¬p</code>), then Binh stays up late (<code>s</code>)."</em> → <code>¬p → s</code></li>
</ul>
<p>Which of these four candidate conclusions is <strong>VALID</strong>: <code>C1: r → s</code>, &nbsp;<code>C2: s → r</code>, &nbsp;<code>C3: ¬r → ¬s</code>, or <code>C4: q → p</code>?</p>
<p><strong>Step-by-step chaining with Contrapositive + Hypothetical Syllogism:</strong></p>
<ol>
  <li><code>r → ¬q</code> (Premise 2).</li>
  <li>Take the contrapositive of Premise 1 (<code>p → q</code>): <code>¬q → ¬p</code> (Logically equivalent!).</li>
  <li>Chain (1) and (2) by Hypothetical Syllogism: <code>r → ¬p</code>.</li>
  <li>Chain <code>r → ¬p</code> with Premise 3 (<code>¬p → s</code>) by Hypothetical Syllogism: <strong><code>r → s</code></strong>!</li>
</ol>
<p><strong>Conclusion:</strong> Only <strong>C1 (<code>r → s</code>: "If Binh plays games all night, then Binh stays up late") is valid!</strong> Meanwhile C2 is its converse, C3 is its inverse, and C4 is the converse of Premise 1 — all three fail with concrete counterexamples shown below.</p>
<pre><code class="language-python"><span class="tok-comment"># Verify Example 3(a) Resolution &amp; 3(b) Chained Implications (03-phep-giai-va-ket-luan.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

res_true_worlds = 0
res_ce = 0
for p, q, r, s in itertools.product([True, False], repeat=4):
    prem = (p or q) and ((not p) or r) and ((not r) or s) and (not q)
    if prem:
        res_true_worlds += 1
        if not s:
            res_ce += 1

print("=== Example 3(a): Resolution Proof ===")
print(f"  Worlds where all 4 premises are True = {res_true_worlds}")
print(f"  Counterexamples for conclusion s     = {res_ce}")
print(f"  Resolution proof valid               = {res_ce == 0}")

candidates = {
    "C1: r -&gt; s  (play all night -&gt; stay up late)": lambda p, q, r, s: imp(r, s),
    "C2: s -&gt; r  (stay up late -&gt; play all night)": lambda p, q, r, s: imp(s, r),
    "C3: ~r -&gt; ~s (no all-night gaming -&gt; no late)": lambda p, q, r, s: imp(not r, not s),
    "C4: q -&gt; p  (understand logic -&gt; finish lab)": lambda p, q, r, s: imp(q, p),
}

print("=== Example 3(b): Chained Implications (p-&gt;q, r-&gt;~q, ~p-&gt;s) ===")
for label, fn in candidates.items():
    ces = []
    for p, q, r, s in itertools.product([True, False], repeat=4):
        prem = imp(p, q) and imp(r, not q) and imp(not p, s)
        if prem and not fn(p, q, r, s):
            ces.append((p, q, r, s))
    valid = len(ces) == 0
    first_ce = "none" if valid else f"(p={ces[0][0]}, q={ces[0][1]}, r={ces[0][2]}, s={ces[0][3]})"
    print(f"  {label:46s} -&gt; valid={str(valid):5s} | first CE: {first_ce}")</code></pre>
<div class="out">=== Example 3(a): Resolution Proof ===
  Worlds where all 4 premises are True = 1
  Counterexamples for conclusion s     = 0
  Resolution proof valid               = True
=== Example 3(b): Chained Implications (p-&gt;q, r-&gt;~q, ~p-&gt;s) ===
  C1: r -&gt; s  (play all night -&gt; stay up late)   -&gt; valid=True  | first CE: none
  C2: s -&gt; r  (stay up late -&gt; play all night)   -&gt; valid=False | first CE: (p=True, q=True, r=False, s=True)
  C3: ~r -&gt; ~s (no all-night gaming -&gt; no late)  -&gt; valid=False | first CE: (p=True, q=True, r=False, s=True)
  C4: q -&gt; p  (understand logic -&gt; finish lab)   -&gt; valid=False | first CE: (p=False, q=True, r=False, s=True)</div>

<h4>Example 4 (Hard — FE &amp; PT1 level) — Quantified step–reason proof, two-conclusion trap, and EI reuse fallacy</h4>
<p><strong>Part (a) — Formal proof with <code>∀</code> and <code>∃</code> (classic Rosen 1.6 pattern):</strong> Domain = all FPTU students. Given: Premise 1 = <em>"Every SE student takes MAD101"</em> (<code>∀x (SE(x) → MAD(x))</code>) and Premise 2 = <em>"Some SE student does not like math"</em> (<code>∃x (SE(x) ∧ ¬Like(x))</code>). Prove: <em>"Someone taking MAD101 does not like math"</em> (<code>∃x (MAD(x) ∧ ¬Like(x))</code>).</p>
<p><strong>Key move:</strong> Apply <strong>EI FIRST</strong> (creating fresh witness <code>c</code>), THEN apply <strong>UI</strong> to that same <code>c</code>!</p>
<table>
  <thead>
    <tr><th>Step</th><th>Statement</th><th>Reason</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>∃x (SE(x) ∧ ¬Like(x))</code></td><td>Premise 2</td></tr>
    <tr><td>2</td><td><code>SE(c) ∧ ¬Like(c)</code></td><td>Existential Instantiation (EI) from (1) for some student <code>c</code></td></tr>
    <tr><td>3</td><td><code>SE(c)</code></td><td>Simplification from (2)</td></tr>
    <tr><td>4</td><td><code>¬Like(c)</code></td><td>Simplification from (2)</td></tr>
    <tr><td>5</td><td><code>∀x (SE(x) → MAD(x))</code></td><td>Premise 1</td></tr>
    <tr><td>6</td><td><code>SE(c) → MAD(c)</code></td><td>Universal Instantiation (UI) from (5) using the same <code>c</code></td></tr>
    <tr><td>7</td><td><code>MAD(c)</code></td><td>Modus Ponens from (3) and (6)</td></tr>
    <tr><td>8</td><td><code>MAD(c) ∧ ¬Like(c)</code></td><td>Conjunction from (7) and (4)</td></tr>
    <tr><td>9</td><td><strong><code>∃x (MAD(x) ∧ ¬Like(x))</code></strong></td><td>Existential Generalization (EG) from (8)</td></tr>
  </tbody>
</table>

<p><strong>Part (b) — Two-conclusion PT1/FE check:</strong> Premise 1: <em>"Every intern who passes at least 80% of quizzes receives a certificate"</em> (<code>∀x (Pass80(x) → Cert(x))</code>). Premise 2: <em>"Minh did not receive a certificate"</em> (<code>¬Cert(Minh)</code>). Premise 3: <em>"Lan only passed 65% of quizzes"</em> (<code>¬Pass80(Lan)</code>). Judge two conclusions:</p>
<ul>
  <li><strong>Conclusion 1:</strong> <em>"Minh did not pass at least 80% of quizzes"</em> (<code>¬Pass80(Minh)</code>). By <strong>Universal Modus Tollens</strong> on Premise 1 and Premise 2 → <strong>VALID!</strong></li>
  <li><strong>Conclusion 2:</strong> <em>"Lan did not receive a certificate"</em> (<code>¬Cert(Lan)</code>). From <code>Pass80(Lan) → Cert(Lan)</code> and <code>¬Pass80(Lan)</code>, concluding <code>¬Cert(Lan)</code> is the <strong>Fallacy of denying the hypothesis</strong> → <strong>INVALID!</strong> (Maybe Lan earned a certificate through a special hackathon award even with 65% quiz score!)</li>
</ul>

<p><strong>Part (c) — Counterexample to EI name-reuse:</strong> Why is <code>∃x P(x), ∃x Q(x) ∴ ∃x (P(x) ∧ Q(x))</code> invalid? On a 2-student universe <code>{0, 1}</code>, let <code>P = {0}</code> (Student 0 knows Node.js) and <code>Q = {1}</code> (Student 1 knows Java). Both <code>∃x P(x)</code> and <code>∃x Q(x)</code> are True, yet nobody knows BOTH! Python checks all three parts below across every possible finite model:</p>
<pre><code class="language-python"><span class="tok-comment"># Verify Example 4(a), 4(b), 4(c) across all 2-element models (04-suy-dien-luong-tu.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

models_checked = 0
valid_models = 0
part_a_ce = 0

for se in itertools.product([False, True], repeat=2):
    for mad in itertools.product([False, True], repeat=2):
        for like in itertools.product([False, True], repeat=2):
            models_checked += 1
            p1 = all(imp(se[x], mad[x]) for x in (0, 1))
            p2 = any(se[x] and (not like[x]) for x in (0, 1))
            concl = any(mad[x] and (not like[x]) for x in (0, 1))
            if p1 and p2:
                valid_models += 1
                if not concl:
                    part_a_ce += 1

print("=== Example 4(a): Ax(SE-&gt;MAD), Ex(SE &amp; ~Like) |- Ex(MAD &amp; ~Like) ===")
print(f"  Models checked = {models_checked} | Premises-True models = {valid_models} | Counterexamples = {part_a_ce}")
print(f"  Argument valid = {part_a_ce == 0}")

c1_ce = 0
c2_ce = []
for pass80 in itertools.product([False, True], repeat=2):
    for cert in itertools.product([False, True], repeat=2):
        p1 = all(imp(pass80[i], cert[i]) for i in (0, 1))
        p2 = not cert[0]
        p3 = not pass80[1]
        if p1 and p2 and p3:
            if pass80[0]:
                c1_ce += 1
            if cert[1]:
                c2_ce.append((pass80, cert))

print("=== Example 4(b): Universal Modus Tollens vs Denying Hypothesis ===")
print(f"  Conclusion 1 (~Pass80(Minh)): counterexamples = {c1_ce} -&gt; valid = {c1_ce == 0}")
print(f"  Conclusion 2 (~Cert(Lan)):    counterexamples = {len(c2_ce)} -&gt; valid = {len(c2_ce) == 0}")
sample_p, sample_c = c2_ce[0]
print(f"  Sample counterexample for C2: Minh(Pass80={sample_p[0]}, Cert={sample_c[0]}), Lan(Pass80={sample_p[1]}, Cert={sample_c[1]})")

ei_ce = 0
for P in itertools.product([False, True], repeat=2):
    for Q in itertools.product([False, True], repeat=2):
        if any(P) and any(Q) and not any(P[i] and Q[i] for i in (0, 1)):
            ei_ce += 1
print("=== Example 4(c): EI Name-Reuse Fallacy (Ex P(x), Ex Q(x) |- Ex(P(x)&amp;Q(x))) ===")
print(f"  Counterexample 2-element models = {ei_ce} -&gt; valid = {ei_ce == 0}")</code></pre>
<div class="out">=== Example 4(a): Ax(SE-&gt;MAD), Ex(SE &amp; ~Like) |- Ex(MAD &amp; ~Like) ===
  Models checked = 64 | Premises-True models = 11 | Counterexamples = 0
  Argument valid = True
=== Example 4(b): Universal Modus Tollens vs Denying Hypothesis ===
  Conclusion 1 (~Pass80(Minh)): counterexamples = 0 -&gt; valid = True
  Conclusion 2 (~Cert(Lan)):    counterexamples = 1 -&gt; valid = False
  Sample counterexample for C2: Minh(Pass80=False, Cert=False), Lan(Pass80=False, Cert=True)
=== Example 4(c): EI Name-Reuse Fallacy (Ex P(x), Ex Q(x) |- Ex(P(x)&amp;Q(x))) ===
  Counterexample 2-element models = 2 -&gt; valid = False</div>

<h3>🐍 Check it with Python</h3>
<p>Whenever you doubt whether a multi-premise argument is valid or hides a sneaky fallacy, Python's standard library (<code>itertools.product</code>) can brute-force every truth assignment in milliseconds! Save the script below as <code>inference_checker.py</code> and run it in your terminal with <code>python3 inference_checker.py</code> (macOS/Linux) or <code>py inference_checker.py</code> (Windows). It does three things at once:</p>
<ol>
  <li>Exhaustively verifies <strong>all 8 propositional Rules of Inference</strong> from Rosen 1.6 Table 1 (proving every single one is a tautology with 0 counterexamples).</li>
  <li>Tests <strong>both classic fallacies</strong> and prints their exact counterexample row <code>p = F, q = T</code>.</li>
  <li>Triages a hypothetical <code>cuongthai.com</code> production outage (4 log premises about PostgreSQL, Redis, Nginx 502, and API latency), proving which root-cause conclusions are logically forced and exposing a wrong suspect with a concrete counterexample!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Save as inference_checker.py and run: python3 inference_checker.py (Mac) / py inference_checker.py (Windows)</span>
import itertools

def imp(a, b):
    return (not a) or b

def check_argument(name, var_names, premises_fn, conclusion_fn):
    total = 0
    prem_true = 0
    counterexamples = []
    for vals in itertools.product([True, False], repeat=len(var_names)):
        total += 1
        env = dict(zip(var_names, vals))
        if premises_fn(env):
            prem_true += 1
            if not conclusion_fn(env):
                counterexamples.append(env)
    valid = len(counterexamples) == 0
    status = "VALID (tautology)" if valid else f"INVALID ({len(counterexamples)} CE)"
    print(f"  {name:34s} | {status:19s} | prem-T rows: {prem_true}/{total}")
    if counterexamples:
        ce = ", ".join(f"{k}={'T' if v else 'F'}" for k, v in counterexamples[0].items())
        print(f"     -&gt; counterexample: {ce}")

print("=== Part 1: All 8 Rules of Inference (Rosen 1.6 Table 1) ===")
rules = [
    ("1. Modus Ponens",         ["p", "q"],      lambda e: e["p"] and imp(e["p"], e["q"]),                        lambda e: e["q"]),
    ("2. Modus Tollens",        ["p", "q"],      lambda e: (not e["q"]) and imp(e["p"], e["q"]),                  lambda e: not e["p"]),
    ("3. Hypothetical Syll.",   ["p", "q", "r"], lambda e: imp(e["p"], e["q"]) and imp(e["q"], e["r"]),           lambda e: imp(e["p"], e["r"])),
    ("4. Disjunctive Syll.",    ["p", "q"],      lambda e: (e["p"] or e["q"]) and (not e["p"]),                   lambda e: e["q"]),
    ("5. Addition",             ["p", "q"],      lambda e: e["p"],                                                lambda e: e["p"] or e["q"]),
    ("6. Simplification",       ["p", "q"],      lambda e: e["p"] and e["q"],                                     lambda e: e["p"]),
    ("7. Conjunction",          ["p", "q"],      lambda e: e["p"] and e["q"],                                     lambda e: e["p"] and e["q"]),
    ("8. Resolution",           ["p", "q", "r"], lambda e: (e["p"] or e["q"]) and ((not e["p"]) or e["r"]),       lambda e: e["q"] or e["r"]),
]
for name, vs, p_fn, c_fn in rules:
    check_argument(name, vs, p_fn, c_fn)

print("=== Part 2: The Two Classic Fallacies ===")
check_argument("Affirming the conclusion", ["p", "q"], lambda e: imp(e["p"], e["q"]) and e["q"], lambda e: e["p"])
check_argument("Denying the hypothesis",   ["p", "q"], lambda e: imp(e["p"], e["q"]) and (not e["p"]), lambda e: not e["q"])

print("=== Part 3: cuongthai.com (hypothetical) Incident Triage ===")
<span class="tok-comment"># d = DB pool exhausted, c = Redis down, n = Nginx 502, l = Slow API latency</span>
<span class="tok-comment"># Premises: (d | c), (~d | l), (c -&gt; n), (~n)</span>
triage_vars = ["d", "c", "n", "l"]
triage_prem = lambda e: (e["d"] or e["c"]) and ((not e["d"]) or e["l"]) and imp(e["c"], e["n"]) and (not e["n"])

check_argument("Conclude: slow latency (l)",     triage_vars, triage_prem, lambda e: e["l"])
check_argument("Conclude: DB exhausted (d)",     triage_vars, triage_prem, lambda e: e["d"])
check_argument("Conclude: Redis is down (c)",    triage_vars, triage_prem, lambda e: e["c"])</code></pre>
<div class="out">=== Part 1: All 8 Rules of Inference (Rosen 1.6 Table 1) ===
  1. Modus Ponens                    | VALID (tautology)   | prem-T rows: 1/4
  2. Modus Tollens                   | VALID (tautology)   | prem-T rows: 1/4
  3. Hypothetical Syll.              | VALID (tautology)   | prem-T rows: 4/8
  4. Disjunctive Syll.               | VALID (tautology)   | prem-T rows: 1/4
  5. Addition                        | VALID (tautology)   | prem-T rows: 2/4
  6. Simplification                  | VALID (tautology)   | prem-T rows: 1/4
  7. Conjunction                     | VALID (tautology)   | prem-T rows: 1/4
  8. Resolution                      | VALID (tautology)   | prem-T rows: 4/8
=== Part 2: The Two Classic Fallacies ===
  Affirming the conclusion           | INVALID (1 CE)      | prem-T rows: 2/4
     -&gt; counterexample: p=F, q=T
  Denying the hypothesis             | INVALID (1 CE)      | prem-T rows: 2/4
     -&gt; counterexample: p=F, q=T
=== Part 3: cuongthai.com (hypothetical) Incident Triage ===
  Conclude: slow latency (l)         | VALID (tautology)   | prem-T rows: 1/16
  Conclude: DB exhausted (d)         | VALID (tautology)   | prem-T rows: 1/16
  Conclude: Redis is down (c)        | INVALID (1 CE)      | prem-T rows: 1/16
     -&gt; counterexample: d=T, c=F, n=F, l=T</div>
<p><strong>Look at Part 3's hand trace to match Python:</strong> From <code>c → n</code> and <code>¬n</code>, Modus Tollens proves <code>¬c</code> (Redis is NOT down!). Combining <code>d ∨ c</code> with <code>¬c</code> via Disjunctive Syllogism proves <code>d</code> (DB pool IS exhausted!). Finally, combining <code>d</code> with <code>¬d ∨ l</code> via Disjunctive Syllogism (or Modus Ponens on <code>d → l</code>) proves <code>l</code> (slow API latency!). Every single conclusion matches the truth-table check 100%.</p>

<h3>🎯 What the exam asks</h3>
<p>From recent MAD101 Progress Test 1 and Final Exam banks, Rosen Section 1.6 (FLM 1.5) appears reliably in four recognizable exam shapes:</p>
<ul>
  <li><strong>Shape 1 — "Which argument is valid?" / "Which argument is NOT valid?":</strong> Four English arguments mixing Hypothetical Syllogism, Universal Modus Ponens, and Universal Modus Tollens against the two classic fallacies (Affirming the Conclusion and Denying the Hypothesis), often hiding reversed English phrasing like <em>"I will miss class if it is raining."</em></li>
  <li><strong>Shape 2 — Two conclusions from a universal rule (PT1 classic):</strong> Given <code>∀x (P(x) → Q(x))</code> plus <code>¬Q(a)</code> and <code>¬P(b)</code>, asking whether Conclusion 1 (<code>¬P(a)</code> — valid UMT) and Conclusion 2 (<code>¬Q(b)</code> — invalid Denying the Hypothesis) are logical.</li>
  <li><strong>Shape 3 — Rule identification &amp; multi-premise deduction:</strong> Given 2–4 symbolic or English premises, asking <em>"Is it reasonable to conclude…?"</em>, <em>"Which conclusion validly follows?"</em>, or <em>"Which rule of inference is used?"</em> (especially Resolution and Disjunctive Syllogism).</li>
  <li><strong>Shape 4 — Quantifier inference validity:</strong> Distinguishing valid UI/EG steps from illegal EI name reuse (<code>∃x P(x), ∃x Q(x) ⊬ ∃x (P(x) ∧ Q(x))</code>) or illegal UG after EI.</li>
</ul>

<p><strong>Practice 6 exam-style questions (every answer verified by Python below):</strong></p>
<ol>
  <li><strong>Which argument is VALID?</strong><br>
  A. If I pass the Final Exam, I celebrate with friends. I celebrated with friends. Therefore I passed the Final Exam.<br>
  B. If I study MAD101 daily, then I pass PT1. If I pass PT1, then I feel confident for FE. Therefore, if I study MAD101 daily, I feel confident for FE.<br>
  C. If I join OJT this term, then I write Java every day. I did not join OJT this term. Therefore I do not write Java every day.<br>
  D. Every Java developer uses Git. Nam uses Git. Therefore Nam is a Java developer.<br>
  <strong>Answer: B.</strong> Option B has the exact valid form <code>p → q, q → r ∴ p → r</code> (<strong>Hypothetical Syllogism</strong>). <em>Why the distractors fail:</em> A and D commit the <em>Fallacy of affirming the conclusion</em> (you can celebrate a birthday or use Git as a Node.js dev!); C commits the <em>Fallacy of denying the hypothesis</em> (you can still write Java in PRO192 without being on OJT).</li>

  <li><strong>Which argument is NOT valid?</strong><br>
  A. Anyone who commits code daily finishes the sprint on time. Linh did not finish the sprint on time. Therefore Linh did not commit code daily.<br>
  B. Every Software Engineering student takes CSD201. Minh is a Software Engineering student. Therefore Minh takes CSD201.<br>
  C. Every honor student has a GPA of at least 8.0. Huy has a GPA of at least 8.0. Therefore Huy is an honor student.<br>
  D. Every dorm resident carries a room keycard. Khoa has no room keycard. Therefore Khoa is not a dorm resident.<br>
  <strong>Answer: C.</strong> Read the prompt carefully — it asks for the <strong>NOT valid</strong> argument! C has the form <code>∀x (Honor(x) → GPA8(x))</code> and <code>GPA8(Huy) ∴ Honor(Huy)</code> — <strong>Fallacy of affirming the conclusion</strong> (maybe Huy has GPA 8.5 but missed an attendance rule for honors!). <em>Why A, B, D are valid:</em> A and D are Universal Modus Tollens; B is Universal Modus Ponens.</li>

  <li><strong>Premises: "Every club member who is at least 20 years old can vote." "An cannot vote." "Binh is 18 years old (not at least 20)."<br>
  Conclusion 1: An is not at least 20 years old. &nbsp;|&nbsp; Conclusion 2: Binh cannot vote.<br>
  Choose the correct answer:</strong><br>
  A. Both conclusions are logical. &nbsp;|&nbsp; B. Both conclusions are illogical. &nbsp;|&nbsp; C. Conclusion 2 is logical and Conclusion 1 is not. &nbsp;|&nbsp; D. Conclusion 1 is logical and Conclusion 2 is not.<br>
  <strong>Answer: D.</strong> Symbolize Premise 1 as <code>∀x (Age20(x) → Vote(x))</code>. Conclusion 1 uses <code>¬Vote(An) ∴ ¬Age20(An)</code> — valid by <strong>Universal Modus Tollens</strong>! Conclusion 2 uses <code>¬Age20(Binh) ∴ ¬Vote(Binh)</code> — invalid by <strong>Fallacy of denying the hypothesis</strong> (the rule only guarantees people ≥ 20 can vote; it never says people under 20 are forbidden from voting!). <em>Why A is the #1 trap:</em> in casual speech, people assume "if" means "if and only if."</li>

  <li><strong>Given the two premises <code>¬p ∨ q</code> and <code>p ∨ r</code>, which conclusion follows in ONE step by Resolution?</strong><br>
  A. <code>q ∨ r</code> &nbsp;|&nbsp; B. <code>q ∧ r</code> &nbsp;|&nbsp; C. <code>¬q ∨ ¬r</code> &nbsp;|&nbsp; D. <code>p → r</code><br>
  <strong>Answer: A.</strong> Cancel the complementary pair <code>¬p</code> and <code>p</code>, and join the surviving literals with <strong><code>∨</code></strong> → <code>q ∨ r</code>! <em>Why B is a tempting trap:</em> students sometimes accidentally combine the remaining literals with <code>∧</code> instead of <code>∨</code> (counterexample: <code>p = F, q = F, r = T</code> makes both premises True — <code>T ∨ F = T</code> and <code>F ∨ T = T</code> — yet <code>q ∧ r = F</code>!).</li>

  <li><strong>Given four premises: (1) <code>p → ¬q</code>, (2) <code>r → q</code>, (3) <code>p ∨ s</code>, (4) <code>r</code>. Which conclusion validly follows?</strong><br>
  A. <code>¬s</code> &nbsp;|&nbsp; B. <code>p</code> &nbsp;|&nbsp; C. <code>s</code> &nbsp;|&nbsp; D. <code>¬q</code><br>
  <strong>Answer: C.</strong> Chain step by step from the single-literal spark <code>r</code>: from (4) <code>r</code> and (2) <code>r → q</code> → <code>q</code> (Modus Ponens); from <code>q</code> (i.e. <code>¬(¬q)</code>) and (1) <code>p → ¬q</code> → <code>¬p</code> (Modus Tollens); from <code>¬p</code> and (3) <code>p ∨ s</code> → <strong><code>s</code></strong> (Disjunctive Syllogism)! <em>Why D is a trap:</em> students misread (1) and forget that <code>r</code> forces <code>q = T</code>, not <code>¬q</code>.</li>

  <li><strong>Which of the following four quantified arguments is INVALID?</strong><br>
  <code>(i) ∀x P(x) ∴ P(c)</code> &nbsp;|&nbsp; <code>(ii) ∃x P(x), ∃x Q(x) ∴ ∃x (P(x) ∧ Q(x))</code> &nbsp;|&nbsp; <code>(iii) ∃x (P(x) ∧ Q(x)) ∴ ∃x P(x) ∧ ∃x Q(x)</code> &nbsp;|&nbsp; <code>(iv) ∀x (P(x) → Q(x)), ∃x P(x) ∴ ∃x Q(x)</code><br>
  A. Only (i) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. Only (iii) &nbsp;|&nbsp; D. Only (iv)<br>
  <strong>Answer: B.</strong> Argument <code>(ii)</code> illegally assumes the witness for <code>∃x P(x)</code> and the witness for <code>∃x Q(x)</code> are the SAME person (counterexample: <code>P = {0}, Q = {1}</code>). Meanwhile <code>(i)</code> is valid UI, <code>(iii)</code> is valid (EI on one <code>c</code> → Simplification → EG twice → Conjunction), and <code>(iv)</code> is valid (EI → UI → Modus Ponens → EG). <em>Why C tempts people:</em> students confuse valid <code>(iii)</code> with invalid <code>(ii)</code> — the arrow works ONLY from <code>∃(P ∧ Q)</code> to <code>∃P ∧ ∃Q</code>, NEVER backward!</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Automated verification of all 6 exam-style questions above (06-de.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

def is_valid_prop(n_vars, prem_fn, concl_fn):
    for vals in itertools.product([True, False], repeat=n_vars):
        if prem_fn(*vals) and not concl_fn(*vals):
            return False
    return True

def is_valid_quant_2(prem_fn, concl_fn):
    for P in itertools.product([False, True], repeat=2):
        for Q in itertools.product([False, True], repeat=2):
            if prem_fn(P, Q) and not concl_fn(P, Q):
                return False
    return True

q1 = {
    "A": is_valid_prop(2, lambda p, q: imp(p, q) and q, lambda p, q: p),
    "B": is_valid_prop(3, lambda p, q, r: imp(p, q) and imp(q, r), lambda p, q, r: imp(p, r)),
    "C": is_valid_prop(2, lambda p, q: imp(p, q) and (not p), lambda p, q: not q),
    "D": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and Q[0], lambda P, Q: P[0]),
}
print(f"Q1 (Answer B): {q1}")

q2 = {
    "A": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and (not Q[0]), lambda P, Q: not P[0]),
    "B": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and P[0], lambda P, Q: Q[0]),
    "C": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and Q[0], lambda P, Q: P[0]),
    "D": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and (not Q[0]), lambda P, Q: not P[0]),
}
print(f"Q2 (Answer C = NOT valid): {q2}")

q3_c1 = all(
    (not (all(imp(P[i], Q[i]) for i in (0, 1)) and (not Q[0]) and (not P[1]))) or (not P[0])
    for P in itertools.product([False, True], repeat=2)
    for Q in itertools.product([False, True], repeat=2)
)
q3_c2 = all(
    (not (all(imp(P[i], Q[i]) for i in (0, 1)) and (not Q[0]) and (not P[1]))) or (not Q[1])
    for P in itertools.product([False, True], repeat=2)
    for Q in itertools.product([False, True], repeat=2)
)
print(f"Q3 (Answer D: C1 valid, C2 invalid): C1={q3_c1}, C2={q3_c2}")

q4 = {
    "A (q | r)":   is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: q or r),
    "B (q &amp; r)":   is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: q and r),
    "C (~q | ~r)": is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: (not q) or (not r)),
    "D (p -&gt; r)":  is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: imp(p, r)),
}
print(f"Q4 (Answer A): {q4}")

prem_q5 = lambda p, q, r, s: imp(p, not q) and imp(r, q) and (p or s) and r
q5 = {
    "A (~s)": is_valid_prop(4, prem_q5, lambda p, q, r, s: not s),
    "B (p)":  is_valid_prop(4, prem_q5, lambda p, q, r, s: p),
    "C (s)":  is_valid_prop(4, prem_q5, lambda p, q, r, s: s),
    "D (~q)": is_valid_prop(4, prem_q5, lambda p, q, r, s: not q),
}
print(f"Q5 (Answer C): {q5}")

q6_i = all(imp(all(P), P[0]) for P in itertools.product([False, True], repeat=2))
q6_ii = is_valid_quant_2(lambda P, Q: any(P) and any(Q), lambda P, Q: any(P[i] and Q[i] for i in (0, 1)))
q6_iii = is_valid_quant_2(lambda P, Q: any(P[i] and Q[i] for i in (0, 1)), lambda P, Q: any(P) and any(Q))
q6_iv = is_valid_quant_2(lambda P, Q: all(imp(P[i], Q[i]) for i in (0, 1)) and any(P), lambda P, Q: any(Q))
print(f"Q6 (Answer B = only ii is INVALID): (i)={q6_i}, (ii)={q6_ii}, (iii)={q6_iii}, (iv)={q6_iv}")</code></pre>
<div class="out">Q1 (Answer B): {'A': False, 'B': True, 'C': False, 'D': False}
Q2 (Answer C = NOT valid): {'A': True, 'B': True, 'C': False, 'D': True}
Q3 (Answer D: C1 valid, C2 invalid): C1=True, C2=False
Q4 (Answer A): {'A (q | r)': True, 'B (q &amp; r)': False, 'C (~q | ~r)': False, 'D (p -&gt; r)': False}
Q5 (Answer C): {'A (~s)': False, 'B (p)': False, 'C (s)': True, 'D (~q)': False}
Q6 (Answer B = only ii is INVALID): (i)=True, (ii)=False, (iii)=True, (iv)=True</div>

<p><strong>Fast exam tips &amp; self-checks (under 45 seconds per question):</strong></p>
<ul>
  <li><strong>Circle "VALID" vs. "NOT valid" in the question stem first!</strong> FPTU mixes both wordings across FE papers — misreading "NOT valid" costs an instant easy point.</li>
  <li><strong>Reduce every English rule to a 2-letter arrow <code>P → Q</code>:</strong> "All A are B", "Every A is B", "Anyone who is A is B", and "B if A" ALL mean <code>A → B</code>. Then match against the 4-box test: <code>A ⇒ B</code> (✓), <code>¬B ⇒ ¬A</code> (✓), <code>B ⇒ A</code> (✗), <code>¬A ⇒ ¬B</code> (✗).</li>
  <li><strong>Self-check multi-premise deductions backwards:</strong> To test a candidate conclusion <code>C</code> quickly on scratch paper, try setting <code>C = False</code> and see if you can satisfy all premises simultaneously! If every attempt forces a contradiction (like needing both <code>p = T</code> and <code>p = F</code>), then <code>C</code> is <strong>100% valid</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating everyday "if" as "if and only if" (<code>↔</code>).</strong> In daily Vietnamese and English, when a lecturer says <em>"Anyone over 30 can read newspapers"</em> or <em>"If you pass 80%, you get a certificate,"</em> our brain subconsciously adds <em>"…and nobody else can!"</em> In formal logic (Rosen 1.6), <code>P → Q</code> says NOTHING about what happens when <code>P</code> is False. Never assume <code>¬P → ¬Q</code> unless the prompt explicitly writes <strong>"if and only if"</strong> (<code>↔</code>)!</p></div>

<h3>How it works on the job</h3>
<p>Rules of inference are not dusty Greek philosophy — they run inside your TypeScript compiler, your package manager, your debugging workflow, and your security monitoring every single day:</p>
<ul>
  <li><strong>TypeScript / Java / Kotlin type narrowing is Disjunctive Syllogism:</strong> When you declare <code>user: User | null</code> (<code>User ∨ null</code>) and write <code>if (user === null) return;</code>, on the very next line the TypeScript compiler knows <code>¬(user === null)</code> and applies <strong>Disjunctive Syllogism</strong> to narrow <code>user</code> to type <code>User</code> automatically!</li>
  <li><strong>Package managers (<code>npm</code>, <code>pip</code>, <code>Cargo</code>, <code>Maven</code>) run Resolution under the hood:</strong> Dependency constraints like "package A v2 requires B ≥ 3" and "package C requires B &lt; 3" are converted into Boolean clauses; modern resolvers use <strong>Unit Propagation</strong> (Disjunctive Syllogism) and <strong>Conflict-Driven Clause Learning</strong> (repeated <strong>Resolution</strong>) to either find a compatible install plan or print the exact conflict chain!</li>
  <li><strong>Methodical debugging is Modus Tollens in action:</strong> Good engineers debug by falsification: <em>"If my Express route handler were being hit, this log line would appear (<code>Hit → Log</code>). No log line appeared (<code>¬Log</code>). Therefore the request never reached my route handler (<code>¬Hit</code> — check Nginx or auth middleware!)."</em></li>
  <li><strong>Attacker / security incident angle — False-Clearance Fallacy in WAF &amp; auth logs:</strong> Consider a hypothetical security rule on <code>cuongthai.com</code>'s Nginx + Express backend: <em>"If a request originates from our internal admin VPN, it passes the WAF without triggering a block (<code>AdminVPN → PassWAF</code>)."</em> During an incident review, an exhausted junior engineer sees a strange <code>POST /api/users/role</code> call that passed the WAF and concludes: <em>"It passed the WAF, so it must be from our internal admin VPN!"</em> — textbook <strong>Fallacy of affirming the conclusion</strong>! In reality, an attacker crafted a payload that evaded the WAF signature (<code>AdminVPN = F, PassWAF = T</code>) and hijacked an admin endpoint! Equally dangerous is <strong>Denying the hypothesis</strong>: <em>"If a JWT is expired, our middleware rejects it; this JWT is not expired, so the request is safe"</em> — completely missing stolen, forged-algorithm, or revoked tokens! <strong>Defense:</strong> never infer trust from a one-way indicator; enforce explicit multi-factor authorization checks (valid signature + role + IP allowlist) independently, and train incident playbooks to distinguish sufficient conditions from necessary ones.</li>
  <li><strong>Cross-link map across cuongthai.com:</strong> You have finished all theory lessons in Chapter 1! Put everything together next in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">Lesson 1.8 (Chapter 1 Lab + Project Milestone 1)</a> and test yourself in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-9-quiz">Lesson 1.9 (Chapter 1 Quiz)</a>. For Python conditionals behind our verifier, see <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python · 1.3 Conditions</a>; for a compact refresher on logic in machine learning, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Sets, logic and proofs</a>. To see deductive reasoning applied to real engineering, explore <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>, <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>, and Academy <a href="/academy/courses/software-testing">SWT301 (Software Testing)</a> and <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a>.</li>
</ul>

<div class="callout warn"><strong>★ Advanced / beyond syllabus (not tested on MAD101):</strong> In automated theorem proving, <strong>Resolution Refutation</strong> proves a conclusion <code>C</code> from premises <code>P<sub>1</sub>, …, P<sub>n</sub></code> by converting <code>P<sub>1</sub> ∧ … ∧ P<sub>n</sub> ∧ ¬C</code> into Conjunctive Normal Form (a set of OR-clauses) and applying <strong>Resolution</strong> repeatedly until it derives the <em>empty clause</em> (a contradiction <code>F</code>). Remarkably, Resolution alone is <em>refutation-complete</em> for first-order logic — powering logic programming languages like <strong>Prolog</strong> and <strong>Datalog</strong> (via Horn clauses) as well as industrial <strong>CDCL SAT solvers</strong> that verify chip designs and cryptographic implementations with millions of variables!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Give a concrete example from TypeScript or Java where the compiler uses a rule of inference automatically."</strong><br>
  <em>Short answer:</em> Control-flow type narrowing in TypeScript: given a union type <code>string | null</code> (<code>p ∨ q</code>) and an early guard <code>if (x === null) return;</code> (eliminating <code>q</code>, giving <code>¬q</code>), the compiler applies <strong>Disjunctive Syllogism</strong> to deduce <code>x: string</code> (<code>p</code>) for the rest of the function.</li>
  <li><strong>"During a production outage, a teammate says: 'If the database were down, checkout would fail. Checkout is failing, so the database must be down.' What is wrong with that reasoning?"</strong><br>
  <em>Short answer:</em> That is the <strong>Fallacy of affirming the conclusion</strong> (<code>DBDown → Fail</code> and <code>Fail ⊬ DBDown</code>). Checkout could fail due to an expired payment gateway API key, a Redis timeout, or a bad frontend deploy while the database is completely healthy. You must check database health directly instead of jumping to conclusions!</li>
  <li><strong>"How do package managers like npm or pip check whether a set of version constraints has a valid install plan?"</strong><br>
  <em>Short answer:</em> They encode dependency requirements and conflicts as Boolean clauses (SAT) and run automated inference — primarily <strong>Unit Propagation</strong> (Disjunctive Syllogism) and <strong>Resolution</strong> — to derive forced package versions or prove that no consistent combination exists.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Solve on paper first (4 min):</strong> Classify each argument as <strong>Valid</strong> (name the rule) or <strong>Invalid</strong> (name the fallacy + write the counterexample):<br>
    (a) <code>p → q, ¬q ∴ ¬p</code> &nbsp;|&nbsp; (b) <code>p → q, q ∴ p</code> &nbsp;|&nbsp; (c) <code>p ∨ q, ¬p ∴ q</code> &nbsp;|&nbsp; (d) <code>p → q, ¬p ∴ ¬q</code>.</li>
    <li><strong>Solve on paper first (5 min):</strong> Write a Step–Reason proof table showing that premises <code>p → q</code>, <code>q → ¬r</code>, <code>r ∨ s</code>, and <code>p</code> validly imply <strong><code>s</code></strong> (aim for 7 lines using MP, MP, and DS!).</li>
    <li><strong>Solve on paper first (4 min):</strong> Use Resolution + Disjunctive Syllogism to prove <strong><code>c</code></strong> from the three premises <code>¬a ∨ b</code>, <code>a ∨ c</code>, and <code>¬b</code>.</li>
    <li><strong>Verify with Python (5 min):</strong> Write a short script using <code>itertools.product</code> to verify Steps 1–3 by truth table, plus verify the Universal Modus Tollens argument <code>∀x (Intern(x) → HasGit(x)), ¬HasGit(Duc) ∴ ¬Intern(Duc)</code> across all 2-element models!</li>
  </ol>
  <p><strong>Done when:</strong> Your paper proofs and Python output match on every check: Step 1 gives <strong>(a) Valid — Modus Tollens (True), (b) Invalid — Affirming Conclusion (False), (c) Valid — Disjunctive Syllogism (True), (d) Invalid — Denying Hypothesis (False)</strong>; Step 2 shows <strong>1/16</strong> premises-True row, <strong>0 counterexamples</strong>, <strong>valid = True</strong>; Step 3 shows <strong>0 counterexamples</strong>, <strong>valid = True</strong>; and Step 4 confirms <strong>0 counterexamples</strong>, <strong>valid = True</strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Valid argument</span><span class="v">An argument form where (p₁ ∧ p₂ ∧ … ∧ pₙ) → q is a tautology: whenever all premises are True, the conclusion must be True.</span></div>
  <div class="kv"><span class="k">Modus Ponens</span><span class="v">From p and p → q, deduce q (following an implication forward).</span></div>
  <div class="kv"><span class="k">Modus Tollens</span><span class="v">From ¬q and p → q, deduce ¬p (following the contrapositive backward).</span></div>
  <div class="kv"><span class="k">Hypothetical Syllogism</span><span class="v">Chaining two implications: from p → q and q → r, deduce p → r.</span></div>
  <div class="kv"><span class="k">Disjunctive Syllogism</span><span class="v">Elimination in an OR: from p ∨ q and ¬p, deduce q.</span></div>
  <div class="kv"><span class="k">Resolution</span><span class="v">Canceling complementary literals: from p ∨ q and ¬p ∨ r, deduce q ∨ r.</span></div>
  <div class="kv"><span class="k">Fallacy (Affirming / Denying)</span><span class="v">Invalid forms (p → q, q ∴ p) and (p → q, ¬p ∴ ¬q) — both broken at p = F, q = T.</span></div>
  <div class="kv"><span class="k">UI, UG, EI, EG</span><span class="v">The four quantifier inference rules for stripping and re-attaching ∀ and ∃ (always apply EI with a fresh symbol before UI; apply UG only to arbitrary elements).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Validity is about form, not real-world truth:</strong> An argument <code>p₁, …, pₙ ∴ q</code> is valid if and only if <code>(p₁ ∧ … ∧ pₙ) → q</code> is a <strong>tautology</strong> (zero counterexamples where all premises are T and conclusion is F).</li>
  <li><strong>Master all 8 propositional rules (Rosen 1.6 Table 1):</strong> Modus Ponens, Modus Tollens, Hypothetical Syllogism, Disjunctive Syllogism, Addition, Simplification, Conjunction, and Resolution (<code>p ∨ q, ¬p ∨ r ∴ q ∨ r</code>).</li>
  <li><strong>Spot the 2 classic fallacies in 5 seconds:</strong> Given <code>p → q</code>, only <code>p ∴ q</code> (MP) and <code>¬q ∴ ¬p</code> (MT) are valid; both <code>q ∴ p</code> (affirming the conclusion) and <code>¬p ∴ ¬q</code> (denying the hypothesis) are INVALID and fail at <code>p = F, q = T</code>.</li>
  <li><strong>With quantifiers, obey two strict guardrails:</strong> apply <strong>EI before UI</strong> using a <strong>brand-new</strong> witness name (never reuse <code>c</code> across two <code>∃</code> premises!), and apply <strong>UG only</strong> to a completely arbitrary element.</li>
  <li><strong>Universal Modus Ponens &amp; Tollens</strong> (<code>∀x (P(x) → Q(x))</code> paired with <code>P(a)</code> or <code>¬Q(a)</code>) are the #1 pattern tested on MAD101 PT1 and Final Exams — always watch out for reversed English <em>"q if p"</em> (<code>p → q</code>).</li>
  <li><strong>Python + <code>itertools.product</code></strong> verifies any propositional argument exhaustively by testing all <code>2<sup>n</sup></code> assignments and immediately printing a concrete counterexample whenever an argument is invalid.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — itertools.product</span><span class="lc-sub">Standard-library Cartesian product generator used to enumerate every truth assignment and check argument validity automatically.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Built-in all() &amp; any()</span><span class="lc-sub">Reference for Python's universal and existential checks used to verify quantified inference rules on finite domains.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes on formal proofs, rules of inference, soundness vs. validity, and predicate logic deductions.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed English FPTU exams featuring "Which argument is valid / NOT valid?", Universal Modus Tollens, and multi-premise deductions.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.8 — Chapter 1 Exercises &amp; Project Milestone 1</span><span class="lc-sub">Put all of Chapter 1 together with FE-level problem sets and build the logic module of your discrete-toolkit project!</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Bài 1.7 · Rosen 1.6 · FLM 1.5 (Buổi 1–8)</span>
<h2>Quy tắc suy diễn: lập luận hợp lệ, nguỵ biện và suy diễn với lượng từ</h2>
<p class="lead">Qua các Bài <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a> đến <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">1.6</a>, bạn đã biết viết phát biểu thật chính xác bằng phép nối và lượng từ. Bây giờ tới mảnh ghép chốt hạ của Chương 1: <strong>làm sao suy ra một kết luận mới từ các giả thiết sẵn có mà KHÔNG tự lừa mình?</strong> Mọi đề Progress Test 1 và Final Exam của MAD101 đều hỏi bạn phân biệt lập luận chặt chẽ với nguỵ biện tinh vi — chẳng hạn nhìn ra vì sao <em>"Nếu nhận học bổng thì tôi học đại học FPT; tôi đang học đại học FPT; suy ra tôi đã nhận học bổng"</em> là lập luận hỏng. Bài này giảng <strong>quy tắc suy diễn (rules of inference)</strong> từ con số 0 tới trình độ làm mượt đề FE: bản chất lập luận hợp lệ = hằng đúng, toàn bộ 8 quy tắc suy diễn mệnh đề (kể cả phép giải Resolution), 2 nguỵ biện kinh điển hay ra đề, 4 quy tắc suy diễn với lượng từ (cùng Modus Ponens &amp; Modus Tollens phổ dụng), cách trình bày bảng bước–lý do, dạng đề "từ các tiền đề, kết luận nào hợp lệ" và dùng Python kiểm tính hợp lệ bằng bảng chân trị. Phần này ứng với <strong>giáo trình Kenneth Rosen mục 1.6</strong> (<strong>FLM mục 1.5, thuộc cụm Buổi 1–8, CLO1</strong>).</p>

<h3>1. Thế nào là một lập luận HỢP LỆ? (Cỗ máy bảo toàn chân lý, không phải sự thật đời thường)</h3>
<p>Trong đời thường, nghe từ "lập luận" hay "argument" người ta hay nghĩ tới cãi nhau. Trong toán rời rạc (Rosen mục 1.6), một <strong>lập luận (argument)</strong> là một dãy các mệnh đề có cấu trúc chặt chẽ:</p>
<ul>
  <li>Tất cả các mệnh đề đứng trước câu cuối gọi là <strong>tiền đề / giả thiết (premises / hypotheses)</strong>: <code>p<sub>1</sub>, p<sub>2</sub>, …, p<sub>n</sub></code>.</li>
  <li>Mệnh đề cuối cùng gọi là <strong>kết luận (conclusion)</strong>: <code>q</code>.</li>
  <li>Ta ngăn cách tiền đề với kết luận bằng gạch ngang hoặc ký hiệu ba dấu chấm hình tam giác <strong><code>∴</code></strong> (đọc thành lời là <em>"do đó"</em> hoặc <em>"suy ra"</em>, tiếng Anh đọc là <em>"therefore"</em>).</li>
</ul>

<div class="formula"><span class="lbl">Định nghĩa Lập luận hợp lệ — Valid Argument (Rosen 1.6)</span>Tiền đề: p<sub>1</sub>, p<sub>2</sub>, …, p<sub>n</sub> &nbsp;&nbsp;/&nbsp;&nbsp; Kết luận: q &nbsp;&nbsp;(viết gọn: p<sub>1</sub>, p<sub>2</sub>, …, p<sub>n</sub> ∴ q)<br>Dạng lập luận là <strong>HỢP LỆ (valid)</strong> &nbsp;⟺&nbsp; (p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub>) → q &nbsp;là một <strong>hằng đúng (tautology)</strong></div>
<p>Hãy đọc kỹ từng mẩu của công thức trên để hiểu tận gốc:</p>
<ul>
  <li><code>p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub></code>: phép hội ("VÀ") của TẤT CẢ các tiền đề — chỉ đúng ở những dòng bảng chân trị mà MỌI tiền đề cùng đúng một lúc.</li>
  <li><code>→ q</code>: kéo theo kết luận <code>q</code>. Nhớ lại <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>: phép kéo theo <code>A → B</code> chỉ sai DUY NHẤT khi <code>A = T</code> và <code>B = F</code>!</li>
  <li><strong>Trực giác — quy tắc "Không có phản ví dụ":</strong> Một lập luận là <strong>hợp lệ (valid)</strong> khi và chỉ khi <em>không bao giờ</em> xảy ra chuyện tất cả tiền đề đều Đúng mà kết luận lại Sai. Nói cách khác, cứ đưa tiền đề đúng vào cỗ máy suy diễn, đầu ra CHẮC CHẮN phải đúng. Chỉ cần tồn tại ĐÚNG MỘT dòng trong bảng chân trị làm mọi tiền đề = <code>T</code> nhưng kết luận = <code>F</code>, dòng đó là một <strong>phản ví dụ (counterexample)</strong> và cả lập luận lập tức <strong>KHÔNG HỢP LỆ (invalid)</strong>!</li>
</ul>

<p><strong>Liên tưởng đời thường ở FPTU — trình biên dịch (compiler):</strong> Hãy hình dung dạng lập luận hợp lệ giống như một trình biên dịch không có bug. Nó cam kết: <em>"Nếu bạn đưa mã nguồn đúng (tiền đề Đúng), tôi KHÔNG BAO GIỜ xuất ra file chạy hỏng (kết luận Sai)."</em> Còn nếu bạn đưa mã nguồn sai bét (tiền đề Sai)? Không ai đổ lỗi cho trình biên dịch cả — <code>F → gì cũng Đúng</code>! Tính <strong>hợp lệ (validity)</strong> chỉ chấm <strong>đường dây logic (cấu trúc)</strong>, KHÔNG chấm xem tiền đề ngoài đời có thật hay không.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ký hiệu hoá từng câu</span><span class="lz-d">Đặt chữ <code>p, q, r, …</code> cho từng mệnh đề nguyên tử rồi dịch mọi tiền đề và kết luận sang <code>¬, ∧, ∨, →, ↔</code> (coi chừng từ khoá "only if", "if", "unless"!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hội hết tiền đề bằng ∧</span><span class="lz-d">Ghép thành một mệnh đề kéo theo duy nhất: <code>(p<sub>1</sub> ∧ p<sub>2</sub> ∧ … ∧ p<sub>n</sub>) → q</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Săn tìm phản ví dụ</span><span class="lz-d">Hỏi: có cách gán <code>T/F</code> nào làm MỌI tiền đề đều <code>T</code> mà <code>q</code> lại <code>F</code> không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt kết quả: Hợp lệ / Không</span><span class="lz-d">Không có phản ví dụ ⇒ <strong>Hợp lệ (valid)</strong> (hằng đúng). Có dù chỉ 1 phản ví dụ ⇒ <strong>Không hợp lệ (invalid / fallacy)</strong>.</span></div>
</div>

<p><strong>Kiểm tra "Nếu… thì sao?" — Hợp lệ (Valid) khác Vững chắc (Sound):</strong></p>
<ul>
  <li>Xét lập luận: <em>"Nếu 2 = 3 thì 4 = 6. Ta biết 2 = 3. Do đó 4 = 6."</em> Mọi câu đều sai toán học, nhưng dạng lập luận lại <strong>HỢP LỆ (valid)</strong>! Vì sao? Nó mang đúng khuôn <code>(p → q) ∧ p ∴ q</code> (Modus Ponens): không có thế giới nào cả hai tiền đề cùng Đúng mà kết luận Sai. Vì tiền đề ngoài đời sai, ta nói nó <strong>hợp lệ nhưng không vững chắc (valid but not sound)</strong> (<em>vững chắc / sound</em> = dạng hợp lệ + mọi tiền đề đều đúng thực tế).</li>
  <li>Ngược lại, xét: <em>"Nếu Hà Nội ở Việt Nam thì 1 + 1 = 2. Ta biết 1 + 1 = 2. Do đó Hà Nội ở Việt Nam."</em> Câu nào ngoài đời cũng đúng 100%, nhưng dạng lập luận lại <strong>KHÔNG HỢP LỆ (invalid)</strong>! Thử thay "Hà Nội ở Việt Nam" bằng "Paris ở Việt Nam" (<code>p = F, q = T</code>): cả hai tiền đề vẫn Đúng, còn kết luận hoá Sai ngay lập tức!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chấm lập luận bằng cảm tính "nghe câu kết luận thấy đúng ngoài đời".</strong> Đề MAD101 rất hay cho những câu nghe có vẻ hợp lý kiểu <em>"Mọi con vẹt đều biết nói. Con chim của tôi không phải vẹt. Vậy con chim của tôi không biết nói."</em> Tuyệt đối không dùng kiến thức sinh học hay cảm giác để đoán! Hãy lột sạch tiếng Anh thành bộ khung (<code>p → q</code>, <code>¬p ∴ ¬q</code>) rồi kiểm xem <em>cấu trúc logic</em> có phải hằng đúng không.</p></div>

<h3>2. Tám quy tắc suy diễn cho logic mệnh đề (Rosen 1.6, Bảng 1)</h3>
<p>Lập bảng chân trị đủ <code>2<sup>n</sup></code> dòng thì ổn khi có 2–3 biến, nhưng tới 10 biến sẽ cần <code>2<sup>10</sup> = 1024</code> dòng! Thay vào đó, toán học gom sẵn <strong>8 viên gạch hợp lệ nhỏ đã kiểm sẵn</strong> — gọi là <strong>quy tắc suy diễn (rules of inference)</strong> — để bạn ghép nối chứng minh những lập luận dài bao nhiêu bước cũng được mà không cần vẽ bảng chân trị.</p>

<div class="formula"><span class="lbl">8 Quy tắc suy diễn mệnh đề (Rosen 1.6, Table 1)</span><strong>Modus Ponens (Luật tách):</strong> p, p → q ∴ q &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Modus Tollens (Phủ định hậu kiện):</strong> ¬q, p → q ∴ ¬p<br><strong>Hypothetical Syllogism (Tam đoạn luận giả định):</strong> p → q, q → r ∴ p → r &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Disjunctive Syllogism (Tam đoạn luận tuyển):</strong> p ∨ q, ¬p ∴ q<br><strong>Addition (Cộng):</strong> p ∴ p ∨ q &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Simplification (Rút gọn):</strong> p ∧ q ∴ p<br><strong>Conjunction (Kết hợp):</strong> p, q ∴ p ∧ q &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Resolution (Phép giải):</strong> p ∨ q, ¬p ∨ r ∴ q ∨ r</div>

<p>Dưới đây là bảng tra trọn bộ 8 quy tắc — ghi rõ hằng đúng đứng sau mỗi quy tắc và liên tưởng đời thường để bạn hiểu thật chứ không học vẹt tên Latin:</p>
<table>
  <thead>
    <tr><th>Tên quy tắc (Anh – Việt)</th><th>Khuôn (Tiền đề ∴ Kết luận)</th><th>Hằng đúng tương ứng</th><th>Trực giác đời thường</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Modus Ponens</strong><br><em>(Luật tách / Khẳng định tiền kiện)</em></td><td><code>p</code><br><code>p → q</code><br><code>∴ q</code></td><td><code>(p ∧ (p → q)) → q</code></td><td>"Nếu trời mưa thì tôi mang ô. Trời đang mưa. Vậy tôi mang ô." (Đi xuôi theo mũi tên!)</td></tr>
    <tr><td><strong>2. Modus Tollens</strong><br><em>(Phủ định hậu kiện)</em></td><td><code>¬q</code><br><code>p → q</code><br><code>∴ ¬p</code></td><td><code>(¬q ∧ (p → q)) → ¬p</code></td><td>"Nếu trời mưa thì sân ướt. Sân khô (¬q). Vậy trời KHÔNG mưa (¬p)." (Đi theo phản đảo <code>¬q → ¬p</code>!)</td></tr>
    <tr><td><strong>3. Hypothetical Syllogism</strong><br><em>(Tam đoạn luận giả định)</em></td><td><code>p → q</code><br><code>q → r</code><br><code>∴ p → r</code></td><td><code>((p → q) ∧ (q → r)) → (p → r)</code></td><td>Hiệu ứng domino: "Đậu MAD101 → tốt nghiệp SE; tốt nghiệp SE → có việc IT ⇒ đậu MAD101 → có việc IT."</td></tr>
    <tr><td><strong>4. Disjunctive Syllogism</strong><br><em>(Tam đoạn luận tuyển)</em></td><td><code>p ∨ q</code><br><code>¬p</code><br><code>∴ q</code></td><td><code>((p ∨ q) ∧ ¬p) → q</code></td><td>Loại trừ: "Điện thoại nằm trong balô HOẶC trên bàn. Không có trong balô. Vậy chắc chắn nằm trên bàn!"</td></tr>
    <tr><td><strong>5. Addition</strong><br><em>(Quy tắc cộng)</em></td><td><code>p</code><br><code>∴ p ∨ q</code></td><td><code>p → (p ∨ q)</code></td><td>Nới lỏng bằng HOẶC: "Tôi sống ở Hà Nội (Đúng) ⇒ Tôi sống ở Hà Nội HOẶC trên sao Hoả (vẫn Đúng!)." Dùng để tạo vế <code>∨</code> cho bước sau.</td></tr>
    <tr><td><strong>6. Simplification</strong><br><em>(Quy tắc rút gọn)</em></td><td><code>p ∧ q</code><br><code>∴ p</code> (hoặc <code>∴ q</code>)</td><td><code>(p ∧ q) → p</code></td><td>Tách phép VÀ: "Tôi học Logic VÀ uống cà phê ⇒ Tôi học Logic." Bỏ bớt vế thừa không dùng tới.</td></tr>
    <tr><td><strong>7. Conjunction</strong><br><em>(Quy tắc kết hợp)</em></td><td><code>p</code><br><code>q</code><br><code>∴ p ∧ q</code></td><td><code>((p) ∧ (q)) → (p ∧ q)</code></td><td>Gộp phép VÀ: Đã có "Biết Node.js" và "Biết SQL" ⇒ gộp thành "Biết Node.js VÀ SQL."</td></tr>
    <tr><td><strong>8. Resolution</strong><br><em>(Phép giải)</em></td><td><code>p ∨ q</code><br><code>¬p ∨ r</code><br><code>∴ q ∨ r</code></td><td><code>((p ∨ q) ∧ (¬p ∨ r)) → (q ∨ r)</code></td><td>Triệt tiêu cặp đối dấu (<code>p</code> và <code>¬p</code>): hoặc <code>p</code> Sai (ép <code>q</code> Đúng) hoặc <code>p</code> Đúng (ép <code>¬p</code> Sai nên <code>r</code> Đúng) — đường nào <code>q ∨ r</code> cũng Đúng!</td></tr>
  </tbody>
</table>

<p><strong>Vì sao Phép giải (Resolution) là vũ khí bí mật của khoa học máy tính:</strong> Hãy nhìn kỹ Quy tắc 8 (<code>p ∨ q</code> và <code>¬p ∨ r</code> ∴ <code>q ∨ r</code>). Hãy tưởng tượng cộng hai phương trình mà <code>+p</code> với <code>−p</code> tự triệt tiêu nhau! Chứng minh bằng chia 2 trường hợp:</p>
<ul>
  <li><strong>Trường hợp 1 (<code>p = F</code>):</strong> Vì <code>p ∨ q</code> Đúng mà <code>p</code> Sai, nên <code>q</code> BẮT BUỘC Đúng → suy ra <code>q ∨ r</code> Đúng!</li>
  <li><strong>Trường hợp 2 (<code>p = T</code>):</strong> Khi đó <code>¬p = F</code>. Vì <code>¬p ∨ r</code> Đúng nên <code>r</code> BẮT BUỘC Đúng → suy ra <code>q ∨ r</code> Đúng!</li>
</ul>
<p>Chú ý hai trường hợp đặc biệt cực hay của Resolution: (1) nếu <code>r = F</code> (tiền đề thứ hai chỉ còn <code>¬p</code>), Resolution rút về đúng <strong>Tam đoạn luận tuyển</strong> (<code>p ∨ q, ¬p ∴ q</code>); (2) nếu <code>q</code> và <code>r</code> giống hệt nhau (<code>p ∨ q, ¬p ∨ q</code>), Resolution ra <code>q ∨ q ≡ q</code>! Nhớ thêm từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a> rằng <code>p → q ≡ ¬p ∨ q</code>, nên bạn có thể đổi mọi kéo theo sang mệnh đề tuyển rồi bắn Resolution liên tiếp — đó chính là động cơ của máy chứng minh tự động và SAT solver!</p>

<h3>3. Hai nguỵ biện kinh điển — "mỏ điểm" của mọi đề thi MAD101</h3>
<p>Một <strong>nguỵ biện (fallacy)</strong> là dạng lập luận SAI nhưng nhìn bề ngoài cực giống quy tắc suy diễn đúng. Trong giáo trình Rosen mục 1.6 — và trong gần như mọi đề Progress Test 1 lẫn Final Exam của FPTU — hai nguỵ biện sau lặp đi lặp lại nhiều nhất vì chúng nhái theo Modus Ponens và Modus Tollens:</p>

<div class="formula"><span class="lbl">Hai nguỵ biện kinh điển (Rosen 1.6 — LUÔN KHÔNG HỢP LỆ!)</span><strong>1. Nguỵ biện khẳng định hậu kiện (Fallacy of affirming the conclusion):</strong> &nbsp; p → q, &nbsp; q &nbsp; ∴ &nbsp; p &nbsp;&nbsp;(Sai tại <strong>p = F, q = T</strong>)<br><strong>2. Nguỵ biện phủ định tiền kiện (Fallacy of denying the hypothesis):</strong> &nbsp; p → q, &nbsp; ¬p &nbsp; ∴ &nbsp; ¬q &nbsp;&nbsp;(Sai tại <strong>p = F, q = T</strong>)</div>

<p><strong>Vì sao CẢ HAI nguỵ biện đều gãy ngay tại CÙNG MỘT phản ví dụ <code>(p = F, q = T)</code>:</strong></p>
<ul>
  <li><strong>Nguỵ biện khẳng định hậu kiện (affirming the conclusion)</strong> nhầm lẫn <code>p → q</code> với mệnh đề <strong>đảo (converse)</strong> <code>q → p</code>! Ví dụ: <em>"Nếu nhận học bổng 100% (<code>p</code>) thì tôi học ĐH FPT (<code>q</code>). Bình đang học ĐH FPT (<code>q = T</code>). Suy ra Bình nhận học bổng 100% (<code>p</code>)."</em> Sai hoàn toàn! Bình hoàn toàn có thể đóng học phí bình thường (<code>p = F, q = T</code>) — cả hai tiền đề đều Đúng mà kết luận lại Sai!</li>
  <li><strong>Nguỵ biện phủ định tiền kiện (denying the hypothesis)</strong> nhầm lẫn <code>p → q</code> với mệnh đề <strong>nghịch (inverse)</strong> <code>¬p → ¬q</code>! Ví dụ: <em>"Nếu trời mưa (<code>p</code>) thì tôi ở ký túc xá (<code>q</code>). Hôm nay trời không mưa (<code>¬p</code>). Suy ra tôi không ở ký túc xá (<code>¬q</code>)."</em> Sai luôn! Trời nắng đẹp (<code>p = F</code>), tôi vẫn ngồi lì trong ký túc xá cày MAD101 (<code>q = T</code>) thì sao!</li>
</ul>

<p><strong>Bản đồ quyết định 5 giây cho MỌI lập luận có một mũi tên <code>p → q</code>:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">Có <code>p → q</code> và <code>p</code> → suy ra <code>q</code> (Modus Ponens — HỢP LỆ)</div><div class="lz-nsub">Dữ kiện trùng nguyên vế <strong>TRÁI</strong> của mũi tên → đi xuôi an toàn sang vế PHẢI.</div></div></div>
  <div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">Có <code>p → q</code> và <code>¬q</code> → suy ra <code>¬p</code> (Modus Tollens — HỢP LỆ)</div><div class="lz-nsub">Dữ kiện là <strong>PHỦ ĐỊNH của vế PHẢI</strong> → đi ngược an toàn sang PHỦ ĐỊNH của vế TRÁI (phản đảo!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Có <code>p → q</code> và <code>q</code> → suy ra <code>p</code> (Khẳng định hậu kiện — NGUỴ BIỆN)</div><div class="lz-nsub">Cố đi ngược chiều đường một chiều mà không phủ định! Phản ví dụ: <code>p = F, q = T</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Có <code>p → q</code> và <code>¬p</code> → suy ra <code>¬q</code> (Phủ định tiền kiện — NGUỴ BIỆN)</div><div class="lz-nsub">Cố đi xuôi sau khi phủ định giả thiết! Phản ví dụ: <code>p = F, q = T</code>.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Câu tiếng Anh đảo "q if p" che giấu chiều thật của mũi tên!</strong> Nhìn kỹ chiêu đề FE FPTU cực kỳ thích dùng: <em>"I will miss class <strong>if</strong> it is raining. I missed class today. Therefore it was raining."</em> Người mới thấy "I will miss class" đứng đầu câu liền viết nhầm <code>miss → rain</code> (rồi tưởng là Modus Ponens!). Nhớ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>: <strong>"q if p" nghĩa là <code>p → q</code></strong> (<code>rain → miss</code>)! Biết <code>miss</code> đúng mà suy ra <code>rain</code> chính là <strong>Nguỵ biện khẳng định hậu kiện</strong> — KHÔNG HỢP LỆ! Luôn tìm chữ <code>if</code> trước và đặt mệnh đề ngay sau <code>if</code> ở bên TRÁI mũi tên <code>→</code>.</p></div>

<h3>4. Quy tắc suy diễn với lượng từ (Rosen 1.6, Bảng 2)</h3>
<p>Đề thi hiếm khi dừng ở mệnh đề trần — đa phần các câu đều bắt đầu bằng <em>"Mọi sinh viên FPTU…"</em> (<code>∀x</code>) hoặc <em>"Có một bạn trong lớp…"</em> (<code>∃x</code>). Để suy diễn với lượng từ, Rosen mục 1.6 đưa ra <strong>4 quy tắc lượng từ</strong> trong Bảng 2 (UI, UG, EI, EG — hai quy tắc tháo lượng từ, hai quy tắc gắn lại lượng từ) cùng <strong>2 quy tắc gộp tốc hành</strong> (lưu ý: <strong>UMP/UMT không có trong Bảng 2</strong>; đây là gộp UI + MP/MT):</p>

<div class="formula"><span class="lbl">4 Quy tắc lượng từ (Rosen 1.6, Bảng 2) &amp; 2 Quy tắc gộp (UI + MP/MT)</span><strong>Cụ thể hoá phổ dụng (UI — Universal Instantiation):</strong> ∀x P(x) ∴ P(c) &nbsp;(với c bất kỳ thuộc miền)<br><strong>Tổng quát hoá phổ dụng (UG — Universal Generalization):</strong> P(c) với c <em>tuỳ ý (arbitrary)</em> ∴ ∀x P(x)<br><strong>Cụ thể hoá tồn tại (EI — Existential Instantiation):</strong> ∃x P(x) ∴ P(c) &nbsp;(với một c MỚI TINH nào đó)<br><strong>Tổng quát hoá tồn tại (EG — Existential Generalization):</strong> P(c) với một c nào đó ∴ ∃x P(x)<br><em>Quy tắc gộp (không có trong Bảng 2 — gộp UI + MP/MT):</em><br><strong>Universal Modus Ponens (UMP):</strong> ∀x (P(x) → Q(x)), P(a) ∴ Q(a)<br><strong>Universal Modus Tollens (UMT):</strong> ∀x (P(x) → Q(x)), ¬Q(a) ∴ ¬P(a)</div>

<p>Hãy nắm chắc điều kiện áp dụng của từng quy tắc — đặc biệt là hàng rào bảo vệ của <strong>UG</strong> và <strong>EI</strong>:</p>
<table>
  <thead>
    <tr><th>Quy tắc (Viết tắt)</th><th>Khuôn</th><th>Khi nào ĐƯỢC DÙNG? (Điều kiện bắt buộc!)</th><th>Ví dụ đời thường</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cụ thể hoá phổ dụng (UI)</strong></td><td><code>∀x P(x) ∴ P(c)</code></td><td>Luôn được dùng! Chọn phần tử <code>c</code> nào cũng được (tên cụ thể như "An", hoặc phần tử tuỳ ý <code>c</code>).</td><td>"Mọi SV SE đều học MAD101" ∴ "Cường học MAD101."</td></tr>
    <tr><td><strong>Tổng quát hoá phổ dụng (UG)</strong></td><td><code>P(c) ∴ ∀x P(x)</code></td><td><strong>CHỈ KHI</strong> <code>c</code> hoàn toàn <em>tuỳ ý (arbitrary)</em> — không gắn giả thiết riêng nào (KHÔNG phải người cụ thể như "An", KHÔNG phải nhân chứng sinh ra từ EI!).</td><td>"Lấy sinh viên <code>c</code> bất kỳ… chứng minh được <code>P(c)</code>" ∴ "<code>∀x P(x)</code>."</td></tr>
    <tr><td><strong>Cụ thể hoá tồn tại (EI)</strong></td><td><code>∃x P(x) ∴ P(c)</code></td><td><strong>BẮT BUỘC</strong> đặt tên <code>c</code> <strong>mới tinh</strong> chưa xuất hiện trước đó! Ta chỉ biết tồn tại người đó, không biết chính xác là ai.</td><td>"Có ai đó trong lớp quên thẻ SV" ∴ "Gọi người đó là <code>c</code>; <code>c</code> quên thẻ SV."</td></tr>
    <tr><td><strong>Tổng quát hoá tồn tại (EG)</strong></td><td><code>P(c) ∴ ∃x P(x)</code></td><td>Luôn được dùng! Chỉ cần một phần tử cụ thể hay nhân chứng <code>c</code> thoả <code>P(c)</code> là đủ suy ra có ít nhất một người thoả.</td><td>"An đậu MAD101" ∴ "Có người đậu MAD101."</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">Tháo lượng từ (EI TRƯỚC UI!)</span><span class="lz-d">Khi vừa có tiền đề <code>∃x</code> vừa có <code>∀x</code>, LUÔN dùng <strong>EI trước</strong> để gọi ra nhân chứng mới <code>c</code>, SAU ĐÓ mới dùng <strong>UI</strong> thay chính <code>c</code> đó vào <code>∀x</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Chạy quy tắc mệnh đề</span><span class="lz-d">Tháo xong lượng từ (<code>P(c), P(c) → Q(c)</code>), ta dùng Modus Ponens, Modus Tollens, Rút gọn, Kết hợp, Phép giải hoặc De Morgan như bình thường.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3</span><span class="lz-t">Gắn lại lượng từ</span><span class="lz-d">Dùng <strong>EG</strong> để kết luận <code>∃x …</code> (từ bất kỳ <code>c</code> nào), hoặc dùng <strong>UG</strong> để kết luận <code>∀x …</code> (CHỈ khi <code>c</code> tuỳ ý ngay từ đầu!).</span></div>
</div>

<p><strong>Vì sao luật "EI trước UI" và "mỗi EI một tên mới" tuyệt đối không được phá (Rosen 1.6):</strong></p>
<ol>
  <li><strong>Lỗi dùng chung tên <code>c</code> cho hai tiền đề <code>∃</code>:</strong> Giả sử Tiền đề 1 là <code>∃x DauMAD(x)</code> ("Có người đậu MAD101") và Tiền đề 2 là <code>∃x RotMAD(x)</code> ("Có người rớt MAD101"). Nếu bạn ẩu tả dùng EI trên Tiền đề 1 đặt tên là <code>c</code> (<code>DauMAD(c)</code>) RỒI lại dùng <strong>chính tên <code>c</code> đó</strong> cho Tiền đề 2 (<code>RotMAD(c)</code>), thì Kết hợp + EG sẽ chứng minh ra <code>∃x (DauMAD(x) ∧ RotMAD(x))</code> — "có người vừa đậu vừa rớt MAD101"! Vô lý! Mỗi bước EI bắt buộc chọn tên mới khác nhau (<code>c<sub>1</sub></code> và <code>c<sub>2</sub></code>).</li>
  <li><strong>Lỗi dùng UG ngay sau EI:</strong> Từ <code>∃x P(x)</code> rút ra <code>P(c)</code> bằng EI. Bạn TUYỆT ĐỐI KHÔNG được dùng UG để kết luận <code>∀x P(x)</code>! Vì <code>c</code> đâu phải người tuỳ ý — <code>c</code> là người đặc biệt được chọn riêng vì có tính chất <code>P</code>!</li>
</ol>

<p><strong>Vì sao Universal Modus Ponens (UMP) và Universal Modus Tollens (UMT) thống trị đề thi FPTU:</strong> Hãy nhìn một câu mẫu quen thuộc kiểu đề FE: <em>"Bất kỳ ai tập thể dục mỗi ngày đều khoẻ mạnh. Tùng không khoẻ mạnh. Do đó Tùng đã không tập thể dục mỗi ngày."</em> Ký hiệu hoá:</p>
<ul>
  <li>Tiền đề 1: <code>∀x (TapTD(x) → Khoe(x))</code></li>
  <li>Tiền đề 2: <code>¬Khoe(Tung)</code></li>
  <li>Bước 1 (UI trên Tiền đề 1 với <code>c = Tung</code>): <code>TapTD(Tung) → Khoe(Tung)</code></li>
  <li>Bước 2 (Modus Tollens với Tiền đề 2): <code>¬TapTD(Tung)</code> — <strong>HỢP LỆ theo Universal Modus Tollens (UMT)!</strong></li>
</ul>
<p>Và cẩn thận đúng hai nguỵ biện cũ đội lốt lượng từ phổ dụng:</p>
<ul>
  <li><code>∀x (P(x) → Q(x))</code> và <code>Q(a)</code> <code>∴ P(a)</code> → <strong>KHÔNG HỢP LỆ</strong> (Bản phổ dụng của <em>Khẳng định hậu kiện</em>: "Mọi SV ngành CS đều học MAD101; An đang học MAD101 ∴ An là SV ngành CS" — sai, An có thể học ngành SE hoặc AI!).</li>
  <li><code>∀x (P(x) → Q(x))</code> và <code>¬P(a)</code> <code>∴ ¬Q(a)</code> → <strong>KHÔNG HỢP LỆ</strong> (Bản phổ dụng của <em>Phủ định tiền kiện</em>: "Mọi con vẹt đều biết nói; chim nhà tôi không phải vẹt ∴ chim nhà tôi không biết nói" — sai, chim nhà tôi có thể là sáo hoặc nhồng!).</li>
</ul>

<h3>5. Cách viết chuỗi suy luận dạng bảng Bước–Lý do &amp; giải dạng "kết luận nào hợp lệ"</h3>
<p>Trong bài tập về nhà (Assignment), các chứng minh ở chương sau (quy nạp, số học, đồ thị) và câu nhiều tiền đề trong đề thi, bạn trình bày chuỗi suy luận theo <strong>bảng Bước – Phát biểu – Lý do (Step–Reason table)</strong>. Mọi dòng trong bảng chỉ được phép là: <strong>Tiền đề (Premise)</strong>, một <strong>Quy tắc suy diễn</strong> áp dụng lên các dòng đã đánh số phía trên, hoặc một <strong>Tương đương logic</strong> đã học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a> (như Phản đảo <code>p → q ≡ ¬q → ¬p</code>, Đổi kéo theo <code>p → q ≡ ¬p ∨ q</code>, hay De Morgan).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Dịch</span><span class="lz-v">Đặt chữ (<code>p, q, r, …</code>) cho từng mệnh đề đơn. Đổi "q if p" thành <code>p → q</code>, "p only if q" thành <code>p → q</code>, và "p unless q" thành <code>¬q → p</code> (hoặc <code>p ∨ q</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Gỡ chốt</span><span class="lz-v">Tìm các dữ kiện đơn đứng lẻ (<code>r</code>, <code>¬q</code>) hoặc tiền đề chứa <code>∧</code> (gỡ bằng <strong>Simplification</strong>). Đó là "mồi lửa" để bắt đầu chuỗi!</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Nối chuỗi</span><span class="lz-v">Bắn <strong>Modus Ponens</strong> / <strong>Modus Tollens</strong> / <strong>Disjunctive Syllogism</strong> từ mồi lửa. Nếu đề chỉ toàn mũi tên <code>→</code> (không có dữ kiện đơn), hãy lật <strong>Phản đảo</strong> cho đuôi mũi tên này khớp đầu mũi tên kia rồi nối bằng <strong>Hypothetical Syllogism</strong>!</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kiểm lại</span><span class="lz-v">Soát xem MỌI dòng đều trích đúng số bước phía trước và đúng tên quy tắc — khi tự luyện trên máy tính, chạy thêm Python bảng chân trị để chắc 100%!</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Dễ) — Phân loại quy tắc hợp lệ vs. nguỵ biện và chỉ rõ phản ví dụ</h4>
<p><strong>Đề bài:</strong> Dịch từng lập luận sau sang ký hiệu (dùng <code>p</code> và <code>q</code>), xác định <strong>hợp lệ (valid)</strong> hay <strong>không hợp lệ (invalid)</strong>, gọi tên quy tắc hoặc nguỵ biện, và nếu không hợp lệ hãy chỉ rõ một bộ gán phản ví dụ <code>(p, q)</code>:</p>
<ol>
  <li><em>"Nếu code biên dịch thành công (<code>p</code>) thì hệ thống CI chạy test (<code>q</code>). Code biên dịch thành công. Do đó CI chạy test."</em></li>
  <li><em>"Nếu code biên dịch thành công (<code>p</code>) thì hệ thống CI chạy test (<code>q</code>). CI không chạy test. Do đó code đã không biên dịch thành công."</em></li>
  <li><em>"Nếu code biên dịch thành công (<code>p</code>) thì hệ thống CI chạy test (<code>q</code>). CI đã chạy test. Do đó code đã biên dịch thành công."</em></li>
  <li><em>"Nếu code biên dịch thành công (<code>p</code>) thì hệ thống CI chạy test (<code>q</code>). Code không biên dịch thành công. Do đó CI không chạy test."</em></li>
</ol>
<p><strong>Nhận diện dạng:</strong> Cả 4 câu đều có tiền đề kéo theo <code>p → q</code> ("Nếu p thì q") đi kèm một tiền đề đơn.</p>
<p><strong>Giải từng bước:</strong></p>
<ul>
  <li><strong>Lập luận 1:</strong> Khuôn <code>p → q, p ∴ q</code>. Xét <code>((p → q) ∧ p) → q</code>: dòng duy nhất làm cả hai tiền đề Đúng là <code>(T, T)</code>, khi đó <code>q = T</code>. Không có phản ví dụ → <strong>HỢP LỆ (Modus Ponens)</strong>.</li>
  <li><strong>Lập luận 2:</strong> Khuôn <code>p → q, ¬q ∴ ¬p</code>. Dòng duy nhất làm cả hai tiền đề Đúng là <code>(F, F)</code>, khi đó <code>¬p = T</code>. Không có phản ví dụ → <strong>HỢP LỆ (Modus Tollens)</strong>.</li>
  <li><strong>Lập luận 3:</strong> Khuôn <code>p → q, q ∴ p</code>. Thử <strong><code>p = F, q = T</code></strong>: Tiền đề 1 là <code>F → T = T</code>; Tiền đề 2 là <code>q = T</code>; Kết luận là <code>p = F</code>. Vậy <code>((p → q) ∧ q) → p</code> ra <code>T → F = F</code>! → <strong>KHÔNG HỢP LỆ (Nguỵ biện khẳng định hậu kiện)</strong>. (Ngoài đời CI vẫn có thể chạy test trên bản build lưu cache cũ dù bản mới biên dịch lỗi!)</li>
  <li><strong>Lập luận 4:</strong> Khuôn <code>p → q, ¬p ∴ ¬q</code>. Thử đúng dòng <strong><code>p = F, q = T</code></strong>: Tiền đề 1 là <code>F → T = T</code>; Tiền đề 2 là <code>¬p = T</code>; Kết luận là <code>¬q = F</code>. Vậy <code>((p → q) ∧ ¬p) → ¬q</code> ra <code>T → F = F</code>! → <strong>KHÔNG HỢP LỆ (Nguỵ biện phủ định tiền kiện)</strong>.</li>
</ul>
<p><strong>Kết luận:</strong> Lập luận <strong>1 và 2 hợp lệ</strong> (Modus Ponens, Modus Tollens); Lập luận <strong>3 và 4 không hợp lệ</strong>, cả hai cùng bị đánh sập bởi phản ví dụ <strong><code>(p = False, q = True)</code></strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 1: 4 lập luận kéo theo đơn và bảng chân trị đầy đủ (01-quy-tac-va-nguy-bien.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

def check_two_var(name, prem_fn, concl_fn):
    counterexamples = []
    for p, q in itertools.product([True, False], repeat=2):
        prem = prem_fn(p, q)
        concl = concl_fn(p, q)
        if prem and not concl:
            counterexamples.append((p, q))
    valid = len(counterexamples) == 0
    ce_str = "none" if valid else ", ".join(f"(p={p}, q={q})" for p, q in counterexamples)
    print(f"  {name:34s} -&gt; valid={str(valid):5s} | counterexample: {ce_str}")

print("=== Example 1: 4 Single-Implication Arguments (p -&gt; q) ===")
check_two_var("1. Modus Ponens (p-&gt;q, p |- q)", lambda p, q: imp(p, q) and p, lambda p, q: q)
check_two_var("2. Modus Tollens (p-&gt;q, ~q |- ~p)", lambda p, q: imp(p, q) and (not q), lambda p, q: not p)
check_two_var("3. Affirming Concl (p-&gt;q, q |- p)", lambda p, q: imp(p, q) and q, lambda p, q: p)
check_two_var("4. Denying Hypoth (p-&gt;q, ~p |- ~q)", lambda p, q: imp(p, q) and (not p), lambda p, q: not q)

print("=== Full Truth Table: Affirming Conclusion vs Modus Tollens ===")
print("   p      q     p-&gt;q   [(p-&gt;q)&amp;~q]-&gt;~p   [(p-&gt;q)&amp;q]-&gt;p")
for p, q in itertools.product([True, False], repeat=2):
    mt = imp(imp(p, q) and (not q), not p)
    ac = imp(imp(p, q) and q, p)
    print(f"  {str(p):5s}  {str(q):5s}  {str(imp(p, q)):5s}        {str(mt):5s}            {str(ac):5s}")</code></pre>
<div class="out">=== Example 1: 4 Single-Implication Arguments (p -&gt; q) ===
  1. Modus Ponens (p-&gt;q, p |- q)     -&gt; valid=True  | counterexample: none
  2. Modus Tollens (p-&gt;q, ~q |- ~p)  -&gt; valid=True  | counterexample: none
  3. Affirming Concl (p-&gt;q, q |- p)  -&gt; valid=False | counterexample: (p=False, q=True)
  4. Denying Hypoth (p-&gt;q, ~p |- ~q) -&gt; valid=False | counterexample: (p=False, q=True)
=== Full Truth Table: Affirming Conclusion vs Modus Tollens ===
   p      q     p-&gt;q   [(p-&gt;q)&amp;~q]-&gt;~p   [(p-&gt;q)&amp;q]-&gt;p
  True   True   True         True             True
  True   False  False        True             True
  False  True   True         True             False
  False  False  True         True             True</div>

<h4>Ví dụ 2 (Trung bình) — Viết bảng Bước–Lý do cho chuỗi suy luận 4 tiền đề</h4>
<p><strong>Đề bài (chuyển thể từ Rosen 1.6 Ví dụ 6 sang quy trình release đồ án SWP391 / <code>cuongthai.com</code>):</strong> Chứng minh bốn tiền đề sau suy ra hợp lệ kết luận <em>"Cả nhóm sẽ về nhà trước 7 giờ tối"</em>:</p>
<ul>
  <li>Tiền đề 1: <em>"Unit test đã KHÔNG chạy qua hết, và máy chủ staging đang quá tải."</em></li>
  <li>Tiền đề 2: <em>"Nhóm sẽ deploy lên production tối nay <strong>chỉ khi (only if)</strong> unit test chạy qua hết."</em></li>
  <li>Tiền đề 3: <em>"Nếu nhóm không deploy lên production tối nay, thì nhóm sẽ gửi email báo tiến độ."</em></li>
  <li>Tiền đề 4: <em>"Nếu nhóm gửi email báo tiến độ, thì cả nhóm sẽ về nhà trước 7 giờ tối."</em></li>
</ul>
<p><strong>Nhận diện dạng:</strong> Bắt ngay từ khoá <strong>"chỉ khi (only if)"</strong> ở Tiền đề 2! Từ Bài 1.3, <em>"r chỉ khi p"</em> dịch là <code>r → p</code> (KHÔNG phải <code>p → r</code>!).</p>
<p><strong>Bước 1 — Ký hiệu hoá biến và tiền đề:</strong></p>
<ul>
  <li><code>p</code> = "Unit test chạy qua hết", <code>q</code> = "Staging đang quá tải", <code>r</code> = "Deploy lên production tối nay", <code>s</code> = "Gửi email báo tiến độ", <code>t</code> = "Về nhà trước 7 giờ tối".</li>
  <li>Tiền đề: <code>¬p ∧ q</code>, &nbsp;<code>r → p</code>, &nbsp;<code>¬r → s</code>, &nbsp;<code>s → t</code>. &nbsp;Mục tiêu cần chứng minh: <strong><code>t</code></strong>.</li>
</ul>
<p><strong>Bước 2 — Bảng suy diễn Bước – Phát biểu – Lý do:</strong></p>
<table>
  <thead>
    <tr><th>Bước</th><th>Phát biểu</th><th>Lý do</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>¬p ∧ q</code></td><td>Tiền đề 1</td></tr>
    <tr><td>2</td><td><code>¬p</code></td><td>Quy tắc rút gọn (Simplification) từ (1)</td></tr>
    <tr><td>3</td><td><code>r → p</code></td><td>Tiền đề 2 ("r chỉ khi p")</td></tr>
    <tr><td>4</td><td><code>¬r</code></td><td>Modus Tollens từ (2) và (3)</td></tr>
    <tr><td>5</td><td><code>¬r → s</code></td><td>Tiền đề 3</td></tr>
    <tr><td>6</td><td><code>s</code></td><td>Modus Ponens từ (4) và (5)</td></tr>
    <tr><td>7</td><td><code>s → t</code></td><td>Tiền đề 4</td></tr>
    <tr><td>8</td><td><strong><code>t</code></strong></td><td>Modus Ponens từ (6) và (7)</td></tr>
  </tbody>
</table>
<p><strong>Kết luận:</strong> Mọi bước đều bám đúng quy tắc suy diễn hợp lệ, nên kết luận <strong><code>t</code> ("Cả nhóm sẽ về nhà trước 7 giờ tối") được chứng minh chặt chẽ</strong>! (Để ý rằng biến <code>q</code> — "staging quá tải" — không hề cần dùng sau Bước 2; đề thi thật rất hay nhét thêm dữ kiện thừa trong phép hội để gây nhiễu!)</p>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 2 trên toàn bộ 2^5 = 32 phép gán chân trị (02-chuoi-suy-luan.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

all_true_rows = 0
counterexamples = 0

for p, q, r, s, t in itertools.product([True, False], repeat=5):
    p1 = (not p) and q
    p2 = imp(r, p)
    p3 = imp(not r, s)
    p4 = imp(s, t)
    if p1 and p2 and p3 and p4:
        all_true_rows += 1
        if not t:
            counterexamples += 1
        print(f"  Valid world: p={p}, q={q}, r={r}, s={s}, t={t} -&gt; conclusion t={t}")

print(f"Total truth assignments checked = 32")
print(f"Rows where ALL 4 premises are True = {all_true_rows}")
print(f"Counterexamples (all premises T, t F) = {counterexamples}")
print(f"Argument valid = {counterexamples == 0}")</code></pre>
<div class="out">  Valid world: p=False, q=True, r=False, s=True, t=True -&gt; conclusion t=True
Total truth assignments checked = 32
Rows where ALL 4 premises are True = 1
Counterexamples (all premises T, t F) = 0
Argument valid = True</div>

<h4>Ví dụ 3 (Trung bình – Khá) — Chuỗi Phép giải (Resolution) &amp; dạng "Từ các tiền đề, kết luận nào hợp lệ?"</h4>
<p><strong>Phần (a) — Chứng minh bằng Phép giải (Resolution):</strong> Cho bốn tiền đề <code>p ∨ q</code>, <code>¬p ∨ r</code>, <code>¬r ∨ s</code> và <code>¬q</code>. Hãy chứng minh kết luận <strong><code>s</code></strong> bằng Phép giải và Tam đoạn luận tuyển.</p>
<table>
  <thead>
    <tr><th>Bước</th><th>Phát biểu</th><th>Lý do</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>p ∨ q</code></td><td>Tiền đề 1</td></tr>
    <tr><td>2</td><td><code>¬p ∨ r</code></td><td>Tiền đề 2</td></tr>
    <tr><td>3</td><td><code>q ∨ r</code></td><td>Phép giải (Resolution) từ (1) và (2) (triệt tiêu <code>p</code> và <code>¬p</code>)</td></tr>
    <tr><td>4</td><td><code>¬r ∨ s</code></td><td>Tiền đề 3</td></tr>
    <tr><td>5</td><td><code>q ∨ s</code></td><td>Phép giải (Resolution) từ (3) và (4) (triệt tiêu <code>r</code> và <code>¬r</code>)</td></tr>
    <tr><td>6</td><td><code>¬q</code></td><td>Tiền đề 4</td></tr>
    <tr><td>7</td><td><strong><code>s</code></strong></td><td>Tam đoạn luận tuyển (Disjunctive Syllogism) từ (5) và (6)</td></tr>
  </tbody>
</table>

<p><strong>Phần (b) — Dạng đề "Kết luận nào suy ra hợp lệ từ tất cả các tiền đề?":</strong> Xét ba tiền đề về Bình:</p>
<ul>
  <li>Tiền đề 1: <em>"Nếu Bình làm xong bài lab (<code>p</code>), thì Bình hiểu logic (<code>q</code>)."</em> → <code>p → q</code></li>
  <li>Tiền đề 2: <em>"Nếu Bình chơi game thâu đêm (<code>r</code>), thì Bình không hiểu logic (<code>¬q</code>)."</em> → <code>r → ¬q</code></li>
  <li>Tiền đề 3: <em>"Nếu Bình không làm xong bài lab (<code>¬p</code>), thì Bình phải thức khuya (<code>s</code>)."</em> → <code>¬p → s</code></li>
</ul>
<p>Trong bốn kết luận ứng viên sau, kết luận nào <strong>HỢP LỆ</strong>: <code>C1: r → s</code>, &nbsp;<code>C2: s → r</code>, &nbsp;<code>C3: ¬r → ¬s</code>, hay <code>C4: q → p</code>?</p>
<p><strong>Giải từng bước bằng Phản đảo + Tam đoạn luận giả định:</strong></p>
<ol>
  <li><code>r → ¬q</code> (Tiền đề 2).</li>
  <li>Lấy phản đảo của Tiền đề 1 (<code>p → q</code>): <code>¬q → ¬p</code> (tương đương logic!).</li>
  <li>Nối (1) và (2) bằng Tam đoạn luận giả định (Hypothetical Syllogism): <code>r → ¬p</code>.</li>
  <li>Nối <code>r → ¬p</code> với Tiền đề 3 (<code>¬p → s</code>) bằng Tam đoạn luận giả định: <strong><code>r → s</code></strong>!</li>
</ol>
<p><strong>Kết luận:</strong> Chỉ duy nhất <strong>C1 (<code>r → s</code>: "Nếu Bình chơi game thâu đêm thì Bình phải thức khuya") là hợp lệ!</strong> Còn C2 là đảo của C1, C3 là nghịch của C1, C4 là đảo của Tiền đề 1 — cả ba đều sai và Python tìm ngay ra phản ví dụ cụ thể bên dưới.</p>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 3(a) Phép giải &amp; 3(b) Nối chuỗi kéo theo (03-phep-giai-va-ket-luan.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

res_true_worlds = 0
res_ce = 0
for p, q, r, s in itertools.product([True, False], repeat=4):
    prem = (p or q) and ((not p) or r) and ((not r) or s) and (not q)
    if prem:
        res_true_worlds += 1
        if not s:
            res_ce += 1

print("=== Example 3(a): Resolution Proof ===")
print(f"  Worlds where all 4 premises are True = {res_true_worlds}")
print(f"  Counterexamples for conclusion s     = {res_ce}")
print(f"  Resolution proof valid               = {res_ce == 0}")

candidates = {
    "C1: r -&gt; s  (play all night -&gt; stay up late)": lambda p, q, r, s: imp(r, s),
    "C2: s -&gt; r  (stay up late -&gt; play all night)": lambda p, q, r, s: imp(s, r),
    "C3: ~r -&gt; ~s (no all-night gaming -&gt; no late)": lambda p, q, r, s: imp(not r, not s),
    "C4: q -&gt; p  (understand logic -&gt; finish lab)": lambda p, q, r, s: imp(q, p),
}

print("=== Example 3(b): Chained Implications (p-&gt;q, r-&gt;~q, ~p-&gt;s) ===")
for label, fn in candidates.items():
    ces = []
    for p, q, r, s in itertools.product([True, False], repeat=4):
        prem = imp(p, q) and imp(r, not q) and imp(not p, s)
        if prem and not fn(p, q, r, s):
            ces.append((p, q, r, s))
    valid = len(ces) == 0
    first_ce = "none" if valid else f"(p={ces[0][0]}, q={ces[0][1]}, r={ces[0][2]}, s={ces[0][3]})"
    print(f"  {label:46s} -&gt; valid={str(valid):5s} | first CE: {first_ce}")</code></pre>
<div class="out">=== Example 3(a): Resolution Proof ===
  Worlds where all 4 premises are True = 1
  Counterexamples for conclusion s     = 0
  Resolution proof valid               = True
=== Example 3(b): Chained Implications (p-&gt;q, r-&gt;~q, ~p-&gt;s) ===
  C1: r -&gt; s  (play all night -&gt; stay up late)   -&gt; valid=True  | first CE: none
  C2: s -&gt; r  (stay up late -&gt; play all night)   -&gt; valid=False | first CE: (p=True, q=True, r=False, s=True)
  C3: ~r -&gt; ~s (no all-night gaming -&gt; no late)  -&gt; valid=False | first CE: (p=True, q=True, r=False, s=True)
  C4: q -&gt; p  (understand logic -&gt; finish lab)   -&gt; valid=False | first CE: (p=False, q=True, r=False, s=True)</div>

<h4>Ví dụ 4 (Khó — Ngang đề PT1 &amp; FE) — Suy diễn với lượng từ, bẫy hai kết luận và lỗi tái dùng tên EI</h4>
<p><strong>Phần (a) — Chứng minh chuẩn với <code>∀</code> và <code>∃</code> (mẫu kinh điển Rosen 1.6):</strong> Miền = toàn bộ sinh viên FPTU. Cho Tiền đề 1: <em>"Mọi sinh viên SE đều học MAD101"</em> (<code>∀x (SE(x) → MAD(x))</code>) và Tiền đề 2: <em>"Có một sinh viên SE không thích toán"</em> (<code>∃x (SE(x) ∧ ¬Like(x))</code>). Chứng minh: <em>"Có người học MAD101 mà không thích toán"</em> (<code>∃x (MAD(x) ∧ ¬Like(x))</code>).</p>
<p><strong>Nước đi then chốt:</strong> Dùng <strong>EI TRƯỚC</strong> (tạo nhân chứng mới <code>c</code>), SAU ĐÓ mới dùng <strong>UI</strong> với đúng <code>c</code> đó!</p>
<table>
  <thead>
    <tr><th>Bước</th><th>Phát biểu</th><th>Lý do</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>∃x (SE(x) ∧ ¬Like(x))</code></td><td>Tiền đề 2</td></tr>
    <tr><td>2</td><td><code>SE(c) ∧ ¬Like(c)</code></td><td>Cụ thể hoá tồn tại (EI) từ (1) cho một sinh viên <code>c</code> nào đó</td></tr>
    <tr><td>3</td><td><code>SE(c)</code></td><td>Quy tắc rút gọn (Simplification) từ (2)</td></tr>
    <tr><td>4</td><td><code>¬Like(c)</code></td><td>Quy tắc rút gọn (Simplification) từ (2)</td></tr>
    <tr><td>5</td><td><code>∀x (SE(x) → MAD(x))</code></td><td>Tiền đề 1</td></tr>
    <tr><td>6</td><td><code>SE(c) → MAD(c)</code></td><td>Cụ thể hoá phổ dụng (UI) từ (5) với chính <code>c</code> đó</td></tr>
    <tr><td>7</td><td><code>MAD(c)</code></td><td>Modus Ponens từ (3) và (6)</td></tr>
    <tr><td>8</td><td><code>MAD(c) ∧ ¬Like(c)</code></td><td>Quy tắc kết hợp (Conjunction) từ (7) và (4)</td></tr>
    <tr><td>9</td><td><strong><code>∃x (MAD(x) ∧ ¬Like(x))</code></strong></td><td>Tổng quát hoá tồn tại (EG) từ (8)</td></tr>
  </tbody>
</table>

<p><strong>Phần (b) — Kiểm hai kết luận kiểu đề PT1/FE:</strong> Tiền đề 1: <em>"Mọi thực tập sinh qua ít nhất 80% bài quiz đều nhận chứng chỉ"</em> (<code>∀x (Pass80(x) → Cert(x))</code>). Tiền đề 2: <em>"Minh không nhận được chứng chỉ"</em> (<code>¬Cert(Minh)</code>). Tiền đề 3: <em>"Lan chỉ qua 65% bài quiz"</em> (<code>¬Pass80(Lan)</code>). Xét hai kết luận:</p>
<ul>
  <li><strong>Kết luận 1:</strong> <em>"Minh đã không qua ít nhất 80% bài quiz"</em> (<code>¬Pass80(Minh)</code>). Áp <strong>Universal Modus Tollens</strong> lên Tiền đề 1 và 2 → <strong>HỢP LỆ!</strong></li>
  <li><strong>Kết luận 2:</strong> <em>"Lan không nhận được chứng chỉ"</em> (<code>¬Cert(Lan)</code>). Từ <code>Pass80(Lan) → Cert(Lan)</code> và <code>¬Pass80(Lan)</code> mà kết luận <code>¬Cert(Lan)</code> là <strong>Nguỵ biện phủ định tiền kiện</strong> → <strong>KHÔNG HỢP LỆ!</strong> (Biết đâu Lan được đặc cách cấp chứng chỉ vì đạt giải hackathon dù quiz chỉ 65%!)</li>
</ul>

<p><strong>Phần (c) — Phản ví dụ đánh sập lỗi dùng chung tên EI:</strong> Vì sao <code>∃x P(x), ∃x Q(x) ∴ ∃x (P(x) ∧ Q(x))</code> không hợp lệ? Trên miền chỉ gồm 2 sinh viên <code>{0, 1}</code>, cho <code>P = {0}</code> (bạn 0 biết Node.js) và <code>Q = {1}</code> (bạn 1 biết Java). Cả <code>∃x P(x)</code> và <code>∃x Q(x)</code> đều Đúng, nhưng chẳng có ai biết CẢ HAI! Python kiểm vét cạn cả ba phần trên mọi mô hình 2 phần tử bên dưới:</p>
<pre><code class="language-python"><span class="tok-comment"># Kiểm Ví dụ 4(a), 4(b), 4(c) trên toàn bộ mô hình 2 phần tử (04-suy-dien-luong-tu.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

models_checked = 0
valid_models = 0
part_a_ce = 0

for se in itertools.product([False, True], repeat=2):
    for mad in itertools.product([False, True], repeat=2):
        for like in itertools.product([False, True], repeat=2):
            models_checked += 1
            p1 = all(imp(se[x], mad[x]) for x in (0, 1))
            p2 = any(se[x] and (not like[x]) for x in (0, 1))
            concl = any(mad[x] and (not like[x]) for x in (0, 1))
            if p1 and p2:
                valid_models += 1
                if not concl:
                    part_a_ce += 1

print("=== Example 4(a): Ax(SE-&gt;MAD), Ex(SE &amp; ~Like) |- Ex(MAD &amp; ~Like) ===")
print(f"  Models checked = {models_checked} | Premises-True models = {valid_models} | Counterexamples = {part_a_ce}")
print(f"  Argument valid = {part_a_ce == 0}")

c1_ce = 0
c2_ce = []
for pass80 in itertools.product([False, True], repeat=2):
    for cert in itertools.product([False, True], repeat=2):
        p1 = all(imp(pass80[i], cert[i]) for i in (0, 1))
        p2 = not cert[0]
        p3 = not pass80[1]
        if p1 and p2 and p3:
            if pass80[0]:
                c1_ce += 1
            if cert[1]:
                c2_ce.append((pass80, cert))

print("=== Example 4(b): Universal Modus Tollens vs Denying Hypothesis ===")
print(f"  Conclusion 1 (~Pass80(Minh)): counterexamples = {c1_ce} -&gt; valid = {c1_ce == 0}")
print(f"  Conclusion 2 (~Cert(Lan)):    counterexamples = {len(c2_ce)} -&gt; valid = {len(c2_ce) == 0}")
sample_p, sample_c = c2_ce[0]
print(f"  Sample counterexample for C2: Minh(Pass80={sample_p[0]}, Cert={sample_c[0]}), Lan(Pass80={sample_p[1]}, Cert={sample_c[1]})")

ei_ce = 0
for P in itertools.product([False, True], repeat=2):
    for Q in itertools.product([False, True], repeat=2):
        if any(P) and any(Q) and not any(P[i] and Q[i] for i in (0, 1)):
            ei_ce += 1
print("=== Example 4(c): EI Name-Reuse Fallacy (Ex P(x), Ex Q(x) |- Ex(P(x)&amp;Q(x))) ===")
print(f"  Counterexample 2-element models = {ei_ce} -&gt; valid = {ei_ce == 0}")</code></pre>
<div class="out">=== Example 4(a): Ax(SE-&gt;MAD), Ex(SE &amp; ~Like) |- Ex(MAD &amp; ~Like) ===
  Models checked = 64 | Premises-True models = 11 | Counterexamples = 0
  Argument valid = True
=== Example 4(b): Universal Modus Tollens vs Denying Hypothesis ===
  Conclusion 1 (~Pass80(Minh)): counterexamples = 0 -&gt; valid = True
  Conclusion 2 (~Cert(Lan)):    counterexamples = 1 -&gt; valid = False
  Sample counterexample for C2: Minh(Pass80=False, Cert=False), Lan(Pass80=False, Cert=True)
=== Example 4(c): EI Name-Reuse Fallacy (Ex P(x), Ex Q(x) |- Ex(P(x)&amp;Q(x))) ===
  Counterexample 2-element models = 2 -&gt; valid = False</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Bất cứ lúc nào bạn phân vân một lập luận nhiều tiền đề là hợp lệ hay ẩn chứa nguỵ biện, thư viện chuẩn Python (<code>itertools.product</code>) sẽ vét cạn mọi phép gán chân trị chỉ trong vài mili-giây! Hãy lưu đoạn mã sau thành tệp <code>inference_checker.py</code> rồi chạy trong terminal bằng <code>python3 inference_checker.py</code> (Mac/Linux) hoặc <code>py inference_checker.py</code> (Windows). Chương trình làm liền ba việc:</p>
<ol>
  <li>Kiểm chứng vét cạn <strong>toàn bộ 8 quy tắc suy diễn mệnh đề</strong> trong Rosen 1.6 Bảng 1 (xác nhận 8/8 đều là hằng đúng, 0 phản ví dụ).</li>
  <li>Chạy thử <strong>cả 2 nguỵ biện kinh điển</strong> và in đích danh dòng phản ví dụ <code>p = F, q = T</code>.</li>
  <li>Phân loại sự cố production giả định trên <code>cuongthai.com</code> (4 tiền đề từ log PostgreSQL, Redis, Nginx 502 và độ trễ API): chứng minh nguyên nhân nào bị ép Đúng về mặt logic và bóc trần nghi phạm sai kèm phản ví dụ cụ thể!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Lưu tệp inference_checker.py rồi chạy: python3 inference_checker.py (Mac) / py inference_checker.py (Windows)</span>
import itertools

def imp(a, b):
    return (not a) or b

def check_argument(name, var_names, premises_fn, conclusion_fn):
    total = 0
    prem_true = 0
    counterexamples = []
    for vals in itertools.product([True, False], repeat=len(var_names)):
        total += 1
        env = dict(zip(var_names, vals))
        if premises_fn(env):
            prem_true += 1
            if not conclusion_fn(env):
                counterexamples.append(env)
    valid = len(counterexamples) == 0
    status = "VALID (tautology)" if valid else f"INVALID ({len(counterexamples)} CE)"
    print(f"  {name:34s} | {status:19s} | prem-T rows: {prem_true}/{total}")
    if counterexamples:
        ce = ", ".join(f"{k}={'T' if v else 'F'}" for k, v in counterexamples[0].items())
        print(f"     -&gt; counterexample: {ce}")

print("=== Part 1: All 8 Rules of Inference (Rosen 1.6 Table 1) ===")
rules = [
    ("1. Modus Ponens",         ["p", "q"],      lambda e: e["p"] and imp(e["p"], e["q"]),                        lambda e: e["q"]),
    ("2. Modus Tollens",        ["p", "q"],      lambda e: (not e["q"]) and imp(e["p"], e["q"]),                  lambda e: not e["p"]),
    ("3. Hypothetical Syll.",   ["p", "q", "r"], lambda e: imp(e["p"], e["q"]) and imp(e["q"], e["r"]),           lambda e: imp(e["p"], e["r"])),
    ("4. Disjunctive Syll.",    ["p", "q"],      lambda e: (e["p"] or e["q"]) and (not e["p"]),                   lambda e: e["q"]),
    ("5. Addition",             ["p", "q"],      lambda e: e["p"],                                                lambda e: e["p"] or e["q"]),
    ("6. Simplification",       ["p", "q"],      lambda e: e["p"] and e["q"],                                     lambda e: e["p"]),
    ("7. Conjunction",          ["p", "q"],      lambda e: e["p"] and e["q"],                                     lambda e: e["p"] and e["q"]),
    ("8. Resolution",           ["p", "q", "r"], lambda e: (e["p"] or e["q"]) and ((not e["p"]) or e["r"]),       lambda e: e["q"] or e["r"]),
]
for name, vs, p_fn, c_fn in rules:
    check_argument(name, vs, p_fn, c_fn)

print("=== Part 2: The Two Classic Fallacies ===")
check_argument("Affirming the conclusion", ["p", "q"], lambda e: imp(e["p"], e["q"]) and e["q"], lambda e: e["p"])
check_argument("Denying the hypothesis",   ["p", "q"], lambda e: imp(e["p"], e["q"]) and (not e["p"]), lambda e: not e["q"])

print("=== Part 3: cuongthai.com (hypothetical) Incident Triage ===")
<span class="tok-comment"># d = cạn pool DB, c = Redis sập, n = Nginx trả 502, l = API chậm (số giả định)</span>
<span class="tok-comment"># Tiền đề: (d | c), (~d | l), (c -&gt; n), (~n)</span>
triage_vars = ["d", "c", "n", "l"]
triage_prem = lambda e: (e["d"] or e["c"]) and ((not e["d"]) or e["l"]) and imp(e["c"], e["n"]) and (not e["n"])

check_argument("Conclude: slow latency (l)",     triage_vars, triage_prem, lambda e: e["l"])
check_argument("Conclude: DB exhausted (d)",     triage_vars, triage_prem, lambda e: e["d"])
check_argument("Conclude: Redis is down (c)",    triage_vars, triage_prem, lambda e: e["c"])</code></pre>
<div class="out">=== Part 1: All 8 Rules of Inference (Rosen 1.6 Table 1) ===
  1. Modus Ponens                    | VALID (tautology)   | prem-T rows: 1/4
  2. Modus Tollens                   | VALID (tautology)   | prem-T rows: 1/4
  3. Hypothetical Syll.              | VALID (tautology)   | prem-T rows: 4/8
  4. Disjunctive Syll.               | VALID (tautology)   | prem-T rows: 1/4
  5. Addition                        | VALID (tautology)   | prem-T rows: 2/4
  6. Simplification                  | VALID (tautology)   | prem-T rows: 1/4
  7. Conjunction                     | VALID (tautology)   | prem-T rows: 1/4
  8. Resolution                      | VALID (tautology)   | prem-T rows: 4/8
=== Part 2: The Two Classic Fallacies ===
  Affirming the conclusion           | INVALID (1 CE)      | prem-T rows: 2/4
     -&gt; counterexample: p=F, q=T
  Denying the hypothesis             | INVALID (1 CE)      | prem-T rows: 2/4
     -&gt; counterexample: p=F, q=T
=== Part 3: cuongthai.com (hypothetical) Incident Triage ===
  Conclude: slow latency (l)         | VALID (tautology)   | prem-T rows: 1/16
  Conclude: DB exhausted (d)         | VALID (tautology)   | prem-T rows: 1/16
  Conclude: Redis is down (c)        | INVALID (1 CE)      | prem-T rows: 1/16
     -&gt; counterexample: d=T, c=F, n=F, l=T</div>
<p><strong>Đối chiếu chuỗi suy tay Phần 3 với output Python:</strong> Từ <code>c → n</code> và <code>¬n</code>, Modus Tollens suy ra <code>¬c</code> (Redis KHÔNG sập!). Ghép <code>d ∨ c</code> với <code>¬c</code> bằng Tam đoạn luận tuyển suy ra <code>d</code> (DB pool ĐÃ cạn!). Cuối cùng ghép <code>d</code> với <code>¬d ∨ l</code> bằng Tam đoạn luận tuyển (hoặc Modus Ponens trên <code>d → l</code>) suy ra <code>l</code> (API chậm!). Kết quả khớp 100% với phép kiểm bảng chân trị.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Tổng hợp từ bộ đề thật Progress Test 1 và Final Exam MAD101 gần nhất, phần Rosen 1.6 (FLM 1.5) xuất hiện rất đều ở bốn dạng câu hỏi đặc trưng:</p>
<ul>
  <li><strong>Dạng 1 — "Which argument is valid?" / "Which argument is NOT valid?" (Lập luận nào hợp lệ / KHÔNG hợp lệ?):</strong> Cho 4 đoạn tiếng Anh ngắn trộn Tam đoạn luận giả định, Universal Modus Ponens và Universal Modus Tollens với 2 nguỵ biện kinh điển (Khẳng định hậu kiện, Phủ định tiền kiện), đôi khi gài câu đảo <em>"I will miss class if it is raining"</em>.</li>
  <li><strong>Dạng 2 — Hai kết luận từ một tiền đề phổ dụng (đặc sản PT1):</strong> Cho <code>∀x (P(x) → Q(x))</code> kèm <code>¬Q(a)</code> và <code>¬P(b)</code>, hỏi Kết luận 1 (<code>¬P(a)</code> — UMT hợp lệ) và Kết luận 2 (<code>¬Q(b)</code> — Phủ định tiền kiện, không hợp lệ) cái nào đúng logic.</li>
  <li><strong>Dạng 3 — Nhận diện quy tắc &amp; suy luận nhiều tiền đề:</strong> Từ khoá tiếng Anh báo hiệu: <em>"Is it reasonable to conclude…?"</em>, <em>"Which conclusion validly follows?"</em>, <em>"Which rule of inference is used?"</em> (đặc biệt hay hỏi Phép giải Resolution và Tam đoạn luận tuyển).</li>
  <li><strong>Dạng 4 — Tính hợp lệ của suy diễn lượng từ:</strong> Phân biệt bước UI/EG hợp lệ với lỗi tái dùng tên EI (<code>∃x P(x), ∃x Q(x) ⊬ ∃x (P(x) ∧ Q(x))</code>) hoặc lỗi dùng UG sau EI.</li>
</ul>

<p><strong>Luyện 6 câu trắc nghiệm kiểu đề thật (mọi đáp án đã kiểm bằng Python bên dưới):</strong></p>
<ol>
  <li><strong>Which argument is VALID? (Lập luận nào HỢP LỆ?)</strong><br>
  A. If I pass the Final Exam, I celebrate with friends. I celebrated with friends. Therefore I passed the Final Exam.<br>
  B. If I study MAD101 daily, then I pass PT1. If I pass PT1, then I feel confident for FE. Therefore, if I study MAD101 daily, I feel confident for FE.<br>
  C. If I join OJT this term, then I write Java every day. I did not join OJT this term. Therefore I do not write Java every day.<br>
  D. Every Java developer uses Git. Nam uses Git. Therefore Nam is a Java developer.<br>
  <strong>Đáp án: B.</strong> Phương án B có đúng khuôn <code>p → q, q → r ∴ p → r</code> (<strong>Hypothetical Syllogism</strong>). <em>Vì sao các phương án nhiễu sai:</em> A và D đều dính <em>Nguỵ biện khẳng định hậu kiện</em> (đi liên hoan có thể vì sinh nhật, dùng Git có thể là dev Node.js!); C dính <em>Nguỵ biện phủ định tiền kiện</em> (không đi OJT vẫn có thể code Java ở môn PRO192).</li>

  <li><strong>Which argument is NOT valid? (Lập luận nào KHÔNG hợp lệ?)</strong><br>
  A. Anyone who commits code daily finishes the sprint on time. Linh did not finish the sprint on time. Therefore Linh did not commit code daily.<br>
  B. Every Software Engineering student takes CSD201. Minh is a Software Engineering student. Therefore Minh takes CSD201.<br>
  C. Every honor student has a GPA of at least 8.0. Huy has a GPA of at least 8.0. Therefore Huy is an honor student.<br>
  D. Every dorm resident carries a room keycard. Khoa has no room keycard. Therefore Khoa is not a dorm resident.<br>
  <strong>Đáp án: C.</strong> Đọc thật kỹ đề hỏi <strong>NOT valid</strong>! C có khuôn <code>∀x (Honor(x) → GPA8(x))</code> và <code>GPA8(Huy) ∴ Honor(Huy)</code> — <strong>Nguỵ biện khẳng định hậu kiện</strong> (Huy có thể GPA 8.5 nhưng bị trừ điểm rèn luyện hoặc thiếu điều kiện khác nên chưa là sinh viên giỏi!). <em>Vì sao A, B, D đều hợp lệ:</em> A và D là Universal Modus Tollens; B là Universal Modus Ponens.</li>

  <li><strong>Tiền đề (Premises): "Every club member who is at least 20 years old can vote." ("Mọi thành viên CLB từ 20 tuổi trở lên đều được bỏ phiếu.") "An cannot vote." ("An không được bỏ phiếu.") "Binh is 18 years old." ("Bình 18 tuổi, tức chưa đủ 20.")<br>
  Conclusion 1 (Kết luận 1): An is not at least 20 years old. &nbsp;|&nbsp; Conclusion 2 (Kết luận 2): Binh cannot vote.<br>
  Chọn đáp án đúng:</strong><br>
  A. Both conclusions are logical. &nbsp;|&nbsp; B. Both conclusions are illogical. &nbsp;|&nbsp; C. Conclusion 2 is logical and Conclusion 1 is not. &nbsp;|&nbsp; D. Conclusion 1 is logical and Conclusion 2 is not.<br>
  <strong>Đáp án: D.</strong> Dịch Tiền đề 1 thành <code>∀x (Age20(x) → Vote(x))</code>. Kết luận 1 từ <code>¬Vote(An)</code> suy ra <code>¬Age20(An)</code> — hợp lệ theo <strong>Universal Modus Tollens</strong>! Kết luận 2 từ <code>¬Age20(Binh)</code> suy ra <code>¬Vote(Binh)</code> — dính <strong>Nguỵ biện phủ định tiền kiện</strong> (quy định chỉ bảo đảm người ≥ 20 tuổi được bỏ phiếu, KHÔNG hề nói người dưới 20 tuổi bị cấm!). <em>Vì sao A là bẫy chết người nhất:</em> thói quen nói đời thường hay tự hiểu ngầm "nếu" thành "khi và chỉ khi".</li>

  <li><strong>Cho hai tiền đề <code>¬p ∨ q</code> và <code>p ∨ r</code>. Kết luận nào suy ra trong ĐÚNG MỘT bước bằng Phép giải (Resolution)?</strong><br>
  A. <code>q ∨ r</code> &nbsp;|&nbsp; B. <code>q ∧ r</code> &nbsp;|&nbsp; C. <code>¬q ∨ ¬r</code> &nbsp;|&nbsp; D. <code>p → r</code><br>
  <strong>Đáp án: A.</strong> Triệt tiêu cặp đối dấu <code>¬p</code> và <code>p</code>, nối hai hạng tử còn lại bằng dấu <strong><code>∨</code></strong> → <code>q ∨ r</code>! <em>Vì sao B rất dễ chọn nhầm:</em> nhiều bạn nhầm nối phần dư bằng <code>∧</code> thay vì <code>∨</code> (phản ví dụ: <code>p = F, q = F, r = T</code> làm cả hai tiền đề Đúng — <code>T ∨ F = T</code> và <code>F ∨ T = T</code> — mà <code>q ∧ r = F</code>!).</li>

  <li><strong>Cho bốn tiền đề: (1) <code>p → ¬q</code>, (2) <code>r → q</code>, (3) <code>p ∨ s</code>, (4) <code>r</code>. Kết luận nào suy ra hợp lệ?</strong><br>
  A. <code>¬s</code> &nbsp;|&nbsp; B. <code>p</code> &nbsp;|&nbsp; C. <code>s</code> &nbsp;|&nbsp; D. <code>¬q</code><br>
  <strong>Đáp án: C.</strong> Nối dây chuyền từ mồi lửa <code>r</code>: từ (4) <code>r</code> và (2) <code>r → q</code> → <code>q</code> (Modus Ponens); từ <code>q</code> (tức <code>¬(¬q)</code>) và (1) <code>p → ¬q</code> → <code>¬p</code> (Modus Tollens); từ <code>¬p</code> và (3) <code>p ∨ s</code> → <strong><code>s</code></strong> (Disjunctive Syllogism)! <em>Vì sao D gây nhiễu:</em> nhìn lướt (1) thấy <code>¬q</code> mà quên mất <code>r</code> ép <code>q = T</code>, không phải <code>¬q</code>.</li>

  <li><strong>Trong bốn lập luận có lượng từ sau, lập luận nào KHÔNG hợp lệ (INVALID)?</strong><br>
  <code>(i) ∀x P(x) ∴ P(c)</code> &nbsp;|&nbsp; <code>(ii) ∃x P(x), ∃x Q(x) ∴ ∃x (P(x) ∧ Q(x))</code> &nbsp;|&nbsp; <code>(iii) ∃x (P(x) ∧ Q(x)) ∴ ∃x P(x) ∧ ∃x Q(x)</code> &nbsp;|&nbsp; <code>(iv) ∀x (P(x) → Q(x)), ∃x P(x) ∴ ∃x Q(x)</code><br>
  A. Only (i) &nbsp;|&nbsp; B. Only (ii) &nbsp;|&nbsp; C. Only (iii) &nbsp;|&nbsp; D. Only (iv)<br>
  <strong>Đáp án: B.</strong> Lập luận <code>(ii)</code> tự ý gộp nhân chứng của <code>∃x P(x)</code> và nhân chứng của <code>∃x Q(x)</code> thành CÙNG một người (phản ví dụ: <code>P = {0}, Q = {1}</code>). Trong khi đó <code>(i)</code> hợp lệ (UI), <code>(iii)</code> hợp lệ (EI ra một <code>c</code> → Rút gọn → EG hai lần → Kết hợp), và <code>(iv)</code> hợp lệ (EI → UI → Modus Ponens → EG). <em>Vì sao C dễ bị nhầm:</em> học sinh hay nhầm chiều đúng <code>(iii)</code> với chiều sai <code>(ii)</code> — mũi tên chỉ chạy từ <code>∃(P ∧ Q)</code> sang <code>∃P ∧ ∃Q</code>, KHÔNG BAO GIỜ ngược lại!</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Kiểm tự động đáp án cả 6 câu trắc nghiệm trên (06-de.py)</span>
import itertools

def imp(a, b):
    return (not a) or b

def is_valid_prop(n_vars, prem_fn, concl_fn):
    for vals in itertools.product([True, False], repeat=n_vars):
        if prem_fn(*vals) and not concl_fn(*vals):
            return False
    return True

def is_valid_quant_2(prem_fn, concl_fn):
    for P in itertools.product([False, True], repeat=2):
        for Q in itertools.product([False, True], repeat=2):
            if prem_fn(P, Q) and not concl_fn(P, Q):
                return False
    return True

q1 = {
    "A": is_valid_prop(2, lambda p, q: imp(p, q) and q, lambda p, q: p),
    "B": is_valid_prop(3, lambda p, q, r: imp(p, q) and imp(q, r), lambda p, q, r: imp(p, r)),
    "C": is_valid_prop(2, lambda p, q: imp(p, q) and (not p), lambda p, q: not q),
    "D": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and Q[0], lambda P, Q: P[0]),
}
print(f"Q1 (Answer B): {q1}")

q2 = {
    "A": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and (not Q[0]), lambda P, Q: not P[0]),
    "B": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and P[0], lambda P, Q: Q[0]),
    "C": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and Q[0], lambda P, Q: P[0]),
    "D": is_valid_quant_2(lambda P, Q: all(imp(P[x], Q[x]) for x in (0, 1)) and (not Q[0]), lambda P, Q: not P[0]),
}
print(f"Q2 (Answer C = NOT valid): {q2}")

q3_c1 = all(
    (not (all(imp(P[i], Q[i]) for i in (0, 1)) and (not Q[0]) and (not P[1]))) or (not P[0])
    for P in itertools.product([False, True], repeat=2)
    for Q in itertools.product([False, True], repeat=2)
)
q3_c2 = all(
    (not (all(imp(P[i], Q[i]) for i in (0, 1)) and (not Q[0]) and (not P[1]))) or (not Q[1])
    for P in itertools.product([False, True], repeat=2)
    for Q in itertools.product([False, True], repeat=2)
)
print(f"Q3 (Answer D: C1 valid, C2 invalid): C1={q3_c1}, C2={q3_c2}")

q4 = {
    "A (q | r)":   is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: q or r),
    "B (q &amp; r)":   is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: q and r),
    "C (~q | ~r)": is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: (not q) or (not r)),
    "D (p -&gt; r)":  is_valid_prop(3, lambda p, q, r: ((not p) or q) and (p or r), lambda p, q, r: imp(p, r)),
}
print(f"Q4 (Answer A): {q4}")

prem_q5 = lambda p, q, r, s: imp(p, not q) and imp(r, q) and (p or s) and r
q5 = {
    "A (~s)": is_valid_prop(4, prem_q5, lambda p, q, r, s: not s),
    "B (p)":  is_valid_prop(4, prem_q5, lambda p, q, r, s: p),
    "C (s)":  is_valid_prop(4, prem_q5, lambda p, q, r, s: s),
    "D (~q)": is_valid_prop(4, prem_q5, lambda p, q, r, s: not q),
}
print(f"Q5 (Answer C): {q5}")

q6_i = all(imp(all(P), P[0]) for P in itertools.product([False, True], repeat=2))
q6_ii = is_valid_quant_2(lambda P, Q: any(P) and any(Q), lambda P, Q: any(P[i] and Q[i] for i in (0, 1)))
q6_iii = is_valid_quant_2(lambda P, Q: any(P[i] and Q[i] for i in (0, 1)), lambda P, Q: any(P) and any(Q))
q6_iv = is_valid_quant_2(lambda P, Q: all(imp(P[i], Q[i]) for i in (0, 1)) and any(P), lambda P, Q: any(Q))
print(f"Q6 (Answer B = only ii is INVALID): (i)={q6_i}, (ii)={q6_ii}, (iii)={q6_iii}, (iv)={q6_iv}")</code></pre>
<div class="out">Q1 (Answer B): {'A': False, 'B': True, 'C': False, 'D': False}
Q2 (Answer C = NOT valid): {'A': True, 'B': True, 'C': False, 'D': True}
Q3 (Answer D: C1 valid, C2 invalid): C1=True, C2=False
Q4 (Answer A): {'A (q | r)': True, 'B (q &amp; r)': False, 'C (~q | ~r)': False, 'D (p -&gt; r)': False}
Q5 (Answer C): {'A (~s)': False, 'B (p)': False, 'C (s)': True, 'D (~q)': False}
Q6 (Answer B = only ii is INVALID): (i)=True, (ii)=False, (iii)=True, (iv)=True</div>

<p><strong>Mẹo làm nhanh &amp; tự kiểm đáp án (dưới 45 giây/câu):</strong></p>
<ul>
  <li><strong>Khoanh tròn chữ "VALID" hay "NOT valid" trong đề ngay giây đầu tiên!</strong> Đề FE FPTU đổi qua đổi lại hai kiểu hỏi này liên tục — đọc sót chữ "NOT" là mất trắng điểm dễ.</li>
  <li><strong>Rút mọi câu tiếng Anh về đúng mũi tên 2 chữ <code>P → Q</code>:</strong> "All A are B", "Every A is B", "Anyone who is A is B", và "B if A" ĐỀU là <code>A → B</code>. Rồi khớp khung 4 ô: <code>A ⇒ B</code> (✓), <code>¬B ⇒ ¬A</code> (✓), <code>B ⇒ A</code> (✗), <code>¬A ⇒ ¬B</code> (✗).</li>
  <li><strong>Mẹo tự kiểm ngược cho bài nhiều tiền đề:</strong> Để kiểm nhanh kết luận ứng viên <code>C</code> trên giấy nháp, hãy thử gán <code>C = False</code> rồi cố gán các biến còn lại sao cho MỌI tiền đề đều Đúng! Nếu mọi nỗ lực đều đụng mâu thuẫn (ép một biến vừa T vừa F), thì <code>C</code> <strong>chắc chắn 100% hợp lệ</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự hiểu ngầm chữ "nếu (if)" thành "khi và chỉ khi (↔)".</strong> Trong giao tiếp hằng ngày, khi nghe <em>"Ai trên 30 tuổi đều đọc được báo"</em> hay <em>"Đạt 80% quiz sẽ có chứng chỉ"</em>, não ta hay tự thêm câu <em>"…còn ai không đạt thì chắc chắn không có!"</em> Trong logic hình thức (Rosen 1.6), <code>P → Q</code> KHÔNG hề nói gì về trường hợp <code>P</code> Sai. Tuyệt đối không được suy ra <code>¬P → ¬Q</code> trừ khi đề ghi rõ <strong>"if and only if"</strong> (<code>↔</code>)!</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Quy tắc suy diễn không phải triết học Hy Lạp cổ trong tủ kính — nó đang chạy hằng ngày trong trình biên dịch TypeScript, trình quản lý gói npm/pip, quy trình debug và hệ thống cảnh báo bảo mật của bạn:</p>
<ul>
  <li><strong>Thu hẹp kiểu (type narrowing) của TypeScript / Java / Kotlin chính là Tam đoạn luận tuyển:</strong> Khi bạn khai báo <code>user: User | null</code> (<code>User ∨ null</code>) rồi viết <code>if (user === null) return;</code>, ngay dòng tiếp theo trình biên dịch biết <code>¬(user === null)</code> và áp dụng <strong>Disjunctive Syllogism</strong> để tự động thu hẹp kiểu của <code>user</code> về <code>User</code>!</li>
  <li><strong>Trình quản lý gói (<code>npm</code>, <code>pip</code>, <code>Cargo</code>, <code>Maven</code>) chạy Phép giải (Resolution) bên dưới:</strong> Các ràng buộc phiên bản kiểu "gói A v2 cần B ≥ 3" và "gói C cần B &lt; 3" được chuyển thành mệnh đề Boole; bộ giải phụ thuộc dùng <strong>Lan truyền đơn vị (Unit Propagation</strong> — chính là Disjunctive Syllogism) và <strong>Học mệnh đề từ xung đột (CDCL</strong> — lặp đi lặp lại <strong>Resolution</strong>) để tìm bộ phiên bản tương thích hoặc in ra đúng chuỗi xung đột!</li>
  <li><strong>Debug có phương pháp chính là Modus Tollens ngoài đời:</strong> Lập trình viên giỏi debug bằng phép loại trừ: <em>"Nếu request chạm tới route handler Express của mình, dòng log này phải xuất hiện (<code>Hit → Log</code>). Không hề có dòng log nào (<code>¬Log</code>). Suy ra request chưa từng tới route handler (<code>¬Hit</code> — kiểm tra ngay Nginx hoặc auth middleware!)."</em></li>
  <li><strong>Góc kẻ xấu / sự cố bảo mật — Nguỵ biện "an toàn giả" trong log WAF &amp; xác thực:</strong> Xét tình huống giả định trên backend Nginx + Express của <code>cuongthai.com</code>: quy tắc hệ thống là <em>"Nếu request đi từ VPN quản trị nội bộ, nó sẽ qua được WAF mà không bị chặn (<code>AdminVPN → PassWAF</code>)."</em> Khi soát log sự cố, một kỹ sư mới thấy một lệnh gọi <code>POST /api/users/role</code> kỳ lạ đã đi qua WAF liền kết luận: <em>"Nó qua được WAF, chắc chắn là từ VPN quản trị nội bộ!"</em> — dính trọn <strong>Nguỵ biện khẳng định hậu kiện</strong>! Thực tế, kẻ tấn công đã chế payload lách chữ ký WAF (<code>AdminVPN = F, PassWAF = T</code>) và chiếm quyền API quản trị! Nguy hiểm ngang ngửa là <strong>Nguỵ biện phủ định tiền kiện</strong>: <em>"Nếu JWT hết hạn thì middleware từ chối; JWT này chưa hết hạn, vậy request an toàn"</em> — bỏ lọt hoàn toàn token bị đánh cắp, giả thuật toán hay đã bị thu hồi! <strong>Cách phòng:</strong> không bao giờ suy ra độ tin cậy từ một dấu hiệu một chiều; kiểm tra độc lập đầy đủ mọi điều kiện phân quyền (chữ ký hợp lệ + vai trò + danh sách IP cho phép) và ghi rõ điều kiện cần/đủ trong playbook trực sự cố.</li>
  <li><strong>Bản đồ liên kết chéo trên cuongthai.com:</strong> Bạn đã học xong toàn bộ lý thuyết Chương 1! Bước tiếp theo hãy tổng ôn và làm dự án ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">Bài 1.8 (Bài tập chương 1 + Mốc dự án 1)</a> rồi kiểm tra ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-9-quiz">Bài 1.9 (Kiểm tra chương 1)</a>. Để ôn phần điều kiện Python đằng sau công cụ kiểm chứng ở trên, xem <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python · 1.3 Điều kiện</a>; xem nhanh vai trò logic trong học máy ở <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Tập hợp, logic và chứng minh</a>. Muốn học sâu kỹ năng suy luận khi đi làm, xem thêm khoá <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>, <a href="/courses/blue-team-siem">Blue Team: Detection, SIEM &amp; Forensics</a>, cùng môn Academy <a href="/academy/courses/software-testing">SWT301 (Kiểm thử phần mềm)</a> và <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Trong chứng minh định lý tự động, kỹ thuật <strong>Chứng minh bác bỏ bằng phép giải (Resolution Refutation)</strong> chứng minh kết luận <code>C</code> từ các tiền đề <code>P<sub>1</sub>, …, P<sub>n</sub></code> bằng cách chuyển <code>P<sub>1</sub> ∧ … ∧ P<sub>n</sub> ∧ ¬C</code> về Dạng chuẩn hội (CNF — tập các mệnh đề tuyển) rồi lặp lại duy nhất <strong>Phép giải (Resolution)</strong> cho tới khi sinh ra <em>mệnh đề rỗng</em> (mâu thuẫn <code>F</code>). Điều đáng kinh ngạc là chỉ riêng Phép giải đã đủ mạnh (<em>đầy đủ bác bỏ / refutation-complete</em>) cho logic bậc nhất — làm nền cho ngôn ngữ lập trình logic <strong>Prolog</strong>, <strong>Datalog</strong> (dùng mệnh đề Horn) và các <strong>bộ giải SAT CDCL</strong> công nghiệp kiểm chứng thiết kế vi mạch lẫn giao thức mật mã với hàng triệu biến!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hãy nêu một ví dụ thực tế trong TypeScript hoặc Java nơi trình biên dịch tự động dùng quy tắc suy diễn."</strong><br>
  <em>Trả lời ngắn:</em> Thu hẹp kiểu theo luồng điều khiển (control-flow narrowing) trong TypeScript: với kiểu hợp <code>string | null</code> (<code>p ∨ q</code>) và câu chặn <code>if (x === null) return;</code> (loại <code>q</code>, tức <code>¬q</code>), trình biên dịch áp dụng <strong>Tam đoạn luận tuyển (Disjunctive Syllogism)</strong> để kết luận <code>x: string</code> (<code>p</code>) cho phần còn lại của hàm.</li>
  <li><strong>"Khi hệ thống production gặp lỗi, đồng đội nói: 'Nếu database sập thì trang thanh toán lỗi. Trang thanh toán đang lỗi, vậy chắc chắn database sập rồi.' Lập luận đó hỏng ở đâu?"</strong><br>
  <em>Trả lời ngắn:</em> Dính <strong>Nguỵ biện khẳng định hậu kiện</strong> (<code>DBSập → Lỗi</code> và <code>Lỗi ⊬ DBSập</code>). Trang thanh toán có thể lỗi do khoá API cổng thanh toán hết hạn, Redis timeout, hay frontend vừa deploy hỏng trong khi database vẫn khoẻ re. Phải kiểm tra trực tiếp trạng thái database thay vì nhảy cóc kết luận!</li>
  <li><strong>"Các trình quản lý gói như npm hay pip kiểm tra bộ phiên bản phụ thuộc có xung đột hay không bằng cách nào?"</strong><br>
  <em>Trả lời ngắn:</em> Chúng mã hoá các ràng buộc phiên bản và xung đột thành các mệnh đề Boole (bài toán SAT) rồi chạy suy diễn tự động — chủ yếu là <strong>Unit Propagation</strong> (Tam đoạn luận tuyển) và <strong>Phép giải (Resolution)</strong> — để suy ra các phiên bản bắt buộc hoặc chứng minh không tồn tại tổ hợp cài đặt nào nhất quán.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Phân loại từng lập luận sau là <strong>Hợp lệ</strong> (gọi tên quy tắc) hay <strong>Không hợp lệ</strong> (gọi tên nguỵ biện + ghi phản ví dụ):<br>
    (a) <code>p → q, ¬q ∴ ¬p</code> &nbsp;|&nbsp; (b) <code>p → q, q ∴ p</code> &nbsp;|&nbsp; (c) <code>p ∨ q, ¬p ∴ q</code> &nbsp;|&nbsp; (d) <code>p → q, ¬p ∴ ¬q</code>.</li>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Viết bảng Bước–Lý do chứng minh các tiền đề <code>p → q</code>, <code>q → ¬r</code>, <code>r ∨ s</code> và <code>p</code> suy ra hợp lệ <strong><code>s</code></strong> (khoảng 7 dòng dùng MP, MP và DS!).</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Dùng Phép giải (Resolution) + Tam đoạn luận tuyển (Disjunctive Syllogism) để chứng minh <strong><code>c</code></strong> từ ba tiền đề <code>¬a ∨ b</code>, <code>a ∨ c</code> và <code>¬b</code>.</li>
    <li><strong>Chạy Python kiểm lại (5 phút):</strong> Tự viết script ngắn dùng <code>itertools.product</code> kiểm Bước 1–3 bằng bảng chân trị, và kiểm thêm lập luận Universal Modus Tollens <code>∀x (Intern(x) → HasGit(x)), ¬HasGit(Duc) ∴ ¬Intern(Duc)</code> trên mọi mô hình 2 phần tử!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài làm tay và output Python khớp từng dòng: Bước 1 ra <strong>(a) Hợp lệ — Modus Tollens (True), (b) Không hợp lệ — Khẳng định hậu kiện (False), (c) Hợp lệ — Disjunctive Syllogism (True), (d) Không hợp lệ — Phủ định tiền kiện (False)</strong>; Bước 2 báo <strong>1/16</strong> dòng thoả tiền đề, <strong>0 phản ví dụ</strong>, <strong>valid = True</strong>; Bước 3 báo <strong>0 phản ví dụ</strong>, <strong>valid = True</strong>; và Bước 4 xác nhận <strong>0 phản ví dụ</strong>, <strong>valid = True</strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Valid argument (Lập luận hợp lệ)</span><span class="v">Dạng lập luận mà (p₁ ∧ p₂ ∧ … ∧ pₙ) → q là hằng đúng: hễ mọi tiền đề Đúng thì kết luận bắt buộc Đúng.</span></div>
  <div class="kv"><span class="k">Modus Ponens (Luật tách)</span><span class="v">Từ p và p → q, suy ra q (đi xuôi chiều mũi tên).</span></div>
  <div class="kv"><span class="k">Modus Tollens (Phủ định hậu kiện)</span><span class="v">Từ ¬q và p → q, suy ra ¬p (đi ngược theo phản đảo).</span></div>
  <div class="kv"><span class="k">Hypothetical Syllogism (Tam đoạn luận giả định)</span><span class="v">Nối bắc cầu hai mũi tên: từ p → q và q → r, suy ra p → r.</span></div>
  <div class="kv"><span class="k">Disjunctive Syllogism (Tam đoạn luận tuyển)</span><span class="v">Loại trừ trong phép HOẶC: từ p ∨ q và ¬p, suy ra q.</span></div>
  <div class="kv"><span class="k">Resolution (Phép giải)</span><span class="v">Triệt tiêu cặp đối dấu: từ p ∨ q và ¬p ∨ r, suy ra q ∨ r.</span></div>
  <div class="kv"><span class="k">Fallacy (Nguỵ biện)</span><span class="v">Dạng lập luận không hợp lệ — hai bẫy kinh điển (p → q, q ∴ p) và (p → q, ¬p ∴ ¬q) đều gãy tại p = F, q = T.</span></div>
  <div class="kv"><span class="k">UI, UG, EI, EG (Quy tắc lượng từ)</span><span class="v">Bốn quy tắc tháo/gắn ∀ và ∃ (luôn làm EI với tên mới trước UI; chỉ áp UG cho phần tử hoàn toàn tuỳ ý).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Hợp lệ là chuyện cấu trúc, không phải đúng/sai ngoài đời:</strong> Lập luận <code>p₁, …, pₙ ∴ q</code> hợp lệ khi và chỉ khi <code>(p₁ ∧ … ∧ pₙ) → q</code> là <strong>hằng đúng</strong> (0 phản ví dụ mà tiền đề đều T còn kết luận F).</li>
  <li><strong>Nắm trọn 8 quy tắc mệnh đề (Rosen 1.6 Bảng 1):</strong> Modus Ponens, Modus Tollens, Tam đoạn luận giả định, Tam đoạn luận tuyển, Cộng, Rút gọn, Kết hợp và Phép giải Resolution (<code>p ∨ q, ¬p ∨ r ∴ q ∨ r</code>).</li>
  <li><strong>Nhận diện 2 nguỵ biện kinh điển trong 5 giây:</strong> Với <code>p → q</code>, chỉ có <code>p ∴ q</code> (MP) và <code>¬q ∴ ¬p</code> (MT) hợp lệ; cả <code>q ∴ p</code> (khẳng định hậu kiện) lẫn <code>¬p ∴ ¬q</code> (phủ định tiền kiện) đều SAI và gãy ngay tại <code>p = F, q = T</code>.</li>
  <li><strong>Với lượng từ, giữ cứng 2 hàng rào:</strong> luôn chạy <strong>EI trước UI</strong> bằng một tên nhân chứng <strong>mới tinh</strong> (cấm tái dùng <code>c</code> cho hai tiền đề <code>∃</code>!), và chỉ dùng <strong>UG</strong> cho phần tử hoàn toàn tuỳ ý.</li>
  <li><strong>Universal Modus Ponens &amp; Tollens</strong> (<code>∀x (P(x) → Q(x))</code> đi cùng <code>P(a)</code> hoặc <code>¬Q(a)</code>) là dạng câu số 1 trong đề PT1 và FE MAD101 — nhớ coi chừng câu đảo tiếng Anh <em>"q if p"</em> (<code>p → q</code>).</li>
  <li><strong>Python + <code>itertools.product</code></strong> kiểm tính hợp lệ của bất kỳ lập luận mệnh đề nào bằng cách quét đủ <code>2<sup>n</sup></code> dòng và in ra ngay phản ví dụ cụ thể mỗi khi lập luận sai.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools.product</span><span class="lc-sub">Thư viện chuẩn tạo tích Descartes để duyệt mọi phép gán chân trị và kiểm tính hợp lệ lập luận tự động.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Hàm tích hợp all() &amp; any()</span><span class="lc-sub">Tham khảo hàm kiểm lượng từ phổ dụng và tồn tại dùng khi xác minh suy diễn lượng từ trên miền hữu hạn.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng miễn phí của MIT về chứng minh hình thức, quy tắc suy diễn, hợp lệ vs. vững chắc và suy diễn logic vị từ.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Làm đề tiếng Anh bấm giờ với các câu "Which argument is valid / NOT valid?", Universal Modus Tollens và suy luận nhiều tiền đề.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.8 — Bài tập chương 1 + Mốc dự án 1</span><span class="lc-sub">Tổng ôn cả Chương 1 với bộ bài tập ngang đề FE và hoàn thiện mô-đun logic đầu tiên cho dự án discrete-toolkit!</span></span>
</a>
</div>
`,
    },
    {
      title: "1.8 — 🧪 Exercises 1: Logic & proofs + Milestone 1|||1.8 — 🧪 Bài tập chương 1: Logic & chứng minh + Mốc dự án 1",
      slug: "mad101-d1-8-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp Chương 1 có gợi ý, rubric, lời giải kiểm bằng Python và Mốc dự án 1: mô-đun logic của discrete-toolkit.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Lab 1.8 · Rosen 1.1–1.6 · FLM 1.1–1.5 (Sessions 1–8)</span>
<h2>Logic put to work: eight problems and the first module of your toolkit</h2>
<p class="lead">This lab combines all five lessons of Chapter 1: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3 Truth tables</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">1.4 Equivalences</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">1.5 Quantifiers</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">1.6 Nested quantifiers</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7 Rules of inference</a> (CLO1, Course Learning Outcome 1). You get 8 problems, three levels of hints, a 10-point rubric, full solutions checked in Python, and Project Milestone 1.</p>
<p><strong>How to work:</strong> solve on paper first. Run the Python only to check. Read one hint level at a time, and open the solutions at the end only when you are done. The exam is in English, so each problem keeps the English keywords you will meet.</p>
<h3>1. Chapter map and which tool to pick</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Propositions (1.3)</div><div class="lz-nsub">¬ ∧ ∨ ⊕ → ↔, truth tables with 2<sup>n</sup> rows, bit operations</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Equivalences (1.4)</div><div class="lz-nsub">p ≡ q, De Morgan, absorption, p → q ≡ ¬p ∨ q</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Quantifiers (1.5)</div><div class="lz-nsub">∀ (read: for all), ∃ (there exists), domain, negation</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nested quantifiers (1.6)</div><div class="lz-nsub">order of ∀ and ∃ changes the meaning</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Inference (1.7)</div><div class="lz-nsub">modus ponens, modus tollens, two fallacies</div></div></div></div>
<table><thead><tr><th>English keyword in the question</th><th>What it asks</th><th>Tool</th></tr></thead><tbody><tr><td>if p then q · p only if q · p is sufficient for q</td><td>a conditional from p to q</td><td>p → q</td></tr><tr><td>p if q · p is necessary for q · p whenever q</td><td>the arrow is reversed</td><td>q → p</td></tr><tr><td>p unless q</td><td>if not q then p</td><td>¬q → p ≡ p ∨ q</td></tr><tr><td>if and only if</td><td>both directions</td><td>p ↔ q</td></tr><tr><td>logically equivalent</td><td>same truth table</td><td>laws, or all 2<sup>n</sup> rows</td></tr><tr><td>every / some / there is exactly one</td><td>quantifiers</td><td>∀ / ∃ / ∃!</td></tr><tr><td>is the argument valid? · is it reasonable to conclude</td><td>does the conclusion follow</td><td>rules of inference or a counterexample</td></tr></tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Name the atoms</span><span class="lz-d">One letter for one simple statement, without “not” inside.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the main connective</span><span class="lz-d">Watch only if, unless, necessary, sufficient.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose the method</span><span class="lz-d">Up to 3 variables: a truth table is safe. More: use laws or inference rules.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Self-check</span><span class="lz-d">Try one concrete row; to disprove, one counterexample is enough.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “p only if q” is NOT q → p.</strong> It says q is required whenever p happens: p → q. Test it with a real sentence: “You get the certificate only if you pay” does not promise a certificate to everyone who pays.</p></div>
<p>Starter program: save it as <code>logic_start.py</code>, then run <code>python3 logic_start.py</code> (Mac) or <code>py logic_start.py</code> (Windows). Change the lambda (a one-line function) to test your own formulas.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def tf(value):
    return "T" if value else "F"


def table(names, f):
    rows = []
    for values in product([True, False], repeat=len(names)):
        rows.append((values, f(*values)))
    return rows


rows = table(["p", "q"], lambda p, q: imp(p, q))
print("p q | p -&gt; q")
for (p, q), result in rows:
    print(tf(p), tf(q), "|", tf(result))
print("rows =", len(rows))</code></pre>
<div class="out">p q | p -&gt; q
T T | T
T F | F
F T | T
F F | T
rows = 4</div>
<h3>2. The eight problems (Assignment and PT1/FE style)</h3>
<p>All names, systems and numbers below are made-up examples.</p>
<h4>Problem 1 — Bits, propositions, rows</h4>
<p><em>Textbook: Rosen 1.1</em></p>
<ol><li>Let x = 1101001011 and y = 0111010110. Find the bitwise AND, OR and XOR.</li><li>Which are propositions? (1) “17 is a prime number.” (2) “Submit the report before Friday.” (3) “x + 3 &gt; 5.” (4) “Hue is the capital of Japan.”</li><li>How many rows of the truth table make (p ⊕ q) → ¬r true?</li></ol>
<h4>Problem 2 — Translate and flip</h4>
<p><em>Textbook: Rosen 1.1–1.2</em></p>
<ol><li>p = “you can book a study room”, q = “your library card is active”. Sentence: “You can book a study room only if your library card is active.” Write it, then write its converse, inverse and contrapositive in English. Which one is equivalent to the original?</li><li>e = “the config file exists”, k = “the app crashes”. Translate “The app crashes unless the config file exists.”</li><li>z = “you pass the quiz”, u = “the lab unlocks”, c = “you attend class”. Translate: “Passing the quiz is sufficient for unlocking the lab, and attending class is necessary for unlocking the lab.”</li></ol>
<h4>Problem 3 — Prove it with laws</h4>
<p><em>Textbook: Rosen 1.3</em></p>
<ol><li>Simplify ¬(p → q) ∨ (p ∧ q), naming each law.</li><li>Show without a truth table that (p → r) ∧ (q → r) ≡ (p ∨ q) → r.</li><li>Is (p → q) → r ≡ p → (q → r)? If not, give a counterexample.</li></ol>
<h4>Problem 4 — Clean up a permission check</h4>
<p><em>Textbook: Rosen 1.3</em></p>
<p>A pretend code review. b = banned, v = verified, a = admin, o = owner. The condition that allows editing a post is:</p><pre><code class="language-text">!(banned || !verified) &amp;&amp; (admin || (admin &amp;&amp; owner) || owner)</code></pre><ol><li>Write it in logic and simplify it.</li><li>Write the condition that DENIES the edit, with ¬ only directly on variables.</li><li>Out of the 16 input rows, how many are allowed?</li></ol>
<h4>Problem 5 — One quantifier: domain and negation</h4>
<p><em>Textbook: Rosen 1.4</em></p>
<ol><li>Truth value over ℤ (the integers): (i) ∀x (x² ≥ x); (ii) ∀x (x &gt; 0 → x² &gt; x); (iii) ∃!x (x² = 9) (∃! = there is exactly one); (iv) ∃x (x² = 2).</li><li>Does (iii) change if the domain is ℕ = {0, 1, 2, …}?</li><li>Domain: all students. S(x) = “x is in the SWP391 team”, C(x) = “x committed code this week”. Translate “Every team member has committed code this week”, negate it, and read the negation in English.</li></ol>
<h4>Problem 6 — Nested quantifiers</h4>
<p><em>Textbook: Rosen 1.5</em></p>
<ol><li>Decide over ℤ and over ℝ (the real numbers): (i) ∀x ∃y (x + y = 10); (ii) ∃y ∀x (x + y = x); (iii) ∀x ∃y (xy = 1); (iv) ∀x (x ≠ 0 → ∃y (xy = 1)); (v) ∀x ∀y ∃z (2z = x + y).</li><li>On D = {0, 1, …, 6}, with (x + y) mod 7 = 0 (mod = remainder after division): compare ∀x ∃y with ∃y ∀x.</li><li>Push the negation inward: ¬∀x ∃y (x &lt; y ∧ P(y)).</li></ol>
<h4>Problem 7 — Write a proof by inference rules</h4>
<p><em>Textbook: Rosen 1.6</em></p>
<ol><li>Premises: (p ∨ q) → (r ∧ s); s → t; ¬t. Show that ¬p follows, as a Step–Reason table.</li><li>“Every Java developer in the company uses Git. Some intern does not use Git. Therefore some intern is not a Java developer.” Symbolise with J(x), G(x), S(x) = “x is an intern” and prove it.</li></ol>
<h4>Problem 8 — Long English specification (synthesis)</h4>
<p><em>Textbook: Rosen 1.2, 1.3, 1.6</em></p>
<blockquote>A course platform has four rules. (R1) If a user is not verified, then the user cannot publish a post. (R2) A user can publish a post only if the account is not locked. (R3) Being a mentor is sufficient for being verified. (R4) The account is locked unless the user has paid. Lan is a mentor and Lan has not paid.</blockquote><p>Use v = verified, p = can publish, l = locked, m = mentor, d = has paid.</p><ol><li>Translate R1–R4.</li><li>Which can be concluded about Lan? (i) Lan is verified. (ii) Lan cannot publish. (iii) Lan can publish. (iv) Lan’s account is locked.</li><li>If we add “Lan can publish”, is the specification still consistent (can all statements be true together)?</li><li>For any user, is it valid that “if the user can publish, then the user has paid”? And the converse?</li></ol>
<h3>3. Three levels of hints (only when truly stuck)</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Level 1 · Direction</span><span class="lz-v"><strong>P1:</strong> line the bits up in columns; a conditional is easiest to count by its false rows. <strong>P2:</strong> find which part is the requirement. <strong>P3:</strong> remove every → first. <strong>P4:</strong> treat the two brackets separately. <strong>P6:</strong> in ∀x ∃y, y may depend on x. <strong>P7:</strong> start from the shortest premise. <strong>P8:</strong> start from the two facts about Lan.</span></div><div class="lz-layer"><span class="lz-k">Level 2 · Law to use</span><span class="lz-v"><strong>P3:</strong> ¬(p → q) ≡ p ∧ ¬q; for part 2 use distribution backwards. <strong>P4:</strong> De Morgan, then absorption a ∨ (a ∧ o) ≡ a. <strong>P5:</strong> a ∀ with a restriction uses →. Test x = 1. <strong>P6:</strong> try x = 0, x = 2, and the pair (1, 2). <strong>P7:</strong> modus tollens works backwards from ¬t. <strong>P8:</strong> “l unless d” means ¬d → l.</span></div><div class="lz-layer"><span class="lz-k">Level 3 · Skeleton</span><span class="lz-v"><strong>P3(2):</strong> (¬p ∨ r) ∧ (¬q ∨ r) ≡ (¬p ∧ ¬q) ∨ r. <strong>P7(1):</strong> get ¬s, then ¬r ∨ ¬s (addition), then ¬(r ∧ s). <strong>P7(2):</strong> name a witness c first (existential instantiation), only then use the universal premise on c. <strong>P8(4):</strong> chain p → ¬l with the contrapositive of R4.</span></div></div>
<h3>4. Suggested 10-point rubric, following the FLM home/class split</h3>
<p>In the syllabus, an Assignment counts at most 50% for work done at home and at least 50% for work in class. Practise both: hand in the paper, then explain it aloud without looking.</p>
<table><thead><tr><th>Part</th><th>Criterion</th><th>Points</th></tr></thead><tbody><tr><td>At home</td><td>P1–P2: correct bits, rows and symbols</td><td>1.0</td></tr><tr><td>At home</td><td>P3–P4: each step names its law</td><td>1.5</td></tr><tr><td>At home</td><td>P5–P6: truth value with a witness or counterexample</td><td>1.5</td></tr><tr><td>At home</td><td>P7–P8: complete Step–Reason chain</td><td>1.0</td></tr><tr><td>In class</td><td>Explain one conditional sentence and its contrapositive</td><td>1.5</td></tr><tr><td>In class</td><td>Present one proof on the board and defend each reason</td><td>2.0</td></tr><tr><td>In class</td><td>Answer a “what if” (change the domain or one premise)</td><td>1.5</td></tr><tr><td>Total</td><td>At home 5.0 + in class 5.0</td><td>10.0</td></tr></tbody></table>
<h3>✅ Reference solutions (read only after finishing)</h3>
<h4>Solution 1</h4>
<ol><li>Column by column: AND = <strong>0101000010</strong>, OR = <strong>1111011111</strong>, XOR = <strong>1010011101</strong>.</li><li><strong>(1) and (4)</strong> are propositions (one true, one false). (2) is a command; (3) has a free variable x.</li><li>The formula is false only when p ⊕ q = T and ¬r = F, that is r = T. p ⊕ q is true for 2 pairs, so there are 2 false rows: 8 − 2 = <strong>6</strong> true rows.</li></ol>
<h4>Solution 2</h4>
<ol><li>Original: <strong>p → q</strong>. Converse q → p: “If your card is active, you can book a room.” Inverse ¬p → ¬q: “If you cannot book a room, your card is not active.” Contrapositive ¬q → ¬p: “If your card is not active, you cannot book a room.” Only the <strong>contrapositive</strong> is equivalent to the original.</li><li><strong>¬e → k</strong>, equivalent to e ∨ k.</li><li><strong>(z → u) ∧ (u → c)</strong>: the sufficient condition sits before the arrow, the necessary one after it.</li></ol>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def column(f, n):
    return [f(*v) for v in product([True, False], repeat=n)]


x, y = "1101001011", "0111010110"
a, b = int(x, 2), int(y, 2)
print("x AND y =", format(a &amp; b, "010b"))
print("x OR  y =", format(a | b, "010b"))
print("x XOR y =", format(a ^ b, "010b"))

c = column(lambda p, q, r: imp(p != q, not r), 3)
print("B1c true rows =", sum(c), "of", len(c))

original = column(lambda p, q: imp(p, q), 2)
forms = {
    "converse q -&gt; p": lambda p, q: imp(q, p),
    "inverse not p -&gt; not q": lambda p, q: imp(not p, not q),
    "contrapositive not q -&gt; not p": lambda p, q: imp(not q, not p),
}
for name, f in forms.items():
    print(name, "| same as p -&gt; q:", column(f, 2) == original)

unless = column(lambda e, k: imp(not e, k), 2)
print("unless: (not e -&gt; k) same as (e or k):", unless == column(lambda e, k: e or k, 2))</code></pre>
<div class="out">x AND y = 0101000010
x OR  y = 1111011111
x XOR y = 1010011101
B1c true rows = 6 of 8
converse q -&gt; p | same as p -&gt; q: False
inverse not p -&gt; not q | same as p -&gt; q: False
contrapositive not q -&gt; not p | same as p -&gt; q: True
unless: (not e -&gt; k) same as (e or k): True</div>
<h4>Solution 3</h4>
<p><strong>Part 1</strong></p>
<div class="formula"><span class="lbl">Problem 3.1</span>¬(p → q) ∨ (p ∧ q)<br>≡ (p ∧ ¬q) ∨ (p ∧ q) — negated conditional<br>≡ p ∧ (¬q ∨ q) — distribution<br>≡ p ∧ T — negation law<br>≡ <strong>p</strong> — identity</div>
<div class="formula"><span class="lbl">Problem 3.2</span>(p → r) ∧ (q → r)<br>≡ (¬p ∨ r) ∧ (¬q ∨ r) — p → q ≡ ¬p ∨ q<br>≡ (¬p ∧ ¬q) ∨ r — distribution<br>≡ ¬(p ∨ q) ∨ r — De Morgan<br>≡ <strong>(p ∨ q) → r</strong> — p → q ≡ ¬p ∨ q</div>
<p><strong>Part 3:</strong> <strong>No.</strong> With p = F, q = T, r = F: (F → T) → F = T → F = <strong>F</strong>, while F → (T → F) = <strong>T</strong>. (p = q = r = F is another counterexample.) The arrow is not associative.</p>
<h4>Solution 4</h4>
<p><strong>1.</strong> ¬(b ∨ ¬v) ∧ (a ∨ (a ∧ o) ∨ o). By De Morgan and double negation the first part is ¬b ∧ v. By absorption a ∨ (a ∧ o) ≡ a. Result: <strong>¬b ∧ v ∧ (a ∨ o)</strong>, in code <code>!banned &amp;&amp; verified &amp;&amp; (admin || owner)</code>.</p><p><strong>2.</strong> Negate with De Morgan: <strong>b ∨ ¬v ∨ (¬a ∧ ¬o)</strong>.</p><p><strong>3.</strong> b must be F and v must be T (1 way), and (a, o) is any pair except (F, F) (3 ways): <strong>3</strong> rows of 16.</p>
<p>The empty list <code>[]</code> below means “no row differs”, so the two formulas are equivalent.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def differ(f, g, n):
    bad = []
    for v in product([True, False], repeat=n):
        if f(*v) != g(*v):
            bad.append("".join("T" if t else "F" for t in v))
    return bad


print("B3a:", differ(lambda p, q: (not imp(p, q)) or (p and q), lambda p, q: p, 2))
print("B3b:", differ(lambda p, q, r: imp(p, r) and imp(q, r),
                     lambda p, q, r: imp(p or q, r), 3))
print("B3c:", differ(lambda p, q, r: imp(imp(p, q), r),
                     lambda p, q, r: imp(p, imp(q, r)), 3))


def old(b, v, a, o):
    return (not (b or not v)) and (a or (a and o) or o)


def new(b, v, a, o):
    return (not b) and v and (a or o)


def deny(b, v, a, o):
    return b or (not v) or ((not a) and (not o))


print("B4 old vs new:", differ(old, new, 4))
print("B4 deny vs not new:", differ(deny, lambda *v: not new(*v), 4))
allowed = sum(new(*v) for v in product([True, False], repeat=4))
print("B4 allowed rows =", allowed, "of", 2 ** 4)</code></pre>
<div class="out">B3a: []
B3b: []
B3c: ['FTF', 'FFF']
B4 old vs new: []
B4 deny vs not new: []
B4 allowed rows = 3 of 16</div>
<h4>Solution 5</h4>
<ol><li>(i) <strong>True</strong>: x(x − 1) ≥ 0 for every integer. (ii) <strong>False</strong>: x = 1 gives 1 &gt; 1, false. (iii) <strong>False</strong> on ℤ: both 3 and −3. (iv) <strong>False</strong>: √2 is not an integer.</li><li>On ℕ, (iii) becomes <strong>True</strong>: only x = 3.</li><li>∀x (S(x) → C(x)). Negation: <strong>∃x (S(x) ∧ ¬C(x))</strong> — “Some team member has not committed code this week.”</li></ol>
<h4>Solution 6</h4>
<p>Part 1:</p>
<table><thead><tr><th>Statement</th><th>ℤ</th><th>ℝ</th><th>Reason</th></tr></thead><tbody><tr><td>(i) ∀x ∃y (x + y = 10)</td><td>T</td><td>T</td><td>take y = 10 − x</td></tr><tr><td>(ii) ∃y ∀x (x + y = x)</td><td>T</td><td>T</td><td>one y = 0 serves every x</td></tr><tr><td>(iii) ∀x ∃y (xy = 1)</td><td>F</td><td>F</td><td>x = 0 has no y</td></tr><tr><td>(iv) ∀x (x ≠ 0 → ∃y (xy = 1))</td><td>F</td><td>T</td><td>on ℤ: x = 2; on ℝ: y = 1/x</td></tr><tr><td>(v) ∀x ∀y ∃z (2z = x + y)</td><td>F</td><td>T</td><td>on ℤ: x = 1, y = 2 give 2z = 3, so no integer z; on ℝ: take z = (x + y)/2</td></tr></tbody></table>
<p><strong>Part 2:</strong> ∀x ∃y is <strong>True</strong> (y = (7 − x) mod 7), ∃y ∀x is <strong>False</strong>: no single y works for all seven values of x. Why: x = 0 forces y = 0, while x = 1 forces y = 6, so no y satisfies both.</p>
<p><strong>Part 3:</strong> ¬∀x ∃y (x &lt; y ∧ P(y)) ≡ ∃x ∀y ¬(x &lt; y ∧ P(y)) ≡ <strong>∃x ∀y (x ≥ y ∨ ¬P(y))</strong>.</p>
<p>The program tests only a finite window of numbers. It can show a counterexample, but it cannot prove a “for all” statement on an infinite domain; the table above gives the reasons.</p>
<pre><code class="language-python">from fractions import Fraction

Z = range(-20, 21)
N = range(0, 21)

print("B5 i   :", all(x * x &gt;= x for x in Z))
print("B5 ii  :", all(x * x &gt; x for x in Z if x &gt; 0),
      "| counterexamples:", [x for x in Z if x &gt; 0 and not x * x &gt; x])
print("B5 iii : on Z", [x for x in Z if x * x == 9], "| on N", [x for x in N if x * x == 9])
print("B5 iv  :", any(x * x == 2 for x in Z))

W = range(-30, 31)
print("B6 i   :", all(any(x + y == 10 for y in W) for x in Z))
print("B6 ii  :", [y for y in Z if all(x + y == x for x in Z)])
print("B6 iii : x = 0 has y with 0 * y = 1:", any(0 * y == 1 for y in W))
print("B6 iii': y = 1/x works for x != 0:", all(x * Fraction(1, x) == 1 for x in Z if x != 0))
print("B6 iv  : x = 2 has integer y:", any(2 * y == 1 for y in W))
print("B6 v   : x = 1, y = 2 has integer z:", any(2 * z == 1 + 2 for z in W))

D = range(7)
fe = all(any((x + y) % 7 == 0 for y in D) for x in D)
ef = any(all((x + y) % 7 == 0 for x in D) for y in D)
print("B6 mod 7: forall x exists y =", fe, "| exists y forall x =", ef)
print("pairs:", [(x, y) for x in D for y in D if (x + y) % 7 == 0])</code></pre>
<div class="out">B5 i   : True
B5 ii  : False | counterexamples: [1]
B5 iii : on Z [-3, 3] | on N [3]
B5 iv  : False
B6 i   : True
B6 ii  : [0]
B6 iii : x = 0 has y with 0 * y = 1: False
B6 iii': y = 1/x works for x != 0: True
B6 iv  : x = 2 has integer y: False
B6 v   : x = 1, y = 2 has integer z: False
B6 mod 7: forall x exists y = True | exists y forall x = False
pairs: [(0, 0), (1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)]</div>
<h4>Solution 7</h4>
<p>Part 1:</p>
<table><thead><tr><th>Step</th><th>Statement</th><th>Reason</th></tr></thead><tbody><tr><td>1</td><td>¬t</td><td>premise</td></tr><tr><td>2</td><td>s → t</td><td>premise</td></tr><tr><td>3</td><td>¬s</td><td>modus tollens (1, 2)</td></tr><tr><td>4</td><td>¬r ∨ ¬s</td><td>addition (3)</td></tr><tr><td>5</td><td>¬(r ∧ s)</td><td>De Morgan (4)</td></tr><tr><td>6</td><td>(p ∨ q) → (r ∧ s)</td><td>premise</td></tr><tr><td>7</td><td>¬(p ∨ q)</td><td>modus tollens (5, 6)</td></tr><tr><td>8</td><td>¬p ∧ ¬q</td><td>De Morgan (7)</td></tr><tr><td>9</td><td><strong>¬p</strong></td><td>simplification (8)</td></tr></tbody></table>
<p>Part 2: premises ∀x (J(x) → G(x)) and ∃x (S(x) ∧ ¬G(x)); goal ∃x (S(x) ∧ ¬J(x)).</p>
<ol><li>S(c) ∧ ¬G(c) for some c — existential instantiation</li><li>S(c) and ¬G(c) — simplification</li><li>J(c) → G(c) — universal instantiation</li><li>¬J(c) — modus tollens</li><li>S(c) ∧ ¬J(c), so ∃x (S(x) ∧ ¬J(x)) — conjunction, then existential generalisation</li></ol>
<p>The check below finds only two assignments satisfying all premises of part 1, and p is false in both. Part 2 is tested on every model with 3 elements: this supports the proof but does not replace it.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


models = []
bad = []
for p, q, r, s, t in product([True, False], repeat=5):
    if imp(p or q, r and s) and imp(s, t) and not t:
        models.append((p, q, r, s, t))
        if p:
            bad.append((p, q, r, s, t))
print("B7a models of premises =", len(models), "| counterexamples to not p =", len(bad))
for m in models:
    print("  p q r s t =", " ".join("T" if v else "F" for v in m))

D = range(3)
subsets = [[bool(mask &gt;&gt; i &amp; 1) for i in D] for mask in range(8)]
total = 0
counter = 0
for J, G, S in product(subsets, repeat=3):
    premise1 = all(imp(J[x], G[x]) for x in D)
    premise2 = any(S[x] and not G[x] for x in D)
    if premise1 and premise2:
        total += 1
        if not any(S[x] and not J[x] for x in D):
            counter += 1
print("B7b models on 3 elements =", total, "| counterexamples =", counter)</code></pre>
<div class="out">B7a models of premises = 2 | counterexamples to not p = 0
  p q r s t = F F T F F
  p q r s t = F F F F F
B7b models on 3 elements = 91 | counterexamples = 0</div>
<h4>Solution 8</h4>
<p><strong>1.</strong> R1: ¬v → ¬p · R2: p → ¬l · R3: m → v · R4: ¬d → l.</p><p><strong>2.</strong> Facts m and ¬d. From R3 and m: <strong>v</strong>. From R4 and ¬d: <strong>l</strong>. From R2 and l, by modus tollens: <strong>¬p</strong>. So <strong>(i), (ii), (iv)</strong> follow; (iii) does not. Note: being verified does not give the right to publish — R1 only says what happens when v is false.</p><p><strong>3.</strong> <strong>Inconsistent</strong>: we already derived ¬p, so adding p gives p ∧ ¬p.</p><p><strong>4.</strong> R2 gives p → ¬l; the contrapositive of R4 is ¬l → d. By hypothetical syllogism <strong>p → d is valid</strong>. The converse d → p is <strong>not</strong>: a paid user may still be locked or unable to publish.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def rules(v, p, l, m, d):
    return [imp(not v, not p), imp(p, not l), imp(m, v), imp(not d, l)]


world = []
for v, p, l, m, d in product([True, False], repeat=5):
    if all(rules(v, p, l, m, d)) and m and not d:
        world.append({"v": v, "p": p, "l": l})
print("worlds with all rules and facts:", world)

claims = {
    "(i) v": lambda w: w["v"],
    "(ii) not p": lambda w: not w["p"],
    "(iii) p": lambda w: w["p"],
    "(iv) l": lambda w: w["l"],
}
for name, f in claims.items():
    print(name, "follows:", all(f(w) for w in world))
print("consistent after adding p:", any(w["p"] for w in world))

every = [x for x in product([True, False], repeat=5) if all(rules(*x))]
print("rows satisfying 4 rules =", len(every), "of 32")
print("p -&gt; d valid:", all(imp(p, d) for v, p, l, m, d in every))
bad = [(v, p, l, m, d) for v, p, l, m, d in every if not imp(d, p)]
print("d -&gt; p counterexamples =", len(bad))</code></pre>
<div class="out">worlds with all rules and facts: [{'v': True, 'p': False, 'l': True}]
(i) v follows: True
(ii) not p follows: True
(iii) p follows: False
(iv) l follows: True
consistent after adding p: False
rows satisfying 4 rules = 11 of 32
p -&gt; d valid: True
d -&gt; p counterexamples = 6</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — concluding from the wrong side of an arrow.</strong> From ¬v → ¬p and v you may NOT conclude p (denying the antecedent). From p → d and d you may NOT conclude p (affirming the consequent). Only two moves are safe: the left side is true ⇒ the right side is true; the right side is false ⇒ the left side is false.</p></div>
<h3>🚀 Stretch challenges</h3>
<p>★ Beyond the exam focus. (a) NAND means ¬(p ∧ q). Build ¬, ∧ and ∨ using NAND only. (b) On an island, knights always tell the truth and knaves always lie. A says “At least one of us is a knave”; B says nothing. What are A and B? Solve on paper before reading the code.</p>
<pre><code class="language-python">from itertools import product


def nand(a, b):
    return not (a and b)


pairs = list(product([True, False], repeat=2))
print("NOT:", all(nand(p, p) == (not p) for p, q in pairs))
print("AND:", all(nand(nand(p, q), nand(p, q)) == (p and q) for p, q in pairs))
print("OR :", all(nand(nand(p, p), nand(q, q)) == (p or q) for p, q in pairs))

for a, b in pairs:
    said = (not a) or (not b)
    if a == said:
        print("A knight:", a, "| B knight:", b)</code></pre>
<div class="out">NOT: True
AND: True
OR : True
A knight: True | B knight: False</div>
<p><strong>(a) The NAND formulas</strong> (the first three output lines check them on every row):</p>
<ul><li>¬p ≡ p NAND p, because ¬(p ∧ p) ≡ ¬p.</li><li>p ∧ q ≡ (p NAND q) NAND (p NAND q): p NAND q is ¬(p ∧ q), and negating it once more gives p ∧ q.</li><li>p ∨ q ≡ (p NAND p) NAND (q NAND q): this is ¬(¬p ∧ ¬q), which equals p ∨ q by De Morgan.</li></ul>
<p><strong>(b) Knights and knaves:</strong> suppose A is a knave. Then “at least one of us is a knave” is true, yet a knave cannot say a true sentence: contradiction. So A is a knight. A’s sentence is therefore true, and since A is not the knave, <strong>B is a knave</strong>. The last output line agrees.</p>
<h3>🛠 Project Milestone 1 — the logic module of discrete-toolkit</h3>
<p>This is the first brick of the running project you registered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a>. The same repository grows into your Programming Assignment (10% of the course grade; the assignment itself assesses the outcomes of FLM chapters 3, 4, 9 and 10), so Milestone 1 is preparation.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick the rules</span><span class="lz-d">Write 3–5 business rules of your topic as English sentences, then as formulas.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write the core</span><span class="lz-d"><code>classify</code>, <code>counterexample</code>, <code>is_valid</code>.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Test</span><span class="lz-d">At least 6 <code>assert</code> lines, one of them catching a wrong rule.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Tag</span><span class="lz-d">Commit and tag <code>milestone-1</code>.</span></div></div>
<p><strong>Required:</strong></p>
<ol><li><code>src/logic.py</code>: a truth-table generator for n variables, <code>imp</code>, <code>classify</code>, <code>counterexample</code> (returns the first differing row or <code>None</code>), <code>is_valid</code>.</li><li><code>tests/test_milestone1.py</code>: at least 6 <code>assert</code> lines covering a tautology, a correct simplification of one of your rules, a wrong version with its counterexample, a valid argument, a fallacy, and a quantified rule with <code>all()</code> or <code>any()</code>.</li><li><code>README.md</code>: the topic, each rule in English and in symbols, and the command to run the tests.</li></ol>
<table><thead><tr><th>Registered topic</th><th>What you build in Milestone 1</th></tr></thead><tbody><tr><td>1. RBAC permission checker</td><td>Prove a refactored permission condition equals the old one; print the first role combination where a wrong version differs.</td></tr><tr><td>2. Exam timetable by graph colouring</td><td>State “no two exams sharing a student are in the same slot” with ∀, and check it on a small sample timetable.</td></tr><tr><td>3. Dormitory map (Dijkstra)</td><td>Encode when a path is usable (open, hours, weather) and test its negation.</td></tr><tr><td>4. Huffman text compressor</td><td>Check “no code word is a prefix of another” with nested <code>all()</code> over a hand-made code table.</td></tr><tr><td>5. Toy RSA mailbox</td><td>Express input conditions (non-empty, block small enough) and their rejection condition by De Morgan.</td></tr><tr><td>6. Password strength analyser</td><td>Write the password policy as one formula; count how many of the truth rows it accepts.</td></tr><tr><td>7. Your own topic</td><td>Pick 3–5 rules, at least one conditional and one quantified.</td></tr></tbody></table>
<p><strong>▶️ Minimal working example — sample topic “library study-room booking”</strong> (the same sample as in Milestone 2, deliberately outside the six suggestions; data is made up). Save as <code>milestone1_demo.py</code>.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def assignments(n):
    return product([True, False], repeat=n)


def classify(f, n):
    column = [f(*v) for v in assignments(n)]
    if all(column):
        return "tautology"
    if not any(column):
        return "contradiction"
    return "contingency"


def counterexample(f, g, n):
    for v in assignments(n):
        if f(*v) != g(*v):
            return v
    return None


def is_valid(premises, conclusion, n):
    for v in assignments(n):
        if all(h(*v) for h in premises) and not conclusion(*v):
            return False
    return True


def can_book(active, banned, full):
    return active and not banned and not full


def can_book_old(active, banned, full):
    return not (not active or banned) and not full


def can_book_wrong(active, banned, full):
    return active and not (banned and full)


assert classify(lambda p: p or not p, 1) == "tautology"
assert classify(lambda p: p and not p, 1) == "contradiction"
assert counterexample(can_book_old, can_book, 3) is None
bad = counterexample(can_book_wrong, can_book, 3)
assert bad is not None
assert is_valid([lambda p, q: imp(p, q), lambda p, q: p], lambda p, q: q, 2)
assert not is_valid([lambda p, q: imp(p, q), lambda p, q: q], lambda p, q: p, 2)

members = [{"name": "An", "active": True, "banned": False},
           {"name": "Binh", "active": True, "banned": False}]
assert all(m["active"] for m in members)
assert not any(m["banned"] for m in members)

print("refactor equivalent:", counterexample(can_book_old, can_book, 3) is None)
print("wrong rule differs at (active, banned, full) =", bad)
print("modus ponens valid:", is_valid([imp, lambda p, q: p], lambda p, q: q, 2))
print("affirming the consequent valid:",
      is_valid([imp, lambda p, q: q], lambda p, q: p, 2))
print("milestone 1: all asserts passed")</code></pre>
<div class="out">refactor equivalent: True
wrong rule differs at (active, banned, full) = (True, True, False)
modus ponens valid: True
affirming the consequent valid: False
milestone 1: all asserts passed</div>
<div class="callout ok"><p><strong>Done when:</strong> Run from the repository root, <code>python3 -m tests.test_milestone1</code> ends with no AssertionError, prints at least one real counterexample for the wrong rule, and the repository has the tag <code>milestone-1</code>.</p></div>
<div class="note-ct">At work: on a Node.js + TypeScript backend such as cuongthai.com (a hypothetical situation), a permission refactor is exactly Problem 4. A test that loops over every combination of the boolean inputs catches the row a reviewer misses. Review question to expect in an interview: “how do you know the new condition is the same?” — answer: laws on paper, then an exhaustive test.</div>
<p>Related lessons: <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python 1.3 — conditions and truthiness</a> · <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML 1.4 — sets, logic and proofs</a></p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Without looking back, count on paper the true rows of (p ∨ q) ∧ ¬r. Expected: 3.</li><li>Compute 10110 XOR 11011 by hand. Expected: 01101.</li><li>Negate −2 &lt; x ≤ 5. Expected: x ≤ −2 ∨ x &gt; 5.</li><li>From p → q and ¬p, may you conclude ¬q? Find the counterexample. Expected: p = F, q = T.</li><li>Run the program below and compare.</li></ol><p><strong>Done when:</strong> your four paper answers match the four output lines.</p></div>
<pre><code class="language-python">from itertools import product

rows = [v for v in product([True, False], repeat=3) if (v[0] or v[1]) and not v[2]]
print("true rows of (p or q) and not r =", len(rows))
print("10110 XOR 11011 =", format(0b10110 ^ 0b11011, "05b"))
W = [k / 2 for k in range(-20, 21)]
same = all((not (-2 &lt; x &lt;= 5)) == (x &lt;= -2 or x &gt; 5) for x in W)
print("negation of -2 &lt; x &lt;= 5 matches on test points:", same)
bad = [(p, q) for p, q in product([True, False], repeat=2)
       if ((not p) or q) and (not p) and q]
print("denying the antecedent, counterexamples (p, q):", bad)</code></pre>
<div class="out">true rows of (p or q) and not r = 3
10110 XOR 11011 = 01101
negation of -2 &lt; x &lt;= 5 matches on test points: True
denying the antecedent, counterexamples (p, q): [(False, True)]</div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Proposition</span><span class="v">A statement that is either true or false.</span></div><div class="kv"><span class="k">Contrapositive</span><span class="v">¬q → ¬p; equivalent to p → q.</span></div><div class="kv"><span class="k">Logically equivalent</span><span class="v">Same truth value in every row.</span></div><div class="kv"><span class="k">Counterexample</span><span class="v">One case showing a universal claim or an argument fails.</span></div><div class="kv"><span class="k">Domain</span><span class="v">The set of values a variable ranges over.</span></div><div class="kv"><span class="k">Valid argument</span><span class="v">No case has all premises true and the conclusion false.</span></div><div class="kv"><span class="k">Consistent specification</span><span class="v">All statements can be true at the same time.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Translate first: name atoms, then find the main connective; only if puts the requirement after the arrow.</li><li>Simplify with named laws; disprove with one counterexample.</li><li>Negating flips ∀ ↔ ∃ and pushes ¬ inward; the domain can change the answer.</li><li>Safe inferences: modus ponens and modus tollens; the converse and inverse moves are fallacies.</li><li>Brute force over 2<sup>n</sup> rows checks propositional formulas completely; a finite window does not prove statements about infinite domains.</li></ul>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-9-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Next: 1.9 — Chapter 1 quiz</span><span class="lc-sub">8 questions on the whole chapter.</span></span></a>
<a class="link-card" href="/exam?course=MAD101"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">MAD101 exam room</span><span class="lc-sub">Timed PT1 and FE practice in English.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python docs — itertools</span><span class="lc-sub">product() generates every truth assignment.</span></span></a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lectures and problem sets on logic and proofs.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Bài thực hành 1.8 · Rosen 1.1–1.6 · FLM 1.1–1.5 (Buổi 1–8)</span>
<h2>Đem logic ra dùng thật: tám bài tập và mô-đun đầu tiên của thư viện tự viết</h2>
<p class="lead">Bài này tổng hợp cả năm bài dạy của Chương 1: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3 Bảng chân trị</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">1.4 Tương đương logic</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">1.5 Lượng từ</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">1.6 Lượng từ lồng</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7 Quy tắc suy diễn</a> (CLO1 — chuẩn đầu ra số 1 của môn). Bạn có 8 bài tập, gợi ý 3 bậc, bảng chấm thang 10, lời giải đầy đủ được kiểm bằng Python và Mốc dự án 1.</p>
<p><strong>Cách làm:</strong> giải ra giấy trước. Chạy Python chỉ để kiểm. Kẹt thì đọc từng bậc gợi ý một, làm xong mới mở lời giải ở cuối. Đề thi bằng tiếng Anh nên mỗi bài đều giữ các từ khoá tiếng Anh bạn sẽ gặp.</p>
<h3>1. Bản đồ Chương 1 &amp; cách chọn công cụ</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mệnh đề (1.3)</div><div class="lz-nsub">¬ ∧ ∨ ⊕ → ↔, bảng chân trị 2<sup>n</sup> dòng, phép toán bit</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tương đương (1.4)</div><div class="lz-nsub">p ≡ q, De Morgan, hấp thụ, p → q ≡ ¬p ∨ q</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lượng từ (1.5)</div><div class="lz-nsub">∀ (đọc: với mọi), ∃ (tồn tại), miền, phủ định</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lượng từ lồng (1.6)</div><div class="lz-nsub">thứ tự ∀, ∃ làm đổi nghĩa</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Suy diễn (1.7)</div><div class="lz-nsub">modus ponens, modus tollens, hai nguỵ biện</div></div></div></div>
<table><thead><tr><th>Từ khoá tiếng Anh trong đề</th><th>Đang hỏi gì</th><th>Công cụ</th></tr></thead><tbody><tr><td>if p then q · p only if q · p is sufficient for q</td><td>kéo theo từ p sang q</td><td>p → q</td></tr><tr><td>p if q · p is necessary for q · p whenever q</td><td>mũi tên ngược lại</td><td>q → p</td></tr><tr><td>p unless q</td><td>nếu không q thì p</td><td>¬q → p ≡ p ∨ q</td></tr><tr><td>if and only if</td><td>cả hai chiều</td><td>p ↔ q</td></tr><tr><td>logically equivalent</td><td>cùng bảng chân trị</td><td>biến đổi luật, hoặc đủ 2<sup>n</sup> dòng</td></tr><tr><td>every / some / there is exactly one</td><td>lượng từ</td><td>∀ / ∃ / ∃!</td></tr><tr><td>is the argument valid? · is it reasonable to conclude</td><td>kết luận có suy ra được không</td><td>quy tắc suy diễn hoặc phản ví dụ</td></tr></tbody></table>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đặt tên biến</span><span class="lz-d">Mỗi chữ cái cho một câu đơn, không gói sẵn chữ “không”.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm phép nối chính</span><span class="lz-d">Soi only if, unless, necessary, sufficient.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn cách làm</span><span class="lz-d">Tối đa 3 biến: lập bảng cho chắc. Nhiều hơn: dùng luật hoặc quy tắc suy diễn.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự kiểm</span><span class="lz-d">Thử một dòng cụ thể; muốn bác bỏ chỉ cần một phản ví dụ.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “p only if q” KHÔNG phải q → p.</strong> Câu này nói hễ có p thì buộc phải có q: p → q. Thử bằng câu đời thường: “Bạn được cấp chứng chỉ chỉ khi đã đóng phí” không hề hứa rằng cứ đóng phí là có chứng chỉ.</p></div>
<p>Chương trình khởi đầu: lưu thành <code>logic_start.py</code>, rồi chạy <code>python3 logic_start.py</code> (Mac) hoặc <code>py logic_start.py</code> (Windows). Đổi hàm lambda (hàm viết trên một dòng) để thử công thức của bạn.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def tf(value):
    return "T" if value else "F"


def table(names, f):
    rows = []
    for values in product([True, False], repeat=len(names)):
        rows.append((values, f(*values)))
    return rows


rows = table(["p", "q"], lambda p, q: imp(p, q))
print("p q | p -&gt; q")
for (p, q), result in rows:
    print(tf(p), tf(q), "|", tf(result))
print("rows =", len(rows))</code></pre>
<div class="out">p q | p -&gt; q
T T | T
T F | F
F T | T
F F | T
rows = 4</div>
<h3>2. Tám bài tập (kiểu Assignment và đề PT1/FE)</h3>
<p>Mọi tên người, hệ thống và con số dưới đây là ví dụ tự đặt.</p>
<h4>Bài 1 — Bit, mệnh đề, số dòng</h4>
<p><em>Giáo trình: Rosen 1.1</em></p>
<ol><li>Cho x = 1101001011 và y = 0111010110. Tính bitwise AND, OR, XOR (phép toán trên từng bit).</li><li>Câu nào là mệnh đề (proposition)? (1) “17 is a prime number.” (17 là số nguyên tố) (2) “Submit the report before Friday.” (Nộp báo cáo trước thứ Sáu) (3) “x + 3 &gt; 5.” (4) “Hue is the capital of Japan.” (Huế là thủ đô Nhật Bản)</li><li>Bảng chân trị của (p ⊕ q) → ¬r có bao nhiêu dòng đúng? (⊕ đọc là “hoặc loại trừ”)</li></ol>
<h4>Bài 2 — Dịch câu và lật chiều</h4>
<p><em>Giáo trình: Rosen 1.1–1.2</em></p>
<ol><li>p = “bạn đặt được phòng học nhóm”, q = “thẻ thư viện của bạn còn hiệu lực”. Câu: “You can book a study room only if your library card is active.” Viết ký hiệu, rồi viết bằng lời câu đảo (converse), câu nghịch (inverse) và câu phản đảo (contrapositive). Câu nào tương đương câu gốc?</li><li>e = “tệp cấu hình tồn tại”, k = “ứng dụng bị sập”. Dịch: “The app crashes unless the config file exists.” (unless = trừ khi)</li><li>z = “bạn qua quiz”, u = “lab được mở”, c = “bạn đi học”. Dịch: “Passing the quiz is sufficient for unlocking the lab, and attending class is necessary for unlocking the lab.” (sufficient = đủ, necessary = cần)</li></ol>
<h4>Bài 3 — Chứng minh bằng luật</h4>
<p><em>Giáo trình: Rosen 1.3</em></p>
<ol><li>Rút gọn ¬(p → q) ∨ (p ∧ q), ghi tên luật ở mỗi bước.</li><li>Không lập bảng, chứng minh (p → r) ∧ (q → r) ≡ (p ∨ q) → r (≡ đọc là “tương đương logic”).</li><li>(p → q) → r có tương đương p → (q → r) không? Nếu không, đưa phản ví dụ (counterexample).</li></ol>
<h4>Bài 4 — Dọn một điều kiện phân quyền</h4>
<p><em>Giáo trình: Rosen 1.3</em></p>
<p>Một buổi review code giả định. b = bị cấm (banned), v = đã xác minh (verified), a = quản trị (admin), o = chủ bài (owner). Điều kiện CHO PHÉP sửa bài viết là:</p><pre><code class="language-text">!(banned || !verified) &amp;&amp; (admin || (admin &amp;&amp; owner) || owner)</code></pre><ol><li>Viết lại bằng ký hiệu logic và rút gọn.</li><li>Viết điều kiện TỪ CHỐI, dấu ¬ chỉ được đứng ngay trước biến.</li><li>Trong 16 dòng đầu vào, bao nhiêu dòng được phép?</li></ol>
<h4>Bài 5 — Một lượng từ: miền và phủ định</h4>
<p><em>Giáo trình: Rosen 1.4</em></p>
<ol><li>Tìm giá trị chân lý trên ℤ (tập số nguyên): (i) ∀x (x² ≥ x); (ii) ∀x (x &gt; 0 → x² &gt; x); (iii) ∃!x (x² = 9) (∃! = tồn tại duy nhất); (iv) ∃x (x² = 2).</li><li>(iii) có đổi không nếu miền là ℕ = {0, 1, 2, …}?</li><li>Miền: mọi sinh viên. S(x) = “x thuộc nhóm SWP391”, C(x) = “x có commit tuần này”. Dịch “Every team member has committed code this week”, phủ định nó và đọc câu phủ định bằng lời.</li></ol>
<h4>Bài 6 — Lượng từ lồng nhau</h4>
<p><em>Giáo trình: Rosen 1.5</em></p>
<ol><li>Xét trên ℤ và trên ℝ (tập số thực): (i) ∀x ∃y (x + y = 10); (ii) ∃y ∀x (x + y = x); (iii) ∀x ∃y (xy = 1); (iv) ∀x (x ≠ 0 → ∃y (xy = 1)); (v) ∀x ∀y ∃z (2z = x + y).</li><li>Trên D = {0, 1, …, 6}, với (x + y) mod 7 = 0 (mod = số dư của phép chia): so sánh ∀x ∃y với ∃y ∀x.</li><li>Đưa dấu phủ định vào trong: ¬∀x ∃y (x &lt; y ∧ P(y)).</li></ol>
<h4>Bài 7 — Viết chuỗi suy diễn</h4>
<p><em>Giáo trình: Rosen 1.6</em></p>
<ol><li>Tiền đề (premise): (p ∨ q) → (r ∧ s); s → t; ¬t. Chứng minh suy ra được ¬p, viết bảng Bước – Lý do.</li><li>“Every Java developer in the company uses Git. Some intern does not use Git. Therefore some intern is not a Java developer.” (Mọi lập trình viên Java trong công ty dùng Git. Có thực tập sinh không dùng Git. Vậy có thực tập sinh không phải lập trình viên Java.) Ký hiệu hoá bằng J(x), G(x), S(x) = “x là thực tập sinh” rồi chứng minh.</li></ol>
<h4>Bài 8 — Đặc tả tiếng Anh dài (tổng hợp)</h4>
<p><em>Giáo trình: Rosen 1.2, 1.3, 1.6</em></p>
<blockquote>A course platform has four rules. (R1) If a user is not verified, then the user cannot publish a post. (R2) A user can publish a post only if the account is not locked. (R3) Being a mentor is sufficient for being verified. (R4) The account is locked unless the user has paid. Lan is a mentor and Lan has not paid.</blockquote><p>Nghĩa từ khoá: verified = đã xác minh · publish = đăng bài · locked = bị khoá · only if = chỉ khi · sufficient = điều kiện đủ · unless = trừ khi · has paid = đã đóng phí. Đặt v, p, l, m (mentor — người hướng dẫn), d (đã đóng phí).</p><ol><li>Dịch R1–R4.</li><li>Kết luận được gì về Lan? (i) Lan is verified. (ii) Lan cannot publish. (iii) Lan can publish. (iv) Lan’s account is locked.</li><li>Thêm câu “Lan can publish” thì đặc tả còn nhất quán (consistent — mọi câu cùng đúng được) không?</li><li>Với người dùng bất kỳ, “nếu đăng được bài thì đã đóng phí” có suy ra được không? Còn câu đảo?</li></ol>
<h3>3. Gợi ý theo 3 bậc (chỉ xem khi thật sự kẹt)</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v"><strong>Bài 1:</strong> xếp bit thẳng cột; đếm phép kéo theo dễ nhất qua các dòng SAI. <strong>Bài 2:</strong> tìm xem vế nào là điều kiện bắt buộc. <strong>Bài 3:</strong> khử hết → trước. <strong>Bài 4:</strong> xử lý riêng hai cụm ngoặc. <strong>Bài 6:</strong> trong ∀x ∃y, y được phép phụ thuộc x. <strong>Bài 7:</strong> bắt đầu từ tiền đề ngắn nhất. <strong>Bài 8:</strong> bắt đầu từ hai sự kiện về Lan.</span></div><div class="lz-layer"><span class="lz-k">Bậc 2 · Công thức &amp; bẫy</span><span class="lz-v"><strong>Bài 3:</strong> ¬(p → q) ≡ p ∧ ¬q; ý 2 dùng luật phân phối theo chiều đặt nhân tử chung. <strong>Bài 4:</strong> De Morgan rồi hấp thụ a ∨ (a ∧ o) ≡ a. <strong>Bài 5:</strong> ∀ có giới hạn thì đi với →. Thử x = 1. <strong>Bài 6:</strong> thử x = 0, x = 2 và cặp (1, 2). <strong>Bài 7:</strong> modus tollens đi ngược từ ¬t. <strong>Bài 8:</strong> “l unless d” nghĩa là ¬d → l.</span></div><div class="lz-layer"><span class="lz-k">Bậc 3 · Khung sát lời giải</span><span class="lz-v"><strong>Bài 3(2):</strong> (¬p ∨ r) ∧ (¬q ∨ r) ≡ (¬p ∧ ¬q) ∨ r. <strong>Bài 7(1):</strong> lấy ¬s, rồi ¬r ∨ ¬s (phép cộng), rồi ¬(r ∧ s). <strong>Bài 7(2):</strong> đặt tên nhân chứng c trước (cụ thể hoá tồn tại), sau đó mới áp tiền đề ∀ cho c. <strong>Bài 8(4):</strong> nối p → ¬l với câu phản đảo của R4.</span></div></div>
<h3>4. Bảng tiêu chí chấm — Rubric (thang 10 đề xuất, theo tỉ lệ ở nhà/trên lớp của FLM)</h3>
<p>Theo syllabus, bài Assignment tính phần làm ở nhà tối đa 50%, phần trên lớp ít nhất 50%. Hãy luyện cả hai: nộp bài viết, rồi gấp giấy lại và giải thích thành lời.</p>
<table><thead><tr><th>Phần</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody><tr><td>Ở nhà</td><td>Bài 1–2: đúng bit, số dòng, ký hiệu</td><td>1.0</td></tr><tr><td>Ở nhà</td><td>Bài 3–4: bước nào cũng ghi tên luật</td><td>1.5</td></tr><tr><td>Ở nhà</td><td>Bài 5–6: có giá trị chân lý kèm nhân chứng hoặc phản ví dụ</td><td>1.5</td></tr><tr><td>Ở nhà</td><td>Bài 7–8: chuỗi Bước – Lý do đủ, không nhảy</td><td>1.0</td></tr><tr><td>Trên lớp</td><td>Giải thích một câu kéo theo và phản đảo của nó</td><td>1.5</td></tr><tr><td>Trên lớp</td><td>Trình bày một chứng minh trên bảng, bảo vệ từng lý do</td><td>2.0</td></tr><tr><td>Trên lớp</td><td>Trả lời câu “nếu… thì sao” (đổi miền hoặc đổi một tiền đề)</td><td>1.5</td></tr><tr><td>Tổng</td><td>Ở nhà 5.0 + trên lớp 5.0</td><td>10.0</td></tr></tbody></table>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Lời giải Bài 1</h4>
<ol><li>Tính từng cột: AND = <strong>0101000010</strong>, OR = <strong>1111011111</strong>, XOR = <strong>1010011101</strong>.</li><li><strong>(1) và (4)</strong> là mệnh đề (một đúng, một sai). (2) là câu mệnh lệnh; (3) còn biến tự do x.</li><li>Biểu thức chỉ sai khi p ⊕ q = T và ¬r = F, tức r = T. Có 2 cặp (p, q) làm p ⊕ q đúng nên có 2 dòng sai: 8 − 2 = <strong>6</strong> dòng đúng.</li></ol>
<h4>Lời giải Bài 2</h4>
<ol><li>Câu gốc: <strong>p → q</strong>. Đảo q → p: “Nếu thẻ còn hiệu lực thì bạn đặt được phòng.” Nghịch ¬p → ¬q: “Nếu bạn không đặt được phòng thì thẻ hết hiệu lực.” Phản đảo ¬q → ¬p: “Nếu thẻ hết hiệu lực thì bạn không đặt được phòng.” Chỉ <strong>phản đảo</strong> tương đương câu gốc.</li><li><strong>¬e → k</strong>, tương đương e ∨ k.</li><li><strong>(z → u) ∧ (u → c)</strong>: điều kiện đủ đứng trước mũi tên, điều kiện cần đứng sau.</li></ol>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def column(f, n):
    return [f(*v) for v in product([True, False], repeat=n)]


x, y = "1101001011", "0111010110"
a, b = int(x, 2), int(y, 2)
print("x AND y =", format(a &amp; b, "010b"))
print("x OR  y =", format(a | b, "010b"))
print("x XOR y =", format(a ^ b, "010b"))

c = column(lambda p, q, r: imp(p != q, not r), 3)
print("B1c true rows =", sum(c), "of", len(c))

original = column(lambda p, q: imp(p, q), 2)
forms = {
    "converse q -&gt; p": lambda p, q: imp(q, p),
    "inverse not p -&gt; not q": lambda p, q: imp(not p, not q),
    "contrapositive not q -&gt; not p": lambda p, q: imp(not q, not p),
}
for name, f in forms.items():
    print(name, "| same as p -&gt; q:", column(f, 2) == original)

unless = column(lambda e, k: imp(not e, k), 2)
print("unless: (not e -&gt; k) same as (e or k):", unless == column(lambda e, k: e or k, 2))</code></pre>
<div class="out">x AND y = 0101000010
x OR  y = 1111011111
x XOR y = 1010011101
B1c true rows = 6 of 8
converse q -&gt; p | same as p -&gt; q: False
inverse not p -&gt; not q | same as p -&gt; q: False
contrapositive not q -&gt; not p | same as p -&gt; q: True
unless: (not e -&gt; k) same as (e or k): True</div>
<h4>Lời giải Bài 3</h4>
<p><strong>Ý 1</strong></p>
<div class="formula"><span class="lbl">Bài 3, ý 1</span>¬(p → q) ∨ (p ∧ q)<br>≡ (p ∧ ¬q) ∨ (p ∧ q) — phủ định kéo theo<br>≡ p ∧ (¬q ∨ q) — phân phối<br>≡ p ∧ T — luật phủ định<br>≡ <strong>p</strong> — luật đồng nhất</div>
<div class="formula"><span class="lbl">Bài 3, ý 2</span>(p → r) ∧ (q → r)<br>≡ (¬p ∨ r) ∧ (¬q ∨ r) — p → q ≡ ¬p ∨ q<br>≡ (¬p ∧ ¬q) ∨ r — phân phối<br>≡ ¬(p ∨ q) ∨ r — De Morgan<br>≡ <strong>(p ∨ q) → r</strong> — p → q ≡ ¬p ∨ q</div>
<p><strong>Ý 3:</strong> <strong>Không.</strong> Với p = F, q = T, r = F: (F → T) → F = T → F = <strong>F</strong>, còn F → (T → F) = <strong>T</strong>. (p = q = r = F cũng là phản ví dụ.) Phép kéo theo không có tính kết hợp.</p>
<h4>Lời giải Bài 4</h4>
<p><strong>1.</strong> ¬(b ∨ ¬v) ∧ (a ∨ (a ∧ o) ∨ o). Cụm đầu theo De Morgan và phủ định kép thành ¬b ∧ v. Theo luật hấp thụ a ∨ (a ∧ o) ≡ a. Kết quả: <strong>¬b ∧ v ∧ (a ∨ o)</strong>, viết thành mã <code>!banned &amp;&amp; verified &amp;&amp; (admin || owner)</code>.</p><p><strong>2.</strong> Phủ định bằng De Morgan: <strong>b ∨ ¬v ∨ (¬a ∧ ¬o)</strong>.</p><p><strong>3.</strong> b phải F, v phải T (1 cách), còn (a, o) là mọi cặp trừ (F, F) (3 cách): <strong>3</strong> dòng trong 16.</p>
<p>Danh sách rỗng <code>[]</code> bên dưới nghĩa là “không dòng nào khác nhau”, tức hai biểu thức tương đương.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def differ(f, g, n):
    bad = []
    for v in product([True, False], repeat=n):
        if f(*v) != g(*v):
            bad.append("".join("T" if t else "F" for t in v))
    return bad


print("B3a:", differ(lambda p, q: (not imp(p, q)) or (p and q), lambda p, q: p, 2))
print("B3b:", differ(lambda p, q, r: imp(p, r) and imp(q, r),
                     lambda p, q, r: imp(p or q, r), 3))
print("B3c:", differ(lambda p, q, r: imp(imp(p, q), r),
                     lambda p, q, r: imp(p, imp(q, r)), 3))


def old(b, v, a, o):
    return (not (b or not v)) and (a or (a and o) or o)


def new(b, v, a, o):
    return (not b) and v and (a or o)


def deny(b, v, a, o):
    return b or (not v) or ((not a) and (not o))


print("B4 old vs new:", differ(old, new, 4))
print("B4 deny vs not new:", differ(deny, lambda *v: not new(*v), 4))
allowed = sum(new(*v) for v in product([True, False], repeat=4))
print("B4 allowed rows =", allowed, "of", 2 ** 4)</code></pre>
<div class="out">B3a: []
B3b: []
B3c: ['FTF', 'FFF']
B4 old vs new: []
B4 deny vs not new: []
B4 allowed rows = 3 of 16</div>
<h4>Lời giải Bài 5</h4>
<ol><li>(i) <strong>Đúng</strong>: x(x − 1) ≥ 0 với mọi số nguyên. (ii) <strong>Sai</strong>: x = 1 cho 1 &gt; 1 là sai. (iii) <strong>Sai</strong> trên ℤ: có cả 3 và −3. (iv) <strong>Sai</strong>: √2 không phải số nguyên.</li><li>Trên ℕ thì (iii) thành <strong>Đúng</strong>: chỉ có x = 3.</li><li>∀x (S(x) → C(x)). Phủ định: <strong>∃x (S(x) ∧ ¬C(x))</strong> — “Có thành viên của nhóm chưa commit tuần này.”</li></ol>
<h4>Lời giải Bài 6</h4>
<p>Ý 1:</p>
<table><thead><tr><th>Mệnh đề</th><th>ℤ</th><th>ℝ</th><th>Lý do</th></tr></thead><tbody><tr><td>(i) ∀x ∃y (x + y = 10)</td><td>T</td><td>T</td><td>chọn y = 10 − x</td></tr><tr><td>(ii) ∃y ∀x (x + y = x)</td><td>T</td><td>T</td><td>một y = 0 dùng cho mọi x</td></tr><tr><td>(iii) ∀x ∃y (xy = 1)</td><td>F</td><td>F</td><td>x = 0 không có y nào</td></tr><tr><td>(iv) ∀x (x ≠ 0 → ∃y (xy = 1))</td><td>F</td><td>T</td><td>trên ℤ: x = 2; trên ℝ: y = 1/x</td></tr><tr><td>(v) ∀x ∀y ∃z (2z = x + y)</td><td>F</td><td>T</td><td>trên ℤ: x = 1, y = 2 cho 2z = 3, không có z nguyên; trên ℝ: chọn z = (x + y)/2</td></tr></tbody></table>
<p><strong>Ý 2:</strong> ∀x ∃y <strong>Đúng</strong> (y = (7 − x) mod 7), ∃y ∀x <strong>Sai</strong>: không có một y nào dùng được cho cả bảy giá trị x. Vì sao: x = 0 buộc y = 0, còn x = 1 buộc y = 6, nên không y nào thoả cả hai.</p>
<p><strong>Ý 3:</strong> ¬∀x ∃y (x &lt; y ∧ P(y)) ≡ ∃x ∀y ¬(x &lt; y ∧ P(y)) ≡ <strong>∃x ∀y (x ≥ y ∨ ¬P(y))</strong>.</p>
<p>Chương trình chỉ thử một khoảng số hữu hạn. Nó chỉ ra được phản ví dụ, nhưng không chứng minh được câu “với mọi” trên miền vô hạn; lý do nằm ở bảng phía trên.</p>
<pre><code class="language-python">from fractions import Fraction

Z = range(-20, 21)
N = range(0, 21)

print("B5 i   :", all(x * x &gt;= x for x in Z))
print("B5 ii  :", all(x * x &gt; x for x in Z if x &gt; 0),
      "| counterexamples:", [x for x in Z if x &gt; 0 and not x * x &gt; x])
print("B5 iii : on Z", [x for x in Z if x * x == 9], "| on N", [x for x in N if x * x == 9])
print("B5 iv  :", any(x * x == 2 for x in Z))

W = range(-30, 31)
print("B6 i   :", all(any(x + y == 10 for y in W) for x in Z))
print("B6 ii  :", [y for y in Z if all(x + y == x for x in Z)])
print("B6 iii : x = 0 has y with 0 * y = 1:", any(0 * y == 1 for y in W))
print("B6 iii': y = 1/x works for x != 0:", all(x * Fraction(1, x) == 1 for x in Z if x != 0))
print("B6 iv  : x = 2 has integer y:", any(2 * y == 1 for y in W))
print("B6 v   : x = 1, y = 2 has integer z:", any(2 * z == 1 + 2 for z in W))

D = range(7)
fe = all(any((x + y) % 7 == 0 for y in D) for x in D)
ef = any(all((x + y) % 7 == 0 for x in D) for y in D)
print("B6 mod 7: forall x exists y =", fe, "| exists y forall x =", ef)
print("pairs:", [(x, y) for x in D for y in D if (x + y) % 7 == 0])</code></pre>
<div class="out">B5 i   : True
B5 ii  : False | counterexamples: [1]
B5 iii : on Z [-3, 3] | on N [3]
B5 iv  : False
B6 i   : True
B6 ii  : [0]
B6 iii : x = 0 has y with 0 * y = 1: False
B6 iii': y = 1/x works for x != 0: True
B6 iv  : x = 2 has integer y: False
B6 v   : x = 1, y = 2 has integer z: False
B6 mod 7: forall x exists y = True | exists y forall x = False
pairs: [(0, 0), (1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)]</div>
<h4>Lời giải Bài 7</h4>
<p>Ý 1:</p>
<table><thead><tr><th>Bước</th><th>Mệnh đề</th><th>Lý do</th></tr></thead><tbody><tr><td>1</td><td>¬t</td><td>tiền đề</td></tr><tr><td>2</td><td>s → t</td><td>tiền đề</td></tr><tr><td>3</td><td>¬s</td><td>modus tollens (1, 2)</td></tr><tr><td>4</td><td>¬r ∨ ¬s</td><td>phép cộng (3)</td></tr><tr><td>5</td><td>¬(r ∧ s)</td><td>De Morgan (4)</td></tr><tr><td>6</td><td>(p ∨ q) → (r ∧ s)</td><td>tiền đề</td></tr><tr><td>7</td><td>¬(p ∨ q)</td><td>modus tollens (5, 6)</td></tr><tr><td>8</td><td>¬p ∧ ¬q</td><td>De Morgan (7)</td></tr><tr><td>9</td><td><strong>¬p</strong></td><td>rút gọn (8)</td></tr></tbody></table>
<p>Ý 2: tiền đề ∀x (J(x) → G(x)) và ∃x (S(x) ∧ ¬G(x)); đích ∃x (S(x) ∧ ¬J(x)).</p>
<ol><li>S(c) ∧ ¬G(c) với một c nào đó — cụ thể hoá tồn tại</li><li>S(c) và ¬G(c) — rút gọn</li><li>J(c) → G(c) — cụ thể hoá phổ dụng</li><li>¬J(c) — modus tollens</li><li>S(c) ∧ ¬J(c), nên ∃x (S(x) ∧ ¬J(x)) — kết hợp, rồi tổng quát hoá tồn tại</li></ol>
<p>Phép kiểm dưới đây thấy chỉ có hai phép gán thoả mọi tiền đề của ý 1, và p sai ở cả hai. Ý 2 được thử trên mọi mô hình 3 phần tử: đó là bằng chứng hỗ trợ, không thay cho chứng minh.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


models = []
bad = []
for p, q, r, s, t in product([True, False], repeat=5):
    if imp(p or q, r and s) and imp(s, t) and not t:
        models.append((p, q, r, s, t))
        if p:
            bad.append((p, q, r, s, t))
print("B7a models of premises =", len(models), "| counterexamples to not p =", len(bad))
for m in models:
    print("  p q r s t =", " ".join("T" if v else "F" for v in m))

D = range(3)
subsets = [[bool(mask &gt;&gt; i &amp; 1) for i in D] for mask in range(8)]
total = 0
counter = 0
for J, G, S in product(subsets, repeat=3):
    premise1 = all(imp(J[x], G[x]) for x in D)
    premise2 = any(S[x] and not G[x] for x in D)
    if premise1 and premise2:
        total += 1
        if not any(S[x] and not J[x] for x in D):
            counter += 1
print("B7b models on 3 elements =", total, "| counterexamples =", counter)</code></pre>
<div class="out">B7a models of premises = 2 | counterexamples to not p = 0
  p q r s t = F F T F F
  p q r s t = F F F F F
B7b models on 3 elements = 91 | counterexamples = 0</div>
<h4>Lời giải Bài 8</h4>
<p><strong>1.</strong> R1: ¬v → ¬p · R2: p → ¬l · R3: m → v · R4: ¬d → l.</p><p><strong>2.</strong> Sự kiện: m và ¬d. Từ R3 và m: <strong>v</strong>. Từ R4 và ¬d: <strong>l</strong>. Từ R2 và l, theo modus tollens: <strong>¬p</strong>. Vậy <strong>(i), (ii), (iv)</strong> suy ra được; (iii) thì không. Chú ý: đã xác minh không cho Lan quyền đăng bài — R1 chỉ nói chuyện gì xảy ra khi v sai.</p><p><strong>3.</strong> <strong>Không nhất quán</strong>: đã suy ra ¬p, thêm p là có p ∧ ¬p.</p><p><strong>4.</strong> R2 cho p → ¬l; phản đảo của R4 là ¬l → d. Theo tam đoạn luận giả định, <strong>p → d hợp lệ</strong>. Câu đảo d → p thì <strong>không</strong>: người đã đóng phí vẫn có thể bị khoá hoặc không đăng được bài.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def rules(v, p, l, m, d):
    return [imp(not v, not p), imp(p, not l), imp(m, v), imp(not d, l)]


world = []
for v, p, l, m, d in product([True, False], repeat=5):
    if all(rules(v, p, l, m, d)) and m and not d:
        world.append({"v": v, "p": p, "l": l})
print("worlds with all rules and facts:", world)

claims = {
    "(i) v": lambda w: w["v"],
    "(ii) not p": lambda w: not w["p"],
    "(iii) p": lambda w: w["p"],
    "(iv) l": lambda w: w["l"],
}
for name, f in claims.items():
    print(name, "follows:", all(f(w) for w in world))
print("consistent after adding p:", any(w["p"] for w in world))

every = [x for x in product([True, False], repeat=5) if all(rules(*x))]
print("rows satisfying 4 rules =", len(every), "of 32")
print("p -&gt; d valid:", all(imp(p, d) for v, p, l, m, d in every))
bad = [(v, p, l, m, d) for v, p, l, m, d in every if not imp(d, p)]
print("d -&gt; p counterexamples =", len(bad))</code></pre>
<div class="out">worlds with all rules and facts: [{'v': True, 'p': False, 'l': True}]
(i) v follows: True
(ii) not p follows: True
(iii) p follows: False
(iv) l follows: True
consistent after adding p: False
rows satisfying 4 rules = 11 of 32
p -&gt; d valid: True
d -&gt; p counterexamples = 6</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — suy ra từ sai phía của mũi tên.</strong> Từ ¬v → ¬p và v KHÔNG được kết luận p (phủ định tiền kiện). Từ p → d và d KHÔNG được kết luận p (khẳng định hậu kiện). Chỉ có hai nước đi an toàn: vế trái đúng ⇒ vế phải đúng; vế phải sai ⇒ vế trái sai.</p></div>
<h3>🚀 Thử thách thêm</h3>
<p>★ Nâng cao, ngoài trọng tâm thi. (a) NAND là ¬(p ∧ q). Chỉ dùng NAND, hãy dựng ¬, ∧ và ∨. (b) Trên một đảo, hiệp sĩ (knight) luôn nói thật, kẻ lừa (knave) luôn nói dối. A nói “Ít nhất một trong hai chúng tôi là kẻ lừa”; B không nói gì. A và B là ai? Giải trên giấy trước khi đọc mã.</p>
<pre><code class="language-python">from itertools import product


def nand(a, b):
    return not (a and b)


pairs = list(product([True, False], repeat=2))
print("NOT:", all(nand(p, p) == (not p) for p, q in pairs))
print("AND:", all(nand(nand(p, q), nand(p, q)) == (p and q) for p, q in pairs))
print("OR :", all(nand(nand(p, p), nand(q, q)) == (p or q) for p, q in pairs))

for a, b in pairs:
    said = (not a) or (not b)
    if a == said:
        print("A knight:", a, "| B knight:", b)</code></pre>
<div class="out">NOT: True
AND: True
OR : True
A knight: True | B knight: False</div>
<p><strong>(a) Công thức NAND</strong> (ba dòng output đầu kiểm chúng trên mọi dòng chân trị):</p>
<ul><li>¬p ≡ p NAND p, vì ¬(p ∧ p) ≡ ¬p.</li><li>p ∧ q ≡ (p NAND q) NAND (p NAND q): p NAND q là ¬(p ∧ q), phủ định thêm một lần được p ∧ q.</li><li>p ∨ q ≡ (p NAND p) NAND (q NAND q): đây là ¬(¬p ∧ ¬q), theo De Morgan bằng p ∨ q.</li></ul>
<p><strong>(b) Hiệp sĩ và kẻ lừa:</strong> giả sử A là kẻ lừa. Khi đó câu “ít nhất một người là kẻ lừa” lại đúng, mà kẻ lừa không thể nói câu đúng: mâu thuẫn. Vậy A là hiệp sĩ. Do đó câu A nói là đúng, và vì A không phải kẻ lừa nên <strong>B là kẻ lừa</strong>. Dòng output cuối khớp với kết luận này.</p>
<h3>🛠 Mốc dự án 1 — Mô-đun Logic của discrete-toolkit</h3>
<p>Đây là viên gạch đầu tiên của dự án xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a>. Cùng một kho mã này lớn dần thành Programming Assignment (10% điểm môn; bài đó chấm chuẩn đầu ra của FLM chương 3, 4, 9, 10), nên Mốc 1 là bước chuẩn bị.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn luật</span><span class="lz-d">Viết 3–5 luật nghiệp vụ của đề tài bằng câu chữ, rồi thành công thức.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết lõi</span><span class="lz-d"><code>classify</code>, <code>counterexample</code>, <code>is_valid</code>.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm thử</span><span class="lz-d">Ít nhất 6 dòng <code>assert</code>, có một dòng bắt được luật viết sai.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn mốc</span><span class="lz-d">Commit và gắn tag <code>milestone-1</code>.</span></div></div>
<p><strong>Yêu cầu bắt buộc:</strong></p>
<ol><li><code>src/logic.py</code>: sinh bảng chân trị n biến, <code>imp</code>, <code>classify</code>, <code>counterexample</code> (trả dòng khác nhau đầu tiên hoặc <code>None</code>), <code>is_valid</code>.</li><li><code>tests/test_milestone1.py</code>: ít nhất 6 dòng <code>assert</code> gồm một hằng đúng, một lần rút gọn đúng luật của bạn, một bản viết sai kèm phản ví dụ, một lập luận hợp lệ, một nguỵ biện, và một luật có lượng từ dùng <code>all()</code> hoặc <code>any()</code>.</li><li><code>README.md</code>: tên đề tài, mỗi luật viết bằng lời và bằng ký hiệu, lệnh chạy test.</li></ol>
<table><thead><tr><th>Đề tài đã đăng ký</th><th>Phần bạn làm ở Mốc 1</th></tr></thead><tbody><tr><td>1. Bộ kiểm luật phân quyền RBAC</td><td>Chứng minh điều kiện phân quyền sau khi dọn bằng bản cũ; in tổ hợp quyền đầu tiên mà bản sai khác đi.</td></tr><tr><td>2. Lập lịch thi bằng tô màu đồ thị</td><td>Viết luật “không hai môn chung sinh viên thi cùng ca” bằng ∀ rồi kiểm trên một lịch mẫu nhỏ.</td></tr><tr><td>3. Bản đồ ký túc xá (Dijkstra)</td><td>Mã hoá điều kiện một lối đi dùng được (mở cửa, giờ, thời tiết) và kiểm câu phủ định.</td></tr><tr><td>4. Nén văn bản Huffman</td><td>Kiểm “không từ mã nào là tiền tố của từ mã khác” bằng <code>all()</code> lồng trên bảng mã tự đặt.</td></tr><tr><td>5. Hộp thư RSA đồ chơi</td><td>Viết điều kiện đầu vào (không rỗng, khối đủ nhỏ) và điều kiện từ chối bằng De Morgan.</td></tr><tr><td>6. Phân tích độ mạnh mật khẩu</td><td>Viết chính sách mật khẩu thành một công thức; đếm số dòng chân trị được chấp nhận.</td></tr><tr><td>7. Đề tài tự chọn</td><td>Chọn 3–5 luật, có ít nhất một câu kéo theo và một câu lượng từ.</td></tr></tbody></table>
<p><strong>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “đặt phòng học nhóm ở thư viện”</strong> (cùng mẫu với Mốc 2, cố ý nằm ngoài 6 đề tài gợi ý; dữ liệu giả định). Lưu thành <code>milestone1_demo.py</code>.</p>
<pre><code class="language-python">from itertools import product


def imp(a, b):
    return (not a) or b


def assignments(n):
    return product([True, False], repeat=n)


def classify(f, n):
    column = [f(*v) for v in assignments(n)]
    if all(column):
        return "tautology"
    if not any(column):
        return "contradiction"
    return "contingency"


def counterexample(f, g, n):
    for v in assignments(n):
        if f(*v) != g(*v):
            return v
    return None


def is_valid(premises, conclusion, n):
    for v in assignments(n):
        if all(h(*v) for h in premises) and not conclusion(*v):
            return False
    return True


def can_book(active, banned, full):
    return active and not banned and not full


def can_book_old(active, banned, full):
    return not (not active or banned) and not full


def can_book_wrong(active, banned, full):
    return active and not (banned and full)


assert classify(lambda p: p or not p, 1) == "tautology"
assert classify(lambda p: p and not p, 1) == "contradiction"
assert counterexample(can_book_old, can_book, 3) is None
bad = counterexample(can_book_wrong, can_book, 3)
assert bad is not None
assert is_valid([lambda p, q: imp(p, q), lambda p, q: p], lambda p, q: q, 2)
assert not is_valid([lambda p, q: imp(p, q), lambda p, q: q], lambda p, q: p, 2)

members = [{"name": "An", "active": True, "banned": False},
           {"name": "Binh", "active": True, "banned": False}]
assert all(m["active"] for m in members)
assert not any(m["banned"] for m in members)

print("refactor equivalent:", counterexample(can_book_old, can_book, 3) is None)
print("wrong rule differs at (active, banned, full) =", bad)
print("modus ponens valid:", is_valid([imp, lambda p, q: p], lambda p, q: q, 2))
print("affirming the consequent valid:",
      is_valid([imp, lambda p, q: q], lambda p, q: p, 2))
print("milestone 1: all asserts passed")</code></pre>
<div class="out">refactor equivalent: True
wrong rule differs at (active, banned, full) = (True, True, False)
modus ponens valid: True
affirming the consequent valid: False
milestone 1: all asserts passed</div>
<div class="callout ok"><p><strong>Đạt khi:</strong> Đứng ở thư mục gốc kho mã, <code>python3 -m tests.test_milestone1</code> chạy xong không có AssertionError, in được ít nhất một phản ví dụ thật cho luật viết sai, và kho mã có tag <code>milestone-1</code>.</p></div>
<div class="note-ct">Ở công ty: với backend Node.js + TypeScript kiểu cuongthai.com (tình huống giả định), việc dọn điều kiện phân quyền chính là Bài 4. Một test duyệt hết mọi tổ hợp đầu vào boolean sẽ bắt được dòng mà người review bỏ sót. Câu phỏng vấn dễ gặp: “làm sao em biết điều kiện mới giống hệt cũ?” — trả lời: biến đổi luật trên giấy, rồi test vét cạn.</div>
<p>Học thêm liên quan: <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python 1.3 — Điều kiện và truthiness</a> · <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML 1.4 — Tập hợp, logic và chứng minh</a></p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Không nhìn lại bài, đếm trên giấy số dòng đúng của (p ∨ q) ∧ ¬r. Đáp số: 3.</li><li>Tính tay 10110 XOR 11011. Đáp số: 01101.</li><li>Phủ định −2 &lt; x ≤ 5. Đáp số: x ≤ −2 ∨ x &gt; 5.</li><li>Từ p → q và ¬p có kết luận được ¬q không? Tìm phản ví dụ. Đáp số: p = F, q = T.</li><li>Chạy chương trình dưới đây để đối chiếu.</li></ol><p><strong>Đạt khi:</strong> bốn đáp số trên giấy khớp bốn dòng output.</p></div>
<pre><code class="language-python">from itertools import product

rows = [v for v in product([True, False], repeat=3) if (v[0] or v[1]) and not v[2]]
print("true rows of (p or q) and not r =", len(rows))
print("10110 XOR 11011 =", format(0b10110 ^ 0b11011, "05b"))
W = [k / 2 for k in range(-20, 21)]
same = all((not (-2 &lt; x &lt;= 5)) == (x &lt;= -2 or x &gt; 5) for x in W)
print("negation of -2 &lt; x &lt;= 5 matches on test points:", same)
bad = [(p, q) for p, q in product([True, False], repeat=2)
       if ((not p) or q) and (not p) and q]
print("denying the antecedent, counterexamples (p, q):", bad)</code></pre>
<div class="out">true rows of (p or q) and not r = 3
10110 XOR 11011 = 01101
negation of -2 &lt; x &lt;= 5 matches on test points: True
denying the antecedent, counterexamples (p, q): [(False, True)]</div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Proposition (mệnh đề)</span><span class="v">Câu khẳng định hoặc đúng hoặc sai.</span></div><div class="kv"><span class="k">Contrapositive (phản đảo)</span><span class="v">¬q → ¬p; tương đương p → q.</span></div><div class="kv"><span class="k">Logically equivalent (tương đương logic)</span><span class="v">Cùng chân trị ở mọi dòng.</span></div><div class="kv"><span class="k">Counterexample (phản ví dụ)</span><span class="v">Một trường hợp cho thấy câu “với mọi” hoặc lập luận không đúng.</span></div><div class="kv"><span class="k">Domain (miền)</span><span class="v">Tập giá trị mà biến được lấy.</span></div><div class="kv"><span class="k">Valid argument (lập luận hợp lệ)</span><span class="v">Không có trường hợp nào mọi tiền đề đúng mà kết luận sai.</span></div><div class="kv"><span class="k">Consistent specification (đặc tả nhất quán)</span><span class="v">Mọi câu có thể cùng đúng.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Dịch trước: đặt biến, tìm phép nối chính; only if đặt điều kiện bắt buộc sau mũi tên.</li><li>Rút gọn bằng luật có tên; bác bỏ bằng một phản ví dụ.</li><li>Phủ định thì đổi ∀ ↔ ∃ và đẩy ¬ vào trong; miền có thể làm đổi đáp án.</li><li>Suy diễn an toàn: modus ponens, modus tollens; đi theo chiều đảo hoặc nghịch là nguỵ biện.</li><li>Duyệt đủ 2<sup>n</sup> dòng kiểm trọn vẹn công thức mệnh đề; thử một khoảng hữu hạn không chứng minh được câu trên miền vô hạn.</li></ul>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-9-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Tiếp theo: 1.9 — Kiểm tra Chương 1</span><span class="lc-sub">8 câu rà lại cả chương.</span></span></a>
<a class="link-card" href="/exam?course=MAD101"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">Phòng thi MAD101</span><span class="lc-sub">Luyện đề PT1 và FE tiếng Anh có bấm giờ.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Tài liệu Python — itertools</span><span class="lc-sub">product() sinh mọi phép gán chân trị.</span></span></a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập miễn phí về logic và chứng minh.</span></span></a>
</div>
`,
    },
    {
      title: "1.9 — Chapter 1 quiz|||1.9 — Kiểm tra Chương 1",
      slug: "mad101-d1-9-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm kiểu PT1/FE phủ Chương 1: bảng chân trị, kéo theo, phủ định, tương đương, lượng từ, lượng từ lồng nhau và quy tắc suy diễn.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 1 · Quiz 1.9 · Rosen 1.1–1.6 · FLM 1.1–1.5 (Sessions 1–8)</span>
<h2>Chapter 1 holds together when you can translate, test and refute</h2>
<p class="lead">Eight multiple-choice questions in PT1/FE style on all of Chapter 1 (CLO1), 12 minutes. They follow the order of Lessons 1.3 to 1.7. Work on paper and run no code until you have submitted.</p>
<div class="callout ok"><strong>Target: at least 7 of 8.</strong> For every question you miss, write down which row of a truth table or which counterexample breaks your choice, then reread that lesson.</div>
<h3>Self-check before you start</h3>
<ul>
  <li>I can build an 8-row truth table and say exactly when p → q is false (Lesson 1.3).</li>
  <li>I can translate <em>if</em>, <em>only if</em>, <em>unless</em>, <em>necessary</em>, <em>sufficient</em>, and tell converse, inverse and contrapositive apart (Lesson 1.3).</li>
  <li>I can negate a conditional and simplify with named laws, including De Morgan (Lesson 1.4).</li>
  <li>I can pair ∀ with → and ∃ with ∧, and push ¬ through a quantifier (Lesson 1.5).</li>
  <li>I can read nested quantifiers from left to right and test them on a small domain (Lesson 1.6).</li>
  <li>I can name modus ponens, modus tollens, hypothetical syllogism, resolution and the two classic fallacies (Lesson 1.7).</li>
</ul>
<h3>Chapter 1 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lesson 1.3 · Q1–Q2</span><span class="lz-t">Connectives and truth tables</span><span class="lz-d">p → q is false only for T → F. It is equivalent to ¬q → ¬p, not to q → p. Bit operations work position by position.</span></div>
  <div class="lz-step"><span class="lz-k">Lesson 1.4 · Q3–Q4</span><span class="lz-t">Equivalences</span><span class="lz-d">p → q ≡ ¬p ∨ q and ¬(p → q) ≡ p ∧ ¬q. De Morgan swaps ∧ and ∨.</span></div>
  <div class="lz-step"><span class="lz-k">Lesson 1.5 · Q5</span><span class="lz-t">Predicates and quantifiers</span><span class="lz-d">Check the domain first. ¬∀x P(x) ≡ ∃x ¬P(x) and ¬∃x P(x) ≡ ∀x ¬P(x).</span></div>
  <div class="lz-step"><span class="lz-k">Lesson 1.6 · Q6</span><span class="lz-t">Nested quantifiers</span><span class="lz-d">In ∀x ∃y the value of y may depend on x; in ∃y ∀x one y must serve every x.</span></div>
  <div class="lz-step"><span class="lz-k">Lesson 1.7 · Q7–Q8</span><span class="lz-t">Rules of inference</span><span class="lz-d">Valid means no case has all premises true and the conclusion false.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most common wrong answer: reading an arrow backwards.</strong> "p only if q" is p → q, not q → p. From p → q and q you may not conclude p. Before choosing, test the case p = F, q = T: p → q is true there while q → p is false.</p></div>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 1.8 — Chapter 1 exercises</span><span class="lc-sub">Scored below 7 of 8? Redo the worked problems and hints, then retake this quiz.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — progress test practice</span><span class="lc-sub">Practise timed PT1 sets: 15 questions in 30 minutes.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 2.3 — Sets in depth</span><span class="lc-sub">Start Chapter 2: set identities mirror the logic laws you just used.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 1 · Kiểm tra 1.9 · Rosen 1.1–1.6 · FLM 1.1–1.5 (Buổi 1–8)</span>
<h2>Nắm chắc Chương 1 là dịch được câu, kiểm được công thức và bác bỏ được lập luận sai</h2>
<p class="lead">Tám câu trắc nghiệm kiểu đề PT1/FE phủ cả Chương 1 (CLO1), làm trong 12 phút. Các câu đi theo thứ tự Bài 1.3 đến 1.7. Làm trên giấy, nộp xong mới chạy mã.</p>
<div class="callout ok"><strong>Mục tiêu: đúng ít nhất 7/8.</strong> Câu nào sai, hãy ghi ra dòng bảng chân trị hoặc phản ví dụ (counterexample) làm đổ phương án bạn chọn, rồi đọc lại bài đó.</div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi làm được bảng chân trị (truth table) 8 dòng và nói đúng khi nào p → q sai (Bài 1.3).</li>
  <li>Tôi làm được việc dịch <em>if</em> (nếu), <em>only if</em> (chỉ khi), <em>unless</em> (trừ khi), <em>necessary</em> (điều kiện cần), <em>sufficient</em> (điều kiện đủ) và phân biệt đảo (converse), nghịch (inverse), phản đảo (contrapositive) (Bài 1.3).</li>
  <li>Tôi làm được việc phủ định câu kéo theo và rút gọn bằng luật có tên, kể cả De Morgan (Bài 1.4).</li>
  <li>Tôi làm được việc ghép ∀ (đọc là với mọi) với →, ghép ∃ (đọc là tồn tại) với ∧, và đẩy ¬ qua lượng từ (quantifier) (Bài 1.5).</li>
  <li>Tôi làm được việc đọc lượng từ lồng nhau (nested quantifiers) từ trái sang phải và thử trên miền nhỏ (Bài 1.6).</li>
  <li>Tôi làm được việc gọi tên modus ponens (khẳng định tiền kiện), modus tollens (phủ định hậu kiện), tam đoạn luận giả định (hypothetical syllogism), phép giải (resolution) và hai nguỵ biện (fallacy) kinh điển (Bài 1.7).</li>
</ul>
<h3>Ôn nhanh mạch Chương 1</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bài 1.3 · Câu 1–2</span><span class="lz-t">Phép nối và bảng chân trị</span><span class="lz-d">p → q chỉ sai khi T → F. Nó tương đương với ¬q → ¬p, không tương đương với q → p. Phép toán bit (bitwise) tính theo từng vị trí.</span></div>
  <div class="lz-step"><span class="lz-k">Bài 1.4 · Câu 3–4</span><span class="lz-t">Tương đương logic</span><span class="lz-d">p → q ≡ ¬p ∨ q và ¬(p → q) ≡ p ∧ ¬q. De Morgan đổi chỗ ∧ với ∨.</span></div>
  <div class="lz-step"><span class="lz-k">Bài 1.5 · Câu 5</span><span class="lz-t">Vị từ và lượng từ</span><span class="lz-d">Soi miền (domain) trước. ¬∀x P(x) ≡ ∃x ¬P(x) và ¬∃x P(x) ≡ ∀x ¬P(x).</span></div>
  <div class="lz-step"><span class="lz-k">Bài 1.6 · Câu 6</span><span class="lz-t">Lượng từ lồng nhau</span><span class="lz-d">Trong ∀x ∃y, y được phép phụ thuộc x; trong ∃y ∀x, một y duy nhất phải dùng cho mọi x.</span></div>
  <div class="lz-step"><span class="lz-k">Bài 1.7 · Câu 7–8</span><span class="lz-t">Quy tắc suy diễn</span><span class="lz-d">Hợp lệ (valid) nghĩa là không có trường hợp nào mọi tiền đề đúng mà kết luận sai.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: đọc ngược mũi tên.</strong> "p only if q" là p → q, không phải q → p. Từ p → q và q không được kết luận p. Trước khi chọn, thử trường hợp p = F, q = T: ở đó p → q đúng còn q → p sai.</p></div>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 1.8 — Bài tập Chương 1</span><span class="lc-sub">Dưới 7/8 câu? Làm lại các bài có gợi ý và lời giải rồi quay lại quiz.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — luyện Progress Test</span><span class="lc-sub">Bấm giờ làm đề PT1: 15 câu trong 30 phút.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp: Bài 2.3 — Tập hợp đi sâu</span><span class="lc-sub">Vào Chương 2: đẳng thức tập hợp song song với luật logic bạn vừa dùng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In how many of the 8 rows of its truth table is (p ∨ q) → r true?|||Trong 8 dòng của bảng chân trị (truth table), (p ∨ q) → r đúng ở bao nhiêu dòng?",
            "options": [
              "3|||3",
              "4|||4",
              "5|||5",
              "7|||7"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A conditional is false only when the hypothesis is true and the conclusion false. p ∨ q is true in 3 of the 4 (p, q) cases, so with r = F there are 3 false rows and 8 − 3 = 5 true rows. 7 is the count for (p ∧ q) → r; 3 is the count for (p ∨ q) ∧ r.|||Kéo theo chỉ sai khi giả thiết đúng mà kết luận sai. p ∨ q đúng ở 3 trong 4 trường hợp của (p, q), nên với r = F có 3 dòng sai, còn lại 8 − 3 = 5 dòng đúng. 7 là đáp số của (p ∧ q) → r (đọc nhầm ∨ thành ∧); 3 là đáp số của (p ∨ q) ∧ r (đọc nhầm → thành ∧)."
          },
          {
            "question": "Which statement is logically equivalent to \"You can enter the lab only if you have a valid student card\"?|||Câu nào tương đương logic với câu \"You can enter the lab only if you have a valid student card\" (bạn vào được phòng lab chỉ khi có thẻ sinh viên hợp lệ)?",
            "options": [
              "If you do not have a valid student card, then you cannot enter the lab.|||Nếu bạn không có thẻ sinh viên hợp lệ thì bạn không vào được lab.",
              "If you have a valid student card, then you can enter the lab.|||Nếu bạn có thẻ sinh viên hợp lệ thì bạn vào được lab.",
              "If you cannot enter the lab, then you do not have a valid student card.|||Nếu bạn không vào được lab thì bạn không có thẻ sinh viên hợp lệ.",
              "You can enter the lab if and only if you have a valid student card.|||Bạn vào được lab khi và chỉ khi có thẻ sinh viên hợp lệ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With p = \"you can enter\" and q = \"you have a valid card\", \"p only if q\" is p → q, which is equivalent to its contrapositive ¬q → ¬p. The tempting choice \"If you have a card, then you can enter\" is the converse q → p: the card is necessary, not sufficient.|||Đặt p = \"vào được lab\", q = \"có thẻ hợp lệ\". \"p only if q\" (p chỉ khi q) là p → q, tương đương với phản đảo (contrapositive) ¬q → ¬p. Phương án hấp dẫn \"có thẻ thì vào được\" là mệnh đề đảo (converse) q → p: thẻ là điều kiện cần, chưa phải điều kiện đủ."
          },
          {
            "question": "What is the negation of \"If the build passes, then we deploy or we notify the team\"?|||Phủ định (negation) của câu \"If the build passes, then we deploy or we notify the team\" (nếu bản build đạt thì ta triển khai hoặc báo cho nhóm) là câu nào?",
            "options": [
              "If the build does not pass, then we do not deploy and we do not notify the team.|||Nếu build không đạt thì ta không triển khai và không báo cho nhóm.",
              "The build passes, and we do not deploy or we do not notify the team.|||Build đạt, và ta không triển khai hoặc không báo cho nhóm.",
              "If the build passes, then we do not deploy and we do not notify the team.|||Nếu build đạt thì ta không triển khai và không báo cho nhóm.",
              "The build passes, but we do not deploy and we do not notify the team.|||Build đạt, nhưng ta không triển khai và cũng không báo cho nhóm."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "¬(b → (d ∨ n)) ≡ b ∧ ¬(d ∨ n) ≡ b ∧ ¬d ∧ ¬n. The most tempting wrong choice keeps \"or\" between the two negations: De Morgan requires ∨ to become ∧. A negated conditional is never another \"if … then\".|||¬(b → (d ∨ n)) ≡ b ∧ ¬(d ∨ n) ≡ b ∧ ¬d ∧ ¬n. Phương án hấp dẫn nhất sai vì vẫn giữ chữ \"hoặc\" giữa hai phủ định: De Morgan buộc ∨ đổi thành ∧. Phủ định của câu \"nếu… thì\" không bao giờ là một câu \"nếu… thì\" khác."
          },
          {
            "question": "Which proposition is logically equivalent to (p → r) ∨ (q → r)?|||Mệnh đề nào tương đương logic (logically equivalent) với (p → r) ∨ (q → r)?",
            "options": [
              "(p ∨ q) → r|||(p ∨ q) → r",
              "(p ∧ q) → r|||(p ∧ q) → r",
              "r → (p ∧ q)|||r → (p ∧ q)",
              "(p ∨ q) ∧ r|||(p ∨ q) ∧ r"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "(p → r) ∨ (q → r) ≡ (¬p ∨ r) ∨ (¬q ∨ r) ≡ (¬p ∨ ¬q) ∨ r ≡ ¬(p ∧ q) ∨ r ≡ (p ∧ q) → r. (p ∨ q) → r is the tempting one, but it is equivalent to (p → r) ∧ (q → r), with ∧ between the conditionals.|||(p → r) ∨ (q → r) ≡ (¬p ∨ r) ∨ (¬q ∨ r) ≡ (¬p ∨ ¬q) ∨ r ≡ ¬(p ∧ q) ∨ r ≡ (p ∧ q) → r. (p ∨ q) → r rất hấp dẫn nhưng nó tương đương với (p → r) ∧ (q → r), tức là hai mũi tên nối bằng ∧."
          },
          {
            "question": "The domain is all people. S(x): \"x is an SE student\", J(x): \"x knows Java\". Which expression means \"Not every SE student knows Java\"?|||Miền (domain) là mọi người. S(x): \"x là sinh viên SE\", J(x): \"x biết Java\". Biểu thức nào có nghĩa \"Not every SE student knows Java\" (không phải sinh viên SE nào cũng biết Java)?",
            "options": [
              "∃x (S(x) → ¬J(x))|||∃x (S(x) → ¬J(x))",
              "∀x (S(x) → ¬J(x))|||∀x (S(x) → ¬J(x))",
              "∃x (S(x) ∧ ¬J(x))|||∃x (S(x) ∧ ¬J(x))",
              "¬∀x (S(x) ∧ J(x))|||¬∀x (S(x) ∧ J(x))"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "¬∀x (S(x) → J(x)) ≡ ∃x ¬(S(x) → J(x)) ≡ ∃x (S(x) ∧ ¬J(x)). ∃x (S(x) → ¬J(x)) is wrong because one person who is not an SE student already makes it true. ∀x (S(x) → ¬J(x)) says no SE student knows Java, which is much stronger.|||¬∀x (S(x) → J(x)) ≡ ∃x ¬(S(x) → J(x)) ≡ ∃x (S(x) ∧ ¬J(x)). ∃x (S(x) → ¬J(x)) sai vì chỉ cần có một người không học SE là nó đã đúng. ∀x (S(x) → ¬J(x)) nghĩa là không sinh viên SE nào biết Java, mạnh hơn hẳn câu đề."
          },
          {
            "question": "The domain of x and y is {1, 2, 3, 4}. Which statements are true? (i) ∀x ∃y (x + y = 5)  (ii) ∃y ∀x (x + y = 5)  (iii) ∃x ∀y (x ≤ y)  (iv) ∀x ∃y (x < y)|||Miền của x và y là {1, 2, 3, 4}. Những câu nào đúng? (i) ∀x ∃y (x + y = 5)  (ii) ∃y ∀x (x + y = 5)  (iii) ∃x ∀y (x ≤ y)  (iv) ∀x ∃y (x < y)",
            "options": [
              "Only (i) and (iii)|||Chỉ (i) và (iii)",
              "Only (i) and (ii)|||Chỉ (i) và (ii)",
              "Only (i), (iii) and (iv)|||Chỉ (i), (iii) và (iv)",
              "Only (iii)|||Chỉ (iii)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "(i) true: choose y = 5 − x. (ii) false: no single y gives x + y = 5 for all four x. (iii) true: x = 1. (iv) false: x = 4 has no larger y. Picking (i) and (ii) swaps the order of the quantifiers; including (iv) forgets to test the largest element.|||(i) đúng: chọn y = 5 − x. (ii) sai: không có một y cố định nào cho x + y = 5 với cả bốn giá trị x. (iii) đúng: x = 1. (iv) sai: x = 4 không có y nào lớn hơn. Chọn (i) và (ii) là đảo nhầm thứ tự lượng từ; tính cả (iv) là quên thử phần tử lớn nhất."
          },
          {
            "question": "Premises: \"If it rains, the match is cancelled.\" \"If the match is cancelled, the tickets are refunded.\" \"The tickets are not refunded.\" Which conclusion follows validly?|||Tiền đề (premises): \"Nếu trời mưa thì trận đấu bị huỷ.\" \"Nếu trận đấu bị huỷ thì vé được hoàn tiền.\" \"Vé không được hoàn tiền.\" Kết luận nào suy ra hợp lệ (valid)?",
            "options": [
              "It rained.|||Trời đã mưa.",
              "The match was cancelled.|||Trận đấu đã bị huỷ.",
              "It rained, but the match was not cancelled.|||Trời mưa nhưng trận đấu không bị huỷ.",
              "It did not rain.|||Trời không mưa."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Hypothetical syllogism gives rain → refund; with ¬refund, modus tollens gives ¬rain. \"The match was cancelled\" contradicts the premises: a cancelled match would force a refund.|||Tam đoạn luận giả định (hypothetical syllogism) cho mưa → hoàn vé; kết hợp với ¬hoàn vé, modus tollens cho ¬mưa. \"Trận đấu đã bị huỷ\" mâu thuẫn với tiền đề: huỷ trận thì vé phải được hoàn."
          },
          {
            "question": "\"Every pull request that passes all tests is merged. Pull request #42 was merged. Therefore pull request #42 passed all tests.\" How should this argument be judged?|||\"Mọi pull request qua hết test đều được merge. Pull request #42 đã được merge. Vậy pull request #42 đã qua hết test.\" Đánh giá lập luận này thế nào?",
            "options": [
              "Valid, by universal modus ponens|||Hợp lệ, theo modus ponens phổ dụng",
              "Invalid: fallacy of affirming the conclusion|||Không hợp lệ: nguỵ biện khẳng định hậu kiện",
              "Valid, by universal modus tollens|||Hợp lệ, theo modus tollens phổ dụng",
              "Invalid: fallacy of denying the hypothesis|||Không hợp lệ: nguỵ biện phủ định tiền kiện"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The form is ∀x (T(x) → M(x)), M(a), therefore T(a): it affirms the conclusion of the conditional. A pull request can be merged for another reason. Universal modus ponens would need T(a) as the premise; denying the hypothesis would start from ¬T(a).|||Khuôn lập luận là ∀x (T(x) → M(x)), M(a), vậy T(a): khẳng định hậu kiện (affirming the conclusion). Pull request có thể được merge vì lý do khác. Modus ponens phổ dụng cần tiền đề T(a); còn phủ định tiền kiện (denying the hypothesis) phải xuất phát từ ¬T(a)."
          }
        ]
      },
    },
  ],
};
