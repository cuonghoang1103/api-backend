/**
 * MAD101 — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-11-29T23:25.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 0,
  lessons: [
    {
      title: "0.5 — Start here: what discrete math is, why programmers need it, how MAD101 works|||0.5 — Bắt đầu tại đây: toán rời rạc là gì, vì sao lập trình viên cần, MAD101 học thế nào",
      slug: "mad101-d0-5-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bài mở đầu đầy đủ cho MAD101: bản chất toán rời rạc, lịch sử có nguồn, ứng dụng hệ thống thật, bảng ánh xạ FLM–Rosen–web, cách học 60 buổi, quy tắc điểm, Python đầu tiên và dự án cuối khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Section 0 · Lesson 0.5 · Start here</span>
<h2>Start here — what discrete mathematics is, why programmers need it, and how MAD101 works</h2>
<p class="lead">Welcome to MAD101. If you have ever stared at a page full of ∀, ∃, Σ and mod symbols and wondered what they have to do with writing Node.js, Java or SQL, this lesson is your front door. In twenty minutes you will know what discrete mathematics actually is, where its ideas came from, how real systems rely on it, the exact order to study all 60 sessions so you do not get ambushed on Progress Test 1, and the Python project you will build from Chapter 1 to the end of the term.</p>
<p>Lessons <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-gioi-thieu">0.1</a> through <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-tai-lieu">0.4</a> give you quick overviews of the syllabus, grading and tools. This lesson ties everything together in depth — connecting Kenneth Rosen's textbook, FPTU's FLM syllabus, real code on your machine, and the exact exam format you will face.</p>

<h3>1. "Discrete" vs "Continuous" — what discrete mathematics is, and where it came from</h3>
<p>Forget formal definitions for thirty seconds. Compare a <strong>staircase</strong> and a <strong>smooth ramp</strong>. On a ramp you can stand at height 1.0 m, 1.01 m, 1.0007 m — between any two heights there is always another height. That is <strong>continuous</strong>. On a staircase you stand on step 1, step 2 or step 3 — there is no "step 2.4". That is <strong>discrete</strong>: separated, distinct, countable objects.</p>
<p>Look around your day at university and you see the same split. The temperature in a lecture hall changes smoothly (continuous). The number of students in that hall is an integer — 29 or 30, never 29.5 (discrete). A traditional analogue clock hand sweeps continuously; a digital clock jumps one second at a time (discrete). A computer is a discrete machine down to the silicon: every bit is either 0 or 1, every memory address is an integer, every pixel sits on a grid, and every program runs step by step.</p>
<p>At FPTU, <a href="/academy/courses/mathematics-for-engineering">MAE101 (Mathematics for Engineering)</a> covers continuous mathematics — limits, derivatives and integrals of smooth curves. <strong>MAD101 (Discrete Mathematics)</strong> covers the other half: logic, sets, functions, integers, counting, algorithms, graphs and trees. That is why discrete mathematics is the native mathematics of computer science.</p>

<table>
  <thead>
    <tr><th>Dimension</th><th>Continuous mathematics (MAE101)</th><th>Discrete mathematics (MAD101)</th></tr>
  </thead>
  <tbody>
    <tr><td>Everyday picture</td><td>Smooth ramp, analogue clock hand, water level</td><td>Staircase, digital clock, seats in a classroom</td></tr>
    <tr><td>Core objects</td><td>Real numbers (ℝ), smooth curves, limits, rates of change</td><td>Booleans (True/False), integers (ℤ), finite sets, strings, graphs, trees</td></tr>
    <tr><td>Typical question</td><td>How fast is this curve changing at x = 2? What is the area under it?</td><td>Is this condition always true? How many valid passwords exist? What is the shortest route from A to Z?</td></tr>
    <tr><td>Where software uses it</td><td>Physics engines, signal processing, gradient descent in ML</td><td>Conditionals, SQL queries, Big-O analysis, hashing, cryptography, routing, compilers, compression</td></tr>
  </tbody>
</table>

<p>Everything in MAD101 fits into eight core chapters across three natural layers (see <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-chuan-dau-ra">Lesson 0.3</a> for the official 8 CLOs):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Reasoning &amp; data (Ch 1–2)</span><span class="lz-v">Logic, truth tables, quantifiers, proofs, sets, functions, sequences and sums — the language you use to state anything precisely.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Algorithms &amp; numbers (Ch 3–5)</span><span class="lz-v">Pseudocode, Big-O growth, divisibility, modular arithmetic, prime numbers, mathematical induction and recursion — how programs compute and scale.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Counting &amp; structures (Ch 6–8)</span><span class="lz-v">Counting principles, permutations, combinations, recurrences, graphs, shortest paths, trees, Huffman coding and spanning trees — modelling choices and networks.</span></div>
</div>

<p>Discrete mathematics did not appear overnight to torture computer science students. Its ideas grew over more than two thousand years to solve concrete puzzles — and almost every landmark below is a chapter you will study in this course:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">~300 BCE · Euclid — Elements</div><div class="lz-nsub">Published the Euclidean algorithm for greatest common divisor (gcd) and proved there are infinitely many prime numbers (Chapter 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1736 · Leonhard Euler — Seven Bridges of Königsberg</div><div class="lz-nsub">Solved whether you can walk across all seven bridges of Königsberg once each by reducing land and bridges to vertices and edges — founding graph theory (Chapter 7).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1847 &amp; 1854 · George Boole — Boolean algebra</div><div class="lz-nsub">In <em>The Mathematical Analysis of Logic</em> (1847) and <em>The Laws of Thought</em> (1854), Boole turned True/False reasoning into algebra (Chapter 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1857 · Hamilton &amp; 1879 · Frege</div><div class="lz-nsub">William Rowan Hamilton introduced the Icosian game (Hamiltonian circuits, Chapter 7). Gottlob Frege published <em>Begriffsschrift</em> (1879), laying the foundation of predicate logic and quantifiers (Chapter 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">1937 · Claude Shannon — switching circuits</div><div class="lz-nsub">Shannon's master's thesis showed that Boolean algebra directly models electrical relay and switching circuits — the bridge from pure logic to digital computers (Chapter 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">1952–1959 · Huffman, Kruskal, Prim &amp; Dijkstra</div><div class="lz-nsub">David Huffman published optimal prefix coding (1952, Chapter 8); Joseph Kruskal (1956) and Robert Prim (1957) published minimum spanning tree algorithms (Chapter 8); Edsger Dijkstra published his shortest-path algorithm (1959, Chapter 7).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">1976 · Knuth &amp; 1977 · RSA</div><div class="lz-nsub">Donald Knuth's 1976 paper <em>"Big Omicron and Big Omega and Big Theta"</em> standardised Ω and Θ alongside Big-O (Chapter 3). In 1977, Rivest, Shamir and Adleman published RSA public-key cryptography using modular arithmetic (Chapter 4).</div></div></div>
</div>

<h3>2. How MAD101 connects to programming, DSA, databases, cryptography and AI</h3>
<p>Every time you write backend code, query a database or prepare for a technical interview, you are quietly using discrete mathematics. The table below maps each MAD101 chapter to your everyday code, your upcoming FPTU subjects, and the deeper tracks on this platform:</p>
<table>
  <thead>
    <tr><th>MAD101 area</th><th>In everyday code (Node.js / Java / SQL)</th><th>Next FPTU subject</th><th>Deep dive in /courses</th></tr>
  </thead>
  <tbody>
    <tr><td>Logic &amp; inference (Ch 1)</td><td><code>if</code>/<code>else</code> conditions, permission guards, De Morgan refactoring (simplifying negated rules), unit-test assertions</td><td><a href="/academy/courses/object-oriented-programming">PRO192</a></td><td><a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4</a></td></tr>
    <tr><td>Sets, functions &amp; sums (Ch 2)</td><td>SQL <code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code>, <code>EXISTS</code>; unique keys; loop summation</td><td><a href="/academy/courses/introduction-to-databases">DBI202</a></td><td><a href="/courses/postgresql">PostgreSQL</a></td></tr>
    <tr><td>Big-O &amp; complexity (Ch 3)</td><td>Choosing between O(n<sup>2</sup>) nested loops and O(n log n) or O(log n) lookups</td><td><a href="/academy/courses/data-structures-and-algorithms">CSD201</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview · 0.1</a></td></tr>
    <tr><td>Number theory &amp; mod (Ch 4)</td><td>Hash buckets (mapping keys to slots via <code>key % m</code>), ISBN/check digits, public-key encryption (RSA)</td><td>Security &amp; backend courses</td><td><a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography · 5.2</a></td></tr>
    <tr><td>Induction &amp; recursion (Ch 5)</td><td>Recursive functions (tree traversal, merge sort) and proving they terminate correctly</td><td><a href="/academy/courses/data-structures-and-algorithms">CSD201</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">DSA Interview · 5.2</a></td></tr>
    <tr><td>Counting &amp; recurrences (Ch 6)</td><td>Password keyspaces, test-case counts, divide-and-conquer runtime</td><td><a href="/academy/courses/statistics-and-probability">MAS291</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">DSA Interview · 8.2</a></td></tr>
    <tr><td>Graphs &amp; trees (Ch 7–8)</td><td>Shortest paths (Dijkstra), npm/Maven dependency graphs, DOM (HTML page tree), BST (binary search tree), Huffman compression</td><td><a href="/academy/courses/data-structures-and-algorithms">CSD201</a> · <a href="/academy/courses/nwc204-computer-networking">NWC204</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview · 7.4</a></td></tr>
  </tbody>
</table>

<p><strong>What if you change one tiny logical detail — and how attackers exploit it?</strong> Suppose you write a route middleware (code checking requests before handlers) on <code>cuongthai.com</code> (illustrative scenario) that should allow editing only when a user is an admin, or is the author of an unlocked post. One misplaced parenthesis turns <code>admin || (author &amp;&amp; !locked)</code> into <code>(admin || author) &amp;&amp; !locked</code> — silently locking admins out of locked posts. Forget De Morgan's law when negating an access rule (failing to flip <code>&amp;&amp;</code> and <code>||</code> properly), and an attacker with an ordinary account slips past the permission check (e.g. edits a locked post). The same applies to security sizing: an attacker guessing passwords is literally fighting a Chapter 6 counting formula, and a toy RSA key built from tiny primes can be factored in milliseconds using Chapter 4 arithmetic. Discrete math turns vague "I think it is safe" guesses into exact numbers you can prove.</p>

<h3>3. Prerequisites — no fear of symbols, no advanced coding needed</h3>
<p>According to FPTU's official syllabus (FLM sylID 13144), MAD101 has <strong>no prerequisite course</strong> — it sits in Semester 2 of Software Engineering. You only need high-school mathematics: basic algebra, exponents, logarithms, simple sets and functions. You do <strong>not</strong> need to be a strong programmer yet. We use short Python 3 standard-library scripts to check hand calculations and visualise ideas, and every line is explained. If you have never installed Python before, spend 15 minutes with <a href="/courses/python/learn?lessonSlug=py-0-1-cai-dat">Python · 0.1 Install</a> and <a href="/courses/python/learn?lessonSlug=py-0-2-script-dau-tien">0.2 First script</a> (or <a href="/academy/courses/pfp191-programming-fundamentals-with-python">PFP191</a> / <a href="/academy/courses/prf193-programming-fundamentals">PRF193</a>).</p>
<p>Most beginners do not get stuck on the math itself — they get stuck on <strong>unfamiliar symbols</strong> and <strong>English exam wording</strong>. Keep these two cheat sheets open throughout the term:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">Σ (sigma)</span><span class="v">Read as "sum everything up". Example: Σ<sub>i=1..4</sub> i means 1 + 2 + 3 + 4 = 10.</span></div>
  <div class="kv"><span class="k">∀ (for all)</span><span class="v">Read as "for every x in the domain". Fails if even ONE counterexample exists.</span></div>
  <div class="kv"><span class="k">∃ (there exists)</span><span class="v">Read as "there is at least one x". True as soon as you find ONE example.</span></div>
  <div class="kv"><span class="k">¬, ∧, ∨, →, ↔</span><span class="v">Logical NOT, AND, OR, IF…THEN (implies), IF AND ONLY IF (equivalence).</span></div>
  <div class="kv"><span class="k">∈, ⊆, ∪, ∩, ∅</span><span class="v">"Is an element of", "is a subset of", union (OR), intersection (AND), empty set.</span></div>
  <div class="kv"><span class="k">a ≡ b (mod m)</span><span class="v">"a is congruent to b modulo m" — a and b leave the same remainder when divided by m.</span></div>
  <div class="kv"><span class="k">⌊x⌋ and ⌈x⌉</span><span class="v">Floor (round down to nearest integer: ⌊−1.2⌋ = −2) and ceiling (round up: ⌈1.2⌉ = 2).</span></div>
  <div class="kv"><span class="k">O( ), Ω( ), Θ( )</span><span class="v">Upper bound (at most), lower bound (at least), and tight bound on function growth.</span></div>
</div>

<p><strong>English keywords in MAD101 exams (PT &amp; FE) that signal the exact question type:</strong></p>
<table>
  <thead>
    <tr><th>Phrase you see in the exam</th><th>What it really means</th><th>Chapter / Trap to watch</th></tr>
  </thead>
  <tbody>
    <tr><td><code>if and only if</code> (iff)</td><td>Biconditional <code>p ↔ q</code> (both directions must hold)</td><td>Ch 1 — stronger than <code>p → q</code></td></tr>
    <tr><td><code>p only if q</code></td><td>Means <code>p → q</code> (NOT <code>q → p</code>!)</td><td>Ch 1 — top translation trap</td></tr>
    <tr><td><code>every, all, arbitrary, each</code></td><td>Universal quantifier <code>∀</code></td><td>Ch 1 — contrast with <code>some</code> (<code>∃</code>)</td></tr>
    <tr><td><code>valid argument</code> / <code>logical conclusion</code></td><td>Check rules of inference (modus ponens/tollens)</td><td>Ch 1 — watch for converse/inverse fallacies</td></tr>
    <tr><td><code>at least</code> / <code>at most</code></td><td><code>≥</code> / <code>≤</code> (often easiest via complement/subtraction)</td><td>Ch 6 — do not confuse with "exactly"</td></tr>
    <tr><td><code>without replacement</code> / <code>distinct</code></td><td>Each item used at most once</td><td>Ch 6 — permutations/combinations, not n<sup>r</sup></td></tr>
    <tr><td><code>one-to-one</code> / <code>onto</code> / <code>bijection</code></td><td>Injective / surjective / both (has an inverse)</td><td>Ch 2 — always check domain (ℤ vs ℝ!)</td></tr>
    <tr><td><code>best big-O estimate</code> / <code>least integer n</code></td><td>Tightest (smallest) valid upper bound</td><td>Ch 3 — x<sup>2</sup> is O(x<sup>5</sup>), but best is O(x<sup>2</sup>)</td></tr>
    <tr><td><code>relatively prime</code></td><td><code>gcd(a, b) = 1</code></td><td>Ch 4 — modular inverse exists iff gcd = 1</td></tr>
    <tr><td><code>None of the other choices is correct</code></td><td>A real option in MAD101 MCQs — often the right answer</td><td>All chapters — compute carefully; never guess</td></tr>
  </tbody>
</table>

<h3>4. What you can do after MAD101</h3>
<ul>
  <li><strong>Write cleaner, bug-free conditionals:</strong> simplify tangled <code>if</code> expressions using De Morgan's laws and verify edge cases with truth tables before shipping code in <a href="/academy/courses/software-development-project">SWP391</a> or your OJT at FPT Software.</li>
  <li><strong>Read and estimate Big-O on sight:</strong> spot an accidental O(n<sup>2</sup>) loop during code review and explain why a binary search or hash lookup is faster.</li>
  <li><strong>Reason about SQL queries as sets and quantifiers:</strong> predict exactly what <code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code>, <code>WHERE</code> and <code>EXISTS</code> return without trial-and-error guessing.</li>
  <li><strong>Own the foundations of coding interviews:</strong> recursion, binary search, BFS/DFS, Dijkstra, BST and minimum spanning trees stop feeling like magic tricks you memorised the night before.</li>
  <li><strong>Pass PT1, PT2, PT3 and the 50-question Final Exam cleanly:</strong> because you recognise the underlying concept behind English phrasing and can double-check answers systematically.</li>
  <li><strong>Graduate the course with real code:</strong> a tested Python library (<code>discrete-toolkit</code>) built milestone by milestone for your Programming Assignment and GitHub portfolio.</li>
</ul>

<h3>5. Real-world systems running on discrete mathematics (with sources)</h3>
<p>This is not classroom-only theory. Open your laptop or phone right now and at least four discrete-math engines are running in the background:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Maps &amp; network routing</span><span class="lz-v">Navigation apps model roads as weighted graphs (intersections = vertices, road segments = edges with travel time) and compute shortest paths using algorithms rooted in <strong>Edsger Dijkstra (1959)</strong>. Internet routers apply the same shortest-path algorithm in link-state routing protocols (where routers share link maps) such as <strong>OSPF</strong> (Open Shortest Path First — a standard Internet routing protocol, specified in <a href="https://datatracker.ietf.org/doc/html/rfc2328" target="_blank" rel="noopener">IETF RFC 2328</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Web &amp; file compression (gzip, zip, PNG)</span><span class="lz-v">The <strong>DEFLATE</strong> format specified in <a href="https://datatracker.ietf.org/doc/html/rfc1951" target="_blank" rel="noopener"><strong>IETF RFC 1951 (1996)</strong></a> combines <strong>LZ77</strong> (replacing repeated substrings with back-references) with <strong>Huffman prefix coding (1952)</strong>. Whenever nginx serves a <code>Content-Encoding: gzip</code> page on a web app such as <code>cuongthai.com</code>, Huffman trees shrink the HTML and JSON before it crosses the network.</span></div>
  <div class="lz-layer"><span class="lz-k">HTTPS / TLS &amp; digital signatures</span><span class="lz-v">The padlock in your browser relies on modular arithmetic and public-key cryptography — pioneered by <strong>RSA (Rivest, Shamir, Adleman, 1977)</strong> — inside the TLS 1.3 protocol (<a href="https://datatracker.ietf.org/doc/html/rfc8446" target="_blank" rel="noopener">IETF RFC 8446</a>) to verify server certificates and protect traffic from eavesdroppers.</span></div>
  <div class="lz-layer"><span class="lz-k">Databases &amp; package managers</span><span class="lz-v">PostgreSQL and MySQL speed up lookups using <strong>B-tree indexes</strong> (multi-way balanced trees — a real-world generalisation of the binary search trees in Chapter 8; see <a href="https://www.postgresql.org/docs/current/indexes-types.html" target="_blank" rel="noopener">PostgreSQL Docs — Index Types</a>); SQL joins and filters implement set operations and predicates (Chapters 1–2); <code>npm</code> and Maven resolve dependency graphs (Chapter 7).</span></div>
</div>

<h3>6. Your learning roadmap on this site</h3>
<p>MAD101 is not an isolated island — it is the hub that unlocks your core Software Engineering track:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Before / alongside</span><span class="lz-t">High-school math + basic code</span><span class="lz-d">No prerequisite. Pair with <a href="/courses/python">Python</a> (or <a href="/academy/courses/prf193-programming-fundamentals">PRF193</a>) for scripting, and contrast with continuous math in <a href="/academy/courses/mathematics-for-engineering">MAE101</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Right now</span><span class="lz-t">MAD101 (8 chapters)</span><span class="lz-d">Logic, sets, Big-O, number theory, induction, counting, graphs, trees + 8 labs + 8 quizzes + Exam Prep (Ch 9).</span></div>
  <div class="lz-step"><span class="lz-k">Immediate next</span><span class="lz-t">CSD201 · DBI202 · MAS291</span><span class="lz-d">Code the algorithms in <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>, apply sets &amp; logic in <a href="/academy/courses/introduction-to-databases">DBI202</a>, reuse counting in <a href="/academy/courses/statistics-and-probability">MAS291</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Career &amp; OJT</span><span class="lz-t">Specialized /courses</span><span class="lz-d">Go deep in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-8-bat-dau-tai-day">DSA Interview</a>, <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-0-8-bat-dau-tai-day">Applied Cryptography</a>, <a href="/courses/postgresql">PostgreSQL</a> and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-1-ky-hieu">Math for ML</a>.</span></div>
</div>

<h3>7. How MAD101 works across 60 sessions — Rosen mapping &amp; the real study order</h3>
<p>FPTU allocates <strong>150 hours</strong> to MAD101 (3 credits, Decision 932/QĐ-ĐHFPT dated 22/08/2025): <strong>45 hours in class (60 sessions)</strong>, <strong>1 hour for the Final Exam</strong>, and <strong>104 hours of self-study</strong>. You must attend <strong>at least 80% of class hours</strong> (missing more than 12 of 60 sessions disqualifies you from taking the Final Exam).</p>
<p>The primary textbook is <strong>Kenneth H. Rosen, <em>Discrete Mathematics and Its Applications</em></strong> (McGraw-Hill, 7th or 6th edition, ISBN 978-0073383095). Supplementary materials listed in FLM include Adam Drozdek's <em>Data Structures and Algorithms in Java</em> (3rd ed.), Maxima CAS, lecture slides and the test bank. On this website, every formula and convention follows Rosen so your notes match the exam.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Studying web chapters strictly 1 → 2 → 3 → 4 → 5 → 6 will ambush you on Progress Test 1!</strong> On this site, Counting sits in Chapter 6 so that basic counting and recurrence relations live together. In FPTU's FLM schedule, however, <strong>Basic Counting Principles (FLM 5.1, Rosen 6.1)</strong> are taught in <strong>sessions 15–16</strong> and tested on <strong>Progress Test 1 (session 18)</strong>! The real order for PT1 is: <strong>Chapter 1 → Chapter 2 → Lesson <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2 Basic counting principles</a> (plus 6.3 as a helper) → take PT1</strong>. Only then move to Chapter 3 for PT2.</p></div>

<p><strong>Master mapping table — FLM syllabus ↔ Kenneth Rosen (7th ed.) ↔ Web chapters ↔ Sessions &amp; Exams:</strong></p>
<table>
  <thead>
    <tr><th>FLM section</th><th>Rosen section</th><th>Web chapter &amp; lessons</th><th>FLM sessions</th><th>Tested in</th></tr>
  </thead>
  <tbody>
    <tr><td>1.1–1.5 Logic &amp; Inference</td><td>1.1–1.6</td><td>Ch 1 (1.1–1.9)</td><td>Sessions 1–8</td><td>PT1 · A1 · FE</td></tr>
    <tr><td>2.1–2.4 Sets, Functions, Sequences</td><td>2.1–2.4</td><td>Ch 2 (2.1–2.8)</td><td>Sessions 9–14</td><td>PT1 · A1 · FE</td></tr>
    <tr><td><strong>5.1 Basic Counting</strong></td><td><strong>6.1</strong></td><td><strong>Ch 6 (6.1–6.2, +6.3 helper)</strong></td><td><strong>Sessions 15–16</strong></td><td><strong>PT1 · A1 · FE</strong></td></tr>
    <tr><td>Review &amp; Progress Test 1</td><td>—</td><td>PT1 (Ch 1 + Ch 2 + 6.2)</td><td>Sessions 17–18</td><td><strong>PT1 (Session 18)</strong></td></tr>
    <tr><td>3.1–3.3 Algorithms &amp; Complexity</td><td>3.1–3.3</td><td>Ch 3 (3.1–3.6)</td><td>Sessions 19–21</td><td>PT2 · A2 · PA · FE</td></tr>
    <tr><td>3.4–3.6 Integers, Primes, GCD, Mod</td><td>4.1–4.3, 4.5, 4.6</td><td>Ch 4 (4.1–4.8)</td><td>Sessions 22–28</td><td>PT2 · A2 · PA · FE</td></tr>
    <tr><td>4.1–4.4 Induction &amp; Recursion</td><td>5.1–5.4</td><td>Ch 5 (5.1–5.7)</td><td>Sessions 29–34</td><td>PT2 · A2 · FE</td></tr>
    <tr><td>7.1, 7.3 Recurrences &amp; Divide-and-Conquer</td><td>8.1, 8.3</td><td>Ch 6 (6.4–6.7)</td><td>Sessions 35–36</td><td>PT2 · A2 · FE</td></tr>
    <tr><td>Review &amp; Progress Test 2</td><td>—</td><td>PT2 (Ch 3–5 + 6.4–6.5)</td><td>Sessions 37–38</td><td><strong>PT2 (Session 38)</strong></td></tr>
    <tr><td>9.1–9.6 Graphs &amp; Shortest Paths</td><td>10.1–10.6</td><td>Ch 7 (7.1–7.9)</td><td>Sessions 39–48</td><td>PT3 · PA · FE</td></tr>
    <tr><td>10.1–10.5 Trees, Huffman, MST</td><td>11.1–11.5</td><td>Ch 8 (8.1–8.8)</td><td>Sessions 49–58</td><td>PT3 · PA · FE</td></tr>
    <tr><td>Review &amp; Progress Test 3</td><td>—</td><td>PT3 (Ch 7–8)</td><td>Sessions 59–60</td><td><strong>PT3 (Session 60)</strong></td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Rosen sections skipped by FLM (do not burn exam-prep time on these):</strong> logic circuits (1.2), propositional satisfiability (1.3), partial functions (2.3), recurrence relations inside 2.4, matrix multiplication and algorithm paradigms (3.3), dynamic programming (8.1), and solving linear recurrence relations via characteristic equations (8.2). Focus your energy on the table above.</div>

<p><strong>How to study each Rosen section effectively (the 4-step loop):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read exact definitions</span><span class="lz-d">Note Rosen's conventions (for example, <code>−11 mod 3 = 1</code> with remainder 0 ≤ r &lt; d, not −2).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Work by hand</span><span class="lz-d">Do the lesson's worked examples and 3–5 odd-numbered exercises at the end of the Rosen section (odd answers are in the back of Rosen).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Verify with Python</span><span class="lz-d">Run the standard-library script to check your hand arithmetic and test edge cases.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Timed quiz &amp; Exam Room</span><span class="lz-d">Finish the 8-question chapter quiz, then practise timed sets in the <a href="/exam?course=MAD101">MAD101 Exam Room</a>.</span></div>
</div>

<h3>8. Grading structure, passing rules &amp; exam reality</h3>
<p>Lesson <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-dieu-kien-qua-mon">0.2</a> lists the official weights; here is the exact formula and how the four passing gates work together on a 10-point scale:</p>

<div class="formula"><span class="lbl">MAD101 Weighted Final Grade (10-point scale)</span>Total = 0.30 · PT<sub>avg</sub> + 0.20 · A<sub>avg</sub> + 0.10 · PA + 0.40 · FE</div>
<ul>
  <li><strong>PT<sub>avg</sub></strong> — average of 3 Progress Tests (each 15 MCQs in 30 minutes; total weight 30%).</li>
  <li><strong>A<sub>avg</sub></strong> — average of 2 Assignments (total weight 20%; ≥ 5 exercises per chapter; homework portion ≤ 50%, in-class assessment ≥ 50%).</li>
  <li><strong>PA</strong> — 1 Programming Assignment (weight 10%; covers LO3, LO4, LO7, LO8; submitted code artifact ≤ 50%, lecturer in-class assessment makes up the rest).</li>
  <li><strong>FE</strong> — Final Exam (weight 40%; 50 computer-graded questions in 60 minutes, covering every chapter with at least 6 questions per chapter; roughly 10% oriented toward ABET a2; includes "choose TWO answers" items).</li>
</ul>

<table>
  <thead>
    <tr><th>Component</th><th>Weight</th><th>Scope (FLM / Web / LO)</th><th>Format &amp; key rule</th></tr>
  </thead>
  <tbody>
    <tr><td>Progress Test ×3</td><td>30%</td><td>PT1: LO1, LO2, LO6 — FLM Ch 1, 2, 5.1 (Web Ch 1, 2, 6.2)<br>PT2: LO3–LO6 — FLM Ch 3, 4, 7 (Web Ch 3–5, 6.4–6.5)<br>PT3: LO7, LO8 — FLM Ch 9, 10 (Web Ch 7–8)</td><td>15 MCQs / 30 min at sessions 18, 38, 60</td></tr>
    <tr><td>Assignment ×2</td><td>20%</td><td>A1: LO1, LO2, LO6 — FLM Ch 1, 2, 5 (Web Ch 1, 2, 6.2)<br>A2: LO3–LO6 — FLM Ch 3, 4, 7 (Web Ch 3–5, 6.4–6.5)</td><td>≥ 5 problems/chapter; homework ≤ 50%, in-class ≥ 50%</td></tr>
    <tr><td>Programming Assignment ×1</td><td>10%</td><td>LO3, LO4, LO7, LO8 — FLM Ch 3, 4, 9, 10 (Web Ch 3–5, 7–8)</td><td>Implement algorithms in code; source artifact ≤ 50%, rest assessed in class</td></tr>
    <tr><td>Final Exam</td><td>40%</td><td>All chapters (≥ 6 questions/chapter)</td><td>50 questions / 60 min computer-graded; minimum score <strong>≥ 4.0</strong></td></tr>
  </tbody>
</table>

<p><strong>Four mandatory passing gates:</strong> (1) attend ≥ 80% of class sessions, (2) score <strong>&gt; 0</strong> on every assessment component, (3) score <strong>≥ 4.0</strong> on the Final Exam, and (4) reach a weighted total <strong>≥ 5.0</strong>. When you reach exam season, study the timed-test playbooks in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Lesson 9.1 (PT strategy)</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Lesson 9.2 (FE strategy)</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "My coursework is 8–9, so I can coast on the Final Exam" (and copying homework).</strong> Look at two students verified in Python below: Student 1 scores PT = 7.0, A = 8.0, PA = 8.0, FE = 5.0 → Total = <strong>6.50 (PASS)</strong>. Student 2 scores higher coursework (PT = 8.0, A = 9.0, PA = 9.0) but slips to FE = 3.5 → Total is ALSO <strong>6.50 — yet Student 2 FAILS</strong> because FE &lt; 4.0! Likewise, because at least 50% of every Assignment and Programming Assignment is graded <em>in class</em>, copying solutions you cannot explain on the board costs you half the score on the spot.</p></div>

<h3>✍ Worked examples by hand (before checking with Python)</h3>
<p>In every MAD101 lesson, work a small case on paper first so you understand what the numbers mean, then let Python check the full table or larger inputs.</p>
<p><strong>Worked Example 1 — Checking one row of a 3-variable permission rule by hand:</strong> Take the <code>cuongthai.com</code> edit rules from Section 2 with <code>admin = True (T)</code>, <code>author = False (F)</code>, <code>locked = True (T)</code>.</p>
<ul>
  <li><strong>Intended rule <code>R<sub>1</sub> = admin ∨ (author ∧ ¬locked)</code>:</strong><br>
  Step 1: <code>¬locked = ¬T = F</code>.<br>
  Step 2: <code>author ∧ ¬locked = F ∧ F = F</code>.<br>
  Step 3: <code>admin ∨ F = T ∨ F = </code><strong>T (allowed)</strong>.</li>
  <li><strong>Buggy rule <code>R<sub>2</sub> = (admin ∨ author) ∧ ¬locked</code>:</strong><br>
  Step 1: <code>admin ∨ author = T ∨ F = T</code>.<br>
  Step 2: <code>¬locked = ¬T = F</code>.<br>
  Step 3: <code>T ∧ F = </code><strong>F (blocked!)</strong>.</li>
</ul>
<p>On just this single row <code>(T, F, T)</code>, <code>R<sub>1</sub> = T</code> while <code>R<sub>2</sub> = F</code> — proving by hand that the two rules are <strong>not equivalent</strong>. Next, Python will check all <code>2<sup>3</sup> = 8</code> rows at once.</p>

<p><strong>Worked Example 2 — Worst-case binary search loop iterations for <code>n = 1000</code> and a MAD101 grade check:</strong></p>
<ul>
  <li><strong>(a) Binary search worst case on <code>n = 1000</code> sorted items:</strong><br>
  Step 1: Bracket <code>1000</code> between consecutive powers of 2: <code>2<sup>9</sup> = 512 ≤ 1000 &lt; 1024 = 2<sup>10</sup></code>.<br>
  Step 2: Hence <code>9 ≤ log<sub>2</sub> 1000 &lt; 10</code>, so <code>⌊log<sub>2</sub> 1000⌋ = 9</code>.<br>
  Step 3: Worst-case loop iterations (elements checked) = <code>⌊log<sub>2</sub> n⌋ + 1 = 9 + 1 = </code><strong>10 loop iterations</strong>. <em>(Note: Rosen Section 3.1/3.3 counts 2 comparisons per loop iteration — roughly <code>2·log<sub>2</sub> n + 2</code> total comparisons — whereas counting loop iterations / elements checked uses <code>⌊log<sub>2</sub> n⌋ + 1</code>.)</em></li>
  <li><strong>(b) Weighted MAD101 grade for Student 2 (<code>PT = 8.0, A = 9.0, PA = 9.0, FE = 3.5</code>):</strong><br>
  Step 1: Substitute into <code>Total = 0.30·PT + 0.20·A + 0.10·PA + 0.40·FE</code>.<br>
  Step 2: <code>Total = 0.30·8.0 + 0.20·9.0 + 0.10·9.0 + 0.40·3.5 = 2.40 + 1.80 + 0.90 + 1.40</code>.<br>
  Step 3: <code>Total = </code><strong>6.50</strong> — yet result is <strong>FAIL</strong> because <code>FE = 3.5 &lt; 4.0</code>.</li>
</ul>

<h3>9. Your first Python scripts — see discrete math run on your machine</h3>
<p>In MAD101 on this site, we never install heavy packages. Everything runs on <strong>Python 3's built-in standard library</strong> (<code>itertools</code>, <code>math</code>, <code>pow</code>, <code>heapq</code>, <code>collections</code>). Save any script below into a <code>.py</code> file and run it from your terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 01-bang-chan-tri.py

# Windows (Command Prompt or PowerShell)
py 01-bang-chan-tri.py</code></pre>

<p><strong>Preview 1 — Your first truth table with <code>itertools.product</code> (Chapter 1):</strong> Suppose <code>cuongthai.com</code> (illustrative example) wants the rule: <em>"A user can edit a post if they are an Admin, OR they are the Author AND the post is NOT Locked."</em> Look what happens if a developer writes parentheses in the wrong place: <code>(admin or author) and (not locked)</code>. With 3 boolean variables, there are 2<sup>3</sup> = 8 possible combinations — too tedious to guess in your head, effortless for Python to check exhaustively:</p>

<div class="formula"><span class="lbl">Number of rows in a truth table</span>N = 2<sup>n</sup></div>
<p>Here <code>n</code> is the number of distinct propositional variables (each variable can be True or False, so each extra variable doubles the table). For <code>n = 3</code> variables (<code>admin</code>, <code>author</code>, <code>locked</code>), <code>N = 2<sup>3</sup> = 8</code> rows.</p>

<pre><code class="language-python">import itertools

# Rule 1 (intended): Admin OR (Author AND NOT Locked)
# Rule 2 (buggy):    (Admin OR Author) AND NOT Locked
print("Admin | Author | Locked | Rule_1 | Rule_2 | Status")
print("------+--------+--------+--------+--------+-------")

diff_count = 0
total_rows = 0

for admin, author, locked in itertools.product([True, False], repeat=3):
    total_rows += 1
    rule_1 = admin or (author and not locked)
    rule_2 = (admin or author) and (not locked)
    status = "SAME" if rule_1 == rule_2 else "DIFF!"
    if rule_1 != rule_2:
        diff_count += 1
    a = "T" if admin else "F"
    b = "T" if author else "F"
    c = "T" if locked else "F"
    r1 = "T" if rule_1 else "F"
    r2 = "T" if rule_2 else "F"
    print(f"  {a}   |   {b}    |   {c}    |   {r1}    |   {r2}    | {status}")

print("------+--------+--------+--------+--------+-------")
print(f"Total rows:       {total_rows}")
print(f"Disagreements:    {diff_count}")</code></pre>
<div class="out">Admin | Author | Locked | Rule_1 | Rule_2 | Status
------+--------+--------+--------+--------+-------
  T   |   T    |   T    |   T    |   F    | DIFF!
  T   |   T    |   F    |   T    |   T    | SAME
  T   |   F    |   T    |   T    |   F    | DIFF!
  T   |   F    |   F    |   T    |   T    | SAME
  F   |   T    |   T    |   F    |   F    | SAME
  F   |   T    |   F    |   T    |   T    | SAME
  F   |   F    |   T    |   F    |   F    | SAME
  F   |   F    |   F    |   F    |   F    | SAME
------+--------+--------+--------+--------+-------
Total rows:       8
Disagreements:    2</div>
<p>Six out of eight rows look identical — which is why manual spot-testing misses bugs! Only the exhaustive truth table exposes the two <code>DIFF!</code> rows: whenever a post is locked (<code>Locked = T</code>), the buggy rule blocks even an Admin from editing it.</p>

<p><strong>Preview 2 — Watching Big-O happen in real counts (Chapter 3):</strong> Searching an unsorted list linearly takes up to <code>n</code> loop iterations (elements checked); binary search on a sorted list takes at most <code>⌊log<sub>2</sub> n⌋ + 1</code> loop iterations. Run both algorithms and watch the gap explode as <code>n</code> grows:</p>
<pre><code class="language-python">import math


def linear_search_steps(arr, target):
    steps = 0
    for x in arr:
        steps += 1
        if x == target:
            return steps
    return steps


def binary_search_steps(arr, target):
    low = 0
    high = len(arr) - 1
    steps = 0
    while low &lt;= high:
        steps += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            return steps
        elif arr[mid] &lt; target:
            low = mid + 1
        else:
            high = mid - 1
    return steps


print("       n | Linear (worst) | Binary (worst) | floor(log2(n)) + 1")
print("---------+----------------+----------------+-------------------")

for n in [10, 100, 1000, 10000, 100000]:
    data = list(range(n))
    target = n + 1  # Not in list -&gt; worst case
    lin = linear_search_steps(data, target)
    bin_s = binary_search_steps(data, target)
    bound = math.floor(math.log2(n)) + 1
    print(f"{n:8d} | {lin:14d} | {bin_s:14d} | {bound:18d}")</code></pre>
<div class="out">       n | Linear (worst) | Binary (worst) | floor(log2(n)) + 1
---------+----------------+----------------+-------------------
      10 |             10 |              4 |                  4
     100 |            100 |              7 |                  7
    1000 |           1000 |             10 |                 10
   10000 |          10000 |             14 |                 14
  100000 |         100000 |             17 |                 17</div>
<p>At 100,000 items, linear search inspects all 100,000 entries while binary search finishes in just <strong>17</strong> loop iterations — matching <code>⌊log<sub>2</sub> 100000⌋ + 1 = 17</code> to the exact integer.</p>

<p><strong>Preview 3 — Counting passwords, toy RSA encryption, and verifying our two grade scenarios (Chapters 4 &amp; 6):</strong> Python's built-in <code>pow(base, exp, mod)</code> computes modular exponentiation and modular inverses directly — the exact arithmetic powering RSA (1977). Before running the code, here is what the 6 short RSA variables stand for:</p>
<ul>
  <li><code>p, q</code> — two secret prime numbers you pick (here <code>61</code> and <code>53</code>).</li>
  <li><code>n = p · q</code> (<code>3233</code>) — the public modulus shared in both the encryption and decryption keys.</li>
  <li><code>φ = (p − 1)(q − 1)</code> (<code>3120</code>) — Euler's totient count used to pair the two exponents.</li>
  <li><code>e</code> (<code>17</code>, public exponent) and <code>d</code> (<code>2753</code>, private exponent) — modular inverses of each other modulo <code>φ</code>, meaning <code>e · d ≡ 1 (mod φ)</code>. Python computes <code>d = pow(e, -1, phi)</code> in one call (note: negative exponents in <code>pow(e, -1, m)</code> require <strong>Python ≥ 3.8</strong>).</li>
</ul>
<p>You will learn <em>why</em> this math works in Chapter 4 — for now, just enjoy watching <code>101 → 1313 → 101</code> run live:</p>
<pre><code class="language-python">import math

# Part 1: Counting password keyspaces (Rule of Product)
pin_4 = 10 ** 4
code_6 = 36 ** 6  # 26 lowercase letters + 10 digits
print(f"4-digit PIN combinations:            {pin_4:,}")
print(f"6-char alphanumeric combinations:    {code_6:,}")
print(f"Ratio (6-char / 4-digit PIN):        {code_6 // pin_4:,}x")

# Part 2: Toy RSA round-trip (Modular Arithmetic)
p, q = 61, 53            # Two secret prime numbers
n = p * q                # Public modulus
phi = (p - 1) * (q - 1)  # Euler's totient value
e = 17                   # Public encryption exponent
assert math.gcd(e, phi) == 1
d = pow(e, -1, phi)      # Private decryption exponent (requires Python &gt;= 3.8)

message = 101
cipher = pow(message, e, n)
decoded = pow(cipher, d, n)
assert decoded == message

print(f"Toy RSA keys: n = {n}, phi = {phi}, e = {e}, d = {d}")
print(f"Encrypt {message} -&gt; {cipher} -&gt; Decrypt -&gt; {decoded}")

# Part 3: Verify MAD101 weighted grade examples
# Weights: PT 30%, Assignment 20%, Programming Assignment 10%, FE 40%
s1_total = 0.30 * 7.0 + 0.20 * 8.0 + 0.10 * 8.0 + 0.40 * 5.0
s2_total = 0.30 * 8.0 + 0.20 * 9.0 + 0.10 * 9.0 + 0.40 * 3.5
print(f"Scenario 1 (PT=7, A=8, PA=8, FE=5.0): total = {s1_total:.2f} -&gt; PASS")
print(f"Scenario 2 (PT=8, A=9, PA=9, FE=3.5): total = {s2_total:.2f} -&gt; FAIL (FE &lt; 4.0)")</code></pre>
<div class="out">4-digit PIN combinations:            10,000
6-char alphanumeric combinations:    2,176,782,336
Ratio (6-char / 4-digit PIN):        217,678x
Toy RSA keys: n = 3233, phi = 3120, e = 17, d = 2753
Encrypt 101 -&gt; 1313 -&gt; Decrypt -&gt; 101
Scenario 1 (PT=7, A=8, PA=8, FE=5.0): total = 6.50 -&gt; PASS
Scenario 2 (PT=8, A=9, PA=9, FE=3.5): total = 6.50 -&gt; FAIL (FE &lt; 4.0)</div>
<p>Notice two remarkable takeaways from 25 lines of Python: switching from a 4-digit PIN to a 6-character lowercase+digit code multiplies the search space by <strong>more than 217,678 times</strong>, and raising <code>101</code> to the 17th power modulo 3233 scrambles it into <code>1313</code>, which raising to the private exponent 2753 modulo 3233 restores back to <code>101</code> without a single rounding error. (In real systems RSA uses huge primes and standardised padding — see <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography · 5.2</a>.)</p>

<h3>10. Semester-long project (Programming Assignment): build your <code>discrete-toolkit</code></h3>
<p>Remember that 10% of MAD101 is a <strong>Programming Assignment</strong> (LO3, LO4, LO7, LO8 — algorithms, number theory, graphs and trees) where at least half the grade is evaluated in class. Instead of scrambling in the final week, every chapter on this site ends with a <strong>Lab + Project Milestone</strong> (starting at <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">Milestone 1</a> and finishing with full integration and defense at <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">Final Milestone 9.3</a>). At each milestone you add one tested Python module (with <code>assert</code> unit tests) to a single cohesive application you choose right now:</p>

<table>
  <thead>
    <tr><th>#</th><th>Suggested application topic</th><th>Core MAD101 modules you build</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>RBAC (Role-Based Access Control — permissions by user role) Rule Verifier</strong></td><td>Truth-table equivalence checker, De Morgan simplifier, set operations on user/role permissions (Ch 1, 2, 3)</td></tr>
    <tr><td>2</td><td><strong>Conflict-Free Exam Timetable Scheduler</strong></td><td>Conflict graph builder, degree &amp; bipartite checks, greedy graph colouring (picking the first free colour vertex by vertex) to minimise exam slots (Ch 2, 6, 7)</td></tr>
    <tr><td>3</td><td><strong>FPTU Campus &amp; Dormitory Shortest-Path Navigator</strong></td><td>Weighted campus graph (hypothetical distances), step-by-step Dijkstra shortest path, Prim/Kruskal fibre layout (Ch 3, 7, 8)</td></tr>
    <tr><td>4</td><td><strong>Huffman Text Compressor &amp; Decompressor</strong></td><td>Character frequency counter, Huffman prefix-tree builder via <code>heapq</code>, bitstream encoder/decoder with exact round-trip check (Ch 5, 6, 8)</td></tr>
    <tr><td>5</td><td><strong>Toy RSA Encrypted Messenger</strong></td><td>Primality test, extended Euclidean algorithm, fast modular exponentiation, key generation &amp; encrypt/decrypt CLI (Ch 3, 4, 5)</td></tr>
    <tr><td>6</td><td><strong>Password Strength &amp; Keyspace Analyser</strong></td><td>Rule of product, permutations/combinations, inclusion–exclusion filters, brute-force time estimator (Ch 2, 3, 6)</td></tr>
    <tr><td>7</td><td><strong>Custom topic (Your own choice)</strong></td><td>Propose your own project (for example, an <code>npm</code> dependency-graph cycle detector, a postfix expression evaluator, or a lab-network cabling planner) using at least 4 MAD101 algorithms for AI / lecturer approval</td></tr>
  </tbody>
</table>

<div class="callout ok"><strong>Your first action today:</strong> Pick one of the six topics above — or write a 3-line proposal for your own topic — and <strong>register your capstone project topic below</strong> so you are ready to ship Milestone 1 at the end of Chapter 1.</div>

<h3>★ Going deeper (outside the syllabus — not on the exam)</h3>
<p><em>Note: This short section is outside the FLM syllabus and is NOT tested in PT or FE.</em> As you go through Chapters 3, 7 and 8, you will notice something strange. Finding a shortest path (Dijkstra) or a minimum spanning tree (Prim/Kruskal) runs fast — in polynomial time — even on graphs with thousands of vertices. Yet a tiny change to the question — "visit every vertex <em>once</em> with minimum total distance" (the <strong>Travelling Salesperson</strong> problem — finding the shortest tour through all cities) or "colour this exam-conflict graph with the fewest possible time slots" — has no known fast algorithm for all inputs. Whether fast general algorithms exist for those problems is the famous open <strong>P vs NP</strong> problem in computer science. Keeping that distinction in mind explains why real engineers sometimes use greedy approximations or heuristics instead of chasing a perfect solution.</p>

<h3>How teams use this at work</h3>
<p>In a real Node.js or Spring Boot team, nobody opens a whiteboard and shouts "let's apply Rosen Theorem 4.2" — yet the math runs inside the tools you touch every day. Code linters flag redundant boolean logic using De Morgan's laws; PostgreSQL's query planner turns SQL filters into relational/set operations and traverses B-tree indexes (multi-way balanced search trees); <code>npm</code> and Gradle construct directed dependency graphs to detect version cycles; <code>node:crypto</code> and Java JCA execute modular arithmetic inside every TLS handshake (the initial key-exchange setup of an HTTPS connection); and nginx compresses API payloads with DEFLATE/Huffman. Knowing the theory underneath means when something breaks or slows down, you diagnose the root cause instead of blindly pasting fixes.</p>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Q1: "Why is binary search O(log n) while linear search is O(n), and what assumption does binary search need?"</strong><br>
  <em>Short answer:</em> Linear search checks elements one by one (up to n iterations). Binary search halves the remaining search interval on every loop iteration, so after k iterations at most n / 2<sup>k</sup> items remain — giving O(log n) time. It requires the input to be <strong>sorted</strong> and support fast random access (like an array).</li>
  <li><strong>Q2: "How do you rewrite <code>!(isAdmin || isOwner)</code> without the outer negation, and what rule is that?"</strong><br>
  <em>Short answer:</em> <code>!isAdmin &amp;&amp; !isOwner</code>, by <strong>De Morgan's law</strong>: <code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code>. Forgetting to flip <code>||</code> to <code>&amp;&amp;</code> is a classic authorisation bug.</li>
  <li><strong>Q3: "When should you model a system as a tree vs a general graph?"</strong><br>
  <em>Short answer:</em> A tree is a connected graph with <strong>no cycles</strong> (and n − 1 edges for n vertices) — ideal for strict hierarchies like folders, DOM elements or org charts. Whenever relationships can loop or have multiple routes between two nodes (road maps, social networks, package dependencies with shared sub-packages), you need a general graph.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>Real MAD101 Progress Tests and Final Exams mix single-choice questions, <strong>"Choose TWO answers"</strong> items, and <code>None of the other choices is correct</code> traps — all written in English. Try these three quick warm-up items in real exam style:</p>
<ol>
  <li><strong>[Choose TWO answers — Logic wording, Ch 1 style]</strong> Let <code>p</code> = "the student passes MAD101" and <code>q</code> = "the student scores at least 4.0 on the Final Exam". Which <strong>TWO</strong> propositions are logically equivalent to <em>"p only if q"</em>?<br>
  A. <code>q → p</code> &nbsp;·&nbsp; B. <code>p → q</code> &nbsp;·&nbsp; C. <code>¬q → ¬p</code> &nbsp;·&nbsp; D. <code>p ↔ q</code> &nbsp;·&nbsp; E. None of the other choices is correct<br>
  <em>Short solution:</em> <strong>B and C</strong>. In Rosen's convention, <em>"p only if q"</em> translates to <code>p → q</code> (B), NOT the converse <code>q → p</code> (A). Its contrapositive <code>¬q → ¬p</code> (C — "if FE &lt; 4.0, you do not pass") has the exact same truth table.</li>
  <li><strong>[Single choice — Algorithm loop count, Ch 3 style]</strong> What is the maximum number of loop iterations (elements checked) binary search performs on a sorted list of <code>n = 1000</code> distinct integers in the worst case?<br>
  A. <code>1000</code> &nbsp;·&nbsp; B. <code>500</code> &nbsp;·&nbsp; C. <code>10</code> &nbsp;·&nbsp; D. <code>9</code> &nbsp;·&nbsp; E. None of the other choices is correct<br>
  <em>Short solution:</em> <strong>C (10)</strong>. Counting loop iterations (middle elements checked) uses the bound <code>⌊log<sub>2</sub> n⌋ + 1</code>: since <code>2<sup>9</sup> = 512 ≤ 1000 &lt; 1024 = 2<sup>10</sup></code>, we get <code>9 + 1 = 10</code> (forgetting <code>+ 1</code> leads to trap D). <em>Watch wording on Rosen-style exams: if a question asks for individual comparisons under Rosen 3.1/3.3 instead of loop iterations, each iteration uses 2 comparisons (about <code>2·log<sub>2</sub> n + 2</code> total).</em></li>
  <li><strong>[Single choice — MAD101 passing rule]</strong> A student has 90% attendance and scores <code>PT = 8.0</code>, <code>A = 9.0</code>, <code>PA = 9.0</code>, and <code>FE = 3.5</code>. Does this student pass MAD101?<br>
  A. Yes, weighted total is <code>6.50 ≥ 5.0</code> &nbsp;·&nbsp; B. No, <code>FE &lt; 4.0</code> even though weighted total is <code>6.50</code> &nbsp;·&nbsp; C. Yes, all coursework scores are ≥ 8.0 &nbsp;·&nbsp; D. No, weighted total is below <code>5.0</code><br>
  <em>Short solution:</em> <strong>B</strong>. Weighted total = <code>0.30·8.0 + 0.20·9.0 + 0.10·9.0 + 0.40·3.5 = 6.50</code>, but <code>FE = 3.5 &lt; 4.0</code> fails the mandatory Final Exam floor.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Work by hand first (5 min):</strong> On paper, write the 4-row truth table for <code>¬(p ∨ q)</code> and <code>¬p ∧ ¬q</code> and verify they match on all 4 rows. Then calculate the weighted MAD101 total for a student with PT = 6.0, A = 7.0, PA = 8.0, FE = 4.0 and check whether all four passing gates are met (expected: 0.30·6 + 0.20·7 + 0.10·8 + 0.40·4 = 1.8 + 1.4 + 0.8 + 1.6 = <strong>5.60 → PASS</strong>).</li>
    <li><strong>Run Python on your machine (5 min):</strong> Save Preview 1 above as <code>01-bang-chan-tri.py</code> and run <code>python3 01-bang-chan-tri.py</code> (Mac/Linux) or <code>py 01-bang-chan-tri.py</code> (Windows). Confirm it prints <code>Total rows: 8</code> and <code>Disagreements: 2</code>. Then change <code>rule_2</code> to <code>(admin or author) and not (locked and not admin)</code> and run again — check that <code>Disagreements</code> drops to <code>0</code>!</li>
    <li><strong>Mark your 60-session calendar (3 min):</strong> Note the three Progress Test checkpoints (Session 18, Session 38, Session 60) and add a reminder right after Chapter 2 to jump to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic counting)</a> before PT1.</li>
    <li><strong>Choose your project topic (2 min):</strong> Pick one topic from Section 10 (or draft your custom 3-line proposal) and register your capstone project topic below.</li>
  </ol>
  <p><strong>Done when:</strong> you have verified the 5.60 passing calculation on paper, seen <code>Disagreements: 2</code> (and then <code>0</code> after your edit) in your terminal, marked Lesson 6.2 before PT1 on your study plan, and chosen your <code>discrete-toolkit</code> application topic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Discrete mathematics</span><span class="v">The study of distinct, separated, countable mathematical structures (logic, integers, sets, graphs, trees) — the math native to computers.</span></div>
  <div class="kv"><span class="k">Proposition</span><span class="v">A declarative statement that is either True or False, but not both.</span></div>
  <div class="kv"><span class="k">Truth table</span><span class="v">A complete table listing all 2<sup>n</sup> True/False combinations of n variables and the resulting value of a logical expression.</span></div>
  <div class="kv"><span class="k">Big-O notation</span><span class="v">A way to describe an upper bound on how fast an algorithm's step count grows as input size n increases.</span></div>
  <div class="kv"><span class="k">Modular arithmetic</span><span class="v">Integer arithmetic focusing on remainders upon division by a modulus m — foundational to hashing and RSA.</span></div>
  <div class="kv"><span class="k">Graph &amp; Tree</span><span class="v">A graph models vertices connected by edges; a tree is a connected graph with no cycles (n vertices, n − 1 edges).</span></div>
  <div class="kv"><span class="k">CLO (Course Learning Outcome)</span><span class="v">One of 8 official skills in FPTU's MAD101 syllabus that Progress Tests, Assignments and the Final Exam evaluate.</span></div>
  <div class="kv"><span class="k">Rosen convention</span><span class="v">The exact notation and definitions in Kenneth Rosen's textbook (e.g., 0 ≤ a mod d &lt; d even when a is negative) followed by FPTU exams.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Discrete mathematics studies separated, countable objects (bits, integers, sets, graphs, trees) — complementing continuous calculus (MAE101) and powering everyday software.</li>
  <li>Its core tools come from concrete breakthroughs: Euclid (~300 BCE), Euler (1736), Boole (1847/1854), Frege (1879), Shannon (1937), Huffman (1952), Kruskal/Prim (1956/1957), Dijkstra (1959), Knuth (1976) and RSA (1977).</li>
  <li>No prerequisite course is required; only high-school math and basic Python standard-library scripting (taught step by step) are needed.</li>
  <li>Follow the real PT1 order: finish Chapters 1 and 2, then jump to Lesson 6.2 (Basic Counting) before Progress Test 1 at session 18 — do not wait until after Chapter 5.</li>
  <li>Pass all four gates: ≥ 80% attendance, every grade component &gt; 0, Final Exam ≥ 4.0, and weighted total ≥ 5.0 (PT 30% + Assignments 20% + Programming Assignment 10% + FE 40%).</li>
  <li>Build your semester-long <code>discrete-toolkit</code> project milestone by milestone and register your topic today, then jump into Chapter 1!</li>
</ul>

<h3>📚 Complete resources</h3>
<a class="link-card" href="https://www.mheducation.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">McGraw-Hill — Kenneth H. Rosen, Discrete Mathematics and Its Applications</span><span class="lc-sub">Official publisher of the primary MAD101 textbook (7th/6th edition, ISBN 978-0073383095). Practise the odd-numbered exercises at the end of every section.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture videos, notes and problem sets covering proofs, induction, number theory, graphs and counting.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — itertools</span><span class="lc-sub">Standard-library reference for product, permutations and combinations — your built-in verification engine for logic and counting.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc1951" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 1951 — DEFLATE Compressed Data Format (1996)</span><span class="lc-sub">The official Internet specification showing how Huffman prefix codes (Chapter 8) power gzip, zip and PNG compression.</span></span>
</a>
<a class="link-card" href="https://maxima.sourceforge.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Maxima — Computer Algebra System</span><span class="lc-sub">Open-source symbolic math tool listed in FPTU's MAD101 syllabus alongside programming languages for checking algebra and number theory.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Real PT &amp; FE practice sets</span><span class="lc-sub">Timed Progress Test and 50-question Final Exam practice sets on this platform to train speed and accuracy.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next step: Lesson 1.3 — Propositions, connectives and truth tables</span><span class="lc-sub">Dive into Chapter 1 and master the conditional connective (p → q) that trips up almost every beginner.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Mục 0 · Bài 0.5 · Bắt đầu tại đây</span>
<h2>Bắt đầu tại đây — toán rời rạc là gì, vì sao lập trình viên cần, và MAD101 học thế nào</h2>
<p class="lead">Chào mừng bạn đến với MAD101. Nếu bạn từng mở sách ra, thấy một trang đầy ký hiệu ∀, ∃, Σ, mod rồi tự hỏi mấy thứ này liên quan gì tới việc viết Node.js, Spring Boot hay SQL, thì bài này chính là cánh cửa đầu tiên dành cho bạn. Trong khoảng hai mươi phút, bạn sẽ hiểu rõ toán rời rạc thật ra là gì, nó sinh ra từ đâu, các hệ thống thật trên mạng đang dùng nó thế nào, thứ tự học chuẩn cho 60 buổi để không bị "úp sọt" ở Progress Test 1, và dự án Python bạn sẽ tự tay dựng suốt từ Chương 1 tới cuối kỳ.</p>
<p>Các bài <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-gioi-thieu">0.1</a> tới <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-tai-lieu">0.4</a> đã giới thiệu tóm tắt khung môn, cột điểm và 8 chuẩn đầu ra. Bài này ghép toàn bộ bức tranh đó lại ở mức sâu hơn — nối giáo trình Kenneth Rosen, lịch 60 buổi trên FLM của FPTU, mã Python chạy thật trên máy bạn và đúng dạng đề thi trắc nghiệm tiếng Anh bạn sắp gặp.</p>

<h3>1. "Rời rạc" đối lập "liên tục" — toán rời rạc là gì và ra đời từ đâu</h3>
<p>Tạm gác định nghĩa hàn lâm sang một bên. Hãy so sánh một <strong>chiếc cầu thang bậc</strong> với một <strong>con dốc trơn</strong>. Trên con dốc, bạn có thể đứng ở độ cao 1.0 m, 1.01 m, 1.0007 m — giữa hai độ cao bất kỳ luôn chen thêm được vô số độ cao ở giữa. Đó là <strong>liên tục</strong> (continuous). Còn trên cầu thang, bạn chỉ đứng được ở bậc 1, bậc 2 hoặc bậc 3 — không có chuyện đứng ở "bậc 2.4". Đó là <strong>rời rạc</strong> (discrete): các đối tượng tách biệt, đếm được từng phần tử.</p>
<p>Nhìn quanh một ngày đi học ở FPTU, bạn thấy ngay sự phân chia này. Nhiệt độ trong phòng học thay đổi mượt mà theo thời gian (liên tục). Số sinh viên ngồi trong lớp là số nguyên — 29 hoặc 30 bạn, không bao giờ là 29.5 bạn (rời rạc). Kim đồng hồ cơ quét trơn tru; đồng hồ điện tử nhảy từng giây một (rời rạc). Máy tính là một cỗ máy rời rạc từ tận tầng phần cứng: mọi bit chỉ là 0 hoặc 1, mọi địa chỉ bộ nhớ là số nguyên, mọi điểm ảnh nằm trên lưới rời rạc, và mọi chương trình chạy từng bước một.</p>
<p>Ở FPTU, môn <a href="/academy/courses/mathematics-for-engineering">MAE101 (Toán cho kỹ thuật)</a> dạy toán liên tục — giới hạn, đạo hàm, tích phân trên các đường cong trơn. <strong>MAD101 (Toán rời rạc — Discrete Mathematics)</strong> dạy nửa còn lại: logic, tập hợp, hàm số, số nguyên, phép đếm, thuật toán, đồ thị và cây. Chính vì vậy toán rời rạc là ngôn ngữ toán "bản địa" của khoa học máy tính.</p>

<table>
  <thead>
    <tr><th>Góc nhìn</th><th>Toán liên tục (MAE101)</th><th>Toán rời rạc (MAD101)</th></tr>
  </thead>
  <tbody>
    <tr><td>Hình ảnh đời thường</td><td>Con dốc trơn, kim đồng hồ cơ, mực nước dâng</td><td>Cầu thang bậc, đồng hồ điện tử, số ghế trong lớp học</td></tr>
    <tr><td>Đối tượng chính</td><td>Số thực (ℝ), đường cong mượt, giới hạn, tốc độ biến thiên</td><td>Đúng/Sai (Boolean), số nguyên (ℤ), tập hữu hạn, chuỗi ký tự, đồ thị, cây</td></tr>
    <tr><td>Câu hỏi điển hình</td><td>Đường cong đang dốc bao nhiêu tại x = 2? Diện tích dưới đường cong là bao nhiêu?</td><td>Điều kiện này có luôn đúng không? Có bao nhiêu mật khẩu hợp lệ? Đường ngắn nhất từ A tới Z dài bao nhiêu?</td></tr>
    <tr><td>Phần mềm dùng ở đâu</td><td>Mô phỏng vật lý, xử lý tín hiệu, tối ưu đạo hàm trong ML</td><td>Điều kiện if, truy vấn SQL, đánh giá Big-O, hàm băm, mật mã, định tuyến, trình biên dịch, nén dữ liệu</td></tr>
  </tbody>
</table>

<p>Toàn bộ 8 chương của MAD101 gom gọn vào 3 tầng kiến thức liền mạch (bạn có thể xem danh sách 8 chuẩn đầu ra CLO ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-chuan-dau-ra">Bài 0.3</a>):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Suy luận &amp; dữ liệu (Ch 1–2)</span><span class="lz-v">Logic mệnh đề, bảng chân trị, lượng từ, quy tắc suy diễn, tập hợp, hàm số, dãy và tổng — ngôn ngữ để phát biểu mọi thứ chính xác tuyệt đối.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Thuật toán &amp; số học (Ch 3–5)</span><span class="lz-v">Mã giả, Big-O, chia hết, số học mô-đun, số nguyên tố, quy nạp và đệ quy — cách chương trình tính toán, chứng minh đúng và chạy nhanh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đếm &amp; mạng lưới (Ch 6–8)</span><span class="lz-v">Quy tắc đếm, hoán vị, tổ hợp, hệ thức truy hồi, đồ thị, đường đi ngắn nhất, cây, mã Huffman và cây khung — mô hình hoá lựa chọn và kết nối.</span></div>
</div>

<p>Toán rời rạc không phải thứ giáo sư bịa ra để làm khó sinh viên IT. Nó hình thành suốt hơn hai nghìn năm để giải những bài toán rất cụ thể — và hầu như mọi mốc lịch sử lớn dưới đây đều ứng với đúng một chương bạn sắp học:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khoảng 300 TCN · Euclid — bộ "Cơ sở" (Elements)</div><div class="lz-nsub">Trình bày thuật toán Euclid tìm ước chung lớn nhất (gcd) và chứng minh kinh điển rằng có vô số số nguyên tố (Chương 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1736 · Leonhard Euler — Bảy cây cầu Königsberg</div><div class="lz-nsub">Giải bài toán liệu có thể đi qua đúng một lần mỗi cây cầu trong bảy cây cầu thành Königsberg bằng cách quy đất liền thành đỉnh và cầu thành cạnh — khai sinh lý thuyết đồ thị (Chương 7).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1847 &amp; 1854 · George Boole — Đại số Boole</div><div class="lz-nsub">Qua hai tác phẩm <em>The Mathematical Analysis of Logic</em> (1847) và <em>The Laws of Thought</em> (1854), Boole biến suy luận Đúng/Sai thành phép tính đại số (Chương 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1857 · Hamilton &amp; 1879 · Frege</div><div class="lz-nsub">William Rowan Hamilton tạo trò chơi Icosian (gốc chu trình Hamilton, Chương 7). Gottlob Frege công bố <em>Begriffsschrift</em> (1879), đặt nền móng cho logic vị từ và lượng từ (Chương 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">1937 · Claude Shannon — mạch chuyển mạch</div><div class="lz-nsub">Luận văn thạc sĩ của Shannon chứng minh đại số Boole mô tả thẳng mạch rơ-le và mạch chuyển mạch điện tử — cây cầu biến logic thuần tuý thành máy tính số (Chương 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">1952–1959 · Huffman, Kruskal, Prim &amp; Dijkstra</div><div class="lz-nsub">David Huffman công bố mã tiền tố tối ưu (1952, Chương 8); Joseph Kruskal (1956) và Robert Prim (1957) công bố thuật toán cây khung nhỏ nhất (Chương 8); Edsger Dijkstra công bố thuật toán đường đi ngắn nhất (1959, Chương 7).</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">1976 · Knuth &amp; 1977 · RSA</div><div class="lz-nsub">Bài báo năm 1976 <em>"Big Omicron and Big Omega and Big Theta"</em> của Donald Knuth chuẩn hoá ký hiệu Ω, Θ bên cạnh Big-O (Chương 3). Năm 1977, Rivest, Shamir và Adleman công bố hệ mật khoá công khai RSA dựa trên số học mô-đun (Chương 4).</div></div></div>
</div>

<h3>2. Toán rời rạc nối với lập trình, CTDL&amp;GT, CSDL, mật mã và AI như thế nào</h3>
<p>Mỗi ngày viết backend, truy vấn cơ sở dữ liệu hay luyện phỏng vấn thuật toán, bạn đều đang đụng vào toán rời rạc mà có thể chưa gọi đúng tên nó. Bảng dưới đây nối từng mảng của MAD101 với công việc code hằng ngày, môn học tiếp theo ở FPTU và khoá chuyên sâu trên web:</p>
<table>
  <thead>
    <tr><th>Mảng trong MAD101</th><th>Trong code hằng ngày (Node.js / Java / SQL)</th><th>Môn FPTU liên quan</th><th>Học sâu ở /courses</th></tr>
  </thead>
  <tbody>
    <tr><td>Logic &amp; suy diễn (Ch 1)</td><td>Điều kiện <code>if</code>/<code>else</code>, luật phân quyền, rút gọn De Morgan (biến đổi điều kiện có dấu phủ định), viết test <code>assert</code></td><td><a href="/academy/courses/object-oriented-programming">PRO192</a></td><td><a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4</a></td></tr>
    <tr><td>Tập hợp, hàm &amp; tổng (Ch 2)</td><td>SQL <code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code>, <code>EXISTS</code>; khoá duy nhất; đếm tổng vòng lặp</td><td><a href="/academy/courses/introduction-to-databases">DBI202</a></td><td><a href="/courses/postgresql">PostgreSQL</a></td></tr>
    <tr><td>Big-O &amp; độ phức tạp (Ch 3)</td><td>Nhận ra vòng lặp lồng O(n<sup>2</sup>) chậm và đổi sang O(n log n) hay O(log n)</td><td><a href="/academy/courses/data-structures-and-algorithms">CSD201</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview · 0.1</a></td></tr>
    <tr><td>Số học &amp; mô-đun (Ch 4)</td><td>Ngăn băm (ánh xạ khoá vào ô mảng bằng <code>key % m</code>), chữ số kiểm tra ISBN, mật mã khoá công khai RSA</td><td>Các môn bảo mật &amp; backend</td><td><a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography · 5.2</a></td></tr>
    <tr><td>Quy nạp &amp; đệ quy (Ch 5)</td><td>Hàm đệ quy (duyệt cây, sắp xếp trộn) và chứng minh hàm dừng đúng</td><td><a href="/academy/courses/data-structures-and-algorithms">CSD201</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">DSA Interview · 5.2</a></td></tr>
    <tr><td>Đếm &amp; truy hồi (Ch 6)</td><td>Đếm không gian mật khẩu, đếm số ca kiểm thử, tính độ phức tạp chia để trị</td><td><a href="/academy/courses/statistics-and-probability">MAS291</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">DSA Interview · 8.2</a></td></tr>
    <tr><td>Đồ thị &amp; cây (Ch 7–8)</td><td>Tìm đường ngắn nhất (Dijkstra), đồ thị phụ thuộc npm/Maven, cây DOM (cây phần tử HTML), BST (cây tìm kiếm nhị phân), nén Huffman</td><td><a href="/academy/courses/data-structures-and-algorithms">CSD201</a> · <a href="/academy/courses/nwc204-computer-networking">NWC204</a></td><td><a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">DSA Interview · 7.4</a></td></tr>
  </tbody>
</table>

<p><strong>Nếu đổi một dấu ngoặc hay một phép toán thì sao — và góc nhìn kẻ xấu:</strong> Giả sử bạn viết middleware phân quyền (đoạn mã kiểm tra request trước khi xử lý) cho API sửa bài viết trên <code>cuongthai.com</code> (tình huống minh hoạ): chỉ cho sửa khi là Admin, hoặc là Tác giả và bài chưa bị Khoá. Chỉ cần đặt sai cặp ngoặc từ <code>admin || (author &amp;&amp; !locked)</code> thành <code>(admin || author) &amp;&amp; !locked</code>, chính Admin cũng bị khoá quyền sửa bài đã khoá! Tệ hơn nữa, nếu bạn phủ định một điều kiện chặn mà quên luật De Morgan (không đổi đúng giữa <code>&amp;&amp;</code> và <code>||</code>), kẻ xấu dùng tài khoản thường có thể đi lọt qua chốt kiểm tra quyền (ví dụ: sửa được bài đã khoá). Tương tự trong bảo mật: kẻ tấn công dò vét cạn mật khẩu thực chất đang chạy đua với một công thức đếm ở Chương 6, còn khoá RSA dùng số nguyên tố quá nhỏ sẽ bị phân tích thừa số chỉ trong tích tắc bằng số học Chương 4. Học toán rời rạc giúp bạn <em>tính ra con số chắc chắn</em> thay vì đoán mò "chắc là ổn".</p>

<h3>3. Nền cần có — đừng sợ ký hiệu, không cần lập trình giỏi</h3>
<p>Theo syllabus chính thức trên FLM (sylID 13144), MAD101 <strong>không có môn tiên quyết</strong> — sinh viên ngành Kỹ thuật phần mềm học ngay kỳ 2. Bạn chỉ cần <strong>toán phổ thông</strong>: biến đổi đại số cơ bản, luỹ thừa, logarit, tập hợp và hàm số cơ bản. Bạn <strong>không cần lập trình giỏi</strong>: trên web ta dùng các đoạn Python 3 thư viện chuẩn rất ngắn để tự kiểm kết quả tính tay, và mọi dòng lệnh đều có giải thích. Nếu chưa từng cài Python, bạn chỉ cần xem nhanh <a href="/courses/python/learn?lessonSlug=py-0-1-cai-dat">Python · 0.1 Cài đặt</a> và <a href="/courses/python/learn?lessonSlug=py-0-2-script-dau-tien">0.2 Script đầu tiên</a> (hoặc môn nền <a href="/academy/courses/pfp191-programming-fundamentals-with-python">PFP191</a> / <a href="/academy/courses/prf193-programming-fundamentals">PRF193</a>).</p>
<p>Phần lớn người mới không ngại suy luận — họ ngại hai thứ: <strong>nhìn ký hiệu toán thấy choáng</strong> và <strong>đề thi viết bằng tiếng Anh</strong>. Hãy bỏ túi hai bảng giải mã ngay dưới đây:</p>

<div class="kv-grid">
  <div class="kv"><span class="k">Σ (đọc là "xích-ma")</span><span class="v">Nghĩa là "cộng hết lại". Ví dụ: Σ<sub>i=1..4</sub> i nghĩa là 1 + 2 + 3 + 4 = 10.</span></div>
  <div class="kv"><span class="k">∀ (đọc là "với mọi")</span><span class="v">Mọi phần tử trong miền đều thoả mãn. Chỉ cần MỘT phản ví dụ là sai ngay.</span></div>
  <div class="kv"><span class="k">∃ (đọc là "tồn tại")</span><span class="v">Có ít nhất một phần tử thoả mãn. Chỉ cần tìm ra ĐÚNG MỘT ví dụ là đúng ngay.</span></div>
  <div class="kv"><span class="k">¬, ∧, ∨, →, ↔</span><span class="v">Phủ định (KHÔNG), hội (VÀ), tuyển (HOẶC), kéo theo (NẾU… THÌ), tương đương (KHI VÀ CHỈ KHI).</span></div>
  <div class="kv"><span class="k">∈, ⊆, ∪, ∩, ∅</span><span class="v">"Thuộc", "là tập con của", hợp (lấy hết), giao (lấy phần chung), tập rỗng.</span></div>
  <div class="kv"><span class="k">a ≡ b (mod m)</span><span class="v">"a đồng dư với b theo mô-đun m" — tức a và b có cùng số dư khi chia cho m.</span></div>
  <div class="kv"><span class="k">⌊x⌋ và ⌈x⌉</span><span class="v">Hàm sàn (floor — làm tròn xuống số nguyên gần nhất: ⌊−1.2⌋ = −2) và hàm trần (ceiling — làm tròn lên: ⌈1.2⌉ = 2).</span></div>
  <div class="kv"><span class="k">O( ), Ω( ), Θ( )</span><span class="v">Cận trên (nhiều nhất), cận dưới (ít nhất), và cận chặt cho tốc độ tăng của hàm.</span></div>
</div>

<p><strong>Bảng từ khoá tiếng Anh trong đề thi MAD101 (PT &amp; FE) báo hiệu đúng dạng bài:</strong></p>
<table>
  <thead>
    <tr><th>Cụm tiếng Anh hay gặp trong đề</th><th>Nghĩa toán học chính xác</th><th>Chương &amp; bẫy cần chú ý</th></tr>
  </thead>
  <tbody>
    <tr><td><code>if and only if</code> (iff)</td><td>Khi và chỉ khi (<code>p ↔ q</code>, đúng cả hai chiều)</td><td>Ch 1 — mạnh hơn kéo theo một chiều <code>p → q</code></td></tr>
    <tr><td><code>p only if q</code></td><td>p chỉ khi q — dịch là <code>p → q</code> (KHÔNG phải <code>q → p</code>!)</td><td>Ch 1 — bẫy dịch câu hay sai nhất</td></tr>
    <tr><td><code>every, all, arbitrary, each</code></td><td>Lượng từ phổ dụng <code>∀</code> (với mọi)</td><td>Ch 1 — phân biệt với <code>some</code> (<code>∃</code>)</td></tr>
    <tr><td><code>valid argument</code> / <code>logical conclusion</code></td><td>Lập luận hợp lệ — kiểm bằng quy tắc suy diễn</td><td>Ch 1 — cẩn thận nguỵ biện đảo/nghịch</td></tr>
    <tr><td><code>at least</code> / <code>at most</code></td><td>Ít nhất (<code>≥</code>) / nhiều nhất (<code>≤</code>)</td><td>Ch 6 — thường giải nhanh bằng lấy bù (trừ đi trường hợp ngược lại)</td></tr>
    <tr><td><code>without replacement</code> / <code>distinct</code></td><td>Không hoàn lại / đôi một khác nhau (không lặp)</td><td>Ch 6 — dùng hoán vị/tổ hợp, không dùng n<sup>r</sup></td></tr>
    <tr><td><code>one-to-one</code> / <code>onto</code> / <code>bijection</code></td><td>Đơn ánh / toàn ánh / song ánh (có hàm ngược)</td><td>Ch 2 — luôn kiểm miền xác định (ℤ khác hẳn ℝ!)</td></tr>
    <tr><td><code>best big-O estimate</code> / <code>least integer n</code></td><td>Ước lượng Big-O chặt nhất (nhỏ nhất vẫn đúng)</td><td>Ch 3 — x<sup>2</sup> là O(x<sup>5</sup>), nhưng ước lượng tốt nhất là O(x<sup>2</sup>)</td></tr>
    <tr><td><code>relatively prime</code></td><td>Nguyên tố cùng nhau: <code>gcd(a, b) = 1</code></td><td>Ch 4 — điều kiện để có nghịch đảo mô-đun</td></tr>
    <tr><td><code>None of the other choices is correct</code></td><td>Không phương án nào đúng — rất hay là đáp án thật trong đề MAD101</td><td>Mọi chương — phải tính ra số, tuyệt đối đừng chọn bừa</td></tr>
  </tbody>
</table>

<h3>4. Học xong MAD101 bạn làm được gì?</h3>
<ul>
  <li><strong>Viết điều kiện <code>if</code> và luật phân quyền sạch, không bug ẩn:</strong> biết rút gọn điều kiện rối bằng luật De Morgan và kiểm vét cạn mọi trường hợp biên bằng bảng chân trị khi làm đồ án <a href="/academy/courses/software-development-project">SWP391</a> hay đi OJT ở FPT Software.</li>
  <li><strong>Đọc và ước lượng độ phức tạp thuật toán (Big-O):</strong> nhìn đoạn code là phát hiện vòng lặp lồng O(n<sup>2</sup>) dễ gây treo hệ thống khi dữ liệu tăng, và giải thích được vì sao đổi sang tìm nhị phân hay bảng băm lại nhanh hơn.</li>
  <li><strong>Thiết kế truy vấn SQL chắc tay:</strong> hiểu <code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code>, <code>WHERE</code> và <code>EXISTS</code> theo đúng bản chất tập hợp và lượng từ thay vì thử sai cho đến khi "thấy có vẻ đúng".</li>
  <li><strong>Nắm gốc các thuật toán phỏng vấn:</strong> đệ quy, tìm nhị phân, BFS/DFS, Dijkstra, cây tìm kiếm nhị phân (BST), Prim/Kruskal trở thành những ý tưởng có thể tự suy lại chứ không phải học thuộc lòng trước buổi phỏng vấn.</li>
  <li><strong>Vượt qua PT1, PT2, PT3 và Final Exam 50 câu một cách chủ động:</strong> đọc hiểu đề tiếng Anh, nhận diện đúng dạng câu và tự kiểm lại kết quả.</li>
  <li><strong>Có sản phẩm thực tế bỏ vào GitHub:</strong> một thư viện Python thuần (<code>discrete-toolkit</code>) kèm bộ test <code>assert</code> tự động, làm nền nộp Programming Assignment (10% điểm).</li>
</ul>

<h3>5. Những hệ thống thật đang chạy trên toán rời rạc (có nguồn)</h3>
<p>Toán rời rạc không nằm yên trong phòng thi. Ngay lúc bạn mở trình duyệt đọc trang này, ít nhất bốn hệ thống thật bên dưới đang chạy đúng những thuật toán trong môn học của bạn:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Định tuyến bản đồ &amp; mạng Internet</span><span class="lz-v">Ứng dụng chỉ đường mô hình hoá đường phố thành đồ thị có trọng số (ngã tư là đỉnh, đoạn đường là cạnh kèm thời gian đi) và tìm lộ trình ngắn nhất dựa trên họ thuật toán khởi nguồn từ <strong>Edsger Dijkstra (1959)</strong>. Các bộ định tuyến Internet dùng cùng nguyên lý trong giao thức định tuyến trạng thái liên kết (nơi router chia sẻ bản đồ đường nối) như <strong>OSPF</strong> (giao thức tìm đường ngắn nhất chuẩn mạng, đặc tả trong <a href="https://datatracker.ietf.org/doc/html/rfc2328" target="_blank" rel="noopener">IETF RFC 2328</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Nén dữ liệu web, file gzip/zip &amp; ảnh PNG</span><span class="lz-v">Chuẩn nén <strong>DEFLATE</strong> được đặc tả trong <a href="https://datatracker.ietf.org/doc/html/rfc1951" target="_blank" rel="noopener"><strong>IETF RFC 1951 (1996)</strong></a> kết hợp <strong>LZ77</strong> (thay các chuỗi lặp bằng tham chiếu ngược) với <strong>mã tiền tố Huffman (1952)</strong>. Mỗi khi máy chủ nginx (như trên <code>cuongthai.com</code>) gửi phản hồi có header <code>Content-Encoding: gzip</code>, cây mã Huffman đang thu gọn HTML và JSON trước khi truyền qua mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">HTTPS / TLS &amp; chữ ký số</span><span class="lz-v">Biểu tượng ổ khoá trên trình duyệt dựa vào số học mô-đun và mật mã khoá công khai — mở đường bởi hệ mật <strong>RSA (Rivest, Shamir, Adleman, 1977)</strong> — trong giao thức TLS 1.3 (<a href="https://datatracker.ietf.org/doc/html/rfc8446" target="_blank" rel="noopener">IETF RFC 8446</a>) để xác thực chứng chỉ máy chủ và bảo vệ dữ liệu khỏi nghe lén.</span></div>
  <div class="lz-layer"><span class="lz-k">Cơ sở dữ liệu &amp; trình quản lý gói</span><span class="lz-v">PostgreSQL và MySQL tăng tốc truy vấn bằng <strong>chỉ mục B-tree</strong> (cây cân bằng nhiều nhánh — dạng mở rộng thực tế của cây tìm kiếm nhị phân BST ở Chương 8; xem <a href="https://www.postgresql.org/docs/current/indexes-types.html" target="_blank" rel="noopener">tài liệu chính thức PostgreSQL — Index Types</a>); phép lọc và gộp SQL là phép toán tập hợp &amp; vị từ (Chương 1–2); <code>npm</code> và Maven dựng đồ thị phụ thuộc gói (Chương 7) để cài đúng thứ tự.</span></div>
</div>

<h3>6. Bản đồ học trên web — học trước, kèm và sau MAD101</h3>
<p>MAD101 không đứng lẻ loi mà là ngã tư mở đường cho toàn bộ nhóm môn chuyên ngành cốt lõi của bạn:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nền song song</span><span class="lz-t">Toán phổ thông + code cơ bản</span><span class="lz-d">Không cần môn tiên quyết. Học kèm <a href="/courses/python">Python</a> (hoặc <a href="/academy/courses/prf193-programming-fundamentals">PRF193</a>) để chạy kiểm bài; phân biệt góc nhìn liên tục ở <a href="/academy/courses/mathematics-for-engineering">MAE101</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Ngay bây giờ</span><span class="lz-t">MAD101 (8 chương)</span><span class="lz-d">Logic, tập hợp, Big-O, số học, quy nạp, đếm, đồ thị, cây + 8 lab + 8 quiz + Chương 9 ôn thi.</span></div>
  <div class="lz-step"><span class="lz-k">Học ngay sau</span><span class="lz-t">CSD201 · DBI202 · MAS291</span><span class="lz-d">Code các thuật toán này ở <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>, dùng tập hợp &amp; logic ở <a href="/academy/courses/introduction-to-databases">DBI202</a>, dùng lại phép đếm ở <a href="/academy/courses/statistics-and-probability">MAS291</a>.</span></div>
  <div class="lz-step"><span class="lz-k">Đi làm &amp; phỏng vấn</span><span class="lz-t">Các khoá /courses chuyên sâu</span><span class="lz-d">Đi sâu với <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-8-bat-dau-tai-day">DSA Interview</a>, <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-0-8-bat-dau-tai-day">Applied Cryptography</a>, <a href="/courses/postgresql">PostgreSQL</a> và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-1-ky-hieu">Math for ML</a>.</span></div>
</div>

<h3>7. Cách học 60 buổi — bảng ánh xạ FLM ↔ Rosen ↔ Web và thứ tự học thật</h3>
<p>Theo syllabus FLM (Quyết định 932/QĐ-ĐHFPT ngày 22/08/2025), MAD101 có 3 tín chỉ với tổng thời lượng <strong>150 giờ</strong>: gồm <strong>45 giờ trên lớp (60 buổi)</strong>, <strong>1 giờ thi cuối kỳ</strong> và <strong>104 giờ tự học</strong>. Bạn bắt buộc phải dự <strong>≥ 80% số giờ trên lớp</strong> (vắng quá 12/60 buổi sẽ bị cấm thi cuối kỳ).</p>
<p>Giáo trình chính là cuốn <strong>Kenneth H. Rosen, <em>Discrete Mathematics and Its Applications</em></strong> (NXB McGraw-Hill, bản 7 hoặc bản 6, ISBN 978-0073383095). Tài liệu phụ trong FLM gồm sách <em>Data Structures and Algorithms in Java</em> (bản 3) của Adam Drozdek, phần mềm đại số Maxima, slide trên lớp và ngân hàng câu hỏi. Toàn bộ bài học trên web dùng đúng ký hiệu và quy ước của Rosen để khớp hoàn toàn với đề thi trường.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Học thẳng một mạch Chương 1 → 2 → 3 → 4 → 5 → 6 sẽ bị thiếu bài khi thi Progress Test 1!</strong> Trên web, phần Đếm nằm ở Chương 6 để gom chung Đếm cơ bản và Hệ thức truy hồi. Tuy nhiên theo lịch FLM của trường, <strong>Nguyên lý đếm cơ bản (FLM 5.1, Rosen 6.1)</strong> được học ở <strong>buổi 15–16</strong> và ra ngay trong <strong>Progress Test 1 (buổi 18)</strong>! Vì vậy thứ tự học thật phải là: <strong>Chương 1 → Chương 2 → nhảy sang Bài <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2 Nguyên lý đếm cơ bản</a> (kèm bài 6.3 bổ trợ) → thi PT1</strong>. Xong PT1 mới quay về Chương 3 ôn cho PT2.</p></div>

<p><strong>Bảng ánh xạ đầy đủ FLM ↔ Giáo trình Rosen (bản 7) ↔ Chương/Bài Web ↔ Buổi học &amp; Kỳ thi:</strong></p>
<table>
  <thead>
    <tr><th>Số mục FLM</th><th>Mục sách Rosen</th><th>Chương &amp; bài trên web</th><th>Buổi FLM</th><th>Thi ở kỳ</th></tr>
  </thead>
  <tbody>
    <tr><td>1.1–1.5 Logic &amp; Suy diễn</td><td>1.1–1.6</td><td>Ch 1 (1.1–1.9)</td><td>Buổi 1–8</td><td>PT1 · A1 · FE</td></tr>
    <tr><td>2.1–2.4 Tập hợp, Hàm, Dãy</td><td>2.1–2.4</td><td>Ch 2 (2.1–2.8)</td><td>Buổi 9–14</td><td>PT1 · A1 · FE</td></tr>
    <tr><td><strong>5.1 Nguyên lý đếm cơ bản</strong></td><td><strong>6.1</strong></td><td><strong>Ch 6 (6.1–6.2, +6.3 bổ trợ)</strong></td><td><strong>Buổi 15–16</strong></td><td><strong>PT1 · A1 · FE</strong></td></tr>
    <tr><td>Ôn tập &amp; Progress Test 1</td><td>—</td><td>PT1 (Ch 1 + Ch 2 + 6.2)</td><td>Buổi 17–18</td><td><strong>PT1 (Buổi 18)</strong></td></tr>
    <tr><td>3.1–3.3 Thuật toán &amp; Độ phức tạp</td><td>3.1–3.3</td><td>Ch 3 (3.1–3.6)</td><td>Buổi 19–21</td><td>PT2 · A2 · PA · FE</td></tr>
    <tr><td>3.4–3.6 Số nguyên, Nguyên tố, GCD, Mod</td><td>4.1–4.3, 4.5, 4.6</td><td>Ch 4 (4.1–4.8)</td><td>Buổi 22–28</td><td>PT2 · A2 · PA · FE</td></tr>
    <tr><td>4.1–4.4 Quy nạp &amp; Đệ quy</td><td>5.1–5.4</td><td>Ch 5 (5.1–5.7)</td><td>Buổi 29–34</td><td>PT2 · A2 · FE</td></tr>
    <tr><td>7.1, 7.3 Hệ thức truy hồi &amp; Chia để trị</td><td>8.1, 8.3</td><td>Ch 6 (6.4–6.7)</td><td>Buổi 35–36</td><td>PT2 · A2 · FE</td></tr>
    <tr><td>Ôn tập &amp; Progress Test 2</td><td>—</td><td>PT2 (Ch 3–5 + 6.4–6.5)</td><td>Buổi 37–38</td><td><strong>PT2 (Buổi 38)</strong></td></tr>
    <tr><td>9.1–9.6 Đồ thị &amp; Đường đi ngắn nhất</td><td>10.1–10.6</td><td>Ch 7 (7.1–7.9)</td><td>Buổi 39–48</td><td>PT3 · PA · FE</td></tr>
    <tr><td>10.1–10.5 Cây, Huffman, Cây khung nhỏ nhất</td><td>11.1–11.5</td><td>Ch 8 (8.1–8.8)</td><td>Buổi 49–58</td><td>PT3 · PA · FE</td></tr>
    <tr><td>Ôn tập &amp; Progress Test 3</td><td>—</td><td>PT3 (Ch 7–8)</td><td>Buổi 59–60</td><td><strong>PT3 (Buổi 60)</strong></td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Các phần trong Rosen mà FLM BỎ (đừng mất thời gian cày khi ôn thi):</strong> mạch logic (1.2), tính thoả được mệnh đề (1.3), hàm bộ phận (2.3), hệ thức truy hồi trong mục 2.4, nhân ma trận &amp; các mô hình thuật toán (3.3), quy hoạch động trong 8.1, và giải hệ thức truy hồi tuyến tính bằng phương trình đặc trưng (Rosen 8.2). Tập trung sức vào đúng bảng trên!</div>

<p><strong>Quy trình tự học hiệu quả mỗi mục Rosen (4 bước lặp đều):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc chuẩn định nghĩa</span><span class="lz-d">Chú ý quy ước Rosen (ví dụ: <code>−11 mod 3 = 1</code> vì số dư luôn thoả 0 ≤ r &lt; d, khác toán tử <code>%</code> của C/Java).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính tay trên giấy</span><span class="lz-d">Tự làm lại ví dụ trong bài và 3–5 bài tập đánh số LẺ ở cuối mục sách Rosen (sách có sẵn đáp án các bài lẻ ở cuối cuốn).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm lại bằng Python</span><span class="lz-d">Chạy script thư viện chuẩn để đối chiếu đáp số tính tay và thử các trường hợp biên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quiz chương &amp; Phòng thi</span><span class="lz-d">Làm bộ Quiz 8 câu cuối chương, rồi bấm giờ luyện đề thật tại <a href="/exam?course=MAD101">Phòng thi MAD101</a>.</span></div>
</div>

<h3>8. Cách tính điểm, điều kiện qua môn và thực tế phòng thi</h3>
<p>Bài <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-dieu-kien-qua-mon">0.2</a> đã tóm tắt các cột điểm; dưới đây là công thức đầy đủ và cách bốn cửa qua môn hoạt động trên thang điểm 10:</p>

<div class="formula"><span class="lbl">Công thức điểm tổng kết MAD101 (thang 10)</span>Tổng = 0.30 · PT<sub>tb</sub> + 0.20 · A<sub>tb</sub> + 0.10 · PA + 0.40 · FE</div>
<ul>
  <li><strong>PT<sub>tb</sub></strong> — trung bình 3 bài Progress Test (mỗi bài 15 câu trắc nghiệm / 30 phút; tổng trọng số 30%).</li>
  <li><strong>A<sub>tb</sub></strong> — trung bình 2 bài Assignment (tổng trọng số 20%; mỗi chương ≥ 5 bài; phần làm ở nhà ≤ 50%, phần đánh giá trên lớp ≥ 50%).</li>
  <li><strong>PA</strong> — 1 bài Programming Assignment (trọng số 10%; phủ LO3, LO4, LO7, LO8; sản phẩm mã nguồn ≤ 50% điểm, phần còn lại giảng viên đánh giá trực tiếp trên lớp).</li>
  <li><strong>FE</strong> — Thi cuối kỳ Final Exam (trọng số 40%; 50 câu chấm máy / 60 phút, phủ mọi chương đã học với ít nhất 6 câu/chương; khoảng 10% câu hướng mục tiêu ABET a2; có dạng câu chọn HAI đáp án).</li>
</ul>

<table>
  <thead>
    <tr><th>Thành phần</th><th>Trọng số</th><th>Phạm vi (FLM / Web / LO)</th><th>Hình thức &amp; lưu ý quan trọng</th></tr>
  </thead>
  <tbody>
    <tr><td>Progress Test ×3</td><td>30%</td><td>PT1: LO1, LO2, LO6 — FLM Ch 1, 2, 5.1 (Web Ch 1, 2, 6.2)<br>PT2: LO3–LO6 — FLM Ch 3, 4, 7 (Web Ch 3–5, 6.4–6.5)<br>PT3: LO7, LO8 — FLM Ch 9, 10 (Web Ch 7–8)</td><td>15 câu / 30 phút tại buổi 18, 38, 60</td></tr>
    <tr><td>Assignment ×2</td><td>20%</td><td>A1: LO1, LO2, LO6 — FLM Ch 1, 2, 5 (Web Ch 1, 2, 6.2)<br>A2: LO3–LO6 — FLM Ch 3, 4, 7 (Web Ch 3–5, 6.4–6.5)</td><td>≥ 5 bài/chương; ở nhà ≤ 50%, trên lớp ≥ 50%</td></tr>
    <tr><td>Programming Assignment ×1</td><td>10%</td><td>LO3, LO4, LO7, LO8 — FLM Ch 3, 4, 9, 10 (Web Ch 3–5, 7–8)</td><td>Viết mã cài thuật toán; mã nguồn ≤ 50%, còn lại chấm trên lớp</td></tr>
    <tr><td>Final Exam (FE)</td><td>40%</td><td>Mọi chương (≥ 6 câu/chương)</td><td>50 câu / 60 phút chấm máy; sàn tối thiểu <strong>≥ 4.0</strong></td></tr>
  </tbody>
</table>

<p><strong>Bốn cửa bắt buộc để qua môn:</strong> (1) dự ≥ 80% số buổi trên lớp, (2) mọi cột điểm thành phần phải <strong>&gt; 0</strong>, (3) điểm Final Exam <strong>≥ 4.0</strong>, và (4) điểm tổng kết <strong>≥ 5.0</strong>. Trước kỳ thi, nhớ đọc thêm hai bài chiến lược làm bài bấm giờ ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-1-cach-lam-pt">Bài 9.1 (Cách làm PT)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-2-cach-lam-fe">Bài 9.2 (Cách làm FE)</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Điểm quá trình cao là gánh được FE" (và thói quen chép bài Assignment).</strong> Xem hai kịch bản đã kiểm bằng Python ngay dưới đây: Bạn 1 có PT = 7.0, A = 8.0, PA = 8.0, FE = 5.0 → Tổng = <strong>6.50 (QUA MÔN)</strong>. Bạn 2 điểm quá trình còn cao hơn (PT = 8.0, A = 9.0, PA = 9.0) nhưng FE bị tụt xuống 3.5 → Tổng cũng đúng <strong>6.50 — nhưng VẪN TRƯỢT</strong> vì FE &lt; 4.0! Ngoài ra, vì ≥ 50% điểm Assignment và Programming Assignment được chấm <em>trên lớp</em>, chép lời giải hay chép code mà không tự giải thích được sẽ mất ngay nửa số điểm.</p></div>

<h3>✍ Ví dụ tính tay từng bước (trước khi kiểm bằng Python)</h3>
<p>Trong mọi bài học MAD101, hãy luôn tự tính tay một trường hợp nhỏ trên giấy trước để hiểu bản chất con số, rồi mới chạy Python để kiểm đủ bảng hoặc cỡ dữ liệu lớn.</p>
<p><strong>Ví dụ tính tay 1 — Kiểm một dòng của luật phân quyền 3 biến:</strong> Xét hai luật sửa bài trên <code>cuongthai.com</code> ở Mục 2 tại dòng <code>admin = True (T)</code>, <code>author = False (F)</code>, <code>locked = True (T)</code>.</p>
<ul>
  <li><strong>Luật đúng ý <code>R<sub>1</sub> = admin ∨ (author ∧ ¬locked)</code>:</strong><br>
  Bước 1: <code>¬locked = ¬T = F</code>.<br>
  Bước 2: <code>author ∧ ¬locked = F ∧ F = F</code>.<br>
  Bước 3: <code>admin ∨ F = T ∨ F = </code><strong>T (cho phép sửa)</strong>.</li>
  <li><strong>Luật đặt sai ngoặc <code>R<sub>2</sub> = (admin ∨ author) ∧ ¬locked</code>:</strong><br>
  Bước 1: <code>admin ∨ author = T ∨ F = T</code>.<br>
  Bước 2: <code>¬locked = ¬T = F</code>.<br>
  Bước 3: <code>T ∧ F = </code><strong>F (bị chặn!)</strong>.</li>
</ul>
<p>Chỉ riêng dòng <code>(T, F, T)</code> đã cho <code>R<sub>1</sub> = T</code> nhưng <code>R<sub>2</sub> = F</code> — đủ chứng minh bằng tay rằng hai luật <strong>không tương đương</strong>. Ngay bên dưới, Python sẽ duyệt sạch cả <code>2<sup>3</sup> = 8</code> dòng cùng lúc.</p>

<p><strong>Ví dụ tính tay 2 — Số vòng lặp tìm nhị phân tối đa với <code>n = 1000</code> và kiểm điểm MAD101:</strong></p>
<ul>
  <li><strong>(a) Tìm kiếm nhị phân trường hợp xấu nhất trên mảng sắp xếp <code>n = 1000</code> phần tử:</strong><br>
  Bước 1: Kẹp <code>1000</code> giữa hai luỹ thừa liên tiếp của 2: <code>2<sup>9</sup> = 512 ≤ 1000 &lt; 1024 = 2<sup>10</sup></code>.<br>
  Bước 2: Suy ra <code>9 ≤ log<sub>2</sub> 1000 &lt; 10</code>, nên <code>⌊log<sub>2</sub> 1000⌋ = 9</code>.<br>
  Bước 3: Cận trên số vòng lặp (số phần tử được kiểm tra) = <code>⌊log<sub>2</sub> n⌋ + 1 = 9 + 1 = </code><strong>10 vòng lặp</strong>. <em>(Lưu ý: Rosen mục 3.1/3.3 đếm 2 phép so sánh mỗi vòng — tổng khoảng <code>2·log<sub>2</sub> n + 2</code> phép so sánh — còn khi đếm số vòng lặp / số phần tử được kiểm tra thì dùng <code>⌊log<sub>2</sub> n⌋ + 1</code>.)</em></li>
  <li><strong>(b) Tính điểm tổng kết MAD101 cho Bạn 2 (<code>PT = 8.0, A = 9.0, PA = 9.0, FE = 3.5</code>):</strong><br>
  Bước 1: Thay số vào <code>Tổng = 0.30·PT + 0.20·A + 0.10·PA + 0.40·FE</code>.<br>
  Bước 2: <code>Tổng = 0.30·8.0 + 0.20·9.0 + 0.10·9.0 + 0.40·3.5 = 2.40 + 1.80 + 0.90 + 1.40</code>.<br>
  Bước 3: <code>Tổng = </code><strong>6.50</strong> — nhưng kết luận là <strong>TRƯỢT</strong> vì <code>FE = 3.5 &lt; 4.0</code>.</li>
</ul>

<h3>9. Những chương trình Python đầu tiên — nhìn toán rời rạc chạy trên máy bạn</h3>
<p>Suốt môn MAD101 trên web, bạn không cần cài thêm bất kỳ thư viện nặng nào. Mọi ví dụ đều chạy bằng <strong>thư viện chuẩn có sẵn của Python 3</strong> (<code>itertools</code>, <code>math</code>, <code>pow</code>, <code>heapq</code>, <code>collections</code>). Bạn chỉ cần lưu đoạn mã vào một tệp <code>.py</code> rồi mở terminal chạy:</p>
<pre><code class="language-bash"># macOS / Linux
python3 01-bang-chan-tri.py

# Windows (Command Prompt hoặc PowerShell)
py 01-bang-chan-tri.py</code></pre>

<p><strong>Ví dụ 1 — Bảng chân trị đầu tiên bằng <code>itertools.product</code> (xem trước Chương 1):</strong> Giả sử trên <code>cuongthai.com</code> (tình huống minh hoạ) có luật: <em>"Người dùng được sửa bài nếu là Admin, HOẶC là Tác giả VÀ bài CHƯA bị Khoá."</em> Xem điều gì xảy ra nếu lập trình viên đặt sai ngoặc thành <code>(admin or author) and (not locked)</code>. Với 3 biến Đúng/Sai, ta có 2<sup>3</sup> = 8 tổ hợp — nhẩm bằng đầu dễ sót, còn Python duyệt sạch không bỏ dòng nào:</p>

<div class="formula"><span class="lbl">Số dòng của bảng chân trị</span>N = 2<sup>n</sup></div>
<p>Trong đó <code>n</code> là số biến mệnh đề độc lập (mỗi biến nhận 2 giá trị Đúng/Sai nên thêm 1 biến là số dòng nhân đôi). Với <code>n = 3</code> biến (<code>admin</code>, <code>author</code>, <code>locked</code>), ta có <code>N = 2<sup>3</sup> = 8</code> dòng.</p>

<pre><code class="language-python">import itertools

# Luật 1 (đúng ý): Admin HOẶC (Tác giả VÀ KHÔNG Khoá)
# Luật 2 (bị lỗi): (Admin HOẶC Tác giả) VÀ KHÔNG Khoá
print("Admin | Author | Locked | Rule_1 | Rule_2 | Status")
print("------+--------+--------+--------+--------+-------")

diff_count = 0
total_rows = 0

for admin, author, locked in itertools.product([True, False], repeat=3):
    total_rows += 1
    rule_1 = admin or (author and not locked)
    rule_2 = (admin or author) and (not locked)
    status = "SAME" if rule_1 == rule_2 else "DIFF!"
    if rule_1 != rule_2:
        diff_count += 1
    a = "T" if admin else "F"
    b = "T" if author else "F"
    c = "T" if locked else "F"
    r1 = "T" if rule_1 else "F"
    r2 = "T" if rule_2 else "F"
    print(f"  {a}   |   {b}    |   {c}    |   {r1}    |   {r2}    | {status}")

print("------+--------+--------+--------+--------+-------")
print(f"Total rows:       {total_rows}")
print(f"Disagreements:    {diff_count}")</code></pre>
<div class="out">Admin | Author | Locked | Rule_1 | Rule_2 | Status
------+--------+--------+--------+--------+-------
  T   |   T    |   T    |   T    |   F    | DIFF!
  T   |   T    |   F    |   T    |   T    | SAME
  T   |   F    |   T    |   T    |   F    | DIFF!
  T   |   F    |   F    |   T    |   T    | SAME
  F   |   T    |   T    |   F    |   F    | SAME
  F   |   T    |   F    |   T    |   T    | SAME
  F   |   F    |   T    |   F    |   F    | SAME
  F   |   F    |   F    |   F    |   F    | SAME
------+--------+--------+--------+--------+-------
Total rows:       8
Disagreements:    2</div>
<p>Có tới 6/8 dòng cho kết quả giống hệt nhau — đó là lý do test sơ sài bằng tay rất hay lọt bug! Chỉ khi dựng đủ bảng chân trị, 2 dòng <code>DIFF!</code> mới lộ mặt: hễ bài bị khoá (<code>Locked = T</code>), luật lỗi sẽ chặn luôn cả Admin.</p>

<p><strong>Ví dụ 2 — Nhìn tận mắt tốc độ tăng Big-O (xem trước Chương 3):</strong> Tìm kiếm tuyến tính (duyệt từng phần tử) tốn tối đa <code>n</code> vòng lặp (phần tử được kiểm tra); tìm kiếm nhị phân trên mảng đã sắp xếp chỉ tốn tối đa <code>⌊log<sub>2</sub> n⌋ + 1</code> vòng lặp. Cho máy đếm số vòng lặp thật khi <code>n</code> tăng từ 10 lên 100,000:</p>
<pre><code class="language-python">import math


def linear_search_steps(arr, target):
    steps = 0
    for x in arr:
        steps += 1
        if x == target:
            return steps
    return steps


def binary_search_steps(arr, target):
    low = 0
    high = len(arr) - 1
    steps = 0
    while low &lt;= high:
        steps += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            return steps
        elif arr[mid] &lt; target:
            low = mid + 1
        else:
            high = mid - 1
    return steps


print("       n | Linear (worst) | Binary (worst) | floor(log2(n)) + 1")
print("---------+----------------+----------------+-------------------")

for n in [10, 100, 1000, 10000, 100000]:
    data = list(range(n))
    target = n + 1  # Không có trong danh sách -&gt; trường hợp xấu nhất
    lin = linear_search_steps(data, target)
    bin_s = binary_search_steps(data, target)
    bound = math.floor(math.log2(n)) + 1
    print(f"{n:8d} | {lin:14d} | {bin_s:14d} | {bound:18d}")</code></pre>
<div class="out">       n | Linear (worst) | Binary (worst) | floor(log2(n)) + 1
---------+----------------+----------------+-------------------
      10 |             10 |              4 |                  4
     100 |            100 |              7 |                  7
    1000 |           1000 |             10 |                 10
   10000 |          10000 |             14 |                 14
  100000 |         100000 |             17 |                 17</div>
<p>Với 100,000 phần tử, tìm kiếm tuyến tính phải kiểm đủ 100,000 lần trong khi tìm kiếm nhị phân chỉ cần đúng <strong>17</strong> vòng lặp — khớp từng đơn vị với công thức <code>⌊log<sub>2</sub> 100000⌋ + 1 = 17</code>.</p>

<p><strong>Ví dụ 3 — Đếm không gian mật khẩu, chạy thử RSA đồ chơi và kiểm lại hai kịch bản điểm (xem trước Chương 4 &amp; 6):</strong> Hàm <code>pow(base, exp, mod)</code> có sẵn trong Python tính luỹ thừa mô-đun và nghịch đảo mô-đun trong nháy mắt — đúng phép toán làm nên RSA (1977). Trước khi chạy code, đây là ý nghĩa 6 biến ngắn trong đoạn RSA:</p>
<ul>
  <li><code>p, q</code> — hai số nguyên tố chọn bí mật (ở đây chọn <code>61</code> và <code>53</code>).</li>
  <li><code>n = p · q</code> (<code>3233</code>) — mô-đun công khai dùng chung khi mã hoá và giải mã.</li>
  <li><code>φ = (p − 1)(q − 1)</code> (<code>3120</code>) — giá trị hàm phi Euler dùng để ghép cặp hai số mũ khoá.</li>
  <li><code>e</code> (<code>17</code>, số mũ mã hoá công khai) và <code>d</code> (<code>2753</code>, số mũ giải mã bí mật) — là nghịch đảo mô-đun của nhau theo <code>φ</code>, tức <code>e · d ≡ 1 (mod φ)</code>. Python tính thẳng <code>d = pow(e, -1, phi)</code> trong một lệnh (lưu ý: tính nghịch đảo bằng số mũ <code>-1</code> trong <code>pow(e, -1, m)</code> cần <strong>Python ≥ 3.8</strong>).</li>
</ul>
<p>Ta sẽ học kỹ <em>vì sao</em> phép tính này hoạt động ở Chương 4 — bây giờ bạn chỉ cần nhìn con số <code>101 → 1313 → 101</code> chạy thật trên máy:</p>
<pre><code class="language-python">import math

# Phần 1: Đếm không gian mật khẩu (Quy tắc nhân)
pin_4 = 10 ** 4
code_6 = 36 ** 6  # 26 chữ thường + 10 chữ số
print(f"4-digit PIN combinations:            {pin_4:,}")
print(f"6-char alphanumeric combinations:    {code_6:,}")
print(f"Ratio (6-char / 4-digit PIN):        {code_6 // pin_4:,}x")

# Phần 2: Chạy thử một vòng RSA đồ chơi (Số học mô-đun)
p, q = 61, 53            # Chọn 2 số nguyên tố bí mật
n = p * q                # Mô-đun công khai
phi = (p - 1) * (q - 1)  # Giá trị phi Euler
e = 17                   # Số mũ mã hoá công khai
assert math.gcd(e, phi) == 1
d = pow(e, -1, phi)      # Số mũ giải mã bí mật (cần Python &gt;= 3.8)

message = 101
cipher = pow(message, e, n)
decoded = pow(cipher, d, n)
assert decoded == message

print(f"Toy RSA keys: n = {n}, phi = {phi}, e = {e}, d = {d}")
print(f"Encrypt {message} -&gt; {cipher} -&gt; Decrypt -&gt; {decoded}")

# Phần 3: Kiểm lại hai kịch bản điểm MAD101
# Trọng số: PT 30%, Assignment 20%, Programming Assignment 10%, FE 40%
s1_total = 0.30 * 7.0 + 0.20 * 8.0 + 0.10 * 8.0 + 0.40 * 5.0
s2_total = 0.30 * 8.0 + 0.20 * 9.0 + 0.10 * 9.0 + 0.40 * 3.5
print(f"Scenario 1 (PT=7, A=8, PA=8, FE=5.0): total = {s1_total:.2f} -&gt; PASS")
print(f"Scenario 2 (PT=8, A=9, PA=9, FE=3.5): total = {s2_total:.2f} -&gt; FAIL (FE &lt; 4.0)")</code></pre>
<div class="out">4-digit PIN combinations:            10,000
6-char alphanumeric combinations:    2,176,782,336
Ratio (6-char / 4-digit PIN):        217,678x
Toy RSA keys: n = 3233, phi = 3120, e = 17, d = 2753
Encrypt 101 -&gt; 1313 -&gt; Decrypt -&gt; 101
Scenario 1 (PT=7, A=8, PA=8, FE=5.0): total = 6.50 -&gt; PASS
Scenario 2 (PT=8, A=9, PA=9, FE=3.5): total = 6.50 -&gt; FAIL (FE &lt; 4.0)</div>
<p>Chỉ trong 25 dòng code, bạn thấy hai điều rất thật: đổi từ mã PIN 4 số sang chuỗi 6 ký tự chữ thường + số làm không gian dò tìm tăng lên <strong>hơn 217,678 lần</strong>; còn nâng số <code>101</code> lên luỹ thừa 17 rồi lấy dư cho 3233 ra bản mã <code>1313</code>, rồi nâng <code>1313</code> lên luỹ thừa bí mật 2753 lấy dư cho 3233 lại khôi phục nguyên vẹn <code>101</code> không lệch một số nào. (Trong thực tế RSA cần số nguyên tố rất lớn và kỹ thuật đệm chuẩn — muốn học sâu hãy xem <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography · 5.2</a>.)</p>

<h3>10. Dự án xuyên suốt (Programming Assignment): tự xây thư viện <code>discrete-toolkit</code></h3>
<p>Nhớ rằng 10% điểm MAD101 là bài <strong>Programming Assignment</strong> (LO3, LO4, LO7, LO8 — thuật toán, số học, đồ thị và cây), trong đó ít nhất một nửa điểm do giảng viên hỏi đáp/đánh giá trực tiếp trên lớp. Thay vì sát hạn mới cuống cuồng viết code, cuối mỗi chương trên web đều có một bài <strong>Lab + Mốc dự án</strong> (bắt đầu từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">Mốc 1 cuối Chương 1</a> tới hoàn thiện và bảo vệ ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d9-3-lab">Mốc cuối 9.3</a>). Qua từng mốc, bạn thêm một mô-đun Python có test <code>assert</code> để ghép thành MỘT sản phẩm ứng dụng thật bạn chọn ngay hôm nay:</p>

<table>
  <thead>
    <tr><th>#</th><th>Đề tài ứng dụng gợi ý</th><th>Các mô-đun MAD101 bạn sẽ tự cài</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>Bộ kiểm luật phân quyền theo vai trò (RBAC — Role-Based Access Control)</strong></td><td>Kiểm tương đương bằng bảng chân trị, rút gọn De Morgan, phép toán tập hợp trên quyền người dùng/vai trò (Ch 1, 2, 3)</td></tr>
    <tr><td>2</td><td><strong>Công cụ lập lịch thi không trùng giờ bằng tô màu đồ thị</strong></td><td>Dựng đồ thị xung đột môn thi, kiểm bậc &amp; lưỡng phân, tô màu đồ thị tham lam (chọn màu trống đầu tiên cho từng đỉnh) để giảm tối đa số ca thi (Ch 2, 6, 7)</td></tr>
    <tr><td>3</td><td><strong>Bản đồ tìm đường ký túc xá &amp; khuôn viên FPTU bằng Dijkstra</strong></td><td>Đồ thị có trọng số (khoảng cách giả định giữa các toà nhà), chạy Dijkstra in bảng từng bước, nối mạng cáp bằng Prim/Kruskal (Ch 3, 7, 8)</td></tr>
    <tr><td>4</td><td><strong>Công cụ nén &amp; giải nén văn bản bằng mã Huffman</strong></td><td>Đếm tần số ký tự, dựng cây mã tiền tố Huffman bằng <code>heapq</code>, nén sang chuỗi bit và giải nén khôi phục 100% nguyên văn (Ch 5, 6, 8)</td></tr>
    <tr><td>5</td><td><strong>Hộp thư mã hoá tin nhắn bằng RSA đồ chơi</strong></td><td>Kiểm số nguyên tố, thuật toán Euclid mở rộng, luỹ thừa mô-đun nhanh, sinh khoá và mã hoá/giải mã trên dòng lệnh (Ch 3, 4, 5)</td></tr>
    <tr><td>6</td><td><strong>Bộ phân tích độ mạnh mật khẩu &amp; đếm không gian khoá</strong></td><td>Quy tắc nhân, hoán vị/tổ hợp, bao hàm–loại trừ cho luật mật khẩu và ước lượng thời gian dò vét cạn (Ch 2, 3, 6)</td></tr>
    <tr><td>7</td><td><strong>Ô tự chọn (Đề tài riêng của bạn)</strong></td><td>Tự đề xuất đề tài gắn với sở thích hoặc đồ án (ví dụ: kiểm chu trình phụ thuộc gói <code>package.json</code>, máy tính biểu thức hậu tố, quy hoạch mạng phòng lab) kèm tối thiểu 4 thuật toán MAD101 để AI / giảng viên duyệt</td></tr>
  </tbody>
</table>

<div class="callout ok"><strong>Việc làm ngay hôm nay:</strong> Chọn một trong sáu đề tài gợi ý ở trên — hoặc viết 3 dòng đề xuất đề tài tự chọn của riêng bạn — và <strong>hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới</strong> để sẵn sàng bước vào Mốc 1 cuối Chương 1.</div>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><em>Lưu ý: Mục nhỏ này nằm ngoài syllabus FLM và KHÔNG ra trong đề PT hay FE.</em> Khi đi qua Chương 3, 7 và 8, bạn sẽ gặp một hiện tượng cực kỳ thú vị. Tìm đường đi ngắn nhất (Dijkstra) hay tìm cây khung nhỏ nhất (Prim/Kruskal) chạy rất nhanh — trong thời gian đa thức — ngay cả với đồ thị hàng nghìn đỉnh. Nhưng chỉ cần đổi đề một chút thành "đi qua mỗi đỉnh đúng một lần với tổng đường ngắn nhất" (bài toán <strong>Người du lịch — Travelling Salesperson</strong>, tìm vòng ngắn nhất ghé mọi thành phố) hoặc "tô màu đồ thị lịch thi bằng số màu ít nhất", hiện nay chưa ai tìm ra thuật toán chạy nhanh cho mọi đầu vào. Câu hỏi liệu các bài toán kiểu đó có lời giải nhanh tổng quát hay không chính là bài toán mở nổi tiếng <strong>P vs NP</strong> của khoa học máy tính. Biết ranh giới này giúp kỹ sư phần mềm hiểu vì sao ngoài đời người ta thường chọn thuật toán xấp xỉ/tham lam thay vì cố tìm lời giải tối ưu tuyệt đối.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Vào dự án thật ở team Node.js hay Spring Boot, chẳng ai lên bảng hô "hôm nay áp dụng định lý Rosen 4.2" — nhưng toán rời rạc nằm ngay trong bộ công cụ bạn chạy mỗi ngày. Bộ kiểm tĩnh mã nguồn (linter) gợi ý rút gọn biểu thức boolean bằng luật De Morgan; bộ lập kế hoạch truy vấn của PostgreSQL xử lý SQL dựa trên đại số tập hợp và chỉ mục B-tree (cây cân bằng nhiều nhánh); <code>npm</code> và Gradle dựng đồ thị phụ thuộc để phát hiện vòng lặp phiên bản; thư viện <code>node:crypto</code> và Java JCA thực hiện số học mô-đun trong mỗi lần bắt tay TLS/HTTPS (bước trao đổi khoá mở đầu kết nối bảo mật); còn nginx tự động nén phản hồi bằng DEFLATE/Huffman. Hiểu gốc toán giúp bạn sửa lỗi tận rễ khi hệ thống chậm hay hở quyền, thay vì chép mã sửa lỗi cầu may.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Câu 1: "Vì sao tìm kiếm nhị phân là O(log n) còn tìm tuyến tính là O(n), và tìm nhị phân cần điều kiện gì?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Tìm tuyến tính duyệt từng phần tử (tối đa n vòng lặp). Tìm nhị phân chặt đôi khoảng tìm sau mỗi vòng lặp, nên sau k vòng lặp chỉ còn tối đa n / 2<sup>k</sup> phần tử — cho độ phức tạp O(log n). Điều kiện bắt buộc là mảng phải <strong>đã sắp xếp</strong> và truy cập ngẫu nhiên được theo chỉ số.</li>
  <li><strong>Câu 2: "Viết lại <code>!(isAdmin || isOwner)</code> cho bỏ dấu phủ định ngoài cùng — bạn vừa dùng luật gì?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Thành <code>!isAdmin &amp;&amp; !isOwner</code> theo <strong>luật De Morgan</strong>: <code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code>. Quên đổi <code>||</code> thành <code>&amp;&amp;</code> là lỗi lọt quyền kinh điển.</li>
  <li><strong>Câu 3: "Khi nào nên mô hình hoá dữ liệu thành cây (tree), khi nào phải dùng đồ thị tổng quát (graph)?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Cây là đồ thị liên thông <strong>không có chu trình</strong> (n đỉnh có đúng n − 1 cạnh) — hợp với cấu trúc phân cấp chặt như thư mục, cây DOM hay sơ đồ tổ chức. Hễ quan hệ có thể vòng tròn hoặc có nhiều đường nối giữa hai nút (bản đồ đường đi, mạng xã hội, phụ thuộc gói phần mềm), phải dùng đồ thị tổng quát.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đề Progress Test và Final Exam thật của MAD101 viết hoàn toàn bằng tiếng Anh, trộn câu chọn 1 đáp án, câu <strong>"chọn HAI đáp án"</strong> và phương án bẫy <code>None of the other choices is correct</code>. Làm thử ngay 3 câu mẫu đúng dạng đề thi:</p>
<ol>
  <li><strong>[Chọn HAI đáp án — Dịch mệnh đề, kiểu Ch 1]</strong> Gọi <code>p</code> = "sinh viên qua môn MAD101" và <code>q</code> = "sinh viên đạt ít nhất 4.0 điểm Final Exam". Chọn <strong>HAI</strong> mệnh đề tương đương logic với câu <em>"p only if q"</em>:<br>
  A. <code>q → p</code> &nbsp;·&nbsp; B. <code>p → q</code> &nbsp;·&nbsp; C. <code>¬q → ¬p</code> &nbsp;·&nbsp; D. <code>p ↔ q</code> &nbsp;·&nbsp; E. None of the other choices is correct<br>
  <em>Lời giải ngắn:</em> <strong>B và C</strong>. Theo quy ước Rosen, <em>"p only if q"</em> dịch là <code>p → q</code> (B), KHÔNG phải chiều đảo <code>q → p</code> (A). Mệnh đề phản đảo <code>¬q → ¬p</code> (C — "nếu FE &lt; 4.0 thì không qua môn") luôn có cùng bảng chân trị với <code>p → q</code>.</li>
  <li><strong>[Chọn 1 đáp án — Đếm vòng lặp thuật toán, kiểu Ch 3]</strong> Tìm kiếm nhị phân trên danh sách đã sắp xếp gồm <code>n = 1000</code> số nguyên đôi một khác nhau cần tối đa bao nhiêu vòng lặp (số phần tử được kiểm tra) trong trường hợp xấu nhất?<br>
  A. <code>1000</code> &nbsp;·&nbsp; B. <code>500</code> &nbsp;·&nbsp; C. <code>10</code> &nbsp;·&nbsp; D. <code>9</code> &nbsp;·&nbsp; E. None of the other choices is correct<br>
  <em>Lời giải ngắn:</em> <strong>C (10)</strong>. Khi đếm số vòng lặp (số phần tử ở giữa được kiểm tra), ta dùng cận trên <code>⌊log<sub>2</sub> n⌋ + 1</code> với <code>2<sup>9</sup> = 512 ≤ 1000 &lt; 1024 = 2<sup>10</sup></code>, thu được <code>9 + 1 = 10</code> (quên cộng 1 sẽ rơi đúng vào bẫy D). <em>Chú ý câu chữ đề kiểu Rosen: Rosen mục 3.1/3.3 đếm 2 phép so sánh mỗi vòng (tổng khoảng <code>2·log<sub>2</sub> n + 2</code> phép so sánh), còn đề hỏi số bước/vòng lặp thì dùng <code>⌊log<sub>2</sub> n⌋ + 1</code>.</em></li>
  <li><strong>[Chọn 1 đáp án — Quy tắc qua môn MAD101]</strong> Một sinh viên đi học đủ 90% số buổi và có điểm <code>PT = 8.0</code>, <code>A = 9.0</code>, <code>PA = 9.0</code>, <code>FE = 3.5</code>. Sinh viên này có qua môn MAD101 không?<br>
  A. Có, vì điểm tổng là <code>6.50 ≥ 5.0</code> &nbsp;·&nbsp; B. Không, vì <code>FE &lt; 4.0</code> dù điểm tổng là <code>6.50</code> &nbsp;·&nbsp; C. Có, vì mọi cột quá trình đều ≥ 8.0 &nbsp;·&nbsp; D. Không, vì điểm tổng nhỏ hơn <code>5.0</code><br>
  <em>Lời giải ngắn:</em> <strong>B</strong>. Điểm tổng = <code>0.30·8.0 + 0.20·9.0 + 0.10·9.0 + 0.40·3.5 = 6.50</code>, nhưng <code>FE = 3.5 &lt; 4.0</code> không qua cửa sàn Final Exam bắt buộc.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Tự kẻ bảng chân trị 4 dòng cho <code>¬(p ∨ q)</code> và <code>¬p ∧ ¬q</code> để kiểm chúng trùng nhau ở cả 4 dòng. Sau đó tính tay điểm tổng kết MAD101 của một sinh viên có PT = 6.0, A = 7.0, PA = 8.0, FE = 4.0 và kiểm đủ 4 cửa qua môn (kết quả đối chiếu: 0.30·6 + 0.20·7 + 0.10·8 + 0.40·4 = 1.8 + 1.4 + 0.8 + 1.6 = <strong>5.60 → QUA MÔN</strong>).</li>
    <li><strong>Chạy Python trên máy của bạn (5 phút):</strong> Lưu Ví dụ 1 thành tệp <code>01-bang-chan-tri.py</code> rồi chạy <code>python3 01-bang-chan-tri.py</code> (Mac/Linux) hoặc <code>py 01-bang-chan-tri.py</code> (Windows). Xác nhận máy in <code>Total rows: 8</code> và <code>Disagreements: 2</code>. Tiếp theo sửa <code>rule_2</code> thành <code>(admin or author) and not (locked and not admin)</code> rồi chạy lại — kiểm tra xem <code>Disagreements</code> có về <code>0</code> không!</li>
    <li><strong>Đánh dấu lịch học 60 buổi (3 phút):</strong> Ghi 3 mốc Progress Test (Buổi 18, Buổi 38, Buổi 60) vào lịch và đánh dấu nhắc bản thân học xong Chương 2 thì nhảy ngay sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> trước PT1.</li>
    <li><strong>Chọn đề tài dự án xuyên suốt (2 phút):</strong> Chọn 1 đề tài ở Mục 10 (hoặc phác 3 dòng đề tài tự chọn) và đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn tự tính ra đúng 5.60 trên giấy, chạy thấy <code>Disagreements: 2</code> (rồi <code>0</code> sau khi sửa) trên terminal, đã đánh dấu Bài 6.2 trước PT1 trong kế hoạch học, và chốt được đề tài ứng dụng cho thư viện <code>discrete-toolkit</code> của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Discrete mathematics (Toán rời rạc)</span><span class="v">Ngành toán nghiên cứu các cấu trúc tách biệt, đếm được (logic, số nguyên, tập hợp, đồ thị, cây) — nền tảng toán học của máy tính.</span></div>
  <div class="kv"><span class="k">Proposition (Mệnh đề)</span><span class="v">Một câu khẳng định có đúng một giá trị chân lý là Đúng (True) hoặc Sai (False), không thể vừa đúng vừa sai.</span></div>
  <div class="kv"><span class="k">Truth table (Bảng chân trị)</span><span class="v">Bảng liệt kê đủ 2<sup>n</sup> tổ hợp Đúng/Sai của n biến mệnh đề cùng giá trị kết quả của biểu thức logic.</span></div>
  <div class="kv"><span class="k">Big-O notation (Ký hiệu Big-O)</span><span class="v">Ký hiệu mô tả cận trên cho tốc độ tăng số bước chạy của thuật toán khi kích thước đầu vào n tăng lớn.</span></div>
  <div class="kv"><span class="k">Modular arithmetic (Số học mô-đun)</span><span class="v">Phép tính trên số nguyên xoay quanh số dư khi chia cho mô-đun m — nền của hàm băm và mật mã RSA.</span></div>
  <div class="kv"><span class="k">Graph &amp; Tree (Đồ thị &amp; Cây)</span><span class="v">Đồ thị gồm các đỉnh nối nhau bằng cạnh; cây là đồ thị liên thông không có chu trình (n đỉnh luôn có n − 1 cạnh).</span></div>
  <div class="kv"><span class="k">CLO (Chuẩn đầu ra môn học)</span><span class="v">8 năng lực cụ thể trong syllabus MAD101 mà Progress Test, Assignment và Final Exam dùng để chấm.</span></div>
  <div class="kv"><span class="k">Rosen convention (Quy ước Rosen)</span><span class="v">Hệ ký hiệu và định nghĩa theo giáo trình Kenneth Rosen (vd 0 ≤ a mod d &lt; d cả với số âm) mà đề thi FPTU bám theo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Toán rời rạc nghiên cứu các đối tượng tách biệt, đếm được (bit, số nguyên, tập hợp, đồ thị, cây) — bổ sung cho toán liên tục (MAE101) và là nền trực tiếp của phần mềm.</li>
  <li>Các mảng của môn gắn với những mốc lịch sử có thật: Euclid (~300 TCN), Euler (1736), Boole (1847/1854), Frege (1879), Shannon (1937), Huffman (1952), Kruskal/Prim (1956/1957), Dijkstra (1959), Knuth (1976) và RSA (1977).</li>
  <li>Không cần môn tiên quyết; chỉ cần toán phổ thông và Python thư viện chuẩn cơ bản (có hướng dẫn từng dòng).</li>
  <li>Nhớ thứ tự học thật cho PT1: học Chương 1 và Chương 2 rồi nhảy sang Bài 6.2 (Nguyên lý đếm cơ bản) trước buổi 18 — đừng chờ tới sau Chương 5.</li>
  <li>Muốn qua môn phải vượt đủ 4 cửa: dự ≥ 80% số buổi, mọi thành phần điểm &gt; 0, FE ≥ 4.0, và điểm tổng ≥ 5.0 (PT 30% + Assignment 20% + Programming Assignment 10% + FE 40%).</li>
  <li>Đăng ký ngay đề tài cho dự án xuyên suốt <code>discrete-toolkit</code> để làm dần qua từng mốc lab, rồi bắt đầu Chương 1!</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://www.mheducation.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">McGraw-Hill — Kenneth H. Rosen, Discrete Mathematics and Its Applications</span><span class="lc-sub">Nhà xuất bản giáo trình chính của MAD101 (bản 7 hoặc 6, ISBN 978-0073383095). Nhớ làm các bài tập đánh số lẻ cuối mỗi mục vì có đáp án sau sách.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bộ bài giảng, video và bài tập miễn phí của MIT về chứng minh, quy nạp, số học, đồ thị và đếm — rất tốt để mở rộng góc nhìn.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools</span><span class="lc-sub">Tham khảo <code>product</code>, <code>permutations</code> và <code>combinations</code> — công cụ thư viện chuẩn để tự kiểm bảng chân trị và bài đếm.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc1951" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 1951 — Đặc tả nén DEFLATE (1996)</span><span class="lc-sub">Tài liệu chuẩn Internet cho thấy mã tiền tố Huffman (Chương 8) đang vận hành bên trong gzip, zip và ảnh PNG.</span></span>
</a>
<a class="link-card" href="https://maxima.sourceforge.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Maxima — Hệ thống đại số máy tính</span><span class="lc-sub">Công cụ mã nguồn mở có tên trong syllabus MAD101 của FPTU để kiểm tra biến đổi đại số và số học.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT &amp; FE thật</span><span class="lc-sub">Kho đề Progress Test và Final Exam 50 câu có bấm giờ trên web để rèn tốc độ và làm quen từ vựng đề thi.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp: Bài 1.3 — Mệnh đề, phép nối và bảng chân trị</span><span class="lc-sub">Bắt đầu Chương 1 và gỡ ngay phép kéo theo (p → q) mà hầu hết người mới đều hiểu nhầm.</span></span>
</a>
</div>
`,
    },
  ],
};
