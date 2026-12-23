/**
 * MAD101 — chương 9 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-12-02T03:03.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  title: "Exam prep — PT + FE|||🎯 Ôn thi — PT + FE",
  description: "Ôn thi đúng dạng đề: cách làm Progress Test 15 câu/30 phút và Final Exam 50 câu/60 phút, bẫy hay gặp, đề luyện có lời giải.",
  truocTitle: "Final Exam (FE)|||Thi cuối kỳ (FE)",
  lessons: [
    {
      title: "9.1 — How to take MAD101 progress tests: 15 questions in 30 minutes|||9.1 — Cách làm bài Progress Test MAD101: 15 câu trong 30 phút",
      slug: "mad101-d9-1-cach-lam-pt",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bản đồ PT1/PT2/PT3 theo FLM và đề thật, chiến lược 30 phút chia 3 lượt, 7 quy trình cốt lõi (+ 2 mẫu mở rộng PT2/PT3) từ từ khoá tiếng Anh, 10 bẫy hay mất điểm và 7 ví dụ tính tay kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 9 · Lesson 9.1 · Exam Prep — Progress Tests (PT1, PT2, PT3 · Sessions 18, 38, 60)</span>
<h2>How to take MAD101 progress tests: 15 questions in 30 minutes</h2>
<p class="lead">Across the 60-session MAD101 semester at FPT University, three <strong>Progress Tests</strong> carry <strong>30% of your final grade</strong> — 15 multiple-choice questions in 30 minutes each, taken right after the final session of each block (<strong>Sessions 18, 38, and 60</strong>). That gives you an average of exactly <strong>2 minutes per question</strong>. Students rarely lose points on Progress Tests because they never saw the math; they lose points because they run out of time on a 6-step hand trace, misread an English keyword like <em>"only if"</em> or <em>"not divisible by"</em>, or fall into a textbook trap such as negative modulo or <code>W<sub>n</sub></code> having <code>n + 1</code> vertices. This lesson maps the exact scope of <strong>PT1, PT2, and PT3</strong> against the official FLM syllabus and real exam patterns, gives you a 3-pass 30-minute time strategy, arms you with <strong>7 core rapid playbooks (plus 2 quick-reference PT2/PT3 extensions)</strong> and <strong>10 classic point-losing traps</strong>, and walks through <strong>7 worked examples</strong> — one for each core rapid technique — verified line by line in Python.</p>

<div class="callout ok"><strong>How Chapter 9 is organized:</strong> This lesson (<strong>9.1</strong>) focuses strictly on the three <strong>Progress Tests</strong> (15 questions / 30 minutes each, taken throughout the semester). For the comprehensive <strong>Final Exam</strong> (50 questions / 60 minutes, ~70 seconds/question, covering all chapters at once), continue to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2</a> after mastering this playbook.</div>

<h3>1. What PT1, PT2, and PT3 Actually Cover (FLM Syllabus vs. Real Exam Banks)</h3>
<p>According to the official FPT University MAD101 FLM syllabus (Decision 932/QĐ-ĐHFPT, 60 sessions), the course evaluation has four graded components: <strong>3 Progress Tests (30%)</strong>, <strong>2 Assignments (20%)</strong>, <strong>1 Programming Assignment (10%)</strong>, and the <strong>Final Exam (40%)</strong>. Passing requires every component strictly <code>&gt; 0</code>, Final Exam <code>≥ 4.0</code>, overall weighted average <code>≥ 5.0</code>, and class attendance <code>≥ 80%</code> (see <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a> for the full course roadmap). Scoring 8–9 on the three Progress Tests creates a massive safety cushion before the Final Exam.</p>

<p>The single most important structural quirk of MAD101 is that <strong>Progress Test 1 includes Basic Counting (FLM 5.1 / Rosen 6.1)</strong> — which lives in Chapter 6 of this website! Do not wait until Chapter 6 on the syllabus menu to study counting; study <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a> (and optionally <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Lesson 6.3</a>) <strong>before Session 18</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Test &amp; Timing</th>
      <th>Official FLM Scope &amp; CLOs</th>
      <th>Rosen Sections &amp; Web Lessons</th>
      <th>Dominant Question Types Observed in Real PT / Exam Banks</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PT1</strong><br>Session 18<br>(15 Q / 30 min · 10%)</td>
      <td><strong>LO1, LO2, LO6</strong><br>FLM 1.1–1.5 (Logic)<br>FLM 2.1–2.4 (Sets, Functions, Sequences)<br>FLM 5.1 (Basic Counting)</td>
      <td>Rosen 1.1–1.6, 2.1–2.4, 6.1<br>Web: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">2.6</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a></td>
      <td>Translating English ↔ logic &amp; quantifiers · logical equivalence &amp; negation of <code>p → q</code> / inequalities · valid argument vs. fallacy · set cardinality with duplicates, power set <code>P(A)</code>, bit strings · function properties (one-to-one, onto, inverse, <code>g ∘ f</code>, floor/ceiling) · double summations <code>ΣΣ</code> · product/sum/inclusion–exclusion counting &amp; counting injections.</td>
    </tr>
    <tr>
      <td><strong>PT2</strong><br>Session 38<br>(15 Q / 30 min · 10%)</td>
      <td><strong>LO3, LO4, LO5, LO6</strong><br>FLM 3.1–3.3 (Algorithms &amp; Complexity)<br>FLM 3.4–3.6 (Number Theory)<br>FLM 4.1–4.4 (Induction &amp; Recursion)<br>FLM 7.1, 7.3 (Recurrences)</td>
      <td>Rosen 3.1–3.3, 4.1–4.3, 4.5–4.6, 5.1–5.4, 8.1, 8.3<br>Web: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-6-ung-dung-dong-du">4.6</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">6.4</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a></td>
      <td>Tracing Rosen pseudocode (Greedy Change-Making, Binary Search after split 2/3, Insertion Sort after pass <code>i</code>, finding last index of min) · tight Big-O / Big-Θ estimates &amp; smallest integer <code>n</code> for <code>O(x<sup>n</sup>)</code> · base-<code>b</code> conversion &amp; addition · negative <code>mod</code>, Euclidean division count, fast modular exponentiation, LCG pseudorandom sequences, Caesar/Affine ciphers · induction truth values, recursive functions/sets, divide-and-conquer recurrences.</td>
    </tr>
    <tr>
      <td><strong>PT3</strong><br>Session 60<br>(15 Q / 30 min · 10%)</td>
      <td><strong>LO7, LO8</strong><br>FLM 9.1–9.6 (Graphs)<br>FLM 10.1–10.5 (Trees)</td>
      <td>Rosen 10.1–10.6, 11.1–11.5<br>Web: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">7.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.7</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-2-cay-m-phan">8.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a></td>
      <td>Handshaking theorem <code>Σ deg(v) = 2|E|</code> &amp; valid simple degree sequences · complementary graph <code>G&#39;</code> · special graphs <code>K<sub>n</sub>, C<sub>n</sub>, W<sub>n</sub>, Q<sub>n</sub>, K<sub>m,n</sub></code> (bipartite test, 1s/0s in adjacency matrix) · graph isomorphism invariants · Euler vs. Hamilton · tabular Dijkstra (shortest length &amp; <code>k</code>-th chosen vertex) · full <code>m</code>-ary tree counting · prefix codes &amp; Huffman ABL · tree traversal &amp; prefix/postfix stack evaluation · DFS/BFS spanning trees &amp; Prim/Kruskal MST.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Cross-checking against real practice banks:</strong> In the official syllabus, PT1 covers Logic + Sets/Functions/Sequences + Basic Counting, PT2 covers Algorithms/Complexity + Number Theory + Induction/Recursion + Recurrences, and PT3 covers Graphs + Trees. However, when you inspect archived PT practice sets in the Exam Room (<code>/exam?course=MAD101&amp;kind=PT</code>), individual lecturers sometimes cluster questions heavily around one sub-block (for instance, a PT2 bank packed with pseudocode tracing and Big-O, or a PT3 bank packed with degrees, complements, bipartite graphs, and isomorphism) or mix in 1–2 boundary questions (such as a base conversion or a simple loop complexity check inside a PT1 set). Always confirm your lecturer's exact cut-off session two days before the test — and note that some PT questions are <strong>multi-select</strong> (<em>"Choose all the right answers"</em>).</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">PT1 · Session 18</span><span class="lz-v"><strong>Language &amp; Counting Block:</strong> Logic (1.3–1.7) + Sets, Functions &amp; Summations (2.3–2.6) + Basic Counting (6.2). Watch for English quantifier phrasing, duplicates in sets, and inclusion–exclusion.</span></div>
  <div class="lz-layer"><span class="lz-k">PT2 · Session 38</span><span class="lz-v"><strong>Computation &amp; Growth Block:</strong> Algorithms &amp; Big-O (3.2–3.4) + Number Theory (4.2–4.6) + Induction, Recursion &amp; Recurrences (5.2–5.5, 6.4–6.5). Watch for 1-based Rosen pseudocode and negative <code>mod</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">PT3 · Session 60</span><span class="lz-v"><strong>Structure &amp; Optimization Block:</strong> Graphs (7.2–7.7) + Trees (8.2–8.6). Watch for <code>W<sub>n</sub></code> vertex count, <code>2|E|</code> in adjacency matrices, Dijkstra tie-breaking, Huffman ABL, and stack operand order.</span></div>
</div>

<h3>2. The 30-Minute 3-Pass Strategy: Mastering 2 Minutes per Question</h3>
<p><strong>Intuition — why linear order (Q1 → Q15) fails:</strong> A MAD101 Progress Test does <em>not</em> sort questions from easy to hard. Question 4 might be a 9-vertex graph isomorphism check or a 6-step Dijkstra table that eats 5 minutes, while Question 13 is a 20-second question asking for the number of leaves in a full 4-ary tree. Every question carries the exact same weight (<code>1 / 15</code> of the test). Spending 6 minutes stubbornly fighting Question 4 causes panic on Questions 11–15, where careless arithmetic mistakes cost you 3–4 easy points.</p>

<p><strong>Everyday analogy (OJT / FPT Software incident triage):</strong> When an on-call backend engineer sees 15 alerts fire during a deployment, they never spend 20 minutes deep-debugging Alert #1 while 10 trivial config checks sit untouched. They triage in passes: resolve the instant wins first, run structured diagnostics on the medium tickets, and reserve the final window for the knottiest bug — while never leaving an alert unacknowledged.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pass 1 (Min 0 → 10)</span><span class="lz-t">Harvest Instant Wins (30–60s each)</span><span class="lz-d">Scan all 15 questions. Immediately solve formula/recognition items (negations, <code>|P(A)|</code>, Big-O polynomials, handshaking, prefix-code checks, <code>n = mi + 1</code>). If a question needs a multi-row table or looks unfamiliar after 15 seconds, <strong>flag it and move on</strong>. Target: lock in 7–9 points cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 2 (Min 10 → 24)</span><span class="lz-t">Structured Scratch-Paper Tables (2–3m each)</span><span class="lz-d">Return to the flagged computation questions: modular exponentiation, Binary Search / Insertion Sort trace, inclusion–exclusion, Dijkstra table, Huffman merge, stack evaluation, or Prim/Kruskal. Use a <strong>fixed scratch-paper table template</strong> (Section 3) so you never lose track of a row.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 3 (Min 24 → 30)</span><span class="lz-t">Hardest 1–2 Items + Rapid Sanity Audit</span><span class="lz-d">Attack the last 1–2 slow items (e.g., isomorphism invariants or multi-select code analysis). In the final 2 minutes, check: (1) leave zero blank answers (machine-graded multiple choice; ask your instructor whether wrong guesses incur a penalty), (2) multi-select prompts have ALL true boxes checked, (3) watch out for <em>"None of the other choices is correct"</em> — verify arithmetic once before selecting it.</span></div>
</div>

<p><strong>"What if…?"</strong> What if you hit minute 25 and still have 2 flagged questions untouched? Never spend all 5 remaining minutes on just one of them! Split 2 minutes each using <strong>elimination</strong>: plug a tiny test case (e.g., <code>n = 2</code>, <code>p = T, q = F</code>, or degree-sum parity) to kill 2 or 3 wrong choices, pick the strongest survivor, and keep the final 60 seconds to verify you did not misclick a radio button.</p>

<h3>3. The 7 Core Playbooks (+ 2 PT2/PT3 Extensions): "Keyword → Rapid Solution" Reference</h3>
<p>Because MAD101 exams are written in English, every question carries specific <strong>trigger keywords</strong> that immediately tell you which formula or scratch-paper template to deploy. Patterns <strong>1–7</strong> below are the 7 core playbooks drilled with full hand-worked and Python-verified examples in the next section; Patterns <strong>8–9</strong> add compact quick-reference playbooks for the remaining high-frequency PT2/PT3 topics (Big-O, recurrences, pseudocode tracing, Euler/Hamilton, Prim/Kruskal, and isomorphism).</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>PT</th>
      <th>English Trigger Keywords in the Exam</th>
      <th>Rapid Solution Method (30s–2m)</th>
      <th>Deep-Dive Lesson</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1</strong></td>
      <td>PT1</td>
      <td><em>"equivalent to"</em>, <em>"tautology"</em>, <em>"contradiction"</em>, <em>"truth table"</em></td>
      <td><strong>Short Truth Table:</strong> Try to falsify <code>A → B</code> by forcing <code>A = T, B = F</code>. To compare options <code>(i), (ii)</code>, test just 1–2 distinguishing truth assignments instead of all 8 rows.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">1.4</a></td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td>PT1</td>
      <td><em>"contrapositive"</em>, <em>"negation of"</em>, <em>"only if"</em>, <em>"unless"</em>, <em>"valid argument"</em>, <em>"is it reasonable to conclude"</em></td>
      <td><strong>Contrapositive &amp; Inference Check:</strong> Rewrite <code>p → q</code> as <code>¬q → ¬p</code> (equivalent); negate <code>p → q</code> as <code>p ∧ ¬q</code>. Separate Modus Ponens/Tollens (valid) from Affirming Consequent / Denying Antecedent (fallacies).</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7</a></td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td>PT1</td>
      <td><em>"how many"</em>, <em>"divisible by a or b"</em>, <em>"at least one"</em>, <em>"not divisible by both"</em>, <em>"one-to-one functions"</em></td>
      <td><strong>Inclusion–Exclusion &amp; Injection Count:</strong> Use <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> with <code>lcm(a, b)</code> (NOT <code>a·b</code>!). For 1-to-1 functions from <code>m</code> to <code>n</code>: <code>P(n, m)</code> if <code>m ≤ n</code>, else <code>0</code>. Deduplicate sets first!</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">6.3</a></td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td>PT2</td>
      <td><em>"find a<sup>e</sup> mod m"</em>, <em>"−a mod m"</em>, <em>"binary/ternary/hex expansion"</em>, <em>"Euclidean divisions"</em></td>
      <td><strong>Fast Modular Exponentiation:</strong> Convert <code>e</code> to binary and square modulo <code>m</code> at every step (Rosen 4.2 Alg. 5), or spot a small cycle <code>a<sup>k</sup> ≡ ±1 (mod m)</code>. For negative <code>a</code>, add multiples of <code>m</code> until <code>0 ≤ r &lt; m</code>.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-3-co-so-luy-thua-mod">4.3</a></td>
    </tr>
    <tr>
      <td><strong>5</strong></td>
      <td>PT3</td>
      <td><em>"shortest path from A to Z"</em>, <em>"k-th vertex chosen by Dijkstra"</em>, <em>"length of shortest path"</em></td>
      <td><strong>Tabular Dijkstra:</strong> Keep a compact grid with columns = vertices. Each row: circle the smallest unsettled label (break ties alphabetically), then relax only unsettled neighbors.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.7</a></td>
    </tr>
    <tr>
      <td><strong>6</strong></td>
      <td>PT3</td>
      <td><em>"Huffman coding"</em>, <em>"average number of bits"</em>, <em>"prefix code"</em>, <em>"decode bit string"</em></td>
      <td><strong>Huffman Internal-Node Shortcut:</strong> Repeatedly merge the two smallest weights and record every merged sum. The Average Bit Length (ABL) equals the <strong>sum of all internal merged weights</strong>!</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-3-ung-dung-cay">8.3</a></td>
    </tr>
    <tr>
      <td><strong>7</strong></td>
      <td>PT3</td>
      <td><em>"preorder / inorder / postorder"</em>, <em>"prefix / postfix notation"</em>, <em>"compute the value of"</em></td>
      <td><strong>Outline Trick &amp; Stack Table:</strong> Trace around the tree (left = pre, bottom = in, right = post). Evaluate postfix left-to-right (pop <code>b</code> then <code>a</code> → <code>a op b</code>) and prefix right-to-left (pop <code>a</code> then <code>b</code> → <code>a op b</code>).</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-4-duyet-cay-ky-phap">8.4</a></td>
    </tr>
    <tr>
      <td><strong>8</strong></td>
      <td>PT2 (ext.)</td>
      <td><em>"smallest integer n for O(x<sup>n</sup>)"</em>, <em>"Big-O / Big-Θ"</em>, <em>"f(n) = a·f(n/b) + c·n<sup>d</sup>"</em>, <em>"Binary Search / Insertion Sort / Greedy after step k"</em></td>
      <td><strong>Big-O, Master Theorem &amp; 1-Based Trace:</strong> Keep only the dominant term (<code>(log x)<sup>k</sup></code> grows slower than <code>x<sup>ε</sup></code> for any <code>ε &gt; 0</code>, so <code>(log x)<sup>k</sup></code> is <code>O(x<sup>1</sup>)</code>, NOT <code>O(x<sup>0</sup>)</code>!). For divide-and-conquer, compare <code>a</code> vs. <code>b<sup>d</sup></code> (<code>&lt; ⇒ O(n<sup>d</sup>)</code>, <code>= ⇒ O(n<sup>d</sup> log n)</code>, <code>&gt; ⇒ O(n<sup>log<sub>b</sub> a</sup>)</code>). For Rosen traces, always use 1-based indexing, keep <code>j := m</code> in Binary Search, and check the exact coin list in Greedy.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">3.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a></td>
    </tr>
    <tr>
      <td><strong>9</strong></td>
      <td>PT3 (ext.)</td>
      <td><em>"Euler circuit / path"</em>, <em>"Hamilton circuit"</em>, <em>"Prim / Kruskal"</em>, <em>"k-th edge added"</em>, <em>"isomorphic graphs"</em></td>
      <td><strong>Euler–Hamilton, MST &amp; Invariants:</strong> In a connected undirected graph, Euler circuit ⇔ <strong>0</strong> odd-degree vertices; Euler path (non-circuit) ⇔ <strong>2</strong> odd-degree vertices. For MST: <strong>Kruskal</strong> sorts all edges ascending and skips cycles; <strong>Prim</strong> grows one tree from the start vertex picking the cheapest crossing edge (ties alphabetically); stop at <code>n − 1</code> edges. For isomorphism, compare invariants first: <code>|V|</code>, <code>|E|</code>, sorted degrees, and <code>C<sub>3</sub>/C<sub>4</sub></code> counts.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-4-bieu-dien-dang-cau">7.4</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-6-euler-hamilton">7.6</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a></td>
    </tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>Mini-examples for Extensions 8 &amp; 9 (30-second paper drills):</strong></p>
  <ul>
    <li><strong>Pattern 8 (Big-O &amp; Master Theorem):</strong> (a) Find the smallest integer <code>n</code> such that <code>f(x) = (x<sup>2</sup> + 5x)·log<sub>2</sub> x + (log<sub>2</sub> x)<sup>4</sup></code> is <code>O(x<sup>n</sup>)</code>. Dominant term is <code>x<sup>2</sup>·log<sub>2</sub> x</code>; since <code>log<sub>2</sub> x → ∞</code> it is NOT <code>O(x<sup>2</sup>)</code>, while <code>log<sub>2</sub> x = O(x)</code> gives <code>O(x<sup>3</sup>)</code> ⇒ <strong><code>n = 3</code></strong>. (b) Solve <code>f(n) = 4·f(n/2) + 3n</code>: here <code>a = 4, b = 2, d = 1</code>, so <code>a = 4 &gt; b<sup>d</sup> = 2</code> ⇒ <strong><code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code></strong>.</li>
    <li><strong>Pattern 9 (Euler vs. Kruskal MST):</strong> (a) A connected simple graph has degree sequence <code>(4, 4, 3, 3, 2)</code>. Counting odd degrees yields exactly <strong>2</strong> odd vertices (the two degree-3 vertices) ⇒ <strong>no Euler circuit</strong>, but <strong>yes Euler path</strong>. (b) On <code>{A, B, C, D}</code> with sorted edges <code>AB(1), BC(2), AC(3), CD(4), AD(5)</code>, Kruskal picks <code>AB(1)</code>, <code>BC(2)</code>, <strong>skips <code>AC(3)</code></strong> (cycle <code>A–B–C–A</code>), and picks <code>CD(4)</code> to hit <code>n − 1 = 3</code> edges ⇒ 3rd edge added is <strong><code>CD</code></strong>, total MST weight = <code>1 + 2 + 4 =</code> <strong><code>7</code></strong>.</li>
  </ul>
  <p><em>Scope note:</em> Worked Examples 1–7 below drill the 7 core playbooks required by the lesson outline; for full practice on the remaining PT2/PT3 topics (induction, recursion, divide-and-conquer, isomorphism, Euler/Hamilton, Prim/Kruskal), review Lessons <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">6.4</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-6-euler-hamilton">7.6</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a>.</p>
</div>

<p>Below are the compact formula blocks you should be able to recall cold before walking into each Progress Test — along with every symbol explained in plain English and its exact applicability condition:</p>

<div class="formula"><span class="lbl">PT1 Core Formulas — Logic, Equivalences &amp; Counting (Rosen 1.1, 1.3, 2.1, 6.1, 6.3)</span><strong>Conditional &amp; Contrapositive:</strong> <code>p → q ≡ ¬p ∨ q ≡ ¬q → ¬p</code> &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Negation:</strong> <code>¬(p → q) ≡ p ∧ ¬q</code><br>
<strong>Power set size:</strong> <code>|P(A)| = 2<sup>|A|</sup></code> &nbsp;&nbsp;(after removing duplicate elements from <code>A</code>!)<br>
<strong>Inclusion–Exclusion (2 sets):</strong> <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> &nbsp;&nbsp;(for multiples of <code>a</code> or <code>b</code> in <code>1..N</code>: <code>⌊N/a⌋ + ⌊N/b⌋ − ⌊N/lcm(a, b)⌋</code>)<br>
<strong>One-to-one functions (<code>m = |domain|</code>, <code>n = |codomain|</code>):</strong> <code>P(n, m) = n! / (n − m)!</code> if <code>m ≤ n</code>, and <strong><code>0</code></strong> if <code>m &gt; n</code>.<br>
<strong>Applicability:</strong> Inclusion–Exclusion applies to any finite sets; <code>P(n, m)</code> requires finite domain and codomain with NO repeated elements left uncollapsed.</div>

<div class="formula"><span class="lbl">PT2 Core Formulas — Division Algorithm, Fast Mod-Exp, Big-O &amp; Master Theorem (Rosen 3.2, 4.1, 4.2, 8.3)</span><strong>Division Algorithm (Rosen 4.1):</strong> For any integer <code>a</code> and positive divisor <code>d &gt; 0</code>, there exist unique integers <code>q, r</code> with<br>
<code>a = d · q + r</code> &nbsp;&nbsp;and&nbsp;&nbsp; <strong><code>0 ≤ r &lt; d</code></strong> &nbsp;&nbsp;⇒&nbsp;&nbsp; <code>a div d = q = ⌊a / d⌋</code>, &nbsp;<code>a mod d = r</code>.<br>
<strong>Fast Modular Exponentiation (Rosen 4.2):</strong> Write <code>e = (b<sub>k−1</sub> … b<sub>1</sub> b<sub>0</sub>)<sub>2</sub></code>; start <code>x := 1, power := a mod m</code>; for <code>i = 0 .. k − 1</code>: if <code>b<sub>i</sub> = 1</code> then <code>x := (x · power) mod m</code>; then <code>power := (power · power) mod m</code>.<br>
<strong>Growth Hierarchy (Rosen 3.2):</strong> <code>1 &lt; log n &lt; √n &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; n<sup>3</sup> &lt; 2<sup>n</sup> &lt; n!</code><br>
<strong>Master Theorem (Rosen 8.3):</strong> For <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> (<code>a ≥ 1, b &gt; 1, c &gt; 0, d ≥ 0</code>): <code>O(n<sup>d</sup>)</code> if <code>a &lt; b<sup>d</sup></code>; <code>O(n<sup>d</sup> log n)</code> if <code>a = b<sup>d</sup></code>; <code>O(n<sup>log<sub>b</sub> a</sup>)</code> if <code>a &gt; b<sup>d</sup></code>.<br>
<strong>Applicability:</strong> Division Algorithm requires <code>d &gt; 0</code>; remainder <code>r</code> is NEVER negative in Rosen. Fast Mod-Exp works for any integers <code>a, e ≥ 0, m ≥ 2</code>.</div>

<div class="formula"><span class="lbl">PT3 Core Formulas — Handshaking, Euler/MST, Full m-ary Trees &amp; Huffman ABL (Rosen 10.2, 10.5, 11.1, 11.2, 11.5)</span><strong>Handshaking Theorem (Rosen 10.2):</strong> <code>Σ<sub>v ∈ V</sub> deg(v) = 2|E|</code> &nbsp;(undirected graphs ⇒ number of odd-degree vertices is always even).<br>
<strong>Complementary simple graph <code>G&#39;</code>:</strong> <code>|E(G&#39;)| = n(n − 1) / 2 − |E(G)|</code> &nbsp;&nbsp;|&nbsp;&nbsp; <strong>1s in undirected adjacency matrix:</strong> <code>2|E|</code> (for simple graphs).<br>
<strong>Euler &amp; MST (Rosen 10.5, 11.5):</strong> Connected undirected graph has Euler circuit ⇔ <code>0</code> odd-degree vertices; Euler path (non-circuit) ⇔ <code>2</code> odd-degree vertices; any MST on <code>n</code> vertices has <code>n − 1</code> edges.<br>
<strong>Full <code>m</code>-ary tree (Rosen 11.1):</strong> <code>n = m · i + 1</code>, &nbsp;<code>l = (m − 1) · i + 1</code>, &nbsp;<code>n = i + l</code>, &nbsp;<code>|E| = n − 1</code>.<br>
<strong>Huffman Average Bit Length (Rosen 11.2):</strong> <code>ABL = Σ<sub>k</sub> p<sub>k</sub> · l<sub>k</sub> = Σ (all internal merged node weights)</code>.<br>
<strong>Applicability:</strong> <code>n = m·i + 1</code> applies ONLY to a <strong>full</strong> <code>m</code>-ary tree (every internal vertex has <em>exact</em> <code>m</code> children). Dijkstra requires <strong>non-negative</strong> edge weights <code>w(e) ≥ 0</code>.</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>Σ</code> (Sigma)</span><span class="v">Read "sigma" — add up every term in the indicated range, e.g., <code>Σ<sub>v ∈ V</sub> deg(v)</code> sums the degree of every vertex.</span></div>
  <div class="kv"><span class="k"><code>⌊x⌋</code> &amp; <code>⌈x⌉</code></span><span class="v">Floor (round down to the nearest integer <code>≤ x</code>) and ceiling (round up to the nearest integer <code>≥ x</code>). Warning for negatives: <code>⌊−3.2⌋ = −4</code>, NOT <code>−3</code>!</span></div>
  <div class="kv"><span class="k"><code>lcm(a, b)</code></span><span class="v">Least Common Multiple of <code>a</code> and <code>b</code> — computed via <code>(a · b) / gcd(a, b)</code>. Essential in inclusion–exclusion when <code>gcd(a, b) &gt; 1</code>.</span></div>
  <div class="kv"><span class="k"><code>P(n, m)</code></span><span class="v">Number of <code>m</code>-permutations of <code>n</code> distinct items: <code>n(n − 1)…(n − m + 1)</code> — equals the number of one-to-one functions from an <code>m</code>-element set to an <code>n</code>-element set.</span></div>
  <div class="kv"><span class="k"><code>n, i, l, m</code></span><span class="v">In a full <code>m</code>-ary tree: <code>n</code> = total vertices, <code>i</code> = internal vertices, <code>l</code> = leaves, <code>m</code> = children per internal vertex.</span></div>
  <div class="kv"><span class="k"><code>ABL</code></span><span class="v">Average Bit Length of a Huffman code: weighted average <code>Σ p<sub>k</sub> · l<sub>k</sub></code>, measured in bits per character.</span></div>
</div>

<div class="note-ct"><strong>cuongthai.com context (hypothetical numbers):</strong> Imagine the backend of <code>cuongthai.com</code> runs an exam-prep analytics script over <code>300</code> practice questions (hypothetical numbers): <code>75</code> tagged "Logic", <code>50</code> tagged "Sets", and <code>25</code> carrying both tags. Computing unique coverage uses the exact PT1 inclusion–exclusion rule (<code>75 + 50 − 25 = 100</code>), while storing compressed exam logs with gzip (DEFLATE, RFC 1951) relies on the exact PT3 Huffman prefix-code math!</div>

<p><strong>Why does the Huffman internal-node shortcut work (Intuition)?</strong> Every time you merge two subtrees into a parent node of weight <code>w<sub>parent</sub></code>, every leaf inside those two subtrees drops <strong>1 level deeper</strong> — meaning each of those leaves gains <code>+1</code> bit to its code length! Therefore, the sum of <code>p<sub>k</sub></code> over all leaves inside that parent equals <code>w<sub>parent</sub></code>, and summing <code>w<sub>parent</sub></code> across all internal merges counts each leaf <code>k</code> once for every ancestor above it — exactly <code>l<sub>k</sub></code> times! That is why <code>Σ w<sub>internal</sub> = Σ p<sub>k</sub> · l<sub>k</sub></code> ALWAYS holds, saving you from drawing bit labels on 30-minute tests when only the average bit length is asked.</p>

<p><strong>"What if…?"</strong> What if a Huffman problem gives raw character frequencies like <code>40, 20, 16, 15, 9</code> (summing to <code>100</code> instead of <code>1.0</code>)? The exact same shortcut works: sum all internal merged weights (<code>24 + 36 + 60 + 100 = 220</code> total bits for the 100-character message) and divide by the total count <code>100</code> to get <code>2.2000</code> bits/char!</p>

<h3>4. The 10 Classic Point-Losing Traps on MAD101 Progress Tests</h3>
<p>Reviewing real MAD101 PT and FE banks reveals that distractors (wrong options) are almost never random numbers — they are the <em>exact output of a specific student mistake</em>. Memorize these 10 traps so you recognize them the instant they appear on screen:</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>PT</th>
      <th>Trap</th>
      <th>Wrong Habit</th>
      <th>Correct Rule + Mini-Example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1</strong></td>
      <td>PT1</td>
      <td><strong>Converse/Inverse vs. Contrapositive</strong></td>
      <td>Assuming <code>p → q ≡ q → p</code> or <code>¬p → ¬q</code></td>
      <td>Only <strong>Contrapositive</strong> <code>¬q → ¬p</code> equals <code>p → q</code>. "If it rains then wet" does NOT mean "if wet then it rained" (sprinklers!).</td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td>PT1</td>
      <td><strong>Negating <code>p → q</code> &amp; compound inequalities</strong></td>
      <td>Writing <code>¬(p → q)</code> as <code>¬p → ¬q</code>, or negating <code>−3 &lt; x ≤ 6</code> as <code>x ≤ −3 or x ≥ 6</code></td>
      <td><code>¬(p → q) ≡ p ∧ ¬q</code> (an <code>AND</code>, not an arrow!). Negation of <code>−3 &lt; x ≤ 6</code> flips strictness too: <strong><code>x ≤ −3 or x &gt; 6</code></strong>.</td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td>PT1</td>
      <td><strong>Uncollapsed duplicates in sets &amp; missing <code>∅</code></strong></td>
      <td>Counting <code>|{1, 2, 2, 3, 3, 4}| = 6</code> or forgetting <code>∅ ∈ P(A)</code></td>
      <td>Sets ignore duplicates: <code>|A| = 4 ⇒ |P(A)| = 2<sup>4</sup> = 16</code>. And <code>∅</code> is ALWAYS an element of <code>P(A)</code>.</td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td>PT1</td>
      <td><strong>Quantifier connective swap &amp; reversed <code>g ∘ f</code></strong></td>
      <td>Writing <code>∀x (P(x) ∧ Q(x))</code> for "every P is Q", or computing <code>(g ∘ f)(x)</code> as <code>f(g(x))</code></td>
      <td>Use <strong><code>→</code> with <code>∀</code></strong> and <strong><code>∧</code> with <code>∃</code></strong>. Always evaluate right-to-left: <strong><code>(g ∘ f)(x) = g(f(x))</code></strong>!</td>
    </tr>
    <tr>
      <td><strong>5</strong></td>
      <td>PT1</td>
      <td><strong>Using <code>a · b</code> instead of <code>lcm(a, b)</code> &amp; nonzero injections when <code>m &gt; n</code></strong></td>
      <td>Subtracting <code>⌊300 / 24⌋</code> for "divisible by 4 or 6", or computing <code>5!</code> for 1-to-1 from 5 items to 4</td>
      <td>Always use <strong><code>lcm(4, 6) = 12</code></strong>. If <code>|domain| &gt; |codomain|</code>, there are <strong><code>0</code></strong> one-to-one functions (Pigeonhole Principle).</td>
    </tr>
    <tr>
      <td><strong>6</strong></td>
      <td>PT2</td>
      <td><strong>Negative modulo (C/Java vs. Rosen)</strong></td>
      <td>Writing <code>−152 mod 29 = −7</code> (C/Java <code>%</code>)</td>
      <td>Rosen requires <strong><code>0 ≤ r &lt; d</code></strong>: <code>−152 = 29 · (−6) + 22 ⇒ −152 mod 29 = 22</code> (matches Python <code>%</code>).</td>
    </tr>
    <tr>
      <td><strong>7</strong></td>
      <td>PT2</td>
      <td><strong>Missing coin in Greedy &amp; 1-based Rosen Binary Search</strong></td>
      <td>Using a 5¢ nickel when the prompt ONLY lists 25¢, 10¢, 1¢; or doing <code>j := m − 1</code> in Rosen's Binary Search</td>
      <td>Read the coin list twice! In Rosen 3.1 Binary Search: <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code> — it <strong>keeps <code>a<sub>m</sub></code></strong> in the left half!</td>
    </tr>
    <tr>
      <td><strong>8</strong></td>
      <td>PT2</td>
      <td><strong>Big-O with logarithms &amp; negative exponents</strong></td>
      <td>Thinking <code>(log x)<sup>2</sup></code> is <code>O(1) = O(x<sup>0</sup>)</code>, or missing that <code>log(x<sup>3</sup>) = 3 log x = Θ(log x)</code></td>
      <td><code>(log x)<sup>2</sup> → ∞</code>, so it is NOT <code>O(x<sup>0</sup>)</code>; the smallest integer <code>n</code> making it <code>O(x<sup>n</sup>)</code> is <strong><code>n = 1</code></strong>. Meanwhile <code>(x<sup>5</sup> log x)/(x<sup>7</sup> + 1)</code> behaves like <code>x<sup>−2</sup> log x = O(x<sup>−1</sup>)</code> ⇒ <code>n = −1</code>.</td>
    </tr>
    <tr>
      <td><strong>9</strong></td>
      <td>PT3</td>
      <td><strong><code>W<sub>n</sub></code> vertex count &amp; adjacency matrix 1s</strong></td>
      <td>Saying <code>W<sub>6</sub></code> has 6 vertices or its adjacency matrix has <code>|E|</code> ones</td>
      <td>Wheel <code>W<sub>n</sub></code> has <strong><code>n + 1</code></strong> vertices and <code>2n</code> edges. A simple undirected adjacency matrix has <strong><code>2|E|</code></strong> ones (symmetric!).</td>
    </tr>
    <tr>
      <td><strong>10</strong></td>
      <td>PT3</td>
      <td><strong>Stack operand reversal &amp; full <code>m</code>-ary tree mix-up</strong></td>
      <td>Computing postfix <code>9 3 −</code> as <code>3 − 9 = −6</code>, or plugging leaves into <code>n = mi + 1</code></td>
      <td>Postfix pops <code>b</code> then <code>a</code> → <strong><code>a − b</code></strong>. Prefix (scanned right-to-left) pops <code>a</code> then <code>b</code> → <strong><code>a − b</code></strong>. For leaves: <strong><code>l = (m − 1)i + 1</code></strong>!</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Missing Nickel" &amp; "Rosen Binary Search <code>j := m</code>" double killer on PT2!</strong> Look closely at real MAD101 PT2 prompts: one question gives you quarters (25¢), dimes (10¢), nickels (5¢), and pennies (1¢), while another question on the <em>exact same test</em> quietly drops the nickel and gives ONLY 25¢, 10¢, and 1¢! For 34¢ without a nickel, greedy takes <code>1 × 25 + 0 × 10 + 9 × 1 = 10</code> coins (not 6!). Right next to it, Rosen's Binary Search uses <code>else j := m</code> (NOT <code>j := m − 1</code> like typical LeetCode code), so when <code>x ≤ a<sub>m</sub></code>, index <code>m</code> STAYS inside the new sublist! Always read the pseudocode printed in the question box instead of running LeetCode code from memory.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Selecting <code>"None of the other choices is correct"</code> too quickly (or avoiding it out of fear)!</strong> MAD101 exams genuinely include questions where <em>"None of the other choices is correct"</em> IS the right answer (for example, when none of the three given graphs has a Hamilton circuit, or when an adjacency list omits one single neighbor of a degree-4 vertex). Treat that option neutrally: verify your calculation by a second quick method (sanity check or brute-force boundary check) — if your result still matches none of A–D, pick it with confidence.</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Here are <strong>7 complete worked examples</strong> — one for each of the 7 core playbooks (Patterns 1–7) in Section 3, ordered from PT1 to PT3 and matched to real Progress Test difficulty (for deeper drills on Patterns 8–9 — Big-O, induction, recurrences, Euler/Hamilton, and Prim/Kruskal — see Lessons 3.2–3.4, 5.2–5.5, 6.4–6.5, 7.6, and 8.6). Read the English trigger keywords first, work through every step on paper, then check the Python verification immediately below each example.</p>

<h4>Example 1 (PT1 · Pattern 1 — Short Truth Table &amp; Tautology Check · Rosen 1.1–1.3)</h4>
<p><strong>Problem:</strong> (a) Which of the following propositions is logically equivalent to <code>p → (q ∧ r)</code>: <code>(i) (p → q) ∧ (p → r)</code> or <code>(ii) (p → q) ∨ (q → r)</code>? (b) Determine which argument form is a tautology: <code>[(p → q) ∧ (q → r)] → (p → r)</code> vs. <code>[(p → q) ∧ q] → p</code>.</p>
<p><strong>Trigger keywords:</strong> <em>"logically equivalent"</em>, <em>"tautology"</em> → deploy the <strong>Short Truth Table</strong> (try to make the implication <code>F</code> via <code>T → F</code>).</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a) — Fast falsification check:</strong> Make the target <code>p → (q ∧ r)</code> equal <code>F</code>. That requires <code>p = T</code> and <code>q ∧ r = F</code>. Pick <code>p = T, q = T, r = F</code>:
    <br>• Target: <code>T → (T ∧ F) = T → F = F</code>.
    <br>• Check <code>(ii)</code>: <code>(T → T) ∨ (T → F) = T ∨ F = T ≠ F</code>! Immediately eliminated in 10 seconds!
    <br>• Check <code>(i)</code> algebraically (Rosen 1.3): <code>p → (q ∧ r) ≡ ¬p ∨ (q ∧ r) ≡ (¬p ∨ q) ∧ (¬p ∨ r) ≡ (p → q) ∧ (p → r)</code>. Matches on all 8 rows!
    <br>Result (a): <strong>Only <code>(i)</code> is logically equivalent to <code>p → (q ∧ r)</code>.</strong></li>
  <li><strong>Part (b) — Try to force <code>T → F</code>:</strong>
    <br>• For <code>[(p → q) ∧ (q → r)] → (p → r)</code>: to make the conclusion <code>p → r</code> False, we MUST set <code>p = T, r = F</code>. Then for the premise <code>(T → q) ∧ (q → F)</code> to be True, <code>T → q</code> forces <code>q = T</code>, while <code>q → F</code> forces <code>q = F</code> — contradiction! No falsifying row exists ⇒ <strong>Tautology (valid — Hypothetical Syllogism)</strong>.
    <br>• For <code>[(p → q) ∧ q] → p</code>: force conclusion <code>p = F</code>. To keep the premise True, we need <code>q = T</code> and <code>(F → T) = T</code> — works! Counterexample <strong><code>p = F, q = T</code></strong> gives <code>T → F = F</code> ⇒ <strong>NOT a tautology (fallacy of affirming the consequent)</strong>.</li>
</ol>
<pre><code class="language-python">import itertools

def imp(a, b):
    return (not a) or b

# Part A: Compare p -&gt; (q and r) with (i) (p-&gt;q) and (p-&gt;r) and (ii) (p-&gt;q) or (q-&gt;r)
print("=== Part A: Equivalence check ===")
print("p | q | r | target | (i) | (ii)")
eq_i, eq_ii = True, True
ce_ii = None
for p, q, r in itertools.product([True, False], repeat=3):
    target = imp(p, q and r)
    expr_i = imp(p, q) and imp(p, r)
    expr_ii = imp(p, q) or imp(q, r)
    if target != expr_i:
        eq_i = False
    if target != expr_ii:
        eq_ii = False
        if ce_ii is None:
            ce_ii = (p, q, r, target, expr_ii)
    b = lambda v: "T" if v else "F"
    print(f"{b(p)} | {b(q)} | {b(r)} |   {b(target)}    |  {b(expr_i)}  |  {b(expr_ii)}")

print(f"Equivalent to (i): {eq_i}")
print(f"Equivalent to (ii): {eq_ii}")
print(f"First counterexample for (ii): p={ce_ii[0]}, q={ce_ii[1]}, r={ce_ii[2]} -&gt; target={ce_ii[3]}, (ii)={ce_ii[4]}")

# Part B: Check tautology for both argument forms
print("=== Part B: Tautology / fallacy check ===")
taut_hs = True
ce_fallacy = None
for p, q, r in itertools.product([True, False], repeat=3):
    hs = imp(imp(p, q) and imp(q, r), imp(p, r))
    if not hs:
        taut_hs = False
for p, q in itertools.product([True, False], repeat=2):
    fallacy = imp(imp(p, q) and q, p)
    if not fallacy and ce_fallacy is None:
        ce_fallacy = (p, q)

print(f"Hypothetical Syllogism tautology: {taut_hs}")
print(f"Affirming Consequent tautology: {ce_fallacy is None}")
print(f"Counterexample (T -&gt; F): p={ce_fallacy[0]}, q={ce_fallacy[1]}")</code></pre>
<div class="out">=== Part A: Equivalence check ===
p | q | r | target | (i) | (ii)
T | T | T |   T    |  T  |  T
T | T | F |   F    |  F  |  T
T | F | T |   F    |  F  |  T
T | F | F |   F    |  F  |  T
F | T | T |   T    |  T  |  T
F | T | F |   T    |  T  |  T
F | F | T |   T    |  T  |  T
F | F | F |   T    |  T  |  T
Equivalent to (i): True
Equivalent to (ii): False
First counterexample for (ii): p=True, q=True, r=False -&gt; target=False, (ii)=True
=== Part B: Tautology / fallacy check ===
Hypothetical Syllogism tautology: True
Affirming Consequent tautology: False
Counterexample (T -&gt; F): p=False, q=True</div>

<h4>Example 2 (PT1 · Pattern 2 — Contrapositive, Negation &amp; Rules of Inference · Rosen 1.1, 1.6)</h4>
<p><strong>Problem:</strong> (a) Given <code>p → q</code> ("If you finish the lab, you pass PT1"), identify which form is equivalent to <code>p → q</code> and write the negation <code>¬(p → q)</code>. (b) Premise 1: <em>"Every student who submits on time is graded"</em> (<code>∀x (O(x) → G(x))</code>). Premise 2: <em>"Minh is not graded"</em> (<code>¬G(Minh)</code>). Premise 3: <em>"Lan is graded"</em> (<code>G(Lan)</code>). Conclusion 1: <em>"Minh did not submit on time."</em> Conclusion 2: <em>"Lan submitted on time."</em> Which conclusions are logical?</p>
<p><strong>Trigger keywords:</strong> <em>"Premise"</em>, <em>"Conclusion"</em>, <em>"logical / valid"</em> → translate to <code>O → G</code>, then match against Modus Ponens / Modus Tollens vs. the two classic fallacies.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a):</strong> <code>p → q</code> is equivalent ONLY to its <strong>contrapositive <code>¬q → ¬p</code></strong> ("If you do not pass PT1, you did not finish the lab"). Its negation is <strong><code>¬(p → q) ≡ p ∧ ¬q</code></strong> ("You finish the lab AND you do not pass PT1") — NOT <code>¬p → ¬q</code> and NOT <code>¬p ∧ q</code>.</li>
  <li><strong>Part (b) — Conclusion 1 (Minh):</strong> Universal Instantiation gives <code>O(Minh) → G(Minh)</code>. Combined with <code>¬G(Minh)</code>, <strong>Modus Tollens</strong> validly derives <code>¬O(Minh)</code>. (Or rewrite the premise as its contrapositive <code>¬G → ¬O</code> and apply Modus Ponens!) ⇒ <strong>Conclusion 1 is LOGICAL (valid).</strong></li>
  <li><strong>Part (b) — Conclusion 2 (Lan):</strong> We have <code>O(Lan) → G(Lan)</code> and <code>G(Lan)</code>. Concluding <code>O(Lan)</code> commits the <strong>fallacy of affirming the consequent</strong> (Lan might have been graded after getting a late extension: <code>O = F, G = T</code>). ⇒ <strong>Conclusion 2 is ILLOGICAL (invalid).</strong></li>
  <li><strong>Final conclusion:</strong> <strong>Conclusion 1 is logical and Conclusion 2 is not.</strong></li>
</ol>
<pre><code class="language-python">import itertools

def imp(a, b):
    return (not a) or b

rows = list(itertools.product([True, False], repeat=2))

# Part A: Check all 4 conditional forms and negation of p -&gt; q
orig = [imp(p, q) for p, q in rows]
converse = [imp(q, p) for p, q in rows]
inverse = [imp(not p, not q) for p, q in rows]
contrapositive = [imp(not q, not p) for p, q in rows]

neg_orig = [not imp(p, q) for p, q in rows]
neg_correct = [p and (not q) for p, q in rows]
neg_wrong_1 = [imp(not p, not q) for p, q in rows]
neg_wrong_2 = [(not p) and q for p, q in rows]

print(f"p-&gt;q == Contrapositive (~q-&gt;~p): {orig == contrapositive}")
print(f"p-&gt;q == Converse (q-&gt;p):         {orig == converse}")
print(f"p-&gt;q == Inverse (~p-&gt;~q):        {orig == inverse}")
print(f"Converse == Inverse:             {converse == inverse}")
print(f"~(p-&gt;q) == (p and ~q):           {neg_orig == neg_correct}")
print(f"~(p-&gt;q) == (~p-&gt;~q):             {neg_orig == neg_wrong_1}")
print(f"~(p-&gt;q) == (~p and q):           {neg_orig == neg_wrong_2}")

# Part B: Check both conclusions from premise O -&gt; G
c1_valid = all(imp(imp(o, g) and (not g), not o) for o, g in rows)
c2_bad = [(o, g) for o, g in rows if not imp(imp(o, g) and g, o)]

print(f"Conclusion 1 (Minh, Modus Tollens) valid: {c1_valid}")
print(f"Conclusion 2 (Lan, Affirming Consequent) valid: {len(c2_bad) == 0}")
print(f"Counterexample for Conclusion 2: O={c2_bad[0][0]}, G={c2_bad[0][1]}")</code></pre>
<div class="out">p-&gt;q == Contrapositive (~q-&gt;~p): True
p-&gt;q == Converse (q-&gt;p):         False
p-&gt;q == Inverse (~p-&gt;~q):        False
Converse == Inverse:             True
~(p-&gt;q) == (p and ~q):           True
~(p-&gt;q) == (~p-&gt;~q):             False
~(p-&gt;q) == (~p and q):           False
Conclusion 1 (Minh, Modus Tollens) valid: True
Conclusion 2 (Lan, Affirming Consequent) valid: False
Counterexample for Conclusion 2: O=False, G=True</div>

<h4>Example 3 (PT1 · Pattern 3 — Inclusion–Exclusion &amp; Counting Injections · Rosen 6.1, 6.3)</h4>
<p><strong>Problem:</strong> (a) How many positive integers not exceeding <code>300</code> are divisible by <code>4</code> or <code>6</code>? How many are divisible by neither <code>4</code> nor <code>6</code>? (b) Given <code>X = {1, 2, 2, 3, 4}</code> and <code>Y = {a, b, b, c}</code>, how many one-to-one functions exist from <code>Y</code> to <code>X</code>, and from <code>X</code> to <code>Y</code>?</p>
<p><strong>Trigger keywords:</strong> <em>"not exceeding"</em>, <em>"divisible by … or …"</em>, <em>"one-to-one functions"</em> → Inclusion–Exclusion with <code>lcm</code> + deduplicate sets before applying <code>P(n, m)</code>.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a):</strong> Let <code>A</code> = multiples of 4 in <code>{1, …, 300}</code>, <code>B</code> = multiples of 6 in <code>{1, …, 300}</code>.
    <br>• <code>|A| = ⌊300 / 4⌋ = 75</code>
    <br>• <code>|B| = ⌊300 / 6⌋ = 50</code>
    <br>• Intersection: divisible by BOTH 4 and 6 means divisible by <code>lcm(4, 6) = 12</code> (NOT <code>4 · 6 = 24</code>!).
    <br>• <code>|A ∩ B| = ⌊300 / 12⌋ = 25</code>
    <br>• Divisible by 4 or 6: <code>|A ∪ B| = 75 + 50 − 25 =</code> <strong><code>100</code></strong>.
    <br>• Divisible by neither 4 nor 6: <code>300 − 100 =</code> <strong><code>200</code></strong>. (Notice how using <code>24</code> instead of <code>12</code> gives the classic distractor <code>75 + 50 − 12 = 113</code>!)</li>
  <li><strong>Part (b):</strong> Remove duplicates first! <code>X = {1, 2, 3, 4}</code> has <code>|X| = 4</code>; <code>Y = {a, b, c}</code> has <code>|Y| = 3</code>.
    <br>• One-to-one functions <code>Y → X</code>: first element has 4 choices, second has 3, third has 2 ⇒ <code>P(4, 3) = 4 · 3 · 2 =</code> <strong><code>24</code></strong>.
    <br>• One-to-one functions <code>X → Y</code>: domain size <code>4 &gt; 3</code> codomain size ⇒ by the Pigeonhole Principle, <strong><code>0</code></strong>!</li>
</ol>
<pre><code class="language-python">import itertools
import math

# Part A: Inclusion-Exclusion on 1..300 divisible by 4 or 6
N = 300
div4 = N // 4
div6 = N // 6
lcm46 = math.lcm(4, 6)
div_both = N // lcm46
union_formula = div4 + div6 - div_both
neither_formula = N - union_formula

# Brute-force verification
union_enum = [x for x in range(1, N + 1) if x % 4 == 0 or x % 6 == 0]
neither_enum = [x for x in range(1, N + 1) if x % 4 != 0 and x % 6 != 0]
wrong_trap = div4 + div6 - (N // (4 * 6))

print(f"|A| (div by 4) = {div4}, |B| (div by 6) = {div6}, lcm(4,6) = {lcm46}, |A cap B| = {div_both}")
print(f"|A cup B| formula = {union_formula}, brute-force = {len(union_enum)}")
print(f"Neither 4 nor 6: formula = {neither_formula}, brute-force = {len(neither_enum)}")
print(f"Trap answer (using 4*6=24 instead of lcm=12) = {wrong_trap}")

# Part B: One-to-one functions with duplicate elements in set literals
X = {1, 2, 2, 3, 4}
Y = {"a", "b", "b", "c"}
inj_Y_to_X = sum(1 for f in itertools.product(X, repeat=len(Y)) if len(set(f)) == len(Y))
inj_X_to_Y = sum(1 for f in itertools.product(Y, repeat=len(X)) if len(set(f)) == len(X))

print(f"|X| = {len(X)}, |Y| = {len(Y)}")
print(f"One-to-one Y -&gt; X: P({len(X)},{len(Y)}) = {math.perm(len(X), len(Y))}, brute-force = {inj_Y_to_X}")
print(f"One-to-one X -&gt; Y: formula = 0, brute-force = {inj_X_to_Y}")</code></pre>
<div class="out">|A| (div by 4) = 75, |B| (div by 6) = 50, lcm(4,6) = 12, |A cap B| = 25
|A cup B| formula = 100, brute-force = 100
Neither 4 nor 6: formula = 200, brute-force = 200
Trap answer (using 4*6=24 instead of lcm=12) = 113
|X| = 4, |Y| = 3
One-to-one Y -&gt; X: P(4,3) = 24, brute-force = 24
One-to-one X -&gt; Y: formula = 0, brute-force = 0</div>

<h4>Example 4 (PT2 · Pattern 4 — Fast Modular Exponentiation &amp; Negative Modulo · Rosen 4.1–4.2)</h4>
<p><strong>Problem:</strong> (a) Compute <code>3<sup>53</sup> mod 17</code> by hand using Rosen's fast modular exponentiation table. (b) Let <code>a = 152 mod 29</code> and <code>b = −152 mod 29</code> (under Rosen's convention). Find <code>a − b</code>.</p>
<p><strong>Trigger keywords:</strong> <em>"a<sup>e</sup> mod m"</em>, <em>"−a mod m"</em> → binary exponentiation table + Division Algorithm with <code>0 ≤ r &lt; d</code>.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a):</strong> Convert exponent <code>53</code> to binary: <code>53 = 32 + 16 + 4 + 1 = (110101)<sub>2</sub></code>. Read bits from right to left (LSB to MSB): <code>b<sub>0</sub> = 1, b<sub>1</sub> = 0, b<sub>2</sub> = 1, b<sub>3</sub> = 0, b<sub>4</sub> = 1, b<sub>5</sub> = 1</code>. Start with <code>x = 1</code> and <code>power = 3 mod 17 = 3</code>:
    <table>
      <thead>
        <tr><th>Bit index <code>k</code></th><th><code>b<sub>k</sub></code></th><th>Update <code>x</code> (if <code>b<sub>k</sub> = 1</code>)</th><th>Update <code>power = power<sup>2</sup> mod 17</code></th></tr>
      </thead>
      <tbody>
        <tr><td>0</td><td>1</td><td><code>1 · 3 mod 17 = 3</code></td><td><code>3<sup>2</sup> mod 17 = 9</code></td></tr>
        <tr><td>1</td><td>0</td><td><code>3</code> (unchanged)</td><td><code>9<sup>2</sup> = 81 ≡ 13 (mod 17)</code></td></tr>
        <tr><td>2</td><td>1</td><td><code>3 · 13 = 39 ≡ 5 (mod 17)</code></td><td><code>13<sup>2</sup> = 169 ≡ 16 ≡ −1 (mod 17)</code></td></tr>
        <tr><td>3</td><td>0</td><td><code>5</code> (unchanged)</td><td><code>(−1)<sup>2</sup> = 1 (mod 17)</code></td></tr>
        <tr><td>4</td><td>1</td><td><code>5 · 1 = 5</code></td><td><code>1<sup>2</sup> = 1</code></td></tr>
        <tr><td>5</td><td>1</td><td><code>5 · 1 = 5</code></td><td><code>1<sup>2</sup> = 1</code></td></tr>
      </tbody>
    </table>
    Notice how once <code>power</code> hits <code>16 ≡ −1</code> at step 2, every subsequent square becomes <code>1</code> — instant verification! Thus <strong><code>3<sup>53</sup> mod 17 = 5</code></strong>. (Sanity check with Fermat's Little Theorem since 17 is prime: <code>3<sup>16</sup> ≡ 1 (mod 17)</code>, and <code>53 = 3 · 16 + 5</code>, so <code>3<sup>53</sup> ≡ 3<sup>5</sup> = 243 = 14 · 17 + 5 ≡ 5 (mod 17)</code>!)</li>
  <li><strong>Part (b):</strong> Divide <code>152</code> by <code>29</code>: <code>29 · 5 = 145</code>, so <code>152 = 29 · 5 + 7 ⇒ a = 7</code>. For <code>−152</code>, we MUST keep <code>0 ≤ r &lt; 29</code>: <code>−152 = 29 · (−6) + 22 ⇒ b = 22</code> (quick trick: whenever <code>a ≠ 0</code>, <code>(−n) mod d = d − (n mod d) = 29 − 7 = 22</code>!). Therefore <code>a − b = 7 − 22 =</code> <strong><code>−15</code></strong>.</li>
</ol>
<pre><code class="language-python"># Part A: Fast modular exponentiation (Rosen 4.2 Algorithm 5): 3^53 mod 17
base, exp, mod = 3, 53, 17
bits_lsb = [int(b) for b in reversed(bin(exp)[2:])]
print(f"{exp} in binary = ({bin(exp)[2:]})_2")
print("k | bit_k | x_before | power_before | x_after | power_after")

x = 1
power = base % mod
for k, bit in enumerate(bits_lsb):
    x_before, p_before = x, power
    if bit == 1:
        x = (x * power) % mod
    power = (power * power) % mod
    print(f"{k} |   {bit}   |    {x_before:2d}    |      {p_before:2d}      |    {x:2d}   |     {power:2d}")

print(f"Fast mod-exp result: {base}^{exp} mod {mod} = {x}")
print(f"Python pow() check:  pow({base}, {exp}, {mod}) = {pow(base, exp, mod)}")
print(f"Fermat shortcut check: 3^16 mod 17 = {pow(3, 16, 17)}, 3^5 mod 17 = {pow(3, 5, 17)}")

# Part B: Negative modulo under Rosen/Python vs C/Java
a = 152 % 29
b = (-152) % 29
c_java_rem = -152 - int(-152 / 29) * 29
print(f"a = 152 mod 29 = {a}")
print(f"b = -152 mod 29 (Rosen/Python) = {b}  (since -152 = 29*(-6) + {b})")
print(f"a - b = {a - b}, a + b = {a + b}")
print(f"C/Java -152 % 29 = {c_java_rem} (NOT valid in Rosen since {c_java_rem} &lt; 0)")</code></pre>
<div class="out">53 in binary = (110101)_2
k | bit_k | x_before | power_before | x_after | power_after
0 |   1   |     1    |       3      |     3   |      9
1 |   0   |     3    |       9      |     3   |     13
2 |   1   |     3    |      13      |     5   |     16
3 |   0   |     5    |      16      |     5   |      1
4 |   1   |     5    |       1      |     5   |      1
5 |   1   |     5    |       1      |     5   |      1
Fast mod-exp result: 3^53 mod 17 = 5
Python pow() check:  pow(3, 53, 17) = 5
Fermat shortcut check: 3^16 mod 17 = 1, 3^5 mod 17 = 5
a = 152 mod 29 = 7
b = -152 mod 29 (Rosen/Python) = 22  (since -152 = 29*(-6) + 22)
a - b = -15, a + b = 29
C/Java -152 % 29 = -7 (NOT valid in Rosen since -7 &lt; 0)</div>

<h4>Example 5 (PT3 · Pattern 5 — Tabular Dijkstra · Rosen 10.6)</h4>
<p><strong>Problem:</strong> Consider the undirected weighted graph on vertices <code>{A, B, C, D, E, F}</code> with edges <code>A-B = 4</code>, <code>A-C = 2</code>, <code>B-C = 1</code>, <code>B-D = 5</code>, <code>C-D = 8</code>, <code>C-E = 10</code>, <code>D-E = 2</code>, <code>D-F = 6</code>, and <code>E-F = 3</code>. Using Dijkstra's algorithm from source <code>A</code> (breaking any ties alphabetically), find (a) the <strong>4th vertex chosen</strong> into the settled set <code>S</code>, and (b) the shortest path and its length from <code>A</code> to <code>F</code>.</p>
<p><strong>Trigger keywords:</strong> <em>"fourth vertex chosen"</em>, <em>"Dijkstra"</em>, <em>"shortest path from A to F"</em> → draw a 6-column table and update labels row by row.</p>
<p><strong>Step-by-step by hand:</strong> Initialize <code>d(A) = 0</code> and all other vertices to <code>∞</code>. In each row, settle the minimum-distance unsettled vertex (marked <strong>bold</strong>) and relax only its unsettled neighbors:</p>
<table>
  <thead>
    <tr><th>Step</th><th>Chosen (Settled)</th><th><code>A</code></th><th><code>B</code></th><th><code>C</code></th><th><code>D</code></th><th><code>E</code></th><th><code>F</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong><code>A (0)</code></strong></td><td><strong>0</strong></td><td>4 (A)</td><td>2 (A)</td><td>∞</td><td>∞</td><td>∞</td></tr>
    <tr><td>2</td><td><strong><code>C (2)</code></strong></td><td>0</td><td>3 (C) ← <code>2+1 &lt; 4</code></td><td><strong>2</strong></td><td>10 (C)</td><td>12 (C)</td><td>∞</td></tr>
    <tr><td>3</td><td><strong><code>B (3)</code></strong></td><td>0</td><td><strong>3</strong></td><td>2</td><td>8 (B) ← <code>3+5 &lt; 10</code></td><td>12 (C)</td><td>∞</td></tr>
    <tr><td>4</td><td><strong><code>D (8)</code></strong></td><td>0</td><td>3</td><td>2</td><td><strong>8</strong></td><td>10 (D) ← <code>8+2 &lt; 12</code></td><td>14 (D)</td></tr>
    <tr><td>5</td><td><strong><code>E (10)</code></strong></td><td>0</td><td>3</td><td>2</td><td>8</td><td><strong>10</strong></td><td>13 (E) ← <code>10+3 &lt; 14</code></td></tr>
    <tr><td>6</td><td><strong><code>F (13)</code></strong></td><td>0</td><td>3</td><td>2</td><td>8</td><td>10</td><td><strong>13</strong></td></tr>
  </tbody>
</table>
<p><strong>Results:</strong> Settled order is <code>A → C → B → D → E → F</code>, so the <strong>4th vertex chosen is <code>D</code></strong>. Backtracking predecessors from <code>F</code> gives the shortest path <strong><code>A → C → B → D → E → F</code></strong> with total length <strong><code>13</code></strong>. (Notice how you must NEVER stop early just because <code>F</code> received a temporary label <code>14</code> at Step 4 — <code>F</code> is only final once <code>F</code> itself is chosen!)</p>
<pre><code class="language-python">INF = 10**9
vertices = ["A", "B", "C", "D", "E", "F"]
edges = [
    ("A", "B", 4), ("A", "C", 2),
    ("B", "C", 1), ("B", "D", 5),
    ("C", "D", 8), ("C", "E", 10),
    ("D", "E", 2), ("D", "F", 6),
    ("E", "F", 3),
]
adj = {v: [] for v in vertices}
for u, v, w in edges:
    adj[u].append((v, w))
    adj[v].append((u, w))

dist = {v: INF for v in vertices}
parent = {v: None for v in vertices}
dist["A"] = 0
settled = []

print("Step | Chosen |   A    B    C    D    E    F")
for step in range(1, len(vertices) + 1):
    unsettled = [v for v in vertices if v not in settled]
    u = min(unsettled, key=lambda v: (dist[v], v))
    settled.append(u)
    for nb, w in adj[u]:
        if nb not in settled and dist[u] + w &lt; dist[nb]:
            dist[nb] = dist[u] + w
            parent[nb] = u
    vals = " ".join(f"{dist[v]:4d}" if dist[v] &lt; INF else " inf" for v in vertices)
    print(f"  {step}  |  {u}({dist[u]:2d}) | {vals}")

# Reconstruct shortest path A -&gt; F
path = []
cur = "F"
while cur is not None:
    path.append(cur)
    cur = parent[cur]
path.reverse()

# Brute-force all simple paths A -&gt; F to verify
best_len, best_path = INF, None
def dfs(u, visited, cur_len, cur_path):
    global best_len, best_path
    if u == "F":
        if cur_len &lt; best_len:
            best_len, best_path = cur_len, list(cur_path)
        return
    for nb, w in adj[u]:
        if nb not in visited:
            dfs(nb, visited | {nb}, cur_len + w, cur_path + [nb])

dfs("A", {"A"}, 0, ["A"])

print(f"Settled order: {' -&gt; '.join(settled)}")
print(f"4th vertex chosen: {settled[3]}")
print(f"Shortest path A to F: {' -&gt; '.join(path)}, length = {dist['F']}")
print(f"Brute-force check:    {' -&gt; '.join(best_path)}, length = {best_len}")</code></pre>
<div class="out">Step | Chosen |   A    B    C    D    E    F
  1  |  A( 0) |    0    4    2  inf  inf  inf
  2  |  C( 2) |    0    3    2   10   12  inf
  3  |  B( 3) |    0    3    2    8   12  inf
  4  |  D( 8) |    0    3    2    8   10   14
  5  |  E(10) |    0    3    2    8   10   13
  6  |  F(13) |    0    3    2    8   10   13
Settled order: A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F
4th vertex chosen: D
Shortest path A to F: A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F, length = 13
Brute-force check:    A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F, length = 13</div>

<h4>Example 6 (PT3 · Pattern 6 — Huffman Coding &amp; Internal-Node ABL Shortcut · Rosen 11.2)</h4>
<p><strong>Problem:</strong> Use Huffman coding to encode five symbols with frequencies <code>A: 0.40</code>, <code>B: 0.20</code>, <code>C: 0.16</code>, <code>D: 0.15</code>, and <code>E: 0.09</code>. What is the average number of bits required to encode a character?</p>
<p><strong>Trigger keywords:</strong> <em>"Huffman coding"</em>, <em>"average number of bits"</em> → repeatedly combine the two smallest weights and sum all merged internal nodes!</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Start list (sorted):</strong> <code>E(0.09), D(0.15), C(0.16), B(0.20), A(0.40)</code>.</li>
  <li><strong>Merge 1:</strong> combine <code>E(0.09) + D(0.15) =</code> <strong><code>0.24</code></strong>. Remaining: <code>0.16, 0.20, 0.24, 0.40</code>.</li>
  <li><strong>Merge 2:</strong> combine <code>C(0.16) + B(0.20) =</code> <strong><code>0.36</code></strong>. Remaining: <code>0.24, 0.36, 0.40</code>.</li>
  <li><strong>Merge 3:</strong> combine <code>(E+D)(0.24) + (C+B)(0.36) =</code> <strong><code>0.60</code></strong>. Remaining: <code>0.40, 0.60</code>.</li>
  <li><strong>Merge 4 (Root):</strong> combine <code>A(0.40) + 0.60 =</code> <strong><code>1.00</code></strong>.</li>
  <li><strong>Rapid ABL shortcut (sum of internal merged nodes):</strong> <code>0.24 + 0.36 + 0.60 + 1.00 =</code> <strong><code>2.2000</code> bits/char</strong>!</li>
  <li><strong>Direct cross-check (<code>Σ p<sub>k</sub> · l<sub>k</sub></code>):</strong> From the tree, <code>A</code> sits at depth 1 (<code>code = 0</code>), while <code>B, C, D, E</code> all sit at depth 3 (<code>111, 110, 101, 100</code>). Thus <code>ABL = 0.40(1) + 0.20(3) + 0.16(3) + 0.15(3) + 0.09(3) = 0.40 + 0.60 + 0.48 + 0.45 + 0.27 =</code> <strong><code>2.2000</code> bits/char</strong>. Exact match!</li>
</ol>
<pre><code class="language-python">import heapq

freqs = {"A": 0.40, "B": 0.20, "C": 0.16, "D": 0.15, "E": 0.09}
# Each heap item: (freq, tie_id, name, left_child, right_child)
heap = []
uid = 0
for sym, p in sorted(freqs.items()):
    heapq.heappush(heap, (p, uid, sym, None, None))
    uid += 1

internal_weights = []
print("=== Huffman merge steps ===")
step = 1
while len(heap) &gt; 1:
    p1, _, n1, l1, r1 = heapq.heappop(heap)
    p2, _, n2, l2, r2 = heapq.heappop(heap)
    merged_p = round(p1 + p2, 6)
    merged_name = f"({n1}+{n2})"
    internal_weights.append(merged_p)
    print(f"Step {step}: merge {n1}({p1:.2f}) + {n2}({p2:.2f}) = {merged_p:.2f}")
    heapq.heappush(heap, (merged_p, uid, merged_name, (n1, l1, r1), (n2, l2, r2)))
    uid += 1
    step += 1

root = heap[0]
codes = {}
def assign(node, prefix):
    name, left, right = node
    if left is None and right is None:
        codes[name] = prefix
        return
    assign(left, prefix + "0")
    assign(right, prefix + "1")

assign((root[2], root[3], root[4]), "")

print("=== Codeword table ===")
abl_direct = 0.0
for sym in sorted(freqs):
    p = freqs[sym]
    c = codes[sym]
    abl_direct += p * len(c)
    print(f"{sym}: freq={p:.2f}, code={c}, len={len(c)}, p*len={p * len(c):.4f}")

abl_shortcut = sum(internal_weights)
print(f"ABL (direct sum p_i * l_i) = {abl_direct:.4f} bits/char")
print(f"ABL (sum of internal nodes) = {' + '.join(f'{w:.2f}' for w in internal_weights)} = {abl_shortcut:.4f} bits/char")</code></pre>
<div class="out">=== Huffman merge steps ===
Step 1: merge E(0.09) + D(0.15) = 0.24
Step 2: merge C(0.16) + B(0.20) = 0.36
Step 3: merge (E+D)(0.24) + (C+B)(0.36) = 0.60
Step 4: merge A(0.40) + ((E+D)+(C+B))(0.60) = 1.00
=== Codeword table ===
A: freq=0.40, code=0, len=1, p*len=0.4000
B: freq=0.20, code=111, len=3, p*len=0.6000
C: freq=0.16, code=110, len=3, p*len=0.4800
D: freq=0.15, code=101, len=3, p*len=0.4500
E: freq=0.09, code=100, len=3, p*len=0.2700
ABL (direct sum p_i * l_i) = 2.2000 bits/char
ABL (sum of internal nodes) = 0.24 + 0.36 + 0.60 + 1.00 = 2.2000 bits/char</div>

<h4>Example 7 (PT3 · Pattern 7 — Tree Traversal &amp; Prefix/Postfix Stack Evaluation · Rosen 11.3)</h4>
<p><strong>Problem:</strong> Consider the expression tree for <code>((8 − 3) * (2 + 4)) − (2 ↑ 3)</code>, where root is <code>−</code>, its left child is <code>*</code> (with subtrees <code>−(8, 3)</code> and <code>+(2, 4)</code>), and its right child is <code>↑(2, 3)</code> (where <code>↑</code> denotes exponentiation). (a) Write the preorder (prefix) and postorder (postfix) notations. (b) Evaluate both notations using a stack table.</p>
<p><strong>Trigger keywords:</strong> <em>"prefix notation"</em>, <em>"postfix notation"</em>, <em>"compute the value of"</em> → outline traversal for part (a), then stack trace paying strict attention to operand order for <code>−</code> and <code>↑</code>!</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a) — Outline traversal:</strong>
    <br>• <strong>Preorder (Root → Left → Right = Prefix):</strong> <strong><code>− * − 8 3 + 2 4 ↑ 2 3</code></strong>
    <br>• <strong>Postorder (Left → Right → Root = Postfix):</strong> <strong><code>8 3 − 2 4 + * 2 3 ↑ −</code></strong></li>
  <li><strong>Part (b) — Postfix stack (scan LEFT → RIGHT; on operator, pop <code>b</code> first, <code>a</code> second, push <code>a op b</code>):</strong>
    <br>• Read <code>8, 3</code> → stack <code>[8, 3]</code> · Read <code>−</code> → <code>8 − 3 = 5</code> → <code>[5]</code>
    <br>• Read <code>2, 4</code> → <code>[5, 2, 4]</code> · Read <code>+</code> → <code>2 + 4 = 6</code> → <code>[5, 6]</code>
    <br>• Read <code>*</code> → <code>5 * 6 = 30</code> → <code>[30]</code>
    <br>• Read <code>2, 3</code> → <code>[30, 2, 3]</code> · Read <code>↑</code> → <code>2<sup>3</sup> = 8</code> (NOT <code>3<sup>2</sup> = 9</code>!) → <code>[30, 8]</code>
    <br>• Read <code>−</code> → <code>30 − 8 = 22</code> → <code>[22]</code>.</li>
  <li><strong>Part (b) — Prefix stack (scan RIGHT → LEFT; on operator, pop <code>a</code> first, <code>b</code> second, push <code>a op b</code>):</strong>
    <br>• Read <code>3, 2</code> → <code>[3, 2]</code> · Read <code>↑</code> → pop <code>a = 2, b = 3</code> → <code>2<sup>3</sup> = 8</code> → <code>[8]</code>
    <br>• Read <code>4, 2</code> → <code>[8, 4, 2]</code> · Read <code>+</code> → <code>2 + 4 = 6</code> → <code>[8, 6]</code>
    <br>• Read <code>3, 8</code> → <code>[8, 6, 3, 8]</code> · Read <code>−</code> → pop <code>a = 8, b = 3</code> → <code>8 − 3 = 5</code> → <code>[8, 6, 5]</code>
    <br>• Read <code>*</code> → <code>5 * 6 = 30</code> → <code>[8, 30]</code> · Read <code>−</code> → pop <code>a = 30, b = 8</code> → <code>30 − 8 = 22</code> → <code>[22]</code>.</li>
  <li><strong>Final conclusion:</strong> Both notations evaluate to <strong><code>22</code></strong>.</li>
</ol>
<pre><code class="language-python"># Expression tree for ((8 - 3) * (2 + 4)) - (2 ^ 3)
# Each node: (value, left_child, right_child)
tree = (
    "-",
    (
        "*",
        ("-", ("8", None, None), ("3", None, None)),
        ("+", ("2", None, None), ("4", None, None)),
    ),
    ("^", ("2", None, None), ("3", None, None)),
)

def preorder(node):
    if node is None:
        return []
    val, left, right = node
    return [val] + preorder(left) + preorder(right)

def inorder(node):
    if node is None:
        return []
    val, left, right = node
    return inorder(left) + [val] + inorder(right)

def postorder(node):
    if node is None:
        return []
    val, left, right = node
    return postorder(left) + postorder(right) + [val]

def apply_op(op, a, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "^":
        return a ** b
    raise ValueError(op)

pre_tokens = preorder(tree)
in_tokens = inorder(tree)
post_tokens = postorder(tree)

print(f"Preorder  (prefix):  {' '.join(pre_tokens)}")
print(f"Inorder   (raw):     {' '.join(in_tokens)}")
print(f"Postorder (postfix): {' '.join(post_tokens)}")

print("=== Postfix evaluation (left -&gt; right) ===")
stack = []
for tok in post_tokens:
    if tok.isdigit():
        stack.append(int(tok))
        print(f"read {tok:&gt;2} -&gt; push      | stack = {stack}")
    else:
        b = stack.pop()
        a = stack.pop()
        res = apply_op(tok, a, b)
        stack.append(res)
        print(f"read {tok:&gt;2} -&gt; {a} {tok} {b} = {res:&lt;2} | stack = {stack}")
print(f"Postfix result = {stack[0]}")

print("=== Prefix evaluation (right -&gt; left) ===")
stack = []
for tok in reversed(pre_tokens):
    if tok.isdigit():
        stack.append(int(tok))
        print(f"read {tok:&gt;2} -&gt; push      | stack = {stack}")
    else:
        a = stack.pop()
        b = stack.pop()
        res = apply_op(tok, a, b)
        stack.append(res)
        print(f"read {tok:&gt;2} -&gt; {a} {tok} {b} = {res:&lt;2} | stack = {stack}")
print(f"Prefix result = {stack[0]}")</code></pre>
<div class="out">Preorder  (prefix):  - * - 8 3 + 2 4 ^ 2 3
Inorder   (raw):     8 - 3 * 2 + 4 - 2 ^ 3
Postorder (postfix): 8 3 - 2 4 + * 2 3 ^ -
=== Postfix evaluation (left -&gt; right) ===
read  8 -&gt; push      | stack = [8]
read  3 -&gt; push      | stack = [8, 3]
read  - -&gt; 8 - 3 = 5  | stack = [5]
read  2 -&gt; push      | stack = [5, 2]
read  4 -&gt; push      | stack = [5, 2, 4]
read  + -&gt; 2 + 4 = 6  | stack = [5, 6]
read  * -&gt; 5 * 6 = 30 | stack = [30]
read  2 -&gt; push      | stack = [30, 2]
read  3 -&gt; push      | stack = [30, 2, 3]
read  ^ -&gt; 2 ^ 3 = 8  | stack = [30, 8]
read  - -&gt; 30 - 8 = 22 | stack = [22]
Postfix result = 22
=== Prefix evaluation (right -&gt; left) ===
read  3 -&gt; push      | stack = [3]
read  2 -&gt; push      | stack = [3, 2]
read  ^ -&gt; 2 ^ 3 = 8  | stack = [8]
read  4 -&gt; push      | stack = [8, 4]
read  2 -&gt; push      | stack = [8, 4, 2]
read  + -&gt; 2 + 4 = 6  | stack = [8, 6]
read  3 -&gt; push      | stack = [8, 6, 3]
read  8 -&gt; push      | stack = [8, 6, 3, 8]
read  - -&gt; 8 - 3 = 5  | stack = [8, 6, 5]
read  * -&gt; 5 * 6 = 30 | stack = [8, 30]
read  - -&gt; 30 - 8 = 22 | stack = [22]
Prefix result = 22</div>

<h3>🐍 Check it with Python</h3>
<p>When studying for PT1, PT2, or PT3 at home, never trust your scratch-paper answer blindly — write a tiny 10-line Python verifier using only the standard library so you catch mistakes immediately. Save the all-in-one PT1/PT2/PT3 verifier below as <code>pt_checker.py</code> and run it from your terminal with <code>python3 pt_checker.py</code> (macOS/Linux) or <code>py pt_checker.py</code> (Windows). It demonstrates 3-set inclusion–exclusion, Rosen's 1-based Binary Search and Insertion Sort traces, Euclidean division counting, Havel–Hakimi degree-sequence validation, full <code>m</code>-ary tree counting, and prefix-code collision detection:</p>
<pre><code class="language-python">import itertools
import math

print("=== [PT1] Logic equivalence &amp; 3-set Inclusion-Exclusion ===")
def imp(a, b):
    return (not a) or b

# Verify: (p -&gt; q) and (p -&gt; r) == p -&gt; (q and r)
eq = all(
    (imp(p, q) and imp(p, r)) == imp(p, q and r)
    for p, q, r in itertools.product([True, False], repeat=3)
)
print(f"Logic law check: (p-&gt;q) and (p-&gt;r) == p-&gt;(q and r) -&gt; {eq}")

# Count integers in 1..120 divisible by 2, 3, or 5
n_lim = 120
a2, a3, a5 = n_lim // 2, n_lim // 3, n_lim // 5
a6, a10, a15 = n_lim // math.lcm(2, 3), n_lim // math.lcm(2, 5), n_lim // math.lcm(3, 5)
a30 = n_lim // math.lcm(2, 3, 5)
ie_3 = a2 + a3 + a5 - a6 - a10 - a15 + a30
brute_3 = sum(1 for k in range(1, n_lim + 1) if k % 2 == 0 or k % 3 == 0 or k % 5 == 0)
print(f"Divisible by 2, 3, or 5 in 1..120: formula = {ie_3}, brute-force = {brute_3}")

print("=== [PT2] Rosen Binary Search, Insertion Sort &amp; Euclidean Divisions ===")
def rosen_binary_search_trace(arr, x):
    i, j = 1, len(arr)
    step = 0
    while i &lt; j:
        step += 1
        m = (i + j) // 2
        if x &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
        print(f"  BS split {step}: m={m} (a_m={arr[m-1]}), new range [{i}..{j}] = {arr[i-1:j]}")
    loc = i if arr[i - 1] == x else 0
    print(f"  BS result: location = {loc}")

rosen_binary_search_trace([2, 5, 8, 11, 14, 17, 20, 24], 15)

def rosen_insertion_sort_trace(arr):
    a = list(arr)
    for i in range(1, len(a)):
        key = a[i]
        j = 0
        while j &lt; i and a[j] &lt; key:
            j += 1
        for k in range(i, j, -1):
            a[k] = a[k - 1]
        a[j] = key
        print(f"  IS after i={i+1}: {a}")

rosen_insertion_sort_trace([6, 2, 5, 1, 4])

def euclid_divisions(a, b):
    divs = 0
    x, y = a, b
    while y != 0:
        q, r = divmod(x, y)
        divs += 1
        print(f"  Euclid div {divs}: {x} = {y}*{q} + {r}")
        x, y = y, r
    print(f"  gcd({a}, {b}) = {x}, total divisions = {divs}")

euclid_divisions(252, 105)

print("=== [PT3] Havel-Hakimi Degree Sequence, Full m-ary Tree &amp; Prefix Code ===")
def is_graphic(seq):
    d = sorted(seq, reverse=True)
    while d:
        if any(x &lt; 0 for x in d):
            return False
        if d[0] == 0:
            return True
        first = d.pop(0)
        if first &gt; len(d):
            return False
        for idx in range(first):
            d[idx] -= 1
        d.sort(reverse=True)
    return True

for s in ([4, 4, 2, 2, 2], [3, 3, 2, 2, 1], [5, 4, 2, 2, 1]):
    print(f"  Degree sequence {s} -&gt; valid simple graph: {is_graphic(s)}")

m, leaves = 4, 28
internal = (leaves - 1) // (m - 1)
total_v = m * internal + 1
print(f"  Full {m}-ary tree with {leaves} leaves -&gt; internal i = {internal}, total n = {total_v}, edges = {total_v - 1}")

def is_prefix_code(code_map):
    words = list(code_map.values())
    for i in range(len(words)):
        for j in range(len(words)):
            if i != j and words[j].startswith(words[i]):
                return False, (words[i], words[j])
    return True, None

for label, cmap in [
    ("Code X", {"a": "00", "b": "010", "c": "011", "d": "1"}),
    ("Code Y", {"a": "10", "b": "101", "c": "00", "d": "11"}),
]:
    ok, clash = is_prefix_code(cmap)
    print(f"  {label} {cmap} -&gt; prefix code: {ok}, clash: {clash}")</code></pre>
<div class="out">=== [PT1] Logic equivalence &amp; 3-set Inclusion-Exclusion ===
Logic law check: (p-&gt;q) and (p-&gt;r) == p-&gt;(q and r) -&gt; True
Divisible by 2, 3, or 5 in 1..120: formula = 88, brute-force = 88
=== [PT2] Rosen Binary Search, Insertion Sort &amp; Euclidean Divisions ===
  BS split 1: m=4 (a_m=11), new range [5..8] = [14, 17, 20, 24]
  BS split 2: m=6 (a_m=17), new range [5..6] = [14, 17]
  BS split 3: m=5 (a_m=14), new range [6..6] = [17]
  BS result: location = 0
  IS after i=2: [2, 6, 5, 1, 4]
  IS after i=3: [2, 5, 6, 1, 4]
  IS after i=4: [1, 2, 5, 6, 4]
  IS after i=5: [1, 2, 4, 5, 6]
  Euclid div 1: 252 = 105*2 + 42
  Euclid div 2: 105 = 42*2 + 21
  Euclid div 3: 42 = 21*2 + 0
  gcd(252, 105) = 21, total divisions = 3
=== [PT3] Havel-Hakimi Degree Sequence, Full m-ary Tree &amp; Prefix Code ===
  Degree sequence [4, 4, 2, 2, 2] -&gt; valid simple graph: True
  Degree sequence [3, 3, 2, 2, 1] -&gt; valid simple graph: False
  Degree sequence [5, 4, 2, 2, 1] -&gt; valid simple graph: False
  Full 4-ary tree with 28 leaves -&gt; internal i = 9, total n = 37, edges = 36
  Code X {'a': '00', 'b': '010', 'c': '011', 'd': '1'} -&gt; prefix code: True, clash: None
  Code Y {'a': '10', 'b': '101', 'c': '00', 'd': '11'} -&gt; prefix code: False, clash: ('10', '101')</div>

<h3>🎯 What the exam asks</h3>
<p><strong>Typical Progress Test question patterns (qualitative summary from real MAD101 banks):</strong></p>
<ul>
  <li><strong>PT1:</strong> Translating sentences with <em>"when / only if / unless / although"</em> or nested quantifiers; negating conditionals and inequalities; checking Modus Tollens vs. Affirming the Consequent; counting set cardinality with duplicates, <code>|P(A)|</code>, bit strings, functions (<code>g ∘ f</code>, floor/ceiling), double sums, and inclusion–exclusion.</li>
  <li><strong>PT2:</strong> Hand-tracing Rosen's 1-based pseudocode (Greedy Change-Making, Binary Search after split 2 or 3, Insertion Sort after pass <code>i</code>); tight Big-O/Big-Θ estimates; negative <code>mod</code>, base conversions, modular powers, Euclidean division counts, LCG sequences, recursive functions/sets, and divide-and-conquer recurrences.</li>
  <li><strong>PT3:</strong> Handshaking theorem &amp; valid simple degree sequences, graph complements, special graphs (<code>K<sub>n</sub>, C<sub>n</sub>, W<sub>n</sub>, Q<sub>n</sub>, K<sub>m,n</sub></code>), adjacency matrix 1s/0s, graph isomorphism invariants, Euler/Hamilton tests, tabular Dijkstra, full <code>m</code>-ary tree formulas, prefix codes &amp; Huffman ABL, prefix/postfix stack evaluation, and Prim/Kruskal MSTs.</li>
</ul>

<p><strong>6 PT-style multiple-choice practice questions (2 PT1 · 2 PT2 · 2 PT3 — fresh numbers, every answer &amp; distractor verified in Python):</strong></p>

<ol>
  <li><strong>[PT1 · Logic Negation]</strong> Which proposition is logically equivalent to <code>¬(p → ¬q)</code>?<br>
    A. <code>¬p → q</code> &nbsp;&nbsp; B. <code>p ∧ q</code> &nbsp;&nbsp; C. <code>¬p ∧ q</code> &nbsp;&nbsp; D. <code>p → q</code><br>
    <strong>Answer: B (<code>p ∧ q</code>).</strong> Since <code>p → ¬q ≡ ¬p ∨ ¬q</code>, applying De Morgan yields <code>¬(¬p ∨ ¬q) ≡ p ∧ q</code>. <em>Why the tempting distractors fail:</em> <strong>A</strong> pushes <code>¬</code> straight onto both sides of <code>→</code> (forgetting negation turns <code>→</code> into <code>∧</code>); <strong>C</strong> flips the sign of <code>p</code> instead of keeping <code>p</code> positive.</li>

  <li><strong>[PT1 · Sets &amp; Injections]</strong> Let <code>A = {1, 2, 2, 3}</code> and <code>B = {a, b, c, d, d}</code>. Find <code>|P(A)|</code> and the number of one-to-one functions from <code>A</code> to <code>B</code>.<br>
    A. <code>16</code> and <code>24</code> &nbsp;&nbsp; B. <code>8</code> and <code>64</code> &nbsp;&nbsp; C. <code>8</code> and <code>24</code> &nbsp;&nbsp; D. <code>8</code> and <code>60</code><br>
    <strong>Answer: C (<code>8</code> and <code>24</code>).</strong> Removing duplicates gives <code>|A| = 3</code> and <code>|B| = 4</code>. Thus <code>|P(A)| = 2<sup>3</sup> = 8</code>, and one-to-one functions <code>A → B</code> equal <code>P(4, 3) = 4 · 3 · 2 = 24</code>. <em>Why the tempting distractors fail:</em> <strong>A</strong> forgot to collapse the repeated <code>2</code> in <code>A</code> (<code>2<sup>4</sup> = 16</code>); <strong>B</strong> counted ALL functions (<code>4<sup>3</sup> = 64</code>) instead of injections; <strong>D</strong> forgot to collapse the repeated <code>d</code> in <code>B</code> (<code>P(5, 3) = 60</code>).</li>

  <li><strong>[PT2 · Rosen Binary Search]</strong> Apply Rosen's Binary Search (<code>i := 1, j := n</code>; <code>m := ⌊(i + j)/2⌋</code>; <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>) to <code>3, 6, 9, 12, 15, 18, 21, 25</code> with <code>x = 14</code>. After the <strong>second split</strong>, what is the sublist to be considered?<br>
    A. <code>15, 18</code> &nbsp;&nbsp; B. <code>12, 15, 18</code> &nbsp;&nbsp; C. <code>15</code> &nbsp;&nbsp; D. <code>18, 21</code><br>
    <strong>Answer: A (<code>15, 18</code>).</strong> Split 1: <code>i = 1, j = 8 ⇒ m = 4, a<sub>4</sub> = 12</code>; since <code>14 &gt; 12</code>, <code>i = 5, j = 8</code> → <code>[15, 18, 21, 25]</code>. Split 2: <code>m = ⌊(5 + 8)/2⌋ = 6, a<sub>6</sub> = 18</code>; since <code>14 ≤ 18</code>, <code>j = 6</code> → <code>[15, 18]</code>. <em>Why the tempting distractors fail:</em> <strong>B</strong> forgot <code>+ 1</code> on <code>i := m + 1</code> in Split 1 (keeping <code>i = 4, j = 8</code>, then Split 2 sets <code>m = 6 ⇒ j = 6</code>, yielding <code>[12, 15, 18]</code>); <strong>C</strong> wrongly used <code>j := m − 1</code> (LeetCode style, dropping <code>18</code>).</li>

  <li><strong>[PT2 · Negative Modulo &amp; Modular Power]</strong> Under Rosen's convention, let <code>a = −85 mod 13</code> and <code>b = 2<sup>25</sup> mod 13</code>. What is <code>a + b</code>?<br>
    A. <code>−5</code> &nbsp;&nbsp; B. <code>7</code> &nbsp;&nbsp; C. <code>13</code> &nbsp;&nbsp; D. <code>8</code><br>
    <strong>Answer: D (<code>8</code>).</strong> <code>−85 = 13 · (−7) + 6 ⇒ a = 6</code>. For <code>b</code>, <code>2<sup>6</sup> = 64 ≡ −1 (mod 13) ⇒ 2<sup>12</sup> ≡ 1 (mod 13)</code>, so <code>2<sup>25</sup> = (2<sup>12</sup>)<sup>2</sup> · 2 ≡ 2 (mod 13) ⇒ b = 2</code>. Sum: <code>6 + 2 = 8</code>. <em>Why the tempting distractors fail:</em> <strong>A</strong> used C/Java negative remainder <code>a = −7</code> (giving <code>−7 + 2 = −5</code>); <strong>B</strong> forgot the leftover factor of <code>2</code> in <code>2<sup>25</sup></code> and got <code>b = 1</code>.</li>

  <li><strong>[PT3 · Special Graphs &amp; Adjacency Matrix]</strong> For the wheel graph <code>W<sub>6</sub></code>, what are the number of vertices, number of edges, and number of <code>1</code>s in its adjacency matrix, respectively?<br>
    A. <code>6, 12, 24</code> &nbsp;&nbsp; B. <code>7, 12, 12</code> &nbsp;&nbsp; C. <code>7, 12, 24</code> &nbsp;&nbsp; D. <code>7, 15, 30</code><br>
    <strong>Answer: C (<code>7, 12, 24</code>).</strong> <code>W<sub>6</sub></code> adds one hub vertex to cycle <code>C<sub>6</sub></code>: <code>6 + 1 = 7</code> vertices, <code>6 + 6 = 12</code> edges, and since the undirected adjacency matrix records each edge twice (<code>A[u][v] = A[v][u] = 1</code>), it has <code>2 · 12 = 24</code> ones. <em>Why the tempting distractors fail:</em> <strong>A</strong> forgets the center hub vertex (says 6 vertices); <strong>B</strong> forgets symmetry and counts only <code>|E| = 12</code> ones.</li>

  <li><strong>[PT3 · Full <code>m</code>-ary Tree &amp; Postfix Evaluation]</strong> A full <code>5</code>-ary tree has <code>41</code> leaves. How many internal vertices <code>i</code> does it have, and what is the value of the postfix expression <code>9 3 − 2 * 4 2 ↑ −</code>?<br>
    A. <code>i = 10</code> and <code>4</code> &nbsp;&nbsp; B. <code>i = 10</code> and <code>−4</code> &nbsp;&nbsp; C. <code>i = 8</code> and <code>−4</code> &nbsp;&nbsp; D. <code>i = 8</code> and <code>4</code><br>
    <strong>Answer: B (<code>i = 10</code> and <code>−4</code>).</strong> From <code>l = (m − 1)i + 1</code>: <code>41 = 4i + 1 ⇒ i = 10</code>. Postfix: <code>9 − 3 = 6</code>; <code>6 * 2 = 12</code>; <code>4<sup>2</sup> = 16</code>; <code>12 − 16 = −4</code>. <em>Why the tempting distractors fail:</em> <strong>A</strong> reversed the final subtraction (<code>16 − 12 = 4</code>); <strong>C</strong> wrongly plugged 41 into <code>n = 5i + 1 ⇒ i = 8</code> (confusing leaves with total vertices).</li>
</ol>

<p><strong>Rapid self-checks before hitting Submit:</strong> (1) Remainder check: <code>a mod d</code> MUST satisfy <code>0 ≤ r &lt; d</code>. (2) Degree-sum check: total sum of degrees in an undirected graph MUST be even, and max simple degree <code>≤ n − 1</code>. (3) Tree edge check: any tree on <code>n</code> vertices has <code>n − 1</code> edges. (4) Huffman sanity check: <code>1 ≤ ABL ≤ ⌈log<sub>2</sub> k⌉</code> for <code>k ≥ 2</code> symbols, and high-frequency symbols must NEVER have longer codes than low-frequency symbols.</p>

<pre><code class="language-python">import itertools
import math

def imp(a, b):
    return (not a) or b

# Verify Q1..Q6 answers and distractors
rows = list(itertools.product([True, False], repeat=2))
target_q1 = [not imp(p, not q) for p, q in rows]
opts_q1 = {
    "A (~p -&gt; q)": [imp(not p, q) for p, q in rows],
    "B (p and q)": [p and q for p, q in rows],
    "C (~p and q)": [(not p) and q for p, q in rows],
    "D (p -&gt; q)": [imp(p, q) for p, q in rows],
}
print("Q1:", {k: (v == target_q1) for k, v in opts_q1.items()})

A = {1, 2, 2, 3}
B = {"a", "b", "c", "d", "d"}
print(f"Q2: |A|={len(A)}, |B|={len(B)}, |P(A)|={2 ** len(A)}, 1-to-1 A-&gt;B={math.perm(len(B), len(A))}")
print(f"    Traps: dupA |P(A)|={2 ** 4}, allFuncs={len(B) ** len(A)}, dupB P(5,3)={math.perm(5, 3)}")

arr = [3, 6, 9, 12, 15, 18, 21, 25]
i, j, splits = 1, len(arr), []
while i &lt; j:
    m = (i + j) // 2
    if 14 &gt; arr[m - 1]:
        i = m + 1
    else:
        j = m
    splits.append((m, arr[i - 1 : j]))
# Trap B (forgot +1 at split 1: i = m = 4) and Trap C (LeetCode j = m - 1 at split 2)
m1_b = (1 + len(arr)) // 2
m2_b = (m1_b + len(arr)) // 2
trap_no_plus1 = arr[m1_b - 1 : m2_b]
trap_lc = arr[5 - 1 : ((5 + 8) // 2) - 1]
print(f"Q3: split 1 = {splits[0][1]}, split 2 = {splits[1][1]}, split 3 = {splits[2][1]}")
print(f"    Traps: forgot +1 (i=m) -&gt; {trap_no_plus1}, LeetCode j=m-1 -&gt; {trap_lc}")

a, b = (-85) % 13, pow(2, 25, 13)
c_java_a = -85 - int(-85 / 13) * 13
print(f"Q4: a = {a}, b = {b}, a + b = {a + b}")
print(f"    Traps: C/Java a = {c_java_a} -&gt; {c_java_a + b}, 2^25 mod 13 if wrong = {a + 1}")

print(f"Q5: W_6 -&gt; vertices={6 + 1}, edges={2 * 6}, ones in adj matrix={2 * 2 * 6}")

tokens = ["9", "3", "-", "2", "*", "4", "2", "^", "-"]
st = []
for tok in tokens:
    if tok.isdigit():
        st.append(int(tok))
    else:
        r_op, l_op = st.pop(), st.pop()
        st.append(l_op - r_op if tok == "-" else l_op * r_op if tok == "*" else l_op ** r_op)
print(f"Q6: internal i = {(41 - 1) // (5 - 1)}, postfix value = {st[0]}")
print(f"    Traps: reversed minus = {-st[0]}, wrong i = {(41 - 1) // 5}")</code></pre>
<div class="out">Q1: {'A (~p -&gt; q)': False, 'B (p and q)': True, 'C (~p and q)': False, 'D (p -&gt; q)': False}
Q2: |A|=3, |B|=4, |P(A)|=8, 1-to-1 A-&gt;B=24
    Traps: dupA |P(A)|=16, allFuncs=64, dupB P(5,3)=60
Q3: split 1 = [15, 18, 21, 25], split 2 = [15, 18], split 3 = [15]
    Traps: forgot +1 (i=m) -&gt; [12, 15, 18], LeetCode j=m-1 -&gt; [15]
Q4: a = 6, b = 2, a + b = 8
    Traps: C/Java a = -7 -&gt; -5, 2^25 mod 13 if wrong = 7
Q5: W_6 -&gt; vertices=7, edges=12, ones in adj matrix=24
Q6: internal i = 10, postfix value = -4
    Traps: reversed minus = 4, wrong i = 8</div>

<h3>How teams use this on the job</h3>
<p>Every single trap you dodge on a 30-minute Progress Test shows up as a real production bug in Node.js, Java/Spring Boot, and PostgreSQL:</p>
<ul>
  <li><strong>Authorization &amp; De Morgan bugs (PT1 → Security):</strong> A real-world attacker exploits sloppy negation in Express/Spring Security middleware. Suppose an admin route should block anyone who is <em>not</em> an admin OR whose account is suspended: <code>if (!(isAdmin &amp;&amp; !isSuspended))</code>. A developer who misapplies De Morgan and writes <code>if (!isAdmin &amp;&amp; isSuspended)</code> accidentally lets a non-admin with an active account straight through! Testing the 4 rows of a short truth table catches privilege-escalation bugs before code review. (For Python conditional pitfalls, see <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python Lesson 1.3</a>.)</li>
  <li><strong>Negative <code>%</code> across Node.js/Java vs. Python (PT2 → Ring Buffers &amp; Sharding):</strong> In JavaScript and Java, <code>-1 % 5</code> evaluates to <code>-1</code>, which throws <code>ArrayIndexOutOfBoundsException</code> in Java or returns <code>undefined</code> in Node.js when indexing a circular buffer or hash shard! Production Java/TS code explicitly writes <code>((x % m) + m) % m</code> — literally implementing Rosen's Division Algorithm <code>0 ≤ r &lt; m</code>! Meanwhile, RSA public-key encryption (Rivest, Shamir, Adleman, 1977) runs fast modular exponentiation under the hood of HTTPS (deep dive: <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography Lesson 5.2</a>).</li>
  <li><strong>Graphs, Compression &amp; ASTs (PT3 → Systems &amp; DSA):</strong> Routing services run Dijkstra's algorithm (1959) on weighted road/network graphs (deep dive: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview Lesson 7.4</a>); gzip/zip/PNG compress HTTP responses using Huffman prefix coding inside DEFLATE (RFC 1951, 1996); and ESLint/TypeScript/Spring expression parsers walk Abstract Syntax Trees via preorder/postorder traversals (see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">DSA Interview Lesson 5.1</a> and <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>). For timed online assessments (OA) in tech recruiting, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">DSA Interview Lesson 10.4</a> builds directly on the exact time-budget discipline you practice here.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Simplify <code>!(user.isVerified &amp;&amp; (!user.isBanned || user.isAdmin))</code> without changing its behavior — and prove your rewrite is equivalent."</strong><br>
    <em>Concise answer:</em> Rewrite as <code>!user.isVerified || (user.isBanned &amp;&amp; !user.isAdmin)</code>. Prove equivalence in two algebraic steps using De Morgan's laws and double negation: let <code>V = isVerified</code>, <code>B = isBanned</code>, <code>A = isAdmin</code>; step 1 applies <code>¬(X ∧ Y) ≡ ¬X ∨ ¬Y</code> to get <code>¬(V ∧ (¬B ∨ A)) ≡ ¬V ∨ ¬(¬B ∨ A)</code>, and step 2 applies <code>¬(¬C ∨ D) ≡ C ∧ ¬D</code> to get <code>¬V ∨ (B ∧ ¬A)</code>. As an 8-row truth-table sanity check on <code>(V, B, A)</code>, the inner allow condition <code>V ∧ (¬B ∨ A)</code> is true (meaning both blocking expressions return <code>false</code>) on exactly 3 combinations — <code>(T, F, F)</code>, <code>(T, F, T)</code>, and <code>(T, T, T)</code> — and both return <code>true</code> (block) on the other 5 rows.</li>
  <li><strong>"Why does <code>arr[(i - 1) % n]</code> work in Python to step backward around a ring buffer, yet crash in Java?"</strong><br>
    <em>Concise answer:</em> Python's <code>%</code> follows mathematical Euclidean/Rosen remainder (<code>0 ≤ r &lt; n</code> for <code>n &gt; 0</code>), so <code>(-1) % 5 == 4</code>. Java and JavaScript truncate division toward zero, giving <code>(-1) % 5 == -1</code>, so we must normalize with <code>((i - 1) % n + n) % n</code> (or <code>Math.floorMod(i - 1, n)</code> in Java).</li>
  <li><strong>"When do you pick Dijkstra vs. BFS vs. Kruskal/Prim on a graph problem?"</strong><br>
    <em>Concise answer:</em> Use <strong>BFS</strong> for shortest paths (minimum hop count) on <em>unweighted</em> graphs; use <strong>Dijkstra</strong> for single-source shortest paths on graphs with <em>non-negative</em> edge weights; use <strong>Prim or Kruskal</strong> when you want a Minimum Spanning Tree minimizing the <em>total</em> edge cost connecting all vertices (not shortest paths from one source).</li>
</ol>

<h3>★ Going further (outside the FLM syllabus — not tested on PT)</h3>
<p><em>Note: The shortcuts below go slightly beyond the minimum FLM Progress Test syllabus and are NOT required for exams, but they are super-fast verification tricks when checking your work.</em></p>
<ul>
  <li><strong>Fermat's Little Theorem for Huge Modular Powers:</strong> Whenever modulus <code>p</code> is prime and <code>gcd(a, p) = 1</code>, <code>a<sup>p−1</sup> ≡ 1 (mod p)</code> (covered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-5-giai-dong-du">Lesson 4.5</a>). That immediately reduces any huge exponent <code>e</code> to <code>e mod (p − 1)</code> — turning <code>3<sup>53</sup> mod 17</code> into <code>3<sup>5</sup> mod 17</code> in five seconds!</li>
  <li><strong>Boundary Plug-In Check for Closed-Form Formulas:</strong> Whenever a PT question asks for a general formula in terms of <code>n</code> (like the number of edges in <code>G&#39;</code>, the sum of the first <code>n</code> even integers, or the number of leaves in a full <code>m</code>-ary tree with <code>v</code> vertices), plug in the smallest valid example (e.g., <code>n = 2</code> or a single root with <code>m = 2</code> children, so <code>v = 3, l = 2</code>). Almost every wrong distractor explodes immediately on that tiny plug-in!</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Timed Mini-PT Drill (6 questions — set a 12-minute timer on your phone and solve ALL 6 on paper BEFORE running Python!):</strong></p>
  <ol>
    <li><strong>[PT1 · Negation]</strong> Write the logical negation of <code>−2 ≤ x &lt; 5</code> using <code>or</code> with the exact strict/non-strict inequality signs.</li>
    <li><strong>[PT1 · Counting]</strong> How many positive integers from <code>1</code> to <code>240</code> (inclusive) are divisible by <code>6</code> or <code>8</code>? (Watch out for <code>lcm(6, 8)</code>!)</li>
    <li><strong>[PT2 · Modular Arithmetic]</strong> Compute <code>4<sup>35</sup> mod 11</code> and <code>−97 mod 11</code> (Rosen convention), then find their sum.</li>
    <li><strong>[PT2 · Greedy Trap]</strong> Use Greedy Change-Making to make <code>43</code> cents using ONLY quarters (25¢), dimes (10¢), and pennies (1¢) — notice there are NO nickels! How many coins are used?</li>
    <li><strong>[PT3 · Huffman ABL]</strong> Find the average number of bits per character for a Huffman code on <code>A: 0.45, B: 0.25, C: 0.15, D: 0.10, E: 0.05</code> using the internal-node sum shortcut.</li>
    <li><strong>[PT3 · Prefix Stack]</strong> Compute the value of the prefix expression <code>− * + 4 2 5 ↑ 3 2</code> using a right-to-left stack table.</li>
  </ol>
  <p><strong>Verify on your computer:</strong> Save the verifier script below as <code>mini_pt_check.py</code> and run <code>python3 mini_pt_check.py</code> (or <code>py mini_pt_check.py</code>).</p>
  <p><strong>Done when:</strong> You finished all 6 questions on paper within 12 minutes and matched all 6 verified outputs: <strong>(1) <code>x &lt; −2 or x ≥ 5</code></strong>, <strong>(2) <code>60</code></strong>, <strong>(3) <code>1 + 2 = 3</code></strong>, <strong>(4) <code>10</code> coins</strong>, <strong>(5) <code>2.0000</code> bits/char</strong>, and <strong>(6) <code>21</code></strong>.</p>
</div>
<pre><code class="language-python">import heapq
import math

# P1: Negation of (-2 &lt;= x &lt; 5) on integer sample -5..8
lhs = [x for x in range(-5, 9) if not (-2 &lt;= x &lt; 5)]
rhs = [x for x in range(-5, 9) if (x &lt; -2) or (x &gt;= 5)]
print(f"P1: negation of (-2 &lt;= x &lt; 5) matches (x &lt; -2 or x &gt;= 5): {lhs == rhs}")

# P2: Divisible by 6 or 8 in 1..240
p2_formula = 240 // 6 + 240 // 8 - 240 // math.lcm(6, 8)
p2_brute = sum(1 for x in range(1, 241) if x % 6 == 0 or x % 8 == 0)
print(f"P2: divisible by 6 or 8 in 1..240 -&gt; formula={p2_formula}, brute={p2_brute}")

# P3: 4^35 mod 11 and (-97) mod 11
p3_pow = pow(4, 35, 11)
p3_neg = (-97) % 11
print(f"P3: 4^35 mod 11 = {p3_pow}, -97 mod 11 = {p3_neg}, sum = {p3_pow + p3_neg}")

# P4: Greedy Change-Making for 43 cents using 25c, 10c, 1c (no 5c!)
rem = 43
q = rem // 25; rem %= 25
d = rem // 10; rem %= 10
p = rem
print(f"P4: 43 cents (25c, 10c, 1c) -&gt; {q}*25 + {d}*10 + {p}*1 = {q + d + p} coins")

# P5: Huffman ABL for A:0.45, B:0.25, C:0.15, D:0.10, E:0.05
freqs = {"A": 0.45, "B": 0.25, "C": 0.15, "D": 0.10, "E": 0.05}
heap = [(w, i, k) for i, (k, w) in enumerate(sorted(freqs.items()))]
heapq.heapify(heap)
uid = len(heap)
internals = []
while len(heap) &gt; 1:
    w1, _, k1 = heapq.heappop(heap)
    w2, _, k2 = heapq.heappop(heap)
    w = round(w1 + w2, 6)
    internals.append(w)
    heapq.heappush(heap, (w, uid, f"({k1}+{k2})"))
    uid += 1
print(f"P5: Huffman internal weights = {internals}, ABL = {sum(internals):.4f}")

# P6: Prefix evaluation "- * + 4 2 5 ^ 3 2"
pre = ["-", "*", "+", "4", "2", "5", "^", "3", "2"]
st = []
for tok in reversed(pre):
    if tok.isdigit():
        st.append(int(tok))
    else:
        a = st.pop()
        b = st.pop()
        if tok == "+": st.append(a + b)
        elif tok == "-": st.append(a - b)
        elif tok == "*": st.append(a * b)
        elif tok == "^": st.append(a ** b)
print(f"P6: prefix '- * + 4 2 5 ^ 3 2' = {st[0]}")</code></pre>
<div class="out">P1: negation of (-2 &lt;= x &lt; 5) matches (x &lt; -2 or x &gt;= 5): True
P2: divisible by 6 or 8 in 1..240 -&gt; formula=60, brute=60
P3: 4^35 mod 11 = 1, -97 mod 11 = 2, sum = 3
P4: 43 cents (25c, 10c, 1c) -&gt; 1*25 + 1*10 + 8*1 = 10 coins
P5: Huffman internal weights = [0.15, 0.3, 0.55, 1.0], ABL = 2.0000
P6: prefix '- * + 4 2 5 ^ 3 2' = 21</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Contrapositive (<code>¬q → ¬p</code>)</span><span class="v">The ONLY conditional transformation logically equivalent to <code>p → q</code>; used constantly to spot valid Modus Tollens arguments.</span></div>
  <div class="kv"><span class="k">Short truth table</span><span class="v">Rapidly testing a single falsifying assignment (<code>T → F</code>) instead of writing all <code>2<sup>n</sup></code> rows.</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion</span><span class="v"><code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>; prevents double-counting overlap using <code>lcm(a, b)</code> for divisibility problems.</span></div>
  <div class="kv"><span class="k">Rosen Division Algorithm</span><span class="v"><code>a = dq + r</code> with strictly non-negative remainder <code>0 ≤ r &lt; d</code> — even when <code>a &lt; 0</code>.</span></div>
  <div class="kv"><span class="k">Fast Modular Exponentiation</span><span class="v">Computing <code>a<sup>e</sup> mod m</code> in <code>O(log e)</code> steps via repeated squaring along the binary bits of <code>e</code>.</span></div>
  <div class="kv"><span class="k">Settled set <code>S</code> (Dijkstra)</span><span class="v">Vertices whose shortest-path distance from the source is permanently locked in; each step settles the smallest unsettled label.</span></div>
  <div class="kv"><span class="k">Average Bit Length (ABL)</span><span class="v">Expected bits per symbol in a Huffman code: <code>Σ p<sub>k</sub> · l<sub>k</sub></code>, equal to the sum of all merged internal node weights.</span></div>
  <div class="kv"><span class="k">Prefix / Postfix Notation</span><span class="v">Parenthesis-free arithmetic from preorder/postorder expression-tree traversals, evaluated via a stack (right-to-left for prefix, left-to-right for postfix).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Know the 3 blocks and the early-counting twist:</strong> PT1 (Session 18, 10%) = Logic + Sets/Functions/Sequences + <strong>Basic Counting (6.2)</strong>; PT2 (Session 38, 10%) = Algorithms/Big-O + Number Theory + Induction/Recursion/Recurrences; PT3 (Session 60, 10%) = Graphs + Trees.</li>
  <li><strong>Run the 3-pass clock (30 minutes total):</strong> Pass 1 (min 0–10) harvests instant wins; Pass 2 (min 10–24) executes structured scratch-paper tables; Pass 3 (min 24–30) tackles the 1–2 hardest items and runs a sanity audit leaving zero blanks (ask your instructor whether wrong guesses incur a penalty).</li>
  <li><strong>Trigger keywords unlock 7 core playbooks + 2 PT2/PT3 extensions:</strong> short truth tables, contrapositive/Modus Tollens, <code>lcm</code> inclusion–exclusion, binary modular squaring, tabular Dijkstra, Huffman internal-node sums, and prefix/postfix stack tables — plus Big-O/Master Theorem/1-based traces and Euler–Hamilton/Prim–Kruskal/isomorphism invariants.</li>
  <li><strong>Guard against the 10 high-frequency traps:</strong> Converse vs. Contrapositive, <code>¬(p → q) ≡ p ∧ ¬q</code>, duplicate set elements, <code>g ∘ f</code> order, negative <code>mod</code>, missing nickels in Greedy, Rosen's <code>j := m</code> in Binary Search, <code>W<sub>n</sub></code> having <code>n + 1</code> vertices, <code>2|E|</code> ones in adjacency matrices, and stack operand order.</li>
  <li><strong>Always verify with a 5-second sanity check:</strong> remainder in <code>[0, d − 1]</code>, even degree sum, <code>n − 1</code> tree edges, and plug-in boundary checks on general formulas.</li>
  <li><strong>Next step:</strong> Practice real timed sets in the Exam Room (<code>PT</code> mode) and then study <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2</a> to scale up from 15 questions / 30 minutes to the 50-question / 60-minute Final Exam.</li>
</ul>

<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice MAD101 Progress Tests in the Exam Room</span><span class="lc-sub">Timed 15-question / 30-minute PT1, PT2, and PT3 sets modeled after real FPTU exam banks.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 9.2 — How to take the MAD101 Final Exam (50 questions in 60 minutes)</span><span class="lc-sub">Scale your strategy to 70 seconds per question, cross-chapter traps, and multi-select FE tactics.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Go deeper: DSA Interview Lesson 10.4 — Timed Online Assessments (OA)</span><span class="lc-sub">Apply the same pass-based time management and rapid verification discipline to real coding OAs.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — itertools</span><span class="lc-sub">Official docs for product, permutations, and combinations used to verify truth tables and counting problems.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets covering proofs, modular arithmetic, counting, and graphs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 9 · Bài 9.1 · Ôn thi — Progress Test (PT1, PT2, PT3 · Buổi 18, 38, 60)</span>
<h2>Cách làm bài Progress Test MAD101: 15 câu trong 30 phút</h2>
<p class="lead">Trong suốt 60 buổi học MAD101 tại FPT University, ba bài <strong>Progress Test (kiểm tra tiến độ)</strong> chiếm tới <strong>30% tổng điểm môn</strong> — mỗi bài gồm 15 câu trắc nghiệm làm trong 30 phút, thi ngay sau buổi cuối của từng chặng (<strong>Buổi 18, Buổi 38 và Buổi 60</strong>). Tính trung bình bạn có đúng <strong>2 phút cho mỗi câu</strong>. Sinh viên rất ít khi mất điểm Progress Test vì "chưa từng học phần đó"; phần lớn mất điểm vì sa lầy 5–6 phút vào một bảng chạy tay dài, đọc nhầm từ khoá tiếng Anh kiểu <em>"only if"</em> (chỉ khi) hay <em>"not divisible by"</em> (không chia hết cho), hoặc sập bẫy giáo trình như phép <code>mod</code> số âm hay quên đồ thị bánh xe <code>W<sub>n</sub></code> có <code>n + 1</code> đỉnh. Bài học này vẽ rõ bản đồ phạm vi <strong>PT1, PT2, PT3</strong> (đối chiếu syllabus FLM với ngân hàng đề thật), đưa ra chiến lược chia 3 lượt trong 30 phút, trang bị bộ <strong>7 mẫu cốt lõi (kèm 2 mẫu mở rộng PT2/PT3)</strong> "nhận diện từ khoá → giải nhanh" cùng <strong>10 bẫy hay mất điểm nhất</strong>, và giải tay từng bước <strong>7 ví dụ mẫu</strong> — mỗi dạng cốt lõi một ví dụ — tất cả đều kiểm chứng từng dòng bằng Python.</p>

<div class="callout ok"><strong>Vị trí trong Chương 9:</strong> Bài này (<strong>9.1</strong>) tập trung trọn vẹn cho ba bài <strong>Progress Test</strong> (15 câu / 30 phút thi theo từng chặng trong kỳ). Để ôn <strong>Final Exam — Thi cuối kỳ</strong> (50 câu / 60 phút, ~70 giây/câu, phủ mọi chương cùng lúc), hãy học tiếp <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2</a> sau khi nắm vững bộ chiến lược dưới đây.</div>

<h3>1. PT1, PT2, PT3 thi những phần nào? (Đối chiếu Syllabus FLM &amp; Đề thật)</h3>
<p>Theo syllabus chính thức MAD101 trên FLM (quyết định 932/QĐ-ĐHFPT, 60 buổi học), điểm môn chia làm bốn cột: <strong>3 Progress Test (30%)</strong>, <strong>2 Assignment — bài tập lớn (20%)</strong>, <strong>1 Programming Assignment — bài lập trình (10%)</strong>, và <strong>Final Exam — thi cuối kỳ (40%)</strong>. Điều kiện qua môn: mọi cột điểm phải <code>&gt; 0</code>, điểm thi cuối kỳ <code>≥ 4.0</code>, điểm tổng kết <code>≥ 5.0</code>, và điểm danh dự lớp <code>≥ 80%</code> số buổi (xem lại lộ trình đầy đủ ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a>). Ăn chắc 8–9 điểm ở 3 bài PT giúp bạn tạo lớp đệm cực kỳ an toàn trước khi bước vào phòng thi FE.</p>

<p>Điểm lệch thứ tự quan trọng nhất cần nhớ trong MAD101 là <strong>Progress Test 1 có chứa phần Đếm cơ bản (FLM 5.1 / Rosen 6.1)</strong> — phần này nằm ở Chương 6 trên mục lục web! Đừng đợi học xong Chương 3–5 mới mở Chương 6: bạn phải học <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a> (và đọc thêm <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Bài 6.3</a>) <strong>ngay trước Buổi 18</strong>.</p>

<table>
  <thead>
    <tr>
      <th>Bài thi &amp; Thời điểm</th>
      <th>Phạm vi FLM chính thức &amp; CLO</th>
      <th>Mục Rosen &amp; Bài trên web</th>
      <th>Các dạng câu xuất hiện dày trong đề PT / ngân hàng đề thật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PT1</strong><br>Buổi 18<br>(15 câu / 30′ · 10%)</td>
      <td><strong>LO1, LO2, LO6</strong><br>FLM 1.1–1.5 (Logic)<br>FLM 2.1–2.4 (Tập hợp, Hàm, Dãy)<br>FLM 5.1 (Đếm cơ bản)</td>
      <td>Rosen 1.1–1.6, 2.1–2.4, 6.1<br>Web: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">2.6</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a></td>
      <td>Dịch câu tiếng Anh ↔ logic mệnh đề &amp; lượng từ · tương đương logic &amp; phủ định <code>p → q</code> / bất đẳng thức · phân biệt lập luận hợp lệ vs nguỵ biện · lực lượng tập có phần tử trùng, tập luỹ thừa <code>P(A)</code>, chuỗi bit · kiểm đơn/toàn/song ánh, hàm ngược, <code>g ∘ f</code>, sàn/trần · tổng đôi <code>ΣΣ</code> · đếm quy tắc nhân/cộng/bao hàm–loại trừ &amp; đếm hàm đơn ánh.</td>
    </tr>
    <tr>
      <td><strong>PT2</strong><br>Buổi 38<br>(15 câu / 30′ · 10%)</td>
      <td><strong>LO3, LO4, LO5, LO6</strong><br>FLM 3.1–3.3 (Thuật toán &amp; Big-O)<br>FLM 3.4–3.6 (Số học)<br>FLM 4.1–4.4 (Quy nạp &amp; Đệ quy)<br>FLM 7.1, 7.3 (Hệ thức truy hồi)</td>
      <td>Rosen 3.1–3.3, 4.1–4.3, 4.5–4.6, 5.1–5.4, 8.1, 8.3<br>Web: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-6-ung-dung-dong-du">4.6</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">6.4</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a></td>
      <td>Chạy tay mã giả Rosen (đổi tiền tham lam Greedy Change-Making, Tìm kiếm nhị phân sau lần chia thứ 2/3, Sắp xếp chèn sau vòng <code>i</code>, đọc mã giả tìm vị trí cuối của phần tử nhỏ nhất) · ước lượng Big-O / Big-Θ chặt &amp; tìm số nguyên <code>n</code> nhỏ nhất cho <code>O(x<sup>n</sup>)</code> · đổi &amp; cộng cơ số <code>b</code> · <code>mod</code> số âm, đếm số phép chia Euclid, luỹ thừa mô-đun nhanh, số giả ngẫu nhiên LCG, mã Caesar/Affine · quy nạp, hàm/tập đệ quy, truy hồi chia để trị.</td>
    </tr>
    <tr>
      <td><strong>PT3</strong><br>Buổi 60<br>(15 câu / 30′ · 10%)</td>
      <td><strong>LO7, LO8</strong><br>FLM 9.1–9.6 (Đồ thị)<br>FLM 10.1–10.5 (Cây)</td>
      <td>Rosen 10.1–10.6, 11.1–11.5<br>Web: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">7.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.7</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-2-cay-m-phan">8.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a></td>
      <td>Định lý bắt tay <code>Σ deg(v) = 2|E|</code> &amp; kiểm dãy bậc đơn đồ thị · đồ thị bù <code>G&#39;</code> · đồ thị đặc biệt <code>K<sub>n</sub>, C<sub>n</sub>, W<sub>n</sub>, Q<sub>n</sub>, K<sub>m,n</sub></code> (kiểm lưỡng phân, số số 1/số 0 trong ma trận kề) · bất biến đẳng cấu đồ thị · Euler vs Hamilton · chạy bảng Dijkstra (độ dài ngắn nhất &amp; đỉnh thứ <code>k</code> được chọn) · đếm cây <code>m</code>-phân đầy đủ · mã tiền tố &amp; độ dài trung bình bit Huffman · duyệt cây &amp; tính ký pháp tiền/hậu tố bằng ngăn xếp · cây khung DFS/BFS &amp; Prim/Kruskal MST.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Lưu ý khi đối chiếu với ngân hàng đề luyện tập thật:</strong> Theo syllabus FLM, PT1 gồm Logic + Tập hợp/Hàm/Dãy + Đếm cơ bản, PT2 gồm Thuật toán/Độ phức tạp + Số học + Quy nạp/Đệ quy + Truy hồi, và PT3 gồm Đồ thị + Cây. Tuy nhiên, khi bạn vào Phòng thi (<code>/exam?course=MAD101&amp;kind=PT</code>) xem các bộ đề PT cũ của các lớp trước, đôi khi giảng viên dồn nhiều câu vào một cụm trọng tâm (ví dụ một bộ PT2 tập trung dày vào chạy tay mã giả và Big-O, hay một bộ PT3 dồn nhiều câu vào bậc đỉnh, đồ thị bù, lưỡng phân và đẳng cấu) hoặc pha thêm 1–2 câu sát ranh giới (chẳng hạn một câu đổi cơ số hay đếm độ phức tạp vòng lặp đơn trong bộ PT1). Luôn hỏi lại giảng viên lớp mình buổi chốt kiến thức trước ngày thi 2 ngày — và để ý có cả dạng câu <strong>chọn nhiều đáp án</strong> (<em>"Choose all the right answers"</em>).</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">PT1 · Buổi 18</span><span class="lz-v"><strong>Cụm Ngôn ngữ &amp; Đếm:</strong> Logic (1.3–1.7) + Tập hợp, Hàm &amp; Tổng (2.3–2.6) + Đếm cơ bản (6.2). Cảnh giác câu tiếng Anh có lượng từ, tập hợp có phần tử trùng và bao hàm–loại trừ.</span></div>
  <div class="lz-layer"><span class="lz-k">PT2 · Buổi 38</span><span class="lz-v"><strong>Cụm Thuật toán &amp; Số học:</strong> Thuật toán &amp; Big-O (3.2–3.4) + Số học (4.2–4.6) + Quy nạp, Đệ quy &amp; Truy hồi (5.2–5.5, 6.4–6.5). Cảnh giác chỉ số mảng bắt đầu từ 1 trong mã giả Rosen và phép <code>mod</code> số âm.</span></div>
  <div class="lz-layer"><span class="lz-k">PT3 · Buổi 60</span><span class="lz-v"><strong>Cụm Đồ thị &amp; Cây:</strong> Đồ thị (7.2–7.7) + Cây (8.2–8.6). Cảnh giác số đỉnh <code>W<sub>n</sub></code>, số chữ số 1 bằng <code>2|E|</code> trong ma trận kề, phá hoà Dijkstra, ABL của Huffman và thứ tự toán hạng trong ngăn xếp.</span></div>
</div>

<h3>2. Chiến lược 30 phút chia 3 lượt — làm chủ tốc độ 2 phút/câu</h3>
<p><strong>Trực giác — vì sao làm tuần tự từ Câu 1 đến Câu 15 rất dễ "cháy giờ":</strong> Đề Progress Test MAD101 <em>không</em> sắp xếp câu từ dễ đến khó. Câu 4 có thể là bài kiểm tra đẳng cấu đồ thị 9 đỉnh hoặc chạy tay bảng Dijkstra 6 vòng tốn tới 5 phút, trong khi Câu 13 chỉ hỏi số lá của cây 4-phân đầy đủ làm trong 20 giây. Mọi câu đều có trọng số bằng nhau (<code>1 / 15</code> tổng điểm). Cố đấm ăn xôi 6 phút ở Câu 4 khiến bạn cuống lên ở Câu 11–15 và tính nhầm cộng trừ mất oan 3–4 câu dễ.</p>

<p><strong>Liên tưởng đời thường (đi OJT / trực hệ thống ở FPT Software):</strong> Khi kỹ sư backend trực ca deploy thấy 15 cảnh báo nổ cùng lúc, không ai cắm đầu debug 20 phút vào cảnh báo số 1 trong lúc 10 cảnh báo kiểm tra cấu hình đơn giản chưa ai xử lý. Họ phân loại (triage) theo từng lượt: chốt gọn việc xử lý nhanh trước, chạy quy trình đo đạc cho ca trung bình, rồi mới dồn thời gian cuối cho ca hóc búa nhất — và không bao giờ bỏ quên cảnh báo nào.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lượt 1 (Phút 0 → 10)</span><span class="lz-t">Gom chắc câu "ăn ngay" (30–60 giây/câu)</span><span class="lz-d">Quét một mạch cả 15 câu. Chốt ngay các câu nhận diện công thức/từ khoá (phủ định, <code>|P(A)|</code>, Big-O đa thức, định lý bắt tay, kiểm mã tiền tố, <code>n = mi + 1</code>). Câu nào cần kẻ bảng nhiều dòng hoặc đọc 15 giây chưa thông thì <strong>đánh dấu cờ rồi bỏ qua ngay</strong>. Mục tiêu: cầm chắc 7–9 câu sạch sẽ.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 2 (Phút 10 → 24)</span><span class="lz-t">Kẻ bảng nháp theo khuôn (2–3 phút/câu)</span><span class="lz-d">Quay lại xử lý các câu tính tay có quy trình rõ ràng: luỹ thừa mô-đun, chạy tay Binary Search / Insertion Sort, bao hàm–loại trừ, bảng Dijkstra, ghép Huffman, ngăn xếp tiền/hậu tố, Prim/Kruskal. Dùng đúng <strong>khuôn bảng cố định</strong> (Mục 3) để không bao giờ cộng nhầm dòng.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 3 (Phút 24 → 30)</span><span class="lz-t">Chốt 1–2 câu dài + Tự kiểm ngược</span><span class="lz-d">Xử lý nốt 1–2 câu nặng nhất (ví dụ tìm bất biến đẳng cấu hay câu chọn nhiều đáp án). Hai phút cuối luôn rà 3 điểm: (1) không để trống câu nào (trắc nghiệm máy chấm; hỏi giảng viên xem có trừ điểm sai không), (2) câu <em>"Choose all"</em> đã tích đủ mọi ý đúng chưa, (3) gặp <em>"None of the other choices is correct"</em> thì kiểm phép tính lại 1 lượt trước khi chốt.</span></div>
</div>

<p><strong>"Nếu… thì sao?":</strong> Nếu đồng hồ đã chạm phút 25 mà bạn vẫn còn 2 câu đánh dấu chưa giải xong thì sao? Tuyệt đối không dồn trọn 5 phút cuối cho 1 câu duy nhất! Chia 2 phút mỗi câu để <strong>loại trừ nhanh</strong>: thử một giá trị nhỏ (như <code>n = 2</code>, <code>p = T, q = F</code>, hay tính chẵn/lẻ của tổng bậc) để gạch bỏ 2–3 phương án vô lý, chọn phương án mạnh nhất còn lại, và giữ 60 giây cuối soát lại toàn bộ phiếu nộp bài.</p>

<h3>3. Bộ 7 quy trình cốt lõi (+ 2 mẫu mở rộng PT2/PT3): "Nhận diện từ khoá → Giải nhanh"</h3>
<p>Vì đề thi MAD101 viết bằng tiếng Anh, mỗi dạng bài đều mang các <strong>từ khoá tín hiệu (trigger keywords)</strong> đặc trưng. Các mẫu <strong>1–7</strong> dưới đây là 7 quy trình cốt lõi theo đề cương được giải tay chi tiết và kiểm chứng bằng Python ở mục Ví dụ ngay sau đây; Mẫu <strong>8–9</strong> bổ sung tóm tắt giải nhanh cho các dạng hay xuất hiện còn lại của PT2/PT3 (Big-O, truy hồi chia để trị, chạy tay mã giả, Euler–Hamilton, Prim–Kruskal và bất biến đẳng cấu).</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>PT</th>
      <th>Từ khoá tiếng Anh báo hiệu trong đề</th>
      <th>Cách giải nhanh trên giấy nháp (30 giây–2 phút)</th>
      <th>Bài học gốc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1</strong></td>
      <td>PT1</td>
      <td><em>"equivalent to"</em> (tương đương), <em>"tautology"</em> (hằng đúng), <em>"contradiction"</em> (mâu thuẫn), <em>"truth table"</em> (bảng chân trị)</td>
      <td><strong>Bảng chân trị rút gọn:</strong> Thử ép phép kéo theo <code>A → B</code> thành Sai bằng <code>A = T, B = F</code>. Khi so các mệnh đề <code>(i), (ii)</code>, chỉ cần thử 1–2 bộ giá trị làm chúng khác nhau thay vì kẻ đủ 8 dòng.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">1.4</a></td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td>PT1</td>
      <td><em>"contrapositive"</em> (phản đảo), <em>"negation of"</em> (phủ định của), <em>"only if"</em> (chỉ khi), <em>"unless"</em> (trừ khi), <em>"valid argument"</em> (lập luận hợp lệ), <em>"is it reasonable to conclude"</em></td>
      <td><strong>Phản đảo &amp; Quy tắc suy diễn:</strong> Đổi <code>p → q</code> sang <code>¬q → ¬p</code> (tương đương); phủ định <code>p → q</code> là <code>p ∧ ¬q</code>. Phân tách rạch ròi Modus Ponens / Modus Tollens (đúng) với Khẳng định hậu kiện / Phủ định tiền kiện (nguỵ biện).</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7</a></td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td>PT1</td>
      <td><em>"how many"</em> (có bao nhiêu), <em>"divisible by a or b"</em> (chia hết cho a hoặc b), <em>"at least one"</em> (ít nhất một), <em>"not divisible by both"</em>, <em>"one-to-one functions"</em> (hàm đơn ánh)</td>
      <td><strong>Bao hàm–loại trừ &amp; Đếm đơn ánh:</strong> Dùng <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> với bội chung nhỏ nhất <code>lcm(a, b)</code> (KHÔNG nhân thẳng <code>a·b</code>!). Hàm đơn ánh từ <code>m</code> vào <code>n</code> phần tử bằng <code>P(n, m)</code> nếu <code>m ≤ n</code>, ngược lại bằng <code>0</code>. Luôn loại phần tử trùng trong tập trước!</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">6.3</a></td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td>PT2</td>
      <td><em>"find a<sup>e</sup> mod m"</em>, <em>"−a mod m"</em>, <em>"binary/ternary/hex expansion"</em> (khai triển cơ số), <em>"how many divisions"</em> (Euclid)</td>
      <td><strong>Luỹ thừa mô-đun nhanh:</strong> Đổi số mũ <code>e</code> sang nhị phân và bình phương lấy dư theo từng bit (Rosen 4.2 Thuật toán 5), hoặc soi chu kỳ nhỏ <code>a<sup>k</sup> ≡ ±1 (mod m)</code>. Với số âm, cộng thêm bội của <code>m</code> cho tới khi <code>0 ≤ r &lt; m</code>.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-3-co-so-luy-thua-mod">4.3</a></td>
    </tr>
    <tr>
      <td><strong>5</strong></td>
      <td>PT3</td>
      <td><em>"shortest path from A to Z"</em> (đường đi ngắn nhất), <em>"k-th vertex chosen by Dijkstra"</em> (đỉnh thứ k được chọn), <em>"length of shortest path"</em></td>
      <td><strong>Dijkstra kẻ bảng:</strong> Kẻ lưới gọn mỗi cột là một đỉnh. Mỗi dòng khoanh tròn đỉnh chưa chốt có nhãn nhỏ nhất (hoà thì theo chữ cái), rồi chỉ cập nhật hàng xóm chưa chốt.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.7</a></td>
    </tr>
    <tr>
      <td><strong>6</strong></td>
      <td>PT3</td>
      <td><em>"Huffman coding"</em> (mã Huffman), <em>"average number of bits"</em> (số bit trung bình), <em>"prefix code"</em> (mã tiền tố), <em>"decode"</em> (giải mã)</td>
      <td><strong>Mẹo nút trong cho Huffman:</strong> Liên tục gộp 2 tần số nhỏ nhất và ghi lại mọi tổng vừa gộp. Độ dài trung bình bit (ABL) bằng đúng <strong>tổng tất cả các nút trong vừa gộp</strong>!</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-3-ung-dung-cay">8.3</a></td>
    </tr>
    <tr>
      <td><strong>7</strong></td>
      <td>PT3</td>
      <td><em>"preorder / inorder / postorder"</em> (tiền/trung/hậu thứ tự), <em>"prefix / postfix notation"</em> (ký pháp tiền/hậu tố), <em>"compute the value of"</em></td>
      <td><strong>Mẹo đường viền &amp; Bảng ngăn xếp:</strong> Đi vòng quanh cây (trái = tiền, dưới = trung, phải = hậu). Tính hậu tố từ trái sang phải (pop <code>b</code> rồi <code>a</code> → <code>a op b</code>) và tiền tố từ phải sang trái (pop <code>a</code> rồi <code>b</code> → <code>a op b</code>).</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-4-duyet-cay-ky-phap">8.4</a></td>
    </tr>
    <tr>
      <td><strong>8</strong></td>
      <td>PT2 (mở rộng)</td>
      <td><em>"smallest integer n for O(x<sup>n</sup>)"</em> (số nguyên <code>n</code> nhỏ nhất), <em>"Big-O / Big-Θ"</em>, <em>"f(n) = a·f(n/b) + c·n<sup>d</sup>"</em>, <em>"Binary Search / Insertion Sort / Greedy after step k"</em></td>
      <td><strong>Big-O, Định lý thợ &amp; Chạy tay 1-based:</strong> Giữ duy nhất hạng tử trội nhất (<code>(log x)<sup>k</sup></code> tăng chậm hơn <code>x<sup>ε</sup></code> với mọi <code>ε &gt; 0</code>, nên <code>(log x)<sup>k</sup></code> là <code>O(x<sup>1</sup>)</code>, KHÔNG phải <code>O(x<sup>0</sup>)</code>!). Với chia để trị, so <code>a</code> với <code>b<sup>d</sup></code> (<code>&lt; ⇒ O(n<sup>d</sup>)</code>, <code>= ⇒ O(n<sup>d</sup> log n)</code>, <code>&gt; ⇒ O(n<sup>log<sub>b</sub> a</sup>)</code>). Khi chạy tay mã giả Rosen, luôn đánh chỉ số từ 1, giữ <code>j := m</code> trong Binary Search và đọc kỹ danh sách mệnh giá xu trong Greedy.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">3.3</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a></td>
    </tr>
    <tr>
      <td><strong>9</strong></td>
      <td>PT3 (mở rộng)</td>
      <td><em>"Euler circuit / path"</em> (chu trình/đường đi Euler), <em>"Hamilton circuit"</em>, <em>"Prim / Kruskal"</em>, <em>"k-th edge added"</em> (cạnh thứ k được chọn), <em>"isomorphic graphs"</em> (đẳng cấu)</td>
      <td><strong>Euler–Hamilton, MST &amp; Bất biến:</strong> Với đồ thị vô hướng liên thông, có chu trình Euler ⇔ <strong>0</strong> đỉnh bậc lẻ; có đường đi Euler (không khép kín) ⇔ đúng <strong>2</strong> đỉnh bậc lẻ. Với cây khung nhỏ nhất (MST): <strong>Kruskal</strong> xếp mọi cạnh tăng dần rồi bỏ cạnh tạo chu trình; <strong>Prim</strong> mở rộng một cây từ đỉnh gốc chọn cạnh băng qua rẻ nhất (hoà theo chữ cái); dừng ở <code>n − 1</code> cạnh. Kiểm đẳng cấu bằng bất biến trước: <code>|V|</code>, <code>|E|</code>, dãy bậc và số chu trình ngắn <code>C<sub>3</sub>/C<sub>4</sub></code>.</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-4-bieu-dien-dang-cau">7.4</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-6-euler-hamilton">7.6</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a></td>
    </tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>Ví dụ mini cho Mẫu mở rộng 8 &amp; 9 (luyện nhanh 30 giây trên giấy nháp):</strong></p>
  <ul>
    <li><strong>Mẫu 8 (Big-O &amp; Định lý thợ):</strong> (a) Tìm số nguyên <code>n</code> nhỏ nhất để <code>f(x) = (x<sup>2</sup> + 5x)·log<sub>2</sub> x + (log<sub>2</sub> x)<sup>4</sup></code> là <code>O(x<sup>n</sup>)</code>. Hạng tử trội nhất là <code>x<sup>2</sup>·log<sub>2</sub> x</code>; vì <code>log<sub>2</sub> x → ∞</code> nên KHÔNG thể là <code>O(x<sup>2</sup>)</code>, còn <code>log<sub>2</sub> x = O(x)</code> cho <code>O(x<sup>3</sup>)</code> ⇒ <strong><code>n = 3</code></strong>. (b) Giải <code>f(n) = 4·f(n/2) + 3n</code>: đọc <code>a = 4, b = 2, d = 1</code>, so <code>a = 4 &gt; b<sup>d</sup> = 2</code> ⇒ <strong><code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code></strong>.</li>
    <li><strong>Mẫu 9 (Euler &amp; Kruskal MST):</strong> (a) Đơn đồ thị liên thông có dãy bậc <code>(4, 4, 3, 3, 2)</code>. Đếm thấy đúng <strong>2</strong> đỉnh bậc lẻ (hai đỉnh bậc 3) ⇒ <strong>không có chu trình Euler</strong>, nhưng <strong>có đường đi Euler</strong>. (b) Trên <code>{A, B, C, D}</code> với các cạnh đã xếp tăng dần <code>AB(1), BC(2), AC(3), CD(4), AD(5)</code>, Kruskal chọn <code>AB(1)</code>, <code>BC(2)</code>, <strong>bỏ <code>AC(3)</code></strong> (tạo chu trình <code>A–B–C–A</code>), rồi chọn <code>CD(4)</code> là đủ <code>n − 1 = 3</code> cạnh ⇒ cạnh thứ 3 được thêm là <strong><code>CD</code></strong>, tổng trọng số MST = <code>1 + 2 + 4 =</code> <strong><code>7</code></strong>.</li>
  </ul>
  <p><em>Ghi chú phạm vi:</em> 7 ví dụ tính tay đầy đủ bên dưới luyện sâu 7 mẫu cốt lõi theo đúng đề cương bài 9.1; các dạng còn lại của PT2/PT3 (quy nạp, đệ quy, chia để trị, đẳng cấu, Euler/Hamilton, Prim/Kruskal) xem chi tiết tại các bài <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">6.4</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-6-euler-hamilton">7.6</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a>.</p>
</div>

<p>Dưới đây là ba khối công thức xương sống cần nắm chắc trước khi vào từng bài Progress Test — kèm giải nghĩa từng ký hiệu bằng lời và điều kiện áp dụng cụ thể:</p>

<div class="formula"><span class="lbl">Công thức cốt lõi PT1 — Logic, Tương đương &amp; Đếm (Rosen 1.1, 1.3, 2.1, 6.1, 6.3)</span><strong>Kéo theo &amp; Phản đảo:</strong> <code>p → q ≡ ¬p ∨ q ≡ ¬q → ¬p</code> &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Phủ định:</strong> <code>¬(p → q) ≡ p ∧ ¬q</code><br>
<strong>Kích thước tập luỹ thừa:</strong> <code>|P(A)| = 2<sup>|A|</sup></code> &nbsp;&nbsp;(sau khi đã bỏ phần tử trùng trong <code>A</code>!)<br>
<strong>Bao hàm–loại trừ (2 tập):</strong> <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> &nbsp;&nbsp;(bội của <code>a</code> hoặc <code>b</code> trong <code>1..N</code>: <code>⌊N/a⌋ + ⌊N/b⌋ − ⌊N/lcm(a, b)⌋</code>)<br>
<strong>Số hàm đơn ánh (<code>m = |miền|</code>, <code>n = |đối miền|</code>):</strong> <code>P(n, m) = n! / (n − m)!</code> nếu <code>m ≤ n</code>, và <strong><code>0</code></strong> nếu <code>m &gt; n</code>.<br>
<strong>Điều kiện áp dụng:</strong> Bao hàm–loại trừ dùng cho mọi tập hữu hạn; <code>P(n, m)</code> đòi hỏi miền và đối miền hữu hạn đã lọc sạch phần tử trùng.</div>

<div class="formula"><span class="lbl">Công thức cốt lõi PT2 — Thuật toán chia, Luỹ thừa mô-đun, Big-O &amp; Định lý thợ (Rosen 3.2, 4.1, 4.2, 8.3)</span><strong>Thuật toán chia (Rosen 4.1):</strong> Với mọi số nguyên <code>a</code> và số chia dương <code>d &gt; 0</code>, tồn tại duy nhất <code>q, r</code> sao cho<br>
<code>a = d · q + r</code> &nbsp;&nbsp;và&nbsp;&nbsp; <strong><code>0 ≤ r &lt; d</code></strong> &nbsp;&nbsp;⇒&nbsp;&nbsp; <code>a div d = q = ⌊a / d⌋</code>, &nbsp;<code>a mod d = r</code>.<br>
<strong>Luỹ thừa mô-đun nhanh (Rosen 4.2):</strong> Viết <code>e = (b<sub>k−1</sub> … b<sub>1</sub> b<sub>0</sub>)<sub>2</sub></code>; đặt <code>x := 1, power := a mod m</code>; với <code>i = 0 .. k − 1</code>: nếu <code>b<sub>i</sub> = 1</code> thì <code>x := (x · power) mod m</code>; rồi <code>power := (power · power) mod m</code>.<br>
<strong>Thứ tự tốc độ tăng (Rosen 3.2):</strong> <code>1 &lt; log n &lt; √n &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; n<sup>3</sup> &lt; 2<sup>n</sup> &lt; n!</code><br>
<strong>Định lý thợ (Rosen 8.3):</strong> Với <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> (<code>a ≥ 1, b &gt; 1, c &gt; 0, d ≥ 0</code>): <code>O(n<sup>d</sup>)</code> nếu <code>a &lt; b<sup>d</sup></code>; <code>O(n<sup>d</sup> log n)</code> nếu <code>a = b<sup>d</sup></code>; <code>O(n<sup>log<sub>b</sub> a</sup>)</code> nếu <code>a &gt; b<sup>d</sup></code>.<br>
<strong>Điều kiện áp dụng:</strong> Thuật toán chia đòi hỏi <code>d &gt; 0</code>; số dư <code>r</code> KHÔNG BAO GIỜ âm trong Rosen. Luỹ thừa mô-đun chạy được cho mọi <code>a, e ≥ 0, m ≥ 2</code>.</div>

<div class="formula"><span class="lbl">Công thức cốt lõi PT3 — Bắt tay, Euler/MST, Cây m-phân đầy đủ &amp; Huffman ABL (Rosen 10.2, 10.5, 11.1, 11.2, 11.5)</span><strong>Định lý bắt tay (Rosen 10.2):</strong> <code>Σ<sub>v ∈ V</sub> deg(v) = 2|E|</code> &nbsp;(đồ thị vô hướng ⇒ số đỉnh bậc lẻ luôn là số chẵn).<br>
<strong>Đồ thị bù <code>G&#39;</code> của đơn đồ thị:</strong> <code>|E(G&#39;)| = n(n − 1) / 2 − |E(G)|</code> &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Số số 1 trong ma trận kề đơn đồ thị vô hướng:</strong> <code>2|E|</code>.<br>
<strong>Euler &amp; Cây khung nhỏ nhất (Rosen 10.5, 11.5):</strong> Đồ thị vô hướng liên thông có chu trình Euler ⇔ <code>0</code> đỉnh bậc lẻ; đường đi Euler (không khép kín) ⇔ <code>2</code> đỉnh bậc lẻ; mọi MST trên <code>n</code> đỉnh có đúng <code>n − 1</code> cạnh.<br>
<strong>Cây <code>m</code>-phân đầy đủ (Rosen 11.1):</strong> <code>n = m · i + 1</code>, &nbsp;<code>l = (m − 1) · i + 1</code>, &nbsp;<code>n = i + l</code>, &nbsp;<code>|E| = n − 1</code>.<br>
<strong>Độ dài trung bình bit Huffman (Rosen 11.2):</strong> <code>ABL = Σ<sub>k</sub> p<sub>k</sub> · l<sub>k</sub> = Σ (tổng trọng số mọi nút trong vừa gộp)</code>.<br>
<strong>Điều kiện áp dụng:</strong> <code>n = m·i + 1</code> CHỈ đúng cho cây <code>m</code>-phân <strong>đầy đủ (full)</strong> — mọi đỉnh trong có đúng <code>m</code> con. Dijkstra yêu cầu mọi trọng số cạnh <strong>không âm</strong> (<code>w(e) ≥ 0</code>).</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>Σ</code> (Xích-ma — Sigma)</span><span class="v">Đọc là "xích-ma", nghĩa là cộng hết tất cả các hạng tử trong phạm vi ghi ở dưới/trên, ví dụ <code>Σ<sub>v ∈ V</sub> deg(v)</code> là cộng bậc của mọi đỉnh.</span></div>
  <div class="kv"><span class="k"><code>⌊x⌋</code> &amp; <code>⌈x⌉</code> (Sàn &amp; Trần)</span><span class="v">Sàn (floor) làm tròn xuống số nguyên <code>≤ x</code>; trần (ceiling) làm tròn lên số nguyên <code>≥ x</code>. Cẩn thận số âm: <code>⌊−3.2⌋ = −4</code>, KHÔNG phải <code>−3</code>!</span></div>
  <div class="kv"><span class="k"><code>lcm(a, b)</code> (Bội chung nhỏ nhất)</span><span class="v">Viết tắt của Least Common Multiple, tính bằng <code>(a · b) / gcd(a, b)</code>. Bắt buộc dùng trong bao hàm–loại trừ khi <code>gcd(a, b) &gt; 1</code>.</span></div>
  <div class="kv"><span class="k"><code>P(n, m)</code> (Chỉnh hợp)</span><span class="v">Số cách chọn có thứ tự <code>m</code> phần tử từ <code>n</code> phần tử khác nhau: <code>n(n − 1)…(n − m + 1)</code> — chính là số hàm đơn ánh từ tập <code>m</code> phần tử vào tập <code>n</code> phần tử.</span></div>
  <div class="kv"><span class="k"><code>n, i, l, m</code> (Cây <code>m</code>-phân)</span><span class="v"><code>n</code> = tổng số đỉnh, <code>i</code> = số đỉnh trong (internal vertices), <code>l</code> = số lá (leaves), <code>m</code> = số con của mỗi đỉnh trong.</span></div>
  <div class="kv"><span class="k"><code>ABL</code> (Average Bit Length)</span><span class="v">Độ dài trung bình mã Huffman: trung bình có trọng số <code>Σ p<sub>k</sub> · l<sub>k</sub></code>, đơn vị là bit/ký tự.</span></div>
</div>

<div class="note-ct"><strong>Bối cảnh cuongthai.com (số giả định):</strong> Giả sử backend của <code>cuongthai.com</code> chạy một báo cáo thống kê trên <code>300</code> câu hỏi ôn tập (số giả định): có <code>75</code> câu gắn nhãn "Logic", <code>50</code> câu gắn nhãn "Tập hợp" và <code>25</code> câu gắn cả hai nhãn. Tính số câu không bị đếm trùng chính là công thức bao hàm–loại trừ của PT1 (<code>75 + 50 − 25 = 100</code>), còn lúc nén log bài thi bằng gzip (chuẩn DEFLATE theo RFC 1951) thì hệ thống dùng đúng toán mã tiền tố Huffman của PT3!</div>

<p><strong>Trực giác — vì sao mẹo cộng nút trong của Huffman luôn đúng?</strong> Mỗi lần bạn gộp hai cây con vào một nút cha mới có trọng số <code>w<sub>cha</sub></code>, mọi chiếc lá nằm trong hai cây con đó đều bị đẩy <strong>sâu thêm 1 tầng</strong> — tức mỗi lá nhận thêm <code>+1</code> bit vào mã của mình! Vì tổng xác suất <code>p<sub>k</sub></code> của tất cả các lá trong cây con đó chính bằng <code>w<sub>cha</sub></code>, nên khi bạn cộng hết mọi <code>w<sub>cha</sub></code> của các nút trong, mỗi lá <code>k</code> sẽ được cộng đúng số lần bằng số tổ tiên phía trên nó — tức đúng bằng độ dài mã <code>l<sub>k</sub></code>! Đó là lý do <code>Σ w<sub>nút trong</sub> = Σ p<sub>k</sub> · l<sub>k</sub></code> luôn khớp 100%, giúp bạn ra đáp số trong 30 giây mà không cần vẽ nhãn 0/1 trên cây nếu đề chỉ hỏi độ dài trung bình bit.</p>

<p><strong>"Nếu… thì sao?":</strong> Nếu đề bài Huffman cho số lần xuất hiện nguyên như <code>40, 20, 16, 15, 9</code> (tổng bằng <code>100</code> thay vì <code>1.0</code>) thì sao? Mẹo vẫn đúng y hệt: cộng hết trọng số các nút trong vừa gộp (<code>24 + 36 + 60 + 100 = 220</code> là tổng số bit nén cả chuỗi 100 ký tự), rồi chia cho tổng tần số <code>100</code> sẽ ra ngay <code>2.2000</code> bit/ký tự!</p>

<h3>4. 10 bẫy hay mất điểm nhất trong Progress Test (kèm ví dụ nhỏ)</h3>
<p>Khi rà soát các đề PT và FE thật của MAD101, phương án nhiễu (đáp án sai) hầu như không bao giờ là số bịa ngẫu nhiên — chúng là <em>kết quả đúng y xì của một lỗi sai quen thuộc</em>. Nắm lòng 10 bẫy sau để nhìn thấy là tránh ngay:</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>PT</th>
      <th>Tên bẫy</th>
      <th>Thói quen sai</th>
      <th>Quy tắc đúng + Ví dụ nhỏ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1</strong></td>
      <td>PT1</td>
      <td><strong>Nhầm Đảo/Nghịch với Phản đảo</strong></td>
      <td>Tưởng <code>p → q ≡ q → p</code> (Converse) hoặc <code>¬p → ¬q</code> (Inverse)</td>
      <td>Chỉ có <strong>Phản đảo (Contrapositive)</strong> <code>¬q → ¬p</code> mới tương đương <code>p → q</code>. "Trời mưa thì sân ướt" KHÔNG suy ra "sân ướt thì trời mưa" (có thể do tưới cây!).</td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td>PT1</td>
      <td><strong>Phủ định sai <code>p → q</code> &amp; khoảng bất đẳng thức</strong></td>
      <td>Viết <code>¬(p → q)</code> thành <code>¬p → ¬q</code>, hoặc phủ định <code>−3 &lt; x ≤ 6</code> thành <code>x ≤ −3 or x ≥ 6</code></td>
      <td><code>¬(p → q) ≡ p ∧ ¬q</code> (phép <code>VÀ</code>, không còn mũi tên!). Phủ định <code>−3 &lt; x ≤ 6</code> phải đảo cả dấu bằng: <strong><code>x ≤ −3 or x &gt; 6</code></strong>.</td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td>PT1</td>
      <td><strong>Quên lọc phần tử trùng &amp; quên <code>∅</code></strong></td>
      <td>Đếm <code>|{1, 2, 2, 3, 3, 4}| = 6</code> hoặc liệt kê <code>P(A)</code> thiếu tập rỗng <code>∅</code></td>
      <td>Tập hợp bỏ trùng: <code>|A| = 4 ⇒ |P(A)| = 2<sup>4</sup> = 16</code>. Và <code>∅</code> LUÔN là phần tử của <code>P(A)</code>.</td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td>PT1</td>
      <td><strong>Đổi nhầm <code>→</code>/<code>∧</code> sau lượng từ &amp; đảo <code>g ∘ f</code></strong></td>
      <td>Viết <code>∀x (P(x) ∧ Q(x))</code> cho "mọi P đều Q", hoặc tính <code>(g ∘ f)(x)</code> thành <code>f(g(x))</code></td>
      <td>Đi cặp chuẩn: <strong><code>∀</code> đi với <code>→</code></strong>, <strong><code>∃</code> đi với <code>∧</code></strong>. Hàm hợp tính từ phải sang trái: <strong><code>(g ∘ f)(x) = g(f(x))</code></strong>!</td>
    </tr>
    <tr>
      <td><strong>5</strong></td>
      <td>PT1</td>
      <td><strong>Dùng <code>a · b</code> thay vì <code>lcm(a, b)</code> &amp; quên đơn ánh bằng <code>0</code></strong></td>
      <td>Trừ <code>⌊300 / 24⌋</code> cho bài "chia hết cho 4 hoặc 6", hoặc bấm <code>5!</code> cho đơn ánh từ 5 vào 4 phần tử</td>
      <td>Bắt buộc dùng <strong><code>lcm(4, 6) = 12</code></strong>. Khi <code>|miền| &gt; |đối miền|</code>, số hàm đơn ánh bằng <strong><code>0</code></strong> (nguyên lý chuồng bồ câu).</td>
    </tr>
    <tr>
      <td><strong>6</strong></td>
      <td>PT2</td>
      <td><strong>Phép <code>mod</code> số âm (C/Java vs Rosen)</strong></td>
      <td>Tính <code>−152 mod 29 = −7</code> (theo kiểu toán tử <code>%</code> của C/Java)</td>
      <td>Rosen bắt buộc <strong><code>0 ≤ r &lt; d</code></strong>: <code>−152 = 29 · (−6) + 22 ⇒ −152 mod 29 = 22</code> (khớp toán tử <code>%</code> của Python).</td>
    </tr>
    <tr>
      <td><strong>7</strong></td>
      <td>PT2</td>
      <td><strong>Đọc sót mệnh giá xu &amp; chỉ số 1-based trong Binary Search Rosen</strong></td>
      <td>Tự ý dùng xu 5¢ (nickel) khi đề CHỈ cho 25¢, 10¢, 1¢; hoặc gán <code>j := m − 1</code> khi chạy Binary Search Rosen</td>
      <td>Đọc kỹ danh sách mệnh giá! Trong Binary Search Rosen 3.1: <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code> — nó <strong>giữ lại <code>a<sub>m</sub></code></strong> ở nửa trái!</td>
    </tr>
    <tr>
      <td><strong>8</strong></td>
      <td>PT2</td>
      <td><strong>Big-O chứa logarit &amp; số mũ âm</strong></td>
      <td>Nghĩ <code>(log x)<sup>2</sup></code> là <code>O(1) = O(x<sup>0</sup>)</code>, hoặc không rút gọn <code>log(x<sup>3</sup>) = 3 log x = Θ(log x)</code></td>
      <td><code>(log x)<sup>2</sup> → ∞</code> nên KHÔNG thể là <code>O(x<sup>0</sup>)</code>; số nguyên <code>n</code> nhỏ nhất để là <code>O(x<sup>n</sup>)</code> phải là <strong><code>n = 1</code></strong>. Còn <code>(x<sup>5</sup> log x)/(x<sup>7</sup> + 1)</code> cỡ <code>x<sup>−2</sup> log x = O(x<sup>−1</sup>)</code> ⇒ <code>n = −1</code>.</td>
    </tr>
    <tr>
      <td><strong>9</strong></td>
      <td>PT3</td>
      <td><strong>Quên đỉnh tâm của <code>W<sub>n</sub></code> &amp; thiếu hệ số 2 ở ma trận kề</strong></td>
      <td>Tưởng <code>W<sub>6</sub></code> có 6 đỉnh hoặc ma trận kề chỉ có <code>|E|</code> chữ số 1</td>
      <td>Bánh xe <code>W<sub>n</sub></code> có <strong><code>n + 1</code></strong> đỉnh và <code>2n</code> cạnh. Ma trận kề đơn đồ thị vô hướng đối xứng nên có đúng <strong><code>2|E|</code></strong> chữ số 1.</td>
    </tr>
    <tr>
      <td><strong>10</strong></td>
      <td>PT3</td>
      <td><strong>Đảo thứ tự phép trừ/luỹ thừa trong ngăn xếp &amp; nhầm <code>n</code> với <code>l</code></strong></td>
      <td>Tính hậu tố <code>9 3 −</code> thành <code>3 − 9 = −6</code>, hoặc thay số lá vào <code>n = mi + 1</code></td>
      <td>Hậu tố pop <code>b</code> rồi <code>a</code> → <strong><code>a − b</code></strong>. Tiền tố (quét phải→trái) pop <code>a</code> rồi <code>b</code> → <strong><code>a − b</code></strong>. Cho lá phải dùng <strong><code>l = (m − 1)i + 1</code></strong>!</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cặp đôi "mất đồng nickel 5¢" và "<code>j := m</code> của Binary Search Rosen" trên PT2!</strong> Xem kỹ đề PT2 thật: có câu cho đủ 4 loại xu quarter (25¢), dime (10¢), nickel (5¢), penny (1¢), nhưng ngay trong <em>cùng một đề</em> lại có câu âm thầm bỏ đồng 5¢, chỉ cho 25¢, 10¢, 1¢! Đổi 34¢ mà không có xu 5¢ thì tham lam lấy <code>1 × 25 + 0 × 10 + 9 × 1 = 10</code> đồng xu (không phải 6!). Bên cạnh đó, mã giả Binary Search của Rosen viết <code>else j := m</code> (KHÔNG phải <code>j := m − 1</code> như code LeetCode quen tay), nên khi <code>x ≤ a<sub>m</sub></code>, phần tử <code>a<sub>m</sub></code> VẪN nằm trong dãy con mới! Luôn chạy đúng theo đoạn mã giả in trong khung đề thay vì chạy bằng trí nhớ.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn vội <code>"None of the other choices is correct"</code> (hoặc quá sợ nên né nó)!</strong> Trong đề thi MAD101, phương án <em>"Không có phương án nào đúng"</em> THẬT SỰ là đáp án đúng ở khá nhiều câu (ví dụ cả 3 đồ thị cho đều không có chu trình Hamilton, hay danh sách kề cố tình thiếu đúng 1 đỉnh kề của đỉnh bậc 4). Hãy giữ tâm lý bình tĩnh: kiểm lại phép tính bằng một cách phụ (thử biên hoặc đếm lại bậc) — nếu kết quả vẫn không trùng A–D thì cứ mạnh dạn chọn nó.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Dưới đây là <strong>7 ví dụ tính tay đầy đủ</strong> — tương ứng đúng 7 mẫu cốt lõi (Mẫu 1–7) ở Mục 3, đi theo thứ tự từ PT1 đến PT3 với độ khó ngang đề thi thật (còn các bài luyện sâu cho Mẫu mở rộng 8–9 như Big-O, quy nạp, truy hồi, Euler/Hamilton và Prim/Kruskal xem tại các bài 3.2–3.4, 5.2–5.5, 6.4–6.5, 7.6 và 8.6). Hãy đọc kỹ từ khoá tiếng Anh trước, tự theo từng bước trên giấy nháp rồi xem phần Python kiểm chứng ngay dưới mỗi ví dụ.</p>

<h4>Ví dụ 1 (PT1 · Mẫu 1 — Bảng chân trị rút gọn &amp; Kiểm hằng đúng · Rosen 1.1–1.3)</h4>
<p><strong>Đề bài:</strong> (a) Trong hai mệnh đề sau, mệnh đề nào tương đương logic (<em>logically equivalent</em>) với <code>p → (q ∧ r)</code>: <code>(i) (p → q) ∧ (p → r)</code> hay <code>(ii) (p → q) ∨ (q → r)</code>? (b) Kiểm tra xem dạng lập luận nào là hằng đúng (<em>tautology</em>): <code>[(p → q) ∧ (q → r)] → (p → r)</code> hay <code>[(p → q) ∧ q] → p</code>.</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"logically equivalent"</em>, <em>"tautology"</em> → dùng <strong>Bảng chân trị rút gọn</strong> (cố tìm 1 dòng làm <code>A → B</code> nhận <code>F</code> kiểu <code>T → F</code>).</p>
<p><strong>Giải tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a) — Tìm phản ví dụ nhanh:</strong> Cho vế đích <code>p → (q ∧ r)</code> nhận <code>F</code>. Để làm vậy cần <code>p = T</code> và <code>q ∧ r = F</code>. Thử ngay <code>p = T, q = T, r = F</code>:
    <br>• Biểu thức đích: <code>T → (T ∧ F) = T → F = F</code>.
    <br>• Kiểm tra <code>(ii)</code>: <code>(T → T) ∨ (T → F) = T ∨ F = T ≠ F</code>! Loại ngay <code>(ii)</code> trong 10 giây!
    <br>• Kiểm tra <code>(i)</code> bằng luật tương đương (Rosen 1.3): <code>p → (q ∧ r) ≡ ¬p ∨ (q ∧ r) ≡ (¬p ∨ q) ∧ (¬p ∨ r) ≡ (p → q) ∧ (p → r)</code>. Khớp toàn bộ 8 dòng!
    <br>Kết luận (a): <strong>Chỉ có <code>(i)</code> tương đương logic với <code>p → (q ∧ r)</code>.</strong></li>
  <li><strong>Phần (b) — Ép <code>T → F</code>:</strong>
    <br>• Với <code>[(p → q) ∧ (q → r)] → (p → r)</code>: muốn kết luận <code>p → r</code> bằng <code>F</code> thì BẮT BUỘC <code>p = T, r = F</code>. Khi đó để giả thiết <code>(T → q) ∧ (q → F)</code> bằng <code>T</code> thì <code>T → q</code> ép <code>q = T</code>, còn <code>q → F</code> lại ép <code>q = F</code> — mâu thuẫn! Không có dòng nào làm sai ⇒ <strong>Là hằng đúng (hợp lệ — Tam đoạn luận giả định / Hypothetical Syllogism)</strong>.
    <br>• Với <code>[(p → q) ∧ q] → p</code>: ép kết luận <code>p = F</code>. Để giả thiết bằng <code>T</code>, chọn <code>q = T</code> thì <code>(F → T) ∧ T = T</code> — trơn tru! Phản ví dụ <strong><code>p = F, q = T</code></strong> cho <code>T → F = F</code> ⇒ <strong>KHÔNG phải hằng đúng (nguỵ biện khẳng định hậu kiện)</strong>.</li>
</ol>
<pre><code class="language-python">import itertools

def imp(a, b):
    return (not a) or b

# Phan A: So sanh p -&gt; (q and r) voi (i) (p-&gt;q) and (p-&gt;r) va (ii) (p-&gt;q) or (q-&gt;r)
print("=== Part A: Equivalence check ===")
print("p | q | r | target | (i) | (ii)")
eq_i, eq_ii = True, True
ce_ii = None
for p, q, r in itertools.product([True, False], repeat=3):
    target = imp(p, q and r)
    expr_i = imp(p, q) and imp(p, r)
    expr_ii = imp(p, q) or imp(q, r)
    if target != expr_i:
        eq_i = False
    if target != expr_ii:
        eq_ii = False
        if ce_ii is None:
            ce_ii = (p, q, r, target, expr_ii)
    b = lambda v: "T" if v else "F"
    print(f"{b(p)} | {b(q)} | {b(r)} |   {b(target)}    |  {b(expr_i)}  |  {b(expr_ii)}")

print(f"Equivalent to (i): {eq_i}")
print(f"Equivalent to (ii): {eq_ii}")
print(f"First counterexample for (ii): p={ce_ii[0]}, q={ce_ii[1]}, r={ce_ii[2]} -&gt; target={ce_ii[3]}, (ii)={ce_ii[4]}")

# Phan B: Kiem tra hang dung (tautology) cho 2 lap luan
print("=== Part B: Tautology / fallacy check ===")
taut_hs = True
ce_fallacy = None
for p, q, r in itertools.product([True, False], repeat=3):
    hs = imp(imp(p, q) and imp(q, r), imp(p, r))
    if not hs:
        taut_hs = False
for p, q in itertools.product([True, False], repeat=2):
    fallacy = imp(imp(p, q) and q, p)
    if not fallacy and ce_fallacy is None:
        ce_fallacy = (p, q)

print(f"Hypothetical Syllogism tautology: {taut_hs}")
print(f"Affirming Consequent tautology: {ce_fallacy is None}")
print(f"Counterexample (T -&gt; F): p={ce_fallacy[0]}, q={ce_fallacy[1]}")</code></pre>
<div class="out">=== Part A: Equivalence check ===
p | q | r | target | (i) | (ii)
T | T | T |   T    |  T  |  T
T | T | F |   F    |  F  |  T
T | F | T |   F    |  F  |  T
T | F | F |   F    |  F  |  T
F | T | T |   T    |  T  |  T
F | T | F |   T    |  T  |  T
F | F | T |   T    |  T  |  T
F | F | F |   T    |  T  |  T
Equivalent to (i): True
Equivalent to (ii): False
First counterexample for (ii): p=True, q=True, r=False -&gt; target=False, (ii)=True
=== Part B: Tautology / fallacy check ===
Hypothetical Syllogism tautology: True
Affirming Consequent tautology: False
Counterexample (T -&gt; F): p=False, q=True</div>

<h4>Ví dụ 2 (PT1 · Mẫu 2 — Phản đảo, Phủ định kéo theo &amp; Quy tắc suy diễn · Rosen 1.1, 1.6)</h4>
<p><strong>Đề bài:</strong> (a) Cho mệnh đề <code>p → q</code> ("Nếu bạn làm xong lab thì bạn qua PT1"), chỉ rõ dạng nào tương đương với <code>p → q</code> và viết phủ định <code>¬(p → q)</code>. (b) Tiền đề 1 (<em>Premise 1</em>): "Mọi sinh viên nộp bài đúng hạn đều được chấm điểm" (<code>∀x (O(x) → G(x))</code>). Tiền đề 2: "Minh không được chấm điểm" (<code>¬G(Minh)</code>). Tiền đề 3: "Lan được chấm điểm" (<code>G(Lan)</code>). Kết luận 1 (<em>Conclusion 1</em>): "Minh không nộp bài đúng hạn." Kết luận 2: "Lan đã nộp bài đúng hạn." Kết luận nào hợp lệ (<em>logical</em>)?</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"Premise"</em>, <em>"Conclusion"</em>, <em>"logical / valid"</em> → dịch sang <code>O → G</code>, đối chiếu Modus Ponens / Modus Tollens với hai nguỵ biện kinh điển.</p>
<p><strong>Giải tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a):</strong> <code>p → q</code> CHỈ tương đương với <strong>phản đảo (contrapositive) <code>¬q → ¬p</code></strong> ("Nếu bạn không qua PT1 thì bạn đã không làm xong lab"). Phủ định của nó là <strong><code>¬(p → q) ≡ p ∧ ¬q</code></strong> ("Bạn làm xong lab VÀ không qua PT1") — KHÔNG phải <code>¬p → ¬q</code> và KHÔNG phải <code>¬p ∧ q</code>.</li>
  <li><strong>Phần (b) — Kết luận 1 (Minh):</strong> Cụ thể hoá phổ dụng (Universal Instantiation) cho <code>O(Minh) → G(Minh)</code>. Ghép với <code>¬G(Minh)</code>, theo <strong>Modus Tollens</strong> suy ra hợp lệ <code>¬O(Minh)</code>. (Hoặc đổi tiền đề thành phản đảo <code>¬G → ¬O</code> rồi dùng Modus Ponens!) ⇒ <strong>Kết luận 1 HỢP LỆ.</strong></li>
  <li><strong>Phần (b) — Kết luận 2 (Lan):</strong> Ta có <code>O(Lan) → G(Lan)</code> và <code>G(Lan)</code>. Suy ra <code>O(Lan)</code> là mắc <strong>nguỵ biện khẳng định hậu kiện (affirming the consequent)</strong> (Lan có thể được gia hạn nộp muộn nhưng vẫn được chấm: <code>O = F, G = T</code>). ⇒ <strong>Kết luận 2 KHÔNG hợp lệ.</strong></li>
  <li><strong>Kết luận chung:</strong> <strong>Kết luận 1 hợp lệ và Kết luận 2 không hợp lệ.</strong></li>
</ol>
<pre><code class="language-python">import itertools

def imp(a, b):
    return (not a) or b

rows = list(itertools.product([True, False], repeat=2))

# Phan A: Kiem tra 4 dang cua p -&gt; q va phu dinh cua p -&gt; q
orig = [imp(p, q) for p, q in rows]
converse = [imp(q, p) for p, q in rows]
inverse = [imp(not p, not q) for p, q in rows]
contrapositive = [imp(not q, not p) for p, q in rows]

neg_orig = [not imp(p, q) for p, q in rows]
neg_correct = [p and (not q) for p, q in rows]
neg_wrong_1 = [imp(not p, not q) for p, q in rows]
neg_wrong_2 = [(not p) and q for p, q in rows]

print(f"p-&gt;q == Contrapositive (~q-&gt;~p): {orig == contrapositive}")
print(f"p-&gt;q == Converse (q-&gt;p):         {orig == converse}")
print(f"p-&gt;q == Inverse (~p-&gt;~q):        {orig == inverse}")
print(f"Converse == Inverse:             {converse == inverse}")
print(f"~(p-&gt;q) == (p and ~q):           {neg_orig == neg_correct}")
print(f"~(p-&gt;q) == (~p-&gt;~q):             {neg_orig == neg_wrong_1}")
print(f"~(p-&gt;q) == (~p and q):           {neg_orig == neg_wrong_2}")

# Phan B: Kiem tra 2 ket luan tu tien de O -&gt; G
c1_valid = all(imp(imp(o, g) and (not g), not o) for o, g in rows)
c2_bad = [(o, g) for o, g in rows if not imp(imp(o, g) and g, o)]

print(f"Conclusion 1 (Minh, Modus Tollens) valid: {c1_valid}")
print(f"Conclusion 2 (Lan, Affirming Consequent) valid: {len(c2_bad) == 0}")
print(f"Counterexample for Conclusion 2: O={c2_bad[0][0]}, G={c2_bad[0][1]}")</code></pre>
<div class="out">p-&gt;q == Contrapositive (~q-&gt;~p): True
p-&gt;q == Converse (q-&gt;p):         False
p-&gt;q == Inverse (~p-&gt;~q):        False
Converse == Inverse:             True
~(p-&gt;q) == (p and ~q):           True
~(p-&gt;q) == (~p-&gt;~q):             False
~(p-&gt;q) == (~p and q):           False
Conclusion 1 (Minh, Modus Tollens) valid: True
Conclusion 2 (Lan, Affirming Consequent) valid: False
Counterexample for Conclusion 2: O=False, G=True</div>

<h4>Ví dụ 3 (PT1 · Mẫu 3 — Đếm bao hàm–loại trừ &amp; Hàm đơn ánh · Rosen 6.1, 6.3)</h4>
<p><strong>Đề bài:</strong> (a) Có bao nhiêu số nguyên dương không vượt quá <code>300</code> (<em>not exceeding 300</em>) chia hết cho <code>4</code> hoặc <code>6</code>? Có bao nhiêu số không chia hết cho cả <code>4</code> lẫn <code>6</code>? (b) Cho <code>X = {1, 2, 2, 3, 4}</code> và <code>Y = {a, b, b, c}</code>. Có bao nhiêu hàm đơn ánh (<em>one-to-one functions</em>) từ <code>Y</code> vào <code>X</code>, và từ <code>X</code> vào <code>Y</code>?</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"not exceeding"</em>, <em>"divisible by … or …"</em>, <em>"one-to-one functions"</em> → Bao hàm–loại trừ dùng <code>lcm</code> + loại phần tử trùng trong tập rồi áp dụng <code>P(n, m)</code>.</p>
<p><strong>Giải tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a):</strong> Gọi <code>A</code> là tập các bội của 4 trong <code>{1, …, 300}</code>, <code>B</code> là tập các bội của 6 trong <code>{1, …, 300}</code>.
    <br>• <code>|A| = ⌊300 / 4⌋ = 75</code>
    <br>• <code>|B| = ⌊300 / 6⌋ = 50</code>
    <br>• Phần giao: chia hết cho CẢ 4 và 6 nghĩa là chia hết cho <code>lcm(4, 6) = 12</code> (KHÔNG phải <code>4 · 6 = 24</code>!).
    <br>• <code>|A ∩ B| = ⌊300 / 12⌋ = 25</code>
    <br>• Chia hết cho 4 hoặc 6: <code>|A ∪ B| = 75 + 50 − 25 =</code> <strong><code>100</code></strong>.
    <br>• Không chia hết cho cả 4 lẫn 6: <code>300 − 100 =</code> <strong><code>200</code></strong>. (Chú ý: nếu lỡ dùng <code>24</code> thay vì <code>12</code> sẽ ra ngay phương án nhiễu kinh điển <code>75 + 50 − 12 = 113</code>!)</li>
  <li><strong>Phần (b):</strong> Loại phần tử lặp trước tiên! <code>X = {1, 2, 3, 4}</code> có <code>|X| = 4</code>; <code>Y = {a, b, c}</code> có <code>|Y| = 3</code>.
    <br>• Hàm đơn ánh <code>Y → X</code>: phần tử thứ nhất có 4 cách chọn ảnh, thứ hai có 3, thứ ba có 2 ⇒ <code>P(4, 3) = 4 · 3 · 2 =</code> <strong><code>24</code></strong>.
    <br>• Hàm đơn ánh <code>X → Y</code>: kích thước miền <code>4 &gt; 3</code> đối miền ⇒ theo nguyên lý chuồng bồ câu, số hàm đơn ánh bằng <strong><code>0</code></strong>!</li>
</ol>
<pre><code class="language-python">import itertools
import math

# Phan A: Bao ham - loai tru tren 1..300 chia het cho 4 hoac 6
N = 300
div4 = N // 4
div6 = N // 6
lcm46 = math.lcm(4, 6)
div_both = N // lcm46
union_formula = div4 + div6 - div_both
neither_formula = N - union_formula

# Liet ke vet can kiem chung
union_enum = [x for x in range(1, N + 1) if x % 4 == 0 or x % 6 == 0]
neither_enum = [x for x in range(1, N + 1) if x % 4 != 0 and x % 6 != 0]
wrong_trap = div4 + div6 - (N // (4 * 6))

print(f"|A| (div by 4) = {div4}, |B| (div by 6) = {div6}, lcm(4,6) = {lcm46}, |A cap B| = {div_both}")
print(f"|A cup B| formula = {union_formula}, brute-force = {len(union_enum)}")
print(f"Neither 4 nor 6: formula = {neither_formula}, brute-force = {len(neither_enum)}")
print(f"Trap answer (using 4*6=24 instead of lcm=12) = {wrong_trap}")

# Phan B: So ham don anh voi tap co phan tu lap
X = {1, 2, 2, 3, 4}
Y = {"a", "b", "b", "c"}
inj_Y_to_X = sum(1 for f in itertools.product(X, repeat=len(Y)) if len(set(f)) == len(Y))
inj_X_to_Y = sum(1 for f in itertools.product(Y, repeat=len(X)) if len(set(f)) == len(X))

print(f"|X| = {len(X)}, |Y| = {len(Y)}")
print(f"One-to-one Y -&gt; X: P({len(X)},{len(Y)}) = {math.perm(len(X), len(Y))}, brute-force = {inj_Y_to_X}")
print(f"One-to-one X -&gt; Y: formula = 0, brute-force = {inj_X_to_Y}")</code></pre>
<div class="out">|A| (div by 4) = 75, |B| (div by 6) = 50, lcm(4,6) = 12, |A cap B| = 25
|A cup B| formula = 100, brute-force = 100
Neither 4 nor 6: formula = 200, brute-force = 200
Trap answer (using 4*6=24 instead of lcm=12) = 113
|X| = 4, |Y| = 3
One-to-one Y -&gt; X: P(4,3) = 24, brute-force = 24
One-to-one X -&gt; Y: formula = 0, brute-force = 0</div>

<h4>Ví dụ 4 (PT2 · Mẫu 4 — Luỹ thừa mô-đun nhanh &amp; <code>mod</code> số âm · Rosen 4.1–4.2)</h4>
<p><strong>Đề bài:</strong> (a) Tính <code>3<sup>53</sup> mod 17</code> bằng bảng bình phương liên tiếp (<em>fast modular exponentiation</em>) của Rosen. (b) Cho <code>a = 152 mod 29</code> và <code>b = −152 mod 29</code> (theo quy ước Rosen). Tính <code>a − b</code>.</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"a<sup>e</sup> mod m"</em>, <em>"−a mod m"</em> → bảng luỹ thừa nhị phân + Thuật toán chia giữ số dư <code>0 ≤ r &lt; d</code>.</p>
<p><strong>Giải tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a):</strong> Đổi số mũ <code>53</code> sang nhị phân: <code>53 = 32 + 16 + 4 + 1 = (110101)<sub>2</sub></code>. Đọc các bit từ phải sang trái (bit thấp lên bit cao): <code>b<sub>0</sub> = 1, b<sub>1</sub> = 0, b<sub>2</sub> = 1, b<sub>3</sub> = 0, b<sub>4</sub> = 1, b<sub>5</sub> = 1</code>. Khởi đầu <code>x = 1</code> và <code>power = 3 mod 17 = 3</code>:
    <table>
      <thead>
        <tr><th>Chỉ số bit <code>k</code></th><th><code>b<sub>k</sub></code></th><th>Cập nhật <code>x</code> (khi <code>b<sub>k</sub> = 1</code>)</th><th>Cập nhật <code>power = power<sup>2</sup> mod 17</code></th></tr>
      </thead>
      <tbody>
        <tr><td>0</td><td>1</td><td><code>1 · 3 mod 17 = 3</code></td><td><code>3<sup>2</sup> mod 17 = 9</code></td></tr>
        <tr><td>1</td><td>0</td><td><code>3</code> (giữ nguyên)</td><td><code>9<sup>2</sup> = 81 ≡ 13 (mod 17)</code></td></tr>
        <tr><td>2</td><td>1</td><td><code>3 · 13 = 39 ≡ 5 (mod 17)</code></td><td><code>13<sup>2</sup> = 169 ≡ 16 ≡ −1 (mod 17)</code></td></tr>
        <tr><td>3</td><td>0</td><td><code>5</code> (giữ nguyên)</td><td><code>(−1)<sup>2</sup> = 1 (mod 17)</code></td></tr>
        <tr><td>4</td><td>1</td><td><code>5 · 1 = 5</code></td><td><code>1<sup>2</sup> = 1</code></td></tr>
        <tr><td>5</td><td>1</td><td><code>5 · 1 = 5</code></td><td><code>1<sup>2</sup> = 1</code></td></tr>
      </tbody>
    </table>
    Thấy không: ngay khi <code>power</code> chạm <code>16 ≡ −1</code> ở bước 2 thì mọi bước bình phương sau đều về <code>1</code> — cực nhanh! Kết quả: <strong><code>3<sup>53</sup> mod 17 = 5</code></strong>. (Kiểm nhanh bằng Fermat nhỏ vì 17 nguyên tố: <code>3<sup>16</sup> ≡ 1 (mod 17)</code> và <code>53 = 3 · 16 + 5</code>, nên <code>3<sup>53</sup> ≡ 3<sup>5</sup> = 243 = 14 · 17 + 5 ≡ 5 (mod 17)</code>!)</li>
  <li><strong>Phần (b):</strong> Chia <code>152</code> cho <code>29</code>: <code>29 · 5 = 145</code> nên <code>152 = 29 · 5 + 7 ⇒ a = 7</code>. Với <code>−152</code>, ta BẮT BUỘC giữ <code>0 ≤ r &lt; 29</code>: <code>−152 = 29 · (−6) + 22 ⇒ b = 22</code> (mẹo nhanh: khi <code>a ≠ 0</code> thì <code>(−n) mod d = d − (n mod d) = 29 − 7 = 22</code>!). Vậy <code>a − b = 7 − 22 =</code> <strong><code>−15</code></strong>.</li>
</ol>
<pre><code class="language-python"># Phan A: Luy thua mo-dun nhanh theo Rosen 4.2 Algorithm 5: 3^53 mod 17
base, exp, mod = 3, 53, 17
bits_lsb = [int(b) for b in reversed(bin(exp)[2:])]
print(f"{exp} in binary = ({bin(exp)[2:]})_2")
print("k | bit_k | x_before | power_before | x_after | power_after")

x = 1
power = base % mod
for k, bit in enumerate(bits_lsb):
    x_before, p_before = x, power
    if bit == 1:
        x = (x * power) % mod
    power = (power * power) % mod
    print(f"{k} |   {bit}   |    {x_before:2d}    |      {p_before:2d}      |    {x:2d}   |     {power:2d}")

print(f"Fast mod-exp result: {base}^{exp} mod {mod} = {x}")
print(f"Python pow() check:  pow({base}, {exp}, {mod}) = {pow(base, exp, mod)}")
print(f"Fermat shortcut check: 3^16 mod 17 = {pow(3, 16, 17)}, 3^5 mod 17 = {pow(3, 5, 17)}")

# Phan B: mod so am theo quy uoc Rosen vs C/Java
a = 152 % 29
b = (-152) % 29
c_java_rem = -152 - int(-152 / 29) * 29
print(f"a = 152 mod 29 = {a}")
print(f"b = -152 mod 29 (Rosen/Python) = {b}  (since -152 = 29*(-6) + {b})")
print(f"a - b = {a - b}, a + b = {a + b}")
print(f"C/Java -152 % 29 = {c_java_rem} (NOT valid in Rosen since {c_java_rem} &lt; 0)")</code></pre>
<div class="out">53 in binary = (110101)_2
k | bit_k | x_before | power_before | x_after | power_after
0 |   1   |     1    |       3      |     3   |      9
1 |   0   |     3    |       9      |     3   |     13
2 |   1   |     3    |      13      |     5   |     16
3 |   0   |     5    |      16      |     5   |      1
4 |   1   |     5    |       1      |     5   |      1
5 |   1   |     5    |       1      |     5   |      1
Fast mod-exp result: 3^53 mod 17 = 5
Python pow() check:  pow(3, 53, 17) = 5
Fermat shortcut check: 3^16 mod 17 = 1, 3^5 mod 17 = 5
a = 152 mod 29 = 7
b = -152 mod 29 (Rosen/Python) = 22  (since -152 = 29*(-6) + 22)
a - b = -15, a + b = 29
C/Java -152 % 29 = -7 (NOT valid in Rosen since -7 &lt; 0)</div>

<h4>Ví dụ 5 (PT3 · Mẫu 5 — Dijkstra kẻ bảng từng vòng · Rosen 10.6)</h4>
<p><strong>Đề bài:</strong> Cho đồ thị vô hướng có trọng số trên tập đỉnh <code>{A, B, C, D, E, F}</code> với các cạnh <code>A-B = 4</code>, <code>A-C = 2</code>, <code>B-C = 1</code>, <code>B-D = 5</code>, <code>C-D = 8</code>, <code>C-E = 10</code>, <code>D-E = 2</code>, <code>D-F = 6</code> và <code>E-F = 3</code>. Dùng thuật toán Dijkstra từ nguồn <code>A</code> (nếu hoà chọn theo thứ tự chữ cái), hãy tìm: (a) <strong>đỉnh thứ 4 được chọn</strong> đưa vào tập cố định <code>S</code>, và (b) đường đi ngắn nhất cùng độ dài từ <code>A</code> tới <code>F</code>.</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"fourth vertex chosen"</em>, <em>"Dijkstra"</em>, <em>"shortest path from A to F"</em> → kẻ bảng 6 cột, cập nhật nhãn từng vòng.</p>
<p><strong>Giải tay từng bước:</strong> Khởi tạo <code>d(A) = 0</code>, các đỉnh còn lại bằng <code>∞</code>. Ở mỗi bước, cố định đỉnh chưa chốt có nhãn nhỏ nhất (in <strong>đậm</strong>) và chỉ cập nhật các hàng xóm chưa chốt:</p>
<table>
  <thead>
    <tr><th>Vòng</th><th>Đỉnh chốt</th><th><code>A</code></th><th><code>B</code></th><th><code>C</code></th><th><code>D</code></th><th><code>E</code></th><th><code>F</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong><code>A (0)</code></strong></td><td><strong>0</strong></td><td>4 (A)</td><td>2 (A)</td><td>∞</td><td>∞</td><td>∞</td></tr>
    <tr><td>2</td><td><strong><code>C (2)</code></strong></td><td>0</td><td>3 (C) ← <code>2+1 &lt; 4</code></td><td><strong>2</strong></td><td>10 (C)</td><td>12 (C)</td><td>∞</td></tr>
    <tr><td>3</td><td><strong><code>B (3)</code></strong></td><td>0</td><td><strong>3</strong></td><td>2</td><td>8 (B) ← <code>3+5 &lt; 10</code></td><td>12 (C)</td><td>∞</td></tr>
    <tr><td>4</td><td><strong><code>D (8)</code></strong></td><td>0</td><td>3</td><td>2</td><td><strong>8</strong></td><td>10 (D) ← <code>8+2 &lt; 12</code></td><td>14 (D)</td></tr>
    <tr><td>5</td><td><strong><code>E (10)</code></strong></td><td>0</td><td>3</td><td>2</td><td>8</td><td><strong>10</strong></td><td>13 (E) ← <code>10+3 &lt; 14</code></td></tr>
    <tr><td>6</td><td><strong><code>F (13)</code></strong></td><td>0</td><td>3</td><td>2</td><td>8</td><td>10</td><td><strong>13</strong></td></tr>
  </tbody>
</table>
<p><strong>Kết luận:</strong> Thứ tự cố định đỉnh là <code>A → C → B → D → E → F</code>, nên <strong>đỉnh thứ 4 được chọn là <code>D</code></strong>. Truy ngược đỉnh cha từ <code>F</code> cho đường đi ngắn nhất <strong><code>A → C → B → D → E → F</code></strong> có tổng độ dài bằng <strong><code>13</code></strong>. (Nhớ bẫy kinh điển: KHÔNG dừng sớm lúc Vòng 4 mới gán nhãn tạm <code>14</code> cho <code>F</code> — nhãn của <code>F</code> chỉ chắc chắn tối ưu khi chính <code>F</code> được chọn vào tập cố định!)</p>
<pre><code class="language-python">INF = 10**9
vertices = ["A", "B", "C", "D", "E", "F"]
edges = [
    ("A", "B", 4), ("A", "C", 2),
    ("B", "C", 1), ("B", "D", 5),
    ("C", "D", 8), ("C", "E", 10),
    ("D", "E", 2), ("D", "F", 6),
    ("E", "F", 3),
]
adj = {v: [] for v in vertices}
for u, v, w in edges:
    adj[u].append((v, w))
    adj[v].append((u, w))

dist = {v: INF for v in vertices}
parent = {v: None for v in vertices}
dist["A"] = 0
settled = []

print("Step | Chosen |   A    B    C    D    E    F")
for step in range(1, len(vertices) + 1):
    unsettled = [v for v in vertices if v not in settled]
    u = min(unsettled, key=lambda v: (dist[v], v))
    settled.append(u)
    for nb, w in adj[u]:
        if nb not in settled and dist[u] + w &lt; dist[nb]:
            dist[nb] = dist[u] + w
            parent[nb] = u
    vals = " ".join(f"{dist[v]:4d}" if dist[v] &lt; INF else " inf" for v in vertices)
    print(f"  {step}  |  {u}({dist[u]:2d}) | {vals}")

# Truy vet duong di ngan nhat A -&gt; F
path = []
cur = "F"
while cur is not None:
    path.append(cur)
    cur = parent[cur]
path.reverse()

# Vet can moi duong don tu A den F de kiem chung
best_len, best_path = INF, None
def dfs(u, visited, cur_len, cur_path):
    global best_len, best_path
    if u == "F":
        if cur_len &lt; best_len:
            best_len, best_path = cur_len, list(cur_path)
        return
    for nb, w in adj[u]:
        if nb not in visited:
            dfs(nb, visited | {nb}, cur_len + w, cur_path + [nb])

dfs("A", {"A"}, 0, ["A"])

print(f"Settled order: {' -&gt; '.join(settled)}")
print(f"4th vertex chosen: {settled[3]}")
print(f"Shortest path A to F: {' -&gt; '.join(path)}, length = {dist['F']}")
print(f"Brute-force check:    {' -&gt; '.join(best_path)}, length = {best_len}")</code></pre>
<div class="out">Step | Chosen |   A    B    C    D    E    F
  1  |  A( 0) |    0    4    2  inf  inf  inf
  2  |  C( 2) |    0    3    2   10   12  inf
  3  |  B( 3) |    0    3    2    8   12  inf
  4  |  D( 8) |    0    3    2    8   10   14
  5  |  E(10) |    0    3    2    8   10   13
  6  |  F(13) |    0    3    2    8   10   13
Settled order: A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F
4th vertex chosen: D
Shortest path A to F: A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F, length = 13
Brute-force check:    A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F, length = 13</div>

<h4>Ví dụ 6 (PT3 · Mẫu 6 — Mã Huffman &amp; Mẹo cộng nút trong tính ABL · Rosen 11.2)</h4>
<p><strong>Đề bài:</strong> Dùng mã hoá Huffman (<em>Huffman coding</em>) cho 5 ký tự có tần số <code>A: 0.40</code>, <code>B: 0.20</code>, <code>C: 0.16</code>, <code>D: 0.15</code> và <code>E: 0.09</code>. Hỏi số bit trung bình (<em>average number of bits</em>) cần dùng để mã hoá một ký tự là bao nhiêu?</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"Huffman coding"</em>, <em>"average number of bits"</em> → liên tục gộp 2 trọng số nhỏ nhất và cộng toàn bộ các nút trong vừa gộp!</p>
<p><strong>Giải tay từng bước:</strong></p>
<ol>
  <li><strong>Danh sách ban đầu (sắp tăng dần):</strong> <code>E(0.09), D(0.15), C(0.16), B(0.20), A(0.40)</code>.</li>
  <li><strong>Gộp 1:</strong> ghép <code>E(0.09) + D(0.15) =</code> <strong><code>0.24</code></strong>. Còn lại: <code>0.16, 0.20, 0.24, 0.40</code>.</li>
  <li><strong>Gộp 2:</strong> ghép <code>C(0.16) + B(0.20) =</code> <strong><code>0.36</code></strong>. Còn lại: <code>0.24, 0.36, 0.40</code>.</li>
  <li><strong>Gộp 3:</strong> ghép <code>(E+D)(0.24) + (C+B)(0.36) =</code> <strong><code>0.60</code></strong>. Còn lại: <code>0.40, 0.60</code>.</li>
  <li><strong>Gộp 4 (Nút gốc):</strong> ghép <code>A(0.40) + 0.60 =</code> <strong><code>1.00</code></strong>.</li>
  <li><strong>Mẹo tính nhanh ABL (cộng các nút trong):</strong> <code>0.24 + 0.36 + 0.60 + 1.00 =</code> <strong><code>2.2000</code> bit/ký tự</strong>!</li>
  <li><strong>Kiểm chéo trực tiếp (<code>Σ p<sub>k</sub> · l<sub>k</sub></code>):</strong> Nhìn vào cây vừa dựng, <code>A</code> ở độ sâu 1 (<code>mã = 0</code>), còn <code>B, C, D, E</code> đều ở độ sâu 3 (<code>111, 110, 101, 100</code>). Suy ra <code>ABL = 0.40(1) + 0.20(3) + 0.16(3) + 0.15(3) + 0.09(3) = 0.40 + 0.60 + 0.48 + 0.45 + 0.27 =</code> <strong><code>2.2000</code> bit/ký tự</strong>. Khớp tuyệt đối!</li>
</ol>
<pre><code class="language-python">import heapq

freqs = {"A": 0.40, "B": 0.20, "C": 0.16, "D": 0.15, "E": 0.09}
# Moi nut: (tan_so, tie_id, nhan, cay_con_trai, cay_con_phai)
heap = []
uid = 0
for sym, p in sorted(freqs.items()):
    heapq.heappush(heap, (p, uid, sym, None, None))
    uid += 1

internal_weights = []
print("=== Huffman merge steps ===")
step = 1
while len(heap) &gt; 1:
    p1, _, n1, l1, r1 = heapq.heappop(heap)
    p2, _, n2, l2, r2 = heapq.heappop(heap)
    merged_p = round(p1 + p2, 6)
    merged_name = f"({n1}+{n2})"
    internal_weights.append(merged_p)
    print(f"Step {step}: merge {n1}({p1:.2f}) + {n2}({p2:.2f}) = {merged_p:.2f}")
    heapq.heappush(heap, (merged_p, uid, merged_name, (n1, l1, r1), (n2, l2, r2)))
    uid += 1
    step += 1

root = heap[0]
codes = {}
def assign(node, prefix):
    name, left, right = node
    if left is None and right is None:
        codes[name] = prefix
        return
    assign(left, prefix + "0")
    assign(right, prefix + "1")

assign((root[2], root[3], root[4]), "")

print("=== Codeword table ===")
abl_direct = 0.0
for sym in sorted(freqs):
    p = freqs[sym]
    c = codes[sym]
    abl_direct += p * len(c)
    print(f"{sym}: freq={p:.2f}, code={c}, len={len(c)}, p*len={p * len(c):.4f}")

abl_shortcut = sum(internal_weights)
print(f"ABL (direct sum p_i * l_i) = {abl_direct:.4f} bits/char")
print(f"ABL (sum of internal nodes) = {' + '.join(f'{w:.2f}' for w in internal_weights)} = {abl_shortcut:.4f} bits/char")</code></pre>
<div class="out">=== Huffman merge steps ===
Step 1: merge E(0.09) + D(0.15) = 0.24
Step 2: merge C(0.16) + B(0.20) = 0.36
Step 3: merge (E+D)(0.24) + (C+B)(0.36) = 0.60
Step 4: merge A(0.40) + ((E+D)+(C+B))(0.60) = 1.00
=== Codeword table ===
A: freq=0.40, code=0, len=1, p*len=0.4000
B: freq=0.20, code=111, len=3, p*len=0.6000
C: freq=0.16, code=110, len=3, p*len=0.4800
D: freq=0.15, code=101, len=3, p*len=0.4500
E: freq=0.09, code=100, len=3, p*len=0.2700
ABL (direct sum p_i * l_i) = 2.2000 bits/char
ABL (sum of internal nodes) = 0.24 + 0.36 + 0.60 + 1.00 = 2.2000 bits/char</div>

<h4>Ví dụ 7 (PT3 · Mẫu 7 — Duyệt cây biểu thức &amp; Ngăn xếp Tiền tố / Hậu tố · Rosen 11.3)</h4>
<p><strong>Đề bài:</strong> Xét cây biểu thức của <code>((8 − 3) * (2 + 4)) − (2 ↑ 3)</code>, với gốc là <code>−</code>, con trái là <code>*</code> (có hai cây con <code>−(8, 3)</code> và <code>+(2, 4)</code>), và con phải là <code>↑(2, 3)</code> (ký hiệu <code>↑</code> là phép luỹ thừa như trong đề thi MAD101). (a) Viết dạng tiền thứ tự (ký pháp tiền tố — <em>prefix</em>) và hậu thứ tự (ký pháp hậu tố — <em>postfix</em>). (b) Tính giá trị cả hai dạng bằng bảng ngăn xếp (<em>stack</em>).</p>
<p><strong>Nhận diện dạng (từ khoá):</strong> <em>"prefix notation"</em>, <em>"postfix notation"</em>, <em>"compute the value of"</em> → duyệt cây theo đường viền cho câu (a), sau đó chạy ngăn xếp chú ý cực kỹ thứ tự toán hạng cho phép <code>−</code> và <code>↑</code>!</p>
<p><strong>Giải tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a) — Duyệt cây:</strong>
    <br>• <strong>Tiền thứ tự (Gốc → Trái → Phải = Ký pháp tiền tố):</strong> <strong><code>− * − 8 3 + 2 4 ↑ 2 3</code></strong>
    <br>• <strong>Hậu thứ tự (Trái → Phải → Gốc = Ký pháp hậu tố):</strong> <strong><code>8 3 − 2 4 + * 2 3 ↑ −</code></strong></li>
  <li><strong>Phần (b) — Ngăn xếp hậu tố (quét TRÁI → PHẢI; gặp toán tử thì lấy ra <code>b</code> trước, <code>a</code> sau, đẩy lại <code>a op b</code>):</strong>
    <br>• Đọc <code>8, 3</code> → stack <code>[8, 3]</code> · Đọc <code>−</code> → <code>8 − 3 = 5</code> → <code>[5]</code>
    <br>• Đọc <code>2, 4</code> → <code>[5, 2, 4]</code> · Đọc <code>+</code> → <code>2 + 4 = 6</code> → <code>[5, 6]</code>
    <br>• Đọc <code>*</code> → <code>5 * 6 = 30</code> → <code>[30]</code>
    <br>• Đọc <code>2, 3</code> → <code>[30, 2, 3]</code> · Đọc <code>↑</code> → <code>2<sup>3</sup> = 8</code> (KHÔNG phải <code>3<sup>2</sup> = 9</code>!) → <code>[30, 8]</code>
    <br>• Đọc <code>−</code> → <code>30 − 8 = 22</code> → <code>[22]</code>.</li>
  <li><strong>Phần (b) — Ngăn xếp tiền tố (quét PHẢI → TRÁI; gặp toán tử thì lấy ra <code>a</code> trước, <code>b</code> sau, đẩy lại <code>a op b</code>):</strong>
    <br>• Đọc <code>3, 2</code> → <code>[3, 2]</code> · Đọc <code>↑</code> → pop <code>a = 2, b = 3</code> → <code>2<sup>3</sup> = 8</code> → <code>[8]</code>
    <br>• Đọc <code>4, 2</code> → <code>[8, 4, 2]</code> · Đọc <code>+</code> → <code>2 + 4 = 6</code> → <code>[8, 6]</code>
    <br>• Đọc <code>3, 8</code> → <code>[8, 6, 3, 8]</code> · Đọc <code>−</code> → pop <code>a = 8, b = 3</code> → <code>8 − 3 = 5</code> → <code>[8, 6, 5]</code>
    <br>• Đọc <code>*</code> → <code>5 * 6 = 30</code> → <code>[8, 30]</code> · Đọc <code>−</code> → pop <code>a = 30, b = 8</code> → <code>30 − 8 = 22</code> → <code>[22]</code>.</li>
  <li><strong>Kết luận:</strong> Cả hai ký pháp đều cho đúng giá trị <strong><code>22</code></strong>.</li>
</ol>
<pre><code class="language-python"># Cay bieu thuc cho ((8 - 3) * (2 + 4)) - (2 ^ 3)
# Moi nut: (gia_tri, con_trai, con_phai)
tree = (
    "-",
    (
        "*",
        ("-", ("8", None, None), ("3", None, None)),
        ("+", ("2", None, None), ("4", None, None)),
    ),
    ("^", ("2", None, None), ("3", None, None)),
)

def preorder(node):
    if node is None:
        return []
    val, left, right = node
    return [val] + preorder(left) + preorder(right)

def inorder(node):
    if node is None:
        return []
    val, left, right = node
    return inorder(left) + [val] + inorder(right)

def postorder(node):
    if node is None:
        return []
    val, left, right = node
    return postorder(left) + postorder(right) + [val]

def apply_op(op, a, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "^":
        return a ** b
    raise ValueError(op)

pre_tokens = preorder(tree)
in_tokens = inorder(tree)
post_tokens = postorder(tree)

print(f"Preorder  (prefix):  {' '.join(pre_tokens)}")
print(f"Inorder   (raw):     {' '.join(in_tokens)}")
print(f"Postorder (postfix): {' '.join(post_tokens)}")

print("=== Postfix evaluation (left -&gt; right) ===")
stack = []
for tok in post_tokens:
    if tok.isdigit():
        stack.append(int(tok))
        print(f"read {tok:&gt;2} -&gt; push      | stack = {stack}")
    else:
        b = stack.pop()
        a = stack.pop()
        res = apply_op(tok, a, b)
        stack.append(res)
        print(f"read {tok:&gt;2} -&gt; {a} {tok} {b} = {res:&lt;2} | stack = {stack}")
print(f"Postfix result = {stack[0]}")

print("=== Prefix evaluation (right -&gt; left) ===")
stack = []
for tok in reversed(pre_tokens):
    if tok.isdigit():
        stack.append(int(tok))
        print(f"read {tok:&gt;2} -&gt; push      | stack = {stack}")
    else:
        a = stack.pop()
        b = stack.pop()
        res = apply_op(tok, a, b)
        stack.append(res)
        print(f"read {tok:&gt;2} -&gt; {a} {tok} {b} = {res:&lt;2} | stack = {stack}")
print(f"Prefix result = {stack[0]}")</code></pre>
<div class="out">Preorder  (prefix):  - * - 8 3 + 2 4 ^ 2 3
Inorder   (raw):     8 - 3 * 2 + 4 - 2 ^ 3
Postorder (postfix): 8 3 - 2 4 + * 2 3 ^ -
=== Postfix evaluation (left -&gt; right) ===
read  8 -&gt; push      | stack = [8]
read  3 -&gt; push      | stack = [8, 3]
read  - -&gt; 8 - 3 = 5  | stack = [5]
read  2 -&gt; push      | stack = [5, 2]
read  4 -&gt; push      | stack = [5, 2, 4]
read  + -&gt; 2 + 4 = 6  | stack = [5, 6]
read  * -&gt; 5 * 6 = 30 | stack = [30]
read  2 -&gt; push      | stack = [30, 2]
read  3 -&gt; push      | stack = [30, 2, 3]
read  ^ -&gt; 2 ^ 3 = 8  | stack = [30, 8]
read  - -&gt; 30 - 8 = 22 | stack = [22]
Postfix result = 22
=== Prefix evaluation (right -&gt; left) ===
read  3 -&gt; push      | stack = [3]
read  2 -&gt; push      | stack = [3, 2]
read  ^ -&gt; 2 ^ 3 = 8  | stack = [8]
read  4 -&gt; push      | stack = [8, 4]
read  2 -&gt; push      | stack = [8, 4, 2]
read  + -&gt; 2 + 4 = 6  | stack = [8, 6]
read  3 -&gt; push      | stack = [8, 6, 3]
read  8 -&gt; push      | stack = [8, 6, 3, 8]
read  - -&gt; 8 - 3 = 5  | stack = [8, 6, 5]
read  * -&gt; 5 * 6 = 30 | stack = [8, 30]
read  - -&gt; 30 - 8 = 22 | stack = [22]
Prefix result = 22</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Khi ôn PT1, PT2, PT3 ở nhà, đừng bao giờ tin mù quáng vào đáp số vừa tính tay — hãy dùng vài dòng Python thư viện chuẩn để kiểm ngược ngay tại chỗ. Lưu bộ công cụ kiểm chứng tổng hợp cho cả 3 kỳ PT bên dưới thành tệp <code>bo_kiem_pt.py</code> rồi mở terminal chạy <code>python3 bo_kiem_pt.py</code> (Mac/Linux) hoặc <code>py bo_kiem_pt.py</code> (Windows). Chương trình minh hoạ bao hàm–loại trừ 3 tập, vết chạy Binary Search và Insertion Sort đúng 1-based của Rosen, đếm số phép chia Euclid, kiểm dãy bậc đơn đồ thị bằng Havel–Hakimi, tính cây <code>m</code>-phân đầy đủ và kiểm tra va chạm mã tiền tố:</p>
<pre><code class="language-python">import itertools
import math

print("=== [PT1] Logic equivalence &amp; 3-set Inclusion-Exclusion ===")
def imp(a, b):
    return (not a) or b

# Kiem tra: (p -&gt; q) and (p -&gt; r) == p -&gt; (q and r)
eq = all(
    (imp(p, q) and imp(p, r)) == imp(p, q and r)
    for p, q, r in itertools.product([True, False], repeat=3)
)
print(f"Logic law check: (p-&gt;q) and (p-&gt;r) == p-&gt;(q and r) -&gt; {eq}")

# Dem so nguyen tu 1..120 chia het cho 2, 3 hoac 5
n_lim = 120
a2, a3, a5 = n_lim // 2, n_lim // 3, n_lim // 5
a6, a10, a15 = n_lim // math.lcm(2, 3), n_lim // math.lcm(2, 5), n_lim // math.lcm(3, 5)
a30 = n_lim // math.lcm(2, 3, 5)
ie_3 = a2 + a3 + a5 - a6 - a10 - a15 + a30
brute_3 = sum(1 for k in range(1, n_lim + 1) if k % 2 == 0 or k % 3 == 0 or k % 5 == 0)
print(f"Divisible by 2, 3, or 5 in 1..120: formula = {ie_3}, brute-force = {brute_3}")

print("=== [PT2] Rosen Binary Search, Insertion Sort &amp; Euclidean Divisions ===")
def rosen_binary_search_trace(arr, x):
    i, j = 1, len(arr)
    step = 0
    while i &lt; j:
        step += 1
        m = (i + j) // 2
        if x &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
        print(f"  BS split {step}: m={m} (a_m={arr[m-1]}), new range [{i}..{j}] = {arr[i-1:j]}")
    loc = i if arr[i - 1] == x else 0
    print(f"  BS result: location = {loc}")

rosen_binary_search_trace([2, 5, 8, 11, 14, 17, 20, 24], 15)

def rosen_insertion_sort_trace(arr):
    a = list(arr)
    for i in range(1, len(a)):
        key = a[i]
        j = 0
        while j &lt; i and a[j] &lt; key:
            j += 1
        for k in range(i, j, -1):
            a[k] = a[k - 1]
        a[j] = key
        print(f"  IS after i={i+1}: {a}")

rosen_insertion_sort_trace([6, 2, 5, 1, 4])

def euclid_divisions(a, b):
    divs = 0
    x, y = a, b
    while y != 0:
        q, r = divmod(x, y)
        divs += 1
        print(f"  Euclid div {divs}: {x} = {y}*{q} + {r}")
        x, y = y, r
    print(f"  gcd({a}, {b}) = {x}, total divisions = {divs}")

euclid_divisions(252, 105)

print("=== [PT3] Havel-Hakimi Degree Sequence, Full m-ary Tree &amp; Prefix Code ===")
def is_graphic(seq):
    d = sorted(seq, reverse=True)
    while d:
        if any(x &lt; 0 for x in d):
            return False
        if d[0] == 0:
            return True
        first = d.pop(0)
        if first &gt; len(d):
            return False
        for idx in range(first):
            d[idx] -= 1
        d.sort(reverse=True)
    return True

for s in ([4, 4, 2, 2, 2], [3, 3, 2, 2, 1], [5, 4, 2, 2, 1]):
    print(f"  Degree sequence {s} -&gt; valid simple graph: {is_graphic(s)}")

m, leaves = 4, 28
internal = (leaves - 1) // (m - 1)
total_v = m * internal + 1
print(f"  Full {m}-ary tree with {leaves} leaves -&gt; internal i = {internal}, total n = {total_v}, edges = {total_v - 1}")

def is_prefix_code(code_map):
    words = list(code_map.values())
    for i in range(len(words)):
        for j in range(len(words)):
            if i != j and words[j].startswith(words[i]):
                return False, (words[i], words[j])
    return True, None

for label, cmap in [
    ("Code X", {"a": "00", "b": "010", "c": "011", "d": "1"}),
    ("Code Y", {"a": "10", "b": "101", "c": "00", "d": "11"}),
]:
    ok, clash = is_prefix_code(cmap)
    print(f"  {label} {cmap} -&gt; prefix code: {ok}, clash: {clash}")</code></pre>
<div class="out">=== [PT1] Logic equivalence &amp; 3-set Inclusion-Exclusion ===
Logic law check: (p-&gt;q) and (p-&gt;r) == p-&gt;(q and r) -&gt; True
Divisible by 2, 3, or 5 in 1..120: formula = 88, brute-force = 88
=== [PT2] Rosen Binary Search, Insertion Sort &amp; Euclidean Divisions ===
  BS split 1: m=4 (a_m=11), new range [5..8] = [14, 17, 20, 24]
  BS split 2: m=6 (a_m=17), new range [5..6] = [14, 17]
  BS split 3: m=5 (a_m=14), new range [6..6] = [17]
  BS result: location = 0
  IS after i=2: [2, 6, 5, 1, 4]
  IS after i=3: [2, 5, 6, 1, 4]
  IS after i=4: [1, 2, 5, 6, 4]
  IS after i=5: [1, 2, 4, 5, 6]
  Euclid div 1: 252 = 105*2 + 42
  Euclid div 2: 105 = 42*2 + 21
  Euclid div 3: 42 = 21*2 + 0
  gcd(252, 105) = 21, total divisions = 3
=== [PT3] Havel-Hakimi Degree Sequence, Full m-ary Tree &amp; Prefix Code ===
  Degree sequence [4, 4, 2, 2, 2] -&gt; valid simple graph: True
  Degree sequence [3, 3, 2, 2, 1] -&gt; valid simple graph: False
  Degree sequence [5, 4, 2, 2, 1] -&gt; valid simple graph: False
  Full 4-ary tree with 28 leaves -&gt; internal i = 9, total n = 37, edges = 36
  Code X {'a': '00', 'b': '010', 'c': '011', 'd': '1'} -&gt; prefix code: True, clash: None
  Code Y {'a': '10', 'b': '101', 'c': '00', 'd': '11'} -&gt; prefix code: False, clash: ('10', '101')</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các dạng câu quen mặt trên đề Progress Test (tổng hợp định tính từ đề thật MAD101):</strong></p>
<ul>
  <li><strong>PT1:</strong> Dịch câu có <em>"when / only if / unless / although"</em> hoặc lượng từ lồng nhau; phủ định kéo theo và bất đẳng thức; phân biệt Modus Tollens với khẳng định hậu kiện; đếm bản số tập có phần tử lặp, <code>|P(A)|</code>, chuỗi bit, hàm hợp <code>g ∘ f</code>, sàn/trần, tổng đôi <code>ΣΣ</code>, và bao hàm–loại trừ.</li>
  <li><strong>PT2:</strong> Chạy tay mã giả 1-based của Rosen (Greedy Change-Making, Binary Search sau lần chia thứ 2/3, Insertion Sort sau lượt <code>i</code>); ước lượng Big-O / Big-Θ chặt; <code>mod</code> số âm, đổi cơ số, luỹ thừa mô-đun, đếm phép chia Euclid, dãy giả ngẫu nhiên LCG, hàm/tập đệ quy và truy hồi chia để trị.</li>
  <li><strong>PT3:</strong> Định lý bắt tay &amp; kiểm dãy bậc đơn đồ thị, đồ thị bù, đồ thị đặc biệt (<code>K<sub>n</sub>, C<sub>n</sub>, W<sub>n</sub>, Q<sub>n</sub>, K<sub>m,n</sub></code>), số chữ số 1/0 trong ma trận kề, bất biến đẳng cấu, Euler/Hamilton, bảng Dijkstra, công thức cây <code>m</code>-phân đầy đủ, mã tiền tố &amp; Huffman ABL, tính tiền/hậu tố bằng ngăn xếp, và Prim/Kruskal.</li>
</ul>

<p><strong>6 câu trắc nghiệm mô phỏng đúng phong cách PT1, PT2, PT3 (2 PT1 · 2 PT2 · 2 PT3 — số mới hoàn toàn, mọi đáp số và phương án nhiễu đều kiểm bằng Python):</strong></p>

<ol>
  <li><strong>[PT1 · Phủ định logic]</strong> Mệnh đề nào sau đây tương đương logic với <code>¬(p → ¬q)</code>?<br>
    A. <code>¬p → q</code> &nbsp;&nbsp; B. <code>p ∧ q</code> &nbsp;&nbsp; C. <code>¬p ∧ q</code> &nbsp;&nbsp; D. <code>p → q</code><br>
    <strong>Đáp án: B (<code>p ∧ q</code>).</strong> Vì <code>p → ¬q ≡ ¬p ∨ ¬q</code>, áp dụng De Morgan ta có <code>¬(¬p ∨ ¬q) ≡ p ∧ q</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <strong>A</strong> đẩy thẳng dấu <code>¬</code> vào hai vế mũi tên (quên phủ định phải biến <code>→</code> thành <code>∧</code>); <strong>C</strong> đổi nhầm dấu của <code>p</code> thay vì giữ nguyên <code>p</code>.</li>

  <li><strong>[PT1 · Tập hợp &amp; Hàm đơn ánh]</strong> Cho <code>A = {1, 2, 2, 3}</code> và <code>B = {a, b, c, d, d}</code>. Tìm <code>|P(A)|</code> và số hàm đơn ánh từ <code>A</code> vào <code>B</code>.<br>
    A. <code>16</code> và <code>24</code> &nbsp;&nbsp; B. <code>8</code> và <code>64</code> &nbsp;&nbsp; C. <code>8</code> và <code>24</code> &nbsp;&nbsp; D. <code>8</code> và <code>60</code><br>
    <strong>Đáp án: C (<code>8</code> và <code>24</code>).</strong> Bỏ phần tử trùng ta có <code>|A| = 3</code> và <code>|B| = 4</code>. Do đó <code>|P(A)| = 2<sup>3</sup> = 8</code>, và số hàm đơn ánh <code>A → B</code> bằng <code>P(4, 3) = 4 · 3 · 2 = 24</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <strong>A</strong> quên bỏ số <code>2</code> trùng trong <code>A</code> (<code>2<sup>4</sup> = 16</code>); <strong>B</strong> đếm TẤT CẢ các hàm (<code>4<sup>3</sup> = 64</code>) thay vì đơn ánh; <strong>D</strong> quên bỏ chữ <code>d</code> trùng trong <code>B</code> (<code>P(5, 3) = 60</code>).</li>

  <li><strong>[PT2 · Binary Search của Rosen]</strong> Chạy thuật toán Binary Search của Rosen (<code>i := 1, j := n</code>; <code>m := ⌊(i + j)/2⌋</code>; <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>) trên dãy <code>3, 6, 9, 12, 15, 18, 21, 25</code> với <code>x = 14</code>. Sau <strong>lần chia thứ hai</strong>, dãy con đang xét là gì?<br>
    A. <code>15, 18</code> &nbsp;&nbsp; B. <code>12, 15, 18</code> &nbsp;&nbsp; C. <code>15</code> &nbsp;&nbsp; D. <code>18, 21</code><br>
    <strong>Đáp án: A (<code>15, 18</code>).</strong> Lần chia 1: <code>i = 1, j = 8 ⇒ m = 4, a<sub>4</sub> = 12</code>; vì <code>14 &gt; 12</code> nên <code>i = 5, j = 8</code> → <code>[15, 18, 21, 25]</code>. Lần chia 2: <code>m = ⌊(5 + 8)/2⌋ = 6, a<sub>6</sub> = 18</code>; vì <code>14 ≤ 18</code> nên <code>j = 6</code> → <code>[15, 18]</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <strong>B</strong> quên cộng <code>+ 1</code> ở <code>i := m + 1</code> tại Lần 1 (giữ <code>i = 4, j = 8</code>, sang Lần 2 được <code>m = 6 ⇒ j = 6</code>, ra dãy con <code>[12, 15, 18]</code>); <strong>C</strong> gán nhầm <code>j := m − 1</code> kiểu LeetCode (làm rơi mất <code>18</code>).</li>

  <li><strong>[PT2 · Phép <code>mod</code> số âm &amp; Luỹ thừa mô-đun]</strong> Theo quy ước Rosen, đặt <code>a = −85 mod 13</code> và <code>b = 2<sup>25</sup> mod 13</code>. Tính <code>a + b</code>.<br>
    A. <code>−5</code> &nbsp;&nbsp; B. <code>7</code> &nbsp;&nbsp; C. <code>13</code> &nbsp;&nbsp; D. <code>8</code><br>
    <strong>Đáp án: D (<code>8</code>).</strong> <code>−85 = 13 · (−7) + 6 ⇒ a = 6</code>. Với <code>b</code>, ta có <code>2<sup>6</sup> = 64 ≡ −1 (mod 13) ⇒ 2<sup>12</sup> ≡ 1 (mod 13)</code>, nên <code>2<sup>25</sup> = (2<sup>12</sup>)<sup>2</sup> · 2 ≡ 2 (mod 13) ⇒ b = 2</code>. Tổng: <code>6 + 2 = 8</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <strong>A</strong> lấy số dư âm kiểu C/Java <code>a = −7</code> (cho <code>−7 + 2 = −5</code>); <strong>B</strong> quên nhân thừa số <code>2</code> còn dư của <code>2<sup>25</sup></code> nên tưởng <code>b = 1</code>.</li>

  <li><strong>[PT3 · Đồ thị đặc biệt &amp; Ma trận kề]</strong> Đồ thị bánh xe <code>W<sub>6</sub></code> có số đỉnh, số cạnh, và số chữ số <code>1</code> trong ma trận kề lần lượt là bao nhiêu?<br>
    A. <code>6, 12, 24</code> &nbsp;&nbsp; B. <code>7, 12, 12</code> &nbsp;&nbsp; C. <code>7, 12, 24</code> &nbsp;&nbsp; D. <code>7, 15, 30</code><br>
    <strong>Đáp án: C (<code>7, 12, 24</code>).</strong> <code>W<sub>6</sub></code> thêm 1 đỉnh tâm nối tới cả 6 đỉnh vòng <code>C<sub>6</sub></code>: có <code>6 + 1 = 7</code> đỉnh, <code>6 + 6 = 12</code> cạnh; vì ma trận kề đồ thị vô hướng đối xứng (<code>A[u][v] = A[v][u] = 1</code>) nên có đúng <code>2 · 12 = 24</code> chữ số 1. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <strong>A</strong> quên đỉnh tâm (đếm 6 đỉnh); <strong>B</strong> quên tính đối xứng nên chỉ đếm <code>|E| = 12</code> chữ số 1.</li>

  <li><strong>[PT3 · Cây <code>m</code>-phân đầy đủ &amp; Hậu tố]</strong> Một cây <code>5</code>-phân đầy đủ có <code>41</code> lá thì có bao nhiêu đỉnh trong <code>i</code>, và biểu thức hậu tố <code>9 3 − 2 * 4 2 ↑ −</code> có giá trị bằng bao nhiêu?<br>
    A. <code>i = 10</code> và <code>4</code> &nbsp;&nbsp; B. <code>i = 10</code> và <code>−4</code> &nbsp;&nbsp; C. <code>i = 8</code> và <code>−4</code> &nbsp;&nbsp; D. <code>i = 8</code> và <code>4</code><br>
    <strong>Đáp án: B (<code>i = 10</code> và <code>−4</code>).</strong> Từ <code>l = (m − 1)i + 1</code>: <code>41 = 4i + 1 ⇒ i = 10</code>. Hậu tố: <code>9 − 3 = 6</code>; <code>6 * 2 = 12</code>; <code>4<sup>2</sup> = 16</code>; <code>12 − 16 = −4</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <strong>A</strong> đảo ngược phép trừ cuối thành <code>16 − 12 = 4</code>; <strong>C</strong> thay nhầm 41 vào công thức tổng số đỉnh <code>n = 5i + 1 ⇒ i = 8</code>.</li>
</ol>

<p><strong>Mẹo tự kiểm 5 giây trước khi bấm Nộp bài:</strong> (1) Kiểm số dư: <code>a mod d</code> BẮT BUỘC nằm trong <code>0 ≤ r &lt; d</code>. (2) Kiểm bậc đồ thị: tổng bậc mọi đỉnh đồ thị vô hướng phải chẵn, bậc lớn nhất của đơn đồ thị luôn <code>≤ n − 1</code>. (3) Kiểm cây: cây có <code>n</code> đỉnh luôn có đúng <code>n − 1</code> cạnh. (4) Kiểm Huffman: <code>1 ≤ ABL ≤ ⌈log<sub>2</sub> k⌉</code> với <code>k ≥ 2</code> ký tự, và ký tự tần số cao KHÔNG BAO GIỜ có mã dài hơn ký tự tần số thấp.</p>

<pre><code class="language-python">import itertools
import math

def imp(a, b):
    return (not a) or b

# Kiem chung dap an va phuong an nhieu cho Cau 1..Cau 6
rows = list(itertools.product([True, False], repeat=2))
target_q1 = [not imp(p, not q) for p, q in rows]
opts_q1 = {
    "A (~p -&gt; q)": [imp(not p, q) for p, q in rows],
    "B (p and q)": [p and q for p, q in rows],
    "C (~p and q)": [(not p) and q for p, q in rows],
    "D (p -&gt; q)": [imp(p, q) for p, q in rows],
}
print("Q1:", {k: (v == target_q1) for k, v in opts_q1.items()})

A = {1, 2, 2, 3}
B = {"a", "b", "c", "d", "d"}
print(f"Q2: |A|={len(A)}, |B|={len(B)}, |P(A)|={2 ** len(A)}, 1-to-1 A-&gt;B={math.perm(len(B), len(A))}")
print(f"    Traps: dupA |P(A)|={2 ** 4}, allFuncs={len(B) ** len(A)}, dupB P(5,3)={math.perm(5, 3)}")

arr = [3, 6, 9, 12, 15, 18, 21, 25]
i, j, splits = 1, len(arr), []
while i &lt; j:
    m = (i + j) // 2
    if 14 &gt; arr[m - 1]:
        i = m + 1
    else:
        j = m
    splits.append((m, arr[i - 1 : j]))
# Bay B (quen +1 o Lan 1: i = m = 4) va Bay C (kieu LeetCode j = m - 1 o Lan 2)
m1_b = (1 + len(arr)) // 2
m2_b = (m1_b + len(arr)) // 2
trap_no_plus1 = arr[m1_b - 1 : m2_b]
trap_lc = arr[5 - 1 : ((5 + 8) // 2) - 1]
print(f"Q3: split 1 = {splits[0][1]}, split 2 = {splits[1][1]}, split 3 = {splits[2][1]}")
print(f"    Traps: forgot +1 (i=m) -&gt; {trap_no_plus1}, LeetCode j=m-1 -&gt; {trap_lc}")

a, b = (-85) % 13, pow(2, 25, 13)
c_java_a = -85 - int(-85 / 13) * 13
print(f"Q4: a = {a}, b = {b}, a + b = {a + b}")
print(f"    Traps: C/Java a = {c_java_a} -&gt; {c_java_a + b}, 2^25 mod 13 if wrong = {a + 1}")

print(f"Q5: W_6 -&gt; vertices={6 + 1}, edges={2 * 6}, ones in adj matrix={2 * 2 * 6}")

tokens = ["9", "3", "-", "2", "*", "4", "2", "^", "-"]
st = []
for tok in tokens:
    if tok.isdigit():
        st.append(int(tok))
    else:
        r_op, l_op = st.pop(), st.pop()
        st.append(l_op - r_op if tok == "-" else l_op * r_op if tok == "*" else l_op ** r_op)
print(f"Q6: internal i = {(41 - 1) // (5 - 1)}, postfix value = {st[0]}")
print(f"    Traps: reversed minus = {-st[0]}, wrong i = {(41 - 1) // 5}")</code></pre>
<div class="out">Q1: {'A (~p -&gt; q)': False, 'B (p and q)': True, 'C (~p and q)': False, 'D (p -&gt; q)': False}
Q2: |A|=3, |B|=4, |P(A)|=8, 1-to-1 A-&gt;B=24
    Traps: dupA |P(A)|=16, allFuncs=64, dupB P(5,3)=60
Q3: split 1 = [15, 18, 21, 25], split 2 = [15, 18], split 3 = [15]
    Traps: forgot +1 (i=m) -&gt; [12, 15, 18], LeetCode j=m-1 -&gt; [15]
Q4: a = 6, b = 2, a + b = 8
    Traps: C/Java a = -7 -&gt; -5, 2^25 mod 13 if wrong = 7
Q5: W_6 -&gt; vertices=7, edges=12, ones in adj matrix=24
Q6: internal i = 10, postfix value = -4
    Traps: reversed minus = 4, wrong i = 8</div>

<h3>Ở công ty làm thế nào</h3>
<p>Mỗi cái bẫy bạn né được trong bài Progress Test 30 phút đều xuất hiện y hệt dưới dạng bug production thật trong Node.js, Java/Spring Boot và PostgreSQL:</p>
<ul>
  <li><strong>Lỗi phân quyền do sai De Morgan (PT1 → Bảo mật / Góc kẻ xấu):</strong> Kẻ xấu săn rất kỹ các middleware phân quyền viết cẩu thả trong Express hay Spring Security. Giả sử route quản trị phải chặn bất kỳ ai <em>không phải</em> admin HOẶC tài khoản đang bị khoá: <code>if (!(isAdmin &amp;&amp; !isSuspended))</code>. Một lập trình viên phá ngoặc sai De Morgan thành <code>if (!isAdmin &amp;&amp; isSuspended)</code> đã vô tình thả cửa cho mọi tài khoản thường chưa bị khoá đi thẳng vào trang admin! Kiểm tra nhanh 4 dòng bảng chân trị giúp chặn đứt lỗi leo thang đặc quyền ngay từ lúc review PR. (Xem thêm bẫy điều kiện trong Python tại <a href="/courses/python/learn?lessonSlug=py-1-3-dieu-kien">Python Bài 1.3</a>.)</li>
  <li><strong>Toán tử <code>%</code> số âm giữa Node.js/Java vs Python (PT2 → Ring Buffer &amp; Sharding):</strong> Trong JavaScript và Java, <code>-1 % 5</code> trả về <code>-1</code>, gây lỗi <code>ArrayIndexOutOfBoundsException</code> trong Java hoặc trả về <code>undefined</code> trong Node.js khi xoay chỉ số bộ đệm vòng hay chia shard! Code thực tế phải viết tường minh <code>((x % m) + m) % m</code> — chính là cài lại Thuật toán chia <code>0 ≤ r &lt; m</code> của Rosen! Còn mật mã khoá công khai RSA (Rivest, Shamir, Adleman, 1977) chạy luỹ thừa mô-đun nhanh ở tầng dưới của HTTPS (học sâu tại <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography Bài 5.2</a>).</li>
  <li><strong>Đồ thị, Nén dữ liệu &amp; Cây AST (PT3 → Hệ thống &amp; Giải thuật):</strong> Dịch vụ dẫn đường chạy thuật toán Dijkstra (1959) trên đồ thị trọng số (học sâu tại <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview Bài 7.4</a>); gzip/zip/PNG nén phản hồi HTTP bằng mã tiền tố Huffman trong DEFLATE (RFC 1951, 1996); còn ESLint, TypeScript và trình biên dịch Spring duyệt cây cú pháp trừu tượng (AST) bằng duyệt tiền/hậu thứ tự (xem <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">DSA Interview Bài 5.1</a> và môn <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>). Khi đi làm bài test tuyển dụng bấm giờ (Online Assessment — OA), <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">DSA Interview Bài 10.4</a> áp dụng đúng kỷ luật chia lượt thời gian bạn đang luyện ở bài này.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hãy rút gọn điều kiện <code>!(user.isVerified &amp;&amp; (!user.isBanned || user.isAdmin))</code> sao cho không đổi hành vi — và chứng minh bản viết lại là tương đương."</strong><br>
    <em>Cách trả lời ngắn:</em> Rút gọn thành <code>!user.isVerified || (user.isBanned &amp;&amp; !user.isAdmin)</code>. Chứng minh tương đương bằng hai bước luật De Morgan và phủ định kép: đặt <code>V = isVerified</code>, <code>B = isBanned</code>, <code>A = isAdmin</code>; bước 1 áp dụng <code>¬(X ∧ Y) ≡ ¬X ∨ ¬Y</code> được <code>¬(V ∧ (¬B ∨ A)) ≡ ¬V ∨ ¬(¬B ∨ A)</code>, bước 2 áp dụng <code>¬(¬C ∨ D) ≡ C ∧ ¬D</code> được <code>¬V ∨ (B ∧ ¬A)</code>. Kiểm chéo nhanh trên bảng chân trị 3 biến (<code>2<sup>3</sup> = 8</code> dòng) của <code>(V, B, A)</code>: điều kiện cho qua bên trong <code>V ∧ (¬B ∨ A)</code> đúng (tức cả hai biểu thức chặn cùng trả <code>false</code>) trên đúng 3 tổ hợp <code>(T, F, F)</code>, <code>(T, F, T)</code>, <code>(T, T, T)</code>, và cả hai cùng trả <code>true</code> (chặn) trên 5 dòng còn lại.</li>
  <li><strong>"Vì sao viết <code>arr[(i - 1) % n]</code> để lùi 1 bước trên mảng vòng chạy ngon trong Python nhưng lại văng lỗi trong Java?"</strong><br>
    <em>Cách trả lời ngắn:</em> Toán tử <code>%</code> của Python theo chuẩn toán học Euclid/Rosen (<code>0 ≤ r &lt; n</code> với <code>n &gt; 0</code>) nên <code>(-1) % 5 == 4</code>. Java và JavaScript chia làm tròn về 0 nên <code>(-1) % 5 == -1</code>; vì vậy cần chuẩn hoá bằng <code>((i - 1) % n + n) % n</code> (hoặc <code>Math.floorMod(i - 1, n)</code> trong Java).</li>
  <li><strong>"Khi nào chọn Dijkstra, khi nào chọn BFS, và khi nào chọn Kruskal/Prim?"</strong><br>
    <em>Cách trả lời ngắn:</em> Dùng <strong>BFS</strong> tìm đường đi ít cạnh nhất trên đồ thị <em>không trọng số</em>; dùng <strong>Dijkstra</strong> tìm đường ngắn nhất từ một nguồn trên đồ thị có trọng số <em>không âm</em>; dùng <strong>Prim hoặc Kruskal</strong> khi cần Cây khung nhỏ nhất tối thiểu hoá <em>tổng chi phí cạnh</em> nối tất cả các đỉnh (không phải đường ngắn nhất từ một nguồn).</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><em>Lưu ý: Hai mẹo dưới đây vượt nhẹ khung tối thiểu của Progress Test và KHÔNG bắt buộc trong đề thi, nhưng cực kỳ lợi hại để tự kiểm nhanh đáp số.</em></p>
<ul>
  <li><strong>Định lý Fermat nhỏ cho luỹ thừa mô-đun mũ cực lớn:</strong> Khi mô-đun <code>p</code> là số nguyên tố và <code>gcd(a, p) = 1</code>, ta có <code>a<sup>p−1</sup> ≡ 1 (mod p)</code> (đã nhắc ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-5-giai-dong-du">Bài 4.5</a>). Mẹo này rút ngay số mũ khổng lồ <code>e</code> về <code>e mod (p − 1)</code> — biến <code>3<sup>53</sup> mod 17</code> thành <code>3<sup>5</sup> mod 17</code> chỉ trong năm giây!</li>
  <li><strong>Thử giá trị biên cho câu hỏi công thức tổng quát theo <code>n</code>:</strong> Bất cứ khi nào đề PT hỏi công thức tổng quát (như số cạnh đồ thị bù <code>G&#39;</code>, tổng <code>n</code> số chẵn dương đầu tiên, hay số lá của cây <code>m</code>-phân đầy đủ có <code>v</code> đỉnh), hãy thay ngay trường hợp nhỏ nhất hợp lệ (ví dụ <code>n = 2</code>, hoặc cây 1 gốc 2 lá ứng với <code>m = 2, v = 3, l = 2</code>). Gần như mọi phương án nhiễu sẽ lộ sai ngay ở phép thử 5 giây này!</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Đề luyện Mini-PT bấm giờ (6 câu — đặt đồng hồ 12 phút trên điện thoại và tự giải CẢ 6 câu ra giấy nháp TRƯỚC khi chạy Python!):</strong></p>
  <ol>
    <li><strong>[PT1 · Phủ định]</strong> Viết phủ định logic của <code>−2 ≤ x &lt; 5</code> dùng từ nối <code>or</code> với đúng dấu <code>&lt;, ≤, &gt;, ≥</code>.</li>
    <li><strong>[PT1 · Đếm]</strong> Có bao nhiêu số nguyên dương từ <code>1</code> đến <code>240</code> (tính cả hai đầu) chia hết cho <code>6</code> hoặc <code>8</code>? (Cảnh giác <code>lcm(6, 8)</code>!)</li>
    <li><strong>[PT2 · Số học mô-đun]</strong> Tính <code>4<sup>35</sup> mod 11</code> và <code>−97 mod 11</code> (theo quy ước Rosen), rồi tính tổng hai số đó.</li>
    <li><strong>[PT2 · Bẫy đổi tiền tham lam]</strong> Dùng thuật toán tham lam đổi <code>43</code> cent CHỈ dùng đồng 25¢, 10¢ và 1¢ (chú ý KHÔNG có đồng 5¢!). Cần tổng cộng bao nhiêu đồng xu?</li>
    <li><strong>[PT3 · Huffman ABL]</strong> Tìm số bit trung bình mỗi ký tự của mã Huffman với tần số <code>A: 0.45, B: 0.25, C: 0.15, D: 0.10, E: 0.05</code> bằng mẹo cộng các nút trong.</li>
    <li><strong>[PT3 · Ngăn xếp tiền tố]</strong> Tính giá trị biểu thức tiền tố <code>− * + 4 2 5 ↑ 3 2</code> bằng bảng ngăn xếp quét từ phải sang trái.</li>
  </ol>
  <p><strong>Kiểm trên máy của bạn:</strong> Lưu đoạn mã dưới đây thành <code>mini_pt_check.py</code> và chạy <code>python3 mini_pt_check.py</code> (Mac/Linux) hoặc <code>py mini_pt_check.py</code> (Windows).</p>
  <p><strong>Đạt khi:</strong> Bạn giải xong cả 6 câu trên giấy trong vòng 12 phút và khớp trọn 6 đáp số Python kiểm chứng: <strong>(1) <code>x &lt; −2 or x ≥ 5</code></strong>, <strong>(2) <code>60</code></strong>, <strong>(3) <code>1 + 2 = 3</code></strong>, <strong>(4) <code>10</code> đồng xu</strong>, <strong>(5) <code>2.0000</code> bit/ký tự</strong>, và <strong>(6) <code>21</code></strong>.</p>
</div>
<pre><code class="language-python">import heapq
import math

# Bai 1 (PT1): Phu dinh cua (-2 &lt;= x &lt; 5) tren mau so nguyen -5..8
lhs = [x for x in range(-5, 9) if not (-2 &lt;= x &lt; 5)]
rhs = [x for x in range(-5, 9) if (x &lt; -2) or (x &gt;= 5)]
print(f"P1: negation of (-2 &lt;= x &lt; 5) matches (x &lt; -2 or x &gt;= 5): {lhs == rhs}")

# Bai 2 (PT1): So nguyen duong 1..240 chia het cho 6 hoac 8
p2_formula = 240 // 6 + 240 // 8 - 240 // math.lcm(6, 8)
p2_brute = sum(1 for x in range(1, 241) if x % 6 == 0 or x % 8 == 0)
print(f"P2: divisible by 6 or 8 in 1..240 -&gt; formula={p2_formula}, brute={p2_brute}")

# Bai 3 (PT2): 4^35 mod 11 va (-97) mod 11
p3_pow = pow(4, 35, 11)
p3_neg = (-97) % 11
print(f"P3: 4^35 mod 11 = {p3_pow}, -97 mod 11 = {p3_neg}, sum = {p3_pow + p3_neg}")

# Bai 4 (PT2): Greedy Change-Making cho 43 cent chi dung 25c, 10c, 1c (khong co 5c!)
rem = 43
q = rem // 25; rem %= 25
d = rem // 10; rem %= 10
p = rem
print(f"P4: 43 cents (25c, 10c, 1c) -&gt; {q}*25 + {d}*10 + {p}*1 = {q + d + p} coins")

# Bai 5 (PT3): Huffman cho A:0.45, B:0.25, C:0.15, D:0.10, E:0.05
freqs = {"A": 0.45, "B": 0.25, "C": 0.15, "D": 0.10, "E": 0.05}
heap = [(w, i, k) for i, (k, w) in enumerate(sorted(freqs.items()))]
heapq.heapify(heap)
uid = len(heap)
internals = []
while len(heap) &gt; 1:
    w1, _, k1 = heapq.heappop(heap)
    w2, _, k2 = heapq.heappop(heap)
    w = round(w1 + w2, 6)
    internals.append(w)
    heapq.heappush(heap, (w, uid, f"({k1}+{k2})"))
    uid += 1
print(f"P5: Huffman internal weights = {internals}, ABL = {sum(internals):.4f}")

# Bai 6 (PT3): Gia tri tien to "- * + 4 2 5 ^ 3 2"
pre = ["-", "*", "+", "4", "2", "5", "^", "3", "2"]
st = []
for tok in reversed(pre):
    if tok.isdigit():
        st.append(int(tok))
    else:
        a = st.pop()
        b = st.pop()
        if tok == "+": st.append(a + b)
        elif tok == "-": st.append(a - b)
        elif tok == "*": st.append(a * b)
        elif tok == "^": st.append(a ** b)
print(f"P6: prefix '- * + 4 2 5 ^ 3 2' = {st[0]}")</code></pre>
<div class="out">P1: negation of (-2 &lt;= x &lt; 5) matches (x &lt; -2 or x &gt;= 5): True
P2: divisible by 6 or 8 in 1..240 -&gt; formula=60, brute=60
P3: 4^35 mod 11 = 1, -97 mod 11 = 2, sum = 3
P4: 43 cents (25c, 10c, 1c) -&gt; 1*25 + 1*10 + 8*1 = 10 coins
P5: Huffman internal weights = [0.15, 0.3, 0.55, 1.0], ABL = 2.0000
P6: prefix '- * + 4 2 5 ^ 3 2' = 21</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Contrapositive (Mệnh đề phản đảo <code>¬q → ¬p</code>)</span><span class="v">Dạng biến đổi DUY NHẤT tương đương logic với <code>p → q</code>; dùng liên tục để nhận ra lập luận Modus Tollens hợp lệ.</span></div>
  <div class="kv"><span class="k">Short truth table (Bảng chân trị rút gọn)</span><span class="v">Cách thử nhanh 1 dòng phản ví dụ (ép <code>T → F</code>) thay vì kẻ đủ <code>2<sup>n</sup></code> dòng.</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion (Bao hàm–loại trừ)</span><span class="v">Công thức <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>; chống đếm trùng phần giao bằng <code>lcm(a, b)</code> trong bài chia hết.</span></div>
  <div class="kv"><span class="k">Division Algorithm (Thuật toán chia Rosen)</span><span class="v"><code>a = dq + r</code> với số dư KHÔNG âm <code>0 ≤ r &lt; d</code> — kể cả khi <code>a &lt; 0</code>.</span></div>
  <div class="kv"><span class="k">Fast Modular Exponentiation (Luỹ thừa mô-đun nhanh)</span><span class="v">Tính <code>a<sup>e</sup> mod m</code> trong <code>O(log e)</code> bước bằng bình phương liên tiếp theo các bit nhị phân của <code>e</code>.</span></div>
  <div class="kv"><span class="k">Settled set <code>S</code> (Tập đỉnh cố định trong Dijkstra)</span><span class="v">Các đỉnh đã chốt khoảng cách ngắn nhất từ nguồn; mỗi vòng chốt đỉnh chưa thuộc <code>S</code> có nhãn nhỏ nhất.</span></div>
  <div class="kv"><span class="k">Average Bit Length — ABL (Độ dài bit trung bình)</span><span class="v">Số bit kỳ vọng cho một ký tự mã Huffman: <code>Σ p<sub>k</sub> · l<sub>k</sub></code>, bằng đúng tổng trọng số các nút trong vừa gộp.</span></div>
  <div class="kv"><span class="k">Prefix / Postfix Notation (Ký pháp tiền tố / hậu tố)</span><span class="v">Biểu thức không ngoặc thu từ duyệt tiền/hậu thứ tự cây biểu thức, tính bằng ngăn xếp (tiền tố: phải→trái; hậu tố: trái→phải).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Nắm chắc 3 chặng PT và cú bẻ thứ tự Đếm cơ bản:</strong> PT1 (Buổi 18, 10%) = Logic + Tập hợp/Hàm/Dãy + <strong>Đếm cơ bản (Bài 6.2)</strong>; PT2 (Buổi 38, 10%) = Thuật toán/Big-O + Số học + Quy nạp/Đệ quy/Truy hồi; PT3 (Buổi 60, 10%) = Đồ thị + Cây.</li>
  <li><strong>Chạy đúng đồng hồ 3 lượt (30 phút):</strong> Lượt 1 (phút 0–10) gom câu ăn ngay; Lượt 2 (phút 10–24) kẻ bảng nháp theo khuôn cho câu tính tay; Lượt 3 (phút 24–30) chốt 1–2 câu khó và rà soát toàn bài, không để trống câu nào (hỏi giảng viên xem có trừ điểm sai không).</li>
  <li><strong>Đọc từ khoá tiếng Anh mở ngay 7 quy trình cốt lõi + 2 mẫu mở rộng PT2/PT3:</strong> bảng chân trị rút gọn, phản đảo/Modus Tollens, bao hàm–loại trừ dùng <code>lcm</code>, bình phương mô-đun nhị phân, bảng Dijkstra, tổng nút trong Huffman, và bảng ngăn xếp tiền/hậu tố — cộng thêm Big-O/Định lý thợ/chạy tay 1-based và Euler–Hamilton/Prim–Kruskal/bất biến đẳng cấu.</li>
  <li><strong>Chặn đứng 10 bẫy mất điểm:</strong> Đảo/Nghịch vs Phản đảo, <code>¬(p → q) ≡ p ∧ ¬q</code>, phần tử lặp trong tập, thứ tự <code>g ∘ f</code>, <code>mod</code> số âm, thiếu xu 5¢ trong Greedy, <code>j := m</code> của Binary Search Rosen, <code>W<sub>n</sub></code> có <code>n + 1</code> đỉnh, <code>2|E|</code> chữ số 1 trong ma trận kề, và thứ tự toán hạng ngăn xếp.</li>
  <li><strong>Luôn tự kiểm 5 giây trước khi nộp:</strong> số dư nằm trong <code>[0, d − 1]</code>, tổng bậc chẵn, cây có <code>n − 1</code> cạnh, và thử giá trị biên nhỏ cho mọi câu công thức tổng quát.</li>
  <li><strong>Bước tiếp theo:</strong> Vào Phòng thi bấm giờ luyện ngay các bộ đề <code>PT</code> thật, rồi học tiếp <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2</a> để nâng tốc lên 50 câu / 60 phút cho kỳ thi Final Exam.</li>
</ul>

<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề Progress Test MAD101 trong Phòng thi</span><span class="lc-sub">Bấm giờ 15 câu / 30 phút với các bộ đề PT1, PT2, PT3 sát đề thật FPTU.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 9.2 — Cách làm bài thi cuối kỳ MAD101 (50 câu trong 60 phút)</span><span class="lc-sub">Nâng chiến lược lên nhịp 70 giây/câu, bẫy liên chương và kỹ năng làm câu chọn hai của FE.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: DSA Interview Bài 10.4 — Bài test online (OA) bấm giờ</span><span class="lc-sub">Áp dụng đúng kỷ luật chia lượt thời gian và kiểm nhanh kết quả vào bài test tuyển dụng thực tế.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python chuẩn — itertools</span><span class="lc-sub">Tài liệu chính thức cho product, permutations, combinations dùng kiểm bảng chân trị và bài toán đếm.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình và bộ bài tập miễn phí về chứng minh, số học mô-đun, đếm và lý thuyết đồ thị.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — How to take the MAD101 final exam: 50 questions in 60 minutes, traps and self-checks|||9.2 — Cách làm bài thi cuối kỳ MAD101: 50 câu trong 60 phút, bẫy và cách tự kiểm",
      slug: "mad101-d9-2-cach-lam-fe",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bản đồ đề thi cuối kỳ FE MAD101 (50 câu / 60 phút, phủ cả 8 chương), chiến lược 3 lượt ~70 giây/câu, xử lý câu chọn hai & None, 5 phép tự kiểm 10 giây, 7 cặp hay nhầm, 6 ví dụ tính tay (gồm Dijkstra & Huffman) và Mini-FE 10 câu kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 9 · Lesson 9.2 · Exam Prep — Final Exam (FE · 50 Questions · 60 Minutes · 40% Weight)</span>
<h2>How to take the MAD101 final exam: 50 questions in 60 minutes, traps and self-checks</h2>
<p class="lead">The MAD101 Final Exam (FE) is a completely different race from the three Progress Tests. Instead of 15 questions on 2–3 chapters in 30 minutes (2 minutes per question), you face <strong>50 computer-graded questions across all 8 chapters in 60 minutes</strong> — roughly <strong>72 seconds per question</strong> — carrying <strong>40% of your final course grade</strong> with a hard completion floor of <strong>4.0 / 10</strong>. Below 4.0 on the FE means failing the course regardless of how high your Progress Tests and Assignments were. This lesson equips you with the real FE chapter map, a 60-minute three-pass pacing system, 10-second self-checks that catch silent hand-calculation bugs, a side-by-side breakdown of the 7 most confused concept pairs on real FE papers, and 6 Python-verified worked examples targeting core FE question patterns.</p>

<div class="callout warn"><strong>Note on the older FE summary article:</strong> If you read the brief legacy note <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-final-exam-fe">FE — the 60-minute final exam</a>, it warned cautiously that an older syllabus export did not specify the question format. Under the current FPTU FLM syllabus (sylID 13144, Decision 932/QĐ-ĐHFPT, 22/08/2025) and the actual MAD101 exam bank in the Exam Room, the FE is <strong>50 computer-graded multiple-choice questions in 60 minutes</strong>, covering all chapters with <strong>at least 6 questions per chapter</strong>, including a small share (~10%) aligned with ABET a2 problem-solving outcomes and occasional <strong>"Choose TWO"</strong> items alongside <strong>"None of the other choices is correct"</strong> options.</div>

<h3>1. What the MAD101 Final Exam Actually Covers (FLM Syllabus vs. Real FE Papers)</h3>
<p>According to the official FLM syllabus (sylID 13144), MAD101 has 60 class sessions across 8 Course Learning Outcomes (CLO1–CLO8), mapping to Kenneth Rosen's <em>Discrete Mathematics and Its Applications</em> (7th/6th ed.). Unlike the Progress Tests — which split the syllabus into three slices (see <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Lesson 9.1</a>) — the Final Exam draws from <strong>every chapter you studied</strong>, guaranteeing <strong>at least 6 questions per FLM chapter</strong>. To pass MAD101, every assessment component must be strictly greater than 0, your FE score must be at least <strong>4.0 / 10</strong> (20 correct questions out of 50), and your weighted total must be at least <strong>5.0 / 10</strong>.</p>

<div class="formula"><span class="lbl">MAD101 Pass Condition &amp; FE Pace Budget (FLM sylID 13144)</span>Pass ⇔ (every component &gt; 0) ∧ (FE ≥ 4.0) ∧ (Total ≥ 5.0)<br>Average pace = 60 min / 50 questions = 1.2 min/question = 72 seconds/question ≈ 70 seconds/question</div>
<ul>
  <li><strong>Every component &gt; 0:</strong> 3 Progress Tests (30%), 2 Assignments (20%), 1 Programming Assignment (10%), Final Exam (40%). Missing one component completely (0 points) fails the course.</li>
  <li><strong>FE ≥ 4.0:</strong> With 50 equal-weight questions, each question is worth <strong>0.2 points</strong> on the 10-point scale, so <strong>20 / 50 correct = 4.0</strong> (minimum floor), <strong>25 / 50 = 5.0</strong>, and <strong>35 / 50 = 7.0</strong>.</li>
  <li><strong>Pace intuition (~70 s/question):</strong> That budget includes reading English wording, sketching a diagram or table on scratch paper, clicking the answer, and running a quick sanity check. Spending 5 minutes on a single graph isomorphism question burns the time of 4 easy questions.</li>
</ul>

<p>Inspecting real FE papers from the MAD101 exam bank reveals two crucial structural facts that students rarely notice until exam day:</p>
<ol>
  <li><strong>Question ordering is NOT guaranteed to follow chapters.</strong> Some FE sets run roughly from Chapter 1 through Chapter 8 and then add a mixed wrap-up block at the end (questions 42–50), while other FE sets shuffle all 50 questions randomly from Question 1 to Question 50. Never assume "Question 1 is always easy propositional logic" — Question 1 on a shuffled paper can be graph isomorphism or a tree traversal.</li>
  <li><strong>Question types distribute across every chapter qualitatively in predictable families.</strong> You do not need to memorize fake percentages — instead, map each chapter to the exact question families that keep recurring on real FE papers and the English keywords that announce them immediately:</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Web Ch. (FLM · Rosen · CLO)</th>
      <th>Recurring FE question families (qualitative, from real FE papers)</th>
      <th>English keywords in the prompt</th>
      <th>Review lesson</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ch1 Logic</strong> (FLM 1.1–1.5 · R 1.1–1.6 · CLO1)</td>
      <td>Bitwise XOR/AND/OR, truth table matching, translating English ↔ logic (conditional, <code>∀</code>/<code>∃</code>, nested quantifiers), logical equivalences, negating quantified implications, valid vs. invalid arguments.</td>
      <td><em>equivalent to, tautology, contradiction, translate, negation, valid argument, reasonable to conclude</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7</a></td>
    </tr>
    <tr>
      <td><strong>Ch2 Sets, Functions, Sequences</strong> (FLM 2.1–2.4 · R 2.1–2.4 · CLO2)</td>
      <td>Bit string representation of subsets &amp; intersection, power set <code>P(A)</code> &amp; <code>|A × B|</code>, set identities, checking whether a rule is a valid function, one-to-one/onto/bijection, composition <code>f ∘ g</code> with floor/ceiling, arithmetic progression &amp; double summation <code>ΣΣ</code>.</td>
      <td><em>bit string, disjoint, power set, cardinality, one-to-one, onto, composition, double summation</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">2.6</a></td>
    </tr>
    <tr>
      <td><strong>Ch3 Algorithms &amp; Big-O</strong> (FLM 3.1–3.3 · R 3.1–3.3 · CLO3)</td>
      <td>Reading Rosen pseudocode (what does it output?), tracing Binary Search sublist or Insertion Sort after iteration <code>j</code>, Greedy change-making coin count, "least integer <code>n</code> such that <code>f(x)</code> is <code>O(x<sup>n</sup>)</code>", "which function is NOT <code>O(g)</code>", counting loop operations, largest <code>n</code> solvable in 1 second.</td>
      <td><em>output of the algorithm, after iteration, least integer n, NOT O(…), number of operations, within one second</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4</a></td>
    </tr>
    <tr>
      <td><strong>Ch4 Number Theory</strong> (FLM 3.4–3.6 · R 4.1–4.3, 4.5–4.6 · CLO4)</td>
      <td>Positive &amp; negative <code>a mod m</code>, base conversions (hex/dec ↔ binary), fast modular exponentiation <code>a<sup>e</sup> mod m</code>, relatively prime count <code>φ(n)</code>, exponent of a prime in <code>n!</code>, division count of Euclidean algorithm, <code>lcm/gcd</code>, LCG pseudorandom sequence, Caesar &amp; Affine cipher encrypt/decrypt.</td>
      <td><em>mod, relatively prime, prime factorization of n!, how many divisions, hexadecimal/binary, pseudorandom, encode/decode</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-6-ung-dung-dong-du">4.6</a></td>
    </tr>
    <tr>
      <td><strong>Ch5 Induction &amp; Recursion</strong> (FLM 4.1–4.4 · R 5.1–5.4 · CLO5)</td>
      <td>Finding which <code>P(n)</code> are true (base case threshold), membership in a recursively defined set of pairs or integers, computing <code>f(3)</code> or <code>f(4)</code> from recursive formula, tracing recursive pseudocode, distinguishing recursive vs. iterative procedures, merge comparison count.</td>
      <td><em>defined recursively, which pair is in S, recursive algorithm, how many comparisons to merge</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5</a></td>
    </tr>
    <tr>
      <td><strong>Ch6 Counting &amp; Recurrences</strong> (FLM 5.1, 7.1, 7.3 · R 6.1, 6.3, 8.1, 8.3 · CLO6)</td>
      <td>Number of one-to-one functions <code>Y → X</code> (watch duplicates in sets &amp; pigeonhole = 0!), digit strings with exact counts, inclusion–exclusion ("divisible by a or b", "NOT divisible by both a and b"), word-problem recurrences (rabbits, bit strings), forward/backward evaluation of divide-and-conquer recurrences <code>f(n) = a·f(n/b) + g(n)</code>.</td>
      <td><em>one-to-one functions, between … inclusive, not exceeding, NOT divisible by both, recurrence relation</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a></td>
    </tr>
    <tr>
      <td><strong>Ch7 Graphs</strong> (FLM 9.1–9.6 · R 10.1–10.6 · CLO7)</td>
      <td>Valid degree sequence, handshaking edge count, max edges in simple or complete bipartite graph, degree sequence of <code>W<sub>n</sub></code>, number of 1s in adjacency matrix, adjacency list check, graph isomorphism (+ exact reason), cut vertices &amp; bridges, strongly connected component size, paths of length <code>r</code> in <code>K<sub>n</sub></code> or <code>K<sub>m,n</sub></code>, Euler &amp; Hamilton circuits/paths, Dijkstra shortest path or <code>k</code>-th vertex chosen.</td>
      <td><em>degree sequence, adjacency matrix, isomorphic, cut vertex/edge, strongly connected, length r, Euler, Hamilton, Dijkstra</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">7.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.7</a></td>
    </tr>
    <tr>
      <td><strong>Ch8 Trees</strong> (FLM 10.1–10.5 · R 11.1–11.5 · CLO8)</td>
      <td>Rooted tree terms (ancestors, height), full <code>m</code>-ary tree counting (leaves, internal vertices, edges, balanced minimum leaves), prefix code verification &amp; decoding, Huffman average bits per character, prefix/postfix evaluation &amp; conversion, edges removed to form spanning tree, DFS spanning tree (alphabetical order), Prim/Kruskal MST total weight and <code>k</code>-th edge added.</td>
      <td><em>ancestors, full m-ary tree, balanced, prefix code, Huffman, prefix/postfix notation, spanning tree, Prim, Kruskal</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-2-cay-m-phan">8.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a></td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Fast-score layer</span><span class="lz-v">Logic translation, bit strings, power set size, valid degree sequences, special graph formulas (<code>K<sub>n</sub>, C<sub>n</sub>, W<sub>n</sub>, Q<sub>n</sub>, K<sub>m,n</sub></code>), full <code>m</code>-ary tree formulas, prefix code check — solvable in <strong>20–45 seconds</strong> each.</span></div>
  <div class="lz-layer"><span class="lz-k">Table-trace layer</span><span class="lz-v">Euclidean algorithm, modular exponentiation, Insertion Sort / Binary Search trace, LCG pseudorandom / Affine cipher, Huffman tree, prefix/postfix stack — solvable in <strong>60–110 seconds</strong> with disciplined scratch-paper tables.</span></div>
  <div class="lz-layer"><span class="lz-k">Trap-heavy layer</span><span class="lz-v">Graph isomorphism (especially 6–8 vertices), Prim/Kruskal <code>k</code>-th edge with reverse tie-breaking, Dijkstra with many edges, nested quantifiers with tricky domains, "Choose TWO" and "None of the other choices" — save for Pass 2/3 so they never sabotage Pass 1.</span></div>
</div>

<h3>2. The 60-Minute 3-Pass Strategy — Surviving ~70 Seconds per Question</h3>
<p>Think of the 60-minute FE like a backend server handling 50 incoming requests under a strict 60-second SLA: if a single heavy query blocks the event loop for 6 minutes, 20 cheap requests time out behind it. The number-one reason prepared students fail MAD101 FE is not lack of math knowledge — it is spending 15 minutes wrestling with one messy graph isomorphism diagram or one 9-vertex Prim grid on Question 18, and then blindly guessing the last 12 easy questions when the timer hits 02:00.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pass 1 (0–25 min)</span><span class="lz-t">Sweep all 50, lock 25–30 fast wins</span><span class="lz-d">Scan Q1 → Q50 in order. Solve every question you can finish cleanly in under 60 seconds. If a question needs a big table (Dijkstra, 9-vertex Prim, 8-vertex isomorphism) or feels foggy after 25 seconds, <strong>flag it and move on immediately</strong>. Goal at minute 25: 25+ solid points locked in (already past the 4.0 floor!).</span></div>
  <div class="lz-step"><span class="lz-k">Pass 2 (25–50 min)</span><span class="lz-t">Execute table-trace &amp; multi-step problems</span><span class="lz-d">Return only to flagged calculation questions: Dijkstra table, Prim/Kruskal edge list, Huffman tree, prefix/postfix stack, Euclid division count, backward divide-and-conquer, inclusion–exclusion. Budget ~90–120 seconds each and run a 10-second sanity check right after writing the number.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 3 (50–60 min)</span><span class="lz-t">Crack hard traps, "Choose TWO", &amp; zero blanks</span><span class="lz-d">Tackle the 3–5 hardest items (isomorphism, tricky "Choose TWO", ambiguous "None of the other choices"). Eliminate clearly impossible options first, verify you have <strong>zero unanswered questions</strong>, and in the final 2 minutes re-check flagged arithmetic signs and "NOT" keywords.</span></div>
</div>

<h4>How to handle two special FE question formats</h4>
<ul>
  <li><strong>"Choose TWO" / "Choose all the right answers" items:</strong> The exam bank includes multi-select items where partial credit is typically not granted — picking 1 right and 1 wrong scores 0. Treat each option as an independent True/False mini-problem: test it with a small counterexample or exact computation. Notice the combinatorics behind guessing (verified by Monte Carlo in Section 🐍): among 5 options, guessing 1 answer blindly gives <code>1 / 5 = 20%</code>, whereas guessing a pair blindly gives only <code>1 / C(5, 2) = 1 / 10 = 10%</code> — half the odds! However, if you eliminate just 2 clearly false options, only <code>C(3, 2) = 3</code> pairs remain (<code>33.33%</code>), more than tripling your chance.</li>
  <li><strong>"None of the other choices is correct":</strong> This option appears on a large fraction of FE questions and is genuinely the right answer on several real FE questions (for example, when an adjacency list misses one edge, when all three drawn graphs lack a Hamilton circuit, or when the longest simple circuit of <code>W<sub>10</sub></code> has 11 edges instead of 10). Never fear choosing it, and never pick it out of laziness: compute your own exact answer first, run a 10-second self-check, and pick "None" only when every printed option fails your verified value.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Falling for "None of the other choices" because of a tiny off-by-one bug.</strong> Suppose a question asks how many integers from 100 to 600 inclusive are not divisible by both 6 and 9. The real count is 473, and the printed options are 472, 491, 390, 480, and "None of the other choices is correct". A student who forgets the <code>+ 1</code> in <code>600 − 100 + 1 = 501</code> gets 472 — which sits right there as a planted distractor! Always double-check endpoints (<code>b − a + 1</code>), zero-indexing vs. 1-indexing, and <code>lcm(a, b)</code> vs. <code>a · b</code> before trusting a matching option or picking "None".</p></div>

<h3>3. The 10-Second Self-Check Toolkit (Catch Bugs Before Clicking Next)</h3>
<p>When you are working at 70 seconds per question, you do not have time to redo every calculation twice from scratch. Instead, you need <strong>independent structural checks</strong> — quick invariants that take 5–15 seconds and fail loudly whenever you made a sign error, off-by-one error, or misremembered formula.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Plug small <code>n</code> (<code>n = 1, 2, 3</code>) into any symbolic formula</div><div class="lz-nsub">Unsure if leaves in a full <code>m</code>-ary tree is <code>[(m − 1)v + 1] / m</code> or <code>(m − 1)v + 1</code>? Test the tiniest full binary tree (<code>m = 2</code>, 1 root + 2 leaves → <code>v = 3, l = 2</code>). Only the true formula outputs 2. Same trick works for <code>K<sub>m,n</sub></code> adjacency matrix 0s (test <code>K<sub>1,2</sub></code>) and sum formulas (test <code>n = 1, 2</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Parity &amp; Handshaking check on every graph</div><div class="lz-nsub">For any undirected graph, <code>Σ deg(v) = 2|E|</code> must be <strong>even</strong>, so the number of odd-degree vertices must be <strong>even</strong>. For a simple graph on <code>n</code> vertices, maximum degree ≤ <code>n − 1</code>, and a graph cannot simultaneously contain both a vertex of degree <code>0</code> and a vertex of degree <code>n − 1</code>. Number of 1s in a simple undirected adjacency matrix is always <code>2|E|</code> (even!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>n − 1</code> edges &amp; <code>i + l = n</code> check on every tree / MST</div><div class="lz-nsub">Every tree and every spanning tree (DFS, BFS, Prim, Kruskal) on <code>n</code> vertices has <strong>exact edge count <code>n − 1</code></strong>. Edges to remove from a connected graph = <code>|E| − (n − 1)</code>. In a full <code>m</code>-ary tree, <code>|E| = n − 1 = m · i</code> must be divisible by <code>m</code>, and <code>i + l = n</code> must hold exactly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Remainder bounds &amp; complement sum for <code>mod</code></div><div class="lz-nsub">Under Rosen's division algorithm, <code>r = a mod d</code> MUST satisfy <code>0 ≤ r &lt; d</code> (never negative, never equal to <code>d</code>). Whenever <code>d</code> does not divide <code>a</code>, <code>(a mod d) + (−a mod d) = d</code>. Check this 2-second sum on every negative-mod problem!</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Plug-back &amp; parity walk check</div><div class="lz-nsub">Solved a backward divide-and-conquer recurrence for <code>f(1)</code>? Plug <code>f(1)</code> forward 3–5 steps to confirm it reproduces <code>f(n)</code>. Counting walks in a bipartite graph <code>K<sub>m,n</sub></code>? Walks between <strong>opposite sides</strong> always have <strong>odd length</strong> (so length 2 or 4 gives 0 immediately!); walks between the <strong>same side</strong> always have <strong>even length</strong>.</div></div></div>
</div>

<div class="formula"><span class="lbl">Core FE Sanity-Check Identities (Rosen Ch. 4, 6, 10, 11)</span>(a mod d) + (−a mod d) = d  (when d ∤ a, d &gt; 0) · 0 ≤ r &lt; d<br>Σ deg(v) = 2|E| · simple graph: |E| ≤ n(n − 1) / 2 · adj matrix 1s = 2|E|<br>Tree / MST on n vertices: |E| = n − 1 · full m-ary tree: n = m·i + 1, l = (m − 1)·i + 1, i + l = n</div>

<h3>4. The 7 Concept Pairs Students Most Often Confuse on the FE</h3>
<p>Real FE distractors are not random numbers — exam writers systematically craft wrong options by swapping one half of a closely related concept pair. Master these 7 pairs so you spot the swap in 3 seconds.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pairs 1–2</span><span class="lz-t">Logic &amp; Quantifiers</span><span class="lz-d">Converse vs. Contrapositive (only contrapositive equals <code>p → q</code>) · <code>∀x ∃y</code> vs. <code>∃y ∀x</code> (order decides whether <code>y</code> can vary with <code>x</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Pairs 3–4</span><span class="lz-t">Functions &amp; Number Theory</span><span class="lz-d">One-to-one vs. Onto on <code>ℤ</code> vs. <code>ℝ</code> (same formula, different domain/codomain ⇒ different verdict) · Negative <code>mod</code> in Rosen/Python vs. C/Java.</span></div>
  <div class="lz-step"><span class="lz-k">Pairs 5–7</span><span class="lz-t">Graphs &amp; Trees</span><span class="lz-d">Euler (every edge) vs. Hamilton (every vertex) · Prim (grow one tree) vs. Kruskal (global cheapest edges) · Preorder (root first, right→left stack) vs. Postorder (root last, left→right stack).</span></div>
</div>

<h4>Pair 1: Converse (<code>q → p</code>) vs. Contrapositive (<code>¬q → ¬p</code>) — plus Inverse &amp; Negation</h4>
<p>Intuition: think of an access-control rule on a server: <em>"If you are an admin (<code>p</code>), then you can delete posts (<code>q</code>)"</em> (<code>p → q</code>). If someone <em>cannot</em> delete posts (<code>¬q</code>), they definitely are <em>not</em> an admin (<code>¬p</code>) — that is the <strong>contrapositive</strong> (<code>¬q → ¬p</code>), 100% logically equivalent to <code>p → q</code>. By contrast, saying "if you can delete posts then you are an admin" (<code>q → p</code>, the <strong>converse</strong>) or "if you are not an admin then you cannot delete posts" (<code>¬p → ¬q</code>, the <strong>inverse</strong>) is <strong>NOT equivalent</strong> — a moderator might also delete posts! And the <strong>negation</strong> of <code>p → q</code> is NOT an implication at all: <code>¬(p → q) ≡ p ∧ ¬q</code> ("you are an admin AND you cannot delete posts").</p>

<h4>Pair 2: Quantifier Order <code>∀x ∃y P(x, y)</code> vs. <code>∃y ∀x P(x, y)</code></h4>
<p>Intuition: read left to right as a two-player game. In <code>∀x ∃y P(x, y)</code> ("for every <code>x</code>, there exists a <code>y</code>"), the adversary picks <code>x</code> first and you pick <code>y</code> <em>depending on <code>x</code></em>. In <code>∃y ∀x P(x, y)</code> ("there exists ONE single <code>y</code> that works for every <code>x</code>"), you must lock in one universal <code>y</code> before seeing <code>x</code>. On the integers <code>ℤ</code> with <code>x + y = 0</code>: <code>∀x ∃y (x + y = 0)</code> is <strong>True</strong> (choose <code>y = −x</code>), while <code>∃y ∀x (x + y = 0)</code> is <strong>False</strong> (no single integer cancels every integer at once). Also watch the pairing trap: <code>∀x</code> pairs with implication <code>→</code> (<code>∀x (Student(x) → Smart(x))</code>), whereas <code>∃x</code> pairs with conjunction <code>∧</code> (<code>∃x (Student(x) ∧ Smart(x))</code>).</p>

<h4>Pair 3: One-to-One (Injective) vs. Onto (Surjective) on <code>ℤ</code> vs. <code>ℝ</code></h4>
<p>Intuition: think of assigning students (domain) to exam seats (codomain). <strong>One-to-one</strong> means no two students share the same seat (<code>f(a) = f(b) ⇒ a = b</code>). <strong>Onto</strong> means every seat in the room is occupied (for every <code>y</code> in the codomain, some <code>x</code> hits <code>y</code>). Always inspect the domain and codomain BEFORE looking at the formula! Take <code>f(x) = 2x + 1</code>: on <code>ℝ → ℝ</code>, solving <code>2x + 1 = y</code> gives <code>x = (y − 1) / 2 ∈ ℝ</code>, so it is <strong>both one-to-one and onto (bijective)</strong>. On <code>ℤ → ℤ</code>, the exact same formula is still <strong>one-to-one</strong>, but <strong>NOT onto</strong> because even integers like <code>y = 2</code> require <code>x = 0.5 ∉ ℤ</code>. What if the formula is <code>g(x) = x<sup>2</sup></code>? On <code>ℤ → ℤ</code> it is neither (<code>g(−2) = g(2) = 4</code> breaks one-to-one; <code>y = −1</code> and <code>y = 2</code> break onto); restrict domain to <code>ℕ</code> and it becomes one-to-one (still not onto <code>ℕ</code>).</p>

<h4>Pair 4: Negative <code>mod</code> in Rosen / Python vs. C / Java / JavaScript</h4>
<p>Rosen Section 4.1 defines the division algorithm as <code>a = d · q + r</code> with <strong><code>0 ≤ r &lt; d</code></strong> (for divisor <code>d &gt; 0</code>). Even when <code>a</code> is negative, the remainder <code>r = a mod d</code> is <strong>nonnegative</strong>! So <code>−173 = 29 · (−6) + 1</code> gives <code>−173 div 29 = −6</code> and <code>−173 mod 29 = 1</code> (Python's <code>-173 % 29</code> agrees: <code>1</code>). By contrast, C, Java, and JavaScript truncate the quotient toward zero (<code>−5</code>) and return a negative remainder <code>−28</code>. On the MAD101 FE, <strong>always follow Rosen</strong> (nonnegative remainder).</p>

<h4>Pair 5: Euler vs. Hamilton Paths and Circuits</h4>
<p>Memory anchor: <strong>E</strong>uler = <strong>E</strong>dges (traverse every <em>edge</em> exactly once; vertices may repeat); <strong>H</strong>amilton = <strong>H</strong>eads / Vertices (visit every <em>vertex</em> exactly once; edges may be skipped). Historical anchor: Leonhard Euler solved the Seven Bridges of Königsberg in 1736 (origin of graph theory), and William Rowan Hamilton created the Icosian game in 1857. Because Euler only depends on local edge parity, it has an exact if-and-only-if test (connected undirected graph: <strong>Euler circuit ⇔ 0 odd-degree vertices</strong>; <strong>Euler path ⇔ 0 or 2 odd-degree vertices</strong>; directed weakly connected graph: Euler circuit ⇔ <code>deg<sup>+</sup>(v) = deg<sup>−</sup>(v)</code> for all <code>v</code>). Hamilton has <strong>no simple necessary-and-sufficient degree test</strong>, so FE questions test quick refutation tricks: a graph has NO Hamilton circuit if it has a vertex of degree 1 (pendant vertex), a cut vertex, or is bipartite with unequal partition sizes (like <code>K<sub>2,3</sub></code> or a <code>3 × 3</code> grid with 5 black and 4 white squares!).</p>

<h4>Pair 6: Prim's Algorithm vs. Kruskal's Algorithm (Minimum Spanning Tree)</h4>
<p>Both Prim (1957) and Kruskal (1956) find a Minimum Spanning Tree (MST) of a connected weighted undirected graph with exactly <code>n − 1</code> edges and the same minimum total weight. The difference that FE exams love to ask is the <strong>order in which edges are added</strong>: <strong>Prim</strong> starts at a chosen root vertex (or lightest edge) and grows <strong>one connected tree</strong> step by step, always adding the cheapest edge connecting a visited vertex to an unvisited vertex. <strong>Kruskal</strong> ignores connectivity along the way: it sorts <strong>all edges globally</strong> by increasing weight and greedily adds the cheapest edge that does not form a cycle (growing a forest of separate islands that eventually merge). Also read tie-breaking rules carefully — some FE questions specify reverse alphabetical order (e.g., <code>de</code> before <code>bc</code>)!</p>

<h4>Pair 7: Preorder (Prefix) vs. Postorder (Postfix) Traversal and Evaluation</h4>
<p>On a rooted tree, <strong>Preorder</strong> visits <code>Root → Left → Right</code> (produces Polish <strong>prefix</strong> notation), <strong>Inorder</strong> visits <code>Left → Root → Right</code> (infix, needs parentheses), and <strong>Postorder</strong> visits <code>Left → Right → Root</code> (Reverse Polish <strong>postfix</strong> notation). The deadliest FE trap is operand order when evaluating non-commutative operators (<code>−</code>, <code>/</code>, <code>↑</code>) with a stack:</p>
<ul>
  <li><strong>Prefix evaluation:</strong> scan <strong>RIGHT → LEFT</strong>. Push numbers. When you see operator <code>op</code>, pop <code>a</code> FIRST, then pop <code>b</code> SECOND, and push <code>a op b</code>.</li>
  <li><strong>Postfix evaluation:</strong> scan <strong>LEFT → RIGHT</strong>. Push numbers. When you see operator <code>op</code>, pop <code>b</code> (right operand) FIRST, then pop <code>a</code> (left operand) SECOND, and push <code>a op b</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Confused pair</th>
      <th>Concept A (what it really means)</th>
      <th>Concept B (how it differs)</th>
      <th>3-second FE check</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Converse vs. Contrapositive</td>
      <td>Converse: <code>q → p</code> (NOT equivalent to <code>p → q</code>).</td>
      <td>Contrapositive: <code>¬q → ¬p</code> (EQUIVALENT to <code>p → q</code>).</td>
      <td>Flip AND negate both = equivalent. Flip only = trap.</td>
    </tr>
    <tr>
      <td>2</td>
      <td><code>∀x ∃y</code> vs. <code>∃y ∀x</code></td>
      <td><code>∀x ∃y</code>: <code>y</code> may depend on <code>x</code>.</td>
      <td><code>∃y ∀x</code>: ONE single <code>y</code> works for all <code>x</code>.</td>
      <td><code>∃∀ ⇒ ∀∃</code>, never automatically reverse.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>1-to-1 / Onto on <code>ℤ</code> vs. <code>ℝ</code></td>
      <td>On <code>ℝ</code>, linear <code>2x + 1</code> hits every real.</td>
      <td>On <code>ℤ</code>, <code>2x + 1</code> misses all even integers.</td>
      <td>Always check domain &amp; codomain first; test <code>y = 0, 1, 2</code>.</td>
    </tr>
    <tr>
      <td>4</td>
      <td>Negative <code>mod</code> (Rosen vs. C/Java)</td>
      <td>Rosen/Python: <code>0 ≤ r &lt; d</code> (always ≥ 0).</td>
      <td>C/Java/JS: keeps sign of dividend (negative).</td>
      <td>Check <code>(a mod d) + (−a mod d) = d</code> when <code>d ∤ a</code>.</td>
    </tr>
    <tr>
      <td>5</td>
      <td>Euler vs. Hamilton</td>
      <td>Euler = every <strong>edge</strong> once (check odd degrees: 0 or 2).</td>
      <td>Hamilton = every <strong>vertex</strong> once (check deg 1, cut vertex, bipartite balance).</td>
      <td><code>K<sub>2,4</sub></code>: Euler YES (all deg even), Hamilton NO (2 ≠ 4).</td>
    </tr>
    <tr>
      <td>6</td>
      <td>Prim vs. Kruskal</td>
      <td>Prim = grow 1 tree from start vertex (local frontier).</td>
      <td>Kruskal = sort all edges globally, skip cycles (forest merges).</td>
      <td>Same <code>n − 1</code> edges &amp; total weight; different <code>k</code>-th edge!</td>
    </tr>
    <tr>
      <td>7</td>
      <td>Preorder vs. Postorder</td>
      <td>Preorder = <code>N-L-R</code>; prefix eval scans <strong>R → L</strong> (pop <code>a</code>, then <code>b</code>).</td>
      <td>Postorder = <code>L-R-N</code>; postfix eval scans <strong>L → R</strong> (pop <code>b</code>, then <code>a</code>).</td>
      <td>Test <code>- 8 3</code> (prefix = <code>8 − 3 = 5</code>) vs <code>8 3 -</code> (postfix = <code>5</code>).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Applying C/Java's <code>%</code> or forgetting the domain on <code>f: ℤ → ℕ</code>.</strong> Two bugs hit programmers hardest on the FE because coding habits contradict exam conventions: (1) computing <code>−173 % 29 = −28</code> like Java/Node.js instead of Rosen's <code>1</code>, and (2) declaring <code>f(x) = 2x + 1</code> bijective without noticing the prompt wrote <code>f: ℤ → ℤ</code> instead of <code>f: ℝ → ℝ</code>. Circle the domain/codomain and the minus sign on scratch paper before doing any algebra.</p></div>

<h3>✍ Worked examples by hand</h3>
<p>The six worked examples below progress from quick foundational checks to full FE-level multi-step tables (including Dijkstra and Huffman), covering all 7 confused pairs and the highest-trap FE patterns. Each example follows the exact exam workflow: <em>spot keywords → choose rule → step-by-step hand work → 10-second self-check → Python verification</em>. For dedicated full-length drills on Big-O witness pairs <code>(C, k)</code>, mathematical induction (base + inductive step), and the Master Theorem, jump to the linked lessons right after Example 6.</p>

<h4>Example 1 (Ch1 &amp; Ch2): Converse vs. Contrapositive, Quantifier Order, and <code>ℤ</code> vs. <code>ℝ</code> Functions</h4>
<p><strong>Problem:</strong> (a) Given <code>p → q</code>, verify which of <code>q → p</code>, <code>¬q → ¬p</code>, and <code>p ∧ ¬q</code> is logically equivalent to <code>p → q</code> and which is its negation. (b) On the domain of integers <code>ℤ</code>, determine the truth values of <code>S<sub>1</sub>: ∀x ∃y (x + y = 0)</code> and <code>S<sub>2</sub>: ∃y ∀x (x + y = 0)</code>. (c) Classify <code>f(x) = 2x + 1</code> as a function <code>ℤ → ℤ</code> versus <code>ℝ → ℝ</code>, and classify <code>g(x) = x<sup>2</sup> − 1</code> on <code>ℤ → ℤ</code>.</p>
<p><strong>Keywords &amp; Strategy:</strong> "logically equivalent", "negation", "domain of integers", "one-to-one / onto". Use a 4-row truth table for (a), left-to-right game reading for (b), and small counterexamples (<code>y = 2</code>, <code>x = ±2</code>) for (c).</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>(a)</strong> Check the row <code>p = F, q = T</code>: <code>p → q</code> is <code>T</code>, <code>¬q → ¬p</code> is <code>F → T = T</code> (matches on all 4 rows ⇒ <strong>contrapositive <code>¬q → ¬p</code> is equivalent to <code>p → q</code></strong>), while <code>q → p</code> is <code>T → F = F</code> (so converse is NOT equivalent). For negation: <code>p → q</code> is False ONLY when <code>p = T, q = F</code>, which is the exact unique row where <code>p ∧ ¬q</code> is True ⇒ <strong><code>¬(p → q) ≡ p ∧ ¬q</code></strong>.</li>
  <li><strong>(b)</strong> For <code>S<sub>1</sub>: ∀x ∃y (x + y = 0)</code>: given any integer <code>x</code>, choose <code>y = −x ∈ ℤ</code>, then <code>x + (−x) = 0</code> ⇒ <strong><code>S<sub>1</sub></code> is True</strong>. For <code>S<sub>2</sub>: ∃y ∀x (x + y = 0)</code>: suppose one fixed integer <code>y<sub>0</sub></code> works for all <code>x</code>; plugging <code>x = 0</code> forces <code>y<sub>0</sub> = 0</code>, but then <code>x = 1</code> gives <code>1 + 0 = 1 ≠ 0</code> ⇒ <strong><code>S<sub>2</sub></code> is False</strong>.</li>
  <li><strong>(c)</strong> For <code>f(x) = 2x + 1</code>: if <code>2a + 1 = 2b + 1</code> then <code>a = b</code>, so it is one-to-one on both <code>ℤ</code> and <code>ℝ</code>. On <code>ℤ → ℤ</code>, try <code>y = 2</code>: <code>2x + 1 = 2 ⇒ x = 0.5 ∉ ℤ</code>, so <strong><code>f: ℤ → ℤ</code> is one-to-one but NOT onto</strong>. On <code>ℝ → ℝ</code>, <code>x = (y − 1) / 2 ∈ ℝ</code> always exists, so <strong><code>f: ℝ → ℝ</code> is a bijection</strong>. For <code>g(x) = x<sup>2</sup> − 1</code> on <code>ℤ → ℤ</code>: <code>g(−2) = g(2) = 3</code> (NOT one-to-one) and no integer satisfies <code>x<sup>2</sup> − 1 = 1</code> since <code>x<sup>2</sup> = 2</code> has no integer root (NOT onto) ⇒ <strong><code>g: ℤ → ℤ</code> is neither one-to-one nor onto</strong>.</li>
</ul>
<p><strong>Self-check:</strong> Did we verify the domain on every sub-question? Yes — changing <code>ℤ</code> to <code>ℝ</code> flipped <code>f</code> from non-onto to bijective.</p>
<pre><code class="language-python">import itertools


def implies(p, q):
    return (not p) or q


print("=== 1. Converse vs Contrapositive vs Inverse vs Negation ===")
print("p     q     | p-&gt;q  q-&gt;p  ~q-&gt;~p ~p-&gt;~q ~(p-&gt;q) p&amp;~q")
equiv_contra = True
equiv_conv = True
equiv_neg = True
for p, q in itertools.product([True, False], repeat=2):
    imp = implies(p, q)
    conv = implies(q, p)
    contra = implies(not q, not p)
    inv = implies(not p, not q)
    neg_imp = not imp
    p_and_nq = p and (not q)
    if imp != contra:
        equiv_contra = False
    if imp != conv:
        equiv_conv = False
    if neg_imp != p_and_nq:
        equiv_neg = False
    print(
        f"{str(p):5} {str(q):5} | {str(imp):5} {str(conv):5} "
        f"{str(contra):6} {str(inv):6} {str(neg_imp):7} {str(p_and_nq):5}"
    )

print(f"(p -&gt; q) == (~q -&gt; ~p): {equiv_contra}")
print(f"(p -&gt; q) == (q -&gt; p):   {equiv_conv} (counterexample: p=False, q=True)")
print(f"~(p -&gt; q) == (p &amp; ~q):  {equiv_neg}")

print()
print("=== 2. Quantifier order on D = {-3, -2, -1, 0, 1, 2, 3} ===")
D = list(range(-3, 4))
# P(x, y): x + y = 0
for_all_x_exists_y = all(any(x + y == 0 for y in D) for x in D)
exists_y_for_all_x = any(all(x + y == 0 for x in D) for y in D)
print(f"For all x, exists y (x + y = 0): {for_all_x_exists_y}")
print(f"Exists y, for all x (x + y = 0): {exists_y_for_all_x}")

# Check on integers: for all x, exists y such that x = 2y (False for odd x)
D_pos = [1, 2, 3, 4]
p_even = all(any(x == 2 * y for y in D) for x in D_pos)
print(f"On Z, for all x in {D_pos}, exists y (x = 2y): {p_even} (fails at x=1)")

print()
print("=== 3. One-to-one and Onto: Z vs R for f(x) = 2x + 1, g(x) = x^2 - 1 ===")
# Test f(x) = 2x + 1 on Z -&gt; Z
sample_Z = list(range(-5, 6))
f_imgs = [2 * x + 1 for x in sample_Z]
print(f"f(x) = 2x + 1 on sample Z: images = {f_imgs}")
print(f"f distinct images count = {len(set(f_imgs))} / {len(sample_Z)} -&gt; one-to-one on Z")
print(f"Is y = 2 in image of f: Z -&gt; Z? {any(2 * x + 1 == 2 for x in range(-100, 101))} (x = 0.5 not in Z)")
print(f"On R -&gt; R, y = 2 gives x = {(2 - 1) / 2:.1f} -&gt; f is bijective on R -&gt; R")

# Test g(x) = x^2 - 1 on Z -&gt; Z and N -&gt; Z
print(f"g(-2) = {(-2) ** 2 - 1}, g(2) = {2 ** 2 - 1} -&gt; NOT one-to-one on Z")
print(f"g(x) = x^2 - 1 on Z &gt;= 0: images for 0..5 = {[x ** 2 - 1 for x in range(6)]} -&gt; one-to-one, NOT onto Z (misses y = 1)")</code></pre>
<div class="out">=== 1. Converse vs Contrapositive vs Inverse vs Negation ===
p     q     | p-&gt;q  q-&gt;p  ~q-&gt;~p ~p-&gt;~q ~(p-&gt;q) p&amp;~q
True  True  | True  True  True   True   False   False
True  False | False True  False  True   True    True
False True  | True  False True   False  False   False
False False | True  True  True   True   False   False
(p -&gt; q) == (~q -&gt; ~p): True
(p -&gt; q) == (q -&gt; p):   False (counterexample: p=False, q=True)
~(p -&gt; q) == (p &amp; ~q):  True

=== 2. Quantifier order on D = {-3, -2, -1, 0, 1, 2, 3} ===
For all x, exists y (x + y = 0): True
Exists y, for all x (x + y = 0): False
On Z, for all x in [1, 2, 3, 4], exists y (x = 2y): False (fails at x=1)

=== 3. One-to-one and Onto: Z vs R for f(x) = 2x + 1, g(x) = x^2 - 1 ===
f(x) = 2x + 1 on sample Z: images = [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9, 11]
f distinct images count = 11 / 11 -&gt; one-to-one on Z
Is y = 2 in image of f: Z -&gt; Z? False (x = 0.5 not in Z)
On R -&gt; R, y = 2 gives x = 0.5 -&gt; f is bijective on R -&gt; R
g(-2) = 3, g(2) = 3 -&gt; NOT one-to-one on Z
g(x) = x^2 - 1 on Z &gt;= 0: images for 0..5 = [-1, 0, 3, 8, 15, 24] -&gt; one-to-one, NOT onto Z (misses y = 1)</div>

<h4>Example 2 (Ch4): Negative <code>mod</code>, Euclidean Division Count, and Exponent of a Prime in <code>n!</code></h4>
<p><strong>Problem:</strong> Three classic FE number-theory items: (a) Let <code>a = 173 mod 29</code> and <code>b = −173 mod 29</code>. Compute <code>a − b</code>. (b) How many divisions are required by the Euclidean algorithm to compute <code>gcd(1386, 525)</code>? (c) Find the exponent of <code>3</code> in the prime factorization of <code>25!</code>.</p>
<p><strong>Keywords &amp; Strategy:</strong> "<code>mod</code>" with negative dividend → Rosen division algorithm <code>0 ≤ r &lt; d</code>; "how many divisions" → write every division line until remainder hits <code>0</code> (count the final division that yields <code>0</code>!); "exponent of <code>p</code> in <code>n!</code>" → Legendre's formula <code>Σ ⌊n / p<sup>k</sup>⌋</code>.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>(a)</strong> Divide <code>173</code> by <code>29</code>: <code>29 × 5 = 145</code>, so <code>173 = 29 · 5 + 28</code> ⇒ <code>a = 28</code>. For <code>−173</code>, we need remainder <code>0 ≤ b &lt; 29</code>: step down to quotient <code>−6</code> since <code>29 · (−6) = −174</code>, giving <code>−173 = 29 · (−6) + 1</code> ⇒ <code>b = 1</code>. Self-check: <code>a + b = 28 + 1 = 29 = d</code> (exact!). Therefore <code>a − b = 28 − 1 =</code> <strong><code>27</code></strong>. (Notice the C/Java trap: taking <code>b = −28</code> would give <code>28 − (−28) = 56</code> — completely wrong!)</li>
  <li><strong>(b)</strong> Run Euclidean divisions until remainder <code>0</code>:
    <br>Division 1: <code>1386 = 525 · 2 + 336</code>
    <br>Division 2: <code>525 = 336 · 1 + 189</code>
    <br>Division 3: <code>336 = 189 · 1 + 147</code>
    <br>Division 4: <code>189 = 147 · 1 + 42</code>
    <br>Division 5: <code>147 = 42 · 3 + 21</code>
    <br>Division 6: <code>42 = 21 · 2 + 0</code>
    <br>Hence <code>gcd(1386, 525) = 21</code> and total divisions = <strong><code>6</code></strong>. (Self-check: <code>21 × 66 = 1386</code> and <code>21 × 25 = 525</code>, with <code>gcd(66, 25) = 1</code>.)</li>
  <li><strong>(c)</strong> Sum multiples of powers of <code>3</code> up to <code>25</code>: <code>⌊25 / 3⌋ + ⌊25 / 9⌋ + ⌊25 / 27⌋ = 8 + 2 + 0 =</code> <strong><code>10</code></strong>. (Why it works: 8 numbers contribute at least one factor of 3, and 2 of them — namely 9 and 18 — contribute a second factor of 3.)</li>
</ul>
<pre><code class="language-python">import math


def div_mod_rosen(a, d):
    q, r = divmod(a, d)
    return q, r


def mod_c_java(a, d):
    q = int(a / d)  # truncates toward zero like C/Java
    r = a - d * q
    return q, r


print("=== 1. Negative mod: Rosen/Python vs C/Java ===")
a_val = 173
d_val = 29
q1, a_mod = div_mod_rosen(a_val, d_val)
q2, b_mod = div_mod_rosen(-a_val, d_val)
print(f"Rosen: {a_val} = {d_val}*({q1}) + {a_mod}  =&gt; a = {a_val} mod {d_val} = {a_mod}")
print(f"Rosen: {-a_val} = {d_val}*({q2}) + {b_mod} =&gt; b = {-a_val} mod {d_val} = {b_mod}")
print(f"Sanity check (a + b == d when d does not divide a): {a_mod} + {b_mod} = {a_mod + b_mod}")
print(f"Result a - b = {a_mod} - {b_mod} = {a_mod - b_mod}")

qc, rc = mod_c_java(-a_val, d_val)
print(f"C/Java trap: {-a_val} = {d_val}*({qc}) + ({rc}) =&gt; b_C = {rc}, trap a - b_C = {a_mod - rc}")

print()
print("=== 2. Euclidean algorithm division count for gcd(1386, 525) ===")
x, y = 1386, 525
steps = 0
while y != 0:
    q, r = divmod(x, y)
    steps += 1
    print(f"Division {steps}: {x} = {y} * {q} + {r}")
    x, y = y, r
print(f"gcd(1386, 525) = {x}, total divisions = {steps}")
print(f"Check math.gcd: {math.gcd(1386, 525)}")

print()
print("=== 3. Exponent of prime p = 3 in 25! (Legendre formula) ===")
n = 25
p = 3
exp_legendre = 0
power = p
while power &lt;= n:
    term = n // power
    print(f"floor({n} / {power}) = {term}")
    exp_legendre += term
    power *= p

fact = math.factorial(n)
exp_direct = 0
temp = fact
while temp % p == 0:
    temp //= p
    exp_direct += 1

print(f"Legendre sum = {exp_legendre}")
print(f"Direct count in 25! = {exp_direct}")
print(f"Match: {exp_legendre == exp_direct}")</code></pre>
<div class="out">=== 1. Negative mod: Rosen/Python vs C/Java ===
Rosen: 173 = 29*(5) + 28  =&gt; a = 173 mod 29 = 28
Rosen: -173 = 29*(-6) + 1 =&gt; b = -173 mod 29 = 1
Sanity check (a + b == d when d does not divide a): 28 + 1 = 29
Result a - b = 28 - 1 = 27
C/Java trap: -173 = 29*(-5) + (-28) =&gt; b_C = -28, trap a - b_C = 56

=== 2. Euclidean algorithm division count for gcd(1386, 525) ===
Division 1: 1386 = 525 * 2 + 336
Division 2: 525 = 336 * 1 + 189
Division 3: 336 = 189 * 1 + 147
Division 4: 189 = 147 * 1 + 42
Division 5: 147 = 42 * 3 + 21
Division 6: 42 = 21 * 2 + 0
gcd(1386, 525) = 21, total divisions = 6
Check math.gcd: 21

=== 3. Exponent of prime p = 3 in 25! (Legendre formula) ===
floor(25 / 3) = 8
floor(25 / 9) = 2
Legendre sum = 10
Direct count in 25! = 10
Match: True</div>

<h4>Example 3 (Ch5 &amp; Ch6): Backward Divide-and-Conquer &amp; the "NOT Both" vs. "Neither" Counting Trap</h4>
<p><strong>Problem:</strong> (a) Suppose <code>f(n) = 2 · f(n / 2) − n</code> for powers of 2, and <code>f(32) = −32</code>. Find <code>f(1)</code>. (b) Consider all integers between <code>100</code> and <code>500</code>, inclusive. Find how many are: (i) <em>NOT divisible by both 4 and 6</em>, and (ii) <em>neither divisible by 4 nor by 6</em> (NOT divisible by 4 or 6).</p>
<p><strong>Keywords &amp; Strategy:</strong> For (a), rearrange the recurrence to express <code>f(n / 2) = (f(n) + n) / 2</code> and step down from <code>32</code> to <code>1</code>, then self-check forward. For (b), watch the English wording — De Morgan applies directly to English phrases! "NOT (divisible by 4 AND divisible by 6)" removes only the intersection (multiples of <code>lcm(4, 6) = 12</code>, NOT <code>4 × 6 = 24</code>!). By contrast, "neither 4 nor 6" removes the union <code>|A<sub>4</sub> ∪ A<sub>6</sub>|</code>.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>(a)</strong> Step backward using <code>f(n / 2) = (f(n) + n) / 2</code>:
    <br><code>f(16) = (f(32) + 32) / 2 = (−32 + 32) / 2 = 0</code>
    <br><code>f(8) = (0 + 16) / 2 = 8</code>
    <br><code>f(4) = (8 + 8) / 2 = 8</code>
    <br><code>f(2) = (8 + 4) / 2 = 6</code>
    <br><code>f(1) = (6 + 2) / 2 =</code> <strong><code>4</code></strong>.
    <br><em>Forward self-check:</em> <code>f(2) = 2(4) − 2 = 6</code> → <code>f(4) = 12 − 4 = 8</code> → <code>f(8) = 16 − 8 = 8</code> → <code>f(16) = 16 − 16 = 0</code> → <code>f(32) = 0 − 32 = −32</code> (exact!).</li>
  <li><strong>(b)</strong> Total integers in <code>[100, 500]</code> inclusive: <code>500 − 100 + 1 = 401</code>.
    <br>Multiples of <code>k</code> in <code>[a, b]</code> is <code>⌊b / k⌋ − ⌊(a − 1) / k⌋</code>:
    <br>Multiples of 4: <code>⌊500 / 4⌋ − ⌊99 / 4⌋ = 125 − 24 = 101</code>.
    <br>Multiples of 6: <code>⌊500 / 6⌋ − ⌊99 / 6⌋ = 83 − 16 = 67</code>.
    <br>Multiples of both 4 and 6 = multiples of <code>lcm(4, 6) = 12</code>: <code>⌊500 / 12⌋ − ⌊99 / 12⌋ = 41 − 8 = 33</code>.
    <br>(i) NOT divisible by BOTH 4 and 6: <code>401 − 33 =</code> <strong><code>368</code></strong>.
    <br>(ii) Neither divisible by 4 nor 6: <code>401 − (101 + 67 − 33) = 401 − 135 =</code> <strong><code>266</code></strong>.</li>
</ul>
<pre><code class="language-python">import math


print("=== 1. Backward solve divide-and-conquer: f(n) = 2*f(n/2) - n, f(32) = -32 ===")
# Backward from n = 32 down to 1: f(n/2) = (f(n) + n) / 2
val = -32
n = 32
while n &gt; 1:
    prev_val = (val + n) // 2
    print(f"n = {n:2d}: {val:4d} = 2*f({n // 2:2d}) - {n:2d}  =&gt;  f({n // 2:2d}) = ({val} + {n}) / 2 = {prev_val}")
    val = prev_val
    n //= 2
f1 = val
print(f"Solved f(1) = {f1}")

# Forward sanity check from f(1) up to f(32)
check = f1
n_fwd = 1
while n_fwd &lt; 32:
    n_fwd *= 2
    check = 2 * check - n_fwd
    print(f"Forward check: f({n_fwd:2d}) = {check}")
print(f"Forward check matches f(32) = -32: {check == -32}")

print()
print("=== 2. Counting on [100, 500]: 'NOT both 4 and 6' vs 'neither 4 nor 6' ===")
lo, hi = 100, 500
total = hi - lo + 1


def count_mult(k, a, b):
    return (b // k) - ((a - 1) // k)


c4 = count_mult(4, lo, hi)
c6 = count_mult(6, lo, hi)
lcm46 = math.lcm(4, 6)
c12 = count_mult(lcm46, lo, hi)
c24 = count_mult(24, lo, hi)

not_both_formula = total - c12
neither_formula = total - (c4 + c6 - c12)

# Brute-force check
nums = range(lo, hi + 1)
not_both_bf = sum(1 for x in nums if not (x % 4 == 0 and x % 6 == 0))
neither_bf = sum(1 for x in nums if not (x % 4 == 0 or x % 6 == 0))

print(f"Total integers in [{lo}, {hi}] = {hi} - {lo} + 1 = {total}")
print(f"Multiples of 4:  {c4}")
print(f"Multiples of 6:  {c6}")
print(f"Multiples of lcm(4, 6) = {lcm46}: {c12}  (trap 4*6=24 gives {c24})")
print(f"NOT divisible by BOTH 4 and 6:    formula = {not_both_formula}, brute-force = {not_both_bf}")
print(f"NOT divisible by 4 OR 6 (neither): formula = {neither_formula}, brute-force = {neither_bf}")
print(f"Trap (forgetting +1 in total): {hi - lo - c12}")</code></pre>
<div class="out">=== 1. Backward solve divide-and-conquer: f(n) = 2*f(n/2) - n, f(32) = -32 ===
n = 32:  -32 = 2*f(16) - 32  =&gt;  f(16) = (-32 + 32) / 2 = 0
n = 16:    0 = 2*f( 8) - 16  =&gt;  f( 8) = (0 + 16) / 2 = 8
n =  8:    8 = 2*f( 4) -  8  =&gt;  f( 4) = (8 + 8) / 2 = 8
n =  4:    8 = 2*f( 2) -  4  =&gt;  f( 2) = (8 + 4) / 2 = 6
n =  2:    6 = 2*f( 1) -  2  =&gt;  f( 1) = (6 + 2) / 2 = 4
Solved f(1) = 4
Forward check: f( 2) = 6
Forward check: f( 4) = 8
Forward check: f( 8) = 8
Forward check: f(16) = 0
Forward check: f(32) = -32
Forward check matches f(32) = -32: True

=== 2. Counting on [100, 500]: 'NOT both 4 and 6' vs 'neither 4 nor 6' ===
Total integers in [100, 500] = 500 - 100 + 1 = 401
Multiples of 4:  101
Multiples of 6:  67
Multiples of lcm(4, 6) = 12: 33  (trap 4*6=24 gives 16)
NOT divisible by BOTH 4 and 6:    formula = 368, brute-force = 368
NOT divisible by 4 OR 6 (neither): formula = 266, brute-force = 266
Trap (forgetting +1 in total): 367</div>

<h4>Example 4 (Ch7): Degree Sequences, Special Graphs (Euler vs. Hamilton), and Paths of Length 3 in <code>K<sub>5</sub></code></h4>
<p><strong>Problem:</strong> (a) Which of the following four sequences can be the degree sequence of a simple undirected graph? A: <code>4, 3, 3, 2, 1</code> · B: <code>5, 3, 2, 2, 2</code> · C: <code>4, 3, 2, 2, 1</code> · D: <code>4, 4, 2, 2, 0</code>. (b) For <code>K<sub>6</sub></code>, <code>C<sub>9</sub></code>, <code>W<sub>8</sub></code>, and <code>K<sub>2,4</sub></code>, determine: number of 1s in the adjacency matrix, whether it has an Euler circuit, and whether it has a Hamilton circuit. (c) How many paths (walks) of length 3 exist between two distinct vertices <code>u, v</code> in <code>K<sub>5</sub></code>?</p>
<p><strong>Keywords &amp; Strategy:</strong> "degree sequence of a simple graph" → run our 3-second Handshaking &amp; bounds filter before Havel–Hakimi; "Euler vs. Hamilton" → check all-even degrees vs. bipartite balance; "paths of length 3" → Rosen Theorem 2 in 10.4 says entry <code>(i, j)</code> of <code>A<sup>r</sup></code> counts paths of length <code>r</code> (note: in Rosen, "path of length <code>r</code>" allows repeated vertices unless it says "simple path").</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>(a)</strong> Instant 5-second elimination:
    <br>• A: sum = 13 (odd, 3 odd degrees) → IMPOSSIBLE by Handshaking.
    <br>• B: <code>n = 5</code> vertices, max degree = 5 ≥ 5 → IMPOSSIBLE in a simple graph.
    <br>• D: has both a vertex of degree <code>n − 1 = 4</code> (must connect to EVERY other vertex) and an isolated vertex of degree <code>0</code> (connects to nobody) → IMPOSSIBLE!
    <br>• C: <code>4, 3, 2, 2, 1</code> — sum = 12 (even). Havel–Hakimi check: drop 4 and subtract 1 from the next four → <code>2, 1, 1, 0</code>; drop 2 → <code>0, 0, 0</code> ⇒ <strong>Sequence C is the ONLY valid graphic sequence</strong>.</li>
  <li><strong>(b)</strong> Recall <code>W<sub>8</sub></code> has <code>8 + 1 = 9</code> vertices (one hub of degree 8 + eight rim vertices of degree 3) and <code>2 × 8 = 16</code> edges:
    <br>• <code>K<sub>6</sub></code>: <code>|E| = 6·5 / 2 = 15</code> ⇒ <code>30</code> ones; all degrees = 5 (odd) ⇒ <strong>Euler circuit: NO</strong>; <code>n ≥ 3</code> ⇒ <strong>Hamilton circuit: YES</strong>.
    <br>• <code>C<sub>9</sub></code>: <code>|E| = 9</code> ⇒ <code>18</code> ones; all degrees = 2 (even) ⇒ <strong>Euler circuit: YES</strong>; cycle itself ⇒ <strong>Hamilton circuit: YES</strong> (NOT bipartite since 9 is odd).
    <br>• <code>W<sub>8</sub></code>: <code>|E| = 16</code> ⇒ <code>32</code> ones; 8 rim vertices have degree 3 (odd) ⇒ <strong>Euler circuit: NO</strong>; go hub → rim → back ⇒ <strong>Hamilton circuit: YES</strong>.
    <br>• <code>K<sub>2,4</sub></code>: <code>|E| = 2·4 = 8</code> ⇒ <code>16</code> ones; degrees are 4, 4, 2, 2, 2, 2 (all even!) ⇒ <strong>Euler circuit: YES</strong>; bipartite with unequal parts <code>2 ≠ 4</code> ⇒ <strong>Hamilton circuit: NO</strong>!</li>
  <li><strong>(c)</strong> In <code>K<sub>5</sub></code>, the adjacency matrix <code>A</code> has <code>0</code> on the diagonal and <code>1</code> off-diagonal. Compute row 0 of <code>A<sup>2</sup></code>: diagonal <code>A<sup>2</sup>[0][0] = 4</code> (4 neighbors to bounce to and back), off-diagonal <code>A<sup>2</sup>[0][j] = 3</code> (3 common neighbors). Now compute off-diagonal <code>A<sup>3</sup>[0][1] = Σ<sub>k</sub> A<sup>2</sup>[0][k] · A[k][1]</code>: for <code>k = 0</code> we get <code>4 · 1 = 4</code>; for <code>k = 1</code> we get <code>3 · 0 = 0</code>; for the three remaining vertices <code>k ∈ {2, 3, 4}</code> we get <code>3 · 1 = 3</code> each. Total = <code>4 + 0 + 3 + 3 + 3 =</code> <strong><code>13</code></strong> paths of length 3.</li>
</ul>
<pre><code class="language-python">import itertools


def is_graphic_havel_hakimi(seq):
    s = sorted(seq, reverse=True)
    while s:
        d = s.pop(0)
        if d == 0:
            return True
        if d &lt; 0 or d &gt; len(s):
            return False
        for i in range(d):
            s[i] -= 1
            if s[i] &lt; 0:
                return False
        s.sort(reverse=True)
    return True


print("=== 1. Degree sequence sanity checks ===")
seqs = {
    "A": [4, 3, 3, 2, 1],
    "B": [5, 3, 2, 2, 2],
    "C": [4, 3, 2, 2, 1],
    "D": [4, 4, 2, 2, 0],
}
for label, seq in seqs.items():
    odd_cnt = sum(1 for d in seq if d % 2 == 1)
    max_d = max(seq)
    ok = is_graphic_havel_hakimi(seq)
    print(f"Seq {label} {seq}: sum={sum(seq)}, odd_count={odd_cnt}, max={max_d} (n={len(seq)}) -&gt; graphic={ok}")

print()
print("=== 2. Special graphs: K_6, C_9, W_8, K_{2,4} ===")
specs = [
    ("K_6", 6, 6 * 5 // 2, [5] * 6, False, False, True),
    ("C_9", 9, 9, [2] * 9, False, True, True),
    ("W_8", 9, 16, [8] + [3] * 8, False, False, True),
    ("K_{2,4}", 6, 8, [4, 4, 2, 2, 2, 2], True, True, False),
]
for name, v, e, degs, bip, euler_c, ham_c in specs:
    odd_v = sum(1 for d in degs if d % 2 == 1)
    ones = 2 * e
    print(
        f"{name:7}: |V|={v}, |E|={e:2d}, adj_1s={ones:2d}, odd_deg_verts={odd_v}, "
        f"bipartite={bip}, Euler_circuit={euler_c}, Hamilton_circuit={ham_c}"
    )

print()
print("=== 3. Paths of length 3 between two distinct vertices in K_5 ===")
n = 5
A = [[0 if i == j else 1 for j in range(n)] for i in range(n)]


def mat_mul(X, Y):
    sz = len(X)
    return [[sum(X[i][k] * Y[k][j] for k in range(sz)) for j in range(sz)] for i in range(sz)]


A2 = mat_mul(A, A)
A3 = mat_mul(A2, A)
print(f"A^2[0][0] = {A2[0][0]}, A^2[0][1] = {A2[0][1]}")
print(f"A^3[0][0] = {A3[0][0]}, A^3[0][1] = {A3[0][1]} (paths of length 3 from v0 to v1)")

# Brute-force walk count of length 3 from 0 to 1 in K_5
walks = 0
for v1, v2 in itertools.product(range(n), repeat=2):
    if A[0][v1] and A[v1][v2] and A[v2][1]:
        walks += 1
print(f"Brute-force walks of length 3 (v0 -&gt; v1): {walks}")
print(f"Match: {A3[0][1] == walks}")</code></pre>
<div class="out">=== 1. Degree sequence sanity checks ===
Seq A [4, 3, 3, 2, 1]: sum=13, odd_count=3, max=4 (n=5) -&gt; graphic=False
Seq B [5, 3, 2, 2, 2]: sum=14, odd_count=2, max=5 (n=5) -&gt; graphic=False
Seq C [4, 3, 2, 2, 1]: sum=12, odd_count=2, max=4 (n=5) -&gt; graphic=True
Seq D [4, 4, 2, 2, 0]: sum=12, odd_count=0, max=4 (n=5) -&gt; graphic=False

=== 2. Special graphs: K_6, C_9, W_8, K_{2,4} ===
K_6    : |V|=6, |E|=15, adj_1s=30, odd_deg_verts=6, bipartite=False, Euler_circuit=False, Hamilton_circuit=True
C_9    : |V|=9, |E|= 9, adj_1s=18, odd_deg_verts=0, bipartite=False, Euler_circuit=True, Hamilton_circuit=True
W_8    : |V|=9, |E|=16, adj_1s=32, odd_deg_verts=8, bipartite=False, Euler_circuit=False, Hamilton_circuit=True
K_{2,4}: |V|=6, |E|= 8, adj_1s=16, odd_deg_verts=0, bipartite=True, Euler_circuit=True, Hamilton_circuit=False

=== 3. Paths of length 3 between two distinct vertices in K_5 ===
A^2[0][0] = 4, A^2[0][1] = 3
A^3[0][0] = 12, A^3[0][1] = 13 (paths of length 3 from v0 to v1)
Brute-force walks of length 3 (v0 -&gt; v1): 13
Match: True</div>

<h4>Example 5 (Ch8): Full <code>m</code>-ary Tree, Prim vs. Kruskal Edge Order, and Prefix/Postfix Stack</h4>
<p><strong>Problem:</strong> (a) How many leaves does a full 4-ary tree with <code>48</code> edges have? (b) On the 7-vertex weighted graph with edges <code>AB=4, AC=2, BC=3, BD=5, CD=6, CE=4, DE=2, DF=3, EF=5, EG=6, FG=1</code>, find the <strong>3rd edge added</strong> and total MST weight under (i) Prim's algorithm starting at <code>A</code>, and (ii) Kruskal's algorithm (alphabetical tie-break). (c) Evaluate prefix <code>- * / 18 - 9 + 2 1 4 + 3 2</code> and postfix <code>3 2 ↑ 5 + 8 2 - - 4 1 + -</code>.</p>
<p><strong>Keywords &amp; Strategy:</strong> "full 4-ary tree with 48 edges" → first convert edges to vertices <code>n = |E| + 1</code>, then use <code>n = m·i + 1</code>; "Prim vs. Kruskal 3rd edge" → run side-by-side tables and verify <code>n − 1 = 6</code> edges; "prefix/postfix" → scan R→L for prefix, L→R for postfix.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>(a)</strong> Since any tree has <code>n = |E| + 1</code>, we get <code>n = 48 + 1 = 49</code> vertices. In a full 4-ary tree, <code>49 = 4i + 1 ⇒ i = 48 / 4 = 12</code> internal vertices (sanity check: <code>48</code> is divisible by <code>4</code>!). Leaves: <code>l = (4 − 1) · 12 + 1 =</code> <strong><code>37</code></strong>. Self-check: <code>i + l = 12 + 37 = 49 = n</code> (exact!).</li>
  <li><strong>(b)</strong> Both MSTs must contain <code>n − 1 = 7 − 1 = 6</code> edges:
    <br>• <strong>Prim (start at <code>A</code>):</strong> Step 1 from <code>{A}</code>: <code>AC(2)</code> · Step 2 from <code>{A, C}</code>: <code>BC(3)</code> · Step 3 from <code>{A, B, C}</code>: <code>CE(4)</code> (skipping <code>AB</code> inside tree) · Step 4 from <code>{A, B, C, E}</code>: <code>DE(2)</code> · Step 5: <code>DF(3)</code> · Step 6: <code>FG(1)</code>. Prim's 3rd edge is <strong><code>CE</code> (weight 4)</strong>; total weight = <code>2 + 3 + 4 + 2 + 3 + 1 =</code> <strong><code>15</code></strong>.
    <br>• <strong>Kruskal (global ascending sort):</strong> <code>FG(1)</code> → <code>AC(2)</code> → <code>DE(2)</code> → <code>BC(3)</code> → <code>DF(3)</code> → skip <code>AB(4)</code> (cycle <code>A–B–C–A</code>!) → <code>CE(4)</code>. Kruskal's 3rd edge is <strong><code>DE</code> (weight 2)</strong>; total weight = <code>1 + 2 + 2 + 3 + 3 + 4 =</code> <strong><code>15</code></strong>. Notice: same 6 edges and same total weight <code>15</code>, yet completely different 3rd edge!</li>
  <li><strong>(c)</strong>
    <br>• <strong>Prefix</strong> <code>- * / 18 - 9 + 2 1 4 + 3 2</code> (read R→L, pop <code>a</code> then <code>b</code>):
    push <code>2, 3</code> → <code>+</code> gives <code>3 + 2 = 5</code> → push <code>4, 1, 2</code> → <code>+</code> gives <code>2 + 1 = 3</code> → push <code>9</code> → <code>-</code> gives <code>9 − 3 = 6</code> → push <code>18</code> → <code>/</code> gives <code>18 / 6 = 3</code> → <code>*</code> pops <code>a = 3, b = 4</code> giving <code>3 · 4 = 12</code> → <code>-</code> pops <code>a = 12, b = 5</code> giving <code>12 − 5 =</code> <strong><code>7</code></strong>.
    <br>• <strong>Postfix</strong> <code>3 2 ↑ 5 + 8 2 - - 4 1 + -</code> (read L→R, pop <code>b</code> then <code>a</code>):
    <code>3<sup>2</sup> = 9</code> → <code>9 + 5 = 14</code> → <code>8 − 2 = 6</code> → <code>14 − 6 = 8</code> → <code>4 + 1 = 5</code> → <code>8 − 5 =</code> <strong><code>3</code></strong>.</li>
</ul>
<pre><code class="language-python">print("=== 1. Full 4-ary tree with 48 edges ===")
m = 4
edges = 48
assert edges % m == 0
v = edges + 1
internal = (v - 1) // m
leaves = (m - 1) * internal + 1
assert internal + leaves == v
print(f"Edges |E| = {edges} =&gt; vertices n = |E| + 1 = {v}")
print(f"n = m*i + 1 =&gt; i = ({v} - 1) / {m} = {internal} internal vertices")
print(f"Leaves l = (m - 1)*i + 1 = {m - 1}*{internal} + 1 = {leaves}")
print(f"Sanity check i + l == n: {internal} + {leaves} = {internal + leaves} == {v} (ok={internal + leaves == v})")
print(f"Closed-form check l = [(m - 1)*n + 1] / m = {((m - 1) * v + 1) // m}")

print()
print("=== 2. Prim (from A) vs Kruskal (alphabetical tie-break) on 7-vertex graph ===")
vertices = ["A", "B", "C", "D", "E", "F", "G"]
edges_w = [
    ("A", "B", 4),
    ("A", "C", 2),
    ("B", "C", 3),
    ("B", "D", 5),
    ("C", "D", 6),
    ("C", "E", 4),
    ("D", "E", 2),
    ("D", "F", 3),
    ("E", "F", 5),
    ("E", "G", 6),
    ("F", "G", 1),
]


def canon(u, v):
    return (u, v) if u &lt; v else (v, u)


# Prim starting from A; tie-break by (weight, edge_label)
visited = {"A"}
prim_edges = []
while len(visited) &lt; len(vertices):
    cand = []
    for u, v, w in edges_w:
        if (u in visited) ^ (v in visited):
            e_lbl = canon(u, v)
            cand.append((w, e_lbl[0] + e_lbl[1], u, v))
    cand.sort()
    w, lbl, u, v = cand[0]
    prim_edges.append((lbl, w))
    visited.add(u)
    visited.add(v)

print("Prim edge order (start A):")
for idx, (lbl, w) in enumerate(prim_edges, 1):
    print(f"  Step {idx}: {lbl} (w = {w})")
print(f"Prim count = {len(prim_edges)} (n - 1 = {len(vertices) - 1}), total weight = {sum(w for _, w in prim_edges)}")

# Kruskal with union-find; tie-break by (weight, edge_label)
parent = {x: x for x in vertices}


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


kruskal_edges = []
sorted_all = sorted((w, canon(u, v)[0] + canon(u, v)[1], u, v) for u, v, w in edges_w)
for w, lbl, u, v in sorted_all:
    ru, rv = find(u), find(v)
    if ru != rv:
        parent[ru] = rv
        kruskal_edges.append((lbl, w))
        if len(kruskal_edges) == len(vertices) - 1:
            break

print("Kruskal edge order (global sort):")
for idx, (lbl, w) in enumerate(kruskal_edges, 1):
    print(f"  Step {idx}: {lbl} (w = {w})")
print(f"Kruskal count = {len(kruskal_edges)} (n - 1 = {len(vertices) - 1}), total weight = {sum(w for _, w in kruskal_edges)}")
print(f"3rd edge differs: Prim = {prim_edges[2][0]}, Kruskal = {kruskal_edges[2][0]}")
print(f"Same total MST weight: {sum(w for _, w in prim_edges) == sum(w for _, w in kruskal_edges)}")

print()
print("=== 3. Prefix (right-to-left) vs Postfix (left-to-right) stack evaluation ===")


def apply_op(op, a, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "/":
        return a // b
    if op == "^":
        return a ** b
    raise ValueError(op)


prefix_tokens = "- * / 18 - 9 + 2 1 4 + 3 2".split()
stack = []
print("Prefix tokens:", " ".join(prefix_tokens))
for tok in reversed(prefix_tokens):
    if tok in "+-*/^":
        a = stack.pop()
        b = stack.pop()
        res = apply_op(tok, a, b)
        stack.append(res)
        print(f"  Read '{tok}' -&gt; pop a={a}, b={b} -&gt; {a} {tok} {b} = {res} | stack={stack}")
    else:
        stack.append(int(tok))
print(f"Prefix result = {stack[0]} (check infix: (18 / (9 - (2 + 1))) * 4 - (3 + 2) = {(18 // (9 - (2 + 1))) * 4 - (3 + 2)})")

postfix_tokens = "3 2 ^ 5 + 8 2 - - 4 1 + -".split()
stack2 = []
print("Postfix tokens:", " ".join(postfix_tokens))
for tok in postfix_tokens:
    if tok in "+-*/^":
        b = stack2.pop()
        a = stack2.pop()
        res = apply_op(tok, a, b)
        stack2.append(res)
        print(f"  Read '{tok}' -&gt; pop b={b}, a={a} -&gt; {a} {tok} {b} = {res} | stack={stack2}")
    else:
        stack2.append(int(tok))
print(f"Postfix result = {stack2[0]} (check infix: ((3^2 + 5) - (8 - 2)) - (4 + 1) = {((3 ** 2 + 5) - (8 - 2)) - (4 + 1)})")</code></pre>
<div class="out">=== 1. Full 4-ary tree with 48 edges ===
Edges |E| = 48 =&gt; vertices n = |E| + 1 = 49
n = m*i + 1 =&gt; i = (49 - 1) / 4 = 12 internal vertices
Leaves l = (m - 1)*i + 1 = 3*12 + 1 = 37
Sanity check i + l == n: 12 + 37 = 49 == 49 (ok=True)
Closed-form check l = [(m - 1)*n + 1] / m = 37

=== 2. Prim (from A) vs Kruskal (alphabetical tie-break) on 7-vertex graph ===
Prim edge order (start A):
  Step 1: AC (w = 2)
  Step 2: BC (w = 3)
  Step 3: CE (w = 4)
  Step 4: DE (w = 2)
  Step 5: DF (w = 3)
  Step 6: FG (w = 1)
Prim count = 6 (n - 1 = 6), total weight = 15
Kruskal edge order (global sort):
  Step 1: FG (w = 1)
  Step 2: AC (w = 2)
  Step 3: DE (w = 2)
  Step 4: BC (w = 3)
  Step 5: DF (w = 3)
  Step 6: CE (w = 4)
Kruskal count = 6 (n - 1 = 6), total weight = 15
3rd edge differs: Prim = CE, Kruskal = DE
Same total MST weight: True

=== 3. Prefix (right-to-left) vs Postfix (left-to-right) stack evaluation ===
Prefix tokens: - * / 18 - 9 + 2 1 4 + 3 2
  Read '+' -&gt; pop a=3, b=2 -&gt; 3 + 2 = 5 | stack=[5]
  Read '+' -&gt; pop a=2, b=1 -&gt; 2 + 1 = 3 | stack=[5, 4, 3]
  Read '-' -&gt; pop a=9, b=3 -&gt; 9 - 3 = 6 | stack=[5, 4, 6]
  Read '/' -&gt; pop a=18, b=6 -&gt; 18 / 6 = 3 | stack=[5, 4, 3]
  Read '*' -&gt; pop a=3, b=4 -&gt; 3 * 4 = 12 | stack=[5, 12]
  Read '-' -&gt; pop a=12, b=5 -&gt; 12 - 5 = 7 | stack=[7]
Prefix result = 7 (check infix: (18 / (9 - (2 + 1))) * 4 - (3 + 2) = 7)
Postfix tokens: 3 2 ^ 5 + 8 2 - - 4 1 + -
  Read '^' -&gt; pop b=2, a=3 -&gt; 3 ^ 2 = 9 | stack=[9]
  Read '+' -&gt; pop b=5, a=9 -&gt; 9 + 5 = 14 | stack=[14]
  Read '-' -&gt; pop b=2, a=8 -&gt; 8 - 2 = 6 | stack=[14, 6]
  Read '-' -&gt; pop b=6, a=14 -&gt; 14 - 6 = 8 | stack=[8]
  Read '+' -&gt; pop b=1, a=4 -&gt; 4 + 1 = 5 | stack=[8, 5]
  Read '-' -&gt; pop b=5, a=8 -&gt; 8 - 5 = 3 | stack=[3]
Postfix result = 3 (check infix: ((3^2 + 5) - (8 - 2)) - (4 + 1) = 3)</div>

<h4>Example 6 (Ch7 &amp; Ch8): Step-by-Step Dijkstra Table (Alphabetical Tie-Break) &amp; Huffman Average Bit Length</h4>
<p><strong>Problem:</strong> (a) Consider the 5-vertex undirected weighted graph on <code>{a, b, c, d, z}</code> with edges <code>ab = 4, ac = 2, bc = 1, bd = 4, bz = 6, cd = 1, dz = 2</code>. Run Dijkstra's algorithm from <code>a</code> to <code>z</code> using <strong>alphabetical tie-breaking</strong> (when two unvisited vertices share the minimum label, choose the alphabetically earlier vertex). Find the vertex selection order (especially the 3rd vertex added to <code>S</code>) and the shortest distance from <code>a</code> to <code>z</code>. (b) Build a Huffman code for 5 symbols with probabilities <code>A: 0.40, B: 0.22, C: 0.18, D: 0.12, E: 0.08</code> and compute the average number of bits per symbol.</p>
<p><strong>Keywords &amp; Strategy:</strong> "Dijkstra" + "tie-breaking" → maintain a row-per-iteration label table <code>L(v)</code> and bold the chosen vertex so you never lose track of updates; "Huffman average bits" → repeatedly merge the two smallest weights and verify with the 10-second internal-node sum shortcut.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>(a) Dijkstra trace from <code>a</code> (alphabetical tie-breaking):</strong> Start with <code>L(a) = 0</code> and <code>L(v) = ∞</code> for all other vertices. At each iteration, pick the unvisited vertex <code>u ∉ S</code> with smallest <code>(L(u), u)</code>, add <code>u</code> to <code>S</code>, and relax every edge <code>(u, v)</code> with <code>v ∉ S</code> using <code>L(v) = min(L(v), L(u) + w(u, v))</code>:</li>
</ul>
<table>
  <thead>
    <tr>
      <th>Iter</th>
      <th>Chosen <code>u</code></th>
      <th>Settled set <code>S</code></th>
      <th><code>L(a)</code></th>
      <th><code>L(b)</code></th>
      <th><code>L(c)</code></th>
      <th><code>L(d)</code></th>
      <th><code>L(z)</code></th>
      <th>Key relaxations / tie-break</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Init</td>
      <td>—</td>
      <td><code>∅</code></td>
      <td><code>0</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td>Source <code>a</code> set to <code>0</code></td>
    </tr>
    <tr>
      <td>1</td>
      <td><strong><code>a</code></strong> (0)</td>
      <td><code>{a}</code></td>
      <td><strong><code>0</code></strong></td>
      <td><code>4</code></td>
      <td><code>2</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td><code>L(b) = 4</code>, <code>L(c) = 2</code></td>
    </tr>
    <tr>
      <td>2</td>
      <td><strong><code>c</code></strong> (2)</td>
      <td><code>{a, c}</code></td>
      <td><code>0</code></td>
      <td><code>3</code></td>
      <td><strong><code>2</code></strong></td>
      <td><code>3</code></td>
      <td><code>∞</code></td>
      <td><code>L(b): 4 → 2 + 1 = 3</code>; <code>L(d): ∞ → 2 + 1 = 3</code></td>
    </tr>
    <tr>
      <td>3</td>
      <td><strong><code>b</code></strong> (3)</td>
      <td><code>{a, b, c}</code></td>
      <td><code>0</code></td>
      <td><strong><code>3</code></strong></td>
      <td><code>2</code></td>
      <td><code>3</code></td>
      <td><code>9</code></td>
      <td><strong>Tie <code>L(b) = L(d) = 3</code> → pick <code>b</code></strong> (alphabetical); <code>L(z) = 3 + 6 = 9</code></td>
    </tr>
    <tr>
      <td>4</td>
      <td><strong><code>d</code></strong> (3)</td>
      <td><code>{a, b, c, d}</code></td>
      <td><code>0</code></td>
      <td><code>3</code></td>
      <td><code>2</code></td>
      <td><strong><code>3</code></strong></td>
      <td><code>5</code></td>
      <td><code>L(z): 9 → 3 + 2 = 5</code> (improved!)</td>
    </tr>
    <tr>
      <td>5</td>
      <td><strong><code>z</code></strong> (5)</td>
      <td><code>{a, b, c, d, z}</code></td>
      <td><code>0</code></td>
      <td><code>3</code></td>
      <td><code>2</code></td>
      <td><code>3</code></td>
      <td><strong><code>5</code></strong></td>
      <td>Target settled</td>
    </tr>
  </tbody>
</table>
<ul>
  <li>Vertex selection order: <strong><code>a → c → b → d → z</code></strong> (so the 3rd vertex added to <code>S</code> is <strong><code>b</code></strong>). Shortest path <code>a → c → d → z</code> has total length <code>2 + 1 + 2 =</code> <strong><code>5</code></strong>. <em>10-second self-check:</em> path edge weights sum to <code>5 = L(z)</code>, and every edge satisfies <code>|L(u) − L(v)| ≤ w(u, v)</code>.</li>
  <li><strong>(b) Huffman tree &amp; average bit length:</strong> Check total probability <code>0.40 + 0.22 + 0.18 + 0.12 + 0.08 = 1.00</code>. Repeatedly merge the two smallest weights:
    <br>Merge 1: <code>E(0.08) + D(0.12) = 0.20</code> · remaining: <code>{0.40, 0.22, 0.20, 0.18}</code>
    <br>Merge 2: <code>C(0.18) + ED(0.20) = 0.38</code> · remaining: <code>{0.40, 0.38, 0.22}</code>
    <br>Merge 3: <code>B(0.22) + CED(0.38) = 0.60</code> · remaining: <code>{0.60, 0.40}</code>
    <br>Merge 4: <code>A(0.40) + BCED(0.60) = 1.00</code> (root).
    <br>Read depths from root: <code>len(A) = 1</code> (e.g., <code>0</code>), <code>len(B) = 2</code> (<code>10</code>), <code>len(C) = 3</code> (<code>110</code>), <code>len(D) = 4</code> (<code>1111</code>), <code>len(E) = 4</code> (<code>1110</code>).
    <br>Average bits/symbol = <code>0.40(1) + 0.22(2) + 0.18(3) + 0.12(4) + 0.08(4) = 0.40 + 0.44 + 0.54 + 0.48 + 0.32 =</code> <strong><code>2.18</code> bits/symbol</strong>.
    <br><em>10-second FE shortcut check:</em> sum of the 4 merged internal-node weights = <code>0.20 + 0.38 + 0.60 + 1.00 = 2.18</code> (exact match!), Kraft sum <code>2<sup>−1</sup> + 2<sup>−2</sup> + 2<sup>−3</sup> + 2<sup>−4</sup> + 2<sup>−4</sup> = 1</code>, and <code>2.18 &lt; 3 = ⌈log<sub>2</sub> 5⌉</code> fixed-length bits.</li>
</ul>
<pre><code class="language-python">import heapq
import math

print("=== 1. Dijkstra step-by-step trace (start a -&gt; z, alphabetical tie-break) ===")
vertices = ["a", "b", "c", "d", "z"]
edges = [
    ("a", "b", 4),
    ("a", "c", 2),
    ("b", "c", 1),
    ("b", "d", 4),
    ("b", "z", 6),
    ("c", "d", 1),
    ("d", "z", 2),
]
adj = {v: [] for v in vertices}
for u, v, w in edges:
    adj[u].append((v, w))
    adj[v].append((u, w))

INF = 10**9
dist = {v: INF for v in vertices}
parent = {v: None for v in vertices}
dist["a"] = 0
S = set()
order = []

for step in range(1, len(vertices) + 1):
    # Pick unvisited vertex with minimum (dist[v], v) -&gt; alphabetical tie-break
    u = min((v for v in vertices if v not in S), key=lambda v: (dist[v], v))
    S.add(u)
    order.append(u)
    for nb, w in sorted(adj[u]):
        if nb not in S and dist[u] + w &lt; dist[nb]:
            dist[nb] = dist[u] + w
            parent[nb] = u
    lbls = ", ".join(f"{v}:{'inf' if dist[v] == INF else dist[v]}" for v in vertices)
    print(f"Iter {step}: choose {u} (L={dist[u]}) | S={sorted(S)} | labels: {lbls}")

# Reconstruct shortest path a -&gt; z
path = []
cur = "z"
while cur is not None:
    path.append(cur)
    cur = parent[cur]
path.reverse()

# Sanity check: triangle inequality holds on all edges
tri_ok = all(dist[v] &lt;= dist[u] + w and dist[u] &lt;= dist[v] + w for u, v, w in edges)
print(f"Selection order: {' -&gt; '.join(order)} (3rd vertex chosen = {order[2]})")
print(f"Shortest path a -&gt; z: {' -&gt; '.join(path)}, distance = {dist['z']}")
print(f"Sanity check (triangle inequality on all {len(edges)} edges): {tri_ok}")

print()
print("=== 2. Huffman coding average bit length ===")
freqs = [("A", 0.40), ("B", 0.22), ("C", 0.18), ("D", 0.12), ("E", 0.08)]
assert math.isclose(sum(p for _, p in freqs), 1.0)

# Build Huffman tree with deterministic heap entries: (weight, tie_id, node)
heap = []
uid = 0
for sym, p in freqs:
    heapq.heappush(heap, (p, uid, sym))
    uid += 1

internal_weights = []
step_num = 0
while len(heap) &gt; 1:
    w1, _, n1 = heapq.heappop(heap)
    w2, _, n2 = heapq.heappop(heap)
    merged_w = round(w1 + w2, 10)
    internal_weights.append(merged_w)
    step_num += 1
    print(f"Merge {step_num}: ({w1:.2f}) + ({w2:.2f}) = {merged_w:.2f}")
    heapq.heappush(heap, (merged_w, uid, (n1, n2)))
    uid += 1

root = heap[0][2]
codes = {}


def assign_codes(node, prefix):
    if isinstance(node, str):
        codes[node] = prefix
        return
    left, right = node
    assign_codes(left, prefix + "0")
    assign_codes(right, prefix + "1")


assign_codes(root, "")

avg_bits = 0.0
kraft_sum = 0.0
for sym, p in freqs:
    c = codes[sym]
    avg_bits += p * len(c)
    kraft_sum += 2 ** (-len(c))
    print(f"Symbol {sym} (p={p:.2f}): length = {len(c)}, sample code = {c}")

shortcut_sum = sum(internal_weights)
fixed_bits = math.ceil(math.log2(len(freqs)))
print(f"Average bits per symbol = {avg_bits:.2f}")
print(f"Sanity check (sum of internal weights) = {shortcut_sum:.2f} (match={math.isclose(avg_bits, shortcut_sum)})")
print(f"Sanity check (Kraft sum == 1.0): {kraft_sum:.4f}, beats fixed-length {fixed_bits} bits: {avg_bits &lt; fixed_bits}")</code></pre>
<div class="out">=== 1. Dijkstra step-by-step trace (start a -&gt; z, alphabetical tie-break) ===
Iter 1: choose a (L=0) | S=['a'] | labels: a:0, b:4, c:2, d:inf, z:inf
Iter 2: choose c (L=2) | S=['a', 'c'] | labels: a:0, b:3, c:2, d:3, z:inf
Iter 3: choose b (L=3) | S=['a', 'b', 'c'] | labels: a:0, b:3, c:2, d:3, z:9
Iter 4: choose d (L=3) | S=['a', 'b', 'c', 'd'] | labels: a:0, b:3, c:2, d:3, z:5
Iter 5: choose z (L=5) | S=['a', 'b', 'c', 'd', 'z'] | labels: a:0, b:3, c:2, d:3, z:5
Selection order: a -&gt; c -&gt; b -&gt; d -&gt; z (3rd vertex chosen = b)
Shortest path a -&gt; z: a -&gt; c -&gt; d -&gt; z, distance = 5
Sanity check (triangle inequality on all 7 edges): True

=== 2. Huffman coding average bit length ===
Merge 1: (0.08) + (0.12) = 0.20
Merge 2: (0.18) + (0.20) = 0.38
Merge 3: (0.22) + (0.38) = 0.60
Merge 4: (0.40) + (0.60) = 1.00
Symbol A (p=0.40): length = 1, sample code = 0
Symbol B (p=0.22): length = 2, sample code = 10
Symbol C (p=0.18): length = 3, sample code = 110
Symbol D (p=0.12): length = 4, sample code = 1111
Symbol E (p=0.08): length = 4, sample code = 1110
Average bits per symbol = 2.18
Sanity check (sum of internal weights) = 2.18 (match=True)
Sanity check (Kraft sum == 1.0): 1.0000, beats fixed-length 3 bits: True</div>

<div class="callout ok"><strong>Where to drill the remaining hand-work formats in full depth:</strong> To keep this FE strategy guide tight, Examples 1–6 focus on the most error-prone patterns and traps. Before exam day, review full worked hand proofs and tables in: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Lesson 3.3 (Big-O witnesses <code>(C, k)</code>)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2 (Mathematical Induction: base + inductive step)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5 (Master Theorem)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">Lesson 7.7 (Dijkstra)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-3-ung-dung-cay">Lesson 8.3 (Huffman)</a> · and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Lesson 9.1 (7 rapid PT/FE playbooks)</a>.</div>

<h3>🐍 Check it with Python</h3>
<p>Before exam week, build a small Python "FE Sanity-Check Toolkit" using only the Python standard library. The script below demonstrates three ideas you can reuse while reviewing: (1) testing symbolic formulas with tiny <code>n</code> so you never confuse <code>[(m − 1)v + 1] / m</code> with <code>(m − 1)v + 1</code> or <code>m<sup>2</sup> + n<sup>2</sup></code> zeros in <code>K<sub>m,n</sub></code>; (2) proving in 3 lines why a <code>3 × 3</code> grid graph (a frequent FE Hamilton trap!) has NO Hamilton circuit via checkerboard 2-coloring; and (3) a Monte Carlo simulation (<code>random.seed(101)</code>, 50,000 trials) showing why eliminating just 2 wrong options on a "Choose TWO" question triples your hit rate from <code>0.1000</code> to <code>0.3333</code>.</p>
<p>To run it locally: save the code below as <code>fe_check.py</code>, then execute <code>python3 fe_check.py</code> (macOS/Linux) or <code>py fe_check.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random

print("=== 1. Small-n sanity check for classic exam formulas ===")
# Check full m-ary tree leaf formula: l = [(m - 1)*v + 1] / m vs distractor (m - 1)*v + 1
for m, i in [(2, 1), (3, 1), (3, 2), (4, 3)]:
    v = m * i + 1
    true_l = (m - 1) * i + 1
    cand_right = ((m - 1) * v + 1) // m
    cand_wrong = (m - 1) * v + 1
    print(f"m={m}, i={i} =&gt; v={v}, true_l={true_l} | formula_E={cand_right} (ok={cand_right == true_l}) | trap_A={cand_wrong} (ok={cand_wrong == true_l})")

print()
# Check adjacency matrix 0s in K_{m,n}: (m + n)^2 - 2mn = m^2 + n^2
for m, n in [(1, 2), (2, 3), (3, 4)]:
    total_entries = (m + n) ** 2
    ones = 2 * m * n
    zeros = total_entries - ones
    print(f"K_{{{m},{n}}}: entries={total_entries}, 1s={ones}, 0s={zeros}, m^2+n^2={m * m + n * n} (match={zeros == m * m + n * n})")

print()
print("=== 2. Bipartite coloring check: why a 3x3 grid has NO Hamilton circuit ===")
black = [(r, c) for r in range(3) for c in range(3) if (r + c) % 2 == 0]
white = [(r, c) for r in range(3) for c in range(3) if (r + c) % 2 == 1]
print(f"3x3 grid vertices: {len(black)} black, {len(white)} white (total = {len(black) + len(white)})")
print(f"Any Hamilton circuit in a bipartite graph needs equal parts: {len(black)} == {len(white)} -&gt; {len(black) == len(white)}")
print("Conclusion: 3x3 grid has NO Hamilton circuit (instant 5-second elimination on FE).")

print()
print("=== 3. Monte Carlo check (seed=101): single-choice vs 'Choose TWO' guessing ===")
random.seed(101)
TRIALS = 50000

# Single choice among 5 options (A..E): blind guess vs after eliminating 2 wrong options
exact_1_blind = 1 / 5
exact_1_elim2 = 1 / 3
sim_1_blind = sum(1 for _ in range(TRIALS) if random.randint(1, 5) == 1) / TRIALS
sim_1_elim2 = sum(1 for _ in range(TRIALS) if random.randint(1, 3) == 1) / TRIALS

# Choose TWO among 5 options: total pairs = C(5, 2) = 10; after eliminating 2 wrong options -&gt; C(3, 2) = 3
exact_2_blind = 1 / math.comb(5, 2)
exact_2_elim2 = 1 / math.comb(3, 2)
sim_2_blind = sum(1 for _ in range(TRIALS) if set(random.sample(range(5), 2)) == {0, 1}) / TRIALS
sim_2_elim2 = sum(1 for _ in range(TRIALS) if set(random.sample(range(3), 2)) == {0, 1}) / TRIALS

print(f"Single-choice (5 opts) blind:      exact = {exact_1_blind:.4f}, sim = {sim_1_blind:.4f}")
print(f"Single-choice (elim 2 -&gt; 3 opts):  exact = {exact_1_elim2:.4f}, sim = {sim_1_elim2:.4f}")
print(f"Choose-TWO (5 opts, C(5,2)=10):    exact = {exact_2_blind:.4f}, sim = {sim_2_blind:.4f}")
print(f"Choose-TWO (elim 2 -&gt; C(3,2)=3):   exact = {exact_2_elim2:.4f}, sim = {sim_2_elim2:.4f}")</code></pre>
<div class="out">=== 1. Small-n sanity check for classic exam formulas ===
m=2, i=1 =&gt; v=3, true_l=2 | formula_E=2 (ok=True) | trap_A=4 (ok=False)
m=3, i=1 =&gt; v=4, true_l=3 | formula_E=3 (ok=True) | trap_A=9 (ok=False)
m=3, i=2 =&gt; v=7, true_l=5 | formula_E=5 (ok=True) | trap_A=15 (ok=False)
m=4, i=3 =&gt; v=13, true_l=10 | formula_E=10 (ok=True) | trap_A=40 (ok=False)

K_{1,2}: entries=9, 1s=4, 0s=5, m^2+n^2=5 (match=True)
K_{2,3}: entries=25, 1s=12, 0s=13, m^2+n^2=13 (match=True)
K_{3,4}: entries=49, 1s=24, 0s=25, m^2+n^2=25 (match=True)

=== 2. Bipartite coloring check: why a 3x3 grid has NO Hamilton circuit ===
3x3 grid vertices: 5 black, 4 white (total = 9)
Any Hamilton circuit in a bipartite graph needs equal parts: 5 == 4 -&gt; False
Conclusion: 3x3 grid has NO Hamilton circuit (instant 5-second elimination on FE).

=== 3. Monte Carlo check (seed=101): single-choice vs 'Choose TWO' guessing ===
Single-choice (5 opts) blind:      exact = 0.2000, sim = 0.1983
Single-choice (elim 2 -&gt; 3 opts):  exact = 0.3333, sim = 0.3342
Choose-TWO (5 opts, C(5,2)=10):    exact = 0.1000, sim = 0.0987
Choose-TWO (elim 2 -&gt; C(3,2)=3):   exact = 0.3333, sim = 0.3294</div>

<h3>🎯 What the exam asks</h3>
<p>Across real MAD101 Final Exams, every chapter contributes a steady block of questions (at least 6 per FLM chapter), with especially rich clusters in <strong>Logic &amp; Quantifiers</strong>, <strong>Number Theory</strong>, <strong>Graphs</strong> (isomorphism, degrees, Euler/Hamilton, Dijkstra, strongly connected components), and <strong>Trees</strong> (full <code>m</code>-ary formulas, Huffman, prefix/postfix, Prim/Kruskal). Practice the 6 FE-style questions below — including one <strong>Choose TWO</strong> item (Q3) and one item where <strong>"None of the other choices is correct"</strong> is genuinely right (Q4). Every number is verified in Python right after.</p>

<ol>
  <li><strong>[Ch1 — Quantified Implication Negation]</strong> Find a logical expression equivalent to the negation of <code>∀x (P(x) → Q(x))</code>.<br>
    A. <code>∃x (¬P(x) ∧ Q(x))</code> · B. <code>∃x (P(x) ∧ ¬Q(x))</code> · C. <code>∃x (P(x) → ¬Q(x))</code> · D. <code>∀x (P(x) ∧ ¬Q(x))</code><br>
    <em>Answer: <strong>B</strong>.</em> Apply De Morgan for quantifiers first: <code>¬∀x (P(x) → Q(x)) ≡ ∃x ¬(P(x) → Q(x))</code>, then <code>¬(p → q) ≡ p ∧ ¬q</code> gives <code>∃x (P(x) ∧ ¬Q(x))</code>. <em>Why C is tempting yet wrong:</em> many students naively push <code>¬</code> onto <code>Q(x)</code> while leaving <code>→</code> intact, forgetting that <code>∃x (P(x) → ¬Q(x))</code> is vacuously True whenever some <code>x</code> has <code>P(x) = F</code>.</li>

  <li><strong>[Ch2 — Domain/Codomain Trap on <code>ℤ → ℕ</code>]</strong> Let <code>ℕ = {0, 1, 2, …}</code> and define <code>h: ℤ → ℕ</code> by <code>h(n) = 2n</code> if <code>n ≥ 0</code>, and <code>h(n) = −2n + 1</code> if <code>n &lt; 0</code>. Which statement is correct?<br>
    A. <code>h</code> is one-to-one, but NOT onto · B. <code>h</code> is a bijection · C. <code>h</code> is onto, but NOT one-to-one · D. <code>h</code> is neither one-to-one nor onto<br>
    <em>Answer: <strong>A</strong>.</em> Nonnegative <code>n</code> produces all even numbers <code>0, 2, 4, …</code>; negative <code>n = −1, −2, …</code> produces odd numbers <code>3, 5, 7, …</code>. No value repeats (one-to-one), yet <code>1 ∈ ℕ</code> has NO preimage! <em>Why B is tempting yet wrong:</em> students remember the classic bijection <code>−2n − 1</code> for <code>n &lt; 0</code> and miss the <code>+ 1</code> sign flip that skips <code>y = 1</code>.</li>

  <li><strong>[Ch4 — CHOOSE TWO]</strong> Let <code>a = 145 mod 23</code> and <code>b = −145 mod 23</code> (using Rosen's division algorithm). Also consider computing <code>gcd(462, 195)</code> by the Euclidean algorithm. <strong>Choose TWO</strong> correct statements:<br>
    A. <code>b = −7</code> · B. <code>a − b = −9</code> · C. <code>gcd(462, 195) = 3</code> using <code>6</code> divisions · D. <code>gcd(462, 195) = 3</code> using <code>5</code> divisions · E. <code>a − b = 14</code><br>
    <em>Answers: <strong>B and C</strong>.</em> <code>145 = 23 · 6 + 7 ⇒ a = 7</code>; <code>−145 = 23 · (−7) + 16 ⇒ b = 16</code> (check: <code>7 + 16 = 23</code>), so <code>a − b = 7 − 16 = −9</code> (B). Euclid: <code>462 = 195·2 + 72</code> (1), <code>195 = 72·2 + 51</code> (2), <code>72 = 51·1 + 21</code> (3), <code>51 = 21·2 + 9</code> (4), <code>21 = 9·2 + 3</code> (5), <code>9 = 3·3 + 0</code> (6) ⇒ <code>gcd = 3</code> in 6 divisions (C). <em>Why A, D, E are tempting yet wrong:</em> A and E come from C/Java's negative remainder <code>−7</code> (giving <code>7 − (−7) = 14</code>); D forgets to count the final division <code>9 = 3·3 + 0</code>.</li>

  <li><strong>[Ch6 — "None of the other choices" Trap]</strong> How many integers between <code>100</code> and <code>600</code>, inclusive, are <strong>NOT divisible by both 6 and 9</strong>?<br>
    A. <code>472</code> · B. <code>491</code> · C. <code>390</code> · D. <code>480</code> · E. None of the other choices is correct<br>
    <em>Answer: <strong>E</strong> (exact count is <code>473</code>).</em> Total integers = <code>600 − 100 + 1 = 501</code>. Divisible by both 6 and 9 means divisible by <code>lcm(6, 9) = 18</code>. Count of multiples of 18 in <code>[100, 600]</code> = <code>⌊600 / 18⌋ − ⌊99 / 18⌋ = 33 − 5 = 28</code>. Answer = <code>501 − 28 = 473</code>. <em>Why A, B, C are tempting yet wrong:</em> A (<code>472</code>) forgets <code>+ 1</code> in <code>600 − 100 + 1</code>; B (<code>491</code>) wrongly uses <code>6 × 9 = 54</code> instead of <code>lcm = 18</code>; C (<code>390</code>) counts integers divisible by <em>neither 6 nor 9</em> instead of "not both".</li>

  <li><strong>[Ch7 — Paths in <code>K<sub>2,3</sub></code>]</strong> Let <code>u</code> and <code>w</code> be two vertices on <strong>opposite sides</strong> of the complete bipartite graph <code>K<sub>2,3</sub></code>. How many paths of length <code>3</code> connect <code>u</code> to <code>w</code> (following Rosen's convention, a path of length <code>r</code> may repeat vertices and edges)?<br>
    A. <code>0</code> · B. <code>3</code> · C. <code>6</code> · D. <code>12</code><br>
    <em>Answer: <strong>C</strong> (<code>6</code>).</em> Let <code>u ∈ A</code> (size 2) and <code>w ∈ B</code> (size 3). Under Rosen's convention (matching entry <code>A<sup>3</sup>[u][w]</code>), a path of length 3 goes <code>u → w<sub>1</sub> ∈ B → u<sub>1</sub> ∈ A → w</code> with vertices/edges allowed to repeat: 3 choices for <code>w<sub>1</sub></code>, 2 choices for <code>u<sub>1</sub></code>, and 1 forced step to <code>w</code> ⇒ <code>3 × 2 × 1 = 6</code>. (Note: if a prompt instead asked for <em>simple</em> paths with no repeated vertices, <code>w<sub>1</sub> ≠ w</code> has 2 choices and <code>u<sub>1</sub> ≠ u</code> has 1 choice, giving only <code>2 × 1 = 2</code>.) <em>Why A is tempting yet wrong:</em> students remember that paths of <strong>even</strong> length (like 4) between opposite sides equal <code>0</code>, and misapply that parity rule to odd length 3!</li>

  <li><strong>[Ch8 — Prefix Notation]</strong> Compute the value of the prefix expression <code>- * + 3 5 / 12 4 ↑ 2 3</code>.<br>
    A. <code>−16</code> · B. <code>15</code> · C. <code>18</code> · D. <code>16</code><br>
    <em>Answer: <strong>D</strong> (<code>16</code>).</em> Scan right-to-left: <code>↑ 2 3 = 2<sup>3</sup> = 8</code>; <code>/ 12 4 = 3</code>; <code>+ 3 5 = 8</code>; <code>* 8 3 = 24</code>; finally <code>- 24 8 = 24 − 8 = 16</code>. <em>Why A and B are tempting yet wrong:</em> A (<code>−16</code>) flips subtraction order (<code>8 − 24</code>); B (<code>15</code>) flips exponentiation (<code>3<sup>2</sup> = 9</code> instead of <code>2<sup>3</sup> = 8</code>, giving <code>24 − 9 = 15</code>).</li>
</ol>

<pre><code class="language-python">import itertools
import math

print("=== Verification for 6 FE-style exam questions (Section 🎯) ===")

# Q1: Negation of "for all x, (P(x) -&gt; Q(x))" and contrapositive check
def check_q1():
    ok_a = ok_b = ok_c = ok_d = True
    for p0, p1, q0, q1 in itertools.product([True, False], repeat=4):
        P = [p0, p1]
        Q = [q0, q1]
        target = not all((not P[i]) or Q[i] for i in range(2))
        cand_a = any((not P[i]) and Q[i] for i in range(2))
        cand_b = any(P[i] and (not Q[i]) for i in range(2))
        cand_c = any((not P[i]) or (not Q[i]) for i in range(2))
        cand_d = all(P[i] and (not Q[i]) for i in range(2))
        ok_a &amp;= (target == cand_a)
        ok_b &amp;= (target == cand_b)
        ok_c &amp;= (target == cand_c)
        ok_d &amp;= (target == cand_d)
    print(f"Q1 equivalence: A={ok_a}, B={ok_b}, C={ok_c}, D={ok_d} -&gt; Answer: B")

check_q1()

def h_q2(n):
    return 2 * n if n &gt;= 0 else -2 * n + 1

imgs_q2 = [h_q2(n) for n in range(-10, 11)]
is_inj_q2 = len(imgs_q2) == len(set(imgs_q2))
missed_q2 = [y for y in range(10) if y not in imgs_q2]
print(f"Q2 h(n): sample images = {sorted(imgs_q2)[:10]}, injective={is_inj_q2}, missed in 0..9={missed_q2} -&gt; Answer: A (one-to-one, not onto)")

# Q3 (CHOOSE TWO): Let a = 145 mod 23, b = -145 mod 23, and Euclid divisions for gcd(462, 195)
a3 = 145 % 23
b3 = (-145) % 23
x3, y3 = 462, 195
divs3 = 0
euclid_steps = []
while y3 != 0:
    q3, r3 = divmod(x3, y3)
    divs3 += 1
    euclid_steps.append(f"{x3}={y3}*{q3}+{r3}")
    x3, y3 = y3, r3
print(f"Q3 (Choose TWO): a = 145 mod 23 = {a3}, b = -145 mod 23 = {b3}, a - b = {a3 - b3}, gcd(462, 195) = {x3} in {divs3} divisions")
print(f"Q3 Euclid trace: {', '.join(euclid_steps)}")
print("Q3 options check: A(b=-7 wrong), B(a-b=-9 RIGHT), C(gcd=3 in 6 divs RIGHT), D(gcd=3 in 5 divs wrong), E(a-b=14 wrong) -&gt; Answers: B and C")

# Q4 ("None of the other choices is correct"):
lo4, hi4 = 100, 600
tot4 = hi4 - lo4 + 1
c18 = (hi4 // 18) - ((lo4 - 1) // 18)
ans4 = tot4 - c18
bf4 = sum(1 for k in range(lo4, hi4 + 1) if not (k % 6 == 0 and k % 9 == 0))
trap_54 = tot4 - ((hi4 // 54) - ((lo4 - 1) // 54))
trap_no_plus1 = (hi4 - lo4) - c18
trap_neither = sum(1 for k in range(lo4, hi4 + 1) if not (k % 6 == 0 or k % 9 == 0))
print(f"Q4: total={tot4}, mult18={c18}, true_ans={ans4} (bf={bf4}), traps: 6*9-&gt;{trap_54}, no+1-&gt;{trap_no_plus1}, neither-&gt;{trap_neither} -&gt; Answer: E (None of the other choices)")

# Q5: Paths of length 3 between opposite sides of K_{2,3}
A_k23 = [[1 if ((i &lt; 2) != (j &lt; 2)) else 0 for j in range(5)] for i in range(5)]
def mm(X, Y):
    sz = len(X)
    return [[sum(X[i][k] * Y[k][j] for k in range(sz)) for j in range(sz)] for i in range(sz)]
A3_k23 = mm(mm(A_k23, A_k23), A_k23)
print(f"Q5: K_{{2,3}} paths of length 3 from u in A to w in B = {A3_k23[0][2]} (and length 4 = {mm(A3_k23, A_k23)[0][2]}) -&gt; Answer: C (6)")

# Q6: Prefix notation value: - * + 3 5 / 12 4 ^ 2 3
toks6 = "- * + 3 5 / 12 4 ^ 2 3".split()
st6 = []
for tok in reversed(toks6):
    if tok in "+-*/^":
        a, b = st6.pop(), st6.pop()
        if tok == "+": st6.append(a + b)
        elif tok == "-": st6.append(a - b)
        elif tok == "*": st6.append(a * b)
        elif tok == "/": st6.append(a // b)
        elif tok == "^": st6.append(a ** b)
    else:
        st6.append(int(tok))
print(f"Q6: prefix '{' '.join(toks6)}' = {st6[0]} -&gt; Answer: D (16)")</code></pre>
<div class="out">=== Verification for 6 FE-style exam questions (Section 🎯) ===
Q1 equivalence: A=False, B=True, C=False, D=False -&gt; Answer: B
Q2 h(n): sample images = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10], injective=True, missed in 0..9=[1] -&gt; Answer: A (one-to-one, not onto)
Q3 (Choose TWO): a = 145 mod 23 = 7, b = -145 mod 23 = 16, a - b = -9, gcd(462, 195) = 3 in 6 divisions
Q3 Euclid trace: 462=195*2+72, 195=72*2+51, 72=51*1+21, 51=21*2+9, 21=9*2+3, 9=3*3+0
Q3 options check: A(b=-7 wrong), B(a-b=-9 RIGHT), C(gcd=3 in 6 divs RIGHT), D(gcd=3 in 5 divs wrong), E(a-b=14 wrong) -&gt; Answers: B and C
Q4: total=501, mult18=28, true_ans=473 (bf=473), traps: 6*9-&gt;491, no+1-&gt;472, neither-&gt;390 -&gt; Answer: E (None of the other choices)
Q5: K_{2,3} paths of length 3 from u in A to w in B = 6 (and length 4 = 0) -&gt; Answer: C (6)
Q6: prefix '- * + 3 5 / 12 4 ^ 2 3' = 16 -&gt; Answer: D (16)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Misreading "reverse dictionary order" or forgetting to check tie-breaking rules on Prim / DFS / BFS.</strong> On real FE graph questions, two spanning trees or two MSTs can both be valid, yet the question asks specifically for the <em>7th and 8th edges added</em> under an explicit tie-break rule (alphabetical or <em>reverse</em> alphabetical). Underline the tie-break rule before drawing a single edge, and always verify your final edge count equals <code>n − 1</code>.</p></div>

<h3>How teams use this on the job</h3>
<p>Every self-check and concept pair from this FE guide shows up directly in production software engineering (Node.js/TypeScript, Spring Boot/Java, SQL, and OJT projects at FPT Software):</p>
<ul>
  <li><strong>Sanity checks = property-based tests &amp; assertions:</strong> Just as you check <code>i + l = n</code> or <code>n − 1</code> edges on paper, backend engineers write invariant assertions (<code>assert len(mst) == len(nodes) - 1</code>) and boundary tests (<code>n = 0, 1, 2</code>) in Jest/JUnit/pytest before shipping code.</li>
  <li><strong>Negative <code>mod</code> bug &amp; security angle:</strong> In JavaScript/Java, computing a circular buffer index or database shard via <code>userId % N</code> breaks if a hash returns a negative signed 32-bit integer (giving index <code>−3</code> instead of <code>N − 3</code>, crashing array lookups or bypassing a per-shard rate limiter). Production code always writes <code>((x % N) + N) % N</code> (Java's <code>Math.floorMod</code>) — which is literally Rosen's nonnegative remainder!</li>
  <li><strong>Logic/quantifier bugs &amp; attacker angle:</strong> Flipping <code>∀x (Role(x) → Allowed)</code> or applying De Morgan wrongly inside an Express/Spring Security guard (<code>!(isAdmin &amp;&amp; isVerified)</code> miswritten as <code>!isAdmin &amp;&amp; !isVerified</code>) creates silent authorization bypasses. Similarly, confusing <code>O(n log n)</code> with <code>O(n<sup>2</sup>)</code> in an API endpoint lets an attacker trigger an algorithmic complexity DoS with crafted inputs.</li>
  <li><strong>Cross-course roadmap:</strong> After finishing MAD101, you will reuse graphs, trees, Dijkstra, and MST directly in <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures and Algorithms)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview (7.4 Dijkstra &amp; Union-Find)</a>, sets and quantifiers in <a href="/academy/courses/introduction-to-databases">DBI202 (Database Systems)</a>, counting principles in <a href="/academy/courses/statistics-and-probability">MAS291 (Statistics and Probability)</a>, and modular arithmetic in <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography (5.2 RSA)</a>.</li>
</ul>
<div class="note-ct"><strong>Real-world context (cuongthai.com — hypothetical numbers):</strong> Suppose cuongthai.com runs a 5-shard Redis rate-limiter using <code>shard = hash(ip) mod 5</code> and caches 2,400 exam questions across 8 Academy courses (hypothetical numbers). If a TypeScript helper uses raw <code>hash % 5</code> on a signed 32-bit hash returning <code>−173</code>, it produces <code>−3</code> instead of Rosen's <code>2</code> — causing cache misses or bypassing the limiter altogether. Checking the Rosen invariant <code>0 ≤ r &lt; 5</code> immediately catches the bug during code review.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"How do you quickly verify your algorithm or formula is correct under interview time pressure?"</strong><br>
    <em>Short answer:</em> Test boundary cases first (<code>n = 0, 1, 2</code>, empty graph, single node), verify structural invariants (tree has <code>n − 1</code> edges, sum of degrees is even, modulo stays in <code>[0, m − 1]</code>), and dry-run one small counterexample against every edge case before claiming "done". (See also <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">DSA Interview 10.4 — Online Assessments &amp; Time Strategy</a>.)</li>
  <li><strong>"When would you choose Prim's algorithm over Kruskal's algorithm to build a Minimum Spanning Tree?"</strong><br>
    <em>Short answer:</em> Both produce an MST with <code>n − 1</code> edges and identical minimum total weight. Kruskal sorts edges and uses Union-Find (<code>O(|E| log |E|)</code>), making it ideal for <strong>sparse graphs</strong> or when edges arrive as an edge list. Prim grows from one vertex with a priority queue (<code>O(|E| log |V|)</code>, or <code>O(|V|<sup>2</sup>)</code> with an adjacency matrix), making it cleaner for <strong>dense graphs</strong>.</li>
  <li><strong>"Why do compilers and calculators convert infix expressions to postfix (Reverse Polish Notation)?"</strong><br>
    <em>Short answer:</em> Postfix (postorder traversal of an expression tree) eliminates all parentheses and operator-precedence ambiguity. A single left-to-right scan with one stack evaluates any expression in <code>O(n)</code> time — which is why JVM bytecode and stack-based virtual machines operate like postfix evaluators. (See <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">DSA Interview 5.1 — Tree Traversals</a>.)</li>
</ol>

<h3>★ Going further (outside the FLM syllabus — not tested on FE)</h3>
<p><em>Note: This short section is outside the MAD101 FLM syllabus and will NOT appear on the Final Exam.</em></p>
<p>Why does Euler's circuit problem have a 2-second degree check (<code>O(|V| + |E|)</code> time), while Hamilton's circuit problem has no simple necessary-and-sufficient condition? In computational complexity theory, deciding whether an arbitrary graph contains a Hamilton circuit is <strong>NP-complete</strong>: if someone hands you a candidate vertex cycle, you can verify it in polynomial time, yet no polynomial-time algorithm is known to find one in general graphs. By contrast, Euler's condition is purely local (parity of each vertex's degree) plus connectivity, so Hierholzer's algorithm constructs an Euler circuit in linear time. That single complexity gap is why FE questions ask you to <em>prove</em> Euler circuits directly by degrees, while asking you to <em>disprove</em> Hamilton circuits by structural obstructions (pendant vertices, cut vertices, or unbalanced bipartite parts).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Timed Mini-FE Drill (10 questions · all 8 chapters + Dijkstra &amp; Huffman · 12-minute timer = 72 seconds/question, exact FE pace):</strong> Grab blank scratch paper, set a 12-minute timer, and solve all 10 items by hand FIRST using Pass 1 → Pass 2 discipline and at least one 10-second sanity check per item. Only after time is up, run the Python checker below to verify every number.</p>
  <ol>
    <li><strong>[Ch1]</strong> Write the <em>contrapositive</em> (not the converse!) of: "If <code>n</code> is divisible by 6, then <code>n</code> is even."</li>
    <li><strong>[Ch2]</strong> Given <code>A = {1, 2, 2, 3, 4, 5, 5}</code>, find <code>|A|</code> and <code>|P(A)|</code>. Also determine whether <code>f: ℤ → ℤ</code>, <code>f(n) = n + 5</code> is bijective.</li>
    <li><strong>[Ch3]</strong> Find the least integer <code>n</code> such that <code>f(x) = (x<sup>4</sup> log x + x<sup>2</sup>) / (x<sup>2</sup> + 3)</code> is <code>O(x<sup>n</sup>)</code>.</li>
    <li><strong>[Ch4]</strong> Compute <code>−95 mod 19</code> and <code>−95 mod 17</code> under Rosen's division algorithm (verify <code>0 ≤ r &lt; d</code>).</li>
    <li><strong>[Ch5]</strong> Given <code>f(0) = 1, f(1) = 2</code>, and <code>f(n) = 2 · f(n − 1) − f(n − 2) + 1</code> for <code>n ≥ 2</code>, find <code>f(4)</code>.</li>
    <li><strong>[Ch6]</strong> How many one-to-one functions exist (a) from a 3-element set to a 5-element set, and (b) from a 5-element set to a 3-element set?</li>
    <li><strong>[Ch7]</strong> For the wheel graph <code>W<sub>6</sub></code>, find <code>|V|</code>, <code>|E|</code>, the number of 1s in its adjacency matrix, and whether it has an Euler circuit.</li>
    <li><strong>[Ch8]</strong> A full 5-ary tree has <code>41</code> leaves. Find its number of internal vertices <code>i</code>, total vertices <code>n</code>, and edges <code>|E|</code> (verify <code>i + l = n</code> and <code>|E| = n − 1</code>).</li>
    <li><strong>[Ch7 — Dijkstra]</strong> On the 5-vertex undirected weighted graph with edges <code>AB = 3, AC = 3, BC = 2, BD = 4, CD = 1, CE = 6, DE = 2</code>, trace Dijkstra's algorithm starting at <code>A</code> with <strong>alphabetical tie-breaking</strong>. Find the vertex selection order and the shortest distance from <code>A</code> to <code>E</code>.</li>
    <li><strong>[Ch8 — Huffman]</strong> Build a Huffman code for 4 symbols with probabilities <code>A: 0.45, B: 0.25, C: 0.20, D: 0.10</code>. Compute the average bits per symbol and cross-check using the sum of merged internal-node weights.</li>
  </ol>
  <p><strong>Done when:</strong> You finish at least 8 / 10 correctly within 12 minutes on paper AND every answer matches the Python verification script output below (<code>P1: True</code>, <code>P2: 5 / 32 / bijective</code>, <code>P3: n = 3</code>, <code>P4: 0 / 7</code>, <code>P5: 11</code>, <code>P6: 60 / 0</code>, <code>P7: 7 / 12 / 24 / False</code>, <code>P8: i = 10, n = 51, edges = 50</code>, <code>P9: A,B,C,D,E / dist = 6</code>, <code>P10: avg = 1.85</code>).</p>
</div>
<pre><code class="language-python">import heapq
import math

print("=== Mini-FE (10 questions across 8 chapters) Self-Check Answers ===")

# P1 (Ch1 Logic): Contrapositive of "If n is divisible by 6, then n is even"
p1_ok = all(((n % 6 == 0) &lt;= (n % 2 == 0)) == ((n % 2 != 0) &lt;= (n % 6 != 0)) for n in range(-20, 21))
print(f"P1 (Ch1): Contrapositive holds on -20..20 = {p1_ok}")

# P2 (Ch2 Sets/Functions): duplicates in set literal + bijection on Z
A2 = {1, 2, 2, 3, 4, 5, 5}
print(f"P2 (Ch2): |A| = {len(A2)}, |P(A)| = {2 ** len(A2)}; f(n) = n + 5 on Z -&gt; Z is bijective")

# P3 (Ch3 Big-O): Least integer n so that (x^4 * log(x) + x^2) / (x^2 + 3) is O(x^n)
ratios = [((x ** 4 * math.log2(x) + x ** 2) / (x ** 2 + 3)) / (x ** 3) for x in [10, 100, 1000, 10000]]
print(f"P3 (Ch3): f(x)/x^3 for x=10..10^4 = {[round(r, 4) for r in ratios]} -&gt; bounded, n = 3")

# P4 (Ch4 Number Theory): (-95 mod 19) and (-95 mod 17)
print(f"P4 (Ch4): -95 mod 19 = {-95 % 19}, -95 mod 17 = {-95 % 17} (check: 17*(-6) + 7 = {17 * (-6) + 7})")

# P5 (Ch5 Recursion): f(0) = 1, f(1) = 2, f(n) = 2*f(n-1) - f(n-2) + 1 -&gt; find f(4)
f = [1, 2]
for k in range(2, 5):
    f.append(2 * f[k - 1] - f[k - 2] + 1)
print(f"P5 (Ch5): f(0..4) = {f} =&gt; f(4) = {f[4]}")

# P6 (Ch6 Counting): One-to-one functions
print(f"P6 (Ch6): P(5, 3) = {math.perm(5, 3)}, P(3, 5) = 0")

# P7 (Ch7 Graphs): Wheel W_6
v_w6, e_w6 = 7, 12
print(f"P7 (Ch7): W_6 has |V|={v_w6}, |E|={e_w6}, adj_1s={2 * e_w6}, Euler_circuit=False (6 odd vertices)")

# P8 (Ch8 Trees): Full 5-ary tree with 41 leaves
m8, l8 = 5, 41
i8 = (l8 - 1) // (m8 - 1)
n8 = i8 + l8
e8 = n8 - 1
print(f"P8 (Ch8): Full 5-ary tree l={l8} =&gt; i={i8}, n={n8}, edges={e8}")

# P9 (Ch7 Dijkstra): Alphabetical tie-break from A to E
verts9 = ["A", "B", "C", "D", "E"]
edges9 = [("A", "B", 3), ("A", "C", 3), ("B", "C", 2), ("B", "D", 4), ("C", "D", 1), ("C", "E", 6), ("D", "E", 2)]
adj9 = {v: [] for v in verts9}
for u, v, w in edges9:
    adj9[u].append((v, w))
    adj9[v].append((u, w))
dist9 = {v: 10**9 for v in verts9}
dist9["A"] = 0
S9, order9 = set(), []
for _ in verts9:
    u = min((v for v in verts9 if v not in S9), key=lambda v: (dist9[v], v))
    S9.add(u)
    order9.append(u)
    for nb, w in adj9[u]:
        if nb not in S9 and dist9[u] + w &lt; dist9[nb]:
            dist9[nb] = dist9[u] + w
print(f"P9 (Ch7 Dijkstra): order = {','.join(order9)}, dist(A, E) = {dist9['E']} (path A-&gt;C-&gt;D-&gt;E)")

# P10 (Ch8 Huffman): A:0.45, B:0.25, C:0.20, D:0.10
h_freqs = [("A", 0.45), ("B", 0.25), ("C", 0.20), ("D", 0.10)]
pq = [(p, idx, s) for idx, (s, p) in enumerate(h_freqs)]
heapq.heapify(pq)
nxt = len(pq)
merged = []
while len(pq) &gt; 1:
    w1, _, n1 = heapq.heappop(pq)
    w2, _, n2 = heapq.heappop(pq)
    mw = round(w1 + w2, 10)
    merged.append(mw)
    heapq.heappush(pq, (mw, nxt, (n1, n2)))
    nxt += 1
lengths10 = {}


def get_lens(node, d):
    if isinstance(node, str):
        lengths10[node] = d
    else:
        get_lens(node[0], d + 1)
        get_lens(node[1], d + 1)


get_lens(pq[0][2], 0)
sorted_lens10 = {s: lengths10[s] for s, _ in h_freqs}
avg10 = sum(p * lengths10[s] for s, p in h_freqs)
print(f"P10 (Ch8 Huffman): lengths = {sorted_lens10}, avg_bits = {avg10:.2f} (internal sum = {sum(merged):.2f})")</code></pre>
<div class="out">=== Mini-FE (10 questions across 8 chapters) Self-Check Answers ===
P1 (Ch1): Contrapositive holds on -20..20 = True
P2 (Ch2): |A| = 5, |P(A)| = 32; f(n) = n + 5 on Z -&gt; Z is bijective
P3 (Ch3): f(x)/x^3 for x=10..10^4 = [0.3235, 0.0664, 0.01, 0.0013] -&gt; bounded, n = 3
P4 (Ch4): -95 mod 19 = 0, -95 mod 17 = 7 (check: 17*(-6) + 7 = -95)
P5 (Ch5): f(0..4) = [1, 2, 4, 7, 11] =&gt; f(4) = 11
P6 (Ch6): P(5, 3) = 60, P(3, 5) = 0
P7 (Ch7): W_6 has |V|=7, |E|=12, adj_1s=24, Euler_circuit=False (6 odd vertices)
P8 (Ch8): Full 5-ary tree l=41 =&gt; i=10, n=51, edges=50
P9 (Ch7 Dijkstra): order = A,B,C,D,E, dist(A, E) = 6 (path A-&gt;C-&gt;D-&gt;E)
P10 (Ch8 Huffman): lengths = {'A': 1, 'B': 2, 'C': 3, 'D': 3}, avg_bits = 1.85 (internal sum = 1.85)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Contrapositive (¬q → ¬p)</span><span class="v">The unique implication variation logically equivalent to <code>p → q</code>; never confuse with converse (<code>q → p</code>).</span></div>
  <div class="kv"><span class="k">Sanity check / Invariant</span><span class="v">A 5–15 second structural check (small <code>n</code>, even degree sum, <code>n − 1</code> edges, <code>0 ≤ r &lt; d</code>) that catches silent calculation bugs.</span></div>
  <div class="kv"><span class="k">Bijection (One-to-one &amp; Onto)</span><span class="v">A function where every codomain element is hit by exactly one domain element; always depends on the exact domain and codomain (<code>ℤ</code> vs. <code>ℝ</code>).</span></div>
  <div class="kv"><span class="k">Rosen Division Algorithm</span><span class="v">Writes <code>a = dq + r</code> with strictly nonnegative remainder <code>0 ≤ r &lt; d</code>, even when <code>a &lt; 0</code>.</span></div>
  <div class="kv"><span class="k">Euler vs. Hamilton</span><span class="v">Euler traverses every <strong>edge</strong> once (controlled by odd-degree count); Hamilton visits every <strong>vertex</strong> once (refuted by deg-1 vertices or unbalanced bipartite graphs).</span></div>
  <div class="kv"><span class="k">Prim vs. Kruskal</span><span class="v">Two MST algorithms producing the same minimum weight and <code>n − 1</code> edges, but adding edges in different orders (single growing tree vs. global sorted edges).</span></div>
  <div class="kv"><span class="k">Prefix / Postfix Notation</span><span class="v">Parenthesis-free arithmetic from preorder (evaluate right→left) and postorder (evaluate left→right) tree traversals.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The MAD101 Final Exam has <strong>50 computer-graded questions in 60 minutes</strong> (~72 s/question), weighs <strong>40%</strong>, covers all 8 chapters (≥ 6 questions/FLM chapter), and requires <strong>FE ≥ 4.0</strong> (20/50) plus total ≥ 5.0 to pass.</li>
  <li>Run the <strong>3-Pass 60-minute strategy</strong>: Pass 1 (25 min) sweeps all 50 for 25–30 fast wins; Pass 2 (25 min) solves table-trace calculations; Pass 3 (10 min) handles hard traps, "Choose TWO", and guarantees zero blanks.</li>
  <li>Treat <strong>"Choose TWO"</strong> items as independent True/False checks (eliminating 2 wrong options triples odds from 10% to 33.33%), and pick <strong>"None of the other choices is correct"</strong> only after verifying your own exact number.</li>
  <li>Always apply <strong>10-second self-checks</strong>: plug <code>n = 1, 2</code> into symbolic formulas, verify even degree sum &amp; <code>2|E|</code> adjacency 1s, verify <code>n − 1</code> edges and <code>i + l = n</code> on trees, and check <code>(a mod d) + (−a mod d) = d</code>.</li>
  <li>Keep the <strong>7 confused pairs</strong> sharp: Converse vs. Contrapositive, <code>∀∃</code> vs. <code>∃∀</code>, 1-to-1/Onto on <code>ℤ</code> vs. <code>ℝ</code>, Rosen vs. C/Java negative <code>mod</code>, Euler vs. Hamilton, Prim vs. Kruskal edge order, and Prefix (R→L) vs. Postfix (L→R) operand order.</li>
  <li>Next step: test yourself on a full timed mock in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">Lesson 9.3 (Comprehensive Practice Exam + Final Project Milestone)</a> and real FE sets in the MAD101 Exam Room.</li>
</ul>

<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice Real MAD101 Final Exams (50 questions / 60 minutes)</span><span class="lc-sub">Timed FE exam bank in the Exam Room — drill your 3-pass pacing on full 50-question papers.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.1 — How to take MAD101 Progress Tests</span><span class="lc-sub">Review the 7 rapid-solution playbooks (truth tables, counting, modular power, Dijkstra, Huffman, tree stack) before full FE mocks.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.3 — Comprehensive Practice Exam + Final Project Milestone</span><span class="lc-sub">Full worked review set spanning all 8 chapters plus final capstone wrap-up for your discrete-toolkit.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">DSA Interview 10.4 — Online Assessments &amp; Time Strategy</span><span class="lc-sub">Carry the same time-budgeting, edge-case testing, and invariant discipline into real software engineering OAs.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets covering logic, number theory, recurrences, graphs, and trees at university depth.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Documentation — math module</span><span class="lc-sub">Official reference for gcd, lcm, comb, perm, factorial, and floor/ceiling used to verify every discrete-math calculation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 9 · Bài 9.2 · Ôn thi — Thi cuối kỳ (FE · 50 câu · 60 phút · 40% điểm môn)</span>
<h2>Cách làm bài thi cuối kỳ MAD101: 50 câu trong 60 phút, bẫy và cách tự kiểm</h2>
<p class="lead">Kỳ thi cuối kỳ MAD101 (Final Exam — viết tắt <strong>FE</strong>) là một cuộc đua khác hẳn ba bài Progress Test. Thay vì 15 câu trải trên 2–3 chương trong 30 phút (2 phút/câu), bạn đối mặt với <strong>50 câu trắc nghiệm chấm bằng máy phủ trọn cả 8 chương trong 60 phút</strong> — trung bình chỉ còn khoảng <strong>72 giây/câu</strong> (~70 giây/câu) — chiếm tới <strong>40% điểm tổng kết môn</strong> với điểm sàn bắt buộc <strong>FE ≥ 4.0 / 10</strong>. Dưới 4.0 ở FE là trượt môn bất kể điểm Progress Test và Assignment trước đó cao đến đâu. Bài học này trang bị cho bạn bản đồ phân bố đề FE thực tế, chiến lược 60 phút chia 3 lượt, bộ 5 phép tự kiểm 10 giây bắt lỗi tính tay, bảng bóc tách 7 cặp khái niệm hay nhầm nhất trên đề FE, cùng 6 ví dụ tính tay và mã Python kiểm chứng phủ các dạng trọng tâm của đề.</p>

<div class="callout warn"><strong>Lưu ý về bài tóm tắt FE cũ:</strong> Nếu bạn từng đọc bài ngắn cũ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-final-exam-fe">FE — thi cuối kỳ 60 phút</a>, bài đó từng thận trọng ghi "bản xuất syllabus cũ không nêu dạng đề". Theo syllabus FLM hiện hành (sylID 13144, Quyết định 932/QĐ-ĐHFPT ngày 22/08/2025) và ngân hàng đề thật trong Phòng thi MAD101, bài thi FE là <strong>50 câu chấm bằng máy trong 60 phút</strong>, phủ mọi chương đã học với <strong>ít nhất 6 câu mỗi chương</strong>, khoảng 10% câu hướng mục tiêu ABET a2, và có xen các câu <strong>"chọn HAI đáp án" (Choose TWO)</strong> cùng phương án <strong>"None of the other choices is correct"</strong> (Không phương án nào ở trên đúng).</div>

<h3>1. Đề thi cuối kỳ MAD101 phủ những gì? (Đối chiếu Syllabus FLM &amp; Đề FE thật)</h3>
<p>Theo syllabus FLM chính thức (sylID 13144), MAD101 gồm 60 buổi học trên lớp ứng với 8 chuẩn đầu ra <strong>CLO1–CLO8</strong>, bám giáo trình Kenneth Rosen, <em>Discrete Mathematics and Its Applications</em> (bản 7/6). Khác với ba bài Progress Test chia nhỏ từng cụm chương (xem lại <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Bài 9.1</a>), bài thi cuối kỳ bốc câu hỏi từ <strong>MỌI chương đã học</strong>, bảo đảm <strong>tối thiểu 6 câu/chương FLM</strong>. Để qua môn MAD101, bạn cần đồng thời cả ba điều kiện: mọi đầu điểm thành phần đều lớn hơn 0, điểm <strong>FE ≥ 4.0 / 10</strong> (đúng tối thiểu 20/50 câu), và tổng điểm có trọng số đạt <strong>≥ 5.0 / 10</strong>.</p>

<div class="formula"><span class="lbl">Điều kiện qua môn MAD101 &amp; Nhịp thời gian FE (FLM sylID 13144)</span>Qua môn ⇔ (mọi thành phần &gt; 0) ∧ (FE ≥ 4.0) ∧ (Tổng ≥ 5.0)<br>Nhịp trung bình = 60 phút / 50 câu = 1.2 phút/câu = 72 giây/câu ≈ 70 giây/câu</div>
<ul>
  <li><strong>Giải nghĩa ký hiệu trong khối công thức:</strong> dấu <code>⇔</code> đọc là "khi và chỉ khi" (hai vế tương đương nhau); dấu <code>∧</code> đọc là "VÀ" (tất cả điều kiện phải cùng đúng); dấu <code>≥</code> đọc là "lớn hơn hoặc bằng"; dấu <code>≈</code> đọc là "xấp xỉ".</li>
  <li><strong>Mọi thành phần &gt; 0:</strong> 3 bài Progress Test (30%), 2 bài Assignment (20%), 1 bài Programming Assignment (10%), Final Exam (40%). Bỏ trắng 1 thành phần (0 điểm) là trượt môn ngay.</li>
  <li><strong>FE ≥ 4.0:</strong> Với 50 câu đồng điểm, mỗi câu đúng trị giá <strong>0.2 điểm</strong> trên thang 10 ⇒ <strong>20 / 50 câu đúng = 4.0</strong> (vừa chạm sàn), <strong>25 / 50 = 5.0</strong>, <strong>35 / 50 = 7.0</strong>.</li>
  <li><strong>Cảm giác thực tế của ~70 giây/câu:</strong> 70 giây này đã bao gồm thời gian đọc đề tiếng Anh, vẽ nháp hoặc kẻ bảng trên giấy, bấm đáp án và tự kiểm nhanh. Nếu bạn sa lầy 5 phút vào một câu đẳng cấu đồ thị (graph isomorphism), bạn vừa đốt sạch thời gian của 4 câu dễ khác!</li>
</ul>

<p>Khi soi các bộ đề FE thật của MAD101 trong ngân hàng Phòng thi, lộ ra hai đặc điểm cấu trúc rất quan trọng mà nhiều bạn đi thi lần đầu không ngờ tới:</p>
<ol>
  <li><strong>Thứ tự câu hỏi KHÔNG chắc chắn chạy từ Chương 1 đến Chương 8.</strong> Có mã đề chạy khá đều từ Chương 1 tới Chương 8 rồi cuối đề (câu 42–50) trộn tổng hợp lại các chương; nhưng cũng có mã đề <strong>trộn ngẫu nhiên toàn bộ 50 câu</strong> ngay từ Câu 1. Đừng mặc định "Câu 1 bao giờ cũng là bảng chân trị dễ" — Câu 1 của một mã đề trộn hoàn toàn có thể là câu đẳng cấu đồ thị 8 đỉnh.</li>
  <li><strong>Phân bố dạng câu theo chương (định tính từ đề FE thật):</strong> Mỗi chương đều xuất hiện đều đặn và xoay quanh một bộ dạng bài quen thuộc lặp đi lặp lại. Thay vì học thuộc các tỉ lệ tự đoán, hãy thuộc bảng ánh xạ "chương → nhóm dạng bài hay gặp + từ khoá tiếng Anh báo hiệu" dưới đây:</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Chương Web (FLM · Rosen · CLO)</th>
      <th>Các nhóm dạng câu hay gặp trên đề FE thật (định tính)</th>
      <th>Từ khoá tiếng Anh trong đề (và nghĩa Việt)</th>
      <th>Bài ôn lại</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ch1 Logic</strong> (FLM 1.1–1.5 · R 1.1–1.6 · CLO1)</td>
      <td>Phép toán bit XOR/AND/OR, tìm mệnh đề khớp bảng chân trị, dịch câu tiếng Anh ↔ biểu thức logic (kéo theo, lượng từ <code>∀</code>/<code>∃</code>, lượng từ lồng), kiểm tương đương/hằng đúng, phủ định biểu thức có lượng từ, chọn lập luận hợp lệ (hoặc KHÔNG hợp lệ).</td>
      <td><em>equivalent to</em> (tương đương), <em>tautology</em> (hằng đúng), <em>contradiction</em> (mâu thuẫn), <em>translate</em> (dịch), <em>negation</em> (phủ định), <em>valid argument</em> (lập luận hợp lệ), <em>reasonable to conclude</em> (hợp lý để kết luận)</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-7-quy-tac-suy-dien">1.7</a></td>
    </tr>
    <tr>
      <td><strong>Ch2 Tập hợp, Hàm, Dãy</strong> (FLM 2.1–2.4 · R 2.1–2.4 · CLO2)</td>
      <td>Chuỗi bit biểu diễn tập con &amp; phép giao, tập luỹ thừa <code>P(A)</code> &amp; lực lượng tích Descartes <code>|A × B|</code>, đẳng thức tập hợp, kiểm quy tắc có phải hàm không, đơn ánh/toàn ánh/song ánh, hợp thành <code>f ∘ g</code> kèm sàn/trần <code>⌊·⌋ ⌈·⌉</code>, nhận diện cấp số cộng &amp; tính tổng kép <code>ΣΣ</code>.</td>
      <td><em>bit string</em> (chuỗi bit), <em>disjoint</em> (rời nhau), <em>power set</em> (tập luỹ thừa), <em>cardinality</em> (lực lượng/số phần tử), <em>one-to-one</em> (đơn ánh), <em>onto</em> (toàn ánh), <em>composition</em> (hợp thành), <em>double summation</em> (tổng kép)</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">2.6</a></td>
    </tr>
    <tr>
      <td><strong>Ch3 Thuật toán &amp; Big-O</strong> (FLM 3.1–3.3 · R 3.1–3.3 · CLO3)</td>
      <td>Đọc mã giả Rosen hỏi output là gì, chạy tay Binary Search (dãy con sau lần chia thứ <code>k</code>) hoặc Insertion Sort (mảng sau vòng <code>j</code>), tham lam đổi xu (Greedy Change-Making), "số nguyên <code>n</code> nhỏ nhất để <code>f(x)</code> là <code>O(x<sup>n</sup>)</code>", "hàm nào KHÔNG là <code>O(g)</code>", đếm phép toán vòng lặp lồng, tìm <code>n</code> lớn nhất giải được trong 1 giây.</td>
      <td><em>output of the algorithm</em> (kết quả thuật toán), <em>after iteration</em> (sau vòng lặp), <em>least integer n</em> (số nguyên nhỏ nhất), <em>NOT O(…)</em>, <em>number of operations</em> (số phép toán), <em>within one second</em> (trong 1 giây)</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4</a></td>
    </tr>
    <tr>
      <td><strong>Ch4 Số học</strong> (FLM 3.4–3.6 · R 4.1–4.3, 4.5–4.6 · CLO4)</td>
      <td>Phép chia <code>mod</code> với số dương &amp; số âm, đổi cơ số (16/10 ↔ 2), luỹ thừa mô-đun <code>a<sup>e</sup> mod m</code>, đếm số nguyên tố cùng nhau nhỏ hơn <code>n</code>, tìm số mũ của số nguyên tố trong <code>n!</code>, đếm số phép chia của thuật toán Euclid, tính <code>lcm/gcd</code>, dãy giả ngẫu nhiên LCG, mã hoá/giải mã Caesar &amp; Affine.</td>
      <td><em>mod</em> (lấy dư), <em>relatively prime</em> (nguyên tố cùng nhau), <em>prime factorization of n!</em> (phân tích thừa số của n!), <em>how many divisions</em> (bao nhiêu phép chia), <em>hexadecimal/binary</em> (thập lục/nhị phân), <em>pseudorandom</em> (giả ngẫu nhiên), <em>encode/decode</em> (mã hoá/giải mã)</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-6-ung-dung-dong-du">4.6</a></td>
    </tr>
    <tr>
      <td><strong>Ch5 Quy nạp &amp; Đệ quy</strong> (FLM 4.1–4.4 · R 5.1–5.4 · CLO5)</td>
      <td>Xác định mốc <code>n</code> bắt đầu đúng của mệnh đề quy nạp <code>P(n)</code>, kiểm phần tử thuộc tập định nghĩa đệ quy (cặp số hoặc tập số nguyên), tính <code>f(3)</code>/<code>f(4)</code> từ công thức đệ quy, đọc mã giả đệ quy, phân biệt hàm đệ quy vs. lặp, đếm số phép so sánh khi trộn (merge) hai danh sách đã sắp.</td>
      <td><em>defined recursively</em> (định nghĩa đệ quy), <em>which pair is in S</em> (cặp nào thuộc S), <em>recursive algorithm</em> (thuật toán đệ quy), <em>how many comparisons to merge</em> (số phép so sánh khi trộn)</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5</a></td>
    </tr>
    <tr>
      <td><strong>Ch6 Đếm &amp; Truy hồi</strong> (FLM 5.1, 7.1, 7.3 · R 6.1, 6.3, 8.1, 8.3 · CLO6)</td>
      <td>Đếm số hàm đơn ánh <code>Y → X</code> (cẩn thận phần tử lặp trong tập &amp; chuồng bồ câu ra 0!), đếm chuỗi chữ số có đúng <code>k</code> chữ số đặc biệt, bao hàm–loại trừ ("chia hết cho a hoặc b", "KHÔNG chia hết cho cả a và b"), bài toán lời văn lập truy hồi (thỏ sinh sản), giải xuôi/ngược truy hồi chia để trị <code>f(n) = a·f(n/b) + g(n)</code>.</td>
      <td><em>one-to-one functions</em> (hàm đơn ánh), <em>between … inclusive</em> (từ … đến … gồm hai đầu mút), <em>not exceeding</em> (không vượt quá), <em>NOT divisible by both</em> (không chia hết cho cả hai), <em>recurrence relation</em> (hệ thức truy hồi)</td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a></td>
    </tr>
    <tr>
      <td><strong>Ch7 Đồ thị</strong> (FLM 9.1–9.6 · R 10.1–10.6 · CLO7)</td>
      <td>Kiểm dãy bậc đơn đồ thị, đếm cạnh bằng định lý bắt tay, số cạnh tối đa của đơn đồ thị hoặc đồ thị lưỡng phân, dãy bậc <code>W<sub>n</sub></code>, số chữ số 1 trong ma trận kề, kiểm danh sách kề, đẳng cấu đồ thị (kèm lý do đúng), đỉnh cắt &amp; cầu, kích thước thành phần liên thông mạnh (SCC), đếm đường đi độ dài <code>r</code> trong <code>K<sub>n</sub></code>/<code>K<sub>m,n</sub></code>, Euler &amp; Hamilton, Dijkstra (độ dài ngắn nhất hoặc đỉnh thứ <code>k</code> được chọn).</td>
      <td><em>degree sequence</em> (dãy bậc), <em>adjacency matrix</em> (ma trận kề), <em>isomorphic</em> (đẳng cấu), <em>cut vertex/edge</em> (đỉnh cắt/cầu), <em>strongly connected</em> (liên thông mạnh), <em>length r</em> (độ dài r), <em>Euler</em>, <em>Hamilton</em>, <em>Dijkstra</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">7.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.7</a></td>
    </tr>
    <tr>
      <td><strong>Ch8 Cây</strong> (FLM 10.1–10.5 · R 11.1–11.5 · CLO8)</td>
      <td>Thuật ngữ cây có gốc (tổ tiên, chiều cao), công thức đếm cây <code>m</code>-phân đầy đủ (lá, đỉnh trong, cạnh, số lá ít nhất của cây cân bằng), kiểm mã tiền tố &amp; giải mã chuỗi bit, Huffman tính độ dài bit trung bình, tính &amp; đổi ký pháp tiền tố/hậu tố, số cạnh phải bỏ để tạo cây khung, cây khung DFS (thứ tự chữ cái), tổng trọng số MST &amp; cạnh thứ <code>k</code> của Prim/Kruskal.</td>
      <td><em>ancestors</em> (tổ tiên), <em>full m-ary tree</em> (cây m-phân đầy đủ), <em>balanced</em> (cân bằng), <em>prefix code</em> (mã tiền tố), <em>Huffman</em>, <em>prefix/postfix notation</em> (tiền tố/hậu tố), <em>spanning tree</em> (cây khung), <em>Prim</em>, <em>Kruskal</em></td>
      <td><a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-2-cay-m-phan">8.2</a>–<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a></td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng ăn điểm nhanh</span><span class="lz-v">Dịch logic, chuỗi bit, kích thước tập luỹ thừa, kiểm dãy bậc, công thức đồ thị đặc biệt (<code>K<sub>n</sub>, C<sub>n</sub>, W<sub>n</sub>, Q<sub>n</sub>, K<sub>m,n</sub></code>), công thức cây <code>m</code>-phân đầy đủ, kiểm mã tiền tố — xử lý gọn trong <strong>20–45 giây</strong> mỗi câu.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng chạy bảng tay</span><span class="lz-v">Thuật toán Euclid, luỹ thừa mô-đun, chạy tay Insertion Sort / Binary Search, LCG / mã Affine, cây Huffman, ngăn xếp tiền/hậu tố — xử lý chắc tay trong <strong>60–110 giây</strong> khi kẻ bảng gọn trên nháp.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng dễ sa bẫy</span><span class="lz-v">Đẳng cấu đồ thị (nhất là 6–8 đỉnh), Prim/Kruskal hỏi cạnh thứ <code>k</code> có luật phá hoà ngược chữ cái, Dijkstra nhiều cạnh, lượng từ lồng miền lạ, câu "chọn HAI" và câu có đáp án "None of the other choices" — để sang Lượt 2/3 để không phá nhịp Lượt 1.</span></div>
</div>

<h3>2. Chiến lược 60 phút chia 3 lượt — làm chủ nhịp ~70 giây/câu</h3>
<p>Hãy liên tưởng bài thi FE 60 phút như một server Node.js xử lý 50 request trong giới hạn 60 giây: nếu một câu truy vấn nặng khoá chặt luồng xử lý suốt 6 phút, 20 request nhẹ đằng sau sẽ timeout hàng loạt. Lý do số 1 khiến sinh viên đã ôn bài vẫn trượt FE không phải vì không biết làm, mà vì sa lầy 15 phút vào một hình đẳng cấu đồ thị rối hoặc một lưới Prim 9 đỉnh ở Câu 18, rồi 2 phút cuối phải khoanh mù 12 câu dễ cuối đề.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lượt 1 (phút 0–25)</span><span class="lz-t">Quét trọn 50 câu, khoá 25–30 câu dễ</span><span class="lz-d">Đi thẳng từ Câu 1 → Câu 50. Câu nào nhìn ra hướng giải ngay và làm xong dưới 60 giây thì khoanh chắc luôn. Câu nào cần kẻ bảng lớn (Dijkstra, Prim 9 đỉnh, đẳng cấu 8 đỉnh) hoặc đọc 25 giây chưa rõ hướng ⇒ <strong>đánh cờ (flag) và đi tiếp ngay</strong>. Mục tiêu phút 25: chốt chắc 25+ câu đúng (vượt sàn 4.0 ngay từ hiệp 1!).</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 2 (phút 25–50)</span><span class="lz-t">Giải các câu chạy bảng &amp; nhiều bước</span><span class="lz-d">Quay lại đúng các câu tính toán đã đánh cờ: bảng Dijkstra, bảng cạnh Prim/Kruskal, cây Huffman, bảng ngăn xếp tiền/hậu tố, đếm phép chia Euclid, giải ngược chia để trị, bao hàm–loại trừ. Dành ~90–120 giây/câu và chạy ngay 1 phép tự kiểm 10 giây trước khi bấm tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 3 (phút 50–60)</span><span class="lz-t">Gỡ câu khó, câu "chọn hai" &amp; không bỏ trống</span><span class="lz-d">Xử lý 3–5 câu xương nhất (đẳng cấu, câu "chọn HAI", câu phân vân "None of the other choices"). Loại trừ trước các phương án chắc chắn sai, kiểm tra toàn bộ 50 ô để <strong>không bỏ trống câu nào</strong>, và 2 phút cuối rà lại dấu âm cùng chữ "NOT" trên các câu đã đánh cờ.</span></div>
</div>

<h4>Cách xử lý hai kiểu câu đặc biệt trên đề FE</h4>
<ul>
  <li><strong>Câu "chọn HAI đáp án" (Choose TWO / Choose all the right answers):</strong> Ngân hàng đề Phòng thi MAD101 có dạng câu yêu cầu chọn hai phương án đúng (thường chấm đúng đủ cả hai mới có điểm, sai 1 ý là 0 điểm). Cách làm chuẩn là coi mỗi phương án như một câu Đúng/Sai độc lập: thử phản ví dụ nhỏ hoặc tự tính số kiểm từng phương án. Con số tổ hợp ở đây rất đáng nhớ (mô phỏng Monte Carlo xác nhận ở mục 🐍): với 5 phương án, đoán bừa 1 đáp án có xác suất <code>1 / 5 = 20%</code>, còn đoán bừa 1 cặp trong <code>C(5, 2) = 10</code> cặp chỉ còn <code>1 / 10 = 10%</code> — giảm một nửa! Nhưng nếu bạn loại trừ chắc được 2 phương án sai, chỉ còn <code>C(3, 2) = 3</code> cặp (<code>33.33%</code>), xác suất trúng tăng hơn gấp ba lần.</li>
  <li><strong>Phương án "None of the other choices is correct" (Không phương án nào ở trên đúng):</strong> Phương án này xuất hiện dày đặc trên đề FE thật và thực sự là đáp án đúng ở không ít câu (ví dụ: danh sách kề thiếu đúng một đỉnh kề của đỉnh bậc 4, cả ba đồ thị đều không có chu trình Hamilton, hay chu trình đơn dài nhất của <code>W<sub>10</sub></code> có 11 cạnh chứ không phải 10). Đừng sợ chọn nó, nhưng tuyệt đối không chọn theo cảm tính: hãy tự tính ra con số chính xác, chạy phép tự kiểm 10 giây, rồi chỉ chọn "None" khi mọi đáp số in ra đều lệch với kết quả đã kiểm.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sập bẫy phương án nhiễu gần đúng hoặc chọn nhầm "None of the other choices" chỉ vì lệch 1 đơn vị.</strong> Giả sử đề hỏi từ <code>100</code> đến <code>600</code> (inclusive — gồm cả hai đầu mút) có bao nhiêu số nguyên KHÔNG chia hết cho cả 6 và 9. Đáp số thật là <code>473</code>, còn các phương án in ra là <code>472</code>, <code>491</code>, <code>390</code>, <code>480</code> và "None of the other choices is correct". Ai quên cộng <code>1</code> trong <code>600 − 100 + 1 = 501</code> sẽ ra đúng <code>472</code> — phương án nhiễu đặt sẵn! Luôn kiểm công thức đầu mút <code>b − a + 1</code>, đánh số từ 0 hay từ 1, và <code>lcm(a, b)</code> thay vì <code>a · b</code> trước khi chốt đáp án.</p></div>

<h3>3. Bộ 5 phép tự kiểm nhanh trong 10 giây (Bắt lỗi tính tay trước khi bấm Next)</h3>
<p>Với nhịp 70 giây/câu, bạn không đủ giờ để làm lại từng bài hai lần từ đầu. Thay vào đó, hãy dùng <strong>5 bất biến tự kiểm độc lập</strong> — mỗi phép kiểm chỉ tốn 5–15 giây nhưng sẽ báo động ngay lập tức nếu bạn sai dấu, lệch 1 đơn vị hoặc nhớ nhầm công thức.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thử số nhỏ (<code>n = 1, 2, 3</code>) cho mọi công thức chứa chữ</div><div class="lz-nsub">Phân vân công thức số lá cây <code>m</code>-phân đầy đủ là <code>[(m − 1)v + 1] / m</code> hay <code>(m − 1)v + 1</code>? Thử ngay cây nhị phân nhỏ nhất (<code>m = 2</code>, 1 gốc + 2 lá → <code>v = 3, l = 2</code>): chỉ công thức đúng cho ra 2. Mẹo này quét sạch mọi câu hỏi công thức tổng, số 0 trong ma trận kề <code>K<sub>m,n</sub></code> (thử <code>K<sub>1,2</sub></code>) và công thức đồ thị bù!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm bậc chẵn/lẻ &amp; Định lý bắt tay trên mọi đồ thị</div><div class="lz-nsub">Ký hiệu <code>Σ</code> (đọc là xích-ma, nghĩa là cộng hết lại): mọi đồ thị vô hướng có <code>Σ deg(v) = 2|E|</code> luôn là <strong>số chẵn</strong> ⇒ số đỉnh bậc lẻ luôn phải <strong>chẵn</strong>. Đơn đồ thị <code>n</code> đỉnh có bậc lớn nhất ≤ <code>n − 1</code>, và không bao giờ vừa có đỉnh cô lập bậc <code>0</code> vừa có đỉnh bậc <code>n − 1</code>. Số chữ số <code>1</code> trong ma trận kề đơn đồ thị vô hướng luôn bằng <code>2|E|</code> (số chẵn!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>n − 1</code> cạnh &amp; <code>i + l = n</code> cho mọi cây / cây khung / MST</div><div class="lz-nsub">Mọi cây và mọi cây khung (DFS, BFS, Prim, Kruskal) trên <code>n</code> đỉnh bắt buộc có đúng <strong><code>n − 1</code> cạnh</strong>. Số cạnh cần xoá khỏi đồ thị liên thông để thành cây khung là <code>|E| − (n − 1)</code>. Với cây <code>m</code>-phân đầy đủ, số cạnh <code>|E| = n − 1 = m · i</code> phải chia hết cho <code>m</code> và tổng đỉnh trong cộng lá <code>i + l = n</code> phải khớp tuyệt đối.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm miền số dư &amp; tổng bù cho phép <code>mod</code></div><div class="lz-nsub">Theo thuật toán chia Rosen, số dư <code>r = a mod d</code> BẮT BUỘC nằm trong <code>0 ≤ r &lt; d</code> (không bao giờ âm, không bao giờ bằng <code>d</code>). Khi <code>d ∤ a</code> (đọc là "<code>d</code> không là ước của <code>a</code>", tức <code>a</code> không chia hết cho <code>d</code>), ta luôn có <code>(a mod d) + (−a mod d) = d</code> — kiểm tra 2 giây là biết ngay mình tính số âm đúng hay sai!</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thay ngược đáp số &amp; kiểm chẵn/lẻ độ dài đường đi lưỡng phân</div><div class="lz-nsub">Giải ngược truy hồi chia để trị ra <code>f(1)</code>? Thay xuôi 3–5 bước xem có trả về đúng <code>f(n)</code> đề cho không. Đếm đường đi trong đồ thị lưỡng phân <code>K<sub>m,n</sub></code>? Đường đi nối <strong>hai phía đối diện</strong> luôn có độ dài <strong>lẻ</strong> (nên hỏi độ dài 2 hoặc 4 ⇒ đáp số <code>0</code> ngay lập tức!); đường đi giữa hai đỉnh <strong>cùng phía</strong> luôn có độ dài <strong>chẵn</strong>.</div></div></div>
</div>

<div class="formula"><span class="lbl">Bộ đẳng thức tự kiểm cốt lõi cho FE (Rosen Ch. 4, 6, 10, 11)</span>(a mod d) + (−a mod d) = d  (khi d ∤ a, d &gt; 0) · 0 ≤ r &lt; d<br>Σ deg(v) = 2|E| · đơn đồ thị: |E| ≤ n(n − 1) / 2 · số chữ số 1 trong ma trận kề = 2|E|<br>Cây / MST trên n đỉnh: |E| = n − 1 · cây m-phân đầy đủ: n = m·i + 1, l = (m − 1)·i + 1, i + l = n</div>

<h3>4. 7 cặp khái niệm hay nhầm nhất trên đề thi FE</h3>
<p>Phương án nhiễu trên đề FE không phải số bốc ngẫu nhiên — người ra đề cố tình tạo đáp án sai bằng cách tráo một nửa của các cặp khái niệm dễ lẫn. Thuộc 7 cặp dưới đây, bạn sẽ phát hiện cú đánh tráo chỉ trong 3 giây.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cặp 1–2</span><span class="lz-t">Logic &amp; Lượng từ</span><span class="lz-d">Converse (đảo) vs. Contrapositive (phản đảo — chỉ phản đảo tương đương <code>p → q</code>) · <code>∀x ∃y</code> vs. <code>∃y ∀x</code> (thứ tự quyết định <code>y</code> có được thay đổi theo <code>x</code> không).</span></div>
  <div class="lz-step"><span class="lz-k">Cặp 3–4</span><span class="lz-t">Hàm &amp; Số học</span><span class="lz-d">Đơn ánh / Toàn ánh trên <code>ℤ</code> vs. <code>ℝ</code> (cùng công thức nhưng đổi miền/đối miền là đổi kết luận) · <code>mod</code> số âm theo Rosen/Python vs. C/Java.</span></div>
  <div class="lz-step"><span class="lz-k">Cặp 5–7</span><span class="lz-t">Đồ thị &amp; Cây</span><span class="lz-d">Euler (mọi CẠNH) vs. Hamilton (mọi ĐỈNH) · Prim (lớn dần 1 cây) vs. Kruskal (sắp cạnh toàn cục) · Preorder (gốc trước, ngăn xếp phải→trái) vs. Postorder (gốc sau, ngăn xếp trái→phải).</span></div>
</div>

<h4>Cặp 1: Đảo (Converse: <code>q → p</code>) vs. Phản đảo (Contrapositive: <code>¬q → ¬p</code>) — và Nghịch / Phủ định</h4>
<p>Trực giác đời thường: hãy nghĩ tới luật phân quyền trên server: <em>"Nếu bạn là admin (<code>p</code>), thì bạn xoá được bài viết (<code>q</code>)"</em> (<code>p → q</code>). Nếu một tài khoản <em>không</em> xoá được bài (<code>¬q</code>), chắc chắn họ <em>không</em> phải admin (<code>¬p</code>) — đó là mệnh đề <strong>phản đảo (contrapositive: <code>¬q → ¬p</code>)</strong>, tương đương logic 100% với <code>p → q</code>. Ngược lại, nói "nếu xoá được bài thì là admin" (<strong>đảo — converse: <code>q → p</code></strong>) hay "không phải admin thì không xoá được bài" (<strong>nghịch — inverse: <code>¬p → ¬q</code></strong>) đều <strong>KHÔNG tương đương</strong> — vì moderator vẫn có thể xoá bài! Còn <strong>phủ định (negation)</strong> của <code>p → q</code> không phải phép kéo theo: <code>¬(p → q) ≡ p ∧ ¬q</code> ("là admin VÀ không xoá được bài").</p>

<h4>Cặp 2: Thứ tự lượng từ lồng <code>∀x ∃y P(x, y)</code> vs. <code>∃y ∀x P(x, y)</code></h4>
<p>Ký hiệu <code>∀</code> đọc là "với mọi" (universal quantifier), <code>∃</code> đọc là "tồn tại ít nhất một" (existential quantifier). Trực giác như trò chơi hai người đọc từ trái sang phải: trong <code>∀x ∃y P(x, y)</code> ("với mọi <code>x</code>, tồn tại <code>y</code>"), đối thủ chọn <code>x</code> trước rồi bạn được chọn <code>y</code> <em>tuỳ theo <code>x</code></em>. Trong <code>∃y ∀x P(x, y)</code> ("tồn tại MỘT <code>y</code> chung cho mọi <code>x</code>"), bạn phải khoá cứng đúng một giá trị <code>y</code> duy nhất trước khi thấy <code>x</code>. Trên tập số nguyên <code>ℤ</code> với <code>x + y = 0</code>: <code>∀x ∃y (x + y = 0)</code> là <strong>Đúng</strong> (cứ chọn <code>y = −x</code>), còn <code>∃y ∀x (x + y = 0)</code> là <strong>Sai</strong> (không có số nguyên đơn lẻ nào cộng mọi số đều ra 0). Kèm nhớ cặp phép nối: <code>∀x</code> đi với <code>→</code> (<code>∀x (SV(x) → Giỏi(x))</code>), còn <code>∃x</code> đi với <code>∧</code> (<code>∃x (SV(x) ∧ Giỏi(x))</code>).</p>

<h4>Cặp 3: Đơn ánh (One-to-one / Injective) vs. Toàn ánh (Onto / Surjective) trên <code>ℤ</code> vs. <code>ℝ</code></h4>
<p>Trực giác như xếp sinh viên (miền xác định — domain) vào ghế phòng thi (đối miền — codomain): <strong>đơn ánh (one-to-one)</strong> là không hai sinh viên nào ngồi chung một ghế (<code>f(a) = f(b) ⇒ a = b</code>); <strong>toàn ánh (onto)</strong> là không ghế nào bị bỏ trống (mọi <code>y</code> ở đối miền đều có <code>x</code> chiếu tới). <strong>LUÔN nhìn miền và đối miền TRƯỚC KHI nhìn công thức!</strong> Xét <code>f(x) = 2x + 1</code>: trên <code>ℝ → ℝ</code> (số thực sang số thực), giải <code>2x + 1 = y</code> ra <code>x = (y − 1) / 2 ∈ ℝ</code> luôn tồn tại ⇒ <strong>song ánh (bijection — vừa đơn ánh vừa toàn ánh)</strong>. Cũng công thức đó trên <code>ℤ → ℤ</code> (số nguyên sang số nguyên): vẫn <strong>đơn ánh</strong>, nhưng <strong>KHÔNG toàn ánh</strong> vì mọi số chẵn như <code>y = 2</code> đòi <code>x = 0.5 ∉ ℤ</code>. Đổi sang <code>g(x) = x<sup>2</sup></code>: trên <code>ℤ → ℤ</code> thì không đơn ánh (<code>g(−2) = g(2) = 4</code>) và không toàn ánh (bỏ sót số âm và số 2); thu hẹp miền về <code>ℕ</code> thì thành đơn ánh (vẫn không toàn ánh).</p>

<h4>Cặp 4: Phép lấy dư <code>mod</code> với số âm (Rosen / Python vs. C / Java / JavaScript)</h4>
<p>Rosen mục 4.1 định nghĩa thuật toán chia: <code>a = d · q + r</code> với <strong><code>0 ≤ r &lt; d</code></strong> (số chia <code>d &gt; 0</code>). Kể cả khi số bị chia <code>a</code> âm, số dư <code>r = a mod d</code> vẫn phải <strong>KHÔNG ÂM</strong>! Ví dụ <code>−173 = 29 · (−6) + 1</code> nên <code>−173 div 29 = −6</code> và <code>−173 mod 29 = 1</code> (toán tử <code>%</code> của Python ra y hệt: <code>1</code>). Ngược lại, C, Java và JavaScript cắt thương về 0 (<code>−5</code>) nên ra số dư âm <code>−28</code>. Khi thi MAD101, <strong>tuyệt đối dùng quy ước Rosen</strong> (số dư nằm trong <code>[0, d − 1]</code>).</p>

<h4>Cặp 5: Đường đi / Chu trình Euler vs. Hamilton</h4>
<p>Mẹo nhớ bằng chữ cái đầu: <strong>E</strong>uler = <strong>E</strong>dges (đi qua mọi <em>CẠNH</em> đúng 1 lần, đỉnh được lặp); <strong>H</strong>amilton = đi qua mọi <em>ĐỈNH</em> đúng 1 lần (cạnh được bỏ qua). Mốc lịch sử: Leonhard Euler giải bài toán bảy cây cầu Königsberg năm 1736 (khai sinh lý thuyết đồ thị), còn William Rowan Hamilton nghĩ ra trò chơi Icosian năm 1857. Vì Euler chỉ phụ thuộc tính chẵn/lẻ của bậc đỉnh, ta có tiêu chuẩn cần-đủ cực nhanh (đồ thị vô hướng liên thông: <strong>chu trình Euler ⇔ 0 đỉnh bậc lẻ</strong>; <strong>đường đi Euler ⇔ 0 hoặc 2 đỉnh bậc lẻ</strong>; đồ thị có hướng liên thông yếu: chu trình Euler ⇔ mọi đỉnh có <code>deg<sup>+</sup>(v) = deg<sup>−</sup>(v)</code>). Ngược lại, Hamilton <strong>không có điều kiện cần-đủ theo bậc đơn giản</strong> — trên đề FE hãy săn ngay 3 dấu hiệu loại trừ tức thì: có đỉnh treo bậc 1, có đỉnh cắt (cut vertex), hoặc là đồ thị lưỡng phân có hai tập đỉnh <strong>lệch cỡ</strong> (như <code>K<sub>2,3</sub></code> hoặc lưới <code>3 × 3</code> tô bàn cờ 5 ô đen – 4 ô trắng!).</p>

<h4>Cặp 6: Thuật toán Prim vs. Kruskal (Cây khung nhỏ nhất — MST)</h4>
<p>Cả Prim (1957) lẫn Kruskal (1956) đều tìm cây khung nhỏ nhất (Minimum Spanning Tree — MST) gồm đúng <code>n − 1</code> cạnh và cho cùng tổng trọng số nhỏ nhất. Thứ mà đề FE cực hay hỏi là <strong>thứ tự cạnh được thêm vào</strong>: <strong>Prim</strong> xuất phát từ một đỉnh gốc và nuôi lớn dần <strong>MỘT cây liên thông duy nhất</strong>, mỗi bước chọn cạnh nhẹ nhất nối giữa tập đỉnh đã thăm với tập đỉnh chưa thăm. <strong>Kruskal</strong> không quan tâm liên thông giữa đường: nó sắp xếp <strong>TOÀN BỘ cạnh</strong> tăng dần theo trọng số và nhặt cạnh nhẹ nhất tiếp theo miễn không tạo chu trình (tạo nhiều cụm rời nhau rồi mới nối thành 1 cây). Đọc thật kỹ luật phá hoà (tie-breaking) trong đề — có câu FE quy định phá hoà theo <em>thứ tự ngược từ điển</em> (ví dụ chọn <code>de</code> trước <code>bc</code>)!</p>

<h4>Cặp 7: Duyệt tiền thứ tự (Preorder / Tiền tố) vs. Hậu thứ tự (Postorder / Hậu tố)</h4>
<p>Trên cây có gốc, <strong>Preorder</strong> duyệt <code>Gốc → Trái → Phải</code> (ra ký pháp Ba Lan — <strong>tiền tố / prefix</strong>), <strong>Inorder</strong> duyệt <code>Trái → Gốc → Phải</code> (trung tố — cần ngoặc), và <strong>Postorder</strong> duyệt <code>Trái → Phải → Gốc</code> (Ba Lan ngược — <strong>hậu tố / postfix</strong>). Bẫy chết người nhất trên đề FE là ngược thứ tự hai toán hạng ở các phép toán không giao hoán (<code>−</code>, <code>/</code>, <code>↑</code>) khi chạy ngăn xếp (stack):</p>
<ul>
  <li><strong>Tính tiền tố (Prefix):</strong> đọc từ <strong>PHẢI → TRÁI</strong>. Gặp số thì đẩy vào ngăn xếp. Gặp phép toán <code>op</code> thì lấy <code>a</code> RA TRƯỚC, lấy <code>b</code> RA SAU, tính <code>a op b</code> rồi đẩy lại.</li>
  <li><strong>Tính hậu tố (Postfix):</strong> đọc từ <strong>TRÁI → PHẢI</strong>. Gặp số thì đẩy vào ngăn xếp. Gặp phép toán <code>op</code> thì lấy <code>b</code> (toán hạng phải) RA TRƯỚC, lấy <code>a</code> (toán hạng trái) RA SAU, tính <code>a op b</code> rồi đẩy lại.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>STT</th>
      <th>Cặp hay nhầm</th>
      <th>Khái niệm A (đúng bản chất)</th>
      <th>Khái niệm B (khác ở đâu)</th>
      <th>Mẹo tự kiểm 3 giây</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>1</td>
      <td>Converse vs. Contrapositive</td>
      <td>Converse (đảo): <code>q → p</code> (KHÔNG tương đương <code>p → q</code>).</td>
      <td>Contrapositive (phản đảo): <code>¬q → ¬p</code> (TƯƠNG ĐƯƠNG <code>p → q</code>).</td>
      <td>Đổi chỗ VÀ phủ định cả hai = tương đương. Chỉ đổi chỗ = bẫy.</td>
    </tr>
    <tr>
      <td>2</td>
      <td><code>∀x ∃y</code> vs. <code>∃y ∀x</code></td>
      <td><code>∀x ∃y</code>: <code>y</code> được chọn tuỳ theo <code>x</code>.</td>
      <td><code>∃y ∀x</code>: đúng MỘT <code>y</code> dùng chung cho mọi <code>x</code>.</td>
      <td><code>∃∀ ⇒ ∀∃</code>, không bao giờ tự suy ngược lại.</td>
    </tr>
    <tr>
      <td>3</td>
      <td>Đơn/Toàn ánh trên <code>ℤ</code> vs. <code>ℝ</code></td>
      <td>Trên <code>ℝ</code>, hàm bậc nhất <code>2x + 1</code> phủ kín mọi số thực.</td>
      <td>Trên <code>ℤ</code>, <code>2x + 1</code> bỏ sót toàn bộ số chẵn.</td>
      <td>Khoanh tròn miền &amp; đối miền trước; thử <code>y = 0, 1, 2</code>.</td>
    </tr>
    <tr>
      <td>4</td>
      <td><code>mod</code> số âm (Rosen vs. C/Java)</td>
      <td>Rosen/Python: <code>0 ≤ r &lt; d</code> (luôn ≥ 0).</td>
      <td>C/Java/JS: giữ dấu số bị chia (ra số âm).</td>
      <td>Kiểm <code>(a mod d) + (−a mod d) = d</code> khi <code>d ∤ a</code>.</td>
    </tr>
    <tr>
      <td>5</td>
      <td>Euler vs. Hamilton</td>
      <td>Euler = mọi <strong>CẠNH</strong> 1 lần (đếm đỉnh bậc lẻ: 0 hoặc 2).</td>
      <td>Hamilton = mọi <strong>ĐỈNH</strong> 1 lần (săn đỉnh bậc 1, đỉnh cắt, lưỡng phân lệch).</td>
      <td><code>K<sub>2,4</sub></code>: Euler CÓ (mọi bậc chẵn), Hamilton KHÔNG (2 ≠ 4).</td>
    </tr>
    <tr>
      <td>6</td>
      <td>Prim vs. Kruskal</td>
      <td>Prim = lớn dần 1 cây từ đỉnh gốc (biên cục bộ).</td>
      <td>Kruskal = sắp toàn bộ cạnh, bỏ cạnh tạo chu trình (gộp nhiều mảnh).</td>
      <td>Cùng <code>n − 1</code> cạnh &amp; tổng trọng số; KHÁC cạnh thứ <code>k</code>!</td>
    </tr>
    <tr>
      <td>7</td>
      <td>Preorder vs. Postorder</td>
      <td>Preorder = <code>N-L-R</code>; tính tiền tố quét <strong>Phải → Trái</strong> (pop <code>a</code> rồi <code>b</code>).</td>
      <td>Postorder = <code>L-R-N</code>; tính hậu tố quét <strong>Trái → Phải</strong> (pop <code>b</code> rồi <code>a</code>).</td>
      <td>Thử nhanh <code>- 8 3</code> (tiền tố = <code>8 − 3 = 5</code>) vs <code>8 3 -</code> (hậu tố = <code>5</code>).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quen tay bấm <code>%</code> kiểu Java/Node.js và quên đọc miền <code>ℤ → ℕ</code>.</strong> Hai thói quen lập trình làm dân SE mất điểm oan nhiều nhất trên đề FE: (1) tính <code>−173 % 29 = −28</code> theo kiểu Java/JavaScript thay vì <code>1</code> theo Rosen, và (2) vội kết luận <code>f(x) = 2x + 1</code> là song ánh mà quên liếc dòng <code>f: ℤ → ℤ</code> ở đầu đề. Hãy khoanh tròn dấu trừ và tập miền/đối miền ngay giây đầu tiên.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Sáu ví dụ dưới đây tăng dần độ khó từ các phép kiểm cơ bản tới các bảng chạy tay ngang đề FE (gồm cả Dijkstra và Huffman), phủ đủ 7 cặp khái niệm hay nhầm và các nhóm bẫy hay ra nhất. Mỗi ví dụ đi đúng quy trình phòng thi: <em>nhận diện từ khoá → chọn công thức/quy tắc → tính tay từng bước → tự kiểm 10 giây → Python kiểm chứng</em>. Với các dạng cần luyện chứng minh/bảng riêng như cặp <code>(C, k)</code> của Big-O, quy nạp toán học (bước cơ sở + bước quy nạp) và Định lý thợ (Master Theorem), xem danh sách bài ôn chuyên sâu ngay sau Ví dụ 6.</p>

<h4>Ví dụ 1 (Ch1 &amp; Ch2): Converse vs. Contrapositive, Thứ tự lượng từ và Hàm trên <code>ℤ</code> vs. <code>ℝ</code></h4>
<p><strong>Đề bài:</strong> (a) Cho <code>p → q</code>, kiểm trong 3 biểu thức <code>q → p</code>, <code>¬q → ¬p</code>, và <code>p ∧ ¬q</code> cái nào tương đương logic với <code>p → q</code> và cái nào là phủ định của nó. (b) Trên miền số nguyên <code>ℤ</code>, xác định giá trị chân lý của <code>S<sub>1</sub>: ∀x ∃y (x + y = 0)</code> và <code>S<sub>2</sub>: ∃y ∀x (x + y = 0)</code>. (c) Phân loại hàm <code>f(x) = 2x + 1</code> khi xét trên <code>ℤ → ℤ</code> so với <code>ℝ → ℝ</code>, và phân loại <code>g(x) = x<sup>2</sup> − 1</code> trên <code>ℤ → ℤ</code>.</p>
<p><strong>Nhận diện dạng &amp; Chiến thuật:</strong> Từ khoá "equivalent" (tương đương), "negation" (phủ định), "domain of integers" (miền số nguyên), "one-to-one / onto" (đơn ánh / toàn ánh). Dùng bảng chân trị 4 dòng cho (a), đọc trái-sang-phải cho (b), và thử phản ví dụ nhỏ (<code>y = 2</code>, <code>x = ±2</code>) cho (c).</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>(a)</strong> So dòng <code>p = F, q = T</code>: <code>p → q</code> cho <code>T</code>, <code>¬q → ¬p</code> là <code>F → T = T</code> (khớp cả 4 dòng ⇒ <strong>phản đảo <code>¬q → ¬p</code> tương đương <code>p → q</code></strong>), còn <code>q → p</code> là <code>T → F = F</code> (nên đảo KHÔNG tương đương). Về phủ định: <code>p → q</code> chỉ Sai duy nhất khi <code>p = T, q = F</code>, khớp đúng dòng duy nhất làm <code>p ∧ ¬q</code> Đúng ⇒ <strong><code>¬(p → q) ≡ p ∧ ¬q</code></strong>.</li>
  <li><strong>(b)</strong> Với <code>S<sub>1</sub>: ∀x ∃y (x + y = 0)</code>: cho bất kỳ <code>x ∈ ℤ</code>, ta chọn <code>y = −x ∈ ℤ</code> thì <code>x + (−x) = 0</code> ⇒ <strong><code>S<sub>1</sub></code> Đúng (True)</strong>. Với <code>S<sub>2</sub>: ∃y ∀x (x + y = 0)</code>: giả sử có một số cố định <code>y<sub>0</sub></code> đúng cho mọi <code>x</code>; thay <code>x = 0</code> buộc <code>y<sub>0</sub> = 0</code>, nhưng thay <code>x = 1</code> lại ra <code>1 + 0 = 1 ≠ 0</code> ⇒ <strong><code>S<sub>2</sub></code> Sai (False)</strong>.</li>
  <li><strong>(c)</strong> Xét <code>f(x) = 2x + 1</code>: nếu <code>2a + 1 = 2b + 1</code> thì <code>a = b</code> ⇒ đơn ánh trên cả <code>ℤ</code> và <code>ℝ</code>. Trên <code>ℤ → ℤ</code>, thử <code>y = 2</code>: <code>2x + 1 = 2 ⇒ x = 0.5 ∉ ℤ</code>, nên <strong><code>f: ℤ → ℤ</code> đơn ánh nhưng KHÔNG toàn ánh</strong>. Trên <code>ℝ → ℝ</code>, <code>x = (y − 1) / 2 ∈ ℝ</code> luôn tồn tại, nên <strong><code>f: ℝ → ℝ</code> là song ánh</strong>. Với <code>g(x) = x<sup>2</sup> − 1</code> trên <code>ℤ → ℤ</code>: <code>g(−2) = g(2) = 3</code> (KHÔNG đơn ánh) và <code>x<sup>2</sup> − 1 = 1 ⇒ x<sup>2</sup> = 2</code> vô nghiệm nguyên (KHÔNG toàn ánh) ⇒ <strong><code>g: ℤ → ℤ</code> không đơn ánh cũng không toàn ánh</strong>.</li>
</ul>
<p><strong>Tự kiểm 10 giây:</strong> Đã đọc kỹ miền/đối miền ở từng ý chưa? Rồi — đổi <code>ℤ</code> thành <code>ℝ</code> làm <code>f</code> nhảy từ không toàn ánh sang song ánh ngay.</p>
<pre><code class="language-python">import itertools


def implies(p, q):
    return (not p) or q


print("=== 1. Converse vs Contrapositive vs Inverse vs Negation ===")
print("p     q     | p-&gt;q  q-&gt;p  ~q-&gt;~p ~p-&gt;~q ~(p-&gt;q) p&amp;~q")
equiv_contra = True
equiv_conv = True
equiv_neg = True
for p, q in itertools.product([True, False], repeat=2):
    imp = implies(p, q)
    conv = implies(q, p)
    contra = implies(not q, not p)
    inv = implies(not p, not q)
    neg_imp = not imp
    p_and_nq = p and (not q)
    if imp != contra:
        equiv_contra = False
    if imp != conv:
        equiv_conv = False
    if neg_imp != p_and_nq:
        equiv_neg = False
    print(
        f"{str(p):5} {str(q):5} | {str(imp):5} {str(conv):5} "
        f"{str(contra):6} {str(inv):6} {str(neg_imp):7} {str(p_and_nq):5}"
    )

print(f"(p -&gt; q) == (~q -&gt; ~p): {equiv_contra}")
print(f"(p -&gt; q) == (q -&gt; p):   {equiv_conv} (counterexample: p=False, q=True)")
print(f"~(p -&gt; q) == (p &amp; ~q):  {equiv_neg}")

print()
print("=== 2. Quantifier order on D = {-3, -2, -1, 0, 1, 2, 3} ===")
D = list(range(-3, 4))
# P(x, y): x + y = 0
for_all_x_exists_y = all(any(x + y == 0 for y in D) for x in D)
exists_y_for_all_x = any(all(x + y == 0 for x in D) for y in D)
print(f"For all x, exists y (x + y = 0): {for_all_x_exists_y}")
print(f"Exists y, for all x (x + y = 0): {exists_y_for_all_x}")

# Kiểm trên số nguyên: với mọi x, tồn tại y để x = 2y (Sai với x lẻ)
D_pos = [1, 2, 3, 4]
p_even = all(any(x == 2 * y for y in D) for x in D_pos)
print(f"On Z, for all x in {D_pos}, exists y (x = 2y): {p_even} (fails at x=1)")

print()
print("=== 3. One-to-one and Onto: Z vs R for f(x) = 2x + 1, g(x) = x^2 - 1 ===")
# Thử f(x) = 2x + 1 trên Z -&gt; Z
sample_Z = list(range(-5, 6))
f_imgs = [2 * x + 1 for x in sample_Z]
print(f"f(x) = 2x + 1 on sample Z: images = {f_imgs}")
print(f"f distinct images count = {len(set(f_imgs))} / {len(sample_Z)} -&gt; one-to-one on Z")
print(f"Is y = 2 in image of f: Z -&gt; Z? {any(2 * x + 1 == 2 for x in range(-100, 101))} (x = 0.5 not in Z)")
print(f"On R -&gt; R, y = 2 gives x = {(2 - 1) / 2:.1f} -&gt; f is bijective on R -&gt; R")

# Thử g(x) = x^2 - 1 trên Z -&gt; Z và N -&gt; Z
print(f"g(-2) = {(-2) ** 2 - 1}, g(2) = {2 ** 2 - 1} -&gt; NOT one-to-one on Z")
print(f"g(x) = x^2 - 1 on Z &gt;= 0: images for 0..5 = {[x ** 2 - 1 for x in range(6)]} -&gt; one-to-one, NOT onto Z (misses y = 1)")</code></pre>
<div class="out">=== 1. Converse vs Contrapositive vs Inverse vs Negation ===
p     q     | p-&gt;q  q-&gt;p  ~q-&gt;~p ~p-&gt;~q ~(p-&gt;q) p&amp;~q
True  True  | True  True  True   True   False   False
True  False | False True  False  True   True    True
False True  | True  False True   False  False   False
False False | True  True  True   True   False   False
(p -&gt; q) == (~q -&gt; ~p): True
(p -&gt; q) == (q -&gt; p):   False (counterexample: p=False, q=True)
~(p -&gt; q) == (p &amp; ~q):  True

=== 2. Quantifier order on D = {-3, -2, -1, 0, 1, 2, 3} ===
For all x, exists y (x + y = 0): True
Exists y, for all x (x + y = 0): False
On Z, for all x in [1, 2, 3, 4], exists y (x = 2y): False (fails at x=1)

=== 3. One-to-one and Onto: Z vs R for f(x) = 2x + 1, g(x) = x^2 - 1 ===
f(x) = 2x + 1 on sample Z: images = [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9, 11]
f distinct images count = 11 / 11 -&gt; one-to-one on Z
Is y = 2 in image of f: Z -&gt; Z? False (x = 0.5 not in Z)
On R -&gt; R, y = 2 gives x = 0.5 -&gt; f is bijective on R -&gt; R
g(-2) = 3, g(2) = 3 -&gt; NOT one-to-one on Z
g(x) = x^2 - 1 on Z &gt;= 0: images for 0..5 = [-1, 0, 3, 8, 15, 24] -&gt; one-to-one, NOT onto Z (misses y = 1)</div>

<h4>Ví dụ 2 (Ch4): <code>mod</code> số âm, Đếm phép chia Euclid và Số mũ của số nguyên tố trong <code>n!</code></h4>
<p><strong>Đề bài:</strong> Ba dạng số học kinh điển xuất hiện dày trên FE: (a) Cho <code>a = 173 mod 29</code> và <code>b = −173 mod 29</code>. Tính <code>a − b</code>. (b) Cần bao nhiêu phép chia khi dùng thuật toán Euclid tìm <code>gcd(1386, 525)</code>? (c) Tìm số mũ của thừa số nguyên tố <code>3</code> trong phân tích thừa số nguyên tố của <code>25!</code>.</p>
<p><strong>Nhận diện dạng &amp; Chiến thuật:</strong> "<code>mod</code>" kèm số bị chia âm → thuật toán chia Rosen <code>0 ≤ r &lt; d</code>; "how many divisions" (bao nhiêu phép chia) → viết từng phép chia tới khi dư <code>0</code> (ĐẾM CẢ phép chia cuối ra dư <code>0</code>!); "exponent of <code>p</code> in <code>n!</code>" → công thức Legendre <code>Σ ⌊n / p<sup>k</sup>⌋</code> (ký hiệu <code>⌊x⌋</code> đọc là hàm sàn — lấy phần nguyên nhỏ hơn hoặc bằng <code>x</code>).</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>(a)</strong> Chia <code>173</code> cho <code>29</code>: <code>29 × 5 = 145</code> ⇒ <code>173 = 29 · 5 + 28</code> ⇒ <code>a = 28</code>. Với <code>−173</code>, cần số dư <code>0 ≤ b &lt; 29</code>: hạ thương xuống <code>−6</code> vì <code>29 · (−6) = −174</code>, ta được <code>−173 = 29 · (−6) + 1</code> ⇒ <code>b = 1</code>. Tự kiểm 2 giây: <code>a + b = 28 + 1 = 29 = d</code> (khớp tuyệt đối!). Vậy <code>a − b = 28 − 1 =</code> <strong><code>27</code></strong>. (Bẫy C/Java: lấy <code>b = −28</code> sẽ ra <code>28 − (−28) = 56</code> — sai hoàn toàn!)</li>
  <li><strong>(b)</strong> Viết đủ từng phép chia Euclid cho tới khi dư <code>0</code>:
    <br>Phép chia 1: <code>1386 = 525 · 2 + 336</code>
    <br>Phép chia 2: <code>525 = 336 · 1 + 189</code>
    <br>Phép chia 3: <code>336 = 189 · 1 + 147</code>
    <br>Phép chia 4: <code>189 = 147 · 1 + 42</code>
    <br>Phép chia 5: <code>147 = 42 · 3 + 21</code>
    <br>Phép chia 6: <code>42 = 21 · 2 + 0</code>
    <br>Kết luận: <code>gcd(1386, 525) = 21</code> và tổng số phép chia là <strong><code>6</code></strong>. (Tự kiểm: <code>21 × 66 = 1386</code>, <code>21 × 25 = 525</code> và <code>gcd(66, 25) = 1</code>.)</li>
  <li><strong>(c)</strong> Cộng số bội của các luỹ thừa của <code>3</code> không vượt quá <code>25</code>: <code>⌊25 / 3⌋ + ⌊25 / 9⌋ + ⌊25 / 27⌋ = 8 + 2 + 0 =</code> <strong><code>10</code></strong>. (Trực giác: có 8 số đóng góp ít nhất một thừa số 3, và 2 số trong đó — là 9 và 18 — đóng góp thêm thừa số 3 thứ hai.)</li>
</ul>
<pre><code class="language-python">import math


def div_mod_rosen(a, d):
    q, r = divmod(a, d)
    return q, r


def mod_c_java(a, d):
    q = int(a / d)  # cắt thương về 0 như C/Java
    r = a - d * q
    return q, r


print("=== 1. Negative mod: Rosen/Python vs C/Java ===")
a_val = 173
d_val = 29
q1, a_mod = div_mod_rosen(a_val, d_val)
q2, b_mod = div_mod_rosen(-a_val, d_val)
print(f"Rosen: {a_val} = {d_val}*({q1}) + {a_mod}  =&gt; a = {a_val} mod {d_val} = {a_mod}")
print(f"Rosen: {-a_val} = {d_val}*({q2}) + {b_mod} =&gt; b = {-a_val} mod {d_val} = {b_mod}")
print(f"Sanity check (a + b == d when d does not divide a): {a_mod} + {b_mod} = {a_mod + b_mod}")
print(f"Result a - b = {a_mod} - {b_mod} = {a_mod - b_mod}")

qc, rc = mod_c_java(-a_val, d_val)
print(f"C/Java trap: {-a_val} = {d_val}*({qc}) + ({rc}) =&gt; b_C = {rc}, trap a - b_C = {a_mod - rc}")

print()
print("=== 2. Euclidean algorithm division count for gcd(1386, 525) ===")
x, y = 1386, 525
steps = 0
while y != 0:
    q, r = divmod(x, y)
    steps += 1
    print(f"Division {steps}: {x} = {y} * {q} + {r}")
    x, y = y, r
print(f"gcd(1386, 525) = {x}, total divisions = {steps}")
print(f"Check math.gcd: {math.gcd(1386, 525)}")

print()
print("=== 3. Exponent of prime p = 3 in 25! (Legendre formula) ===")
n = 25
p = 3
exp_legendre = 0
power = p
while power &lt;= n:
    term = n // power
    print(f"floor({n} / {power}) = {term}")
    exp_legendre += term
    power *= p

fact = math.factorial(n)
exp_direct = 0
temp = fact
while temp % p == 0:
    temp //= p
    exp_direct += 1

print(f"Legendre sum = {exp_legendre}")
print(f"Direct count in 25! = {exp_direct}")
print(f"Match: {exp_legendre == exp_direct}")</code></pre>
<div class="out">=== 1. Negative mod: Rosen/Python vs C/Java ===
Rosen: 173 = 29*(5) + 28  =&gt; a = 173 mod 29 = 28
Rosen: -173 = 29*(-6) + 1 =&gt; b = -173 mod 29 = 1
Sanity check (a + b == d when d does not divide a): 28 + 1 = 29
Result a - b = 28 - 1 = 27
C/Java trap: -173 = 29*(-5) + (-28) =&gt; b_C = -28, trap a - b_C = 56

=== 2. Euclidean algorithm division count for gcd(1386, 525) ===
Division 1: 1386 = 525 * 2 + 336
Division 2: 525 = 336 * 1 + 189
Division 3: 336 = 189 * 1 + 147
Division 4: 189 = 147 * 1 + 42
Division 5: 147 = 42 * 3 + 21
Division 6: 42 = 21 * 2 + 0
gcd(1386, 525) = 21, total divisions = 6
Check math.gcd: 21

=== 3. Exponent of prime p = 3 in 25! (Legendre formula) ===
floor(25 / 3) = 8
floor(25 / 9) = 2
Legendre sum = 10
Direct count in 25! = 10
Match: True</div>

<h4>Ví dụ 3 (Ch5 &amp; Ch6): Giải ngược Chia để trị &amp; Bẫy tiếng Anh "NOT both" vs. "Neither"</h4>
<p><strong>Đề bài:</strong> (a) Giả sử <code>f(n) = 2 · f(n / 2) − n</code> với <code>n</code> là luỹ thừa của 2, và biết <code>f(32) = −32</code>. Tìm <code>f(1)</code>. (b) Xét các số nguyên từ <code>100</code> đến <code>500</code>, inclusive (tính cả 100 và 500). Đếm xem có bao nhiêu số: (i) <em>NOT divisible by both 4 and 6</em> (KHÔNG chia hết cho đồng thời cả 4 và 6), và (ii) <em>neither divisible by 4 nor by 6</em> (không chia hết cho 4 cũng không chia hết cho 6).</p>
<p><strong>Nhận diện dạng &amp; Chiến thuật:</strong> Ở (a), đảo công thức về <code>f(n / 2) = (f(n) + n) / 2</code> rồi lùi từ <code>32</code> về <code>1</code>, sau đó tự kiểm bằng cách tính xuôi lên. Ở (b), luật De Morgan áp thẳng vào câu tiếng Anh! "NOT (chia hết cho 4 VÀ chia hết cho 6)" chỉ loại phần giao (các bội của <code>lcm(4, 6) = 12</code> — cẩn thận bẫy lấy <code>4 × 6 = 24</code>!). Còn "neither 4 nor 6" loại cả phần hợp <code>|A<sub>4</sub> ∪ A<sub>6</sub>|</code>.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>(a)</strong> Lùi từng bậc bằng <code>f(n / 2) = (f(n) + n) / 2</code>:
    <br><code>f(16) = (f(32) + 32) / 2 = (−32 + 32) / 2 = 0</code>
    <br><code>f(8) = (0 + 16) / 2 = 8</code>
    <br><code>f(4) = (8 + 8) / 2 = 8</code>
    <br><code>f(2) = (8 + 4) / 2 = 6</code>
    <br><code>f(1) = (6 + 2) / 2 =</code> <strong><code>4</code></strong>.
    <br><em>Tự kiểm bằng cách tính xuôi:</em> <code>f(2) = 2(4) − 2 = 6</code> → <code>f(4) = 12 − 4 = 8</code> → <code>f(8) = 16 − 8 = 8</code> → <code>f(16) = 16 − 16 = 0</code> → <code>f(32) = 0 − 32 = −32</code> (khớp 100%!).</li>
  <li><strong>(b)</strong> Tổng số nguyên trong đoạn <code>[100, 500]</code> (gồm hai đầu mút): <code>500 − 100 + 1 = 401</code>.
    <br>Số bội của <code>k</code> trong <code>[a, b]</code> bằng <code>⌊b / k⌋ − ⌊(a − 1) / k⌋</code>:
    <br>Bội của 4: <code>⌊500 / 4⌋ − ⌊99 / 4⌋ = 125 − 24 = 101</code>.
    <br>Bội của 6: <code>⌊500 / 6⌋ − ⌊99 / 6⌋ = 83 − 16 = 67</code>.
    <br>Bội của đồng thời 4 và 6 = bội của <code>lcm(4, 6) = 12</code>: <code>⌊500 / 12⌋ − ⌊99 / 12⌋ = 41 − 8 = 33</code>.
    <br>(i) KHÔNG chia hết cho cả 4 và 6: <code>401 − 33 =</code> <strong><code>368</code></strong>.
    <br>(ii) Không chia hết cho 4 cũng không chia hết cho 6: <code>401 − (101 + 67 − 33) = 401 − 135 =</code> <strong><code>266</code></strong>.</li>
</ul>
<pre><code class="language-python">import math


print("=== 1. Backward solve divide-and-conquer: f(n) = 2*f(n/2) - n, f(32) = -32 ===")
# Lùi từ n = 32 về 1: f(n/2) = (f(n) + n) / 2
val = -32
n = 32
while n &gt; 1:
    prev_val = (val + n) // 2
    print(f"n = {n:2d}: {val:4d} = 2*f({n // 2:2d}) - {n:2d}  =&gt;  f({n // 2:2d}) = ({val} + {n}) / 2 = {prev_val}")
    val = prev_val
    n //= 2
f1 = val
print(f"Solved f(1) = {f1}")

# Tự kiểm xuôi từ f(1) lên f(32)
check = f1
n_fwd = 1
while n_fwd &lt; 32:
    n_fwd *= 2
    check = 2 * check - n_fwd
    print(f"Forward check: f({n_fwd:2d}) = {check}")
print(f"Forward check matches f(32) = -32: {check == -32}")

print()
print("=== 2. Counting on [100, 500]: 'NOT both 4 and 6' vs 'neither 4 nor 6' ===")
lo, hi = 100, 500
total = hi - lo + 1


def count_mult(k, a, b):
    return (b // k) - ((a - 1) // k)


c4 = count_mult(4, lo, hi)
c6 = count_mult(6, lo, hi)
lcm46 = math.lcm(4, 6)
c12 = count_mult(lcm46, lo, hi)
c24 = count_mult(24, lo, hi)

not_both_formula = total - c12
neither_formula = total - (c4 + c6 - c12)

# Kiểm bằng liệt kê vét cạn
nums = range(lo, hi + 1)
not_both_bf = sum(1 for x in nums if not (x % 4 == 0 and x % 6 == 0))
neither_bf = sum(1 for x in nums if not (x % 4 == 0 or x % 6 == 0))

print(f"Total integers in [{lo}, {hi}] = {hi} - {lo} + 1 = {total}")
print(f"Multiples of 4:  {c4}")
print(f"Multiples of 6:  {c6}")
print(f"Multiples of lcm(4, 6) = {lcm46}: {c12}  (trap 4*6=24 gives {c24})")
print(f"NOT divisible by BOTH 4 and 6:    formula = {not_both_formula}, brute-force = {not_both_bf}")
print(f"NOT divisible by 4 OR 6 (neither): formula = {neither_formula}, brute-force = {neither_bf}")
print(f"Trap (forgetting +1 in total): {hi - lo - c12}")</code></pre>
<div class="out">=== 1. Backward solve divide-and-conquer: f(n) = 2*f(n/2) - n, f(32) = -32 ===
n = 32:  -32 = 2*f(16) - 32  =&gt;  f(16) = (-32 + 32) / 2 = 0
n = 16:    0 = 2*f( 8) - 16  =&gt;  f( 8) = (0 + 16) / 2 = 8
n =  8:    8 = 2*f( 4) -  8  =&gt;  f( 4) = (8 + 8) / 2 = 8
n =  4:    8 = 2*f( 2) -  4  =&gt;  f( 2) = (8 + 4) / 2 = 6
n =  2:    6 = 2*f( 1) -  2  =&gt;  f( 1) = (6 + 2) / 2 = 4
Solved f(1) = 4
Forward check: f( 2) = 6
Forward check: f( 4) = 8
Forward check: f( 8) = 8
Forward check: f(16) = 0
Forward check: f(32) = -32
Forward check matches f(32) = -32: True

=== 2. Counting on [100, 500]: 'NOT both 4 and 6' vs 'neither 4 nor 6' ===
Total integers in [100, 500] = 500 - 100 + 1 = 401
Multiples of 4:  101
Multiples of 6:  67
Multiples of lcm(4, 6) = 12: 33  (trap 4*6=24 gives 16)
NOT divisible by BOTH 4 and 6:    formula = 368, brute-force = 368
NOT divisible by 4 OR 6 (neither): formula = 266, brute-force = 266
Trap (forgetting +1 in total): 367</div>

<h4>Ví dụ 4 (Ch7): Dãy bậc, Đồ thị đặc biệt (Euler vs. Hamilton) và Đường đi độ dài 3 trong <code>K<sub>5</sub></code></h4>
<p><strong>Đề bài:</strong> (a) Trong 4 dãy sau, dãy nào là dãy bậc của một đơn đồ thị vô hướng? A: <code>4, 3, 3, 2, 1</code> · B: <code>5, 3, 2, 2, 2</code> · C: <code>4, 3, 2, 2, 1</code> · D: <code>4, 4, 2, 2, 0</code>. (b) Với 4 đồ thị <code>K<sub>6</sub></code>, <code>C<sub>9</sub></code>, <code>W<sub>8</sub></code> và <code>K<sub>2,4</sub></code>, xác định: số chữ số <code>1</code> trong ma trận kề, có chu trình Euler không, và có chu trình Hamilton không. (c) Có bao nhiêu đường đi độ dài 3 giữa hai đỉnh phân biệt <code>u, v</code> trong <code>K<sub>5</sub></code>?</p>
<p><strong>Nhận diện dạng &amp; Chiến thuật:</strong> "degree sequence of a simple graph" → lọc 3 giây bằng Định lý bắt tay &amp; chặn trên bậc trước khi chạy Havel–Hakimi; "Euler vs. Hamilton" → kiểm mọi bậc chẵn vs. cân bằng lưỡng phân; "paths of length 3" → Định lý 2 Rosen mục 10.4: phần tử <code>(i, j)</code> của <code>A<sup>r</sup></code> đếm số đường đi độ dài <code>r</code> (lưu ý: theo Rosen, "path of length <code>r</code>" được phép lặp đỉnh trừ khi ghi rõ "simple path").</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>(a)</strong> Loại trừ trong 5 giây:
    <br>• A: tổng bậc = 13 (lẻ, có 3 đỉnh bậc lẻ) → LOẠI ngay theo Định lý bắt tay.
    <br>• B: có <code>n = 5</code> đỉnh mà bậc lớn nhất là 5 ≥ 5 → LOẠI ngay (đơn đồ thị tối đa bậc <code>n − 1 = 4</code>).
    <br>• D: vừa có đỉnh bậc <code>n − 1 = 4</code> (nối hết mọi đỉnh còn lại) vừa có đỉnh cô lập bậc <code>0</code> (không nối ai) → MÂU THUẪN, LOẠI ngay!
    <br>• C: <code>4, 3, 2, 2, 1</code> — tổng = 12 (chẵn). Kiểm Havel–Hakimi: xoá 4 và trừ 1 vào 4 số sau → <code>2, 1, 1, 0</code>; xoá 2 → <code>0, 0, 0</code> ⇒ <strong>Chỉ có dãy C là dãy bậc hợp lệ</strong>.</li>
  <li><strong>(b)</strong> Nhớ bánh xe <code>W<sub>8</sub></code> có <code>8 + 1 = 9</code> đỉnh (1 tâm bậc 8 + 8 đỉnh vành bậc 3) và <code>2 × 8 = 16</code> cạnh:
    <br>• <code>K<sub>6</sub></code>: <code>|E| = 6·5 / 2 = 15</code> ⇒ <code>30</code> số 1; mọi bậc = 5 (lẻ) ⇒ <strong>Chu trình Euler: KHÔNG</strong>; <code>n ≥ 3</code> ⇒ <strong>Chu trình Hamilton: CÓ</strong>.
    <br>• <code>C<sub>9</sub></code>: <code>|E| = 9</code> ⇒ <code>18</code> số 1; mọi bậc = 2 (chẵn) ⇒ <strong>Chu trình Euler: CÓ</strong>; chính nó là chu trình ⇒ <strong>Chu trình Hamilton: CÓ</strong> (KHÔNG lưỡng phân vì 9 lẻ).
    <br>• <code>W<sub>8</sub></code>: <code>|E| = 16</code> ⇒ <code>32</code> số 1; 8 đỉnh vành bậc 3 (lẻ) ⇒ <strong>Chu trình Euler: KHÔNG</strong>; đi tâm → vòng vành → về tâm ⇒ <strong>Chu trình Hamilton: CÓ</strong>.
    <br>• <code>K<sub>2,4</sub></code>: <code>|E| = 2·4 = 8</code> ⇒ <code>16</code> số 1; các bậc là 4, 4, 2, 2, 2, 2 (toàn chẵn!) ⇒ <strong>Chu trình Euler: CÓ</strong>; lưỡng phân lệch cỡ <code>2 ≠ 4</code> ⇒ <strong>Chu trình Hamilton: KHÔNG</strong>!</li>
  <li><strong>(c)</strong> Trong <code>K<sub>5</sub></code>, ma trận kề <code>A</code> có <code>0</code> trên đường chéo và <code>1</code> ngoài đường chéo. Hàng 0 của <code>A<sup>2</sup></code>: phần tử chéo <code>A<sup>2</sup>[0][0] = 4</code> (đi ra 4 hàng xóm rồi quay lại), ngoài chéo <code>A<sup>2</sup>[0][j] = 3</code> (3 hàng xóm chung). Tính <code>A<sup>3</sup>[0][1] = Σ<sub>k</sub> A<sup>2</sup>[0][k] · A[k][1]</code>: với <code>k = 0</code> được <code>4 · 1 = 4</code>; với <code>k = 1</code> được <code>3 · 0 = 0</code>; với 3 đỉnh còn lại <code>k ∈ {2, 3, 4}</code> mỗi đỉnh góp <code>3 · 1 = 3</code>. Tổng = <code>4 + 0 + 3 + 3 + 3 =</code> <strong><code>13</code></strong> đường đi độ dài 3.</li>
</ul>
<pre><code class="language-python">import itertools


def is_graphic_havel_hakimi(seq):
    s = sorted(seq, reverse=True)
    while s:
        d = s.pop(0)
        if d == 0:
            return True
        if d &lt; 0 or d &gt; len(s):
            return False
        for i in range(d):
            s[i] -= 1
            if s[i] &lt; 0:
                return False
        s.sort(reverse=True)
    return True


print("=== 1. Degree sequence sanity checks ===")
seqs = {
    "A": [4, 3, 3, 2, 1],
    "B": [5, 3, 2, 2, 2],
    "C": [4, 3, 2, 2, 1],
    "D": [4, 4, 2, 2, 0],
}
for label, seq in seqs.items():
    odd_cnt = sum(1 for d in seq if d % 2 == 1)
    max_d = max(seq)
    ok = is_graphic_havel_hakimi(seq)
    print(f"Seq {label} {seq}: sum={sum(seq)}, odd_count={odd_cnt}, max={max_d} (n={len(seq)}) -&gt; graphic={ok}")

print()
print("=== 2. Special graphs: K_6, C_9, W_8, K_{2,4} ===")
specs = [
    ("K_6", 6, 6 * 5 // 2, [5] * 6, False, False, True),
    ("C_9", 9, 9, [2] * 9, False, True, True),
    ("W_8", 9, 16, [8] + [3] * 8, False, False, True),
    ("K_{2,4}", 6, 8, [4, 4, 2, 2, 2, 2], True, True, False),
]
for name, v, e, degs, bip, euler_c, ham_c in specs:
    odd_v = sum(1 for d in degs if d % 2 == 1)
    ones = 2 * e
    print(
        f"{name:7}: |V|={v}, |E|={e:2d}, adj_1s={ones:2d}, odd_deg_verts={odd_v}, "
        f"bipartite={bip}, Euler_circuit={euler_c}, Hamilton_circuit={ham_c}"
    )

print()
print("=== 3. Paths of length 3 between two distinct vertices in K_5 ===")
n = 5
A = [[0 if i == j else 1 for j in range(n)] for i in range(n)]


def mat_mul(X, Y):
    sz = len(X)
    return [[sum(X[i][k] * Y[k][j] for k in range(sz)) for j in range(sz)] for i in range(sz)]


A2 = mat_mul(A, A)
A3 = mat_mul(A2, A)
print(f"A^2[0][0] = {A2[0][0]}, A^2[0][1] = {A2[0][1]}")
print(f"A^3[0][0] = {A3[0][0]}, A^3[0][1] = {A3[0][1]} (paths of length 3 from v0 to v1)")

# Đếm vét cạn toàn bộ đường đi độ dài 3 từ 0 tới 1 trong K_5
walks = 0
for v1, v2 in itertools.product(range(n), repeat=2):
    if A[0][v1] and A[v1][v2] and A[v2][1]:
        walks += 1
print(f"Brute-force walks of length 3 (v0 -&gt; v1): {walks}")
print(f"Match: {A3[0][1] == walks}")</code></pre>
<div class="out">=== 1. Degree sequence sanity checks ===
Seq A [4, 3, 3, 2, 1]: sum=13, odd_count=3, max=4 (n=5) -&gt; graphic=False
Seq B [5, 3, 2, 2, 2]: sum=14, odd_count=2, max=5 (n=5) -&gt; graphic=False
Seq C [4, 3, 2, 2, 1]: sum=12, odd_count=2, max=4 (n=5) -&gt; graphic=True
Seq D [4, 4, 2, 2, 0]: sum=12, odd_count=0, max=4 (n=5) -&gt; graphic=False

=== 2. Special graphs: K_6, C_9, W_8, K_{2,4} ===
K_6    : |V|=6, |E|=15, adj_1s=30, odd_deg_verts=6, bipartite=False, Euler_circuit=False, Hamilton_circuit=True
C_9    : |V|=9, |E|= 9, adj_1s=18, odd_deg_verts=0, bipartite=False, Euler_circuit=True, Hamilton_circuit=True
W_8    : |V|=9, |E|=16, adj_1s=32, odd_deg_verts=8, bipartite=False, Euler_circuit=False, Hamilton_circuit=True
K_{2,4}: |V|=6, |E|= 8, adj_1s=16, odd_deg_verts=0, bipartite=True, Euler_circuit=True, Hamilton_circuit=False

=== 3. Paths of length 3 between two distinct vertices in K_5 ===
A^2[0][0] = 4, A^2[0][1] = 3
A^3[0][0] = 12, A^3[0][1] = 13 (paths of length 3 from v0 to v1)
Brute-force walks of length 3 (v0 -&gt; v1): 13
Match: True</div>

<h4>Ví dụ 5 (Ch8): Cây <code>m</code>-phân đầy đủ, Prim vs. Kruskal khác thứ tự cạnh &amp; Ngăn xếp Tiền/Hậu tố</h4>
<p><strong>Đề bài:</strong> (a) Một cây 4-phân đầy đủ (full 4-ary tree) có <code>48</code> cạnh thì có bao nhiêu lá? (b) Trên đồ thị có trọng số 7 đỉnh với các cạnh <code>AB=4, AC=2, BC=3, BD=5, CD=6, CE=4, DE=2, DF=3, EF=5, EG=6, FG=1</code>, tìm <strong>cạnh thứ 3 được thêm vào</strong> và tổng trọng số MST khi chạy (i) Prim xuất phát từ <code>A</code>, và (ii) Kruskal (phá hoà theo thứ tự chữ cái). (c) Tính giá trị biểu thức tiền tố <code>- * / 18 - 9 + 2 1 4 + 3 2</code> và hậu tố <code>3 2 ↑ 5 + 8 2 - - 4 1 + -</code>.</p>
<p><strong>Nhận diện dạng &amp; Chiến thuật:</strong> "full 4-ary tree with 48 edges" → đổi cạnh sang đỉnh <code>n = |E| + 1</code> trước rồi mới thay vào <code>n = m·i + 1</code>; "Prim vs. Kruskal cạnh thứ 3" → chạy hai bảng song song và tự kiểm <code>n − 1 = 6</code> cạnh; "prefix/postfix" → quét phải→trái cho tiền tố, trái→phải cho hậu tố.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>(a)</strong> Mọi cây có <code>n = |E| + 1</code> ⇒ <code>n = 48 + 1 = 49</code> đỉnh. Trong cây 4-phân đầy đủ: <code>49 = 4i + 1 ⇒ i = 48 / 4 = 12</code> đỉnh trong (tự kiểm: <code>48</code> chia hết cho <code>4</code>!). Số lá: <code>l = (4 − 1) · 12 + 1 =</code> <strong><code>37</code></strong>. Tự kiểm: <code>i + l = 12 + 37 = 49 = n</code> (khớp!).</li>
  <li><strong>(b)</strong> Cả hai MST đều phải chọn đúng <code>n − 1 = 7 − 1 = 6</code> cạnh:
    <br>• <strong>Prim (bắt đầu từ <code>A</code>):</strong> Bước 1 từ <code>{A}</code>: chọn <code>AC(2)</code> · Bước 2 từ <code>{A, C}</code>: chọn <code>BC(3)</code> · Bước 3 từ <code>{A, B, C}</code>: chọn <code>CE(4)</code> (bỏ <code>AB</code> vì đã nằm trong cây) · Bước 4 từ <code>{A, B, C, E}</code>: chọn <code>DE(2)</code> · Bước 5: chọn <code>DF(3)</code> · Bước 6: chọn <code>FG(1)</code>. Cạnh thứ 3 của Prim là <strong><code>CE</code> (trọng số 4)</strong>; tổng trọng số = <code>2 + 3 + 4 + 2 + 3 + 1 =</code> <strong><code>15</code></strong>.
    <br>• <strong>Kruskal (sắp toàn bộ cạnh tăng dần):</strong> <code>FG(1)</code> → <code>AC(2)</code> → <code>DE(2)</code> → <code>BC(3)</code> → <code>DF(3)</code> → bỏ <code>AB(4)</code> (tạo chu trình <code>A–B–C–A</code>!) → <code>CE(4)</code>. Cạnh thứ 3 của Kruskal là <strong><code>DE</code> (trọng số 2)</strong>; tổng trọng số = <code>1 + 2 + 2 + 3 + 3 + 4 =</code> <strong><code>15</code></strong>. Thấy rõ: cùng 6 cạnh và cùng tổng <code>15</code>, nhưng cạnh thứ 3 khác hẳn nhau!</li>
  <li><strong>(c)</strong>
    <br>• <strong>Tiền tố</strong> <code>- * / 18 - 9 + 2 1 4 + 3 2</code> (đọc phải→trái, lấy <code>a</code> trước rồi <code>b</code>):
    đẩy <code>2, 3</code> → <code>+</code> ra <code>3 + 2 = 5</code> → đẩy <code>4, 1, 2</code> → <code>+</code> ra <code>2 + 1 = 3</code> → đẩy <code>9</code> → <code>-</code> ra <code>9 − 3 = 6</code> → đẩy <code>18</code> → <code>/</code> ra <code>18 / 6 = 3</code> → <code>*</code> lấy <code>a = 3, b = 4</code> ra <code>3 · 4 = 12</code> → <code>-</code> lấy <code>a = 12, b = 5</code> ra <code>12 − 5 =</code> <strong><code>7</code></strong>.
    <br>• <strong>Hậu tố</strong> <code>3 2 ↑ 5 + 8 2 - - 4 1 + -</code> (đọc trái→phải, lấy <code>b</code> trước rồi <code>a</code>):
    <code>3<sup>2</sup> = 9</code> → <code>9 + 5 = 14</code> → <code>8 − 2 = 6</code> → <code>14 − 6 = 8</code> → <code>4 + 1 = 5</code> → <code>8 − 5 =</code> <strong><code>3</code></strong>.</li>
</ul>
<pre><code class="language-python">print("=== 1. Full 4-ary tree with 48 edges ===")
m = 4
edges = 48
assert edges % m == 0
v = edges + 1
internal = (v - 1) // m
leaves = (m - 1) * internal + 1
assert internal + leaves == v
print(f"Edges |E| = {edges} =&gt; vertices n = |E| + 1 = {v}")
print(f"n = m*i + 1 =&gt; i = ({v} - 1) / {m} = {internal} internal vertices")
print(f"Leaves l = (m - 1)*i + 1 = {m - 1}*{internal} + 1 = {leaves}")
print(f"Sanity check i + l == n: {internal} + {leaves} = {internal + leaves} == {v} (ok={internal + leaves == v})")
print(f"Closed-form check l = [(m - 1)*n + 1] / m = {((m - 1) * v + 1) // m}")

print()
print("=== 2. Prim (from A) vs Kruskal (alphabetical tie-break) on 7-vertex graph ===")
vertices = ["A", "B", "C", "D", "E", "F", "G"]
edges_w = [
    ("A", "B", 4),
    ("A", "C", 2),
    ("B", "C", 3),
    ("B", "D", 5),
    ("C", "D", 6),
    ("C", "E", 4),
    ("D", "E", 2),
    ("D", "F", 3),
    ("E", "F", 5),
    ("E", "G", 6),
    ("F", "G", 1),
]


def canon(u, v):
    return (u, v) if u &lt; v else (v, u)


# Prim xuất phát từ A; phá hoà theo (trọng số, nhãn cạnh)
visited = {"A"}
prim_edges = []
while len(visited) &lt; len(vertices):
    cand = []
    for u, v, w in edges_w:
        if (u in visited) ^ (v in visited):
            e_lbl = canon(u, v)
            cand.append((w, e_lbl[0] + e_lbl[1], u, v))
    cand.sort()
    w, lbl, u, v = cand[0]
    prim_edges.append((lbl, w))
    visited.add(u)
    visited.add(v)

print("Prim edge order (start A):")
for idx, (lbl, w) in enumerate(prim_edges, 1):
    print(f"  Step {idx}: {lbl} (w = {w})")
print(f"Prim count = {len(prim_edges)} (n - 1 = {len(vertices) - 1}), total weight = {sum(w for _, w in prim_edges)}")

# Kruskal dùng union-find; phá hoà theo (trọng số, nhãn cạnh)
parent = {x: x for x in vertices}


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x


kruskal_edges = []
sorted_all = sorted((w, canon(u, v)[0] + canon(u, v)[1], u, v) for u, v, w in edges_w)
for w, lbl, u, v in sorted_all:
    ru, rv = find(u), find(v)
    if ru != rv:
        parent[ru] = rv
        kruskal_edges.append((lbl, w))
        if len(kruskal_edges) == len(vertices) - 1:
            break

print("Kruskal edge order (global sort):")
for idx, (lbl, w) in enumerate(kruskal_edges, 1):
    print(f"  Step {idx}: {lbl} (w = {w})")
print(f"Kruskal count = {len(kruskal_edges)} (n - 1 = {len(vertices) - 1}), total weight = {sum(w for _, w in kruskal_edges)}")
print(f"3rd edge differs: Prim = {prim_edges[2][0]}, Kruskal = {kruskal_edges[2][0]}")
print(f"Same total MST weight: {sum(w for _, w in prim_edges) == sum(w for _, w in kruskal_edges)}")

print()
print("=== 3. Prefix (right-to-left) vs Postfix (left-to-right) stack evaluation ===")


def apply_op(op, a, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if op == "/":
        return a // b
    if op == "^":
        return a ** b
    raise ValueError(op)


prefix_tokens = "- * / 18 - 9 + 2 1 4 + 3 2".split()
stack = []
print("Prefix tokens:", " ".join(prefix_tokens))
for tok in reversed(prefix_tokens):
    if tok in "+-*/^":
        a = stack.pop()
        b = stack.pop()
        res = apply_op(tok, a, b)
        stack.append(res)
        print(f"  Read '{tok}' -&gt; pop a={a}, b={b} -&gt; {a} {tok} {b} = {res} | stack={stack}")
    else:
        stack.append(int(tok))
print(f"Prefix result = {stack[0]} (check infix: (18 / (9 - (2 + 1))) * 4 - (3 + 2) = {(18 // (9 - (2 + 1))) * 4 - (3 + 2)})")

postfix_tokens = "3 2 ^ 5 + 8 2 - - 4 1 + -".split()
stack2 = []
print("Postfix tokens:", " ".join(postfix_tokens))
for tok in postfix_tokens:
    if tok in "+-*/^":
        b = stack2.pop()
        a = stack2.pop()
        res = apply_op(tok, a, b)
        stack2.append(res)
        print(f"  Read '{tok}' -&gt; pop b={b}, a={a} -&gt; {a} {tok} {b} = {res} | stack={stack2}")
    else:
        stack2.append(int(tok))
print(f"Postfix result = {stack2[0]} (check infix: ((3^2 + 5) - (8 - 2)) - (4 + 1) = {((3 ** 2 + 5) - (8 - 2)) - (4 + 1)})")</code></pre>
<div class="out">=== 1. Full 4-ary tree with 48 edges ===
Edges |E| = 48 =&gt; vertices n = |E| + 1 = 49
n = m*i + 1 =&gt; i = (49 - 1) / 4 = 12 internal vertices
Leaves l = (m - 1)*i + 1 = 3*12 + 1 = 37
Sanity check i + l == n: 12 + 37 = 49 == 49 (ok=True)
Closed-form check l = [(m - 1)*n + 1] / m = 37

=== 2. Prim (from A) vs Kruskal (alphabetical tie-break) on 7-vertex graph ===
Prim edge order (start A):
  Step 1: AC (w = 2)
  Step 2: BC (w = 3)
  Step 3: CE (w = 4)
  Step 4: DE (w = 2)
  Step 5: DF (w = 3)
  Step 6: FG (w = 1)
Prim count = 6 (n - 1 = 6), total weight = 15
Kruskal edge order (global sort):
  Step 1: FG (w = 1)
  Step 2: AC (w = 2)
  Step 3: DE (w = 2)
  Step 4: BC (w = 3)
  Step 5: DF (w = 3)
  Step 6: CE (w = 4)
Kruskal count = 6 (n - 1 = 6), total weight = 15
3rd edge differs: Prim = CE, Kruskal = DE
Same total MST weight: True

=== 3. Prefix (right-to-left) vs Postfix (left-to-right) stack evaluation ===
Prefix tokens: - * / 18 - 9 + 2 1 4 + 3 2
  Read '+' -&gt; pop a=3, b=2 -&gt; 3 + 2 = 5 | stack=[5]
  Read '+' -&gt; pop a=2, b=1 -&gt; 2 + 1 = 3 | stack=[5, 4, 3]
  Read '-' -&gt; pop a=9, b=3 -&gt; 9 - 3 = 6 | stack=[5, 4, 6]
  Read '/' -&gt; pop a=18, b=6 -&gt; 18 / 6 = 3 | stack=[5, 4, 3]
  Read '*' -&gt; pop a=3, b=4 -&gt; 3 * 4 = 12 | stack=[5, 12]
  Read '-' -&gt; pop a=12, b=5 -&gt; 12 - 5 = 7 | stack=[7]
Prefix result = 7 (check infix: (18 / (9 - (2 + 1))) * 4 - (3 + 2) = 7)
Postfix tokens: 3 2 ^ 5 + 8 2 - - 4 1 + -
  Read '^' -&gt; pop b=2, a=3 -&gt; 3 ^ 2 = 9 | stack=[9]
  Read '+' -&gt; pop b=5, a=9 -&gt; 9 + 5 = 14 | stack=[14]
  Read '-' -&gt; pop b=2, a=8 -&gt; 8 - 2 = 6 | stack=[14, 6]
  Read '-' -&gt; pop b=6, a=14 -&gt; 14 - 6 = 8 | stack=[8]
  Read '+' -&gt; pop b=1, a=4 -&gt; 4 + 1 = 5 | stack=[8, 5]
  Read '-' -&gt; pop b=5, a=8 -&gt; 8 - 5 = 3 | stack=[3]
Postfix result = 3 (check infix: ((3^2 + 5) - (8 - 2)) - (4 + 1) = 3)</div>

<h4>Ví dụ 6 (Ch7 &amp; Ch8): Chạy tay bảng Dijkstra (hoà theo chữ cái) &amp; Độ dài bit trung bình Huffman</h4>
<p><strong>Đề bài:</strong> (a) Cho đồ thị vô hướng có trọng số 5 đỉnh <code>{a, b, c, d, z}</code> với các cạnh <code>ab = 4, ac = 2, bc = 1, bd = 4, bz = 6, cd = 1, dz = 2</code>. Chạy thuật toán Dijkstra tìm đường đi ngắn nhất từ <code>a</code> tới <code>z</code> theo quy ước <strong>phá hoà theo thứ tự chữ cái</strong> (khi hai đỉnh chưa chốt có cùng nhãn nhỏ nhất, chọn đỉnh đứng trước trong bảng chữ cái). Tìm thứ tự chọn đỉnh vào tập <code>S</code> (đặc biệt là đỉnh thứ 3) và độ dài đường đi ngắn nhất từ <code>a</code> tới <code>z</code>. (b) Dựng mã Huffman cho 5 ký tự có xác suất <code>A: 0.40, B: 0.22, C: 0.18, D: 0.12, E: 0.08</code> và tính độ dài bit trung bình mỗi ký tự.</p>
<p><strong>Nhận diện dạng &amp; Chiến thuật:</strong> "Dijkstra" + "tie-breaking" → kẻ bảng mỗi vòng một dòng cho nhãn <code>L(v)</code> và khoanh đậm đỉnh vừa chốt để không sót bước cập nhật; "Huffman average bits" → gộp liên tiếp hai nút nhẹ nhất và tự kiểm trong 10 giây bằng tổng trọng số các nút trong vừa gộp.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>(a) Bảng chạy tay Dijkstra từ <code>a</code> (hoà theo chữ cái):</strong> Khởi tạo <code>L(a) = 0</code> và <code>L(v) = ∞</code> cho các đỉnh khác. Mỗi vòng chọn đỉnh <code>u ∉ S</code> có cặp <code>(L(u), u)</code> nhỏ nhất, đưa <code>u</code> vào <code>S</code>, rồi cập nhật mọi kề <code>v ∉ S</code> theo <code>L(v) = min(L(v), L(u) + w(u, v))</code>:</li>
</ul>
<table>
  <thead>
    <tr>
      <th>Vòng</th>
      <th>Chọn <code>u</code></th>
      <th>Tập đã chốt <code>S</code></th>
      <th><code>L(a)</code></th>
      <th><code>L(b)</code></th>
      <th><code>L(c)</code></th>
      <th><code>L(d)</code></th>
      <th><code>L(z)</code></th>
      <th>Cập nhật nhãn / phá hoà</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Khởi tạo</td>
      <td>—</td>
      <td><code>∅</code></td>
      <td><code>0</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td>Đặt nguồn <code>a = 0</code></td>
    </tr>
    <tr>
      <td>1</td>
      <td><strong><code>a</code></strong> (0)</td>
      <td><code>{a}</code></td>
      <td><strong><code>0</code></strong></td>
      <td><code>4</code></td>
      <td><code>2</code></td>
      <td><code>∞</code></td>
      <td><code>∞</code></td>
      <td><code>L(b) = 4</code>, <code>L(c) = 2</code></td>
    </tr>
    <tr>
      <td>2</td>
      <td><strong><code>c</code></strong> (2)</td>
      <td><code>{a, c}</code></td>
      <td><code>0</code></td>
      <td><code>3</code></td>
      <td><strong><code>2</code></strong></td>
      <td><code>3</code></td>
      <td><code>∞</code></td>
      <td><code>L(b): 4 → 2 + 1 = 3</code>; <code>L(d): ∞ → 2 + 1 = 3</code></td>
    </tr>
    <tr>
      <td>3</td>
      <td><strong><code>b</code></strong> (3)</td>
      <td><code>{a, b, c}</code></td>
      <td><code>0</code></td>
      <td><strong><code>3</code></strong></td>
      <td><code>2</code></td>
      <td><code>3</code></td>
      <td><code>9</code></td>
      <td><strong>Hoà <code>L(b) = L(d) = 3</code> → chọn <code>b</code></strong> (chữ cái trước); <code>L(z) = 3 + 6 = 9</code></td>
    </tr>
    <tr>
      <td>4</td>
      <td><strong><code>d</code></strong> (3)</td>
      <td><code>{a, b, c, d}</code></td>
      <td><code>0</code></td>
      <td><code>3</code></td>
      <td><code>2</code></td>
      <td><strong><code>3</code></strong></td>
      <td><code>5</code></td>
      <td><code>L(z): 9 → 3 + 2 = 5</code> (cải thiện!)</td>
    </tr>
    <tr>
      <td>5</td>
      <td><strong><code>z</code></strong> (5)</td>
      <td><code>{a, b, c, d, z}</code></td>
      <td><code>0</code></td>
      <td><code>3</code></td>
      <td><code>2</code></td>
      <td><code>3</code></td>
      <td><strong><code>5</code></strong></td>
      <td>Chốt xong đích <code>z</code></td>
    </tr>
  </tbody>
</table>
<ul>
  <li>Thứ tự chọn đỉnh vào <code>S</code>: <strong><code>a → c → b → d → z</code></strong> (đỉnh thứ 3 được chốt là <strong><code>b</code></strong> nhờ quy ước chữ cái). Đường đi ngắn nhất <code>a → c → d → z</code> có tổng độ dài <code>2 + 1 + 2 =</code> <strong><code>5</code></strong>. <em>Tự kiểm 10 giây:</em> tổng cạnh trên đường đi khớp <code>5 = L(z)</code>, và mọi cạnh đều thoả bất đẳng thức tam giác <code>|L(u) − L(v)| ≤ w(u, v)</code>.</li>
  <li><strong>(b) Cây Huffman &amp; độ dài bit trung bình:</strong> Tự kiểm tổng xác suất <code>0.40 + 0.22 + 0.18 + 0.12 + 0.08 = 1.00</code>. Gộp liên tiếp hai trọng số nhỏ nhất:
    <br>Gộp 1: <code>E(0.08) + D(0.12) = 0.20</code> · còn lại: <code>{0.40, 0.22, 0.20, 0.18}</code>
    <br>Gộp 2: <code>C(0.18) + ED(0.20) = 0.38</code> · còn lại: <code>{0.40, 0.38, 0.22}</code>
    <br>Gộp 3: <code>B(0.22) + CED(0.38) = 0.60</code> · còn lại: <code>{0.60, 0.40}</code>
    <br>Gộp 4: <code>A(0.40) + BCED(0.60) = 1.00</code> (gốc).
    <br>Đọc độ sâu từ gốc tới từng lá: <code>len(A) = 1</code> (vd <code>0</code>), <code>len(B) = 2</code> (<code>10</code>), <code>len(C) = 3</code> (<code>110</code>), <code>len(D) = 4</code> (<code>1111</code>), <code>len(E) = 4</code> (<code>1110</code>).
    <br>Độ dài bit trung bình = <code>0.40(1) + 0.22(2) + 0.18(3) + 0.12(4) + 0.08(4) = 0.40 + 0.44 + 0.54 + 0.48 + 0.32 =</code> <strong><code>2.18</code> bit/ký tự</strong>.
    <br><em>Mẹo tự kiểm 10 giây trên đề FE:</em> tổng trọng số của 4 nút trong vừa gộp = <code>0.20 + 0.38 + 0.60 + 1.00 = 2.18</code> (khớp tuyệt đối!), tổng Kraft <code>2<sup>−1</sup> + 2<sup>−2</sup> + 2<sup>−3</sup> + 2<sup>−4</sup> + 2<sup>−4</sup> = 1</code>, và <code>2.18 &lt; 3 = ⌈log<sub>2</sub> 5⌉</code> bit độ dài cố định.</li>
</ul>
<pre><code class="language-python">import heapq
import math

print("=== 1. Dijkstra step-by-step trace (start a -&gt; z, alphabetical tie-break) ===")
vertices = ["a", "b", "c", "d", "z"]
edges = [
    ("a", "b", 4),
    ("a", "c", 2),
    ("b", "c", 1),
    ("b", "d", 4),
    ("b", "z", 6),
    ("c", "d", 1),
    ("d", "z", 2),
]
adj = {v: [] for v in vertices}
for u, v, w in edges:
    adj[u].append((v, w))
    adj[v].append((u, w))

INF = 10**9
dist = {v: INF for v in vertices}
parent = {v: None for v in vertices}
dist["a"] = 0
S = set()
order = []

for step in range(1, len(vertices) + 1):
    # Chọn đỉnh chưa chốt có (dist[v], v) nhỏ nhất -&gt; phá hoà theo chữ cái
    u = min((v for v in vertices if v not in S), key=lambda v: (dist[v], v))
    S.add(u)
    order.append(u)
    for nb, w in sorted(adj[u]):
        if nb not in S and dist[u] + w &lt; dist[nb]:
            dist[nb] = dist[u] + w
            parent[nb] = u
    lbls = ", ".join(f"{v}:{'inf' if dist[v] == INF else dist[v]}" for v in vertices)
    print(f"Iter {step}: choose {u} (L={dist[u]}) | S={sorted(S)} | labels: {lbls}")

# Truy ngược đường đi ngắn nhất a -&gt; z
path = []
cur = "z"
while cur is not None:
    path.append(cur)
    cur = parent[cur]
path.reverse()

# Tự kiểm bất đẳng thức tam giác trên toàn bộ cạnh
tri_ok = all(dist[v] &lt;= dist[u] + w and dist[u] &lt;= dist[v] + w for u, v, w in edges)
print(f"Selection order: {' -&gt; '.join(order)} (3rd vertex chosen = {order[2]})")
print(f"Shortest path a -&gt; z: {' -&gt; '.join(path)}, distance = {dist['z']}")
print(f"Sanity check (triangle inequality on all {len(edges)} edges): {tri_ok}")

print()
print("=== 2. Huffman coding average bit length ===")
freqs = [("A", 0.40), ("B", 0.22), ("C", 0.18), ("D", 0.12), ("E", 0.08)]
assert math.isclose(sum(p for _, p in freqs), 1.0)

# Dựng cây Huffman với phần tử heap xác định: (trọng số, chỉ số phụ, nút)
heap = []
uid = 0
for sym, p in freqs:
    heapq.heappush(heap, (p, uid, sym))
    uid += 1

internal_weights = []
step_num = 0
while len(heap) &gt; 1:
    w1, _, n1 = heapq.heappop(heap)
    w2, _, n2 = heapq.heappop(heap)
    merged_w = round(w1 + w2, 10)
    internal_weights.append(merged_w)
    step_num += 1
    print(f"Merge {step_num}: ({w1:.2f}) + ({w2:.2f}) = {merged_w:.2f}")
    heapq.heappush(heap, (merged_w, uid, (n1, n2)))
    uid += 1

root = heap[0][2]
codes = {}


def assign_codes(node, prefix):
    if isinstance(node, str):
        codes[node] = prefix
        return
    left, right = node
    assign_codes(left, prefix + "0")
    assign_codes(right, prefix + "1")


assign_codes(root, "")

avg_bits = 0.0
kraft_sum = 0.0
for sym, p in freqs:
    c = codes[sym]
    avg_bits += p * len(c)
    kraft_sum += 2 ** (-len(c))
    print(f"Symbol {sym} (p={p:.2f}): length = {len(c)}, sample code = {c}")

shortcut_sum = sum(internal_weights)
fixed_bits = math.ceil(math.log2(len(freqs)))
print(f"Average bits per symbol = {avg_bits:.2f}")
print(f"Sanity check (sum of internal weights) = {shortcut_sum:.2f} (match={math.isclose(avg_bits, shortcut_sum)})")
print(f"Sanity check (Kraft sum == 1.0): {kraft_sum:.4f}, beats fixed-length {fixed_bits} bits: {avg_bits &lt; fixed_bits}")</code></pre>
<div class="out">=== 1. Dijkstra step-by-step trace (start a -&gt; z, alphabetical tie-break) ===
Iter 1: choose a (L=0) | S=['a'] | labels: a:0, b:4, c:2, d:inf, z:inf
Iter 2: choose c (L=2) | S=['a', 'c'] | labels: a:0, b:3, c:2, d:3, z:inf
Iter 3: choose b (L=3) | S=['a', 'b', 'c'] | labels: a:0, b:3, c:2, d:3, z:9
Iter 4: choose d (L=3) | S=['a', 'b', 'c', 'd'] | labels: a:0, b:3, c:2, d:3, z:5
Iter 5: choose z (L=5) | S=['a', 'b', 'c', 'd', 'z'] | labels: a:0, b:3, c:2, d:3, z:5
Selection order: a -&gt; c -&gt; b -&gt; d -&gt; z (3rd vertex chosen = b)
Shortest path a -&gt; z: a -&gt; c -&gt; d -&gt; z, distance = 5
Sanity check (triangle inequality on all 7 edges): True

=== 2. Huffman coding average bit length ===
Merge 1: (0.08) + (0.12) = 0.20
Merge 2: (0.18) + (0.20) = 0.38
Merge 3: (0.22) + (0.38) = 0.60
Merge 4: (0.40) + (0.60) = 1.00
Symbol A (p=0.40): length = 1, sample code = 0
Symbol B (p=0.22): length = 2, sample code = 10
Symbol C (p=0.18): length = 3, sample code = 110
Symbol D (p=0.12): length = 4, sample code = 1111
Symbol E (p=0.08): length = 4, sample code = 1110
Average bits per symbol = 2.18
Sanity check (sum of internal weights) = 2.18 (match=True)
Sanity check (Kraft sum == 1.0): 1.0000, beats fixed-length 3 bits: True</div>

<div class="callout ok"><strong>Ôn sâu các dạng tính tay còn lại (để bài chiến lược FE không bị dàn trải):</strong> Sáu ví dụ trên tập trung vào các bẫy dễ mất điểm nhất trên đề FE. Trước ngày thi, hãy mở lại lời giải tay chi tiết cho các dạng còn lại ở: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Bài 3.3 (cặp nhân chứng <code>(C, k)</code> của Big-O)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2 (Quy nạp: bước cơ sở + bước quy nạp)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5 (Định lý thợ — Master Theorem)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">Bài 7.7 (Dijkstra)</a> · <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-3-ung-dung-cay">Bài 8.3 (Huffman)</a> · và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Bài 9.1 (7 quy trình giải nhanh PT/FE)</a>.</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Trước tuần thi, bạn nên tự giữ một kịch bản Python nhỏ "Bộ công cụ tự kiểm FE" chỉ dùng thư viện chuẩn. Chương trình dưới đây minh hoạ 3 thứ cực kỳ hữu dụng khi ôn thi: (1) tự kiểm công thức chứa biến bằng cách thay số nhỏ để không bao giờ nhầm <code>[(m − 1)v + 1] / m</code> với <code>(m − 1)v + 1</code> hay số <code>0</code> trong ma trận kề <code>K<sub>m,n</sub></code> là <code>m<sup>2</sup> + n<sup>2</sup></code>; (2) chứng minh trong 3 dòng vì sao lưới <code>3 × 3</code> (bẫy Hamilton cực hay gặp trên đề FE!) KHÔNG có chu trình Hamilton nhờ tô 2 màu bàn cờ 5 đen – 4 trắng; và (3) mô phỏng Monte Carlo (<code>random.seed(101)</code>, 50,000 lượt) cho thấy vì sao loại trừ được 2 phương án sai trên câu "chọn HAI" nâng xác suất trúng từ <code>0.1000</code> lên <code>0.3333</code>.</p>
<p>Cách tự chạy trên máy: lưu đoạn mã sau thành tệp <code>fe_check.py</code>, mở terminal và gõ <code>python3 fe_check.py</code> (Mac/Linux) hoặc <code>py fe_check.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random

print("=== 1. Small-n sanity check for classic exam formulas ===")
# Thử số nhỏ kiểm công thức số lá cây m-phân đầy đủ: l = [(m - 1)*v + 1] / m vs bẫy (m - 1)*v + 1
for m, i in [(2, 1), (3, 1), (3, 2), (4, 3)]:
    v = m * i + 1
    true_l = (m - 1) * i + 1
    cand_right = ((m - 1) * v + 1) // m
    cand_wrong = (m - 1) * v + 1
    print(f"m={m}, i={i} =&gt; v={v}, true_l={true_l} | formula_E={cand_right} (ok={cand_right == true_l}) | trap_A={cand_wrong} (ok={cand_wrong == true_l})")

print()
# Kiểm số chữ số 0 trong ma trận kề của K_{m,n}: (m + n)^2 - 2mn = m^2 + n^2
for m, n in [(1, 2), (2, 3), (3, 4)]:
    total_entries = (m + n) ** 2
    ones = 2 * m * n
    zeros = total_entries - ones
    print(f"K_{{{m},{n}}}: entries={total_entries}, 1s={ones}, 0s={zeros}, m^2+n^2={m * m + n * n} (match={zeros == m * m + n * n})")

print()
print("=== 2. Bipartite coloring check: why a 3x3 grid has NO Hamilton circuit ===")
black = [(r, c) for r in range(3) for c in range(3) if (r + c) % 2 == 0]
white = [(r, c) for r in range(3) for c in range(3) if (r + c) % 2 == 1]
print(f"3x3 grid vertices: {len(black)} black, {len(white)} white (total = {len(black) + len(white)})")
print(f"Any Hamilton circuit in a bipartite graph needs equal parts: {len(black)} == {len(white)} -&gt; {len(black) == len(white)}")
print("Conclusion: 3x3 grid has NO Hamilton circuit (instant 5-second elimination on FE).")

print()
print("=== 3. Monte Carlo check (seed=101): single-choice vs 'Choose TWO' guessing ===")
random.seed(101)
TRIALS = 50000

# Câu chọn 1 trong 5 phương án: đoán bừa vs sau khi loại trừ 2 phương án sai
exact_1_blind = 1 / 5
exact_1_elim2 = 1 / 3
sim_1_blind = sum(1 for _ in range(TRIALS) if random.randint(1, 5) == 1) / TRIALS
sim_1_elim2 = sum(1 for _ in range(TRIALS) if random.randint(1, 3) == 1) / TRIALS

# Câu chọn HAI trong 5 phương án: C(5, 2) = 10 cặp; loại 2 phương án sai -&gt; còn C(3, 2) = 3 cặp
exact_2_blind = 1 / math.comb(5, 2)
exact_2_elim2 = 1 / math.comb(3, 2)
sim_2_blind = sum(1 for _ in range(TRIALS) if set(random.sample(range(5), 2)) == {0, 1}) / TRIALS
sim_2_elim2 = sum(1 for _ in range(TRIALS) if set(random.sample(range(3), 2)) == {0, 1}) / TRIALS

print(f"Single-choice (5 opts) blind:      exact = {exact_1_blind:.4f}, sim = {sim_1_blind:.4f}")
print(f"Single-choice (elim 2 -&gt; 3 opts):  exact = {exact_1_elim2:.4f}, sim = {sim_1_elim2:.4f}")
print(f"Choose-TWO (5 opts, C(5,2)=10):    exact = {exact_2_blind:.4f}, sim = {sim_2_blind:.4f}")
print(f"Choose-TWO (elim 2 -&gt; C(3,2)=3):   exact = {exact_2_elim2:.4f}, sim = {sim_2_elim2:.4f}")</code></pre>
<div class="out">=== 1. Small-n sanity check for classic exam formulas ===
m=2, i=1 =&gt; v=3, true_l=2 | formula_E=2 (ok=True) | trap_A=4 (ok=False)
m=3, i=1 =&gt; v=4, true_l=3 | formula_E=3 (ok=True) | trap_A=9 (ok=False)
m=3, i=2 =&gt; v=7, true_l=5 | formula_E=5 (ok=True) | trap_A=15 (ok=False)
m=4, i=3 =&gt; v=13, true_l=10 | formula_E=10 (ok=True) | trap_A=40 (ok=False)

K_{1,2}: entries=9, 1s=4, 0s=5, m^2+n^2=5 (match=True)
K_{2,3}: entries=25, 1s=12, 0s=13, m^2+n^2=13 (match=True)
K_{3,4}: entries=49, 1s=24, 0s=25, m^2+n^2=25 (match=True)

=== 2. Bipartite coloring check: why a 3x3 grid has NO Hamilton circuit ===
3x3 grid vertices: 5 black, 4 white (total = 9)
Any Hamilton circuit in a bipartite graph needs equal parts: 5 == 4 -&gt; False
Conclusion: 3x3 grid has NO Hamilton circuit (instant 5-second elimination on FE).

=== 3. Monte Carlo check (seed=101): single-choice vs 'Choose TWO' guessing ===
Single-choice (5 opts) blind:      exact = 0.2000, sim = 0.1983
Single-choice (elim 2 -&gt; 3 opts):  exact = 0.3333, sim = 0.3342
Choose-TWO (5 opts, C(5,2)=10):    exact = 0.1000, sim = 0.0987
Choose-TWO (elim 2 -&gt; C(3,2)=3):   exact = 0.3333, sim = 0.3294</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trên các đề thi cuối kỳ MAD101 thật, cả 8 chương đều có phần câu hỏi ổn định (tối thiểu 6 câu/chương FLM), trong đó các cụm dày nhất là <strong>Logic &amp; Lượng từ</strong>, <strong>Số học</strong>, <strong>Đồ thị</strong> (đẳng cấu, dãy bậc, Euler/Hamilton, Dijkstra, thành phần liên thông mạnh) và <strong>Cây</strong> (cây <code>m</code>-phân đầy đủ, Huffman, tiền/hậu tố, Prim/Kruskal). Hãy luyện 6 câu kiểu đề FE thật dưới đây — có đủ 1 câu <strong>chọn HAI đáp án</strong> (Câu 3) và 1 câu mà <strong>"None of the other choices is correct"</strong> là đáp án đúng (Câu 4). Mọi đáp số đều được Python kiểm ngay bên dưới.</p>

<ol>
  <li><strong>[Ch1 — Phủ định phép kéo theo có lượng từ]</strong> Tìm biểu thức logic tương đương với phủ định của <code>∀x (P(x) → Q(x))</code>.<br>
    A. <code>∃x (¬P(x) ∧ Q(x))</code> · B. <code>∃x (P(x) ∧ ¬Q(x))</code> · C. <code>∃x (P(x) → ¬Q(x))</code> · D. <code>∀x (P(x) ∧ ¬Q(x))</code><br>
    <em>Đáp án: <strong>B</strong>.</em> Dùng De Morgan cho lượng từ trước: <code>¬∀x (P(x) → Q(x)) ≡ ∃x ¬(P(x) → Q(x))</code>, rồi thay <code>¬(p → q) ≡ p ∧ ¬q</code> ta được <code>∃x (P(x) ∧ ¬Q(x))</code>. <em>Vì sao C hấp dẫn mà sai:</em> nhiều bạn đẩy dấu <code>¬</code> vào mỗi <code>Q(x)</code> mà giữ nguyên mũi tên <code>→</code>, quên mất rằng <code>∃x (P(x) → ¬Q(x))</code> sẽ tự động Đúng chỉ cần tồn tại một <code>x</code> có <code>P(x) = F</code>.</li>

  <li><strong>[Ch2 — Bẫy miền/đối miền <code>ℤ → ℕ</code>]</strong> Cho <code>ℕ = {0, 1, 2, …}</code> và hàm <code>h: ℤ → ℕ</code> xác định bởi <code>h(n) = 2n</code> nếu <code>n ≥ 0</code>, và <code>h(n) = −2n + 1</code> nếu <code>n &lt; 0</code>. Phát biểu nào đúng?<br>
    A. <code>h</code> đơn ánh nhưng KHÔNG toàn ánh · B. <code>h</code> là song ánh · C. <code>h</code> toàn ánh nhưng KHÔNG đơn ánh · D. <code>h</code> không đơn ánh cũng không toàn ánh<br>
    <em>Đáp án: <strong>A</strong>.</em> Nhánh <code>n ≥ 0</code> sinh toàn bộ số chẵn <code>0, 2, 4, …</code>; nhánh <code>n = −1, −2, …</code> sinh các số lẻ <code>3, 5, 7, …</code>. Không giá trị nào lặp lại (đơn ánh), nhưng số <code>1 ∈ ℕ</code> bị bỏ sót không có tạo ảnh! <em>Vì sao B hấp dẫn mà sai:</em> sinh viên nhớ mang máng song ánh kinh điển <code>−2n − 1</code> rồi không nhìn kỹ đề đã đổi thành <code>+ 1</code> làm rớt mất <code>y = 1</code>.</li>

  <li><strong>[Ch4 — CHỌN HAI ĐÁP ÁN]</strong> Cho <code>a = 145 mod 23</code> và <code>b = −145 mod 23</code> (theo thuật toán chia Rosen). Đồng thời xét việc tính <code>gcd(462, 195)</code> bằng thuật toán Euclid. <strong>Chọn HAI</strong> phát biểu đúng:<br>
    A. <code>b = −7</code> · B. <code>a − b = −9</code> · C. <code>gcd(462, 195) = 3</code> sau <code>6</code> phép chia · D. <code>gcd(462, 195) = 3</code> sau <code>5</code> phép chia · E. <code>a − b = 14</code><br>
    <em>Đáp án: <strong>B và C</strong>.</em> <code>145 = 23 · 6 + 7 ⇒ a = 7</code>; <code>−145 = 23 · (−7) + 16 ⇒ b = 16</code> (tự kiểm: <code>7 + 16 = 23</code>), suy ra <code>a − b = 7 − 16 = −9</code> (B). Euclid: <code>462 = 195·2 + 72</code> (1), <code>195 = 72·2 + 51</code> (2), <code>72 = 51·1 + 21</code> (3), <code>51 = 21·2 + 9</code> (4), <code>21 = 9·2 + 3</code> (5), <code>9 = 3·3 + 0</code> (6) ⇒ <code>gcd = 3</code> sau 6 phép chia (C). <em>Vì sao A, D, E hấp dẫn mà sai:</em> A và E đến từ số dư âm kiểu C/Java <code>b = −7</code> (cho <code>7 − (−7) = 14</code>); D quên đếm phép chia cuối <code>9 = 3·3 + 0</code>.</li>

  <li><strong>[Ch6 — Bẫy "None of the other choices"]</strong> Có bao nhiêu số nguyên từ <code>100</code> đến <code>600</code> (gồm cả hai đầu mút) <strong>KHÔNG chia hết cho cả 6 và 9</strong>?<br>
    A. <code>472</code> · B. <code>491</code> · C. <code>390</code> · D. <code>480</code> · E. None of the other choices is correct<br>
    <em>Đáp án: <strong>E</strong> (đáp số thật là <code>473</code>).</em> Tổng số nguyên = <code>600 − 100 + 1 = 501</code>. Chia hết cho cả 6 và 9 tức chia hết cho <code>lcm(6, 9) = 18</code>. Số bội của 18 trong <code>[100, 600]</code> = <code>⌊600 / 18⌋ − ⌊99 / 18⌋ = 33 − 5 = 28</code>. Đáp số = <code>501 − 28 = 473</code>. <em>Vì sao A, B, C hấp dẫn mà sai:</em> A (<code>472</code>) quên cộng <code>1</code> trong <code>600 − 100 + 1</code>; B (<code>491</code>) lấy nhầm tích <code>6 × 9 = 54</code> thay vì <code>lcm = 18</code>; C (<code>390</code>) đếm số không chia hết cho 6 <em>cũng không</em> chia hết cho 9 thay vì "không chia hết cho cả hai".</li>

  <li><strong>[Ch7 — Đường đi trong <code>K<sub>2,3</sub></code>]</strong> Cho <code>u</code> và <code>w</code> là hai đỉnh nằm ở <strong>hai phía đối diện</strong> của đồ thị lưỡng phân đầy đủ <code>K<sub>2,3</sub></code>. Có bao nhiêu đường đi độ dài <code>3</code> từ <code>u</code> tới <code>w</code> (theo Rosen, đường đi độ dài <code>r</code> được phép lặp đỉnh/cạnh)?<br>
    A. <code>0</code> · B. <code>3</code> · C. <code>6</code> · D. <code>12</code><br>
    <em>Đáp án: <strong>C</strong> (<code>6</code>).</em> Giả sử <code>u ∈ A</code> (cỡ 2) và <code>w ∈ B</code> (cỡ 3). Theo quy ước Rosen (khớp phần tử <code>A<sup>3</sup>[u][w]</code>), đường đi độ dài 3 nhảy <code>u → w<sub>1</sub> ∈ B → u<sub>1</sub> ∈ A → w</code> được phép lặp đỉnh/cạnh: có 3 cách chọn <code>w<sub>1</sub></code>, 2 cách chọn <code>u<sub>1</sub></code>, và 1 bước duy nhất về <code>w</code> ⇒ <code>3 × 2 × 1 = 6</code>. (Lưu ý: nếu đề hỏi đường đi <em>đơn</em> không lặp đỉnh thì <code>w<sub>1</sub> ≠ w</code> có 2 cách và <code>u<sub>1</sub> ≠ u</code> có 1 cách, chỉ ra <code>2 × 1 = 2</code>.) <em>Vì sao A hấp dẫn mà sai:</em> sinh viên nhớ quy tắc đường đi độ dài <strong>chẵn</strong> (như 4) giữa hai phía đối diện bằng <code>0</code>, rồi áp nhầm cho độ dài lẻ 3!</li>

  <li><strong>[Ch8 — Ký pháp tiền tố]</strong> Tính giá trị biểu thức tiền tố <code>- * + 3 5 / 12 4 ↑ 2 3</code>.<br>
    A. <code>−16</code> · B. <code>15</code> · C. <code>18</code> · D. <code>16</code><br>
    <em>Đáp án: <strong>D</strong> (<code>16</code>).</em> Quét phải→trái: <code>↑ 2 3 = 2<sup>3</sup> = 8</code>; <code>/ 12 4 = 3</code>; <code>+ 3 5 = 8</code>; <code>* 8 3 = 24</code>; cuối cùng <code>- 24 8 = 24 − 8 = 16</code>. <em>Vì sao A và B hấp dẫn mà sai:</em> A (<code>−16</code>) lộn thứ tự phép trừ (<code>8 − 24</code>); B (<code>15</code>) lộn thứ tự luỹ thừa (<code>3<sup>2</sup> = 9</code> thay vì <code>2<sup>3</sup> = 8</code>, ra <code>24 − 9 = 15</code>).</li>
</ol>

<pre><code class="language-python">import itertools
import math

print("=== Verification for 6 FE-style exam questions (Section 🎯) ===")

# Q1: Kiểm phủ định của "với mọi x, (P(x) -&gt; Q(x))" trên mô hình 2 phần tử
def check_q1():
    ok_a = ok_b = ok_c = ok_d = True
    for p0, p1, q0, q1 in itertools.product([True, False], repeat=4):
        P = [p0, p1]
        Q = [q0, q1]
        target = not all((not P[i]) or Q[i] for i in range(2))
        cand_a = any((not P[i]) and Q[i] for i in range(2))
        cand_b = any(P[i] and (not Q[i]) for i in range(2))
        cand_c = any((not P[i]) or (not Q[i]) for i in range(2))
        cand_d = all(P[i] and (not Q[i]) for i in range(2))
        ok_a &amp;= (target == cand_a)
        ok_b &amp;= (target == cand_b)
        ok_c &amp;= (target == cand_c)
        ok_d &amp;= (target == cand_d)
    print(f"Q1 equivalence: A={ok_a}, B={ok_b}, C={ok_c}, D={ok_d} -&gt; Answer: B")

check_q1()

def h_q2(n):
    return 2 * n if n &gt;= 0 else -2 * n + 1

imgs_q2 = [h_q2(n) for n in range(-10, 11)]
is_inj_q2 = len(imgs_q2) == len(set(imgs_q2))
missed_q2 = [y for y in range(10) if y not in imgs_q2]
print(f"Q2 h(n): sample images = {sorted(imgs_q2)[:10]}, injective={is_inj_q2}, missed in 0..9={missed_q2} -&gt; Answer: A (one-to-one, not onto)")

# Q3 (CHỌN HAI): a = 145 mod 23, b = -145 mod 23, và đếm phép chia Euclid gcd(462, 195)
a3 = 145 % 23
b3 = (-145) % 23
x3, y3 = 462, 195
divs3 = 0
euclid_steps = []
while y3 != 0:
    q3, r3 = divmod(x3, y3)
    divs3 += 1
    euclid_steps.append(f"{x3}={y3}*{q3}+{r3}")
    x3, y3 = y3, r3
print(f"Q3 (Choose TWO): a = 145 mod 23 = {a3}, b = -145 mod 23 = {b3}, a - b = {a3 - b3}, gcd(462, 195) = {x3} in {divs3} divisions")
print(f"Q3 Euclid trace: {', '.join(euclid_steps)}")
print("Q3 options check: A(b=-7 wrong), B(a-b=-9 RIGHT), C(gcd=3 in 6 divs RIGHT), D(gcd=3 in 5 divs wrong), E(a-b=14 wrong) -&gt; Answers: B and C")

# Q4 ("None of the other choices is correct"):
lo4, hi4 = 100, 600
tot4 = hi4 - lo4 + 1
c18 = (hi4 // 18) - ((lo4 - 1) // 18)
ans4 = tot4 - c18
bf4 = sum(1 for k in range(lo4, hi4 + 1) if not (k % 6 == 0 and k % 9 == 0))
trap_54 = tot4 - ((hi4 // 54) - ((lo4 - 1) // 54))
trap_no_plus1 = (hi4 - lo4) - c18
trap_neither = sum(1 for k in range(lo4, hi4 + 1) if not (k % 6 == 0 or k % 9 == 0))
print(f"Q4: total={tot4}, mult18={c18}, true_ans={ans4} (bf={bf4}), traps: 6*9-&gt;{trap_54}, no+1-&gt;{trap_no_plus1}, neither-&gt;{trap_neither} -&gt; Answer: E (None of the other choices)")

# Q5: Đường đi độ dài 3 giữa hai phía đối diện trong K_{2,3}
A_k23 = [[1 if ((i &lt; 2) != (j &lt; 2)) else 0 for j in range(5)] for i in range(5)]
def mm(X, Y):
    sz = len(X)
    return [[sum(X[i][k] * Y[k][j] for k in range(sz)) for j in range(sz)] for i in range(sz)]
A3_k23 = mm(mm(A_k23, A_k23), A_k23)
print(f"Q5: K_{{2,3}} paths of length 3 from u in A to w in B = {A3_k23[0][2]} (and length 4 = {mm(A3_k23, A_k23)[0][2]}) -&gt; Answer: C (6)")

# Q6: Giá trị biểu thức tiền tố - * + 3 5 / 12 4 ^ 2 3
toks6 = "- * + 3 5 / 12 4 ^ 2 3".split()
st6 = []
for tok in reversed(toks6):
    if tok in "+-*/^":
        a, b = st6.pop(), st6.pop()
        if tok == "+": st6.append(a + b)
        elif tok == "-": st6.append(a - b)
        elif tok == "*": st6.append(a * b)
        elif tok == "/": st6.append(a // b)
        elif tok == "^": st6.append(a ** b)
    else:
        st6.append(int(tok))
print(f"Q6: prefix '{' '.join(toks6)}' = {st6[0]} -&gt; Answer: D (16)")</code></pre>
<div class="out">=== Verification for 6 FE-style exam questions (Section 🎯) ===
Q1 equivalence: A=False, B=True, C=False, D=False -&gt; Answer: B
Q2 h(n): sample images = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10], injective=True, missed in 0..9=[1] -&gt; Answer: A (one-to-one, not onto)
Q3 (Choose TWO): a = 145 mod 23 = 7, b = -145 mod 23 = 16, a - b = -9, gcd(462, 195) = 3 in 6 divisions
Q3 Euclid trace: 462=195*2+72, 195=72*2+51, 72=51*1+21, 51=21*2+9, 21=9*2+3, 9=3*3+0
Q3 options check: A(b=-7 wrong), B(a-b=-9 RIGHT), C(gcd=3 in 6 divs RIGHT), D(gcd=3 in 5 divs wrong), E(a-b=14 wrong) -&gt; Answers: B and C
Q4: total=501, mult18=28, true_ans=473 (bf=473), traps: 6*9-&gt;491, no+1-&gt;472, neither-&gt;390 -&gt; Answer: E (None of the other choices)
Q5: K_{2,3} paths of length 3 from u in A to w in B = 6 (and length 4 = 0) -&gt; Answer: C (6)
Q6: prefix '- * + 3 5 / 12 4 ^ 2 3' = 16 -&gt; Answer: D (16)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc lướt quy ước "reverse dictionary order" (ngược thứ tự từ điển) khi chạy Prim / DFS / BFS.</strong> Trên đề FE thật, một đồ thị có trọng số trùng nhau có thể có nhiều cây khung nhỏ nhất cùng hợp lệ, nhưng đề lại hỏi đúng <em>cạnh thứ 7 và thứ 8 được thêm vào</em> kèm luật phá hoà ngược thứ tự từ điển (chọn <code>de</code> trước <code>bc</code>). Luôn gạch chân quy ước phá hoà trước khi vẽ cạnh đầu tiên, và luôn kiểm tổng số cạnh cuối cùng bằng <code>n − 1</code>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Mọi phép tự kiểm và cặp khái niệm trong bài ôn FE này đều đi thẳng vào công việc lập trình hằng ngày với Node.js/TypeScript, Spring Boot/Java, SQL và kỳ OJT sắp tới ở FPT Software:</p>
<ul>
  <li><strong>Tự kiểm 10 giây = kiểm thử bất biến (property-based testing &amp; assertion):</strong> Giống như kiểm <code>i + l = n</code> hay <code>n − 1</code> cạnh trên giấy nháp, kỹ sư backend viết các câu <code>assert len(mst) == len(nodes) - 1</code> và bộ test biên (<code>n = 0, 1, 2</code>) trong Jest/JUnit/pytest trước khi tạo pull request.</li>
  <li><strong>Lỗi <code>mod</code> số âm &amp; góc kẻ xấu:</strong> Trong JavaScript/Java, chia shard cơ sở dữ liệu hoặc tính chỉ số vòng đệm (ring buffer) bằng <code>hash(userId) % N</code> sẽ hỏng nếu hàm băm trả về số nguyên 32-bit có dấu âm (ra chỉ số <code>−3</code> thay vì <code>N − 3</code>, làm lỗi truy cập mảng hoặc khiến kẻ xấu lách giới hạn tốc độ rate-limit theo shard). Code production luôn viết <code>((x % N) + N) % N</code> (hoặc <code>Math.floorMod</code> trong Java) — chính là số dư không âm của Rosen!</li>
  <li><strong>Lỗi logic/lượng từ &amp; góc bảo mật:</strong> Đảo sai <code>∀x (Role(x) → Allowed)</code> hoặc phá ngoặc De Morgan sai trong middleware phân quyền Express/Spring Security (viết <code>!(isAdmin &amp;&amp; isVerified)</code> thành <code>!isAdmin &amp;&amp; !isVerified</code>) mở thẳng lỗ hổng leo thang đặc quyền. Tương tự, nhầm độ phức tạp <code>O(n log n)</code> với <code>O(n<sup>2</sup>)</code> ở một API công khai khiến kẻ xấu có thể dựng gói tin gây quá tải CPU (algorithmic complexity DoS).</li>
  <li><strong>Liên kết chéo lộ trình học tiếp:</strong> Sau khi qua MAD101, bạn sẽ dùng lại đồ thị, cây, Dijkstra và MST ở môn <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a> và học sâu hơn ở khoá <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview bài 7.4 (Dijkstra &amp; Union-Find)</a>; dùng lại tập hợp và lượng từ ở <a href="/academy/courses/introduction-to-databases">DBI202 (Hệ quản trị CSDL)</a>; dùng lại phép đếm ở <a href="/academy/courses/statistics-and-probability">MAS291 (Xác suất Thống kê)</a>; và muốn học sâu số học mô-đun sang mật mã thực tế thì xem <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography bài 5.2 (RSA)</a>.</li>
</ul>
<div class="note-ct"><strong>Bối cảnh thực tế (cuongthai.com — số giả định):</strong> Giả sử cuongthai.com chạy bộ giới hạn tốc độ Redis 5 shard bằng công thức <code>shard = hash(ip) mod 5</code> và lưu bộ đệm 2,400 câu hỏi thi của 8 môn Academy (số giả định). Nếu một hàm tiện ích TypeScript dùng thẳng <code>hash % 5</code> trên mã băm 32-bit âm ra <code>−173</code>, nó trả về <code>−3</code> thay vì <code>2</code> theo Rosen — làm trượt cache hoặc bỏ qua bộ chặn request. Kiểm tra bất biến Rosen <code>0 ≤ r &lt; 5</code> giúp bắt gọn lỗi này ngay từ lúc review code.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Dưới áp lực thời gian khi phỏng vấn coding, bạn tự kiểm tra lời giải của mình thế nào để không bị lỗi ngớ ngẩn?"</strong><br>
    <em>Cách trả lời ngắn:</em> Chạy tay ngay các ca biên nhỏ nhất (<code>n = 0, 1, 2</code>, đồ thị rỗng, 1 nút), kiểm các bất biến cấu trúc (cây đúng <code>n − 1</code> cạnh, tổng bậc chẵn, chỉ số mô-đun nằm trong <code>[0, m − 1]</code>), rồi thử một phản ví dụ nhỏ đánh vào từng điều kiện rẽ nhánh trước khi chốt "xong". (Xem sâu hơn ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">DSA Interview 10.4 — Bài test online (OA) &amp; chiến lược thời gian</a>.)</li>
  <li><strong>"Khi nào nên chọn thuật toán Prim thay vì Kruskal để tìm cây khung nhỏ nhất (MST)?"</strong><br>
    <em>Cách trả lời ngắn:</em> Cả hai đều cho MST gồm <code>n − 1</code> cạnh với cùng tổng trọng số nhỏ nhất. Kruskal sắp cạnh và dùng Union-Find (<code>O(|E| log |E|)</code>), hợp với <strong>đồ thị thưa</strong> hoặc đầu vào dạng danh sách cạnh. Prim mở rộng từ một đỉnh bằng hàng đợi ưu tiên (<code>O(|E| log |V|)</code>, hoặc <code>O(|V|<sup>2</sup>)</code> với ma trận kề), gọn và lợi hơn trên <strong>đồ thị dày</strong>.</li>
  <li><strong>"Vì sao trình biên dịch và máy tính bỏ túi hay đổi biểu thức trung tố sang hậu tố (Reverse Polish Notation)?"</strong><br>
    <em>Cách trả lời ngắn:</em> Ký pháp hậu tố (duyệt postorder cây biểu thức) bỏ sạch mọi dấu ngoặc và không còn nhập nhằng thứ tự ưu tiên phép toán. Chỉ cần quét một lượt trái→phải với đúng một ngăn xếp là tính xong trong <code>O(n)</code> — đó cũng là cách bytecode của máy ảo JVM hoạt động. (Xem thêm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">DSA Interview 5.1 — Duyệt cây DFS/BFS</a>.)</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><em>Lưu ý: Mục ngắn này nằm ngoài syllabus FLM của MAD101 và KHÔNG ra trong đề thi cuối kỳ.</em></p>
<p>Vì sao bài toán chu trình Euler có điều kiện kiểm trong 2 giây (độ phức tạp tuyến tính <code>O(|V| + |E|)</code>), còn bài toán chu trình Hamilton lại không có điều kiện cần-đủ gọn nhẹ nào? Trong lý thuyết độ phức tạp tính toán, quyết định xem một đồ thị bất kỳ có chu trình Hamilton hay không là bài toán <strong>NP-complete</strong> (NP-đầy đủ): nếu ai đó đưa sẵn một chu trình đi qua mọi đỉnh thì bạn kiểm chứng rất nhanh trong thời gian đa thức, nhưng đến nay chưa ai tìm được thuật toán thời gian đa thức giải cho mọi đồ thị. Trái lại, điều kiện Euler chỉ phụ thuộc cục bộ vào tính chẵn/lẻ bậc đỉnh cộng tính liên thông, nên thuật toán Hierholzer dựng xong chu trình Euler trong thời gian tuyến tính. Khoảng cách độ phức tạp đó giải thích vì sao đề FE hay bắt bạn <em>chứng minh có</em> chu trình Euler bằng bậc đỉnh, còn với Hamilton lại hay bắt bạn <em>phản bác</em> bằng cấu trúc phá hỏng (đỉnh bậc 1, đỉnh cắt, lưỡng phân lệch cỡ).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Đề Mini-FE bấm giờ (10 câu · đủ 8 chương + Dijkstra &amp; Huffman · đồng hồ 12 phút = 72 giây/câu, đúng chuẩn nhịp FE thật):</strong> Lấy giấy nháp trắng, bật đồng hồ đếm ngược 12 phút và tự giải bằng tay TRƯỚC cả 10 câu theo đúng nhịp Lượt 1 → Lượt 2, mỗi câu chạy ít nhất 1 phép tự kiểm 10 giây. Hết giờ mới chạy tệp Python bên dưới để đối chiếu từng đáp số.</p>
  <ol>
    <li><strong>[Ch1]</strong> Viết mệnh đề <em>phản đảo (contrapositive)</em> — đừng viết nhầm đảo (converse)! — của câu: "Nếu <code>n</code> chia hết cho 6, thì <code>n</code> là số chẵn."</li>
    <li><strong>[Ch2]</strong> Cho <code>A = {1, 2, 2, 3, 4, 5, 5}</code>, tìm <code>|A|</code> và <code>|P(A)|</code>. Đồng thời xác định <code>f: ℤ → ℤ</code>, <code>f(n) = n + 5</code> có phải song ánh không.</li>
    <li><strong>[Ch3]</strong> Tìm số nguyên <code>n</code> nhỏ nhất sao cho <code>f(x) = (x<sup>4</sup> log x + x<sup>2</sup>) / (x<sup>2</sup> + 3)</code> là <code>O(x<sup>n</sup>)</code>.</li>
    <li><strong>[Ch4]</strong> Tính <code>−95 mod 19</code> và <code>−95 mod 17</code> theo thuật toán chia Rosen (tự kiểm <code>0 ≤ r &lt; d</code>).</li>
    <li><strong>[Ch5]</strong> Cho <code>f(0) = 1, f(1) = 2</code>, và <code>f(n) = 2 · f(n − 1) − f(n − 2) + 1</code> với <code>n ≥ 2</code>. Tính <code>f(4)</code>.</li>
    <li><strong>[Ch6]</strong> Có bao nhiêu hàm đơn ánh (a) từ tập 3 phần tử vào tập 5 phần tử, và (b) từ tập 5 phần tử vào tập 3 phần tử?</li>
    <li><strong>[Ch7]</strong> Với đồ thị bánh xe <code>W<sub>6</sub></code>, tìm <code>|V|</code>, <code>|E|</code>, số chữ số <code>1</code> trong ma trận kề, và xác định có chu trình Euler không.</li>
    <li><strong>[Ch8]</strong> Một cây 5-phân đầy đủ có <code>41</code> lá. Tìm số đỉnh trong <code>i</code>, tổng số đỉnh <code>n</code> và số cạnh <code>|E|</code> (tự kiểm <code>i + l = n</code> và <code>|E| = n − 1</code>).</li>
    <li><strong>[Ch7 — Dijkstra]</strong> Trên đồ thị vô hướng có trọng số 5 đỉnh với các cạnh <code>AB = 3, AC = 3, BC = 2, BD = 4, CD = 1, CE = 6, DE = 2</code>, chạy tay Dijkstra từ <code>A</code> với quy ước <strong>hoà theo chữ cái</strong>. Tìm thứ tự chốt đỉnh vào <code>S</code> và khoảng cách ngắn nhất từ <code>A</code> tới <code>E</code>.</li>
    <li><strong>[Ch8 — Huffman]</strong> Dựng mã Huffman cho 4 ký tự có xác suất <code>A: 0.45, B: 0.25, C: 0.20, D: 0.10</code>. Tính độ dài bit trung bình mỗi ký tự và tự kiểm bằng tổng trọng số các nút trong vừa gộp.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn làm đúng tối thiểu 8 / 10 câu trong 12 phút trên giấy VÀ mọi kết quả khớp tuyệt đối với output Python bên dưới (<code>P1: True</code>, <code>P2: 5 / 32 / bijective</code>, <code>P3: n = 3</code>, <code>P4: 0 / 7</code>, <code>P5: 11</code>, <code>P6: 60 / 0</code>, <code>P7: 7 / 12 / 24 / False</code>, <code>P8: i = 10, n = 51, edges = 50</code>, <code>P9: A,B,C,D,E / dist = 6</code>, <code>P10: avg = 1.85</code>).</p>
</div>
<pre><code class="language-python">import heapq
import math

print("=== Mini-FE (10 questions across 8 chapters) Self-Check Answers ===")

# P1 (Ch1 Logic): Phản đảo của "Nếu n chia hết cho 6 thì n chẵn"
p1_ok = all(((n % 6 == 0) &lt;= (n % 2 == 0)) == ((n % 2 != 0) &lt;= (n % 6 != 0)) for n in range(-20, 21))
print(f"P1 (Ch1): Contrapositive holds on -20..20 = {p1_ok}")

# P2 (Ch2 Sets/Functions): Phần tử lặp trong tập hợp + song ánh trên Z
A2 = {1, 2, 2, 3, 4, 5, 5}
print(f"P2 (Ch2): |A| = {len(A2)}, |P(A)| = {2 ** len(A2)}; f(n) = n + 5 on Z -&gt; Z is bijective")

# P3 (Ch3 Big-O): Số nguyên n nhỏ nhất để (x^4 * log(x) + x^2) / (x^2 + 3) là O(x^n)
ratios = [((x ** 4 * math.log2(x) + x ** 2) / (x ** 2 + 3)) / (x ** 3) for x in [10, 100, 1000, 10000]]
print(f"P3 (Ch3): f(x)/x^3 for x=10..10^4 = {[round(r, 4) for r in ratios]} -&gt; bounded, n = 3")

# P4 (Ch4 Number Theory): (-95 mod 19) và (-95 mod 17)
print(f"P4 (Ch4): -95 mod 19 = {-95 % 19}, -95 mod 17 = {-95 % 17} (check: 17*(-6) + 7 = {17 * (-6) + 7})")

# P5 (Ch5 Recursion): f(0) = 1, f(1) = 2, f(n) = 2*f(n-1) - f(n-2) + 1 -&gt; tìm f(4)
f = [1, 2]
for k in range(2, 5):
    f.append(2 * f[k - 1] - f[k - 2] + 1)
print(f"P5 (Ch5): f(0..4) = {f} =&gt; f(4) = {f[4]}")

# P6 (Ch6 Counting): Đếm hàm đơn ánh
print(f"P6 (Ch6): P(5, 3) = {math.perm(5, 3)}, P(3, 5) = 0")

# P7 (Ch7 Graphs): Đồ thị bánh xe W_6
v_w6, e_w6 = 7, 12
print(f"P7 (Ch7): W_6 has |V|={v_w6}, |E|={e_w6}, adj_1s={2 * e_w6}, Euler_circuit=False (6 odd vertices)")

# P8 (Ch8 Trees): Cây 5-phân đầy đủ có 41 lá
m8, l8 = 5, 41
i8 = (l8 - 1) // (m8 - 1)
n8 = i8 + l8
e8 = n8 - 1
print(f"P8 (Ch8): Full 5-ary tree l={l8} =&gt; i={i8}, n={n8}, edges={e8}")

# P9 (Ch7 Dijkstra): Phá hoà theo chữ cái từ A tới E
verts9 = ["A", "B", "C", "D", "E"]
edges9 = [("A", "B", 3), ("A", "C", 3), ("B", "C", 2), ("B", "D", 4), ("C", "D", 1), ("C", "E", 6), ("D", "E", 2)]
adj9 = {v: [] for v in verts9}
for u, v, w in edges9:
    adj9[u].append((v, w))
    adj9[v].append((u, w))
dist9 = {v: 10**9 for v in verts9}
dist9["A"] = 0
S9, order9 = set(), []
for _ in verts9:
    u = min((v for v in verts9 if v not in S9), key=lambda v: (dist9[v], v))
    S9.add(u)
    order9.append(u)
    for nb, w in adj9[u]:
        if nb not in S9 and dist9[u] + w &lt; dist9[nb]:
            dist9[nb] = dist9[u] + w
print(f"P9 (Ch7 Dijkstra): order = {','.join(order9)}, dist(A, E) = {dist9['E']} (path A-&gt;C-&gt;D-&gt;E)")

# P10 (Ch8 Huffman): A:0.45, B:0.25, C:0.20, D:0.10
h_freqs = [("A", 0.45), ("B", 0.25), ("C", 0.20), ("D", 0.10)]
pq = [(p, idx, s) for idx, (s, p) in enumerate(h_freqs)]
heapq.heapify(pq)
nxt = len(pq)
merged = []
while len(pq) &gt; 1:
    w1, _, n1 = heapq.heappop(pq)
    w2, _, n2 = heapq.heappop(pq)
    mw = round(w1 + w2, 10)
    merged.append(mw)
    heapq.heappush(pq, (mw, nxt, (n1, n2)))
    nxt += 1
lengths10 = {}


def get_lens(node, d):
    if isinstance(node, str):
        lengths10[node] = d
    else:
        get_lens(node[0], d + 1)
        get_lens(node[1], d + 1)


get_lens(pq[0][2], 0)
sorted_lens10 = {s: lengths10[s] for s, _ in h_freqs}
avg10 = sum(p * lengths10[s] for s, p in h_freqs)
print(f"P10 (Ch8 Huffman): lengths = {sorted_lens10}, avg_bits = {avg10:.2f} (internal sum = {sum(merged):.2f})")</code></pre>
<div class="out">=== Mini-FE (10 questions across 8 chapters) Self-Check Answers ===
P1 (Ch1): Contrapositive holds on -20..20 = True
P2 (Ch2): |A| = 5, |P(A)| = 32; f(n) = n + 5 on Z -&gt; Z is bijective
P3 (Ch3): f(x)/x^3 for x=10..10^4 = [0.3235, 0.0664, 0.01, 0.0013] -&gt; bounded, n = 3
P4 (Ch4): -95 mod 19 = 0, -95 mod 17 = 7 (check: 17*(-6) + 7 = -95)
P5 (Ch5): f(0..4) = [1, 2, 4, 7, 11] =&gt; f(4) = 11
P6 (Ch6): P(5, 3) = 60, P(3, 5) = 0
P7 (Ch7): W_6 has |V|=7, |E|=12, adj_1s=24, Euler_circuit=False (6 odd vertices)
P8 (Ch8): Full 5-ary tree l=41 =&gt; i=10, n=51, edges=50
P9 (Ch7 Dijkstra): order = A,B,C,D,E, dist(A, E) = 6 (path A-&gt;C-&gt;D-&gt;E)
P10 (Ch8 Huffman): lengths = {'A': 1, 'B': 2, 'C': 3, 'D': 3}, avg_bits = 1.85 (internal sum = 1.85)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Contrapositive (Mệnh đề phản đảo, ¬q → ¬p)</span><span class="v">Biến thể duy nhất tương đương logic với <code>p → q</code>; không nhầm với converse (đảo, <code>q → p</code>).</span></div>
  <div class="kv"><span class="k">Sanity check / Invariant (Tự kiểm nhanh / Bất biến)</span><span class="v">Phép kiểm cấu trúc 5–15 giây (thử <code>n</code> nhỏ, tổng bậc chẵn, <code>n − 1</code> cạnh, <code>0 ≤ r &lt; d</code>) để bắt lỗi tính tay.</span></div>
  <div class="kv"><span class="k">Bijection (Song ánh — Đơn ánh &amp; Toàn ánh)</span><span class="v">Hàm ánh xạ 1-1 phủ kín đối miền; kết luận phụ thuộc chặt vào miền/đối miền (<code>ℤ</code> khác hẳn <code>ℝ</code>).</span></div>
  <div class="kv"><span class="k">Division Algorithm (Thuật toán chia Rosen)</span><span class="v">Viết <code>a = dq + r</code> với số dư không âm <code>0 ≤ r &lt; d</code> kể cả khi <code>a &lt; 0</code>.</span></div>
  <div class="kv"><span class="k">Euler vs. Hamilton (Chu trình/Đường đi Euler &amp; Hamilton)</span><span class="v">Euler đi qua mọi <strong>cạnh</strong> 1 lần (kiểm số đỉnh bậc lẻ); Hamilton đi qua mọi <strong>đỉnh</strong> 1 lần (loại bằng đỉnh bậc 1, đỉnh cắt, lưỡng phân lệch cỡ).</span></div>
  <div class="kv"><span class="k">Prim vs. Kruskal (Thuật toán tìm cây khung nhỏ nhất)</span><span class="v">Cùng ra MST có <code>n − 1</code> cạnh và cùng tổng trọng số nhỏ nhất, nhưng thứ tự thêm cạnh khác nhau (mở rộng 1 cây vs. sắp cạnh toàn cục).</span></div>
  <div class="kv"><span class="k">Prefix / Postfix Notation (Ký pháp tiền tố / hậu tố)</span><span class="v">Biểu thức không ngoặc từ duyệt preorder (tính phải→trái) và postorder (tính trái→phải).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đề thi cuối kỳ MAD101 gồm <strong>50 câu chấm máy trong 60 phút</strong> (~72 giây/câu), chiếm <strong>40% điểm môn</strong>, phủ cả 8 chương (≥ 6 câu/chương FLM), yêu cầu sàn <strong>FE ≥ 4.0</strong> (20/50 câu đúng) và tổng môn ≥ 5.0.</li>
  <li>Áp dụng <strong>chiến lược 60 phút chia 3 lượt</strong>: Lượt 1 (25 phút) quét trọn 50 câu khoá 25–30 câu dễ; Lượt 2 (25 phút) giải câu chạy bảng; Lượt 3 (10 phút) gỡ câu khó, câu "chọn HAI" và bảo đảm không bỏ trống câu nào.</li>
  <li>Với câu <strong>"chọn HAI"</strong>, kiểm từng phương án như câu Đúng/Sai độc lập (loại 2 phương án sai tăng gấp ba xác suất trúng từ 10% lên 33.33%); chỉ chọn <strong>"None of the other choices is correct"</strong> sau khi tự tính và tự kiểm ra con số chính xác.</li>
  <li>Chạy đều <strong>5 phép tự kiểm 10 giây</strong>: thử <code>n = 1, 2</code> vào công thức chữ, kiểm tổng bậc chẵn &amp; <code>2|E|</code> số 1 trong ma trận kề, kiểm <code>n − 1</code> cạnh và <code>i + l = n</code> cho cây, kiểm <code>(a mod d) + (−a mod d) = d</code>.</li>
  <li>Phân biệt rạch ròi <strong>7 cặp hay nhầm</strong>: Converse/Contrapositive, <code>∀∃</code>/<code>∃∀</code>, đơn–toàn ánh trên <code>ℤ</code> vs. <code>ℝ</code>, <code>mod</code> số âm Rosen vs. C/Java, Euler/Hamilton, thứ tự cạnh Prim/Kruskal, và thứ tự toán hạng Tiền tố (phải→trái) vs. Hậu tố (trái→phải).</li>
  <li>Bước tiếp theo: làm thử đề luyện tổng hợp 8 chương ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">Bài 9.3 (Đề luyện tổng hợp + Mốc dự án cuối)</a> và bấm giờ làm đề FE thật trong Phòng thi MAD101.</li>
</ul>

<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi cuối kỳ FE MAD101 thật (50 câu / 60 phút)</span><span class="lc-sub">Ngân hàng đề FE bấm giờ thật trong Phòng thi — tập dượt chiến lược 3 lượt trên trọn bộ 50 câu.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Bài 9.1 — Cách làm bài Progress Test MAD101</span><span class="lc-sub">Ôn nhanh bộ 7 quy trình giải nhanh (bảng chân trị, đếm, luỹ thừa mô-đun, Dijkstra, Huffman, ngăn xếp cây) trước khi vào đề FE.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 9.3 — Đề luyện tổng hợp có lời giải + Mốc dự án cuối</span><span class="lc-sub">Bộ bài tập tổng hợp đủ 8 chương kèm lời giải chi tiết và phần hoàn thiện, bảo vệ dự án discrete-toolkit.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">DSA Interview 10.4 — Bài test online (OA) &amp; chiến lược thời gian</span><span class="lc-sub">Mang đúng tư duy phân bổ thời gian, kiểm ca biên và bất biến sang bài thi kỹ thuật đi làm thật.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình và bộ bài tập đại học miễn phí của MIT về logic, số học, truy hồi, đồ thị và cây.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python 3 — mô-đun math</span><span class="lc-sub">Tra cứu chính thức các hàm gcd, lcm, comb, perm, factorial và sàn/trần dùng kiểm mọi phép tính toán rời rạc.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — 🧪 Comprehensive Mock Exam + 🛠 Final Project Milestone (Polish & Defense)|||9.3 — 🧪 Đề luyện tổng hợp có lời giải + 🛠 Mốc dự án cuối (hoàn thiện + bảo vệ)",
      slug: "mad101-d9-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Đề luyện tổng hợp cả môn MAD101 gồm 16 câu chuẩn Final Exam phủ đủ 8 CLO (gợi ý 3 bậc, rubric thang 10, lời giải chi tiết + Python kiểm) và Mốc dự án cuối hoàn thiện, bảo vệ discrete-toolkit.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 9 · Final Lab 9.3 · Comprehensive Mock Exam (CLO1–CLO8) + Final Project Defense</span>
<h2>Comprehensive Mock Final Exam with Full Solutions &amp; Final Project Milestone: Polish and Defend <code>discrete-toolkit</code></h2>
<p class="lead">Reading exam strategies in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Lesson 9.1 (How to Take Progress Tests)</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2 (How to Take the Final Exam)</a> is only half the battle — real confidence comes from sitting down with a clock, solving an authentic multi-chapter exam covering every single CLO without opening your notes, and defending your working code live. This final Lab brings together the entire MAD101 course (<strong>CLO1–CLO8</strong> · Rosen Ch. 1–11 · FLM Sessions 1–60) in two concrete deliverables: (1) a <strong>16-question timed Mock Final Exam (20 minutes, 2 questions per CLO)</strong> featuring single-choice, “Choose TWO”, “None of the other choices is correct”, pseudocode tracing, and hand-worked Dijkstra/Huffman/MST tables — with 3-tier hints, a 10-point FLM grading rubric, and full step-by-step solutions verified by real Python runs; and (2) <strong>Final Project Milestone (9 of 9)</strong> to integrate, end-to-end test, tag (<code>v1.0-final</code>), and rehearse the live defense of your <code>discrete-toolkit</code> Programming Assignment.</p>

<div class="callout warn"><p><strong>FLM Syllabus &amp; Pass-Rule Check (sylID 13144 · Decision 932/QĐ-ĐHFPT):</strong> To pass MAD101, <strong>every graded component must be &gt; 0</strong>, your <strong>Final Exam (40%, 50 computer-graded questions / 60 min, ≥ 6 questions per chapter) must be ≥ 4.0/10</strong> (at least 20/50 correct), and your <strong>overall average must be ≥ 5.0/10</strong>. Meanwhile, the <strong>Programming Assignment (10%)</strong> officially grades <strong>LO3, LO4, LO7, and LO8</strong> (Algorithms/Big-O, Number Theory, Graphs, Trees) with <strong>source code ≤ 50%</strong> and <strong>in-class instructor defense ≥ 50%</strong>. Treat this Lab as your full dress rehearsal for both the Final Exam room and the live code defense.</p></div>

<p><strong>How to run this dress rehearsal properly:</strong> Set a strict <strong>20-minute timer</strong> (75 seconds/question — matching the real FE pace of ~72 seconds/question) and complete Questions 1–16 on blank paper <em>before</em> looking at the hints or solutions. Apply the 3-pass strategy and 10-second self-checks from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2</a>. Only after time expires should you open the solutions, run the Python verifiers, score yourself on the rubric, and then complete the Final Project polish and 8-question defense rehearsal before taking <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-4-quiz">Lesson 9.4 (Comprehensive Final Quiz)</a>.</p>

<h3>1. Eight-CLO Exam Blueprint &amp; Pre-Exam Dress-Rehearsal Map</h3>
<p>Every question on the MAD101 Final Exam belongs to one of the 8 Course Learning Outcomes (CLOs). Use this blueprint before you start the timer to see how the 16 questions below mirror all 8 CLOs — and after grading, jump straight back to the exact chapter where you lost marks:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CLO1 · Logic &amp; Proofs (Q1–Q2 · Rosen 1.1–1.6 · FLM 1.1–1.5)</div><div class="lz-nsub">Keywords: <code>logically equivalent</code>, <code>contrapositive</code>, <code>negation of ∀/∃</code>, <code>valid argument</code>. Core checks: <code>p → q ≡ ¬p ∨ q</code>, order of <code>∀x ∃y</code> vs. <code>∃y ∀x</code>, and spotting affirming-the-consequent fallacies. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3–1.7</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CLO2 · Sets, Functions &amp; Sequences (Q3–Q4 · Rosen 2.1–2.4 · FLM 2.1–2.4)</div><div class="lz-nsub">Keywords: <code>bit string</code>, <code>power set</code>, <code>one-to-one</code>, <code>onto</code>, <code>summation</code>. Core checks: bit-string set difference <code>A &amp; ~B</code>, <code>|P(S)| = 2<sup>|S|</sup></code>, domain <code>ℤ</code> vs. <code>ℝ</code> for onto, and shifted summation lower limits (<code>k = 5</code> vs. <code>k = 1</code>). Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">2.3–2.6</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CLO3 · Algorithms &amp; Big-O (Q5–Q6 · Rosen 3.1–3.3 · FLM 3.1–3.3 · PA Core)</div><div class="lz-nsub">Keywords: <code>binary search</code>, <code>number of additions</code>, <code>best big-O estimate</code>. Core checks: Rosen 1-based Binary Search (<code>while i &lt; j</code>, <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code> — never stops early!), triangular loop sum <code>n(n + 1)/2</code>, and rational growth dominance. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2–3.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CLO4 · Number Theory (Q7–Q8 · Rosen 4.1–4.3, 4.5–4.6 · FLM 3.4–3.6 · PA Core)</div><div class="lz-nsub">Keywords: <code>mod</code> (negative!), <code>hexadecimal to binary</code>, <code>Euclidean algorithm</code>, <code>linear congruence</code>. Core checks: Rosen remainder <code>0 ≤ r &lt; d</code>, binary modular exponentiation, Euclid division count, and modular inverse verification. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2–4.6</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CLO5 · Induction &amp; Recursion (Q9–Q10 · Rosen 5.1–5.4 · FLM 4.1–4.4)</div><div class="lz-nsub">Keywords: <code>base case</code>, <code>recursively defined set</code>, <code>find f(5)</code>. Core checks: testing small <code>n = 1, 2, 3, 4, 5</code> explicitly (do not guess where an inequality turns true!), iterating 2-step recurrences carefully, and spotting modulo/parity invariants in recursive sets. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2–5.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">CLO6 · Counting &amp; Recurrences (Q11–Q12 · Rosen 6.1, 6.3, 8.1, 8.3 · FLM 5.1, 7.1, 7.3)</div><div class="lz-nsub">Keywords: <code>divisible by … or …</code>, <code>one-to-one functions</code>, <code>divide-and-conquer</code>. Core checks: Inclusion–Exclusion with <code>lcm(a, b)</code> (NOT <code>a·b</code>!), <code>P(n, r)</code> vs. <code>C(n, r)</code>, and Rosen&#39;s Master Theorem comparing <code>a</code> vs. <code>b<sup>d</sup></code>. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a> &amp; <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">CLO7 · Graphs &amp; Dijkstra (Q13–Q14 · Rosen 10.1–10.6 · FLM 9.1–9.6 · PA Core)</div><div class="lz-nsub">Keywords: <code>wheel W<sub>n</sub></code>, <code>Euler circuit</code>, <code>adjacency matrix</code>, <code>shortest path</code>. Core checks: Handshaking <code>Σ deg = 2|E|</code>, Rosen&#39;s <code>W<sub>n</sub></code> has <code>n + 1</code> vertices &amp; <code>2n</code> edges, <code>K<sub>m,n</sub></code> has <code>m<sup>2</sup> + n<sup>2</sup></code> zeros, and Dijkstra step table with triangle-inequality check. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.2–7.7</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">CLO8 · Trees, Huffman &amp; MST (Q15–Q16 · Rosen 11.1–11.5 · FLM 10.1–10.5 · PA Core)</div><div class="lz-nsub">Keywords: <code>full m-ary tree</code>, <code>edges</code>, <code>postfix</code>, <code>Huffman coding</code>, <code>Prim</code>, <code>Kruskal</code>. Core checks: <code>e = m·i</code> &amp; <code>n = e + 1</code>, non-commutative stack order <code>a op b</code>, Huffman merge-sum shortcut, and Prim vs. Kruskal edge order. Review: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-3-ung-dung-cay">8.3</a> &amp; <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a>.</div></div></div>
</div>

<div class="formula"><span class="lbl">Last-Minute 8-Chapter Survival Formula Sheet (Rosen 1.1–11.5)</span><strong>Ch 1 Logic:</strong> &nbsp; p → q ≡ ¬p ∨ q ≡ ¬q → ¬p &nbsp;·&nbsp; ¬(p → q) ≡ p ∧ ¬q &nbsp;·&nbsp; ¬∀x (P(x) → Q(x)) ≡ ∃x (P(x) ∧ ¬Q(x))<br><strong>Ch 2 Sets/Sums:</strong> &nbsp; |P(S)| = 2<sup>|S|</sup> &nbsp;·&nbsp; Σ<sub>k=1</sub><sup>n</sup> k = n(n + 1)/2 &nbsp;·&nbsp; Σ<sub>k=1</sub><sup>n</sup> (2k − 1) = n<sup>2</sup> &nbsp;·&nbsp; Σ<sub>k=a</sub><sup>b</sup> = Σ<sub>1</sub><sup>b</sup> − Σ<sub>1</sub><sup>a−1</sup><br><strong>Ch 3–4 Big-O &amp; Mod:</strong> &nbsp; 1 &lt; log n &lt; √n &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; 2<sup>n</sup> &lt; n! &nbsp;·&nbsp; a = dq + r (0 ≤ r &lt; d) &nbsp;·&nbsp; gcd(a, b)·lcm(a, b) = ab<br><strong>Ch 5–6 Counting &amp; Master:</strong> &nbsp; |A ∪ B| = |A| + |B| − |A ∩ B| (multiples of lcm) &nbsp;·&nbsp; P(n, r) = n!/(n − r)!<br>f(n) = a·f(n/b) + c·n<sup>d</sup>: &nbsp; O(n<sup>d</sup>) if a &lt; b<sup>d</sup> &nbsp;·&nbsp; O(n<sup>d</sup> log n) if a = b<sup>d</sup> &nbsp;·&nbsp; O(n<sup>log<sub>b</sub> a</sup>) if a &gt; b<sup>d</sup><br><strong>Ch 7–8 Graphs &amp; Trees:</strong> &nbsp; Σ deg(v) = 2|E| &nbsp;·&nbsp; W<sub>n</sub>: n + 1 verts, 2n edges &nbsp;·&nbsp; K<sub>m,n</sub> adj zeros: m<sup>2</sup> + n<sup>2</sup><br>Full m-ary: n = m·i + 1, &nbsp; l = (m − 1)i + 1, &nbsp; e = m·i = n − 1 &nbsp;·&nbsp; Huffman L̄ = (sum of n − 1 merges) / (Σ w<sub>i</sub>) &nbsp;·&nbsp; MST edges = n − 1</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The Five Most Expensive Exam-Room Mistakes (And How Your 10-Second Checks Catch Them).</strong> (1) <em>Skipping “Choose TWO” or treating “None of the other choices is correct” as a decoy:</em> on real FPTU Final Exams, both formats appear regularly — never pick one option on a Choose-TWO question, and when your verified hand calculation + 10-second check contradicts options A–D (as in Q8 below), trust the math and select <strong>None of the other choices is correct</strong>. (2) <em>Applying LeetCode Binary Search instead of Rosen Algorithm 3:</em> Rosen&#39;s loop condition is <code>while i &lt; j</code> and <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>; even when <code>a<sub>m</sub> == x</code>, Rosen does <strong>not</strong> return immediately — it sets <code>j := m</code> and keeps halving until <code>i == j</code>! (3) <em>Using <code>a·b</code> instead of <code>lcm(a, b)</code> in Inclusion–Exclusion:</em> numbers divisible by both 4 and 6 are multiples of <code>lcm(4, 6) = 12</code>, NOT <code>24</code>! (4) <em>Using C/Java&#39;s negative remainder rule for <code>(−a) mod d</code>:</em> under Rosen 4.1, remainder <code>r</code> is always in <code>[0, d − 1]</code>, so <code>(a mod d) + ((−a) mod d) = d</code> whenever <code>d ∤ a</code>. (5) <em>Plugging edge count <code>e</code> into vertex slot <code>n</code> in full <code>m</code>-ary trees, or confusing Prim&#39;s edge order with Kruskal&#39;s:</em> always write <code>n = e + 1</code> and <code>i = e / m</code> first, and trace Prim from its stated root while Kruskal scans globally sorted edges.</p></div>

<h3>2. Full-Course Mock Final Exam (16 Questions · 8 CLOs · 20-Minute Timed Run)</h3>
<p>First, save and run the starter verification toolkit (<code>01-khoi-dau-lab9.py</code>) so it is ready on your machine <em>after</em> your 20-minute pen-and-paper run (<code>python3 01-khoi-dau-lab9.py</code> on Mac/Linux or <code>py 01-khoi-dau-lab9.py</code> on Windows). Then close the terminal, start a 20-minute countdown, and solve Questions 1–16 strictly on paper.</p>

<pre><code class="language-python"># Starter toolkit for Lab 9.3 — Quick self-check helpers across all 8 CLOs
import heapq
import math
from itertools import product


def check_equivalence(expr_a, expr_b, n_vars):
    """Verify logical equivalence over all 2^n truth assignments."""
    for vals in product([True, False], repeat=n_vars):
        if expr_a(*vals) != expr_b(*vals):
            return False, vals
    return True, None


def mod_rosen(a, d):
    """Rosen division algorithm: a = d*q + r with 0 &lt;= r &lt; d (d &gt; 0)."""
    q = a // d
    r = a - d * q
    return q, r


def fast_mod_pow(base, exp, mod):
    """Binary exponentiation modulo mod (Rosen 4.2 Algorithm 5)."""
    res = 1
    power = base % mod
    e = exp
    while e &gt; 0:
        if e &amp; 1:
            res = (res * power) % mod
        power = (power * power) % mod
        e &gt;&gt;= 1
    return res


def dijkstra_quick(verts, edges, start):
    """Dijkstra shortest paths on non-negative weighted undirected graph."""
    adj = {v: [] for v in verts}
    for u, v, w in edges:
        if w &lt; 0:
            raise ValueError("Dijkstra requires non-negative weights")
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = {v: math.inf for v in verts}
    dist[start] = 0
    order = []
    pq = [(0, start)]
    seen = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in seen:
            continue
        seen.add(u)
        order.append(u)
        for v, w in adj[u]:
            if d + w &lt; dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist, order


def huffman_avg_len(freqs):
    """Return optimal Huffman average bit length via merge-sum shortcut."""
    heap = [(w, i, s) for i, (s, w) in enumerate(sorted(freqs.items()))]
    heapq.heapify(heap)
    uid = len(heap)
    merge_sum = 0.0
    while len(heap) &gt; 1:
        w1, _, a = heapq.heappop(heap)
        w2, _, b = heapq.heappop(heap)
        wn = round(w1 + w2, 10)
        merge_sum = round(merge_sum + wn, 10)
        heapq.heappush(heap, (wn, uid, (a, b)))
        uid += 1
    return merge_sum / sum(freqs.values())


# Quick smoke test across core exam tools
eq_ok, _ = check_equivalence(lambda p, q: (not p) or q, lambda p, q: (not (not q)) or (not p), 2)
assert eq_ok is True
assert mod_rosen(-11, 3) == (-4, 1)
assert fast_mod_pow(3, 13, 17) == pow(3, 13, 17)
d_sample, ord_sample = dijkstra_quick(["A", "B", "C"], [("A", "B", 2), ("B", "C", 3), ("A", "C", 6)], "A")
assert d_sample["C"] == 5 and ord_sample == ["A", "B", "C"]
avg_sample = huffman_avg_len({"a": 0.5, "b": 0.3, "c": 0.2})
assert abs(avg_sample - 1.5) &lt; 1e-9

print("Lab 9.3 starter toolkit ready!")
print("Check contrapositive equivalence:", eq_ok)
print("Rosen mod_rosen(-11, 3):", mod_rosen(-11, 3))
print("Fast mod pow 3^13 mod 17:", fast_mod_pow(3, 13, 17))
print("Sample Dijkstra A-&gt;C:", d_sample["C"], "| order:", ord_sample)
print(f"Sample Huffman L_bar: {avg_sample:.4f}")</code></pre>
<div class="out">Lab 9.3 starter toolkit ready!
Check contrapositive equivalence: True
Rosen mod_rosen(-11, 3): (-4, 1)
Fast mod pow 3^13 mod 17: 12
Sample Dijkstra A-&gt;C: 5 | order: ['A', 'B', 'C']
Sample Huffman L_bar: 1.5000</div>

<h4>Part I — Logic, Sets, Functions &amp; Algorithms (CLO1–CLO3 · Q1–Q6)</h4>
<ol>
  <li><strong>Q1 (CLO1 · Rosen 1.1, 1.3):</strong> Which of the following compound propositions is/are <strong>logically equivalent</strong> to <code>p → (q → r)</code>?<br>
    <code>(i) (p ∧ q) → r</code> &nbsp;&nbsp;&nbsp; <code>(ii) (p → q) → r</code><br>
    A. Both (i) and (ii) &nbsp;|&nbsp; B. Only (i) &nbsp;|&nbsp; C. Only (ii) &nbsp;|&nbsp; D. Neither (i) nor (ii)</li>

  <li><strong>Q2 (CLO1 · Rosen 1.4–1.6 · <em>Choose TWO</em>):</strong> Where the domain for <code>x, y</code> is the set of all integers <code>ℤ</code>, select the <strong>TWO</strong> correct statements:<br>
    A. <code>∀x ∃y (x + y = 5)</code> is TRUE.<br>
    B. <code>∃y ∀x (x + y = 5)</code> is TRUE.<br>
    C. The negation of <code>∀x (P(x) → Q(x))</code> is logically equivalent to <code>∃x (P(x) ∧ ¬Q(x))</code>.<br>
    D. The argument “<code>p → q</code> and <code>q</code>; therefore <code>p</code>” is a valid rule of inference.</li>

  <li><strong>Q3 (CLO2 · Rosen 2.1–2.2):</strong> Let the universal set be <code>U = {0, 1, 2, 3, 4, 5, 6, 7}</code> (ordered left to right). Subset <code>A</code> has bit string <code>10110010</code> and subset <code>B</code> has bit string <code>01101011</code>. Find the bit string representing the set difference <code>A − B</code> and the cardinality of its power set <code>|P(A − B)|</code>:<br>
    A. <code>00100010</code> and <code>4</code> &nbsp;|&nbsp; B. <code>11011001</code> and <code>32</code> &nbsp;|&nbsp; C. <code>10010000</code> and <code>4</code> &nbsp;|&nbsp; D. <code>10010000</code> and <code>2</code></li>

  <li><strong>Q4 (CLO2 · Rosen 2.3–2.4):</strong> Let <code>f: ℤ → ℤ</code> be defined by <code>f(n) = 3n + 1</code>, and let <code>S = Σ<sub>k=5</sub><sup>14</sup> (2k − 1)</code>. Which statement is correct?<br>
    A. <code>f</code> is a bijection, and <code>S = 196</code> &nbsp;|&nbsp; B. <code>f</code> is one-to-one but NOT onto <code>ℤ</code>, and <code>S = 180</code> &nbsp;|&nbsp; C. <code>f</code> is one-to-one but NOT onto <code>ℤ</code>, and <code>S = 153</code> &nbsp;|&nbsp; D. <code>f</code> is onto <code>ℤ</code> but NOT one-to-one, and <code>S = 180</code></li>

  <li><strong>Q5 (CLO3 · Rosen 3.1):</strong> Trace <strong>Rosen&#39;s Binary Search (Algorithm 3, 1-based indexing)</strong> for target <code>x = 19</code> on the sorted 10-element list <code>[2, 5, 8, 11, 14, 17, 19, 23, 28, 31]</code>, where the loop runs <code>while i &lt; j</code>, computes <code>m := ⌊(i + j) / 2⌋</code>, and executes <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>. What is the exact sequence of middle elements <code>a<sub>m</sub></code> compared inside the <code>while</code> loop, and the final returned location?<br>
    A. <code>14, 23, 19</code> and location <code>7</code> &nbsp;|&nbsp; B. <code>14, 23, 17, 19</code> and location <code>7</code> &nbsp;|&nbsp; C. <code>14, 23, 19, 17</code> and location <code>7</code> &nbsp;|&nbsp; D. <code>17, 23, 19</code> and location <code>6</code></li>

  <li><strong>Q6 (CLO3 · Rosen 3.2–3.3):</strong> Consider the pseudocode segment <code>t := 0; for i := 1 to n do for j := i to n do t := t + i * j</code> and the function <code>f(x) = (3x<sup>4</sup> + 5x<sup>2</sup> log<sub>2</sub> x) / (x<sup>2</sup> + 1)</code>. How many times is the addition <code>t := t + i * j</code> executed when <code>n = 12</code>, and what is the tightest big-O estimate of <code>f(x)</code>?<br>
    A. <code>78</code> additions and <code>O(x<sup>2</sup>)</code> &nbsp;|&nbsp; B. <code>66</code> additions and <code>O(x<sup>2</sup>)</code> &nbsp;|&nbsp; C. <code>144</code> additions and <code>O(x<sup>2</sup> log x)</code> &nbsp;|&nbsp; D. <code>78</code> additions and <code>O(x<sup>4</sup>)</code></li>
</ol>

<h4>Part II — Number Theory, Induction, Recursion &amp; Counting (CLO4–CLO6 · Q7–Q12)</h4>
<ol start="7">
  <li><strong>Q7 (CLO4 · Rosen 4.1–4.2):</strong> Under Rosen&#39;s division algorithm (<code>0 ≤ r &lt; d</code>), let <code>a = 197 mod 23</code> and <code>b = (−197) mod 23</code>. Compute <code>a − b</code>, and use fast modular exponentiation to compute <code>5<sup>41</sup> mod 19</code>:<br>
    A. <code>a − b = 26</code> and <code>5<sup>41</sup> mod 19 = 9</code> &nbsp;|&nbsp; B. <code>a − b = 3</code> and <code>5<sup>41</sup> mod 19 = 6</code> &nbsp;|&nbsp; C. <code>a − b = 3</code> and <code>5<sup>41</sup> mod 19 = 9</code> &nbsp;|&nbsp; D. <code>a − b = −3</code> and <code>5<sup>41</sup> mod 19 = 5</code></li>

  <li><strong>Q8 (CLO4 · Rosen 4.2–4.3, 4.5):</strong> Compute all three values: (i) convert hexadecimal <code>(2F5)<sub>16</sub></code> to binary (without leading zeros), (ii) find <code>gcd(462, 198)</code> and the number of divisions in the Euclidean algorithm, and (iii) find the unique solution <code>x ∈ {0, 1, …, 25}</code> to the linear congruence <code>7x ≡ 3 (mod 26)</code>:<br>
    A. <code>1011110101</code>, <code>gcd = 66</code> (3 divisions), <code>x = 19</code><br>
    B. <code>1011110101</code>, <code>gcd = 66</code> (2 divisions), <code>x = 15</code><br>
    C. <code>1011111001</code>, <code>gcd = 66</code> (2 divisions), <code>x = 19</code><br>
    D. <code>1011110101</code>, <code>gcd = 33</code> (3 divisions), <code>x = 19</code><br>
    E. None of the other choices is correct</li>

  <li><strong>Q9 (CLO5 · Rosen 5.1):</strong> Let <code>P(n)</code> be the statement <code>2<sup>n</sup> &gt; n<sup>2</sup></code> for positive integers <code>n</code>. Which set lists ALL values of <code>n ∈ {1, 2, 3, 4, 5, 6}</code> for which <code>P(n)</code> is TRUE, and what is the smallest positive integer <code>n<sub>0</sub></code> such that <code>P(n)</code> is TRUE for <em>all</em> <code>n ≥ n<sub>0</sub></code>?<br>
    A. <code>{5, 6}</code> and <code>n<sub>0</sub> = 5</code> &nbsp;|&nbsp; B. <code>{1, 5, 6}</code> and <code>n<sub>0</sub> = 5</code> &nbsp;|&nbsp; C. <code>{1, 4, 5, 6}</code> and <code>n<sub>0</sub> = 4</code> &nbsp;|&nbsp; D. <code>{1, 2, 5, 6}</code> and <code>n<sub>0</sub> = 5</code></li>

  <li><strong>Q10 (CLO5 · Rosen 5.3):</strong> Let <code>f</code> be defined recursively by <code>f(0) = 2</code>, <code>f(1) = 3</code>, and <code>f(n) = 2·f(n − 1) − f(n − 2) + 2</code> for <code>n ≥ 2</code>. Also let the set <code>S ⊆ ℤ × ℤ</code> be defined recursively by: Basis <code>(1, 2) ∈ S</code>; Recursive step: if <code>(a, b) ∈ S</code> then <code>(a + 3, b) ∈ S</code> and <code>(a, b + 2) ∈ S</code>. Find <code>f(5)</code> and the ONLY pair among <code>(10, 8), (9, 6), (7, 5), (4, 1)</code> that belongs to <code>S</code>:<br>
    A. <code>f(5) = 27</code> and <code>(10, 8)</code> &nbsp;|&nbsp; B. <code>f(5) = 25</code> and <code>(10, 8)</code> &nbsp;|&nbsp; C. <code>f(5) = 27</code> and <code>(9, 6)</code> &nbsp;|&nbsp; D. <code>f(5) = 18</code> and <code>(7, 5)</code></li>

  <li><strong>Q11 (CLO6 · Rosen 6.1, 6.3):</strong> (i) How many positive integers in <code>[1, 600]</code> are divisible by <code>4</code> or <code>6</code>? (ii) How many <strong>one-to-one</strong> (injective) functions exist from a set of <code>3</code> elements to a set of <code>7</code> elements?<br>
    A. <code>225</code> and <code>210</code> &nbsp;|&nbsp; B. <code>200</code> and <code>35</code> &nbsp;|&nbsp; C. <code>200</code> and <code>210</code> &nbsp;|&nbsp; D. <code>200</code> and <code>343</code></li>

  <li><strong>Q12 (CLO6 · Rosen 8.1, 8.3):</strong> Suppose <code>f(n) = 4·f(n / 2) + 3n<sup>2</sup></code> for powers of 2 with <code>f(1) = 2</code>. Find the exact value of <code>f(8)</code> and the tight big-O estimate of <code>f(n)</code> using Rosen&#39;s Master Theorem:<br>
    A. <code>f(8) = 704</code> and <code>O(n<sup>2</sup>)</code> &nbsp;|&nbsp; B. <code>f(8) = 704</code> and <code>O(n<sup>2</sup> log n)</code> &nbsp;|&nbsp; C. <code>f(8) = 512</code> and <code>O(n<sup>2</sup> log n)</code> &nbsp;|&nbsp; D. <code>f(8) = 704</code> and <code>O(n<sup>3</sup>)</code></li>
</ol>

<h4>Part III — Graphs, Shortest Paths, Trees, Huffman &amp; MST (CLO7–CLO8 · Q13–Q16)</h4>
<ol start="13">
  <li><strong>Q13 (CLO7 · Rosen 10.2–10.5 · <em>Choose TWO</em>):</strong> Select the <strong>TWO</strong> TRUE statements about undirected simple graphs (following Rosen&#39;s conventions):<br>
    A. The wheel graph <code>W<sub>7</sub></code> has exactly <code>14</code> edges.<br>
    B. The complete graph <code>K<sub>6</sub></code> has an Euler circuit.<br>
    C. The adjacency matrix of the complete bipartite graph <code>K<sub>3,5</sub></code> contains exactly <code>34</code> zeros.<br>
    D. There exists a simple undirected graph with degree sequence <code>5, 4, 3, 2, 1</code>.</li>

  <li><strong>Q14 (CLO7 · Rosen 10.6):</strong> Consider the weighted undirected graph on <code>{A, B, C, D, E, F}</code> with 9 edges: <code>A–B (4), A–C (2), B–C (1), B–D (5), C–D (8), C–E (10), D–E (2), D–F (6), E–F (3)</code>. Run <strong>Dijkstra&#39;s algorithm</strong> starting at <code>A</code> (breaking any tie alphabetically). What is the <strong>4th vertex</strong> added to the settled set <code>S</code> (counting <code>A</code> as 1st), and what is the shortest path length from <code>A</code> to <code>F</code>?<br>
    A. 4th vertex = <code>E</code>, shortest length = <code>14</code> &nbsp;|&nbsp; B. 4th vertex = <code>D</code>, shortest length = <code>14</code> &nbsp;|&nbsp; C. 4th vertex = <code>D</code>, shortest length = <code>13</code> &nbsp;|&nbsp; D. 4th vertex = <code>E</code>, shortest length = <code>13</code></li>

  <li><strong>Q15 (CLO8 · Rosen 11.1–11.3):</strong> Compute all three answers: (i) A <strong>full 4-ary tree</strong> has exactly <strong>52 edges</strong> — find its internal vertices <code>i</code> and leaves <code>l</code>; (ii) Evaluate the <strong>postfix</strong> expression <code>4 3 ↑ 16 − 8 / 5 2 * +</code> (where <code>↑</code> is exponentiation); (iii) Find the optimal <strong>Huffman</strong> average bit length <code>L̄</code> for symbols <code>{a: 0.35, b: 0.25, c: 0.18, d: 0.12, e: 0.10}</code>:<br>
    A. <code>i = 13, l = 40</code>; Postfix = <code>16</code>; <code>L̄ = 2.2200</code><br>
    B. <code>i = 13, l = 39</code>; Postfix = <code>16</code>; <code>L̄ = 2.2200</code><br>
    C. <code>i = 13, l = 40</code>; Postfix = <code>18</code>; <code>L̄ = 2.2200</code><br>
    D. <code>i = 13, l = 40</code>; Postfix = <code>16</code>; <code>L̄ = 2.3000</code></li>

  <li><strong>Q16 (CLO8 · Rosen 11.5):</strong> Consider the 6-vertex, 9-edge connected weighted graph on <code>{A, B, C, D, E, F}</code> with distinct edge weights 1..9: <code>A–B (6), A–C (8), B–C (3), B–D (9), C–D (7), C–E (5), D–E (1), D–F (2), E–F (4)</code>. Run <strong>Prim&#39;s algorithm starting at <code>A</code></strong> and <strong>Kruskal&#39;s algorithm</strong>. Identify (1) the total MST weight <code>W*</code>, (2) the <strong>3rd edge added by Prim</strong>, (3) the <strong>3rd edge added by Kruskal</strong>, and (4) the <strong>first edge skipped by Kruskal</strong> because it forms a cycle:<br>
    A. <code>W* = 17</code> · Prim 3rd = <code>CE(5)</code> · Kruskal 3rd = <code>CE(5)</code> · first skipped = <code>EF(4)</code><br>
    B. <code>W* = 17</code> · Prim 3rd = <code>CE(5)</code> · Kruskal 3rd = <code>BC(3)</code> · first skipped = <code>EF(4)</code><br>
    C. <code>W* = 18</code> · Prim 3rd = <code>CE(5)</code> · Kruskal 3rd = <code>BC(3)</code> · first skipped = <code>CD(7)</code><br>
    D. <code>W* = 17</code> · Prim 3rd = <code>BC(3)</code> · Kruskal 3rd = <code>CE(5)</code> · first skipped = <code>EF(4)</code></li>
</ol>

<h3>3. Three-Tier Hints (Open One Layer at a Time)</h3>
<p>Attempt all 16 questions under the 20-minute timer first. Use Tier 1 to identify the right tool, Tier 2 to dodge the exact distractor trap, and Tier 3 to check your raw numbers before reading the full solutions.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Strategy</span><span class="lz-v"><strong>Q1–Q2:</strong> Rewrite <code>p → q</code> as <code>¬p ∨ q</code>; test quantifier order by checking whether one single <code>y</code> works for every <code>x</code>. <strong>Q3–Q4:</strong> <code>A − B</code> keeps positions where <code>A = 1</code> and <code>B = 0</code>; split <code>Σ<sub>5</sub><sup>14</sup> = Σ<sub>1</sub><sup>14</sup> − Σ<sub>1</sub><sup>4</sup></code>. <strong>Q5–Q6:</strong> Write an <code>(i, j, m, a<sub>m</sub>)</code> trace table for Rosen Binary Search; sum <code>(n − i + 1)</code> for <code>i = 1..12</code>. <strong>Q7–Q8:</strong> Ensure <code>0 ≤ b &lt; 23</code>; convert <code>41</code> to binary; convert each hex digit to 4 bits; solve <code>7x ≡ 1 (mod 26)</code> first. <strong>Q9–Q10:</strong> Plug in <code>n = 1..6</code> directly; find invariants of <code>a mod 3</code> and parity of <code>b</code> in <code>S</code>. <strong>Q11–Q12:</strong> Use <code>lcm(4, 6) = 12</code>; injective = ordered without repetition <code>P(7, 3)</code>; apply Master Theorem with <code>a = 4, b = 2, d = 2</code>. <strong>Q13–Q14:</strong> Check <code>W<sub>n</sub></code> edges = <code>2n</code>, Euler circuit needs all even degrees, Dijkstra relaxes neighbors of each newly fixed vertex. <strong>Q15–Q16:</strong> Convert <code>e = 52 → i = 13, n = 53</code>; scan Postfix L→R; sum Huffman&#39;s 4 merges; trace Prim from <code>A</code> vs. globally sorted Kruskal.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Formulas &amp; Traps</span><span class="lz-v"><strong>Q1:</strong> Test <code>(p, q, r) = (F, T, F)</code> to kill <code>(ii)</code>! <strong>Q2:</strong> <code>D</code> is the classic fallacy of affirming the consequent (<code>p = F, q = T</code>). <strong>Q4:</strong> <code>3n + 1 = 0</code> has NO integer solution <code>n ∈ ℤ</code>, so NOT onto <code>ℤ</code>; <code>14<sup>2</sup> − 4<sup>2</sup> = 180</code> (don&#39;t subtract <code>5<sup>2</sup></code>!). <strong>Q5:</strong> At step 3, <code>i = 6, j = 8, m = 7, a<sub>7</sub> = 19</code> — Rosen sets <code>j := 7</code> and runs step 4 (<code>m = 6, a<sub>6</sub> = 17</code>)! <strong>Q7:</strong> <code>−197 = 23·(−9) + 10</code>, NOT <code>−13</code> (so <code>a − b = 13 − 10 = 3</code>, NOT <code>26</code>). <strong>Q8:</strong> Count Euclid divisions carefully: <code>462 = 2·198 + 66</code> and <code>198 = 3·66 + 0</code> — only <strong>2</strong> divisions, and <code>x = 19</code> (not <code>15</code>, which is <code>7<sup>−1</sup></code>!). Check every choice A–D before dismissing E! <strong>Q9:</strong> Don&#39;t miss <code>n = 1</code> (<code>2<sup>1</sup> = 2 &gt; 1<sup>2</sup></code> is TRUE!). <strong>Q11:</strong> Subtract multiples of <code>12</code> (<code>50</code>), NOT <code>24</code> (<code>25</code>). <strong>Q14:</strong> Fixing <code>C (d = 2)</code> relaxes <code>B</code> from <code>4</code> down to <code>3</code>; fixing <code>D (d = 8)</code> relaxes <code>E</code> to <code>10</code>, which then relaxes <code>F</code> from <code>14</code> down to <code>13</code>! <strong>Q16:</strong> Kruskal adds <code>DE(1), DF(2), BC(3)</code>, then hits <code>EF(4)</code> which closes triangle <code>D–E–F</code> and gets skipped!</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Answer Checkpoints</span><span class="lz-v"><strong>Q1:</strong> B (Only i) · <strong>Q2:</strong> A &amp; C · <strong>Q3:</strong> C (<code>10010000</code>, <code>4</code>) · <strong>Q4:</strong> B (injective not onto, <code>180</code>) · <strong>Q5:</strong> C (<code>[14, 23, 19, 17]</code>, loc <code>7</code>) · <strong>Q6:</strong> A (<code>78</code>, <code>O(x<sup>2</sup>)</code>) · <strong>Q7:</strong> C (<code>3</code>, <code>9</code>) · <strong>Q8:</strong> E (None — true values: <code>1011110101</code>, <code>66</code> in <code>2</code> divs, <code>x = 19</code>) · <strong>Q9:</strong> B (<code>{1, 5, 6}</code>, <code>n<sub>0</sub> = 5</code>) · <strong>Q10:</strong> A (<code>27</code>, <code>(10, 8)</code>) · <strong>Q11:</strong> C (<code>200</code>, <code>210</code>) · <strong>Q12:</strong> B (<code>704</code>, <code>O(n<sup>2</sup> log n)</code>) · <strong>Q13:</strong> A &amp; C · <strong>Q14:</strong> C (<code>D</code>, <code>13</code>) · <strong>Q15:</strong> A (<code>i = 13, l = 40</code>, <code>16</code>, <code>2.2200</code>) · <strong>Q16:</strong> B (<code>17</code>, Prim 3rd <code>CE(5)</code>, Kruskal 3rd <code>BC(3)</code>, skipped <code>EF(4)</code>).</span></div>
</div>

<h3>4. Grading Rubric — Mock Exam &amp; Timed Readiness (10-Point Scale)</h3>
<p>In line with MAD101 syllabus rules (take-home/written accuracy ≤ 50%, closed-book board explanation ≥ 50%), score your mock exam using the rubric below and check your Final Exam readiness band:</p>

<table>
  <thead>
    <tr><th>Assessment Component</th><th>Weight</th><th>Criteria for Full Marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Part A · Timed Written Accuracy &amp; Python Verification (≤ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>
      • CLO1–CLO3 (Q1–Q6 · 1.8 pts): Exact truth-table equivalence, Choose-TWO precision, bit-string set difference, shifted sum, complete Rosen Binary Search trace, and exact nested-loop/Big-O count.<br>
      • CLO4–CLO6 (Q7–Q12 · 1.8 pts): Correct negative Rosen modulo, binary modular power, catching the “None of the other choices” trap in Q8, checking <code>n = 1</code> in Q9, recursive invariant, Inclusion–Exclusion with <code>lcm</code>, and Master Theorem.<br>
      • CLO7–CLO8 (Q13–Q16 · 1.4 pts): Choose-TWO graph facts, full Dijkstra relaxation table, full 4-ary/Postfix/Huffman triple, Prim vs. Kruskal comparison, plus running <code>02</code>–<code>04</code> Python verifiers.
    </td></tr>
    <tr><td><strong>Part B · Closed-Book Explanation &amp; Distractor Audit (≥ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>
      • Live board trace (2.5 pts): Without notes, trace one full algorithm table on fresh numbers (Rosen Binary Search, binary modular exponentiation, Dijkstra, Huffman, or Prim vs. Kruskal) within 3 minutes.<br>
      • Trap articulation (2.5 pts): Explain cleanly why each wrong distractor fails — specifically why Rosen Binary Search visits <code>17</code> after <code>19</code>, why Q8&#39;s answer is E, why <code>4·6 = 24</code> fails in Q11, and why Kruskal skips <code>EF(4)</code>.
    </td></tr>
    <tr><td><strong>Total &amp; FE Readiness Band</strong></td><td><strong>10.0 pts</strong></td><td><strong>Readiness guide (16-question raw score):</strong> <code>15–16/16</code> = strong high-score target · <code>12–14/16</code> = solid pass &amp; strong grade · <code>8–11/16</code> = passing range (review missed CLOs) · <code>≤ 7/16</code> = red alert (redo <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2</a> and missed chapter labs before FE!).</td></tr>
  </tbody>
</table>

<h3>✅ Reference Solutions (Read Only After Finishing the Timed Run)</h3>

<h4>Solutions to Part I — CLO1–CLO3 (Q1–Q6)</h4>
<ul>
  <li><strong>Q1 — Answer: B (Only (i)).</strong>
    <ul>
      <li><em>Keyword:</em> <code>logically equivalent</code> (Rosen 1.3). Rewrite using <code>a → b ≡ ¬a ∨ b</code>: <code>p → (q → r) ≡ ¬p ∨ (¬q ∨ r) ≡ (¬p ∨ ¬q) ∨ r ≡ ¬(p ∧ q) ∨ r ≡ (p ∧ q) → r</code> — so <code>(i)</code> is <strong>equivalent</strong>.</li>
      <li><em>Why distractor (ii) fails:</em> Plug in <code>(p, q, r) = (F, T, F)</code>. Target <code>F → (T → F) = F → F = T</code>, whereas <code>(ii)</code> gives <code>(F → T) → F = T → F = F</code>! Conditional <code>→</code> is <strong>not</strong> associative.</li>
    </ul>
  </li>
  <li><strong>Q2 — Answers: A and C (Choose TWO).</strong>
    <ul>
      <li><strong>A is TRUE:</strong> Given any integer <code>x ∈ ℤ</code>, pick <code>y = 5 − x ∈ ℤ</code>; then <code>x + y = 5</code>.</li>
      <li><strong>B is FALSE:</strong> Reversing to <code>∃y ∀x (x + y = 5)</code> asks for ONE fixed <code>y</code> that makes <code>x + y = 5</code> for every <code>x</code> (impossible: <code>x = 0 ⇒ y = 5</code>, <code>x = 1 ⇒ y = 4</code>).</li>
      <li><strong>C is TRUE:</strong> By De Morgan for quantifiers (Rosen 1.4) and <code>¬(P → Q) ≡ P ∧ ¬Q</code>, <code>¬∀x (P(x) → Q(x)) ≡ ∃x ¬(P(x) → Q(x)) ≡ ∃x (P(x) ∧ ¬Q(x))</code>.</li>
      <li><strong>D is FALSE (trap):</strong> Affirming the consequent fallacy — counterexample <code>p = F, q = T</code> makes both premises true while conclusion <code>p</code> is false.</li>
    </ul>
  </li>
  <li><strong>Q3 — Answer: C (<code>10010000</code> and <code>4</code>).</strong>
    <ul>
      <li>Bit string <code>A = 10110010</code> represents <code>{0, 2, 3, 6}</code>; <code>B = 01101011</code> represents <code>{1, 2, 4, 6, 7}</code>.</li>
      <li><code>A − B = A ∩ B̄</code> keeps bit <code>1</code> only where <code>A = 1</code> AND <code>B = 0</code>: positions <code>0</code> and <code>3</code> → <strong><code>10010000</code></strong> (size <code>|A − B| = 2</code>).</li>
      <li>Power set cardinality: <code>|P(A − B)| = 2<sup>2</sup> =</code> <strong><code>4</code></strong>. <em>Distractors:</em> A computed <code>A ∩ B</code> (<code>00100010</code>), B computed <code>A ⊕ B</code> (<code>11011001</code>, 5 ones → <code>2<sup>5</sup> = 32</code>), D gave <code>|A − B| = 2</code> instead of <code>2<sup>2</sup> = 4</code>.</li>
    </ul>
  </li>
  <li><strong>Q4 — Answer: B (one-to-one, NOT onto <code>ℤ</code>, and <code>S = 180</code>).</strong>
    <ul>
      <li><em>Injective check:</em> <code>3n<sub>1</sub> + 1 = 3n<sub>2</sub> + 1 ⇒ n<sub>1</sub> = n<sub>2</sub></code> (TRUE). <em>Onto <code>ℤ</code> check:</em> Solve <code>3n + 1 = 0 ⇒ n = −1/3 ∉ ℤ</code> (FALSE on <code>ℤ</code>! Would be onto only on <code>ℝ</code>).</li>
      <li><em>Sum check:</em> Using <code>Σ<sub>k=1</sub><sup>m</sup> (2k − 1) = m<sup>2</sup></code>, we get <code>S = Σ<sub>k=5</sub><sup>14</sup> (2k − 1) = Σ<sub>1</sub><sup>14</sup> − Σ<sub>1</sub><sup>4</sup> = 14<sup>2</sup> − 4<sup>2</sup> = 196 − 16 =</code> <strong><code>180</code></strong>. (10-second arithmetic-series check: 10 terms, first = 9, last = 27 ⇒ <code>10·(9 + 27)/2 = 180</code>!)</li>
      <li><em>Distractors:</em> A treated <code>f</code> as on <code>ℝ</code> and summed from <code>k = 1</code> (<code>196</code>); C stopped at <code>k = 13</code> (<code>153</code>).</li>
    </ul>
  </li>
  <li><strong>Q5 — Answer: C (<code>14, 23, 19, 17</code> and location <code>7</code>).</strong>
    <ul>
      <li>Trace <strong>Rosen Algorithm 3 (1-based)</strong> on <code>[2, 5, 8, 11, 14, 17, 19, 23, 28, 31]</code> for <code>x = 19</code>:
        <ul>
          <li>Step 1: <code>i = 1, j = 10 ⇒ m = ⌊11/2⌋ = 5, a<sub>5</sub> = 14</code>. Since <code>19 &gt; 14</code>, set <code>i := 6</code>.</li>
          <li>Step 2: <code>i = 6, j = 10 ⇒ m = ⌊16/2⌋ = 8, a<sub>8</sub> = 23</code>. Since <code>19 ≤ 23</code>, set <code>j := 8</code>.</li>
          <li>Step 3: <code>i = 6, j = 8 ⇒ m = ⌊14/2⌋ = 7, a<sub>7</sub> = 19</code>. Since <code>19 ≤ 19</code> (NOT <code>&gt;</code>!), set <code>j := 7</code> (does NOT stop early!).</li>
          <li>Step 4: <code>i = 6, j = 7 ⇒ m = ⌊13/2⌋ = 6, a<sub>6</sub> = 17</code>. Since <code>19 &gt; 17</code>, set <code>i := 7</code>. Now <code>i = j = 7</code>, loop ends; <code>a<sub>7</sub> = 19 ⇒ location =</code> <strong><code>7</code></strong>.</li>
        </ul>
      </li>
      <li><em>Why distractor A is tempting:</em> LeetCode&#39;s binary search returns immediately on step 3 when <code>a<sub>m</sub> == x</code> — that fails Rosen&#39;s exact pseudocode!</li>
    </ul>
  </li>
  <li><strong>Q6 — Answer: A (<code>78</code> additions and <code>O(x<sup>2</sup>)</code>).</strong>
    <ul>
      <li>For each <code>i ∈ {1, …, n}</code>, inner index <code>j</code> runs from <code>i</code> to <code>n</code> inclusive — that is <code>(n − i + 1)</code> iterations. Total additions = <code>n + (n − 1) + … + 1 = n(n + 1)/2 = 12·13/2 =</code> <strong><code>78</code></strong>.</li>
      <li>For <code>f(x) = (3x<sup>4</sup> + 5x<sup>2</sup> log<sub>2</sub> x) / (x<sup>2</sup> + 1)</code>, dominant numerator term is <code>3x<sup>4</sup></code> and denominator is <code>x<sup>2</sup></code>, so <code>f(x) / x<sup>2</sup> → 3</code> as <code>x → ∞ ⇒</code> <strong><code>O(x<sup>2</sup>)</code></strong>.</li>
      <li><em>Distractors:</em> B used <code>n(n − 1)/2 = 66</code> (strict <code>j &gt; i</code>); C used <code>n<sup>2</sup> = 144</code> and forgot <code>x<sup>4</sup></code> dominates <code>x<sup>2</sup> log<sub>2</sub> x</code>.</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python"># Verification for Mock Exam Q1 - Q6 (CLO1, CLO2, CLO3)
from itertools import product

print("=== Q1 - Q6 Verification (CLO1 - CLO3) ===")

# Q1: Equivalence with p -&gt; (q -&gt; r)
imp = lambda a, b: (not a) or b
target_ok_i = True
target_ok_ii = True
ce_ii = None
for p, q, r in product([True, False], repeat=3):
    t = imp(p, imp(q, r))
    v1 = imp(p and q, r)
    v2 = imp(imp(p, q), r)
    if t != v1:
        target_ok_i = False
    if t != v2 and ce_ii is None:
        target_ok_ii = False
        ce_ii = (p, q, r, t, v2)
assert target_ok_i is True and target_ok_ii is False
print(f"Q1: (i) equiv={target_ok_i} | (ii) equiv={target_ok_ii}, counterexample (p,q,r)={ce_ii[:3]} -&gt; target={ce_ii[3]}, (ii)={ce_ii[4]} =&gt; Answer: Only (i)")

# Q2: Choose TWO correct statements
dom = range(-20, 21)
stmt_A = all(any(x + y == 5 for y in dom) for x in range(-10, 11))
stmt_B_real = any(all(x + y == 5 for x in range(-10, 11)) for y in dom)
stmt_C = all((not imp(P, Q)) == (P and (not Q)) for P, Q in product([True, False], repeat=2))
valid_D = all(imp(imp(p, q) and q, p) for p, q in product([True, False], repeat=2))
assert stmt_A is True and stmt_B_real is False and stmt_C is True and valid_D is False
print(f"Q2 (Choose TWO): A={stmt_A}, B={stmt_B_real}, C={stmt_C}, D={valid_D} =&gt; Answers: A and C")

# Q3: Bit strings on U = {0,1,2,3,4,5,6,7}
A_bits, B_bits = "10110010", "01101011"
A_set = {i for i, ch in enumerate(A_bits) if ch == "1"}
B_set = {i for i, ch in enumerate(B_bits) if ch == "1"}
diff_set = A_set - B_set
diff_bits = "".join("1" if i in diff_set else "0" for i in range(8))
p_size = 2 ** len(diff_set)
inter_bits = "".join("1" if i in (A_set &amp; B_set) else "0" for i in range(8))
sym_bits = "".join("1" if i in (A_set ^ B_set) else "0" for i in range(8))
assert diff_bits == "10010000" and p_size == 4
print(f"Q3: A={sorted(A_set)}, B={sorted(B_set)} | A-B bits={diff_bits}, |P(A-B)|={p_size} (distractors: A&amp;B={inter_bits}, A^B={sym_bits})")

# Q4: f(n) = 3n + 1 on Z and S = sum_{k=5}^{14} (2k - 1)
vals_f = [3 * n + 1 for n in range(-50, 51)]
is_injective_sample = len(vals_f) == len(set(vals_f))
has_preimage_0 = any(3 * n + 1 == 0 for n in range(-50, 51))
S_sum = sum(2 * k - 1 for k in range(5, 15))
S_distractor_from_1 = sum(2 * k - 1 for k in range(1, 15))
S_distractor_wrong_end = sum(2 * k - 1 for k in range(5, 14))
assert is_injective_sample and (not has_preimage_0) and S_sum == 180
print(f"Q4: f(n)=3n+1 injective={is_injective_sample}, onto Z (hits 0)={has_preimage_0} | S={S_sum} (from 1 trap={S_distractor_from_1}, k&lt;14 trap={S_distractor_wrong_end})")

# Q5: Rosen Binary Search Algorithm 3 (1-based)
arr = [2, 5, 8, 11, 14, 17, 19, 23, 28, 31]
x = 19
i, j = 1, len(arr)
visited, trace = [], []
while i &lt; j:
    m = (i + j) // 2
    am = arr[m - 1]
    visited.append(am)
    if x &gt; am:
        trace.append((i, j, m, am, f"{x} &gt; {am} -&gt; i={m+1}"))
        i = m + 1
    else:
        trace.append((i, j, m, am, f"{x} &lt;= {am} -&gt; j={m}"))
        j = m
loc = i if arr[i - 1] == x else 0
assert visited == [14, 23, 19, 17] and loc == 7
print(f"Q5: Rosen Binary Search x={x} -&gt; a_m sequence={visited}, location={loc}")
for step_idx, row in enumerate(trace, 1):
    print(f"    step {step_idx}: i={row[0]}, j={row[1]}, m={row[2]}, a_m={row[3]} | {row[4]}")

# Q6: Nested loop count (n = 12) + Big-O
n = 12
add_count = sum(1 for ii in range(1, n + 1) for jj in range(ii, n + 1))
assert add_count == 78
ratios = [((3 * (x ** 4) + 5 * (x ** 2) * (x.bit_length() - 1)) / (x ** 2 + 1)) / (x ** 2) for x in [16, 256, 4096]]
print(f"Q6: loop additions (n=12) = {add_count} (trap n^2={n*n}, trap n(n-1)/2={n*(n-1)//2}) | f(x)/x^2 -&gt; {[round(r, 4) for r in ratios]} =&gt; O(x^2)")</code></pre>
<div class="out">=== Q1 - Q6 Verification (CLO1 - CLO3) ===
Q1: (i) equiv=True | (ii) equiv=False, counterexample (p,q,r)=(False, True, False) -&gt; target=True, (ii)=False =&gt; Answer: Only (i)
Q2 (Choose TWO): A=True, B=False, C=True, D=False =&gt; Answers: A and C
Q3: A=[0, 2, 3, 6], B=[1, 2, 4, 6, 7] | A-B bits=10010000, |P(A-B)|=4 (distractors: A&amp;B=00100010, A^B=11011001)
Q4: f(n)=3n+1 injective=True, onto Z (hits 0)=False | S=180 (from 1 trap=196, k&lt;14 trap=153)
Q5: Rosen Binary Search x=19 -&gt; a_m sequence=[14, 23, 19, 17], location=7
    step 1: i=1, j=10, m=5, a_m=14 | 19 &gt; 14 -&gt; i=6
    step 2: i=6, j=10, m=8, a_m=23 | 19 &lt;= 23 -&gt; j=8
    step 3: i=6, j=8, m=7, a_m=19 | 19 &lt;= 19 -&gt; j=7
    step 4: i=6, j=7, m=6, a_m=17 | 19 &gt; 17 -&gt; i=7
Q6: loop additions (n=12) = 78 (trap n^2=144, trap n(n-1)/2=66) | f(x)/x^2 -&gt; [3.0661, 3.0006, 3.0] =&gt; O(x^2)</div>

<h4>Solutions to Part II — CLO4–CLO6 (Q7–Q12)</h4>
<ul>
  <li><strong>Q7 — Answer: C (<code>a − b = 3</code> and <code>5<sup>41</sup> mod 19 = 9</code>).</strong>
    <ul>
      <li><em>Negative modulo (Rosen 4.1):</em> <code>197 = 23·8 + 13 ⇒ a = 13</code>. For <code>−197</code>, <code>−197 = 23·(−9) + 10 ⇒ b = 10</code> (10-second check: <code>a + b = 13 + 10 = 23</code>!). Thus <code>a − b = 13 − 10 =</code> <strong><code>3</code></strong>. (Distractor A uses C/Java <code>−197 % 23 = −13 ⇒ 13 − (−13) = 26</code>!)</li>
      <li><em>Binary modular exponentiation (Rosen 4.2):</em> <code>41 = 32 + 8 + 1 = (101001)<sub>2</sub></code> (LSB→MSB: <code>1, 0, 0, 1, 0, 1</code>):
        <ul>
          <li>Bit 0 (<code>1</code>): <code>x = 1·5 = 5</code>, <code>power = 5<sup>2</sup> = 25 ≡ 6 (mod 19)</code>.</li>
          <li>Bit 1 (<code>0</code>): <code>x = 5</code>, <code>power = 6<sup>2</sup> = 36 ≡ 17 (mod 19)</code>.</li>
          <li>Bit 2 (<code>0</code>): <code>x = 5</code>, <code>power = 17<sup>2</sup> ≡ (−2)<sup>2</sup> = 4 (mod 19)</code>.</li>
          <li>Bit 3 (<code>1</code>): <code>x = 5·4 = 20 ≡ 1 (mod 19)</code>, <code>power = 4<sup>2</sup> = 16 (mod 19)</code>.</li>
          <li>Bit 4 (<code>0</code>): <code>x = 1</code>, <code>power = 16<sup>2</sup> ≡ (−3)<sup>2</sup> = 9 (mod 19)</code>.</li>
          <li>Bit 5 (<code>1</code>): <code>x = 1·9 =</code> <strong><code>9</code></strong> <code>(mod 19)</code>. (Fermat quick check: <code>5<sup>18</sup> ≡ 1 (mod 19)</code>, <code>41 = 2·18 + 5</code>, <code>5<sup>5</sup> ≡ 5·17 = 85 = 4·19 + 9 ≡ 9</code>!)</li>
        </ul>
      </li>
    </ul>
  </li>
  <li><strong>Q8 — Answer: E (None of the other choices is correct).</strong>
    <ul>
      <li><strong>(i)</strong> Convert each hex digit to 4 bits: <code>2 = 0010</code>, <code>F = 1111</code>, <code>5 = 0101</code> → <code>001011110101</code> → stripping leading zeros gives <strong><code>1011110101</code></strong>.</li>
      <li><strong>(ii)</strong> Euclidean algorithm: (1) <code>462 = 198·2 + 66</code>; (2) <code>198 = 66·3 + 0</code> ⇒ <strong><code>gcd = 66</code></strong> in exactly <strong><code>2</code> divisions</strong>!</li>
      <li><strong>(iii)</strong> Modular inverse of <code>7 mod 26</code>: <code>26 = 3·7 + 5</code>, <code>7 = 1·5 + 2</code>, <code>5 = 2·2 + 1</code> ⇒ <code>1 = 5 − 2(7 − 5) = 3·5 − 2·7 = 3(26 − 3·7) − 2·7 = 3·26 − 11·7</code>, so <code>7<sup>−1</sup> ≡ −11 ≡ 15 (mod 26)</code> (check: <code>7·15 = 105 = 4·26 + 1</code>). Multiply by <code>3</code>: <code>x ≡ 15·3 = 45 ≡</code> <strong><code>19 (mod 26)</code></strong> (check: <code>7·19 = 133 = 5·26 + 3</code>!).</li>
      <li><em>Why A–D ALL fail:</em> A says 3 divisions (actually 2); B reports <code>x = 15</code> (forgot to multiply the inverse by <code>3</code>!); C mangles the binary; D says <code>gcd = 33</code>. Therefore <strong>E</strong> is strictly correct!</li>
    </ul>
  </li>
  <li><strong>Q9 — Answer: B (<code>{1, 5, 6}</code> and <code>n<sub>0</sub> = 5</code>).</strong>
    <ul>
      <li>Check each value directly: <code>n = 1: 2 &gt; 1</code> (TRUE!), <code>n = 2: 4 &gt; 4</code> (FALSE), <code>n = 3: 8 &gt; 9</code> (FALSE), <code>n = 4: 16 &gt; 16</code> (FALSE), <code>n = 5: 32 &gt; 25</code> (TRUE), <code>n = 6: 64 &gt; 36</code> (TRUE).</li>
      <li>Since <code>2<sup>k+1</sup> = 2·2<sup>k</sup> &gt; 2k<sup>2</sup> &gt; (k + 1)<sup>2</sup></code> for all <code>k ≥ 5</code> (as <code>k<sup>2</sup> − 2k − 1 = (k − 1)<sup>2</sup> − 2 &gt; 0</code> for <code>k ≥ 3</code>), induction holds from <strong><code>n<sub>0</sub> = 5</code></strong> onward.</li>
      <li><em>Why distractor A is tempting:</em> Many students assume that because <code>n = 2, 3, 4</code> fail, <code>n = 1</code> fails too — always plug in <code>n = 1</code>!</li>
    </ul>
  </li>
  <li><strong>Q10 — Answer: A (<code>f(5) = 27</code> and <code>(10, 8)</code>).</strong>
    <ul>
      <li>Iterate step by step: <code>f(0) = 2</code>, <code>f(1) = 3</code>, <code>f(2) = 2·3 − 2 + 2 = 6</code>, <code>f(3) = 2·6 − 3 + 2 = 11</code>, <code>f(4) = 2·11 − 6 + 2 = 18</code>, <code>f(5) = 2·18 − 11 + 2 =</code> <strong><code>27</code></strong> (notice the hidden closed form <code>f(n) = n<sup>2</sup> + 2</code>!).</li>
      <li>For recursive set <code>S</code>: starting from <code>(1, 2)</code>, adding <code>+3</code> to <code>a</code> preserves <code>a ≡ 1 (mod 3)</code> (with <code>a ≥ 1</code>) and adding <code>+2</code> to <code>b</code> preserves <code>b even</code> (with <code>b ≥ 2</code>). Testing all four pairs: <code>(10, 8)</code> has <code>10 ≡ 1 (mod 3)</code> and <code>8</code> even <code>≥ 2</code> (<strong>YES</strong>: three <code>+3</code> steps and three <code>+2</code> steps); <code>(9, 6)</code> fails <code>a ≡ 1 (mod 3)</code>; <code>(7, 5)</code> has odd <code>b</code>; <code>(4, 1)</code> has <code>b &lt; 2</code>.</li>
    </ul>
  </li>
  <li><strong>Q11 — Answer: C (<code>200</code> and <code>210</code>).</strong>
    <ul>
      <li><strong>(i) Inclusion–Exclusion (Rosen 6.1):</strong> <code>⌊600/4⌋ = 150</code>, <code>⌊600/6⌋ = 100</code>, and multiples of BOTH 4 and 6 are multiples of <code>lcm(4, 6) = 12</code>: <code>⌊600/12⌋ = 50</code>. Result = <code>150 + 100 − 50 =</code> <strong><code>200</code></strong>. (Distractor A used <code>4·6 = 24</code> → <code>150 + 100 − 25 = 225</code>!)</li>
      <li><strong>(ii) Injective functions (Rosen 6.1, 6.3):</strong> Element 1 has <code>7</code> choices, element 2 has <code>6</code>, element 3 has <code>5</code> → <code>P(7, 3) = 7·6·5 =</code> <strong><code>210</code></strong>. (Distractor B computed unordered <code>C(7, 3) = 35</code>; D computed ALL functions <code>7<sup>3</sup> = 343</code>.)</li>
    </ul>
  </li>
  <li><strong>Q12 — Answer: B (<code>f(8) = 704</code> and <code>O(n<sup>2</sup> log n)</code>).</strong>
    <ul>
      <li>Exact bottom-up computation: <code>f(1) = 2</code> → <code>f(2) = 4·2 + 3·4 = 20</code> → <code>f(4) = 4·20 + 3·16 = 80 + 48 = 128</code> → <code>f(8) = 4·128 + 3·64 = 512 + 192 =</code> <strong><code>704</code></strong>.</li>
      <li>Rosen Master Theorem (8.3): <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> with <code>a = 4, b = 2, d = 2</code>. Compare <code>a = 4</code> with <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>: since <code>a = b<sup>d</sup></code>, we are in the balanced case ⇒ <strong><code>O(n<sup>2</sup> log n)</code></strong>! (Distractor A forgot the <code>log n</code> factor.)</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python"># Verification for Mock Exam Q7 - Q12 (CLO4, CLO5, CLO6)
import math

print("=== Q7 - Q12 Verification (CLO4 - CLO6) ===")

# Q7: a = 197 mod 23, b = -197 mod 23 (Rosen), and 5^41 mod 19
a = 197 % 23
b = (-197) % 23
diff_ab = a - b
java_diff = a - (-(197 % 23))
exp, mod = 41, 19
bits = bin(exp)[2:]
x_val, power = 1, 5 % mod
steps_pow = []
for bit_pos, bit_ch in enumerate(reversed(bits)):
    old_x = x_val
    if bit_ch == "1":
        x_val = (x_val * power) % mod
    next_power = (power * power) % mod
    steps_pow.append((bit_pos, bit_ch, old_x, power, x_val, next_power))
    power = next_power
assert a == 13 and b == 10 and diff_ab == 3 and x_val == pow(5, 41, 19) == 9
print(f"Q7: a={a}, b={b}, a-b={diff_ab} (C/Java trap={java_diff}) | 41_2={bits} | 5^41 mod 19 = {x_val}")
for bp, bch, ox, pw, nx, npw in steps_pow:
    print(f"    bit {bp} ({bch}): x={ox}, power={pw} -&gt; new_x={nx}, next_power={npw}")

# Q8: 2F5_16 to binary, gcd(462, 198), and 7x == 3 (mod 26)
hex_bin = bin(int("2F5", 16))[2:].zfill(12)
hex_bin_trimmed = bin(int("2F5", 16))[2:]
u, v = 462, 198
euclid_steps = []
while v != 0:
    q, r = divmod(u, v)
    euclid_steps.append((u, v, q, r))
    u, v = v, r
inv_7 = pow(7, -1, 26)
x_sol = (inv_7 * 3) % 26
assert hex_bin_trimmed == "1011110101" and u == 66 and len(euclid_steps) == 2 and x_sol == 19
print(f"Q8: 2F5_16 -&gt; {hex_bin_trimmed} (12-bit: {hex_bin}) | gcd(462,198)={u} in {len(euclid_steps)} divs | 7^-1 mod 26={inv_7}, x={x_sol}")
for st in euclid_steps:
    print(f"    {st[0]} = {st[1]}*{st[2]} + {st[3]}")

# Q9: P(n): 2^n &gt; n^2 on 1..6
truths_q9 = [(n, 2 ** n, n ** 2, (2 ** n) &gt; (n ** 2)) for n in range(1, 8)]
true_in_1_6 = [n for n, _, _, ok in truths_q9 if n &lt;= 6 and ok]
assert true_in_1_6 == [1, 5, 6]
print(f"Q9: P(n): 2^n &gt; n^2 on 1..6 true at {true_in_1_6}, smallest n0 for all n&gt;=n0 is n0=5")
for n, lhs, rhs, ok in truths_q9[:6]:
    print(f"    n={n}: 2^{n}={lhs}, {n}^2={rhs} -&gt; {ok}")

# Q10: f(5) and recursive set S
f_vals = [2, 3]
for k in range(2, 6):
    f_vals.append(2 * f_vals[k - 1] - f_vals[k - 2] + 2)
S_set = {(1, 2)}
changed = True
while changed:
    changed = False
    for a0, b0 in list(S_set):
        for na, nb in [(a0 + 3, b0), (a0, b0 + 2)]:
            if na &lt;= 15 and nb &lt;= 12 and (na, nb) not in S_set:
                S_set.add((na, nb))
                changed = True
candidates = [(10, 8), (9, 6), (7, 5), (4, 1)]
in_S = {c: (c in S_set) for c in candidates}
assert f_vals[5] == 27 and in_S[(10, 8)] is True
print(f"Q10: f(0..5)={f_vals} =&gt; f(5)={f_vals[5]} | candidates in S: {in_S}")

# Q11: Counting (Inclusion-Exclusion &amp; injective functions)
div4_or_6 = sum(1 for k in range(1, 601) if k % 4 == 0 or k % 6 == 0)
ie_trap_24 = 600 // 4 + 600 // 6 - 600 // 24
inj_count = math.perm(7, 3)
assert div4_or_6 == 200 and inj_count == 210
print(f"Q11: div by 4 or 6 in [1,600] = {div4_or_6} (lcm=12; trap 4*6=24 -&gt; {ie_trap_24}) | P(7,3) = {inj_count} (traps: C(7,3)={math.comb(7, 3)}, 7^3={7**3})")

# Q12: Divide-and-conquer recurrence &amp; Master Theorem
def f_dc(n):
    return 2 if n == 1 else 4 * f_dc(n // 2) + 3 * (n ** 2)

f_dc_vals = {p: f_dc(p) for p in [1, 2, 4, 8]}
assert f_dc_vals[8] == 704
print(f"Q12: f(1,2,4,8) = {f_dc_vals} =&gt; f(8)={f_dc_vals[8]} | a=4, b=2, d=2 -&gt; a==b^d -&gt; O(n^2 log n)")</code></pre>
<div class="out">=== Q7 - Q12 Verification (CLO4 - CLO6) ===
Q7: a=13, b=10, a-b=3 (C/Java trap=26) | 41_2=101001 | 5^41 mod 19 = 9
    bit 0 (1): x=1, power=5 -&gt; new_x=5, next_power=6
    bit 1 (0): x=5, power=6 -&gt; new_x=5, next_power=17
    bit 2 (0): x=5, power=17 -&gt; new_x=5, next_power=4
    bit 3 (1): x=5, power=4 -&gt; new_x=1, next_power=16
    bit 4 (0): x=1, power=16 -&gt; new_x=1, next_power=9
    bit 5 (1): x=1, power=9 -&gt; new_x=9, next_power=5
Q8: 2F5_16 -&gt; 1011110101 (12-bit: 001011110101) | gcd(462,198)=66 in 2 divs | 7^-1 mod 26=15, x=19
    462 = 198*2 + 66
    198 = 66*3 + 0
Q9: P(n): 2^n &gt; n^2 on 1..6 true at [1, 5, 6], smallest n0 for all n&gt;=n0 is n0=5
    n=1: 2^1=2, 1^2=1 -&gt; True
    n=2: 2^2=4, 2^2=4 -&gt; False
    n=3: 2^3=8, 3^2=9 -&gt; False
    n=4: 2^4=16, 4^2=16 -&gt; False
    n=5: 2^5=32, 5^2=25 -&gt; True
    n=6: 2^6=64, 6^2=36 -&gt; True
Q10: f(0..5)=[2, 3, 6, 11, 18, 27] =&gt; f(5)=27 | candidates in S: {(10, 8): True, (9, 6): False, (7, 5): False, (4, 1): False}
Q11: div by 4 or 6 in [1,600] = 200 (lcm=12; trap 4*6=24 -&gt; 225) | P(7,3) = 210 (traps: C(7,3)=35, 7^3=343)
Q12: f(1,2,4,8) = {1: 2, 2: 20, 4: 128, 8: 704} =&gt; f(8)=704 | a=4, b=2, d=2 -&gt; a==b^d -&gt; O(n^2 log n)</div>

<h4>Solutions to Part III — CLO7–CLO8 (Q13–Q16)</h4>
<ul>
  <li><strong>Q13 — Answers: A and C (Choose TWO).</strong>
    <ul>
      <li><strong>A is TRUE:</strong> Under Rosen 10.2, wheel <code>W<sub>n</sub></code> adds 1 central hub to cycle <code>C<sub>n</sub></code>, giving <code>n + 1</code> vertices and <code>2n</code> edges. For <code>W<sub>7</sub></code>: <code>8</code> vertices and <code>2·7 =</code> <strong><code>14</code> edges</strong>.</li>
      <li><strong>B is FALSE:</strong> In <code>K<sub>6</sub></code>, every vertex has degree <code>5</code> (odd!), so <code>K<sub>6</sub></code> has 6 odd-degree vertices — neither an Euler circuit nor an Euler path.</li>
      <li><strong>C is TRUE:</strong> <code>K<sub>3,5</sub></code> has <code>8</code> vertices (<code>8 × 8 = 64</code> matrix entries), <code>3·5 = 15</code> edges → <code>2·15 = 30</code> ones → <code>64 − 30 = 34</code> zeros (shortcut: <code>3<sup>2</sup> + 5<sup>2</sup> = 9 + 25 =</code> <strong><code>34</code></strong>).</li>
      <li><strong>D is FALSE:</strong> Sum of degrees = <code>5 + 4 + 3 + 2 + 1 = 15</code> (odd!) — immediately impossible by the Handshaking Theorem <code>Σ deg(v) = 2|E|</code>!</li>
    </ul>
  </li>
  <li><strong>Q14 — Answer: C (4th fixed vertex = <code>D</code>, shortest length = <code>13</code>).</strong>
    <ul>
      <li>Step-by-step Dijkstra table from <code>A</code>:</li>
    </ul>
  </li>
</ul>

<table>
  <thead>
    <tr><th>Round</th><th>Fixed <code>u</code></th><th><code>L(A)</code></th><th><code>L(B)</code></th><th><code>L(C)</code></th><th><code>L(D)</code></th><th><code>L(E)</code></th><th><code>L(F)</code></th><th>Relaxations Performed</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>A (0)</strong></td><td>0*</td><td>4</td><td>2</td><td>∞</td><td>∞</td><td>∞</td><td><code>B = 4, C = 2</code></td></tr>
    <tr><td>2</td><td><strong>C (2)</strong></td><td>0*</td><td><strong>3</strong></td><td>2*</td><td>10</td><td>12</td><td>∞</td><td><code>B: min(4, 2+1)=3</code>; <code>D = 10, E = 12</code></td></tr>
    <tr><td>3</td><td><strong>B (3)</strong></td><td>0*</td><td>3*</td><td>2*</td><td><strong>8</strong></td><td>12</td><td>∞</td><td><code>D: min(10, 3+5)=8</code></td></tr>
    <tr><td>4</td><td><strong>D (8)</strong></td><td>0*</td><td>3*</td><td>2*</td><td>8*</td><td><strong>10</strong></td><td>14</td><td><code>E: min(12, 8+2)=10</code>; <code>F = 14</code></td></tr>
    <tr><td>5</td><td><strong>E (10)</strong></td><td>0*</td><td>3*</td><td>2*</td><td>8*</td><td>10*</td><td><strong>13</strong></td><td><code>F: min(14, 10+3)=13</code></td></tr>
    <tr><td>6</td><td><strong>F (13)</strong></td><td>0*</td><td>3*</td><td>2*</td><td>8*</td><td>10*</td><td>13*</td><td>Done! Shortest path: <code>A → C → B → D → E → F</code></td></tr>
  </tbody>
</table>

<ul>
  <li><em>10-second self-check on Q14:</em> Check the triangle inequality <code>|d(u) − d(v)| ≤ w(u, v)</code> on every edge — e.g., <code>|13 − 8| = 5 ≤ 6</code> on <code>D–F</code>, <code>|13 − 10| = 3 ≤ 3</code> on <code>E–F</code>. Notice distractor B (<code>14</code>) stops after round 4 and misses the round-5 relaxation <code>D → E → F</code>!</li>
  <li><strong>Q15 — Answer: A (<code>i = 13, l = 40</code>; Postfix = <code>16</code>; <code>L̄ = 2.2200</code>).</strong>
    <ul>
      <li><strong>(i) Full 4-ary tree with <code>e = 52</code> edges:</strong> Since <code>e = m·i</code>, <code>i = 52 / 4 =</code> <strong><code>13</code></strong>, <code>n = e + 1 = 53</code>, and <code>l = (4 − 1)·13 + 1 =</code> <strong><code>40</code></strong> (check: <code>i + l = 13 + 40 = 53</code>! Distractor B forgot <code>+ 1</code> and wrote <code>39</code>).</li>
      <li><strong>(ii) Postfix stack trace (<code>4 3 ↑ 16 − 8 / 5 2 * +</code>):</strong> <code>[4] → [4, 3] → [64] → [64, 16] → [48] → [48, 8] → [6] → [6, 5] → [6, 5, 2] → [6, 10] →</code> <strong><code>[16]</code></strong>. (Check infix: <code>((4<sup>3</sup> − 16) / 8) + (5 · 2) = 48/8 + 10 = 16</code>!)</li>
      <li><strong>(iii) Huffman merge-sum shortcut (<code>{a: 0.35, b: 0.25, c: 0.18, d: 0.12, e: 0.10}</code>):</strong> Merge 1: <code>0.10 + 0.12 = 0.22</code> → pool <code>{0.18, 0.22, 0.25, 0.35}</code>. Merge 2: <code>0.18 + 0.22 = 0.40</code> → pool <code>{0.25, 0.35, 0.40}</code>. Merge 3: <code>0.25 + 0.35 = 0.60</code> → pool <code>{0.40, 0.60}</code>. Merge 4: <code>0.40 + 0.60 = 1.00</code>. Sum of 4 merged nodes = <code>0.22 + 0.40 + 0.60 + 1.00 =</code> <strong><code>2.2200</code></strong> bits/symbol! Direct check from lengths (<code>a:2, b:2, c:2, d:3, e:3</code>): <code>(0.35 + 0.25 + 0.18)·2 + (0.12 + 0.10)·3 = 1.56 + 0.66 = 2.2200</code>!</li>
    </ul>
  </li>
  <li><strong>Q16 — Answer: B (<code>W* = 17</code> · Prim 3rd = <code>CE(5)</code> · Kruskal 3rd = <code>BC(3)</code> · first skipped = <code>EF(4)</code>).</strong>
    <ul>
      <li><strong>Prim starting from <code>A</code>:</strong> (1) from <code>{A}</code> cheapest is <code>AB(6)</code>; (2) from <code>{A, B}</code> cheapest is <code>BC(3)</code>; (3) from <code>{A, B, C}</code> cheapest is <strong><code>CE(5)</code></strong>; (4) from <code>{A, B, C, E}</code> cheapest is <code>DE(1)</code>; (5) from <code>{A, B, C, D, E}</code> cheapest is <code>DF(2)</code>. Total <code>W* = 6 + 3 + 5 + 1 + 2 =</code> <strong><code>17</code></strong> (5 edges = <code>n − 1</code>).</li>
      <li><strong>Kruskal (sorted edges 1..9):</strong> (1) <code>DE(1)</code> add; (2) <code>DF(2)</code> add; (3) <strong><code>BC(3)</code></strong> add; (4) <strong><code>EF(4)</code> SKIP</strong> (forms cycle <code>D–E–F</code>!); (5) <code>CE(5)</code> add; (6) <code>AB(6)</code> add → 5 edges done! Total <code>W* = 1 + 2 + 3 + 5 + 6 =</code> <strong><code>17</code></strong>.</li>
      <li><em>Why distractors A &amp; D fail:</em> They swap or conflate Prim&#39;s rooted order with Kruskal&#39;s globally sorted order — always remember that on distinct weights Prim and Kruskal produce the <strong>exact same edge set</strong> and total <code>W*</code>, but usually add those edges in a <strong>different order</strong>!</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python"># Verification for Mock Exam Q13 - Q16 (CLO7, CLO8)
import heapq
import math

print("=== Q13 - Q16 Verification (CLO7 - CLO8) ===")

# Q13 (Choose TWO)
w7_edges = 2 * 7
k6_euler_circuit = all((6 - 1) % 2 == 0 for _ in range(6))
k35_zeros = 3 ** 2 + 5 ** 2
deg_seq = [5, 4, 3, 2, 1]
deg_sum_even = sum(deg_seq) % 2 == 0
assert w7_edges == 14 and (not k6_euler_circuit) and k35_zeros == 34 and (not deg_sum_even)
print(f"Q13 (Choose TWO): A(W7 edges=14)={w7_edges == 14}, B(K6 Euler circuit)={k6_euler_circuit}, C(K3,5 zeros=34)={k35_zeros == 34}, D(sum {sum(deg_seq)} even)={deg_sum_even} =&gt; Answers: A and C")

# Q14: Dijkstra from A to F
verts14 = list("ABCDEF")
edges14 = [
    ("A", "B", 4), ("A", "C", 2), ("B", "C", 1),
    ("B", "D", 5), ("C", "D", 8), ("C", "E", 10),
    ("D", "E", 2), ("D", "F", 6), ("E", "F", 3),
]
adj14 = {v: [] for v in verts14}
for u, v, w in edges14:
    adj14[u].append((v, w))
    adj14[v].append((u, w))
dist14 = {v: math.inf for v in verts14}
prev14 = {v: None for v in verts14}
dist14["A"] = 0
S14 = []
print("Q14 Dijkstra trace from A:")
for step in range(len(verts14)):
    u = min((v for v in verts14 if v not in S14), key=lambda v: (dist14[v], v))
    S14.append(u)
    for v, w in sorted(adj14[u]):
        if v not in S14 and dist14[u] + w &lt; dist14[v]:
            dist14[v] = dist14[u] + w
            prev14[v] = u
    snap = {v: (dist14[v] if dist14[v] &lt; math.inf else "inf") for v in verts14}
    print(f"    round {step + 1}: fix {u} (d={dist14[u]}) | labels={snap}")
path14, cur = [], "F"
while cur is not None:
    path14.append(cur)
    cur = prev14[cur]
path14.reverse()
assert S14[3] == "D" and dist14["F"] == 13
print(f"Q14 result: 4th fixed vertex = {S14[3]} | dist(A,F) = {dist14['F']} | path = {' -&gt; '.join(path14)}")

# Q15: Full 4-ary (e=52), Postfix, Huffman
e15, m15 = 52, 4
i15, n15, l15 = e15 // m15, e15 + 1, (m15 - 1) * (e15 // m15) + 1
tokens15 = ["4", "3", "^", "16", "-", "8", "/", "5", "2", "*", "+"]
st15 = []
print("Q15 Postfix stack trace:")
for tok in tokens15:
    if tok in {"+", "-", "*", "/", "^"}:
        b, a = st15.pop(), st15.pop()
        st15.append(a + b if tok == "+" else a - b if tok == "-" else a * b if tok == "*" else a / b if tok == "/" else a ** b)
    else:
        st15.append(float(tok))
    print(f"    token {tok:&gt;2} -&gt; stack {[int(v) if v.is_integer() else v for v in st15]}")
freqs15 = {"a": 0.35, "b": 0.25, "c": 0.18, "d": 0.12, "e": 0.10}
hp15 = [(w, idx, sym) for idx, (sym, w) in enumerate(sorted(freqs15.items()))]
heapq.heapify(hp15)
uid15, merges15 = len(hp15), []
while len(hp15) &gt; 1:
    w1, _, left = heapq.heappop(hp15)
    w2, _, right = heapq.heappop(hp15)
    wn = round(w1 + w2, 4)
    merges15.append((w1, w2, wn))
    heapq.heappush(hp15, (wn, uid15, (left, right)))
    uid15 += 1
codes15 = {}
def walk15(node, pref):
    if isinstance(node, str):
        codes15[node] = pref
    else:
        walk15(node[0], pref + "0")
        walk15(node[1], pref + "1")
walk15(hp15[0][2], "")
lbar15 = sum(freqs15[s] * len(codes15[s]) for s in freqs15)
print(f"Q15 summary: full 4-ary (e=52) -&gt; n={n15}, i={i15}, l={l15} | Postfix={int(st15[0])} | Huffman merges={[m[2] for m in merges15]}, L_bar={lbar15:.4f}, codes={codes15}")

# Q16: Prim from A vs Kruskal (weights 1..9)
verts16 = list("ABCDEF")
edges16 = [
    (6, "A", "B"), (8, "A", "C"), (3, "B", "C"),
    (9, "B", "D"), (7, "C", "D"), (1, "D", "E"),
    (5, "C", "E"), (2, "D", "F"), (4, "E", "F"),
]
adj16 = {v: [] for v in verts16}
for w, u, v in edges16:
    adj16[u].append((v, w))
    adj16[v].append((u, w))
in_t = {"A"}
pq16 = [(w, min("A", v), max("A", v), v) for v, w in adj16["A"]]
heapq.heapify(pq16)
prim_edges, prim_w = [], 0
while pq16 and len(in_t) &lt; len(verts16):
    w, u, v, nxt = heapq.heappop(pq16)
    if nxt in in_t:
        continue
    in_t.add(nxt)
    prim_edges.append((u + v, w))
    prim_w += w
    for nb, wn in adj16[nxt]:
        if nb not in in_t:
            heapq.heappush(pq16, (wn, min(nxt, nb), max(nxt, nb), nb))
parent16 = {v: v for v in verts16}
def find16(x):
    while parent16[x] != x:
        parent16[x] = parent16[parent16[x]]
        x = parent16[x]
    return x
kruskal_edges, kruskal_skipped, kruskal_w = [], [], 0
for w, u, v in sorted(edges16):
    ru, rv = find16(u), find16(v)
    if ru != rv:
        parent16[ru] = rv
        kruskal_edges.append((u + v, w))
        kruskal_w += w
    else:
        kruskal_skipped.append((u + v, w))
    if len(kruskal_edges) == len(verts16) - 1:
        break
assert prim_w == kruskal_w == 17
print(f"Q16 Prim (from A): {prim_edges} | 3rd={prim_edges[2]} | W*={prim_w}")
print(f"Q16 Kruskal:       {kruskal_edges} | 3rd={kruskal_edges[2]} | skipped={kruskal_skipped} | first skipped={kruskal_skipped[0]} | W*={kruskal_w}")</code></pre>
<div class="out">=== Q13 - Q16 Verification (CLO7 - CLO8) ===
Q13 (Choose TWO): A(W7 edges=14)=True, B(K6 Euler circuit)=False, C(K3,5 zeros=34)=True, D(sum 15 even)=False =&gt; Answers: A and C
Q14 Dijkstra trace from A:
    round 1: fix A (d=0) | labels={'A': 0, 'B': 4, 'C': 2, 'D': 'inf', 'E': 'inf', 'F': 'inf'}
    round 2: fix C (d=2) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 10, 'E': 12, 'F': 'inf'}
    round 3: fix B (d=3) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 12, 'F': 'inf'}
    round 4: fix D (d=8) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10, 'F': 14}
    round 5: fix E (d=10) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10, 'F': 13}
    round 6: fix F (d=13) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10, 'F': 13}
Q14 result: 4th fixed vertex = D | dist(A,F) = 13 | path = A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F
Q15 Postfix stack trace:
    token  4 -&gt; stack [4]
    token  3 -&gt; stack [4, 3]
    token  ^ -&gt; stack [64]
    token 16 -&gt; stack [64, 16]
    token  - -&gt; stack [48]
    token  8 -&gt; stack [48, 8]
    token  / -&gt; stack [6]
    token  5 -&gt; stack [6, 5]
    token  2 -&gt; stack [6, 5, 2]
    token  * -&gt; stack [6, 10]
    token  + -&gt; stack [16]
Q15 summary: full 4-ary (e=52) -&gt; n=53, i=13, l=40 | Postfix=16 | Huffman merges=[0.22, 0.4, 0.6, 1.0], L_bar=2.2200, codes={'c': '00', 'e': '010', 'd': '011', 'b': '10', 'a': '11'}
Q16 Prim (from A): [('AB', 6), ('BC', 3), ('CE', 5), ('DE', 1), ('DF', 2)] | 3rd=('CE', 5) | W*=17
Q16 Kruskal:       [('DE', 1), ('DF', 2), ('BC', 3), ('CE', 5), ('AB', 6)] | 3rd=('BC', 3) | skipped=[('EF', 4)] | first skipped=('EF', 4) | W*=17</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Carrying Exam Shortcuts Into Real Production Code (Security &amp; Engineering Angle).</strong> Every discrete-math bug above has a real-world counterpart on production Node.js / Spring Boot backends (such as <code>cuongthai.com</code>): (1) <em>Broken De Morgan in Express / Spring Security middleware:</em> negating <code>!(isAdmin &amp;&amp; isActive)</code> as <code>!isAdmin &amp;&amp; !isActive</code> opens an authentication bypass for inactive admins! (2) <em>Negative <code>%</code> in JavaScript / Java shard routing:</em> <code>hash % numShards</code> returns negative indices on negative 32-bit hashes — use <code>((h % m) + m) % m</code> in JS or <code>Math.floorMod(h, m)</code> in Java to match Rosen&#39;s <code>[0, m − 1]</code> remainder. (3) <em>Quadratic <code>O(n<sup>2</sup>)</code> loops on untrusted input:</em> an innocent nested loop like Q6 on user-supplied arrays becomes an Algorithmic Complexity DoS vector. (4) <em>Replacing a Postfix/AST stack evaluator with <code>eval()</code>:</em> invites instant Remote Code Execution (RCE). (5) <em>Missing precondition guards on Dijkstra &amp; MST:</em> feeding negative weights into Dijkstra or disconnected graphs into Prim/Kruskal silently outputs bogus routes or partial cables — always raise explicit <code>ValueError</code> guards as required in <code>discrete-toolkit</code>!</p></div>

<h3>🚀 Stretch Challenges</h3>
<p><em>Optional extensions beyond the MAD101 syllabus (NOT tested on the Final Exam) for students heading into OJT, CSD201, or technical interviews:</em></p>
<ol>
  <li><strong>Seeded Mock-Question Generator:</strong> Write a standard-library Python script (<code>random.seed(...)</code>) that randomly generates fresh practice instances of negative modulo, fast modular power, full <code>m</code>-ary tree conversions, Huffman tables, and 6-vertex Dijkstra graphs — printing both the problem sheet and an auto-verified answer key so you can drill endlessly before exam day.</li>
  <li><strong>Empirical <code>O(|E| log |V|)</code> vs. <code>O(|V|<sup>2</sup>)</code> Benchmark:</strong> Add a benchmark script to <code>discrete-toolkit</code> using <code>time.perf_counter()</code> comparing array-based Dijkstra against <code>heapq</code> Dijkstra on a sparse 1,000-vertex random graph (<code>|E| ≈ 3,000</code>) and include the measured speedup table in your <code>README.md</code> for bonus impact during your live defense!</li>
</ol>

<h3>🛠 Final Project Milestone (9 of 9) — Polishing, Integrating &amp; Defending <code>discrete-toolkit</code></h3>
<p>You built <code>discrete-toolkit</code> brick by brick from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a> through Milestones 1–8. Now comes the finish line: integrating all modules into one clean, portfolio-ready CLI package and rehearsing your live defense for the graded <strong>Programming Assignment (10% · FLM sylID 13144 — officially evaluating LO3, LO4, LO7, and LO8, with source code ≤ 50% and in-class defense ≥ 50%)</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Unify 8 Modules + CLI</span><span class="lz-d">Organize <code>src/</code> cleanly (highlighting the 4 graded PA pillars: <code>complexity_lab.py</code>, <code>number_theory.py</code>, <code>graphs.py</code>, <code>trees.py</code>) and wire one entry point <code>main.py</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">End-to-End Test Suite</span><span class="lz-d">Create <code>tests/run_all_tests.py</code> running ≥ 20 <code>assert</code> checks across all milestones, including edge-case guards (negative Dijkstra weight, disconnected MST, Huffman round-trip).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Portfolio README &amp; Tag</span><span class="lz-d">Document architecture, complexity table (Big-O of every core function), run commands, and limitations in <code>README.md</code>; commit cleanly and tag <code>v1.0-final</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">10-Min Live Defense</span><span class="lz-d">Rehearse the 10-minute presentation and answer all 8 instructor defense questions aloud without reading code line by line — ready for live modification requests!</span></div>
</div>

<p><strong>Required deliverables for the Final Project Milestone:</strong></p>
<ol>
  <li><strong>Clean Repository Structure (Python 3 standard library only — zero external dependencies):</strong>
    <ul>
      <li><code>src/logic.py</code> (M1) · <code>src/sets_functions.py</code> (M2) · <strong><code>src/complexity_lab.py</code> (M3 — PA LO3)</strong> · <strong><code>src/number_theory.py</code> (M4 — PA LO4)</strong> · <code>src/recursion_lab.py</code> (M5) · <code>src/counting_recurrence.py</code> (M6) · <strong><code>src/graphs.py</code> (M7 — PA LO7)</strong> · <strong><code>src/trees.py</code> (M8 — PA LO8)</strong>.</li>
      <li><code>main.py</code>: single command-line demo (<code>python3 main.py</code>) that walks through one cohesive end-to-end scenario of your registered topic using all core modules.</li>
    </ul>
  </li>
  <li><strong>Master Test Runner <code>tests/run_all_tests.py</code>:</strong> executes at least <strong>20 automated <code>assert</code> checks</strong> (covering every milestone plus at least 3 explicit error-guard checks) and exits with status <code>0</code>. Review <a href="/courses/python/learn?lessonSlug=py-2-4-package">Python · 2.4 Packages &amp; Project Structure</a> if your imports need tidying.</li>
  <li><strong>Portfolio-Grade <code>README.md</code>:</strong> states your registered topic, maps each module to MAD101 CLOs (explicitly spotlighting LO3, LO4, LO7, LO8), includes a <strong>Big-O complexity table</strong> of your implemented algorithms, shows exact commands to run <code>main.py</code> and <code>tests/run_all_tests.py</code>, and pastes real terminal output.</li>
  <li><strong>Git Tag <code>v1.0-final</code> + Defense Prep Sheet:</strong> commit all final changes cleanly, tag <code>v1.0-final</code>, and prepare concise 2-sentence verbal answers to the 8 defense questions below.</li>
</ol>

<p><strong>🧭 Final Integration &amp; Defense Showcase for Each Topic from Lesson 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Registered Topic</th><th>End-to-End <code>main.py</code> Demo Flow &amp; Key Defense Highlight</th></tr>
  </thead>
  <tbody>
    <tr><td>1. RBAC Permission Rule Checker</td><td>Evaluate De Morgan guard + BitSet role mask → binary-search policy table (LO3) → hash/mod policy ID (LO4) → check role-inheritance graph paths (LO7) → parse Postfix rule AST &amp; Huffman-compress audit logs (LO8).</td></tr>
    <tr><td>2. Conflict-Free Exam Scheduler</td><td>Validate student eligibility logic &amp; slot bitmasks → greedy schedule + Big-O comparison (LO3) → modular room-code hashing (LO4) → conflict-graph degree/bipartite &amp; shortest campus transfer (LO7) → DFS/BFS conflict spanning tree &amp; Huffman timetable log (LO8).</td></tr>
    <tr><td>3. FPT Dormitory Campus Map (Dijkstra)</td><td>Check access logic &amp; facility BitSets → binary-search room directory (LO3) → modular check-in code (LO4) → <strong>highlight Dijkstra shortest routes across dorm/lecture halls (LO7)</strong> → <strong>contrast directly against Prim/Kruskal fiber-optic MST (LO8)</strong>!</td></tr>
    <tr><td>4. Huffman Text Compressor</td><td>Validate input constraints &amp; alphabet bitmask → benchmark sort/search counters (LO3) → modular checksum verification (LO4) → relay-node shortest path (LO7) → <strong>highlight full <code>heapq</code> Huffman encode/decode, prefix check &amp; bit-saving ratio (LO8)</strong>!</td></tr>
    <tr><td>5. Toy RSA Message Encryptor</td><td>Verify key-policy logic → benchmark fast modular power vs. naive multiplication (LO3) → <strong>highlight Euclid/Extended Euclid, modular inverse &amp; toy RSA encrypt/decrypt (LO4)</strong> → key-relay shortest path (LO7) → Huffman pre-compression &amp; MST relay backbone (LO8).</td></tr>
    <tr><td>6. Password Generator &amp; Keyspace Counter</td><td>Check policy rules &amp; charset bitmasks → count keyspace <code>P(n, r)</code> &amp; measure brute-force Big-O (LO3) → modular hash/LCG salt demo (LO4) → character-transition graph checks (LO7) → BST policy lookup &amp; Huffman audit compression (LO8).</td></tr>
    <tr><td>7. Self-Chosen Topic</td><td>Connect at least one real workflow in <code>main.py</code> passing through all 4 graded pillars (LO3 complexity/search/sort, LO4 number theory/mod, LO7 graphs/Dijkstra, LO8 trees/Huffman/MST) with ≥ 20 passing <code>assert</code> tests.</td></tr>
  </tbody>
</table>

<p><strong>▶️ End-to-End Integration Demo — Sample Topic “FPTU Library Group Study Room Platform” (continuing Milestones 2–8, hypothetical numbers):</strong></p>
<p class="note-ct">This standalone script (<code>05-moc-du-an-cuoi.py</code>) demonstrates what your final <code>main.py</code> + <code>tests/run_all_tests.py</code> flow should feel like: one cohesive domain running cleanly across all 8 chapters using Python 3 standard library only, with 16 automated integration assertions (including explicit guards against negative Dijkstra weights and disconnected MST inputs). All figures are hypothetical; the output below is verbatim from a real run.</p>

<pre><code class="language-python"># Final Project Milestone (9 of 9) — End-to-End Integration &amp; Automated Defense Suite
# Sample topic: FPTU Library Group Study Room Platform (continuing Milestones 2-8, hypothetical numbers)
import heapq
import math
from collections import Counter


# --- Pillar 1 (Ch 1 &amp; Ch 2): Logic guard (De Morgan) + BitSet slot conflict check ---
def can_book_room(is_student, has_hold, is_slot_free):
    direct = is_student and (not has_hold) and is_slot_free
    demorgan = not ((not is_student) or has_hold or (not is_slot_free))
    assert direct == demorgan
    return direct


def bitset_conflict(mask_a, mask_b):
    return (mask_a &amp; mask_b) != 0


# --- Pillar 2 (Ch 3 - LO3): Rosen Binary Search + Greedy Interval Room Scheduling ---
def rosen_binary_search(sorted_rooms, target):
    i, j = 0, len(sorted_rooms) - 1
    comps = 0
    while i &lt; j:
        m = (i + j) // 2
        comps += 1
        if target &gt; sorted_rooms[m]:
            i = m + 1
        else:
            j = m
    comps += 1
    return (i if sorted_rooms and sorted_rooms[i] == target else -1), comps


def greedy_schedule(requests):
    chosen, last_end = [], -1
    for name, start, end in sorted(requests, key=lambda item: (item[2], item[1])):
        if start &gt;= last_end:
            chosen.append((name, start, end))
            last_end = end
    return chosen


# --- Pillar 3 (Ch 4 - LO4): Fast Modular Power + Rosen Non-Negative Mod ---
def fast_mod_pow(base, exp, mod):
    res, power, e = 1, base % mod, exp
    while e &gt; 0:
        if e &amp; 1:
            res = (res * power) % mod
        power = (power * power) % mod
        e &gt;&gt;= 1
    return res


def booking_token_code(student_num, salt_exp, mod_prime):
    return fast_mod_pow(student_num, salt_exp, mod_prime)


def shard_index_rosen(raw_hash, num_shards):
    return raw_hash % num_shards


# --- Pillar 4 (Ch 5 &amp; Ch 6): Recursive Cost + Counting Combinations ---
def recursive_audit_cost(levels):
    return 1 if levels == 0 else 2 * recursive_audit_cost(levels - 1) + 1


def count_room_committees(total_rooms, pick):
    return math.comb(total_rooms, pick)


# --- Pillar 5 (Ch 7 - LO7): Dijkstra Shortest Campus Path (with negative-weight guard) ---
def dijkstra_campus(verts, edges, start):
    adj = {v: [] for v in verts}
    for u, v, w in edges:
        if w &lt; 0:
            raise ValueError("Negative edge weight forbidden in Dijkstra")
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = {v: math.inf for v in verts}
    prev = {v: None for v in verts}
    dist[start] = 0
    pq, seen = [(0, start)], set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in seen:
            continue
        seen.add(u)
        for v, w in adj[u]:
            if d + w &lt; dist[v]:
                dist[v] = d + w
                prev[v] = u
                heapq.heappush(pq, (dist[v], v))
    return dist, prev


# --- Pillar 6 (Ch 8 - LO8): Lossless Huffman + Prim &amp; Kruskal MST ---
def huffman_roundtrip(text):
    freq = Counter(text)
    heap, uid = [], 0
    for ch, cnt in sorted(freq.items()):
        heapq.heappush(heap, (cnt, uid, ch))
        uid += 1
    while len(heap) &gt; 1:
        w1, _, left = heapq.heappop(heap)
        w2, _, right = heapq.heappop(heap)
        heapq.heappush(heap, (w1 + w2, uid, (left, right)))
        uid += 1
    root = heap[0][2]
    codes = {}
    def walk(node, pref):
        if isinstance(node, str):
            codes[node] = pref
        else:
            walk(node[0], pref + "0")
            walk(node[1], pref + "1")
    walk(root, "")
    bits = "".join(codes[ch] for ch in text)
    out, cur = [], root
    for b in bits:
        cur = cur[0] if b == "0" else cur[1]
        if isinstance(cur, str):
            out.append(cur)
            cur = root
    return codes, bits, "".join(out), len(bits) / len(text)


def mst_prim_kruskal(verts, edges, start):
    adj = {v: [] for v in verts}
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    in_t = {start}
    pq = [(w, min(start, v), max(start, v), v) for v, w in adj[start]]
    heapq.heapify(pq)
    p_edges, p_w = [], 0
    while pq and len(in_t) &lt; len(verts):
        w, u, v, nxt = heapq.heappop(pq)
        if nxt in in_t:
            continue
        in_t.add(nxt)
        p_edges.append((u, v, w))
        p_w += w
        for nb, wn in adj[nxt]:
            if nb not in in_t:
                heapq.heappush(pq, (wn, min(nxt, nb), max(nxt, nb), nb))
    if len(p_edges) != len(verts) - 1:
        raise ValueError("Graph is disconnected: no MST exists")
    parent = {v: v for v in verts}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    k_edges, k_w = [], 0
    for u, v, w in sorted(edges, key=lambda x: (x[2], min(x[0], x[1]), max(x[0], x[1]))):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            k_edges.append((min(u, v), max(u, v), w))
            k_w += w
    return (p_edges, p_w), (k_edges, k_w)


# === Automated End-to-End Defense Test Suite (16 assertions) ===
assert can_book_room(True, False, True) is True
assert can_book_room(True, True, True) is False
assert bitset_conflict(0b00110000, 0b00011000) is True
assert bitset_conflict(0b11000000, 0b00001100) is False

rooms = ["R101", "R102", "R201", "R204", "R301", "R308", "R402", "R501"]
idx, comps = rosen_binary_search(rooms, "R308")
assert idx == 5 and comps == 4
assert rosen_binary_search(rooms, "R999")[0] == -1
reqs = [("G1", 8, 10), ("G2", 9, 11), ("G3", 10, 12), ("G4", 11, 13), ("G5", 12, 14)]
sched = greedy_schedule(reqs)
assert [s[0] for s in sched] == ["G1", "G3", "G5"]

tok = booking_token_code(180421, 17, 997)
assert tok == pow(180421, 17, 997)
assert shard_index_rosen(-47, 12) == 1
assert math.gcd(462, 198) == 66

assert recursive_audit_cost(5) == (2 ** 6) - 1 == 63
assert count_room_committees(8, 3) == 56

nodes = ["Gate", "Alpha", "Beta", "Lib", "R308", "DormA"]
walkways = [
    ("Gate", "Alpha", 4), ("Gate", "Beta", 2), ("Alpha", "Beta", 1),
    ("Alpha", "Lib", 5), ("Beta", "Lib", 7), ("Lib", "R308", 2),
    ("Alpha", "DormA", 6), ("Lib", "DormA", 3), ("R308", "DormA", 4),
]
dist_map, _ = dijkstra_campus(nodes, walkways, "Gate")
assert dist_map["R308"] == 10 and dist_map["DormA"] == 9
neg_caught = False
try:
    dijkstra_campus(["X", "Y"], [("X", "Y", -2)], "X")
except ValueError:
    neg_caught = True
assert neg_caught is True

log_stream = "BBBBAABBCCBBDBBBEEBBABBBCCBBBB"
codes, bitstr, decoded, avg_bits = huffman_roundtrip(log_stream)
assert decoded == log_stream and avg_bits &lt; 3.0
(p_e, p_w), (k_e, k_w) = mst_prim_kruskal(nodes, walkways, "Gate")
assert p_w == k_w == 13 and len(p_e) == len(k_e) == len(nodes) - 1
disc_caught = False
try:
    mst_prim_kruskal(["P", "Q", "R"], [("P", "Q", 3)], "P")
except ValueError:
    disc_caught = True
assert disc_caught is True

print("=== discrete-toolkit v1.0-final — End-to-End Capstone Demo ===")
print("Sample topic: FPTU Library Group Study Room Platform (hypothetical numbers)")
print(f"[Ch1-2] Logic guard OK={can_book_room(True, False, True)} | BitSet overlap(0b00110000, 0b00011000)={bitset_conflict(0b00110000, 0b00011000)}")
print(f"[Ch3-LO3] BinarySearch 'R308' -&gt; idx={idx} ({comps} comps) | Greedy max rooms={len(sched)} {[s[0] for s in sched]}")
print(f"[Ch4-LO4] Token 180421^17 mod 997 = {tok} | Rosen shard(-47, 12) = {shard_index_rosen(-47, 12)}")
print(f"[Ch5-6] Recursive audit(5) = {recursive_audit_cost(5)} | C(8,3) = {count_room_committees(8, 3)}")
print(f"[Ch7-LO7] Dijkstra Gate-&gt;R308 = {dist_map['R308']}, Gate-&gt;DormA = {dist_map['DormA']} | neg-weight blocked={neg_caught}")
print(f"[Ch8-LO8] Huffman ({len(log_stream)} chars) -&gt; {len(bitstr)} bits (L_bar={avg_bits:.4f}), lossless={decoded == log_stream}")
print(f"[Ch8-LO8] Campus MST: Prim={p_w} == Kruskal={k_w} ({len(k_e)} edges) | disconnected blocked={disc_caught}")
print("ALL 16 END-TO-END CAPSTONE ASSERTIONS PASSED!")</code></pre>
<div class="out">=== discrete-toolkit v1.0-final — End-to-End Capstone Demo ===
Sample topic: FPTU Library Group Study Room Platform (hypothetical numbers)
[Ch1-2] Logic guard OK=True | BitSet overlap(0b00110000, 0b00011000)=True
[Ch3-LO3] BinarySearch 'R308' -&gt; idx=5 (4 comps) | Greedy max rooms=3 ['G1', 'G3', 'G5']
[Ch4-LO4] Token 180421^17 mod 997 = 319 | Rosen shard(-47, 12) = 1
[Ch5-6] Recursive audit(5) = 63 | C(8,3) = 56
[Ch7-LO7] Dijkstra Gate-&gt;R308 = 10, Gate-&gt;DormA = 9 | neg-weight blocked=True
[Ch8-LO8] Huffman (30 chars) -&gt; 49 bits (L_bar=1.6333), lossless=True
[Ch8-LO8] Campus MST: Prim=13 == Kruskal=13 (5 edges) | disconnected blocked=True
ALL 16 END-TO-END CAPSTONE ASSERTIONS PASSED!</div>

<h4>🎤 10-Minute Live Defense Script &amp; 8 Questions the Instructor Panel Will Ask</h4>
<p>Remember: in MAD101&#39;s <strong>Programming Assignment (10%)</strong>, submitting working code is worth at most <strong>50%</strong> — the other <strong>≥ 50%</strong> is decided in live Q&amp;A where the lecturer verifies that <em>you</em> truly wrote and understood every algorithm. Split a 10-minute defense cleanly: <strong>Minutes 0–2</strong> (problem &amp; 8-module architecture), <strong>Minutes 2–5</strong> (live run of <code>python3 main.py</code> and <code>python3 tests/run_all_tests.py</code> showing green asserts + error guards), and <strong>Minutes 5–10</strong> (live panel Q&amp;A + one small on-the-spot tweak). Practice answering these 8 classic panel questions aloud in 2 crisp sentences each:</p>

<table>
  <thead>
    <tr><th>#</th><th>Panel / Lecturer Question</th><th>Winning 2-Sentence Answer Framework</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>(LO3)</strong> Why does your <code>fast_mod_pow</code> beat a naive <code>for</code> loop, and what is its Big-O?</td><td>A naive loop performs <code>e</code> multiplications (<code>O(e)</code>, exponential in bit length), whereas binary exponentiation halves <code>e</code> each iteration for <strong><code>O(log e)</code></strong> modular multiplications. That keeps intermediate numbers strictly below <code>m<sup>2</sup></code> so even huge exponents compute instantaneously.</td></tr>
    <tr><td>2</td><td><strong>(LO3)</strong> What is the worst-case time complexity of your sorting/searching functions, and how did you prove it?</td><td>Linear search is <code>O(n)</code>, Rosen Binary Search is <code>O(log n)</code> (requires a sorted list), and Bubble/Insertion Sort are <code>O(n<sup>2</sup>)</code> worst case. My test suite counts actual comparisons at <code>n = 10, 20, 40</code> to confirm the empirical curve matches the Big-O witness <code>(C, k)</code>.</td></tr>
    <tr><td>3</td><td><strong>(LO4)</strong> Why did you check <code>gcd(a, m) == 1</code> before computing a modular inverse, and why does Python&#39;s <code>%</code> match Rosen on negatives?</td><td>A modular inverse of <code>a mod m</code> exists if and only if <code>gcd(a, m) = 1</code> (by Bézout&#39;s identity <code>sa + tm = 1</code>). Python&#39;s <code>a % m</code> for <code>m &gt; 0</code> always returns a remainder in <code>[0, m − 1]</code>, matching Rosen 4.1 (unlike C/Java where negative inputs produce negative remainders).</td></tr>
    <tr><td>4</td><td><strong>(LO7)</strong> Why does your Dijkstra function raise <code>ValueError</code> on negative edge weights?</td><td>Dijkstra&#39;s greedy step assumes once the minimum-label vertex <code>u</code> is fixed in <code>S</code>, no future path can reduce <code>d(u)</code> — which holds only when every edge weight is <code>≥ 0</code>. A negative edge later could lower an already-fixed distance and silently return a wrong shortest path.</td></tr>
    <tr><td>5</td><td><strong>(LO7 vs. LO8)</strong> Why did Dijkstra&#39;s shortest-path tree and your Prim/Kruskal MST pick different edges on the same campus graph?</td><td>Dijkstra minimizes individual path lengths from one fixed root (<code>Gate</code>), whereas an MST minimizes the <em>total</em> sum of all <code>n − 1</code> edge weights connecting the entire graph. A direct spoke may shorten one root path while costing more overall cabling than chaining through a nearby hub.</td></tr>
    <tr><td>6</td><td><strong>(LO8)</strong> Why are Prim and Kruskal guaranteed to produce the exact same total weight <code>W*</code> even when they add edges in a different order?</td><td>Both greedy algorithms obey the Cut Property and build an optimal spanning tree of <code>n − 1</code> edges, so the minimum total weight <code>W*</code> is always unique. When all edge weights are distinct, even the final edge set is unique — only the order of selection differs (rooted growth vs. global edge sort).</td></tr>
    <tr><td>7</td><td><strong>(LO8)</strong> How do you prove your Huffman encoder is 100% lossless and uniquely decodable without separator symbols?</td><td>Because Huffman places symbols <em>only at leaves</em> of the binary tree, no codeword can be a prefix of any other codeword (the prefix property). Therefore decoding simply walks <code>0 = left / 1 = right</code> from root to leaf, and my test asserts <code>decoded == original</code> on every input.</td></tr>
    <tr><td>8</td><td><strong>(Live Edit Check)</strong> If I add <code>+10</code> to every edge weight right now, predict what happens to your Dijkstra path vs. your MST before hitting Run!</td><td>Every spanning tree has exactly <code>n − 1</code> edges, so adding <code>+10</code> shifts every spanning tree by the same constant <code>10(n − 1)</code> — the <strong>MST edge set stays identical</strong> and <code>W*</code> rises by <code>10(n − 1)</code>. By contrast, a Dijkstra path with fewer hops gains less than a multi-hop path, so the <strong>shortest path can flip</strong>!</td></tr>
  </tbody>
</table>

<h4>📊 Final Project Defense Rubric (10-Point Scale · FLM Programming Assignment Split)</h4>
<table>
  <thead>
    <tr><th>Rubric Dimension</th><th>Weight</th><th>Full-Marks Standard</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Source Code, Standard-Library Purity &amp; Automated Tests (≤ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>Clean 8-module <code>discrete-toolkit</code> structure + unified <code>main.py</code>; zero external packages; ≥ 20 passing <code>assert</code> checks covering LO3, LO4, LO7, LO8 plus explicit <code>ValueError</code> guards (negative Dijkstra weight, disconnected MST, non-coprime inverse); clear <code>README.md</code> with Big-O table and tag <code>v1.0-final</code>.</td></tr>
    <tr><td><strong>2. Live Defense, Walkthrough &amp; On-the-Spot Modification (≥ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>Clear 10-minute presentation; answers panel questions across LO3/LO4/LO7/LO8 accurately without reading lines verbatim; correctly predicts output and executes one live small modification requested by the lecturer.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10.0 pts</strong></td><td><strong>Portfolio-ready pass: ≥ 8.0/10</strong> (strong foundation for OJT interviews and <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>).</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>🎯 Done when (Final Project Milestone 9 of 9):</strong></p>
<ul>
  <li><code>python3 main.py</code> runs your complete end-to-end topic demo cleanly with zero external libraries.</li>
  <li><code>python3 tests/run_all_tests.py</code> passes ≥ 20 automated <code>assert</code> checks (including all 4 graded Programming Assignment pillars LO3, LO4, LO7, LO8 and negative-weight / disconnected-graph error guards).</li>
  <li><code>README.md</code> documents architecture, Big-O complexity table, and exact run commands; repository is tagged <code>v1.0-final</code>.</li>
  <li>You can deliver the 10-minute demo and answer all 8 panel defense questions aloud without reading notes.</li>
</ul></div>

<p><strong>📤 Submit:</strong> Record your final GitHub repository link, the <code>v1.0-final</code> tag, a screenshot of your green <code>run_all_tests.py</code> terminal output, and your self-scored 16-question mock exam breakdown by CLO before advancing to the final quiz.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Drill 1 — Logic Negation &amp; Rosen Modulo (By Hand First):</strong> Write the simplified negation of <code>p → q</code>, compute <code>143 mod 19</code> and <code>(−143) mod 19</code> (verify their sum equals <code>19</code>!), and compute <code>2<sup>35</sup> mod 13</code>. <em>(Targets: <code>p ∧ ¬q</code>; <code>10</code>, <code>9</code>; <code>7</code>.)</em></li>
    <li><strong>Drill 2 — Inclusion–Exclusion &amp; Master Theorem (By Hand First):</strong> Count integers in <code>[1, 240]</code> divisible by <code>6</code> or <code>8</code> (use <code>lcm</code>!), and classify <code>f(n) = 2·f(n/2) + 5n</code> by Rosen&#39;s Master Theorem. <em>(Targets: <code>60</code>; <code>O(n log n)</code>.)</em></li>
    <li><strong>Drill 3 — 4-Vertex Dijkstra Flash Trace (By Hand First):</strong> On <code>{S, U, V, T}</code> with undirected edges <code>S–U (3), S–V (8), U–V (2), U–T (9), V–T (4)</code>, find the fixed-vertex order and shortest distance <code>S → T</code>. <em>(Targets: <code>S, U, V, T</code>; <code>9</code>.)</em></li>
    <li><strong>Drill 4 — Full 3-ary Tree &amp; Huffman (By Hand First, Then Run Python):</strong> Find <code>n, i, l</code> for a full 3-ary tree with <code>36</code> edges, and find Huffman <code>L̄</code> for <code>{A: 0.50, B: 0.25, C: 0.15, D: 0.10}</code> — then run the script below to verify all four drills!</li>
  </ol>
  <p><strong>Done when:</strong> Every hand answer matches the Python output 100% — <code>10 / 9 / 7</code>, <code>60 / O(n log n)</code>, <code>9 (S→U→V→T)</code>, and <code>n=37, i=12, l=25 / L̄=1.7500</code>.</p>
</div>

<pre><code class="language-python"># Verification for Practice (15-20 min) — 4 Final Pre-Exam Drills
import heapq
import math
from itertools import product

print("=== Practice (15-20 min) Final Pre-Exam Verification ===")

# Drill 1 (Ch 1 &amp; Ch 4): Negation of implication + Rosen negative mod + mod pow
imp = lambda p, q: (not p) or q
neg_ok = all((not imp(p, q)) == (p and (not q)) for p, q in product([True, False], repeat=2))
m_pos = 143 % 19
m_neg = (-143) % 19
p_val = pow(2, 35, 13)
assert neg_ok and m_pos == 10 and m_neg == 9 and (m_pos + m_neg == 19) and p_val == 7
print(f"Drill 1: neg(p-&gt;q)===p&amp;~q: {neg_ok} | 143 mod 19={m_pos}, -143 mod 19={m_neg} (sum={m_pos+m_neg}) | 2^35 mod 13={p_val}")

# Drill 2 (Ch 6): Inclusion-Exclusion on [1, 240] divisible by 6 or 8 + Master Theorem
ie_240 = sum(1 for k in range(1, 241) if k % 6 == 0 or k % 8 == 0)
ie_240_f = 240 // 6 + 240 // 8 - 240 // math.lcm(6, 8)
assert ie_240 == ie_240_f == 60
print(f"Drill 2: div by 6 or 8 in [1,240] = {ie_240} (lcm=24) | f(n)=2f(n/2)+5n -&gt; a=2, b=2, d=1 =&gt; O(n log n)")

# Drill 3 (Ch 7): 4-vertex Dijkstra S -&gt; T
verts3 = ["S", "U", "V", "T"]
edges3 = [("S", "U", 3), ("S", "V", 8), ("U", "V", 2), ("U", "T", 9), ("V", "T", 4)]
adj3 = {v: [] for v in verts3}
for u, v, w in edges3:
    adj3[u].append((v, w))
    adj3[v].append((u, w))
dist3 = {v: math.inf for v in verts3}
dist3["S"] = 0
pq3, ord3, seen3 = [(0, "S")], [], set()
while pq3:
    d, u = heapq.heappop(pq3)
    if u in seen3:
        continue
    seen3.add(u)
    ord3.append(u)
    for v, w in adj3[u]:
        if d + w &lt; dist3[v]:
            dist3[v] = d + w
            heapq.heappush(pq3, (dist3[v], v))
assert ord3 == ["S", "U", "V", "T"] and dist3["T"] == 9
print(f"Drill 3: Dijkstra S-&gt;T = {dist3['T']} | fixed order = {ord3}")

# Drill 4 (Ch 8): Full 3-ary tree with 36 edges + Huffman
e4 = 36
i4, n4, l4 = e4 // 3, e4 + 1, 2 * (e4 // 3) + 1
hp4 = [(0.50, 0, "A"), (0.25, 1, "B"), (0.15, 2, "C"), (0.10, 3, "D")]
heapq.heapify(hp4)
uid4, msum4 = 4, 0.0
while len(hp4) &gt; 1:
    w1, _, a = heapq.heappop(hp4)
    w2, _, b = heapq.heappop(hp4)
    wn = round(w1 + w2, 4)
    msum4 = round(msum4 + wn, 4)
    heapq.heappush(hp4, (wn, uid4, (a, b)))
    uid4 += 1
assert (n4, i4, l4) == (37, 12, 25) and abs(msum4 - 1.75) &lt; 1e-9
print(f"Drill 4: Full 3-ary (e=36) -&gt; n={n4}, i={i4}, l={l4} | Huffman L_bar = {msum4:.4f} bits/symbol")</code></pre>
<div class="out">=== Practice (15-20 min) Final Pre-Exam Verification ===
Drill 1: neg(p-&gt;q)===p&amp;~q: True | 143 mod 19=10, -143 mod 19=9 (sum=19) | 2^35 mod 13=7
Drill 2: div by 6 or 8 in [1,240] = 60 (lcm=24) | f(n)=2f(n/2)+5n -&gt; a=2, b=2, d=1 =&gt; O(n log n)
Drill 3: Dijkstra S-&gt;T = 9 | fixed order = ['S', 'U', 'V', 'T']
Drill 4: Full 3-ary (e=36) -&gt; n=37, i=12, l=25 | Huffman L_bar = 1.7500 bits/symbol</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Course Learning Outcome (CLO)</span><span class="v">The 8 syllabus skill pillars (CLO1–CLO8) mapped evenly across the MAD101 Final Exam (≥ 6 questions per chapter).</span></div>
  <div class="kv"><span class="k">Choose-TWO &amp; “None” Items</span><span class="v">Two high-stakes FE question formats where guessing fails: verify every option independently and trust verified math when A–D fail.</span></div>
  <div class="kv"><span class="k">Rosen Binary Search (Alg. 3)</span><span class="v">1-based binary search looping <code>while i &lt; j</code> that never exits early when <code>a<sub>m</sub> = x</code>, always halving until <code>i = j</code>.</span></div>
  <div class="kv"><span class="k">Rosen Division Algorithm</span><span class="v">Writes <code>a = dq + r</code> with <code>0 ≤ r &lt; d</code> even for negative <code>a</code>, guaranteeing <code>(a mod d) + (−a mod d) = d</code> when <code>d ∤ a</code>.</span></div>
  <div class="kv"><span class="k">Master Theorem (Rosen 8.3)</span><span class="v">Classifies <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> directly by comparing <code>a</code> against <code>b<sup>d</sup></code> (three cases).</span></div>
  <div class="kv"><span class="k">Triangle-Inequality Check</span><span class="v">10-second Dijkstra sanity test: on a correct shortest-path distance map, every undirected edge satisfies <code>|d(u) − d(v)| ≤ w(u, v)</code>.</span></div>
  <div class="kv"><span class="k">End-to-End Integration Test</span><span class="v">Automated test suite (<code>run_all_tests.py</code>) verifying all <code>discrete-toolkit</code> modules and error guards together before defense.</span></div>
  <div class="kv"><span class="k">Programming Assignment Defense</span><span class="v">Live in-class instructor Q&amp;A (≥ 50% of PA grade) testing deep ownership of LO3, LO4, LO7, and LO8 algorithms.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>This final Lab unifies <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Lesson 9.1</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2</a> into one timed 16-question Mock Final Exam covering every CLO (CLO1–CLO8), verified 100% by Python standard-library scripts.</li>
  <li>Never rush past classic exam traps: check “Choose TWO” and “None of the other choices is correct” carefully, trace Rosen Binary Search until <code>i = j</code>, keep remainders in <code>[0, d − 1]</code>, use <code>lcm</code> in Inclusion–Exclusion, convert <code>e → n = e + 1</code> in <code>m</code>-ary trees, and distinguish Prim&#39;s rooted order from Kruskal&#39;s global edge sort.</li>
  <li>Your <strong>Final Project Milestone (9 of 9)</strong> turns <code>discrete-toolkit</code> into a clean, dependency-free GitHub portfolio project tagged <code>v1.0-final</code> with ≥ 20 passing end-to-end <code>assert</code> checks and explicit precondition guards.</li>
  <li>Remember the FLM 50/50 rule on the Programming Assignment (10%): clean code earns at most half the marks — rehearsing the 10-minute demo and 8 panel questions earns the decisive second half.</li>
  <li><strong>Immediate next steps:</strong> Take the final <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-4-quiz">Lesson 9.4 — Comprehensive Course Quiz (8 Questions)</a>, then run full 50-question timed simulations in the <a href="/exam?course=MAD101&amp;kind=FE">MAD101 Exam Room</a> until you score comfortably above 40/50!</li>
  <li><strong>Where MAD101 takes you next:</strong> Carry these foundations straight into <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>, <a href="/academy/courses/introduction-to-databases">DBI202</a>, <a href="/academy/courses/statistics-and-probability">MAS291</a>, and deeper engineering tracks like <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview</a> and <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-4-quiz">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.4 — Comprehensive MAD101 Final Quiz (8 Questions)</span><span class="lc-sub">One final timed 12-minute checkpoint spanning all 8 CLOs to close out the course right after this Lab.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Full 50-Question / 60-Minute FE Practice</span><span class="lc-sub">Simulate real timed FPTU Final Exam papers back-to-back using your 3-pass pacing and 10-second self-checks.</span></span>
</a>
<a class="link-card" href="/academy/courses/data-structures-and-algorithms">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Next Academy Course — CSD201 Data Structures &amp; Algorithms</span><span class="lc-sub">Turn your MAD101 Big-O, recursion, graphs, Dijkstra, BST, and MST foundations into production Java/C++ data structures.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">DSA Interview · 7.4 — Dijkstra &amp; Union-Find in Coding Interviews</span><span class="lc-sub">Take your Chapter 7–8 Dijkstra and Kruskal Union-Find skills directly into real OJT &amp; tech-interview problems.</span></span>
</a>
<a class="link-card" href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Applied Cryptography · 5.2 — RSA in Production Systems</span><span class="lc-sub">See how Chapter 4 modular exponentiation and inverses evolve into real padded RSA, TLS, and modern security.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT open lecture notes and problem sets covering proofs, number theory, graphs, and counting for deeper mastery.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 9 · Lab cuối 9.3 · Đề luyện tổng hợp (CLO1–CLO8) + Hoàn thiện &amp; Bảo vệ dự án</span>
<h2>Đề luyện tổng hợp cả môn có lời giải chi tiết &amp; Mốc dự án cuối: Hoàn thiện và Bảo vệ <code>discrete-toolkit</code></h2>
<p class="lead">Đọc xong chiến lược thi ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Bài 9.1 (Cách làm Progress Test)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2 (Cách làm bài thi cuối kỳ FE)</a> mới chỉ là một nửa chặng đường — sự tự tin thật sự chỉ xuất hiện khi bạn bấm đồng hồ làm trọn một đề tổng hợp phủ đủ mọi chuẩn đầu ra (không mở vở) và đứng lên bảo vệ mã nguồn mình tự viết. Bài Lab cuối này gói trọn cả môn MAD101 (<strong>CLO1–CLO8</strong> · giáo trình Rosen Chương 1–11 · FLM Buổi 1–60) vào hai đầu ra thực chiến: (1) một <strong>Đề luyện tổng hợp chuẩn FE gồm 16 câu (bấm giờ 20 phút, đúng 2 câu/CLO)</strong> có đủ câu chọn một, câu <em>Choose TWO</em> (chọn HAI), câu <em>None of the other choices is correct</em> (không có phương án nào đúng), chạy tay mã giả, và bảng Dijkstra/Huffman/MST — kèm gợi ý 3 bậc, bảng tiêu chí chấm điểm (rubric) thang 10 chuẩn FLM, lời giải từng bước + giải thích từng phương án nhiễu + 100% Python kiểm chứng chạy thật; và (2) <strong>Mốc dự án cuối (Mốc 9/9)</strong> giúp bạn tích hợp, kiểm thử đầu-cuối (end-to-end), gắn tag <code>v1.0-final</code> và diễn tập bảo vệ <strong>Programming Assignment (10%)</strong> cho kho mã nguồn <code>discrete-toolkit</code>.</p>

<div class="callout warn"><p><strong>Nhắc lại quy chế qua môn &amp; chấm điểm FLM (sylID 13144 · Quyết định 932/QĐ-ĐHFPT):</strong> Để qua môn MAD101, <strong>mọi cột điểm thành phần phải &gt; 0</strong>, điểm <strong>Final Exam (40%, 50 câu chấm máy / 60 phút, ≥ 6 câu/chương) phải đạt ≥ 4.0/10</strong> (tối thiểu 20/50 câu đúng), và <strong>điểm tổng kết ≥ 5.0/10</strong>. Riêng bài <strong>Programming Assignment (10%)</strong> chấm chính thức 4 chuẩn đầu ra <strong>LO3, LO4, LO7 và LO8</strong> (Thuật toán/Big-O, Số học, Đồ thị, Cây) theo tỷ lệ <strong>mã nguồn/sản phẩm ≤ 50%</strong> và <strong>giảng viên đánh giá/vấn đáp trực tiếp trên lớp ≥ 50%</strong>. Hãy coi bài 9.3 này là buổi tổng duyệt thật trước cả phòng thi FE lẫn buổi bảo vệ code.</p></div>

<p><strong>Cách tổng duyệt để đạt hiệu quả cao nhất:</strong> Đặt đồng hồ đếm ngược đúng <strong>20 phút</strong> (75 giây/câu — ngang nhịp ~72 giây/câu của đề FE 50 câu / 60 phút) và tự giải Câu 1–16 ra giấy trắng <em>trước khi</em> nhìn gợi ý hay lời giải. Áp dụng đúng chiến lược 3 lượt và 5 phép tự kiểm 10 giây từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2</a>. Hết giờ mới mở lời giải tham khảo, chạy Python đối chiếu, tự chấm theo rubric, rồi hoàn thiện Mốc dự án cuối và tập nói 8 câu vấn đáp hội đồng trước khi chốt hạ bằng <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-4-quiz">Bài 9.4 (Kiểm tra tổng hợp cả môn)</a>.</p>

<h3>1. Bản đồ 8 CLO &amp; Quy trình tổng duyệt trước ngày thi</h3>
<p>Mọi câu hỏi trong đề thi cuối kỳ MAD101 đều rơi vào đúng một trong 8 Chuẩn đầu ra (CLO — Course Learning Outcome). Hãy nhìn qua bản đồ dưới đây trước khi bấm giờ để biết 16 câu trong đề luyện ánh xạ thẳng vào từng CLO như thế nào — và sau khi chấm xong, sai câu nào thì nhảy thẳng về đúng chương đó vá lỗ hổng ngay lập tức:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CLO1 · Logic &amp; Chứng minh (Câu 1–2 · Rosen 1.1–1.6 · FLM 1.1–1.5)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>logically equivalent</code> (tương đương logic), <code>contrapositive</code> (phản đảo), <code>negation</code> (phủ định), <code>valid argument</code> (lập luận hợp lệ). Cốt lõi: <code>p → q ≡ ¬p ∨ q</code>, thứ tự lượng từ <code>∀x ∃y</code> khác <code>∃y ∀x</code>, bắt nguỵ biện khẳng định hậu kiện. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">1.3–1.7</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CLO2 · Tập hợp, Hàm &amp; Dãy (Câu 3–4 · Rosen 2.1–2.4 · FLM 2.1–2.4)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>bit string</code> (chuỗi bit), <code>power set</code> (tập luỹ thừa), <code>one-to-one</code> (đơn ánh), <code>onto</code> (toàn ánh), <code>summation</code> (tổng Σ — đọc là xích-ma, nghĩa là cộng hết lại). Cốt lõi: hiệu tập <code>A &amp; ~B</code>, <code>|P(S)| = 2<sup>|S|</sup></code>, miền <code>ℤ</code> vs <code>ℝ</code>, cận dưới tổng dịch khỏi <code>1</code>. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">2.3–2.6</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CLO3 · Thuật toán &amp; Big-O (Câu 5–6 · Rosen 3.1–3.3 · FLM 3.1–3.3 · Trụ cột PA)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>binary search</code> (tìm nhị phân), <code>number of additions</code> (số phép cộng), <code>best big-O estimate</code> (ước lượng Big-O chặt nhất). Cốt lõi: Tìm nhị phân Rosen 1-based (<code>while i &lt; j</code>, KHÔNG dừng sớm khi gặp <code>a<sub>m</sub> = x</code>!), tổng tam giác <code>n(n + 1)/2</code>, số hạng trội phân thức. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2–3.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CLO4 · Số học &amp; Đồng dư (Câu 7–8 · Rosen 4.1–4.3, 4.5–4.6 · FLM 3.4–3.6 · Trụ cột PA)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>mod</code> (số âm!), <code>hexadecimal to binary</code> (hệ 16 sang nhị phân), <code>Euclidean algorithm</code> (thuật toán Euclid), <code>linear congruence</code> (đồng dư tuyến tính). Cốt lõi: số dư Rosen <code>0 ≤ r &lt; d</code>, bình phương liên tiếp, đếm số phép chia Euclid, nhân nghịch đảo mô-đun. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">4.2–4.6</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CLO5 · Quy nạp &amp; Đệ quy (Câu 9–10 · Rosen 5.1–5.4 · FLM 4.1–4.4)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>base case</code> (bước cơ sở), <code>recursively defined set</code> (tập định nghĩa đệ quy), <code>find f(5)</code>. Cốt lõi: thay trực tiếp <code>n = 1, 2, 3, 4, 5</code> (đừng đoán!), lặp dãy truy hồi 2 bước cẩn thận, tìm bất biến chia dư/chẵn lẻ của tập đệ quy. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2–5.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">CLO6 · Đếm &amp; Hệ thức truy hồi (Câu 11–12 · Rosen 6.1, 6.3, 8.1, 8.3 · FLM 5.1, 7.1, 7.3)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>divisible by … or …</code> (chia hết cho … hoặc …), <code>one-to-one functions</code> (hàm đơn ánh), <code>divide-and-conquer</code> (chia để trị). Cốt lõi: Bao hàm–loại trừ dùng <code>lcm(a, b)</code> (KHÔNG dùng <code>a·b</code>!), <code>P(n, r)</code> vs <code>C(n, r)</code>, Định lý thợ so sánh <code>a</code> với <code>b<sup>d</sup></code>. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2</a> &amp; <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">CLO7 · Đồ thị &amp; Dijkstra (Câu 13–14 · Rosen 10.1–10.6 · FLM 9.1–9.6 · Trụ cột PA)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>wheel W<sub>n</sub></code> (đồ thị bánh xe), <code>Euler circuit</code> (chu trình Euler), <code>adjacency matrix</code> (ma trận kề), <code>shortest path</code> (đường đi ngắn nhất). Cốt lõi: Định lý bắt tay <code>Σ deg = 2|E|</code>, <code>W<sub>n</sub></code> theo Rosen có <code>n + 1</code> đỉnh và <code>2n</code> cạnh, <code>K<sub>m,n</sub></code> có <code>m<sup>2</sup> + n<sup>2</sup></code> số 0, bảng Dijkstra + kiểm bất đẳng thức tam giác. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-7-dijkstra">7.2–7.7</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">CLO8 · Cây, Huffman &amp; MST (Câu 15–16 · Rosen 11.1–11.5 · FLM 10.1–10.5 · Trụ cột PA)</div><div class="lz-nsub">Từ khoá tiếng Anh: <code>full m-ary tree</code> (cây m-phân đầy đủ), <code>edges</code> (cạnh), <code>postfix</code> (hậu tố), <code>Huffman coding</code> (mã Huffman), <code>Prim</code>, <code>Kruskal</code>. Cốt lõi: <code>e = m·i</code> &amp; <code>n = e + 1</code>, ngăn xếp không đảo toán hạng <code>a op b</code>, mẹo tổng nút ghép Huffman, phân biệt thứ tự cạnh Prim vs Kruskal. Ôn lại: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-3-ung-dung-cay">8.3</a> &amp; <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-6-cay-khung-nho-nhat">8.6</a>.</div></div></div>
</div>

<div class="formula"><span class="lbl">Bảng công thức sống còn 8 chương trước giờ G (Rosen 1.1–11.5)</span><strong>Ch 1 Logic:</strong> &nbsp; p → q ≡ ¬p ∨ q ≡ ¬q → ¬p &nbsp;·&nbsp; ¬(p → q) ≡ p ∧ ¬q &nbsp;·&nbsp; ¬∀x (P(x) → Q(x)) ≡ ∃x (P(x) ∧ ¬Q(x))<br><strong>Ch 2 Tập/Tổng:</strong> &nbsp; |P(S)| = 2<sup>|S|</sup> &nbsp;·&nbsp; Σ<sub>k=1</sub><sup>n</sup> k = n(n + 1)/2 &nbsp;·&nbsp; Σ<sub>k=1</sub><sup>n</sup> (2k − 1) = n<sup>2</sup> &nbsp;·&nbsp; Σ<sub>k=a</sub><sup>b</sup> = Σ<sub>1</sub><sup>b</sup> − Σ<sub>1</sub><sup>a−1</sup><br><strong>Ch 3–4 Big-O &amp; Mod:</strong> &nbsp; 1 &lt; log n &lt; √n &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; 2<sup>n</sup> &lt; n! &nbsp;·&nbsp; a = dq + r (0 ≤ r &lt; d) &nbsp;·&nbsp; gcd(a, b)·lcm(a, b) = ab<br><strong>Ch 5–6 Đếm &amp; Định lý thợ:</strong> &nbsp; |A ∪ B| = |A| + |B| − |A ∩ B| (bội của lcm) &nbsp;·&nbsp; P(n, r) = n!/(n − r)!<br>f(n) = a·f(n/b) + c·n<sup>d</sup>: &nbsp; O(n<sup>d</sup>) nếu a &lt; b<sup>d</sup> &nbsp;·&nbsp; O(n<sup>d</sup> log n) nếu a = b<sup>d</sup> &nbsp;·&nbsp; O(n<sup>log<sub>b</sub> a</sup>) nếu a &gt; b<sup>d</sup><br><strong>Ch 7–8 Đồ thị &amp; Cây:</strong> &nbsp; Σ deg(v) = 2|E| &nbsp;·&nbsp; W<sub>n</sub>: n + 1 đỉnh, 2n cạnh &nbsp;·&nbsp; Số 0 ma trận kề K<sub>m,n</sub>: m<sup>2</sup> + n<sup>2</sup><br>Cây m-phân đầy đủ: n = m·i + 1, &nbsp; l = (m − 1)i + 1, &nbsp; e = m·i = n − 1 &nbsp;·&nbsp; Huffman L̄ = (tổng n − 1 nút ghép) / (Σ w<sub>i</sub>) &nbsp;·&nbsp; Số cạnh MST = n − 1</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — 5 lỗi "mất điểm oan" đắt giá nhất trong phòng thi FE (và phép tự kiểm 10 giây tóm gọn).</strong> (1) <em>Đọc lướt câu “Choose TWO” (Chọn HAI) hoặc không dám chọn “None of the other choices is correct” (Không có phương án nào đúng):</em> trên đề FE thật của FPTU, cả hai dạng đều xuất hiện đều đặn — câu Chọn HAI mà tích 1 ô là mất điểm trắng, còn khi bạn đã tính kỹ + kiểm ngược 10 giây thấy cả A–D đều dính một lỗi nhỏ (như Câu 8 bên dưới), hãy tin phép tính và chọn <strong>None of the other choices is correct</strong>. (2) <em>Dùng Binary Search kiểu LeetCode thay vì Thuật toán 3 của Rosen:</em> vòng lặp Rosen viết <code>while i &lt; j</code> và <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>; kể cả khi <code>a<sub>m</sub> == x</code>, Rosen <strong>KHÔNG</strong> dừng sớm mà gán <code>j := m</code> rồi chia tiếp tới khi <code>i == j</code>! (3) <em>Lấy <code>a·b</code> thay vì <code>lcm(a, b)</code> (bội chung nhỏ nhất) trong Bao hàm–loại trừ:</em> số chia hết cho cả 4 và 6 là bội của <code>lcm(4, 6) = 12</code>, KHÔNG phải <code>24</code>! (4) <em>Dùng quy tắc chia dư âm của C/Java cho <code>(−a) mod d</code>:</em> theo Rosen 4.1, số dư <code>r</code> luôn nằm trong <code>[0, d − 1]</code>, nên <code>(a mod d) + ((−a) mod d) = d</code> mỗi khi <code>d ∤ a</code>. (5) <em>Thay số cạnh <code>e</code> nhầm vào số đỉnh <code>n</code> của cây <code>m</code>-phân đầy đủ, hoặc nhầm thứ tự chọn cạnh giữa Prim và Kruskal:</em> luôn viết ngay <code>n = e + 1</code> và <code>i = e / m</code> ở dòng đầu, và nhớ Prim mọc từ một đỉnh gốc còn Kruskal quét cạnh tăng dần toàn đồ thị.</p></div>

<h3>2. Đề luyện tổng hợp chuẩn FE (16 câu — 8 CLO — bấm giờ 20 phút)</h3>
<p>Trước khi làm, hãy lưu và chạy thử bộ công cụ khởi đầu (<code>01-khoi-dau-lab9.py</code>) để sẵn trên máy dùng <em>sau</em> khi hết 20 phút tính tay (<code>python3 01-khoi-dau-lab9.py</code> trên Mac/Linux hoặc <code>py 01-khoi-dau-lab9.py</code> trên Windows). Sau đó đóng terminal, đặt hẹn giờ 20 phút và làm Câu 1–16 hoàn toàn trên giấy. Đề câu hỏi được viết song ngữ thuật ngữ theo đúng văn phong tiếng Anh của đề thi thật để luyện mắt đọc đề nhanh!</p>

<pre><code class="language-python"># Bộ công cụ khởi đầu cho Lab 9.3 — Các hàm kiểm nhanh phủ 8 CLO
import heapq
import math
from itertools import product


def check_equivalence(expr_a, expr_b, n_vars):
    """Verify logical equivalence over all 2^n truth assignments."""
    for vals in product([True, False], repeat=n_vars):
        if expr_a(*vals) != expr_b(*vals):
            return False, vals
    return True, None


def mod_rosen(a, d):
    """Rosen division algorithm: a = d*q + r with 0 &lt;= r &lt; d (d &gt; 0)."""
    q = a // d
    r = a - d * q
    return q, r


def fast_mod_pow(base, exp, mod):
    """Binary exponentiation modulo mod (Rosen 4.2 Algorithm 5)."""
    res = 1
    power = base % mod
    e = exp
    while e &gt; 0:
        if e &amp; 1:
            res = (res * power) % mod
        power = (power * power) % mod
        e &gt;&gt;= 1
    return res


def dijkstra_quick(verts, edges, start):
    """Dijkstra shortest paths on non-negative weighted undirected graph."""
    adj = {v: [] for v in verts}
    for u, v, w in edges:
        if w &lt; 0:
            raise ValueError("Dijkstra requires non-negative weights")
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = {v: math.inf for v in verts}
    dist[start] = 0
    order = []
    pq = [(0, start)]
    seen = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in seen:
            continue
        seen.add(u)
        order.append(u)
        for v, w in adj[u]:
            if d + w &lt; dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist, order


def huffman_avg_len(freqs):
    """Return optimal Huffman average bit length via merge-sum shortcut."""
    heap = [(w, i, s) for i, (s, w) in enumerate(sorted(freqs.items()))]
    heapq.heapify(heap)
    uid = len(heap)
    merge_sum = 0.0
    while len(heap) &gt; 1:
        w1, _, a = heapq.heappop(heap)
        w2, _, b = heapq.heappop(heap)
        wn = round(w1 + w2, 10)
        merge_sum = round(merge_sum + wn, 10)
        heapq.heappush(heap, (wn, uid, (a, b)))
        uid += 1
    return merge_sum / sum(freqs.values())


# Tự kiểm nhanh bộ công cụ cốt lõi
eq_ok, _ = check_equivalence(lambda p, q: (not p) or q, lambda p, q: (not (not q)) or (not p), 2)
assert eq_ok is True
assert mod_rosen(-11, 3) == (-4, 1)
assert fast_mod_pow(3, 13, 17) == pow(3, 13, 17)
d_sample, ord_sample = dijkstra_quick(["A", "B", "C"], [("A", "B", 2), ("B", "C", 3), ("A", "C", 6)], "A")
assert d_sample["C"] == 5 and ord_sample == ["A", "B", "C"]
avg_sample = huffman_avg_len({"a": 0.5, "b": 0.3, "c": 0.2})
assert abs(avg_sample - 1.5) &lt; 1e-9

print("Lab 9.3 starter toolkit ready!")
print("Check contrapositive equivalence:", eq_ok)
print("Rosen mod_rosen(-11, 3):", mod_rosen(-11, 3))
print("Fast mod pow 3^13 mod 17:", fast_mod_pow(3, 13, 17))
print("Sample Dijkstra A-&gt;C:", d_sample["C"], "| order:", ord_sample)
print(f"Sample Huffman L_bar: {avg_sample:.4f}")</code></pre>
<div class="out">Lab 9.3 starter toolkit ready!
Check contrapositive equivalence: True
Rosen mod_rosen(-11, 3): (-4, 1)
Fast mod pow 3^13 mod 17: 12
Sample Dijkstra A-&gt;C: 5 | order: ['A', 'B', 'C']
Sample Huffman L_bar: 1.5000</div>

<h4>Phần I — Logic, Tập hợp, Hàm số &amp; Thuật toán (CLO1–CLO3 · Câu 1–6)</h4>
<ol>
  <li><strong>Câu 1 (CLO1 · Rosen 1.1, 1.3):</strong> Which of the following compound propositions is/are <strong>logically equivalent</strong> (tương đương logic) to <code>p → (q → r)</code>?<br>
    <code>(i) (p ∧ q) → r</code> &nbsp;&nbsp;&nbsp; <code>(ii) (p → q) → r</code><br>
    A. Both (i) and (ii) &nbsp;|&nbsp; B. Only (i) &nbsp;|&nbsp; C. Only (ii) &nbsp;|&nbsp; D. Neither (i) nor (ii)</li>

  <li><strong>Câu 2 (CLO1 · Rosen 1.4–1.6 · <em>Choose TWO — Chọn HAI</em>):</strong> Với miền (domain) của <code>x, y</code> là tập số nguyên <code>ℤ</code>, hãy chọn <strong>HAI</strong> phát biểu ĐÚNG:<br>
    A. <code>∀x ∃y (x + y = 5)</code> là ĐÚNG (TRUE).<br>
    B. <code>∃y ∀x (x + y = 5)</code> là ĐÚNG (TRUE).<br>
    C. Phủ định (negation) của <code>∀x (P(x) → Q(x))</code> tương đương logic với <code>∃x (P(x) ∧ ¬Q(x))</code>.<br>
    D. Lập luận “<code>p → q</code> và <code>q</code>; suy ra <code>p</code>” là một quy tắc suy diễn hợp lệ (valid rule of inference).</li>

  <li><strong>Câu 3 (CLO2 · Rosen 2.1–2.2):</strong> Cho tập phổ quát (universal set) <code>U = {0, 1, 2, 3, 4, 5, 6, 7}</code> (theo thứ tự từ trái sang phải). Tập con <code>A</code> có chuỗi bit (bit string) <code>10110010</code> và tập con <code>B</code> có chuỗi bit <code>01101011</code>. Tìm chuỗi bit biểu diễn hiệu tập hợp <code>A − B</code> và lực lượng tập luỹ thừa (cardinality of power set) <code>|P(A − B)|</code>:<br>
    A. <code>00100010</code> và <code>4</code> &nbsp;|&nbsp; B. <code>11011001</code> và <code>32</code> &nbsp;|&nbsp; C. <code>10010000</code> và <code>4</code> &nbsp;|&nbsp; D. <code>10010000</code> và <code>2</code></li>

  <li><strong>Câu 4 (CLO2 · Rosen 2.3–2.4):</strong> Cho hàm <code>f: ℤ → ℤ</code> xác định bởi <code>f(n) = 3n + 1</code>, và tổng <code>S = Σ<sub>k=5</sub><sup>14</sup> (2k − 1)</code> (<code>Σ</code> đọc là xích-ma, cộng từ <code>k = 5</code> đến <code>14</code>). Phát biểu nào đúng?<br>
    A. <code>f</code> là song ánh (bijection), và <code>S = 196</code> &nbsp;|&nbsp; B. <code>f</code> là đơn ánh (one-to-one) nhưng KHÔNG toàn ánh (onto) trên <code>ℤ</code>, và <code>S = 180</code> &nbsp;|&nbsp; C. <code>f</code> là đơn ánh nhưng KHÔNG toàn ánh trên <code>ℤ</code>, và <code>S = 153</code> &nbsp;|&nbsp; D. <code>f</code> là toàn ánh trên <code>ℤ</code> nhưng KHÔNG đơn ánh, và <code>S = 180</code></li>

  <li><strong>Câu 5 (CLO3 · Rosen 3.1):</strong> Chạy tay <strong>Tìm kiếm nhị phân theo Rosen (Algorithm 3, đánh chỉ số 1-based từ 1)</strong> để tìm <code>x = 19</code> trên danh sách đã sắp 10 phần tử <code>[2, 5, 8, 11, 14, 17, 19, 23, 28, 31]</code>, với vòng lặp <code>while i &lt; j</code>, tính <code>m := ⌊(i + j) / 2⌋</code> (ký hiệu <code>⌊…⌋</code> là hàm sàn — làm tròn xuống) và chạy <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>. Dãy chính xác các phần tử giữa <code>a<sub>m</sub></code> được so sánh trong vòng <code>while</code> và vị trí (location) trả về là gì?<br>
    A. <code>14, 23, 19</code> và vị trí <code>7</code> &nbsp;|&nbsp; B. <code>14, 23, 17, 19</code> và vị trí <code>7</code> &nbsp;|&nbsp; C. <code>14, 23, 19, 17</code> và vị trí <code>7</code> &nbsp;|&nbsp; D. <code>17, 23, 19</code> và vị trí <code>6</code></li>

  <li><strong>Câu 6 (CLO3 · Rosen 3.2–3.3):</strong> Xét đoạn mã giả <code>t := 0; for i := 1 to n do for j := i to n do t := t + i * j</code> và hàm <code>f(x) = (3x<sup>4</sup> + 5x<sup>2</sup> log<sub>2</sub> x) / (x<sup>2</sup> + 1)</code>. Hỏi phép cộng <code>t := t + i * j</code> chạy bao nhiêu lần khi <code>n = 12</code>, và ước lượng Big-O chặt nhất (tightest big-O estimate) của <code>f(x)</code> là gì?<br>
    A. <code>78</code> phép cộng và <code>O(x<sup>2</sup>)</code> &nbsp;|&nbsp; B. <code>66</code> phép cộng và <code>O(x<sup>2</sup>)</code> &nbsp;|&nbsp; C. <code>144</code> phép cộng và <code>O(x<sup>2</sup> log x)</code> &nbsp;|&nbsp; D. <code>78</code> phép cộng và <code>O(x<sup>4</sup>)</code></li>
</ol>

<h4>Phần II — Số học, Quy nạp, Đệ quy &amp; Phép đếm (CLO4–CLO6 · Câu 7–12)</h4>
<ol start="7">
  <li><strong>Câu 7 (CLO4 · Rosen 4.1–4.2):</strong> Theo thuật toán chia của Rosen (<code>0 ≤ r &lt; d</code>), đặt <code>a = 197 mod 23</code> và <code>b = (−197) mod 23</code>. Tính <code>a − b</code>, và dùng luỹ thừa mô-đun nhanh (fast modular exponentiation) tính <code>5<sup>41</sup> mod 19</code>:<br>
    A. <code>a − b = 26</code> và <code>5<sup>41</sup> mod 19 = 9</code> &nbsp;|&nbsp; B. <code>a − b = 3</code> và <code>5<sup>41</sup> mod 19 = 6</code> &nbsp;|&nbsp; C. <code>a − b = 3</code> và <code>5<sup>41</sup> mod 19 = 9</code> &nbsp;|&nbsp; D. <code>a − b = −3</code> và <code>5<sup>41</sup> mod 19 = 5</code></li>

  <li><strong>Câu 8 (CLO4 · Rosen 4.2–4.3, 4.5):</strong> Tính cả ba giá trị: (i) đổi số thập lục phân (hexadecimal) <code>(2F5)<sub>16</sub></code> sang nhị phân (bỏ các số 0 đứng đầu), (ii) tìm <code>gcd(462, 198)</code> và số phép chia trong thuật toán Euclid, và (iii) tìm nghiệm duy nhất <code>x ∈ {0, 1, …, 25}</code> của đồng dư tuyến tính (linear congruence) <code>7x ≡ 3 (mod 26)</code>:<br>
    A. <code>1011110101</code>, <code>gcd = 66</code> (3 phép chia), <code>x = 19</code><br>
    B. <code>1011110101</code>, <code>gcd = 66</code> (2 phép chia), <code>x = 15</code><br>
    C. <code>1011111001</code>, <code>gcd = 66</code> (2 phép chia), <code>x = 19</code><br>
    D. <code>1011110101</code>, <code>gcd = 33</code> (3 phép chia), <code>x = 19</code><br>
    E. None of the other choices is correct (Không có phương án nào ở trên đúng)</li>

  <li><strong>Câu 9 (CLO5 · Rosen 5.1):</strong> Cho mệnh đề <code>P(n)</code> là bất đẳng thức <code>2<sup>n</sup> &gt; n<sup>2</sup></code> với số nguyên dương <code>n</code>. Tập nào liệt kê ĐỦ tất cả các giá trị <code>n ∈ {1, 2, 3, 4, 5, 6}</code> làm <code>P(n)</code> ĐÚNG, và số nguyên dương nhỏ nhất <code>n<sub>0</sub></code> để <code>P(n)</code> đúng với <em>mọi</em> <code>n ≥ n<sub>0</sub></code> là bao nhiêu?<br>
    A. <code>{5, 6}</code> và <code>n<sub>0</sub> = 5</code> &nbsp;|&nbsp; B. <code>{1, 5, 6}</code> và <code>n<sub>0</sub> = 5</code> &nbsp;|&nbsp; C. <code>{1, 4, 5, 6}</code> và <code>n<sub>0</sub> = 4</code> &nbsp;|&nbsp; D. <code>{1, 2, 5, 6}</code> và <code>n<sub>0</sub> = 5</code></li>

  <li><strong>Câu 10 (CLO5 · Rosen 5.3):</strong> Cho hàm đệ quy <code>f(0) = 2</code>, <code>f(1) = 3</code> và <code>f(n) = 2·f(n − 1) − f(n − 2) + 2</code> với <code>n ≥ 2</code>. Đồng thời cho tập <code>S ⊆ ℤ × ℤ</code> định nghĩa đệ quy: Cơ sở (Basis) <code>(1, 2) ∈ S</code>; Bước đệ quy (Recursive step): nếu <code>(a, b) ∈ S</code> thì <code>(a + 3, b) ∈ S</code> và <code>(a, b + 2) ∈ S</code>. Tìm <code>f(5)</code> và cặp DUY NHẤT thuộc <code>S</code> trong 4 cặp <code>(10, 8), (9, 6), (7, 5), (4, 1)</code>:<br>
    A. <code>f(5) = 27</code> và <code>(10, 8)</code> &nbsp;|&nbsp; B. <code>f(5) = 25</code> và <code>(10, 8)</code> &nbsp;|&nbsp; C. <code>f(5) = 27</code> và <code>(9, 6)</code> &nbsp;|&nbsp; D. <code>f(5) = 18</code> và <code>(7, 5)</code></li>

  <li><strong>Câu 11 (CLO6 · Rosen 6.1, 6.3):</strong> (i) Có bao nhiêu số nguyên dương trong đoạn <code>[1, 600]</code> chia hết cho <code>4</code> hoặc <code>6</code> (<code>divisible by 4 or 6</code>)? (ii) Có bao nhiêu hàm <strong>đơn ánh</strong> (<code>one-to-one / injective functions</code>) đi từ tập <code>3</code> phần tử vào tập <code>7</code> phần tử?<br>
    A. <code>225</code> và <code>210</code> &nbsp;|&nbsp; B. <code>200</code> và <code>35</code> &nbsp;|&nbsp; C. <code>200</code> và <code>210</code> &nbsp;|&nbsp; D. <code>200</code> và <code>343</code></li>

  <li><strong>Câu 12 (CLO6 · Rosen 8.1, 8.3):</strong> Giả sử <code>f(n) = 4·f(n / 2) + 3n<sup>2</sup></code> với <code>n</code> là luỹ thừa của 2 và <code>f(1) = 2</code>. Tìm giá trị chính xác của <code>f(8)</code> và ước lượng Big-O chặt nhất của <code>f(n)</code> theo Định lý thợ (Master Theorem của Rosen):<br>
    A. <code>f(8) = 704</code> và <code>O(n<sup>2</sup>)</code> &nbsp;|&nbsp; B. <code>f(8) = 704</code> và <code>O(n<sup>2</sup> log n)</code> &nbsp;|&nbsp; C. <code>f(8) = 512</code> và <code>O(n<sup>2</sup> log n)</code> &nbsp;|&nbsp; D. <code>f(8) = 704</code> và <code>O(n<sup>3</sup>)</code></li>
</ol>

<h4>Phần III — Đồ thị, Đường đi ngắn nhất, Cây, Huffman &amp; MST (CLO7–CLO8 · Câu 13–16)</h4>
<ol start="13">
  <li><strong>Câu 13 (CLO7 · Rosen 10.2–10.5 · <em>Choose TWO — Chọn HAI</em>):</strong> Chọn <strong>HAI</strong> phát biểu ĐÚNG về đơn đồ thị vô hướng (theo đúng quy ước của Rosen):<br>
    A. Đồ thị bánh xe (wheel graph) <code>W<sub>7</sub></code> có đúng <code>14</code> cạnh.<br>
    B. Đồ thị đầy đủ (complete graph) <code>K<sub>6</sub></code> có chu trình Euler (Euler circuit).<br>
    C. Ma trận kề (adjacency matrix) của đồ thị lưỡng phân đầy đủ <code>K<sub>3,5</sub></code> có đúng <code>34</code> chữ số <code>0</code>.<br>
    D. Tồn tại đơn đồ thị vô hướng có dãy bậc (degree sequence) <code>5, 4, 3, 2, 1</code>.</li>

  <li><strong>Câu 14 (CLO7 · Rosen 10.6):</strong> Cho đồ thị vô hướng có trọng số trên <code>{A, B, C, D, E, F}</code> với 9 cạnh: <code>A–B (4), A–C (2), B–C (1), B–D (5), C–D (8), C–E (10), D–E (2), D–F (6), E–F (3)</code>. Chạy <strong>thuật toán Dijkstra</strong> từ <code>A</code> (hoà thì phá theo thứ tự chữ cái). Hỏi <strong>đỉnh thứ 4</strong> được cố định vào tập <code>S</code> (tính <code>A</code> là đỉnh thứ 1) là đỉnh nào, và độ dài đường đi ngắn nhất từ <code>A</code> đến <code>F</code> là bao nhiêu?<br>
    A. Đỉnh thứ 4 = <code>E</code>, độ dài ngắn nhất = <code>14</code> &nbsp;|&nbsp; B. Đỉnh thứ 4 = <code>D</code>, độ dài ngắn nhất = <code>14</code> &nbsp;|&nbsp; C. Đỉnh thứ 4 = <code>D</code>, độ dài ngắn nhất = <code>13</code> &nbsp;|&nbsp; D. Đỉnh thứ 4 = <code>E</code>, độ dài ngắn nhất = <code>13</code></li>

  <li><strong>Câu 15 (CLO8 · Rosen 11.1–11.3):</strong> Tính đủ cả ba đại lượng: (i) Một <strong>cây 4-phân đầy đủ</strong> (full 4-ary tree) có đúng <strong>52 cạnh</strong> (edges) — tìm số đỉnh trong <code>i</code> và số lá <code>l</code>; (ii) Tính giá trị biểu thức <strong>hậu tố</strong> (postfix) <code>4 3 ↑ 16 − 8 / 5 2 * +</code> (trong đó <code>↑</code> là luỹ thừa); (iii) Tìm độ dài bit trung bình tối ưu của mã <strong>Huffman</strong> <code>L̄</code> cho bảng tần số <code>{a: 0.35, b: 0.25, c: 0.18, d: 0.12, e: 0.10}</code>:<br>
    A. <code>i = 13, l = 40</code>; Hậu tố = <code>16</code>; <code>L̄ = 2.2200</code><br>
    B. <code>i = 13, l = 39</code>; Hậu tố = <code>16</code>; <code>L̄ = 2.2200</code><br>
    C. <code>i = 13, l = 40</code>; Hậu tố = <code>18</code>; <code>L̄ = 2.2200</code><br>
    D. <code>i = 13, l = 40</code>; Hậu tố = <code>16</code>; <code>L̄ = 2.3000</code></li>

  <li><strong>Câu 16 (CLO8 · Rosen 11.5):</strong> Cho đồ thị vô hướng liên thông có trọng số trên 6 đỉnh <code>{A, B, C, D, E, F}</code> với 9 cạnh trọng số phân biệt 1..9: <code>A–B (6), A–C (8), B–C (3), B–D (9), C–D (7), C–E (5), D–E (1), D–F (2), E–F (4)</code>. Chạy <strong>thuật toán Prim bắt đầu từ <code>A</code></strong> và <strong>thuật toán Kruskal</strong>. Xác định: (1) tổng trọng số MST <code>W*</code>, (2) <strong>cạnh thứ 3 Prim thêm vào</strong>, (3) <strong>cạnh thứ 3 Kruskal thêm vào</strong>, và (4) <strong>cạnh đầu tiên bị Kruskal loại</strong> vì tạo chu trình:<br>
    A. <code>W* = 17</code> · Prim thứ 3 = <code>CE(5)</code> · Kruskal thứ 3 = <code>CE(5)</code> · loại đầu tiên = <code>EF(4)</code><br>
    B. <code>W* = 17</code> · Prim thứ 3 = <code>CE(5)</code> · Kruskal thứ 3 = <code>BC(3)</code> · loại đầu tiên = <code>EF(4)</code><br>
    C. <code>W* = 18</code> · Prim thứ 3 = <code>CE(5)</code> · Kruskal thứ 3 = <code>BC(3)</code> · loại đầu tiên = <code>CD(7)</code><br>
    D. <code>W* = 17</code> · Prim thứ 3 = <code>BC(3)</code> · Kruskal thứ 3 = <code>CE(5)</code> · loại đầu tiên = <code>EF(4)</code></li>
</ol>

<h3>3. Gợi ý theo 3 bậc (chỉ xem khi thật sự kẹt)</h3>
<p>Hãy tự bấm giờ làm hết 16 câu trên giấy trước. Chỉ đọc Bậc 1 khi phân vân không biết chọn công cụ nào; đọc Bậc 2 khi muốn soi đúng bẫy đề; đọc Bậc 3 để đối chiếu mốc số trước khi mở lời giải chi tiết.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v"><strong>Câu 1–2:</strong> Đổi <code>p → q</code> thành <code>¬p ∨ q</code>; kiểm thứ tự lượng từ bằng câu hỏi "có MỘT số <code>y</code> cố định dùng chung cho mọi <code>x</code> không?". <strong>Câu 3–4:</strong> <code>A − B</code> giữ đúng vị trí <code>A = 1</code> và <code>B = 0</code>; tách <code>Σ<sub>5</sub><sup>14</sup> = Σ<sub>1</sub><sup>14</sup> − Σ<sub>1</sub><sup>4</sup></code>. <strong>Câu 5–6:</strong> Kẻ bảng <code>(i, j, m, a<sub>m</sub>)</code> cho Binary Search Rosen; cộng <code>(n − i + 1)</code> với <code>i = 1..12</code>. <strong>Câu 7–8:</strong> Giữ <code>0 ≤ b &lt; 23</code>; đổi <code>41</code> sang nhị phân; đổi từng chữ số hệ 16 ra 4 bit; tìm nghịch đảo <code>7<sup>−1</sup> mod 26</code> trước rồi mới nhân <code>3</code>. <strong>Câu 9–10:</strong> Thay thẳng <code>n = 1..6</code>; tìm bất biến <code>a mod 3</code> và tính chẵn/lẻ của <code>b</code> trong <code>S</code>. <strong>Câu 11–12:</strong> Dùng <code>lcm(4, 6) = 12</code>; đơn ánh = có thứ tự không lặp <code>P(7, 3)</code>; áp Định lý thợ với <code>a = 4, b = 2, d = 2</code>. <strong>Câu 13–14:</strong> Nhớ số cạnh <code>W<sub>n</sub> = 2n</code>, chu trình Euler cần mọi bậc chẵn, Dijkstra thả lỏng kề mỗi khi chốt đỉnh mới. <strong>Câu 15–16:</strong> Đổi <code>e = 52 → i = 13, n = 53</code>; quét Postfix trái→phải; cộng 4 nút ghép Huffman; kẻ 2 bảng riêng cho Prim từ <code>A</code> và Kruskal tăng dần.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Công thức &amp; Bẫy</span><span class="lz-v"><strong>Câu 1:</strong> Thử bộ <code>(p, q, r) = (F, T, F)</code> là hạ gục <code>(ii)</code> ngay! <strong>Câu 2:</strong> D là nguỵ biện khẳng định hậu kiện (thử <code>p = F, q = T</code>). <strong>Câu 4:</strong> <code>3n + 1 = 0</code> vô nghiệm nguyên <code>n ∈ ℤ</code> nên KHÔNG toàn ánh; <code>14<sup>2</sup> − 4<sup>2</sup> = 180</code> (đừng trừ <code>5<sup>2</sup></code>!). <strong>Câu 5:</strong> Bước 3 gặp <code>m = 7, a<sub>7</sub> = 19</code> — Rosen gán <code>j := 7</code> rồi chạy tiếp bước 4 (<code>m = 6, a<sub>6</sub> = 17</code>)! <strong>Câu 7:</strong> <code>−197 = 23·(−9) + 10</code>, KHÔNG phải <code>−13</code> (nên <code>a − b = 13 − 10 = 3</code>, KHÔNG phải <code>26</code>). <strong>Câu 8:</strong> Đếm thật kỹ số phép chia Euclid: <code>462 = 2·198 + 66</code> và <code>198 = 3·66 + 0</code> — chỉ <strong>2</strong> phép chia, còn <code>x = 19</code> (không phải <code>15</code> vì <code>15</code> mới là <code>7<sup>−1</sup></code>!). Soi kỹ A–D trước khi loại E! <strong>Câu 9:</strong> Đừng quên kiểm <code>n = 1</code> (<code>2<sup>1</sup> = 2 &gt; 1<sup>2</sup></code> là ĐÚNG!). <strong>Câu 11:</strong> Trừ bội của <code>12</code> (<code>50</code>), KHÔNG trừ bội của <code>24</code> (<code>25</code>). <strong>Câu 14:</strong> Chốt <code>C (d = 2)</code> kéo <code>B</code> từ <code>4</code> xuống <code>3</code>; chốt <code>D (d = 8)</code> kéo <code>E</code> xuống <code>10</code>, rồi <code>E</code> kéo <code>F</code> từ <code>14</code> xuống <code>13</code>! <strong>Câu 16:</strong> Kruskal lấy <code>DE(1), DF(2), BC(3)</code> xong đụng <code>EF(4)</code> khép kín tam giác <code>D–E–F</code> nên bỏ qua!</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Mốc kiểm đáp số</span><span class="lz-v"><strong>Q1:</strong> B (Chỉ i) · <strong>Q2:</strong> A &amp; C · <strong>Q3:</strong> C (<code>10010000</code>, <code>4</code>) · <strong>Q4:</strong> B (đơn ánh không toàn ánh, <code>180</code>) · <strong>Q5:</strong> C (<code>[14, 23, 19, 17]</code>, vị trí <code>7</code>) · <strong>Q6:</strong> A (<code>78</code>, <code>O(x<sup>2</sup>)</code>) · <strong>Q7:</strong> C (<code>3</code>, <code>9</code>) · <strong>Q8:</strong> E (None — đúng là <code>1011110101</code>, <code>66</code> trong <code>2</code> phép chia, <code>x = 19</code>) · <strong>Q9:</strong> B (<code>{1, 5, 6}</code>, <code>n<sub>0</sub> = 5</code>) · <strong>Q10:</strong> A (<code>27</code>, <code>(10, 8)</code>) · <strong>Q11:</strong> C (<code>200</code>, <code>210</code>) · <strong>Q12:</strong> B (<code>704</code>, <code>O(n<sup>2</sup> log n)</code>) · <strong>Q13:</strong> A &amp; C · <strong>Q14:</strong> C (<code>D</code>, <code>13</code>) · <strong>Q15:</strong> A (<code>i = 13, l = 40</code>, <code>16</code>, <code>2.2200</code>) · <strong>Q16:</strong> B (<code>17</code>, Prim thứ 3 <code>CE(5)</code>, Kruskal thứ 3 <code>BC(3)</code>, loại đầu tiên <code>EF(4)</code>).</span></div>
</div>

<h3>4. Bảng tiêu chí chấm điểm — Rubric Đề luyện &amp; Mức sẵn sàng FE (thang 10)</h3>
<p>Theo đúng tinh thần quy chế MAD101 (tự làm ở nhà &amp; đối chiếu mã ≤ 50%, tự giải thích bảng không mở tài liệu ≥ 50%), bạn tự chấm điểm bài luyện tổng hợp theo bảng dưới đây và đọc thang dự báo sẵn sàng FE:</p>

<table>
  <thead>
    <tr><th>Hạng mục đánh giá</th><th>Trọng số</th><th>Tiêu chí đạt điểm tối đa</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phần A · Độ chính xác bấm giờ &amp; Python kiểm chứng (≤ 50%)</strong></td><td><strong>5.0 đ</strong></td><td>
      • CLO1–CLO3 (Câu 1–6 · 1.8 đ): Đúng tương đương kéo theo, đủ 2 ý câu Chọn HAI, đúng chuỗi bit hiệu tập, tổng cận dịch, chạy đúng 4 bước Binary Search Rosen và đếm vòng lặp/Big-O.<br>
      • CLO4–CLO6 (Câu 7–12 · 1.8 đ): Đúng <code>mod</code> âm Rosen, bảng bình phương liên tiếp, bắt được bẫy “None of the other choices” ở Câu 8, không bỏ sót <code>n = 1</code> ở Câu 9, bất biến đệ quy, Bao hàm–loại trừ dùng <code>lcm</code> và Định lý thợ.<br>
      • CLO7–CLO8 (Câu 13–16 · 1.4 đ): Đúng 2 ý câu đồ thị, bảng Dijkstra đầy đủ, bộ ba cây 4-phân/Postfix/Huffman, bảng Prim vs Kruskal và tự chạy sạch 3 tệp kiểm Python <code>02</code>–<code>04</code>.
    </td></tr>
    <tr><td><strong>Phần B · Giải thích không mở vở &amp; Soi bẫy đáp án nhiễu (≥ 50%)</strong></td><td><strong>5.0 đ</strong></td><td>
      • Chạy bảng trực tiếp (2.5 đ): Không nhìn tài liệu, tự kẻ bảng giải trọn 1 thuật toán trên số mới (Binary Search Rosen, luỹ thừa mô-đun nhanh, Dijkstra, Huffman, hoặc Prim vs Kruskal) dưới 3 phút.<br>
      • Soi phương án nhiễu (2.5 đ): Giải thích rành mạch vì sao phương án sai lại sai — đặc biệt vì sao Binary Search Rosen vẫn thăm <code>17</code> sau <code>19</code>, vì sao Câu 8 chọn E, vì sao lấy <code>4·6 = 24</code> sai ở Câu 11, và vì sao Kruskal bỏ <code>EF(4)</code>.
    </td></tr>
    <tr><td><strong>Tổng &amp; Thang dự báo FE</strong></td><td><strong>10.0 đ</strong></td><td><strong>Mức sẵn sàng theo số câu đúng (trên 16 câu):</strong> <code>15–16/16</code> = mục tiêu điểm 9–10 FE · <code>12–14/16</code> = chắc chắn qua, hướng điểm khá/giỏi · <code>8–11/16</code> = vùng an toàn qua sàn FE ≥ 4.0 (ôn lại các CLO bị sai) · <code>≤ 7/16</code> = báo động đỏ (đọc kỹ lại <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2</a> và làm lại Lab các chương hổng trước khi thi!).</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Lời giải Phần I — CLO1–CLO3 (Câu 1–6)</h4>
<ul>
  <li><strong>Câu 1 — Đáp án: B (Only (i)).</strong>
    <ul>
      <li><em>Từ khoá:</em> <code>logically equivalent</code> (Rosen 1.3). Đổi bằng luật <code>a → b ≡ ¬a ∨ b</code>: <code>p → (q → r) ≡ ¬p ∨ (¬q ∨ r) ≡ (¬p ∨ ¬q) ∨ r ≡ ¬(p ∧ q) ∨ r ≡ (p ∧ q) → r</code> — nên <code>(i)</code> <strong>tương đương</strong>.</li>
      <li><em>Vì sao phương án nhiễu (ii) hấp dẫn mà sai:</em> Thay <code>(p, q, r) = (F, T, F)</code>. Mệnh đề gốc <code>F → (T → F) = F → F = T</code>, còn <code>(ii)</code> cho <code>(F → T) → F = T → F = F</code>! Phép kéo theo <code>→</code> <strong>không</strong> có tính kết hợp.</li>
    </ul>
  </li>
  <li><strong>Câu 2 — Đáp án: A và C (Chọn HAI).</strong>
    <ul>
      <li><strong>A ĐÚNG:</strong> Với bất kỳ số nguyên <code>x ∈ ℤ</code> nào, chọn <code>y = 5 − x ∈ ℤ</code> là có ngay <code>x + y = 5</code>.</li>
      <li><strong>B SAI:</strong> Đổi thứ tự thành <code>∃y ∀x (x + y = 5)</code> đòi MỘT số <code>y</code> duy nhất làm <code>x + y = 5</code> với mọi <code>x</code> (vô lý: <code>x = 0 ⇒ y = 5</code>, <code>x = 1 ⇒ y = 4</code>).</li>
      <li><strong>C ĐÚNG:</strong> Theo De Morgan cho lượng từ (Rosen 1.4) và luật <code>¬(P → Q) ≡ P ∧ ¬Q</code>, ta có <code>¬∀x (P(x) → Q(x)) ≡ ∃x ¬(P(x) → Q(x)) ≡ ∃x (P(x) ∧ ¬Q(x))</code>.</li>
      <li><strong>D SAI (bẫy):</strong> Nguỵ biện khẳng định hậu kiện — phản ví dụ <code>p = F, q = T</code> làm cả hai tiền đề đúng nhưng kết luận <code>p</code> sai.</li>
    </ul>
  </li>
  <li><strong>Câu 3 — Đáp án: C (<code>10010000</code> và <code>4</code>).</strong>
    <ul>
      <li>Chuỗi bit <code>A = 10110010</code> ứng với <code>{0, 2, 3, 6}</code>; <code>B = 01101011</code> ứng với <code>{1, 2, 4, 6, 7}</code>.</li>
      <li><code>A − B = A ∩ B̄</code> chỉ giữ bit <code>1</code> tại vị trí có <code>A = 1</code> VÀ <code>B = 0</code>: đó là vị trí <code>0</code> và <code>3</code> → <strong><code>10010000</code></strong> (lực lượng <code>|A − B| = 2</code>).</li>
      <li>Lực lượng tập luỹ thừa: <code>|P(A − B)| = 2<sup>2</sup> =</code> <strong><code>4</code></strong>. <em>Phương án nhiễu:</em> A tính nhầm sang giao <code>A ∩ B</code> (<code>00100010</code>), B tính nhầm sang hiệu đối xứng <code>A ⊕ B</code> (<code>11011001</code>, 5 bit 1 → <code>2<sup>5</sup> = 32</code>), D ghi <code>|A − B| = 2</code> thay vì <code>2<sup>2</sup> = 4</code>.</li>
    </ul>
  </li>
  <li><strong>Câu 4 — Đáp án: B (đơn ánh, KHÔNG toàn ánh trên <code>ℤ</code>, và <code>S = 180</code>).</strong>
    <ul>
      <li><em>Kiểm đơn ánh:</em> <code>3n<sub>1</sub> + 1 = 3n<sub>2</sub> + 1 ⇒ n<sub>1</sub> = n<sub>2</sub></code> (ĐÚNG). <em>Kiểm toàn ánh trên <code>ℤ</code>:</em> Giải <code>3n + 1 = 0 ⇒ n = −1/3 ∉ ℤ</code> (SAI trên <code>ℤ</code>! Chỉ toàn ánh nếu đổi miền thành <code>ℝ</code>).</li>
      <li><em>Tính tổng <code>S</code>:</em> Nhớ tổng <code>m</code> số lẻ đầu tiên <code>Σ<sub>k=1</sub><sup>m</sup> (2k − 1) = m<sup>2</sup></code>, suy ra <code>S = Σ<sub>k=5</sub><sup>14</sup> (2k − 1) = Σ<sub>1</sub><sup>14</sup> − Σ<sub>1</sub><sup>4</sup> = 14<sup>2</sup> − 4<sup>2</sup> = 196 − 16 =</code> <strong><code>180</code></strong>. (Tự kiểm 10 giây bằng cấp số cộng: 10 số hạng, đầu 9, cuối 27 ⇒ <code>10·(9 + 27)/2 = 180</code>!)</li>
      <li><em>Phương án nhiễu:</em> A tưởng miền là <code>ℝ</code> và cộng từ <code>k = 1</code> (<code>196</code>); C dừng nhầm ở <code>k = 13</code> (<code>153</code>).</li>
    </ul>
  </li>
  <li><strong>Câu 5 — Đáp án: C (<code>14, 23, 19, 17</code> và vị trí <code>7</code>).</strong>
    <ul>
      <li>Chạy tay <strong>Thuật toán 3 của Rosen (1-based)</strong> trên <code>[2, 5, 8, 11, 14, 17, 19, 23, 28, 31]</code> với <code>x = 19</code>:
        <ul>
          <li>Bước 1: <code>i = 1, j = 10 ⇒ m = ⌊11/2⌋ = 5, a<sub>5</sub> = 14</code>. Vì <code>19 &gt; 14</code>, gán <code>i := 6</code>.</li>
          <li>Bước 2: <code>i = 6, j = 10 ⇒ m = ⌊16/2⌋ = 8, a<sub>8</sub> = 23</code>. Vì <code>19 ≤ 23</code>, gán <code>j := 8</code>.</li>
          <li>Bước 3: <code>i = 6, j = 8 ⇒ m = ⌊14/2⌋ = 7, a<sub>7</sub> = 19</code>. Vì <code>19 ≤ 19</code> (KHÔNG lớn hơn!), gán <code>j := 7</code> (KHÔNG thoát sớm!).</li>
          <li>Bước 4: <code>i = 6, j = 7 ⇒ m = ⌊13/2⌋ = 6, a<sub>6</sub> = 17</code>. Vì <code>19 &gt; 17</code>, gán <code>i := 7</code>. Lúc này <code>i = j = 7</code>, thoát vòng lặp; <code>a<sub>7</sub> = 19 ⇒ location =</code> <strong><code>7</code></strong>.</li>
        </ul>
      </li>
      <li><em>Vì sao phương án nhiễu A cực kỳ hấp dẫn:</em> Ai quen Binary Search trên LeetCode sẽ dừng ngay bước 3 khi gặp <code>19</code> — nhưng mã giả Rosen 3.1 không có nhánh <code>if x == a<sub>m</sub> return m</code>!</li>
    </ul>
  </li>
  <li><strong>Câu 6 — Đáp án: A (<code>78</code> phép cộng và <code>O(x<sup>2</sup>)</code>).</strong>
    <ul>
      <li>Với mỗi <code>i ∈ {1, …, n}</code>, biến trong <code>j</code> chạy từ <code>i</code> đến <code>n</code> (tính cả hai đầu) nên có <code>(n − i + 1)</code> lượt. Tổng số phép cộng = <code>n + (n − 1) + … + 1 = n(n + 1)/2 = 12·13/2 =</code> <strong><code>78</code></strong>.</li>
      <li>Với <code>f(x) = (3x<sup>4</sup> + 5x<sup>2</sup> log<sub>2</sub> x) / (x<sup>2</sup> + 1)</code>, số hạng trội ở tử là <code>3x<sup>4</sup></code>, ở mẫu là <code>x<sup>2</sup></code>, nên <code>f(x) / x<sup>2</sup> → 3</code> khi <code>x → ∞ ⇒</code> <strong><code>O(x<sup>2</sup>)</code></strong>.</li>
      <li><em>Phương án nhiễu:</em> B dùng <code>n(n − 1)/2 = 66</code> (nhầm với <code>j := i + 1 to n</code>); C lấy <code>n<sup>2</sup> = 144</code> và quên <code>x<sup>4</sup></code> trội hơn <code>x<sup>2</sup> log<sub>2</sub> x</code>.</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python"># Kiểm chứng Đề luyện Câu 1 - Câu 6 (CLO1, CLO2, CLO3)
from itertools import product

print("=== Q1 - Q6 Verification (CLO1 - CLO3) ===")

# Q1: Kiểm tương đương với p -&gt; (q -&gt; r)
imp = lambda a, b: (not a) or b
target_ok_i = True
target_ok_ii = True
ce_ii = None
for p, q, r in product([True, False], repeat=3):
    t = imp(p, imp(q, r))
    v1 = imp(p and q, r)
    v2 = imp(imp(p, q), r)
    if t != v1:
        target_ok_i = False
    if t != v2 and ce_ii is None:
        target_ok_ii = False
        ce_ii = (p, q, r, t, v2)
assert target_ok_i is True and target_ok_ii is False
print(f"Q1: (i) equiv={target_ok_i} | (ii) equiv={target_ok_ii}, counterexample (p,q,r)={ce_ii[:3]} -&gt; target={ce_ii[3]}, (ii)={ce_ii[4]} =&gt; Answer: Only (i)")

# Q2: Chọn HAI phát biểu đúng
dom = range(-20, 21)
stmt_A = all(any(x + y == 5 for y in dom) for x in range(-10, 11))
stmt_B_real = any(all(x + y == 5 for x in range(-10, 11)) for y in dom)
stmt_C = all((not imp(P, Q)) == (P and (not Q)) for P, Q in product([True, False], repeat=2))
valid_D = all(imp(imp(p, q) and q, p) for p, q in product([True, False], repeat=2))
assert stmt_A is True and stmt_B_real is False and stmt_C is True and valid_D is False
print(f"Q2 (Choose TWO): A={stmt_A}, B={stmt_B_real}, C={stmt_C}, D={valid_D} =&gt; Answers: A and C")

# Q3: Chuỗi bit trên U = {0,1,2,3,4,5,6,7}
A_bits, B_bits = "10110010", "01101011"
A_set = {i for i, ch in enumerate(A_bits) if ch == "1"}
B_set = {i for i, ch in enumerate(B_bits) if ch == "1"}
diff_set = A_set - B_set
diff_bits = "".join("1" if i in diff_set else "0" for i in range(8))
p_size = 2 ** len(diff_set)
inter_bits = "".join("1" if i in (A_set &amp; B_set) else "0" for i in range(8))
sym_bits = "".join("1" if i in (A_set ^ B_set) else "0" for i in range(8))
assert diff_bits == "10010000" and p_size == 4
print(f"Q3: A={sorted(A_set)}, B={sorted(B_set)} | A-B bits={diff_bits}, |P(A-B)|={p_size} (distractors: A&amp;B={inter_bits}, A^B={sym_bits})")

# Q4: f(n) = 3n + 1 trên Z và S = sum_{k=5}^{14} (2k - 1)
vals_f = [3 * n + 1 for n in range(-50, 51)]
is_injective_sample = len(vals_f) == len(set(vals_f))
has_preimage_0 = any(3 * n + 1 == 0 for n in range(-50, 51))
S_sum = sum(2 * k - 1 for k in range(5, 15))
S_distractor_from_1 = sum(2 * k - 1 for k in range(1, 15))
S_distractor_wrong_end = sum(2 * k - 1 for k in range(5, 14))
assert is_injective_sample and (not has_preimage_0) and S_sum == 180
print(f"Q4: f(n)=3n+1 injective={is_injective_sample}, onto Z (hits 0)={has_preimage_0} | S={S_sum} (from 1 trap={S_distractor_from_1}, k&lt;14 trap={S_distractor_wrong_end})")

# Q5: Binary Search Rosen Algorithm 3 (1-based)
arr = [2, 5, 8, 11, 14, 17, 19, 23, 28, 31]
x = 19
i, j = 1, len(arr)
visited, trace = [], []
while i &lt; j:
    m = (i + j) // 2
    am = arr[m - 1]
    visited.append(am)
    if x &gt; am:
        trace.append((i, j, m, am, f"{x} &gt; {am} -&gt; i={m+1}"))
        i = m + 1
    else:
        trace.append((i, j, m, am, f"{x} &lt;= {am} -&gt; j={m}"))
        j = m
loc = i if arr[i - 1] == x else 0
assert visited == [14, 23, 19, 17] and loc == 7
print(f"Q5: Rosen Binary Search x={x} -&gt; a_m sequence={visited}, location={loc}")
for step_idx, row in enumerate(trace, 1):
    print(f"    step {step_idx}: i={row[0]}, j={row[1]}, m={row[2]}, a_m={row[3]} | {row[4]}")

# Q6: Đếm phép cộng vòng lặp lồng (n = 12) + Big-O
n = 12
add_count = sum(1 for ii in range(1, n + 1) for jj in range(ii, n + 1))
assert add_count == 78
ratios = [((3 * (x ** 4) + 5 * (x ** 2) * (x.bit_length() - 1)) / (x ** 2 + 1)) / (x ** 2) for x in [16, 256, 4096]]
print(f"Q6: loop additions (n=12) = {add_count} (trap n^2={n*n}, trap n(n-1)/2={n*(n-1)//2}) | f(x)/x^2 -&gt; {[round(r, 4) for r in ratios]} =&gt; O(x^2)")</code></pre>
<div class="out">=== Q1 - Q6 Verification (CLO1 - CLO3) ===
Q1: (i) equiv=True | (ii) equiv=False, counterexample (p,q,r)=(False, True, False) -&gt; target=True, (ii)=False =&gt; Answer: Only (i)
Q2 (Choose TWO): A=True, B=False, C=True, D=False =&gt; Answers: A and C
Q3: A=[0, 2, 3, 6], B=[1, 2, 4, 6, 7] | A-B bits=10010000, |P(A-B)|=4 (distractors: A&amp;B=00100010, A^B=11011001)
Q4: f(n)=3n+1 injective=True, onto Z (hits 0)=False | S=180 (from 1 trap=196, k&lt;14 trap=153)
Q5: Rosen Binary Search x=19 -&gt; a_m sequence=[14, 23, 19, 17], location=7
    step 1: i=1, j=10, m=5, a_m=14 | 19 &gt; 14 -&gt; i=6
    step 2: i=6, j=10, m=8, a_m=23 | 19 &lt;= 23 -&gt; j=8
    step 3: i=6, j=8, m=7, a_m=19 | 19 &lt;= 19 -&gt; j=7
    step 4: i=6, j=7, m=6, a_m=17 | 19 &gt; 17 -&gt; i=7
Q6: loop additions (n=12) = 78 (trap n^2=144, trap n(n-1)/2=66) | f(x)/x^2 -&gt; [3.0661, 3.0006, 3.0] =&gt; O(x^2)</div>

<h4>Lời giải Phần II — CLO4–CLO6 (Câu 7–12)</h4>
<ul>
  <li><strong>Câu 7 — Đáp án: C (<code>a − b = 3</code> và <code>5<sup>41</sup> mod 19 = 9</code>).</strong>
    <ul>
      <li><em>Chia dư số âm (Rosen 4.1):</em> <code>197 = 23·8 + 13 ⇒ a = 13</code>. Với <code>−197</code>, <code>−197 = 23·(−9) + 10 ⇒ b = 10</code> (tự kiểm 10 giây: <code>a + b = 13 + 10 = 23</code>!). Vậy <code>a − b = 13 − 10 =</code> <strong><code>3</code></strong>. (Phương án nhiễu A dùng kiểu C/Java <code>−197 % 23 = −13 ⇒ 13 − (−13) = 26</code>!)</li>
      <li><em>Luỹ thừa mô-đun nhanh (Rosen 4.2):</em> <code>41 = 32 + 8 + 1 = (101001)<sub>2</sub></code> (từ bit phải sang trái: <code>1, 0, 0, 1, 0, 1</code>):
        <ul>
          <li>Bit 0 (<code>1</code>): <code>x = 1·5 = 5</code>, <code>power = 5<sup>2</sup> = 25 ≡ 6 (mod 19)</code>.</li>
          <li>Bit 1 (<code>0</code>): <code>x = 5</code>, <code>power = 6<sup>2</sup> = 36 ≡ 17 (mod 19)</code>.</li>
          <li>Bit 2 (<code>0</code>): <code>x = 5</code>, <code>power = 17<sup>2</sup> ≡ (−2)<sup>2</sup> = 4 (mod 19)</code>.</li>
          <li>Bit 3 (<code>1</code>): <code>x = 5·4 = 20 ≡ 1 (mod 19)</code>, <code>power = 4<sup>2</sup> = 16 (mod 19)</code>.</li>
          <li>Bit 4 (<code>0</code>): <code>x = 1</code>, <code>power = 16<sup>2</sup> ≡ (−3)<sup>2</sup> = 9 (mod 19)</code>.</li>
          <li>Bit 5 (<code>1</code>): <code>x = 1·9 =</code> <strong><code>9</code></strong> <code>(mod 19)</code>. (Tự kiểm nhanh bằng Fermat nhỏ: <code>5<sup>18</sup> ≡ 1 (mod 19)</code>, <code>41 = 2·18 + 5</code>, <code>5<sup>5</sup> ≡ 5·17 = 85 = 4·19 + 9 ≡ 9</code>!)</li>
        </ul>
      </li>
    </ul>
  </li>
  <li><strong>Câu 8 — Đáp án: E (None of the other choices is correct).</strong>
    <ul>
      <li><strong>(i)</strong> Đổi từng chữ số hệ 16 sang đúng 4 bit: <code>2 = 0010</code>, <code>F = 1111</code>, <code>5 = 0101</code> → <code>001011110101</code> → bỏ số 0 đầu thành <strong><code>1011110101</code></strong>.</li>
      <li><strong>(ii)</strong> Thuật toán Euclid: (1) <code>462 = 198·2 + 66</code>; (2) <code>198 = 66·3 + 0</code> ⇒ <strong><code>gcd = 66</code></strong> trong đúng <strong><code>2</code> phép chia</strong>!</li>
      <li><strong>(iii)</strong> Nghịch đảo của <code>7 mod 26</code>: <code>26 = 3·7 + 5</code>, <code>7 = 1·5 + 2</code>, <code>5 = 2·2 + 1</code> ⇒ <code>1 = 5 − 2(7 − 5) = 3·5 − 2·7 = 3(26 − 3·7) − 2·7 = 3·26 − 11·7</code>, nên <code>7<sup>−1</sup> ≡ −11 ≡ 15 (mod 26)</code> (kiểm: <code>7·15 = 105 = 4·26 + 1</code>). Nhân hai vế với <code>3</code>: <code>x ≡ 15·3 = 45 ≡</code> <strong><code>19 (mod 26)</code></strong> (kiểm ngược: <code>7·19 = 133 = 5·26 + 3</code>!).</li>
      <li><em>Vì sao cả A–D ĐỀU sai:</em> A ghi 3 phép chia (thực tế 2); B ghi <code>x = 15</code> (quên nhân nghịch đảo với <code>3</code>!); C sai bit ở cuối; D sai <code>gcd = 33</code>. Vậy <strong>E</strong> là đáp án đúng duy nhất!</li>
    </ul>
  </li>
  <li><strong>Câu 9 — Đáp án: B (<code>{1, 5, 6}</code> và <code>n<sub>0</sub> = 5</code>).</strong>
    <ul>
      <li>Thử từng giá trị trực tiếp: <code>n = 1: 2 &gt; 1</code> (ĐÚNG!), <code>n = 2: 4 &gt; 4</code> (SAI), <code>n = 3: 8 &gt; 9</code> (SAI), <code>n = 4: 16 &gt; 16</code> (SAI), <code>n = 5: 32 &gt; 25</code> (ĐÚNG), <code>n = 6: 64 &gt; 36</code> (ĐÚNG).</li>
      <li>Vì <code>2<sup>k+1</sup> = 2·2<sup>k</sup> &gt; 2k<sup>2</sup> &gt; (k + 1)<sup>2</sup></code> với mọi <code>k ≥ 5</code> (do <code>k<sup>2</sup> − 2k − 1 = (k − 1)<sup>2</sup> − 2 &gt; 0</code> với <code>k ≥ 3</code>), quy nạp đúng từ <strong><code>n<sub>0</sub> = 5</code></strong> trở đi.</li>
      <li><em>Vì sao phương án nhiễu A dễ lừa:</em> Nhiều bạn thấy <code>n = 2, 3, 4</code> sai nên đoán luôn <code>n = 1</code> cũng sai — luôn thay trực tiếp <code>n = 1</code>!</li>
    </ul>
  </li>
  <li><strong>Câu 10 — Đáp án: A (<code>f(5) = 27</code> và <code>(10, 8)</code>).</strong>
    <ul>
      <li>Lặp từng bước: <code>f(0) = 2</code>, <code>f(1) = 3</code>, <code>f(2) = 2·3 − 2 + 2 = 6</code>, <code>f(3) = 2·6 − 3 + 2 = 11</code>, <code>f(4) = 2·11 − 6 + 2 = 18</code>, <code>f(5) = 2·18 − 11 + 2 =</code> <strong><code>27</code></strong> (công thức ẩn chính là <code>f(n) = n<sup>2</sup> + 2</code>!).</li>
      <li>Với tập đệ quy <code>S</code>: bắt đầu từ <code>(1, 2)</code>, phép cộng <code>+3</code> vào <code>a</code> luôn giữ bất biến <code>a ≡ 1 (mod 3)</code> (với <code>a ≥ 1</code>) và phép cộng <code>+2</code> vào <code>b</code> luôn giữ <code>b</code> chẵn (với <code>b ≥ 2</code>). Kiểm cả 4 cặp: <code>(10, 8)</code> thoả <code>10 ≡ 1 (mod 3)</code> và <code>8</code> chẵn <code>≥ 2</code> (<strong>ĐÚNG</strong>: 3 lần <code>+3</code> và 3 lần <code>+2</code>); <code>(9, 6)</code> sai <code>a mod 3</code>; <code>(7, 5)</code> có <code>b</code> lẻ; <code>(4, 1)</code> có <code>b &lt; 2</code>.</li>
    </ul>
  </li>
  <li><strong>Câu 11 — Đáp án: C (<code>200</code> và <code>210</code>).</strong>
    <ul>
      <li><strong>(i) Bao hàm–loại trừ (Rosen 6.1):</strong> <code>⌊600/4⌋ = 150</code>, <code>⌊600/6⌋ = 100</code>, còn bội chung của 4 và 6 là bội của <code>lcm(4, 6) = 12</code>: <code>⌊600/12⌋ = 50</code>. Kết quả = <code>150 + 100 − 50 =</code> <strong><code>200</code></strong>. (Phương án nhiễu A dùng <code>4·6 = 24</code> → <code>150 + 100 − 25 = 225</code>!)</li>
      <li><strong>(ii) Hàm đơn ánh (Rosen 6.1, 6.3):</strong> Phần tử 1 có <code>7</code> ảnh, phần tử 2 có <code>6</code> ảnh, phần tử 3 có <code>5</code> ảnh → <code>P(7, 3) = 7·6·5 =</code> <strong><code>210</code></strong>. (Nhiễu B tính tổ hợp <code>C(7, 3) = 35</code>; nhiễu D tính tổng mọi hàm <code>7<sup>3</sup> = 343</code>.)</li>
    </ul>
  </li>
  <li><strong>Câu 12 — Đáp án: B (<code>f(8) = 704</code> và <code>O(n<sup>2</sup> log n)</code>).</strong>
    <ul>
      <li>Tính xuôi từ đáy lên: <code>f(1) = 2</code> → <code>f(2) = 4·2 + 3·4 = 20</code> → <code>f(4) = 4·20 + 3·16 = 80 + 48 = 128</code> → <code>f(8) = 4·128 + 3·64 = 512 + 192 =</code> <strong><code>704</code></strong>.</li>
      <li>Định lý thợ Rosen (8.3): <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> có <code>a = 4, b = 2, d = 2</code>. So sánh <code>a = 4</code> với <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>: rơi đúng trường hợp cân bằng <code>a = b<sup>d</sup> ⇒</code> <strong><code>O(n<sup>2</sup> log n)</code></strong>! (Nhiễu A quên nhân thêm <code>log n</code>.)</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python"># Kiểm chứng Đề luyện Câu 7 - Câu 12 (CLO4, CLO5, CLO6)
import math

print("=== Q7 - Q12 Verification (CLO4 - CLO6) ===")

# Q7: a = 197 mod 23, b = -197 mod 23 (Rosen), và 5^41 mod 19
a = 197 % 23
b = (-197) % 23
diff_ab = a - b
java_diff = a - (-(197 % 23))
exp, mod = 41, 19
bits = bin(exp)[2:]
x_val, power = 1, 5 % mod
steps_pow = []
for bit_pos, bit_ch in enumerate(reversed(bits)):
    old_x = x_val
    if bit_ch == "1":
        x_val = (x_val * power) % mod
    next_power = (power * power) % mod
    steps_pow.append((bit_pos, bit_ch, old_x, power, x_val, next_power))
    power = next_power
assert a == 13 and b == 10 and diff_ab == 3 and x_val == pow(5, 41, 19) == 9
print(f"Q7: a={a}, b={b}, a-b={diff_ab} (C/Java trap={java_diff}) | 41_2={bits} | 5^41 mod 19 = {x_val}")
for bp, bch, ox, pw, nx, npw in steps_pow:
    print(f"    bit {bp} ({bch}): x={ox}, power={pw} -&gt; new_x={nx}, next_power={npw}")

# Q8: 2F5_16 sang nhị phân, gcd(462, 198), và 7x == 3 (mod 26)
hex_bin = bin(int("2F5", 16))[2:].zfill(12)
hex_bin_trimmed = bin(int("2F5", 16))[2:]
u, v = 462, 198
euclid_steps = []
while v != 0:
    q, r = divmod(u, v)
    euclid_steps.append((u, v, q, r))
    u, v = v, r
inv_7 = pow(7, -1, 26)
x_sol = (inv_7 * 3) % 26
assert hex_bin_trimmed == "1011110101" and u == 66 and len(euclid_steps) == 2 and x_sol == 19
print(f"Q8: 2F5_16 -&gt; {hex_bin_trimmed} (12-bit: {hex_bin}) | gcd(462,198)={u} in {len(euclid_steps)} divs | 7^-1 mod 26={inv_7}, x={x_sol}")
for st in euclid_steps:
    print(f"    {st[0]} = {st[1]}*{st[2]} + {st[3]}")

# Q9: P(n): 2^n &gt; n^2 trên 1..6
truths_q9 = [(n, 2 ** n, n ** 2, (2 ** n) &gt; (n ** 2)) for n in range(1, 8)]
true_in_1_6 = [n for n, _, _, ok in truths_q9 if n &lt;= 6 and ok]
assert true_in_1_6 == [1, 5, 6]
print(f"Q9: P(n): 2^n &gt; n^2 on 1..6 true at {true_in_1_6}, smallest n0 for all n&gt;=n0 is n0=5")
for n, lhs, rhs, ok in truths_q9[:6]:
    print(f"    n={n}: 2^{n}={lhs}, {n}^2={rhs} -&gt; {ok}")

# Q10: f(5) và tập đệ quy S
f_vals = [2, 3]
for k in range(2, 6):
    f_vals.append(2 * f_vals[k - 1] - f_vals[k - 2] + 2)
S_set = {(1, 2)}
changed = True
while changed:
    changed = False
    for a0, b0 in list(S_set):
        for na, nb in [(a0 + 3, b0), (a0, b0 + 2)]:
            if na &lt;= 15 and nb &lt;= 12 and (na, nb) not in S_set:
                S_set.add((na, nb))
                changed = True
candidates = [(10, 8), (9, 6), (7, 5), (4, 1)]
in_S = {c: (c in S_set) for c in candidates}
assert f_vals[5] == 27 and in_S[(10, 8)] is True
print(f"Q10: f(0..5)={f_vals} =&gt; f(5)={f_vals[5]} | candidates in S: {in_S}")

# Q11: Đếm (Bao hàm-loại trừ &amp; hàm đơn ánh)
div4_or_6 = sum(1 for k in range(1, 601) if k % 4 == 0 or k % 6 == 0)
ie_trap_24 = 600 // 4 + 600 // 6 - 600 // 24
inj_count = math.perm(7, 3)
assert div4_or_6 == 200 and inj_count == 210
print(f"Q11: div by 4 or 6 in [1,600] = {div4_or_6} (lcm=12; trap 4*6=24 -&gt; {ie_trap_24}) | P(7,3) = {inj_count} (traps: C(7,3)={math.comb(7, 3)}, 7^3={7**3})")

# Q12: Truy hồi chia để trị &amp; Định lý thợ
def f_dc(n):
    return 2 if n == 1 else 4 * f_dc(n // 2) + 3 * (n ** 2)

f_dc_vals = {p: f_dc(p) for p in [1, 2, 4, 8]}
assert f_dc_vals[8] == 704
print(f"Q12: f(1,2,4,8) = {f_dc_vals} =&gt; f(8)={f_dc_vals[8]} | a=4, b=2, d=2 -&gt; a==b^d -&gt; O(n^2 log n)")</code></pre>
<div class="out">=== Q7 - Q12 Verification (CLO4 - CLO6) ===
Q7: a=13, b=10, a-b=3 (C/Java trap=26) | 41_2=101001 | 5^41 mod 19 = 9
    bit 0 (1): x=1, power=5 -&gt; new_x=5, next_power=6
    bit 1 (0): x=5, power=6 -&gt; new_x=5, next_power=17
    bit 2 (0): x=5, power=17 -&gt; new_x=5, next_power=4
    bit 3 (1): x=5, power=4 -&gt; new_x=1, next_power=16
    bit 4 (0): x=1, power=16 -&gt; new_x=1, next_power=9
    bit 5 (1): x=1, power=9 -&gt; new_x=9, next_power=5
Q8: 2F5_16 -&gt; 1011110101 (12-bit: 001011110101) | gcd(462,198)=66 in 2 divs | 7^-1 mod 26=15, x=19
    462 = 198*2 + 66
    198 = 66*3 + 0
Q9: P(n): 2^n &gt; n^2 on 1..6 true at [1, 5, 6], smallest n0 for all n&gt;=n0 is n0=5
    n=1: 2^1=2, 1^2=1 -&gt; True
    n=2: 2^2=4, 2^2=4 -&gt; False
    n=3: 2^3=8, 3^2=9 -&gt; False
    n=4: 2^4=16, 4^2=16 -&gt; False
    n=5: 2^5=32, 5^2=25 -&gt; True
    n=6: 2^6=64, 6^2=36 -&gt; True
Q10: f(0..5)=[2, 3, 6, 11, 18, 27] =&gt; f(5)=27 | candidates in S: {(10, 8): True, (9, 6): False, (7, 5): False, (4, 1): False}
Q11: div by 4 or 6 in [1,600] = 200 (lcm=12; trap 4*6=24 -&gt; 225) | P(7,3) = 210 (traps: C(7,3)=35, 7^3=343)
Q12: f(1,2,4,8) = {1: 2, 2: 20, 4: 128, 8: 704} =&gt; f(8)=704 | a=4, b=2, d=2 -&gt; a==b^d -&gt; O(n^2 log n)</div>

<h4>Lời giải Phần III — CLO7–CLO8 (Câu 13–16)</h4>
<ul>
  <li><strong>Câu 13 — Đáp án: A và C (Chọn HAI).</strong>
    <ul>
      <li><strong>A ĐÚNG:</strong> Theo Rosen 10.2, bánh xe <code>W<sub>n</sub></code> gắn thêm 1 tâm vào vòng <code>C<sub>n</sub></code>, cho <code>n + 1</code> đỉnh và <code>2n</code> cạnh. Với <code>W<sub>7</sub></code>: <code>8</code> đỉnh và <code>2·7 =</code> <strong><code>14</code> cạnh</strong>.</li>
      <li><strong>B SAI:</strong> Trong <code>K<sub>6</sub></code>, mọi đỉnh đều có bậc <code>5</code> (lẻ!), nên có tới 6 đỉnh bậc lẻ — không có chu trình Euler lẫn đường đi Euler.</li>
      <li><strong>C ĐÚNG:</strong> <code>K<sub>3,5</sub></code> có <code>8</code> đỉnh (ma trận kề <code>8 × 8 = 64</code> ô), <code>3·5 = 15</code> cạnh → <code>2·15 = 30</code> chữ số 1 → <code>64 − 30 = 34</code> chữ số 0 (công thức nhanh: <code>3<sup>2</sup> + 5<sup>2</sup> = 9 + 25 =</code> <strong><code>34</code></strong>).</li>
      <li><strong>D SAI:</strong> Tổng bậc = <code>5 + 4 + 3 + 2 + 1 = 15</code> (lẻ!) — vi phạm ngay Định lý bắt tay <code>Σ deg(v) = 2|E|</code>!</li>
    </ul>
  </li>
  <li><strong>Câu 14 — Đáp án: C (Đỉnh cố định thứ 4 = <code>D</code>, độ dài ngắn nhất = <code>13</code>).</strong>
    <ul>
      <li>Bảng chạy tay Dijkstra từng vòng xuất phát từ <code>A</code>:</li>
    </ul>
  </li>
</ul>

<table>
  <thead>
    <tr><th>Vòng</th><th>Chốt <code>u</code></th><th><code>L(A)</code></th><th><code>L(B)</code></th><th><code>L(C)</code></th><th><code>L(D)</code></th><th><code>L(E)</code></th><th><code>L(F)</code></th><th>Các lần cập nhật (thả lỏng)</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>A (0)</strong></td><td>0*</td><td>4</td><td>2</td><td>∞</td><td>∞</td><td>∞</td><td><code>B = 4, C = 2</code></td></tr>
    <tr><td>2</td><td><strong>C (2)</strong></td><td>0*</td><td><strong>3</strong></td><td>2*</td><td>10</td><td>12</td><td>∞</td><td><code>B: min(4, 2+1)=3</code>; <code>D = 10, E = 12</code></td></tr>
    <tr><td>3</td><td><strong>B (3)</strong></td><td>0*</td><td>3*</td><td>2*</td><td><strong>8</strong></td><td>12</td><td>∞</td><td><code>D: min(10, 3+5)=8</code></td></tr>
    <tr><td>4</td><td><strong>D (8)</strong></td><td>0*</td><td>3*</td><td>2*</td><td>8*</td><td><strong>10</strong></td><td>14</td><td><code>E: min(12, 8+2)=10</code>; <code>F = 14</code></td></tr>
    <tr><td>5</td><td><strong>E (10)</strong></td><td>0*</td><td>3*</td><td>2*</td><td>8*</td><td>10*</td><td><strong>13</strong></td><td><code>F: min(14, 10+3)=13</code></td></tr>
    <tr><td>6</td><td><strong>F (13)</strong></td><td>0*</td><td>3*</td><td>2*</td><td>8*</td><td>10*</td><td>13*</td><td>Xong! Đường ngắn nhất: <code>A → C → B → D → E → F</code></td></tr>
  </tbody>
</table>

<ul>
  <li><em>Tự kiểm 10 giây cho Câu 14:</em> Kiểm bất đẳng thức tam giác <code>|d(u) − d(v)| ≤ w(u, v)</code> trên mọi cạnh — ví dụ <code>|13 − 8| = 5 ≤ 6</code> trên <code>D–F</code>, <code>|13 − 10| = 3 ≤ 3</code> trên <code>E–F</code>. Phương án nhiễu B (<code>14</code>) dừng vội ở vòng 4 nên bỏ lỡ pha cập nhật <code>D → E → F</code> ở vòng 5!</li>
  <li><strong>Câu 15 — Đáp án: A (<code>i = 13, l = 40</code>; Hậu tố = <code>16</code>; <code>L̄ = 2.2200</code>).</strong>
    <ul>
      <li><strong>(i) Cây 4-phân đầy đủ có <code>e = 52</code> cạnh:</strong> Vì <code>e = m·i</code>, ta có <code>i = 52 / 4 =</code> <strong><code>13</code></strong>, <code>n = e + 1 = 53</code>, và <code>l = (4 − 1)·13 + 1 =</code> <strong><code>40</code></strong> (tự kiểm: <code>i + l = 13 + 40 = 53</code>! Nhiễu B quên <code>+ 1</code> nên ra <code>39</code>).</li>
      <li><strong>(ii) Ngăn xếp hậu tố (<code>4 3 ↑ 16 − 8 / 5 2 * +</code>):</strong> <code>[4] → [4, 3] → [64] → [64, 16] → [48] → [48, 8] → [6] → [6, 5] → [6, 5, 2] → [6, 10] →</code> <strong><code>[16]</code></strong>. (Kiểm lại dạng trung tố: <code>((4<sup>3</sup> − 16) / 8) + (5 · 2) = 48/8 + 10 = 16</code>!)</li>
      <li><strong>(iii) Mẹo tổng nút ghép Huffman (<code>{a: 0.35, b: 0.25, c: 0.18, d: 0.12, e: 0.10}</code>):</strong> Ghép 1: <code>0.10 + 0.12 = 0.22</code> → còn <code>{0.18, 0.22, 0.25, 0.35}</code>. Ghép 2: <code>0.18 + 0.22 = 0.40</code> → còn <code>{0.25, 0.35, 0.40}</code>. Ghép 3: <code>0.25 + 0.35 = 0.60</code> → còn <code>{0.40, 0.60}</code>. Ghép 4: <code>0.40 + 0.60 = 1.00</code>. Cộng 4 nút ghép = <code>0.22 + 0.40 + 0.60 + 1.00 =</code> <strong><code>2.2200</code></strong> bit/ký tự! Kiểm thẳng bằng độ dài mã (<code>a:2, b:2, c:2, d:3, e:3</code>): <code>(0.35 + 0.25 + 0.18)·2 + (0.12 + 0.10)·3 = 1.56 + 0.66 = 2.2200</code>!</li>
    </ul>
  </li>
  <li><strong>Câu 16 — Đáp án: B (<code>W* = 17</code> · Prim thứ 3 = <code>CE(5)</code> · Kruskal thứ 3 = <code>BC(3)</code> · loại đầu tiên = <code>EF(4)</code>).</strong>
    <ul>
      <li><strong>Prim bắt đầu từ <code>A</code>:</strong> (1) từ <code>{A}</code> nhẹ nhất là <code>AB(6)</code>; (2) từ <code>{A, B}</code> nhẹ nhất là <code>BC(3)</code>; (3) từ <code>{A, B, C}</code> nhẹ nhất là <strong><code>CE(5)</code></strong>; (4) từ <code>{A, B, C, E}</code> nhẹ nhất là <code>DE(1)</code>; (5) từ <code>{A, B, C, D, E}</code> nhẹ nhất là <code>DF(2)</code>. Tổng <code>W* = 6 + 3 + 5 + 1 + 2 =</code> <strong><code>17</code></strong> (đủ 5 cạnh = <code>n − 1</code>).</li>
      <li><strong>Kruskal (duyệt cạnh tăng dần 1..9):</strong> (1) chọn <code>DE(1)</code>; (2) chọn <code>DF(2)</code>; (3) chọn <strong><code>BC(3)</code></strong>; (4) <strong>BỎ <code>EF(4)</code></strong> (tạo chu trình <code>D–E–F</code>!); (5) chọn <code>CE(5)</code>; (6) chọn <code>AB(6)</code> → đủ 5 cạnh! Tổng <code>W* = 1 + 2 + 3 + 5 + 6 =</code> <strong><code>17</code></strong>.</li>
      <li><em>Vì sao nhiễu A và D sai:</em> Đảo hoặc gộp lẫn thứ tự chọn cạnh của Prim và Kruskal — nhớ rằng khi mọi trọng số phân biệt, Prim và Kruskal luôn ra <strong>cùng tập cạnh và cùng tổng <code>W*</code></strong>, nhưng gần như luôn thêm các cạnh theo <strong>thứ tự khác nhau</strong>!</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python"># Kiểm chứng Đề luyện Câu 13 - Câu 16 (CLO7, CLO8)
import heapq
import math

print("=== Q13 - Q16 Verification (CLO7 - CLO8) ===")

# Q13 (Chọn HAI)
w7_edges = 2 * 7
k6_euler_circuit = all((6 - 1) % 2 == 0 for _ in range(6))
k35_zeros = 3 ** 2 + 5 ** 2
deg_seq = [5, 4, 3, 2, 1]
deg_sum_even = sum(deg_seq) % 2 == 0
assert w7_edges == 14 and (not k6_euler_circuit) and k35_zeros == 34 and (not deg_sum_even)
print(f"Q13 (Choose TWO): A(W7 edges=14)={w7_edges == 14}, B(K6 Euler circuit)={k6_euler_circuit}, C(K3,5 zeros=34)={k35_zeros == 34}, D(sum {sum(deg_seq)} even)={deg_sum_even} =&gt; Answers: A and C")

# Q14: Dijkstra từ A đến F
verts14 = list("ABCDEF")
edges14 = [
    ("A", "B", 4), ("A", "C", 2), ("B", "C", 1),
    ("B", "D", 5), ("C", "D", 8), ("C", "E", 10),
    ("D", "E", 2), ("D", "F", 6), ("E", "F", 3),
]
adj14 = {v: [] for v in verts14}
for u, v, w in edges14:
    adj14[u].append((v, w))
    adj14[v].append((u, w))
dist14 = {v: math.inf for v in verts14}
prev14 = {v: None for v in verts14}
dist14["A"] = 0
S14 = []
print("Q14 Dijkstra trace from A:")
for step in range(len(verts14)):
    u = min((v for v in verts14 if v not in S14), key=lambda v: (dist14[v], v))
    S14.append(u)
    for v, w in sorted(adj14[u]):
        if v not in S14 and dist14[u] + w &lt; dist14[v]:
            dist14[v] = dist14[u] + w
            prev14[v] = u
    snap = {v: (dist14[v] if dist14[v] &lt; math.inf else "inf") for v in verts14}
    print(f"    round {step + 1}: fix {u} (d={dist14[u]}) | labels={snap}")
path14, cur = [], "F"
while cur is not None:
    path14.append(cur)
    cur = prev14[cur]
path14.reverse()
assert S14[3] == "D" and dist14["F"] == 13
print(f"Q14 result: 4th fixed vertex = {S14[3]} | dist(A,F) = {dist14['F']} | path = {' -&gt; '.join(path14)}")

# Q15: Cây 4-phân (e=52), Hậu tố, Huffman
e15, m15 = 52, 4
i15, n15, l15 = e15 // m15, e15 + 1, (m15 - 1) * (e15 // m15) + 1
tokens15 = ["4", "3", "^", "16", "-", "8", "/", "5", "2", "*", "+"]
st15 = []
print("Q15 Postfix stack trace:")
for tok in tokens15:
    if tok in {"+", "-", "*", "/", "^"}:
        b, a = st15.pop(), st15.pop()
        st15.append(a + b if tok == "+" else a - b if tok == "-" else a * b if tok == "*" else a / b if tok == "/" else a ** b)
    else:
        st15.append(float(tok))
    print(f"    token {tok:&gt;2} -&gt; stack {[int(v) if v.is_integer() else v for v in st15]}")
freqs15 = {"a": 0.35, "b": 0.25, "c": 0.18, "d": 0.12, "e": 0.10}
hp15 = [(w, idx, sym) for idx, (sym, w) in enumerate(sorted(freqs15.items()))]
heapq.heapify(hp15)
uid15, merges15 = len(hp15), []
while len(hp15) &gt; 1:
    w1, _, left = heapq.heappop(hp15)
    w2, _, right = heapq.heappop(hp15)
    wn = round(w1 + w2, 4)
    merges15.append((w1, w2, wn))
    heapq.heappush(hp15, (wn, uid15, (left, right)))
    uid15 += 1
codes15 = {}
def walk15(node, pref):
    if isinstance(node, str):
        codes15[node] = pref
    else:
        walk15(node[0], pref + "0")
        walk15(node[1], pref + "1")
walk15(hp15[0][2], "")
lbar15 = sum(freqs15[s] * len(codes15[s]) for s in freqs15)
print(f"Q15 summary: full 4-ary (e=52) -&gt; n={n15}, i={i15}, l={l15} | Postfix={int(st15[0])} | Huffman merges={[m[2] for m in merges15]}, L_bar={lbar15:.4f}, codes={codes15}")

# Q16: Prim từ A vs Kruskal (trọng số 1..9)
verts16 = list("ABCDEF")
edges16 = [
    (6, "A", "B"), (8, "A", "C"), (3, "B", "C"),
    (9, "B", "D"), (7, "C", "D"), (1, "D", "E"),
    (5, "C", "E"), (2, "D", "F"), (4, "E", "F"),
]
adj16 = {v: [] for v in verts16}
for w, u, v in edges16:
    adj16[u].append((v, w))
    adj16[v].append((u, w))
in_t = {"A"}
pq16 = [(w, min("A", v), max("A", v), v) for v, w in adj16["A"]]
heapq.heapify(pq16)
prim_edges, prim_w = [], 0
while pq16 and len(in_t) &lt; len(verts16):
    w, u, v, nxt = heapq.heappop(pq16)
    if nxt in in_t:
        continue
    in_t.add(nxt)
    prim_edges.append((u + v, w))
    prim_w += w
    for nb, wn in adj16[nxt]:
        if nb not in in_t:
            heapq.heappush(pq16, (wn, min(nxt, nb), max(nxt, nb), nb))
parent16 = {v: v for v in verts16}
def find16(x):
    while parent16[x] != x:
        parent16[x] = parent16[parent16[x]]
        x = parent16[x]
    return x
kruskal_edges, kruskal_skipped, kruskal_w = [], [], 0
for w, u, v in sorted(edges16):
    ru, rv = find16(u), find16(v)
    if ru != rv:
        parent16[ru] = rv
        kruskal_edges.append((u + v, w))
        kruskal_w += w
    else:
        kruskal_skipped.append((u + v, w))
    if len(kruskal_edges) == len(verts16) - 1:
        break
assert prim_w == kruskal_w == 17
print(f"Q16 Prim (from A): {prim_edges} | 3rd={prim_edges[2]} | W*={prim_w}")
print(f"Q16 Kruskal:       {kruskal_edges} | 3rd={kruskal_edges[2]} | skipped={kruskal_skipped} | first skipped={kruskal_skipped[0]} | W*={kruskal_w}")</code></pre>
<div class="out">=== Q13 - Q16 Verification (CLO7 - CLO8) ===
Q13 (Choose TWO): A(W7 edges=14)=True, B(K6 Euler circuit)=False, C(K3,5 zeros=34)=True, D(sum 15 even)=False =&gt; Answers: A and C
Q14 Dijkstra trace from A:
    round 1: fix A (d=0) | labels={'A': 0, 'B': 4, 'C': 2, 'D': 'inf', 'E': 'inf', 'F': 'inf'}
    round 2: fix C (d=2) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 10, 'E': 12, 'F': 'inf'}
    round 3: fix B (d=3) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 12, 'F': 'inf'}
    round 4: fix D (d=8) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10, 'F': 14}
    round 5: fix E (d=10) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10, 'F': 13}
    round 6: fix F (d=13) | labels={'A': 0, 'B': 3, 'C': 2, 'D': 8, 'E': 10, 'F': 13}
Q14 result: 4th fixed vertex = D | dist(A,F) = 13 | path = A -&gt; C -&gt; B -&gt; D -&gt; E -&gt; F
Q15 Postfix stack trace:
    token  4 -&gt; stack [4]
    token  3 -&gt; stack [4, 3]
    token  ^ -&gt; stack [64]
    token 16 -&gt; stack [64, 16]
    token  - -&gt; stack [48]
    token  8 -&gt; stack [48, 8]
    token  / -&gt; stack [6]
    token  5 -&gt; stack [6, 5]
    token  2 -&gt; stack [6, 5, 2]
    token  * -&gt; stack [6, 10]
    token  + -&gt; stack [16]
Q15 summary: full 4-ary (e=52) -&gt; n=53, i=13, l=40 | Postfix=16 | Huffman merges=[0.22, 0.4, 0.6, 1.0], L_bar=2.2200, codes={'c': '00', 'e': '010', 'd': '011', 'b': '10', 'a': '11'}
Q16 Prim (from A): [('AB', 6), ('BC', 3), ('CE', 5), ('DE', 1), ('DF', 2)] | 3rd=('CE', 5) | W*=17
Q16 Kruskal:       [('DE', 1), ('DF', 2), ('BC', 3), ('CE', 5), ('AB', 6)] | 3rd=('BC', 3) | skipped=[('EF', 4)] | first skipped=('EF', 4) | W*=17</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đem thói quen làm ẩu trong phòng thi vào code thật khi đi làm (Góc bảo mật &amp; sản xuất).</strong> Mỗi lỗi toán rời rạc ở 16 câu trên đều có bản sao đắt giá trên backend Node.js / Spring Boot thật (như <code>cuongthai.com</code>): (1) <em>Phá ngoặc sai De Morgan trong middleware Express / Spring Security:</em> viết phủ định của <code>!(isAdmin &amp;&amp; isActive)</code> thành <code>!isAdmin &amp;&amp; !isActive</code> sẽ để lọt tài khoản admin đã bị khoá vượt qua lớp kiểm quyền! (2) <em>Phép chia dư âm <code>%</code> trong JavaScript / Java khi chia shard:</em> <code>hash % numShards</code> trả chỉ số âm nếu hash 32-bit bị âm — phải viết <code>((h % m) + m) % m</code> ở JS hoặc <code>Math.floorMod(h, m)</code> ở Java để khớp số dư <code>[0, m − 1]</code> của Rosen. (3) <em>Vòng lặp lồng <code>O(n<sup>2</sup>)</code> trên dữ liệu người dùng gửi lên:</em> vòng lặp nhìn vô hại như Câu 6 sẽ thành lỗ hổng DoS (từ chối dịch vụ do độ phức tạp thuật toán) khi kẻ xấu gửi mảng lớn. (4) <em>Dùng <code>eval()</code> thay ngăn xếp hậu tố / cây biểu thức:</em> mở toang lỗ hổng thực thi mã từ xa (RCE — Remote Code Execution). (5) <em>Bỏ qua chốt chặn điều kiện đầu vào ở Dijkstra &amp; MST:</em> thả cạnh trọng số âm vào Dijkstra hay đồ thị không liên thông vào Prim/Kruskal sẽ âm thầm trả về tuyến đường sai hoặc mạng bị đứt — luôn ném <code>ValueError</code> rõ ràng như chuẩn của <code>discrete-toolkit</code>!</p></div>

<h3>🚀 Thử thách thêm</h3>
<p><em>Phần nâng cao ngoài giáo trình MAD101 (KHÔNG thi PT hay Final Exam), dành cho bạn nào muốn mài sắc tay nghề trước kỳ OJT, môn CSD201 và phỏng vấn kỹ thuật:</em></p>
<ol>
  <li><strong>Tự viết Bộ sinh đề luyện có hạt giống (<code>random.seed</code>):</strong> Viết một script Python thuần sinh ngẫu nhiên bài luyện <code>mod</code> số âm, luỹ thừa mô-đun nhanh, cây <code>m</code>-phân đầy đủ, bảng Huffman và đồ thị Dijkstra 6 đỉnh — in ra đề và tự chấm đáp án để bạn luyện vô hạn trước ngày thi.</li>
  <li><strong>Đo thực nghiệm <code>O(|E| log |V|)</code> vs <code>O(|V|<sup>2</sup>)</code>:</strong> Viết thêm tệp benchmark bằng <code>time.perf_counter()</code> so sánh Dijkstra dùng mảng tuyến tính với Dijkstra dùng <code>heapq</code> trên đồ thị thưa 1,000 đỉnh (<code>|E| ≈ 3,000</code>), rồi dán bảng tốc độ đo được vào <code>README.md</code> để ghi điểm ấn tượng lúc bảo vệ!</li>
</ol>

<h3>🛠 Mốc dự án cuối (Mốc 9/9) — Hoàn thiện, Tích hợp &amp; Bảo vệ <code>discrete-toolkit</code></h3>
<p>Bạn đã xây từng viên gạch của <code>discrete-toolkit</code> xuyên suốt từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a> qua 8 mốc chương. Đây là chặng về đích: ghép toàn bộ 8 mô-đun thành một sản phẩm CLI gọn đẹp đưa được lên GitHub/CV và diễn tập buổi bảo vệ cho bài <strong>Programming Assignment (10% · FLM sylID 13144 — chấm chính thức 4 trụ cột LO3, LO4, LO7, LO8; mã nguồn ≤ 50%, bảo vệ trực tiếp trên lớp ≥ 50%)</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gộp 8 mô-đun + CLI</span><span class="lz-d">Sắp gọn thư mục <code>src/</code> (nổi bật 4 trụ cột PA: <code>complexity_lab.py</code>, <code>number_theory.py</code>, <code>graphs.py</code>, <code>trees.py</code>) và nối vào một tệp chạy duy nhất <code>main.py</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ test tích hợp</span><span class="lz-d">Tạo <code>tests/run_all_tests.py</code> chạy ≥ 20 kiểm thử <code>assert</code> xuyên suốt các mốc, có cả chốt chặn lỗi biên (trọng số âm Dijkstra, đồ thị không liên thông MST, Huffman khứ hồi).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">README &amp; Tag v1.0</span><span class="lz-d">Viết <code>README.md</code> chuẩn portfolio (kiến trúc, bảng độ phức tạp Big-O từng hàm, lệnh chạy, giới hạn) rồi commit sạch và gắn tag <code>v1.0-final</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Diễn tập Bảo vệ 10′</span><span class="lz-d">Tập thuyết trình 10 phút và trả lời trôi chảy 8 câu hỏi hội đồng không cần đọc từng dòng code — sẵn sàng cho yêu cầu sửa trực tiếp tại chỗ!</span></div>
</div>

<p><strong>Yêu cầu bắt buộc của Mốc dự án cuối:</strong></p>
<ol>
  <li><strong>Cấu trúc kho mã nguồn sạch (CHỈ thư viện chuẩn Python 3 — không cài gói ngoài):</strong>
    <ul>
      <li><code>src/logic.py</code> (M1) · <code>src/sets_functions.py</code> (M2) · <strong><code>src/complexity_lab.py</code> (M3 — PA LO3)</strong> · <strong><code>src/number_theory.py</code> (M4 — PA LO4)</strong> · <code>src/recursion_lab.py</code> (M5) · <code>src/counting_recurrence.py</code> (M6) · <strong><code>src/graphs.py</code> (M7 — PA LO7)</strong> · <strong><code>src/trees.py</code> (M8 — PA LO8)</strong>.</li>
      <li><code>main.py</code>: một lệnh chạy duy nhất (<code>python3 main.py</code>) trình diễn trọn một luồng nghiệp vụ liền mạch của đề tài bạn đã đăng ký đi qua các mô-đun cốt lõi.</li>
    </ul>
  </li>
  <li><strong>Trình chạy kiểm thử tổng <code>tests/run_all_tests.py</code>:</strong> chạy tối thiểu <strong>20 lệnh <code>assert</code> tự động</strong> (phủ đủ các mốc và tối thiểu 3 chốt chặn bắt lỗi <code>ValueError</code>), thoát với mã trạng thái <code>0</code>. Nếu cần chỉnh gọn cấu trúc import, xem lại <a href="/courses/python/learn?lessonSlug=py-2-4-package">Python · 2.4 Package và cấu trúc dự án</a>.</li>
  <li><strong>Tệp <code>README.md</code> chuẩn portfolio GitHub:</strong> nêu rõ đề tài đăng ký, bảng ánh xạ từng mô-đun ↔ CLO MAD101 (nhấn mạnh LO3, LO4, LO7, LO8), <strong>bảng độ phức tạp Big-O</strong> cho từng thuật toán đã cài, lệnh chạy <code>main.py</code> + <code>tests/run_all_tests.py</code>, và dán output chạy thật.</li>
  <li><strong>Tag Git <code>v1.0-final</code> + Phiếu chuẩn bị bảo vệ:</strong> commit hoàn thiện, gắn tag <code>v1.0-final</code> và tự tập nói đáp án ngắn 2 câu cho cả 8 câu hỏi hội đồng bên dưới.</li>
</ol>

<p><strong>🧭 Kịch bản tích hợp &amp; điểm nhấn bảo vệ cho từng đề tài gợi ý ở Bài 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Luồng demo <code>main.py</code> đầu-cuối &amp; Điểm ăn tiền khi bảo vệ</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bộ kiểm luật phân quyền RBAC</td><td>Kiểm guard De Morgan + mặt nạ bit quyền → tìm nhị phân bảng chính sách (LO3) → băm mô-đun mã quyền (LO4) → kiểm đường đi đồ thị kế thừa vai trò (LO7) → đánh giá cây biểu thức Postfix &amp; nén log kiểm toán bằng Huffman (LO8).</td></tr>
    <tr><td>2. Công cụ lập lịch thi không trùng giờ</td><td>Kiểm điều kiện dự thi &amp; bitmask ca thi → xếp lịch tham lam + đo Big-O (LO3) → băm mã phòng bằng mô-đun (LO4) → kiểm bậc/lưỡng phân đồ thị xung đột &amp; đường chuyển phòng ngắn nhất (LO7) → cây khung DFS/BFS &amp; nén log lịch thi Huffman (LO8).</td></tr>
    <tr><td>3. Bản đồ ký túc xá FPT (Dijkstra)</td><td>Kiểm quyền vào khu &amp; BitSet tiện ích → tìm nhị phân mã phòng (LO3) → sinh mã check-in bằng luỹ thừa mô-đun (LO4) → <strong>nhấn mạnh tìm đường ngắn nhất Dijkstra giữa các toà nhà/KTX (LO7)</strong> → <strong>so sánh trực diện với MST cáp quang Prim/Kruskal (LO8)</strong>!</td></tr>
    <tr><td>4. Bộ nén văn bản bằng Huffman</td><td>Kiểm hợp lệ đầu vào &amp; bitmask bảng chữ cái → đo bộ đếm tìm kiếm/sắp xếp (LO3) → tính checksum mô-đun kiểm toàn vẹn (LO4) → đường truyền ngắn nhất giữa nút trạm (LO7) → <strong>nhấn mạnh nén/giải nén <code>heapq</code> Huffman khứ hồi 100%, kiểm tiền tố &amp; tỷ lệ tiết kiệm bit (LO8)</strong>!</td></tr>
    <tr><td>5. RSA đồ chơi mã hoá tin nhắn</td><td>Kiểm luật độ mạnh khoá → đo tốc độ luỹ thừa mô-đun nhanh vs vòng lặp ngây thơ (LO3) → <strong>nhấn mạnh Euclid mở rộng, nghịch đảo mô-đun &amp; mã hoá/giải mã RSA khứ hồi (LO4)</strong> → đường định tuyến trao khoá (LO7) → nén Huffman trước khi mã hoá &amp; MST trục truyền khoá (LO8).</td></tr>
    <tr><td>6. Bộ sinh mật khẩu &amp; Đếm không gian khoá</td><td>Kiểm chính sách ký tự &amp; bitmask → đếm không gian khoá <code>P(n, r)</code> &amp; ước lượng Big-O vét cạn (LO3) → hàm băm/LCG muối mô-đun (LO4) → kiểm đồ thị chuyển trạng thái ký tự (LO7) → tra cứu chính sách bằng BST &amp; nén báo cáo bằng Huffman (LO8).</td></tr>
    <tr><td>7. Đề tài tự chọn</td><td>Nối ít nhất một luồng nghiệp vụ thật trong <code>main.py</code> đi qua đủ 4 trụ cột chấm điểm (LO3 độ phức tạp/tìm/sắp, LO4 số học/mô-đun, LO7 đồ thị/Dijkstra, LO8 cây/Huffman/MST) kèm ≥ 20 lệnh <code>assert</code> xanh.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Ví dụ tích hợp đầu-cuối chạy thật — Đề tài mẫu “Quản lý đặt phòng học nhóm thư viện FPTU” (tiếp nối Mốc 2–8, số liệu giả định):</strong></p>
<p class="note-ct">Chương trình độc lập bên dưới (<code>05-moc-du-an-cuoi.py</code>) minh hoạ đúng cảm giác của tệp <code>main.py</code> + <code>tests/run_all_tests.py</code> hoàn chỉnh: một bài toán thống nhất chạy xuyên suốt cả 8 chương chỉ bằng thư viện chuẩn Python 3, vượt qua 16 lệnh <code>assert</code> tích hợp (gồm cả chốt chặn trọng số âm cho Dijkstra và đồ thị không liên thông cho MST). Mọi con số là số giả định; output dán nguyên văn từ lần chạy thật.</p>

<pre><code class="language-python"># Mốc dự án cuối (9/9) — Demo tích hợp đầu-cuối &amp; Bộ kiểm thử bảo vệ tự động
# Đề tài mẫu: Quản lý đặt phòng học nhóm thư viện FPTU (tiếp nối Mốc 2-8, số giả định)
import heapq
import math
from collections import Counter


# --- Trụ cột 1 (Ch 1 &amp; Ch 2): Luật logic (De Morgan) + BitSet kiểm trùng ca ---
def can_book_room(is_student, has_hold, is_slot_free):
    direct = is_student and (not has_hold) and is_slot_free
    demorgan = not ((not is_student) or has_hold or (not is_slot_free))
    assert direct == demorgan
    return direct


def bitset_conflict(mask_a, mask_b):
    return (mask_a &amp; mask_b) != 0


# --- Trụ cột 2 (Ch 3 - LO3): Tìm nhị phân Rosen + Xếp lịch phòng tham lam ---
def rosen_binary_search(sorted_rooms, target):
    i, j = 0, len(sorted_rooms) - 1
    comps = 0
    while i &lt; j:
        m = (i + j) // 2
        comps += 1
        if target &gt; sorted_rooms[m]:
            i = m + 1
        else:
            j = m
    comps += 1
    return (i if sorted_rooms and sorted_rooms[i] == target else -1), comps


def greedy_schedule(requests):
    chosen, last_end = [], -1
    for name, start, end in sorted(requests, key=lambda item: (item[2], item[1])):
        if start &gt;= last_end:
            chosen.append((name, start, end))
            last_end = end
    return chosen


# --- Trụ cột 3 (Ch 4 - LO4): Luỹ thừa mô-đun nhanh + Chia dư không âm Rosen ---
def fast_mod_pow(base, exp, mod):
    res, power, e = 1, base % mod, exp
    while e &gt; 0:
        if e &amp; 1:
            res = (res * power) % mod
        power = (power * power) % mod
        e &gt;&gt;= 1
    return res


def booking_token_code(student_num, salt_exp, mod_prime):
    return fast_mod_pow(student_num, salt_exp, mod_prime)


def shard_index_rosen(raw_hash, num_shards):
    return raw_hash % num_shards


# --- Trụ cột 4 (Ch 5 &amp; Ch 6): Chi phí đệ quy + Đếm tổ hợp ---
def recursive_audit_cost(levels):
    return 1 if levels == 0 else 2 * recursive_audit_cost(levels - 1) + 1


def count_room_committees(total_rooms, pick):
    return math.comb(total_rooms, pick)


# --- Trụ cột 5 (Ch 7 - LO7): Dijkstra đường đi ngắn nhất khuôn viên (có chặn cạnh âm) ---
def dijkstra_campus(verts, edges, start):
    adj = {v: [] for v in verts}
    for u, v, w in edges:
        if w &lt; 0:
            raise ValueError("Negative edge weight forbidden in Dijkstra")
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist = {v: math.inf for v in verts}
    prev = {v: None for v in verts}
    dist[start] = 0
    pq, seen = [(0, start)], set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in seen:
            continue
        seen.add(u)
        for v, w in adj[u]:
            if d + w &lt; dist[v]:
                dist[v] = d + w
                prev[v] = u
                heapq.heappush(pq, (dist[v], v))
    return dist, prev


# --- Trụ cột 6 (Ch 8 - LO8): Nén Huffman khứ hồi + Cây khung nhỏ nhất Prim &amp; Kruskal ---
def huffman_roundtrip(text):
    freq = Counter(text)
    heap, uid = [], 0
    for ch, cnt in sorted(freq.items()):
        heapq.heappush(heap, (cnt, uid, ch))
        uid += 1
    while len(heap) &gt; 1:
        w1, _, left = heapq.heappop(heap)
        w2, _, right = heapq.heappop(heap)
        heapq.heappush(heap, (w1 + w2, uid, (left, right)))
        uid += 1
    root = heap[0][2]
    codes = {}
    def walk(node, pref):
        if isinstance(node, str):
            codes[node] = pref
        else:
            walk(node[0], pref + "0")
            walk(node[1], pref + "1")
    walk(root, "")
    bits = "".join(codes[ch] for ch in text)
    out, cur = [], root
    for b in bits:
        cur = cur[0] if b == "0" else cur[1]
        if isinstance(cur, str):
            out.append(cur)
            cur = root
    return codes, bits, "".join(out), len(bits) / len(text)


def mst_prim_kruskal(verts, edges, start):
    adj = {v: [] for v in verts}
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    in_t = {start}
    pq = [(w, min(start, v), max(start, v), v) for v, w in adj[start]]
    heapq.heapify(pq)
    p_edges, p_w = [], 0
    while pq and len(in_t) &lt; len(verts):
        w, u, v, nxt = heapq.heappop(pq)
        if nxt in in_t:
            continue
        in_t.add(nxt)
        p_edges.append((u, v, w))
        p_w += w
        for nb, wn in adj[nxt]:
            if nb not in in_t:
                heapq.heappush(pq, (wn, min(nxt, nb), max(nxt, nb), nb))
    if len(p_edges) != len(verts) - 1:
        raise ValueError("Graph is disconnected: no MST exists")
    parent = {v: v for v in verts}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    k_edges, k_w = [], 0
    for u, v, w in sorted(edges, key=lambda x: (x[2], min(x[0], x[1]), max(x[0], x[1]))):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            k_edges.append((min(u, v), max(u, v), w))
            k_w += w
    return (p_edges, p_w), (k_edges, k_w)


# === Bộ kiểm thử bảo vệ tự động đầu-cuối (16 assert) ===
assert can_book_room(True, False, True) is True
assert can_book_room(True, True, True) is False
assert bitset_conflict(0b00110000, 0b00011000) is True
assert bitset_conflict(0b11000000, 0b00001100) is False

rooms = ["R101", "R102", "R201", "R204", "R301", "R308", "R402", "R501"]
idx, comps = rosen_binary_search(rooms, "R308")
assert idx == 5 and comps == 4
assert rosen_binary_search(rooms, "R999")[0] == -1
reqs = [("G1", 8, 10), ("G2", 9, 11), ("G3", 10, 12), ("G4", 11, 13), ("G5", 12, 14)]
sched = greedy_schedule(reqs)
assert [s[0] for s in sched] == ["G1", "G3", "G5"]

tok = booking_token_code(180421, 17, 997)
assert tok == pow(180421, 17, 997)
assert shard_index_rosen(-47, 12) == 1
assert math.gcd(462, 198) == 66

assert recursive_audit_cost(5) == (2 ** 6) - 1 == 63
assert count_room_committees(8, 3) == 56

nodes = ["Gate", "Alpha", "Beta", "Lib", "R308", "DormA"]
walkways = [
    ("Gate", "Alpha", 4), ("Gate", "Beta", 2), ("Alpha", "Beta", 1),
    ("Alpha", "Lib", 5), ("Beta", "Lib", 7), ("Lib", "R308", 2),
    ("Alpha", "DormA", 6), ("Lib", "DormA", 3), ("R308", "DormA", 4),
]
dist_map, _ = dijkstra_campus(nodes, walkways, "Gate")
assert dist_map["R308"] == 10 and dist_map["DormA"] == 9
neg_caught = False
try:
    dijkstra_campus(["X", "Y"], [("X", "Y", -2)], "X")
except ValueError:
    neg_caught = True
assert neg_caught is True

log_stream = "BBBBAABBCCBBDBBBEEBBABBBCCBBBB"
codes, bitstr, decoded, avg_bits = huffman_roundtrip(log_stream)
assert decoded == log_stream and avg_bits &lt; 3.0
(p_e, p_w), (k_e, k_w) = mst_prim_kruskal(nodes, walkways, "Gate")
assert p_w == k_w == 13 and len(p_e) == len(k_e) == len(nodes) - 1
disc_caught = False
try:
    mst_prim_kruskal(["P", "Q", "R"], [("P", "Q", 3)], "P")
except ValueError:
    disc_caught = True
assert disc_caught is True

print("=== discrete-toolkit v1.0-final — End-to-End Capstone Demo ===")
print("Sample topic: FPTU Library Group Study Room Platform (hypothetical numbers)")
print(f"[Ch1-2] Logic guard OK={can_book_room(True, False, True)} | BitSet overlap(0b00110000, 0b00011000)={bitset_conflict(0b00110000, 0b00011000)}")
print(f"[Ch3-LO3] BinarySearch 'R308' -&gt; idx={idx} ({comps} comps) | Greedy max rooms={len(sched)} {[s[0] for s in sched]}")
print(f"[Ch4-LO4] Token 180421^17 mod 997 = {tok} | Rosen shard(-47, 12) = {shard_index_rosen(-47, 12)}")
print(f"[Ch5-6] Recursive audit(5) = {recursive_audit_cost(5)} | C(8,3) = {count_room_committees(8, 3)}")
print(f"[Ch7-LO7] Dijkstra Gate-&gt;R308 = {dist_map['R308']}, Gate-&gt;DormA = {dist_map['DormA']} | neg-weight blocked={neg_caught}")
print(f"[Ch8-LO8] Huffman ({len(log_stream)} chars) -&gt; {len(bitstr)} bits (L_bar={avg_bits:.4f}), lossless={decoded == log_stream}")
print(f"[Ch8-LO8] Campus MST: Prim={p_w} == Kruskal={k_w} ({len(k_e)} edges) | disconnected blocked={disc_caught}")
print("ALL 16 END-TO-END CAPSTONE ASSERTIONS PASSED!")</code></pre>
<div class="out">=== discrete-toolkit v1.0-final — End-to-End Capstone Demo ===
Sample topic: FPTU Library Group Study Room Platform (hypothetical numbers)
[Ch1-2] Logic guard OK=True | BitSet overlap(0b00110000, 0b00011000)=True
[Ch3-LO3] BinarySearch 'R308' -&gt; idx=5 (4 comps) | Greedy max rooms=3 ['G1', 'G3', 'G5']
[Ch4-LO4] Token 180421^17 mod 997 = 319 | Rosen shard(-47, 12) = 1
[Ch5-6] Recursive audit(5) = 63 | C(8,3) = 56
[Ch7-LO7] Dijkstra Gate-&gt;R308 = 10, Gate-&gt;DormA = 9 | neg-weight blocked=True
[Ch8-LO8] Huffman (30 chars) -&gt; 49 bits (L_bar=1.6333), lossless=True
[Ch8-LO8] Campus MST: Prim=13 == Kruskal=13 (5 edges) | disconnected blocked=True
ALL 16 END-TO-END CAPSTONE ASSERTIONS PASSED!</div>

<h4>🎤 Kịch bản Bảo vệ 10 phút &amp; 8 câu hỏi hội đồng giảng viên hay hỏi nhất</h4>
<p>Nhắc lại lần nữa: ở bài <strong>Programming Assignment (10%)</strong> của MAD101, nộp code chạy được chỉ chiếm tối đa <strong>50%</strong> — <strong>≥ 50% còn lại</strong> nằm ở phần vấn đáp trực tiếp nơi giảng viên kiểm tra xem <em>chính bạn</em> có thật sự hiểu từng thuật toán hay không. Chia buổi bảo vệ 10 phút gọn ghẽ thành 3 chặng: <strong>Phút 0–2</strong> (bài toán &amp; kiến trúc 8 mô-đun), <strong>Phút 2–5</strong> (chạy trực tiếp <code>python3 main.py</code> và <code>python3 tests/run_all_tests.py</code> hiện xanh toàn bộ test + chốt chặn lỗi), và <strong>Phút 5–10</strong> (vấn đáp trực tiếp + một yêu cầu sửa nhỏ tại chỗ). Hãy tập nói to đáp án 2 câu sắc gọn cho 8 câu hỏi kinh điển sau:</p>

<table>
  <thead>
    <tr><th>STT</th><th>Câu hỏi hội đồng / giảng viên hay hỏi</th><th>Khung trả lời 2 câu ăn điểm tối đa</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>(LO3)</strong> Vì sao hàm <code>fast_mod_pow</code> của em nhanh hơn vòng lặp <code>for</code> nhân bình thường, và Big-O là bao nhiêu?</td><td>Vòng lặp ngây thơ nhân <code>e</code> lần (<code>O(e)</code>, hàm mũ theo độ dài bit), còn bình phương liên tiếp giảm đôi số mũ sau mỗi vòng nên chỉ tốn <strong><code>O(log e)</code></strong> phép nhân mô-đun. Nhờ lấy dư ngay từng bước, mọi số trung gian luôn nhỏ hơn <code>m<sup>2</sup></code> nên tính số mũ lớn vẫn tức thì.</td></tr>
    <tr><td>2</td><td><strong>(LO3)</strong> Độ phức tạp xấu nhất các hàm tìm kiếm/sắp xếp em viết là gì, và em kiểm chứng bằng cách nào?</td><td>Tìm tuyến tính là <code>O(n)</code>, Tìm nhị phân Rosen là <code>O(log n)</code> (yêu cầu mảng đã sắp), còn Nổi bọt và Chèn xấu nhất là <code>O(n<sup>2</sup>)</code>. Bộ test của em đếm số phép so sánh thật tại <code>n = 10, 20, 40</code> để đối chiếu khớp với cặp chứng cứ Big-O <code>(C, k)</code>.</td></tr>
    <tr><td>3</td><td><strong>(LO4)</strong> Vì sao phải kiểm <code>gcd(a, m) == 1</code> trước khi tìm nghịch đảo mô-đun, và vì sao <code>%</code> của Python khớp Rosen ở số âm?</td><td>Nghịch đảo mô-đun của <code>a mod m</code> tồn tại khi và chỉ khi <code>gcd(a, m) = 1</code> (theo đẳng thức Bézout <code>sa + tm = 1</code>). Toán tử <code>a % m</code> trong Python với <code>m &gt; 0</code> luôn trả số dư thuộc <code>[0, m − 1]</code> khớp chuẩn Rosen 4.1 (khác C/Java trả số dư âm).</td></tr>
    <tr><td>4</td><td><strong>(LO7)</strong> Vì sao hàm Dijkstra của em phải ném <code>ValueError</code> khi gặp cạnh trọng số âm?</td><td>Bước tham lam của Dijkstra giả định một khi đỉnh có nhãn nhỏ nhất <code>u</code> đã chốt vào <code>S</code> thì không đường đi nào về sau làm giảm <code>d(u)</code> được nữa — điều này chỉ đúng khi mọi trọng số <code>≥ 0</code>. Có cạnh âm ở phía sau sẽ phá vỡ giả định đó và âm thầm trả về đường đi sai.</td></tr>
    <tr><td>5</td><td><strong>(LO7 vs LO8)</strong> Vì sao trên cùng bản đồ khuôn viên, cây đường đi ngắn nhất Dijkstra và MST Prim/Kruskal lại chọn cạnh khác nhau?</td><td>Dijkstra tối ưu độ dài từng đường đi tính từ một đỉnh gốc cố định (<code>Gate</code>), còn MST tối ưu <em>tổng</em> trọng số của cả <code>n − 1</code> cạnh nối thông toàn mạng. Một nhánh nối thẳng từ cổng có thể rút ngắn đường tới 1 toà nhà nhưng tốn tổng dây cáp hơn việc nối vòng qua toà gần cạnh.</td></tr>
    <tr><td>6</td><td><strong>(LO8)</strong> Vì sao Prim và Kruskal chắc chắn ra cùng tổng trọng số <code>W*</code> dù thứ tự thêm cạnh khác nhau?</td><td>Cả hai thuật toán tham lam đều tuân theo Tính chất Cắt (Cut Property) và sinh ra cây khung tối ưu gồm <code>n − 1</code> cạnh, nên tổng trọng số nhỏ nhất <code>W*</code> luôn duy nhất. Khi các trọng số đôi một phân biệt thì cả tập cạnh cũng duy nhất, chỉ khác trình tự chọn (mọc từ gốc vs sắp cạnh toàn cục).</td></tr>
    <tr><td>7</td><td><strong>(LO8)</strong> Làm sao chứng minh bộ nén Huffman em cài không mất dữ liệu (lossless) và giải mã duy nhất không cần ký tự phân cách?</td><td>Vì Huffman chỉ đặt ký tự ở <em>đỉnh lá</em> của cây nhị phân nên không mã nào là tiền tố của mã khác (tính chất mã tiền tố — prefix property). Khi giải mã chỉ cần đi theo bit <code>0 = trái / 1 = phải</code> từ gốc xuống lá, và bộ test của em kiểm <code>decoded == original</code> trên mọi chuỗi.</td></tr>
    <tr><td>8</td><td><strong>(Câu sửa tại chỗ)</strong> Nếu thầy cộng thêm <code>+10</code> vào mọi trọng số cạnh ngay bây giờ, đoán trước Dijkstra và MST thay đổi thế nào trước khi bấm Run!</td><td>Mọi cây khung đều có đúng <code>n − 1</code> cạnh nên cộng <code>+10</code> làm trọng số mọi cây khung cùng tăng đúng hằng số <code>10(n − 1)</code> — <strong>tập cạnh MST giữ nguyên</strong>, chỉ có <code>W*</code> tăng thêm <code>10(n − 1)</code>. Ngược lại, đường Dijkstra ít chặng hơn sẽ tăng ít hơn đường nhiều chặng, nên <strong>đường ngắn nhất có thể đổi</strong>!</td></tr>
  </tbody>
</table>

<h4>📊 Bảng tiêu chí chấm Bảo vệ Dự án cuối khoá (thang 10 · Đúng tỷ lệ Programming Assignment FLM)</h4>
<table>
  <thead>
    <tr><th>Tiêu chí chấm</th><th>Trọng số</th><th>Chuẩn đạt điểm tối đa</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Mã nguồn, Thuần thư viện chuẩn &amp; Kiểm thử tự động (≤ 50%)</strong></td><td><strong>5.0 đ</strong></td><td>Cấu trúc 8 mô-đun <code>discrete-toolkit</code> gọn sạch + tệp <code>main.py</code> thống nhất; không dùng thư viện ngoài; ≥ 20 lệnh <code>assert</code> xanh phủ đủ LO3, LO4, LO7, LO8 kèm chốt chặn <code>ValueError</code> (cạnh âm Dijkstra, đồ thị không liên thông MST, không nguyên tố cùng nhau); <code>README.md</code> có bảng Big-O và tag <code>v1.0-final</code>.</td></tr>
    <tr><td><strong>2. Bảo vệ trực tiếp, Giải thích &amp; Sửa nhanh tại chỗ (≥ 50%)</strong></td><td><strong>5.0 đ</strong></td><td>Trình bày mạch lạc trong 10 phút; trả lời đúng bản chất câu hỏi hội đồng phủ LO3/LO4/LO7/LO8 không nhìn giấy đọc từng dòng; dự đoán đúng kết quả và thực hiện được một chỉnh sửa nhỏ giảng viên yêu cầu ngay tại lớp.</td></tr>
    <tr><td><strong>Tổng cộng</strong></td><td><strong>10.0 đ</strong></td><td><strong>Mục tiêu chuẩn portfolio: ≥ 8.0/10</strong> (làm nền vững chắc cho phỏng vấn OJT và môn <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>).</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án cuối 9/9):</strong></p>
<ul>
  <li>Lệnh <code>python3 main.py</code> chạy mượt toàn bộ luồng demo đề tài của bạn chỉ với thư viện chuẩn Python 3.</li>
  <li>Lệnh <code>python3 tests/run_all_tests.py</code> vượt ≥ 20 lệnh <code>assert</code> tự động (phủ đủ 4 trụ cột Programming Assignment LO3, LO4, LO7, LO8 cùng các chốt chặn trọng số âm và đồ thị không liên thông).</li>
  <li>Tệp <code>README.md</code> ghi rõ kiến trúc, bảng độ phức tạp Big-O và lệnh chạy; kho Git đã gắn tag <code>v1.0-final</code>.</li>
  <li>Bạn tự trình bày trôi chảy bản demo 10 phút và trả lời thành tiếng cả 8 câu hỏi hội đồng mà không cần nhìn vở.</li>
</ul></div>

<p><strong>📤 Nộp bài:</strong> Lưu lại đường dẫn repo GitHub hoàn thiện, tag <code>v1.0-final</code>, ảnh chụp màn hình terminal chạy xanh <code>run_all_tests.py</code>, và bảng tự chấm 16 câu đề luyện theo từng CLO trước khi bước sang bài kiểm tra cuối cùng.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Bài tập 1 — Phủ định logic &amp; Mô-đun số âm (Tính tay trước):</strong> Viết phủ định rút gọn của <code>p → q</code>, tính <code>143 mod 19</code> và <code>(−143) mod 19</code> (tự kiểm tổng bằng <code>19</code>!), rồi tính <code>2<sup>35</sup> mod 13</code>. <em>(Mốc đối chiếu: <code>p ∧ ¬q</code>; <code>10</code>, <code>9</code>; <code>7</code>.)</em></li>
    <li><strong>Bài tập 2 — Bao hàm–loại trừ &amp; Định lý thợ (Tính tay trước):</strong> Đếm số nguyên trong <code>[1, 240]</code> chia hết cho <code>6</code> hoặc <code>8</code> (nhớ dùng <code>lcm</code>!), và xếp loại Big-O cho <code>f(n) = 2·f(n/2) + 5n</code> bằng Định lý thợ Rosen. <em>(Mốc đối chiếu: <code>60</code>; <code>O(n log n)</code>.)</em></li>
    <li><strong>Bài tập 3 — Chạy nhanh Dijkstra 4 đỉnh (Tính tay trước):</strong> Trên <code>{S, U, V, T}</code> với các cạnh vô hướng <code>S–U (3), S–V (8), U–V (2), U–T (9), V–T (4)</code>, tìm thứ tự chốt đỉnh và khoảng cách ngắn nhất <code>S → T</code>. <em>(Mốc đối chiếu: <code>S, U, V, T</code>; <code>9</code>.)</em></li>
    <li><strong>Bài tập 4 — Cây 3-phân đầy đủ &amp; Huffman (Tính tay trước, rồi chạy Python):</strong> Tìm <code>n, i, l</code> của cây 3-phân đầy đủ có <code>36</code> cạnh, và tìm độ dài trung bình Huffman <code>L̄</code> cho <code>{A: 0.50, B: 0.25, C: 0.15, D: 0.10}</code> — rồi chạy chương trình dưới đây đối chiếu sạch cả 4 bài!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Mọi đáp số tính tay khớp 100% output Python bên dưới — <code>10 / 9 / 7</code>, <code>60 / O(n log n)</code>, <code>9 (S→U→V→T)</code>, và <code>n=37, i=12, l=25 / L̄=1.7500</code>.</p>
</div>

<pre><code class="language-python"># Kiểm chứng mục Thực hành (15-20 phút) — 4 bài tổng duyệt cuối trước giờ thi
import heapq
import math
from itertools import product

print("=== Practice (15-20 min) Final Pre-Exam Verification ===")

# Bài 1 (Ch 1 &amp; Ch 4): Phủ định kéo theo + mod số âm Rosen + luỹ thừa mô-đun
imp = lambda p, q: (not p) or q
neg_ok = all((not imp(p, q)) == (p and (not q)) for p, q in product([True, False], repeat=2))
m_pos = 143 % 19
m_neg = (-143) % 19
p_val = pow(2, 35, 13)
assert neg_ok and m_pos == 10 and m_neg == 9 and (m_pos + m_neg == 19) and p_val == 7
print(f"Drill 1: neg(p-&gt;q)===p&amp;~q: {neg_ok} | 143 mod 19={m_pos}, -143 mod 19={m_neg} (sum={m_pos+m_neg}) | 2^35 mod 13={p_val}")

# Bài 2 (Ch 6): Bao hàm-loại trừ trên [1, 240] chia hết cho 6 hoặc 8 + Định lý thợ
ie_240 = sum(1 for k in range(1, 241) if k % 6 == 0 or k % 8 == 0)
ie_240_f = 240 // 6 + 240 // 8 - 240 // math.lcm(6, 8)
assert ie_240 == ie_240_f == 60
print(f"Drill 2: div by 6 or 8 in [1,240] = {ie_240} (lcm=24) | f(n)=2f(n/2)+5n -&gt; a=2, b=2, d=1 =&gt; O(n log n)")

# Bài 3 (Ch 7): Dijkstra 4 đỉnh S -&gt; T
verts3 = ["S", "U", "V", "T"]
edges3 = [("S", "U", 3), ("S", "V", 8), ("U", "V", 2), ("U", "T", 9), ("V", "T", 4)]
adj3 = {v: [] for v in verts3}
for u, v, w in edges3:
    adj3[u].append((v, w))
    adj3[v].append((u, w))
dist3 = {v: math.inf for v in verts3}
dist3["S"] = 0
pq3, ord3, seen3 = [(0, "S")], [], set()
while pq3:
    d, u = heapq.heappop(pq3)
    if u in seen3:
        continue
    seen3.add(u)
    ord3.append(u)
    for v, w in adj3[u]:
        if d + w &lt; dist3[v]:
            dist3[v] = d + w
            heapq.heappush(pq3, (dist3[v], v))
assert ord3 == ["S", "U", "V", "T"] and dist3["T"] == 9
print(f"Drill 3: Dijkstra S-&gt;T = {dist3['T']} | fixed order = {ord3}")

# Bài 4 (Ch 8): Cây 3-phân đầy đủ 36 cạnh + Huffman
e4 = 36
i4, n4, l4 = e4 // 3, e4 + 1, 2 * (e4 // 3) + 1
hp4 = [(0.50, 0, "A"), (0.25, 1, "B"), (0.15, 2, "C"), (0.10, 3, "D")]
heapq.heapify(hp4)
uid4, msum4 = 4, 0.0
while len(hp4) &gt; 1:
    w1, _, a = heapq.heappop(hp4)
    w2, _, b = heapq.heappop(hp4)
    wn = round(w1 + w2, 4)
    msum4 = round(msum4 + wn, 4)
    heapq.heappush(hp4, (wn, uid4, (a, b)))
    uid4 += 1
assert (n4, i4, l4) == (37, 12, 25) and abs(msum4 - 1.75) &lt; 1e-9
print(f"Drill 4: Full 3-ary (e=36) -&gt; n={n4}, i={i4}, l={l4} | Huffman L_bar = {msum4:.4f} bits/symbol")</code></pre>
<div class="out">=== Practice (15-20 min) Final Pre-Exam Verification ===
Drill 1: neg(p-&gt;q)===p&amp;~q: True | 143 mod 19=10, -143 mod 19=9 (sum=19) | 2^35 mod 13=7
Drill 2: div by 6 or 8 in [1,240] = 60 (lcm=24) | f(n)=2f(n/2)+5n -&gt; a=2, b=2, d=1 =&gt; O(n log n)
Drill 3: Dijkstra S-&gt;T = 9 | fixed order = ['S', 'U', 'V', 'T']
Drill 4: Full 3-ary (e=36) -&gt; n=37, i=12, l=25 | Huffman L_bar = 1.7500 bits/symbol</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Course Learning Outcome (Chuẩn đầu ra CLO)</span><span class="v">8 mảng năng lực chính thức (CLO1–CLO8) được trải đều trên đề Final Exam MAD101 (≥ 6 câu/chương).</span></div>
  <div class="kv"><span class="k">Choose-TWO &amp; “None” (Chọn HAI &amp; Không phương án nào đúng)</span><span class="v">Hai kiểu câu hỏi bẫy mạnh trong FE: phải kiểm độc lập từng phương án và tin phép tính đã tự kiểm khi A–D đều sai.</span></div>
  <div class="kv"><span class="k">Rosen Binary Search (Tìm nhị phân kiểu Rosen)</span><span class="v">Bản 1-based lặp <code>while i &lt; j</code>, KHÔNG thoát sớm khi gặp <code>a<sub>m</sub> = x</code> mà tiếp tục chia đôi tới khi <code>i = j</code>.</span></div>
  <div class="kv"><span class="k">Rosen Division Algorithm (Thuật toán chia Rosen)</span><span class="v">Viết <code>a = dq + r</code> với <code>0 ≤ r &lt; d</code> kể cả khi <code>a &lt; 0</code>, bảo đảm <code>(a mod d) + (−a mod d) = d</code> khi <code>d ∤ a</code>.</span></div>
  <div class="kv"><span class="k">Master Theorem (Định lý thợ Rosen 8.3)</span><span class="v">Định mức Big-O cho <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> chỉ bằng cách so sánh <code>a</code> với <code>b<sup>d</sup></code> (3 trường hợp).</span></div>
  <div class="kv"><span class="k">Triangle-Inequality Check (Kiểm bất đẳng thức tam giác)</span><span class="v">Phép tự kiểm 10 giây cho bảng Dijkstra: trên đồ thị vô hướng đúng, mọi cạnh phải thoả <code>|d(u) − d(v)| ≤ w(u, v)</code>.</span></div>
  <div class="kv"><span class="k">End-to-End Integration Test (Kiểm thử tích hợp đầu-cuối)</span><span class="v">Tệp <code>run_all_tests.py</code> chạy toàn bộ các mô-đun và chốt chặn lỗi của <code>discrete-toolkit</code> cùng lúc trước khi bảo vệ.</span></div>
  <div class="kv"><span class="k">Programming Assignment Defense (Bảo vệ bài lập trình)</span><span class="v">Buổi vấn đáp trực tiếp trên lớp chiếm ≥ 50% điểm PA (10%), kiểm tra năng lực làm chủ 4 trụ cột LO3, LO4, LO7 và LO8.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bài Lab cuối 9.3 hợp nhất toàn bộ chiến lược từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Bài 9.1</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2</a> thành một Đề luyện tổng hợp bấm giờ 16 câu phủ đủ 8 CLO, 100% đáp số được kiểm bằng Python thư viện chuẩn.</li>
  <li>Tránh sạch 5 bẫy mất điểm nhanh nhất trong phòng thi: kiểm độc lập câu Chọn HAI và “None of the other choices is correct”, chạy Binary Search Rosen tới khi <code>i = j</code>, giữ số dư trong <code>[0, d − 1]</code>, dùng <code>lcm</code> trong Bao hàm–loại trừ, đổi <code>e → n = e + 1</code> cho cây <code>m</code>-phân, và tách bạch thứ tự chọn cạnh Prim vs Kruskal.</li>
  <li><strong>Mốc dự án cuối (Mốc 9/9)</strong> biến <code>discrete-toolkit</code> thành dự án GitHub hoàn chỉnh không phụ thuộc gói ngoài, gắn tag <code>v1.0-final</code> với ≥ 20 lệnh <code>assert</code> xanh và đầy đủ chốt chặn lỗi biên.</li>
  <li>Luôn nhớ tỷ lệ 50/50 của Programming Assignment (10%): code sạch mới mang về tối đa một nửa số điểm — tập diễn thuyết 10 phút và trả lời trôi chảy 8 câu hỏi hội đồng mới quyết định nửa điểm còn lại.</li>
  <li><strong>Bước làm ngay sau bài này:</strong> Chốt khoá bằng <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-4-quiz">Bài 9.4 — Kiểm tra tổng hợp cả môn (8 câu)</a>, sau đó vào <a href="/exam?course=MAD101&amp;kind=FE">Phòng thi MAD101</a> bấm giờ luyện liền vài đề 50 câu / 60 phút cho tới khi vững trên 40/50 câu!</li>
  <li><strong>Chặng đường tiếp theo sau MAD101:</strong> Mang trọn nền tảng này sang <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>, <a href="/academy/courses/introduction-to-databases">DBI202</a>, <a href="/academy/courses/statistics-and-probability">MAS291</a>, và đào sâu thực chiến ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview</a> cùng <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-4-quiz">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">Bài 9.4 — Kiểm tra tổng hợp cả môn MAD101 (8 câu)</span><span class="lc-sub">Chốt lại toàn bộ khoá học bằng bài quiz bấm giờ 12 phút phủ trọn 8 CLO ngay sau bài Lab 9.3.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề FE 50 câu / 60 phút</span><span class="lc-sub">Thực chiến các bộ đề thi cuối kỳ chuẩn FPTU với chiến lược 3 lượt và 5 phép tự kiểm 10 giây.</span></span>
</a>
<a class="link-card" href="/academy/courses/data-structures-and-algorithms">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Môn Academy tiếp theo — CSD201 Cấu trúc dữ liệu &amp; Giải thuật</span><span class="lc-sub">Chuyển hoá toàn bộ nền Big-O, đệ quy, đồ thị, Dijkstra, BST và MST từ MAD101 sang code cấu trúc dữ liệu thật.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">DSA Interview · 7.4 — Dijkstra &amp; Union-Find trong phỏng vấn</span><span class="lc-sub">Ứng dụng trực tiếp kiến thức Dijkstra và Kruskal Union-Find Chương 7–8 vào bài phỏng vấn OJT &amp; đi làm.</span></span>
</a>
<a class="link-card" href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Applied Cryptography · 5.2 — RSA trong hệ thống thật</span><span class="lc-sub">Khám phá cách luỹ thừa mô-đun và nghịch đảo Chương 4 bước vào RSA có padding, TLS và bảo mật thực tế.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình mở miễn phí của MIT về chứng minh, số học, đồ thị và phép đếm để mở rộng thêm sau khi qua môn.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Comprehensive course quiz (8 questions)|||9.4 — Kiểm tra tổng hợp cả môn (8 câu)",
      slug: "mad101-d9-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm kiểu PT/FE thật phủ trọn 8 CLO của cả môn MAD101: logic và lượng từ, hàm và tổng, đếm vòng lặp và Big-O, số học mô-đun, đệ quy, bao hàm–loại trừ và Định lý thợ, Euler và Dijkstra, cây m-phân, hậu tố và mã Huffman.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 9 · Comprehensive Course Quiz 9.4 · CLO1–CLO8 · Rosen Ch. 1–11 · FLM Sessions 1–60 (PT1–PT3 &amp; FE)</span>
<h2>Final check across all 8 CLOs of MAD101 before you enter the Exam Room</h2>
<p class="lead">Eight full-course PT/FE-style multiple-choice questions — exactly one question per CLO from Chapter 1 through Chapter 8 — in 12 minutes (90 seconds/question, matching real exam pressure). Apply the keyword-recognition playbooks, 3-pass pacing, and 10-second self-checks from Lessons 9.1–9.3 strictly on blank scratch paper before submitting.</p>
<div class="callout ok"><strong>Target: ≥ 7/8 (and 0 careless trap errors).</strong> This final checkpoint synthesizes every skill drilled across <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Lesson 9.1 (How to Take Progress Tests)</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2 (How to Take the Final Exam)</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">Lesson 9.3 (Comprehensive Mock Exam &amp; Final Project Defense)</a>. Remember the official FPTU pass rule (FLM sylID 13144, Decision 932/QĐ-ĐHFPT): <strong>every graded component &gt; 0</strong>, <strong>Final Exam (40%, 50 computer-graded questions / 60 minutes, ≥ 6 questions per chapter) ≥ 4.0/10</strong>, and <strong>overall course score ≥ 5.0/10</strong>. Every distractor in the 8 questions below is calibrated to a real FPTU exam mistake: confusing contrapositive with converse or flipping <code>∃y ∀x</code> vs. <code>∀x ∃y</code> (CLO1), assuming a linear function on <code>ℤ → ℤ</code> is onto like on <code>ℝ → ℝ</code> or dropping the lower term in a shifted sum (CLO2), using <code>n(n + 1)/2</code> instead of <code>n(n − 1)/2</code> or ignoring the denominator in Big-O (CLO3), using C/Java negative remainders or reducing Fermat exponents modulo <code>p</code> instead of <code>p − 1</code> (CLO4), off-by-one recursion indexing or checking only a sum invariant without feasibility (CLO5), multiplying <code>a·b</code> instead of <code>lcm(a, b)</code> or confusing Master Theorem cases (CLO6), mixing Euler with Hamilton on <code>K<sub>m,n</sub></code>/<code>W<sub>n</sub></code> or forgetting a Dijkstra relaxation step (CLO7), and dropping <code>+ 1</code> in full <code>m</code>-ary leaf counts, flipping postfix subtraction order, or failing to re-sort the Huffman pool (CLO8). Once you hit ≥ 7/8 here, jump straight into full 50-question timed drills in the <a href="/exam?course=MAD101&amp;kind=FE">MAD101 Final Exam Room</a> — and after passing MAD101, carry these foundations straight into <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a>, <a href="/academy/courses/introduction-to-databases">DBI202 (Database Systems)</a>, <a href="/academy/courses/statistics-and-probability">MAS291 (Statistics &amp; Probability)</a>, and the deep-dive tracks <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep</a>, <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography</a>, and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for Machine Learning</a>.</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>CLO1 (Logic &amp; Quantifiers):</strong> I can separate contrapositive (<code>¬q → ¬p</code>, equivalent) from converse (<code>q → p</code>), negate <code>∀x (P(x) → Q(x))</code> into <code>∃x (P(x) ∧ ¬Q(x))</code>, and spot immediately why <code>∃y ∀x</code> is strictly stronger than <code>∀x ∃y</code> (Lessons 1.3–1.7 &amp; 9.2).</li>
  <li><strong>CLO2 (Sets, Functions &amp; Summations):</strong> I always check the stated domain and codomain (<code>ℤ</code> vs. <code>ℝ</code>, <code>ℕ</code>) before claiming a function is onto, and I compute shifted summations <code>Σ<sub>k=a</sub><sup>b</sup></code> with exact term count <code>b − a + 1</code> or split <code>Σ<sub>1</sub><sup>b</sup> − Σ<sub>1</sub><sup>a−1</sup></code> (Lessons 2.3–2.6 &amp; 9.2).</li>
  <li><strong>CLO3 (Pseudocode &amp; Big-O):</strong> I can count exact iterations of triangular nested loops (checking whether the inner loop starts at <code>i</code> or <code>i + 1</code>) and simplify rational/logarithmic expressions into their tightest Big-O estimate without forgetting denominator degrees (Lessons 3.2–3.4 &amp; 9.1).</li>
  <li><strong>CLO4 (Number Theory &amp; Congruences):</strong> I compute <code>a mod d</code> with Rosen&#39;s non-negative remainder <code>0 ≤ r &lt; d</code> (verified by <code>(a mod d) + ((−a) mod d) = d</code>), run binary modular exponentiation cleanly, and verify linear congruence solutions <code>ax ≡ b (mod m)</code> by substituting back (Lessons 4.2–4.6 &amp; 9.1–9.2).</li>
  <li><strong>CLO5 (Induction &amp; Recursion):</strong> I trace 0-indexed recursive sequences step by step without off-by-one slips, and for recursively defined sets I verify BOTH the modulo invariant AND actual non-negative integer reachability (Lessons 5.2–5.5 &amp; 9.3).</li>
  <li><strong>CLO6 (Counting &amp; Master Theorem):</strong> I use <code>lcm(a, b)</code> (never <code>a·b</code>) in Inclusion–Exclusion and compare <code>a</code> against <code>b<sup>d</sup></code> in Rosen&#39;s Master Theorem <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> before picking <code>O(n<sup>d</sup>)</code>, <code>O(n<sup>d</sup> log n)</code>, or <code>O(n<sup>log<sub>b</sub> a</sup>)</code> (Lessons 6.2–6.5 &amp; 9.1).</li>
  <li><strong>CLO7–CLO8 (Graphs, Dijkstra, Trees, Postfix &amp; Huffman):</strong> I distinguish Euler (even degrees) from Hamilton (visiting every vertex), run Dijkstra with full relaxation and triangle-inequality checks <code>|d(u) − d(v)| ≤ w(u, v)</code>, convert full <code>m</code>-ary edges via <code>n = e + 1</code> and <code>i = e / m</code>, evaluate postfix left-to-right (<code>pop b</code> then <code>pop a</code> → <code>a op b</code>), and always re-sort the Huffman pool while cross-checking <code>L̄</code> with the sum of merged internal nodes (Lessons 7.2–8.6 &amp; 9.2).</li>
</ul>

<h3>Full-course 8-CLO quiz map (Q1–Q8)</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">PT1 Core · Q1–Q2</span>
    <span class="lz-t">CLO1 Logic &amp; CLO2 Functions/Sums</span>
    <span class="lz-d">Q1 tests contrapositive, conditional quantifier negation, and <code>∃y ∀x</code> order. Q2 tests injective vs. onto on <code>ℤ → ℤ</code> plus shifted summation bounds.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">PT2 Core · Q3–Q4</span>
    <span class="lz-t">CLO3 Big-O &amp; CLO4 Number Theory</span>
    <span class="lz-d">Q3 pairs triangular loop counting with tight rational/log Big-O simplification. Q4 combines Rosen negative <code>mod</code>, modular exponentiation, and linear congruences.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">PT2 Bridge · Q5–Q6</span>
    <span class="lz-t">CLO5 Recursion &amp; CLO6 Counting/Master</span>
    <span class="lz-d">Q5 tracks a 2-step recurrence and exact reachability in a recursive set. Q6 combines Inclusion–Exclusion (<code>lcm</code>) with Rosen&#39;s Master Theorem.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">PT3 Core · Q7–Q8</span>
    <span class="lz-t">CLO7 Graphs/Dijkstra &amp; CLO8 Trees/Huffman</span>
    <span class="lz-d">Q7 contrasts Euler circuits on special graphs with a full Dijkstra table. Q8 unites full <code>m</code>-ary tree counting, postfix stacks, and re-sorted Huffman coding.</span>
  </div>
</div>

<h3>Chapter 9 exam-room execution stack (Lessons 9.1–9.3)</h3>
<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Pass 1 · Scan &amp; Tag (~25% time)</span>
    <span class="lz-v">Spot English keywords (<code>contrapositive</code>, <code>ℤ → ℤ</code>, <code>mod</code>, <code>divisible by … or …</code>, <code>Euler circuit</code>, <code>full m-ary</code>) and lock in instant formula questions first without stalling.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Pass 2 · Tables &amp; Traces (~55% time)</span>
    <span class="lz-v">Work multi-step computations cleanly on scratch paper: modular squaring rows, recursive set reachability, Dijkstra relaxation rows, postfix stack states, and Huffman re-sorted merges.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Pass 3 · 10-Second Self-Checks (~20% time)</span>
    <span class="lz-v">Verify every answer before submitting: <code>(a mod d) + (−a mod d) = d</code>, substitute <code>x</code> back into <code>ax ≡ b (mod m)</code>, test small <code>n</code> on loop formulas, check <code>|d(u) − d(v)| ≤ w(u, v)</code>, check <code>i + l = e + 1</code>, and verify Huffman <code>L̄</code> via merge sum.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five cross-chapter FE traps that sink students in the final 10 minutes (illustrative examples separate from the quiz).</strong> (1) <em>Domain and shifted-index amnesia (CLO1–CLO2):</em> over <code>ℤ → ℤ</code>, <code>g(n) = 2n + 1</code> is one-to-one but NOT onto because no integer gives <code>4</code> (whereas over <code>ℝ → ℝ</code> it is bijective); similarly, <code>Σ<sub>k=3</sub><sup>6</sup> k = 3 + 4 + 5 + 6 = 18 = Σ<sub>1</sub><sup>6</sup> k − Σ<sub>1</sub><sup>2</sup> k = 21 − 3</code> — never subtract <code>k = 3</code> itself! (2) <em>C/Java remainder vs. Rosen remainder &amp; Fermat exponent mod <code>p</code> (CLO4):</em> under Rosen 4.1, <code>(−17) mod 5 = 3</code> because <code>−17 = 5·(−4) + 3</code> (check: <code>(17 mod 5) + (−17 mod 5) = 2 + 3 = 5</code>), NOT Java&#39;s <code>−2</code>; and Fermat&#39;s Little Theorem reduces exponents modulo <code>p − 1</code>, never modulo <code>p</code>. (3) <em>Product instead of <code>lcm</code> in Inclusion–Exclusion (CLO6):</em> integers in <code>1..24</code> divisible by <code>4</code> or <code>6</code> equal <code>24/4 + 24/6 − 24/lcm(4, 6) = 6 + 4 − 2 = 8</code>, NOT <code>6 + 4 − 24/24 = 9</code>. (4) <em>Mixing Euler and Hamilton conditions on special graphs (CLO7):</em> <code>K<sub>2,4</sub></code> has all even degrees (<code>4</code> and <code>2</code>) so it HAS an Euler circuit, yet has NO Hamilton circuit because <code>2 ≠ 4</code>; conversely, wheel <code>W<sub>6</sub></code> has <code>6</code> rim vertices of odd degree <code>3</code> so it has NO Euler circuit even though <code>6</code> is even. (5) <em>Dropping <code>+ 1</code> in trees, flipping postfix pops, or skipping Huffman re-sorts (CLO8):</em> a full <code>3</code>-ary tree with <code>15</code> edges has <code>n = 16</code> vertices, <code>i = 15 / 3 = 5</code> internal vertices, and <code>l = 2·5 + 1 = 11</code> leaves (never <code>15 − 5 = 10</code>); postfix <code>9 4 −</code> pops <code>b = 4</code> then <code>a = 9</code> giving <code>9 − 4 = 5</code> (never <code>4 − 9 = −5</code>); and in Huffman coding every newly merged weight MUST be inserted back into sorted order before choosing the next pair. Run your 10-second self-check on every question before locking in your answer.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.3 — Comprehensive Mock Exam (16 Questions) &amp; Final Project Defense</span><span class="lc-sub">Score below 7/8? Revisit the 16-question full-course mock FE with 3-tier hints, Python verifiers, and the discrete-toolkit defense checklist before retaking.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.2 — How to Take the MAD101 Final Exam (50 Questions / 60 Minutes)</span><span class="lc-sub">Review the 3-pass pacing plan, the 5 ten-second self-checks, and the 7 most-confused concept pairs on real FPTU Final Exams.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Full 50-Question Final Exam (FE) Drills</span><span class="lc-sub">Scored ≥ 7/8 here? Move straight into authentic 50-question / 60-minute computer-graded Final Exam sets covering every chapter.</span></span>
</a>
<a class="link-card" href="/academy/courses/data-structures-and-algorithms">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Next Academy Course: CSD201 — Data Structures &amp; Algorithms</span><span class="lc-sub">Turn your MAD101 Big-O, recursion, graphs, BSTs, heaps, and MST theory straight into Java/C++ data-structure implementations next semester.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — 0.1 Big-O You Can Actually Reason With</span><span class="lc-sub">Bridge MAD101 complexity, graphs, and trees directly into technical coding interviews for your upcoming OJT and backend engineering roles.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MIT OpenCourseWare — 6.042J Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering logic, induction, number theory, counting, graphs, and trees alongside Kenneth Rosen.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 9 · Kiểm tra tổng hợp 9.4 · CLO1–CLO8 · Rosen Chương 1–11 · FLM Buổi 1–60 (PT1–PT3 &amp; FE)</span>
<h2>Chốt kiểm tra toàn bộ 8 CLO của cả môn MAD101 trước khi bước vào Phòng thi</h2>
<p class="lead">Tám câu trắc nghiệm chuẩn đề PT/FE thật — đúng mỗi CLO một câu trải đều từ Chương 1 đến Chương 8 — trong 12 phút (90 giây/câu, sát nhịp phòng thi thật). Hãy vận dụng trọn bộ quy trình nhận diện từ khoá tiếng Anh, chiến lược 3 lượt và 5 phép tự kiểm 10 giây từ Bài 9.1–9.3 hoàn toàn trên giấy nháp trước khi bấm nộp bài.</p>
<div class="callout ok"><strong>Mục tiêu: đạt ≥ 7/8 câu (và 0 lỗi sập bẫy ngớ ngẩn).</strong> Bài kiểm tra cuối khoá này tổng hợp mọi kỹ năng bạn đã luyện ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Bài 9.1 (Cách làm bài Progress Test)</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2 (Cách làm bài thi cuối kỳ FE)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">Bài 9.3 (Đề luyện tổng hợp &amp; Bảo vệ Mốc dự án cuối)</a>. Ghi nhớ quy chế qua môn chính thức tại FPTU (FLM sylID 13144, Quyết định 932/QĐ-ĐHFPT): <strong>mọi cột điểm thành phần &gt; 0</strong>, <strong>Final Exam (40%, 50 câu chấm máy / 60 phút, ≥ 6 câu mỗi chương) đạt ≥ 4.0/10</strong>, và <strong>điểm tổng kết ≥ 5.0/10</strong>. Mọi phương án nhiễu trong 8 câu dưới đây đều mô phỏng đúng lỗi hay mất điểm trong phòng thi FPTU: nhầm phản đảo với mệnh đề đảo hoặc đảo thứ tự <code>∃y ∀x</code> và <code>∀x ∃y</code> (CLO1), tưởng hàm bậc nhất trên <code>ℤ → ℤ</code> toàn ánh như trên <code>ℝ → ℝ</code> hoặc trừ lố cận dưới của tổng dịch chuyển (CLO2), dùng nhầm <code>n(n + 1)/2</code> thay vì <code>n(n − 1)/2</code> hay quên chia bậc mẫu số khi lấy Big-O (CLO3), tính số dư âm kiểu C/Java hoặc rút gọn số mũ Fermat theo <code>p</code> thay vì <code>p − 1</code> (CLO4), lệch 1 chỉ số đệ quy hay chỉ kiểm bất biến tổng mà quên kiểm nghiệm nguyên không âm (CLO5), lấy tích <code>a·b</code> thay vì <code>lcm(a, b)</code> hay nhầm nhánh Định lý thợ (CLO6), lẫn điều kiện Euler với Hamilton trên <code>K<sub>m,n</sub></code>/<code>W<sub>n</sub></code> hay quên bước cập nhật nhãn Dijkstra (CLO7), và đánh rơi <code>+ 1</code> ở cây <code>m</code>-phân đầy đủ, đảo thứ tự trừ ngăn xếp hậu tố, hoặc quên sắp xếp lại danh sách Huffman (CLO8). Đạt ≥ 7/8 câu tại đây, bạn sẵn sàng bước thẳng vào luyện đề 50 câu bấm giờ tại <a href="/exam?course=MAD101&amp;kind=FE">Phòng thi Final Exam MAD101</a> — và sau khi qua MAD101, hãy mang trọn bộ nền tảng này sang <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a>, <a href="/academy/courses/introduction-to-databases">DBI202 (Cơ sở dữ liệu)</a>, <a href="/academy/courses/statistics-and-probability">MAS291 (Xác suất &amp; Thống kê)</a>, cùng các khoá thực chiến <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep</a>, <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography</a> và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for Machine Learning</a>.</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>CLO1 (Logic &amp; Lượng từ):</strong> Tôi làm được việc phân biệt phản đảo (<code>¬q → ¬p</code>, tương đương) với mệnh đề đảo (<code>q → p</code>), phủ định chuẩn <code>∀x (P(x) → Q(x))</code> thành <code>∃x (P(x) ∧ ¬Q(x))</code>, và nhận ra ngay vì sao <code>∃y ∀x</code> mạnh hơn hẳn <code>∀x ∃y</code> (Bài 1.3–1.7 &amp; 9.2).</li>
  <li><strong>CLO2 (Tập hợp, Hàm &amp; Tổng):</strong> Tôi luôn kiểm tra miền xác định và đối miền đề cho (<code>ℤ</code> vs. <code>ℝ</code>, <code>ℕ</code>) trước khi kết luận toàn ánh, và tính tổng dịch cận <code>Σ<sub>k=a</sub><sup>b</sup></code> đúng số hạng <code>b − a + 1</code> hoặc tách <code>Σ<sub>1</sub><sup>b</sup> − Σ<sub>1</sub><sup>a−1</sup></code> (Bài 2.3–2.6 &amp; 9.2).</li>
  <li><strong>CLO3 (Mã giả &amp; Big-O):</strong> Tôi làm được việc đếm chính xác số lượt lặp của vòng lặp lồng tam giác (soi kỹ cận trong bắt đầu từ <code>i</code> hay <code>i + 1</code>) và rút gọn phân thức chứa logarit về ước lượng Big-O chặt nhất mà không bỏ quên bậc mẫu số (Bài 3.2–3.4 &amp; 9.1).</li>
  <li><strong>CLO4 (Số học &amp; Đồng dư):</strong> Tôi tính <code>a mod d</code> theo đúng quy ước dư không âm của Rosen <code>0 ≤ r &lt; d</code> (tự kiểm bằng <code>(a mod d) + ((−a) mod d) = d</code>), chạy bảng luỹ thừa mô-đun nhanh gọn, và luôn thay ngược nghiệm <code>x</code> vào <code>ax ≡ b (mod m)</code> để kiểm (Bài 4.2–4.6 &amp; 9.1–9.2).</li>
  <li><strong>CLO5 (Quy nạp &amp; Đệ quy):</strong> Tôi tính tuần tự dãy đệ quy đánh chỉ số từ <code>0</code> không bị lệch bước, và với tập định nghĩa đệ quy tôi kiểm CẢ bất biến mô-đun LẪN khả năng biểu diễn bằng số bước nguyên không âm (Bài 5.2–5.5 &amp; 9.3).</li>
  <li><strong>CLO6 (Phép đếm &amp; Định lý thợ):</strong> Tôi dùng <code>lcm(a, b)</code> (tuyệt đối không lấy <code>a·b</code>) trong bao hàm–loại trừ và so đúng <code>a</code> với <code>b<sup>d</sup></code> trong Định lý thợ Rosen <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> trước khi chọn <code>O(n<sup>d</sup>)</code>, <code>O(n<sup>d</sup> log n)</code> hay <code>O(n<sup>log<sub>b</sub> a</sup>)</code> (Bài 6.2–6.5 &amp; 9.1).</li>
  <li><strong>CLO7–CLO8 (Đồ thị, Dijkstra, Cây, Hậu tố &amp; Huffman):</strong> Tôi tách bạch điều kiện Euler (mọi bậc chẵn) với Hamilton (thăm mọi đỉnh), chạy Dijkstra đủ bước cập nhật kèm tự kiểm bất đẳng thức tam giác <code>|d(u) − d(v)| ≤ w(u, v)</code>, đổi số cạnh cây <code>m</code>-phân đầy đủ qua <code>n = e + 1</code> và <code>i = e / m</code>, tính hậu tố trái → phải (<code>pop b</code> rồi <code>pop a</code> → <code>a op b</code>), và luôn sắp xếp lại danh sách Huffman kèm đối chiếu <code>L̄</code> bằng tổng các nút ghép trong (Bài 7.2–8.6 &amp; 9.2).</li>
</ul>

<h3>Bản đồ 8 CLO trong đề kiểm tra (Câu 1–8)</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Mảng PT1 · Câu 1–2</span>
    <span class="lz-t">CLO1 Logic &amp; CLO2 Hàm/Tổng</span>
    <span class="lz-d">Câu 1 kiểm phản đảo, phủ định lượng từ kéo theo và thứ tự <code>∃y ∀x</code>. Câu 2 kiểm đơn/toàn ánh trên <code>ℤ → ℤ</code> cùng tổng dịch chuyển cận dưới.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Mảng PT2 · Câu 3–4</span>
    <span class="lz-t">CLO3 Big-O &amp; CLO4 Số học</span>
    <span class="lz-d">Câu 3 ghép đếm vòng lặp tam giác với ước lượng Big-O chặt của phân thức/log. Câu 4 gộp <code>mod</code> số âm Rosen, luỹ thừa mô-đun và đồng dư tuyến tính.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Cầu nối PT2 · Câu 5–6</span>
    <span class="lz-t">CLO5 Đệ quy &amp; CLO6 Đếm/Thợ</span>
    <span class="lz-d">Câu 5 theo vết dãy đệ quy 2 bước và điều kiện thuộc tập đệ quy. Câu 6 kết hợp bao hàm–loại trừ (<code>lcm</code>) với Định lý thợ của Rosen.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Mảng PT3 · Câu 7–8</span>
    <span class="lz-t">CLO7 Đồ thị/Dijkstra &amp; CLO8 Cây/Huffman</span>
    <span class="lz-d">Câu 7 đối chiếu chu trình Euler trên đồ thị đặc biệt với bảng chạy tay Dijkstra. Câu 8 hợp nhất đếm cây <code>m</code>-phân đầy đủ, ngăn xếp hậu tố và mã Huffman.</span>
  </div>
</div>

<h3>Quy trình 3 tầng xử lý phòng thi Chương 9 (Bài 9.1–9.3)</h3>
<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Lượt 1 · Đọc từ khoá &amp; ăn điểm nhanh (~25% giờ)</span>
    <span class="lz-v">Bắt ngay từ khoá tiếng Anh (<code>contrapositive</code>, <code>ℤ → ℤ</code>, <code>mod</code>, <code>divisible by … or …</code>, <code>Euler circuit</code>, <code>full m-ary</code>) và chốt các câu áp công thức trực tiếp, không dừng lại sa lầy.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Lượt 2 · Kẻ bảng &amp; chạy tay cẩn thận (~55% giờ)</span>
    <span class="lz-v">Trình bày gọn từng bước trên giấy nháp: bảng bình phương liên tiếp, kiểm cặp thuộc tập đệ quy, bảng cập nhật nhãn Dijkstra, trạng thái ngăn xếp hậu tố và danh sách Huffman sắp lại sau mỗi lần ghép.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Lượt 3 · Tự kiểm 10 giây trước khi nộp (~20% giờ)</span>
    <span class="lz-v">Soát ngược mọi con số: <code>(a mod d) + (−a mod d) = d</code>, thay ngược <code>x</code> vào <code>ax ≡ b (mod m)</code>, thử <code>n</code> nhỏ cho công thức vòng lặp, kiểm <code>|d(u) − d(v)| ≤ w(u, v)</code>, kiểm <code>i + l = e + 1</code> và kiểm Huffman <code>L̄</code> bằng tổng nút ghép.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm lỗi liên chương hay kéo tụt điểm trong 10 phút cuối phòng thi FE (ví dụ minh hoạ riêng, tách biệt hoàn toàn với 8 câu quiz).</strong> (1) <em>Quên nhìn miền xác định và trừ lố cận tổng (CLO1–CLO2):</em> trên <code>ℤ → ℤ</code>, hàm <code>g(n) = 2n + 1</code> là đơn ánh nhưng KHÔNG toàn ánh vì không có số nguyên nào cho ra <code>4</code> (trong khi trên <code>ℝ → ℝ</code> lại là song ánh); tương tự, <code>Σ<sub>k=3</sub><sup>6</sup> k = 3 + 4 + 5 + 6 = 18 = Σ<sub>1</sub><sup>6</sup> k − Σ<sub>1</sub><sup>2</sup> k = 21 − 3</code> — tuyệt đối không trừ luôn số hạng <code>k = 3</code>! (2) <em>Dư âm kiểu C/Java và rút gọn số mũ Fermat theo <code>p</code> (CLO4):</em> theo Rosen 4.1, <code>(−17) mod 5 = 3</code> vì <code>−17 = 5·(−4) + 3</code> (tự kiểm: <code>(17 mod 5) + (−17 mod 5) = 2 + 3 = 5</code>), KHÔNG phải <code>−2</code> như Java; và Fermat nhỏ rút gọn số mũ theo <code>p − 1</code>, không bao giờ theo <code>p</code>. (3) <em>Nhân <code>a·b</code> thay vì lấy <code>lcm(a, b)</code> trong bao hàm–loại trừ (CLO6):</em> số chia hết cho <code>4</code> hoặc <code>6</code> trong <code>1..24</code> là <code>24/4 + 24/6 − 24/lcm(4, 6) = 6 + 4 − 2 = 8</code>, KHÔNG phải <code>6 + 4 − 24/24 = 9</code>. (4) <em>Lẫn điều kiện Euler với Hamilton trên đồ thị đặc biệt (CLO7):</em> <code>K<sub>2,4</sub></code> có mọi đỉnh bậc chẵn (<code>4</code> và <code>2</code>) nên CÓ chu trình Euler, nhưng KHÔNG có chu trình Hamilton vì <code>2 ≠ 4</code>; ngược lại, bánh xe <code>W<sub>6</sub></code> có <code>6</code> đỉnh vành bậc <code>3</code> lẻ nên KHÔNG có chu trình Euler dù chỉ số <code>6</code> là số chẵn. (5) <em>Đánh rơi <code>+ 1</code> ở cây, đảo thứ tự pop hậu tố, hay quên sắp lại Huffman (CLO8):</em> cây <code>3</code>-phân đầy đủ có <code>15</code> cạnh thì có <code>n = 16</code> đỉnh, <code>i = 15 / 3 = 5</code> đỉnh trong và <code>l = 2·5 + 1 = 11</code> lá (không phải <code>15 − 5 = 10</code>); hậu tố <code>9 4 −</code> pop <code>b = 4</code> rồi <code>a = 9</code> ra <code>9 − 4 = 5</code> (không phải <code>4 − 9 = −5</code>); và trong mã Huffman mỗi nút vừa ghép BẮT BUỘC phải đưa trở lại đúng vị trí tăng dần trước khi chọn cặp nhỏ nhất kế tiếp. Dừng 10 giây tự kiểm từng ý trước khi chốt đáp án.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 9.3 — Đề luyện tổng hợp 16 câu &amp; Bảo vệ Mốc dự án cuối</span><span class="lc-sub">Làm dưới 7/8 câu? Ôn lại đề luyện tổng hợp 16 câu chuẩn FE có gợi ý 3 bậc, chương trình Python kiểm và bộ câu hỏi bảo vệ discrete-toolkit trước khi thi lại.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Bài 9.2 — Cách làm bài thi cuối kỳ MAD101 (50 câu / 60 phút)</span><span class="lc-sub">Xem lại chiến lược chia 3 lượt ~70 giây/câu, 5 phép tự kiểm 10 giây và bảng 7 cặp khái niệm hay nhầm nhất trên đề FE FPTU.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề Final Exam (FE) đủ 50 câu</span><span class="lc-sub">Đạt ≥ 7/8 ở đây rồi? Bước thẳng vào luyện bộ đề cuối kỳ thật 50 câu / 60 phút chấm máy phủ trọn mọi chương.</span></span>
</a>
<a class="link-card" href="/academy/courses/data-structures-and-algorithms">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Môn Academy tiếp theo: CSD201 — Cấu trúc dữ liệu &amp; Giải thuật</span><span class="lc-sub">Chuyển thẳng Big-O, đệ quy, đồ thị, BST, heap và MST từ MAD101 sang cài đặt cấu trúc dữ liệu thật bằng Java/C++ ở kỳ tiếp theo.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">💼</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Coding Interview Prep — 0.1 Big-O dùng được để suy luận</span><span class="lc-sub">Nối thẳng độ phức tạp, đồ thị và cây của MAD101 vào kỹ năng giải đề phỏng vấn thuật toán cho kỳ OJT và vị trí backend.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MIT OpenCourseWare — 6.042J Toán cho Khoa học Máy tính</span><span class="lc-sub">Bộ giáo trình và bài tập miễn phí của MIT phủ logic, quy nạp, số học, đếm, đồ thị và cây để đọc song song cùng sách Kenneth Rosen.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "[CLO1 · Logic & Quantifiers] Let p and q be propositions, and consider three statements: (i) The contrapositive of p → ¬q is q → ¬p. (ii) The negation of ∀x (P(x) → Q(x)) is ∃x (P(x) ∧ ¬Q(x)). (iii) Over the domain of all integers ℤ, the statement ∃y ∀x (x + y = 0) is true. Which of these statements are TRUE?|||[CLO1 · Logic & Lượng từ] Cho p và q là các mệnh đề, xét ba phát biểu: (i) Mệnh đề phản đảo (contrapositive) của p → ¬q là q → ¬p. (ii) Phủ định của ∀x (P(x) → Q(x)) là ∃x (P(x) ∧ ¬Q(x)). (iii) Trên miền toàn bộ số nguyên ℤ, phát biểu ∃y ∀x (x + y = 0) là đúng. Những phát biểu nào ĐÚNG?",
            "options": [
              "Only (i) and (iii)|||Chỉ (i) và (iii)",
              "Only (i) and (ii)|||Chỉ (i) và (ii)",
              "Only (ii) and (iii)|||Chỉ (ii) và (iii)",
              "All three: (i), (ii), and (iii)|||Cả ba: (i), (ii) và (iii)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (Only (i) and (ii)). For (i), the contrapositive of A → B is ¬B → ¬A (Rosen 1.1); substituting A = p and B = ¬q gives ¬(¬q) → ¬p, which simplifies by double negation to q → ¬p (both p → ¬q and q → ¬p are false ONLY when p = T and q = T, so they are logically equivalent). For (ii), by De Morgan's law for quantifiers and ¬(A → B) ≡ A ∧ ¬B (Rosen 1.3–1.4): ¬∀x (P(x) → Q(x)) ≡ ∃x ¬(P(x) → Q(x)) ≡ ∃x (P(x) ∧ ¬Q(x)) — TRUE. For (iii), quantifier order matters (Rosen 1.5): ∃y ∀x (x + y = 0) claims there is ONE single fixed integer y that cancels EVERY integer x at once (impossible: if y = c works for x = 0 then c = 0, which fails for x = 1 because 1 + 0 ≠ 0), so (iii) is FALSE (the true statement is the reversed order ∀x ∃y (x + y = 0), where y = −x may depend on x). Option D falls for the classic nested-quantifier order trap by accepting (iii); option C wrongly rejects (i) by confusing contrapositive with converse (¬q → p) and accepts (iii); option A rejects the standard conditional negation in (ii) and accepts (iii).|||B đúng (Chỉ (i) và (ii)). Với (i), mệnh đề phản đảo của A → B là ¬B → ¬A (Rosen 1.1); thay A = p và B = ¬q ta được ¬(¬q) → ¬p, rút gọn phủ định kép thành q → ¬p (cả p → ¬q lẫn q → ¬p đều CHỈ sai khi p = T và q = T nên tương đương logic). Với (ii), áp dụng luật De Morgan cho lượng từ và ¬(A → B) ≡ A ∧ ¬B (Rosen 1.3–1.4): ¬∀x (P(x) → Q(x)) ≡ ∃x ¬(P(x) → Q(x)) ≡ ∃x (P(x) ∧ ¬Q(x)) — ĐÚNG. Với (iii), thứ tự lượng từ quyết định nghĩa (Rosen 1.5): ∃y ∀x (x + y = 0) khẳng định có MỘT số nguyên y cố định triệt tiêu MỌI số nguyên x cùng lúc (vô lý: nếu y = c đúng với x = 0 thì c = 0, nhưng thay x = 1 ta có 1 + 0 ≠ 0), nên (iii) SAI (mệnh đề đúng phải đảo thứ tự thành ∀x ∃y (x + y = 0), khi đó y = −x được chọn tuỳ theo x). Phương án D sập bẫy đảo thứ tự lượng từ lồng nhau khi chọn cả (iii); phương án C loại nhầm (i) vì nhầm phản đảo với mệnh đề đảo (¬q → p) đồng thời chọn (iii); phương án A bỏ nhầm quy tắc phủ định kéo theo ở (ii) và chọn (iii)."
          },
          {
            "question": "[CLO2 · Functions & Summations] (i) Consider the function f: ℤ → ℤ defined by f(n) = 3n − 2. Which property describes f? (ii) Compute the shifted summation Σ(k = 4 to 12) (2k + 1).|||[CLO2 · Hàm số & Tổng] (i) Xét hàm f: ℤ → ℤ xác định bởi f(n) = 3n − 2. Tính chất nào mô tả đúng hàm f? (ii) Tính tổng có cận dưới dịch chuyển Σ(k = 4 đến 12) (2k + 1).",
            "options": [
              "Both one-to-one and onto (bijective); sum = 153|||Vừa đơn ánh vừa toàn ánh (song ánh); tổng = 153",
              "One-to-one but not onto; sum = 144|||Đơn ánh nhưng không toàn ánh; tổng = 144",
              "Both one-to-one and onto (bijective); sum = 168|||Vừa đơn ánh vừa toàn ánh (song ánh); tổng = 168",
              "One-to-one but not onto; sum = 153|||Đơn ánh nhưng không toàn ánh; tổng = 153"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (One-to-one but not onto; sum = 153). For (i), check both properties on the integer domain and codomain ℤ (Rosen 2.3): if f(a) = f(b), then 3a − 2 = 3b − 2 ⇒ 3a = 3b ⇒ a = b, so f is one-to-one (injective). However, to test onto (surjective), set 3n − 2 = 0 ⇒ n = 2/3 ∉ ℤ, so 0 ∈ ℤ has no preimage in ℤ (only integers ≡ 1 mod 3 are hit); thus f is NOT onto ℤ! For (ii), Σ(k = 4 to 12) (2k + 1) is an arithmetic series with 12 − 4 + 1 = 9 terms, first term 2(4) + 1 = 9, and last term 2(12) + 1 = 25, giving sum = 9 · (9 + 25) / 2 = 9 · 17 = 153. Quick self-check via index splitting (Rosen 2.4): Σ(1 to 12) (2k + 1) − Σ(1 to 3) (2k + 1) = (12·13 + 12) − (3 + 5 + 7) = 168 − 15 = 153. Option A falls for the classic ℤ vs. ℝ domain trap (f(x) = 3x − 2 IS bijective on ℝ → ℝ, NOT on ℤ → ℤ); option B makes the off-by-one shift mistake of subtracting Σ(1 to 4) = 24 instead of Σ(1 to 3) = 15, accidentally dropping the k = 4 term (168 − 24 = 144); option C falls for BOTH the ℝ trap and summing from k = 1 instead of k = 4 (168).|||D đúng (Đơn ánh nhưng không toàn ánh; tổng = 153). Với (i), kiểm tra kỹ trên miền và đối miền số nguyên ℤ (Rosen 2.3): nếu f(a) = f(b) thì 3a − 2 = 3b − 2 ⇒ 3a = 3b ⇒ a = b, nên f là đơn ánh (one-to-one). Tuy nhiên, để kiểm toàn ánh (onto), giải 3n − 2 = 0 ⇒ n = 2/3 ∉ ℤ, tức 0 ∈ ℤ không có tạo ảnh nguyên (chỉ các số nguyên ≡ 1 mod 3 mới được trúng), nên f KHÔNG toàn ánh trên ℤ! Với (ii), Σ(k = 4 đến 12) (2k + 1) là cấp số cộng có 12 − 4 + 1 = 9 số hạng, số đầu 2(4) + 1 = 9 và số cuối 2(12) + 1 = 25, nên tổng = 9 · (9 + 25) / 2 = 9 · 17 = 153. Tự kiểm nhanh bằng tách cận (Rosen 2.4): Σ(1 đến 12) (2k + 1) − Σ(1 đến 3) (2k + 1) = (12·13 + 12) − (3 + 5 + 7) = 168 − 15 = 153. Phương án A sập bẫy miền ℤ với ℝ (f(x) = 3x − 2 là song ánh trên ℝ → ℝ, nhưng KHÔNG toàn ánh trên ℤ → ℤ); phương án B sai lệch 1 ở cận dưới khi trừ nhầm Σ(1 đến 4) = 24 thay vì Σ(1 đến 3) = 15, bỏ mất số hạng k = 4 (168 − 24 = 144); phương án C dính CẢ bẫy ℝ lẫn quên cận dưới k = 4 (tính từ k = 1 ra 168)."
          },
          {
            "question": "[CLO3 · Algorithms & Big-O] (i) In the Rosen pseudocode segment below, how many times is the statement s := s + 1 executed when n = 10?   s := 0;   for i := 1 to n   for j := i + 1 to n   s := s + 1   (ii) What is the best Big-O estimate for f(x) = (4x³ + 5x log₂ x) / (x + 2) + (log₂ x)⁵?|||[CLO3 · Thuật toán & Big-O] (i) Trong đoạn mã giả kiểu Rosen sau, câu lệnh s := s + 1 được thực thi bao nhiêu lần khi n = 10?   s := 0;   for i := 1 to n   for j := i + 1 to n   s := s + 1   (ii) Đâu là ước lượng Big-O tốt nhất (chặt nhất) cho hàm f(x) = (4x³ + 5x log₂ x) / (x + 2) + (log₂ x)⁵?",
            "options": [
              "45 times; best Big-O estimate is O(x²)|||45 lần; ước lượng Big-O tốt nhất là O(x²)",
              "55 times; best Big-O estimate is O(x²)|||55 lần; ước lượng Big-O tốt nhất là O(x²)",
              "45 times; best Big-O estimate is O(x³)|||45 lần; ước lượng Big-O tốt nhất là O(x³)",
              "55 times; best Big-O estimate is O(x² log₂ x)|||55 lần; ước lượng Big-O tốt nhất là O(x² log₂ x)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (45 times; O(x²)). For (i), because the inner loop starts at j = i + 1 (strictly greater than i), each outer iteration i runs n − i times: for n = 10, that is 9 + 8 + 7 + … + 1 + 0 = n(n − 1) / 2 = 10 · 9 / 2 = 45 (equivalently C(10, 2) = 45 pairs with 1 ≤ i < j ≤ 10). Quick 10-second self-check on n = 3: pairs (1,2), (1,3), (2,3) → 3 = 3·2/2! For (ii), apply the growth-order hierarchy (Rosen 3.2): in the rational term, dividing numerator and denominator by x yields (4x² + 5 log₂ x) / (1 + 2/x), which is Θ(x²) because log₂ x is O(x²). Meanwhile, every power of a logarithm (log₂ x)⁵ grows strictly slower than ANY positive power of x (and certainly slower than x²), so by the sum rule f(x) is O(max(x², (log₂ x)⁵)) = O(x²). Option B forgets that j starts at i + 1 rather than i, using n(n + 1)/2 = 55; option C reads the numerator degree x³ without dividing by the denominator x, overestimating as O(x³); option D makes BOTH the n(n + 1)/2 mistake and wrongly multiplies x² by log₂ x instead of taking the dominant term in the sum.|||A đúng (45 lần; O(x²)). Với (i), vì vòng lặp trong bắt đầu từ j = i + 1 (lớn hơn hẳn i), mỗi vòng ngoài i chạy đúng n − i lần: với n = 10 ta có 9 + 8 + 7 + … + 1 + 0 = n(n − 1) / 2 = 10 · 9 / 2 = 45 lần (cũng chính là C(10, 2) = 45 cặp chỉ số 1 ≤ i < j ≤ 10). Tự kiểm 10 giây với n = 3: có 3 cặp (1,2), (1,3), (2,3) = 3·2/2! Với (ii), áp dụng bảng thứ tự tăng (Rosen 3.2): chia cả tử và mẫu của phân thức cho x ta được (4x² + 5 log₂ x) / (1 + 2/x), có bậc Θ(x²) vì log₂ x là O(x²). Trong khi đó, mọi luỹ thừa của logarit (log₂ x)⁵ đều tăng chậm hơn bất kỳ luỹ thừa dương nào của x (nên dĩ nhiên là O(x²)); theo quy tắc tổng, f(x) là O(max(x², (log₂ x)⁵)) = O(x²). Phương án B quên rằng j chạy từ i + 1 chứ không phải i nên dùng nhầm n(n + 1)/2 = 55; phương án C chỉ nhìn tử số bậc x³ mà quên chia cho mẫu số x nên ước lượng thừa thành O(x³); phương án D vừa sai n(n + 1)/2 vừa nhân nhầm thêm log₂ x vào x² thay vì chọn hạng tử trội của phép cộng."
          },
          {
            "question": "[CLO4 · Number Theory & Congruences] Under Rosen's division convention (0 ≤ r < d): (i) Let a = 149 mod 23 and b = (−149) mod 23; compute a − b. (ii) Compute 2²⁹ mod 13. (iii) Find the unique solution x ∈ {0, 1, …, 14} to the linear congruence 4x ≡ 7 (mod 15).|||[CLO4 · Số học & Đồng dư] Theo quy ước phép chia của Rosen (0 ≤ r < d): (i) Đặt a = 149 mod 23 và b = (−149) mod 23; tính a − b. (ii) Tính 2²⁹ mod 13. (iii) Tìm nghiệm duy nhất x ∈ {0, 1, …, 14} của phương trình đồng dư tuyến tính 4x ≡ 7 (mod 15).",
            "options": [
              "a − b = 22; 2²⁹ mod 13 = 6; x = 13|||a − b = 22; 2²⁹ mod 13 = 6; x = 13",
              "a − b = −1; 2²⁹ mod 13 = 8; x = 13|||a − b = −1; 2²⁹ mod 13 = 8; x = 13",
              "a − b = −1; 2²⁹ mod 13 = 6; x = 13|||a − b = −1; 2²⁹ mod 13 = 6; x = 13",
              "a − b = 1; 2²⁹ mod 13 = 6; x = 4|||a − b = 1; 2²⁹ mod 13 = 6; x = 4"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (a − b = −1; 2²⁹ mod 13 = 6; x = 13). For (i), 149 = 23 · 6 + 11 ⇒ a = 11; for negative −149, Rosen 4.1 requires 0 ≤ r < 23, so −149 = 23 · (−7) + 12 ⇒ b = 12 (10-second check: a + b = 11 + 12 = 23 = d!), hence a − b = 11 − 12 = −1. For (ii), write 29 = 16 + 8 + 4 + 1 (11101₂) and square modulo 13 (Rosen 4.2): 2¹ ≡ 2, 2² ≡ 4, 2⁴ ≡ 16 ≡ 3, 2⁸ ≡ 9, 2¹⁶ ≡ 81 ≡ 3 (mod 13), so 2²⁹ ≡ 2 · 3 · 9 · 3 = 162 = 12 · 13 + 6 ≡ 6 (mod 13) (quick check via Fermat's Little Theorem: 2¹² ≡ 1 mod 13 and 29 = 2·12 + 5 ⇒ 2²⁹ ≡ 2⁵ = 32 ≡ 6 mod 13). For (iii), since gcd(4, 15) = 1 and 4 · 4 = 16 ≡ 1 (mod 15), the modular inverse of 4 mod 15 is 4; multiplying both sides by 4 gives x ≡ 4 · 7 = 28 ≡ 13 (mod 15) (substitute back to check: 4 · 13 = 52 = 3 · 15 + 7 ≡ 7 mod 15!). Option A falls for the C/Java negative-modulo trap ((−149) % 23 = −11 ⇒ 11 − (−11) = 22); option B wrongly reduces the exponent 29 modulo p = 13 (29 mod 13 = 3 ⇒ 2³ = 8) instead of modulo p − 1 = 12; option D flips b − a = 1 and stops at the modular inverse 4⁻¹ = 4 without multiplying by 7.|||C đúng (a − b = −1; 2²⁹ mod 13 = 6; x = 13). Với (i), 149 = 23 · 6 + 11 ⇒ a = 11; với số âm −149, Rosen 4.1 bắt buộc 0 ≤ r < 23 nên −149 = 23 · (−7) + 12 ⇒ b = 12 (tự kiểm 10 giây: a + b = 11 + 12 = 23 = d!), suy ra a − b = 11 − 12 = −1. Với (ii), tách 29 = 16 + 8 + 4 + 1 (11101₂) và bình phương liên tiếp mod 13 (Rosen 4.2): 2¹ ≡ 2, 2² ≡ 4, 2⁴ ≡ 16 ≡ 3, 2⁸ ≡ 9, 2¹⁶ ≡ 81 ≡ 3 (mod 13), nên 2²⁹ ≡ 2 · 3 · 9 · 3 = 162 = 12 · 13 + 6 ≡ 6 (mod 13) (kiểm nhanh bằng Fermat nhỏ: 2¹² ≡ 1 mod 13 và 29 = 2·12 + 5 ⇒ 2²⁹ ≡ 2⁵ = 32 ≡ 6 mod 13). Với (iii), vì gcd(4, 15) = 1 và 4 · 4 = 16 ≡ 1 (mod 15), nghịch đảo mô-đun của 4 mod 15 là 4; nhân hai vế với 4 được x ≡ 4 · 7 = 28 ≡ 13 (mod 15) (thay ngược kiểm lại: 4 · 13 = 52 = 3 · 15 + 7 ≡ 7 mod 15!). Phương án A sập bẫy số dư âm của C/Java ((−149) % 23 = −11 ⇒ 11 − (−11) = 22); phương án B rút gọn nhầm số mũ 29 theo p = 13 (29 mod 13 = 3 ⇒ 2³ = 8) thay vì theo p − 1 = 12; phương án D vừa đảo dấu thành b − a = 1 vừa dừng ở nghịch đảo 4⁻¹ = 4 mà quên nhân với 7."
          },
          {
            "question": "[CLO5 · Recursion & Recursive Sets] (i) A sequence is defined recursively by f(0) = 1, f(1) = 2, and f(n) = 2·f(n − 1) − f(n − 2) + 3 for n ≥ 2. Compute f(4). (ii) A subset S ⊆ ℤ × ℤ is defined recursively by Basis: (1, 2) ∈ S; Recursive step: if (a, b) ∈ S, then (a + 3, b + 1) ∈ S and (a + 1, b + 3) ∈ S. Which ordered pair belongs to S?|||[CLO5 · Đệ quy & Tập định nghĩa đệ quy] (i) Cho dãy xác định đệ quy bởi f(0) = 1, f(1) = 2 và f(n) = 2·f(n − 1) − f(n − 2) + 3 với n ≥ 2. Tính f(4). (ii) Cho tập con S ⊆ ℤ × ℤ định nghĩa đệ quy bởi Bước cơ sở: (1, 2) ∈ S; Bước đệ quy: nếu (a, b) ∈ S thì (a + 3, b + 1) ∈ S và (a + 1, b + 3) ∈ S. Cặp có thứ tự nào sau đây thuộc S?",
            "options": [
              "f(4) = 13; (8, 7) ∈ S|||f(4) = 13; (8, 7) ∈ S",
              "f(4) = 23; (9, 7) ∈ S|||f(4) = 23; (9, 7) ∈ S",
              "f(4) = 23; (11, 4) ∈ S|||f(4) = 23; (11, 4) ∈ S",
              "f(4) = 23; (8, 7) ∈ S|||f(4) = 23; (8, 7) ∈ S"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (f(4) = 23; (8, 7) ∈ S). For (i), iterate step by step from the 0-based initial values (Rosen 5.3): f(0) = 1; f(1) = 2; f(2) = 2(2) − 1 + 3 = 6; f(3) = 2(6) − 2 + 3 = 13; f(4) = 2(13) − 6 + 3 = 23. For (ii), let r ≥ 0 be the number of +(3, 1) steps and s ≥ 0 be the number of +(1, 3) steps from (1, 2), so a = 1 + 3r + s and b = 2 + r + 3s. Notice the invariant a + b = 3 + 4(r + s) ≡ 3 (mod 4) AND both r, s must be non-negative integers! Checking (8, 7): a + b = 15 = 3 + 4·3 ⇒ r + s = 3; solving 3r + s = 7 and r + 3s = 5 yields r = 2, s = 1 — indeed (1, 2) → (4, 3) → (7, 4) → (8, 7) ∈ S! Option A makes an off-by-one indexing slip and returns f(3) = 13 instead of f(4) = 23; option B fails the modulo-4 invariant immediately because 9 + 7 = 16 ≡ 0 (mod 4) ≠ 3; option C is the subtle FE trap — (11, 4) passes the sum invariant 11 + 4 = 15 ≡ 3 (mod 4), yet for k = r + s = 3 steps every element must satisfy b = 2 + r + 3s ≥ 2 + 3 = 5, so b = 4 is unreachable (3r + s = 10, r + 3s = 2 has no integer solution: r = 7/2).|||D đúng (f(4) = 23; (8, 7) ∈ S). Với (i), tính tuần tự từng bước từ chỉ số đầu f(0) (Rosen 5.3): f(0) = 1; f(1) = 2; f(2) = 2(2) − 1 + 3 = 6; f(3) = 2(6) − 2 + 3 = 13; f(4) = 2(13) − 6 + 3 = 23. Với (ii), gọi r ≥ 0 là số bước +(3, 1) và s ≥ 0 là số bước +(1, 3) từ (1, 2), ta có a = 1 + 3r + s và b = 2 + r + 3s. Hai điều kiện kiểm nhanh: bất biến a + b = 3 + 4(r + s) ≡ 3 (mod 4) VÀ r, s phải là số nguyên không âm! Kiểm tra (8, 7): a + b = 15 = 3 + 4·3 ⇒ r + s = 3; giải 3r + s = 7 và r + 3s = 5 cho r = 2, s = 1 — đường đi thật: (1, 2) → (4, 3) → (7, 4) → (8, 7) ∈ S! Phương án A bị lệch 1 chỉ số khi trả về f(3) = 13 thay vì f(4) = 23; phương án B vi phạm ngay bất biến mod 4 vì 9 + 7 = 16 ≡ 0 (mod 4) ≠ 3; phương án C là bẫy tinh vi của đề FE — (11, 4) lọt qua bất biến tổng 11 + 4 = 15 ≡ 3 (mod 4), nhưng sau k = r + s = 3 bước mọi cặp trong S phải có b = 2 + r + 3s ≥ 2 + 3 = 5 nên b = 4 không thể đạt tới (hệ 3r + s = 10, r + 3s = 2 ra r = 7/2 không nguyên)."
          },
          {
            "question": "[CLO6 · Counting & Divide-and-Conquer] (i) How many integers from 1 to 360 inclusive are divisible by 6 or 8? (ii) By Rosen's Master Theorem (8.3), what is the Big-O complexity of a divide-and-conquer algorithm whose runtime satisfies f(n) = 4·f(n/2) + 5n (for n a power of 2)?|||[CLO6 · Phép đếm & Chia để trị] (i) Có bao nhiêu số nguyên từ 1 đến 360 (tính cả hai đầu) chia hết cho 6 hoặc 8? (ii) Theo Định lý thợ của Rosen (8.3), độ phức tạp Big-O của thuật toán chia để trị có thời gian chạy thoả f(n) = 4·f(n/2) + 5n (với n là luỹ thừa của 2) là gì?",
            "options": [
              "98 integers; O(n²)|||98 số nguyên; O(n²)",
              "90 integers; O(n²)|||90 số nguyên; O(n²)",
              "90 integers; O(n log n)|||90 số nguyên; O(n log n)",
              "105 integers; O(n log n)|||105 số nguyên; O(n log n)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (90 integers; O(n²)). For (i), apply Inclusion–Exclusion (Rosen 6.1): multiples of 6 in 1..360 give ⌊360/6⌋ = 60; multiples of 8 give ⌊360/8⌋ = 45; numbers divisible by BOTH 6 and 8 are multiples of lcm(6, 8) = 24 (NOT 6 · 8 = 48!), giving ⌊360/24⌋ = 15. Therefore |A ∪ B| = 60 + 45 − 15 = 90. For (ii), match f(n) = a·f(n/b) + c·nᵈ (Rosen 8.3 Theorem 2): here a = 4, b = 2, d = 1. Compare a = 4 against bᵈ = 2¹ = 2: because a > bᵈ, the complexity is O(n^(log_b a)) = O(n^(log₂ 4)) = O(n²). Option A falls for the #1 Inclusion–Exclusion trap of multiplying 6 · 8 = 48 instead of taking lcm(6, 8) = 24, computing 60 + 45 − ⌊360/48⌋ = 105 − 7 = 98; option C confuses f(n) = 4·f(n/2) + 5n with Mergesort's f(n) = 2·f(n/2) + n where a = bᵈ = 2 gives O(n log n); option D forgets to subtract the intersection (60 + 45 = 105) AND misapplies the Master Theorem.|||B đúng (90 số nguyên; O(n²)). Với (i), áp dụng nguyên lý bao hàm–loại trừ (Rosen 6.1): số bội của 6 trong 1..360 là ⌊360/6⌋ = 60; số bội của 8 là ⌊360/8⌋ = 45; các số chia hết cho CẢ 6 và 8 là bội của lcm(6, 8) = 24 (KHÔNG phải 6 · 8 = 48!), nên có ⌊360/24⌋ = 15 số. Vậy |A ∪ B| = 60 + 45 − 15 = 90. Với (ii), đối chiếu dạng f(n) = a·f(n/b) + c·nᵈ (Định lý 2 Rosen 8.3): ta có a = 4, b = 2, d = 1. So sánh a = 4 với bᵈ = 2¹ = 2: vì a > bᵈ, độ phức tạp là O(n^(log_b a)) = O(n^(log₂ 4)) = O(n²). Phương án A sập bẫy số 1 của bao hàm–loại trừ khi lấy 6 · 8 = 48 thay vì lcm(6, 8) = 24 nên tính 60 + 45 − ⌊360/48⌋ = 105 − 7 = 98; phương án C nhầm f(n) = 4·f(n/2) + 5n với Mergesort f(n) = 2·f(n/2) + n (khi a = bᵈ = 2 mới ra O(n log n)); phương án D vừa quên trừ phần giao (60 + 45 = 105) vừa áp sai Định lý thợ."
          },
          {
            "question": "[CLO7 · Graphs & Dijkstra] (i) Which of the following simple graphs has an Euler circuit: K₆, W₈, or K₄,₆? (ii) In the connected weighted undirected graph on {A, B, C, D, E} with edges {A, B}: 4, {A, C}: 2, {B, C}: 1, {B, D}: 5, {C, D}: 8, {C, E}: 10, {D, E}: 2, run Dijkstra's algorithm from A to E. What is the shortest-path distance d(A, E) and which vertex is the 3rd vertex added to the finalized set S (counting A as the 1st)?|||[CLO7 · Đồ thị & Dijkstra] (i) Đơn đồ thị nào sau đây có chu trình Euler (Euler circuit): K₆, W₈, hay K₄,₆? (ii) Trên đồ thị vô hướng liên thông có trọng số với tập đỉnh {A, B, C, D, E} và các cạnh {A, B}: 4, {A, C}: 2, {B, C}: 1, {B, D}: 5, {C, D}: 8, {C, E}: 10, {D, E}: 2, chạy thuật toán Dijkstra từ A đến E. Độ dài đường đi ngắn nhất d(A, E) bằng bao nhiêu và đỉnh thứ 3 được thêm vào tập đã chốt S (tính A là đỉnh thứ 1) là đỉnh nào?",
            "options": [
              "K₄,₆ has an Euler circuit; d(A, E) = 10, 3rd vertex is B|||K₄,₆ có chu trình Euler; d(A, E) = 10, đỉnh thứ 3 là B",
              "K₄,₆ has an Euler circuit; d(A, E) = 11, 3rd vertex is B|||K₄,₆ có chu trình Euler; d(A, E) = 11, đỉnh thứ 3 là B",
              "W₈ has an Euler circuit; d(A, E) = 10, 3rd vertex is B|||W₈ có chu trình Euler; d(A, E) = 10, đỉnh thứ 3 là B",
              "K₄,₆ has an Euler circuit; d(A, E) = 12, 3rd vertex is D|||K₄,₆ có chu trình Euler; d(A, E) = 12, đỉnh thứ 3 là D"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (K₄,₆ has an Euler circuit; d(A, E) = 10, 3rd vertex is B). For (i), by Rosen 10.5 Theorem 1, a connected multigraph has an Euler circuit if and only if EVERY vertex has EVEN degree: K₆ has six vertices of odd degree 5 (no); wheel W₈ has a hub of degree 8 and eight rim vertices of odd degree 3 (no); complete bipartite graph K₄,₆ has four vertices of degree 6 and six vertices of degree 4 — all even and connected, so ONLY K₄,₆ has an Euler circuit! (Do not confuse this with Hamilton circuits, where K₄,₆ fails because 4 ≠ 6.) For (ii), trace Dijkstra's table from A (Rosen 10.6): (1) finalize A (0) → labels B: 4, C: 2, D: ∞, E: ∞; (2) finalize min C (2) → relax B to min(4, 2 + 1) = 3, D to 2 + 8 = 10, E to 2 + 10 = 12; (3) finalize min B (3) — B is the 3rd vertex! — relax D to min(10, 3 + 5) = 8; (4) finalize min D (8) → relax E to min(12, 8 + 2) = 10; (5) finalize E (10). Shortest path is A → C → B → D → E of length 2 + 1 + 5 + 2 = 10 (triangle-inequality self-check |d(u) − d(v)| ≤ w(u, v) holds on all 7 edges!). Option B forgets to relax B from 4 down to 3 through C, giving 4 + 5 + 2 = 11; option C thinks even index 8 makes W₈ Eulerian (forgetting its 8 rim vertices have degree 3); option D takes the unrelaxed path A → C → E (12) and misorders finalized vertices.|||A đúng (K₄,₆ có chu trình Euler; d(A, E) = 10, đỉnh thứ 3 là B). Với (i), theo Định lý 1 Rosen 10.5, đồ thị vô hướng liên thông có chu trình Euler khi và chỉ khi MỌI đỉnh đều có bậc CHẴN: K₆ có 6 đỉnh bậc 5 lẻ (không); bánh xe W₈ có tâm bậc 8 nhưng 8 đỉnh vành đều bậc 3 lẻ (không); đồ thị lưỡng phân đầy đủ K₄,₆ có 4 đỉnh bậc 6 và 6 đỉnh bậc 4 — tất cả đều chẵn và liên thông, nên CHỈ K₄,₆ có chu trình Euler! (Đừng nhầm với chu trình Hamilton — K₄,₆ không có chu trình Hamilton vì 4 ≠ 6.) Với (ii), chạy bảng Dijkstra từ A (Rosen 10.6): (1) chốt A (0) → nhãn B: 4, C: 2, D: ∞, E: ∞; (2) chốt min C (2) → cập nhật B thành min(4, 2 + 1) = 3, D thành 2 + 8 = 10, E thành 2 + 10 = 12; (3) chốt min B (3) — B chính là đỉnh thứ 3! — cập nhật D thành min(10, 3 + 5) = 8; (4) chốt min D (8) → cập nhật E thành min(12, 8 + 2) = 10; (5) chốt E (10). Đường ngắn nhất là A → C → B → D → E có độ dài 2 + 1 + 5 + 2 = 10 (tự kiểm bất đẳng thức tam giác |d(u) − d(v)| ≤ w(u, v) đúng trên cả 7 cạnh!). Phương án B quên cập nhật nhãn B từ 4 xuống 3 qua C nên cộng ra 4 + 5 + 2 = 11; phương án C tưởng chỉ số chẵn 8 làm W₈ có chu trình Euler (quên 8 đỉnh vành đều bậc 3); phương án D dừng ở đường A → C → E (12) và xếp sai thứ tự chốt đỉnh."
          },
          {
            "question": "[CLO8 · Trees, Postfix & Huffman] (i) A full 5-ary tree has 60 edges; how many leaves l does it have? (ii) Evaluate the postfix expression 6 2 ↑ 12 − 4 / 5 − (where ↑ is exponentiation). (iii) Use Huffman coding on five symbols with frequencies A: 0.35, B: 0.24, C: 0.18, D: 0.13, E: 0.10; what is the average number of bits per symbol L̄?|||[CLO8 · Cây, Hậu tố & Mã Huffman] (i) Một cây 5-phân đầy đủ (full 5-ary tree) có 60 cạnh; hỏi cây có bao nhiêu lá l? (ii) Tính giá trị biểu thức hậu tố (postfix) 6 2 ↑ 12 − 4 / 5 − (trong đó ↑ là phép luỹ thừa). (iii) Dùng mã Huffman cho năm ký tự với tần suất A: 0.35, B: 0.24, C: 0.18, D: 0.13, E: 0.10; độ dài bit trung bình mỗi ký tự L̄ bằng bao nhiêu?",
            "options": [
              "l = 48 leaves; Postfix = 1; L̄ = 2.23 bits/symbol|||l = 48 lá; Hậu tố = 1; L̄ = 2.23 bit/ký tự",
              "l = 49 leaves; Postfix = −1; L̄ = 2.23 bits/symbol|||l = 49 lá; Hậu tố = −1; L̄ = 2.23 bit/ký tự",
              "l = 49 leaves; Postfix = 1; L̄ = 2.23 bits/symbol|||l = 49 lá; Hậu tố = 1; L̄ = 2.23 bit/ký tự",
              "l = 49 leaves; Postfix = 1; L̄ = 2.29 bits/symbol|||l = 49 lá; Hậu tố = 1; L̄ = 2.29 bit/ký tự"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (l = 49 leaves; Postfix = 1; L̄ = 2.23 bits/symbol). For (i), by Rosen 11.1 Theorems 2–4, e = 60 edges implies n = e + 1 = 61 vertices and i = e / m = 60 / 5 = 12 internal vertices, so l = (m − 1)i + 1 = 4 · 12 + 1 = 49 leaves (check: i + l = 12 + 49 = 61 = n!). For (ii), scan postfix LEFT TO RIGHT and on each operator pop b (right) then a (left) to compute a op b (Rosen 11.3): 6, 2, ↑ → 6² = 36 ([36]); 12, − → 36 − 12 = 24 ([24]); 4, / → 24 / 4 = 6 ([6]); 5, − → pop b = 5 then a = 6, push 6 − 5 = 1 ([1]). For (iii), run Huffman (Rosen 11.2 Algorithm 2), always merging the two smallest weights and RE-SORTING the pool: (1) E(0.10) + D(0.13) = 0.23 → pool {0.18, 0.23, 0.24, 0.35}; (2) C(0.18) + 0.23 = 0.41 → pool {0.24, 0.35, 0.41}; (3) B(0.24) + A(0.35) = 0.59 → pool {0.41, 0.59}; (4) 0.41 + 0.59 = 1.00. Using the merge-sum self-check, L̄ = 0.23 + 0.41 + 0.59 + 1.00 = 2.23 bits/symbol (matches direct Σ pᵢ·lenᵢ = 0.35·2 + 0.24·2 + 0.18·2 + 0.13·3 + 0.10·3 = 0.70 + 0.48 + 0.36 + 0.39 + 0.30 = 2.23). Option A forgets n = e + 1 and computes l = e − i = 60 − 12 = 48; option B reverses the final postfix subtraction (5 − 6 = −1); option D fails to re-sort after step 2, blindly chaining 0.41 + B(0.24) = 0.65 instead of merging B(0.24) + A(0.35) = 0.59 (yielding 0.23 + 0.41 + 0.65 + 1.00 = 2.29).|||C đúng (l = 49 lá; Hậu tố = 1; L̄ = 2.23 bit/ký tự). Với (i), theo Định lý 2–4 Rosen 11.1, e = 60 cạnh suy ra n = e + 1 = 61 đỉnh và i = e / m = 60 / 5 = 12 đỉnh trong, nên l = (m − 1)i + 1 = 4 · 12 + 1 = 49 lá (kiểm lại: i + l = 12 + 49 = 61 = n!). Với (ii), quét hậu tố TỪ TRÁI SANG PHẢI, gặp toán tử thì pop b (phải) trước, a (trái) sau rồi tính a op b (Rosen 11.3): 6, 2, ↑ → 6² = 36 ([36]); 12, − → 36 − 12 = 24 ([24]); 4, / → 24 / 4 = 6 ([6]); 5, − → pop b = 5 rồi a = 6, đẩy 6 − 5 = 1 ([1]). Với (iii), chạy mã Huffman (Rosen 11.2 Thuật toán 2), luôn ghép hai trọng số nhỏ nhất và SẮP XẾP LẠI danh sách: (1) E(0.10) + D(0.13) = 0.23 → còn {0.18, 0.23, 0.24, 0.35}; (2) C(0.18) + 0.23 = 0.41 → còn {0.24, 0.35, 0.41}; (3) B(0.24) + A(0.35) = 0.59 → còn {0.41, 0.59}; (4) 0.41 + 0.59 = 1.00. Dùng mẹo tự kiểm tổng nút ghép: L̄ = 0.23 + 0.41 + 0.59 + 1.00 = 2.23 bit/ký tự (khớp trực tiếp Σ pᵢ·lenᵢ = 0.35·2 + 0.24·2 + 0.18·2 + 0.13·3 + 0.10·3 = 0.70 + 0.48 + 0.36 + 0.39 + 0.30 = 2.23). Phương án A quên n = e + 1 nên tính nhầm l = e − i = 60 − 12 = 48; phương án B đảo thứ tự phép trừ cuối của hậu tố (5 − 6 = −1); phương án D quên sắp xếp lại sau bước 2, nối dây chuyền 0.41 + B(0.24) = 0.65 thay vì ghép B(0.24) + A(0.35) = 0.59 (ra 0.23 + 0.41 + 0.65 + 1.00 = 2.29)."
          }
        ]
      },
    },
  ],
};
