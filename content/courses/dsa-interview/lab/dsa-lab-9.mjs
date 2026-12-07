/**
 * dsa-interview — 🧪 Lab 9 — LabFlow Quota Optimizer, Diff Engine & Session Scheduler (DP & Greedy) / 🧪 Lab 9 — Bộ tối ưu định mức, diff & xếp lịch LabFlow (Quy hoạch động & Tham lam)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-9.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-9/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 9 — LabFlow Quota Optimizer, Diff Engine & Session Scheduler (DP & Greedy)|||🧪 Lab 9 — Bộ tối ưu định mức, diff & xếp lịch LabFlow (Quy hoạch động & Tham lam)",
  slug: "dsa-lab-9",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 9: tự tay cài đặt 20 hàm quy hoạch động 1 chiều, 2 chiều, máy trạng thái, DP khoảng, tham lam và bộ khớp regex DP chống ReDoS cho LabFlow bằng Node.js, vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Hands-on Lab 9 · Dynamic Programming &amp; Greedy</span>
<h2>Build and debug the LabFlow Quota Optimizer, Diff Engine &amp; Session Scheduler</h2>
<p class="lead">Dynamic programming (DP) and greedy algorithms separate candidates who memorize solutions from engineers who can derive states, transitions, and proofs under pressure. A single truthy <code>if (memo[k])</code> check, an inverted inner loop in 0/1 knapsack, a missing cooldown state, or an unproven greedy sort key passes every sample test yet collapses in production or hidden OA cases. In this lab, you will implement 20 Chapter 9 DP and greedy functions for LabFlow from scratch, patch 4 realistic production incidents (including a "Did you mean" user-enumeration security leak), and prove your algorithms with 200 seeded differential trials and 4 real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 9 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for university lab booking, quota billing, file diffing, and exam/session scheduling), your team must ship the optimization and text-comparison engine. Every task mirrors real systems running inside <code>cuongthai.com</code> — memoization cache keys in <code>src/routes/gifs.routes.ts</code>, line-by-line LCS diffing capped at <code>TRAN_O = 4_000_000</code> in <code>desktop/src/main/agent/diff.ts</code> and 3-way doc merging in <code>src/services/work/collabRules.ts</code>, Damerau-Levenshtein "Did you mean" suggestions scoped to visible project members in <code>src/services/work/jql.ts</code>, greedy rank-first sprint planning versus 0/1 knapsack in <code>src/services/work/ai.service.ts</code> (<code>planSprint</code>), and ReDoS / quadratic-DP input caps in <code>src/services/ctlanguage/thiNoiThuan.ts</code> — alongside the exact DP and greedy patterns tested in backend <strong>OJT (On-the-Job Training — enterprise internship)</strong> / Intern <strong>Online Assessments (OA)</strong> and coding interviews. <em>(Notation such as <code>LC 322</code> refers to problem #322 on LeetCode.)</em></p>
<p>Plan for <strong>4–6 hours</strong> (~3.5–4.5 hours if you already feel comfortable with DP tables; plan for <strong>5–6 hours</strong> on your first pass), split cleanly into <strong>3 sessions</strong>: <strong>Session 1</strong> for Tasks 1–2 (~90–120 min), <strong>Session 2</strong> for Tasks 3–4 (~100–140 min, until <code>lab9.test.mjs</code> is 12/12 green — if your first pass runs slower, you can defer <code>computeEditScript</code> traceback and <code>matchSimpleRegex</code> to a focused follow-up using Hint 3), and <strong>Session 3</strong> for Tasks 5–6 (~60–80 min). Every task drills a core lesson of Chapter 9: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">9.1 DP from scratch: recursion, memo, table, two variables</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">9.2 1D DP: House Robber, Coin Change, Decode Ways, Word Break, LIS, Kadane</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">9.3 2D DP: grids, LCS, Edit Distance, 0/1 Knapsack, palindromes</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">9.4 Recognizing DP and speaking the state before coding</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">9.5 Greedy: when local optimum is global, and when it fails</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">9.6 Practice set 9</a>. It also reuses Big-O sizing from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Lesson 0.1</a>, the invariant binary search <code>firstTrue</code> from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Lesson 4.1</a>, stack-depth limits from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Lesson 5.2</a>, BFS layers from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Lesson 7.2</a>, and contrasts overlapping subproblems with backtracking in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Lesson 8.1</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · 1D DP Core (~45–60 min)</span><span class="lz-v">Roll <code>BigInt</code> variables (<code>countUpgradePlans</code> LC 70), minimize path fees (<code>minMaintenanceCost</code> LC 746), reconstruct straight and circular shift picks (<code>maxShiftEarnings</code> LC 198/213), use safe <code>target + 1</code> sentinels (<code>minQuotaBundles</code> LC 322), and switch loop order between combinations and ordered sequences (<code>countPaymentPlans</code> LC 518/377 — Lessons 9.1 &amp; 9.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Prefix, LIS &amp; States (~50–65 min)</span><span class="lz-v">Handle zero edge cases in <code>countDecodeMessages</code> (LC 91), reconstruct words in <code>segmentLogQuery</code> (LC 139), build O(n log n) LIS with <code>firstTrue</code> + parent traceback (<code>longestMetricTrend</code> LC 300), track two-state Kadane <code>hi/lo</code> (<code>maxAmplifierProduct</code> LC 152), and code a 3-state cooldown machine (<code>maxCooldownProfit</code> LC 309 — Lessons 9.2, 9.4 &amp; 9.6).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · 2D &amp; Interval DP (~60–80 min)</span><span class="lz-v">Roll obstacle grids in O(C) space (<code>countGridRoutes</code> LC 62/63), guard <code>TRAN_O = 4_000_000</code> and reconstruct line diffs (<code>diffLineMatch</code> LC 1143), build minimal edit scripts (<code>computeEditScript</code> LC 72), pack 0/1 sprints with traceback (<code>packSprintKnapsack</code>), apply "ending at (r, c)" (<code>largestOpenSquare</code> LC 221), and fill interval DP bottom-up (<code>longestPalindromicSubseq</code> LC 516 — Lessons 9.3, 9.4 &amp; 9.6).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Greedy &amp; Regex DP (~45–60 min)</span><span class="lz-v">Combine Jump Game I &amp; II stopping at <code>n - 2</code> (<code>planLabHops</code> LC 55/45), track global fuel sum + tank resets (<code>findCircuitStart</code> LC 134), sort by end time for max non-overlapping lab sessions (<code>scheduleMaxLabSessions</code> LC 435), and build an O(n·m) ReDoS-proof regex matcher (<code>matchSimpleRegex</code> LC 10 — Lessons 9.5 &amp; 9.6).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Patch 4 Incidents (~35–45 min)</span><span class="lz-v">Reproduce, diagnose from failing test diffs, and fix 4 realistic Chapter 9 bugs in <code>incident-buggy.mjs</code> — truthy memo + <code>Int32</code> overflow, forward 0/1 knapsack + swapped Coin Change II loops, missing cooldown state + stale 2-row <code>cur[0]</code>, and bad greedy keys + "Did you mean" user-enumeration leak — then document each in <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing (~25–35 min)</span><span class="lz-v">Implement 4 independent brute-force/DP referees plus custom edge cases in <code>bench.mjs</code>, pass 200 seeded differential trials, run 4 real benchmarks (naive vs memo vs BigInt, greedy coin scan + LIS, LCS memo key storage, regex backtracking vs DP), and complete <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the hardest ideas:</strong> picture <em>1D DP</em> as keeping a row of sticky notes on your desk so you never re-count <code>1+1+…+1</code> from scratch — each evening's note only reads yesterday's and the day before. Picture <em>2D DP</em> as an Excel spreadsheet where every cell holds the same formula pointing to its top, left, or diagonal neighbor, and filling order simply means visiting every cell's inputs before the cell itself. Picture <em>state design</em> as a video-game save file: store the smallest summary of the past that the future actually needs (too little breaks the rules like missing cooldown; too much never repeats). Picture <em>greedy vs DP</em> as a canteen cashier: taking the largest bill first works for canonical Vietnamese currency (<code>1, 2, 5 × 10^k</code>), yet fails on custom tokens like <code>[1, 4, 6]</code> for <code>8</code> — so never trust greedy without an exchange/stays-ahead proof and a randomized check against brute force.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can state the 4 DP questions aloud (<strong>State · Transition · Base case · Order + Answer</strong>) before writing code and translate recursion into memoization, bottom-up tabulation, rolling variables, and solution traceback.</li>
  <li>I can pick the right state family (prefix, ending-here, remaining amount, two strings, 0/1 knapsack, interval, grid, state machine) and prevent silent DP bugs (truthy zero checks, 32-bit overflow, loop direction/order flips, missing state dimensions, string memo keys).</li>
  <li>I can distinguish when greedy is provably optimal (exchange argument, greedy stays ahead) from when DP is mandatory, and write a 10-line randomized stress test to catch false greedy rules in seconds.</li>
  <li>I can defend production endpoints against quadratic/exponential abuse (capping LCS at <code>TRAN_O</code>, replacing backtracking regex with DP, and scoping "Did you mean" suggestions to visible members to prevent user enumeration).</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (Session 1: Tasks 1–2; Session 2: Tasks 3–4 until <code>lab9.test.mjs</code> is 12/12; Session 3: Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab9.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, enforced by <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have completed every section of <code>khoi-dau/NOTES.md</code> (<code>## 9A</code>–<code>## 9D</code> and <code>## Benchmark 1</code>–<code>## Benchmark 4</code>) in your own words backed by real test diffs and observed counts.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ and a POSIX shell (macOS/Linux Terminal, or Git Bash / WSL on Windows). Zero third-party packages, no <code>npm install</code>, no network access needed. All starter files use native ES modules (<code>.mjs</code>) and built-in <code>node:test</code> / <code>node:perf_hooks</code>. If you also practice in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 releases require <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below inside an empty working directory to generate <code>khoi-dau/</code> with all 6 starter files in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab9.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 9: Dynamic Programming &amp; Greedy)
// Run tests: node --test --test-reporter=spec lab9.test.mjs
// Before coding each DP function, answer the 4 questions aloud:
//   1) State      2) Transition      3) Base case      4) Order + Answer

// --- Task 1: From Recursion to Rolling Variables &amp; Core 1D DP (Lessons 9.1 &amp; 9.2) ---

export function countUpgradePlans(n) {
  // TODO: Climbing Stairs (LC 70) — each step upgrades 1 or 2 tiers; return exact BigInt ways for n &gt;= 0
  // Guard: throw RangeError if !Number.isInteger(n) || n &lt; 0
  // Base cases: n === 0 -&gt; 1n, n === 1 -&gt; 1n
  // Use O(n) time and O(1) space with two rolling BigInt variables (prev2, prev1)
  // Why BigInt? Java 32-bit int overflows at n = 46 and JS Number loses exact integers at fib(79)
  throw new Error('TODO: implement countUpgradePlans');
}

export function minMaintenanceCost(cost) {
  // TODO: Min Cost Climbing Stairs (LC 746) — cost[i] is fee to step ON tier i
  // You may start at tier 0 or tier 1 for free; top is immediately past the last tier (index n)
  // State: best(i) = min cost spent to stand on tier i (before paying cost[i])
  // Return min cost to reach top in O(n) time, O(1) space (return 0 if cost.length &lt;= 1)
  throw new Error('TODO: implement minMaintenanceCost');
}

export function maxShiftEarnings(payouts, circular = false) {
  // TODO: House Robber I (LC 198, circular = false) &amp; House Robber II (LC 213, circular = true)
  // No two adjacent shifts may be taken (when circular = true, index 0 and n - 1 are also adjacent)
  // Return { maxTotal, pickedIndices } where pickedIndices is ascending and sums to maxTotal
  // Edge cases: empty -&gt; { maxTotal: 0, pickedIndices: [] }; single shift [v] -&gt; { maxTotal: v, pickedIndices: [0] }
  // For straight line: build dp[] table and walk backwards to reconstruct pickedIndices
  // For circular (n &gt;= 2): run straight line on [0..n-2] and [1..n-1] (shift indices by +1 on slice B), return better
  throw new Error('TODO: implement maxShiftEarnings');
}

export function minQuotaBundles(bundleSizes, target) {
  // TODO: Coin Change (LC 322) — unlimited copies of each positive bundle size
  // Return fewest bundles summing to exact target, or -1 if impossible (target === 0 -&gt; 0)
  // Use safe sentinel (target + 1), NEVER Infinity/MAX_VALUE arithmetic that risks overflow in 32-bit languages
  throw new Error('TODO: implement minQuotaBundles');
}

export function countPaymentPlans(coins, amount, ordered = false) {
  // TODO: Coin Change II (LC 518, ordered = false) &amp; Combination Sum IV (LC 377, ordered = true)
  // State: dp[a] = number of ways to make amount a; base case dp[0] = 1
  // ordered = false (unordered combinations: 2+3 === 3+2) -&gt; coins in OUTER loop, amount in INNER loop
  // ordered = true  (ordered sequences: 2+3 !== 3+2)    -&gt; amount in OUTER loop, coins in INNER loop
  throw new Error('TODO: implement countPaymentPlans');
}

// --- Task 2: Prefix, Ending-Here, LIS O(n log n) &amp; State-Machine 1D DP (Lessons 9.2, 9.4 &amp; 9.6) ---

export function countDecodeMessages(digits) {
  // TODO: Decode Ways (LC 91) — '1'..'26' map to A..Z
  // State: dp[i] = ways to decode prefix digits[0..i); dp[0] = 1 (empty string -&gt; 0)
  // Rules: single digit valid iff '1'..'9' (never '0'); two digits valid iff 10..26 (never '06')
  // Use O(n) time and O(1) rolling space (prev2, prev1)
  throw new Error('TODO: implement countDecodeMessages');
}

export function segmentLogQuery(str, dict) {
  // TODO: Word Break with reconstruction (LC 139) — dict words may be reused unlimited times
  // Build a Set from dict and track maxWordLen so inner loop checks only j &gt;= i - maxWordLen
  // Keep dp[i] (boolean) and prev[i] (start index j of last word, -1 if none), dp[0] = true
  // Return { ok: true, words } where words.join('') === str and every word is in dict, or { ok: false, words: [] }
  throw new Error('TODO: implement segmentLogQuery');
}

export function longestMetricTrend(nums) {
  // TODO: Longest Increasing Subsequence O(n log n) with reconstruction (LC 300)
  // Strictly increasing (nums[a] &lt; nums[b]). Empty input -&gt; { length: 0, sequence: [] }
  // Reuse Chapter 4's binary search template firstTrue(0, tails.length, (i) =&gt; tails[i] &gt;= x)
  // Remember Lesson 9.2 trap: tails[] itself is NOT a valid subsequence!
  // Track tailIdx[lenPos] (original index of tail) and parent[i] (previous index in subsequence), then walk back
  // Return { length, sequence }
  throw new Error('TODO: implement longestMetricTrend');
}

export function maxAmplifierProduct(nums) {
  // TODO: Maximum Product Subarray (LC 152) — two-state Kadane
  // State: hi = max product ending at i, lo = min (most negative) product ending at i
  // Base case: hi = lo = best = nums[0] (NEVER init best = 0; single negative [-3] must return -3)
  // Compute nextHi and nextLo from yesterday's hi, lo BEFORE overwriting hi!
  throw new Error('TODO: implement maxAmplifierProduct');
}

export function maxCooldownProfit(prices) {
  // TODO: Best Time to Buy and Sell Stock with Cooldown (LC 309) — 3-state machine DP
  // States at end of day d:
  //   hold: holding 1 unit    | sold: sold today (must rest tomorrow)    | rest: free and allowed to buy tomorrow
  // Base before day 0: hold = -Infinity, sold = -Infinity, rest = 0 (empty prices -&gt; 0)
  // Update all 3 simultaneously from yesterday's values; return Math.max(sold, rest)
  throw new Error('TODO: implement maxCooldownProfit');
}

// --- Task 3: 2D DP Tables — Grids, Two Strings, 0/1 Knapsack &amp; Intervals (Lessons 9.3, 9.4 &amp; 9.6) ---

export function countGridRoutes(grid) {
  // TODO: Unique Paths II (LC 62 / LC 63) — 0 = open cell, 1 = obstacle; move only right or down
  // Use a single rolling row of length C (O(C) space): init row[0] = 1 (if grid[0][0] === 0)
  // For each cell (r, c): if grid[r][c] === 1 set row[c] = 0; else if (c &gt; 0) row[c] += row[c - 1]
  // Edge cases: empty grid or blocked start/end -&gt; 0
  throw new Error('TODO: implement countGridRoutes');
}

export function diffLineMatch(linesA, linesB) {
  // TODO: Longest Common Subsequence with traceback (LC 1143, mirrors desktop/src/main/agent/diff.ts)
  // Guard: if (linesA.length * linesB.length &gt; 4_000_000) throw RangeError (TRAN_O cap from cuongthai.com!)
  // Table size (n + 1) x (m + 1); row i corresponds to linesA[i - 1], col j to linesB[j - 1]
  // Walk back from (n, m) to reconstruct one valid longest common subsequence array
  // Return { length, common }
  throw new Error('TODO: implement diffLineMatch');
}

export function computeEditScript(a, b) {
  // TODO: Edit Distance / Levenshtein with traceback (LC 72, mirrors src/services/work/jql.ts)
  // Table size (n + 1) x (m + 1); base cases dp[i][0] = i, dp[0][j] = j
  // Walk back from (n, m) to build minimal edit script ops (excluding keeps):
  //   - { op: 'replace', from: a[i - 1], to: b[j - 1], index: i - 1 }
  //   - { op: 'delete', char: a[i - 1], index: i - 1 }
  //   - { op: 'insert', char: b[j - 1], index: i }
  // Return { distance, ops } (ops ordered from left to right; ops.length === distance)
  throw new Error('TODO: implement computeEditScript');
}

export function packSprintKnapsack(items, capacity) {
  // TODO: 0/1 Knapsack with item reconstruction (Lesson 9.3)
  // items: array of { id, weight, value } (weight &gt; 0, value &gt;= 0); each item used at most once
  // Build full (n + 1) x (capacity + 1) table so we can walk backwards to recover pickedIds (in input order)
  // Return { maxValue, totalWeight, pickedIds }
  throw new Error('TODO: implement packSprintKnapsack');
}

export function largestOpenSquare(matrix) {
  // TODO: Maximal Square (LC 221) — "ending here" state on a 2D grid (Lesson 9.4)
  // matrix is R x C of '0'/'1' (or 0/1)
  // State: dp[r][c] = side length of largest all-'1' square whose BOTTOM-RIGHT corner is (r - 1, c - 1)
  // Transition: if cell is '1', 1 + Math.min(top, left, diag); track maxSide across ALL cells
  // Return area = maxSide * maxSide (empty matrix -&gt; 0)
  throw new Error('TODO: implement largestOpenSquare');
}

export function longestPalindromicSubseq(s) {
  // TODO: Longest Palindromic Subsequence (LC 516) — Interval DP (Lesson 9.6 &amp; Lesson 9.3 order)
  // State: dp[i][j] = LPS length in s[i..j]; base dp[i][i] = 1
  // Transition: if s[i] === s[j] -&gt; dp[i + 1][j - 1] + 2; else Math.max(dp[i + 1][j], dp[i][j - 1])
  // Order: each cell reads row (i + 1) and col (j - 1), so loop i from n - 1 DOWN to 0, j from i + 1 UP to n - 1
  // Return dp[0][n - 1] (empty string -&gt; 0)
  throw new Error('TODO: implement longestPalindromicSubseq');
}

// --- Task 4: Greedy Algorithms &amp; Anti-ReDoS Regex DP (Lessons 9.5 &amp; 9.6) ---

export function planLabHops(jumps) {
  // TODO: Jump Game I (LC 55) &amp; Jump Game II (LC 45) — greedy stays ahead (Lesson 9.5)
  // Empty or length 1 -&gt; { reachable: true, minJumps: 0 }
  // Track far (farthest index reachable overall), levelEnd (end of current jump layer), and minJumps
  // Loop i from 0 to n - 2 (NEVER n - 1, or you count an extra jump after arriving!)
  // If i &gt; far -&gt; unreachable: return { reachable: false, minJumps: -1 }
  // Update far = Math.max(far, i + jumps[i]); when i === levelEnd, increment minJumps and set levelEnd = far
  // After loop, verify far &gt;= n - 1; return { reachable: true, minJumps } or { reachable: false, minJumps: -1 }
  throw new Error('TODO: implement planLabHops');
}

export function findCircuitStart(gas, cost) {
  // TODO: Gas Station (LC 134) — single-pass O(n) time, O(1) space (Lesson 9.5)
  // Track total = sum(gas[i] - cost[i]), tank = running fuel since candidate start, start = 0
  // Whenever tank &lt; 0, reset start = i + 1 and tank = 0
  // Return total &gt;= 0 ? start : -1 (NEVER forget total &gt;= 0!)
  throw new Error('TODO: implement findCircuitStart');
}

export function scheduleMaxLabSessions(intervals) {
  // TODO: Non-overlapping Intervals (LC 435) — greedy exchange argument (Lesson 9.5)
  // intervals: array of [start, end) (touching endpoints e.g. [1,2] and [2,3] do NOT overlap)
  // Do NOT mutate caller's array: copy and sort by END time ascending (safe comparator, no overflow)
  // Keep each interval whose start &gt;= lastEnd; return { kept, removedCount }
  throw new Error('TODO: implement scheduleMaxLabSessions');
}

export function matchSimpleRegex(str, pattern) {
  // TODO: Regular Expression Matching (LC 10) — O(n * m) 2D DP immune to ReDoS (Lesson 9.6)
  // Supports literal chars, '.' (any single char), and 'x*' (zero or more of preceding char x)
  // State: dp[i][j] = whether str[0..i) matches pattern[0..j)
  // Base cases: dp[0][0] = true; for j = 2..m: if pattern[j - 1] === '*', dp[0][j] = dp[0][j - 2]
  // Transition:
  //   - if pattern[j - 1] === '*': zero copies dp[i][j - 2] OR (charMatches(str[i-1], pattern[j-2]) &amp;&amp; dp[i - 1][j])
  //   - else: charMatches(str[i - 1], pattern[j - 1]) &amp;&amp; dp[i - 1][j - 1]
  // Return dp[n][m]
  throw new Error('TODO: implement matchSimpleRegex');
}
EOF
cat &gt; khoi-dau/lab9.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countUpgradePlans,
  minMaintenanceCost,
  maxShiftEarnings,
  minQuotaBundles,
  countPaymentPlans,
  countDecodeMessages,
  segmentLogQuery,
  longestMetricTrend,
  maxAmplifierProduct,
  maxCooldownProfit,
  countGridRoutes,
  diffLineMatch,
  computeEditScript,
  packSprintKnapsack,
  largestOpenSquare,
  longestPalindromicSubseq,
  planLabHops,
  findCircuitStart,
  scheduleMaxLabSessions,
  matchSimpleRegex,
} from './lab9.mjs';

function applyEditOps(a, ops) {
  const chars = a.split('');
  let offset = 0;
  for (const step of ops) {
    if (step.op === 'replace') {
      assert.equal(chars[step.index + offset], step.from);
      chars[step.index + offset] = step.to;
    } else if (step.op === 'delete') {
      assert.equal(chars[step.index + offset], step.char);
      chars.splice(step.index + offset, 1);
      offset--;
    } else if (step.op === 'insert') {
      chars.splice(step.index + offset, 0, step.char);
      offset++;
    } else {
      assert.fail('Unknown edit op: ' + step.op);
    }
  }
  return chars.join('');
}

function isSubsequence(sub, full) {
  let k = 0;
  for (let i = 0; i &lt; full.length &amp;&amp; k &lt; sub.length; i++) {
    if (full[i] === sub[k]) k++;
  }
  return k === sub.length;
}

// --- Task 1 tests ---

test('Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost', () =&gt; {
  assert.equal(countUpgradePlans(0), 1n);
  assert.equal(countUpgradePlans(1), 1n);
  assert.equal(countUpgradePlans(5), 8n);
  assert.equal(countUpgradePlans(45), 1836311903n);
  assert.equal(countUpgradePlans(46), 2971215073n);
  assert.equal(countUpgradePlans(80), 37889062373143906n);
  assert.throws(() =&gt; countUpgradePlans(-1), RangeError);
  assert.throws(() =&gt; countUpgradePlans(3.5), RangeError);

  assert.equal(minMaintenanceCost([]), 0);
  assert.equal(minMaintenanceCost([10]), 0);
  assert.equal(minMaintenanceCost([10, 15, 20]), 15);
  assert.equal(minMaintenanceCost([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]), 6);
});

test('Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback)', () =&gt; {
  assert.deepEqual(maxShiftEarnings([]), { maxTotal: 0, pickedIndices: [] });
  assert.deepEqual(maxShiftEarnings([42], true), { maxTotal: 42, pickedIndices: [0] });

  const line = maxShiftEarnings([2, 7, 9, 3, 1, 5, 8], false);
  assert.equal(line.maxTotal, 20);
  assert.equal(line.pickedIndices.reduce((s, idx) =&gt; s + [2, 7, 9, 3, 1, 5, 8][idx], 0), 20);
  for (let i = 1; i &lt; line.pickedIndices.length; i++) {
    assert.ok(line.pickedIndices[i] - line.pickedIndices[i - 1] &gt;= 2);
  }

  const ring1 = maxShiftEarnings([5, 1, 1, 5], true);
  assert.equal(ring1.maxTotal, 6);
  assert.equal(ring1.pickedIndices.reduce((s, idx) =&gt; s + [5, 1, 1, 5][idx], 0), 6);
  assert.ok(!(ring1.pickedIndices.includes(0) &amp;&amp; ring1.pickedIndices.includes(3)));

  const ring2 = maxShiftEarnings([200, 3, 140, 20, 10], true);
  assert.equal(ring2.maxTotal, 340);
  assert.deepEqual(ring2.pickedIndices, [0, 2]);
});

test('Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order)', () =&gt; {
  assert.equal(minQuotaBundles([1, 2, 5], 0), 0);
  assert.equal(minQuotaBundles([1, 2, 5], 11), 3);
  assert.equal(minQuotaBundles([1, 4, 6], 8), 2);
  assert.equal(minQuotaBundles([4, 6], 5), -1);

  assert.equal(countPaymentPlans([7], 0, false), 1);
  assert.equal(countPaymentPlans([7], 0, true), 1);
  assert.equal(countPaymentPlans([2, 3, 5], 8, false), 3);
  assert.equal(countPaymentPlans([2, 3, 5], 8, true), 6);
  assert.equal(countPaymentPlans([1, 2, 4], 6, false), 6);
  assert.equal(countPaymentPlans([1, 2, 4], 6, true), 18);
});

// --- Task 2 tests ---

test('Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction)', () =&gt; {
  assert.equal(countDecodeMessages(''), 0);
  assert.equal(countDecodeMessages('0'), 0);
  assert.equal(countDecodeMessages('06'), 0);
  assert.equal(countDecodeMessages('100'), 0);
  assert.equal(countDecodeMessages('226'), 3);
  assert.equal(countDecodeMessages('11106'), 2);
  assert.equal(countDecodeMessages('1111111111'), 89);

  const okRes = segmentLogQuery('labflowiotgateway', ['lab', 'flow', 'iot', 'gate', 'way', 'gateway']);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.words.join(''), 'labflowiotgateway');
  for (const w of okRes.words) {
    assert.ok(['lab', 'flow', 'iot', 'gate', 'way', 'gateway'].includes(w));
  }
  assert.deepEqual(segmentLogQuery('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), { ok: false, words: [] });
  assert.deepEqual(segmentLogQuery('a'.repeat(35) + 'b', ['a', 'aa', 'aaa']), { ok: false, words: [] });
});

test('Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence)', () =&gt; {
  assert.deepEqual(longestMetricTrend([]), { length: 0, sequence: [] });
  assert.deepEqual(longestMetricTrend([7, 7, 7]), { length: 1, sequence: [7] });

  const input = [2, 6, 3, 7, 1, 8, 4];
  const res = longestMetricTrend(input);
  assert.equal(res.length, 4);
  assert.equal(res.sequence.length, 4);
  for (let i = 1; i &lt; res.sequence.length; i++) {
    assert.ok(res.sequence[i] &gt; res.sequence[i - 1]);
  }
  assert.equal(isSubsequence(res.sequence, input), true);

  const input2 = [10, 9, 2, 5, 3, 7, 101, 18];
  const res2 = longestMetricTrend(input2);
  assert.equal(res2.length, 4);
  assert.equal(isSubsequence(res2.sequence, input2), true);
});

test('Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state)', () =&gt; {
  assert.equal(maxAmplifierProduct([-3]), -3);
  assert.equal(maxAmplifierProduct([-2, 0, -1]), 0);
  assert.equal(maxAmplifierProduct([-2, 3, -4]), 24);
  assert.equal(maxAmplifierProduct([2, 3, -2, 4]), 6);

  assert.equal(maxCooldownProfit([]), 0);
  assert.equal(maxCooldownProfit([5]), 0);
  assert.equal(maxCooldownProfit([5, 4, 3, 2, 1]), 0);
  assert.equal(maxCooldownProfit([2, 5, 7, 1, 6]), 8);
  assert.equal(maxCooldownProfit([1, 2, 4, 2, 5, 7, 2, 4, 9, 0]), 11);
});

// --- Task 3 tests ---

test('Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard)', () =&gt; {
  assert.equal(countGridRoutes([[0, 0, 0], [0, 1, 0], [0, 0, 0]]), 2);
  assert.equal(countGridRoutes([[1]]), 0);
  assert.equal(countGridRoutes([[0, 1, 0], [0, 0, 0]]), 1);
  assert.equal(countGridRoutes([[0, 0], [0, 1]]), 0);

  const linesA = ['import app', 'const port = 3000', 'app.use(cors)', 'app.use(auth)', 'app.listen(port)'];
  const linesB = ['import app', 'const port = 8080', 'app.use(cors)', 'app.use(helmet)', 'app.use(auth)', 'app.listen(port)'];
  const diff = diffLineMatch(linesA, linesB);
  assert.equal(diff.length, 4);
  assert.deepEqual(diff.common, ['import app', 'app.use(cors)', 'app.use(auth)', 'app.listen(port)']);
  assert.deepEqual(diffLineMatch(['a', 'b', 'c'], ['x', 'y', 'z']), { length: 0, common: [] });
  assert.throws(() =&gt; diffLineMatch(new Array(2001).fill('a'), new Array(2001).fill('a')), RangeError);
});

test('Task 3.2: computeEditScript (Levenshtein + valid ops traceback)', () =&gt; {
  const r1 = computeEditScript('horse', 'ros');
  assert.equal(r1.distance, 3);
  assert.equal(r1.ops.length, 3);
  assert.equal(applyEditOps('horse', r1.ops), 'ros');

  const r2 = computeEditScript('', 'abc');
  assert.equal(r2.distance, 3);
  assert.equal(applyEditOps('', r2.ops), 'abc');

  const r3 = computeEditScript('intention', 'execution');
  assert.equal(r3.distance, 5);
  assert.equal(r3.ops.length, 5);
  assert.equal(applyEditOps('intention', r3.ops), 'execution');

  const r4 = computeEditScript('abc', 'xyz');
  assert.equal(r4.distance, 3);
  assert.equal(applyEditOps('abc', r4.ops), 'xyz');
});

test('Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq', () =&gt; {
  const items = [
    { id: 'T1', weight: 1, value: 1 },
    { id: 'T2', weight: 3, value: 4 },
    { id: 'T3', weight: 4, value: 5 },
    { id: 'T4', weight: 5, value: 7 },
  ];
  const knap = packSprintKnapsack(items, 7);
  assert.equal(knap.maxValue, 9);
  assert.equal(knap.totalWeight, 7);
  assert.deepEqual(knap.pickedIds, ['T2', 'T3']);

  const floor = [
    ['1', '0', '1', '0', '0'],
    ['1', '0', '1', '1', '1'],
    ['1', '1', '1', '1', '1'],
    ['1', '0', '0', '1', '0'],
  ];
  assert.equal(largestOpenSquare(floor), 4);
  assert.equal(largestOpenSquare([['1', '1', '1'], ['1', '1', '1'], ['1', '1', '1']]), 9);
  assert.equal(largestOpenSquare([['0', '0'], ['0', '0']]), 0);

  assert.equal(longestPalindromicSubseq(''), 0);
  assert.equal(longestPalindromicSubseq('x'), 1);
  assert.equal(longestPalindromicSubseq('agbcba'), 5);
  assert.equal(longestPalindromicSubseq('abcdef'), 1);
  assert.equal(longestPalindromicSubseq('cbbd'), 2);
});

// --- Task 4 tests ---

test('Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary)', () =&gt; {
  assert.deepEqual(planLabHops([0]), { reachable: true, minJumps: 0 });
  assert.deepEqual(planLabHops([2, 3, 1, 1, 4]), { reachable: true, minJumps: 2 });
  assert.deepEqual(planLabHops([1, 3, 0, 0, 2, 0, 1]), { reachable: true, minJumps: 3 });
  assert.deepEqual(planLabHops([3, 2, 1, 0, 4]), { reachable: false, minJumps: -1 });
  assert.deepEqual(planLabHops([0, 2, 3]), { reachable: false, minJumps: -1 });
});

test('Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort)', () =&gt; {
  assert.equal(findCircuitStart([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]), 4);
  assert.equal(findCircuitStart([1, 2, 3], [2, 3, 2]), -1);
  assert.equal(findCircuitStart([4], [4]), 0);

  const raw = [[1, 12], [2, 4], [5, 7], [8, 10]];
  const copyBefore = JSON.stringify(raw);
  const s1 = scheduleMaxLabSessions(raw);
  assert.equal(JSON.stringify(raw), copyBefore);
  assert.equal(s1.kept.length, 3);
  assert.equal(s1.removedCount, 1);

  const s2 = scheduleMaxLabSessions([[1, 5], [4, 7], [6, 10]]);
  assert.equal(s2.kept.length, 2);
  assert.equal(s2.removedCount, 1);

  const s3 = scheduleMaxLabSessions([[1, 2], [2, 3], [3, 4], [1, 3]]);
  assert.equal(s3.kept.length, 3);
  assert.equal(s3.removedCount, 1);
});

test('Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS)', () =&gt; {
  assert.equal(matchSimpleRegex('abbb', 'ab*'), true);
  assert.equal(matchSimpleRegex('ac', 'a.c'), false);
  assert.equal(matchSimpleRegex('', 'x*y*'), true);
  assert.equal(matchSimpleRegex('mississippi', 'mis*is*p*.'), false);
  assert.equal(matchSimpleRegex('aab', 'c*a*b'), true);
  assert.equal(matchSimpleRegex('b'.repeat(28) + 'z', 'b*b*b*b*b*b*c'), false);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 broken Chapter 9 production modules for Task 5
// Reproduce failures with: node --test --test-reporter=spec incident.test.mjs

// --- Incident 9A: Truthy memo cache + 32-bit sentinel overflow ---

export function countStrideWaysBuggy(n) {
  const memo = {};
  let calls = 0;
  function dfs(k) {
    calls++;
    if (k === 0) return 1;
    if (k &lt; 0) return 0;
    if (memo[k]) return memo[k];
    const ans = dfs(k - 3) + dfs(k - 6);
    memo[k] = ans;
    return ans;
  }
  return { ways: dfs(n), calls };
}

export function minCentsInt32Buggy(coins, amount) {
  const INT32_MAX = 2147483647;
  const dp = new Int32Array(amount + 1);
  dp.fill(INT32_MAX);
  dp[0] = 0;
  for (let a = 1; a &lt;= amount; a++) {
    for (const c of coins) {
      if (a &gt;= c) {
        const cand = (dp[a - c] + 1) | 0;
        if (cand &lt; dp[a]) dp[a] = cand;
      }
    }
  }
  return dp[amount] === INT32_MAX ? -1 : dp[amount];
}

// --- Incident 9B: Wrong loop direction &amp; wrong loop order ---

export function canSplitWorkloadBuggy(weights) {
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum % 2 !== 0) return false;
  const half = sum / 2;
  const dp = new Uint8Array(half + 1);
  dp[0] = 1;
  for (const w of weights) {
    for (let s = w; s &lt;= half; s++) {
      if (dp[s - w]) dp[s] = 1;
    }
  }
  return dp[half] === 1;
}

export function countComboBundlesBuggy(coins, amount) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (let a = 1; a &lt;= amount; a++) {
    for (const c of coins) {
      if (a &gt;= c) dp[a] += dp[a - c];
    }
  }
  return dp[amount];
}

// --- Incident 9C: Missing cooldown state &amp; stale rolling-row column 0 ---

export function stockCooldownBuggy(prices) {
  if (prices.length === 0) return 0;
  let hold = -Infinity;
  let free = 0;
  for (const p of prices) {
    const nextHold = Math.max(hold, free - p);
    const nextFree = Math.max(free, hold + p);
    hold = nextHold;
    free = nextFree;
  }
  return free;
}

export function editDistanceTwoRowBuggy(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let j = 0; j &lt;= m; j++) prev[j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1];
      } else {
        cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

// --- Incident 9D: Broken greedy rules &amp; "Did you mean" user-enumeration leak ---

export function scheduleSessionsByStartBuggy(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals.slice().sort((a, b) =&gt; a[0] - b[0]);
  const kept = [sorted[0]];
  let lastEnd = sorted[0][1];
  for (let i = 1; i &lt; sorted.length; i++) {
    if (sorted[i][0] &gt;= lastEnd) {
      kept.push(sorted[i]);
      lastEnd = sorted[i][1];
    }
  }
  return kept;
}

export function findStartNoTotalBuggy(gas, cost) {
  let tank = 0;
  let start = 0;
  for (let i = 0; i &lt; gas.length; i++) {
    tank += gas[i] - cost[i];
    if (tank &lt; 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return start &lt; gas.length ? start : -1;
}

function osaDistance(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 0; i &lt;= n; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= m; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i &gt; 1 &amp;&amp; j &gt; 1 &amp;&amp; a[i - 1] === b[j - 2] &amp;&amp; a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[n][m];
}

export function suggestAssigneeBuggy(query, allAccounts, projectMembers) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  let bestName = null;
  let bestDist = Infinity;
  for (const name of allAccounts) {
    const low = name.toLowerCase();
    if (low.startsWith(q)) return name;
    const d = osaDistance(q, low);
    if (d &lt;= 2 &amp;&amp; d &lt; bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  return bestName;
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countStrideWaysBuggy,
  minCentsInt32Buggy,
  canSplitWorkloadBuggy,
  countComboBundlesBuggy,
  stockCooldownBuggy,
  editDistanceTwoRowBuggy,
  scheduleSessionsByStartBuggy,
  findStartNoTotalBuggy,
  suggestAssigneeBuggy,
} from './incident-buggy.mjs';

test('Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative', () =&gt; {
  const res = countStrideWaysBuggy(61);
  assert.equal(res.ways, 0);
  assert.ok(res.calls &lt;= 60, 'Expected linear memoized calls (&lt;= 60), got ' + res.calls);
  assert.equal(countStrideWaysBuggy(12).ways, 5);

  assert.equal(minCentsInt32Buggy([4, 6], 5), -1);
  assert.equal(minCentsInt32Buggy([1, 4, 6], 8), 2);
});

test('Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences', () =&gt; {
  assert.equal(canSplitWorkloadBuggy([2, 4, 10]), false);
  assert.equal(canSplitWorkloadBuggy([3, 3, 6]), true);

  assert.equal(countComboBundlesBuggy([2, 3, 5], 8), 3);
  assert.equal(countComboBundlesBuggy([1, 2, 4], 6), 6);
});

test('Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i', () =&gt; {
  assert.equal(stockCooldownBuggy([2, 5, 7, 1, 6]), 8);
  assert.equal(stockCooldownBuggy([5, 4, 3, 2, 1]), 0);

  assert.equal(editDistanceTwoRowBuggy('abcdef', 'x'), 6);
  assert.equal(editDistanceTwoRowBuggy('horse', 'ros'), 3);
  assert.equal(editDistanceTwoRowBuggy('cat', 'dog'), 3);
});

test('Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak', () =&gt; {
  const kept = scheduleSessionsByStartBuggy([[1, 12], [2, 4], [5, 7], [8, 10]]);
  assert.equal(kept.length, 3);
  assert.equal(findStartNoTotalBuggy([1, 2, 3], [2, 3, 2]), -1);
  assert.equal(findStartNoTotalBuggy([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]), 4);

  const allAccounts = ['cuong_se', 'lan_qa', 'sec_admin', 'ops_minh'];
  const projectMembers = ['cuong_se', 'lan_qa'];
  assert.equal(suggestAssigneeBuggy('sec_admn', allAccounts, projectMembers), null);
  assert.equal(suggestAssigneeBuggy('cuog_se', allAccounts, projectMembers), 'cuong_se');
  assert.equal(suggestAssigneeBuggy('tip', ['type', 'status'], ['type', 'status']), null);
  assert.equal(suggestAssigneeBuggy('stauts', ['type', 'status'], ['type', 'status']), 'status');
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential Testing (200 seeded trials) + 4 Real Benchmarks (Task 6)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  countUpgradePlans,
  maxShiftEarnings,
  minQuotaBundles,
  longestMetricTrend,
  packSprintKnapsack,
  planLabHops,
  scheduleMaxLabSessions,
  matchSimpleRegex,
  longestPalindromicSubseq,
} from './lab9.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Part A: Implement 4 independent brute-force / DP referees (Task 6) ---

function refRobCircularBrute(nums) {
  // TODO: brute-force all 2^n subsets (n &lt;= 10), reject any subset where two picked indices are adjacent
  // (including index 0 and n - 1 when n &gt;= 2), return max total payout
  throw new Error('TODO: implement refRobCircularBrute');
}

function refKnapsackBrute(items, capacity) {
  // TODO: brute-force all 2^n subsets (n &lt;= 10), keep subsets with totalWeight &lt;= capacity, return maxValue
  throw new Error('TODO: implement refKnapsackBrute');
}

function refJumpDp(jumps) {
  // TODO: O(n^2) DP reference for Jump Game I &amp; II (n &lt;= 12)
  // dp[i] = min jumps from index i to n - 1 (Infinity if unreachable); dp[n - 1] = 0; fill right-to-left
  // Return { reachable: Number.isFinite(dp[0]), minJumps: Number.isFinite(dp[0]) ? dp[0] : -1 }
  throw new Error('TODO: implement refJumpDp');
}

function refIntervalBrute(intervals) {
  // TODO: brute-force all 2^n subsets (n &lt;= 10), check if no two intervals in subset overlap
  // (after sorting chosen subset by start, prev[1] &lt;= cur[0]), return max number of kept intervals
  throw new Error('TODO: implement refIntervalBrute');
}

// --- Part B: Add at least 2 custom edge cases of your own (Task 6) ---
// Each entry: { name: string, run: () =&gt; void }
const CUSTOM_EDGE_CASES = [
  // TODO: add &gt;= 2 edge cases (e.g., circular 1-element rob, non-canonical coins, single-char LPS, etc.)
];

// --- Differential runner (200 seeded trials: 50 x 4 algorithms) ---

const rng = makeRng(90210);
let passed = 0;

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rng() * 25));
  const got = maxShiftEarnings(arr, true);
  const exp = refRobCircularBrute(arr);
  assert.equal(got.maxTotal, exp, 'RobCircular mismatch on ' + JSON.stringify(arr));
  let sum = 0;
  for (let i = 0; i &lt; got.pickedIndices.length; i++) {
    sum += arr[got.pickedIndices[i]];
    if (i &gt; 0) assert.ok(got.pickedIndices[i] - got.pickedIndices[i - 1] &gt;= 2);
  }
  if (n &gt;= 2 &amp;&amp; got.pickedIndices.length &gt;= 2) {
    assert.ok(!(got.pickedIndices[0] === 0 &amp;&amp; got.pickedIndices[got.pickedIndices.length - 1] === n - 1));
  }
  assert.equal(sum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const items = Array.from({ length: n }, (_, i) =&gt; ({
    id: 'I' + i,
    weight: 1 + Math.floor(rng() * 8),
    value: 1 + Math.floor(rng() * 20),
  }));
  const cap = 1 + Math.floor(rng() * 18);
  const got = packSprintKnapsack(items, cap);
  const exp = refKnapsackBrute(items, cap);
  assert.equal(got.maxValue, exp, 'Knapsack mismatch cap=' + cap);
  const byId = new Map(items.map((x) =&gt; [x.id, x]));
  let wSum = 0;
  let vSum = 0;
  for (const id of got.pickedIds) {
    wSum += byId.get(id).weight;
    vSum += byId.get(id).value;
  }
  assert.equal(wSum, got.totalWeight);
  assert.ok(wSum &lt;= cap);
  assert.equal(vSum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 12);
  const jumps = Array.from({ length: n }, () =&gt; Math.floor(rng() * 4));
  const got = planLabHops(jumps);
  const exp = refJumpDp(jumps);
  assert.deepEqual(got, exp, 'Jump mismatch on ' + JSON.stringify(jumps));
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const ivs = Array.from({ length: n }, () =&gt; {
    const s = Math.floor(rng() * 12);
    const len = 1 + Math.floor(rng() * 6);
    return [s, s + len];
  });
  const got = scheduleMaxLabSessions(ivs);
  const expMaxKept = refIntervalBrute(ivs);
  assert.equal(got.kept.length, expMaxKept, 'Interval mismatch on ' + JSON.stringify(ivs));
  assert.equal(got.removedCount, n - expMaxKept);
  for (let i = 1; i &lt; got.kept.length; i++) {
    assert.ok(got.kept[i][0] &gt;= got.kept[i - 1][1]);
  }
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 2 entries to CUSTOM_EDGE_CASES in bench.mjs'
);
for (const c of CUSTOM_EDGE_CASES) c.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Climbing Stairs — Naive Recursion vs Memo vs Tabulation vs Rolling O(1) (Lesson 9.1) ---

function climbNaiveCount(n) {
  let calls = 0;
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    return f(k - 1) + f(k - 2);
  }
  return { ways: f(n), calls };
}

function climbMemoCount(n) {
  let calls = 0;
  const memo = new Int32Array(n + 1).fill(-1);
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    if (memo[k] !== -1) return memo[k];
    memo[k] = f(k - 1) + f(k - 2);
    return memo[k];
  }
  return { ways: f(n), calls };
}

function climbTable(n) {
  const dp = new Int32Array(n + 1);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i &lt;= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}

console.log('&#92;n--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---');
for (const n of [10, 20, 30, 36]) {
  const t0 = performance.now();
  const rN = climbNaiveCount(n);
  const msN = (performance.now() - t0).toFixed(2);

  const t1 = performance.now();
  const rM = climbMemoCount(n);
  const msM = (performance.now() - t1).toFixed(3);

  const t2 = performance.now();
  const rT = climbTable(n);
  const msT = (performance.now() - t2).toFixed(3);

  const t3 = performance.now();
  const rB = countUpgradePlans(n);
  const msB = (performance.now() - t3).toFixed(3);

  assert.equal(rN.ways, rM.ways);
  assert.equal(rM.ways, rT);
  assert.equal(BigInt(rT), rB);
  console.log(
    'n=' + String(n).padStart(2) +
    ' | naive: calls=' + String(rN.calls).padStart(8) + ' (' + msN + 'ms)' +
    ' | memo: calls=' + String(rM.calls).padStart(2) + ' (' + msM + 'ms)' +
    ' | table: (' + msT + 'ms) | rollingBigInt=' + rB + ' (' + msB + 'ms)'
  );
}
let fA = 1;
let fB = 1;
for (let i = 2; i &lt;= 80; i++) {
  const next = fA + fB;
  fA = fB;
  fB = next;
}
console.log('Precision check n=80 | JS Number=' + fB + ' | exact BigInt=' + countUpgradePlans(80));

// --- Benchmark 2: Automated Greedy Counterexample Finder (Lesson 9.5) + LIS O(n^2) vs O(n log n) (Lesson 9.2) ---

function greedyCoinCount(coinsDesc, amount) {
  let rem = amount;
  let used = 0;
  for (const c of coinsDesc) {
    const take = Math.floor(rem / c);
    used += take;
    rem -= take * c;
  }
  return rem === 0 ? used : -1;
}

console.log('&#92;n--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---');
const rngCoins = makeRng(2026);
let failSystems = 0;
let firstCe = null;
for (let s = 0; s &lt; 200; s++) {
  const a = 2 + Math.floor(rngCoins() * 11);
  const b = a + 1 + Math.floor(rngCoins() * 14);
  const coins = [1, a, b];
  const coinsDesc = [b, a, 1];
  let broken = false;
  for (let amt = 1; amt &lt;= 60; amt++) {
    const g = greedyCoinCount(coinsDesc, amt);
    const d = minQuotaBundles(coins, amt);
    if (g !== d) {
      broken = true;
      if (!firstCe) firstCe = { coins, amt, greedy: g, dp: d };
      break;
    }
  }
  if (broken) failSystems++;
}
console.log(
  'Non-canonical systems found: ' + failSystems + '/200' +
  ' | first counterexample: coins=' + JSON.stringify(firstCe.coins) +
  ' amount=' + firstCe.amt + ' greedy=' + firstCe.greedy + ' vs dp=' + firstCe.dp
);

function lisQuadratic(nums) {
  const n = nums.length;
  const dp = new Int32Array(n).fill(1);
  let best = 0;
  for (let i = 0; i &lt; n; i++) {
    for (let j = 0; j &lt; i; j++) {
      if (nums[j] &lt; nums[i] &amp;&amp; dp[j] + 1 &gt; dp[i]) dp[i] = dp[j] + 1;
    }
    if (dp[i] &gt; best) best = dp[i];
  }
  return best;
}

console.log('&#92;n--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---');
const rngLis = makeRng(777);
for (const n of [500, 2000, 5000]) {
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rngLis() * 100000));
  const tQ = performance.now();
  const lenQ = lisQuadratic(arr);
  const msQ = (performance.now() - tQ).toFixed(2);

  const tL = performance.now();
  const resL = longestMetricTrend(arr);
  const msL = (performance.now() - tL).toFixed(2);

  assert.equal(lenQ, resL.length);
  console.log('n=' + String(n).padStart(4) + ' lisLen=' + lenQ + ' | O(n^2): ' + msQ + 'ms | O(n log n): ' + msL + 'ms');
}

// --- Benchmark 3: 2D LCS Memo Key Overhead — String Key vs Numeric Map vs Int32Array vs 2-Row Table (Lesson 9.4) ---

function makeDna(len, seed) {
  const r = makeRng(seed);
  const alpha = 'ACGT';
  let out = '';
  for (let i = 0; i &lt; len; i++) out += alpha[Math.floor(r() * 4)];
  return out;
}

function lcsMemoStringKey(a, b) {
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i + ',' + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoNumKey(a, b) {
  const stride = b.length + 1;
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i * stride + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoTypedArray(a, b) {
  const n = a.length;
  const m = b.length;
  const stride = m + 1;
  const memo = new Int32Array((n + 1) * stride).fill(-1);
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const idx = i * stride + j;
    if (memo[idx] !== -1) return memo[idx];
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo[idx] = ans;
    return ans;
  }
  return f(n, m);
}

function lcsTwoRowTable(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

console.log('&#92;n--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---');
const dnaA = makeDna(600, 101);
const dnaB = makeDna(600, 202);
const tS = performance.now();
const ansS = lcsMemoStringKey(dnaA, dnaB);
const msS = (performance.now() - tS).toFixed(2);

const tN = performance.now();
const ansN = lcsMemoNumKey(dnaA, dnaB);
const msN = (performance.now() - tN).toFixed(2);

const tA = performance.now();
const ansA = lcsMemoTypedArray(dnaA, dnaB);
const msA = (performance.now() - tA).toFixed(2);

const tR = performance.now();
const ansR = lcsTwoRowTable(dnaA, dnaB);
const msR = (performance.now() - tR).toFixed(2);

assert.equal(ansS, ansN);
assert.equal(ansN, ansA);
assert.equal(ansA, ansR);
console.log(
  'LCS=' + ansR +
  ' | string-key Map: ' + msS + 'ms' +
  ' | int-key Map: ' + msN + 'ms' +
  ' | flat Int32Array memo: ' + msA + 'ms' +
  ' | 2-row bottom-up: ' + msR + 'ms'
);

// --- Benchmark 4: Regex Backtracking Explosion (ReDoS) vs O(n*m) DP Table (Lesson 9.6) ---

function regexNaiveCount(s, p) {
  let calls = 0;
  function dfs(i, j) {
    calls++;
    if (j === p.length) return i === s.length;
    const firstMatch = i &lt; s.length &amp;&amp; (p[j] === '.' || p[j] === s[i]);
    if (j + 1 &lt; p.length &amp;&amp; p[j + 1] === '*') {
      return dfs(i, j + 2) || (firstMatch &amp;&amp; dfs(i + 1, j));
    }
    return firstMatch &amp;&amp; dfs(i + 1, j + 1);
  }
  return { matched: dfs(0, 0), calls };
}

console.log('&#92;n--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---');
const pat = 'b*b*b*b*b*b*c';
for (const k of [14, 18, 22, 26]) {
  const text = 'b'.repeat(k) + 'z';
  const tNaive = performance.now();
  const rNaive = regexNaiveCount(text, pat);
  const msNaive = (performance.now() - tNaive).toFixed(2);

  const tDp = performance.now();
  const rDp = matchSimpleRegex(text, pat);
  const msDp = (performance.now() - tDp).toFixed(3);

  assert.equal(rNaive.matched, false);
  assert.equal(rDp, false);
  const cells = (text.length + 1) * (pat.length + 1);
  console.log(
    'k=' + k +
    ' | naive-backtrack: calls=' + String(rNaive.calls).padStart(7) + ' (' + msNaive + 'ms)' +
    ' | DP table: cells=' + cells + ' (' + msDp + 'ms)'
  );
}
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 9 Engineering Notes

Fill in every section in your own words after running the failing tests, patching Incidents 9A-9D, and running &#96;node bench.mjs&#96;.

## 9A
- Root cause:
- Fix:

## 9B
- Root cause:
- Fix:

## 9C
- Root cause:
- Fix:

## 9D
- Root cause:
- Fix:

## Benchmark 1
- Observation (naive calls vs memo calls vs rolling BigInt precision at n = 80):

## Benchmark 2
- Observation (greedy coin counterexample rate + LIS O(n^2) vs O(n log n)):

## Benchmark 3
- Observation (same O(n*m) LCS across string-key Map, int-key Map, Int32Array memo, and 2-row table):

## Benchmark 4
- Observation (naive regex backtracking explosion vs O(n*m) DP table, and production ReDoS defenses):
EOF</code></pre>
<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── lab9.mjs            # 20 TODO functions across Tasks 1-4 (1D DP, 2D DP, Interval DP, Greedy, Regex DP)
├── lab9.test.mjs       # 12 unit tests (3 per Task) using built-in node:test
├── incident-buggy.mjs  # 4 realistic broken Chapter 9 modules to diagnose and patch (Task 5)
├── incident.test.mjs   # 4 failing incident tests that prove each root cause (Task 5)
├── bench.mjs           # 4 TODO referees + 200 seeded differential trials + 4 real benchmarks (Task 6)
└── NOTES.md            # Engineering notes template (Incidents 9A-9D &amp; Benchmarks 1-4)</code></pre>
<p><strong>Verify your starter workspace works:</strong> move into <code>khoi-dau/</code> and run <code>lab9.test.mjs</code>. Seeing all 12 tests fail with <code>TODO</code> confirms your Node.js test runner is ready:</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab9.test.mjs</code></pre>
<p>Expected initial output (timings in ms are measured on the author's machine — macOS arm64, Node v26.8.1 — your timings will differ):</p>
<div class="out">✖ Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost (0.931375ms)
✖ Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback) (0.095375ms)
✖ Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order) (0.062083ms)
✖ Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction) (0.078292ms)
✖ Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence) (0.066708ms)
✖ Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state) (0.054916ms)
✖ Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard) (0.0665ms)
✖ Task 3.2: computeEditScript (Levenshtein + valid ops traceback) (0.05475ms)
✖ Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq (0.078625ms)
✖ Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary) (0.101875ms)
✖ Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort) (0.19ms)
✖ Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS) (0.083041ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.155959
…</div>

<h3>🛠 Tasks</h3>
<p>Follow the decision pipeline from Lessons 9.4 and 9.5 before writing code for any function in Tasks 1–4:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Sketch brute force</span><span class="lz-d">Name the choices at the last step. Check if subproblem parameters repeat across branches.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Test greedy first</span><span class="lz-d">If a local rule looks obvious, attack it with small counterexamples. No proof? Stay with DP.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Speak 4 DP sentences</span><span class="lz-d">State (what dp[...] means), Transition, Base case, and Computation order + answer cell.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Code, trace, compress</span><span class="lz-d">Verify edge cases with tests; compress rows/variables only when traceback is not required.</span></div>
</div>

<h4>Task 1 — Core 1D DP: Rolling BigInt, House Robber Traceback, Coin Sentinels &amp; Loop Order</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Lesson 9.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Lesson 9.2</a> build the muscle memory behind every 1D DP question: turning overlapping recursion into an array, compressing to O(1) rolling variables, walking back a DP table to reconstruct choices, picking safe sentinels, and knowing how loop order flips combinations into ordered sequences.</p>
<p><strong>What to implement in <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>countUpgradePlans(n)</code> (<code>LC 70</code>): validate non-negative integer (else throw <code>RangeError</code>), return exact <code>BigInt</code> ways using two rolling variables <code>prev2</code> and <code>prev1</code> so <code>n = 46</code> (32-bit overflow) and <code>n = 80</code> (JS <code>Number</code> precision drift) stay 100% exact.</li>
  <li><code>minMaintenanceCost(cost)</code> (<code>LC 746</code>): state <code>best(i)</code> = minimum cost paid to stand on tier <code>i</code> (before paying <code>cost[i]</code>); base <code>best(0) = best(1) = 0</code>; return <code>best(n)</code> in O(1) space.</li>
  <li><code>maxShiftEarnings(payouts, circular = false)</code> (<code>LC 198</code> &amp; <code>LC 213</code>): build the <code>dp[]</code> array for a straight line and walk backwards (<code>dp[i] === dp[i - 1]</code> → skip <code>i</code>; else take <code>i</code> and jump to <code>i - 2</code>) to return <code>{ maxTotal, pickedIndices }</code>. When <code>circular === true</code> and <code>n &gt;= 2</code>, run the straight helper on <code>[0..n-2]</code> and <code>[1..n-1]</code> (offsetting slice B indices by <code>+1</code>) and return the better result. Handle <code>n === 1</code> explicitly!</li>
  <li><code>minQuotaBundles(bundleSizes, target)</code> (<code>LC 322</code>): initialize <code>dp</code> with sentinel <code>target + 1</code>, set <code>dp[0] = 0</code>, fill <code>a = 1..target</code>, and return <code>dp[target] &gt; target ? -1 : dp[target]</code>.</li>
  <li><code>countPaymentPlans(coins, amount, ordered = false)</code> (<code>LC 518</code> vs <code>LC 377</code>): base <code>dp[0] = 1</code>. Put <code>coins</code> in the OUTER loop when <code>ordered === false</code> (unordered combinations), and put <code>amount</code> in the OUTER loop when <code>ordered === true</code> (ordered sequences).</li>
</ol>
<p><strong>Run Task 1 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 1' lab9.test.mjs</code></pre>
<p>Expected output (ms timings measured on macOS arm64, Node v26.8.1 — your ms values will differ):</p>
<div class="out">✔ Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost (1.112292ms)
✔ Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback) (0.523708ms)
✔ Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order) (0.142ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.18475</div>
<p><strong>Done when:</strong> <code>Task 1.1</code>, <code>Task 1.2</code>, and <code>Task 1.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including exact <code>BigInt</code> at <code>n = 80</code>, valid non-adjacent circular indices, and <code>[2, 3, 5]</code> at <code>amount = 8</code> returning <code>3</code> (unordered) vs <code>6</code> (ordered).</p>

<h4>Task 2 — Prefix DP, O(n log n) LIS Reconstruction, Two-State Kadane &amp; Cooldown State Machine</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Lesson 9.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">Lesson 9.4</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Lesson 9.6</a> show that once a single number cannot capture the past — zero digits in decoding, sign flips in products, or a mandatory post-sale rest day — you must refine the state definition before coding.</p>
<p><strong>What to implement in <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>countDecodeMessages(digits)</code> (<code>LC 91</code>): handle empty string and leading <code>'0'</code> (return <code>0</code>); roll <code>prev2</code> and <code>prev1</code>; single digit valid iff <code>'1'..'9'</code>, two-digit pair valid iff <code>10..26</code>.</li>
  <li><code>segmentLogQuery(str, dict)</code> (<code>LC 139</code>): put <code>dict</code> in a <code>Set</code> and compute <code>maxWordLen</code> so the inner loop bounds <code>j &gt;= Math.max(0, i - maxWordLen)</code>; record <code>prev[i] = j</code> when <code>dp[j] &amp;&amp; wordSet.has(str.slice(j, i))</code>, then reconstruct <code>words</code> backwards.</li>
  <li><code>longestMetricTrend(nums)</code> (<code>LC 300</code>): reuse Chapter 4's exact binary search helper <code>firstTrue(0, tails.length, (k) =&gt; tails[k] &gt;= x)</code>. Remember Lesson 9.2's warning: <code>tails[]</code> itself is NOT a valid subsequence — track <code>tailIdx[pos] = i</code> and <code>parent[i] = tailIdx[pos - 1]</code> (when <code>pos &gt; 0</code>), then walk back from <code>tailIdx[tails.length - 1]</code> to return <code>{ length, sequence }</code>.</li>
  <li><code>maxAmplifierProduct(nums)</code> (<code>LC 152</code>): two-state Kadane tracking <code>hi</code> and <code>lo</code> ending at <code>i</code>, initialized to <code>nums[0]</code> (never <code>0</code>). Compute both <code>nextHi</code> and <code>nextLo</code> from yesterday's <code>hi</code> and <code>lo</code> before updating.</li>
  <li><code>maxCooldownProfit(prices)</code> (<code>LC 309</code>): three named states <code>hold = -Infinity</code>, <code>sold = -Infinity</code>, <code>rest = 0</code>; update all three simultaneously each day (<code>nextHold = max(hold, rest - p)</code>, <code>nextSold = hold + p</code>, <code>nextRest = max(rest, sold)</code>) and return <code>Math.max(sold, rest)</code>.</li>
</ol>
<p><strong>Run Task 2 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 2' lab9.test.mjs</code></pre>
<p>Expected output (ms timings on macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction) (1.378416ms)
✔ Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence) (0.172958ms)
✔ Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state) (0.104875ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.694958</div>
<p><strong>Done when:</strong> <code>Task 2.1</code>, <code>Task 2.2</code>, and <code>Task 2.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including <code>'a'.repeat(35) + 'b'</code> finishing instantly without exponential blowup and <code>longestMetricTrend</code> returning a strictly increasing subsequence of the original array.</p>

<h4>Task 3 — 2D DP Tables: Obstacles, Line Diff (LCS), Edit Scripts, 0/1 Knapsack, Grids &amp; Interval Order</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">Lesson 9.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">Lesson 9.4</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Lesson 9.6</a> power real features in <code>cuongthai.com</code> (<code>diff.ts</code>, <code>collabRules.ts</code>, <code>jql.ts</code>) and account for the bulk of Medium/Hard DP interviews. Notice how each problem uses a distinct table shape, base border, and computation order.</p>
<p><strong>What to implement in <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>countGridRoutes(grid)</code> (<code>LC 62</code> &amp; <code>LC 63</code>): compress the table to one rolling row of length <code>C</code>; initialize <code>row[0] = 1</code> (if start is open) and let the loop zero out obstacle cells <code>grid[r][c] === 1</code> (automatically handling row-0 shadows).</li>
  <li><code>diffLineMatch(linesA, linesB)</code> (<code>LC 1143</code>): enforce the production memory cap from <code>desktop/src/main/agent/diff.ts</code> — throw <code>RangeError</code> if <code>linesA.length * linesB.length &gt; 4_000_000</code>. Build the <code>(n + 1) × (m + 1)</code> table (remembering row <code>i</code> maps to <code>linesA[i - 1]</code>) and walk back from <code>(n, m)</code> to return <code>{ length, common }</code>.</li>
  <li><code>computeEditScript(a, b)</code> (<code>LC 72</code>): initialize borders <code>dp[i][0] = i</code> and <code>dp[0][j] = j</code>; fill <code>1 + min(diag, up, left)</code> on mismatch; walk back from <code>(n, m)</code> to emit minimal non-keep edits (<code>replace</code>, <code>delete</code>, <code>insert</code>) ordered left-to-right so <code>ops.length === distance</code> and applying <code>ops</code> transforms <code>a</code> into <code>b</code>.</li>
  <li><code>packSprintKnapsack(items, capacity)</code> (0/1 Knapsack): fill the full <code>(n + 1) × (capacity + 1)</code> table reading strictly from row <code>i - 1</code>, then walk back from <code>(n, capacity)</code> checking <code>dp[i][c] !== dp[i - 1][c]</code> to return <code>{ maxValue, totalWeight, pickedIds }</code>.</li>
  <li><code>largestOpenSquare(matrix)</code> (<code>LC 221</code> — Lesson 9.4): "ending at <code>(r, c)</code>" state with <code>1 + min(top, left, diag)</code> on <code>'1'</code> cells, tracking <code>maxSide</code> across all cells (in O(C) rolling rows) and returning area <code>maxSide * maxSide</code>.</li>
  <li><code>longestPalindromicSubseq(s)</code> (<code>LC 516</code> — Lesson 9.6): interval DP on <code>s[i..j]</code>; because <code>dp[i][j]</code> reads <code>dp[i + 1][j - 1]</code>, <code>dp[i + 1][j]</code>, and <code>dp[i][j - 1]</code>, loop <code>i</code> from <code>n - 1</code> DOWN to <code>0</code> and <code>j</code> from <code>i + 1</code> UP to <code>n - 1</code>.</li>
</ol>
<p><strong>Run Task 3 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 3' lab9.test.mjs</code></pre>
<p>Expected output (ms timings on macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard) (1.174792ms)
✔ Task 3.2: computeEditScript (Levenshtein + valid ops traceback) (0.232416ms)
✔ Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq (0.221709ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.38075</div>
<p><strong>Done when:</strong> <code>Task 3.1</code>, <code>Task 3.2</code>, and <code>Task 3.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including <code>TRAN_O</code> guard throwing <code>RangeError</code> and <code>applyEditOps</code> transforming <code>'intention'</code> into <code>'execution'</code> in exactly 5 edits.</p>

<h4>Task 4 — Provably Optimal Greedy Algorithms &amp; ReDoS-Proof Regex DP</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Lesson 9.5</a> teaches when O(n) / O(n log n) greedy beats DP — and the exact off-by-one and missing-invariant traps that break it. <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Lesson 9.6</a> closes with Regular Expression Matching (<code>LC 10</code>), showing how replacing backtracking with a DP table eliminates exponential ReDoS.</p>
<p><strong>What to implement in <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>planLabHops(jumps)</code> (<code>LC 55</code> &amp; <code>LC 45</code>): greedy-stays-ahead single pass tracking <code>far</code>, <code>levelEnd</code>, and <code>minJumps</code>. Stop the loop at <code>i &lt; n - 1</code> (never <code>i &lt; n</code>, which counts an extra jump after arriving at index <code>n - 1</code>). Return <code>{ reachable: false, minJumps: -1 }</code> as soon as <code>i &gt; far</code> or if <code>far &lt; n - 1</code> at the end.</li>
  <li><code>findCircuitStart(gas, cost)</code> (<code>LC 134</code>): accumulate both <code>total</code> and <code>tank</code>; whenever <code>tank &lt; 0</code> reset <code>start = i + 1</code> and <code>tank = 0</code>; return <code>total &gt;= 0 ? start : -1</code>.</li>
  <li><code>scheduleMaxLabSessions(intervals)</code> (<code>LC 435</code>): copy input (never mutate caller's array), sort by END time ascending using a safe comparison (<code>a[1] &lt; b[1] ? -1 : ...</code>), greedily keep any session with <code>start &gt;= lastEnd</code> (exchange argument), and return <code>{ kept, removedCount }</code>.</li>
  <li><code>matchSimpleRegex(str, pattern)</code> (<code>LC 10</code>): <code>(n + 1) × (m + 1)</code> DP table where <code>dp[0][0] = 1</code> and <code>dp[0][j] = dp[0][j - 2]</code> whenever <code>pattern[j - 1] === '*'</code>. On <code>'*'</code>, take <code>dp[i][j - 2]</code> (zero copies) OR <code>matches(str[i - 1], pattern[j - 2]) &amp;&amp; dp[i - 1][j]</code> (consume one char and stay on <code>j</code>).</li>
</ol>
<p><strong>Run Task 4 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 4' lab9.test.mjs</code></pre>
<p>Expected output (ms timings on macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary) (0.939125ms)
✔ Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort) (0.18875ms)
✔ Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS) (0.182541ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.023541</div>
<p><strong>Done when:</strong> <code>Task 4.1</code>, <code>Task 4.2</code>, and <code>Task 4.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), and running <code>node --test --test-reporter=spec lab9.test.mjs</code> reports <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Task 5 — Diagnose &amp; Patch 4 Production Incidents (<code>incident-buggy.mjs</code>)</h4>
<p><strong>Why this task matters:</strong> On the job and during OJT bug-fixing tickets, you inherit DP and greedy code that compiles, passes happy-path smoke tests, and fails silently on production edge cases or security boundaries. Before touching a single line, run <code>incident.test.mjs</code> to reproduce all 4 incidents:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Observed failing output on starter code (stack traces trimmed with <code>…</code>; timings on macOS arm64, Node v26.8.1 — file paths/line numbers and ms timings on your machine may differ):</p>
<div class="out">✖ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (1.256125ms)
✖ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.258625ms)
✖ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.116334ms)
✖ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (0.855625ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.88625

✖ failing tests:

test at incident.test.mjs:15:1
✖ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (1.256125ms)
  AssertionError [ERR_ASSERTION]: Expected linear memoized calls (&lt;= 60), got 57313
…
test at incident.test.mjs:25:1
✖ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.258625ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  true !== false
…
test at incident.test.mjs:33:1
✖ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.116334ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  10 !== 8
…
test at incident.test.mjs:42:1
✖ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (0.855625ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  1 !== 3</div>
<p><strong>Investigate and fix all 4 modules in <code>khoi-dau/incident-buggy.mjs</code> (without weakening <code>incident.test.mjs</code>):</strong></p>
<ul>
  <li><strong>Incident 9A (Lessons 9.1 &amp; 9.2):</strong> <code>countStrideWaysBuggy(61)</code> returns the right answer <code>0</code> yet burns <code>57,313</code> recursive calls instead of <code>&lt;= 60</code>; and <code>minCentsInt32Buggy([4, 6], 5)</code> overflows 32-bit <code>INT32_MAX + 1</code> to <code>-2147483648</code> instead of returning <code>-1</code>. Fix both cache-hit semantics and the sentinel value (including the final unreachable check).</li>
  <li><strong>Incident 9B (Lessons 9.2 &amp; 9.3):</strong> <code>canSplitWorkloadBuggy([2, 4, 10])</code> returns <code>true</code> (reusing item <code>2</code> four times on the very first outer loop <code>w = 2</code>: <code>2 + 2 + 2 + 2 = 8</code>!) and <code>countComboBundlesBuggy([2, 3, 5], 8)</code> returns <code>6</code> ordered sequences instead of <code>3</code> combinations. Fix the 1D knapsack loop direction and the Coin Change II loop nesting order.</li>
  <li><strong>Incident 9C (Lessons 9.3 &amp; 9.4):</strong> <code>stockCooldownBuggy([2, 5, 7, 1, 6])</code> returns <code>10</code> instead of <code>8</code> by selling at <code>7</code> and buying immediately at <code>1</code>; and <code>editDistanceTwoRowBuggy('abcdef', 'x')</code> returns a corrupt distance because column 0 of the rolling row is never refreshed. Add the missing state and reset <code>cur[0] = i</code> each row.</li>
  <li><strong>Incident 9D (Lessons 9.3 &amp; 9.5):</strong> <code>scheduleSessionsByStartBuggy</code> drops 3 valid sessions for one full-day block <code>[1, 12]</code>; <code>findStartNoTotalBuggy([1, 2, 3], [2, 3, 2])</code> returns <code>2</code> instead of <code>-1</code>; and <code>suggestAssigneeBuggy</code> scans <code>allAccounts</code> instead of <code>projectMembers</code> (leaking hidden account <code>'sec_admin'</code> — user enumeration!) while also allowing distance 2 on 3-letter typos like <code>'tip'</code> → <code>'type'</code> (mirroring <code>src/services/work/jql.ts</code>). Patch all three bugs.</li>
</ul>
<p>Re-run <code>incident.test.mjs</code> after patching, then fill in sections <code>## 9A</code>–<code>## 9D</code> of <code>khoi-dau/NOTES.md</code>:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Expected passing output (ms timings on macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (0.512125ms)
✔ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.113708ms)
✔ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.113792ms)
✔ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (0.695667ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.250917</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code> and sections <code>## 9A</code>–<code>## 9D</code> in <code>khoi-dau/NOTES.md</code> explain each root cause and fix clearly.</p>

<h4>Task 6 — Differential Verification (200 Trials) &amp; 4 Real Performance Benchmarks</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Lesson 9.5</a> emphasizes never trusting a greedy rule — or a compressed DP optimization — on three hand-picked examples. Implementing tiny, obviously correct brute-force referees lets the machine test 200 random inputs in milliseconds, while the 4 benchmarks turn Big-O theory and constant factors into numbers measured on your own CPU.</p>
<p><strong>What to complete in <code>khoi-dau/bench.mjs</code>:</strong></p>
<ol>
  <li>Implement the 4 independent referees in Part A: <code>refRobCircularBrute</code> (bitmask <code>2^n</code>), <code>refKnapsackBrute</code> (bitmask <code>2^n</code>), <code>refJumpDp</code> (O(n²) DP right-to-left), and <code>refIntervalBrute</code> (bitmask <code>2^n</code>).</li>
  <li>Add at least 2 entries to <code>CUSTOM_EDGE_CASES</code> in Part B testing tricky Chapter 9 edge cases of your own choice, using the shape <code>{ name, run }</code> — for example: <code>{ name: 'non-canonical [1,4,6] target 8', run: () =&gt; assert.equal(minQuotaBundles([1, 4, 6], 8), 2) }</code>.</li>
  <li>Run <code>node bench.mjs</code>, inspect all 4 benchmark blocks, and record your observations in <code>## Benchmark 1</code>–<code>## Benchmark 4</code> of <code>khoi-dau/NOTES.md</code>.</li>
</ol>
<p><strong>Quick bitmask primer for Part A (<code>n &lt;= 10</code>):</strong> Treat an integer <code>mask</code> from <code>0</code> to <code>(1 &lt;&lt; n) - 1</code> (where <code>1 &lt;&lt; n</code> equals <code>2^n</code>, the total number of subsets) as an <code>n</code>-bit checklist: bit <code>i</code> is <code>1</code> — checked via <code>(mask &amp; (1 &lt;&lt; i)) !== 0</code> — when shift/item/interval <code>i</code> is chosen. In <code>refRobCircularBrute</code>, shifting right by 1 and ANDing detects adjacent picks in one operation: <code>(mask &amp; (mask &gt;&gt; 1)) !== 0</code> is true whenever two <code>1</code>-bits sit side by side (e.g., <code>0b0110 &amp; 0b0011 = 0b0010 !== 0</code>, whereas <code>0b0101 &amp; 0b0010 = 0</code>).</p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p>Expected output (ms timings measured on macOS arm64, Node v26.8.1 — your ms timings will vary by machine and your <code>CUSTOM-EDGE: N/N PASS</code> count <code>N</code> may differ from <code>3</code> depending on how many custom cases you add, while <code>DIFF-TEST: 200/200 PASS</code>, call counts, <code>128/200</code> non-canonical systems, <code>LCS=393</code>, and DP cell counts are 100% deterministic):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---
n=10 | naive: calls=     177 (0.03ms) | memo: calls=19 (0.023ms) | table: (0.011ms) | rollingBigInt=89 (0.017ms)
n=20 | naive: calls=   21891 (0.19ms) | memo: calls=39 (0.007ms) | table: (0.003ms) | rollingBigInt=10946 (0.001ms)
n=30 | naive: calls= 2692537 (11.47ms) | memo: calls=59 (0.014ms) | table: (0.006ms) | rollingBigInt=1346269 (0.002ms)
n=36 | naive: calls=48315633 (205.65ms) | memo: calls=71 (0.041ms) | table: (0.002ms) | rollingBigInt=24157817 (0.002ms)
Precision check n=80 | JS Number=37889062373143900 | exact BigInt=37889062373143906

--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---
Non-canonical systems found: 128/200 | first counterexample: coins=[1,9,16] amount=18 greedy=3 vs dp=2

--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---
n= 500 lisLen=40 | O(n^2): 0.83ms | O(n log n): 0.26ms
n=2000 lisLen=81 | O(n^2): 5.16ms | O(n log n): 0.29ms
n=5000 lisLen=134 | O(n^2): 39.54ms | O(n log n): 0.44ms

--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---
LCS=393 | string-key Map: 127.27ms | int-key Map: 50.79ms | flat Int32Array memo: 6.12ms | 2-row bottom-up: 2.85ms

--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---
k=14 | naive-backtrack: calls=  93023 (1.11ms) | DP table: cells=224 (0.176ms)
k=18 | naive-backtrack: calls= 311695 (5.30ms) | DP table: cells=280 (0.035ms)
k=22 | naive-backtrack: calls= 851759 (8.75ms) | DP table: cells=336 (0.048ms)
k=26 | naive-backtrack: calls=2013759 (20.65ms) | DP table: cells=392 (0.036ms)</div>
<p><strong>Done when:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), all 4 benchmark blocks, exits with code 0, and <code>khoi-dau/NOTES.md</code> is completely filled in.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Checking <code>if (memo[k])</code> when <code>0</code> or <code>false</code> is a valid DP answer.</strong> Counting problems and boolean reachability problems are full of cached <code>0</code>s and <code>false</code>s. A truthy check treats every cached <code>0</code> as "uncomputed" and silently falls back to exponential time — exactly how Incident 9A passes small tests yet explodes to <code>57,313</code> calls at <code>n = 61</code>. Always check <code>memo.has(k)</code>, <code>memo[k] !== undefined</code>, or fill a typed array with <code>-1</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Running a 1D 0/1 knapsack loop forward (or using string memo keys in 2D DP).</strong> A forward loop <code>for (let s = w; s &lt;= half; s++)</code> reads the updated <code>dp[s - w]</code> from the CURRENT item and quietly turns 0/1 knapsack into unbounded knapsack — passing many sample inputs while failing hidden cases like <code>[2, 4, 10]</code> (where the first outer step <code>w = 2</code> already sets <code>dp[8] = 1</code> via <code>2 + 2 + 2 + 2 = 8</code>). Likewise, <code>memo.get(i + ',' + j)</code> keeps the exact same <code>O(n·m)</code> Big-O yet runs ~44× slower than a 2-row <code>Int32Array</code> table in Benchmark 3, flipping large OA tests from Accepted to Time Limit Exceeded.</p></div>
<ul>
  <li><strong>Symptom:</strong> Coin Change returns <code>-2147483648</code> (or a bizarre negative number) in Java / <code>Int32Array</code> on impossible amounts.<br><strong>Root cause:</strong> Initializing with <code>Integer.MAX_VALUE</code> (<code>2147483647</code>) and adding <code>+ 1</code> wraps signed 32-bit integers to <code>-2147483648</code>.<br><strong>Fix:</strong> Use sentinel <code>amount + 1</code> (no valid answer can exceed <code>amount</code> coins when coin values are positive integers) and check <code>dp[amount] &gt; amount ? -1 : dp[amount]</code> at the end.</li>
  <li><strong>Symptom:</strong> Coin Change II returns <code>6</code> instead of <code>3</code> on <code>coins = [2, 3, 5], amount = 8</code>.<br><strong>Root cause:</strong> Putting <code>amount</code> in the outer loop and <code>coins</code> in the inner loop counts ordered sequences (<code>2+3+3</code>, <code>3+2+3</code>, <code>3+3+2</code> separately).<br><strong>Fix:</strong> Coins in outer loop = unordered combinations; amount in outer loop = ordered sequences. State aloud which one you are counting before writing the loop.</li>
  <li><strong>Symptom:</strong> LIS reconstruction returns <code>tails[]</code> directly and fails the subsequence order check on <code>[2, 6, 3, 7, 1, 8, 4]</code>.<br><strong>Root cause:</strong> <code>tails[]</code> ends as <code>[1, 3, 4, 8]</code>, where <code>1</code> appeared AFTER <code>3</code> in the input — each slot belongs to a different candidate chain.<br><strong>Fix:</strong> Track <code>tailIdx[]</code> and <code>parent[]</code> arrays and walk backwards from <code>tailIdx[tails.length - 1]</code>.</li>
  <li><strong>Symptom:</strong> Jump Game II returns <code>3</code> instead of <code>2</code> on <code>[2, 3, 1, 1, 4]</code> and <code>1</code> instead of <code>0</code> on <code>[0]</code>.<br><strong>Root cause:</strong> Looping <code>i &lt; n</code> triggers a jump when <code>i === levelEnd</code> right on the destination index <code>n - 1</code>.<br><strong>Fix:</strong> Loop strictly <code>for (let i = 0; i &lt; n - 1; i++)</code>; standing at <code>n - 1</code> means you have already arrived.</li>
  <li><strong>Symptom:</strong> Two-row Edit Distance returns wrong distances on <code>('abcdef', 'x')</code> even though <code>('horse', 'ros')</code> looks close.<br><strong>Root cause:</strong> After swapping <code>prev</code> and <code>cur</code>, <code>cur[0]</code> holds the stale column-0 value from row <code>i - 2</code>.<br><strong>Fix:</strong> Explicitly assign <code>cur[0] = i</code> at the top of every row loop.</li>
</ul>

<h3>💡 Hints</h3>
<p>Attempt each task yourself first. Open one hint layer at a time only if you stay stuck for more than 10 minutes.</p>
<details>
  <summary>Hint 1 — State definitions (4-question map) &amp; greedy proof rules</summary>
  <ul>
    <li><strong>Task 1 states:</strong> <code>countUpgradePlans</code>: <code>dp[i]</code> = ways to stand on tier <code>i</code> (<code>BigInt</code>); <code>minMaintenanceCost</code>: min cost to stand on <code>i</code> before paying <code>cost[i]</code>; <code>maxShiftEarnings</code>: max earnings from shifts <code>0..i</code>; <code>minQuotaBundles</code>: min bundles summing to <code>a</code>; <code>countPaymentPlans</code>: ways to form sum <code>a</code>.</li>
    <li><strong>Task 2 states:</strong> <code>countDecodeMessages</code>: ways to decode prefix <code>digits[0..i)</code>; <code>segmentLogQuery</code>: whether prefix <code>str[0..i)</code> is segmentable; <code>longestMetricTrend</code>: <code>tails[k]</code> = smallest ending value of an increasing subsequence of length <code>k + 1</code>; <code>maxAmplifierProduct</code>: both <code>hi</code> (max) and <code>lo</code> (min) product ending at <code>i</code>; <code>maxCooldownProfit</code>: three states <code>hold</code>, <code>sold</code>, <code>rest</code> after day <code>d</code>.</li>
    <li><strong>Task 3 states:</strong> <code>countGridRoutes</code>: paths to <code>(r, c)</code>; <code>diffLineMatch</code> / <code>computeEditScript</code>: prefixes <code>[0..i)</code> and <code>[0..j)</code> (index <code>i - 1</code> and <code>j - 1</code> in inputs); <code>packSprintKnapsack</code>: best value using first <code>i</code> items with capacity <code>c</code>; <code>largestOpenSquare</code>: max side of all-<code>'1'</code> square ENDING at bottom-right <code>(r, c)</code>; <code>longestPalindromicSubseq</code>: LPS length in interval <code>s[i..j]</code>.</li>
    <li><strong>Task 4 greedy proofs:</strong> Jump Game I/II = <em>greedy stays ahead</em> (reachable indices form a contiguous prefix <code>[0..far]</code>); Gas Station = if tank dips below 0 leaving <code>i</code>, no station in <code>[start..i]</code> can start, plus global <code>total &gt;= 0</code> guarantees existence; Non-overlapping Intervals = <em>exchange argument</em> (swapping the first session of any optimal schedule with the earliest-ending session never reduces capacity).</li>
  </ul>
</details>
<details>
  <summary>Hint 2 — Tricky transitions, traceback rules &amp; Incident 9A–9D root causes</summary>
  <ul>
    <li><strong>House Robber traceback:</strong> start at <code>i = n - 1</code>. If <code>i === 0</code>, take <code>0</code> if <code>dp[0] &gt; 0</code>. Otherwise if <code>dp[i] === dp[i - 1]</code>, skip (<code>i -= 1</code>); else take <code>i</code> (<code>i -= 2</code>). For circular slice B (<code>1..n-1</code>), pass <code>offset = 1</code> so returned indices match the original array.</li>
    <li><strong>Interval DP order (<code>longestPalindromicSubseq</code>):</strong> <code>dp[i][j]</code> reads <code>dp[i + 1][j - 1]</code> (row below, col left), <code>dp[i + 1][j]</code> (row below), and <code>dp[i][j - 1]</code> (col left). Running <code>i</code> from <code>n - 1</code> down to <code>0</code> and <code>j</code> from <code>i + 1</code> up to <code>n - 1</code> guarantees all three neighbors are already computed.</li>
    <li><strong>Incident 9A:</strong> replace <code>if (memo[k])</code> with <code>Map.has(k)</code> (or <code>memo[k] !== undefined</code>); in <code>minCentsInt32Buggy</code>, replace <code>INT32_MAX</code> with <code>amount + 1</code> <em>and</em> update the final return check to <code>dp[amount] &gt; amount ? -1 : dp[amount]</code> (otherwise unreachable amounts return <code>amount + 1</code>, e.g., <code>6</code> instead of <code>-1</code>).</li>
    <li><strong>Incident 9B:</strong> loop <code>s</code> downward (<code>half</code> down to <code>w</code>) in <code>canSplitWorkloadBuggy</code>; swap the two loops so <code>for (const c of coins)</code> is outside <code>for (let a = c; a &lt;= amount; a++)</code> in <code>countComboBundlesBuggy</code>.</li>
    <li><strong>Incident 9C:</strong> add <code>sold</code> state in <code>stockCooldownBuggy</code> (buy only from <code>rest</code>); add <code>cur[0] = i;</code> inside the outer loop of <code>editDistanceTwoRowBuggy</code>.</li>
    <li><strong>Incident 9D:</strong> sort by <code>a[1]</code> (end time) in <code>scheduleSessionsByStartBuggy</code>; track <code>total</code> and return <code>total &gt;= 0 ? start : -1</code> in <code>findStartNoTotalBuggy</code>; iterate ONLY over <code>projectMembers</code> in <code>suggestAssigneeBuggy</code> (prefix pass first, then OSA distance with threshold <code>1</code> when <code>Math.min(q.length, low.length) &lt;= 3</code> else <code>2</code>).</li>
  </ul>
</details>
<details>
  <summary>Hint 3 — Near-solution skeletons for the 4 trickiest algorithms</summary>
  <pre><code class="language-javascript">// --- Hint 3A: longestMetricTrend (O(n log n) with firstTrue + sequence reconstruction) ---
function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + ((hi - lo) &gt;&gt; 1);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
// For each index i with x = nums[i]:
//   pos = firstTrue(0, tails.length, (k) =&gt; tails[k] &gt;= x)
//   set tails[pos] = x and tailIdx[pos] = i
//   if (pos &gt; 0) parent[i] = tailIdx[pos - 1]
// Walk back from tailIdx[tails.length - 1] via parent[] and reverse!

// --- Hint 3B: computeEditScript traceback from (n, m) ---
// while (i &gt; 0 || j &gt; 0):
//   if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; a[i - 1] === b[j - 1]) { i--; j--; }           // keep
//   else if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j - 1] + 1) { ... } // replace at i - 1
//   else if (i &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j] + 1) { ... }              // delete at i - 1
//   else { ... }                                                          // insert at index i

// --- Hint 3C: matchSimpleRegex (LC 10) star transition ---
// Base row 0: for (let j = 2; j &lt;= m; j++) if (pattern[j - 1] === '*') dp[0][j] = dp[0][j - 2];
// Transition for pattern[j - 1] === '*':
//   zeroCopies = dp[i][j - 2]
//   oneOrMore  = matches(str[i - 1], pattern[j - 2]) &amp;&amp; dp[i - 1][j]   // stays at j!</code></pre>
  <p><strong>Reading the bitmask in Hint 3D:</strong> <code>1 &lt;&lt; n</code> equals <code>2^n</code> (all subsets of <code>n</code> elements). Each bit <code>i</code> of <code>mask</code> means "shift/item <code>i</code> is picked" (tested with <code>mask &amp; (1 &lt;&lt; i)</code>). Shifting <code>mask</code> right by 1 aligns bit <code>i + 1</code> with bit <code>i</code>, so <code>(mask &amp; (mask &gt;&gt; 1)) !== 0</code> means two <code>1</code>-bits are adjacent; when <code>n &gt;= 2</code>, checking both bit <code>0</code> and bit <code>n - 1</code> rejects circular wrap-around (and for <code>n = 1</code>, return <code>nums[0]</code> early because bit <code>0</code> is also bit <code>n - 1</code>).</p>
  <pre><code class="language-javascript">// --- Hint 3D: refRobCircularBrute bitmask check (bench.mjs) ---
// if (n === 0) return 0;
// if (n === 1) return nums[0];                                          // guard: for n = 1, bit 0 IS bit n - 1!
// for (let mask = 0; mask &lt; (1 &lt;&lt; n); mask++) {
//   if ((mask &amp; (mask &gt;&gt; 1)) !== 0) continue;                           // adjacent in line
//   if ((mask &amp; 1) !== 0 &amp;&amp; (mask &amp; (1 &lt;&lt; (n - 1))) !== 0) continue;    // wraps 0 &amp; n-1 (only applies when n &gt;= 2)
//   ...
// }</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
  <tr><td>Task 1 — Core 1D DP (<code>BigInt</code> rolling, Min Cost, House Robber I/II traceback, Coin Change sentinel, Loop Order)</td><td>1.5</td><td><code>node --test --test-name-pattern='Task 1' lab9.test.mjs</code> reports <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Task 2 — Prefix, O(n log n) LIS reconstruction, Two-State Kadane &amp; Cooldown State Machine</td><td>1.5</td><td><code>node --test --test-name-pattern='Task 2' lab9.test.mjs</code> reports <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Task 3 — 2D &amp; Interval DP (Obstacles, LCS + <code>TRAN_O</code>, Edit Script, 0/1 Knapsack, Maximal Square, LPS)</td><td>2</td><td><code>node --test --test-name-pattern='Task 3' lab9.test.mjs</code> reports <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Task 4 — Greedy Algorithms (Jump I/II, Gas Station, Intervals) &amp; ReDoS-Proof Regex DP</td><td>1.5</td><td><code>node --test --test-name-pattern='Task 4' lab9.test.mjs</code> reports <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Task 5 — Reproduce, diagnose &amp; patch Incidents 9A–9D without weakening assertions</td><td>1.5</td><td><code>node --test incident.test.mjs</code> reports <code>pass 4</code>, <code>fail 0</code>; no assertions deleted or relaxed.</td></tr>
  <tr><td>Task 6 — 4 Referees, 200 differential trials, ≥ 2 custom edge cases &amp; 4 benchmarks</td><td>1.5</td><td><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), and all 4 benchmark sections.</td></tr>
  <tr><td>Engineering notes (<code>khoi-dau/NOTES.md</code>)</td><td>0.5</td><td>All 8 sections (<code>## 9A</code>–<code>## 9D</code>, <code>## Benchmark 1</code>–<code>## Benchmark 4</code>) filled in your own words with real counts.</td></tr>
  <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full suite green: <code>tests 16, pass 16, fail 0</code> + <code>bench.mjs</code> exit code 0.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details>
  <summary>Open only after you finish</summary>
  <p>Compare your implementation against the reference below only after you have made all 16 tests and 200 differential trials pass yourself. Notice the key design choices: (1) <code>BigInt</code> rolling variables eliminate both 32-bit overflow and IEEE-754 precision drift; (2) full tables are kept whenever traceback is needed (<code>maxShiftEarnings</code>, <code>diffLineMatch</code>, <code>computeEditScript</code>, <code>packSprintKnapsack</code>) and compressed to O(1) or O(C) rolling rows whenever only the numeric answer is needed; (3) every greedy algorithm is paired with an independent DP or bitmask referee in <code>bench.mjs</code>; and (4) production safety caps (<code>TRAN_O = 4_000_000</code>, visible-member candidate scoping, O(n·m) regex DP) sit right beside the algorithm.</p>
  <p><strong>1. Complete <code>giai/lab9.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 9: Dynamic Programming &amp; Greedy)
// Run tests: node --test --test-reporter=spec lab9.test.mjs

// --- Task 1: From Recursion to Rolling Variables &amp; Core 1D DP (Lessons 9.1 &amp; 9.2) ---

export function countUpgradePlans(n) {
  if (!Number.isInteger(n) || n &lt; 0) {
    throw new RangeError('n must be a non-negative integer');
  }
  if (n &lt;= 1) return 1n;
  let prev2 = 1n;
  let prev1 = 1n;
  for (let i = 2; i &lt;= n; i++) {
    const cur = prev1 + prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

export function minMaintenanceCost(cost) {
  const n = cost.length;
  if (n &lt;= 1) return 0;
  let prev2 = 0;
  let prev1 = 0;
  for (let i = 2; i &lt;= n; i++) {
    const cur = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

function solveLinearShifts(arr, offset) {
  const n = arr.length;
  if (n === 0) return { maxTotal: 0, pickedIndices: [] };
  if (n === 1) return { maxTotal: arr[0], pickedIndices: arr[0] &gt; 0 ? [offset] : [] };
  const dp = new Array(n);
  dp[0] = arr[0];
  dp[1] = Math.max(arr[0], arr[1]);
  for (let i = 2; i &lt; n; i++) {
    dp[i] = Math.max(dp[i - 1], dp[i - 2] + arr[i]);
  }
  const picked = [];
  let i = n - 1;
  while (i &gt;= 0) {
    if (i === 0) {
      if (dp[0] &gt; 0) picked.push(offset);
      break;
    }
    if (dp[i] === dp[i - 1]) {
      i -= 1;
    } else {
      picked.push(i + offset);
      i -= 2;
    }
  }
  picked.reverse();
  return { maxTotal: dp[n - 1], pickedIndices: picked };
}

export function maxShiftEarnings(payouts, circular = false) {
  const n = payouts.length;
  if (n === 0) return { maxTotal: 0, pickedIndices: [] };
  if (n === 1) return { maxTotal: payouts[0], pickedIndices: [0] };
  if (!circular) return solveLinearShifts(payouts, 0);
  const caseA = solveLinearShifts(payouts.slice(0, n - 1), 0);
  const caseB = solveLinearShifts(payouts.slice(1), 1);
  return caseA.maxTotal &gt;= caseB.maxTotal ? caseA : caseB;
}

export function minQuotaBundles(bundleSizes, target) {
  if (target === 0) return 0;
  const sentinel = target + 1;
  const dp = new Int32Array(target + 1).fill(sentinel);
  dp[0] = 0;
  for (let a = 1; a &lt;= target; a++) {
    for (const c of bundleSizes) {
      if (c &gt; 0 &amp;&amp; a &gt;= c &amp;&amp; dp[a - c] + 1 &lt; dp[a]) {
        dp[a] = dp[a - c] + 1;
      }
    }
  }
  return dp[target] &gt; target ? -1 : dp[target];
}

export function countPaymentPlans(coins, amount, ordered = false) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  if (!ordered) {
    // Combinations (LC 518): coins in OUTER loop
    for (const c of coins) {
      if (c &lt;= 0) continue;
      for (let a = c; a &lt;= amount; a++) {
        dp[a] += dp[a - c];
      }
    }
  } else {
    // Ordered sequences (LC 377): amount in OUTER loop
    for (let a = 1; a &lt;= amount; a++) {
      for (const c of coins) {
        if (c &gt; 0 &amp;&amp; a &gt;= c) {
          dp[a] += dp[a - c];
        }
      }
    }
  }
  return dp[amount];
}

// --- Task 2: Prefix, Ending-Here, LIS O(n log n) &amp; State-Machine 1D DP (Lessons 9.2, 9.4 &amp; 9.6) ---

export function countDecodeMessages(digits) {
  const n = digits.length;
  if (n === 0 || digits[0] === '0') return 0;
  let prev2 = 1; // dp[0]
  let prev1 = 1; // dp[1]
  for (let i = 2; i &lt;= n; i++) {
    let cur = 0;
    const one = digits[i - 1];
    if (one &gt;= '1' &amp;&amp; one &lt;= '9') cur += prev1;
    const two = Number(digits.slice(i - 2, i));
    if (two &gt;= 10 &amp;&amp; two &lt;= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

export function segmentLogQuery(str, dict) {
  const n = str.length;
  const wordSet = new Set(dict);
  let maxLen = 0;
  for (const w of wordSet) {
    if (w.length &gt; maxLen) maxLen = w.length;
  }
  const dp = new Uint8Array(n + 1);
  const prev = new Int32Array(n + 1).fill(-1);
  dp[0] = 1;
  for (let i = 1; i &lt;= n; i++) {
    const minJ = Math.max(0, i - maxLen);
    for (let j = i - 1; j &gt;= minJ; j--) {
      if (dp[j] &amp;&amp; wordSet.has(str.slice(j, i))) {
        dp[i] = 1;
        prev[i] = j;
        break;
      }
    }
  }
  if (!dp[n]) return { ok: false, words: [] };
  const words = [];
  let cur = n;
  while (cur &gt; 0) {
    const j = prev[cur];
    words.push(str.slice(j, cur));
    cur = j;
  }
  words.reverse();
  return { ok: true, words };
}

function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + ((hi - lo) &gt;&gt; 1);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

export function longestMetricTrend(nums) {
  const n = nums.length;
  if (n === 0) return { length: 0, sequence: [] };
  const tails = [];
  const tailIdx = [];
  const parent = new Int32Array(n).fill(-1);

  for (let i = 0; i &lt; n; i++) {
    const x = nums[i];
    const pos = firstTrue(0, tails.length, (k) =&gt; tails[k] &gt;= x);
    if (pos === tails.length) {
      tails.push(x);
      tailIdx.push(i);
    } else {
      tails[pos] = x;
      tailIdx[pos] = i;
    }
    if (pos &gt; 0) parent[i] = tailIdx[pos - 1];
  }

  const seq = [];
  let cur = tailIdx[tailIdx.length - 1];
  while (cur !== -1) {
    seq.push(nums[cur]);
    cur = parent[cur];
  }
  seq.reverse();
  return { length: tails.length, sequence: seq };
}

export function maxAmplifierProduct(nums) {
  let hi = nums[0];
  let lo = nums[0];
  let best = nums[0];
  for (let i = 1; i &lt; nums.length; i++) {
    const x = nums[i];
    const a = hi * x;
    const b = lo * x;
    const nextHi = Math.max(x, a, b);
    const nextLo = Math.min(x, a, b);
    hi = nextHi;
    lo = nextLo;
    if (hi &gt; best) best = hi;
  }
  return best;
}

export function maxCooldownProfit(prices) {
  if (prices.length === 0) return 0;
  let hold = -Infinity;
  let sold = -Infinity;
  let rest = 0;
  for (const p of prices) {
    const nextHold = Math.max(hold, rest - p);
    const nextSold = hold + p;
    const nextRest = Math.max(rest, sold);
    hold = nextHold;
    sold = nextSold;
    rest = nextRest;
  }
  return Math.max(sold, rest);
}

// --- Task 3: 2D DP Tables — Grids, Two Strings, 0/1 Knapsack &amp; Intervals (Lessons 9.3, 9.4 &amp; 9.6) ---

export function countGridRoutes(grid) {
  const R = grid.length;
  if (R === 0) return 0;
  const C = grid[0].length;
  if (C === 0 || grid[0][0] === 1 || grid[R - 1][C - 1] === 1) return 0;
  const row = new Array(C).fill(0);
  row[0] = 1;
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (grid[r][c] === 1) {
        row[c] = 0;
      } else if (c &gt; 0) {
        row[c] += row[c - 1];
      }
    }
  }
  return row[C - 1];
}

export function diffLineMatch(linesA, linesB) {
  const n = linesA.length;
  const m = linesB.length;
  if (n * m &gt; 4_000_000) {
    throw new RangeError('LCS table exceeds TRAN_O cap (4,000,000 cells)');
  }
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (linesA[i - 1] === linesB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = dp[i - 1][j] &gt;= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
  }
  const common = [];
  let i = n;
  let j = m;
  while (i &gt; 0 &amp;&amp; j &gt; 0) {
    if (linesA[i - 1] === linesB[j - 1]) {
      common.push(linesA[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] &gt;= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  common.reverse();
  return { length: dp[n][m], common };
}

export function computeEditScript(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 0; i &lt;= n; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= m; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  const ops = [];
  let i = n;
  let j = m;
  while (i &gt; 0 || j &gt; 0) {
    if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; a[i - 1] === b[j - 1]) {
      i--;
      j--;
    } else if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j - 1] + 1) {
      ops.push({ op: 'replace', from: a[i - 1], to: b[j - 1], index: i - 1 });
      i--;
      j--;
    } else if (i &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j] + 1) {
      ops.push({ op: 'delete', char: a[i - 1], index: i - 1 });
      i--;
    } else {
      ops.push({ op: 'insert', char: b[j - 1], index: i });
      j--;
    }
  }
  ops.reverse();
  return { distance: dp[n][m], ops };
}

export function packSprintKnapsack(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(capacity + 1));
  for (let i = 1; i &lt;= n; i++) {
    const { weight, value } = items[i - 1];
    for (let c = 0; c &lt;= capacity; c++) {
      let best = dp[i - 1][c];
      if (weight &lt;= c) {
        const take = dp[i - 1][c - weight] + value;
        if (take &gt; best) best = take;
      }
      dp[i][c] = best;
    }
  }
  const pickedIds = [];
  let totalWeight = 0;
  let c = capacity;
  for (let i = n; i &gt;= 1; i--) {
    if (dp[i][c] !== dp[i - 1][c]) {
      pickedIds.push(items[i - 1].id);
      totalWeight += items[i - 1].weight;
      c -= items[i - 1].weight;
    }
  }
  pickedIds.reverse();
  return { maxValue: dp[n][capacity], totalWeight, pickedIds };
}

export function largestOpenSquare(matrix) {
  const R = matrix.length;
  if (R === 0) return 0;
  const C = matrix[0].length;
  if (C === 0) return 0;
  let prev = new Int32Array(C + 1);
  let cur = new Int32Array(C + 1);
  let maxSide = 0;
  for (let r = 1; r &lt;= R; r++) {
    cur.fill(0);
    for (let c = 1; c &lt;= C; c++) {
      const cell = matrix[r - 1][c - 1];
      if (cell === '1' || cell === 1) {
        const side = 1 + Math.min(prev[c], cur[c - 1], prev[c - 1]);
        cur[c] = side;
        if (side &gt; maxSide) maxSide = side;
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return maxSide * maxSide;
}

export function longestPalindromicSubseq(s) {
  const n = s.length;
  if (n === 0) return 0;
  const dp = Array.from({ length: n }, () =&gt; new Int32Array(n));
  for (let i = n - 1; i &gt;= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j &lt; n; j++) {
      if (s[i] === s[j]) {
        dp[i][j] = dp[i + 1][j - 1] + 2;
      } else {
        dp[i][j] = dp[i + 1][j] &gt;= dp[i][j - 1] ? dp[i + 1][j] : dp[i][j - 1];
      }
    }
  }
  return dp[0][n - 1];
}

// --- Task 4: Greedy Algorithms &amp; Anti-ReDoS Regex DP (Lessons 9.5 &amp; 9.6) ---

export function planLabHops(jumps) {
  const n = jumps.length;
  if (n &lt;= 1) return { reachable: true, minJumps: 0 };
  let far = 0;
  let levelEnd = 0;
  let minJumps = 0;
  for (let i = 0; i &lt; n - 1; i++) {
    if (i &gt; far) return { reachable: false, minJumps: -1 };
    const reach = i + jumps[i];
    if (reach &gt; far) far = reach;
    if (i === levelEnd) {
      minJumps++;
      levelEnd = far;
      if (levelEnd &gt;= n - 1) return { reachable: true, minJumps };
    }
  }
  return far &gt;= n - 1 ? { reachable: true, minJumps } : { reachable: false, minJumps: -1 };
}

export function findCircuitStart(gas, cost) {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i &lt; gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank &lt; 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total &gt;= 0 ? start : -1;
}

export function scheduleMaxLabSessions(intervals) {
  if (intervals.length === 0) return { kept: [], removedCount: 0 };
  const sorted = intervals
    .map((x) =&gt; [x[0], x[1]])
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : a[0] - b[0]));
  const kept = [sorted[0]];
  let lastEnd = sorted[0][1];
  for (let i = 1; i &lt; sorted.length; i++) {
    if (sorted[i][0] &gt;= lastEnd) {
      kept.push(sorted[i]);
      lastEnd = sorted[i][1];
    }
  }
  return { kept, removedCount: intervals.length - kept.length };
}

export function matchSimpleRegex(str, pattern) {
  const n = str.length;
  const m = pattern.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Uint8Array(m + 1));
  dp[0][0] = 1;
  for (let j = 2; j &lt;= m; j++) {
    if (pattern[j - 1] === '*') {
      dp[0][j] = dp[0][j - 2];
    }
  }
  const matches = (sc, pc) =&gt; pc === '.' || sc === pc;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (pattern[j - 1] === '*') {
        // Zero copies of preceding char OR consume str[i - 1] and stay at pattern[j - 1]
        dp[i][j] =
          dp[i][j - 2] || (matches(str[i - 1], pattern[j - 2]) &amp;&amp; dp[i - 1][j]) ? 1 : 0;
      } else {
        dp[i][j] = matches(str[i - 1], pattern[j - 1]) &amp;&amp; dp[i - 1][j - 1] ? 1 : 0;
      }
    }
  }
  return dp[n][m] === 1;
}</code></pre>
  <p><strong>2. Patched <code>giai/incident-buggy.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// LabFlow — Patched reference solution for Task 5 (Incidents 9A-9D)
// Run tests: node --test --test-reporter=spec incident.test.mjs

// --- Incident 9A FIXED: check memo[k] !== undefined + use safe sentinel (amount + 1) ---

export function countStrideWaysBuggy(n) {
  const memo = new Map();
  let calls = 0;
  function dfs(k) {
    calls++;
    if (k === 0) return 1;
    if (k &lt; 0) return 0;
    if (memo.has(k)) return memo.get(k);
    const ans = dfs(k - 3) + dfs(k - 6);
    memo.set(k, ans);
    return ans;
  }
  return { ways: dfs(n), calls };
}

export function minCentsInt32Buggy(coins, amount) {
  const SENTINEL = amount + 1;
  const dp = new Int32Array(amount + 1);
  dp.fill(SENTINEL);
  dp[0] = 0;
  for (let a = 1; a &lt;= amount; a++) {
    for (const c of coins) {
      if (a &gt;= c) {
        const cand = dp[a - c] + 1;
        if (cand &lt; dp[a]) dp[a] = cand;
      }
    }
  }
  return dp[amount] &gt; amount ? -1 : dp[amount];
}

// --- Incident 9B FIXED: backward inner loop for 0/1 knapsack + coins outer loop for combinations ---

export function canSplitWorkloadBuggy(weights) {
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum % 2 !== 0) return false;
  const half = sum / 2;
  const dp = new Uint8Array(half + 1);
  dp[0] = 1;
  for (const w of weights) {
    for (let s = half; s &gt;= w; s--) {
      if (dp[s - w]) dp[s] = 1;
    }
  }
  return dp[half] === 1;
}

export function countComboBundlesBuggy(coins, amount) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const c of coins) {
    for (let a = c; a &lt;= amount; a++) {
      dp[a] += dp[a - c];
    }
  }
  return dp[amount];
}

// --- Incident 9C FIXED: 3-state cooldown machine + reset cur[0] = i each row ---

export function stockCooldownBuggy(prices) {
  if (prices.length === 0) return 0;
  let hold = -Infinity;
  let sold = -Infinity;
  let rest = 0;
  for (const p of prices) {
    const nextHold = Math.max(hold, rest - p);
    const nextSold = hold + p;
    const nextRest = Math.max(rest, sold);
    hold = nextHold;
    sold = nextSold;
    rest = nextRest;
  }
  return Math.max(sold, rest);
}

export function editDistanceTwoRowBuggy(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let j = 0; j &lt;= m; j++) prev[j] = j;
  for (let i = 1; i &lt;= n; i++) {
    cur[0] = i;
    for (let j = 1; j &lt;= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1];
      } else {
        cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

// --- Incident 9D FIXED: sort by end time, check total &gt;= 0, scope candidates to projectMembers + short-word &lt;= 1 ---

export function scheduleSessionsByStartBuggy(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals
    .map((x) =&gt; [x[0], x[1]])
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : a[0] - b[0]));
  const kept = [sorted[0]];
  let lastEnd = sorted[0][1];
  for (let i = 1; i &lt; sorted.length; i++) {
    if (sorted[i][0] &gt;= lastEnd) {
      kept.push(sorted[i]);
      lastEnd = sorted[i][1];
    }
  }
  return kept;
}

export function findStartNoTotalBuggy(gas, cost) {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i &lt; gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank &lt; 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total &gt;= 0 ? start : -1;
}

function osaDistance(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 0; i &lt;= n; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= m; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i &gt; 1 &amp;&amp; j &gt; 1 &amp;&amp; a[i - 1] === b[j - 2] &amp;&amp; a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[n][m];
}

export function suggestAssigneeBuggy(query, _allAccounts, projectMembers) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  // Security rule (jql.ts): NEVER search outside the caller's visible projectMembers
  for (const name of projectMembers) {
    if (name.toLowerCase().startsWith(q)) return name;
  }
  let bestName = null;
  let bestDist = Infinity;
  for (const name of projectMembers) {
    const low = name.toLowerCase();
    const maxAllowed = Math.min(q.length, low.length) &lt;= 3 ? 1 : 2;
    const d = osaDistance(q, low);
    if (d &lt;= maxAllowed &amp;&amp; d &lt; bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  return bestName;
}</code></pre>
  <p><strong>3. Complete <code>giai/bench.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// LabFlow — Differential Testing (200 seeded trials) + 4 Real Benchmarks (Task 6 Reference)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  countUpgradePlans,
  maxShiftEarnings,
  minQuotaBundles,
  longestMetricTrend,
  packSprintKnapsack,
  planLabHops,
  scheduleMaxLabSessions,
  matchSimpleRegex,
  longestPalindromicSubseq,
} from './lab9.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Part A: 4 independent brute-force / DP referees (Task 6) ---

function refRobCircularBrute(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  if (n === 1) return nums[0];
  let best = 0;
  const limit = 1 &lt;&lt; n;
  for (let mask = 0; mask &lt; limit; mask++) {
    if ((mask &amp; (mask &gt;&gt; 1)) !== 0) continue;
    if ((mask &amp; 1) !== 0 &amp;&amp; (mask &amp; (1 &lt;&lt; (n - 1))) !== 0) continue;
    let sum = 0;
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) sum += nums[i];
    }
    if (sum &gt; best) best = sum;
  }
  return best;
}

function refKnapsackBrute(items, capacity) {
  const n = items.length;
  let best = 0;
  const limit = 1 &lt;&lt; n;
  for (let mask = 0; mask &lt; limit; mask++) {
    let w = 0;
    let v = 0;
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) {
        w += items[i].weight;
        v += items[i].value;
      }
    }
    if (w &lt;= capacity &amp;&amp; v &gt; best) best = v;
  }
  return best;
}

function refJumpDp(jumps) {
  const n = jumps.length;
  if (n &lt;= 1) return { reachable: true, minJumps: 0 };
  const dp = new Array(n).fill(Infinity);
  dp[n - 1] = 0;
  for (let i = n - 2; i &gt;= 0; i--) {
    const maxIdx = Math.min(n - 1, i + jumps[i]);
    for (let j = i + 1; j &lt;= maxIdx; j++) {
      if (dp[j] + 1 &lt; dp[i]) dp[i] = dp[j] + 1;
    }
  }
  return Number.isFinite(dp[0])
    ? { reachable: true, minJumps: dp[0] }
    : { reachable: false, minJumps: -1 };
}

function refIntervalBrute(intervals) {
  const n = intervals.length;
  let best = 0;
  const limit = 1 &lt;&lt; n;
  for (let mask = 0; mask &lt; limit; mask++) {
    const chosen = [];
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) chosen.push(intervals[i]);
    }
    if (chosen.length &lt;= best) continue;
    chosen.sort((a, b) =&gt; a[0] - b[0]);
    let ok = true;
    for (let i = 1; i &lt; chosen.length; i++) {
      if (chosen[i][0] &lt; chosen[i - 1][1]) {
        ok = false;
        break;
      }
    }
    if (ok) best = chosen.length;
  }
  return best;
}

// --- Part B: Custom edge cases (&gt;= 2 required) ---
const CUSTOM_EDGE_CASES = [
  {
    name: 'Single-shift circular ring still takes that shift',
    run: () =&gt; assert.deepEqual(maxShiftEarnings([99], true), { maxTotal: 99, pickedIndices: [0] }),
  },
  {
    name: 'Non-canonical bundle system [1, 4, 6] for target 8 picks 4+4 not 6+1+1',
    run: () =&gt; assert.equal(minQuotaBundles([1, 4, 6], 8), 2),
  },
  {
    name: 'Interval DP handles single char and non-palindromic string cleanly',
    run: () =&gt; {
      assert.equal(longestPalindromicSubseq('z'), 1);
      assert.equal(longestPalindromicSubseq('abccba'), 6);
    },
  },
];

// --- Differential runner (200 seeded trials: 50 x 4 algorithms) ---

const rng = makeRng(90210);
let passed = 0;

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rng() * 25));
  const got = maxShiftEarnings(arr, true);
  const exp = refRobCircularBrute(arr);
  assert.equal(got.maxTotal, exp, 'RobCircular mismatch on ' + JSON.stringify(arr));
  let sum = 0;
  for (let i = 0; i &lt; got.pickedIndices.length; i++) {
    sum += arr[got.pickedIndices[i]];
    if (i &gt; 0) assert.ok(got.pickedIndices[i] - got.pickedIndices[i - 1] &gt;= 2);
  }
  if (n &gt;= 2 &amp;&amp; got.pickedIndices.length &gt;= 2) {
    assert.ok(!(got.pickedIndices[0] === 0 &amp;&amp; got.pickedIndices[got.pickedIndices.length - 1] === n - 1));
  }
  assert.equal(sum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const items = Array.from({ length: n }, (_, i) =&gt; ({
    id: 'I' + i,
    weight: 1 + Math.floor(rng() * 8),
    value: 1 + Math.floor(rng() * 20),
  }));
  const cap = 1 + Math.floor(rng() * 18);
  const got = packSprintKnapsack(items, cap);
  const exp = refKnapsackBrute(items, cap);
  assert.equal(got.maxValue, exp, 'Knapsack mismatch cap=' + cap);
  const byId = new Map(items.map((x) =&gt; [x.id, x]));
  let wSum = 0;
  let vSum = 0;
  for (const id of got.pickedIds) {
    wSum += byId.get(id).weight;
    vSum += byId.get(id).value;
  }
  assert.equal(wSum, got.totalWeight);
  assert.ok(wSum &lt;= cap);
  assert.equal(vSum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 12);
  const jumps = Array.from({ length: n }, () =&gt; Math.floor(rng() * 4));
  const got = planLabHops(jumps);
  const exp = refJumpDp(jumps);
  assert.deepEqual(got, exp, 'Jump mismatch on ' + JSON.stringify(jumps));
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const ivs = Array.from({ length: n }, () =&gt; {
    const s = Math.floor(rng() * 12);
    const len = 1 + Math.floor(rng() * 6);
    return [s, s + len];
  });
  const got = scheduleMaxLabSessions(ivs);
  const expMaxKept = refIntervalBrute(ivs);
  assert.equal(got.kept.length, expMaxKept, 'Interval mismatch on ' + JSON.stringify(ivs));
  assert.equal(got.removedCount, n - expMaxKept);
  for (let i = 1; i &lt; got.kept.length; i++) {
    assert.ok(got.kept[i][0] &gt;= got.kept[i - 1][1]);
  }
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 2 entries to CUSTOM_EDGE_CASES in bench.mjs'
);
for (const c of CUSTOM_EDGE_CASES) c.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Climbing Stairs — Naive Recursion vs Memo vs Tabulation vs Rolling O(1) (Lesson 9.1) ---

function climbNaiveCount(n) {
  let calls = 0;
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    return f(k - 1) + f(k - 2);
  }
  return { ways: f(n), calls };
}

function climbMemoCount(n) {
  let calls = 0;
  const memo = new Int32Array(n + 1).fill(-1);
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    if (memo[k] !== -1) return memo[k];
    memo[k] = f(k - 1) + f(k - 2);
    return memo[k];
  }
  return { ways: f(n), calls };
}

function climbTable(n) {
  const dp = new Int32Array(n + 1);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i &lt;= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}

console.log('&#92;n--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---');
for (const n of [10, 20, 30, 36]) {
  const t0 = performance.now();
  const rN = climbNaiveCount(n);
  const msN = (performance.now() - t0).toFixed(2);

  const t1 = performance.now();
  const rM = climbMemoCount(n);
  const msM = (performance.now() - t1).toFixed(3);

  const t2 = performance.now();
  const rT = climbTable(n);
  const msT = (performance.now() - t2).toFixed(3);

  const t3 = performance.now();
  const rB = countUpgradePlans(n);
  const msB = (performance.now() - t3).toFixed(3);

  assert.equal(rN.ways, rM.ways);
  assert.equal(rM.ways, rT);
  assert.equal(BigInt(rT), rB);
  console.log(
    'n=' + String(n).padStart(2) +
    ' | naive: calls=' + String(rN.calls).padStart(8) + ' (' + msN + 'ms)' +
    ' | memo: calls=' + String(rM.calls).padStart(2) + ' (' + msM + 'ms)' +
    ' | table: (' + msT + 'ms) | rollingBigInt=' + rB + ' (' + msB + 'ms)'
  );
}
let fA = 1;
let fB = 1;
for (let i = 2; i &lt;= 80; i++) {
  const next = fA + fB;
  fA = fB;
  fB = next;
}
console.log('Precision check n=80 | JS Number=' + fB + ' | exact BigInt=' + countUpgradePlans(80));

// --- Benchmark 2: Automated Greedy Counterexample Finder (Lesson 9.5) + LIS O(n^2) vs O(n log n) (Lesson 9.2) ---

function greedyCoinCount(coinsDesc, amount) {
  let rem = amount;
  let used = 0;
  for (const c of coinsDesc) {
    const take = Math.floor(rem / c);
    used += take;
    rem -= take * c;
  }
  return rem === 0 ? used : -1;
}

console.log('&#92;n--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---');
const rngCoins = makeRng(2026);
let failSystems = 0;
let firstCe = null;
for (let s = 0; s &lt; 200; s++) {
  const a = 2 + Math.floor(rngCoins() * 11);
  const b = a + 1 + Math.floor(rngCoins() * 14);
  const coins = [1, a, b];
  const coinsDesc = [b, a, 1];
  let broken = false;
  for (let amt = 1; amt &lt;= 60; amt++) {
    const g = greedyCoinCount(coinsDesc, amt);
    const d = minQuotaBundles(coins, amt);
    if (g !== d) {
      broken = true;
      if (!firstCe) firstCe = { coins, amt, greedy: g, dp: d };
      break;
    }
  }
  if (broken) failSystems++;
}
console.log(
  'Non-canonical systems found: ' + failSystems + '/200' +
  ' | first counterexample: coins=' + JSON.stringify(firstCe.coins) +
  ' amount=' + firstCe.amt + ' greedy=' + firstCe.greedy + ' vs dp=' + firstCe.dp
);

function lisQuadratic(nums) {
  const n = nums.length;
  const dp = new Int32Array(n).fill(1);
  let best = 0;
  for (let i = 0; i &lt; n; i++) {
    for (let j = 0; j &lt; i; j++) {
      if (nums[j] &lt; nums[i] &amp;&amp; dp[j] + 1 &gt; dp[i]) dp[i] = dp[j] + 1;
    }
    if (dp[i] &gt; best) best = dp[i];
  }
  return best;
}

console.log('&#92;n--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---');
const rngLis = makeRng(777);
for (const n of [500, 2000, 5000]) {
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rngLis() * 100000));
  const tQ = performance.now();
  const lenQ = lisQuadratic(arr);
  const msQ = (performance.now() - tQ).toFixed(2);

  const tL = performance.now();
  const resL = longestMetricTrend(arr);
  const msL = (performance.now() - tL).toFixed(2);

  assert.equal(lenQ, resL.length);
  console.log('n=' + String(n).padStart(4) + ' lisLen=' + lenQ + ' | O(n^2): ' + msQ + 'ms | O(n log n): ' + msL + 'ms');
}

// --- Benchmark 3: 2D LCS Memo Key Overhead — String Key vs Numeric Map vs Int32Array vs 2-Row Table (Lesson 9.4) ---

function makeDna(len, seed) {
  const r = makeRng(seed);
  const alpha = 'ACGT';
  let out = '';
  for (let i = 0; i &lt; len; i++) out += alpha[Math.floor(r() * 4)];
  return out;
}

function lcsMemoStringKey(a, b) {
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i + ',' + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoNumKey(a, b) {
  const stride = b.length + 1;
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i * stride + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoTypedArray(a, b) {
  const n = a.length;
  const m = b.length;
  const stride = m + 1;
  const memo = new Int32Array((n + 1) * stride).fill(-1);
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const idx = i * stride + j;
    if (memo[idx] !== -1) return memo[idx];
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo[idx] = ans;
    return ans;
  }
  return f(n, m);
}

function lcsTwoRowTable(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

console.log('&#92;n--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---');
const dnaA = makeDna(600, 101);
const dnaB = makeDna(600, 202);
const tS = performance.now();
const ansS = lcsMemoStringKey(dnaA, dnaB);
const msS = (performance.now() - tS).toFixed(2);

const tN = performance.now();
const ansN = lcsMemoNumKey(dnaA, dnaB);
const msN = (performance.now() - tN).toFixed(2);

const tA = performance.now();
const ansA = lcsMemoTypedArray(dnaA, dnaB);
const msA = (performance.now() - tA).toFixed(2);

const tR = performance.now();
const ansR = lcsTwoRowTable(dnaA, dnaB);
const msR = (performance.now() - tR).toFixed(2);

assert.equal(ansS, ansN);
assert.equal(ansN, ansA);
assert.equal(ansA, ansR);
console.log(
  'LCS=' + ansR +
  ' | string-key Map: ' + msS + 'ms' +
  ' | int-key Map: ' + msN + 'ms' +
  ' | flat Int32Array memo: ' + msA + 'ms' +
  ' | 2-row bottom-up: ' + msR + 'ms'
);

// --- Benchmark 4: Regex Backtracking Explosion (ReDoS) vs O(n*m) DP Table (Lesson 9.6) ---

function regexNaiveCount(s, p) {
  let calls = 0;
  function dfs(i, j) {
    calls++;
    if (j === p.length) return i === s.length;
    const firstMatch = i &lt; s.length &amp;&amp; (p[j] === '.' || p[j] === s[i]);
    if (j + 1 &lt; p.length &amp;&amp; p[j + 1] === '*') {
      return dfs(i, j + 2) || (firstMatch &amp;&amp; dfs(i + 1, j));
    }
    return firstMatch &amp;&amp; dfs(i + 1, j + 1);
  }
  return { matched: dfs(0, 0), calls };
}

console.log('&#92;n--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---');
const pat = 'b*b*b*b*b*b*c';
for (const k of [14, 18, 22, 26]) {
  const text = 'b'.repeat(k) + 'z';
  const tNaive = performance.now();
  const rNaive = regexNaiveCount(text, pat);
  const msNaive = (performance.now() - tNaive).toFixed(2);

  const tDp = performance.now();
  const rDp = matchSimpleRegex(text, pat);
  const msDp = (performance.now() - tDp).toFixed(3);

  assert.equal(rNaive.matched, false);
  assert.equal(rDp, false);
  const cells = (text.length + 1) * (pat.length + 1);
  console.log(
    'k=' + k +
    ' | naive-backtrack: calls=' + String(rNaive.calls).padStart(7) + ' (' + msNaive + 'ms)' +
    ' | DP table: cells=' + cells + ' (' + msDp + 'ms)'
  );
}</code></pre>
  <p><strong>4. Reference <code>giai/NOTES.md</code>:</strong></p>
  <pre><code class="language-text"># Lab 9 Engineering Notes (Reference Example)

## 9A
- Root cause: &#96;countStrideWaysBuggy&#96; checked &#96;if (memo[k])&#96; instead of &#96;memo.has(k)&#96; (or &#96;memo[k] !== undefined&#96;), so every cached &#96;0&#96; looked like a cache miss and recomputed exponentially (&#96;57,313&#96; calls on &#96;n = 61&#96; instead of &#96;&lt;= 60&#96;). Meanwhile, &#96;minCentsInt32Buggy&#96; filled an &#96;Int32Array&#96; with &#96;2147483647&#96; (&#96;INT32_MAX&#96;), so &#96;(dp[a - c] + 1) | 0&#96; overflowed to &#96;-2147483648&#96; on unreachable subproblems like &#96;coins = [4, 6], amount = 5&#96; and won every comparison.
- Fix: Use &#96;Map&#96; with &#96;memo.has(k)&#96; (or &#96;Int32Array&#96; filled with &#96;-1&#96;) so cached &#96;0&#96; hits in O(1), and use sentinel &#96;amount + 1&#96; in &#96;minCentsInt32Buggy&#96; (checking &#96;dp[amount] &gt; amount ? -1 : dp[amount]&#96;).

## 9B
- Root cause: &#96;canSplitWorkloadBuggy&#96; ran the 1D 0/1 knapsack inner loop FORWARD (&#96;s = w..half&#96;), letting &#96;dp[s - w]&#96; already include the current item &#96;w&#96; and reuse it (turning &#96;[2, 4, 10]&#96; into &#96;true&#96; by reusing &#96;2&#96; four times on the &#96;w = 2&#96; iteration: &#96;2 + 2 + 2 + 2 = 8&#96;). &#96;countComboBundlesBuggy&#96; put &#96;amount&#96; in the outer loop and &#96;coins&#96; in the inner loop, counting ordered sequences (&#96;6&#96; on &#96;[2, 3, 5], 8&#96;) instead of unordered combinations (&#96;3&#96;).
- Fix: Run the 0/1 knapsack inner loop BACKWARD (&#96;s = half..w&#96;) so &#96;dp[s - w]&#96; still refers to the previous row (without &#96;w&#96;), and put &#96;coins&#96; in the OUTER loop and &#96;amount&#96; in the INNER loop for unordered Coin Change II combinations.

## 9C
- Root cause: &#96;stockCooldownBuggy&#96; only tracked two states (&#96;hold&#96;, &#96;free&#96;), omitting the mandatory 1-day post-sale cooldown state; on &#96;[2, 5, 7, 1, 6]&#96; it sold at &#96;7&#96; and immediately bought at &#96;1&#96; (&#96;10&#96; instead of &#96;8&#96;). &#96;editDistanceTwoRowBuggy&#96; reused two rolling rows without resetting &#96;cur[0] = i&#96; at the start of each row &#96;i&#96;, leaving stale column-0 values from two rows earlier and returning wrong distances on &#96;('abcdef', 'x')&#96;.
- Fix: Add the third state &#96;sold&#96; (&#96;nextHold = max(hold, rest - p)&#96;, &#96;nextSold = hold + p&#96;, &#96;nextRest = max(rest, sold)&#96;, updated simultaneously from yesterday's values) and assign &#96;cur[0] = i&#96; at the start of every outer loop iteration in 2-row Edit Distance.

## 9D
- Root cause: &#96;scheduleSessionsByStartBuggy&#96; sorted by start time, letting a long early interval &#96;[1, 12]&#96; block three short sessions (&#96;1&#96; kept instead of &#96;3&#96;). &#96;findStartNoTotalBuggy&#96; omitted the global &#96;total &gt;= 0&#96; check, returning &#96;2&#96; instead of &#96;-1&#96; when total gas &#96;&lt;&#96; total cost (&#96;[1, 2, 3]&#96; vs &#96;[2, 3, 2]&#96;). &#96;suggestAssigneeBuggy&#96; scanned &#96;allAccounts&#96; instead of &#96;projectMembers&#96; (leaking hidden account &#96;'sec_admin'&#96; on &#96;'sec_admn'&#96; — user enumeration) and allowed edit distance &#96;2&#96; on 3-letter inputs (&#96;'tip'&#96; matched &#96;'type'&#96;).
- Fix: Sort intervals by END time ascending (exchange argument), return &#96;total &gt;= 0 ? start : -1&#96; in Gas Station, and restrict "Did you mean" candidates strictly to &#96;projectMembers&#96; (prefix check first, then OSA distance &#96;&lt;= 1&#96; if &#96;min(q.length, name.length) &lt;= 3&#96; else &#96;&lt;= 2&#96;, matching &#96;src/services/work/jql.ts&#96;).

## Benchmark 1
- Naive recursion explodes at ~&#96;1.618^n&#96; (&#96;177&#96; → &#96;21,891&#96; → &#96;2,692,537&#96; → &#96;48,315,633&#96; calls at &#96;n = 36&#96;, taking ~205ms), whereas memoization cuts it to &#96;2n - 1&#96; (&#96;71&#96; calls, sub-millisecond) and bottom-up / rolling variables drop recursion completely. At &#96;n = 80&#96;, IEEE-754 &#96;Number&#96; drifts to &#96;37889062373143900&#96; (off by 6), proving why &#96;BigInt&#96; (or modulo &#96;10^9 + 7&#96;) is required past &#96;n = 78&#96;.

## Benchmark 2
- Automated counterexample scanning found &#96;128/200&#96; random 3-coin systems &#96;{1, a, b}&#96; where greedy fails, immediately surfacing &#96;[1, 9, 16]&#96; at &#96;amount = 18&#96; (&#96;greedy = 3&#96; via &#96;16+1+1&#96; vs &#96;dp = 2&#96; via &#96;9+9&#96;). On LIS, &#96;O(n log n)&#96; with &#96;tails[] + firstTrue&#96; stayed under &#96;0.5ms&#96; at &#96;n = 5,000&#96; while &#96;O(n^2)&#96; climbed to ~&#96;40ms&#96; (~90x slower on the author's machine).

## Benchmark 3
- All four LCS implementations have identical &#96;O(n * m)&#96; complexity (&#96;360,000&#96; states, &#96;LCS = 393&#96;), yet constant factors differ by &gt;40x: &#96;string-key Map&#96; (&#96;~127ms&#96;) allocates and hashes hundreds of thousands of strings, &#96;int-key Map&#96; (&#96;~51ms&#96;) drops string allocations, flat &#96;Int32Array&#96; memo (&#96;~6ms&#96;) removes hash-table overhead (~21x faster than string keys), and &#96;2-row bottom-up&#96; (&#96;~2.85ms&#96;) removes recursion too while cutting memory to &#96;O(m)&#96;.

## Benchmark 4
- On pattern &#96;b*b*b*b*b*b*c&#96;, naive recursive backtracking climbs from &#96;93,023&#96; calls (&#96;k = 14&#96;) to &#96;2,013,759&#96; calls (&#96;k = 26&#96;), whereas the &#96;O(n * m)&#96; DP table fills only &#96;392&#96; cells in &#96;&lt; 0.05ms&#96; (&gt;5,000x fewer operations). In production (like &#96;thiNoiThuan.ts&#96; on &#96;cuongthai.com&#96;), defend against ReDoS by avoiding nested quantifiers, capping input length before any quadratic/regex check, and using linear-time engines or DP tables.</code></pre>
  <p><strong>5. Real output of full 16-test run + 200 differential trials + 4 benchmarks (measured on macOS arm64, Node v26.8.1):</strong></p>
  <div class="out">✔ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (0.535833ms)
✔ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.123125ms)
✔ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.116875ms)
✔ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (1.035667ms)
✔ Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost (1.199125ms)
✔ Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback) (0.566625ms)
✔ Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order) (0.156958ms)
✔ Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction) (0.214041ms)
✔ Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence) (0.1815ms)
✔ Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state) (0.108083ms)
✔ Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard) (0.212083ms)
✔ Task 3.2: computeEditScript (Levenshtein + valid ops traceback) (0.196ms)
✔ Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq (0.231625ms)
✔ Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary) (0.136709ms)
✔ Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort) (0.160167ms)
✔ Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS) (0.181292ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.488583</div>
  <div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---
n=10 | naive: calls=     177 (0.03ms) | memo: calls=19 (0.023ms) | table: (0.011ms) | rollingBigInt=89 (0.017ms)
n=20 | naive: calls=   21891 (0.19ms) | memo: calls=39 (0.007ms) | table: (0.003ms) | rollingBigInt=10946 (0.001ms)
n=30 | naive: calls= 2692537 (11.47ms) | memo: calls=59 (0.014ms) | table: (0.006ms) | rollingBigInt=1346269 (0.002ms)
n=36 | naive: calls=48315633 (205.65ms) | memo: calls=71 (0.041ms) | table: (0.002ms) | rollingBigInt=24157817 (0.002ms)
Precision check n=80 | JS Number=37889062373143900 | exact BigInt=37889062373143906

--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---
Non-canonical systems found: 128/200 | first counterexample: coins=[1,9,16] amount=18 greedy=3 vs dp=2

--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---
n= 500 lisLen=40 | O(n^2): 0.83ms | O(n log n): 0.26ms
n=2000 lisLen=81 | O(n^2): 5.16ms | O(n log n): 0.29ms
n=5000 lisLen=134 | O(n^2): 39.54ms | O(n log n): 0.44ms

--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---
LCS=393 | string-key Map: 127.27ms | int-key Map: 50.79ms | flat Int32Array memo: 6.12ms | 2-row bottom-up: 2.85ms

--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---
k=14 | naive-backtrack: calls=  93023 (1.11ms) | DP table: cells=224 (0.176ms)
k=18 | naive-backtrack: calls= 311695 (5.30ms) | DP table: cells=280 (0.035ms)
k=22 | naive-backtrack: calls= 851759 (8.75ms) | DP table: cells=336 (0.048ms)
k=26 | naive-backtrack: calls=2013759 (20.65ms) | DP table: cells=392 (0.036ms)</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Delete and Earn for sparse <code>10^9</code> values (<code>LC 740</code>, Medium — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">Lesson 9.4</a>):</strong> Add <code>maxQuotaPointsSparse(values)</code> to <code>lab9.mjs</code> where values can be up to <code>1,000,000,000</code> (so allocating an array of length <code>max + 1</code> crashes with OOM). Aggregate total points per unique value in a <code>Map</code>, sort the unique keys ascending, and apply House Robber DP where consecutive keys (<code>keys[i] === keys[i - 1] + 1</code>) conflict while gaps &gt; 1 add freely in O(n log n) time and O(u) space. <strong>Done when:</strong> <code>[2, 2, 3, 3, 3, 4]</code> returns <code>9</code>, <code>[1, 1, 1, 2, 4, 5, 5, 5, 6]</code> returns <code>18</code>, and <code>[1_000_000_000, 1_000_000_000, 999_999_999, 500_000_000]</code> returns <code>2_500_000_000</code> without allocating a <code>max + 1</code> array (self-check: running with values up to <code>1_000_000_000</code> finishes cleanly in O(u) memory without throwing an out-of-memory error).</li>
  <li><strong>Target Sum via Algebraic Reduction (<code>LC 494</code>, Medium — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Lesson 9.6</a>):</strong> Add <code>countTargetSignWays(nums, target)</code> that reduces <code>P - M = target</code> and <code>P + M = sum</code> to <code>P = (sum + target) / 2</code>, then counts subsets summing to <code>P</code> using a 1D backward-loop 0/1 knapsack. Handle zeros (<code>[0, 0, 1]</code>, <code>target = 1</code> → <code>4</code>, because <code>+0</code> and <code>-0</code> are distinct), odd <code>sum + target</code>, and <code>Math.abs(target) &gt; sum</code>. <strong>Done when:</strong> <code>([2, 1, 3], 0)</code> → <code>2</code>, <code>([0, 0, 1], 1)</code> → <code>4</code>, <code>([7], -7)</code> → <code>1</code>, <code>([1, 2, 3], 5)</code> → <code>0</code>, and 100 seeded trials match a <code>2^n</code> brute-force referee with 0 mismatches.</li>
  <li><strong>Partition Labels (<code>LC 763</code>) &amp; Interleaving Log Streams in O(m) space (<code>LC 97</code> — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Lesson 9.6</a>):</strong> Add <code>partitionLogBatches(str)</code> (two-pass greedy using <code>last[ch]</code>, cutting whenever <code>i === end</code>) and <code>isInterleavedLog(s1, s2, s3)</code> compressed to a single 1D <code>Uint8Array(m + 1)</code> rolling row. <strong>Done when:</strong> <code>partitionLogBatches('abacdcdefe')</code> returns <code>[3, 4, 3]</code>, <code>partitionLogBatches('eccbbbbdec')</code> returns <code>[10]</code>, <code>isInterleavedLog('aab', 'ab', 'abaab')</code> returns <code>true</code> (passing the greedy dead-end trap), and <code>isInterleavedLog('ab', 'cd', 'adbc')</code> returns <code>false</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where Chapter 9 lives in real production systems:</strong> Every pattern in this lab maps directly to real code inside <code>cuongthai.com</code> and backend engineering work: (1) <strong>memoization = caching with complete keys</strong> (in <code>src/routes/gifs.routes.ts</code>, adding pagination required expanding the cache key to <code>query@offset</code> — missing a state dimension returns stale wrong answers in both caches and DP); (2) <strong>bounded 2D DP</strong> (<code>desktop/src/main/agent/diff.ts</code> caps LCS at <code>TRAN_O = 4_000_000</code> cells and <code>src/services/ctlanguage/thiNoiThuan.ts</code> caps input length before running O(n·m) LCS so untrusted inputs cannot freeze Node's single-threaded event loop); (3) <strong>security-scoped fuzzy matching</strong> (<code>src/services/work/jql.ts</code> runs Damerau-Levenshtein OSA strictly on <code>ctx.members</code> with a short-word <code>&lt;= 1</code> cutoff to avoid leaking hidden accounts); and (4) <strong>knowing when textbook optimality optimizes the wrong product goal</strong> (<code>src/services/work/ai.service.ts › planSprint</code> deliberately chooses greedy rank-first fitting over 0/1 knapsack so high-priority bugs are never dropped just to pack one extra story point).</p>
<p><strong>Three common interview questions with concise sample answers:</strong></p>
<ul>
  <li><strong>Q1: "How do you decide between backtracking, DP, and greedy when reading an unfamiliar prompt?"</strong><br><em>Sample answer:</em> "I sketch the recursive brute force first. If subproblem parameters never repeat — or the prompt asks to enumerate every valid arrangement — it is backtracking with pruning. If the same small parameters repeat across branches, it has overlapping subproblems, so DP applies and I state the 4 sentences (state, transition, base case, order). Before writing a table, I check if a single local choice is provably safe via an exchange argument or greedy-stays-ahead; if I find even one small counterexample, I stay with DP."</li>
  <li><strong>Q2: "When compressing 0/1 knapsack to one 1D array, why must the inner capacity loop run backwards — and what happens if you forget?"</strong><br><em>Sample answer:</em> "In 0/1 knapsack, row <code>i</code> must only read row <code>i - 1</code> (before item <code>i</code> was considered). Running capacity downwards ensures <code>dp[c - w]</code> still holds the previous row's value when computing <code>dp[c]</code>. Running upwards reads the already-updated <code>dp[c - w]</code> from the current row, allowing the same item to be picked multiple times — silently solving unbounded knapsack instead."</li>
  <li><strong>Q3: "Why does a top-down LCS using <code>memo.get(i + ',' + j)</code> sometimes hit Time Limit Exceeded when the Big-O is still O(n·m)?"</strong><br><em>Sample answer:</em> "Big-O hides constant factors and memory overhead. Building and hashing a new string at every state allocates millions of temporary strings and triggers garbage collection — measured ~20× slower than a flat <code>Int32Array</code> indexed by <code>i * (m + 1) + j</code> and ~40× slower than a 2-row bottom-up table, plus top-down recursion risks stack overflow when <code>n + m</code> exceeds ~7,000–10,000 frames in Node."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dynamic programming (DP)</span><span class="v">Solving a problem by combining optimal answers to smaller overlapping subproblems, storing each subproblem's result once.</span></div>
  <div class="kv"><span class="k">Memoisation vs Tabulation</span><span class="v">Top-down recursion with a cache vs bottom-up iterative table filling in topological dependency order.</span></div>
  <div class="kv"><span class="k">Rolling variables / rolling array</span><span class="v">Keeping only the 1–2 previous entries or rows read by the transition to cut memory from O(n) to O(1) or O(n·m) to O(m).</span></div>
  <div class="kv"><span class="k">Traceback (reconstruction)</span><span class="v">Walking backwards through a completed DP table to recover the actual chosen items, subsequence, or edit script.</span></div>
  <div class="kv"><span class="k">State machine DP</span><span class="v">Modeling discrete modes (such as <code>hold</code>, <code>sold</code>, <code>rest</code>) as named states with simultaneous transitions per step.</span></div>
  <div class="kv"><span class="k">Canonical coin system</span><span class="v">A denomination set where greedy largest-first change is always optimal (real currencies are designed this way; arbitrary sets need DP).</span></div>
  <div class="kv"><span class="k">Exchange argument &amp; stays ahead</span><span class="v">The two standard interview proofs showing a greedy choice can never be beaten by any optimal solution.</span></div>
  <div class="kv"><span class="k">ReDoS (Regex Denial of Service)</span><span class="v">Catastrophic exponential backtracking in regex engines on crafted inputs, prevented by DP/automata engines, non-nested quantifiers, and input length caps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Speak the 4 sentences (<strong>State · Transition · Base case · Order + Answer</strong>) before coding any DP problem — most interview bugs happen because <code>dp[...]</code> was never defined precisely.</li>
  <li>Watch the silent DP killers: truthy <code>if (memo[k])</code> on zero answers, 32-bit <code>MAX_VALUE + 1</code> overflow (use <code>amount + 1</code>), forward 1D 0/1 knapsack loops, swapped Coin Change II loop order, stale rolling-row <code>cur[0]</code>, and string memo keys.</li>
  <li>Keep the full DP table when you must reconstruct choices (House Robber indices, LCS diff lines, Edit Distance script, 0/1 Knapsack items); compress to O(1) or O(m) rolling memory when only the value is needed.</li>
  <li>Never trust a greedy rule without a proof and a randomized stress test — our 200-system scan broke greedy on <code>128/200</code> coin systems immediately, while 200 differential trials confirmed Jump Game and End-Time Interval Scheduling against DP/brute force with 0 mismatches.</li>
  <li>Apply Chapter 9 defensively in production: cap <code>n·m</code> (like <code>TRAN_O = 4_000_000</code>), scope "Did you mean" candidates strictly to visible members, and replace backtracking regexes with DP/linear matchers.</li>
  <li>Next step: complete <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-7-quiz">9.7 — Chapter 9 Quiz</a>, then move to <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Chapter 10 — Performing in the interview</a>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Official reference for node --test, reporters, and --test-name-pattern used throughout this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN JavaScript Reference</span><span class="lc-sub">Official reference for BigInt, Int32Array, Uint8Array, Map, and Set used for DP tables and precision-safe rolling variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Lab thực hành 9 · Quy hoạch động &amp; Tham lam</span>
<h2>Tự tay dựng và sửa bộ tối ưu định mức, diff dòng, sửa chính tả &amp; xếp lịch LabFlow</h2>
<p class="lead">Quy hoạch động (dynamic programming — DP) và tham lam (greedy) là ranh giới tách người "học thuộc đề" khỏi kỹ sư thật sự suy ra được trạng thái, công thức chuyển và chứng minh dưới áp lực thời gian. Chỉ một dòng <code>if (memo[k])</code> kiểu truthy, một vòng lặp trong chạy xuôi ở cái túi 0/1, một chiều trạng thái ngày nghỉ bị thiếu, hay một khoá sắp xếp tham lam chưa chứng minh đều qua êm các ví dụ mẫu rồi sập ở test ẩn hoặc trên production. Trong lab này, bạn sẽ tự tay cài đặt 20 hàm DP và tham lam cốt lõi của Chương 9 cho LabFlow, chẩn đoán và vá 4 sự cố production thật (kể cả lỗ hổng dò tên tài khoản ở ô "Did you mean"), rồi kiểm chứng bằng 200 ca đối chiếu có seed và 4 phép đo hiệu năng thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sang tuần 9 của <strong>LabFlow</strong> (hệ thống backend Node.js đồ án SWP391 tại FPTU quản lý đặt phòng lab, gói định mức, so sánh tệp cấu hình và xếp ca thực hành), đội bạn phải bàn giao bộ tối ưu và so khớp văn bản. Từng mô-đun đều nối thẳng với các thành phần thật đang chạy trên <code>cuongthai.com</code> — khoá cache memo <code>query@offset</code> trong <code>src/routes/gifs.routes.ts</code>, phép diff theo dòng bằng LCS có trần <code>TRAN_O = 4_000_000</code> trong <code>desktop/src/main/agent/diff.ts</code> và gộp ba chiều trong <code>src/services/work/collabRules.ts</code>, bộ gợi ý "Did you mean" bằng Damerau-Levenshtein chỉ tìm trong thành viên dự án ở <code>src/services/work/jql.ts</code>, bộ lập sprint tham lam theo rank so với cái túi 0/1 trong <code>src/services/work/ai.service.ts</code> (<code>planSprint</code>), và trần độ dài đầu vào chống ReDoS / DP bậc hai trong <code>src/services/ctlanguage/thiNoiThuan.ts</code> — đồng thời luyện đúng các mẫu DP và tham lam hay ra nhất trong vòng <strong>Online Assessment (OA — bài test coding trực tuyến)</strong> và phỏng vấn <strong>OJT (On-the-Job Training — thực tập doanh nghiệp)</strong> / Intern backend. <em>(Ký hiệu như <code>LC 322</code> chỉ bài số 322 trên LeetCode.)</em></p>
<p>Hãy dành <strong>4–6 giờ</strong> (~3,5–4,5 giờ nếu bạn đã quen lập bảng DP; dự trù <strong>5–6 giờ</strong> nếu mới học Chương 9 lần đầu), chia gọn thành <strong>3 phiên</strong>: <strong>Phiên 1</strong> làm Nhiệm vụ 1–2 (~90–120 phút), <strong>Phiên 2</strong> làm Nhiệm vụ 3–4 (~100–140 phút, tới khi <code>lab9.test.mjs</code> xanh 12/12 — nếu lần đầu đi chậm, bạn có thể tách riêng truy vết <code>computeEditScript</code> và <code>matchSimpleRegex</code> sang lượt ôn kèm Gợi ý 3), và <strong>Phiên 3</strong> làm Nhiệm vụ 5–6 (~60–80 phút). Mỗi nhiệm vụ rèn trực tiếp một bài nền của Chương 9: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">9.1 Quy hoạch động từ số 0: đệ quy, nhớ, bảng, hai biến</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">9.2 Quy hoạch động một chiều</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">9.3 Quy hoạch động hai chiều</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">9.4 Nhận ra quy hoạch động và nói trạng thái trước khi code</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">9.5 Tham lam: khi nào đúng, khi nào sai</a>, và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">9.6 Bộ luyện 9</a>. Bài cũng nối lại bảng giới hạn <code>n</code> từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Bài 0.1</a>, khuôn nhị phân bất biến <code>firstTrue</code> từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Bài 4.1</a>, giới hạn ngăn xếp đệ quy từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Bài 5.2</a>, duyệt theo tầng BFS từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Bài 7.2</a>, và phân biệt bài toán con gối nhau với quay lui ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Bài 8.1</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · DP 1D nền (~45–60 phút)</span><span class="lz-v">Trượt hai biến <code>BigInt</code> (<code>countUpgradePlans</code> LC 70), tối thiểu phí bậc (<code>minMaintenanceCost</code> LC 746), truy vết chỉ số ca thẳng &amp; vòng tròn (<code>maxShiftEarnings</code> LC 198/213), lính canh an toàn <code>target + 1</code> (<code>minQuotaBundles</code> LC 322), và đổi thứ tự hai vòng lặp tổ hợp vs dãy có thứ tự (<code>countPaymentPlans</code> LC 518/377 — Bài 9.1 &amp; 9.2).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Tiền tố, LIS &amp; Trạng thái (~50–65 phút)</span><span class="lz-v">Xử lý bẫy số <code>'0'</code> trong <code>countDecodeMessages</code> (LC 91), tách từ có khôi phục trong <code>segmentLogQuery</code> (LC 139), LIS O(n log n) dùng <code>firstTrue</code> + mảng <code>parent</code> (<code>longestMetricTrend</code> LC 300), Kadane hai trạng thái <code>hi/lo</code> (<code>maxAmplifierProduct</code> LC 152), và máy 3 trạng thái có ngày nghỉ (<code>maxCooldownProfit</code> LC 309 — Bài 9.2, 9.4 &amp; 9.6).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · DP 2D &amp; Khoảng (~60–80 phút)</span><span class="lz-v">Cuốn 1 hàng cho lưới có vật cản (<code>countGridRoutes</code> LC 62/63), chặn trần <code>TRAN_O = 4_000_000</code> và truy vết diff dòng (<code>diffLineMatch</code> LC 1143), sinh danh sách phép sửa ngắn nhất (<code>computeEditScript</code> LC 72), cái túi 0/1 có khôi phục (<code>packSprintKnapsack</code>), trạng thái "kết thúc tại (r, c)" (<code>largestOpenSquare</code> LC 221), và DP khoảng đi ngược từ dưới lên (<code>longestPalindromicSubseq</code> LC 516 — Bài 9.3, 9.4 &amp; 9.6).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · Tham lam &amp; Regex DP (~45–60 phút)</span><span class="lz-v">Gộp Jump Game I &amp; II dừng ở <code>n - 2</code> (<code>planLabHops</code> LC 55/45), kiểm tổng xăng + đặt lại điểm xuất phát (<code>findCircuitStart</code> LC 134), sắp theo điểm kết thúc giữ nhiều ca lab nhất (<code>scheduleMaxLabSessions</code> LC 435), và bộ khớp regex O(n·m) miễn nhiễm ReDoS (<code>matchSimpleRegex</code> LC 10 — Bài 9.5 &amp; 9.6).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố (~35–45 phút)</span><span class="lz-v">Tái hiện, chẩn đoán từ diff test trượt và vá 4 lỗi Chương 9 thật trong <code>incident-buggy.mjs</code> — memo truthy + tràn <code>Int32</code>, cái túi 0/1 chạy xuôi + đảo vòng Coin Change II, thiếu trạng thái ngày nghỉ + quên <code>cur[0] = i</code>, và luật tham lam sai + rò rỉ tài khoản ẩn ở "Did you mean" — rồi ghi biên bản vào <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; Đo thật (~25–35 phút)</span><span class="lz-v">Tự viết 4 trọng tài vét cạn/DP độc lập cùng ca biên tự chọn trong <code>bench.mjs</code>, vượt qua 200 ca đối chiếu có seed, đo 4 phép thử hiệu năng thật (ngây thơ vs nhớ vs BigInt, quét phản ví dụ xu + LIS, khoá memo LCS, quay lui regex vs bảng DP) và hoàn thiện <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho bốn ý khó nhất của chương:</strong> hãy hình dung <em>DP một chiều</em> như một hàng giấy nhớ trên bàn — bạn đếm <code>1+1+…+1 = 8</code> rồi thấy thêm <code>+1</code> thì đáp ngay <code>9</code> thay vì đếm lại từ đầu; mỗi tối chỉ cần nhìn tờ giấy của hôm qua và hôm kia. Hình dung <em>DP hai chiều</em> như một trang Excel mà mọi ô cùng dùng một công thức trỏ tới ô trên, ô trái hoặc ô chéo, và "thứ tự tính" chỉ là quy tắc điền những ô bị đọc TRƯỚC ô đọc chúng. Hình dung <em>chọn trạng thái</em> như tệp lưu game (save file): ghi bản tóm tắt nhỏ nhất của quá khứ mà tương lai cần (thiếu một chi tiết như ngày nghỉ là luật chơi sai; ghi quá thừa thì chẳng bao giờ lặp để dùng lại). Hình dung <em>tham lam vs DP</em> như quầy thu ngân căng-tin: lấy tờ lớn nhất trước luôn đúng với tiền Việt Nam (<code>1, 2, 5 × 10^k</code>), nhưng sai ngay với bộ xu <code>[1, 4, 6]</code> khi thối <code>8</code> — nên đừng bao giờ tin tham lam khi chưa có lập luận chứng minh và phép đối chiếu ngẫu nhiên.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi nói thành tiếng được đủ 4 câu hỏi DP (<strong>Trạng thái · Chuyển · Cơ sở · Thứ tự tính + Đáp án</strong>) trước khi viết code, và chuyển qua lại được giữa đệ quy, nhớ (memoisation), bảng (tabulation), biến trượt và truy vết lời giải.</li>
  <li>Tôi chọn đúng họ trạng thái (tiền tố, kết thúc tại đây, phần còn lại, hai chuỗi, cái túi 0/1, khoảng, lưới, máy trạng thái) và chặn được các lỗi DP im lặng (kiểm memo kiểu truthy, tràn 32-bit, sai chiều/thứ tự vòng lặp, thiếu chiều trạng thái, khoá memo dạng chuỗi).</li>
  <li>Tôi phân biệt được khi nào tham lam chứng minh được là tối ưu (lập luận đổi chỗ, tham lam luôn đi trước) với khi nào bắt buộc dùng DP, và biết viết stress test 10 dòng để tự tìm phản ví dụ trong vài giây.</li>
  <li>Tôi biết áp dụng bài học Chương 9 vào phòng thủ hệ thống thật (đặt trần <code>TRAN_O</code> cho LCS, thay regex quay lui bằng bảng DP chống ReDoS, và giới hạn danh sách gợi ý "Did you mean" theo quyền nhìn thấy để chống dò tên tài khoản).</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab</strong> (Phiên 1: Nhiệm vụ 1–2; Phiên 2: Nhiệm vụ 3–4 tới khi <code>lab9.test.mjs</code> xanh 12/12; Phiên 3: Nhiệm vụ 5–6):</p><ul><li><code>node --test --test-reporter=spec lab9.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, được chốt bằng <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>), in đủ 4 khối benchmark và thoát với mã 0.</li><li>Bạn đã tự tay điền đủ mọi mục trong <code>khoi-dau/NOTES.md</code> (<code>## 9A</code>–<code>## 9D</code> và <code>## Benchmark 1</code>–<code>## Benchmark 4</code>) bằng lời của mình dựa trên diff test và số đo thật.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ và một shell kiểu POSIX (Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows). Không cần cài gói ngoài, không <code>npm install</code>, không cần mạng. Mọi tệp khởi đầu dùng ES module chuẩn (<code>.mjs</code>) cùng mô-đun có sẵn <code>node:test</code> và <code>node:perf_hooks</code>. Nếu bạn muốn luyện thêm bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> xoá kiểu được; bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu trong một bước (dùng shell POSIX):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell không hiểu heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 báo lỗi <code>mkdir -p</code> — rồi chạy khối lệnh duy nhất bên dưới trong một thư mục làm việc trống để sinh thư mục <code>khoi-dau/</code> gồm đủ 6 tệp khởi đầu:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab9.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 9: Dynamic Programming &amp; Greedy)
// Run tests: node --test --test-reporter=spec lab9.test.mjs
// Before coding each DP function, answer the 4 questions aloud:
//   1) State      2) Transition      3) Base case      4) Order + Answer

// --- Task 1: From Recursion to Rolling Variables &amp; Core 1D DP (Lessons 9.1 &amp; 9.2) ---

export function countUpgradePlans(n) {
  // TODO: Climbing Stairs (LC 70) — each step upgrades 1 or 2 tiers; return exact BigInt ways for n &gt;= 0
  // Guard: throw RangeError if !Number.isInteger(n) || n &lt; 0
  // Base cases: n === 0 -&gt; 1n, n === 1 -&gt; 1n
  // Use O(n) time and O(1) space with two rolling BigInt variables (prev2, prev1)
  // Why BigInt? Java 32-bit int overflows at n = 46 and JS Number loses exact integers at fib(79)
  throw new Error('TODO: implement countUpgradePlans');
}

export function minMaintenanceCost(cost) {
  // TODO: Min Cost Climbing Stairs (LC 746) — cost[i] is fee to step ON tier i
  // You may start at tier 0 or tier 1 for free; top is immediately past the last tier (index n)
  // State: best(i) = min cost spent to stand on tier i (before paying cost[i])
  // Return min cost to reach top in O(n) time, O(1) space (return 0 if cost.length &lt;= 1)
  throw new Error('TODO: implement minMaintenanceCost');
}

export function maxShiftEarnings(payouts, circular = false) {
  // TODO: House Robber I (LC 198, circular = false) &amp; House Robber II (LC 213, circular = true)
  // No two adjacent shifts may be taken (when circular = true, index 0 and n - 1 are also adjacent)
  // Return { maxTotal, pickedIndices } where pickedIndices is ascending and sums to maxTotal
  // Edge cases: empty -&gt; { maxTotal: 0, pickedIndices: [] }; single shift [v] -&gt; { maxTotal: v, pickedIndices: [0] }
  // For straight line: build dp[] table and walk backwards to reconstruct pickedIndices
  // For circular (n &gt;= 2): run straight line on [0..n-2] and [1..n-1] (shift indices by +1 on slice B), return better
  throw new Error('TODO: implement maxShiftEarnings');
}

export function minQuotaBundles(bundleSizes, target) {
  // TODO: Coin Change (LC 322) — unlimited copies of each positive bundle size
  // Return fewest bundles summing to exact target, or -1 if impossible (target === 0 -&gt; 0)
  // Use safe sentinel (target + 1), NEVER Infinity/MAX_VALUE arithmetic that risks overflow in 32-bit languages
  throw new Error('TODO: implement minQuotaBundles');
}

export function countPaymentPlans(coins, amount, ordered = false) {
  // TODO: Coin Change II (LC 518, ordered = false) &amp; Combination Sum IV (LC 377, ordered = true)
  // State: dp[a] = number of ways to make amount a; base case dp[0] = 1
  // ordered = false (unordered combinations: 2+3 === 3+2) -&gt; coins in OUTER loop, amount in INNER loop
  // ordered = true  (ordered sequences: 2+3 !== 3+2)    -&gt; amount in OUTER loop, coins in INNER loop
  throw new Error('TODO: implement countPaymentPlans');
}

// --- Task 2: Prefix, Ending-Here, LIS O(n log n) &amp; State-Machine 1D DP (Lessons 9.2, 9.4 &amp; 9.6) ---

export function countDecodeMessages(digits) {
  // TODO: Decode Ways (LC 91) — '1'..'26' map to A..Z
  // State: dp[i] = ways to decode prefix digits[0..i); dp[0] = 1 (empty string -&gt; 0)
  // Rules: single digit valid iff '1'..'9' (never '0'); two digits valid iff 10..26 (never '06')
  // Use O(n) time and O(1) rolling space (prev2, prev1)
  throw new Error('TODO: implement countDecodeMessages');
}

export function segmentLogQuery(str, dict) {
  // TODO: Word Break with reconstruction (LC 139) — dict words may be reused unlimited times
  // Build a Set from dict and track maxWordLen so inner loop checks only j &gt;= i - maxWordLen
  // Keep dp[i] (boolean) and prev[i] (start index j of last word, -1 if none), dp[0] = true
  // Return { ok: true, words } where words.join('') === str and every word is in dict, or { ok: false, words: [] }
  throw new Error('TODO: implement segmentLogQuery');
}

export function longestMetricTrend(nums) {
  // TODO: Longest Increasing Subsequence O(n log n) with reconstruction (LC 300)
  // Strictly increasing (nums[a] &lt; nums[b]). Empty input -&gt; { length: 0, sequence: [] }
  // Reuse Chapter 4's binary search template firstTrue(0, tails.length, (i) =&gt; tails[i] &gt;= x)
  // Remember Lesson 9.2 trap: tails[] itself is NOT a valid subsequence!
  // Track tailIdx[lenPos] (original index of tail) and parent[i] (previous index in subsequence), then walk back
  // Return { length, sequence }
  throw new Error('TODO: implement longestMetricTrend');
}

export function maxAmplifierProduct(nums) {
  // TODO: Maximum Product Subarray (LC 152) — two-state Kadane
  // State: hi = max product ending at i, lo = min (most negative) product ending at i
  // Base case: hi = lo = best = nums[0] (NEVER init best = 0; single negative [-3] must return -3)
  // Compute nextHi and nextLo from yesterday's hi, lo BEFORE overwriting hi!
  throw new Error('TODO: implement maxAmplifierProduct');
}

export function maxCooldownProfit(prices) {
  // TODO: Best Time to Buy and Sell Stock with Cooldown (LC 309) — 3-state machine DP
  // States at end of day d:
  //   hold: holding 1 unit    | sold: sold today (must rest tomorrow)    | rest: free and allowed to buy tomorrow
  // Base before day 0: hold = -Infinity, sold = -Infinity, rest = 0 (empty prices -&gt; 0)
  // Update all 3 simultaneously from yesterday's values; return Math.max(sold, rest)
  throw new Error('TODO: implement maxCooldownProfit');
}

// --- Task 3: 2D DP Tables — Grids, Two Strings, 0/1 Knapsack &amp; Intervals (Lessons 9.3, 9.4 &amp; 9.6) ---

export function countGridRoutes(grid) {
  // TODO: Unique Paths II (LC 62 / LC 63) — 0 = open cell, 1 = obstacle; move only right or down
  // Use a single rolling row of length C (O(C) space): init row[0] = 1 (if grid[0][0] === 0)
  // For each cell (r, c): if grid[r][c] === 1 set row[c] = 0; else if (c &gt; 0) row[c] += row[c - 1]
  // Edge cases: empty grid or blocked start/end -&gt; 0
  throw new Error('TODO: implement countGridRoutes');
}

export function diffLineMatch(linesA, linesB) {
  // TODO: Longest Common Subsequence with traceback (LC 1143, mirrors desktop/src/main/agent/diff.ts)
  // Guard: if (linesA.length * linesB.length &gt; 4_000_000) throw RangeError (TRAN_O cap from cuongthai.com!)
  // Table size (n + 1) x (m + 1); row i corresponds to linesA[i - 1], col j to linesB[j - 1]
  // Walk back from (n, m) to reconstruct one valid longest common subsequence array
  // Return { length, common }
  throw new Error('TODO: implement diffLineMatch');
}

export function computeEditScript(a, b) {
  // TODO: Edit Distance / Levenshtein with traceback (LC 72, mirrors src/services/work/jql.ts)
  // Table size (n + 1) x (m + 1); base cases dp[i][0] = i, dp[0][j] = j
  // Walk back from (n, m) to build minimal edit script ops (excluding keeps):
  //   - { op: 'replace', from: a[i - 1], to: b[j - 1], index: i - 1 }
  //   - { op: 'delete', char: a[i - 1], index: i - 1 }
  //   - { op: 'insert', char: b[j - 1], index: i }
  // Return { distance, ops } (ops ordered from left to right; ops.length === distance)
  throw new Error('TODO: implement computeEditScript');
}

export function packSprintKnapsack(items, capacity) {
  // TODO: 0/1 Knapsack with item reconstruction (Lesson 9.3)
  // items: array of { id, weight, value } (weight &gt; 0, value &gt;= 0); each item used at most once
  // Build full (n + 1) x (capacity + 1) table so we can walk backwards to recover pickedIds (in input order)
  // Return { maxValue, totalWeight, pickedIds }
  throw new Error('TODO: implement packSprintKnapsack');
}

export function largestOpenSquare(matrix) {
  // TODO: Maximal Square (LC 221) — "ending here" state on a 2D grid (Lesson 9.4)
  // matrix is R x C of '0'/'1' (or 0/1)
  // State: dp[r][c] = side length of largest all-'1' square whose BOTTOM-RIGHT corner is (r - 1, c - 1)
  // Transition: if cell is '1', 1 + Math.min(top, left, diag); track maxSide across ALL cells
  // Return area = maxSide * maxSide (empty matrix -&gt; 0)
  throw new Error('TODO: implement largestOpenSquare');
}

export function longestPalindromicSubseq(s) {
  // TODO: Longest Palindromic Subsequence (LC 516) — Interval DP (Lesson 9.6 &amp; Lesson 9.3 order)
  // State: dp[i][j] = LPS length in s[i..j]; base dp[i][i] = 1
  // Transition: if s[i] === s[j] -&gt; dp[i + 1][j - 1] + 2; else Math.max(dp[i + 1][j], dp[i][j - 1])
  // Order: each cell reads row (i + 1) and col (j - 1), so loop i from n - 1 DOWN to 0, j from i + 1 UP to n - 1
  // Return dp[0][n - 1] (empty string -&gt; 0)
  throw new Error('TODO: implement longestPalindromicSubseq');
}

// --- Task 4: Greedy Algorithms &amp; Anti-ReDoS Regex DP (Lessons 9.5 &amp; 9.6) ---

export function planLabHops(jumps) {
  // TODO: Jump Game I (LC 55) &amp; Jump Game II (LC 45) — greedy stays ahead (Lesson 9.5)
  // Empty or length 1 -&gt; { reachable: true, minJumps: 0 }
  // Track far (farthest index reachable overall), levelEnd (end of current jump layer), and minJumps
  // Loop i from 0 to n - 2 (NEVER n - 1, or you count an extra jump after arriving!)
  // If i &gt; far -&gt; unreachable: return { reachable: false, minJumps: -1 }
  // Update far = Math.max(far, i + jumps[i]); when i === levelEnd, increment minJumps and set levelEnd = far
  // After loop, verify far &gt;= n - 1; return { reachable: true, minJumps } or { reachable: false, minJumps: -1 }
  throw new Error('TODO: implement planLabHops');
}

export function findCircuitStart(gas, cost) {
  // TODO: Gas Station (LC 134) — single-pass O(n) time, O(1) space (Lesson 9.5)
  // Track total = sum(gas[i] - cost[i]), tank = running fuel since candidate start, start = 0
  // Whenever tank &lt; 0, reset start = i + 1 and tank = 0
  // Return total &gt;= 0 ? start : -1 (NEVER forget total &gt;= 0!)
  throw new Error('TODO: implement findCircuitStart');
}

export function scheduleMaxLabSessions(intervals) {
  // TODO: Non-overlapping Intervals (LC 435) — greedy exchange argument (Lesson 9.5)
  // intervals: array of [start, end) (touching endpoints e.g. [1,2] and [2,3] do NOT overlap)
  // Do NOT mutate caller's array: copy and sort by END time ascending (safe comparator, no overflow)
  // Keep each interval whose start &gt;= lastEnd; return { kept, removedCount }
  throw new Error('TODO: implement scheduleMaxLabSessions');
}

export function matchSimpleRegex(str, pattern) {
  // TODO: Regular Expression Matching (LC 10) — O(n * m) 2D DP immune to ReDoS (Lesson 9.6)
  // Supports literal chars, '.' (any single char), and 'x*' (zero or more of preceding char x)
  // State: dp[i][j] = whether str[0..i) matches pattern[0..j)
  // Base cases: dp[0][0] = true; for j = 2..m: if pattern[j - 1] === '*', dp[0][j] = dp[0][j - 2]
  // Transition:
  //   - if pattern[j - 1] === '*': zero copies dp[i][j - 2] OR (charMatches(str[i-1], pattern[j-2]) &amp;&amp; dp[i - 1][j])
  //   - else: charMatches(str[i - 1], pattern[j - 1]) &amp;&amp; dp[i - 1][j - 1]
  // Return dp[n][m]
  throw new Error('TODO: implement matchSimpleRegex');
}
EOF
cat &gt; khoi-dau/lab9.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countUpgradePlans,
  minMaintenanceCost,
  maxShiftEarnings,
  minQuotaBundles,
  countPaymentPlans,
  countDecodeMessages,
  segmentLogQuery,
  longestMetricTrend,
  maxAmplifierProduct,
  maxCooldownProfit,
  countGridRoutes,
  diffLineMatch,
  computeEditScript,
  packSprintKnapsack,
  largestOpenSquare,
  longestPalindromicSubseq,
  planLabHops,
  findCircuitStart,
  scheduleMaxLabSessions,
  matchSimpleRegex,
} from './lab9.mjs';

function applyEditOps(a, ops) {
  const chars = a.split('');
  let offset = 0;
  for (const step of ops) {
    if (step.op === 'replace') {
      assert.equal(chars[step.index + offset], step.from);
      chars[step.index + offset] = step.to;
    } else if (step.op === 'delete') {
      assert.equal(chars[step.index + offset], step.char);
      chars.splice(step.index + offset, 1);
      offset--;
    } else if (step.op === 'insert') {
      chars.splice(step.index + offset, 0, step.char);
      offset++;
    } else {
      assert.fail('Unknown edit op: ' + step.op);
    }
  }
  return chars.join('');
}

function isSubsequence(sub, full) {
  let k = 0;
  for (let i = 0; i &lt; full.length &amp;&amp; k &lt; sub.length; i++) {
    if (full[i] === sub[k]) k++;
  }
  return k === sub.length;
}

// --- Task 1 tests ---

test('Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost', () =&gt; {
  assert.equal(countUpgradePlans(0), 1n);
  assert.equal(countUpgradePlans(1), 1n);
  assert.equal(countUpgradePlans(5), 8n);
  assert.equal(countUpgradePlans(45), 1836311903n);
  assert.equal(countUpgradePlans(46), 2971215073n);
  assert.equal(countUpgradePlans(80), 37889062373143906n);
  assert.throws(() =&gt; countUpgradePlans(-1), RangeError);
  assert.throws(() =&gt; countUpgradePlans(3.5), RangeError);

  assert.equal(minMaintenanceCost([]), 0);
  assert.equal(minMaintenanceCost([10]), 0);
  assert.equal(minMaintenanceCost([10, 15, 20]), 15);
  assert.equal(minMaintenanceCost([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]), 6);
});

test('Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback)', () =&gt; {
  assert.deepEqual(maxShiftEarnings([]), { maxTotal: 0, pickedIndices: [] });
  assert.deepEqual(maxShiftEarnings([42], true), { maxTotal: 42, pickedIndices: [0] });

  const line = maxShiftEarnings([2, 7, 9, 3, 1, 5, 8], false);
  assert.equal(line.maxTotal, 20);
  assert.equal(line.pickedIndices.reduce((s, idx) =&gt; s + [2, 7, 9, 3, 1, 5, 8][idx], 0), 20);
  for (let i = 1; i &lt; line.pickedIndices.length; i++) {
    assert.ok(line.pickedIndices[i] - line.pickedIndices[i - 1] &gt;= 2);
  }

  const ring1 = maxShiftEarnings([5, 1, 1, 5], true);
  assert.equal(ring1.maxTotal, 6);
  assert.equal(ring1.pickedIndices.reduce((s, idx) =&gt; s + [5, 1, 1, 5][idx], 0), 6);
  assert.ok(!(ring1.pickedIndices.includes(0) &amp;&amp; ring1.pickedIndices.includes(3)));

  const ring2 = maxShiftEarnings([200, 3, 140, 20, 10], true);
  assert.equal(ring2.maxTotal, 340);
  assert.deepEqual(ring2.pickedIndices, [0, 2]);
});

test('Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order)', () =&gt; {
  assert.equal(minQuotaBundles([1, 2, 5], 0), 0);
  assert.equal(minQuotaBundles([1, 2, 5], 11), 3);
  assert.equal(minQuotaBundles([1, 4, 6], 8), 2);
  assert.equal(minQuotaBundles([4, 6], 5), -1);

  assert.equal(countPaymentPlans([7], 0, false), 1);
  assert.equal(countPaymentPlans([7], 0, true), 1);
  assert.equal(countPaymentPlans([2, 3, 5], 8, false), 3);
  assert.equal(countPaymentPlans([2, 3, 5], 8, true), 6);
  assert.equal(countPaymentPlans([1, 2, 4], 6, false), 6);
  assert.equal(countPaymentPlans([1, 2, 4], 6, true), 18);
});

// --- Task 2 tests ---

test('Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction)', () =&gt; {
  assert.equal(countDecodeMessages(''), 0);
  assert.equal(countDecodeMessages('0'), 0);
  assert.equal(countDecodeMessages('06'), 0);
  assert.equal(countDecodeMessages('100'), 0);
  assert.equal(countDecodeMessages('226'), 3);
  assert.equal(countDecodeMessages('11106'), 2);
  assert.equal(countDecodeMessages('1111111111'), 89);

  const okRes = segmentLogQuery('labflowiotgateway', ['lab', 'flow', 'iot', 'gate', 'way', 'gateway']);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.words.join(''), 'labflowiotgateway');
  for (const w of okRes.words) {
    assert.ok(['lab', 'flow', 'iot', 'gate', 'way', 'gateway'].includes(w));
  }
  assert.deepEqual(segmentLogQuery('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), { ok: false, words: [] });
  assert.deepEqual(segmentLogQuery('a'.repeat(35) + 'b', ['a', 'aa', 'aaa']), { ok: false, words: [] });
});

test('Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence)', () =&gt; {
  assert.deepEqual(longestMetricTrend([]), { length: 0, sequence: [] });
  assert.deepEqual(longestMetricTrend([7, 7, 7]), { length: 1, sequence: [7] });

  const input = [2, 6, 3, 7, 1, 8, 4];
  const res = longestMetricTrend(input);
  assert.equal(res.length, 4);
  assert.equal(res.sequence.length, 4);
  for (let i = 1; i &lt; res.sequence.length; i++) {
    assert.ok(res.sequence[i] &gt; res.sequence[i - 1]);
  }
  assert.equal(isSubsequence(res.sequence, input), true);

  const input2 = [10, 9, 2, 5, 3, 7, 101, 18];
  const res2 = longestMetricTrend(input2);
  assert.equal(res2.length, 4);
  assert.equal(isSubsequence(res2.sequence, input2), true);
});

test('Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state)', () =&gt; {
  assert.equal(maxAmplifierProduct([-3]), -3);
  assert.equal(maxAmplifierProduct([-2, 0, -1]), 0);
  assert.equal(maxAmplifierProduct([-2, 3, -4]), 24);
  assert.equal(maxAmplifierProduct([2, 3, -2, 4]), 6);

  assert.equal(maxCooldownProfit([]), 0);
  assert.equal(maxCooldownProfit([5]), 0);
  assert.equal(maxCooldownProfit([5, 4, 3, 2, 1]), 0);
  assert.equal(maxCooldownProfit([2, 5, 7, 1, 6]), 8);
  assert.equal(maxCooldownProfit([1, 2, 4, 2, 5, 7, 2, 4, 9, 0]), 11);
});

// --- Task 3 tests ---

test('Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard)', () =&gt; {
  assert.equal(countGridRoutes([[0, 0, 0], [0, 1, 0], [0, 0, 0]]), 2);
  assert.equal(countGridRoutes([[1]]), 0);
  assert.equal(countGridRoutes([[0, 1, 0], [0, 0, 0]]), 1);
  assert.equal(countGridRoutes([[0, 0], [0, 1]]), 0);

  const linesA = ['import app', 'const port = 3000', 'app.use(cors)', 'app.use(auth)', 'app.listen(port)'];
  const linesB = ['import app', 'const port = 8080', 'app.use(cors)', 'app.use(helmet)', 'app.use(auth)', 'app.listen(port)'];
  const diff = diffLineMatch(linesA, linesB);
  assert.equal(diff.length, 4);
  assert.deepEqual(diff.common, ['import app', 'app.use(cors)', 'app.use(auth)', 'app.listen(port)']);
  assert.deepEqual(diffLineMatch(['a', 'b', 'c'], ['x', 'y', 'z']), { length: 0, common: [] });
  assert.throws(() =&gt; diffLineMatch(new Array(2001).fill('a'), new Array(2001).fill('a')), RangeError);
});

test('Task 3.2: computeEditScript (Levenshtein + valid ops traceback)', () =&gt; {
  const r1 = computeEditScript('horse', 'ros');
  assert.equal(r1.distance, 3);
  assert.equal(r1.ops.length, 3);
  assert.equal(applyEditOps('horse', r1.ops), 'ros');

  const r2 = computeEditScript('', 'abc');
  assert.equal(r2.distance, 3);
  assert.equal(applyEditOps('', r2.ops), 'abc');

  const r3 = computeEditScript('intention', 'execution');
  assert.equal(r3.distance, 5);
  assert.equal(r3.ops.length, 5);
  assert.equal(applyEditOps('intention', r3.ops), 'execution');

  const r4 = computeEditScript('abc', 'xyz');
  assert.equal(r4.distance, 3);
  assert.equal(applyEditOps('abc', r4.ops), 'xyz');
});

test('Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq', () =&gt; {
  const items = [
    { id: 'T1', weight: 1, value: 1 },
    { id: 'T2', weight: 3, value: 4 },
    { id: 'T3', weight: 4, value: 5 },
    { id: 'T4', weight: 5, value: 7 },
  ];
  const knap = packSprintKnapsack(items, 7);
  assert.equal(knap.maxValue, 9);
  assert.equal(knap.totalWeight, 7);
  assert.deepEqual(knap.pickedIds, ['T2', 'T3']);

  const floor = [
    ['1', '0', '1', '0', '0'],
    ['1', '0', '1', '1', '1'],
    ['1', '1', '1', '1', '1'],
    ['1', '0', '0', '1', '0'],
  ];
  assert.equal(largestOpenSquare(floor), 4);
  assert.equal(largestOpenSquare([['1', '1', '1'], ['1', '1', '1'], ['1', '1', '1']]), 9);
  assert.equal(largestOpenSquare([['0', '0'], ['0', '0']]), 0);

  assert.equal(longestPalindromicSubseq(''), 0);
  assert.equal(longestPalindromicSubseq('x'), 1);
  assert.equal(longestPalindromicSubseq('agbcba'), 5);
  assert.equal(longestPalindromicSubseq('abcdef'), 1);
  assert.equal(longestPalindromicSubseq('cbbd'), 2);
});

// --- Task 4 tests ---

test('Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary)', () =&gt; {
  assert.deepEqual(planLabHops([0]), { reachable: true, minJumps: 0 });
  assert.deepEqual(planLabHops([2, 3, 1, 1, 4]), { reachable: true, minJumps: 2 });
  assert.deepEqual(planLabHops([1, 3, 0, 0, 2, 0, 1]), { reachable: true, minJumps: 3 });
  assert.deepEqual(planLabHops([3, 2, 1, 0, 4]), { reachable: false, minJumps: -1 });
  assert.deepEqual(planLabHops([0, 2, 3]), { reachable: false, minJumps: -1 });
});

test('Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort)', () =&gt; {
  assert.equal(findCircuitStart([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]), 4);
  assert.equal(findCircuitStart([1, 2, 3], [2, 3, 2]), -1);
  assert.equal(findCircuitStart([4], [4]), 0);

  const raw = [[1, 12], [2, 4], [5, 7], [8, 10]];
  const copyBefore = JSON.stringify(raw);
  const s1 = scheduleMaxLabSessions(raw);
  assert.equal(JSON.stringify(raw), copyBefore);
  assert.equal(s1.kept.length, 3);
  assert.equal(s1.removedCount, 1);

  const s2 = scheduleMaxLabSessions([[1, 5], [4, 7], [6, 10]]);
  assert.equal(s2.kept.length, 2);
  assert.equal(s2.removedCount, 1);

  const s3 = scheduleMaxLabSessions([[1, 2], [2, 3], [3, 4], [1, 3]]);
  assert.equal(s3.kept.length, 3);
  assert.equal(s3.removedCount, 1);
});

test('Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS)', () =&gt; {
  assert.equal(matchSimpleRegex('abbb', 'ab*'), true);
  assert.equal(matchSimpleRegex('ac', 'a.c'), false);
  assert.equal(matchSimpleRegex('', 'x*y*'), true);
  assert.equal(matchSimpleRegex('mississippi', 'mis*is*p*.'), false);
  assert.equal(matchSimpleRegex('aab', 'c*a*b'), true);
  assert.equal(matchSimpleRegex('b'.repeat(28) + 'z', 'b*b*b*b*b*b*c'), false);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 broken Chapter 9 production modules for Task 5
// Reproduce failures with: node --test --test-reporter=spec incident.test.mjs

// --- Incident 9A: Truthy memo cache + 32-bit sentinel overflow ---

export function countStrideWaysBuggy(n) {
  const memo = {};
  let calls = 0;
  function dfs(k) {
    calls++;
    if (k === 0) return 1;
    if (k &lt; 0) return 0;
    if (memo[k]) return memo[k];
    const ans = dfs(k - 3) + dfs(k - 6);
    memo[k] = ans;
    return ans;
  }
  return { ways: dfs(n), calls };
}

export function minCentsInt32Buggy(coins, amount) {
  const INT32_MAX = 2147483647;
  const dp = new Int32Array(amount + 1);
  dp.fill(INT32_MAX);
  dp[0] = 0;
  for (let a = 1; a &lt;= amount; a++) {
    for (const c of coins) {
      if (a &gt;= c) {
        const cand = (dp[a - c] + 1) | 0;
        if (cand &lt; dp[a]) dp[a] = cand;
      }
    }
  }
  return dp[amount] === INT32_MAX ? -1 : dp[amount];
}

// --- Incident 9B: Wrong loop direction &amp; wrong loop order ---

export function canSplitWorkloadBuggy(weights) {
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum % 2 !== 0) return false;
  const half = sum / 2;
  const dp = new Uint8Array(half + 1);
  dp[0] = 1;
  for (const w of weights) {
    for (let s = w; s &lt;= half; s++) {
      if (dp[s - w]) dp[s] = 1;
    }
  }
  return dp[half] === 1;
}

export function countComboBundlesBuggy(coins, amount) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (let a = 1; a &lt;= amount; a++) {
    for (const c of coins) {
      if (a &gt;= c) dp[a] += dp[a - c];
    }
  }
  return dp[amount];
}

// --- Incident 9C: Missing cooldown state &amp; stale rolling-row column 0 ---

export function stockCooldownBuggy(prices) {
  if (prices.length === 0) return 0;
  let hold = -Infinity;
  let free = 0;
  for (const p of prices) {
    const nextHold = Math.max(hold, free - p);
    const nextFree = Math.max(free, hold + p);
    hold = nextHold;
    free = nextFree;
  }
  return free;
}

export function editDistanceTwoRowBuggy(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let j = 0; j &lt;= m; j++) prev[j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1];
      } else {
        cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

// --- Incident 9D: Broken greedy rules &amp; "Did you mean" user-enumeration leak ---

export function scheduleSessionsByStartBuggy(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals.slice().sort((a, b) =&gt; a[0] - b[0]);
  const kept = [sorted[0]];
  let lastEnd = sorted[0][1];
  for (let i = 1; i &lt; sorted.length; i++) {
    if (sorted[i][0] &gt;= lastEnd) {
      kept.push(sorted[i]);
      lastEnd = sorted[i][1];
    }
  }
  return kept;
}

export function findStartNoTotalBuggy(gas, cost) {
  let tank = 0;
  let start = 0;
  for (let i = 0; i &lt; gas.length; i++) {
    tank += gas[i] - cost[i];
    if (tank &lt; 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return start &lt; gas.length ? start : -1;
}

function osaDistance(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 0; i &lt;= n; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= m; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i &gt; 1 &amp;&amp; j &gt; 1 &amp;&amp; a[i - 1] === b[j - 2] &amp;&amp; a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[n][m];
}

export function suggestAssigneeBuggy(query, allAccounts, projectMembers) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  let bestName = null;
  let bestDist = Infinity;
  for (const name of allAccounts) {
    const low = name.toLowerCase();
    if (low.startsWith(q)) return name;
    const d = osaDistance(q, low);
    if (d &lt;= 2 &amp;&amp; d &lt; bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  return bestName;
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countStrideWaysBuggy,
  minCentsInt32Buggy,
  canSplitWorkloadBuggy,
  countComboBundlesBuggy,
  stockCooldownBuggy,
  editDistanceTwoRowBuggy,
  scheduleSessionsByStartBuggy,
  findStartNoTotalBuggy,
  suggestAssigneeBuggy,
} from './incident-buggy.mjs';

test('Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative', () =&gt; {
  const res = countStrideWaysBuggy(61);
  assert.equal(res.ways, 0);
  assert.ok(res.calls &lt;= 60, 'Expected linear memoized calls (&lt;= 60), got ' + res.calls);
  assert.equal(countStrideWaysBuggy(12).ways, 5);

  assert.equal(minCentsInt32Buggy([4, 6], 5), -1);
  assert.equal(minCentsInt32Buggy([1, 4, 6], 8), 2);
});

test('Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences', () =&gt; {
  assert.equal(canSplitWorkloadBuggy([2, 4, 10]), false);
  assert.equal(canSplitWorkloadBuggy([3, 3, 6]), true);

  assert.equal(countComboBundlesBuggy([2, 3, 5], 8), 3);
  assert.equal(countComboBundlesBuggy([1, 2, 4], 6), 6);
});

test('Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i', () =&gt; {
  assert.equal(stockCooldownBuggy([2, 5, 7, 1, 6]), 8);
  assert.equal(stockCooldownBuggy([5, 4, 3, 2, 1]), 0);

  assert.equal(editDistanceTwoRowBuggy('abcdef', 'x'), 6);
  assert.equal(editDistanceTwoRowBuggy('horse', 'ros'), 3);
  assert.equal(editDistanceTwoRowBuggy('cat', 'dog'), 3);
});

test('Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak', () =&gt; {
  const kept = scheduleSessionsByStartBuggy([[1, 12], [2, 4], [5, 7], [8, 10]]);
  assert.equal(kept.length, 3);
  assert.equal(findStartNoTotalBuggy([1, 2, 3], [2, 3, 2]), -1);
  assert.equal(findStartNoTotalBuggy([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]), 4);

  const allAccounts = ['cuong_se', 'lan_qa', 'sec_admin', 'ops_minh'];
  const projectMembers = ['cuong_se', 'lan_qa'];
  assert.equal(suggestAssigneeBuggy('sec_admn', allAccounts, projectMembers), null);
  assert.equal(suggestAssigneeBuggy('cuog_se', allAccounts, projectMembers), 'cuong_se');
  assert.equal(suggestAssigneeBuggy('tip', ['type', 'status'], ['type', 'status']), null);
  assert.equal(suggestAssigneeBuggy('stauts', ['type', 'status'], ['type', 'status']), 'status');
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential Testing (200 seeded trials) + 4 Real Benchmarks (Task 6)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  countUpgradePlans,
  maxShiftEarnings,
  minQuotaBundles,
  longestMetricTrend,
  packSprintKnapsack,
  planLabHops,
  scheduleMaxLabSessions,
  matchSimpleRegex,
  longestPalindromicSubseq,
} from './lab9.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Part A: Implement 4 independent brute-force / DP referees (Task 6) ---

function refRobCircularBrute(nums) {
  // TODO: brute-force all 2^n subsets (n &lt;= 10), reject any subset where two picked indices are adjacent
  // (including index 0 and n - 1 when n &gt;= 2), return max total payout
  throw new Error('TODO: implement refRobCircularBrute');
}

function refKnapsackBrute(items, capacity) {
  // TODO: brute-force all 2^n subsets (n &lt;= 10), keep subsets with totalWeight &lt;= capacity, return maxValue
  throw new Error('TODO: implement refKnapsackBrute');
}

function refJumpDp(jumps) {
  // TODO: O(n^2) DP reference for Jump Game I &amp; II (n &lt;= 12)
  // dp[i] = min jumps from index i to n - 1 (Infinity if unreachable); dp[n - 1] = 0; fill right-to-left
  // Return { reachable: Number.isFinite(dp[0]), minJumps: Number.isFinite(dp[0]) ? dp[0] : -1 }
  throw new Error('TODO: implement refJumpDp');
}

function refIntervalBrute(intervals) {
  // TODO: brute-force all 2^n subsets (n &lt;= 10), check if no two intervals in subset overlap
  // (after sorting chosen subset by start, prev[1] &lt;= cur[0]), return max number of kept intervals
  throw new Error('TODO: implement refIntervalBrute');
}

// --- Part B: Add at least 2 custom edge cases of your own (Task 6) ---
// Each entry: { name: string, run: () =&gt; void }
const CUSTOM_EDGE_CASES = [
  // TODO: add &gt;= 2 edge cases (e.g., circular 1-element rob, non-canonical coins, single-char LPS, etc.)
];

// --- Differential runner (200 seeded trials: 50 x 4 algorithms) ---

const rng = makeRng(90210);
let passed = 0;

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rng() * 25));
  const got = maxShiftEarnings(arr, true);
  const exp = refRobCircularBrute(arr);
  assert.equal(got.maxTotal, exp, 'RobCircular mismatch on ' + JSON.stringify(arr));
  let sum = 0;
  for (let i = 0; i &lt; got.pickedIndices.length; i++) {
    sum += arr[got.pickedIndices[i]];
    if (i &gt; 0) assert.ok(got.pickedIndices[i] - got.pickedIndices[i - 1] &gt;= 2);
  }
  if (n &gt;= 2 &amp;&amp; got.pickedIndices.length &gt;= 2) {
    assert.ok(!(got.pickedIndices[0] === 0 &amp;&amp; got.pickedIndices[got.pickedIndices.length - 1] === n - 1));
  }
  assert.equal(sum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const items = Array.from({ length: n }, (_, i) =&gt; ({
    id: 'I' + i,
    weight: 1 + Math.floor(rng() * 8),
    value: 1 + Math.floor(rng() * 20),
  }));
  const cap = 1 + Math.floor(rng() * 18);
  const got = packSprintKnapsack(items, cap);
  const exp = refKnapsackBrute(items, cap);
  assert.equal(got.maxValue, exp, 'Knapsack mismatch cap=' + cap);
  const byId = new Map(items.map((x) =&gt; [x.id, x]));
  let wSum = 0;
  let vSum = 0;
  for (const id of got.pickedIds) {
    wSum += byId.get(id).weight;
    vSum += byId.get(id).value;
  }
  assert.equal(wSum, got.totalWeight);
  assert.ok(wSum &lt;= cap);
  assert.equal(vSum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 12);
  const jumps = Array.from({ length: n }, () =&gt; Math.floor(rng() * 4));
  const got = planLabHops(jumps);
  const exp = refJumpDp(jumps);
  assert.deepEqual(got, exp, 'Jump mismatch on ' + JSON.stringify(jumps));
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const ivs = Array.from({ length: n }, () =&gt; {
    const s = Math.floor(rng() * 12);
    const len = 1 + Math.floor(rng() * 6);
    return [s, s + len];
  });
  const got = scheduleMaxLabSessions(ivs);
  const expMaxKept = refIntervalBrute(ivs);
  assert.equal(got.kept.length, expMaxKept, 'Interval mismatch on ' + JSON.stringify(ivs));
  assert.equal(got.removedCount, n - expMaxKept);
  for (let i = 1; i &lt; got.kept.length; i++) {
    assert.ok(got.kept[i][0] &gt;= got.kept[i - 1][1]);
  }
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 2 entries to CUSTOM_EDGE_CASES in bench.mjs'
);
for (const c of CUSTOM_EDGE_CASES) c.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Climbing Stairs — Naive Recursion vs Memo vs Tabulation vs Rolling O(1) (Lesson 9.1) ---

function climbNaiveCount(n) {
  let calls = 0;
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    return f(k - 1) + f(k - 2);
  }
  return { ways: f(n), calls };
}

function climbMemoCount(n) {
  let calls = 0;
  const memo = new Int32Array(n + 1).fill(-1);
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    if (memo[k] !== -1) return memo[k];
    memo[k] = f(k - 1) + f(k - 2);
    return memo[k];
  }
  return { ways: f(n), calls };
}

function climbTable(n) {
  const dp = new Int32Array(n + 1);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i &lt;= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}

console.log('&#92;n--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---');
for (const n of [10, 20, 30, 36]) {
  const t0 = performance.now();
  const rN = climbNaiveCount(n);
  const msN = (performance.now() - t0).toFixed(2);

  const t1 = performance.now();
  const rM = climbMemoCount(n);
  const msM = (performance.now() - t1).toFixed(3);

  const t2 = performance.now();
  const rT = climbTable(n);
  const msT = (performance.now() - t2).toFixed(3);

  const t3 = performance.now();
  const rB = countUpgradePlans(n);
  const msB = (performance.now() - t3).toFixed(3);

  assert.equal(rN.ways, rM.ways);
  assert.equal(rM.ways, rT);
  assert.equal(BigInt(rT), rB);
  console.log(
    'n=' + String(n).padStart(2) +
    ' | naive: calls=' + String(rN.calls).padStart(8) + ' (' + msN + 'ms)' +
    ' | memo: calls=' + String(rM.calls).padStart(2) + ' (' + msM + 'ms)' +
    ' | table: (' + msT + 'ms) | rollingBigInt=' + rB + ' (' + msB + 'ms)'
  );
}
let fA = 1;
let fB = 1;
for (let i = 2; i &lt;= 80; i++) {
  const next = fA + fB;
  fA = fB;
  fB = next;
}
console.log('Precision check n=80 | JS Number=' + fB + ' | exact BigInt=' + countUpgradePlans(80));

// --- Benchmark 2: Automated Greedy Counterexample Finder (Lesson 9.5) + LIS O(n^2) vs O(n log n) (Lesson 9.2) ---

function greedyCoinCount(coinsDesc, amount) {
  let rem = amount;
  let used = 0;
  for (const c of coinsDesc) {
    const take = Math.floor(rem / c);
    used += take;
    rem -= take * c;
  }
  return rem === 0 ? used : -1;
}

console.log('&#92;n--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---');
const rngCoins = makeRng(2026);
let failSystems = 0;
let firstCe = null;
for (let s = 0; s &lt; 200; s++) {
  const a = 2 + Math.floor(rngCoins() * 11);
  const b = a + 1 + Math.floor(rngCoins() * 14);
  const coins = [1, a, b];
  const coinsDesc = [b, a, 1];
  let broken = false;
  for (let amt = 1; amt &lt;= 60; amt++) {
    const g = greedyCoinCount(coinsDesc, amt);
    const d = minQuotaBundles(coins, amt);
    if (g !== d) {
      broken = true;
      if (!firstCe) firstCe = { coins, amt, greedy: g, dp: d };
      break;
    }
  }
  if (broken) failSystems++;
}
console.log(
  'Non-canonical systems found: ' + failSystems + '/200' +
  ' | first counterexample: coins=' + JSON.stringify(firstCe.coins) +
  ' amount=' + firstCe.amt + ' greedy=' + firstCe.greedy + ' vs dp=' + firstCe.dp
);

function lisQuadratic(nums) {
  const n = nums.length;
  const dp = new Int32Array(n).fill(1);
  let best = 0;
  for (let i = 0; i &lt; n; i++) {
    for (let j = 0; j &lt; i; j++) {
      if (nums[j] &lt; nums[i] &amp;&amp; dp[j] + 1 &gt; dp[i]) dp[i] = dp[j] + 1;
    }
    if (dp[i] &gt; best) best = dp[i];
  }
  return best;
}

console.log('&#92;n--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---');
const rngLis = makeRng(777);
for (const n of [500, 2000, 5000]) {
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rngLis() * 100000));
  const tQ = performance.now();
  const lenQ = lisQuadratic(arr);
  const msQ = (performance.now() - tQ).toFixed(2);

  const tL = performance.now();
  const resL = longestMetricTrend(arr);
  const msL = (performance.now() - tL).toFixed(2);

  assert.equal(lenQ, resL.length);
  console.log('n=' + String(n).padStart(4) + ' lisLen=' + lenQ + ' | O(n^2): ' + msQ + 'ms | O(n log n): ' + msL + 'ms');
}

// --- Benchmark 3: 2D LCS Memo Key Overhead — String Key vs Numeric Map vs Int32Array vs 2-Row Table (Lesson 9.4) ---

function makeDna(len, seed) {
  const r = makeRng(seed);
  const alpha = 'ACGT';
  let out = '';
  for (let i = 0; i &lt; len; i++) out += alpha[Math.floor(r() * 4)];
  return out;
}

function lcsMemoStringKey(a, b) {
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i + ',' + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoNumKey(a, b) {
  const stride = b.length + 1;
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i * stride + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoTypedArray(a, b) {
  const n = a.length;
  const m = b.length;
  const stride = m + 1;
  const memo = new Int32Array((n + 1) * stride).fill(-1);
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const idx = i * stride + j;
    if (memo[idx] !== -1) return memo[idx];
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo[idx] = ans;
    return ans;
  }
  return f(n, m);
}

function lcsTwoRowTable(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

console.log('&#92;n--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---');
const dnaA = makeDna(600, 101);
const dnaB = makeDna(600, 202);
const tS = performance.now();
const ansS = lcsMemoStringKey(dnaA, dnaB);
const msS = (performance.now() - tS).toFixed(2);

const tN = performance.now();
const ansN = lcsMemoNumKey(dnaA, dnaB);
const msN = (performance.now() - tN).toFixed(2);

const tA = performance.now();
const ansA = lcsMemoTypedArray(dnaA, dnaB);
const msA = (performance.now() - tA).toFixed(2);

const tR = performance.now();
const ansR = lcsTwoRowTable(dnaA, dnaB);
const msR = (performance.now() - tR).toFixed(2);

assert.equal(ansS, ansN);
assert.equal(ansN, ansA);
assert.equal(ansA, ansR);
console.log(
  'LCS=' + ansR +
  ' | string-key Map: ' + msS + 'ms' +
  ' | int-key Map: ' + msN + 'ms' +
  ' | flat Int32Array memo: ' + msA + 'ms' +
  ' | 2-row bottom-up: ' + msR + 'ms'
);

// --- Benchmark 4: Regex Backtracking Explosion (ReDoS) vs O(n*m) DP Table (Lesson 9.6) ---

function regexNaiveCount(s, p) {
  let calls = 0;
  function dfs(i, j) {
    calls++;
    if (j === p.length) return i === s.length;
    const firstMatch = i &lt; s.length &amp;&amp; (p[j] === '.' || p[j] === s[i]);
    if (j + 1 &lt; p.length &amp;&amp; p[j + 1] === '*') {
      return dfs(i, j + 2) || (firstMatch &amp;&amp; dfs(i + 1, j));
    }
    return firstMatch &amp;&amp; dfs(i + 1, j + 1);
  }
  return { matched: dfs(0, 0), calls };
}

console.log('&#92;n--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---');
const pat = 'b*b*b*b*b*b*c';
for (const k of [14, 18, 22, 26]) {
  const text = 'b'.repeat(k) + 'z';
  const tNaive = performance.now();
  const rNaive = regexNaiveCount(text, pat);
  const msNaive = (performance.now() - tNaive).toFixed(2);

  const tDp = performance.now();
  const rDp = matchSimpleRegex(text, pat);
  const msDp = (performance.now() - tDp).toFixed(3);

  assert.equal(rNaive.matched, false);
  assert.equal(rDp, false);
  const cells = (text.length + 1) * (pat.length + 1);
  console.log(
    'k=' + k +
    ' | naive-backtrack: calls=' + String(rNaive.calls).padStart(7) + ' (' + msNaive + 'ms)' +
    ' | DP table: cells=' + cells + ' (' + msDp + 'ms)'
  );
}
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 9 Engineering Notes

Fill in every section in your own words after running the failing tests, patching Incidents 9A-9D, and running &#96;node bench.mjs&#96;.

## 9A
- Root cause:
- Fix:

## 9B
- Root cause:
- Fix:

## 9C
- Root cause:
- Fix:

## 9D
- Root cause:
- Fix:

## Benchmark 1
- Observation (naive calls vs memo calls vs rolling BigInt precision at n = 80):

## Benchmark 2
- Observation (greedy coin counterexample rate + LIS O(n^2) vs O(n log n)):

## Benchmark 3
- Observation (same O(n*m) LCS across string-key Map, int-key Map, Int32Array memo, and 2-row table):

## Benchmark 4
- Observation (naive regex backtracking explosion vs O(n*m) DP table, and production ReDoS defenses):
EOF</code></pre>
<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── lab9.mjs            # 20 TODO functions across Tasks 1-4 (1D DP, 2D DP, Interval DP, Greedy, Regex DP)
├── lab9.test.mjs       # 12 unit tests (3 per Task) using built-in node:test
├── incident-buggy.mjs  # 4 realistic broken Chapter 9 modules to diagnose and patch (Task 5)
├── incident.test.mjs   # 4 failing incident tests that prove each root cause (Task 5)
├── bench.mjs           # 4 TODO referees + 200 seeded differential trials + 4 real benchmarks (Task 6)
└── NOTES.md            # Engineering notes template (Incidents 9A-9D &amp; Benchmarks 1-4)</code></pre>
<p><strong>Kiểm tra khung khởi đầu đã sẵn sàng:</strong> đi vào <code>khoi-dau/</code> và chạy <code>lab9.test.mjs</code>. Thấy cả 12 bài kiểm thử báo trượt do <code>TODO</code> nghĩa là bộ chạy test của Node đã hoạt động đúng:</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab9.test.mjs</code></pre>
<p>Output ban đầu mong đợi (số mili-giây đo trên máy soạn — macOS arm64, Node v26.8.1 — máy bạn sẽ khác):</p>
<div class="out">✖ Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost (0.931375ms)
✖ Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback) (0.095375ms)
✖ Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order) (0.062083ms)
✖ Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction) (0.078292ms)
✖ Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence) (0.066708ms)
✖ Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state) (0.054916ms)
✖ Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard) (0.0665ms)
✖ Task 3.2: computeEditScript (Levenshtein + valid ops traceback) (0.05475ms)
✖ Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq (0.078625ms)
✖ Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary) (0.101875ms)
✖ Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort) (0.19ms)
✖ Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS) (0.083041ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.155959
…</div>

<h3>🛠 Các nhiệm vụ</h3>
<p>Hãy đi đúng quy trình 4 bước từ Bài 9.4 và 9.5 trước khi gõ dòng code đầu tiên cho bất kỳ hàm nào ở Nhiệm vụ 1–4:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phác vét cạn đệ quy</span><span class="lz-d">Nhìn lựa chọn ở bước cuối. Kiểm xem tham số lời gọi có lặp lại giữa các nhánh không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử tấn công tham lam</span><span class="lz-d">Nếu thấy một luật cục bộ, thử bẻ nó bằng ca nhỏ. Không chứng minh được? Ở lại với DP.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nói đủ 4 câu DP</span><span class="lz-d">Trạng thái (dp[...] nghĩa là gì), Phép chuyển, Ca cơ sở, và Thứ tự tính + ô đáp án.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Code, kiểm biên, thu gọn</span><span class="lz-d">Chạy test kiểm ca biên; chỉ nén về vài biến / 1–2 hàng khi không cần truy vết đáp án.</span></div>
</div>

<h4>Nhiệm vụ 1 — DP một chiều cốt lõi: biến trượt BigInt, truy vết House Robber, lính canh đổi xu &amp; thứ tự vòng lặp</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Bài 9.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Bài 9.2</a> xây phản xạ nền của mọi đề DP một chiều: chuyển đệ quy lặp thành bảng, nén xuống bộ nhớ O(1), đi ngược bảng để truy vết lựa chọn, dùng lính canh an toàn khỏi tràn số, và phân biệt tổ hợp với dãy có thứ tự qua đúng thứ tự hai vòng lặp.</p>
<p><strong>Việc phải làm trong <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>countUpgradePlans(n)</code> (<code>LC 70</code>): kiểm tra <code>n</code> là số nguyên không âm (sai thì ném <code>RangeError</code>), trả về số cách chính xác kiểu <code>BigInt</code> bằng hai biến trượt <code>prev2</code> và <code>prev1</code> để không bị tràn 32-bit ở <code>n = 46</code> và không sai chữ số cuối ở <code>n = 80</code> như kiểu <code>Number</code>.</li>
  <li><code>minMaintenanceCost(cost)</code> (<code>LC 746</code>): trạng thái <code>best(i)</code> = chi phí ít nhất để đứng trên bậc <code>i</code> (chưa trả <code>cost[i]</code>); cơ sở <code>best(0) = best(1) = 0</code>; trả <code>best(n)</code> với bộ nhớ O(1).</li>
  <li><code>maxShiftEarnings(payouts, circular = false)</code> (<code>LC 198</code> &amp; <code>LC 213</code>): với đường thẳng, dựng mảng <code>dp[]</code> rồi đi ngược (<code>dp[i] === dp[i - 1]</code> ⇒ bỏ <code>i</code>; ngược lại lấy <code>i</code> và nhảy về <code>i - 2</code>) để trả <code>{ maxTotal, pickedIndices }</code>. Với <code>circular === true</code> và <code>n &gt;= 2</code>, chạy bản thẳng hai lần trên <code>[0..n-2]</code> và <code>[1..n-1]</code> (cộng <code>+1</code> vào chỉ số của đoạn B) rồi lấy phương án lớn hơn. Nhớ xử lý riêng ca <code>n === 1</code>!</li>
  <li><code>minQuotaBundles(bundleSizes, target)</code> (<code>LC 322</code>): khởi tạo <code>dp</code> bằng lính canh <code>target + 1</code>, đặt <code>dp[0] = 0</code>, điền <code>a = 1..target</code>, trả <code>dp[target] &gt; target ? -1 : dp[target]</code>.</li>
  <li><code>countPaymentPlans(coins, amount, ordered = false)</code> (<code>LC 518</code> vs <code>LC 377</code>): cơ sở <code>dp[0] = 1</code>. Đặt <code>coins</code> ở vòng NGOÀI khi <code>ordered === false</code> (tổ hợp không phân biệt thứ tự), và đặt <code>amount</code> ở vòng NGOÀI khi <code>ordered === true</code> (dãy có thứ tự).</li>
</ol>
<p><strong>Chạy kiểm thử Nhiệm vụ 1:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 1' lab9.test.mjs</code></pre>
<p>Output mong đợi (số ms đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ khác):</p>
<div class="out">✔ Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost (1.112292ms)
✔ Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback) (0.523708ms)
✔ Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order) (0.142ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.18475</div>
<p><strong>Đạt khi:</strong> cả 3 bài kiểm thử <code>Task 1.1</code>, <code>Task 1.2</code>, <code>Task 1.3</code> đều xanh (<code>pass 3</code>, <code>fail 0</code>), gồm kết quả <code>BigInt</code> đúng từng chữ số tại <code>n = 80</code>, chỉ số vòng tròn không chạm nhau, và <code>[2, 3, 5]</code> ở <code>amount = 8</code> trả <code>3</code> (tổ hợp) so với <code>6</code> (dãy có thứ tự).</p>

<h4>Nhiệm vụ 2 — DP tiền tố, LIS O(n log n) có khôi phục, Kadane hai trạng thái &amp; máy trạng thái ngày nghỉ</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Bài 9.2</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">Bài 9.4</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Bài 9.6</a> chỉ ra những lúc một con số duy nhất không đủ tóm tắt quá khứ — số <code>0</code> khi giải mã, dấu âm làm đảo cực trị trong tích, hay quy định nghỉ một ngày sau khi bán — buộc bạn phải định nghĩa trạng thái chuẩn trước khi code.</p>
<p><strong>Việc phải làm trong <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>countDecodeMessages(digits)</code> (<code>LC 91</code>): xử lý chuỗi rỗng và số <code>'0'</code> đầu chuỗi (trả <code>0</code>); trượt hai biến <code>prev2</code>, <code>prev1</code>; một chữ số hợp lệ khi <code>'1'..'9'</code>, hai chữ số hợp lệ khi <code>10..26</code>.</li>
  <li><code>segmentLogQuery(str, dict)</code> (<code>LC 139</code>): đưa <code>dict</code> vào <code>Set</code> và tính <code>maxWordLen</code> để vòng trong chỉ kiểm <code>j &gt;= Math.max(0, i - maxWordLen)</code>; lưu <code>prev[i] = j</code> khi <code>dp[j] &amp;&amp; wordSet.has(str.slice(j, i))</code> rồi truy vết ngược để trả <code>{ ok, words }</code>.</li>
  <li><code>longestMetricTrend(nums)</code> (<code>LC 300</code>): dùng lại đúng hàm tìm nhị phân <code>firstTrue(0, tails.length, (k) =&gt; tails[k] &gt;= x)</code> của Chương 4. Nhớ bẫy ở Bài 9.2: mảng <code>tails[]</code> KHÔNG phải một dãy con hợp lệ — lưu thêm <code>tailIdx[pos] = i</code> và <code>parent[i] = tailIdx[pos - 1]</code> (khi <code>pos &gt; 0</code>) rồi đi ngược từ <code>tailIdx[tails.length - 1]</code> để trả <code>{ length, sequence }</code>.</li>
  <li><code>maxAmplifierProduct(nums)</code> (<code>LC 152</code>): Kadane hai trạng thái giữ cả <code>hi</code> (tích lớn nhất) và <code>lo</code> (tích âm nhất) kết thúc tại <code>i</code>, khởi đầu bằng <code>nums[0]</code> (tuyệt đối không đặt <code>best = 0</code>). Tính cả <code>nextHi</code> lẫn <code>nextLo</code> từ giá trị cũ trước khi ghi đè <code>hi</code>.</li>
  <li><code>maxCooldownProfit(prices)</code> (<code>LC 309</code>): máy ba trạng thái <code>hold = -Infinity</code>, <code>sold = -Infinity</code>, <code>rest = 0</code>; cập nhật đồng thời cả ba từ hôm qua (<code>nextHold = max(hold, rest - p)</code>, <code>nextSold = hold + p</code>, <code>nextRest = max(rest, sold)</code>) rồi trả <code>Math.max(sold, rest)</code>.</li>
</ol>
<p><strong>Chạy kiểm thử Nhiệm vụ 2:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 2' lab9.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction) (1.378416ms)
✔ Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence) (0.172958ms)
✔ Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state) (0.104875ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.694958</div>
<p><strong>Đạt khi:</strong> cả 3 bài kiểm thử <code>Task 2.1</code>, <code>Task 2.2</code>, <code>Task 2.3</code> đều xanh (<code>pass 3</code>, <code>fail 0</code>), trong đó chuỗi bẫy <code>'a'.repeat(35) + 'b'</code> trả <code>false</code> tức thì không nổ hàm mũ và <code>longestMetricTrend</code> trả đúng một dãy con tăng ngặt thật sự của đầu vào.</p>

<h4>Nhiệm vụ 3 — Bảng DP hai chiều: lưới vật cản, diff dòng (LCS), phép sửa, cái túi 0/1, hình vuông &amp; DP khoảng</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-3-hai-chieu">Bài 9.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">Bài 9.4</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Bài 9.6</a> đứng trực tiếp sau nhiều tính năng thật của <code>cuongthai.com</code> (<code>diff.ts</code>, <code>collabRules.ts</code>, <code>jql.ts</code>) và là phần xương sống của các đề phỏng vấn Medium/Hard. Hãy chú ý sự khác nhau về viền cơ sở, chỉ số <code>i - 1</code> và chiều vòng lặp giữa sáu hàm dưới đây.</p>
<p><strong>Việc phải làm trong <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>countGridRoutes(grid)</code> (<code>LC 62</code> &amp; <code>LC 63</code>): cuốn bảng xuống một hàng dài <code>C</code>; đặt <code>row[0] = 1</code> (nếu ô xuất phát mở) và để vòng lặp ép <code>row[c] = 0</code> ở mọi ô có vật cản <code>1</code> (tự xử lý luôn phần bị che phía sau đá ở hàng 0).</li>
  <li><code>diffLineMatch(linesA, linesB)</code> (<code>LC 1143</code>): giữ nguyên chốt bảo vệ bộ nhớ của <code>desktop/src/main/agent/diff.ts</code> — ném <code>RangeError</code> nếu <code>linesA.length * linesB.length &gt; 4_000_000</code>. Dựng bảng <code>(n + 1) × (m + 1)</code> (hàng <code>i</code> ứng với <code>linesA[i - 1]</code>) rồi đi ngược từ <code>(n, m)</code> để trả <code>{ length, common }</code>.</li>
  <li><code>computeEditScript(a, b)</code> (<code>LC 72</code>): đặt viền cơ sở <code>dp[i][0] = i</code> và <code>dp[0][j] = j</code>; khi khác chữ lấy <code>1 + min(chéo, trên, trái)</code>; đi ngược từ <code>(n, m)</code> để xuất danh sách phép sửa ngắn nhất (<code>replace</code>, <code>delete</code>, <code>insert</code>) theo thứ tự trái-sang-phải sao cho <code>ops.length === distance</code> và áp dụng <code>ops</code> lên <code>a</code> cho ra đúng <code>b</code>.</li>
  <li><code>packSprintKnapsack(items, capacity)</code> (Cái túi 0/1): điền đủ bảng <code>(n + 1) × (capacity + 1)</code> luôn đọc từ hàng <code>i - 1</code>, rồi đi ngược từ <code>(n, capacity)</code> kiểm <code>dp[i][c] !== dp[i - 1][c]</code> để trả <code>{ maxValue, totalWeight, pickedIds }</code>.</li>
  <li><code>largestOpenSquare(matrix)</code> (<code>LC 221</code> — Bài 9.4): họ trạng thái "kết thúc tại <code>(r, c)</code>" với <code>1 + min(trên, trái, chéo)</code> ở ô <code>'1'</code>, cập nhật <code>maxSide</code> trên mọi ô (nén 2 hàng O(C)) và trả diện tích <code>maxSide * maxSide</code>.</li>
  <li><code>longestPalindromicSubseq(s)</code> (<code>LC 516</code> — Bài 9.6): DP trên khoảng <code>s[i..j]</code>; vì <code>dp[i][j]</code> đọc <code>dp[i + 1][j - 1]</code>, <code>dp[i + 1][j]</code> và <code>dp[i][j - 1]</code>, hãy cho <code>i</code> chạy NGƯỢC từ <code>n - 1</code> về <code>0</code> và <code>j</code> từ <code>i + 1</code> lên <code>n - 1</code>.</li>
</ol>
<p><strong>Chạy kiểm thử Nhiệm vụ 3:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 3' lab9.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard) (1.174792ms)
✔ Task 3.2: computeEditScript (Levenshtein + valid ops traceback) (0.232416ms)
✔ Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq (0.221709ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.38075</div>
<p><strong>Đạt khi:</strong> cả 3 bài kiểm thử <code>Task 3.1</code>, <code>Task 3.2</code>, <code>Task 3.3</code> đều xanh (<code>pass 3</code>, <code>fail 0</code>), gồm chốt <code>TRAN_O</code> ném <code>RangeError</code> và <code>applyEditOps</code> biến <code>'intention'</code> thành <code>'execution'</code> sau đúng 5 bước.</p>

<h4>Nhiệm vụ 4 — Thuật toán tham lam có chứng minh &amp; Bộ khớp Regex DP chống ReDoS</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Bài 9.5</a> giúp bạn nhận ra khi nào tham lam O(n) / O(n log n) thắng hẳn DP — cùng những lỗi lệch một và quên bất biến rất dễ dính. <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Bài 9.6</a> khép lại bằng Regular Expression Matching (<code>LC 10</code>), cho thấy một bảng DP đơn giản dập tắt hoàn toàn cơn bùng nổ quay lui ReDoS.</p>
<p><strong>Việc phải làm trong <code>khoi-dau/lab9.mjs</code>:</strong></p>
<ol>
  <li><code>planLabHops(jumps)</code> (<code>LC 55</code> &amp; <code>LC 45</code>): tham lam luôn đi trước trong một lượt, giữ <code>far</code>, <code>levelEnd</code> và <code>minJumps</code>. Dừng vòng lặp ở <code>i &lt; n - 1</code> (tuyệt đối không <code>i &lt; n</code> để tránh đếm thừa một bước nhảy ngay khi đã tới đích). Trả <code>{ reachable: false, minJumps: -1 }</code> ngay khi <code>i &gt; far</code> hoặc nếu kết thúc mà <code>far &lt; n - 1</code>.</li>
  <li><code>findCircuitStart(gas, cost)</code> (<code>LC 134</code>): cộng dồn cả <code>total</code> và <code>tank</code>; mỗi khi <code>tank &lt; 0</code> đặt lại <code>start = i + 1</code> và <code>tank = 0</code>; trả <code>total &gt;= 0 ? start : -1</code>.</li>
  <li><code>scheduleMaxLabSessions(intervals)</code> (<code>LC 435</code>): sao chép đầu vào (không làm biến đổi mảng của người gọi), sắp theo điểm KẾT THÚC tăng dần bằng comparator an toàn (không dùng phép trừ dễ tràn ở Java), giữ mọi ca có <code>start &gt;= lastEnd</code> (lập luận đổi chỗ), trả <code>{ kept, removedCount }</code>.</li>
  <li><code>matchSimpleRegex(str, pattern)</code> (<code>LC 10</code>): bảng DP <code>(n + 1) × (m + 1)</code> với <code>dp[0][0] = 1</code> và <code>dp[0][j] = dp[0][j - 2]</code> khi <code>pattern[j - 1] === '*'</code>. Khi gặp <code>'*'</code>, lấy <code>dp[i][j - 2]</code> (0 lần) HOẶC <code>matches(str[i - 1], pattern[j - 2]) &amp;&amp; dp[i - 1][j]</code> (ăn một ký tự và đứng yên tại <code>j</code>).</li>
</ol>
<p><strong>Chạy kiểm thử Nhiệm vụ 4:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern='Task 4' lab9.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary) (0.939125ms)
✔ Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort) (0.18875ms)
✔ Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS) (0.182541ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.023541</div>
<p><strong>Đạt khi:</strong> cả 3 bài kiểm thử <code>Task 4.1</code>, <code>Task 4.2</code>, <code>Task 4.3</code> đều xanh (<code>pass 3</code>, <code>fail 0</code>), và chạy <code>node --test --test-reporter=spec lab9.test.mjs</code> báo <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Nhiệm vụ 5 — Chẩn đoán &amp; vá 4 sự cố production thật (<code>incident-buggy.mjs</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm hoặc nhận ticket OJT, bạn thường kế thừa những đoạn code DP/tham lam vẫn biên dịch, vẫn qua ví dụ đẹp, nhưng trả sai lặng lẽ ở ca biên hoặc hở bảo mật. Trước khi sửa dòng nào, hãy chạy <code>incident.test.mjs</code> để tái hiện cả 4 sự cố:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Output lỗi quan sát được trên mã khởi đầu (đã rút gọn stack trace bằng <code>…</code>; số ms đo trên máy soạn macOS arm64, Node v26.8.1 — đường dẫn/số dòng và thời gian trên máy bạn có thể khác):</p>
<div class="out">✖ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (1.256125ms)
✖ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.258625ms)
✖ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.116334ms)
✖ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (0.855625ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.88625

✖ failing tests:

test at incident.test.mjs:15:1
✖ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (1.256125ms)
  AssertionError [ERR_ASSERTION]: Expected linear memoized calls (&lt;= 60), got 57313
…
test at incident.test.mjs:25:1
✖ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.258625ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  true !== false
…
test at incident.test.mjs:33:1
✖ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.116334ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  10 !== 8
…
test at incident.test.mjs:42:1
✖ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (0.855625ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  1 !== 3</div>
<p><strong>Điều tra và vá cả 4 mô-đun trong <code>khoi-dau/incident-buggy.mjs</code> (không được sửa hay nới lỏng <code>incident.test.mjs</code>):</strong></p>
<ul>
  <li><strong>Sự cố 9A (Bài 9.1 &amp; 9.2):</strong> <code>countStrideWaysBuggy(61)</code> trả đúng số <code>0</code> nhưng đốt tới <code>57.313</code> lời gọi đệ quy thay vì <code>&lt;= 60</code>; còn <code>minCentsInt32Buggy([4, 6], 5)</code> tràn số 32-bit <code>INT32_MAX + 1</code> thành <code>-2147483648</code> thay vì trả <code>-1</code>. Sửa cả phép kiểm tra cache lẫn giá trị lính canh (kèm phép kiểm cuối trả <code>-1</code>).</li>
  <li><strong>Sự cố 9B (Bài 9.2 &amp; 9.3):</strong> <code>canSplitWorkloadBuggy([2, 4, 10])</code> trả <code>true</code> (tái dùng phần tử <code>2</code> bốn lần ngay ở vòng ngoài đầu tiên <code>w = 2</code>: <code>2 + 2 + 2 + 2 = 8</code>!) và <code>countComboBundlesBuggy([2, 3, 5], 8)</code> trả <code>6</code> dãy có thứ tự thay vì <code>3</code> tổ hợp. Sửa chiều vòng lặp cái túi 0/1 và thứ tự lồng hai vòng lặp Coin Change II.</li>
  <li><strong>Sự cố 9C (Bài 9.3 &amp; 9.4):</strong> <code>stockCooldownBuggy([2, 5, 7, 1, 6])</code> trả <code>10</code> thay vì <code>8</code> vì bán ở giá <code>7</code> rồi mua lại ngay hôm sau ở giá <code>1</code>; và <code>editDistanceTwoRowBuggy('abcdef', 'x')</code> ra khoảng cách sai vì cột 0 của hàng cuốn không được gán lại. Bổ sung trạng thái ngày nghỉ và đặt lại <code>cur[0] = i</code> mỗi hàng.</li>
  <li><strong>Sự cố 9D (Bài 9.3 &amp; 9.5):</strong> <code>scheduleSessionsByStartBuggy</code> bỏ 3 buổi ngắn để ôm một buổi cả ngày <code>[1, 12]</code>; <code>findStartNoTotalBuggy([1, 2, 3], [2, 3, 2])</code> trả <code>2</code> thay vì <code>-1</code>; và <code>suggestAssigneeBuggy</code> quét trên <code>allAccounts</code> thay vì <code>projectMembers</code> (làm lộ tài khoản ẩn <code>'sec_admin'</code> — lỗi dò tên tài khoản!) đồng thời nhận khoảng cách 2 trên từ 3 chữ khiến <code>'tip'</code> gợi ý nhầm <code>'type'</code> (đúng quy tắc của <code>src/services/work/jql.ts</code>). Vá trọn cả ba điểm.</li>
</ul>
<p>Chạy lại <code>incident.test.mjs</code> sau khi vá, rồi điền các mục <code>## 9A</code>–<code>## 9D</code> trong <code>khoi-dau/NOTES.md</code>:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Output mong đợi sau khi vá (số ms đo trên máy soạn macOS arm64, Node v26.8.1):</p>
<div class="out">✔ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (0.512125ms)
✔ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.113708ms)
✔ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.113792ms)
✔ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (0.695667ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.250917</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code> và các mục <code>## 9A</code>–<code>## 9D</code> trong <code>khoi-dau/NOTES.md</code> ghi rõ nguyên nhân gốc và cách sửa của từng sự cố.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca có seed) &amp; 4 phép đo hiệu năng thật</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Bài 9.5</a> nhấn mạnh không bao giờ tin một luật tham lam — hay một bản DP đã nén — chỉ nhờ ba ví dụ mẫu. Viết những hàm trọng tài vét cạn tí hon nhưng hiển nhiên đúng cho phép máy tự kiểm 200 đầu vào ngẫu nhiên trong vài mili-giây, còn 4 khối benchmark biến Big-O và hằng số ẩn thành con số thật trên chính CPU máy bạn.</p>
<p><strong>Việc phải làm trong <code>khoi-dau/bench.mjs</code>:</strong></p>
<ol>
  <li>Cài đặt 4 trọng tài độc lập ở Phần A: <code>refRobCircularBrute</code> (bitmask <code>2^n</code>), <code>refKnapsackBrute</code> (bitmask <code>2^n</code>), <code>refJumpDp</code> (DP O(n²) đi từ phải sang), và <code>refIntervalBrute</code> (bitmask <code>2^n</code>).</li>
  <li>Thêm tối thiểu 2 ca biên của riêng bạn vào <code>CUSTOM_EDGE_CASES</code> ở Phần B theo dạng <code>{ name, run }</code> — ví dụ một dòng: <code>{ name: 'non-canonical [1,4,6] target 8', run: () =&gt; assert.equal(minQuotaBundles([1, 4, 6], 8), 2) }</code>.</li>
  <li>Chạy <code>node bench.mjs</code>, đọc kỹ cả 4 khối đo rồi ghi nhận xét vào <code>## Benchmark 1</code>–<code>## Benchmark 4</code> của <code>khoi-dau/NOTES.md</code>.</li>
</ol>
<p><strong>Nhắc nhanh bitmask cho Phần A (<code>n &lt;= 10</code>):</strong> Xem số nguyên <code>mask</code> chạy từ <code>0</code> đến <code>(1 &lt;&lt; n) - 1</code> (với <code>1 &lt;&lt; n</code> chính là <code>2^n</code> tập con) như một bảng kiểm gồm <code>n</code> bit: bit thứ <code>i</code> bằng <code>1</code> — kiểm bằng <code>(mask &amp; (1 &lt;&lt; i)) !== 0</code> — nghĩa là ca/món/buổi thứ <code>i</code> được chọn. Trong <code>refRobCircularBrute</code>, dịch phải 1 bit rồi AND giúp phát hiện hai phần tử kề nhau trong một phép toán: <code>(mask &amp; (mask &gt;&gt; 1)) !== 0</code> đúng khi và chỉ khi có hai bit <code>1</code> đứng cạnh nhau (ví dụ <code>0b0110 &amp; 0b0011 = 0b0010 !== 0</code>, còn <code>0b0101 &amp; 0b0010 = 0</code>).</p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p>Output mong đợi (cột mili-giây đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ khác ở cột thời gian và số <code>N</code> trong <code>CUSTOM-EDGE: N/N PASS</code> có thể khác <code>3</code> tuỳ số ca biên bạn tự thêm, còn <code>DIFF-TEST: 200/200 PASS</code>, số lời gọi, <code>128/200</code> hệ xu không chính tắc, <code>LCS=393</code> và số ô DP là tất định 100%):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---
n=10 | naive: calls=     177 (0.03ms) | memo: calls=19 (0.023ms) | table: (0.011ms) | rollingBigInt=89 (0.017ms)
n=20 | naive: calls=   21891 (0.19ms) | memo: calls=39 (0.007ms) | table: (0.003ms) | rollingBigInt=10946 (0.001ms)
n=30 | naive: calls= 2692537 (11.47ms) | memo: calls=59 (0.014ms) | table: (0.006ms) | rollingBigInt=1346269 (0.002ms)
n=36 | naive: calls=48315633 (205.65ms) | memo: calls=71 (0.041ms) | table: (0.002ms) | rollingBigInt=24157817 (0.002ms)
Precision check n=80 | JS Number=37889062373143900 | exact BigInt=37889062373143906

--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---
Non-canonical systems found: 128/200 | first counterexample: coins=[1,9,16] amount=18 greedy=3 vs dp=2

--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---
n= 500 lisLen=40 | O(n^2): 0.83ms | O(n log n): 0.26ms
n=2000 lisLen=81 | O(n^2): 5.16ms | O(n log n): 0.29ms
n=5000 lisLen=134 | O(n^2): 39.54ms | O(n log n): 0.44ms

--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---
LCS=393 | string-key Map: 127.27ms | int-key Map: 50.79ms | flat Int32Array memo: 6.12ms | 2-row bottom-up: 2.85ms

--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---
k=14 | naive-backtrack: calls=  93023 (1.11ms) | DP table: cells=224 (0.176ms)
k=18 | naive-backtrack: calls= 311695 (5.30ms) | DP table: cells=280 (0.035ms)
k=22 | naive-backtrack: calls= 851759 (8.75ms) | DP table: cells=336 (0.048ms)
k=26 | naive-backtrack: calls=2013759 (20.65ms) | DP table: cells=392 (0.036ms)</div>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), đủ 4 khối benchmark, thoát mã 0, và <code>khoi-dau/NOTES.md</code> đã điền đủ.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kiểm tra memo bằng <code>if (memo[k])</code> khi <code>0</code> hoặc <code>false</code> là đáp án hợp lệ.</strong> Các bài đếm cách và kiểm tra tính khả thi chứa đầy giá trị <code>0</code> và <code>false</code>. Phép kiểm truthy coi mọi số <code>0</code> đã cất như "chưa tính" và lặng lẽ đẩy thuật toán về hàm mũ — đúng cách Sự cố 9A vẫn trả đúng <code>0</code> nhưng đốt <code>57.313</code> lời gọi tại <code>n = 61</code>. Luôn dùng <code>memo.has(k)</code>, <code>memo[k] !== undefined</code>, hoặc điền sẵn <code>-1</code> cho mảng có kiểu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vòng lặp cái túi 0/1 một hàng chạy XUÔI (hoặc dùng khoá chuỗi cho memo 2 chiều).</strong> Chạy xuôi <code>for (let s = w; s &lt;= half; s++)</code> khiến <code>dp[s - w]</code> đã chứa chính món <code>w</code> vừa xét và biến cái túi 0/1 thành cái túi dùng lại vô hạn — vẫn qua nhiều ví dụ mẫu nhưng gãy ở <code>[2, 4, 10]</code> (ngay vòng ngoài đầu tiên <code>w = 2</code> đã gán <code>dp[8] = 1</code> nhờ tái dùng <code>2 + 2 + 2 + 2 = 8</code>). Tương tự, <code>memo.get(i + ',' + j)</code> giữ nguyên <code>O(n·m)</code> nhưng chậm hơn ~44 lần so với bảng 2 hàng <code>Int32Array</code> ở Benchmark 3, đủ làm test ẩn OA bị Time Limit Exceeded.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> Coin Change trả <code>-2147483648</code> (hoặc một số âm kỳ lạ) trong Java / <code>Int32Array</code> khi không đổi được tiền.<br><strong>Nguyên nhân:</strong> Khởi tạo bằng <code>Integer.MAX_VALUE</code> (<code>2147483647</code>) rồi cộng thêm <code>1</code> làm số nguyên 32-bit có dấu quay vòng về âm.<br><strong>Cách sửa:</strong> Dùng lính canh <code>amount + 1</code> (không đáp án thật nào dùng nhiều hơn <code>amount</code> đồng khi mệnh giá là số nguyên dương) và đổi phép kiểm cuối thành <code>dp[amount] &gt; amount ? -1 : dp[amount]</code>.</li>
  <li><strong>Triệu chứng:</strong> Coin Change II trả <code>6</code> thay vì <code>3</code> trên <code>coins = [2, 3, 5], amount = 8</code>.<br><strong>Nguyên nhân:</strong> Đặt <code>amount</code> ở vòng ngoài và <code>coins</code> ở vòng trong khiến code đếm dãy có thứ tự (<code>2+3+3</code>, <code>3+2+3</code>, <code>3+3+2</code> tách riêng).<br><strong>Cách sửa:</strong> Đồng xu vòng ngoài = tổ hợp; số tiền vòng ngoài = dãy có thứ tự. Luôn nói thành tiếng bạn đang đếm loại nào trước khi viết vòng lặp.</li>
  <li><strong>Triệu chứng:</strong> Hàm LIS trả luôn mảng <code>tails[]</code> và trượt kiểm tra thứ tự dãy con trên <code>[2, 6, 3, 7, 1, 8, 4]</code>.<br><strong>Nguyên nhân:</strong> <code>tails[]</code> kết thúc là <code>[1, 3, 4, 8]</code>, trong đó số <code>1</code> đứng SAU số <code>3</code> ở đầu vào — mỗi ô thuộc về một dãy ứng viên khác nhau.<br><strong>Cách sửa:</strong> Giữ thêm mảng <code>tailIdx[]</code> và <code>parent[]</code> rồi đi ngược từ <code>tailIdx[tails.length - 1]</code>.</li>
  <li><strong>Triệu chứng:</strong> Jump Game II trả <code>3</code> thay vì <code>2</code> trên <code>[2, 3, 1, 1, 4]</code> và trả <code>1</code> thay vì <code>0</code> trên <code>[0]</code>.<br><strong>Nguyên nhân:</strong> Cho vòng lặp chạy tới <code>i &lt; n</code> nên đứng ngay ô đích <code>n - 1</code> vẫn bị tính thêm một bước nhảy.<br><strong>Cách sửa:</strong> Dừng chặt ở <code>for (let i = 0; i &lt; n - 1; i++)</code>; đã đứng ở <code>n - 1</code> là tới nơi rồi.</li>
  <li><strong>Triệu chứng:</strong> Edit Distance bản hai hàng trả sai ở <code>('abcdef', 'x')</code> dù <code>('horse', 'ros')</code> trông gần đúng.<br><strong>Nguyên nhân:</strong> Sau khi tráo <code>prev</code> và <code>cur</code>, ô <code>cur[0]</code> vẫn giữ giá trị cũ từ hàng <code>i - 2</code>.<br><strong>Cách sửa:</strong> Gán rõ <code>cur[0] = i</code> ngay đầu mỗi hàng.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Chỉ mở từng tầng gợi ý khi bạn kẹt quá 10 phút.</p>
<details>
  <summary>Gợi ý 1 — Bản đồ câu trạng thái (4 câu hỏi) &amp; quy tắc chứng minh tham lam</summary>
  <ul>
    <li><strong>Trạng thái Nhiệm vụ 1:</strong> <code>countUpgradePlans</code>: <code>dp[i]</code> = số cách lên bậc <code>i</code> (<code>BigInt</code>); <code>minMaintenanceCost</code>: phí ít nhất để đứng trên <code>i</code> trước khi trả <code>cost[i]</code>; <code>maxShiftEarnings</code>: tổng lớn nhất từ các ca <code>0..i</code>; <code>minQuotaBundles</code>: ít gói nhất ra đúng <code>a</code>; <code>countPaymentPlans</code>: số cách đạt tổng <code>a</code>.</li>
    <li><strong>Trạng thái Nhiệm vụ 2:</strong> <code>countDecodeMessages</code>: số cách giải mã tiền tố <code>digits[0..i)</code>; <code>segmentLogQuery</code>: tiền tố <code>str[0..i)</code> có cắt được không; <code>longestMetricTrend</code>: <code>tails[k]</code> = đuôi nhỏ nhất của một dãy tăng dài <code>k + 1</code>; <code>maxAmplifierProduct</code>: giữ cả <code>hi</code> (lớn nhất) và <code>lo</code> (âm nhất) kết thúc tại <code>i</code>; <code>maxCooldownProfit</code>: ba trạng thái <code>hold</code>, <code>sold</code>, <code>rest</code> cuối ngày <code>d</code>.</li>
    <li><strong>Trạng thái Nhiệm vụ 3:</strong> <code>countGridRoutes</code>: số đường tới <code>(r, c)</code>; <code>diffLineMatch</code> / <code>computeEditScript</code>: hai tiền tố <code>[0..i)</code> và <code>[0..j)</code> (chữ cuối ở <code>i - 1</code> và <code>j - 1</code>); <code>packSprintKnapsack</code>: giá trị lớn nhất dùng <code>i</code> món đầu với sức chứa <code>c</code>; <code>largestOpenSquare</code>: cạnh lớn nhất của hình vuông toàn <code>'1'</code> KẾT THÚC ở góc dưới-phải <code>(r, c)</code>; <code>longestPalindromicSubseq</code>: độ dài LPS trong đoạn <code>s[i..j]</code>.</li>
    <li><strong>Chứng minh tham lam Nhiệm vụ 4:</strong> Jump Game I/II = <em>tham lam luôn đi trước</em> (tập ô tới được là đoạn liền <code>[0..far]</code>); Gas Station = nếu bình âm khi rời <code>i</code> thì không trạm nào trong <code>[start..i]</code> xuất phát được, cộng <code>total &gt;= 0</code> bảo đảm tồn tại đáp án; Non-overlapping Intervals = <em>lập luận đổi chỗ</em> (thay buổi đầu của lịch tối ưu bất kỳ bằng buổi kết thúc sớm nhất không bao giờ giảm sức chứa còn lại).</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 2 — Phép chuyển khó, luật truy vết &amp; nguyên nhân gốc của Sự cố 9A–9D</summary>
  <ul>
    <li><strong>Truy vết House Robber:</strong> đi ngược từ <code>i = n - 1</code>. Ở <code>i === 0</code>, lấy <code>0</code> nếu <code>dp[0] &gt; 0</code>. Ngược lại nếu <code>dp[i] === dp[i - 1]</code> thì bỏ (<code>i -= 1</code>); không thì lấy <code>i</code> (<code>i -= 2</code>). Với đoạn B vòng tròn (<code>1..n-1</code>), truyền <code>offset = 1</code> để chỉ số trả về khớp mảng gốc.</li>
    <li><strong>Thứ tự DP khoảng (<code>longestPalindromicSubseq</code>):</strong> <code>dp[i][j]</code> đọc <code>dp[i + 1][j - 1]</code> (hàng dưới, cột trái), <code>dp[i + 1][j]</code> (hàng dưới) và <code>dp[i][j - 1]</code> (cột trái). Cho <code>i</code> chạy từ <code>n - 1</code> xuống <code>0</code> và <code>j</code> từ <code>i + 1</code> lên <code>n - 1</code> bảo đảm cả ba ô đều đã sẵn.</li>
    <li><strong>Sự cố 9A:</strong> thay <code>if (memo[k])</code> bằng <code>Map.has(k)</code> (hoặc <code>memo[k] !== undefined</code>); trong <code>minCentsInt32Buggy</code>, thay <code>INT32_MAX</code> bằng <code>amount + 1</code> <em>và</em> đổi cả phép so cuối thành <code>dp[amount] &gt; amount ? -1 : dp[amount]</code> (nếu quên đổi dòng cuối, ca không đổi được sẽ trả <code>amount + 1</code>, ví dụ <code>6</code> thay vì <code>-1</code>).</li>
    <li><strong>Sự cố 9B:</strong> cho <code>s</code> chạy ngược (từ <code>half</code> xuống <code>w</code>) trong <code>canSplitWorkloadBuggy</code>; đổi hai vòng lặp để <code>for (const c of coins)</code> nằm ngoài <code>for (let a = c; a &lt;= amount; a++)</code> trong <code>countComboBundlesBuggy</code>.</li>
    <li><strong>Sự cố 9C:</strong> thêm trạng thái <code>sold</code> vào <code>stockCooldownBuggy</code> (chỉ mua từ <code>rest</code>); thêm <code>cur[0] = i;</code> ngay đầu vòng ngoài của <code>editDistanceTwoRowBuggy</code>.</li>
    <li><strong>Sự cố 9D:</strong> sắp theo <code>a[1]</code> (điểm kết thúc) trong <code>scheduleSessionsByStartBuggy</code>; giữ biến <code>total</code> và trả <code>total &gt;= 0 ? start : -1</code> trong <code>findStartNoTotalBuggy</code>; chỉ duyệt trong <code>projectMembers</code> ở <code>suggestAssigneeBuggy</code> (kiểm tiền tố trước, sau đó OSA với ngưỡng <code>1</code> nếu <code>Math.min(q.length, low.length) &lt;= 3</code>, ngược lại <code>2</code>).</li>
  </ul>
</details>
<details>
  <summary>Gợi ý 3 — Khung gần lời giải cho 4 thuật toán dễ vướng nhất</summary>
  <pre><code class="language-javascript">// --- Hint 3A: longestMetricTrend (O(n log n) with firstTrue + sequence reconstruction) ---
function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + ((hi - lo) &gt;&gt; 1);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
// For each index i with x = nums[i]:
//   pos = firstTrue(0, tails.length, (k) =&gt; tails[k] &gt;= x)
//   set tails[pos] = x and tailIdx[pos] = i
//   if (pos &gt; 0) parent[i] = tailIdx[pos - 1]
// Walk back from tailIdx[tails.length - 1] via parent[] and reverse!

// --- Hint 3B: computeEditScript traceback from (n, m) ---
// while (i &gt; 0 || j &gt; 0):
//   if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; a[i - 1] === b[j - 1]) { i--; j--; }           // keep
//   else if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j - 1] + 1) { ... } // replace at i - 1
//   else if (i &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j] + 1) { ... }              // delete at i - 1
//   else { ... }                                                          // insert at index i

// --- Hint 3C: matchSimpleRegex (LC 10) star transition ---
// Base row 0: for (let j = 2; j &lt;= m; j++) if (pattern[j - 1] === '*') dp[0][j] = dp[0][j - 2];
// Transition for pattern[j - 1] === '*':
//   zeroCopies = dp[i][j - 2]
//   oneOrMore  = matches(str[i - 1], pattern[j - 2]) &amp;&amp; dp[i - 1][j]   // stays at j!</code></pre>
  <p><strong>Cách đọc bitmask ở Gợi ý 3D:</strong> <code>1 &lt;&lt; n</code> là <code>2^n</code> tập con của <code>n</code> phần tử. Mỗi bit thứ <code>i</code> của <code>mask</code> biểu diễn "ca/món <code>i</code> được chọn" (kiểm bằng <code>mask &amp; (1 &lt;&lt; i)</code>). Dịch phải <code>mask</code> đi 1 bit làm bit <code>i + 1</code> thẳng hàng với bit <code>i</code>, nên <code>(mask &amp; (mask &gt;&gt; 1)) !== 0</code> nghĩa là có hai bit <code>1</code> kề nhau; còn khi <code>n &gt;= 2</code>, kiểm đồng thời bit <code>0</code> và bit <code>n - 1</code> để loại vòng đầu–cuối (với <code>n = 1</code> cần trả sớm <code>nums[0]</code> vì bit <code>0</code> cũng chính là bit <code>n - 1</code>).</p>
  <pre><code class="language-javascript">// --- Hint 3D: refRobCircularBrute bitmask check (bench.mjs) ---
// if (n === 0) return 0;
// if (n === 1) return nums[0];                                          // guard: for n = 1, bit 0 IS bit n - 1!
// for (let mask = 0; mask &lt; (1 &lt;&lt; n); mask++) {
//   if ((mask &amp; (mask &gt;&gt; 1)) !== 0) continue;                           // adjacent in line
//   if ((mask &amp; 1) !== 0 &amp;&amp; (mask &amp; (1 &lt;&lt; (n - 1))) !== 0) continue;    // wraps 0 &amp; n-1 (only applies when n &gt;= 2)
//   ...
// }</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
  <tr><td>Nhiệm vụ 1 — DP 1D nền (<code>BigInt</code> trượt, Min Cost, truy vết House Robber I/II, lính canh Coin Change, thứ tự vòng lặp)</td><td>1.5</td><td><code>node --test --test-name-pattern='Task 1' lab9.test.mjs</code> báo <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Nhiệm vụ 2 — Tiền tố, LIS O(n log n) có khôi phục, Kadane hai trạng thái &amp; máy trạng thái ngày nghỉ</td><td>1.5</td><td><code>node --test --test-name-pattern='Task 2' lab9.test.mjs</code> báo <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Nhiệm vụ 3 — DP 2D &amp; Khoảng (Vật cản, LCS + <code>TRAN_O</code>, Edit Script, Cái túi 0/1, Maximal Square, LPS)</td><td>2</td><td><code>node --test --test-name-pattern='Task 3' lab9.test.mjs</code> báo <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Nhiệm vụ 4 — Tham lam (Jump I/II, Gas Station, Intervals) &amp; Bộ khớp Regex DP chống ReDoS</td><td>1.5</td><td><code>node --test --test-name-pattern='Task 4' lab9.test.mjs</code> báo <code>pass 3</code>, <code>fail 0</code>.</td></tr>
  <tr><td>Nhiệm vụ 5 — Tái hiện, chẩn đoán &amp; vá Sự cố 9A–9D không nới lỏng test</td><td>1.5</td><td><code>node --test incident.test.mjs</code> báo <code>pass 4</code>, <code>fail 0</code>; không xoá hay giảm điều kiện assertion.</td></tr>
  <tr><td>Nhiệm vụ 6 — 4 trọng tài, 200 ca đối chiếu, ≥ 2 ca biên tự chọn &amp; 4 phép đo</td><td>1.5</td><td><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>) và đủ 4 khối benchmark.</td></tr>
  <tr><td>Ghi chú kỹ thuật (<code>khoi-dau/NOTES.md</code>)</td><td>0.5</td><td>Điền đủ 8 mục (<code>## 9A</code>–<code>## 9D</code>, <code>## Benchmark 1</code>–<code>## Benchmark 4</code>) bằng lời của bạn kèm số liệu đo thật.</td></tr>
  <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Toàn bộ xanh: <code>tests 16, pass 16, fail 0</code> + <code>bench.mjs</code> thoát mã 0.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details>
  <summary>Chỉ mở sau khi làm xong</summary>
  <p>Chỉ đối chiếu lời giải tham khảo sau khi bạn đã tự làm xanh đủ 16 test và 200 ca đối chiếu. Để ý bốn quyết định thiết kế chính: (1) dùng hai biến trượt <code>BigInt</code> loại bỏ cả tràn 32-bit lẫn sai số <code>Number</code>; (2) giữ nguyên bảng đầy đủ khi cần truy vết (<code>maxShiftEarnings</code>, <code>diffLineMatch</code>, <code>computeEditScript</code>, <code>packSprintKnapsack</code>) và nén về O(1) hoặc 1–2 hàng O(C) khi chỉ cần giá trị tối ưu; (3) mọi thuật toán tham lam đều được ghép cặp với trọng tài DP/bitmask độc lập trong <code>bench.mjs</code>; và (4) các chốt an toàn production (<code>TRAN_O = 4_000_000</code>, phạm vi ứng viên theo <code>projectMembers</code>, bộ khớp regex DP) nằm ngay cạnh thuật toán.</p>
  <p><strong>1. Mã đầy đủ <code>giai/lab9.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 9: Dynamic Programming &amp; Greedy)
// Run tests: node --test --test-reporter=spec lab9.test.mjs

// --- Task 1: From Recursion to Rolling Variables &amp; Core 1D DP (Lessons 9.1 &amp; 9.2) ---

export function countUpgradePlans(n) {
  if (!Number.isInteger(n) || n &lt; 0) {
    throw new RangeError('n must be a non-negative integer');
  }
  if (n &lt;= 1) return 1n;
  let prev2 = 1n;
  let prev1 = 1n;
  for (let i = 2; i &lt;= n; i++) {
    const cur = prev1 + prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

export function minMaintenanceCost(cost) {
  const n = cost.length;
  if (n &lt;= 1) return 0;
  let prev2 = 0;
  let prev1 = 0;
  for (let i = 2; i &lt;= n; i++) {
    const cur = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

function solveLinearShifts(arr, offset) {
  const n = arr.length;
  if (n === 0) return { maxTotal: 0, pickedIndices: [] };
  if (n === 1) return { maxTotal: arr[0], pickedIndices: arr[0] &gt; 0 ? [offset] : [] };
  const dp = new Array(n);
  dp[0] = arr[0];
  dp[1] = Math.max(arr[0], arr[1]);
  for (let i = 2; i &lt; n; i++) {
    dp[i] = Math.max(dp[i - 1], dp[i - 2] + arr[i]);
  }
  const picked = [];
  let i = n - 1;
  while (i &gt;= 0) {
    if (i === 0) {
      if (dp[0] &gt; 0) picked.push(offset);
      break;
    }
    if (dp[i] === dp[i - 1]) {
      i -= 1;
    } else {
      picked.push(i + offset);
      i -= 2;
    }
  }
  picked.reverse();
  return { maxTotal: dp[n - 1], pickedIndices: picked };
}

export function maxShiftEarnings(payouts, circular = false) {
  const n = payouts.length;
  if (n === 0) return { maxTotal: 0, pickedIndices: [] };
  if (n === 1) return { maxTotal: payouts[0], pickedIndices: [0] };
  if (!circular) return solveLinearShifts(payouts, 0);
  const caseA = solveLinearShifts(payouts.slice(0, n - 1), 0);
  const caseB = solveLinearShifts(payouts.slice(1), 1);
  return caseA.maxTotal &gt;= caseB.maxTotal ? caseA : caseB;
}

export function minQuotaBundles(bundleSizes, target) {
  if (target === 0) return 0;
  const sentinel = target + 1;
  const dp = new Int32Array(target + 1).fill(sentinel);
  dp[0] = 0;
  for (let a = 1; a &lt;= target; a++) {
    for (const c of bundleSizes) {
      if (c &gt; 0 &amp;&amp; a &gt;= c &amp;&amp; dp[a - c] + 1 &lt; dp[a]) {
        dp[a] = dp[a - c] + 1;
      }
    }
  }
  return dp[target] &gt; target ? -1 : dp[target];
}

export function countPaymentPlans(coins, amount, ordered = false) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  if (!ordered) {
    // Combinations (LC 518): coins in OUTER loop
    for (const c of coins) {
      if (c &lt;= 0) continue;
      for (let a = c; a &lt;= amount; a++) {
        dp[a] += dp[a - c];
      }
    }
  } else {
    // Ordered sequences (LC 377): amount in OUTER loop
    for (let a = 1; a &lt;= amount; a++) {
      for (const c of coins) {
        if (c &gt; 0 &amp;&amp; a &gt;= c) {
          dp[a] += dp[a - c];
        }
      }
    }
  }
  return dp[amount];
}

// --- Task 2: Prefix, Ending-Here, LIS O(n log n) &amp; State-Machine 1D DP (Lessons 9.2, 9.4 &amp; 9.6) ---

export function countDecodeMessages(digits) {
  const n = digits.length;
  if (n === 0 || digits[0] === '0') return 0;
  let prev2 = 1; // dp[0]
  let prev1 = 1; // dp[1]
  for (let i = 2; i &lt;= n; i++) {
    let cur = 0;
    const one = digits[i - 1];
    if (one &gt;= '1' &amp;&amp; one &lt;= '9') cur += prev1;
    const two = Number(digits.slice(i - 2, i));
    if (two &gt;= 10 &amp;&amp; two &lt;= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

export function segmentLogQuery(str, dict) {
  const n = str.length;
  const wordSet = new Set(dict);
  let maxLen = 0;
  for (const w of wordSet) {
    if (w.length &gt; maxLen) maxLen = w.length;
  }
  const dp = new Uint8Array(n + 1);
  const prev = new Int32Array(n + 1).fill(-1);
  dp[0] = 1;
  for (let i = 1; i &lt;= n; i++) {
    const minJ = Math.max(0, i - maxLen);
    for (let j = i - 1; j &gt;= minJ; j--) {
      if (dp[j] &amp;&amp; wordSet.has(str.slice(j, i))) {
        dp[i] = 1;
        prev[i] = j;
        break;
      }
    }
  }
  if (!dp[n]) return { ok: false, words: [] };
  const words = [];
  let cur = n;
  while (cur &gt; 0) {
    const j = prev[cur];
    words.push(str.slice(j, cur));
    cur = j;
  }
  words.reverse();
  return { ok: true, words };
}

function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + ((hi - lo) &gt;&gt; 1);
    if (ok(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

export function longestMetricTrend(nums) {
  const n = nums.length;
  if (n === 0) return { length: 0, sequence: [] };
  const tails = [];
  const tailIdx = [];
  const parent = new Int32Array(n).fill(-1);

  for (let i = 0; i &lt; n; i++) {
    const x = nums[i];
    const pos = firstTrue(0, tails.length, (k) =&gt; tails[k] &gt;= x);
    if (pos === tails.length) {
      tails.push(x);
      tailIdx.push(i);
    } else {
      tails[pos] = x;
      tailIdx[pos] = i;
    }
    if (pos &gt; 0) parent[i] = tailIdx[pos - 1];
  }

  const seq = [];
  let cur = tailIdx[tailIdx.length - 1];
  while (cur !== -1) {
    seq.push(nums[cur]);
    cur = parent[cur];
  }
  seq.reverse();
  return { length: tails.length, sequence: seq };
}

export function maxAmplifierProduct(nums) {
  let hi = nums[0];
  let lo = nums[0];
  let best = nums[0];
  for (let i = 1; i &lt; nums.length; i++) {
    const x = nums[i];
    const a = hi * x;
    const b = lo * x;
    const nextHi = Math.max(x, a, b);
    const nextLo = Math.min(x, a, b);
    hi = nextHi;
    lo = nextLo;
    if (hi &gt; best) best = hi;
  }
  return best;
}

export function maxCooldownProfit(prices) {
  if (prices.length === 0) return 0;
  let hold = -Infinity;
  let sold = -Infinity;
  let rest = 0;
  for (const p of prices) {
    const nextHold = Math.max(hold, rest - p);
    const nextSold = hold + p;
    const nextRest = Math.max(rest, sold);
    hold = nextHold;
    sold = nextSold;
    rest = nextRest;
  }
  return Math.max(sold, rest);
}

// --- Task 3: 2D DP Tables — Grids, Two Strings, 0/1 Knapsack &amp; Intervals (Lessons 9.3, 9.4 &amp; 9.6) ---

export function countGridRoutes(grid) {
  const R = grid.length;
  if (R === 0) return 0;
  const C = grid[0].length;
  if (C === 0 || grid[0][0] === 1 || grid[R - 1][C - 1] === 1) return 0;
  const row = new Array(C).fill(0);
  row[0] = 1;
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (grid[r][c] === 1) {
        row[c] = 0;
      } else if (c &gt; 0) {
        row[c] += row[c - 1];
      }
    }
  }
  return row[C - 1];
}

export function diffLineMatch(linesA, linesB) {
  const n = linesA.length;
  const m = linesB.length;
  if (n * m &gt; 4_000_000) {
    throw new RangeError('LCS table exceeds TRAN_O cap (4,000,000 cells)');
  }
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (linesA[i - 1] === linesB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = dp[i - 1][j] &gt;= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
      }
    }
  }
  const common = [];
  let i = n;
  let j = m;
  while (i &gt; 0 &amp;&amp; j &gt; 0) {
    if (linesA[i - 1] === linesB[j - 1]) {
      common.push(linesA[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] &gt;= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  common.reverse();
  return { length: dp[n][m], common };
}

export function computeEditScript(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 0; i &lt;= n; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= m; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  const ops = [];
  let i = n;
  let j = m;
  while (i &gt; 0 || j &gt; 0) {
    if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; a[i - 1] === b[j - 1]) {
      i--;
      j--;
    } else if (i &gt; 0 &amp;&amp; j &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j - 1] + 1) {
      ops.push({ op: 'replace', from: a[i - 1], to: b[j - 1], index: i - 1 });
      i--;
      j--;
    } else if (i &gt; 0 &amp;&amp; dp[i][j] === dp[i - 1][j] + 1) {
      ops.push({ op: 'delete', char: a[i - 1], index: i - 1 });
      i--;
    } else {
      ops.push({ op: 'insert', char: b[j - 1], index: i });
      j--;
    }
  }
  ops.reverse();
  return { distance: dp[n][m], ops };
}

export function packSprintKnapsack(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(capacity + 1));
  for (let i = 1; i &lt;= n; i++) {
    const { weight, value } = items[i - 1];
    for (let c = 0; c &lt;= capacity; c++) {
      let best = dp[i - 1][c];
      if (weight &lt;= c) {
        const take = dp[i - 1][c - weight] + value;
        if (take &gt; best) best = take;
      }
      dp[i][c] = best;
    }
  }
  const pickedIds = [];
  let totalWeight = 0;
  let c = capacity;
  for (let i = n; i &gt;= 1; i--) {
    if (dp[i][c] !== dp[i - 1][c]) {
      pickedIds.push(items[i - 1].id);
      totalWeight += items[i - 1].weight;
      c -= items[i - 1].weight;
    }
  }
  pickedIds.reverse();
  return { maxValue: dp[n][capacity], totalWeight, pickedIds };
}

export function largestOpenSquare(matrix) {
  const R = matrix.length;
  if (R === 0) return 0;
  const C = matrix[0].length;
  if (C === 0) return 0;
  let prev = new Int32Array(C + 1);
  let cur = new Int32Array(C + 1);
  let maxSide = 0;
  for (let r = 1; r &lt;= R; r++) {
    cur.fill(0);
    for (let c = 1; c &lt;= C; c++) {
      const cell = matrix[r - 1][c - 1];
      if (cell === '1' || cell === 1) {
        const side = 1 + Math.min(prev[c], cur[c - 1], prev[c - 1]);
        cur[c] = side;
        if (side &gt; maxSide) maxSide = side;
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return maxSide * maxSide;
}

export function longestPalindromicSubseq(s) {
  const n = s.length;
  if (n === 0) return 0;
  const dp = Array.from({ length: n }, () =&gt; new Int32Array(n));
  for (let i = n - 1; i &gt;= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j &lt; n; j++) {
      if (s[i] === s[j]) {
        dp[i][j] = dp[i + 1][j - 1] + 2;
      } else {
        dp[i][j] = dp[i + 1][j] &gt;= dp[i][j - 1] ? dp[i + 1][j] : dp[i][j - 1];
      }
    }
  }
  return dp[0][n - 1];
}

// --- Task 4: Greedy Algorithms &amp; Anti-ReDoS Regex DP (Lessons 9.5 &amp; 9.6) ---

export function planLabHops(jumps) {
  const n = jumps.length;
  if (n &lt;= 1) return { reachable: true, minJumps: 0 };
  let far = 0;
  let levelEnd = 0;
  let minJumps = 0;
  for (let i = 0; i &lt; n - 1; i++) {
    if (i &gt; far) return { reachable: false, minJumps: -1 };
    const reach = i + jumps[i];
    if (reach &gt; far) far = reach;
    if (i === levelEnd) {
      minJumps++;
      levelEnd = far;
      if (levelEnd &gt;= n - 1) return { reachable: true, minJumps };
    }
  }
  return far &gt;= n - 1 ? { reachable: true, minJumps } : { reachable: false, minJumps: -1 };
}

export function findCircuitStart(gas, cost) {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i &lt; gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank &lt; 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total &gt;= 0 ? start : -1;
}

export function scheduleMaxLabSessions(intervals) {
  if (intervals.length === 0) return { kept: [], removedCount: 0 };
  const sorted = intervals
    .map((x) =&gt; [x[0], x[1]])
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : a[0] - b[0]));
  const kept = [sorted[0]];
  let lastEnd = sorted[0][1];
  for (let i = 1; i &lt; sorted.length; i++) {
    if (sorted[i][0] &gt;= lastEnd) {
      kept.push(sorted[i]);
      lastEnd = sorted[i][1];
    }
  }
  return { kept, removedCount: intervals.length - kept.length };
}

export function matchSimpleRegex(str, pattern) {
  const n = str.length;
  const m = pattern.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Uint8Array(m + 1));
  dp[0][0] = 1;
  for (let j = 2; j &lt;= m; j++) {
    if (pattern[j - 1] === '*') {
      dp[0][j] = dp[0][j - 2];
    }
  }
  const matches = (sc, pc) =&gt; pc === '.' || sc === pc;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      if (pattern[j - 1] === '*') {
        // Zero copies of preceding char OR consume str[i - 1] and stay at pattern[j - 1]
        dp[i][j] =
          dp[i][j - 2] || (matches(str[i - 1], pattern[j - 2]) &amp;&amp; dp[i - 1][j]) ? 1 : 0;
      } else {
        dp[i][j] = matches(str[i - 1], pattern[j - 1]) &amp;&amp; dp[i - 1][j - 1] ? 1 : 0;
      }
    }
  }
  return dp[n][m] === 1;
}</code></pre>
  <p><strong>2. Mã đã vá <code>giai/incident-buggy.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// LabFlow — Patched reference solution for Task 5 (Incidents 9A-9D)
// Run tests: node --test --test-reporter=spec incident.test.mjs

// --- Incident 9A FIXED: check memo[k] !== undefined + use safe sentinel (amount + 1) ---

export function countStrideWaysBuggy(n) {
  const memo = new Map();
  let calls = 0;
  function dfs(k) {
    calls++;
    if (k === 0) return 1;
    if (k &lt; 0) return 0;
    if (memo.has(k)) return memo.get(k);
    const ans = dfs(k - 3) + dfs(k - 6);
    memo.set(k, ans);
    return ans;
  }
  return { ways: dfs(n), calls };
}

export function minCentsInt32Buggy(coins, amount) {
  const SENTINEL = amount + 1;
  const dp = new Int32Array(amount + 1);
  dp.fill(SENTINEL);
  dp[0] = 0;
  for (let a = 1; a &lt;= amount; a++) {
    for (const c of coins) {
      if (a &gt;= c) {
        const cand = dp[a - c] + 1;
        if (cand &lt; dp[a]) dp[a] = cand;
      }
    }
  }
  return dp[amount] &gt; amount ? -1 : dp[amount];
}

// --- Incident 9B FIXED: backward inner loop for 0/1 knapsack + coins outer loop for combinations ---

export function canSplitWorkloadBuggy(weights) {
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum % 2 !== 0) return false;
  const half = sum / 2;
  const dp = new Uint8Array(half + 1);
  dp[0] = 1;
  for (const w of weights) {
    for (let s = half; s &gt;= w; s--) {
      if (dp[s - w]) dp[s] = 1;
    }
  }
  return dp[half] === 1;
}

export function countComboBundlesBuggy(coins, amount) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const c of coins) {
    for (let a = c; a &lt;= amount; a++) {
      dp[a] += dp[a - c];
    }
  }
  return dp[amount];
}

// --- Incident 9C FIXED: 3-state cooldown machine + reset cur[0] = i each row ---

export function stockCooldownBuggy(prices) {
  if (prices.length === 0) return 0;
  let hold = -Infinity;
  let sold = -Infinity;
  let rest = 0;
  for (const p of prices) {
    const nextHold = Math.max(hold, rest - p);
    const nextSold = hold + p;
    const nextRest = Math.max(rest, sold);
    hold = nextHold;
    sold = nextSold;
    rest = nextRest;
  }
  return Math.max(sold, rest);
}

export function editDistanceTwoRowBuggy(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let j = 0; j &lt;= m; j++) prev[j] = j;
  for (let i = 1; i &lt;= n; i++) {
    cur[0] = i;
    for (let j = 1; j &lt;= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1];
      } else {
        cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

// --- Incident 9D FIXED: sort by end time, check total &gt;= 0, scope candidates to projectMembers + short-word &lt;= 1 ---

export function scheduleSessionsByStartBuggy(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals
    .map((x) =&gt; [x[0], x[1]])
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : a[0] - b[0]));
  const kept = [sorted[0]];
  let lastEnd = sorted[0][1];
  for (let i = 1; i &lt; sorted.length; i++) {
    if (sorted[i][0] &gt;= lastEnd) {
      kept.push(sorted[i]);
      lastEnd = sorted[i][1];
    }
  }
  return kept;
}

export function findStartNoTotalBuggy(gas, cost) {
  let total = 0;
  let tank = 0;
  let start = 0;
  for (let i = 0; i &lt; gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank &lt; 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total &gt;= 0 ? start : -1;
}

function osaDistance(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () =&gt; new Int32Array(m + 1));
  for (let i = 0; i &lt;= n; i++) dp[i][0] = i;
  for (let j = 0; j &lt;= m; j++) dp[0][j] = j;
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i &gt; 1 &amp;&amp; j &gt; 1 &amp;&amp; a[i - 1] === b[j - 2] &amp;&amp; a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[n][m];
}

export function suggestAssigneeBuggy(query, _allAccounts, projectMembers) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  // Security rule (jql.ts): NEVER search outside the caller's visible projectMembers
  for (const name of projectMembers) {
    if (name.toLowerCase().startsWith(q)) return name;
  }
  let bestName = null;
  let bestDist = Infinity;
  for (const name of projectMembers) {
    const low = name.toLowerCase();
    const maxAllowed = Math.min(q.length, low.length) &lt;= 3 ? 1 : 2;
    const d = osaDistance(q, low);
    if (d &lt;= maxAllowed &amp;&amp; d &lt; bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  return bestName;
}</code></pre>
  <p><strong>3. Mã đầy đủ <code>giai/bench.mjs</code>:</strong></p>
  <pre><code class="language-javascript">// LabFlow — Differential Testing (200 seeded trials) + 4 Real Benchmarks (Task 6 Reference)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  countUpgradePlans,
  maxShiftEarnings,
  minQuotaBundles,
  longestMetricTrend,
  packSprintKnapsack,
  planLabHops,
  scheduleMaxLabSessions,
  matchSimpleRegex,
  longestPalindromicSubseq,
} from './lab9.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Part A: 4 independent brute-force / DP referees (Task 6) ---

function refRobCircularBrute(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  if (n === 1) return nums[0];
  let best = 0;
  const limit = 1 &lt;&lt; n;
  for (let mask = 0; mask &lt; limit; mask++) {
    if ((mask &amp; (mask &gt;&gt; 1)) !== 0) continue;
    if ((mask &amp; 1) !== 0 &amp;&amp; (mask &amp; (1 &lt;&lt; (n - 1))) !== 0) continue;
    let sum = 0;
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) sum += nums[i];
    }
    if (sum &gt; best) best = sum;
  }
  return best;
}

function refKnapsackBrute(items, capacity) {
  const n = items.length;
  let best = 0;
  const limit = 1 &lt;&lt; n;
  for (let mask = 0; mask &lt; limit; mask++) {
    let w = 0;
    let v = 0;
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) {
        w += items[i].weight;
        v += items[i].value;
      }
    }
    if (w &lt;= capacity &amp;&amp; v &gt; best) best = v;
  }
  return best;
}

function refJumpDp(jumps) {
  const n = jumps.length;
  if (n &lt;= 1) return { reachable: true, minJumps: 0 };
  const dp = new Array(n).fill(Infinity);
  dp[n - 1] = 0;
  for (let i = n - 2; i &gt;= 0; i--) {
    const maxIdx = Math.min(n - 1, i + jumps[i]);
    for (let j = i + 1; j &lt;= maxIdx; j++) {
      if (dp[j] + 1 &lt; dp[i]) dp[i] = dp[j] + 1;
    }
  }
  return Number.isFinite(dp[0])
    ? { reachable: true, minJumps: dp[0] }
    : { reachable: false, minJumps: -1 };
}

function refIntervalBrute(intervals) {
  const n = intervals.length;
  let best = 0;
  const limit = 1 &lt;&lt; n;
  for (let mask = 0; mask &lt; limit; mask++) {
    const chosen = [];
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) chosen.push(intervals[i]);
    }
    if (chosen.length &lt;= best) continue;
    chosen.sort((a, b) =&gt; a[0] - b[0]);
    let ok = true;
    for (let i = 1; i &lt; chosen.length; i++) {
      if (chosen[i][0] &lt; chosen[i - 1][1]) {
        ok = false;
        break;
      }
    }
    if (ok) best = chosen.length;
  }
  return best;
}

// --- Part B: Custom edge cases (&gt;= 2 required) ---
const CUSTOM_EDGE_CASES = [
  {
    name: 'Single-shift circular ring still takes that shift',
    run: () =&gt; assert.deepEqual(maxShiftEarnings([99], true), { maxTotal: 99, pickedIndices: [0] }),
  },
  {
    name: 'Non-canonical bundle system [1, 4, 6] for target 8 picks 4+4 not 6+1+1',
    run: () =&gt; assert.equal(minQuotaBundles([1, 4, 6], 8), 2),
  },
  {
    name: 'Interval DP handles single char and non-palindromic string cleanly',
    run: () =&gt; {
      assert.equal(longestPalindromicSubseq('z'), 1);
      assert.equal(longestPalindromicSubseq('abccba'), 6);
    },
  },
];

// --- Differential runner (200 seeded trials: 50 x 4 algorithms) ---

const rng = makeRng(90210);
let passed = 0;

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rng() * 25));
  const got = maxShiftEarnings(arr, true);
  const exp = refRobCircularBrute(arr);
  assert.equal(got.maxTotal, exp, 'RobCircular mismatch on ' + JSON.stringify(arr));
  let sum = 0;
  for (let i = 0; i &lt; got.pickedIndices.length; i++) {
    sum += arr[got.pickedIndices[i]];
    if (i &gt; 0) assert.ok(got.pickedIndices[i] - got.pickedIndices[i - 1] &gt;= 2);
  }
  if (n &gt;= 2 &amp;&amp; got.pickedIndices.length &gt;= 2) {
    assert.ok(!(got.pickedIndices[0] === 0 &amp;&amp; got.pickedIndices[got.pickedIndices.length - 1] === n - 1));
  }
  assert.equal(sum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const items = Array.from({ length: n }, (_, i) =&gt; ({
    id: 'I' + i,
    weight: 1 + Math.floor(rng() * 8),
    value: 1 + Math.floor(rng() * 20),
  }));
  const cap = 1 + Math.floor(rng() * 18);
  const got = packSprintKnapsack(items, cap);
  const exp = refKnapsackBrute(items, cap);
  assert.equal(got.maxValue, exp, 'Knapsack mismatch cap=' + cap);
  const byId = new Map(items.map((x) =&gt; [x.id, x]));
  let wSum = 0;
  let vSum = 0;
  for (const id of got.pickedIds) {
    wSum += byId.get(id).weight;
    vSum += byId.get(id).value;
  }
  assert.equal(wSum, got.totalWeight);
  assert.ok(wSum &lt;= cap);
  assert.equal(vSum, exp);
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 12);
  const jumps = Array.from({ length: n }, () =&gt; Math.floor(rng() * 4));
  const got = planLabHops(jumps);
  const exp = refJumpDp(jumps);
  assert.deepEqual(got, exp, 'Jump mismatch on ' + JSON.stringify(jumps));
  passed++;
}

for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 10);
  const ivs = Array.from({ length: n }, () =&gt; {
    const s = Math.floor(rng() * 12);
    const len = 1 + Math.floor(rng() * 6);
    return [s, s + len];
  });
  const got = scheduleMaxLabSessions(ivs);
  const expMaxKept = refIntervalBrute(ivs);
  assert.equal(got.kept.length, expMaxKept, 'Interval mismatch on ' + JSON.stringify(ivs));
  assert.equal(got.removedCount, n - expMaxKept);
  for (let i = 1; i &lt; got.kept.length; i++) {
    assert.ok(got.kept[i][0] &gt;= got.kept[i - 1][1]);
  }
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 2 entries to CUSTOM_EDGE_CASES in bench.mjs'
);
for (const c of CUSTOM_EDGE_CASES) c.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Climbing Stairs — Naive Recursion vs Memo vs Tabulation vs Rolling O(1) (Lesson 9.1) ---

function climbNaiveCount(n) {
  let calls = 0;
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    return f(k - 1) + f(k - 2);
  }
  return { ways: f(n), calls };
}

function climbMemoCount(n) {
  let calls = 0;
  const memo = new Int32Array(n + 1).fill(-1);
  function f(k) {
    calls++;
    if (k &lt;= 1) return 1;
    if (memo[k] !== -1) return memo[k];
    memo[k] = f(k - 1) + f(k - 2);
    return memo[k];
  }
  return { ways: f(n), calls };
}

function climbTable(n) {
  const dp = new Int32Array(n + 1);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i &lt;= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}

console.log('&#92;n--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---');
for (const n of [10, 20, 30, 36]) {
  const t0 = performance.now();
  const rN = climbNaiveCount(n);
  const msN = (performance.now() - t0).toFixed(2);

  const t1 = performance.now();
  const rM = climbMemoCount(n);
  const msM = (performance.now() - t1).toFixed(3);

  const t2 = performance.now();
  const rT = climbTable(n);
  const msT = (performance.now() - t2).toFixed(3);

  const t3 = performance.now();
  const rB = countUpgradePlans(n);
  const msB = (performance.now() - t3).toFixed(3);

  assert.equal(rN.ways, rM.ways);
  assert.equal(rM.ways, rT);
  assert.equal(BigInt(rT), rB);
  console.log(
    'n=' + String(n).padStart(2) +
    ' | naive: calls=' + String(rN.calls).padStart(8) + ' (' + msN + 'ms)' +
    ' | memo: calls=' + String(rM.calls).padStart(2) + ' (' + msM + 'ms)' +
    ' | table: (' + msT + 'ms) | rollingBigInt=' + rB + ' (' + msB + 'ms)'
  );
}
let fA = 1;
let fB = 1;
for (let i = 2; i &lt;= 80; i++) {
  const next = fA + fB;
  fA = fB;
  fB = next;
}
console.log('Precision check n=80 | JS Number=' + fB + ' | exact BigInt=' + countUpgradePlans(80));

// --- Benchmark 2: Automated Greedy Counterexample Finder (Lesson 9.5) + LIS O(n^2) vs O(n log n) (Lesson 9.2) ---

function greedyCoinCount(coinsDesc, amount) {
  let rem = amount;
  let used = 0;
  for (const c of coinsDesc) {
    const take = Math.floor(rem / c);
    used += take;
    rem -= take * c;
  }
  return rem === 0 ? used : -1;
}

console.log('&#92;n--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---');
const rngCoins = makeRng(2026);
let failSystems = 0;
let firstCe = null;
for (let s = 0; s &lt; 200; s++) {
  const a = 2 + Math.floor(rngCoins() * 11);
  const b = a + 1 + Math.floor(rngCoins() * 14);
  const coins = [1, a, b];
  const coinsDesc = [b, a, 1];
  let broken = false;
  for (let amt = 1; amt &lt;= 60; amt++) {
    const g = greedyCoinCount(coinsDesc, amt);
    const d = minQuotaBundles(coins, amt);
    if (g !== d) {
      broken = true;
      if (!firstCe) firstCe = { coins, amt, greedy: g, dp: d };
      break;
    }
  }
  if (broken) failSystems++;
}
console.log(
  'Non-canonical systems found: ' + failSystems + '/200' +
  ' | first counterexample: coins=' + JSON.stringify(firstCe.coins) +
  ' amount=' + firstCe.amt + ' greedy=' + firstCe.greedy + ' vs dp=' + firstCe.dp
);

function lisQuadratic(nums) {
  const n = nums.length;
  const dp = new Int32Array(n).fill(1);
  let best = 0;
  for (let i = 0; i &lt; n; i++) {
    for (let j = 0; j &lt; i; j++) {
      if (nums[j] &lt; nums[i] &amp;&amp; dp[j] + 1 &gt; dp[i]) dp[i] = dp[j] + 1;
    }
    if (dp[i] &gt; best) best = dp[i];
  }
  return best;
}

console.log('&#92;n--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---');
const rngLis = makeRng(777);
for (const n of [500, 2000, 5000]) {
  const arr = Array.from({ length: n }, () =&gt; Math.floor(rngLis() * 100000));
  const tQ = performance.now();
  const lenQ = lisQuadratic(arr);
  const msQ = (performance.now() - tQ).toFixed(2);

  const tL = performance.now();
  const resL = longestMetricTrend(arr);
  const msL = (performance.now() - tL).toFixed(2);

  assert.equal(lenQ, resL.length);
  console.log('n=' + String(n).padStart(4) + ' lisLen=' + lenQ + ' | O(n^2): ' + msQ + 'ms | O(n log n): ' + msL + 'ms');
}

// --- Benchmark 3: 2D LCS Memo Key Overhead — String Key vs Numeric Map vs Int32Array vs 2-Row Table (Lesson 9.4) ---

function makeDna(len, seed) {
  const r = makeRng(seed);
  const alpha = 'ACGT';
  let out = '';
  for (let i = 0; i &lt; len; i++) out += alpha[Math.floor(r() * 4)];
  return out;
}

function lcsMemoStringKey(a, b) {
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i + ',' + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoNumKey(a, b) {
  const stride = b.length + 1;
  const memo = new Map();
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const key = i * stride + j;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo.set(key, ans);
    return ans;
  }
  return f(a.length, b.length);
}

function lcsMemoTypedArray(a, b) {
  const n = a.length;
  const m = b.length;
  const stride = m + 1;
  const memo = new Int32Array((n + 1) * stride).fill(-1);
  function f(i, j) {
    if (i === 0 || j === 0) return 0;
    const idx = i * stride + j;
    if (memo[idx] !== -1) return memo[idx];
    const ans = a[i - 1] === b[j - 1] ? 1 + f(i - 1, j - 1) : Math.max(f(i - 1, j), f(i, j - 1));
    memo[idx] = ans;
    return ans;
  }
  return f(n, m);
}

function lcsTwoRowTable(a, b) {
  const n = a.length;
  const m = b.length;
  let prev = new Int32Array(m + 1);
  let cur = new Int32Array(m + 1);
  for (let i = 1; i &lt;= n; i++) {
    for (let j = 1; j &lt;= m; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[m];
}

console.log('&#92;n--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---');
const dnaA = makeDna(600, 101);
const dnaB = makeDna(600, 202);
const tS = performance.now();
const ansS = lcsMemoStringKey(dnaA, dnaB);
const msS = (performance.now() - tS).toFixed(2);

const tN = performance.now();
const ansN = lcsMemoNumKey(dnaA, dnaB);
const msN = (performance.now() - tN).toFixed(2);

const tA = performance.now();
const ansA = lcsMemoTypedArray(dnaA, dnaB);
const msA = (performance.now() - tA).toFixed(2);

const tR = performance.now();
const ansR = lcsTwoRowTable(dnaA, dnaB);
const msR = (performance.now() - tR).toFixed(2);

assert.equal(ansS, ansN);
assert.equal(ansN, ansA);
assert.equal(ansA, ansR);
console.log(
  'LCS=' + ansR +
  ' | string-key Map: ' + msS + 'ms' +
  ' | int-key Map: ' + msN + 'ms' +
  ' | flat Int32Array memo: ' + msA + 'ms' +
  ' | 2-row bottom-up: ' + msR + 'ms'
);

// --- Benchmark 4: Regex Backtracking Explosion (ReDoS) vs O(n*m) DP Table (Lesson 9.6) ---

function regexNaiveCount(s, p) {
  let calls = 0;
  function dfs(i, j) {
    calls++;
    if (j === p.length) return i === s.length;
    const firstMatch = i &lt; s.length &amp;&amp; (p[j] === '.' || p[j] === s[i]);
    if (j + 1 &lt; p.length &amp;&amp; p[j + 1] === '*') {
      return dfs(i, j + 2) || (firstMatch &amp;&amp; dfs(i + 1, j));
    }
    return firstMatch &amp;&amp; dfs(i + 1, j + 1);
  }
  return { matched: dfs(0, 0), calls };
}

console.log('&#92;n--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---');
const pat = 'b*b*b*b*b*b*c';
for (const k of [14, 18, 22, 26]) {
  const text = 'b'.repeat(k) + 'z';
  const tNaive = performance.now();
  const rNaive = regexNaiveCount(text, pat);
  const msNaive = (performance.now() - tNaive).toFixed(2);

  const tDp = performance.now();
  const rDp = matchSimpleRegex(text, pat);
  const msDp = (performance.now() - tDp).toFixed(3);

  assert.equal(rNaive.matched, false);
  assert.equal(rDp, false);
  const cells = (text.length + 1) * (pat.length + 1);
  console.log(
    'k=' + k +
    ' | naive-backtrack: calls=' + String(rNaive.calls).padStart(7) + ' (' + msNaive + 'ms)' +
    ' | DP table: cells=' + cells + ' (' + msDp + 'ms)'
  );
}</code></pre>
  <p><strong>4. Mẫu ghi chú <code>giai/NOTES.md</code>:</strong></p>
  <pre><code class="language-text"># Lab 9 Engineering Notes (Reference Example)

## 9A
- Root cause: &#96;countStrideWaysBuggy&#96; checked &#96;if (memo[k])&#96; instead of &#96;memo.has(k)&#96; (or &#96;memo[k] !== undefined&#96;), so every cached &#96;0&#96; looked like a cache miss and recomputed exponentially (&#96;57,313&#96; calls on &#96;n = 61&#96; instead of &#96;&lt;= 60&#96;). Meanwhile, &#96;minCentsInt32Buggy&#96; filled an &#96;Int32Array&#96; with &#96;2147483647&#96; (&#96;INT32_MAX&#96;), so &#96;(dp[a - c] + 1) | 0&#96; overflowed to &#96;-2147483648&#96; on unreachable subproblems like &#96;coins = [4, 6], amount = 5&#96; and won every comparison.
- Fix: Use &#96;Map&#96; with &#96;memo.has(k)&#96; (or &#96;Int32Array&#96; filled with &#96;-1&#96;) so cached &#96;0&#96; hits in O(1), and use sentinel &#96;amount + 1&#96; in &#96;minCentsInt32Buggy&#96; (checking &#96;dp[amount] &gt; amount ? -1 : dp[amount]&#96;).

## 9B
- Root cause: &#96;canSplitWorkloadBuggy&#96; ran the 1D 0/1 knapsack inner loop FORWARD (&#96;s = w..half&#96;), letting &#96;dp[s - w]&#96; already include the current item &#96;w&#96; and reuse it (turning &#96;[2, 4, 10]&#96; into &#96;true&#96; by reusing &#96;2&#96; four times on the &#96;w = 2&#96; iteration: &#96;2 + 2 + 2 + 2 = 8&#96;). &#96;countComboBundlesBuggy&#96; put &#96;amount&#96; in the outer loop and &#96;coins&#96; in the inner loop, counting ordered sequences (&#96;6&#96; on &#96;[2, 3, 5], 8&#96;) instead of unordered combinations (&#96;3&#96;).
- Fix: Run the 0/1 knapsack inner loop BACKWARD (&#96;s = half..w&#96;) so &#96;dp[s - w]&#96; still refers to the previous row (without &#96;w&#96;), and put &#96;coins&#96; in the OUTER loop and &#96;amount&#96; in the INNER loop for unordered Coin Change II combinations.

## 9C
- Root cause: &#96;stockCooldownBuggy&#96; only tracked two states (&#96;hold&#96;, &#96;free&#96;), omitting the mandatory 1-day post-sale cooldown state; on &#96;[2, 5, 7, 1, 6]&#96; it sold at &#96;7&#96; and immediately bought at &#96;1&#96; (&#96;10&#96; instead of &#96;8&#96;). &#96;editDistanceTwoRowBuggy&#96; reused two rolling rows without resetting &#96;cur[0] = i&#96; at the start of each row &#96;i&#96;, leaving stale column-0 values from two rows earlier and returning wrong distances on &#96;('abcdef', 'x')&#96;.
- Fix: Add the third state &#96;sold&#96; (&#96;nextHold = max(hold, rest - p)&#96;, &#96;nextSold = hold + p&#96;, &#96;nextRest = max(rest, sold)&#96;, updated simultaneously from yesterday's values) and assign &#96;cur[0] = i&#96; at the start of every outer loop iteration in 2-row Edit Distance.

## 9D
- Root cause: &#96;scheduleSessionsByStartBuggy&#96; sorted by start time, letting a long early interval &#96;[1, 12]&#96; block three short sessions (&#96;1&#96; kept instead of &#96;3&#96;). &#96;findStartNoTotalBuggy&#96; omitted the global &#96;total &gt;= 0&#96; check, returning &#96;2&#96; instead of &#96;-1&#96; when total gas &#96;&lt;&#96; total cost (&#96;[1, 2, 3]&#96; vs &#96;[2, 3, 2]&#96;). &#96;suggestAssigneeBuggy&#96; scanned &#96;allAccounts&#96; instead of &#96;projectMembers&#96; (leaking hidden account &#96;'sec_admin'&#96; on &#96;'sec_admn'&#96; — user enumeration) and allowed edit distance &#96;2&#96; on 3-letter inputs (&#96;'tip'&#96; matched &#96;'type'&#96;).
- Fix: Sort intervals by END time ascending (exchange argument), return &#96;total &gt;= 0 ? start : -1&#96; in Gas Station, and restrict "Did you mean" candidates strictly to &#96;projectMembers&#96; (prefix check first, then OSA distance &#96;&lt;= 1&#96; if &#96;min(q.length, name.length) &lt;= 3&#96; else &#96;&lt;= 2&#96;, matching &#96;src/services/work/jql.ts&#96;).

## Benchmark 1
- Naive recursion explodes at ~&#96;1.618^n&#96; (&#96;177&#96; → &#96;21,891&#96; → &#96;2,692,537&#96; → &#96;48,315,633&#96; calls at &#96;n = 36&#96;, taking ~205ms), whereas memoization cuts it to &#96;2n - 1&#96; (&#96;71&#96; calls, sub-millisecond) and bottom-up / rolling variables drop recursion completely. At &#96;n = 80&#96;, IEEE-754 &#96;Number&#96; drifts to &#96;37889062373143900&#96; (off by 6), proving why &#96;BigInt&#96; (or modulo &#96;10^9 + 7&#96;) is required past &#96;n = 78&#96;.

## Benchmark 2
- Automated counterexample scanning found &#96;128/200&#96; random 3-coin systems &#96;{1, a, b}&#96; where greedy fails, immediately surfacing &#96;[1, 9, 16]&#96; at &#96;amount = 18&#96; (&#96;greedy = 3&#96; via &#96;16+1+1&#96; vs &#96;dp = 2&#96; via &#96;9+9&#96;). On LIS, &#96;O(n log n)&#96; with &#96;tails[] + firstTrue&#96; stayed under &#96;0.5ms&#96; at &#96;n = 5,000&#96; while &#96;O(n^2)&#96; climbed to ~&#96;40ms&#96; (~90x slower on the author's machine).

## Benchmark 3
- All four LCS implementations have identical &#96;O(n * m)&#96; complexity (&#96;360,000&#96; states, &#96;LCS = 393&#96;), yet constant factors differ by &gt;40x: &#96;string-key Map&#96; (&#96;~127ms&#96;) allocates and hashes hundreds of thousands of strings, &#96;int-key Map&#96; (&#96;~51ms&#96;) drops string allocations, flat &#96;Int32Array&#96; memo (&#96;~6ms&#96;) removes hash-table overhead (~21x faster than string keys), and &#96;2-row bottom-up&#96; (&#96;~2.85ms&#96;) removes recursion too while cutting memory to &#96;O(m)&#96;.

## Benchmark 4
- On pattern &#96;b*b*b*b*b*b*c&#96;, naive recursive backtracking climbs from &#96;93,023&#96; calls (&#96;k = 14&#96;) to &#96;2,013,759&#96; calls (&#96;k = 26&#96;), whereas the &#96;O(n * m)&#96; DP table fills only &#96;392&#96; cells in &#96;&lt; 0.05ms&#96; (&gt;5,000x fewer operations). In production (like &#96;thiNoiThuan.ts&#96; on &#96;cuongthai.com&#96;), defend against ReDoS by avoiding nested quantifiers, capping input length before any quadratic/regex check, and using linear-time engines or DP tables.</code></pre>
  <p><strong>5. Output chạy thật đủ 16 test + 200 ca đối chiếu + 4 benchmark (đo trên máy soạn macOS arm64, Node v26.8.1):</strong></p>
  <div class="out">✔ Incident 9A: truthy memo recomputes zero exponentially and Int32 sentinel wraps negative (0.535833ms)
✔ Incident 9B: forward 1D knapsack reuses items and swapped loops count ordered sequences (0.123125ms)
✔ Incident 9C: 2-state stock breaks cooldown rule and 2-row edit distance forgets cur[0] = i (0.116875ms)
✔ Incident 9D: wrong greedy rules and "Did you mean" user-enumeration + short-word leak (1.035667ms)
✔ Task 1.1: countUpgradePlans (BigInt rolling) and minMaintenanceCost (1.199125ms)
✔ Task 1.2: maxShiftEarnings (House Robber I &amp; II with index traceback) (0.566625ms)
✔ Task 1.3: minQuotaBundles (sentinel) and countPaymentPlans (loop order) (0.156958ms)
✔ Task 2.1: countDecodeMessages (zero traps) and segmentLogQuery (reconstruction) (0.214041ms)
✔ Task 2.2: longestMetricTrend (O(n log n) firstTrue + valid sequence) (0.1815ms)
✔ Task 2.3: maxAmplifierProduct (two-state Kadane) and maxCooldownProfit (3-state) (0.108083ms)
✔ Task 3.1: countGridRoutes (obstacles) and diffLineMatch (LCS + TRAN_O guard) (0.212083ms)
✔ Task 3.2: computeEditScript (Levenshtein + valid ops traceback) (0.196ms)
✔ Task 3.3: packSprintKnapsack, largestOpenSquare, and longestPalindromicSubseq (0.231625ms)
✔ Task 4.1: planLabHops (Jump Game I &amp; II, n - 2 boundary) (0.136709ms)
✔ Task 4.2: findCircuitStart (Gas Station) and scheduleMaxLabSessions (end-time sort) (0.160167ms)
✔ Task 4.3: matchSimpleRegex (LC 10 DP immune to backtracking ReDoS) (0.181292ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.488583</div>
  <div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Climbing Stairs — Naive vs Memo vs Table vs Rolling BigInt ---
n=10 | naive: calls=     177 (0.03ms) | memo: calls=19 (0.023ms) | table: (0.011ms) | rollingBigInt=89 (0.017ms)
n=20 | naive: calls=   21891 (0.19ms) | memo: calls=39 (0.007ms) | table: (0.003ms) | rollingBigInt=10946 (0.001ms)
n=30 | naive: calls= 2692537 (11.47ms) | memo: calls=59 (0.014ms) | table: (0.006ms) | rollingBigInt=1346269 (0.002ms)
n=36 | naive: calls=48315633 (205.65ms) | memo: calls=71 (0.041ms) | table: (0.002ms) | rollingBigInt=24157817 (0.002ms)
Precision check n=80 | JS Number=37889062373143900 | exact BigInt=37889062373143906

--- Benchmark 2A: Automated Counterexample Scan (200 seeded coin systems {1, a, b}, amount 1..60) ---
Non-canonical systems found: 128/200 | first counterexample: coins=[1,9,16] amount=18 greedy=3 vs dp=2

--- Benchmark 2B: LIS O(n^2) DP vs O(n log n) Binary Search ---
n= 500 lisLen=40 | O(n^2): 0.83ms | O(n log n): 0.26ms
n=2000 lisLen=81 | O(n^2): 5.16ms | O(n log n): 0.29ms
n=5000 lisLen=134 | O(n^2): 39.54ms | O(n log n): 0.44ms

--- Benchmark 3: 2D LCS Memo Storage (L=600, 360,000 states, same O(n*m)) ---
LCS=393 | string-key Map: 127.27ms | int-key Map: 50.79ms | flat Int32Array memo: 6.12ms | 2-row bottom-up: 2.85ms

--- Benchmark 4: LC 10 Regex — Naive Backtracking vs O(n*m) DP on b*b*b*b*b*b*c ---
k=14 | naive-backtrack: calls=  93023 (1.11ms) | DP table: cells=224 (0.176ms)
k=18 | naive-backtrack: calls= 311695 (5.30ms) | DP table: cells=280 (0.035ms)
k=22 | naive-backtrack: calls= 851759 (8.75ms) | DP table: cells=336 (0.048ms)
k=26 | naive-backtrack: calls=2013759 (20.65ms) | DP table: cells=392 (0.036ms)</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Delete and Earn cho giá trị thưa tới <code>10^9</code> (<code>LC 740</code>, Medium — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-4-nhan-dien">Bài 9.4</a>):</strong> Thêm hàm <code>maxQuotaPointsSparse(values)</code> vào <code>lab9.mjs</code> xử lý giá trị lên tới <code>1.000.000.000</code> (không thể cấp phát mảng dài <code>max + 1</code>). Gom tổng điểm từng giá trị khác nhau vào <code>Map</code>, sắp mảng khoá tăng dần, rồi chạy House Robber với quy tắc: nếu <code>keys[i] === keys[i - 1] + 1</code> thì xung đột, còn cách nhau &gt; 1 thì cộng thẳng — thời gian O(n log n), bộ nhớ O(u). <strong>Đạt khi:</strong> <code>[2, 2, 3, 3, 3, 4]</code> ra <code>9</code>, <code>[1, 1, 1, 2, 4, 5, 5, 5, 6]</code> ra <code>18</code>, và <code>[1_000_000_000, 1_000_000_000, 999_999_999, 500_000_000]</code> ra <code>2_500_000_000</code> mà không cấp phát mảng độ dài <code>max + 1</code> (tự kiểm: chạy với giá trị tới <code>1_000_000_000</code> hoàn tất gọn trong bộ nhớ O(u), không báo hết bộ nhớ).</li>
  <li><strong>Target Sum bằng biến đổi đại số (<code>LC 494</code>, Medium — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Bài 9.6</a>):</strong> Thêm hàm <code>countTargetSignWays(nums, target)</code> rút <code>P - M = target</code> và <code>P + M = sum</code> thành <code>P = (sum + target) / 2</code>, rồi đếm số tập con tổng <code>P</code> bằng cái túi 0/1 một hàng chạy ngược. Xử lý số 0 (<code>[0, 0, 1]</code>, <code>target = 1</code> → <code>4</code> vì <code>+0</code> và <code>-0</code> là hai lựa chọn riêng), <code>sum + target</code> lẻ và <code>Math.abs(target) &gt; sum</code>. <strong>Đạt khi:</strong> <code>([2, 1, 3], 0)</code> → <code>2</code>, <code>([0, 0, 1], 1)</code> → <code>4</code>, <code>([7], -7)</code> → <code>1</code>, <code>([1, 2, 3], 5)</code> → <code>0</code>, và khớp 100/100 ca ngẫu nhiên với trọng tài vét cạn <code>2^n</code>.</li>
  <li><strong>Partition Labels (<code>LC 763</code>) &amp; Xen kẽ chuỗi log trong bộ nhớ O(m) (<code>LC 97</code> — <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-6-luyen">Bài 9.6</a>):</strong> Thêm <code>partitionLogBatches(str)</code> (hai lượt tham lam giữ <code>last[ch]</code>, cắt khi <code>i === end</code>) và <code>isInterleavedLog(s1, s2, s3)</code> nén xuống đúng một hàng <code>Uint8Array(m + 1)</code>. <strong>Đạt khi:</strong> <code>partitionLogBatches('abacdcdefe')</code> trả <code>[3, 4, 3]</code>, <code>partitionLogBatches('eccbbbbdec')</code> trả <code>[10]</code>, <code>isInterleavedLog('aab', 'ab', 'abaab')</code> trả <code>true</code> (vượt bẫy tham lam đi vào ngõ cụt), và <code>isInterleavedLog('ab', 'cd', 'adbc')</code> trả <code>false</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Chương 9 ứng với việc gì khi đi làm:</strong> Mọi mẫu trong lab này đều có mặt trực tiếp trong mã production của <code>cuongthai.com</code> và công việc backend hằng ngày: (1) <strong>memoisation chính là cache có khoá đầy đủ</strong> (ở <code>src/routes/gifs.routes.ts</code>, thêm phân trang buộc phải mở rộng khoá thành <code>query@offset</code> — thiếu một chiều đầu vào sẽ trả nhầm dữ liệu ở cả cache lẫn DP); (2) <strong>đặt trần an toàn cho bảng DP bậc hai</strong> (<code>desktop/src/main/agent/diff.ts</code> chặn bảng LCS ở <code>TRAN_O = 4_000_000</code> ô và <code>src/services/ctlanguage/thiNoiThuan.ts</code> giới hạn độ dài văn bản trước khi chạy LCS để input lạ không làm treo event loop đơn luồng của Node); (3) <strong>so khớp mờ gắn với phạm vi quyền</strong> (<code>src/services/work/jql.ts</code> chạy Damerau-Levenshtein OSA chỉ trên <code>ctx.members</code> kèm ngưỡng <code>&lt;= 1</code> cho từ ngắn để chặn rò rỉ tài khoản); và (4) <strong>nhận ra khi nào "tối ưu sách giáo khoa" đang tối ưu sai mục tiêu sản phẩm</strong> (<code>src/services/work/ai.service.ts › planSprint</code> cố ý chọn tham lam theo rank thay vì cái túi 0/1 để không bao giờ bỏ lỗi nghiêm trọng chỉ để nhồi thêm một điểm sprint).</p>
<p><strong>Ba câu phỏng vấn hay gặp kèm trả lời mẫu ngắn:</strong></p>
<ul>
  <li><strong>Câu 1: "Đọc một đề lạ, bạn phân biệt quay lui, quy hoạch động và tham lam thế nào?"</strong><br><em>Trả lời mẫu:</em> "Em phác bản vét cạn đệ quy trước. Nếu tham số các lời gọi không bao giờ lặp — hoặc đề yêu cầu liệt kê mọi cấu hình — đó là quay lui kèm cắt nhánh. Nếu cùng một bộ tham số nhỏ lặp lại giữa các nhánh thì có bài toán con gối nhau, dùng DP và nói to 4 câu (trạng thái, chuyển, cơ sở, thứ tự). Trước khi dựng bảng, em kiểm xem có một luật cục bộ chứng minh được bằng lập luận đổi chỗ hay luôn đi trước không; chỉ cần tìm ra một phản ví dụ nhỏ là em ở lại với DP."</li>
  <li><strong>Câu 2: "Khi nén cái túi 0/1 xuống mảng 1 chiều, vì sao vòng sức chứa phải chạy NGƯỢC — và chuyện gì xảy ra nếu chạy xuôi?"</strong><br><em>Trả lời mẫu:</em> "Ở cái túi 0/1, hàng <code>i</code> chỉ được đọc hàng <code>i - 1</code> (khi chưa xét món <code>i</code>). Chạy sức chứa giảm dần bảo đảm <code>dp[c - w]</code> vẫn mang giá trị của hàng trước khi tính <code>dp[c]</code>. Chạy tăng dần sẽ đọc <code>dp[c - w]</code> vừa bị cập nhật ở hàng hiện tại, cho phép lấy cùng một món nhiều lần — vô tình biến bài toán thành cái túi không giới hạn."</li>
  <li><strong>Câu 3: "Vì sao LCS từ trên xuống dùng <code>memo.get(i + ',' + j)</code> đôi khi bị Time Limit Exceeded dù Big-O vẫn là O(n·m)?"</strong><br><em>Trả lời mẫu:</em> "Big-O giấu mất hằng số và chi phí cấp phát bộ nhớ. Tạo và băm một chuỗi mới ở mỗi trạng thái sinh ra hàng trăm nghìn chuỗi rác và kích hoạt garbage collector — đo thật chậm hơn ~20 lần so với mảng phẳng <code>Int32Array</code> đánh chỉ số <code>i * (m + 1) + j</code> và ~40 lần so với bảng 2 hàng từ dưới lên, chưa kể đệ quy còn có nguy cơ tràn ngăn xếp khi <code>n + m</code> vượt ~7.000–10.000 tầng trên Node."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dynamic programming — DP (quy hoạch động)</span><span class="v">Giải bài toán lớn bằng cách ghép đáp án của các bài toán con gối nhau nhỏ hơn, mỗi bài toán con chỉ tính đúng một lần.</span></div>
  <div class="kv"><span class="k">Memoisation vs Tabulation (nhớ từ trên xuống / lập bảng từ dưới lên)</span><span class="v">Đệ quy kèm sổ nhớ so với điền mảng lặp từ ca cơ sở theo thứ tự phụ thuộc.</span></div>
  <div class="kv"><span class="k">Rolling variables / rolling array (biến trượt / mảng cuốn)</span><span class="v">Chỉ giữ 1–2 ô hoặc 1–2 hàng mà công thức chuyển đọc tới để hạ bộ nhớ từ O(n) xuống O(1) hoặc O(n·m) xuống O(m).</span></div>
  <div class="kv"><span class="k">Traceback (truy vết khôi phục)</span><span class="v">Đi ngược từ ô đáp án trên bảng DP đầy đủ để tìm lại đúng tập món đồ, dãy con hoặc danh sách phép sửa đã chọn.</span></div>
  <div class="kv"><span class="k">State machine DP (DP máy trạng thái)</span><span class="v">Đặt tên các tình huống rời rạc ở mỗi bước (như <code>hold</code>, <code>sold</code>, <code>rest</code>) và cập nhật đồng thời mọi mũi chuyển.</span></div>
  <div class="kv"><span class="k">Canonical coin system (hệ mệnh giá chính tắc)</span><span class="v">Bộ mệnh giá mà luật tham lam lấy đồng lớn nhất luôn cho số đồng ít nhất (tiền thật được thiết kế như vậy; mệnh giá tuỳ ý cần DP).</span></div>
  <div class="kv"><span class="k">Exchange argument &amp; Greedy stays ahead (lập luận đổi chỗ &amp; tham lam luôn đi trước)</span><span class="v">Hai cách chứng minh tiêu chuẩn trong phỏng vấn cho thấy không lời giải tối ưu nào thắng được lựa chọn tham lam.</span></div>
  <div class="kv"><span class="k">ReDoS (từ chối dịch vụ bằng biểu thức chính quy)</span><span class="v">Lỗi quay lui hàm mũ trong bộ máy regex trên đầu vào được chọn kỹ, phòng bằng DP/ô-tô-mát, tránh lượng từ lồng nhau và chặn độ dài đầu vào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn nói to 4 câu (<strong>Trạng thái · Phép chuyển · Ca cơ sở · Thứ tự tính + Đáp án</strong>) trước khi viết dòng code DP đầu tiên — đa số lỗi phỏng vấn bắt nguồn từ việc chưa định nghĩa rõ <code>dp[...]</code>.</li>
  <li>Cảnh giác các bẫy DP im lặng: <code>if (memo[k])</code> trên đáp án <code>0</code>, tràn <code>MAX_VALUE + 1</code> (dùng <code>amount + 1</code>), vòng cái túi 0/1 chạy xuôi, đảo hai vòng Coin Change II, quên gán <code>cur[0] = i</code> ở hàng cuốn, và khoá memo dạng chuỗi.</li>
  <li>Giữ cả bảng DP khi cần khôi phục đáp án (chỉ số House Robber, dòng chung LCS, phép sửa Edit Distance, món đồ cái túi 0/1); chỉ nén bộ nhớ xuống O(1) hoặc O(m) khi chỉ cần giá trị tối ưu.</li>
  <li>Đừng tin tham lam nếu chưa có chứng minh và stress test — phép quét 200 hệ xu làm tham lam gãy ngay ở <code>128/200</code> hệ, trong khi 200 ca đối chiếu xác nhận Jump Game và Xếp lịch theo điểm kết thúc khớp 0 lỗi với DP/vét cạn.</li>
  <li>Áp dụng tư duy Chương 9 để bảo vệ hệ thống thật: chặn trần <code>n·m</code> (<code>TRAN_O = 4_000_000</code>), giới hạn ứng viên "Did you mean" trong người gọi được phép thấy, và dùng bảng DP / bộ khớp tuyến tính thay cho regex quay lui.</li>
  <li>Bước tiếp theo: làm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-7-quiz">9.7 — Quiz Chương 9</a>, sau đó bước sang <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Chương 10 — Thể hiện trong buổi phỏng vấn</a>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về node --test, reporter và cờ --test-name-pattern dùng xuyên suốt bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN JavaScript Reference</span><span class="lc-sub">Tài liệu chính thức về BigInt, Int32Array, Uint8Array, Map và Set dùng cho bảng DP và biến trượt an toàn độ chính xác.</span></span>
</a>
</div>
`,
};
