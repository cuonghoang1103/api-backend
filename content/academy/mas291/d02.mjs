/**
 * MAS291 — chương 2 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T04:55.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 2,
  lessons: [
    {
      title: "2.3 — Sample spaces, events, and counting outcomes|||2.3 — Không gian mẫu, biến cố và đếm kết cục",
      slug: "mas291-d2-3-khong-gian-mau-bien-co",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Lập không gian mẫu rời rạc và liên tục, làm việc với biến cố (hợp, giao, bù, xung khắc, De Morgan) và các kỹ thuật đếm (quy tắc nhân, hoán vị, tổ hợp) kèm Python itertools.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.3 · Montgomery Section 2.1 (sample spaces, events, counting techniques) — FLM sessions 3 onward (Chapter 2 = sessions 3–8)</span>
<h2>To compute a probability you must first list every possible outcome — and then count them correctly</h2>
<p class="lead">Almost every Chapter 2 problem starts with the same three moves: <strong>say exactly what can happen</strong> (the sample space), <strong>pick out the group you care about</strong> (an event), and <strong>count</strong> how many elements each group has. This lesson teaches all three: building sample spaces (discrete and continuous), working with events through union / intersection / complement / mutually exclusive / De Morgan, and the counting techniques (multiplication rule, permutations, permutations of similar objects, subsets, combinations) — with Python <code>itertools</code> to check every number yourself.</p>

<div class="callout ok"><strong>This lesson maps to:</strong> Montgomery &amp; Runger Section 2.1 (Sample Spaces and Events — in many editions the "Counting Techniques" part sits inside this section; newer editions give it its own section, but the exam never asks for section numbers) — FLM sessions 3 onward (Chapter 2 runs from session 3 to session 8), CLO2. Montgomery notation: the complement is written <strong>A&#39;</strong> and mutually exclusive means <strong>A ∩ B = ∅</strong>. Previous lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">1.2 — Statistical thinking</a>. Next lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">2.4 — Axioms, the addition rule and complements</a> (probabilities are computed formally there; this lesson only counts).</div>

<h3>0. Read the symbols before the lesson</h3>
<p>If symbols scare you, here is every new symbol of this lesson, each with a spoken reading. Come back to this table any time.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">S</span><span class="v">read "S" — the <strong>sample space</strong>: the set of all possible outcomes.</span></div>
  <div class="kv"><span class="k">a ∈ S</span><span class="v">read "a belongs to S" — a is an element of S.</span></div>
  <div class="kv"><span class="k">A ⊆ S</span><span class="v">read "A is a subset of S" — every element of A is in S. Every <strong>event</strong> is a subset of S.</span></div>
  <div class="kv"><span class="k">A ∪ B</span><span class="v">read "A union B" — elements in A <strong>or</strong> B (or both).</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">read "A intersection B" — elements in <strong>both</strong> A <strong>and</strong> B.</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">read "A prime" or "the complement of A" — every element of S that is <strong>not</strong> in A.</span></div>
  <div class="kv"><span class="k">∅</span><span class="v">read "the empty set" — the set with no elements.</span></div>
  <div class="kv"><span class="k">|A|</span><span class="v">read "the number of elements of A" (how many outcomes A contains).</span></div>
  <div class="kv"><span class="k">n!</span><span class="v">read "n factorial" = n · (n − 1) · … · 2 · 1; by convention 0! = 1.</span></div>
  <div class="kv"><span class="k">P(n, r) and C(n, r)</span><span class="v">read "permutations of n taken r" and "n choose r" — two ways to pick r items out of n; learned in Section 4.</span></div>
</div>

<h3>1. Random experiments</h3>
<p>Montgomery defines a <strong>random experiment</strong> as an experiment that can result in different outcomes even though it is repeated in the same manner every time. Tossing a coin, rolling a die, drawing a random product for quality inspection — all random experiments. The calculation 2 + 2 is <em>not</em> (it always gives 4).</p>
<p>Closer to your work: call the same API <code>/api/lessons</code> a hundred times and the response time differs every time (this is the "variability" of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">lesson 1.2</a>). Recording the result of one run is a <em>random experiment</em>.</p>
<p><strong>"Random" does not mean "without a pattern".</strong> Each single run is hard to predict, but <em>the list of what can happen</em> is known in advance (a coin shows heads or tails, never "standing up"). That list is the sample space — and probability is later just a way to share "100% of the chance" among the elements of that list.</p>
<div class="callout warn"><strong>Attacker's corner.</strong> A 6-digit OTP has 10<sup>6</sup> = 1,000,000 possibilities (multiplication rule, Section 4.1). An attacker only needs to "guess" if the system allows unlimited wrong tries — so the server must limit attempts. How the random numbers are generated matters too: the MDN documentation states that JavaScript&#39;s <code>Math.random()</code> is not cryptographically secure; for tokens, OTPs and password-reset codes use Node.js&#39;s <code>crypto</code> module (for example <code>crypto.randomInt</code>, <code>crypto.randomBytes</code>).</div>

<h3>2. The sample space — discrete or continuous</h3>
<p>An <strong>outcome</strong> is one single result of the experiment that cannot be split further. The <strong>sample space</strong> S is the set of <em>all</em> outcomes. A good sample space has two properties: every result that can happen is in S, and each run produces <em>exactly one</em> outcome of S.</p>
<table>
<thead><tr><th>Experiment</th><th>Sample space S</th><th>Type</th><th>|S|</th></tr></thead>
<tbody>
<tr><td>Toss one coin</td><td>{H, T}</td><td>discrete, finite</td><td>2</td></tr>
<tr><td>Toss a coin 3 times, record the order</td><td>{HHH, HHT, …, TTT}</td><td>discrete, finite</td><td>8</td></tr>
<tr><td>Roll a green die and a red die, record the pair (green, red)</td><td>{(1,1), (1,2), …, (6,6)}</td><td>discrete, finite</td><td>36</td></tr>
<tr><td>Toss a coin until the first H appears</td><td>{H, TH, TTH, TTTH, …}</td><td>discrete, <strong>countably infinite</strong></td><td>infinite</td></tr>
<tr><td>Measure an API response time (ms)</td><td>{x : x &gt; 0} (every positive real number)</td><td><strong>continuous</strong></td><td>uncountable</td></tr>
</tbody>
</table>
<p>(H = head, T = tail.)</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Discrete sample space</span><span class="v">Finitely many outcomes, or infinitely many that can be <em>listed as a first, second, third… sequence</em> (countable). Sign: you <strong>count</strong> it.</span></div>
  <div class="kv"><span class="k">Continuous sample space</span><span class="v">Contains a whole interval of real numbers, so it cannot be listed as a sequence. Sign: you <strong>measure</strong> it (time, weight, temperature, length).</span></div>
</div>
<p>Memory trick for the exam: <strong>"count" means discrete, "measure" means continuous</strong>. The number of failed requests in a minute (0, 1, 2, …) is discrete even with no upper limit; the waiting time is continuous. (Classifying "which variable is continuous" returns in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">lesson 2.8</a>.)</p>

<h4>Building a sample space with a tree diagram</h4>
<p>When an experiment has several steps in a row, draw a <strong>tree diagram</strong>: each step is a branching, and each path from the root to a leaf is <em>one outcome</em>. The tree for three coin tosses, read as one row per path:</p>
<table>
<thead><tr><th>Toss 1</th><th>Toss 2</th><th>Toss 3</th><th>Outcome (path)</th></tr></thead>
<tbody>
<tr><td>H</td><td>H</td><td>H</td><td>HHH</td></tr>
<tr><td>H</td><td>H</td><td>T</td><td>HHT</td></tr>
<tr><td>H</td><td>T</td><td>H</td><td>HTH</td></tr>
<tr><td>H</td><td>T</td><td>T</td><td>HTT</td></tr>
<tr><td>T</td><td>H</td><td>H</td><td>THH</td></tr>
<tr><td>T</td><td>H</td><td>T</td><td>THT</td></tr>
<tr><td>T</td><td>T</td><td>H</td><td>TTH</td></tr>
<tr><td>T</td><td>T</td><td>T</td><td>TTT</td></tr>
</tbody>
</table>
<p>Each toss doubles the number of branches: 2 → 4 → 8. That is the seed of the <em>multiplication rule</em> in Section 4. For an infinite tree (toss until H) we cannot draw everything, but the pattern is clear:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Toss 1 gives H → stop</div><div class="lz-nsub">Outcome "H" (no T before it).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Toss 1 gives T → toss again, toss 2 gives H → stop</div><div class="lz-nsub">Outcome "TH" (one T before the H).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tosses 1 and 2 give T → toss again, toss 3 gives H → stop</div><div class="lz-nsub">Outcome "TTH" (two T before the H).</div></div></div>
  <div class="lz-node"><span class="lz-badge">…</span><div class="lz-nbody"><div class="lz-ntitle">And so on forever</div><div class="lz-nsub">S = {H, TH, TTH, TTTH, …} — infinite but listable as a sequence ⇒ still <strong>discrete</strong>.</div></div></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Decide what to record</span><span class="lz-d">What do you write down per run: an ordered sequence? a (green, red) pair? only the sum? This choice defines S.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Draw the tree</span><span class="lz-d">Each consecutive step is a branching; write the number of possibilities at each step.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">List or multiply</span><span class="lz-d">Each root-to-leaf path is an outcome; the number of leaves is the product of the branch counts (Section 4.1).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Self-check</span><span class="lz-d">Outcomes exclude each other (no path repeated) and cover every possibility. To use |A| / |S| the outcomes must also be equally likely.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — building the sample space too coarsely.</strong> Two dice: if you take S = {2, 3, …, 12} (11 sums), the outcomes are <em>not equally likely</em>: the sum 7 can happen in 6 ways, while the sum 2 only as (1, 1). To count correctly, build S from the 36 ordered pairs (green, red) — each pair is equally likely (the Python block in the 🐍 section shows it live). Likewise "a family with 2 children": S = {BB, BG, GB, GG} (B = boy, G = girl) has 4 outcomes, not 3, because BG (boy first, girl second) and GB differ. If the question only tells you "at least one child is a boy", what is left is {BB, BG, GB}, so the probability that both are boys is 1/3, not 1/2 (conditioning is taught in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">lesson 2.5</a>). Rule: <strong>record enough detail that the outcomes are equally likely</strong>.</p></div>

<h3>3. Events, their operations and De Morgan&#39;s laws</h3>
<p>An <strong>event</strong> is <em>a subset</em> of the sample space: the set of outcomes we "care about". Event A <strong>occurs</strong> when the actual outcome is an element of A. Two special events: <strong>S</strong> (certain, since some outcome always happens) and <strong>∅</strong> (impossible). An event with exactly one outcome is called an <em>elementary event</em>.</p>
<p>Example: toss a coin 3 times, A = "at least 2 heads" = {HHH, HHT, HTH, THH}. If the actual result is HTH then A occurs; if it is TTH then it does not.</p>

<h4>Four operations and the English keywords that signal them</h4>
<table>
<thead><tr><th>Operation</th><th>Symbol</th><th>Meaning</th><th>Keywords in English exams</th></tr></thead>
<tbody>
<tr><td>Union</td><td>A ∪ B</td><td>A <strong>or</strong> B (or both)</td><td>"A or B", "either … or …", "at least one of", "at least one"</td></tr>
<tr><td>Intersection</td><td>A ∩ B</td><td><strong>both</strong> A <strong>and</strong> B occur</td><td>"A and B", "both", "A and also B"</td></tr>
<tr><td>Complement</td><td>A&#39;</td><td>A does <strong>not</strong> occur</td><td>"not A", "A does not occur", "none of"</td></tr>
<tr><td>Mutually exclusive</td><td>A ∩ B = ∅</td><td>A and B <strong>cannot</strong> occur together</td><td>"mutually exclusive", "disjoint", "cannot occur together"</td></tr>
<tr><td>Subset</td><td>A ⊆ B</td><td>if A occurs then B surely occurs</td><td>"A implies B", "is a subset of"</td></tr>
</tbody>
</table>
<p>Two common phrases: <strong>"neither A nor B"</strong> = A&#39; ∩ B&#39; = (A ∪ B)&#39;; and <strong>"at least one"</strong> is a union of events, whose complement is "none". The word "or" in mathematics is the <em>inclusive "or"</em> (both may happen) — like <code>||</code> in JavaScript/Java, not the everyday "one or the other but not both".</p>

<h4>Venn diagrams and the four-region table</h4>
<p>A Venn diagram draws S as a rectangle and each event as a circle inside it. Two overlapping circles A and B split S into <strong>4 non-overlapping regions</strong>:</p>
<p><img src="https://media.cuongthai.com/images/academy/MAS291/mas291-d2-3-khong-gian-mau-bien-co-a1.webp" alt="Venn diagram: rectangle S containing two overlapping circles, split into four regions"></p>
<table>
<thead><tr><th></th><th>In B</th><th>Not in B (B&#39;)</th></tr></thead>
<tbody>
<tr><td><strong>In A</strong></td><td>A ∩ B</td><td>A ∩ B&#39;</td></tr>
<tr><td><strong>Not in A (A&#39;)</strong></td><td>A&#39; ∩ B</td><td>A&#39; ∩ B&#39;</td></tr>
</tbody>
</table>
<p>This table replaces the Venn picture and is easy to use by hand: A is the <em>top row</em>; B is the <em>left column</em>; A ∪ B is <em>all three cells except the bottom-right one</em>. So what remains — the bottom-right cell A&#39; ∩ B&#39; — is exactly (A ∪ B)&#39;. You just "saw" De Morgan&#39;s law.</p>

<div class="formula"><span class="lbl">De Morgan&#39;s laws for events (Montgomery)</span>(A ∪ B)&#39; = A&#39; ∩ B&#39;<br>(A ∩ B)&#39; = A&#39; ∪ B&#39;</div>
<ul>
  <li><strong>(A ∪ B)&#39; = A&#39; ∩ B&#39;</strong>: "<em>not</em> (A or B)" = "not A <em>and</em> not B". If "at least one of them" does not happen, then neither happens.</li>
  <li><strong>(A ∩ B)&#39; = A&#39; ∪ B&#39;</strong>: "<em>not</em> (both A and B)" = "not A <em>or</em> not B" (at least one fails).</li>
  <li><strong>Memory rule:</strong> when you take the complement of a bracket, <em>swap ∪ and ∩</em> and <em>put a prime on each event</em>. Extension to three events: (A ∪ B ∪ C)&#39; = A&#39; ∩ B&#39; ∩ C&#39;.</li>
  <li><strong>Conditions:</strong> true for <em>any</em> events A, B in the same sample space S — no need for them to be exclusive or independent.</li>
</ul>
<p><strong>Everyday link to your job:</strong> in code, <code>!(isAdmin || isOwner)</code> always equals <code>!isAdmin &amp;&amp; !isOwner</code>. That is De Morgan written in booleans. Saying "the user is <em>not</em> an admin or the post owner" means "not an admin <em>and</em> not the owner". <strong>If you forget to swap the operator</strong> (write (A ∪ B)&#39; = A&#39; ∪ B&#39;) you let the wrong people in — and the exam has a wrong option prepared in exactly that style (see question 2 in the 🎯 section).</p>
<p>Other laws (all checkable with the four-region table or with Python below): commutative A ∪ B = B ∪ A; (A&#39;)&#39; = A; <strong>distributive</strong> (A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C) and (A ∩ B) ∪ C = (A ∪ C) ∩ (B ∪ C).</p>

<div class="formula"><span class="lbl">Counting the union (inclusion–exclusion for 2 sets)</span>|A ∪ B| = |A| + |B| − |A ∩ B|</div>
<ul>
  <li>|A|, |B|: the number of elements in A, in B; |A ∩ B|: the number of elements in <em>both</em>.</li>
  <li><strong>Intuition:</strong> adding |A| + |B| counts the shared elements <em>twice</em>, so subtract them once. If A, B are mutually exclusive then |A ∩ B| = 0 and the formula becomes |A ∪ B| = |A| + |B|.</li>
  <li><strong>Everyday example:</strong> a class of 40 students, 25 know Node.js, 18 know Java, 8 know both ⇒ know at least one: 25 + 18 − 8 = 35 (not 43). The real-exam type "passed at least one of the two subjects" is exactly this formula. Its probability version (P(A ∪ B) = P(A) + P(B) − P(A ∩ B)) is taught in lesson 2.4.</li>
</ul>
<div class="callout warn"><strong>Mutually exclusive ≠ independent.</strong> "Mutually exclusive" is about <em>sets</em>: no common outcome. "Independent" (lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">2.6</a>) is about <em>probabilities</em>: knowing A occurred does not change the chance of B. Two exclusive events that both have positive chance are <em>not</em> independent (if A occurred, B certainly did not). Do not merge the two ideas.</div>

<h3>4. Counting techniques</h3>
<p><strong>Why learn counting?</strong> When all outcomes are equally likely, the probability of event A is |A| / |S| (formally named in lesson 2.4). So many probability problems are really <em>count |A| and count |S|</em>. And S is usually far too large to list by hand: choosing 6 numbers out of 45 already gives millions of ways. History starts here too: in the 1654 correspondence between Pascal and Fermat about the "problem of points" (splitting the stakes of an unfinished game), the core idea was counting the possible ways the rest of the game could unfold.</p>

<h4>4.1 The multiplication rule and the addition rule for counting</h4>
<div class="formula"><span class="lbl">Multiplication rule (for counting)</span>Number of ways = n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub></div>
<ul>
  <li>A task consists of <strong>k steps in a row</strong>; <strong>n<sub>1</sub></strong> is the number of ways for step 1, <strong>n<sub>2</sub></strong> the number of ways for step 2 (counted <em>after</em> step 1 is done), …, <strong>n<sub>k</sub></strong> the number of ways for step k.</li>
  <li><strong>Condition:</strong> the steps are done one after another, and <em>each</em> way of an earlier step leaves the same number of ways for the next step.</li>
  <li><strong>Intuition:</strong> on a tree, each branch of step 1 grows n<sub>2</sub> children, each child grows n<sub>3</sub> more… so the number of leaves is the product. Three coin tosses: 2 · 2 · 2 = 8.</li>
  <li><strong>Do not confuse</strong> it with the "multiplication rule of probability" in lesson 2.5 — same word "multiplication", but this one is a <em>counting</em> rule.</li>
</ul>
<p><strong>Everyday example:</strong> a menu with 2 kinds of rice and 3 drinks: 2 · 3 = 6 combos. In SQL, a <code>CROSS JOIN</code> of a 4-row table with a 3-row table gives 4 · 3 = 12 rows — exactly the multiplication rule. A 4-digit PIN has 10 · 10 · 10 · 10 = 10,000 possibilities.</p>
<p><strong>Addition rule (for counting):</strong> if there are two <em>non-overlapping cases</em> with n<sub>1</sub> and n<sub>2</sub> ways, the total is n<sub>1</sub> + n<sub>2</sub> (for example pick one dish: 3 rice dishes or 4 noodle dishes ⇒ 7). Memory aid: <strong>"AND" → multiply, "OR" → add</strong> (when the cases are separate).</p>
<p><strong>What if…?</strong> Adding one character to a password means multiplying by one more factor: an 8-character lowercase password has 26<sup>8</sup> possibilities, one more character is ×26. In the Python block of the 🐍 section you will see that 26<sup>8</sup> at an assumed guessing speed takes only a few days, while 62<sup>8</sup> (upper case, lower case and digits) takes years — a huge jump just from widening the alphabet.</p>
<p><strong>Real-life note:</strong> a numeric lock is still called a "combination lock", yet the order of the digits <em>does</em> matter — mathematically it is counting <em>ordered, with replacement</em> (10<sup>3</sup> for a 3-digit lock), not a "combination" in the sense of 4.5.</p>

<h4>4.2 Permutations — arranging n different objects</h4>
<div class="formula"><span class="lbl">Permutations of n different objects</span>n! = n · (n − 1) · (n − 2) · … · 2 · 1 &nbsp;&nbsp;(convention 0! = 1)</div>
<ul>
  <li><strong>n</strong>: the number of <em>different</em> objects to line up; <strong>n!</strong> is read "n factorial".</li>
  <li><strong>Intuition:</strong> the first slot has n choices, the second has n − 1 left, the third n − 2, … the last has 1 — multiplied by the multiplication rule. Putting 5 team members into a presentation order: 5! = 120 ways.</li>
  <li><strong>Convention 0! = 1:</strong> arranging "no objects" has exactly one way (do nothing).</li>
  <li><strong>What if…?</strong> n! explodes: 10! = 3,628,800; 20! = 2,432,902,008,176,640,000. That is why "try every ordering" problems (such as finding the shortest route through all cities by brute force) collapse very early — you will see concrete numbers in the Python block.</li>
</ul>

<h4>4.3 Permutations of subsets — choose r of n <em>and</em> put them in order</h4>
<div class="formula"><span class="lbl">Permutations of a subset</span>P(n, r) = n! / (n − r)! = n · (n − 1) · … · (n − r + 1)</div>
<ul>
  <li><strong>n</strong>: the number of different objects available; <strong>r</strong>: the number chosen <em>and put in order</em> (0 ≤ r ≤ n); without replacement (each object used at most once).</li>
  <li><strong>Intuition:</strong> fill only the first r slots: n · (n − 1) · … · (n − r + 1). Multiplying and dividing by (n − r)! just writes it compactly as n! / (n − r)!, because the tail (n − r) · … · 1 cancels.</li>
  <li><strong>Keywords:</strong> "first, second, third", "ranked", "in order", "different positions / roles", "arrangement". Montgomery calls it <em>permutations of subsets</em>.</li>
  <li><strong>What if…?</strong> r = n gives n!; r = 1 gives n; r &gt; n is impossible (0 ways).</li>
</ul>
<p><strong>Example:</strong> choose 3 of 5 people for 3 different roles (team lead, dev, tester): P(5, 3) = 5 · 4 · 3 = 60.</p>

<h4>4.4 Permutations of similar objects</h4>
<div class="formula"><span class="lbl">Permutations of objects that include identical ones</span>n! / (n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>r</sub>!) &nbsp;&nbsp;where n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub> = n</div>
<ul>
  <li><strong>n</strong>: total number of objects; <strong>n<sub>1</sub></strong>: number of objects of type 1 (objects of the same type are <em>identical</em>), <strong>n<sub>2</sub></strong>: number of type 2, …; the n<sub>i</sub> add up to n.</li>
  <li><strong>Intuition:</strong> pretend all objects are different and there are n! arrangements. But swapping <em>identical</em> objects among themselves leaves the picture unchanged, so each real arrangement was counted n<sub>1</sub>! · n<sub>2</sub>! · … times. Dividing gives the number of <em>distinct</em> arrangements.</li>
  <li><strong>Keywords:</strong> "distinct arrangements of the letters of a word", "identical items", "bit strings with exactly k ones".</li>
  <li><strong>Example:</strong> BANANA has B × 1, A × 3, N × 2: 6! / (1! · 3! · 2!) = 720 / 12 = 60 distinct arrangements. 8-bit strings with exactly 3 ones: 8! / (3! · 5!) = 56 — which is C(8, 3), since you only choose which 3 positions hold the ones.</li>
</ul>

<h4>4.5 Combinations — choose r of n, order does NOT matter</h4>
<div class="formula"><span class="lbl">Combinations (n choose r)</span>C(n, r) = n! / (r! · (n − r)!) = P(n, r) / r!</div>
<ul>
  <li><strong>n</strong>: number of different objects available; <strong>r</strong>: number chosen as <em>one group</em> (without replacement, order inside the group does not matter). Other notations: ₙC<sub>r</sub>, or the two-level "n choose r" form in print; all the same thing.</li>
  <li><strong>Intuition:</strong> P(n, r) counts each group of r people <em>many times</em> — once for every ordering inside the group, i.e. r! times. Dividing by r! counts each group once. A team of 3 from 9: C(9, 3) = 84, while filling 3 different roles: P(9, 3) = 504 = 84 · 3! (exactly 6 times more).</li>
  <li><strong>Symmetry:</strong> C(n, r) = C(n, n − r) — choosing r people <em>in</em> is the same as choosing the n − r people left <em>out</em>. And C(n, 0) = C(n, n) = 1.</li>
  <li><strong>Keywords:</strong> "group", "committee", "team", "a sample of size r", "a hand of cards", "selected at random" (when no order is mentioned).</li>
</ul>

<h4>4.6 Summary table: ordered or not, with or without replacement</h4>
<p>"<strong>With replacement</strong>" means that after drawing, the item is put back, so the same item can appear again; "<strong>without replacement</strong>" means a drawn item is not put back. Choosing r objects from n different objects:</p>
<table>
<thead><tr><th></th><th>With replacement</th><th>Without replacement</th></tr></thead>
<tbody>
<tr><td><strong>Ordered</strong></td><td>n<sup>r</sup> — <code>itertools.product(items, repeat=r)</code></td><td>P(n, r) = n! / (n − r)! — <code>itertools.permutations(items, r)</code></td></tr>
<tr><td><strong>Unordered</strong></td><td>C(n + r − 1, r) — <code>itertools.combinations_with_replacement</code> (★ beyond the syllabus, rarely examined)</td><td>C(n, r) = n! / (r! (n − r)!) — <code>itertools.combinations(items, r)</code></td></tr>
</tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">Many steps or many cases?</span><span class="lz-d">Steps in a row ("and") → multiply. Separate cases ("or") → add.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Does swapping order give a different result?</span><span class="lz-d">Yes (ranking, roles, PIN) → P(n, r) or n<sup>r</sup>. No (group, committee, sample) → C(n, r).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">With replacement?</span><span class="lz-d">With replacement and ordered → n<sup>r</sup>. Without replacement → P(n, r) or C(n, r).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">Any identical objects?</span><span class="lz-d">Letters, bits, repeated items → divide by the n<sub>i</sub>! (Section 4.4).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 5</span><span class="lz-t">Does the question say "at least"?</span><span class="lz-d">Usually easier as <strong>total minus the case "none"</strong> (Section 4.7).</span></div>
</div>
<p>Now run this table with n = 5 objects A–E and r = 3: the four formulas must agree with how many elements <code>itertools</code> really lists.</p>
<pre><code class="language-python">from itertools import product, permutations, combinations, combinations_with_replacement
from math import factorial, perm, comb

n, r = 5, 3
items = 'ABCDE'
print('n =', n, ', r =', r)
print('có thứ tự,  có hoàn lại : n^r =', n ** r, '| product =', len(list(product(items, repeat=r))))
print('có thứ tự,  không hoàn  : P(n, r) =', factorial(n) // factorial(n - r), perm(n, r), '| permutations =', len(list(permutations(items, r))))
print('không thứ tự, không hoàn: C(n, r) =', comb(n, r), '| combinations =', len(list(combinations(items, r))))
print('không thứ tự, có hoàn   : C(n+r-1, r) =', comb(n + r - 1, r), '| combinations_with_replacement =', len(list(combinations_with_replacement(items, r))))
print('xếp hết n vật: n! =', factorial(n), '| permutations =', len(list(permutations(items))))
print('P(n, r) = C(n, r) × r! :', comb(n, r), '×', factorial(r), '=', comb(n, r) * factorial(r))
print('đối xứng C(10, 3) =', comb(10, 3), ', C(10, 7) =', comb(10, 7))
print('ba tổ hợp đầu tiên:', list(combinations(items, r))[:3])
print('chọn 6 số trong 45 (không thứ tự, không hoàn lại): C(45, 6) =', comb(45, 6))</code></pre>
<div class="out">n = 5 , r = 3
có thứ tự,  có hoàn lại : n^r = 125 | product = 125
có thứ tự,  không hoàn  : P(n, r) = 60 60 | permutations = 60
không thứ tự, không hoàn: C(n, r) = 10 | combinations = 10
không thứ tự, có hoàn   : C(n+r-1, r) = 35 | combinations_with_replacement = 35
xếp hết n vật: n! = 120 | permutations = 120
P(n, r) = C(n, r) × r! : 10 × 6 = 60
đối xứng C(10, 3) = 120 , C(10, 7) = 120
ba tổ hợp đầu tiên: [('A', 'B', 'C'), ('A', 'B', 'D'), ('A', 'B', 'E')]
chọn 6 số trong 45 (không thứ tự, không hoàn lại): C(45, 6) = 8145060</div>
<p>All four pairs agree: 125, 60, 10, 35. Three things worth a close look: (1) P(5, 3) = 60 = C(5, 3) · 3! = 10 · 6 — exactly the intuition of 4.5; (2) C(10, 3) = C(10, 7) — the symmetry; (3) C(45, 6) = 8,145,060: a lottery that picks 6 numbers out of 45 (order ignored) has over eight million possibilities — impossible to list by hand, yet one counting formula finishes instantly.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up "a group" and "an ordered arrangement".</strong> "Choose 3 of 9 people to attend a meeting" is a combination (84 ways). "Choose 3 of 9 people as team lead, dev and tester" is a permutation of a subset (504 ways) — 3! = 6 times more. Ask yourself: <em>if two people swap places, do we count it as a different outcome?</em> Yes ⇒ ordered. Exam writers love to plant, as a wrong option, exactly the answer of the other method.</p></div>

<h4>4.7 Choosing from several groups, and the "at least" trick with complements</h4>
<p>When choosing at the same time from several separate groups, <strong>multiply the combinations</strong> (multiplication rule): choosing x people from a group of a and y people from a group of b gives C(a, x) · C(b, y) ways. When the question says "at least one":</p>
<div class="formula"><span class="lbl">The "at least one" trick with the complement</span>Ways for "at least one" = (total ways) − (ways for "none")</div>
<ul>
  <li><strong>Intuition:</strong> "at least one" and "none" are complementary events — together they make all of S. Counting "none" usually needs a single combination, whereas counting "at least one" directly means adding many cases (1, 2, 3, … items).</li>
  <li><strong>Condition:</strong> works every time, as long as "none" is the exact complement of "at least one".</li>
</ul>

<h4>4.8 From counting to probability (preview)</h4>
<div class="formula"><span class="lbl">Classical probability (in full in lesson 2.4)</span>P(A) = |A| / |S| &nbsp;&nbsp;(when all outcomes of S are equally likely)</div>
<ul>
  <li>|A| is the number of favourable outcomes, |S| the number of possible outcomes. <strong>Mandatory condition:</strong> the outcomes in S are equally likely — exams signal it with "at random", "fair coin", "fair die", "equally likely". If S is built too coarsely (like the 11 sums of two dice) this formula gives a WRONG result.</li>
  <li>A probability always lies in [0, 1]; an answer above 1 or below 0 is certainly wrong.</li>
</ul>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 — Building a sample space and describing events (basic)</h4>
<p><strong>Problem.</strong> <em>A coin is tossed three times. Let A be the event "at least two heads are obtained" and B the event "the first toss is a head". List S, then describe A ∪ B, A ∩ B and A&#39;. Are A and B mutually exclusive? Verify De Morgan&#39;s law for A ∪ B.</em></p>
<p><strong>Recognise the type:</strong> "describe the event" → <em>list the elements</em>; "at least two" → number of H ≥ 2; "mutually exclusive" → check whether A ∩ B is empty.</p>
<ol>
  <li>Number of outcomes: 2 · 2 · 2 = 8. S = {HHH, HHT, HTH, HTT, THH, THT, TTH, TTT}.</li>
  <li>A (number of H ≥ 2) = {HHH, HHT, HTH, THH}, |A| = 4.</li>
  <li>B (toss 1 is H) = {HHH, HHT, HTH, HTT}, |B| = 4.</li>
  <li>A ∪ B: merge the two sets and drop repeats = {HHH, HHT, HTH, HTT, THH}, |A ∪ B| = 5.</li>
  <li>A ∩ B: elements in both = {HHH, HHT, HTH}, |A ∩ B| = 3. Check: 4 + 4 − 3 = 5 ✓.</li>
  <li>A&#39; = the outcomes of S not in A = {HTT, THT, TTH, TTT}.</li>
  <li>A ∩ B ≠ ∅, so A and B are <strong>not</strong> mutually exclusive.</li>
  <li>De Morgan: (A ∪ B)&#39; = S minus the 5 elements = {THT, TTH, TTT}. And A&#39; ∩ B&#39; with B&#39; = {THH, THT, TTH, TTT}: the common part with A&#39; is {THT, TTH, TTT} ✓ — both sides are equal.</li>
</ol>
<p><strong>Result:</strong> A ∪ B = <strong>{HHH, HHT, HTH, HTT, THH}</strong>; A ∩ B = <strong>{HHH, HHT, HTH}</strong>; A&#39; = <strong>{HTT, THT, TTH, TTT}</strong>; A and B are <strong>not</strong> mutually exclusive; (A ∪ B)&#39; = A&#39; ∩ B&#39; = <strong>{THT, TTH, TTT}</strong>. In words: A ∪ B means "at least 2 heads <em>or</em> a head on the first toss", and only the three outcomes THT, TTH, TTT lie outside it.</p>
<pre><code class="language-python">from itertools import product

<span class="tok-comment"># Toss a coin 3 times: 2 outcomes each time, so S has 2 × 2 × 2 = 8 outcomes</span>
S = [''.join(t) for t in product('HT', repeat=3)]
full = set(S)
print('S =', S)
print('|S| =', len(S))

A = {s for s in S if s.count('H') &gt;= 2}   # A: có ít nhất 2 mặt ngửa
B = {s for s in S if s[0] == 'H'}         # B: lần tung đầu là ngửa

def show(ten, ev):
    print(ten, '=', sorted(ev), ' |.| =', len(ev))

show('A', A)
show('B', B)
show('A ∪ B', A | B)
show('A ∩ B', A &amp; B)
show("A'", full - A)
show("B'", full - B)
show("A' ∩ B'", (full - A) &amp; (full - B))
print('A và B xung khắc?', len(A &amp; B) == 0)
print("(A ∪ B)' = A' ∩ B' ?", full - (A | B) == (full - A) &amp; (full - B))
print("(A ∩ B)' = A' ∪ B' ?", full - (A &amp; B) == (full - A) | (full - B))
print('|A ∪ B| = |A| + |B| - |A ∩ B| :', len(A | B), '=', len(A), '+', len(B), '-', len(A &amp; B))</code></pre>
<div class="out">S = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT']
|S| = 8
A = ['HHH', 'HHT', 'HTH', 'THH']  |.| = 4
B = ['HHH', 'HHT', 'HTH', 'HTT']  |.| = 4
A ∪ B = ['HHH', 'HHT', 'HTH', 'HTT', 'THH']  |.| = 5
A ∩ B = ['HHH', 'HHT', 'HTH']  |.| = 3
A' = ['HTT', 'THT', 'TTH', 'TTT']  |.| = 4
B' = ['THH', 'THT', 'TTH', 'TTT']  |.| = 4
A' ∩ B' = ['THT', 'TTH', 'TTT']  |.| = 3
A và B xung khắc? False
(A ∪ B)' = A' ∩ B' ? True
(A ∩ B)' = A' ∪ B' ? True
|A ∪ B| = |A| + |B| - |A ∩ B| : 5 = 4 + 4 - 3</div>

<h4>Example 2 — Multi-layer set operations (intermediate)</h4>
<p><strong>Problem.</strong> <em>Consider the sample space S = {Node, Spring, React, Python, SQL, Docker, Git} and the events A = {Node, React, Git}, B = {React, Python, SQL}, C = {Docker}. Find (A ∩ B&#39;) ∪ C&#39;.</em></p>
<p><strong>Recognise the type:</strong> the prime (&#39;) is the complement; evaluate <em>from the inside out, layer by layer</em>: complements first, then the intersection, then the union.</p>
<ol>
  <li>B&#39; = S without the elements of B = {Node, Spring, Docker, Git}.</li>
  <li>A ∩ B&#39; = elements in both A and B&#39; = {Node, Git}.</li>
  <li>C&#39; = S without Docker = {Node, Spring, React, Python, SQL, Git}.</li>
  <li>Union: {Node, Git} ∪ C&#39; — {Node, Git} already sits inside C&#39;, so the result is still C&#39;.</li>
</ol>
<p><strong>Result:</strong> (A ∩ B&#39;) ∪ C&#39; = <strong>{Node, Spring, React, Python, SQL, Git}</strong> (6 elements, i.e. everything except Docker).</p>
<p><strong>Quick-look trick:</strong> since C&#39; already contains most of S, just ask "which element is <em>not</em> in C&#39;?" — Docker. Is Docker in A ∩ B&#39;? No (Docker ∉ A). So Docker is excluded and every other element is kept. Also |A ∪ B| = 3 + 3 − 1 = 5 (they share React), and the distributive law (A ∪ B) ∩ D = (A ∩ D) ∪ (B ∩ D) with D = {React, Docker, Git} gives {React, Git} on both sides.</p>
<pre><code class="language-python"><span class="tok-comment"># Sample space = 7 technologies; every event is a subset</span>
S = {'Node', 'Spring', 'React', 'Python', 'SQL', 'Docker', 'Git'}
A = {'Node', 'React', 'Git'}
B = {'React', 'Python', 'SQL'}
C = {'Docker'}

def bu(E):
    return S - E          # phần bù E' = mọi phần tử của S không thuộc E

print("B' =", sorted(bu(B)))
print("A ∩ B' =", sorted(A &amp; bu(B)))
print("C' =", sorted(bu(C)))
kq = (A &amp; bu(B)) | bu(C)
print("(A ∩ B') ∪ C' =", sorted(kq))
print("S trừ (A ∩ B') ∪ C' =", sorted(S - kq))
print('A ∪ B =', sorted(A | B), ' |A ∪ B| =', len(A | B))
print('A ∩ B =', sorted(A &amp; B), ' |A| + |B| - |A ∩ B| =', len(A) + len(B) - len(A &amp; B))
D = {'React', 'Docker', 'Git'}
print('(A ∪ B) ∩ D =', sorted((A | B) &amp; D))
print('(A ∩ D) ∪ (B ∩ D) =', sorted((A &amp; D) | (B &amp; D)))</code></pre>
<div class="out">B' = ['Docker', 'Git', 'Node', 'Spring']
A ∩ B' = ['Git', 'Node']
C' = ['Git', 'Node', 'Python', 'React', 'SQL', 'Spring']
(A ∩ B') ∪ C' = ['Git', 'Node', 'Python', 'React', 'SQL', 'Spring']
S trừ (A ∩ B') ∪ C' = ['Docker']
A ∪ B = ['Git', 'Node', 'Python', 'React', 'SQL']  |A ∪ B| = 5
A ∩ B = ['React']  |A| + |B| - |A ∩ B| = 5
(A ∪ B) ∩ D = ['Git', 'React']
(A ∩ D) ∪ (B ∩ D) = ['Git', 'React']</div>

<h4>Example 3 — Multiplication rule, permutations of similar objects and classical probability (upper-intermediate)</h4>
<p><strong>Problem.</strong> <em>(a) A serial code consists of two different capital letters followed by three digits (digits may repeat). How many codes are there, and what is the probability that a randomly chosen code has three different digits? (b) How many distinct arrangements of the letters of BANANA are there, and what fraction of them start with A? (c) How many 8-bit strings contain exactly three 1-bits?</em></p>
<p><strong>Recognise the type:</strong> (a) two steps in a row, letters "different" (without replacement, ordered), digits "may repeat" (with replacement) → multiplication rule; (b) repeated letters → permutations of similar objects; (c) "exactly three 1-bits" → choose positions → combination.</p>
<ol>
  <li>(a) Two different letters, in order: 26 · 25 = 650. Three digits that may repeat: 10 · 10 · 10 = 10<sup>3</sup> = 1000. Total: 650 · 1000 = <strong>650,000 codes</strong>.</li>
  <li>(a) Three pairwise different digits: 10 · 9 · 8 = 720. Probability = 720 / 1000 = <strong>0.72</strong>.</li>
  <li>(b) BANANA has 6 letters: B × 1, A × 3, N × 2. Distinct arrangements: 6! / (1! · 3! · 2!) = 720 / 12 = <strong>60</strong>.</li>
  <li>(b) Fix the first letter as A; the rest are B, A, A, N, N (5 letters): 5! / (1! · 2! · 2!) = 120 / 4 = 30. Fraction: 30 / 60 = <strong>0.5</strong>. Quick check: 3 of the 6 letters are A, so 3/6 = 0.5 ✓.</li>
  <li>(c) Choose 3 of the 8 positions for the 1-bits: C(8, 3) = 8! / (3! · 5!) = 8 · 7 · 6 / 6 = <strong>56</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> there are 650,000 codes, of which 72% (0.72) have three different digits; BANANA has 60 distinct arrangements, half of them starting with A; and there are 56 8-bit strings with exactly three 1-bits.</p>
<pre><code class="language-python">from itertools import product, permutations
from math import comb
from string import ascii_uppercase

<span class="tok-comment"># (a) A code of 2 different capital letters followed by 3 digits (digits may repeat)</span>
chu = sum(1 for _ in permutations(ascii_uppercase, 2))
print('số cách chọn 2 chữ cái khác nhau, có thứ tự:', chu, '= 26 × 25')
print('số mã =', chu * 10 ** 3)
khac = sum(1 for d in product(range(10), repeat=3) if len(set(d)) == 3)
print('số bộ 3 chữ số đôi một khác nhau:', khac, '= 10 × 9 × 8')
print('P(3 chữ số đôi một khác nhau) =', round(khac / 10 ** 3, 4))

<span class="tok-comment"># (b) Distinct arrangements of the word BANANA (B×1, A×3, N×2)</span>
tat_ca = list(permutations('BANANA'))
phan_biet = set(tat_ca)
print('xếp 6 chữ như thể khác nhau:', len(tat_ca), '= 6!')
print('xếp phân biệt:', len(phan_biet), '= 6! / (1! 3! 2!) = 720 / 12')
dau_A = sum(1 for w in phan_biet if w[0] == 'A')
print('số cách bắt đầu bằng A:', dau_A, '| P =', round(dau_A / len(phan_biet), 4))

<span class="tok-comment"># (c) 8-bit strings with exactly three 1-bits</span>
dem = sum(1 for w in product('01', repeat=8) if w.count('1') == 3)
print('chuỗi 8 bit có đúng 3 bit 1:', dem, '| C(8, 3) =', comb(8, 3))</code></pre>
<div class="out">số cách chọn 2 chữ cái khác nhau, có thứ tự: 650 = 26 × 25
số mã = 650000
số bộ 3 chữ số đôi một khác nhau: 720 = 10 × 9 × 8
P(3 chữ số đôi một khác nhau) = 0.72
xếp 6 chữ như thể khác nhau: 720 = 6!
xếp phân biệt: 60 = 6! / (1! 3! 2!) = 720 / 12
số cách bắt đầu bằng A: 30 | P = 0.5
chuỗi 8 bit có đúng 3 bit 1: 56 | C(8, 3) = 56</div>
<p>The line "arranging 6 letters as if all different: 720" shows exactly why we divide: 720 "fake" arrangements shrink to 60 real ones.</p>

<h4>Example 4 — Combinations, "at least one" and permutations of a subset (FE level)</h4>
<p><strong>Problem.</strong> <em>A team has 6 Node.js developers and 4 Java developers. A group of 4 is selected at random to give a demo. Find (a) the probability that exactly 2 are Java developers, (b) the probability that at least one is a Java developer, (c) the number of ways to choose the 4 and also decide who speaks first, second, third and fourth.</em></p>
<p><strong>Recognise the type:</strong> "a group of 4 … at random" → <em>an unordered group, without replacement, equally likely</em> → P = |A| / |S| with combinations; "exactly 2" → multiply two combinations; "at least one" → complement; (c) "speaks first, second…" → ordered → permutation of a subset.</p>
<ol>
  <li>|S| = C(10, 4) = 10! / (4! · 6!) = 210.</li>
  <li>(a) Choose 2 of the 4 Java: C(4, 2) = 6; choose 2 of the 6 Node: C(6, 2) = 15; multiply: 6 · 15 = 90. P = 90 / 210 = 3/7 ≈ <strong>0.4286</strong>.</li>
  <li>(b) "No Java at all" = choose all 4 from the 6 Node: C(6, 4) = 15. "At least one Java" = 210 − 15 = 195. P = 195 / 210 ≈ <strong>0.9286</strong>.</li>
  <li>(c) Ordered: P(10, 4) = 10 · 9 · 8 · 7 = <strong>5040</strong> ways (equal to C(10, 4) · 4! = 210 · 24).</li>
</ol>
<p><strong>Conclusion:</strong> exactly 2 Java has probability 0.4286; at least 1 Java has probability 0.9286 (very high since it only needs "someone present"); if a speaking order must also be fixed there are 5040 ways.</p>
<pre><code class="language-python">from itertools import combinations, permutations
from math import comb, perm

<span class="tok-comment"># 10 people: 6 Node devs (N1..N6) and 4 Java devs (J1..J4); pick 4 for the demo</span>
nguoi = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'J1', 'J2', 'J3', 'J4']
print('|S| = C(10, 4) =', comb(10, 4))
dung2 = comb(4, 2) * comb(6, 2)
print('đúng 2 người Java: C(4,2) × C(6,2) =', comb(4, 2), '×', comb(6, 2), '=', dung2)
khong = comb(6, 4)
print('không có người Java nào: C(6, 4) =', khong)
it_nhat1 = comb(10, 4) - khong
print('ít nhất 1 người Java = 210 - 15 =', it_nhat1)
print('P(đúng 2 Java) =', round(dung2 / comb(10, 4), 4))
print('P(ít nhất 1 Java) =', round(it_nhat1 / comb(10, 4), 4))

<span class="tok-comment"># Check by listing everything</span>
ds = list(combinations(nguoi, 4))
print('liệt kê:', len(ds), '| đúng 2 Java:', sum(1 for t in ds if sum(x[0] == 'J' for x in t) == 2),
      '| ít nhất 1 Java:', sum(1 for t in ds if any(x[0] == 'J' for x in t)))

<span class="tok-comment"># What if the 4 people must also speak in a fixed order?</span>
print('xếp thứ tự nói: P(10, 4) =', perm(10, 4))
hd = list(permutations(nguoi, 4))
print('đúng 2 Java và có thứ tự nói:', sum(1 for t in hd if sum(x[0] == 'J' for x in t) == 2), '= 90 × 4!')</code></pre>
<div class="out">|S| = C(10, 4) = 210
đúng 2 người Java: C(4,2) × C(6,2) = 6 × 15 = 90
không có người Java nào: C(6, 4) = 15
ít nhất 1 người Java = 210 - 15 = 195
P(đúng 2 Java) = 0.4286
P(ít nhất 1 Java) = 0.9286
liệt kê: 210 | đúng 2 Java: 90 | ít nhất 1 Java: 195
xếp thứ tự nói: P(10, 4) = 5040
đúng 2 Java và có thứ tự nói: 2160 = 90 × 4!</div>
<p><strong>What if…?</strong> The last line shows: for the very same "exactly 2 Java" group, adding the speaking-order condition raises the count from 90 to 2160 = 90 · 4!. Changing one word in the question ("group" → "ranked list") changes the whole formula.</p>

<h3>🐍 Check it with Python</h3>
<p>The program below gathers the whole lesson in one place: (1) count the 36 pairs of two dice to see that the 11 sums are <em>not</em> equally likely, then simulate 100,000 rolls; (2) check De Morgan and the |A ∪ B| formula on <strong>every</strong> pair of events of a small S (exhaustive: 256 pairs); (3) inclusion–exclusion for 3 sets; (4) how fast n! grows; (5) the password search space; (6) the birthday problem (★ section). Save it as <code>tong_hop.py</code> and run <code>python3 tong_hop.py</code> (Mac) or <code>py tong_hop.py</code> (Windows); the random numbers are fixed by <code>random.seed(291)</code>, so your output will be identical.</p>
<pre><code class="language-python">import random
from collections import Counter
from itertools import product, combinations
from math import factorial, comb

<span class="tok-comment"># (1) Two dice: the 36 ordered pairs are equally likely, the 11 sums are NOT</span>
cap = list(product(range(1, 7), repeat=2))
dem = Counter(a + b for a, b in cap)
print('|S| =', len(cap))
print('tổng: số cặp')
for t in range(2, 13):
    print(' ', t, ':', dem[t], '#' * dem[t])
print('P(tổng = 7) đếm = 6/36 =', round(6 / 36, 4), '| nếu tưởng 11 tổng đồng khả năng: 1/11 =', round(1 / 11, 4))
random.seed(291)
N = 100000
dem7 = sum(1 for _ in range(N) if random.randint(1, 6) + random.randint(1, 6) == 7)
dem2 = sum(1 for _ in range(N) if random.randint(1, 6) + random.randint(1, 6) == 2)
print('mô phỏng', N, 'lần: tần suất tổng 7 =', round(dem7 / N, 4), ', tổng 2 =', round(dem2 / N, 4), '(lý thuyết 0.1667 và 0.0278)')

<span class="tok-comment"># (2) Check De Morgan on EVERY pair of events of S = {0, 1, 2, 3}</span>
S = frozenset(range(4))
tap_con = [frozenset(c) for k in range(5) for c in combinations(range(4), k)]
ok = 0
for A, B in product(tap_con, repeat=2):
    d1 = (S - (A | B)) == (S - A) &amp; (S - B)
    d2 = (S - (A &amp; B)) == (S - A) | (S - B)
    d3 = len(A | B) == len(A) + len(B) - len(A &amp; B)
    ok += d1 and d2 and d3
print('số tập con:', len(tap_con), '| số cặp (A, B):', len(tap_con) ** 2, '| thoả cả 3 đẳng thức:', ok)

<span class="tok-comment"># (3) Inclusion-exclusion for 3 sets</span>
X, Y, Z = set(range(0, 20, 2)), set(range(0, 20, 3)), set(range(0, 20, 5))
ve_trai = len(X | Y | Z)
ve_phai = len(X) + len(Y) + len(Z) - len(X &amp; Y) - len(X &amp; Z) - len(Y &amp; Z) + len(X &amp; Y &amp; Z)
print('|X ∪ Y ∪ Z| =', ve_trai, '| công thức bao hàm - loại trừ =', ve_phai)

<span class="tok-comment"># (4) How fast n! grows (assume the machine tries 1 billion orderings per second)</span>
for n in (5, 10, 15, 20):
    giay = factorial(n) / 1e9
    print('n =', n, ': n! =', factorial(n), '| thời gian ≈', format(giay, '.3g'), 'giây =', format(giay / (365 * 24 * 3600), '.3g'), 'năm')

<span class="tok-comment"># (5) Search space of 8-character passwords (assume 1 million guesses per second)</span>
for ten, k in (('26 chữ thường', 26), ('62 chữ + số', 62)):
    tong = k ** 8
    giay = tong / 1e6
    print(ten, ': k^8 =', tong, '| ≈', round(giay / 86400, 2), 'ngày =', round(giay / (365 * 86400), 2), 'năm')

<span class="tok-comment"># (6) The birthday problem: 23 people</span>
p_khac = 1.0
for i in range(23):
    p_khac *= (365 - i) / 365
print('P(có ít nhất 2 người trùng sinh nhật, 23 người) =', round(1 - p_khac, 4))</code></pre>
<div class="out">|S| = 36
tổng: số cặp
  2 : 1 #
  3 : 2 ##
  4 : 3 ###
  5 : 4 ####
  6 : 5 #####
  7 : 6 ######
  8 : 5 #####
  9 : 4 ####
  10 : 3 ###
  11 : 2 ##
  12 : 1 #
P(tổng = 7) đếm = 6/36 = 0.1667 | nếu tưởng 11 tổng đồng khả năng: 1/11 = 0.0909
mô phỏng 100000 lần: tần suất tổng 7 = 0.1671 , tổng 2 = 0.0271 (lý thuyết 0.1667 và 0.0278)
số tập con: 16 | số cặp (A, B): 256 | thoả cả 3 đẳng thức: 256
|X ∪ Y ∪ Z| = 14 | công thức bao hàm - loại trừ = 14
n = 5 : n! = 120 | thời gian ≈ 1.2e-07 giây = 3.81e-15 năm
n = 10 : n! = 3628800 | thời gian ≈ 0.00363 giây = 1.15e-10 năm
n = 15 : n! = 1307674368000 | thời gian ≈ 1.31e+03 giây = 4.15e-05 năm
n = 20 : n! = 2432902008176640000 | thời gian ≈ 2.43e+09 giây = 77.1 năm
26 chữ thường : k^8 = 208827064576 | ≈ 2.42 ngày = 0.01 năm
62 chữ + số : k^8 = 218340105584896 | ≈ 2527.08 ngày = 6.92 năm
P(có ít nhất 2 người trùng sinh nhật, 23 người) = 0.5073</div>
<ul>
  <li><strong>Two dice:</strong> the sum 7 has 6 pairs out of 36, so its probability is 0.1667, not 1/11 ≈ 0.0909 as you would get by assuming the 11 sums are equally likely. The 100,000-roll simulation gives 0.1671, very close to 0.1667 (this is the law of large numbers, met in lesson 2.4).</li>
  <li><strong>Exhaustive check:</strong> all 256 pairs (A, B) satisfy De Morgan and the |A ∪ B| formula — no exception, because these are identities valid for all sets.</li>
  <li><strong>n! grows fast:</strong> 15! takes about 1300 seconds at the assumed speed of 10<sup>9</sup> orderings per second, while 20! takes about 77 years. (Note: tiny values are printed in scientific notation, e.g. 1.2e-07 = 0.00000012.)</li>
  <li><strong>Passwords:</strong> at an assumed 10<sup>6</sup> guesses per second, 26<sup>8</sup> takes about 2.42 days, while 62<sup>8</sup> takes about 6.92 years. (This is only an exercise in magnitudes; real systems also limit attempts and hash passwords.)</li>
  <li><strong>Birthdays:</strong> just 23 people already give a probability of about 0.5073 that at least two share a birthday — intuition usually guesses wrong.</li>
</ul>
<div class="callout ok"><strong>Where else this foundation appears:</strong> to go deeper into discrete counting (combinations, inclusion–exclusion) study <a href="/academy/courses/discrete-mathematics">MAD101 Discrete Mathematics</a>; to see why <code>itertools</code> returns memory-friendly iterators, read Python lesson <a href="/courses/python/learn?lessonSlug=py-3-4-iterator-generator">3.4 — Iterators and generators</a>; for events, conditional probability and independence from the machine-learning angle, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien">Math for ML, lesson 8.2</a>.</div>

<h3>🎯 What the exam asks</h3>
<h4>(a) Question types for this part in PT / FE</h4>
<ul>
  <li><strong>Describing events by listing:</strong> given an experiment (three coin tosses; toss until the first tail) and two events, describe A ∪ B, A ∩ B, A&#39;. Wrong options are usually sets with missing / extra elements or the set of a different operation.</li>
  <li><strong>Multi-layer set operations:</strong> given S with a few elements (element names, numbers, words) and events A, B, C, evaluate an expression such as (A ∩ B&#39;) ∪ C&#39;. The trap is taking the wrong layer&#39;s complement.</li>
  <li><strong>Counting total outcomes:</strong> "how many total outcomes are possible" (for example two people each having or not having something → 2 · 2 = 4); and the concept question "a sample space is defined as" (answer: <em>the set of all possible outcomes</em>, not "a repeatable process" or "a collection of some outcomes").</li>
  <li><strong>Counting a union (inclusion–exclusion):</strong> "how many passed at least one of the two subjects" given the number passing each and passing both.</li>
  <li><strong>Classical probability by counting:</strong> "at least one head in three tosses", "a number greater than 4 on the green die" (green/red dice), and the "chosen at random without replacement" questions that are really C(n, r) (the basis of the hypergeometric distribution in Chapter 3).</li>
</ul>

<h4>(b) Six multiple-choice questions in the real-exam style (answers verified with Python at the end)</h4>
<p><strong>Question 1.</strong> A coin is tossed until the first Head appears. Let A = "at most 2 Tails occurred". Describe A. (H = Head, T = Tail)<br>A. {H, TH, TTH, TTTH} &nbsp; B. {TTH} &nbsp; C. {H, TH, TTH} &nbsp; D. {T, TT, TTT}</p>
<p><strong>Answer: C.</strong> Each outcome has the form "k letters T then H"; A has k = 0, 1, 2: H, TH, TTH. <em>Why A is wrong:</em> adding TTTH allows 3 Tails (confusing "at most 2" with "at most 3"). <em>B:</em> keeps only "exactly 2 T" instead of "at most 2". <em>D:</em> a run of only T never ends with H, so it is not an outcome of this experiment.</p>
<p><strong>Question 2.</strong> S = {1, 2, …, 10}, A = {odd numbers}, B = {prime numbers}. Find (A ∪ B)&#39;.<br>A. {1, 2, 4, 6, 8, 9, 10} &nbsp; B. {4, 6, 8, 10} &nbsp; C. {2, 4, 6, 8, 10} &nbsp; D. {1, 2, 3, 5, 7, 9}</p>
<p><strong>Answer: B.</strong> A ∪ B = {1, 2, 3, 5, 7, 9}; its complement is {4, 6, 8, 10}. <em>Why A is wrong:</em> that is A&#39; ∪ B&#39; — De Morgan misapplied (forgot to swap ∪ to ∩). <em>C:</em> only A&#39;; it forgets that 2 is prime and so belongs to B. <em>D:</em> that is exactly A ∪ B, with the complement forgotten.</p>
<p><strong>Question 3.</strong> Of 40 students, 25 know Node.js, 18 know Java and 8 know both. How many know at least one of the two?<br>A. 43 &nbsp; B. 17 &nbsp; C. 5 &nbsp; D. 35</p>
<p><strong>Answer: D.</strong> 25 + 18 − 8 = 35. <em>Why A is wrong:</em> adds 25 + 18 and forgets to subtract the overlap (the 8 people are counted twice; 43 even exceeds the whole class of 40 — a self-check red flag). <em>B:</em> 25 − 8 = 17 is "Node only". <em>C:</em> 40 − 35 = 5 is "know neither" (the complement).</p>
<p><strong>Question 4.</strong> Seven teams reach the final. In how many ways can first, second and third prize be awarded (no ties)?<br>A. 35 &nbsp; B. 343 &nbsp; C. 210 &nbsp; D. 5040</p>
<p><strong>Answer: C.</strong> Ordered, without replacement: P(7, 3) = 7 · 6 · 5 = 210. <em>Why A is wrong:</em> C(7, 3) = 35 ignores the first/second/third order. <em>B:</em> 7<sup>3</sup> would let one team win two prizes. <em>D:</em> 7! ranks all 7 teams rather than just 3 prizes.</p>
<p><strong>Question 5.</strong> How many distinct arrangements of the letters of the word LETTERS are there?<br>A. 1260 &nbsp; B. 5040 &nbsp; C. 2520 &nbsp; D. 630</p>
<p><strong>Answer: A.</strong> 7 letters, E × 2 and T × 2: 7! / (2! · 2!) = 5040 / 4 = 1260. <em>Why B is wrong:</em> 7! treats all letters as different. <em>C:</em> divides by 2! only once (forgets the second repeated letter). <em>D:</em> divides by one extra 2!.</p>
<p><strong>Question 6.</strong> Among 12 services, 4 are flaky. A QA engineer picks 3 services at random without replacement. What is the probability that at least one picked service is flaky?<br>A. 0.2545 &nbsp; B. 0.5091 &nbsp; C. 0.7037 &nbsp; D. 0.7455</p>
<p><strong>Answer: D.</strong> |S| = C(12, 3) = 220; "no flaky service" = C(8, 3) = 56; P = 1 − 56/220 = 164/220 ≈ 0.7455. <em>Why A is wrong:</em> 56/220 is the probability of the complement "no flaky service". <em>B:</em> C(4, 1) · C(8, 2) / 220 is "<em>exactly</em> one flaky". <em>C:</em> 1 − (8/12)<sup>3</sup> is the formula for picking <em>with</em> replacement; the question says "without replacement", so it is wrong.</p>
<pre><code class="language-python">from math import comb, perm, factorial

<span class="tok-comment"># Q1: toss a coin until the first H; A = "at most 2 tails T"</span>
<span class="tok-comment"># Outcomes: H, TH, TTH, TTTH, ... ; number of T = the T letters before the H</span>
kc = ['T' * k + 'H' for k in range(6)]
A = [s for s in kc if s.count('T') &lt;= 2]
print('Câu 1: A =', A)

<span class="tok-comment"># Q2: S = {1..10}, A = odd numbers, B = primes</span>
S = set(range(1, 11))
A2 = {1, 3, 5, 7, 9}
B2 = {2, 3, 5, 7}
print("Câu 2: (A ∪ B)' =", sorted(S - (A2 | B2)))
print("        A' =", sorted(S - A2), '| A ∪ B =', sorted(A2 | B2), "| A' ∪ B' =", sorted((S - A2) | (S - B2)))

<span class="tok-comment"># Q3: 40 students, 25 know Node, 18 know Java, 8 know both</span>
print('Câu 3: ít nhất một =', 25 + 18 - 8, '| không biết gì =', 40 - (25 + 18 - 8), '| chỉ Node =', 25 - 8, '| cộng thẳng =', 25 + 18)

<span class="tok-comment"># Q4: 7 teams, 1st/2nd/3rd prize</span>
print('Câu 4: P(7, 3) =', perm(7, 3), '| C(7, 3) =', comb(7, 3), '| 7^3 =', 7 ** 3, '| 7! =', factorial(7))

<span class="tok-comment"># Q5: arrangements of the letters of LETTERS (L1 E2 T2 R1 S1)</span>
print('Câu 5: 7!/(2! 2!) =', factorial(7) // (factorial(2) * factorial(2)), '| 7! =', factorial(7), '| 7!/2! =', factorial(7) // 2, '| 7!/(2! 2! 2!) =', factorial(7) // 8)

<span class="tok-comment"># Q6: 12 services, 4 flaky, pick 3 without replacement</span>
tong = comb(12, 3)
print('Câu 6: |S| =', tong, '| không chập chờn =', comb(8, 3))
print('        ít nhất 1 chập chờn =', round(1 - comb(8, 3) / tong, 4))
print('        không chập chờn =', round(comb(8, 3) / tong, 4))
print('        có hoàn lại =', round(1 - (8 / 12) ** 3, 4))
print('        đúng 1 chập chờn =', round(comb(4, 1) * comb(8, 2) / tong, 4))</code></pre>
<div class="out">Câu 1: A = ['H', 'TH', 'TTH']
Câu 2: (A ∪ B)' = [4, 6, 8, 10]
        A' = [2, 4, 6, 8, 10] | A ∪ B = [1, 2, 3, 5, 7, 9] | A' ∪ B' = [1, 2, 4, 6, 8, 9, 10]
Câu 3: ít nhất một = 35 | không biết gì = 5 | chỉ Node = 17 | cộng thẳng = 43
Câu 4: P(7, 3) = 210 | C(7, 3) = 35 | 7^3 = 343 | 7! = 5040
Câu 5: 7!/(2! 2!) = 1260 | 7! = 5040 | 7!/2! = 2520 | 7!/(2! 2! 2!) = 630
Câu 6: |S| = 220 | không chập chờn = 56
        ít nhất 1 chập chờn = 0.7455
        không chập chờn = 0.2545
        có hoàn lại = 0.7037
        đúng 1 chập chờn = 0.5091</div>

<h4>(c) Quick tips and how to self-check an answer</h4>
<ul>
  <li><strong>Always compute |S| first</strong>, then |A|; if |A| &gt; |S| it is certainly wrong.</li>
  <li><strong>Order of magnitude:</strong> C(n, r) ≤ P(n, r) ≤ n<sup>r</sup>. Question 4: 35 ≤ 210 ≤ 343 — the right answer sits in the middle, the distractors at the ends or outside.</li>
  <li><strong>"At least" → think complement at once;</strong> a probability must lie in [0, 1] (question 6: 3 · 4/12 = 1 signals a wrong formula).</li>
  <li><strong>Test a counting formula on a small case:</strong> try n = 3 or 4 objects and list by hand to see if the formula matches.</li>
  <li><strong>De Morgan needs two actions:</strong> swap ∪ ↔ ∩ <em>and</em> put a prime on every event; missing either is wrong (question 2).</li>
</ul>
<h4>(d) Common traps</h4>
<ul>
  <li>Mixing "group" with "ordered arrangement" (C ↔ P).</li>
  <li>Forgetting to divide by the n<sub>i</sub>! when letters / objects are identical.</li>
  <li>Adding directly when the two sets overlap (forgetting to subtract the intersection).</li>
  <li>Using the "with replacement" formula on a "without replacement" question, or vice versa.</li>
  <li>Using |A| / |S| when S is not yet equally likely.</li>
</ul>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Testing configuration combinations.</strong> A feature with 10 on/off flags (feature flags) has 2<sup>10</sup> = 1024 configurations; add 10 more and it is 2<sup>20</sup> = 1,048,576 — impossible to test them all. This is the multiplication rule. QA lists them with <code>itertools.product</code> and picks a representative subset ("pairwise testing" — guaranteeing that every <em>pair</em> of values is tried).</li>
  <li><strong>Estimating the capacity of an ID space.</strong> A URL shortener with 7 characters from a 62-character alphabet (upper case, lower case, digits) has 62<sup>7</sup> distinct codes — one multiplication tells you how long before it runs out. (Any real number for <code>cuongthai.com</code> if it had this feature would be your own <strong>assumed figure</strong>.)</li>
  <li><strong>SQL is sets too.</strong> <code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code> in PostgreSQL are ∪, ∩ and "minus"; <code>CROSS JOIN</code> is the counting product. In Python use <code>set</code> with the operators <code>|</code>, <code>&amp;</code>, <code>-</code>. Real tools: Python <code>itertools</code>, Excel functions <code>COMBIN</code>/<code>PERMUT</code>, SQL.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>"How many 8-character passwords are there, and how do you make them harder to guess?"</strong> — Answer: k<sup>8</sup> where k is the alphabet size (26 lowercase letters → 26<sup>8</sup>); each extra character multiplies by k, and widening the alphabet also multiplies; but in practice you also need attempt limits and hashed password storage.</li>
  <li><strong>"How many ways to choose 3 people out of 10, and if those 3 hold 3 different roles?"</strong> — Answer: C(10, 3) = 120 and P(10, 3) = 720; they differ by exactly 3! = 6 because order matters in the second.</li>
  <li><strong>"Two checks A and B: what is not (A or B)?"</strong> — Answer: De Morgan: not A <em>and</em> not B; like <code>!(a || b) === (!a &amp;&amp; !b)</code>. (LeetCode problems on permutations, subsets and combinations belong to this same family.)</li>
</ul>

<h3>★ Going further (beyond the syllabus)</h3>
<ul>
  <li><strong>Combinations with repetition (unordered, with replacement):</strong> C(n + r − 1, r) — for example choosing 3 drinks from 5 kinds with repeats allowed gives C(7, 3) = 35 (<code>combinations_with_replacement</code> in Python block 03 gives exactly 35). Not in the syllabus, rarely in exams.</li>
  <li><strong>Inclusion–exclusion for 3 sets:</strong> |A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C| (Python block 06 checks: 14 = 14).</li>
  <li><strong>The birthday problem:</strong> with 23 people the probability that at least two share a birthday exceeds 0.5 (0.5073). The same idea explains why <em>hash collisions</em> happen sooner than we expect.</li>
  <li><strong>Continuous sample spaces:</strong> an event is an <em>interval</em>, and probability is the <em>area</em> under a curve (Chapter 4); whether "every subset is an event" belongs to measure theory, beyond this course.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li><strong>Task 1.</strong> Roll a green die and a red die. A = "the sum equals 8", B = "both faces are equal". By hand, find |S|, |A|, |B|, |A ∩ B|, |A ∪ B|, the number of elements of (A ∪ B)&#39; and P(A ∪ B) (round to 4 decimals).</li>
  <li><strong>Task 2.</strong> A 6-digit PIN: how many PINs if digits may repeat? how many if the 6 digits are pairwise different? What is the ratio between the two?</li>
  <li><strong>Task 3.</strong> Choose 3 of 9 people for an SWP391 group: how many ways if it is only a group? how many if the 3 hold three different roles? What is the ratio of the two results and why?</li>
  <li><strong>Task 4.</strong> Run a test 3 times, each run passes or fails. Build S; compute P(at least one failure) via the complement.</li>
</ol>
<p><strong>Done when:</strong> you compute by hand on paper first, then run the program below and match: Task 1 → 36, 5, 6, 1, 10, 26, 0.2778; Task 2 → 1,000,000, 151,200, 0.1512; Task 3 → 84, 504, 6 times more (3! = 6); Task 4 → |S| = 8, at least one failure: 7 outcomes, P = 0.875.</p></div>
<pre><code class="language-python">from itertools import product
from math import perm, comb

<span class="tok-comment"># Task 1: a green die and a red die</span>
S = list(product(range(1, 7), repeat=2))
A = [c for c in S if c[0] + c[1] == 8]
B = [c for c in S if c[0] == c[1]]
AB = [c for c in S if c in A and c in B]
AuB = [c for c in S if c in A or c in B]
print('Bài 1: |S| =', len(S), '| |A| =', len(A), '| |B| =', len(B), '| |A ∩ B| =', len(AB), '| |A ∪ B| =', len(AuB))
print("        |(A ∪ B)'| =", len(S) - len(AuB), '| P(A ∪ B) =', round(len(AuB) / len(S), 4))

<span class="tok-comment"># Task 2: a 6-digit PIN</span>
print('Bài 2: có lặp =', 10 ** 6, '| đôi một khác nhau =', perm(10, 6), '| tỉ lệ =', round(perm(10, 6) / 10 ** 6, 4))

<span class="tok-comment"># Task 3: 9 people, a group of 3</span>
print('Bài 3: nhóm 3 người =', comb(9, 3), '| xếp 3 vai khác nhau =', perm(9, 3), '| tỉ số =', perm(9, 3) // comb(9, 3))

<span class="tok-comment"># Task 4: 3 test runs, each pass or fail</span>
kc = list(product('PF', repeat=3))
it_nhat_1_fail = [k for k in kc if 'F' in k]
print('Bài 4: |S| =', len(kc), '| ít nhất 1 lần fail =', len(it_nhat_1_fail), '| P =', round(len(it_nhat_1_fail) / len(kc), 4))</code></pre>
<div class="out">Bài 1: |S| = 36 | |A| = 5 | |B| = 6 | |A ∩ B| = 1 | |A ∪ B| = 10
        |(A ∪ B)'| = 26 | P(A ∪ B) = 0.2778
Bài 2: có lặp = 1000000 | đôi một khác nhau = 151200 | tỉ lệ = 0.1512
Bài 3: nhóm 3 người = 84 | xếp 3 vai khác nhau = 504 | tỉ số = 6
Bài 4: |S| = 8 | ít nhất 1 lần fail = 7 | P = 0.875</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Random experiment</span><span class="v">An experiment that can give different results even when repeated in exactly the same way.</span></div>
  <div class="kv"><span class="k">Sample space S</span><span class="v">The set of all possible outcomes of the experiment; discrete if countable, continuous if it contains an interval of real numbers.</span></div>
  <div class="kv"><span class="k">Event</span><span class="v">A subset of the sample space; it "occurs" when the outcome belongs to that subset.</span></div>
  <div class="kv"><span class="k">Union / Intersection / Complement</span><span class="v">A ∪ B = A or B; A ∩ B = both A and B; A&#39; = not A.</span></div>
  <div class="kv"><span class="k">Mutually exclusive</span><span class="v">A ∩ B = ∅: the two events cannot occur together; different from "independent".</span></div>
  <div class="kv"><span class="k">De Morgan&#39;s laws</span><span class="v">(A ∪ B)&#39; = A&#39; ∩ B&#39; and (A ∩ B)&#39; = A&#39; ∪ B&#39;.</span></div>
  <div class="kv"><span class="k">Permutation / Combination</span><span class="v">Ordered: n! or P(n, r); unordered: C(n, r).</span></div>
  <div class="kv"><span class="k">With / without replacement</span><span class="v">Items are put back after drawing (they can reappear) or not put back.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The sample space S is the set of all outcomes; <strong>countable</strong> means discrete, <strong>measurable</strong> means continuous; an event is a subset of S.</li>
  <li>Union = "or", intersection = "and", complement = "not"; mutually exclusive means an empty intersection; De Morgan: (A ∪ B)&#39; = A&#39; ∩ B&#39; and (A ∩ B)&#39; = A&#39; ∪ B&#39; (like <code>!(a || b)</code> = <code>!a &amp;&amp; !b</code>).</li>
  <li>|A ∪ B| = |A| + |B| − |A ∩ B|: add, then subtract the overlap that was counted twice.</li>
  <li>The multiplication rule n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub> handles steps in a row; "AND" multiplies, "OR" adds.</li>
  <li>Permutations n!; permutations of a subset P(n, r) = n! / (n − r)!; permutations of similar objects n! / (n<sub>1</sub>! … n<sub>r</sub>!); combinations C(n, r) = n! / (r! (n − r)!) = P(n, r) / r!.</li>
  <li>When outcomes are equally likely P(A) = |A| / |S| (lesson 2.4); for "at least one" take the total minus "none".</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python docs — the itertools module</span><span class="lc-sub">The source for product, permutations, combinations and combinations_with_replacement used to check every count in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Problem_of_points" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Problem of points</span><span class="lc-sub">The stakes-splitting problem of the 1654 Pascal–Fermat letters — where counting the possible ways a game could unfold opened probability theory.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e</span><span class="lc-sub">A free textbook whose probability chapter adds many more exercises on sample spaces and events.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">MAD101 — Discrete Mathematics</span><span class="lc-sub">To study counting, sets and combinations in depth at the level of a discrete-math course.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room — timed PT &amp; FE practice</span><span class="lc-sub">Take real Progress Test and Final Exam papers with questions on sample spaces, events and counting.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.4 — Axioms, the addition rule and complements</span><span class="lc-sub">Use |A| / |S| and the sets you just learned to compute probabilities formally.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.3 · Montgomery mục 2.1 (không gian mẫu, biến cố, kỹ thuật đếm) — FLM buổi 3 trở đi (Chương 2 = buổi 3–8)</span>
<h2>Muốn tính xác suất, trước hết phải liệt kê được mọi kết cục có thể xảy ra — rồi đếm cho chính xác</h2>
<p class="lead">Gần như mọi bài xác suất ở Chương 2 đều bắt đầu bằng cùng một việc: <strong>nói rõ "có thể xảy ra những gì"</strong> (không gian mẫu), <strong>chỉ ra "ta quan tâm tới nhóm nào"</strong> (biến cố), rồi <strong>đếm</strong> xem mỗi nhóm có bao nhiêu phần tử. Bài này dạy trọn ba việc đó: lập không gian mẫu (rời rạc và liên tục), làm việc với biến cố bằng hợp / giao / bù / xung khắc / De Morgan, và các kỹ thuật đếm (quy tắc nhân, hoán vị, hoán vị lặp, chỉnh hợp, tổ hợp) — kèm Python <code>itertools</code> để tự kiểm mọi con số.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục 2.1 (Sample Spaces and Events — trong nhiều bản giáo trình, phần "Counting Techniques" nằm ngay trong mục này; bản mới tách ra mục riêng, nhưng đề thi không hỏi số mục) — FLM buổi 3 trở đi (Chương 2 chạy từ buổi 3 đến buổi 8), CLO2. Ký hiệu theo Montgomery: phần bù viết <strong>A&#39;</strong>, xung khắc là <strong>A ∩ B = ∅</strong>. Bài trước: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">1.2 — Tư duy thống kê</a>. Bài sau: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">2.4 — Tiên đề, quy tắc cộng, biến cố bù</a> (ở đó mới tính xác suất chính thức; bài này chỉ đếm).</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<p>Nếu bạn "sợ ký hiệu", đây là toàn bộ ký hiệu mới của bài, mỗi cái kèm cách đọc thành lời. Quay lại bảng này bất cứ lúc nào.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">S</span><span class="v">đọc "S" — <strong>không gian mẫu</strong> (sample space): tập hợp mọi kết cục có thể xảy ra.</span></div>
  <div class="kv"><span class="k">a ∈ S</span><span class="v">đọc "a thuộc S" — a là một phần tử của S.</span></div>
  <div class="kv"><span class="k">A ⊆ S</span><span class="v">đọc "A là tập con của S" — mọi phần tử của A đều nằm trong S. Mỗi <strong>biến cố</strong> là một tập con của S.</span></div>
  <div class="kv"><span class="k">A ∪ B</span><span class="v">đọc "A hợp B" — phần tử thuộc A <strong>hoặc</strong> B (hoặc cả hai).</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">đọc "A giao B" — phần tử thuộc <strong>cả</strong> A <strong>lẫn</strong> B.</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">đọc "A phẩy" hoặc "phần bù của A" — mọi phần tử của S <strong>không</strong> thuộc A.</span></div>
  <div class="kv"><span class="k">∅</span><span class="v">đọc "tập rỗng" — tập không có phần tử nào.</span></div>
  <div class="kv"><span class="k">|A|</span><span class="v">đọc "số phần tử của A" (đếm xem A có bao nhiêu kết cục).</span></div>
  <div class="kv"><span class="k">n!</span><span class="v">đọc "n giai thừa" = n · (n − 1) · … · 2 · 1; quy ước 0! = 1.</span></div>
  <div class="kv"><span class="k">P(n, r) và C(n, r)</span><span class="v">đọc "chỉnh hợp n lấy r" và "tổ hợp n chọn r" — hai cách chọn r phần tử trong n phần tử; sẽ học kỹ ở mục 4.</span></div>
</div>

<h3>1. Thí nghiệm ngẫu nhiên (random experiment)</h3>
<p>Montgomery định nghĩa: <strong>thí nghiệm ngẫu nhiên</strong> là thí nghiệm mà dù lặp lại theo đúng cách cũ, kết quả vẫn có thể khác nhau từ lần này sang lần khác. Tung đồng xu, tung xúc xắc, rút ngẫu nhiên một sản phẩm kiểm tra chất lượng — đều là thí nghiệm ngẫu nhiên. Phép tính 2 + 2 thì <em>không</em> (luôn ra 4).</p>
<p>Gần với việc của bạn: gọi cùng một API <code>/api/lessons</code> trăm lần, mỗi lần thời gian phản hồi một khác (đây chính là "biến thiên" ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">bài 1.2</a>). Hệ thống ghi nhận kết quả một lần chạy chính là một <em>thí nghiệm ngẫu nhiên</em>.</p>
<p><strong>"Ngẫu nhiên" không có nghĩa là "vô quy luật".</strong> Từng lần thì khó đoán, nhưng <em>danh sách những điều có thể xảy ra</em> thì ta biết trước (đồng xu chỉ ra ngửa hoặc sấp, không ra "đứng"). Danh sách đó chính là không gian mẫu — và xác suất sau này chỉ là cách chia "100% khả năng" cho các phần tử của danh sách.</p>
<div class="callout warn"><strong>Góc kẻ xấu.</strong> Mã OTP 6 chữ số có 10<sup>6</sup> = 1 000 000 khả năng (quy tắc nhân, mục 4.1). Kẻ xấu chỉ cần "đoán" nếu hệ thống cho thử sai không giới hạn — vì vậy server phải giới hạn số lần thử. Và bản thân việc sinh số ngẫu nhiên cũng quan trọng: tài liệu MDN ghi rõ <code>Math.random()</code> của JavaScript không an toàn về mật mã; với token, OTP, mã đặt lại mật khẩu hãy dùng module <code>crypto</code> của Node.js (ví dụ <code>crypto.randomInt</code>, <code>crypto.randomBytes</code>).</div>

<h3>2. Không gian mẫu (sample space) — rời rạc hay liên tục</h3>
<p><strong>Kết cục</strong> (outcome) là một kết quả đơn lẻ, không thể chia nhỏ hơn của thí nghiệm. <strong>Không gian mẫu</strong> S là tập hợp <em>tất cả</em> các kết cục. Hai yêu cầu của một không gian mẫu "tốt": mọi kết quả có thể xảy ra đều nằm trong S, và mỗi lần thực hiện chỉ cho ra <em>đúng một</em> kết cục của S.</p>
<table>
<thead><tr><th>Thí nghiệm</th><th>Không gian mẫu S</th><th>Loại</th><th>|S|</th></tr></thead>
<tbody>
<tr><td>Tung 1 đồng xu</td><td>{H, T}</td><td>rời rạc, hữu hạn</td><td>2</td></tr>
<tr><td>Tung đồng xu 3 lần, ghi thứ tự</td><td>{HHH, HHT, …, TTT}</td><td>rời rạc, hữu hạn</td><td>8</td></tr>
<tr><td>Tung xúc xắc xanh và xúc xắc đỏ, ghi cặp (xanh, đỏ)</td><td>{(1,1), (1,2), …, (6,6)}</td><td>rời rạc, hữu hạn</td><td>36</td></tr>
<tr><td>Tung đồng xu cho tới khi ra H lần đầu</td><td>{H, TH, TTH, TTTH, …}</td><td>rời rạc, <strong>vô hạn đếm được</strong></td><td>vô hạn</td></tr>
<tr><td>Đo thời gian phản hồi của API (ms)</td><td>{x : x &gt; 0} (mọi số thực dương)</td><td><strong>liên tục</strong></td><td>không đếm được</td></tr>
</tbody>
</table>
<p>(H = head = mặt ngửa; T = tail = mặt sấp.)</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Discrete sample space (không gian mẫu rời rạc)</span><span class="v">Có hữu hạn kết cục, hoặc vô hạn nhưng <em>xếp được thành dãy thứ nhất, thứ hai, thứ ba…</em> (đếm được). Dấu hiệu: ta <strong>đếm</strong> ra nó.</span></div>
  <div class="kv"><span class="k">Continuous sample space (không gian mẫu liên tục)</span><span class="v">Chứa cả một khoảng số thực, nên không thể liệt kê hết thành dãy. Dấu hiệu: ta <strong>đo</strong> ra nó (thời gian, khối lượng, nhiệt độ, độ dài).</span></div>
</div>
<p>Mẹo ghi nhớ cho đề thi: <strong>"đếm" thì rời rạc, "đo" thì liên tục</strong>. Số request lỗi trong một phút (0, 1, 2, …) là rời rạc dù không có giới hạn trên; thời gian chờ là liên tục. (Phân loại "biến nào liên tục" sẽ quay lại ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">bài 2.8</a>.)</p>

<h4>Lập không gian mẫu bằng sơ đồ cây (tree diagram)</h4>
<p>Khi thí nghiệm gồm nhiều bước nối tiếp, vẽ <strong>sơ đồ cây</strong>: mỗi bước là một lần rẽ nhánh, mỗi đường đi từ gốc tới lá là <em>một kết cục</em>. Cây cho tung đồng xu 3 lần, đọc theo từng hàng của bảng (mỗi hàng là một đường đi):</p>
<table>
<thead><tr><th>Lần 1</th><th>Lần 2</th><th>Lần 3</th><th>Kết cục (đường đi)</th></tr></thead>
<tbody>
<tr><td>H</td><td>H</td><td>H</td><td>HHH</td></tr>
<tr><td>H</td><td>H</td><td>T</td><td>HHT</td></tr>
<tr><td>H</td><td>T</td><td>H</td><td>HTH</td></tr>
<tr><td>H</td><td>T</td><td>T</td><td>HTT</td></tr>
<tr><td>T</td><td>H</td><td>H</td><td>THH</td></tr>
<tr><td>T</td><td>H</td><td>T</td><td>THT</td></tr>
<tr><td>T</td><td>T</td><td>H</td><td>TTH</td></tr>
<tr><td>T</td><td>T</td><td>T</td><td>TTT</td></tr>
</tbody>
</table>
<p>Mỗi lần tung nhân đôi số nhánh: 2 → 4 → 8. Đó là mầm của <em>quy tắc nhân</em> ở mục 4. Với cây vô hạn (tung tới khi ra H), ta không vẽ hết được, nhưng vẫn nhìn ra quy luật:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lần 1 ra H → dừng</div><div class="lz-nsub">Kết cục "H" (không có T nào đứng trước).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lần 1 ra T → tung tiếp, lần 2 ra H → dừng</div><div class="lz-nsub">Kết cục "TH" (một T trước H).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lần 1, 2 ra T → tung tiếp, lần 3 ra H → dừng</div><div class="lz-nsub">Kết cục "TTH" (hai T trước H).</div></div></div>
  <div class="lz-node"><span class="lz-badge">…</span><div class="lz-nbody"><div class="lz-ntitle">Cứ thế mãi</div><div class="lz-nsub">S = {H, TH, TTH, TTTH, …} — vô hạn nhưng xếp được thành dãy ⇒ vẫn là <strong>rời rạc</strong>.</div></div></div>
</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quyết định ghi gì</span><span class="lz-d">Mỗi lần thực hiện ghi lại cái gì: dãy kết quả có thứ tự? cặp (xanh, đỏ)? hay chỉ tổng? Quyết định này quyết định S.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vẽ cây</span><span class="lz-d">Mỗi bước nối tiếp là một lần rẽ nhánh; ghi số khả năng của mỗi bước.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Liệt kê hoặc nhân</span><span class="lz-d">Mỗi đường đi gốc → lá là một kết cục; số lá = tích số nhánh các bước (mục 4.1).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự kiểm</span><span class="lz-d">Các kết cục loại trừ nhau (không đường đi nào trùng) và phủ hết mọi khả năng. Nếu muốn dùng |A| / |S| thì kết cục còn phải đồng khả năng.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lập không gian mẫu quá thô.</strong> Hai xúc xắc: nếu lấy S = {2, 3, …, 12} (11 tổng) thì các kết cục <em>không đồng khả năng</em>: tổng 7 xuất hiện được bằng 6 cặp, còn tổng 2 chỉ bằng 1 cặp (1, 1). Muốn đếm đúng phải lập S bằng 36 cặp có thứ tự (xanh, đỏ) — mỗi cặp một khả năng như nhau (khối Python ở mục 🐍 cho bạn thấy tận mắt). Tương tự "nhà có 2 con": S = {BB, BG, GB, GG} (B = boy, G = girl), có 4 kết cục chứ không phải 3, vì BG (anh trước, em gái sau) và GB khác nhau. Nếu đề chỉ cho biết "có ít nhất một con trai", còn lại {BB, BG, GB}, nên xác suất cả hai là con trai là 1/3, không phải 1/2 (phần có điều kiện học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">bài 2.5</a>). Quy tắc: <strong>ghi chi tiết tới mức các kết cục đồng khả năng</strong>.</p></div>

<h3>3. Biến cố (event), các phép toán và luật De Morgan</h3>
<p>Một <strong>biến cố</strong> (event) là <em>một tập con</em> của không gian mẫu: tập các kết cục mà ta "quan tâm". Biến cố A <strong>xảy ra</strong> khi kết cục thực tế là một phần tử của A. Hai biến cố đặc biệt: <strong>S</strong> (chắc chắn xảy ra, vì chắc chắn có một kết cục nào đó) và <strong>∅</strong> (không thể xảy ra). Biến cố chỉ có đúng một kết cục gọi là <em>biến cố sơ cấp</em>.</p>
<p>Ví dụ: tung đồng xu 3 lần, A = "có ít nhất 2 mặt ngửa" = {HHH, HHT, HTH, THH}. Nếu thực tế ra HTH thì A xảy ra; nếu ra TTH thì không.</p>

<h4>Bốn phép toán và từ khoá tiếng Anh báo hiệu chúng</h4>
<table>
<thead><tr><th>Phép toán</th><th>Ký hiệu</th><th>Nghĩa</th><th>Từ khoá trong đề tiếng Anh</th></tr></thead>
<tbody>
<tr><td>Hợp (union)</td><td>A ∪ B</td><td>A <strong>hoặc</strong> B (hoặc cả hai)</td><td>"A or B", "either … or …", "at least one of", "at least one"</td></tr>
<tr><td>Giao (intersection)</td><td>A ∩ B</td><td><strong>cả</strong> A <strong>lẫn</strong> B cùng xảy ra</td><td>"A and B", "both", "A and also B"</td></tr>
<tr><td>Phần bù (complement)</td><td>A&#39;</td><td><strong>không</strong> xảy ra A</td><td>"not A", "A does not occur", "none of"</td></tr>
<tr><td>Xung khắc (mutually exclusive)</td><td>A ∩ B = ∅</td><td>A và B <strong>không thể</strong> cùng xảy ra</td><td>"mutually exclusive", "disjoint", "cannot occur together"</td></tr>
<tr><td>Tập con (subset)</td><td>A ⊆ B</td><td>A xảy ra thì B chắc chắn xảy ra</td><td>"A implies B", "is a subset of"</td></tr>
</tbody>
</table>
<p>Hai cụm hay gặp: <strong>"neither A nor B"</strong> (không A cũng không B) = A&#39; ∩ B&#39; = (A ∪ B)&#39;; và <strong>"at least one"</strong> (ít nhất một) = hợp của các biến cố, còn phần bù của nó là "none" (không cái nào). Chữ "or" trong toán là <em>"hoặc" bao hàm</em> (cho phép cả hai cùng xảy ra) — giống toán tử <code>||</code> trong JavaScript/Java, không phải "một trong hai chứ không cả hai" như đời thường hay hiểu.</p>

<h4>Sơ đồ Venn và bảng bốn vùng</h4>
<p>Sơ đồ Venn vẽ S là một hình chữ nhật, mỗi biến cố là một vòng tròn bên trong. Hai vòng tròn A, B giao nhau chia S thành <strong>4 vùng không chồng lên nhau</strong>:</p>
<p><img src="https://media.cuongthai.com/images/academy/MAS291/mas291-d2-3-khong-gian-mau-bien-co-a1.webp" alt="Sơ đồ Venn: hình chữ nhật S chứa hai vòng tròn giao nhau, chia thành bốn vùng"></p>
<table>
<thead><tr><th></th><th>Thuộc B</th><th>Không thuộc B (B&#39;)</th></tr></thead>
<tbody>
<tr><td><strong>Thuộc A</strong></td><td>A ∩ B</td><td>A ∩ B&#39;</td></tr>
<tr><td><strong>Không thuộc A (A&#39;)</strong></td><td>A&#39; ∩ B</td><td>A&#39; ∩ B&#39;</td></tr>
</tbody>
</table>
<p>Bảng này thay cho hình Venn và dễ dùng khi tính tay: A là <em>hàng trên</em>; B là <em>cột trái</em>; A ∪ B là <em>cả ba ô trừ ô dưới-phải</em>. Vậy phần còn lại — ô dưới-phải A&#39; ∩ B&#39; — chính là (A ∪ B)&#39;. Bạn vừa "nhìn ra" luật De Morgan.</p>

<div class="formula"><span class="lbl">Luật De Morgan cho biến cố (Montgomery)</span>(A ∪ B)&#39; = A&#39; ∩ B&#39;<br>(A ∩ B)&#39; = A&#39; ∪ B&#39;</div>
<ul>
  <li><strong>(A ∪ B)&#39; = A&#39; ∩ B&#39;</strong>: "<em>không</em> (A hoặc B)" = "không A <em>và</em> không B". Nghĩa là: nếu không xảy ra "ít nhất một trong hai" thì cả hai đều không xảy ra.</li>
  <li><strong>(A ∩ B)&#39; = A&#39; ∪ B&#39;</strong>: "<em>không</em> (cả A lẫn B)" = "không A <em>hoặc</em> không B" (ít nhất một cái thất bại).</li>
  <li><strong>Cách nhớ:</strong> bù ra ngoài ngoặc thì <em>đổi ∪ thành ∩ (và ngược lại)</em> và <em>đặt dấu phẩy lên từng biến cố</em>. Mở rộng cho 3 biến cố: (A ∪ B ∪ C)&#39; = A&#39; ∩ B&#39; ∩ C&#39;.</li>
  <li><strong>Điều kiện:</strong> đúng cho <em>mọi</em> biến cố A, B trong cùng một không gian mẫu S — không cần xung khắc hay độc lập.</li>
</ul>
<p><strong>Liên tưởng đời thường ở nghề của bạn:</strong> trong code, <code>!(isAdmin || isOwner)</code> luôn bằng <code>!isAdmin &amp;&amp; !isOwner</code>. Đó chính là De Morgan viết bằng boolean. Nói "người dùng <em>không</em> phải admin hoặc chủ bài" nghĩa là "không là admin <em>và</em> không là chủ bài". <strong>Nếu quên đổi dấu</strong> (viết (A ∪ B)&#39; = A&#39; ∪ B&#39;) thì bạn cho phép nhầm người — và đề thi đã chuẩn bị sẵn đáp án sai đúng kiểu đó (xem câu 2 ở mục 🎯).</p>
<p>Các luật khác (đều kiểm được bằng bảng bốn vùng hoặc bằng Python ở dưới): giao hoán A ∪ B = B ∪ A; (A&#39;)&#39; = A; <strong>phân phối</strong> (A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C) và (A ∩ B) ∪ C = (A ∪ C) ∩ (B ∪ C).</p>

<div class="formula"><span class="lbl">Đếm phần tử của hợp (bao hàm – loại trừ cho 2 tập)</span>|A ∪ B| = |A| + |B| − |A ∩ B|</div>
<ul>
  <li>|A|, |B|: số phần tử của A, của B; |A ∩ B|: số phần tử nằm trong <em>cả hai</em>.</li>
  <li><strong>Trực giác:</strong> cộng |A| + |B| thì các phần tử nằm ở phần chung bị đếm <em>hai lần</em>, nên trừ bớt một lần. Nếu A, B xung khắc thì |A ∩ B| = 0 và công thức thu về |A ∪ B| = |A| + |B|.</li>
  <li><strong>Ví dụ đời thường:</strong> lớp 40 sinh viên, 25 biết Node.js, 18 biết Java, 8 biết cả hai ⇒ biết ít nhất một: 25 + 18 − 8 = 35 (không phải 43). Dạng "passed at least one of the two subjects" trong đề thật chính là công thức này. Bản xác suất của nó (P(A ∪ B) = P(A) + P(B) − P(A ∩ B)) học ở bài 2.4.</li>
</ul>
<div class="callout warn"><strong>Xung khắc ≠ độc lập.</strong> "Xung khắc" nói về <em>tập hợp</em>: không có kết cục chung. "Độc lập" (bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">2.6</a>) nói về <em>xác suất</em>: biết A xảy ra không làm đổi khả năng của B. Hai biến cố xung khắc mà cùng có khả năng dương thì <em>không</em> độc lập (biết A xảy ra thì chắc chắn B không xảy ra). Đừng gộp hai khái niệm này.</div>

<h3>4. Kỹ thuật đếm (counting techniques)</h3>
<p><strong>Vì sao phải học đếm?</strong> Khi mọi kết cục đồng khả năng, xác suất của biến cố A là |A| / |S| (sẽ gọi tên chính thức ở bài 2.4). Nghĩa là rất nhiều bài xác suất thực chất chỉ là <em>đếm |A| và |S|</em>. Mà S thường quá lớn để liệt kê tay: chọn 6 số trong 45 đã có hàng triệu cách. Lịch sử cũng bắt đầu từ đây: trong thư từ giữa Pascal và Fermat năm 1654 về "bài toán chia tiền cược" (problem of points), cốt lõi là đếm các diễn biến có thể xảy ra của phần ván còn lại.</p>

<h4>4.1 Quy tắc nhân và quy tắc cộng cho phép đếm</h4>
<div class="formula"><span class="lbl">Quy tắc nhân (multiplication rule for counting)</span>Số cách = n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub></div>
<ul>
  <li>Công việc gồm <strong>k bước nối tiếp</strong>; <strong>n<sub>1</sub></strong> là số cách ở bước 1, <strong>n<sub>2</sub></strong> là số cách ở bước 2 (đếm <em>sau khi</em> đã chọn xong bước 1), …, <strong>n<sub>k</sub></strong> là số cách ở bước k.</li>
  <li><strong>Điều kiện:</strong> các bước làm lần lượt, và <em>mỗi</em> cách ở bước trước đều cho cùng số cách ở bước sau.</li>
  <li><strong>Trực giác:</strong> trên sơ đồ cây, mỗi nhánh của bước 1 lại mọc n<sub>2</sub> nhánh con, mỗi nhánh con lại mọc n<sub>3</sub> nhánh… nên số lá là tích. Đồng xu 3 lần: 2 · 2 · 2 = 8.</li>
  <li><strong>Đừng nhầm</strong> với "quy tắc nhân xác suất" ở bài 2.5 — cùng tên "nhân" nhưng đây là phép <em>đếm</em>.</li>
</ul>
<p><strong>Ví dụ đời thường:</strong> thực đơn có 2 loại cơm và 3 loại nước: 2 · 3 = 6 combo. Trong SQL, <code>CROSS JOIN</code> của bảng 4 dòng với bảng 3 dòng cho 4 · 3 = 12 dòng — đúng quy tắc nhân. Mã PIN 4 chữ số có 10 · 10 · 10 · 10 = 10 000 khả năng.</p>
<p><strong>Quy tắc cộng (cho phép đếm):</strong> nếu có hai <em>trường hợp không giao nhau</em> với n<sub>1</sub> và n<sub>2</sub> cách thì tổng là n<sub>1</sub> + n<sub>2</sub> (ví dụ chọn 1 món: 3 món cơm hoặc 4 món phở ⇒ 7). Cách nhớ: <strong>"VÀ" → nhân, "HOẶC" → cộng</strong> (khi các trường hợp tách rời).</p>
<p><strong>Nếu… thì sao?</strong> Thêm một ký tự vào mật khẩu tức là nhân thêm một thừa số: mật khẩu 8 ký tự chữ thường có 26<sup>8</sup> khả năng, thêm 1 ký tự là ×26. Ở khối Python mục 🐍 bạn sẽ thấy 26<sup>8</sup> với tốc độ thử giả định chỉ mất vài ngày, còn 62<sup>8</sup> (chữ hoa, thường và số) lên tới nhiều năm — một con số khổng lồ khác chỉ vì mở rộng bộ ký tự.</p>
<p><strong>Góc đời thật:</strong> ổ khoá số vẫn gọi là "combination lock" (khoá tổ hợp), nhưng thứ tự các chữ số <em>có</em> quan trọng — theo toán thì nó là phép đếm <em>có thứ tự, có hoàn lại</em> (10<sup>3</sup> với khoá 3 số), không phải "tổ hợp" theo nghĩa toán ở 4.5.</p>

<h4>4.2 Hoán vị (permutation) — xếp n vật khác nhau</h4>
<div class="formula"><span class="lbl">Hoán vị của n vật khác nhau</span>n! = n · (n − 1) · (n − 2) · … · 2 · 1 &nbsp;&nbsp;(quy ước 0! = 1)</div>
<ul>
  <li><strong>n</strong>: số vật <em>khác nhau</em> cần xếp thành một hàng; <strong>n!</strong> đọc "n giai thừa".</li>
  <li><strong>Trực giác:</strong> ô đầu có n lựa chọn, ô thứ hai còn n − 1, ô thứ ba còn n − 2, … ô cuối còn 1 — nhân lại theo quy tắc nhân. Xếp 5 thành viên nhóm trình bày thành một thứ tự: 5! = 120 cách.</li>
  <li><strong>Quy ước 0! = 1:</strong> xếp "không vật nào" có đúng một cách (không làm gì).</li>
  <li><strong>Nếu… thì sao?</strong> n! tăng cực nhanh: 10! = 3 628 800; 20! = 2 432 902 008 176 640 000. Vì vậy bài toán "thử mọi thứ tự" (như tìm đường đi ngắn nhất qua mọi thành phố bằng cách duyệt hết) sụp đổ rất sớm — bạn sẽ thấy con số cụ thể ở khối Python.</li>
</ul>

<h4>4.3 Chỉnh hợp (permutation of subsets) — chọn r trong n <em>và</em> xếp thứ tự</h4>
<div class="formula"><span class="lbl">Hoán vị của một tập con (chỉnh hợp)</span>P(n, r) = n! / (n − r)! = n · (n − 1) · … · (n − r + 1)</div>
<ul>
  <li><strong>n</strong>: số vật khác nhau có sẵn; <strong>r</strong>: số vật được chọn <em>và xếp có thứ tự</em> (0 ≤ r ≤ n); không hoàn lại (mỗi vật dùng tối đa một lần).</li>
  <li><strong>Trực giác:</strong> chỉ điền r ô đầu của hàng: n · (n − 1) · … · (n − r + 1). Nhân và chia cho (n − r)! chỉ để viết gọn thành n! / (n − r)!, vì phần đuôi (n − r) · … · 1 bị triệt tiêu.</li>
  <li><strong>Từ khoá báo hiệu:</strong> "first, second, third" (nhất, nhì, ba), "ranked", "in order", "different positions / roles", "arrangement" (cách sắp xếp). Sách Việt gọi là <em>chỉnh hợp chập r của n</em>; Montgomery gọi là <em>permutations of subsets</em>.</li>
  <li><strong>Nếu… thì sao?</strong> r = n cho n!; r = 1 cho n; r &gt; n không thể xảy ra (0 cách).</li>
</ul>
<p><strong>Ví dụ:</strong> 5 người chọn 3 người cho 3 vai khác nhau (trưởng nhóm, dev, tester): P(5, 3) = 5 · 4 · 3 = 60.</p>

<h4>4.4 Hoán vị lặp — xếp các vật có vật giống nhau</h4>
<div class="formula"><span class="lbl">Hoán vị của các vật giống nhau</span>n! / (n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>r</sub>!) &nbsp;&nbsp;với n<sub>1</sub> + n<sub>2</sub> + … + n<sub>r</sub> = n</div>
<ul>
  <li><strong>n</strong>: tổng số vật; <strong>n<sub>1</sub></strong>: số vật thuộc loại 1 (các vật cùng loại là <em>giống hệt</em> nhau), <strong>n<sub>2</sub></strong>: số vật loại 2, …; tổng các n<sub>i</sub> bằng n.</li>
  <li><strong>Trực giác:</strong> cứ coi mọi vật là khác nhau thì có n! cách. Nhưng nếu hoán đổi chỗ các vật <em>giống nhau</em> thì kết quả nhìn vẫn như cũ; mỗi cách xếp "thật" bị đếm lặp n<sub>1</sub>! · n<sub>2</sub>! · … lần. Chia đi là ra số cách <em>phân biệt</em>.</li>
  <li><strong>Từ khoá:</strong> "distinct arrangements of the letters of a word", "identical items", "bit strings with exactly k ones".</li>
  <li><strong>Ví dụ:</strong> chữ BANANA có B × 1, A × 3, N × 2: 6! / (1! · 3! · 2!) = 720 / 12 = 60 cách xếp phân biệt. Chuỗi 8 bit có đúng 3 bit 1: 8! / (3! · 5!) = 56 — chính là C(8, 3), vì chỉ cần chọn 3 vị trí nào sẽ là bit 1.</li>
</ul>

<h4>4.5 Tổ hợp (combination) — chọn r trong n, KHÔNG quan tâm thứ tự</h4>
<div class="formula"><span class="lbl">Tổ hợp (n chọn r)</span>C(n, r) = n! / (r! · (n − r)!) = P(n, r) / r!</div>
<ul>
  <li><strong>n</strong>: số vật khác nhau có sẵn; <strong>r</strong>: số vật được chọn thành <em>một nhóm</em> (không hoàn lại, thứ tự trong nhóm không quan trọng). Ký hiệu khác: ₙC<sub>r</sub>, hoặc "n chọn r" viết hai tầng trong sách; tất cả là một.</li>
  <li><strong>Trực giác:</strong> P(n, r) đếm mỗi nhóm r người <em>nhiều lần</em> — một lần cho mỗi cách xếp thứ tự trong nhóm, tức r! lần. Chia cho r! thì mỗi nhóm chỉ còn đếm một lần. Đội 3 người chọn từ 9: C(9, 3) = 84, còn xếp 3 vai khác nhau: P(9, 3) = 504 = 84 · 3! (gấp đúng 6 lần).</li>
  <li><strong>Đối xứng:</strong> C(n, r) = C(n, n − r) — chọn r người <em>vào</em> nhóm cũng là chọn n − r người <em>ở ngoài</em>. Và C(n, 0) = C(n, n) = 1.</li>
  <li><strong>Từ khoá:</strong> "group", "committee", "team", "a sample of size r", "a hand of cards", "selected at random" (khi không nói thứ tự).</li>
</ul>

<h4>4.6 Bảng tổng hợp: có / không thứ tự, có / không hoàn lại</h4>
<p>"<strong>Có hoàn lại</strong>" (with replacement) nghĩa là lấy ra xong được bỏ lại, nên có thể gặp lại chính vật đó; "<strong>không hoàn lại</strong>" (without replacement) là đã lấy thì không trả. Chọn r vật từ n vật khác nhau:</p>
<table>
<thead><tr><th></th><th>Có hoàn lại (with replacement)</th><th>Không hoàn lại (without replacement)</th></tr></thead>
<tbody>
<tr><td><strong>Có thứ tự</strong> (ordered)</td><td>n<sup>r</sup> — <code>itertools.product(items, repeat=r)</code></td><td>P(n, r) = n! / (n − r)! — <code>itertools.permutations(items, r)</code></td></tr>
<tr><td><strong>Không thứ tự</strong> (unordered)</td><td>C(n + r − 1, r) — <code>itertools.combinations_with_replacement</code> (★ ngoài giáo trình, hiếm thi)</td><td>C(n, r) = n! / (r! (n − r)!) — <code>itertools.combinations(items, r)</code></td></tr>
</tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Nhiều bước hay nhiều trường hợp?</span><span class="lz-d">Nhiều bước nối tiếp ("và") → nhân. Nhiều trường hợp tách rời ("hoặc") → cộng.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Đổi thứ tự có thành kết quả khác?</span><span class="lz-d">Có (xếp hạng, vai trò, mã PIN) → chỉnh hợp P(n, r) hoặc n<sup>r</sup>. Không (nhóm, ban, mẫu) → tổ hợp C(n, r).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Có hoàn lại không?</span><span class="lz-d">Có hoàn lại và có thứ tự → n<sup>r</sup>. Không hoàn lại → P(n, r) hoặc C(n, r).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Có vật giống nhau?</span><span class="lz-d">Xếp chữ, bit, ngày/đồ vật trùng → chia cho các n<sub>i</sub>! (mục 4.4).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 5</span><span class="lz-t">Đề nói "ít nhất"?</span><span class="lz-d">Thường dễ hơn nếu lấy <strong>tổng trừ đi trường hợp "không có cái nào"</strong> (mục 4.7).</span></div>
</div>
<p>Hãy chạy thử bảng này với n = 5 vật A–E và r = 3: bốn công thức phải khớp với số phần tử mà <code>itertools</code> thật sự liệt kê ra.</p>
<pre><code class="language-python">from itertools import product, permutations, combinations, combinations_with_replacement
from math import factorial, perm, comb

n, r = 5, 3
items = 'ABCDE'
print('n =', n, ', r =', r)
print('có thứ tự,  có hoàn lại : n^r =', n ** r, '| product =', len(list(product(items, repeat=r))))
print('có thứ tự,  không hoàn  : P(n, r) =', factorial(n) // factorial(n - r), perm(n, r), '| permutations =', len(list(permutations(items, r))))
print('không thứ tự, không hoàn: C(n, r) =', comb(n, r), '| combinations =', len(list(combinations(items, r))))
print('không thứ tự, có hoàn   : C(n+r-1, r) =', comb(n + r - 1, r), '| combinations_with_replacement =', len(list(combinations_with_replacement(items, r))))
print('xếp hết n vật: n! =', factorial(n), '| permutations =', len(list(permutations(items))))
print('P(n, r) = C(n, r) × r! :', comb(n, r), '×', factorial(r), '=', comb(n, r) * factorial(r))
print('đối xứng C(10, 3) =', comb(10, 3), ', C(10, 7) =', comb(10, 7))
print('ba tổ hợp đầu tiên:', list(combinations(items, r))[:3])
print('chọn 6 số trong 45 (không thứ tự, không hoàn lại): C(45, 6) =', comb(45, 6))</code></pre>
<div class="out">n = 5 , r = 3
có thứ tự,  có hoàn lại : n^r = 125 | product = 125
có thứ tự,  không hoàn  : P(n, r) = 60 60 | permutations = 60
không thứ tự, không hoàn: C(n, r) = 10 | combinations = 10
không thứ tự, có hoàn   : C(n+r-1, r) = 35 | combinations_with_replacement = 35
xếp hết n vật: n! = 120 | permutations = 120
P(n, r) = C(n, r) × r! : 10 × 6 = 60
đối xứng C(10, 3) = 120 , C(10, 7) = 120
ba tổ hợp đầu tiên: [('A', 'B', 'C'), ('A', 'B', 'D'), ('A', 'B', 'E')]
chọn 6 số trong 45 (không thứ tự, không hoàn lại): C(45, 6) = 8145060</div>
<p>Cả bốn cặp khớp: 125, 60, 10, 35. Ba điều đáng nhìn kỹ: (1) P(5, 3) = 60 = C(5, 3) · 3! = 10 · 6 — đúng như trực giác ở 4.5; (2) C(10, 3) = C(10, 7) — đối xứng; (3) C(45, 6) = 8 145 060: một xổ số chọn 6 số trong 45 (không quan tâm thứ tự) có hơn tám triệu khả năng — liệt kê tay là bất khả thi, nhưng một công thức đếm xong ngay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn nhầm giữa "nhóm" và "xếp thứ tự".</strong> "Chọn 3 trong 9 người đi họp" là tổ hợp (84 cách). "Chọn 3 trong 9 người làm trưởng nhóm, dev và tester" là chỉnh hợp (504 cách) — gấp 3! = 6 lần. Hỏi mình: <em>nếu hai người đổi chỗ cho nhau, ta có coi là một cách khác không?</em> Có ⇒ có thứ tự. Đề thi hay cài phương án sai bằng đúng đáp số của cách kia.</p></div>

<h4>4.7 Chọn từ nhiều nhóm, và mẹo "ít nhất" bằng phần bù</h4>
<p>Khi chọn đồng thời từ nhiều nhóm riêng, <strong>nhân các tổ hợp</strong> (quy tắc nhân): chọn x người từ nhóm có a người và y người từ nhóm có b người cho C(a, x) · C(b, y) cách. Khi đề nói "ít nhất một" (at least one):</p>
<div class="formula"><span class="lbl">Mẹo "ít nhất một" bằng phần bù</span>Số cách "ít nhất một" = (tổng số cách) − (số cách "không có cái nào")</div>
<ul>
  <li><strong>Trực giác:</strong> "ít nhất một" và "không có cái nào" là hai biến cố bù nhau — cộng lại ra toàn bộ S. Đếm "không có cái nào" thường chỉ cần một tổ hợp, trong khi đếm "ít nhất một" trực tiếp phải cộng nhiều trường hợp (1, 2, 3, … cái).</li>
  <li><strong>Điều kiện:</strong> dùng được mọi lúc, miễn "không có cái nào" là phần bù đúng của "ít nhất một".</li>
</ul>

<h4>4.8 Từ đếm sang xác suất (xem trước)</h4>
<div class="formula"><span class="lbl">Xác suất cổ điển (đầy đủ ở bài 2.4)</span>P(A) = |A| / |S| &nbsp;&nbsp;(khi mọi kết cục của S đồng khả năng)</div>
<ul>
  <li>|A| là số kết cục thuận lợi, |S| là số kết cục có thể. <strong>Điều kiện bắt buộc:</strong> các kết cục trong S đồng khả năng — đề thường báo bằng "at random", "fair coin", "fair die", "equally likely". Nếu S lập quá thô (như 11 tổng của hai xúc xắc) thì công thức này cho kết quả SAI.</li>
  <li>Xác suất luôn nằm trong [0, 1]; đáp số lớn hơn 1 hoặc âm là chắc chắn sai.</li>
</ul>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 — Lập không gian mẫu và mô tả biến cố (mức cơ bản)</h4>
<p><strong>Đề.</strong> <em>A coin is tossed three times. Let A be the event "at least two heads are obtained" and B the event "the first toss is a head". List S, then describe A ∪ B, A ∩ B and A&#39;. Are A and B mutually exclusive? Verify De Morgan's law for A ∪ B.</em></p>
<p><strong>Nhận diện:</strong> "describe the event" → phải <em>liệt kê phần tử</em>; "at least two" → số ngửa ≥ 2; "mutually exclusive" → xét A ∩ B có rỗng không.</p>
<ol>
  <li>Số kết cục: 2 · 2 · 2 = 8. S = {HHH, HHT, HTH, HTT, THH, THT, TTH, TTT}.</li>
  <li>A (số H ≥ 2) = {HHH, HHT, HTH, THH}, |A| = 4.</li>
  <li>B (lần 1 là H) = {HHH, HHT, HTH, HTT}, |B| = 4.</li>
  <li>A ∪ B: gộp hai tập rồi bỏ trùng = {HHH, HHT, HTH, HTT, THH}, |A ∪ B| = 5.</li>
  <li>A ∩ B: phần tử nằm ở cả hai = {HHH, HHT, HTH}, |A ∩ B| = 3. Kiểm: 4 + 4 − 3 = 5 ✓.</li>
  <li>A&#39; = những kết cục của S không thuộc A = {HTT, THT, TTH, TTT}.</li>
  <li>A ∩ B ≠ ∅ nên A, B <strong>không</strong> xung khắc.</li>
  <li>De Morgan: (A ∪ B)&#39; = S trừ 5 phần tử = {THT, TTH, TTT}. Còn A&#39; ∩ B&#39; với B&#39; = {THH, THT, TTH, TTT}: chung với A&#39; là {THT, TTH, TTT} ✓ — hai vế bằng nhau.</li>
</ol>
<p><strong>Kết quả:</strong> A ∪ B = <strong>{HHH, HHT, HTH, HTT, THH}</strong>; A ∩ B = <strong>{HHH, HHT, HTH}</strong>; A&#39; = <strong>{HTT, THT, TTH, TTT}</strong>; A và B <strong>không</strong> xung khắc; (A ∪ B)&#39; = A&#39; ∩ B&#39; = <strong>{THT, TTH, TTT}</strong>. Bằng lời: A ∪ B là "có ít nhất 2 ngửa <em>hoặc</em> lần đầu ngửa", và chỉ ba kết cục THT, TTH, TTT nằm ngoài.</p>
<pre><code class="language-python">from itertools import product

<span class="tok-comment"># Tung đồng xu 3 lần: mỗi lần 2 khả năng, S có 2 × 2 × 2 = 8 kết cục</span>
S = [''.join(t) for t in product('HT', repeat=3)]
full = set(S)
print('S =', S)
print('|S| =', len(S))

A = {s for s in S if s.count('H') &gt;= 2}   # A: có ít nhất 2 mặt ngửa
B = {s for s in S if s[0] == 'H'}         # B: lần tung đầu là ngửa

def show(ten, ev):
    print(ten, '=', sorted(ev), ' |.| =', len(ev))

show('A', A)
show('B', B)
show('A ∪ B', A | B)
show('A ∩ B', A &amp; B)
show("A'", full - A)
show("B'", full - B)
show("A' ∩ B'", (full - A) &amp; (full - B))
print('A và B xung khắc?', len(A &amp; B) == 0)
print("(A ∪ B)' = A' ∩ B' ?", full - (A | B) == (full - A) &amp; (full - B))
print("(A ∩ B)' = A' ∪ B' ?", full - (A &amp; B) == (full - A) | (full - B))
print('|A ∪ B| = |A| + |B| - |A ∩ B| :', len(A | B), '=', len(A), '+', len(B), '-', len(A &amp; B))</code></pre>
<div class="out">S = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT']
|S| = 8
A = ['HHH', 'HHT', 'HTH', 'THH']  |.| = 4
B = ['HHH', 'HHT', 'HTH', 'HTT']  |.| = 4
A ∪ B = ['HHH', 'HHT', 'HTH', 'HTT', 'THH']  |.| = 5
A ∩ B = ['HHH', 'HHT', 'HTH']  |.| = 3
A' = ['HTT', 'THT', 'TTH', 'TTT']  |.| = 4
B' = ['THH', 'THT', 'TTH', 'TTT']  |.| = 4
A' ∩ B' = ['THT', 'TTH', 'TTT']  |.| = 3
A và B xung khắc? False
(A ∪ B)' = A' ∩ B' ? True
(A ∩ B)' = A' ∪ B' ? True
|A ∪ B| = |A| + |B| - |A ∩ B| : 5 = 4 + 4 - 3</div>

<h4>Ví dụ 2 — Phép toán tập hợp nhiều tầng (mức vừa)</h4>
<p><strong>Đề.</strong> <em>Consider the sample space S = {Node, Spring, React, Python, SQL, Docker, Git} and the events A = {Node, React, Git}, B = {React, Python, SQL}, C = {Docker}. Find (A ∩ B&#39;) ∪ C&#39;.</em></p>
<p><strong>Nhận diện:</strong> dấu phẩy (&#39;) là phần bù, tính <em>từ trong ra ngoài, từng lớp</em>: bù trước, rồi giao, rồi hợp.</p>
<ol>
  <li>B&#39; = S bỏ các phần tử của B = {Node, Spring, Docker, Git}.</li>
  <li>A ∩ B&#39; = phần tử vừa thuộc A vừa thuộc B&#39; = {Node, Git}.</li>
  <li>C&#39; = S bỏ Docker = {Node, Spring, React, Python, SQL, Git}.</li>
  <li>Hợp: {Node, Git} ∪ C&#39; — {Node, Git} đã nằm gọn trong C&#39; nên kết quả vẫn là C&#39;.</li>
</ol>
<p><strong>Kết quả:</strong> (A ∩ B&#39;) ∪ C&#39; = <strong>{Node, Spring, React, Python, SQL, Git}</strong> (6 phần tử, tức mọi thứ trừ Docker).</p>
<p><strong>Mẹo nhìn nhanh:</strong> vì C&#39; đã chứa hầu hết S, chỉ cần hỏi "phần tử nào <em>không</em> thuộc C&#39;?" — đó là Docker. Docker có thuộc A ∩ B&#39; không? Không (Docker ∉ A). Vậy Docker bị loại, mọi phần tử còn lại được giữ. Ngoài ra |A ∪ B| = 3 + 3 − 1 = 5 (chung nhau React) và phân phối (A ∪ B) ∩ D = (A ∩ D) ∪ (B ∩ D) với D = {React, Docker, Git} cùng cho {React, Git}.</p>
<pre><code class="language-python"><span class="tok-comment"># Không gian mẫu = 7 công nghệ; mỗi biến cố là một tập con</span>
S = {'Node', 'Spring', 'React', 'Python', 'SQL', 'Docker', 'Git'}
A = {'Node', 'React', 'Git'}
B = {'React', 'Python', 'SQL'}
C = {'Docker'}

def bu(E):
    return S - E          # phần bù E' = mọi phần tử của S không thuộc E

print("B' =", sorted(bu(B)))
print("A ∩ B' =", sorted(A &amp; bu(B)))
print("C' =", sorted(bu(C)))
kq = (A &amp; bu(B)) | bu(C)
print("(A ∩ B') ∪ C' =", sorted(kq))
print("S trừ (A ∩ B') ∪ C' =", sorted(S - kq))
print('A ∪ B =', sorted(A | B), ' |A ∪ B| =', len(A | B))
print('A ∩ B =', sorted(A &amp; B), ' |A| + |B| - |A ∩ B| =', len(A) + len(B) - len(A &amp; B))
D = {'React', 'Docker', 'Git'}
print('(A ∪ B) ∩ D =', sorted((A | B) &amp; D))
print('(A ∩ D) ∪ (B ∩ D) =', sorted((A &amp; D) | (B &amp; D)))</code></pre>
<div class="out">B' = ['Docker', 'Git', 'Node', 'Spring']
A ∩ B' = ['Git', 'Node']
C' = ['Git', 'Node', 'Python', 'React', 'SQL', 'Spring']
(A ∩ B') ∪ C' = ['Git', 'Node', 'Python', 'React', 'SQL', 'Spring']
S trừ (A ∩ B') ∪ C' = ['Docker']
A ∪ B = ['Git', 'Node', 'Python', 'React', 'SQL']  |A ∪ B| = 5
A ∩ B = ['React']  |A| + |B| - |A ∩ B| = 5
(A ∪ B) ∩ D = ['Git', 'React']
(A ∩ D) ∪ (B ∩ D) = ['Git', 'React']</div>

<h4>Ví dụ 3 — Quy tắc nhân, hoán vị lặp và xác suất cổ điển (mức khá)</h4>
<p><strong>Đề.</strong> <em>(a) A serial code consists of two different capital letters followed by three digits (digits may repeat). How many codes are there, and what is the probability that a randomly chosen code has three different digits? (b) How many distinct arrangements of the letters of BANANA are there, and what fraction of them start with A? (c) How many 8-bit strings contain exactly three 1-bits?</em></p>
<p><strong>Nhận diện:</strong> (a) hai bước nối tiếp, chữ cái "different" (không hoàn lại, có thứ tự), chữ số "may repeat" (có hoàn lại) → quy tắc nhân; (b) chữ lặp → hoán vị lặp; (c) "exactly three 1-bits" → chọn vị trí → tổ hợp.</p>
<ol>
  <li>(a) Hai chữ cái khác nhau, có thứ tự: 26 · 25 = 650. Ba chữ số được lặp: 10 · 10 · 10 = 10<sup>3</sup> = 1000. Tổng: 650 · 1000 = <strong>650 000 mã</strong>.</li>
  <li>(a) Ba chữ số đôi một khác nhau: 10 · 9 · 8 = 720. Xác suất = 720 / 1000 = <strong>0.72</strong>.</li>
  <li>(b) BANANA có 6 chữ: B × 1, A × 3, N × 2. Số cách phân biệt: 6! / (1! · 3! · 2!) = 720 / 12 = <strong>60</strong>.</li>
  <li>(b) Cố định chữ đầu là A; còn B, A, A, N, N (5 chữ): 5! / (1! · 2! · 2!) = 120 / 4 = 30. Tỉ lệ: 30 / 60 = <strong>0.5</strong>. Kiểm tắt: 3 trong 6 chữ là A nên 3/6 = 0.5 ✓.</li>
  <li>(c) Chọn 3 trong 8 vị trí cho bit 1: C(8, 3) = 8! / (3! · 5!) = 8 · 7 · 6 / 6 = <strong>56</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> có 650 000 mã, trong đó 72% (0.72) có ba chữ số khác nhau; BANANA có 60 cách xếp phân biệt, một nửa bắt đầu bằng A; có 56 chuỗi 8 bit có đúng ba bit 1.</p>
<pre><code class="language-python">from itertools import product, permutations
from math import comb
from string import ascii_uppercase

<span class="tok-comment"># (a) Mã gồm 2 chữ cái HOA khác nhau rồi 3 chữ số (chữ số được lặp)</span>
chu = sum(1 for _ in permutations(ascii_uppercase, 2))
print('số cách chọn 2 chữ cái khác nhau, có thứ tự:', chu, '= 26 × 25')
print('số mã =', chu * 10 ** 3)
khac = sum(1 for d in product(range(10), repeat=3) if len(set(d)) == 3)
print('số bộ 3 chữ số đôi một khác nhau:', khac, '= 10 × 9 × 8')
print('P(3 chữ số đôi một khác nhau) =', round(khac / 10 ** 3, 4))

<span class="tok-comment"># (b) Các cách xếp phân biệt của chữ BANANA (B×1, A×3, N×2)</span>
tat_ca = list(permutations('BANANA'))
phan_biet = set(tat_ca)
print('xếp 6 chữ như thể khác nhau:', len(tat_ca), '= 6!')
print('xếp phân biệt:', len(phan_biet), '= 6! / (1! 3! 2!) = 720 / 12')
dau_A = sum(1 for w in phan_biet if w[0] == 'A')
print('số cách bắt đầu bằng A:', dau_A, '| P =', round(dau_A / len(phan_biet), 4))

<span class="tok-comment"># (c) Chuỗi 8 bit có đúng 3 bit 1</span>
dem = sum(1 for w in product('01', repeat=8) if w.count('1') == 3)
print('chuỗi 8 bit có đúng 3 bit 1:', dem, '| C(8, 3) =', comb(8, 3))</code></pre>
<div class="out">số cách chọn 2 chữ cái khác nhau, có thứ tự: 650 = 26 × 25
số mã = 650000
số bộ 3 chữ số đôi một khác nhau: 720 = 10 × 9 × 8
P(3 chữ số đôi một khác nhau) = 0.72
xếp 6 chữ như thể khác nhau: 720 = 6!
xếp phân biệt: 60 = 6! / (1! 3! 2!) = 720 / 12
số cách bắt đầu bằng A: 30 | P = 0.5
chuỗi 8 bit có đúng 3 bit 1: 56 | C(8, 3) = 56</div>
<p>Dòng "xếp 6 chữ như thể khác nhau: 720" cho thấy tận mắt vì sao phải chia: 720 cách "ảo" co lại còn 60 cách thật.</p>

<h4>Ví dụ 4 — Tổ hợp, "ít nhất một" và chỉnh hợp (mức đề FE)</h4>
<p><strong>Đề.</strong> <em>A team has 6 Node.js developers and 4 Java developers. A group of 4 is selected at random to give a demo. Find (a) the probability that exactly 2 are Java developers, (b) the probability that at least one is a Java developer, (c) the number of ways to choose the 4 and also decide who speaks first, second, third and fourth.</em></p>
<p><strong>Nhận diện:</strong> "a group of 4 … at random" → <em>nhóm không thứ tự, không hoàn lại, đồng khả năng</em> → P = |A| / |S| với tổ hợp; "exactly 2" → nhân hai tổ hợp; "at least one" → phần bù; (c) "speaks first, second…" → có thứ tự → chỉnh hợp.</p>
<ol>
  <li>|S| = C(10, 4) = 10! / (4! · 6!) = 210.</li>
  <li>(a) Chọn 2 trong 4 Java: C(4, 2) = 6; chọn 2 trong 6 Node: C(6, 2) = 15; nhân: 6 · 15 = 90. P = 90 / 210 = 3/7 ≈ <strong>0.4286</strong>.</li>
  <li>(b) "Không có Java nào" = chọn cả 4 người từ 6 Node: C(6, 4) = 15. "Ít nhất một Java" = 210 − 15 = 195. P = 195 / 210 ≈ <strong>0.9286</strong>.</li>
  <li>(c) Có thứ tự: P(10, 4) = 10 · 9 · 8 · 7 = <strong>5040</strong> cách (bằng C(10, 4) · 4! = 210 · 24).</li>
</ol>
<p><strong>Kết luận:</strong> đúng 2 Java có xác suất 0.4286; ít nhất 1 Java có xác suất 0.9286 (rất cao vì chỉ cần "có mặt"); nếu còn phải ấn định thứ tự phát biểu thì có 5040 cách.</p>
<pre><code class="language-python">from itertools import combinations, permutations
from math import comb, perm

<span class="tok-comment"># 10 người: 6 người Node (N1..N6) và 4 người Java (J1..J4); chọn 4 người đi demo</span>
nguoi = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'J1', 'J2', 'J3', 'J4']
print('|S| = C(10, 4) =', comb(10, 4))
dung2 = comb(4, 2) * comb(6, 2)
print('đúng 2 người Java: C(4,2) × C(6,2) =', comb(4, 2), '×', comb(6, 2), '=', dung2)
khong = comb(6, 4)
print('không có người Java nào: C(6, 4) =', khong)
it_nhat1 = comb(10, 4) - khong
print('ít nhất 1 người Java = 210 - 15 =', it_nhat1)
print('P(đúng 2 Java) =', round(dung2 / comb(10, 4), 4))
print('P(ít nhất 1 Java) =', round(it_nhat1 / comb(10, 4), 4))

<span class="tok-comment"># Kiểm bằng cách liệt kê tất cả</span>
ds = list(combinations(nguoi, 4))
print('liệt kê:', len(ds), '| đúng 2 Java:', sum(1 for t in ds if sum(x[0] == 'J' for x in t) == 2),
      '| ít nhất 1 Java:', sum(1 for t in ds if any(x[0] == 'J' for x in t)))

<span class="tok-comment"># Nếu 4 người đó còn phải nói theo thứ tự thì sao?</span>
print('xếp thứ tự nói: P(10, 4) =', perm(10, 4))
hd = list(permutations(nguoi, 4))
print('đúng 2 Java và có thứ tự nói:', sum(1 for t in hd if sum(x[0] == 'J' for x in t) == 2), '= 90 × 4!')</code></pre>
<div class="out">|S| = C(10, 4) = 210
đúng 2 người Java: C(4,2) × C(6,2) = 6 × 15 = 90
không có người Java nào: C(6, 4) = 15
ít nhất 1 người Java = 210 - 15 = 195
P(đúng 2 Java) = 0.4286
P(ít nhất 1 Java) = 0.9286
liệt kê: 210 | đúng 2 Java: 90 | ít nhất 1 Java: 195
xếp thứ tự nói: P(10, 4) = 5040
đúng 2 Java và có thứ tự nói: 2160 = 90 × 4!</div>
<p><strong>Nếu… thì sao?</strong> Dòng cuối cho thấy: cùng nhóm "đúng 2 Java" mà thêm điều kiện thứ tự nói thì số cách tăng 90 → 2160 = 90 · 4!. Thay đổi một chữ trong đề ("group" → "ranked list") là đổi cả công thức.</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình dưới đây gom cả bài vào một nơi: (1) đếm 36 cặp của hai xúc xắc để thấy 11 tổng <em>không</em> đồng khả năng, rồi mô phỏng 100 000 lần tung; (2) kiểm De Morgan và công thức |A ∪ B| trên <strong>mọi</strong> cặp biến cố của một S nhỏ (vét cạn: 256 cặp); (3) bao hàm – loại trừ cho 3 tập; (4) n! tăng nhanh cỡ nào; (5) không gian mật khẩu; (6) bài toán sinh nhật (mục ★). Lưu thành tệp <code>tong_hop.py</code> rồi chạy <code>python3 tong_hop.py</code> (Mac) hoặc <code>py tong_hop.py</code> (Windows); số ngẫu nhiên đã cố định bằng <code>random.seed(291)</code> nên kết quả của bạn sẽ giống y hệt.</p>
<pre><code class="language-python">import random
from collections import Counter
from itertools import product, combinations
from math import factorial, comb

<span class="tok-comment"># (1) Hai xúc xắc: 36 cặp có thứ tự đồng khả năng, còn 11 tổng thì KHÔNG</span>
cap = list(product(range(1, 7), repeat=2))
dem = Counter(a + b for a, b in cap)
print('|S| =', len(cap))
print('tổng: số cặp')
for t in range(2, 13):
    print(' ', t, ':', dem[t], '#' * dem[t])
print('P(tổng = 7) đếm = 6/36 =', round(6 / 36, 4), '| nếu tưởng 11 tổng đồng khả năng: 1/11 =', round(1 / 11, 4))
random.seed(291)
N = 100000
dem7 = sum(1 for _ in range(N) if random.randint(1, 6) + random.randint(1, 6) == 7)
dem2 = sum(1 for _ in range(N) if random.randint(1, 6) + random.randint(1, 6) == 2)
print('mô phỏng', N, 'lần: tần suất tổng 7 =', round(dem7 / N, 4), ', tổng 2 =', round(dem2 / N, 4), '(lý thuyết 0.1667 và 0.0278)')

<span class="tok-comment"># (2) Kiểm De Morgan trên MỌI cặp biến cố của S = {0, 1, 2, 3}</span>
S = frozenset(range(4))
tap_con = [frozenset(c) for k in range(5) for c in combinations(range(4), k)]
ok = 0
for A, B in product(tap_con, repeat=2):
    d1 = (S - (A | B)) == (S - A) &amp; (S - B)
    d2 = (S - (A &amp; B)) == (S - A) | (S - B)
    d3 = len(A | B) == len(A) + len(B) - len(A &amp; B)
    ok += d1 and d2 and d3
print('số tập con:', len(tap_con), '| số cặp (A, B):', len(tap_con) ** 2, '| thoả cả 3 đẳng thức:', ok)

<span class="tok-comment"># (3) Bao hàm - loại trừ cho 3 tập</span>
X, Y, Z = set(range(0, 20, 2)), set(range(0, 20, 3)), set(range(0, 20, 5))
ve_trai = len(X | Y | Z)
ve_phai = len(X) + len(Y) + len(Z) - len(X &amp; Y) - len(X &amp; Z) - len(Y &amp; Z) + len(X &amp; Y &amp; Z)
print('|X ∪ Y ∪ Z| =', ve_trai, '| công thức bao hàm - loại trừ =', ve_phai)

<span class="tok-comment"># (4) n! tăng nhanh cỡ nào (giả định máy thử 1 tỉ cách xếp mỗi giây)</span>
for n in (5, 10, 15, 20):
    giay = factorial(n) / 1e9
    print('n =', n, ': n! =', factorial(n), '| thời gian ≈', format(giay, '.3g'), 'giây =', format(giay / (365 * 24 * 3600), '.3g'), 'năm')

<span class="tok-comment"># (5) Không gian mật khẩu 8 ký tự (giả định thử 1 triệu mật khẩu mỗi giây)</span>
for ten, k in (('26 chữ thường', 26), ('62 chữ + số', 62)):
    tong = k ** 8
    giay = tong / 1e6
    print(ten, ': k^8 =', tong, '| ≈', round(giay / 86400, 2), 'ngày =', round(giay / (365 * 86400), 2), 'năm')

<span class="tok-comment"># (6) Bài toán sinh nhật: 23 người</span>
p_khac = 1.0
for i in range(23):
    p_khac *= (365 - i) / 365
print('P(có ít nhất 2 người trùng sinh nhật, 23 người) =', round(1 - p_khac, 4))</code></pre>
<div class="out">|S| = 36
tổng: số cặp
  2 : 1 #
  3 : 2 ##
  4 : 3 ###
  5 : 4 ####
  6 : 5 #####
  7 : 6 ######
  8 : 5 #####
  9 : 4 ####
  10 : 3 ###
  11 : 2 ##
  12 : 1 #
P(tổng = 7) đếm = 6/36 = 0.1667 | nếu tưởng 11 tổng đồng khả năng: 1/11 = 0.0909
mô phỏng 100000 lần: tần suất tổng 7 = 0.1671 , tổng 2 = 0.0271 (lý thuyết 0.1667 và 0.0278)
số tập con: 16 | số cặp (A, B): 256 | thoả cả 3 đẳng thức: 256
|X ∪ Y ∪ Z| = 14 | công thức bao hàm - loại trừ = 14
n = 5 : n! = 120 | thời gian ≈ 1.2e-07 giây = 3.81e-15 năm
n = 10 : n! = 3628800 | thời gian ≈ 0.00363 giây = 1.15e-10 năm
n = 15 : n! = 1307674368000 | thời gian ≈ 1.31e+03 giây = 4.15e-05 năm
n = 20 : n! = 2432902008176640000 | thời gian ≈ 2.43e+09 giây = 77.1 năm
26 chữ thường : k^8 = 208827064576 | ≈ 2.42 ngày = 0.01 năm
62 chữ + số : k^8 = 218340105584896 | ≈ 2527.08 ngày = 6.92 năm
P(có ít nhất 2 người trùng sinh nhật, 23 người) = 0.5073</div>
<ul>
  <li><strong>Hai xúc xắc:</strong> tổng 7 có 6 cặp trên 36 nên xác suất là 0.1667, chứ không phải 1/11 ≈ 0.0909 như khi tưởng 11 tổng đồng khả năng. Mô phỏng 100 000 lần cho 0.1671, rất gần 0.1667 (đây là luật số lớn sẽ gặp ở bài 2.4).</li>
  <li><strong>Vét cạn:</strong> cả 256 cặp (A, B) đều thoả De Morgan và công thức |A ∪ B| — không ngoại lệ, vì đây là đẳng thức đúng cho mọi tập.</li>
  <li><strong>n! tăng nhanh:</strong> 15! mất cỡ 1300 giây với tốc độ giả định 10<sup>9</sup> cách mỗi giây, còn 20! cỡ 77 năm. (Ghi chú: giá trị nhỏ in dạng khoa học, ví dụ 1.2e-07 = 0.00000012.)</li>
  <li><strong>Mật khẩu:</strong> với tốc độ thử giả định 10<sup>6</sup> mật khẩu mỗi giây, 26<sup>8</sup> cỡ 2.42 ngày, còn 62<sup>8</sup> cỡ 6.92 năm. (Đây chỉ là bài tập về độ lớn; hệ thống thật còn giới hạn số lần thử và băm mật khẩu.)</li>
  <li><strong>Sinh nhật:</strong> chỉ 23 người đã có xác suất khoảng 0.5073 để ít nhất hai người trùng sinh nhật — trực giác thường đoán sai.</li>
</ul>
<div class="callout ok"><strong>Phần nền này đã có ở những nơi khác:</strong> muốn đào sâu phép đếm rời rạc (tổ hợp, nguyên lý bao hàm – loại trừ) học môn <a href="/academy/courses/discrete-mathematics">MAD101 Discrete Mathematics</a>; muốn hiểu vì sao <code>itertools</code> trả về iterator tiết kiệm bộ nhớ, xem Python bài <a href="/courses/python/learn?lessonSlug=py-3-4-iterator-generator">3.4 — Iterator và generator</a>; muốn nhìn "biến cố, xác suất có điều kiện, độc lập" dưới góc toán cho ML, xem <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien">Toán cho ML, bài 8.2</a>.</div>

<h3>🎯 Đề thi hay hỏi</h3>
<h4>(a) Các dạng câu của phần này trong PT / FE</h4>
<ul>
  <li><strong>Mô tả biến cố bằng liệt kê:</strong> cho thí nghiệm (tung đồng xu 3 lần; tung cho tới lần sấp đầu tiên) và hai biến cố, yêu cầu mô tả A ∪ B, A ∩ B, A&#39;. Phương án nhiễu thường là tập hợp thiếu / thừa phần tử hoặc tập của phép toán khác.</li>
  <li><strong>Phép toán tập hợp nhiều tầng:</strong> cho S gồm vài phần tử (tên nguyên tố, số, từ) và các biến cố A, B, C, tính biểu thức như (A ∩ B&#39;) ∪ C&#39;. Bẫy là quên bù đúng lớp.</li>
  <li><strong>Đếm tổng số kết cục:</strong> "how many total outcomes are possible" (ví dụ chọn 2 người, mỗi người có/không có một thứ gì đó → 2 · 2 = 4); và câu khái niệm "sample space is defined as" (đáp án: <em>tập mọi kết cục có thể có</em>, không phải "một thí nghiệm lặp được" hay "một nhóm kết cục").</li>
  <li><strong>Đếm hợp (bao hàm – loại trừ):</strong> "how many passed at least one of the two subjects" cho số người đậu từng môn và đậu cả hai.</li>
  <li><strong>Xác suất cổ điển bằng đếm:</strong> "at least one head in three tosses", "a number greater than 4 on the green die" (hai xúc xắc xanh/đỏ), và các câu "chọn ngẫu nhiên không hoàn lại" mà thực chất là C(n, r) (nền cho phân phối siêu bội ở Chương 3).</li>
</ul>

<h4>(b) Sáu câu trắc nghiệm kiểu đề thật (đáp số kiểm bằng Python ở cuối)</h4>
<p><strong>Câu 1.</strong> A coin is tossed until the first Head appears. Let A = "at most 2 Tails occurred". Describe A. (H = Head, T = Tail)<br>A. {H, TH, TTH, TTTH} &nbsp; B. {TTH} &nbsp; C. {H, TH, TTH} &nbsp; D. {T, TT, TTT}</p>
<p><strong>Đáp án: C.</strong> Mỗi kết cục có dạng "k chữ T rồi H"; A gồm k = 0, 1, 2: H, TH, TTH. <em>Vì sao A sai:</em> thêm TTTH tức là cho phép 3 chữ T (nhầm "at most 2" thành "at most 3"). <em>B:</em> chỉ giữ "đúng 2 T" thay vì "nhiều nhất 2". <em>D:</em> dãy toàn T không bao giờ kết thúc bằng H nên không phải kết cục của thí nghiệm này.</p>
<p><strong>Câu 2.</strong> S = {1, 2, …, 10}, A = {odd numbers}, B = {prime numbers}. Find (A ∪ B)&#39;.<br>A. {1, 2, 4, 6, 8, 9, 10} &nbsp; B. {4, 6, 8, 10} &nbsp; C. {2, 4, 6, 8, 10} &nbsp; D. {1, 2, 3, 5, 7, 9}</p>
<p><strong>Đáp án: B.</strong> A ∪ B = {1, 2, 3, 5, 7, 9}, bù lại: {4, 6, 8, 10}. <em>Vì sao A sai:</em> đây là A&#39; ∪ B&#39; — áp dụng sai De Morgan (quên đổi ∪ thành ∩). <em>C:</em> chỉ là A&#39;; quên rằng số 2 là số nguyên tố nên thuộc B. <em>D:</em> chính là A ∪ B, quên lấy phần bù.</p>
<p><strong>Câu 3.</strong> Of 40 students, 25 know Node.js, 18 know Java and 8 know both. How many know at least one of the two?<br>A. 43 &nbsp; B. 17 &nbsp; C. 5 &nbsp; D. 35</p>
<p><strong>Đáp án: D.</strong> 25 + 18 − 8 = 35. <em>Vì sao A sai:</em> cộng thẳng 25 + 18 và quên trừ phần chung (đếm 8 người hai lần; kết quả 43 còn vượt quá cả lớp 40 — dấu hiệu tự kiểm). <em>B:</em> 25 − 8 = 17 là "chỉ Node". <em>C:</em> 40 − 35 = 5 là "không biết cái nào" (phần bù).</p>
<p><strong>Câu 4.</strong> Seven teams reach the final. In how many ways can first, second and third prize be awarded (no ties)?<br>A. 35 &nbsp; B. 343 &nbsp; C. 210 &nbsp; D. 5040</p>
<p><strong>Đáp án: C.</strong> Có thứ tự, không hoàn lại: P(7, 3) = 7 · 6 · 5 = 210. <em>Vì sao A sai:</em> C(7, 3) = 35 bỏ quên thứ tự nhất/nhì/ba. <em>B:</em> 7<sup>3</sup> cho phép một đội nhận hai giải. <em>D:</em> 7! xếp hạng toàn bộ 7 đội chứ không chỉ 3 giải.</p>
<p><strong>Câu 5.</strong> How many distinct arrangements of the letters of the word LETTERS are there?<br>A. 1260 &nbsp; B. 5040 &nbsp; C. 2520 &nbsp; D. 630</p>
<p><strong>Đáp án: A.</strong> 7 chữ, E × 2 và T × 2: 7! / (2! · 2!) = 5040 / 4 = 1260. <em>Vì sao B sai:</em> 7! coi mọi chữ khác nhau. <em>C:</em> chỉ chia cho 2! một lần (quên chữ lặp thứ hai). <em>D:</em> chia thừa thêm một 2!.</p>
<p><strong>Câu 6.</strong> Among 12 services, 4 are flaky. A QA engineer picks 3 services at random without replacement. What is the probability that at least one picked service is flaky?<br>A. 0.2545 &nbsp; B. 0.5091 &nbsp; C. 0.7037 &nbsp; D. 0.7455</p>
<p><strong>Đáp án: D.</strong> |S| = C(12, 3) = 220; "không flaky nào" = C(8, 3) = 56; P = 1 − 56/220 = 164/220 ≈ 0.7455. <em>Vì sao A sai:</em> 56/220 là xác suất của phần bù "không flaky nào". <em>B:</em> C(4, 1) · C(8, 2) / 220 là "<em>đúng</em> một flaky". <em>C:</em> 1 − (8/12)<sup>3</sup> là công thức của lấy <em>có hoàn lại</em>; đề nói "without replacement" nên sai.</p>
<pre><code class="language-python">from math import comb, perm, factorial

<span class="tok-comment"># Câu 1: tung đồng xu đến khi ra H lần đầu; A = "có nhiều nhất 2 mặt sấp T"</span>
<span class="tok-comment"># Kết cục: H, TH, TTH, TTTH, ... ; số T = số chữ T đứng trước chữ H</span>
kc = ['T' * k + 'H' for k in range(6)]
A = [s for s in kc if s.count('T') &lt;= 2]
print('Câu 1: A =', A)

<span class="tok-comment"># Câu 2: S = {1..10}, A = số lẻ, B = số nguyên tố</span>
S = set(range(1, 11))
A2 = {1, 3, 5, 7, 9}
B2 = {2, 3, 5, 7}
print("Câu 2: (A ∪ B)' =", sorted(S - (A2 | B2)))
print("        A' =", sorted(S - A2), '| A ∪ B =', sorted(A2 | B2), "| A' ∪ B' =", sorted((S - A2) | (S - B2)))

<span class="tok-comment"># Câu 3: 40 sinh viên, 25 biết Node, 18 biết Java, 8 biết cả hai</span>
print('Câu 3: ít nhất một =', 25 + 18 - 8, '| không biết gì =', 40 - (25 + 18 - 8), '| chỉ Node =', 25 - 8, '| cộng thẳng =', 25 + 18)

<span class="tok-comment"># Câu 4: 7 đội, giải nhất/nhì/ba</span>
print('Câu 4: P(7, 3) =', perm(7, 3), '| C(7, 3) =', comb(7, 3), '| 7^3 =', 7 ** 3, '| 7! =', factorial(7))

<span class="tok-comment"># Câu 5: các cách xếp chữ LETTERS (L1 E2 T2 R1 S1)</span>
print('Câu 5: 7!/(2! 2!) =', factorial(7) // (factorial(2) * factorial(2)), '| 7! =', factorial(7), '| 7!/2! =', factorial(7) // 2, '| 7!/(2! 2! 2!) =', factorial(7) // 8)

<span class="tok-comment"># Câu 6: 12 dịch vụ, 4 chập chờn, chọn 3 không hoàn lại</span>
tong = comb(12, 3)
print('Câu 6: |S| =', tong, '| không chập chờn =', comb(8, 3))
print('        ít nhất 1 chập chờn =', round(1 - comb(8, 3) / tong, 4))
print('        không chập chờn =', round(comb(8, 3) / tong, 4))
print('        có hoàn lại =', round(1 - (8 / 12) ** 3, 4))
print('        đúng 1 chập chờn =', round(comb(4, 1) * comb(8, 2) / tong, 4))</code></pre>
<div class="out">Câu 1: A = ['H', 'TH', 'TTH']
Câu 2: (A ∪ B)' = [4, 6, 8, 10]
        A' = [2, 4, 6, 8, 10] | A ∪ B = [1, 2, 3, 5, 7, 9] | A' ∪ B' = [1, 2, 4, 6, 8, 9, 10]
Câu 3: ít nhất một = 35 | không biết gì = 5 | chỉ Node = 17 | cộng thẳng = 43
Câu 4: P(7, 3) = 210 | C(7, 3) = 35 | 7^3 = 343 | 7! = 5040
Câu 5: 7!/(2! 2!) = 1260 | 7! = 5040 | 7!/2! = 2520 | 7!/(2! 2! 2!) = 630
Câu 6: |S| = 220 | không chập chờn = 56
        ít nhất 1 chập chờn = 0.7455
        không chập chờn = 0.2545
        có hoàn lại = 0.7037
        đúng 1 chập chờn = 0.5091</div>

<h4>(c) Mẹo làm nhanh và cách tự kiểm đáp số</h4>
<ul>
  <li><strong>Luôn tính |S| trước</strong> rồi mới tính |A|; nếu |A| &gt; |S| thì sai chắc chắn.</li>
  <li><strong>Thứ tự các độ lớn:</strong> C(n, r) ≤ P(n, r) ≤ n<sup>r</sup>. Câu 4: 35 ≤ 210 ≤ 343 — đáp án đúng nằm giữa, các nhiễu nằm ở hai đầu hoặc ngoài khoảng.</li>
  <li><strong>"At least" → nghĩ ngay phần bù;</strong> xác suất phải nằm trong [0, 1] (câu 6: 3 · 4/12 = 1 là dấu hiệu của một công thức sai).</li>
  <li><strong>Tự kiểm phép đếm bằng ca nhỏ:</strong> thử với n nhỏ (3 hoặc 4 vật) rồi liệt kê tay để xem công thức có khớp không.</li>
  <li><strong>Áp De Morgan phải làm đủ hai việc:</strong> đổi ∪ ↔ ∩ <em>và</em> đặt dấu phẩy lên từng biến cố; thiếu một trong hai là sai (câu 2).</li>
</ul>
<h4>(d) Bẫy hay sai</h4>
<ul>
  <li>Nhầm "nhóm" với "xếp thứ tự" (C ↔ P).</li>
  <li>Quên chia cho n<sub>i</sub>! khi có chữ / vật giống nhau.</li>
  <li>Cộng thẳng khi hai tập giao nhau (quên trừ phần chung).</li>
  <li>Dùng công thức "có hoàn lại" cho đề "without replacement" hoặc ngược lại.</li>
  <li>Dùng |A| / |S| khi S chưa đồng khả năng.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Kiểm thử tổ hợp cấu hình.</strong> Một tính năng có 10 cờ bật/tắt (feature flag) cho 2<sup>10</sup> = 1024 cấu hình; thêm 10 cờ nữa thành 2<sup>20</sup> = 1 048 576 — không thể kiểm hết. Đây chính là quy tắc nhân. Đội QA lập danh sách bằng <code>itertools.product</code> rồi chọn tập con đại diện (kỹ thuật "pairwise testing" — chỉ đảm bảo mọi <em>cặp</em> giá trị đều được thử).</li>
  <li><strong>Ước lượng dung lượng không gian ID.</strong> Mã rút gọn URL dùng 7 ký tự từ bộ 62 ký tự (chữ hoa, thường, số) cho 62<sup>7</sup> mã khác nhau — một phép nhân đủ để biết còn dùng được bao lâu trước khi cạn. (Số thật của <code>cuongthai.com</code> nếu làm tính năng này là <strong>số giả định</strong> của bạn tự đặt.)</li>
  <li><strong>SQL cũng là tập hợp.</strong> <code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code> trong PostgreSQL chính là ∪, ∩ và "trừ"; <code>CROSS JOIN</code> là phép nhân đếm. Trong Python dùng <code>set</code> với toán tử <code>|</code>, <code>&amp;</code>, <code>-</code>. Công cụ thật: Python <code>itertools</code>, Excel hàm <code>COMBIN</code>/<code>PERMUT</code>, SQL.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Mật khẩu 8 ký tự có bao nhiêu khả năng, và làm sao khó đoán hơn?"</strong> — Trả lời: k<sup>8</sup> với k là kích thước bộ ký tự (26 chữ thường → 26<sup>8</sup>); mỗi ký tự thêm là nhân thêm k, mở rộng bộ ký tự cũng nhân lên; nhưng thực tế còn cần giới hạn số lần thử và lưu băm mật khẩu.</li>
  <li><strong>"Có bao nhiêu cách chọn 3 người từ 10 người, và nếu 3 người đó giữ 3 vai khác nhau?"</strong> — Trả lời: C(10, 3) = 120 và P(10, 3) = 720; khác nhau đúng 3! = 6 lần vì thứ tự quan trọng ở câu sau.</li>
  <li><strong>"Hai khoản kiểm tra A và B: không (A hoặc B) bằng gì?"</strong> — Trả lời: De Morgan: không A <em>và</em> không B; giống <code>!(a || b) === (!a &amp;&amp; !b)</code>. (Bài LeetCode về hoán vị, tập con, tổ hợp là cùng họ với bài này.)</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<ul>
  <li><strong>Tổ hợp có lặp (không thứ tự, có hoàn lại):</strong> C(n + r − 1, r) — ví dụ chọn 3 vị trí từ 5 loại nước, được chọn lặp loại, cho C(7, 3) = 35 (<code>combinations_with_replacement</code> ở khối Python 03 cho đúng 35). Không nằm trong giáo trình, rất hiếm gặp trong đề.</li>
  <li><strong>Bao hàm – loại trừ cho 3 tập:</strong> |A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C| (khối Python 06 kiểm: 14 = 14).</li>
  <li><strong>Bài toán sinh nhật:</strong> với 23 người, xác suất ít nhất hai người trùng sinh nhật vượt 0.5 (0.5073). Cùng ý tưởng này giải thích vì sao <em>va chạm băm</em> (hash collision) xảy ra sớm hơn ta nghĩ.</li>
  <li><strong>Không gian mẫu liên tục:</strong> biến cố là một <em>khoảng</em>, và xác suất là <em>diện tích</em> dưới đường cong (Chương 4); chuyện "mọi tập con có phải biến cố không" thuộc lý thuyết độ đo, vượt khỏi môn này.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li><strong>Bài 1.</strong> Tung xúc xắc xanh và xúc xắc đỏ. A = "tổng bằng 8", B = "hai mặt giống nhau". Tính tay |S|, |A|, |B|, |A ∩ B|, |A ∪ B|, số phần tử của (A ∪ B)&#39; và P(A ∪ B) (làm tròn 4 chữ số).</li>
  <li><strong>Bài 2.</strong> Mã PIN 6 chữ số: có bao nhiêu mã nếu cho lặp? bao nhiêu mã nếu 6 chữ số đôi một khác nhau? Tỉ lệ giữa hai số đó?</li>
  <li><strong>Bài 3.</strong> Chọn 3 trong 9 người vào nhóm SWP391: bao nhiêu cách nếu chỉ là nhóm? bao nhiêu cách nếu 3 người giữ ba vai khác nhau? Tỉ số hai kết quả là bao nhiêu và vì sao?</li>
  <li><strong>Bài 4.</strong> Chạy test 3 lần, mỗi lần pass hoặc fail. Lập S; tính P(ít nhất một lần fail) bằng phần bù.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tự tính tay trên giấy trước, rồi chạy chương trình dưới đây và khớp: Bài 1 → 36, 5, 6, 1, 10, 26, 0.2778; Bài 2 → 1 000 000, 151 200, 0.1512; Bài 3 → 84, 504, gấp 6 lần (3! = 6); Bài 4 → |S| = 8, ít nhất một fail: 7 kết cục, P = 0.875.</p></div>
<pre><code class="language-python">from itertools import product
from math import perm, comb

<span class="tok-comment"># Bài 1: xúc xắc xanh và đỏ</span>
S = list(product(range(1, 7), repeat=2))
A = [c for c in S if c[0] + c[1] == 8]
B = [c for c in S if c[0] == c[1]]
AB = [c for c in S if c in A and c in B]
AuB = [c for c in S if c in A or c in B]
print('Bài 1: |S| =', len(S), '| |A| =', len(A), '| |B| =', len(B), '| |A ∩ B| =', len(AB), '| |A ∪ B| =', len(AuB))
print("        |(A ∪ B)'| =", len(S) - len(AuB), '| P(A ∪ B) =', round(len(AuB) / len(S), 4))

<span class="tok-comment"># Bài 2: mã PIN 6 chữ số</span>
print('Bài 2: có lặp =', 10 ** 6, '| đôi một khác nhau =', perm(10, 6), '| tỉ lệ =', round(perm(10, 6) / 10 ** 6, 4))

<span class="tok-comment"># Bài 3: 9 người, nhóm 3 người</span>
print('Bài 3: nhóm 3 người =', comb(9, 3), '| xếp 3 vai khác nhau =', perm(9, 3), '| tỉ số =', perm(9, 3) // comb(9, 3))

<span class="tok-comment"># Bài 4: 3 lần chạy test, mỗi lần pass hoặc fail</span>
kc = list(product('PF', repeat=3))
it_nhat_1_fail = [k for k in kc if 'F' in k]
print('Bài 4: |S| =', len(kc), '| ít nhất 1 lần fail =', len(it_nhat_1_fail), '| P =', round(len(it_nhat_1_fail) / len(kc), 4))</code></pre>
<div class="out">Bài 1: |S| = 36 | |A| = 5 | |B| = 6 | |A ∩ B| = 1 | |A ∪ B| = 10
        |(A ∪ B)'| = 26 | P(A ∪ B) = 0.2778
Bài 2: có lặp = 1000000 | đôi một khác nhau = 151200 | tỉ lệ = 0.1512
Bài 3: nhóm 3 người = 84 | xếp 3 vai khác nhau = 504 | tỉ số = 6
Bài 4: |S| = 8 | ít nhất 1 lần fail = 7 | P = 0.875</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Random experiment (thí nghiệm ngẫu nhiên)</span><span class="v">Thí nghiệm có thể cho kết quả khác nhau dù lặp lại theo đúng cách cũ.</span></div>
  <div class="kv"><span class="k">Sample space S (không gian mẫu)</span><span class="v">Tập hợp mọi kết cục có thể có của thí nghiệm; rời rạc nếu đếm được, liên tục nếu chứa khoảng số thực.</span></div>
  <div class="kv"><span class="k">Event (biến cố)</span><span class="v">Một tập con của không gian mẫu; "xảy ra" khi kết cục thuộc tập đó.</span></div>
  <div class="kv"><span class="k">Union / Intersection / Complement (hợp / giao / phần bù)</span><span class="v">A ∪ B = A hoặc B; A ∩ B = cả A lẫn B; A&#39; = không A.</span></div>
  <div class="kv"><span class="k">Mutually exclusive (xung khắc)</span><span class="v">A ∩ B = ∅: hai biến cố không thể cùng xảy ra; khác với "độc lập".</span></div>
  <div class="kv"><span class="k">De Morgan&#39;s laws (luật De Morgan)</span><span class="v">(A ∪ B)&#39; = A&#39; ∩ B&#39; và (A ∩ B)&#39; = A&#39; ∪ B&#39;.</span></div>
  <div class="kv"><span class="k">Permutation / Combination (hoán vị, chỉnh hợp / tổ hợp)</span><span class="v">Có thứ tự: n! hoặc P(n, r); không thứ tự: C(n, r).</span></div>
  <div class="kv"><span class="k">With / without replacement (có / không hoàn lại)</span><span class="v">Lấy ra rồi trả lại (có thể gặp lại) hay không trả lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không gian mẫu S là tập mọi kết cục; <strong>đếm được</strong> thì rời rạc, <strong>đo được</strong> thì liên tục; biến cố là tập con của S.</li>
  <li>Hợp = "hoặc", giao = "và", bù = "không"; xung khắc nghĩa là giao rỗng; De Morgan: (A ∪ B)&#39; = A&#39; ∩ B&#39; và (A ∩ B)&#39; = A&#39; ∪ B&#39; (giống <code>!(a || b)</code> = <code>!a &amp;&amp; !b</code>).</li>
  <li>|A ∪ B| = |A| + |B| − |A ∩ B|: cộng rồi trừ phần chung đã đếm hai lần.</li>
  <li>Quy tắc nhân n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub> cho các bước nối tiếp; "VÀ" nhân, "HOẶC" cộng.</li>
  <li>Hoán vị n!; chỉnh hợp P(n, r) = n! / (n − r)!; hoán vị lặp n! / (n<sub>1</sub>! … n<sub>r</sub>!); tổ hợp C(n, r) = n! / (r! (n − r)!) = P(n, r) / r!.</li>
  <li>Khi các kết cục đồng khả năng thì P(A) = |A| / |S| (bài 2.4); "ít nhất một" thì lấy tổng trừ "không cái nào".</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python — mô-đun itertools</span><span class="lc-sub">Gốc của product, permutations, combinations, combinations_with_replacement dùng để kiểm mọi phép đếm trong bài.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Problem_of_points" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Problem of points</span><span class="lc-sub">Bài toán chia tiền cược trong thư Pascal–Fermat năm 1654 — nơi phép đếm các diễn biến có thể xảy ra mở đầu lý thuyết xác suất.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e</span><span class="lc-sub">Giáo trình miễn phí có chương xác suất với thêm nhiều bài tập về không gian mẫu và biến cố.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">MAD101 — Discrete Mathematics</span><span class="lc-sub">Muốn học sâu phép đếm, tập hợp và tổ hợp ở mức môn học rời rạc.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — Luyện đề PT &amp; FE bấm giờ</span><span class="lc-sub">Làm đề Progress Test và Final Exam thật có các câu về không gian mẫu, biến cố và đếm.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.4 — Tiên đề, quy tắc cộng và biến cố bù</span><span class="lc-sub">Dùng |A| / |S| và các tập vừa học để tính xác suất chính thức.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Interpretations of probability, axioms, the addition rule and complements|||2.4 — Diễn giải xác suất, tiên đề, quy tắc cộng và biến cố bù",
      slug: "mas291-d2-4-quy-tac-cong-bu",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Ba cách hiểu xác suất, ba tiên đề, biến cố bù và mẹo \"ít nhất một\", quy tắc cộng hai và ba biến cố, đọc bảng hai chiều, kèm mô phỏng luật số lớn.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.4 · Montgomery Section 2.2 (interpretations and axioms of probability) + Section 2.3 (addition rules) — FLM Chapter 2 (sessions 3–8)</span>
<h2>Probability is a way to share 100% of the chance among the outcomes — and three tools (complements, the addition rule, reading tables) solve every "or" and "at least one" question</h2>
<p class="lead">Lesson 2.3 taught you to list and count. This lesson turns counts into <strong>probabilities</strong>: what probability means (classical, frequency, subjective), which 3 axioms it must obey, and what follows from them: <strong>P(A&#39;) = 1 − P(A)</strong>, the <strong>addition rule</strong> for 2 and 3 events, and how to read probabilities from a <strong>two-way table</strong>. When you finish you can solve questions with the keywords "or", "at least one" and "neither … nor" — the kind that appears in almost every Progress Test and Final Exam.</p>

<div class="callout ok"><strong>This lesson maps to:</strong> Montgomery &amp; Runger Section <strong>2.2</strong> (Interpretations and Axioms of Probability) and Section <strong>2.3</strong> (Addition Rules) — FLM Chapter 2 (sessions 3–8), CLO2. Montgomery notation: the complement is written <strong>A&#39;</strong>, mutually exclusive is <strong>A ∩ B = ∅</strong>, probability is <strong>P(A)</strong>. Previous lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">2.3 — Sample spaces, events and counting</a> (you need: sample space S, union, intersection, complement, mutually exclusive, counting). Next lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">2.5 — Conditional probability</a>. Older lesson in this chapter: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-xac-suat-co-ban">2.1 — All the probability rules</a> is a formula summary; this lesson explains <em>why</em> those formulas hold and checks every number with Python.</div>

<h3>0. Read the symbols before the lesson</h3>
<p>If symbols make you nervous, here is every new symbol of this lesson with a spoken reading. Come back to this table any time.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">P(A)</span><span class="v">read "P of A" — the <strong>probability</strong> of event A, a number from 0 to 1.</span></div>
  <div class="kv"><span class="k">0 ≤ P(A) ≤ 1</span><span class="v">read "P(A) is at least 0 and at most 1" — a probability is never negative and never above 1 (100%).</span></div>
  <div class="kv"><span class="k">A ∪ B</span><span class="v">read "A union B" — A <strong>or</strong> B (or both) occurs. Keywords: or, either, at least one.</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">read "A intersection B" — <strong>both A and B</strong> occur. Keywords: and, both.</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">read "A prime" or "the complement of A" — A does <strong>not</strong> occur. Keywords: not, none.</span></div>
  <div class="kv"><span class="k">∅</span><span class="v">read "the empty set" — no elements. A ∩ B = ∅ means A and B are <strong>mutually exclusive</strong>: they cannot occur together.</span></div>
  <div class="kv"><span class="k">|E|</span><span class="v">read "the number of elements of E" — how many outcomes E contains (used in lesson 2.3).</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">read "sigma" — it means <strong>add them all up</strong>: the numbers that follow.</span></div>
  <div class="kv"><span class="k">≈</span><span class="v">read "approximately equal" — used after rounding (usually 4 decimal places, like exam answers).</span></div>
</div>

<h3>1. What does "probability" mean? Three interpretations</h3>
<p>Montgomery defines <strong>probability</strong> as the number used to quantify the likelihood of an outcome of a random experiment (lesson 2.3). But "likelihood" can be understood in at least three ways, and you should know all three because each fits a different situation:</p>
<table>
<thead><tr><th>Interpretation</th><th>Main idea</th><th>Example</th><th>Use when / weakness</th></tr></thead>
<tbody>
<tr><td><strong>Classical</strong> (equally likely outcomes)</td><td>Share 100% equally among all outcomes; P(E) = favourable outcomes / all outcomes</td><td>Fair die: each face 1/6. Draw one card at random.</td><td>Use when you have a reason to believe outcomes are "equal" (exam words: <em>fair</em>, <em>at random</em>, <em>randomly selected</em>). Weakness: fails when outcomes are not equally likely.</td></tr>
<tr><td><strong>Relative frequency</strong></td><td>Repeat the experiment very many times; the fraction of times it happens settles near a number — that is the probability</td><td>Over very many API requests, the fraction of 5xx errors stabilises around one number</td><td>Use when the experiment can be repeated. Basis: the law of large numbers (Section 1.2). Weakness: useless for a one-off event.</td></tr>
<tr><td><strong>Subjective</strong> (degree of belief)</td><td>Probability is one person&#39;s level of belief in a statement, based on the information they have</td><td>"I am 80% sure the team submits the SWP391 project on time"</td><td>Use for events that cannot be repeated. Weakness: different people may give different numbers — but any number must <strong>obey the same 3 axioms</strong> of Section 2.</td></tr>
</tbody>
</table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Classical</span><span class="lz-v">count: |E| / |S| when outcomes are equally likely</span></div>
  <div class="lz-layer"><span class="lz-k">Frequency</span><span class="lz-v">measure: repeat n times, the fraction that occur → probability as n grows</span></div>
  <div class="lz-layer"><span class="lz-k">Subjective</span><span class="lz-v">believe: a considered level of belief given the information</span></div>
  <div class="lz-layer"><span class="lz-k">Common base</span><span class="lz-v">the 3 axioms (Section 2) — every interpretation must satisfy them, so every formula in this lesson holds for all three</span></div>
</div>
<p>MAS291 exams following Montgomery almost always use the <strong>classical</strong> way (equally likely outcomes) or give the probabilities directly. The frequency way appears when the question gives a table of counts ("among 400 bug reports…") — then we treat the fraction in the table as the probability of picking one row at random.</p>

<h4>1.1 Classical probability: formula and condition</h4>
<div class="formula"><span class="lbl">Classical probability (equally likely outcomes)</span>P(E) = |E| / |S| = (number of outcomes in E) / (total number of outcomes)</div>
<ul>
  <li><strong>E</strong>: the event we care about (a subset of S). <strong>S</strong>: the sample space. <strong>|E|</strong>, <strong>|S|</strong>: numbers of elements, counted with the techniques of lesson 2.3.</li>
  <li><strong>Condition:</strong> every outcome of S must be <strong>equally likely</strong>. If not, this formula gives a wrong answer. Example with two dice: the 36 pairs (green, red) are equally likely, but the 11 "sums" from 2 to 12 are not (sum 7 can happen in 6 ways, sum 2 in only 1).</li>
</ul>
<p><strong>Intuition:</strong> there is 100% of chance to share among |S| equal outcomes, so each gets 1/|S|; the event E contains |E| outcomes so it gets |E| shares. This is why lesson 2.3 insisted on careful counting.</p>
<p>When outcomes are <em>not</em> equally likely, Montgomery uses the more general definition: give each outcome its own probability and add them:</p>
<div class="formula"><span class="lbl">Probability of an event = sum of the probabilities of its outcomes</span>P(E) = Σ P(o)   (add over every outcome o in E)</div>
<ul>
  <li><strong>o</strong>: any single outcome in E. <strong>Σ</strong> is read "sigma": add up the probability of each outcome o.</li>
  <li>The classical formula is the special case: each outcome has P(o) = 1/|S|, and adding |E| such numbers gives |E| / |S|.</li>
</ul>

<h4>1.2 Frequency and the law of large numbers</h4>
<p>In the frequency view we repeat the experiment n times, count how many times event A occurs, and call <strong>(times A occurred) / n</strong> the <em>relative frequency</em>. The <strong>law of large numbers</strong> says: as n grows, this relative frequency gets closer to the true probability of A. Jacob Bernoulli published the first result of this type in <em>Ars Conjectandi</em>, printed in 1713. You will <em>see</em> this by simulation in the 🐍 section.</p>
<p><strong>"What if…":</strong> the law talks about the <em>fraction</em>, it does not say the number of heads will "make up" for the number of tails. The simulation in the 🐍 section shows the absolute gap (heads − n/2) can <em>grow</em> while the fraction still tends to 0.5.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Red came up many times, so black is due" (the gambler&#39;s fallacy).</strong> A fair coin just landed heads 5 times in a row: the sixth toss is still 1/2 heads, 1/2 tails — the coin has no memory (lesson 2.6 on independence explains it rigorously). According to the Wikipedia article "Gambler&#39;s fallacy", in August 1913 at the Monte Carlo casino a roulette wheel gave black 26 times in a row; many people kept betting "red must come next" and lost a lot of money. The law of large numbers promises no short-term "balancing".</p></div>

<h3>2. The three axioms of probability</h3>
<p>An axiom is something we <em>demand</em> of every assignment of probabilities; all other formulas are proved from it. These axioms are associated with the mathematician Andrey Kolmogorov (a book from 1933). Montgomery writes the three axioms as:</p>
<div class="formula"><span class="lbl">Axiom 1 — all the chance is 100%</span>P(S) = 1</div>
<div class="formula"><span class="lbl">Axiom 2 — probability lies in [0, 1]</span>0 ≤ P(E) ≤ 1  for every event E</div>
<div class="formula"><span class="lbl">Axiom 3 — mutually exclusive events add directly</span>If E<sub>1</sub> ∩ E<sub>2</sub> = ∅ then P(E<sub>1</sub> ∪ E<sub>2</sub>) = P(E<sub>1</sub>) + P(E<sub>2</sub>)</div>
<ul>
  <li><strong>S</strong>: the sample space — "some outcome happens" is certain (100%). <strong>E, E<sub>1</sub>, E<sub>2</sub></strong>: events (subsets of S).</li>
  <li><strong>E<sub>1</sub> ∩ E<sub>2</sub> = ∅</strong>: mutually exclusive — no outcome belongs to both events.</li>
  <li><strong>Condition of axiom 3:</strong> you may add directly only when the two events are <em>mutually exclusive</em>. Otherwise use the addition rule of Section 4. For many pairwise mutually exclusive events the natural extension holds: P(E<sub>1</sub> ∪ E<sub>2</sub> ∪ … ∪ E<sub>k</sub>) = P(E<sub>1</sub>) + P(E<sub>2</sub>) + … + P(E<sub>k</sub>).</li>
</ul>
<p><strong>Intuition (the 100% cake):</strong> S is a whole cake weighing 1 kg (axiom 1). Each slice you cut weighs between 0 and 1 kg, never a "negative weight" (axiom 2). Two slices that <em>do not overlap</em> weigh together exactly the sum of the two (axiom 3). Every probability rule is really bookkeeping of weight on this cake.</p>

<h4>2.1 What follows immediately from the three axioms</h4>
<table>
<thead><tr><th>Consequence</th><th>Why it is true (from the axioms)</th></tr></thead>
<tbody>
<tr><td>P(∅) = 0</td><td>S and ∅ are mutually exclusive and S ∪ ∅ = S, so 1 = P(S) = P(S) + P(∅) = 1 + P(∅), hence P(∅) = 0.</td></tr>
<tr><td>P(A&#39;) = 1 − P(A)</td><td>A and A&#39; are mutually exclusive and A ∪ A&#39; = S, so 1 = P(S) = P(A) + P(A&#39;) (Section 3).</td></tr>
<tr><td>A ⊆ B implies P(A) ≤ P(B)</td><td>B = A ∪ (B ∩ A&#39;), two mutually exclusive parts, so P(B) = P(A) + P(B ∩ A&#39;) ≥ P(A) because P(B ∩ A&#39;) ≥ 0. "A slice inside a bigger slice weighs less."</td></tr>
<tr><td>A valid assignment of probabilities</td><td>Every probability ≥ 0, each ≤ 1, and the probabilities of all outcomes add to 1. Missing any of the three is wrong.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the total is 1, so it is valid".</strong> The set (0.5, 0.3, 0.4, −0.2) adds up to exactly 1.0 but contains a negative number, violating axiom 2. Conversely (0.3, 0.3, 0.3, 0.3) has no negative number but adds to 1.2, violating axiom 1. Check both: <strong>non-negative, each ≤ 1, total = 1</strong>. The 🐍 section has this check as a function, and question 6 of 🎯 tests exactly this.</p></div>

<h3>3. The complement and the "at least one" trick</h3>
<div class="formula"><span class="lbl">Complement rule</span>P(A&#39;) = 1 − P(A)   or   P(A) = 1 − P(A&#39;)</div>
<ul>
  <li><strong>A&#39;</strong>: the complement of A — "A does not occur". <strong>P(A)</strong>: the probability of A. The two numbers always add to 1 because A and A&#39; are mutually exclusive and together make all of S.</li>
  <li><strong>Condition:</strong> none — it holds for every event. But it is only <em>useful</em> when P(A&#39;) is easier to compute than P(A).</li>
</ul>
<p><strong>Everyday picture:</strong> "at least one" means "one or more" — many cases to count. Its complement has just <em>one</em> case: "none". It is like checking "does at least one test fail?" by asking "do all tests pass?" — one single question.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Spot the keyword</span><span class="lz-d">"at least one", "at least two"… or "any".</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write the complement</span><span class="lz-d">The complement of "at least one" is "none" — NOT "exactly one".</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute P(complement)</span><span class="lz-d">Count the outcomes with none, then divide by |S| (equally likely outcomes).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Subtract from 1</span><span class="lz-d">P(at least one) = 1 − P(none). Check the result lies in [0, 1].</span></div>
</div>
<table>
<thead><tr><th>English keyword in the exam</th><th>Meaning</th><th>The complement is…</th></tr></thead>
<tbody>
<tr><td>at least one</td><td>one or more</td><td>none</td></tr>
<tr><td>at most 5</td><td>5 or fewer, i.e. ≤ 5</td><td>more than 5 (i.e. ≥ 6 for integers)</td></tr>
<tr><td>at least 3</td><td>3 or more, i.e. ≥ 3</td><td>fewer than 3 (i.e. ≤ 2)</td></tr>
<tr><td>neither … nor</td><td>not this and not that</td><td>this or that (A ∪ B) — so P(neither) = 1 − P(A ∪ B)</td></tr>
<tr><td>complementary events</td><td>two events that complete each other</td><td>mutually exclusive <strong>and</strong> their union is S, so the probabilities add to 1</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning "at least one" into "exactly one".</strong> With 3 dice, "no six" is the right complement; "exactly one six" is only part of "at least one" (there are still "exactly two" and "exactly three"). Also do not add 3 × 1/6 = 0.5: the events "die k shows a 6" are <em>not</em> mutually exclusive (two dice can both show 6), so adding directly counts outcomes more than once. Example 2 below shows it with numbers.</p></div>
<div class="callout warn"><strong>Attacker&#39;s corner — OTPs and mutual exclusivity.</strong> A 6-digit OTP has 10<sup>6</sup> = 1,000,000 equally likely values. An attacker tries k <em>different</em> codes: the events "the correct code is the one tried at attempt i" are pairwise mutually exclusive (there is only one correct code), each has probability 1/10<sup>6</sup>, so by the extended axiom 3 the probability of success within k attempts is k / 10<sup>6</sup>. 5 attempts: 5 in a million, tiny; but if the server allows unlimited attempts then k grows to 10<sup>6</sup> and the probability to 1. So real systems must <strong>limit attempts</strong> and lock temporarily; Program 3 in the 🐍 section prints each milestone. (About the source of random codes: MDN documents that JavaScript&#39;s <code>Math.random()</code> is not cryptographically secure; for OTPs and tokens on Node.js use the <code>crypto</code> module, e.g. <code>crypto.randomInt</code>.)</div>

<h3>4. The addition rule for two events</h3>
<p>The problem: the exam gives P(A), P(B), P(A ∩ B) and asks P(A ∪ B) — "A or B". Adding P(A) + P(B) counts the <em>overlap</em> (both A and B) twice. We must subtract it once. This follows from axiom 3:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cut A ∪ B into 3 non-overlapping pieces</div><div class="lz-nsub">only A: A ∩ B&#39; · both: A ∩ B · only B: A&#39; ∩ B. The three pieces are pairwise mutually exclusive.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Write P(A) and P(B) in terms of the pieces</div><div class="lz-nsub">P(A) = P(only A) + P(both) · P(B) = P(only B) + P(both) (axiom 3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Add the two equalities</div><div class="lz-nsub">P(A) + P(B) = P(only A) + P(only B) + 2 · P(both) = P(A ∪ B) + P(both) — the "middle piece" is counted twice.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Move one term across</div><div class="lz-nsub">P(A ∪ B) = P(A) + P(B) − P(A ∩ B).</div></div></div>
</div>
<div class="formula"><span class="lbl">Addition rule for two events</span>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</div>
<ul>
  <li><strong>P(A ∪ B)</strong>: probability of "A or B (or both)". <strong>P(A ∩ B)</strong>: probability of "both A and B". The minus sign removes the overlap counted twice.</li>
  <li><strong>Condition:</strong> true for <em>every</em> pair of events; no need for mutual exclusivity or independence.</li>
  <li><strong>Special case — mutually exclusive:</strong> A ∩ B = ∅ so P(A ∩ B) = 0 and the formula becomes <strong>P(A ∪ B) = P(A) + P(B)</strong> (this is axiom 3).</li>
</ul>
<p><strong>"What if…":</strong> (a) For "only A" (A occurs, B does not): P(A ∩ B&#39;) = P(A) − P(A ∩ B). (b) For "neither": P(A&#39; ∩ B&#39;) = 1 − P(A ∪ B), since A&#39; ∩ B&#39; = (A ∪ B)&#39; (De Morgan, lesson 2.3). (c) Self-check: if P(A) + P(B) &gt; 1 then the events must overlap by at least P(A) + P(B) − 1, because P(A ∪ B) cannot exceed 1; and a direct sum above 1 is surely wrong.</p>
<p><strong>At work:</strong> this is why the SQL query "count users who used feature A or B" needs <code>COUNT(DISTINCT user_id)</code> and not the sum of two counts: summing counts users of both features twice.</p>

<h3>5. The addition rule for three events</h3>
<div class="formula"><span class="lbl">Addition rule for three events</span>P(A ∪ B ∪ C) = P(A) + P(B) + P(C) − P(A ∩ B) − P(A ∩ C) − P(B ∩ C) + P(A ∩ B ∩ C)</div>
<ul>
  <li>Four groups of terms: add the 3 single probabilities, <strong>subtract</strong> the 3 pairwise intersections, <strong>add back</strong> the 1 triple intersection. Signs alternate + − +.</li>
  <li><strong>Condition:</strong> true for any three events. If A, B, C are <strong>pairwise mutually exclusive</strong>, every intersection is ∅ and only <strong>P(A ∪ B ∪ C) = P(A) + P(B) + P(C)</strong> remains.</li>
</ul>
<p><strong>Intuition — every region is counted exactly once.</strong> Three Venn circles split S into 8 regions; look at the regions inside at least one circle:</p>
<table>
<thead><tr><th>Region lying in…</th><th>After adding P(A) + P(B) + P(C)</th><th>After subtracting the three pair intersections</th><th>After adding the triple intersection</th></tr></thead>
<tbody>
<tr><td>exactly 1 circle</td><td>counted 1 time</td><td>1 time</td><td><strong>1 time</strong></td></tr>
<tr><td>exactly 2 circles</td><td>counted 2 times (1 too many)</td><td>2 − 1 = 1 time</td><td><strong>1 time</strong></td></tr>
<tr><td>all 3 circles</td><td>counted 3 times</td><td>3 − 3 = 0 times (over-subtracted)</td><td>0 + 1 = <strong>1 time</strong></td></tr>
</tbody>
</table>
<p>The middle region (all 3) is added 3 times, then subtracted 3 times (it lies in all 3 pair intersections), so it must be added back once. Example 4 and program 04 print exactly this table with numbers so you can see it yourself.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the last term + P(A ∩ B ∩ C).</strong> FE questions usually give all 7 numbers (3 single, 3 pairwise, 1 triple). Learners often "add three, subtract three" and stop, getting a number smaller than the true answer by exactly P(A ∩ B ∩ C). How to avoid it: check with the table above — the middle region must be counted exactly once.</p></div>

<h3>6. Two-way (contingency) tables: reading probabilities from a table</h3>
<p>A <strong>two-way table</strong> (contingency table) arranges data by two criteria: rows by the first, columns by the second. Each <strong>cell</strong> is the count (or proportion) satisfying <em>both</em> criteria. Example (assumed numbers, 1000 visits to cuongthai.com):</p>
<table>
<thead><tr><th></th><th>Signed up</th><th>Did not sign up</th><th>Row total</th></tr></thead>
<tbody>
<tr><td><strong>Mobile</strong></td><td>90</td><td>510</td><td>600</td></tr>
<tr><td><strong>Desktop</strong></td><td>140</td><td>260</td><td>400</td></tr>
<tr><td><strong>Column total</strong></td><td>230</td><td>770</td><td>1000</td></tr>
</tbody>
</table>
<p>Pick one visit at random (each visit equally likely, so use classical probability with |S| = 1000):</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Joint probability — one cell</span><span class="v">P(Mobile ∩ Signed up) = 90/1000 = 0.09. Read: the cell where row Mobile meets column Signed up.</span></div>
  <div class="kv"><span class="k">Marginal probability — a row or column total</span><span class="v">P(Mobile) = 600/1000 = 0.60; P(Signed up) = 230/1000 = 0.23. "Marginal" because it sits in the margin of the table.</span></div>
  <div class="kv"><span class="k">"A or B" — add the cells in A or B</span><span class="v">Three cells: 90 + 510 + 140 = 740, P = 0.74. Or use the addition rule: 0.60 + 0.23 − 0.09 = 0.74.</span></div>
  <div class="kv"><span class="k">"Neither" — the remaining cell</span><span class="v">P(Desktop ∩ Did not sign up) = 260/1000 = 0.26 = 1 − 0.74.</span></div>
</div>
<p>The cells are pairwise mutually exclusive (each visit falls into one cell) and cover all of S, so the cell probabilities add to 1 — use that to check a table. The rows "Mobile" and "Desktop" are mutually exclusive: no visit is both. The table is also the base for lesson 2.5: "among Mobile visitors, what fraction signed up?" looks only at the Mobile row.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Convert to proportions</span><span class="lz-d">Divide every cell by the grand total (bottom-right cell). Check: the cells add to 1.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Identify row / column / cell</span><span class="lz-d">"A and B" is one cell; "A" is a whole row; "B" is a whole column.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">"Or" = add the cells</span><span class="lz-d">Add the cells in row A or column B (each cell once), or use the addition rule.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check with the complement</span><span class="lz-d">1 − P(or) must equal the "neither" cell.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a row total and a column total.</strong> 600 + 230 = 830 &gt; 740: the cell Mobile ∩ Signed up (90) is counted twice (it lies in both the row and the column). With a table, just add the <em>distinct cells</em> of the event, once each; if you use row total + column total you must subtract the overlap cell.</p></div>

<h3>7. Which formula? A decision guide for "add – complement" questions</h3>
<table>
<thead><tr><th>The question says…</th><th>Type</th><th>Formula</th></tr></thead>
<tbody>
<tr><td>"A <strong>or</strong> B", "either A or B", "at least one of A, B"</td><td>union</td><td>P(A) + P(B) − P(A ∩ B)  (mutually exclusive: drop the intersection term)</td></tr>
<tr><td>"A <strong>and</strong> B", "both"</td><td>intersection</td><td>read from a table cell / given; if P(union) is known: P(A) + P(B) − P(A ∪ B)</td></tr>
<tr><td>"<strong>not</strong> A", "A does not occur"</td><td>complement</td><td>1 − P(A)</td></tr>
<tr><td>"<strong>neither</strong> A <strong>nor</strong> B", "none of"</td><td>complement of union</td><td>1 − P(A ∪ B)</td></tr>
<tr><td>"A but not B", "only A"</td><td>only A</td><td>P(A) − P(A ∩ B)</td></tr>
<tr><td>"<strong>at least one</strong>" among several equally likely trials</td><td>complement</td><td>1 − (number of outcomes with none) / |S|</td></tr>
</tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Name the events</span><span class="lz-d">Write "A = …", "B = …" in words and symbols before computing.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Translate the keywords</span><span class="lz-d">or → ∪, and → ∩, not → &#39;, at least one → complement of "none".</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose the formula</span><span class="lz-d">Use the table above; ask: are the two events mutually exclusive?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Substitute and check</span><span class="lz-d">The result must lie in [0, 1] and make sense (P(A ∪ B) ≥ each of P(A), P(B)).</span></div>
</div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 — Addition rule for two events (easy)</h4>
<p><strong>Problem:</strong> A class has 200 students; 120 know Java, 90 know Node.js, 50 know both (assumed numbers). One student is chosen at random. Find: (a) P(knows Java or Node.js); (b) P(knows neither); (c) P(knows only Java).</p>
<p><strong>Recognise the type:</strong> "or" → union, use the addition rule; "knows neither" (neither … nor) → complement of the union; "only" → P(A) − P(A ∩ B). Let J = knows Java, N = knows Node.js.</p>
<p><strong>Substitute:</strong></p>
<p>P(J) = 120/200 = 0.60<br>P(N) = 90/200 = 0.45<br>P(J ∩ N) = 50/200 = 0.25<br>(a) P(J ∪ N) = 0.60 + 0.45 − 0.25 = <strong>0.8000</strong><br>(b) P(J&#39; ∩ N&#39;) = 1 − 0.80 = <strong>0.2000</strong><br>(c) P(J ∩ N&#39;) = 0.60 − 0.25 = <strong>0.3500</strong></p>
<p><strong>Conclusion:</strong> 80% of students know at least one of the two languages; 20% know neither. Adding directly gives 0.60 + 0.45 = 1.05 &gt; 1 — absurd, the signal that you forgot to subtract the overlap.</p>
<pre><code class="language-python"># A class of 200 students, numbered 0..199
tong = 200
java = set(range(0, 120))      # 120 know Java
node = set(range(70, 160))     # 90 know Node.js
ca_hai = java &amp; node           # intersection: know both

p_java = len(java) / tong
p_node = len(node) / tong
p_ca_hai = len(ca_hai) / tong
print("P(Java) =", round(p_java, 4))
print("P(Node) =", round(p_node, 4))
print("P(Java và Node) =", round(p_ca_hai, 4))

# Addition rule
p_hop = p_java + p_node - p_ca_hai
print("P(Java hoặc Node) theo công thức =", round(p_hop, 4))
print("P(Java hoặc Node) đếm trực tiếp  =", round(len(java | node) / tong, 4))

# Forgetting the overlap gives a wrong number
print("Cộng thẳng (SAI) =", round(p_java + p_node, 4))

# Complement and 'only one'
print("P(không biết cả hai) =", round(1 - p_hop, 4))
print("P(chỉ biết Java) =", round(p_java - p_ca_hai, 4))
</code></pre>
<div class="out">P(Java) = 0.6
P(Node) = 0.45
P(Java và Node) = 0.25
P(Java hoặc Node) theo công thức = 0.8
P(Java hoặc Node) đếm trực tiếp  = 0.8
Cộng thẳng (SAI) = 1.05
P(không biết cả hai) = 0.2
P(chỉ biết Java) = 0.35</div>

<h4>Example 2 — "At least one" through the complement (medium)</h4>
<p><strong>Problem:</strong> Roll three fair dice. Find the probability of getting <strong>at least one</strong> six.</p>
<p><strong>Recognise the type:</strong> "at least one" → complement. The outcomes (triples of numbers) are equally likely, so count.</p>
<p><strong>Substitute:</strong></p>
<p>|S| = 6 × 6 × 6 = 216 (multiplication rule, lesson 2.3)<br>Complement "no six": each die has 5 faces other than 6, so count 5 × 5 × 5 = 125<br>P(no six) = 125/216<br>P(at least one six) = 1 − 125/216 = 91/216 ≈ <strong>0.4213</strong></p>
<p><strong>Check by direct counting:</strong> exactly one six: 3 × 5 × 5 = 75; exactly two sixes: 3 × 5 = 15; exactly three sixes: 1; total 75 + 15 + 1 = 91. It matches.</p>
<p><strong>Conclusion:</strong> about 42%. Adding 3 × 1/6 = 0.5 is WRONG because the events "die k shows 6" overlap (3 × 1/6 counts outcomes with two or three sixes several times).</p>
<pre><code class="language-python">from itertools import product

# Roll 3 dice: 6 x 6 x 6 = 216 equally likely outcomes
S = list(product(range(1, 7), repeat=3))
khong_co_6 = [s for s in S if 6 not in s]
it_nhat_mot_6 = [s for s in S if 6 in s]

print("|S| =", len(S))
print("không có mặt 6 :", len(khong_co_6))
print("có ít nhất một mặt 6 :", len(it_nhat_mot_6))
print("P(ít nhất một mặt 6) đếm trực tiếp =", round(len(it_nhat_mot_6) / len(S), 4))
print("P(ít nhất một mặt 6) = 1 - P(không có) =", round(1 - len(khong_co_6) / len(S), 4))

# Adding 3 x 1/6 is WRONG: the events are not mutually exclusive
print("Cộng thẳng 3 x 1/6 (SAI) =", round(3 / 6, 4))
</code></pre>
<div class="out">|S| = 216
không có mặt 6 : 125
có ít nhất một mặt 6 : 91
P(ít nhất một mặt 6) đếm trực tiếp = 0.4213
P(ít nhất một mặt 6) = 1 - P(không có) = 0.4213
Cộng thẳng 3 x 1/6 (SAI) = 0.5</div>

<h4>Example 3 — The complement in the "shared birthday" problem (a bit harder)</h4>
<p><strong>Problem:</strong> In a class of n students assume each person was born on one of 365 days, equally likely (ignore 29 February and twins). Find the probability that <strong>at least two</strong> share a birthday when (a) n = 3 (by hand), (b) n = 30 (with the computer).</p>
<p><strong>Recognise the type:</strong> "at least two share" → the complement is "everyone has a different birthday". Count outcomes: each person has 365 choices, |S| = 365<sup>n</sup>.</p>
<p><strong>Substitute (n = 3):</strong></p>
<p>|S| = 365 × 365 × 365 = 365<sup>3</sup><br>Ways for 3 people to have different birthdays: 365 × 364 × 363 (first person 365 choices, second has 364 left, third has 363 left)<br>P(all different) = (365 × 364 × 363) / 365<sup>3</sup> ≈ 0.9918<br>P(some match) = 1 − 0.9918 ≈ <strong>0.0082</strong></p>
<p><strong>n = 30:</strong> in the same way P(all different) = (365 × 364 × … × 336) / 365<sup>30</sup> ≈ 0.2937, so P(some match) ≈ <strong>0.7063</strong>. Surprising: with only 30 people the chance of a match is already above 70%.</p>
<p><strong>Conclusion:</strong> the complement turns "at least two share" (very many cases) into "all different" (one neat product). Same idea as Example 2.</p>
<pre><code class="language-python">import math
import random

def p_trung(n, ngay=365):
    # P(at least two share a birthday) = 1 - P(all n birthdays differ)
    khac_nhau = math.prod(ngay - k for k in range(n)) / ngay ** n
    return 1 - khac_nhau

print("Lớp 30 sinh viên:")
print("P(tất cả khác ngày sinh) =", round(1 - p_trung(30), 4))
print("P(ít nhất hai người trùng) =", round(p_trung(30), 4))

print("n  P(ít nhất hai người trùng)")
for n in (3, 5, 10, 20, 23, 30, 40, 50, 60):
    print(n, round(p_trung(n), 4))

# Simulation as a sanity check
random.seed(291)
so_lan = 20000
dem = 0
for _ in range(so_lan):
    ngay_sinh = [random.randrange(365) for _ in range(30)]
    if len(set(ngay_sinh)) &lt; 30:
        dem += 1
print("Mô phỏng lớp 30 người,", so_lan, "lần:", round(dem / so_lan, 4))
</code></pre>
<div class="out">Lớp 30 sinh viên:
P(tất cả khác ngày sinh) = 0.2937
P(ít nhất hai người trùng) = 0.7063
n  P(ít nhất hai người trùng)
3 0.0082
5 0.0271
10 0.1169
20 0.4114
23 0.5073
30 0.7063
40 0.8912
50 0.9704
60 0.9941
Mô phỏng lớp 30 người, 20000 lần: 0.6996</div>
<div class="callout warn"><strong>Attacker&#39;s corner — the "birthday attack".</strong> Same mathematical structure: if a hash function gives N equally likely values, to get two inputs with the same hash value (a "collision") with a significant probability you do not need about N tries but only about √N. That is why hash lengths in security design must be chosen longer than first intuition suggests. The principle mirrors the birthday problem: with 365 days, 23 people already give about 50%.</div>

<h4>Example 4 — Three events, Final-Exam style (hard)</h4>
<p><strong>Problem:</strong> The monitoring system of a web app has three kinds of alerts during an on-call night: A = a high-latency alert, B = a 5xx-error alert, C = a CPU alert. From statistics (assumed numbers): P(A) = 0.40, P(B) = 0.35, P(C) = 0.25, P(A ∩ B) = 0.15, P(A ∩ C) = 0.10, P(B ∩ C) = 0.05, P(A ∩ B ∩ C) = 0.03. Find the probability that (a) there is at least one kind of alert; (b) the night is completely quiet (no kind at all).</p>
<p><strong>Recognise the type:</strong> "at least one of three" → union of three events, all 7 numbers given → addition rule for three events; "quiet" → complement.</p>
<p><strong>Substitute:</strong></p>
<p>Add the three singles: 0.40 + 0.35 + 0.25 = 1.00<br>Subtract the three pair intersections: 1.00 − (0.15 + 0.10 + 0.05) = 1.00 − 0.30 = 0.70<br>Add the triple intersection: 0.70 + 0.03 = <strong>0.7300</strong><br>(b) 1 − 0.73 = <strong>0.2700</strong></p>
<p><strong>Check by regions:</strong> only A = 0.18, only B = 0.18, only C = 0.13, A∩B (not C) = 0.12, A∩C (not B) = 0.07, B∩C (not A) = 0.02, all three = 0.03; they add to 0.73. Every region is non-negative, so the numbers in the problem are consistent.</p>
<p><strong>Conclusion:</strong> 73% of nights have at least one alert; 27% are quiet. The program also checks the formula with one die and three events (even, ≥ 4, multiple of 3) and prints the table "how many times each outcome is counted".</p>
<pre><code class="language-python">from fractions import Fraction

# Part 1: numbers given in the problem
pA, pB, pC = 0.40, 0.35, 0.25
pAB, pAC, pBC = 0.15, 0.10, 0.05
pABC = 0.03
hop = pA + pB + pC - pAB - pAC - pBC + pABC
print("P(A hoặc B hoặc C) =", round(hop, 4))
print("P(không biến cố nào) =", round(1 - hop, 4))

# Part 2: check with one die
S = {1, 2, 3, 4, 5, 6}
A = {2, 4, 6}   # even
B = {4, 5, 6}   # at least 4
C = {3, 6}      # multiple of 3
P = lambda E: Fraction(len(E), len(S))
cong = P(A) + P(B) + P(C) - P(A &amp; B) - P(A &amp; C) - P(B &amp; C) + P(A &amp; B &amp; C)
print("Công thức 3 biến cố =", cong, "=", round(float(cong), 4))
print("Đếm trực tiếp A ∪ B ∪ C =", P(A | B | C), "=", round(float(P(A | B | C)), 4))

# How many times is each outcome counted at each step?
print("kết cục | P(A)+P(B)+P(C) | trừ các giao đôi | cộng giao ba")
for x in sorted(S):
    thuoc = [x in A, x in B, x in C]
    k = sum(thuoc)
    so_cap = k * (k - 1) // 2
    ba = 1 if k == 3 else 0
    print(x, "|", k, "|", k - so_cap, "|", k - so_cap + ba)
</code></pre>
<div class="out">P(A hoặc B hoặc C) = 0.73
P(không biến cố nào) = 0.27
Công thức 3 biến cố = 5/6 = 0.8333
Đếm trực tiếp A ∪ B ∪ C = 5/6 = 0.8333
kết cục | P(A)+P(B)+P(C) | trừ các giao đôi | cộng giao ba
1 | 0 | 0 | 0
2 | 1 | 1 | 1
3 | 1 | 1 | 1
4 | 2 | 1 | 1
5 | 1 | 1 | 1
6 | 3 | 0 | 1</div>

<h4>Example 5 — Reading probabilities from a two-way table (medium)</h4>
<p><strong>Problem:</strong> The table of 1000 visits in Section 6 (assumed numbers). One visit is picked at random. Find: (a) P(Mobile ∩ Signed up); (b) P(Mobile ∪ Signed up); (c) P(not Mobile and not Signed up).</p>
<p><strong>Recognise the type:</strong> read a cell (intersection), "or" → add cells or the addition rule, "neither" → complement.</p>
<p><strong>Substitute:</strong></p>
<p>(a) cell Mobile / Yes = 90, P = 90/1000 = <strong>0.0900</strong><br>(b) P(Mobile) = 600/1000 = 0.60; P(Signed up) = 230/1000 = 0.23<br>P(Mobile ∪ Signed up) = 0.60 + 0.23 − 0.09 = <strong>0.7400</strong>; adding three cells: (90 + 510 + 140)/1000 = 0.74, it matches<br>(c) cell Desktop / No = 260, P = 260/1000 = <strong>0.2600</strong> = 1 − 0.74</p>
<p><strong>Conclusion:</strong> about a quarter of visits are neither on Mobile nor a sign-up.</p>
<pre><code class="language-python"># 1000 visits (assumed numbers): rows = device, columns = signed up or not
bang = {
    ("Mobile", "Có"): 90,
    ("Mobile", "Không"): 510,
    ("Desktop", "Có"): 140,
    ("Desktop", "Không"): 260,
}
tong = sum(bang.values())
print("Tổng =", tong)
print("Tổng các ô xác suất =", sum(v / tong for v in bang.values()))

so_mobile = bang[("Mobile", "Có")] + bang[("Mobile", "Không")]
so_co = bang[("Mobile", "Có")] + bang[("Desktop", "Có")]
print("P(Mobile) =", so_mobile / tong)
print("P(Đăng ký) =", so_co / tong)
print("P(Mobile và Đăng ký) =", bang[("Mobile", "Có")] / tong)

p_hop = so_mobile / tong + so_co / tong - bang[("Mobile", "Có")] / tong
print("P(Mobile hoặc Đăng ký) theo công thức =", round(p_hop, 4))
dem_hop = tong - bang[("Desktop", "Không")]
print("P(Mobile hoặc Đăng ký) đếm ba ô =", dem_hop / tong)
print("P(Desktop và Không) =", bang[("Desktop", "Không")] / tong)
print("1 - P(hoặc) =", round(1 - p_hop, 4))
</code></pre>
<div class="out">Tổng = 1000
Tổng các ô xác suất = 1.0
P(Mobile) = 0.6
P(Đăng ký) = 0.23
P(Mobile và Đăng ký) = 0.09
P(Mobile hoặc Đăng ký) theo công thức = 0.74
P(Mobile hoặc Đăng ký) đếm ba ô = 0.74
P(Desktop và Không) = 0.26
1 - P(hoặc) = 0.26</div>

<h3>🐍 Check it with Python</h3>
<p>Save each program to a file and run <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows). Only the standard library is used. The three programs below are no longer a single numeric example: they <em>prove by trying every case</em> and <em>let you see</em> the law of large numbers.</p>

<h4>Program 1 — Try EVERY pair of events to check the axioms and the addition rule</h4>
<p>A sample space of 4 outcomes that are <em>not</em> equally likely (1/2, 1/4, 1/8, 1/8) has 2<sup>4</sup> = 16 events, i.e. 16 × 16 = 256 pairs. The program checks the complement rule and the addition rule on all 256 pairs with exact fractions (<code>Fraction</code>, no rounding error), counts how many pairs "direct addition" gets wrong, and checks the function "is this assignment valid?".</p>
<pre><code class="language-python">from fractions import Fraction
from itertools import combinations, chain

def hop_le(xs):
    # Check axioms: each probability in [0, 1] and total equals 1
    return all(0 &lt;= x &lt;= 1 for x in xs) and sum(xs) == 1

print("Gán (0.1, 0.2, 0.3, 0.4) hợp lệ?", hop_le([Fraction(1, 10), Fraction(2, 10), Fraction(3, 10), Fraction(4, 10)]))
print("Gán (0.3, 0.3, 0.3, 0.3) hợp lệ?", hop_le([Fraction(3, 10)] * 4), "(tổng 1.2)")
print("Gán (0.5, 0.3, 0.4, -0.2) hợp lệ?", hop_le([Fraction(5, 10), Fraction(3, 10), Fraction(4, 10), Fraction(-2, 10)]), "(có số âm)")

# A sample space with 4 outcomes that are NOT equally likely
p = {"a": Fraction(1, 2), "b": Fraction(1, 4), "c": Fraction(1, 8), "d": Fraction(1, 8)}
S = frozenset(p)
P = lambda E: sum((p[x] for x in E), Fraction(0))

# Every event = every subset of S: 2^4 = 16 events
tat_ca = [frozenset(c) for c in chain.from_iterable(combinations(sorted(S), r) for r in range(5))]
print("Số biến cố =", len(tat_ca))
print("P(S) =", P(S), " P(rỗng) =", P(frozenset()))

dung_bu = all(P(S - A) == 1 - P(A) for A in tat_ca)
print("P(A') = 1 - P(A) đúng với cả", len(tat_ca), "biến cố?", dung_bu)

cap = [(A, B) for A in tat_ca for B in tat_ca]
dung_cong = all(P(A | B) == P(A) + P(B) - P(A &amp; B) for A, B in cap)
print("P(A hợp B) = P(A) + P(B) - P(A giao B) đúng với cả", len(cap), "cặp?", dung_cong)

xung_khac = [(A, B) for A, B in cap if not (A &amp; B)]
print("Số cặp xung khắc:", len(xung_khac), "- cộng thẳng đúng hết?", all(P(A | B) == P(A) + P(B) for A, B in xung_khac))

sai = [(A, B) for A, B in cap if P(A | B) != P(A) + P(B)]
print("Số cặp mà cộng thẳng cho kết quả SAI:", len(sai))
tran = [(A, B) for A, B in cap if P(A) + P(B) &gt; 1]
print("Số cặp mà cộng thẳng vượt quá 1:", len(tran))

# Monotone: if A is a subset of B then P(A) &lt;= P(B)
print("A con của B =&gt; P(A) &lt;= P(B) luôn đúng?", all(P(A) &lt;= P(B) for A, B in cap if A &lt;= B))
</code></pre>
<div class="out">Gán (0.1, 0.2, 0.3, 0.4) hợp lệ? True
Gán (0.3, 0.3, 0.3, 0.3) hợp lệ? False (tổng 1.2)
Gán (0.5, 0.3, 0.4, -0.2) hợp lệ? False (có số âm)
Số biến cố = 16
P(S) = 1  P(rỗng) = 0
P(A') = 1 - P(A) đúng với cả 16 biến cố? True
P(A hợp B) = P(A) + P(B) - P(A giao B) đúng với cả 256 cặp? True
Số cặp xung khắc: 81 - cộng thẳng đúng hết? True
Số cặp mà cộng thẳng cho kết quả SAI: 175
Số cặp mà cộng thẳng vượt quá 1: 113
A con của B =&gt; P(A) &lt;= P(B) luôn đúng? True</div>
<p>Reading the result: the addition rule and the complement rule hold on all 256 pairs and all 16 events; of the 256 pairs, 81 are mutually exclusive (direct addition is right), and 175 pairs give a wrong result when added directly, of which 113 give a number above 1 — the kind of error that is easy to spot.</p>

<h4>Program 2 — The law of large numbers: watch the frequency approach the probability</h4>
<p><code>random.seed(291)</code> fixes the sequence so everyone who runs it gets the same numbers. We toss a "coin" 100,000 times and print the heads frequency at several milestones n.</p>
<pre><code class="language-python">import random

random.seed(291)

print("Tung đồng xu cân đối: tần suất tương đối mặt ngửa")
print("n | số ngửa | tần suất | ngửa - n/2")
dem = 0
moc = [10, 100, 1000, 10000, 100000]
tren = {}
for i in range(1, 100001):
    if random.random() &lt; 0.5:
        dem += 1
    if i in moc:
        print(i, "|", dem, "|", round(dem / i, 4), "|", dem - i / 2)
        tren[i] = dem / i

print("Biểu đồ: mỗi # = 0.01, vạch | đánh dấu 0.5")
for n, f in tren.items():
    thanh = "#" * round(f / 0.01)
    print(str(n).rjust(6), thanh.ljust(50) + "| " + str(round(f, 4)))

print("Hai xúc xắc: P(tổng = 7) = 6/36 =", round(6 / 36, 4))
dem7 = 0
for i in range(1, 100001):
    if random.randint(1, 6) + random.randint(1, 6) == 7:
        dem7 += 1
    if i in (100, 1000, 10000, 100000):
        print(i, "lần:", round(dem7 / i, 4))

print("Ba xúc xắc: P(ít nhất một mặt 6) = 91/216 =", round(91 / 216, 4))
dem6 = 0
for i in range(1, 100001):
    if 6 in (random.randint(1, 6), random.randint(1, 6), random.randint(1, 6)):
        dem6 += 1
    if i in (100, 1000, 10000, 100000):
        print(i, "lần:", round(dem6 / i, 4))
</code></pre>
<div class="out">Tung đồng xu cân đối: tần suất tương đối mặt ngửa
n | số ngửa | tần suất | ngửa - n/2
10 | 3 | 0.3 | -2.0
100 | 47 | 0.47 | -3.0
1000 | 496 | 0.496 | -4.0
10000 | 4904 | 0.4904 | -96.0
100000 | 49835 | 0.4984 | -165.0
Biểu đồ: mỗi # = 0.01, vạch | đánh dấu 0.5
    10 ##############################                    | 0.3
   100 ###############################################   | 0.47
  1000 ##################################################| 0.496
 10000 ################################################# | 0.4904
100000 ##################################################| 0.4984
Hai xúc xắc: P(tổng = 7) = 6/36 = 0.1667
100 lần: 0.14
1000 lần: 0.168
10000 lần: 0.1674
100000 lần: 0.1663
Ba xúc xắc: P(ít nhất một mặt 6) = 91/216 = 0.4213
100 lần: 0.4
1000 lần: 0.435
10000 lần: 0.4312
100000 lần: 0.4217</div>
<p>Reading the result: at n = 10 the frequency 0.3 is far from 0.5; at n = 100,000 it is 0.4984 — very close. Two things to notice. (1) The frequency does <em>not</em> improve steadily: n = 10,000 (0.4904) is farther from 0.5 than n = 1,000 (0.496). The law of large numbers is a tendency for large n, not a monotone sequence. (2) The column "heads − n/2" shows the absolute gap can <em>grow</em> (−4, then −96, then −165) while the fraction heads to 0.5: exactly as Section 1.2 said, the coin does not "make up" the counts. With two dice, P(sum = 7) = 6/36 ≈ 0.1667 and the 100,000-run simulation gives 0.1663; with three dice, 91/216 ≈ 0.4213 and the simulation gives 0.4217 — consistent with Example 2.</p>

<h4>Program 3 — OTPs: many mutually exclusive events</h4>
<pre><code class="language-python"># 6-digit OTP: 10^6 = 1,000,000 equally likely codes
tong = 10 ** 6
print("P(đoán đúng ngay lần 1) =", format(1 / tong, ".6f"))

# Each guess a DIFFERENT code =&gt; the events 'correct at guess k' are mutually exclusive =&gt; add directly
print("lần đoán | P(trúng trong số lần đó)")
for k in (1, 5, 100, 1000, 100000, 1000000):
    print(k, "|", format(k / tong, ".6f"))

# Brute-force check on a 3-digit OTP: the attacker tries 5 different codes
doan = [100, 200, 300, 417, 999]
so_ma_bi_bat = sum(1 for ma in range(1000) if ma in doan)
print("OTP 3 chữ số, thử 5 mã khác nhau: P =", so_ma_bi_bat / 1000, "(= 5/1000)")
</code></pre>
<div class="out">P(đoán đúng ngay lần 1) = 0.000001
lần đoán | P(trúng trong số lần đó)
1 | 0.000001
5 | 0.000005
100 | 0.000100
1000 | 0.001000
100000 | 0.100000
1000000 | 1.000000
OTP 3 chữ số, thử 5 mã khác nhau: P = 0.005 (= 5/1000)</div>
<p>Reading the result: the probability of success grows <em>linearly</em> with the number of codes tried (k / 10<sup>6</sup>) because the events "success at attempt i" are mutually exclusive, so they simply add. Trying 100,000 different codes gives 10% — which is why limiting attempts is mandatory.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this part in Progress Tests / Final Exams:</strong></p>
<ul>
  <li><strong>Addition rule from survey percentages</strong>: given P(A), P(B), P(A ∩ B) find P(A ∪ B) ("either … or"); or the reverse, given P(A ∪ B) find P(A ∩ B) ("both").</li>
  <li><strong>Reading a two-way table</strong>: a table of proportions or counts, asking the probability of one cell, one row, or an "or".</li>
  <li><strong>Mutually exclusive and complement</strong>: three pairwise mutually exclusive events, asking P(A&#39; ∩ B&#39; ∩ C&#39;) or P[(A ∪ B) ∩ C]; "mutually exclusive and complementary events" then a probability through another event.</li>
  <li><strong>Counting equally likely outcomes</strong>: dice and coins ("what is the probability of at least one head…", "a number at most 5"); often combined with lesson 2.3.</li>
  <li><strong>Concepts</strong>: define a sample space, describe an event, which assignment of probabilities is valid.</li>
</ul>
<p>Wrong options are usually the result of exactly one error: forgetting to subtract the intersection, subtracting it twice, taking the complement, multiplying instead of adding. Below are 7 questions in the style of real exams (different numbers from the real ones); every answer is checked by <code>chay/mas291-d2-4-quy-tac-cong-bu/09-de.py</code>.</p>

<p><strong>Question 1.</strong> In a survey of developers, 48% use VS Code, 37% use IntelliJ and 12% use both. What is the probability that a randomly selected developer uses VS Code or IntelliJ (or both)?<br>A. 0.85 · B. 0.61 · C. 0.73 · D. 0.27</p>
<p><strong>Answer: C.</strong> P = 0.48 + 0.37 − 0.12 = <strong>0.73</strong>. A (0.85) forgets to subtract the overlap; B (0.61) subtracts the overlap twice (0.85 − 2 × 0.12); D (0.27) is the complement 1 − 0.73 — "uses neither". Tempting because each error is off by one step only.</p>

<p><strong>Question 2.</strong> For events A and B, P(A) = 0.60, P(B) = 0.50 and P(A ∪ B) = 0.85. Find P(A ∩ B).<br>A. 0.15 · B. 0.25 · C. 0.35 · D. 1.10</p>
<p><strong>Answer: B.</strong> From the addition rule: P(A ∩ B) = P(A) + P(B) − P(A ∪ B) = 1.10 − 0.85 = <strong>0.25</strong>. A (0.15) is 1 − P(A ∪ B) (the complement, "neither"); C (0.35) is 0.60 − 0.25 ("only A"); D (1.10) is P(A) + P(B) — above 1, absurd by itself.</p>

<p><strong>Question 3.</strong> A fair six-sided die is rolled four times. What is the probability of getting at least one six?<br>A. 0.5177 · B. 0.6667 · C. 0.4823 · D. 0.9992</p>
<p><strong>Answer: A.</strong> |S| = 6<sup>4</sup> = 1296; no six: 5<sup>4</sup> = 625; P = 1 − 625/1296 = 671/1296 ≈ <strong>0.5177</strong>. B (0.6667) is 4 × 1/6 — adding overlapping events directly; C (0.4823) is 625/1296 — computes only the complement and forgets "1 −"; D (0.9992) is 1 − (1/6)<sup>4</sup> — takes the complement to be "all four rolls are sixes".</p>

<p><strong>Question 4.</strong> Suppose A, B and C are mutually exclusive events with P(A) = 0.10, P(B) = 0.30 and P(C) = 0.35. Find P(A&#39; ∩ B&#39; ∩ C&#39;).<br>A. 0.75 · B. 0.00 · C. 0.4095 · D. 0.25</p>
<p><strong>Answer: D.</strong> A&#39; ∩ B&#39; ∩ C&#39; = (A ∪ B ∪ C)&#39; (De Morgan). Being mutually exclusive, P(A ∪ B ∪ C) = 0.10 + 0.30 + 0.35 = 0.75, and the answer is 1 − 0.75 = <strong>0.25</strong>. A (0.75) is P(union), the complement not yet taken; B (0.00) confuses "mutually exclusive so the intersection is 0" — but this is the intersection of the <em>complements</em>, not of A, B, C; C (0.4095) is 0.90 × 0.70 × 0.65 — multiplying the complements, valid only for independence (lesson 2.6), and mutually exclusive is not independent.</p>

<p><strong>Question 5.</strong> A table classifies 400 bug reports by module and severity. Frontend: Low 60, Medium 50, High 10. Backend: Low 70, Medium 130, High 80. A report is chosen at random. What is the probability it is a Backend report or has High severity?<br>A. 0.925 · B. 0.725 · C. 0.275 · D. 0.200</p>
<p><strong>Answer: B.</strong> Backend: 70 + 130 + 80 = 280; High: 10 + 80 = 90; intersection (Backend ∩ High) = 80. P = (280 + 90 − 80)/400 = 290/400 = <strong>0.725</strong>. A (0.925) adds the row total and the column total and forgets the overlap cell (370/400); C (0.275) is the complement (Frontend, not High: 110/400); D (0.200) is just the overlap cell 80/400.</p>

<p><strong>Question 6.</strong> Which assignment of probabilities to the four outcomes of a sample space is valid?<br>A. (0.40, 0.30, 0.20, 0.20) · B. (0.50, 0.30, 0.40, −0.20) · C. (0.35, 0.30, 0.20, 0.15) · D. (0.10, 0.20, 0.30, 0.30)</p>
<p><strong>Answer: C.</strong> No negative number, each ≤ 1, total 0.35 + 0.30 + 0.20 + 0.15 = 1.00. A totals 1.10; D totals 0.90; B totals exactly 1.00 but contains −0.20, violating axiom 2 — the most tempting trap, since anyone who only adds will pick B.</p>

<p><strong>Question 7.</strong> Suppose A, B and C are pairwise mutually exclusive events with P(A) = 0.20, P(B) = 0.30 and P(C) = 0.40. Find P[(A ∪ B) ∩ C].<br>A. 0.00 · B. 0.50 · C. 0.90 · D. 0.40</p>
<p><strong>Answer: A.</strong> Pairwise mutually exclusive means no outcome lies in two of the events, so A ∩ C = ∅ and B ∩ C = ∅. Distribute: (A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C) = ∅ ∪ ∅ = ∅, hence P = <strong>0</strong>. B (0.50) is P(A ∪ B) — it never intersects C; C (0.90) is P(A) + P(B) + P(C), adding everything because "∪" and "∩" were mixed up; D (0.40) is P(C), wrongly assuming C lies inside A ∪ B. The trap is the same as in question 4 but reversed: here an intersection <em>of events</em> (not of complements) of mutually exclusive events is empty.</p>
<p><strong>What if B and C are not just mutually exclusive but also complementary?</strong> Then B ∪ C = S and B ∩ C = ∅, so P(B) + P(C) = 1. Example: P(B) = 0.35 ⇒ P(C) = 0.65. Mutually exclusive alone only gives P(B) + P(C) ≤ 1 (question 7: 0.30 + 0.40 = 0.70); "complementary" is the extra condition that makes it exactly 1.</p>

<p><strong>(c) Quick tips and how to self-check an answer:</strong></p>
<ul>
  <li>A probability must lie in [0, 1]: a negative number or a value above 1 is wrong at once (question 2, option D).</li>
  <li>P(A ∪ B) ≥ max(P(A), P(B)) and ≤ P(A) + P(B). P(A ∩ B) ≤ min(P(A), P(B)).</li>
  <li>If there is an "or" and the intersection is given: subtract the intersection exactly <em>once</em>.</li>
  <li>See "at least one": write "1 −" immediately, then compute "none".</li>
  <li>Check with the complement: P(union) + P(neither) must equal 1; the cells of a table must add to 1.</li>
</ul>
<p><strong>(d) Common traps:</strong> forgetting to subtract the intersection; subtracting it twice; confusing mutually exclusive with independent (multiplying instead of adding); turning the complement of "at least one" into "exactly one"; checking an assignment only by its total; reading "neither … nor" as "or".</p>
<p>For more real exam practice: <a href="/exam?course=MAS291">MAS291 exam room</a> (PT and FE papers).</p>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>Counting users who used "A or B" in SQL:</strong> in feature analysis, <code>COUNT(DISTINCT user_id) ... WHERE used_a OR used_b</code> = |A| + |B| − |A ∩ B|. Adding two separate counts double-counts. (All numbers in the examples are assumed numbers.)</li>
  <li><strong>A two-way table = a PivotTable / crosstab:</strong> in Excel use a PivotTable (drag "device" to rows, "signed up" to columns, "Count" to values); in Python use <code>pandas.crosstab</code> (if pandas is available); in SQL use <code>GROUP BY</code> on two columns. Divide by the total to get proportions.</li>
  <li><strong>Overlapping alerts:</strong> when three kinds of alerts (latency, 5xx, CPU) often fire together, the total number of alerts is larger than the number of real <em>incidents</em>; to get the incident count merge them with the addition rule (or count DISTINCT incident ids).</li>
  <li><strong>"At least one failure":</strong> when designing a retry mechanism, the probability of "at least one success" is 1 − P(every attempt fails); remember that multiplying failure probabilities is valid only when attempts are independent — which lesson 2.6 teaches.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>"Two features: 60% of users use A, 45% use B, 25% use both. What percentage use at least one?"</strong> Answer: 60 + 45 − 25 = 80%; add "subtract the overlap so we do not count twice" and, in SQL, you would use COUNT DISTINCT.</li>
  <li><strong>"Why can&#39;t you just add the probabilities of two events?"</strong> Answer: you may add directly only if they are mutually exclusive; if they overlap, the overlap is counted twice, and the sum can exceed 1 — a sign of an error.</li>
  <li><strong>"In a class of 30 people, what is the chance two share a birthday?"</strong> Answer: use the complement — 1 minus the probability that all 30 birthdays differ = 1 − (365 × 364 × … × 336)/365<sup>30</sup> ≈ 0.7063; this is also why hash collisions appear earlier than intuition suggests.</li>
</ul>

<h3>★ Going further (beyond the syllabus, not examined)</h3>
<p>Four short ideas, checked in <code>11-nang-cao.py</code>:</p>
<ul>
  <li><strong>Union bound (Boole&#39;s inequality):</strong> P(A ∪ B) ≤ P(A) + P(B), because P(A ∩ B) ≥ 0. Used for a "safe estimate" when the overlap is unknown.</li>
  <li><strong>Lower bound of the intersection:</strong> P(A ∩ B) ≥ P(A) + P(B) − 1, because P(A ∪ B) ≤ 1. With P(A) = 0.6, P(B) = 0.7 the intersection is at least 0.3.</li>
  <li><strong>Birthday approximation:</strong> P(match) ≈ 1 − e<sup>−n(n−1)/(2 × 365)</sup>. For n = 23: 0.5073 (exact) and 0.5 (approximation).</li>
  <li><strong>General inclusion–exclusion for n events:</strong> add the single probabilities, subtract the pairwise intersections, add the triple intersections, subtract the quadruple ones… alternating signs. The program checks it on 4 sets of numbers.</li>
</ul>
<pre><code class="language-python">import math
from itertools import combinations

# 1. Union bound
pA, pB = 0.6, 0.7
print("P(A) + P(B) =", round(pA + pB, 4), "&gt; 1, nên chỉ là chặn trên, không phải xác suất")

# 2. Lower bound of the intersection
print("P(A giao B) &gt;=", round(pA + pB - 1, 4), "(vì P(A hợp B) không vượt quá 1)")

# 3. Birthday approximation
def chinh_xac(n):
    return 1 - math.prod(365 - k for k in range(n)) / 365 ** n

def xap_xi(n):
    return 1 - math.exp(-n * (n - 1) / (2 * 365))

print("n | chính xác | xấp xỉ")
for n in (10, 23, 30, 50):
    print(n, "|", round(chinh_xac(n), 4), "|", round(xap_xi(n), 4))

# 4. Inclusion-exclusion for 4 sets (brute force)
A = [set(range(0, 12)), set(range(8, 20)), set(range(15, 28)), set(range(5, 25, 2))]
tong_cd = 0
for k in range(1, 5):
    dau = 1 if k % 2 == 1 else -1
    for nhom in combinations(A, k):
        tong_cd += dau * len(set.intersection(*nhom))
print("Cộng - trừ cho 4 tập =", tong_cd, "| hợp đếm trực tiếp =", len(set.union(*A)))
</code></pre>
<div class="out">P(A) + P(B) = 1.3 &gt; 1, nên chỉ là chặn trên, không phải xác suất
P(A giao B) &gt;= 0.3 (vì P(A hợp B) không vượt quá 1)
n | chính xác | xấp xỉ
10 | 0.1169 | 0.116
23 | 0.5073 | 0.5
30 | 0.7063 | 0.6963
50 | 0.9704 | 0.9651
Cộng - trừ cho 4 tập = 28 | hợp đếm trực tiếp = 28</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>A class of 80 students: 48 know Node.js, 36 know Java, 20 know both (assumed numbers). By hand on paper: P(knows at least one), P(knows neither), P(knows only Java).</li>
<li>Roll 5 fair dice. By hand, find the probability of at least one six using the complement. Before computing, guess whether it is above or below 0.5.</li>
<li>Write a Python program simulating task 2 with <code>random.seed(291)</code>, 100,000 runs (use <code>random.randint(1, 6)</code> and the function <code>any</code>), and compare with your hand answer.</li>
<li>Draw a 2 × 2 two-way table for your own data (e.g. "uses ChatGPT to study / does not" × "passed / not yet passed the previous course" for 20 classmates), convert it to proportions and compute P(or) in two ways.</li>
</ol>
<p><strong>Done when:</strong> task 1 gives 0.8, 0.2, 0.2; task 2 gives 0.5981; your task 3 program prints 0.5991 with seed 291 (close to the hand answer); task 4 gives the same result by both ways. Compare the first three tasks with the output below (look only after doing them yourself).</p></div>
<div class="out">Bài 1: P(ít nhất một) = 0.8
Bài 1: P(không biết cả hai) = 0.2
Bài 1: P(chỉ Java) = 0.2
Bài 2: 1 - (5/6)^5 = 0.5981
Bài 3: mô phỏng = 0.5991</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Probability</span><span class="v">A number from 0 to 1 measuring how likely an event is.</span></div>
  <div class="kv"><span class="k">Equally likely</span><span class="v">Outcomes with the same chance; the condition for P(E) = |E| / |S|.</span></div>
  <div class="kv"><span class="k">Relative frequency</span><span class="v">Times it occurred divided by the number of repetitions; tends to the probability for large n (law of large numbers).</span></div>
  <div class="kv"><span class="k">Axiom</span><span class="v">A required property of probability: P(S) = 1; 0 ≤ P ≤ 1; mutually exclusive events add directly.</span></div>
  <div class="kv"><span class="k">Complement A&#39;</span><span class="v">"A does not occur"; P(A&#39;) = 1 − P(A).</span></div>
  <div class="kv"><span class="k">Mutually exclusive</span><span class="v">Two events that cannot occur together: A ∩ B = ∅.</span></div>
  <div class="kv"><span class="k">Addition rule</span><span class="v">P(A ∪ B) = P(A) + P(B) − P(A ∩ B).</span></div>
  <div class="kv"><span class="k">Contingency (two-way) table</span><span class="v">A table of counts by two criteria; a cell = joint, a row/column total = marginal.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Probability has three interpretations (classical, frequency, subjective) but all obey three axioms: P(S) = 1; 0 ≤ P ≤ 1; mutually exclusive events add directly.</li>
  <li>The classical formula P(E) = |E| / |S| holds only for equally likely outcomes; otherwise add the probability of each outcome.</li>
  <li>P(A&#39;) = 1 − P(A); "at least one" = 1 − P("none"), never turn it into "exactly one".</li>
  <li>P(A ∪ B) = P(A) + P(B) − P(A ∩ B); for three events + − + (add singles, subtract pairs, add the triple); mutually exclusive events add directly.</li>
  <li>Two-way table: a cell is an intersection, row/column totals are marginal probabilities; "or" = add the distinct cells once each.</li>
  <li>Simulation shows frequency approaching probability for large n, but with no short-term "balancing"; every answer was checked with Python.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">🎲</span>
  <span class="lc-body"><span class="lc-title">Python — the random module</span><span class="lc-sub">Official documentation of random.seed, randint and random; used for simulations as in the 🐍 section.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Law_of_large_numbers" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Law of large numbers (Wikipedia)</span><span class="lc-sub">A rigorous statement of the law and its history from Bernoulli; read it after finishing Chapter 3.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Gambler%27s_fallacy" target="_blank" rel="noopener">
  <span class="lc-ico">🎰</span>
  <span class="lc-body"><span class="lc-title">Gambler&#39;s fallacy (Wikipedia)</span><span class="lc-sub">The gambler&#39;s fallacy, including the 1913 Monte Carlo episode.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — 8.2 Events, conditional probability and independence</span><span class="lc-sub">To go deeper with an ML angle: same foundation of events and probability, continuing into conditioning and independence.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT and FE papers with grading.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.4 · Montgomery mục 2.2 (diễn giải và tiên đề xác suất) + mục 2.3 (quy tắc cộng) — FLM Chương 2 (buổi 3–8)</span>
<h2>Xác suất là cách chia 100% khả năng cho các kết cục — và ba công cụ (biến cố bù, quy tắc cộng, đọc bảng) giải được mọi câu "hoặc" và "ít nhất một"</h2>
<p class="lead">Bài 2.3 dạy bạn liệt kê và đếm. Bài này biến số đếm thành <strong>xác suất</strong>: xác suất nghĩa là gì (cổ điển, tần suất, chủ quan), nó bắt buộc phải tuân theo 3 tiên đề nào, rồi từ ba tiên đề đó ta rút ra: <strong>P(A&#39;) = 1 − P(A)</strong>, <strong>quy tắc cộng</strong> cho 2 và 3 biến cố, và cách đọc xác suất từ <strong>bảng hai chiều</strong>. Học xong bạn làm được các câu có từ khoá "or" (hoặc), "at least one" (ít nhất một), "neither … nor" (không cái nào) — loại câu có mặt trong hầu hết đề Progress Test và Final Exam.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> giáo trình Montgomery &amp; Runger mục <strong>2.2</strong> (Interpretations and Axioms of Probability — diễn giải và tiên đề) và mục <strong>2.3</strong> (Addition Rules — quy tắc cộng) — FLM Chương 2 (buổi 3–8), CLO2. Ký hiệu theo Montgomery: biến cố bù viết <strong>A&#39;</strong>, xung khắc viết <strong>A ∩ B = ∅</strong>, xác suất viết <strong>P(A)</strong>. Bài trước: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">2.3 — Không gian mẫu, biến cố và đếm</a> (bạn cần: không gian mẫu S, hợp, giao, bù, xung khắc, phép đếm). Bài sau: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">2.5 — Xác suất có điều kiện</a>. Bài cũ cùng chương: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-xac-suat-co-ban">2.1 — Toàn bộ quy tắc xác suất</a> là bản tóm tắt công thức; bài này giảng <em>vì sao</em> các công thức đó đúng, và kiểm từng con số bằng Python.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<p>Nếu ký hiệu làm bạn ngại, đây là mọi ký hiệu mới của bài, kèm cách đọc thành lời. Cứ quay lại bảng này bất cứ lúc nào.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">P(A)</span><span class="v">đọc "P của A" — <strong>xác suất</strong> (probability) của biến cố A, một con số từ 0 đến 1.</span></div>
  <div class="kv"><span class="k">0 ≤ P(A) ≤ 1</span><span class="v">đọc "P(A) lớn hơn hoặc bằng 0 và nhỏ hơn hoặc bằng 1" — xác suất không bao giờ âm, không bao giờ vượt 1 (100%).</span></div>
  <div class="kv"><span class="k">A ∪ B</span><span class="v">đọc "A hợp B" — A <strong>hoặc</strong> B (hoặc cả hai) xảy ra. Từ khoá: or, either, at least one.</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">đọc "A giao B" — <strong>cả A lẫn B</strong> cùng xảy ra. Từ khoá: and, both.</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">đọc "A phẩy" hay "bù của A" — A <strong>không</strong> xảy ra. Từ khoá: not, none.</span></div>
  <div class="kv"><span class="k">∅</span><span class="v">đọc "tập rỗng" — không có phần tử nào. A ∩ B = ∅ nghĩa là A và B <strong>xung khắc</strong> (mutually exclusive): không thể cùng xảy ra.</span></div>
  <div class="kv"><span class="k">|E|</span><span class="v">đọc "số phần tử của E" — E chứa bao nhiêu kết cục (đã dùng ở bài 2.3).</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">đọc "xích-ma" — nghĩa là <strong>cộng hết lại</strong> các số theo sau nó.</span></div>
  <div class="kv"><span class="k">≈</span><span class="v">đọc "xấp xỉ bằng" — dùng khi đã làm tròn (thường 4 chữ số thập phân như đáp án đề thi).</span></div>
</div>

<h3>1. Xác suất nghĩa là gì? Ba cách hiểu</h3>
<p>Montgomery định nghĩa <strong>xác suất</strong> (probability) là con số dùng để đo khả năng xảy ra của một kết cục trong một thí nghiệm ngẫu nhiên (bài 2.3). Nhưng "khả năng" có ít nhất ba cách hiểu, và bạn nên biết cả ba vì mỗi cách dùng đúng ở một hoàn cảnh:</p>
<table>
<thead><tr><th>Cách hiểu</th><th>Ý chính</th><th>Ví dụ</th><th>Dùng khi / điểm yếu</th></tr></thead>
<tbody>
<tr><td><strong>Cổ điển</strong> (classical — các kết cục đồng khả năng, equally likely)</td><td>Chia đều 100% cho mọi kết cục; P(E) = số kết cục thuận lợi / tổng số kết cục</td><td>Gieo xúc xắc cân đối: mỗi mặt 1/6. Rút ngẫu nhiên một lá bài.</td><td>Dùng khi có lý do để tin các kết cục "ngang nhau" (đề thi hay ghi: <em>fair</em>, <em>at random</em>, <em>randomly selected</em>). Yếu: không dùng được khi các kết cục không ngang nhau.</td></tr>
<tr><td><strong>Tần suất</strong> (relative frequency)</td><td>Lặp thí nghiệm thật nhiều lần; tỉ lệ số lần xảy ra tiến dần tới một con số — đó là xác suất</td><td>Trong rất nhiều request tới API, tỉ lệ request lỗi 5xx ổn định quanh một con số</td><td>Dùng khi thí nghiệm lặp lại được. Cơ sở: luật số lớn (mục 1.2). Yếu: không dùng được cho sự kiện chỉ xảy ra một lần.</td></tr>
<tr><td><strong>Chủ quan</strong> (subjective — mức độ tin, degree of belief)</td><td>Xác suất là mức tin của một người vào một mệnh đề, dựa trên thông tin họ có</td><td>"Tôi tin 80% nhóm sẽ nộp đồ án SWP391 đúng hạn"</td><td>Dùng cho sự kiện không lặp lại được. Điểm yếu: mỗi người có thể cho một số khác nhau — nhưng số nào cũng <strong>phải tuân theo cùng 3 tiên đề</strong> ở mục 2.</td></tr>
</tbody>
</table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cổ điển</span><span class="lz-v">đếm: |E| / |S| khi các kết cục đồng khả năng</span></div>
  <div class="lz-layer"><span class="lz-k">Tần suất</span><span class="lz-v">đo: lặp n lần, tỉ lệ xảy ra → xác suất khi n lớn</span></div>
  <div class="lz-layer"><span class="lz-k">Chủ quan</span><span class="lz-v">tin: mức tin có cân nhắc thông tin</span></div>
  <div class="lz-layer"><span class="lz-k">Nền chung</span><span class="lz-v">3 tiên đề (mục 2) — mọi cách hiểu đều phải thoả, nên mọi công thức trong bài đúng cho cả ba</span></div>
</div>
<p>Đề thi MAS291 theo Montgomery gần như luôn dùng cách <strong>cổ điển</strong> (số kết cục đồng khả năng) hoặc cho sẵn xác suất. Cách tần suất xuất hiện khi đề cho bảng đếm ("trong 400 báo cáo lỗi…") — lúc đó ta coi tỉ lệ trong bảng là xác suất của việc chọn ngẫu nhiên một dòng.</p>

<h4>1.1 Xác suất cổ điển: công thức và điều kiện</h4>
<div class="formula"><span class="lbl">Xác suất cổ điển (kết cục đồng khả năng)</span>P(E) = |E| / |S| = (số kết cục trong E) / (tổng số kết cục)</div>
<ul>
  <li><strong>E</strong>: biến cố ta quan tâm (một tập con của S). <strong>S</strong>: không gian mẫu. <strong>|E|</strong>, <strong>|S|</strong>: số phần tử, đếm bằng kỹ thuật ở bài 2.3.</li>
  <li><strong>Điều kiện áp dụng:</strong> mọi kết cục của S phải <strong>đồng khả năng</strong>. Nếu không, công thức này cho đáp số sai. Ví dụ hai xúc xắc: 36 cặp (xanh, đỏ) đồng khả năng, nhưng 11 "tổng" từ 2 đến 12 thì không (tổng 7 có 6 cách, tổng 2 chỉ 1 cách).</li>
</ul>
<p><strong>Trực giác:</strong> có 100% khả năng chia cho |S| kết cục ngang nhau, mỗi kết cục nhận 1/|S|; biến cố E gồm |E| kết cục nên nhận |E| phần. Đó cũng là lý do bài 2.3 bắt bạn đếm cho kỹ.</p>
<p>Khi các kết cục <em>không</em> đồng khả năng, Montgomery dùng định nghĩa tổng quát hơn: gán cho mỗi kết cục một xác suất riêng rồi cộng:</p>
<div class="formula"><span class="lbl">Xác suất của biến cố = tổng xác suất các kết cục của nó</span>P(E) = Σ P(o)   (cộng theo mọi kết cục o thuộc E)</div>
<ul>
  <li><strong>o</strong>: một kết cục (outcome) bất kỳ nằm trong E. <strong>Σ</strong> đọc "xích-ma": cộng hết lại xác suất của từng kết cục o.</li>
  <li>Công thức cổ điển chính là trường hợp đặc biệt: mỗi kết cục có P(o) = 1/|S|, cộng |E| số như vậy được |E| / |S|.</li>
</ul>

<h4>1.2 Tần suất và luật số lớn</h4>
<p>Với cách hiểu tần suất, ta lặp thí nghiệm n lần, đếm số lần biến cố A xảy ra, gọi <em>tần suất tương đối</em> (relative frequency) là <strong>số lần A xảy ra / n</strong>. <strong>Luật số lớn</strong> (law of large numbers) nói: khi n càng lớn, tần suất này càng gần xác suất thật của A. Jacob Bernoulli công bố kết quả đầu tiên thuộc loại này trong cuốn <em>Ars Conjectandi</em>, in năm 1713. Bạn sẽ <em>thấy</em> hiện tượng này bằng mô phỏng ở mục 🐍.</p>
<p><strong>"Nếu… thì sao":</strong> luật số lớn nói về <em>tỉ lệ</em>, không nói số lần ngửa sẽ "bù" cho số lần sấp. Mô phỏng ở mục 🐍 cho thấy chênh lệch tuyệt đối (số ngửa − n/2) có thể <em>tăng</em> trong khi tỉ lệ vẫn tiến về 0.5.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Ra đỏ nhiều lần rồi, lần sau chắc ra đen" (ngụy biện người đánh bạc, gambler&#39;s fallacy).</strong> Đồng xu cân đối vừa ra 5 lần ngửa liên tiếp: lần thứ sáu vẫn 1/2 ngửa, 1/2 sấp — đồng xu không có "trí nhớ" (vì sao thì bài 2.6 về độc lập sẽ giải thích chặt chẽ). Theo bài "Gambler&#39;s fallacy" trên Wikipedia, tháng 8 năm 1913 ở sòng bạc Monte Carlo, bàn roulette ra màu đen liên tiếp 26 lần; nhiều người liên tục đặt cược "lần sau chắc ra đỏ" và thua nhiều tiền. Luật số lớn không hứa hẹn sự "bù trừ" trong ngắn hạn.</p></div>

<h3>2. Ba tiên đề của xác suất</h3>
<p>Tiên đề (axiom) là điều ta <em>đòi hỏi</em> mọi cách gán xác suất phải thoả; từ đó mọi công thức khác được chứng minh. Các tiên đề này gắn với tên nhà toán học Andrey Kolmogorov (cuốn sách năm 1933). Montgomery viết ba tiên đề như sau:</p>
<div class="formula"><span class="lbl">Tiên đề 1 — toàn bộ khả năng là 100%</span>P(S) = 1</div>
<div class="formula"><span class="lbl">Tiên đề 2 — xác suất nằm trong [0, 1]</span>0 ≤ P(E) ≤ 1  với mọi biến cố E</div>
<div class="formula"><span class="lbl">Tiên đề 3 — hai biến cố xung khắc thì cộng thẳng</span>Nếu E<sub>1</sub> ∩ E<sub>2</sub> = ∅ thì P(E<sub>1</sub> ∪ E<sub>2</sub>) = P(E<sub>1</sub>) + P(E<sub>2</sub>)</div>
<ul>
  <li><strong>S</strong>: không gian mẫu — "có một kết cục nào đó xảy ra" chắc chắn (100%). <strong>E, E<sub>1</sub>, E<sub>2</sub></strong>: các biến cố (tập con của S).</li>
  <li><strong>E<sub>1</sub> ∩ E<sub>2</sub> = ∅</strong>: xung khắc — không có kết cục nào thuộc cả hai biến cố.</li>
  <li><strong>Điều kiện của tiên đề 3:</strong> chỉ cộng thẳng được khi hai biến cố <em>xung khắc</em>. Không xung khắc thì phải dùng quy tắc cộng ở mục 4. Với nhiều biến cố đôi một xung khắc, quy tắc mở rộng tự nhiên: P(E<sub>1</sub> ∪ E<sub>2</sub> ∪ … ∪ E<sub>k</sub>) = P(E<sub>1</sub>) + P(E<sub>2</sub>) + … + P(E<sub>k</sub>).</li>
</ul>
<p><strong>Trực giác (chiếc bánh 100%):</strong> S là cả chiếc bánh nặng 1 kg (tiên đề 1). Mỗi miếng cắt ra nặng từ 0 đến 1 kg, không có miếng "nặng âm" (tiên đề 2). Hai miếng <em>không chồng lên nhau</em> thì tổng khối lượng bằng khối lượng hai miếng cộng lại (tiên đề 3). Mọi quy tắc xác suất thực chất là kế toán khối lượng trên chiếc bánh này.</p>

<h4>2.1 Những gì suy ra ngay từ ba tiên đề</h4>
<table>
<thead><tr><th>Hệ quả</th><th>Vì sao đúng (suy ra từ tiên đề)</th></tr></thead>
<tbody>
<tr><td>P(∅) = 0</td><td>S và ∅ xung khắc, S ∪ ∅ = S nên 1 = P(S) = P(S) + P(∅) = 1 + P(∅), suy ra P(∅) = 0.</td></tr>
<tr><td>P(A&#39;) = 1 − P(A)</td><td>A và A&#39; xung khắc và A ∪ A&#39; = S nên 1 = P(S) = P(A) + P(A&#39;) (mục 3).</td></tr>
<tr><td>A ⊆ B thì P(A) ≤ P(B)</td><td>B = A ∪ (B ∩ A&#39;), hai phần xung khắc, nên P(B) = P(A) + P(B ∩ A&#39;) ≥ P(A) vì P(B ∩ A&#39;) ≥ 0. "Miếng nhỏ nằm trong miếng to thì nhẹ hơn."</td></tr>
<tr><td>Một phép gán xác suất hợp lệ</td><td>Mọi xác suất ≥ 0, mỗi cái ≤ 1, và tổng xác suất mọi kết cục = 1. Thiếu một trong ba điều kiện là sai.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tổng bằng 1 là hợp lệ".</strong> Bộ (0.5, 0.3, 0.4, −0.2) có tổng đúng 1.0 nhưng có số âm, vi phạm tiên đề 2. Ngược lại bộ (0.3, 0.3, 0.3, 0.3) không âm nhưng tổng 1.2 vi phạm tiên đề 1. Kiểm đủ cả hai: <strong>không âm, mỗi số ≤ 1, tổng = 1</strong>. Mục 🐍 có hàm kiểm này, và câu 6 ở 🎯 thi đúng dạng đó.</p></div>

<h3>3. Biến cố bù và mẹo "ít nhất một"</h3>
<div class="formula"><span class="lbl">Quy tắc biến cố bù (complement rule)</span>P(A&#39;) = 1 − P(A)   hay   P(A) = 1 − P(A&#39;)</div>
<ul>
  <li><strong>A&#39;</strong>: biến cố bù của A — "A không xảy ra". <strong>P(A)</strong>: xác suất A. Hai số cộng lại luôn bằng 1 vì A và A&#39; xung khắc và hợp lại là cả S.</li>
  <li><strong>Điều kiện:</strong> không có điều kiện gì thêm — đúng với mọi biến cố. Nhưng nó chỉ <em>có ích</em> khi P(A&#39;) dễ tính hơn P(A).</li>
</ul>
<p><strong>Liên tưởng đời thường:</strong> cụm "ít nhất một" tương đương "có một hoặc nhiều" — rất nhiều trường hợp để đếm. Còn phần bù của nó chỉ có <em>một</em> trường hợp: "không có cái nào". Giống như kiểm tra "có ít nhất một test fail không?" bằng cách hỏi "tất cả test đều pass?" — một câu hỏi duy nhất.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận từ khoá</span><span class="lz-d">"at least one" (ít nhất một), "at least two"… hoặc "any" (có bất kỳ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết biến cố bù</span><span class="lz-d">Bù của "ít nhất một" là "không có cái nào" (none) — KHÔNG phải "đúng một".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính P(bù)</span><span class="lz-d">Đếm số kết cục không có cái nào rồi chia |S| (các kết cục đồng khả năng).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lấy 1 trừ đi</span><span class="lz-d">P(ít nhất một) = 1 − P(không có cái nào). Kiểm kết quả trong [0, 1].</span></div>
</div>
<table>
<thead><tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa</th><th>Biến cố bù là…</th></tr></thead>
<tbody>
<tr><td>at least one</td><td>ít nhất một</td><td>none (không có cái nào)</td></tr>
<tr><td>at most 5</td><td>nhiều nhất 5, tức ≤ 5</td><td>more than 5 (lớn hơn 5, tức ≥ 6 nếu là số nguyên)</td></tr>
<tr><td>at least 3</td><td>ít nhất 3, tức ≥ 3</td><td>fewer than 3 (ít hơn 3, tức ≤ 2)</td></tr>
<tr><td>neither … nor</td><td>không cái này cũng không cái kia</td><td>cái này hoặc cái kia (A ∪ B) — vậy P(neither) = 1 − P(A ∪ B)</td></tr>
<tr><td>complementary events</td><td>hai biến cố bù nhau</td><td>xung khắc <strong>và</strong> hợp lại là S, nên P cộng lại bằng 1</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ít nhất một" bù thành "đúng một".</strong> Với 3 xúc xắc, "không có mặt 6" là bù đúng; còn "đúng một mặt 6" chỉ là một phần của "ít nhất một" (còn "đúng hai", "đúng ba"). Cũng đừng cộng 3 × 1/6 = 0.5: các biến cố "xúc xắc k ra 6" <em>không</em> xung khắc (có thể ra 6 ở cả hai xúc xắc), cộng thẳng sẽ đếm trùng. Ví dụ 2 bên dưới làm rõ bằng số.</p></div>
<div class="callout warn"><strong>Góc kẻ xấu — OTP và xung khắc.</strong> Mã OTP 6 chữ số có 10<sup>6</sup> = 1,000,000 giá trị đồng khả năng. Kẻ tấn công thử k mã <em>khác nhau</em>: các biến cố "mã đúng là mã thử lần thứ i" đôi một xung khắc (mã đúng chỉ có một), mỗi biến cố có xác suất 1/10<sup>6</sup>, nên theo tiên đề 3 mở rộng, xác suất trúng sau k lần là k / 10<sup>6</sup>. Thử 5 lần: 5 phần triệu, nhỏ; nhưng nếu máy chủ cho thử không giới hạn thì k tiến tới 10<sup>6</sup> và xác suất tiến tới 1. Vì vậy hệ thống thật phải <strong>giới hạn số lần thử</strong> và khoá tạm; số trong mục 🐍 chương trình 3 cho thấy từng mốc. (Về nguồn tạo mã ngẫu nhiên: tài liệu MDN ghi <code>Math.random()</code> của JavaScript không an toàn mật mã; với OTP và token trên Node.js dùng module <code>crypto</code>, vd <code>crypto.randomInt</code>.)</div>

<h3>4. Quy tắc cộng cho hai biến cố</h3>
<p>Bài toán: đề cho P(A), P(B), P(A ∩ B) và hỏi P(A ∪ B) — "A hoặc B". Cộng P(A) + P(B) thì phần <em>giao</em> (vừa A vừa B) bị tính hai lần. Phải trừ đi một lần. Đây là suy luận từ tiên đề 3:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cắt A ∪ B thành 3 miếng không chồng nhau</div><div class="lz-nsub">chỉ A: A ∩ B&#39; · cả hai: A ∩ B · chỉ B: A&#39; ∩ B. Ba miếng đôi một xung khắc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Viết P(A) và P(B) theo các miếng</div><div class="lz-nsub">P(A) = P(chỉ A) + P(cả hai) · P(B) = P(chỉ B) + P(cả hai) (tiên đề 3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cộng hai đẳng thức</div><div class="lz-nsub">P(A) + P(B) = P(chỉ A) + P(chỉ B) + 2 · P(cả hai) = P(A ∪ B) + P(cả hai) — "miếng giữa" bị đếm hai lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển vế</div><div class="lz-nsub">P(A ∪ B) = P(A) + P(B) − P(A ∩ B).</div></div></div>
</div>
<div class="formula"><span class="lbl">Quy tắc cộng (addition rule) cho hai biến cố</span>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</div>
<ul>
  <li><strong>P(A ∪ B)</strong>: xác suất "A hoặc B (hoặc cả hai)". <strong>P(A ∩ B)</strong>: xác suất "cả A lẫn B". Dấu trừ để bỏ phần giao bị đếm hai lần.</li>
  <li><strong>Điều kiện:</strong> đúng với <em>mọi</em> cặp biến cố, không cần xung khắc hay độc lập.</li>
  <li><strong>Trường hợp đặc biệt — xung khắc:</strong> A ∩ B = ∅ nên P(A ∩ B) = 0 và công thức thu về <strong>P(A ∪ B) = P(A) + P(B)</strong> (chính là tiên đề 3).</li>
</ul>
<p><strong>"Nếu… thì sao":</strong> (a) Muốn biết "chỉ A" (A xảy ra, B không): P(A ∩ B&#39;) = P(A) − P(A ∩ B). (b) "Không cái nào": P(A&#39; ∩ B&#39;) = 1 − P(A ∪ B), vì A&#39; ∩ B&#39; = (A ∪ B)&#39; (luật De Morgan, bài 2.3). (c) Mẹo tự kiểm: nếu P(A) + P(B) &gt; 1 thì chắc chắn hai biến cố chồng nhau ít nhất P(A) + P(B) − 1, vì P(A ∪ B) không thể vượt 1; còn cộng thẳng mà ra số lớn hơn 1 thì chắc chắn sai.</p>
<p><strong>Ở công ty:</strong> đây chính là lý do truy vấn SQL "đếm user dùng tính năng A hoặc B" phải dùng <code>COUNT(DISTINCT user_id)</code> chứ không phải cộng hai số đếm: cộng hai số đếm sẽ đếm user dùng cả hai tính năng hai lần.</p>

<h3>5. Quy tắc cộng cho ba biến cố</h3>
<div class="formula"><span class="lbl">Quy tắc cộng cho ba biến cố</span>P(A ∪ B ∪ C) = P(A) + P(B) + P(C) − P(A ∩ B) − P(A ∩ C) − P(B ∩ C) + P(A ∩ B ∩ C)</div>
<ul>
  <li>Bốn nhóm số hạng: cộng 3 xác suất đơn, <strong>trừ</strong> 3 xác suất giao đôi, <strong>cộng lại</strong> 1 xác suất giao ba. Dấu đổi luân phiên + − +.</li>
  <li><strong>Điều kiện:</strong> đúng với mọi ba biến cố. Nếu A, B, C <strong>đôi một xung khắc</strong>, mọi giao đều là ∅ nên chỉ còn <strong>P(A ∪ B ∪ C) = P(A) + P(B) + P(C)</strong>.</li>
</ul>
<p><strong>Trực giác — mỗi vùng chỉ được đếm đúng 1 lần.</strong> Ba vòng tròn Venn chia S thành 8 vùng; xét các vùng bên trong ít nhất một vòng:</p>
<table>
<thead><tr><th>Vùng nằm trong…</th><th>Sau khi cộng P(A) + P(B) + P(C)</th><th>Sau khi trừ ba giao đôi</th><th>Sau khi cộng giao ba</th></tr></thead>
<tbody>
<tr><td>đúng 1 vòng</td><td>đếm 1 lần</td><td>1 lần</td><td><strong>1 lần</strong></td></tr>
<tr><td>đúng 2 vòng</td><td>đếm 2 lần (thừa 1)</td><td>2 − 1 = 1 lần</td><td><strong>1 lần</strong></td></tr>
<tr><td>cả 3 vòng</td><td>đếm 3 lần</td><td>3 − 3 = 0 lần (trừ quá tay)</td><td>0 + 1 = <strong>1 lần</strong></td></tr>
</tbody>
</table>
<p>Vùng ở giữa (cả 3) bị cộng 3 lần, rồi bị trừ 3 lần (nó nằm trong cả 3 giao đôi), nên phải cộng lại 1 lần cho đủ. Ví dụ 4 và chương trình 04 in đúng bảng này bằng số để bạn tự thấy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên số hạng cuối + P(A ∩ B ∩ C).</strong> Đề FE thường cho đủ 7 con số (3 đơn, 3 giao đôi, 1 giao ba). Người học hay làm "cộng ba, trừ ba" rồi dừng, ra số nhỏ hơn đáp án thật đúng bằng P(A ∩ B ∩ C). Cách tránh: kiểm bằng bảng ở trên — vùng giữa phải được đếm đúng 1 lần.</p></div>

<h3>6. Bảng hai chiều (contingency table): đọc xác suất từ bảng</h3>
<p><strong>Bảng hai chiều</strong> (contingency table, hay two-way table) xếp dữ liệu theo hai tiêu chí: hàng theo tiêu chí thứ nhất, cột theo tiêu chí thứ hai. Mỗi <strong>ô</strong> là số (hoặc tỉ lệ) quan sát thoả <em>cả hai</em> tiêu chí. Ví dụ (số giả định, 1000 lượt truy cập cuongthai.com):</p>
<table>
<thead><tr><th></th><th>Có đăng ký</th><th>Không đăng ký</th><th>Tổng hàng</th></tr></thead>
<tbody>
<tr><td><strong>Mobile</strong></td><td>90</td><td>510</td><td>600</td></tr>
<tr><td><strong>Desktop</strong></td><td>140</td><td>260</td><td>400</td></tr>
<tr><td><strong>Tổng cột</strong></td><td>230</td><td>770</td><td>1000</td></tr>
</tbody>
</table>
<p>Chọn ngẫu nhiên một lượt truy cập (mỗi lượt có cùng khả năng được chọn, nên dùng xác suất cổ điển với |S| = 1000):</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Xác suất đồng thời (joint) — một ô</span><span class="v">P(Mobile ∩ Đăng ký) = 90/1000 = 0.09. Đọc: ô giao giữa hàng Mobile và cột Có.</span></div>
  <div class="kv"><span class="k">Xác suất biên (marginal) — tổng hàng hoặc cột</span><span class="v">P(Mobile) = 600/1000 = 0.60; P(Đăng ký) = 230/1000 = 0.23. Gọi "biên" vì nằm ở lề bảng.</span></div>
  <div class="kv"><span class="k">"A hoặc B" — cộng các ô thuộc A hoặc B</span><span class="v">Ba ô: 90 + 510 + 140 = 740, P = 0.74. Hoặc dùng quy tắc cộng: 0.60 + 0.23 − 0.09 = 0.74.</span></div>
  <div class="kv"><span class="k">"Không cái nào" — ô còn lại</span><span class="v">P(Desktop ∩ Không đăng ký) = 260/1000 = 0.26 = 1 − 0.74.</span></div>
</div>
<p>Các ô của bảng đôi một xung khắc (mỗi lượt chỉ rơi vào một ô) và phủ hết S, nên xác suất mọi ô cộng lại bằng 1 — dùng để kiểm bảng. Mỗi hàng "Mobile" và "Desktop" xung khắc nhau: không lượt nào vừa Mobile vừa Desktop. Bảng này cũng là nền cho bài 2.5: "trong số khách Mobile, bao nhiêu phần đăng ký?" sẽ chỉ nhìn vào hàng Mobile.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đổi ra tỉ lệ</span><span class="lz-d">Chia mọi ô cho tổng cả bảng (ô góc dưới phải). Kiểm: các ô cộng lại bằng 1.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xác định hàng / cột / ô</span><span class="lz-d">"A và B" là một ô; "A" là cả hàng; "B" là cả cột.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">"Hoặc" = cộng các ô</span><span class="lz-d">Cộng các ô thuộc hàng A hoặc cột B (mỗi ô một lần), hoặc dùng quy tắc cộng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm bằng bù</span><span class="lz-d">1 − P(hoặc) phải bằng ô "không cái nào".</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy tổng hàng cộng tổng cột.</strong> 600 + 230 = 830 &gt; 740: ô Mobile ∩ Đăng ký (90) bị tính hai lần (nằm trong cả hàng lẫn cột). Với bảng, chỉ cần cộng <em>các ô khác nhau</em> thuộc biến cố, mỗi ô một lần; nếu dùng tổng hàng + tổng cột thì phải trừ ô giao.</p></div>

<h3>7. Chọn công thức nào? Cây quyết định cho dạng "cộng – bù"</h3>
<table>
<thead><tr><th>Đề nói…</th><th>Dạng</th><th>Công thức</th></tr></thead>
<tbody>
<tr><td>"A <strong>or</strong> B", "either A or B", "at least one of A, B"</td><td>hợp</td><td>P(A) + P(B) − P(A ∩ B)  (xung khắc: bỏ số hạng giao)</td></tr>
<tr><td>"A <strong>and</strong> B", "both"</td><td>giao</td><td>đọc từ ô bảng / đề cho sẵn; nếu biết P(hợp): P(A) + P(B) − P(A ∪ B)</td></tr>
<tr><td>"<strong>not</strong> A", "A does not occur"</td><td>bù</td><td>1 − P(A)</td></tr>
<tr><td>"<strong>neither</strong> A <strong>nor</strong> B", "none of"</td><td>bù của hợp</td><td>1 − P(A ∪ B)</td></tr>
<tr><td>"A but not B", "only A"</td><td>chỉ A</td><td>P(A) − P(A ∩ B)</td></tr>
<tr><td>"<strong>at least one</strong>" của nhiều thử nghiệm đồng khả năng</td><td>bù</td><td>1 − (số kết cục không có cái nào) / |S|</td></tr>
</tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đặt tên biến cố</span><span class="lz-d">Viết "A = …", "B = …" bằng lời và ký hiệu trước khi tính.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dịch từ khoá</span><span class="lz-d">or → ∪, and → ∩, not → &#39;, at least one → bù của "none".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn công thức</span><span class="lz-d">Theo bảng trên; hỏi: hai biến cố có xung khắc không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thay số, kiểm</span><span class="lz-d">Kết quả phải trong [0, 1] và hợp lý (P(A ∪ B) ≥ mỗi P(A), P(B)).</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 — Quy tắc cộng hai biến cố (dễ)</h4>
<p><strong>Đề:</strong> Lớp có 200 sinh viên; 120 biết Java, 90 biết Node.js, 50 biết cả hai (số giả định). Chọn ngẫu nhiên một sinh viên. Tính: (a) P(biết Java hoặc Node.js); (b) P(không biết cả hai); (c) P(chỉ biết Java).</p>
<p><strong>Nhận diện dạng:</strong> "or" → hợp, dùng quy tắc cộng; "không biết cả hai" (neither … nor) → bù của hợp; "chỉ" (only) → P(A) − P(A ∩ B). Gọi J = biết Java, N = biết Node.js.</p>
<p><strong>Thay số:</strong></p>
<p>P(J) = 120/200 = 0.60<br>P(N) = 90/200 = 0.45<br>P(J ∩ N) = 50/200 = 0.25<br>(a) P(J ∪ N) = 0.60 + 0.45 − 0.25 = <strong>0.8000</strong><br>(b) P(J&#39; ∩ N&#39;) = 1 − 0.80 = <strong>0.2000</strong><br>(c) P(J ∩ N&#39;) = 0.60 − 0.25 = <strong>0.3500</strong></p>
<p><strong>Kết luận:</strong> 80% sinh viên biết ít nhất một trong hai ngôn ngữ; 20% không biết cái nào. Nếu cộng thẳng 0.60 + 0.45 = 1.05 &gt; 1 — vô lý, chính là dấu hiệu quên trừ phần giao.</p>
<pre><code class="language-python"># Lớp 200 sinh viên, đánh số 0..199
tong = 200
java = set(range(0, 120))      # 120 người biết Java
node = set(range(70, 160))     # 90 người biết Node.js
ca_hai = java &amp; node           # giao: biết cả hai

p_java = len(java) / tong
p_node = len(node) / tong
p_ca_hai = len(ca_hai) / tong
print("P(Java) =", round(p_java, 4))
print("P(Node) =", round(p_node, 4))
print("P(Java và Node) =", round(p_ca_hai, 4))

# Quy tắc cộng
p_hop = p_java + p_node - p_ca_hai
print("P(Java hoặc Node) theo công thức =", round(p_hop, 4))
print("P(Java hoặc Node) đếm trực tiếp  =", round(len(java | node) / tong, 4))

# Quên trừ phần giao thì được số sai
print("Cộng thẳng (SAI) =", round(p_java + p_node, 4))

# Biến cố bù và 'chỉ một'
print("P(không biết cả hai) =", round(1 - p_hop, 4))
print("P(chỉ biết Java) =", round(p_java - p_ca_hai, 4))
</code></pre>
<div class="out">P(Java) = 0.6
P(Node) = 0.45
P(Java và Node) = 0.25
P(Java hoặc Node) theo công thức = 0.8
P(Java hoặc Node) đếm trực tiếp  = 0.8
Cộng thẳng (SAI) = 1.05
P(không biết cả hai) = 0.2
P(chỉ biết Java) = 0.35</div>

<h4>Ví dụ 2 — "Ít nhất một" bằng biến cố bù (vừa)</h4>
<p><strong>Đề:</strong> Gieo ba xúc xắc cân đối. Tính xác suất có <strong>ít nhất một</strong> mặt 6.</p>
<p><strong>Nhận diện dạng:</strong> "at least one" → bù. Các kết cục (bộ ba số) đồng khả năng nên dùng đếm.</p>
<p><strong>Thay số:</strong></p>
<p>|S| = 6 × 6 × 6 = 216 (quy tắc nhân, bài 2.3)<br>Biến cố bù "không có mặt 6": mỗi xúc xắc có 5 mặt khác 6, nên đếm 5 × 5 × 5 = 125<br>P(không có mặt 6) = 125/216<br>P(ít nhất một mặt 6) = 1 − 125/216 = 91/216 ≈ <strong>0.4213</strong></p>
<p><strong>Kiểm bằng đếm trực tiếp:</strong> đúng một mặt 6: 3 × 5 × 5 = 75; đúng hai mặt 6: 3 × 5 = 15; đúng ba mặt 6: 1; tổng 75 + 15 + 1 = 91. Khớp.</p>
<p><strong>Kết luận:</strong> khoảng 42%. Cộng thẳng 3 × 1/6 = 0.5 là SAI vì các biến cố "xúc xắc thứ k ra 6" chồng nhau (3 × 1/6 đếm kết cục có hai hoặc ba mặt 6 nhiều lần).</p>
<pre><code class="language-python">from itertools import product

# Gieo 3 xúc xắc: 6 x 6 x 6 = 216 kết cục đồng khả năng
S = list(product(range(1, 7), repeat=3))
khong_co_6 = [s for s in S if 6 not in s]
it_nhat_mot_6 = [s for s in S if 6 in s]

print("|S| =", len(S))
print("không có mặt 6 :", len(khong_co_6))
print("có ít nhất một mặt 6 :", len(it_nhat_mot_6))
print("P(ít nhất một mặt 6) đếm trực tiếp =", round(len(it_nhat_mot_6) / len(S), 4))
print("P(ít nhất một mặt 6) = 1 - P(không có) =", round(1 - len(khong_co_6) / len(S), 4))

# Cộng thẳng 3 lần 1/6 là SAI: các biến cố 'xúc xắc k ra 6' không xung khắc
print("Cộng thẳng 3 x 1/6 (SAI) =", round(3 / 6, 4))
</code></pre>
<div class="out">|S| = 216
không có mặt 6 : 125
có ít nhất một mặt 6 : 91
P(ít nhất một mặt 6) đếm trực tiếp = 0.4213
P(ít nhất một mặt 6) = 1 - P(không có) = 0.4213
Cộng thẳng 3 x 1/6 (SAI) = 0.5</div>

<h4>Ví dụ 3 — Bù trong bài "trùng ngày sinh" (khó hơn một chút)</h4>
<p><strong>Đề:</strong> Trong một lớp có n sinh viên, giả sử mỗi người sinh vào một trong 365 ngày, các ngày đồng khả năng (bỏ qua ngày 29/2 và sinh đôi). Tính xác suất có <strong>ít nhất hai</strong> người trùng ngày sinh khi (a) n = 3 (tính tay), (b) n = 30 (dùng máy).</p>
<p><strong>Nhận diện dạng:</strong> "at least two share" → bù là "mọi người đều khác ngày sinh". Đếm kết cục: mỗi người 365 lựa chọn, |S| = 365<sup>n</sup>.</p>
<p><strong>Thay số (n = 3):</strong></p>
<p>|S| = 365 × 365 × 365 = 365<sup>3</sup><br>Số cách 3 người có ngày sinh khác nhau: 365 × 364 × 363 (người đầu 365 lựa chọn, người thứ hai còn 364, người thứ ba còn 363)<br>P(khác nhau) = (365 × 364 × 363) / 365<sup>3</sup> ≈ 0.9918<br>P(có trùng) = 1 − 0.9918 ≈ <strong>0.0082</strong></p>
<p><strong>n = 30:</strong> tương tự P(khác nhau) = (365 × 364 × … × 336) / 365<sup>30</sup> ≈ 0.2937, nên P(có trùng) ≈ <strong>0.7063</strong>. Bất ngờ: chỉ 30 người mà xác suất trùng đã hơn 70%.</p>
<p><strong>Kết luận:</strong> bù biến "ít nhất hai người trùng" (rất nhiều trường hợp) thành "mọi người khác nhau" (một tích gọn). Đây là cùng ý tưởng với Ví dụ 2.</p>
<pre><code class="language-python">import math
import random

def p_trung(n, ngay=365):
    # P(ít nhất hai người trùng ngày sinh) = 1 - P(n ngày sinh đều khác nhau)
    khac_nhau = math.prod(ngay - k for k in range(n)) / ngay ** n
    return 1 - khac_nhau

print("Lớp 30 sinh viên:")
print("P(tất cả khác ngày sinh) =", round(1 - p_trung(30), 4))
print("P(ít nhất hai người trùng) =", round(p_trung(30), 4))

print("n  P(ít nhất hai người trùng)")
for n in (3, 5, 10, 20, 23, 30, 40, 50, 60):
    print(n, round(p_trung(n), 4))

# Mô phỏng để kiểm
random.seed(291)
so_lan = 20000
dem = 0
for _ in range(so_lan):
    ngay_sinh = [random.randrange(365) for _ in range(30)]
    if len(set(ngay_sinh)) &lt; 30:
        dem += 1
print("Mô phỏng lớp 30 người,", so_lan, "lần:", round(dem / so_lan, 4))
</code></pre>
<div class="out">Lớp 30 sinh viên:
P(tất cả khác ngày sinh) = 0.2937
P(ít nhất hai người trùng) = 0.7063
n  P(ít nhất hai người trùng)
3 0.0082
5 0.0271
10 0.1169
20 0.4114
23 0.5073
30 0.7063
40 0.8912
50 0.9704
60 0.9941
Mô phỏng lớp 30 người, 20000 lần: 0.6996</div>
<div class="callout warn"><strong>Góc kẻ xấu — "tấn công ngày sinh" (birthday attack).</strong> Cùng cấu trúc toán: nếu một hàm băm cho ra N giá trị đồng khả năng thì để có hai đầu vào trùng giá trị băm ("va chạm", collision) với xác suất đáng kể, ta không cần thử cỡ N mà chỉ cỡ √N. Vì vậy độ dài giá trị băm trong thiết kế bảo mật phải chọn dài hơn trực giác ban đầu. Nguyên lý này tương tự bài sinh nhật: 365 ngày mà 23 người đã xấp xỉ 50%.</div>

<h4>Ví dụ 4 — Ba biến cố, đề kiểu Final Exam (khó)</h4>
<p><strong>Đề:</strong> Hệ thống giám sát của một ứng dụng web có ba loại cảnh báo trong một đêm trực: A = có cảnh báo độ trễ cao, B = có cảnh báo lỗi 5xx, C = có cảnh báo CPU. Qua thống kê (số giả định): P(A) = 0.40, P(B) = 0.35, P(C) = 0.25, P(A ∩ B) = 0.15, P(A ∩ C) = 0.10, P(B ∩ C) = 0.05, P(A ∩ B ∩ C) = 0.03. Tính xác suất (a) có ít nhất một loại cảnh báo; (b) đêm trực hoàn toàn yên tĩnh (không loại nào).</p>
<p><strong>Nhận diện dạng:</strong> "at least one of three" → hợp ba biến cố, cho đủ 7 con số → quy tắc cộng ba biến cố; "yên tĩnh" → bù.</p>
<p><strong>Thay số:</strong></p>
<p>Cộng ba đơn: 0.40 + 0.35 + 0.25 = 1.00<br>Trừ ba giao đôi: 1.00 − (0.15 + 0.10 + 0.05) = 1.00 − 0.30 = 0.70<br>Cộng giao ba: 0.70 + 0.03 = <strong>0.7300</strong><br>(b) 1 − 0.73 = <strong>0.2700</strong></p>
<p><strong>Kiểm bằng các vùng:</strong> chỉ A = 0.18, chỉ B = 0.18, chỉ C = 0.13, A∩B (không C) = 0.12, A∩C (không B) = 0.07, B∩C (không A) = 0.02, cả ba = 0.03; cộng lại 0.73. Mọi vùng không âm nên số liệu của đề hợp lý.</p>
<p><strong>Kết luận:</strong> 73% đêm trực có ít nhất một cảnh báo; 27% đêm yên tĩnh. Chương trình cũng kiểm công thức bằng một xúc xắc với ba biến cố (chẵn, ≥ 4, bội của 3) và in bảng "mỗi kết cục được đếm mấy lần".</p>
<pre><code class="language-python">from fractions import Fraction

# Phần 1: số liệu đề cho
pA, pB, pC = 0.40, 0.35, 0.25
pAB, pAC, pBC = 0.15, 0.10, 0.05
pABC = 0.03
hop = pA + pB + pC - pAB - pAC - pBC + pABC
print("P(A hoặc B hoặc C) =", round(hop, 4))
print("P(không biến cố nào) =", round(1 - hop, 4))

# Phần 2: kiểm bằng một xúc xắc
S = {1, 2, 3, 4, 5, 6}
A = {2, 4, 6}   # chẵn
B = {4, 5, 6}   # từ 4 trở lên
C = {3, 6}      # bội của 3
P = lambda E: Fraction(len(E), len(S))
cong = P(A) + P(B) + P(C) - P(A &amp; B) - P(A &amp; C) - P(B &amp; C) + P(A &amp; B &amp; C)
print("Công thức 3 biến cố =", cong, "=", round(float(cong), 4))
print("Đếm trực tiếp A ∪ B ∪ C =", P(A | B | C), "=", round(float(P(A | B | C)), 4))

# Mỗi kết cục được tính mấy lần ở mỗi bước?
print("kết cục | P(A)+P(B)+P(C) | trừ các giao đôi | cộng giao ba")
for x in sorted(S):
    thuoc = [x in A, x in B, x in C]
    k = sum(thuoc)
    so_cap = k * (k - 1) // 2
    ba = 1 if k == 3 else 0
    print(x, "|", k, "|", k - so_cap, "|", k - so_cap + ba)
</code></pre>
<div class="out">P(A hoặc B hoặc C) = 0.73
P(không biến cố nào) = 0.27
Công thức 3 biến cố = 5/6 = 0.8333
Đếm trực tiếp A ∪ B ∪ C = 5/6 = 0.8333
kết cục | P(A)+P(B)+P(C) | trừ các giao đôi | cộng giao ba
1 | 0 | 0 | 0
2 | 1 | 1 | 1
3 | 1 | 1 | 1
4 | 2 | 1 | 1
5 | 1 | 1 | 1
6 | 3 | 0 | 1</div>

<h4>Ví dụ 5 — Đọc xác suất từ bảng hai chiều (vừa)</h4>
<p><strong>Đề:</strong> Bảng 1000 lượt truy cập ở mục 6 (số giả định). Chọn ngẫu nhiên một lượt. Tính: (a) P(Mobile ∩ Đăng ký); (b) P(Mobile ∪ Đăng ký); (c) P(không Mobile và không Đăng ký).</p>
<p><strong>Nhận diện dạng:</strong> đọc ô (giao), "or" → cộng ô hoặc quy tắc cộng, "neither" → bù.</p>
<p><strong>Thay số:</strong></p>
<p>(a) ô Mobile / Có = 90, P = 90/1000 = <strong>0.0900</strong><br>(b) P(Mobile) = 600/1000 = 0.60; P(Đăng ký) = 230/1000 = 0.23<br>P(Mobile ∪ Đăng ký) = 0.60 + 0.23 − 0.09 = <strong>0.7400</strong>; cộng ba ô: (90 + 510 + 140)/1000 = 0.74, khớp<br>(c) ô Desktop / Không = 260, P = 260/1000 = <strong>0.2600</strong> = 1 − 0.74</p>
<p><strong>Kết luận:</strong> khoảng một phần tư lượt truy cập vừa không dùng Mobile vừa không đăng ký.</p>
<pre><code class="language-python"># 1000 lượt truy cập (số giả định): hàng = thiết bị, cột = có đăng ký hay không
bang = {
    ("Mobile", "Có"): 90,
    ("Mobile", "Không"): 510,
    ("Desktop", "Có"): 140,
    ("Desktop", "Không"): 260,
}
tong = sum(bang.values())
print("Tổng =", tong)
print("Tổng các ô xác suất =", sum(v / tong for v in bang.values()))

so_mobile = bang[("Mobile", "Có")] + bang[("Mobile", "Không")]
so_co = bang[("Mobile", "Có")] + bang[("Desktop", "Có")]
print("P(Mobile) =", so_mobile / tong)
print("P(Đăng ký) =", so_co / tong)
print("P(Mobile và Đăng ký) =", bang[("Mobile", "Có")] / tong)

p_hop = so_mobile / tong + so_co / tong - bang[("Mobile", "Có")] / tong
print("P(Mobile hoặc Đăng ký) theo công thức =", round(p_hop, 4))
dem_hop = tong - bang[("Desktop", "Không")]
print("P(Mobile hoặc Đăng ký) đếm ba ô =", dem_hop / tong)
print("P(Desktop và Không) =", bang[("Desktop", "Không")] / tong)
print("1 - P(hoặc) =", round(1 - p_hop, 4))
</code></pre>
<div class="out">Tổng = 1000
Tổng các ô xác suất = 1.0
P(Mobile) = 0.6
P(Đăng ký) = 0.23
P(Mobile và Đăng ký) = 0.09
P(Mobile hoặc Đăng ký) theo công thức = 0.74
P(Mobile hoặc Đăng ký) đếm ba ô = 0.74
P(Desktop và Không) = 0.26
1 - P(hoặc) = 0.26</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu mỗi chương trình vào một tệp, chạy <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows). Chỉ dùng thư viện chuẩn. Ba chương trình dưới đây không còn là một ví dụ số nữa: chúng <em>chứng minh bằng thử mọi trường hợp</em> và <em>cho bạn thấy</em> luật số lớn.</p>

<h4>Chương trình 1 — Thử MỌI cặp biến cố để kiểm các tiên đề và quy tắc cộng</h4>
<p>Một không gian mẫu 4 kết cục <em>không</em> đồng khả năng (1/2, 1/4, 1/8, 1/8) có 2<sup>4</sup> = 16 biến cố, tức 16 × 16 = 256 cặp. Chương trình kiểm công thức bù và quy tắc cộng trên cả 256 cặp bằng phân số chính xác (<code>Fraction</code>, không sai số làm tròn), đếm xem "cộng thẳng" sai ở bao nhiêu cặp, và kiểm hàm "phép gán có hợp lệ không".</p>
<pre><code class="language-python">from fractions import Fraction
from itertools import combinations, chain

def hop_le(xs):
    # Kiểm hai tiên đề đầu: mỗi xác suất trong [0, 1] và tổng bằng 1
    return all(0 &lt;= x &lt;= 1 for x in xs) and sum(xs) == 1

print("Gán (0.1, 0.2, 0.3, 0.4) hợp lệ?", hop_le([Fraction(1, 10), Fraction(2, 10), Fraction(3, 10), Fraction(4, 10)]))
print("Gán (0.3, 0.3, 0.3, 0.3) hợp lệ?", hop_le([Fraction(3, 10)] * 4), "(tổng 1.2)")
print("Gán (0.5, 0.3, 0.4, -0.2) hợp lệ?", hop_le([Fraction(5, 10), Fraction(3, 10), Fraction(4, 10), Fraction(-2, 10)]), "(có số âm)")

# Không gian mẫu 4 kết cục, KHÔNG đồng khả năng
p = {"a": Fraction(1, 2), "b": Fraction(1, 4), "c": Fraction(1, 8), "d": Fraction(1, 8)}
S = frozenset(p)
P = lambda E: sum((p[x] for x in E), Fraction(0))

# Mọi biến cố = mọi tập con của S: có 2^4 = 16 biến cố
tat_ca = [frozenset(c) for c in chain.from_iterable(combinations(sorted(S), r) for r in range(5))]
print("Số biến cố =", len(tat_ca))
print("P(S) =", P(S), " P(rỗng) =", P(frozenset()))

dung_bu = all(P(S - A) == 1 - P(A) for A in tat_ca)
print("P(A') = 1 - P(A) đúng với cả", len(tat_ca), "biến cố?", dung_bu)

cap = [(A, B) for A in tat_ca for B in tat_ca]
dung_cong = all(P(A | B) == P(A) + P(B) - P(A &amp; B) for A, B in cap)
print("P(A hợp B) = P(A) + P(B) - P(A giao B) đúng với cả", len(cap), "cặp?", dung_cong)

xung_khac = [(A, B) for A, B in cap if not (A &amp; B)]
print("Số cặp xung khắc:", len(xung_khac), "- cộng thẳng đúng hết?", all(P(A | B) == P(A) + P(B) for A, B in xung_khac))

sai = [(A, B) for A, B in cap if P(A | B) != P(A) + P(B)]
print("Số cặp mà cộng thẳng cho kết quả SAI:", len(sai))
tran = [(A, B) for A, B in cap if P(A) + P(B) &gt; 1]
print("Số cặp mà cộng thẳng vượt quá 1:", len(tran))

# Tính đơn điệu: A là con của B thì P(A) &lt;= P(B)
print("A con của B =&gt; P(A) &lt;= P(B) luôn đúng?", all(P(A) &lt;= P(B) for A, B in cap if A &lt;= B))
</code></pre>
<div class="out">Gán (0.1, 0.2, 0.3, 0.4) hợp lệ? True
Gán (0.3, 0.3, 0.3, 0.3) hợp lệ? False (tổng 1.2)
Gán (0.5, 0.3, 0.4, -0.2) hợp lệ? False (có số âm)
Số biến cố = 16
P(S) = 1  P(rỗng) = 0
P(A') = 1 - P(A) đúng với cả 16 biến cố? True
P(A hợp B) = P(A) + P(B) - P(A giao B) đúng với cả 256 cặp? True
Số cặp xung khắc: 81 - cộng thẳng đúng hết? True
Số cặp mà cộng thẳng cho kết quả SAI: 175
Số cặp mà cộng thẳng vượt quá 1: 113
A con của B =&gt; P(A) &lt;= P(B) luôn đúng? True</div>
<p>Đọc kết quả: quy tắc cộng và quy tắc bù đúng với cả 256 cặp, 16 biến cố; trong 256 cặp, 81 cặp xung khắc (cộng thẳng đúng), còn 175 cặp cộng thẳng cho kết quả sai, trong đó 113 cặp cộng thẳng cho số lớn hơn 1 — loại số dễ nhận ra là sai.</p>

<h4>Chương trình 2 — Luật số lớn: thấy tần suất tiến dần tới xác suất</h4>
<p><code>random.seed(291)</code> cố định để ai chạy cũng ra đúng cùng số. Ta tung "đồng xu" 100,000 lần và in tần suất mặt ngửa ở các mốc n.</p>
<pre><code class="language-python">import random

random.seed(291)

print("Tung đồng xu cân đối: tần suất tương đối mặt ngửa")
print("n | số ngửa | tần suất | ngửa - n/2")
dem = 0
moc = [10, 100, 1000, 10000, 100000]
tren = {}
for i in range(1, 100001):
    if random.random() &lt; 0.5:
        dem += 1
    if i in moc:
        print(i, "|", dem, "|", round(dem / i, 4), "|", dem - i / 2)
        tren[i] = dem / i

print("Biểu đồ: mỗi # = 0.01, vạch | đánh dấu 0.5")
for n, f in tren.items():
    thanh = "#" * round(f / 0.01)
    print(str(n).rjust(6), thanh.ljust(50) + "| " + str(round(f, 4)))

print("Hai xúc xắc: P(tổng = 7) = 6/36 =", round(6 / 36, 4))
dem7 = 0
for i in range(1, 100001):
    if random.randint(1, 6) + random.randint(1, 6) == 7:
        dem7 += 1
    if i in (100, 1000, 10000, 100000):
        print(i, "lần:", round(dem7 / i, 4))

print("Ba xúc xắc: P(ít nhất một mặt 6) = 91/216 =", round(91 / 216, 4))
dem6 = 0
for i in range(1, 100001):
    if 6 in (random.randint(1, 6), random.randint(1, 6), random.randint(1, 6)):
        dem6 += 1
    if i in (100, 1000, 10000, 100000):
        print(i, "lần:", round(dem6 / i, 4))
</code></pre>
<div class="out">Tung đồng xu cân đối: tần suất tương đối mặt ngửa
n | số ngửa | tần suất | ngửa - n/2
10 | 3 | 0.3 | -2.0
100 | 47 | 0.47 | -3.0
1000 | 496 | 0.496 | -4.0
10000 | 4904 | 0.4904 | -96.0
100000 | 49835 | 0.4984 | -165.0
Biểu đồ: mỗi # = 0.01, vạch | đánh dấu 0.5
    10 ##############################                    | 0.3
   100 ###############################################   | 0.47
  1000 ##################################################| 0.496
 10000 ################################################# | 0.4904
100000 ##################################################| 0.4984
Hai xúc xắc: P(tổng = 7) = 6/36 = 0.1667
100 lần: 0.14
1000 lần: 0.168
10000 lần: 0.1674
100000 lần: 0.1663
Ba xúc xắc: P(ít nhất một mặt 6) = 91/216 = 0.4213
100 lần: 0.4
1000 lần: 0.435
10000 lần: 0.4312
100000 lần: 0.4217</div>
<p>Đọc kết quả: ở n = 10 tần suất 0.3 còn xa 0.5; n = 100,000 là 0.4984 — rất gần. Hai điều đáng chú ý. (1) Tần suất <em>không</em> tăng đều: n = 10,000 (0.4904) lại xa 0.5 hơn n = 1,000 (0.496). Luật số lớn là xu hướng khi n lớn, không phải một dãy đơn điệu. (2) Cột "ngửa − n/2" cho thấy chênh lệch tuyệt đối có lúc <em>tăng</em> (−4 rồi −96 rồi −165) trong khi tỉ lệ tiến về 0.5: đúng như mục 1.2 đã nói, đồng xu không "bù" số lần. Với hai xúc xắc, P(tổng = 7) = 6/36 ≈ 0.1667 và mô phỏng 100,000 lần cho 0.1663; với ba xúc xắc, 91/216 ≈ 0.4213 và mô phỏng 0.4217 — khớp ví dụ 2.</p>

<h4>Chương trình 3 — OTP: xung khắc nhiều biến cố</h4>
<pre><code class="language-python"># OTP 6 chữ số: 10^6 = 1,000,000 mã có thể, đồng khả năng
tong = 10 ** 6
print("P(đoán đúng ngay lần 1) =", format(1 / tong, ".6f"))

# Mỗi lần đoán một mã KHÁC nhau =&gt; các biến cố 'đúng ở lần k' xung khắc =&gt; cộng thẳng
print("lần đoán | P(trúng trong số lần đó)")
for k in (1, 5, 100, 1000, 100000, 1000000):
    print(k, "|", format(k / tong, ".6f"))

# Kiểm bằng vét cạn trên OTP 3 chữ số: kẻ tấn công thử 5 mã khác nhau
doan = [100, 200, 300, 417, 999]
so_ma_bi_bat = sum(1 for ma in range(1000) if ma in doan)
print("OTP 3 chữ số, thử 5 mã khác nhau: P =", so_ma_bi_bat / 1000, "(= 5/1000)")
</code></pre>
<div class="out">P(đoán đúng ngay lần 1) = 0.000001
lần đoán | P(trúng trong số lần đó)
1 | 0.000001
5 | 0.000005
100 | 0.000100
1000 | 0.001000
100000 | 0.100000
1000000 | 1.000000
OTP 3 chữ số, thử 5 mã khác nhau: P = 0.005 (= 5/1000)</div>
<p>Đọc kết quả: xác suất trúng tăng <em>tuyến tính</em> theo số mã thử (k / 10<sup>6</sup>) vì các biến cố "trúng ở lần thứ i" xung khắc, nên chỉ cộng thẳng. Thử 100,000 mã khác nhau là 10% — vì thế giới hạn số lần thử là bắt buộc.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong Progress Test / Final Exam:</strong></p>
<ul>
  <li><strong>Quy tắc cộng từ phần trăm khảo sát</strong>: cho P(A), P(B), P(A ∩ B) hỏi P(A ∪ B) ("either … or"); hoặc ngược lại cho P(A ∪ B) hỏi P(A ∩ B) ("both").</li>
  <li><strong>Đọc bảng hai chiều</strong>: bảng tỉ lệ hoặc số đếm, hỏi xác suất một ô, một hàng, hoặc "hoặc".</li>
  <li><strong>Xung khắc và bù</strong>: cho ba biến cố đôi một xung khắc hỏi P(A&#39; ∩ B&#39; ∩ C&#39;) hoặc P[(A ∪ B) ∩ C]; cho "mutually exclusive and complementary events" rồi tính xác suất qua biến cố khác.</li>
  <li><strong>Đếm kết cục đồng khả năng</strong>: xúc xắc, đồng xu ("what is the probability of at least one head…", "a number at most 5"); thường phối với bài 2.3.</li>
  <li><strong>Khái niệm</strong>: định nghĩa không gian mẫu, mô tả biến cố, phép gán xác suất nào hợp lệ.</li>
</ul>
<p>Phương án nhiễu thường là kết quả của đúng một lỗi: quên trừ giao, trừ giao hai lần, lấy luôn phần bù, nhân thay vì cộng. Dưới đây là 7 câu kiểu đề thật (số khác đề thật), mọi đáp số kiểm bằng <code>chay/mas291-d2-4-quy-tac-cong-bu/09-de.py</code>.</p>

<p><strong>Câu 1.</strong> In a survey of developers, 48% use VS Code, 37% use IntelliJ and 12% use both. What is the probability that a randomly selected developer uses VS Code or IntelliJ (or both)?<br>A. 0.85 · B. 0.61 · C. 0.73 · D. 0.27</p>
<p><strong>Đáp án: C.</strong> P = 0.48 + 0.37 − 0.12 = <strong>0.73</strong>. A (0.85) quên trừ phần giao; B (0.61) trừ phần giao hai lần (0.85 − 2 × 0.12); D (0.27) là phần bù 1 − 0.73 — "không dùng cả hai". Hấp dẫn vì mỗi lỗi chỉ lệch một bước.</p>

<p><strong>Câu 2.</strong> For events A and B, P(A) = 0.60, P(B) = 0.50 and P(A ∪ B) = 0.85. Find P(A ∩ B).<br>A. 0.15 · B. 0.25 · C. 0.35 · D. 1.10</p>
<p><strong>Đáp án: B.</strong> Từ quy tắc cộng: P(A ∩ B) = P(A) + P(B) − P(A ∪ B) = 1.10 − 0.85 = <strong>0.25</strong>. A (0.15) là 1 − P(A ∪ B) (phần bù, "không cái nào"); C (0.35) là 0.60 − 0.25 (chỉ A); D (1.10) là P(A) + P(B) — vượt 1, tự nó đã vô lý.</p>

<p><strong>Câu 3.</strong> A fair six-sided die is rolled four times. What is the probability of getting at least one six?<br>A. 0.5177 · B. 0.6667 · C. 0.4823 · D. 0.9992</p>
<p><strong>Đáp án: A.</strong> |S| = 6<sup>4</sup> = 1296; không có mặt 6: 5<sup>4</sup> = 625; P = 1 − 625/1296 = 671/1296 ≈ <strong>0.5177</strong>. B (0.6667) là 4 × 1/6 — cộng thẳng các biến cố chồng nhau; C (0.4823) là 625/1296 — chỉ tính phần bù mà quên "1 −"; D (0.9992) là 1 − (1/6)<sup>4</sup> — lấy nhầm bù là "cả bốn lần đều ra 6".</p>

<p><strong>Câu 4.</strong> Suppose A, B and C are mutually exclusive events with P(A) = 0.10, P(B) = 0.30 and P(C) = 0.35. Find P(A&#39; ∩ B&#39; ∩ C&#39;).<br>A. 0.75 · B. 0.00 · C. 0.4095 · D. 0.25</p>
<p><strong>Đáp án: D.</strong> A&#39; ∩ B&#39; ∩ C&#39; = (A ∪ B ∪ C)&#39; (De Morgan). Xung khắc nên P(A ∪ B ∪ C) = 0.10 + 0.30 + 0.35 = 0.75, và đáp số = 1 − 0.75 = <strong>0.25</strong>. A (0.75) là P(hợp), chưa lấy bù; B (0.00) nhầm "xung khắc nên giao bằng 0" — nhưng đây là giao của các <em>bù</em>, không phải giao của A, B, C; C (0.4095) là 0.90 × 0.70 × 0.65 — nhân các bù, chỉ đúng khi độc lập (bài 2.6), còn xung khắc khác độc lập.</p>

<p><strong>Câu 5.</strong> A table classifies 400 bug reports by module and severity. Frontend: Low 60, Medium 50, High 10. Backend: Low 70, Medium 130, High 80. A report is chosen at random. What is the probability it is a Backend report or has High severity?<br>A. 0.925 · B. 0.725 · C. 0.275 · D. 0.200</p>
<p><strong>Đáp án: B.</strong> Backend: 70 + 130 + 80 = 280; High: 10 + 80 = 90; giao (Backend ∩ High) = 80. P = (280 + 90 − 80)/400 = 290/400 = <strong>0.725</strong>. A (0.925) cộng tổng hàng với tổng cột mà quên trừ ô giao (370/400); C (0.275) là phần bù (Frontend không High: 110/400); D (0.200) chỉ là ô giao 80/400.</p>

<p><strong>Câu 6.</strong> Which assignment of probabilities to the four outcomes of a sample space is valid?<br>A. (0.40, 0.30, 0.20, 0.20) · B. (0.50, 0.30, 0.40, −0.20) · C. (0.35, 0.30, 0.20, 0.15) · D. (0.10, 0.20, 0.30, 0.30)</p>
<p><strong>Đáp án: C.</strong> Không số âm, mỗi số ≤ 1, tổng 0.35 + 0.30 + 0.20 + 0.15 = 1.00. A tổng 1.10; D tổng 0.90; B tổng đúng 1.00 nhưng có −0.20 vi phạm tiên đề 2 — bẫy hấp dẫn nhất vì ai chỉ cộng tổng sẽ chọn B.</p>

<p><strong>Câu 7.</strong> Suppose A, B and C are pairwise mutually exclusive events with P(A) = 0.20, P(B) = 0.30 and P(C) = 0.40. Find P[(A ∪ B) ∩ C].<br>A. 0.00 · B. 0.50 · C. 0.90 · D. 0.40</p>
<p><strong>Đáp án: A.</strong> Đôi một xung khắc nghĩa là không kết cục nào thuộc hai biến cố cùng lúc, nên A ∩ C = ∅ và B ∩ C = ∅. Phân phối: (A ∪ B) ∩ C = (A ∩ C) ∪ (B ∩ C) = ∅ ∪ ∅ = ∅, vậy P = <strong>0</strong>. B (0.50) là P(A ∪ B) — phần này không hề giao với C; C (0.90) là P(A) + P(B) + P(C), cộng hết vì lẫn "∪" với "∩"; D (0.40) là P(C), tưởng nhầm C nằm trong A ∪ B. Bẫy ngược với câu 4: ở đây giao của chính các biến cố (không phải giao của các bù) xung khắc thì rỗng.</p>
<p><strong>Nếu B và C không chỉ xung khắc mà còn bù nhau thì sao?</strong> Khi đó B ∪ C = S và B ∩ C = ∅, nên P(B) + P(C) = 1. Ví dụ: P(B) = 0.35 ⇒ P(C) = 0.65. Chỉ xung khắc thì mới có P(B) + P(C) ≤ 1 (câu 7: 0.30 + 0.40 = 0.70); "bù nhau" là điều kiện thêm để tổng đúng bằng 1.</p>

<p><strong>(c) Mẹo làm nhanh và cách tự kiểm đáp số:</strong></p>
<ul>
  <li>Xác suất phải trong [0, 1]: ra số âm hoặc lớn hơn 1 là sai ngay (câu 2 phương án D).</li>
  <li>P(A ∪ B) ≥ max(P(A), P(B)) và ≤ P(A) + P(B). P(A ∩ B) ≤ min(P(A), P(B)).</li>
  <li>Đã có "or" mà đề cho số giao: trừ giao đúng <em>một</em> lần.</li>
  <li>Thấy "ít nhất một": viết ngay "1 −" rồi tính "không có cái nào".</li>
  <li>Kiểm bằng bù: P(hợp) + P(neither) phải bằng 1; các ô của bảng cộng lại bằng 1.</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> quên trừ giao; trừ giao hai lần; nhầm xung khắc với độc lập (nhân thay vì cộng); bù của "ít nhất một" thành "đúng một"; kiểm phép gán chỉ bằng tổng; đọc "neither … nor" thành "or".</p>
<p>Muốn luyện thêm đề thật: <a href="/exam?course=MAS291">Phòng thi MAS291</a> (đề PT và FE).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đếm người dùng "A hoặc B" bằng SQL:</strong> khi phân tích tính năng, <code>COUNT(DISTINCT user_id) ... WHERE dung_a OR dung_b</code> = |A| + |B| − |A ∩ B|. Cộng hai số đếm riêng sẽ đếm trùng. (Số liệu trong ví dụ đều là số giả định.)</li>
  <li><strong>Bảng hai chiều = PivotTable / crosstab:</strong> trong Excel dùng PivotTable (kéo "thiết bị" vào hàng, "đã đăng ký" vào cột, "Count" vào giá trị); trong Python dùng <code>pandas.crosstab</code> (nếu có pandas); trong SQL dùng <code>GROUP BY</code> hai cột. Chia cho tổng để ra tỉ lệ.</li>
  <li><strong>Cảnh báo chồng nhau:</strong> khi ba loại cảnh báo (độ trễ, 5xx, CPU) thường nổ cùng lúc, tổng số cảnh báo lớn hơn số <em>sự cố</em> thật; muốn số sự cố phải gộp theo quy tắc cộng (hoặc đếm DISTINCT theo mã sự cố).</li>
  <li><strong>"Ít nhất một lần lỗi":</strong> khi thiết kế cơ chế thử lại (retry), xác suất "ít nhất một lần thành công" tính bằng 1 − P(mọi lần đều thất bại); nhớ rằng phép nhân các xác suất thất bại chỉ đúng khi các lần thử độc lập — điều bài 2.6 sẽ dạy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Hai tính năng, 60% người dùng dùng A, 45% dùng B, 25% dùng cả hai. Bao nhiêu phần trăm dùng ít nhất một?"</strong> Trả lời: 60 + 45 − 25 = 80%; nói thêm "trừ giao để không đếm đôi" và, trong SQL, sẽ dùng COUNT DISTINCT.</li>
  <li><strong>"Tại sao không cộng thẳng xác suất của hai sự kiện?"</strong> Trả lời: chỉ cộng thẳng khi xung khắc; nếu chồng nhau, phần chồng bị đếm hai lần, và có thể ra tổng vượt 1 — dấu hiệu của sai.</li>
  <li><strong>"Lớp 30 người, khả năng hai người trùng sinh nhật?"</strong> Trả lời: dùng bù — 1 trừ xác suất 30 ngày sinh đều khác nhau = 1 − (365 × 364 × … × 336)/365<sup>30</sup> ≈ 0.7063; đây cũng là lý do va chạm băm xảy ra sớm hơn trực giác.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p>Bốn ý ngắn, kiểm trong <code>11-nang-cao.py</code>:</p>
<ul>
  <li><strong>Chặn trên (union bound, bất đẳng thức Boole):</strong> P(A ∪ B) ≤ P(A) + P(B), vì P(A ∩ B) ≥ 0. Dùng để "ước lượng an toàn" khi không biết phần giao.</li>
  <li><strong>Chặn dưới của giao:</strong> P(A ∩ B) ≥ P(A) + P(B) − 1, vì P(A ∪ B) ≤ 1. Với P(A) = 0.6, P(B) = 0.7 thì giao ít nhất 0.3.</li>
  <li><strong>Xấp xỉ bài sinh nhật:</strong> P(trùng) ≈ 1 − e<sup>−n(n−1)/(2 × 365)</sup>. Với n = 23: 0.5073 (đúng) và 0.5 (xấp xỉ).</li>
  <li><strong>Cộng – trừ tổng quát cho n biến cố:</strong> cộng các xác suất đơn, trừ các giao đôi, cộng các giao ba, trừ các giao bốn… luân phiên dấu. Chương trình kiểm với 4 tập số.</li>
</ul>
<pre><code class="language-python">import math
from itertools import combinations

# 1. Chặn trên (union bound): P(A hợp B) &lt;= P(A) + P(B)
pA, pB = 0.6, 0.7
print("P(A) + P(B) =", round(pA + pB, 4), "&gt; 1, nên chỉ là chặn trên, không phải xác suất")

# 2. Chặn dưới của giao: P(A giao B) &gt;= P(A) + P(B) - 1
print("P(A giao B) &gt;=", round(pA + pB - 1, 4), "(vì P(A hợp B) không vượt quá 1)")

# 3. Xấp xỉ bài sinh nhật: 1 - exp(-n(n-1) / (2 x 365))
def chinh_xac(n):
    return 1 - math.prod(365 - k for k in range(n)) / 365 ** n

def xap_xi(n):
    return 1 - math.exp(-n * (n - 1) / (2 * 365))

print("n | chính xác | xấp xỉ")
for n in (10, 23, 30, 50):
    print(n, "|", round(chinh_xac(n), 4), "|", round(xap_xi(n), 4))

# 4. Cộng - trừ cho 4 tập (vét cạn)
A = [set(range(0, 12)), set(range(8, 20)), set(range(15, 28)), set(range(5, 25, 2))]
tong_cd = 0
for k in range(1, 5):
    dau = 1 if k % 2 == 1 else -1
    for nhom in combinations(A, k):
        tong_cd += dau * len(set.intersection(*nhom))
print("Cộng - trừ cho 4 tập =", tong_cd, "| hợp đếm trực tiếp =", len(set.union(*A)))
</code></pre>
<div class="out">P(A) + P(B) = 1.3 &gt; 1, nên chỉ là chặn trên, không phải xác suất
P(A giao B) &gt;= 0.3 (vì P(A hợp B) không vượt quá 1)
n | chính xác | xấp xỉ
10 | 0.1169 | 0.116
23 | 0.5073 | 0.5
30 | 0.7063 | 0.6963
50 | 0.9704 | 0.9651
Cộng - trừ cho 4 tập = 28 | hợp đếm trực tiếp = 28</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lớp 80 sinh viên: 48 biết Node.js, 36 biết Java, 20 biết cả hai (số giả định). Tính tay trên giấy: P(biết ít nhất một), P(không biết cái nào), P(chỉ biết Java).</li>
<li>Gieo 5 xúc xắc cân đối. Tính tay xác suất có ít nhất một mặt 6 bằng biến cố bù. Trước khi tính, đoán xem lớn hơn hay nhỏ hơn 0.5.</li>
<li>Viết chương trình Python mô phỏng bài 2 với <code>random.seed(291)</code>, 100,000 lần (dùng <code>random.randint(1, 6)</code> và hàm <code>any</code>), so với đáp số tính tay.</li>
<li>Tự vẽ bảng hai chiều 2 × 2 cho dữ liệu của bạn (vd "dùng ChatGPT để học / không" × "đã đậu / chưa đậu môn trước" của 20 bạn trong lớp), đổi ra tỉ lệ rồi tính P(hoặc) bằng hai cách.</li>
</ol>
<p><strong>Đạt khi:</strong> bài 1 ra 0.8, 0.2, 0.2; bài 2 ra 0.5981; chương trình bài 3 in 0.5991 với seed 291 (gần đáp số tính tay); bài 4 hai cách cho cùng kết quả. Đối chiếu ba bài đầu với output dưới đây (chỉ xem sau khi đã tự làm).</p></div>
<div class="out">Bài 1: P(ít nhất một) = 0.8
Bài 1: P(không biết cả hai) = 0.2
Bài 1: P(chỉ Java) = 0.2
Bài 2: 1 - (5/6)^5 = 0.5981
Bài 3: mô phỏng = 0.5991</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Probability (xác suất)</span><span class="v">Số từ 0 đến 1 đo khả năng xảy ra của một biến cố.</span></div>
  <div class="kv"><span class="k">Equally likely (đồng khả năng)</span><span class="v">Các kết cục có cùng khả năng; điều kiện để dùng P(E) = |E| / |S|.</span></div>
  <div class="kv"><span class="k">Relative frequency (tần suất tương đối)</span><span class="v">Số lần xảy ra chia cho số lần lặp; tiến tới xác suất khi n lớn (luật số lớn).</span></div>
  <div class="kv"><span class="k">Axiom (tiên đề)</span><span class="v">Điều kiện bắt buộc của xác suất: P(S) = 1; 0 ≤ P ≤ 1; xung khắc thì cộng thẳng.</span></div>
  <div class="kv"><span class="k">Complement (biến cố bù) A&#39;</span><span class="v">"A không xảy ra"; P(A&#39;) = 1 − P(A).</span></div>
  <div class="kv"><span class="k">Mutually exclusive (xung khắc)</span><span class="v">Hai biến cố không thể cùng xảy ra: A ∩ B = ∅.</span></div>
  <div class="kv"><span class="k">Addition rule (quy tắc cộng)</span><span class="v">P(A ∪ B) = P(A) + P(B) − P(A ∩ B).</span></div>
  <div class="kv"><span class="k">Contingency table (bảng hai chiều)</span><span class="v">Bảng đếm theo hai tiêu chí; ô = đồng thời, tổng hàng/cột = biên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Xác suất có ba cách hiểu (cổ điển, tần suất, chủ quan) nhưng cùng tuân theo ba tiên đề: P(S) = 1; 0 ≤ P ≤ 1; xung khắc thì cộng thẳng.</li>
  <li>Công thức cổ điển P(E) = |E| / |S| chỉ đúng khi các kết cục đồng khả năng; nếu không, cộng xác suất từng kết cục.</li>
  <li>P(A&#39;) = 1 − P(A); "ít nhất một" = 1 − P("không có cái nào"), tuyệt đối không bù thành "đúng một".</li>
  <li>P(A ∪ B) = P(A) + P(B) − P(A ∩ B); ba biến cố thì + − + (cộng đơn, trừ giao đôi, cộng giao ba); xung khắc thì cộng thẳng.</li>
  <li>Bảng hai chiều: ô là giao, tổng hàng/cột là xác suất biên; "hoặc" = cộng các ô khác nhau một lần.</li>
  <li>Mô phỏng cho thấy tần suất tiến tới xác suất khi n lớn, nhưng không có "bù trừ" trong ngắn hạn; mọi đáp số đã kiểm bằng Python.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">🎲</span>
  <span class="lc-body"><span class="lc-title">Python — module random</span><span class="lc-sub">Tài liệu chính thức của random.seed, randint, random; dùng để mô phỏng như mục 🐍.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Law_of_large_numbers" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Law of large numbers (Wikipedia)</span><span class="lc-sub">Phát biểu chặt chẽ luật số lớn và lịch sử từ Bernoulli; đọc sau khi học xong Chương 3.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Gambler%27s_fallacy" target="_blank" rel="noopener">
  <span class="lc-ico">🎰</span>
  <span class="lc-body"><span class="lc-title">Gambler&#39;s fallacy (Wikipedia)</span><span class="lc-sub">Ngụy biện người đánh bạc, kể cả vụ Monte Carlo năm 1913.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — 8.2 Biến cố, xác suất có điều kiện và độc lập</span><span class="lc-sub">Muốn học sâu và theo hướng ML: cùng nền biến cố và xác suất, đi tiếp sang điều kiện và độc lập.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT và FE thật có chấm điểm.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Conditional probability, the multiplication rule and total probability|||2.5 — Xác suất có điều kiện, quy tắc nhân và xác suất toàn phần",
      slug: "mas291-d2-5-dieu-kien-toan-phan",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Xác suất có điều kiện như thu hẹp không gian mẫu, đọc bảng hai chiều, quy tắc nhân và rút không hoàn lại, xác suất toàn phần cho dây chuyền nhiều máy, bẫy P(A|B) khác P(B|A).",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.5 · Montgomery Section 2.4 (Conditional Probability) + Section 2.5 (Multiplication and Total Probability Rules) — FLM Chapter 2 (sessions 3–8)</span>
<h2>Once you know something, probability changes: conditional probability "shrinks" the sample space, the multiplication rule walks down a tree, total probability adds the branches back together</h2>
<p class="lead">Lesson 2.4 taught you to add and to take complements. This lesson teaches three tools for working with <strong>information you already have</strong>: <strong>P(B | A)</strong> — the probability of B <em>given</em> that A has happened; the <strong>multiplication rule</strong> for "A then B" (especially when drawing <em>without replacement</em>); and <strong>total probability</strong> for the overall chance when items come from several machines or shifts. When you finish you can read questions with the keywords "given that", "without replacement", "randomly selected from the output of…", and avoid the number-one trap of the chapter: <strong>P(A | B) ≠ P(B | A)</strong>.</p>

<div class="callout ok"><strong>This part corresponds to:</strong> Montgomery &amp; Runger Section <strong>2.4</strong> (Conditional Probability) and Section <strong>2.5</strong> (Multiplication and Total Probability Rules) in the FLM numbering; some later printings of the textbook number sections one place differently, so recognise the section by its <em>name</em> — FLM Chapter 2 (sessions 3–8), CLO2. Notation follows Montgomery: <strong>P(B | A)</strong>, complement <strong>A&#39;</strong>, intersection <strong>A ∩ B</strong>. Previous lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">Lesson 2.4 — the addition rule and complements</a> (you need: P(A ∪ B), P(A&#39;), two-way tables). Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">Lesson 2.6 — independence</a> (when knowing A does <em>not</em> change the probability of B) and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">Lesson 2.7 — Bayes in depth</a> (turning P(B | A) into P(A | B)). The older lesson in this chapter, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bayes">Lesson 2.2 — conditional probability, total probability &amp; Bayes</a>, is a formula summary; this lesson explains <em>why</em> they hold and checks every number with Python.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">P(B | A)</span><span class="v">read "P of B <strong>given A</strong>" — the probability that B happens <em>in the situation where</em> A has already happened. The vertical bar "|" reads "given that".</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">"A intersect B" — both A and B happen (keywords: and, both).</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">"A prime" — the complement; A does not happen.</span></div>
  <div class="kv"><span class="k">E<sub>1</sub>, E<sub>2</sub>, …, E<sub>k</sub></span><span class="v">read "E one, E two, …, E k" — a list of k events (here "k machines" or "k shifts"). The small subscript is the index.</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">"sigma" — add everything that follows. Σ P(B | E<sub>i</sub>) P(E<sub>i</sub>) means: for each i = 1, 2, …, k compute P(B | E<sub>i</sub>) × P(E<sub>i</sub>) and add them up.</span></div>
  <div class="kv"><span class="k">P(A) &gt; 0</span><span class="v">"P(A) is greater than 0" — the condition for dividing by P(A): you cannot "know A happened" if A can never happen.</span></div>
  <div class="kv"><span class="k">∅, ∪, |E|</span><span class="v">empty set, union, number of elements — as in Lessons 2.3 and 2.4.</span></div>
</div>

<h3>1. Conditional probability: shrinking the sample space</h3>
<p>Start with everyday life. You are in the dorm and ask "how likely is rain today?" — you guess 30%. But if you look out of the window and see <em>dark clouds gathering</em>, the question becomes "how likely is rain <strong>given</strong> dark clouds?" — the number goes up. The new information does not change the weather; it only lets you <em>throw away the scenarios that can no longer happen</em> (clear sky) and look at what is left. That is conditional probability.</p>
<div class="formula"><span class="lbl">Conditional probability (Montgomery)</span>P(B | A) = P(A ∩ B) / P(A)    for P(A) &gt; 0</div>
<ul>
  <li><strong>A</strong>: the condition — what we already <em>know</em> happened (after the bar). <strong>B</strong>: what we ask about (before the bar).</li>
  <li><strong>P(A ∩ B)</strong>: the probability that both happen, measured on the <em>whole original</em> sample space. <strong>P(A)</strong>: the probability of the condition, also on the whole sample space.</li>
  <li><strong>When it applies:</strong> P(A) &gt; 0. If P(A) = 0 then P(B | A) is undefined (no division by zero).</li>
</ul>
<p><strong>Intuition — "shrink the sample space":</strong> once A is known, every outcome outside A is discarded; A becomes the "new universe". In the new universe only the part of B <em>inside A</em> remains, namely A ∩ B. The ratio we want is "the part of the new universe that belongs to B" = A ∩ B compared with A. With equally likely outcomes (Lesson 2.4) this is just counting:</p>
<div class="formula"><span class="lbl">Counting form (equally likely outcomes)</span>P(B | A) = |A ∩ B| / |A| = (number of outcomes in both A and B) / (number of outcomes in A)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find the condition A</span><span class="lz-d">It comes after "given that / knowing that / of those…". Fence off A and discard every outcome outside it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Count the part of B inside A</span><span class="lz-d">Only outcomes in A ∩ B count — the part of B outside A is gone.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Divide by A, not by everything</span><span class="lz-d">The denominator is P(A) (or |A|), <strong>not</strong> 1 (or |S|). This is the only difference from ordinary probability.</span></div>
</div>
<p><strong>A small example you can see:</strong> roll two fair dice (36 outcomes). Let A = "both dice show the same face" (6 outcomes) and B = "sum ≥ 10". Unconditionally P(B) = 6/36 = 1/6. But given A the universe is only the 6 doubles (1,1)…(6,6); among them only (5,5) and (6,6) have sum ≥ 10, so P(B | A) = 2/6 = 1/3 — twice P(B). The program in the 🐍 section below prints this number.</p>

<h4>1.1 Properties to remember</h4>
<ul>
  <li><strong>P(B | A) is a genuine probability:</strong> always in [0, 1], and P(B&#39; | A) = 1 − P(B | A) (the two branches "B" and "not B" inside universe A add up to 100%). The complement rule from Lesson 2.4 works <em>inside</em> a condition.</li>
  <li><strong>The two directions differ:</strong> P(B | A) and P(A | B) have the <em>same numerator</em> P(A ∩ B) but <em>different denominators</em> (P(A) vs P(B)), so in general they are not equal — see Section 5.</li>
  <li><strong>What if…:</strong> if B lies entirely inside A (B ⊆ A) then A ∩ B = B and P(B | A) = P(B)/P(A) ≥ P(B). If A and B are mutually exclusive (A ∩ B = ∅) then P(B | A) = 0 — knowing A happened makes B certain not to happen. If knowing A leaves the probability of B <em>unchanged</em>, P(B | A) = P(B), we say A and B are independent — the topic of Lesson 2.6.</li>
</ul>

<h4>1.2 Keywords in the English exam that signal "conditional"</h4>
<table>
<thead><tr><th>Phrase in the question</th><th>Plain meaning</th><th>How to read it as P(…)</th></tr></thead>
<tbody>
<tr><td>given that A, … / knowing that A</td><td>we are told A happened</td><td>A is the condition, after the bar</td></tr>
<tr><td>if A has occurred / provided that A</td><td>suppose A has happened</td><td>same as above</td></tr>
<tr><td>of those who … / among the … that …</td><td>restricting to a group</td><td>"the … that …" is the condition A; it is also the denominator</td></tr>
<tr><td>what fraction of the defective parts came from machine 2?</td><td>among the bad parts, how many are from machine 2?</td><td>P(machine 2 | defective) — the condition is "defective"</td></tr>
<tr><td>the probability that a part from machine 2 is defective</td><td>among machine 2&#39;s parts, how many are bad?</td><td>P(defective | machine 2) — the condition is "machine 2"</td></tr>
</tbody>
</table>
<p>The last two rows are the pair most often confused: <em>whatever follows "from / of / among / given" is the condition</em>. Ask yourself "which group am I restricted to?" — that group is the condition.</p>

<h3>2. Reading conditional probability from a two-way table</h3>
<p>A two-way table (Lesson 2.4) is the easiest way to "see" the shrinking. Example (assumed numbers): the log of 500 requests to a service, split by the server that handled them and the result:</p>
<table>
<thead><tr><th></th><th>OK</th><th>5xx error</th><th>Row total</th></tr></thead>
<tbody>
<tr><td><strong>Server A</strong></td><td>270</td><td>30</td><td>300</td></tr>
<tr><td><strong>Server B</strong></td><td>185</td><td>15</td><td>200</td></tr>
<tr><td><strong>Column total</strong></td><td>455</td><td>45</td><td>500</td></tr>
</tbody>
</table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">No condition</span><span class="lz-v">P(5xx) = 45 / 500 — divide by the GRAND TOTAL (500)</span></div>
  <div class="lz-layer"><span class="lz-k">Condition "Server A"</span><span class="lz-v">P(5xx | A) = 30 / 300 — look at ROW A only, divide by the ROW A TOTAL</span></div>
  <div class="lz-layer"><span class="lz-k">Condition "5xx error"</span><span class="lz-v">P(A | 5xx) = 30 / 45 — look at COLUMN 5xx only, divide by the COLUMN 5xx TOTAL</span></div>
  <div class="lz-layer"><span class="lz-k">Intersection</span><span class="lz-v">P(A and 5xx) = 30 / 500 — one cell, divided by the GRAND TOTAL (not a conditional probability)</span></div>
</div>
<p><strong>Rule for reading tables:</strong> the condition tells you <em>which row / column to look at</em>; the denominator is always that row&#39;s or column&#39;s total; the numerator is the cell where it meets the question. Example 1 below computes all these numbers.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — dividing by the grand total when the condition is already given.</strong> "Given server A, the probability of an error?" — if you compute 30/500 = 0.06 you are wrong (that is P(A and 5xx), an <em>intersection</em>). The right answer is 30/300 = 0.1. Exams often list both numbers as options — one is the trap. Fix: before pressing the calculator, write "the denominator is the total of which row/column?".</p></div>

<h3>3. The multiplication rule: "A then B" multiplies the steps</h3>
<p>Rewrite the definition P(B | A) = P(A ∩ B) / P(A) by multiplying both sides by P(A) and you get the multiplication rule:</p>
<div class="formula"><span class="lbl">Multiplication rule</span>P(A ∩ B) = P(B | A) · P(A) = P(A | B) · P(B)</div>
<ul>
  <li><strong>P(A)</strong>: the probability that step 1 happens. <strong>P(B | A)</strong>: the probability that step 2 happens <em>after</em> step 1 has happened — note the new denominator.</li>
  <li><strong>When it applies:</strong> always (when the conditional probabilities are defined). Two ways to write the same intersection; use whichever has the numbers you were given.</li>
</ul>
<p><strong>Intuition:</strong> for "step 1 then step 2" to happen, step 1 must happen first (probability P(A)); then <em>among the times step 1 happened</em>, a fraction P(B | A) also has step 2. Example: 60% of students own a laptop; of those, 50% run Linux; so 0.6 × 0.5 = 30% of students own a laptop and run Linux (assumed numbers). The extension to three steps:</p>
<div class="formula"><span class="lbl">Multiplication rule for three events</span>P(A ∩ B ∩ C) = P(A) · P(B | A) · P(C | A ∩ B)</div>
<ul>
  <li><strong>P(C | A ∩ B)</strong>: the probability of step 3 <em>given that both step 1 and step 2 have happened</em>. Each extra step adds one factor and the condition grows with it.</li>
</ul>

<h4>3.1 Drawing without replacement and the tree diagram</h4>
<p>The keywords <strong>without replacement</strong>, <strong>successively / in sequence</strong> say that every draw <em>changes</em> what is in the box, so later probabilities are conditional. Example: a box of 12 parts has 3 defective. First draw: P(defective) = 3/12. If the first was defective, 11 parts remain with 2 defective, so P(second defective | first defective) = 2/11 — not 3/12. If you draw <em>with</em> replacement the box is restored and every draw is 3/12.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Root: start, the box holds 9 good + 3 defective</div><div class="lz-nsub">Each branch carries the CONDITIONAL probability of that step; branches leaving one node add up to 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Draw 1 → Good (9/12) or Defective (3/12)</div><div class="lz-nsub">Two branches: 9/12 + 3/12 = 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Draw 2, after "Good" → Good (8/11) or Defective (3/11)</div><div class="lz-nsub">The box now has 8 good + 3 defective = 11. After "Defective" → Good (9/11) or Defective (2/11).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The probability of one path = MULTIPLY the branches along it</div><div class="lz-nsub">Good–Good–Good: 9/12 × 8/11 × 7/10. This is the multiplication rule. For several paths that all satisfy the question, ADD the paths (they are mutually exclusive).</div></div></div>
</div>
<div class="callout ok"><strong>Memory aid:</strong> along one path <strong>multiply</strong>; across several paths that all qualify <strong>add</strong>. "At least one defective" is usually faster by complement: 1 − P(no defective at all) (Lesson 2.4).</div>

<h3>4. Partitions and the total probability rule</h3>
<p>A real situation: a factory has 3 machines, each with its own defect rate. A product picked at random from the whole output is defective with what probability? We do not know which machine made it — so we must consider <em>each possibility</em> and combine them. To combine correctly, the possibilities must cut the world into non-overlapping pieces with nothing missing, called a <strong>partition</strong>.</p>
<p>A <strong>partition</strong> E<sub>1</sub>, E<sub>2</sub>, …, E<sub>k</sub> of the sample space S satisfies two conditions (Montgomery: <em>mutually exclusive and exhaustive</em>): (i) two different events never happen together, E<sub>i</sub> ∩ E<sub>j</sub> = ∅; (ii) their union is S, E<sub>1</sub> ∪ … ∪ E<sub>k</sub> = S — every outcome belongs to <em>exactly one</em> E<sub>i</sub>. Consequence: P(E<sub>1</sub>) + … + P(E<sub>k</sub>) = 1.</p>
<div class="formula"><span class="lbl">Total probability rule</span>P(B) = P(B | E<sub>1</sub>)P(E<sub>1</sub>) + P(B | E<sub>2</sub>)P(E<sub>2</sub>) + … + P(B | E<sub>k</sub>)P(E<sub>k</sub>) = Σ P(B | E<sub>i</sub>) · P(E<sub>i</sub>)<br>Two-piece case: P(B) = P(B | A)P(A) + P(B | A&#39;)P(A&#39;)</div>
<ul>
  <li><strong>B</strong>: the event whose overall probability we want (e.g. "product is defective"). <strong>E<sub>i</sub></strong>: the pieces of the partition (e.g. "made by machine i"). <strong>P(E<sub>i</sub>)</strong>: the weight of the piece — measured on the whole. <strong>P(B | E<sub>i</sub>)</strong>: the probability of B <em>within</em> piece i (e.g. machine i&#39;s defect rate).</li>
  <li><strong>When it applies:</strong> the E<sub>i</sub> must form a partition (no overlap, nothing missing, P(E<sub>i</sub>) summing to 1). Otherwise the formula gives a wrong answer.</li>
</ul>
<p><strong>Intuition — a weighted average:</strong> each term P(B | E<sub>i</sub>)P(E<sub>i</sub>) = P(B ∩ E<sub>i</sub>) (multiplication rule) is "the part of B lying in piece i"; B is those parts glued together. It works like a course grade: final grade = Σ (weight × component score). A machine that makes more products influences the overall defect rate more. That is why the <strong>plain average</strong> of the defect rates (add them and divide by the number of machines) is wrong unless all machines produce equal amounts.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Cut the world into pieces</span><span class="lz-d">Machine 1/2/3 (or morning/afternoon/night shift). Check P(E<sub>1</sub>) + … + P(E<sub>k</sub>) = 1.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">For each piece: weight × rate</span><span class="lz-d">P(B | E<sub>i</sub>) × P(E<sub>i</sub>) = P(B ∩ E<sub>i</sub>) — the share of "defective" that comes from piece i.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add the pieces</span><span class="lz-d">P(B) = the sum of the parts. The result always lies between the smallest and the largest rate of the pieces — use this as a self-check.</span></div>
</div>
<p><strong>What if…:</strong> machine M3 (the worst) raises its share of output from 20% to 40% (the others shrink accordingly): the overall defect rate <em>rises</em> even though each machine&#39;s own rate is unchanged — only the "mix" changed. You will meet exactly this effect when reading a dashboard of error rates by region (see the ★ part and the "At work" section).</p>

<h3>5. The number-one trap: P(A | B) ≠ P(B | A)</h3>
<p>The two probabilities share the numerator P(A ∩ B) but divide by different denominators: P(B | A) = P(A ∩ B)/P(A), while P(A | B) = P(A ∩ B)/P(B). When P(A ∩ B) &gt; 0 they are equal only if P(A) = P(B). See it with numbers, using the three-machine line:</p>
<table>
<thead><tr><th></th><th>M1</th><th>M2</th><th>M3</th></tr></thead>
<tbody>
<tr><td>Share of output P(M<sub>i</sub>)</td><td>0.50</td><td>0.30</td><td>0.20</td></tr>
<tr><td>Defect rate inside the machine P(D | M<sub>i</sub>)</td><td>0.02</td><td>0.03</td><td>0.05</td></tr>
<tr><td>Share of the machine among the defectives P(M<sub>i</sub> | D)</td><td>0.3448</td><td>0.3103</td><td>0.3448</td></tr>
</tbody>
</table>
<p>Machine M3 has a defect rate <em>inside the machine</em> of only 5%, yet it accounts for 34.48% <em>of the defective items</em>: the two numbers answer two different questions. Look again at the pairs in Section 1.2: <em>whatever follows "from/of/among/given" is the condition</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reversing the condition.</strong> "95% of defective products are caught by the inspection machine" is P(caught | defective) = 0.95. It does <em>not</em> mean "95% of products that are caught are defective" (P(defective | caught)). The two numbers can be far apart, especially when defects are rare. Fix: re-read the question and underline "the group we already know" — that is the condition. The correct way to switch direction (it needs P(A) and P(B)) is Bayes&#39; theorem in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">Lesson 2.7</a>; in this lesson just remember: <strong>the two directions differ</strong>.</p></div>
<div class="callout warn"><strong>In real life:</strong> "Among students who fail MAS291, 90% often skip class" (assumed numbers) does <em>not</em> imply "90% of students who often skip class fail". Example 4 below and question 6 in the 🎯 part give you concrete numbers.</div>

<h3>6. Which formula? A decision guide</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the problem say "given that / knowing that / among those"?</span><span class="lz-d">Yes → conditional probability: P(B | A) = P(A ∩ B)/P(A), or count inside the shrunken space (table: divide by the total of the conditioning row/column).</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Does it ask for "A then B" / draws in sequence without replacement?</span><span class="lz-d">Yes → multiplication rule, draw a tree: multiply the branches; the denominator shrinks after each draw.</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">An item "chosen at random from the whole output" of several machines/shifts/boxes, asking for the overall probability?</span><span class="lz-d">Yes → total probability: Σ P(B | E<sub>i</sub>) P(E<sub>i</sub>).</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">The outcome is known (defective), asking "which machine made it"?</span><span class="lz-d">The condition is reversed → compute P(E<sub>i</sub> ∩ B)/P(B); this is the root of Bayes (Lesson 2.7). For this lesson, only notice that the direction differs.</span></div>
</div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 — Reading a two-way table (easy)</h4>
<p><strong>Problem:</strong> The log table from Section 2 (500 requests: server A handled 300 with 30 5xx errors; server B handled 200 with 15 5xx errors; assumed numbers). One request is chosen at random. Find: (a) P(5xx); (b) P(5xx | A); (c) P(5xx | B); (d) P(A | 5xx).</p>
<p><strong>Recognise the type:</strong> "given server A" → condition A, look at row A; "given a 5xx error" → the condition is the 5xx column; (a) has no condition.</p>
<p><strong>Substitute:</strong></p>
<p>(a) P(5xx) = (30 + 15)/500 = 45/500 = <strong>0.0900</strong><br>(b) P(5xx | A) = 30/300 = <strong>0.1000</strong><br>(c) P(5xx | B) = 15/200 = <strong>0.0750</strong><br>(d) P(A | 5xx) = 30/45 = <strong>0.6667</strong></p>
<p><strong>Conclusion:</strong> server A fails more often than B (10% vs 7.5%); and 66.67% of the failing requests come from A — this is <em>not</em> 10%, the two are different directions. Check: P(5xx) = 0.09 lies between 0.075 and 0.10, as a weighted average should (A carries 60% of the traffic).</p>
<pre><code class="language-python"># Two-way table: 500 requests, 2 servers (A, B) x result (OK, 5xx) -- assumed numbers
bang = {
    ("A", "OK"): 270, ("A", "5xx"): 30,
    ("B", "OK"): 185, ("B", "5xx"): 15,
}
tong = sum(bang.values())
n_A = bang[("A", "OK")] + bang[("A", "5xx")]
n_B = bang[("B", "OK")] + bang[("B", "5xx")]
n_loi = bang[("A", "5xx")] + bang[("B", "5xx")]

print("Tổng số request =", tong)
print("P(5xx) =", n_loi, "/", tong, "=", round(n_loi / tong, 4))
print("P(A) =", n_A, "/", tong, "=", round(n_A / tong, 4))
print("P(A và 5xx) =", bang[("A", "5xx")], "/", tong, "=", round(bang[("A", "5xx")] / tong, 4))

# Conditional: look at one row / one column only, divide by the TOTAL of that row / column
p_loi_biet_A = bang[("A", "5xx")] / n_A
p_loi_biet_B = bang[("B", "5xx")] / n_B
p_A_biet_loi = bang[("A", "5xx")] / n_loi
print("P(5xx | A) =", bang[("A", "5xx")], "/", n_A, "=", round(p_loi_biet_A, 4))
print("P(5xx | B) =", bang[("B", "5xx")], "/", n_B, "=", round(p_loi_biet_B, 4))
print("P(A | 5xx) =", bang[("A", "5xx")], "/", n_loi, "=", round(p_A_biet_loi, 4))

# Check with the definition P(B|A) = P(A and B) / P(A)
dn = (bang[("A", "5xx")] / tong) / (n_A / tong)
print("Theo định nghĩa P(5xx | A) =", round(dn, 4))
</code></pre>
<div class="out">Tổng số request = 500
P(5xx) = 45 / 500 = 0.09
P(A) = 300 / 500 = 0.6
P(A và 5xx) = 30 / 500 = 0.06
P(5xx | A) = 30 / 300 = 0.1
P(5xx | B) = 15 / 200 = 0.075
P(A | 5xx) = 30 / 45 = 0.6667
Theo định nghĩa P(5xx | A) = 0.1</div>

<h4>Example 2 — The multiplication rule, drawing without replacement (medium)</h4>
<p><strong>Problem:</strong> A box holds 12 parts, 3 of them defective. Draw 3 in turn <em>without replacement</em>. Find: (a) P(all 3 good); (b) P(at least 1 defective); (c) P(second defective | first defective); (d) what (a) would be if the draws were <em>with</em> replacement.</p>
<p><strong>Recognise the type:</strong> "in turn, without replacement" → 3-step multiplication rule, denominators falling 12 → 11 → 10; "at least one" → complement.</p>
<p><strong>Substitute:</strong></p>
<p>(a) P(GGG) = P(G<sub>1</sub>) · P(G<sub>2</sub> | G<sub>1</sub>) · P(G<sub>3</sub> | G<sub>1</sub> ∩ G<sub>2</sub>) = 9/12 × 8/11 × 7/10 = 504/1320 = 21/55 ≈ <strong>0.3818</strong><br>(b) P(≥ 1 defective) = 1 − 0.3818 ≈ <strong>0.6182</strong><br>(c) 11 parts remain, 2 defective: P = 2/11 ≈ <strong>0.1818</strong><br>(d) With replacement: (9/12)<sup>3</sup> = 0.75<sup>3</sup> ≈ <strong>0.4219</strong></p>
<p><strong>Conclusion:</strong> drawing without replacement makes "all good" less likely (0.3818 &lt; 0.4219) — because after each good draw the defective share of the box rises. The code also counts all 12·11·10 = 1320 ordered draws exhaustively as a check.</p>
<pre><code class="language-python">from itertools import permutations
from fractions import Fraction

# A box of 12 parts: 3 defective (L) and 9 good (T). Draw 3 in turn, without replacement.
hop = ["L"] * 3 + ["T"] * 9

# Multiplication rule: P(A and B and C) = P(A) * P(B | A) * P(C | A and B)
p_ttt = Fraction(9, 12) * Fraction(8, 11) * Fraction(7, 10)
print("P(3 cái đều tốt) =", p_ttt, "=", round(float(p_ttt), 4))
print("P(ít nhất 1 cái lỗi) = 1 - P(đều tốt) =", round(float(1 - p_ttt), 4))
p_lll = Fraction(3, 12) * Fraction(2, 11) * Fraction(1, 10)
print("P(3 cái đều lỗi) =", p_lll, "=", round(float(p_lll), 4))
print("P(cái 2 lỗi | cái 1 lỗi) = 2/11 =", round(2 / 11, 4))

# With replacement every draw is 3/12 again: compare
print("Nếu CÓ hoàn lại, P(3 cái đều tốt) =", round((9 / 12) ** 3, 4))

# Check by exhaustive listing: every ordered choice of 3 out of 12 positions
tong = 0
dem_ttt = 0
dem_cai2_loi_va_cai1_loi = 0
dem_cai1_loi = 0
for p in permutations(range(12), 3):
    tong += 1
    ba = [hop[i] for i in p]
    if ba == ["T", "T", "T"]:
        dem_ttt += 1
    if ba[0] == "L":
        dem_cai1_loi += 1
        if ba[1] == "L":
            dem_cai2_loi_va_cai1_loi += 1
print("Số cách chọn có thứ tự =", tong)
print("Vét cạn P(đều tốt) =", dem_ttt, "/", tong, "=", round(dem_ttt / tong, 4))
print("Vét cạn P(cái 2 lỗi | cái 1 lỗi) =", dem_cai2_loi_va_cai1_loi, "/", dem_cai1_loi, "=", round(dem_cai2_loi_va_cai1_loi / dem_cai1_loi, 4))
</code></pre>
<div class="out">P(3 cái đều tốt) = 21/55 = 0.3818
P(ít nhất 1 cái lỗi) = 1 - P(đều tốt) = 0.6182
P(3 cái đều lỗi) = 1/220 = 0.0045
P(cái 2 lỗi | cái 1 lỗi) = 2/11 = 0.1818
Nếu CÓ hoàn lại, P(3 cái đều tốt) = 0.4219
Số cách chọn có thứ tự = 1320
Vét cạn P(đều tốt) = 504 / 1320 = 0.3818
Vét cạn P(cái 2 lỗi | cái 1 lỗi) = 60 / 330 = 0.1818</div>

<h4>Example 3 — Total probability, a multi-machine line (fairly hard)</h4>
<p><strong>Problem:</strong> A line has 3 machines M1, M2, M3 producing 50%, 30% and 20% of the total output; their defect (D) rates are 2%, 3% and 5% (example numbers). A product is <em>randomly selected from the total output</em>. Find (a) P(D); (b) the plain average of the 3 defect rates and why it is wrong; (c) P(D | M3) and P(M3 | D).</p>
<p><strong>Recognise the type:</strong> "from the total output of several machines" → total probability; (c) the two opposite directions.</p>
<p><strong>Substitute:</strong></p>
<p>Check the partition: 0.50 + 0.30 + 0.20 = 1<br>(a) P(D) = 0.02 × 0.50 + 0.03 × 0.30 + 0.05 × 0.20 = 0.0100 + 0.0090 + 0.0100 = <strong>0.0290</strong><br>(b) (0.02 + 0.03 + 0.05)/3 ≈ 0.0333 — wrong because M1 produces the most yet has the lowest rate; weights are needed<br>(c) P(D | M3) = <strong>0.05</strong> (given). P(M3 | D) = P(D ∩ M3)/P(D) = 0.0100/0.0290 ≈ <strong>0.3448</strong></p>
<p><strong>Conclusion:</strong> 2.9% of the line&#39;s output is defective; M3 makes only 20% of the products but 34.48% of the defectives. Self-check: 0.029 lies between 0.02 and 0.05, closer to the bigger machines.</p>
<pre><code class="language-python"># 3-machine line: output share P(Mi) and defect rate P(D | Mi)  (example numbers)
may = ["M1", "M2", "M3"]
p_may = {"M1": 0.50, "M2": 0.30, "M3": 0.20}
p_loi_biet = {"M1": 0.02, "M2": 0.03, "M3": 0.05}

print("Tổng P(Mi) =", round(sum(p_may.values()), 4), "(phải bằng 1)")
p_loi = 0
for m in may:
    phan = p_loi_biet[m] * p_may[m]          # multiplication rule: P(D and Mi)
    p_loi += phan
    print(f"P(D giao {m}) = P(D | {m}) * P({m}) = {p_loi_biet[m]} * {p_may[m]} = {phan:.4f}")
print("P(D) = tổng các phần =", round(p_loi, 4))

# Mistake: take the plain average of the defect rates
tb = sum(p_loi_biet.values()) / 3
print("Trung bình đơn giản (SAI) =", round(tb, 4))

# The reverse direction: P(M3 | D) = P(D and M3) / P(D)
p_m3_biet_loi = (p_loi_biet["M3"] * p_may["M3"]) / p_loi
print("P(D | M3) =", p_loi_biet["M3"])
print("P(M3 | D) =", round(p_m3_biet_loi, 4), " &lt;- khác hẳn P(D | M3)")
for m in may:
    print(f"P({m} | D) = {p_loi_biet[m] * p_may[m] / p_loi:.4f}")
</code></pre>
<div class="out">Tổng P(Mi) = 1.0 (phải bằng 1)
P(D giao M1) = P(D | M1) * P(M1) = 0.02 * 0.5 = 0.0100
P(D giao M2) = P(D | M2) * P(M2) = 0.03 * 0.3 = 0.0090
P(D giao M3) = P(D | M3) * P(M3) = 0.05 * 0.2 = 0.0100
P(D) = tổng các phần = 0.029
Trung bình đơn giản (SAI) = 0.0333
P(D | M3) = 0.05
P(M3 | D) = 0.3448  &lt;- khác hẳn P(D | M3)
P(M1 | D) = 0.3448
P(M2 | D) = 0.3103
P(M3 | D) = 0.3448</div>

<h4>Example 4 — Total probability plus drawing without replacement (FE level)</h4>
<p><strong>Problem:</strong> Roll a fair die: on 1 or 2 choose box I (4 red balls, 6 blue); on 3, 4, 5, 6 choose box II (7 red, 3 blue). From the chosen box draw 2 balls in turn <em>without replacement</em>. Find: (a) P(first ball red); (b) P(both balls red); (c) P(second ball red | first ball red).</p>
<p><strong>Recognise the type:</strong> two stages — choose a box (partition I, II) then draw without replacement inside it ⇒ total probability, with the multiplication rule inside each piece; (c) is conditional.</p>
<p><strong>Substitute:</strong></p>
<p>P(I) = 2/6 = 1/3; P(II) = 4/6 = 2/3<br>(a) P(red) = P(red | I)P(I) + P(red | II)P(II) = 0.4 × 1/3 + 0.7 × 2/3 = 2/15 + 7/15 = 9/15 = <strong>0.6000</strong><br>(b) P(2 red | I) = 4/10 × 3/9 = 12/90 = 2/15; P(2 red | II) = 7/10 × 6/9 = 42/90 = 7/15<br>P(2 red) = 1/3 × 2/15 + 2/3 × 7/15 = 2/45 + 14/45 = 16/45 ≈ <strong>0.3556</strong><br>(c) P(ball 2 red | ball 1 red) = P(2 red)/P(ball 1 red) = (16/45)/(3/5) = 16/27 ≈ <strong>0.5926</strong></p>
<p><strong>Conclusion:</strong> the second ball is red with probability 0.5926, slightly below the first ball&#39;s 0.6. Two opposite effects: removing a red ball leaves the box less red (pulls down), but seeing a red first ball is evidence that we are in the red-rich box II (pulls up); the first effect wins slightly. A simulation of 200000 trials gives a very close number (0.5922).</p>
<pre><code class="language-python">from fractions import Fraction as F

# Roll a fair die: 1 or 2 -&gt; box I; 3..6 -&gt; box II.
# Box I: 4 red + 6 blue balls. Box II: 7 red + 3 blue balls.
p_I, p_II = F(2, 6), F(4, 6)

# (a) Draw 1 ball: total probability
p_do_I, p_do_II = F(4, 10), F(7, 10)
p_do = p_I * p_do_I + p_II * p_do_II
print("P(I) =", p_I, " P(II) =", p_II)
print("P(đỏ) = P(đỏ|I)P(I) + P(đỏ|II)P(II) =", p_I * p_do_I, "+", p_II * p_do_II, "=", p_do, "=", round(float(p_do), 4))

# (b) Draw 2 balls in turn without replacement from the chosen box: P(both red)
hai_do_I = F(4, 10) * F(3, 9)
hai_do_II = F(7, 10) * F(6, 9)
print("P(2 đỏ | I) =", hai_do_I, " P(2 đỏ | II) =", hai_do_II)
p_hai_do = p_I * hai_do_I + p_II * hai_do_II
print("P(2 đỏ) =", p_hai_do, "=", round(float(p_hai_do), 4))

# (c) Given the first ball is red, P(second is red)? = P(2 red) / P(ball 1 red)
print("P(bi 2 đỏ | bi 1 đỏ) =", round(float(p_hai_do / p_do), 4))
print("Lưu ý: khác P(đỏ) =", round(float(p_do), 4), "vì bi thứ nhất cho biết thêm về hộp")

# Check by simulation
import random
random.seed(291)
N = 200000
d1 = d2 = 0
for _ in range(N):
    hop = [1] * 4 + [0] * 6 if random.randint(1, 6) &lt;= 2 else [1] * 7 + [0] * 3
    a, b = random.sample(hop, 2)   # draw 2 balls without replacement
    d1 += a
    d2 += a and b
print("Mô phỏng P(bi 1 đỏ) =", round(d1 / N, 4))
print("Mô phỏng P(2 đỏ) =", round(d2 / N, 4))
print("Mô phỏng P(bi 2 đỏ | bi 1 đỏ) =", round(d2 / d1, 4))
</code></pre>
<div class="out">P(I) = 1/3  P(II) = 2/3
P(đỏ) = P(đỏ|I)P(I) + P(đỏ|II)P(II) = 2/15 + 7/15 = 3/5 = 0.6
P(2 đỏ | I) = 2/15  P(2 đỏ | II) = 7/15
P(2 đỏ) = 16/45 = 0.3556
P(bi 2 đỏ | bi 1 đỏ) = 0.5926
Lưu ý: khác P(đỏ) = 0.6 vì bi thứ nhất cho biết thêm về hộp
Mô phỏng P(bi 1 đỏ) = 0.6018
Mô phỏng P(2 đỏ) = 0.3564
Mô phỏng P(bi 2 đỏ | bi 1 đỏ) = 0.5922</div>

<h3>🐍 Check it with Python</h3>
<p>The program below does three things: (1) <em>shows</em> the shrinking of the sample space by listing the 36 dice pairs; (2) simulates the 3-machine line with 200000 products to show that P(D | M<sub>i</sub>) (the defect rate <em>inside</em> a machine) differs from P(M<sub>i</sub> | D) (the machine&#39;s share <em>among</em> the defectives); (3) checks P(B | A) + P(B&#39; | A) = 1. Save it as <code>simulate.py</code> and run <code>python3 simulate.py</code> (Mac) or <code>py simulate.py</code> (Windows). The line <code>random.seed(291)</code> fixes the random sequence so you see exactly the output below.</p>
<pre><code class="language-python">import random
from fractions import Fraction as F

# ---- Part 1: "shrinking the sample space" with two fair dice ----
S = [(a, b) for a in range(1, 7) for b in range(1, 7)]       # 36 equally likely outcomes
A = [o for o in S if o[0] == o[1]]                            # A: both dice show the same face
B = [o for o in S if o[0] + o[1] &gt;= 10]                       # B: sum &gt;= 10
AB = [o for o in A if o in B]
print("|S| =", len(S), " |A| =", len(A), " |B| =", len(B), " |A giao B| =", len(AB))
print("P(B) =", F(len(B), len(S)), "=", round(len(B) / len(S), 4))
print("P(B | A) theo định nghĩa =", F(len(AB), len(S)) / F(len(A), len(S)))
print("P(B | A) đếm trong không gian đã thu hẹp =", F(len(AB), len(A)))

# ---- Part 2: simulate the 3-machine line, count frequencies ----
random.seed(291)
N = 200000
p_may = [0.50, 0.30, 0.20]
p_loi = [0.02, 0.03, 0.05]
dem_may = [0, 0, 0]
dem_loi_trong_may = [0, 0, 0]
tong_loi = 0
for _ in range(N):
    m = random.choices([0, 1, 2], weights=p_may)[0]     # which machine made the item
    loi = random.random() &lt; p_loi[m]                     # is it defective?
    dem_may[m] += 1
    if loi:
        dem_loi_trong_may[m] += 1
        tong_loi += 1
print("Số sản phẩm mô phỏng =", N)
print("P(D) mô phỏng =", round(tong_loi / N, 4), "| lý thuyết = 0.029")
for i in range(3):
    pd_m = dem_loi_trong_may[i] / dem_may[i]
    pm_d = dem_loi_trong_may[i] / tong_loi
    print(f"Máy M{i+1}: P(D | M{i+1}) = {pd_m:.4f} (tỉ lệ lỗi TRONG máy) | P(M{i+1} | D) = {pm_d:.4f} (tỉ trọng máy TRONG đống lỗi)")

# ---- Part 3: a conditional probability is itself a probability ----
p_B_A = F(len(AB), len(A))
B_bu = [o for o in S if o not in B]
AB_bu = [o for o in A if o in B_bu]
p_Bbu_A = F(len(AB_bu), len(A))
print("P(B | A) + P(B' | A) =", p_B_A + p_Bbu_A, "(phải bằng 1)")
</code></pre>
<div class="out">|S| = 36  |A| = 6  |B| = 6  |A giao B| = 2
P(B) = 1/6 = 0.1667
P(B | A) theo định nghĩa = 1/3
P(B | A) đếm trong không gian đã thu hẹp = 1/3
Số sản phẩm mô phỏng = 200000
P(D) mô phỏng = 0.0281 | lý thuyết = 0.029
Máy M1: P(D | M1) = 0.0197 (tỉ lệ lỗi TRONG máy) | P(M1 | D) = 0.3510 (tỉ trọng máy TRONG đống lỗi)
Máy M2: P(D | M2) = 0.0289 (tỉ lệ lỗi TRONG máy) | P(M2 | D) = 0.3098 (tỉ trọng máy TRONG đống lỗi)
Máy M3: P(D | M3) = 0.0480 (tỉ lệ lỗi TRONG máy) | P(M3 | D) = 0.3392 (tỉ trọng máy TRONG đống lỗi)
P(B | A) + P(B' | A) = 1 (phải bằng 1)</div>
<p>The simulated numbers (0.0281; 0.0197; 0.0480…) differ slightly from theory (0.029; 0.02; 0.05) because they are frequencies from 200000 trials, not exact probabilities — but the gap between P(D | M3) ≈ 0.048 and P(M3 | D) ≈ 0.339 is plain: <strong>the two directions differ</strong>. (The law of large numbers from Lesson 2.4: the more trials, the closer the frequency to the probability.)</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types for this topic in PT/FE</strong> (drawn from real papers, described qualitatively): (1) given P(A), P(B), P(A ∩ B), ask for P(B | A) or P(A | B) — the wrong options are usually the answer for the opposite direction; (2) reading a conditional probability from a <em>table</em> or from words ("45% of a class are women; the probability that a woman likes blue is 18%…"); (3) two (or three) machines / suppliers with different defect rates, asking for the probability that a randomly chosen product is defective (total probability), or "given it is defective, which machine made it" (reversed — met again in Lesson 2.7); (4) drawing without replacement (balls, chips, cards) with the multiplication rule; (5) conceptual: recognise that P(A | B) and P(B | A) differ.</p>
<p><strong>(b) Six multiple-choice questions in the real-exam style</strong> (numbers differ from real papers; every answer is checked in <code>06-de.py</code> below):</p>

<p><strong>Question 1.</strong> A plant has three shifts. Morning: 250 units, 10 defective; afternoon: 200 units, 12 defective; night: 150 units, 18 defective. A unit made at night is chosen. What is the probability it is defective?<br>A. 0.0300 &nbsp; B. 0.0667 &nbsp; <strong>C. 0.1200</strong> &nbsp; D. 0.4500<br><strong>Answer: C.</strong> "Made at night" is the condition ⇒ P(defective | night) = 18/150 = 0.12. <em>Why the wrong options tempt:</em> A = 18/600 is the intersection (divided by the whole plant); B = 40/600 = P(defective) with the condition dropped; D = 18/40 = P(night | defective), reversed.</p>

<p><strong>Question 2.</strong> A box has 10 chips, 4 of them defective. Three chips are drawn in sequence without replacement. What is the probability that the first two are good and the third is defective?<br>A. 0.1333 &nbsp; B. 0.1440 &nbsp; <strong>C. 0.1667</strong> &nbsp; D. 0.3333<br><strong>Answer: C.</strong> 6/10 × 5/9 × 4/8 = 120/720 = 1/6 ≈ 0.1667. <em>Wrong options:</em> A = 6/10 × 5/9 × 4/10 forgets to shrink the denominator in step 3; B = 0.6 × 0.6 × 0.4 is the with-replacement calculation; D = 6/10 × 5/9 multiplies only the first two steps.</p>

<p><strong>Question 3.</strong> Three suppliers provide 50%, 30% and 20% of the chips used; their defect rates are 1%, 2% and 4%. A chip is chosen at random from all chips used. What is the probability it is defective?<br>A. 0.0050 &nbsp; <strong>B. 0.0190</strong> &nbsp; C. 0.0233 &nbsp; D. 0.0700<br><strong>Answer: B.</strong> P(D) = 0.50 × 0.01 + 0.30 × 0.02 + 0.20 × 0.04 = 0.005 + 0.006 + 0.008 = 0.019. <em>Wrong options:</em> A takes only the biggest supplier&#39;s part (0.5 × 0.01); C = (0.01 + 0.02 + 0.04)/3 the plain average; D = 0.01 + 0.02 + 0.04 adds the three rates (no weights).</p>

<p><strong>Question 4.</strong> Events A and B satisfy P(A) = 0.3, P(B) = 0.4 and P(A ∩ B) = 0.12. Find P(B | A).<br>A. 0.1200 &nbsp; B. 0.3000 &nbsp; <strong>C. 0.4000</strong> &nbsp; D. 0.7000<br><strong>Answer: C.</strong> P(B | A) = 0.12/0.3 = 0.4. <em>Wrong options:</em> B = 0.12/0.4 = P(A | B), the opposite direction; A = P(A ∩ B), forgetting to divide; D = P(A) + P(B).</p>

<p><strong>Question 5.</strong> Two fair dice are rolled. Given that at least one die shows a 6, what is the probability that the sum is at least 10?<br>A. 0.1389 &nbsp; B. 0.1667 &nbsp; <strong>C. 0.4545</strong> &nbsp; D. 0.5455<br><strong>Answer: C.</strong> Shrunken sample space: at least one 6 ⇒ 11 outcomes. Among them sum ≥ 10: (6,4), (4,6), (6,5), (5,6), (6,6) ⇒ 5. P = 5/11 ≈ 0.4545. <em>Wrong options:</em> A = 5/36 (divides by 36, no shrinking); B = 6/36 = P(sum ≥ 10) unconditional; D = 6/11 counts one outcome too many (it includes (5,5), which has no 6).</p>

<p><strong>Question 6.</strong> Of 1000 students, 100 failed a course and 900 passed. Among the 100 who failed, 90 often skipped class; among the 900 who passed, 300 often skipped class. A student who often skips class is chosen. What is the probability the student failed?<br>A. 0.0900 &nbsp; B. 0.1000 &nbsp; <strong>C. 0.2308</strong> &nbsp; D. 0.9000<br><strong>Answer: C.</strong> Students who often skip: 90 + 300 = 390; of them 90 failed ⇒ 90/390 ≈ 0.2308. <em>Wrong options:</em> D = 90/100 = P(skip | fail) — exactly the reversed-condition trap; A = 90/1000 the intersection; B = 100/1000 = P(fail) with the condition dropped.</p>
<pre><code class="language-python">from fractions import Fraction as F
from itertools import product

# Q1: defects by shift (example numbers): morning 250 units / 10 defects; afternoon 200 / 12; night 150 / 18
ca = {"sáng": (250, 10), "chiều": (200, 12), "tối": (150, 18)}
tong = sum(v[0] for v in ca.values())
tong_loi = sum(v[1] for v in ca.values())
print("Câu 1: tổng =", tong, " tổng lỗi =", tong_loi)
p_loi_toi = ca["tối"][1] / ca["tối"][0]
print("  P(lỗi | ca tối) =", round(p_loi_toi, 4))
print("  P(lỗi và ca tối) =", round(ca["tối"][1] / tong, 4), "(nhiễu: xác suất giao)")
print("  P(ca tối | lỗi) =", round(ca["tối"][1] / tong_loi, 4), "(nhiễu: đảo chiều)")
print("  P(lỗi) =", round(tong_loi / tong, 4), "(nhiễu: bỏ điều kiện)")

# Q2: box of 10 chips, 4 defective; draw 3 in turn without replacement; P(good, good, defective)
p2 = F(6, 10) * F(5, 9) * F(4, 8)
print("Câu 2: P(tốt, tốt, lỗi) =", p2, "=", round(float(p2), 4))
print("  nhiễu có hoàn lại 0.6*0.6*0.4 =", round(0.6 * 0.6 * 0.4, 4))
print("  nhiễu quên giảm mẫu số 6/10*5/9*4/10 =", round(6 / 10 * 5 / 9 * 4 / 10, 4))
print("  nhiễu chỉ nhân hai phân số đầu 6/10*5/9 =", round(6 / 10 * 5 / 9, 4))

# Q3: 3 suppliers 50% / 30% / 20%, defect rates 1% / 2% / 4%
w = [0.50, 0.30, 0.20]
d = [0.01, 0.02, 0.04]
p3 = sum(a * b for a, b in zip(w, d))
print("Câu 3: P(lỗi) =", round(p3, 4))
print("  nhiễu trung bình đơn giản =", round(sum(d) / 3, 4))
print("  nhiễu cộng thẳng 3 tỉ lệ =", round(sum(d), 4))
print("  nhiễu chỉ lấy nhà cung cấp lớn nhất 0.5*0.01 =", round(0.5 * 0.01, 4))

# Q4: P(A)=0.3, P(B)=0.4, P(A and B)=0.12 -&gt; P(B | A)
p4 = 0.12 / 0.3
print("Câu 4: P(B | A) =", round(p4, 4), "| P(A | B) =", round(0.12 / 0.4, 4), "| P(A giao B) = 0.12 | P(A)+P(B) =", round(0.3 + 0.4, 4))

# Q5: two dice, given at least one 6, P(sum &gt;= 10)
S = list(product(range(1, 7), repeat=2))
A = [o for o in S if 6 in o]
AB = [o for o in A if sum(o) &gt;= 10]
print("Câu 5: |A| =", len(A), " |A giao B| =", len(AB), " P(B | A) =", round(len(AB) / len(A), 4))
print("  nhiễu P(B) =", round(sum(1 for o in S if sum(o) &gt;= 10) / 36, 4), "| 5/36 =", round(5 / 36, 4), "| 6/11 =", round(6 / 11, 4))

# Q6: 1000 students: 100 failed, 90 of them often skipped class; 900 passed, 300 of them often skipped
rot_nghi, rot = 90, 100
dau_nghi, dau = 300, 900
nghi = rot_nghi + dau_nghi
print("Câu 6: P(nghỉ | rớt) =", round(rot_nghi / rot, 4))
print("  P(rớt | nghỉ) =", round(rot_nghi / nghi, 4))
print("  nhiễu P(rớt và nghỉ) =", round(rot_nghi / 1000, 4), "| P(rớt) =", round(rot / 1000, 4))
</code></pre>
<div class="out">Câu 1: tổng = 600  tổng lỗi = 40
  P(lỗi | ca tối) = 0.12
  P(lỗi và ca tối) = 0.03 (nhiễu: xác suất giao)
  P(ca tối | lỗi) = 0.45 (nhiễu: đảo chiều)
  P(lỗi) = 0.0667 (nhiễu: bỏ điều kiện)
Câu 2: P(tốt, tốt, lỗi) = 1/6 = 0.1667
  nhiễu có hoàn lại 0.6*0.6*0.4 = 0.144
  nhiễu quên giảm mẫu số 6/10*5/9*4/10 = 0.1333
  nhiễu chỉ nhân hai phân số đầu 6/10*5/9 = 0.3333
Câu 3: P(lỗi) = 0.019
  nhiễu trung bình đơn giản = 0.0233
  nhiễu cộng thẳng 3 tỉ lệ = 0.07
  nhiễu chỉ lấy nhà cung cấp lớn nhất 0.5*0.01 = 0.005
Câu 4: P(B | A) = 0.4 | P(A | B) = 0.3 | P(A giao B) = 0.12 | P(A)+P(B) = 0.7
Câu 5: |A| = 11  |A giao B| = 5  P(B | A) = 0.4545
  nhiễu P(B) = 0.1667 | 5/36 = 0.1389 | 6/11 = 0.5455
Câu 6: P(nghỉ | rớt) = 0.9
  P(rớt | nghỉ) = 0.2308
  nhiễu P(rớt và nghỉ) = 0.09 | P(rớt) = 0.1</div>
<p><strong>(c) Quick tips + self-checks:</strong> (1) Underline the group after "given / among / of": it is the denominator. (2) Tables: the denominator is the total of the <em>conditioning row/column</em>, not the grand total. (3) Without replacement: the denominator drops by 1 after each draw; the numerator drops by 1 if you drew that kind. (4) A total probability must lie between the smallest and largest rate of the pieces (question 3: between 0.01 and 0.04 ⇒ 0.0190 is reasonable, 0.07 is absurd). (5) Every probability is in [0, 1]; branches leaving one node add to 1. (6) With replacement the draws are independent and probabilities stay fixed; without replacement they change.</p>
<p><strong>(d) Common traps:</strong> reversing the condition (Section 5); dividing by the grand total; forgetting to shrink the denominator when drawing without replacement; using the plain average instead of the weighted average; applying the total probability rule when the E<sub>i</sub> are not a partition (they do not add to 1).</p>

<h3>At work</h3>
<p>Analysing error logs every day is conditional probability. Suppose the cuongthai.com log (assumed numbers): each line has an endpoint and a status. Two questions give two different numbers: <em>"what % of the requests to /api/exams end in a 5xx?"</em> = P(5xx | endpoint) (the endpoint&#39;s error rate) and <em>"of today&#39;s 5xx errors, what % come from /api/exams?"</em> = P(endpoint | 5xx) (its share of the errors). Fix by the second number if you want to remove the most errors, by the first if you want to find the "worst" endpoint. How it is done for real: SQL <code>COUNT(*) FILTER (WHERE status &gt;= 500) / COUNT(*)</code> with <code>GROUP BY endpoint</code>; an Excel PivotTable with "% of Row Total" (divide by the row total) or "% of Column Total" (divide by the column total) — picking the wrong kind of percentage is how P(A | B) gets confused with P(B | A) right on a report.</p>
<p>Total probability shows up when merging numbers: the system&#39;s overall error rate = Σ (traffic share of each region × that region&#39;s error rate). When traffic shifts to a region with a higher error rate, the overall number rises even though no region changed — so check the traffic mix before sounding the alarm. The multiplication rule serves multi-step flows: P(payment succeeds) = P(login OK) × P(order created | login OK) × P(payment gateway OK | …) — multiply the step probabilities, and the steps are often <em>not independent</em> (they share the network), so conditional probabilities are needed.</p>
<div class="note-ct"><strong>Project note:</strong> if your SWP391 project has a "payment / booking" feature, list its steps and record P(step k | previous steps) from test logs; the step with the lowest probability is the first place to optimise.</div>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>"Explain how P(A | B) and P(B | A) differ, with an example."</strong> Short answer: same numerator P(A ∩ B) but different denominators (different conditioning group). Example with defects by machine: "among machine 3&#39;s output, what % is defective" differs from "among the defective items, what % is from machine 3".</li>
  <li><strong>"A system has three regions with different error rates; how do you compute the overall error rate?"</strong> A traffic-weighted average — the total probability rule. Check the result lies between the min and max of the regional rates.</li>
  <li><strong>"The overall error rate went up although every region improved — possible?"</strong> Yes, when the traffic mix shifts toward a high-error region (see ★ Simpson&#39;s paradox). Answer: split by region and compare group by group.</li>
</ul>

<h3>★ Going further (beyond the syllabus, not examined)</h3>
<p><strong>1. Simpson&#39;s paradox.</strong> One method can be better within <em>every group</em> yet worse when the groups are <em>pooled</em>, because the groups differ in size. Numbers (made up): two ways to handle incidents, split into easy/hard cases. Method A: easy 9/10, hard 30/100; Method B: easy 80/100, hard 2/10. Within each group A beats B (0.90 &gt; 0.80; 0.30 &gt; 0.20), but pooled A has only 39/110 ≈ 0.3545 while B has 82/110 ≈ 0.7455 — because A received most of the hard cases. Root cause: the pooled rate is a <em>weighted</em> average by group mix (exactly the total probability formula!). To go deeper: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">Statistics for Data Science lesson 2.4 — relationships between two variables and Simpson&#39;s paradox</a>.</p>
<p><strong>2. "At least one" versus "the first one".</strong> Two fair coins: P(both heads | at least one head) = 1/3, but P(both heads | the first coin is heads) = 1/2. "At least one" shrinks the sample space to {HH, HT, TH} (3 outcomes), while "the first coin is heads" shrinks it to {HH, HT} (2 outcomes). The same words "we know a head" but different information ⇒ a different universe.</p>
<p><strong>3. Mixing up the condition in real life.</strong> Confusing P(A | B) with P(B | A) has its own name, the "prosecutor&#39;s fallacy". The Sally Clark case in England (convicted in 1999, cleared in 2003) is often cited as a lesson on misused probability; the Royal Statistical Society issued a statement in 2001 about the use of statistics in court. Full details are outside this lesson.</p>
<pre><code class="language-python">from itertools import product

# 1) Simpson's paradox (example numbers): two ways to handle incidents, split by difficulty
# (successful cases, total cases)
A = {"dễ": (9, 10), "khó": (30, 100)}
B = {"dễ": (80, 100), "khó": (2, 10)}
for ten, d in (("Cách A", A), ("Cách B", B)):
    for loai, (ok, n) in d.items():
        print(f"{ten}, ca {loai}: {ok}/{n} = {ok / n:.4f}")
    ok = sum(v[0] for v in d.values())
    n = sum(v[1] for v in d.values())
    print(f"{ten}, gộp chung: {ok}/{n} = {ok / n:.4f}")

# 2) Two fair coins: "at least one head" differs from "the first coin is heads"
S = list(product("NS", repeat=2))          # N = heads, S = tails
hai_ngua = [o for o in S if o == ("N", "N")]
it_nhat_mot = [o for o in S if "N" in o]
dau_ngua = [o for o in S if o[0] == "N"]
print("P(cả hai ngửa | ít nhất một ngửa) =", len(hai_ngua), "/", len(it_nhat_mot), "=", round(len(hai_ngua) / len(it_nhat_mot), 4))
print("P(cả hai ngửa | đồng xu đầu ngửa) =", len(hai_ngua), "/", len(dau_ngua), "=", round(len(hai_ngua) / len(dau_ngua), 4))

# 3) Multi-step multiplication: 5 people each pick 1 of 7 days at random; P(no two share a day)
p = 1.0
for k in range(5):
    p *= (7 - k) / 7
print("P(5 người, 7 ngày, không trùng) =", round(p, 4))
</code></pre>
<div class="out">Cách A, ca dễ: 9/10 = 0.9000
Cách A, ca khó: 30/100 = 0.3000
Cách A, gộp chung: 39/110 = 0.3545
Cách B, ca dễ: 80/100 = 0.8000
Cách B, ca khó: 2/10 = 0.2000
Cách B, gộp chung: 82/110 = 0.7455
P(cả hai ngửa | ít nhất một ngửa) = 1 / 3 = 0.3333
P(cả hai ngửa | đồng xu đầu ngửa) = 1 / 2 = 0.5
P(5 người, 7 ngày, không trùng) = 0.1499</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Team project: 3 people A, B, C review pull requests, handling 50%, 30%, 20% of the PRs. The chance that a PR slips through with a bug when reviewed by A, B, C is 10%, 20%, 40% (example numbers). By hand on paper: find P(a PR slips through with a bug).</li>
  <li>Given that a PR slipped through with a bug, what is the probability C reviewed it? (the two directions differ — write P(C | slip) and P(slip | C) separately).</li>
  <li>A batch of 20 PRs has 5 containing a bug. Draw 2 PRs in turn without replacement: find P(both have a bug), P(at least one has a bug), P(PR 2 has a bug | PR 1 has a bug).</li>
  <li>Run the program below and compare every answer with your hand work.</li>
</ol>
<p><strong>Done when:</strong> the output shows 0.19; 0.4211; 1/19 ≈ 0.0526; 17/38 ≈ 0.4474; 4/19 ≈ 0.2105, and you can explain why 0.4211 differs from 0.40 (C&#39;s own slip rate).</p></div>
<pre><code class="language-python">from fractions import Fraction as F

# Team project: 3 people review PRs. A reviews 50% of PRs, B 30%, C 20%.
# Probability a PR slips through with a bug (sot) when that person reviews it: A 10%, B 20%, C 40%  (example numbers)
w = {"A": 0.50, "B": 0.30, "C": 0.20}
sot = {"A": 0.10, "B": 0.20, "C": 0.40}
p_sot = sum(w[k] * sot[k] for k in w)
print("Bước 1: P(sót) =", round(p_sot, 4))
print("Bước 2: P(C | sót) =", round(w["C"] * sot["C"] / p_sot, 4))

# A batch of 20 PRs, 5 of which contain a bug. Draw 2 PRs in turn, without replacement.
p_hai_bug = F(5, 20) * F(4, 19)
p_it_nhat_mot = 1 - F(15, 20) * F(14, 19)
print("Bước 3: P(cả hai có bug) =", p_hai_bug, "=", round(float(p_hai_bug), 4))
print("Bước 3: P(ít nhất một có bug) =", p_it_nhat_mot, "=", round(float(p_it_nhat_mot), 4))
print("Bước 3: P(PR 2 có bug | PR 1 có bug) =", F(4, 19), "=", round(4 / 19, 4))
</code></pre>
<div class="out">Bước 1: P(sót) = 0.19
Bước 2: P(C | sót) = 0.4211
Bước 3: P(cả hai có bug) = 1/19 = 0.0526
Bước 3: P(ít nhất một có bug) = 17/38 = 0.4474
Bước 3: P(PR 2 có bug | PR 1 có bug) = 4/19 = 0.2105</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Conditional probability</span><span class="v">P(B | A) = P(A ∩ B)/P(A): the probability of B once A is known to have happened; the denominator is P(A).</span></div>
  <div class="kv"><span class="k">Given that</span><span class="v">the exam phrase that marks the condition after the bar.</span></div>
  <div class="kv"><span class="k">Multiplication rule</span><span class="v">P(A ∩ B) = P(B | A)P(A): the probability of "A then B".</span></div>
  <div class="kv"><span class="k">Without replacement</span><span class="v">items drawn are not returned; the box changes, so later probabilities are conditional.</span></div>
  <div class="kv"><span class="k">Partition</span><span class="v">events that are mutually exclusive and whose union is the whole sample space; their probabilities add to 1.</span></div>
  <div class="kv"><span class="k">Total probability</span><span class="v">P(B) = Σ P(B | E<sub>i</sub>)P(E<sub>i</sub>): a weighted average.</span></div>
  <div class="kv"><span class="k">Tree diagram</span><span class="v">multiply the branches along a path; add the paths that all qualify.</span></div>
  <div class="kv"><span class="k">Defective</span><span class="v">a product that fails its requirements; common in production-line questions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>P(B | A) = P(A ∩ B)/P(A): shrink the sample space to A, then ask how much of B lies inside — the denominator is P(A), not 1.</li>
  <li>From a two-way table: the condition says which row/column; the denominator is that row&#39;s or column&#39;s total.</li>
  <li>Multiplication rule P(A ∩ B) = P(B | A)P(A), extended to three steps P(A) · P(B | A) · P(C | A ∩ B); without replacement the denominator drops after each draw.</li>
  <li>Total probability P(B) = Σ P(B | E<sub>i</sub>)P(E<sub>i</sub>) with the E<sub>i</sub> a partition — a weighted average, not a plain average.</li>
  <li>P(A | B) ≠ P(B | A): same numerator, different denominators; the group after "given/among/of/from" is the condition.</li>
  <li>Self-check: probabilities lie in [0, 1], a total probability lies between the min and max of the pieces, branches leaving one node add to 1.</li>
</ul>

<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Math for ML — lesson 8.2: events, conditional probability and independence</span><span class="lc-sub">The same conditional-probability foundation seen from the machine-learning side; read it after this lesson to see applications.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room — practise PT/FE papers</span><span class="lc-sub">Do the real papers with conditional and total probability questions to get used to the style.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Conditional_probability" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Conditional probability</span><span class="lc-sub">Definition, examples and common misreadings.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Law_of_total_probability" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Law of total probability</span><span class="lc-sub">The total probability formula and worked examples.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.5 · Montgomery mục 2.4 (Conditional Probability) + mục 2.5 (Multiplication and Total Probability Rules) — FLM Chương 2 (buổi 3–8)</span>
<h2>Khi đã biết một điều, xác suất đổi: xác suất có điều kiện "thu hẹp" không gian mẫu, quy tắc nhân đi dọc cây, xác suất toàn phần gộp các nhánh lại</h2>
<p class="lead">Bài 2.4 dạy bạn cộng và lấy bù. Bài này dạy ba công cụ làm việc với <strong>thông tin có sẵn</strong>: <strong>P(B | A)</strong> — xác suất của B <em>khi đã biết</em> A xảy ra; <strong>quy tắc nhân</strong> để tính "A rồi B" (đặc biệt khi rút <em>không hoàn lại</em>); và <strong>xác suất toàn phần</strong> để tính xác suất chung khi sản phẩm đến từ nhiều máy, nhiều ca. Học xong bạn đọc được các câu có từ khoá "given that" (biết rằng), "without replacement" (không hoàn lại), "randomly selected from the output of…" (chọn ngẫu nhiên từ sản lượng của…) và tránh được cái bẫy số một của chương: <strong>P(A | B) ≠ P(B | A)</strong>.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> giáo trình Montgomery &amp; Runger mục <strong>2.4</strong> (Conditional Probability — xác suất có điều kiện) và mục <strong>2.5</strong> (Multiplication and Total Probability Rules — quy tắc nhân và xác suất toàn phần) theo đánh số của FLM; một số bản in sau của giáo trình đánh số lệch một mục, nên hãy nhận ra mục theo <em>tên</em> — FLM Chương 2 (buổi 3–8), CLO2. Ký hiệu theo Montgomery: <strong>P(B | A)</strong>, biến cố bù <strong>A&#39;</strong>, giao <strong>A ∩ B</strong>. Bài trước: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">bài 2.4 — quy tắc cộng và biến cố bù</a> (bạn cần: P(A ∪ B), P(A&#39;), bảng hai chiều). Bài sau: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">bài 2.6 — độc lập</a> (khi nào biết A <em>không</em> làm đổi xác suất của B) và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">bài 2.7 — Bayes đi sâu</a> (đảo P(B | A) thành P(A | B)). Bài cũ cùng chương: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bayes">bài 2.2 — Xác suất có điều kiện, toàn phần &amp; Bayes</a> là bản tóm tắt công thức; bài này giảng <em>vì sao</em> chúng đúng, và kiểm từng con số bằng Python.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">P(B | A)</span><span class="v">đọc "P của B <strong>biết A</strong>" hay "P của B với điều kiện A" — xác suất B xảy ra <em>trong trường hợp</em> A đã xảy ra. Gạch đứng "|" đọc là "biết rằng" (given).</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">"A giao B" — cả A lẫn B cùng xảy ra (từ khoá: and, both).</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">"A phẩy" — biến cố bù, A không xảy ra.</span></div>
  <div class="kv"><span class="k">E<sub>1</sub>, E<sub>2</sub>, …, E<sub>k</sub></span><span class="v">đọc "E một, E hai, …, E ca" — danh sách k biến cố (ở đây là "k máy" hay "k ca"). Chữ nhỏ bên dưới là số thứ tự.</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">"xích-ma" — cộng hết lại các số theo sau nó. Σ P(B | E<sub>i</sub>) P(E<sub>i</sub>) nghĩa là: với từng i = 1, 2, …, k tính P(B | E<sub>i</sub>) × P(E<sub>i</sub>) rồi cộng lại.</span></div>
  <div class="kv"><span class="k">P(A) &gt; 0</span><span class="v">"P(A) lớn hơn 0" — điều kiện để chia cho P(A): không thể "biết A đã xảy ra" nếu A không bao giờ xảy ra.</span></div>
  <div class="kv"><span class="k">∅, ∪, |E|</span><span class="v">tập rỗng, hợp, số phần tử — như bài 2.3 và 2.4.</span></div>
</div>

<h3>1. Xác suất có điều kiện: thu hẹp không gian mẫu</h3>
<p>Hãy bắt đầu bằng đời thường. Bạn ở ký túc xá, hỏi "hôm nay mưa khả năng bao nhiêu?" — bạn đoán 30%. Nhưng nếu bạn nhìn ra cửa sổ thấy <em>trời đang kéo mây đen</em>, câu hỏi thành "khả năng mưa <strong>biết rằng</strong> trời đang kéo mây đen?" — con số tăng lên. Thông tin mới không làm trời đổi ý; nó chỉ làm bạn <em>loại bỏ những kịch bản không còn xảy ra được</em> (kịch bản trời quang) và chỉ xét phần còn lại. Đó chính là xác suất có điều kiện.</p>
<div class="formula"><span class="lbl">Xác suất có điều kiện (Montgomery)</span>P(B | A) = P(A ∩ B) / P(A)    với P(A) &gt; 0</div>
<ul>
  <li><strong>A</strong>: điều kiện — cái ta đã <em>biết</em> xảy ra (đứng sau dấu |). <strong>B</strong>: cái ta hỏi (đứng trước dấu |).</li>
  <li><strong>P(A ∩ B)</strong>: xác suất cả hai cùng xảy ra, tính trên <em>toàn bộ</em> không gian mẫu ban đầu. <strong>P(A)</strong>: xác suất của điều kiện, cũng trên toàn bộ không gian mẫu.</li>
  <li><strong>Điều kiện áp dụng:</strong> P(A) &gt; 0. Nếu P(A) = 0 thì P(B | A) không xác định (không chia cho 0).</li>
</ul>
<p><strong>Trực giác — "thu hẹp không gian mẫu":</strong> khi đã biết A, mọi kết cục nằm ngoài A bị loại; A trở thành "vũ trụ mới". Trong vũ trụ mới, B chỉ còn phần <em>nằm trong A</em>, tức A ∩ B. Tỉ lệ cần tìm là "phần của vũ trụ mới thuộc B" = A ∩ B so với A. Khi các kết cục đồng khả năng (bài 2.4), việc này chỉ là đếm:</p>
<div class="formula"><span class="lbl">Dạng đếm (kết cục đồng khả năng)</span>P(B | A) = |A ∩ B| / |A| = (số kết cục thuộc cả A và B) / (số kết cục thuộc A)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm điều kiện A</span><span class="lz-d">Từ sau "given that / biết rằng / trong số những…". Khoanh vùng A, bỏ hết kết cục ngoài A.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đếm phần B trong A</span><span class="lz-d">Chỉ xét kết cục nằm trong A ∩ B — phần B nằm ngoài A không còn tính.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chia cho A, không phải cho tất cả</span><span class="lz-d">Mẫu số là P(A) (hay |A|), <strong>không</strong> phải 1 (hay |S|). Đây là chỗ khác biệt duy nhất so với xác suất thường.</span></div>
</div>
<p><strong>Ví dụ nhỏ để thấy được:</strong> gieo hai xúc xắc cân đối (36 kết cục). Gọi A = "hai mặt giống nhau" (6 kết cục), B = "tổng ≥ 10". Không điều kiện, P(B) = 6/36 = 1/6. Nhưng biết A, vũ trụ chỉ còn 6 cặp đôi (1,1)…(6,6); trong đó tổng ≥ 10 chỉ có (5,5) và (6,6) nên P(B | A) = 2/6 = 1/3 — gấp đôi P(B). Chương trình ở mục 🐍 bên dưới in lại số này.</p>

<h4>1.1 Những tính chất cần nhớ</h4>
<ul>
  <li><strong>P(B | A) là một xác suất thật sự:</strong> luôn nằm trong [0, 1], và P(B&#39; | A) = 1 − P(B | A) (cộng hai nhánh "B" và "không B" trong vũ trụ A thì được 100%). Quy tắc bù của bài 2.4 dùng được <em>bên trong</em> điều kiện.</li>
  <li><strong>Hai chiều khác nhau:</strong> P(B | A) và P(A | B) có <em>cùng tử số</em> P(A ∩ B) nhưng <em>khác mẫu số</em> (P(A) vs P(B)) nên nói chung khác nhau — xem mục 5.</li>
  <li><strong>Nếu… thì sao:</strong> nếu B nằm hoàn toàn trong A (B ⊆ A) thì A ∩ B = B và P(B | A) = P(B)/P(A) ≥ P(B). Nếu A và B xung khắc (A ∩ B = ∅) thì P(B | A) = 0 — biết A xảy ra thì chắc chắn B không xảy ra. Nếu biết A mà xác suất của B <em>không đổi</em>, P(B | A) = P(B), ta nói A và B độc lập — chủ đề của bài 2.6.</li>
</ul>

<h4>1.2 Từ khoá trong đề tiếng Anh báo hiệu "có điều kiện"</h4>
<table>
<thead><tr><th>Cụm trong đề</th><th>Nghĩa tiếng Việt</th><th>Cách đọc thành P(…)</th></tr></thead>
<tbody>
<tr><td>given that A, … / knowing that A</td><td>biết rằng A</td><td>A là điều kiện, đứng sau dấu |</td></tr>
<tr><td>if A has occurred / provided that A</td><td>nếu A đã xảy ra</td><td>như trên</td></tr>
<tr><td>of those who … / among the … that …</td><td>trong số những cái … thì …</td><td>"những cái …" là điều kiện A; cũng là mẫu số</td></tr>
<tr><td>what fraction of the defective parts came from machine 2?</td><td>trong số hàng lỗi, bao nhiêu phần từ máy 2?</td><td>P(máy 2 | lỗi) — điều kiện là "lỗi"</td></tr>
<tr><td>the probability that a part from machine 2 is defective</td><td>xác suất một sản phẩm của máy 2 bị lỗi</td><td>P(lỗi | máy 2) — điều kiện là "máy 2"</td></tr>
</tbody>
</table>
<p>Hai dòng cuối là cặp dễ nhầm nhất: <em>cái đứng sau "from / of / among / given" mới là điều kiện</em>. Hãy tự hỏi "mình đang giới hạn vào nhóm nào?" — nhóm đó là điều kiện.</p>

<h3>2. Đọc xác suất có điều kiện từ bảng hai chiều</h3>
<p>Bảng hai chiều (bài 2.4) là cách dễ nhất để "thấy" việc thu hẹp. Ví dụ (số giả định): log của 500 request tới một dịch vụ, chia theo server xử lý và kết quả:</p>
<table>
<thead><tr><th></th><th>OK</th><th>Lỗi 5xx</th><th>Tổng dòng</th></tr></thead>
<tbody>
<tr><td><strong>Server A</strong></td><td>270</td><td>30</td><td>300</td></tr>
<tr><td><strong>Server B</strong></td><td>185</td><td>15</td><td>200</td></tr>
<tr><td><strong>Tổng cột</strong></td><td>455</td><td>45</td><td>500</td></tr>
</tbody>
</table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Không điều kiện</span><span class="lz-v">P(5xx) = 45 / 500 — chia cho TỔNG CẢ BẢNG (500)</span></div>
  <div class="lz-layer"><span class="lz-k">Điều kiện "Server A"</span><span class="lz-v">P(5xx | A) = 30 / 300 — chỉ nhìn DÒNG A, chia cho TỔNG DÒNG A</span></div>
  <div class="lz-layer"><span class="lz-k">Điều kiện "Lỗi 5xx"</span><span class="lz-v">P(A | 5xx) = 30 / 45 — chỉ nhìn CỘT 5xx, chia cho TỔNG CỘT 5xx</span></div>
  <div class="lz-layer"><span class="lz-k">Giao</span><span class="lz-v">P(A và 5xx) = 30 / 500 — một ô, chia cho TỔNG CẢ BẢNG (không phải xác suất có điều kiện)</span></div>
</div>
<p><strong>Quy tắc đọc bảng:</strong> điều kiện cho bạn biết <em>nhìn hàng nào / cột nào</em>; mẫu số luôn là tổng của hàng/cột đó; tử số là ô giao với câu hỏi. Ví dụ 1 bên dưới tính đủ các con số này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia cho tổng cả bảng khi đề đã cho điều kiện.</strong> "Biết server A, xác suất lỗi?" mà bạn tính 30/500 = 0.06 là sai (đó là P(A và 5xx), xác suất <em>giao</em>). Đáp án đúng 30/300 = 0.1. Đề thi hay đặt cả hai con số này làm phương án — một cái là bẫy. Cách tránh: viết ra "mẫu số là tổng hàng/cột nào?" trước khi bấm máy.</p></div>

<h3>3. Quy tắc nhân: "A rồi B" nhân các bước lại</h3>
<p>Viết lại định nghĩa P(B | A) = P(A ∩ B) / P(A) bằng cách nhân hai vế với P(A), ta được quy tắc nhân:</p>
<div class="formula"><span class="lbl">Quy tắc nhân (multiplication rule)</span>P(A ∩ B) = P(B | A) · P(A) = P(A | B) · P(B)</div>
<ul>
  <li><strong>P(A)</strong>: xác suất bước 1 xảy ra. <strong>P(B | A)</strong>: xác suất bước 2 xảy ra <em>sau khi</em> bước 1 đã xảy ra — chú ý mẫu số mới.</li>
  <li><strong>Điều kiện:</strong> luôn đúng (khi các xác suất điều kiện xác định). Hai cách viết cho cùng một xác suất giao; chọn cách nào có số sẵn.</li>
</ul>
<p><strong>Trực giác:</strong> để "bước 1 rồi bước 2" xảy ra, bước 1 phải xảy ra trước (xác suất P(A)); rồi <em>trong số những lần bước 1 xảy ra</em>, một tỉ lệ P(B | A) lần bước 2 cũng xảy ra. Ví dụ: 60% sinh viên có laptop; trong số đó 50% dùng Linux; vậy 0.6 × 0.5 = 30% sinh viên vừa có laptop vừa dùng Linux (số giả định). Mở rộng cho ba bước:</p>
<div class="formula"><span class="lbl">Quy tắc nhân cho ba biến cố</span>P(A ∩ B ∩ C) = P(A) · P(B | A) · P(C | A ∩ B)</div>
<ul>
  <li><strong>P(C | A ∩ B)</strong>: xác suất bước 3 <em>biết rằng cả bước 1 và bước 2 đã xảy ra</em>. Cứ thêm bước thì thêm một thừa số, điều kiện dài ra theo.</li>
</ul>

<h4>3.1 Rút không hoàn lại (without replacement) và sơ đồ cây</h4>
<p>Từ khoá <strong>without replacement</strong> (không hoàn lại), <strong>successively / in sequence</strong> (lần lượt) báo rằng mỗi lần rút làm <em>thay đổi</em> thành phần của hộp, nên xác suất lần sau có điều kiện. Ví dụ: hộp 12 linh kiện có 3 cái lỗi. Rút lần 1: P(lỗi) = 3/12. Nếu lần 1 ra lỗi, hộp còn 11 cái với 2 lỗi, nên P(lần 2 lỗi | lần 1 lỗi) = 2/11 — khác 3/12. Nếu <em>có</em> hoàn lại (with replacement) thì hộp được khôi phục và mọi lần đều 3/12.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gốc cây: bắt đầu, hộp có 9 tốt + 3 lỗi</div><div class="lz-nsub">Mỗi nhánh ghi xác suất CÓ ĐIỀU KIỆN của bước đó; các nhánh xuất phát từ một nút cộng bằng 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lần 1 → Tốt (9/12) hoặc Lỗi (3/12)</div><div class="lz-nsub">Hai nhánh: 9/12 + 3/12 = 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lần 2, sau nhánh "Tốt" → Tốt (8/11) hoặc Lỗi (3/11)</div><div class="lz-nsub">Hộp còn 8 tốt + 3 lỗi = 11. Sau nhánh "Lỗi" → Tốt (9/11) hoặc Lỗi (2/11).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xác suất một đường đi = NHÂN các nhánh dọc đường</div><div class="lz-nsub">Tốt–Tốt–Tốt: 9/12 × 8/11 × 7/10. Chính là quy tắc nhân. Muốn xác suất của nhiều đường thì CỘNG các đường (chúng xung khắc).</div></div></div>
</div>
<div class="callout ok"><strong>Mẹo nhớ:</strong> dọc theo một đường của cây thì <strong>nhân</strong>; gộp nhiều đường cuối cùng cùng thoả yêu cầu thì <strong>cộng</strong>. "Ít nhất một lỗi" thường nhanh hơn bằng bù: 1 − P(không lỗi nào) (bài 2.4).</div>

<h3>4. Phân hoạch và xác suất toàn phần</h3>
<p>Tình huống thật: nhà máy có 3 máy, mỗi máy cho tỉ lệ lỗi riêng. Một sản phẩm lấy ngẫu nhiên từ toàn bộ sản lượng bị lỗi với xác suất bao nhiêu? Ta không biết nó do máy nào làm — nên phải xét <em>từng khả năng</em> rồi gộp lại. Muốn gộp đúng, các khả năng phải chia thế giới thành các phần không chồng nhau và không bỏ sót, gọi là <strong>phân hoạch</strong> (partition).</p>
<p><strong>Phân hoạch</strong> E<sub>1</sub>, E<sub>2</sub>, …, E<sub>k</sub> của không gian mẫu S thoả hai điều kiện (Montgomery gọi: <em>mutually exclusive and exhaustive</em> — xung khắc đôi một và vét hết): (i) hai biến cố khác nhau không cùng xảy ra, E<sub>i</sub> ∩ E<sub>j</sub> = ∅; (ii) hợp của chúng là S, E<sub>1</sub> ∪ … ∪ E<sub>k</sub> = S — mỗi kết cục thuộc <em>đúng một</em> E<sub>i</sub>. Hệ quả: P(E<sub>1</sub>) + … + P(E<sub>k</sub>) = 1.</p>
<div class="formula"><span class="lbl">Xác suất toàn phần (total probability rule)</span>P(B) = P(B | E<sub>1</sub>)P(E<sub>1</sub>) + P(B | E<sub>2</sub>)P(E<sub>2</sub>) + … + P(B | E<sub>k</sub>)P(E<sub>k</sub>) = Σ P(B | E<sub>i</sub>) · P(E<sub>i</sub>)<br>Trường hợp hai mảnh: P(B) = P(B | A)P(A) + P(B | A&#39;)P(A&#39;)</div>
<ul>
  <li><strong>B</strong>: biến cố ta muốn tính xác suất chung (vd "sản phẩm lỗi"). <strong>E<sub>i</sub></strong>: các mảnh của phân hoạch (vd "do máy i làm"). <strong>P(E<sub>i</sub>)</strong>: tỉ trọng của mảnh — đo trên toàn bộ. <strong>P(B | E<sub>i</sub>)</strong>: xác suất B <em>trong</em> mảnh i (vd tỉ lệ lỗi của máy i).</li>
  <li><strong>Điều kiện áp dụng:</strong> các E<sub>i</sub> phải là phân hoạch (không chồng, không sót, P(E<sub>i</sub>) cộng lại bằng 1). Không thoả ⇒ công thức cho kết quả sai.</li>
</ul>
<p><strong>Trực giác — trung bình có trọng số:</strong> mỗi số hạng P(B | E<sub>i</sub>)P(E<sub>i</sub>) = P(B ∩ E<sub>i</sub>) (quy tắc nhân) là "phần của B nằm trong mảnh i"; B là ghép các phần đó lại. Giống cách tính điểm môn học: điểm tổng = Σ (tỉ trọng × điểm thành phần). Máy nào sản xuất nhiều thì ảnh hưởng nhiều đến tỉ lệ lỗi chung. Vì vậy <strong>trung bình đơn giản</strong> các tỉ lệ lỗi (cộng rồi chia số máy) là sai trừ khi các máy sản xuất bằng nhau.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chia thế giới thành mảnh</span><span class="lz-d">Máy 1/2/3 (hoặc ca sáng/chiều/tối). Kiểm tra P(E<sub>1</sub>) + … + P(E<sub>k</sub>) = 1.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mỗi mảnh: nhân tỉ trọng × tỉ lệ</span><span class="lz-d">P(B | E<sub>i</sub>) × P(E<sub>i</sub>) = P(B ∩ E<sub>i</sub>) — phần "lỗi" đến từ mảnh i.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cộng các mảnh lại</span><span class="lz-d">P(B) = tổng các phần. Kết quả luôn nằm giữa tỉ lệ nhỏ nhất và lớn nhất của các mảnh — dùng để tự kiểm.</span></div>
</div>
<p><strong>Nếu… thì sao:</strong> máy M3 (lỗi nhiều nhất) tăng sản lượng từ 20% lên 40% (các máy khác co lại tương ứng) thì tỉ lệ lỗi chung <em>tăng</em>, dù tỉ lệ lỗi của từng máy không đổi — chỉ vì "cơ cấu" thay đổi. Bạn sẽ gặp đúng hiện tượng này khi đọc dashboard tỉ lệ lỗi theo vùng (xem phần ★ và mục "Ở công ty").</p>

<h3>5. Cái bẫy số một: P(A | B) ≠ P(B | A)</h3>
<p>Hai xác suất này dùng cùng tử số P(A ∩ B) nhưng chia cho hai mẫu số khác nhau: P(B | A) = P(A ∩ B)/P(A), còn P(A | B) = P(A ∩ B)/P(B). Khi P(A ∩ B) &gt; 0, chúng chỉ bằng nhau nếu P(A) = P(B). Hãy nhìn bằng số, dùng dây chuyền ba máy:</p>
<table>
<thead><tr><th></th><th>M1</th><th>M2</th><th>M3</th></tr></thead>
<tbody>
<tr><td>Tỉ trọng sản lượng P(M<sub>i</sub>)</td><td>0.50</td><td>0.30</td><td>0.20</td></tr>
<tr><td>Tỉ lệ lỗi trong máy P(D | M<sub>i</sub>)</td><td>0.02</td><td>0.03</td><td>0.05</td></tr>
<tr><td>Tỉ trọng máy trong đống lỗi P(M<sub>i</sub> | D)</td><td>0.3448</td><td>0.3103</td><td>0.3448</td></tr>
</tbody>
</table>
<p>Máy M3 có tỉ lệ lỗi <em>trong máy</em> chỉ 5%, nhưng chiếm tới 34.48% <em>trong số hàng lỗi</em>: hai con số trả lời hai câu hỏi khác nhau. Xem lại các cặp trong mục 1.2: <em>cái đứng sau "from/of/among/given" mới là điều kiện</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đảo chiều điều kiện.</strong> "95% sản phẩm lỗi bị máy kiểm tra phát hiện" là P(phát hiện | lỗi) = 0.95. Nó <em>không</em> có nghĩa "95% sản phẩm bị phát hiện là lỗi" (P(lỗi | phát hiện)). Hai số này có thể cách xa nhau, đặc biệt khi lỗi hiếm. Cách tránh: đọc lại câu hỏi và gạch chân "nhóm đã biết" — đó là điều kiện. Cách chuyển chiều đúng (cần P(A), P(B)) là định lý Bayes ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">bài 2.7</a>; ở bài này chỉ cần nhớ: <strong>hai chiều khác nhau</strong>.</p></div>
<div class="callout warn"><strong>Liên hệ đời thật:</strong> "Trong số sinh viên rớt MAS291, 90% hay nghỉ học" (số giả định) <em>không</em> suy ra "90% sinh viên hay nghỉ học thì rớt". Ví dụ 4 ở dưới và câu 6 phần 🎯 cho bạn con số cụ thể.</div>

<h3>6. Chọn công thức nào? Cây quyết định</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Đề có "biết rằng / given / among those"?</span><span class="lz-d">Có → xác suất có điều kiện: P(B | A) = P(A ∩ B)/P(A), hoặc đếm trong không gian đã thu hẹp (bảng: chia cho tổng hàng/cột điều kiện).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Đề hỏi "A rồi B" / rút lần lượt không hoàn lại?</span><span class="lz-d">Có → quy tắc nhân, vẽ cây: nhân các nhánh; mẫu số giảm sau mỗi lần rút.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Sản phẩm "chọn ngẫu nhiên từ toàn bộ" của nhiều máy/ca/hộp, hỏi xác suất chung?</span><span class="lz-d">Có → xác suất toàn phần: Σ P(B | E<sub>i</sub>) P(E<sub>i</sub>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Đã biết kết quả (lỗi), hỏi "do máy nào"?</span><span class="lz-d">Điều kiện đảo chiều → tính P(E<sub>i</sub> ∩ B)/P(B); gốc của Bayes (bài 2.7). Đề cương bài này: chỉ cần thấy khác chiều.</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 — Đọc từ bảng hai chiều (dễ)</h4>
<p><strong>Đề:</strong> Bảng log ở mục 2 (500 request: server A 300 request, 30 lỗi 5xx; server B 200 request, 15 lỗi 5xx; số giả định). Chọn ngẫu nhiên một request. Tính: (a) P(5xx); (b) P(5xx | A); (c) P(5xx | B); (d) P(A | 5xx).</p>
<p><strong>Nhận diện dạng:</strong> "Biết server A" → điều kiện A, nhìn dòng A; "Biết lỗi 5xx" → điều kiện là cột 5xx; (a) không có điều kiện.</p>
<p><strong>Thay số:</strong></p>
<p>(a) P(5xx) = (30 + 15)/500 = 45/500 = <strong>0.0900</strong><br>(b) P(5xx | A) = 30/300 = <strong>0.1000</strong><br>(c) P(5xx | B) = 15/200 = <strong>0.0750</strong><br>(d) P(A | 5xx) = 30/45 = <strong>0.6667</strong></p>
<p><strong>Kết luận:</strong> server A lỗi nhiều hơn B (10% so với 7.5%); và 66.67% số request lỗi đến từ A — con số này <em>không</em> phải 10%, đó là hai chiều khác nhau. Kiểm tra: P(5xx) = 0.09 nằm giữa 0.075 và 0.10, đúng như trung bình có trọng số (A chiếm 60% lưu lượng).</p>
<pre><code class="language-python"># Bảng hai chiều: 500 request, 2 server (A, B) x kết quả (OK, 5xx) -- số giả định
bang = {
    ("A", "OK"): 270, ("A", "5xx"): 30,
    ("B", "OK"): 185, ("B", "5xx"): 15,
}
tong = sum(bang.values())
n_A = bang[("A", "OK")] + bang[("A", "5xx")]
n_B = bang[("B", "OK")] + bang[("B", "5xx")]
n_loi = bang[("A", "5xx")] + bang[("B", "5xx")]

print("Tổng số request =", tong)
print("P(5xx) =", n_loi, "/", tong, "=", round(n_loi / tong, 4))
print("P(A) =", n_A, "/", tong, "=", round(n_A / tong, 4))
print("P(A và 5xx) =", bang[("A", "5xx")], "/", tong, "=", round(bang[("A", "5xx")] / tong, 4))

# Có điều kiện: chỉ nhìn một hàng / một cột, chia cho TỔNG của hàng / cột đó
p_loi_biet_A = bang[("A", "5xx")] / n_A
p_loi_biet_B = bang[("B", "5xx")] / n_B
p_A_biet_loi = bang[("A", "5xx")] / n_loi
print("P(5xx | A) =", bang[("A", "5xx")], "/", n_A, "=", round(p_loi_biet_A, 4))
print("P(5xx | B) =", bang[("B", "5xx")], "/", n_B, "=", round(p_loi_biet_B, 4))
print("P(A | 5xx) =", bang[("A", "5xx")], "/", n_loi, "=", round(p_A_biet_loi, 4))

# Kiểm bằng định nghĩa P(B|A) = P(A giao B) / P(A)
dn = (bang[("A", "5xx")] / tong) / (n_A / tong)
print("Theo định nghĩa P(5xx | A) =", round(dn, 4))
</code></pre>
<div class="out">Tổng số request = 500
P(5xx) = 45 / 500 = 0.09
P(A) = 300 / 500 = 0.6
P(A và 5xx) = 30 / 500 = 0.06
P(5xx | A) = 30 / 300 = 0.1
P(5xx | B) = 15 / 200 = 0.075
P(A | 5xx) = 30 / 45 = 0.6667
Theo định nghĩa P(5xx | A) = 0.1</div>

<h4>Ví dụ 2 — Quy tắc nhân, rút không hoàn lại (trung bình)</h4>
<p><strong>Đề:</strong> Hộp có 12 linh kiện, trong đó 3 cái lỗi. Rút lần lượt 3 cái <em>without replacement</em>. Tính: (a) P(cả 3 đều tốt); (b) P(ít nhất 1 cái lỗi); (c) P(cái thứ hai lỗi | cái thứ nhất lỗi); (d) nếu rút <em>có</em> hoàn lại thì (a) bằng bao nhiêu?</p>
<p><strong>Nhận diện dạng:</strong> "lần lượt, without replacement" → quy tắc nhân 3 bước, mẫu số giảm 12 → 11 → 10; "ít nhất một" → bù.</p>
<p><strong>Thay số:</strong></p>
<p>(a) P(TTT) = P(T<sub>1</sub>) · P(T<sub>2</sub> | T<sub>1</sub>) · P(T<sub>3</sub> | T<sub>1</sub> ∩ T<sub>2</sub>) = 9/12 × 8/11 × 7/10 = 504/1320 = 21/55 ≈ <strong>0.3818</strong><br>(b) P(≥ 1 lỗi) = 1 − 0.3818 ≈ <strong>0.6182</strong><br>(c) Hộp còn 11 cái, 2 lỗi: P = 2/11 ≈ <strong>0.1818</strong><br>(d) Có hoàn lại: (9/12)<sup>3</sup> = 0.75<sup>3</sup> ≈ <strong>0.4219</strong></p>
<p><strong>Kết luận:</strong> rút không hoàn lại làm xác suất "toàn tốt" thấp hơn (0.3818 &lt; 0.4219) — vì sau mỗi lần rút tốt, tỉ lệ lỗi trong hộp tăng lên. Đoạn mã còn đếm vét cạn 12·11·10 = 1320 cách rút có thứ tự để kiểm.</p>
<pre><code class="language-python">from itertools import permutations
from fractions import Fraction

# Hộp 12 linh kiện, trong đó 3 cái lỗi (L) và 9 cái tốt (T). Lấy 3 cái lần lượt, không hoàn lại.
hop = ["L"] * 3 + ["T"] * 9

# Quy tắc nhân: P(A giao B giao C) = P(A) * P(B | A) * P(C | A giao B)
p_ttt = Fraction(9, 12) * Fraction(8, 11) * Fraction(7, 10)
print("P(3 cái đều tốt) =", p_ttt, "=", round(float(p_ttt), 4))
print("P(ít nhất 1 cái lỗi) = 1 - P(đều tốt) =", round(float(1 - p_ttt), 4))
p_lll = Fraction(3, 12) * Fraction(2, 11) * Fraction(1, 10)
print("P(3 cái đều lỗi) =", p_lll, "=", round(float(p_lll), 4))
print("P(cái 2 lỗi | cái 1 lỗi) = 2/11 =", round(2 / 11, 4))

# Có hoàn lại thì mỗi lần lại là 3/12: so sánh
print("Nếu CÓ hoàn lại, P(3 cái đều tốt) =", round((9 / 12) ** 3, 4))

# Kiểm bằng liệt kê vét cạn: mọi cách chọn có thứ tự 3 trong 12 vị trí
tong = 0
dem_ttt = 0
dem_cai2_loi_va_cai1_loi = 0
dem_cai1_loi = 0
for p in permutations(range(12), 3):
    tong += 1
    ba = [hop[i] for i in p]
    if ba == ["T", "T", "T"]:
        dem_ttt += 1
    if ba[0] == "L":
        dem_cai1_loi += 1
        if ba[1] == "L":
            dem_cai2_loi_va_cai1_loi += 1
print("Số cách chọn có thứ tự =", tong)
print("Vét cạn P(đều tốt) =", dem_ttt, "/", tong, "=", round(dem_ttt / tong, 4))
print("Vét cạn P(cái 2 lỗi | cái 1 lỗi) =", dem_cai2_loi_va_cai1_loi, "/", dem_cai1_loi, "=", round(dem_cai2_loi_va_cai1_loi / dem_cai1_loi, 4))
</code></pre>
<div class="out">P(3 cái đều tốt) = 21/55 = 0.3818
P(ít nhất 1 cái lỗi) = 1 - P(đều tốt) = 0.6182
P(3 cái đều lỗi) = 1/220 = 0.0045
P(cái 2 lỗi | cái 1 lỗi) = 2/11 = 0.1818
Nếu CÓ hoàn lại, P(3 cái đều tốt) = 0.4219
Số cách chọn có thứ tự = 1320
Vét cạn P(đều tốt) = 504 / 1320 = 0.3818
Vét cạn P(cái 2 lỗi | cái 1 lỗi) = 60 / 330 = 0.1818</div>

<h4>Ví dụ 3 — Xác suất toàn phần, dây chuyền nhiều máy (khá)</h4>
<p><strong>Đề:</strong> Dây chuyền có 3 máy M1, M2, M3 sản xuất lần lượt 50%, 30%, 20% tổng sản lượng; tỉ lệ sản phẩm lỗi (defective, D) của từng máy là 2%, 3%, 5% (số ví dụ). Một sản phẩm <em>randomly selected from the total output</em> (chọn ngẫu nhiên từ tổng sản lượng). Tính (a) P(D); (b) trung bình đơn giản của 3 tỉ lệ lỗi và vì sao nó sai; (c) P(D | M3) và P(M3 | D).</p>
<p><strong>Nhận diện dạng:</strong> "từ tổng sản lượng của nhiều máy" → toàn phần; (c) hai chiều ngược nhau.</p>
<p><strong>Thay số:</strong></p>
<p>Kiểm phân hoạch: 0.50 + 0.30 + 0.20 = 1<br>(a) P(D) = 0.02 × 0.50 + 0.03 × 0.30 + 0.05 × 0.20 = 0.0100 + 0.0090 + 0.0100 = <strong>0.0290</strong><br>(b) (0.02 + 0.03 + 0.05)/3 ≈ 0.0333 — sai vì M1 sản xuất nhiều nhất mà lỗi ít nhất, cần trọng số<br>(c) P(D | M3) = <strong>0.05</strong> (đề cho). P(M3 | D) = P(D ∩ M3)/P(D) = 0.0100/0.0290 ≈ <strong>0.3448</strong></p>
<p><strong>Kết luận:</strong> 2.9% sản phẩm của cả dây chuyền lỗi; M3 chỉ làm 20% sản phẩm nhưng chiếm 34.48% số hàng lỗi. Tự kiểm: 0.029 nằm giữa 0.02 và 0.05, gần các máy lớn hơn.</p>
<pre><code class="language-python"># Dây chuyền 3 máy: tỉ lệ sản lượng P(Mi) và tỉ lệ lỗi P(D | Mi)  (số ví dụ)
may = ["M1", "M2", "M3"]
p_may = {"M1": 0.50, "M2": 0.30, "M3": 0.20}
p_loi_biet = {"M1": 0.02, "M2": 0.03, "M3": 0.05}

print("Tổng P(Mi) =", round(sum(p_may.values()), 4), "(phải bằng 1)")
p_loi = 0
for m in may:
    phan = p_loi_biet[m] * p_may[m]          # quy tắc nhân: P(D giao Mi)
    p_loi += phan
    print(f"P(D giao {m}) = P(D | {m}) * P({m}) = {p_loi_biet[m]} * {p_may[m]} = {phan:.4f}")
print("P(D) = tổng các phần =", round(p_loi, 4))

# Sai lầm: lấy trung bình đơn giản các tỉ lệ lỗi
tb = sum(p_loi_biet.values()) / 3
print("Trung bình đơn giản (SAI) =", round(tb, 4))

# Chiều ngược lại: P(M3 | D) = P(D giao M3) / P(D)
p_m3_biet_loi = (p_loi_biet["M3"] * p_may["M3"]) / p_loi
print("P(D | M3) =", p_loi_biet["M3"])
print("P(M3 | D) =", round(p_m3_biet_loi, 4), " &lt;- khác hẳn P(D | M3)")
for m in may:
    print(f"P({m} | D) = {p_loi_biet[m] * p_may[m] / p_loi:.4f}")
</code></pre>
<div class="out">Tổng P(Mi) = 1.0 (phải bằng 1)
P(D giao M1) = P(D | M1) * P(M1) = 0.02 * 0.5 = 0.0100
P(D giao M2) = P(D | M2) * P(M2) = 0.03 * 0.3 = 0.0090
P(D giao M3) = P(D | M3) * P(M3) = 0.05 * 0.2 = 0.0100
P(D) = tổng các phần = 0.029
Trung bình đơn giản (SAI) = 0.0333
P(D | M3) = 0.05
P(M3 | D) = 0.3448  &lt;- khác hẳn P(D | M3)
P(M1 | D) = 0.3448
P(M2 | D) = 0.3103
P(M3 | D) = 0.3448</div>

<h4>Ví dụ 4 — Kết hợp toàn phần và rút không hoàn lại (ngang đề FE)</h4>
<p><strong>Đề:</strong> Gieo một xúc xắc cân đối: ra 1 hoặc 2 thì chọn hộp I (4 bi đỏ, 6 bi xanh); ra 3, 4, 5, 6 thì chọn hộp II (7 bi đỏ, 3 bi xanh). Từ hộp đã chọn, lấy 2 bi lần lượt <em>without replacement</em>. Tính: (a) P(bi đầu đỏ); (b) P(cả hai bi đỏ); (c) P(bi thứ hai đỏ | bi thứ nhất đỏ).</p>
<p><strong>Nhận diện dạng:</strong> hai tầng — chọn hộp (phân hoạch I, II) rồi rút không hoàn lại trong hộp ⇒ toàn phần, trong mỗi mảnh dùng quy tắc nhân; (c) có điều kiện.</p>
<p><strong>Thay số:</strong></p>
<p>P(I) = 2/6 = 1/3; P(II) = 4/6 = 2/3<br>(a) P(đỏ) = P(đỏ | I)P(I) + P(đỏ | II)P(II) = 0.4 × 1/3 + 0.7 × 2/3 = 2/15 + 7/15 = 9/15 = <strong>0.6000</strong><br>(b) P(2 đỏ | I) = 4/10 × 3/9 = 12/90 = 2/15; P(2 đỏ | II) = 7/10 × 6/9 = 42/90 = 7/15<br>P(2 đỏ) = 1/3 × 2/15 + 2/3 × 7/15 = 2/45 + 14/45 = 16/45 ≈ <strong>0.3556</strong><br>(c) P(bi 2 đỏ | bi 1 đỏ) = P(2 đỏ)/P(bi 1 đỏ) = (16/45)/(3/5) = 16/27 ≈ <strong>0.5926</strong></p>
<p><strong>Kết luận:</strong> bi thứ hai đỏ với xác suất 0.5926, thấp hơn một chút so với 0.6 của bi đầu. Hai tác động ngược chiều: lấy đi một bi đỏ làm hộp bớt đỏ (kéo xuống), nhưng thấy bi đầu đỏ lại cho thêm bằng chứng đang ở hộp II giàu bi đỏ (kéo lên); tác động đầu thắng nhẹ. Mô phỏng 200000 lần cho số rất gần (0.5922).</p>
<pre><code class="language-python">from fractions import Fraction as F

# Gieo xúc xắc cân đối: ra 1 hoặc 2 -&gt; chọn hộp I; ra 3..6 -&gt; chọn hộp II.
# Hộp I: 4 bi đỏ + 6 bi xanh. Hộp II: 7 bi đỏ + 3 bi xanh.
p_I, p_II = F(2, 6), F(4, 6)

# (a) Lấy 1 bi: xác suất toàn phần
p_do_I, p_do_II = F(4, 10), F(7, 10)
p_do = p_I * p_do_I + p_II * p_do_II
print("P(I) =", p_I, " P(II) =", p_II)
print("P(đỏ) = P(đỏ|I)P(I) + P(đỏ|II)P(II) =", p_I * p_do_I, "+", p_II * p_do_II, "=", p_do, "=", round(float(p_do), 4))

# (b) Lấy 2 bi lần lượt không hoàn lại từ hộp đã chọn: P(cả hai đỏ)
hai_do_I = F(4, 10) * F(3, 9)
hai_do_II = F(7, 10) * F(6, 9)
print("P(2 đỏ | I) =", hai_do_I, " P(2 đỏ | II) =", hai_do_II)
p_hai_do = p_I * hai_do_I + p_II * hai_do_II
print("P(2 đỏ) =", p_hai_do, "=", round(float(p_hai_do), 4))

# (c) Biết bi thứ nhất đỏ, xác suất bi thứ hai đỏ? = P(2 đỏ) / P(bi 1 đỏ)
print("P(bi 2 đỏ | bi 1 đỏ) =", round(float(p_hai_do / p_do), 4))
print("Lưu ý: khác P(đỏ) =", round(float(p_do), 4), "vì bi thứ nhất cho biết thêm về hộp")

# Kiểm bằng mô phỏng
import random
random.seed(291)
N = 200000
d1 = d2 = 0
for _ in range(N):
    hop = [1] * 4 + [0] * 6 if random.randint(1, 6) &lt;= 2 else [1] * 7 + [0] * 3
    a, b = random.sample(hop, 2)   # lấy 2 bi không hoàn lại
    d1 += a
    d2 += a and b
print("Mô phỏng P(bi 1 đỏ) =", round(d1 / N, 4))
print("Mô phỏng P(2 đỏ) =", round(d2 / N, 4))
print("Mô phỏng P(bi 2 đỏ | bi 1 đỏ) =", round(d2 / d1, 4))
</code></pre>
<div class="out">P(I) = 1/3  P(II) = 2/3
P(đỏ) = P(đỏ|I)P(I) + P(đỏ|II)P(II) = 2/15 + 7/15 = 3/5 = 0.6
P(2 đỏ | I) = 2/15  P(2 đỏ | II) = 7/15
P(2 đỏ) = 16/45 = 0.3556
P(bi 2 đỏ | bi 1 đỏ) = 0.5926
Lưu ý: khác P(đỏ) = 0.6 vì bi thứ nhất cho biết thêm về hộp
Mô phỏng P(bi 1 đỏ) = 0.6018
Mô phỏng P(2 đỏ) = 0.3564
Mô phỏng P(bi 2 đỏ | bi 1 đỏ) = 0.5922</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình dưới đây làm ba việc: (1) <em>thấy</em> việc thu hẹp không gian mẫu bằng cách liệt kê 36 cặp xúc xắc; (2) mô phỏng dây chuyền 3 máy 200000 sản phẩm để thấy P(D | M<sub>i</sub>) (tỉ lệ lỗi <em>trong</em> máy) khác P(M<sub>i</sub> | D) (tỉ trọng máy <em>trong</em> đống lỗi); (3) kiểm P(B | A) + P(B&#39; | A) = 1. Lưu thành <code>mo_phong.py</code>, chạy <code>python3 mo_phong.py</code> (Mac) hoặc <code>py mo_phong.py</code> (Windows). Dòng <code>random.seed(291)</code> cố định dãy ngẫu nhiên nên bạn thấy đúng output bên dưới.</p>
<pre><code class="language-python">import random
from fractions import Fraction as F

# ---- Phần 1: "thu hẹp không gian mẫu" với hai xúc xắc cân đối ----
S = [(a, b) for a in range(1, 7) for b in range(1, 7)]       # 36 kết cục đồng khả năng
A = [o for o in S if o[0] == o[1]]                            # A: hai mặt giống nhau
B = [o for o in S if o[0] + o[1] &gt;= 10]                       # B: tổng &gt;= 10
AB = [o for o in A if o in B]
print("|S| =", len(S), " |A| =", len(A), " |B| =", len(B), " |A giao B| =", len(AB))
print("P(B) =", F(len(B), len(S)), "=", round(len(B) / len(S), 4))
print("P(B | A) theo định nghĩa =", F(len(AB), len(S)) / F(len(A), len(S)))
print("P(B | A) đếm trong không gian đã thu hẹp =", F(len(AB), len(A)))

# ---- Phần 2: mô phỏng dây chuyền 3 máy, đếm tần suất ----
random.seed(291)
N = 200000
p_may = [0.50, 0.30, 0.20]
p_loi = [0.02, 0.03, 0.05]
dem_may = [0, 0, 0]
dem_loi_trong_may = [0, 0, 0]
tong_loi = 0
for _ in range(N):
    m = random.choices([0, 1, 2], weights=p_may)[0]     # sản phẩm do máy nào làm
    loi = random.random() &lt; p_loi[m]                     # có lỗi không
    dem_may[m] += 1
    if loi:
        dem_loi_trong_may[m] += 1
        tong_loi += 1
print("Số sản phẩm mô phỏng =", N)
print("P(D) mô phỏng =", round(tong_loi / N, 4), "| lý thuyết = 0.029")
for i in range(3):
    pd_m = dem_loi_trong_may[i] / dem_may[i]
    pm_d = dem_loi_trong_may[i] / tong_loi
    print(f"Máy M{i+1}: P(D | M{i+1}) = {pd_m:.4f} (tỉ lệ lỗi TRONG máy) | P(M{i+1} | D) = {pm_d:.4f} (tỉ trọng máy TRONG đống lỗi)")

# ---- Phần 3: xác suất có điều kiện cũng là một xác suất ----
p_B_A = F(len(AB), len(A))
B_bu = [o for o in S if o not in B]
AB_bu = [o for o in A if o in B_bu]
p_Bbu_A = F(len(AB_bu), len(A))
print("P(B | A) + P(B' | A) =", p_B_A + p_Bbu_A, "(phải bằng 1)")
</code></pre>
<div class="out">|S| = 36  |A| = 6  |B| = 6  |A giao B| = 2
P(B) = 1/6 = 0.1667
P(B | A) theo định nghĩa = 1/3
P(B | A) đếm trong không gian đã thu hẹp = 1/3
Số sản phẩm mô phỏng = 200000
P(D) mô phỏng = 0.0281 | lý thuyết = 0.029
Máy M1: P(D | M1) = 0.0197 (tỉ lệ lỗi TRONG máy) | P(M1 | D) = 0.3510 (tỉ trọng máy TRONG đống lỗi)
Máy M2: P(D | M2) = 0.0289 (tỉ lệ lỗi TRONG máy) | P(M2 | D) = 0.3098 (tỉ trọng máy TRONG đống lỗi)
Máy M3: P(D | M3) = 0.0480 (tỉ lệ lỗi TRONG máy) | P(M3 | D) = 0.3392 (tỉ trọng máy TRONG đống lỗi)
P(B | A) + P(B' | A) = 1 (phải bằng 1)</div>
<p>Số mô phỏng (0.0281; 0.0197; 0.0480…) lệch chút so với lý thuyết (0.029; 0.02; 0.05) vì là tần suất của 200000 lần thử, không phải xác suất chính xác — nhưng khoảng cách giữa P(D | M3) ≈ 0.048 và P(M3 | D) ≈ 0.339 là rõ ràng: <strong>hai chiều khác nhau</strong>. (Luật số lớn của bài 2.4: càng nhiều lần thử, tần suất càng sát xác suất.)</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) cho P(A), P(B), P(A ∩ B) rồi hỏi P(B | A) hay P(A | B) — phương án nhiễu thường là đáp số của chiều ngược lại; (2) đọc xác suất có điều kiện từ <em>bảng</em> hoặc từ lời văn ("45% lớp là nữ; xác suất một bạn nữ thích màu xanh là 18%…"); (3) hai (hoặc ba) máy / hai nhà cung cấp với tỉ lệ lỗi khác nhau, hỏi xác suất một sản phẩm chọn ngẫu nhiên bị lỗi (xác suất toàn phần), hay "biết lỗi, xác suất do máy nào" (đảo chiều — gặp lại ở bài 2.7); (4) rút không hoàn lại (bi, chip, thẻ) bằng quy tắc nhân; (5) câu khái niệm: nhận ra P(A | B) và P(B | A) khác nhau.</p>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số kiểm bằng <code>06-de.py</code> bên dưới):</p>

<p><strong>Câu 1.</strong> A plant has three shifts. Morning: 250 units, 10 defective; afternoon: 200 units, 12 defective; night: 150 units, 18 defective. A unit made at night is chosen. What is the probability it is defective? (Một sản phẩm làm ca tối được chọn; xác suất nó lỗi?)<br>A. 0.0300 &nbsp; B. 0.0667 &nbsp; <strong>C. 0.1200</strong> &nbsp; D. 0.4500<br><strong>Đáp án: C.</strong> "Made at night" là điều kiện ⇒ P(lỗi | tối) = 18/150 = 0.12. <em>Vì sao nhiễu hấp dẫn:</em> A = 18/600 là xác suất giao (chia cho tổng cả nhà máy); B = 40/600 = P(lỗi) bỏ điều kiện; D = 18/40 = P(tối | lỗi) đảo chiều.</p>

<p><strong>Câu 2.</strong> A box has 10 chips, 4 of them defective. Three chips are drawn in sequence without replacement. What is the probability that the first two are good and the third is defective? (Không hoàn lại.)<br>A. 0.1333 &nbsp; B. 0.1440 &nbsp; <strong>C. 0.1667</strong> &nbsp; D. 0.3333<br><strong>Đáp án: C.</strong> 6/10 × 5/9 × 4/8 = 120/720 = 1/6 ≈ 0.1667. <em>Nhiễu:</em> A = 6/10 × 5/9 × 4/10 quên giảm mẫu số lần 3; B = 0.6 × 0.6 × 0.4 là cách có hoàn lại; D = 6/10 × 5/9 chỉ nhân hai bước đầu.</p>

<p><strong>Câu 3.</strong> Three suppliers provide 50%, 30% and 20% of the chips used; their defect rates are 1%, 2% and 4%. A chip is chosen at random from all chips used. What is the probability it is defective?<br>A. 0.0050 &nbsp; <strong>B. 0.0190</strong> &nbsp; C. 0.0233 &nbsp; D. 0.0700<br><strong>Đáp án: B.</strong> P(D) = 0.50 × 0.01 + 0.30 × 0.02 + 0.20 × 0.04 = 0.005 + 0.006 + 0.008 = 0.019. <em>Nhiễu:</em> A chỉ lấy phần nhà cung cấp lớn nhất (0.5 × 0.01); C = (0.01 + 0.02 + 0.04)/3 trung bình đơn giản; D = 0.01 + 0.02 + 0.04 cộng thẳng ba tỉ lệ (bỏ trọng số).</p>

<p><strong>Câu 4.</strong> Events A and B satisfy P(A) = 0.3, P(B) = 0.4 and P(A ∩ B) = 0.12. Find P(B | A).<br>A. 0.1200 &nbsp; B. 0.3000 &nbsp; <strong>C. 0.4000</strong> &nbsp; D. 0.7000<br><strong>Đáp án: C.</strong> P(B | A) = 0.12/0.3 = 0.4. <em>Nhiễu:</em> B = 0.12/0.4 = P(A | B) chiều ngược; A = P(A ∩ B) quên chia; D = P(A) + P(B).</p>

<p><strong>Câu 5.</strong> Two fair dice are rolled. Given that at least one die shows a 6, what is the probability that the sum is at least 10?<br>A. 0.1389 &nbsp; B. 0.1667 &nbsp; <strong>C. 0.4545</strong> &nbsp; D. 0.5455<br><strong>Đáp án: C.</strong> Không gian thu hẹp: có ít nhất một mặt 6 ⇒ 11 kết cục. Trong đó tổng ≥ 10: (6,4), (4,6), (6,5), (5,6), (6,6) ⇒ 5. P = 5/11 ≈ 0.4545. <em>Nhiễu:</em> A = 5/36 (chia cho 36, không thu hẹp); B = 6/36 = P(tổng ≥ 10) không điều kiện; D = 6/11 đếm thừa một kết cục (lấy luôn (5,5) không có mặt 6).</p>

<p><strong>Câu 6.</strong> Of 1000 students, 100 failed a course and 900 passed. Among the 100 who failed, 90 often skipped class; among the 900 who passed, 300 often skipped class. A student who often skips class is chosen. What is the probability the student failed?<br>A. 0.0900 &nbsp; B. 0.1000 &nbsp; <strong>C. 0.2308</strong> &nbsp; D. 0.9000<br><strong>Đáp án: C.</strong> Người hay nghỉ học: 90 + 300 = 390; trong đó rớt 90 ⇒ 90/390 ≈ 0.2308. <em>Nhiễu:</em> D = 90/100 = P(nghỉ | rớt) — chính cái bẫy đảo chiều; A = 90/1000 xác suất giao; B = 100/1000 = P(rớt) bỏ điều kiện.</p>
<pre><code class="language-python">from fractions import Fraction as F
from itertools import product

# Câu 1: bảng lỗi theo ca (số ví dụ): ca sáng 250 sp/ 10 lỗi; ca chiều 200 sp / 12 lỗi; ca tối 150 sp / 18 lỗi
ca = {"sáng": (250, 10), "chiều": (200, 12), "tối": (150, 18)}
tong = sum(v[0] for v in ca.values())
tong_loi = sum(v[1] for v in ca.values())
print("Câu 1: tổng =", tong, " tổng lỗi =", tong_loi)
p_loi_toi = ca["tối"][1] / ca["tối"][0]
print("  P(lỗi | ca tối) =", round(p_loi_toi, 4))
print("  P(lỗi và ca tối) =", round(ca["tối"][1] / tong, 4), "(nhiễu: xác suất giao)")
print("  P(ca tối | lỗi) =", round(ca["tối"][1] / tong_loi, 4), "(nhiễu: đảo chiều)")
print("  P(lỗi) =", round(tong_loi / tong, 4), "(nhiễu: bỏ điều kiện)")

# Câu 2: hộp 10 chip, 4 lỗi; lấy 3 chip lần lượt không hoàn lại; P(tốt, tốt, lỗi)
p2 = F(6, 10) * F(5, 9) * F(4, 8)
print("Câu 2: P(tốt, tốt, lỗi) =", p2, "=", round(float(p2), 4))
print("  nhiễu có hoàn lại 0.6*0.6*0.4 =", round(0.6 * 0.6 * 0.4, 4))
print("  nhiễu quên giảm mẫu số 6/10*5/9*4/10 =", round(6 / 10 * 5 / 9 * 4 / 10, 4))
print("  nhiễu chỉ nhân hai phân số đầu 6/10*5/9 =", round(6 / 10 * 5 / 9, 4))

# Câu 3: 3 nhà cung cấp 50% / 30% / 20%, lỗi 1% / 2% / 4%
w = [0.50, 0.30, 0.20]
d = [0.01, 0.02, 0.04]
p3 = sum(a * b for a, b in zip(w, d))
print("Câu 3: P(lỗi) =", round(p3, 4))
print("  nhiễu trung bình đơn giản =", round(sum(d) / 3, 4))
print("  nhiễu cộng thẳng 3 tỉ lệ =", round(sum(d), 4))
print("  nhiễu chỉ lấy nhà cung cấp lớn nhất 0.5*0.01 =", round(0.5 * 0.01, 4))

# Câu 4: P(A)=0.3, P(B)=0.4, P(A giao B)=0.12 -&gt; P(B | A)
p4 = 0.12 / 0.3
print("Câu 4: P(B | A) =", round(p4, 4), "| P(A | B) =", round(0.12 / 0.4, 4), "| P(A giao B) = 0.12 | P(A)+P(B) =", round(0.3 + 0.4, 4))

# Câu 5: hai xúc xắc, biết ít nhất một mặt 6, P(tổng &gt;= 10)
S = list(product(range(1, 7), repeat=2))
A = [o for o in S if 6 in o]
AB = [o for o in A if sum(o) &gt;= 10]
print("Câu 5: |A| =", len(A), " |A giao B| =", len(AB), " P(B | A) =", round(len(AB) / len(A), 4))
print("  nhiễu P(B) =", round(sum(1 for o in S if sum(o) &gt;= 10) / 36, 4), "| 5/36 =", round(5 / 36, 4), "| 6/11 =", round(6 / 11, 4))

# Câu 6: 1000 SV: 100 rớt, 90 người rớt hay nghỉ học; 900 người đậu, 300 hay nghỉ học
rot_nghi, rot = 90, 100
dau_nghi, dau = 300, 900
nghi = rot_nghi + dau_nghi
print("Câu 6: P(nghỉ | rớt) =", round(rot_nghi / rot, 4))
print("  P(rớt | nghỉ) =", round(rot_nghi / nghi, 4))
print("  nhiễu P(rớt và nghỉ) =", round(rot_nghi / 1000, 4), "| P(rớt) =", round(rot / 1000, 4))
</code></pre>
<div class="out">Câu 1: tổng = 600  tổng lỗi = 40
  P(lỗi | ca tối) = 0.12
  P(lỗi và ca tối) = 0.03 (nhiễu: xác suất giao)
  P(ca tối | lỗi) = 0.45 (nhiễu: đảo chiều)
  P(lỗi) = 0.0667 (nhiễu: bỏ điều kiện)
Câu 2: P(tốt, tốt, lỗi) = 1/6 = 0.1667
  nhiễu có hoàn lại 0.6*0.6*0.4 = 0.144
  nhiễu quên giảm mẫu số 6/10*5/9*4/10 = 0.1333
  nhiễu chỉ nhân hai phân số đầu 6/10*5/9 = 0.3333
Câu 3: P(lỗi) = 0.019
  nhiễu trung bình đơn giản = 0.0233
  nhiễu cộng thẳng 3 tỉ lệ = 0.07
  nhiễu chỉ lấy nhà cung cấp lớn nhất 0.5*0.01 = 0.005
Câu 4: P(B | A) = 0.4 | P(A | B) = 0.3 | P(A giao B) = 0.12 | P(A)+P(B) = 0.7
Câu 5: |A| = 11  |A giao B| = 5  P(B | A) = 0.4545
  nhiễu P(B) = 0.1667 | 5/36 = 0.1389 | 6/11 = 0.5455
Câu 6: P(nghỉ | rớt) = 0.9
  P(rớt | nghỉ) = 0.2308
  nhiễu P(rớt và nghỉ) = 0.09 | P(rớt) = 0.1</div>
<p><strong>(c) Mẹo làm nhanh + tự kiểm:</strong> (1) Gạch chân nhóm đứng sau "given / among / of": nó là mẫu số. (2) Bảng: mẫu số là tổng <em>hàng/cột điều kiện</em>, không phải tổng cả bảng. (3) Rút không hoàn lại: mẫu số giảm 1 sau mỗi lần; tử số giảm 1 nếu rút đúng loại đó. (4) Xác suất toàn phần phải nằm giữa tỉ lệ nhỏ nhất và lớn nhất của các mảnh (câu 3: giữa 0.01 và 0.04 ⇒ 0.0190 hợp lý, 0.07 thì vô lý). (5) Mọi xác suất trong [0, 1]; các nhánh xuất phát từ một nút cộng bằng 1. (6) Có hoàn lại thì các lần độc lập, xác suất không đổi; không hoàn lại thì đổi.</p>
<p><strong>(d) Bẫy hay sai:</strong> đảo chiều điều kiện (mục 5); chia cho tổng cả bảng; quên giảm mẫu số khi không hoàn lại; lấy trung bình đơn giản thay cho trung bình có trọng số; dùng công thức toàn phần khi các E<sub>i</sub> chưa là phân hoạch (cộng không ra 1).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Phân tích log lỗi hằng ngày chính là xác suất có điều kiện. Giả sử log của cuongthai.com (số giả định): mỗi dòng có endpoint và status. Hai câu hỏi cho hai con số khác nhau: <em>"endpoint /api/exams lỗi 5xx bao nhiêu % số request của nó?"</em> = P(5xx | endpoint) (tỉ lệ lỗi của endpoint) và <em>"trong các lỗi 5xx hôm nay, bao nhiêu % đến từ /api/exams?"</em> = P(endpoint | 5xx) (tỉ trọng trong đống lỗi). Ưu tiên sửa theo câu thứ hai nếu muốn giảm nhiều lỗi nhất, theo câu đầu nếu muốn tìm endpoint "tệ nhất". Cách làm thật: SQL <code>COUNT(*) FILTER (WHERE status &gt;= 500) / COUNT(*)</code> kèm <code>GROUP BY endpoint</code>; Excel PivotTable với "% of Row Total" (chia cho tổng hàng) hoặc "% of Column Total" (chia cho tổng cột) — chọn sai kiểu phần trăm là cách nhầm P(A | B) với P(B | A) ngay trên báo cáo.</p>
<p>Xác suất toàn phần xuất hiện khi gộp số liệu: tỉ lệ lỗi chung của hệ thống = Σ (tỉ trọng lưu lượng mỗi vùng × tỉ lệ lỗi của vùng). Khi chuyển lưu lượng sang vùng có tỉ lệ lỗi cao hơn, số chung tăng dù mọi vùng không đổi — nên trước khi "báo động" hãy kiểm cơ cấu lưu lượng. Quy tắc nhân dùng cho luồng nhiều bước: P(thanh toán thành công) = P(đăng nhập OK) × P(tạo đơn OK | đăng nhập OK) × P(cổng thanh toán OK | …) — nhân xác suất từng bước, và các bước thường <em>không độc lập</em> (cùng phụ thuộc mạng) nên phải dùng xác suất có điều kiện.</p>
<div class="note-ct"><strong>Ghi chú dự án:</strong> nếu đồ án SWP391 của bạn có tính năng "thanh toán/đặt chỗ", hãy liệt kê các bước và ghi P(bước k | các bước trước) từ log thử nghiệm; bước nào có xác suất thấp nhất là chỗ tối ưu đầu tiên.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Giải thích P(A | B) và P(B | A) khác nhau thế nào, cho ví dụ."</strong> Trả lời ngắn: cùng tử số P(A ∩ B) nhưng mẫu số khác (nhóm điều kiện khác). Ví dụ lỗi theo máy: "trong số hàng của máy 3, bao nhiêu % lỗi" khác "trong số hàng lỗi, bao nhiêu % của máy 3".</li>
  <li><strong>"Hệ thống có ba region với tỉ lệ lỗi khác nhau; làm sao tính tỉ lệ lỗi chung?"</strong> Trung bình có trọng số theo lưu lượng — xác suất toàn phần. Kiểm kết quả nằm giữa min và max của tỉ lệ các region.</li>
  <li><strong>"Tỉ lệ lỗi chung tăng nhưng mọi region đều cải thiện — có thể không?"</strong> Có, khi cơ cấu lưu lượng dịch về region lỗi cao (xem ★ nghịch lý Simpson). Cách trả lời: tách theo region, so sánh từng nhóm.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>1. Nghịch lý Simpson.</strong> Một cách xử lý có thể tốt hơn trong <em>từng nhóm</em> nhưng lại tệ hơn khi <em>gộp</em> nhóm, vì cơ cấu nhóm khác nhau. Ví dụ số (tự đặt): hai cách xử lý sự cố, chia theo ca dễ/khó. Cách A: dễ 9/10, khó 30/100; Cách B: dễ 80/100, khó 2/10. Trong từng nhóm A hơn B (0.90 &gt; 0.80; 0.30 &gt; 0.20), nhưng gộp chung A chỉ 39/110 ≈ 0.3545 còn B tới 82/110 ≈ 0.7455 — vì A nhận hầu hết ca khó. Gốc rễ: tỉ lệ gộp là trung bình <em>có trọng số</em> theo cơ cấu nhóm (đúng công thức toàn phần!). Muốn học sâu: khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">Thống kê cho khoa học dữ liệu bài 2.4 — quan hệ giữa hai biến và nghịch lý Simpson</a>.</p>
<p><strong>2. "Ít nhất một" khác "cái đầu tiên".</strong> Hai đồng xu cân đối: P(cả hai ngửa | ít nhất một ngửa) = 1/3, nhưng P(cả hai ngửa | đồng xu thứ nhất ngửa) = 1/2. Thông tin "ít nhất một" thu hẹp không gian mẫu về {NN, NS, SN} (3 kết cục), còn "đồng xu đầu ngửa" thu hẹp về {NN, NS} (2 kết cục). Cùng một chữ "biết ngửa", khác thông tin ⇒ khác vũ trụ.</p>
<p><strong>3. Nhầm điều kiện trong đời thật.</strong> Nhầm P(A | B) với P(B | A) có tên riêng là "ngụy biện của công tố viên" (prosecutor&#39;s fallacy). Vụ Sally Clark ở Anh (bị kết án năm 1999, được tuyên vô tội năm 2003) thường được dẫn làm bài học về dùng sai xác suất; Hội Thống kê Hoàng gia Anh (Royal Statistical Society) đã đưa ra tuyên bố năm 2001 về việc dùng thống kê trong toà án. Các chi tiết đầy đủ nằm ngoài bài này.</p>
<pre><code class="language-python">from itertools import product

# 1) Nghịch lý Simpson (số ví dụ): hai cách xử lý sự cố, chia theo mức khó
# (số ca thành công, số ca tổng)
A = {"dễ": (9, 10), "khó": (30, 100)}
B = {"dễ": (80, 100), "khó": (2, 10)}
for ten, d in (("Cách A", A), ("Cách B", B)):
    for loai, (ok, n) in d.items():
        print(f"{ten}, ca {loai}: {ok}/{n} = {ok / n:.4f}")
    ok = sum(v[0] for v in d.values())
    n = sum(v[1] for v in d.values())
    print(f"{ten}, gộp chung: {ok}/{n} = {ok / n:.4f}")

# 2) Hai đồng xu cân đối: "ít nhất một ngửa" khác "đồng xu đầu ngửa"
S = list(product("NS", repeat=2))          # N = ngửa, S = sấp
hai_ngua = [o for o in S if o == ("N", "N")]
it_nhat_mot = [o for o in S if "N" in o]
dau_ngua = [o for o in S if o[0] == "N"]
print("P(cả hai ngửa | ít nhất một ngửa) =", len(hai_ngua), "/", len(it_nhat_mot), "=", round(len(hai_ngua) / len(it_nhat_mot), 4))
print("P(cả hai ngửa | đồng xu đầu ngửa) =", len(hai_ngua), "/", len(dau_ngua), "=", round(len(hai_ngua) / len(dau_ngua), 4))

# 3) Quy tắc nhân nhiều bước: 5 người trong nhóm, ai cũng ngẫu nhiên chọn 1 trong 7 ngày; P(không ai trùng ngày)
p = 1.0
for k in range(5):
    p *= (7 - k) / 7
print("P(5 người, 7 ngày, không trùng) =", round(p, 4))
</code></pre>
<div class="out">Cách A, ca dễ: 9/10 = 0.9000
Cách A, ca khó: 30/100 = 0.3000
Cách A, gộp chung: 39/110 = 0.3545
Cách B, ca dễ: 80/100 = 0.8000
Cách B, ca khó: 2/10 = 0.2000
Cách B, gộp chung: 82/110 = 0.7455
P(cả hai ngửa | ít nhất một ngửa) = 1 / 3 = 0.3333
P(cả hai ngửa | đồng xu đầu ngửa) = 1 / 2 = 0.5
P(5 người, 7 ngày, không trùng) = 0.1499</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Đồ án nhóm: 3 bạn A, B, C review pull request, lần lượt review 50%, 30%, 20% số PR. Khả năng một PR bị <em>sót</em> lỗi khi do A, B, C review là 10%, 20%, 40% (số ví dụ). Tính tay trên giấy: P(PR bị sót lỗi).</li>
  <li>Biết một PR bị sót lỗi, xác suất do C review là bao nhiêu? (hai chiều khác nhau — viết P(C | sót) và P(sót | C) riêng).</li>
  <li>Lô 20 PR có 5 PR chứa bug. Rút 2 PR lần lượt không hoàn lại: tính P(cả hai có bug), P(ít nhất một có bug), P(PR 2 có bug | PR 1 có bug).</li>
  <li>Chạy chương trình dưới đây và đối chiếu từng đáp số với bài làm tay.</li>
</ol>
<p><strong>Đạt khi:</strong> output in ra đúng 0.19; 0.4211; 1/19 ≈ 0.0526; 17/38 ≈ 0.4474; 4/19 ≈ 0.2105 và bạn giải thích được vì sao 0.4211 khác 0.40 (tỉ lệ sót riêng của C).</p></div>
<pre><code class="language-python">from fractions import Fraction as F

# Đồ án nhóm: 3 bạn review PR. A review 50% số PR, B 30%, C 20%.
# Xác suất PR bị bỏ sót lỗi (sót) khi do người đó review: A 10%, B 20%, C 40%  (số ví dụ)
w = {"A": 0.50, "B": 0.30, "C": 0.20}
sot = {"A": 0.10, "B": 0.20, "C": 0.40}
p_sot = sum(w[k] * sot[k] for k in w)
print("Bước 1: P(sót) =", round(p_sot, 4))
print("Bước 2: P(C | sót) =", round(w["C"] * sot["C"] / p_sot, 4))

# Lô 20 PR, trong đó 5 PR chứa bug. Rút 2 PR lần lượt, không hoàn lại.
p_hai_bug = F(5, 20) * F(4, 19)
p_it_nhat_mot = 1 - F(15, 20) * F(14, 19)
print("Bước 3: P(cả hai có bug) =", p_hai_bug, "=", round(float(p_hai_bug), 4))
print("Bước 3: P(ít nhất một có bug) =", p_it_nhat_mot, "=", round(float(p_it_nhat_mot), 4))
print("Bước 3: P(PR 2 có bug | PR 1 có bug) =", F(4, 19), "=", round(4 / 19, 4))
</code></pre>
<div class="out">Bước 1: P(sót) = 0.19
Bước 2: P(C | sót) = 0.4211
Bước 3: P(cả hai có bug) = 1/19 = 0.0526
Bước 3: P(ít nhất một có bug) = 17/38 = 0.4474
Bước 3: P(PR 2 có bug | PR 1 có bug) = 4/19 = 0.2105</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Conditional probability (xác suất có điều kiện)</span><span class="v">P(B | A) = P(A ∩ B)/P(A): xác suất B khi đã biết A xảy ra; mẫu số là P(A).</span></div>
  <div class="kv"><span class="k">Given that (biết rằng)</span><span class="v">cụm từ trong đề báo điều kiện đứng sau dấu |.</span></div>
  <div class="kv"><span class="k">Multiplication rule (quy tắc nhân)</span><span class="v">P(A ∩ B) = P(B | A)P(A): xác suất "A rồi B".</span></div>
  <div class="kv"><span class="k">Without replacement (không hoàn lại)</span><span class="v">rút xong không trả lại; thành phần hộp đổi, xác suất lần sau có điều kiện.</span></div>
  <div class="kv"><span class="k">Partition (phân hoạch)</span><span class="v">các biến cố xung khắc đôi một và hợp thành cả không gian mẫu; xác suất cộng bằng 1.</span></div>
  <div class="kv"><span class="k">Total probability (xác suất toàn phần)</span><span class="v">P(B) = Σ P(B | E<sub>i</sub>)P(E<sub>i</sub>): trung bình có trọng số.</span></div>
  <div class="kv"><span class="k">Tree diagram (sơ đồ cây)</span><span class="v">nhân các nhánh dọc đường; cộng các đường cùng thoả yêu cầu.</span></div>
  <div class="kv"><span class="k">Defective (lỗi, hỏng)</span><span class="v">sản phẩm không đạt yêu cầu; hay gặp trong đề về dây chuyền.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>P(B | A) = P(A ∩ B)/P(A): thu hẹp không gian mẫu về A rồi hỏi phần B trong đó — mẫu số là P(A), không phải 1.</li>
  <li>Từ bảng hai chiều: điều kiện cho biết hàng/cột nào; mẫu số là tổng hàng/cột đó.</li>
  <li>Quy tắc nhân P(A ∩ B) = P(B | A)P(A), mở rộng ba bước P(A) · P(B | A) · P(C | A ∩ B); rút không hoàn lại thì mẫu số giảm sau mỗi lần.</li>
  <li>Xác suất toàn phần P(B) = Σ P(B | E<sub>i</sub>)P(E<sub>i</sub>) với E<sub>i</sub> là phân hoạch — trung bình có trọng số, không phải trung bình đơn giản.</li>
  <li>P(A | B) ≠ P(B | A): cùng tử số, khác mẫu số; nhóm đứng sau "given/among/of/from" là điều kiện.</li>
  <li>Tự kiểm: xác suất trong [0, 1], kết quả toàn phần nằm giữa min và max của các mảnh, các nhánh từ một nút cộng bằng 1.</li>
</ul>

<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Toán cho ML — bài 8.2: Biến cố, xác suất có điều kiện và độc lập</span><span class="lc-sub">Cùng nền xác suất có điều kiện nhìn từ phía học máy; đọc sau bài này để thấy ứng dụng.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — luyện đề PT/FE</span><span class="lc-sub">Làm các đề thật có phần xác suất có điều kiện, toàn phần để quen dạng câu.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Conditional_probability" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Conditional probability</span><span class="lc-sub">Định nghĩa, ví dụ và các cách hiểu sai thường gặp (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Law_of_total_probability" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Law of total probability</span><span class="lc-sub">Công thức xác suất toàn phần và các ví dụ (tiếng Anh).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Independence, and the reliability of series and parallel systems|||2.6 — Độc lập, và độ tin cậy của hệ nối tiếp – song song",
      slug: "mas291-d2-6-doc-lap",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Độc lập bằng ba cách tương đương, phân biệt với xung khắc, nhiều biến cố độc lập và độ tin cậy hệ nối tiếp, song song, hỗn hợp (máy chủ dự phòng), kiểm bằng Monte Carlo.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.6 · Montgomery section 2.6 (Independence) — FLM Chapter 2 (sessions 3–8)</span>
<h2>Independence means "knowing A does not change the probability of B" — and it lets us multiply probabilities to get the reliability of series and parallel systems</h2>
<p class="lead">Lesson 2.5 gave you P(B | A): how the probability of B changes once A is known. This lesson asks the opposite question: <strong>when does it NOT change?</strong> That is <strong>independence</strong>. By the end you can test whether two events are independent in three equivalent ways, separate <strong>independent</strong> from <strong>mutually exclusive</strong> (the classic trap), compute probabilities of many independent events, and use them to find the <strong>reliability</strong> of <strong>series</strong>, <strong>parallel</strong> and <strong>hybrid</strong> systems — exactly the arithmetic behind "what uptime do two backup servers give me?".</p>

<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>2.6 — Independence</strong> under the FLM numbering; some printings number the sections one off, so recognise the section by its <em>title</em> — FLM Chapter 2 (sessions 3–8), CLO2. The end-of-section exercises in the textbook typically include series/parallel circuits (part 4 of this lesson). Notation follows Montgomery: <strong>P(A | B)</strong>, intersection <strong>A ∩ B</strong>, union <strong>A ∪ B</strong>, complement <strong>A&#39;</strong>. Previous: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">lesson 2.5 — conditional probability and the multiplication rule</a> (you need P(B | A) = P(A ∩ B) / P(A) and P(A ∩ B) = P(B | A) P(A)) and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">lesson 2.4 — addition rule and complements</a>. Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">lesson 2.7 — Bayes in depth</a> (reversing the condition). Older lesson, same chapter: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-xac-suat-co-ban">lesson 2.1</a> is the formula summary; this lesson explains <em>why</em> and checks every number with Python.</div>

<h3>0. Read the notation first</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">P(A ∩ B)</span><span class="v">"P of A intersect B" — probability that A <em>and</em> B both happen (keywords: and, both).</span></div>
  <div class="kv"><span class="k">P(A | B)</span><span class="v">"P of A given B" — probability of A once B is known to have happened (lesson 2.5).</span></div>
  <div class="kv"><span class="k">A ⊥ B</span><span class="v">a symbol some books use for "A is independent of B". Exams usually write it in words (independent), so this lesson does too.</span></div>
  <div class="kv"><span class="k">∏ (capital pi)</span><span class="v">"multiply them all" — as Σ means "add them all". ∏ p<sub>i</sub> for i from 1 to n means p<sub>1</sub> × p<sub>2</sub> × … × p<sub>n</sub>.</span></div>
  <div class="kv"><span class="k">p<sub>i</sub></span><span class="v">read "p i" — reliability of component i: the probability it <em>works</em> during the period considered. 1 − p<sub>i</sub> is the probability it fails.</span></div>
  <div class="kv"><span class="k">E<sub>1</sub>, …, E<sub>k</sub></span><span class="v">k events; the small subscript is the index.</span></div>
  <div class="kv"><span class="k">mutually exclusive</span><span class="v">A ∩ B = ∅: they cannot happen together (lesson 2.3).</span></div>
</div>

<h3>1. Independence: knowing A does not change the probability of B</h3>
<p>Everyday picture: you flip a coin and then ask "will it rain in Hanoi tomorrow?". Seeing heads tells you nothing about the weather — the two things are <em>unrelated</em>. By contrast "dark clouds are coming" and "it rains" are linked: dark clouds raise the chance of rain. Mathematics packs this idea as follows:</p>
<div class="formula"><span class="lbl">Independence — definition (Montgomery, section 2.6)</span>A and B are independent  ⇔  P(A | B) = P(A)  ⇔  P(B | A) = P(B)  ⇔  P(A ∩ B) = P(A) · P(B)</div>
<ul>
  <li><strong>Three equivalent statements:</strong> if <em>one</em> holds, the other two hold. The symbol ⇔ reads "if and only if" — a phrase that appears in exams.</li>
  <li><strong>P(A | B) = P(A):</strong> given that B happened, the probability of A is <em>unchanged</em>. This version explains it in words. <strong>P(B | A) = P(B):</strong> the other direction.</li>
  <li><strong>P(A ∩ B) = P(A) · P(B):</strong> the probability of both equals the product. This is the easiest to check with numbers — exams almost always use this one.</li>
  <li><strong>Conditions/limits:</strong> the P(A | B) version needs P(B) &gt; 0 (no division by zero); the product version does not. Independence is a property of <em>how probabilities are assigned</em>; you cannot read it off a Venn diagram.</li>
</ul>
<p><strong>Intuition — why a product?</strong> From the multiplication rule of lesson 2.5: P(A ∩ B) = P(B | A) · P(A). If knowing A leaves the probability of B at P(B), replace P(B | A) by P(B) and you get P(A ∩ B) = P(A) · P(B) at once. As areas: A fills 50% of a square; "B fills 20% <em>inside</em> A" equals "B fills 20% of the <em>whole</em> square", so B cuts A in exactly B&#39;s proportion and the overlap is 0.5 × 0.2 = 10% of the square.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compute P(A), P(B)</span><span class="lz-d">Each event alone, over the whole sample space.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute P(A ∩ B)</span><span class="lz-d">Count or read from the table/statement: probability that both happen.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compare P(A ∩ B) with P(A) · P(B)</span><span class="lz-d">Equal ⇒ independent. Different ⇒ dependent. Compare exact numbers, not "roughly equal".</span></div>
</div>
<p><strong>An example you can see (checked in Example 1):</strong> roll two fair dice. A = "die 1 is even", B = "the sum is 7". P(A) = 1/2, P(B) = 6/36 = 1/6, P(A ∩ B) = 3/36 = 1/12 (pairs (2,5), (4,3), (6,1)). And 1/2 × 1/6 = 1/12 — <strong>independent</strong>: knowing die 1 is even does not change the chance of sum 7 (whatever die 1 shows, die 2 has exactly one face that makes the sum 7). But for C = "the sum is 8" we get P(C) = 5/36 while P(C | A) = 3/18 = 1/6 ≠ 5/36 — <strong>dependent</strong>.</p>

<h4>1.1 What if…?</h4>
<ul>
  <li><strong>If A, B are independent, so are their complements:</strong> A and B&#39;, A&#39; and B, A&#39; and B&#39;. Reason: P(A ∩ B&#39;) = P(A) − P(A ∩ B) = P(A) − P(A)P(B) = P(A)(1 − P(B)) = P(A) P(B&#39;). A much-used consequence: P(A&#39; ∩ B&#39;) = P(A&#39;) · P(B&#39;) = (1 − P(A))(1 − P(B)).</li>
  <li><strong>For independent A, B the addition rule simplifies:</strong> P(A ∪ B) = P(A) + P(B) − P(A)P(B) = 1 − P(A&#39;)P(B&#39;).</li>
  <li><strong>If P(A) = 0 or P(A) = 1</strong> then A is independent of <em>every</em> event (a "certain" or "impossible" event carries no information).</li>
  <li><strong>"Independent" does not mean "causally unrelated":</strong> it only requires P(A ∩ B) to equal the product. In the dice example "sum is 7" mechanically depends on die 1, yet probabilistically it is independent.</li>
</ul>

<h4>1.2 Independence in English exam wording</h4>
<table>
<thead><tr><th>Phrase in the question</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>Are A and B independent?</td><td>do A and B satisfy independence?</td><td>Compare P(A ∩ B) with P(A)P(B)</td></tr>
<tr><td>Assume the trials are independent / operate independently</td><td>components or trials do not influence each other</td><td>You may multiply probabilities</td></tr>
<tr><td>if and only if</td><td>both directions are equivalent</td><td>Two-way equivalence</td></tr>
<tr><td>at least one</td><td>one or more</td><td>Use the complement: 1 − P(none)</td></tr>
<tr><td>in series / in parallel</td><td>all must work / one is enough</td><td>Multiply p<sub>i</sub> / multiply (1 − p<sub>i</sub>) then complement</td></tr>
<tr><td>the system functions / operates</td><td>the event whose probability you need</td><td>Build it from and / or</td></tr>
</tbody>
</table>

<h3>2. The classic trap: independent ≠ mutually exclusive</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — "they are mutually exclusive, so they must be independent" (or the other way round).</strong> These two ideas are nearly <em>opposites</em>. Mutually exclusive: A ∩ B = ∅, so P(A ∩ B) = 0 — if A happens then B <em>certainly</em> does not, so A carries a great deal of information about B. Independent: A carries no information about B. If P(A) &gt; 0 and P(B) &gt; 0 and A, B are mutually exclusive, then P(A ∩ B) = 0 ≠ P(A)P(B) &gt; 0, so <strong>they are definitely DEPENDENT</strong>. How to avoid it: on seeing "mutually exclusive" add directly, P(A ∪ B) = P(A) + P(B); on seeing "independent" multiply, P(A ∩ B) = P(A)P(B). Never swap the two formulas.</p></div>
<table>
<thead><tr><th></th><th>Mutually exclusive</th><th>Independent</th></tr></thead>
<tbody>
<tr><td>Condition</td><td>A ∩ B = ∅</td><td>P(A ∩ B) = P(A)P(B)</td></tr>
<tr><td>P(A ∩ B)</td><td>0</td><td>P(A)P(B) (usually non-zero)</td></tr>
<tr><td>P(A ∪ B)</td><td>P(A) + P(B)</td><td>P(A) + P(B) − P(A)P(B)</td></tr>
<tr><td>Given A, then B…</td><td>certainly does not happen</td><td>has an unchanged probability</td></tr>
<tr><td>Where you see it</td><td>Venn diagram (two disjoint circles)</td><td>you must compute numbers</td></tr>
<tr><td>Can both happen?</td><td>no (if both have positive probability they are dependent)</td><td>yes</td></tr>
</tbody>
</table>
<p>Short example: roll one die, D<sub>1</sub> = "shows 1", D<sub>6</sub> = "shows 6". Mutually exclusive: P(D<sub>1</sub> ∩ D<sub>6</sub>) = 0, while P(D<sub>1</sub>)P(D<sub>6</sub>) = 1/36 ≠ 0 ⇒ not independent (Example 1c prints it). The only way to be both is for one event to have probability 0 (then both sides are 0).</p>

<h3>3. Many events: mutually independent vs pairwise independent</h3>
<p>With three or more events, "independent" demands <em>more</em> than every pair being independent:</p>
<div class="formula"><span class="lbl">Mutual independence — Montgomery</span>E<sub>1</sub>, E<sub>2</sub>, …, E<sub>k</sub> are independent  ⇔  for EVERY subset of some of them, E<sub>a</sub>, E<sub>b</sub>, …, E<sub>c</sub>:<br>P(E<sub>a</sub> ∩ E<sub>b</sub> ∩ … ∩ E<sub>c</sub>) = P(E<sub>a</sub>) × P(E<sub>b</sub>) × … × P(E<sub>c</sub>)</div>
<p>In plain words: <em>every</em> sub-group (pairs, triples, …) must "multiply". The familiar consequence used in every reliability problem:</p>
<div class="formula"><span class="lbl">Intersection of independent events</span>P(E<sub>1</sub> ∩ E<sub>2</sub> ∩ … ∩ E<sub>k</sub>) = P(E<sub>1</sub>) · P(E<sub>2</sub>) · … · P(E<sub>k</sub>) = ∏ P(E<sub>i</sub>)</div>
<ul>
  <li><strong>Condition:</strong> multiply only when the statement says (or you can reasonably assume) the events are <em>independent</em>: "independent trials", "operate independently". Drawing <em>without replacement</em> is NOT independent — go back to the conditional multiplication rule of lesson 2.5.</li>
  <li><strong>"At least one":</strong> P(at least one) = 1 − P(none) = 1 − ∏ (1 − P(E<sub>i</sub>)) — use the complement (lesson 2.4), then multiply.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "every pair is independent, so we are done".</strong> Flip two fair coins. E<sub>1</sub> = "coin 1 is heads", E<sub>2</sub> = "coin 2 is heads", E<sub>3</sub> = "the two coins match". Every pair is independent (each intersection has probability 1/4 = 1/2 × 1/2), yet the triple is <strong>not</strong>: P(E<sub>1</sub> ∩ E<sub>2</sub> ∩ E<sub>3</sub>) = P(both heads) = 1/4, while the product of the three probabilities is 1/8. Reason: knowing E<sub>1</sub> and E<sub>2</sub> fixes E<sub>3</sub> completely. The multi-event product formula is valid only under <em>mutual</em> independence (Example 2b verifies it by listing outcomes).</p></div>

<h3>4. Reliability of systems: series, parallel, hybrid</h3>
<p>The <strong>reliability</strong> of a component is the probability that it <em>works</em> during the period under study; we write it p. For servers people often say "availability" (the fraction of time it is up) — here we treat it as the probability that, at a random moment, the server is running. <strong>Key assumption: components fail INDEPENDENTLY.</strong> That is what allows multiplication.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Series</span><span class="lz-v">Every component must work for the system to work — like a Tet-lights string on a single wire: one bulb burns out, the whole string goes dark. A request passing nginx → backend → database needs every link.</span></div>
  <div class="lz-layer"><span class="lz-k">Parallel</span><span class="lz-v">ONE working component is enough — like two backup lines. Two replica servers: one dies, the other carries on.</span></div>
  <div class="lz-layer"><span class="lz-k">Hybrid</span><span class="lz-v">A mix of both: collapse each small series/parallel block into one "equivalent component" and continue, from the inside out.</span></div>
</div>
<div class="formula"><span class="lbl">Series system — n independent components</span>R<sub>series</sub> = P(all work) = p<sub>1</sub> · p<sub>2</sub> · … · p<sub>n</sub> = ∏ p<sub>i</sub></div>
<div class="formula"><span class="lbl">Parallel system — n independent components</span>R<sub>parallel</sub> = P(at least one works) = 1 − (1 − p<sub>1</sub>)(1 − p<sub>2</sub>) … (1 − p<sub>n</sub>) = 1 − ∏ (1 − p<sub>i</sub>)</div>
<ul>
  <li><strong>R</strong>: reliability of the whole system (probability it works). <strong>p<sub>i</sub></strong>: reliability of component i. <strong>1 − p<sub>i</sub></strong>: probability component i fails.</li>
  <li><strong>Why series is a product:</strong> "system works" = "component 1 works AND component 2 works AND …" ⇒ an intersection of independent events ⇒ multiply.</li>
  <li><strong>Why parallel is 1 − ∏ (1 − p<sub>i</sub>):</strong> "system fails" = "all n components fail together" ⇒ probability ∏ (1 − p<sub>i</sub>); take the complement for "system works". This is exactly the "at least one = 1 − none" trick of lesson 2.4.</li>
  <li><strong>Condition:</strong> components fail independently. If two components share a power supply, a machine, a software bug… you must NOT multiply (see part 5).</li>
</ul>
<p><strong>Common-sense self-check (very useful in the exam):</strong> a series system is <em>never better</em> than its weakest link: R<sub>series</sub> ≤ min p<sub>i</sub> (a product of numbers in [0, 1] is no bigger than any factor). A parallel system is <em>never worse</em> than its best component: R<sub>parallel</sub> ≥ max p<sub>i</sub>. With components 0.95, 0.90, 0.98: series = 0.8379 (below 0.90), parallel = 0.9999 (above 0.98). If your series answer exceeds some component, it is wrong.</p>
<div class="callout ok"><strong>What if…?</strong> A chain of n series components each "good" at 0.99: R = 0.99<sup>n</sup>. n = 10 ⇒ ≈ 0.9044; n = 50 ⇒ ≈ 0.6050; n = 100 ⇒ ≈ 0.3660. The more series links, the more fragile the whole — which is why a microservice design that calls many services in a chain needs redundancy at each hop. Conversely, adding one component in <em>parallel</em> multiplies the failure probability by (1 − p) — a very fast drop.</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">General system</span><span class="lz-t">Read the diagram inside-out</span><span class="lz-d">Find the smallest block that is purely series or purely parallel; replace it by ONE equivalent component with the reliability you just computed.</span></div>
  <div class="lz-step"><span class="lz-k">Repeat</span><span class="lz-t">Collapse step by step</span><span class="lz-d">Keep going until a single series chain (or one parallel block) remains — finish it.</span></div>
  <div class="lz-step"><span class="lz-k">Check</span><span class="lz-t">Compare with min / max</span><span class="lz-d">Each series block ≤ its weakest part; each parallel block ≥ its best branch; the result lies in [0, 1].</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — swapping series ↔ parallel.</strong> "Only one needs to work" is <em>parallel</em> (use 1 − ∏(1 − p<sub>i</sub>)); "all must work" is <em>series</em> (use ∏ p<sub>i</sub>). In a circuit figure, follow the current: the system works if there is <em>one path</em> from left to right. Components on one path in a row ⇒ series within that path; alternative paths ⇒ parallel between the paths.</p></div>

<h3>5. Real-world link: redundant servers</h3>
<p><strong>Redundancy</strong> means adding parallel copies so that one failure does not take the whole system down. Suppose cuongthai.com runs on Docker: nginx → 2 Node.js backend containers → PostgreSQL (every number below is an <strong>assumed number</strong>). A request must pass nginx <em>and</em> one of the two backends <em>and</em> the database: nginx — [backend 1 ∥ backend 2] — database, i.e. three series tiers whose middle tier is parallel. Example 4 computes concrete numbers.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">nginx (series)</div><div class="lz-nsub">The only front door. If it dies every request dies however many copies sit behind it — a "single point of failure".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">backend 1 ∥ backend 2 (parallel)</div><div class="lz-nsub">One live container is enough. Probability both are dead = (1 − p)² — much smaller than 1 − p.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL (series)</div><div class="lz-nsub">One shared database — again a single point of failure. Making it redundant (replica, failover) is far more complex.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — fake redundancy: the "copies" share one point of failure.</strong> The formula 1 − (1 − p)<sup>n</sup> holds only when copies fail <em>independently</em>. Two containers on the <em>same VPS</em> die together when the VPS goes down — they are not independent; treat the VPS as a series link in front of the parallel block, and no number of extra containers can exceed the VPS&#39;s own reliability (Example 4b shows this ceiling). Real incidents teach the same lesson: large cloud outages often start from one shared component (a configuration, a backend service, a region) that breaks many copies at once — for example the Amazon S3 outage of 28 Feb 2017 in the US-East-1 region (AWS published a post-event summary) and the Facebook outage of 4 Oct 2021 (Meta published a technical write-up). How to avoid it: place copies on different machines/racks/regions and separate their dependencies.</p></div>

<h3>6. Checking with Monte Carlo simulation</h3>
<p><strong>Monte Carlo</strong> is the general name for "try it a huge number of times with random numbers and count frequencies". For a system with an awkward diagram, build a small machine: each trial, randomly draw every component (it works with probability p<sub>i</sub>), decide whether the system works, repeat N times; the frequency of "system works" approaches R as N grows (law of large numbers, lesson 2.4). This is how practitioners double-check a formula — and the tool you reach for when no neat formula exists (dependent components). The combined program in the 🐍 section below does exactly that.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Describe the system as a condition</span><span class="lz-d">Write "system works" with and (series) and or (parallel).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Draw each component</span><span class="lz-d">random.random() &lt; p gives "works" with probability p.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Repeat N times and count</span><span class="lz-d">Frequency = times the system worked / N; compare with the formula.</span></div>
</div>

<h3>7. Which formula? A decision table</h3>
<table>
<thead><tr><th>The question asks…</th><th>Use</th><th>Note</th></tr></thead>
<tbody>
<tr><td>"Are A and B independent?"</td><td>Compare P(A ∩ B) with P(A)P(B)</td><td>Compare exact numbers</td></tr>
<tr><td>Given independence, "both happen"</td><td>P(A)P(B)</td><td>Multiply, do not add</td></tr>
<tr><td>Given independence, "A or B"</td><td>P(A) + P(B) − P(A)P(B) or 1 − P(A&#39;)P(B&#39;)</td><td>Direct addition only if mutually exclusive</td></tr>
<tr><td>"At least one" of several independent events</td><td>1 − ∏ (1 − p<sub>i</sub>)</td><td>This is the parallel formula</td></tr>
<tr><td>System needs every component</td><td>∏ p<sub>i</sub></td><td>≤ min p<sub>i</sub></td></tr>
<tr><td>System needs at least one component</td><td>1 − ∏ (1 − p<sub>i</sub>)</td><td>≥ max p<sub>i</sub></td></tr>
<tr><td>A hybrid diagram</td><td>Collapse inside-out</td><td>Inner blocks series, outer parallel (or the reverse)</td></tr>
<tr><td>Drawing without replacement</td><td>Not independent — lesson 2.5 multiplication rule</td><td>Denominator shrinks</td></tr>
</tbody>
</table>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (easy) — testing independence, finding probabilities from independence, mutually exclusive.</strong></p>
<p><em>(a)</em> Roll two fair dice. A = "die 1 is even", B = "the sum is 7", C = "the sum is 8". Is A independent of B? Of C? <em>Recognise:</em> "independent?" ⇒ compare P(A ∩ B) with P(A)P(B). <em>Steps:</em></p>
<ul>
  <li>P(A) = 18/36 = 1/2; P(B) = 6/36 = 1/6; P(C) = 5/36.</li>
  <li>A ∩ B = {(2,5), (4,3), (6,1)} ⇒ P(A ∩ B) = 3/36 = 1/12. Product: 1/2 × 1/6 = 1/12 ⇒ <strong>equal, A and B are independent</strong> (also P(B | A) = (1/12)/(1/2) = 1/6 = P(B)).</li>
  <li>A ∩ C = {(2,6), (4,4), (6,2)} ⇒ P(A ∩ C) = 3/36 = 1/12 ≈ 0.0833. Product: 1/2 × 5/36 = 5/72 ≈ 0.0694 ⇒ <strong>different, A and C are dependent</strong>.</li>
</ul>
<p><em>(b)</em> A, B are independent, P(A ∩ B) = 0.12, P(A ∪ B) = 0.58 and P(A) &gt; P(B). Find P(A), P(B). <em>Recognise:</em> "independent" ⇒ ab = 0.12 where a = P(A), b = P(B); the addition rule gives a + b − ab = 0.58.</p>
<ul>
  <li>a + b = 0.58 + 0.12 = 0.70; a · b = 0.12.</li>
  <li>a, b are the two roots of t² − 0.70 t + 0.12 = 0: Δ = 0.70² − 4 × 0.12 = 0.49 − 0.48 = 0.01 ⇒ √Δ = 0.1.</li>
  <li>t = (0.70 ± 0.1)/2 ⇒ 0.40 or 0.30. Since P(A) &gt; P(B): <strong>P(A) = 0.4, P(B) = 0.3</strong>. Check: 0.4 × 0.3 = 0.12 ✓.</li>
</ul>
<p><em>(c)</em> Roll one die: D<sub>1</sub> = "shows 1", D<sub>6</sub> = "shows 6". They are mutually exclusive, so P(D<sub>1</sub> ∩ D<sub>6</sub>) = 0 ≠ 1/36 = P(D<sub>1</sub>)P(D<sub>6</sub>) ⇒ <strong>not independent</strong>. Conclusion: mutually exclusive and independent do not go together.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction as F

# --- Ví dụ 1a: hai xúc xắc, kiểm độc lập bằng 3 cách (3 ways) ---
S = list(product(range(1, 7), repeat=2))          # 36 kết cục / outcomes
def P(ev):
    return F(len([o for o in S if ev(o)]), len(S))
A = lambda o: o[0] % 2 == 0                        # xúc xắc 1 chẵn / die 1 even
B = lambda o: o[0] + o[1] == 7                     # tổng = 7 / sum = 7
C = lambda o: o[0] + o[1] == 8                     # tổng = 8 / sum = 8
AB = lambda o: A(o) and B(o)
AC = lambda o: A(o) and C(o)
print("P(A) =", P(A), " P(B) =", P(B), " P(C) =", P(C))
print("A và B: P(A giao B) =", P(AB), "| P(A)P(B) =", P(A) * P(B), "| P(B | A) =", P(AB) / P(A))
print("  =&gt; độc lập?", P(AB) == P(A) * P(B))
print("A và C: P(A giao C) =", P(AC), "| P(A)P(C) =", P(A) * P(C), "| P(C | A) =", P(AC) / P(A))
print("  =&gt; độc lập?", P(AC) == P(A) * P(C))

# --- Ví dụ 1b: biết độc lập, tìm P(A), P(B) ---
# P(A giao B) = 0.12, P(A hợp B) = 0.58, độc lập, P(A) &gt; P(B)
tich, hop = 0.12, 0.58
tong = hop + tich                                  # P(A) + P(B) = P(A hop B) + P(A giao B)
delta = tong ** 2 - 4 * tich                       # t^2 - tong*t + tich = 0
pa = (tong + delta ** 0.5) / 2
pb = (tong - delta ** 0.5) / 2
print("P(A) + P(B) =", round(tong, 4), " delta =", round(delta, 4))
print("P(A) =", round(pa, 4), " P(B) =", round(pb, 4), " tích =", round(pa * pb, 4))

# --- Ví dụ 1c: xung khắc thì KHÔNG độc lập ---
D1 = lambda o: o[0] == 1
D6 = lambda o: o[0] == 6
print("D1, D6 xung khắc: P(giao) =", P(lambda o: D1(o) and D6(o)), "| P(D1)P(D6) =", P(D1) * P(D6))</code></pre>
<div class="out">P(A) = 1/2  P(B) = 1/6  P(C) = 5/36
A và B: P(A giao B) = 1/12 | P(A)P(B) = 1/12 | P(B | A) = 1/6
  =&gt; độc lập? True
A và C: P(A giao C) = 1/12 | P(A)P(C) = 5/72 | P(C | A) = 1/6
  =&gt; độc lập? False
P(A) + P(B) = 0.7  delta = 0.01
P(A) = 0.4  P(B) = 0.3  tích = 0.12
D1, D6 xung khắc: P(giao) = 0 | P(D1)P(D6) = 1/36</div>

<p><strong>Example 2 (medium) — many independent events; "at least one"; pairwise ≠ mutual.</strong></p>
<p><em>(a)</em> A page calls 3 independent APIs, each succeeding with probability 0.9 (assumed). Find: all 3 succeed; at least one fails; at least one succeeds. <em>Recognise:</em> "independent", "at least one" ⇒ multiply, then complement.</p>
<ul>
  <li>P(all 3 succeed) = 0.9 × 0.9 × 0.9 = <strong>0.729</strong>.</li>
  <li>P(at least one fails) = 1 − P(all 3 succeed) = 1 − 0.729 = <strong>0.271</strong>.</li>
  <li>P(at least one succeeds) = 1 − P(all 3 fail) = 1 − 0.1³ = 1 − 0.001 = <strong>0.999</strong>.</li>
</ul>
<p><em>(b)</em> Verify "pairwise independent but not mutually independent" with the two-coin events of part 3: list the 4 outcomes HH, HT, TH, TT. E<sub>1</sub> = {HH, HT}, E<sub>2</sub> = {HH, TH}, E<sub>3</sub> = {HH, TT}. Each pair meets in exactly one outcome ⇒ 1/4 = 1/2 × 1/2 ✓ (pairwise independent). The triple intersection is {HH} ⇒ 1/4 ≠ 1/8 ⇒ <strong>not mutually independent</strong>. Conclusion: do not use the three-event product when you only know the pairs are independent.</p>
<pre><code class="language-python">from itertools import product, combinations
from fractions import Fraction as F

# --- Ví dụ 2a: 3 yêu cầu độc lập, mỗi yêu cầu thành công 0.9 ---
p = 0.9
print("P(cả 3 thành công) =", round(p ** 3, 4))
print("P(ít nhất 1 thất bại) = 1 - 0.9^3 =", round(1 - p ** 3, 4))
print("P(cả 3 thất bại) =", round((1 - p) ** 3, 4))
print("P(ít nhất 1 thành công) = 1 - 0.1^3 =", round(1 - (1 - p) ** 3, 4))

# --- Ví dụ 2b: đôi một độc lập nhưng KHÔNG độc lập cả bộ ---
S = list(product("HT", repeat=2))                  # 4 kết cục / 4 outcomes
def P(ev):
    return F(len([o for o in S if ev(o)]), len(S))
E1 = lambda o: o[0] == "H"                         # đồng xu 1 ngửa / coin 1 heads
E2 = lambda o: o[1] == "H"                         # đồng xu 2 ngửa / coin 2 heads
E3 = lambda o: o[0] == o[1]                        # hai đồng xu giống nhau / same face
evs = {"E1": E1, "E2": E2, "E3": E3}
for (n1, f1), (n2, f2) in combinations(evs.items(), 2):
    g = P(lambda o: f1(o) and f2(o))
    print(n1, n2, ": P(giao) =", g, "| tích =", P(f1) * P(f2), "| độc lập đôi một?", g == P(f1) * P(f2))
g3 = P(lambda o: E1(o) and E2(o) and E3(o))
print("Cả ba: P(E1 giao E2 giao E3) =", g3, "| tích =", P(E1) * P(E2) * P(E3), "| độc lập cả bộ?", g3 == P(E1) * P(E2) * P(E3))</code></pre>
<div class="out">P(cả 3 thành công) = 0.729
P(ít nhất 1 thất bại) = 1 - 0.9^3 = 0.271
P(cả 3 thất bại) = 0.001
P(ít nhất 1 thành công) = 1 - 0.1^3 = 0.999
E1 E2 : P(giao) = 1/4 | tích = 1/4 | độc lập đôi một? True
E1 E3 : P(giao) = 1/4 | tích = 1/4 | độc lập đôi một? True
E2 E3 : P(giao) = 1/4 | tích = 1/4 | độc lập đôi một? True
Cả ba: P(E1 giao E2 giao E3) = 1/4 | tích = 1/8 | độc lập cả bộ? False</div>

<p><strong>Example 3 (FE level) — a hybrid system.</strong> A system has six components operating independently. Current passes through A, then block X, then block Y. Block X has two parallel branches: branch 1 is B in series with C, branch 2 is just D. Block Y is E in parallel with F. Reliabilities: A = 0.98; B = 0.90; C = 0.95; D = 0.85; E = 0.90; F = 0.80. Find the probability that the whole system works.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tier 1 (series)</span><span class="lz-t">A = 0.98</span><span class="lz-d">A single component that must work.</span></div>
  <div class="lz-step"><span class="lz-k">Tier 2 (two parallel branches)</span><span class="lz-t">(B → C) ∥ D</span><span class="lz-d">Branch 1: B then C in series. Branch 2: D. One open branch is enough.</span></div>
  <div class="lz-step"><span class="lz-k">Tier 3 (parallel)</span><span class="lz-t">E ∥ F</span><span class="lz-d">Two components that substitute for each other.</span></div>
</div>
<p><em>Recognise:</em> "operate independently" and a diagram ⇒ collapse inside-out. <em>Steps:</em></p>
<ul>
  <li>Branch 1 (B in series with C): 0.90 × 0.95 = <strong>0.855</strong>.</li>
  <li>Block X = branch 1 in parallel with D: X = 1 − (1 − 0.855)(1 − 0.85) = 1 − 0.145 × 0.15 = 1 − 0.02175 = <strong>0.97825</strong>.</li>
  <li>Block Y = E in parallel with F: Y = 1 − (1 − 0.90)(1 − 0.80) = 1 − 0.1 × 0.2 = 1 − 0.02 = <strong>0.98</strong>.</li>
  <li>Three tiers in series: R = 0.98 × 0.97825 × 0.98 = 0.958685 × 0.98 ≈ <strong>0.9395</strong>.</li>
</ul>
<p><em>Conclusion:</em> the system works with probability ≈ 0.9395. Self-check: R ≤ the minimum tier (0.98, 0.97825, 0.98) ✓ and R lies in [0, 1] ✓. The program re-checks with a full truth table of 2<sup>6</sup> = 64 states.</p>
<pre><code class="language-python">from itertools import product

# --- Ví dụ 3: hệ hỗn hợp A -&gt; [ (B nối tiếp C) song song D ] -&gt; [E song song F] ---
pA, pB, pC, pD, pE, pF = 0.98, 0.90, 0.95, 0.85, 0.90, 0.80
nhanh1 = pB * pC                                   # B và C nối tiếp / series
khoi_X = 1 - (1 - nhanh1) * (1 - pD)               # song song với D / parallel with D
khoi_Y = 1 - (1 - pE) * (1 - pF)                   # E song song F / parallel
he = pA * khoi_X * khoi_Y                          # ba tầng nối tiếp / 3 tiers in series
print("Nhánh B-C =", round(nhanh1, 4))
print("Khối X = 1 - (1 - 0.855)(1 - 0.85) =", round(khoi_X, 5))
print("Khối Y = 1 - (1 - 0.90)(1 - 0.80) =", round(khoi_Y, 4))
print("Cả hệ = pA * X * Y =", round(he, 4))

# kiểm bằng bảng chân trị: liệt kê 2^6 = 64 trạng thái / truth table
p = [pA, pB, pC, pD, pE, pF]
tong = 0.0
for s in product([0, 1], repeat=6):
    a, b, c, d, e, f = s
    chay = a and ((b and c) or d) and (e or f)     # hệ chạy được? / system works?
    if chay:
        xs = 1.0
        for si, pi in zip(s, p):
            xs *= pi if si else (1 - pi)
        tong += xs
print("Bảng chân trị (64 trạng thái) =", round(tong, 4))</code></pre>
<div class="out">Nhánh B-C = 0.855
Khối X = 1 - (1 - 0.855)(1 - 0.85) = 0.97825
Khối Y = 1 - (1 - 0.90)(1 - 0.80) = 0.98
Cả hệ = pA * X * Y = 0.9395
Bảng chân trị (64 trạng thái) = 0.9395</div>

<p><strong>Example 4 (application) — how many servers, and the ceiling of redundancy on one machine.</strong></p>
<p><em>(a)</em> Each server works independently with probability 0.95 (assumed). What is the least number of parallel servers for the system to work with probability ≥ 0.999? <em>Recognise:</em> "at least one" of n independent events ⇒ 1 − (1 − p)<sup>n</sup> ≥ 0.999.</p>
<ul>
  <li>Rearrange: (0.05)<sup>n</sup> ≤ 0.001 ⇒ n ≥ ln(0.001) / ln(0.05) ≈ 2.3059 (numerator and denominator are both negative, so the quotient is positive).</li>
  <li>n must be an integer ⇒ <strong>n = 3</strong>. Check: n = 2 ⇒ 1 − 0.0025 = 0.9975 (not enough); n = 3 ⇒ 1 − 0.000125 = 0.999875 ✓.</li>
</ul>
<p><em>(b)</em> Now the containers all run on one VPS (reliability 0.995) with nginx (0.999) in front: R = 0.999 × 0.995 × [1 − 0.05<sup>n</sup>]. n = 2 ⇒ ≈ 0.9915; n = 3 ⇒ ≈ 0.9939; n = 100 ⇒ ≈ 0.9940. <em>Conclusion:</em> extra containers only push R toward the ceiling 0.999 × 0.995 = 0.994005; to go beyond it you must also make the VPS and nginx redundant (on other machines/regions).</p>
<pre><code class="language-python">import math

# --- Ví dụ 4a: cần bao nhiêu server song song để đạt ít nhất 0.999? ---
p = 0.95                                           # mỗi server chạy tốt 0.95 (số giả định)
muc_tieu = 0.999
for n in range(1, 5):
    print("n =", n, " P(ít nhất 1 chạy) =", round(1 - (1 - p) ** n, 6), " đạt 0.999?", 1 - (1 - p) ** n &gt;= muc_tieu)
n_can = math.ceil(math.log(1 - muc_tieu) / math.log(1 - p))
print("Công thức n &gt;= ln(0.001) / ln(0.05) =", round(math.log(1 - muc_tieu) / math.log(1 - p), 4), "=&gt; n =", n_can)

# --- Ví dụ 4b: cả bộ container nằm trên MỘT VPS: VPS nối tiếp với khối song song ---
vps = 0.995                                        # VPS chạy tốt (số giả định)
lb = 0.999                                         # nginx
for n in (1, 2, 3, 10, 100):
    khoi = 1 - (1 - p) ** n
    print("n =", n, "container: nginx*VPS*khối =", round(lb * vps * khoi, 6))
print("Trần (n rất lớn) = nginx * VPS =", round(lb * vps, 6))</code></pre>
<div class="out">n = 1  P(ít nhất 1 chạy) = 0.95  đạt 0.999? False
n = 2  P(ít nhất 1 chạy) = 0.9975  đạt 0.999? False
n = 3  P(ít nhất 1 chạy) = 0.999875  đạt 0.999? True
n = 4  P(ít nhất 1 chạy) = 0.999994  đạt 0.999? True
Công thức n &gt;= ln(0.001) / ln(0.05) = 2.3059 =&gt; n = 3
n = 1 container: nginx*VPS*khối = 0.944305
n = 2 container: nginx*VPS*khối = 0.99152
n = 3 container: nginx*VPS*khối = 0.993881
n = 10 container: nginx*VPS*khối = 0.994005
n = 100 container: nginx*VPS*khối = 0.994005
Trần (n rất lớn) = nginx * VPS = 0.994005</div>

<h3>🐍 Check it with Python</h3>
<p>The program below does three things: (1) a 200000-trial Monte Carlo of a series, a parallel and the hybrid system of Example 3, compared with the formulas; (2) it shows the law of large numbers — the error shrinks as the number of trials grows, drawn with # characters; (3) it tests independence by simulation: A, B of Example 1 give P(A ∩ B) ≈ P(A)P(B), while A, C are clearly off. Save it as <code>mo_phong.py</code> and run <code>python3 mo_phong.py</code> (Mac) or <code>py mo_phong.py</code> (Windows). The line <code>random.seed(291)</code> fixes the random sequence so you see exactly this output.</p>
<pre><code class="language-python">import random

random.seed(291)                                   # cố định dãy ngẫu nhiên / fixed seed

def hybrid_works():
    # hệ ở ví dụ 3: A -&gt; [(B nối tiếp C) song song D] -&gt; [E song song F]
    a = random.random() &lt; 0.98
    b = random.random() &lt; 0.90
    c = random.random() &lt; 0.95
    d = random.random() &lt; 0.85
    e = random.random() &lt; 0.90
    f = random.random() &lt; 0.80
    return a and ((b and c) or d) and (e or f)

def series3():
    return (random.random() &lt; 0.95) and (random.random() &lt; 0.90) and (random.random() &lt; 0.98)

def parallel3():
    return (random.random() &lt; 0.70) or (random.random() &lt; 0.80) or (random.random() &lt; 0.90)

N = 200000
ly_thuyet = {
    "nối tiếp 0.95, 0.90, 0.98": 0.95 * 0.90 * 0.98,
    "song song 0.70, 0.80, 0.90": 1 - 0.30 * 0.20 * 0.10,
    "hỗn hợp (ví dụ 3)": 0.98 * (1 - (1 - 0.90 * 0.95) * (1 - 0.85)) * (1 - 0.10 * 0.20),
}
chay = {"nối tiếp 0.95, 0.90, 0.98": series3, "song song 0.70, 0.80, 0.90": parallel3, "hỗn hợp (ví dụ 3)": hybrid_works}
print("Mô phỏng", N, "lần mỗi hệ:")
for ten, fn in chay.items():
    tan_suat = sum(fn() for _ in range(N)) / N
    print(f"  {ten}: lý thuyết = {ly_thuyet[ten]:.4f} | mô phỏng = {tan_suat:.4f}")

print("Luật số lớn: sai lệch của hệ hỗn hợp theo số lần thử")
for n in (100, 2000, 20000, 200000):
    tan_suat = sum(hybrid_works() for _ in range(n)) / n
    sai = abs(tan_suat - ly_thuyet["hỗn hợp (ví dụ 3)"])
    print(f"  n = {n:&gt;6}: tần suất = {tan_suat:.4f} | lệch = {sai:.4f} " + "#" * int(sai * 1000))

# kiểm độc lập bằng mô phỏng: xúc xắc 1 chẵn (A), tổng = 7 (B), tổng = 8 (C)
dem = {"A": 0, "B": 0, "C": 0, "AB": 0, "AC": 0}
for _ in range(N):
    x, y = random.randint(1, 6), random.randint(1, 6)
    a, b, c = x % 2 == 0, x + y == 7, x + y == 8
    dem["A"] += a
    dem["B"] += b
    dem["C"] += c
    dem["AB"] += a and b
    dem["AC"] += a and c
pa, pb, pc = dem["A"] / N, dem["B"] / N, dem["C"] / N
print(f"A,B: P(AB) = {dem['AB'] / N:.4f} | P(A)P(B) = {pa * pb:.4f}  (gần nhau: độc lập)")
print(f"A,C: P(AC) = {dem['AC'] / N:.4f} | P(A)P(C) = {pa * pc:.4f}  (lệch rõ: phụ thuộc)")</code></pre>
<div class="out">Mô phỏng 200000 lần mỗi hệ:
  nối tiếp 0.95, 0.90, 0.98: lý thuyết = 0.8379 | mô phỏng = 0.8374
  song song 0.70, 0.80, 0.90: lý thuyết = 0.9940 | mô phỏng = 0.9938
  hỗn hợp (ví dụ 3): lý thuyết = 0.9395 | mô phỏng = 0.9403
Luật số lớn: sai lệch của hệ hỗn hợp theo số lần thử
  n =    100: tần suất = 0.9500 | lệch = 0.0105 ##########
  n =   2000: tần suất = 0.9400 | lệch = 0.0005 
  n =  20000: tần suất = 0.9394 | lệch = 0.0002 
  n = 200000: tần suất = 0.9395 | lệch = 0.0000 
A,B: P(AB) = 0.0846 | P(A)P(B) = 0.0837  (gần nhau: độc lập)
A,C: P(AC) = 0.0833 | P(A)P(C) = 0.0694  (lệch rõ: phụ thuộc)</div>
<p>Hybrid system: theory 0.9395, simulation 0.9403 — a gap under 0.001 is normal for 200000 trials (a frequency is not the exact probability). The law-of-large-numbers table shows an error of ≈ 0.0105 at n = 100 but ≈ 0.0000 at n = 200000. For the pair A, C the simulation gives 0.0833 and 0.0694 — clearly different, as theory says (1/12 and 5/72): <strong>dependent</strong>.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this topic in PT/FE</strong> (drawn from real papers, described qualitatively): (1) given P(A), P(B), P(A ∩ B), "are A and B independent?" — compare the product; (2) given independence and two of P(A), P(B), P(A ∩ B), P(A ∪ B), find the remaining one (including solving a quadratic for P(A), P(B)); (3) concepts: mutually exclusive versus independent; (4) "assume the trials are independent": multiply probabilities, and use the complement for "at least one"; (5) series/parallel/hybrid system reliability. Distractors are usually the answers of the add ↔ multiply mix-up or the series ↔ parallel mix-up.</p>
<p><strong>(b) Six multiple-choice questions in the style of the real exams</strong> (different numbers from the real papers; every answer is checked by <code>06-de.py</code> below):</p>

<p><strong>Question 1.</strong> Events A and B are independent, P(A) = 0.6 and P(B) = 0.5. Find P(A ∪ B).<br>A. 0.3000 &nbsp; <strong>B. 0.8000</strong> &nbsp; C. 1.1000 &nbsp; D. 0.2000<br><strong>Answer: B.</strong> P(A ∪ B) = 0.6 + 0.5 − 0.6 × 0.5 = 0.8. <em>Distractors:</em> A = P(A ∩ B) (remembered "multiply" but the question asks for the union); C = 0.6 + 0.5 added directly (valid only if mutually exclusive — and exceeding 1 is a red flag); D = P(A&#39; ∩ B&#39;) = 1 − 0.8.</p>

<p><strong>Question 2.</strong> Events A and B are mutually exclusive with P(A) = 0.3 and P(B) = 0.4. Which statement is true?<br>A. A and B are independent because P(A ∪ B) = 0.7. &nbsp; B. A and B are independent because they cannot occur together. &nbsp; <strong>C. A and B are not independent because P(A ∩ B) = 0 ≠ 0.12.</strong> &nbsp; D. A and B are independent because P(A ∩ B) = 0.<br><strong>Answer: C.</strong> Mutually exclusive ⇒ P(A ∩ B) = 0, while P(A)P(B) = 0.12 ≠ 0 ⇒ dependent. <em>Distractors:</em> A, B, D all use the "mutually exclusive, so independent" reasoning — the number-one trap of this lesson; D sounds like the definition but forgets to compare with the product.</p>

<p><strong>Question 3.</strong> A and B are independent, P(A) = 0.7 and P(B) = 0.4. Find P(A&#39; ∩ B&#39;) (probability that neither happens).<br>A. 0.2800 &nbsp; B. 0.8200 &nbsp; C. 0.1200 &nbsp; <strong>D. 0.1800</strong><br><strong>Answer: D.</strong> Complements of independent events are independent: (1 − 0.7)(1 − 0.4) = 0.3 × 0.6 = 0.18. <em>Distractors:</em> A = 0.7 × 0.4 = P(A ∩ B); B = P(A ∪ B) = 0.82; C = 0.3 × 0.4 = P(A&#39;)P(B) (one factor not complemented).</p>

<p><strong>Question 4.</strong> A system has three components in series with reliabilities 0.95, 0.90 and 0.98, working independently. What is the probability the system works?<br>A. 0.9433 &nbsp; B. 0.9999 &nbsp; <strong>C. 0.8379</strong> &nbsp; D. 0.9000<br><strong>Answer: C.</strong> Series: 0.95 × 0.90 × 0.98 = 0.8379. <em>Distractors:</em> A = average of the three; B = the parallel formula 1 − 0.05 × 0.10 × 0.02 (series ↔ parallel swapped); D = the weakest link — tempting because it is indeed an upper bound, but it is not the value.</p>

<p><strong>Question 5.</strong> A system has two parallel branches. Branch 1 consists of two components in series with reliabilities 0.9 and 0.8; branch 2 is a single component with reliability 0.7. All components operate independently. Find the reliability of the system.<br>A. 0.5040 &nbsp; B. 0.9940 &nbsp; C. 0.6860 &nbsp; <strong>D. 0.9160</strong><br><strong>Answer: D.</strong> Branch 1 = 0.9 × 0.8 = 0.72; R = 1 − (1 − 0.72)(1 − 0.7) = 1 − 0.28 × 0.3 = 0.916. <em>Distractors:</em> A = 0.9 × 0.8 × 0.7 treating everything as series; B = treating all three as parallel; C = (0.9 ∥ 0.8) in series with 0.7 — misreading the branch structure.</p>

<p><strong>Question 6.</strong> Five requests are made independently, and each fails with probability 0.1. What is the probability that at least one request fails?<br><strong>A. 0.4095</strong> &nbsp; B. 0.5000 &nbsp; C. 0.5905 &nbsp; D. 0.1000<br><strong>Answer: A.</strong> 1 − 0.9<sup>5</sup> = 1 − 0.59049 ≈ 0.4095. <em>Distractors:</em> B = 5 × 0.1 added directly (ignores overlaps — only a rough approximation when probabilities are tiny); C = 0.9<sup>5</sup> = P(no failure); D = P(one given request fails).</p>
<pre><code class="language-python">from itertools import product

# Câu 1: độc lập, P(A) = 0.6, P(B) = 0.5, P(A hợp B)?
a, b = 0.6, 0.5
print("Câu 1: P(A hợp B) =", round(a + b - a * b, 4), "| chỉ giao =", round(a * b, 4), "| cộng thẳng =", round(a + b, 4), "| bù =", round(1 - (a + b - a * b), 4))

# Câu 2: xung khắc P(A) = 0.3, P(B) = 0.4
print("Câu 2: P(A giao B) =", 0, "| P(A)P(B) =", round(0.3 * 0.4, 4), "| độc lập?", 0 == round(0.3 * 0.4, 4))

# Câu 3: độc lập P(A) = 0.7, P(B) = 0.4, P(A' giao B')
print("Câu 3: P(A' giao B') =", round((1 - 0.7) * (1 - 0.4), 4), "| P(A giao B) =", round(0.7 * 0.4, 4), "| P(A hợp B) =", round(0.7 + 0.4 - 0.28, 4), "| P(A')P(B) =", round(0.3 * 0.4, 4))

# Câu 4: nối tiếp 0.95, 0.90, 0.98
print("Câu 4: nối tiếp =", round(0.95 * 0.90 * 0.98, 4), "| song song =", round(1 - 0.05 * 0.10 * 0.02, 4), "| trung bình =", round((0.95 + 0.90 + 0.98) / 3, 4), "| min =", 0.90)

# Câu 5: nhánh 1 nối tiếp (0.9, 0.8) song song nhánh 2 (0.7)
nhanh1 = 0.9 * 0.8
print("Câu 5: hệ =", round(1 - (1 - nhanh1) * (1 - 0.7), 4), "| tất cả nối tiếp =", round(0.9 * 0.8 * 0.7, 4), "| tất cả song song =", round(1 - 0.1 * 0.2 * 0.3, 4), "| (0.9 song song 0.8) nối tiếp 0.7 =", round((1 - 0.1 * 0.2) * 0.7, 4))

# Câu 6: 5 yêu cầu độc lập, mỗi yêu cầu lỗi 0.1; P(ít nhất 1 lỗi)
print("Câu 6: ít nhất 1 lỗi =", round(1 - 0.9 ** 5, 4), "| 5*0.1 =", round(5 * 0.1, 4), "| không lỗi nào =", round(0.9 ** 5, 4), "| 0.1 =", 0.1)

# kiểm chứng câu 1 bằng liệt kê 4 trạng thái độc lập (A, B)
tong = 0
for sa, sb in product([0, 1], repeat=2):
    xs = (a if sa else 1 - a) * (b if sb else 1 - b)
    if sa or sb:
        tong += xs
print("Kiểm câu 1 bằng liệt kê:", round(tong, 4))</code></pre>
<div class="out">Câu 1: P(A hợp B) = 0.8 | chỉ giao = 0.3 | cộng thẳng = 1.1 | bù = 0.2
Câu 2: P(A giao B) = 0 | P(A)P(B) = 0.12 | độc lập? False
Câu 3: P(A' giao B') = 0.18 | P(A giao B) = 0.28 | P(A hợp B) = 0.82 | P(A')P(B) = 0.12
Câu 4: nối tiếp = 0.8379 | song song = 0.9999 | trung bình = 0.9433 | min = 0.9
Câu 5: hệ = 0.916 | tất cả nối tiếp = 0.504 | tất cả song song = 0.994 | (0.9 song song 0.8) nối tiếp 0.7 = 0.686
Câu 6: ít nhất 1 lỗi = 0.4095 | 5*0.1 = 0.5 | không lỗi nào = 0.5905 | 0.1 = 0.1
Kiểm câu 1 bằng liệt kê: 0.8</div>
<p><strong>(c) Speed tips + self-checks.</strong> (1) See "independent" ⇒ write P(A ∩ B) = P(A)P(B) on your scratch paper at once. (2) "At least one" ⇒ 1 − (1 − p)<sup>n</sup>. (3) For a diagram, cross out one block at a time: series multiply, parallel complement–multiply–complement. (4) Self-check: every probability in [0, 1]; series ≤ min; parallel ≥ max; P(A ∪ B) ≥ max(P(A), P(B)). (5) If an answer exceeds 1 (like 1.1), discard it immediately.</p>
<p><strong>(d) Frequent mistakes:</strong> confusing mutually exclusive with independent; adding instead of multiplying (or the reverse); swapping series ↔ parallel; using the three-event product when only pairs are independent; applying independence formulas to drawing without replacement.</p>

<h3>How it works at a company</h3>
<p>At FPT Software, or anywhere that runs real services, a service level agreement (SLA — a promised level of service) is often written as "99.9% uptime". Engineers <strong>draw a dependency diagram</strong> (nginx → app → DB → third-party payment service), assign an availability to each block, then multiply and combine exactly as in this lesson to estimate the ceiling of the whole system — that is why a service depending on 5 other services that are each "only" 99.9% cannot promise 99.99% (0.999<sup>5</sup> ≈ 0.995). Tools: Excel/Google Sheets (multiplying cells), Python (simulation as above), or comparison with real monitoring data (Prometheus/Grafana or logs). Remember that the independence assumption is often broken by a common cause (same VPS, same region, same faulty release) — experienced people always ask "do these copies share anything?".</p>
<h3>Interviewers will ask</h3>
<ul>
  <li><strong>"Two redundant servers, each 99% — what is the reliability?"</strong> — If failures are independent: 1 − 0.01<sup>2</sup> = 0.9999. Then add: that holds only if they share no failure point (same host, same database, same deployment); and a load balancer sits in series in front.</li>
  <li><strong>"How do independent and mutually exclusive events differ?"</strong> — Mutually exclusive: they cannot happen together (empty intersection); knowing one happened tells you the other did not, so they are strongly dependent. Independent: P(A ∩ B) = P(A)P(B); knowing one does not change the other&#39;s probability. Two events with positive probability that are mutually exclusive are never independent.</li>
  <li><strong>"10 microservices called one after another, each 99.9% — overall?"</strong> — Series: 0.999<sup>10</sup> ≈ 0.990; mention remedies: parallelise, add replicas, cache/degrade gracefully so one failing service does not break the chain.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
  <li><strong>k-out-of-n systems:</strong> the system works when at least k of n components work; reliability = Σ (j from k to n) C(n, j) p<sup>j</sup> (1 − p)<sup>n−j</sup> (Σ reads "sigma": add all terms, j running from k to n) — the binomial formula you will meet in Chapter 3. Series is n-out-of-n, parallel is 1-out-of-n; "majority vote" 2-out-of-3 with p = 0.9 gives 0.972 (printed below).</li>
  <li><strong>Common-cause failure</strong> and <strong>conditional independence:</strong> two copies are dependent, yet independent once you know "the VPS is still alive" — the basis of many reliability models and of Bayesian networks.</li>
  <li><strong>Weakest link:</strong> in a series system, improving the weakest link pays most (example below).</li>
</ul>
<pre><code class="language-python">from math import comb

# --- k trong n (k-out-of-n): hệ chạy khi ít nhất k phần tử chạy ---
def k_of_n(k, n, p):
    return sum(comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))

p = 0.9
print("1 trong 3 (= song song):", round(k_of_n(1, 3, p), 4), "| công thức 1 - 0.1^3 =", round(1 - 0.1 ** 3, 4))
print("2 trong 3 (bầu đa số):", round(k_of_n(2, 3, p), 4), "| 3p^2(1-p) + p^3 =", round(3 * p ** 2 * (1 - p) + p ** 3, 4))
print("3 trong 3 (= nối tiếp):", round(k_of_n(3, 3, p), 4), "| p^3 =", round(p ** 3, 4))

# --- khi nối tiếp, cải thiện mắt xích yếu nhất lợi nhất ---
ps = [0.99, 0.99, 0.80]
goc = 1.0
for x in ps:
    goc *= x
print("Hệ nối tiếp gốc =", round(goc, 4))
for i in range(3):
    q = list(ps)
    q[i] = 0.95 if i == 2 else 0.995                # nâng một mắt xích
    kq = 1.0
    for x in q:
        kq *= x
    print("  nâng mắt xích", i + 1, "lên", q[i], "=&gt; hệ =", round(kq, 4))</code></pre>
<div class="out">1 trong 3 (= song song): 0.999 | công thức 1 - 0.1^3 = 0.999
2 trong 3 (bầu đa số): 0.972 | 3p^2(1-p) + p^3 = 0.972
3 trong 3 (= nối tiếp): 0.729 | p^3 = 0.729
Hệ nối tiếp gốc = 0.7841
  nâng mắt xích 1 lên 0.995 =&gt; hệ = 0.788
  nâng mắt xích 2 lên 0.995 =&gt; hệ = 0.788
  nâng mắt xích 3 lên 0.95 =&gt; hệ = 0.9311</div>
<p>The series system 0.99, 0.99, 0.80 has R ≈ 0.7841; raising the 0.80 link to 0.95 lifts R to ≈ 0.9311, whereas raising a 0.99 link to 0.995 gives only ≈ 0.788.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Your SWP391 team project: nginx (0.999) → two independent backend containers (0.97 each) → PostgreSQL (0.995) — assumed numbers. By hand on paper: reliability of the backend block (two in parallel).</li>
  <li>Compute the reliability of the whole system; then recompute with a third container.</li>
  <li>What is the ceiling of the system as the number of containers grows without bound, and why?</li>
  <li>Run the program below, compare with your hand work, and explain why the simulated number differs slightly.</li>
</ol>
<p><strong>Done when:</strong> the output shows 0.9991; 0.9931; 0.994; 0.994; simulation ≈ 0.9928, and you can explain why the third container barely helps (nginx and the database are series links with no redundancy).</p></div>
<pre><code class="language-python">import random

# Đồ án SWP391: nginx -&gt; 2 backend (song song) -&gt; PostgreSQL   (số giả định)
nginx, be, db = 0.999, 0.97, 0.995
khoi_be = 1 - (1 - be) ** 2
print("Bước 1: khối backend (2 song song) =", round(khoi_be, 4))
print("Bước 2: cả hệ =", round(nginx * khoi_be * db, 4))
khoi_be3 = 1 - (1 - be) ** 3
print("Bước 3: thêm backend thứ 3 =&gt; cả hệ =", round(nginx * khoi_be3 * db, 4))
print("Bước 4: trần khi backend rất nhiều =", round(nginx * db, 4))

random.seed(291)
N = 200000
ok = 0
for _ in range(N):
    h = (random.random() &lt; nginx) and (random.random() &lt; be or random.random() &lt; be) and (random.random() &lt; db)
    ok += h
print("Bước 5: mô phỏng 2 backend =", round(ok / N, 4))</code></pre>
<div class="out">Bước 1: khối backend (2 song song) = 0.9991
Bước 2: cả hệ = 0.9931
Bước 3: thêm backend thứ 3 =&gt; cả hệ = 0.994
Bước 4: trần khi backend rất nhiều = 0.994
Bước 5: mô phỏng 2 backend = 0.9928</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Independent events</span><span class="v">P(A ∩ B) = P(A)P(B), equivalently P(A | B) = P(A): knowing B does not change the probability of A.</span></div>
  <div class="kv"><span class="k">Mutually exclusive</span><span class="v">A ∩ B = ∅; with positive probabilities they are certainly dependent.</span></div>
  <div class="kv"><span class="k">Mutually independent</span><span class="v">every sub-collection multiplies; stronger than pairwise independence.</span></div>
  <div class="kv"><span class="k">Reliability</span><span class="v">probability that a component/system works during the period considered.</span></div>
  <div class="kv"><span class="k">Series system</span><span class="v">every component must work: R = ∏ p<sub>i</sub>.</span></div>
  <div class="kv"><span class="k">Parallel system</span><span class="v">one working component is enough: R = 1 − ∏ (1 − p<sub>i</sub>).</span></div>
  <div class="kv"><span class="k">Redundancy</span><span class="v">adding parallel copies for fault tolerance; effective only if failures are independent.</span></div>
  <div class="kv"><span class="k">Monte Carlo simulation</span><span class="v">many random trials, then count frequencies to estimate a probability.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A, B independent ⇔ P(A | B) = P(A) ⇔ P(B | A) = P(B) ⇔ P(A ∩ B) = P(A)P(B); exams mostly use the product form.</li>
  <li>Independent ≠ mutually exclusive: mutually exclusive events with positive probability are always dependent; mutually exclusive adds, independent multiplies.</li>
  <li>Complements of independent events are independent: P(A&#39; ∩ B&#39;) = (1 − P(A))(1 − P(B)); "at least one" = 1 − ∏ (1 − P(E<sub>i</sub>)).</li>
  <li>Mutual independence needs every sub-collection to multiply; pairwise independence is not enough.</li>
  <li>Series: R = ∏ p<sub>i</sub> (≤ min); parallel: R = 1 − ∏ (1 − p<sub>i</sub>) (≥ max); hybrid systems collapse inside-out.</li>
  <li>Redundancy works only when copies fail independently; a shared link caps the system — verify with Monte Carlo.</li>
</ul>

<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Math for ML — lesson 8.2: Events, conditional probability and independence</span><span class="lc-sub">This foundation also appears in the Math for ML course; read it to see independence used in machine learning (e.g. the Naive Bayes assumption).</span></span>
</a>
<a class="link-card" href="/courses/distributed-systems" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Distributed Systems course</span><span class="lc-sub">To go deeper into redundancy, replication and fault tolerance in real distributed systems once the probability basics are solid.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room — practise PT/FE papers</span><span class="lc-sub">Work real papers with independence and reliability questions to get used to the format.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Independence_(probability_theory)" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Independence (probability theory)</span><span class="lc-sub">Definition of independence, mutual vs pairwise independence, counterexamples.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Monte_Carlo_method" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Monte Carlo method</span><span class="lc-sub">Overview of the random-simulation method used in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.6 · Montgomery mục 2.6 (Independence — độc lập) — FLM Chương 2 (buổi 3–8)</span>
<h2>Độc lập nghĩa là "biết A không làm đổi xác suất của B" — và nhờ đó ta nhân xác suất để tính độ tin cậy của hệ nối tiếp, song song</h2>
<p class="lead">Bài 2.5 cho bạn P(B | A): biết A thì xác suất B đổi thế nào. Bài này hỏi ngược lại: <strong>khi nào nó KHÔNG đổi?</strong> Đó là <strong>độc lập</strong> (independence). Học xong bạn kiểm được hai biến cố có độc lập không bằng ba cách tương đương, phân biệt dứt khoát <strong>độc lập</strong> với <strong>xung khắc</strong> (cái bẫy kinh điển), tính xác suất của nhiều biến cố độc lập, và dùng nó để tính <strong>độ tin cậy</strong> (reliability) của hệ <strong>nối tiếp</strong> (series), <strong>song song</strong> (parallel), <strong>hỗn hợp</strong> — chính là cách tính "chạy hai server dự phòng thì uptime được bao nhiêu".</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> giáo trình Montgomery &amp; Runger mục <strong>2.6 — Independence</strong> (độc lập) theo đánh số của FLM; một số bản in đánh số lệch một mục nên hãy nhận mục theo <em>tên</em> — FLM Chương 2 (buổi 3–8), CLO2. Bài tập cuối mục này trong giáo trình thường có dạng mạch nối tiếp/song song (đúng phần 4 của bài). Ký hiệu theo Montgomery: <strong>P(A | B)</strong>, giao <strong>A ∩ B</strong>, hợp <strong>A ∪ B</strong>, bù <strong>A&#39;</strong>. Bài trước: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">bài 2.5 — xác suất có điều kiện, quy tắc nhân</a> (bạn cần P(B | A) = P(A ∩ B) / P(A) và P(A ∩ B) = P(B | A) P(A)) và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">bài 2.4 — quy tắc cộng và biến cố bù</a>. Bài sau: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">bài 2.7 — Bayes đi sâu</a> (đảo chiều điều kiện). Bài cũ cùng chương: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-xac-suat-co-ban">bài 2.1</a> là bản tóm tắt công thức; bài này giảng <em>vì sao</em> và kiểm từng con số bằng Python.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">P(A ∩ B)</span><span class="v">"P của A giao B" — xác suất A <em>và</em> B cùng xảy ra (từ khoá: and, both).</span></div>
  <div class="kv"><span class="k">P(A | B)</span><span class="v">"P của A biết B" — xác suất A khi đã biết B xảy ra (bài 2.5).</span></div>
  <div class="kv"><span class="k">A ⊥ B</span><span class="v">ký hiệu một số sách dùng cho "A độc lập với B". Đề thi thường viết bằng lời (independent), nên bài này cũng viết lời.</span></div>
  <div class="kv"><span class="k">∏ (pi lớn)</span><span class="v">"nhân hết lại" — như Σ là "cộng hết lại". ∏ p<sub>i</sub> với i từ 1 đến n nghĩa là p<sub>1</sub> × p<sub>2</sub> × … × p<sub>n</sub>.</span></div>
  <div class="kv"><span class="k">p<sub>i</sub></span><span class="v">đọc "p i" — độ tin cậy của linh kiện thứ i: xác suất linh kiện đó <em>chạy tốt</em> trong khoảng thời gian đang xét. 1 − p<sub>i</sub> là xác suất nó hỏng.</span></div>
  <div class="kv"><span class="k">E<sub>1</sub>, …, E<sub>k</sub></span><span class="v">k biến cố; chữ nhỏ bên dưới là số thứ tự.</span></div>
  <div class="kv"><span class="k">xung khắc (mutually exclusive)</span><span class="v">A ∩ B = ∅: không thể cùng xảy ra (bài 2.3).</span></div>
</div>

<h3>1. Độc lập: biết A không làm đổi xác suất của B</h3>
<p>Đời thường: bạn tung một đồng xu rồi ngay sau đó hỏi "mai Hà Nội có mưa không?". Biết đồng xu ngửa chẳng giúp bạn đoán thời tiết — hai chuyện <em>không dính dáng</em>. Ngược lại, "mây đen kéo tới" và "trời mưa" thì dính nhau: biết mây đen làm xác suất mưa tăng. Toán học gói ý này như sau:</p>
<div class="formula"><span class="lbl">Độc lập — định nghĩa (Montgomery, mục 2.6)</span>A và B độc lập (independent)  ⇔  P(A | B) = P(A)  ⇔  P(B | A) = P(B)  ⇔  P(A ∩ B) = P(A) · P(B)</div>
<ul>
  <li><strong>Ba vế tương đương:</strong> chỉ cần <em>một</em> vế đúng thì hai vế còn lại đúng theo. Dấu ⇔ đọc là "khi và chỉ khi" (<strong>if and only if</strong> — hay gặp trong đề).</li>
  <li><strong>P(A | B) = P(A):</strong> biết B xảy ra, xác suất A <em>không đổi</em>. Vế này giải thích bằng lời. <strong>P(B | A) = P(B):</strong> chiều ngược lại.</li>
  <li><strong>P(A ∩ B) = P(A) · P(B):</strong> xác suất cùng xảy ra bằng tích. Vế này dễ kiểm bằng số nhất — đề thi hầu như chỉ dùng vế này.</li>
  <li><strong>Điều kiện/giới hạn:</strong> vế P(A | B) cần P(B) &gt; 0 (không chia cho 0); vế tích thì không cần. Độc lập là tính chất của <em>cách gán xác suất</em>, không nhìn ra được từ sơ đồ Venn.</li>
</ul>
<p><strong>Trực giác — vì sao là tích?</strong> Từ quy tắc nhân bài 2.5: P(A ∩ B) = P(B | A) · P(A). Nếu biết A mà xác suất B vẫn là P(B) (không đổi) thì thay P(B | A) bằng P(B), được ngay P(A ∩ B) = P(A) · P(B). Hình dung bằng diện tích: A chiếm 50% hình vuông; "B chiếm 20% <em>bên trong</em> A" và "B chiếm 20% <em>toàn hình</em>" là một — B cắt A đúng theo tỉ lệ của B, nên giao chiếm 0.5 × 0.2 = 10% hình vuông.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tính P(A), P(B)</span><span class="lz-d">Mỗi biến cố riêng, trên toàn không gian mẫu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính P(A ∩ B)</span><span class="lz-d">Đếm hoặc đọc từ bảng/đề: xác suất cả hai cùng xảy ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">So P(A ∩ B) với P(A) · P(B)</span><span class="lz-d">Bằng nhau ⇒ độc lập. Khác ⇒ phụ thuộc (dependent). So số chính xác, không "gần bằng".</span></div>
</div>
<p><strong>Ví dụ để thấy được (kiểm ở Ví dụ 1):</strong> tung hai xúc xắc cân đối. A = "xúc xắc 1 ra chẵn", B = "tổng hai mặt bằng 7". P(A) = 1/2, P(B) = 6/36 = 1/6, P(A ∩ B) = 3/36 = 1/12 (các cặp (2,5), (4,3), (6,1)). Mà 1/2 × 1/6 = 1/12 — <strong>độc lập</strong>: biết xúc xắc 1 chẵn không làm đổi khả năng tổng bằng 7 (vì dù xúc xắc 1 ra gì, xúc xắc 2 luôn có đúng một mặt để tổng thành 7). Nhưng với C = "tổng bằng 8" thì P(C) = 5/36 còn P(C | A) = 3/18 = 1/6 ≠ 5/36 — <strong>phụ thuộc</strong>.</p>

<h4>1.1 Nếu… thì sao?</h4>
<ul>
  <li><strong>Nếu A, B độc lập thì phần bù cũng độc lập:</strong> A và B&#39; độc lập, A&#39; và B độc lập, A&#39; và B&#39; độc lập. Lý do: P(A ∩ B&#39;) = P(A) − P(A ∩ B) = P(A) − P(A)P(B) = P(A)(1 − P(B)) = P(A) P(B&#39;). Hệ quả dùng nhiều: P(A&#39; ∩ B&#39;) = P(A&#39;) · P(B&#39;) = (1 − P(A))(1 − P(B)).</li>
  <li><strong>Với A, B độc lập, quy tắc cộng gọn lại:</strong> P(A ∪ B) = P(A) + P(B) − P(A)P(B) = 1 − P(A&#39;)P(B&#39;).</li>
  <li><strong>Nếu P(A) = 0 hoặc P(A) = 1</strong> thì A độc lập với <em>mọi</em> biến cố (biến cố "chắc chắn" hay "không thể" không mang thông tin).</li>
  <li><strong>"Độc lập" không phải "không liên quan về mặt nhân quả":</strong> hai biến cố độc lập chỉ cần P(A ∩ B) đúng bằng tích. Ở ví dụ xúc xắc, "tổng bằng 7" chắc chắn phụ thuộc vào xúc xắc 1 về mặt cơ học, nhưng về xác suất lại độc lập.</li>
</ul>

<h4>1.2 Độc lập trong đề tiếng Anh</h4>
<table>
<thead><tr><th>Cụm trong đề</th><th>Nghĩa</th><th>Việc phải làm</th></tr></thead>
<tbody>
<tr><td>Are A and B independent?</td><td>A và B có độc lập không?</td><td>So P(A ∩ B) với P(A)P(B)</td></tr>
<tr><td>Assume the trials are independent / operate independently</td><td>giả sử các lần thử / linh kiện độc lập</td><td>Được nhân xác suất</td></tr>
<tr><td>if and only if</td><td>khi và chỉ khi</td><td>Hai chiều tương đương</td></tr>
<tr><td>at least one</td><td>ít nhất một</td><td>Lấy bù: 1 − P(không cái nào)</td></tr>
<tr><td>in series / in parallel</td><td>nối tiếp / song song</td><td>Nhân p<sub>i</sub> / nhân (1 − p<sub>i</sub>) rồi lấy bù</td></tr>
<tr><td>the system functions / operates</td><td>hệ hoạt động</td><td>Biến cố cần tính xác suất</td></tr>
</tbody>
</table>

<h3>2. Cái bẫy kinh điển: độc lập ≠ xung khắc</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xung khắc nên chắc là độc lập" (hoặc ngược lại).</strong> Hai khái niệm này gần như <em>đối lập</em>. Xung khắc (mutually exclusive): A ∩ B = ∅, tức P(A ∩ B) = 0 — biết A xảy ra thì <em>chắc chắn</em> B không xảy ra, tức A mang rất nhiều thông tin về B. Độc lập: A không mang thông tin gì về B. Nếu P(A) &gt; 0 và P(B) &gt; 0 mà A, B xung khắc thì P(A ∩ B) = 0 ≠ P(A)P(B) &gt; 0, nên <strong>chúng chắc chắn PHỤ THUỘC</strong>. Cách tránh: thấy "mutually exclusive" thì cộng thẳng P(A ∪ B) = P(A) + P(B); thấy "independent" thì nhân P(A ∩ B) = P(A)P(B). Đừng đổi chỗ hai công thức.</p></div>
<table>
<thead><tr><th></th><th>Xung khắc (mutually exclusive)</th><th>Độc lập (independent)</th></tr></thead>
<tbody>
<tr><td>Điều kiện</td><td>A ∩ B = ∅</td><td>P(A ∩ B) = P(A)P(B)</td></tr>
<tr><td>P(A ∩ B)</td><td>0</td><td>P(A)P(B) (thường khác 0)</td></tr>
<tr><td>P(A ∪ B)</td><td>P(A) + P(B)</td><td>P(A) + P(B) − P(A)P(B)</td></tr>
<tr><td>Biết A xảy ra thì B…</td><td>chắc chắn không xảy ra</td><td>xác suất không đổi</td></tr>
<tr><td>Nhìn ở đâu</td><td>sơ đồ Venn (hai vòng rời nhau)</td><td>phải tính số</td></tr>
<tr><td>Cùng xảy ra được?</td><td>không (nếu cả hai có xác suất dương thì phụ thuộc)</td><td>được</td></tr>
</tbody>
</table>
<p>Ví dụ ngắn: tung một xúc xắc, D<sub>1</sub> = "ra 1", D<sub>6</sub> = "ra 6". Xung khắc: P(D<sub>1</sub> ∩ D<sub>6</sub>) = 0, còn P(D<sub>1</sub>)P(D<sub>6</sub>) = 1/36 ≠ 0 ⇒ không độc lập (Ví dụ 1c in lại). Chỉ có một trường hợp xung khắc mà vẫn độc lập: một trong hai biến cố có xác suất 0 (khi đó cả hai vế đều bằng 0).</p>

<h3>3. Nhiều biến cố: độc lập cả bộ khác độc lập đôi một</h3>
<p>Với ba biến cố trở lên, "độc lập" phải đòi <em>nhiều hơn</em> là từng cặp độc lập:</p>
<div class="formula"><span class="lbl">Độc lập cả bộ (mutually independent) — Montgomery</span>E<sub>1</sub>, E<sub>2</sub>, …, E<sub>k</sub> độc lập  ⇔  với MỌI tập con gồm vài biến cố E<sub>a</sub>, E<sub>b</sub>, …, E<sub>c</sub> chọn từ chúng:<br>P(E<sub>a</sub> ∩ E<sub>b</sub> ∩ … ∩ E<sub>c</sub>) = P(E<sub>a</sub>) × P(E<sub>b</sub>) × … × P(E<sub>c</sub>)</div>
<p>Nói đơn giản: <em>mọi</em> nhóm con (cặp, bộ ba, …) đều phải "nhân được". Hệ quả quen thuộc dùng ở mọi bài toán độ tin cậy:</p>
<div class="formula"><span class="lbl">Giao của các biến cố độc lập</span>P(E<sub>1</sub> ∩ E<sub>2</sub> ∩ … ∩ E<sub>k</sub>) = P(E<sub>1</sub>) · P(E<sub>2</sub>) · … · P(E<sub>k</sub>) = ∏ P(E<sub>i</sub>)</div>
<ul>
  <li><strong>Điều kiện:</strong> chỉ nhân khi đề nói (hay bạn có lý do hợp lý để giả sử) các biến cố <em>độc lập</em>: "independent trials" (các lần thử độc lập), "operate independently" (hoạt động độc lập). Rút <em>không hoàn lại</em> thì KHÔNG độc lập — quay về quy tắc nhân có điều kiện bài 2.5.</li>
  <li><strong>"Ít nhất một" (at least one):</strong> P(ít nhất một) = 1 − P(không cái nào) = 1 − ∏ (1 − P(E<sub>i</sub>)) — dùng biến cố bù (bài 2.4) rồi nhân.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "từng cặp độc lập là xong".</strong> Tung hai đồng xu cân đối. E<sub>1</sub> = "đồng 1 ngửa", E<sub>2</sub> = "đồng 2 ngửa", E<sub>3</sub> = "hai đồng giống nhau". Từng cặp đều độc lập (mỗi giao có xác suất 1/4 = 1/2 × 1/2), nhưng cả bộ ba thì <strong>không</strong>: P(E<sub>1</sub> ∩ E<sub>2</sub> ∩ E<sub>3</sub>) = P(cả hai ngửa) = 1/4, còn tích ba xác suất là 1/8. Lý do: biết E<sub>1</sub> và E<sub>2</sub> thì E<sub>3</sub> được xác định hoàn toàn. Công thức tích nhiều biến cố chỉ đúng khi độc lập <em>cả bộ</em> (Ví dụ 2b kiểm bằng liệt kê).</p></div>

<h3>4. Độ tin cậy của hệ: nối tiếp, song song, hỗn hợp</h3>
<p><strong>Độ tin cậy</strong> (reliability) của một linh kiện là xác suất nó <em>chạy tốt</em> trong khoảng thời gian đang xét; ta ký hiệu p. Với server, người ta thường nói "availability" (độ sẵn sàng, tỉ lệ thời gian chạy được) — trong bài này coi nó là xác suất tại một thời điểm bất kỳ server đang chạy. <strong>Giả thiết then chốt: các linh kiện hỏng ĐỘC LẬP với nhau.</strong> Nhờ đó ta nhân được.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nối tiếp (series)</span><span class="lz-v">Mọi linh kiện đều phải chạy thì hệ mới chạy — như chuỗi đèn Tết nối một dây: một bóng cháy, cả chuỗi tắt. Request đi qua nginx → backend → database: thiếu mắt nào cũng hỏng.</span></div>
  <div class="lz-layer"><span class="lz-k">Song song (parallel)</span><span class="lz-v">Chỉ cần MỘT linh kiện chạy là hệ chạy — như hai đường dây dự phòng. Hai server bản sao: một cái chết, cái kia gánh.</span></div>
  <div class="lz-layer"><span class="lz-k">Hỗn hợp (hybrid)</span><span class="lz-v">Ghép cả hai: gom từng khối nối tiếp / song song nhỏ thành một "linh kiện" tương đương rồi tính tiếp, từ trong ra ngoài.</span></div>
</div>
<div class="formula"><span class="lbl">Hệ nối tiếp — n linh kiện độc lập</span>R<sub>nối tiếp</sub> = P(tất cả chạy) = p<sub>1</sub> · p<sub>2</sub> · … · p<sub>n</sub> = ∏ p<sub>i</sub></div>
<div class="formula"><span class="lbl">Hệ song song — n linh kiện độc lập</span>R<sub>song song</sub> = P(ít nhất một chạy) = 1 − (1 − p<sub>1</sub>)(1 − p<sub>2</sub>) … (1 − p<sub>n</sub>) = 1 − ∏ (1 − p<sub>i</sub>)</div>
<ul>
  <li><strong>R</strong>: độ tin cậy cả hệ (xác suất cả hệ chạy). <strong>p<sub>i</sub></strong>: độ tin cậy linh kiện i. <strong>1 − p<sub>i</sub></strong>: xác suất linh kiện i hỏng.</li>
  <li><strong>Vì sao nối tiếp là tích:</strong> "cả hệ chạy" = "linh kiện 1 chạy VÀ linh kiện 2 chạy VÀ …" ⇒ giao của biến cố độc lập ⇒ nhân.</li>
  <li><strong>Vì sao song song là 1 − ∏ (1 − p<sub>i</sub>):</strong> "cả hệ hỏng" = "cả n linh kiện cùng hỏng" ⇒ xác suất ∏ (1 − p<sub>i</sub>); lấy bù cho "hệ chạy". Đây đúng là mẹo "ít nhất một = 1 − không cái nào" của bài 2.4.</li>
  <li><strong>Điều kiện áp dụng:</strong> các linh kiện hỏng độc lập. Nếu hai linh kiện chung nguồn điện, chung máy chủ, chung lỗi phần mềm… thì KHÔNG được nhân (xem mục 5).</li>
</ul>
<p><strong>Tự kiểm bằng lẽ thường (rất hữu ích khi thi):</strong> hệ nối tiếp <em>luôn tệ hơn</em> mắt xích yếu nhất: R<sub>nối tiếp</sub> ≤ min p<sub>i</sub> (tích các số trong [0, 1] không lớn hơn từng số). Hệ song song <em>luôn tốt hơn</em> linh kiện tốt nhất: R<sub>song song</sub> ≥ max p<sub>i</sub>. Ví dụ ba linh kiện 0.95, 0.90, 0.98: nối tiếp = 0.8379 (thấp hơn 0.90), song song = 0.9999 (cao hơn 0.98). Nếu bạn tính ra nối tiếp lớn hơn một linh kiện thì chắc chắn sai.</p>
<div class="callout ok"><strong>Nếu… thì sao?</strong> Chuỗi n linh kiện nối tiếp, mỗi cái "tốt" 0.99: R = 0.99<sup>n</sup>. n = 10 ⇒ ≈ 0.9044; n = 50 ⇒ ≈ 0.6050; n = 100 ⇒ ≈ 0.3660. Càng nhiều mắt xích nối tiếp, cả hệ càng mong manh — vì vậy kiến trúc microservice gọi dây chuyền nhiều dịch vụ cần dự phòng ở từng chặng. Ngược lại, thêm một linh kiện vào <em>song song</em> làm xác suất hỏng nhân với (1 − p) — giảm rất nhanh.</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hệ tổng quát</span><span class="lz-t">Đọc sơ đồ từ trong ra ngoài</span><span class="lz-d">Tìm khối nhỏ nhất chỉ gồm nối tiếp thuần hoặc song song thuần; thay nó bằng MỘT linh kiện tương đương có độ tin cậy vừa tính.</span></div>
  <div class="lz-step"><span class="lz-k">Lặp lại</span><span class="lz-t">Thu gọn dần</span><span class="lz-d">Lặp đến khi chỉ còn một chuỗi nối tiếp (hoặc một khối song song) — tính nốt.</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">So với min / max</span><span class="lz-d">Mỗi khối nối tiếp ≤ mắt yếu nhất; mỗi khối song song ≥ nhánh tốt nhất; kết quả trong [0, 1].</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đảo nối tiếp ↔ song song.</strong> "Chỉ cần một cái chạy" là <em>song song</em> (dùng 1 − ∏(1 − p<sub>i</sub>)), "phải chạy hết" là <em>nối tiếp</em> (dùng ∏ p<sub>i</sub>). Trong đề có hình mạch điện, hãy đọc đường đi của dòng điện: có <em>một đường</em> thông từ trái sang phải là chạy. Một đường đi qua mấy linh kiện liên tiếp ⇒ nối tiếp trong đường đó; nhiều đường thay thế nhau ⇒ song song giữa các đường.</p></div>

<h3>5. Liên hệ thực tế: máy chủ dự phòng (redundancy)</h3>
<p><strong>Dự phòng</strong> (redundancy) là thêm bản sao song song để một chỗ hỏng không làm sập cả hệ. Giả sử cuongthai.com chạy trên Docker: nginx → 2 container backend Node.js → PostgreSQL (mọi số dưới đây là <strong>số giả định</strong>). Request phải qua nginx <em>và</em> một trong hai backend <em>và</em> database: nginx — [backend 1 ∥ backend 2] — database, tức nối tiếp ba tầng, trong đó tầng giữa song song. Ví dụ 4 tính tiếp con số cụ thể.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">nginx (nối tiếp)</div><div class="lz-nsub">Cửa vào duy nhất. Chết thì mọi request chết dù phía sau có bao nhiêu bản sao — "điểm hỏng đơn" (single point of failure).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">backend 1 ∥ backend 2 (song song)</div><div class="lz-nsub">Chỉ cần một container sống. Xác suất cả hai cùng chết = (1 − p)² — nhỏ hơn nhiều so với 1 − p.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL (nối tiếp)</div><div class="lz-nsub">Một database chung — lại là điểm hỏng đơn. Dự phòng cho nó (replica, failover) phức tạp hơn nhiều.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dự phòng giả: các "bản sao" chung một điểm hỏng.</strong> Công thức 1 − (1 − p)<sup>n</sup> chỉ đúng khi các bản sao hỏng <em>độc lập</em>. Hai container trên <em>cùng một VPS</em> thì VPS sập là cả hai chết cùng lúc — chúng không độc lập; coi VPS là mắt xích nối tiếp với khối song song, và thêm container không bao giờ vượt được độ tin cậy của VPS (Ví dụ 4b cho thấy trần này). Sự cố thật vẫn kể bài học đó: các sự cố lớn của dịch vụ đám mây thường xuất phát từ một thành phần dùng chung (một cấu hình, một dịch vụ nền, một vùng) làm hỏng nhiều bản sao cùng lúc — ví dụ sự cố Amazon S3 ngày 28/02/2017 ở vùng US-East-1 (AWS đã công bố bản tường trình) và sự cố Facebook ngày 04/10/2021 (Meta công bố bản mô tả kỹ thuật). Cách tránh: đặt bản sao ở máy/rack/vùng khác nhau, tách nguồn phụ thuộc.</p></div>

<h3>6. Kiểm bằng mô phỏng Monte Carlo</h3>
<p><strong>Monte Carlo</strong> là tên gọi chung cho cách "cứ thử rất nhiều lần bằng số ngẫu nhiên rồi đếm tần suất". Với hệ có sơ đồ rắc rối, ta dựng máy tính: mỗi lần thử, gieo ngẫu nhiên từng linh kiện (chạy với xác suất p<sub>i</sub>), xét hệ có chạy không, lặp N lần; tần suất "hệ chạy" tiến về R khi N lớn (luật số lớn, bài 2.4). Đây là cách người làm thật kiểm lại công thức — và là công cụ khi không có công thức gọn (linh kiện phụ thuộc nhau). Chương trình tổng hợp ở mục 🐍 bên dưới làm đúng việc đó.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mô tả hệ bằng điều kiện</span><span class="lz-d">Viết "hệ chạy" bằng and (nối tiếp), or (song song).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gieo từng linh kiện</span><span class="lz-d">random.random() &lt; p cho kết quả "chạy" với xác suất p.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lặp N lần, đếm</span><span class="lz-d">Tần suất = số lần hệ chạy / N; so với công thức.</span></div>
</div>

<h3>7. Chọn công thức nào? Cây quyết định</h3>
<table>
<thead><tr><th>Đề hỏi…</th><th>Dùng</th><th>Lưu ý</th></tr></thead>
<tbody>
<tr><td>"Are A and B independent?"</td><td>So P(A ∩ B) với P(A)P(B)</td><td>So số chính xác</td></tr>
<tr><td>Cho độc lập, hỏi "cả hai xảy ra"</td><td>P(A)P(B)</td><td>Nhân, không cộng</td></tr>
<tr><td>Cho độc lập, hỏi "A hoặc B"</td><td>P(A) + P(B) − P(A)P(B) hay 1 − P(A&#39;)P(B&#39;)</td><td>Cộng thẳng chỉ khi xung khắc</td></tr>
<tr><td>"At least one" của nhiều biến cố độc lập</td><td>1 − ∏ (1 − p<sub>i</sub>)</td><td>Chính là công thức song song</td></tr>
<tr><td>Hệ cần mọi linh kiện chạy</td><td>∏ p<sub>i</sub></td><td>≤ min p<sub>i</sub></td></tr>
<tr><td>Hệ cần ít nhất một linh kiện chạy</td><td>1 − ∏ (1 − p<sub>i</sub>)</td><td>≥ max p<sub>i</sub></td></tr>
<tr><td>Có hình hỗn hợp</td><td>Thu gọn từ trong ra ngoài</td><td>Khối trong nối tiếp, khối ngoài song song (hay ngược lại)</td></tr>
<tr><td>Rút không hoàn lại</td><td>Không độc lập — quy tắc nhân bài 2.5</td><td>Mẫu số giảm</td></tr>
</tbody>
</table>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (dễ) — kiểm độc lập, tìm xác suất từ giả thiết độc lập, xung khắc.</strong></p>
<p><em>(a)</em> Tung hai xúc xắc cân đối. A = "xúc xắc 1 chẵn", B = "tổng bằng 7", C = "tổng bằng 8". A độc lập với B không? Với C không? <em>Nhận diện:</em> "independent?" ⇒ so P(A ∩ B) với P(A)P(B). <em>Bước:</em></p>
<ul>
  <li>P(A) = 18/36 = 1/2; P(B) = 6/36 = 1/6; P(C) = 5/36.</li>
  <li>A ∩ B = {(2,5), (4,3), (6,1)} ⇒ P(A ∩ B) = 3/36 = 1/12. Tích: 1/2 × 1/6 = 1/12 ⇒ <strong>bằng nhau, A và B độc lập</strong> (cũng thấy P(B | A) = (1/12)/(1/2) = 1/6 = P(B)).</li>
  <li>A ∩ C = {(2,6), (4,4), (6,2)} ⇒ P(A ∩ C) = 3/36 = 1/12 ≈ 0.0833. Tích: 1/2 × 5/36 = 5/72 ≈ 0.0694 ⇒ <strong>khác nhau, A và C phụ thuộc</strong>.</li>
</ul>
<p><em>(b)</em> Cho A, B độc lập, P(A ∩ B) = 0.12, P(A ∪ B) = 0.58 và P(A) &gt; P(B). Tìm P(A), P(B). <em>Nhận diện:</em> "independent" ⇒ ab = 0.12 với a = P(A), b = P(B); quy tắc cộng cho a + b − ab = 0.58.</p>
<ul>
  <li>a + b = 0.58 + 0.12 = 0.70; a · b = 0.12.</li>
  <li>a, b là hai nghiệm của t² − 0.70 t + 0.12 = 0: Δ = 0.70² − 4 × 0.12 = 0.49 − 0.48 = 0.01 ⇒ √Δ = 0.1.</li>
  <li>t = (0.70 ± 0.1)/2 ⇒ 0.40 hoặc 0.30. Vì P(A) &gt; P(B): <strong>P(A) = 0.4, P(B) = 0.3</strong>. Thử lại: 0.4 × 0.3 = 0.12 ✓.</li>
</ul>
<p><em>(c)</em> Tung một xúc xắc: D<sub>1</sub> = "ra 1", D<sub>6</sub> = "ra 6". Xung khắc nên P(D<sub>1</sub> ∩ D<sub>6</sub>) = 0 ≠ 1/36 = P(D<sub>1</sub>)P(D<sub>6</sub>) ⇒ <strong>không độc lập</strong>. Kết luận: xung khắc và độc lập không đi cùng nhau.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction as F

# --- Ví dụ 1a: hai xúc xắc, kiểm độc lập bằng 3 cách (3 ways) ---
S = list(product(range(1, 7), repeat=2))          # 36 kết cục / outcomes
def P(ev):
    return F(len([o for o in S if ev(o)]), len(S))
A = lambda o: o[0] % 2 == 0                        # xúc xắc 1 chẵn / die 1 even
B = lambda o: o[0] + o[1] == 7                     # tổng = 7 / sum = 7
C = lambda o: o[0] + o[1] == 8                     # tổng = 8 / sum = 8
AB = lambda o: A(o) and B(o)
AC = lambda o: A(o) and C(o)
print("P(A) =", P(A), " P(B) =", P(B), " P(C) =", P(C))
print("A và B: P(A giao B) =", P(AB), "| P(A)P(B) =", P(A) * P(B), "| P(B | A) =", P(AB) / P(A))
print("  =&gt; độc lập?", P(AB) == P(A) * P(B))
print("A và C: P(A giao C) =", P(AC), "| P(A)P(C) =", P(A) * P(C), "| P(C | A) =", P(AC) / P(A))
print("  =&gt; độc lập?", P(AC) == P(A) * P(C))

# --- Ví dụ 1b: biết độc lập, tìm P(A), P(B) ---
# P(A giao B) = 0.12, P(A hợp B) = 0.58, độc lập, P(A) &gt; P(B)
tich, hop = 0.12, 0.58
tong = hop + tich                                  # P(A) + P(B) = P(A hop B) + P(A giao B)
delta = tong ** 2 - 4 * tich                       # t^2 - tong*t + tich = 0
pa = (tong + delta ** 0.5) / 2
pb = (tong - delta ** 0.5) / 2
print("P(A) + P(B) =", round(tong, 4), " delta =", round(delta, 4))
print("P(A) =", round(pa, 4), " P(B) =", round(pb, 4), " tích =", round(pa * pb, 4))

# --- Ví dụ 1c: xung khắc thì KHÔNG độc lập ---
D1 = lambda o: o[0] == 1
D6 = lambda o: o[0] == 6
print("D1, D6 xung khắc: P(giao) =", P(lambda o: D1(o) and D6(o)), "| P(D1)P(D6) =", P(D1) * P(D6))</code></pre>
<div class="out">P(A) = 1/2  P(B) = 1/6  P(C) = 5/36
A và B: P(A giao B) = 1/12 | P(A)P(B) = 1/12 | P(B | A) = 1/6
  =&gt; độc lập? True
A và C: P(A giao C) = 1/12 | P(A)P(C) = 5/72 | P(C | A) = 1/6
  =&gt; độc lập? False
P(A) + P(B) = 0.7  delta = 0.01
P(A) = 0.4  P(B) = 0.3  tích = 0.12
D1, D6 xung khắc: P(giao) = 0 | P(D1)P(D6) = 1/36</div>

<p><strong>Ví dụ 2 (vừa) — nhiều biến cố độc lập; "ít nhất một"; đôi một ≠ cả bộ.</strong></p>
<p><em>(a)</em> Một trang gọi 3 API độc lập, mỗi API thành công với xác suất 0.9 (số giả định). Tính: cả 3 thành công; ít nhất một thất bại; ít nhất một thành công. <em>Nhận diện:</em> "independent", "at least one" ⇒ nhân rồi lấy bù.</p>
<ul>
  <li>P(cả 3 thành công) = 0.9 × 0.9 × 0.9 = <strong>0.729</strong>.</li>
  <li>P(ít nhất một thất bại) = 1 − P(cả 3 thành công) = 1 − 0.729 = <strong>0.271</strong>.</li>
  <li>P(ít nhất một thành công) = 1 − P(cả 3 thất bại) = 1 − 0.1³ = 1 − 0.001 = <strong>0.999</strong>.</li>
</ul>
<p><em>(b)</em> Kiểm "đôi một độc lập mà không độc lập cả bộ" bằng ba biến cố hai đồng xu của mục 3: liệt kê 4 kết cục HH, HT, TH, TT. E<sub>1</sub> = {HH, HT}, E<sub>2</sub> = {HH, TH}, E<sub>3</sub> = {HH, TT}. Mỗi cặp có giao đúng một kết cục ⇒ 1/4 = 1/2 × 1/2 ✓ (đôi một độc lập). Giao cả ba = {HH} ⇒ 1/4 ≠ 1/8 ⇒ <strong>không độc lập cả bộ</strong>. Kết luận: đừng dùng công thức tích ba biến cố khi chỉ biết từng cặp độc lập.</p>
<pre><code class="language-python">from itertools import product, combinations
from fractions import Fraction as F

# --- Ví dụ 2a: 3 yêu cầu độc lập, mỗi yêu cầu thành công 0.9 ---
p = 0.9
print("P(cả 3 thành công) =", round(p ** 3, 4))
print("P(ít nhất 1 thất bại) = 1 - 0.9^3 =", round(1 - p ** 3, 4))
print("P(cả 3 thất bại) =", round((1 - p) ** 3, 4))
print("P(ít nhất 1 thành công) = 1 - 0.1^3 =", round(1 - (1 - p) ** 3, 4))

# --- Ví dụ 2b: đôi một độc lập nhưng KHÔNG độc lập cả bộ ---
S = list(product("HT", repeat=2))                  # 4 kết cục / 4 outcomes
def P(ev):
    return F(len([o for o in S if ev(o)]), len(S))
E1 = lambda o: o[0] == "H"                         # đồng xu 1 ngửa / coin 1 heads
E2 = lambda o: o[1] == "H"                         # đồng xu 2 ngửa / coin 2 heads
E3 = lambda o: o[0] == o[1]                        # hai đồng xu giống nhau / same face
evs = {"E1": E1, "E2": E2, "E3": E3}
for (n1, f1), (n2, f2) in combinations(evs.items(), 2):
    g = P(lambda o: f1(o) and f2(o))
    print(n1, n2, ": P(giao) =", g, "| tích =", P(f1) * P(f2), "| độc lập đôi một?", g == P(f1) * P(f2))
g3 = P(lambda o: E1(o) and E2(o) and E3(o))
print("Cả ba: P(E1 giao E2 giao E3) =", g3, "| tích =", P(E1) * P(E2) * P(E3), "| độc lập cả bộ?", g3 == P(E1) * P(E2) * P(E3))</code></pre>
<div class="out">P(cả 3 thành công) = 0.729
P(ít nhất 1 thất bại) = 1 - 0.9^3 = 0.271
P(cả 3 thất bại) = 0.001
P(ít nhất 1 thành công) = 1 - 0.1^3 = 0.999
E1 E2 : P(giao) = 1/4 | tích = 1/4 | độc lập đôi một? True
E1 E3 : P(giao) = 1/4 | tích = 1/4 | độc lập đôi một? True
E2 E3 : P(giao) = 1/4 | tích = 1/4 | độc lập đôi một? True
Cả ba: P(E1 giao E2 giao E3) = 1/4 | tích = 1/8 | độc lập cả bộ? False</div>

<p><strong>Ví dụ 3 (ngang đề FE) — hệ hỗn hợp.</strong> Hệ gồm sáu linh kiện hoạt động độc lập. Dòng đi qua A, rồi qua khối X, rồi qua khối Y. Khối X có hai nhánh song song: nhánh 1 gồm B nối tiếp C, nhánh 2 chỉ có D. Khối Y gồm E song song F. Độ tin cậy: A = 0.98; B = 0.90; C = 0.95; D = 0.85; E = 0.90; F = 0.80. Tính xác suất cả hệ hoạt động.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng 1 (nối tiếp)</span><span class="lz-t">A = 0.98</span><span class="lz-d">Một linh kiện, bắt buộc phải chạy.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 2 (song song hai nhánh)</span><span class="lz-t">(B → C) ∥ D</span><span class="lz-d">Nhánh 1: B rồi C nối tiếp. Nhánh 2: D. Chỉ cần một nhánh thông.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 3 (song song)</span><span class="lz-t">E ∥ F</span><span class="lz-d">Hai linh kiện thay thế nhau.</span></div>
</div>
<p><em>Nhận diện:</em> "operate independently", hệ có hình ⇒ thu gọn từ trong ra ngoài. <em>Bước:</em></p>
<ul>
  <li>Nhánh 1 (B nối tiếp C): 0.90 × 0.95 = <strong>0.855</strong>.</li>
  <li>Khối X = nhánh 1 song song D: X = 1 − (1 − 0.855)(1 − 0.85) = 1 − 0.145 × 0.15 = 1 − 0.02175 = <strong>0.97825</strong>.</li>
  <li>Khối Y = E song song F: Y = 1 − (1 − 0.90)(1 − 0.80) = 1 − 0.1 × 0.2 = 1 − 0.02 = <strong>0.98</strong>.</li>
  <li>Ba tầng nối tiếp: R = 0.98 × 0.97825 × 0.98 = 0.958685 × 0.98 ≈ <strong>0.9395</strong>.</li>
</ul>
<p><em>Kết luận:</em> hệ chạy với xác suất ≈ 0.9395. Tự kiểm: R ≤ min của các tầng (0.98, 0.97825, 0.98) ✓ và trong [0, 1] ✓. Chương trình kiểm lại bằng cả bảng chân trị 2<sup>6</sup> = 64 trạng thái.</p>
<pre><code class="language-python">from itertools import product

# --- Ví dụ 3: hệ hỗn hợp A -&gt; [ (B nối tiếp C) song song D ] -&gt; [E song song F] ---
pA, pB, pC, pD, pE, pF = 0.98, 0.90, 0.95, 0.85, 0.90, 0.80
nhanh1 = pB * pC                                   # B và C nối tiếp / series
khoi_X = 1 - (1 - nhanh1) * (1 - pD)               # song song với D / parallel with D
khoi_Y = 1 - (1 - pE) * (1 - pF)                   # E song song F / parallel
he = pA * khoi_X * khoi_Y                          # ba tầng nối tiếp / 3 tiers in series
print("Nhánh B-C =", round(nhanh1, 4))
print("Khối X = 1 - (1 - 0.855)(1 - 0.85) =", round(khoi_X, 5))
print("Khối Y = 1 - (1 - 0.90)(1 - 0.80) =", round(khoi_Y, 4))
print("Cả hệ = pA * X * Y =", round(he, 4))

# kiểm bằng bảng chân trị: liệt kê 2^6 = 64 trạng thái / truth table
p = [pA, pB, pC, pD, pE, pF]
tong = 0.0
for s in product([0, 1], repeat=6):
    a, b, c, d, e, f = s
    chay = a and ((b and c) or d) and (e or f)     # hệ chạy được? / system works?
    if chay:
        xs = 1.0
        for si, pi in zip(s, p):
            xs *= pi if si else (1 - pi)
        tong += xs
print("Bảng chân trị (64 trạng thái) =", round(tong, 4))</code></pre>
<div class="out">Nhánh B-C = 0.855
Khối X = 1 - (1 - 0.855)(1 - 0.85) = 0.97825
Khối Y = 1 - (1 - 0.90)(1 - 0.80) = 0.98
Cả hệ = pA * X * Y = 0.9395
Bảng chân trị (64 trạng thái) = 0.9395</div>

<p><strong>Ví dụ 4 (ứng dụng) — cần bao nhiêu server, và trần của dự phòng cùng một máy.</strong></p>
<p><em>(a)</em> Mỗi server độc lập, chạy tốt với xác suất 0.95 (số giả định). Cần ít nhất bao nhiêu server song song để hệ chạy với xác suất ≥ 0.999? <em>Nhận diện:</em> "at least one" của n biến cố độc lập ⇒ 1 − (1 − p)<sup>n</sup> ≥ 0.999.</p>
<ul>
  <li>Biến đổi: (0.05)<sup>n</sup> ≤ 0.001 ⇒ n ≥ ln(0.001) / ln(0.05) ≈ 2.3059 (cả tử và mẫu đều âm nên chia ra số dương).</li>
  <li>n phải là số nguyên ⇒ <strong>n = 3</strong>. Thử: n = 2 ⇒ 1 − 0.0025 = 0.9975 (chưa đạt); n = 3 ⇒ 1 − 0.000125 = 0.999875 ✓.</li>
</ul>
<p><em>(b)</em> Nay các container chạy trên cùng một VPS (độ tin cậy 0.995) và có nginx (0.999) đứng trước: R = 0.999 × 0.995 × [1 − 0.05<sup>n</sup>]. n = 2 ⇒ ≈ 0.9915; n = 3 ⇒ ≈ 0.9939; n = 100 ⇒ ≈ 0.9940. <em>Kết luận:</em> thêm container chỉ đưa R về gần trần 0.999 × 0.995 = 0.994005; muốn vượt phải dự phòng cả VPS và nginx (ở máy/vùng khác).</p>
<pre><code class="language-python">import math

# --- Ví dụ 4a: cần bao nhiêu server song song để đạt ít nhất 0.999? ---
p = 0.95                                           # mỗi server chạy tốt 0.95 (số giả định)
muc_tieu = 0.999
for n in range(1, 5):
    print("n =", n, " P(ít nhất 1 chạy) =", round(1 - (1 - p) ** n, 6), " đạt 0.999?", 1 - (1 - p) ** n &gt;= muc_tieu)
n_can = math.ceil(math.log(1 - muc_tieu) / math.log(1 - p))
print("Công thức n &gt;= ln(0.001) / ln(0.05) =", round(math.log(1 - muc_tieu) / math.log(1 - p), 4), "=&gt; n =", n_can)

# --- Ví dụ 4b: cả bộ container nằm trên MỘT VPS: VPS nối tiếp với khối song song ---
vps = 0.995                                        # VPS chạy tốt (số giả định)
lb = 0.999                                         # nginx
for n in (1, 2, 3, 10, 100):
    khoi = 1 - (1 - p) ** n
    print("n =", n, "container: nginx*VPS*khối =", round(lb * vps * khoi, 6))
print("Trần (n rất lớn) = nginx * VPS =", round(lb * vps, 6))</code></pre>
<div class="out">n = 1  P(ít nhất 1 chạy) = 0.95  đạt 0.999? False
n = 2  P(ít nhất 1 chạy) = 0.9975  đạt 0.999? False
n = 3  P(ít nhất 1 chạy) = 0.999875  đạt 0.999? True
n = 4  P(ít nhất 1 chạy) = 0.999994  đạt 0.999? True
Công thức n &gt;= ln(0.001) / ln(0.05) = 2.3059 =&gt; n = 3
n = 1 container: nginx*VPS*khối = 0.944305
n = 2 container: nginx*VPS*khối = 0.99152
n = 3 container: nginx*VPS*khối = 0.993881
n = 10 container: nginx*VPS*khối = 0.994005
n = 100 container: nginx*VPS*khối = 0.994005
Trần (n rất lớn) = nginx * VPS = 0.994005</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình dưới đây làm ba việc: (1) mô phỏng Monte Carlo 200000 lần cho hệ nối tiếp, song song và hỗn hợp của Ví dụ 3 rồi so với công thức; (2) cho thấy luật số lớn — sai lệch giảm khi số lần thử tăng, vẽ bằng ký tự #; (3) kiểm độc lập bằng mô phỏng: A, B của Ví dụ 1 cho P(A ∩ B) ≈ P(A)P(B), còn A, C thì lệch rõ. Lưu thành <code>mo_phong.py</code>, chạy <code>python3 mo_phong.py</code> (Mac) hoặc <code>py mo_phong.py</code> (Windows). Dòng <code>random.seed(291)</code> cố định dãy ngẫu nhiên nên bạn thấy đúng output này.</p>
<pre><code class="language-python">import random

random.seed(291)                                   # cố định dãy ngẫu nhiên / fixed seed

def hybrid_works():
    # hệ ở ví dụ 3: A -&gt; [(B nối tiếp C) song song D] -&gt; [E song song F]
    a = random.random() &lt; 0.98
    b = random.random() &lt; 0.90
    c = random.random() &lt; 0.95
    d = random.random() &lt; 0.85
    e = random.random() &lt; 0.90
    f = random.random() &lt; 0.80
    return a and ((b and c) or d) and (e or f)

def series3():
    return (random.random() &lt; 0.95) and (random.random() &lt; 0.90) and (random.random() &lt; 0.98)

def parallel3():
    return (random.random() &lt; 0.70) or (random.random() &lt; 0.80) or (random.random() &lt; 0.90)

N = 200000
ly_thuyet = {
    "nối tiếp 0.95, 0.90, 0.98": 0.95 * 0.90 * 0.98,
    "song song 0.70, 0.80, 0.90": 1 - 0.30 * 0.20 * 0.10,
    "hỗn hợp (ví dụ 3)": 0.98 * (1 - (1 - 0.90 * 0.95) * (1 - 0.85)) * (1 - 0.10 * 0.20),
}
chay = {"nối tiếp 0.95, 0.90, 0.98": series3, "song song 0.70, 0.80, 0.90": parallel3, "hỗn hợp (ví dụ 3)": hybrid_works}
print("Mô phỏng", N, "lần mỗi hệ:")
for ten, fn in chay.items():
    tan_suat = sum(fn() for _ in range(N)) / N
    print(f"  {ten}: lý thuyết = {ly_thuyet[ten]:.4f} | mô phỏng = {tan_suat:.4f}")

print("Luật số lớn: sai lệch của hệ hỗn hợp theo số lần thử")
for n in (100, 2000, 20000, 200000):
    tan_suat = sum(hybrid_works() for _ in range(n)) / n
    sai = abs(tan_suat - ly_thuyet["hỗn hợp (ví dụ 3)"])
    print(f"  n = {n:&gt;6}: tần suất = {tan_suat:.4f} | lệch = {sai:.4f} " + "#" * int(sai * 1000))

# kiểm độc lập bằng mô phỏng: xúc xắc 1 chẵn (A), tổng = 7 (B), tổng = 8 (C)
dem = {"A": 0, "B": 0, "C": 0, "AB": 0, "AC": 0}
for _ in range(N):
    x, y = random.randint(1, 6), random.randint(1, 6)
    a, b, c = x % 2 == 0, x + y == 7, x + y == 8
    dem["A"] += a
    dem["B"] += b
    dem["C"] += c
    dem["AB"] += a and b
    dem["AC"] += a and c
pa, pb, pc = dem["A"] / N, dem["B"] / N, dem["C"] / N
print(f"A,B: P(AB) = {dem['AB'] / N:.4f} | P(A)P(B) = {pa * pb:.4f}  (gần nhau: độc lập)")
print(f"A,C: P(AC) = {dem['AC'] / N:.4f} | P(A)P(C) = {pa * pc:.4f}  (lệch rõ: phụ thuộc)")</code></pre>
<div class="out">Mô phỏng 200000 lần mỗi hệ:
  nối tiếp 0.95, 0.90, 0.98: lý thuyết = 0.8379 | mô phỏng = 0.8374
  song song 0.70, 0.80, 0.90: lý thuyết = 0.9940 | mô phỏng = 0.9938
  hỗn hợp (ví dụ 3): lý thuyết = 0.9395 | mô phỏng = 0.9403
Luật số lớn: sai lệch của hệ hỗn hợp theo số lần thử
  n =    100: tần suất = 0.9500 | lệch = 0.0105 ##########
  n =   2000: tần suất = 0.9400 | lệch = 0.0005 
  n =  20000: tần suất = 0.9394 | lệch = 0.0002 
  n = 200000: tần suất = 0.9395 | lệch = 0.0000 
A,B: P(AB) = 0.0846 | P(A)P(B) = 0.0837  (gần nhau: độc lập)
A,C: P(AC) = 0.0833 | P(A)P(C) = 0.0694  (lệch rõ: phụ thuộc)</div>
<p>Hệ hỗn hợp: lý thuyết 0.9395, mô phỏng 0.9403 — lệch dưới 0.001 là bình thường với 200000 lần thử (tần suất không bằng xác suất chính xác). Bảng luật số lớn cho thấy n = 100 lệch ≈ 0.0105 nhưng n = 200000 lệch ≈ 0.0000. Với cặp A, C mô phỏng cho 0.0833 và 0.0694 — hai số này khác hẳn nhau đúng như lý thuyết (1/12 và 5/72): <strong>phụ thuộc</strong>.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) cho P(A), P(B), P(A ∩ B) rồi hỏi "A và B có độc lập không" — so tích; (2) cho độc lập và hai trong ba số P(A), P(B), P(A ∩ B), P(A ∪ B), hỏi số còn lại (kể cả giải phương trình bậc hai ra P(A), P(B)); (3) khái niệm: xung khắc và độc lập; (4) "assume the trials are independent": nhân xác suất, "ít nhất một" bằng phần bù; (5) hệ nối tiếp/song song/hỗn hợp tính độ tin cậy. Phương án nhiễu thường là đáp số của lỗi nhầm cộng ↔ nhân hoặc nối tiếp ↔ song song.</p>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số kiểm bằng <code>06-de.py</code> bên dưới):</p>

<p><strong>Câu 1.</strong> Events A and B are independent, P(A) = 0.6 and P(B) = 0.5. Find P(A ∪ B). (Tìm P(A ∪ B).)<br>A. 0.3000 &nbsp; <strong>B. 0.8000</strong> &nbsp; C. 1.1000 &nbsp; D. 0.2000<br><strong>Đáp án: B.</strong> P(A ∪ B) = 0.6 + 0.5 − 0.6 × 0.5 = 0.8. <em>Nhiễu:</em> A = P(A ∩ B) (nhớ nhân mà quên bài toán hỏi hợp); C = 0.6 + 0.5 cộng thẳng (chỉ đúng khi xung khắc — và vượt quá 1 là dấu hiệu sai); D = P(A&#39; ∩ B&#39;) = 1 − 0.8.</p>

<p><strong>Câu 2.</strong> Events A and B are mutually exclusive with P(A) = 0.3 and P(B) = 0.4. Which statement is true? (Phát biểu nào đúng?)<br>A. A and B are independent because P(A ∪ B) = 0.7. &nbsp; B. A and B are independent because they cannot occur together. &nbsp; <strong>C. A and B are not independent because P(A ∩ B) = 0 ≠ 0.12.</strong> &nbsp; D. A and B are independent because P(A ∩ B) = 0.<br><strong>Đáp án: C.</strong> Xung khắc ⇒ P(A ∩ B) = 0, còn P(A)P(B) = 0.12 ≠ 0 ⇒ phụ thuộc. <em>Nhiễu:</em> A, B, D đều là cách lập luận "xung khắc nên độc lập" — bẫy số một của mục này; D nghe giống định nghĩa nhưng quên so với tích.</p>

<p><strong>Câu 3.</strong> A and B are independent, P(A) = 0.7 and P(B) = 0.4. Find P(A&#39; ∩ B&#39;). (Xác suất cả hai không xảy ra.)<br>A. 0.2800 &nbsp; B. 0.8200 &nbsp; C. 0.1200 &nbsp; <strong>D. 0.1800</strong><br><strong>Đáp án: D.</strong> Phần bù của độc lập cũng độc lập: (1 − 0.7)(1 − 0.4) = 0.3 × 0.6 = 0.18. <em>Nhiễu:</em> A = 0.7 × 0.4 = P(A ∩ B); B = P(A ∪ B) = 0.82; C = 0.3 × 0.4 = P(A&#39;)P(B) (bù một thừa số).</p>

<p><strong>Câu 4.</strong> A system has three components in series with reliabilities 0.95, 0.90 and 0.98, working independently. What is the probability the system works?<br>A. 0.9433 &nbsp; B. 0.9999 &nbsp; <strong>C. 0.8379</strong> &nbsp; D. 0.9000<br><strong>Đáp án: C.</strong> Nối tiếp: 0.95 × 0.90 × 0.98 = 0.8379. <em>Nhiễu:</em> A = trung bình ba số; B = công thức song song 1 − 0.05 × 0.10 × 0.02 (đảo nối tiếp ↔ song song); D = lấy mắt yếu nhất — hấp dẫn vì đúng là cận trên, nhưng không phải giá trị.</p>

<p><strong>Câu 5.</strong> A system has two parallel branches. Branch 1 consists of two components in series with reliabilities 0.9 and 0.8; branch 2 is a single component with reliability 0.7. All components operate independently. Find the reliability of the system.<br>A. 0.5040 &nbsp; B. 0.9940 &nbsp; C. 0.6860 &nbsp; <strong>D. 0.9160</strong><br><strong>Đáp án: D.</strong> Nhánh 1 = 0.9 × 0.8 = 0.72; R = 1 − (1 − 0.72)(1 − 0.7) = 1 − 0.28 × 0.3 = 0.916. <em>Nhiễu:</em> A = 0.9 × 0.8 × 0.7 coi tất cả nối tiếp; B = coi cả ba song song; C = (0.9 ∥ 0.8) rồi nối tiếp 0.7 — đọc sai cấu trúc nhánh.</p>

<p><strong>Câu 6.</strong> Five requests are made independently, and each fails with probability 0.1. What is the probability that at least one request fails?<br><strong>A. 0.4095</strong> &nbsp; B. 0.5000 &nbsp; C. 0.5905 &nbsp; D. 0.1000<br><strong>Đáp án: A.</strong> 1 − 0.9<sup>5</sup> = 1 − 0.59049 ≈ 0.4095. <em>Nhiễu:</em> B = 5 × 0.1 cộng thẳng (bỏ phần giao — chỉ đúng gần đúng khi xác suất rất nhỏ); C = 0.9<sup>5</sup> = P(không lỗi nào); D = P(một request lỗi).</p>
<pre><code class="language-python">from itertools import product

# Câu 1: độc lập, P(A) = 0.6, P(B) = 0.5, P(A hợp B)?
a, b = 0.6, 0.5
print("Câu 1: P(A hợp B) =", round(a + b - a * b, 4), "| chỉ giao =", round(a * b, 4), "| cộng thẳng =", round(a + b, 4), "| bù =", round(1 - (a + b - a * b), 4))

# Câu 2: xung khắc P(A) = 0.3, P(B) = 0.4
print("Câu 2: P(A giao B) =", 0, "| P(A)P(B) =", round(0.3 * 0.4, 4), "| độc lập?", 0 == round(0.3 * 0.4, 4))

# Câu 3: độc lập P(A) = 0.7, P(B) = 0.4, P(A' giao B')
print("Câu 3: P(A' giao B') =", round((1 - 0.7) * (1 - 0.4), 4), "| P(A giao B) =", round(0.7 * 0.4, 4), "| P(A hợp B) =", round(0.7 + 0.4 - 0.28, 4), "| P(A')P(B) =", round(0.3 * 0.4, 4))

# Câu 4: nối tiếp 0.95, 0.90, 0.98
print("Câu 4: nối tiếp =", round(0.95 * 0.90 * 0.98, 4), "| song song =", round(1 - 0.05 * 0.10 * 0.02, 4), "| trung bình =", round((0.95 + 0.90 + 0.98) / 3, 4), "| min =", 0.90)

# Câu 5: nhánh 1 nối tiếp (0.9, 0.8) song song nhánh 2 (0.7)
nhanh1 = 0.9 * 0.8
print("Câu 5: hệ =", round(1 - (1 - nhanh1) * (1 - 0.7), 4), "| tất cả nối tiếp =", round(0.9 * 0.8 * 0.7, 4), "| tất cả song song =", round(1 - 0.1 * 0.2 * 0.3, 4), "| (0.9 song song 0.8) nối tiếp 0.7 =", round((1 - 0.1 * 0.2) * 0.7, 4))

# Câu 6: 5 yêu cầu độc lập, mỗi yêu cầu lỗi 0.1; P(ít nhất 1 lỗi)
print("Câu 6: ít nhất 1 lỗi =", round(1 - 0.9 ** 5, 4), "| 5*0.1 =", round(5 * 0.1, 4), "| không lỗi nào =", round(0.9 ** 5, 4), "| 0.1 =", 0.1)

# kiểm chứng câu 1 bằng liệt kê 4 trạng thái độc lập (A, B)
tong = 0
for sa, sb in product([0, 1], repeat=2):
    xs = (a if sa else 1 - a) * (b if sb else 1 - b)
    if sa or sb:
        tong += xs
print("Kiểm câu 1 bằng liệt kê:", round(tong, 4))</code></pre>
<div class="out">Câu 1: P(A hợp B) = 0.8 | chỉ giao = 0.3 | cộng thẳng = 1.1 | bù = 0.2
Câu 2: P(A giao B) = 0 | P(A)P(B) = 0.12 | độc lập? False
Câu 3: P(A' giao B') = 0.18 | P(A giao B) = 0.28 | P(A hợp B) = 0.82 | P(A')P(B) = 0.12
Câu 4: nối tiếp = 0.8379 | song song = 0.9999 | trung bình = 0.9433 | min = 0.9
Câu 5: hệ = 0.916 | tất cả nối tiếp = 0.504 | tất cả song song = 0.994 | (0.9 song song 0.8) nối tiếp 0.7 = 0.686
Câu 6: ít nhất 1 lỗi = 0.4095 | 5*0.1 = 0.5 | không lỗi nào = 0.5905 | 0.1 = 0.1
Kiểm câu 1 bằng liệt kê: 0.8</div>
<p><strong>(c) Mẹo làm nhanh + cách tự kiểm.</strong> (1) Thấy "independent" ⇒ viết ngay P(A ∩ B) = P(A)P(B) ra nháp. (2) "At least one" ⇒ 1 − (1 − p)<sup>n</sup>. (3) Hệ hình: gạch chéo từng khối, nối tiếp thì nhân, song song thì bù–nhân–bù. (4) Tự kiểm: mọi xác suất trong [0, 1]; nối tiếp ≤ min; song song ≥ max; P(A ∪ B) ≥ max(P(A), P(B)). (5) Nếu đáp số &gt; 1 (như 1.1) loại ngay.</p>
<p><strong>(d) Bẫy hay sai:</strong> nhầm xung khắc với độc lập; cộng thay vì nhân (hoặc ngược lại); đảo nối tiếp ↔ song song; dùng tích ba biến cố khi chỉ đôi một độc lập; áp công thức độc lập cho rút không hoàn lại.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở FPT Software hay bất kỳ nơi nào chạy dịch vụ thật, hợp đồng độ sẵn sàng (SLA — service level agreement, cam kết mức dịch vụ) thường ghi dưới dạng "99.9% uptime". Người kỹ sư <strong>vẽ sơ đồ phụ thuộc</strong> (nginx → app → DB → dịch vụ thanh toán bên thứ ba), gán độ sẵn sàng cho từng khối rồi nhân/ghép đúng như bài này để ước lượng trần của cả hệ — đó là lý do một dịch vụ phụ thuộc vào 5 dịch vụ khác "chỉ" 99.9% mỗi cái không thể cam kết 99.99% (0.999<sup>5</sup> ≈ 0.995). Công cụ: Excel/Google Sheet (ô nhân), Python (mô phỏng như trên), hoặc so sánh với số liệu giám sát thật (Prometheus/Grafana hay log). Nhớ rằng giả thiết độc lập thường bị phá bởi nguyên nhân chung (cùng VPS, cùng vùng, cùng bản phát hành lỗi) — người có kinh nghiệm luôn hỏi "các bản sao này có chung gì không?".</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Chạy hai server dự phòng thì độ tin cậy là bao nhiêu nếu mỗi cái 99%?"</strong> — Nếu hỏng độc lập: 1 − 0.01<sup>2</sup> = 0.9999. Nhưng nói thêm: chỉ đúng khi chúng không chung điểm hỏng (cùng host, cùng database, cùng bản triển khai); phía trước còn load balancer nối tiếp.</li>
  <li><strong>"Hai biến cố độc lập và xung khắc khác nhau thế nào?"</strong> — Xung khắc: không cùng xảy ra (giao rỗng), biết cái này thì chắc chắn cái kia không xảy ra nên rất phụ thuộc. Độc lập: P(A ∩ B) = P(A)P(B), biết cái này không đổi xác suất cái kia. Hai biến cố có xác suất dương mà xung khắc thì không bao giờ độc lập.</li>
  <li><strong>"Hệ thống 10 microservice gọi tuần tự, mỗi cái 99.9% — tổng thể?"</strong> — Nối tiếp: 0.999<sup>10</sup> ≈ 0.990; nêu cách cải thiện (song song hoá, thêm bản sao, cache/degrade để một dịch vụ lỗi không kéo cả chuỗi).</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
  <li><strong>Hệ k trong n</strong> (k-out-of-n): hệ chạy khi ít nhất k trong n linh kiện chạy; độ tin cậy = Σ (j từ k đến n) C(n, j) p<sup>j</sup> (1 − p)<sup>n−j</sup> (Σ đọc là xích-ma: cộng hết các số hạng, j chạy từ k đến n) — công thức nhị thức, bạn sẽ học ở Chương 3. Nối tiếp là n trong n, song song là 1 trong n; "bầu đa số" 2 trong 3 với p = 0.9 cho 0.972 (chương trình dưới in lại).</li>
  <li><strong>Hỏng do nguyên nhân chung</strong> (common-cause failure) và <strong>độc lập có điều kiện</strong> (conditional independence): hai bản sao phụ thuộc nhau, nhưng độc lập khi biết "VPS còn sống" — nền tảng của nhiều mô hình độ tin cậy và của mạng Bayes.</li>
  <li><strong>Mắt xích yếu nhất:</strong> ở hệ nối tiếp, nâng mắt xích yếu nhất đem lại lợi nhiều nhất (ví dụ dưới).</li>
</ul>
<pre><code class="language-python">from math import comb

# --- k trong n (k-out-of-n): hệ chạy khi ít nhất k phần tử chạy ---
def k_of_n(k, n, p):
    return sum(comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))

p = 0.9
print("1 trong 3 (= song song):", round(k_of_n(1, 3, p), 4), "| công thức 1 - 0.1^3 =", round(1 - 0.1 ** 3, 4))
print("2 trong 3 (bầu đa số):", round(k_of_n(2, 3, p), 4), "| 3p^2(1-p) + p^3 =", round(3 * p ** 2 * (1 - p) + p ** 3, 4))
print("3 trong 3 (= nối tiếp):", round(k_of_n(3, 3, p), 4), "| p^3 =", round(p ** 3, 4))

# --- khi nối tiếp, cải thiện mắt xích yếu nhất lợi nhất ---
ps = [0.99, 0.99, 0.80]
goc = 1.0
for x in ps:
    goc *= x
print("Hệ nối tiếp gốc =", round(goc, 4))
for i in range(3):
    q = list(ps)
    q[i] = 0.95 if i == 2 else 0.995                # nâng một mắt xích
    kq = 1.0
    for x in q:
        kq *= x
    print("  nâng mắt xích", i + 1, "lên", q[i], "=&gt; hệ =", round(kq, 4))</code></pre>
<div class="out">1 trong 3 (= song song): 0.999 | công thức 1 - 0.1^3 = 0.999
2 trong 3 (bầu đa số): 0.972 | 3p^2(1-p) + p^3 = 0.972
3 trong 3 (= nối tiếp): 0.729 | p^3 = 0.729
Hệ nối tiếp gốc = 0.7841
  nâng mắt xích 1 lên 0.995 =&gt; hệ = 0.788
  nâng mắt xích 2 lên 0.995 =&gt; hệ = 0.788
  nâng mắt xích 3 lên 0.95 =&gt; hệ = 0.9311</div>
<p>Hệ nối tiếp 0.99, 0.99, 0.80 có R ≈ 0.7841; nâng mắt xích 0.80 lên 0.95 đưa R lên ≈ 0.9311, còn nâng một mắt 0.99 lên 0.995 chỉ được ≈ 0.788.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Đồ án SWP391 của nhóm bạn: nginx (0.999) → hai container backend độc lập (mỗi cái 0.97) → PostgreSQL (0.995) — số giả định. Tính tay trên giấy: độ tin cậy của khối backend (hai song song).</li>
  <li>Tính độ tin cậy cả hệ; rồi tính khi thêm container thứ ba.</li>
  <li>Trần của hệ khi số container rất lớn là bao nhiêu và vì sao?</li>
  <li>Chạy chương trình dưới đây, đối chiếu với bài làm tay, và giải thích vì sao số mô phỏng lệch nhẹ.</li>
</ol>
<p><strong>Đạt khi:</strong> output in ra 0.9991; 0.9931; 0.994; 0.994; mô phỏng ≈ 0.9928 và bạn giải thích được vì sao thêm container thứ ba gần như không cải thiện (nginx và database là mắt xích nối tiếp không có dự phòng).</p></div>
<pre><code class="language-python">import random

# Đồ án SWP391: nginx -&gt; 2 backend (song song) -&gt; PostgreSQL   (số giả định)
nginx, be, db = 0.999, 0.97, 0.995
khoi_be = 1 - (1 - be) ** 2
print("Bước 1: khối backend (2 song song) =", round(khoi_be, 4))
print("Bước 2: cả hệ =", round(nginx * khoi_be * db, 4))
khoi_be3 = 1 - (1 - be) ** 3
print("Bước 3: thêm backend thứ 3 =&gt; cả hệ =", round(nginx * khoi_be3 * db, 4))
print("Bước 4: trần khi backend rất nhiều =", round(nginx * db, 4))

random.seed(291)
N = 200000
ok = 0
for _ in range(N):
    h = (random.random() &lt; nginx) and (random.random() &lt; be or random.random() &lt; be) and (random.random() &lt; db)
    ok += h
print("Bước 5: mô phỏng 2 backend =", round(ok / N, 4))</code></pre>
<div class="out">Bước 1: khối backend (2 song song) = 0.9991
Bước 2: cả hệ = 0.9931
Bước 3: thêm backend thứ 3 =&gt; cả hệ = 0.994
Bước 4: trần khi backend rất nhiều = 0.994
Bước 5: mô phỏng 2 backend = 0.9928</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Independent events (biến cố độc lập)</span><span class="v">P(A ∩ B) = P(A)P(B), tương đương P(A | B) = P(A): biết B không đổi xác suất A.</span></div>
  <div class="kv"><span class="k">Mutually exclusive (xung khắc)</span><span class="v">A ∩ B = ∅; nếu xác suất dương thì chắc chắn phụ thuộc.</span></div>
  <div class="kv"><span class="k">Mutually independent (độc lập cả bộ)</span><span class="v">mọi tập con nhân được; mạnh hơn độc lập đôi một.</span></div>
  <div class="kv"><span class="k">Reliability (độ tin cậy)</span><span class="v">xác suất linh kiện/hệ hoạt động trong khoảng thời gian xét.</span></div>
  <div class="kv"><span class="k">Series system (hệ nối tiếp)</span><span class="v">mọi linh kiện phải chạy: R = ∏ p<sub>i</sub>.</span></div>
  <div class="kv"><span class="k">Parallel system (hệ song song)</span><span class="v">chỉ cần một linh kiện chạy: R = 1 − ∏ (1 − p<sub>i</sub>).</span></div>
  <div class="kv"><span class="k">Redundancy (dự phòng)</span><span class="v">thêm bản sao song song để chịu lỗi; chỉ hiệu quả khi hỏng độc lập.</span></div>
  <div class="kv"><span class="k">Monte Carlo simulation (mô phỏng Monte Carlo)</span><span class="v">thử ngẫu nhiên rất nhiều lần rồi đếm tần suất để ước lượng xác suất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>A, B độc lập ⇔ P(A | B) = P(A) ⇔ P(B | A) = P(B) ⇔ P(A ∩ B) = P(A)P(B); thi thường dùng vế tích.</li>
  <li>Độc lập ≠ xung khắc: xung khắc có xác suất dương thì luôn phụ thuộc; xung khắc cộng, độc lập nhân.</li>
  <li>Phần bù của biến cố độc lập cũng độc lập: P(A&#39; ∩ B&#39;) = (1 − P(A))(1 − P(B)); "ít nhất một" = 1 − ∏ (1 − P(E<sub>i</sub>)).</li>
  <li>Độc lập cả bộ cần mọi tập con nhân được; từng cặp độc lập chưa đủ.</li>
  <li>Nối tiếp: R = ∏ p<sub>i</sub> (≤ min); song song: R = 1 − ∏ (1 − p<sub>i</sub>) (≥ max); hỗn hợp thu gọn từ trong ra ngoài.</li>
  <li>Dự phòng chỉ hiệu quả khi các bản sao hỏng độc lập; mắt xích dùng chung đặt trần cho hệ — kiểm bằng Monte Carlo.</li>
</ul>

<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Toán cho ML — bài 8.2: Biến cố, xác suất có điều kiện và độc lập</span><span class="lc-sub">Phần nền này có ở khoá Toán cho ML; đọc để thấy độc lập dùng trong học máy (ví dụ giả định của Naive Bayes).</span></span>
</a>
<a class="link-card" href="/courses/distributed-systems" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Khoá Distributed Systems</span><span class="lc-sub">Muốn học sâu về dự phòng, sao chép và chịu lỗi của hệ phân tán thật sau khi nắm xác suất nền.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — luyện đề PT/FE</span><span class="lc-sub">Làm các đề thật có câu độc lập và độ tin cậy để quen dạng câu.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Independence_(probability_theory)" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Independence (probability theory)</span><span class="lc-sub">Định nghĩa độc lập, độc lập cả bộ và đôi một, ví dụ phản chứng (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Monte_Carlo_method" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Monte Carlo method</span><span class="lc-sub">Tổng quan phương pháp mô phỏng ngẫu nhiên dùng trong bài (tiếng Anh).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Bayes' theorem in depth: base rates, diagnostic tests and spam filters|||2.7 — Định lý Bayes đi sâu: tỉ lệ nền, xét nghiệm và lọc thư rác",
      slug: "mas291-d2-7-bayes-di-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Suy ra định lý Bayes, vì sao xét nghiệm dương tính chưa chắc bị bệnh, bảng 1000 người, nhiều giả thuyết, lọc thư rác và dạng đề \"biết lỗi, máy nào làm\".",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.7 · Montgomery Section 2.7 (Bayes' Theorem) — FLM Chapter 2 (sessions 3–8)</span>
<h2>Bayes' theorem "flips" a condition: from what you observed it infers the probability of the cause — and the base rate decides most of the answer</h2>
<p class="lead">Lesson 2.5 taught you to compute P(outcome | cause): "machine B produces a defective item with probability 5%". Real life and exams usually ask the opposite direction: "<strong>given</strong> this item is defective, what is the probability that machine B made it?", "<strong>given</strong> the test is positive, what is the probability I really have the disease?", "<strong>given</strong> the email contains the word free, what is the probability it is spam?". After this lesson you can compute all three by hand, with a 1000-person table, and check them in Python — and you will understand why a test that is "95% accurate" can still produce mostly false alarms.</p>

<div class="callout ok"><strong>This part corresponds to:</strong> Montgomery &amp; Runger Section <strong>2.7</strong> (Bayes' Theorem) in the FLM numbering, <strong>FLM Chapter 2 (sessions 3–8)</strong>, CLO2. Some printings of the textbook number sections one place differently, so recognise the section by its <em>name</em>. Notation follows Montgomery: <strong>P(A | B)</strong>, complement <strong>A&#39;</strong>, intersection <strong>A ∩ B</strong>. This lesson reuses two tools from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">lesson 2.5</a> (multiplication rule + total probability) and the idea of independence from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">lesson 2.6</a>. A short formula summary exists in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bayes">lesson 2.2 (video)</a>; this lesson goes deeper: deriving the formula, intuition, natural-frequency tables, many hypotheses, spam filters.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">P(A | B)</span><span class="v">read "P of A <strong>given B</strong>" — the probability that A happens in the situation where B has already happened. The vertical bar "|" reads "given that".</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">"A intersect B" — both A and B happen (keywords: <em>and</em>, <em>both</em>).</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">"A prime" — the complement; A does <strong>not</strong> happen. P(A&#39;) = 1 − P(A).</span></div>
  <div class="kv"><span class="k">B<sub>1</sub>, B<sub>2</sub>, …, B<sub>k</sub></span><span class="v">k "hypotheses" (causes) that exclude each other and together cover every possibility — for example machine 1, machine 2, machine 3. The small subscript (<sub>i</sub>) is the index. Together they form a <strong>partition</strong>.</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">read "sigma", meaning <strong>add them all up</strong>. Σ P(E | B<sub>i</sub>)·P(B<sub>i</sub>) = add k terms, i running from 1 to k.</span></div>
  <div class="kv"><span class="k">E</span><span class="v">the "evidence" — what we observe: item defective, test positive, email contains free.</span></div>
  <div class="kv"><span class="k">Prior</span><span class="v">P(B<sub>i</sub>) — belief <em>before</em> seeing the evidence (for example a machine's share of output).</span></div>
  <div class="kv"><span class="k">Posterior</span><span class="v">P(B<sub>i</sub> | E) — belief <em>after</em> seeing the evidence. This is what we want to compute.</span></div>
</div>

<h3>1. Deriving Bayes from two things you already know</h3>
<p>You do not need to memorise Bayes' theorem as an isolated formula. It falls out of the <strong>multiplication rule</strong> (lesson 2.5). The intersection "A and B both happen" can be written in two orders, giving the same number:</p>
<div class="formula"><span class="lbl">Multiplication rule, written both ways</span>P(A ∩ B) = P(B | A) · P(A) = P(A | B) · P(B)</div>
<p>Divide both sides by P(B) (with P(B) &gt; 0) and you get <strong>Bayes' theorem</strong>:</p>
<div class="formula"><span class="lbl">Bayes' theorem (two events)</span>P(A | B) = P(B | A) · P(A) / P(B)</div>
<p>The denominator P(B) comes from <strong>total probability</strong> (lesson 2.5): if B<sub>1</sub>, …, B<sub>k</sub> form a partition, then</p>
<div class="formula"><span class="lbl">General Bayes (k hypotheses) — Montgomery form</span>P(B<sub>i</sub> | E) = P(E | B<sub>i</sub>) · P(B<sub>i</sub>) / [ P(E | B<sub>1</sub>)·P(B<sub>1</sub>) + P(E | B<sub>2</sub>)·P(B<sub>2</sub>) + … + P(E | B<sub>k</sub>)·P(B<sub>k</sub>) ]</div>
<ul>
  <li><strong>P(B<sub>i</sub> | E)</strong>: the posterior — the probability hypothesis i is true, given evidence E.</li>
  <li><strong>P(E | B<sub>i</sub>)</strong>: the <em>likelihood</em> — if hypothesis i is true, how likely the evidence E is (for example machine i's defect rate).</li>
  <li><strong>P(B<sub>i</sub>)</strong>: the prior of hypothesis i.</li>
  <li><strong>Denominator</strong> = P(E): the total probability of the evidence — the contributions of all hypotheses added together.</li>
  <li><strong>Conditions:</strong> the B<sub>i</sub> are mutually exclusive, together cover all possibilities, and P(E) &gt; 0. If hypotheses overlap or miss a possibility, the denominator is wrong.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List the hypotheses</span><span class="lz-d">The causes B<sub>i</sub> (machine, supplier, disease/no disease, spam/ham) and their priors P(B<sub>i</sub>) — they must add up to 1.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Product of each branch</span><span class="lz-d">P(E | B<sub>i</sub>) · P(B<sub>i</sub>) = P(E ∩ B<sub>i</sub>) (multiplication rule) — walk down the probability tree.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add the products</span><span class="lz-d">P(E) = sum of the step-2 products (total probability) — the denominator.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Divide</span><span class="lz-d">Posterior = product of the hypothesis you are asked about / P(E). Check: all posteriors add up to 1.</span></div>
</div>

<p><strong>Intuition — "the share among the cases where the evidence was seen".</strong> Picture 1000 items. Asking "given it is defective, what share came from machine B?" means: <em>throw away all the good items</em>, look only at the pile of defective ones, and ask what fraction of that pile came from machine B. The numerator is the number of defects from machine B; the denominator is the total number of defects from all machines. Bayes' formula is just that division "B's part / the whole pile", written with probabilities. So <strong>the denominator is always the SUM of all branches that lead to the evidence</strong>, never a single branch.</p>
<p><strong>Everyday picture.</strong> You hear the fire alarm in the dormitory. Whether "there is a real fire" depends on two things: how sensitive the alarm is (P(alarm | fire) high) <em>and</em> how rare real fires are compared with the number of times someone cooks noodles and makes smoke (the base rate). Real fires are rare ⇒ most alarms are false, even though the alarm is very sensitive.</p>

<h3>2. Prior → posterior: evidence updates a belief, it does not replace it</h3>
<p>Bayes describes a very natural operation: <strong>starting belief × how well the evidence fits, then re-normalise so the total is 1</strong>. A lab example: before deploying you believe the build is faulty with probability 10% (the prior, from history). Then CI turns red — the evidence. CI is usually red when the build is faulty (high likelihood) but sometimes also red because of a flaky test. The new belief (posterior) lies <em>between</em> the extremes: not 100% faulty, and no longer 10%.</p>
<table>
  <thead><tr><th>Name</th><th>Symbol</th><th>Meaning</th><th>Example (machines A/B)</th></tr></thead>
  <tbody>
    <tr><td>Prior</td><td>P(B)</td><td>Belief before seeing the evidence</td><td>Machine B makes 40% of output</td></tr>
    <tr><td>Likelihood</td><td>P(E | B)</td><td>How easily that hypothesis produces the evidence</td><td>Machine B defect rate 5%</td></tr>
    <tr><td>Evidence</td><td>P(E)</td><td>How often the evidence occurs overall</td><td>Whole plant 3.2% defective</td></tr>
    <tr><td>Posterior</td><td>P(B | E)</td><td>Belief after seeing the evidence</td><td>Given defective, 62.5% from machine B</td></tr>
  </tbody>
</table>
<p><strong>What if…?</strong> No matter how strong the evidence, it cannot erase a prior of exactly zero: if the prior is 0, the posterior is 0 forever (anything times 0 is 0). Conversely, the higher the prior, the higher the posterior for the same evidence — you will see this clearly in the base-rate sweep below.</p>

<h3>3. The diagnostic test: three numbers, and why "positive" does not mean "sick"</h3>
<p>The diagnostic test is the classic Bayes example, and the hardest thinking test of the chapter. The three numbers an exam usually gives:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Prevalence</span><span class="v">P(D) — the proportion of people with the disease in the group under study. D = diseased. This is the <strong>base rate</strong>, i.e. the prior.</span></div>
  <div class="kv"><span class="k">Sensitivity</span><span class="v">P(+ | D) — among people <strong>who have the disease</strong>, the share that test positive (+). Also called the true-positive rate.</span></div>
  <div class="kv"><span class="k">Specificity</span><span class="v">P(− | D&#39;) — among people <strong>without the disease</strong>, the share that test negative (−). So the <strong>false</strong>-positive rate P(+ | D&#39;) = 1 − specificity.</span></div>
</div>
<p>What people actually want is the <strong>positive predictive value</strong> (PPV) = P(D | +): "I tested positive, so what is the probability I am really sick?". That is a posterior — the opposite direction from sensitivity.</p>
<div class="formula"><span class="lbl">Positive predictive value (Bayes for a test)</span>P(D | +) = P(+ | D)·P(D) / [ P(+ | D)·P(D) + P(+ | D&#39;)·P(D&#39;) ]<br>= (sensitivity × prevalence) / (sensitivity × prevalence + (1 − specificity) × (1 − prevalence))</div>
<ul>
  <li>Numerator: probability of being sick and positive — a <strong>true</strong> positive.</li>
  <li>Denominator: true positives + <strong>false</strong> positives (healthy people who still test positive).</li>
  <li>Conditions: D and D&#39; form a partition (each person either has the disease or not); all rates refer to the same group of people.</li>
</ul>
<p>The probability tree for this lesson's numeric example (prevalence 2%, sensitivity 95%, specificity 90% — textbook-style numbers, chosen by us):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sick (0.02) → Positive (0.95)</div><div class="lz-nsub">0.02 × 0.95 = 0.0190 — TRUE positive</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sick (0.02) → Negative (0.05)</div><div class="lz-nsub">0.02 × 0.05 = 0.0010 — FALSE negative (missed)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Healthy (0.98) → Positive (0.10)</div><div class="lz-nsub">0.98 × 0.10 = 0.0980 — FALSE positive (false alarm)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Healthy (0.98) → Negative (0.90)</div><div class="lz-nsub">0.98 × 0.90 = 0.8820 — TRUE negative</div></div></div>
</div>
<p>Positive results come from branches 1 and 3: 0.0190 + 0.0980 = 0.1170. Only branch 1 is truly sick: 0.0190 / 0.1170 ≈ <strong>0.1624</strong>. So <strong>only about 16% of positive people are really sick</strong>, even though the test has 95% sensitivity. Branch 3 (0.0980) is more than 5 times branch 1 (0.0190) because healthy people <em>outnumber sick people 49 to 1</em>: 10% of a huge crowd beats 95% of a small group.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing P(D | +) with P(+ | D) (the base-rate fallacy).</strong> "Sensitivity 95%" means P(+ | D) = 0.95: of 100 people <em>who are already sick</em>, 95 test positive. It does <strong>not</strong> mean P(D | +) = 0.95. The two quantities involve the same two events but the condition sits on opposite sides. How to avoid it: always ask "<em>in which group</em> am I computing this percentage?" — among sick people (sensitivity) or among positive people (PPV)?</p></div>

<h3>4. Natural-frequency table (1000 people): mental arithmetic without a formula</h3>
<p>Research on how people reason (made famous by Gerd Gigerenzer and colleagues) shows people make far fewer Bayes mistakes when a problem gives <strong>counts of people</strong> instead of probabilities. You can turn every Bayes problem into a counting problem yourself:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose a total N</span><span class="lz-d">N = 1000, or 10000 if there are awkward decimals (prevalence 0.5%). Choose N so every product is a whole number.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Split by the base rate</span><span class="lz-d">N × prevalence = number sick; the rest are healthy.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply sensitivity / specificity</span><span class="lz-d">Among the sick: how many test positive. Among the healthy: how many false positives.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Look only at the "positive" column</span><span class="lz-d">Answer = true positives / (true positives + false positives).</span></div>
</div>
<table>
  <thead><tr><th>1000 people</th><th>Positive (+)</th><th>Negative (−)</th><th>Row total</th></tr></thead>
  <tbody>
    <tr><td>Sick (D)</td><td>19</td><td>1</td><td>20</td></tr>
    <tr><td>Healthy (D&#39;)</td><td>98</td><td>882</td><td>980</td></tr>
    <tr><td><strong>Column total</strong></td><td><strong>117</strong></td><td><strong>883</strong></td><td>1000</td></tr>
  </tbody>
</table>
<p>Reading the table: <strong>read along a ROW</strong> for sensitivity (19/20 = 0.95) and specificity (882/980 = 0.90) — the numbers a test manufacturer publishes. <strong>Read down a COLUMN</strong> for what the patient needs: 117 people are positive, of whom 19 are truly sick, 19/117 ≈ 0.1624. The negative column: 883 people, only 1 sick — P(D | −) = 1/883 ≈ 0.0011, so <em>a negative result is far more reassuring than a positive result is alarming</em>.</p>
<p>This is also why doctors often <strong>repeat</strong> the test after a first positive: after the first positive, the "positive" group is a group with a 16% disease rate, not 2%. The Python below continues the computation (assuming the repeated tests are conditionally independent — see the trap).</p>

<p><strong>What if…?</strong> This frame shows what to change to improve things: to raise PPV, either make the disease more common in the group tested (test only people with symptoms — a higher prior) or raise specificity (fewer false positives). Raising sensitivity from 95% to 99.9% barely helps (you will see 0.1624 → 0.1694), because the problem lies in the 98 healthy people falsely flagged, not in the 1 person missed.</p>
<div class="callout ok"><strong>Exam tip.</strong> Multiple-choice exams have 4–5 options, and computing Bayes by formula is long. Pick N so products come out as whole numbers, fill the 2×2 table on scratch paper in 20 seconds, then divide two integers — faster and less error-prone than plugging into the formula. But if the exam gives awkward decimals (0.23, 0.08…), use the tree and the formula.</div>

<h3>5. Bayes with many hypotheses: the "least likely" party can become suspect number one</h3>
<p>With 3 machines (or 3 suppliers) the structure is identical: each branch gets a product P(E | B<sub>i</sub>)·P(B<sub>i</sub>), the products add up to the denominator, and dividing gives each posterior. In the ✍ section below: supplier C delivers only 20% of the chips (the smallest prior) but has a 4% defect rate (the highest) ⇒ given a defective chip, C becomes suspect number one (posterior 0.4211, higher than A's 0.2632 even though A delivers 2.5 times as many). The rule: <strong>the posterior is proportional to (prior × likelihood)</strong> — two factors multiplied; missing either one is wrong.</p>
<p>Two quick checks to always do: (1) the posteriors add up to <strong>1</strong>; (2) the ranking of the posteriors matches the ranking of the products P(E | B<sub>i</sub>)·P(B<sub>i</sub>) (they share one denominator).</p>

<h3>6. Exam pattern: "given the item is defective, probability it came from machine B"</h3>
<p>English keywords in the question tell you it is Bayes immediately. Real exam items in the Exam Room often read like "A company has 2 machines… Given a randomly chosen widget was tested and found to be defective, what is the probability it was produced by the new machine?" (the pattern, not the numbers).</p>
<table>
  <thead><tr><th>Keyword in the question</th><th>Meaning</th><th>Problem type</th></tr></thead>
  <tbody>
    <tr><td><em>found to be defective, what is the probability it was produced by…</em></td><td>given it is defective, probability it came from machine…</td><td><strong>Bayes</strong> — cause from outcome</td></tr>
    <tr><td><em>given that the test is positive, the probability of disease</em></td><td>given a positive result, probability of disease</td><td><strong>Bayes</strong> (PPV)</td></tr>
    <tr><td><em>what proportion / what is the probability that a randomly selected item is defective</em></td><td>overall defect rate of an arbitrary item</td><td><strong>Total probability</strong> (Bayes' denominator, NOT Bayes itself)</td></tr>
    <tr><td><em>P(B | A) is given, find P(A | B)</em></td><td>given P(B | A), find P(A | B)</td><td>Bayes; if P(B) is given directly, skip total probability</td></tr>
    <tr><td><em>X times as many</em> (e.g. "3 times as many")</td><td>k times as large</td><td>prior in ratio 1 : k ⇒ k/(k+1) and 1/(k+1)</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "3 times as many" is not "3%".</strong> "The new machine makes 3 times as many as the old one" means an output ratio of 3 : 1 ⇒ new machine 3/4 = 0.75, old machine 0.25. Many students write 0.3 and 0.1 (which do not add up to 1). Priors must always add up to 1.</p></div>
<p>The usual mistakes, which are also the exam's wrong options: (a) answering <strong>P(defective | machine B)</strong> — the given defect rate; (b) answering the <strong>prior</strong> (the output share); (c) taking only the <strong>numerator</strong> P(defective ∩ B) and forgetting to divide; (d) dividing by the <strong>sum of the defect rates</strong> instead of the sum of the products (forgetting to multiply by the priors); (e) the exam has an option "None of the other choices is correct" — rounding to the wrong digit often leads students to pick that option wrongly.</p>

<h3>7. A first spam filter: Bayes with several pieces of evidence</h3>
<p>A Bayesian spam filter is Bayes in exactly the "two hypotheses" form: spam or ham (normal mail). First compute for <em>one word</em>: let S = the email is spam. Suppose 40% of emails are spam (the prior), the word "free" appears in 30% of spam and 2% of normal mail (example numbers, chosen by us). An email contains "free":</p>
<div class="formula"><span class="lbl">Bayes for one word in a spam filter</span>P(S | free) = P(free | S)·P(S) / [ P(free | S)·P(S) + P(free | S&#39;)·P(S&#39;) ]<br>= (0.30 × 0.40) / (0.30 × 0.40 + 0.02 × 0.60) = 0.12 / 0.132 ≈ 0.9091</div>
<p>With several words, the "naive" Bayes filter <strong>assumes</strong> the words are independent of each other <em>once the class is known</em> (conditional independence — an extension of lesson 2.6) so it can multiply the words' likelihoods:</p>
<div class="formula"><span class="lbl">Naive Bayes — several words w<sub>1</sub>, …, w<sub>m</sub> (beyond the syllabus, for illustration)</span>P(S | w<sub>1</sub>…w<sub>m</sub>) = P(S)·∏ P(w<sub>j</sub> | S) / [ P(S)·∏ P(w<sub>j</sub> | S) + P(S&#39;)·∏ P(w<sub>j</sub> | S&#39;) ]</div>
<p>(∏ is read "capital pi" and means <strong>multiply them all</strong>, just as Σ means add them all.) Condition: the independence assumption is only an approximation — "free" and "winner" often occur together in real spam, so the filter's numbers tend to be overconfident; but for <em>ranking</em> emails it still works well. The Python below gives: "free" alone → 0.9091; "free" + "winner" → 0.9950; "free" + "meeting" (a work-email word) → 0.5714, i.e. two pieces of opposing evidence pull against each other.</p>
<p><strong>A little history.</strong> The Bayesian approach to spam was popularised by Paul Graham's essay "A Plan for Spam" in 2002; filters of this kind have been a foundation of many mailboxes since.</p>
<p><strong>The attacker's angle.</strong> Spammers know the filter works from words, so they pad messages with harmless random words (news excerpts, work words like "meeting") to pull the posterior down — a technique called "Bayesian poisoning". Defences: filters that keep updating, extra signals beyond the text (sender, links), and looking only at the most discriminating words.</p>
<p><strong>A link to a real site.</strong> The comment box or contact form on cuongthai.com may receive spam comments. If (assumed number) 30% of incoming comments are spam, you can build a keyword filter exactly as in the problem above.</p>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (easy) — two machines.</strong> <em>Question:</em> Machine A makes 60% of the output and machine B makes 40%. Machine A's defect rate is 2% and machine B's is 5%. An item is chosen at random and is <strong>found to be defective</strong>. Find the probability it was made by machine B.</p>
<p><em>Recognise the type:</em> "found to be defective, probability it came from machine B" ⇒ <strong>Bayes</strong> (posterior). Let D = defective.</p>
<ol>
  <li>Priors: P(A) = 0.60, P(B) = 0.40. Likelihoods: P(D | A) = 0.02, P(D | B) = 0.05.</li>
  <li>Multiplication rule: P(D ∩ A) = 0.02 × 0.60 = 0.0120; P(D ∩ B) = 0.05 × 0.40 = 0.0200.</li>
  <li>Total probability (denominator): P(D) = 0.0120 + 0.0200 = 0.0320.</li>
  <li>Bayes: P(B | D) = 0.0200 / 0.0320 = 0.625.</li>
  <li>Check: P(A | D) = 0.0120 / 0.0320 = 0.375; 0.375 + 0.625 = 1 ✓.</li>
</ol>
<p>Result: <strong>P(B | D) = 0.6250</strong>. In words: machine B makes only 40% of output but causes 62.5% of the defects, because its defect rate is 2.5 times higher. The 1000-item table: A makes 600 (12 defective), B makes 400 (20 defective) ⇒ 20/32 = 0.625.</p>
<pre><code class="language-python">from fractions import Fraction as F

# Ví dụ 1 / Example 1: hai máy A, B / two machines A, B
P_A, P_B = F(60, 100), F(40, 100)          # tiền nghiệm: tỉ lệ sản lượng / prior: share of output
P_D_A, P_D_B = F(2, 100), F(5, 100)        # P(lỗi | máy) / P(defective | machine)

# Bước 1: quy tắc nhân / step 1: multiplication rule
joint_A = P_D_A * P_A                      # P(D giao A)
joint_B = P_D_B * P_B                      # P(D giao B)
print(f"P(D and A) = {float(joint_A):.4f}")
print(f"P(D and B) = {float(joint_B):.4f}")

# Bước 2: xác suất toàn phần / step 2: total probability
P_D = joint_A + joint_B
print(f"P(D) = {float(P_D):.4f}")

# Bước 3: Bayes
post_A = joint_A / P_D
post_B = joint_B / P_D
print(f"P(A | D) = {float(post_A):.4f}")
print(f"P(B | D) = {float(post_B):.4f}")
print("tong hai hau nghiem / sum of posteriors =", post_A + post_B)
print("phan so chinh xac / exact fraction P(B | D) =", post_B)

# Bảng tần số tự nhiên: 1000 sản phẩm / natural-frequency table: 1000 items
n = 1000
nA, nB = int(n * P_A), int(n * P_B)
dA, dB = int(nA * P_D_A), int(nB * P_D_B)
print(f"May A: {nA} san pham, {dA} loi")
print(f"May B: {nB} san pham, {dB} loi")
print(f"Tong loi = {dA + dB}; trong do tu may B = {dB}; ti le = {dB}/{dA + dB} = {dB / (dA + dB):.4f}")</code></pre>
<div class="out">P(D and A) = 0.0120
P(D and B) = 0.0200
P(D) = 0.0320
P(A | D) = 0.3750
P(B | D) = 0.6250
tong hai hau nghiem / sum of posteriors = 1
phan so chinh xac / exact fraction P(B | D) = 5/8
May A: 600 san pham, 12 loi
May B: 400 san pham, 20 loi
Tong loi = 32; trong do tu may B = 20; ti le = 20/32 = 0.6250</div>

<p><strong>Example 2 (medium) — a diagnostic test.</strong> <em>Question:</em> A disease has a prevalence of 2% in the group under study. The test has sensitivity 95% and specificity 90%. A randomly chosen person tests <strong>positive</strong>. Find the probability the person is really sick.</p>
<p><em>Recognise the type:</em> "given the test is positive, probability of disease" ⇒ Bayes, PPV. Before computing, <strong>translate the wording into symbols</strong>: P(D) = 0.02; P(+ | D) = 0.95; specificity 0.90 means P(− | D&#39;) = 0.90 ⇒ P(+ | D&#39;) = 0.10.</p>
<ol>
  <li>True positive: P(+ ∩ D) = 0.95 × 0.02 = 0.0190.</li>
  <li>False positive: P(+ ∩ D&#39;) = 0.10 × 0.98 = 0.0980.</li>
  <li>P(+) = 0.0190 + 0.0980 = 0.1170.</li>
  <li>P(D | +) = 0.0190 / 0.1170 ≈ 0.1624.</li>
  <li>1000-person table: 20 sick → 19 positive; 980 healthy → 98 false positives; 19 / (19 + 98) = 19/117 ≈ 0.1624.</li>
</ol>
<p>Result: <strong>P(D | +) ≈ 0.1624</strong>. In words: a positive result only raises the chance of disease from 2% to about 16%. We can also compute P(D | −) ≈ 0.0011: a negative result almost rules the disease out.</p>
<pre><code class="language-python"># Ví dụ 2 / Example 2: xét nghiệm / diagnostic test
prev = 0.02      # tỉ lệ mắc P(D) / prevalence
sens = 0.95      # độ nhạy P(+ | D) / sensitivity
spec = 0.90      # độ đặc hiệu P(- | không bệnh) / specificity

def test(prev, sens, spec):
    tp = sens * prev                 # P(+ giao D) / true positive
    fp = (1 - spec) * (1 - prev)     # P(+ giao D') / false positive
    fn = (1 - sens) * prev           # P(- giao D) / false negative
    tn = spec * (1 - prev)           # P(- giao D') / true negative
    ppv = tp / (tp + fp)             # P(D | +)
    npv = tn / (tn + fn)             # P(D' | -)
    return tp, fp, fn, tn, ppv, npv

tp, fp, fn, tn, ppv, npv = test(prev, sens, spec)
print(f"P(+) = {tp + fp:.4f}")
print(f"P(D | +) = {ppv:.4f}")
print(f"P(D' | -) = {npv:.4f}")
print(f"P(D | -) = {1 - npv:.4f}")

# Bảng 1000 người / table of 1000 people
N = 1000
sick = round(N * prev)
healthy = N - sick
tp_n = round(sick * sens)
fp_n = round(healthy * (1 - spec))
print(f"{N} nguoi: {sick} benh, {healthy} khoe")
print(f"Trong {sick} nguoi benh: {tp_n} duong tinh, {sick - tp_n} am tinh")
print(f"Trong {healthy} nguoi khoe: {fp_n} duong tinh (gia), {healthy - fp_n} am tinh")
print(f"Tong duong tinh = {tp_n + fp_n}; that su benh = {tp_n}; ti le = {tp_n}/{tp_n + fp_n} = {tp_n / (tp_n + fp_n):.4f}")

# Nếu... thì sao? / What if...?
print("--- what if ---")
print(f"Ti le mac 20%:   P(D | +) = {test(0.20, sens, spec)[4]:.4f}")
print(f"Do dac hieu 99%: P(D | +) = {test(prev, sens, 0.99)[4]:.4f}")
print(f"Do nhay 99.9%:   P(D | +) = {test(prev, 0.999, spec)[4]:.4f}")</code></pre>
<div class="out">P(+) = 0.1170
P(D | +) = 0.1624
P(D' | -) = 0.9989
P(D | -) = 0.0011
1000 nguoi: 20 benh, 980 khoe
Trong 20 nguoi benh: 19 duong tinh, 1 am tinh
Trong 980 nguoi khoe: 98 duong tinh (gia), 882 am tinh
Tong duong tinh = 117; that su benh = 19; ti le = 19/117 = 0.1624
--- what if ---
Ti le mac 20%:   P(D | +) = 0.7037
Do dac hieu 99%: P(D | +) = 0.6597
Do nhay 99.9%:   P(D | +) = 0.1694</div>

<p><strong>Example 3 (hard, FE level) — many hypotheses, "k times as many", and P(B) given directly.</strong></p>
<p><em>3a. Question:</em> Three suppliers A, B, C deliver 50%, 30%, 20% of the chips; their defect rates are 1%, 2%, 4%. A defective chip is chosen at random. Find the probability it came from each supplier.</p>
<ol>
  <li>The products: A: 0.50 × 0.01 = 0.0050; B: 0.30 × 0.02 = 0.0060; C: 0.20 × 0.04 = 0.0080.</li>
  <li>P(defective) = 0.0050 + 0.0060 + 0.0080 = 0.0190.</li>
  <li>Posteriors: A: 0.0050 / 0.0190 ≈ 0.2632; B: 0.0060 / 0.0190 ≈ 0.3158; C: 0.0080 / 0.0190 ≈ 0.4211. Sum: 1 ✓.</li>
</ol>
<p><em>3b. Exam-style question:</em> A plant has an old machine with a 15% defect rate and a new machine with a 6% defect rate. The new machine makes <strong>4 times</strong> as many items as the old one. Given that a randomly chosen item is defective, find the probability it was made by the new machine.</p>
<ol>
  <li>"4 times as many" ⇒ ratio 4 : 1 ⇒ P(new) = 4/5 = 0.8; P(old) = 0.2.</li>
  <li>Products: new: 0.8 × 0.06 = 0.048; old: 0.2 × 0.15 = 0.030.</li>
  <li>P(defective) = 0.048 + 0.030 = 0.078; P(new | defective) = 0.048 / 0.078 ≈ 0.6154.</li>
</ol>
<p><em>3c. P(B) given directly:</em> 80% of students attend regularly; among those who attend regularly 90% pass; overall 75% of students pass. Given a student passed, what is the probability they attended regularly? Here the question gives P(pass) = 0.75 directly, so <strong>no total probability is needed</strong>: P(attended | passed) = 0.9 × 0.8 / 0.75 = 0.72 / 0.75 = 0.96.</p>
<p>Result: <strong>3a: C ≈ 0.4211 · 3b: ≈ 0.6154 · 3c: 0.9600</strong>. In words: in 3a, supplier C delivers the least yet has the highest probability of being the "culprit"; in 3b the common wrong answers are 0.06 or 0.2857 (= 0.06 / (0.06 + 0.15), forgetting the prior) — Python prints both mistakes so you can recognise them.</p>
<pre><code class="language-python"># Bayes nhiều giả thuyết / Bayes with many hypotheses
def posterior(priors, likes):
    joint = [p * l for p, l in zip(priors, likes)]   # P(Hi) * P(E | Hi)
    total = sum(joint)                               # xác suất toàn phần / total probability
    return total, [j / total for j in joint]

# Ví dụ 3a: ba nhà cung cấp chip / three chip suppliers
names = ["A", "B", "C"]
priors = [0.50, 0.30, 0.20]       # tỉ lệ cung cấp / share of supply
likes = [0.01, 0.02, 0.04]        # P(lỗi | nhà cung cấp) / P(defective | supplier)
total, post = posterior(priors, likes)
print(f"P(defective) = {total:.4f}")
for n, p, q in zip(names, priors, post):
    print(f"supplier {n}: prior {p:.2f} -&gt; posterior {q:.4f}")
print("sum of posteriors =", round(sum(post), 10))

# Ví dụ 3b: máy cũ / máy mới (kiểu đề thi) / old vs new machine (exam style)
# máy mới làm gấp 4 lần máy cũ =&gt; 0.8 và 0.2 / new machine makes 4 times as many
priors = [0.2, 0.8]               # cũ, mới / old, new
likes = [0.15, 0.06]              # tỉ lệ lỗi / defect rates
total, post = posterior(priors, likes)
print(f"P(defective) = {total:.4f}")
print(f"P(old | defective) = {post[0]:.4f}")
print(f"P(new | defective) = {post[1]:.4f}")
# Lỗi hay gặp: lấy luôn tỉ lệ lỗi làm đáp số / common mistakes
print(f"mistake 1 (answer = P(defective | new)): {0.06:.4f}")
print(f"mistake 2 (forget the prior, 0.06/(0.06+0.15)): {0.06 / (0.06 + 0.15):.4f}")
print(f"mistake 3 (answer = P(new and defective)): {0.8 * 0.06:.4f}")

# Ví dụ 3c: đề cho sẵn P(B), không cần xác suất toàn phần / P(B) is given
# P(đậu | đi học đủ) = 0.9, P(đi học đủ) = 0.8, P(đậu) = 0.75
p_pass_given_att, p_att, p_pass = 0.9, 0.8, 0.75
print(f"P(attended | passed) = {p_pass_given_att * p_att / p_pass:.4f}")</code></pre>
<div class="out">P(defective) = 0.0190
supplier A: prior 0.50 -&gt; posterior 0.2632
supplier B: prior 0.30 -&gt; posterior 0.3158
supplier C: prior 0.20 -&gt; posterior 0.4211
sum of posteriors = 1.0
P(defective) = 0.0780
P(old | defective) = 0.3846
P(new | defective) = 0.6154
mistake 1 (answer = P(defective | new)): 0.0600
mistake 2 (forget the prior, 0.06/(0.06+0.15)): 0.2857
mistake 3 (answer = P(new and defective)): 0.0480
P(attended | passed) = 0.9600</div>

<h3>🐍 Check it with Python</h3>
<p>The two programs below do more than check the formula — they let you <strong>see</strong> Bayes. Save as a file (for example <code>04-mo-phong.py</code>) and run <code>python3 04-mo-phong.py</code> (Mac) or <code>py 04-mo-phong.py</code> (Windows). Program 1 simulates 500000 people: each is sick with probability 0.02, then tested according to sensitivity/specificity; we count only the positive people and see what fraction are truly sick. <code>random.seed(291)</code> makes every run give the same result.</p>
<pre><code class="language-python">import random

random.seed(291)

# Mô phỏng 500000 người / simulate 500000 people
prev, sens, spec = 0.02, 0.95, 0.90
N = 500000
pos = 0
pos_sick = 0
for _ in range(N):
    sick = random.random() &lt; prev
    if sick:
        positive = random.random() &lt; sens        # dương tính thật / true positive
    else:
        positive = random.random() &lt; 1 - spec    # dương tính giả / false positive
    if positive:
        pos += 1
        if sick:
            pos_sick += 1
print(f"So nguoi duong tinh: {pos} / {N}")
print(f"Trong do that su benh: {pos_sick}")
print(f"Mo phong P(D | +) = {pos_sick / pos:.4f}   (ly thuyet 0.1624)")

# Quét tỉ lệ mắc: sens 0.99, spec 0.95 / sweep over prevalence
print("prevalence   P(D | +)")
for prev in [0.001, 0.01, 0.05, 0.10, 0.30, 0.50]:
    tp = 0.99 * prev
    fp = 0.05 * (1 - prev)
    print(f"{prev:&lt;12} {tp / (tp + fp):.4f}")

# Hai lần xét nghiệm dương liên tiếp (độc lập có điều kiện) / two positive tests in a row
prior = 0.02
for k in (1, 2, 3):
    num = 0.95 * prior
    prior = num / (num + 0.10 * (1 - prior))      # hậu nghiệm này thành tiền nghiệm mới
    print(f"after positive test #{k}: P(D) = {prior:.4f}")</code></pre>
<div class="out">So nguoi duong tinh: 58311 / 500000
Trong do that su benh: 9653
Mo phong P(D | +) = 0.1655   (ly thuyet 0.1624)
prevalence   P(D | +)
0.001        0.0194
0.01         0.1667
0.05         0.5103
0.1          0.6875
0.3          0.8946
0.5          0.9519
after positive test #1: P(D) = 0.1624
after positive test #2: P(D) = 0.6481
after positive test #3: P(D) = 0.9459</div>
<p>Reading the output: (1) the simulation gives 0.1655 against the theoretical 0.1624 — a small gap from randomness (about 58000 positive people, error of a few thousandths); change the seed and the number shifts slightly but always stays near 0.16: <strong>both "16%" and the false feeling "positive means surely sick" can be seen with your own eyes</strong>. (2) The sweep: with the same good test (sensitivity 0.99, specificity 0.95), a prevalence of 0.001 gives a PPV of only 0.0194, while a prevalence of 0.5 gives 0.9519 — <strong>the base rate decides most of it</strong>. (3) A second and third positive result raise the probability to 0.6481 and then 0.9459: each new piece of evidence turns the old posterior into the new prior.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — chaining updates is valid only when repeated tests are conditionally independent.</strong> The second and third updates assume the test errors are independent once you know whether the person is sick. If the same substance causes a false positive in <em>every</em> run, the assumption breaks and the result is too optimistic. For exams: keep updating only when the problem states "independent".</p></div>
<p>Program 2: a tiny spam filter (naive Bayes) with 3 words.</p>
<pre><code class="language-python"># Lọc thư rác Bayes ngây thơ / naive Bayes spam filter
prior_spam = 0.40
p_word = {                      # P(từ có trong thư | loại) / P(word present | class)
    "free":    (0.30, 0.02),    # (spam, ham)
    "winner":  (0.10, 0.005),
    "meeting": (0.02, 0.15),
}

def p_spam(words, prior=prior_spam):
    s = prior
    h = 1 - prior
    for w in words:
        s *= p_word[w][0]
        h *= p_word[w][1]
    return s / (s + h)

for words in (["free"], ["free", "winner"], ["free", "meeting"], ["meeting"]):
    print(f"{' + '.join(words):&lt;16} P(spam | words) = {p_spam(words):.4f}")

print("--- vai tro cua tien nghiem / role of the prior (word: free) ---")
for pr in (0.05, 0.40, 0.90):
    print(f"prior spam {pr:.2f} -&gt; P(spam | free) = {p_spam(['free'], pr):.4f}")</code></pre>
<div class="out">free             P(spam | words) = 0.9091
free + winner    P(spam | words) = 0.9950
free + meeting   P(spam | words) = 0.5714
meeting          P(spam | words) = 0.0816
--- vai tro cua tien nghiem / role of the prior (word: free) ---
prior spam 0.05 -&gt; P(spam | free) = 0.4412
prior spam 0.40 -&gt; P(spam | free) = 0.9091
prior spam 0.90 -&gt; P(spam | free) = 0.9926</div>
<p>Reading the output: change the prior and the conclusion changes — with the same word "free", if only 5% of mail is spam then P(spam | free) = 0.4412 (below 50%!), while if 90% of mail is spam it is 0.9926. That is why real filters are retrained on <em>each user's</em> mailbox.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this topic in PT/FE (from the Exam Room, described qualitatively):</strong></p>
<ul>
  <li><strong>"Given a defect, find the machine"</strong> — two machines (or suppliers), with output shares and defect rates, asking the probability it came from a given machine. The most common type; often with an added "k times as many". Wrong options: the defect rate, the prior, the numerator left undivided.</li>
  <li><strong>Flipping a condition with P(B) given</strong> — "the proportion with high income given 2 cars, knowing the proportion with 2 cars given high income…" — no total probability needed.</li>
  <li><strong>Plain total probability</strong> (same family, different type) — "the proportion of connectors failing within the warranty" — only the denominator is needed.</li>
  <li>Medical-test questions are rarer but within range; read carefully to tell sensitivity from specificity.</li>
</ul>
<p><strong>(b) Five multiple-choice questions in the style of the real exam</strong> (numbers differ from real exams; answers checked by <code>06-de.py</code>, printed right below):</p>
<p><strong>Question 1.</strong> A plant has two machines: machine 1 makes 70% of the items with a defect rate of 3%; machine 2 makes 30% with a defect rate of 8%. An item chosen at random is inspected and <em>found to be defective</em>. The probability it was made by machine 2 is:<br>A. 0.0800 &nbsp; B. 0.5333 &nbsp; C. 0.0240 &nbsp; D. 0.2182</p>
<p><em>Answer: B.</em> Machine 1 product: 0.70 × 0.03 = 0.021; machine 2: 0.30 × 0.08 = 0.024; total 0.045; 0.024 / 0.045 ≈ 0.5333. <em>Why the wrong options tempt:</em> A is P(defective | machine 2) — a number literally given in the question; C is the numerator, undivided; D = 0.024 / (0.03 + 0.08) divides by the sum of the defect rates, forgetting the priors.</p>
<p><strong>Question 2.</strong> The prevalence of a disease is 0.5%; the test has sensitivity 98% and specificity 96%. A person tests positive. The probability the person is sick (4 decimal places):<br>A. 0.9800 &nbsp; B. 0.0049 &nbsp; C. 0.1231 &nbsp; D. 0.1096</p>
<p><em>Answer: D.</em> True positive 0.005 × 0.98 = 0.0049; false positive 0.995 × 0.04 = 0.0398; 0.0049 / (0.0049 + 0.0398) = 0.0049 / 0.0447 ≈ 0.1096. <em>Wrong options:</em> A is the sensitivity (condition direction mixed up); B is the numerator; C = 0.0049 / 0.0398 is the <em>odds</em>, not yet a probability — the numerator was not added into the denominator.</p>
<p><strong>Question 3.</strong> Three suppliers A, B, C deliver 45%, 35%, 20% of the components, with defect rates 2%, 3%, 5%. A defective component is chosen at random. The probability it came from supplier B:<br>A. 0.3559 &nbsp; B. 0.3500 &nbsp; C. 0.0300 &nbsp; D. 0.3390</p>
<p><em>Answer: A.</em> Products: 0.009; 0.0105; 0.010; total 0.0295; 0.0105 / 0.0295 ≈ 0.3559. <em>Wrong options:</em> B is B's prior (0.35 is close to 0.3559, easy to choose by mistake); C is P(defective | B); D is C's posterior.</p>
<p><strong>Question 4.</strong> Prevalence 4%, sensitivity 90%, specificity 95%. A person tests <em>negative</em>. The probability the person is <em>still sick</em>:<br>A. 0.1000 &nbsp; B. 0.0400 &nbsp; C. 0.0044 &nbsp; D. 0.9956</p>
<p><em>Answer: C.</em> False negative: 0.04 × 0.10 = 0.0040; true negative: 0.96 × 0.95 = 0.9120; 0.0040 / 0.9160 ≈ 0.0044. <em>Wrong options:</em> A = P(− | D) = 1 − sensitivity; B is the prior; D = P(not sick | negative), the complement of the answer.</p>
<p><strong>Question 5.</strong> 30% of emails are spam; the word "free" appears in 60% of spam and 5% of normal mail. An email containing "free" is spam with probability:<br>A. 0.6000 &nbsp; B. 0.8372 &nbsp; C. 0.7826 &nbsp; D. 0.1800</p>
<p><em>Answer: B.</em> Spam: 0.30 × 0.60 = 0.18; normal: 0.70 × 0.05 = 0.035; 0.18 / 0.215 ≈ 0.8372. <em>Wrong options:</em> A is P(free | spam); C = 0.18 / (0.18 + 0.05) forgets to multiply by 0.70 on the normal-mail branch; D is the numerator.</p>
<pre><code class="language-python">def show(title, options, correct):
    print(title)
    for letter, (label, value) in zip("ABCD", options):
        mark = "  &lt;-- dung / correct" if letter == correct else ""
        print(f"  {letter}. {value:.4f}  ({label}){mark}")

# Câu 1 / Q1: máy 1 làm 70% lỗi 3%, máy 2 làm 30% lỗi 8%; biết lỗi, P(máy 2)?
j1, j2 = 0.70 * 0.03, 0.30 * 0.08
q1 = j2 / (j1 + j2)
show("Q1  P(machine 2 | defective)", [
    ("P(D | M2), nham chieu / reversed", 0.08),
    ("dap an dung / right", q1),
    ("tu so, quen chia / numerator only", j2),
    ("chia cho tong ti le loi / divided by sum of rates", j2 / (0.03 + 0.08)),
], "B")

# Câu 2 / Q2: tỉ lệ mắc 0.5%, độ nhạy 98%, độ đặc hiệu 96%; P(D | +)?
tp, fp = 0.005 * 0.98, 0.995 * 0.04
q2 = tp / (tp + fp)
show("Q2  P(D | +)", [
    ("do nhay / sensitivity", 0.98),
    ("P(D and +), quen chia / joint only", tp),
    ("ti so tp/fp, khong phai xac suat / odds, not probability", tp / fp),
    ("dap an dung / right", q2),
], "D")

# Câu 3 / Q3: ba nhà cung cấp 45%, 35%, 20%; lỗi 2%, 3%, 5%; P(B | lỗi)?
pr = [0.45, 0.35, 0.20]
li = [0.02, 0.03, 0.05]
joint = [p * l for p, l in zip(pr, li)]
tot = sum(joint)
post = [j / tot for j in joint]
print("Q3  P(defective) =", round(tot, 4), " posteriors =", [round(x, 4) for x in post])
show("Q3  P(B | defective)", [
    ("dap an dung / right", post[1]),
    ("tien nghiem / prior", 0.35),
    ("P(D | B), nham chieu / reversed", 0.03),
    ("hau nghiem cua C / posterior of C", post[2]),
], "A")

# Câu 4 / Q4: prev 4%, độ nhạy 90%, độ đặc hiệu 95%; P(bệnh | âm tính)?
a = 0.04 * (1 - 0.90)
b = 0.96 * 0.95
q4 = a / (a + b)
show("Q4  P(D | negative)", [
    ("P(- | D) = 1 - do nhay", 0.10),
    ("tien nghiem / prior", 0.04),
    ("dap an dung / right", q4),
    ("P(khong benh | am tinh)", 1 - q4),
], "C")

# Câu 5 / Q5: thư rác 30%; "free" có trong 60% thư rác, 5% thư thường
s, h = 0.30 * 0.60, 0.70 * 0.05
q5 = s / (s + h)
show("Q5  P(spam | free)", [
    ("P(free | spam), nham chieu / reversed", 0.60),
    ("dap an dung / right", q5),
    ("quen nhan P(ham) = 0.7 / forgot weight 0.7", 0.18 / (0.18 + 0.05)),
    ("P(spam and free)", s),
], "B")</code></pre>
<div class="out">Q1  P(machine 2 | defective)
  A. 0.0800  (P(D | M2), nham chieu / reversed)
  B. 0.5333  (dap an dung / right)  &lt;-- dung / correct
  C. 0.0240  (tu so, quen chia / numerator only)
  D. 0.2182  (chia cho tong ti le loi / divided by sum of rates)
Q2  P(D | +)
  A. 0.9800  (do nhay / sensitivity)
  B. 0.0049  (P(D and +), quen chia / joint only)
  C. 0.1231  (ti so tp/fp, khong phai xac suat / odds, not probability)
  D. 0.1096  (dap an dung / right)  &lt;-- dung / correct
Q3  P(defective) = 0.0295  posteriors = [0.3051, 0.3559, 0.339]
Q3  P(B | defective)
  A. 0.3559  (dap an dung / right)  &lt;-- dung / correct
  B. 0.3500  (tien nghiem / prior)
  C. 0.0300  (P(D | B), nham chieu / reversed)
  D. 0.3390  (hau nghiem cua C / posterior of C)
Q4  P(D | negative)
  A. 0.1000  (P(- | D) = 1 - do nhay)
  B. 0.0400  (tien nghiem / prior)
  C. 0.0044  (dap an dung / right)  &lt;-- dung / correct
  D. 0.9956  (P(khong benh | am tinh))
Q5  P(spam | free)
  A. 0.6000  (P(free | spam), nham chieu / reversed)
  B. 0.8372  (dap an dung / right)  &lt;-- dung / correct
  C. 0.7826  (quen nhan P(ham) = 0.7 / forgot weight 0.7)
  D. 0.1800  (P(spam and free))</div>
<p><strong>(c) Speed tips and self-checks.</strong> (1) Every posterior lies in [0, 1] and they add up to 1 — an answer above 1 or negative is wrong immediately. (2) A posterior is ≥ its numerator (the denominator is ≥ the numerator): if your answer is smaller than P(E ∩ B), you did not divide correctly. (3) Estimate the size: if the base rate is tiny and specificity is not extremely high, the PPV must be <em>small</em> — an answer of 0.95 is suspicious. (4) Translate the wording into symbols before computing; write which "P(… | …)" is given and which is wanted. (5) Round only at the end, keep many digits in the middle; if your answer differs in the last digit from an option, recompute without intermediate rounding.</p>
<p><strong>(d) Common traps:</strong> mixing up the direction of the condition; forgetting the prior; using one branch as the denominator; "k times as many" turned into k%; mixing "specificity" with the false-positive rate (you must subtract from 1); chaining updates when the repeated tests are not independent.</p>

<h3>At work</h3>
<ul>
  <li><strong>Monitoring alerts.</strong> A monitoring system detects a real incident 99% of the time but raises a false alarm 5% of the time. Real incidents are rare (say 1 in 1000 checks — an assumed number). Posterior: when the alert fires, the probability it is a real incident is only about 2% — most alerts are false, on-call engineers suffer "alert fatigue" and start ignoring the real ones. That is exactly our diagnostic-test problem. The fix: reducing false alarms (higher specificity) matters more than raising sensitivity. Real tools: Prometheus/Grafana alerts, but the arithmetic needs only Excel or Python as above.</li>
  <li><strong>Intrusion and fraud detection.</strong> The same logic: the base rate of attacks is very low compared with normal traffic, so a detector needs an extremely low false-alarm rate to be usable — a paper by Stefan Axelsson (2000) discusses exactly this under the name "base-rate fallacy" in intrusion detection.</li>
  <li><strong>Filtering spam comments / email</strong> with Python or an off-the-shelf service: exactly section 7. A SQL query counting spam/ham messages per word is the table of P(word | class).</li>
  <li><strong>Error-log analysis / component suppliers.</strong> "Which of our three services produced this 5xx error?" gives traffic shares (priors) and each service's error rate (likelihoods) — exactly example 3a.</li>
</ul>
<p>The foundations of conditional probability and Bayes also appear in a /courses course: <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML lesson 8.3 — Bayes' theorem and the base-rate trap</a>. To go on to Bayesian inference on data: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-7-1-tu-duy-bayes">Statistics &amp; Data Science lesson 7.1 — Bayesian thinking</a>.</p>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>"A fraud detector is 99% accurate — so is a flagged transaction 99% likely to be fraud?"</strong> — No. "99% accurate" is usually the sensitivity or overall accuracy; the probability that a flagged transaction is really fraud (PPV) depends on the base rate of fraud and the false-alarm rate. Fraud is rare ⇒ most flags are false alarms. A good answer: state the formula, or use a table of 10000 transactions.</li>
  <li><strong>"Explain Bayes to a non-mathematician."</strong> — "Your earlier belief times how well the evidence fits, then re-normalise so it adds up to 1" + the fire-alarm example.</li>
  <li><strong>"Where is naive Bayes naive, and why still use it?"</strong> — It assumes features are conditionally independent (often false), so output probabilities are not well calibrated, but the ranking is still good, and training is just counting so it is very fast.</li>
</ul>

<h3>★ Going further (beyond the syllabus, not examined)</h3>
<p><strong>Odds form.</strong> Define odds = P / (1 − P). Bayes rewrites neatly: <em>posterior odds = prior odds × likelihood ratio</em>, where the positive likelihood ratio LR+ = sensitivity / (1 − specificity). In example 2: prior odds = 0.02 / 0.98 ≈ 0.0204; LR+ = 0.95 / 0.10 = 9.5; posterior odds = 0.0204 × 9.5 ≈ 0.1939 ⇒ probability = 0.1939 / 1.1939 ≈ 0.1624 — the same answer. Each further independent positive test just multiplies by another 9.5.</p>
<p><strong>The prosecutor's fallacy — a real incident.</strong> Confusing P(evidence | innocent) with P(innocent | evidence) is a kind of probabilistic reasoning error that became controversial in the Sally Clark case in England: she was convicted in 1999 after the court heard a probability figure that was criticised as statistically wrong; the Royal Statistical Society issued a statement in 2001 pointing out probabilistic reasoning errors of this kind, and the conviction was quashed on appeal in 2003. A simplified by-hand example (numbers chosen by us, assuming the culprit is among 1000000 people with no other evidence): a trace matches 1 in 1000 innocent people ⇒ about 1000 innocent people also match, plus 1 culprit ⇒ P(guilty | match) is only ≈ 0.001, not 0.999.</p>
<pre><code class="language-python"># ★ Dạng odds (tỉ số cược) của Bayes / odds form of Bayes
prev, sens, spec = 0.02, 0.95, 0.90
prior_odds = prev / (1 - prev)             # odds trước xét nghiệm / odds before the test
lr_pos = sens / (1 - spec)                 # tỉ số khả dĩ dương / positive likelihood ratio
post_odds = prior_odds * lr_pos            # odds sau xét nghiệm / odds after the test
post_prob = post_odds / (1 + post_odds)    # đổi odds về xác suất / odds -&gt; probability
print(f"prior odds = {prior_odds:.4f}")
print(f"LR+ = sens / (1 - spec) = {lr_pos:.1f}")
print(f"posterior odds = {post_odds:.4f}")
print(f"P(D | +) = {post_prob:.4f}")

# Ngụy biện của công tố viên / prosecutor's fallacy
# P(bằng chứng | vô tội) = 1/1000 KHÔNG bằng P(vô tội | bằng chứng)
# P(evidence | innocent) = 1/1000 is NOT P(innocent | evidence)
population = 1000000
innocent_match = population // 1000        # 1000 người vô tội cũng khớp / innocent people who match
guilty_match = 1                           # 1 thủ phạm thật khớp / the one real culprit matches
print(f"{innocent_match + guilty_match} nguoi khop bang chung, chi {guilty_match} la thu pham")
print(f"P(guilty | match) = {guilty_match / (innocent_match + guilty_match):.4f}")
print(f"P(innocent | match) = {innocent_match / (innocent_match + guilty_match):.4f}")</code></pre>
<div class="out">prior odds = 0.0204
LR+ = sens / (1 - spec) = 9.5
posterior odds = 0.1939
P(D | +) = 0.1624
1001 nguoi khop bang chung, chi 1 la thu pham
P(guilty | match) = 0.0010
P(innocent | match) = 0.9990</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Situation: a disease has a prevalence of 1%; the test has sensitivity 90% and specificity 95%. A person tests positive. Compute P(sick | positive) — <strong>by hand on paper first</strong>.</li>
  <li>Build the table of 10000 people: how many sick, how many healthy, how many true positives, how many false positives?</li>
  <li>Predict before running: is the answer below 0.5 or above 0.5? Why?</li>
  <li>Run the program below (save it as <code>07-thuc-hanh.py</code>) and compare.</li>
  <li>Change the prevalence to 10% in the program; explain to yourself why the answer rises.</li>
</ol>
<p><strong>Done when:</strong> you got exactly 90 true positives, 495 false positives and P(D | +) = 90/585 ≈ 0.1538, matching the last two lines of the output.</p></div>
<pre><code class="language-python"># Thực hành / practice: tỉ lệ mắc 1%, độ nhạy 90%, độ đặc hiệu 95%
prev, sens, spec = 0.01, 0.90, 0.95
N = 10000
sick = round(N * prev)
healthy = N - sick
tp = round(sick * sens)
fp = round(healthy * (1 - spec))
print(f"{N} nguoi: {sick} benh, {healthy} khoe")
print(f"duong tinh that = {tp}, duong tinh gia = {fp}, tong duong tinh = {tp + fp}")
print(f"P(D | +) = {tp}/{tp + fp} = {tp / (tp + fp):.4f}")
print(f"cong thuc / formula: {sens * prev / (sens * prev + (1 - spec) * (1 - prev)):.4f}")</code></pre>
<div class="out">10000 nguoi: 100 benh, 9900 khoe
duong tinh that = 90, duong tinh gia = 495, tong duong tinh = 585
P(D | +) = 90/585 = 0.1538
cong thuc / formula: 0.1538</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bayes' theorem</span><span class="v">the formula that turns P(B | A) into P(A | B) using a prior and total probability.</span></div>
  <div class="kv"><span class="k">Prior / posterior</span><span class="v">belief before / after seeing the evidence.</span></div>
  <div class="kv"><span class="k">Likelihood</span><span class="v">P(evidence | hypothesis) — how easily the hypothesis produces the evidence.</span></div>
  <div class="kv"><span class="k">Base rate / prevalence</span><span class="v">the true proportion of the phenomenon in the group, before any test.</span></div>
  <div class="kv"><span class="k">Sensitivity / specificity</span><span class="v">P(+ | sick) and P(− | not sick).</span></div>
  <div class="kv"><span class="k">False positive</span><span class="v">a healthy person who tests positive; rate = 1 − specificity.</span></div>
  <div class="kv"><span class="k">Naive Bayes</span><span class="v">assumes features are conditionally independent; used for spam filtering.</span></div>
  <div class="kv"><span class="k">Partition</span><span class="v">events that exclude each other and together make up the whole sample space.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Bayes falls out of the multiplication rule: P(A | B) = P(B | A)·P(A) / P(B), with total probability as the denominator.</li>
  <li>The posterior is proportional to <strong>prior × likelihood</strong>; the posteriors add up to 1.</li>
  <li>Tests: sensitivity and specificity are read along rows; what you need (PPV) is read down a column — a low base rate makes positives mostly false alarms.</li>
  <li>The natural-frequency table (choose N = 1000 or 10000) turns Bayes into the division of two integers.</li>
  <li>For "given a defect, which machine": compute each product, add them for the denominator, divide; beware wrong direction, forgotten priors, "k times as many".</li>
  <li>A spam filter is Bayes with several pieces of evidence, assuming conditional independence (beyond the syllabus).</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Lesson 2.5 — Conditional probability, multiplication rule, total probability</span><span class="lc-sub">The foundation of this lesson: review the probability tree and total probability.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 2.8 — Random variables</span><span class="lc-sub">Next lesson: turn outcomes into numbers and move on to distributions.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML lesson 8.3 — Bayes' theorem and the base-rate trap</span><span class="lc-sub">The same topic from a machine-learning angle.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room</span><span class="lc-sub">Practise PT/FE papers with conditional probability and Bayes questions.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Bayes%27_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Bayes' theorem</span><span class="lc-sub">Standard statement, history and diagnostic-test examples.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.7 · Montgomery mục 2.7 (Bayes' Theorem) — FLM Chương 2 (buổi 3–8)</span>
<h2>Định lý Bayes là cách "lật ngược" điều kiện: từ kết quả quan sát được, suy ra xác suất của nguyên nhân — và tỉ lệ nền quyết định gần hết đáp số</h2>
<p class="lead">Bài 2.5 dạy bạn tính P(kết quả | nguyên nhân): "máy B làm ra sản phẩm lỗi với xác suất 5%". Đời thật và đề thi hay hỏi chiều ngược lại: "<strong>biết</strong> sản phẩm này lỗi, xác suất nó do máy B làm là bao nhiêu?", "<strong>biết</strong> xét nghiệm dương tính, xác suất tôi thật sự mắc bệnh?", "<strong>biết</strong> thư chứa chữ free, xác suất nó là thư rác?". Học xong bài này bạn tính được cả ba bằng tay, bằng bảng 1000 người, và kiểm lại bằng Python — và hiểu vì sao xét nghiệm "chính xác 95%" vẫn có thể cho dương tính phần lớn là báo nhầm.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>2.7</strong> (Bayes' Theorem — Định lý Bayes) theo số mục của FLM, <strong>FLM Chương 2 (buổi 3–8)</strong>, CLO2. Một số bản in của giáo trình đánh số mục lệch một nấc, nên hãy nhận mục bằng <em>tên</em>. Ký hiệu theo Montgomery: <strong>P(A | B)</strong>, phần bù <strong>A&#39;</strong>, giao <strong>A ∩ B</strong>. Bài này dùng lại hai công cụ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">bài 2.5</a> (quy tắc nhân + xác suất toàn phần) và khái niệm độc lập ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">bài 2.6</a>. Bài tóm tắt công thức ngắn có ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bayes">bài 2.2 (video)</a>; bài này đi sâu hơn: suy ra công thức, trực giác, bảng tần số tự nhiên, nhiều giả thuyết, thư rác.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">P(A | B)</span><span class="v">đọc "P của A <strong>biết B</strong>" — xác suất A xảy ra trong tình huống B đã xảy ra. Dấu gạch đứng "|" đọc là "biết rằng" (tiếng Anh: <em>given that</em>).</span></div>
  <div class="kv"><span class="k">A ∩ B</span><span class="v">"A giao B" — cả A lẫn B cùng xảy ra (từ khoá: <em>and</em>, <em>both</em>).</span></div>
  <div class="kv"><span class="k">A&#39;</span><span class="v">"A phẩy" — phần bù, A <strong>không</strong> xảy ra. P(A&#39;) = 1 − P(A).</span></div>
  <div class="kv"><span class="k">B<sub>1</sub>, B<sub>2</sub>, …, B<sub>k</sub></span><span class="v">k "giả thuyết" (nguyên nhân) loại trừ nhau và gộp lại là toàn bộ khả năng — ví dụ máy 1, máy 2, máy 3. Chữ nhỏ bên dưới (<sub>i</sub>) là số thứ tự. Hợp lại gọi là một <strong>phân hoạch</strong> (partition).</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">đọc là "xích-ma", nghĩa là <strong>cộng hết lại</strong>. Σ P(E | B<sub>i</sub>)·P(B<sub>i</sub>) = cộng k số hạng, i chạy từ 1 đến k.</span></div>
  <div class="kv"><span class="k">E</span><span class="v">"bằng chứng" (<em>evidence</em>) — điều ta quan sát được: sản phẩm lỗi, xét nghiệm dương, thư chứa chữ free.</span></div>
  <div class="kv"><span class="k">Tiền nghiệm (prior)</span><span class="v">P(B<sub>i</sub>) — niềm tin <em>trước</em> khi thấy bằng chứng (ví dụ tỉ lệ sản lượng của máy).</span></div>
  <div class="kv"><span class="k">Hậu nghiệm (posterior)</span><span class="v">P(B<sub>i</sub> | E) — niềm tin <em>sau</em> khi thấy bằng chứng. Đây là thứ ta cần tính.</span></div>
</div>

<h3>1. Suy ra Bayes từ hai thứ bạn đã biết</h3>
<p>Bạn không cần học thuộc định lý Bayes như một công thức rời rạc. Nó rơi ra từ <strong>quy tắc nhân</strong> (bài 2.5). Giao "A và B cùng xảy ra" có thể viết theo hai thứ tự, cùng một số:</p>
<div class="formula"><span class="lbl">Quy tắc nhân, viết hai chiều</span>P(A ∩ B) = P(B | A) · P(A) = P(A | B) · P(B)</div>
<p>Chia hai vế cho P(B) (với P(B) &gt; 0), ta được <strong>định lý Bayes</strong>:</p>
<div class="formula"><span class="lbl">Định lý Bayes (hai biến cố)</span>P(A | B) = P(B | A) · P(A) / P(B)</div>
<p>Còn mẫu số P(B) lấy từ <strong>xác suất toàn phần</strong> (bài 2.5): nếu B<sub>1</sub>, …, B<sub>k</sub> là một phân hoạch thì</p>
<div class="formula"><span class="lbl">Bayes tổng quát (k giả thuyết) — dạng Montgomery</span>P(B<sub>i</sub> | E) = P(E | B<sub>i</sub>) · P(B<sub>i</sub>) / [ P(E | B<sub>1</sub>)·P(B<sub>1</sub>) + P(E | B<sub>2</sub>)·P(B<sub>2</sub>) + … + P(E | B<sub>k</sub>)·P(B<sub>k</sub>) ]</div>
<ul>
  <li><strong>P(B<sub>i</sub> | E)</strong>: hậu nghiệm — xác suất giả thuyết i đúng, biết bằng chứng E.</li>
  <li><strong>P(E | B<sub>i</sub>)</strong>: "độ khớp" (<em>likelihood</em>, khả năng quan sát) — nếu giả thuyết i đúng thì bằng chứng E xuất hiện với xác suất bao nhiêu (ví dụ tỉ lệ lỗi của máy i).</li>
  <li><strong>P(B<sub>i</sub>)</strong>: tiền nghiệm của giả thuyết i.</li>
  <li><strong>Mẫu số</strong> = P(E): xác suất toàn phần của bằng chứng — cộng đóng góp của mọi giả thuyết.</li>
  <li><strong>Điều kiện áp dụng:</strong> các B<sub>i</sub> loại trừ nhau, hợp lại bao trùm mọi khả năng, P(E) &gt; 0. Nếu các giả thuyết chồng lên nhau hoặc bỏ sót khả năng thì mẫu số sai.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê giả thuyết</span><span class="lz-d">Các nguyên nhân B<sub>i</sub> (máy, nhà cung cấp, bệnh/không bệnh, spam/ham) và tiền nghiệm P(B<sub>i</sub>) — cộng lại phải bằng 1.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tích từng nhánh</span><span class="lz-d">P(E | B<sub>i</sub>) · P(B<sub>i</sub>) = P(E ∩ B<sub>i</sub>) (quy tắc nhân) — đi dọc cây xác suất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cộng các tích</span><span class="lz-d">P(E) = Σ các tích ở bước 2 (xác suất toàn phần) — mẫu số.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chia</span><span class="lz-d">Hậu nghiệm = tích của giả thuyết cần hỏi / P(E). Kiểm: mọi hậu nghiệm cộng lại bằng 1.</span></div>
</div>

<p><strong>Trực giác — "tỉ lệ trong những trường hợp đã thấy bằng chứng".</strong> Hình dung 1000 sản phẩm. Hỏi "biết lỗi, bao nhiêu phần do máy B?" nghĩa là: <em>bỏ hết sản phẩm tốt đi</em>, chỉ nhìn đống sản phẩm lỗi, rồi hỏi trong đống đó bao nhiêu phần đến từ máy B. Tử số = số lỗi do máy B; mẫu số = tổng số lỗi của mọi máy. Công thức Bayes chỉ là phép chia "phần của B / cả đống" đó, viết bằng xác suất. Nên <strong>mẫu số luôn là TỔNG mọi nhánh dẫn tới bằng chứng</strong>, không phải một nhánh.</p>
<p><strong>Liên tưởng đời thường.</strong> Bạn nghe tiếng chuông báo cháy ở ký túc xá. Câu hỏi "có cháy thật không?" phụ thuộc hai thứ: chuông nhạy đến đâu (P(chuông | cháy) cao) <em>và</em> cháy thật hiếm đến đâu so với số lần ai đó nấu mì làm khói bay lên (tỉ lệ nền). Cháy thật hiếm ⇒ phần lớn tiếng chuông là báo nhầm, dù chuông rất nhạy.</p>

<h3>2. Tiền nghiệm → hậu nghiệm: bằng chứng cập nhật niềm tin, không thay thế nó</h3>
<p>Bayes mô tả một thao tác rất tự nhiên: <strong>niềm tin ban đầu × độ khớp của bằng chứng, rồi chuẩn hoá lại cho cộng bằng 1</strong>. Ví dụ ở phòng lab: trước khi deploy, bạn tin xác suất bản build lỗi là 10% (tiền nghiệm, dựa vào lịch sử). Rồi CI báo đỏ — bằng chứng. CI đỏ thường xuất hiện khi build lỗi (độ khớp cao) nhưng đôi khi cũng đỏ do test chập chờn (flaky). Niềm tin mới (hậu nghiệm) nằm <em>giữa</em> các thái cực: không phải 100% lỗi, cũng không còn 10%.</p>
<table>
  <thead><tr><th>Tên</th><th>Ký hiệu</th><th>Ý nghĩa</th><th>Ví dụ (máy A/B)</th></tr></thead>
  <tbody>
    <tr><td>Tiền nghiệm (prior)</td><td>P(B)</td><td>Tin trước khi thấy bằng chứng</td><td>Máy B làm 40% sản lượng</td></tr>
    <tr><td>Độ khớp (likelihood)</td><td>P(E | B)</td><td>Giả thuyết đó "sinh ra" bằng chứng dễ đến đâu</td><td>Máy B lỗi 5%</td></tr>
    <tr><td>Bằng chứng (evidence)</td><td>P(E)</td><td>Bằng chứng xuất hiện chung bao nhiêu</td><td>Cả xưởng lỗi 3.2%</td></tr>
    <tr><td>Hậu nghiệm (posterior)</td><td>P(B | E)</td><td>Tin sau khi thấy bằng chứng</td><td>Biết lỗi, 62.5% do máy B</td></tr>
  </tbody>
</table>
<p><strong>Nếu… thì sao?</strong> Bằng chứng mạnh đến mấy cũng không xoá được tiền nghiệm cực nhỏ: nếu tiền nghiệm bằng 0 thì hậu nghiệm bằng 0 mãi mãi (0 nhân gì cũng 0). Ngược lại, tiền nghiệm càng cao thì cùng một bằng chứng cho hậu nghiệm càng cao — bạn sẽ thấy rõ ở bảng quét tỉ lệ nền bên dưới.</p>

<h3>3. Bài xét nghiệm: ba con số và vì sao "dương tính" chưa chắc là bệnh</h3>
<p>Bài xét nghiệm (<em>diagnostic test</em>) là ví dụ kinh điển của Bayes, và cũng là bài kiểm tra tư duy khó nhất của chương. Ba con số đề thường cho:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tỉ lệ mắc (prevalence)</span><span class="v">P(D) — tỉ lệ người mắc bệnh trong nhóm đang xét. D = diseased (có bệnh). Đây chính là <strong>tỉ lệ nền</strong> (<em>base rate</em>), tức tiền nghiệm.</span></div>
  <div class="kv"><span class="k">Độ nhạy (sensitivity)</span><span class="v">P(+ | D) — trong người <strong>có bệnh</strong>, bao nhiêu phần cho kết quả dương (+). Còn gọi là tỉ lệ dương tính thật.</span></div>
  <div class="kv"><span class="k">Độ đặc hiệu (specificity)</span><span class="v">P(− | D&#39;) — trong người <strong>không bệnh</strong>, bao nhiêu phần cho kết quả âm (−). Suy ra tỉ lệ dương tính <strong>giả</strong> (false positive) = P(+ | D&#39;) = 1 − độ đặc hiệu.</span></div>
</div>
<p>Thứ người ta thật sự muốn biết lại là <strong>giá trị dự báo dương</strong> (<em>positive predictive value</em>, PPV) = P(D | +): "tôi dương tính, vậy xác suất tôi bệnh thật là bao nhiêu?". Đó là một hậu nghiệm — chiều ngược với độ nhạy.</p>
<div class="formula"><span class="lbl">Giá trị dự báo dương (Bayes cho xét nghiệm)</span>P(D | +) = P(+ | D)·P(D) / [ P(+ | D)·P(D) + P(+ | D&#39;)·P(D&#39;) ]<br>= (độ nhạy × tỉ lệ mắc) / (độ nhạy × tỉ lệ mắc + (1 − độ đặc hiệu) × (1 − tỉ lệ mắc))</div>
<ul>
  <li>Tử số: xác suất vừa bệnh vừa dương — "dương tính <strong>thật</strong>".</li>
  <li>Mẫu số: dương tính thật + dương tính <strong>giả</strong> (người khoẻ mà vẫn dương).</li>
  <li>Điều kiện: D và D&#39; là phân hoạch (mỗi người hoặc bệnh hoặc không); các tỉ lệ cho theo cùng một nhóm người.</li>
</ul>
<p>Cây xác suất cho ví dụ số của bài (tỉ lệ mắc 2%, độ nhạy 95%, độ đặc hiệu 90% — số trong ví dụ toán, tự đặt):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bệnh (0.02) → Dương (0.95)</div><div class="lz-nsub">0.02 × 0.95 = 0.0190 — dương tính THẬT</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bệnh (0.02) → Âm (0.05)</div><div class="lz-nsub">0.02 × 0.05 = 0.0010 — âm tính GIẢ (bỏ sót)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khoẻ (0.98) → Dương (0.10)</div><div class="lz-nsub">0.98 × 0.10 = 0.0980 — dương tính GIẢ (báo nhầm)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khoẻ (0.98) → Âm (0.90)</div><div class="lz-nsub">0.98 × 0.90 = 0.8820 — âm tính THẬT</div></div></div>
</div>
<p>Dương tính gồm nhánh 1 và nhánh 3: 0.0190 + 0.0980 = 0.1170. Trong đó chỉ nhánh 1 là bệnh thật: 0.0190 / 0.1170 ≈ <strong>0.1624</strong>. Tức <strong>chỉ khoảng 16% người dương tính thật sự bệnh</strong>, dù xét nghiệm có độ nhạy 95%. Nhánh 3 (0.0980) lớn hơn nhánh 1 (0.0190) gấp hơn 5 lần vì người khoẻ <em>đông gấp 49 lần</em> người bệnh: 10% của một đám đông lớn vượt 95% của một nhóm bé.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm P(D | +) với P(+ | D) (ngụy biện tỉ lệ nền, <em>base-rate fallacy</em>).</strong> "Độ nhạy 95%" nghĩa là P(+ | D) = 0.95: trong 100 người <em>đã bệnh</em>, 95 người dương. Nó <strong>không</strong> nghĩa là P(D | +) = 0.95. Hai cái cùng nhân hai biến cố nhưng điều kiện đứng ở hai phía khác nhau. Cách tránh: luôn hỏi "<em>trong nhóm nào</em> tôi tính phần trăm này?" — nhóm người bệnh (độ nhạy) hay nhóm người dương tính (PPV)?</p></div>

<h3>4. Bảng tần số tự nhiên (1000 người): tính nhẩm mà không cần công thức</h3>
<p>Nhiều nghiên cứu về tâm lý suy luận (nổi tiếng là Gerd Gigerenzer và cộng sự) cho thấy người ta sai Bayes ít hơn hẳn khi đề cho <strong>số người</strong> thay vì xác suất. Bạn có thể tự biến mọi bài Bayes thành bài đếm người:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn tổng N</span><span class="lz-d">N = 1000, hoặc 10000 nếu có số lẻ (tỉ lệ mắc 0.5%). Chọn N để mọi phép nhân ra số nguyên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chia theo tỉ lệ nền</span><span class="lz-d">N × tỉ lệ mắc = số người bệnh; phần còn lại là người khoẻ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Áp độ nhạy / độ đặc hiệu</span><span class="lz-d">Trong người bệnh: bao nhiêu dương. Trong người khoẻ: bao nhiêu dương giả.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chỉ nhìn cột "dương"</span><span class="lz-d">Đáp số = dương thật / (dương thật + dương giả).</span></div>
</div>
<table>
  <thead><tr><th>1000 người</th><th>Dương (+)</th><th>Âm (−)</th><th>Cộng hàng</th></tr></thead>
  <tbody>
    <tr><td>Bệnh (D)</td><td>19</td><td>1</td><td>20</td></tr>
    <tr><td>Khoẻ (D&#39;)</td><td>98</td><td>882</td><td>980</td></tr>
    <tr><td><strong>Cộng cột</strong></td><td><strong>117</strong></td><td><strong>883</strong></td><td>1000</td></tr>
  </tbody>
</table>
<p>Đọc bảng: <strong>đọc theo HÀNG</strong> cho độ nhạy (19/20 = 0.95) và độ đặc hiệu (882/980 = 0.90) — những con số "nhà sản xuất xét nghiệm" công bố. <strong>Đọc theo CỘT</strong> cho thứ người bệnh cần: dương tính có 117 người, trong đó 19 bệnh thật, 19/117 ≈ 0.1624. Cột âm: 883 người, chỉ 1 bệnh — P(D | −) = 1/883 ≈ 0.0011, nên <em>âm tính thì yên tâm hơn nhiều so với dương tính thì lo</em>.</p>
<p>Đây cũng là lý do bác sĩ thường xét nghiệm <strong>lần hai</strong> khi lần một dương: sau lần dương thứ nhất, nhóm "dương tính" mới là nhóm có tỉ lệ bệnh 16% chứ không phải 2%. Python bên dưới tính tiếp (với giả định hai lần xét nghiệm độc lập có điều kiện — xem bẫy).</p>

<p><strong>Nếu… thì sao?</strong> Khung này cho thấy cần đổi gì để cải thiện: muốn PPV cao, hoặc làm bệnh phổ biến hơn trong nhóm được xét (chỉ xét nghiệm người có triệu chứng — tiền nghiệm cao hơn), hoặc tăng độ đặc hiệu (giảm dương giả). Tăng độ nhạy 95% lên 99.9% gần như không giúp gì (bạn sẽ thấy 0.1624 → 0.1694), vì phần xấu nằm ở 98 người khoẻ bị báo nhầm, không phải ở 1 người bị bỏ sót.</p>
<div class="callout ok"><strong>Mẹo thi.</strong> Đề trắc nghiệm có 4–5 phương án, mà tính tay Bayes dài. Chọn N sao cho các phép nhân ra số nguyên, điền bảng 2×2 trên nháp 20 giây, rồi chia hai số nguyên — nhanh và ít sai hơn thế vào công thức. Nhưng đề cho xác suất thập phân lẻ (0.23, 0.08…) thì dùng cây + công thức.</div>

<h3>5. Bayes nhiều giả thuyết: người "ít khả năng nhất" vẫn có thể thành nghi phạm số một</h3>
<p>Khi có 3 máy (hoặc 3 nhà cung cấp), cấu trúc y hệt: mỗi nhánh một tích P(E | B<sub>i</sub>)·P(B<sub>i</sub>), cộng lại làm mẫu số, chia ra từng hậu nghiệm. Ví dụ ở phần ✍ dưới: nhà cung cấp C chỉ giao 20% chip (tiền nghiệm thấp nhất) nhưng lỗi 4% (cao nhất) ⇒ biết chip lỗi, C trở thành nghi phạm số một (hậu nghiệm 0.4211, cao hơn A với 0.2632 dù A giao nhiều gấp 2.5 lần). Quy luật: <strong>hậu nghiệm tỉ lệ với (tiền nghiệm × độ khớp)</strong> — hai thứ nhân nhau, thiếu một thứ là sai.</p>
<p>Hai phép kiểm nhanh luôn nên làm: (1) các hậu nghiệm cộng lại <strong>bằng 1</strong>; (2) thứ tự các hậu nghiệm trùng thứ tự các tích P(E | B<sub>i</sub>)·P(B<sub>i</sub>) (vì cùng chia một mẫu số).</p>

<h3>6. Dạng đề: "biết sản phẩm lỗi, xác suất do máy B làm"</h3>
<p>Từ khoá tiếng Anh trong đề giúp bạn nhận ra Bayes ngay. Đề thật ở Phòng thi hay có dạng "A company has 2 machines… Given a randomly chosen widget was tested and found to be defective, what is the probability it was produced by the new machine?" (dạng, không chép số).</p>
<table>
  <thead><tr><th>Từ khoá trong đề (tiếng Anh)</th><th>Nghĩa</th><th>Dạng bài</th></tr></thead>
  <tbody>
    <tr><td><em>found to be defective, what is the probability it was produced by…</em></td><td>biết nó lỗi, xác suất do máy… làm</td><td><strong>Bayes</strong> — nguyên nhân từ kết quả</td></tr>
    <tr><td><em>given that the test is positive, the probability of disease</em></td><td>biết dương tính, xác suất bệnh</td><td><strong>Bayes</strong> (PPV)</td></tr>
    <tr><td><em>what proportion / what is the probability that a randomly selected item is defective</em></td><td>tỉ lệ / xác suất một sản phẩm bất kỳ lỗi</td><td><strong>Xác suất toàn phần</strong> (mẫu số của Bayes, KHÔNG phải Bayes)</td></tr>
    <tr><td><em>P(B | A) is given, find P(A | B)</em></td><td>cho P(B | A), tìm P(A | B)</td><td>Bayes; nếu đề cho sẵn P(B) thì khỏi tính toàn phần</td></tr>
    <tr><td><em>X times as many</em> (vd "3 times as many")</td><td>gấp k lần</td><td>tiền nghiệm theo tỉ số 1 : k ⇒ k/(k+1) và 1/(k+1)</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "gấp 3 lần" không phải "chiếm 3%".</strong> "Máy mới làm gấp 3 lần máy cũ" nghĩa tỉ số sản lượng 3 : 1 ⇒ máy mới 3/4 = 0.75, máy cũ 0.25. Nhiều bạn viết 0.3 và 0.1 (không cộng bằng 1). Tiền nghiệm luôn phải cộng bằng 1.</p></div>
<p>Các lỗi hay gặp, và đó cũng chính là phương án nhiễu của đề: (a) trả lời <strong>P(lỗi | máy B)</strong> — chính là tỉ lệ lỗi cho sẵn; (b) trả lời <strong>tiền nghiệm</strong> (tỉ lệ sản lượng); (c) chỉ lấy <strong>tử số</strong> P(lỗi ∩ B) mà quên chia; (d) chia cho <strong>tổng các tỉ lệ lỗi</strong> thay vì tổng các tích (quên nhân tiền nghiệm); (e) đề có phương án "None of the other choices is correct" (<em>không đáp án nào đúng</em>) — làm tròn sai chữ số thường dẫn tới chọn nhầm phương án này.</p>

<h3>7. Lọc thư rác nhập môn: Bayes với nhiều bằng chứng</h3>
<p>Bộ lọc thư rác Bayes (<em>spam filter</em>) là Bayes ở đúng dạng "hai giả thuyết": spam hay ham (thư thường, không rác). Trước hết tính cho <em>một từ</em>: gọi S = thư là spam. Biết 40% thư là spam (tiền nghiệm), từ "free" có trong 30% thư spam và 2% thư thường (số ví dụ, tự đặt). Thư chứa "free":</p>
<div class="formula"><span class="lbl">Bayes cho một từ trong bộ lọc thư rác</span>P(S | free) = P(free | S)·P(S) / [ P(free | S)·P(S) + P(free | S&#39;)·P(S&#39;) ]<br>= (0.30 × 0.40) / (0.30 × 0.40 + 0.02 × 0.60) = 0.12 / 0.132 ≈ 0.9091</div>
<p>Với nhiều từ, bộ lọc "ngây thơ" (<em>naive Bayes</em>) <strong>giả định</strong> các từ độc lập với nhau <em>khi đã biết loại thư</em> (độc lập có điều kiện — mở rộng của bài 2.6) để nhân độ khớp của từng từ lại:</p>
<div class="formula"><span class="lbl">Naive Bayes — nhiều từ w<sub>1</sub>, …, w<sub>m</sub> (ngoài giáo trình, dùng để minh hoạ)</span>P(S | w<sub>1</sub>…w<sub>m</sub>) = P(S)·∏ P(w<sub>j</sub> | S) / [ P(S)·∏ P(w<sub>j</sub> | S) + P(S&#39;)·∏ P(w<sub>j</sub> | S&#39;) ]</div>
<p>(∏ đọc là "pi hoa", nghĩa là <strong>nhân hết lại</strong>, như Σ là cộng hết lại.) Điều kiện: giả định độc lập chỉ là xấp xỉ — từ "free" và "winner" hay đi cùng nhau trong thư rác thật, nên con số bộ lọc ước lượng thường tự tin hơn thực tế; nhưng để <em>xếp hạng</em> thư thì vẫn chạy khá tốt. Python bên dưới tính: chỉ "free" → 0.9091; "free" + "winner" → 0.9950; "free" + "meeting" (từ của thư công việc) → 0.5714, tức hai bằng chứng ngược chiều kéo nhau lại.</p>
<p><strong>Lịch sử ngắn.</strong> Cách tiếp cận Bayes cho thư rác được phổ biến rộng rãi sau bài viết "A Plan for Spam" của Paul Graham năm 2002; từ đó bộ lọc kiểu này trở thành nền tảng của nhiều hộp thư.</p>
<p><strong>Góc kẻ xấu.</strong> Người gửi thư rác biết bộ lọc dựa vào từ nên chèn thêm nhiều từ vô hại ngẫu nhiên (đoạn văn trích từ tin tức, từ công việc như "meeting") vào thư để kéo hậu nghiệm xuống — kỹ thuật gọi là "đầu độc Bayes" (<em>Bayesian poisoning</em>). Cách phòng: bộ lọc cập nhật liên tục, dùng thêm tín hiệu ngoài nội dung (người gửi, đường dẫn) và chỉ xét các từ có sức phân biệt mạnh nhất.</p>
<p><strong>Liên hệ web thật.</strong> Cổng bình luận hoặc form liên hệ của cuongthai.com có thể gặp bình luận quảng cáo rác. Nếu (số giả định) 30% bình luận gửi tới là rác, bạn có thể tự dựng bộ lọc từ khoá đúng như bài toán trên.</p>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (dễ) — hai máy.</strong> <em>Đề:</em> Máy A làm 60% sản lượng, máy B làm 40%. Tỉ lệ lỗi của máy A là 2%, của máy B là 5%. Một sản phẩm được chọn ngẫu nhiên và <strong>biết là lỗi</strong>. Tính xác suất nó do máy B làm.</p>
<p><em>Nhận diện dạng:</em> "biết là lỗi, xác suất do máy B" ⇒ <strong>Bayes</strong> (hậu nghiệm). Gọi D = lỗi.</p>
<ol>
  <li>Tiền nghiệm: P(A) = 0.60, P(B) = 0.40. Độ khớp: P(D | A) = 0.02, P(D | B) = 0.05.</li>
  <li>Quy tắc nhân: P(D ∩ A) = 0.02 × 0.60 = 0.0120; P(D ∩ B) = 0.05 × 0.40 = 0.0200.</li>
  <li>Toàn phần (mẫu số): P(D) = 0.0120 + 0.0200 = 0.0320.</li>
  <li>Bayes: P(B | D) = 0.0200 / 0.0320 = 0.625.</li>
  <li>Kiểm: P(A | D) = 0.0120 / 0.0320 = 0.375; 0.375 + 0.625 = 1 ✓.</li>
</ol>
<p>Kết quả: <strong>P(B | D) = 0.6250</strong>. Kết luận: máy B chỉ làm 40% sản lượng nhưng gây ra 62.5% số sản phẩm lỗi, vì máy B lỗi nhiều gấp 2.5 lần. Bảng 1000 sản phẩm: A làm 600 (lỗi 12), B làm 400 (lỗi 20) ⇒ 20/32 = 0.625.</p>
<pre><code class="language-python">from fractions import Fraction as F

# Ví dụ 1 / Example 1: hai máy A, B / two machines A, B
P_A, P_B = F(60, 100), F(40, 100)          # tiền nghiệm: tỉ lệ sản lượng / prior: share of output
P_D_A, P_D_B = F(2, 100), F(5, 100)        # P(lỗi | máy) / P(defective | machine)

# Bước 1: quy tắc nhân / step 1: multiplication rule
joint_A = P_D_A * P_A                      # P(D giao A)
joint_B = P_D_B * P_B                      # P(D giao B)
print(f"P(D and A) = {float(joint_A):.4f}")
print(f"P(D and B) = {float(joint_B):.4f}")

# Bước 2: xác suất toàn phần / step 2: total probability
P_D = joint_A + joint_B
print(f"P(D) = {float(P_D):.4f}")

# Bước 3: Bayes
post_A = joint_A / P_D
post_B = joint_B / P_D
print(f"P(A | D) = {float(post_A):.4f}")
print(f"P(B | D) = {float(post_B):.4f}")
print("tong hai hau nghiem / sum of posteriors =", post_A + post_B)
print("phan so chinh xac / exact fraction P(B | D) =", post_B)

# Bảng tần số tự nhiên: 1000 sản phẩm / natural-frequency table: 1000 items
n = 1000
nA, nB = int(n * P_A), int(n * P_B)
dA, dB = int(nA * P_D_A), int(nB * P_D_B)
print(f"May A: {nA} san pham, {dA} loi")
print(f"May B: {nB} san pham, {dB} loi")
print(f"Tong loi = {dA + dB}; trong do tu may B = {dB}; ti le = {dB}/{dA + dB} = {dB / (dA + dB):.4f}")</code></pre>
<div class="out">P(D and A) = 0.0120
P(D and B) = 0.0200
P(D) = 0.0320
P(A | D) = 0.3750
P(B | D) = 0.6250
tong hai hau nghiem / sum of posteriors = 1
phan so chinh xac / exact fraction P(B | D) = 5/8
May A: 600 san pham, 12 loi
May B: 400 san pham, 20 loi
Tong loi = 32; trong do tu may B = 20; ti le = 20/32 = 0.6250</div>

<p><strong>Ví dụ 2 (vừa) — xét nghiệm.</strong> <em>Đề:</em> Một bệnh có tỉ lệ mắc 2% trong nhóm đang xét. Xét nghiệm có độ nhạy 95% và độ đặc hiệu 90%. Một người được chọn ngẫu nhiên có kết quả <strong>dương tính</strong>. Tính xác suất người đó thật sự bệnh.</p>
<p><em>Nhận diện dạng:</em> "given the test is positive, probability of disease" ⇒ Bayes, PPV. Trước khi tính, <strong>đổi lời đề thành ký hiệu</strong>: P(D) = 0.02; P(+ | D) = 0.95; độ đặc hiệu 0.90 nghĩa P(− | D&#39;) = 0.90 ⇒ P(+ | D&#39;) = 0.10.</p>
<ol>
  <li>Dương thật: P(+ ∩ D) = 0.95 × 0.02 = 0.0190.</li>
  <li>Dương giả: P(+ ∩ D&#39;) = 0.10 × 0.98 = 0.0980.</li>
  <li>P(+) = 0.0190 + 0.0980 = 0.1170.</li>
  <li>P(D | +) = 0.0190 / 0.1170 ≈ 0.1624.</li>
  <li>Bảng 1000 người: 20 bệnh → 19 dương; 980 khoẻ → 98 dương giả; 19 / (19 + 98) = 19/117 ≈ 0.1624.</li>
</ol>
<p>Kết quả: <strong>P(D | +) ≈ 0.1624</strong>. Kết luận bằng lời: dương tính chỉ nâng khả năng bệnh từ 2% lên khoảng 16%. Cũng tính được P(D | −) ≈ 0.0011: kết quả âm gần như loại trừ bệnh.</p>
<pre><code class="language-python"># Ví dụ 2 / Example 2: xét nghiệm / diagnostic test
prev = 0.02      # tỉ lệ mắc P(D) / prevalence
sens = 0.95      # độ nhạy P(+ | D) / sensitivity
spec = 0.90      # độ đặc hiệu P(- | không bệnh) / specificity

def test(prev, sens, spec):
    tp = sens * prev                 # P(+ giao D) / true positive
    fp = (1 - spec) * (1 - prev)     # P(+ giao D') / false positive
    fn = (1 - sens) * prev           # P(- giao D) / false negative
    tn = spec * (1 - prev)           # P(- giao D') / true negative
    ppv = tp / (tp + fp)             # P(D | +)
    npv = tn / (tn + fn)             # P(D' | -)
    return tp, fp, fn, tn, ppv, npv

tp, fp, fn, tn, ppv, npv = test(prev, sens, spec)
print(f"P(+) = {tp + fp:.4f}")
print(f"P(D | +) = {ppv:.4f}")
print(f"P(D' | -) = {npv:.4f}")
print(f"P(D | -) = {1 - npv:.4f}")

# Bảng 1000 người / table of 1000 people
N = 1000
sick = round(N * prev)
healthy = N - sick
tp_n = round(sick * sens)
fp_n = round(healthy * (1 - spec))
print(f"{N} nguoi: {sick} benh, {healthy} khoe")
print(f"Trong {sick} nguoi benh: {tp_n} duong tinh, {sick - tp_n} am tinh")
print(f"Trong {healthy} nguoi khoe: {fp_n} duong tinh (gia), {healthy - fp_n} am tinh")
print(f"Tong duong tinh = {tp_n + fp_n}; that su benh = {tp_n}; ti le = {tp_n}/{tp_n + fp_n} = {tp_n / (tp_n + fp_n):.4f}")

# Nếu... thì sao? / What if...?
print("--- what if ---")
print(f"Ti le mac 20%:   P(D | +) = {test(0.20, sens, spec)[4]:.4f}")
print(f"Do dac hieu 99%: P(D | +) = {test(prev, sens, 0.99)[4]:.4f}")
print(f"Do nhay 99.9%:   P(D | +) = {test(prev, 0.999, spec)[4]:.4f}")</code></pre>
<div class="out">P(+) = 0.1170
P(D | +) = 0.1624
P(D' | -) = 0.9989
P(D | -) = 0.0011
1000 nguoi: 20 benh, 980 khoe
Trong 20 nguoi benh: 19 duong tinh, 1 am tinh
Trong 980 nguoi khoe: 98 duong tinh (gia), 882 am tinh
Tong duong tinh = 117; that su benh = 19; ti le = 19/117 = 0.1624
--- what if ---
Ti le mac 20%:   P(D | +) = 0.7037
Do dac hieu 99%: P(D | +) = 0.6597
Do nhay 99.9%:   P(D | +) = 0.1694</div>

<p><strong>Ví dụ 3 (khó, ngang đề FE) — nhiều giả thuyết, "gấp k lần", và đề cho sẵn P(B).</strong></p>
<p><em>3a. Đề:</em> Ba nhà cung cấp A, B, C giao lần lượt 50%, 30%, 20% số chip; tỉ lệ chip lỗi tương ứng 1%, 2%, 4%. Một chip lỗi được chọn ngẫu nhiên. Tính xác suất nó đến từ mỗi nhà cung cấp.</p>
<ol>
  <li>Các tích: A: 0.50 × 0.01 = 0.0050; B: 0.30 × 0.02 = 0.0060; C: 0.20 × 0.04 = 0.0080.</li>
  <li>P(lỗi) = 0.0050 + 0.0060 + 0.0080 = 0.0190.</li>
  <li>Hậu nghiệm: A: 0.0050 / 0.0190 ≈ 0.2632; B: 0.0060 / 0.0190 ≈ 0.3158; C: 0.0080 / 0.0190 ≈ 0.4211. Cộng: 1 ✓.</li>
</ol>
<p><em>3b. Đề kiểu thi thật:</em> Một xưởng có máy cũ lỗi 15% và máy mới lỗi 6%. Máy mới làm gấp <strong>4 lần</strong> máy cũ. Biết một sản phẩm chọn ngẫu nhiên là lỗi, tính xác suất do máy mới làm.</p>
<ol>
  <li>"Gấp 4 lần" ⇒ tỉ số 4 : 1 ⇒ P(mới) = 4/5 = 0.8; P(cũ) = 0.2.</li>
  <li>Tích: mới: 0.8 × 0.06 = 0.048; cũ: 0.2 × 0.15 = 0.030.</li>
  <li>P(lỗi) = 0.048 + 0.030 = 0.078; P(mới | lỗi) = 0.048 / 0.078 ≈ 0.6154.</li>
</ol>
<p><em>3c. Đề cho sẵn P(B):</em> 80% sinh viên đi học đủ; trong nhóm đi học đủ, 90% đậu; tính chung 75% sinh viên đậu. Biết một sinh viên đã đậu, xác suất bạn ấy đi học đủ? Ở đây đề cho luôn P(đậu) = 0.75 nên <strong>không cần xác suất toàn phần</strong>: P(đi học | đậu) = 0.9 × 0.8 / 0.75 = 0.72 / 0.75 = 0.96.</p>
<p>Kết quả: <strong>3a: C ≈ 0.4211 · 3b: ≈ 0.6154 · 3c: 0.9600</strong>. Kết luận: ở 3a, nhà cung cấp C giao ít nhất nhưng có xác suất cao nhất là "thủ phạm"; ở 3b, lỗi sai thường gặp là trả lời 0.06 hoặc 0.2857 (= 0.06 / (0.06 + 0.15), quên tiền nghiệm) — Python in cả hai lỗi để bạn nhận ra.</p>
<pre><code class="language-python"># Bayes nhiều giả thuyết / Bayes with many hypotheses
def posterior(priors, likes):
    joint = [p * l for p, l in zip(priors, likes)]   # P(Hi) * P(E | Hi)
    total = sum(joint)                               # xác suất toàn phần / total probability
    return total, [j / total for j in joint]

# Ví dụ 3a: ba nhà cung cấp chip / three chip suppliers
names = ["A", "B", "C"]
priors = [0.50, 0.30, 0.20]       # tỉ lệ cung cấp / share of supply
likes = [0.01, 0.02, 0.04]        # P(lỗi | nhà cung cấp) / P(defective | supplier)
total, post = posterior(priors, likes)
print(f"P(defective) = {total:.4f}")
for n, p, q in zip(names, priors, post):
    print(f"supplier {n}: prior {p:.2f} -&gt; posterior {q:.4f}")
print("sum of posteriors =", round(sum(post), 10))

# Ví dụ 3b: máy cũ / máy mới (kiểu đề thi) / old vs new machine (exam style)
# máy mới làm gấp 4 lần máy cũ =&gt; 0.8 và 0.2 / new machine makes 4 times as many
priors = [0.2, 0.8]               # cũ, mới / old, new
likes = [0.15, 0.06]              # tỉ lệ lỗi / defect rates
total, post = posterior(priors, likes)
print(f"P(defective) = {total:.4f}")
print(f"P(old | defective) = {post[0]:.4f}")
print(f"P(new | defective) = {post[1]:.4f}")
# Lỗi hay gặp: lấy luôn tỉ lệ lỗi làm đáp số / common mistakes
print(f"mistake 1 (answer = P(defective | new)): {0.06:.4f}")
print(f"mistake 2 (forget the prior, 0.06/(0.06+0.15)): {0.06 / (0.06 + 0.15):.4f}")
print(f"mistake 3 (answer = P(new and defective)): {0.8 * 0.06:.4f}")

# Ví dụ 3c: đề cho sẵn P(B), không cần xác suất toàn phần / P(B) is given
# P(đậu | đi học đủ) = 0.9, P(đi học đủ) = 0.8, P(đậu) = 0.75
p_pass_given_att, p_att, p_pass = 0.9, 0.8, 0.75
print(f"P(attended | passed) = {p_pass_given_att * p_att / p_pass:.4f}")</code></pre>
<div class="out">P(defective) = 0.0190
supplier A: prior 0.50 -&gt; posterior 0.2632
supplier B: prior 0.30 -&gt; posterior 0.3158
supplier C: prior 0.20 -&gt; posterior 0.4211
sum of posteriors = 1.0
P(defective) = 0.0780
P(old | defective) = 0.3846
P(new | defective) = 0.6154
mistake 1 (answer = P(defective | new)): 0.0600
mistake 2 (forget the prior, 0.06/(0.06+0.15)): 0.2857
mistake 3 (answer = P(new and defective)): 0.0480
P(attended | passed) = 0.9600</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Hai chương trình dưới đây không chỉ kiểm công thức mà cho bạn <strong>thấy</strong> Bayes. Lưu thành tệp (ví dụ <code>04-mo-phong.py</code>), chạy <code>python3 04-mo-phong.py</code> (Mac) hoặc <code>py 04-mo-phong.py</code> (Windows). Chương trình 1 mô phỏng 500000 người: mỗi người bệnh với xác suất 0.02, rồi xét nghiệm theo độ nhạy/độ đặc hiệu; chỉ đếm những người dương tính và xem bao nhiêu phần bệnh thật. Có <code>random.seed(291)</code> để mỗi lần chạy ra cùng kết quả.</p>
<pre><code class="language-python">import random

random.seed(291)

# Mô phỏng 500000 người / simulate 500000 people
prev, sens, spec = 0.02, 0.95, 0.90
N = 500000
pos = 0
pos_sick = 0
for _ in range(N):
    sick = random.random() &lt; prev
    if sick:
        positive = random.random() &lt; sens        # dương tính thật / true positive
    else:
        positive = random.random() &lt; 1 - spec    # dương tính giả / false positive
    if positive:
        pos += 1
        if sick:
            pos_sick += 1
print(f"So nguoi duong tinh: {pos} / {N}")
print(f"Trong do that su benh: {pos_sick}")
print(f"Mo phong P(D | +) = {pos_sick / pos:.4f}   (ly thuyet 0.1624)")

# Quét tỉ lệ mắc: sens 0.99, spec 0.95 / sweep over prevalence
print("prevalence   P(D | +)")
for prev in [0.001, 0.01, 0.05, 0.10, 0.30, 0.50]:
    tp = 0.99 * prev
    fp = 0.05 * (1 - prev)
    print(f"{prev:&lt;12} {tp / (tp + fp):.4f}")

# Hai lần xét nghiệm dương liên tiếp (độc lập có điều kiện) / two positive tests in a row
prior = 0.02
for k in (1, 2, 3):
    num = 0.95 * prior
    prior = num / (num + 0.10 * (1 - prior))      # hậu nghiệm này thành tiền nghiệm mới
    print(f"after positive test #{k}: P(D) = {prior:.4f}")</code></pre>
<div class="out">So nguoi duong tinh: 58311 / 500000
Trong do that su benh: 9653
Mo phong P(D | +) = 0.1655   (ly thuyet 0.1624)
prevalence   P(D | +)
0.001        0.0194
0.01         0.1667
0.05         0.5103
0.1          0.6875
0.3          0.8946
0.5          0.9519
after positive test #1: P(D) = 0.1624
after positive test #2: P(D) = 0.6481
after positive test #3: P(D) = 0.9459</div>
<p>Đọc output: (1) mô phỏng cho 0.1655, lý thuyết 0.1624 — lệch nhỏ do ngẫu nhiên (khoảng 58000 người dương, sai số vài phần nghìn), đổi seed là số đổi nhẹ nhưng luôn quanh 0.16: <strong>cả "16%" lẫn cảm giác "tôi dương tính nghĩa là chắc bệnh" đều thấy được bằng mắt</strong>. (2) Bảng quét: cùng một xét nghiệm tốt (độ nhạy 0.99, độ đặc hiệu 0.95), nhưng tỉ lệ mắc 0.001 cho PPV chỉ 0.0194, còn tỉ lệ mắc 0.5 cho 0.9519 — <strong>tỉ lệ nền quyết định gần hết</strong>. (3) Dương tính lần hai và lần ba nâng xác suất lên 0.6481 rồi 0.9459: mỗi bằng chứng mới biến hậu nghiệm cũ thành tiền nghiệm mới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhân liên tiếp chỉ đúng khi các lần xét nghiệm độc lập có điều kiện.</strong> Phép cập nhật ở lần hai, lần ba giả định sai số của các lần xét nghiệm là độc lập khi đã biết người đó bệnh hay không. Nếu cùng một chất cản trở làm <em>mọi</em> lần đều dương giả, giả định vỡ và kết quả quá lạc quan. Với đề thi: chỉ cập nhật tiếp khi đề nói rõ "độc lập".</p></div>
<p>Chương trình 2: bộ lọc thư rác nhỏ (naive Bayes) với 3 từ.</p>
<pre><code class="language-python"># Lọc thư rác Bayes ngây thơ / naive Bayes spam filter
prior_spam = 0.40
p_word = {                      # P(từ có trong thư | loại) / P(word present | class)
    "free":    (0.30, 0.02),    # (spam, ham)
    "winner":  (0.10, 0.005),
    "meeting": (0.02, 0.15),
}

def p_spam(words, prior=prior_spam):
    s = prior
    h = 1 - prior
    for w in words:
        s *= p_word[w][0]
        h *= p_word[w][1]
    return s / (s + h)

for words in (["free"], ["free", "winner"], ["free", "meeting"], ["meeting"]):
    print(f"{' + '.join(words):&lt;16} P(spam | words) = {p_spam(words):.4f}")

print("--- vai tro cua tien nghiem / role of the prior (word: free) ---")
for pr in (0.05, 0.40, 0.90):
    print(f"prior spam {pr:.2f} -&gt; P(spam | free) = {p_spam(['free'], pr):.4f}")</code></pre>
<div class="out">free             P(spam | words) = 0.9091
free + winner    P(spam | words) = 0.9950
free + meeting   P(spam | words) = 0.5714
meeting          P(spam | words) = 0.0816
--- vai tro cua tien nghiem / role of the prior (word: free) ---
prior spam 0.05 -&gt; P(spam | free) = 0.4412
prior spam 0.40 -&gt; P(spam | free) = 0.9091
prior spam 0.90 -&gt; P(spam | free) = 0.9926</div>
<p>Đọc output: tiền nghiệm đổi thì kết luận đổi — cùng một chữ "free", nếu chỉ 5% thư là spam thì P(spam | free) = 0.4412 (dưới 50%!), còn nếu 90% thư là spam thì 0.9926. Đó là lý do bộ lọc thật huấn luyện lại theo hộp thư của <em>từng người dùng</em>.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE (từ Phòng thi, nói định tính):</strong></p>
<ul>
  <li><strong>"Biết lỗi, tìm máy"</strong> — hai máy (hoặc nhà cung cấp), cho tỉ lệ sản lượng và tỉ lệ lỗi, hỏi xác suất do máy nào. Dạng hay gặp nhất; thường có thêm "gấp k lần". Phương án nhiễu: tỉ lệ lỗi, tiền nghiệm, tử số chưa chia.</li>
  <li><strong>Lật điều kiện với P(B) cho sẵn</strong> — "tỉ lệ có thu nhập cao nếu có 2 xe, biết tỉ lệ có 2 xe nếu thu nhập cao…" — dạng này không cần toàn phần.</li>
  <li><strong>Xác suất toàn phần đơn thuần</strong> (cùng mạch, khác dạng) — "tỉ lệ kết nối hỏng trong thời hạn bảo hành" — chỉ tính mẫu số.</li>
  <li>Câu xét nghiệm/y khoa ít gặp hơn nhưng nằm trong tầm đề; đọc kỹ để phân biệt độ nhạy, độ đặc hiệu.</li>
</ul>
<p><strong>(b) Năm câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm bằng <code>06-de.py</code>, in ra ngay dưới):</p>
<p><strong>Câu 1.</strong> Một nhà máy có hai máy: máy 1 làm 70% sản phẩm với tỉ lệ lỗi 3%; máy 2 làm 30% với tỉ lệ lỗi 8%. Một sản phẩm chọn ngẫu nhiên được kiểm và <em>found to be defective</em>. Xác suất nó do máy 2 làm là:<br>A. 0.0800 &nbsp; B. 0.5333 &nbsp; C. 0.0240 &nbsp; D. 0.2182</p>
<p><em>Đáp án: B.</em> Tích máy 1: 0.70 × 0.03 = 0.021; máy 2: 0.30 × 0.08 = 0.024; tổng 0.045; 0.024 / 0.045 ≈ 0.5333. <em>Vì sao nhiễu hấp dẫn:</em> A là P(lỗi | máy 2) — đúng là con số có sẵn trong đề; C là tử số quên chia; D = 0.024 / (0.03 + 0.08) chia cho tổng tỉ lệ lỗi, quên nhân tiền nghiệm.</p>
<p><strong>Câu 2.</strong> Tỉ lệ mắc một bệnh là 0.5%; xét nghiệm có độ nhạy 98% và độ đặc hiệu 96%. Một người dương tính. Xác suất người đó bệnh (làm tròn 4 chữ số thập phân):<br>A. 0.9800 &nbsp; B. 0.0049 &nbsp; C. 0.1231 &nbsp; D. 0.1096</p>
<p><em>Đáp án: D.</em> Dương thật 0.005 × 0.98 = 0.0049; dương giả 0.995 × 0.04 = 0.0398; 0.0049 / (0.0049 + 0.0398) = 0.0049 / 0.0447 ≈ 0.1096. <em>Nhiễu:</em> A là độ nhạy (nhầm chiều điều kiện); B là tử số; C = 0.0049 / 0.0398 là <em>tỉ số</em> (odds) chứ chưa phải xác suất — quên cộng tử vào mẫu.</p>
<p><strong>Câu 3.</strong> Ba nhà cung cấp A, B, C giao 45%, 35%, 20% số linh kiện, tỉ lệ lỗi 2%, 3%, 5%. Một linh kiện lỗi được chọn ngẫu nhiên. Xác suất nó từ nhà cung cấp B:<br>A. 0.3559 &nbsp; B. 0.3500 &nbsp; C. 0.0300 &nbsp; D. 0.3390</p>
<p><em>Đáp án: A.</em> Tích: 0.009; 0.0105; 0.010; tổng 0.0295; 0.0105 / 0.0295 ≈ 0.3559. <em>Nhiễu:</em> B là tiền nghiệm của B (0.35 gần 0.3559 nên dễ chọn nhầm); C là P(lỗi | B); D là hậu nghiệm của C.</p>
<p><strong>Câu 4.</strong> Tỉ lệ mắc 4%, độ nhạy 90%, độ đặc hiệu 95%. Một người <em>âm tính</em>. Xác suất người đó <em>vẫn bệnh</em>:<br>A. 0.1000 &nbsp; B. 0.0400 &nbsp; C. 0.0044 &nbsp; D. 0.9956</p>
<p><em>Đáp án: C.</em> Âm giả: 0.04 × 0.10 = 0.0040; âm thật: 0.96 × 0.95 = 0.9120; 0.0040 / 0.9160 ≈ 0.0044. <em>Nhiễu:</em> A = P(− | D) = 1 − độ nhạy; B là tiền nghiệm; D = P(không bệnh | âm), là phần bù của đáp số.</p>
<p><strong>Câu 5.</strong> 30% email là thư rác; từ "free" xuất hiện trong 60% thư rác và 5% thư thường. Email chứa "free" là thư rác với xác suất:<br>A. 0.6000 &nbsp; B. 0.8372 &nbsp; C. 0.7826 &nbsp; D. 0.1800</p>
<p><em>Đáp án: B.</em> Spam: 0.30 × 0.60 = 0.18; thường: 0.70 × 0.05 = 0.035; 0.18 / 0.215 ≈ 0.8372. <em>Nhiễu:</em> A là P(free | spam); C = 0.18 / (0.18 + 0.05) quên nhân 0.70 ở nhánh thư thường; D là tử số.</p>
<pre><code class="language-python">def show(title, options, correct):
    print(title)
    for letter, (label, value) in zip("ABCD", options):
        mark = "  &lt;-- dung / correct" if letter == correct else ""
        print(f"  {letter}. {value:.4f}  ({label}){mark}")

# Câu 1 / Q1: máy 1 làm 70% lỗi 3%, máy 2 làm 30% lỗi 8%; biết lỗi, P(máy 2)?
j1, j2 = 0.70 * 0.03, 0.30 * 0.08
q1 = j2 / (j1 + j2)
show("Q1  P(machine 2 | defective)", [
    ("P(D | M2), nham chieu / reversed", 0.08),
    ("dap an dung / right", q1),
    ("tu so, quen chia / numerator only", j2),
    ("chia cho tong ti le loi / divided by sum of rates", j2 / (0.03 + 0.08)),
], "B")

# Câu 2 / Q2: tỉ lệ mắc 0.5%, độ nhạy 98%, độ đặc hiệu 96%; P(D | +)?
tp, fp = 0.005 * 0.98, 0.995 * 0.04
q2 = tp / (tp + fp)
show("Q2  P(D | +)", [
    ("do nhay / sensitivity", 0.98),
    ("P(D and +), quen chia / joint only", tp),
    ("ti so tp/fp, khong phai xac suat / odds, not probability", tp / fp),
    ("dap an dung / right", q2),
], "D")

# Câu 3 / Q3: ba nhà cung cấp 45%, 35%, 20%; lỗi 2%, 3%, 5%; P(B | lỗi)?
pr = [0.45, 0.35, 0.20]
li = [0.02, 0.03, 0.05]
joint = [p * l for p, l in zip(pr, li)]
tot = sum(joint)
post = [j / tot for j in joint]
print("Q3  P(defective) =", round(tot, 4), " posteriors =", [round(x, 4) for x in post])
show("Q3  P(B | defective)", [
    ("dap an dung / right", post[1]),
    ("tien nghiem / prior", 0.35),
    ("P(D | B), nham chieu / reversed", 0.03),
    ("hau nghiem cua C / posterior of C", post[2]),
], "A")

# Câu 4 / Q4: prev 4%, độ nhạy 90%, độ đặc hiệu 95%; P(bệnh | âm tính)?
a = 0.04 * (1 - 0.90)
b = 0.96 * 0.95
q4 = a / (a + b)
show("Q4  P(D | negative)", [
    ("P(- | D) = 1 - do nhay", 0.10),
    ("tien nghiem / prior", 0.04),
    ("dap an dung / right", q4),
    ("P(khong benh | am tinh)", 1 - q4),
], "C")

# Câu 5 / Q5: thư rác 30%; "free" có trong 60% thư rác, 5% thư thường
s, h = 0.30 * 0.60, 0.70 * 0.05
q5 = s / (s + h)
show("Q5  P(spam | free)", [
    ("P(free | spam), nham chieu / reversed", 0.60),
    ("dap an dung / right", q5),
    ("quen nhan P(ham) = 0.7 / forgot weight 0.7", 0.18 / (0.18 + 0.05)),
    ("P(spam and free)", s),
], "B")</code></pre>
<div class="out">Q1  P(machine 2 | defective)
  A. 0.0800  (P(D | M2), nham chieu / reversed)
  B. 0.5333  (dap an dung / right)  &lt;-- dung / correct
  C. 0.0240  (tu so, quen chia / numerator only)
  D. 0.2182  (chia cho tong ti le loi / divided by sum of rates)
Q2  P(D | +)
  A. 0.9800  (do nhay / sensitivity)
  B. 0.0049  (P(D and +), quen chia / joint only)
  C. 0.1231  (ti so tp/fp, khong phai xac suat / odds, not probability)
  D. 0.1096  (dap an dung / right)  &lt;-- dung / correct
Q3  P(defective) = 0.0295  posteriors = [0.3051, 0.3559, 0.339]
Q3  P(B | defective)
  A. 0.3559  (dap an dung / right)  &lt;-- dung / correct
  B. 0.3500  (tien nghiem / prior)
  C. 0.0300  (P(D | B), nham chieu / reversed)
  D. 0.3390  (hau nghiem cua C / posterior of C)
Q4  P(D | negative)
  A. 0.1000  (P(- | D) = 1 - do nhay)
  B. 0.0400  (tien nghiem / prior)
  C. 0.0044  (dap an dung / right)  &lt;-- dung / correct
  D. 0.9956  (P(khong benh | am tinh))
Q5  P(spam | free)
  A. 0.6000  (P(free | spam), nham chieu / reversed)
  B. 0.8372  (dap an dung / right)  &lt;-- dung / correct
  C. 0.7826  (quen nhan P(ham) = 0.7 / forgot weight 0.7)
  D. 0.1800  (P(spam and free))</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm đáp số.</strong> (1) Mọi hậu nghiệm nằm trong [0, 1] và cộng lại bằng 1 — đáp số lớn hơn 1 hoặc âm là sai ngay. (2) Hậu nghiệm ≥ tử số (vì mẫu số ≥ tử số): nếu đáp số nhỏ hơn P(E ∩ B) thì bạn chưa chia đúng. (3) Ước lượng độ lớn: nếu tỉ lệ nền rất nhỏ và độ đặc hiệu không cực cao, đáp số PPV phải <em>nhỏ</em> — đáp số 0.95 là đáng ngờ. (4) Đổi lời đề sang ký hiệu trước khi tính; ghi rõ "P(… | …)" cái nào cho, cái nào cần tìm. (5) Làm tròn ở bước cuối, giữ nhiều chữ số ở bước giữa; nếu đáp số lệch chữ số cuối so với phương án, thử tính lại không làm tròn trung gian.</p>
<p><strong>(d) Bẫy hay sai:</strong> nhầm chiều điều kiện; quên tiền nghiệm; mẫu số chỉ là một nhánh; "gấp k lần" thành k%; nhầm "độ đặc hiệu" với tỉ lệ dương giả (phải lấy 1 trừ); cập nhật liên tiếp khi các lần xét nghiệm không độc lập.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cảnh báo giám sát (alerting).</strong> Hệ thống giám sát phát hiện sự cố đúng 99%, nhưng chỉ cảnh báo nhầm 5%. Sự cố thật hiếm (giả sử 1 trên 1000 lần kiểm tra — số giả định). Hậu nghiệm: nếu chuông reo, xác suất đó là sự cố thật chỉ cỡ 2% — phần lớn cảnh báo là báo nhầm, kỹ sư trực (on-call) bị "mỏi cảnh báo" rồi bỏ qua cảnh báo thật. Đó chính là bài xét nghiệm của chúng ta. Giải pháp: giảm báo nhầm (tăng độ đặc hiệu) quan trọng hơn tăng độ nhạy. Công cụ thật: Prometheus/Grafana alert, nhưng phép tính chỉ cần Excel hoặc Python như trên.</li>
  <li><strong>Phát hiện xâm nhập và gian lận.</strong> Cùng một logic: tỉ lệ nền của tấn công rất thấp so với lưu lượng bình thường nên bộ phát hiện xâm nhập phải có tỉ lệ báo nhầm cực thấp mới dùng được — một bài báo của Stefan Axelsson (năm 2000) bàn chính chuyện này, dưới tên "base-rate fallacy" trong phát hiện xâm nhập.</li>
  <li><strong>Lọc rác bình luận / email</strong> với Python hoặc dịch vụ có sẵn: chính là phần 7. Truy vấn SQL đếm số thư spam/ham theo từng từ chính là bảng P(từ | loại).</li>
  <li><strong>Phân tích log lỗi / nhà cung cấp linh kiện.</strong> "Lỗi 5xx này đến từ dịch vụ nào trong ba dịch vụ?" cho tỉ lệ lưu lượng (tiền nghiệm) và tỉ lệ lỗi từng dịch vụ (độ khớp) — chính xác ví dụ 3a.</li>
</ul>
<p>Phần nền xác suất có điều kiện và Bayes cũng có trong khoá /courses: <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML bài 8.3 — Định lý Bayes và cái bẫy tỉ lệ nền</a>. Muốn đi tiếp sang suy luận Bayes trên dữ liệu: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-7-1-tu-duy-bayes">Statistics &amp; Data Science bài 7.1 — Tư duy Bayes</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Hệ thống phát hiện gian lận đúng 99%, vậy giao dịch bị gắn cờ có 99% là gian lận không?"</strong> — Không. "Đúng 99%" thường là độ nhạy hoặc độ chính xác chung; xác suất giao dịch bị gắn cờ thật sự gian lận (PPV) phụ thuộc tỉ lệ gian lận nền và tỉ lệ báo nhầm. Gian lận hiếm ⇒ phần lớn cờ là báo nhầm. Cách trả lời tốt: nêu công thức hoặc dùng bảng 10000 giao dịch.</li>
  <li><strong>"Giải thích Bayes cho người không học toán."</strong> — "Niềm tin trước đó nhân với độ ăn khớp của bằng chứng, rồi chuẩn hoá cho cộng bằng 1" + ví dụ chuông báo cháy.</li>
  <li><strong>"Naive Bayes ngây thơ ở chỗ nào, vì sao vẫn dùng?"</strong> — Giả định các đặc trưng độc lập có điều kiện (thường sai) nên xác suất đầu ra không chuẩn, nhưng xếp hạng vẫn tốt, huấn luyện chỉ là đếm nên rất nhanh.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Dạng odds (tỉ số cược).</strong> Định nghĩa odds = P / (1 − P). Bayes viết lại đẹp: <em>odds hậu nghiệm = odds tiền nghiệm × tỉ số khả dĩ</em> (<em>likelihood ratio</em>), với tỉ số khả dĩ dương LR+ = độ nhạy / (1 − độ đặc hiệu). Ở ví dụ 2: odds tiền nghiệm = 0.02 / 0.98 ≈ 0.0204; LR+ = 0.95 / 0.10 = 9.5; odds hậu nghiệm = 0.0204 × 9.5 ≈ 0.1939 ⇒ xác suất = 0.1939 / 1.1939 ≈ 0.1624 — cùng đáp số. Mỗi xét nghiệm dương độc lập chỉ việc nhân thêm 9.5.</p>
<p><strong>Ngụy biện của công tố viên (<em>prosecutor's fallacy</em>) — sự cố thật.</strong> Nhầm P(bằng chứng | vô tội) với P(vô tội | bằng chứng) là một dạng lỗi lập luận xác suất từng gây tranh cãi trong vụ án Sally Clark ở Anh: bà bị kết án năm 1999 khi toà nghe một con số xác suất bị chỉ trích là sai về thống kê; Hội Thống kê Hoàng gia Anh (Royal Statistical Society) ra tuyên bố năm 2001 chỉ ra các lỗi lập luận xác suất kiểu này, và bản án bị huỷ ở lần phúc thẩm năm 2003. Ví dụ tính tay đơn giản hoá (số đặt ra, giả định thủ phạm nằm trong 1000000 người và không còn bằng chứng nào khác): một dấu vết khớp với 1 phần 1000 người vô tội ⇒ khoảng 1000 người vô tội cũng khớp, cộng 1 thủ phạm ⇒ P(có tội | khớp) chỉ ≈ 0.001, không phải 0.999.</p>
<pre><code class="language-python"># ★ Dạng odds (tỉ số cược) của Bayes / odds form of Bayes
prev, sens, spec = 0.02, 0.95, 0.90
prior_odds = prev / (1 - prev)             # odds trước xét nghiệm / odds before the test
lr_pos = sens / (1 - spec)                 # tỉ số khả dĩ dương / positive likelihood ratio
post_odds = prior_odds * lr_pos            # odds sau xét nghiệm / odds after the test
post_prob = post_odds / (1 + post_odds)    # đổi odds về xác suất / odds -&gt; probability
print(f"prior odds = {prior_odds:.4f}")
print(f"LR+ = sens / (1 - spec) = {lr_pos:.1f}")
print(f"posterior odds = {post_odds:.4f}")
print(f"P(D | +) = {post_prob:.4f}")

# Ngụy biện của công tố viên / prosecutor's fallacy
# P(bằng chứng | vô tội) = 1/1000 KHÔNG bằng P(vô tội | bằng chứng)
# P(evidence | innocent) = 1/1000 is NOT P(innocent | evidence)
population = 1000000
innocent_match = population // 1000        # 1000 người vô tội cũng khớp / innocent people who match
guilty_match = 1                           # 1 thủ phạm thật khớp / the one real culprit matches
print(f"{innocent_match + guilty_match} nguoi khop bang chung, chi {guilty_match} la thu pham")
print(f"P(guilty | match) = {guilty_match / (innocent_match + guilty_match):.4f}")
print(f"P(innocent | match) = {innocent_match / (innocent_match + guilty_match):.4f}")</code></pre>
<div class="out">prior odds = 0.0204
LR+ = sens / (1 - spec) = 9.5
posterior odds = 0.1939
P(D | +) = 0.1624
1001 nguoi khop bang chung, chi 1 la thu pham
P(guilty | match) = 0.0010
P(innocent | match) = 0.9990</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Tình huống: một bệnh có tỉ lệ mắc 1%; xét nghiệm có độ nhạy 90% và độ đặc hiệu 95%. Một người dương tính. Tính P(bệnh | dương) — <strong>tính tay trên giấy trước</strong>.</li>
  <li>Dựng bảng 10000 người: bao nhiêu bệnh, bao nhiêu khoẻ, bao nhiêu dương thật, bao nhiêu dương giả?</li>
  <li>Dự đoán trước khi chạy: đáp số nhỏ hơn 0.5 hay lớn hơn 0.5? Vì sao?</li>
  <li>Chạy chương trình dưới đây (lưu thành <code>07-thuc-hanh.py</code>) và đối chiếu.</li>
  <li>Thử đổi tỉ lệ mắc lên 10% trong chương trình; tự giải thích vì sao đáp số tăng.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn ra đúng 90 dương thật, 495 dương giả và P(D | +) = 90/585 ≈ 0.1538, khớp hai dòng cuối của output.</p></div>
<pre><code class="language-python"># Thực hành / practice: tỉ lệ mắc 1%, độ nhạy 90%, độ đặc hiệu 95%
prev, sens, spec = 0.01, 0.90, 0.95
N = 10000
sick = round(N * prev)
healthy = N - sick
tp = round(sick * sens)
fp = round(healthy * (1 - spec))
print(f"{N} nguoi: {sick} benh, {healthy} khoe")
print(f"duong tinh that = {tp}, duong tinh gia = {fp}, tong duong tinh = {tp + fp}")
print(f"P(D | +) = {tp}/{tp + fp} = {tp / (tp + fp):.4f}")
print(f"cong thuc / formula: {sens * prev / (sens * prev + (1 - spec) * (1 - prev)):.4f}")</code></pre>
<div class="out">10000 nguoi: 100 benh, 9900 khoe
duong tinh that = 90, duong tinh gia = 495, tong duong tinh = 585
P(D | +) = 90/585 = 0.1538
cong thuc / formula: 0.1538</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bayes' theorem (định lý Bayes)</span><span class="v">công thức đổi P(B | A) thành P(A | B) bằng tiền nghiệm và xác suất toàn phần.</span></div>
  <div class="kv"><span class="k">Prior / posterior (tiền nghiệm / hậu nghiệm)</span><span class="v">niềm tin trước / sau khi thấy bằng chứng.</span></div>
  <div class="kv"><span class="k">Likelihood (độ khớp, khả năng quan sát)</span><span class="v">P(bằng chứng | giả thuyết) — giả thuyết sinh ra bằng chứng dễ đến đâu.</span></div>
  <div class="kv"><span class="k">Base rate / prevalence (tỉ lệ nền / tỉ lệ mắc)</span><span class="v">tỉ lệ có thật của hiện tượng trong nhóm, trước mọi xét nghiệm.</span></div>
  <div class="kv"><span class="k">Sensitivity / specificity (độ nhạy / độ đặc hiệu)</span><span class="v">P(+ | bệnh) và P(− | không bệnh).</span></div>
  <div class="kv"><span class="k">False positive (dương tính giả)</span><span class="v">người khoẻ nhưng xét nghiệm dương; tỉ lệ = 1 − độ đặc hiệu.</span></div>
  <div class="kv"><span class="k">Naive Bayes (Bayes ngây thơ)</span><span class="v">giả định các đặc trưng độc lập có điều kiện, dùng cho lọc thư rác.</span></div>
  <div class="kv"><span class="k">Partition (phân hoạch)</span><span class="v">các biến cố loại trừ nhau, hợp lại là toàn bộ không gian mẫu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bayes rơi ra từ quy tắc nhân: P(A | B) = P(B | A)·P(A) / P(B), mẫu số là xác suất toàn phần.</li>
  <li>Hậu nghiệm tỉ lệ với <strong>tiền nghiệm × độ khớp</strong>; các hậu nghiệm cộng lại bằng 1.</li>
  <li>Xét nghiệm: độ nhạy và độ đặc hiệu đọc theo hàng; thứ bạn cần (PPV) đọc theo cột — tỉ lệ nền thấp làm dương tính thường là báo nhầm.</li>
  <li>Bảng tần số tự nhiên (chọn N = 1000 hoặc 10000) biến Bayes thành phép chia hai số nguyên.</li>
  <li>Đề "biết lỗi, máy nào làm": tính từng tích, cộng làm mẫu số, chia; coi chừng nhầm chiều, quên tiền nghiệm, "gấp k lần".</li>
  <li>Lọc thư rác là Bayes với nhiều bằng chứng, giả định độc lập có điều kiện (ngoài giáo trình).</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Bài 2.5 — Xác suất có điều kiện, quy tắc nhân, toàn phần</span><span class="lc-sub">Nền của bài này: ôn lại cây xác suất và công thức xác suất toàn phần.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 2.8 — Biến ngẫu nhiên</span><span class="lc-sub">Bài kế tiếp: biến kết cục thành con số để chuyển sang phân phối.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML bài 8.3 — Định lý Bayes và cái bẫy tỉ lệ nền</span><span class="lc-sub">Cùng chủ đề, góc nhìn học máy.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE có phần xác suất có điều kiện và Bayes.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Bayes%27_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Bayes' theorem</span><span class="lc-sub">Phát biểu chuẩn, lịch sử và các ví dụ xét nghiệm.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.8 — Random variables: turning outcomes into numbers|||2.8 — Biến ngẫu nhiên: biến kết cục thành con số",
      slug: "mas291-d2-8-bien-ngau-nhien",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Biến ngẫu nhiên là hàm gán số cho kết cục, phân biệt rời rạc và liên tục, tìm miền giá trị, dựng bảng phân phối từ không gian mẫu và dạng đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.8 · Montgomery Section 2.8 (Random Variables) — FLM Chapter 2 (sessions 3–8)</span>
<h2>A random variable is a function that turns outcomes into numbers — once you have numbers you can build a distribution table, and all of Chapters 3 and 4 start here</h2>
<p class="lead">The previous seven lessons worked with <em>outcomes</em> and <em>events</em>: "HHT", "made by machine B", "test is positive" — all words. To compute averages, compare, or draw charts you need <strong>numbers</strong>. This lesson shows how to turn outcomes into numbers (that is a <strong>random variable</strong>), how to tell the two kinds apart — <strong>discrete</strong> and <strong>continuous</strong> (a question on almost every exam) — how to find the <strong>range</strong>, and how to build a <strong>distribution table</strong> from the sample space by counting. After it you can do by hand every "which variable is NOT continuous", "find the range of X" and "write the table of P(X = x)" question, and you are ready for Chapter 3.</p>

<div class="callout ok"><strong>This part corresponds to:</strong> Montgomery &amp; Runger Section <strong>2.8</strong> (Random Variables) in the FLM numbering, <strong>FLM Chapter 2 (sessions 3–8)</strong>, CLO2. Some printings number sections one place differently, so recognise the section by its <em>name</em>. Notation follows Montgomery: a random variable is written with a <strong>capital letter</strong> (X), a specific value with a <strong>lowercase letter</strong> (x). This lesson reuses the sample spaces and counting of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">lesson 2.3</a> and the addition, multiplication and independence rules of lessons 2.4–2.6. <strong>Not taught here</strong> (it belongs later): the formal PMF/CDF, mean, variance and named distributions — those are Chapter 3 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>) and Chapter 4.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">X (capital)</span><span class="v">the name of the random variable — "the function" that turns an outcome into a number. Until an outcome happens, X has no specific value.</span></div>
  <div class="kv"><span class="k">x (lowercase)</span><span class="v">one specific value X can take (for example x = 2). Read "X equals x".</span></div>
  <div class="kv"><span class="k">S</span><span class="v">the sample space — the set of all possible outcomes (lesson 2.3).</span></div>
  <div class="kv"><span class="k">s ∈ S</span><span class="v">read "s belongs to S": s is one outcome inside S. The symbol ∈ means "is an element of".</span></div>
  <div class="kv"><span class="k">X(s)</span><span class="v">read "X of s": the number X assigns to outcome s — just like calling a function in code.</span></div>
  <div class="kv"><span class="k">X: S → ℝ</span><span class="v">read "X is a function from S into ℝ". ℝ is the set of all real numbers (decimals and negatives too). The arrow → means "is turned into".</span></div>
  <div class="kv"><span class="k">{X = x}</span><span class="v">the event "X takes the value x" = the set of outcomes s with X(s) = x.</span></div>
  <div class="kv"><span class="k">P(X = x)</span><span class="v">the probability of that event. Read "P of X equals x".</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">read "sigma": <strong>add them all up</strong>, over every term satisfying the condition written underneath.</span></div>
  <div class="kv"><span class="k">Range</span><span class="v">the set of all values X can take. Exams ask "Determine the range of the random variable".</span></div>
  <div class="kv"><span class="k">{0, 1, 2, …}</span><span class="v">curly braces list a set; the dots "…" mean "and so on".</span></div>
</div>

<h3>1. A random variable: a function that assigns a number to each outcome</h3>
<p>Toss 3 coins and the sample space has 8 outcomes: HHH, HHT, HTH, HTT, THH, THT, TTH, TTT (H = heads, T = tails). You want to ask "how many heads?". The answer is a number: 3, 2, 2, 1, 2, 1, 1, 0. The rule "count the letters H" is a <strong>random variable</strong>. Following Montgomery:</p>
<div class="formula"><span class="lbl">Definition of a random variable (Montgomery Section 2.8)</span>X: S → ℝ, i.e. each outcome s ∈ S is assigned exactly one real number X(s)<br>The event "X takes the value x": {X = x} = { s ∈ S : X(s) = x }<br>P(X = x) = Σ P({s}) summed over every outcome s with X(s) = x</div>
<ul>
  <li><strong>X</strong>: the random variable; <strong>X(s)</strong>: the number X assigns to outcome s (for 3 coins, X(HTH) = 2).</li>
  <li><strong>{ s ∈ S : X(s) = x }</strong>: read "the set of outcomes s in S such that X(s) = x" — the "bin" holding every outcome that produces the number x.</li>
  <li><strong>P(X = x)</strong>: add the probabilities of every outcome in that bin. If outcomes are equally likely, P(X = x) = (number of outcomes in the bin) / (number of outcomes in S).</li>
  <li><strong>Condition:</strong> each outcome must give <em>exactly one</em> number (that is what makes it a "function"). Two different outcomes are allowed to give the same number.</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Random experiment</span><span class="lz-d">Toss 3 coins, send 1 request, inspect 1 batch — the result is not yet known.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Outcome s ∈ S</span><span class="lz-d">One specific outcome happens, say HTH. It is still "words", not a number.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The function X makes a number</span><span class="lz-d">X(HTH) = 2: count the letters H. The rule is chosen by YOU, and the problem states it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Ask probabilities in numbers</span><span class="lz-d">P(X = 2), P(X ≥ 2)… — add the probabilities of the outcomes that give that number.</span></div>
</div>
<p><strong>Intuition — "sort outcomes into numbered bins".</strong> Picture 8 cards, each showing one outcome. You set out 4 bins labelled 0, 1, 2, 3 and drop each card into the bin equal to its number of H's: bin 0 gets 1 card, bin 1 gets 3, bin 2 gets 3, bin 3 gets 1. The probability of each bin is (cards in the bin)/8. Everything about random variables is "counting inside bins".</p>
<p><strong>Link to code.</strong> If you write Java in Spring Boot, a random variable is like a function <code>int heads(String outcome)</code> that takes an outcome (the string "HTH") and returns a number. In Node.js it is an arrow function <code>outcome =&gt; number</code>. The <em>randomness</em> lives in which outcome happens, not in the function: the function is fixed, and it is the input that is "rolled".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the name "random variable" is misleading.</strong> It is <em>not</em> a "variable" whose value wanders wildly, nor is it "random" in the sense of a function picking numbers freely. It is <strong>one fixed function</strong> on the sample space; only the outcome is random. So whenever a problem says "X is the number of…", first ask: <em>what is the outcome, and what is the rule that assigns the number?</em></p></div>
<p><strong>What if…?</strong> The same sample space can carry <em>many</em> different random variables. Roll two dice (36 outcomes): X₁ = the sum, X₂ = the larger face, X₃ = |a − b| (absolute difference), X₄ = the number of sixes. Same 36 outcomes, four different distribution tables. Compute with the variable the problem names, not another.</p>
<p><strong>Why switch to numbers?</strong> Because with numbers you can add, compare (X ≥ 2), average, plot and estimate risk. A set of outcomes made of letters has no "average of HTH and TTH".</p>
<p><strong>Everyday picture.</strong> A week in the dormitory: the "outcome" is everything that happened — what you ate, when you slept, when you submitted work. Let X = <em>the number of meals you ate at the canteen that week</em> and the whole complicated week shrinks to one number from 0 to 21. In the SWP391 project X = the number of bugs found after a sprint; on a real website X = the response time of a request (ms). In every case: something complicated ⇒ one number.</p>
<p><strong>The attacker's angle.</strong> Systems that defend against password guessing often track X = <em>the number of failed logins from one IP address in one minute</em> and block when X passes a threshold. Attackers know this, so they spread their attempts over many IPs, a few per IP, so that each IP's X looks like an ordinary user mistyping. Understanding "what X is and what its distribution looks like" is exactly how defenders choose the threshold.</p>

<h3>2. Discrete or continuous: a question on almost every exam</h3>
<p>Following Montgomery, it depends on the <strong>range</strong> of X:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Discrete random variable</span><span class="v">its range is <strong>finite</strong> or <strong>countably infinite</strong> — you can list the values one by one as 0, 1, 2, 3, …</span></div>
  <div class="kv"><span class="k">Continuous random variable</span><span class="v">its range is an <strong>interval</strong> of real numbers (finite or infinite) — between any two values there are always infinitely many more.</span></div>
</div>
<p><strong>Memory aid: count or measure?</strong> Whatever you can <em>count</em> (errors, customers, heads) is discrete. Whatever you <em>measure</em> with a ruler, scale or clock (time, weight, temperature) is continuous.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">How does the sentence begin?</span><span class="lz-d">"The number of …" → leans discrete. "The time / amount / weight / length / volume / temperature of …" → leans continuous.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Can you list the values?</span><span class="lz-d">Can you write them as a list (even an infinite list 1, 2, 3, …)? Yes → discrete.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Is there always a value in between?</span><span class="lz-d">Between 2.3 s and 2.4 s is there 2.35, 2.351…? Yes → continuous.</span></div>
</div>
<table>
  <thead><tr><th>Variable</th><th>Type</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>Number of tosses until the first head</td><td>Discrete</td><td>Range {1, 2, 3, …} is infinite but countable</td></tr>
    <tr><td>Number of 5xx errors from a server in one hour</td><td>Discrete</td><td>A count: 0, 1, 2, …</td></tr>
    <tr><td>Number of bugs in a sprint</td><td>Discrete</td><td>A count</td></tr>
    <tr><td>Waiting time until the bus arrives</td><td>Continuous</td><td>Measured by a clock; any value in an interval</td></tr>
    <tr><td>API response time (ms)</td><td>Continuous</td><td>A measured time</td></tr>
    <tr><td>CPU temperature, weight of a bag of rice, volume of water</td><td>Continuous</td><td>Measured with an instrument</td></tr>
    <tr><td>Goals scored by a team</td><td>Discrete</td><td>A count</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "infinite" does not mean "continuous".</strong> "The number of tosses until the first head" can be as large as you like, the range {1, 2, 3, …} is infinite, but it is still <strong>countable</strong>, so it is discrete. A question like "Which is NOT TRUE about continuous random variables?" often includes the option "has a countable infinite range" — that describes discrete variables, so it is the FALSE statement you should pick.</p></div>
<p><strong>What if…?</strong> In practice every instrument rounds: a clock records only milliseconds, so technically "response time" takes only the values 1 ms, 2 ms, …. We still <em>model</em> it as continuous, because the values are so dense and the continuous model is more convenient. Exams always follow the model: "time", "weight", "amount" ⇒ continuous.</p>
<p><strong>Why does the classification matter?</strong> Discrete: we <em>list</em> P(X = x) in a table and add (Chapter 3). Continuous: P(X = x) is always 0 and probability is an <em>area</em> under a curve (Chapter 4, see section 6 below). Picking the wrong type means using the wrong toolbox.</p>

<h3>3. The range: which numbers can X take?</h3>
<p>A familiar exam pattern: "Determine the <strong>range</strong> of the random variable X" — list every value X can take. Procedure: (1) identify the sampling experiment; (2) find the <strong>smallest</strong> and <strong>largest</strong> possible values; (3) for a discrete variable write {a, a+1, …, b}.</p>
<p>The most common case — <strong>n parts taken without replacement</strong> from a batch of N parts of which K are nonconforming, X = the number of nonconforming parts in the sample:</p>
<div class="formula"><span class="lbl">Range for sampling without replacement</span>X ∈ { max(0, n − (N − K)), …, min(n, K) }</div>
<ul>
  <li><strong>N</strong>: number of parts in the batch; <strong>K</strong>: number of nonconforming parts in the batch; <strong>n</strong>: number of parts taken; <strong>N − K</strong>: number of good parts.</li>
  <li><strong>min(n, K)</strong> is the upper bound: you cannot have more defects than the sample size n, nor more defects than the batch contains, K.</li>
  <li><strong>max(0, n − (N − K))</strong> is the lower bound: if the sample is larger than the number of good parts (n &gt; N − K) it must contain defects. If n ≤ N − K you might get lucky and draw only good parts, so the lower bound is 0.</li>
  <li><strong>Condition:</strong> only for <em>without replacement</em> (drawing from a real batch). With replacement the upper bound is n.</li>
</ul>
<p>Quick check: a batch of 10 parts has 7 defective (3 good), sample 5. Upper bound min(5, 7) = 5. Lower bound max(0, 5 − 3) = 2, because only 3 parts are good, so a sample of 5 holds at least 2 defective ones. The range is {2, 3, 4, 5}. The Python brute force over every possible sample in example 3 below confirms it.</p>
<table>
  <thead><tr><th>English keyword in the question</th><th>Meaning</th><th>The range is usually</th></tr></thead>
  <tbody>
    <tr><td><em>in a sample of n … without replacement</em></td><td>take n parts, no putting back</td><td>{max(0, n − (N − K)), …, min(n, K)}</td></tr>
    <tr><td><em>parts are selected successively until a nonconforming part is obtained</em></td><td>pick one at a time until the first defective part</td><td>{1, 2, …, N − K + 1} (worst case: all good parts first, then a defective one)</td></tr>
    <tr><td><em>the number of tosses until the first head</em></td><td>tosses needed to get the first head</td><td>{1, 2, 3, …} (countably infinite)</td></tr>
    <tr><td><em>the product / sum of …</em></td><td>product / sum of the choices</td><td>list them all, then <strong>remove duplicates</strong></td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the range with the sample size or the batch size instead of "min(n, K)".</strong> Batch of 40 parts with 6 defective, sample 10: many students write {0, …, 10} (using n) or {0, …, 40} (using N). Wrong: you cannot have more than 6 defective parts because the whole batch has only 6. Each time ask yourself: <em>is the maximum limited by the smaller of the sample size and the number of defects available?</em></p></div>

<h3>4. Building a distribution table from the sample space</h3>
<p>The <strong>probability distribution</strong> of a discrete variable X is the table listing every value x with P(X = x). Building it from the sample space takes only 4 steps:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List S + probabilities</span><span class="lz-d">Every outcome with its P(s). If equally likely, each has 1/|S|.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute X(s) for each s</span><span class="lz-d">Apply the problem's number-assigning rule and write it beside each outcome.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Group by value x</span><span class="lz-d">Each value x is a "bin"; add the probabilities of the outcomes in the bin.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check the total is 1</span><span class="lz-d">The whole P(X = x) column must add to exactly 1. Otherwise you missed or double-counted an outcome.</span></div>
</div>
<p>For 3 fair coins:</p>
<table>
  <thead><tr><th>Outcome s</th><th>HHH</th><th>HHT</th><th>HTH</th><th>HTT</th><th>THH</th><th>THT</th><th>TTH</th><th>TTT</th></tr></thead>
  <tbody>
    <tr><td>X(s) = number of heads</td><td>3</td><td>2</td><td>2</td><td>1</td><td>2</td><td>1</td><td>1</td><td>0</td></tr>
    <tr><td>P(s)</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>x</th><th>0</th><th>1</th><th>2</th><th>3</th><th>Total</th></tr></thead>
  <tbody>
    <tr><td>Number of outcomes</td><td>1</td><td>3</td><td>3</td><td>1</td><td>8</td></tr>
    <tr><td>P(X = x)</td><td>1/8 = 0.1250</td><td>3/8 = 0.3750</td><td>3/8 = 0.3750</td><td>1/8 = 0.1250</td><td>1</td></tr>
  </tbody>
</table>
<p>From the table every question about X is an <strong>addition</strong> of columns: P(X ≥ 2) = P(X = 2) + P(X = 3) = 3/8 + 1/8 = 0.5000 (different bins are mutually exclusive, so they can be added — the addition rule of lesson 2.4).</p>
<p><strong>What if the outcomes are not equally likely?</strong> Then do not divide by |S|; use the real P(s). Example: send 2 independent requests, each succeeding with probability 0.9 (assumed number). X = the number of successful requests: P(X = 2) = 0.9 × 0.9 = 0.81 (independent multiplication, lesson 2.6); P(X = 0) = 0.1 × 0.1 = 0.01; P(X = 1) = 2 × 0.9 × 0.1 = 0.18 (two outcomes: success–failure and failure–success). Total 0.81 + 0.18 + 0.01 = 1. This table is also what Python prints at the end of example 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the values of X are equally likely".</strong> With 3 coins X takes 4 values 0, 1, 2, 3 but not 1/4 each: the values 1 and 2 take 3/8 each, while 0 and 3 take only 1/8. It is the <em>outcomes</em> (HHH, HHT, …) that are equally likely, not the <em>values</em> of X. Wrong exam options are very often the answer of this way of thinking (for example 2/6 instead of the true probability).</p></div>
<p><strong>Link to Chapter 3.</strong> This table of P(X = x) is the <em>probability mass function</em> (PMF) f(x) = P(X = x) that lesson 3.3 names formally, together with its two conditions: every f(x) ≥ 0 and the total is 1. You have already built one from the sample space.</p>

<h3>5. Functions of a random variable: several old values merge into one new value</h3>
<p>If X is a random variable then Y = g(X) (squaring, subtracting 1, doubling…) is also a random variable. The distribution of Y follows from X by one rule:</p>
<div class="formula"><span class="lbl">Distribution of Y = g(X)</span>P(Y = y) = Σ P(X = x) summed over every x with g(x) = y</div>
<ul>
  <li><strong>g</strong>: the rule turning x into y (for example g(x) = (x − 1)²); <strong>y</strong>: a value of Y.</li>
  <li>Each value x goes into exactly <em>one</em> value y, so every probability P(X = x) is used exactly once.</li>
  <li><strong>Consequence:</strong> if two different values x give the same y you must <strong>add</strong> their probabilities; Y may have fewer values than X.</li>
</ul>
<p>With X = number of heads in 3 coins and Y = (X − 1)²: X = 0 → 1, X = 1 → 0, X = 2 → 1, X = 3 → 4. The two values X = 0 and X = 2 both give Y = 1, so P(Y = 1) = 1/8 + 3/8 = 0.5000. This is where students often forget to add; example 4 works it out in detail.</p>

<h3>6. A preview of continuous variables: no table, only area</h3>
<p>For a continuous variable such as a waiting time T (seconds) you <strong>cannot</strong> make a "value – probability" table, because there are infinitely many values. And, strangely, for continuous T we have P(T = 3) <strong>equal to 0</strong>. Intuition: "waiting exactly 3.0000000… seconds, not a billionth more or less" almost never happens; if every value in an interval had a positive probability, however small, adding infinitely many of them would exceed 1. Like a point on a ruler: a point has no length, but a segment does.</p>
<p>So for a continuous variable we ask about an <strong>interval</strong>: P(2 ≤ T ≤ 4). That probability is the <strong>area</strong> under the density curve f(x) over that interval (lesson 4.4). Consequences the exam needs:</p>
<table>
  <thead><tr><th></th><th>Discrete</th><th>Continuous</th></tr></thead>
  <tbody>
    <tr><td>Describing the distribution</td><td>Table / probability mass function f(x) = P(X = x)</td><td>Density function f(x); probability = area</td></tr>
    <tr><td>P(X = x)</td><td>can be &gt; 0</td><td>always = 0</td></tr>
    <tr><td>P(X &lt; 3) versus P(X ≤ 3)</td><td><strong>different</strong> (they differ by P(X = 3))</td><td>equal</td></tr>
    <tr><td>Probability is computed by</td><td>adding</td><td>integrating / area</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the signs &lt; and ≤ for a discrete variable.</strong> For a continuous variable, keeping or dropping the "=" does not change the probability. For a discrete variable it does: in the 3-coin table, P(X &lt; 2) = 1/8 + 3/8 = 0.5000 but P(X ≤ 2) = 0.5000 + 0.3750 = 0.8750. Read "at least" (≥), "more than" (&gt;), "at most" (≤), "fewer than" (&lt;) carefully.</p></div>

<h3>7. The map: from this lesson to Chapters 3 and 4</h3>
<p>Every "named distribution" in later chapters is a specific story about a random variable. Know the story ⇒ know the distribution:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">This lesson: random variables, discrete/continuous, tables</div><div class="lz-nsub">Turn outcomes into numbers and build the table yourself by counting.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3.3 PMF, CDF → 3.4 mean, variance</div><div class="lz-nsub">Formal names for the table you just built; summarise it with an "average" and a "spread".</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">3.5–3.8 the named discrete distributions</div><div class="lz-nsub">Heads in n tosses → binomial · trials until the first success → geometric · sampling without replacement from a batch → hypergeometric (exactly example 3) · events in an interval → Poisson.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">4.4–4.9 continuous variables</div><div class="lz-nsub">Density, area, uniform, normal and exponential distributions (waiting times).</div></div></div>
</div>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (easy) — three coins.</strong> <em>Question:</em> Toss 3 fair coins. Let X be the number of heads. Build the distribution table of X and compute P(X ≥ 2).</p>
<p><em>Recognise the type:</em> "the number of heads" ⇒ a discrete random variable, outcomes equally likely ⇒ build the table by counting.</p>
<ol>
  <li>Sample space: 2 × 2 × 2 = 8 equally likely outcomes, each with probability 1/8.</li>
  <li>Assign numbers: X(HHH) = 3; three outcomes have exactly 2 H's (HHT, HTH, THH); three have exactly 1 H (HTT, THT, TTH); X(TTT) = 0.</li>
  <li>Group into bins: P(X = 0) = 1/8 = 0.1250; P(X = 1) = 3/8 = 0.3750; P(X = 2) = 3/8 = 0.3750; P(X = 3) = 1/8 = 0.1250.</li>
  <li>Check the total: 1 + 3 + 3 + 1 = 8, so 8/8 = 1 ✓.</li>
  <li>P(X ≥ 2) = P(X = 2) + P(X = 3) = 3/8 + 1/8 = 4/8.</li>
</ol>
<p>Result: <strong>P(X ≥ 2) = 0.5000</strong>. In words: when tossing 3 coins, the chance of at least 2 heads is one half.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction

# Ví dụ 1 / Example 1: tung 3 đồng xu cân đối / toss 3 fair coins
S = ["".join(t) for t in product("HT", repeat=3)]   # không gian mẫu / sample space
p_each = Fraction(1, len(S))                         # 8 kết cục đồng khả năng / 8 equally likely outcomes

def X(outcome):                                      # BNN = hàm: kết cục -&gt; số / RV = function: outcome -&gt; number
    return outcome.count("H")

print("outcome -&gt; X(outcome)")
for s in S:
    print(f"  {s} -&gt; {X(s)}")

table = {}
for s in S:
    table[X(s)] = table.get(X(s), 0) + p_each        # gộp theo giá trị x / group by value x
print("x   P(X = x)")
for x in sorted(table):
    print(f"{x}   {table[x]} = {float(table[x]):.4f}")
print("Sum of probabilities =", sum(table.values()))
p_ge2 = sum(p for x, p in table.items() if x &gt;= 2)
print("P(X &gt;= 2) =", p_ge2, "=", f"{float(p_ge2):.4f}")

# Nếu đồng xu "lệch" hoặc kết cục không đồng khả năng: dùng P(s), không dùng 1/|S|
# If outcomes are NOT equally likely, use P(s), not 1/|S|: 2 independent requests, each succeeds with 0.9
q = Fraction(9, 10)
px = {0: (1 - q) * (1 - q), 1: 2 * q * (1 - q), 2: q * q}
for x in sorted(px):
    print(f"P(X = {x}) = {float(px[x]):.2f}")
print("Sum =", sum(px.values()))</code></pre>
<div class="out">outcome -&gt; X(outcome)
  HHH -&gt; 3
  HHT -&gt; 2
  HTH -&gt; 2
  HTT -&gt; 1
  THH -&gt; 2
  THT -&gt; 1
  TTH -&gt; 1
  TTT -&gt; 0
x   P(X = x)
0   1/8 = 0.1250
1   3/8 = 0.3750
2   3/8 = 0.3750
3   1/8 = 0.1250
Sum of probabilities = 1
P(X &gt;= 2) = 1/2 = 0.5000
P(X = 0) = 0.01
P(X = 1) = 0.18
P(X = 2) = 0.81
Sum = 1</div>

<p><strong>Example 2 (medium) — two dice, the larger face.</strong> <em>Question:</em> Roll two fair dice. Let X be the <strong>larger</strong> of the two faces (if they are equal, X is that common value). Build the distribution table and compute P(X ≥ 5).</p>
<p><em>Recognise the type:</em> outcomes are ordered pairs (a, b), 36 equally likely outcomes; X = max(a, b).</p>
<ol>
  <li>X = 1 only if both faces are 1: 1 outcome, (1,1).</li>
  <li>X = k means max = k: both faces ≤ k but not both ≤ k − 1. Count: k × k − (k − 1) × (k − 1) = 2k − 1 outcomes.</li>
  <li>So the number of outcomes for k = 1…6 is 1, 3, 5, 7, 9, 11; total 36 ✓ (1 + 3 + 5 + 7 + 9 + 11 = 36).</li>
  <li>P(X = k) = (2k − 1)/36: 1/36, 3/36, 5/36, 7/36, 9/36, 11/36 (≈ 0.0278, 0.0833, 0.1389, 0.1944, 0.2500, 0.3056).</li>
  <li>P(X ≥ 5) = P(X = 5) + P(X = 6) = 9/36 + 11/36 = 20/36 = 5/9.</li>
</ol>
<p>Result: <strong>P(X ≥ 5) ≈ 0.5556</strong>. Note: treating the 6 values as equally likely would give 2/6 = 0.3333 — wrong, because larger values arise from more outcomes.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction

# Ví dụ 2 / Example 2: tung 2 con xúc xắc, X = giá trị lớn hơn / roll 2 dice, X = the larger value
S = list(product(range(1, 7), repeat=2))             # 36 cặp có thứ tự / 36 ordered pairs
p_each = Fraction(1, 36)

table = {}
for a, b in S:
    x = max(a, b)
    table[x] = table.get(x, 0) + p_each

print("x   count  P(X = x)")
for x in sorted(table):
    print(f"{x}   {int(table[x] * 36):&gt;5}  {table[x]} = {float(table[x]):.4f}")
print("Check formula (2x - 1)/36:", all(table[x] == Fraction(2 * x - 1, 36) for x in table))
print("Sum =", sum(table.values()))
p = sum(table[x] for x in (5, 6))
print("P(X &gt;= 5) =", p, "=", f"{float(p):.4f}")
# Sai lầm: coi 6 giá trị đồng khả năng / mistake: treating 6 values as equally likely
print("Wrong answer 2/6 =", f"{2 / 6:.4f}")</code></pre>
<div class="out">x   count  P(X = x)
1       1  1/36 = 0.0278
2       3  1/12 = 0.0833
3       5  5/36 = 0.1389
4       7  7/36 = 0.1944
5       9  1/4 = 0.2500
6      11  11/36 = 0.3056
Check formula (2x - 1)/36: True
Sum = 1
P(X &gt;= 5) = 5/9 = 0.5556
Wrong answer 2/6 = 0.3333</div>

<p><strong>Example 3 (hard, FE style) — a batch of chips, range and table.</strong> <em>Question:</em> A batch of 20 chips contains 4 defective chips. A sample of 5 chips is taken at random <strong>without replacement</strong>. X is the number of defective chips in the sample. (a) Find the range of X. (b) Build the distribution table. (c) Compute P(X ≥ 1). (d) If chips are taken one at a time until the first defective chip appears, what is the range of the number of chips taken?</p>
<p><em>Recognise the type:</em> "without replacement" + "number of defective in a sample" ⇒ build the table with <strong>combinations</strong> (lesson 2.3). Each 5-chip sample is one outcome; all samples are equally likely.</p>
<ol>
  <li>(a) Upper bound min(5, 4) = 4; lower bound max(0, 5 − 16) = 0. Range {0, 1, 2, 3, 4}.</li>
  <li>Number of possible samples: C(20, 5) = 15504 (read "20 choose 5", formula C(n, k) = n! / (k!(n − k)!), lesson 2.3).</li>
  <li>(b) Samples with exactly x defective chips: choose x of the 4 defective and 5 − x of the 16 good, giving C(4, x) × C(16, 5 − x) ways. For x = 0: C(16, 5) = 4368; x = 1: 4 × C(16, 4) = 4 × 1820 = 7280; x = 2: 6 × C(16, 3) = 6 × 560 = 3360; x = 3: 4 × C(16, 2) = 4 × 120 = 480; x = 4: 1 × 16 = 16.</li>
  <li>Check the total number of ways: 4368 + 7280 + 3360 + 480 + 16 = 15504 ✓.</li>
  <li>Probability = ways / 15504: P(X = 0) ≈ 0.2817, P(X = 1) ≈ 0.4696, P(X = 2) ≈ 0.2167, P(X = 3) ≈ 0.0310, P(X = 4) ≈ 0.0010.</li>
  <li>(c) P(X ≥ 1) = 1 − P(X = 0) = 1 − 0.2817 = 0.7183 (complement event, lesson 2.4).</li>
  <li>(d) The worst case is drawing all 16 good chips and meeting the first defective chip on draw 17: range {1, 2, …, 17}, i.e. N − K + 1 = 20 − 4 + 1.</li>
</ol>
<p>Result: range {0, 1, 2, 3, 4}; <strong>P(X ≥ 1) ≈ 0.7183</strong>; the range in (d) is {1, …, 17}. In words: taking 5 chips from this batch, there is about a 72% chance of at least one defective chip. (This distribution gets the name "hypergeometric" in lesson 3.7.) At the end the program also brute-forces the range formula with a batch of 10 parts of which 7 are defective: the values that really occur are 2…5, matching the formula.</p>
<pre><code class="language-python">from math import comb

# Ví dụ 3 / Example 3: lô 20 chip có 4 chip lỗi, lấy 5 chip không hoàn lại
# batch of 20 chips with 4 defective, sample 5 without replacement
N, K, n = 20, 4, 5
lo = max(0, n - (N - K))
hi = min(n, K)
print(f"Range of X: {lo}, ..., {hi}")

total = comb(N, n)
print("Number of equally likely samples C(20, 5) =", total)
print("x  ways = C(4, x) * C(16, 5 - x)   P(X = x)")
cum = 0
for x in range(lo, hi + 1):
    ways = comb(K, x) * comb(N - K, n - x)
    cum += ways
    print(f"{x}  {ways:&gt;5}                         {ways / total:.4f}")
print("Total ways =", cum, "(must equal", total, ")")
print("P(X &gt;= 1) = 1 - P(X = 0) =", f"{1 - comb(16, 5) / total:.4f}")

# Chọn lần lượt tới khi gặp chip lỗi: số chip phải lấy / pick one by one until a defective one
print("Until first defective, range: 1 ...", N - K + 1)

# Kiểm công thức miền bằng vét cạn / check the range formula by brute force
from itertools import combinations
N2, K2, n2 = 10, 7, 5          # 10 chi tiết, 7 lỗi, lấy 5 / 10 parts, 7 defective, sample 5
lot = ["bad"] * K2 + ["good"] * (N2 - K2)
seen = sorted({sum(1 for i in c if lot[i] == "bad") for c in combinations(range(N2), n2)})
print("Brute-force values of X:", seen)
print("Formula:", max(0, n2 - (N2 - K2)), "to", min(n2, K2))</code></pre>
<div class="out">Range of X: 0, ..., 4
Number of equally likely samples C(20, 5) = 15504
x  ways = C(4, x) * C(16, 5 - x)   P(X = x)
0   4368                         0.2817
1   7280                         0.4696
2   3360                         0.2167
3    480                         0.0310
4     16                         0.0010
Total ways = 15504 (must equal 15504 )
P(X &gt;= 1) = 1 - P(X = 0) = 0.7183
Until first defective, range: 1 ... 17
Brute-force values of X: [2, 3, 4, 5]
Formula: 2 to 5</div>

<p><strong>Example 4 (harder) — a function of a random variable and "remove duplicates".</strong> <em>Question:</em> (a) X is the number of heads in 3 fair coin tosses and Y = (X − 1)². Build the distribution table of Y. (b) A board can be ordered in thickness 0.2, 0.4 or 0.5. Two independent orders are placed and Z is the <strong>product</strong> of the two thicknesses. Find the range of Z.</p>
<p><em>Recognise the type:</em> (a) a function of a random variable ⇒ group the x values with the same y and <strong>add</strong> their probabilities. (b) "range of the product" ⇒ list all pairs, then remove duplicate values.</p>
<ol>
  <li>(a) Table of X: 0 → 1/8, 1 → 3/8, 2 → 3/8, 3 → 1/8. Apply g: x = 0 → y = 1; x = 1 → y = 0; x = 2 → y = 1; x = 3 → y = 4.</li>
  <li>P(Y = 0) = P(X = 1) = 3/8 = 0.3750.</li>
  <li>P(Y = 1) = P(X = 0) + P(X = 2) = 1/8 + 3/8 = 4/8 = 0.5000 (two values of x merge into y = 1).</li>
  <li>P(Y = 4) = P(X = 3) = 1/8 = 0.1250. Check: 0.3750 + 0.5000 + 0.1250 = 1 ✓.</li>
  <li>(b) There are 3 × 3 = 9 ordered pairs. The products: 0.2×0.2 = 0.04; 0.2×0.4 = 0.08; 0.2×0.5 = 0.10; 0.4×0.4 = 0.16; 0.4×0.5 = 0.20; 0.5×0.5 = 0.25. The pairs (0.2, 0.4) and (0.4, 0.2) give the same product 0.08, and likewise for two other pairs.</li>
  <li>After removing duplicates 6 distinct values remain.</li>
</ol>
<p>Result: Y takes 0, 1, 4 with probabilities <strong>0.3750, 0.5000, 0.1250</strong>; the range of Z is <strong>{0.04, 0.08, 0.10, 0.16, 0.20, 0.25}</strong> (6 values, not 9). In words: a function of a random variable can have fewer distinct values than there are ways to choose.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 4a / Example 4a: Y = (X - 1)^2 với X = số mặt ngửa của 3 đồng xu
# Y = (X - 1)^2 where X = number of heads in 3 tosses
px = {0: Fraction(1, 8), 1: Fraction(3, 8), 2: Fraction(3, 8), 3: Fraction(1, 8)}
py = {}
for x, p in px.items():
    y = (x - 1) ** 2
    py[y] = py.get(y, 0) + p                      # nhiều x cùng y thì CỘNG / several x with same y: ADD
print("x -&gt; y = (x - 1)^2")
for x in px:
    print(f"  {x} -&gt; {(x - 1) ** 2}")
print("y   P(Y = y)")
for y in sorted(py):
    print(f"{y}   {py[y]} = {float(py[y]):.4f}")
print("Sum =", sum(py.values()))

# Ví dụ 4b / Example 4b: hai đơn hàng, độ dày 0.2, 0.4, 0.5; Z = tích hai độ dày
# two orders, thickness 0.2, 0.4 or 0.5; Z = product of the two thicknesses
d = [0.2, 0.4, 0.5]
pairs = [(a, b) for a in d for b in d]
values = sorted({round(a * b, 2) for a, b in pairs})
print("Ordered pairs:", len(pairs))
print("Distinct values of Z:", len(values))
print("Range of Z:", values)</code></pre>
<div class="out">x -&gt; y = (x - 1)^2
  0 -&gt; 1
  1 -&gt; 0
  2 -&gt; 1
  3 -&gt; 4
y   P(Y = y)
0   3/8 = 0.3750
1   1/2 = 0.5000
4   1/8 = 0.1250
Sum = 1
Ordered pairs: 9
Distinct values of Z: 6
Range of Z: [0.04, 0.08, 0.1, 0.16, 0.2, 0.25]</div>

<h3>🐍 Check it with Python</h3>
<p>The next program lets you <em>see</em> three things: (1) the simulated frequencies of 3 coins match the theoretical table 1/8, 3/8, 3/8, 1/8 (the # column is a text bar chart); (2) "the number of tosses until the first head" has a countably infinite range — in 100000 simulated trials the largest value met is 18, not stopping at any fixed bound; (3) for a continuous variable (a random real number in [0, 1)), among one million draws there are <strong>0</strong> equal to exactly 0.5, yet the interval [0.49, 0.51] (length 0.02) holds about 2% — P(X = a) = 0 while P(a ≤ X ≤ b) &gt; 0.</p>
<p>How to run: save the code as <code>simulate.py</code>, open a terminal and type <code>python3 simulate.py</code> (Mac) or <code>py simulate.py</code> (Windows). Because of <code>random.seed(291)</code> every run gives exactly the same result; remove the seed line and each run gives slightly different numbers that are still close to the theory.</p>
<pre><code class="language-python">import random

random.seed(291)

# 1) Mô phỏng 3 đồng xu 200000 lần / simulate 3 coins 200000 times
N = 200000
count = [0, 0, 0, 0]
for _ in range(N):
    heads = sum(random.random() &lt; 0.5 for _ in range(3))
    count[heads] += 1
theory = [1 / 8, 3 / 8, 3 / 8, 1 / 8]
print("x  freq     theory   bar")
for x in range(4):
    f = count[x] / N
    print(f"{x}  {f:.4f}   {theory[x]:.4f}   {'#' * round(f * 60)}")

# 2) Số lần tung tới mặt ngửa đầu tiên: miền giá trị vô hạn đếm được
# tosses until first head: countably infinite range
M = 100000
firsts = []
for _ in range(M):
    k = 1
    while random.random() &gt;= 0.5:
        k += 1
    firsts.append(k)
print("Largest value seen in", M, "trials:", max(firsts))
for k in range(1, 6):
    print(f"P(X = {k}): simulated {firsts.count(k) / M:.4f}, exact {0.5 ** k:.4f}")

# 3) Liên tục: P(X = a) = 0, nhưng P(a &lt;= X &lt;= b) &gt; 0 / continuous: P(X = a) = 0
K = 1000000
hit = 0
inside = 0
for _ in range(K):
    u = random.random()
    if u == 0.5:
        hit += 1
    if 0.49 &lt;= u &lt;= 0.51:
        inside += 1
print("Uniform draws:", K)
print("Draws exactly equal to 0.5:", hit)
print("Draws in [0.49, 0.51]:", inside, "-&gt;", f"{inside / K:.4f}", "(exact 0.0200)")</code></pre>
<div class="out">x  freq     theory   bar
0  0.1255   0.1250   ########
1  0.3769   0.3750   #######################
2  0.3728   0.3750   ######################
3  0.1249   0.1250   #######
Largest value seen in 100000 trials: 18
P(X = 1): simulated 0.4999, exact 0.5000
P(X = 2): simulated 0.2508, exact 0.2500
P(X = 3): simulated 0.1248, exact 0.1250
P(X = 4): simulated 0.0629, exact 0.0625
P(X = 5): simulated 0.0313, exact 0.0312
Uniform draws: 1000000
Draws exactly equal to 0.5: 0
Draws in [0.49, 0.51]: 19940 -&gt; 0.0199 (exact 0.0200)</div>
<p>Reading the result: the frequencies 0.1255, 0.3769, 0.3728, 0.1249 differ from theory by less than 0.003 — that is the law of large numbers (lesson 2.4). In the geometric part, P(X = k) = 0.5<sup>k</sup>: larger values are rarer but never "run out" — so the range is infinite (countable). In the continuous part, <strong>0</strong> exact hits of 0.5 in a million draws illustrates P(X = a) = 0.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types for this topic in the Progress Tests and Final Exam:</strong></p>
<ul>
  <li><strong>"Which of the following random variables is NOT continuous?"</strong> — four options with three measured quantities (time, weight, volume) and one counted quantity (goals scored, students absent): choose the counted one. The reverse form "Identify as discrete or continuous" for a measured quantity (for example the amount of sugar in an apple) has the answer continuous.</li>
  <li><strong>"Which is NOT TRUE about continuous random variables?"</strong> — the false option is typically "has a countable infinite range".</li>
  <li><strong>"Determine the range of the random variable…"</strong> — a batch with nonconforming parts, sampling without replacement (the range is capped by min(n, K)), picking successively until a defective one (ending at N − K + 1), or "product/sum of two choices" (list then remove duplicates). The options often include "None of the other choices is correct".</li>
  <li><strong>Build the table P(X = x) from the outcomes</strong> then ask P(X ≥ a); the wrong options are answers from treating the values as equally likely. The PMF/CDF questions of Chapter 3 build on this skill.</li>
</ul>
<p><strong>(b) Six multiple-choice questions in the style of the real exam</strong> (numbers chosen by this lesson; answers checked by <code>06-de.py</code>):</p>

<p><strong>Question 1.</strong> Which of the following random variables is NOT continuous?<br>
A. the weight of a bag of rice &nbsp; B. the temperature of a CPU &nbsp; C. the duration of a phone call &nbsp; D. the number of pages a printer prints in a day</p>
<p><em>Answer: D.</em> The keyword "the number of" = counting ⇒ discrete. A, B, C are all measured quantities (weight, temperature, duration). The most tempting option is C, because "seconds" of a call look like whole numbers, but a duration is a measured quantity and so continuous in the model.</p>

<p><strong>Question 2.</strong> A batch of 40 machined parts contains 6 that do not conform to customer requirements. A sample of 10 parts is selected <strong>without replacement</strong>. Determine the range of X, the number of nonconforming parts in the sample.<br>
A. {0, 1, …, 10} &nbsp; B. {0, 1, …, 6} &nbsp; C. {0, 1, …, 40} &nbsp; D. {1, 2, …, 6}</p>
<p><em>Answer: B.</em> Upper bound min(10, 6) = 6; lower bound max(0, 10 − 34) = 0. A uses the sample size and C the batch size: tempting because "sample 10" and "batch 40" sit right in the question, but the whole batch has only 6 defective parts. D drops the value 0 — wrong, since the sample could contain only good parts.</p>

<p><strong>Question 3.</strong> A batch of 300 parts contains 12 nonconforming parts. Parts are selected successively, without replacement, until a nonconforming part is obtained. Determine the range of X, the number of parts selected.<br>
A. [1, 300] &nbsp; B. [1, 12] &nbsp; C. [1, 289] &nbsp; D. [0, 288]</p>
<p><em>Answer: C.</em> The worst case is taking all 288 good parts and the 289th part is defective: N − K + 1 = 300 − 12 + 1 = 289; the best case is meeting a defective part at once (X = 1). A is tempting ("keep going until the batch runs out"), but we stop at the first defective part, not at the end of the batch. B confuses the range with the number of defects; D starts at 0 while X counts parts already taken, so its minimum is 1.</p>

<p><strong>Question 4.</strong> Two fair dice are rolled. Let X = |a − b| be the absolute difference of the two faces. Find P(X ≥ 3).<br>
A. 0.3333 &nbsp; B. 0.1667 &nbsp; C. 0.5000 &nbsp; D. 0.2857</p>
<p><em>Answer: A.</em> Among 36 ordered pairs: X = 3 has 6 pairs, X = 4 has 4 pairs, X = 5 has 2 pairs ⇒ 12/36 = 0.3333. B = P(X &gt; 3) = 6/36 (reading "≥" as "&gt;"). C is 3/6: treating the six values 0…5 as equally likely. D = 6/21: counting <em>unordered</em> pairs as if equally likely — but the pair (1, 4) can occur in two ways while (3, 3) occurs in only one, so they are not equally likely.</p>

<p><strong>Question 5.</strong> Let X be the number of heads in 3 tosses of a fair coin and Y = (X − 1)². Find P(Y = 1).<br>
A. 0.1250 &nbsp; B. 0.5000 &nbsp; C. 0.3750 &nbsp; D. 0.3333</p>
<p><em>Answer: B.</em> Y = 1 when X = 0 or X = 2: 1/8 + 3/8 = 0.5000. A takes only X = 0 and C only X = 2 (forgetting that one more value of x merges into y = 1). D = 1/3: treating the three values of Y (0, 1, 4) as equally likely.</p>

<p><strong>Question 6.</strong> Let X be the number of tosses of a fair coin needed to obtain the first head. Which statement is correct?<br>
A. X is continuous because it can be arbitrarily large &nbsp; B. X is discrete with range {1, 2, …, 10} &nbsp; C. X is neither discrete nor continuous &nbsp; D. X is discrete with a countably infinite range {1, 2, 3, …}</p>
<p><em>Answer: D.</em> X counts tosses; every positive integer is possible (however rare), the list is infinite but can be enumerated ⇒ discrete, countably infinite. A is tempting because "arbitrarily large", but infinite does not mean continuous (see the trap in section 2). B invents an upper bound that is not in the question.</p>
<div class="out">Q2 range of X: 0 to 6
Q3 range of X: 1 to 289
Q4 P(X = 0) = 1/6 = 0.1667
Q4 P(X = 1) = 5/18 = 0.2778
Q4 P(X = 2) = 2/9 = 0.2222
Q4 P(X = 3) = 1/6 = 0.1667
Q4 P(X = 4) = 1/9 = 0.1111
Q4 P(X = 5) = 1/18 = 0.0556
Q4 P(X &gt;= 3) = 0.3333
Q4 P(X &gt; 3) = 0.1667   (strict &gt; instead of &gt;=)
Q4 values equally likely 3/6 = 0.5000
Q4 unordered pairs counted equally: 6 / 21 = 0.2857
Q5 P(Y = 1) = 0.5000
Q5 only X = 0: 0.1250 | only X = 2: 0.3750 | only P(X = 1): 0.3750
Q5 three values of Y equally likely 1/3 = 0.3333</div>
<p><strong>(c) Fast tricks + self-checks.</strong></p>
<ul>
  <li>Classifying: look at the <em>first noun</em>. "number of" ⇒ discrete; "time/weight/amount/volume/length/temperature" ⇒ continuous.</li>
  <li>Range for sampling: write both bounds min(n, K) and max(0, n − (N − K)); the upper bound never exceeds both the sample size and the defects available.</li>
  <li>Counting outcomes: a distribution table always has total probability exactly 1 — the cheapest check; every probability must lie in [0, 1].</li>
  <li>Size estimate: P(X ≥ a) in the "tail" of the table is small, near the middle it is large; if your answer contradicts that (for example P(X ≥ 5) for the max of two dice coming out below 0.3), recompute.</li>
  <li>The option "None of the other choices is correct": choose it only after you have computed an answer that matches no option.</li>
</ul>
<p><strong>(d) Common traps:</strong> treating the values of X as equally likely; using n or N as the upper bound of the range; forgetting to add when several x merge into one y; confusing "≥" with "&gt;"; believing infinite means continuous; counting unordered pairs as equally likely.</p>

<h3>At work</h3>
<p>When analysing logs or measuring a system, the first job is to classify the quantity: <strong>counted</strong> (requests per second, 5xx errors per minute, bugs per sprint) or <strong>measured</strong> (latency, memory used, processing time). The type decides how you summarise and plot: counted quantities get a bar chart per value and alerts by threshold; measured quantities get a histogram and percentile reports such as p95 (95% of requests are faster than this level). In monitoring systems such as Prometheus, the "counter" and the "histogram" for latency are exactly these two kinds. With data in PostgreSQL, counting is <code>COUNT(*)</code> and percentiles use <code>percentile_cont</code>; in Excel or Python you build a frequency table and divide by the total to get the empirical distribution. Assumed example (assumed numbers): the sign-up page of cuongthai.com gets some number X of failed attempts per minute; you count X over 1000 minutes and build the frequency table — that is the empirical distribution of X.</p>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>"What is a random variable? How is it different from a variable in code?"</strong> — A fixed function assigning a real number to each outcome of an experiment; the randomness sits in the outcome, not in the function. It is like a function in code that receives a random input.</li>
  <li><strong>"Requests per second and latency per request: which is discrete and which continuous? What follows?"</strong> — Requests are counted so discrete; latency is measured so continuous (in the model). Discrete: talk about P(X = k); continuous: talk only about probability within an interval or percentiles such as p95.</li>
  <li><strong>"Why is P(X = x) = 0 for a continuous variable even though values do occur?"</strong> — There are infinitely many values and each single one has "width" zero; probability lives in intervals (area), like a point on a ruler having no length although the ruler does.</li>
</ul>

<h3>★ Going further (beyond the syllabus, not examined)</h3>
<ul>
  <li><strong>Indicator variables.</strong> For each toss let I = 1 if heads, 0 if tails. Then X = I₁ + I₂ + I₃ is a sum of three indicator variables; program 08 confirms the identical table: 1/8, 3/8, 3/8, 1/8. This "split and add" idea is the base for deriving the mean of the binomial in lesson 3.5.</li>
  <li><strong>Mixed variables.</strong> Some variables are neither discrete nor continuous: for instance 30% of customers do not wait (wait exactly 0 minutes) and the rest wait uniformly between 0 and 10 minutes. The value 0 has positive probability (0.3) and the rest is continuous. The simulation in 08 gives a share of exactly-0 waits ≈ 0.2987 (model 0.3000) and a share with 0 &lt; wait ≤ 5 minutes ≈ 0.3500 (model 0.35). The MAS291 syllabus does not require this kind.</li>
  <li><strong>The cumulative distribution function F(x) = P(X ≤ x)</strong> is defined for <em>both</em> kinds of variable, so it is the common tool (lessons 3.3 and 4.4). Also, the strict mathematical definition requires X to be a "measurable function" — this detail is not needed for the exam.</li>
</ul>
<pre><code class="language-python">import random
from itertools import product
from fractions import Fraction

# 1) BNN chỉ báo: X = I1 + I2 + I3, mỗi I là 1 nếu tung ra ngửa / indicator variables
table = {}
for outcome in product([0, 1], repeat=3):
    x = sum(outcome)
    table[x] = table.get(x, 0) + Fraction(1, 8)
print("X = I1 + I2 + I3:", {x: str(p) for x, p in sorted(table.items())})

# 2) Biến hỗn hợp: 30% khách không phải chờ (0 phút), còn lại chờ đều trong [0, 10] phút
# mixed variable: 30% wait exactly 0 minutes, the rest wait uniformly in [0, 10]
random.seed(291)
N = 200000
zeros = 0
waits = []
for _ in range(N):
    if random.random() &lt; 0.3:
        zeros += 1
        waits.append(0.0)
    else:
        waits.append(random.uniform(0, 10))
print("Share with wait exactly 0:", f"{zeros / N:.4f}", "(model 0.3000)")
print("Share with 0 &lt; wait &lt;= 5:", f"{sum(1 for w in waits if 0 &lt; w &lt;= 5) / N:.4f}", "(model 0.3500)")</code></pre>
<div class="out">X = I1 + I2 + I3: {0: '1/8', 1: '3/8', 2: '3/8', 3: '1/8'}
Share with wait exactly 0: 0.2987 (model 0.3000)
Share with 0 &lt; wait &lt;= 5: 0.3500 (model 0.3500)</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li><strong>Compute by hand first:</strong> toss 4 fair coins, X = number of heads. Build the table of P(X = x) (16 equally likely outcomes) and compute P(X ≥ 3).</li>
  <li>Classify and justify with one keyword: (i) the number of messages you receive in a day; (ii) the time from pressing a button until the page finishes loading; (iii) the number of attempts until your phone unlocks; (iv) the electricity used by a rented room in a month.</li>
  <li>A batch of 12 parts has 3 defective parts, take 4 without replacement, X = number of defective parts. Find the range, then compute P(X = 0) with combinations.</li>
  <li>Run <code>07-thuc-hanh.py</code> (or write your own) to check questions 1 and 3.</li>
</ol>
<p><strong>Done when:</strong> question 1 gives 0.0625, 0.2500, 0.3750, 0.2500, 0.0625 and P(X ≥ 3) = 5/16 = 0.3125; question 2: (i) discrete, (ii) continuous, (iii) discrete (countably infinite), (iv) continuous; question 3: range {0, 1, 2, 3} and P(X = 0) = 126/495 ≈ 0.2545.</p></div>
<div class="out">P(X = 0) = 1/16 = 0.0625
P(X = 1) = 1/4 = 0.2500
P(X = 2) = 3/8 = 0.3750
P(X = 3) = 1/4 = 0.2500
P(X = 4) = 1/16 = 0.0625
P(X &gt;= 3) = 5/16
Range: 0 to 3
P(X = 0) = 0.2545 = 126 / 495</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Random variable</span><span class="v">a function assigning each outcome in the sample space a real number; written with a capital letter X.</span></div>
  <div class="kv"><span class="k">Range</span><span class="v">the set of all values X can take.</span></div>
  <div class="kv"><span class="k">Discrete</span><span class="v">finite or countably infinite range; usually a counted quantity.</span></div>
  <div class="kv"><span class="k">Continuous</span><span class="v">the range is an interval of real numbers; usually a measured quantity.</span></div>
  <div class="kv"><span class="k">Countably infinite</span><span class="v">infinite but can be listed as 1, 2, 3, …</span></div>
  <div class="kv"><span class="k">Probability distribution</span><span class="v">describes every value of X with its probability; for a discrete variable it is the table P(X = x).</span></div>
  <div class="kv"><span class="k">Without replacement</span><span class="v">items drawn are not put back, so the draws are not independent.</span></div>
  <div class="kv"><span class="k">Nonconforming</span><span class="v">the exam's way of saying "defective part".</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A random variable X is a <strong>function</strong> from the sample space to the real numbers; P(X = x) is the total probability of the outcomes that give x.</li>
  <li>One sample space can carry many random variables; always pin down the number-assigning rule.</li>
  <li><strong>Count ⇒ discrete, measure ⇒ continuous</strong>; countably infinite is still discrete.</li>
  <li>Range for sampling without replacement: from max(0, n − (N − K)) to min(n, K); picking until the first defective: 1 to N − K + 1.</li>
  <li>Building the table: list outcomes, assign X, group by value, add probabilities, check the total is 1; the values of X are usually not equally likely.</li>
  <li>Continuous: P(X = x) = 0 and probability is area over an interval; for discrete variables &lt; and ≤ differ.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Lesson 2.3 — Sample spaces, events and counting outcomes</span><span class="lc-sub">The base of this lesson: listing the sample space and counting with combinations.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 3.3 — PMF and CDF</span><span class="lc-sub">Next lesson: the formal name for the table of P(X = x) you just built.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Lesson 4.4 — Continuous variables: density, area and the CDF</span><span class="lc-sub">Why P(X = x) = 0 and probability is area.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML lesson 8.4 — Random variables, mean and variance</span><span class="lc-sub">To go deeper: the same topic from a machine-learning angle.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room</span><span class="lc-sub">Practise PT/FE questions on classifying variables and finding the range.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Random_variable" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Random variable</span><span class="lc-sub">Standard definition, discrete and continuous kinds, examples.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.8 · Montgomery mục 2.8 (Random Variables) — FLM Chương 2 (buổi 3–8)</span>
<h2>Biến ngẫu nhiên là một hàm biến kết cục thành con số — có con số rồi mới có bảng phân phối, và cả Chương 3, 4 bắt đầu từ đây</h2>
<p class="lead">Bảy bài trước làm việc với <em>kết cục</em> và <em>biến cố</em>: "HHT", "máy B làm ra", "xét nghiệm dương tính" — toàn là chữ. Nhưng muốn tính trung bình, so sánh, vẽ biểu đồ, ta cần <strong>con số</strong>. Bài này dạy cách biến kết cục thành số (đó là <strong>biến ngẫu nhiên</strong>, random variable), phân biệt hai loại <strong>rời rạc</strong> và <strong>liên tục</strong> (câu đề thi nào cũng hỏi), tìm <strong>miền giá trị</strong>, và dựng <strong>bảng phân phối</strong> từ không gian mẫu bằng cách đếm. Học xong bạn làm được tay mọi câu "biến nào KHÔNG liên tục", "tìm miền giá trị của X", "lập bảng P(X = x)", và sẵn sàng cho Chương 3.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>2.8</strong> (Random Variables) theo số mục FLM, <strong>FLM Chương 2 (buổi 3–8)</strong>, CLO2. Một số bản in đánh số mục lệch một nấc nên hãy nhận mục theo <em>tên</em>. Ký hiệu đúng Montgomery: BNN viết bằng <strong>chữ HOA</strong> (X), giá trị cụ thể viết <strong>chữ thường</strong> (x). Bài này dùng lại không gian mẫu và phép đếm của <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">bài 2.3</a>, và quy tắc cộng/nhân/độc lập của bài 2.4–2.6. <strong>Chưa dạy ở đây</strong> (để đúng chỗ): PMF/CDF chính thức, kỳ vọng, phương sai và các phân phối có tên — đó là Chương 3 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>) và Chương 4.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">X (chữ hoa)</span><span class="v">tên của biến ngẫu nhiên — "cái hàm" biến kết cục thành số. Chưa biết kết cục nào xảy ra thì X chưa có giá trị cụ thể.</span></div>
  <div class="kv"><span class="k">x (chữ thường)</span><span class="v">một giá trị cụ thể X có thể nhận (ví dụ x = 2). Đọc "X bằng x".</span></div>
  <div class="kv"><span class="k">S</span><span class="v">không gian mẫu (sample space) — tập mọi kết cục có thể (bài 2.3).</span></div>
  <div class="kv"><span class="k">s ∈ S</span><span class="v">đọc "s thuộc S": s là một kết cục nằm trong S. Ký hiệu ∈ nghĩa là "thuộc về".</span></div>
  <div class="kv"><span class="k">X(s)</span><span class="v">đọc "X của s": con số mà X gán cho kết cục s — giống gọi hàm trong code.</span></div>
  <div class="kv"><span class="k">X: S → ℝ</span><span class="v">đọc "X là hàm đi từ S vào ℝ". ℝ là tập mọi số thực (cả số lẻ, số âm). Mũi tên → nghĩa là "biến thành".</span></div>
  <div class="kv"><span class="k">{X = x}</span><span class="v">biến cố "X nhận giá trị x" = tập các kết cục s mà X(s) = x.</span></div>
  <div class="kv"><span class="k">P(X = x)</span><span class="v">xác suất của biến cố trên. Đọc "P của X bằng x".</span></div>
  <div class="kv"><span class="k">Σ</span><span class="v">đọc "xích-ma": <strong>cộng hết lại</strong> mọi số hạng thoả điều kiện ghi bên dưới.</span></div>
  <div class="kv"><span class="k">Range — miền giá trị</span><span class="v">tập mọi giá trị X có thể nhận. Đề tiếng Anh hỏi "Determine the range of the random variable".</span></div>
  <div class="kv"><span class="k">{0, 1, 2, …}</span><span class="v">dấu ngoặc nhọn liệt kê một tập; dấu "…" nghĩa là "cứ thế tiếp".</span></div>
</div>

<h3>1. Biến ngẫu nhiên: một hàm gán số cho kết cục</h3>
<p>Tung 3 đồng xu, không gian mẫu có 8 kết cục: HHH, HHT, HTH, HTT, THH, THT, TTH, TTT (H = ngửa, T = sấp). Bạn muốn hỏi "được bao nhiêu mặt ngửa?". Câu trả lời là một số: 3, 2, 2, 1, 2, 1, 1, 0. Quy tắc "đếm số chữ H" chính là một <strong>biến ngẫu nhiên</strong>. Theo Montgomery:</p>
<div class="formula"><span class="lbl">Định nghĩa biến ngẫu nhiên (Montgomery mục 2.8)</span>X: S → ℝ, tức là mỗi kết cục s ∈ S được gán đúng một số thực X(s)<br>Biến cố "X nhận giá trị x": {X = x} = { s ∈ S : X(s) = x }<br>P(X = x) = Σ P({s}) cộng trên mọi kết cục s có X(s) = x</div>
<ul>
  <li><strong>X</strong>: biến ngẫu nhiên; <strong>X(s)</strong>: số X gán cho kết cục s (với 3 đồng xu: X(HTH) = 2).</li>
  <li><strong>{ s ∈ S : X(s) = x }</strong>: đọc "tập các kết cục s trong S sao cho X(s) = x" — "cái thùng" chứa mọi kết cục cùng cho ra số x.</li>
  <li><strong>P(X = x)</strong>: cộng xác suất của mọi kết cục trong cái thùng đó. Nếu các kết cục đồng khả năng, P(X = x) = (số kết cục trong thùng) / (số kết cục của S).</li>
  <li><strong>Điều kiện:</strong> mỗi kết cục phải cho ra <em>đúng một</em> số (đó là điều làm nó thành "hàm"). Hai kết cục khác nhau được phép cho cùng một số.</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thí nghiệm ngẫu nhiên</span><span class="lz-d">Tung 3 đồng xu, gửi 1 request, kiểm 1 lô hàng — chưa biết kết quả.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kết cục s ∈ S</span><span class="lz-d">Một kết cục cụ thể xảy ra, ví dụ HTH. Đây còn là "chữ", chưa phải số.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hàm X biến thành số</span><span class="lz-d">X(HTH) = 2: đếm số chữ H. Quy tắc này do BẠN chọn, đề bài nói rõ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hỏi xác suất theo số</span><span class="lz-d">P(X = 2), P(X ≥ 2)… — cộng xác suất các kết cục cùng cho ra số đó.</span></div>
</div>
<p><strong>Trực giác — "gom kết cục vào thùng có đánh số".</strong> Hình dung 8 tấm thẻ ghi 8 kết cục. Bạn kê 4 cái thùng ghi 0, 1, 2, 3 và bỏ mỗi thẻ vào thùng có số bằng số chữ H của nó: thùng 0 có 1 thẻ, thùng 1 có 3, thùng 2 có 3, thùng 3 có 1. Xác suất của mỗi thùng chính là (số thẻ trong thùng)/8. Mọi thứ về biến ngẫu nhiên đều là chuyện "đếm trong thùng".</p>
<p><strong>Liên tưởng với code.</strong> Nếu bạn viết Java ở Spring Boot, biến ngẫu nhiên giống một hàm như <code>int heads(String outcome)</code> nhận kết cục (chuỗi "HTH") và trả về một số. Ở Node.js đó là một arrow function <code>outcome =&gt; số</code>. Phần <em>ngẫu nhiên</em> nằm ở chỗ kết cục nào xảy ra, không nằm trong hàm: hàm thì cố định, cái được tung xúc xắc là đầu vào.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tên gọi "biến ngẫu nhiên" gây hiểu lầm.</strong> Nó <em>không</em> phải một "biến" có giá trị thay đổi lung tung, cũng không "ngẫu nhiên" theo nghĩa hàm tự do chọn số bừa. Nó là <strong>một hàm cố định</strong> trên không gian mẫu; chỉ có kết cục là ngẫu nhiên. Vì vậy khi đề viết "X is the number of…", việc đầu tiên là hỏi: <em>kết cục là gì, và quy tắc gán số là gì?</em></p></div>
<p><strong>Nếu… thì sao?</strong> Cùng một không gian mẫu có thể định nghĩa <em>nhiều</em> biến ngẫu nhiên khác nhau. Tung hai xúc xắc (36 kết cục): X₁ = tổng hai mặt, X₂ = mặt lớn hơn, X₃ = |a − b| (hiệu tuyệt đối), X₄ = số mặt 6. Cùng 36 kết cục nhưng bốn bảng phân phối khác nhau. Đề thi chọn biến nào thì bạn tính theo biến đó, đừng nhầm.</p>
<p><strong>Vì sao phải đổi sang số?</strong> Vì với số bạn mới làm được: cộng, so sánh (X ≥ 2), lấy trung bình, vẽ biểu đồ, ước lượng rủi ro. Một tập kết cục toàn chữ thì không có "trung bình của HTH và TTH".</p>
<p><strong>Đời thường.</strong> Một tuần ở ký túc xá, "kết cục" là toàn bộ chuyện xảy ra: bạn ăn gì, ngủ mấy giờ, nộp bài lúc nào. Đặt X = <em>số bữa bạn ăn ở căng-tin trong tuần</em> thì cả tuần phức tạp đó co thành một số 0…21. Ở đồ án SWP391, X = số bug phát hiện sau một sprint; ở web thật, X = thời gian phản hồi của một request (ms). Trong mọi trường hợp: chuyện phức tạp ⇒ một con số.</p>
<p><strong>Góc kẻ xấu.</strong> Hệ thống chống dò mật khẩu thường theo dõi X = <em>số lần đăng nhập sai của một địa chỉ IP trong một phút</em> và chặn khi X vượt ngưỡng. Kẻ tấn công biết điều đó nên trải các lần thử ra nhiều IP, mỗi IP chỉ vài lần, để X của từng IP trông như người dùng bình thường gõ nhầm. Hiểu "X là gì và phân phối của nó ra sao" chính là cách bên phòng thủ chọn ngưỡng.</p>

<h3>2. Rời rạc hay liên tục: câu đề thi nào cũng hỏi</h3>
<p>Theo Montgomery, dựa vào <strong>miền giá trị</strong> (range) của X:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Discrete random variable (BNN rời rạc)</span><span class="v">miền giá trị <strong>hữu hạn</strong> hoặc <strong>vô hạn đếm được</strong> (countably infinite) — liệt kê được từng giá trị thành danh sách 0, 1, 2, 3, …</span></div>
  <div class="kv"><span class="k">Continuous random variable (BNN liên tục)</span><span class="v">miền giá trị là một <strong>khoảng</strong> số thực (hữu hạn hoặc vô hạn) — giữa hai giá trị bất kỳ luôn còn vô số giá trị khác.</span></div>
</div>
<p><strong>Mẹo nhớ: đếm hay đo?</strong> Cái gì <em>đếm</em> được (số lỗi, số khách, số mặt ngửa) thì rời rạc. Cái gì <em>đo</em> bằng thước/cân/đồng hồ (thời gian, khối lượng, nhiệt độ) thì liên tục.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Câu đề bắt đầu bằng gì?</span><span class="lz-d">"The number of …" (số lượng) → nghiêng về rời rạc. "The time / amount / weight / length / volume / temperature of …" → nghiêng về liên tục.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Liệt kê được không?</span><span class="lz-d">Viết được danh sách các giá trị (kể cả danh sách vô hạn 1, 2, 3, …)? Có → rời rạc.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Giữa hai giá trị còn giá trị nào?</span><span class="lz-d">Giữa 2.3 giây và 2.4 giây còn 2.35, 2.351…? Có → liên tục.</span></div>
</div>
<table>
  <thead><tr><th>Biến</th><th>Loại</th><th>Vì sao</th></tr></thead>
  <tbody>
    <tr><td>Số lần tung tới khi ra mặt ngửa đầu tiên</td><td>Rời rạc</td><td>Miền {1, 2, 3, …} vô hạn nhưng đếm được</td></tr>
    <tr><td>Số lỗi 5xx của máy chủ trong một giờ</td><td>Rời rạc</td><td>Đếm: 0, 1, 2, …</td></tr>
    <tr><td>Số bug trong một sprint</td><td>Rời rạc</td><td>Đếm</td></tr>
    <tr><td>Thời gian chờ đến khi có xe buýt</td><td>Liên tục</td><td>Đo bằng đồng hồ; mọi giá trị trong khoảng</td></tr>
    <tr><td>Thời gian phản hồi của API (ms)</td><td>Liên tục</td><td>Đo thời gian</td></tr>
    <tr><td>Nhiệt độ CPU, khối lượng bao gạo, thể tích nước</td><td>Liên tục</td><td>Đo bằng dụng cụ</td></tr>
    <tr><td>Số bàn thắng của một đội</td><td>Rời rạc</td><td>Đếm</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "vô hạn" không có nghĩa là "liên tục".</strong> "Số lần tung tới khi ra ngửa" có thể lớn bao nhiêu cũng được, miền {1, 2, 3, …} vô hạn, nhưng vẫn <strong>đếm được</strong> nên là rời rạc. Câu đề kiểu "Which is NOT TRUE about continuous random variables?" thường đặt phương án "has a countable infinite range" — đó là mô tả của rời rạc, nên là phương án SAI cần chọn.</p></div>
<p><strong>Nếu… thì sao?</strong> Thực tế mọi thiết bị đo đều làm tròn: đồng hồ chỉ ghi đến mili-giây, nên về kỹ thuật "thời gian phản hồi" chỉ nhận các giá trị 1 ms, 2 ms, …. Tuy vậy ta vẫn <em>mô hình hoá</em> nó là liên tục, vì giá trị quá dày và mô hình liên tục tiện hơn. Đề thi luôn theo mô hình: "time", "weight", "amount" ⇒ liên tục.</p>
<p><strong>Vì sao phân loại quan trọng?</strong> Rời rạc: ta <em>liệt kê</em> P(X = x) thành bảng rồi cộng (Chương 3). Liên tục: P(X = x) luôn bằng 0 và xác suất là <em>diện tích</em> dưới đường cong (Chương 4, xem mục 6 bên dưới). Chọn nhầm loại là dùng sai cả bộ công cụ.</p>

<h3>3. Miền giá trị (range): X có thể nhận những số nào?</h3>
<p>Dạng câu thi quen thuộc: "Determine the <strong>range</strong> of the random variable X" — liệt kê mọi giá trị X có thể nhận. Quy trình: (1) xác định thí nghiệm lấy mẫu; (2) tìm giá trị <strong>nhỏ nhất</strong> và <strong>lớn nhất</strong> có thể; (3) cho rời rạc thì viết {a, a+1, …, b}.</p>
<p>Trường hợp hay gặp nhất — <strong>lấy n chi tiết không hoàn lại</strong> (without replacement) từ lô N chi tiết có K chi tiết lỗi, X = số chi tiết lỗi trong mẫu:</p>
<div class="formula"><span class="lbl">Miền giá trị khi lấy mẫu không hoàn lại</span>X ∈ { max(0, n − (N − K)), …, min(n, K) }</div>
<ul>
  <li><strong>N</strong>: số chi tiết của cả lô; <strong>K</strong>: số chi tiết lỗi trong lô; <strong>n</strong>: số chi tiết lấy ra; <strong>N − K</strong>: số chi tiết tốt.</li>
  <li><strong>min(n, K)</strong> là cận trên: không thể có nhiều lỗi hơn cỡ mẫu n, cũng không thể có nhiều lỗi hơn số lỗi có trong lô K.</li>
  <li><strong>max(0, n − (N − K))</strong> là cận dưới: nếu mẫu lớn hơn số chi tiết tốt (n &gt; N − K) thì buộc phải lẫn lỗi. Còn nếu n ≤ N − K thì có thể may mắn lấy toàn đồ tốt, cận dưới là 0.</li>
  <li><strong>Điều kiện:</strong> chỉ dùng cho lấy <em>không hoàn lại</em> (rút từ lô thật). Có hoàn lại thì cận trên là n.</li>
</ul>
<p>Ví dụ kiểm nhanh: lô 10 chi tiết có 7 lỗi (3 tốt), lấy 5. Cận trên min(5, 7) = 5. Cận dưới max(0, 5 − 3) = 2 vì chỉ có 3 chi tiết tốt, lấy 5 thì ít nhất 2 chi tiết lỗi. Miền là {2, 3, 4, 5}. Python vét cạn mọi cách chọn ở ví dụ 3 bên dưới xác nhận điều đó.</p>
<table>
  <thead><tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa</th><th>Miền giá trị thường là</th></tr></thead>
  <tbody>
    <tr><td><em>in a sample of n … without replacement</em></td><td>lấy n chi tiết, không hoàn lại</td><td>{max(0, n − (N − K)), …, min(n, K)}</td></tr>
    <tr><td><em>parts are selected successively until a nonconforming part is obtained</em></td><td>lấy lần lượt tới khi gặp chi tiết lỗi đầu tiên</td><td>{1, 2, …, N − K + 1} (tệ nhất: lấy hết đồ tốt rồi mới gặp lỗi)</td></tr>
    <tr><td><em>the number of tosses until the first head</em></td><td>số lần tung đến khi ra ngửa đầu</td><td>{1, 2, 3, …} (vô hạn đếm được)</td></tr>
    <tr><td><em>the product / sum of …</em></td><td>tích / tổng của các lựa chọn</td><td>liệt kê rồi <strong>bỏ trùng</strong></td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết miền theo cỡ mẫu hoặc cỡ lô thay vì "min(n, K)".</strong> Lô 40 chi tiết có 6 lỗi, lấy 10: nhiều bạn viết {0, …, 10} (lấy n) hoặc {0, …, 40} (lấy N). Sai: không thể có hơn 6 chi tiết lỗi vì cả lô chỉ có 6. Mỗi lần hãy tự hỏi: <em>giá trị lớn nhất bị chặn bởi cái nào nhỏ hơn: cỡ mẫu hay số lỗi có sẵn?</em></p></div>

<h3>4. Dựng bảng phân phối từ không gian mẫu</h3>
<p><strong>Phân phối xác suất (probability distribution)</strong> của biến rời rạc X là bảng ghi mọi giá trị x kèm P(X = x). Dựng bảng từ không gian mẫu chỉ có 4 bước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê S + xác suất</span><span class="lz-d">Mọi kết cục kèm P(s). Đồng khả năng thì mỗi kết cục có 1/|S|.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính X(s) cho từng s</span><span class="lz-d">Áp quy tắc gán số của đề, ghi cạnh mỗi kết cục.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gom theo giá trị x</span><span class="lz-d">Mỗi giá trị x là một "thùng"; cộng xác suất các kết cục trong thùng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm tổng = 1</span><span class="lz-d">Cộng cả cột P(X = x) phải ra đúng 1. Lệch là sót hoặc đếm trùng kết cục.</span></div>
</div>
<p>Với 3 đồng xu cân đối:</p>
<table>
  <thead><tr><th>Kết cục s</th><th>HHH</th><th>HHT</th><th>HTH</th><th>HTT</th><th>THH</th><th>THT</th><th>TTH</th><th>TTT</th></tr></thead>
  <tbody>
    <tr><td>X(s) = số ngửa</td><td>3</td><td>2</td><td>2</td><td>1</td><td>2</td><td>1</td><td>1</td><td>0</td></tr>
    <tr><td>P(s)</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td><td>1/8</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>x</th><th>0</th><th>1</th><th>2</th><th>3</th><th>Tổng</th></tr></thead>
  <tbody>
    <tr><td>Số kết cục</td><td>1</td><td>3</td><td>3</td><td>1</td><td>8</td></tr>
    <tr><td>P(X = x)</td><td>1/8 = 0.1250</td><td>3/8 = 0.3750</td><td>3/8 = 0.3750</td><td>1/8 = 0.1250</td><td>1</td></tr>
  </tbody>
</table>
<p>Từ bảng, mọi câu hỏi về X đều là phép <strong>cộng</strong> ở các cột: P(X ≥ 2) = P(X = 2) + P(X = 3) = 3/8 + 1/8 = 0.5000 (các thùng khác nhau xung khắc nhau nên cộng được, quy tắc cộng bài 2.4).</p>
<p><strong>Nếu… thì sao — kết cục không đồng khả năng?</strong> Khi đó đừng chia cho |S|, hãy dùng P(s) thật. Ví dụ gửi 2 request độc lập, mỗi cái thành công với xác suất 0.9 (số giả định). X = số request thành công: P(X = 2) = 0.9 × 0.9 = 0.81 (quy tắc nhân độc lập, bài 2.6); P(X = 0) = 0.1 × 0.1 = 0.01; P(X = 1) = 2 × 0.9 × 0.1 = 0.18 (có hai kết cục: thành công–thất bại và thất bại–thành công). Tổng 0.81 + 0.18 + 0.01 = 1. Bảng này cũng là kết quả Python in ở cuối ví dụ 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "các giá trị của X đồng khả năng".</strong> Với 3 đồng xu, X nhận 4 giá trị 0, 1, 2, 3 nhưng không phải mỗi giá trị 1/4: giá trị 1 và 2 chiếm 3/8 mỗi cái, còn 0 và 3 chỉ 1/8. Đồng khả năng là các <em>kết cục</em> (HHH, HHT, …), không phải các <em>giá trị</em> của X. Phương án nhiễu trong đề rất hay là đáp số của cách nghĩ sai này (ví dụ 2/6 thay vì xác suất thật).</p></div>
<p><strong>Liên hệ Chương 3.</strong> Bảng P(X = x) này chính là <em>hàm khối xác suất</em> (PMF, probability mass function) f(x) = P(X = x) mà bài 3.3 gọi tên chính thức, cùng với hai điều kiện: mọi f(x) ≥ 0 và tổng bằng 1. Bạn đã tự làm được nó từ không gian mẫu.</p>

<h3>5. Hàm của biến ngẫu nhiên: nhiều giá trị cũ dồn thành một giá trị mới</h3>
<p>Nếu X là biến ngẫu nhiên thì Y = g(X) (bình phương, trừ đi 1, nhân đôi…) cũng là biến ngẫu nhiên. Phân phối của Y suy ra từ X bằng một quy tắc:</p>
<div class="formula"><span class="lbl">Phân phối của Y = g(X)</span>P(Y = y) = Σ P(X = x) cộng trên mọi x thoả g(x) = y</div>
<ul>
  <li><strong>g</strong>: quy tắc biến x thành y (ví dụ g(x) = (x − 1)²); <strong>y</strong>: một giá trị của Y.</li>
  <li>Mỗi giá trị x đi vào đúng <em>một</em> giá trị y, nên mỗi xác suất P(X = x) được dùng đúng một lần.</li>
  <li><strong>Hệ quả:</strong> nếu hai giá trị x khác nhau cho cùng một y thì phải <strong>cộng</strong> hai xác suất; số giá trị của Y có thể ít hơn số giá trị của X.</li>
</ul>
<p>Với X = số ngửa của 3 đồng xu và Y = (X − 1)²: X = 0 → 1, X = 1 → 0, X = 2 → 1, X = 3 → 4. Hai giá trị X = 0 và X = 2 cùng cho Y = 1, nên P(Y = 1) = 1/8 + 3/8 = 0.5000. Đây là chỗ học sinh hay quên cộng; ví dụ 4 tính chi tiết.</p>

<h3>6. Xem trước biến liên tục: không có bảng, chỉ có diện tích</h3>
<p>Với biến liên tục như thời gian chờ T (giây), bạn <strong>không thể</strong> lập bảng "giá trị – xác suất" vì có vô số giá trị. Và điều lạ: với T liên tục, P(T = 3) <strong>bằng 0</strong>. Trực giác: "chờ đúng 3.0000000… giây, không hơn không kém một phần tỉ" thì gần như không bao giờ xảy ra; nếu mỗi giá trị trong một khoảng đều có xác suất dương dù nhỏ thì cộng vô số giá trị sẽ vượt quá 1. Giống một điểm trên cây thước: điểm không có chiều dài, nhưng một đoạn thì có.</p>
<p>Vì vậy với biến liên tục ta hỏi về <strong>khoảng</strong>: P(2 ≤ T ≤ 4). Xác suất đó là <strong>diện tích</strong> dưới đường cong mật độ f(x) trên khoảng đó (bài 4.4). Hệ quả đề thi cần nhớ:</p>
<table>
  <thead><tr><th></th><th>Rời rạc</th><th>Liên tục</th></tr></thead>
  <tbody>
    <tr><td>Mô tả phân phối</td><td>Bảng / hàm khối xác suất f(x) = P(X = x)</td><td>Hàm mật độ f(x); xác suất = diện tích</td></tr>
    <tr><td>P(X = x)</td><td>có thể &gt; 0</td><td>luôn = 0</td></tr>
    <tr><td>P(X &lt; 3) so với P(X ≤ 3)</td><td><strong>khác nhau</strong> (bằng P(X = 3))</td><td>bằng nhau</td></tr>
    <tr><td>Tính xác suất bằng</td><td>cộng</td><td>tích phân / diện tích</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dấu &lt; và ≤ với biến rời rạc.</strong> Với biến liên tục, bỏ hay giữ dấu "=" không đổi xác suất. Với biến rời rạc thì đổi: ở bảng ba đồng xu, P(X &lt; 2) = 1/8 + 3/8 = 0.5000 nhưng P(X ≤ 2) = 0.5000 + 0.3750 = 0.8750. Đọc kỹ "at least" (≥), "more than" (&gt;), "at most" (≤), "fewer than" (&lt;).</p></div>

<h3>7. Bản đồ: từ bài này đến Chương 3 và 4</h3>
<p>Mọi "phân phối có tên" ở các chương sau đều là một câu chuyện cụ thể về một biến ngẫu nhiên. Biết câu chuyện nào ⇒ biết phân phối nào:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bài này: BNN, rời rạc/liên tục, bảng</div><div class="lz-nsub">Biến kết cục thành số, tự dựng bảng bằng cách đếm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3.3 PMF, CDF → 3.4 kỳ vọng, phương sai</div><div class="lz-nsub">Gọi tên chính thức cho bảng bạn vừa dựng; tóm tắt bảng bằng "trung bình" và "độ tản".</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">3.5–3.8 các phân phối rời rạc có tên</div><div class="lz-nsub">Số ngửa trong n lần tung → nhị thức · số lần thử tới thành công đầu → hình học · lấy mẫu không hoàn lại từ lô → siêu bội (chính là ví dụ 3) · số sự kiện trong khoảng → Poisson.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">4.4–4.9 biến liên tục</div><div class="lz-nsub">Mật độ, diện tích, phân phối đều, chuẩn, mũ (thời gian chờ).</div></div></div>
</div>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (dễ) — ba đồng xu.</strong> <em>Đề:</em> Tung 3 đồng xu cân đối. Gọi X là số mặt ngửa. Lập bảng phân phối của X và tính P(X ≥ 2).</p>
<p><em>Nhận diện dạng:</em> "the number of heads" ⇒ BNN rời rạc, đề cho kết cục đồng khả năng ⇒ dựng bảng bằng đếm.</p>
<ol>
  <li>Không gian mẫu: 2 × 2 × 2 = 8 kết cục đồng khả năng, mỗi kết cục xác suất 1/8.</li>
  <li>Gán số: X(HHH) = 3; ba kết cục có đúng 2 chữ H (HHT, HTH, THH); ba kết cục có đúng 1 chữ H (HTT, THT, TTH); X(TTT) = 0.</li>
  <li>Gom thùng: P(X = 0) = 1/8 = 0.1250; P(X = 1) = 3/8 = 0.3750; P(X = 2) = 3/8 = 0.3750; P(X = 3) = 1/8 = 0.1250.</li>
  <li>Kiểm tổng: 1 + 3 + 3 + 1 = 8, nên 8/8 = 1 ✓.</li>
  <li>P(X ≥ 2) = P(X = 2) + P(X = 3) = 3/8 + 1/8 = 4/8.</li>
</ol>
<p>Kết quả: <strong>P(X ≥ 2) = 0.5000</strong>. Nghĩa là: tung 3 đồng xu, khả năng được ít nhất 2 mặt ngửa là một nửa.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction

# Ví dụ 1 / Example 1: tung 3 đồng xu cân đối / toss 3 fair coins
S = ["".join(t) for t in product("HT", repeat=3)]   # không gian mẫu / sample space
p_each = Fraction(1, len(S))                         # 8 kết cục đồng khả năng / 8 equally likely outcomes

def X(outcome):                                      # BNN = hàm: kết cục -&gt; số / RV = function: outcome -&gt; number
    return outcome.count("H")

print("outcome -&gt; X(outcome)")
for s in S:
    print(f"  {s} -&gt; {X(s)}")

table = {}
for s in S:
    table[X(s)] = table.get(X(s), 0) + p_each        # gộp theo giá trị x / group by value x
print("x   P(X = x)")
for x in sorted(table):
    print(f"{x}   {table[x]} = {float(table[x]):.4f}")
print("Sum of probabilities =", sum(table.values()))
p_ge2 = sum(p for x, p in table.items() if x &gt;= 2)
print("P(X &gt;= 2) =", p_ge2, "=", f"{float(p_ge2):.4f}")

# Nếu đồng xu "lệch" hoặc kết cục không đồng khả năng: dùng P(s), không dùng 1/|S|
# If outcomes are NOT equally likely, use P(s), not 1/|S|: 2 independent requests, each succeeds with 0.9
q = Fraction(9, 10)
px = {0: (1 - q) * (1 - q), 1: 2 * q * (1 - q), 2: q * q}
for x in sorted(px):
    print(f"P(X = {x}) = {float(px[x]):.2f}")
print("Sum =", sum(px.values()))</code></pre>
<div class="out">outcome -&gt; X(outcome)
  HHH -&gt; 3
  HHT -&gt; 2
  HTH -&gt; 2
  HTT -&gt; 1
  THH -&gt; 2
  THT -&gt; 1
  TTH -&gt; 1
  TTT -&gt; 0
x   P(X = x)
0   1/8 = 0.1250
1   3/8 = 0.3750
2   3/8 = 0.3750
3   1/8 = 0.1250
Sum of probabilities = 1
P(X &gt;= 2) = 1/2 = 0.5000
P(X = 0) = 0.01
P(X = 1) = 0.18
P(X = 2) = 0.81
Sum = 1</div>

<p><strong>Ví dụ 2 (vừa) — hai xúc xắc, mặt lớn hơn.</strong> <em>Đề:</em> Tung hai con xúc xắc cân đối. Gọi X là <strong>giá trị lớn hơn</strong> trong hai mặt (hai mặt bằng nhau thì X là giá trị chung). Lập bảng phân phối và tính P(X ≥ 5).</p>
<p><em>Nhận diện dạng:</em> kết cục là cặp có thứ tự (a, b), 36 kết cục đồng khả năng; X = max(a, b).</p>
<ol>
  <li>X = 1 chỉ khi cả hai mặt đều là 1: 1 kết cục (1,1).</li>
  <li>X = k nghĩa là max = k: cả hai mặt ≤ k nhưng không phải cả hai ≤ k − 1. Đếm: k × k − (k − 1) × (k − 1) = 2k − 1 kết cục.</li>
  <li>Vậy số kết cục theo k = 1…6 là 1, 3, 5, 7, 9, 11; tổng 36 ✓ (1 + 3 + 5 + 7 + 9 + 11 = 36).</li>
  <li>P(X = k) = (2k − 1)/36: 1/36, 3/36, 5/36, 7/36, 9/36, 11/36 (≈ 0.0278, 0.0833, 0.1389, 0.1944, 0.2500, 0.3056).</li>
  <li>P(X ≥ 5) = P(X = 5) + P(X = 6) = 9/36 + 11/36 = 20/36 = 5/9.</li>
</ol>
<p>Kết quả: <strong>P(X ≥ 5) ≈ 0.5556</strong>. Lưu ý: nếu coi 6 giá trị đồng khả năng sẽ ra 2/6 = 0.3333 — sai, vì giá trị lớn xảy ra qua nhiều kết cục hơn.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction

# Ví dụ 2 / Example 2: tung 2 con xúc xắc, X = giá trị lớn hơn / roll 2 dice, X = the larger value
S = list(product(range(1, 7), repeat=2))             # 36 cặp có thứ tự / 36 ordered pairs
p_each = Fraction(1, 36)

table = {}
for a, b in S:
    x = max(a, b)
    table[x] = table.get(x, 0) + p_each

print("x   count  P(X = x)")
for x in sorted(table):
    print(f"{x}   {int(table[x] * 36):&gt;5}  {table[x]} = {float(table[x]):.4f}")
print("Check formula (2x - 1)/36:", all(table[x] == Fraction(2 * x - 1, 36) for x in table))
print("Sum =", sum(table.values()))
p = sum(table[x] for x in (5, 6))
print("P(X &gt;= 5) =", p, "=", f"{float(p):.4f}")
# Sai lầm: coi 6 giá trị đồng khả năng / mistake: treating 6 values as equally likely
print("Wrong answer 2/6 =", f"{2 / 6:.4f}")</code></pre>
<div class="out">x   count  P(X = x)
1       1  1/36 = 0.0278
2       3  1/12 = 0.0833
3       5  5/36 = 0.1389
4       7  7/36 = 0.1944
5       9  1/4 = 0.2500
6      11  11/36 = 0.3056
Check formula (2x - 1)/36: True
Sum = 1
P(X &gt;= 5) = 5/9 = 0.5556
Wrong answer 2/6 = 0.3333</div>

<p><strong>Ví dụ 3 (khó, dạng FE) — lô chip, miền giá trị và bảng.</strong> <em>Đề:</em> Một lô 20 chip có 4 chip lỗi. Lấy ngẫu nhiên <strong>5 chip không hoàn lại</strong> (without replacement). X là số chip lỗi trong mẫu. (a) Tìm miền giá trị của X. (b) Lập bảng phân phối. (c) Tính P(X ≥ 1). (d) Nếu lấy lần lượt từng chip cho đến khi gặp chip lỗi đầu tiên, miền giá trị của số chip phải lấy là gì?</p>
<p><em>Nhận diện dạng:</em> "without replacement" + "number of defective in a sample" ⇒ dựng bảng bằng <strong>tổ hợp</strong> (bài 2.3). Mỗi mẫu 5 chip là một kết cục; mọi mẫu đồng khả năng.</p>
<ol>
  <li>(a) Cận trên min(5, 4) = 4; cận dưới max(0, 5 − 16) = 0. Miền {0, 1, 2, 3, 4}.</li>
  <li>Số mẫu có thể: C(20, 5) = 15504 (đọc "tổ hợp chập 5 của 20", công thức C(n, k) = n! / (k!(n − k)!), bài 2.3).</li>
  <li>(b) Mẫu có đúng x chip lỗi: chọn x trong 4 chip lỗi và 5 − x trong 16 chip tốt, số cách C(4, x) × C(16, 5 − x). Với x = 0: C(16, 5) = 4368; x = 1: 4 × C(16, 4) = 4 × 1820 = 7280; x = 2: 6 × C(16, 3) = 6 × 560 = 3360; x = 3: 4 × C(16, 2) = 4 × 120 = 480; x = 4: 1 × 16 = 16.</li>
  <li>Kiểm tổng số cách: 4368 + 7280 + 3360 + 480 + 16 = 15504 ✓.</li>
  <li>Xác suất = số cách / 15504: P(X = 0) ≈ 0.2817, P(X = 1) ≈ 0.4696, P(X = 2) ≈ 0.2167, P(X = 3) ≈ 0.0310, P(X = 4) ≈ 0.0010.</li>
  <li>(c) P(X ≥ 1) = 1 − P(X = 0) = 1 − 0.2817 = 0.7183 (dùng biến cố bù, bài 2.4).</li>
  <li>(d) Tệ nhất là lấy hết 16 chip tốt rồi mới gặp chip lỗi ở lần thứ 17: miền {1, 2, …, 17}, tức N − K + 1 = 20 − 4 + 1.</li>
</ol>
<p>Kết quả: miền {0, 1, 2, 3, 4}; <strong>P(X ≥ 1) ≈ 0.7183</strong>; miền ở (d) là {1, …, 17}. Nghĩa là: lấy 5 chip từ lô này, khoảng 72% khả năng có ít nhất một chip lỗi. (Phân phối này sẽ có tên "siêu bội" ở bài 3.7.) Cuối chương trình còn một phép vét cạn kiểm công thức miền với lô 10 chi tiết có 7 lỗi: các giá trị thật sự xảy ra là 2…5, trùng công thức.</p>
<pre><code class="language-python">from math import comb

# Ví dụ 3 / Example 3: lô 20 chip có 4 chip lỗi, lấy 5 chip không hoàn lại
# batch of 20 chips with 4 defective, sample 5 without replacement
N, K, n = 20, 4, 5
lo = max(0, n - (N - K))
hi = min(n, K)
print(f"Range of X: {lo}, ..., {hi}")

total = comb(N, n)
print("Number of equally likely samples C(20, 5) =", total)
print("x  ways = C(4, x) * C(16, 5 - x)   P(X = x)")
cum = 0
for x in range(lo, hi + 1):
    ways = comb(K, x) * comb(N - K, n - x)
    cum += ways
    print(f"{x}  {ways:&gt;5}                         {ways / total:.4f}")
print("Total ways =", cum, "(must equal", total, ")")
print("P(X &gt;= 1) = 1 - P(X = 0) =", f"{1 - comb(16, 5) / total:.4f}")

# Chọn lần lượt tới khi gặp chip lỗi: số chip phải lấy / pick one by one until a defective one
print("Until first defective, range: 1 ...", N - K + 1)

# Kiểm công thức miền bằng vét cạn / check the range formula by brute force
from itertools import combinations
N2, K2, n2 = 10, 7, 5          # 10 chi tiết, 7 lỗi, lấy 5 / 10 parts, 7 defective, sample 5
lot = ["bad"] * K2 + ["good"] * (N2 - K2)
seen = sorted({sum(1 for i in c if lot[i] == "bad") for c in combinations(range(N2), n2)})
print("Brute-force values of X:", seen)
print("Formula:", max(0, n2 - (N2 - K2)), "to", min(n2, K2))</code></pre>
<div class="out">Range of X: 0, ..., 4
Number of equally likely samples C(20, 5) = 15504
x  ways = C(4, x) * C(16, 5 - x)   P(X = x)
0   4368                         0.2817
1   7280                         0.4696
2   3360                         0.2167
3    480                         0.0310
4     16                         0.0010
Total ways = 15504 (must equal 15504 )
P(X &gt;= 1) = 1 - P(X = 0) = 0.7183
Until first defective, range: 1 ... 17
Brute-force values of X: [2, 3, 4, 5]
Formula: 2 to 5</div>

<p><strong>Ví dụ 4 (khó hơn) — hàm của BNN và "bỏ trùng giá trị".</strong> <em>Đề:</em> (a) X là số mặt ngửa của 3 đồng xu cân đối, Y = (X − 1)². Lập bảng phân phối của Y. (b) Một tấm ván có thể đặt hàng với độ dày 0.2, 0.4 hoặc 0.5. Có hai đơn hàng độc lập, Z là <strong>tích</strong> hai độ dày. Tìm miền giá trị của Z.</p>
<p><em>Nhận diện dạng:</em> (a) hàm của BNN ⇒ gom các x cùng y rồi <strong>cộng</strong> xác suất. (b) "range of the product" ⇒ liệt kê mọi cặp rồi bỏ giá trị trùng.</p>
<ol>
  <li>(a) Bảng X: 0 → 1/8, 1 → 3/8, 2 → 3/8, 3 → 1/8. Áp g: x = 0 → y = 1; x = 1 → y = 0; x = 2 → y = 1; x = 3 → y = 4.</li>
  <li>P(Y = 0) = P(X = 1) = 3/8 = 0.3750.</li>
  <li>P(Y = 1) = P(X = 0) + P(X = 2) = 1/8 + 3/8 = 4/8 = 0.5000 (hai giá trị x dồn vào y = 1).</li>
  <li>P(Y = 4) = P(X = 3) = 1/8 = 0.1250. Kiểm: 0.3750 + 0.5000 + 0.1250 = 1 ✓.</li>
  <li>(b) Có 3 × 3 = 9 cặp có thứ tự. Các tích: 0.2×0.2 = 0.04; 0.2×0.4 = 0.08; 0.2×0.5 = 0.10; 0.4×0.4 = 0.16; 0.4×0.5 = 0.20; 0.5×0.5 = 0.25. Cặp (0.2, 0.4) và (0.4, 0.2) cho cùng tích 0.08, tương tự hai cặp khác.</li>
  <li>Sau khi bỏ trùng còn 6 giá trị phân biệt.</li>
</ol>
<p>Kết quả: Y nhận 0, 1, 4 với xác suất <strong>0.3750, 0.5000, 0.1250</strong>; miền của Z là <strong>{0.04, 0.08, 0.10, 0.16, 0.20, 0.25}</strong> (6 giá trị, không phải 9). Nghĩa là: số giá trị khác nhau của một hàm của BNN có thể ít hơn số cách chọn.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 4a / Example 4a: Y = (X - 1)^2 với X = số mặt ngửa của 3 đồng xu
# Y = (X - 1)^2 where X = number of heads in 3 tosses
px = {0: Fraction(1, 8), 1: Fraction(3, 8), 2: Fraction(3, 8), 3: Fraction(1, 8)}
py = {}
for x, p in px.items():
    y = (x - 1) ** 2
    py[y] = py.get(y, 0) + p                      # nhiều x cùng y thì CỘNG / several x with same y: ADD
print("x -&gt; y = (x - 1)^2")
for x in px:
    print(f"  {x} -&gt; {(x - 1) ** 2}")
print("y   P(Y = y)")
for y in sorted(py):
    print(f"{y}   {py[y]} = {float(py[y]):.4f}")
print("Sum =", sum(py.values()))

# Ví dụ 4b / Example 4b: hai đơn hàng, độ dày 0.2, 0.4, 0.5; Z = tích hai độ dày
# two orders, thickness 0.2, 0.4 or 0.5; Z = product of the two thicknesses
d = [0.2, 0.4, 0.5]
pairs = [(a, b) for a in d for b in d]
values = sorted({round(a * b, 2) for a, b in pairs})
print("Ordered pairs:", len(pairs))
print("Distinct values of Z:", len(values))
print("Range of Z:", values)</code></pre>
<div class="out">x -&gt; y = (x - 1)^2
  0 -&gt; 1
  1 -&gt; 0
  2 -&gt; 1
  3 -&gt; 4
y   P(Y = y)
0   3/8 = 0.3750
1   1/2 = 0.5000
4   1/8 = 0.1250
Sum = 1
Ordered pairs: 9
Distinct values of Z: 6
Range of Z: [0.04, 0.08, 0.1, 0.16, 0.2, 0.25]</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình sau <em>thấy</em> ba điều: (1) tần suất mô phỏng 3 đồng xu khớp bảng lý thuyết 1/8, 3/8, 3/8, 1/8 (cột # là biểu đồ cột bằng chữ); (2) "số lần tung đến mặt ngửa đầu tiên" có miền vô hạn đếm được — trong 100000 lần mô phỏng, giá trị lớn nhất gặp là 18 chứ không dừng ở một cận nào; (3) với biến liên tục (số thực ngẫu nhiên trong [0, 1)), trong một triệu lần rút có <strong>0</strong> lần đúng bằng 0.5, nhưng khoảng [0.49, 0.51] (độ dài 0.02) chiếm khoảng 2% — P(X = a) = 0 mà P(a ≤ X ≤ b) &gt; 0.</p>
<p>Cách chạy: lưu mã thành tệp <code>mo-phong.py</code>, mở terminal rồi gõ <code>python3 mo-phong.py</code> (Mac) hoặc <code>py mo-phong.py</code> (Windows). Vì có <code>random.seed(291)</code> nên mỗi lần chạy ra đúng cùng một kết quả; bỏ dòng seed thì mỗi lần ra số hơi khác nhưng vẫn gần lý thuyết.</p>
<pre><code class="language-python">import random

random.seed(291)

# 1) Mô phỏng 3 đồng xu 200000 lần / simulate 3 coins 200000 times
N = 200000
count = [0, 0, 0, 0]
for _ in range(N):
    heads = sum(random.random() &lt; 0.5 for _ in range(3))
    count[heads] += 1
theory = [1 / 8, 3 / 8, 3 / 8, 1 / 8]
print("x  freq     theory   bar")
for x in range(4):
    f = count[x] / N
    print(f"{x}  {f:.4f}   {theory[x]:.4f}   {'#' * round(f * 60)}")

# 2) Số lần tung tới mặt ngửa đầu tiên: miền giá trị vô hạn đếm được
# tosses until first head: countably infinite range
M = 100000
firsts = []
for _ in range(M):
    k = 1
    while random.random() &gt;= 0.5:
        k += 1
    firsts.append(k)
print("Largest value seen in", M, "trials:", max(firsts))
for k in range(1, 6):
    print(f"P(X = {k}): simulated {firsts.count(k) / M:.4f}, exact {0.5 ** k:.4f}")

# 3) Liên tục: P(X = a) = 0, nhưng P(a &lt;= X &lt;= b) &gt; 0 / continuous: P(X = a) = 0
K = 1000000
hit = 0
inside = 0
for _ in range(K):
    u = random.random()
    if u == 0.5:
        hit += 1
    if 0.49 &lt;= u &lt;= 0.51:
        inside += 1
print("Uniform draws:", K)
print("Draws exactly equal to 0.5:", hit)
print("Draws in [0.49, 0.51]:", inside, "-&gt;", f"{inside / K:.4f}", "(exact 0.0200)")</code></pre>
<div class="out">x  freq     theory   bar
0  0.1255   0.1250   ########
1  0.3769   0.3750   #######################
2  0.3728   0.3750   ######################
3  0.1249   0.1250   #######
Largest value seen in 100000 trials: 18
P(X = 1): simulated 0.4999, exact 0.5000
P(X = 2): simulated 0.2508, exact 0.2500
P(X = 3): simulated 0.1248, exact 0.1250
P(X = 4): simulated 0.0629, exact 0.0625
P(X = 5): simulated 0.0313, exact 0.0312
Uniform draws: 1000000
Draws exactly equal to 0.5: 0
Draws in [0.49, 0.51]: 19940 -&gt; 0.0199 (exact 0.0200)</div>
<p>Đọc kết quả: tần suất 0.1255, 0.3769, 0.3728, 0.1249 lệch lý thuyết chưa tới 0.003 — đó là luật số lớn (bài 2.4). Ở phần hình học, P(X = k) = 0.5<sup>k</sup>: giá trị càng lớn càng hiếm nhưng không bao giờ "hết" — nên miền là vô hạn (đếm được). Ở phần liên tục, <strong>0</strong> lần trùng đúng 0.5 trong một triệu lần minh hoạ P(X = a) = 0.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong Progress Test và Final Exam:</strong></p>
<ul>
  <li><strong>"Which of the following random variables is NOT continuous?"</strong> — bốn phương án gồm ba đại lượng đo được (thời gian, khối lượng, thể tích) và một đại lượng đếm (số bàn thắng, số học sinh vắng): chọn đại lượng đếm. Câu hỏi đảo "Identify as discrete or continuous" cho một đại lượng đo (ví dụ lượng đường trong quả táo) thì đáp án là liên tục.</li>
  <li><strong>"Which is NOT TRUE about continuous random variables?"</strong> — phương án sai thường là "has a countable infinite range".</li>
  <li><strong>"Determine the range of the random variable…"</strong> — lô hàng có chi tiết lỗi, lấy mẫu không hoàn lại (miền bị chặn bởi min(n, K)), lấy lần lượt đến khi gặp lỗi (kết thúc ở N − K + 1), hoặc "tích/tổng của hai lựa chọn" (liệt kê rồi bỏ trùng). Đề thường có thêm phương án "None of the other choices is correct".</li>
  <li><strong>Từ bảng kết cục dựng bảng P(X = x)</strong> rồi hỏi P(X ≥ a); phương án nhiễu là đáp số của việc coi các giá trị đồng khả năng. Câu về PMF/CDF ở Chương 3 xây trên kỹ năng này.</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số do bài này đặt; đáp số kiểm bằng <code>06-de.py</code>):</p>

<p><strong>Câu 1.</strong> Which of the following random variables is NOT continuous?<br>
A. the weight of a bag of rice &nbsp; B. the temperature of a CPU &nbsp; C. the duration of a phone call &nbsp; D. the number of pages a printer prints in a day</p>
<p><em>Đáp án: D.</em> Từ khoá "the number of" = đếm ⇒ rời rạc. A, B, C đều là đại lượng đo (weight, temperature, duration). Phương án hấp dẫn nhất là C, vì "số giây" của cuộc gọi trông như số nguyên, nhưng thời lượng là đại lượng đo nên vẫn liên tục theo mô hình.</p>

<p><strong>Câu 2.</strong> A batch of 40 machined parts contains 6 that do not conform to customer requirements. A sample of 10 parts is selected <strong>without replacement</strong>. Determine the range of X, the number of nonconforming parts in the sample.<br>
A. {0, 1, …, 10} &nbsp; B. {0, 1, …, 6} &nbsp; C. {0, 1, …, 40} &nbsp; D. {1, 2, …, 6}</p>
<p><em>Đáp án: B.</em> Cận trên min(10, 6) = 6; cận dưới max(0, 10 − 34) = 0. A dùng cỡ mẫu, C dùng cỡ lô: hấp dẫn vì "mẫu 10" và "lô 40" nằm ngay trong đề, nhưng cả lô chỉ có 6 chi tiết lỗi. D bỏ giá trị 0 — sai vì có thể lấy toàn chi tiết tốt.</p>

<p><strong>Câu 3.</strong> A batch of 300 parts contains 12 nonconforming parts. Parts are selected successively, without replacement, until a nonconforming part is obtained. Determine the range of X, the number of parts selected.<br>
A. [1, 300] &nbsp; B. [1, 12] &nbsp; C. [1, 289] &nbsp; D. [0, 288]</p>
<p><em>Đáp án: C.</em> Tệ nhất là lấy hết 288 chi tiết tốt rồi chi tiết thứ 289 là lỗi: N − K + 1 = 300 − 12 + 1 = 289; tốt nhất là gặp lỗi ngay lần đầu (X = 1). A hấp dẫn vì "lấy tới khi hết lô"; nhưng ta dừng ngay khi gặp lỗi đầu tiên, không phải lấy hết. B nhầm với số lỗi; D bắt đầu từ 0 trong khi X đếm số chi tiết đã lấy nên tối thiểu là 1.</p>

<p><strong>Câu 4.</strong> Two fair dice are rolled. Let X = |a − b| be the absolute difference of the two faces. Find P(X ≥ 3).<br>
A. 0.3333 &nbsp; B. 0.1667 &nbsp; C. 0.5000 &nbsp; D. 0.2857</p>
<p><em>Đáp án: A.</em> Trong 36 cặp có thứ tự: X = 3 có 6 cặp, X = 4 có 4 cặp, X = 5 có 2 cặp ⇒ 12/36 = 0.3333. B = P(X &gt; 3) = 6/36 (đọc "≥" thành "&gt;"). C là 3/6: coi sáu giá trị 0…5 đồng khả năng. D = 6/21: đếm cặp <em>không thứ tự</em> như thể đồng khả năng — nhưng cặp (1, 4) có hai cách xảy ra còn cặp (3, 3) chỉ một cách nên không đồng khả năng.</p>

<p><strong>Câu 5.</strong> Let X be the number of heads in 3 tosses of a fair coin and Y = (X − 1)². Find P(Y = 1).<br>
A. 0.1250 &nbsp; B. 0.5000 &nbsp; C. 0.3750 &nbsp; D. 0.3333</p>
<p><em>Đáp án: B.</em> Y = 1 khi X = 0 hoặc X = 2: 1/8 + 3/8 = 0.5000. A chỉ lấy X = 0 và C chỉ lấy X = 2 (quên một giá trị x dồn vào y = 1). D = 1/3: coi ba giá trị của Y (0, 1, 4) đồng khả năng.</p>

<p><strong>Câu 6.</strong> Let X be the number of tosses of a fair coin needed to obtain the first head. Which statement is correct?<br>
A. X is continuous because it can be arbitrarily large &nbsp; B. X is discrete with range {1, 2, …, 10} &nbsp; C. X is neither discrete nor continuous &nbsp; D. X is discrete with a countably infinite range {1, 2, 3, …}</p>
<p><em>Đáp án: D.</em> X đếm số lần tung, mọi giá trị nguyên dương đều có thể (dù hiếm), danh sách vô hạn nhưng liệt kê được ⇒ rời rạc, vô hạn đếm được. A hấp dẫn vì "lớn tuỳ ý" nhưng vô hạn không có nghĩa là liên tục (xem bẫy mục 2). B tự đặt một cận trên không có trong đề.</p>
<div class="out">Q2 range of X: 0 to 6
Q3 range of X: 1 to 289
Q4 P(X = 0) = 1/6 = 0.1667
Q4 P(X = 1) = 5/18 = 0.2778
Q4 P(X = 2) = 2/9 = 0.2222
Q4 P(X = 3) = 1/6 = 0.1667
Q4 P(X = 4) = 1/9 = 0.1111
Q4 P(X = 5) = 1/18 = 0.0556
Q4 P(X &gt;= 3) = 0.3333
Q4 P(X &gt; 3) = 0.1667   (strict &gt; instead of &gt;=)
Q4 values equally likely 3/6 = 0.5000
Q4 unordered pairs counted equally: 6 / 21 = 0.2857
Q5 P(Y = 1) = 0.5000
Q5 only X = 0: 0.1250 | only X = 2: 0.3750 | only P(X = 1): 0.3750
Q5 three values of Y equally likely 1/3 = 0.3333</div>
<p><strong>(c) Mẹo làm nhanh + tự kiểm.</strong></p>
<ul>
  <li>Phân loại: nhìn <em>danh từ đầu tiên</em>. "number of" ⇒ rời rạc; "time/weight/amount/volume/length/temperature" ⇒ liên tục.</li>
  <li>Miền giá trị lấy mẫu: gạch hai cận min(n, K) và max(0, n − (N − K)); cận trên không bao giờ vượt cả cỡ mẫu lẫn số lỗi có sẵn.</li>
  <li>Đếm kết cục: bảng phân phối luôn có tổng xác suất đúng bằng 1 — phép kiểm rẻ nhất; mọi xác suất phải trong [0, 1].</li>
  <li>Ước lượng độ lớn: P(X ≥ a) ở vùng "đuôi" của bảng thì nhỏ, ở gần giữa thì lớn; nếu đáp số ngược trực giác (ví dụ P(X ≥ 5) của max hai xúc xắc nhỏ hơn 0.3) hãy tính lại.</li>
  <li>Phương án "None of the other choices is correct": chỉ chọn khi bạn đã tính được đáp số và nó không khớp phương án nào.</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> coi các giá trị của X đồng khả năng; dùng n hoặc N làm cận trên của miền; quên cộng khi nhiều x dồn vào một y; nhầm "≥" với "&gt;"; cho rằng vô hạn thì liên tục; đếm cặp không thứ tự như đồng khả năng.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi phân tích log hay đo hệ thống, việc đầu tiên là phân loại đại lượng: <strong>đếm</strong> (số request mỗi giây, số lỗi 5xx mỗi phút, số bug mỗi sprint) hay <strong>đo</strong> (độ trễ, dung lượng bộ nhớ dùng, thời gian xử lý). Loại đại lượng quyết định cách tóm tắt và vẽ: đại lượng đếm vẽ biểu đồ cột theo từng giá trị và đặt cảnh báo theo ngưỡng; đại lượng đo vẽ histogram và báo cáo phân vị như p95 (95% request nhanh hơn mức này). Trong các hệ giám sát như Prometheus, "bộ đếm" (counter) và "histogram" cho độ trễ chính là hai kiểu đại lượng này. Với dữ liệu trong PostgreSQL, đếm là <code>COUNT(*)</code> còn phân vị là <code>percentile_cont</code>; trong Excel hay Python bạn dựng bảng tần số rồi chia cho tổng để ra phân phối thực nghiệm. Ví dụ giả định (số giả định): trang đăng ký của cuongthai.com mỗi phút nhận một số lượt thất bại X; bạn đếm X trong 1000 phút, lập bảng tần suất — đó chính là phân phối thực nghiệm của X.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Biến ngẫu nhiên là gì? Khác biến trong code thế nào?"</strong> — Là một hàm cố định gán mỗi kết cục của thí nghiệm một số thực; phần ngẫu nhiên nằm ở kết cục, không nằm ở hàm. Giống một hàm trong code nhận đầu vào ngẫu nhiên.</li>
  <li><strong>"Số request mỗi giây và độ trễ mỗi request, loại nào rời rạc, loại nào liên tục? Hệ quả?"</strong> — Số request đếm được nên rời rạc, độ trễ đo được nên liên tục (theo mô hình). Rời rạc: nói P(X = k); liên tục: chỉ nói xác suất trong một khoảng hoặc phân vị như p95.</li>
  <li><strong>"Vì sao P(X = x) = 0 với biến liên tục mà giá trị vẫn xảy ra?"</strong> — Vì có vô số giá trị, mỗi giá trị riêng lẻ có "bề rộng" bằng 0; xác suất nằm ở khoảng (diện tích), giống một điểm trên thước không có chiều dài nhưng thước có.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
  <li><strong>Biến chỉ báo (indicator).</strong> Với mỗi lần tung, đặt I = 1 nếu ngửa, 0 nếu sấp. Khi đó X = I₁ + I₂ + I₃ là tổng ba biến chỉ báo; chương trình 08 xác nhận bảng giống hệt: 1/8, 3/8, 3/8, 1/8. Cách "chia nhỏ rồi cộng" này là nền để suy kỳ vọng của nhị thức ở bài 3.5.</li>
  <li><strong>Biến hỗn hợp.</strong> Có biến không rời rạc cũng không liên tục: ví dụ 30% khách không phải chờ (chờ đúng 0 phút), còn lại chờ đều trong 0…10 phút. Giá trị 0 có xác suất dương (0.3), phần còn lại liên tục. Mô phỏng ở 08 cho tỉ lệ chờ đúng 0 phút ≈ 0.2987 (mô hình 0.3000) và tỉ lệ 0 &lt; chờ ≤ 5 phút ≈ 0.3500 (mô hình 0.35). Giáo trình MAS291 không đòi loại này.</li>
  <li><strong>Hàm phân phối tích luỹ F(x) = P(X ≤ x)</strong> định nghĩa được cho <em>cả</em> hai loại biến, nên là công cụ chung (bài 3.3 và 4.4). Ngoài ra, định nghĩa chặt của toán học đòi hỏi X là "hàm đo được" — chi tiết này không cần cho thi.</li>
</ul>
<pre><code class="language-python">import random
from itertools import product
from fractions import Fraction

# 1) BNN chỉ báo: X = I1 + I2 + I3, mỗi I là 1 nếu tung ra ngửa / indicator variables
table = {}
for outcome in product([0, 1], repeat=3):
    x = sum(outcome)
    table[x] = table.get(x, 0) + Fraction(1, 8)
print("X = I1 + I2 + I3:", {x: str(p) for x, p in sorted(table.items())})

# 2) Biến hỗn hợp: 30% khách không phải chờ (0 phút), còn lại chờ đều trong [0, 10] phút
# mixed variable: 30% wait exactly 0 minutes, the rest wait uniformly in [0, 10]
random.seed(291)
N = 200000
zeros = 0
waits = []
for _ in range(N):
    if random.random() &lt; 0.3:
        zeros += 1
        waits.append(0.0)
    else:
        waits.append(random.uniform(0, 10))
print("Share with wait exactly 0:", f"{zeros / N:.4f}", "(model 0.3000)")
print("Share with 0 &lt; wait &lt;= 5:", f"{sum(1 for w in waits if 0 &lt; w &lt;= 5) / N:.4f}", "(model 0.3500)")</code></pre>
<div class="out">X = I1 + I2 + I3: {0: '1/8', 1: '3/8', 2: '3/8', 3: '1/8'}
Share with wait exactly 0: 0.2987 (model 0.3000)
Share with 0 &lt; wait &lt;= 5: 0.3500 (model 0.3500)</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li><strong>Tính tay trước:</strong> tung 4 đồng xu cân đối, X = số mặt ngửa. Lập bảng P(X = x) (16 kết cục đồng khả năng) và tính P(X ≥ 3).</li>
  <li>Phân loại và giải thích bằng một từ khoá: (i) số tin nhắn bạn nhận trong một ngày; (ii) thời gian từ lúc bấm nút đến khi trang tải xong; (iii) số lần phải thử tới khi mở khoá được điện thoại; (iv) lượng điện năng tiêu thụ của phòng trọ trong tháng.</li>
  <li>Lô 12 chi tiết có 3 chi tiết lỗi, lấy 4 không hoàn lại, X = số chi tiết lỗi. Tìm miền giá trị rồi tính P(X = 0) bằng tổ hợp.</li>
  <li>Chạy <code>07-thuc-hanh.py</code> (hoặc tự viết) để kiểm câu 1 và 3.</li>
</ol>
<p><strong>Đạt khi:</strong> câu 1 ra 0.0625, 0.2500, 0.3750, 0.2500, 0.0625 và P(X ≥ 3) = 5/16 = 0.3125; câu 2: (i) rời rạc, (ii) liên tục, (iii) rời rạc (vô hạn đếm được), (iv) liên tục; câu 3: miền {0, 1, 2, 3} và P(X = 0) = 126/495 ≈ 0.2545.</p></div>
<div class="out">P(X = 0) = 1/16 = 0.0625
P(X = 1) = 1/4 = 0.2500
P(X = 2) = 3/8 = 0.3750
P(X = 3) = 1/4 = 0.2500
P(X = 4) = 1/16 = 0.0625
P(X &gt;= 3) = 5/16
Range: 0 to 3
P(X = 0) = 0.2545 = 126 / 495</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Random variable (biến ngẫu nhiên)</span><span class="v">hàm gán mỗi kết cục trong không gian mẫu một số thực; viết bằng chữ hoa X.</span></div>
  <div class="kv"><span class="k">Range (miền giá trị)</span><span class="v">tập mọi giá trị X có thể nhận.</span></div>
  <div class="kv"><span class="k">Discrete (rời rạc)</span><span class="v">miền hữu hạn hoặc vô hạn đếm được; thường là đại lượng đếm.</span></div>
  <div class="kv"><span class="k">Continuous (liên tục)</span><span class="v">miền là một khoảng số thực; thường là đại lượng đo.</span></div>
  <div class="kv"><span class="k">Countably infinite (vô hạn đếm được)</span><span class="v">vô hạn nhưng liệt kê được thành danh sách 1, 2, 3, …</span></div>
  <div class="kv"><span class="k">Probability distribution (phân phối xác suất)</span><span class="v">mô tả mọi giá trị của X kèm xác suất; với rời rạc là bảng P(X = x).</span></div>
  <div class="kv"><span class="k">Without replacement (không hoàn lại)</span><span class="v">lấy xong không trả lại, nên các lần lấy không độc lập.</span></div>
  <div class="kv"><span class="k">Nonconforming (không đạt yêu cầu)</span><span class="v">cách đề thi nói "chi tiết lỗi".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Biến ngẫu nhiên X là một <strong>hàm</strong> từ không gian mẫu vào số thực; P(X = x) là tổng xác suất các kết cục cho ra x.</li>
  <li>Cùng một không gian mẫu có thể định nghĩa nhiều biến ngẫu nhiên; luôn xác định rõ quy tắc gán số.</li>
  <li><strong>Đếm ⇒ rời rạc, đo ⇒ liên tục</strong>; vô hạn đếm được vẫn là rời rạc.</li>
  <li>Miền giá trị khi lấy mẫu không hoàn lại: từ max(0, n − (N − K)) đến min(n, K); lấy tới khi gặp lỗi đầu: 1 đến N − K + 1.</li>
  <li>Dựng bảng: liệt kê kết cục, gán X, gom theo giá trị, cộng xác suất, kiểm tổng bằng 1; các giá trị của X thường không đồng khả năng.</li>
  <li>Biến liên tục: P(X = x) = 0, xác suất là diện tích trên khoảng; rời rạc thì &lt; và ≤ khác nhau.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Bài 2.3 — Không gian mẫu, biến cố và đếm kết cục</span><span class="lc-sub">Nền của bài này: liệt kê không gian mẫu và đếm bằng tổ hợp.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 3.3 — PMF và CDF</span><span class="lc-sub">Bài kế tiếp: gọi tên chính thức cho bảng P(X = x) bạn vừa dựng.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Bài 4.4 — Biến liên tục: mật độ, diện tích và CDF</span><span class="lc-sub">Vì sao P(X = x) = 0 và xác suất là diện tích.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML bài 8.4 — Biến ngẫu nhiên, kỳ vọng và phương sai</span><span class="lc-sub">Muốn học sâu: cùng chủ đề dưới góc nhìn học máy.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE có câu phân loại biến và tìm miền giá trị.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Random_variable" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Random variable</span><span class="lc-sub">Định nghĩa chuẩn, rời rạc và liên tục, ví dụ.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.9 — 🧪 Exercises 2: probability, conditioning, Bayes + 🛠 Project milestone 1|||2.9 — 🧪 Bài tập chương 2: xác suất, điều kiện, Bayes + 🛠 Mốc dự án 1",
      slug: "mas291-d2-9-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp chương 2 (đếm, cộng, điều kiện, Bayes, độ tin cậy, biến ngẫu nhiên) kèm rubric, lời giải Python và mốc dự án 1 trên dữ liệu thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.9 · 🧪 Chapter 2 exercises + 🛠 Project milestone 1 · Montgomery Sections 2.1–2.8 — FLM sessions 3–8</span>
<h2>Eight exercises that pull Chapter 2 together — and the first project milestone: turning real data into probabilities</h2>
<p class="lead">The six lessons before this one gave you the whole Chapter 2 toolbox: sample spaces, counting, the addition rule, conditioning, independence, Bayes, random variables. Here you use them all at once, as in a real exam: eight exercises of rising difficulty (one with a long English statement), a marking rubric, step-by-step solutions with Python that really ran — and Project Milestone 1, where you apply the same tools to the dataset of your <em>Computer Project</em>.</p>

<div class="callout ok"><strong>This part corresponds to:</strong> Montgomery &amp; Runger Sections <strong>2.1–2.8</strong> (sample spaces, events, interpretations of probability, addition rule, conditional probability, multiplication and total probability, independence, Bayes, random variables) — <strong>FLM sessions 3–8</strong>, CLO2. It is practice for <strong>Assignment 1</strong> (Chapters 1–3; the take-home part is at most 50% of the mark, the in-class presentation at least 50%) and for <strong>Progress Test 1</strong> (15 questions / 30 minutes). Notation follows Montgomery: <strong>P(A | B)</strong>, complement <strong>A&#39;</strong>, intersection <strong>A ∩ B</strong>, union <strong>A ∪ B</strong>. Each exercise names the lesson to revisit: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">2.3</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">2.4</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">2.5</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">2.6</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">2.7</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">2.8</a>. The eight-question check right after this lesson is <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-10-quiz">lesson 2.10</a>.</div>

<h3>0. How to attack a probability problem — seven steps, none skipped</h3>
<p>Most marks lost in this chapter are not lost for lack of a formula, but for jumping into a formula before understanding what the question says. Build the fixed habit below; it costs a minute on the first problem and saves five on the tenth.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read and underline keywords</span><span class="lz-d">"at least", "given that", "without replacement", "independent"… (the table below explains each).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Name the events</span><span class="lz-d">Write "Let A = …, B = …" in words before writing any P(…).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Draw a table or a tree</span><span class="lz-d">Two-way table for counts; tree for chained steps; block diagram for a system.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick the formula</span><span class="lz-d">Addition? complement? multiplication? total probability? Bayes? Say out loud why.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Substitute, one line per step</span><span class="lz-d">Keep fractions until the last line; round once, to 4 decimals.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Sanity-check</span><span class="lz-d">Inside [0, 1]? Mutually exclusive cases add to 1? Sensible size?</span></div>
  <div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Check with Python</span><span class="lz-d">Exhaustive count or simulation; only when the numbers agree can you relax.</span></div>
</div>

<h3>English keywords in the question — spot them, spot the type</h3>
<p>The MAS291 exam is written in English. The table lists the phrases that appear in Chapter 2; learn the middle column and you already recognise half of the problem types.</p>
<table><thead><tr><th>Keyword in the question</th><th>Meaning</th><th>What it signals</th></tr></thead><tbody>
<tr><td>at least one</td><td>one or more</td><td>Use the complement: 1 − P(none)</td></tr>
<tr><td>at most</td><td>no more than</td><td>Sign ≤; list the cases from 0 up to that level</td></tr>
<tr><td>given that · knowing that · if</td><td>on the condition that</td><td>Conditional probability P(A | B): shrink the sample space to B</td></tr>
<tr><td>both · and · intersection</td><td>both at once</td><td>A ∩ B — multiply (if independent) or count the overlap cell of a table</td></tr>
<tr><td>or · either · union</td><td>at least one of the two</td><td>A ∪ B — addition rule, remember to subtract the overlap</td></tr>
<tr><td>mutually exclusive</td><td>cannot happen together</td><td>P(A ∩ B) = 0</td></tr>
<tr><td>independent</td><td>one does not affect the other</td><td>P(A ∩ B) = P(A) · P(B), or P(A | B) = P(A)</td></tr>
<tr><td>with / without replacement</td><td>put back / not put back</td><td>With: draws are independent. Without: the denominator shrinks</td></tr>
<tr><td>randomly selected</td><td>every outcome equally likely</td><td>Count favourable / total</td></tr>
<tr><td>determine the range of X</td><td>list the values X can take</td><td>Mind limits from both the sample size and the number of special items</td></tr>
<tr><td>in series · in parallel</td><td>all must work · one is enough</td><td>Series: multiply reliabilities. Parallel: 1 − product of failure probabilities</td></tr>
<tr><td>false positive</td><td>alarm although actually clean</td><td>P(alarm | clean) — a small number that often decides the Bayes answer</td></tr>
</tbody></table>

<h3>1. Map: which exercise practises which section</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 1 — counting codes, coin tosses</div><div class="lz-nsub">Section 2.1 · lesson 2.3: multiplication rule for counting, sample space, De Morgan</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 2 — two-way table, addition rule</div><div class="lz-nsub">Sections 2.2–2.3 · lesson 2.4: union, complement, mutually exclusive</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 3 — conditioning, drawing without replacement, independence</div><div class="lz-nsub">Sections 2.4–2.6 · lessons 2.5 and 2.6</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 4 — total probability + Bayes (combined)</div><div class="lz-nsub">Sections 2.5 and 2.7 · lessons 2.5 and 2.7</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 5 — series / parallel reliability</div><div class="lz-nsub">Section 2.6 · lesson 2.6</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 6 — Bayes and the base rate</div><div class="lz-nsub">Section 2.7 · lesson 2.7</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 7 — random variables, range</div><div class="lz-nsub">Section 2.8 · lesson 2.8</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 8 — long English statement (combined)</div><div class="lz-nsub">Sections 2.4–2.8 · lessons 2.4–2.8 together</div></div></div>
  <div class="lz-node"><span class="lz-badge">🛠</span><div class="lz-nbody"><div class="lz-ntitle">Project milestone 1</div><div class="lz-nsub">Apply 2.2–2.8 to the dataset of your Computer Project</div></div></div>
</div>

<h3>2. Starter code: one function P for every exercise</h3>
<p>When outcomes are <strong>equally likely</strong>, classical probability is: <em>P(event) = favourable outcomes / all outcomes</em>. The function <code>P</code> below does exactly that by <strong>actually counting</strong> over a list of every outcome — so it is both a tool and a way to check your hand work: compute by formula, count exhaustively by machine, and the two numbers must agree. Try it on two dice, with A = "the sum is 8" and B = "the first die shows 3".</p>
<pre><code class="language-python">from fractions import Fraction
from itertools import product

<span class="tok-comment"># function P: favourable outcomes divided by all outcomes (equally likely outcomes)</span>
def P(dk, space):
    return Fraction(sum(1 for w in space if dk(w)), len(space))

dice = list(product(range(1, 7), repeat=2))   <span class="tok-comment"># 36 outcomes (x, y) of two dice</span>
A = lambda w: w[0] + w[1] == 8                <span class="tok-comment"># A: the sum equals 8</span>
B = lambda w: w[0] == 3                       <span class="tok-comment"># B: the first die shows 3</span>
AB = lambda w: A(w) and B(w)
print("S has", len(dice), "outcomes")
print("P(A) =", P(A, dice), "=", round(float(P(A, dice)), 4))
print("P(B) =", P(B, dice))
print("P(A and B) =", P(AB, dice))
print("P(A | B) =", P(AB, dice) / P(B, dice))
print("P(A or B) =", P(lambda w: A(w) or B(w), dice))
print("P(A') =", P(lambda w: not A(w), dice))</code></pre>
<div class="out">S has 36 outcomes
P(A) = 5/36 = 0.1389
P(B) = 1/6
P(A and B) = 1/36
P(A | B) = 1/6
P(A or B) = 5/18
P(A') = 31/36</div>
<p>Reading the output: P(A) = 5/36 (five pairs (2,6) (3,5) (4,4) (5,3) (6,2)); P(A ∩ B) = 1/36 (the pair (3,5)); P(A | B) = (1/36) / (1/6) = 1/6 — "given the first die is 3", A needs the second die to be 5, probability 1/6, different from P(A) = 5/36, so A and B are <em>not independent</em>. P(A ∪ B) = 5/36 + 6/36 − 1/36 = 10/36 = 5/18. Note that <code>Fraction</code> keeps exact fractions, with no rounding.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — exhaustive counting is right only when outcomes are equally likely.</strong> The function P would give a wrong answer if, for two coins, you listed the outcomes "two heads", "two tails", "one head one tail" (3 outcomes): the third really has two ways (HT and TH), so it is twice as likely. Always list outcomes <em>in order</em> and keep the objects distinguishable, then count.</p></div>

<h3>3. The eight exercises</h3>
<p>Work by hand on paper FIRST, one step per line, naming each event; only then open the solutions. The numbers are set for the exercises — they are not measurements. Any number about cuongthai.com (if present) is an assumption.</p>

<h3>Exercise 1 — Counting codes and listing a sample space (Montgomery 2.1 · see lesson 2.3)</h3>
<p>A booking code consists of <strong>2 different capital letters</strong> taken from A, B, C, D, E, F (order matters: AB differs from BA), followed by <strong>2 digits</strong> from 0 to 9 (repetition allowed).</p>
<ul>
<li>(a) How many different codes are there?</li>
<li>(b) How many codes are there if the two digits must also be different?</li>
<li>(c) A code is chosen at random from part (a). Find P(the two digits are equal) and P(the two digits are different).</li>
<li>(d) A coin is tossed 3 times (H = head, T = tail). Let C = "at most one head" and D = "the first toss is a head". List C ∩ D, C ∪ D and (C ∪ D)&#39;, find P(C ∪ D), and verify De Morgan: (C ∪ D)&#39; = C&#39; ∩ D&#39;.</li>
</ul>
<p><strong>Hint (level 1):</strong> every position of the code is a "slot" to fill; how many choices does a later slot have <em>after</em> the earlier ones are filled?</p>

<h3>Exercise 2 — Two-way table, addition rule and complement (Montgomery 2.2–2.3 · see lesson 2.4)</h3>
<p>A web server log records 400 requests (example numbers): from the mobile app, 12 requests ended in an error and 228 succeeded; from the web browser, 28 ended in an error and 132 succeeded. Let L = "the request ended in an error" and M = "the request came from the mobile app".</p>
<ul>
<li>(a) Find P(L), P(M), P(L ∩ M).</li>
<li>(b) Find P(L ∪ M).</li>
<li>(c) Find P(L&#39; ∩ M&#39;) in two ways (through the complement, and straight from the table).</li>
<li>(d) Are L and M mutually exclusive?</li>
<li>(e) If someone computes P(L ∪ M) = P(L) + P(M), what do they get, and what is wrong?</li>
</ul>

<h3>Exercise 3 — Conditional probability, drawing without replacement, independence (Montgomery 2.4–2.6 · see lessons 2.5, 2.6)</h3>
<p><strong>Part 1.</strong> Use the table of Exercise 2; let W = "the request came from the web browser" = M&#39;. (a) Find P(L | M), P(L | W) and P(M | L). (b) Are L and M independent? Explain in two ways.</p>
<p><strong>Part 2.</strong> A box holds 12 components, 4 of them defective. Three components are drawn at random <strong>without replacement</strong>. (c) Find P(all 3 are good), P(at least one is defective) and P(the second is defective | the first is defective). Check P(all 3 good) by counting combinations, and compare with drawing <em>with</em> replacement.</p>
<p><strong>Hint level 1:</strong> "given M" means you look only at the M row of the table. <strong>Level 2:</strong> P(L | M) = cells of L∩M / cells of M. <strong>Level 3:</strong> independent ⇔ P(L ∩ M) = P(L) · P(M); test whether the two sides are equal.</p>

<h3>Exercise 4 — Total probability and Bayes on a load-balancing system (Montgomery 2.5, 2.7 · see lessons 2.5, 2.7) — combined</h3>
<p>A load balancer splits requests over three nodes: node 1 receives 45% of requests, node 2 receives 35%, node 3 receives 20% (example numbers). The probability that a request <em>times out</em> is 0.01 at node 1, 0.02 at node 2 and 0.06 at node 3.</p>
<ul>
<li>(a) A request is chosen at random. What is the probability that it times out?</li>
<li>(b) Given that the chosen request timed out, what is the probability that it went through each node?</li>
<li>(c) What is the probability that a request does not time out?</li>
<li>(d) Engineers fix node 3 so that its timeout probability is 0.01. Find the new P(timeout) and the new P(node 3 | timeout).</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tree — level 1</span><span class="lz-t">Which node</span><span class="lz-d">Node 1: 0.45 · Node 2: 0.35 · Node 3: 0.20 (they add to exactly 1).</span></div>
  <div class="lz-step"><span class="lz-k">Tree — level 2</span><span class="lz-t">Timeout or not</span><span class="lz-d">Multiply along each branch: 0.45·0.01, 0.35·0.02, 0.20·0.06.</span></div>
  <div class="lz-step"><span class="lz-k">Add the timeout branches</span><span class="lz-t">Total probability</span><span class="lz-d">P(timeout) = the sum of the level-2 products.</span></div>
  <div class="lz-step"><span class="lz-k">Divide</span><span class="lz-t">Bayes</span><span class="lz-d">P(node i | timeout) = (timeout branch of node i) / P(timeout).</span></div>
</div>
<p><strong>Hint level 1:</strong> draw the two-level tree on paper. <strong>Level 2:</strong> the branch "node i and timeout" has probability P(node i) · P(timeout | node i). <strong>Level 3:</strong> the denominator of (b) is the answer to (a).</p>

<h3>Exercise 5 — Series and parallel reliability (Montgomery 2.6 · see lesson 2.6)</h3>
<p>A website consists of one Nginx server (reliability 0.995) <strong>in series</strong> with a block of three application servers <strong>in parallel</strong> (each 0.92), in series with a database block made of a primary DB (0.97) <strong>in parallel</strong> with a replica DB (0.90). All components fail independently (example numbers).</p>
<ul>
<li>(a) Find the reliability of the whole system.</li>
<li>(b) What is the smallest number of application servers (each 0.92) so that the application block reaches at least 0.9999?</li>
<li>(c) In reality the three application servers are plugged into one power strip whose reliability is 0.99. Re-model the system and find the new reliability.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · series</span><span class="lz-v">Nginx — 0.995. If it fails, the whole system fails.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · 3 in parallel</span><span class="lz-v">App 1, App 2, App 3 — each 0.92. The block fails only when all three fail: 0.08 · 0.08 · 0.08.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · 2 in parallel</span><span class="lz-v">Primary DB 0.97 // replica DB 0.90. It fails only when both fail: 0.03 · 0.10.</span></div>
</div>
<p><strong>Hint level 1:</strong> for a parallel block, compute the probability that "the whole block fails", then subtract from 1. <strong>Level 2:</strong> layers in series: multiply the layer reliabilities. <strong>Level 3 (part c):</strong> the shared power strip is a new element in series, placed <em>before</em> the parallel block.</p>

<h3>Exercise 6 — Bayes and the base rate: a malware scanner (Montgomery 2.7 · see lesson 2.7)</h3>
<p>A system receives uploaded files; 2% of the files are malicious (example number). The scanner raises an alarm on 96% of malicious files and raises a false alarm on 5% of clean files.</p>
<ul>
<li>(a) A file is chosen at random. Find P(alarm) and P(malicious | alarm).</li>
<li>(b) Check with a natural-frequency table of 10 000 files.</li>
<li>(c) If 20% of the files are malicious instead of 2% (same scanner), what is P(malicious | alarm)?</li>
<li>(d) Two scanners, independent of each other once the class of the file is known, both raise an alarm. Find P(malicious | both alarms).</li>
</ul>
<p><strong>Hint level 1:</strong> this is the "know the result, ask for the cause" type — Bayes. <strong>Level 2:</strong> numerator = P(malicious) · P(alarm | malicious); denominator = numerator + P(clean) · P(alarm | clean). <strong>Level 3 (d):</strong> the probability that both alarm is 0.96 · 0.96 for a malicious file and 0.05 · 0.05 for a clean one.</p>

<h3>Exercise 7 — Random variables, distribution table, range (Montgomery 2.8 · see lesson 2.8)</h3>
<p>A group has 5 students: 3 specialise in Node.js and 2 in Java. Two of them are chosen at random for a demo. Let X = the number of Node.js students among the two chosen.</p>
<ul>
<li>(a) Build the distribution table of X (values and probabilities). Check that the probabilities add to 1.</li>
<li>(b) Find P(X ≥ 1) and P(X ≤ 1).</li>
<li>(c) Let Y = the number of Java students chosen. Build the distribution table of Y.</li>
<li>(d) Is each variable discrete or continuous? (i) the response time of an API (ms); (ii) the number of tosses until the first head; (iii) CPU temperature; (iv) the number of failed requests among 100 requests. (v) A lot of 50 parts has 5 defective parts; a sample of 8 parts is taken without replacement. Determine the range of the number of defective parts in the sample.</li>
</ul>

<h3>Exercise 8 — A long English statement, combined (Montgomery 2.4–2.8 · see lessons 2.5–2.8)</h3>
<p>Read the statement carefully — it is like a real exam question: long, several parts, every datum hidden in the wording. Underline keywords before you start.</p>
<blockquote><p><em>A web service receives requests from three sources: the mobile app (55% of all requests), the web browser (35%) and a partner API (10%). A request fails with probability 0.02 if it comes from the mobile app, 0.04 if it comes from the web browser, and 0.10 if it comes from the partner API.</em></p>
<p><em>(a) What is the probability that a randomly selected request fails? (b) Given that a request has failed, what is the probability that it came from the partner API? (c) Five requests arrive. Assume they are independent of each other and each one comes from the sources with the probabilities above. What is the probability that at least one of the five fails? (d) Let X be the number of failed requests among the five. Determine the range of X and state whether X is discrete or continuous.</em></p></blockquote>
<p><strong>Reading the question:</strong> (a) asks for one overall failure probability; (b) starts from the <em>result</em> (a failure) and asks about the <em>source</em>; (c) asks for "one or more" failures among five independent requests; (d) asks only for the list of possible values of X and its type.</p>
<p><strong>Hint level 1:</strong> (a) is the "total probability" type, (b) is "result known, source asked" (Bayes), (c) is "at least one" (complement). <strong>Level 2:</strong> for (c), first find the probability that one arbitrary request fails — it is the answer to (a). <strong>Level 3:</strong> P(none of the five fails) = (1 − P(fail))<sup>5</sup> because the five requests are independent.</p>

<h3>4. Marking: take-home part + in-class presentation (10 points)</h3>
<p>By the syllabus, each Assignment has a take-home part (at most 50% of the mark) and an in-class part (at least 50%: presentation, written test or solving in front of the lecturer). Self-mark with the rubric before handing in, then use it for the presentation session.</p>
<table><thead><tr><th>Part</th><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Take-home (5.0)</td><td>Correct answers to the 8 exercises (0.375 each)</td><td>3.0</td></tr>
<tr><td>Take-home</td><td>Events named and formula stated before substituting (each exercise)</td><td>1.0</td></tr>
<tr><td>Take-home</td><td>Self-check in Python: answers agree, clearly labelled print lines</td><td>0.5</td></tr>
<tr><td>Take-home</td><td>Keywords underlined in Exercise 8 and the type of each part stated</td><td>0.5</td></tr>
<tr><td>In class (5.0)</td><td>Explain to the class one exercise chosen by the lecturer: the type, why that formula</td><td>2.0</td></tr>
<tr><td>In class</td><td>Answer a "what if…" question (change one datum, how does the result change)</td><td>1.5</td></tr>
<tr><td>In class</td><td>Point out one trap in your own work and how to avoid it</td><td>1.0</td></tr>
<tr><td>In class</td><td>Clear presentation, on time, with a size sanity-check</td><td>0.5</td></tr>
</tbody></table>

<h3>🛠 Project milestone 1 — from real data to probabilities</h3>
<p class="note-ct">This milestone applies to the <em>Computer Project</em> topic you registered in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">lesson 0.3</a> (the complete handbook is <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">lesson A.2</a>). The sample topic below is deliberately NOT one of the six suggested topics: it shows the moves, not the answer for yours; its data are <strong>simulated</strong> for illustration — a real project must use real secondary data with a cited source.</p>
<h3>✅ Required</h3>
<ol>
<li>A raw data file (≥ 30 rows) and the cited source written in the README.</li>
<li>Define two events A and B with <strong>concrete thresholds</strong> (e.g. "latency &gt; 200 ms", "endpoint v2"); build the 2 × 2 table of counts.</li>
<li>Compute P(A), P(B), P(A ∩ B), P(A ∪ B), P(A&#39; ∩ B&#39;) from frequencies; check P(A ∪ B) in <em>two ways</em> (addition rule and complement) — the two numbers agree to 4 decimals.</li>
<li>Compute P(A | B) and P(A | B&#39;) and compare with P(A). Put P(A) · P(B) beside P(A ∩ B) and state the gap; write one sentence on why "nearly equal" in a sample is <em>not yet</em> evidence of independence (formal tests come in Chapter 8).</li>
<li>Compute P(B | A) with Bayes&#39; theorem from P(A | B), P(B), P(A) and compare with direct counting.</li>
<li>Choose one discrete random variable X from the data, build its empirical distribution table (frequency of each value), check the total is 1 and state its range.</li>
<li><code>docs/milestone-1.md</code> (one page): the events, the count table, three conclusions in words, and <em>one limitation</em> of the data (e.g. selection bias).</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Split the data into 3 groups (a partition), compute P(A) by total probability from P(A | group) and P(group), compare with the direct count of P(A); then flip each group with Bayes.</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Suggested events A, B</th><th>Suggested random variable X</th></tr></thead><tbody>
<tr><td>API response time</td><td>A = latency above your chosen threshold; B = endpoint version v2</td><td>Number of slow requests in each group of 10 consecutive requests</td></tr>
<tr><td>Exam scores of a class</td><td>A = passing score (5 or above); B = belongs to class one</td><td>Number of passing students in each group of 5</td></tr>
<tr><td>Rental room prices / ticket prices</td><td>A = price above the median; B = area near campus</td><td>Number of high-priced rooms in each 4 consecutive rooms</td></tr>
<tr><td>Video views</td><td>A = views above a "standout" threshold; B = short video</td><td>Number of standout videos per week</td></tr>
<tr><td>Dormitory electricity</td><td>A = above the quota; B = hot month</td><td>Number of months above quota per year</td></tr>
<tr><td>Bus waiting time</td><td>A = wait longer than 10 minutes; B = rush hour</td><td>Number of long waits in each 5 consecutive trips</td></tr>
<tr><td>Your own topic</td><td>Choose two events with clear thresholds</td><td>A countable variable; if none fits, write in the README which part practises the same skill</td></tr>
</tbody></table>
<h3>▶️ Minimal working example — sample topic "Orders of a bubble-tea shop near campus" (simulated data)</h3>
<p>Each order has three facts: the channel (in the shop or delivered), whether it was late, and the number of items. A = "the order is late", B = "the order is delivered". The program generates 300 simulated orders and then performs exactly the steps above. The output is pasted unchanged from a real run.</p>
<pre><code class="language-python">import random

<span class="tok-comment"># SIMULATED data for a bubble-tea shop near campus (only to illustrate the steps; a real project uses real, cited data)</span>
random.seed(2911)
rows = []
for i in range(300):
    kenh = "giao" if random.random() &lt; 0.40 else "tai-quan"
    p_tre = 0.30 if kenh == "giao" else 0.12
    tre = random.random() &lt; p_tre
    so_mon = random.choices([1, 2, 3, 4], weights=[40, 35, 18, 7])[0]
    rows.append((kenh, tre, so_mon))
print("first 3 rows:", rows[:3])

n = len(rows)
a = sum(1 for r in rows if r[1])                       <span class="tok-comment"># A: the order is late</span>
b = sum(1 for r in rows if r[0] == "giao")             <span class="tok-comment"># B: the order is delivered</span>
ab = sum(1 for r in rows if r[1] and r[0] == "giao")
print("n =", n, " |A| =", a, " |B| =", b, " |A and B| =", ab)
print("table:  giao-tre =", ab, " giao-dung gio =", b - ab, " tai-quan-tre =", a - ab, " tai-quan-dung gio =", n - b - (a - ab))
pA, pB, pAB = a / n, b / n, ab / n
print("P(A) =", round(pA, 4), " P(B) =", round(pB, 4), " P(A and B) =", round(pAB, 4))
print("P(A or B) =", round(pA + pB - pAB, 4), " P(A' and B') =", round(1 - (pA + pB - pAB), 4))
print("P(A | B) =", round(ab / b, 4), " P(A | B') =", round((a - ab) / (n - b), 4))
print("P(A)*P(B) =", round(pA * pB, 4), " vs P(A and B) =", round(pAB, 4), " gap =", round(abs(pA * pB - pAB), 4))
<span class="tok-comment"># flip the condition with Bayes, compare with direct counting</span>
bayes = (ab / b) * pB / pA
print("P(B | A) by Bayes =", round(bayes, 4), "| by counting =", round(ab / a, 4))

<span class="tok-comment"># random variable X = items per order: empirical PMF table</span>
print("empirical PMF of X = number of items:")
for x in range(1, 5):
    c = sum(1 for r in rows if r[2] == x)
    print("  x =", x, " count =", c, " f(x) =", round(c / n, 4))
print("sum of f =", round(sum(sum(1 for r in rows if r[2] == x) / n for x in range(1, 5)), 4))</code></pre>
<div class="out">first 3 rows: [('tai-quan', False, 2), ('tai-quan', True, 3), ('tai-quan', False, 2)]
n = 300  |A| = 54  |B| = 127  |A and B| = 36
table:  giao-tre = 36  giao-dung gio = 91  tai-quan-tre = 18  tai-quan-dung gio = 155
P(A) = 0.18  P(B) = 0.4233  P(A and B) = 0.12
P(A or B) = 0.4833  P(A' and B') = 0.5167
P(A | B) = 0.2835  P(A | B') = 0.104
P(A)*P(B) = 0.0762  vs P(A and B) = 0.12  gap = 0.0438
P(B | A) by Bayes = 0.6667 | by counting = 0.6667
empirical PMF of X = number of items:
  x = 1  count = 109  f(x) = 0.3633
  x = 2  count = 121  f(x) = 0.4033
  x = 3  count = 47  f(x) = 0.1567
  x = 4  count = 23  f(x) = 0.0767
sum of f = 1.0</div>
<p>Reading the output: the 2 × 2 table adds to exactly 300. P(A ∪ B) = 0.18 + 0.4233 − 0.12 = 0.4833 and the complement 0.5167 adds back to 1. Delivered orders are late with probability P(A | B) = 0.2835, in-shop orders only P(A | B&#39;) = 0.104 — more than double — and the product P(A)·P(B) = 0.0762 is far from P(A ∩ B) = 0.12, so in this sample A and B are <em>not</em> independent. Bayes flips it to P(B | A) = 0.6667 and direct counting 36/54 is also 0.6667: of the late orders, two thirds were deliveries. The empirical PMF adds to 1.0000.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — concluding "delivery causes lateness" from a count table.</strong> The table only shows that the two events travel together in the sample. Maybe deliveries cluster in rush hour and rush hour is what causes delay. In a real project write "delivered orders have a higher late rate", not "delivery makes orders late". Causation needs a designed experiment (revisit <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">lesson 1.2</a>).</p></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit or tag of Milestone 1, containing the data, the Python file and <code>docs/milestone-1.md</code></li><li>screenshot of the program output</li></ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>P(A ∪ B) computed in two ways agrees to 4 decimals</li><li>P(B | A) by Bayes equals P(B | A) by direct counting</li><li>The empirical PMF table totals 1.0000 and states the range</li><li>The README cites the data source; <code>docs/milestone-1.md</code> names exactly one limitation of the data</li></ul></div>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Each solution has: type → formula → substitution line by line → result in <strong>bold</strong> → a Python block with real output. Answers are rounded to 4 decimals like the exam.</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Recognise:</strong> "how many codes" → the multiplication rule of counting (several slots in a row). Each later slot depends on the earlier ones only through its number of choices.</p>
<p>(a) Letter 1: 6 ways. Letter 2: different from letter 1, so 5 ways. Digit 1: 10 ways. Digit 2: 10 ways (repetition allowed).<br>6 · 5 · 10 · 10 = <strong>3000 codes</strong>.</p>
<p>(b) Digit 2 must differ from digit 1, so 9 ways: 6 · 5 · 10 · 9 = <strong>2700 codes</strong>.</p>
<p>(c) Equal digits: digit 1 has 10 ways, digit 2 is forced to equal it (1 way): 6 · 5 · 10 · 1 = 300 codes. P = 300 / 3000 = <strong>0.1000</strong>. Different digits: 2700 / 3000 = <strong>0.9000</strong>, check: 1 − 0.1 = 0.9 ✓.</p>
<p>(d) The sample space S has 8 equally likely outcomes. C (at most one head) = {HTT, THT, TTH, TTT}; D (first toss head) = {HHH, HHT, HTH, HTT}. C ∩ D = {HTT}. C ∪ D has 7 outcomes (everything except THH), so P(C ∪ D) = 7/8 = <strong>0.8750</strong>; check with the addition rule: 4/8 + 4/8 − 1/8 = 7/8 ✓. The complement (C ∪ D)&#39; = {THH}; C&#39; = {HHH, HHT, HTH, THH}, D&#39; = {THH, THT, TTH, TTT}, so C&#39; ∩ D&#39; = {THH} — both sides of De Morgan agree.</p>
<pre><code class="language-python">from itertools import product, permutations

letters = "ABCDEF"
digits = "0123456789"
<span class="tok-comment"># code = 2 different letters (order matters) + 2 arbitrary digits</span>
codes_a = [(l1, l2, d1, d2) for l1, l2 in permutations(letters, 2) for d1, d2 in product(digits, repeat=2)]
print("1a: formula 6*5*10*10 =", 6 * 5 * 10 * 10, "| enumerated =", len(codes_a))
codes_b = [c for c in codes_a if c[2] != c[3]]
print("1b: formula 6*5*10*9 =", 6 * 5 * 10 * 9, "| enumerated =", len(codes_b))
same = [c for c in codes_a if c[2] == c[3]]
print("1c: P(two digits equal) =", f"{len(same) / len(codes_a):.4f}", "| P(different) =", f"{len(codes_b) / len(codes_a):.4f}")

<span class="tok-comment"># three coin tosses</span>
S = ["".join(t) for t in product("HT", repeat=3)]
C = [w for w in S if w.count("H") &lt;= 1]
D = [w for w in S if w[0] == "H"]
print("1d: S =", S)
print("    C =", C)
print("    D =", D)
print("    C and D =", [w for w in S if w in C and w in D])
union = [w for w in S if w in C or w in D]
print("    C or D =", union, "-&gt;", len(union), "of", len(S))
print("    (C or D)' =", [w for w in S if w not in union])
print("    C' and D' =", [w for w in S if w not in C and w not in D])
print("    P(C or D) =", len(union), "/", len(S), "=", len(union) / len(S))</code></pre>
<div class="out">1a: formula 6*5*10*10 = 3000 | enumerated = 3000
1b: formula 6*5*10*9 = 2700 | enumerated = 2700
1c: P(two digits equal) = 0.1000 | P(different) = 0.9000
1d: S = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT']
    C = ['HTT', 'THT', 'TTH', 'TTT']
    D = ['HHH', 'HHT', 'HTH', 'HTT']
    C and D = ['HTT']
    C or D = ['HHH', 'HHT', 'HTH', 'HTT', 'THT', 'TTH', 'TTT'] -&gt; 7 of 8
    (C or D)' = ['THH']
    C' and D' = ['THH']
    P(C or D) = 7 / 8 = 0.875</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Recognise:</strong> a two-way table + "or" + "neither … nor" → the addition rule and the complement.</p>
<div class="formula"><span class="lbl">Addition rule for two events</span>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</div>
<p>In this formula: A ∪ B reads "A union B" (A or B or both); A ∩ B reads "A intersect B" (both A and B). P(A ∩ B) is subtracted because the overlap was added twice. Condition: always valid; if A and B are mutually exclusive then P(A ∩ B) = 0 and it reduces to plain addition.</p>
<p>(a) Total L: 12 + 28 = 40, so P(L) = 40/400 = <strong>0.1000</strong>. Total M: 12 + 228 = 240, so P(M) = 240/400 = <strong>0.6000</strong>. L ∩ M: 12 requests, so P(L ∩ M) = 12/400 = <strong>0.0300</strong>.<br>
(b) P(L ∪ M) = 0.1 + 0.6 − 0.03 = <strong>0.6700</strong>.<br>
(c) Way 1 (complement): P(L&#39; ∩ M&#39;) = 1 − P(L ∪ M) = 1 − 0.67 = <strong>0.3300</strong> (De Morgan: (L ∪ M)&#39; = L&#39; ∩ M&#39;). Way 2 (read the table): web and successful = 132, 132/400 = 0.3300 ✓.<br>
(d) <strong>Not</strong> mutually exclusive: 12 requests are both errors and from mobile, so P(L ∩ M) = 0.03 ≠ 0.<br>
(e) 0.1 + 0.6 = <strong>0.7000</strong>: wrong because the 12 requests lying in both L and M were counted twice; the correct answer is smaller by exactly 0.03.</p>
<pre><code class="language-python"><span class="tok-comment"># two-way table: 400 requests, L = error, M = from the mobile app</span>
n = 400
m_loi, m_ok, w_loi, w_ok = 12, 228, 28, 132
P_L = (m_loi + w_loi) / n
P_M = (m_loi + m_ok) / n
P_LM = m_loi / n
print("2a: P(L) =", round(P_L, 4), " P(M) =", round(P_M, 4), " P(L and M) =", round(P_LM, 4))
P_union = P_L + P_M - P_LM
print("2b: P(L or M) = P(L) + P(M) - P(L and M) =", round(P_union, 4))
print("2c: P(L' and M') via complement =", round(1 - P_union, 4), "| via table w_ok/n =", round(w_ok / n, 4))
print("2d: mutually exclusive? P(L and M) =", round(P_LM, 4), "-&gt; exclusive only if it equals 0")
print("2e: wrong answer if you forget to subtract the overlap:", round(P_L + P_M, 4))</code></pre>
<div class="out">2a: P(L) = 0.1  P(M) = 0.6  P(L and M) = 0.03
2b: P(L or M) = P(L) + P(M) - P(L and M) = 0.67
2c: P(L' and M') via complement = 0.33 | via table w_ok/n = 0.33
2d: mutually exclusive? P(L and M) = 0.03 -&gt; exclusive only if it equals 0
2e: wrong answer if you forget to subtract the overlap: 0.7</div>

<h3>Solution to Exercise 3</h3>
<div class="formula"><span class="lbl">Conditional probability and the multiplication rule</span>P(A | B) = P(A ∩ B) / P(B)  ⇔  P(A ∩ B) = P(A | B) · P(B)</div>
<p>P(A | B) reads "the probability of A given B": look only at the outcomes inside B, then ask what fraction of them lie in A. Condition: P(B) &gt; 0. Events A and B are <em>independent</em> if and only if P(A ∩ B) = P(A) · P(B), equivalently P(A | B) = P(A).</p>
<p>(a) "Given M" → only the mobile row remains (240 requests): P(L | M) = 12/240 = <strong>0.0500</strong>. The web row (160 requests): P(L | W) = 28/160 = <strong>0.1750</strong>. The error column (40 requests): P(M | L) = 12/40 = <strong>0.3000</strong> — very different from P(L | M); this is exactly the trap P(A | B) ≠ P(B | A).<br>
(b) Way 1: P(L) · P(M) = 0.1 · 0.6 = 0.06 ≠ 0.03 = P(L ∩ M). Way 2: P(L | M) = 0.05 ≠ P(L) = 0.10. Both give the same conclusion: <strong>not independent</strong> — mobile requests fail less often than average.</p>
<p>(c) Drawing 3 without replacement, the denominator shrinks after each draw: P(all 3 good) = (8/12) · (7/11) · (6/10) = 336/1320 = <strong>0.2545</strong>. Check by counting combinations (choose 3 of the 8 good, divided by choose 3 of 12): C(8, 3) / C(12, 3) = 56 / 220 = 0.2545 ✓. P(at least one defective) = 1 − 0.2545 = <strong>0.7455</strong>. P(second defective | first defective): then 11 components remain, 3 defective, so = 3/11 = <strong>0.2727</strong>. If drawing <em>with</em> replacement, the three draws are independent: (8/12)<sup>3</sup> = 0.2963 — different, so do not mix them up.</p>
<pre><code class="language-python">from math import comb

n = 400
m_loi, m_ok, w_loi, w_ok = 12, 228, 28, 132
P_L = (m_loi + w_loi) / n
P_M = (m_loi + m_ok) / n
print("3a: P(L | M) =", m_loi, "/", m_loi + m_ok, "=", round(m_loi / (m_loi + m_ok), 4))
print("    P(L | W) =", w_loi, "/", w_loi + w_ok, "=", round(w_loi / (w_loi + w_ok), 4))
print("    P(M | L) =", m_loi, "/", m_loi + w_loi, "=", round(m_loi / (m_loi + w_loi), 4))
print("3b: P(L)*P(M) =", round(P_L * P_M, 4), " vs P(L and M) =", round(m_loi / n, 4), "-&gt; independent?", abs(P_L * P_M - m_loi / n) &lt; 1e-12)

<span class="tok-comment"># box of 12 components, 4 defective, draw 3 without replacement</span>
p_all_good = (8 / 12) * (7 / 11) * (6 / 10)
print("3c: P(all 3 good) by multiplication rule =", round(p_all_good, 4))
print("    same by counting C(8,3)/C(12,3) =", round(comb(8, 3) / comb(12, 3), 4))
print("    P(at least one defective) =", round(1 - p_all_good, 4))
print("    P(2nd defective | 1st defective) = 3/11 =", round(3 / 11, 4))
print("    if WITH replacement, P(all 3 good) =", round((8 / 12) ** 3, 4))</code></pre>
<div class="out">3a: P(L | M) = 12 / 240 = 0.05
    P(L | W) = 28 / 160 = 0.175
    P(M | L) = 12 / 40 = 0.3
3b: P(L)*P(M) = 0.06  vs P(L and M) = 0.03 -&gt; independent? False
3c: P(all 3 good) by multiplication rule = 0.2545
    same by counting C(8,3)/C(12,3) = 0.2545
    P(at least one defective) = 0.7455
    P(2nd defective | 1st defective) = 3/11 = 0.2727
    if WITH replacement, P(all 3 good) = 0.2963</div>

<h3>Solution to Exercise 4</h3>
<div class="formula"><span class="lbl">Total probability and Bayes (partition B<sub>1</sub>, …, B<sub>k</sub>)</span>P(E) = P(E | B<sub>1</sub>)·P(B<sub>1</sub>) + … + P(E | B<sub>k</sub>)·P(B<sub>k</sub>)<br>P(B<sub>i</sub> | E) = P(E | B<sub>i</sub>) · P(B<sub>i</sub>) / P(E)</div>
<p>Here B<sub>i</sub> = "goes through node i" (the three nodes exclude each other and cover every request: 0.45 + 0.35 + 0.20 = 1) and E = "timeout". Condition: the B<sub>i</sub> are mutually exclusive and their probabilities add to 1.</p>
<p>(a) P(timeout) = 0.45 · 0.01 + 0.35 · 0.02 + 0.20 · 0.06 = 0.0045 + 0.0070 + 0.0120 = <strong>0.0235</strong>.<br>
(b) P(node 1 | timeout) = 0.0045 / 0.0235 = <strong>0.1915</strong>; P(node 2 | timeout) = 0.0070 / 0.0235 = <strong>0.2979</strong>; P(node 3 | timeout) = 0.0120 / 0.0235 = <strong>0.5106</strong>. The three add to 1 ✓. Node 3 receives only 20% of requests but accounts for more than half of the timeouts.<br>
(c) 1 − 0.0235 = <strong>0.9765</strong>.<br>
(d) New: 0.0045 + 0.0070 + 0.20 · 0.01 = 0.0135. P(node 3 | timeout) = 0.0020 / 0.0135 = <strong>0.1481</strong>. Fixing the right spot lowers the total from 0.0235 to 0.0135 and node 3 is no longer the number-one culprit.</p>
<pre><code class="language-python"><span class="tok-comment"># three load-balancer nodes: share of requests, timeout probability (example numbers)</span>
share = {"node1": 0.45, "node2": 0.35, "node3": 0.20}
p_to = {"node1": 0.01, "node2": 0.02, "node3": 0.06}
print("check: shares sum to", round(sum(share.values()), 4))
joint = {k: share[k] * p_to[k] for k in share}
for k in share:
    print("P(", k, "and timeout ) =", round(joint[k], 4))
P_T = sum(joint.values())
print("4a: P(timeout) =", round(P_T, 4))
print("4b: posterior P(node | timeout):")
for k in share:
    print("   ", k, "=", round(joint[k] / P_T, 4))
print("    posteriors sum to", round(sum(joint[k] / P_T for k in share), 4))
print("4c: P(no timeout) =", round(1 - P_T, 4))
p_to2 = dict(p_to, node3=0.01)
P_T2 = sum(share[k] * p_to2[k] for k in share)
print("4d: after fixing node3 to 1%: P(timeout) =", round(P_T2, 4), "| P(node3 | timeout) =", round(share["node3"] * 0.01 / P_T2, 4))</code></pre>
<div class="out">check: shares sum to 1.0
P( node1 and timeout ) = 0.0045
P( node2 and timeout ) = 0.007
P( node3 and timeout ) = 0.012
4a: P(timeout) = 0.0235
4b: posterior P(node | timeout):
    node1 = 0.1915
    node2 = 0.2979
    node3 = 0.5106
    posteriors sum to 1.0
4c: P(no timeout) = 0.9765
4d: after fixing node3 to 1%: P(timeout) = 0.0135 | P(node3 | timeout) = 0.1481</div>

<h3>Solution to Exercise 5</h3>
<div class="formula"><span class="lbl">System reliability (components fail independently)</span>Series: R = R<sub>1</sub> · R<sub>2</sub> · … · R<sub>n</sub><br>Parallel: R = 1 − (1 − R<sub>1</sub>) · (1 − R<sub>2</sub>) · … · (1 − R<sub>n</sub>)</div>
<p>Intuition: a series system survives only if <em>every</em> element survives (multiply survival probabilities); a parallel system dies only if <em>every</em> element dies (multiply death probabilities, then take the complement). Condition: elements fail independently — part (c) shows what happens when this breaks.</p>
<p>(a) App block: 1 − 0.08<sup>3</sup> = 1 − 0.000512 = 0.999488. DB block: 1 − 0.03 · 0.10 = 1 − 0.003 = 0.997. Whole system: R = 0.995 · 0.999488 · 0.997 = <strong>0.9915</strong>.<br>
(b) We need 1 − 0.08<sup>k</sup> ≥ 0.9999, i.e. 0.08<sup>k</sup> ≤ 0.0001. For k = 3: 0.000512 &gt; 0.0001 (not enough); k = 4: 0.08<sup>4</sup> = 0.00004096 ≤ 0.0001 (enough). So <strong>k = 4</strong> servers (check: k ≥ ln 0.0001 / ln 0.08 ≈ 3.647, rounded up to 4).<br>
(c) The power strip is a series element: R = 0.995 · 0.99 · 0.999488 · 0.997 = <strong>0.9816</strong>. The "redundant" block of three servers now reaches only 0.99 · 0.999488 = 0.9895, far below the 0.9995 you get when pretending the three are independent — redundancy cannot rescue a shared point of failure.</p>
<pre><code class="language-python">import math

<span class="tok-comment"># Nginx -&gt; 3 app servers in parallel -&gt; (primary DB // replica DB) in parallel</span>
r_ng, r_app, r_db1, r_db2 = 0.995, 0.92, 0.97, 0.90
block_app = 1 - (1 - r_app) ** 3
block_db = 1 - (1 - r_db1) * (1 - r_db2)
R = r_ng * block_app * block_db
print("5a: app block =", round(block_app, 6), " db block =", round(block_db, 4))
print("    R(system) = 0.995 * app * db =", round(R, 4))

<span class="tok-comment"># fewest app servers so that the app block is &gt;= 0.9999</span>
k = 1
while 1 - (1 - r_app) ** k &lt; 0.9999:
    k += 1
print("5b: smallest k with 1 - 0.08^k &gt;= 0.9999 is k =", k, "| exact k &gt;=", round(math.log(0.0001) / math.log(0.08), 3))
print("    k=3 gives", round(1 - 0.08 ** 3, 6), " k=4 gives", round(1 - 0.08 ** 4, 6))

<span class="tok-comment"># 3 servers share one power strip (in series with the parallel block)</span>
power = 0.99
R_shared = r_ng * power * block_app * block_db
print("5c: with one shared power strip (0.99) in series: R =", round(R_shared, 4))
print("    the 'redundant' app block is now capped at", round(power * block_app, 4))</code></pre>
<div class="out">5a: app block = 0.999488  db block = 0.997
    R(system) = 0.995 * app * db = 0.9915
5b: smallest k with 1 - 0.08^k &gt;= 0.9999 is k = 4 | exact k &gt;= 3.647
    k=3 gives 0.999488  k=4 gives 0.999959
5c: with one shared power strip (0.99) in series: R = 0.9816
    the 'redundant' app block is now capped at 0.9895</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Recognise:</strong> "given that the scanner raised an alarm, what is the probability that the file is malicious" → Bayes; the denominator is the probability of an alarm (total probability).</p>
<p>(a) P(alarm) = 0.02 · 0.96 + 0.98 · 0.05 = 0.0192 + 0.0490 = <strong>0.0682</strong>. P(malicious | alarm) = 0.0192 / 0.0682 = <strong>0.2815</strong>. A "96% accurate" scanner is right on only about 28% of its alarms — clean files are so numerous that false alarms (0.0490) outnumber true alarms (0.0192).<br>
(b) 10 000 files: 200 malicious, 9 800 clean. True alarms: 0.96 · 200 = 192. False alarms: 0.05 · 9 800 = 490. Total alarms 682; share that is right 192 / 682 = <strong>0.2815</strong> ✓.<br>
(c) Base rate 20%: numerator 0.20 · 0.96 = 0.192, clean part 0.80 · 0.05 = 0.040; P = 0.192 / 0.232 = <strong>0.8276</strong>. Same scanner, different base rate → very different result: the base rate decides much of the answer.<br>
(d) Once the file&#39;s class is known, the two scanners are independent: P(2 alarms | malicious) = 0.96<sup>2</sup> = 0.9216; P(2 alarms | clean) = 0.05<sup>2</sup> = 0.0025. P(malicious | 2 alarms) = 0.02 · 0.9216 / (0.02 · 0.9216 + 0.98 · 0.0025) = 0.018432 / 0.020882 = <strong>0.8827</strong>. Two independent pieces of evidence lift the probability from 0.2815 to 0.8827.</p>
<pre><code class="language-python">prior = 0.02          <span class="tok-comment"># share of malicious files (example number)</span>
tpr = 0.96            <span class="tok-comment"># P(alarm | malicious)</span>
fpr = 0.05            <span class="tok-comment"># P(alarm | clean)</span>
P_alarm = prior * tpr + (1 - prior) * fpr
post = prior * tpr / P_alarm
print("6a: P(alarm) =", round(P_alarm, 4))
print("    P(malicious | alarm) =", round(post, 4))

<span class="tok-comment"># natural-frequency table for 10000 files</span>
N = 10000
bad = round(N * prior)
good = N - bad
tp = round(bad * tpr)
fp = round(good * fpr)
print("6b: of", N, "files:", bad, "malicious,", good, "clean")
print("    flagged malicious:", tp, " flagged clean:", fp, " total flagged:", tp + fp)
print("    share of flags that are truly malicious =", tp, "/", tp + fp, "=", round(tp / (tp + fp), 4))

<span class="tok-comment"># if the malicious share is 20%</span>
prior2 = 0.20
post2 = prior2 * tpr / (prior2 * tpr + (1 - prior2) * fpr)
print("6c: if prior = 0.20 -&gt; P(malicious | alarm) =", round(post2, 4))

<span class="tok-comment"># two scanners, independent given the class, both raise an alarm</span>
both_bad = tpr ** 2
both_clean = fpr ** 2
num = prior * both_bad
print("6d: P(2 alarms | malicious) =", round(both_bad, 4), " P(2 alarms | clean) =", round(both_clean, 4))
print("    P(malicious | 2 alarms) =", round(num / (num + (1 - prior) * both_clean), 4))</code></pre>
<div class="out">6a: P(alarm) = 0.0682
    P(malicious | alarm) = 0.2815
6b: of 10000 files: 200 malicious, 9800 clean
    flagged malicious: 192  flagged clean: 490  total flagged: 682
    share of flags that are truly malicious = 192 / 682 = 0.2815
6c: if prior = 0.20 -&gt; P(malicious | alarm) = 0.8276
6d: P(2 alarms | malicious) = 0.9216  P(2 alarms | clean) = 0.0025
    P(malicious | 2 alarms) = 0.8827</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the two scanners are independent only once the class of the file is known.</strong> If both rely on the same signature pattern, they tend to raise a false alarm on the <em>same</em> clean file; then P(2 alarms | clean) is much larger than 0.05<sup>2</sup> and the answer 0.8827 is too optimistic. An exam will say "independent" explicitly — never infer it yourself.</p></div>

<h3>Solution to Exercise 7</h3>
<p>(a) Sample space: pairs of 2 people out of 5, C(5, 2) = 10 equally likely pairs. X = 0: both are Java — only 1 pair. X = 1: one Node (3 ways) and one Java (2 ways) — 3 · 2 = 6 pairs. X = 2: both Node — C(3, 2) = 3 pairs. Table: P(X = 0) = 1/10 = <strong>0.1</strong>, P(X = 1) = 6/10 = <strong>0.6</strong>, P(X = 2) = 3/10 = <strong>0.3</strong>; total 0.1 + 0.6 + 0.3 = 1 ✓.<br>
(b) P(X ≥ 1) = 1 − P(X = 0) = <strong>0.9</strong>; P(X ≤ 1) = 0.1 + 0.6 = <strong>0.7</strong>.<br>
(c) Y = 2 − X, so P(Y = 0) = P(X = 2) = <strong>0.3</strong>, P(Y = 1) = <strong>0.6</strong>, P(Y = 2) = P(X = 0) = <strong>0.1</strong>. This is only a relabelling of the outcomes: the table of Y is the table of X turned upside down.<br>
(d) (i) response time: <strong>continuous</strong> (measured, takes any value in an interval). (ii) tosses until the first head: <strong>discrete</strong>, range {1, 2, 3, …} infinite but <em>countable</em> (infinite ≠ continuous). (iii) CPU temperature: <strong>continuous</strong>. (iv) failed requests among 100: <strong>discrete</strong>, range {0, 1, …, 100}. (v) lot of 50 parts with 5 defective, sample of 8: you cannot have more than 5 defective parts because the whole lot has only 5, nor more than 8; the range is <strong>{0, 1, 2, 3, 4, 5}</strong> (the maximum is the smaller of 5 and 8).</p>
<pre><code class="language-python">from itertools import combinations
from fractions import Fraction

<span class="tok-comment"># 5 students: 3 Node (N1..N3), 2 Java (J1, J2); pick 2 at random</span>
people = ["N1", "N2", "N3", "J1", "J2"]
S = list(combinations(people, 2))
print("7a: |S| =", len(S), "=", "C(5,2)")
X = lambda pair: sum(1 for p in pair if p.startswith("N"))
pmf = {}
for w in S:
    pmf[X(w)] = pmf.get(X(w), 0) + Fraction(1, len(S))
for x in sorted(pmf):
    print("    P(X =", x, ") =", pmf[x], "=", float(pmf[x]))
print("    sum of P =", sum(pmf.values()))
print("7b: P(X &gt;= 1) =", float(pmf[1] + pmf[2]), " P(X &lt;= 1) =", float(pmf[0] + pmf[1]))
print("7c: Y = 2 - X (number of Java):", {2 - x: float(p) for x, p in sorted(pmf.items(), reverse=True)})
<span class="tok-comment"># range: lot of 50 parts, 5 defective, sample 8 without replacement</span>
print("7d: range of defectives in a sample of 8 from 50 with 5 defective:", list(range(0, min(5, 8) + 1)))</code></pre>
<div class="out">7a: |S| = 10 = C(5,2)
    P(X = 0 ) = 1/10 = 0.1
    P(X = 1 ) = 3/5 = 0.6
    P(X = 2 ) = 3/10 = 0.3
    sum of P = 1
7b: P(X &gt;= 1) = 0.9  P(X &lt;= 1) = 0.7
7c: Y = 2 - X (number of Java): {0: 0.3, 1: 0.6, 2: 0.1}
7d: range of defectives in a sample of 8 from 50 with 5 defective: [0, 1, 2, 3, 4, 5]</div>

<h3>Solution to Exercise 8</h3>
<p><strong>Recognise each part:</strong> (a) "randomly selected request fails" → total probability; (b) "given that … failed" → Bayes; (c) "at least one … independent" → complement; (d) "determine the range" → list the values.</p>
<p>(a) P(fail) = 0.55 · 0.02 + 0.35 · 0.04 + 0.10 · 0.10 = 0.011 + 0.014 + 0.010 = <strong>0.0350</strong>.<br>
(b) P(partner | fail) = 0.010 / 0.035 = <strong>0.2857</strong>. (Same denominator: mobile 0.011 / 0.035 = 0.3143; web 0.014 / 0.035 = 0.4000; the three add to 1.) The partner sends only 10% of requests but accounts for almost 29% of the failures.<br>
(c) Each request fails with probability 0.035 (all sources merged); five independent requests: P(none fails) = 0.965<sup>5</sup> = 0.8368. P(at least one fails) = 1 − 0.8368 = <strong>0.1632</strong>. The wrong shortcut "5 · 0.035 = 0.1750" counts situations with two or more failures several times.<br>
(d) X can be 0, 1, 2, 3, 4, 5: range <strong>{0, 1, 2, 3, 4, 5}</strong>; X is <strong>discrete</strong> (finitely many values). (The exact distribution of X is binomial — Chapter 3, lesson 3.6; here only the range is needed.)</p>
<pre><code class="language-python">share = {"mobile": 0.55, "web": 0.35, "partner": 0.10}
p_fail = {"mobile": 0.02, "web": 0.04, "partner": 0.10}
joint = {k: share[k] * p_fail[k] for k in share}
P_F = sum(joint.values())
print("8a: P(fail) =", round(P_F, 4))
for k in share:
    print("8b: P(", k, "| fail ) =", round(joint[k] / P_F, 4))
q = 1 - P_F
print("8c: P(5 requests, none fails) =", round(q ** 5, 4), "| P(at least one fails) =", round(1 - q ** 5, 4))
print("    wrong shortcut 5 * P(fail) =", round(5 * P_F, 4))
print("8d: range of X = number of failures among 5:", list(range(0, 6)))</code></pre>
<div class="out">8a: P(fail) = 0.035
8b: P( mobile | fail ) = 0.3143
8b: P( web | fail ) = 0.4
8b: P( partner | fail ) = 0.2857
8c: P(5 requests, none fails) = 0.8368 | P(at least one fails) = 0.1632
    wrong shortcut 5 * P(fail) = 0.175
8d: range of X = number of failures among 5: [0, 1, 2, 3, 4, 5]</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>The answers above are formulas; a simulation lets you see that they are right without trusting any formula. The program below generates random requests, counts frequencies and puts them next to the exact answers. Save it as <code>simulate.py</code> and run <code>python3 simulate.py</code> (Mac) or <code>py simulate.py</code> (Windows); <code>random.seed</code> is fixed, so every run prints exactly the same.</p>
<pre><code class="language-python">import random

random.seed(291)
N = 200000

<span class="tok-comment"># check Exercise 4: timeouts at three nodes</span>
nodes = ["node1", "node2", "node3"]
w = [0.45, 0.35, 0.20]
pt = {"node1": 0.01, "node2": 0.02, "node3": 0.06}
cnt_t = cnt_t3 = 0
for _ in range(N):
    nd = random.choices(nodes, weights=w)[0]
    if random.random() &lt; pt[nd]:
        cnt_t += 1
        if nd == "node3":
            cnt_t3 += 1
print("Ex4 simulated: P(timeout) =", round(cnt_t / N, 4), "(exact 0.0235)  P(node3 | timeout) =", round(cnt_t3 / cnt_t, 4), "(exact 0.5106)")

<span class="tok-comment"># check Exercise 6: the scanner</span>
bad = flagged = flagged_bad = 0
for _ in range(N):
    is_bad = random.random() &lt; 0.02
    alarm = random.random() &lt; (0.96 if is_bad else 0.05)
    if alarm:
        flagged += 1
        if is_bad:
            flagged_bad += 1
print("Ex6 simulated: P(malicious | alarm) =", round(flagged_bad / flagged, 4), "(exact 0.2815)")

<span class="tok-comment"># check Exercise 8: at least one failure among 5 requests</span>
src = ["mobile", "web", "partner"]
sw = [0.55, 0.35, 0.10]
pf = {"mobile": 0.02, "web": 0.04, "partner": 0.10}
M = 40000
hit = 0
for _ in range(M):
    fails = 0
    for _ in range(5):
        s = random.choices(src, weights=sw)[0]
        if random.random() &lt; pf[s]:
            fails += 1
    if fails &gt;= 1:
        hit += 1
print("Ex8 simulated: P(at least one failure in 5) =", round(hit / M, 4), "(exact 0.1632)")

<span class="tok-comment"># check Exercise 5: the system</span>
ok = 0
for _ in range(N):
    ng = random.random() &lt; 0.995
    app = any(random.random() &lt; 0.92 for _ in range(3))
    db = (random.random() &lt; 0.97) or (random.random() &lt; 0.90)
    if ng and app and db:
        ok += 1
print("Ex5 simulated: R =", round(ok / N, 4), "(exact 0.9915)")</code></pre>
<div class="out">Ex4 simulated: P(timeout) = 0.0226 (exact 0.0235)  P(node3 | timeout) = 0.5084 (exact 0.5106)
Ex6 simulated: P(malicious | alarm) = 0.2878 (exact 0.2815)
Ex8 simulated: P(at least one failure in 5) = 0.1664 (exact 0.1632)
Ex5 simulated: R = 0.9913 (exact 0.9915)</div>
<p>The simulated numbers differ slightly from the exact ones: that is random noise. In Exercise 6 only about 13 600 of the 200 000 files really raise an alarm, so the error is larger than in the other exercises; run more trials and the error shrinks (the law of large numbers — see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">lesson 2.4</a>).</p>

<h3>🚀 Extra challenge</h3>
<p>(1) <strong>Sequential Bayes updating with odds</strong> (outside the syllabus): odds = P / (1 − P). Each piece of evidence multiplies the odds by the <em>likelihood ratio</em> LR = P(evidence | malicious) / P(evidence | clean). Scanner alarms: LR = 0.96 / 0.05 = 19.2; scanner quiet: LR = 0.04 / 0.95 ≈ 0.0421. The line "scanner 1 alarms" returns exactly the 0.2815 of Exercise 6, and "scanner 2 alarms" returns 0.8827. (2) <strong>Common-cause failure</strong>: simulate a block of three independent servers and a block of three servers sharing a 0.99 power strip — the results match part (c) of Exercise 5. Add a fourth server to the simulation yourself and see how much the shared-power block improves (hint: almost nothing).</p>
<pre><code class="language-python">import random

<span class="tok-comment"># sequential Bayes update in odds form: odds_after = odds_before * LR</span>
prior = 0.02
odds = prior / (1 - prior)
lr_alarm = 0.96 / 0.05                 <span class="tok-comment"># LR when the scanner raises an alarm</span>
lr_clear = (1 - 0.96) / (1 - 0.05)     <span class="tok-comment"># LR when the scanner stays quiet</span>
print("LR(alarm) =", round(lr_alarm, 4), " LR(clear) =", round(lr_clear, 4))
steps = [("start", None), ("scanner 1 alarms", lr_alarm), ("scanner 2 alarms", lr_alarm), ("scanner 3 clear", lr_clear)]
for name, lr in steps:
    if lr is not None:
        odds *= lr
    print(f"{name:18s} odds = {odds:9.4f}  P(malicious) = {odds / (1 + odds):.4f}")

<span class="tok-comment"># common cause: 3 servers sharing a 0.99 power strip vs perfectly independent</span>
random.seed(7)
N = 200000
indep = shared = 0
for _ in range(N):
    srv = [random.random() &lt; 0.92 for _ in range(3)]
    if any(srv):
        indep += 1
    if random.random() &lt; 0.99 and any(srv):
        shared += 1
print("block of 3 servers, independent  :", round(indep / N, 4), "(exact 0.9995)")
print("block of 3 servers, shared power :", round(shared / N, 4), "(exact 0.9895)")</code></pre>
<div class="out">LR(alarm) = 19.2  LR(clear) = 0.0421
start              odds =    0.0204  P(malicious) = 0.0200
scanner 1 alarms   odds =    0.3918  P(malicious) = 0.2815
scanner 2 alarms   odds =    7.5233  P(malicious) = 0.8827
scanner 3 clear    odds =    0.3168  P(malicious) = 0.2406
block of 3 servers, independent  : 0.9995 (exact 0.9995)
block of 3 servers, shared power : 0.9897 (exact 0.9895)</div>

<h3>From exercises to the exam room</h3>
<p>Every type above recurs in real exams: counting and describing events by listing; "at least one" by complement; total probability over machines or shifts; Bayes in the form "the item is defective, what is the probability machine B made it"; the range of a random variable. After the eight exercises, take the eight questions of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-10-quiz">lesson 2.10</a>, then go to the exam room and practise old papers. To go deeper into Bayes on data, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML lesson 8.3 — Bayes' theorem and the base-rate trap</a>; to see what simulation does when no formula exists, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">Statistics &amp; Data Science lesson 4.1 — Sampling distributions by simulation</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Without looking at the solution, do Exercise 6(a)–(b) by hand: build the table of 10 000 files (200 malicious, 9 800 clean), fill in true and false alarms, then compute the share.</li>
<li>Write a 6–8 line Python program for Exercise 6 alone (without peeking at the sample file) that prints P(alarm) and P(malicious | alarm).</li>
<li>Change the base rate to 5% and then to 50%; predict the direction of the change <em>before</em> running.</li>
<li>Write three lines on paper: the type of Exercise 6, the formula you chose, and why the denominator is not 0.05.</li>
</ol><p><strong>Done when:</strong> your hand table gives 200 / 192 / 490 / 682, the share 192 / 682 = 0.2815, your program prints P(alarm) = 0.0682 and P(malicious | alarm) = 0.2815; with a 5% base rate you see the result rise above 0.2815, and with 50% rise higher still.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sample space</span><span class="v">The set of all possible outcomes of a random experiment, written S.</span></div>
<div class="kv"><span class="k">event</span><span class="v">A subset of the sample space; "A occurs" means the outcome lies in A.</span></div>
<div class="kv"><span class="k">mutually exclusive</span><span class="v">Two events that cannot happen together: A ∩ B = ∅, P(A ∩ B) = 0.</span></div>
<div class="kv"><span class="k">independent</span><span class="v">Knowing B occurred does not change the probability of A: P(A ∩ B) = P(A) · P(B).</span></div>
<div class="kv"><span class="k">conditional probability</span><span class="v">P(A | B) = P(A ∩ B) / P(B): the probability of A once B is known.</span></div>
<div class="kv"><span class="k">total probability</span><span class="v">P(E) = Σ P(E | B<sub>i</sub>) · P(B<sub>i</sub>) over a partition B<sub>i</sub>.</span></div>
<div class="kv"><span class="k">Bayes&#39; theorem</span><span class="v">Flips the condition: P(B<sub>i</sub> | E) = P(E | B<sub>i</sub>) · P(B<sub>i</sub>) / P(E).</span></div>
<div class="kv"><span class="k">random variable and range</span><span class="v">A function assigning a number to each outcome; the range is the set of numbers X can take.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every Chapter 2 problem starts with the same habit: underline keywords, name the events, draw a table or tree, then choose the formula.</li>
<li>"At least one" is almost always 1 − P(none); "or" means add then subtract the overlap; "given that" means shrink the sample space.</li>
<li>Drawing without replacement makes the denominator shrink; with replacement the draws are independent.</li>
<li>Total probability adds the branches over a partition; Bayes divides the branch you ask about by that sum — and the base rate decides much of the answer.</li>
<li>A series system multiplies reliabilities, a parallel system multiplies failure probabilities; a shared component is a hidden series link.</li>
<li>Milestone 1: count from real data, check every answer in two ways, and never conclude causation from a count table.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise old Progress Test and Final Exam papers — Chapter 2 supplies part of the questions in each.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — itertools</span><span class="lc-sub">product, permutations, combinations: exhaustive listing to check your counting.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/fractions.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — fractions</span><span class="lc-sub">Exact fractions with no rounding error, ideal for checking probability exercises.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.9 · 🧪 Bài tập chương 2 + 🛠 Mốc dự án 1 · Montgomery mục 2.1–2.8 — FLM buổi 3–8</span>
<h2>Tám bài tập gom cả chương 2 lại — và mốc dự án đầu tiên: biến dữ liệu thật thành xác suất</h2>
<p class="lead">Sáu bài dạy trước đã đưa cho bạn đủ bộ đồ nghề của chương 2: không gian mẫu, đếm, quy tắc cộng, điều kiện, độc lập, Bayes, biến ngẫu nhiên. Bài này bắt bạn dùng chúng cùng lúc, như đề thật: tám bài tập tăng dần độ khó (có một bài đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — và Mốc dự án 1, nơi bạn áp chính những công cụ đó lên bộ dữ liệu của <em>Computer Project</em>.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>2.1–2.8</strong> (không gian mẫu, biến cố, diễn giải xác suất, quy tắc cộng, xác suất có điều kiện, quy tắc nhân và toàn phần, độc lập, Bayes, biến ngẫu nhiên) — <strong>FLM buổi 3–8</strong>, CLO2. Đây là bài luyện cho <strong>Assignment 1</strong> (Chương 1–3, phần làm ở nhà ≤ 50% điểm, phần trình bày trên lớp ≥ 50%) và cho <strong>Progress Test 1</strong> (15 câu / 30 phút). Ký hiệu theo Montgomery: <strong>P(A | B)</strong>, phần bù <strong>A&#39;</strong>, giao <strong>A ∩ B</strong>, hợp <strong>A ∪ B</strong>. Mỗi bài tập ghi rõ bài dạy bạn cần xem lại: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">2.3</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">2.4</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-5-dieu-kien-toan-phan">2.5</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">2.6</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">2.7</a> · <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">2.8</a>. Bài kiểm tra tám câu ngay sau bài này là <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-10-quiz">bài 2.10</a>.</div>

<h3>0. Cách làm một bài xác suất — bảy bước, không bỏ bước nào</h3>
<p>Phần lớn điểm mất ở chương này không phải vì không biết công thức, mà vì nhảy thẳng vào công thức khi chưa hiểu đề nói gì. Hãy tập thói quen cố định sau; nó chậm hơn một phút ở bài đầu và nhanh hơn năm phút ở bài thứ mười.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc và gạch từ khoá</span><span class="lz-d">"at least", "given that", "without replacement", "independent"… (bảng bên dưới dịch từng từ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt tên biến cố</span><span class="lz-d">Viết "Gọi A = …, B = …" bằng lời trước khi viết P(…).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vẽ bảng hoặc cây</span><span class="lz-d">Bảng hai chiều cho dữ liệu đếm; cây cho các bước nối nhau; sơ đồ khối cho hệ thống.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn công thức</span><span class="lz-d">Cộng? bù? nhân? toàn phần? Bayes? Nói to vì sao chọn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thay số, mỗi bước một dòng</span><span class="lz-d">Giữ nguyên phân số cho tới dòng cuối; làm tròn 4 chữ số thập phân một lần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Tự kiểm</span><span class="lz-d">Xác suất nằm trong [0, 1]? Tổng các trường hợp loại trừ nhau bằng 1? Độ lớn hợp lý?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">Kiểm bằng Python</span><span class="lz-d">Đếm vét cạn hoặc mô phỏng; số khớp thì mới yên tâm.</span></div>
</div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<p>Đề thi MAS291 viết bằng tiếng Anh. Bảng sau là những cụm xuất hiện ở chương 2; học thuộc cột giữa, bạn đã nhận diện được một nửa dạng bài.</p>
<table><thead><tr><th>Từ khoá trong đề</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu điều gì</th></tr></thead><tbody>
<tr><td>at least one</td><td>ít nhất một</td><td>Dùng biến cố bù: 1 − P(không có cái nào)</td></tr>
<tr><td>at most</td><td>nhiều nhất</td><td>Dấu ≤; liệt kê các trường hợp từ 0 tới mức đó</td></tr>
<tr><td>given that · knowing that · if</td><td>biết rằng · cho trước</td><td>Xác suất có điều kiện P(A | B): thu hẹp không gian mẫu về B</td></tr>
<tr><td>both · and · intersection</td><td>cả hai · giao</td><td>A ∩ B — nhân (nếu độc lập) hoặc đếm ô giao trong bảng</td></tr>
<tr><td>or · either · union</td><td>hoặc · hợp</td><td>A ∪ B — quy tắc cộng, nhớ trừ phần giao</td></tr>
<tr><td>mutually exclusive</td><td>xung khắc</td><td>Không thể cùng xảy ra: P(A ∩ B) = 0</td></tr>
<tr><td>independent</td><td>độc lập</td><td>P(A ∩ B) = P(A) · P(B), hay P(A | B) = P(A)</td></tr>
<tr><td>with / without replacement</td><td>có hoàn lại / không hoàn lại</td><td>Có hoàn lại: các lần rút độc lập. Không hoàn lại: mẫu số giảm dần</td></tr>
<tr><td>randomly selected</td><td>chọn ngẫu nhiên</td><td>Các kết cục đồng khả năng — được đếm thuận lợi / tổng</td></tr>
<tr><td>determine the range of X</td><td>xác định miền giá trị của X</td><td>Liệt kê các giá trị X có thể nhận; chú ý giới hạn bởi cả cỡ mẫu và số phần tử đặc biệt</td></tr>
<tr><td>in series · in parallel</td><td>nối tiếp · song song</td><td>Nối tiếp: nhân độ tin cậy. Song song: 1 − tích các xác suất hỏng</td></tr>
<tr><td>false positive</td><td>dương tính giả</td><td>P(báo động | thật ra sạch) — thành phần nhỏ nhưng thường quyết định đáp án Bayes</td></tr>
</tbody></table>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bài 1 — đếm mã, tung đồng xu</div><div class="lz-nsub">Mục 2.1 · bài 2.3: quy tắc nhân đếm, không gian mẫu, De Morgan</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bài 2 — bảng hai chiều, quy tắc cộng</div><div class="lz-nsub">Mục 2.2–2.3 · bài 2.4: hợp, bù, xung khắc</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bài 3 — điều kiện, rút không hoàn lại, độc lập</div><div class="lz-nsub">Mục 2.4–2.6 · bài 2.5 và 2.6</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bài 4 — toàn phần + Bayes (tổng hợp)</div><div class="lz-nsub">Mục 2.5 và 2.7 · bài 2.5 và 2.7</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bài 5 — độ tin cậy nối tiếp / song song</div><div class="lz-nsub">Mục 2.6 · bài 2.6</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Bài 6 — Bayes và tỉ lệ nền</div><div class="lz-nsub">Mục 2.7 · bài 2.7</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Bài 7 — biến ngẫu nhiên, miền giá trị</div><div class="lz-nsub">Mục 2.8 · bài 2.8</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Bài 8 — đề tiếng Anh dài (tổng hợp)</div><div class="lz-nsub">Mục 2.4–2.8 · mọi bài 2.4–2.8 gộp lại</div></div></div>
  <div class="lz-node"><span class="lz-badge">🛠</span><div class="lz-nbody"><div class="lz-ntitle">Mốc dự án 1</div><div class="lz-nsub">Áp 2.2–2.8 lên bộ dữ liệu Computer Project của bạn</div></div></div>
</div>

<h3>2. Mã khởi đầu: một hàm P dùng cho mọi bài</h3>
<p>Khi các kết cục <strong>đồng khả năng</strong> (equally likely — cùng cơ hội), xác suất cổ điển là: <em>P(biến cố) = số kết cục thuận lợi / tổng số kết cục</em>. Hàm <code>P</code> dưới đây làm đúng điều đó bằng cách <strong>đếm thật</strong> trên danh sách mọi kết cục — nên nó vừa là công cụ, vừa là cách kiểm tay: tính tay bằng công thức, rồi đếm vét cạn bằng máy, hai số phải bằng nhau. Chạy thử trên hai con xúc xắc, với A = "tổng bằng 8" và B = "con thứ nhất ra 3".</p>
<pre><code class="language-python">from fractions import Fraction
from itertools import product

<span class="tok-comment"># hàm P: đếm kết cục thuận lợi chia cho tổng số kết cục (các kết cục đồng khả năng)</span>
def P(dk, space):
    return Fraction(sum(1 for w in space if dk(w)), len(space))

dice = list(product(range(1, 7), repeat=2))   <span class="tok-comment"># 36 kết cục (x, y) của hai con xúc xắc</span>
A = lambda w: w[0] + w[1] == 8                <span class="tok-comment"># A: tổng bằng 8</span>
B = lambda w: w[0] == 3                       <span class="tok-comment"># B: con thứ nhất ra 3</span>
AB = lambda w: A(w) and B(w)
print("S has", len(dice), "outcomes")
print("P(A) =", P(A, dice), "=", round(float(P(A, dice)), 4))
print("P(B) =", P(B, dice))
print("P(A and B) =", P(AB, dice))
print("P(A | B) =", P(AB, dice) / P(B, dice))
print("P(A or B) =", P(lambda w: A(w) or B(w), dice))
print("P(A') =", P(lambda w: not A(w), dice))</code></pre>
<div class="out">S has 36 outcomes
P(A) = 5/36 = 0.1389
P(B) = 1/6
P(A and B) = 1/36
P(A | B) = 1/6
P(A or B) = 5/18
P(A') = 31/36</div>
<p>Đọc kết quả: P(A) = 5/36 (năm cặp (2,6) (3,5) (4,4) (5,3) (6,2)); P(A ∩ B) = 1/36 (cặp (3,5)); P(A | B) = (1/36) / (1/6) = 1/6 — "biết con đầu ra 3" thì A cần con sau ra 5, xác suất 1/6, khác P(A) = 5/36, nên A và B <em>không độc lập</em>. P(A ∪ B) = 5/36 + 6/36 − 1/36 = 10/36 = 5/18. Lưu ý <code>Fraction</code> giữ phân số đúng, không làm tròn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đếm vét cạn chỉ đúng khi các kết cục đồng khả năng.</strong> Hàm P ở trên sẽ cho đáp số sai nếu bạn liệt kê kết cục "ngửa ngửa", "sấp sấp", "một ngửa một sấp" (3 kết cục) cho hai đồng xu: kết cục thứ ba thật ra có hai cách (HT và TH) nên khả năng gấp đôi. Luôn liệt kê kết cục <em>có thứ tự</em> và phân biệt đối tượng, rồi mới đếm.</p></div>

<h3>3. Tám bài tập</h3>
<p>Làm tay trên giấy TRƯỚC, mỗi bước một dòng, viết rõ tên biến cố; chỉ sau đó mới mở phần lời giải. Ví dụ số là số đặt ra cho bài tập — không phải số đo thật. Số về cuongthai.com (nếu có) là số giả định.</p>

<h3>Bài 1 — Đếm mã và liệt kê không gian mẫu (Montgomery 2.1 · xem bài 2.3)</h3>
<p>Mã đặt phòng của một hệ thống gồm <strong>2 chữ cái in hoa khác nhau</strong> lấy từ A, B, C, D, E, F (thứ tự có nghĩa: AB khác BA), theo sau là <strong>2 chữ số</strong> từ 0 đến 9 (được lặp lại).</p>
<ul><li>(a) Có bao nhiêu mã khác nhau?</li><li>(b) Có bao nhiêu mã nếu hai chữ số cũng phải khác nhau?</li><li>(c) Chọn ngẫu nhiên một mã trong câu (a). Tính P(hai chữ số giống nhau) và P(hai chữ số khác nhau).</li><li>(d) Tung đồng xu 3 lần (H = ngửa, T = sấp). Gọi C = "<em>at most one head</em>" (nhiều nhất một lần ngửa), D = "<em>the first toss is a head</em>" (lần đầu ngửa). Liệt kê C ∩ D, C ∪ D, (C ∪ D)&#39;, tính P(C ∪ D) và kiểm tra luật De Morgan (C ∪ D)&#39; = C&#39; ∩ D&#39;.</li></ul>
<p><strong>Gợi ý (bậc 1):</strong> mỗi vị trí của mã là một "ô" cần điền; ô sau có bao nhiêu lựa chọn <em>sau khi</em> ô trước đã điền?</p>

<h3>Bài 2 — Bảng hai chiều, quy tắc cộng và biến cố bù (Montgomery 2.2–2.3 · xem bài 2.4)</h3>
<p>Nhật ký một máy chủ web ghi 400 yêu cầu (số ví dụ): từ ứng dụng mobile có 12 yêu cầu lỗi và 228 yêu cầu thành công; từ trình duyệt web có 28 lỗi và 132 thành công. Gọi L = "yêu cầu kết thúc bằng lỗi", M = "yêu cầu đến từ ứng dụng mobile".</p>
<ul><li>(a) Tính P(L), P(M), P(L ∩ M).</li><li>(b) Tính P(L ∪ M).</li><li>(c) Tính P(L&#39; ∩ M&#39;) bằng hai cách (qua phần bù và đọc thẳng từ bảng).</li><li>(d) L và M có xung khắc (mutually exclusive) không?</li><li>(e) Nếu ai đó tính P(L ∪ M) = P(L) + P(M) thì ra bao nhiêu, và sai ở đâu?</li></ul>

<h3>Bài 3 — Xác suất có điều kiện, rút không hoàn lại, độc lập (Montgomery 2.4–2.6 · xem bài 2.5, 2.6)</h3>
<p><strong>Phần 1.</strong> Dùng bảng của Bài 2; gọi W = "yêu cầu đến từ trình duyệt web" = M&#39;. (a) Tính P(L | M), P(L | W) và P(M | L). (b) L và M có độc lập không? Giải thích bằng hai cách.</p>
<p><strong>Phần 2.</strong> Một hộp có 12 linh kiện, trong đó 4 linh kiện lỗi. Lấy ngẫu nhiên 3 linh kiện <strong>không hoàn lại</strong> (<em>without replacement</em>). (c) Tính P(cả 3 đều tốt), P(ít nhất một lỗi) và P(linh kiện thứ hai lỗi | linh kiện thứ nhất lỗi). Kiểm P(cả 3 tốt) bằng cách đếm tổ hợp, và so với trường hợp rút <em>có</em> hoàn lại.</p>
<p><strong>Gợi ý bậc 1:</strong> "biết M" nghĩa là chỉ còn nhìn vào hàng M của bảng. <strong>Bậc 2:</strong> P(L | M) = số ô L∩M / số ô M. <strong>Bậc 3:</strong> độc lập ⇔ P(L ∩ M) = P(L) · P(M); thử xem hai vế có bằng nhau không.</p>

<h3>Bài 4 — Xác suất toàn phần và Bayes trên hệ thống cân bằng tải (Montgomery 2.5, 2.7 · xem bài 2.5, 2.7) — bài tổng hợp</h3>
<p>Một bộ cân bằng tải chia yêu cầu cho ba nút: nút 1 nhận 45% yêu cầu, nút 2 nhận 35%, nút 3 nhận 20% (số ví dụ). Xác suất một yêu cầu bị <em>timeout</em> (quá hạn) là 0.01 ở nút 1, 0.02 ở nút 2 và 0.06 ở nút 3.</p>
<ul><li>(a) Chọn ngẫu nhiên một yêu cầu. Xác suất nó bị timeout?</li><li>(b) Biết yêu cầu vừa chọn bị timeout, xác suất nó đã đi qua từng nút là bao nhiêu?</li><li>(c) Xác suất yêu cầu không bị timeout?</li><li>(d) Kỹ sư sửa nút 3 để xác suất timeout còn 0.01. Hỏi P(timeout) mới và P(nút 3 | timeout) mới?</li></ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cây — tầng 1</span><span class="lz-t">Yêu cầu đi nút nào</span><span class="lz-d">Nút 1: 0.45 · Nút 2: 0.35 · Nút 3: 0.20 (cộng lại đúng 1).</span></div>
  <div class="lz-step"><span class="lz-k">Cây — tầng 2</span><span class="lz-t">Có timeout không</span><span class="lz-d">Nhân dọc theo nhánh: 0.45·0.01, 0.35·0.02, 0.20·0.06.</span></div>
  <div class="lz-step"><span class="lz-k">Cộng các nhánh timeout</span><span class="lz-t">Xác suất toàn phần</span><span class="lz-d">P(timeout) = tổng các tích ở tầng 2.</span></div>
  <div class="lz-step"><span class="lz-k">Chia</span><span class="lz-t">Bayes</span><span class="lz-d">P(nút i | timeout) = (nhánh timeout của nút i) / P(timeout).</span></div>
</div>
<p><strong>Gợi ý bậc 1:</strong> vẽ cây hai tầng trên giấy. <strong>Bậc 2:</strong> nhánh "nút i và timeout" có xác suất P(nút i) · P(timeout | nút i). <strong>Bậc 3:</strong> mẫu số của (b) chính là đáp số của (a).</p>

<h3>Bài 5 — Độ tin cậy nối tiếp và song song (Montgomery 2.6 · xem bài 2.6)</h3>
<p>Một web gồm: một bộ Nginx (độ tin cậy 0.995) <strong>nối tiếp</strong> với một khối ba máy chủ ứng dụng <strong>song song</strong> (mỗi máy 0.92), nối tiếp với khối cơ sở dữ liệu gồm DB chính (0.97) <strong>song song</strong> DB replica (0.90). Mọi thành phần hỏng độc lập (số ví dụ).</p>
<ul><li>(a) Tính độ tin cậy cả hệ thống.</li><li>(b) Cần ít nhất bao nhiêu máy chủ ứng dụng (mỗi máy 0.92) để khối ứng dụng đạt ít nhất 0.9999?</li><li>(c) Thực tế ba máy chủ ứng dụng cắm chung một ổ điện có độ tin cậy 0.99. Mô hình lại và tính độ tin cậy mới của cả hệ thống.</li></ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · nối tiếp</span><span class="lz-v">Nginx — 0.995. Hỏng ở đây là cả hệ thống hỏng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · 3 song song</span><span class="lz-v">App 1, App 2, App 3 — mỗi máy 0.92. Chỉ hỏng khi cả ba cùng hỏng: 0.08 · 0.08 · 0.08.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · 2 song song</span><span class="lz-v">DB chính 0.97 // DB replica 0.90. Chỉ hỏng khi cả hai cùng hỏng: 0.03 · 0.10.</span></div>
</div>
<p><strong>Gợi ý bậc 1:</strong> khối song song: tính xác suất "cả khối hỏng" rồi lấy 1 trừ đi. <strong>Bậc 2:</strong> các tầng nối tiếp thì nhân độ tin cậy của từng tầng. <strong>Bậc 3 (câu c):</strong> ổ điện chung là một phần tử nối tiếp mới nằm <em>trước</em> khối song song.</p>

<h3>Bài 6 — Bayes và tỉ lệ nền: máy quét tệp độc hại (Montgomery 2.7 · xem bài 2.7)</h3>
<p>Một hệ thống nhận tệp tải lên; 2% số tệp là độc hại (số ví dụ). Máy quét báo động đúng 96% tệp độc hại và báo động nhầm 5% tệp sạch.</p>
<ul><li>(a) Chọn ngẫu nhiên một tệp. Tính P(báo động) và P(độc hại | báo động).</li><li>(b) Kiểm bằng bảng tần số tự nhiên với 10 000 tệp.</li><li>(c) Nếu tỉ lệ tệp độc hại là 20% thay vì 2% (cùng máy quét), P(độc hại | báo động) là bao nhiêu?</li><li>(d) Hai máy quét độc lập với nhau (khi đã biết tệp thuộc lớp nào) cùng báo động. Tính P(độc hại | cả hai báo động).</li></ul>
<p><strong>Gợi ý bậc 1:</strong> đây là kiểu "biết kết quả, hỏi nguyên nhân" — Bayes. <strong>Bậc 2:</strong> tử số = P(độc hại) · P(báo động | độc hại); mẫu số = tử số + P(sạch) · P(báo động | sạch). <strong>Bậc 3 (d):</strong> xác suất cả hai báo động khi tệp độc hại là 0.96 · 0.96, khi sạch là 0.05 · 0.05.</p>

<h3>Bài 7 — Biến ngẫu nhiên, bảng phân phối, miền giá trị (Montgomery 2.8 · xem bài 2.8)</h3>
<p>Nhóm có 5 sinh viên: 3 bạn chuyên Node.js và 2 bạn chuyên Java. Chọn ngẫu nhiên 2 bạn đi demo. Gọi X = số bạn Node.js trong 2 bạn được chọn.</p>
<ul><li>(a) Lập bảng phân phối của X (giá trị và xác suất). Kiểm tổng xác suất bằng 1.</li><li>(b) Tính P(X ≥ 1) và P(X ≤ 1).</li><li>(c) Gọi Y = số bạn Java được chọn. Lập bảng phân phối của Y.</li><li>(d) Mỗi biến sau đây rời rạc hay liên tục? (i) thời gian phản hồi của một API (ms); (ii) số lần tung đồng xu cho tới khi ra mặt ngửa đầu tiên; (iii) nhiệt độ CPU; (iv) số yêu cầu lỗi trong 100 yêu cầu. (v) Một lô 50 chi tiết có 5 chi tiết lỗi; lấy mẫu 8 chi tiết không hoàn lại. Xác định miền giá trị (range) của số chi tiết lỗi trong mẫu.</li></ul>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 2.4–2.8 · xem bài 2.5–2.8)</h3>
<p>Đọc kỹ đề dưới đây — giống đề thi thật: dài, nhiều ý, mọi dữ kiện nằm trong câu chữ. Gạch từ khoá trước khi làm.</p>
<blockquote><p><em>A web service receives requests from three sources: the mobile app (55% of all requests), the web browser (35%) and a partner API (10%). A request fails with probability 0.02 if it comes from the mobile app, 0.04 if it comes from the web browser, and 0.10 if it comes from the partner API.</em></p>
<p><em>(a) What is the probability that a randomly selected request fails? (b) Given that a request has failed, what is the probability that it came from the partner API? (c) Five requests arrive. Assume they are independent of each other and each one comes from the sources with the probabilities above. What is the probability that at least one of the five fails? (d) Let X be the number of failed requests among the five. Determine the range of X and state whether X is discrete or continuous.</em></p></blockquote>
<p><strong>Dịch ý:</strong> một dịch vụ web nhận yêu cầu từ ba nguồn: app mobile (55%), trình duyệt (35%), API đối tác (10%); xác suất lỗi theo nguồn lần lượt 0.02, 0.04, 0.10. (a) chọn ngẫu nhiên một yêu cầu, xác suất lỗi? (b) <em>biết rằng</em> nó đã lỗi, xác suất nó đến từ API đối tác? (c) năm yêu cầu đến, coi như độc lập với nhau; xác suất <em>ít nhất một</em> trong năm bị lỗi? (d) X = số yêu cầu lỗi trong năm; xác định miền giá trị và cho biết X rời rạc hay liên tục.</p>
<p><strong>Gợi ý bậc 1:</strong> (a) là dạng "toàn phần", (b) là dạng "biết kết quả, hỏi nguồn" (Bayes), (c) là "ít nhất một" (bù). <strong>Bậc 2:</strong> với (c), trước hết tính xác suất một yêu cầu bất kỳ lỗi — chính là đáp số (a). <strong>Bậc 3:</strong> P(không yêu cầu nào lỗi) = (1 − P(lỗi))<sup>5</sup> vì năm yêu cầu độc lập.</p>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus, mỗi Assignment có phần làm ở nhà (không quá 50% điểm) và phần trên lớp (ít nhất 50%: thuyết trình, bài viết hoặc giải bài trước giảng viên). Rubric dưới đây tự chấm trước khi nộp, rồi dùng cho buổi trình bày.</p>
<table><thead><tr><th>Phần</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Ở nhà (5.0)</td><td>Đáp số đúng của 8 bài (mỗi bài 0.375)</td><td>3.0</td></tr>
<tr><td>Ở nhà</td><td>Ghi rõ tên biến cố và công thức dùng trước khi thay số (mỗi bài)</td><td>1.0</td></tr>
<tr><td>Ở nhà</td><td>Tự kiểm bằng Python: đáp số khớp, có dòng in nhãn rõ ràng</td><td>0.5</td></tr>
<tr><td>Ở nhà</td><td>Gạch từ khoá tiếng Anh ở Bài 8 và nêu dạng của từng câu</td><td>0.5</td></tr>
<tr><td>Trên lớp (5.0)</td><td>Giải thích trước lớp một bài do giảng viên chọn: nêu dạng, vì sao chọn công thức đó</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Trả lời câu "nếu… thì sao" (đổi một dữ kiện, kết quả đổi thế nào)</td><td>1.5</td></tr>
<tr><td>Trên lớp</td><td>Chỉ ra một bẫy trong bài mình làm và cách tránh</td><td>1.0</td></tr>
<tr><td>Trên lớp</td><td>Trình bày mạch lạc, đúng thời gian, có kiểm độ lớn</td><td>0.5</td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 1 — từ dữ liệu thật tới xác suất</h3>
<p class="note-ct">Mốc này áp vào đề tài <em>Computer Project</em> bạn đã đăng ký ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">bài 0.3</a> (xem sổ tay trọn gói ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">bài A.2</a>). Đề tài mẫu bên dưới cố ý KHÔNG nằm trong sáu đề tài gợi ý: nó chỉ cho thấy các động tác, không phải đáp án của bạn; dữ liệu của nó là dữ liệu <strong>mô phỏng</strong> để minh hoạ — dự án thật phải dùng dữ liệu thứ cấp thật, có nguồn trích dẫn.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Tệp dữ liệu thô (≥ 30 dòng) và ghi rõ nguồn trích dẫn trong README.</li>
<li>Định nghĩa hai biến cố A và B bằng <strong>ngưỡng cụ thể</strong> (vd "độ trễ &gt; 200 ms", "endpoint v2"); lập bảng đếm 2 × 2.</li>
<li>Tính P(A), P(B), P(A ∩ B), P(A ∪ B), P(A&#39; ∩ B&#39;) từ tần suất; kiểm P(A ∪ B) bằng <em>hai cách</em> (quy tắc cộng và phần bù) — hai số khớp tới 4 chữ số thập phân.</li>
<li>Tính P(A | B) và P(A | B&#39;), so sánh với P(A). Đặt P(A) · P(B) cạnh P(A ∩ B) và nêu độ lệch; viết một câu giải thích vì sao "gần bằng nhau" trong mẫu <em>chưa phải</em> bằng chứng độc lập (kiểm định chính thức học ở Chương 8).</li>
<li>Tính P(B | A) bằng định lý Bayes từ P(A | B), P(B), P(A) và đối chiếu với đếm trực tiếp.</li>
<li>Chọn một biến ngẫu nhiên rời rạc X từ dữ liệu, lập bảng phân phối thực nghiệm (tần suất mỗi giá trị), kiểm tổng bằng 1 và nêu miền giá trị.</li>
<li><code>docs/moc-1.md</code> (1 trang): các biến cố, bảng đếm, ba kết luận bằng lời, và <em>một hạn chế</em> của dữ liệu (vd thiên lệch chọn mẫu).</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Chia dữ liệu thành 3 nhóm (phân hoạch), tính P(A) bằng công thức xác suất toàn phần từ P(A | nhóm) và P(nhóm), đối chiếu với P(A) đếm thẳng; rồi đảo chiều Bayes cho từng nhóm.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Gợi ý biến cố A, B</th><th>Gợi ý biến ngẫu nhiên X</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>A = độ trễ vượt ngưỡng đã chọn; B = endpoint phiên bản v2</td><td>Số yêu cầu chậm trong mỗi nhóm 10 yêu cầu liên tiếp</td></tr>
<tr><td>Điểm thi một lớp</td><td>A = điểm đạt (từ 5 trở lên); B = thuộc lớp thứ nhất</td><td>Số sinh viên đạt trong mỗi nhóm 5 người</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>A = giá cao hơn trung vị; B = khu gần campus</td><td>Số phòng giá cao trong mỗi 4 phòng liên tiếp</td></tr>
<tr><td>Lượt xem video</td><td>A = lượt xem vượt ngưỡng "nổi bật"; B = video ngắn</td><td>Số video nổi bật mỗi tuần</td></tr>
<tr><td>Điện ký túc xá</td><td>A = vượt định mức; B = tháng nóng</td><td>Số tháng vượt định mức mỗi năm</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>A = chờ quá 10 phút; B = giờ cao điểm</td><td>Số chuyến chờ lâu trong mỗi 5 chuyến liên tiếp</td></tr>
<tr><td>Đề tài tự chọn</td><td>Tự chọn hai biến cố có ngưỡng rõ ràng</td><td>Một biến đếm được; nếu không hợp, ghi vào README phần nào luyện kỹ năng tương đương</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Đơn hàng quán trà sữa gần trường" (dữ liệu mô phỏng)</h3>
<p>Mỗi đơn có ba thông tin: kênh (tại quán hay giao tận nơi), có bị trễ hay không, và số món. A = "đơn bị trễ", B = "đơn giao tận nơi". Chương trình tạo 300 đơn mô phỏng rồi làm đúng các bước ở trên. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import random

<span class="tok-comment"># dữ liệu MÔ PHỎNG cho quán trà sữa gần trường (chỉ để minh hoạ các bước; dự án thật dùng dữ liệu thật có nguồn)</span>
random.seed(2911)
rows = []
for i in range(300):
    kenh = "giao" if random.random() &lt; 0.40 else "tai-quan"
    p_tre = 0.30 if kenh == "giao" else 0.12
    tre = random.random() &lt; p_tre
    so_mon = random.choices([1, 2, 3, 4], weights=[40, 35, 18, 7])[0]
    rows.append((kenh, tre, so_mon))
print("first 3 rows:", rows[:3])

n = len(rows)
a = sum(1 for r in rows if r[1])                       <span class="tok-comment"># A: đơn bị trễ</span>
b = sum(1 for r in rows if r[0] == "giao")             <span class="tok-comment"># B: đơn giao tận nơi</span>
ab = sum(1 for r in rows if r[1] and r[0] == "giao")
print("n =", n, " |A| =", a, " |B| =", b, " |A and B| =", ab)
print("table:  giao-tre =", ab, " giao-dung gio =", b - ab, " tai-quan-tre =", a - ab, " tai-quan-dung gio =", n - b - (a - ab))
pA, pB, pAB = a / n, b / n, ab / n
print("P(A) =", round(pA, 4), " P(B) =", round(pB, 4), " P(A and B) =", round(pAB, 4))
print("P(A or B) =", round(pA + pB - pAB, 4), " P(A' and B') =", round(1 - (pA + pB - pAB), 4))
print("P(A | B) =", round(ab / b, 4), " P(A | B') =", round((a - ab) / (n - b), 4))
print("P(A)*P(B) =", round(pA * pB, 4), " vs P(A and B) =", round(pAB, 4), " gap =", round(abs(pA * pB - pAB), 4))
<span class="tok-comment"># đảo chiều bằng Bayes, đối chiếu với đếm trực tiếp</span>
bayes = (ab / b) * pB / pA
print("P(B | A) by Bayes =", round(bayes, 4), "| by counting =", round(ab / a, 4))

<span class="tok-comment"># biến ngẫu nhiên X = số món của một đơn: bảng PMF thực nghiệm</span>
print("empirical PMF of X = number of items:")
for x in range(1, 5):
    c = sum(1 for r in rows if r[2] == x)
    print("  x =", x, " count =", c, " f(x) =", round(c / n, 4))
print("sum of f =", round(sum(sum(1 for r in rows if r[2] == x) / n for x in range(1, 5)), 4))</code></pre>
<div class="out">first 3 rows: [('tai-quan', False, 2), ('tai-quan', True, 3), ('tai-quan', False, 2)]
n = 300  |A| = 54  |B| = 127  |A and B| = 36
table:  giao-tre = 36  giao-dung gio = 91  tai-quan-tre = 18  tai-quan-dung gio = 155
P(A) = 0.18  P(B) = 0.4233  P(A and B) = 0.12
P(A or B) = 0.4833  P(A' and B') = 0.5167
P(A | B) = 0.2835  P(A | B') = 0.104
P(A)*P(B) = 0.0762  vs P(A and B) = 0.12  gap = 0.0438
P(B | A) by Bayes = 0.6667 | by counting = 0.6667
empirical PMF of X = number of items:
  x = 1  count = 109  f(x) = 0.3633
  x = 2  count = 121  f(x) = 0.4033
  x = 3  count = 47  f(x) = 0.1567
  x = 4  count = 23  f(x) = 0.0767
sum of f = 1.0</div>
<p>Đọc kết quả: bảng 2 × 2 cộng lại đúng 300. P(A ∪ B) = 0.18 + 0.4233 − 0.12 = 0.4833 và phần bù 0.5167 cộng lại 1. Đơn giao trễ với xác suất P(A | B) = 0.2835, đơn tại quán chỉ P(A | B&#39;) = 0.104 — hơn gấp đôi, và tích P(A)·P(B) = 0.0762 lệch hẳn P(A ∩ B) = 0.12, nên trong mẫu này A và B <em>không</em> độc lập. Bayes đảo chiều cho P(B | A) = 0.6667 và đếm trực tiếp 36/54 cũng 0.6667: trong những đơn bị trễ, hai phần ba là đơn giao. Bảng PMF thực nghiệm có tổng 1.0000.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kết luận "giao hàng gây ra trễ" từ một bảng đếm.</strong> Bảng chỉ cho thấy hai biến cố đi cùng nhau trong mẫu. Có thể đơn giao thường rơi vào giờ cao điểm, và chính giờ cao điểm mới làm trễ. Ở dự án thật, hãy viết "đơn giao có tỉ lệ trễ cao hơn" chứ không viết "giao hàng làm trễ". Nhân quả cần thiết kế thí nghiệm (xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">bài 1.2</a>).</p></div>
<h3>📤 Nộp</h3>
<ul><li>Liên kết kho mã (repository) + commit hoặc tag của Mốc 1; trong đó có dữ liệu, tệp Python và <code>docs/moc-1.md</code></li><li>Ảnh chụp output của chương trình</li></ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>P(A ∪ B) tính bằng hai cách khớp nhau tới 4 chữ số thập phân</li><li>P(B | A) bằng Bayes khớp P(B | A) đếm trực tiếp</li><li>Bảng PMF thực nghiệm có tổng bằng 1.0000 và nêu rõ miền giá trị</li><li>README ghi nguồn dữ liệu; <code>docs/moc-1.md</code> có đúng một hạn chế của dữ liệu</li></ul></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải gồm: dạng bài → công thức → thay số từng dòng → kết quả <strong>in đậm</strong> → khối Python kiểm với output thật. Đáp số làm tròn 4 chữ số thập phân như đề thi.</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Nhận diện:</strong> "how many codes" → quy tắc nhân của phép đếm (nhiều "ô" nối nhau). Ô sau phụ thuộc ô trước chỉ ở số lựa chọn.</p>
<p>(a) Chữ cái 1: 6 cách. Chữ cái 2: khác chữ cái 1 nên còn 5 cách. Chữ số 1: 10 cách. Chữ số 2: 10 cách (được lặp).<br>6 · 5 · 10 · 10 = <strong>3000 mã</strong>.</p>
<p>(b) Chữ số 2 phải khác chữ số 1 nên còn 9 cách: 6 · 5 · 10 · 9 = <strong>2700 mã</strong>.</p>
<p>(c) Hai chữ số giống nhau: chữ số 1 có 10 cách, chữ số 2 bị ép bằng nó (1 cách): 6 · 5 · 10 · 1 = 300 mã. P = 300 / 3000 = <strong>0.1000</strong>. Hai chữ số khác nhau: 2700 / 3000 = <strong>0.9000</strong>, và kiểm: 1 − 0.1 = 0.9 ✓.</p>
<p>(d) Không gian mẫu S gồm 8 kết cục đồng khả năng. C (nhiều nhất một ngửa) = {HTT, THT, TTH, TTT}; D (lần đầu ngửa) = {HHH, HHT, HTH, HTT}. C ∩ D = {HTT}. C ∪ D gồm 7 kết cục (mọi thứ trừ THH), nên P(C ∪ D) = 7/8 = <strong>0.8750</strong>; kiểm bằng quy tắc cộng: 4/8 + 4/8 − 1/8 = 7/8 ✓. Phần bù (C ∪ D)&#39; = {THH}; C&#39; = {HHH, HHT, HTH, THH}, D&#39; = {THH, THT, TTH, TTT} nên C&#39; ∩ D&#39; = {THH} — hai vế De Morgan bằng nhau.</p>
<pre><code class="language-python">from itertools import product, permutations

letters = "ABCDEF"
digits = "0123456789"
<span class="tok-comment"># mã gồm 2 chữ cái khác nhau (có thứ tự) + 2 chữ số tuỳ ý</span>
codes_a = [(l1, l2, d1, d2) for l1, l2 in permutations(letters, 2) for d1, d2 in product(digits, repeat=2)]
print("1a: formula 6*5*10*10 =", 6 * 5 * 10 * 10, "| enumerated =", len(codes_a))
codes_b = [c for c in codes_a if c[2] != c[3]]
print("1b: formula 6*5*10*9 =", 6 * 5 * 10 * 9, "| enumerated =", len(codes_b))
same = [c for c in codes_a if c[2] == c[3]]
print("1c: P(two digits equal) =", f"{len(same) / len(codes_a):.4f}", "| P(different) =", f"{len(codes_b) / len(codes_a):.4f}")

<span class="tok-comment"># ba lần tung đồng xu</span>
S = ["".join(t) for t in product("HT", repeat=3)]
C = [w for w in S if w.count("H") &lt;= 1]
D = [w for w in S if w[0] == "H"]
print("1d: S =", S)
print("    C =", C)
print("    D =", D)
print("    C and D =", [w for w in S if w in C and w in D])
union = [w for w in S if w in C or w in D]
print("    C or D =", union, "-&gt;", len(union), "of", len(S))
print("    (C or D)' =", [w for w in S if w not in union])
print("    C' and D' =", [w for w in S if w not in C and w not in D])
print("    P(C or D) =", len(union), "/", len(S), "=", len(union) / len(S))</code></pre>
<div class="out">1a: formula 6*5*10*10 = 3000 | enumerated = 3000
1b: formula 6*5*10*9 = 2700 | enumerated = 2700
1c: P(two digits equal) = 0.1000 | P(different) = 0.9000
1d: S = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT']
    C = ['HTT', 'THT', 'TTH', 'TTT']
    D = ['HHH', 'HHT', 'HTH', 'HTT']
    C and D = ['HTT']
    C or D = ['HHH', 'HHT', 'HTH', 'HTT', 'THT', 'TTH', 'TTT'] -&gt; 7 of 8
    (C or D)' = ['THH']
    C' and D' = ['THH']
    P(C or D) = 7 / 8 = 0.875</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Nhận diện:</strong> bảng hai chiều + "hoặc" + "không … cũng không …" → quy tắc cộng và biến cố bù.</p>
<div class="formula"><span class="lbl">Quy tắc cộng cho hai biến cố</span>P(A ∪ B) = P(A) + P(B) − P(A ∩ B)</div>
<p>Trong công thức này: A ∪ B đọc là "A hợp B" (A hoặc B, hoặc cả hai); A ∩ B đọc là "A giao B" (cả A lẫn B). Trừ P(A ∩ B) vì phần giao đã bị cộng hai lần. Điều kiện: luôn đúng; nếu A, B xung khắc thì P(A ∩ B) = 0 và rút gọn thành phép cộng thẳng.</p>
<p>(a) Tổng L: 12 + 28 = 40 nên P(L) = 40/400 = <strong>0.1000</strong>. Tổng M: 12 + 228 = 240 nên P(M) = 240/400 = <strong>0.6000</strong>. L ∩ M: 12 yêu cầu nên P(L ∩ M) = 12/400 = <strong>0.0300</strong>.<br>
(b) P(L ∪ M) = 0.1 + 0.6 − 0.03 = <strong>0.6700</strong>.<br>
(c) Cách 1 (phần bù): P(L&#39; ∩ M&#39;) = 1 − P(L ∪ M) = 1 − 0.67 = <strong>0.3300</strong> (De Morgan: (L ∪ M)&#39; = L&#39; ∩ M&#39;). Cách 2 (đọc bảng): web và thành công = 132, 132/400 = 0.3300 ✓.<br>
(d) <strong>Không</strong> xung khắc: có 12 yêu cầu vừa lỗi vừa đến từ mobile nên P(L ∩ M) = 0.03 ≠ 0.<br>
(e) 0.1 + 0.6 = <strong>0.7000</strong>: sai vì 12 yêu cầu nằm trong cả L lẫn M đã bị đếm hai lần; đáp số đúng nhỏ hơn đúng 0.03.</p>
<pre><code class="language-python"><span class="tok-comment"># bảng hai chiều: 400 yêu cầu, L = lỗi, M = từ ứng dụng mobile</span>
n = 400
m_loi, m_ok, w_loi, w_ok = 12, 228, 28, 132
P_L = (m_loi + w_loi) / n
P_M = (m_loi + m_ok) / n
P_LM = m_loi / n
print("2a: P(L) =", round(P_L, 4), " P(M) =", round(P_M, 4), " P(L and M) =", round(P_LM, 4))
P_union = P_L + P_M - P_LM
print("2b: P(L or M) = P(L) + P(M) - P(L and M) =", round(P_union, 4))
print("2c: P(L' and M') via complement =", round(1 - P_union, 4), "| via table w_ok/n =", round(w_ok / n, 4))
print("2d: mutually exclusive? P(L and M) =", round(P_LM, 4), "-&gt; exclusive only if it equals 0")
print("2e: wrong answer if you forget to subtract the overlap:", round(P_L + P_M, 4))</code></pre>
<div class="out">2a: P(L) = 0.1  P(M) = 0.6  P(L and M) = 0.03
2b: P(L or M) = P(L) + P(M) - P(L and M) = 0.67
2c: P(L' and M') via complement = 0.33 | via table w_ok/n = 0.33
2d: mutually exclusive? P(L and M) = 0.03 -&gt; exclusive only if it equals 0
2e: wrong answer if you forget to subtract the overlap: 0.7</div>

<h3>Lời giải Bài 3</h3>
<div class="formula"><span class="lbl">Xác suất có điều kiện và quy tắc nhân</span>P(A | B) = P(A ∩ B) / P(B)  ⇔  P(A ∩ B) = P(A | B) · P(B)</div>
<p>P(A | B) đọc là "xác suất của A biết B": chỉ còn nhìn vào những kết cục thuộc B, rồi hỏi bao nhiêu phần trong đó thuộc A. Điều kiện: P(B) &gt; 0. Biến cố A, B <em>độc lập</em> khi và chỉ khi P(A ∩ B) = P(A) · P(B), tương đương P(A | B) = P(A).</p>
<p>(a) "Biết M" → chỉ còn hàng mobile (240 yêu cầu): P(L | M) = 12/240 = <strong>0.0500</strong>. Hàng web (160 yêu cầu): P(L | W) = 28/160 = <strong>0.1750</strong>. Cột lỗi (40 yêu cầu): P(M | L) = 12/40 = <strong>0.3000</strong> — khác hẳn P(L | M); đây chính là cái bẫy P(A | B) ≠ P(B | A).<br>
(b) Cách 1: P(L) · P(M) = 0.1 · 0.6 = 0.06 ≠ 0.03 = P(L ∩ M). Cách 2: P(L | M) = 0.05 ≠ P(L) = 0.10. Cả hai cách cho cùng kết luận: <strong>không độc lập</strong> — yêu cầu từ mobile ít lỗi hơn trung bình.</p>
<p>(c) Rút 3 không hoàn lại, mẫu số giảm sau mỗi lần: P(cả 3 tốt) = (8/12) · (7/11) · (6/10) = 336/1320 = <strong>0.2545</strong>. Kiểm bằng đếm tổ hợp (chọn 3 trong 8 tốt, chia chọn 3 trong 12): C(8, 3) / C(12, 3) = 56 / 220 = 0.2545 ✓. P(ít nhất một lỗi) = 1 − 0.2545 = <strong>0.7455</strong>. P(thứ hai lỗi | thứ nhất lỗi): lúc đó còn 11 linh kiện, 3 lỗi nên = 3/11 = <strong>0.2727</strong>. Nếu rút <em>có</em> hoàn lại thì ba lần độc lập: (8/12)<sup>3</sup> = 0.2963 — khác, nên không được dùng nhầm.</p>
<pre><code class="language-python">from math import comb

n = 400
m_loi, m_ok, w_loi, w_ok = 12, 228, 28, 132
P_L = (m_loi + w_loi) / n
P_M = (m_loi + m_ok) / n
print("3a: P(L | M) =", m_loi, "/", m_loi + m_ok, "=", round(m_loi / (m_loi + m_ok), 4))
print("    P(L | W) =", w_loi, "/", w_loi + w_ok, "=", round(w_loi / (w_loi + w_ok), 4))
print("    P(M | L) =", m_loi, "/", m_loi + w_loi, "=", round(m_loi / (m_loi + w_loi), 4))
print("3b: P(L)*P(M) =", round(P_L * P_M, 4), " vs P(L and M) =", round(m_loi / n, 4), "-&gt; independent?", abs(P_L * P_M - m_loi / n) &lt; 1e-12)

<span class="tok-comment"># hộp 12 linh kiện, 4 lỗi, rút 3 không hoàn lại</span>
p_all_good = (8 / 12) * (7 / 11) * (6 / 10)
print("3c: P(all 3 good) by multiplication rule =", round(p_all_good, 4))
print("    same by counting C(8,3)/C(12,3) =", round(comb(8, 3) / comb(12, 3), 4))
print("    P(at least one defective) =", round(1 - p_all_good, 4))
print("    P(2nd defective | 1st defective) = 3/11 =", round(3 / 11, 4))
print("    if WITH replacement, P(all 3 good) =", round((8 / 12) ** 3, 4))</code></pre>
<div class="out">3a: P(L | M) = 12 / 240 = 0.05
    P(L | W) = 28 / 160 = 0.175
    P(M | L) = 12 / 40 = 0.3
3b: P(L)*P(M) = 0.06  vs P(L and M) = 0.03 -&gt; independent? False
3c: P(all 3 good) by multiplication rule = 0.2545
    same by counting C(8,3)/C(12,3) = 0.2545
    P(at least one defective) = 0.7455
    P(2nd defective | 1st defective) = 3/11 = 0.2727
    if WITH replacement, P(all 3 good) = 0.2963</div>

<h3>Lời giải Bài 4</h3>
<div class="formula"><span class="lbl">Xác suất toàn phần và Bayes (phân hoạch B<sub>1</sub>, …, B<sub>k</sub>)</span>P(E) = P(E | B<sub>1</sub>)·P(B<sub>1</sub>) + … + P(E | B<sub>k</sub>)·P(B<sub>k</sub>)<br>P(B<sub>i</sub> | E) = P(E | B<sub>i</sub>) · P(B<sub>i</sub>) / P(E)</div>
<p>Ở đây B<sub>i</sub> = "đi qua nút i" (ba nút loại trừ nhau và phủ hết mọi yêu cầu: 0.45 + 0.35 + 0.20 = 1), E = "timeout". Điều kiện áp dụng: các B<sub>i</sub> xung khắc đôi một và tổng xác suất bằng 1.</p>
<p>(a) P(timeout) = 0.45 · 0.01 + 0.35 · 0.02 + 0.20 · 0.06 = 0.0045 + 0.0070 + 0.0120 = <strong>0.0235</strong>.<br>
(b) P(nút 1 | timeout) = 0.0045 / 0.0235 = <strong>0.1915</strong>; P(nút 2 | timeout) = 0.0070 / 0.0235 = <strong>0.2979</strong>; P(nút 3 | timeout) = 0.0120 / 0.0235 = <strong>0.5106</strong>. Ba số cộng lại 1 ✓. Nút 3 chỉ nhận 20% yêu cầu nhưng chiếm hơn một nửa số timeout.<br>
(c) 1 − 0.0235 = <strong>0.9765</strong>.<br>
(d) Mới: 0.0045 + 0.0070 + 0.20 · 0.01 = 0.0135. P(nút 3 | timeout) = 0.0020 / 0.0135 = <strong>0.1481</strong>. Sửa đúng chỗ làm tổng timeout giảm từ 0.0235 xuống 0.0135 và nút 3 không còn là thủ phạm số một.</p>
<pre><code class="language-python"><span class="tok-comment"># ba nút cân bằng tải: tỉ lệ yêu cầu, xác suất timeout (số ví dụ)</span>
share = {"node1": 0.45, "node2": 0.35, "node3": 0.20}
p_to = {"node1": 0.01, "node2": 0.02, "node3": 0.06}
print("check: shares sum to", round(sum(share.values()), 4))
joint = {k: share[k] * p_to[k] for k in share}
for k in share:
    print("P(", k, "and timeout ) =", round(joint[k], 4))
P_T = sum(joint.values())
print("4a: P(timeout) =", round(P_T, 4))
print("4b: posterior P(node | timeout):")
for k in share:
    print("   ", k, "=", round(joint[k] / P_T, 4))
print("    posteriors sum to", round(sum(joint[k] / P_T for k in share), 4))
print("4c: P(no timeout) =", round(1 - P_T, 4))
p_to2 = dict(p_to, node3=0.01)
P_T2 = sum(share[k] * p_to2[k] for k in share)
print("4d: after fixing node3 to 1%: P(timeout) =", round(P_T2, 4), "| P(node3 | timeout) =", round(share["node3"] * 0.01 / P_T2, 4))</code></pre>
<div class="out">check: shares sum to 1.0
P( node1 and timeout ) = 0.0045
P( node2 and timeout ) = 0.007
P( node3 and timeout ) = 0.012
4a: P(timeout) = 0.0235
4b: posterior P(node | timeout):
    node1 = 0.1915
    node2 = 0.2979
    node3 = 0.5106
    posteriors sum to 1.0
4c: P(no timeout) = 0.9765
4d: after fixing node3 to 1%: P(timeout) = 0.0135 | P(node3 | timeout) = 0.1481</div>

<h3>Lời giải Bài 5</h3>
<div class="formula"><span class="lbl">Độ tin cậy hệ thống (các phần tử hỏng độc lập)</span>Nối tiếp: R = R<sub>1</sub> · R<sub>2</sub> · … · R<sub>n</sub><br>Song song: R = 1 − (1 − R<sub>1</sub>) · (1 − R<sub>2</sub>) · … · (1 − R<sub>n</sub>)</div>
<p>Trực giác: hệ nối tiếp chỉ sống khi <em>mọi</em> phần tử sống (nhân các xác suất sống); hệ song song chỉ chết khi <em>mọi</em> phần tử chết (nhân các xác suất chết, rồi lấy bù). Điều kiện: các phần tử hỏng độc lập với nhau — câu (c) cho thấy khi điều kiện này vỡ thì sao.</p>
<p>(a) Khối app: 1 − 0.08<sup>3</sup> = 1 − 0.000512 = 0.999488. Khối DB: 1 − 0.03 · 0.10 = 1 − 0.003 = 0.997. Cả hệ: R = 0.995 · 0.999488 · 0.997 = <strong>0.9915</strong>.<br>
(b) Cần 1 − 0.08<sup>k</sup> ≥ 0.9999, tức 0.08<sup>k</sup> ≤ 0.0001. Với k = 3: 0.000512 &gt; 0.0001 (chưa đủ); k = 4: 0.08<sup>4</sup> = 0.00004096 ≤ 0.0001 (đủ). Vậy cần <strong>k = 4</strong> máy chủ (kiểm: k ≥ ln 0.0001 / ln 0.08 ≈ 3.647, làm tròn lên 4).<br>
(c) Ổ điện chung là phần tử nối tiếp: R = 0.995 · 0.99 · 0.999488 · 0.997 = <strong>0.9816</strong>. Khối "dự phòng" ba máy giờ chỉ đạt 0.99 · 0.999488 = 0.9895, thấp hơn nhiều so với 0.9995 khi tưởng ba máy độc lập — dự phòng không cứu được điểm hỏng chung.</p>
<pre><code class="language-python">import math

<span class="tok-comment"># Nginx -&gt; 3 máy chủ app song song -&gt; (DB chính // DB replica) song song</span>
r_ng, r_app, r_db1, r_db2 = 0.995, 0.92, 0.97, 0.90
block_app = 1 - (1 - r_app) ** 3
block_db = 1 - (1 - r_db1) * (1 - r_db2)
R = r_ng * block_app * block_db
print("5a: app block =", round(block_app, 6), " db block =", round(block_db, 4))
print("    R(system) = 0.995 * app * db =", round(R, 4))

<span class="tok-comment"># số máy chủ app tối thiểu để khối app &gt;= 0.9999</span>
k = 1
while 1 - (1 - r_app) ** k &lt; 0.9999:
    k += 1
print("5b: smallest k with 1 - 0.08^k &gt;= 0.9999 is k =", k, "| exact k &gt;=", round(math.log(0.0001) / math.log(0.08), 3))
print("    k=3 gives", round(1 - 0.08 ** 3, 6), " k=4 gives", round(1 - 0.08 ** 4, 6))

<span class="tok-comment"># 3 máy chủ dùng chung một ổ điện (nối tiếp với khối song song)</span>
power = 0.99
R_shared = r_ng * power * block_app * block_db
print("5c: with one shared power strip (0.99) in series: R =", round(R_shared, 4))
print("    the 'redundant' app block is now capped at", round(power * block_app, 4))</code></pre>
<div class="out">5a: app block = 0.999488  db block = 0.997
    R(system) = 0.995 * app * db = 0.9915
5b: smallest k with 1 - 0.08^k &gt;= 0.9999 is k = 4 | exact k &gt;= 3.647
    k=3 gives 0.999488  k=4 gives 0.999959
5c: with one shared power strip (0.99) in series: R = 0.9816
    the 'redundant' app block is now capped at 0.9895</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Nhận diện:</strong> "given that the scanner raised an alarm, what is the probability that the file is malicious" → Bayes; mẫu số là xác suất báo động (toàn phần).</p>
<p>(a) P(báo động) = 0.02 · 0.96 + 0.98 · 0.05 = 0.0192 + 0.0490 = <strong>0.0682</strong>. P(độc hại | báo động) = 0.0192 / 0.0682 = <strong>0.2815</strong>. Một máy quét "chính xác 96%" mà báo động chỉ đúng khoảng 28% — vì tệp sạch quá đông nên báo động nhầm (0.0490) nhiều hơn báo động đúng (0.0192).<br>
(b) 10 000 tệp: 200 độc hại, 9 800 sạch. Báo động đúng: 0.96 · 200 = 192. Báo động nhầm: 0.05 · 9 800 = 490. Tổng báo động 682; tỉ lệ đúng 192 / 682 = <strong>0.2815</strong> ✓.<br>
(c) Tỉ lệ nền 20%: tử số 0.20 · 0.96 = 0.192, phần sạch 0.80 · 0.05 = 0.040; P = 0.192 / 0.232 = <strong>0.8276</strong>. Cùng máy quét, đổi tỉ lệ nền → kết quả đổi hẳn: tỉ lệ nền quyết định phần lớn đáp án.<br>
(d) Khi biết lớp của tệp, hai máy độc lập: P(2 báo động | độc hại) = 0.96<sup>2</sup> = 0.9216; P(2 báo động | sạch) = 0.05<sup>2</sup> = 0.0025. P(độc hại | 2 báo động) = 0.02 · 0.9216 / (0.02 · 0.9216 + 0.98 · 0.0025) = 0.018432 / 0.020882 = <strong>0.8827</strong>. Hai bằng chứng độc lập đẩy xác suất từ 0.2815 lên 0.8827.</p>
<pre><code class="language-python">prior = 0.02          <span class="tok-comment"># tỉ lệ tệp độc hại (số ví dụ)</span>
tpr = 0.96            <span class="tok-comment"># P(báo động | độc hại)</span>
fpr = 0.05            <span class="tok-comment"># P(báo động | sạch)</span>
P_alarm = prior * tpr + (1 - prior) * fpr
post = prior * tpr / P_alarm
print("6a: P(alarm) =", round(P_alarm, 4))
print("    P(malicious | alarm) =", round(post, 4))

<span class="tok-comment"># bảng tần số tự nhiên cho 10000 tệp</span>
N = 10000
bad = round(N * prior)
good = N - bad
tp = round(bad * tpr)
fp = round(good * fpr)
print("6b: of", N, "files:", bad, "malicious,", good, "clean")
print("    flagged malicious:", tp, " flagged clean:", fp, " total flagged:", tp + fp)
print("    share of flags that are truly malicious =", tp, "/", tp + fp, "=", round(tp / (tp + fp), 4))

<span class="tok-comment"># nếu tỉ lệ độc hại là 20%</span>
prior2 = 0.20
post2 = prior2 * tpr / (prior2 * tpr + (1 - prior2) * fpr)
print("6c: if prior = 0.20 -&gt; P(malicious | alarm) =", round(post2, 4))

<span class="tok-comment"># hai máy quét độc lập (có điều kiện theo lớp), cả hai cùng báo động</span>
both_bad = tpr ** 2
both_clean = fpr ** 2
num = prior * both_bad
print("6d: P(2 alarms | malicious) =", round(both_bad, 4), " P(2 alarms | clean) =", round(both_clean, 4))
print("    P(malicious | 2 alarms) =", round(num / (num + (1 - prior) * both_clean), 4))</code></pre>
<div class="out">6a: P(alarm) = 0.0682
    P(malicious | alarm) = 0.2815
6b: of 10000 files: 200 malicious, 9800 clean
    flagged malicious: 192  flagged clean: 490  total flagged: 682
    share of flags that are truly malicious = 192 / 682 = 0.2815
6c: if prior = 0.20 -&gt; P(malicious | alarm) = 0.8276
6d: P(2 alarms | malicious) = 0.9216  P(2 alarms | clean) = 0.0025
    P(malicious | 2 alarms) = 0.8827</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "độc lập" của hai máy quét chỉ đúng khi đã biết tệp thuộc lớp nào.</strong> Nếu cả hai máy cùng dựa vào một mẫu chữ ký, chúng thường báo nhầm <em>cùng một</em> tệp sạch; khi đó P(2 báo động | sạch) lớn hơn 0.05<sup>2</sup> nhiều và đáp số 0.8827 là quá lạc quan. Đề thi sẽ nói rõ "independent" — đừng tự suy ra.</p></div>

<h3>Lời giải Bài 7</h3>
<p>(a) Không gian mẫu: các cặp 2 người từ 5 người, có C(5, 2) = 10 cặp đồng khả năng. X = 0: cả hai là Java — chỉ 1 cặp. X = 1: một Node (3 cách) và một Java (2 cách) — 3 · 2 = 6 cặp. X = 2: cả hai Node — C(3, 2) = 3 cặp. Bảng: P(X = 0) = 1/10 = <strong>0.1</strong>, P(X = 1) = 6/10 = <strong>0.6</strong>, P(X = 2) = 3/10 = <strong>0.3</strong>; tổng 0.1 + 0.6 + 0.3 = 1 ✓.<br>
(b) P(X ≥ 1) = 1 − P(X = 0) = <strong>0.9</strong>; P(X ≤ 1) = 0.1 + 0.6 = <strong>0.7</strong>.<br>
(c) Y = 2 − X, nên P(Y = 0) = P(X = 2) = <strong>0.3</strong>, P(Y = 1) = <strong>0.6</strong>, P(Y = 2) = P(X = 0) = <strong>0.1</strong>. Đây chỉ là gán nhãn lại các kết cục: bảng của Y là bảng của X lật ngược.<br>
(d) (i) thời gian phản hồi: <strong>liên tục</strong> (đo, nhận mọi giá trị trong một khoảng). (ii) số lần tung tới khi ngửa đầu tiên: <strong>rời rạc</strong>, miền {1, 2, 3, …} vô hạn <em>đếm được</em> (vô hạn ≠ liên tục). (iii) nhiệt độ CPU: <strong>liên tục</strong>. (iv) số yêu cầu lỗi trong 100: <strong>rời rạc</strong>, miền {0, 1, …, 100}. (v) lô 50 chi tiết có 5 lỗi, mẫu 8: không thể có nhiều hơn 5 chi tiết lỗi vì cả lô chỉ có 5, và cũng không quá 8; miền là <strong>{0, 1, 2, 3, 4, 5}</strong> (giá trị lớn nhất là nhỏ hơn trong hai số 5 và 8).</p>
<pre><code class="language-python">from itertools import combinations
from fractions import Fraction

<span class="tok-comment"># 5 sinh viên: 3 Node (N1..N3), 2 Java (J1, J2); chọn ngẫu nhiên 2 người</span>
people = ["N1", "N2", "N3", "J1", "J2"]
S = list(combinations(people, 2))
print("7a: |S| =", len(S), "=", "C(5,2)")
X = lambda pair: sum(1 for p in pair if p.startswith("N"))
pmf = {}
for w in S:
    pmf[X(w)] = pmf.get(X(w), 0) + Fraction(1, len(S))
for x in sorted(pmf):
    print("    P(X =", x, ") =", pmf[x], "=", float(pmf[x]))
print("    sum of P =", sum(pmf.values()))
print("7b: P(X &gt;= 1) =", float(pmf[1] + pmf[2]), " P(X &lt;= 1) =", float(pmf[0] + pmf[1]))
print("7c: Y = 2 - X (number of Java):", {2 - x: float(p) for x, p in sorted(pmf.items(), reverse=True)})
<span class="tok-comment"># miền giá trị: lô 50 chi tiết, 5 lỗi, lấy 8 không hoàn lại</span>
print("7d: range of defectives in a sample of 8 from 50 with 5 defective:", list(range(0, min(5, 8) + 1)))</code></pre>
<div class="out">7a: |S| = 10 = C(5,2)
    P(X = 0 ) = 1/10 = 0.1
    P(X = 1 ) = 3/5 = 0.6
    P(X = 2 ) = 3/10 = 0.3
    sum of P = 1
7b: P(X &gt;= 1) = 0.9  P(X &lt;= 1) = 0.7
7c: Y = 2 - X (number of Java): {0: 0.3, 1: 0.6, 2: 0.1}
7d: range of defectives in a sample of 8 from 50 with 5 defective: [0, 1, 2, 3, 4, 5]</div>

<h3>Lời giải Bài 8</h3>
<p><strong>Nhận diện từng câu:</strong> (a) "randomly selected request fails" → toàn phần; (b) "given that … failed" → Bayes; (c) "at least one … independent" → phần bù; (d) "determine the range" → liệt kê giá trị.</p>
<p>(a) P(fail) = 0.55 · 0.02 + 0.35 · 0.04 + 0.10 · 0.10 = 0.011 + 0.014 + 0.010 = <strong>0.0350</strong>.<br>
(b) P(partner | fail) = 0.010 / 0.035 = <strong>0.2857</strong>. (Cùng mẫu số: mobile 0.011 / 0.035 = 0.3143; web 0.014 / 0.035 = 0.4000; ba số cộng 1.) Đối tác chỉ gửi 10% yêu cầu nhưng chiếm gần 29% số lỗi.<br>
(c) Mỗi yêu cầu lỗi với xác suất 0.035 (đã gộp mọi nguồn), năm yêu cầu độc lập: P(không có cái nào lỗi) = 0.965<sup>5</sup> = 0.8368. P(ít nhất một lỗi) = 1 − 0.8368 = <strong>0.1632</strong>. Lối tắt sai "5 · 0.035 = 0.1750" cộng cả các tình huống có hai lỗi trở lên nhiều lần.<br>
(d) X nhận được 0, 1, 2, 3, 4, 5: miền <strong>{0, 1, 2, 3, 4, 5}</strong>; X là biến <strong>rời rạc</strong> (hữu hạn giá trị). (Phân phối cụ thể của X là nhị thức — học ở Chương 3, bài 3.6; ở đây chỉ cần miền giá trị.)</p>
<pre><code class="language-python">share = {"mobile": 0.55, "web": 0.35, "partner": 0.10}
p_fail = {"mobile": 0.02, "web": 0.04, "partner": 0.10}
joint = {k: share[k] * p_fail[k] for k in share}
P_F = sum(joint.values())
print("8a: P(fail) =", round(P_F, 4))
for k in share:
    print("8b: P(", k, "| fail ) =", round(joint[k] / P_F, 4))
q = 1 - P_F
print("8c: P(5 requests, none fails) =", round(q ** 5, 4), "| P(at least one fails) =", round(1 - q ** 5, 4))
print("    wrong shortcut 5 * P(fail) =", round(5 * P_F, 4))
print("8d: range of X = number of failures among 5:", list(range(0, 6)))</code></pre>
<div class="out">8a: P(fail) = 0.035
8b: P( mobile | fail ) = 0.3143
8b: P( web | fail ) = 0.4
8b: P( partner | fail ) = 0.2857
8c: P(5 requests, none fails) = 0.8368 | P(at least one fails) = 0.1632
    wrong shortcut 5 * P(fail) = 0.175
8d: range of X = number of failures among 5: [0, 1, 2, 3, 4, 5]</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Các đáp số trên là công thức; mô phỏng cho bạn thấy chúng đúng mà không cần tin công thức. Chương trình sau tạo yêu cầu ngẫu nhiên, đếm tần suất và đặt cạnh đáp số chính xác. Lưu thành <code>mophong.py</code> rồi chạy <code>python3 mophong.py</code> (Mac) hoặc <code>py mophong.py</code> (Windows); <code>random.seed</code> cố định nên lần nào chạy cũng ra đúng bấy nhiêu.</p>
<pre><code class="language-python">import random

random.seed(291)
N = 200000

<span class="tok-comment"># kiểm Bài 4: timeout ở ba nút</span>
nodes = ["node1", "node2", "node3"]
w = [0.45, 0.35, 0.20]
pt = {"node1": 0.01, "node2": 0.02, "node3": 0.06}
cnt_t = cnt_t3 = 0
for _ in range(N):
    nd = random.choices(nodes, weights=w)[0]
    if random.random() &lt; pt[nd]:
        cnt_t += 1
        if nd == "node3":
            cnt_t3 += 1
print("Ex4 simulated: P(timeout) =", round(cnt_t / N, 4), "(exact 0.0235)  P(node3 | timeout) =", round(cnt_t3 / cnt_t, 4), "(exact 0.5106)")

<span class="tok-comment"># kiểm Bài 6: máy quét</span>
bad = flagged = flagged_bad = 0
for _ in range(N):
    is_bad = random.random() &lt; 0.02
    alarm = random.random() &lt; (0.96 if is_bad else 0.05)
    if alarm:
        flagged += 1
        if is_bad:
            flagged_bad += 1
print("Ex6 simulated: P(malicious | alarm) =", round(flagged_bad / flagged, 4), "(exact 0.2815)")

<span class="tok-comment"># kiểm Bài 8: ít nhất một lỗi trong 5 yêu cầu</span>
src = ["mobile", "web", "partner"]
sw = [0.55, 0.35, 0.10]
pf = {"mobile": 0.02, "web": 0.04, "partner": 0.10}
M = 40000
hit = 0
for _ in range(M):
    fails = 0
    for _ in range(5):
        s = random.choices(src, weights=sw)[0]
        if random.random() &lt; pf[s]:
            fails += 1
    if fails &gt;= 1:
        hit += 1
print("Ex8 simulated: P(at least one failure in 5) =", round(hit / M, 4), "(exact 0.1632)")

<span class="tok-comment"># kiểm Bài 5: hệ thống</span>
ok = 0
for _ in range(N):
    ng = random.random() &lt; 0.995
    app = any(random.random() &lt; 0.92 for _ in range(3))
    db = (random.random() &lt; 0.97) or (random.random() &lt; 0.90)
    if ng and app and db:
        ok += 1
print("Ex5 simulated: R =", round(ok / N, 4), "(exact 0.9915)")</code></pre>
<div class="out">Ex4 simulated: P(timeout) = 0.0226 (exact 0.0235)  P(node3 | timeout) = 0.5084 (exact 0.5106)
Ex6 simulated: P(malicious | alarm) = 0.2878 (exact 0.2815)
Ex8 simulated: P(at least one failure in 5) = 0.1664 (exact 0.1632)
Ex5 simulated: R = 0.9913 (exact 0.9915)</div>
<p>Số mô phỏng lệch số đúng một chút: đó là nhiễu ngẫu nhiên. Ở Bài 6, chỉ khoảng 13 600 tệp trong 200 000 thật sự báo động nên sai số lớn hơn các bài khác; tăng số lần mô phỏng thì sai số co lại (luật số lớn — xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">bài 2.4</a>).</p>

<h3>🚀 Thử thách thêm</h3>
<p>(1) <strong>Cập nhật Bayes liên tiếp bằng odds</strong> (ngoài giáo trình): odds = P / (1 − P). Mỗi bằng chứng nhân odds với <em>tỉ số hợp lẽ</em> LR = P(bằng chứng | độc hại) / P(bằng chứng | sạch). Máy báo động: LR = 0.96 / 0.05 = 19.2; máy im lặng: LR = 0.04 / 0.95 ≈ 0.0421. Dòng "scanner 1 alarms" cho lại đúng 0.2815 của Bài 6, và "scanner 2 alarms" cho lại 0.8827. (2) <strong>Lỗi đồng nguyên nhân</strong>: mô phỏng khối ba máy chủ độc lập và khối ba máy dùng chung ổ điện 0.99 — kết quả khớp lời giải câu (c) của Bài 5. Hãy tự thêm máy chủ thứ tư vào mô phỏng và xem khối chung ổ điện cải thiện được bao nhiêu (gợi ý: gần như không).</p>
<pre><code class="language-python">import random

<span class="tok-comment"># cập nhật Bayes liên tiếp theo tỉ số odds: odds_sau = odds_trước * LR</span>
prior = 0.02
odds = prior / (1 - prior)
lr_alarm = 0.96 / 0.05                 <span class="tok-comment"># LR khi máy quét báo động</span>
lr_clear = (1 - 0.96) / (1 - 0.05)     <span class="tok-comment"># LR khi máy quét không báo động</span>
print("LR(alarm) =", round(lr_alarm, 4), " LR(clear) =", round(lr_clear, 4))
steps = [("start", None), ("scanner 1 alarms", lr_alarm), ("scanner 2 alarms", lr_alarm), ("scanner 3 clear", lr_clear)]
for name, lr in steps:
    if lr is not None:
        odds *= lr
    print(f"{name:18s} odds = {odds:9.4f}  P(malicious) = {odds / (1 + odds):.4f}")

<span class="tok-comment"># đồng nguyên nhân: 3 máy chủ dùng chung ổ điện 0.99 so với độc lập tuyệt đối</span>
random.seed(7)
N = 200000
indep = shared = 0
for _ in range(N):
    srv = [random.random() &lt; 0.92 for _ in range(3)]
    if any(srv):
        indep += 1
    if random.random() &lt; 0.99 and any(srv):
        shared += 1
print("block of 3 servers, independent  :", round(indep / N, 4), "(exact 0.9995)")
print("block of 3 servers, shared power :", round(shared / N, 4), "(exact 0.9895)")</code></pre>
<div class="out">LR(alarm) = 19.2  LR(clear) = 0.0421
start              odds =    0.0204  P(malicious) = 0.0200
scanner 1 alarms   odds =    0.3918  P(malicious) = 0.2815
scanner 2 alarms   odds =    7.5233  P(malicious) = 0.8827
scanner 3 clear    odds =    0.3168  P(malicious) = 0.2406
block of 3 servers, independent  : 0.9995 (exact 0.9995)
block of 3 servers, shared power : 0.9897 (exact 0.9895)</div>

<h3>Từ bài tập đến phòng thi</h3>
<p>Mỗi dạng ở trên đều lặp lại trong đề thật: đếm và mô tả biến cố bằng liệt kê; "ít nhất một" bằng phần bù; xác suất toàn phần trên máy hoặc ca làm việc; Bayes dạng "biết sản phẩm lỗi, xác suất do máy B làm"; miền giá trị của biến ngẫu nhiên. Sau khi làm xong tám bài, qua <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-10-quiz">bài 2.10</a> làm tám câu kiểm tra, rồi vào Phòng thi để luyện các đề cũ. Muốn đào sâu Bayes theo hướng dữ liệu, xem khoá <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML bài 8.3 — Định lý Bayes và cái bẫy tỉ lệ nền</a>; muốn thấy mô phỏng làm gì khi không có công thức, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">Statistics &amp; Data Science bài 4.1 — Phân phối mẫu bằng mô phỏng</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Không nhìn lời giải, tính tay Bài 6(a)–(b): lập bảng 10 000 tệp (200 độc hại, 9 800 sạch), điền số báo động đúng và báo động nhầm, rồi tính tỉ lệ.</li>
<li>Viết một chương trình Python 6–8 dòng cho riêng Bài 6 (không nhìn tệp mẫu), in P(báo động) và P(độc hại | báo động).</li>
<li>Đổi tỉ lệ nền thành 5% rồi 50%; dự đoán hướng thay đổi của kết quả <em>trước khi</em> chạy.</li>
<li>Viết ra giấy ba dòng: dạng của Bài 6, công thức bạn chọn, và vì sao mẫu số không phải 0.05.</li>
</ol><p><strong>Đạt khi:</strong> bảng tay ra 200 / 192 / 490 / 682, tỉ lệ 192 / 682 = 0.2815, chương trình in đúng P(báo động) = 0.0682 và P(độc hại | báo động) = 0.2815; với tỉ lệ nền 5% bạn thấy kết quả tăng lên so với 0.2815 và với 50% còn cao hơn nữa.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sample space (không gian mẫu)</span><span class="v">Tập mọi kết cục có thể của một thí nghiệm ngẫu nhiên, ký hiệu S.</span></div>
<div class="kv"><span class="k">event (biến cố)</span><span class="v">Một tập con của không gian mẫu; "A xảy ra" nghĩa là kết cục thuộc A.</span></div>
<div class="kv"><span class="k">mutually exclusive (xung khắc)</span><span class="v">Hai biến cố không thể cùng xảy ra: A ∩ B = ∅, P(A ∩ B) = 0.</span></div>
<div class="kv"><span class="k">independent (độc lập)</span><span class="v">Biết B xảy ra không đổi xác suất của A: P(A ∩ B) = P(A) · P(B).</span></div>
<div class="kv"><span class="k">conditional probability (xác suất có điều kiện)</span><span class="v">P(A | B) = P(A ∩ B) / P(B): xác suất của A khi đã biết B.</span></div>
<div class="kv"><span class="k">total probability (xác suất toàn phần)</span><span class="v">P(E) = Σ P(E | B<sub>i</sub>) · P(B<sub>i</sub>) trên một phân hoạch B<sub>i</sub>.</span></div>
<div class="kv"><span class="k">Bayes&#39; theorem (định lý Bayes)</span><span class="v">Đảo chiều điều kiện: P(B<sub>i</sub> | E) = P(E | B<sub>i</sub>) · P(B<sub>i</sub>) / P(E).</span></div>
<div class="kv"><span class="k">random variable (biến ngẫu nhiên) và range (miền giá trị)</span><span class="v">Hàm gán một số cho mỗi kết cục; miền là tập các số X có thể nhận.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi bài chương 2 đều bắt đầu từ cùng một thói quen: gạch từ khoá, đặt tên biến cố, vẽ bảng hoặc cây, rồi mới chọn công thức.</li>
<li>"Ít nhất một" gần như luôn là 1 − P(không có cái nào); "hoặc" thì cộng rồi trừ phần giao; "biết rằng" thì thu hẹp không gian mẫu.</li>
<li>Rút không hoàn lại làm mẫu số giảm dần; có hoàn lại thì các lần rút độc lập.</li>
<li>Toàn phần cộng các nhánh qua một phân hoạch; Bayes chia nhánh cần hỏi cho tổng đó — và tỉ lệ nền quyết định phần lớn đáp án.</li>
<li>Hệ nối tiếp nhân độ tin cậy, hệ song song nhân xác suất hỏng; phần tử dùng chung là một mắt xích nối tiếp ẩn.</li>
<li>Mốc dự án 1: đếm từ dữ liệu thật, kiểm mọi đáp số bằng hai cách, và không kết luận nhân quả từ một bảng đếm.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện các đề Progress Test và Final Exam cũ — chương 2 chiếm một phần câu mỗi đề.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — itertools</span><span class="lc-sub">product, permutations, combinations: liệt kê vét cạn để kiểm phép đếm.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/fractions.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — fractions</span><span class="lc-sub">Phân số chính xác, không sai số làm tròn, hợp để kiểm bài xác suất.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.10 — Chapter 2 quiz|||2.10 — Kiểm tra Chương 2",
      slug: "mas291-d2-10-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm ôn chương 2: đếm, quy tắc cộng, xác suất có điều kiện, toàn phần, độc lập và độ tin cậy, Bayes, biến ngẫu nhiên.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 2 · Lesson 2.10 · Quiz — Montgomery Chapter 2 (FLM sessions 3–8)</span>
<h2>Eight questions that show whether Chapter 2 really stuck</h2>
<p class="lead">The questions follow the lesson order (2.3 → 2.8) and look like Progress Test items: mostly numeric problems, answers to 4 decimal places. Work each one on paper first, then pick an option.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can count outcomes with C(n, k) and tell when order matters.</li>
<li>I can use P(A ∪ B) = P(A) + P(B) − P(A ∩ B) and the complement 1 − P(A).</li>
<li>I can use the multiplication rule P(A ∩ B) = P(A) · P(B | A), including "without replacement".</li>
<li>I can use total probability and Bayes' theorem, and I know P(A | B) ≠ P(B | A).</li>
<li>I can test independence by comparing P(A ∩ B) with P(A) · P(B), and compute series/parallel reliability.</li>
<li>I can read a PMF, check that it sums to 1, and tell P(X &gt; 2) from P(X ≥ 2).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: Bayes (question 7).</strong> The answer is NOT "the filter catches 90%". 0.90 is P(flag | spam); the question asks P(spam | flag). Always write which event is "given" (after the bar |) before you calculate, and never drop the base rate.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Count</span><span class="lz-d">Sample space, events, C(n, k).</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Add</span><span class="lz-d">Addition rule and complement.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Condition</span><span class="lz-d">Multiplication rule and total probability.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Independence</span><span class="lz-d">Product rule, series/parallel.</span></div>
<div class="lz-step"><span class="lz-k">2.7</span><span class="lz-t">Bayes</span><span class="lz-d">Flip the condition using the base rate.</span></div>
<div class="lz-step"><span class="lz-k">2.8</span><span class="lz-t">Random variable</span><span class="lz-d">Outcomes become numbers, PMF.</span></div>
</div>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 2.9 — Chapter 2 exercises</span><span class="lc-sub">Longer problems with full worked solutions, if the quiz showed a weak spot.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 2 · Bài 2.10 · Kiểm tra — Montgomery Chương 2 (FLM buổi 3–8)</span>
<h2>Tám câu cho thấy Chương 2 đã thật sự đọng lại chưa</h2>
<p class="lead">Các câu theo thứ tự bài (2.3 → 2.8) và giống câu Progress Test: đa số là bài toán có số, đáp số 4 chữ số thập phân. Hãy làm từng câu ra giấy trước rồi mới chọn phương án.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đếm được kết cục bằng C(n, k) và biết khi nào thứ tự có ý nghĩa.</li>
<li>Tôi dùng được P(A ∪ B) = P(A) + P(B) − P(A ∩ B) và biến cố bù 1 − P(A).</li>
<li>Tôi dùng được quy tắc nhân P(A ∩ B) = P(A) · P(B | A), kể cả "without replacement" (không hoàn lại).</li>
<li>Tôi dùng được xác suất toàn phần và định lý Bayes, và biết P(A | B) ≠ P(B | A).</li>
<li>Tôi kiểm tra được độc lập bằng cách so P(A ∩ B) với P(A) · P(B), và tính được độ tin cậy nối tiếp/song song.</li>
<li>Tôi đọc được PMF (hàm khối xác suất), kiểm tổng bằng 1, và phân biệt P(X &gt; 2) với P(X ≥ 2).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: Bayes (câu 7).</strong> Đáp số KHÔNG phải "bộ lọc bắt được 90%". 0.90 là P(cờ | rác); đề hỏi P(rác | cờ). Luôn viết rõ biến cố "đã biết" (đứng sau dấu |) trước khi tính, và đừng bao giờ bỏ tỉ lệ nền.</p></div>
<h3>Mạch chương 2 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Đếm</span><span class="lz-d">Không gian mẫu, biến cố, C(n, k).</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Cộng</span><span class="lz-d">Quy tắc cộng và biến cố bù.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Điều kiện</span><span class="lz-d">Quy tắc nhân và xác suất toàn phần.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Độc lập</span><span class="lz-d">Quy tắc tích, nối tiếp – song song.</span></div>
<div class="lz-step"><span class="lz-k">2.7</span><span class="lz-t">Bayes</span><span class="lz-d">Đảo điều kiện nhờ tỉ lệ nền.</span></div>
<div class="lz-step"><span class="lz-k">2.8</span><span class="lz-t">Biến ngẫu nhiên</span><span class="lz-d">Kết cục thành con số, PMF.</span></div>
</div>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 2.9 — Bài tập chương 2</span><span class="lc-sub">Bài dài hơn có lời giải từng bước, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A team of 4 is chosen at random from 9 engineers: 5 backend and 4 frontend. What is the probability that the team has exactly 2 frontend engineers?|||Chọn ngẫu nhiên một nhóm 4 người từ 9 kỹ sư: 5 backend và 4 frontend. Xác suất nhóm có đúng 2 frontend là bao nhiêu?",
            "options": [
              "0.0476|||0.0476",
              "0.3658|||0.3658",
              "0.4762|||0.4762",
              "0.5000|||0.5000"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Equally likely outcomes, order does not matter: C(4, 2) · C(5, 2) / C(9, 4) = 6 · 10 / 126 = 0.4762. Option 0.0476 forgets to choose the 2 backend members; 0.3658 treats the picks as with replacement (binomial); 0.5000 is just 2/4 and ignores the counting.|||VI: Kết cục đồng khả năng, không quan tâm thứ tự: C(4, 2) · C(5, 2) / C(9, 4) = 6 · 10 / 126 = 0.4762. Phương án 0.0476 quên chọn 2 người backend; 0.3658 coi như chọn có hoàn lại (nhị thức); 0.5000 chỉ là 2/4, bỏ qua phép đếm."
          },
          {
            "question": "For events A and B: P(A) = 0.55, P(B) = 0.40 and P(A ∩ B) = 0.20. What is the probability that neither A nor B occurs?|||Cho biến cố A, B: P(A) = 0.55, P(B) = 0.40 và P(A ∩ B) = 0.20. Xác suất không xảy ra cả A lẫn B là bao nhiêu?",
            "options": [
              "0.25|||0.25",
              "0.05|||0.05",
              "0.45|||0.45",
              "0.75|||0.75"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: P(A ∪ B) = 0.55 + 0.40 − 0.20 = 0.75, so P(neither) = 1 − 0.75 = 0.25. The tempting 0.05 comes from forgetting to subtract P(A ∩ B) (1 − 0.95); 0.75 is the union itself, not its complement.|||VI: P(A ∪ B) = 0.55 + 0.40 − 0.20 = 0.75, nên P(không cái nào) = 1 − 0.75 = 0.25. Phương án 0.05 hấp dẫn vì quên trừ P(A ∩ B) (1 − 0.95); 0.75 là xác suất hợp, chưa lấy phần bù."
          },
          {
            "question": "A queue has 10 tickets, 4 of them critical. Two tickets are drawn at random without replacement. What is the probability that both are critical?|||Hàng đợi có 10 phiếu, trong đó 4 phiếu nghiêm trọng. Rút ngẫu nhiên 2 phiếu không hoàn lại. Xác suất cả hai đều nghiêm trọng là bao nhiêu?",
            "options": [
              "0.1600|||0.1600",
              "0.3333|||0.3333",
              "0.4000|||0.4000",
              "0.1333|||0.1333"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Multiplication rule: P(1st critical) · P(2nd critical | 1st critical) = 4/10 · 3/9 = 0.1333. 0.1600 = (4/10)² wrongly assumes replacement; 0.3333 is only the conditional factor 3/9.|||VI: Quy tắc nhân: P(phiếu 1 nghiêm trọng) · P(phiếu 2 nghiêm trọng | phiếu 1 nghiêm trọng) = 4/10 · 3/9 = 0.1333. 0.1600 = (4/10)² là nhầm thành có hoàn lại; 0.3333 chỉ là thừa số điều kiện 3/9."
          },
          {
            "question": "Three servers handle 50%, 30% and 20% of requests, with error rates 1%, 2% and 5% respectively. A request is chosen at random. What is the probability that it ends in an error?|||Ba máy chủ xử lý lần lượt 50%, 30% và 20% số yêu cầu, với tỉ lệ lỗi tương ứng 1%, 2% và 5%. Chọn ngẫu nhiên một yêu cầu. Xác suất yêu cầu đó bị lỗi là bao nhiêu?",
            "options": [
              "0.0267|||0.0267",
              "0.0210|||0.0210",
              "0.0800|||0.0800",
              "0.0200|||0.0200"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Total probability: 0.5 · 0.01 + 0.3 · 0.02 + 0.2 · 0.05 = 0.005 + 0.006 + 0.010 = 0.0210. 0.0267 is the plain average of the three rates (ignores the traffic shares); 0.0800 adds the rates.|||VI: Xác suất toàn phần: 0.5 · 0.01 + 0.3 · 0.02 + 0.2 · 0.05 = 0.005 + 0.006 + 0.010 = 0.0210. 0.0267 là trung bình cộng ba tỉ lệ (bỏ qua tỉ trọng lưu lượng); 0.0800 là cộng các tỉ lệ."
          },
          {
            "question": "Component A (reliability 0.95) is in series with a parallel pair B and C (each reliability 0.90). Components fail independently. What is the probability that the system works?|||Linh kiện A (độ tin cậy 0.95) nối tiếp với một cặp song song B và C (mỗi linh kiện 0.90). Các linh kiện hỏng độc lập. Xác suất cả hệ thống hoạt động là bao nhiêu?",
            "options": [
              "0.9405|||0.9405",
              "0.7695|||0.7695",
              "0.9900|||0.9900",
              "0.8550|||0.8550"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: The parallel pair works with probability 1 − (1 − 0.90)² = 0.99; in series with A: 0.95 · 0.99 = 0.9405. 0.7695 treats all three as series; 0.9900 forgets A; 0.8550 = 0.95 · 0.90 uses only one of B, C.|||VI: Cặp song song hoạt động với xác suất 1 − (1 − 0.90)² = 0.99; nối tiếp với A: 0.95 · 0.99 = 0.9405. 0.7695 coi cả ba nối tiếp; 0.9900 quên A; 0.8550 = 0.95 · 0.90 chỉ dùng một trong B, C."
          },
          {
            "question": "P(A) = 0.5, P(B) = 0.4 and P(A ∪ B) = 0.7. Which statement is correct?|||P(A) = 0.5, P(B) = 0.4 và P(A ∪ B) = 0.7. Phát biểu nào đúng?",
            "options": [
              "Mutually exclusive, since P(A ∪ B) = 0.7 is less than 1|||Xung khắc, vì P(A ∪ B) = 0.7 nhỏ hơn 1",
              "Dependent, since P(A ∩ B) = 0.2 is not 0|||Phụ thuộc, vì P(A ∩ B) = 0.2 khác 0",
              "Both mutually exclusive and independent|||Vừa xung khắc vừa độc lập",
              "Independent, since P(A ∩ B) = 0.2 = P(A) · P(B)|||Độc lập, vì P(A ∩ B) = 0.2 = P(A) · P(B)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: P(A ∩ B) = 0.5 + 0.4 − 0.7 = 0.2 and P(A) · P(B) = 0.5 · 0.4 = 0.2, so A and B are independent. Because P(A ∩ B) ≠ 0 they are NOT mutually exclusive. The 'dependent' option confuses 'not empty intersection' with dependence.|||VI: P(A ∩ B) = 0.5 + 0.4 − 0.7 = 0.2 và P(A) · P(B) = 0.5 · 0.4 = 0.2, nên A, B độc lập. Vì P(A ∩ B) ≠ 0 nên chúng KHÔNG xung khắc. Phương án 'phụ thuộc' nhầm 'giao khác rỗng' với phụ thuộc."
          },
          {
            "question": "A spam filter: 20% of mail is spam. It flags 90% of spam and also flags 5% of non-spam. Given that a message is flagged, what is the probability that it is spam?|||Bộ lọc thư rác: 20% thư là thư rác. Nó gắn cờ 90% thư rác và cũng gắn cờ nhầm 5% thư thường. Biết một thư bị gắn cờ, xác suất đó là thư rác là bao nhiêu?",
            "options": [
              "0.9000|||0.9000",
              "0.8182|||0.8182",
              "0.1800|||0.1800",
              "0.9474|||0.9474"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Bayes: 0.2 · 0.9 / (0.2 · 0.9 + 0.8 · 0.05) = 0.18 / 0.22 = 0.8182. 0.9000 is P(flag | spam), the reverse conditional; 0.1800 is only the numerator P(spam ∩ flag); 0.9474 drops the base rate (0.9 / (0.9 + 0.05)).|||VI: Bayes: 0.2 · 0.9 / (0.2 · 0.9 + 0.8 · 0.05) = 0.18 / 0.22 = 0.8182. 0.9000 là P(cờ | rác), điều kiện ngược; 0.1800 chỉ là tử số P(rác ∩ cờ); 0.9474 bỏ tỉ lệ nền (0.9 / (0.9 + 0.05))."
          },
          {
            "question": "A random variable X takes values 1, 2, 3, 4 with P(X = x) = x/10. What is P(X > 2)?|||Biến ngẫu nhiên X nhận các giá trị 1, 2, 3, 4 với P(X = x) = x/10. P(X > 2) bằng bao nhiêu?",
            "options": [
              "0.3000|||0.3000",
              "0.4000|||0.4000",
              "0.7000|||0.7000",
              "0.9000|||0.9000"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: The PMF sums to 0.1 + 0.2 + 0.3 + 0.4 = 1. X > 2 means X = 3 or 4: 0.3 + 0.4 = 0.7. 0.9000 is P(X ≥ 2) (the strict '>' excludes 2); 0.3000 is P(X = 3) only.|||VI: PMF có tổng 0.1 + 0.2 + 0.3 + 0.4 = 1. X > 2 nghĩa là X = 3 hoặc 4: 0.3 + 0.4 = 0.7. 0.9000 là P(X ≥ 2) (dấu '>' chặt loại giá trị 2); 0.3000 chỉ là P(X = 3)."
          }
        ]
      },
    },
  ],
};
