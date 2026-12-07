/**
 * dsa-interview — 🧪 Lab 8 — LabFlow Test Matrix, Bundle Planner & Exam Scheduler (Backtracking) / 🧪 Lab 8 — Bộ tổ hợp kiểm thử, gói thiết bị & xếp lịch thi LabFlow (Quay lui)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-8.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-8/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 8 — LabFlow Test Matrix, Bundle Planner & Exam Scheduler (Backtracking)|||🧪 Lab 8 — Bộ tổ hợp kiểm thử, gói thiết bị & xếp lịch thi LabFlow (Quay lui)",
  slug: "dsa-lab-8",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 8: tự tay cài đặt 18 hàm quay lui (tập con, hoán vị, tổ hợp, Combination Sum I/II, tích Đề-các, N-Queens, Word Search, xếp lịch thi CSP, Sudoku MRV và chia xô cắt nhánh) cho LabFlow bằng Node.js, vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Hands-on Lab 8 · Backtracking</span>
<h2>Build and debug the LabFlow Test Matrix, Bundle Planner &amp; Exam Scheduler</h2>
<p class="lead">Whenever an interview prompt asks for "all subsets", "every valid schedule", or "whether any path exists" under tiny limits (<code>n &lt;= 10..20</code>), the answer is almost always backtracking. The code is short, yet a single shared-reference push, one missed unchoose, an <code>i &gt; 0</code> dedup bug, or a missing pruning bound quietly wrecks both OA submissions and production services. In this lab, you will build 18 Chapter 8 backtracking functions for LabFlow from scratch, patch 4 realistic incidents (including an OTP prefix-pruning timing leak), and verify your pruning gains with 200 differential trials and 4 real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 8 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for university lab booking, sensor kits, test matrices, and final exam timetabling), your squad must ship the combinatorial search and constraint-solving engine. Every module mirrors real production concerns inside <code>cuongthai.com</code> — decision-table test rule caps in <code>src/services/work/testDesign.ts</code> (where <code>decisionRules()</code> enumerates 2^n rules and caps inputs at <code>.max(10)</code>), SWT301 test-matrix generation (the exact Cartesian product that <code>generatePairwise()</code> shrinks), menu/breadcrumb DAG path auditing, and constant-time OTP verification in <code>src/services/otp.service.ts</code> / <code>src/utils/crypto.ts</code> (stopping attackers from turning brute force into a 60-guess backtracking tree) — alongside the exact backtracking patterns tested in backend <strong>OJT (On-the-Job Training — enterprise internship)</strong> / Intern <strong>Online Assessments (OA)</strong> and coding interviews. <em>(Notation such as <code>LC 78</code> throughout this lab refers to problem #78 on LeetCode.)</em></p>
<p>Plan for <strong>4–6 hours</strong> (~3.5–4 hours if you already feel comfortable with recursion; plan for <strong>5–6 hours</strong> on your first pass through backtracking), split cleanly into <strong>3 sessions</strong>: <strong>Session 1</strong> for Tasks 1–2 (~90–120 min), <strong>Session 2</strong> for Tasks 3–4 (~100–140 min, until <code>lab8.test.mjs</code> is 12/12 green — if your first pass runs slower, you can defer the 3 heaviest pruning functions <code>scheduleExams</code>, <code>canBalanceFourCrates</code>, and <code>solveSudokuMRV</code> to a dedicated follow-up pass using Hint 3's skeleton), and <strong>Session 3</strong> for Tasks 5–6 (~60–80 min). Every task drills a core lesson of Chapter 8: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">8.1 Backtracking template: choose, explore, unchoose</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">8.2 Combinations, combination sum, and deduplication</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">8.3 Pruning: N-Queens, Word Search, Sudoku, and exam scheduling</a>, and the mixed set in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">8.4 Practice set 8</a>. It also connects back to bitmask operations from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">Lesson 1.4</a> and grid DFS semantics from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Lesson 7.2</a>. (When overlapping subproblems repeat inside the recursion tree and you only need a count or optimal value, you will turn recursion into dynamic programming in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Chapter 9 — Dynamic Programming</a>.)</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Core Template (~40–50 min)</span><span class="lz-v">Guard exponential limits and build subsets (<code>generateFlagSubsets</code> LC 78), two-piece-state permutations (<code>assignRoleOrders</code> LC 46), DAG breadcrumb paths (<code>findAllMenuPaths</code> LC 797), case variants (<code>expandCodeVariants</code> LC 784), and value-parameter XOR totals (<code>sumSubsetXor</code> LC 1863 — Lessons 8.1 &amp; 8.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Four Knobs (~50–70 min)</span><span class="lz-v">Dial all four backtracking knobs: bounded combinations (<code>pickLabTeams</code> LC 77), reusable budget packages (<code>buildReusablePackages</code> LC 39), duplicate-stock packages with same-level dedup (<code>buildPhysicalPackages</code> LC 40), SWT301 Cartesian test matrices (<code>buildTestMatrix</code> LC 17), balanced brackets (<code>generateValidBrackets</code> LC 22), and choose-by-value shortcodes (<code>countUniqueShortcodes</code> LC 1079 — Lessons 8.2 &amp; 8.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · CSP &amp; Grid (~50–70 min)</span><span class="lz-v">Prune early with O(1) checks: 3-Set N-Queens with node counter (<code>solveBeaconGrid</code> LC 51), Word Search with char-count pre-check + rare-end reversal + in-place restore (<code>traceTrayCode</code> LC 79), FPTU exam timetabling via graph coloring (<code>scheduleExams</code> — can defer to a follow-up pass if pacing slowly), and max-value inspection routes (<code>maxInspectionValue</code> LC 1219 — Lessons 8.3 &amp; 8.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Deep Pruning (~50–70 min)</span><span class="lz-v">Combine branch-and-bound upper bounds (<code>maxUniqueTagSplit</code> LC 1593), descending-sort + bucket symmetry breaking + empty-bucket cutoff (<code>canBalanceFourCrates</code> LC 473), and 3-bitmask + MRV Sudoku solving (<code>solveSudokuMRV</code> LC 37 — Lessons 8.3 &amp; 8.4; the last two can be tackled in a follow-up pass with Hint 3 if needed).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Patch 4 Incidents (~35–45 min)</span><span class="lz-v">Reproduce, diagnose from failing test diffs, and fix 4 real Chapter 8 production bugs in <code>incident-buggy.mjs</code> — shared <code>path</code> ref + missing <code>used[i] = 0</code>, unsorted stock + <code>i &gt; 0</code> dedup, permanent grid <code>visited</code> + missing <code>diag2.delete</code>, and an early-exit OTP prefix oracle patched with <code>crypto.timingSafeEqual</code> — then document each in <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing (~25–35 min)</span><span class="lz-v">Implement bitmask and brute-force referees plus custom edge cases in <code>bench.mjs</code>, pass 200 seeded differential trials across 4 algorithms, measure 4 real pruning benchmarks (sort+break, N-Queens bitmask, Word Search pre-check, Sudoku MRV + upper bound), and finish <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the hardest ideas:</strong> picture <em>core backtracking</em> as walking a maze holding a spool of thread tied at the entrance — every choice unspools thread (<code>push</code>), and every dead end rewinds back to the last junction (<code>pop</code>) so sibling corridors start from an identical state. Picture <em>the four knobs</em> as forming SWP391 teams (order does not matter, so only look forward from <code>start</code>) and paying at the canteen from your own wallet (two identical 10k bills are interchangeable at the same decision level, so skip duplicate siblings with <code>i &gt; start</code>, yet still allow taking both bills by going deeper). Picture <em>CSP pruning &amp; MRV</em> as solving Sudoku with a pencil: erase a conflicting digit immediately instead of filling all 81 squares first, and pick the empty square with the fewest valid digits before guessing anywhere else.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can answer the 4 design questions aloud (path, choices at this level, when to record a snapshot, exact state to undo) and translate them into clean choose → explore → unchoose code without reference-aliasing or leaked-state bugs.</li>
  <li>I can set all 4 combination/dedup knobs accurately (<code>i</code> vs <code>i + 1</code> vs <code>0 + used[]</code>, recording condition, <code>sort + break</code>, and same-level <code>i &gt; start</code> skipping or frequency-array choose-by-value).</li>
  <li>I can cut exponential trees by orders of magnitude using O(1) conflict Sets/bitmasks, pre-search necessary conditions, rare-end reversal, MRV variable ordering, branch-and-bound upper bounds, and bucket symmetry breaking.</li>
  <li>I can recognize why early-exit secret comparisons give attackers a backtracking pruning oracle and defend sensitive checks using <code>crypto.timingSafeEqual</code> plus attempt limits.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (Session 1: Tasks 1–2; Session 2: Tasks 3–4 until <code>lab8.test.mjs</code> is 12/12; Session 3: Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab8.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, enforced by <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have filled in every section of <code>khoi-dau/NOTES.md</code> (<code>## 8A</code>–<code>## 8D</code> and <code>## Benchmark 1</code>–<code>## Benchmark 4</code>) in your own words backed by real test diffs and node counts.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ and a POSIX shell (macOS/Linux Terminal, or Git Bash / WSL on Windows). Zero third-party packages, no <code>npm install</code>, no network access needed. Every starter file uses native ES modules (<code>.mjs</code>) and built-in <code>node:test</code> / <code>node:crypto</code>. If you also practice in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 versions require <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below inside an empty working directory to generate <code>khoi-dau/</code> with all 6 starter files in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab8.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 8: Backtracking)
// Run tests: node --test --test-reporter=spec lab8.test.mjs

// --- Task 1: Core Backtracking Template — Choose, Explore, Unchoose (Lessons 8.1 &amp; 8.4) ---

export function generateFlagSubsets(flags) {
  // TODO: guard against exponential blowup: throw RangeError if !Array.isArray(flags) || flags.length &gt; 20
  // Return all subsets (power set) of flags using the loop-from-start template (LC 78)
  // Remember: push a SNAPSHOT ([...path]) at every node, recurse with (i + 1), and path.pop() on unwind
  throw new Error('TODO: implement generateFlagSubsets');
}

export function assignRoleOrders(members) {
  // TODO: guard against factorial blowup: throw RangeError if !Array.isArray(members) || members.length &gt; 10
  // Return all permutations of distinct members (LC 46)
  // State has TWO pieces: path[] and used[] (Uint8Array or boolean[]) — unwind BOTH in reverse order
  // Record a snapshot [...path] only at leaves (path.length === members.length)
  throw new Error('TODO: implement assignRoleOrders');
}

export function findAllMenuPaths(dag, src, dst) {
  // TODO: dag[u] lists outgoing neighbor indices from node u in a DAG (LC 797)
  // Return all directed paths from src to dst as arrays of node indices (each path starts with src, ends with dst)
  // Choose neighbor -&gt; push -&gt; recurse -&gt; pop; record [...path] when current === dst
  throw new Error('TODO: implement findAllMenuPaths');
}

export function expandCodeVariants(template) {
  // TODO: Letter Case Permutation (LC 784)
  // Each index i is one level: digits have 1 choice (keep), ASCII letters a-z / A-Z have 2 choices (lowercase, then uppercase)
  // Return all variant strings
  throw new Error('TODO: implement expandCodeVariants');
}

export function sumSubsetXor(nums) {
  // TODO: Sum of All Subset XOR Totals (LC 1863)
  // Use the take/skip binary decision tree passing accumulated xorVal as a VALUE parameter:
  // dfs(i, xorVal) = dfs(i + 1, xorVal ^ nums[i]) + dfs(i + 1, xorVal), returning xorVal at leaf (i === nums.length)
  throw new Error('TODO: implement sumSubsetXor');
}

// --- Task 2: The Four Knobs — Combinations, Sum Targets, Dedup &amp; Cartesian Product (Lessons 8.2 &amp; 8.4) ---

export function pickLabTeams(n, k) {
  // TODO: return all k-element combinations chosen from 1..n in ascending order (LC 77)
  // Handle edge cases: if k === 0 return [[]]; if k &lt; 0 || k &gt; n return []
  // Apply Knob 3 upper bound: need = k - path.length; stop loop at maxStart = n - need + 1
  throw new Error('TODO: implement pickLabTeams');
}

export function buildReusablePackages(costs, budget) {
  // TODO: Combination Sum (LC 39) — positive distinct costs, each cost may be reused unlimited times
  // Do NOT mutate caller's costs array: copy and sort ascending first
  // Knob 1: recurse with i (reusable); Knob 2: record [...path] when remain === 0;
  // Knob 3: if (sorted[i] &gt; remain) break (NOT continue)
  throw new Error('TODO: implement buildReusablePackages');
}

export function buildPhysicalPackages(stockCosts, budget) {
  // TODO: Combination Sum II (LC 40) — positive stockCosts may contain duplicates, each physical kit used at most once
  // Do NOT mutate caller's stockCosts array: copy and sort ascending first
  // Apply all 4 knobs:
  // - Knob 1: recurse with i + 1
  // - Knob 2: record [...path] when remain === 0
  // - Knob 3: if (sorted[i] &gt; remain) break
  // - Knob 4: if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue (same-level dedup, NEVER i &gt; 0)
  throw new Error('TODO: implement buildPhysicalPackages');
}

export function buildTestMatrix(optionLists) {
  // TODO: Cartesian product across optionLists (LC 17 generalized for SWT301 test matrices)
  // Example: [['Chrome', 'Firefox'], ['macOS', 'Linux']] -&gt; [['Chrome','macOS'], ['Chrome','Linux'], ['Firefox','macOS'], ['Firefox','Linux']]
  // Edge case: if optionLists.length === 0 or any inner list is empty, return [] (NOT [[]])
  throw new Error('TODO: implement buildTestMatrix');
}

export function generateValidBrackets(pairs) {
  // TODO: Generate Parentheses (LC 22)
  // Return all balanced strings of length 2 * pairs using two counters:
  // add '(' only if open &lt; pairs; add ')' only if close &lt; open; never build an invalid prefix
  // Edge case: pairs === 0 returns ['']
  throw new Error('TODO: implement generateValidBrackets');
}

export function countUniqueShortcodes(tiles) {
  // TODO: Letter Tile Possibilities (LC 1079)
  // tiles is a string of uppercase letters (may repeat); count all non-empty distinct sequences
  // Choose-by-value: build a frequency count array of length 26; at each level iterate 0..25 with count &gt; 0,
  // decrement count, add 1 + dfs(), then increment count back
  throw new Error('TODO: implement countUniqueShortcodes');
}

// --- Task 3: Constraint Satisfaction &amp; Early Pruning — N-Queens, Word Search &amp; Exam Scheduler (Lessons 8.3 &amp; 8.4) ---

export function solveBeaconGrid(n) {
  // TODO: N-Queens (LC 51) — place n non-attacking IoT beacons on an n x n grid
  // Use 3 Sets for O(1) attack checks: cols (c), diag1 (r - c), diag2 (r + c)
  // Count every recursive call to bt(row) in nodesVisited (including root bt(0) and leaf bt(n))
  // Format each board as an array of n strings using 'Q' and '.'
  // Return { solutions, nodesVisited }
  throw new Error('TODO: implement solveBeaconGrid');
}

export function traceTrayCode(board, word) {
  // TODO: Word Search (LC 79) — 4-directional grid DFS, each cell used at most once per path
  // 1) Pre-search necessary condition: count letters on board; if any char in word lacks enough copies, return false immediately
  // 2) Rare-end heuristic: if last char of word is rarer on board than first char, search reversed word
  // 3) Mark cell in-place with '#' before recursing and ALWAYS restore original char on unwind (even on true!)
  throw new Error('TODO: implement traceTrayCode');
}

export function scheduleExams(subjects, conflicts, maxSlots) {
  // TODO: Graph Coloring CSP (Lesson 8.3 — exam scheduling)
  // subjects: array of unique subject codes; conflicts: array of [subjA, subjB] pairs that share students
  // maxSlots: integer &gt;= 1 (slots numbered 1..maxSlots)
  // Build conflict adjacency list; assign a slot 1..maxSlots to each subject so no two conflicting subjects share a slot
  // Order subjects by descending conflict degree (most constrained first) for faster pruning
  // Return { possible: true, assignment } (plain object { [subject]: slotNumber }) or { possible: false, assignment: null }
  throw new Error('TODO: implement scheduleExams');
}

export function maxInspectionValue(grid) {
  // TODO: Path with Maximum Gold (LC 1219)
  // grid[r][c] &gt;= 0; 0 means empty/blocked cell. Start from any cell &gt; 0, move 4-directionally without revisiting
  // Mark current cell 0 while exploring neighbors, then ALWAYS restore original value on unwind
  // Return maximum total value collected along any valid path (0 if no positive cells)
  throw new Error('TODO: implement maxInspectionValue');
}

// --- Task 4: Advanced Pruning — Upper Bounds, Bucket Symmetry Breaking &amp; Sudoku MRV (Lessons 8.3 &amp; 8.4) ---

export function maxUniqueTagSplit(str) {
  // TODO: Split a String Into the Max Number of Unique Substrings (LC 1593)
  // Keep a Set seen of chosen substrings and track best + nodesVisited (increment at start of each bt(start) call)
  // Branch-and-bound upper bound: if (seen.size + (str.length - start) &lt;= best) return;
  // Return { maxParts: best, nodesVisited }
  throw new Error('TODO: implement maxUniqueTagSplit');
}

export function canBalanceFourCrates(weights) {
  // TODO: Matchsticks to Square (LC 473) — partition weights into 4 buckets of equal sum
  // Quick pre-checks: weights.length &gt;= 4, total sum &gt; 0 and divisible by 4, max weight &lt;= side
  // Copy and sort weights DESCENDING (heaviest first)
  // Apply all 3 pruning cuts inside bt(idx):
  //   1) skip bucket k if buckets[k] + w &gt; side
  //   2) symmetry break: if (k &gt; 0 &amp;&amp; buckets[k] === buckets[k - 1]) continue
  //   3) empty-bucket break: after undo, if (buckets[k] === 0) break
  throw new Error('TODO: implement canBalanceFourCrates');
}

export function solveSudokuMRV(board) {
  // TODO: Sudoku Solver (LC 37) with 3 bitmask arrays (rows[9], cols[9], boxes[9]) + MRV heuristic
  // board is a 9x9 array of single-char strings ('1'..'9' or '.')
  // Do NOT mutate caller's board: work on a deep copy grid = board.map((r) =&gt; r.slice())
  // Track bitmasks where bit (d - 1) is 1 if digit d (1..9) is used in that row/col/box
  // Track nodesVisited (increment on every recursive bt() call, starting from 1 at root)
  // At each step, scan remaining empty cells and pick the one with FEWEST valid candidate bits (MRV)
  // If any empty cell has 0 candidates, backtrack immediately; if no empty cells left, return true
  // Return { solved, board: solved ? grid : null, nodesVisited }
  throw new Error('TODO: implement solveSudokuMRV');
}
EOF
cat &gt; khoi-dau/lab8.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateFlagSubsets,
  assignRoleOrders,
  findAllMenuPaths,
  expandCodeVariants,
  sumSubsetXor,
  pickLabTeams,
  buildReusablePackages,
  buildPhysicalPackages,
  buildTestMatrix,
  generateValidBrackets,
  countUniqueShortcodes,
  solveBeaconGrid,
  traceTrayCode,
  scheduleExams,
  maxInspectionValue,
  maxUniqueTagSplit,
  canBalanceFourCrates,
  solveSudokuMRV,
} from './lab8.mjs';

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

function canonOrdered2D(arr) {
  return arr
    .map((x) =&gt; x.slice())
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

// --- Task 1 tests ---

test('Task 1.1: generateFlagSubsets returns 2^n snapshots and guards n &gt; 20', () =&gt; {
  assert.deepEqual(canon2D(generateFlagSubsets([])), [[]]);
  const res = generateFlagSubsets(['dark', 'iot', 'ai']);
  assert.equal(res.length, 8);
  assert.deepEqual(
    canon2D(res),
    canon2D([
      [],
      ['dark'],
      ['iot'],
      ['ai'],
      ['dark', 'iot'],
      ['dark', 'ai'],
      ['iot', 'ai'],
      ['dark', 'iot', 'ai'],
    ])
  );
  // Ensure distinct snapshots, not shared references
  res[0].push('MUTATED');
  assert.equal(res[1].includes('MUTATED'), false);
  // Guard against exponential blowup
  assert.throws(() =&gt; generateFlagSubsets(Array.from({ length: 21 }, (_, i) =&gt; 'f' + i)), RangeError);
});

test('Task 1.2: assignRoleOrders returns n! permutations and guards n &gt; 10', () =&gt; {
  assert.deepEqual(assignRoleOrders([]), [[]]);
  const perms = assignRoleOrders(['An', 'Binh', 'Chi']);
  assert.equal(perms.length, 6);
  assert.deepEqual(
    canonOrdered2D(perms),
    canonOrdered2D([
      ['An', 'Binh', 'Chi'],
      ['An', 'Chi', 'Binh'],
      ['Binh', 'An', 'Chi'],
      ['Binh', 'Chi', 'An'],
      ['Chi', 'An', 'Binh'],
      ['Chi', 'Binh', 'An'],
    ])
  );
  assert.throws(() =&gt; assignRoleOrders(Array.from({ length: 11 }, (_, i) =&gt; 'm' + i)), RangeError);
});

test('Task 1.3: findAllMenuPaths, expandCodeVariants, and sumSubsetXor', () =&gt; {
  // DAG: 0 -&gt; 1, 2; 1 -&gt; 3; 2 -&gt; 3, 4; 3 -&gt; 4
  const dag = [[1, 2], [3], [3, 4], [4], []];
  assert.deepEqual(
    canonOrdered2D(findAllMenuPaths(dag, 0, 4)),
    canonOrdered2D([
      [0, 1, 3, 4],
      [0, 2, 3, 4],
      [0, 2, 4],
    ])
  );
  assert.deepEqual(findAllMenuPaths(dag, 3, 1), []);

  assert.deepEqual(
    expandCodeVariants('a1b2').sort(),
    ['A1B2', 'A1b2', 'a1B2', 'a1b2'].sort()
  );
  assert.deepEqual(expandCodeVariants('2026'), ['2026']);

  assert.equal(sumSubsetXor([1, 3]), 6);
  assert.equal(sumSubsetXor([5, 1, 6]), 28);
  assert.equal(sumSubsetXor([3, 4, 5, 6, 7, 8]), 480);
});

// --- Task 2 tests ---

test('Task 2.1: pickLabTeams and buildReusablePackages (Knobs 1-3)', () =&gt; {
  assert.deepEqual(pickLabTeams(4, 2), [
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ]);
  assert.deepEqual(pickLabTeams(5, 0), [[]]);
  assert.deepEqual(pickLabTeams(3, 5), []);

  const costs = [7, 3, 4];
  const combos = buildReusablePackages(costs, 10);
  assert.deepEqual(costs, [7, 3, 4], 'must not mutate input costs');
  assert.deepEqual(
    canon2D(combos),
    canon2D([
      [3, 3, 4],
      [3, 7],
    ])
  );
  assert.deepEqual(buildReusablePackages([5, 8], 3), []);
});

test('Task 2.2: buildPhysicalPackages handles duplicate stock without duplicate outputs (All 4 Knobs)', () =&gt; {
  const stock = [6, 2, 5, 2, 1, 7];
  const res = buildPhysicalPackages(stock, 8);
  assert.deepEqual(stock, [6, 2, 5, 2, 1, 7], 'must not mutate input stock');
  assert.deepEqual(
    canon2D(res),
    canon2D([
      [1, 2, 5],
      [1, 7],
      [2, 6],
    ])
  );
  // Critical case that breaks buggy i &gt; 0 dedup: duplicate 2s MUST be allowed when going deeper
  assert.deepEqual(
    canon2D(buildPhysicalPackages([2, 2, 3], 7)),
    canon2D([[2, 2, 3]])
  );
});

test('Task 2.3: buildTestMatrix, generateValidBrackets, and countUniqueShortcodes', () =&gt; {
  assert.deepEqual(buildTestMatrix([]), []);
  assert.deepEqual(buildTestMatrix([['Chrome'], []]), []);
  assert.deepEqual(
    buildTestMatrix([
      ['Chrome', 'Firefox'],
      ['macOS', 'Linux'],
      ['Admin'],
    ]),
    [
      ['Chrome', 'macOS', 'Admin'],
      ['Chrome', 'Linux', 'Admin'],
      ['Firefox', 'macOS', 'Admin'],
      ['Firefox', 'Linux', 'Admin'],
    ]
  );

  assert.deepEqual(generateValidBrackets(0), ['']);
  assert.deepEqual(
    generateValidBrackets(3).sort(),
    ['((()))', '(()())', '(())()', '()(())', '()()()'].sort()
  );
  assert.equal(generateValidBrackets(4).length, 14);

  assert.equal(countUniqueShortcodes('AAB'), 8);
  assert.equal(countUniqueShortcodes('AAABBC'), 188);
  assert.equal(countUniqueShortcodes('Z'), 1);
});

// --- Task 3 tests ---

test('Task 3.1: solveBeaconGrid produces valid N-Queens boards and pruned node counts', () =&gt; {
  const expectedCounts = [
    [1, 1],
    [2, 0],
    [3, 0],
    [4, 2],
    [5, 10],
    [6, 4],
  ];
  for (const [n, count] of expectedCounts) {
    const out = solveBeaconGrid(n);
    assert.equal(out.solutions.length, count, 'wrong solution count for n=' + n);
    for (const board of out.solutions) {
      assert.equal(board.length, n);
      const cols = new Set();
      const d1 = new Set();
      const d2 = new Set();
      for (let r = 0; r &lt; n; r++) {
        const c = board[r].indexOf('Q');
        assert.notEqual(c, -1);
        assert.equal(board[r].lastIndexOf('Q'), c);
        assert.equal(cols.has(c), false);
        assert.equal(d1.has(r - c), false);
        assert.equal(d2.has(r + c), false);
        cols.add(c);
        d1.add(r - c);
        d2.add(r + c);
      }
    }
  }
  const n4 = solveBeaconGrid(4);
  assert.equal(n4.nodesVisited, 17, 'n=4 with 3-Set pruning visits 17 nodes');
});

test('Task 3.2: traceTrayCode finds words, prunes impossible counts, and restores board', () =&gt; {
  const board = [
    ['L', 'A', 'B', 'X'],
    ['S', 'R', 'F', 'W'],
    ['T', 'E', 'L', 'O'],
  ];
  const snapshot = board.map((r) =&gt; r.slice());
  assert.equal(traceTrayCode(board, 'LABFLOW'), true);
  assert.deepEqual(board, snapshot, 'board must be fully restored after true');
  assert.equal(traceTrayCode(board, 'LABFLL'), false);
  assert.deepEqual(board, snapshot, 'board must be fully restored after false');
  // Necessary condition &amp; rare-end fast path on worst-case all-A grid
  const allA = Array.from({ length: 6 }, () =&gt; Array(6).fill('A'));
  assert.equal(traceTrayCode(allA, 'AAAAAAAAAAAAAAB'), false);
});

test('Task 3.3: scheduleExams (CSP) and maxInspectionValue (Grid DFS max)', () =&gt; {
  const subjects = ['CSD201', 'DBI202', 'PRJ301', 'SWP391', 'SDN302', 'MMA301', 'WDP301'];
  // Clique of size 3: CSD201-DBI202-PRJ301, plus chain/cross links
  const conflicts = [
    ['CSD201', 'DBI202'],
    ['DBI202', 'PRJ301'],
    ['CSD201', 'PRJ301'],
    ['PRJ301', 'SWP391'],
    ['SWP391', 'SDN302'],
    ['SWP391', 'MMA301'],
    ['SDN302', 'WDP301'],
    ['MMA301', 'WDP301'],
  ];
  const fail2 = scheduleExams(subjects, conflicts, 2);
  assert.equal(fail2.possible, false);
  assert.equal(fail2.assignment, null);

  const ok3 = scheduleExams(subjects, conflicts, 3);
  assert.equal(ok3.possible, true);
  for (const s of subjects) {
    assert.ok(ok3.assignment[s] &gt;= 1 &amp;&amp; ok3.assignment[s] &lt;= 3);
  }
  for (const [a, b] of conflicts) {
    assert.notEqual(ok3.assignment[a], ok3.assignment[b], 'conflict between ' + a + ' and ' + b);
  }

  const goldGrid = [
    [0, 6, 0],
    [5, 8, 7],
    [0, 9, 0],
  ];
  const goldCopy = goldGrid.map((r) =&gt; r.slice());
  assert.equal(maxInspectionValue(goldGrid), 24);
  assert.deepEqual(goldGrid, goldCopy, 'grid must be restored after DFS');
  assert.equal(
    maxInspectionValue([
      [1, 0, 7],
      [2, 0, 6],
      [3, 4, 5],
      [0, 3, 0],
      [9, 0, 20],
    ]),
    28
  );
  assert.equal(
    maxInspectionValue([
      [0, 0],
      [0, 0],
    ]),
    0
  );
});

// --- Task 4 tests ---

test('Task 4.1: maxUniqueTagSplit applies branch-and-bound upper bound', () =&gt; {
  assert.equal(maxUniqueTagSplit('ababccc').maxParts, 5);
  assert.equal(maxUniqueTagSplit('aa').maxParts, 1);
  assert.equal(maxUniqueTagSplit('aba').maxParts, 2);
  // 16 distinct chars: without bound = 65536 calls; with upper bound &lt;= 200 calls
  const fast = maxUniqueTagSplit('abcdefghijklmnop');
  assert.equal(fast.maxParts, 16);
  assert.ok(
    fast.nodesVisited &lt; 300,
    'expected upper-bound pruning (&lt; 300 nodes), got ' + fast.nodesVisited
  );
});

test('Task 4.2: canBalanceFourCrates uses sort desc + symmetry + empty-bucket cuts', () =&gt; {
  assert.equal(canBalanceFourCrates([1, 1, 2, 2, 2]), true);
  assert.equal(canBalanceFourCrates([3, 3, 3, 3, 4]), false);
  // 12 weights forming four crates of 12 (5+4+3)
  assert.equal(canBalanceFourCrates([3, 4, 5, 3, 4, 5, 3, 4, 5, 3, 4, 5]), true);
  // Impossible case (sum = 84, side = 21 odd, only two odd weights -&gt; impossible; blows up without pruning)
  assert.equal(
    canBalanceFourCrates([6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 2]),
    false
  );
  // Pre-check: single weight &gt; side
  assert.equal(canBalanceFourCrates([102, 2, 2, 2, 2, 2, 2, 2]), false);
});

test('Task 4.3: solveSudokuMRV solves classic puzzle with bitmasks + MRV and preserves input', () =&gt; {
  const puzzle = [
    ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
    ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
    ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
    ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
    ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
    ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
    ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
    ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
    ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
  ];
  const orig = puzzle.map((r) =&gt; r.slice());
  const out = solveSudokuMRV(puzzle);
  assert.deepEqual(puzzle, orig, 'must not mutate caller board');
  assert.equal(out.solved, true);
  assert.ok(
    out.nodesVisited &lt; 200,
    'MRV should solve this puzzle with minimal guessing (&lt; 200 nodes), got ' + out.nodesVisited
  );
  // Verify every row, col, and 3x3 box contains 1..9
  const digits = '123456789';
  for (let i = 0; i &lt; 9; i++) {
    assert.equal(out.board[i].slice().sort().join(''), digits);
    assert.equal(
      out.board
        .map((r) =&gt; r[i])
        .sort()
        .join(''),
      digits
    );
  }
  for (let br = 0; br &lt; 9; br += 3) {
    for (let bc = 0; bc &lt; 9; bc += 3) {
      const box = [];
      for (let r = br; r &lt; br + 3; r++) {
        for (let c = bc; c &lt; bc + 3; c++) box.push(out.board[r][c]);
      }
      assert.equal(box.sort().join(''), digits);
    }
  }
  // Check clues preserved
  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      if (orig[r][c] !== '.') assert.equal(out.board[r][c], orig[r][c]);
    }
  }
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 buggy production modules for Task 5 (Incident Lab)
// Run: node --test --test-reporter=spec incident.test.mjs
// Diagnose each failure from test diffs, patch the bugs here, and log root causes in NOTES.md.

// Incident 8A: LabFlow feature-bundle generator and role-order assigner
export function collectFeatureBundlesBuggy(features) {
  const res = [];
  const path = [];
  function bt(start) {
    res.push(path);
    for (let i = start; i &lt; features.length; i++) {
      path.push(features[i]);
      bt(i + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function listRoleAssignmentsBuggy(roles) {
  const res = [];
  const path = [];
  const used = new Uint8Array(roles.length);
  function bt() {
    if (path.length === roles.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i &lt; roles.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      path.push(roles[i]);
      bt();
      path.pop();
    }
  }
  bt();
  return res;
}

// Incident 8B: LabFlow physical equipment package planner (each kit used once, stock may contain duplicates)
export function planKitCombosBuggy(stock, budget) {
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; stock.length; i++) {
      if (i &gt; 0 &amp;&amp; stock[i] === stock[i - 1]) continue;
      if (stock[i] &gt; remain) break;
      path.push(stock[i]);
      bt(i + 1, remain - stock[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

// Incident 8C: Sensor tray code scanner and N-Queens beacon counter
export function scanBoardRouteBuggy(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () =&gt; new Uint8Array(cols));
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c, idx) {
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    visited[r][c] = 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &lt; 0 || nr &gt;= rows || nc &lt; 0 || nc &gt;= cols) continue;
      if (visited[nr][nc]) continue;
      if (dfs(nr, nc, idx + 1)) return true;
    }
    return false;
  }

  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function countSafeQueensBuggy(n) {
  const cols = new Set();
  const diag1 = new Set();
  const diag2 = new Set();
  let count = 0;

  function bt(r) {
    if (r === n) {
      count++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      cols.add(c);
      diag1.add(r - c);
      diag2.add(r + c);
      bt(r + 1);
      cols.delete(c);
      diag1.delete(r - c);
    }
  }
  bt(0);
  return count;
}

// Incident 8D: LabFlow smart-door 6-digit OTP verifier
export function verifyLabOtpBuggy(expectedOtp, providedOtp) {
  if (typeof expectedOtp !== 'string' || typeof providedOtp !== 'string') {
    return { ok: false, matchedPrefix: 0 };
  }
  let matched = 0;
  const minLen = Math.min(expectedOtp.length, providedOtp.length);
  for (let i = 0; i &lt; minLen; i++) {
    if (expectedOtp[i] !== providedOtp[i]) {
      return { ok: false, matchedPrefix: matched };
    }
    matched++;
  }
  if (expectedOtp.length !== providedOtp.length) {
    return { ok: false, matchedPrefix: matched };
  }
  return { ok: true, matchedPrefix: matched };
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectFeatureBundlesBuggy,
  listRoleAssignmentsBuggy,
  planKitCombosBuggy,
  scanBoardRouteBuggy,
  countSafeQueensBuggy,
  verifyLabOtpBuggy,
} from './incident-buggy.mjs';

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

test('Incident 8A: feature bundles return empty arrays and role orders return only 1 item', () =&gt; {
  const bundles = collectFeatureBundlesBuggy(['auth', 'iot', 'ai']);
  assert.equal(bundles.length, 8);
  assert.deepEqual(
    canon2D(bundles),
    canon2D([
      [],
      ['auth'],
      ['iot'],
      ['ai'],
      ['auth', 'iot'],
      ['auth', 'ai'],
      ['iot', 'ai'],
      ['auth', 'iot', 'ai'],
    ])
  );

  const orders = listRoleAssignmentsBuggy(['lead', 'dev', 'qa']);
  assert.equal(orders.length, 6);
  const unique = new Set(orders.map((o) =&gt; o.join(',')));
  assert.equal(unique.size, 6);
});

test('Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock', () =&gt; {
  const stock = [4, 2, 5, 2, 3];
  const combos = planKitCombosBuggy(stock, 7);
  assert.deepEqual(stock, [4, 2, 5, 2, 3], 'input stock should not be mutated');
  assert.deepEqual(
    canon2D(combos),
    canon2D([
      [2, 2, 3],
      [2, 5],
      [3, 4],
    ])
  );
});

test('Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0', () =&gt; {
  // Starting at (0,0) 'A' -&gt; (0,1) 'B' -&gt; (0,2) 'C' -&gt; (1,2) 'E' -&gt; (1,3) 'S' -&gt; dead end
  // Real path goes (0,0) -&gt; (0,1) -&gt; (0,2) -&gt; (1,2) -&gt; (2,2) -&gt; (2,1) -&gt; (2,0) -&gt; (1,0) -&gt; (1,1) -&gt; (1,3)?
  // Specifically: word 'ABCESEEEFS' requires revisiting cells touched by earlier failed branches
  const board = [
    ['A', 'B', 'C', 'E'],
    ['S', 'F', 'E', 'S'],
    ['A', 'D', 'E', 'E'],
  ];
  assert.equal(scanBoardRouteBuggy(board, 'ABCESEEEFS'), true);

  assert.equal(countSafeQueensBuggy(5), 10);
  assert.equal(countSafeQueensBuggy(6), 4);
});

test('Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack', () =&gt; {
  const secret = '739184';
  const bad = verifyLabOtpBuggy(secret, '730000');
  assert.equal(bad.ok, false);
  // Secure verifier MUST NOT expose matchedPrefix (no early-exit oracle)
  assert.equal(
    'matchedPrefix' in bad,
    false,
    'verifier must not leak matchedPrefix count'
  );
  // Attacker trying prefix pruning must get zero signal from failed guesses
  const good = verifyLabOtpBuggy(secret, '739184');
  assert.deepEqual(good, { ok: true });
  // Different-length inputs must also return { ok: false } without throwing
  assert.deepEqual(verifyLabOtpBuggy(secret, '739'), { ok: false });
  assert.deepEqual(verifyLabOtpBuggy(secret, '7391840'), { ok: false });
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential testing (200 seeded trials) + 4 Real Performance Benchmarks (Task 6)
// Complete the TODOs below, then run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  generateFlagSubsets,
  sumSubsetXor,
  buildPhysicalPackages,
  solveBeaconGrid,
  traceTrayCode,
  maxUniqueTagSplit,
  canBalanceFourCrates,
  solveSudokuMRV,
} from './lab8.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; a - b))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

// --- TODO 6.1: Write two brute-force referees for differential testing ---

function refSubsetsBitmask(nums) {
  // TODO: enumerate all 2^n subsets using bitmask 0..(1 &lt;&lt; n) - 1 (Lesson 1.4 &amp; 8.1)
  // For each mask, collect nums[i] where (mask &amp; (1 &lt;&lt; i)) !== 0
  throw new Error('TODO: implement refSubsetsBitmask');
}

function refComboSumIIBrute(arr, budget) {
  // TODO: brute-force Combination Sum II referee for small n &lt;= 10:
  // Enumerate all 2^n subsets via bitmask; keep those with sum === budget,
  // sort each subset ascending, and deduplicate with a Set of JSON/joined keys
  throw new Error('TODO: implement refComboSumIIBrute');
}

// Built-in referees for sumSubsetXor (O(n) bit-OR formula from Lesson 8.4) and canBalanceFourCrates (4^n brute force)
function refXorFormula(nums) {
  if (nums.length === 0) return 0;
  let orAll = 0;
  for (const x of nums) orAll |= x;
  return orAll * (1 &lt;&lt; (nums.length - 1));
}

function refFourCratesBrute(weights) {
  if (weights.length &lt; 4) return false;
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum &lt;= 0 || sum % 4 !== 0) return false;
  const side = sum / 4;
  const buckets = [0, 0, 0, 0];
  function bt(idx) {
    if (idx === weights.length) {
      return buckets[0] === side &amp;&amp; buckets[1] === side &amp;&amp; buckets[2] === side &amp;&amp; buckets[3] === side;
    }
    const w = weights[idx];
    for (let k = 0; k &lt; 4; k++) {
      if (buckets[k] + w &gt; side) continue;
      buckets[k] += w;
      if (bt(idx + 1)) return true;
      buckets[k] -= w;
    }
    return false;
  }
  return bt(0);
}

// --- TODO 6.2: Add at least 1 custom edge case of your own ---

const CUSTOM_EDGE_CASES = [
  {
    name: 'all-identical-stock-exact-budget',
    run() {
      assert.deepEqual(
        canon2D(buildPhysicalPackages([3, 3, 3, 3], 6)),
        [[3, 3]]
      );
    },
  },
  // TODO: add at least 1 more custom edge case object { name, run() { ... } }
];

// --- Run 200 seeded differential trials ---

const rng = makeRng(20260808);
let passed = 0;

// 1) 50 trials: generateFlagSubsets vs refSubsetsBitmask
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 8);
  const nums = Array.from({ length: n }, (_, i) =&gt; i * 3 + 1);
  assert.deepEqual(canon2D(generateFlagSubsets(nums)), canon2D(refSubsetsBitmask(nums)));
  passed++;
}

// 2) 50 trials: sumSubsetXor vs O(n) bit-OR formula
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 11);
  const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 64));
  assert.equal(sumSubsetXor(nums), refXorFormula(nums));
  passed++;
}

// 3) 50 trials: buildPhysicalPackages vs refComboSumIIBrute (with duplicates!)
for (let t = 0; t &lt; 50; t++) {
  const n = 2 + Math.floor(rng() * 8);
  const stock = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  const budget = 3 + Math.floor(rng() * 14);
  assert.deepEqual(
    canon2D(buildPhysicalPackages(stock, budget)),
    canon2D(refComboSumIIBrute(stock, budget))
  );
  passed++;
}

// 4) 50 trials: canBalanceFourCrates vs 4^n brute force (small n &lt;= 8)
for (let t = 0; t &lt; 50; t++) {
  const n = 4 + Math.floor(rng() * 5);
  const weights = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  assert.equal(canBalanceFourCrates(weights), refFourCratesBrute(weights));
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 1 custom edge case in CUSTOM_EDGE_CASES (need &gt;= 2 total)'
);
for (const tc of CUSTOM_EDGE_CASES) tc.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Combination Sum — Unsorted vs Sort+Continue vs Sort+Break (Lesson 8.2) ---

function comboSumUnsorted(cands, target) {
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    if (remain &lt; 0) return;
    for (let i = start; i &lt; cands.length; i++) {
      checks++;
      bt(i, remain - cands[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortContinue(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) continue;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortBreak(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) break;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

console.log('&#92;n--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---');
const b1Cands = Array.from({ length: 28 }, (_, i) =&gt; 30 - i);
for (const target of [30, 42, 54]) {
  let t0 = performance.now();
  const rA = comboSumUnsorted(b1Cands, target);
  const msA = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rB = comboSumSortContinue(b1Cands, target);
  const msB = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rC = comboSumSortBreak(b1Cands, target);
  const msC = (performance.now() - t0).toFixed(2);

  assert.equal(rA.sols, rB.sols);
  assert.equal(rB.sols, rC.sols);
  console.log(
    'target=' + target + ' sols=' + rC.sols +
    ' | A(unsorted) calls=' + rA.calls + ' checks=' + rA.checks + ' (' + msA + 'ms)' +
    ' | B(sort+cont) calls=' + rB.calls + ' checks=' + rB.checks + ' (' + msB + 'ms)' +
    ' | C(sort+break) calls=' + rC.calls + ' checks=' + rC.checks + ' (' + msC + 'ms)'
  );
}

// --- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set Pruning vs 3-Bitmask Pruning (Lesson 8.3) ---

function nQueensPermLeaf(n) {
  let nodes = 0;
  let sols = 0;
  const cols = new Int32Array(n);
  const used = new Uint8Array(n);
  function bt(r) {
    nodes++;
    if (r === n) {
      for (let i = 0; i &lt; n; i++) {
        for (let j = i + 1; j &lt; n; j++) {
          if (Math.abs(cols[i] - cols[j]) === j - i) return;
        }
      }
      sols++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (used[c]) continue;
      used[c] = 1;
      cols[r] = c;
      bt(r + 1);
      used[c] = 0;
    }
  }
  bt(0);
  return { sols, nodes };
}

function nQueensBitmask(n) {
  let nodes = 0;
  let sols = 0;
  const all = (1 &lt;&lt; n) - 1;
  function bt(r, colMask, d1Mask, d2Mask) {
    nodes++;
    if (r === n) { sols++; return; }
    let avail = all &amp; ~(colMask | d1Mask | d2Mask);
    while (avail !== 0) {
      const bit = avail &amp; -avail;
      avail -= bit;
      bt(r + 1, colMask | bit, (d1Mask | bit) &lt;&lt; 1, (d2Mask | bit) &gt;&gt;&gt; 1);
    }
  }
  bt(0, 0, 0, 0);
  return { sols, nodes };
}

function permLeafFormula(n) {
  let total = 1;
  let term = 1;
  for (let k = 0; k &lt; n; k++) {
    term *= n - k;
    total += term;
  }
  return total;
}

console.log('&#92;n--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---');
for (const n of [6, 8, 10, 12]) {
  let leafText = '(formula: nodes=' + permLeafFormula(n) + ')';
  if (n &lt;= 8) {
    const tL = performance.now();
    const rL = nQueensPermLeaf(n);
    leafText = 'nodes=' + rL.nodes + ' (' + (performance.now() - tL).toFixed(2) + 'ms)';
  }
  const tS = performance.now();
  const rS = solveBeaconGrid(n);
  const msS = (performance.now() - tS).toFixed(2);

  const tM = performance.now();
  const rM = nQueensBitmask(n);
  const msM = (performance.now() - tM).toFixed(2);

  assert.equal(rS.solutions.length, rM.sols);
  assert.equal(rS.nodesVisited, rM.nodes);
  console.log(
    'n=' + n + ' sols=' + rM.sols +
    ' | perm-leaf: ' + leafText +
    ' | 3-Set: nodes=' + rS.nodesVisited + ' (' + msS + 'ms)' +
    ' | 3-Bitmask: nodes=' + rM.nodes + ' (' + msM + 'ms)'
  );
}

// --- Benchmark 3: Word Search — Naive vs Rare-End Reversal vs Char-Count Pre-check (Lesson 8.3) ---

function wordSearchNaiveCount(board, word) {
  const R = board.length;
  const C = board[0].length;
  let calls = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function dfs(r, c, idx) {
    calls++;
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    const tmp = board[r][c];
    board[r][c] = '#';
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; board[nr][nc] !== '#') {
        if (dfs(nr, nc, idx + 1)) {
          board[r][c] = tmp;
          return true;
        }
      }
    }
    board[r][c] = tmp;
    return false;
  }
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (dfs(r, c, 0)) return { found: true, calls };
    }
  }
  return { found: false, calls };
}

console.log('&#92;n--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---');
const gridA = Array.from({ length: 6 }, () =&gt; Array(6).fill('A'));
const hardWord = 'AAAAAAAAAAAAB';
const tN = performance.now();
const rN = wordSearchNaiveCount(gridA, hardWord);
const msN = (performance.now() - tN).toFixed(2);

const revWord = hardWord.split('').reverse().join('');
const tR = performance.now();
const rR = wordSearchNaiveCount(gridA, revWord);
const msR = (performance.now() - tR).toFixed(2);

const tP = performance.now();
const foundPre = traceTrayCode(gridA, hardWord);
const msP = (performance.now() - tP).toFixed(2);

assert.equal(rN.found, false);
assert.equal(rR.found, false);
assert.equal(foundPre, false);
console.log(
  'naive: calls=' + rN.calls + ' (' + msN + 'ms)' +
  ' | rare-end-reversed: calls=' + rR.calls + ' (' + msR + 'ms)' +
  ' | traceTrayCode(count pre-check): found=' + foundPre + ' (' + msP + 'ms)'
);

// --- Benchmark 4: Sudoku Row-Major vs MRV &amp; Unique-Tag Split No-Bound vs Upper-Bound (Lessons 8.3 &amp; 8.4) ---

function solveSudokuRowMajor(board) {
  const g = board.map((r) =&gt; r.slice());
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];
  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      if (g[r][c] === '.') {
        empties.push([r, c]);
      } else {
        const bit = 1 &lt;&lt; (g[r][c].charCodeAt(0) - 49);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
      }
    }
  }
  let nodes = 0;
  function bt(idx) {
    nodes++;
    if (idx === empties.length) return true;
    const [r, c] = empties[idx];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = rows[r] | cols[c] | boxes[b];
    for (let d = 0; d &lt; 9; d++) {
      const bit = 1 &lt;&lt; d;
      if (used &amp; bit) continue;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      g[r][c] = String.fromCharCode(49 + d);
      if (bt(idx + 1)) return true;
      rows[r] ^= bit;
      cols[c] ^= bit;
      boxes[b] ^= bit;
      g[r][c] = '.';
    }
    return false;
  }
  return { solved: bt(0), nodes };
}

function uniqueSplitNoBound(str) {
  const seen = new Set();
  let best = 0;
  let nodes = 0;
  function bt(start) {
    nodes++;
    if (start === str.length) {
      if (seen.size &gt; best) best = seen.size;
      return;
    }
    for (let end = start + 1; end &lt;= str.length; end++) {
      const sub = str.slice(start, end);
      if (seen.has(sub)) continue;
      seen.add(sub);
      bt(end);
      seen.delete(sub);
    }
  }
  bt(0);
  return { maxParts: best, nodes };
}

console.log('&#92;n--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---');
const classicSudoku = [
  ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
  ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
  ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
  ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
  ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
  ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
  ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
  ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
  ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
];
const tSR = performance.now();
const sRow = solveSudokuRowMajor(classicSudoku);
const msSR = (performance.now() - tSR).toFixed(2);
const tSM = performance.now();
const sMrv = solveSudokuMRV(classicSudoku);
const msSM = (performance.now() - tSM).toFixed(2);
console.log(
  'Sudoku classic | row-major: nodes=' + sRow.nodes + ' (' + msSR + 'ms)' +
  ' | MRV-bitmask: nodes=' + sMrv.nodesVisited + ' (' + msSM + 'ms)'
);

const tUB0 = performance.now();
const uNo = uniqueSplitNoBound('abcdefghijklmnop');
const msUB0 = (performance.now() - tUB0).toFixed(2);
const tUB1 = performance.now();
const uYes = maxUniqueTagSplit('abcdefghijklmnop');
const msUB1 = (performance.now() - tUB1).toFixed(2);
assert.equal(uNo.maxParts, uYes.maxParts);
console.log(
  'UniqueSplit(16 chars) | no-bound: nodes=' + uNo.nodes + ' (' + msUB0 + 'ms)' +
  ' | upper-bound: nodes=' + uYes.nodesVisited + ' (' + msUB1 + 'ms)'
);
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 8 Engineering Notes (Chapter 8 — Backtracking)

Complete every section below in 1-2 concrete sentences using your own test diffs and benchmark numbers.

## 8A
- Root cause: TODO
- Fix: TODO

## 8B
- Root cause: TODO
- Fix: TODO

## 8C
- Root cause: TODO
- Fix: TODO

## 8D
- Root cause: TODO
- Fix: TODO

## Benchmark 1
- Why did &#96;sort + break&#96; cut loop checks sharply vs &#96;sort + continue&#96;, while &#96;unsorted&#96; had similar wall time on small budgets? TODO

## Benchmark 2
- How did 3-Set pruning change node count vs perm-at-leaf, and why did 3-Bitmask visit the exact same number of nodes yet run faster? TODO

## Benchmark 3
- Why did rare-end reversal drop calls to 36 while character-count pre-checking returned before DFS even started? TODO

## Benchmark 4
- Why did MRV shrink Sudoku search nodes and why did &#96;seen.size + (n - start) &lt;= best&#96; stop almost every branch on &#96;'abcdefghijklmnop'&#96;? TODO
EOF</code></pre>
<p>Verify your directory tree and confirm the starter test suite runs (all 12 tests in <code>lab8.test.mjs</code> should fail with <code>TODO</code> errors before you start):</p>
<pre><code class="language-bash">ls -la khoi-dau
cd khoi-dau
node --test --test-reporter=spec lab8.test.mjs</code></pre>

<h3>🛠 Tasks</h3>
<p>Before writing each function below, follow the 4-question checklist from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Lesson 8.1</a> in a 4-line mental check — this single flow shapes every task in the lab:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Path</span><span class="lz-t">Name shared state</span><span class="lz-d">List every mutable piece (<code>path</code>, <code>used[]</code>, Sets/bitmasks, grid marks, or bucket sums) — or pass a value parameter when no array is needed.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Choices</span><span class="lz-t">Pick the loop &amp; cuts</span><span class="lz-d">Choose <code>start..n-1</code>, <code>0..n-1</code>, 4 grid directions, or MRV candidate bits; place O(1) pruning and <code>i &gt; start</code> dedup BEFORE pushing.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Record</span><span class="lz-t">Snapshot on goal</span><span class="lz-d">At every node, leaf, or target hit, store <code>[...path]</code> (never raw <code>path</code>) or return early on "exists?" problems.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Unchoose</span><span class="lz-t">Undo in reverse</span><span class="lz-d">Mirror every mutation in exact reverse order immediately after the recursive call so sibling branches see a spotless state.</span></div>
</div>

<h4>Task 1 — Core Backtracking Template: Subsets, Permutations, DAG Paths &amp; Value Parameters</h4>
<p><strong>What to build:</strong> Implement <code>generateFlagSubsets</code> (LC 78), <code>assignRoleOrders</code> (LC 46), <code>findAllMenuPaths</code> (LC 797), <code>expandCodeVariants</code> (LC 784), and <code>sumSubsetXor</code> (LC 1863) in <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Why this matters:</strong> Directly drills <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Lesson 8.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Lesson 8.4 (#1–#2)</a>. Notice the deliberate guardrails: <code>generateFlagSubsets</code> throws <code>RangeError</code> for <code>flags.length &gt; 20</code> and <code>assignRoleOrders</code> throws <code>RangeError</code> for <code>members.length &gt; 10</code> — enforcing the exact <code>2^n</code> and <code>n!</code> empirical ceilings from Lesson 8.1 (just like <code>testDesign.ts</code> caps rules in <code>cuongthai.com</code>). Meanwhile, <code>sumSubsetXor</code> uses the take/skip tree with a value parameter <code>xorVal</code> so each call frame owns its own copy with zero manual undo.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 1" lab8.test.mjs</code></pre>
<p>Expected output (measured on authoring machine: macOS arm64, Node v26.8.1 — millisecond timings in parentheses and <code>duration_ms</code> will differ on your machine):</p>
<div class="out">✔ Task 1.1: generateFlagSubsets returns 2^n snapshots and guards n &gt; 20 (8.796583ms)
✔ Task 1.2: assignRoleOrders returns n! permutations and guards n &gt; 10 (0.194ms)
✔ Task 1.3: findAllMenuPaths, expandCodeVariants, and sumSubsetXor (0.183833ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.033291</div>
<p><strong>Done when:</strong> <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>; mutating <code>res[0]</code> does not corrupt <code>res[1]</code>; and exceeding the <code>n &gt; 20</code> / <code>n &gt; 10</code> caps throws <code>RangeError</code>.</p>

<h4>Task 2 — The Four Knobs: Combinations, Sum Targets, Same-Level Dedup &amp; Cartesian Product</h4>
<p><strong>What to build:</strong> Implement <code>pickLabTeams</code> (LC 77), <code>buildReusablePackages</code> (LC 39), <code>buildPhysicalPackages</code> (LC 40), <code>buildTestMatrix</code> (LC 17 generalized), <code>generateValidBrackets</code> (LC 22), and <code>countUniqueShortcodes</code> (LC 1079) in <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Why this matters:</strong> Drills every knob from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Lesson 8.2</a> plus choose-by-value counting from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Lesson 8.4 (#4)</a>. Pay strict attention to four details: (1) copy before sorting so caller arrays stay untouched; (2) <code>pickLabTeams</code> caps its loop at <code>n - (k - path.length) + 1</code>; (3) <code>buildPhysicalPackages</code> uses <code>i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]</code> (NEVER <code>i &gt; 0</code>) so duplicate physical kits like <code>[2, 2, 3]</code> still work when going deeper; and (4) <code>buildTestMatrix([])</code> or any empty option list returns <code>[]</code>, not <code>[[]]</code>.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 2" lab8.test.mjs</code></pre>
<p>Expected output (authoring machine: macOS arm64, Node v26.8.1 — millisecond values will vary):</p>
<div class="out">✔ Task 2.1: pickLabTeams and buildReusablePackages (Knobs 1-3) (8.69875ms)
✔ Task 2.2: buildPhysicalPackages handles duplicate stock without duplicate outputs (All 4 Knobs) (0.146167ms)
✔ Task 2.3: buildTestMatrix, generateValidBrackets, and countUniqueShortcodes (0.321375ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.11875</div>
<p><strong>Done when:</strong> <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>; input arrays remain unmutated; <code>buildPhysicalPackages([2, 2, 3], 7)</code> returns <code>[[2, 2, 3]]</code>; and <code>countUniqueShortcodes('AAABBC')</code> returns <code>188</code>.</p>

<h4>Task 3 — Constraint Satisfaction &amp; Early Pruning: N-Queens, Word Search &amp; Exam Scheduling</h4>
<p><strong>What to build:</strong> Implement <code>solveBeaconGrid</code> (LC 51), <code>traceTrayCode</code> (LC 79), <code>scheduleExams</code> (FPTU graph-coloring CSP), and <code>maxInspectionValue</code> (LC 1219) in <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Why this matters:</strong> Drills <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">Lesson 8.3</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Lesson 8.4 (#6)</a>. Every function tests a different early-pruning muscle: O(1) attack checks via <code>cols</code>, <code>r - c</code>, <code>r + c</code> Sets in <code>solveBeaconGrid</code> (verifying <code>nodesVisited === 17</code> for <code>n = 4</code>); O(R*C + L) character-count necessary condition + rare-end reversal + guaranteed in-place board restore in <code>traceTrayCode</code> (even on the 6×6 all-<code>'A'</code> killer case); descending-degree variable ordering in <code>scheduleExams</code> so 2-slot impossible cliques fail fast while 3 slots assign zero conflicts across all 7 FPTU subjects; and restore-on-unwind grid maximization in <code>maxInspectionValue</code>.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 3" lab8.test.mjs</code></pre>
<p>Expected output (authoring machine: macOS arm64, Node v26.8.1 — millisecond values will vary):</p>
<div class="out">✔ Task 3.1: solveBeaconGrid produces valid N-Queens boards and pruned node counts (0.99825ms)
✔ Task 3.2: traceTrayCode finds words, prunes impossible counts, and restores board (0.579625ms)
✔ Task 3.3: scheduleExams (CSP) and maxInspectionValue (Grid DFS max) (0.4255ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.635708</div>
<p><strong>Done when:</strong> <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>; <code>solveBeaconGrid(4).nodesVisited === 17</code>; both <code>traceTrayCode</code> and <code>maxInspectionValue</code> leave their input grids strictly restored; and <code>scheduleExams</code> rejects 2 slots and finds a conflict-free 3-slot timetable.</p>

<h4>Task 4 — Advanced Pruning: Upper Bounds, Bucket Symmetry Breaking &amp; Sudoku MRV</h4>
<p><strong>What to build:</strong> Implement <code>maxUniqueTagSplit</code> (LC 1593), <code>canBalanceFourCrates</code> (LC 473), and <code>solveSudokuMRV</code> (LC 37) in <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Why this matters:</strong> Drills the sharpest pruning tools of <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">Lesson 8.3</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Lesson 8.4 (#5 &amp; #7)</a>. In <code>maxUniqueTagSplit</code>, the branch-and-bound upper bound <code>seen.size + (str.length - start) &lt;= best</code> prunes almost the entire tree once a high split count is found. In <code>canBalanceFourCrates</code>, sorting weights descending + skipping identical buckets (<code>buckets[k] === buckets[k - 1]</code>) + breaking when an empty bucket fails after undo (<code>buckets[k] === 0</code>) turns a <code>4^15</code> explosion into sub-millisecond rejection. In <code>solveSudokuMRV</code>, three 9-bit integer bitmasks (<code>rows</code>, <code>cols</code>, <code>boxes</code>) plus Minimum Remaining Values (MRV) solve the classic 51-blank puzzle in 52 nodes instead of thousands.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 4" lab8.test.mjs
node --test --test-reporter=spec lab8.test.mjs</code></pre>
<p>Expected output for Task 4 (authoring machine: macOS arm64, Node v26.8.1 — millisecond values will vary):</p>
<div class="out">✔ Task 4.1: maxUniqueTagSplit applies branch-and-bound upper bound (0.622916ms)
✔ Task 4.2: canBalanceFourCrates uses sort desc + symmetry + empty-bucket cuts (0.437375ms)
✔ Task 4.3: solveSudokuMRV solves classic puzzle with bitmasks + MRV and preserves input (0.745125ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.175</div>
<p><strong>Done when:</strong> Task 4 reports <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code> (with <code>maxUniqueTagSplit('abcdefghijklmnop').nodesVisited &lt; 300</code> and <code>solveSudokuMRV</code> solving in <code>&lt; 200</code> nodes without mutating caller's board), and the full <code>lab8.test.mjs</code> reports <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Task 5 — Incident Lab: Reproduce, Diagnose &amp; Patch 4 Real Chapter 8 Bugs</h4>
<p><strong>What to do:</strong> First run <code>incident.test.mjs</code> against the untouched <code>khoi-dau/incident-buggy.mjs</code> to observe all 4 production failures (8A–8D). Read each assertion diff carefully, inspect the code in <code>incident-buggy.mjs</code>, patch all 4 modules, re-run until green, and record the root cause and fix of each incident in <code>khoi-dau/NOTES.md</code> (sections <code>## 8A</code>–<code>## 8D</code>).</p>
<p><strong>Why this matters:</strong> In real Node.js services and live interviews, debugging broken backtracking is harder than writing it fresh because the code compiles and runs without throwing — it quietly returns empty arrays, drops valid solutions, misses grid paths, or leaks security signals. Incident 8D directly applies the adversary lesson of <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">Lesson 8.3</a> and mirrors <code>verifyOtp</code> / <code>constantTimeEqual</code> in <code>cuongthai.com</code>'s <code>src/services/otp.service.ts</code> and <code>src/utils/crypto.ts</code>.</p>
<p><strong>Step 1 — Reproduce the 4 failures before editing:</strong></p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Expected failing output (shortened excerpt from the authoring machine — verbose <code>+ actual - expected</code> diff blocks and stack traces are omitted with <code>…</code>, so your terminal will print longer output and different timings/paths):</p>
<div class="out">✖ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.666875ms)
✖ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.247959ms)
✖ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.200209ms)
✖ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.109042ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.339709
…
test at incident.test.mjs:18:1
✖ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.666875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
…
    actual: [
      [], [], [], [],
      [], [], [], []
    ],
    expected: [ [ 'ai', 'auth', 'iot' ], [ 'ai', 'auth' ], [ 'ai', 'iot' ], [ 'ai' ], [ 'auth', 'iot' ], [ 'auth' ], [ 'iot' ], [] ],
test at incident.test.mjs:41:1
✖ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.247959ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
…
    actual: [ [ 2, 2, 3 ], [ 2, 5 ], [ 2, 5 ] ],
    expected: [ [ 2, 2, 3 ], [ 2, 5 ], [ 3, 4 ] ],
test at incident.test.mjs:55:1
✖ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.200209ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
…
    actual: false,
    expected: true,
test at incident.test.mjs:70:1
✖ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.109042ms)
  AssertionError [ERR_ASSERTION]: verifier must not leak matchedPrefix count
…
    actual: true,
    expected: false,</div>
<p><strong>Step 2 — Diagnose and patch <code>khoi-dau/incident-buggy.mjs</code>, then verify:</strong></p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Expected passing output after patching all 4 incidents:</p>
<div class="out">✔ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.109875ms)
✔ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.130583ms)
✔ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.310542ms)
✔ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.120084ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.248542</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>; <code>verifyLabOtpBuggy</code> uses <code>crypto.timingSafeEqual</code> (imported from <code>node:crypto</code>) and returns only <code>{ ok }</code> with zero <code>matchedPrefix</code> field; and sections <code>## 8A</code>–<code>## 8D</code> of <code>khoi-dau/NOTES.md</code> are complete.</p>

<h4>Task 6 — Differential Testing (200 Seeded Trials) &amp; 4 Real Pruning Benchmarks</h4>
<p><strong>What to build:</strong> Open <code>khoi-dau/bench.mjs</code> and complete the two marked TODOs: (1) implement the two brute-force referees <code>refSubsetsBitmask</code> (Lesson 1.4/8.1) and <code>refComboSumIIBrute</code> (2^n bitmask + sorted-key Set dedup), and (2) add at least 1 custom edge case of your own into <code>CUSTOM_EDGE_CASES</code> (total <code>&gt;= 2</code>). Then run <code>node bench.mjs</code> and fill in <code>## Benchmark 1</code>–<code>## Benchmark 4</code> in <code>khoi-dau/NOTES.md</code>.</p>
<p><strong>Why this matters:</strong> In interviews and OA rounds, checking your optimized backtracking against a dead-simple brute-force referee on small random inputs (differential testing) catches subtle dedup and pruning bugs immediately. Meanwhile, the 4 benchmarks measure the exact empirical claims of Lessons 8.2, 8.3, and 8.4 on your own CPU — notice how deterministic counts (<code>calls</code>, <code>checks</code>, <code>nodes</code>) stay identical across every computer while millisecond timings reflect your hardware.</p>
<pre><code class="language-bash">cd khoi-dau
node bench.mjs</code></pre>
<p>Expected output (measured on authoring machine: macOS arm64, Node v26.8.1 — millisecond values in parentheses will differ on your machine, while <code>sols</code>, <code>calls</code>, <code>checks</code>, and <code>nodes</code> are deterministic and should match):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---
target=30 sols=331 | A(unsorted) calls=3435 checks=3434 (0.18ms) | B(sort+cont) calls=1886 checks=32045 (0.29ms) | C(sort+break) calls=1886 checks=3439 (0.17ms)
target=42 sols=2412 | A(unsorted) calls=25166 checks=25165 (0.30ms) | B(sort+cont) calls=15738 checks=241984 (0.85ms) | C(sort+break) calls=15738 checks=29028 (0.29ms)
target=54 sols=14115 | A(unsorted) calls=152485 checks=152484 (1.07ms) | B(sort+cont) calls=102309 checks=1423676 (3.74ms) | C(sort+break) calls=102309 checks=189929 (0.76ms)

--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---
n=6 sols=4 | perm-leaf: nodes=1957 (0.38ms) | 3-Set: nodes=153 (0.16ms) | 3-Bitmask: nodes=153 (0.04ms)
n=8 sols=92 | perm-leaf: nodes=109601 (2.81ms) | 3-Set: nodes=2057 (1.00ms) | 3-Bitmask: nodes=2057 (0.15ms)
n=10 sols=724 | perm-leaf: (formula: nodes=9864101) | 3-Set: nodes=35539 (16.65ms) | 3-Bitmask: nodes=35539 (0.39ms)
n=12 sols=14200 | perm-leaf: (formula: nodes=1302061345) | 3-Set: nodes=856189 (394.87ms) | 3-Bitmask: nodes=856189 (10.27ms)

--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---
naive: calls=1196700 (28.63ms) | rare-end-reversed: calls=36 (0.03ms) | traceTrayCode(count pre-check): found=false (0.02ms)

--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---
Sudoku classic | row-major: nodes=4209 (0.89ms) | MRV-bitmask: nodes=52 (0.27ms)
UniqueSplit(16 chars) | no-bound: nodes=65536 (4.65ms) | upper-bound: nodes=137 (0.08ms)</div>
<p><strong>Done when:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), all 4 benchmark blocks, exits with code 0, and all 8 sections of <code>khoi-dau/NOTES.md</code> are filled in.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Pushing <code>path</code> directly instead of a snapshot <code>[...path]</code>.</strong> <em>Symptom:</em> <code>generateFlagSubsets(['auth', 'iot', 'ai'])</code> returns 8 arrays, yet every single one is <code>[]</code>. <em>Root cause:</em> <code>res.push(path)</code> stores 8 references to the exact same mutable array, which finishes empty after all <code>path.pop()</code> calls unwind. <em>Fix:</em> Always record a shallow copy (<code>res.push([...path])</code> or <code>path.slice()</code>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>i &gt; 0</code> instead of <code>i &gt; start</code> in duplicate skipping.</strong> <em>Symptom:</em> Output contains no duplicates, so a quick glance looks fine, yet <code>buildPhysicalPackages([2, 2, 3], 7)</code> returns <code>[]</code> instead of <code>[[2, 2, 3]]</code>. <em>Root cause:</em> <code>i &gt; 0</code> forbids using the second <code>2</code> even when it is the very first candidate of a deeper recursive level (<code>i === start</code>). <em>Fix:</em> Sort a copy first, then skip only same-level siblings with <code>if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>visited[r][c] = 1</code> set in grid backtracking (mixing BFS semantics into DFS backtracking).</strong> <em>Symptom:</em> Simple straight-line words pass, yet <code>traceTrayCode</code> returns <code>false</code> on a valid word whenever an earlier dead-end branch touched a shared cell. <em>Root cause:</em> In BFS/flood-fill (Chapter 7), <code>visited</code> means "ever reached" and stays permanent; in backtracking DFS, it means "currently on my active path" and MUST be restored on return (including right before returning <code>true</code> if you want the caller's board intact). <em>Fix:</em> Always restore <code>board[r][c] = saved</code> (or <code>visited[r][c] = 0</code>) in a single exit path before returning.</p></div>
<ul>
  <li><strong>Partial state unwind on multi-piece state:</strong> popping <code>path</code> while forgetting <code>used[i] = 0</code> (Incident 8A) or deleting <code>cols</code> and <code>diag1</code> while forgetting <code>diag2.delete(r + c)</code> (Incident 8C). <em>Fix:</em> Write the unchoose lines by copying the choose block and reversing both the order and each verb (<code>add</code> → <code>delete</code>, <code>push</code> → <code>pop</code>, <code>1</code> → <code>0</code>).</li>
  <li><strong>Mutating caller inputs or using <code>continue</code> after sorting:</strong> sorting <code>costs</code> in-place mutates the caller's array; using <code>continue</code> instead of <code>break</code> when <code>sorted[i] &gt; remain</code> keeps scanning the entire oversized tail (~7.5× more loop checks in Benchmark 1). <em>Fix:</em> Always copy before sorting (<code>costs.slice().sort((a, b) =&gt; a - b)</code>) and use <code>break</code>.</li>
  <li><strong>Using <code>===</code> or returning prefix info on secrets:</strong> early-exit comparison leaks how many leading characters matched, turning a <code>10^6</code> OTP brute-force search into a 60-guess backtracking tree. <em>Fix:</em> Use <code>crypto.timingSafeEqual</code> on equal-length buffers and enforce server-side attempt limits.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open one hint layer at a time only when genuinely stuck.</p>
<details><summary>Hint 1 — Direction and mental model (4 questions + 4 knobs)</summary>
<ul>
  <li><strong>Task 1:</strong> Subsets record at every call (<code>start..n-1</code>, recurse <code>i + 1</code>); Permutations record only when <code>path.length === n</code> (<code>0..n-1</code> with <code>used[]</code>); DAG paths start with <code>path = [src]</code> and push/pop each neighbor; <code>sumSubsetXor</code> passes <code>xorVal</code> by value so there is nothing to pop.</li>
  <li><strong>Task 2:</strong> Never sort the input array in place — use <code>arr.slice().sort((a, b) =&gt; a - b)</code>. Compare <code>buildReusablePackages</code> (recurse <code>i</code>) vs <code>buildPhysicalPackages</code> (recurse <code>i + 1</code> + same-level skip <code>i &gt; start</code>). For <code>countUniqueShortcodes</code>, branch on the 26 letters with <code>counts[c] &gt; 0</code> so identical tiles never create duplicate branches.</li>
  <li><strong>Task 3 &amp; 4:</strong> In N-Queens, two cells share a main diagonal iff <code>r - c</code> is equal, and share an anti-diagonal iff <code>r + c</code> is equal. In Sudoku MRV, represent used digits <code>1..9</code> in each row, column, and <code>3×3</code> box as 9-bit masks, then scan remaining empty cells to pick the one with minimum <code>popcount(0x1ff &amp; ~(rows[r] | cols[c] | boxes[b]))</code>.</li>
  <li><strong>Task 5:</strong> Re-read the exact diff lines from <code>incident.test.mjs</code> — every diff points straight to the missing snapshot, missing sort, wrong dedup boundary, missing restore, or leaked object key.</li>
</ul>
</details>
<details><summary>Hint 2 — Key structures and pruning invariants</summary>
<ul>
  <li><strong><code>pickLabTeams(n, k)</code>:</strong> Inside <code>bt(start)</code>, <code>const need = k - path.length; const maxStart = n - need + 1;</code> — looping past <code>maxStart</code> cannot possibly fill <code>k</code> elements.</li>
  <li><strong><code>traceTrayCode(board, word)</code>:</strong> Count board frequencies in a <code>Map</code> first; if any letter in <code>word</code> exceeds its board count, return <code>false</code> immediately. Compare frequency of <code>word[0]</code> vs <code>word[word.length - 1]</code>; if the last letter is rarer, reverse <code>word</code>. Inside <code>dfs</code>, store <code>found</code> in a local variable so <code>board[r][c] = saved</code> ALWAYS executes before <code>return found</code>.</li>
  <li><strong><code>canBalanceFourCrates(weights)</code>:</strong> Sort descending. Inside the loop <code>for (let k = 0; k &lt; 4; k++)</code>: (1) <code>if (buckets[k] + w &gt; side) continue;</code> (2) <code>if (k &gt; 0 &amp;&amp; buckets[k] === buckets[k - 1]) continue;</code> (3) after <code>buckets[k] -= w</code>, add <code>if (buckets[k] === 0) break;</code> because all empty buckets are symmetric.</li>
  <li><strong><code>verifyLabOtpBuggy</code> (Incident 8D):</strong> Import <code>crypto from 'node:crypto'</code>, convert both strings via <code>Buffer.from(str, 'utf8')</code>, return <code>{ ok: false }</code> if byte lengths differ (since <code>crypto.timingSafeEqual</code> throws <code>RangeError</code> on unequal lengths), then return <code>{ ok: crypto.timingSafeEqual(a, b) }</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution skeletons for the trickiest functions</summary>
<pre><code class="language-javascript">// Sudoku MRV core step (Task 4.3)
const ALL9 = 0x1ff;
let bestIdx = pos, bestMask = 0, bestCount = 10;
for (let i = pos; i &lt; empties.length; i++) {
  const [r, c] = empties[i];
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  const avail = ALL9 &amp; ~(rows[r] | cols[c] | boxes[b]);
  if (avail === 0) return false; // dead end detected immediately
  const cnt = popcount9(avail);
  if (cnt &lt; bestCount) {
    bestCount = cnt; bestMask = avail; bestIdx = i;
    if (cnt === 1) break; // forced move — no better cell possible
  }
}
// Swap empties[pos] &lt;-&gt; empties[bestIdx], try each set bit (bit = mask &amp; -mask),
// toggle rows/cols/boxes with |= and ^=, and swap back on backtrack.

// Brute-force Combination Sum II referee (Task 6.1)
function refComboSumIIBrute(arr, budget) {
  const seen = new Set(), res = [];
  for (let mask = 0; mask &lt; (1 &lt;&lt; arr.length); mask++) {
    let sum = 0; const sub = [];
    for (let i = 0; i &lt; arr.length; i++) {
      if (mask &amp; (1 &lt;&lt; i)) { sum += arr[i]; sub.push(arr[i]); }
    }
    if (sum !== budget) continue;
    sub.sort((a, b) =&gt; a - b);
    const key = sub.join(',');
    if (!seen.has(key)) { seen.add(key); res.push(sub); }
  }
  return res;
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1: Core template &amp; guardrails (5 functions)</td><td>1.5</td><td><code>--test-name-pattern="Task 1"</code> reports 3/3 pass; snapshots isolated; <code>RangeError</code> thrown for <code>n &gt; 20</code> / <code>n &gt; 10</code>.</td></tr>
<tr><td>Task 2: Four knobs, dedup &amp; Cartesian product (6 functions)</td><td>2</td><td><code>--test-name-pattern="Task 2"</code> reports 3/3 pass; inputs unmutated; <code>[2,2,3]</code> budget 7 passes; <code>countUniqueShortcodes('AAABBC') === 188</code>.</td></tr>
<tr><td>Task 3: N-Queens, Word Search, Exam CSP &amp; Gold DFS (4 functions)</td><td>2</td><td><code>--test-name-pattern="Task 3"</code> reports 3/3 pass; <code>n=4</code> visits 17 nodes; grids restored after both true and false calls.</td></tr>
<tr><td>Task 4: Upper bound, 4-crate symmetry &amp; Sudoku MRV (3 functions)</td><td>2</td><td><code>--test-name-pattern="Task 4"</code> reports 3/3 pass; 16-char split &lt; 300 nodes; classic Sudoku solved &lt; 200 nodes; caller board untouched.</td></tr>
<tr><td>Task 5: Diagnose &amp; patch 4 production incidents (8A–8D)</td><td>1.5</td><td><code>incident.test.mjs</code> reports 4/4 pass; 8D uses <code>crypto.timingSafeEqual</code> with no <code>matchedPrefix</code>; <code>NOTES.md</code> documents 8A–8D.</td></tr>
<tr><td>Task 6: Differential testing (200 trials), custom edges &amp; 4 benchmarks</td><td>1</td><td><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), all 4 benchmark tables, and <code>NOTES.md</code> analyzes all 4.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>node --test --test-reporter=spec lab8.test.mjs incident.test.mjs</code> = 16/16 pass + <code>bench.mjs</code> green + complete <code>NOTES.md</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Design rationale:</strong> Every function in <code>lab8.mjs</code> obeys the exact 4-question template from Lesson 8.1 so your brain never has to invent a new recursion shape under interview pressure. Notice how input arrays and Sudoku boards are copied before sorting or mutating, how <code>traceTrayCode</code> and <code>maxInspectionValue</code> always restore cells on a single exit path, how <code>solveSudokuMRV</code> uses <code>31 - Math.clz32(bit) + 1</code> to extract the lowest set bit in O(1), and how Incident 8D uses <code>crypto.timingSafeEqual</code> after an explicit UTF-8 byte-length check so mismatched lengths never throw or leak prefix progress.</p>
<p><strong>1. Complete <code>giai/lab8.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 8: Backtracking)
// Run tests: node --test --test-reporter=spec lab8.test.mjs

// --- Task 1: Core Backtracking Template — Choose, Explore, Unchoose (Lessons 8.1 &amp; 8.4) ---

export function generateFlagSubsets(flags) {
  if (!Array.isArray(flags) || flags.length &gt; 20) {
    throw new RangeError('flags must be an array with length &lt;= 20');
  }
  const res = [];
  const path = [];
  function bt(start) {
    res.push([...path]);
    for (let i = start; i &lt; flags.length; i++) {
      path.push(flags[i]);
      bt(i + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function assignRoleOrders(members) {
  if (!Array.isArray(members) || members.length &gt; 10) {
    throw new RangeError('members must be an array with length &lt;= 10');
  }
  const res = [];
  const path = [];
  const used = new Uint8Array(members.length);
  function bt() {
    if (path.length === members.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i &lt; members.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      path.push(members[i]);
      bt();
      path.pop();
      used[i] = 0;
    }
  }
  bt();
  return res;
}

export function findAllMenuPaths(dag, src, dst) {
  const res = [];
  const path = [src];
  function bt(u) {
    if (u === dst) {
      res.push([...path]);
      return;
    }
    for (const v of dag[u]) {
      path.push(v);
      bt(v);
      path.pop();
    }
  }
  bt(src);
  return res;
}

export function expandCodeVariants(template) {
  const res = [];
  const chars = template.split('');
  function bt(idx) {
    if (idx === chars.length) {
      res.push(chars.join(''));
      return;
    }
    const ch = chars[idx];
    const lo = ch.toLowerCase();
    const hi = ch.toUpperCase();
    if (lo === hi) {
      bt(idx + 1);
      return;
    }
    chars[idx] = lo;
    bt(idx + 1);
    chars[idx] = hi;
    bt(idx + 1);
    chars[idx] = ch;
  }
  bt(0);
  return res;
}

export function sumSubsetXor(nums) {
  function dfs(i, xorVal) {
    if (i === nums.length) return xorVal;
    return dfs(i + 1, xorVal ^ nums[i]) + dfs(i + 1, xorVal);
  }
  return dfs(0, 0);
}

// --- Task 2: The Four Knobs — Combinations, Sum Targets, Dedup &amp; Cartesian Product (Lessons 8.2 &amp; 8.4) ---

export function pickLabTeams(n, k) {
  if (k === 0) return [[]];
  if (k &lt; 0 || k &gt; n) return [];
  const res = [];
  const path = [];
  function bt(start) {
    if (path.length === k) {
      res.push([...path]);
      return;
    }
    const need = k - path.length;
    const maxStart = n - need + 1;
    for (let x = start; x &lt;= maxStart; x++) {
      path.push(x);
      bt(x + 1);
      path.pop();
    }
  }
  bt(1);
  return res;
}

export function buildReusablePackages(costs, budget) {
  const sorted = costs.slice().sort((a, b) =&gt; a - b);
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; sorted.length; i++) {
      if (sorted[i] &gt; remain) break;
      path.push(sorted[i]);
      bt(i, remain - sorted[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

export function buildPhysicalPackages(stockCosts, budget) {
  const sorted = stockCosts.slice().sort((a, b) =&gt; a - b);
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; sorted.length; i++) {
      if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;
      if (sorted[i] &gt; remain) break;
      path.push(sorted[i]);
      bt(i + 1, remain - sorted[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

export function buildTestMatrix(optionLists) {
  if (optionLists.length === 0) return [];
  for (const list of optionLists) {
    if (list.length === 0) return [];
  }
  const res = [];
  const path = [];
  function bt(level) {
    if (level === optionLists.length) {
      res.push([...path]);
      return;
    }
    for (const opt of optionLists[level]) {
      path.push(opt);
      bt(level + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function generateValidBrackets(pairs) {
  const res = [];
  const path = [];
  function bt(open, close) {
    if (path.length === 2 * pairs) {
      res.push(path.join(''));
      return;
    }
    if (open &lt; pairs) {
      path.push('(');
      bt(open + 1, close);
      path.pop();
    }
    if (close &lt; open) {
      path.push(')');
      bt(open, close + 1);
      path.pop();
    }
  }
  bt(0, 0);
  return res;
}

export function countUniqueShortcodes(tiles) {
  const counts = new Int32Array(26);
  for (let i = 0; i &lt; tiles.length; i++) {
    counts[tiles.charCodeAt(i) - 65]++;
  }
  function dfs() {
    let total = 0;
    for (let c = 0; c &lt; 26; c++) {
      if (counts[c] === 0) continue;
      counts[c]--;
      total += 1 + dfs();
      counts[c]++;
    }
    return total;
  }
  return dfs();
}

// --- Task 3: Constraint Satisfaction &amp; Early Pruning — N-Queens, Word Search &amp; Exam Scheduler (Lessons 8.3 &amp; 8.4) ---

export function solveBeaconGrid(n) {
  const solutions = [];
  const cols = new Set();
  const diag1 = new Set();
  const diag2 = new Set();
  const placed = new Int32Array(n);
  let nodesVisited = 0;

  function bt(r) {
    nodesVisited++;
    if (r === n) {
      const board = [];
      for (let i = 0; i &lt; n; i++) {
        board.push('.'.repeat(placed[i]) + 'Q' + '.'.repeat(n - 1 - placed[i]));
      }
      solutions.push(board);
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      placed[r] = c;
      cols.add(c);
      diag1.add(r - c);
      diag2.add(r + c);
      bt(r + 1);
      diag2.delete(r + c);
      diag1.delete(r - c);
      cols.delete(c);
    }
  }
  bt(0);
  return { solutions, nodesVisited };
}

export function traceTrayCode(board, word) {
  if (word.length === 0) return true;
  const rows = board.length;
  if (rows === 0) return false;
  const cols = board[0].length;
  if (word.length &gt; rows * cols) return false;

  // 1) Necessary condition: count every character on board
  const boardCount = new Map();
  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      const ch = board[r][c];
      boardCount.set(ch, (boardCount.get(ch) ?? 0) + 1);
    }
  }
  const wordCount = new Map();
  for (const ch of word) {
    const next = (wordCount.get(ch) ?? 0) + 1;
    if (next &gt; (boardCount.get(ch) ?? 0)) return false;
    wordCount.set(ch, next);
  }

  // 2) Rare-end reversal heuristic
  const firstFreq = boardCount.get(word[0]) ?? 0;
  const lastFreq = boardCount.get(word[word.length - 1]) ?? 0;
  const target = lastFreq &lt; firstFreq ? word.split('').reverse().join('') : word;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c, idx) {
    if (board[r][c] !== target[idx]) return false;
    if (idx === target.length - 1) return true;
    const saved = board[r][c];
    board[r][c] = '#';
    let found = false;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; rows &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; cols &amp;&amp; board[nr][nc] !== '#') {
        if (dfs(nr, nc, idx + 1)) {
          found = true;
          break;
        }
      }
    }
    board[r][c] = saved;
    return found;
  }

  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (board[r][c] === target[0] &amp;&amp; dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function scheduleExams(subjects, conflicts, maxSlots) {
  const n = subjects.length;
  const idxOf = new Map();
  for (let i = 0; i &lt; n; i++) idxOf.set(subjects[i], i);

  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [a, b] of conflicts) {
    const u = idxOf.get(a);
    const v = idxOf.get(b);
    if (u === undefined || v === undefined || u === v) continue;
    adj[u].push(v);
    adj[v].push(u);
  }

  // Most-constrained-first ordering (descending conflict degree)
  const order = Array.from({ length: n }, (_, i) =&gt; i).sort(
    (u, v) =&gt; adj[v].length - adj[u].length
  );
  const slot = new Int32Array(n);

  function bt(pos) {
    if (pos === n) return true;
    const u = order[pos];
    for (let s = 1; s &lt;= maxSlots; s++) {
      let ok = true;
      for (const v of adj[u]) {
        if (slot[v] === s) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      slot[u] = s;
      if (bt(pos + 1)) return true;
      slot[u] = 0;
    }
    return false;
  }

  if (!bt(0)) return { possible: false, assignment: null };
  const assignment = {};
  for (let i = 0; i &lt; n; i++) assignment[subjects[i]] = slot[i];
  return { possible: true, assignment };
}

export function maxInspectionValue(grid) {
  const rows = grid.length;
  if (rows === 0) return 0;
  const cols = grid[0].length;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c) {
    const val = grid[r][c];
    grid[r][c] = 0;
    let bestNext = 0;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; rows &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; cols &amp;&amp; grid[nr][nc] &gt; 0) {
        const sub = dfs(nr, nc);
        if (sub &gt; bestNext) bestNext = sub;
      }
    }
    grid[r][c] = val;
    return val + bestNext;
  }

  let best = 0;
  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (grid[r][c] &gt; 0) {
        const total = dfs(r, c);
        if (total &gt; best) best = total;
      }
    }
  }
  return best;
}

// --- Task 4: Advanced Pruning — Upper Bounds, Bucket Symmetry Breaking &amp; Sudoku MRV (Lessons 8.3 &amp; 8.4) ---

export function maxUniqueTagSplit(str) {
  const seen = new Set();
  let best = 0;
  let nodesVisited = 0;

  function bt(start) {
    nodesVisited++;
    if (seen.size + (str.length - start) &lt;= best) return;
    if (start === str.length) {
      if (seen.size &gt; best) best = seen.size;
      return;
    }
    for (let end = start + 1; end &lt;= str.length; end++) {
      const sub = str.slice(start, end);
      if (seen.has(sub)) continue;
      seen.add(sub);
      bt(end);
      seen.delete(sub);
    }
  }

  bt(0);
  return { maxParts: best, nodesVisited };
}

export function canBalanceFourCrates(weights) {
  if (weights.length &lt; 4) return false;
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum &lt;= 0 || sum % 4 !== 0) return false;
  const side = sum / 4;

  const sorted = weights.slice().sort((a, b) =&gt; b - a);
  if (sorted[0] &gt; side) return false;

  const buckets = [0, 0, 0, 0];

  function bt(idx) {
    if (idx === sorted.length) return true;
    const w = sorted[idx];
    for (let k = 0; k &lt; 4; k++) {
      if (buckets[k] + w &gt; side) continue;
      if (k &gt; 0 &amp;&amp; buckets[k] === buckets[k - 1]) continue;
      buckets[k] += w;
      if (bt(idx + 1)) return true;
      buckets[k] -= w;
      if (buckets[k] === 0) break;
    }
    return false;
  }

  return bt(0);
}

function popcount9(mask) {
  let c = 0;
  let m = mask;
  while (m !== 0) {
    m &amp;= m - 1;
    c++;
  }
  return c;
}

export function solveSudokuMRV(board) {
  const grid = board.map((r) =&gt; r.slice());
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];

  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      const ch = grid[r][c];
      if (ch === '.') {
        empties.push([r, c]);
      } else {
        const bit = 1 &lt;&lt; (ch.charCodeAt(0) - 49);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        if ((rows[r] | cols[c] | boxes[b]) &amp; bit) {
          return { solved: false, board: null, nodesVisited: 0 };
        }
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
      }
    }
  }

  const ALL9 = 0x1ff;
  let nodesVisited = 0;

  function bt(pos) {
    nodesVisited++;
    if (pos === empties.length) return true;

    // MRV: pick the empty cell in empties[pos..] with fewest valid candidates
    let bestIdx = pos;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = pos; i &lt; empties.length; i++) {
      const [r, c] = empties[i];
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      const avail = ALL9 &amp; ~(rows[r] | cols[c] | boxes[b]);
      if (avail === 0) return false;
      const cnt = popcount9(avail);
      if (cnt &lt; bestCount) {
        bestCount = cnt;
        bestMask = avail;
        bestIdx = i;
        if (cnt === 1) break;
      }
    }

    // Swap chosen MRV cell into empties[pos]
    const tmpCell = empties[pos];
    empties[pos] = empties[bestIdx];
    empties[bestIdx] = tmpCell;

    const [r, c] = empties[pos];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    let mask = bestMask;
    while (mask !== 0) {
      const bit = mask &amp; -mask;
      mask -= bit;
      const digit = 31 - Math.clz32(bit) + 1;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      grid[r][c] = String(digit);
      if (bt(pos + 1)) return true;
      rows[r] ^= bit;
      cols[c] ^= bit;
      boxes[b] ^= bit;
      grid[r][c] = '.';
    }

    // Restore empties order on backtrack
    empties[bestIdx] = empties[pos];
    empties[pos] = tmpCell;
    return false;
  }

  const solved = bt(0);
  return { solved, board: solved ? grid : null, nodesVisited };
}</code></pre>
<p><strong>2. Patched <code>giai/incident-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Patched production modules for Task 5 (Incident Lab)
import crypto from 'node:crypto';

// Incident 8A fixed: snapshot [...path] + restore used[i] = 0 on unwind
export function collectFeatureBundlesBuggy(features) {
  const res = [];
  const path = [];
  function bt(start) {
    res.push([...path]);
    for (let i = start; i &lt; features.length; i++) {
      path.push(features[i]);
      bt(i + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function listRoleAssignmentsBuggy(roles) {
  const res = [];
  const path = [];
  const used = new Uint8Array(roles.length);
  function bt() {
    if (path.length === roles.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i &lt; roles.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      path.push(roles[i]);
      bt();
      path.pop();
      used[i] = 0;
    }
  }
  bt();
  return res;
}

// Incident 8B fixed: copy + sort ascending, and same-level dedup i &gt; start (not i &gt; 0)
export function planKitCombosBuggy(stock, budget) {
  const sorted = stock.slice().sort((a, b) =&gt; a - b);
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; sorted.length; i++) {
      if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;
      if (sorted[i] &gt; remain) break;
      path.push(sorted[i]);
      bt(i + 1, remain - sorted[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

// Incident 8C fixed: clear visited[r][c] = 0 on unwind; delete diag2(r + c) on unwind
export function scanBoardRouteBuggy(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () =&gt; new Uint8Array(cols));
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c, idx) {
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    visited[r][c] = 1;
    let found = false;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &lt; 0 || nr &gt;= rows || nc &lt; 0 || nc &gt;= cols) continue;
      if (visited[nr][nc]) continue;
      if (dfs(nr, nc, idx + 1)) {
        found = true;
        break;
      }
    }
    visited[r][c] = 0;
    return found;
  }

  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function countSafeQueensBuggy(n) {
  const cols = new Set();
  const diag1 = new Set();
  const diag2 = new Set();
  let count = 0;

  function bt(r) {
    if (r === n) {
      count++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      cols.add(c);
      diag1.add(r - c);
      diag2.add(r + c);
      bt(r + 1);
      diag2.delete(r + c);
      diag1.delete(r - c);
      cols.delete(c);
    }
  }
  bt(0);
  return count;
}

// Incident 8D fixed: constant-time comparison with crypto.timingSafeEqual, no prefix oracle
export function verifyLabOtpBuggy(expectedOtp, providedOtp) {
  if (typeof expectedOtp !== 'string' || typeof providedOtp !== 'string') {
    return { ok: false };
  }
  const a = Buffer.from(expectedOtp, 'utf8');
  const b = Buffer.from(providedOtp, 'utf8');
  if (a.length !== b.length) {
    return { ok: false };
  }
  return { ok: crypto.timingSafeEqual(a, b) };
}</code></pre>
<p><strong>3. Complete <code>giai/bench.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Task 6 (Differential testing + 4 Real Performance Benchmarks)
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  generateFlagSubsets,
  sumSubsetXor,
  buildPhysicalPackages,
  solveBeaconGrid,
  traceTrayCode,
  maxUniqueTagSplit,
  canBalanceFourCrates,
  solveSudokuMRV,
} from './lab8.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; a - b))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

// --- Solution 6.1: Two brute-force referees ---

function refSubsetsBitmask(nums) {
  const n = nums.length;
  const total = 1 &lt;&lt; n;
  const res = [];
  for (let mask = 0; mask &lt; total; mask++) {
    const sub = [];
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) sub.push(nums[i]);
    }
    res.push(sub);
  }
  return res;
}

function refComboSumIIBrute(arr, budget) {
  const n = arr.length;
  const total = 1 &lt;&lt; n;
  const seen = new Set();
  const res = [];
  for (let mask = 0; mask &lt; total; mask++) {
    let sum = 0;
    const sub = [];
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) {
        sum += arr[i];
        sub.push(arr[i]);
      }
    }
    if (sum !== budget) continue;
    sub.sort((a, b) =&gt; a - b);
    const key = sub.join(',');
    if (!seen.has(key)) {
      seen.add(key);
      res.push(sub);
    }
  }
  return res;
}

// Built-in referees for sumSubsetXor (O(n) bit-OR formula from Lesson 8.4) and canBalanceFourCrates (4^n brute force)
function refXorFormula(nums) {
  if (nums.length === 0) return 0;
  let orAll = 0;
  for (const x of nums) orAll |= x;
  return orAll * (1 &lt;&lt; (nums.length - 1));
}

function refFourCratesBrute(weights) {
  if (weights.length &lt; 4) return false;
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum &lt;= 0 || sum % 4 !== 0) return false;
  const side = sum / 4;
  const buckets = [0, 0, 0, 0];
  function bt(idx) {
    if (idx === weights.length) {
      return buckets[0] === side &amp;&amp; buckets[1] === side &amp;&amp; buckets[2] === side &amp;&amp; buckets[3] === side;
    }
    const w = weights[idx];
    for (let k = 0; k &lt; 4; k++) {
      if (buckets[k] + w &gt; side) continue;
      buckets[k] += w;
      if (bt(idx + 1)) return true;
      buckets[k] -= w;
    }
    return false;
  }
  return bt(0);
}

// --- Solution 6.2: Custom edge cases ---

const CUSTOM_EDGE_CASES = [
  {
    name: 'all-identical-stock-exact-budget',
    run() {
      assert.deepEqual(
        canon2D(buildPhysicalPackages([3, 3, 3, 3], 6)),
        [[3, 3]]
      );
    },
  },
  {
    name: 'single-cell-word-search-and-restore',
    run() {
      const b = [['Q']];
      assert.equal(traceTrayCode(b, 'Q'), true);
      assert.deepEqual(b, [['Q']]);
      assert.equal(traceTrayCode(b, 'QQ'), false);
    },
  },
  {
    name: 'four-crates-zero-and-short-input',
    run() {
      assert.equal(canBalanceFourCrates([4, 4, 4]), false);
      assert.equal(canBalanceFourCrates([0, 0, 0, 0]), false);
    },
  },
];

// --- Run 200 seeded differential trials ---

const rng = makeRng(20260808);
let passed = 0;

// 1) 50 trials: generateFlagSubsets vs refSubsetsBitmask
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 8);
  const nums = Array.from({ length: n }, (_, i) =&gt; i * 3 + 1);
  assert.deepEqual(canon2D(generateFlagSubsets(nums)), canon2D(refSubsetsBitmask(nums)));
  passed++;
}

// 2) 50 trials: sumSubsetXor vs O(n) bit-OR formula
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 11);
  const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 64));
  assert.equal(sumSubsetXor(nums), refXorFormula(nums));
  passed++;
}

// 3) 50 trials: buildPhysicalPackages vs refComboSumIIBrute (with duplicates!)
for (let t = 0; t &lt; 50; t++) {
  const n = 2 + Math.floor(rng() * 8);
  const stock = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  const budget = 3 + Math.floor(rng() * 14);
  assert.deepEqual(
    canon2D(buildPhysicalPackages(stock, budget)),
    canon2D(refComboSumIIBrute(stock, budget))
  );
  passed++;
}

// 4) 50 trials: canBalanceFourCrates vs 4^n brute force (small n &lt;= 8)
for (let t = 0; t &lt; 50; t++) {
  const n = 4 + Math.floor(rng() * 5);
  const weights = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  assert.equal(canBalanceFourCrates(weights), refFourCratesBrute(weights));
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 1 custom edge case in CUSTOM_EDGE_CASES (need &gt;= 2 total)'
);
for (const tc of CUSTOM_EDGE_CASES) tc.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Combination Sum — Unsorted vs Sort+Continue vs Sort+Break (Lesson 8.2) ---

function comboSumUnsorted(cands, target) {
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    if (remain &lt; 0) return;
    for (let i = start; i &lt; cands.length; i++) {
      checks++;
      bt(i, remain - cands[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortContinue(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) continue;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortBreak(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) break;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

console.log('&#92;n--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---');
const b1Cands = Array.from({ length: 28 }, (_, i) =&gt; 30 - i);
for (const target of [30, 42, 54]) {
  let t0 = performance.now();
  const rA = comboSumUnsorted(b1Cands, target);
  const msA = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rB = comboSumSortContinue(b1Cands, target);
  const msB = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rC = comboSumSortBreak(b1Cands, target);
  const msC = (performance.now() - t0).toFixed(2);

  assert.equal(rA.sols, rB.sols);
  assert.equal(rB.sols, rC.sols);
  console.log(
    'target=' + target + ' sols=' + rC.sols +
    ' | A(unsorted) calls=' + rA.calls + ' checks=' + rA.checks + ' (' + msA + 'ms)' +
    ' | B(sort+cont) calls=' + rB.calls + ' checks=' + rB.checks + ' (' + msB + 'ms)' +
    ' | C(sort+break) calls=' + rC.calls + ' checks=' + rC.checks + ' (' + msC + 'ms)'
  );
}

// --- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set Pruning vs 3-Bitmask Pruning (Lesson 8.3) ---

function nQueensPermLeaf(n) {
  let nodes = 0;
  let sols = 0;
  const cols = new Int32Array(n);
  const used = new Uint8Array(n);
  function bt(r) {
    nodes++;
    if (r === n) {
      for (let i = 0; i &lt; n; i++) {
        for (let j = i + 1; j &lt; n; j++) {
          if (Math.abs(cols[i] - cols[j]) === j - i) return;
        }
      }
      sols++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (used[c]) continue;
      used[c] = 1;
      cols[r] = c;
      bt(r + 1);
      used[c] = 0;
    }
  }
  bt(0);
  return { sols, nodes };
}

function nQueensBitmask(n) {
  let nodes = 0;
  let sols = 0;
  const all = (1 &lt;&lt; n) - 1;
  function bt(r, colMask, d1Mask, d2Mask) {
    nodes++;
    if (r === n) { sols++; return; }
    let avail = all &amp; ~(colMask | d1Mask | d2Mask);
    while (avail !== 0) {
      const bit = avail &amp; -avail;
      avail -= bit;
      bt(r + 1, colMask | bit, (d1Mask | bit) &lt;&lt; 1, (d2Mask | bit) &gt;&gt;&gt; 1);
    }
  }
  bt(0, 0, 0, 0);
  return { sols, nodes };
}

function permLeafFormula(n) {
  let total = 1;
  let term = 1;
  for (let k = 0; k &lt; n; k++) {
    term *= n - k;
    total += term;
  }
  return total;
}

console.log('&#92;n--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---');
for (const n of [6, 8, 10, 12]) {
  let leafText = '(formula: nodes=' + permLeafFormula(n) + ')';
  if (n &lt;= 8) {
    const tL = performance.now();
    const rL = nQueensPermLeaf(n);
    leafText = 'nodes=' + rL.nodes + ' (' + (performance.now() - tL).toFixed(2) + 'ms)';
  }
  const tS = performance.now();
  const rS = solveBeaconGrid(n);
  const msS = (performance.now() - tS).toFixed(2);

  const tM = performance.now();
  const rM = nQueensBitmask(n);
  const msM = (performance.now() - tM).toFixed(2);

  assert.equal(rS.solutions.length, rM.sols);
  assert.equal(rS.nodesVisited, rM.nodes);
  console.log(
    'n=' + n + ' sols=' + rM.sols +
    ' | perm-leaf: ' + leafText +
    ' | 3-Set: nodes=' + rS.nodesVisited + ' (' + msS + 'ms)' +
    ' | 3-Bitmask: nodes=' + rM.nodes + ' (' + msM + 'ms)'
  );
}

// --- Benchmark 3: Word Search — Naive vs Rare-End Reversal vs Char-Count Pre-check (Lesson 8.3) ---

function wordSearchNaiveCount(board, word) {
  const R = board.length;
  const C = board[0].length;
  let calls = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function dfs(r, c, idx) {
    calls++;
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    const tmp = board[r][c];
    board[r][c] = '#';
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; board[nr][nc] !== '#') {
        if (dfs(nr, nc, idx + 1)) {
          board[r][c] = tmp;
          return true;
        }
      }
    }
    board[r][c] = tmp;
    return false;
  }
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (dfs(r, c, 0)) return { found: true, calls };
    }
  }
  return { found: false, calls };
}

console.log('&#92;n--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---');
const gridA = Array.from({ length: 6 }, () =&gt; Array(6).fill('A'));
const hardWord = 'AAAAAAAAAAAAB';
const tN = performance.now();
const rN = wordSearchNaiveCount(gridA, hardWord);
const msN = (performance.now() - tN).toFixed(2);

const revWord = hardWord.split('').reverse().join('');
const tR = performance.now();
const rR = wordSearchNaiveCount(gridA, revWord);
const msR = (performance.now() - tR).toFixed(2);

const tP = performance.now();
const foundPre = traceTrayCode(gridA, hardWord);
const msP = (performance.now() - tP).toFixed(2);

assert.equal(rN.found, false);
assert.equal(rR.found, false);
assert.equal(foundPre, false);
console.log(
  'naive: calls=' + rN.calls + ' (' + msN + 'ms)' +
  ' | rare-end-reversed: calls=' + rR.calls + ' (' + msR + 'ms)' +
  ' | traceTrayCode(count pre-check): found=' + foundPre + ' (' + msP + 'ms)'
);

// --- Benchmark 4: Sudoku Row-Major vs MRV &amp; Unique-Tag Split No-Bound vs Upper-Bound (Lessons 8.3 &amp; 8.4) ---

function solveSudokuRowMajor(board) {
  const g = board.map((r) =&gt; r.slice());
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];
  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      if (g[r][c] === '.') {
        empties.push([r, c]);
      } else {
        const bit = 1 &lt;&lt; (g[r][c].charCodeAt(0) - 49);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
      }
    }
  }
  let nodes = 0;
  function bt(idx) {
    nodes++;
    if (idx === empties.length) return true;
    const [r, c] = empties[idx];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = rows[r] | cols[c] | boxes[b];
    for (let d = 0; d &lt; 9; d++) {
      const bit = 1 &lt;&lt; d;
      if (used &amp; bit) continue;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      g[r][c] = String.fromCharCode(49 + d);
      if (bt(idx + 1)) return true;
      rows[r] ^= bit;
      cols[c] ^= bit;
      boxes[b] ^= bit;
      g[r][c] = '.';
    }
    return false;
  }
  return { solved: bt(0), nodes };
}

function uniqueSplitNoBound(str) {
  const seen = new Set();
  let best = 0;
  let nodes = 0;
  function bt(start) {
    nodes++;
    if (start === str.length) {
      if (seen.size &gt; best) best = seen.size;
      return;
    }
    for (let end = start + 1; end &lt;= str.length; end++) {
      const sub = str.slice(start, end);
      if (seen.has(sub)) continue;
      seen.add(sub);
      bt(end);
      seen.delete(sub);
    }
  }
  bt(0);
  return { maxParts: best, nodes };
}

console.log('&#92;n--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---');
const classicSudoku = [
  ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
  ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
  ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
  ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
  ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
  ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
  ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
  ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
  ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
];
const tSR = performance.now();
const sRow = solveSudokuRowMajor(classicSudoku);
const msSR = (performance.now() - tSR).toFixed(2);
const tSM = performance.now();
const sMrv = solveSudokuMRV(classicSudoku);
const msSM = (performance.now() - tSM).toFixed(2);
console.log(
  'Sudoku classic | row-major: nodes=' + sRow.nodes + ' (' + msSR + 'ms)' +
  ' | MRV-bitmask: nodes=' + sMrv.nodesVisited + ' (' + msSM + 'ms)'
);

const tUB0 = performance.now();
const uNo = uniqueSplitNoBound('abcdefghijklmnop');
const msUB0 = (performance.now() - tUB0).toFixed(2);
const tUB1 = performance.now();
const uYes = maxUniqueTagSplit('abcdefghijklmnop');
const msUB1 = (performance.now() - tUB1).toFixed(2);
assert.equal(uNo.maxParts, uYes.maxParts);
console.log(
  'UniqueSplit(16 chars) | no-bound: nodes=' + uNo.nodes + ' (' + msUB0 + 'ms)' +
  ' | upper-bound: nodes=' + uYes.nodesVisited + ' (' + msUB1 + 'ms)'
);</code></pre>
<p><strong>4. Reference <code>giai/NOTES.md</code>:</strong></p>
<pre><code class="language-text"># Lab 8 Engineering Notes (Reference Example)

## 8A
- Root cause: &#96;collectFeatureBundlesBuggy&#96; pushed the shared &#96;path&#96; reference directly (so every stored slot ended up pointing to the same empty array after unwinding), and &#96;listRoleAssignmentsBuggy&#96; popped &#96;path&#96; without resetting &#96;used[i] = 0&#96;, permanently blocking indices after the first leaf.
- Fix: Push a shallow snapshot &#96;[...path]&#96; when recording a subset, and unwind every piece of mutable state in reverse order (&#96;path.pop(); used[i] = 0;&#96;).

## 8B
- Root cause: &#96;planKitCombosBuggy&#96; neither copied/sorted &#96;stock&#96; (causing &#96;break&#96; to stop before smaller later elements and failing to group duplicates) nor restricted deduplication to the current level (&#96;i &gt; 0&#96; blocked using the second &#96;2&#96; at a deeper level, dropping &#96;[2, 2, 3]&#96;).
- Fix: Sort a copy &#96;const sorted = stock.slice().sort((a, b) =&gt; a - b)&#96; and guard same-level duplicates with &#96;if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;&#96;.

## 8C
- Root cause: &#96;scanBoardRouteBuggy&#96; marked &#96;visited[r][c] = 1&#96; permanently (BFS semantics instead of backtracking DFS semantics), poisoning cells touched by failed branches; &#96;countSafeQueensBuggy&#96; forgot &#96;diag2.delete(r + c)&#96; on unwind, blocking anti-diagonals for all remaining branches and returning &#96;0&#96;.
- Fix: Reset &#96;visited[r][c] = 0&#96; immediately before returning from &#96;dfs&#96;, and undo all three Sets (&#96;diag2.delete(r + c)&#96;, &#96;diag1.delete(r - c)&#96;, &#96;cols.delete(c)&#96;) after &#96;bt(r + 1)&#96;.

## 8D
- Root cause: &#96;verifyLabOtpBuggy&#96; compared digits left-to-right and returned &#96;{ ok: false, matchedPrefix }&#96;, giving an attacker a prefix-pruning oracle that collapses a &#96;10^6&#96; search tree into at most &#96;60&#96; guesses (10 digits x 6 positions).
- Fix: Return only &#96;{ ok }&#96; using Node's &#96;crypto.timingSafeEqual&#96; on UTF-8 buffers after checking equal byte lengths, eliminating prefix leakage and early-exit timing signals (paired in production with server-side attempt limits like &#96;MAX_ATTEMPTS = 5&#96; in &#96;otp.service.ts&#96;).

## Benchmark 1
- &#96;sort + break&#96; stops the loop at the first candidate &#96;&gt; remain&#96;, cutting loop checks by ~9-11x compared to &#96;sort + continue&#96; (which pays the sort cost yet still scans every oversized tail element). Unsorted recursion has more calls (it enters &#96;remain &lt; 0&#96; frames) but each rejected frame is cheap, so its wall time stays closer to &#96;sort + break&#96; than &#96;sort + continue&#96; does.

## Benchmark 2
- Moving diagonal checks from the leaf (&#96;perm-leaf&#96;) to placement time (&#96;3-Set&#96;) collapses &#96;n = 8&#96; from &#96;109,601&#96; nodes to &#96;2,057&#96; nodes (~53x fewer). Replacing 3 hash &#96;Set&#96;s with 3 integer bitmasks visits the exact same tree (&#96;nodes&#96; identical at every &#96;n&#96;), yet runs much faster because bit operations avoid hash lookups and allocations per node.

## Benchmark 3
- On a 6x6 all-&#96;A&#96; board searching for &#96;AAAAAAAAAAAAB&#96;, naive DFS explores millions of dead-end &#96;A&#96; chains before failing at the last char &#96;B&#96;. Reversing to start from rare &#96;B&#96; fails immediately on every starting cell (&#96;36&#96; calls), and the O(R*C + L) character-count pre-check proves &#96;B&#96; is missing before DFS makes a single call.

## Benchmark 4
- MRV picks the empty Sudoku cell with the fewest valid candidates first (often 1 forced digit), shrinking the classic puzzle from &#96;4,209&#96; row-major nodes down to &#96;52&#96; nodes (nearly zero guessing). On &#96;'abcdefghijklmnop'&#96;, the first branch splits into 16 single-char tags (&#96;best = 16&#96;), so the upper bound &#96;seen.size + (n - start) &lt;= best&#96; prunes every alternative multi-char split immediately, cutting &#96;65,536&#96; calls down to &#96;137&#96;.</code></pre>
<p><strong>5. Real verification output (all 16 tests + 200 differential trials + 4 benchmarks on macOS arm64, Node v26.8.1):</strong></p>
<div class="out">✔ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.010083ms)
✔ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.142834ms)
✔ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.315791ms)
✔ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.122625ms)
✔ Task 1.1: generateFlagSubsets returns 2^n snapshots and guards n &gt; 20 (8.664333ms)
✔ Task 1.2: assignRoleOrders returns n! permutations and guards n &gt; 10 (0.175917ms)
✔ Task 1.3: findAllMenuPaths, expandCodeVariants, and sumSubsetXor (0.17425ms)
✔ Task 2.1: pickLabTeams and buildReusablePackages (Knobs 1-3) (0.146375ms)
✔ Task 2.2: buildPhysicalPackages handles duplicate stock without duplicate outputs (All 4 Knobs) (0.155125ms)
✔ Task 2.3: buildTestMatrix, generateValidBrackets, and countUniqueShortcodes (0.305166ms)
✔ Task 3.1: solveBeaconGrid produces valid N-Queens boards and pruned node counts (0.406709ms)
✔ Task 3.2: traceTrayCode finds words, prunes impossible counts, and restores board (0.306ms)
✔ Task 3.3: scheduleExams (CSP) and maxInspectionValue (Grid DFS max) (0.849167ms)
✔ Task 4.1: maxUniqueTagSplit applies branch-and-bound upper bound (0.208167ms)
✔ Task 4.2: canBalanceFourCrates uses sort desc + symmetry + empty-bucket cuts (0.416958ms)
✔ Task 4.3: solveSudokuMRV solves classic puzzle with bitmasks + MRV and preserves input (0.434042ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.313833</div>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---
target=30 sols=331 | A(unsorted) calls=3435 checks=3434 (0.18ms) | B(sort+cont) calls=1886 checks=32045 (0.29ms) | C(sort+break) calls=1886 checks=3439 (0.17ms)
target=42 sols=2412 | A(unsorted) calls=25166 checks=25165 (0.30ms) | B(sort+cont) calls=15738 checks=241984 (0.85ms) | C(sort+break) calls=15738 checks=29028 (0.29ms)
target=54 sols=14115 | A(unsorted) calls=152485 checks=152484 (1.07ms) | B(sort+cont) calls=102309 checks=1423676 (3.74ms) | C(sort+break) calls=102309 checks=189929 (0.76ms)

--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---
n=6 sols=4 | perm-leaf: nodes=1957 (0.38ms) | 3-Set: nodes=153 (0.16ms) | 3-Bitmask: nodes=153 (0.04ms)
n=8 sols=92 | perm-leaf: nodes=109601 (2.81ms) | 3-Set: nodes=2057 (1.00ms) | 3-Bitmask: nodes=2057 (0.15ms)
n=10 sols=724 | perm-leaf: (formula: nodes=9864101) | 3-Set: nodes=35539 (16.65ms) | 3-Bitmask: nodes=35539 (0.39ms)
n=12 sols=14200 | perm-leaf: (formula: nodes=1302061345) | 3-Set: nodes=856189 (394.87ms) | 3-Bitmask: nodes=856189 (10.27ms)

--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---
naive: calls=1196700 (28.63ms) | rare-end-reversed: calls=36 (0.03ms) | traceTrayCode(count pre-check): found=false (0.02ms)

--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---
Sudoku classic | row-major: nodes=4209 (0.89ms) | MRV-bitmask: nodes=52 (0.27ms)
UniqueSplit(16 chars) | no-bound: nodes=65536 (4.65ms) | upper-bound: nodes=137 (0.08ms)</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Expression Add Operators (<code>LC 282</code>, Hard — Lesson 8.4):</strong> Add <code>addOperators(numStr, target)</code> to <code>lab8.mjs</code> to insert <code>+</code>, <code>-</code>, or <code>*</code> between digits so the expression evaluates to <code>target</code> with standard operator precedence. Track both <code>value</code> and <code>last</code> as value parameters so multiplication performs arithmetic undo (<code>value - last + last * x</code>, new <code>last = last * x</code>), prune leading-zero multi-digit operands (<code>if (j &gt; i &amp;&amp; numStr[i] === '0') break;</code>), and use JavaScript <code>BigInt</code> so 10-digit operands never lose precision. <strong>Done when:</strong> <code>addOperators('123', 6)</code> returns <code>['1+2+3', '1*2*3']</code>, <code>addOperators('105', 5)</code> returns <code>['1*0+5', '10-5']</code> (never <code>'1*05'</code>), and <code>addOperators('00', 0)</code> returns 3 expressions (excluding <code>'00'</code>).</li>
  <li><strong>Permutations II with Duplicate Roles (<code>LC 47</code>, Medium — Lesson 8.4):</strong> Add <code>assignDuplicateRoles(roles)</code> that accepts duplicate strings such as <code>['dev', 'dev', 'qa', 'ops']</code> and returns all unique permutations without a result <code>Set</code>. Sort first and guard with <code>if (i &gt; 0 &amp;&amp; sorted[i] === sorted[i - 1] &amp;&amp; !used[i - 1]) continue;</code>. Then instrument node count and compare <code>!used[i - 1]</code> against <code>used[i - 1]</code> on <code>['a', 'a', 'a', 'b', 'b']</code>. <strong>Done when:</strong> <code>['dev', 'dev', 'qa', 'ops']</code> returns exactly 12 unique orders, <code>['x', 'x', 'x']</code> returns 1, and you verify in a note why <code>!used[i - 1]</code> prunes earlier at the tree top than <code>used[i - 1]</code>.</li>
  <li><strong>Multi-Code Tray Scanner with Trie (<code>LC 212</code>, Hard — bridge to <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Lesson 5.4 Trie</a>):</strong> Instead of calling <code>traceTrayCode</code> 200+ times on the same board for a batch of serial codes, insert all codes into a Trie from Chapter 5 and walk the Trie simultaneously while backtracking on the grid (marking <code>'#'</code> and restoring on unwind). Prune exhausted Trie leaf branches once found so repeated prefixes are never re-walked. <strong>Done when:</strong> on the deterministic seeded dataset <code>makeSeededTray212()</code> below (12×12 board, 200 unique 6-letter codes sharing 4 prefixes), your Trie scanner finds the exact same <strong>68</strong> codes as calling <code>traceTrayCode</code> 200 times while cutting DFS calls by &gt; 10× (reference counts: 200 calls to <code>traceTrayCode</code> take <strong>27,635</strong> DFS calls; a pruned Trie DFS takes <strong>~823–2,074</strong> calls depending on whether you check child edges before or inside <code>dfs</code>).
<pre><code class="language-javascript">function makeSeededTray212() {
  let s = 212 &gt;&gt;&gt; 0;
  const rng = () =&gt; ((s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0) / 4294967296);
  const alpha = 'ABCDEF';
  const board = Array.from({ length: 12 }, () =&gt;
    Array.from({ length: 12 }, () =&gt; alpha[Math.floor(rng() * alpha.length)]),
  );
  const prefixes = ['AB', 'CD', 'EF', 'AC'];
  const set = new Set();
  while (set.size &lt; 200) {
    let w = prefixes[Math.floor(rng() * prefixes.length)];
    for (let i = 0; i &lt; 4; i++) w += alpha[Math.floor(rng() * alpha.length)];
    set.add(w);
  }
  return { board, codes: [...set] };
}</code></pre>
  </li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where Chapter 8 shows up on the job:</strong> You rarely ship raw exponential search to handle 100,000 rows in production — instead, engineers use backtracking in two exact situations: (1) <strong>bounded combinatorial tools</strong> with explicit input caps (like <code>decisionRules()</code> capped at <code>.max(10)</code> in <code>cuongthai.com</code>'s <code>src/services/work/testDesign.ts</code>, menu/breadcrumb DAG audits, permission-matrix generators, and small-scale room/exam timetable solvers); and (2) <strong>knowing when to stop enumerating</strong> (switching a 4,096-case Cartesian test matrix to pairwise testing via <code>generatePairwise()</code>, or preventing timing/prefix side channels with <code>crypto.timingSafeEqual</code> in <code>src/services/otp.service.ts</code> and <code>src/routes/internal.routes.ts</code>).</p>
<p><strong>Three interview questions you should answer cleanly aloud:</strong></p>
<ul>
  <li><strong>Q1: "In Combination Sum II, why write <code>i &gt; start</code> instead of <code>i &gt; 0</code> — and why not just dump all results into a <code>Set</code> at the end?"</strong><br><em>Model answer:</em> "<code>i &gt; start</code> skips opening a second sibling branch with the same value at the same recursion level, while still allowing the second copy at a deeper level (where <code>i === start</code>) so valid answers like <code>[2, 2, 3]</code> are kept. Dumping into a <code>Set</code> still wastes time walking every duplicate subtree and sorting each answer; skipping at the level prevents those subtrees from ever being built."</li>
  <li><strong>Q2: "Why do you reset <code>visited[r][c] = false</code> on return in Word Search, whereas in Number of Islands (BFS/flood-fill) you never reset it?"</strong><br><em>Model answer:</em> "In Number of Islands, <code>visited</code> means 'already assigned to some island' — once counted, no future traversal should ever enter that cell again. In Word Search, <code>visited</code> means 'currently used on my active path' — if the current branch hits a dead end, another path must still be free to pass through that cell."</li>
  <li><strong>Q3: "An OA asks to print every valid ordering for <code>n &lt;= 15</code>. What red flag do you raise, and how do you state backtracking complexity?"</strong><br><em>Model answer:</em> "<code>15!</code> is over 1.3 trillion orderings, while even walking <code>12!</code> takes seconds, so listing all permutations is impossible beyond <code>n ≈ 10–11</code> — I would clarify whether <code>n &lt;= 15</code> means subsets (<code>2^15 = 32,768</code>, totally fine), a count/best value with overlapping subproblems (dynamic programming in Chapter 9), or strong pruning constraints. For complexity, I state both parts explicitly: e.g. <code>O(n · 2^n)</code> time for subsets (2^n nodes times O(n) snapshot copy) and <code>O(n)</code> auxiliary stack space excluding the output list."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Backtracking</span><span class="v">Depth-first traversal over an implicit choice tree that undoes each mutation on return so sibling branches start clean.</span></div>
  <div class="kv"><span class="k">Snapshot</span><span class="v">A fresh copy of <code>path</code> (e.g. <code>[...path]</code>) saved when recording an answer so later pushes/pops never mutate stored results.</span></div>
  <div class="kv"><span class="k">Same-level duplicate skip</span><span class="v">After sorting, skipping <code>i &gt; start &amp;&amp; a[i] === a[i - 1]</code> so equal values never spawn duplicate sibling subtrees while deeper reuse still works.</span></div>
  <div class="kv"><span class="k">Pruning</span><span class="v">Rejecting a partial state early (via <code>break</code>, O(1) conflict Sets/bitmasks, or bounds) so its entire impossible subtree is never visited.</span></div>
  <div class="kv"><span class="k">MRV (Minimum Remaining Values)</span><span class="v">Constraint-solving heuristic that branches next on the unassigned variable with the fewest legal values, exposing dead ends immediately.</span></div>
  <div class="kv"><span class="k">Symmetry breaking</span><span class="v">Skipping mirror-image branches (identical buckets or empty buckets after failure) that would repeat the exact same search work.</span></div>
  <div class="kv"><span class="k">Constant-time comparison</span><span class="v">Comparing secrets with <code>crypto.timingSafeEqual</code> so execution time never leaks how many leading bytes matched.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Every backtracking problem uses one skeleton — answer 4 questions (path, choices, record, undo) and mirror every choose mutation in reverse order on unchoose.</li>
  <li>Four knobs cover the entire combination family: next index (<code>i</code> vs <code>i + 1</code> vs <code>0 + used[]</code>), record rule, sorted <code>break</code> bound, and same-level <code>i &gt; start</code> dedup (or frequency-map choose-by-value).</li>
  <li>Pruning decides how many nodes exist (e.g., N-Queens <code>n = 8</code> drops from 109,601 perm-leaf nodes to 2,057; Sudoku drops from 4,209 to 52 with MRV); data structures decide cost per node (3-Bitmask visits the exact same 856,189 nodes as 3-Set at <code>n = 12</code> yet runs ~38× faster on the authoring machine).</li>
  <li>Grid backtracking marks cells only for the active path and MUST restore them on return — never confuse it with permanent BFS <code>visited</code>.</li>
  <li>Never give an attacker an early-exit oracle on secrets: pair <code>crypto.timingSafeEqual</code> with strict attempt limits.</li>
  <li>Next step: complete <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-5-quiz">8.5 — Chapter 8 Quiz</a>, then move on to <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Chapter 9 — Dynamic Programming</a>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Official documentation for node --test, reporters, and --test-name-pattern used throughout this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN JavaScript Reference</span><span class="lc-sub">Official reference for Set, Map, TypedArray, Math.clz32, and bitwise operators used in pruning and bitmask solvers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab thực hành 8 · Quay lui</span>
<h2>Tự tay xây dựng và vá lỗi bộ tổ hợp kiểm thử, gói thiết bị &amp; xếp lịch thi LabFlow</h2>
<p class="lead">Hễ đề phỏng vấn hỏi "trả về mọi tập con", "liệt kê mọi lịch thi hợp lệ" hay "có tồn tại đường đi nào không" với ràng buộc nhỏ (<code>n &lt;= 10..20</code>), đáp án gần như luôn là quay lui (backtracking). Code rất ngắn, nhưng chỉ cần đẩy tham chiếu <code>path</code> thay vì bản sao, quên hoàn tác một mảnh trạng thái, viết <code>i &gt; 0</code> thay vì <code>i &gt; start</code>, hay thiếu một nhát cắt nhánh là cả bài thi online lẫn dịch vụ backend đều hỏng âm thầm. Trong bài lab này, bạn tự tay cài đặt 18 hàm quay lui cốt lõi của Chương 8 cho LabFlow, vá 4 sự cố sát thực tế (kể cả lỗ hổng so OTP trả lời sớm cho phép kẻ xấu cắt nhánh), và kiểm chứng sức mạnh cắt nhánh qua 200 ca đối chiếu cùng 4 phép đo hiệu năng thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tuần thứ 8 của dự án <strong>LabFlow</strong> (backend Node.js đồ án SWP391 tại FPTU quản lý đặt phòng lab, bộ thiết bị cảm biến, ma trận kiểm thử và xếp lịch thi cuối kỳ), nhóm bạn phải hoàn thiện bộ máy tìm kiếm tổ hợp và giải bài toán thoả ràng buộc. Mọi mô-đun đều nối thẳng với các bài toán có thật trong <code>cuongthai.com</code> — giới hạn bùng nổ bảng quyết định trong <code>src/services/work/testDesign.ts</code> (<code>decisionRules()</code> sinh 2^n luật và chặn đầu vào ở <code>.max(10)</code>), sinh ma trận tổ hợp kiểm thử SWT301 (đúng phép tích Đề-các mà <code>generatePairwise()</code> thu gọn), kiểm tra mọi đường breadcrumb trên đồ thị menu DAG, và so sánh OTP thời gian hằng số trong <code>src/services/otp.service.ts</code> / <code>src/utils/crypto.ts</code> (chặn kẻ tấn công biến vét cạn 10^6 thành cây quay lui 60 lần thử) — đồng thời luyện đúng các mẫu quay lui hay ra nhất trong vòng <strong>Online Assessment (OA — bài thi coding trực tuyến)</strong> và phỏng vấn thực tập <strong>OJT (On-the-Job Training — thực tập doanh nghiệp)</strong> backend. <em>(Ký hiệu như <code>LC 78</code> trong bài là mã đề số 78 trên LeetCode.)</em></p>
<p>Thời lượng dự kiến <strong>4–6 giờ</strong> (~3,5–4 giờ nếu bạn đã quen đệ quy; người học làm quay lui lần đầu nên trông chờ <strong>5–6 giờ</strong>), chia gọn thành <strong>3 phiên</strong>: <strong>Phiên 1</strong> làm Nhiệm vụ 1–2 (~90–120 phút), <strong>Phiên 2</strong> làm Nhiệm vụ 3–4 (~100–140 phút, tới khi <code>lab8.test.mjs</code> xanh 12/12 — nếu thấy chậm ở lượt đầu, bạn có thể để riêng 3 hàm cắt nhánh nặng nhất là <code>scheduleExams</code>, <code>canBalanceFourCrates</code> và <code>solveSudokuMRV</code> sang một lượt kế tiếp kèm khung ở Gợi ý 3), và <strong>Phiên 3</strong> làm Nhiệm vụ 5–6 (~60–80 phút). Từng nhiệm vụ luyện trực tiếp các bài nền của Chương 8: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">8.1 — Khuôn quay lui: chọn, đi tiếp, bỏ chọn</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">8.2 — Tổ hợp, combination sum và đáp án không trùng</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">8.3 — Cắt nhánh: N-Queens, Word Search, Sudoku và xếp lịch thi</a>, cùng bộ đề tổng hợp ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">8.4 — Bộ luyện 8</a>. Lab cũng nối lại thao tác bitmask (mặt nạ bit) từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">Bài 1.4</a> và ngữ nghĩa <code>visited</code> của DFS lưới ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Bài 7.2</a>. (Khi các bài toán con trong cây đệ quy lặp lại nhiều lần và đề chỉ hỏi số lượng hay giá trị tối ưu, bạn sẽ chuyển sang quy hoạch động ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Chương 9 — Quy hoạch động</a>.)</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · Khuôn gốc (~40–50 phút)</span><span class="lz-v">Chặn trần hàm mũ và viết tập con (<code>generateFlagSubsets</code> LC 78), hoán vị hai mảnh trạng thái (<code>assignRoleOrders</code> LC 46), mọi đường đi trong menu DAG (<code>findAllMenuPaths</code> LC 797), biến thể hoa/thường (<code>expandCodeVariants</code> LC 784) và tổng XOR truyền tham số giá trị (<code>sumSubsetXor</code> LC 1863 — Bài 8.1 &amp; 8.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Bốn núm vặn (~50–70 phút)</span><span class="lz-v">Xoay trọn bộ bốn núm vặn: tổ hợp cắt cận trên (<code>pickLabTeams</code> LC 77), gói ngân sách được dùng lại (<code>buildReusablePackages</code> LC 39), gói kho vật lý có trùng kèm khử trùng cùng tầng (<code>buildPhysicalPackages</code> LC 40), ma trận kiểm thử tích Đề-các SWT301 (<code>buildTestMatrix</code> LC 17), sinh ngoặc cân bằng (<code>generateValidBrackets</code> LC 22) và đếm mã theo mảng tần suất (<code>countUniqueShortcodes</code> LC 1079 — Bài 8.2 &amp; 8.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · Ràng buộc &amp; lưới (~50–70 phút)</span><span class="lz-v">Cắt nhánh sớm trong O(1): đặt cảm biến N-Queens bằng 3 Set kèm đếm nút (<code>solveBeaconGrid</code> LC 51), tìm mã trên khay cảm biến có đếm chữ trước + đảo đầu hiếm + trả lại bảng (<code>traceTrayCode</code> LC 79), xếp lịch thi FPTU bằng tô màu đồ thị (<code>scheduleExams</code> — có thể để sang lượt kế tiếp nếu làm chậm), và lộ trình kiểm kê giá trị lớn nhất (<code>maxInspectionValue</code> LC 1219 — Bài 8.3 &amp; 8.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · Cắt nhánh sâu (~50–70 phút)</span><span class="lz-v">Áp dụng cận trên nhánh-và-cận (<code>maxUniqueTagSplit</code> LC 1593), xếp 4 thùng bằng nhau với sort giảm + phá đối xứng + cắt xô rỗng (<code>canBalanceFourCrates</code> LC 473), và giải Sudoku bằng 3 bitmask kết hợp chọn ô ít lựa chọn nhất MRV (<code>solveSudokuMRV</code> LC 37 — Bài 8.3 &amp; 8.4; hai hàm cuối có thể làm ở lượt kế tiếp cùng Gợi ý 3 nếu cần).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố (~35–45 phút)</span><span class="lz-v">Tái hiện, chẩn đoán từ diff lỗi và vá 4 sự cố Chương 8 sát thực tế trong <code>incident-buggy.mjs</code> — đẩy tham chiếu <code>path</code> + quên <code>used[i] = 0</code>, thiếu sort + <code>i &gt; 0</code>, không gỡ <code>visited</code> lưới + quên <code>diag2.delete</code>, và lỗ hổng so OTP lộ tiền tố sửa bằng <code>crypto.timingSafeEqual</code> — rồi ghi nguyên nhân gốc vào <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; đo (~25–35 phút)</span><span class="lz-v">Tự viết hai hàm trọng tài vét cạn bằng bitmask cùng ca biên riêng trong <code>bench.mjs</code>, chạy xanh 200 ca kiểm thử đối chiếu (differential testing) trên 4 thuật toán, đo 4 phép đo hiệu năng thật (sort+break, N-Queens bitmask, Word Search đếm chữ, Sudoku MRV + cận trên), và hoàn thiện <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho các ý khó nhất:</strong> hãy hình dung <em>khuôn quay lui</em> như đi trong mê cung tay cầm cuộn chỉ buộc ở cửa vào — mỗi lần chọn lối là nhả thêm chỉ (<code>push</code>), gặp ngõ cụt thì cuộn chỉ ngược về ngã rẽ gần nhất (<code>pop</code>) để lối anh em bắt đầu từ trạng thái nguyên vẹn. Hình dung <em>bốn núm vặn</em> như chia nhóm đồ án SWP391 (thứ tự không quan trọng nên chỉ nhìn về phía trước từ <code>start</code>) và trả tiền căng-tin từ ví của mình (hai tờ 10k giống nhau đổi chỗ ở cùng tầng không tạo cách trả mới nên bỏ bằng <code>i &gt; start</code>, nhưng vẫn được rút cả hai tờ khi đi sâu xuống tầng sau). Hình dung <em>cắt nhánh CSP &amp; MRV</em> như giải Sudoku bằng bút chì: thấy hàng đã có số 5 là tẩy ngay chứ không điền hết 81 ô mới kiểm, và luôn điền ô trống còn ít chữ số hợp lệ nhất trước khi đoán.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi trả lời trôi chảy 4 câu hỏi thiết kế (đường đi, lựa chọn ở tầng này, khi nào ghi bản sao, hoàn tác chính xác cái gì) và viết gọn khuôn chọn → đi tiếp → bỏ chọn mà không dính lỗi tham chiếu hay rò trạng thái.</li>
  <li>Tôi chỉnh đúng cả 4 núm vặn cho họ bài tổ hợp/tổng (<code>i</code> so với <code>i + 1</code> so với <code>0 + used[]</code>, điều kiện ghi, <code>sort + break</code>, và bỏ anh em trùng cùng tầng <code>i &gt; start</code> hoặc chọn theo giá trị bằng mảng tần suất).</li>
  <li>Tôi cắt gọn cây tìm kiếm hàm mũ hàng chục tới hàng nghìn lần bằng 3 Set/bitmask O(1), điều kiện cần đếm chữ trước, đảo đầu hiếm, chọn biến ít lựa chọn nhất (MRV — Minimum Remaining Values), cận trên nhánh-và-cận và phá đối xứng xô.</li>
  <li>Tôi hiểu vì sao hàm kiểm bí mật trả lời sớm biến bài toán vét cạn thành cây quay lui có cắt nhánh cho kẻ xấu, và biết vá bằng <code>crypto.timingSafeEqual</code> kết hợp giới hạn số lần thử.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả bài lab</strong> (Phiên 1: Nhiệm vụ 1–2; Phiên 2: Nhiệm vụ 3–4 tới khi <code>lab8.test.mjs</code> xanh 12/12; Phiên 3: Nhiệm vụ 5–6):</p><ul><li>Chạy <code>node --test --test-reporter=spec lab8.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li>Chạy <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, bị chặn bởi <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>), in đủ 4 khối benchmark và thoát với mã 0.</li><li>Hoàn thiện toàn bộ các mục trong <code>khoi-dau/NOTES.md</code> (<code>## 8A</code>–<code>## 8D</code> và <code>## Benchmark 1</code>–<code>## Benchmark 4</code>) bằng lời giải thích của riêng bạn gắn với diff lỗi và số nút đo được.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22 trở lên và shell chuẩn POSIX (Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows). Không cần cài gói ngoài, không <code>npm install</code>, không cần mạng. Mọi tệp khởi đầu dùng ES module gốc (<code>.mjs</code>) cùng <code>node:test</code> và <code>node:crypto</code> có sẵn trong Node. Nếu bạn muốn viết lại bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> cú pháp xoá được kiểu; các bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ thư mục khởi đầu chỉ bằng một lệnh (bắt buộc dùng POSIX shell):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell không hỗ trợ heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 báo lỗi với <code>mkdir -p</code> — rồi chạy khối lệnh duy nhất dưới đây trong một thư mục làm việc trống để sinh đủ cả 6 tệp trong <code>khoi-dau/</code>:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab8.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 8: Backtracking)
// Run tests: node --test --test-reporter=spec lab8.test.mjs

// --- Task 1: Core Backtracking Template — Choose, Explore, Unchoose (Lessons 8.1 &amp; 8.4) ---

export function generateFlagSubsets(flags) {
  // TODO: guard against exponential blowup: throw RangeError if !Array.isArray(flags) || flags.length &gt; 20
  // Return all subsets (power set) of flags using the loop-from-start template (LC 78)
  // Remember: push a SNAPSHOT ([...path]) at every node, recurse with (i + 1), and path.pop() on unwind
  throw new Error('TODO: implement generateFlagSubsets');
}

export function assignRoleOrders(members) {
  // TODO: guard against factorial blowup: throw RangeError if !Array.isArray(members) || members.length &gt; 10
  // Return all permutations of distinct members (LC 46)
  // State has TWO pieces: path[] and used[] (Uint8Array or boolean[]) — unwind BOTH in reverse order
  // Record a snapshot [...path] only at leaves (path.length === members.length)
  throw new Error('TODO: implement assignRoleOrders');
}

export function findAllMenuPaths(dag, src, dst) {
  // TODO: dag[u] lists outgoing neighbor indices from node u in a DAG (LC 797)
  // Return all directed paths from src to dst as arrays of node indices (each path starts with src, ends with dst)
  // Choose neighbor -&gt; push -&gt; recurse -&gt; pop; record [...path] when current === dst
  throw new Error('TODO: implement findAllMenuPaths');
}

export function expandCodeVariants(template) {
  // TODO: Letter Case Permutation (LC 784)
  // Each index i is one level: digits have 1 choice (keep), ASCII letters a-z / A-Z have 2 choices (lowercase, then uppercase)
  // Return all variant strings
  throw new Error('TODO: implement expandCodeVariants');
}

export function sumSubsetXor(nums) {
  // TODO: Sum of All Subset XOR Totals (LC 1863)
  // Use the take/skip binary decision tree passing accumulated xorVal as a VALUE parameter:
  // dfs(i, xorVal) = dfs(i + 1, xorVal ^ nums[i]) + dfs(i + 1, xorVal), returning xorVal at leaf (i === nums.length)
  throw new Error('TODO: implement sumSubsetXor');
}

// --- Task 2: The Four Knobs — Combinations, Sum Targets, Dedup &amp; Cartesian Product (Lessons 8.2 &amp; 8.4) ---

export function pickLabTeams(n, k) {
  // TODO: return all k-element combinations chosen from 1..n in ascending order (LC 77)
  // Handle edge cases: if k === 0 return [[]]; if k &lt; 0 || k &gt; n return []
  // Apply Knob 3 upper bound: need = k - path.length; stop loop at maxStart = n - need + 1
  throw new Error('TODO: implement pickLabTeams');
}

export function buildReusablePackages(costs, budget) {
  // TODO: Combination Sum (LC 39) — positive distinct costs, each cost may be reused unlimited times
  // Do NOT mutate caller's costs array: copy and sort ascending first
  // Knob 1: recurse with i (reusable); Knob 2: record [...path] when remain === 0;
  // Knob 3: if (sorted[i] &gt; remain) break (NOT continue)
  throw new Error('TODO: implement buildReusablePackages');
}

export function buildPhysicalPackages(stockCosts, budget) {
  // TODO: Combination Sum II (LC 40) — positive stockCosts may contain duplicates, each physical kit used at most once
  // Do NOT mutate caller's stockCosts array: copy and sort ascending first
  // Apply all 4 knobs:
  // - Knob 1: recurse with i + 1
  // - Knob 2: record [...path] when remain === 0
  // - Knob 3: if (sorted[i] &gt; remain) break
  // - Knob 4: if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue (same-level dedup, NEVER i &gt; 0)
  throw new Error('TODO: implement buildPhysicalPackages');
}

export function buildTestMatrix(optionLists) {
  // TODO: Cartesian product across optionLists (LC 17 generalized for SWT301 test matrices)
  // Example: [['Chrome', 'Firefox'], ['macOS', 'Linux']] -&gt; [['Chrome','macOS'], ['Chrome','Linux'], ['Firefox','macOS'], ['Firefox','Linux']]
  // Edge case: if optionLists.length === 0 or any inner list is empty, return [] (NOT [[]])
  throw new Error('TODO: implement buildTestMatrix');
}

export function generateValidBrackets(pairs) {
  // TODO: Generate Parentheses (LC 22)
  // Return all balanced strings of length 2 * pairs using two counters:
  // add '(' only if open &lt; pairs; add ')' only if close &lt; open; never build an invalid prefix
  // Edge case: pairs === 0 returns ['']
  throw new Error('TODO: implement generateValidBrackets');
}

export function countUniqueShortcodes(tiles) {
  // TODO: Letter Tile Possibilities (LC 1079)
  // tiles is a string of uppercase letters (may repeat); count all non-empty distinct sequences
  // Choose-by-value: build a frequency count array of length 26; at each level iterate 0..25 with count &gt; 0,
  // decrement count, add 1 + dfs(), then increment count back
  throw new Error('TODO: implement countUniqueShortcodes');
}

// --- Task 3: Constraint Satisfaction &amp; Early Pruning — N-Queens, Word Search &amp; Exam Scheduler (Lessons 8.3 &amp; 8.4) ---

export function solveBeaconGrid(n) {
  // TODO: N-Queens (LC 51) — place n non-attacking IoT beacons on an n x n grid
  // Use 3 Sets for O(1) attack checks: cols (c), diag1 (r - c), diag2 (r + c)
  // Count every recursive call to bt(row) in nodesVisited (including root bt(0) and leaf bt(n))
  // Format each board as an array of n strings using 'Q' and '.'
  // Return { solutions, nodesVisited }
  throw new Error('TODO: implement solveBeaconGrid');
}

export function traceTrayCode(board, word) {
  // TODO: Word Search (LC 79) — 4-directional grid DFS, each cell used at most once per path
  // 1) Pre-search necessary condition: count letters on board; if any char in word lacks enough copies, return false immediately
  // 2) Rare-end heuristic: if last char of word is rarer on board than first char, search reversed word
  // 3) Mark cell in-place with '#' before recursing and ALWAYS restore original char on unwind (even on true!)
  throw new Error('TODO: implement traceTrayCode');
}

export function scheduleExams(subjects, conflicts, maxSlots) {
  // TODO: Graph Coloring CSP (Lesson 8.3 — exam scheduling)
  // subjects: array of unique subject codes; conflicts: array of [subjA, subjB] pairs that share students
  // maxSlots: integer &gt;= 1 (slots numbered 1..maxSlots)
  // Build conflict adjacency list; assign a slot 1..maxSlots to each subject so no two conflicting subjects share a slot
  // Order subjects by descending conflict degree (most constrained first) for faster pruning
  // Return { possible: true, assignment } (plain object { [subject]: slotNumber }) or { possible: false, assignment: null }
  throw new Error('TODO: implement scheduleExams');
}

export function maxInspectionValue(grid) {
  // TODO: Path with Maximum Gold (LC 1219)
  // grid[r][c] &gt;= 0; 0 means empty/blocked cell. Start from any cell &gt; 0, move 4-directionally without revisiting
  // Mark current cell 0 while exploring neighbors, then ALWAYS restore original value on unwind
  // Return maximum total value collected along any valid path (0 if no positive cells)
  throw new Error('TODO: implement maxInspectionValue');
}

// --- Task 4: Advanced Pruning — Upper Bounds, Bucket Symmetry Breaking &amp; Sudoku MRV (Lessons 8.3 &amp; 8.4) ---

export function maxUniqueTagSplit(str) {
  // TODO: Split a String Into the Max Number of Unique Substrings (LC 1593)
  // Keep a Set seen of chosen substrings and track best + nodesVisited (increment at start of each bt(start) call)
  // Branch-and-bound upper bound: if (seen.size + (str.length - start) &lt;= best) return;
  // Return { maxParts: best, nodesVisited }
  throw new Error('TODO: implement maxUniqueTagSplit');
}

export function canBalanceFourCrates(weights) {
  // TODO: Matchsticks to Square (LC 473) — partition weights into 4 buckets of equal sum
  // Quick pre-checks: weights.length &gt;= 4, total sum &gt; 0 and divisible by 4, max weight &lt;= side
  // Copy and sort weights DESCENDING (heaviest first)
  // Apply all 3 pruning cuts inside bt(idx):
  //   1) skip bucket k if buckets[k] + w &gt; side
  //   2) symmetry break: if (k &gt; 0 &amp;&amp; buckets[k] === buckets[k - 1]) continue
  //   3) empty-bucket break: after undo, if (buckets[k] === 0) break
  throw new Error('TODO: implement canBalanceFourCrates');
}

export function solveSudokuMRV(board) {
  // TODO: Sudoku Solver (LC 37) with 3 bitmask arrays (rows[9], cols[9], boxes[9]) + MRV heuristic
  // board is a 9x9 array of single-char strings ('1'..'9' or '.')
  // Do NOT mutate caller's board: work on a deep copy grid = board.map((r) =&gt; r.slice())
  // Track bitmasks where bit (d - 1) is 1 if digit d (1..9) is used in that row/col/box
  // Track nodesVisited (increment on every recursive bt() call, starting from 1 at root)
  // At each step, scan remaining empty cells and pick the one with FEWEST valid candidate bits (MRV)
  // If any empty cell has 0 candidates, backtrack immediately; if no empty cells left, return true
  // Return { solved, board: solved ? grid : null, nodesVisited }
  throw new Error('TODO: implement solveSudokuMRV');
}
EOF
cat &gt; khoi-dau/lab8.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateFlagSubsets,
  assignRoleOrders,
  findAllMenuPaths,
  expandCodeVariants,
  sumSubsetXor,
  pickLabTeams,
  buildReusablePackages,
  buildPhysicalPackages,
  buildTestMatrix,
  generateValidBrackets,
  countUniqueShortcodes,
  solveBeaconGrid,
  traceTrayCode,
  scheduleExams,
  maxInspectionValue,
  maxUniqueTagSplit,
  canBalanceFourCrates,
  solveSudokuMRV,
} from './lab8.mjs';

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

function canonOrdered2D(arr) {
  return arr
    .map((x) =&gt; x.slice())
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

// --- Task 1 tests ---

test('Task 1.1: generateFlagSubsets returns 2^n snapshots and guards n &gt; 20', () =&gt; {
  assert.deepEqual(canon2D(generateFlagSubsets([])), [[]]);
  const res = generateFlagSubsets(['dark', 'iot', 'ai']);
  assert.equal(res.length, 8);
  assert.deepEqual(
    canon2D(res),
    canon2D([
      [],
      ['dark'],
      ['iot'],
      ['ai'],
      ['dark', 'iot'],
      ['dark', 'ai'],
      ['iot', 'ai'],
      ['dark', 'iot', 'ai'],
    ])
  );
  // Ensure distinct snapshots, not shared references
  res[0].push('MUTATED');
  assert.equal(res[1].includes('MUTATED'), false);
  // Guard against exponential blowup
  assert.throws(() =&gt; generateFlagSubsets(Array.from({ length: 21 }, (_, i) =&gt; 'f' + i)), RangeError);
});

test('Task 1.2: assignRoleOrders returns n! permutations and guards n &gt; 10', () =&gt; {
  assert.deepEqual(assignRoleOrders([]), [[]]);
  const perms = assignRoleOrders(['An', 'Binh', 'Chi']);
  assert.equal(perms.length, 6);
  assert.deepEqual(
    canonOrdered2D(perms),
    canonOrdered2D([
      ['An', 'Binh', 'Chi'],
      ['An', 'Chi', 'Binh'],
      ['Binh', 'An', 'Chi'],
      ['Binh', 'Chi', 'An'],
      ['Chi', 'An', 'Binh'],
      ['Chi', 'Binh', 'An'],
    ])
  );
  assert.throws(() =&gt; assignRoleOrders(Array.from({ length: 11 }, (_, i) =&gt; 'm' + i)), RangeError);
});

test('Task 1.3: findAllMenuPaths, expandCodeVariants, and sumSubsetXor', () =&gt; {
  // DAG: 0 -&gt; 1, 2; 1 -&gt; 3; 2 -&gt; 3, 4; 3 -&gt; 4
  const dag = [[1, 2], [3], [3, 4], [4], []];
  assert.deepEqual(
    canonOrdered2D(findAllMenuPaths(dag, 0, 4)),
    canonOrdered2D([
      [0, 1, 3, 4],
      [0, 2, 3, 4],
      [0, 2, 4],
    ])
  );
  assert.deepEqual(findAllMenuPaths(dag, 3, 1), []);

  assert.deepEqual(
    expandCodeVariants('a1b2').sort(),
    ['A1B2', 'A1b2', 'a1B2', 'a1b2'].sort()
  );
  assert.deepEqual(expandCodeVariants('2026'), ['2026']);

  assert.equal(sumSubsetXor([1, 3]), 6);
  assert.equal(sumSubsetXor([5, 1, 6]), 28);
  assert.equal(sumSubsetXor([3, 4, 5, 6, 7, 8]), 480);
});

// --- Task 2 tests ---

test('Task 2.1: pickLabTeams and buildReusablePackages (Knobs 1-3)', () =&gt; {
  assert.deepEqual(pickLabTeams(4, 2), [
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ]);
  assert.deepEqual(pickLabTeams(5, 0), [[]]);
  assert.deepEqual(pickLabTeams(3, 5), []);

  const costs = [7, 3, 4];
  const combos = buildReusablePackages(costs, 10);
  assert.deepEqual(costs, [7, 3, 4], 'must not mutate input costs');
  assert.deepEqual(
    canon2D(combos),
    canon2D([
      [3, 3, 4],
      [3, 7],
    ])
  );
  assert.deepEqual(buildReusablePackages([5, 8], 3), []);
});

test('Task 2.2: buildPhysicalPackages handles duplicate stock without duplicate outputs (All 4 Knobs)', () =&gt; {
  const stock = [6, 2, 5, 2, 1, 7];
  const res = buildPhysicalPackages(stock, 8);
  assert.deepEqual(stock, [6, 2, 5, 2, 1, 7], 'must not mutate input stock');
  assert.deepEqual(
    canon2D(res),
    canon2D([
      [1, 2, 5],
      [1, 7],
      [2, 6],
    ])
  );
  // Critical case that breaks buggy i &gt; 0 dedup: duplicate 2s MUST be allowed when going deeper
  assert.deepEqual(
    canon2D(buildPhysicalPackages([2, 2, 3], 7)),
    canon2D([[2, 2, 3]])
  );
});

test('Task 2.3: buildTestMatrix, generateValidBrackets, and countUniqueShortcodes', () =&gt; {
  assert.deepEqual(buildTestMatrix([]), []);
  assert.deepEqual(buildTestMatrix([['Chrome'], []]), []);
  assert.deepEqual(
    buildTestMatrix([
      ['Chrome', 'Firefox'],
      ['macOS', 'Linux'],
      ['Admin'],
    ]),
    [
      ['Chrome', 'macOS', 'Admin'],
      ['Chrome', 'Linux', 'Admin'],
      ['Firefox', 'macOS', 'Admin'],
      ['Firefox', 'Linux', 'Admin'],
    ]
  );

  assert.deepEqual(generateValidBrackets(0), ['']);
  assert.deepEqual(
    generateValidBrackets(3).sort(),
    ['((()))', '(()())', '(())()', '()(())', '()()()'].sort()
  );
  assert.equal(generateValidBrackets(4).length, 14);

  assert.equal(countUniqueShortcodes('AAB'), 8);
  assert.equal(countUniqueShortcodes('AAABBC'), 188);
  assert.equal(countUniqueShortcodes('Z'), 1);
});

// --- Task 3 tests ---

test('Task 3.1: solveBeaconGrid produces valid N-Queens boards and pruned node counts', () =&gt; {
  const expectedCounts = [
    [1, 1],
    [2, 0],
    [3, 0],
    [4, 2],
    [5, 10],
    [6, 4],
  ];
  for (const [n, count] of expectedCounts) {
    const out = solveBeaconGrid(n);
    assert.equal(out.solutions.length, count, 'wrong solution count for n=' + n);
    for (const board of out.solutions) {
      assert.equal(board.length, n);
      const cols = new Set();
      const d1 = new Set();
      const d2 = new Set();
      for (let r = 0; r &lt; n; r++) {
        const c = board[r].indexOf('Q');
        assert.notEqual(c, -1);
        assert.equal(board[r].lastIndexOf('Q'), c);
        assert.equal(cols.has(c), false);
        assert.equal(d1.has(r - c), false);
        assert.equal(d2.has(r + c), false);
        cols.add(c);
        d1.add(r - c);
        d2.add(r + c);
      }
    }
  }
  const n4 = solveBeaconGrid(4);
  assert.equal(n4.nodesVisited, 17, 'n=4 with 3-Set pruning visits 17 nodes');
});

test('Task 3.2: traceTrayCode finds words, prunes impossible counts, and restores board', () =&gt; {
  const board = [
    ['L', 'A', 'B', 'X'],
    ['S', 'R', 'F', 'W'],
    ['T', 'E', 'L', 'O'],
  ];
  const snapshot = board.map((r) =&gt; r.slice());
  assert.equal(traceTrayCode(board, 'LABFLOW'), true);
  assert.deepEqual(board, snapshot, 'board must be fully restored after true');
  assert.equal(traceTrayCode(board, 'LABFLL'), false);
  assert.deepEqual(board, snapshot, 'board must be fully restored after false');
  // Necessary condition &amp; rare-end fast path on worst-case all-A grid
  const allA = Array.from({ length: 6 }, () =&gt; Array(6).fill('A'));
  assert.equal(traceTrayCode(allA, 'AAAAAAAAAAAAAAB'), false);
});

test('Task 3.3: scheduleExams (CSP) and maxInspectionValue (Grid DFS max)', () =&gt; {
  const subjects = ['CSD201', 'DBI202', 'PRJ301', 'SWP391', 'SDN302', 'MMA301', 'WDP301'];
  // Clique of size 3: CSD201-DBI202-PRJ301, plus chain/cross links
  const conflicts = [
    ['CSD201', 'DBI202'],
    ['DBI202', 'PRJ301'],
    ['CSD201', 'PRJ301'],
    ['PRJ301', 'SWP391'],
    ['SWP391', 'SDN302'],
    ['SWP391', 'MMA301'],
    ['SDN302', 'WDP301'],
    ['MMA301', 'WDP301'],
  ];
  const fail2 = scheduleExams(subjects, conflicts, 2);
  assert.equal(fail2.possible, false);
  assert.equal(fail2.assignment, null);

  const ok3 = scheduleExams(subjects, conflicts, 3);
  assert.equal(ok3.possible, true);
  for (const s of subjects) {
    assert.ok(ok3.assignment[s] &gt;= 1 &amp;&amp; ok3.assignment[s] &lt;= 3);
  }
  for (const [a, b] of conflicts) {
    assert.notEqual(ok3.assignment[a], ok3.assignment[b], 'conflict between ' + a + ' and ' + b);
  }

  const goldGrid = [
    [0, 6, 0],
    [5, 8, 7],
    [0, 9, 0],
  ];
  const goldCopy = goldGrid.map((r) =&gt; r.slice());
  assert.equal(maxInspectionValue(goldGrid), 24);
  assert.deepEqual(goldGrid, goldCopy, 'grid must be restored after DFS');
  assert.equal(
    maxInspectionValue([
      [1, 0, 7],
      [2, 0, 6],
      [3, 4, 5],
      [0, 3, 0],
      [9, 0, 20],
    ]),
    28
  );
  assert.equal(
    maxInspectionValue([
      [0, 0],
      [0, 0],
    ]),
    0
  );
});

// --- Task 4 tests ---

test('Task 4.1: maxUniqueTagSplit applies branch-and-bound upper bound', () =&gt; {
  assert.equal(maxUniqueTagSplit('ababccc').maxParts, 5);
  assert.equal(maxUniqueTagSplit('aa').maxParts, 1);
  assert.equal(maxUniqueTagSplit('aba').maxParts, 2);
  // 16 distinct chars: without bound = 65536 calls; with upper bound &lt;= 200 calls
  const fast = maxUniqueTagSplit('abcdefghijklmnop');
  assert.equal(fast.maxParts, 16);
  assert.ok(
    fast.nodesVisited &lt; 300,
    'expected upper-bound pruning (&lt; 300 nodes), got ' + fast.nodesVisited
  );
});

test('Task 4.2: canBalanceFourCrates uses sort desc + symmetry + empty-bucket cuts', () =&gt; {
  assert.equal(canBalanceFourCrates([1, 1, 2, 2, 2]), true);
  assert.equal(canBalanceFourCrates([3, 3, 3, 3, 4]), false);
  // 12 weights forming four crates of 12 (5+4+3)
  assert.equal(canBalanceFourCrates([3, 4, 5, 3, 4, 5, 3, 4, 5, 3, 4, 5]), true);
  // Impossible case (sum = 84, side = 21 odd, only two odd weights -&gt; impossible; blows up without pruning)
  assert.equal(
    canBalanceFourCrates([6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 2]),
    false
  );
  // Pre-check: single weight &gt; side
  assert.equal(canBalanceFourCrates([102, 2, 2, 2, 2, 2, 2, 2]), false);
});

test('Task 4.3: solveSudokuMRV solves classic puzzle with bitmasks + MRV and preserves input', () =&gt; {
  const puzzle = [
    ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
    ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
    ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
    ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
    ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
    ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
    ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
    ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
    ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
  ];
  const orig = puzzle.map((r) =&gt; r.slice());
  const out = solveSudokuMRV(puzzle);
  assert.deepEqual(puzzle, orig, 'must not mutate caller board');
  assert.equal(out.solved, true);
  assert.ok(
    out.nodesVisited &lt; 200,
    'MRV should solve this puzzle with minimal guessing (&lt; 200 nodes), got ' + out.nodesVisited
  );
  // Verify every row, col, and 3x3 box contains 1..9
  const digits = '123456789';
  for (let i = 0; i &lt; 9; i++) {
    assert.equal(out.board[i].slice().sort().join(''), digits);
    assert.equal(
      out.board
        .map((r) =&gt; r[i])
        .sort()
        .join(''),
      digits
    );
  }
  for (let br = 0; br &lt; 9; br += 3) {
    for (let bc = 0; bc &lt; 9; bc += 3) {
      const box = [];
      for (let r = br; r &lt; br + 3; r++) {
        for (let c = bc; c &lt; bc + 3; c++) box.push(out.board[r][c]);
      }
      assert.equal(box.sort().join(''), digits);
    }
  }
  // Check clues preserved
  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      if (orig[r][c] !== '.') assert.equal(out.board[r][c], orig[r][c]);
    }
  }
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 buggy production modules for Task 5 (Incident Lab)
// Run: node --test --test-reporter=spec incident.test.mjs
// Diagnose each failure from test diffs, patch the bugs here, and log root causes in NOTES.md.

// Incident 8A: LabFlow feature-bundle generator and role-order assigner
export function collectFeatureBundlesBuggy(features) {
  const res = [];
  const path = [];
  function bt(start) {
    res.push(path);
    for (let i = start; i &lt; features.length; i++) {
      path.push(features[i]);
      bt(i + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function listRoleAssignmentsBuggy(roles) {
  const res = [];
  const path = [];
  const used = new Uint8Array(roles.length);
  function bt() {
    if (path.length === roles.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i &lt; roles.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      path.push(roles[i]);
      bt();
      path.pop();
    }
  }
  bt();
  return res;
}

// Incident 8B: LabFlow physical equipment package planner (each kit used once, stock may contain duplicates)
export function planKitCombosBuggy(stock, budget) {
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; stock.length; i++) {
      if (i &gt; 0 &amp;&amp; stock[i] === stock[i - 1]) continue;
      if (stock[i] &gt; remain) break;
      path.push(stock[i]);
      bt(i + 1, remain - stock[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

// Incident 8C: Sensor tray code scanner and N-Queens beacon counter
export function scanBoardRouteBuggy(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () =&gt; new Uint8Array(cols));
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c, idx) {
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    visited[r][c] = 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &lt; 0 || nr &gt;= rows || nc &lt; 0 || nc &gt;= cols) continue;
      if (visited[nr][nc]) continue;
      if (dfs(nr, nc, idx + 1)) return true;
    }
    return false;
  }

  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function countSafeQueensBuggy(n) {
  const cols = new Set();
  const diag1 = new Set();
  const diag2 = new Set();
  let count = 0;

  function bt(r) {
    if (r === n) {
      count++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      cols.add(c);
      diag1.add(r - c);
      diag2.add(r + c);
      bt(r + 1);
      cols.delete(c);
      diag1.delete(r - c);
    }
  }
  bt(0);
  return count;
}

// Incident 8D: LabFlow smart-door 6-digit OTP verifier
export function verifyLabOtpBuggy(expectedOtp, providedOtp) {
  if (typeof expectedOtp !== 'string' || typeof providedOtp !== 'string') {
    return { ok: false, matchedPrefix: 0 };
  }
  let matched = 0;
  const minLen = Math.min(expectedOtp.length, providedOtp.length);
  for (let i = 0; i &lt; minLen; i++) {
    if (expectedOtp[i] !== providedOtp[i]) {
      return { ok: false, matchedPrefix: matched };
    }
    matched++;
  }
  if (expectedOtp.length !== providedOtp.length) {
    return { ok: false, matchedPrefix: matched };
  }
  return { ok: true, matchedPrefix: matched };
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectFeatureBundlesBuggy,
  listRoleAssignmentsBuggy,
  planKitCombosBuggy,
  scanBoardRouteBuggy,
  countSafeQueensBuggy,
  verifyLabOtpBuggy,
} from './incident-buggy.mjs';

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0)))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

test('Incident 8A: feature bundles return empty arrays and role orders return only 1 item', () =&gt; {
  const bundles = collectFeatureBundlesBuggy(['auth', 'iot', 'ai']);
  assert.equal(bundles.length, 8);
  assert.deepEqual(
    canon2D(bundles),
    canon2D([
      [],
      ['auth'],
      ['iot'],
      ['ai'],
      ['auth', 'iot'],
      ['auth', 'ai'],
      ['iot', 'ai'],
      ['auth', 'iot', 'ai'],
    ])
  );

  const orders = listRoleAssignmentsBuggy(['lead', 'dev', 'qa']);
  assert.equal(orders.length, 6);
  const unique = new Set(orders.map((o) =&gt; o.join(',')));
  assert.equal(unique.size, 6);
});

test('Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock', () =&gt; {
  const stock = [4, 2, 5, 2, 3];
  const combos = planKitCombosBuggy(stock, 7);
  assert.deepEqual(stock, [4, 2, 5, 2, 3], 'input stock should not be mutated');
  assert.deepEqual(
    canon2D(combos),
    canon2D([
      [2, 2, 3],
      [2, 5],
      [3, 4],
    ])
  );
});

test('Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0', () =&gt; {
  // Starting at (0,0) 'A' -&gt; (0,1) 'B' -&gt; (0,2) 'C' -&gt; (1,2) 'E' -&gt; (1,3) 'S' -&gt; dead end
  // Real path goes (0,0) -&gt; (0,1) -&gt; (0,2) -&gt; (1,2) -&gt; (2,2) -&gt; (2,1) -&gt; (2,0) -&gt; (1,0) -&gt; (1,1) -&gt; (1,3)?
  // Specifically: word 'ABCESEEEFS' requires revisiting cells touched by earlier failed branches
  const board = [
    ['A', 'B', 'C', 'E'],
    ['S', 'F', 'E', 'S'],
    ['A', 'D', 'E', 'E'],
  ];
  assert.equal(scanBoardRouteBuggy(board, 'ABCESEEEFS'), true);

  assert.equal(countSafeQueensBuggy(5), 10);
  assert.equal(countSafeQueensBuggy(6), 4);
});

test('Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack', () =&gt; {
  const secret = '739184';
  const bad = verifyLabOtpBuggy(secret, '730000');
  assert.equal(bad.ok, false);
  // Secure verifier MUST NOT expose matchedPrefix (no early-exit oracle)
  assert.equal(
    'matchedPrefix' in bad,
    false,
    'verifier must not leak matchedPrefix count'
  );
  // Attacker trying prefix pruning must get zero signal from failed guesses
  const good = verifyLabOtpBuggy(secret, '739184');
  assert.deepEqual(good, { ok: true });
  // Different-length inputs must also return { ok: false } without throwing
  assert.deepEqual(verifyLabOtpBuggy(secret, '739'), { ok: false });
  assert.deepEqual(verifyLabOtpBuggy(secret, '7391840'), { ok: false });
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential testing (200 seeded trials) + 4 Real Performance Benchmarks (Task 6)
// Complete the TODOs below, then run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  generateFlagSubsets,
  sumSubsetXor,
  buildPhysicalPackages,
  solveBeaconGrid,
  traceTrayCode,
  maxUniqueTagSplit,
  canBalanceFourCrates,
  solveSudokuMRV,
} from './lab8.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; a - b))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

// --- TODO 6.1: Write two brute-force referees for differential testing ---

function refSubsetsBitmask(nums) {
  // TODO: enumerate all 2^n subsets using bitmask 0..(1 &lt;&lt; n) - 1 (Lesson 1.4 &amp; 8.1)
  // For each mask, collect nums[i] where (mask &amp; (1 &lt;&lt; i)) !== 0
  throw new Error('TODO: implement refSubsetsBitmask');
}

function refComboSumIIBrute(arr, budget) {
  // TODO: brute-force Combination Sum II referee for small n &lt;= 10:
  // Enumerate all 2^n subsets via bitmask; keep those with sum === budget,
  // sort each subset ascending, and deduplicate with a Set of JSON/joined keys
  throw new Error('TODO: implement refComboSumIIBrute');
}

// Built-in referees for sumSubsetXor (O(n) bit-OR formula from Lesson 8.4) and canBalanceFourCrates (4^n brute force)
function refXorFormula(nums) {
  if (nums.length === 0) return 0;
  let orAll = 0;
  for (const x of nums) orAll |= x;
  return orAll * (1 &lt;&lt; (nums.length - 1));
}

function refFourCratesBrute(weights) {
  if (weights.length &lt; 4) return false;
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum &lt;= 0 || sum % 4 !== 0) return false;
  const side = sum / 4;
  const buckets = [0, 0, 0, 0];
  function bt(idx) {
    if (idx === weights.length) {
      return buckets[0] === side &amp;&amp; buckets[1] === side &amp;&amp; buckets[2] === side &amp;&amp; buckets[3] === side;
    }
    const w = weights[idx];
    for (let k = 0; k &lt; 4; k++) {
      if (buckets[k] + w &gt; side) continue;
      buckets[k] += w;
      if (bt(idx + 1)) return true;
      buckets[k] -= w;
    }
    return false;
  }
  return bt(0);
}

// --- TODO 6.2: Add at least 1 custom edge case of your own ---

const CUSTOM_EDGE_CASES = [
  {
    name: 'all-identical-stock-exact-budget',
    run() {
      assert.deepEqual(
        canon2D(buildPhysicalPackages([3, 3, 3, 3], 6)),
        [[3, 3]]
      );
    },
  },
  // TODO: add at least 1 more custom edge case object { name, run() { ... } }
];

// --- Run 200 seeded differential trials ---

const rng = makeRng(20260808);
let passed = 0;

// 1) 50 trials: generateFlagSubsets vs refSubsetsBitmask
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 8);
  const nums = Array.from({ length: n }, (_, i) =&gt; i * 3 + 1);
  assert.deepEqual(canon2D(generateFlagSubsets(nums)), canon2D(refSubsetsBitmask(nums)));
  passed++;
}

// 2) 50 trials: sumSubsetXor vs O(n) bit-OR formula
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 11);
  const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 64));
  assert.equal(sumSubsetXor(nums), refXorFormula(nums));
  passed++;
}

// 3) 50 trials: buildPhysicalPackages vs refComboSumIIBrute (with duplicates!)
for (let t = 0; t &lt; 50; t++) {
  const n = 2 + Math.floor(rng() * 8);
  const stock = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  const budget = 3 + Math.floor(rng() * 14);
  assert.deepEqual(
    canon2D(buildPhysicalPackages(stock, budget)),
    canon2D(refComboSumIIBrute(stock, budget))
  );
  passed++;
}

// 4) 50 trials: canBalanceFourCrates vs 4^n brute force (small n &lt;= 8)
for (let t = 0; t &lt; 50; t++) {
  const n = 4 + Math.floor(rng() * 5);
  const weights = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  assert.equal(canBalanceFourCrates(weights), refFourCratesBrute(weights));
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 1 custom edge case in CUSTOM_EDGE_CASES (need &gt;= 2 total)'
);
for (const tc of CUSTOM_EDGE_CASES) tc.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Combination Sum — Unsorted vs Sort+Continue vs Sort+Break (Lesson 8.2) ---

function comboSumUnsorted(cands, target) {
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    if (remain &lt; 0) return;
    for (let i = start; i &lt; cands.length; i++) {
      checks++;
      bt(i, remain - cands[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortContinue(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) continue;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortBreak(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) break;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

console.log('&#92;n--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---');
const b1Cands = Array.from({ length: 28 }, (_, i) =&gt; 30 - i);
for (const target of [30, 42, 54]) {
  let t0 = performance.now();
  const rA = comboSumUnsorted(b1Cands, target);
  const msA = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rB = comboSumSortContinue(b1Cands, target);
  const msB = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rC = comboSumSortBreak(b1Cands, target);
  const msC = (performance.now() - t0).toFixed(2);

  assert.equal(rA.sols, rB.sols);
  assert.equal(rB.sols, rC.sols);
  console.log(
    'target=' + target + ' sols=' + rC.sols +
    ' | A(unsorted) calls=' + rA.calls + ' checks=' + rA.checks + ' (' + msA + 'ms)' +
    ' | B(sort+cont) calls=' + rB.calls + ' checks=' + rB.checks + ' (' + msB + 'ms)' +
    ' | C(sort+break) calls=' + rC.calls + ' checks=' + rC.checks + ' (' + msC + 'ms)'
  );
}

// --- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set Pruning vs 3-Bitmask Pruning (Lesson 8.3) ---

function nQueensPermLeaf(n) {
  let nodes = 0;
  let sols = 0;
  const cols = new Int32Array(n);
  const used = new Uint8Array(n);
  function bt(r) {
    nodes++;
    if (r === n) {
      for (let i = 0; i &lt; n; i++) {
        for (let j = i + 1; j &lt; n; j++) {
          if (Math.abs(cols[i] - cols[j]) === j - i) return;
        }
      }
      sols++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (used[c]) continue;
      used[c] = 1;
      cols[r] = c;
      bt(r + 1);
      used[c] = 0;
    }
  }
  bt(0);
  return { sols, nodes };
}

function nQueensBitmask(n) {
  let nodes = 0;
  let sols = 0;
  const all = (1 &lt;&lt; n) - 1;
  function bt(r, colMask, d1Mask, d2Mask) {
    nodes++;
    if (r === n) { sols++; return; }
    let avail = all &amp; ~(colMask | d1Mask | d2Mask);
    while (avail !== 0) {
      const bit = avail &amp; -avail;
      avail -= bit;
      bt(r + 1, colMask | bit, (d1Mask | bit) &lt;&lt; 1, (d2Mask | bit) &gt;&gt;&gt; 1);
    }
  }
  bt(0, 0, 0, 0);
  return { sols, nodes };
}

function permLeafFormula(n) {
  let total = 1;
  let term = 1;
  for (let k = 0; k &lt; n; k++) {
    term *= n - k;
    total += term;
  }
  return total;
}

console.log('&#92;n--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---');
for (const n of [6, 8, 10, 12]) {
  let leafText = '(formula: nodes=' + permLeafFormula(n) + ')';
  if (n &lt;= 8) {
    const tL = performance.now();
    const rL = nQueensPermLeaf(n);
    leafText = 'nodes=' + rL.nodes + ' (' + (performance.now() - tL).toFixed(2) + 'ms)';
  }
  const tS = performance.now();
  const rS = solveBeaconGrid(n);
  const msS = (performance.now() - tS).toFixed(2);

  const tM = performance.now();
  const rM = nQueensBitmask(n);
  const msM = (performance.now() - tM).toFixed(2);

  assert.equal(rS.solutions.length, rM.sols);
  assert.equal(rS.nodesVisited, rM.nodes);
  console.log(
    'n=' + n + ' sols=' + rM.sols +
    ' | perm-leaf: ' + leafText +
    ' | 3-Set: nodes=' + rS.nodesVisited + ' (' + msS + 'ms)' +
    ' | 3-Bitmask: nodes=' + rM.nodes + ' (' + msM + 'ms)'
  );
}

// --- Benchmark 3: Word Search — Naive vs Rare-End Reversal vs Char-Count Pre-check (Lesson 8.3) ---

function wordSearchNaiveCount(board, word) {
  const R = board.length;
  const C = board[0].length;
  let calls = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function dfs(r, c, idx) {
    calls++;
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    const tmp = board[r][c];
    board[r][c] = '#';
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; board[nr][nc] !== '#') {
        if (dfs(nr, nc, idx + 1)) {
          board[r][c] = tmp;
          return true;
        }
      }
    }
    board[r][c] = tmp;
    return false;
  }
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (dfs(r, c, 0)) return { found: true, calls };
    }
  }
  return { found: false, calls };
}

console.log('&#92;n--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---');
const gridA = Array.from({ length: 6 }, () =&gt; Array(6).fill('A'));
const hardWord = 'AAAAAAAAAAAAB';
const tN = performance.now();
const rN = wordSearchNaiveCount(gridA, hardWord);
const msN = (performance.now() - tN).toFixed(2);

const revWord = hardWord.split('').reverse().join('');
const tR = performance.now();
const rR = wordSearchNaiveCount(gridA, revWord);
const msR = (performance.now() - tR).toFixed(2);

const tP = performance.now();
const foundPre = traceTrayCode(gridA, hardWord);
const msP = (performance.now() - tP).toFixed(2);

assert.equal(rN.found, false);
assert.equal(rR.found, false);
assert.equal(foundPre, false);
console.log(
  'naive: calls=' + rN.calls + ' (' + msN + 'ms)' +
  ' | rare-end-reversed: calls=' + rR.calls + ' (' + msR + 'ms)' +
  ' | traceTrayCode(count pre-check): found=' + foundPre + ' (' + msP + 'ms)'
);

// --- Benchmark 4: Sudoku Row-Major vs MRV &amp; Unique-Tag Split No-Bound vs Upper-Bound (Lessons 8.3 &amp; 8.4) ---

function solveSudokuRowMajor(board) {
  const g = board.map((r) =&gt; r.slice());
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];
  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      if (g[r][c] === '.') {
        empties.push([r, c]);
      } else {
        const bit = 1 &lt;&lt; (g[r][c].charCodeAt(0) - 49);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
      }
    }
  }
  let nodes = 0;
  function bt(idx) {
    nodes++;
    if (idx === empties.length) return true;
    const [r, c] = empties[idx];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = rows[r] | cols[c] | boxes[b];
    for (let d = 0; d &lt; 9; d++) {
      const bit = 1 &lt;&lt; d;
      if (used &amp; bit) continue;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      g[r][c] = String.fromCharCode(49 + d);
      if (bt(idx + 1)) return true;
      rows[r] ^= bit;
      cols[c] ^= bit;
      boxes[b] ^= bit;
      g[r][c] = '.';
    }
    return false;
  }
  return { solved: bt(0), nodes };
}

function uniqueSplitNoBound(str) {
  const seen = new Set();
  let best = 0;
  let nodes = 0;
  function bt(start) {
    nodes++;
    if (start === str.length) {
      if (seen.size &gt; best) best = seen.size;
      return;
    }
    for (let end = start + 1; end &lt;= str.length; end++) {
      const sub = str.slice(start, end);
      if (seen.has(sub)) continue;
      seen.add(sub);
      bt(end);
      seen.delete(sub);
    }
  }
  bt(0);
  return { maxParts: best, nodes };
}

console.log('&#92;n--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---');
const classicSudoku = [
  ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
  ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
  ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
  ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
  ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
  ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
  ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
  ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
  ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
];
const tSR = performance.now();
const sRow = solveSudokuRowMajor(classicSudoku);
const msSR = (performance.now() - tSR).toFixed(2);
const tSM = performance.now();
const sMrv = solveSudokuMRV(classicSudoku);
const msSM = (performance.now() - tSM).toFixed(2);
console.log(
  'Sudoku classic | row-major: nodes=' + sRow.nodes + ' (' + msSR + 'ms)' +
  ' | MRV-bitmask: nodes=' + sMrv.nodesVisited + ' (' + msSM + 'ms)'
);

const tUB0 = performance.now();
const uNo = uniqueSplitNoBound('abcdefghijklmnop');
const msUB0 = (performance.now() - tUB0).toFixed(2);
const tUB1 = performance.now();
const uYes = maxUniqueTagSplit('abcdefghijklmnop');
const msUB1 = (performance.now() - tUB1).toFixed(2);
assert.equal(uNo.maxParts, uYes.maxParts);
console.log(
  'UniqueSplit(16 chars) | no-bound: nodes=' + uNo.nodes + ' (' + msUB0 + 'ms)' +
  ' | upper-bound: nodes=' + uYes.nodesVisited + ' (' + msUB1 + 'ms)'
);
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 8 Engineering Notes (Chapter 8 — Backtracking)

Complete every section below in 1-2 concrete sentences using your own test diffs and benchmark numbers.

## 8A
- Root cause: TODO
- Fix: TODO

## 8B
- Root cause: TODO
- Fix: TODO

## 8C
- Root cause: TODO
- Fix: TODO

## 8D
- Root cause: TODO
- Fix: TODO

## Benchmark 1
- Why did &#96;sort + break&#96; cut loop checks sharply vs &#96;sort + continue&#96;, while &#96;unsorted&#96; had similar wall time on small budgets? TODO

## Benchmark 2
- How did 3-Set pruning change node count vs perm-at-leaf, and why did 3-Bitmask visit the exact same number of nodes yet run faster? TODO

## Benchmark 3
- Why did rare-end reversal drop calls to 36 while character-count pre-checking returned before DFS even started? TODO

## Benchmark 4
- Why did MRV shrink Sudoku search nodes and why did &#96;seen.size + (n - start) &lt;= best&#96; stop almost every branch on &#96;'abcdefghijklmnop'&#96;? TODO
EOF</code></pre>
<p>Kiểm tra cây thư mục vừa dựng và chạy thử bộ test khởi đầu (cả 12 test trong <code>lab8.test.mjs</code> sẽ báo lỗi <code>TODO</code> trước khi bạn bắt đầu viết code):</p>
<pre><code class="language-bash">ls -la khoi-dau
cd khoi-dau
node --test --test-reporter=spec lab8.test.mjs</code></pre>

<h3>🛠 Các nhiệm vụ</h3>
<p>Trước khi viết từng hàm bên dưới, hãy tự trả lời nhanh 4 câu hỏi của <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Bài 8.1</a> — toàn bộ 18 hàm của lab đều đi theo đúng một dòng chảy này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Đường đi</span><span class="lz-t">Gọi tên trạng thái chung</span><span class="lz-d">Liệt kê đủ mọi mảnh trạng thái bị sửa (<code>path</code>, <code>used[]</code>, Set/bitmask, dấu ô lưới, tổng các xô) — hoặc truyền tham số giá trị nếu không cần mảng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Lựa chọn</span><span class="lz-t">Chọn vòng lặp &amp; nhát cắt</span><span class="lz-d">Duyệt <code>start..n-1</code>, <code>0..n-1</code>, 4 hướng lưới hay bit ứng viên MRV; đặt phép kiểm O(1) và khử trùng <code>i &gt; start</code> TRƯỚC khi đẩy vào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Ghi đáp án</span><span class="lz-t">Chụp bản sao khi đạt đích</span><span class="lz-d">Ghi <code>[...path]</code> ở mọi nút, ở lá, hoặc khi chạm đích (tuyệt đối không đẩy <code>path</code> trần); trả <code>true</code> sớm với bài hỏi "có tồn tại không?".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Bỏ chọn</span><span class="lz-t">Hoàn tác theo chiều ngược</span><span class="lz-d">Gỡ sạch mọi thay đổi ngay sau lời gọi đệ quy theo đúng thứ tự ngược để các nhánh anh em thấy trạng thái sạch nguyên.</span></div>
</div>

<h4>Nhiệm vụ 1 — Khuôn quay lui gốc: tập con, hoán vị, đường đi DAG &amp; tham số giá trị</h4>
<p><strong>Việc phải làm:</strong> Cài đặt 5 hàm <code>generateFlagSubsets</code> (LC 78), <code>assignRoleOrders</code> (LC 46), <code>findAllMenuPaths</code> (LC 797), <code>expandCodeVariants</code> (LC 784) và <code>sumSubsetXor</code> (LC 1863) trong <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Bài 8.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Bài 8.4 (đề #1–#2)</a>. Chú ý chốt bảo vệ ở đầu hàm: <code>generateFlagSubsets</code> ném <code>RangeError</code> khi <code>flags.length &gt; 20</code> và <code>assignRoleOrders</code> ném <code>RangeError</code> khi <code>members.length &gt; 10</code> — áp đúng trần <code>2^n</code> và <code>n!</code> đã đo ở Bài 8.1 (giống <code>testDesign.ts</code> chặn trần bảng quyết định trên <code>cuongthai.com</code>). Trong khi đó, <code>sumSubsetXor</code> dùng cây lấy/bỏ kèm tham số giá trị (value parameter) <code>xorVal</code> nên mỗi khung đệ quy có bản riêng, không lo quên hoàn tác.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 1" lab8.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn: macOS arm64, Node v26.8.1 — cột mili-giây trong ngoặc và <code>duration_ms</code> trên máy bạn sẽ khác):</p>
<div class="out">✔ Task 1.1: generateFlagSubsets returns 2^n snapshots and guards n &gt; 20 (8.796583ms)
✔ Task 1.2: assignRoleOrders returns n! permutations and guards n &gt; 10 (0.194ms)
✔ Task 1.3: findAllMenuPaths, expandCodeVariants, and sumSubsetXor (0.183833ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.033291</div>
<p><strong>Đạt khi:</strong> <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>; sửa <code>res[0]</code> không làm đổi <code>res[1]</code>; và truyền quá trần <code>n &gt; 20</code> / <code>n &gt; 10</code> ném đúng <code>RangeError</code>.</p>

<h4>Nhiệm vụ 2 — Bốn núm vặn: tổ hợp, tổng mục tiêu, khử trùng cùng tầng &amp; tích Đề-các</h4>
<p><strong>Việc phải làm:</strong> Cài đặt 6 hàm <code>pickLabTeams</code> (LC 77), <code>buildReusablePackages</code> (LC 39), <code>buildPhysicalPackages</code> (LC 40), <code>buildTestMatrix</code> (LC 17 tổng quát), <code>generateValidBrackets</code> (LC 22) và <code>countUniqueShortcodes</code> (LC 1079) trong <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn bộ bốn núm vặn của <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Bài 8.2</a> cùng kỹ thuật chọn theo giá trị (choose by value) của <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Bài 8.4 (đề #4)</a>. Giữ chặt bốn chi tiết hay mất điểm: (1) sao chép mảng trước khi sort để không làm biến dạng đầu vào của người gọi; (2) <code>pickLabTeams</code> chặn đuôi vòng lặp ở <code>n - (k - path.length) + 1</code>; (3) <code>buildPhysicalPackages</code> dùng <code>i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]</code> (tuyệt đối KHÔNG dùng <code>i &gt; 0</code>) để hai bộ thiết bị giống nhau như <code>[2, 2, 3]</code> vẫn dùng được khi đi sâu xuống; và (4) <code>buildTestMatrix([])</code> hoặc có danh sách con rỗng phải trả <code>[]</code> chứ không phải <code>[[]]</code>.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 2" lab8.test.mjs</code></pre>
<p>Output mong đợi (máy soạn: macOS arm64, Node v26.8.1 — thời gian mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ Task 2.1: pickLabTeams and buildReusablePackages (Knobs 1-3) (8.69875ms)
✔ Task 2.2: buildPhysicalPackages handles duplicate stock without duplicate outputs (All 4 Knobs) (0.146167ms)
✔ Task 2.3: buildTestMatrix, generateValidBrackets, and countUniqueShortcodes (0.321375ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.11875</div>
<p><strong>Đạt khi:</strong> <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>; các mảng đầu vào không bị sửa đổi; <code>buildPhysicalPackages([2, 2, 3], 7)</code> trả về <code>[[2, 2, 3]]</code>; và <code>countUniqueShortcodes('AAABBC')</code> trả về <code>188</code>.</p>

<h4>Nhiệm vụ 3 — Thoả ràng buộc &amp; cắt nhánh sớm: N-Queens, Word Search &amp; xếp lịch thi</h4>
<p><strong>Việc phải làm:</strong> Cài đặt 4 hàm <code>solveBeaconGrid</code> (LC 51), <code>traceTrayCode</code> (LC 79), <code>scheduleExams</code> (tô màu đồ thị xếp lịch thi FPTU) và <code>maxInspectionValue</code> (LC 1219) trong <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">Bài 8.3</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Bài 8.4 (đề #6)</a>. Mỗi hàm rèn một cơ bắp cắt nhánh khác nhau: kiểm tấn công O(1) bằng 3 Set (<code>cols</code>, <code>r - c</code>, <code>r + c</code>) trong <code>solveBeaconGrid</code> (kiểm chứng <code>n = 4</code> đi qua đúng 17 nút); điều kiện cần đếm tần suất chữ O(R*C + L) + đảo đầu hiếm + hoàn tác ô tại chỗ trong <code>traceTrayCode</code> (qua ngọt cả ca sát thủ lưới 6×6 toàn chữ <code>'A'</code>); sắp môn nhiều xung đột lên trước trong <code>scheduleExams</code> để phát hiện sớm tam giác xung đột ở 2 ca thi và xếp sạch không trùng ở 3 ca cho 7 môn FPTU; và DFS lưới lấy tổng lớn nhất kèm trả lại giá trị gốc trong <code>maxInspectionValue</code>.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 3" lab8.test.mjs</code></pre>
<p>Output mong đợi (máy soạn: macOS arm64, Node v26.8.1 — thời gian mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ Task 3.1: solveBeaconGrid produces valid N-Queens boards and pruned node counts (0.99825ms)
✔ Task 3.2: traceTrayCode finds words, prunes impossible counts, and restores board (0.579625ms)
✔ Task 3.3: scheduleExams (CSP) and maxInspectionValue (Grid DFS max) (0.4255ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.635708</div>
<p><strong>Đạt khi:</strong> <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>; <code>solveBeaconGrid(4).nodesVisited === 17</code>; cả <code>traceTrayCode</code> lẫn <code>maxInspectionValue</code> giữ nguyên lưới gốc sau mọi lần gọi; và <code>scheduleExams</code> từ chối 2 ca, xếp hợp lệ với 3 ca.</p>

<h4>Nhiệm vụ 4 — Cắt nhánh sâu: cận trên, phá đối xứng xô &amp; Sudoku MRV</h4>
<p><strong>Việc phải làm:</strong> Cài đặt 3 hàm <code>maxUniqueTagSplit</code> (LC 1593), <code>canBalanceFourCrates</code> (LC 473) và <code>solveSudokuMRV</code> (LC 37) trong <code>khoi-dau/lab8.mjs</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện ba kỹ thuật cắt nhánh mạnh nhất của <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">Bài 8.3</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-4-luyen">Bài 8.4 (đề #5 &amp; #7)</a>. Ở <code>maxUniqueTagSplit</code>, cận trên nhánh-và-cận (branch and bound) <code>seen.size + (str.length - start) &lt;= best</code> cắt gần như toàn bộ cây ngay khi chạm kỷ lục cao. Ở <code>canBalanceFourCrates</code>, sort khối lượng giảm dần + bỏ xô có tổng bằng xô ngay trước (<code>buckets[k] === buckets[k - 1]</code>) + dừng vòng lặp khi một xô rỗng thất bại sau hoàn tác (<code>buckets[k] === 0</code>) dập tắt vụ nổ <code>4^15</code> chỉ trong chưa tới 1 mili-giây. Ở <code>solveSudokuMRV</code>, ba mảng bitmask 9 bit (<code>rows</code>, <code>cols</code>, <code>boxes</code>) kết hợp chọn ô ít lựa chọn nhất (MRV — Minimum Remaining Values) giải đề kinh điển 51 ô trống chỉ trong 52 nút thay vì hơn bốn nghìn nút.</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec --test-name-pattern="Task 4" lab8.test.mjs
node --test --test-reporter=spec lab8.test.mjs</code></pre>
<p>Output mong đợi của Nhiệm vụ 4 (máy soạn: macOS arm64, Node v26.8.1 — thời gian mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ Task 4.1: maxUniqueTagSplit applies branch-and-bound upper bound (0.622916ms)
✔ Task 4.2: canBalanceFourCrates uses sort desc + symmetry + empty-bucket cuts (0.437375ms)
✔ Task 4.3: solveSudokuMRV solves classic puzzle with bitmasks + MRV and preserves input (0.745125ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.175</div>
<p><strong>Đạt khi:</strong> Nhiệm vụ 4 báo <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code> (với <code>maxUniqueTagSplit('abcdefghijklmnop').nodesVisited &lt; 300</code> và <code>solveSudokuMRV</code> giải dưới 200 nút mà không sửa bảng của người gọi), và toàn bộ <code>lab8.test.mjs</code> xanh <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Nhiệm vụ 5 — Bắt lỗi sự cố thật: tái hiện, chẩn đoán &amp; vá 4 lỗi Chương 8</h4>
<p><strong>Việc phải làm:</strong> Trước tiên chạy <code>incident.test.mjs</code> trên tệp <code>khoi-dau/incident-buggy.mjs</code> nguyên bản để thấy cả 4 sự cố (8A–8D) nổ lỗi. Đọc kỹ từng đoạn diff của assertion, tìm nguyên nhân trong <code>incident-buggy.mjs</code>, vá đủ cả 4 mô-đun, chạy lại tới khi xanh 4/4, rồi ghi ngắn gọn nguyên nhân gốc và cách vá vào <code>khoi-dau/NOTES.md</code> (các mục <code>## 8A</code>–<code>## 8D</code>).</p>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm Node.js hay khi phỏng vấn trực tiếp, sửa mã quay lui hỏng khó hơn viết mới vì code biên dịch xanh và chạy êm — chỉ âm thầm trả toàn mảng rỗng, đánh rơi đáp án hợp lệ, bỏ sót đường đi trên lưới hoặc để lộ tín hiệu bảo mật. Sự cố 8D áp dụng thẳng góc kẻ xấu của <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-3-cat-nhanh">Bài 8.3</a> và mô phỏng đúng <code>verifyOtp</code> / <code>constantTimeEqual</code> trong <code>src/services/otp.service.ts</code> và <code>src/utils/crypto.ts</code> của <code>cuongthai.com</code>.</p>
<p><strong>Bước 1 — Tái hiện đủ 4 sự cố trước khi sửa:</strong></p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Output lỗi mong đợi (bản rút gọn trích từ lần chạy thật trên máy soạn — các khối diff <code>+ actual - expected</code> dài và stack trace được lược bằng <code>…</code>, nên máy bạn sẽ in dài hơn và khác thời gian/đường dẫn):</p>
<div class="out">✖ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.666875ms)
✖ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.247959ms)
✖ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.200209ms)
✖ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.109042ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.339709
…
test at incident.test.mjs:18:1
✖ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.666875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
…
    actual: [
      [], [], [], [],
      [], [], [], []
    ],
    expected: [ [ 'ai', 'auth', 'iot' ], [ 'ai', 'auth' ], [ 'ai', 'iot' ], [ 'ai' ], [ 'auth', 'iot' ], [ 'auth' ], [ 'iot' ], [] ],
test at incident.test.mjs:41:1
✖ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.247959ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
…
    actual: [ [ 2, 2, 3 ], [ 2, 5 ], [ 2, 5 ] ],
    expected: [ [ 2, 2, 3 ], [ 2, 5 ], [ 3, 4 ] ],
test at incident.test.mjs:55:1
✖ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.200209ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
…
    actual: false,
    expected: true,
test at incident.test.mjs:70:1
✖ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.109042ms)
  AssertionError [ERR_ASSERTION]: verifier must not leak matchedPrefix count
…
    actual: true,
    expected: false,</div>
<p><strong>Bước 2 — Chẩn đoán, vá <code>khoi-dau/incident-buggy.mjs</code> rồi kiểm chứng:</strong></p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Output xanh mong đợi sau khi vá đủ 4 sự cố:</p>
<div class="out">✔ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.109875ms)
✔ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.130583ms)
✔ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.310542ms)
✔ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.120084ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.248542</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>; <code>verifyLabOtpBuggy</code> dùng <code>crypto.timingSafeEqual</code> (nhập từ <code>node:crypto</code>) và chỉ trả về <code>{ ok }</code> không chứa trường <code>matchedPrefix</code>; và các mục <code>## 8A</code>–<code>## 8D</code> trong <code>khoi-dau/NOTES.md</code> đã được điền đầy đủ.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca có seed) &amp; 4 phép đo hiệu năng cắt nhánh</h4>
<p><strong>Việc phải làm:</strong> Mở <code>khoi-dau/bench.mjs</code> và hoàn thiện hai chỗ đánh dấu <code>TODO</code>: (1) viết hai hàm trọng tài vét cạn <code>refSubsetsBitmask</code> (Bài 1.4 &amp; 8.1) và <code>refComboSumIIBrute</code> (duyệt 2^n mặt nạ bit + sort chuẩn hoá vào <code>Set</code>), và (2) thêm ít nhất 1 ca biên của riêng bạn vào mảng <code>CUSTOM_EDGE_CASES</code> (tổng <code>&gt;= 2</code> ca). Sau đó chạy <code>node bench.mjs</code> và hoàn tất 4 mục <code>## Benchmark 1</code>–<code>## Benchmark 4</code> trong <code>khoi-dau/NOTES.md</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Khi làm bài OA hoặc tự kiểm trước khi nói "xong", đối chiếu mã quay lui tối ưu với một trọng tài vét cạn siêu đơn giản trên đầu vào ngẫu nhiên nhỏ (differential testing — kiểm thử đối chiếu) bắt rất nhanh các lỗi khử trùng hoặc cắt nhánh quá tay. Đồng thời, 4 khối benchmark cho bạn tận mắt thấy số liệu thật của Bài 8.2, 8.3 và 8.4 trên chính máy mình — các chỉ số tất định (<code>sols</code>, <code>calls</code>, <code>checks</code>, <code>nodes</code>) giống hệt trên mọi máy, còn cột mili-giây phản ánh tốc độ CPU của bạn.</p>
<pre><code class="language-bash">cd khoi-dau
node bench.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn: macOS arm64, Node v26.8.1 — cột mili-giây trong ngoặc trên máy bạn sẽ khác, còn các số <code>sols</code>, <code>calls</code>, <code>checks</code>, <code>nodes</code> là tất định và phải khớp):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---
target=30 sols=331 | A(unsorted) calls=3435 checks=3434 (0.18ms) | B(sort+cont) calls=1886 checks=32045 (0.29ms) | C(sort+break) calls=1886 checks=3439 (0.17ms)
target=42 sols=2412 | A(unsorted) calls=25166 checks=25165 (0.30ms) | B(sort+cont) calls=15738 checks=241984 (0.85ms) | C(sort+break) calls=15738 checks=29028 (0.29ms)
target=54 sols=14115 | A(unsorted) calls=152485 checks=152484 (1.07ms) | B(sort+cont) calls=102309 checks=1423676 (3.74ms) | C(sort+break) calls=102309 checks=189929 (0.76ms)

--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---
n=6 sols=4 | perm-leaf: nodes=1957 (0.38ms) | 3-Set: nodes=153 (0.16ms) | 3-Bitmask: nodes=153 (0.04ms)
n=8 sols=92 | perm-leaf: nodes=109601 (2.81ms) | 3-Set: nodes=2057 (1.00ms) | 3-Bitmask: nodes=2057 (0.15ms)
n=10 sols=724 | perm-leaf: (formula: nodes=9864101) | 3-Set: nodes=35539 (16.65ms) | 3-Bitmask: nodes=35539 (0.39ms)
n=12 sols=14200 | perm-leaf: (formula: nodes=1302061345) | 3-Set: nodes=856189 (394.87ms) | 3-Bitmask: nodes=856189 (10.27ms)

--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---
naive: calls=1196700 (28.63ms) | rare-end-reversed: calls=36 (0.03ms) | traceTrayCode(count pre-check): found=false (0.02ms)

--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---
Sudoku classic | row-major: nodes=4209 (0.89ms) | MRV-bitmask: nodes=52 (0.27ms)
UniqueSplit(16 chars) | no-bound: nodes=65536 (4.65ms) | upper-bound: nodes=137 (0.08ms)</div>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), đủ 4 bảng benchmark, thoát với mã 0, và toàn bộ 8 mục trong <code>khoi-dau/NOTES.md</code> đã được viết hoàn chỉnh.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghi thẳng mảng <code>path</code> thay vì chụp bản sao <code>[...path]</code>.</strong> <em>Triệu chứng:</em> <code>generateFlagSubsets(['auth', 'iot', 'ai'])</code> trả về đủ 8 mảng, nhưng cả 8 đều rỗng <code>[]</code>. <em>Nguyên nhân:</em> <code>res.push(path)</code> lưu 8 tham chiếu trỏ về cùng một mảng duy nhất, mà cuối cuộc gọi mảng đó đã bị <code>pop()</code> sạch. <em>Cách sửa:</em> Luôn chụp bản sao nông (<code>res.push([...path])</code> hoặc <code>path.slice()</code>) ngay lúc ghi đáp án.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết <code>i &gt; 0</code> thay vì <code>i &gt; start</code> trong luật bỏ trùng.</strong> <em>Triệu chứng:</em> Kết quả không có bộ nào trùng nên nhìn thoáng qua tưởng đúng, nhưng <code>buildPhysicalPackages([2, 2, 3], 7)</code> lại trả về <code>[]</code> thay vì <code>[[2, 2, 3]]</code>. <em>Nguyên nhân:</em> <code>i &gt; 0</code> cấm luôn việc lấy số <code>2</code> thứ hai kể cả khi nó là ứng viên đầu tiên của một tầng sâu hơn (<code>i === start</code>). <em>Cách sửa:</em> Sort một bản sao trước, rồi chỉ bỏ anh em trùng ở cùng tầng bằng <code>if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Không gỡ dấu <code>visited[r][c] = 1</code> khi quay lui trên lưới (nhầm ngữ nghĩa BFS sang DFS quay lui).</strong> <em>Triệu chứng:</em> Từ đi thẳng thì qua, nhưng <code>traceTrayCode</code> trả <code>false</code> cho một từ có thật vì một nhánh cụt đi trước đã chạm qua ô đó. <em>Nguyên nhân:</em> Trong BFS/loang màu (Chương 7), <code>visited</code> nghĩa là "đã từng đi qua" và giữ vĩnh viễn; còn trong DFS quay lui, nó nghĩa là "đang nằm trên đường đi hiện tại" nên bắt buộc phải gỡ khi trả về (kể cả trước khi trả <code>true</code> để giữ nguyên lưới cho người gọi). <em>Cách sửa:</em> Luôn khôi phục <code>board[r][c] = saved</code> (hoặc <code>visited[r][c] = 0</code>) trên một lối thoát duy nhất trước lệnh <code>return</code>.</p></div>
<ul>
  <li><strong>Hoàn tác thiếu mảnh khi trạng thái có nhiều phần:</strong> nhớ <code>path.pop()</code> nhưng quên <code>used[i] = 0</code> (Sự cố 8A), hoặc gỡ <code>cols</code> và <code>diag1</code> nhưng quên <code>diag2.delete(r + c)</code> (Sự cố 8C). <em>Cách sửa:</em> Chép nguyên khối các dòng "chọn", đảo ngược thứ tự và đổi từng động từ (<code>add</code> → <code>delete</code>, <code>push</code> → <code>pop</code>, <code>1</code> → <code>0</code>).</li>
  <li><strong>Sửa mảng đầu vào khi sort, hoặc dùng <code>continue</code> sau khi đã sort:</strong> gọi <code>costs.sort()</code> làm biến dạng mảng của người gọi (chưa kể quên comparator <code>(a, b) =&gt; a - b</code> sẽ sort theo chữ cái!); viết <code>continue</code> thay vì <code>break</code> khi <code>sorted[i] &gt; remain</code> khiến số lượt kiểm vòng lặp tăng ~7,5 lần trong Benchmark 1. <em>Cách sửa:</em> Luôn sao chép trước khi sort (<code>costs.slice().sort((a, b) =&gt; a - b)</code>) và dùng <code>break</code>.</li>
  <li><strong>Dùng <code>===</code> hoặc trả số ký tự khớp đầu cho mã bí mật:</strong> kiểm tra trả lời sớm để lộ độ dài tiền tố đúng, thu gọn cây vét cạn OTP <code>10^6</code> xuống còn 60 lần đoán. <em>Cách sửa:</em> Dùng <code>crypto.timingSafeEqual</code> trên hai Buffer cùng độ dài và ghép thêm giới hạn số lần thử ở máy chủ.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng bậc gợi ý một khi thật sự bí.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ (4 câu hỏi + 4 núm vặn)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Tập con ghi ở mọi nút (<code>start..n-1</code>, đệ quy <code>i + 1</code>); Hoán vị chỉ ghi khi <code>path.length === n</code> (<code>0..n-1</code> kèm <code>used[]</code>); Đường đi DAG khởi tạo <code>path = [src]</code> rồi đẩy/rút từng đỉnh kề; <code>sumSubsetXor</code> truyền <code>xorVal</code> theo tham số giá trị nên không cần lệnh rút.</li>
  <li><strong>Nhiệm vụ 2:</strong> Không bao giờ sort trực tiếp mảng đầu vào — dùng <code>arr.slice().sort((a, b) =&gt; a - b)</code>. So sánh <code>buildReusablePackages</code> (đệ quy từ <code>i</code>) với <code>buildPhysicalPackages</code> (đệ quy từ <code>i + 1</code> + bỏ anh em trùng cùng tầng <code>i &gt; start</code>). Với <code>countUniqueShortcodes</code>, rẽ nhánh theo 26 chữ cái có <code>counts[c] &gt; 0</code> để các quân chữ giống nhau không bao giờ sinh nhánh trùng.</li>
  <li><strong>Nhiệm vụ 3 &amp; 4:</strong> Trong N-Queens, hai ô chung đường chéo chính khi và chỉ khi <code>r - c</code> bằng nhau, chung đường chéo phụ khi <code>r + c</code> bằng nhau. Trong Sudoku MRV, mã hoá các chữ số <code>1..9</code> đã dùng trên mỗi hàng, cột, khối <code>3×3</code> bằng mặt nạ 9 bit, rồi quét các ô trống còn lại để chọn ô có <code>popcount(0x1ff &amp; ~(rows[r] | cols[c] | boxes[b]))</code> nhỏ nhất.</li>
  <li><strong>Nhiệm vụ 5:</strong> Đọc kỹ dòng <code>actual</code> / <code>expected</code> trong output của <code>incident.test.mjs</code> — mỗi diff chỉ thẳng tới chỗ thiếu bản sao, thiếu sort, sai điều kiện khử trùng, quên trả lại trạng thái hoặc lộ trường kết quả.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Cấu trúc dữ liệu và các bất biến cắt nhánh quan trọng</summary>
<ul>
  <li><strong><code>pickLabTeams(n, k)</code>:</strong> Bên trong <code>bt(start)</code>, tính <code>const need = k - path.length; const maxStart = n - need + 1;</code> — đi quá <code>maxStart</code> chắc chắn không còn đủ số để hoàn tất bộ <code>k</code> phần tử.</li>
  <li><strong><code>traceTrayCode(board, word)</code>:</strong> Đếm tần suất chữ trên bảng bằng <code>Map</code> trước; hễ chữ nào của <code>word</code> đòi nhiều hơn bảng có thì trả <code>false</code> ngay. So tần suất <code>word[0]</code> với <code>word[word.length - 1]</code>; nếu chữ cuối hiếm hơn thì đảo ngược <code>word</code>. Trong <code>dfs</code>, lưu biến cục bộ <code>found</code> để dòng <code>board[r][c] = saved</code> LUÔN chạy trước khi <code>return found</code>.</li>
  <li><strong><code>canBalanceFourCrates(weights)</code>:</strong> Sort giảm dần. Trong vòng <code>for (let k = 0; k &lt; 4; k++)</code>: (1) <code>if (buckets[k] + w &gt; side) continue;</code> (2) <code>if (k &gt; 0 &amp;&amp; buckets[k] === buckets[k - 1]) continue;</code> (3) sau khi trừ <code>buckets[k] -= w</code>, viết <code>if (buckets[k] === 0) break;</code> vì mọi xô rỗng đều đối xứng nhau.</li>
  <li><strong><code>verifyLabOtpBuggy</code> (Sự cố 8D):</strong> Nhập <code>crypto from 'node:crypto'</code>, chuyển cả hai chuỗi bằng <code>Buffer.from(str, 'utf8')</code>, trả <code>{ ok: false }</code> nếu hai Buffer khác độ dài byte (vì <code>crypto.timingSafeEqual</code> ném <code>RangeError</code> khi lệch độ dài), rồi trả <code>{ ok: crypto.timingSafeEqual(a, b) }</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung gần lời giải cho hai hàm khó nhất</summary>
<pre><code class="language-javascript">// Nhịp chọn ô MRV trong Sudoku (Nhiệm vụ 4.3)
const ALL9 = 0x1ff;
let bestIdx = pos, bestMask = 0, bestCount = 10;
for (let i = pos; i &lt; empties.length; i++) {
  const [r, c] = empties[i];
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  const avail = ALL9 &amp; ~(rows[r] | cols[c] | boxes[b]);
  if (avail === 0) return false; // phát hiện ngõ cụt ngay lập tức
  const cnt = popcount9(avail);
  if (cnt &lt; bestCount) {
    bestCount = cnt; bestMask = avail; bestIdx = i;
    if (cnt === 1) break; // ô bị ép đúng 1 chữ số — tối ưu tuyệt đối
  }
}
// Đổi chỗ empties[pos] &lt;-&gt; empties[bestIdx], thử từng bit bật (bit = mask &amp; -mask),
// bật/tắt rows/cols/boxes bằng |= và ^=, rồi đổi chỗ trả lại khi quay lui.

// Hàm trọng tài vét cạn Combination Sum II (Nhiệm vụ 6.1)
function refComboSumIIBrute(arr, budget) {
  const seen = new Set(), res = [];
  for (let mask = 0; mask &lt; (1 &lt;&lt; arr.length); mask++) {
    let sum = 0; const sub = [];
    for (let i = 0; i &lt; arr.length; i++) {
      if (mask &amp; (1 &lt;&lt; i)) { sum += arr[i]; sub.push(arr[i]); }
    }
    if (sum !== budget) continue;
    sub.sort((a, b) =&gt; a - b);
    const key = sub.join(',');
    if (!seen.has(key)) { seen.add(key); res.push(sub); }
  }
  return res;
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1: Khuôn gốc &amp; chốt chặn hàm mũ (5 hàm)</td><td>1.5</td><td><code>--test-name-pattern="Task 1"</code> xanh 3/3; bản sao độc lập; ném <code>RangeError</code> khi <code>n &gt; 20</code> / <code>n &gt; 10</code>.</td></tr>
<tr><td>Nhiệm vụ 2: Bốn núm vặn, khử trùng &amp; tích Đề-các (6 hàm)</td><td>2</td><td><code>--test-name-pattern="Task 2"</code> xanh 3/3; không sửa mảng đầu vào; <code>[2,2,3]</code> ngân sách 7 đúng; <code>countUniqueShortcodes('AAABBC') === 188</code>.</td></tr>
<tr><td>Nhiệm vụ 3: N-Queens, Word Search, lịch thi CSP &amp; đường vàng (4 hàm)</td><td>2</td><td><code>--test-name-pattern="Task 3"</code> xanh 3/3; <code>n=4</code> đi qua đúng 17 nút; lưới gốc nguyên vẹn sau cả ca true và false.</td></tr>
<tr><td>Nhiệm vụ 4: Cận trên, phá đối xứng 4 thùng &amp; Sudoku MRV (3 hàm)</td><td>2</td><td><code>--test-name-pattern="Task 4"</code> xanh 3/3; tách 16 chữ &lt; 300 nút; giải Sudoku &lt; 200 nút; không sửa bảng gốc.</td></tr>
<tr><td>Nhiệm vụ 5: Chẩn đoán &amp; vá 4 sự cố sản xuất (8A–8D)</td><td>1.5</td><td><code>incident.test.mjs</code> xanh 4/4; 8D dùng <code>crypto.timingSafeEqual</code> và bỏ <code>matchedPrefix</code>; <code>NOTES.md</code> ghi rõ 8A–8D.</td></tr>
<tr><td>Nhiệm vụ 6: Đối chiếu 200 ca, ca biên riêng &amp; 4 phép đo</td><td>1</td><td><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), đủ 4 bảng đo và phân tích trong <code>NOTES.md</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>node --test --test-reporter=spec lab8.test.mjs incident.test.mjs</code> = 16/16 pass + <code>bench.mjs</code> xanh + đủ <code>NOTES.md</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Giải thích quyết định thiết kế:</strong> Toàn bộ 18 hàm trong <code>lab8.mjs</code> giữ đúng một khung bốn câu hỏi của Bài 8.1 để dưới áp lực phỏng vấn bạn không phải nghĩ hình dạng đệ quy mới. Chú ý cách mọi hàm cần sort đều sao chép mảng trước để giữ tính thuần khiết, cách <code>traceTrayCode</code> và <code>maxInspectionValue</code> luôn khôi phục ô trên một lối thoát duy nhất, cách <code>solveSudokuMRV</code> dùng <code>31 - Math.clz32(bit) + 1</code> rút chỉ số bit thấp nhất trong O(1), và cách Sự cố 8D dùng <code>crypto.timingSafeEqual</code> sau bước kiểm độ dài byte UTF-8 để không ném ngoại lệ và không rò tiền tố.</p>
<p><strong>1. Toàn bộ <code>giai/lab8.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 8: Backtracking)
// Run tests: node --test --test-reporter=spec lab8.test.mjs

// --- Task 1: Core Backtracking Template — Choose, Explore, Unchoose (Lessons 8.1 &amp; 8.4) ---

export function generateFlagSubsets(flags) {
  if (!Array.isArray(flags) || flags.length &gt; 20) {
    throw new RangeError('flags must be an array with length &lt;= 20');
  }
  const res = [];
  const path = [];
  function bt(start) {
    res.push([...path]);
    for (let i = start; i &lt; flags.length; i++) {
      path.push(flags[i]);
      bt(i + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function assignRoleOrders(members) {
  if (!Array.isArray(members) || members.length &gt; 10) {
    throw new RangeError('members must be an array with length &lt;= 10');
  }
  const res = [];
  const path = [];
  const used = new Uint8Array(members.length);
  function bt() {
    if (path.length === members.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i &lt; members.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      path.push(members[i]);
      bt();
      path.pop();
      used[i] = 0;
    }
  }
  bt();
  return res;
}

export function findAllMenuPaths(dag, src, dst) {
  const res = [];
  const path = [src];
  function bt(u) {
    if (u === dst) {
      res.push([...path]);
      return;
    }
    for (const v of dag[u]) {
      path.push(v);
      bt(v);
      path.pop();
    }
  }
  bt(src);
  return res;
}

export function expandCodeVariants(template) {
  const res = [];
  const chars = template.split('');
  function bt(idx) {
    if (idx === chars.length) {
      res.push(chars.join(''));
      return;
    }
    const ch = chars[idx];
    const lo = ch.toLowerCase();
    const hi = ch.toUpperCase();
    if (lo === hi) {
      bt(idx + 1);
      return;
    }
    chars[idx] = lo;
    bt(idx + 1);
    chars[idx] = hi;
    bt(idx + 1);
    chars[idx] = ch;
  }
  bt(0);
  return res;
}

export function sumSubsetXor(nums) {
  function dfs(i, xorVal) {
    if (i === nums.length) return xorVal;
    return dfs(i + 1, xorVal ^ nums[i]) + dfs(i + 1, xorVal);
  }
  return dfs(0, 0);
}

// --- Task 2: The Four Knobs — Combinations, Sum Targets, Dedup &amp; Cartesian Product (Lessons 8.2 &amp; 8.4) ---

export function pickLabTeams(n, k) {
  if (k === 0) return [[]];
  if (k &lt; 0 || k &gt; n) return [];
  const res = [];
  const path = [];
  function bt(start) {
    if (path.length === k) {
      res.push([...path]);
      return;
    }
    const need = k - path.length;
    const maxStart = n - need + 1;
    for (let x = start; x &lt;= maxStart; x++) {
      path.push(x);
      bt(x + 1);
      path.pop();
    }
  }
  bt(1);
  return res;
}

export function buildReusablePackages(costs, budget) {
  const sorted = costs.slice().sort((a, b) =&gt; a - b);
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; sorted.length; i++) {
      if (sorted[i] &gt; remain) break;
      path.push(sorted[i]);
      bt(i, remain - sorted[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

export function buildPhysicalPackages(stockCosts, budget) {
  const sorted = stockCosts.slice().sort((a, b) =&gt; a - b);
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; sorted.length; i++) {
      if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;
      if (sorted[i] &gt; remain) break;
      path.push(sorted[i]);
      bt(i + 1, remain - sorted[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

export function buildTestMatrix(optionLists) {
  if (optionLists.length === 0) return [];
  for (const list of optionLists) {
    if (list.length === 0) return [];
  }
  const res = [];
  const path = [];
  function bt(level) {
    if (level === optionLists.length) {
      res.push([...path]);
      return;
    }
    for (const opt of optionLists[level]) {
      path.push(opt);
      bt(level + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function generateValidBrackets(pairs) {
  const res = [];
  const path = [];
  function bt(open, close) {
    if (path.length === 2 * pairs) {
      res.push(path.join(''));
      return;
    }
    if (open &lt; pairs) {
      path.push('(');
      bt(open + 1, close);
      path.pop();
    }
    if (close &lt; open) {
      path.push(')');
      bt(open, close + 1);
      path.pop();
    }
  }
  bt(0, 0);
  return res;
}

export function countUniqueShortcodes(tiles) {
  const counts = new Int32Array(26);
  for (let i = 0; i &lt; tiles.length; i++) {
    counts[tiles.charCodeAt(i) - 65]++;
  }
  function dfs() {
    let total = 0;
    for (let c = 0; c &lt; 26; c++) {
      if (counts[c] === 0) continue;
      counts[c]--;
      total += 1 + dfs();
      counts[c]++;
    }
    return total;
  }
  return dfs();
}

// --- Task 3: Constraint Satisfaction &amp; Early Pruning — N-Queens, Word Search &amp; Exam Scheduler (Lessons 8.3 &amp; 8.4) ---

export function solveBeaconGrid(n) {
  const solutions = [];
  const cols = new Set();
  const diag1 = new Set();
  const diag2 = new Set();
  const placed = new Int32Array(n);
  let nodesVisited = 0;

  function bt(r) {
    nodesVisited++;
    if (r === n) {
      const board = [];
      for (let i = 0; i &lt; n; i++) {
        board.push('.'.repeat(placed[i]) + 'Q' + '.'.repeat(n - 1 - placed[i]));
      }
      solutions.push(board);
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      placed[r] = c;
      cols.add(c);
      diag1.add(r - c);
      diag2.add(r + c);
      bt(r + 1);
      diag2.delete(r + c);
      diag1.delete(r - c);
      cols.delete(c);
    }
  }
  bt(0);
  return { solutions, nodesVisited };
}

export function traceTrayCode(board, word) {
  if (word.length === 0) return true;
  const rows = board.length;
  if (rows === 0) return false;
  const cols = board[0].length;
  if (word.length &gt; rows * cols) return false;

  // 1) Necessary condition: count every character on board
  const boardCount = new Map();
  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      const ch = board[r][c];
      boardCount.set(ch, (boardCount.get(ch) ?? 0) + 1);
    }
  }
  const wordCount = new Map();
  for (const ch of word) {
    const next = (wordCount.get(ch) ?? 0) + 1;
    if (next &gt; (boardCount.get(ch) ?? 0)) return false;
    wordCount.set(ch, next);
  }

  // 2) Rare-end reversal heuristic
  const firstFreq = boardCount.get(word[0]) ?? 0;
  const lastFreq = boardCount.get(word[word.length - 1]) ?? 0;
  const target = lastFreq &lt; firstFreq ? word.split('').reverse().join('') : word;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c, idx) {
    if (board[r][c] !== target[idx]) return false;
    if (idx === target.length - 1) return true;
    const saved = board[r][c];
    board[r][c] = '#';
    let found = false;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; rows &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; cols &amp;&amp; board[nr][nc] !== '#') {
        if (dfs(nr, nc, idx + 1)) {
          found = true;
          break;
        }
      }
    }
    board[r][c] = saved;
    return found;
  }

  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (board[r][c] === target[0] &amp;&amp; dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function scheduleExams(subjects, conflicts, maxSlots) {
  const n = subjects.length;
  const idxOf = new Map();
  for (let i = 0; i &lt; n; i++) idxOf.set(subjects[i], i);

  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [a, b] of conflicts) {
    const u = idxOf.get(a);
    const v = idxOf.get(b);
    if (u === undefined || v === undefined || u === v) continue;
    adj[u].push(v);
    adj[v].push(u);
  }

  // Most-constrained-first ordering (descending conflict degree)
  const order = Array.from({ length: n }, (_, i) =&gt; i).sort(
    (u, v) =&gt; adj[v].length - adj[u].length
  );
  const slot = new Int32Array(n);

  function bt(pos) {
    if (pos === n) return true;
    const u = order[pos];
    for (let s = 1; s &lt;= maxSlots; s++) {
      let ok = true;
      for (const v of adj[u]) {
        if (slot[v] === s) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      slot[u] = s;
      if (bt(pos + 1)) return true;
      slot[u] = 0;
    }
    return false;
  }

  if (!bt(0)) return { possible: false, assignment: null };
  const assignment = {};
  for (let i = 0; i &lt; n; i++) assignment[subjects[i]] = slot[i];
  return { possible: true, assignment };
}

export function maxInspectionValue(grid) {
  const rows = grid.length;
  if (rows === 0) return 0;
  const cols = grid[0].length;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c) {
    const val = grid[r][c];
    grid[r][c] = 0;
    let bestNext = 0;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; rows &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; cols &amp;&amp; grid[nr][nc] &gt; 0) {
        const sub = dfs(nr, nc);
        if (sub &gt; bestNext) bestNext = sub;
      }
    }
    grid[r][c] = val;
    return val + bestNext;
  }

  let best = 0;
  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (grid[r][c] &gt; 0) {
        const total = dfs(r, c);
        if (total &gt; best) best = total;
      }
    }
  }
  return best;
}

// --- Task 4: Advanced Pruning — Upper Bounds, Bucket Symmetry Breaking &amp; Sudoku MRV (Lessons 8.3 &amp; 8.4) ---

export function maxUniqueTagSplit(str) {
  const seen = new Set();
  let best = 0;
  let nodesVisited = 0;

  function bt(start) {
    nodesVisited++;
    if (seen.size + (str.length - start) &lt;= best) return;
    if (start === str.length) {
      if (seen.size &gt; best) best = seen.size;
      return;
    }
    for (let end = start + 1; end &lt;= str.length; end++) {
      const sub = str.slice(start, end);
      if (seen.has(sub)) continue;
      seen.add(sub);
      bt(end);
      seen.delete(sub);
    }
  }

  bt(0);
  return { maxParts: best, nodesVisited };
}

export function canBalanceFourCrates(weights) {
  if (weights.length &lt; 4) return false;
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum &lt;= 0 || sum % 4 !== 0) return false;
  const side = sum / 4;

  const sorted = weights.slice().sort((a, b) =&gt; b - a);
  if (sorted[0] &gt; side) return false;

  const buckets = [0, 0, 0, 0];

  function bt(idx) {
    if (idx === sorted.length) return true;
    const w = sorted[idx];
    for (let k = 0; k &lt; 4; k++) {
      if (buckets[k] + w &gt; side) continue;
      if (k &gt; 0 &amp;&amp; buckets[k] === buckets[k - 1]) continue;
      buckets[k] += w;
      if (bt(idx + 1)) return true;
      buckets[k] -= w;
      if (buckets[k] === 0) break;
    }
    return false;
  }

  return bt(0);
}

function popcount9(mask) {
  let c = 0;
  let m = mask;
  while (m !== 0) {
    m &amp;= m - 1;
    c++;
  }
  return c;
}

export function solveSudokuMRV(board) {
  const grid = board.map((r) =&gt; r.slice());
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];

  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      const ch = grid[r][c];
      if (ch === '.') {
        empties.push([r, c]);
      } else {
        const bit = 1 &lt;&lt; (ch.charCodeAt(0) - 49);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        if ((rows[r] | cols[c] | boxes[b]) &amp; bit) {
          return { solved: false, board: null, nodesVisited: 0 };
        }
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
      }
    }
  }

  const ALL9 = 0x1ff;
  let nodesVisited = 0;

  function bt(pos) {
    nodesVisited++;
    if (pos === empties.length) return true;

    // MRV: pick the empty cell in empties[pos..] with fewest valid candidates
    let bestIdx = pos;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = pos; i &lt; empties.length; i++) {
      const [r, c] = empties[i];
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      const avail = ALL9 &amp; ~(rows[r] | cols[c] | boxes[b]);
      if (avail === 0) return false;
      const cnt = popcount9(avail);
      if (cnt &lt; bestCount) {
        bestCount = cnt;
        bestMask = avail;
        bestIdx = i;
        if (cnt === 1) break;
      }
    }

    // Swap chosen MRV cell into empties[pos]
    const tmpCell = empties[pos];
    empties[pos] = empties[bestIdx];
    empties[bestIdx] = tmpCell;

    const [r, c] = empties[pos];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    let mask = bestMask;
    while (mask !== 0) {
      const bit = mask &amp; -mask;
      mask -= bit;
      const digit = 31 - Math.clz32(bit) + 1;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      grid[r][c] = String(digit);
      if (bt(pos + 1)) return true;
      rows[r] ^= bit;
      cols[c] ^= bit;
      boxes[b] ^= bit;
      grid[r][c] = '.';
    }

    // Restore empties order on backtrack
    empties[bestIdx] = empties[pos];
    empties[pos] = tmpCell;
    return false;
  }

  const solved = bt(0);
  return { solved, board: solved ? grid : null, nodesVisited };
}</code></pre>
<p><strong>2. Bản đã vá <code>giai/incident-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Patched production modules for Task 5 (Incident Lab)
import crypto from 'node:crypto';

// Incident 8A fixed: snapshot [...path] + restore used[i] = 0 on unwind
export function collectFeatureBundlesBuggy(features) {
  const res = [];
  const path = [];
  function bt(start) {
    res.push([...path]);
    for (let i = start; i &lt; features.length; i++) {
      path.push(features[i]);
      bt(i + 1);
      path.pop();
    }
  }
  bt(0);
  return res;
}

export function listRoleAssignmentsBuggy(roles) {
  const res = [];
  const path = [];
  const used = new Uint8Array(roles.length);
  function bt() {
    if (path.length === roles.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i &lt; roles.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      path.push(roles[i]);
      bt();
      path.pop();
      used[i] = 0;
    }
  }
  bt();
  return res;
}

// Incident 8B fixed: copy + sort ascending, and same-level dedup i &gt; start (not i &gt; 0)
export function planKitCombosBuggy(stock, budget) {
  const sorted = stock.slice().sort((a, b) =&gt; a - b);
  const res = [];
  const path = [];
  function bt(start, remain) {
    if (remain === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i &lt; sorted.length; i++) {
      if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;
      if (sorted[i] &gt; remain) break;
      path.push(sorted[i]);
      bt(i + 1, remain - sorted[i]);
      path.pop();
    }
  }
  bt(0, budget);
  return res;
}

// Incident 8C fixed: clear visited[r][c] = 0 on unwind; delete diag2(r + c) on unwind
export function scanBoardRouteBuggy(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () =&gt; new Uint8Array(cols));
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function dfs(r, c, idx) {
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    visited[r][c] = 1;
    let found = false;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &lt; 0 || nr &gt;= rows || nc &lt; 0 || nc &gt;= cols) continue;
      if (visited[nr][nc]) continue;
      if (dfs(nr, nc, idx + 1)) {
        found = true;
        break;
      }
    }
    visited[r][c] = 0;
    return found;
  }

  for (let r = 0; r &lt; rows; r++) {
    for (let c = 0; c &lt; cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function countSafeQueensBuggy(n) {
  const cols = new Set();
  const diag1 = new Set();
  const diag2 = new Set();
  let count = 0;

  function bt(r) {
    if (r === n) {
      count++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (cols.has(c) || diag1.has(r - c) || diag2.has(r + c)) continue;
      cols.add(c);
      diag1.add(r - c);
      diag2.add(r + c);
      bt(r + 1);
      diag2.delete(r + c);
      diag1.delete(r - c);
      cols.delete(c);
    }
  }
  bt(0);
  return count;
}

// Incident 8D fixed: constant-time comparison with crypto.timingSafeEqual, no prefix oracle
export function verifyLabOtpBuggy(expectedOtp, providedOtp) {
  if (typeof expectedOtp !== 'string' || typeof providedOtp !== 'string') {
    return { ok: false };
  }
  const a = Buffer.from(expectedOtp, 'utf8');
  const b = Buffer.from(providedOtp, 'utf8');
  if (a.length !== b.length) {
    return { ok: false };
  }
  return { ok: crypto.timingSafeEqual(a, b) };
}</code></pre>
<p><strong>3. Toàn bộ <code>giai/bench.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Task 6 (Differential testing + 4 Real Performance Benchmarks)
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  generateFlagSubsets,
  sumSubsetXor,
  buildPhysicalPackages,
  solveBeaconGrid,
  traceTrayCode,
  maxUniqueTagSplit,
  canBalanceFourCrates,
  solveSudokuMRV,
} from './lab8.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

function canon2D(arr) {
  return arr
    .map((x) =&gt; x.slice().sort((a, b) =&gt; a - b))
    .sort((a, b) =&gt; JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

// --- Solution 6.1: Two brute-force referees ---

function refSubsetsBitmask(nums) {
  const n = nums.length;
  const total = 1 &lt;&lt; n;
  const res = [];
  for (let mask = 0; mask &lt; total; mask++) {
    const sub = [];
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) sub.push(nums[i]);
    }
    res.push(sub);
  }
  return res;
}

function refComboSumIIBrute(arr, budget) {
  const n = arr.length;
  const total = 1 &lt;&lt; n;
  const seen = new Set();
  const res = [];
  for (let mask = 0; mask &lt; total; mask++) {
    let sum = 0;
    const sub = [];
    for (let i = 0; i &lt; n; i++) {
      if (mask &amp; (1 &lt;&lt; i)) {
        sum += arr[i];
        sub.push(arr[i]);
      }
    }
    if (sum !== budget) continue;
    sub.sort((a, b) =&gt; a - b);
    const key = sub.join(',');
    if (!seen.has(key)) {
      seen.add(key);
      res.push(sub);
    }
  }
  return res;
}

// Built-in referees for sumSubsetXor (O(n) bit-OR formula from Lesson 8.4) and canBalanceFourCrates (4^n brute force)
function refXorFormula(nums) {
  if (nums.length === 0) return 0;
  let orAll = 0;
  for (const x of nums) orAll |= x;
  return orAll * (1 &lt;&lt; (nums.length - 1));
}

function refFourCratesBrute(weights) {
  if (weights.length &lt; 4) return false;
  let sum = 0;
  for (const w of weights) sum += w;
  if (sum &lt;= 0 || sum % 4 !== 0) return false;
  const side = sum / 4;
  const buckets = [0, 0, 0, 0];
  function bt(idx) {
    if (idx === weights.length) {
      return buckets[0] === side &amp;&amp; buckets[1] === side &amp;&amp; buckets[2] === side &amp;&amp; buckets[3] === side;
    }
    const w = weights[idx];
    for (let k = 0; k &lt; 4; k++) {
      if (buckets[k] + w &gt; side) continue;
      buckets[k] += w;
      if (bt(idx + 1)) return true;
      buckets[k] -= w;
    }
    return false;
  }
  return bt(0);
}

// --- Solution 6.2: Custom edge cases ---

const CUSTOM_EDGE_CASES = [
  {
    name: 'all-identical-stock-exact-budget',
    run() {
      assert.deepEqual(
        canon2D(buildPhysicalPackages([3, 3, 3, 3], 6)),
        [[3, 3]]
      );
    },
  },
  {
    name: 'single-cell-word-search-and-restore',
    run() {
      const b = [['Q']];
      assert.equal(traceTrayCode(b, 'Q'), true);
      assert.deepEqual(b, [['Q']]);
      assert.equal(traceTrayCode(b, 'QQ'), false);
    },
  },
  {
    name: 'four-crates-zero-and-short-input',
    run() {
      assert.equal(canBalanceFourCrates([4, 4, 4]), false);
      assert.equal(canBalanceFourCrates([0, 0, 0, 0]), false);
    },
  },
];

// --- Run 200 seeded differential trials ---

const rng = makeRng(20260808);
let passed = 0;

// 1) 50 trials: generateFlagSubsets vs refSubsetsBitmask
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 8);
  const nums = Array.from({ length: n }, (_, i) =&gt; i * 3 + 1);
  assert.deepEqual(canon2D(generateFlagSubsets(nums)), canon2D(refSubsetsBitmask(nums)));
  passed++;
}

// 2) 50 trials: sumSubsetXor vs O(n) bit-OR formula
for (let t = 0; t &lt; 50; t++) {
  const n = 1 + Math.floor(rng() * 11);
  const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 64));
  assert.equal(sumSubsetXor(nums), refXorFormula(nums));
  passed++;
}

// 3) 50 trials: buildPhysicalPackages vs refComboSumIIBrute (with duplicates!)
for (let t = 0; t &lt; 50; t++) {
  const n = 2 + Math.floor(rng() * 8);
  const stock = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  const budget = 3 + Math.floor(rng() * 14);
  assert.deepEqual(
    canon2D(buildPhysicalPackages(stock, budget)),
    canon2D(refComboSumIIBrute(stock, budget))
  );
  passed++;
}

// 4) 50 trials: canBalanceFourCrates vs 4^n brute force (small n &lt;= 8)
for (let t = 0; t &lt; 50; t++) {
  const n = 4 + Math.floor(rng() * 5);
  const weights = Array.from({ length: n }, () =&gt; 1 + Math.floor(rng() * 6));
  assert.equal(canBalanceFourCrates(weights), refFourCratesBrute(weights));
  passed++;
}

console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

assert.ok(
  CUSTOM_EDGE_CASES.length &gt;= 2,
  'Add at least 1 custom edge case in CUSTOM_EDGE_CASES (need &gt;= 2 total)'
);
for (const tc of CUSTOM_EDGE_CASES) tc.run();
console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');

// --- Benchmark 1: Combination Sum — Unsorted vs Sort+Continue vs Sort+Break (Lesson 8.2) ---

function comboSumUnsorted(cands, target) {
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    if (remain &lt; 0) return;
    for (let i = start; i &lt; cands.length; i++) {
      checks++;
      bt(i, remain - cands[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortContinue(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) continue;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

function comboSumSortBreak(cands, target) {
  const a = cands.slice().sort((x, y) =&gt; x - y);
  let calls = 0;
  let checks = 0;
  let sols = 0;
  function bt(start, remain) {
    calls++;
    if (remain === 0) { sols++; return; }
    for (let i = start; i &lt; a.length; i++) {
      checks++;
      if (a[i] &gt; remain) break;
      bt(i, remain - a[i]);
    }
  }
  bt(0, target);
  return { calls, checks, sols };
}

console.log('&#92;n--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---');
const b1Cands = Array.from({ length: 28 }, (_, i) =&gt; 30 - i);
for (const target of [30, 42, 54]) {
  let t0 = performance.now();
  const rA = comboSumUnsorted(b1Cands, target);
  const msA = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rB = comboSumSortContinue(b1Cands, target);
  const msB = (performance.now() - t0).toFixed(2);

  t0 = performance.now();
  const rC = comboSumSortBreak(b1Cands, target);
  const msC = (performance.now() - t0).toFixed(2);

  assert.equal(rA.sols, rB.sols);
  assert.equal(rB.sols, rC.sols);
  console.log(
    'target=' + target + ' sols=' + rC.sols +
    ' | A(unsorted) calls=' + rA.calls + ' checks=' + rA.checks + ' (' + msA + 'ms)' +
    ' | B(sort+cont) calls=' + rB.calls + ' checks=' + rB.checks + ' (' + msB + 'ms)' +
    ' | C(sort+break) calls=' + rC.calls + ' checks=' + rC.checks + ' (' + msC + 'ms)'
  );
}

// --- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set Pruning vs 3-Bitmask Pruning (Lesson 8.3) ---

function nQueensPermLeaf(n) {
  let nodes = 0;
  let sols = 0;
  const cols = new Int32Array(n);
  const used = new Uint8Array(n);
  function bt(r) {
    nodes++;
    if (r === n) {
      for (let i = 0; i &lt; n; i++) {
        for (let j = i + 1; j &lt; n; j++) {
          if (Math.abs(cols[i] - cols[j]) === j - i) return;
        }
      }
      sols++;
      return;
    }
    for (let c = 0; c &lt; n; c++) {
      if (used[c]) continue;
      used[c] = 1;
      cols[r] = c;
      bt(r + 1);
      used[c] = 0;
    }
  }
  bt(0);
  return { sols, nodes };
}

function nQueensBitmask(n) {
  let nodes = 0;
  let sols = 0;
  const all = (1 &lt;&lt; n) - 1;
  function bt(r, colMask, d1Mask, d2Mask) {
    nodes++;
    if (r === n) { sols++; return; }
    let avail = all &amp; ~(colMask | d1Mask | d2Mask);
    while (avail !== 0) {
      const bit = avail &amp; -avail;
      avail -= bit;
      bt(r + 1, colMask | bit, (d1Mask | bit) &lt;&lt; 1, (d2Mask | bit) &gt;&gt;&gt; 1);
    }
  }
  bt(0, 0, 0, 0);
  return { sols, nodes };
}

function permLeafFormula(n) {
  let total = 1;
  let term = 1;
  for (let k = 0; k &lt; n; k++) {
    term *= n - k;
    total += term;
  }
  return total;
}

console.log('&#92;n--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---');
for (const n of [6, 8, 10, 12]) {
  let leafText = '(formula: nodes=' + permLeafFormula(n) + ')';
  if (n &lt;= 8) {
    const tL = performance.now();
    const rL = nQueensPermLeaf(n);
    leafText = 'nodes=' + rL.nodes + ' (' + (performance.now() - tL).toFixed(2) + 'ms)';
  }
  const tS = performance.now();
  const rS = solveBeaconGrid(n);
  const msS = (performance.now() - tS).toFixed(2);

  const tM = performance.now();
  const rM = nQueensBitmask(n);
  const msM = (performance.now() - tM).toFixed(2);

  assert.equal(rS.solutions.length, rM.sols);
  assert.equal(rS.nodesVisited, rM.nodes);
  console.log(
    'n=' + n + ' sols=' + rM.sols +
    ' | perm-leaf: ' + leafText +
    ' | 3-Set: nodes=' + rS.nodesVisited + ' (' + msS + 'ms)' +
    ' | 3-Bitmask: nodes=' + rM.nodes + ' (' + msM + 'ms)'
  );
}

// --- Benchmark 3: Word Search — Naive vs Rare-End Reversal vs Char-Count Pre-check (Lesson 8.3) ---

function wordSearchNaiveCount(board, word) {
  const R = board.length;
  const C = board[0].length;
  let calls = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function dfs(r, c, idx) {
    calls++;
    if (board[r][c] !== word[idx]) return false;
    if (idx === word.length - 1) return true;
    const tmp = board[r][c];
    board[r][c] = '#';
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; board[nr][nc] !== '#') {
        if (dfs(nr, nc, idx + 1)) {
          board[r][c] = tmp;
          return true;
        }
      }
    }
    board[r][c] = tmp;
    return false;
  }
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (dfs(r, c, 0)) return { found: true, calls };
    }
  }
  return { found: false, calls };
}

console.log('&#92;n--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---');
const gridA = Array.from({ length: 6 }, () =&gt; Array(6).fill('A'));
const hardWord = 'AAAAAAAAAAAAB';
const tN = performance.now();
const rN = wordSearchNaiveCount(gridA, hardWord);
const msN = (performance.now() - tN).toFixed(2);

const revWord = hardWord.split('').reverse().join('');
const tR = performance.now();
const rR = wordSearchNaiveCount(gridA, revWord);
const msR = (performance.now() - tR).toFixed(2);

const tP = performance.now();
const foundPre = traceTrayCode(gridA, hardWord);
const msP = (performance.now() - tP).toFixed(2);

assert.equal(rN.found, false);
assert.equal(rR.found, false);
assert.equal(foundPre, false);
console.log(
  'naive: calls=' + rN.calls + ' (' + msN + 'ms)' +
  ' | rare-end-reversed: calls=' + rR.calls + ' (' + msR + 'ms)' +
  ' | traceTrayCode(count pre-check): found=' + foundPre + ' (' + msP + 'ms)'
);

// --- Benchmark 4: Sudoku Row-Major vs MRV &amp; Unique-Tag Split No-Bound vs Upper-Bound (Lessons 8.3 &amp; 8.4) ---

function solveSudokuRowMajor(board) {
  const g = board.map((r) =&gt; r.slice());
  const rows = new Int32Array(9);
  const cols = new Int32Array(9);
  const boxes = new Int32Array(9);
  const empties = [];
  for (let r = 0; r &lt; 9; r++) {
    for (let c = 0; c &lt; 9; c++) {
      if (g[r][c] === '.') {
        empties.push([r, c]);
      } else {
        const bit = 1 &lt;&lt; (g[r][c].charCodeAt(0) - 49);
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
      }
    }
  }
  let nodes = 0;
  function bt(idx) {
    nodes++;
    if (idx === empties.length) return true;
    const [r, c] = empties[idx];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const used = rows[r] | cols[c] | boxes[b];
    for (let d = 0; d &lt; 9; d++) {
      const bit = 1 &lt;&lt; d;
      if (used &amp; bit) continue;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      g[r][c] = String.fromCharCode(49 + d);
      if (bt(idx + 1)) return true;
      rows[r] ^= bit;
      cols[c] ^= bit;
      boxes[b] ^= bit;
      g[r][c] = '.';
    }
    return false;
  }
  return { solved: bt(0), nodes };
}

function uniqueSplitNoBound(str) {
  const seen = new Set();
  let best = 0;
  let nodes = 0;
  function bt(start) {
    nodes++;
    if (start === str.length) {
      if (seen.size &gt; best) best = seen.size;
      return;
    }
    for (let end = start + 1; end &lt;= str.length; end++) {
      const sub = str.slice(start, end);
      if (seen.has(sub)) continue;
      seen.add(sub);
      bt(end);
      seen.delete(sub);
    }
  }
  bt(0);
  return { maxParts: best, nodes };
}

console.log('&#92;n--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---');
const classicSudoku = [
  ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
  ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
  ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
  ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
  ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
  ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
  ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
  ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
  ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
];
const tSR = performance.now();
const sRow = solveSudokuRowMajor(classicSudoku);
const msSR = (performance.now() - tSR).toFixed(2);
const tSM = performance.now();
const sMrv = solveSudokuMRV(classicSudoku);
const msSM = (performance.now() - tSM).toFixed(2);
console.log(
  'Sudoku classic | row-major: nodes=' + sRow.nodes + ' (' + msSR + 'ms)' +
  ' | MRV-bitmask: nodes=' + sMrv.nodesVisited + ' (' + msSM + 'ms)'
);

const tUB0 = performance.now();
const uNo = uniqueSplitNoBound('abcdefghijklmnop');
const msUB0 = (performance.now() - tUB0).toFixed(2);
const tUB1 = performance.now();
const uYes = maxUniqueTagSplit('abcdefghijklmnop');
const msUB1 = (performance.now() - tUB1).toFixed(2);
assert.equal(uNo.maxParts, uYes.maxParts);
console.log(
  'UniqueSplit(16 chars) | no-bound: nodes=' + uNo.nodes + ' (' + msUB0 + 'ms)' +
  ' | upper-bound: nodes=' + uYes.nodesVisited + ' (' + msUB1 + 'ms)'
);</code></pre>
<p><strong>4. Mẫu ghi chú <code>giai/NOTES.md</code>:</strong></p>
<pre><code class="language-text"># Lab 8 Engineering Notes (Reference Example)

## 8A
- Root cause: &#96;collectFeatureBundlesBuggy&#96; pushed the shared &#96;path&#96; reference directly (so every stored slot ended up pointing to the same empty array after unwinding), and &#96;listRoleAssignmentsBuggy&#96; popped &#96;path&#96; without resetting &#96;used[i] = 0&#96;, permanently blocking indices after the first leaf.
- Fix: Push a shallow snapshot &#96;[...path]&#96; when recording a subset, and unwind every piece of mutable state in reverse order (&#96;path.pop(); used[i] = 0;&#96;).

## 8B
- Root cause: &#96;planKitCombosBuggy&#96; neither copied/sorted &#96;stock&#96; (causing &#96;break&#96; to stop before smaller later elements and failing to group duplicates) nor restricted deduplication to the current level (&#96;i &gt; 0&#96; blocked using the second &#96;2&#96; at a deeper level, dropping &#96;[2, 2, 3]&#96;).
- Fix: Sort a copy &#96;const sorted = stock.slice().sort((a, b) =&gt; a - b)&#96; and guard same-level duplicates with &#96;if (i &gt; start &amp;&amp; sorted[i] === sorted[i - 1]) continue;&#96;.

## 8C
- Root cause: &#96;scanBoardRouteBuggy&#96; marked &#96;visited[r][c] = 1&#96; permanently (BFS semantics instead of backtracking DFS semantics), poisoning cells touched by failed branches; &#96;countSafeQueensBuggy&#96; forgot &#96;diag2.delete(r + c)&#96; on unwind, blocking anti-diagonals for all remaining branches and returning &#96;0&#96;.
- Fix: Reset &#96;visited[r][c] = 0&#96; immediately before returning from &#96;dfs&#96;, and undo all three Sets (&#96;diag2.delete(r + c)&#96;, &#96;diag1.delete(r - c)&#96;, &#96;cols.delete(c)&#96;) after &#96;bt(r + 1)&#96;.

## 8D
- Root cause: &#96;verifyLabOtpBuggy&#96; compared digits left-to-right and returned &#96;{ ok: false, matchedPrefix }&#96;, giving an attacker a prefix-pruning oracle that collapses a &#96;10^6&#96; search tree into at most &#96;60&#96; guesses (10 digits x 6 positions).
- Fix: Return only &#96;{ ok }&#96; using Node's &#96;crypto.timingSafeEqual&#96; on UTF-8 buffers after checking equal byte lengths, eliminating prefix leakage and early-exit timing signals (paired in production with server-side attempt limits like &#96;MAX_ATTEMPTS = 5&#96; in &#96;otp.service.ts&#96;).

## Benchmark 1
- &#96;sort + break&#96; stops the loop at the first candidate &#96;&gt; remain&#96;, cutting loop checks by ~9-11x compared to &#96;sort + continue&#96; (which pays the sort cost yet still scans every oversized tail element). Unsorted recursion has more calls (it enters &#96;remain &lt; 0&#96; frames) but each rejected frame is cheap, so its wall time stays closer to &#96;sort + break&#96; than &#96;sort + continue&#96; does.

## Benchmark 2
- Moving diagonal checks from the leaf (&#96;perm-leaf&#96;) to placement time (&#96;3-Set&#96;) collapses &#96;n = 8&#96; from &#96;109,601&#96; nodes to &#96;2,057&#96; nodes (~53x fewer). Replacing 3 hash &#96;Set&#96;s with 3 integer bitmasks visits the exact same tree (&#96;nodes&#96; identical at every &#96;n&#96;), yet runs much faster because bit operations avoid hash lookups and allocations per node.

## Benchmark 3
- On a 6x6 all-&#96;A&#96; board searching for &#96;AAAAAAAAAAAAB&#96;, naive DFS explores millions of dead-end &#96;A&#96; chains before failing at the last char &#96;B&#96;. Reversing to start from rare &#96;B&#96; fails immediately on every starting cell (&#96;36&#96; calls), and the O(R*C + L) character-count pre-check proves &#96;B&#96; is missing before DFS makes a single call.

## Benchmark 4
- MRV picks the empty Sudoku cell with the fewest valid candidates first (often 1 forced digit), shrinking the classic puzzle from &#96;4,209&#96; row-major nodes down to &#96;52&#96; nodes (nearly zero guessing). On &#96;'abcdefghijklmnop'&#96;, the first branch splits into 16 single-char tags (&#96;best = 16&#96;), so the upper bound &#96;seen.size + (n - start) &lt;= best&#96; prunes every alternative multi-char split immediately, cutting &#96;65,536&#96; calls down to &#96;137&#96;.</code></pre>
<p><strong>5. Output chạy thật toàn bộ 16 test + 200 ca đối chiếu + 4 benchmark (macOS arm64, Node v26.8.1):</strong></p>
<div class="out">✔ Incident 8A: feature bundles return empty arrays and role orders return only 1 item (8.010083ms)
✔ Incident 8B: physical kit planner misses valid combinations on unsorted duplicate stock (0.142834ms)
✔ Incident 8C: tray scanner misses valid route after dead-end branch and queen counter returns 0 (0.315791ms)
✔ Incident 8D: OTP verifier leaks matched prefix length enabling 60-guess backtracking attack (0.122625ms)
✔ Task 1.1: generateFlagSubsets returns 2^n snapshots and guards n &gt; 20 (8.664333ms)
✔ Task 1.2: assignRoleOrders returns n! permutations and guards n &gt; 10 (0.175917ms)
✔ Task 1.3: findAllMenuPaths, expandCodeVariants, and sumSubsetXor (0.17425ms)
✔ Task 2.1: pickLabTeams and buildReusablePackages (Knobs 1-3) (0.146375ms)
✔ Task 2.2: buildPhysicalPackages handles duplicate stock without duplicate outputs (All 4 Knobs) (0.155125ms)
✔ Task 2.3: buildTestMatrix, generateValidBrackets, and countUniqueShortcodes (0.305166ms)
✔ Task 3.1: solveBeaconGrid produces valid N-Queens boards and pruned node counts (0.406709ms)
✔ Task 3.2: traceTrayCode finds words, prunes impossible counts, and restores board (0.306ms)
✔ Task 3.3: scheduleExams (CSP) and maxInspectionValue (Grid DFS max) (0.849167ms)
✔ Task 4.1: maxUniqueTagSplit applies branch-and-bound upper bound (0.208167ms)
✔ Task 4.2: canBalanceFourCrates uses sort desc + symmetry + empty-bucket cuts (0.416958ms)
✔ Task 4.3: solveSudokuMRV solves classic puzzle with bitmasks + MRV and preserves input (0.434042ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.313833</div>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Combination Sum (28 cands [30..3]) — Unsorted vs Sort+Continue vs Sort+Break ---
target=30 sols=331 | A(unsorted) calls=3435 checks=3434 (0.18ms) | B(sort+cont) calls=1886 checks=32045 (0.29ms) | C(sort+break) calls=1886 checks=3439 (0.17ms)
target=42 sols=2412 | A(unsorted) calls=25166 checks=25165 (0.30ms) | B(sort+cont) calls=15738 checks=241984 (0.85ms) | C(sort+break) calls=15738 checks=29028 (0.29ms)
target=54 sols=14115 | A(unsorted) calls=152485 checks=152484 (1.07ms) | B(sort+cont) calls=102309 checks=1423676 (3.74ms) | C(sort+break) calls=102309 checks=189929 (0.76ms)

--- Benchmark 2: N-Queens — Perm-at-Leaf vs 3-Set vs 3-Bitmask ---
n=6 sols=4 | perm-leaf: nodes=1957 (0.38ms) | 3-Set: nodes=153 (0.16ms) | 3-Bitmask: nodes=153 (0.04ms)
n=8 sols=92 | perm-leaf: nodes=109601 (2.81ms) | 3-Set: nodes=2057 (1.00ms) | 3-Bitmask: nodes=2057 (0.15ms)
n=10 sols=724 | perm-leaf: (formula: nodes=9864101) | 3-Set: nodes=35539 (16.65ms) | 3-Bitmask: nodes=35539 (0.39ms)
n=12 sols=14200 | perm-leaf: (formula: nodes=1302061345) | 3-Set: nodes=856189 (394.87ms) | 3-Bitmask: nodes=856189 (10.27ms)

--- Benchmark 3: Word Search on 6x6 all-A grid for AAAAAAAAAAAAB (12 As + B) ---
naive: calls=1196700 (28.63ms) | rare-end-reversed: calls=36 (0.03ms) | traceTrayCode(count pre-check): found=false (0.02ms)

--- Benchmark 4: Sudoku Row-Major vs MRV + Unique-Tag Split No-Bound vs Upper-Bound ---
Sudoku classic | row-major: nodes=4209 (0.89ms) | MRV-bitmask: nodes=52 (0.27ms)
UniqueSplit(16 chars) | no-bound: nodes=65536 (4.65ms) | upper-bound: nodes=137 (0.08ms)</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Expression Add Operators (<code>LC 282</code>, Hard — Bài 8.4):</strong> Thêm hàm <code>addOperators(numStr, target)</code> vào <code>lab8.mjs</code> để chèn <code>+</code>, <code>-</code> hoặc <code>*</code> giữa các chữ số sao cho giá trị biểu thức bằng <code>target</code> theo đúng thứ tự ưu tiên toán tử. Truyền đồng thời <code>value</code> và <code>last</code> dạng tham số giá trị để phép nhân thực hiện hoàn tác số học (<code>value - last + last * x</code>, <code>last</code> mới là <code>last * x</code>), cắt số có chữ số 0 đứng đầu (<code>if (j &gt; i &amp;&amp; numStr[i] === '0') break;</code>), và dùng <code>BigInt</code> trong JavaScript để các số 10 chữ số không tràn độ chính xác (tương đương <code>long</code> trong Java). <strong>Đạt khi:</strong> <code>addOperators('123', 6)</code> ra <code>['1+2+3', '1*2*3']</code>, <code>addOperators('105', 5)</code> ra <code>['1*0+5', '10-5']</code> (không có <code>'1*05'</code>), và <code>addOperators('00', 0)</code> ra đúng 3 biểu thức (loại <code>'00'</code>).</li>
  <li><strong>Permutations II với vai trò trùng (<code>LC 47</code>, Medium — Bài 8.4):</strong> Thêm hàm <code>assignDuplicateRoles(roles)</code> nhận danh sách có phần tử trùng như <code>['dev', 'dev', 'qa', 'ops']</code> và trả mọi hoán vị khác nhau mà không dùng <code>Set</code> khử trùng cuối. Sort trước rồi chặn bằng <code>if (i &gt; 0 &amp;&amp; sorted[i] === sorted[i - 1] &amp;&amp; !used[i - 1]) continue;</code>. Sau đó gắn bộ đếm nút so sánh <code>!used[i - 1]</code> với <code>used[i - 1]</code> trên <code>['a', 'a', 'a', 'b', 'b']</code>. <strong>Đạt khi:</strong> <code>['dev', 'dev', 'qa', 'ops']</code> trả đúng 12 thứ tự, <code>['x', 'x', 'x']</code> trả 1, và bạn chứng minh bằng số nút vì sao <code>!used[i - 1]</code> cắt sát gốc hơn <code>used[i - 1]</code>.</li>
  <li><strong>Quét nhiều mã khay cùng lúc bằng Trie (<code>LC 212</code>, Hard — nối <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Bài 5.4 Trie</a>):</strong> Thay vì gọi <code>traceTrayCode</code> 200+ lần trên cùng một lưới cho cả lô mã thiết bị, hãy chèn toàn bộ mã vào một cây Trie của Chương 5 rồi vừa đi trên lưới vừa đi trên Trie (đánh dấu <code>'#'</code> và khôi phục khi quay lui). Cắt tỉa nhánh Trie đã tìm hết từ để không đi lại tiền tố thừa. <strong>Đạt khi:</strong> trên bộ dữ liệu tất định có seed <code>makeSeededTray212()</code> bên dưới (lưới 12×12, 200 mã 6 chữ cái khác nhau dùng chung 4 tiền tố), bộ quét Trie tìm ra đúng <strong>68</strong> mã khớp hoàn toàn với 200 lần gọi <code>traceTrayCode</code> và giảm số lời gọi DFS hơn 10 lần (số tham chiếu: 200 lần <code>traceTrayCode</code> tốn <strong>27.635</strong> lời gọi DFS; Trie có cắt nhánh lá chỉ tốn <strong>~823–2.074</strong> lời gọi tuỳ kiểm cạnh con trước hay trong <code>dfs</code>).
<pre><code class="language-javascript">function makeSeededTray212() {
  let s = 212 &gt;&gt;&gt; 0;
  const rng = () =&gt; ((s = (Math.imul(1664525, s) + 1013904223) &gt;&gt;&gt; 0) / 4294967296);
  const alpha = 'ABCDEF';
  const board = Array.from({ length: 12 }, () =&gt;
    Array.from({ length: 12 }, () =&gt; alpha[Math.floor(rng() * alpha.length)]),
  );
  const prefixes = ['AB', 'CD', 'EF', 'AC'];
  const set = new Set();
  while (set.size &lt; 200) {
    let w = prefixes[Math.floor(rng() * prefixes.length)];
    for (let i = 0; i &lt; 4; i++) w += alpha[Math.floor(rng() * alpha.length)];
    set.add(w);
  }
  return { board, codes: [...set] };
}</code></pre>
  </li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Chương 8 ứng với việc gì khi đi làm:</strong> Ở production hiếm khi ai thả tìm kiếm hàm mũ lên 100.000 bản ghi — thay vào đó, kỹ sư dùng quay lui ở hai tình huống rất rõ: (1) <strong>công cụ tổ hợp có trần đầu vào</strong> (như <code>decisionRules()</code> chặn ở <code>.max(10)</code> trong <code>src/services/work/testDesign.ts</code> của <code>cuongthai.com</code>, kiểm tra đường đi menu/breadcrumb DAG, sinh ma trận quyền, hoặc bộ xếp phòng/lịch thi quy mô nhỏ); và (2) <strong>biết lúc nào KHÔNG chạy hết</strong> (thu gọn ma trận test tích Đề-các 4.096 ca xuống còn vài chục ca bằng kiểm thử theo cặp <code>generatePairwise()</code>, và đóng lỗ hổng rò rỉ thời gian so bí mật bằng <code>crypto.timingSafeEqual</code> như trong <code>src/services/otp.service.ts</code> và <code>src/routes/internal.routes.ts</code>).</p>
<p><strong>Ba câu phỏng vấn hay gặp kèm trả lời mẫu ngắn:</strong></p>
<ul>
  <li><strong>Câu 1: "Trong Combination Sum II, vì sao viết <code>i &gt; start</code> chứ không phải <code>i &gt; 0</code> — và sao không gom hết kết quả vào <code>Set</code> ở cuối cho nhanh?"</strong><br><em>Trả lời mẫu:</em> "<code>i &gt; start</code> chặn việc mở nhánh anh em thứ hai bằng cùng giá trị ở ngay cùng tầng, nhưng vẫn cho phép dùng bản trùng thứ hai ở tầng sâu hơn (nơi <code>i === start</code>) để giữ các đáp án hợp lệ như <code>[2, 2, 3]</code>. Bỏ vào <code>Set</code> cuối cùng vẫn mất công đi hết mọi cây con trùng rồi phải sort từng đáp án để tạo khoá; bỏ ngay ở tầng thì cây con thừa không bao giờ được sinh ra."</li>
  <li><strong>Câu 2: "Vì sao Word Search phải đặt lại <code>visited[r][c] = false</code> lúc quay về, còn Number of Islands (BFS/loang màu) thì giữ nguyên?"</strong><br><em>Trả lời mẫu:</em> "Trong Number of Islands, <code>visited</code> có nghĩa là 'ô này đã được đếm vào một hòn đảo rồi' nên không cần thăm lại nữa. Trong Word Search, <code>visited</code> có nghĩa là 'ô này đang nằm trên đường đi hiện tại của tôi' — nếu nhánh này cụt, đường khác vẫn phải đi qua ô đó được."</li>
  <li><strong>Câu 3: "Đề OA đòi in mọi thứ tự hợp lệ với <code>n &lt;= 15</code>. Bạn phản ứng thế nào và nói độ phức tạp quay lui ra sao?"</strong><br><em>Trả lời mẫu:</em> "<code>15!</code> lớn hơn 1,3 nghìn tỷ thứ tự, trong khi riêng <code>12!</code> chỉ đi qua đã mất vài giây, nên liệt kê hết hoán vị chỉ khả thi tới <code>n ≈ 10–11</code> — em sẽ kiểm lại đề xem <code>n &lt;= 15</code> là tập con (<code>2^15 = 32.768</code>, chạy thoải mái), là đếm/tối ưu có bài toán con trùng (chuyển sang Quy hoạch động ở Chương 9), hay có ràng buộc cắt nhánh cực mạnh. Khi nói Big-O, em tách rõ cả hai phần: ví dụ tập con là <code>O(n · 2^n)</code> thời gian (2^n nút nhân công chép bản sao O(n)) và <code>O(n)</code> bộ nhớ phụ cho ngăn xếp đệ quy, chưa tính mảng output."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Backtracking (quay lui)</span><span class="v">Duyệt theo chiều sâu trên cây lựa chọn ngầm, hoàn tác mỗi thay đổi lúc quay về để nhánh anh em bắt đầu từ trạng thái sạch.</span></div>
  <div class="kv"><span class="k">Snapshot (bản sao / ảnh chụp)</span><span class="v">Mảng mới sao chép nội dung hiện tại của <code>path</code> (như <code>[...path]</code>) khi ghi đáp án để các lệnh push/pop sau không sửa mất kết quả đã lưu.</span></div>
  <div class="kv"><span class="k">Same-level duplicate skip (bỏ trùng cùng tầng)</span><span class="v">Sau khi sort, bỏ qua khi <code>i &gt; start &amp;&amp; a[i] === a[i - 1]</code> để không mở cây con anh em trùng mà vẫn cho phép dùng tiếp bản trùng ở tầng sâu hơn.</span></div>
  <div class="kv"><span class="k">Pruning (cắt nhánh)</span><span class="v">Loại sớm lời giải bộ phận bất khả (nhờ <code>break</code>, Set/bitmask O(1), hoặc cận trên) để không bao giờ đi vào cây con vô ích bên dưới.</span></div>
  <div class="kv"><span class="k">MRV — Minimum Remaining Values (ít giá trị còn lại nhất)</span><span class="v">Chiến lược giải ràng buộc chọn biến chưa gán còn ít lựa chọn hợp lệ nhất để rẽ nhánh trước, giúp ngõ cụt lộ ra ngay lập tức.</span></div>
  <div class="kv"><span class="k">Symmetry breaking (phá đối xứng)</span><span class="v">Bỏ qua các nhánh ảnh gương giống hệt nhánh đã thử (hai xô tổng bằng nhau, hoặc xô rỗng thứ hai sau khi xô rỗng đầu thất bại).</span></div>
  <div class="kv"><span class="k">Constant-time comparison (so sánh thời gian hằng số)</span><span class="v">So bí mật bằng <code>crypto.timingSafeEqual</code> để thời gian chạy không để lộ có bao nhiêu byte đầu đã khớp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mọi bài quay lui gói trong một khuôn duy nhất — trả lời 4 câu hỏi (đường đi, lựa chọn, ghi, hoàn tác) và gỡ sạch mọi mảnh trạng thái theo thứ tự ngược sau lời gọi đệ quy.</li>
  <li>Bốn núm vặn phủ trọn họ tổ hợp/tổng: chỉ số tầng sau (<code>i</code> vs <code>i + 1</code> vs <code>0 + used[]</code>), điều kiện ghi, <code>sort + break</code>, và bỏ anh em trùng cùng tầng <code>i &gt; start</code> (hoặc chọn theo giá trị bằng mảng tần suất).</li>
  <li>Cắt nhánh quyết định số nút (N-Queens <code>n = 8</code> tụt từ 109.601 nút kiểm-ở-lá xuống 2.057; Sudoku tụt từ 4.209 xuống 52 nhờ MRV); cấu trúc dữ liệu quyết định giá mỗi nút (3-Bitmask đi đúng 856.189 nút như 3-Set ở <code>n = 12</code> nhưng chạy nhanh hơn ~38 lần trên máy soạn).</li>
  <li>Dấu <code>visited</code> trong quay lui trên lưới chỉ đánh dấu cho đường đi hiện tại và bắt buộc phải gỡ khi quay về — đừng bao giờ nhầm với <code>visited</code> vĩnh viễn của BFS.</li>
  <li>Không bao giờ để phép kiểm bí mật trả lời sớm cho kẻ tấn công: luôn ghép <code>crypto.timingSafeEqual</code> với giới hạn số lần thử.</li>
  <li>Bước tiếp theo: làm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-5-quiz">8.5 — Quiz Chương 8</a>, sau đó bước sang <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Chương 9 — Quy hoạch động</a>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về node --test, reporter và cờ --test-name-pattern dùng xuyên suốt bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN JavaScript Reference</span><span class="lc-sub">Tài liệu chính thức về Set, Map, TypedArray, Math.clz32 và toán tử bit dùng cho cắt nhánh và bộ giải bitmask.</span></span>
</a>
</div>
`,
};
