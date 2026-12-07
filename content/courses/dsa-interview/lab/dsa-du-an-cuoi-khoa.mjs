/**
 * dsa-interview — 🎓 Final project — LabFlow OJT PE: 90-Min OA & 45-Min Mock Interview / 🎓 Dự án cuối khoá — Đề PE OJT LabFlow: OA 90 phút & Phỏng vấn thử 45 phút
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-du-an-cuoi-khoa.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-du-an-cuoi-khoa/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🎓 Final project — LabFlow OJT PE: 90-Min OA & 45-Min Mock Interview|||🎓 Dự án cuối khoá — Đề PE OJT LabFlow: OA 90 phút & Phỏng vấn thử 45 phút",
  slug: "dsa-du-an-cuoi-khoa",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Đề dự án cuối khoá kiểu PE tổng hợp cả 12 chương DSA phỏng vấn: 4 bài OA stdin/stdout trong 90 phút kèm máy chấm tự động test hiện/ẩn/stress và 100 ca đối chiếu, 4 ca bắt lỗi code review, 4 phép đo hiệu năng thật và kịch bản phỏng vấn thử 45 phút.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Final Capstone Project (PE Format) · Full-Course Assessment</span>
<h2>LabFlow OJT Technical Assessment: 90-Minute Online Assessment + 45-Minute Live Mock Interview</h2>
<p class="lead">Knowing patterns one chapter at a time is only half of interview readiness; the real test arrives when four mixed problems drop into a 90-minute timer without chapter signposts, with hidden test cases, strict time limits, and a 45-minute live technical defence right after. This capstone simulates a complete Practical Exam (PE) and enterprise OJT (On-the-Job Training) backend hiring loop for LabFlow and <code>cuongthai.com</code>, uniting every core chapter of the course from Big-O sizing and stdin/stdout discipline through Hashing, Sliding Windows, Monotonic Deques, Binary Search, Trees/BST/Trie, Heaps/Intervals, Graphs, Backtracking, Dynamic Programming, and structured verbal defence.</p>

<h3>🎬 Scenario</h3>
<p>You are in the final hiring assessment for a Node.js Backend OJT position (modeled on FPT Software outsourcing and product hiring loops, built directly on <strong>LabFlow</strong> — your FPTU SWP391 lab booking, sensor monitoring, and scheduling platform — and real operational lessons from <code>cuongthai.com</code>). Across <a href="/courses/dsa-interview/learn?lessonSlug=dsa-lab-1">Lab 1</a> through <a href="/courses/dsa-interview/learn?lessonSlug=dsa-lab-9">Lab 9</a>, you built each algorithmic subsystem one chapter at a time. In a real hiring loop, problems arrive without chapter labels; this capstone runs the exact two-stage gauntlet backend intern candidates face (for self-study review under Format B, chapter tags remain on the page — when rehearsing under timed Format A, follow the blind-reading rule in Exam Format below):</p>
<ul>
  <li><strong>Stage 1 — 90-Minute Online Assessment (OA, PE format):</strong> four standalone Node.js command-line programs reading <code>stdin</code> and writing <code>stdout</code> under a local automated judge (<code>judge.mjs</code>) with visible sample cases, hidden edge cases (Windows <code>CRLF</code>, double spaces, negative numbers, cycles, unreachable targets, duplicate items, 64-bit-safe totals), performance stress tests up to <code>N = 100,000</code>, and 100 deterministic differential-testing trials against brute-force oracles.</li>
  <li><strong>Stage 2 — Code-Review Bug-Hunt + 45-Minute Scripted Mock Interview &amp; Defence:</strong> diagnose and patch four buggy intern OA submissions in <code>oa-audit.mjs</code> (covering BST bounds, Trie <code>isEnd</code>, half-open intervals, fragile stdin parsing, multi-bracket stacks, 0/1 Knapsack loop direction, and broken greedy heuristics), then sit a full 45-minute live mock interview on two fresh problems with a 4-axis rubric and 10 panel defence questions.</li>
</ul>
<p>Every constraint connects directly to real production behavior on <code>cuongthai.com</code>: Cloudflare terminates requests exceeding ~100–125 seconds (HTTP 524) so slow <code>O(N^2)</code> loops cannot survive production traffic; deploy scripts consume answers over Unix <code>stdin</code> pipes (<code>echo y | bash ...</code>); production loggers buffer structured JSON lines instead of calling unbuffered <code>console.log</code> inside hot loops; and GitHub Actions CI runs <code>node:test</code> as a hard merge gate before release.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · 90-Min OA Suite (7.0 pts)</span><span class="lz-v">Four standalone CLI programs (<code>p1-quota-stream.mjs</code>, <code>p2-window-fleet.mjs</code>, <code>p3-deploy-route.mjs</code>, <code>p4-lab-allocator.mjs</code>) graded via child-process <code>stdin -&gt; stdout</code> on sample, hidden, and stress tests (Chapters 0, 1, 2, 3, 4, 6, 7, 8, 9, 10).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Bug-Hunt &amp; Diff-Test (2.0 pts = Audit 1.0 + DIFF-TEST 1.0)</span><span class="lz-v">Automated by <code>judge.mjs</code>: patch 4 realistic OA bugs in <code>oa-audit.mjs</code> (1.0 pt; Chapters 1, 3, 5, 6, 9, 10) and pass 100/100 seeded differential trials against brute-force referees (1.0 pt). Run <code>node judge.mjs --bench</code> to capture 4 live Big-O and OA I/O measurements (written explanations are graded manually in Layer 3).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · 45-Min Mock, Benchmarks &amp; Defence (1.0 pt manual)</span><span class="lz-v">Complete a 45-minute scripted mock interview on two unseen problems (<code>pv1-temperature.mjs</code> + <code>pv2-tree-path.mjs</code>), score all 4 axes in <code>MOCK-REPORT.md</code>, log 3 spaced-repetition entries, explain all 4 benchmark measurements, and answer 10 panel defence questions (Chapters 0, 3, 5, 10, 11).</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models tying the whole course together:</strong> think of an <em>Online Assessment judge</em> as an optical bubble-sheet scanner at an FPTU PE exam — knowing the answer still scores zero if you print an extra <code>Result:</code> prefix or misread a blank space. Think of <em>Prefix Sum + Hash Map</em> as subtracting two electric-meter readings to measure any interval in <code>O(1)</code>; a <em>Monotonic Deque</em> as a conveyor-belt window that tosses out smaller boxes the moment a taller box arrives behind them; a <em>Min-Heap</em> as an ER triage desk that always hands you the most urgent patient in <code>O(log N)</code>; <em>0/1 Knapsack DP</em> as filling a ledger notebook backwards so you never double-spend the same item; and a <em>Mock Interview</em> as a full dress rehearsal before opening night so every silence, typo, or off-by-one breaks safely now instead of in front of a hiring manager.</p></div>

<h3>📋 Requirements</h3>
<p>Build and verify all six deliverables below. Under <strong>Format A (timed PE)</strong>, read only the <em>Context / Input / Output / Constraints</em> of each REQ and cover the <code>(Chapter X)</code> tags and technique hints until you pick your own algorithm; under <strong>Format B (extended review)</strong>, use the chapter links to review any weak topic.</p>

<h4>REQ-1 — <code>p1-quota-stream.mjs</code>: LabFlow Quota Stream Audit (Chapters 0, 1, 2, 10 · 1.5 pts)</h4>
<ul>
  <li><strong>Context:</strong> LabFlow records <code>N</code> sequential power/quota events (<code>1 &lt;= N &lt;= 200,000</code>). Each event carries a signed load change <code>delta_i</code> (<code>|delta_i| &lt;= 10^9</code>) and a sensor identifier <code>deviceId_i</code> (<code>0 &lt;= deviceId_i &lt;= 10^9</code>). Given target net delta <code>T</code> (<code>|T| &lt;= 10^15</code>) and max distinct sensors <code>K</code> (<code>1 &lt;= K &lt;= N</code>), compute two metrics in one pass each:
    <ol>
      <li><code>countExactT</code>: number of contiguous subarrays <code>[l..r]</code> whose sum of <code>delta</code> equals <code>T</code>. Because <code>delta</code> can be negative or zero, sliding windows fail — use Prefix Sum + <code>Map([[0, 1]])</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Lesson 1.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Lesson 1.2</a>).</li>
      <li><code>maxLenAtMostK</code>: length of the longest contiguous subarray containing at most <code>K</code> distinct <code>deviceId</code> values, using a variable sliding window + frequency <code>Map</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Lesson 2.2</a>).</li>
    </ol>
  </li>
  <li><strong>Input (<code>stdin</code>, whitespace-separated tokens):</strong> <code>N T K</code> followed by <code>N</code> pairs <code>delta_i deviceId_i</code>. Must tolerate Windows <code>CRLF</code>, leading/trailing spaces, and multiple spaces (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Lesson 10.4</a>).</li>
  <li><strong>Output (<code>stdout</code>, 1 line):</strong> <code>&lt;countExactT&gt; &lt;maxLenAtMostK&gt;</code>.</li>
  <li><strong>Sample:</strong> input <code>5 3 2</code> + pairs <code>(1,10) (2,20) (-1,10) (2,30) (1,20)</code> -&gt; output <code>3 3</code>.</li>
  <li><strong>Target complexity:</strong> <code>O(N)</code> time, <code>O(N)</code> space (must export <code>solveQuotaStream</code> and <code>runCli</code>).</li>
</ul>

<h4>REQ-2 — <code>p2-window-fleet.mjs</code>: Peak Window &amp; Minimum Inspection Speed (Chapters 3, 4, 10 · 1.5 pts)</h4>
<ul>
  <li><strong>Context:</strong> LabFlow monitors <code>N</code> telemetry load readings <code>loads[0..N-1]</code> (<code>1 &lt;= W &lt;= N &lt;= 100,000</code>, <code>|loads[i]| &lt;= 10^9</code>) and schedules <code>B</code> hardware calibration batches <code>batches[0..B-1]</code> (<code>1 &lt;= B &lt;= 100,000</code>, <code>1 &lt;= batches[i] &lt;= 10^9</code>) to finish within <code>H</code> hours (<code>B &lt;= H &lt;= 10^9</code>). Each hour processes at most <code>rate</code> units of a single batch (so batch <code>b</code> takes <code>ceil(b / rate)</code> hours).
    <ol>
      <li>Compute the maximum of every contiguous window of length <code>W</code> in <code>O(N)</code> using a <strong>Monotonic Decreasing Deque</strong> with a moving <code>head</code> pointer — never <code>Array.shift()</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>).</li>
      <li>Find the minimum integer <code>rate &gt;= 1</code> such that total hours <code>&lt;= H</code> using the single invariant binary search template <code>firstTrue(1, maxBatch + 1, ok)</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Lesson 4.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Lesson 4.3</a>).</li>
    </ol>
  </li>
  <li><strong>Input (<code>stdin</code>):</strong> <code>N W B H</code>, then <code>N</code> integers <code>loads</code>, then <code>B</code> integers <code>batches</code>.</li>
  <li><strong>Output (<code>stdout</code>, 2 lines):</strong> line 1 is <code>N - W + 1</code> space-separated window maxima; line 2 is <code>minRate</code>.</li>
  <li><strong>Sample:</strong> <code>6 3 4 8</code> / <code>1 3 -1 -3 5 3</code> / <code>3 6 7 11</code> -&gt; line 1: <code>3 3 5 5</code>, line 2: <code>4</code>.</li>
  <li><strong>Target complexity:</strong> <code>O(N + B log(maxBatch))</code> time, <code>O(N)</code> space (must export <code>slidingWindowMax</code>, <code>minInspectionRate</code>, <code>runCli</code>).</li>
</ul>

<h4>REQ-3 — <code>p3-deploy-route.mjs</code>: Deploy Order &amp; Shortest Network Latency (Chapters 6, 7, 10 · 2.0 pts)</h4>
<ul>
  <li><strong>Context:</strong> LabFlow runs <code>V</code> microservices numbered <code>0..V-1</code> (<code>1 &lt;= V &lt;= 50,000</code>), with <code>E_dep</code> directed deployment prerequisites <code>u -&gt; v</code> (<code>u</code> before <code>v</code>) and <code>E_net</code> directed non-negative latency links <code>(u, v, w)</code> (<code>0 &lt;= w &lt;= 10^9</code>, <code>E_dep, E_net &lt;= 100,000</code>).
    <ol>
      <li>Implement a compact reusable binary <code>MinHeap</code> (~25–50 lines) with a custom comparator (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Lesson 6.1</a>).</li>
      <li>Find the <strong>lexicographically smallest topological order</strong> via Kahn's algorithm backed by your <code>MinHeap</code>; if a cycle prevents deploying all <code>V</code> services, output <code>CYCLE</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">Lesson 7.3</a>).</li>
      <li>Find the shortest network latency from <code>src</code> to <code>dst</code> via <strong>Dijkstra with MinHeap</strong>, skipping stale entries (<code>if (d &gt; dist[u]) continue</code>); output <code>-1</code> if unreachable (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">Lesson 7.4</a>).</li>
    </ol>
  </li>
  <li><strong>Input (<code>stdin</code>):</strong> <code>V E_dep E_net src dst</code>, then <code>E_dep</code> pairs <code>u v</code>, then <code>E_net</code> triples <code>u v w</code>.</li>
  <li><strong>Output (<code>stdout</code>, 2 lines):</strong> line 1 is the topological order (or <code>CYCLE</code>); line 2 is shortest latency (or <code>-1</code>).</li>
  <li><strong>Target complexity:</strong> <code>O((V + E_dep + E_net) log V)</code> time (must export <code>MinHeap</code>, <code>smallestTopoOrder</code>, <code>shortestLatency</code>, <code>runCli</code>).</li>
</ul>

<h4>REQ-4 — <code>p4-lab-allocator.mjs</code>: Grant 0/1 Knapsack &amp; Unique Sensor Bundles (Chapters 8, 9, 10 · 2.0 pts)</h4>
<ul>
  <li><strong>Context:</strong> LabFlow allocates a fixed grant budget <code>C</code> (<code>1 &lt;= C &lt;= 5,000</code>) across <code>N</code> candidate research projects (<code>1 &lt;= N &lt;= 2,000</code>), each with <code>(cost_i, val_i)</code> (<code>1 &lt;= cost_i &lt;= 5,000</code>, <code>1 &lt;= val_i &lt;= 10^6</code>, total value fits in a 32-bit signed integer) picked at most once, AND counts how many <strong>unique</strong> sensor bundles from <code>P</code> physical sensors <code>weights[0..P-1]</code> (<code>1 &lt;= P &lt;= 20</code>, <code>1 &lt;= weights[i] &lt;= 10^9</code>, duplicates allowed, each physical sensor used at most once) sum to exact target weight <code>T</code> (<code>1 &lt;= T &lt;= 10^9</code>). Because every <code>weights[i] &gt;= 1</code>, each picked sensor strictly decreases <code>rem</code>, so stopping immediately at <code>if (rem === 0) { total += 1; return; }</code> never misses valid bundles.
    <ol>
      <li><code>maxGrantValue(items, budget)</code>: 1D compressed <strong>0/1 Knapsack DP</strong> iterating <code>c</code> backwards from <code>budget</code> down to <code>cost</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">Lesson 9.3</a>). <em>PE partial-score fallback:</em> if short on time in timed mode, a <code>2^N</code> brute-force submission still earns correctness credit on small cases before you upgrade to DP.</li>
      <li><code>countUniqueBundles(weights, target)</code>: <strong>Backtracking (Combination Sum II)</strong> without mutating the input — copy and numerically sort ascending, prune early with <code>if (w &gt; rem) break</code>, and deduplicate siblings via <code>if (i &gt; start &amp;&amp; w === arr[i - 1]) continue</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Lesson 8.2</a>).</li>
    </ol>
  </li>
  <li><strong>Input (<code>stdin</code>):</strong> <code>N C P T</code>, then <code>N</code> pairs <code>cost_i val_i</code>, then <code>P</code> integers <code>weights</code>.</li>
  <li><strong>Output (<code>stdout</code>, 1 line):</strong> <code>&lt;maxGrantValue&gt; &lt;countUniqueBundles&gt;</code>.</li>
  <li><strong>Target complexity:</strong> <code>O(N * C)</code> DP + pruned backtracking (must export <code>maxGrantValue</code>, <code>countUniqueBundles</code>, <code>runCli</code>).</li>
</ul>

<h4>REQ-5 — <code>oa-audit.mjs</code>: Diagnose &amp; Patch 4 Buggy Intern OA Submissions (Chapters 1, 3, 5, 6, 9, 10 · 1.0 pt)</h4>
<ul>
  <li><strong>Audit A (Chapter 5 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">5.3 BST</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">5.4 Trie</a>):</strong> fix <code>isValidBstRange(root)</code> (passes <code>(lo, hi)</code> bounds instead of parent-only comparisons) and <code>PrefixDirectory.hasExact(word)</code> (checks <code>cur.isEnd</code>).</li>
  <li><strong>Audit B (Chapters 1 &amp; 6 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sort</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">6.3 Intervals</a>):</strong> fix <code>minLabRooms(intervals)</code> (numeric comparator instead of default string <code>.sort()</code>, half-open touching rule <code>earliestEnd &lt;= start</code>, and Min-Heap instead of re-sorting inside the loop).</li>
  <li><strong>Audit C (Chapters 3 &amp; 10 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">3.1 Stack</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4 OA</a>):</strong> fix <code>parseOaInts(raw)</code> (token-based parsing immune to <code>CRLF</code> and double spaces) and <code>isBalancedOps(expr)</code> (explicit bracket stack rejecting interleaved <code>([)]</code>).</li>
  <li><strong>Audit D (Chapter 9 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">Lesson 9.3 (Knapsack)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Lesson 9.2 (Coin Change)</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Lesson 9.5 (Greedy)</a>):</strong> fix <code>auditKnapsack01</code> (backward capacity loop so no item is reused) and <code>auditMinCoins</code> (replace broken greedy with bottom-up DP using safe sentinel <code>target + 1</code>).</li>
</ul>

<h4>REQ-6 — 45-Minute Scripted Mock Interview &amp; Debrief Report (Chapters 0, 3, 5, 10, 11 · 1.0 pt)</h4>
<ul>
  <li>Run one full 45-minute mock interview (with a classmate or recorded solo against a strict timer, AI assistants disabled) on the two unseen problems in Milestone 6 below (<strong>Mock 1:</strong> Lab Temperature Alert — Monotonic Stack, 15′; <strong>Mock 2:</strong> LabFlow Tree Max Path Sum — Tree DFS + iterative follow-up, 25′).</li>
  <li>Complete <code>MOCK-REPORT.md</code> with minute-stamped evidence across all 4 axes (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-2-thu-1">Lesson 11.2</a>), Hire/Lean hire/No hire verdict, audit post-mortems, and 3 spaced-repetition entries (+1, +3, +7, +14 days from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Lesson 11.1</a>).</li>
</ul>

<h4>Non-Functional &amp; Professional Constraints</h4>
<ul>
  <li><strong>Zero external packages:</strong> pure Node.js 22+ standard library only (<code>node:fs</code>, <code>node:child_process</code>, <code>node:assert/strict</code>, <code>node:perf_hooks</code>).</li>
  <li><strong>Clean stdout contract:</strong> never print debug messages to <code>stdout</code> (route temporary debug logs to <code>console.error</code> and remove before submitting); flush/write buffered output cleanly in one write.</li>
  <li><strong>Non-mutation &amp; safety:</strong> never mutate caller arrays in exported library functions; never fabricate outputs or alter <code>judge.mjs</code> assertions; keep NDA and security discipline (never run untrusted <code>npm install</code> repos from fake recruiters — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-4-tong-ket">Lesson 11.5</a>).</li>
</ul>

<h4>Full-Course Coverage Matrix (Chapters 0–11)</h4>
<table>
  <thead><tr><th>Course Chapter</th><th>Core Skills Assessed</th><th>Capstone Deliverable</th></tr></thead>
  <tbody>
    <tr><td>Ch 0 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">0.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">0.2</a>)</td><td>Big-O from constraints, 6-step verbal framework</td><td>All 4 OA stress budgets + Mock 1 &amp; 2 verbal protocol</td></tr>
    <tr><td>Ch 1 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">1.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">1.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3</a>)</td><td>Prefix Sum + <code>Map([[0, 1]])</code>, numeric comparator</td><td><code>p1-quota-stream.mjs</code> (Part A) + <code>oa-audit.mjs</code> (Audit B)</td></tr>
    <tr><td>Ch 2 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">2.2</a>)</td><td>Variable sliding window (at most <code>K</code> distinct)</td><td><code>p1-quota-stream.mjs</code> (Part B)</td></tr>
    <tr><td>Ch 3 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">3.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">3.2</a>)</td><td>Monotonic Deque (no <code>Array.shift()</code>), Monotonic Stack, Bracket Stack</td><td><code>p2-window-fleet.mjs</code> (Part A), Audit C, Bench 2, Mock 1</td></tr>
    <tr><td>Ch 4 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">4.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">4.3</a>)</td><td>Invariant binary search <code>firstTrue(lo, hi, ok)</code> on answer space</td><td><code>p2-window-fleet.mjs</code> (Part B)</td></tr>
    <tr><td>Ch 5 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">5.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">5.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">5.4</a>)</td><td>BST <code>(lo, hi)</code> bounds, Trie <code>isEnd</code>, Tree DFS gain vs arch + iterative stack safety</td><td><code>oa-audit.mjs</code> (Audit A) + Mock 2 (recursive &amp; 50k iterative)</td></tr>
    <tr><td>Ch 6 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">6.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">6.3</a>)</td><td>Compact custom <code>MinHeap</code> (~25–50 lines), half-open intervals <code>[start, end)</code></td><td><code>p3-deploy-route.mjs</code> + <code>oa-audit.mjs</code> (Audit B)</td></tr>
    <tr><td>Ch 7 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">7.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">7.4</a>)</td><td>Lexicographical Kahn Topo + cycle detection, Dijkstra with stale-entry guard</td><td><code>p3-deploy-route.mjs</code> + Bench 3</td></tr>
    <tr><td>Ch 8 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">8.2</a>)</td><td>Backtracking Combination Sum II (<code>sort + break + i &gt; start</code> dedup)</td><td><code>p4-lab-allocator.mjs</code> (Part B)</td></tr>
    <tr><td>Ch 9 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">9.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">9.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">9.5</a>)</td><td>0/1 Knapsack 1D backward loop, Coin Change DP vs greedy counterexample</td><td><code>p4-lab-allocator.mjs</code> (Part A) + <code>oa-audit.mjs</code> (Audit D)</td></tr>
    <tr><td>Ch 10 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">10.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4</a>)</td><td>Token stdin, buffered stdout, Park–Miller differential tests, OA pacing</td><td>All CLI runners, <code>judge.mjs</code>, Audit C, Bench 4</td></tr>
    <tr><td>Ch 11 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">11.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-2-thu-1">11.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-4-tong-ket">11.5</a>)</td><td>45-min mock protocol, 4-axis rubric, spaced repetition, NDA &amp; scam defence</td><td>Milestone 6, <code>MOCK-REPORT.md</code>, Defence Questions</td></tr>
  </tbody>
</table>

<h3>⏱ Exam format</h3>
<p>Choose one of two official formats — or run <strong>Format A first</strong> as a realistic rehearsal, then finish <strong>Format B</strong> over the following week to lock in mastery:</p>
<table>
  <thead><tr><th>Dimension</th><th>Format A — Timed Practical Exam (PE, 3 hours)</th><th>Format B — Extended Capstone Project (1–2 weeks)</th></tr></thead>
  <tbody>
    <tr><td><strong>Total time</strong></td><td>180 minutes strictly timed (10′ setup + 90′ OA + 20′ audit + 45′ mock + 15′ debrief)</td><td>1–2 weeks in focused 60–90 minute sessions (full portfolio &amp; interview readiness)</td></tr>
    <tr><td><strong>Rules</strong></td><td>Disable AI autocomplete/chat; no looking at Hints or Reference Solution until the timer stops; read only <em>Context / Input / Output / Constraints</em> of each REQ and cover the <code>(Chapter X)</code> tags, technique names, and Coverage Matrix until you form your own approach (labels stay on the page for Format B review)</td><td>Solve independently first; open Hints one layer at a time only if stuck &gt; 25 minutes; run and explain all 4 benchmarks in <code>MOCK-REPORT.md</code></td></tr>
    <tr><td><strong>Minimum to pass</strong></td><td><strong>Total &gt;= 6.0 / 10.0</strong> (with no knock-out rule violated) — e.g., <code>P1 + P2 + P3</code> full AC (<code>1.50 + 1.50 + 2.00 = 5.00</code>) + <code>&gt;= 2/4</code> audits (<code>0.50</code>) + Mock 1 working &amp; <code>MOCK-REPORT.md</code> filled (<code>0.50</code>) = <code>6.00/10.0</code> (any passing P4 cases or <code>DIFF-TEST</code> trials add on top; a brute-force P4 passing small tests earns partial credit)</td><td><strong>9.00 / 9.00</strong> automated judge (<code>judge.mjs</code> PASS: 4 OA files = 7.00, 4/4 audits = 1.00, 100/100 diff tests = 1.00) + <strong>1.00 / 1.00</strong> manual review (<code>MOCK-REPORT.md</code>: 45-min mock Hire/Lean hire, 4 benchmark explanations &amp; 10 defence answers)</td></tr>
    <tr><td><strong>Stretch upgrade</strong></td><td>Optional after timer expires</td><td>Add 1–2 extensions: byte-level fast stdin reader, Java 21 parity runner (<code>BufferedReader + StringTokenizer + PrintWriter</code>), or a 5th Hard OA problem with stress tests</td></tr>
  </tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0–10′</span><span class="lz-t">Setup &amp; Scan All 4 Specs</span><span class="lz-d">Generate <code>khoi-dau/</code>, run baseline <code>node judge.mjs</code>, read all 4 problem constraints, and rank order (easiest first).</span></div>
<div class="lz-step"><span class="lz-k">10–100′</span><span class="lz-t">90-Min OA Sprint</span><span class="lz-d">P1 (12′) -&gt; P2 (18′) -&gt; P3 (22′) -&gt; P4 (28′) = 80′, plus the final 10′ reserved for CLI edge-case checks and removing stray debug logs.</span></div>
<div class="lz-step"><span class="lz-k">100–120′</span><span class="lz-t">20-Min OA Code Audit</span><span class="lz-d">Read <code>judge.mjs</code> diffs for <code>oa-audit.mjs</code>, diagnose all 4 root causes (BST/Trie, Intervals, Stdin/Stack, DP/Greedy), and patch cleanly.</span></div>
<div class="lz-step"><span class="lz-k">120–165′</span><span class="lz-t">45-Min Mock Interview</span><span class="lz-d">AI off. Solve Mock 1 (15′) and Mock 2 (25′) aloud using the 6-step framework, followed by 3–5′ reverse Q&amp;A.</span></div>
<div class="lz-step"><span class="lz-k">165–180′</span><span class="lz-t">Debrief &amp; Score</span><span class="lz-d">Run <code>node judge.mjs --bench</code>, complete <code>MOCK-REPORT.md</code> across all 4 axes, and schedule +1/+3/+7/+14 day reviews.</span></div>
</div>

<h3>🧰 Starter kit</h3>
<p><strong>Requirements:</strong> Node.js 22+ and a POSIX shell (macOS/Linux Terminal, or Git Bash / WSL on Windows). No <code>npm install</code> and no network access required. All files use standard ES modules (<code>.mjs</code>). <em>(If you also rewrite solutions in TypeScript <code>.ts</code>, Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> directly; earlier Node 22 releases need <code>node --experimental-strip-types</code>.)</em></p>
<p><strong>Starter directory layout (7 files):</strong> <code>khoi-dau/p1-quota-stream.mjs</code>, <code>p2-window-fleet.mjs</code>, <code>p3-deploy-route.mjs</code>, <code>p4-lab-allocator.mjs</code>, <code>oa-audit.mjs</code>, <code>judge.mjs</code>, and <code>MOCK-REPORT.md</code>.</p>
<p><strong>Build the entire starter kit in one command (POSIX shell required — do not paste into PowerShell):</strong> open an empty folder and run the single block below to generate every starter file, the automated PE judge, and the debrief template in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/p1-quota-stream.mjs &lt;&lt;'EOF'
// PE OA Problem 1 (12 min) — LabFlow Quota Stream Audit (Chapters 0, 1, 2, 10)
// Run standalone: printf '5 3 2&#92;n1 10&#92;n2 20&#92;n-1 10&#92;n2 30&#92;n1 20&#92;n' | node p1-quota-stream.mjs
// Expected stdout: 3 3

import fs from 'node:fs';

export function solveQuotaStream(deltas, deviceIds, target, maxDistinct) {
  // TODO (Part A — Chapter 1: Prefix Sum + Hash Map):
  // Count contiguous subarrays [l..r] whose sum of deltas equals target.
  // Notes: deltas may be negative or zero; use Map([[0, 1]]) and look up BEFORE storing.
  //
  // TODO (Part B — Chapter 2: Variable Sliding Window):
  // Find the maximum length of a contiguous subarray containing at most maxDistinct
  // distinct deviceIds. Maintain a Map of counts inside [left..right]; shrink left while
  // freq.size &gt; maxDistinct and delete keys whose count reaches 0.
  //
  // Return { countExactT, maxLenAtMostK }.
  throw new Error('TODO: implement solveQuotaStream');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin reader):
  // Trim and split rawInput on whitespace so CRLF and repeated spaces never break parsing.
  // Input format:
  //   N T K
  //   delta_0 deviceId_0
  //   ...
  //   delta_{N-1} deviceId_{N-1}
  // Return "&lt;countExactT&gt; &lt;maxLenAtMostK&gt;&#92;n".
  void rawInput;
  throw new Error('TODO: implement runCli in p1-quota-stream.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p1-quota-stream.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/p2-window-fleet.mjs &lt;&lt;'EOF'
// PE OA Problem 2 (18 min) — LabFlow Peak Window &amp; Inspection Speed (Chapters 3, 4, 10)
// Run standalone: printf '6 3 4 8&#92;n1 3 -1 -3 5 3&#92;n3 6 7 11&#92;n' | node p2-window-fleet.mjs
// Expected stdout:
// 3 3 5 5
// 4

import fs from 'node:fs';

export function slidingWindowMax(loads, windowSize) {
  // TODO (Chapter 3: Monotonic Deque in O(N)):
  // Return an array of length loads.length - windowSize + 1 with the max of each window.
  // Store indices in a decreasing deque and advance a head pointer instead of Array.shift()!
  throw new Error('TODO: implement slidingWindowMax');
}

export function minInspectionRate(batches, maxHours) {
  // TODO (Chapter 4: Binary Search on Answer using firstTrue(lo, hi, ok)):
  // Each hour processes at most &#96;rate&#96; units of ONE batch (ceil(batch / rate) hours per batch).
  // Find the smallest integer rate &gt;= 1 such that total hours &lt;= maxHours.
  // Search on half-open [1, max(batches) + 1) using lo + Math.floor((hi - lo) / 2).
  throw new Error('TODO: implement minInspectionRate');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin + single buffered stdout write):
  // Input format:
  //   N W B H
  //   loads[0] ... loads[N-1]
  //   batches[0] ... batches[B-1]
  // Output format (2 lines):
  //   max_0 max_1 ... max_{N-W}
  //   minRate
  void rawInput;
  throw new Error('TODO: implement runCli in p2-window-fleet.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p2-window-fleet.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/p3-deploy-route.mjs &lt;&lt;'EOF'
// PE OA Problem 3 (22 min) — LabFlow Deploy Order &amp; Network Route (Chapters 6, 7, 10)
// Run standalone:
//   printf '4 3 4 0 3&#92;n2 3&#92;n0 2&#92;n1 2&#92;n0 1 4&#92;n0 2 1&#92;n2 1 2&#92;n1 3 1&#92;n' | node p3-deploy-route.mjs
// Expected stdout:
// 0 1 2 3
// 4

import fs from 'node:fs';

export class MinHeap {
  // TODO (Chapter 6: Reusable binary Min-Heap with custom comparator (a, b) =&gt; number):
  // Implement push(x), pop(), peek(), size().
  constructor(compare = (a, b) =&gt; a - b) {
    this.compare = compare;
    this.data = [];
  }
  size() {
    return this.data.length;
  }
  peek() {
    return this.data[0];
  }
  push(val) {
    void val;
    throw new Error('TODO: implement MinHeap.push');
  }
  pop() {
    throw new Error('TODO: implement MinHeap.pop');
  }
}

export function smallestTopoOrder(vertexCount, depEdges) {
  // TODO (Chapters 6 &amp; 7: Kahn's algorithm with MinHeap):
  // depEdges: array of [u, v] meaning u must deploy before v.
  // Return lexicographically smallest topological order of 0..vertexCount-1,
  // or null if a cycle exists.
  throw new Error('TODO: implement smallestTopoOrder');
}

export function shortestLatency(vertexCount, netEdges, src, dst) {
  // TODO (Chapters 6 &amp; 7: Dijkstra with MinHeap on non-negative weights):
  // netEdges: array of [u, v, w] with w &gt;= 0.
  // Skip stale heap entries (d &gt; dist[u]). Return shortest distance from src to dst, or -1.
  throw new Error('TODO: implement shortestLatency');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin + single buffered stdout write):
  // Input format:
  //   V E_dep E_net src dst
  //   u v          (repeated E_dep times)
  //   u v w        (repeated E_net times)
  // Output format (2 lines):
  //   topo order space-separated, OR "CYCLE"
  //   shortestLatency (or -1)
  void rawInput;
  throw new Error('TODO: implement runCli in p3-deploy-route.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p3-deploy-route.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/p4-lab-allocator.mjs &lt;&lt;'EOF'
// PE OA Problem 4 (28 min) — LabFlow Grant Knapsack &amp; Sensor Bundles (Chapters 8, 9, 10)
// Run standalone:
//   printf '4 7 6 8&#92;n2 3&#92;n3 4&#92;n4 5&#92;n5 8&#92;n10 1 2 7 6 1&#92;n' | node p4-lab-allocator.mjs
// Expected stdout:
// 11 3

import fs from 'node:fs';

export function maxGrantValue(items, budget) {
  // TODO (Chapter 9: 0/1 Knapsack in O(N * budget) time, O(budget) space):
  // items: array of [cost, value] with 1 &lt;= cost &lt;= 5000, 1 &lt;= value &lt;= 10^6 (total fits 32-bit int), each item picked at most once.
  // State: dp[c] = max value using budget at most c.
  // Iterate c BACKWARDS from budget down to cost so no item is reused.
  // (Partial-score PE strategy: brute force 2^N passes small tests if short on time.)
  throw new Error('TODO: implement maxGrantValue');
}

export function countUniqueBundles(weights, target) {
  // TODO (Chapter 8: Backtracking Combination Sum II with sort + break + sibling dedup):
  // Each sensor in weights (1 &lt;= weights[i] &lt;= 10^9, 1 &lt;= target &lt;= 10^9) may be used at most once; weights may contain duplicates.
  // Return the count of UNIQUE multisets summing to target.
  // Do NOT mutate caller's weights array; copy &amp; sort numerically ascending first.
  throw new Error('TODO: implement countUniqueBundles');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin + single buffered stdout write):
  // Input format:
  //   N C P T
  //   cost_0 val_0
  //   ...
  //   cost_{N-1} val_{N-1}
  //   w_0 w_1 ... w_{P-1}
  // Output format (1 line):
  //   "&lt;maxGrantValue&gt; &lt;countUniqueBundles&gt;&#92;n"
  void rawInput;
  throw new Error('TODO: implement runCli in p4-lab-allocator.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p4-lab-allocator.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/oa-audit.mjs &lt;&lt;'EOF'
// LabFlow OA Code-Review &amp; Bug-Hunt Module (Chapters 1, 3, 5, 6, 9, 10)
// Four realistic buggy intern submissions are below.
// Run &#96;node judge.mjs&#96; to see failing assertions, diagnose each root cause, and patch them.
// Note: Audit B reuses MinHeap from p3-deploy-route.mjs — finish Milestone 3 first
// (or use a small sorted array of active end times as a fallback if solving Audit B earlier).
import { MinHeap } from './p3-deploy-route.mjs';

// --- Audit A (Chapter 5: BST Range &amp; Trie isEnd) ---

export function isValidBstRange(root) {
  if (!root) return true;
  if (root.left &amp;&amp; root.left.val &gt;= root.val) return false;
  if (root.right &amp;&amp; root.right.val &lt;= root.val) return false;
  return isValidBstRange(root.left) &amp;&amp; isValidBstRange(root.right);
}

export class PrefixDirectory {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }
  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) cur.children.set(ch, { children: new Map(), isEnd: false });
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }
  hasExact(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) return false;
      cur = cur.children.get(ch);
    }
    return true;
  }
}

// --- Audit B (Chapters 1 &amp; 6: Half-open Intervals &amp; Comparator; reuse MinHeap from P3) ---

export function minLabRooms(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals.slice().sort();
  const activeEnds = [];
  for (const [start, end] of sorted) {
    activeEnds.sort((a, b) =&gt; a - b);
    if (activeEnds.length &gt; 0 &amp;&amp; activeEnds[0] &lt; start) {
      activeEnds.shift();
    }
    activeEnds.push(end);
  }
  return activeEnds.length;
}

// --- Audit C (Chapters 3 &amp; 10: OA Stdin Token Parser &amp; Multi-Bracket Stack) ---

export function parseOaInts(raw) {
  const lines = raw.split('&#92;n');
  const out = [];
  for (const line of lines) {
    if (line.length === 0) continue;
    for (const part of line.split(' ')) {
      out.push(Number(part));
    }
  }
  return out;
}

export function isBalancedOps(expr) {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(' || ch === '[' || ch === '{') open += 1;
    else if (ch === ')' || ch === ']' || ch === '}') {
      open -= 1;
      if (open &lt; 0) return false;
    }
  }
  return open === 0;
}

// --- Audit D (Chapter 9: 0/1 Knapsack Loop Direction &amp; Greedy Coin Counterexample) ---

export function auditKnapsack01(items, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (const [cost, value] of items) {
    for (let c = cost; c &lt;= capacity; c += 1) {
      if (dp[c - cost] + value &gt; dp[c]) dp[c] = dp[c - cost] + value;
    }
  }
  return dp[capacity];
}

export function auditMinCoins(coins, target) {
  const sorted = coins.slice().sort((a, b) =&gt; b - a);
  let rem = target;
  let used = 0;
  for (const c of sorted) {
    while (rem &gt;= c) {
      rem -= c;
      used += 1;
    }
  }
  return rem === 0 ? used : -1;
}
EOF
cat &gt; khoi-dau/judge.mjs &lt;&lt;'EOF'
// LabFlow PE / Online Assessment Automated Judge &amp; Benchmark Harness
// Usage:
//   node judge.mjs          -&gt; run sample, hidden, stress, differential &amp; audit suites
//   node judge.mjs --bench  -&gt; also run 4 real Big-O / OA I/O benchmarks

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RUN_BENCH = process.argv.includes('--bench');

// Deterministic Park-Miller PRNG (Lesson 10.3: exact in IEEE-754 double &amp; Java)
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}
function randInt(rng, lo, hi) {
  return lo + (rng() % (hi - lo + 1));
}

function runProgram(file, stdinText, timeoutMs = 3000) {
  const fullPath = path.join(DIR, file);
  const t0 = performance.now();
  const res = spawnSync(process.execPath, [fullPath], {
    input: stdinText,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  const ms = performance.now() - t0;
  if (res.error &amp;&amp; res.error.code === 'ETIMEDOUT') {
    return { status: 'TLE', stdout: '', stderr: 'Time Limit Exceeded', ms };
  }
  if (res.status !== 0) {
    const firstErr = (res.stderr || '').split('&#92;n').find((l) =&gt; l.includes('Error:')) || 'Runtime Error';
    return { status: 'RE', stdout: res.stdout || '', stderr: firstErr.trim(), ms };
  }
  return { status: 'OK', stdout: (res.stdout || '').replace(/&#92;r&#92;n/g, '&#92;n').trim(), stderr: '', ms };
}

function verifyCase(file, name, input, expected, timeoutMs = 3000) {
  const r = runProgram(file, input, timeoutMs);
  if (r.status !== 'OK') {
    return { name, pass: false, verdict: r.status, detail: r.stderr, ms: r.ms };
  }
  if (r.stdout !== expected.trim()) {
    const gotPreview = r.stdout.length &gt; 60 ? r.stdout.slice(0, 60) + '...' : r.stdout;
    const expPreview = expected.length &gt; 60 ? expected.slice(0, 60) + '...' : expected;
    return { name, pass: false, verdict: 'WA', detail: 'expected "' + expPreview + '" got "' + gotPreview + '"', ms: r.ms };
  }
  return { name, pass: true, verdict: 'AC', detail: '', ms: r.ms };
}

// --- Independent Brute-Force Oracles (for 100-case Differential Testing) ---

function refP1Brute(deltas, devices, target, k) {
  let countExactT = 0;
  for (let i = 0; i &lt; deltas.length; i += 1) {
    let sum = 0;
    for (let j = i; j &lt; deltas.length; j += 1) {
      sum += deltas[j];
      if (sum === target) countExactT += 1;
    }
  }
  let maxLenAtMostK = 0;
  for (let i = 0; i &lt; devices.length; i += 1) {
    const seen = new Set();
    for (let j = i; j &lt; devices.length; j += 1) {
      seen.add(devices[j]);
      if (seen.size &lt;= k &amp;&amp; j - i + 1 &gt; maxLenAtMostK) maxLenAtMostK = j - i + 1;
    }
  }
  return { countExactT, maxLenAtMostK };
}

function refP2Brute(loads, w, batches, h) {
  const maxes = [];
  for (let i = 0; i + w &lt;= loads.length; i += 1) {
    let m = loads[i];
    for (let j = i + 1; j &lt; i + w; j += 1) if (loads[j] &gt; m) m = loads[j];
    maxes.push(m);
  }
  let maxB = 1;
  for (const b of batches) if (b &gt; maxB) maxB = b;
  let rate = 1;
  while (rate &lt;= maxB) {
    let hrs = 0;
    for (const b of batches) hrs += Math.ceil(b / rate);
    if (hrs &lt;= h) break;
    rate += 1;
  }
  return { maxes, rate };
}

function refP3Brute(v, depEdges, netEdges, src, dst) {
  const indeg = new Array(v).fill(0);
  const adj = Array.from({ length: v }, () =&gt; []);
  for (const [a, b] of depEdges) {
    adj[a].push(b);
    indeg[b] += 1;
  }
  const used = new Array(v).fill(0);
  const order = [];
  for (let step = 0; step &lt; v; step += 1) {
    let pick = -1;
    for (let i = 0; i &lt; v; i += 1) {
      if (!used[i] &amp;&amp; indeg[i] === 0) {
        pick = i;
        break;
      }
    }
    if (pick === -1) break;
    used[pick] = 1;
    order.push(pick);
    for (const nxt of adj[pick]) indeg[nxt] -= 1;
  }
  const topo = order.length === v ? order : null;

  const dist = new Array(v).fill(Infinity);
  dist[src] = 0;
  for (let iter = 0; iter &lt; v - 1; iter += 1) {
    let changed = false;
    for (const [a, b, w] of netEdges) {
      if (dist[a] !== Infinity &amp;&amp; dist[a] + w &lt; dist[b]) {
        dist[b] = dist[a] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return { topo, latency: dist[dst] === Infinity ? -1 : dist[dst] };
}

function refP4Brute(items, budget, weights, target) {
  let best = 0;
  const n = items.length;
  for (let mask = 0; mask &lt; (1 &lt;&lt; n); mask += 1) {
    let c = 0;
    let v = 0;
    for (let i = 0; i &lt; n; i += 1) {
      if ((mask &amp; (1 &lt;&lt; i)) !== 0) {
        c += items[i][0];
        v += items[i][1];
      }
    }
    if (c &lt;= budget &amp;&amp; v &gt; best) best = v;
  }
  const uniq = new Set();
  const p = weights.length;
  for (let mask = 0; mask &lt; (1 &lt;&lt; p); mask += 1) {
    let sum = 0;
    const picked = [];
    for (let i = 0; i &lt; p; i += 1) {
      if ((mask &amp; (1 &lt;&lt; i)) !== 0) {
        sum += weights[i];
        picked.push(weights[i]);
      }
    }
    if (sum === target) {
      picked.sort((a, b) =&gt; a - b);
      uniq.add(picked.join(','));
    }
  }
  return { best, uniqueCount: uniq.size };
}

// --- Build Deterministic Stress Inputs ---

function buildP1Stress() {
  const n = 100000;
  const lines = [n + ' 0 3'];
  for (let i = 0; i &lt; n; i += 1) {
    const delta = i % 2 === 0 ? 1 : -1;
    const dev = i &lt; 50000 ? i % 3 : i % 5;
    lines.push(delta + ' ' + dev);
  }
  // Exact zero-sum subarrays for alternating +1, -1 of length 100000:
  // prefix sums take value 0 at 50001 positions and value 1 at 50000 positions:
  // C(50001, 2) + C(50000, 2) = 1250025000 + 1249975000 = 2500000000
  // Max length with at most 3 distinct devices: indices 0..50002 has devices {0,1,2} -&gt; length 50003
  return { input: lines.join('&#92;n') + '&#92;n', expected: '2500000000 50003' };
}

function buildP2Stress() {
  const n = 80000;
  const w = 10000;
  const b = 50000;
  const h = 100000;
  const loads = new Array(n);
  for (let i = 0; i &lt; n; i += 1) loads[i] = i + 1;
  const batches = new Array(b);
  for (let i = 0; i &lt; b; i += 1) batches[i] = 1000;
  const expMax = new Array(n - w + 1);
  for (let i = 0; i &lt;= n - w; i += 1) expMax[i] = i + w;
  // Each of 50000 batches of size 1000 can take at most 2 hours -&gt; min rate = 500
  return {
    input: n + ' ' + w + ' ' + b + ' ' + h + '&#92;n' + loads.join(' ') + '&#92;n' + batches.join(' ') + '&#92;n',
    expected: expMax.join(' ') + '&#92;n500',
  };
}

function buildP3Stress() {
  const v = 20000;
  const lines = [v + ' ' + (v - 1) + ' ' + (2 * v - 3) + ' 0 ' + (v - 1)];
  for (let i = 0; i &lt; v - 1; i += 1) lines.push(i + ' ' + (i + 1));
  for (let i = 0; i &lt; v - 1; i += 1) lines.push(i + ' ' + (i + 1) + ' 2');
  for (let i = 0; i &lt; v - 2; i += 1) lines.push(i + ' ' + (i + 2) + ' 3');
  const topo = [];
  for (let i = 0; i &lt; v; i += 1) topo.push(i);
  // Shortest path from 0 to 19999: 9999 jumps of +2 (cost 3 each = 29997) + one +1 step (cost 2) = 29999
  return { input: lines.join('&#92;n') + '&#92;n', expected: topo.join(' ') + '&#92;n29999' };
}

function buildP4Stress() {
  const n = 400;
  const cap = 1000;
  const p = 18;
  const target = 45;
  const lines = [n + ' ' + cap + ' ' + p + ' ' + target];
  for (let i = 0; i &lt; n; i += 1) {
    const cost = (i % 10) + 1;
    const val = cost * 3 + (i % 5);
    lines.push(cost + ' ' + val);
  }
  const weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 2, 4, 6, 8, 10, 5, 5, 10];
  lines.push(weights.join(' '));
  // Verified independently via 2D DP (3572) and 2^18 bitmask enumeration (437)
  return { input: lines.join('&#92;n') + '&#92;n', expected: '3572 437' };
}

// --- Run OA Problem Suites ---

const p1Stress = buildP1Stress();
const p2Stress = buildP2Stress();
const p3Stress = buildP3Stress();
const p4Stress = buildP4Stress();

const suites = [
  {
    id: 'P1',
    file: 'p1-quota-stream.mjs',
    maxPts: 1.5,
    cases: [
      {
        name: 'sample',
        input: '5 3 2&#92;n1 10&#92;n2 20&#92;n-1 10&#92;n2 30&#92;n1 20&#92;n',
        expected: '3 3',
      },
      {
        name: 'hidden-crlf-negatives-zeros',
        input: '  6   0   1 &#92;r&#92;n&#92;r&#92;n 0   7 &#92;r&#92;n -3   7 &#92;r&#92;n  3   7 &#92;r&#92;n 0   9 &#92;r&#92;n -2   9 &#92;r&#92;n 2   9 &#92;r&#92;n',
        expected: '10 3',
      },
      {
        name: 'hidden-single-and-large-sum',
        input: '3 3000000000 2&#92;n1000000000 5&#92;n1000000000 5&#92;n1000000000 8&#92;n',
        expected: '1 3',
      },
      {
        name: 'stress-100k',
        input: p1Stress.input,
        expected: p1Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
  {
    id: 'P2',
    file: 'p2-window-fleet.mjs',
    maxPts: 1.5,
    cases: [
      {
        name: 'sample',
        input: '6 3 4 8&#92;n1 3 -1 -3 5 3&#92;n3 6 7 11&#92;n',
        expected: '3 3 5 5&#92;n4',
      },
      {
        name: 'hidden-crlf-all-negative-tight-hours',
        input: '5 2 3 3&#92;r&#92;n -9  -4  -7  -2  -8 &#92;r&#92;n 1000000000  500000000  1 &#92;r&#92;n',
        expected: '-4 -4 -2 -2&#92;n1000000000',
      },
      {
        name: 'hidden-window-equals-n-and-rate-1',
        input: '4 4 3 100&#92;n5 2 9 1&#92;n3 4 5&#92;n',
        expected: '9&#92;n1',
      },
      {
        name: 'stress-80k',
        input: p2Stress.input,
        expected: p2Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
  {
    id: 'P3',
    file: 'p3-deploy-route.mjs',
    maxPts: 2.0,
    cases: [
      {
        name: 'sample',
        input: '4 3 4 0 3&#92;n2 3&#92;n0 2&#92;n1 2&#92;n0 1 4&#92;n0 2 1&#92;n2 1 2&#92;n1 3 1&#92;n',
        expected: '0 1 2 3&#92;n4',
      },
      {
        name: 'hidden-cycle-and-unreachable',
        input: '4 3 2 0 3&#92;r&#92;n 0 1 &#92;r&#92;n 1 2 &#92;r&#92;n 2 0 &#92;r&#92;n 0 1 5 &#92;r&#92;n 1 2 3 &#92;r&#92;n',
        expected: 'CYCLE&#92;n-1',
      },
      {
        name: 'hidden-lex-order-zero-weight-parallel',
        input: '5 3 5 0 4&#92;n4 2&#92;n3 2&#92;n1 0&#92;n0 2 10&#92;n0 2 0&#92;n2 4 7&#92;n0 4 9&#92;n2 4 4&#92;n',
        expected: '1 0 3 4 2&#92;n4',
      },
      {
        name: 'stress-20k',
        input: p3Stress.input,
        expected: p3Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
  {
    id: 'P4',
    file: 'p4-lab-allocator.mjs',
    maxPts: 2.0,
    cases: [
      {
        name: 'sample',
        input: '4 7 6 8&#92;n2 3&#92;n3 4&#92;n4 5&#92;n5 8&#92;n10 1 2 7 6 1&#92;n',
        expected: '11 3',
      },
      {
        name: 'hidden-crlf-duplicates-and-impossible',
        input: '3 5 5 10&#92;r&#92;n 6 100 &#92;r&#92;n 3 7 &#92;r&#92;n 3 7 &#92;r&#92;n 2 2 2 2 2 &#92;r&#92;n',
        expected: '7 1',
      },
      {
        name: 'hidden-no-reuse-and-dedup',
        input: '3 6 6 6&#92;n2 5&#92;n4 8&#92;n3 6&#92;n1 1 2 2 3 3&#92;n',
        expected: '13 3',
      },
      {
        name: 'stress-400x1000-and-18',
        input: p4Stress.input,
        expected: p4Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
];

let totalScore = 0;
let allPassed = true;

console.log('=== LABFLOW PE / ONLINE ASSESSMENT JUDGE ===');
for (const s of suites) {
  let passedCount = 0;
  const details = [];
  for (const c of s.cases) {
    const r = verifyCase(s.file, c.name, c.input, c.expected, c.timeoutMs || 3000);
    if (r.pass) passedCount += 1;
    details.push(
      '  [' + r.verdict + '] ' + r.name + ' (' + r.ms.toFixed(1) + 'ms)' + (r.detail ? ' — ' + r.detail : '')
    );
  }
  const earned = Number(((passedCount / s.cases.length) * s.maxPts).toFixed(2));
  totalScore += earned;
  if (passedCount !== s.cases.length) allPassed = false;
  console.log(s.id + ' (' + s.file + '): ' + passedCount + '/' + s.cases.length + ' AC -&gt; ' + earned.toFixed(2) + '/' + s.maxPts.toFixed(2) + ' pts');
  for (const d of details) console.log(d);
}

// --- Run OA Audit Suite (1.0 pt) ---

async function runAuditSuite() {
  const mod = await import(pathToFileURL(path.join(DIR, 'oa-audit.mjs')).href);
  const checks = [
    [
      'Audit-A (BST range + Trie isEnd)',
      () =&gt; {
        const badBst = {
          val: 5,
          left: { val: 1, left: null, right: null },
          right: { val: 7, left: { val: 3, left: null, right: null }, right: { val: 8, left: null, right: null } },
        };
        const goodBst = {
          val: 5,
          left: { val: 2, left: { val: 1, left: null, right: null }, right: { val: 4, left: null, right: null } },
          right: { val: 8, left: { val: 6, left: null, right: null }, right: { val: 9, left: null, right: null } },
        };
        assert.equal(mod.isValidBstRange(badBst), false, 'BST must reject 3 in right subtree of 5');
        assert.equal(mod.isValidBstRange(goodBst), true, 'Valid BST must pass');
        const dir = new mod.PrefixDirectory();
        dir.insert('labflow');
        assert.equal(dir.hasExact('lab'), false, 'Trie prefix must not match as exact word');
        assert.equal(dir.hasExact('labflow'), true, 'Inserted word must match');
      },
    ],
    [
      'Audit-B (Half-open intervals + numeric sort)',
      () =&gt; {
        assert.equal(mod.minLabRooms([[1, 2], [2, 3], [3, 4]]), 1, 'Half-open touching intervals need 1 room');
        assert.equal(mod.minLabRooms([[10, 12], [2, 5], [4, 11]]), 2, 'Numeric sort required, not lexicographic');
        assert.equal(mod.minLabRooms([[0, 30], [5, 10], [15, 20]]), 2, 'Overlapping peak is 2');
      },
    ],
    [
      'Audit-C (Token stdin parser + multi-bracket stack)',
      () =&gt; {
        assert.deepEqual(mod.parseOaInts('  3  -1 &#92;r&#92;n 4   5 &#92;r&#92;n'), [3, -1, 4, 5], 'CRLF and double spaces must parse cleanly');
        assert.equal(mod.isBalancedOps('([)]'), false, 'Interleaved brackets must fail');
        assert.equal(mod.isBalancedOps('{[()()]}'), true, 'Properly nested brackets must pass');
      },
    ],
    [
      'Audit-D (0/1 Knapsack backward loop + DP coin change)',
      () =&gt; {
        assert.equal(mod.auditKnapsack01([[3, 10], [4, 12]], 6), 12, 'Each item can be picked at most once (expected 12, not 20)');
        assert.equal(mod.auditMinCoins([1, 4, 6], 8), 2, 'DP must find 4+4=8 (2 coins), not greedy 6+1+1 (3 coins)');
        assert.equal(mod.auditMinCoins([4, 6], 5), -1, 'Impossible target must return -1');
      },
    ],
  ];

  let passed = 0;
  const lines = [];
  for (const [name, fn] of checks) {
    try {
      fn();
      passed += 1;
      lines.push('  [AC] ' + name);
    } catch (err) {
      lines.push('  [WA] ' + name + ' — ' + err.message);
    }
  }
  const pts = Number(((passed / checks.length) * 1.0).toFixed(2));
  totalScore += pts;
  if (passed !== checks.length) allPassed = false;
  console.log('AUDIT (oa-audit.mjs): ' + passed + '/' + checks.length + ' AC -&gt; ' + pts.toFixed(2) + '/1.00 pts');
  for (const l of lines) console.log(l);
}

// --- Run 100-Case Seeded Differential Suite (1.0 pt) ---

async function runDiffSuite() {
  const rng = makeRng(20261207);
  let passed = 0;
  let firstFail = '';
  try {
    const p1 = await import(pathToFileURL(path.join(DIR, 'p1-quota-stream.mjs')).href);
    const p2 = await import(pathToFileURL(path.join(DIR, 'p2-window-fleet.mjs')).href);
    const p3 = await import(pathToFileURL(path.join(DIR, 'p3-deploy-route.mjs')).href);
    const p4 = await import(pathToFileURL(path.join(DIR, 'p4-lab-allocator.mjs')).href);

    for (let t = 0; t &lt; 25; t += 1) {
      const n = randInt(rng, 1, 14);
      const deltas = Array.from({ length: n }, () =&gt; randInt(rng, -4, 4));
      const devs = Array.from({ length: n }, () =&gt; randInt(rng, 1, 5));
      const target = randInt(rng, -5, 5);
      const k = randInt(rng, 1, 4);
      const got = p1.solveQuotaStream(deltas, devs, target, k);
      const exp = refP1Brute(deltas, devs, target, k);
      assert.deepEqual(got, exp, 'P1 diff fail at trial ' + t);
      passed += 1;
    }

    for (let t = 0; t &lt; 25; t += 1) {
      const n = randInt(rng, 1, 14);
      const w = randInt(rng, 1, n);
      const loads = Array.from({ length: n }, () =&gt; randInt(rng, -10, 10));
      const b = randInt(rng, 1, 8);
      const batches = Array.from({ length: b }, () =&gt; randInt(rng, 1, 20));
      const h = randInt(rng, b, b * 4);
      const gotMax = p2.slidingWindowMax(loads, w);
      const gotRate = p2.minInspectionRate(batches, h);
      const exp = refP2Brute(loads, w, batches, h);
      assert.deepEqual({ maxes: gotMax, rate: gotRate }, exp, 'P2 diff fail at trial ' + t);
      passed += 1;
    }

    for (let t = 0; t &lt; 25; t += 1) {
      const v = randInt(rng, 2, 8);
      const depEdges = [];
      const netEdges = [];
      const depCount = randInt(rng, 0, v * 2);
      for (let e = 0; e &lt; depCount; e += 1) {
        const a = randInt(rng, 0, v - 1);
        const b = randInt(rng, 0, v - 1);
        if (a !== b) depEdges.push([a, b]);
      }
      const netCount = randInt(rng, 0, v * 2);
      for (let e = 0; e &lt; netCount; e += 1) {
        netEdges.push([randInt(rng, 0, v - 1), randInt(rng, 0, v - 1), randInt(rng, 0, 15)]);
      }
      const src = randInt(rng, 0, v - 1);
      const dst = randInt(rng, 0, v - 1);
      const gotTopo = p3.smallestTopoOrder(v, depEdges);
      const gotLat = p3.shortestLatency(v, netEdges, src, dst);
      const exp = refP3Brute(v, depEdges, netEdges, src, dst);
      assert.deepEqual({ topo: gotTopo, latency: gotLat }, exp, 'P3 diff fail at trial ' + t);
      passed += 1;
    }

    for (let t = 0; t &lt; 25; t += 1) {
      const n = randInt(rng, 1, 9);
      const budget = randInt(rng, 1, 18);
      const items = Array.from({ length: n }, () =&gt; [randInt(rng, 1, 8), randInt(rng, 1, 15)]);
      const p = randInt(rng, 1, 10);
      const weights = Array.from({ length: p }, () =&gt; randInt(rng, 1, 6));
      const target = randInt(rng, 1, 12);
      const gotBest = p4.maxGrantValue(items, budget);
      const gotComb = p4.countUniqueBundles(weights, target);
      const exp = refP4Brute(items, budget, weights, target);
      assert.deepEqual({ best: gotBest, uniqueCount: gotComb }, exp, 'P4 diff fail at trial ' + t);
      passed += 1;
    }
  } catch (err) {
    firstFail = err.message;
  }

  const pts = Number(((passed / 100) * 1.0).toFixed(2));
  totalScore += pts;
  if (passed !== 100) allPassed = false;
  console.log(
    'DIFF-TEST: ' + passed + '/100 PASS -&gt; ' + pts.toFixed(2) + '/1.00 pts' + (firstFail ? ' (' + firstFail + ')' : '')
  );
}

// --- Real Benchmarks (--bench) ---

async function runBenchmarks() {
  console.log('&#92;n=== REAL BENCHMARKS (Naive vs Optimal &amp; OA I/O) ===');
  const p1 = await import(pathToFileURL(path.join(DIR, 'p1-quota-stream.mjs')).href);
  const p2 = await import(pathToFileURL(path.join(DIR, 'p2-window-fleet.mjs')).href);
  const p3 = await import(pathToFileURL(path.join(DIR, 'p3-deploy-route.mjs')).href);

  // Bench 1: Subarray Sum O(N^2) vs Prefix Map O(N)
  const rng = makeRng(42);
  for (const n of [2000, 6000]) {
    const arr = Array.from({ length: n }, () =&gt; randInt(rng, -5, 5));
    const dev = Array.from({ length: n }, () =&gt; randInt(rng, 1, 4));
    const t0 = performance.now();
    let naiveCnt = 0;
    for (let i = 0; i &lt; n; i += 1) {
      let s = 0;
      for (let j = i; j &lt; n; j += 1) {
        s += arr[j];
        if (s === 0) naiveCnt += 1;
      }
    }
    const msNaive = performance.now() - t0;
    const t1 = performance.now();
    const fast = p1.solveQuotaStream(arr, dev, 0, 2);
    const msFast = performance.now() - t1;
    assert.equal(fast.countExactT, naiveCnt);
    console.log(
      'Bench-1 PrefixSum N=' + n + ': naive O(N^2)=' + msNaive.toFixed(2) + 'ms | Map O(N)=' + msFast.toFixed(2) + 'ms | count=' + naiveCnt
    );
  }

  // Bench 2: Array.shift() Deque vs Head-Pointer Monotonic Deque
  for (const n of [40000, 80000]) {
    const loads = Array.from({ length: n }, (_, i) =&gt; n - i); // descending forces maximum deque churn
    const w = Math.floor(n / 4);
    const t0 = performance.now();
    const q = [];
    const outShift = [];
    for (let i = 0; i &lt; n; i += 1) {
      while (q.length &gt; 0 &amp;&amp; q[0] &lt;= i - w) q.shift();
      while (q.length &gt; 0 &amp;&amp; loads[q[q.length - 1]] &lt;= loads[i]) q.pop();
      q.push(i);
      if (i &gt;= w - 1) outShift.push(loads[q[0]]);
    }
    const msShift = performance.now() - t0;
    const t1 = performance.now();
    const outHead = p2.slidingWindowMax(loads, w);
    const msHead = performance.now() - t1;
    assert.equal(outHead.length, outShift.length);
    assert.equal(outHead[0], outShift[0]);
    assert.equal(outHead[outHead.length - 1], outShift[outShift.length - 1]);
    console.log(
      'Bench-2 Deque N=' + n + ': Array.shift()=' + msShift.toFixed(2) + 'ms | head-ptr O(N)=' + msHead.toFixed(2) + 'ms | windows=' + outHead.length
    );
  }

  // Bench 3: Linear Dijkstra O(V^2) vs MinHeap Dijkstra O((V+E) log V)
  const v = 4000;
  const edges = [];
  for (let i = 0; i &lt; v - 1; i += 1) edges.push([i, i + 1, 2]);
  for (let i = 0; i &lt; v - 2; i += 1) edges.push([i, i + 2, 3]);
  const adj = Array.from({ length: v }, () =&gt; []);
  for (const [a, b, w] of edges) adj[a].push([b, w]);
  const t0 = performance.now();
  const dist = new Array(v).fill(Infinity);
  const vis = new Uint8Array(v);
  dist[0] = 0;
  for (let step = 0; step &lt; v; step += 1) {
    let u = -1;
    for (let i = 0; i &lt; v; i += 1) if (!vis[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    vis[u] = 1;
    for (const [to, w] of adj[u]) if (dist[u] + w &lt; dist[to]) dist[to] = dist[u] + w;
  }
  const msArr = performance.now() - t0;
  const t1 = performance.now();
  const fastDist = p3.shortestLatency(v, edges, 0, v - 1);
  const msHeap = performance.now() - t1;
  assert.equal(fastDist, dist[v - 1]);
  console.log(
    'Bench-3 Dijkstra V=' + v + ': array O(V^2)=' + msArr.toFixed(2) + 'ms | MinHeap=' + msHeap.toFixed(2) + 'ms | dist=' + fastDist
  );

  // Bench 4: OA stdout — console.log per line vs single buffered stdout.write (50000 lines)
  const linesCount = 50000;
  const tLine0 = performance.now();
  const rSlow = spawnSync(process.execPath, ['-e', 'for (let i = 0; i &lt; ' + linesCount + '; i++) console.log(i);'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  const msLog = performance.now() - tLine0;
  const tBuf0 = performance.now();
  const rFast = spawnSync(
    process.execPath,
    ['-e', 'const a = []; for (let i = 0; i &lt; ' + linesCount + '; i++) a.push(i); process.stdout.write(a.join("&#92;&#92;n") + "&#92;&#92;n");'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
  );
  const msBuf = performance.now() - tBuf0;
  assert.equal(rSlow.stdout.length, rFast.stdout.length);
  console.log(
    'Bench-4 OA stdout ' + linesCount + ' lines: console.log=' + msLog.toFixed(2) + 'ms | buffered write=' + msBuf.toFixed(2) + 'ms | bytes=' + rFast.stdout.length
  );
}

await runAuditSuite();
await runDiffSuite();

const reportPath = path.join(DIR, 'MOCK-REPORT.md');
const reportDone = fs.existsSync(reportPath) &amp;&amp; !fs.readFileSync(reportPath, 'utf8').includes('[TODO]');
console.log(
  'MOCK-REPORT.md: ' + (reportDone ? 'FILLED (ready for 1.0 pt manual review)' : 'INCOMPLETE (contains [TODO] placeholders — fill after 45-min mock)')
);
console.log(
  'AUTO-SCORE: ' + totalScore.toFixed(2) + '/9.00 (+ 1.00 manual mock/defence) | VERDICT: ' + (allPassed ? 'PASS' : 'FAIL')
);

if (RUN_BENCH &amp;&amp; allPassed) {
  await runBenchmarks();
}

process.exit(allPassed ? 0 : 1);
EOF
cat &gt; khoi-dau/MOCK-REPORT.md &lt;&lt;'EOF'
# LabFlow PE Capstone — OA Post-Mortem &amp; 45-Minute Mock Interview Report

## 1. OA 90-Minute Simulation Log
- Date / Format: [TODO: PE 90 min OR Extended 1-2 weeks]
- Problem order solved: [TODO: e.g. P1 (12m) -&gt; P2 (18m) -&gt; P3 (22m) -&gt; P4 (28m) -&gt; 10m edge-case check]
- Automated judge score (&#96;node judge.mjs&#96;): [TODO: X.XX / 9.00]
- Biggest OA trap caught (and how I fixed it): [TODO]

## 2. Code-Review Bug-Hunt Notes (&#96;oa-audit.mjs&#96;)
- Audit A (BST range &amp; Trie &#96;isEnd&#96;): [TODO: symptom -&gt; root cause -&gt; fix]
- Audit B (Half-open intervals &amp; numeric sort): [TODO: symptom -&gt; root cause -&gt; fix]
- Audit C (OA stdin token parser &amp; multi-bracket stack): [TODO: symptom -&gt; root cause -&gt; fix]
- Audit D (0/1 Knapsack loop direction &amp; greedy coin counterexample): [TODO: symptom -&gt; root cause -&gt; fix]

## 3. 45-Minute Mock Interview Debrief (Two Fresh Problems)
- Interviewer / Candidate: [TODO]
- One behavior targeted for improvement today: [TODO]
- Mock Problem 1 (Lab Temperature Alert — Monotonic Stack, 15 min):
  - Brute force @ min __ | Optimal @ min __ | Code done @ min __ | Tested @ min __ | Hints used: 0/1/2/3
- Mock Problem 2 (LabFlow System Tree Max Path Sum — Tree DFS, 25 min):
  - Brute force @ min __ | Optimal @ min __ | Code done @ min __ | Tested @ min __ | Hints used: 0/1/2/3

### Four-Axis Rubric (1-4 each, observable evidence with timestamps)
- Communication: [TODO: score /4 + minute-stamped evidence]
- Problem solving: [TODO: score /4 + minute-stamped evidence]
- Technical competency: [TODO: score /4 + minute-stamped evidence]
- Testing: [TODO: score /4 + minute-stamped evidence]
- Verdict (Hire / Lean hire / No hire): [TODO]

### Spaced-Repetition Error Log (+1, +3, +7, +14 days)
- Error 1: [TODO: pattern | mistake | next review date]
- Error 2: [TODO: pattern | mistake | next review date]
- Error 3: [TODO: pattern | mistake | next review date]

## 4. Benchmark: 4 lines, each 'measurement -&gt; why' (&#96;node judge.mjs --bench&#96;)
- Bench-1 (Prefix Sum O(N^2) vs Map O(N)): [TODO: measurement -&gt; why]
- Bench-2 (Array.shift() vs head-pointer Deque): [TODO: measurement -&gt; why]
- Bench-3 (Dijkstra array O(V^2) vs MinHeap): [TODO: measurement -&gt; why]
- Bench-4 (console.log per line vs buffered stdout.write): [TODO: measurement -&gt; why]

## 5. Defence: 10 short answers
- Q1 (Big-O from constraints &amp; partial-score brute force): [TODO]
- Q2 (Prefix Sum vs Sliding Window on negative deltas): [TODO]
- Q3 (Array.shift() V8 left-trimming cliff vs head pointer): [TODO]
- Q4 (firstTrue half-open termination &amp; overflow safety): [TODO]
- Q5 (BST (lo, hi) bounds &amp; 50k skewed tree iterative postorder): [TODO]
- Q6 (Half-open intervals &lt;= &amp; JS default .sort() trap): [TODO]
- Q7 (Dijkstra negative weights &amp; stale-entry guard): [TODO]
- Q8 (Combination Sum II i &gt; start vs i &gt; 0 dedup): [TODO]
- Q9 (0/1 Knapsack backward loop &amp; greedy counterexample): [TODO]
- Q10 (NDA boundary &amp; fake recruiter OA repo check): [TODO]
EOF</code></pre>

<p><strong>Verify your baseline before writing any code:</strong> move into <code>khoi-dau/</code> and run the automated judge once to confirm the harness runs and every failing test prints a clear diagnostic:</p>
<pre><code class="language-bash">cd khoi-dau
node judge.mjs</code></pre>
<p>Expected baseline output (captured from running the starter kit on macOS arm64, Node v26.8.1 — millisecond values on your machine will differ):</p>
<div class="out">=== LABFLOW PE / ONLINE ASSESSMENT JUDGE ===
P1 (p1-quota-stream.mjs): 0/4 AC -&gt; 0.00/1.50 pts
  [RE] sample (46.0ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
  [RE] hidden-crlf-negatives-zeros (48.0ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
  [RE] hidden-single-and-large-sum (44.8ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
  [RE] stress-100k (43.9ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
P2 (p2-window-fleet.mjs): 0/4 AC -&gt; 0.00/1.50 pts
  [RE] sample (45.2ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
  [RE] hidden-crlf-all-negative-tight-hours (45.9ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
  [RE] hidden-window-equals-n-and-rate-1 (44.5ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
  [RE] stress-80k (44.8ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
P3 (p3-deploy-route.mjs): 0/4 AC -&gt; 0.00/2.00 pts
  [RE] sample (44.4ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
  [RE] hidden-cycle-and-unreachable (44.4ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
  [RE] hidden-lex-order-zero-weight-parallel (43.9ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
  [RE] stress-20k (47.7ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
P4 (p4-lab-allocator.mjs): 0/4 AC -&gt; 0.00/2.00 pts
  [RE] sample (46.2ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
  [RE] hidden-crlf-duplicates-and-impossible (45.8ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
  [RE] hidden-no-reuse-and-dedup (45.2ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
  [RE] stress-400x1000-and-18 (45.2ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
AUDIT (oa-audit.mjs): 0/4 AC -&gt; 0.00/1.00 pts
  [WA] Audit-A (BST range + Trie isEnd) — BST must reject 3 in right subtree of 5

true !== false

  [WA] Audit-B (Half-open intervals + numeric sort) — Half-open touching intervals need 1 room

2 !== 1

  [WA] Audit-C (Token stdin parser + multi-bracket stack) — CRLF and double spaces must parse cleanly
+ actual - expected

  [
+   0,
+   0,
    3,
+   0,
    -1,
+   0,
+   0,
    4,
+   0,
+   0,
    5,
+   0
  ]

  [WA] Audit-D (0/1 Knapsack backward loop + DP coin change) — Each item can be picked at most once (expected 12, not 20)

20 !== 12

DIFF-TEST: 0/100 PASS -&gt; 0.00/1.00 pts (TODO: implement solveQuotaStream)
MOCK-REPORT.md: INCOMPLETE (contains [TODO] placeholders — fill after 45-min mock)
AUTO-SCORE: 0.00/9.00 (+ 1.00 manual mock/defence) | VERDICT: FAIL</div>

<h3>🗺 Milestones</h3>

<h4>Milestone 1 — Solve P1 (<code>p1-quota-stream.mjs</code>, 12′ · Chapters 1, 2, 10)</h4>
<p>Implement <code>solveQuotaStream(deltas, deviceIds, target, maxDistinct)</code> and token-based <code>runCli(rawInput)</code>. Check why Part A requires <code>Map([[0, 1]])</code> with <em>lookup before insert</em> (if you insert first, <code>target = 0</code> counts empty subarrays), while Part B expands <code>right</code> and shrinks <code>left</code> only while <code>freq.size &gt; maxDistinct</code>, deleting keys at count <code>0</code>.</p>
<p><strong>Done when:</strong> standalone CLI prints <code>3 3</code> and <code>node judge.mjs</code> reports <code>P1 (p1-quota-stream.mjs): 4/4 AC -&gt; 1.50/1.50 pts</code>.</p>

<h4>Milestone 2 — Solve P2 (<code>p2-window-fleet.mjs</code>, 18′ · Chapters 3, 4, 10)</h4>
<p>Implement <code>slidingWindowMax(loads, windowSize)</code> using an index deque (<code>Int32Array</code> + <code>head</code>/<code>tail</code> pointers so front eviction is <code>O(1)</code> instead of <code>Array.shift()</code>'s <code>O(N)</code>) and <code>minInspectionRate(batches, maxHours)</code> using <code>firstTrue(1, maxBatch + 1, ok)</code>. Write both lines with a single <code>process.stdout.write</code>.</p>
<p><strong>Done when:</strong> standalone CLI prints <code>3 3 5 5</code> and <code>4</code>, and <code>node judge.mjs</code> reports <code>P2 (p2-window-fleet.mjs): 4/4 AC -&gt; 1.50/1.50 pts</code>.</p>

<h4>Milestone 3 — Solve P3 (<code>p3-deploy-route.mjs</code>, 22′ · Chapters 6, 7, 10)</h4>
<p>Implement <code>MinHeap</code> (sift-up on <code>push</code>, sift-down on <code>pop</code>), then reuse the exact same class twice: (1) Kahn's topological sort pushing <code>indegree === 0</code> vertices into a numeric MinHeap so the smallest available service ID always deploys next (returning <code>null</code> -&gt; <code>CYCLE</code> if <code>order.length &lt; vertexCount</code>); and (2) Dijkstra pushing <code>[dist, node]</code> pairs, skipping stale pops via <code>if (d &gt; dist[u]) continue</code>.</p>
<p><strong>Done when:</strong> standalone CLI prints <code>0 1 2 3</code> and <code>4</code>, and <code>node judge.mjs</code> reports <code>P3 (p3-deploy-route.mjs): 4/4 AC -&gt; 2.00/2.00 pts</code>.</p>

<h4>Milestone 4 — Solve P4 (<code>p4-lab-allocator.mjs</code>, 28′ · Chapters 8, 9, 10)</h4>
<p>Implement <code>maxGrantValue(items, budget)</code> with a 1D DP array of size <code>budget + 1</code> looping <code>c</code> downwards from <code>budget</code> to <code>cost</code>, and <code>countUniqueBundles(weights, target)</code> by copying &amp; numerically sorting <code>weights</code>, breaking when <code>w &gt; rem</code>, and skipping sibling duplicates <code>i &gt; start &amp;&amp; w === arr[i - 1]</code>.</p>
<p>Test all four standalone CLIs directly via Unix pipes before running the judge:</p>
<pre><code class="language-bash">printf '5 3 2&#92;n1 10&#92;n2 20&#92;n-1 10&#92;n2 30&#92;n1 20&#92;n' | node p1-quota-stream.mjs
printf '6 3 4 8&#92;n1 3 -1 -3 5 3&#92;n3 6 7 11&#92;n' | node p2-window-fleet.mjs
printf '4 3 4 0 3&#92;n2 3&#92;n0 2&#92;n1 2&#92;n0 1 4&#92;n0 2 1&#92;n2 1 2&#92;n1 3 1&#92;n' | node p3-deploy-route.mjs
printf '4 7 6 8&#92;n2 3&#92;n3 4&#92;n4 5&#92;n5 8&#92;n10 1 2 7 6 1&#92;n' | node p4-lab-allocator.mjs</code></pre>
<p>Expected standalone sample output:</p>
<div class="out">3 3
3 3 5 5
4
0 1 2 3
4
11 3</div>
<p><strong>Done when:</strong> all four CLI sample runs match above and <code>node judge.mjs</code> reports <code>P1</code>–<code>P4</code> all <code>4/4 AC</code> plus <code>DIFF-TEST: 100/100 PASS</code>.</p>

<h4>Milestone 5 — Patch All 4 OA Code-Review Bugs (<code>oa-audit.mjs</code>, 20′ · Chapters 1, 3, 5, 6, 9, 10)</h4>
<p>Inspect the exact baseline diff output from <code>judge.mjs</code> (notice how <code>Audit-C</code> produced <code>[0, 0, 3, 0, -1, ...]</code> from double spaces and <code>Audit-D</code> produced <code>20 !== 12</code> from forward-loop item reuse). <strong>Dependency note:</strong> starter <code>oa-audit.mjs</code> already includes <code>import { MinHeap } from './p3-deploy-route.mjs';</code> so Audit B can reuse your P3 heap — complete Milestone 3 first (alternative if solving Audit B earlier: keep a small sorted array of active end times). Patch all four audit groups without altering <code>judge.mjs</code>, and document each symptom -&gt; root cause -&gt; fix in <code>MOCK-REPORT.md</code>.</p>
<p><strong>Done when:</strong> <code>node judge.mjs</code> reports <code>AUDIT (oa-audit.mjs): 4/4 AC -&gt; 1.00/1.00 pts</code> and <code>AUTO-SCORE: 9.00/9.00</code>.</p>

<h4>Milestone 6 — Run the 45-Minute Scripted Mock Interview &amp; Fill <code>MOCK-REPORT.md</code> (Chapters 0, 3, 5, 10, 11)</h4>
<p>Pair with a classmate (or switch roles across two days) — AI off, editor font &gt;= 16pt, timer visible only to the interviewer. <strong>Paired candidates:</strong> stop reading the script table below until after your session. <strong>Practicing solo?</strong> Cover the script table with a window edge or sticky note so you only uncover the <em>Exact Prompt to Read Aloud</em> cell for Mock 1 at minute 0 and Mock 2 at minute 17; keep the <em>Clarification</em> and <em>Timed Hints</em> columns hidden, open a hint only if stuck past its minute mark, and log every hint honestly in <code>MOCK-REPORT.md</code>.</p>
<p><strong>Where to write and self-test your mock solutions:</strong> at the start of the mock, create two files inside <code>khoi-dau/</code> — <code>pv1-temperature.mjs</code> (exporting <code>labTemperatureWait(temps, circular = false)</code>) and <code>pv2-tree-path.mjs</code> (exporting <code>maxTreePathSum(root)</code>) — using the ready-made self-test harnesses below so you can verify your code right after tracing edge cases aloud:</p>
<pre><code class="language-bash">cat &gt; khoi-dau/pv1-temperature.mjs &lt;&lt;'EOF'
import assert from 'node:assert/strict';

export function labTemperatureWait(temps, circular = false) {
  // TODO: implement O(N) monotonic stack (follow-up: circular = true)
  void temps; void circular;
  throw new Error('TODO: implement labTemperatureWait');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('pv1-temperature.mjs')) {
  assert.deepEqual(labTemperatureWait([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0]);
  assert.deepEqual(labTemperatureWait([75, 72, 70]), [0, 0, 0]);
  assert.deepEqual(labTemperatureWait([75, 72, 74], true), [0, 1, 1]);
  console.log('PV1-TEMPERATURE: 3/3 SELF-TESTS PASS');
}
EOF
cat &gt; khoi-dau/pv2-tree-path.mjs &lt;&lt;'EOF'
import assert from 'node:assert/strict';

export function maxTreePathSum(root) {
  // TODO: implement O(N) tree path sum (follow-up: iterative postorder for 50k skewed tree)
  void root;
  throw new Error('TODO: implement maxTreePathSum');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('pv2-tree-path.mjs')) {
  const tree1 = {
    val: -10,
    left: { val: 9, left: null, right: null },
    right: { val: 20, left: { val: 15, left: null, right: null }, right: { val: 7, left: null, right: null } },
  };
  assert.equal(maxTreePathSum(tree1), 42);
  assert.equal(maxTreePathSum({ val: -5, left: null, right: null }), -5);
  assert.equal(maxTreePathSum({ val: -3, left: { val: -2, left: null, right: null }, right: { val: -1, left: null, right: null } }), -1);
  console.log('PV2-TREE-PATH: 3/3 SELF-TESTS PASS');
}
EOF</code></pre>
<p>Expected output after implementing both files and running <code>node pv1-temperature.mjs &amp;&amp; node pv2-tree-path.mjs</code>:</p>
<div class="out">PV1-TEMPERATURE: 3/3 SELF-TESTS PASS
PV2-TREE-PATH: 3/3 SELF-TESTS PASS</div>
<p><strong>Interviewer opening (read aloud, 0–2′):</strong> <em>"Hi, thanks for joining our LabFlow Backend OJT technical round. We have 45 minutes and two coding problems. Please think out loud — clarify assumptions before coding, explain time and space complexity, and trace edge cases before calling done. What is one habit you are focusing on improving today?"</em></p>

<table>
  <thead><tr><th>Problem &amp; Budget</th><th>Exact Prompt to Read Aloud</th><th>Clarification Answers (only if asked)</th><th>Timed Hints (with Problem Solving Cap)</th></tr></thead>
  <tbody>
    <tr>
      <td><strong>Mock 1 (15′ · Ch 3)</strong><br/>Lab Temperature Alert<br/><em>(Monotonic Stack)</em></td>
      <td>"A LabFlow thermal sensor logs integer temperatures <code>temps[0..n-1]</code> every minute. Return an array <code>wait</code> where <code>wait[i]</code> is how many minutes until a strictly warmer temperature appears after minute <code>i</code>, or <code>0</code> if none exists." <em>(Give example <code>[73,74,75,71,69,72,76,73] -&gt; [1,1,4,2,1,1,0,0]</code> when asked.)</em></td>
      <td><code>1 &lt;= n &lt;= 10^5</code>; temperatures in <code>[-50, 150]</code>; strictly greater (ties do NOT count); return new array, do not mutate input.</td>
      <td><strong>Hint 1 (min 5 — Problem Solving max 3):</strong> "What does brute force scan rightwards for each day? Which past days are still waiting?"<br/><strong>Hint 2 (min 9 — Problem Solving max 2):</strong> "Keep indices on a stack whose temperatures are non-increasing. When a warmer reading arrives, who gets resolved?"<br/><strong>Follow-up:</strong> "What if the shift repeats cyclically (circular array)?" -&gt; loop <code>0..2n-1</code> with <code>i = step % n</code>, only push when <code>step &lt; n</code>.</td>
    </tr>
    <tr>
      <td><strong>Mock 2 (25′ · Ch 5)</strong><br/>LabFlow System Tree Max Path Sum<br/><em>(Tree Postorder DFS)</em></td>
      <td>"LabFlow models power-net modules as a binary tree where each node holds an integer net score (positive or negative). A valid path connects any node to any node along parent-child edges without revisiting a node (at least one node). Return the maximum path sum." <em>(Example: <code>[-10, 9, 20, null, null, 15, 7] -&gt; 42</code>.)</em></td>
      <td>Up to <code>50,000</code> nodes; values can ALL be negative (e.g., <code>[-5] -&gt; -5</code>); path does not have to pass through the root; tree may be skewed.</td>
      <td><strong>Hint 1 (min 23 — Problem Solving max 3):</strong> "At a node, separate two numbers: the best arch turning at this node vs the single branch it can return upward to its parent."<br/><strong>Hint 2 (min 28 — Problem Solving max 2):</strong> "If a child subtree returns a negative gain, should the parent take it or clamp it with <code>Math.max(0, childGain)</code>?"<br/><strong>Follow-up:</strong> "What happens on a 50,000-node skewed chain in Node.js?" -&gt; recursive call stack throws <code>RangeError</code>; switch to iterative postorder with an explicit stack + <code>Map</code>!</td>
    </tr>
  </tbody>
</table>

<p><strong>Four-axis grading rule &amp; hint cap definition (identical to <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-2-thu-1">Lesson 11.2</a>):</strong> grade <em>Communication</em>, <em>Problem Solving (PS)</em>, <em>Technical Competency</em>, and <em>Testing</em> from <code>1</code> to <code>4</code> using minute-stamped observable evidence only. Here <strong>"max 3" / "max 2" (ceiling / cap)</strong> means the highest score still achievable on the <em>Problem Solving</em> axis after taking that hint: reaching <code>4</code> requires reaching the optimal idea with zero hints; needing up to <strong>Hint 1</strong> caps Problem Solving at <strong>3</strong>; needing <strong>Hint 2</strong> (or more) caps Problem Solving at <strong>2</strong>. <strong>Hire</strong> requires every axis <code>&gt;= 3</code> (total <code>&gt;= 12/16</code>) with Mock 1 running and tested; <strong>Lean hire</strong> allows at most one axis at <code>2</code> with the other three <code>&gt;= 3</code>; <strong>No hire</strong> if any axis is <code>1</code> or two+ axes are <code>2</code>.</p>
<p><strong>Done when:</strong> <code>pv1-temperature.mjs</code> and <code>pv2-tree-path.mjs</code> pass their self-tests, and <code>MOCK-REPORT.md</code> has zero <code>[TODO]</code> placeholders across all 5 sections (OA log, audit notes, minute-stamped 4-axis rubric + 3 spaced-repetition entries, 4 benchmark explanations, and 10 defence answers).</p>

<h3>🧪 Acceptance tests</h3>
<p>Run the full automated judge together with the 4 real Big-O and OA I/O benchmarks from inside your working directory:</p>
<pre><code class="language-bash">node judge.mjs --bench</code></pre>
<p>Expected passing output (captured verbatim from the reference solution on macOS arm64, Node v26.8.1 — millisecond durations on your laptop will differ, but every <code>AC</code>, count, <code>100/100 PASS</code>, <code>AUTO-SCORE: 9.00/9.00</code>, and <code>VERDICT: PASS</code> must match exactly):</p>
<div class="out">=== LABFLOW PE / ONLINE ASSESSMENT JUDGE ===
P1 (p1-quota-stream.mjs): 4/4 AC -&gt; 1.50/1.50 pts
  [AC] sample (46.1ms)
  [AC] hidden-crlf-negatives-zeros (50.0ms)
  [AC] hidden-single-and-large-sum (45.9ms)
  [AC] stress-100k (65.3ms)
P2 (p2-window-fleet.mjs): 4/4 AC -&gt; 1.50/1.50 pts
  [AC] sample (46.6ms)
  [AC] hidden-crlf-all-negative-tight-hours (45.8ms)
  [AC] hidden-window-equals-n-and-rate-1 (44.8ms)
  [AC] stress-80k (64.1ms)
P3 (p3-deploy-route.mjs): 4/4 AC -&gt; 2.00/2.00 pts
  [AC] sample (46.9ms)
  [AC] hidden-cycle-and-unreachable (46.8ms)
  [AC] hidden-lex-order-zero-weight-parallel (44.8ms)
  [AC] stress-20k (74.6ms)
P4 (p4-lab-allocator.mjs): 4/4 AC -&gt; 2.00/2.00 pts
  [AC] sample (46.4ms)
  [AC] hidden-crlf-duplicates-and-impossible (44.3ms)
  [AC] hidden-no-reuse-and-dedup (44.1ms)
  [AC] stress-400x1000-and-18 (52.9ms)
AUDIT (oa-audit.mjs): 4/4 AC -&gt; 1.00/1.00 pts
  [AC] Audit-A (BST range + Trie isEnd)
  [AC] Audit-B (Half-open intervals + numeric sort)
  [AC] Audit-C (Token stdin parser + multi-bracket stack)
  [AC] Audit-D (0/1 Knapsack backward loop + DP coin change)
DIFF-TEST: 100/100 PASS -&gt; 1.00/1.00 pts
MOCK-REPORT.md: FILLED (ready for 1.0 pt manual review)
AUTO-SCORE: 9.00/9.00 (+ 1.00 manual mock/defence) | VERDICT: PASS

=== REAL BENCHMARKS (Naive vs Optimal &amp; OA I/O) ===
Bench-1 PrefixSum N=2000: naive O(N^2)=3.89ms | Map O(N)=0.40ms | count=15592
Bench-1 PrefixSum N=6000: naive O(N^2)=35.43ms | Map O(N)=0.66ms | count=70417
Bench-2 Deque N=40000: Array.shift()=4.14ms | head-ptr O(N)=0.68ms | windows=30001
Bench-2 Deque N=80000: Array.shift()=195.64ms | head-ptr O(N)=0.73ms | windows=60001
Bench-3 Dijkstra V=4000: array O(V^2)=24.31ms | MinHeap=1.81ms | dist=5999
Bench-4 OA stdout 50000 lines: console.log=125.12ms | buffered write=46.47ms | bytes=288890</div>
<p><strong>What the four real measurements prove:</strong></p>
<ul>
  <li><strong>Bench-1 (Prefix Sum + Map):</strong> tripling <code>N</code> from <code>2,000</code> to <code>6,000</code> makes the naive <code>O(N^2)</code> loop jump ~9.1× (<code>3.89ms -&gt; 35.43ms</code>), while Prefix Sum + <code>Map</code> stays under <code>1ms</code> (<code>0.66ms</code>, ~54× faster) with the exact same count (<code>70,417</code>).</li>
  <li><strong>Bench-2 (<code>Array.shift()</code> vs head-pointer Deque):</strong> doubling <code>N</code> from <code>40,000</code> to <code>80,000</code> makes <code>Array.shift()</code> jump ~47× (<code>4.14ms -&gt; 195.64ms</code>) — far more than the ~4× expected from pure quadratic growth! As explained in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>, V8 hides <code>O(N*W)</code> / <code>O(N^2)</code> on small queues via <em>left-trimming</em> (at <code>N = 40,000</code>, window size <code>W = 10,000</code> stays below V8's ~12,000–16,000 cliff), then crossing that size threshold at <code>N = 80,000</code> (<code>W = 20,000</code>) falls back to shifting elements (<code>O(W)</code> per shift, <code>O(N*W)</code> total = <code>O(N^2)</code> for <code>W = N/4</code>). Fast small-<code>N</code> runs therefore do <em>not</em> prove <code>shift()</code> is safe; the <code>Int32Array</code> head-pointer deque stays flat at <code>0.73ms</code> (~268× faster).</li>
  <li><strong>Bench-3 (Dijkstra array vs MinHeap):</strong> on a sparse <code>4,000</code>-vertex graph, scanning all unvisited nodes in <code>O(V^2)</code> takes <code>24.31ms</code> versus <code>1.81ms</code> with our compact <code>MinHeap</code> (~13.4× faster, and the gap widens dramatically at <code>V = 20,000</code> where stress test P3 finishes in <code>74.6ms</code> including Node startup).</li>
  <li><strong>Bench-4 (OA stdout buffering):</strong> printing <code>50,000</code> lines with per-line <code>console.log</code> takes <code>125.12ms</code> versus <code>46.47ms</code> with a single buffered <code>process.stdout.write</code> (subtracting ~40ms Node startup, buffered output writes <code>288,890</code> bytes in ~6ms versus ~85ms line-by-line).</li>
</ul>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead><tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr></thead>
  <tbody>
    <tr><td><strong>P1 — Quota Stream Audit</strong> (<code>p1-quota-stream.mjs</code> · Ch 1, 2, 10)</td><td>1.5</td><td><code>node judge.mjs</code> shows <code>P1: 4/4 AC</code> (sample + CRLF/negatives + large 64-bit-safe sum + 100k stress &lt; 3s).</td></tr>
    <tr><td><strong>P2 — Peak Window &amp; Speed</strong> (<code>p2-window-fleet.mjs</code> · Ch 3, 4, 10)</td><td>1.5</td><td><code>node judge.mjs</code> shows <code>P2: 4/4 AC</code> (monotonic deque without <code>Array.shift()</code> + <code>firstTrue</code> + 80k stress &lt; 3s).</td></tr>
    <tr><td><strong>P3 — Deploy Order &amp; Route</strong> (<code>p3-deploy-route.mjs</code> · Ch 6, 7, 10)</td><td>2</td><td><code>node judge.mjs</code> shows <code>P3: 4/4 AC</code> (custom <code>MinHeap</code>, lexicographical Kahn + <code>CYCLE</code>, Dijkstra + <code>-1</code> + 20k stress &lt; 3s).</td></tr>
    <tr><td><strong>P4 — Grant Knapsack &amp; Bundles</strong> (<code>p4-lab-allocator.mjs</code> · Ch 8, 9, 10)</td><td>2</td><td><code>node judge.mjs</code> shows <code>P4: 4/4 AC</code> (backward 1D 0/1 Knapsack + sorted dedup backtracking + <code>stress-400x1000-and-18</code> &lt; 3s; timed-PE brute force on small cases earns partial credit).</td></tr>
    <tr><td><strong>OA Code-Review &amp; Bug-Hunt</strong> (<code>oa-audit.mjs</code> · Ch 1, 3, 5, 6, 9, 10)</td><td>1</td><td><code>node judge.mjs</code> shows <code>AUDIT: 4/4 AC</code> (BST bounds + Trie <code>isEnd</code>, half-open intervals, token stdin + stack, backward Knapsack + DP coins).</td></tr>
    <tr><td><strong>Automated Differential Testing (DIFF-TEST)</strong> (<code>judge.mjs</code> · Ch 0, 10)</td><td>1</td><td><code>node judge.mjs</code> shows <code>DIFF-TEST: 100/100 PASS</code> against brute-force referees (100% automated).</td></tr>
    <tr><td><strong>45-Min Mock, 4 Benchmarks &amp; Oral Defence (manual)</strong> (<code>MOCK-REPORT.md</code> · Ch 0, 10, 11)</td><td>1</td><td>Zero <code>[TODO]</code> left in <code>MOCK-REPORT.md</code>: minute-stamped 4-axis rubric + 3 spaced-repetition entries, <code>pv1</code>/<code>pv2</code> self-tests passing, all 4 benchmark explanations (<code>measurement -&gt; why</code> from <code>node judge.mjs --bench</code>), and 10 defence answers (&gt;= 8/10 accurate aloud).</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>VERDICT: PASS</code> (automated 9.00/9.00 + manual 1.00/1.00). Timed PE pass floor: <code>&gt;= 6.0/10.0</code>.</td></tr>
  </tbody>
</table>

<div class="callout danger"><p><strong>Automatic Zero-Point (Knock-Out) Rules:</strong></p><ul>
  <li><strong>Hardcoding or judge tampering (0/10 total):</strong> hardcoding expected outputs or relaxing assertions in <code>judge.mjs</code> voids the entire PE exam.</li>
  <li><strong>Stray stdout debug logs (0 pts on that OA problem):</strong> leaving <code>console.log('debug', ...)</code> on <code>stdout</code> causes <code>WA</code> on every hidden test case, just like HackerRank/PE scanners.</li>
  <li><strong>Unauthorised AI use during timed PE/Mock or NDA/secret leakage (0 pts on that stage):</strong> using AI assistants during the 90-minute OA or 45-minute mock, or committing real credentials / publishing verbatim NDA interview questions.</li>
  <li><strong>Silent input mutation or CRLF failure (capped at 50% of that problem):</strong> mutating caller arrays in exported functions or failing Windows <code>CRLF</code> / double-space hidden cases even when sample tests pass.</li>
</ul></div>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fragile <code>split(' ')</code> stdin parsing &amp; stray <code>console.log</code> on stdout.</strong> When a hidden PE input uses Windows <code>CRLF</code> (<code>&#92;r&#92;n</code>) or double spaces, <code>line.split(' ')</code> produces empty strings <code>""</code> that <code>Number("")</code> silently converts into <code>0</code> — corrupting totals without throwing an exception (as seen in baseline <code>Audit-C</code>: <code>[0, 0, 3, 0, -1, ...]</code>). Always read with <code>raw.trim().split(/&#92;s+/)</code>, send any temporary debug output to <code>console.error</code>, and flush the final answer in one <code>process.stdout.write</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Hidden <code>O(N^2)</code> inside "linear" code (<code>Array.shift()</code> and stale Dijkstra pops).</strong> Calling <code>q.shift()</code> inside a sliding window or BFS looks like one line, yet Bench-2 proved it jumps to <code>195.64ms</code> at <code>N = 80,000</code> versus <code>0.73ms</code> with a head pointer once the queue crosses V8's left-trimming threshold. Likewise, omitting <code>if (d &gt; dist[u]) continue</code> in Dijkstra re-expands outdated vertices repeatedly and turns <code>O((V+E) log V)</code> into TLE on dense or parallel-edge graphs.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Direction and boundary inversions (Knapsack forward loop, Greedy coins, local-only BST, Trie missing <code>isEnd</code>).</strong> Running 1D 0/1 Knapsack forwards turns it into unbounded knapsack (<code>Audit-D</code> returned <code>20</code> instead of <code>12</code> by picking <code>[3, 10]</code> twice). Using greedy on coins <code>[1, 4, 6]</code> for <code>8</code> returns <code>3</code> instead of <code>2</code>. Checking only <code>node.left.val &lt; node.val</code> accepts <code>3</code> inside the right subtree of <code>5</code>. And returning <code>true</code> at the end of a Trie walk without checking <code>cur.isEnd</code> mistakes a prefix for a stored word.</p></div>

<ul>
  <li><strong>Symptom:</strong> <code>P1</code> returns <code>countExactT</code> higher than expected when <code>target = 0</code>. <strong>Cause:</strong> storing <code>prefixCount.set(runningSum, ...)</code> <em>before</em> looking up <code>runningSum - target</code> lets an index match itself (empty subarray). <strong>Fix:</strong> always query <code>prefixCount.get(runningSum - target)</code> first, then increment <code>runningSum</code>.</li>
  <li><strong>Symptom:</strong> <code>P2</code> binary search hangs in an infinite loop on <code>minInspectionRate</code>. <strong>Cause:</strong> writing inclusive <code>hi = mid - 1</code> with <code>while (lo &lt; hi)</code> or using <code>Math.ceil</code> rounding on <code>mid</code>. <strong>Fix:</strong> stick strictly to half-open <code>[lo, hi)</code> with <code>mid = lo + Math.floor((hi - lo) / 2)</code>, <code>if (ok(mid)) hi = mid; else lo = mid + 1;</code>.</li>
  <li><strong>Symptom:</strong> <code>P4</code> passes sample cases but fails <code>hidden-no-reuse-and-dedup</code> with duplicate combinations counted twice. <strong>Cause:</strong> skipping <code>i &gt; 0</code> instead of <code>i &gt; start</code> (which wrongly drops valid pairs like <code>[3, 3]</code>) or forgetting to sort numerically with <code>(a, b) =&gt; a - b</code>. <strong>Fix:</strong> copy + numeric sort, then deduplicate only at the same recursion depth via <code>if (i &gt; start &amp;&amp; arr[i] === arr[i - 1]) continue</code>.</li>
</ul>

<div class="callout warn"><p><strong>🕵️ Attacker's angle — Fake OA repos and algorithmic DoS:</strong> Two real security hazards directly mirror this capstone. First, fake LinkedIn/Telegram recruiters target OJT students with "coding assessments" delivered as a Git repo requiring <code>npm install</code> (the "Contagious Interview" campaign noted in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Lesson 10.4</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-4-tong-ket">Lesson 11.5</a>): real OAs run in the browser on verified domains (<code>hackerrank.com</code>, <code>codility.com</code>, <code>coderpad.io</code>) and never charge deposits or ask for ID photos before an offer. Second, shipping <code>Array.shift()</code>, unpruned backtracking, or <code>O(N^2)</code> loops behind a public Express endpoint lets a single crafted request lock Node's single-threaded event loop until Cloudflare cuts connections with HTTP 524.</p></div>

<h3>💡 Hints</h3>
<p>Try solving under your chosen format first. Open one layer at a time only when stuck.</p>

<details><summary>Hint 1 — Pattern recognition &amp; invariant map (no code)</summary>
<ul>
  <li><strong>P1:</strong> Negative numbers break sliding window monotonicity, so Part A MUST use Prefix Sum + <code>Map([[0, 1]])</code>. Part B counts distinct keys (which only grows when expanding right and shrinks when advancing left), so variable Sliding Window is exact.</li>
  <li><strong>P2:</strong> Part A wants the sliding max in <code>O(1)</code> amortized per step -&gt; store <em>indices</em> in a decreasing deque (pop expired front indices via <code>head += 1</code>, pop smaller tail indices before pushing). Part B is monotonic ("if speed <code>r</code> finishes in <code>&lt;= H</code> hours, every speed <code>&gt; r</code> also finishes") -&gt; binary search <code>firstTrue</code> on <code>[1, maxBatch + 1)</code>.</li>
  <li><strong>P3:</strong> Kahn's algorithm with a normal queue produces <em>any</em> valid topological order; replacing the queue with a <code>MinHeap</code> guarantees the lexicographically smallest order. Dijkstra reuses the exact same <code>MinHeap</code> ordered by <code>[distance, node]</code>.</li>
  <li><strong>P4:</strong> Part A has <code>N * C &lt;= 10^7</code> and each item is used 0 or 1 time -&gt; 1D backward DP. Part B asks for unique combinations summing to <code>T</code> with small <code>P &lt;= 20</code> -&gt; Combination Sum II backtracking.</li>
</ul>
</details>

<details><summary>Hint 2 — Edge cases &amp; exact root causes for all 4 audits</summary>
<ul>
  <li><strong>P1 edge case:</strong> <code>N = 100,000</code> alternating <code>+1, -1</code> yields <code>2,500,000,000</code> zero-sum subarrays — still exact in JS <code>Number</code> (<code>&lt; 2^53</code>), while in Java it overflows 32-bit <code>int</code> and requires <code>long</code>.</li>
  <li><strong>P3 edge cases:</strong> handle parallel edges (<code>0 -&gt; 2</code> weight <code>10</code> and <code>0 -&gt; 2</code> weight <code>0</code>) and zero-weight edges cleanly; return <code>CYCLE</code> if popped vertex count <code>&lt; V</code>, and return <code>-1</code> when <code>dist[dst] === Infinity</code>.</li>
  <li><strong>Audit A:</strong> pass <code>check(node, -Infinity, Infinity)</code>; left child gets <code>(lo, node.val)</code>, right child gets <code>(node.val, hi)</code>; Trie <code>hasExact</code> returns <code>cur.isEnd</code>.</li>
  <li><strong>Audit B:</strong> sort intervals with <code>(a, b) =&gt; a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]</code>, use the <code>MinHeap</code> already imported from <code>./p3-deploy-route.mjs</code> (finish Milestone 3 first, or use a small sorted array as a fallback), and reuse a room whenever <code>ends.peek() &lt;= start</code> (touching half-open intervals do not overlap).</li>
  <li><strong>Audit C:</strong> <code>raw.trim() ? raw.trim().split(/&#92;s+/).map(Number) : []</code>; use a stack + closing-to-opening <code>Map</code> for <code>()[]{}</code>.</li>
  <li><strong>Audit D:</strong> loop <code>for (let c = capacity; c &gt;= cost; c -= 1)</code> in <code>auditKnapsack01</code>; compute bottom-up Coin Change DP with sentinel <code>INF = target + 1</code> in <code>auditMinCoins</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution skeletons for the trickiest routines</summary>
<pre><code class="language-javascript">// P2: Monotonic Deque (head/tail pointers on Int32Array)
const dq = new Int32Array(n);
let head = 0, tail = 0;
for (let i = 0; i &lt; n; i += 1) {
  while (head &lt; tail &amp;&amp; dq[head] &lt;= i - windowSize) head += 1;
  while (head &lt; tail &amp;&amp; loads[dq[tail - 1]] &lt;= loads[i]) tail -= 1;
  dq[tail++] = i;
  if (i &gt;= windowSize - 1) out.push(loads[dq[head]]);
}

// P3: Dijkstra stale-entry guard
while (heap.size() &gt; 0) {
  const [d, u] = heap.pop();
  if (d &gt; dist[u]) continue;
  if (u === dst) return d;
  for (const [v, w] of adj[u]) {
    if (d + w &lt; dist[v]) { dist[v] = d + w; heap.push([d + w, v]); }
  }
}

// P4: Backtracking Combination Sum II dedup
const arr = weights.slice().sort((a, b) =&gt; a - b);
function dfs(start, rem) {
  if (rem === 0) { total += 1; return; }
  for (let i = start; i &lt; arr.length; i += 1) {
    if (arr[i] &gt; rem) break;
    if (i &gt; start &amp;&amp; arr[i] === arr[i - 1]) continue;
    dfs(i + 1, rem - arr[i]);
  }
}</code></pre>
</details>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Every file below ran directly against <code>judge.mjs --bench</code> and passed 100% of sample, hidden, stress, audit, and differential checks (<code>9.00/9.00 PASS</code>), plus <code>mock-solutions.mjs</code> verified both Mock Interview problems including the 50,000-node skewed-tree iterative follow-up.</p>

<h4>1. <code>p1-quota-stream.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 1 (Reference Solution) — LabFlow Quota Stream Audit (Chapters 0, 1, 2, 10)
import fs from 'node:fs';

export function solveQuotaStream(deltas, deviceIds, target, maxDistinct) {
  // Part A (Ch 1): Prefix sum + Hash Map (handles negative &amp; zero deltas in O(N))
  const prefixCount = new Map([[0, 1]]);
  let runningSum = 0;
  let countExactT = 0;
  for (let i = 0; i &lt; deltas.length; i += 1) {
    runningSum += deltas[i];
    const need = runningSum - target;
    const hit = prefixCount.get(need);
    if (hit !== undefined) countExactT += hit;
    prefixCount.set(runningSum, (prefixCount.get(runningSum) || 0) + 1);
  }

  // Part B (Ch 2): Variable Sliding Window for at most maxDistinct deviceIds in O(N)
  const freq = new Map();
  let left = 0;
  let maxLenAtMostK = 0;
  for (let right = 0; right &lt; deviceIds.length; right += 1) {
    const dev = deviceIds[right];
    freq.set(dev, (freq.get(dev) || 0) + 1);
    while (freq.size &gt; maxDistinct) {
      const drop = deviceIds[left];
      const next = freq.get(drop) - 1;
      if (next === 0) freq.delete(drop);
      else freq.set(drop, next);
      left += 1;
    }
    const span = right - left + 1;
    if (span &gt; maxLenAtMostK) maxLenAtMostK = span;
  }

  return { countExactT, maxLenAtMostK };
}

export function runCli(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return '0 0&#92;n';
  const tokens = trimmed.split(/&#92;s+/);
  let pos = 0;
  const n = Number(tokens[pos++]);
  const target = Number(tokens[pos++]);
  const maxDistinct = Number(tokens[pos++]);
  const deltas = new Array(n);
  const deviceIds = new Array(n);
  for (let i = 0; i &lt; n; i += 1) {
    deltas[i] = Number(tokens[pos++]);
    deviceIds[i] = Number(tokens[pos++]);
  }
  const { countExactT, maxLenAtMostK } = solveQuotaStream(deltas, deviceIds, target, maxDistinct);
  return countExactT + ' ' + maxLenAtMostK + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p1-quota-stream.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Why:</strong> Initializing <code>Map([[0, 1]])</code> represents the empty prefix before index 0 so subarrays starting at index 0 are counted accurately; querying before inserting ensures <code>target = 0</code> never counts empty spans. Deleting zero-count entries in <code>freq</code> keeps <code>freq.size</code> equal to the exact count of distinct active devices in <code>O(1)</code>.</p>

<h4>2. <code>p2-window-fleet.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 2 (Reference Solution) — LabFlow Peak Window &amp; Inspection Speed (Chapters 3, 4, 10)
import fs from 'node:fs';

export function slidingWindowMax(loads, windowSize) {
  const n = loads.length;
  if (n === 0 || windowSize &lt;= 0 || windowSize &gt; n) return [];
  // Monotonic decreasing deque of indices with O(1) head pointer (no Array.shift())
  const dq = new Int32Array(n);
  let head = 0;
  let tail = 0;
  const out = new Array(n - windowSize + 1);
  let outIdx = 0;
  for (let i = 0; i &lt; n; i += 1) {
    const expire = i - windowSize;
    while (head &lt; tail &amp;&amp; dq[head] &lt;= expire) head += 1;
    while (head &lt; tail &amp;&amp; loads[dq[tail - 1]] &lt;= loads[i]) tail -= 1;
    dq[tail++] = i;
    if (i &gt;= windowSize - 1) out[outIdx++] = loads[dq[head]];
  }
  return out;
}

function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

export function minInspectionRate(batches, maxHours) {
  let maxBatch = 1;
  for (let i = 0; i &lt; batches.length; i += 1) {
    if (batches[i] &gt; maxBatch) maxBatch = batches[i];
  }
  return firstTrue(1, maxBatch + 1, (rate) =&gt; {
    let hours = 0;
    for (let i = 0; i &lt; batches.length; i += 1) {
      hours += Math.ceil(batches[i] / rate);
      if (hours &gt; maxHours) return false;
    }
    return true;
  });
}

export function runCli(rawInput) {
  const tokens = rawInput.trim().split(/&#92;s+/);
  let pos = 0;
  const n = Number(tokens[pos++]);
  const w = Number(tokens[pos++]);
  const b = Number(tokens[pos++]);
  const h = Number(tokens[pos++]);
  const loads = new Array(n);
  for (let i = 0; i &lt; n; i += 1) loads[i] = Number(tokens[pos++]);
  const batches = new Array(b);
  for (let i = 0; i &lt; b; i += 1) batches[i] = Number(tokens[pos++]);
  const maxes = slidingWindowMax(loads, w);
  const rate = minInspectionRate(batches, h);
  return maxes.join(' ') + '&#92;n' + rate + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p2-window-fleet.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Why:</strong> Storing indices in a preallocated <code>Int32Array</code> with <code>head</code>/<code>tail</code> pointers guarantees each index enters and leaves once in <code>O(N)</code> with zero GC churn. Reusing the single <code>firstTrue(lo, hi, ok)</code> invariant from Chapter 4 eliminates off-by-one loops, and early-exiting when <code>hours &gt; maxHours</code> avoids unnecessary work.</p>

<h4>3. <code>p3-deploy-route.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 3 (Reference Solution) — LabFlow Deploy Order &amp; Network Route (Chapters 6, 7, 10)
import fs from 'node:fs';

export class MinHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.compare = compare;
    this.data = [];
  }
  size() {
    return this.data.length;
  }
  peek() {
    return this.data[0];
  }
  push(val) {
    const a = this.data;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.compare(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i];
      a[i] = a[p];
      a[p] = tmp;
      i = p;
    }
  }
  pop() {
    const a = this.data;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        let best = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l &lt; n &amp;&amp; this.compare(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.compare(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        const tmp = a[i];
        a[i] = a[best];
        a[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

export function smallestTopoOrder(vertexCount, depEdges) {
  const adj = Array.from({ length: vertexCount }, () =&gt; []);
  const indeg = new Int32Array(vertexCount);
  for (let i = 0; i &lt; depEdges.length; i += 1) {
    const u = depEdges[i][0];
    const v = depEdges[i][1];
    adj[u].push(v);
    indeg[v] += 1;
  }
  const heap = new MinHeap((a, b) =&gt; a - b);
  for (let i = 0; i &lt; vertexCount; i += 1) {
    if (indeg[i] === 0) heap.push(i);
  }
  const order = [];
  while (heap.size() &gt; 0) {
    const u = heap.pop();
    order.push(u);
    const nbrs = adj[u];
    for (let i = 0; i &lt; nbrs.length; i += 1) {
      const v = nbrs[i];
      indeg[v] -= 1;
      if (indeg[v] === 0) heap.push(v);
    }
  }
  return order.length === vertexCount ? order : null;
}

export function shortestLatency(vertexCount, netEdges, src, dst) {
  const adj = Array.from({ length: vertexCount }, () =&gt; []);
  for (let i = 0; i &lt; netEdges.length; i += 1) {
    const u = netEdges[i][0];
    const v = netEdges[i][1];
    const w = netEdges[i][2];
    adj[u].push([v, w]);
  }
  const dist = new Array(vertexCount).fill(Infinity);
  dist[src] = 0;
  const heap = new MinHeap((a, b) =&gt; a[0] - b[0]);
  heap.push([0, src]);
  while (heap.size() &gt; 0) {
    const [d, u] = heap.pop();
    if (d &gt; dist[u]) continue; // skip stale heap entry
    if (u === dst) return d;
    const nbrs = adj[u];
    for (let i = 0; i &lt; nbrs.length; i += 1) {
      const v = nbrs[i][0];
      const nd = d + nbrs[i][1];
      if (nd &lt; dist[v]) {
        dist[v] = nd;
        heap.push([nd, v]);
      }
    }
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}

export function runCli(rawInput) {
  const tokens = rawInput.trim().split(/&#92;s+/);
  let pos = 0;
  const v = Number(tokens[pos++]);
  const eDep = Number(tokens[pos++]);
  const eNet = Number(tokens[pos++]);
  const src = Number(tokens[pos++]);
  const dst = Number(tokens[pos++]);
  const depEdges = new Array(eDep);
  for (let i = 0; i &lt; eDep; i += 1) {
    depEdges[i] = [Number(tokens[pos++]), Number(tokens[pos++])];
  }
  const netEdges = new Array(eNet);
  for (let i = 0; i &lt; eNet; i += 1) {
    netEdges[i] = [Number(tokens[pos++]), Number(tokens[pos++]), Number(tokens[pos++])];
  }
  const topo = smallestTopoOrder(v, depEdges);
  const lat = shortestLatency(v, netEdges, src, dst);
  const line1 = topo === null ? 'CYCLE' : topo.join(' ');
  return line1 + '&#92;n' + lat + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p3-deploy-route.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Why:</strong> One generic <code>MinHeap</code> handles both scalar vertex IDs (Kahn) and <code>[dist, node]</code> tuples (Dijkstra). Returning immediately when popping <code>dst</code> in Dijkstra is safe because all edge weights are non-negative, and <code>if (d &gt; dist[u]) continue</code> prevents re-relaxing outdated heap entries.</p>

<h4>4. <code>p4-lab-allocator.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 4 (Reference Solution) — LabFlow Grant Knapsack &amp; Sensor Bundles (Chapters 8, 9, 10)
import fs from 'node:fs';

export function maxGrantValue(items, budget) {
  // 0/1 Knapsack compressed to 1D O(budget) space; backward loop prevents reusing an item
  const dp = new Array(budget + 1).fill(0);
  for (let i = 0; i &lt; items.length; i += 1) {
    const cost = items[i][0];
    const val = items[i][1];
    for (let c = budget; c &gt;= cost; c -= 1) {
      const cand = dp[c - cost] + val;
      if (cand &gt; dp[c]) dp[c] = cand;
    }
  }
  return dp[budget];
}

export function countUniqueBundles(weights, target) {
  // Backtracking Combination Sum II: copy + numeric sort + break pruning + sibling dedup
  const arr = weights.slice().sort((a, b) =&gt; a - b);
  let total = 0;
  function dfs(start, rem) {
    if (rem === 0) {
      total += 1;
      return;
    }
    for (let i = start; i &lt; arr.length; i += 1) {
      const w = arr[i];
      if (w &gt; rem) break; // sorted ascending -&gt; all remaining weights also exceed rem
      if (i &gt; start &amp;&amp; w === arr[i - 1]) continue; // skip duplicate value at same tree level
      dfs(i + 1, rem - w);
    }
  }
  dfs(0, target);
  return total;
}

export function runCli(rawInput) {
  const tokens = rawInput.trim().split(/&#92;s+/);
  let pos = 0;
  const n = Number(tokens[pos++]);
  const cap = Number(tokens[pos++]);
  const p = Number(tokens[pos++]);
  const target = Number(tokens[pos++]);
  const items = new Array(n);
  for (let i = 0; i &lt; n; i += 1) {
    items[i] = [Number(tokens[pos++]), Number(tokens[pos++])];
  }
  const weights = new Array(p);
  for (let i = 0; i &lt; p; i += 1) {
    weights[i] = Number(tokens[pos++]);
  }
  const best = maxGrantValue(items, cap);
  const combos = countUniqueBundles(weights, target);
  return best + ' ' + combos + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p4-lab-allocator.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Why:</strong> Traversing capacity backwards reads <code>dp[c - cost]</code> strictly from the previous item row, enforcing 0/1 usage in <code>O(budget)</code> memory. Copying <code>weights</code> before sorting protects callers from hidden mutation, <code>break</code> prunes entire impossible subtrees immediately, and <code>i &gt; start</code> deduplicates equal siblings without blocking legitimate duplicate picks at deeper levels.</p>

<h4>5. <code>oa-audit.mjs</code> (all 4 audits patched)</h4>
<pre><code class="language-javascript">// LabFlow OA Code-Review &amp; Bug-Hunt Module (Reference Solution)
import { MinHeap } from './p3-deploy-route.mjs';

// --- Audit A (Chapter 5: BST Range &amp; Trie isEnd) ---

export function isValidBstRange(root) {
  function check(node, lo, hi) {
    if (!node) return true;
    if (node.val &lt;= lo || node.val &gt;= hi) return false;
    return check(node.left, lo, node.val) &amp;&amp; check(node.right, node.val, hi);
  }
  return check(root, -Infinity, Infinity);
}

export class PrefixDirectory {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }
  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) cur.children.set(ch, { children: new Map(), isEnd: false });
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }
  hasExact(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) return false;
      cur = cur.children.get(ch);
    }
    return cur.isEnd;
  }
}

// --- Audit B (Chapters 1 &amp; 6: Half-open Intervals &amp; Numeric Comparator + MinHeap) ---

export function minLabRooms(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals
    .map(([s, e]) =&gt; [s, e])
    .sort((a, b) =&gt; (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  const ends = new MinHeap((a, b) =&gt; a - b);
  for (const [start, end] of sorted) {
    if (ends.size() &gt; 0 &amp;&amp; ends.peek() &lt;= start) {
      ends.pop();
    }
    ends.push(end);
  }
  return ends.size();
}

// --- Audit C (Chapters 3 &amp; 10: OA Stdin Token Parser &amp; Multi-Bracket Stack) ---

export function parseOaInts(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  return trimmed.split(/&#92;s+/).map(Number);
}

export function isBalancedOps(expr) {
  const pair = new Map([
    [')', '('],
    [']', '['],
    ['}', '{'],
  ]);
  const stack = [];
  for (const ch of expr) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (pair.has(ch)) {
      if (stack.length === 0 || stack.pop() !== pair.get(ch)) return false;
    }
  }
  return stack.length === 0;
}

// --- Audit D (Chapter 9: 0/1 Knapsack Backward Loop &amp; DP Coin Change) ---

export function auditKnapsack01(items, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (const [cost, value] of items) {
    for (let c = capacity; c &gt;= cost; c -= 1) {
      const cand = dp[c - cost] + value;
      if (cand &gt; dp[c]) dp[c] = cand;
    }
  }
  return dp[capacity];
}

export function auditMinCoins(coins, target) {
  if (target === 0) return 0;
  const INF = target + 1;
  const dp = new Array(target + 1).fill(INF);
  dp[0] = 0;
  for (let a = 1; a &lt;= target; a += 1) {
    for (const c of coins) {
      if (c &gt; 0 &amp;&amp; c &lt;= a &amp;&amp; dp[a - c] + 1 &lt; dp[a]) {
        dp[a] = dp[a - c] + 1;
      }
    }
  }
  return dp[target] &gt; target ? -1 : dp[target];
}</code></pre>

<h4>6. <code>mock-solutions.mjs</code> (Reference verification for Mock 1 &amp; Mock 2 + 50,000-node skewed tree)</h4>
<pre><code class="language-javascript">// Reference verification for the 45-Minute Mock Interview Problems (Mock 1 &amp; Mock 2)
import assert from 'node:assert/strict';

// Mock Problem 1 (15 min, Ch 3): Lab Temperature Alert — Monotonic Decreasing Stack O(N)
export function labTemperatureWait(temps, circular = false) {
  const n = temps.length;
  const wait = new Array(n).fill(0);
  const stack = []; // indices waiting for a strictly warmer temperature
  const limit = circular ? 2 * n : n;
  for (let step = 0; step &lt; limit; step += 1) {
    const i = step % n;
    while (stack.length &gt; 0 &amp;&amp; temps[i] &gt; temps[stack[stack.length - 1]]) {
      const prev = stack.pop();
      wait[prev] = step - prev;
    }
    if (step &lt; n) stack.push(i);
  }
  return wait;
}

// Mock Problem 2 (25 min, Ch 5): LabFlow Tree Max Path Sum — Recursive &amp; Iterative Postorder O(N)
export function maxTreePathSumRecursive(root) {
  let best = -Infinity;
  function gain(node) {
    if (!node) return 0;
    const leftGain = Math.max(0, gain(node.left));
    const rightGain = Math.max(0, gain(node.right));
    const arch = node.val + leftGain + rightGain;
    if (arch &gt; best) best = arch;
    return node.val + Math.max(leftGain, rightGain);
  }
  gain(root);
  return best;
}

// Follow-up for Mock Problem 2: Iterative postorder survives a 100,000-node skewed tree without RangeError
export function maxTreePathSumIterative(root) {
  if (!root) return -Infinity;
  const order = [];
  const stack = [root];
  while (stack.length &gt; 0) {
    const node = stack.pop();
    order.push(node);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  const gainMap = new Map();
  let best = -Infinity;
  for (let i = order.length - 1; i &gt;= 0; i -= 1) {
    const node = order[i];
    const lg = node.left ? Math.max(0, gainMap.get(node.left)) : 0;
    const rg = node.right ? Math.max(0, gainMap.get(node.right)) : 0;
    const arch = node.val + lg + rg;
    if (arch &gt; best) best = arch;
    gainMap.set(node, node.val + Math.max(lg, rg));
  }
  return best;
}

// Run self-tests
assert.deepEqual(labTemperatureWait([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0]);
assert.deepEqual(labTemperatureWait([75, 72, 70]), [0, 0, 0]);
assert.deepEqual(labTemperatureWait([75, 72, 74], true), [0, 1, 1]);

const tree1 = {
  val: -10,
  left: { val: 9, left: null, right: null },
  right: { val: 20, left: { val: 15, left: null, right: null }, right: { val: 7, left: null, right: null } },
};
assert.equal(maxTreePathSumRecursive(tree1), 42);
assert.equal(maxTreePathSumIterative(tree1), 42);
assert.equal(maxTreePathSumRecursive({ val: -5, left: null, right: null }), -5);
assert.equal(maxTreePathSumIterative({ val: -5, left: null, right: null }), -5);

// Skewed 50,000-node chain test (would blow V8 call stack recursively)
let skewed = null;
for (let i = 0; i &lt; 50000; i += 1) {
  skewed = { val: 1, left: skewed, right: null };
}
const skewedMax = maxTreePathSumIterative(skewed);
assert.equal(skewedMax, 50000);
console.log('MOCK-SOLUTIONS: ALL PASS (M1 normal+circular, M2 normal+all-negative+50k skewed=' + skewedMax + ')');</code></pre>
<p>Real verification output of <code>node mock-solutions.mjs</code>:</p>
<div class="out">MOCK-SOLUTIONS: ALL PASS (M1 normal+circular, M2 normal+all-negative+50k skewed=50000)</div>
</details>

<h3>🎤 Defence questions</h3>
<p>Prepare concise, evidence-backed oral answers to all 10 questions below — the exact mix a panel asks after reviewing your PE submission and mock interview:</p>
<ol>
  <li><strong>(Ch 0 &amp; 10) Why did you choose <code>O(N)</code> / <code>O(N log N)</code> instead of a simpler <code>O(N^2)</code> loop on P1 and P2, and when IS brute force the right PE move?</strong><br/><em>Model answer:</em> With <code>N = 100,000–200,000</code>, <code>N^2</code> reaches <code>10^10–4*10^10</code> steps and times out (Bench-1 already hit <code>35.43ms</code> at just <code>N = 6,000</code>). However, in a timed OA with partial scoring, submitting a correct brute force when stuck on a Hard problem (like P4) secures correctness points on small tests — and also doubles as a differential-testing oracle.</li>
  <li><strong>(Ch 1 &amp; 2) Why couldn't you solve Part A of P1 (Subarray Sum = T) with the same Sliding Window you used for Part B?</strong><br/><em>Model answer:</em> Sliding window requires monotonicity — shrinking <code>left</code> must predictably decrease the window sum. Because <code>delta</code> contains negative numbers, expanding right can decrease the sum and shrinking left can increase it, so skipping positions loses valid answers. Prefix Sum + <code>Map([[0, 1]])</code> solves negative numbers cleanly in <code>O(N)</code>.</li>
  <li><strong>(Ch 3) Why did <code>Array.shift()</code> jump ~47× (not just ~4×) when <code>N</code> doubled from 40,000 to 80,000 in Bench-2?</strong><br/><em>Model answer:</em> In theory, shifting a contiguous array takes <code>O(W)</code> per step (<code>O(N*W)</code> total, i.e., <code>O(N^2)</code> when <code>W = N/4</code>, matching Lesson 3.2's <code>O(n)</code> per shift / <code>O(n^2)</code> total). If every shift always copied the array, doubling <code>N</code> would only slow down ~4× — not ~47×. The ~47× cliff comes from V8's <em>left-trimming</em> optimization: when the queue stays small (<code>W = 10,000</code> at <code>N = 40,000</code>, below V8's ~12,000–16,000 threshold), V8 hides the quadratic cost so <code>shift()</code> looks near <code>O(1)</code>; crossing the threshold at <code>W = 20,000</code> drops back to shifting elements and time explodes. That proves "small <code>N</code> runs fast" never makes <code>shift()</code> safe. Advancing a <code>head</code> pointer on <code>Int32Array</code> guarantees true <code>O(1)</code> per pop (<code>0.73ms</code> at <code>N = 80,000</code>).</li>
  <li><strong>(Ch 4) Prove that your <code>firstTrue(lo, hi, ok)</code> loop in P2 always terminates and never overflows.</strong><br/><em>Model answer:</em> Search space is half-open <code>[lo, hi)</code> with <code>lo &lt; hi</code>. Because <code>mid = lo + Math.floor((hi - lo) / 2)</code> satisfies <code>lo &lt;= mid &lt; hi</code>, setting <code>hi = mid</code> strictly shrinks <code>hi</code> and setting <code>lo = mid + 1</code> strictly raises <code>lo</code> — the interval shrinks every iteration and converges to the first <code>true</code>. Using <code>lo + (hi - lo) / 2</code> avoids 32-bit signed addition overflow (the classic 2006 JDK bug).</li>
  <li><strong>(Ch 5) In Audit A, why does checking <code>left.val &lt; node.val &lt; right.val</code> fail on BSTs, and how did you handle the 50,000-node skewed tree in Mock 2?</strong><br/><em>Model answer:</em> BST ordering is global across every ancestor, not just the immediate parent — node <code>3</code> inside the right subtree of <code>5</code> violates <code>3 &gt; 5</code> even though <code>3 &lt; 7</code>. Passing <code>(lo, hi)</code> bounds enforces the ancestor invariant. On a 50,000-node skewed tree, recursive DFS overflows V8's call stack (<code>RangeError</code>), so we compute reverse preorder with an explicit stack and evaluate postorder gains bottom-up in <code>O(N)</code>.</li>
  <li><strong>(Ch 6) Why must <code>minLabRooms</code> check <code>ends.peek() &lt;= start</code> instead of <code>&lt;</code>, and why is default <code>.sort()</code> dangerous in JavaScript?</strong><br/><em>Model answer:</em> Half-open intervals <code>[1, 2)</code> and <code>[2, 3)</code> meet at timestamp <code>2</code> without overlapping, so the same room is free at <code>2</code> (<code>&lt;=</code> reuses it; <code>&lt;</code> wrongly allocates a second room). Default <code>Array.prototype.sort()</code> compares elements as UTF-16 strings, placing <code>[10, 12]</code> before <code>[2, 5]</code>.</li>
  <li><strong>(Ch 7) When does Dijkstra fail, and why did you put <code>if (d &gt; dist[u]) continue</code> right after <code>heap.pop()</code>?</strong><br/><em>Model answer:</em> Dijkstra's greedy settlement breaks on negative edge weights (requiring Bellman-Ford instead). Because our binary heap pushes a new <code>[nd, v]</code> entry on every relaxation instead of decrease-key, older larger entries remain in the heap; skipping <code>d &gt; dist[u]</code> guarantees each vertex relaxes its outgoing edges at most once.</li>
  <li><strong>(Ch 8) In P4's <code>countUniqueBundles</code>, why is the duplicate guard <code>i &gt; start &amp;&amp; arr[i] === arr[i - 1]</code> rather than <code>i &gt; 0</code>?</strong><br/><em>Model answer:</em> <code>i &gt; start</code> skips choosing the same value twice at the <em>same tree level</em> (same slot of a combination), preventing duplicate multisets. Writing <code>i &gt; 0</code> would also block picking the second physical copy at a <em>deeper</em> level (<code>i === start</code>), wrongly dropping valid bundles like <code>[3, 3]</code> for target <code>6</code>.</li>
  <li><strong>(Ch 9) Why does reversing the inner loop in 0/1 Knapsack change the algorithm from unbounded to 0/1, and how do you prove a greedy rule wrong?</strong><br/><em>Model answer:</em> Looping <code>c</code> upwards reads <code>dp[c - cost]</code> already updated by the <em>current</em> item, allowing unlimited reuse. Looping <code>c</code> downwards from <code>budget</code> down to <code>cost</code> ensures <code>dp[c - cost]</code> still holds the value from <em>previous</em> items only. To test any greedy rule, never trust intuition — write a 10-line seeded differential harness comparing greedy against brute force/DP on small random inputs (e.g., coins <code>[1, 4, 6]</code> for target <code>8</code> immediately breaks greedy).</li>
  <li><strong>(Ch 10 &amp; 11) After signing an NDA with your OJT offer, a friend asks for the exact OA problem text. What do you share, and how do you verify a surprise recruiter OA link?</strong><br/><em>Model answer:</em> Share only the high-level process and pattern categories ("a 90-minute OA with Prefix Sum, Sliding Window, Graph, and DP"), never verbatim problem text or internal company examples. For any recruiter link, verify the official domain (<code>hackerrank.com</code>, <code>codility.com</code>), confirm on the company's careers page, never run <code>npm install</code> on an unknown repo, and never pay deposits or send ID/OTP before a verified contract.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Online Assessment (OA)</span><span class="v">Timed automated coding exam graded via hidden stdin/stdout or function-signature test suites under strict CPU limits.</span></div>
  <div class="kv"><span class="k">stdin / stdout</span><span class="v">Standard input and output streams piped by the judge; token parsing and single buffered writes prevent WA and TLE.</span></div>
  <div class="kv"><span class="k">Partial score</span><span class="v">Credit earned per passing test case — submitting a correct brute force when short on time scores real correctness points.</span></div>
  <div class="kv"><span class="k">Monotonic Deque</span><span class="v">Double-ended queue keeping indices in monotonic value order with an <code>O(1)</code> head pointer for linear sliding-window extrema.</span></div>
  <div class="kv"><span class="k">Invariant binary search</span><span class="v">Single half-open <code>[lo, hi)</code> <code>firstTrue</code> template covering sorted arrays and monotonic answer spaces without off-by-one bugs.</span></div>
  <div class="kv"><span class="k">Lexicographical topological sort</span><span class="v">Kahn's DAG ordering backed by a Min-Heap so the smallest available vertex ID is always emitted next.</span></div>
  <div class="kv"><span class="k">Differential testing</span><span class="v">Comparing an optimized algorithm against an obviously correct brute-force oracle across seeded random small inputs (Park–Miller PRNG).</span></div>
  <div class="kv"><span class="k">Four-axis rubric</span><span class="v">Structured interview scorecard (Communication, Problem Solving, Technical Competency, Testing) graded 1–4 from observable minute-stamped evidence.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>This PE capstone unifies all 12 chapters of <code>dsa-interview</code> into one realistic hiring simulation: 4 full CLI OA programs (90 min), 4 code-review bug audits, 100 seeded differential tests, 4 live benchmarks, and a 45-minute scripted mock interview.</li>
  <li>Read all problem constraints before writing a line of code, solve the cleanest problem first, parse <code>stdin</code> strictly by whitespace tokens, buffer <code>stdout</code>, and route temporary debug logs only to <code>stderr</code>.</li>
  <li>Never trust hidden constant factors or unverified heuristics: our real measurements showed <code>Array.shift()</code> running ~268× slower than a head-pointer deque at <code>N = 80,000</code> once past V8's left-trimming cliff, and forward Knapsack / greedy coins silently passing samples while failing edge cases.</li>
  <li>Pair technical accuracy with structured verbal defence: speak brute force -&gt; bottleneck -&gt; optimal -&gt; complexity -&gt; deliberate edge-case traces aloud, log every mistake into spaced repetition (+1/+3/+7/+14 days), and keep strict NDA and anti-scam hygiene.</li>
  <li>Continue sharpening your full backend interview stack on <a href="/courses/interview-prep">IT Interview Prep</a>, <a href="/courses/nodejs">Node.js</a>, and the <a href="/roadmap/dsa">DSA Roadmap</a>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official Documentation — Test Runner (node:test)</span><span class="lc-sub">Reference for built-in Node.js testing, assertions, reporters, and CI automation with zero external dependencies.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Reference</span><span class="lc-sub">Authoritative guide to Map, Set, TypedArrays (Int32Array), Array.prototype.sort comparators, and IEEE-754 integer precision.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Dự án cuối khoá (kiểu PE) · Đánh giá tổng hợp cả khoá</span>
<h2>Đợt đánh giá kỹ thuật OJT LabFlow: Online Assessment 90 phút + Phỏng vấn thử trực tiếp 45 phút</h2>
<p class="lead">Nắm từng mẫu thuật toán theo từng chương mới chỉ là một nửa chặng đường; phép thử thật chỉ bắt đầu khi bốn đề trộn lẫn rơi vào đồng hồ 90 phút mà không có biển chỉ đường theo chương, kèm bộ test ẩn, giới hạn thời gian chặt, và ngay sau đó là buổi phỏng vấn bảo vệ 45 phút. Đề dự án cuối khoá này mô phỏng trọn vẹn một kỳ thi thực hành PE (Practical Exam) kết hợp quy trình tuyển thực tập sinh OJT (On-the-Job Training — thực tập doanh nghiệp) Backend Node.js cho dự án <strong>LabFlow</strong> và <code>cuongthai.com</code>, nối liền toàn bộ kiến thức cả khoá từ Big-O, đọc <code>stdin</code>/ghi <code>stdout</code> tới Băm, Cửa sổ trượt, Hàng đợi đơn điệu, Tìm kiếm nhị phân, Cây/BST/Trie, Heap/Khoảng, Đồ thị, Quay lui, Quy hoạch động và kỹ năng trình bày miệng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Bạn đang bước vào vòng đánh giá kỹ thuật cuối cùng cho vị trí Thực tập sinh OJT Backend Node.js (mô phỏng quy trình tuyển dụng công ty outsourcing/product như FPT Software, đặt trực tiếp trên <strong>LabFlow</strong> — nền tảng đặt phòng lab, giám sát cảm biến và xếp lịch đồ án SWP391 FPTU — cùng các bài học vận hành thật của <code>cuongthai.com</code>). Xuyên suốt <a href="/courses/dsa-interview/learn?lessonSlug=dsa-lab-1">Lab 1</a> tới <a href="/courses/dsa-interview/learn?lessonSlug=dsa-lab-9">Lab 9</a>, bạn đã tự tay dựng từng mô-đun theo từng chương riêng lẻ. Ở vòng tuyển dụng thật, hội đồng không dán nhãn chương lên đề; dự án này tái hiện đúng hai vòng nối tiếp đó (trang tự học vẫn giữ nhãn chương để bạn tra cứu và ôn lại ở Thể thức B — khi luyện thi bấm giờ theo Thể thức A, hãy làm theo quy tắc che nhãn ở mục Thể thức làm bài bên dưới):</p>
<ul>
  <li><strong>Vòng 1 — Online Assessment (OA — bài thi đánh giá trực tuyến) kiểu PE 90 phút:</strong> viết 4 chương trình dòng lệnh Node.js độc lập đọc <code>stdin</code> (đầu vào chuẩn) và ghi <code>stdout</code> (đầu ra chuẩn), chấm tự động bằng máy chấm nội bộ (<code>judge.mjs</code>) gồm test hiện (sample), test ẩn (xuống dòng Windows <code>CRLF</code>, dấu cách đôi, số âm, chu trình, đỉnh không tới được, trọng lượng trùng, tổng vượt 32-bit), test chịu tải (stress test) tới <code>N = 100.000</code> và 100 ca kiểm thử đối chiếu (differential testing) ngẫu nhiên có seed so với trọng tài vét cạn.</li>
  <li><strong>Vòng 2 — Soát lỗi bài nộp OA + Phỏng vấn thử có kịch bản 45 phút &amp; Bảo vệ:</strong> chẩn đoán và vá 4 bài nộp OA lỗi kinh điển trong <code>oa-audit.mjs</code> (phủ BST khoảng <code>(lo, hi)</code>, Trie <code>isEnd</code>, khoảng nửa mở, bộ đọc <code>stdin</code> mong manh, stack nhiều loại ngoặc, hướng vòng lặp 0/1 Knapsack và tham lam sai), sau đó thực hiện một buổi phỏng vấn thử 45 phút trên 2 đề hoàn toàn mới kèm phiếu chấm 4 trục và 10 câu hỏi bảo vệ trước hội đồng.</li>
</ul>
<p>Mọi ràng buộc trong đề đều nối thẳng với hệ thống thật của <code>cuongthai.com</code>: Cloudflare cắt mọi request chạy quá ~100–125 giây (lỗi HTTP 524) nên vòng lặp <code>O(N^2)</code> không thể sống sót trên production; script deploy nhận câu trả lời qua đường ống <code>stdin</code> (<code>echo y | bash ...</code>); bộ ghi log production (<code>src/utils/logger.ts</code>) ghi JSON có đệm thay vì gọi <code>console.log</code> trong vòng lặp nóng; và GitHub Actions CI chạy <code>node:test</code> làm chốt chặn trước khi gộp code.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Bộ OA 90 phút (7,0 điểm)</span><span class="lz-v">4 chương trình CLI độc lập (<code>p1-quota-stream.mjs</code>, <code>p2-window-fleet.mjs</code>, <code>p3-deploy-route.mjs</code>, <code>p4-lab-allocator.mjs</code>) được chấm qua tiến trình con <code>stdin -&gt; stdout</code> trên test hiện, test ẩn và test chịu tải (Chương 0, 1, 2, 3, 4, 6, 7, 8, 9, 10).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bắt lỗi &amp; Đối chiếu (2,0 điểm = Audit 1,0 + DIFF-TEST 1,0)</span><span class="lz-v">Máy chấm <code>judge.mjs</code> chấm tự động: vá 4 bài nộp OA hỏng thật trong <code>oa-audit.mjs</code> (1,0 điểm; Chương 1, 3, 5, 6, 9, 10) và vượt qua 100/100 ca kiểm thử đối chiếu có seed với trọng tài vét cạn (1,0 điểm). Chạy thêm <code>node judge.mjs --bench</code> để lấy 4 số đo thật (phần giải thích benchmark chấm tay ở Tầng 3).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Phỏng vấn thử 45′, Benchmark &amp; Bảo vệ (1,0 điểm chấm tay)</span><span class="lz-v">Diễn tập buổi phỏng vấn thử 45 phút có kịch bản trên 2 đề mới (<code>pv1-temperature.mjs</code> + <code>pv2-tree-path.mjs</code>), điền đủ phiếu chấm 4 trục, 3 dòng sổ lỗi, 4 dòng giải thích benchmark và 10 câu bảo vệ trong <code>MOCK-REPORT.md</code> (Chương 0, 3, 5, 10, 11).</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường gom cả khoá vào một bức tranh:</strong> hãy coi <em>máy chấm OA/PE</em> như máy quét phiếu tô trắc nghiệm kỳ thi PE ở FPTU — biết đáp án mà in thừa chữ <code>Result:</code> hay vỡ vì dấu cách đôi vẫn bị 0 điểm. Hãy coi <em>Tổng tiền tố + Hash Map</em> như lấy hai số công-tơ điện trừ nhau để biết điện tiêu thụ bất kỳ đoạn nào trong <code>O(1)</code>; <em>Hàng đợi đơn điệu (Monotonic Deque)</em> như khung kính trượt trên băng chuyền vứt bỏ ngay mọi kiện hàng thấp hơn đứng trước kiện cao hơn; <em>Min-Heap</em> như bàn phân loại cấp cứu luôn gọi đúng ca khẩn cấp nhất trong <code>O(log N)</code>; <em>Quy hoạch động cái túi 0/1</em> như ghi sổ từ cuối lên đầu để không bao giờ tiêu trùng một món hai lần; và <em>Phỏng vấn thử</em> như buổi tổng duyệt sân khấu đủ đèn đủ mic để mọi quãng im lặng hay lỗi lệch một vỡ ra NGAY BÂY GIỜ thay vì trước mặt nhà tuyển dụng.</p></div>

<h3>📋 Đặc tả yêu cầu</h3>
<p>Hoàn thành và nghiệm thu đầy đủ 6 hạng mục yêu cầu bên dưới. Nếu làm theo <strong>Thể thức A (PE có giờ)</strong>, hãy chỉ đọc phần <em>Bài toán / Đầu vào / Đầu ra / Giới hạn</em> của từng REQ và che các nhãn <strong>(Chương X)</strong> cùng dòng gợi ý kỹ thuật cho tới khi bạn tự có hướng giải; ở <strong>Thể thức B</strong>, dùng các liên kết chương để ôn kỹ lại chỗ yếu.</p>

<h4>REQ-1 — <code>p1-quota-stream.mjs</code>: Kiểm toán luồng định mức LabFlow (Chương 0, 1, 2, 10 · 1,5 điểm)</h4>
<ul>
  <li><strong>Bài toán:</strong> LabFlow ghi nhận <code>N</code> sự kiện tải/điện năng liên tiếp (<code>1 &lt;= N &lt;= 200.000</code>). Mỗi sự kiện gồm độ biến thiên có dấu <code>delta_i</code> (<code>|delta_i| &lt;= 10^9</code>) và mã cảm biến <code>deviceId_i</code> (<code>0 &lt;= deviceId_i &lt;= 10^9</code>). Cho tổng mục tiêu <code>T</code> (<code>|T| &lt;= 10^15</code>) và số loại cảm biến tối đa <code>K</code> (<code>1 &lt;= K &lt;= N</code>), tính đồng thời hai chỉ số:
    <ol>
      <li><code>countExactT</code>: số đoạn con liên tiếp <code>[l..r]</code> có tổng <code>delta</code> đúng bằng <code>T</code>. Vì <code>delta</code> có cả số âm và số 0 nên cửa sổ trượt không dùng được — phải dùng Tổng tiền tố + <code>Map([[0, 1]])</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Bài 1.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Bài 1.2</a>).</li>
      <li><code>maxLenAtMostK</code>: độ dài lớn nhất của đoạn con liên tiếp chứa <strong>tối đa <code>K</code></strong> mã <code>deviceId</code> phân biệt, giải bằng cửa sổ trượt co giãn + <code>Map</code> tần suất (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Bài 2.2</a>).</li>
    </ol>
  </li>
  <li><strong>Đầu vào (<code>stdin</code>, tách theo token khoảng trắng):</strong> <code>N T K</code>, tiếp theo là <code>N</code> cặp <code>delta_i deviceId_i</code>. Phải chịu được xuống dòng Windows <code>CRLF</code>, dấu cách đầu/cuối dòng và nhiều dấu cách liên tiếp (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Bài 10.4</a>).</li>
  <li><strong>Đầu ra (<code>stdout</code>, đúng 1 dòng):</strong> <code>&lt;countExactT&gt; &lt;maxLenAtMostK&gt;</code>.</li>
  <li><strong>Ví dụ mẫu:</strong> input <code>5 3 2</code> + các cặp <code>(1,10) (2,20) (-1,10) (2,30) (1,20)</code> -&gt; output <code>3 3</code>.</li>
  <li><strong>Độ phức tạp mục tiêu:</strong> thời gian <code>O(N)</code>, bộ nhớ <code>O(N)</code> (phải export <code>solveQuotaStream</code> và <code>runCli</code>).</li>
</ul>

<h4>REQ-2 — <code>p2-window-fleet.mjs</code>: Đỉnh tải cửa sổ trượt &amp; tốc độ kiểm định tối thiểu (Chương 3, 4, 10 · 1,5 điểm)</h4>
<ul>
  <li><strong>Bài toán:</strong> LabFlow giám sát dãy <code>N</code> chỉ số tải <code>loads[0..N-1]</code> (<code>1 &lt;= W &lt;= N &lt;= 100.000</code>, <code>|loads[i]| &lt;= 10^9</code>) và cần kiểm định <code>B</code> lô thiết bị <code>batches[0..B-1]</code> (<code>1 &lt;= B &lt;= 100.000</code>, <code>1 &lt;= batches[i] &lt;= 10^9</code>) trong tối đa <code>H</code> giờ (<code>B &lt;= H &lt;= 10^9</code>). Mỗi giờ máy xử lý tối đa <code>rate</code> đơn vị của một lô (lô <code>b</code> mất <code>ceil(b / rate)</code> giờ).
    <ol>
      <li>Tính giá trị lớn nhất của mọi cửa sổ liên tiếp kích thước <code>W</code> trong <code>O(N)</code> bằng <strong>Hàng đợi hai đầu đơn điệu giảm (Monotonic Deque)</strong> dùng chỉ số đầu <code>head</code> — cấm gọi <code>Array.shift()</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>).</li>
      <li>Tìm tốc độ nguyên nhỏ nhất <code>rate &gt;= 1</code> sao cho tổng số giờ <code>&lt;= H</code> bằng khuôn tìm kiếm nhị phân bất biến <code>firstTrue(1, maxBatch + 1, ok)</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Bài 4.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Bài 4.3</a>).</li>
    </ol>
  </li>
  <li><strong>Đầu vào (<code>stdin</code>):</strong> <code>N W B H</code>, tiếp <code>N</code> số <code>loads</code>, tiếp <code>B</code> số <code>batches</code>.</li>
  <li><strong>Đầu ra (<code>stdout</code>, đúng 2 dòng):</strong> dòng 1 là <code>N - W + 1</code> giá trị lớn nhất cách nhau 1 dấu cách; dòng 2 là <code>minRate</code>.</li>
  <li><strong>Ví dụ mẫu:</strong> <code>6 3 4 8</code> / <code>1 3 -1 -3 5 3</code> / <code>3 6 7 11</code> -&gt; dòng 1: <code>3 3 5 5</code>, dòng 2: <code>4</code>.</li>
  <li><strong>Độ phức tạp mục tiêu:</strong> thời gian <code>O(N + B log(maxBatch))</code>, bộ nhớ <code>O(N)</code> (phải export <code>slidingWindowMax</code>, <code>minInspectionRate</code>, <code>runCli</code>).</li>
</ul>

<h4>REQ-3 — <code>p3-deploy-route.mjs</code>: Thứ tự triển khai dịch vụ &amp; độ trễ mạng ngắn nhất (Chương 6, 7, 10 · 2,0 điểm)</h4>
<ul>
  <li><strong>Bài toán:</strong> Hệ thống LabFlow có <code>V</code> dịch vụ đánh số <code>0..V-1</code> (<code>1 &lt;= V &lt;= 50.000</code>), gồm <code>E_dep</code> cạnh phụ thuộc có hướng <code>u -&gt; v</code> (<code>u</code> phải deploy trước <code>v</code>) và <code>E_net</code> liên kết mạng có hướng trọng số không âm <code>(u, v, w)</code> (<code>0 &lt;= w &lt;= 10^9</code>, <code>E_dep, E_net &lt;= 100.000</code>).
    <ol>
      <li>Tự cài đặt lớp <code>MinHeap</code> gọn (khoảng 25–50 dòng) nhận hàm so sánh <code>compare</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Bài 6.1</a>).</li>
      <li>Tìm <strong>thứ tự tô-pô nhỏ nhất theo thứ tự từ điển</strong> bằng thuật toán Kahn dùng chính <code>MinHeap</code> đó; nếu có chu trình không deploy đủ <code>V</code> dịch vụ thì in <code>CYCLE</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">Bài 7.3</a>).</li>
      <li>Tìm độ trễ mạng ngắn nhất từ <code>src</code> tới <code>dst</code> bằng <strong>Dijkstra dùng MinHeap</strong>, nhớ bỏ qua bản ghi cũ (<code>if (d &gt; dist[u]) continue</code>); in <code>-1</code> nếu không tới được (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">Bài 7.4</a>).</li>
    </ol>
  </li>
  <li><strong>Đầu vào (<code>stdin</code>):</strong> <code>V E_dep E_net src dst</code>, tiếp <code>E_dep</code> cặp <code>u v</code>, tiếp <code>E_net</code> bộ ba <code>u v w</code>.</li>
  <li><strong>Đầu ra (<code>stdout</code>, đúng 2 dòng):</strong> dòng 1 là dãy thứ tự tô-pô (hoặc <code>CYCLE</code>); dòng 2 là độ trễ ngắn nhất (hoặc <code>-1</code>).</li>
  <li><strong>Độ phức tạp mục tiêu:</strong> thời gian <code>O((V + E_dep + E_net) log V)</code> (phải export <code>MinHeap</code>, <code>smallestTopoOrder</code>, <code>shortestLatency</code>, <code>runCli</code>).</li>
</ul>

<h4>REQ-4 — <code>p4-lab-allocator.mjs</code>: Cái túi 0/1 ngân sách &amp; tổ hợp cảm biến không trùng (Chương 8, 9, 10 · 2,0 điểm)</h4>
<ul>
  <li><strong>Bài toán:</strong> LabFlow phân bổ ngân sách cố định <code>C</code> (<code>1 &lt;= C &lt;= 5.000</code>) cho <code>N</code> dự án nghiên cứu (<code>1 &lt;= N &lt;= 2.000</code>), mỗi dự án có <code>(cost_i, val_i)</code> (<code>1 &lt;= cost_i &lt;= 5.000</code>, <code>1 &lt;= val_i &lt;= 10^6</code>, tổng giá trị khớp int 32-bit có dấu) chỉ chọn tối đa 1 lần; đồng thời đếm có bao nhiêu <strong>tổ hợp duy nhất</strong> từ <code>P</code> cảm biến vật lý <code>weights[0..P-1]</code> (<code>1 &lt;= P &lt;= 20</code>, <code>1 &lt;= weights[i] &lt;= 10^9</code>, có trọng lượng trùng, mỗi chiếc dùng tối đa 1 lần) có tổng đúng bằng <code>T</code> (<code>1 &lt;= T &lt;= 10^9</code>). Vì mọi <code>weights[i] &gt;= 1</code>, mỗi cảm biến được chọn đều làm giảm chặt <code>rem</code>, nên dừng ngay ở <code>if (rem === 0) { total += 1; return; }</code> không bao giờ bỏ sót tổ hợp hợp lệ.
    <ol>
      <li><code>maxGrantValue(items, budget)</code>: <strong>Quy hoạch động Cái túi 0/1</strong> nén 1 chiều <code>O(budget)</code>, duyệt <code>c</code> ngược từ <code>budget</code> về <code>cost</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">Bài 9.3</a>). <em>Chiến thuật ăn điểm từng phần khi thi PE có giờ:</em> nếu thiếu thời gian, bản vét cạn <code>2^N</code> vẫn qua các test nhỏ lấy điểm correctness trước khi nâng lên DP.</li>
      <li><code>countUniqueBundles(weights, target)</code>: <strong>Quay lui Combination Sum II</strong> không sửa mảng đầu vào — sao chép và sắp xếp số tăng dần, cắt nhánh sớm bằng <code>if (w &gt; rem) break</code> và khử trùng cùng tầng bằng <code>if (i &gt; start &amp;&amp; w === arr[i - 1]) continue</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Bài 8.2</a>).</li>
    </ol>
  </li>
  <li><strong>Đầu vào (<code>stdin</code>):</strong> <code>N C P T</code>, tiếp <code>N</code> cặp <code>cost_i val_i</code>, tiếp <code>P</code> số <code>weights</code>.</li>
  <li><strong>Đầu ra (<code>stdout</code>, đúng 1 dòng):</strong> <code>&lt;maxGrantValue&gt; &lt;countUniqueBundles&gt;</code>.</li>
  <li><strong>Độ phức tạp mục tiêu:</strong> DP <code>O(N * C)</code> + quay lui cắt nhánh (phải export <code>maxGrantValue</code>, <code>countUniqueBundles</code>, <code>runCli</code>).</li>
</ul>

<h4>REQ-5 — <code>oa-audit.mjs</code>: Chẩn đoán &amp; vá 4 bài nộp OA lỗi kinh điển (Chương 1, 3, 5, 6, 9, 10 · 1,0 điểm)</h4>
<ul>
  <li><strong>Audit A (Chương 5 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">Bài 5.3 BST</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Bài 5.4 Trie</a>):</strong> sửa <code>isValidBstRange(root)</code> (truyền khoảng <code>(lo, hi)</code> thay vì chỉ so con với cha trực tiếp) và <code>PrefixDirectory.hasExact(word)</code> (kiểm tra <code>cur.isEnd</code>).</li>
  <li><strong>Audit B (Chương 1 &amp; 6 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Bài 1.3 Sắp xếp</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Bài 6.3 Khoảng</a>):</strong> sửa <code>minLabRooms(intervals)</code> (comparator số thay cho <code>.sort()</code> mặc định so chuỗi, quy ước nửa mở chạm mép <code>earliestEnd &lt;= start</code> và dùng MinHeap thay vì sort lại trong vòng lặp).</li>
  <li><strong>Audit C (Chương 3 &amp; 10 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Bài 3.1 Stack</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Bài 10.4 OA</a>):</strong> sửa <code>parseOaInts(raw)</code> (đọc theo token miễn nhiễm <code>CRLF</code> và dấu cách đôi) và <code>isBalancedOps(expr)</code> (dùng ngăn xếp tường minh để loại chuỗi lồng sai <code>([)]</code>).</li>
  <li><strong>Audit D (Chương 9 — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">Bài 9.3 (Knapsack)</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Bài 9.2 (Coin Change)</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Bài 9.5 (Tham lam)</a>):</strong> sửa <code>auditKnapsack01</code> (vòng lặp ngược tránh lấy trùng món) và <code>auditMinCoins</code> (thay tham lam hỏng bằng DP lính canh <code>target + 1</code>).</li>
</ul>

<h4>REQ-6 — Phỏng vấn thử 45 phút có kịch bản &amp; Biên bản rút kinh nghiệm (Chương 0, 3, 5, 10, 11 · 1,0 điểm)</h4>
<ul>
  <li>Thực hiện trọn vẹn 1 buổi phỏng vấn thử 45 phút (với bạn cùng lớp hoặc tự quay giọng + bấm giờ, tắt toàn bộ trợ lý AI) trên 2 đề mới hoàn toàn ở Mốc 6 bên dưới (<strong>Đề PV 1:</strong> Cảnh báo nhiệt độ phòng lab — Monotonic Stack, 15′; <strong>Đề PV 2:</strong> Tổng đường đi lớn nhất trên cây hệ thống LabFlow — DFS hậu thứ tự + bản lặp 50.000 nút, 25′).</li>
  <li>Điền đầy đủ <code>MOCK-REPORT.md</code> kèm bằng chứng có mốc phút cho cả 4 trục (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-2-thu-1">Bài 11.2</a>), kết luận Hire / Lean hire / No hire, biên bản vá 4 lỗi <code>oa-audit.mjs</code> và 3 dòng sổ lỗi theo thang ôn cách quãng +1/+3/+7/+14 ngày (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Bài 11.1</a>).</li>
</ul>

<h4>Yêu cầu phi chức năng &amp; Kỷ luật nghề nghiệp</h4>
<ul>
  <li><strong>Không cài gói ngoài:</strong> chỉ dùng thư viện chuẩn có sẵn của Node.js 22+ (<code>node:fs</code>, <code>node:child_process</code>, <code>node:assert/strict</code>, <code>node:perf_hooks</code>).</li>
  <li><strong>Kỷ luật <code>stdout</code> tuyệt đối:</strong> không bao giờ in dòng debug ra <code>stdout</code> (dùng <code>console.error</code> nếu cần gỡ lỗi và xoá sạch trước khi nộp); gom output ghi một lần.</li>
  <li><strong>Không sửa đầu vào &amp; an toàn nghề nghiệp:</strong> không mutate mảng tham số của hàm export; không hardcode đáp án hay sửa <code>judge.mjs</code>; giữ kỷ luật NDA và an toàn tuyển dụng (không bao giờ chạy <code>npm install</code> từ repo OA lạ — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-4-tong-ket">Bài 11.5</a>).</li>
</ul>

<h4>Bảng phủ kiến thức cả khoá (Chương 0–11)</h4>
<table>
  <thead><tr><th>Chương trong khoá</th><th>Kỹ năng cốt lõi được kiểm tra</th><th>Hạng mục trong dự án cuối khoá</th></tr></thead>
  <tbody>
    <tr><td>Chương 0 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">0.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">0.2</a>)</td><td>Đọc ràng buộc chọn Big-O, khung 6 bước nói thành tiếng</td><td>Ngân sách stress của cả 4 bài OA + kịch bản PV 1 &amp; 2</td></tr>
    <tr><td>Chương 1 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">1.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">1.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3</a>)</td><td>Tổng tiền tố + <code>Map([[0, 1]])</code>, comparator sắp xếp số</td><td><code>p1-quota-stream.mjs</code> (Phần A) + <code>oa-audit.mjs</code> (Audit B)</td></tr>
    <tr><td>Chương 2 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">2.2</a>)</td><td>Cửa sổ trượt co giãn (tối đa <code>K</code> loại phân biệt)</td><td><code>p1-quota-stream.mjs</code> (Phần B)</td></tr>
    <tr><td>Chương 3 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">3.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">3.2</a>)</td><td>Monotonic Deque (tránh <code>Array.shift()</code>), Monotonic Stack, Stack ngoặc</td><td><code>p2-window-fleet.mjs</code> (Phần A), Audit C, Bench 2, Đề PV 1</td></tr>
    <tr><td>Chương 4 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">4.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">4.3</a>)</td><td>Tìm kiếm nhị phân bất biến <code>firstTrue(lo, hi, ok)</code> trên không gian đáp án</td><td><code>p2-window-fleet.mjs</code> (Phần B)</td></tr>
    <tr><td>Chương 5 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">5.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">5.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">5.4</a>)</td><td>BST truyền khoảng <code>(lo, hi)</code>, Trie <code>isEnd</code>, DFS cây trả nhánh vs vòm + bản lặp tránh tràn stack</td><td><code>oa-audit.mjs</code> (Audit A) + Đề PV 2 (đệ quy &amp; lặp 50k nút)</td></tr>
    <tr><td>Chương 6 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">6.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">6.3</a>)</td><td>Tự viết <code>MinHeap</code> gọn (khoảng 25–50 dòng), bài toán khoảng nửa mở <code>[start, end)</code></td><td><code>p3-deploy-route.mjs</code> + <code>oa-audit.mjs</code> (Audit B)</td></tr>
    <tr><td>Chương 7 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">7.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">7.4</a>)</td><td>Tô-pô Kahn nhỏ nhất từ điển + phát hiện chu trình, Dijkstra bỏ bản ghi cũ</td><td><code>p3-deploy-route.mjs</code> + Bench 3</td></tr>
    <tr><td>Chương 8 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">8.2</a>)</td><td>Quay lui Combination Sum II (<code>sort + break + i &gt; start</code> khử trùng)</td><td><code>p4-lab-allocator.mjs</code> (Phần B)</td></tr>
    <tr><td>Chương 9 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">9.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">9.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">9.5</a>)</td><td>0/1 Knapsack 1 chiều duyệt ngược, Coin Change DP vs phản ví dụ tham lam</td><td><code>p4-lab-allocator.mjs</code> (Phần A) + <code>oa-audit.mjs</code> (Audit D)</td></tr>
    <tr><td>Chương 10 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">10.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4</a>)</td><td>Đọc token <code>stdin</code>, ghi <code>stdout</code> có đệm, đối chiếu Park–Miller, chiến thuật OA</td><td>Cả 4 CLI runner, <code>judge.mjs</code>, Audit C, Bench 4</td></tr>
    <tr><td>Chương 11 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">11.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-2-thu-1">11.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-4-tong-ket">11.5</a>)</td><td>Quy trình phỏng vấn thử 45′, phiếu chấm 4 trục, ôn cách quãng, NDA &amp; chống lừa đảo</td><td>Mốc 6, <code>MOCK-REPORT.md</code>, 10 câu hỏi bảo vệ</td></tr>
  </tbody>
</table>

<h3>⏱ Thể thức làm bài</h3>
<p>Bạn chọn một trong hai thể thức chính thức — tốt nhất hãy làm <strong>Thể thức A trước</strong> để đo bản lĩnh thật dưới áp lực đồng hồ, rồi hoàn thiện lên <strong>Thể thức B</strong> trong tuần kế tiếp để đạt 10/10 chắc tay:</p>
<table>
  <thead><tr><th>Tiêu chí</th><th>Thể thức A — Thi thực hành có giờ (PE, 3 giờ)</th><th>Thể thức B — Bản mở rộng bài tập lớn (1–2 tuần)</th></tr></thead>
  <tbody>
    <tr><td><strong>Thời lượng</strong></td><td>180 phút bấm giờ chặt (10′ chuẩn bị + 90′ OA + 20′ soát lỗi + 45′ phỏng vấn thử + 15′ rút kinh nghiệm)</td><td>1–2 tuần, chia thành các phiên tập trung 60–90 phút (hoàn thiện sản phẩm và bộ ôn phỏng vấn)</td></tr>
    <tr><td><strong>Quy định</strong></td><td>Tắt mọi trợ lý AI / tự hoàn thành dòng; không mở Gợi ý hay Lời giải tham khảo trước khi hết giờ; chỉ đọc phần <em>Bài toán / Đầu vào / Đầu ra / Giới hạn</em> của từng REQ, che các nhãn <code>(Chương X)</code>, dòng kỹ thuật và Bảng phủ kiến thức cho tới khi có ý tưởng (giữ bảng nhãn để tự đối chiếu ở Thể thức B)</td><td>Tự giải trước; chỉ mở Gợi ý từng bậc nếu kẹt &gt; 25 phút; chạy và giải thích đủ cả 4 phép đo trong <code>MOCK-REPORT.md</code></td></tr>
    <tr><td><strong>Mức tối thiểu để qua</strong></td><td><strong>Tổng điểm &gt;= 6,0 / 10,0</strong> (không vi phạm quy tắc điểm liệt) — ví dụ tổ hợp đạt đúng mốc: <code>P1 + P2 + P3</code> xanh đủ (<code>1,50 + 1,50 + 2,00 = 5,00</code>) + vá <code>&gt;= 2/4</code> lỗi audit (<code>0,50</code>) + Đề PV 1 chạy được &amp; điền <code>MOCK-REPORT.md</code> (<code>0,50</code>) = <code>6,00/10,0</code> (mọi test P4 hoặc <code>DIFF-TEST</code> vượt qua cộng thêm vào tổng; P4 nộp vét cạn qua test nhỏ ăn điểm từng phần)</td><td><strong>9,00 / 9,00</strong> máy chấm tự động (<code>judge.mjs</code> PASS: 4 bài OA = 7,00 + 4/4 audit = 1,00 + 100/100 DIFF-TEST = 1,00) + <strong>1,00 / 1,00</strong> chấm tay (<code>MOCK-REPORT.md</code>: biên bản PV 45′ đạt Hire/Lean hire, giải thích đủ 4 benchmark &amp; 10 câu bảo vệ)</td></tr>
    <tr><td><strong>Phần mở rộng</strong></td><td>Tuỳ chọn sau khi hết giờ thi</td><td>Làm thêm 1–2 nâng cấp: viết bộ đọc byte siêu nhanh, viết bản Java 21 song song (<code>BufferedReader + StringTokenizer + PrintWriter</code>), hoặc thêm bài OA Hard thứ 5 kèm stress test</td></tr>
  </tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0–10′</span><span class="lz-t">Dựng khung &amp; đọc cả 4 đề</span><span class="lz-d">Chạy lệnh dựng <code>khoi-dau/</code>, chạy nền <code>node judge.mjs</code>, đọc toàn bộ ràng buộc 4 đề và xếp thứ tự làm từ dễ tới khó.</span></div>
<div class="lz-step"><span class="lz-k">10–100′</span><span class="lz-t">Chạy nước rút OA 90 phút</span><span class="lz-d">P1 (12′) -&gt; P2 (18′) -&gt; P3 (22′) -&gt; P4 (28′) = 80′, cộng 10′ cuối dành riêng kiểm ca biên, chạy thử pipe CLI và xoá sạch dòng debug.</span></div>
<div class="lz-step"><span class="lz-k">100–120′</span><span class="lz-t">Soát &amp; vá 4 bài nộp lỗi</span><span class="lz-d">Đọc log diff của <code>judge.mjs</code> cho <code>oa-audit.mjs</code>, chẩn đoán đủ 4 nguyên nhân gốc (BST/Trie, Khoảng, Stdin/Stack, DP/Tham lam) rồi vá sạch.</span></div>
<div class="lz-step"><span class="lz-k">120–165′</span><span class="lz-t">Phỏng vấn thử 45 phút</span><span class="lz-d">Tắt AI. Giải miệng + code Đề PV 1 (15′) và Đề PV 2 (25′) theo khung 6 bước, cuối buổi hỏi ngược 3–5′.</span></div>
<div class="lz-step"><span class="lz-k">165–180′</span><span class="lz-t">Rút kinh nghiệm &amp; chấm điểm</span><span class="lz-d">Chạy <code>node judge.mjs --bench</code>, hoàn tất phiếu 4 trục trong <code>MOCK-REPORT.md</code> và đặt lịch ôn +1/+3/+7/+14 ngày.</span></div>
</div>

<h3>🧰 Bộ khởi đầu</h3>
<p><strong>Môi trường cần có:</strong> Node.js 22+ và một shell POSIX (Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows). Không cần <code>npm install</code>, không cần mạng. Mọi tệp dùng ES module chuẩn (<code>.mjs</code>). <em>(Nếu bạn muốn luyện thêm bằng TypeScript <code>.ts</code>, Node 22.18+ và Node 23.6+ chạy thẳng <code>node file.ts</code> với kiểu xoá được; bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.)</em></p>
<p><strong>Cây thư mục khởi đầu (7 tệp):</strong> <code>khoi-dau/p1-quota-stream.mjs</code>, <code>p2-window-fleet.mjs</code>, <code>p3-deploy-route.mjs</code>, <code>p4-lab-allocator.mjs</code>, <code>oa-audit.mjs</code>, <code>judge.mjs</code> và <code>MOCK-REPORT.md</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu trong một lệnh (cần POSIX shell — không dán vào PowerShell vì PowerShell không nhận <code>&lt;&lt;'EOF'</code>):</strong> mở một thư mục trống rồi chạy duy nhất khối lệnh sau để tạo đầy đủ cả 7 tệp khởi đầu, máy chấm PE tự động và mẫu biên bản:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/p1-quota-stream.mjs &lt;&lt;'EOF'
// PE OA Problem 1 (12 min) — LabFlow Quota Stream Audit (Chapters 0, 1, 2, 10)
// Run standalone: printf '5 3 2&#92;n1 10&#92;n2 20&#92;n-1 10&#92;n2 30&#92;n1 20&#92;n' | node p1-quota-stream.mjs
// Expected stdout: 3 3

import fs from 'node:fs';

export function solveQuotaStream(deltas, deviceIds, target, maxDistinct) {
  // TODO (Part A — Chapter 1: Prefix Sum + Hash Map):
  // Count contiguous subarrays [l..r] whose sum of deltas equals target.
  // Notes: deltas may be negative or zero; use Map([[0, 1]]) and look up BEFORE storing.
  //
  // TODO (Part B — Chapter 2: Variable Sliding Window):
  // Find the maximum length of a contiguous subarray containing at most maxDistinct
  // distinct deviceIds. Maintain a Map of counts inside [left..right]; shrink left while
  // freq.size &gt; maxDistinct and delete keys whose count reaches 0.
  //
  // Return { countExactT, maxLenAtMostK }.
  throw new Error('TODO: implement solveQuotaStream');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin reader):
  // Trim and split rawInput on whitespace so CRLF and repeated spaces never break parsing.
  // Input format:
  //   N T K
  //   delta_0 deviceId_0
  //   ...
  //   delta_{N-1} deviceId_{N-1}
  // Return "&lt;countExactT&gt; &lt;maxLenAtMostK&gt;&#92;n".
  void rawInput;
  throw new Error('TODO: implement runCli in p1-quota-stream.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p1-quota-stream.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/p2-window-fleet.mjs &lt;&lt;'EOF'
// PE OA Problem 2 (18 min) — LabFlow Peak Window &amp; Inspection Speed (Chapters 3, 4, 10)
// Run standalone: printf '6 3 4 8&#92;n1 3 -1 -3 5 3&#92;n3 6 7 11&#92;n' | node p2-window-fleet.mjs
// Expected stdout:
// 3 3 5 5
// 4

import fs from 'node:fs';

export function slidingWindowMax(loads, windowSize) {
  // TODO (Chapter 3: Monotonic Deque in O(N)):
  // Return an array of length loads.length - windowSize + 1 with the max of each window.
  // Store indices in a decreasing deque and advance a head pointer instead of Array.shift()!
  throw new Error('TODO: implement slidingWindowMax');
}

export function minInspectionRate(batches, maxHours) {
  // TODO (Chapter 4: Binary Search on Answer using firstTrue(lo, hi, ok)):
  // Each hour processes at most &#96;rate&#96; units of ONE batch (ceil(batch / rate) hours per batch).
  // Find the smallest integer rate &gt;= 1 such that total hours &lt;= maxHours.
  // Search on half-open [1, max(batches) + 1) using lo + Math.floor((hi - lo) / 2).
  throw new Error('TODO: implement minInspectionRate');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin + single buffered stdout write):
  // Input format:
  //   N W B H
  //   loads[0] ... loads[N-1]
  //   batches[0] ... batches[B-1]
  // Output format (2 lines):
  //   max_0 max_1 ... max_{N-W}
  //   minRate
  void rawInput;
  throw new Error('TODO: implement runCli in p2-window-fleet.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p2-window-fleet.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/p3-deploy-route.mjs &lt;&lt;'EOF'
// PE OA Problem 3 (22 min) — LabFlow Deploy Order &amp; Network Route (Chapters 6, 7, 10)
// Run standalone:
//   printf '4 3 4 0 3&#92;n2 3&#92;n0 2&#92;n1 2&#92;n0 1 4&#92;n0 2 1&#92;n2 1 2&#92;n1 3 1&#92;n' | node p3-deploy-route.mjs
// Expected stdout:
// 0 1 2 3
// 4

import fs from 'node:fs';

export class MinHeap {
  // TODO (Chapter 6: Reusable binary Min-Heap with custom comparator (a, b) =&gt; number):
  // Implement push(x), pop(), peek(), size().
  constructor(compare = (a, b) =&gt; a - b) {
    this.compare = compare;
    this.data = [];
  }
  size() {
    return this.data.length;
  }
  peek() {
    return this.data[0];
  }
  push(val) {
    void val;
    throw new Error('TODO: implement MinHeap.push');
  }
  pop() {
    throw new Error('TODO: implement MinHeap.pop');
  }
}

export function smallestTopoOrder(vertexCount, depEdges) {
  // TODO (Chapters 6 &amp; 7: Kahn's algorithm with MinHeap):
  // depEdges: array of [u, v] meaning u must deploy before v.
  // Return lexicographically smallest topological order of 0..vertexCount-1,
  // or null if a cycle exists.
  throw new Error('TODO: implement smallestTopoOrder');
}

export function shortestLatency(vertexCount, netEdges, src, dst) {
  // TODO (Chapters 6 &amp; 7: Dijkstra with MinHeap on non-negative weights):
  // netEdges: array of [u, v, w] with w &gt;= 0.
  // Skip stale heap entries (d &gt; dist[u]). Return shortest distance from src to dst, or -1.
  throw new Error('TODO: implement shortestLatency');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin + single buffered stdout write):
  // Input format:
  //   V E_dep E_net src dst
  //   u v          (repeated E_dep times)
  //   u v w        (repeated E_net times)
  // Output format (2 lines):
  //   topo order space-separated, OR "CYCLE"
  //   shortestLatency (or -1)
  void rawInput;
  throw new Error('TODO: implement runCli in p3-deploy-route.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p3-deploy-route.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/p4-lab-allocator.mjs &lt;&lt;'EOF'
// PE OA Problem 4 (28 min) — LabFlow Grant Knapsack &amp; Sensor Bundles (Chapters 8, 9, 10)
// Run standalone:
//   printf '4 7 6 8&#92;n2 3&#92;n3 4&#92;n4 5&#92;n5 8&#92;n10 1 2 7 6 1&#92;n' | node p4-lab-allocator.mjs
// Expected stdout:
// 11 3

import fs from 'node:fs';

export function maxGrantValue(items, budget) {
  // TODO (Chapter 9: 0/1 Knapsack in O(N * budget) time, O(budget) space):
  // items: array of [cost, value] with 1 &lt;= cost &lt;= 5000, 1 &lt;= value &lt;= 10^6 (total fits 32-bit int), each item picked at most once.
  // State: dp[c] = max value using budget at most c.
  // Iterate c BACKWARDS from budget down to cost so no item is reused.
  // (Partial-score PE strategy: brute force 2^N passes small tests if short on time.)
  throw new Error('TODO: implement maxGrantValue');
}

export function countUniqueBundles(weights, target) {
  // TODO (Chapter 8: Backtracking Combination Sum II with sort + break + sibling dedup):
  // Each sensor in weights (1 &lt;= weights[i] &lt;= 10^9, 1 &lt;= target &lt;= 10^9) may be used at most once; weights may contain duplicates.
  // Return the count of UNIQUE multisets summing to target.
  // Do NOT mutate caller's weights array; copy &amp; sort numerically ascending first.
  throw new Error('TODO: implement countUniqueBundles');
}

export function runCli(rawInput) {
  // TODO (Chapter 10: Token-based stdin + single buffered stdout write):
  // Input format:
  //   N C P T
  //   cost_0 val_0
  //   ...
  //   cost_{N-1} val_{N-1}
  //   w_0 w_1 ... w_{P-1}
  // Output format (1 line):
  //   "&lt;maxGrantValue&gt; &lt;countUniqueBundles&gt;&#92;n"
  void rawInput;
  throw new Error('TODO: implement runCli in p4-lab-allocator.mjs');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p4-lab-allocator.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}
EOF
cat &gt; khoi-dau/oa-audit.mjs &lt;&lt;'EOF'
// LabFlow OA Code-Review &amp; Bug-Hunt Module (Chapters 1, 3, 5, 6, 9, 10)
// Four realistic buggy intern submissions are below.
// Run &#96;node judge.mjs&#96; to see failing assertions, diagnose each root cause, and patch them.
// Note: Audit B reuses MinHeap from p3-deploy-route.mjs — finish Milestone 3 first
// (or use a small sorted array of active end times as a fallback if solving Audit B earlier).
import { MinHeap } from './p3-deploy-route.mjs';

// --- Audit A (Chapter 5: BST Range &amp; Trie isEnd) ---

export function isValidBstRange(root) {
  if (!root) return true;
  if (root.left &amp;&amp; root.left.val &gt;= root.val) return false;
  if (root.right &amp;&amp; root.right.val &lt;= root.val) return false;
  return isValidBstRange(root.left) &amp;&amp; isValidBstRange(root.right);
}

export class PrefixDirectory {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }
  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) cur.children.set(ch, { children: new Map(), isEnd: false });
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }
  hasExact(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) return false;
      cur = cur.children.get(ch);
    }
    return true;
  }
}

// --- Audit B (Chapters 1 &amp; 6: Half-open Intervals &amp; Comparator; reuse MinHeap from P3) ---

export function minLabRooms(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals.slice().sort();
  const activeEnds = [];
  for (const [start, end] of sorted) {
    activeEnds.sort((a, b) =&gt; a - b);
    if (activeEnds.length &gt; 0 &amp;&amp; activeEnds[0] &lt; start) {
      activeEnds.shift();
    }
    activeEnds.push(end);
  }
  return activeEnds.length;
}

// --- Audit C (Chapters 3 &amp; 10: OA Stdin Token Parser &amp; Multi-Bracket Stack) ---

export function parseOaInts(raw) {
  const lines = raw.split('&#92;n');
  const out = [];
  for (const line of lines) {
    if (line.length === 0) continue;
    for (const part of line.split(' ')) {
      out.push(Number(part));
    }
  }
  return out;
}

export function isBalancedOps(expr) {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(' || ch === '[' || ch === '{') open += 1;
    else if (ch === ')' || ch === ']' || ch === '}') {
      open -= 1;
      if (open &lt; 0) return false;
    }
  }
  return open === 0;
}

// --- Audit D (Chapter 9: 0/1 Knapsack Loop Direction &amp; Greedy Coin Counterexample) ---

export function auditKnapsack01(items, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (const [cost, value] of items) {
    for (let c = cost; c &lt;= capacity; c += 1) {
      if (dp[c - cost] + value &gt; dp[c]) dp[c] = dp[c - cost] + value;
    }
  }
  return dp[capacity];
}

export function auditMinCoins(coins, target) {
  const sorted = coins.slice().sort((a, b) =&gt; b - a);
  let rem = target;
  let used = 0;
  for (const c of sorted) {
    while (rem &gt;= c) {
      rem -= c;
      used += 1;
    }
  }
  return rem === 0 ? used : -1;
}
EOF
cat &gt; khoi-dau/judge.mjs &lt;&lt;'EOF'
// LabFlow PE / Online Assessment Automated Judge &amp; Benchmark Harness
// Usage:
//   node judge.mjs          -&gt; run sample, hidden, stress, differential &amp; audit suites
//   node judge.mjs --bench  -&gt; also run 4 real Big-O / OA I/O benchmarks

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RUN_BENCH = process.argv.includes('--bench');

// Deterministic Park-Miller PRNG (Lesson 10.3: exact in IEEE-754 double &amp; Java)
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}
function randInt(rng, lo, hi) {
  return lo + (rng() % (hi - lo + 1));
}

function runProgram(file, stdinText, timeoutMs = 3000) {
  const fullPath = path.join(DIR, file);
  const t0 = performance.now();
  const res = spawnSync(process.execPath, [fullPath], {
    input: stdinText,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  const ms = performance.now() - t0;
  if (res.error &amp;&amp; res.error.code === 'ETIMEDOUT') {
    return { status: 'TLE', stdout: '', stderr: 'Time Limit Exceeded', ms };
  }
  if (res.status !== 0) {
    const firstErr = (res.stderr || '').split('&#92;n').find((l) =&gt; l.includes('Error:')) || 'Runtime Error';
    return { status: 'RE', stdout: res.stdout || '', stderr: firstErr.trim(), ms };
  }
  return { status: 'OK', stdout: (res.stdout || '').replace(/&#92;r&#92;n/g, '&#92;n').trim(), stderr: '', ms };
}

function verifyCase(file, name, input, expected, timeoutMs = 3000) {
  const r = runProgram(file, input, timeoutMs);
  if (r.status !== 'OK') {
    return { name, pass: false, verdict: r.status, detail: r.stderr, ms: r.ms };
  }
  if (r.stdout !== expected.trim()) {
    const gotPreview = r.stdout.length &gt; 60 ? r.stdout.slice(0, 60) + '...' : r.stdout;
    const expPreview = expected.length &gt; 60 ? expected.slice(0, 60) + '...' : expected;
    return { name, pass: false, verdict: 'WA', detail: 'expected "' + expPreview + '" got "' + gotPreview + '"', ms: r.ms };
  }
  return { name, pass: true, verdict: 'AC', detail: '', ms: r.ms };
}

// --- Independent Brute-Force Oracles (for 100-case Differential Testing) ---

function refP1Brute(deltas, devices, target, k) {
  let countExactT = 0;
  for (let i = 0; i &lt; deltas.length; i += 1) {
    let sum = 0;
    for (let j = i; j &lt; deltas.length; j += 1) {
      sum += deltas[j];
      if (sum === target) countExactT += 1;
    }
  }
  let maxLenAtMostK = 0;
  for (let i = 0; i &lt; devices.length; i += 1) {
    const seen = new Set();
    for (let j = i; j &lt; devices.length; j += 1) {
      seen.add(devices[j]);
      if (seen.size &lt;= k &amp;&amp; j - i + 1 &gt; maxLenAtMostK) maxLenAtMostK = j - i + 1;
    }
  }
  return { countExactT, maxLenAtMostK };
}

function refP2Brute(loads, w, batches, h) {
  const maxes = [];
  for (let i = 0; i + w &lt;= loads.length; i += 1) {
    let m = loads[i];
    for (let j = i + 1; j &lt; i + w; j += 1) if (loads[j] &gt; m) m = loads[j];
    maxes.push(m);
  }
  let maxB = 1;
  for (const b of batches) if (b &gt; maxB) maxB = b;
  let rate = 1;
  while (rate &lt;= maxB) {
    let hrs = 0;
    for (const b of batches) hrs += Math.ceil(b / rate);
    if (hrs &lt;= h) break;
    rate += 1;
  }
  return { maxes, rate };
}

function refP3Brute(v, depEdges, netEdges, src, dst) {
  const indeg = new Array(v).fill(0);
  const adj = Array.from({ length: v }, () =&gt; []);
  for (const [a, b] of depEdges) {
    adj[a].push(b);
    indeg[b] += 1;
  }
  const used = new Array(v).fill(0);
  const order = [];
  for (let step = 0; step &lt; v; step += 1) {
    let pick = -1;
    for (let i = 0; i &lt; v; i += 1) {
      if (!used[i] &amp;&amp; indeg[i] === 0) {
        pick = i;
        break;
      }
    }
    if (pick === -1) break;
    used[pick] = 1;
    order.push(pick);
    for (const nxt of adj[pick]) indeg[nxt] -= 1;
  }
  const topo = order.length === v ? order : null;

  const dist = new Array(v).fill(Infinity);
  dist[src] = 0;
  for (let iter = 0; iter &lt; v - 1; iter += 1) {
    let changed = false;
    for (const [a, b, w] of netEdges) {
      if (dist[a] !== Infinity &amp;&amp; dist[a] + w &lt; dist[b]) {
        dist[b] = dist[a] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return { topo, latency: dist[dst] === Infinity ? -1 : dist[dst] };
}

function refP4Brute(items, budget, weights, target) {
  let best = 0;
  const n = items.length;
  for (let mask = 0; mask &lt; (1 &lt;&lt; n); mask += 1) {
    let c = 0;
    let v = 0;
    for (let i = 0; i &lt; n; i += 1) {
      if ((mask &amp; (1 &lt;&lt; i)) !== 0) {
        c += items[i][0];
        v += items[i][1];
      }
    }
    if (c &lt;= budget &amp;&amp; v &gt; best) best = v;
  }
  const uniq = new Set();
  const p = weights.length;
  for (let mask = 0; mask &lt; (1 &lt;&lt; p); mask += 1) {
    let sum = 0;
    const picked = [];
    for (let i = 0; i &lt; p; i += 1) {
      if ((mask &amp; (1 &lt;&lt; i)) !== 0) {
        sum += weights[i];
        picked.push(weights[i]);
      }
    }
    if (sum === target) {
      picked.sort((a, b) =&gt; a - b);
      uniq.add(picked.join(','));
    }
  }
  return { best, uniqueCount: uniq.size };
}

// --- Build Deterministic Stress Inputs ---

function buildP1Stress() {
  const n = 100000;
  const lines = [n + ' 0 3'];
  for (let i = 0; i &lt; n; i += 1) {
    const delta = i % 2 === 0 ? 1 : -1;
    const dev = i &lt; 50000 ? i % 3 : i % 5;
    lines.push(delta + ' ' + dev);
  }
  // Exact zero-sum subarrays for alternating +1, -1 of length 100000:
  // prefix sums take value 0 at 50001 positions and value 1 at 50000 positions:
  // C(50001, 2) + C(50000, 2) = 1250025000 + 1249975000 = 2500000000
  // Max length with at most 3 distinct devices: indices 0..50002 has devices {0,1,2} -&gt; length 50003
  return { input: lines.join('&#92;n') + '&#92;n', expected: '2500000000 50003' };
}

function buildP2Stress() {
  const n = 80000;
  const w = 10000;
  const b = 50000;
  const h = 100000;
  const loads = new Array(n);
  for (let i = 0; i &lt; n; i += 1) loads[i] = i + 1;
  const batches = new Array(b);
  for (let i = 0; i &lt; b; i += 1) batches[i] = 1000;
  const expMax = new Array(n - w + 1);
  for (let i = 0; i &lt;= n - w; i += 1) expMax[i] = i + w;
  // Each of 50000 batches of size 1000 can take at most 2 hours -&gt; min rate = 500
  return {
    input: n + ' ' + w + ' ' + b + ' ' + h + '&#92;n' + loads.join(' ') + '&#92;n' + batches.join(' ') + '&#92;n',
    expected: expMax.join(' ') + '&#92;n500',
  };
}

function buildP3Stress() {
  const v = 20000;
  const lines = [v + ' ' + (v - 1) + ' ' + (2 * v - 3) + ' 0 ' + (v - 1)];
  for (let i = 0; i &lt; v - 1; i += 1) lines.push(i + ' ' + (i + 1));
  for (let i = 0; i &lt; v - 1; i += 1) lines.push(i + ' ' + (i + 1) + ' 2');
  for (let i = 0; i &lt; v - 2; i += 1) lines.push(i + ' ' + (i + 2) + ' 3');
  const topo = [];
  for (let i = 0; i &lt; v; i += 1) topo.push(i);
  // Shortest path from 0 to 19999: 9999 jumps of +2 (cost 3 each = 29997) + one +1 step (cost 2) = 29999
  return { input: lines.join('&#92;n') + '&#92;n', expected: topo.join(' ') + '&#92;n29999' };
}

function buildP4Stress() {
  const n = 400;
  const cap = 1000;
  const p = 18;
  const target = 45;
  const lines = [n + ' ' + cap + ' ' + p + ' ' + target];
  for (let i = 0; i &lt; n; i += 1) {
    const cost = (i % 10) + 1;
    const val = cost * 3 + (i % 5);
    lines.push(cost + ' ' + val);
  }
  const weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 2, 4, 6, 8, 10, 5, 5, 10];
  lines.push(weights.join(' '));
  // Verified independently via 2D DP (3572) and 2^18 bitmask enumeration (437)
  return { input: lines.join('&#92;n') + '&#92;n', expected: '3572 437' };
}

// --- Run OA Problem Suites ---

const p1Stress = buildP1Stress();
const p2Stress = buildP2Stress();
const p3Stress = buildP3Stress();
const p4Stress = buildP4Stress();

const suites = [
  {
    id: 'P1',
    file: 'p1-quota-stream.mjs',
    maxPts: 1.5,
    cases: [
      {
        name: 'sample',
        input: '5 3 2&#92;n1 10&#92;n2 20&#92;n-1 10&#92;n2 30&#92;n1 20&#92;n',
        expected: '3 3',
      },
      {
        name: 'hidden-crlf-negatives-zeros',
        input: '  6   0   1 &#92;r&#92;n&#92;r&#92;n 0   7 &#92;r&#92;n -3   7 &#92;r&#92;n  3   7 &#92;r&#92;n 0   9 &#92;r&#92;n -2   9 &#92;r&#92;n 2   9 &#92;r&#92;n',
        expected: '10 3',
      },
      {
        name: 'hidden-single-and-large-sum',
        input: '3 3000000000 2&#92;n1000000000 5&#92;n1000000000 5&#92;n1000000000 8&#92;n',
        expected: '1 3',
      },
      {
        name: 'stress-100k',
        input: p1Stress.input,
        expected: p1Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
  {
    id: 'P2',
    file: 'p2-window-fleet.mjs',
    maxPts: 1.5,
    cases: [
      {
        name: 'sample',
        input: '6 3 4 8&#92;n1 3 -1 -3 5 3&#92;n3 6 7 11&#92;n',
        expected: '3 3 5 5&#92;n4',
      },
      {
        name: 'hidden-crlf-all-negative-tight-hours',
        input: '5 2 3 3&#92;r&#92;n -9  -4  -7  -2  -8 &#92;r&#92;n 1000000000  500000000  1 &#92;r&#92;n',
        expected: '-4 -4 -2 -2&#92;n1000000000',
      },
      {
        name: 'hidden-window-equals-n-and-rate-1',
        input: '4 4 3 100&#92;n5 2 9 1&#92;n3 4 5&#92;n',
        expected: '9&#92;n1',
      },
      {
        name: 'stress-80k',
        input: p2Stress.input,
        expected: p2Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
  {
    id: 'P3',
    file: 'p3-deploy-route.mjs',
    maxPts: 2.0,
    cases: [
      {
        name: 'sample',
        input: '4 3 4 0 3&#92;n2 3&#92;n0 2&#92;n1 2&#92;n0 1 4&#92;n0 2 1&#92;n2 1 2&#92;n1 3 1&#92;n',
        expected: '0 1 2 3&#92;n4',
      },
      {
        name: 'hidden-cycle-and-unreachable',
        input: '4 3 2 0 3&#92;r&#92;n 0 1 &#92;r&#92;n 1 2 &#92;r&#92;n 2 0 &#92;r&#92;n 0 1 5 &#92;r&#92;n 1 2 3 &#92;r&#92;n',
        expected: 'CYCLE&#92;n-1',
      },
      {
        name: 'hidden-lex-order-zero-weight-parallel',
        input: '5 3 5 0 4&#92;n4 2&#92;n3 2&#92;n1 0&#92;n0 2 10&#92;n0 2 0&#92;n2 4 7&#92;n0 4 9&#92;n2 4 4&#92;n',
        expected: '1 0 3 4 2&#92;n4',
      },
      {
        name: 'stress-20k',
        input: p3Stress.input,
        expected: p3Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
  {
    id: 'P4',
    file: 'p4-lab-allocator.mjs',
    maxPts: 2.0,
    cases: [
      {
        name: 'sample',
        input: '4 7 6 8&#92;n2 3&#92;n3 4&#92;n4 5&#92;n5 8&#92;n10 1 2 7 6 1&#92;n',
        expected: '11 3',
      },
      {
        name: 'hidden-crlf-duplicates-and-impossible',
        input: '3 5 5 10&#92;r&#92;n 6 100 &#92;r&#92;n 3 7 &#92;r&#92;n 3 7 &#92;r&#92;n 2 2 2 2 2 &#92;r&#92;n',
        expected: '7 1',
      },
      {
        name: 'hidden-no-reuse-and-dedup',
        input: '3 6 6 6&#92;n2 5&#92;n4 8&#92;n3 6&#92;n1 1 2 2 3 3&#92;n',
        expected: '13 3',
      },
      {
        name: 'stress-400x1000-and-18',
        input: p4Stress.input,
        expected: p4Stress.expected,
        timeoutMs: 3000,
      },
    ],
  },
];

let totalScore = 0;
let allPassed = true;

console.log('=== LABFLOW PE / ONLINE ASSESSMENT JUDGE ===');
for (const s of suites) {
  let passedCount = 0;
  const details = [];
  for (const c of s.cases) {
    const r = verifyCase(s.file, c.name, c.input, c.expected, c.timeoutMs || 3000);
    if (r.pass) passedCount += 1;
    details.push(
      '  [' + r.verdict + '] ' + r.name + ' (' + r.ms.toFixed(1) + 'ms)' + (r.detail ? ' — ' + r.detail : '')
    );
  }
  const earned = Number(((passedCount / s.cases.length) * s.maxPts).toFixed(2));
  totalScore += earned;
  if (passedCount !== s.cases.length) allPassed = false;
  console.log(s.id + ' (' + s.file + '): ' + passedCount + '/' + s.cases.length + ' AC -&gt; ' + earned.toFixed(2) + '/' + s.maxPts.toFixed(2) + ' pts');
  for (const d of details) console.log(d);
}

// --- Run OA Audit Suite (1.0 pt) ---

async function runAuditSuite() {
  const mod = await import(pathToFileURL(path.join(DIR, 'oa-audit.mjs')).href);
  const checks = [
    [
      'Audit-A (BST range + Trie isEnd)',
      () =&gt; {
        const badBst = {
          val: 5,
          left: { val: 1, left: null, right: null },
          right: { val: 7, left: { val: 3, left: null, right: null }, right: { val: 8, left: null, right: null } },
        };
        const goodBst = {
          val: 5,
          left: { val: 2, left: { val: 1, left: null, right: null }, right: { val: 4, left: null, right: null } },
          right: { val: 8, left: { val: 6, left: null, right: null }, right: { val: 9, left: null, right: null } },
        };
        assert.equal(mod.isValidBstRange(badBst), false, 'BST must reject 3 in right subtree of 5');
        assert.equal(mod.isValidBstRange(goodBst), true, 'Valid BST must pass');
        const dir = new mod.PrefixDirectory();
        dir.insert('labflow');
        assert.equal(dir.hasExact('lab'), false, 'Trie prefix must not match as exact word');
        assert.equal(dir.hasExact('labflow'), true, 'Inserted word must match');
      },
    ],
    [
      'Audit-B (Half-open intervals + numeric sort)',
      () =&gt; {
        assert.equal(mod.minLabRooms([[1, 2], [2, 3], [3, 4]]), 1, 'Half-open touching intervals need 1 room');
        assert.equal(mod.minLabRooms([[10, 12], [2, 5], [4, 11]]), 2, 'Numeric sort required, not lexicographic');
        assert.equal(mod.minLabRooms([[0, 30], [5, 10], [15, 20]]), 2, 'Overlapping peak is 2');
      },
    ],
    [
      'Audit-C (Token stdin parser + multi-bracket stack)',
      () =&gt; {
        assert.deepEqual(mod.parseOaInts('  3  -1 &#92;r&#92;n 4   5 &#92;r&#92;n'), [3, -1, 4, 5], 'CRLF and double spaces must parse cleanly');
        assert.equal(mod.isBalancedOps('([)]'), false, 'Interleaved brackets must fail');
        assert.equal(mod.isBalancedOps('{[()()]}'), true, 'Properly nested brackets must pass');
      },
    ],
    [
      'Audit-D (0/1 Knapsack backward loop + DP coin change)',
      () =&gt; {
        assert.equal(mod.auditKnapsack01([[3, 10], [4, 12]], 6), 12, 'Each item can be picked at most once (expected 12, not 20)');
        assert.equal(mod.auditMinCoins([1, 4, 6], 8), 2, 'DP must find 4+4=8 (2 coins), not greedy 6+1+1 (3 coins)');
        assert.equal(mod.auditMinCoins([4, 6], 5), -1, 'Impossible target must return -1');
      },
    ],
  ];

  let passed = 0;
  const lines = [];
  for (const [name, fn] of checks) {
    try {
      fn();
      passed += 1;
      lines.push('  [AC] ' + name);
    } catch (err) {
      lines.push('  [WA] ' + name + ' — ' + err.message);
    }
  }
  const pts = Number(((passed / checks.length) * 1.0).toFixed(2));
  totalScore += pts;
  if (passed !== checks.length) allPassed = false;
  console.log('AUDIT (oa-audit.mjs): ' + passed + '/' + checks.length + ' AC -&gt; ' + pts.toFixed(2) + '/1.00 pts');
  for (const l of lines) console.log(l);
}

// --- Run 100-Case Seeded Differential Suite (1.0 pt) ---

async function runDiffSuite() {
  const rng = makeRng(20261207);
  let passed = 0;
  let firstFail = '';
  try {
    const p1 = await import(pathToFileURL(path.join(DIR, 'p1-quota-stream.mjs')).href);
    const p2 = await import(pathToFileURL(path.join(DIR, 'p2-window-fleet.mjs')).href);
    const p3 = await import(pathToFileURL(path.join(DIR, 'p3-deploy-route.mjs')).href);
    const p4 = await import(pathToFileURL(path.join(DIR, 'p4-lab-allocator.mjs')).href);

    for (let t = 0; t &lt; 25; t += 1) {
      const n = randInt(rng, 1, 14);
      const deltas = Array.from({ length: n }, () =&gt; randInt(rng, -4, 4));
      const devs = Array.from({ length: n }, () =&gt; randInt(rng, 1, 5));
      const target = randInt(rng, -5, 5);
      const k = randInt(rng, 1, 4);
      const got = p1.solveQuotaStream(deltas, devs, target, k);
      const exp = refP1Brute(deltas, devs, target, k);
      assert.deepEqual(got, exp, 'P1 diff fail at trial ' + t);
      passed += 1;
    }

    for (let t = 0; t &lt; 25; t += 1) {
      const n = randInt(rng, 1, 14);
      const w = randInt(rng, 1, n);
      const loads = Array.from({ length: n }, () =&gt; randInt(rng, -10, 10));
      const b = randInt(rng, 1, 8);
      const batches = Array.from({ length: b }, () =&gt; randInt(rng, 1, 20));
      const h = randInt(rng, b, b * 4);
      const gotMax = p2.slidingWindowMax(loads, w);
      const gotRate = p2.minInspectionRate(batches, h);
      const exp = refP2Brute(loads, w, batches, h);
      assert.deepEqual({ maxes: gotMax, rate: gotRate }, exp, 'P2 diff fail at trial ' + t);
      passed += 1;
    }

    for (let t = 0; t &lt; 25; t += 1) {
      const v = randInt(rng, 2, 8);
      const depEdges = [];
      const netEdges = [];
      const depCount = randInt(rng, 0, v * 2);
      for (let e = 0; e &lt; depCount; e += 1) {
        const a = randInt(rng, 0, v - 1);
        const b = randInt(rng, 0, v - 1);
        if (a !== b) depEdges.push([a, b]);
      }
      const netCount = randInt(rng, 0, v * 2);
      for (let e = 0; e &lt; netCount; e += 1) {
        netEdges.push([randInt(rng, 0, v - 1), randInt(rng, 0, v - 1), randInt(rng, 0, 15)]);
      }
      const src = randInt(rng, 0, v - 1);
      const dst = randInt(rng, 0, v - 1);
      const gotTopo = p3.smallestTopoOrder(v, depEdges);
      const gotLat = p3.shortestLatency(v, netEdges, src, dst);
      const exp = refP3Brute(v, depEdges, netEdges, src, dst);
      assert.deepEqual({ topo: gotTopo, latency: gotLat }, exp, 'P3 diff fail at trial ' + t);
      passed += 1;
    }

    for (let t = 0; t &lt; 25; t += 1) {
      const n = randInt(rng, 1, 9);
      const budget = randInt(rng, 1, 18);
      const items = Array.from({ length: n }, () =&gt; [randInt(rng, 1, 8), randInt(rng, 1, 15)]);
      const p = randInt(rng, 1, 10);
      const weights = Array.from({ length: p }, () =&gt; randInt(rng, 1, 6));
      const target = randInt(rng, 1, 12);
      const gotBest = p4.maxGrantValue(items, budget);
      const gotComb = p4.countUniqueBundles(weights, target);
      const exp = refP4Brute(items, budget, weights, target);
      assert.deepEqual({ best: gotBest, uniqueCount: gotComb }, exp, 'P4 diff fail at trial ' + t);
      passed += 1;
    }
  } catch (err) {
    firstFail = err.message;
  }

  const pts = Number(((passed / 100) * 1.0).toFixed(2));
  totalScore += pts;
  if (passed !== 100) allPassed = false;
  console.log(
    'DIFF-TEST: ' + passed + '/100 PASS -&gt; ' + pts.toFixed(2) + '/1.00 pts' + (firstFail ? ' (' + firstFail + ')' : '')
  );
}

// --- Real Benchmarks (--bench) ---

async function runBenchmarks() {
  console.log('&#92;n=== REAL BENCHMARKS (Naive vs Optimal &amp; OA I/O) ===');
  const p1 = await import(pathToFileURL(path.join(DIR, 'p1-quota-stream.mjs')).href);
  const p2 = await import(pathToFileURL(path.join(DIR, 'p2-window-fleet.mjs')).href);
  const p3 = await import(pathToFileURL(path.join(DIR, 'p3-deploy-route.mjs')).href);

  // Bench 1: Subarray Sum O(N^2) vs Prefix Map O(N)
  const rng = makeRng(42);
  for (const n of [2000, 6000]) {
    const arr = Array.from({ length: n }, () =&gt; randInt(rng, -5, 5));
    const dev = Array.from({ length: n }, () =&gt; randInt(rng, 1, 4));
    const t0 = performance.now();
    let naiveCnt = 0;
    for (let i = 0; i &lt; n; i += 1) {
      let s = 0;
      for (let j = i; j &lt; n; j += 1) {
        s += arr[j];
        if (s === 0) naiveCnt += 1;
      }
    }
    const msNaive = performance.now() - t0;
    const t1 = performance.now();
    const fast = p1.solveQuotaStream(arr, dev, 0, 2);
    const msFast = performance.now() - t1;
    assert.equal(fast.countExactT, naiveCnt);
    console.log(
      'Bench-1 PrefixSum N=' + n + ': naive O(N^2)=' + msNaive.toFixed(2) + 'ms | Map O(N)=' + msFast.toFixed(2) + 'ms | count=' + naiveCnt
    );
  }

  // Bench 2: Array.shift() Deque vs Head-Pointer Monotonic Deque
  for (const n of [40000, 80000]) {
    const loads = Array.from({ length: n }, (_, i) =&gt; n - i); // descending forces maximum deque churn
    const w = Math.floor(n / 4);
    const t0 = performance.now();
    const q = [];
    const outShift = [];
    for (let i = 0; i &lt; n; i += 1) {
      while (q.length &gt; 0 &amp;&amp; q[0] &lt;= i - w) q.shift();
      while (q.length &gt; 0 &amp;&amp; loads[q[q.length - 1]] &lt;= loads[i]) q.pop();
      q.push(i);
      if (i &gt;= w - 1) outShift.push(loads[q[0]]);
    }
    const msShift = performance.now() - t0;
    const t1 = performance.now();
    const outHead = p2.slidingWindowMax(loads, w);
    const msHead = performance.now() - t1;
    assert.equal(outHead.length, outShift.length);
    assert.equal(outHead[0], outShift[0]);
    assert.equal(outHead[outHead.length - 1], outShift[outShift.length - 1]);
    console.log(
      'Bench-2 Deque N=' + n + ': Array.shift()=' + msShift.toFixed(2) + 'ms | head-ptr O(N)=' + msHead.toFixed(2) + 'ms | windows=' + outHead.length
    );
  }

  // Bench 3: Linear Dijkstra O(V^2) vs MinHeap Dijkstra O((V+E) log V)
  const v = 4000;
  const edges = [];
  for (let i = 0; i &lt; v - 1; i += 1) edges.push([i, i + 1, 2]);
  for (let i = 0; i &lt; v - 2; i += 1) edges.push([i, i + 2, 3]);
  const adj = Array.from({ length: v }, () =&gt; []);
  for (const [a, b, w] of edges) adj[a].push([b, w]);
  const t0 = performance.now();
  const dist = new Array(v).fill(Infinity);
  const vis = new Uint8Array(v);
  dist[0] = 0;
  for (let step = 0; step &lt; v; step += 1) {
    let u = -1;
    for (let i = 0; i &lt; v; i += 1) if (!vis[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    vis[u] = 1;
    for (const [to, w] of adj[u]) if (dist[u] + w &lt; dist[to]) dist[to] = dist[u] + w;
  }
  const msArr = performance.now() - t0;
  const t1 = performance.now();
  const fastDist = p3.shortestLatency(v, edges, 0, v - 1);
  const msHeap = performance.now() - t1;
  assert.equal(fastDist, dist[v - 1]);
  console.log(
    'Bench-3 Dijkstra V=' + v + ': array O(V^2)=' + msArr.toFixed(2) + 'ms | MinHeap=' + msHeap.toFixed(2) + 'ms | dist=' + fastDist
  );

  // Bench 4: OA stdout — console.log per line vs single buffered stdout.write (50000 lines)
  const linesCount = 50000;
  const tLine0 = performance.now();
  const rSlow = spawnSync(process.execPath, ['-e', 'for (let i = 0; i &lt; ' + linesCount + '; i++) console.log(i);'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  const msLog = performance.now() - tLine0;
  const tBuf0 = performance.now();
  const rFast = spawnSync(
    process.execPath,
    ['-e', 'const a = []; for (let i = 0; i &lt; ' + linesCount + '; i++) a.push(i); process.stdout.write(a.join("&#92;&#92;n") + "&#92;&#92;n");'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
  );
  const msBuf = performance.now() - tBuf0;
  assert.equal(rSlow.stdout.length, rFast.stdout.length);
  console.log(
    'Bench-4 OA stdout ' + linesCount + ' lines: console.log=' + msLog.toFixed(2) + 'ms | buffered write=' + msBuf.toFixed(2) + 'ms | bytes=' + rFast.stdout.length
  );
}

await runAuditSuite();
await runDiffSuite();

const reportPath = path.join(DIR, 'MOCK-REPORT.md');
const reportDone = fs.existsSync(reportPath) &amp;&amp; !fs.readFileSync(reportPath, 'utf8').includes('[TODO]');
console.log(
  'MOCK-REPORT.md: ' + (reportDone ? 'FILLED (ready for 1.0 pt manual review)' : 'INCOMPLETE (contains [TODO] placeholders — fill after 45-min mock)')
);
console.log(
  'AUTO-SCORE: ' + totalScore.toFixed(2) + '/9.00 (+ 1.00 manual mock/defence) | VERDICT: ' + (allPassed ? 'PASS' : 'FAIL')
);

if (RUN_BENCH &amp;&amp; allPassed) {
  await runBenchmarks();
}

process.exit(allPassed ? 0 : 1);
EOF
cat &gt; khoi-dau/MOCK-REPORT.md &lt;&lt;'EOF'
# LabFlow PE Capstone — OA Post-Mortem &amp; 45-Minute Mock Interview Report

## 1. OA 90-Minute Simulation Log
- Date / Format: [TODO: PE 90 min OR Extended 1-2 weeks]
- Problem order solved: [TODO: e.g. P1 (12m) -&gt; P2 (18m) -&gt; P3 (22m) -&gt; P4 (28m) -&gt; 10m edge-case check]
- Automated judge score (&#96;node judge.mjs&#96;): [TODO: X.XX / 9.00]
- Biggest OA trap caught (and how I fixed it): [TODO]

## 2. Code-Review Bug-Hunt Notes (&#96;oa-audit.mjs&#96;)
- Audit A (BST range &amp; Trie &#96;isEnd&#96;): [TODO: symptom -&gt; root cause -&gt; fix]
- Audit B (Half-open intervals &amp; numeric sort): [TODO: symptom -&gt; root cause -&gt; fix]
- Audit C (OA stdin token parser &amp; multi-bracket stack): [TODO: symptom -&gt; root cause -&gt; fix]
- Audit D (0/1 Knapsack loop direction &amp; greedy coin counterexample): [TODO: symptom -&gt; root cause -&gt; fix]

## 3. 45-Minute Mock Interview Debrief (Two Fresh Problems)
- Interviewer / Candidate: [TODO]
- One behavior targeted for improvement today: [TODO]
- Mock Problem 1 (Lab Temperature Alert — Monotonic Stack, 15 min):
  - Brute force @ min __ | Optimal @ min __ | Code done @ min __ | Tested @ min __ | Hints used: 0/1/2/3
- Mock Problem 2 (LabFlow System Tree Max Path Sum — Tree DFS, 25 min):
  - Brute force @ min __ | Optimal @ min __ | Code done @ min __ | Tested @ min __ | Hints used: 0/1/2/3

### Four-Axis Rubric (1-4 each, observable evidence with timestamps)
- Communication: [TODO: score /4 + minute-stamped evidence]
- Problem solving: [TODO: score /4 + minute-stamped evidence]
- Technical competency: [TODO: score /4 + minute-stamped evidence]
- Testing: [TODO: score /4 + minute-stamped evidence]
- Verdict (Hire / Lean hire / No hire): [TODO]

### Spaced-Repetition Error Log (+1, +3, +7, +14 days)
- Error 1: [TODO: pattern | mistake | next review date]
- Error 2: [TODO: pattern | mistake | next review date]
- Error 3: [TODO: pattern | mistake | next review date]

## 4. Benchmark: 4 lines, each 'measurement -&gt; why' (&#96;node judge.mjs --bench&#96;)
- Bench-1 (Prefix Sum O(N^2) vs Map O(N)): [TODO: measurement -&gt; why]
- Bench-2 (Array.shift() vs head-pointer Deque): [TODO: measurement -&gt; why]
- Bench-3 (Dijkstra array O(V^2) vs MinHeap): [TODO: measurement -&gt; why]
- Bench-4 (console.log per line vs buffered stdout.write): [TODO: measurement -&gt; why]

## 5. Defence: 10 short answers
- Q1 (Big-O from constraints &amp; partial-score brute force): [TODO]
- Q2 (Prefix Sum vs Sliding Window on negative deltas): [TODO]
- Q3 (Array.shift() V8 left-trimming cliff vs head pointer): [TODO]
- Q4 (firstTrue half-open termination &amp; overflow safety): [TODO]
- Q5 (BST (lo, hi) bounds &amp; 50k skewed tree iterative postorder): [TODO]
- Q6 (Half-open intervals &lt;= &amp; JS default .sort() trap): [TODO]
- Q7 (Dijkstra negative weights &amp; stale-entry guard): [TODO]
- Q8 (Combination Sum II i &gt; start vs i &gt; 0 dedup): [TODO]
- Q9 (0/1 Knapsack backward loop &amp; greedy counterexample): [TODO]
- Q10 (NDA boundary &amp; fake recruiter OA repo check): [TODO]
EOF</code></pre>

<p><strong>Chạy kiểm tra nền trước khi viết code:</strong> vào thư mục <code>khoi-dau/</code> và chạy <code>node judge.mjs</code> một lần để chắc chắn máy chấm hoạt động và thấy rõ danh sách lỗi cần xử lý:</p>
<pre><code class="language-bash">cd khoi-dau
node judge.mjs</code></pre>
<p>Output nền mong đợi (chạy thật từ khung khởi đầu trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây trên máy bạn sẽ khác):</p>
<div class="out">=== LABFLOW PE / ONLINE ASSESSMENT JUDGE ===
P1 (p1-quota-stream.mjs): 0/4 AC -&gt; 0.00/1.50 pts
  [RE] sample (46.0ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
  [RE] hidden-crlf-negatives-zeros (48.0ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
  [RE] hidden-single-and-large-sum (44.8ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
  [RE] stress-100k (43.9ms) — Error: TODO: implement runCli in p1-quota-stream.mjs
P2 (p2-window-fleet.mjs): 0/4 AC -&gt; 0.00/1.50 pts
  [RE] sample (45.2ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
  [RE] hidden-crlf-all-negative-tight-hours (45.9ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
  [RE] hidden-window-equals-n-and-rate-1 (44.5ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
  [RE] stress-80k (44.8ms) — Error: TODO: implement runCli in p2-window-fleet.mjs
P3 (p3-deploy-route.mjs): 0/4 AC -&gt; 0.00/2.00 pts
  [RE] sample (44.4ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
  [RE] hidden-cycle-and-unreachable (44.4ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
  [RE] hidden-lex-order-zero-weight-parallel (43.9ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
  [RE] stress-20k (47.7ms) — Error: TODO: implement runCli in p3-deploy-route.mjs
P4 (p4-lab-allocator.mjs): 0/4 AC -&gt; 0.00/2.00 pts
  [RE] sample (46.2ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
  [RE] hidden-crlf-duplicates-and-impossible (45.8ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
  [RE] hidden-no-reuse-and-dedup (45.2ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
  [RE] stress-400x1000-and-18 (45.2ms) — Error: TODO: implement runCli in p4-lab-allocator.mjs
AUDIT (oa-audit.mjs): 0/4 AC -&gt; 0.00/1.00 pts
  [WA] Audit-A (BST range + Trie isEnd) — BST must reject 3 in right subtree of 5

true !== false

  [WA] Audit-B (Half-open intervals + numeric sort) — Half-open touching intervals need 1 room

2 !== 1

  [WA] Audit-C (Token stdin parser + multi-bracket stack) — CRLF and double spaces must parse cleanly
+ actual - expected

  [
+   0,
+   0,
    3,
+   0,
    -1,
+   0,
+   0,
    4,
+   0,
+   0,
    5,
+   0
  ]

  [WA] Audit-D (0/1 Knapsack backward loop + DP coin change) — Each item can be picked at most once (expected 12, not 20)

20 !== 12

DIFF-TEST: 0/100 PASS -&gt; 0.00/1.00 pts (TODO: implement solveQuotaStream)
MOCK-REPORT.md: INCOMPLETE (contains [TODO] placeholders — fill after 45-min mock)
AUTO-SCORE: 0.00/9.00 (+ 1.00 manual mock/defence) | VERDICT: FAIL</div>

<h3>🗺 Các mốc làm</h3>

<h4>Mốc 1 — Hoàn thiện P1 (<code>p1-quota-stream.mjs</code>, 12′ · Chương 1, 2, 10)</h4>
<p>Cài đặt <code>solveQuotaStream(deltas, deviceIds, target, maxDistinct)</code> và hàm đọc token <code>runCli(rawInput)</code>. Chú ý vì sao Phần A bắt buộc khởi tạo <code>Map([[0, 1]])</code> và <em>tra trước, cất sau</em> (nếu cất trước thì khi <code>target = 0</code> phần tử tự ghép với chính nó thành đoạn rỗng), còn Phần B mở rộng <code>right</code> và co <code>left</code> khi <code>freq.size &gt; maxDistinct</code>, xoá khoá khỏi <code>Map</code> ngay khi đếm về <code>0</code>.</p>
<p><strong>Đạt khi:</strong> chạy thử CLI độc lập in <code>3 3</code> và <code>node judge.mjs</code> báo <code>P1 (p1-quota-stream.mjs): 4/4 AC -&gt; 1.50/1.50 pts</code>.</p>

<h4>Mốc 2 — Hoàn thiện P2 (<code>p2-window-fleet.mjs</code>, 18′ · Chương 3, 4, 10)</h4>
<p>Cài đặt <code>slidingWindowMax(loads, windowSize)</code> bằng hàng đợi hai đầu đơn điệu giảm lưu chỉ số trên <code>Int32Array</code> kèm hai con trỏ <code>head</code>/<code>tail</code> (đẩy đầu trong <code>O(1)</code> thay vì <code>Array.shift()</code> tốn <code>O(N)</code>) và <code>minInspectionRate(batches, maxHours)</code> bằng khuôn bất biến <code>firstTrue(1, maxBatch + 1, ok)</code>. Ghi cả hai dòng trong một lần gọi <code>process.stdout.write</code>.</p>
<p><strong>Đạt khi:</strong> chạy thử CLI độc lập in <code>3 3 5 5</code> và <code>4</code>, đồng thời <code>node judge.mjs</code> báo <code>P2 (p2-window-fleet.mjs): 4/4 AC -&gt; 1.50/1.50 pts</code>.</p>

<h4>Mốc 3 — Hoàn thiện P3 (<code>p3-deploy-route.mjs</code>, 22′ · Chương 6, 7, 10)</h4>
<p>Tự cài lớp <code>MinHeap</code> (nổi lên khi <code>push</code>, chìm xuống khi <code>pop</code>), rồi tái sử dụng đúng một lớp đó cho hai bài: (1) Sắp xếp tô-pô Kahn đẩy mọi đỉnh bậc vào <code>0</code> vào <code>MinHeap</code> để luôn rút dịch vụ có mã số nhỏ nhất (trả <code>null</code> -&gt; in <code>CYCLE</code> nếu rút thiếu <code>V</code> đỉnh); và (2) Dijkstra đẩy cặp <code>[dist, node]</code>, bỏ qua bản ghi cũ bằng <code>if (d &gt; dist[u]) continue</code>.</p>
<p><strong>Đạt khi:</strong> chạy thử CLI độc lập in <code>0 1 2 3</code> và <code>4</code>, đồng thời <code>node judge.mjs</code> báo <code>P3 (p3-deploy-route.mjs): 4/4 AC -&gt; 2.00/2.00 pts</code>.</p>

<h4>Mốc 4 — Hoàn thiện P4 (<code>p4-lab-allocator.mjs</code>, 28′ · Chương 8, 9, 10)</h4>
<p>Cài đặt <code>maxGrantValue(items, budget)</code> bằng mảng DP 1 chiều cỡ <code>budget + 1</code> duyệt <code>c</code> ngược từ <code>budget</code> xuống <code>cost</code>, và <code>countUniqueBundles(weights, target)</code> bằng cách sao chép + sắp xếp số tăng dần, dừng sớm khi <code>w &gt; rem</code> và bỏ phần tử trùng cùng tầng <code>i &gt; start &amp;&amp; w === arr[i - 1]</code>.</p>
<p>Chạy kiểm thử trực tiếp cả 4 chương trình CLI qua đường ống <code>stdin</code> giống hệt máy chấm thật:</p>
<pre><code class="language-bash">printf '5 3 2&#92;n1 10&#92;n2 20&#92;n-1 10&#92;n2 30&#92;n1 20&#92;n' | node p1-quota-stream.mjs
printf '6 3 4 8&#92;n1 3 -1 -3 5 3&#92;n3 6 7 11&#92;n' | node p2-window-fleet.mjs
printf '4 3 4 0 3&#92;n2 3&#92;n0 2&#92;n1 2&#92;n0 1 4&#92;n0 2 1&#92;n2 1 2&#92;n1 3 1&#92;n' | node p3-deploy-route.mjs
printf '4 7 6 8&#92;n2 3&#92;n3 4&#92;n4 5&#92;n5 8&#92;n10 1 2 7 6 1&#92;n' | node p4-lab-allocator.mjs</code></pre>
<p>Output mẫu chạy thật từ lời giải chuẩn:</p>
<div class="out">3 3
3 3 5 5
4
0 1 2 3
4
11 3</div>
<p><strong>Đạt khi:</strong> cả 4 lệnh CLI in khớp từng dòng như trên và <code>node judge.mjs</code> báo <code>P1</code>–<code>P4</code> đều <code>4/4 AC</code> kèm <code>DIFF-TEST: 100/100 PASS</code>.</p>

<h4>Mốc 5 — Chẩn đoán &amp; vá 4 bài nộp OA hỏng (<code>oa-audit.mjs</code>, 20′ · Chương 1, 3, 5, 6, 9, 10)</h4>
<p>Đọc kỹ diff lỗi từ lần chạy nền của <code>judge.mjs</code> (để ý <code>Audit-C</code> sinh mảng rác <code>[0, 0, 3, 0, -1, ...]</code> do dấu cách đôi và <code>Audit-D</code> trả <code>20 !== 12</code> do vòng lặp xuôi tái dùng món). <strong>Lưu ý phụ thuộc:</strong> khung <code>oa-audit.mjs</code> đã có sẵn dòng <code>import { MinHeap } from './p3-deploy-route.mjs';</code> — Audit B tái dùng <code>MinHeap</code> của P3, nên hãy làm Mốc 3 trước (cách thay thế nếu muốn làm Mốc 5 sớm hơn: giữ một mảng nhỏ các thời điểm kết thúc đã sắp xếp). Vá trọn 4 nhóm audit mà không chạm vào <code>judge.mjs</code>, rồi ghi ngắn gọn triệu chứng -&gt; nguyên nhân gốc -&gt; cách sửa vào <code>MOCK-REPORT.md</code>.</p>
<p><strong>Đạt khi:</strong> <code>node judge.mjs</code> báo <code>AUDIT (oa-audit.mjs): 4/4 AC -&gt; 1.00/1.00 pts</code> và <code>AUTO-SCORE: 9.00/9.00</code>.</p>

<h4>Mốc 6 — Thực hiện buổi Phỏng vấn thử 45 phút &amp; điền <code>MOCK-REPORT.md</code> (Chương 0, 3, 5, 10, 11)</h4>
<p>Ghép cặp với một bạn cùng lớp (hoặc đổi vai trong hai ngày) — tắt trợ lý AI, cỡ chữ trình soạn &gt;= 16, chỉ người phỏng vấn nhìn đồng hồ. <strong>Nếu làm theo cặp:</strong> ứng viên không đọc bảng kịch bản bên dưới trước khi thi. <strong>Nếu tự làm một mình:</strong> dùng cạnh cửa sổ hoặc giấy che bảng kịch bản, chỉ mở đúng ô <em>Lời đọc nguyên văn</em> của Đề PV 1 tại phút 0 và của Đề PV 2 tại phút 17; giữ kín cột <em>Câu trả lời làm rõ</em> và <em>Gợi ý theo mốc phút</em>, chỉ hé xem gợi ý nếu kẹt quá mốc phút tương ứng và ghi trung thực số gợi ý đã mở vào <code>MOCK-REPORT.md</code>.</p>
<p><strong>Tệp nộp và ca tự thử cho 2 đề phỏng vấn:</strong> khi bắt đầu buổi thử, tạo hai tệp trong <code>khoi-dau/</code> là <code>pv1-temperature.mjs</code> (export <code>labTemperatureWait(temps, circular = false)</code>) và <code>pv2-tree-path.mjs</code> (export <code>maxTreePathSum(root)</code>) kèm sẵn 3 ca tự thử có đáp án chuẩn để tự kiểm ngay sau khi chạy tay ca biên:</p>
<pre><code class="language-bash">cat &gt; khoi-dau/pv1-temperature.mjs &lt;&lt;'EOF'
import assert from 'node:assert/strict';

export function labTemperatureWait(temps, circular = false) {
  // TODO: cai dat monotonic stack O(N) (noi tiep: circular = true)
  void temps; void circular;
  throw new Error('TODO: implement labTemperatureWait');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('pv1-temperature.mjs')) {
  assert.deepEqual(labTemperatureWait([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0]);
  assert.deepEqual(labTemperatureWait([75, 72, 70]), [0, 0, 0]);
  assert.deepEqual(labTemperatureWait([75, 72, 74], true), [0, 1, 1]);
  console.log('PV1-TEMPERATURE: 3/3 SELF-TESTS PASS');
}
EOF
cat &gt; khoi-dau/pv2-tree-path.mjs &lt;&lt;'EOF'
import assert from 'node:assert/strict';

export function maxTreePathSum(root) {
  // TODO: cai dat tong duong di lon nhat O(N) (noi tiep: hau thu tu lap cho cay que 50k nut)
  void root;
  throw new Error('TODO: implement maxTreePathSum');
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('pv2-tree-path.mjs')) {
  const tree1 = {
    val: -10,
    left: { val: 9, left: null, right: null },
    right: { val: 20, left: { val: 15, left: null, right: null }, right: { val: 7, left: null, right: null } },
  };
  assert.equal(maxTreePathSum(tree1), 42);
  assert.equal(maxTreePathSum({ val: -5, left: null, right: null }), -5);
  assert.equal(maxTreePathSum({ val: -3, left: { val: -2, left: null, right: null }, right: { val: -1, left: null, right: null } }), -1);
  console.log('PV2-TREE-PATH: 3/3 SELF-TESTS PASS');
}
EOF</code></pre>
<p>Output mong đợi sau khi cài xong cả hai tệp và chạy <code>node pv1-temperature.mjs &amp;&amp; node pv2-tree-path.mjs</code>:</p>
<div class="out">PV1-TEMPERATURE: 3/3 SELF-TESTS PASS
PV2-TREE-PATH: 3/3 SELF-TESTS PASS</div>
<p><strong>Câu mở đầu người phỏng vấn đọc to (0–2′):</strong> <em>"Chào bạn, cảm ơn bạn đã tham gia vòng kỹ thuật OJT Backend LabFlow. Mình có 45 phút và hai đề coding. Bạn hãy nghĩ thành tiếng — hỏi làm rõ giả định trước khi code, nêu độ phức tạp thời gian/bộ nhớ, và tự chạy tay ca biên trước khi nói xong. Hôm nay có một thói quen cụ thể nào bạn muốn tập trung sửa không?"</em></p>

<table>
  <thead><tr><th>Đề &amp; Thời lượng</th><th>Lời đọc nguyên văn cho ứng viên</th><th>Câu trả lời làm rõ (chỉ nói khi được hỏi)</th><th>Gợi ý theo mốc phút (kèm trần điểm GQVĐ)</th></tr></thead>
  <tbody>
    <tr>
      <td><strong>Đề PV 1 (15′ · Ch 3)</strong><br/>Cảnh báo nhiệt độ phòng lab<br/><em>(Monotonic Stack)</em></td>
      <td>"Cảm biến nhiệt LabFlow ghi mảng nhiệt độ nguyên <code>temps[0..n-1]</code> mỗi phút. Hãy trả về mảng <code>wait</code> trong đó <code>wait[i]</code> là số phút phải chờ để gặp một phút nóng hơn hẳn sau phút <code>i</code>, hoặc <code>0</code> nếu không có." <em>(Đưa ví dụ <code>[73,74,75,71,69,72,76,73] -&gt; [1,1,4,2,1,1,0,0]</code> khi được hỏi.)</em></td>
      <td><code>1 &lt;= n &lt;= 10^5</code>; nhiệt độ trong <code>[-50, 150]</code>; nóng hơn <em>hẳn</em> (bằng nhau KHÔNG tính); trả mảng mới, không sửa mảng đầu vào.</td>
      <td><strong>Gợi ý 1 (phút 5 — GQVĐ tối đa 3):</strong> "Bản vét cạn quét sang phải làm gì? Những phút cũ nào vẫn đang nằm chờ?"<br/><strong>Gợi ý 2 (phút 9 — GQVĐ tối đa 2):</strong> "Giữ các chỉ số trên stack có nhiệt độ không tăng. Khi gặp một phút nóng hơn, những ai trên stack được trả lời?"<br/><strong>Câu nối tiếp:</strong> "Nếu ca trực lặp vòng tròn (mảng tròn) thì sao?" -&gt; duyệt <code>0..2n-1</code> với <code>i = step % n</code>, chỉ push khi <code>step &lt; n</code>.</td>
    </tr>
    <tr>
      <td><strong>Đề PV 2 (25′ · Ch 5)</strong><br/>Tổng đường đi lớn nhất trên cây hệ thống LabFlow<br/><em>(DFS hậu thứ tự trên cây)</em></td>
      <td>"LabFlow mô hình hoá các mô-đun nguồn thành một cây nhị phân, mỗi nút mang điểm nguyên (có thể âm). Một đường đi hợp lệ nối từ một nút bất kỳ tới một nút bất kỳ theo cạnh cha-con không đi lặp nút (ít nhất 1 nút). Trả về tổng lớn nhất." <em>(Ví dụ: <code>[-10, 9, 20, null, null, 15, 7] -&gt; 42</code>.)</em></td>
      <td>Tối đa <code>50.000</code> nút; giá trị có thể TOÀN ÂM (vd <code>[-5] -&gt; -5</code>); đường đi không bắt buộc đi qua gốc; cây có thể lệch thành dạng que.</td>
      <td><strong>Gợi ý 1 (phút 23 — GQVĐ tối đa 3):</strong> "Tại một nút, tách làm hai con số: cái vòm rẽ qua cả hai nhánh ở nút này so với một nhánh đơn nó được phép trả lên cho cha."<br/><strong>Gợi ý 2 (phút 28 — GQVĐ tối đa 2):</strong> "Nếu cây con trả về lợi ích âm, nút cha có nên lấy không hay chặn về <code>Math.max(0, childGain)</code>?"<br/><strong>Câu nối tiếp:</strong> "Chuyện gì xảy ra trên cây que 50.000 nút trong Node.js?" -&gt; đệ quy tràn call stack ném <code>RangeError</code>; chuyển sang duyệt hậu thứ tự lặp bằng stack tường minh + <code>Map</code>!</td>
    </tr>
  </tbody>
</table>

<p><strong>Luật chấm 4 trục &amp; nghĩa của "trần GQVĐ" (đồng nhất với <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-2-thu-1">Bài 11.2</a>):</strong> chấm <em>Giao tiếp</em>, <em>Giải quyết vấn đề (GQVĐ)</em>, <em>Năng lực kỹ thuật</em> và <em>Kiểm thử</em> theo thang <code>1–4</code> dựa trên hành vi quan sát được kèm mốc phút. Trong bảng trên, <strong>"trần" ("GQVĐ tối đa 3" / "tối đa 2")</strong> là điểm cao nhất bạn còn đạt được ở trục Giải quyết vấn đề sau khi dùng gợi ý đó: đạt mức <code>4</code> đòi hỏi tự đi tới ý tối ưu không cần gợi ý; cần tối đa <strong>Gợi ý 1</strong> thì GQVĐ tối đa là <strong>3</strong>; cần tới <strong>Gợi ý 2</strong> (hoặc hơn) thì GQVĐ tối đa là <strong>2</strong>. <strong>Hire (nhận)</strong>: mọi trục <code>&gt;= 3</code> (tổng <code>&gt;= 12/16</code>) và Đề PV 1 chạy đúng, đã test; <strong>Lean hire (nghiêng về nhận)</strong>: tối đa 1 trục bị <code>2</code>, 3 trục còn lại <code>&gt;= 3</code>; <strong>No hire (không nhận)</strong>: có trục bị <code>1</code> hoặc từ 2 trục trở lên bị <code>2</code>.</p>
<p><strong>Đạt khi:</strong> <code>pv1-temperature.mjs</code> và <code>pv2-tree-path.mjs</code> xanh đủ tự thử, đồng thời tệp <code>MOCK-REPORT.md</code> không còn chỗ <code>[TODO]</code> nào ở đủ cả 5 mục (nhật ký OA, biên bản audit, phiếu 4 trục có mốc phút + 3 mục ôn cách quãng, 4 dòng giải thích benchmark và 10 câu bảo vệ).</p>

<h3>🧪 Kiểm thử nghiệm thu</h3>
<p>Chạy trọn bộ máy chấm PE tự động kèm 4 phép đo hiệu năng thật từ trong thư mục làm việc của bạn:</p>
<pre><code class="language-bash">node judge.mjs --bench</code></pre>
<p>Output đạt chuẩn (chép nguyên văn từ lần chạy thật lời giải tham khảo trên máy soạn macOS arm64, Node v26.8.1 — cột thời gian <code>ms</code> trên máy bạn sẽ khác, nhưng mọi nhãn <code>AC</code>, số đếm tất định, <code>100/100 PASS</code>, <code>AUTO-SCORE: 9.00/9.00</code> và <code>VERDICT: PASS</code> phải khớp tuyệt đối):</p>
<div class="out">=== LABFLOW PE / ONLINE ASSESSMENT JUDGE ===
P1 (p1-quota-stream.mjs): 4/4 AC -&gt; 1.50/1.50 pts
  [AC] sample (46.1ms)
  [AC] hidden-crlf-negatives-zeros (50.0ms)
  [AC] hidden-single-and-large-sum (45.9ms)
  [AC] stress-100k (65.3ms)
P2 (p2-window-fleet.mjs): 4/4 AC -&gt; 1.50/1.50 pts
  [AC] sample (46.6ms)
  [AC] hidden-crlf-all-negative-tight-hours (45.8ms)
  [AC] hidden-window-equals-n-and-rate-1 (44.8ms)
  [AC] stress-80k (64.1ms)
P3 (p3-deploy-route.mjs): 4/4 AC -&gt; 2.00/2.00 pts
  [AC] sample (46.9ms)
  [AC] hidden-cycle-and-unreachable (46.8ms)
  [AC] hidden-lex-order-zero-weight-parallel (44.8ms)
  [AC] stress-20k (74.6ms)
P4 (p4-lab-allocator.mjs): 4/4 AC -&gt; 2.00/2.00 pts
  [AC] sample (46.4ms)
  [AC] hidden-crlf-duplicates-and-impossible (44.3ms)
  [AC] hidden-no-reuse-and-dedup (44.1ms)
  [AC] stress-400x1000-and-18 (52.9ms)
AUDIT (oa-audit.mjs): 4/4 AC -&gt; 1.00/1.00 pts
  [AC] Audit-A (BST range + Trie isEnd)
  [AC] Audit-B (Half-open intervals + numeric sort)
  [AC] Audit-C (Token stdin parser + multi-bracket stack)
  [AC] Audit-D (0/1 Knapsack backward loop + DP coin change)
DIFF-TEST: 100/100 PASS -&gt; 1.00/1.00 pts
MOCK-REPORT.md: FILLED (ready for 1.0 pt manual review)
AUTO-SCORE: 9.00/9.00 (+ 1.00 manual mock/defence) | VERDICT: PASS

=== REAL BENCHMARKS (Naive vs Optimal &amp; OA I/O) ===
Bench-1 PrefixSum N=2000: naive O(N^2)=3.89ms | Map O(N)=0.40ms | count=15592
Bench-1 PrefixSum N=6000: naive O(N^2)=35.43ms | Map O(N)=0.66ms | count=70417
Bench-2 Deque N=40000: Array.shift()=4.14ms | head-ptr O(N)=0.68ms | windows=30001
Bench-2 Deque N=80000: Array.shift()=195.64ms | head-ptr O(N)=0.73ms | windows=60001
Bench-3 Dijkstra V=4000: array O(V^2)=24.31ms | MinHeap=1.81ms | dist=5999
Bench-4 OA stdout 50000 lines: console.log=125.12ms | buffered write=46.47ms | bytes=288890</div>
<p><strong>Bốn phép đo thật chứng minh điều gì?</strong></p>
<ul>
  <li><strong>Bench-1 (Tổng tiền tố + Map):</strong> tăng gấp 3 lần <code>N</code> từ <code>2.000</code> lên <code>6.000</code> làm bản vét cạn <code>O(N^2)</code> tăng vọt ~9,1 lần (<code>3,89ms -&gt; 35,43ms</code>), trong khi bản Tổng tiền tố + <code>Map</code> vẫn dưới <code>1ms</code> (<code>0,66ms</code>, nhanh hơn ~54 lần) với đúng <code>70.417</code> đoạn con.</li>
  <li><strong>Bench-2 (<code>Array.shift()</code> vs Deque con trỏ đầu):</strong> tăng gấp đôi <code>N</code> từ <code>40.000</code> lên <code>80.000</code> làm <code>Array.shift()</code> vọt gấp ~47 lần (<code>4,14ms -&gt; 195,64ms</code>) — cao hơn hẳn mức ~4 lần của hàm bậc hai thuần tuý! Như <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a> đã giải thích, V8 giấu được chi phí <code>O(N^2)</code> khi hàng đợi còn nhỏ nhờ mẹo <em>left-trimming</em> (ở <code>N = 40.000</code>, cửa sổ <code>W = 10.000</code> vẫn dưới ngưỡng ~12.000–16.000 của V8 nên <code>shift()</code> gần như <code>O(1)</code>), rồi khi vượt ngưỡng ở <code>N = 80.000</code> (<code>W = 20.000</code>), V8 rơi sang chế độ dời phần tử (<code>O(W)</code> mỗi bước, thành <code>O(N*W)</code> = <code>O(N^2)</code> khi <code>W = N/4</code>). Vì vậy "<code>N</code> nhỏ chạy nhanh" không hề chứng minh <code>shift()</code> an toàn; còn <code>Int32Array</code> + con trỏ <code>head</code> giữ phẳng ở <code>0,73ms</code> (nhanh hơn ~268 lần).</li>
  <li><strong>Bench-3 (Dijkstra mảng vs MinHeap):</strong> trên đồ thị thưa <code>4.000</code> đỉnh, quét tuyến tính <code>O(V^2)</code> mất <code>24,31ms</code> so với <code>1,81ms</code> của <code>MinHeap</code> gọn (nhanh hơn ~13,4 lần; ở test chịu tải <code>V = 20.000</code> của P3, cả tiến trình chạy xong trong <code>74,6ms</code>).</li>
  <li><strong>Bench-4 (Ghi <code>stdout</code> có đệm):</strong> in <code>50.000</code> dòng bằng <code>console.log</code> từng dòng tốn <code>125,12ms</code> so với <code>46,47ms</code> khi gom một lần <code>process.stdout.write</code> (trừ ~40ms khởi động Node thì ghi có đệm chỉ mất ~6ms cho <code>288.890</code> byte thay vì ~85ms).</li>
</ul>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí chấm</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
  <tbody>
    <tr><td><strong>P1 — Kiểm toán luồng định mức</strong> (<code>p1-quota-stream.mjs</code> · Ch 1, 2, 10)</td><td>1.5</td><td><code>node judge.mjs</code> báo <code>P1: 4/4 AC</code> (test mẫu + CRLF/số âm + giá trị lớn + stress 100k &lt; 3s).</td></tr>
    <tr><td><strong>P2 — Đỉnh tải &amp; tốc độ kiểm định</strong> (<code>p2-window-fleet.mjs</code> · Ch 3, 4, 10)</td><td>1.5</td><td><code>node judge.mjs</code> báo <code>P2: 4/4 AC</code> (Monotonic Deque không <code>Array.shift()</code> + <code>firstTrue</code> + stress 80k &lt; 3s).</td></tr>
    <tr><td><strong>P3 — Thứ tự deploy &amp; đường ngắn nhất</strong> (<code>p3-deploy-route.mjs</code> · Ch 6, 7, 10)</td><td>2</td><td><code>node judge.mjs</code> báo <code>P3: 4/4 AC</code> (tự viết <code>MinHeap</code>, Kahn nhỏ nhất từ điển + <code>CYCLE</code>, Dijkstra + <code>-1</code> + stress 20k &lt; 3s).</td></tr>
    <tr><td><strong>P4 — Cái túi 0/1 &amp; tổ hợp cảm biến</strong> (<code>p4-lab-allocator.mjs</code> · Ch 8, 9, 10)</td><td>2</td><td><code>node judge.mjs</code> báo <code>P4: 4/4 AC</code> (DP 1 chiều duyệt ngược + quay lui cắt nhánh khử trùng + <code>stress-400x1000-and-18</code> &lt; 3s; thi PE có giờ nộp vét cạn qua test nhỏ ăn điểm từng phần).</td></tr>
    <tr><td><strong>Soát lỗi &amp; vá 4 bài nộp OA</strong> (<code>oa-audit.mjs</code> · Ch 1, 3, 5, 6, 9, 10)</td><td>1</td><td><code>node judge.mjs</code> báo <code>AUDIT: 4/4 AC</code> (BST khoảng + Trie <code>isEnd</code>, khoảng nửa mở, token stdin + stack, Knapsack ngược + Coin Change DP).</td></tr>
    <tr><td><strong>Kiểm thử đối chiếu tự động (DIFF-TEST)</strong> (<code>judge.mjs</code> · Ch 0, 10)</td><td>1</td><td><code>node judge.mjs</code> báo <code>DIFF-TEST: 100/100 PASS</code> so với trọng tài vét cạn (máy chấm tự động 100%).</td></tr>
    <tr><td><strong>Phỏng vấn thử 45′, giải thích 4 Benchmark &amp; Bảo vệ (chấm tay)</strong> (<code>MOCK-REPORT.md</code> · Ch 0, 10, 11)</td><td>1</td><td><code>MOCK-REPORT.md</code> hết sạch <code>[TODO]</code>: phiếu 4 trục có mốc phút + 3 mục sổ lỗi ôn cách quãng, <code>pv1</code>/<code>pv2</code> xanh tự thử, giải thích đủ 4 benchmark (<code>số đo -&gt; vì sao</code> từ <code>node judge.mjs --bench</code>) và 10 câu bảo vệ (đạt &gt;= 8/10 khi hỏi miệng).</td></tr>
    <tr><td><strong>Tổng điểm</strong></td><td><strong>10</strong></td><td><code>VERDICT: PASS</code> (máy chấm 9,00/9,00 + thủ công 1,00/1,00). Ngưỡng đỗ PE có giờ: <code>&gt;= 6,0/10,0</code>.</td></tr>
  </tbody>
</table>

<div class="callout danger"><p><strong>Quy tắc điểm liệt (tự động 0 điểm phần tương ứng):</strong></p><ul>
  <li><strong>Hardcode đáp án hoặc sửa đề/sửa <code>judge.mjs</code> (0/10 toàn bài):</strong> mọi hình thức bịa output mẫu hay nới assert đều huỷ toàn bộ bài thi PE.</li>
  <li><strong>Quên xoá <code>console.log</code> debug trên <code>stdout</code> (0 điểm bài OA đó):</strong> một dòng log thừa biến mọi test ẩn thành <code>WA</code> giống hệt máy chấm HackerRank/PE FPTU.</li>
  <li><strong>Dùng AI sinh lời giải trong phiên thi bấm giờ hoặc làm lộ bí mật/đề NDA (0 điểm vòng đó):</strong> dùng công cụ AI trong 90′ OA / 45′ phỏng vấn thử, hoặc để lộ khoá bí mật / đăng nguyên văn đề NDA ra ngoài.</li>
  <li><strong>Sửa mảng đầu vào của caller hoặc gãy ở <code>CRLF</code>/dấu cách đôi (tối đa 50% điểm bài đó):</strong> dù test mẫu xanh nhưng làm hỏng dữ liệu caller hay lỗi câm với <code>CRLF</code>.</li>
</ul></div>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tách <code>stdin</code> bằng <code>split(' ')</code> &amp; quên xoá <code>console.log</code> trên <code>stdout</code>.</strong> Khi tệp test ẩn sinh từ Windows dùng <code>CRLF</code> (<code>&#92;r&#92;n</code>) hoặc có dấu cách đôi, <code>line.split(' ')</code> tạo ra chuỗi rỗng <code>""</code> rồi <code>Number("")</code> âm thầm biến nó thành <code>0</code> — làm sai toàn bộ phép tính mà không hề báo lỗi (như chính log nền <code>Audit-C</code> đã lộ: <code>[0, 0, 3, 0, -1, ...]</code>). Luôn đọc theo token <code>raw.trim().split(/&#92;s+/)</code>, chỉ in gỡ lỗi ra <code>console.error</code> và gom kết quả ghi một lần bằng <code>process.stdout.write</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>O(N^2)</code> ẩn trong code tưởng là tuyến tính (<code>Array.shift()</code> và quên lọc bản ghi cũ của Dijkstra).</strong> Một dòng <code>q.shift()</code> trong cửa sổ trượt hay BFS trông rất vô hại, nhưng Bench-2 đo thật đã chứng minh nó vọt lên <code>195,64ms</code> ở <code>N = 80.000</code> so với <code>0,73ms</code> của con trỏ đầu <code>head</code> ngay khi hàng đợi vượt ngưỡng left-trimming của V8. Tương tự, quên dòng <code>if (d &gt; dist[u]) continue</code> trong Dijkstra khiến cùng một đỉnh bị bung cạnh đi bung lại nhiều lần và ăn TLE trên đồ thị nhiều cạnh song song.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ngược chiều vòng lặp và lệch biên (Knapsack chạy xuôi, Tham lam đổi tiền, BST so cục bộ, Trie quên <code>isEnd</code>).</strong> Chạy vòng <code>c</code> xuôi trong 0/1 Knapsack 1 chiều biến nó thành cái túi không giới hạn (<code>Audit-D</code> trả <code>20</code> thay vì <code>12</code> vì lấy món <code>[3, 10]</code> hai lần). Tham lam trên bộ xu <code>[1, 4, 6]</code> với đích <code>8</code> trả <code>3</code> thay vì <code>2</code>. Kiểm BST chỉ so cha-con cho nút <code>3</code> lọt qua ở cây con phải của <code>5</code>. Và hàm <code>hasExact</code> trên Trie quên <code>cur.isEnd</code> nhận nhầm tiền tố <code>'lab'</code> thành từ đã lưu.</p></div>

<ul>
  <li><strong>Triệu chứng:</strong> <code>P1</code> đếm dư <code>countExactT</code> khi <code>target = 0</code>. <strong>Nguyên nhân:</strong> cất <code>runningSum</code> vào <code>prefixCount</code> <em>trước</em> khi tra <code>runningSum - target</code> khiến mỗi vị trí tự khớp với chính nó (đoạn rỗng). <strong>Cách sửa:</strong> luôn tra <code>prefixCount.get(runningSum - target)</code> trước, rồi mới cộng thêm 1 cho <code>runningSum</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>P2</code> treo vô hạn trong <code>minInspectionRate</code>. <strong>Nguyên nhân:</strong> trộn đoạn nửa mở <code>while (lo &lt; hi)</code> với <code>hi = mid - 1</code> hoặc làm tròn lên cho <code>mid</code>. <strong>Cách sửa:</strong> giữ tuyệt đối khuôn <code>[lo, hi)</code> với <code>mid = lo + Math.floor((hi - lo) / 2)</code>, <code>if (ok(mid)) hi = mid; else lo = mid + 1;</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>P4</code> xanh test mẫu nhưng đỏ <code>hidden-no-reuse-and-dedup</code>. <strong>Nguyên nhân:</strong> viết nhầm <code>i &gt; 0</code> thay vì <code>i &gt; start</code> (làm rơi tổ hợp hợp lệ <code>[3, 3]</code>) hoặc quên comparator số <code>(a, b) =&gt; a - b</code>. <strong>Cách sửa:</strong> sao chép + sắp xếp số tăng dần, chỉ bỏ trùng cùng tầng bằng <code>if (i &gt; start &amp;&amp; arr[i] === arr[i - 1]) continue</code>.</li>
</ul>

<div class="callout warn"><p><strong>🕵️ Góc kẻ xấu — Repo OA cài mã độc và tấn công DoS thuật toán:</strong> Có hai rủi ro bảo mật thật gắn thẳng với bài thi này. Thứ nhất, kẻ tấn công giả danh recruiter trên LinkedIn/Telegram gửi "bài test OA" dạng repo Git bắt bạn tải về chạy <code>npm install</code> (chiến dịch "Contagious Interview" ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Bài 10.4</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-4-tong-ket">Bài 11.5</a>): OA thật luôn chạy trong trình duyệt trên tên miền chính thức (<code>hackerrank.com</code>, <code>codility.com</code>, <code>coderpad.io</code>) và không bao giờ đòi tiền cọc hay ảnh CCCD/OTP trước khi ký hợp đồng. Thứ hai, đưa <code>Array.shift()</code>, quay lui không cắt nhánh hay vòng <code>O(N^2)</code> lên API Express công khai cho phép một request cố ý làm treo luồng đơn của Node.js tới khi Cloudflare ngắt kết nối bằng lỗi 524.</p></div>

<h3>💡 Gợi ý</h3>
<p>Tự làm theo đúng thể thức đã chọn trước. Chỉ mở từng tầng gợi ý một khi thật sự kẹt.</p>

<details><summary>Gợi ý 1 — Nhận diện mẫu bài &amp; bất biến (chưa có code)</summary>
<ul>
  <li><strong>P1:</strong> Số âm phá tính đơn điệu của cửa sổ trượt, nên Phần A BẮT BUỘC dùng Tổng tiền tố + <code>Map([[0, 1]])</code>. Phần B đếm số loại phân biệt (chỉ tăng khi mở phải, giảm khi co trái), nên cửa sổ trượt co giãn là chính xác.</li>
  <li><strong>P2:</strong> Phần A cần max cửa sổ trượt trong <code>O(1)</code> trung bình -&gt; lưu <em>chỉ số</em> trong deque giảm dần (đẩy đầu hết hạn bằng <code>head += 1</code>, đẩy đuôi nhỏ hơn trước khi thêm). Phần B có tính đơn điệu ("tốc độ <code>r</code> kịp trong <code>&lt;= H</code> giờ thì mọi tốc độ lớn hơn đều kịp") -&gt; nhị phân <code>firstTrue</code> trên <code>[1, maxBatch + 1)</code>.</li>
  <li><strong>P3:</strong> Kahn với queue thường chỉ ra <em>một</em> thứ tự tô-pô bất kỳ; thay queue bằng <code>MinHeap</code> đảm bảo luôn ra thứ tự nhỏ nhất từ điển. Dijkstra tái sử dụng nguyên lớp <code>MinHeap</code> đó với bộ đôi <code>[khoảng_cách, đỉnh]</code>.</li>
  <li><strong>P4:</strong> Phần A có <code>N * C &lt;= 10^7</code> và mỗi món chọn 0 hoặc 1 lần -&gt; DP 1 chiều duyệt ngược. Phần B cần đếm tổ hợp duy nhất tổng <code>T</code> với <code>P &lt;= 20</code> -&gt; quay lui Combination Sum II.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Ca biên &amp; nguyên nhân gốc của đủ 4 bài Audit</summary>
<ul>
  <li><strong>P1 ca biên:</strong> <code>N = 100.000</code> xen kẽ <code>+1, -1</code> tạo <code>2.500.000.000</code> đoạn tổng 0 — vẫn chính xác trong <code>Number</code> JS (<code>&lt; 2^53</code>), nhưng sang Java sẽ tràn <code>int</code> 32-bit nên phải dùng <code>long</code>.</li>
  <li><strong>P3 ca biên:</strong> xử lý sạch cạnh song song (<code>0 -&gt; 2</code> trọng số <code>10</code> và <code>0</code>) và cạnh trọng số <code>0</code>; trả <code>CYCLE</code> nếu số đỉnh rút ra <code>&lt; V</code>, trả <code>-1</code> khi <code>dist[dst] === Infinity</code>.</li>
  <li><strong>Audit A:</strong> gọi <code>check(node, -Infinity, Infinity)</code>; con trái nhận <code>(lo, node.val)</code>, con phải nhận <code>(node.val, hi)</code>; <code>hasExact</code> trên Trie trả <code>cur.isEnd</code>.</li>
  <li><strong>Audit B:</strong> sắp khoảng bằng <code>(a, b) =&gt; a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]</code>, dùng <code>MinHeap</code> đã được import sẵn từ <code>./p3-deploy-route.mjs</code> (nên làm Mốc 3 trước; cách thay thế là dùng sắp xếp mảng nhỏ), và tái dùng phòng khi <code>ends.peek() &lt;= start</code> (khoảng nửa mở chạm mép không chồng nhau).</li>
  <li><strong>Audit C:</strong> <code>raw.trim() ? raw.trim().split(/&#92;s+/).map(Number) : []</code>; dùng stack + <code>Map</code> cặp ngoặc đóng-mở cho <code>()[]{}</code>.</li>
  <li><strong>Audit D:</strong> vòng <code>for (let c = capacity; c &gt;= cost; c -= 1)</code> trong <code>auditKnapsack01</code>; cài DP Coin Change từ dưới lên với lính canh <code>INF = target + 1</code> trong <code>auditMinCoins</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung code gần lời giải cho 3 đoạn khó nhất</summary>
<pre><code class="language-javascript">// P2: Monotonic Deque (con tro head/tail tren Int32Array)
const dq = new Int32Array(n);
let head = 0, tail = 0;
for (let i = 0; i &lt; n; i += 1) {
  while (head &lt; tail &amp;&amp; dq[head] &lt;= i - windowSize) head += 1;
  while (head &lt; tail &amp;&amp; loads[dq[tail - 1]] &lt;= loads[i]) tail -= 1;
  dq[tail++] = i;
  if (i &gt;= windowSize - 1) out.push(loads[dq[head]]);
}

// P3: Chot bo qua ban ghi cu cua Dijkstra
while (heap.size() &gt; 0) {
  const [d, u] = heap.pop();
  if (d &gt; dist[u]) continue;
  if (u === dst) return d;
  for (const [v, w] of adj[u]) {
    if (d + w &lt; dist[v]) { dist[v] = d + w; heap.push([d + w, v]); }
  }
}

// P4: Quay lui Combination Sum II khu trung cung tang
const arr = weights.slice().sort((a, b) =&gt; a - b);
function dfs(start, rem) {
  if (rem === 0) { total += 1; return; }
  for (let i = start; i &lt; arr.length; i += 1) {
    if (arr[i] &gt; rem) break;
    if (i &gt; start &amp;&amp; arr[i] === arr[i - 1]) continue;
    dfs(i + 1, rem - arr[i]);
  }
}</code></pre>
</details>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Toàn bộ các tệp dưới đây đã chạy thật qua <code>judge.mjs --bench</code> và đạt 100% test mẫu, test ẩn, test chịu tải, 4 bài audit và 100 ca đối chiếu (<code>9.00/9.00 PASS</code>), kèm <code>mock-solutions.mjs</code> kiểm chứng cả 2 đề phỏng vấn thử (gồm cả bản lặp cho cây que 50.000 nút).</p>

<h4>1. <code>p1-quota-stream.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 1 (Reference Solution) — LabFlow Quota Stream Audit (Chapters 0, 1, 2, 10)
import fs from 'node:fs';

export function solveQuotaStream(deltas, deviceIds, target, maxDistinct) {
  // Part A (Ch 1): Prefix sum + Hash Map (handles negative &amp; zero deltas in O(N))
  const prefixCount = new Map([[0, 1]]);
  let runningSum = 0;
  let countExactT = 0;
  for (let i = 0; i &lt; deltas.length; i += 1) {
    runningSum += deltas[i];
    const need = runningSum - target;
    const hit = prefixCount.get(need);
    if (hit !== undefined) countExactT += hit;
    prefixCount.set(runningSum, (prefixCount.get(runningSum) || 0) + 1);
  }

  // Part B (Ch 2): Variable Sliding Window for at most maxDistinct deviceIds in O(N)
  const freq = new Map();
  let left = 0;
  let maxLenAtMostK = 0;
  for (let right = 0; right &lt; deviceIds.length; right += 1) {
    const dev = deviceIds[right];
    freq.set(dev, (freq.get(dev) || 0) + 1);
    while (freq.size &gt; maxDistinct) {
      const drop = deviceIds[left];
      const next = freq.get(drop) - 1;
      if (next === 0) freq.delete(drop);
      else freq.set(drop, next);
      left += 1;
    }
    const span = right - left + 1;
    if (span &gt; maxLenAtMostK) maxLenAtMostK = span;
  }

  return { countExactT, maxLenAtMostK };
}

export function runCli(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return '0 0&#92;n';
  const tokens = trimmed.split(/&#92;s+/);
  let pos = 0;
  const n = Number(tokens[pos++]);
  const target = Number(tokens[pos++]);
  const maxDistinct = Number(tokens[pos++]);
  const deltas = new Array(n);
  const deviceIds = new Array(n);
  for (let i = 0; i &lt; n; i += 1) {
    deltas[i] = Number(tokens[pos++]);
    deviceIds[i] = Number(tokens[pos++]);
  }
  const { countExactT, maxLenAtMostK } = solveQuotaStream(deltas, deviceIds, target, maxDistinct);
  return countExactT + ' ' + maxLenAtMostK + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p1-quota-stream.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Vì sao thiết kế như vậy:</strong> Khởi tạo <code>Map([[0, 1]])</code> đại diện tiền tố rỗng trước chỉ số 0 để đếm đúng các đoạn bắt đầu từ chỉ số 0; tra trước khi cất đảm bảo khi <code>target = 0</code> không đếm đoạn rỗng. Xoá khoá ngay khi tần suất về <code>0</code> giữ <code>freq.size</code> luôn bằng đúng số loại thiết bị hiện có trong <code>O(1)</code>.</p>

<h4>2. <code>p2-window-fleet.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 2 (Reference Solution) — LabFlow Peak Window &amp; Inspection Speed (Chapters 3, 4, 10)
import fs from 'node:fs';

export function slidingWindowMax(loads, windowSize) {
  const n = loads.length;
  if (n === 0 || windowSize &lt;= 0 || windowSize &gt; n) return [];
  // Monotonic decreasing deque of indices with O(1) head pointer (no Array.shift())
  const dq = new Int32Array(n);
  let head = 0;
  let tail = 0;
  const out = new Array(n - windowSize + 1);
  let outIdx = 0;
  for (let i = 0; i &lt; n; i += 1) {
    const expire = i - windowSize;
    while (head &lt; tail &amp;&amp; dq[head] &lt;= expire) head += 1;
    while (head &lt; tail &amp;&amp; loads[dq[tail - 1]] &lt;= loads[i]) tail -= 1;
    dq[tail++] = i;
    if (i &gt;= windowSize - 1) out[outIdx++] = loads[dq[head]];
  }
  return out;
}

function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

export function minInspectionRate(batches, maxHours) {
  let maxBatch = 1;
  for (let i = 0; i &lt; batches.length; i += 1) {
    if (batches[i] &gt; maxBatch) maxBatch = batches[i];
  }
  return firstTrue(1, maxBatch + 1, (rate) =&gt; {
    let hours = 0;
    for (let i = 0; i &lt; batches.length; i += 1) {
      hours += Math.ceil(batches[i] / rate);
      if (hours &gt; maxHours) return false;
    }
    return true;
  });
}

export function runCli(rawInput) {
  const tokens = rawInput.trim().split(/&#92;s+/);
  let pos = 0;
  const n = Number(tokens[pos++]);
  const w = Number(tokens[pos++]);
  const b = Number(tokens[pos++]);
  const h = Number(tokens[pos++]);
  const loads = new Array(n);
  for (let i = 0; i &lt; n; i += 1) loads[i] = Number(tokens[pos++]);
  const batches = new Array(b);
  for (let i = 0; i &lt; b; i += 1) batches[i] = Number(tokens[pos++]);
  const maxes = slidingWindowMax(loads, w);
  const rate = minInspectionRate(batches, h);
  return maxes.join(' ') + '&#92;n' + rate + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p2-window-fleet.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Vì sao thiết kế như vậy:</strong> Lưu chỉ số trên <code>Int32Array</code> cấp phát sẵn với hai con trỏ <code>head</code>/<code>tail</code> đảm bảo mỗi phần tử vào ra tối đa một lần trong <code>O(N)</code> và không tạo rác bộ nhớ. Tái dùng duy nhất khuôn <code>firstTrue(lo, hi, ok)</code> của Chương 4 loại bỏ triệt để lỗi lệch một, và thoát sớm khi <code>hours &gt; maxHours</code> giúp tối ưu hằng số.</p>

<h4>3. <code>p3-deploy-route.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 3 (Reference Solution) — LabFlow Deploy Order &amp; Network Route (Chapters 6, 7, 10)
import fs from 'node:fs';

export class MinHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.compare = compare;
    this.data = [];
  }
  size() {
    return this.data.length;
  }
  peek() {
    return this.data[0];
  }
  push(val) {
    const a = this.data;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.compare(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i];
      a[i] = a[p];
      a[p] = tmp;
      i = p;
    }
  }
  pop() {
    const a = this.data;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        let best = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l &lt; n &amp;&amp; this.compare(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.compare(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        const tmp = a[i];
        a[i] = a[best];
        a[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

export function smallestTopoOrder(vertexCount, depEdges) {
  const adj = Array.from({ length: vertexCount }, () =&gt; []);
  const indeg = new Int32Array(vertexCount);
  for (let i = 0; i &lt; depEdges.length; i += 1) {
    const u = depEdges[i][0];
    const v = depEdges[i][1];
    adj[u].push(v);
    indeg[v] += 1;
  }
  const heap = new MinHeap((a, b) =&gt; a - b);
  for (let i = 0; i &lt; vertexCount; i += 1) {
    if (indeg[i] === 0) heap.push(i);
  }
  const order = [];
  while (heap.size() &gt; 0) {
    const u = heap.pop();
    order.push(u);
    const nbrs = adj[u];
    for (let i = 0; i &lt; nbrs.length; i += 1) {
      const v = nbrs[i];
      indeg[v] -= 1;
      if (indeg[v] === 0) heap.push(v);
    }
  }
  return order.length === vertexCount ? order : null;
}

export function shortestLatency(vertexCount, netEdges, src, dst) {
  const adj = Array.from({ length: vertexCount }, () =&gt; []);
  for (let i = 0; i &lt; netEdges.length; i += 1) {
    const u = netEdges[i][0];
    const v = netEdges[i][1];
    const w = netEdges[i][2];
    adj[u].push([v, w]);
  }
  const dist = new Array(vertexCount).fill(Infinity);
  dist[src] = 0;
  const heap = new MinHeap((a, b) =&gt; a[0] - b[0]);
  heap.push([0, src]);
  while (heap.size() &gt; 0) {
    const [d, u] = heap.pop();
    if (d &gt; dist[u]) continue; // skip stale heap entry
    if (u === dst) return d;
    const nbrs = adj[u];
    for (let i = 0; i &lt; nbrs.length; i += 1) {
      const v = nbrs[i][0];
      const nd = d + nbrs[i][1];
      if (nd &lt; dist[v]) {
        dist[v] = nd;
        heap.push([nd, v]);
      }
    }
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}

export function runCli(rawInput) {
  const tokens = rawInput.trim().split(/&#92;s+/);
  let pos = 0;
  const v = Number(tokens[pos++]);
  const eDep = Number(tokens[pos++]);
  const eNet = Number(tokens[pos++]);
  const src = Number(tokens[pos++]);
  const dst = Number(tokens[pos++]);
  const depEdges = new Array(eDep);
  for (let i = 0; i &lt; eDep; i += 1) {
    depEdges[i] = [Number(tokens[pos++]), Number(tokens[pos++])];
  }
  const netEdges = new Array(eNet);
  for (let i = 0; i &lt; eNet; i += 1) {
    netEdges[i] = [Number(tokens[pos++]), Number(tokens[pos++]), Number(tokens[pos++])];
  }
  const topo = smallestTopoOrder(v, depEdges);
  const lat = shortestLatency(v, netEdges, src, dst);
  const line1 = topo === null ? 'CYCLE' : topo.join(' ');
  return line1 + '&#92;n' + lat + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p3-deploy-route.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Vì sao thiết kế như vậy:</strong> Một lớp <code>MinHeap</code> duy nhất phục vụ cả số nguyên (Kahn) lẫn cặp <code>[dist, node]</code> (Dijkstra). Dừng ngay khi rút trúng <code>dst</code> trong Dijkstra là hợp lệ vì mọi trọng số đều không âm, còn <code>if (d &gt; dist[u]) continue</code> chặn việc bung lại các bản ghi cũ đã lỗi thời trong heap.</p>

<h4>4. <code>p4-lab-allocator.mjs</code></h4>
<pre><code class="language-javascript">// PE OA Problem 4 (Reference Solution) — LabFlow Grant Knapsack &amp; Sensor Bundles (Chapters 8, 9, 10)
import fs from 'node:fs';

export function maxGrantValue(items, budget) {
  // 0/1 Knapsack compressed to 1D O(budget) space; backward loop prevents reusing an item
  const dp = new Array(budget + 1).fill(0);
  for (let i = 0; i &lt; items.length; i += 1) {
    const cost = items[i][0];
    const val = items[i][1];
    for (let c = budget; c &gt;= cost; c -= 1) {
      const cand = dp[c - cost] + val;
      if (cand &gt; dp[c]) dp[c] = cand;
    }
  }
  return dp[budget];
}

export function countUniqueBundles(weights, target) {
  // Backtracking Combination Sum II: copy + numeric sort + break pruning + sibling dedup
  const arr = weights.slice().sort((a, b) =&gt; a - b);
  let total = 0;
  function dfs(start, rem) {
    if (rem === 0) {
      total += 1;
      return;
    }
    for (let i = start; i &lt; arr.length; i += 1) {
      const w = arr[i];
      if (w &gt; rem) break; // sorted ascending -&gt; all remaining weights also exceed rem
      if (i &gt; start &amp;&amp; w === arr[i - 1]) continue; // skip duplicate value at same tree level
      dfs(i + 1, rem - w);
    }
  }
  dfs(0, target);
  return total;
}

export function runCli(rawInput) {
  const tokens = rawInput.trim().split(/&#92;s+/);
  let pos = 0;
  const n = Number(tokens[pos++]);
  const cap = Number(tokens[pos++]);
  const p = Number(tokens[pos++]);
  const target = Number(tokens[pos++]);
  const items = new Array(n);
  for (let i = 0; i &lt; n; i += 1) {
    items[i] = [Number(tokens[pos++]), Number(tokens[pos++])];
  }
  const weights = new Array(p);
  for (let i = 0; i &lt; p; i += 1) {
    weights[i] = Number(tokens[pos++]);
  }
  const best = maxGrantValue(items, cap);
  const combos = countUniqueBundles(weights, target);
  return best + ' ' + combos + '&#92;n';
}

if (process.argv[1] &amp;&amp; process.argv[1].endsWith('p4-lab-allocator.mjs')) {
  const raw = fs.readFileSync(0, 'utf8');
  process.stdout.write(runCli(raw));
}</code></pre>
<p><strong>Vì sao thiết kế như vậy:</strong> Duyệt ngân sách <code>c</code> ngược về <code>cost</code> đảm bảo <code>dp[c - cost]</code> luôn đọc từ hàng món trước, giữ trọn luật 0/1 với bộ nhớ <code>O(budget)</code>. Sao chép <code>weights</code> trước khi sắp xếp bảo vệ dữ liệu của caller, <code>break</code> cắt trọn các nhánh vượt <code>rem</code> ngay lập tức, và <code>i &gt; start</code> chỉ khử trùng anh em cùng tầng mà vẫn giữ tổ hợp hợp lệ dùng nhiều chiếc giống nhau ở tầng sâu hơn.</p>

<h4>5. <code>oa-audit.mjs</code> (đã vá trọn 4 nhóm lỗi)</h4>
<pre><code class="language-javascript">// LabFlow OA Code-Review &amp; Bug-Hunt Module (Reference Solution)
import { MinHeap } from './p3-deploy-route.mjs';

// --- Audit A (Chapter 5: BST Range &amp; Trie isEnd) ---

export function isValidBstRange(root) {
  function check(node, lo, hi) {
    if (!node) return true;
    if (node.val &lt;= lo || node.val &gt;= hi) return false;
    return check(node.left, lo, node.val) &amp;&amp; check(node.right, node.val, hi);
  }
  return check(root, -Infinity, Infinity);
}

export class PrefixDirectory {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }
  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) cur.children.set(ch, { children: new Map(), isEnd: false });
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }
  hasExact(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) return false;
      cur = cur.children.get(ch);
    }
    return cur.isEnd;
  }
}

// --- Audit B (Chapters 1 &amp; 6: Half-open Intervals &amp; Numeric Comparator + MinHeap) ---

export function minLabRooms(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals
    .map(([s, e]) =&gt; [s, e])
    .sort((a, b) =&gt; (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  const ends = new MinHeap((a, b) =&gt; a - b);
  for (const [start, end] of sorted) {
    if (ends.size() &gt; 0 &amp;&amp; ends.peek() &lt;= start) {
      ends.pop();
    }
    ends.push(end);
  }
  return ends.size();
}

// --- Audit C (Chapters 3 &amp; 10: OA Stdin Token Parser &amp; Multi-Bracket Stack) ---

export function parseOaInts(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  return trimmed.split(/&#92;s+/).map(Number);
}

export function isBalancedOps(expr) {
  const pair = new Map([
    [')', '('],
    [']', '['],
    ['}', '{'],
  ]);
  const stack = [];
  for (const ch of expr) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (pair.has(ch)) {
      if (stack.length === 0 || stack.pop() !== pair.get(ch)) return false;
    }
  }
  return stack.length === 0;
}

// --- Audit D (Chapter 9: 0/1 Knapsack Backward Loop &amp; DP Coin Change) ---

export function auditKnapsack01(items, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (const [cost, value] of items) {
    for (let c = capacity; c &gt;= cost; c -= 1) {
      const cand = dp[c - cost] + value;
      if (cand &gt; dp[c]) dp[c] = cand;
    }
  }
  return dp[capacity];
}

export function auditMinCoins(coins, target) {
  if (target === 0) return 0;
  const INF = target + 1;
  const dp = new Array(target + 1).fill(INF);
  dp[0] = 0;
  for (let a = 1; a &lt;= target; a += 1) {
    for (const c of coins) {
      if (c &gt; 0 &amp;&amp; c &lt;= a &amp;&amp; dp[a - c] + 1 &lt; dp[a]) {
        dp[a] = dp[a - c] + 1;
      }
    }
  }
  return dp[target] &gt; target ? -1 : dp[target];
}</code></pre>

<h4>6. <code>mock-solutions.mjs</code> (Kiểm chứng lời giải Đề PV 1 &amp; Đề PV 2 + cây que 50.000 nút)</h4>
<pre><code class="language-javascript">// Reference verification for the 45-Minute Mock Interview Problems (Mock 1 &amp; Mock 2)
import assert from 'node:assert/strict';

// Mock Problem 1 (15 min, Ch 3): Lab Temperature Alert — Monotonic Decreasing Stack O(N)
export function labTemperatureWait(temps, circular = false) {
  const n = temps.length;
  const wait = new Array(n).fill(0);
  const stack = []; // indices waiting for a strictly warmer temperature
  const limit = circular ? 2 * n : n;
  for (let step = 0; step &lt; limit; step += 1) {
    const i = step % n;
    while (stack.length &gt; 0 &amp;&amp; temps[i] &gt; temps[stack[stack.length - 1]]) {
      const prev = stack.pop();
      wait[prev] = step - prev;
    }
    if (step &lt; n) stack.push(i);
  }
  return wait;
}

// Mock Problem 2 (25 min, Ch 5): LabFlow Tree Max Path Sum — Recursive &amp; Iterative Postorder O(N)
export function maxTreePathSumRecursive(root) {
  let best = -Infinity;
  function gain(node) {
    if (!node) return 0;
    const leftGain = Math.max(0, gain(node.left));
    const rightGain = Math.max(0, gain(node.right));
    const arch = node.val + leftGain + rightGain;
    if (arch &gt; best) best = arch;
    return node.val + Math.max(leftGain, rightGain);
  }
  gain(root);
  return best;
}

// Follow-up for Mock Problem 2: Iterative postorder survives a 100,000-node skewed tree without RangeError
export function maxTreePathSumIterative(root) {
  if (!root) return -Infinity;
  const order = [];
  const stack = [root];
  while (stack.length &gt; 0) {
    const node = stack.pop();
    order.push(node);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  const gainMap = new Map();
  let best = -Infinity;
  for (let i = order.length - 1; i &gt;= 0; i -= 1) {
    const node = order[i];
    const lg = node.left ? Math.max(0, gainMap.get(node.left)) : 0;
    const rg = node.right ? Math.max(0, gainMap.get(node.right)) : 0;
    const arch = node.val + lg + rg;
    if (arch &gt; best) best = arch;
    gainMap.set(node, node.val + Math.max(lg, rg));
  }
  return best;
}

// Run self-tests
assert.deepEqual(labTemperatureWait([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0]);
assert.deepEqual(labTemperatureWait([75, 72, 70]), [0, 0, 0]);
assert.deepEqual(labTemperatureWait([75, 72, 74], true), [0, 1, 1]);

const tree1 = {
  val: -10,
  left: { val: 9, left: null, right: null },
  right: { val: 20, left: { val: 15, left: null, right: null }, right: { val: 7, left: null, right: null } },
};
assert.equal(maxTreePathSumRecursive(tree1), 42);
assert.equal(maxTreePathSumIterative(tree1), 42);
assert.equal(maxTreePathSumRecursive({ val: -5, left: null, right: null }), -5);
assert.equal(maxTreePathSumIterative({ val: -5, left: null, right: null }), -5);

// Skewed 50,000-node chain test (would blow V8 call stack recursively)
let skewed = null;
for (let i = 0; i &lt; 50000; i += 1) {
  skewed = { val: 1, left: skewed, right: null };
}
const skewedMax = maxTreePathSumIterative(skewed);
assert.equal(skewedMax, 50000);
console.log('MOCK-SOLUTIONS: ALL PASS (M1 normal+circular, M2 normal+all-negative+50k skewed=' + skewedMax + ')');</code></pre>
<p>Output chạy thật của <code>node mock-solutions.mjs</code>:</p>
<div class="out">MOCK-SOLUTIONS: ALL PASS (M1 normal+circular, M2 normal+all-negative+50k skewed=50000)</div>
</details>

<h3>🎤 Câu hỏi bảo vệ</h3>
<p>Chuẩn bị câu trả lời miệng ngắn gọn, có số liệu và lý do rõ ràng cho 10 câu hỏi hội đồng sau — đúng kiểu câu hỏi nối tiếp khi bảo vệ bài PE và vòng kỹ thuật OJT:</p>
<ol>
  <li><strong>(Chương 0 &amp; 10) Vì sao bạn chọn <code>O(N)</code> / <code>O(N log N)</code> thay cho hai vòng lặp <code>O(N^2)</code> ở P1 và P2, và khi nào vét cạn lại là nước đi khôn ngoan trong PE?</strong><br/><em>Trả lời mẫu:</em> Với <code>N = 100.000–200.000</code>, <code>N^2</code> lên tới <code>10^10–4*10^10</code> bước chắc chắn quá giờ (Bench-1 mới ở <code>N = 6.000</code> đã tốn <code>35,43ms</code>). Tuy nhiên trong bài OA chấm điểm từng phần, nộp bản vét cạn đúng khi bí bài Hard (như P4) vẫn ăn điểm correctness trên test nhỏ — đồng thời dùng làm trọng tài kiểm thử đối chiếu.</li>
  <li><strong>(Chương 1 &amp; 2) Tại sao Phần A của P1 (tổng đoạn bằng <code>T</code>) không dùng luôn Cửa sổ trượt giống Phần B?</strong><br/><em>Trả lời mẫu:</em> Cửa sổ trượt đòi hỏi tính đơn điệu — co <code>left</code> phải làm tổng giảm có thể dự đoán được. Vì <code>delta</code> có số âm, mở phải có thể làm tổng giảm và co trái có thể làm tổng tăng, nên bỏ qua vị trí sẽ làm rơi đáp án. Tổng tiền tố + <code>Map([[0, 1]])</code> xử lý số âm chính xác trong <code>O(N)</code>.</li>
  <li><strong>(Chương 3) Giải thích vì sao <code>Array.shift()</code> tăng vọt ~47 lần (chứ không chỉ ~4 lần) khi <code>N</code> tăng gấp đôi từ 40.000 lên 80.000 ở Bench-2?</strong><br/><em>Trả lời mẫu:</em> Về lý thuyết, xoá đầu mảng liên tiếp tốn <code>O(W)</code> mỗi bước (thành <code>O(N*W)</code>, tức <code>O(N^2)</code> khi <code>W = N/4</code>, khớp Bài 3.2 với <code>O(n)</code> mỗi lần <code>shift()</code> / <code>O(n^2)</code> tổng). Nếu lần nào cũng dời mảng thì nhân đôi <code>N</code> chỉ chậm ~4 lần chứ không phải ~47 lần. Vách đá ~47 lần đến từ tối ưu <em>left-trimming</em> (cắt đầu tại chỗ) của V8: khi hàng đợi còn nhỏ (<code>W = 10.000</code> ở <code>N = 40.000</code>, dưới ngưỡng ~12.000–16.000 của V8), V8 giấu được chi phí <code>O(N^2)</code> làm <code>shift()</code> trông gần như <code>O(1)</code>; vượt ngưỡng sang <code>W = 20.000</code> thì rơi hẳn về chế độ dời phần tử nên thời gian vọt dựng đứng. Điều này chứng minh "<code>N</code> nhỏ chạy nhanh" không bảo đảm <code>shift()</code> an toàn; còn tăng con trỏ <code>head</code> trên <code>Int32Array</code> luôn bảo đảm <code>O(1)</code> thật (<code>0,73ms</code> ở <code>N = 80.000</code>).</li>
  <li><strong>(Chương 4) Chứng minh vòng lặp <code>firstTrue(lo, hi, ok)</code> ở P2 luôn dừng và không bị tràn số.</strong><br/><em>Trả lời mẫu:</em> Miền tìm nửa mở <code>[lo, hi)</code> với <code>lo &lt; hi</code>. Vì <code>mid = lo + Math.floor((hi - lo) / 2)</code> luôn thoả <code>lo &lt;= mid &lt; hi</code>, nên nhánh <code>hi = mid</code> giảm chặt <code>hi</code> còn <code>lo = mid + 1</code> tăng chặt <code>lo</code> — độ rộng thu hẹp sau mỗi bước tới đúng giá trị <code>true</code> đầu tiên. Công thức <code>lo + (hi - lo) / 2</code> tránh tràn cộng int 32-bit (lỗi JDK 2006).</li>
  <li><strong>(Chương 5) Ở Audit A, vì sao chỉ kiểm <code>left.val &lt; node.val &lt; right.val</code> lại sai với BST, và bạn xử lý cây que 50.000 nút ở Đề PV 2 thế nào?</strong><br/><em>Trả lời mẫu:</em> Tính chất BST áp lên mọi tổ tiên chứ không chỉ cha trực tiếp — nút <code>3</code> trong cây con phải của <code>5</code> vi phạm <code>3 &gt; 5</code> dù <code>3 &lt; 7</code>. Truyền khoảng <code>(lo, hi)</code> bảo toàn bất biến tổ tiên. Với cây que 50.000 nút, đệ quy tràn call stack V8 (<code>RangeError</code>), nên ta dùng stack tường minh duyệt tiền thứ tự đảo ngược rồi tính hậu thứ tự từ dưới lên trong <code>O(N)</code>.</li>
  <li><strong>(Chương 6) Vì sao <code>minLabRooms</code> phải kiểm <code>ends.peek() &lt;= start</code> thay vì <code>&lt;</code>, và <code>.sort()</code> mặc định của JS nguy hiểm chỗ nào?</strong><br/><em>Trả lời mẫu:</em> Hai khoảng nửa mở <code>[1, 2)</code> và <code>[2, 3)</code> chạm mép tại mốc <code>2</code> không chồng giờ, nên dùng lại được đúng phòng đó (<code>&lt;=</code> đúng; <code>&lt;</code> cấp dư phòng). Còn <code>Array.prototype.sort()</code> mặc định so phần tử như chuỗi UTF-16 nên xếp <code>[10, 12]</code> đứng trước <code>[2, 5]</code>.</li>
  <li><strong>(Chương 7) Khi nào Dijkstra sai, và dòng <code>if (d &gt; dist[u]) continue</code> sau <code>heap.pop()</code> có tác dụng gì?</strong><br/><em>Trả lời mẫu:</em> Dijkstra sai ngay khi có cạnh trọng số âm (khi đó phải dùng Bellman-Ford). Vì heap nhị phân đẩy thêm cặp <code>[nd, v]</code> mới thay vì giảm khoá tại chỗ, các cặp cũ lớn hơn vẫn nằm trong heap; bỏ qua <code>d &gt; dist[u]</code> đảm bảo mỗi đỉnh chỉ bung cạnh tối đa một lần.</li>
  <li><strong>(Chương 8) Trong <code>countUniqueBundles</code> của P4, vì sao điều kiện khử trùng phải là <code>i &gt; start &amp;&amp; arr[i] === arr[i - 1]</code> mà không phải <code>i &gt; 0</code>?</strong><br/><em>Trả lời mẫu:</em> <code>i &gt; start</code> chỉ bỏ chọn trùng giá trị ở <em>cùng một tầng cây</em> (cùng vị trí trong tổ hợp) để không lặp đa tập. Viết <code>i &gt; 0</code> sẽ chặn luôn việc chọn chiếc thứ hai ở tầng <em>sâu hơn</em> (<code>i === start</code>), làm mất tổ hợp hợp lệ như <code>[3, 3]</code> cho tổng <code>6</code>.</li>
  <li><strong>(Chương 9) Tại sao đảo chiều vòng lặp trong 0/1 Knapsack lại đổi bài toán từ không giới hạn về 0/1, và làm sao kiểm chứng một luật tham lam?</strong><br/><em>Trả lời mẫu:</em> Chạy <code>c</code> xuôi khiến <code>dp[c - cost]</code> đọc lại giá trị vừa cập nhật của chính món đang xét nên một món bị chọn nhiều lần. Chạy <code>c</code> ngược từ <code>budget</code> về <code>cost</code> buộc <code>dp[c - cost]</code> luôn lấy từ các món trước đó. Với mọi luật tham lam, đừng tin cảm giác — hãy viết 10 dòng kiểm thử đối chiếu với vét cạn/DP trên đầu vào nhỏ ngẫu nhiên có seed (vd bộ xu <code>[1, 4, 6]</code> đích <code>8</code> bóc trần tham lam ngay lập tức).</li>
  <li><strong>(Chương 10 &amp; 11) Sau khi ký NDA kèm offer OJT, bạn cùng lớp xin nguyên văn đề OA — bạn chia sẻ gì, và bạn kiểm tra link OA lạ thế nào?</strong><br/><em>Trả lời mẫu:</em> Chỉ chia sẻ quy trình và mức mẫu bài ("OA 90 phút gồm Tổng tiền tố, Cửa sổ trượt, Đồ thị và DP"), tuyệt đối giữ kín câu chữ nguyên văn và ví dụ nội bộ. Với link OA bất ngờ, kiểm tên miền chính thức (<code>hackerrank.com</code>, <code>codility.com</code>), đối chiếu trên trang tuyển dụng công ty, không chạy <code>npm install</code> từ repo lạ, và không bao giờ đóng cọc hay gửi CCCD/OTP trước hợp đồng chính thức.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Online Assessment — OA (bài thi đánh giá trực tuyến)</span><span class="v">Kỳ thi coding bấm giờ chấm tự động bằng bộ test ẩn qua stdin/stdout hoặc chữ ký hàm với giới hạn thời gian chặt.</span></div>
  <div class="kv"><span class="k">stdin / stdout (luồng vào / ra chuẩn)</span><span class="v">Kênh dữ liệu máy chấm bơm vào và thu ra; đọc theo token và ghi có đệm một lần giúp tránh cả WA lẫn TLE.</span></div>
  <div class="kv"><span class="k">Partial score (điểm từng phần)</span><span class="v">Điểm cộng theo số test ẩn vượt qua — nộp vét cạn đúng khi hết giờ vẫn gom được điểm thật trên nhóm test nhỏ.</span></div>
  <div class="kv"><span class="k">Monotonic Deque (hàng đợi hai đầu đơn điệu)</span><span class="v">Cấu trúc lưu chỉ số tăng/giảm đơn điệu kèm con trỏ đầu <code>O(1)</code> để tìm cực trị cửa sổ trượt trong thời gian tuyến tính.</span></div>
  <div class="kv"><span class="k">Invariant binary search (tìm nhị phân bất biến)</span><span class="v">Khuôn nửa mở <code>[lo, hi)</code> <code>firstTrue</code> dùng thống nhất cho mảng đã sắp và không gian đáp án, triệt tiêu lỗi lệch một.</span></div>
  <div class="kv"><span class="k">Lexicographical topological sort (sắp xếp tô-pô nhỏ nhất từ điển)</span><span class="v">Thuật toán Kahn kết hợp Min-Heap để luôn xuất đỉnh hợp lệ có mã số nhỏ nhất trước.</span></div>
  <div class="kv"><span class="k">Differential testing (kiểm thử đối chiếu)</span><span class="v">So lời giải tối ưu với trọng tài vét cạn hiển nhiên đúng trên hàng trăm đầu vào nhỏ sinh bằng bộ sinh có seed (Park–Miller).</span></div>
  <div class="kv"><span class="k">Four-axis rubric (phiếu chấm bốn trục)</span><span class="v">Bảng chấm phỏng vấn gồm Giao tiếp, Giải quyết vấn đề, Năng lực kỹ thuật và Kiểm thử (thang 1–4) dựa trên bằng chứng có mốc phút.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đề dự án cuối khoá kiểu PE này gom trọn 12 chương của <code>dsa-interview</code> vào một đợt đánh giá thật: 4 chương trình OA dòng lệnh (90 phút), 4 ca bắt lỗi code review, 100 ca kiểm thử đối chiếu có seed, 4 phép đo hiệu năng thật và buổi phỏng vấn thử 45 phút có kịch bản.</li>
  <li>Luôn đọc hết ràng buộc cả 4 đề trước khi gõ dòng đầu tiên, chốt bài dễ trước, đọc <code>stdin</code> theo token khoảng trắng, ghi <code>stdout</code> có đệm một lần và chỉ in gỡ lỗi ra <code>stderr</code>.</li>
  <li>Đừng tin hằng số ẩn hay cảm tính: phép đo thật cho thấy <code>Array.shift()</code> chậm hơn ~268 lần so với deque con trỏ đầu ở <code>N = 80.000</code> ngay khi vượt ngưỡng left-trimming của V8, còn Knapsack chạy xuôi và tham lam đổi tiền âm thầm lọt test mẫu nhưng gãy ngay trên ca biên.</li>
  <li>Kỹ năng kỹ thuật phải đi đôi với trình bày miệng: nói rõ vét cạn -&gt; nút thắt -&gt; tối ưu -&gt; độ phức tạp -&gt; chạy tay 2 ca biên, đưa mọi lỗi vào thang ôn cách quãng (+1/+3/+7/+14 ngày) và giữ vững kỷ luật NDA cùng cảnh giác lừa đảo tuyển dụng.</li>
  <li>Tiếp tục rèn trọn bộ kỹ năng phỏng vấn backend tại <a href="/courses/interview-prep">IT Interview Prep</a>, <a href="/courses/nodejs">Node.js</a> và <a href="/roadmap/dsa">Lộ trình DSA</a>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js — Test Runner (node:test)</span><span class="lc-sub">Tra cứu bộ chạy test tích hợp sẵn trong Node.js, assertion và tự động hoá CI không cần thư viện ngoài.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tham khảo JavaScript</span><span class="lc-sub">Tài liệu chuẩn về Map, Set, TypedArray (Int32Array), comparator của Array.prototype.sort và giới hạn số nguyên IEEE-754.</span></span>
</a>
</div>
`,
};
