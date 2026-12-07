/**
 * dsa-interview — 🧪 Lab 2 — LabFlow Stream, Rate Limit & Cycle Engine (Two Pointers & Windows) / 🧪 Lab 2 — Bộ xử lý luồng, giới hạn tốc độ & chu trình LabFlow (Hai con trỏ & Cửa sổ)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-2.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-2/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 2 — LabFlow Stream, Rate Limit & Cycle Engine (Two Pointers & Windows)|||🧪 Lab 2 — Bộ xử lý luồng, giới hạn tốc độ & chu trình LabFlow (Hai con trỏ & Cửa sổ)",
  slug: "dsa-lab-2",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 2: tự tay cài đặt 11 hàm hai con trỏ, cửa sổ trượt, bộ giới hạn tốc độ và con trỏ nhanh chậm cho LabFlow bằng Node.js, sửa 4 sự cố thật và chạy 200 ca đối chiếu kèm đo tốc độ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Hands-on Lab 2 · Two Pointers, Sliding Window &amp; Fast/Slow</span>
<h2>Build and debug the LabFlow Stream, Rate Limit &amp; Cycle Engine</h2>
<p class="lead">Nested loops pass small classroom examples and time out on real traffic or an Online Assessment. In this lab, you will implement 11 core Chapter 2 functions for LabFlow in Node.js — covering converging pointers, Dutch National Flag partitioning, fixed and variable sliding windows, a production-style rate limiter, and Floyd's cycle finder — diagnose 4 real bugs, and verify your work with 200 differential tests and real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>One week after shipping the booking and audit engine in Lab 1, <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend) is onboarding live IoT sensor streams, an API rate limiter inspired by <code>cuongthai.com</code>'s production middleware (<code>orderRateLimit.ts</code> and <code>defaultGioiHan.ts</code>), and a nested lab-resource folder tree with <code>parentId</code> links (just like <code>notesHierarchy.service.ts</code> and CT Work's <code>pages.service.ts</code>). At the same time, these exact single-pass patterns make up the core of Backend OJT / Intern <strong>Online Assessments (OA)</strong>.</p>
<p>Your tech lead hands you a starter folder with two modules, a <code>node:test</code> test suite, and a benchmark harness. Plan for <strong>90–120 minutes</strong> (or split it across <strong>2 sessions</strong>: Session 1 for Tasks 1–4, Session 2 for Tasks 5–6) to complete all six tasks, turn all 13 unit tests green, pass 200 randomised differential trials against brute-force referees, and confirm the O(n²) → O(n) and O(n)-space → O(1)-space speedups on your own machine.</p>
<p>This lab practises every core lesson of Chapter 2 in one cohesive codebase: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-1-hai-con-tro">2.1 Two pointers: one pass instead of nested loops</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">2.2 Sliding window: fixed and variable</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-3-nhanh-cham">2.3 Fast and slow pointers: cycles, midpoints and implicit lists</a>, and the synthesis problems in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-4-luyen">2.4 Practice set 2</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Two Pointers</span><span class="lz-v">Find unique zero-sum calibration triples (3Sum), maximise rack cooling area (Container), and sort 0/1/2 alert priorities in place in one pass (Dutch National Flag — Lessons 2.1 &amp; 2.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Sliding Windows</span><span class="lz-v">Compute peak k-minute power (fixed window), longest unique session span (variable longest with safe jump), and shortest span reaching a load threshold (variable shortest — Lesson 2.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · Count &amp; Limiter</span><span class="lz-v">Count subarrays with exactly k distinct sensors via <code>atMost(k) - atMost(k - 1)</code>, and compare clock-aligned fixed window vs sliding window log rate limiters under an edge-burst attack (Lesson 2.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Fast &amp; Slow</span><span class="lz-v">Locate the exact cycle entry node with Floyd Phase 1 + Phase 2, split a linked list at the first middle, and find a duplicate sensor slot in O(1) space on an implicit list (Lesson 2.3).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Incident Fix</span><span class="lz-v">Diagnose and patch 4 staging alerts in <code>incident-buggy.mjs</code> spanning Lessons 2.1–2.4: palindrome bounds/digits, backwards window jump, parent-chain null/identity bug, and one-sided deletion.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing</span><span class="lz-v">Write a brute-force referee and custom edge case in <code>bench.mjs</code>, pass 200 differential trials across 6 functions, and measure Container O(n²) vs O(n), ShortestSpan O(n²) vs O(n), and Set vs Floyd on 400,000 nodes.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> picture <em>converging two pointers</em> as two fingers starting at opposite ends of a price-sorted Shopee list — if the pair exceeds your voucher, the expensive end cannot pair with anything left so you discard it permanently; picture a <em>variable sliding window</em> as an inchworm crawling along a branch (the head stretches right, the tail pulls in from the left whenever the rule breaks, and neither end ever moves backwards); and picture <em>fast &amp; slow pointers</em> as two runners on My Dinh Stadium's track where the faster runner laps the slower one if and only if the track loops.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can state the one-sentence elimination proof before moving a converging pointer, deduplicate 3Sum in all three positions without a <code>Set</code>, and keep a 3-way partition invariant in one pass.</li>
  <li>I can name the right sliding-window variant before coding (fixed, longest — shrink while invalid &amp; record after; shortest — shrink while valid &amp; record inside) and prevent the left pointer from ever stepping backwards.</li>
  <li>I can convert an "exact k" counting problem into <code>atMost(k) - atMost(k - 1)</code> and build a sliding window log rate limiter with an O(1)-amortised head pointer instead of <code>Array.shift()</code>.</li>
  <li>I can implement both phases of Floyd's algorithm (checking <code>fast</code> before <code>fast.next</code> and comparing node identity), choose first vs second middle deliberately, and spot implicit linked lists.</li>
  <li>I can diagnose subtle pointer bugs from failing test symptoms and verify optimised code with differential testing and real benchmarks.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (90–120 minutes in one sitting, or split into 2 sessions — finish Tasks 1–4 until <code>lab2.test.mjs</code> is 9/9 green, then complete Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab2.test.mjs incident.test.mjs</code> reports <code>tests 13</code>, <code>pass 13</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (6 functions verified against brute-force)</code> and <code>CUSTOM-EDGE: … PASS</code> (with at least 1 custom edge case you added) and finishes cleanly with exit code 0.</li><li>You have created <code>NOTES.md</code> with 1–2 sentences on the root cause of each bug in Task 5 (cross-checked against the "Task 5 root causes" bullet in Hint 2), plus 1–2 sentences each explaining why Floyd Phase 2 meets at the cycle entry (<code>a = kL - b</code>) and why fixed-window rate limiters allow an edge burst.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ on macOS, Windows, or Linux — zero external packages, no <code>npm install</code>, no network. All starter files use native ES modules (<code>.mjs</code>) and built-in <code>node:test</code>. If you prefer TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run strip-only <code>.ts</code> files directly; older Node 22 builds need <code>node --experimental-strip-types</code>.</p>
<p><strong>Quick start (copy-and-run in 2 minutes):</strong> create a folder named <code>khoi-dau</code>, enter it, and create the 5 starter files below with the exact filenames:</p>
<pre><code class="language-bash">node --version
mkdir -p khoi-dau
cd khoi-dau</code></pre>
<p>Your working folder will have this layout:</p>
<pre><code class="language-text">khoi-dau/
├── lab2.mjs            # Tasks 1–4: 11 exported functions with TODO stubs
├── incident-buggy.mjs  # Task 5: 4 production-style functions with real bugs
├── lab2.test.mjs       # 9 unit tests for Tasks 1–4 (node:test)
├── incident.test.mjs   # 4 incident tests for Task 5 (node:test)
└── bench.mjs           # Task 6: 200 differential tests + 3 real benchmarks</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>khoi-dau/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete dsa-lab-2 starter kit (5 starter files)
# Run this inside the khoi-dau/ folder you created above

cat &gt; bench.mjs &lt;&lt;'EOF'
// Task 6 — Differential testing and real O(n^2) vs O(n) &amp; Set vs Floyd benchmarks
// Run ONLY after all 4 Tasks in lab2.mjs pass: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  findCycleEntry,
} from './lab2.mjs';

// Fixed Park-Miller PRNG for reproducible random tests
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Brute-force referees ---
function bruteBalancedTriples(readings) {
  const seen = new Set();
  const res = [];
  for (let i = 0; i &lt; readings.length; i++) {
    for (let j = i + 1; j &lt; readings.length; j++) {
      for (let k = j + 1; k &lt; readings.length; k++) {
        if (readings[i] + readings[j] + readings[k] === 0) {
          const t = [readings[i], readings[j], readings[k]].sort((a, b) =&gt; a - b);
          const key = t.join(',');
          if (!seen.has(key)) {
            seen.add(key);
            res.push(t);
          }
        }
      }
    }
  }
  return res.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

function bruteMaxCooling(heights) {
  let best = 0;
  for (let i = 0; i &lt; heights.length; i++) {
    for (let j = i + 1; j &lt; heights.length; j++) {
      const area = Math.min(heights[i], heights[j]) * (j - i);
      if (area &gt; best) best = area;
    }
  }
  return best;
}

function bruteLongestUnique(s) {
  let best = 0;
  for (let i = 0; i &lt; s.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; s.length; j++) {
      if (seen.has(s[j])) break;
      seen.add(s[j]);
      if (j - i + 1 &gt; best) best = j - i + 1;
    }
  }
  return best;
}

function bruteCountExactDistinct(arr, k) {
  let count = 0;
  for (let i = 0; i &lt; arr.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; arr.length; j++) {
      seen.add(arr[j]);
      if (seen.size === k) count++;
      else if (seen.size &gt; k) break;
    }
  }
  return count;
}

// TODO (Task 6): implement a brute-force O(n^2) referee for shortestSpanReachingLoad
// Try every starting index i and extend j until sum &gt;= minTotal; track minimum length (or 0 if none).
function bruteShortestSpan(loads, minTotal) {
  throw new Error('TODO: implement bruteShortestSpan');
}

// TODO (Task 6): add at least 1 custom edge case of your own: { loads: [...], minTotal: ... }
// Example: { loads: [4, 2, 1, 10], minTotal: 10 }
const CUSTOM_SPAN_EDGE_CASES = [
  // Add your custom edge case(s) here...
];

function findCycleEntryBySet(head) {
  const visited = new Set();
  let cur = head;
  while (cur !== null) {
    if (visited.has(cur)) return { entry: cur, setSize: visited.size };
    visited.add(cur);
    cur = cur.next;
  }
  return { entry: null, setSize: visited.size };
}

// --- Part 1: 200 random differential trials + custom edge cases ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;
  const ALPHABET = 'abcdefg';

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBalancedTriples
    const n1 = 3 + (rng() % 14);
    const readings = Array.from({ length: n1 }, () =&gt; (rng() % 13) - 6);
    assert.deepEqual(findBalancedTriples(readings), bruteBalancedTriples(readings));

    // 2. maxCoolingCapacity
    const n2 = 2 + (rng() % 25);
    const heights = Array.from({ length: n2 }, () =&gt; rng() % 50);
    assert.equal(maxCoolingCapacity(heights), bruteMaxCooling(heights));

    // 3. compactAndSortPriorities
    const n3 = rng() % 30;
    const prios = Array.from({ length: n3 }, () =&gt; rng() % 3);
    const expectedPrios = [...prios].sort((a, b) =&gt; a - b);
    const actualPrios = compactAndSortPriorities([...prios]);
    assert.deepEqual(actualPrios, expectedPrios);

    // 4. longestUniqueSessionSpan
    const n4 = rng() % 30;
    let s = '';
    for (let i = 0; i &lt; n4; i++) s += ALPHABET[rng() % ALPHABET.length];
    assert.equal(longestUniqueSessionSpan(s), bruteLongestUnique(s));

    // 5. shortestSpanReachingLoad (checked against your bruteShortestSpan referee)
    const n5 = 1 + (rng() % 30);
    const loads = Array.from({ length: n5 }, () =&gt; 1 + (rng() % 15));
    const minTotal = 1 + (rng() % 120);
    assert.equal(shortestSpanReachingLoad(loads, minTotal), bruteShortestSpan(loads, minTotal));

    // 6. countExactDistinctWindows
    const n6 = 1 + (rng() % 25);
    const sensorIds = Array.from({ length: n6 }, () =&gt; 1 + (rng() % 6));
    const k = 1 + (rng() % 5);
    assert.equal(countExactDistinctWindows(sensorIds, k), bruteCountExactDistinct(sensorIds, k));
  }

  assert.ok(
    CUSTOM_SPAN_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_SPAN_EDGE_CASES'
  );
  for (const tc of CUSTOM_SPAN_EDGE_CASES) {
    assert.equal(
      shortestSpanReachingLoad(tc.loads, tc.minTotal),
      bruteShortestSpan(tc.loads, tc.minTotal)
    );
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (6 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_SPAN_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Part 2: Real benchmarks ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  // 1. Two Pointers: Container O(n^2) vs O(n)
  for (const n of [5_000, 20_000]) {
    const rng = makeRng(101 + n);
    const heights = Array.from({ length: n }, () =&gt; 1 + (rng() % 10_000));
    const slow = measureMs(() =&gt; bruteMaxCooling(heights));
    const fast = measureMs(() =&gt; maxCoolingCapacity(heights));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[Container n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | twoPtr=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 2. Sliding Window: Shortest span worst-case (all 1s, minTotal = n / 2)
  for (const n of [5_000, 20_000]) {
    const loads = new Array(n).fill(1);
    const minTotal = Math.floor(n / 2);
    const slow = measureMs(() =&gt; bruteShortestSpan(loads, minTotal));
    const fast = measureMs(() =&gt; shortestSpanReachingLoad(loads, minTotal));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[ShortestSpan n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | window=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 3. Fast/Slow: Set O(n) space vs Floyd O(1) space on a 400,000-node rho-shaped list
  {
    const n = 400_000;
    const entryIdx = Math.floor(n / 2);
    const head = { id: 0, next: null };
    let prev = head;
    let entryNode = null;
    for (let i = 1; i &lt; n; i++) {
      const node = { id: i, next: null };
      if (i === entryIdx) entryNode = node;
      prev.next = node;
      prev = node;
    }
    prev.next = entryNode;

    const bySet = measureMs(() =&gt; findCycleEntryBySet(head));
    const byFloyd = measureMs(() =&gt; findCycleEntry(head));
    assert.equal(bySet.out.entry, entryNode);
    assert.equal(byFloyd.out, entryNode);
    const ratio = (bySet.ms / Math.max(byFloyd.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[CycleEntry n=&#36;{n}] set=&#36;{bySet.ms.toFixed(2)}ms (entries=&#36;{bySet.out.setSize}) | floyd=&#36;{byFloyd.ms.toFixed(2)}ms (extraRefs=2) | speedup=&#36;{ratio}x&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();
EOF

cat &gt; incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Task 5: Incident module with 4 real Chapter 2 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Bug 5A: Valid alphanumeric ASCII palindrome check (Lesson 2.1)
function isAsciiLetter(code) {
  return (code &gt;= 65 &amp;&amp; code &lt;= 90) || (code &gt;= 97 &amp;&amp; code &lt;= 122);
}

export function isStrictPalindromeCode(codeStr) {
  let l = 0;
  let r = codeStr.length - 1;
  while (l &lt; r) {
    while (l &lt; codeStr.length &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(l))) l++;
    while (r &gt;= 0 &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(r))) r--;
    if (codeStr[l].toLowerCase() !== codeStr[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}

// Bug 5B: Longest distinct trace with jump optimisation (Lesson 2.2)
export function longestDistinctTrace(trace) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; trace.length; r++) {
    const ch = trace[r];
    if (last.has(ch)) {
      l = last.get(ch) + 1;
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

// Bug 5C: Detect cycle in LabFlow parentId resource chain (Lesson 2.3)
// Each node has shape: { id: number, label: string, parent: Node | null }
export function hasParentChainCycle(startNode) {
  if (!startNode) return false;
  let slow = startNode;
  let fast = startNode;
  while (fast.parent !== null &amp;&amp; fast !== null) {
    slow = slow.parent;
    fast = fast.parent.parent;
    if (slow &amp;&amp; fast &amp;&amp; slow.label === fast.label) return true;
  }
  return false;
}

// Bug 5D: Check if sensor frame becomes palindrome after dropping at most 1 char (Lesson 2.4)
function isPalindromeRange(s, l, r) {
  while (l &lt; r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

export function canFixWithOneDrop(frame) {
  let l = 0;
  let r = frame.length - 1;
  while (l &lt; r) {
    if (frame[l] !== frame[r]) {
      return isPalindromeRange(frame, l + 1, r);
    }
    l++;
    r--;
  }
  return true;
}
EOF

cat &gt; incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isStrictPalindromeCode,
  longestDistinctTrace,
  hasParentChainCycle,
  canFixWithOneDrop,
} from './incident-buggy.mjs';

test('Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count', () =&gt; {
  assert.equal(isStrictPalindromeCode('Lab-02:20-baL'), true);
  // Punctuation-only string must NOT walk out of bounds
  assert.equal(isStrictPalindromeCode('---:::'), true);
  // Digits MUST count (ignoring digits would falsely return true)
  assert.equal(isStrictPalindromeCode('7A'), false);
  assert.equal(isStrictPalindromeCode('9Z0'), false);
  assert.equal(isStrictPalindromeCode('0A0'), true);
});

test('Task 5B — longestDistinctTrace: left pointer must never jump backwards', () =&gt; {
  assert.equal(longestDistinctTrace('rkkvzr'), 4); // "kvzr", not 5
  assert.equal(longestDistinctTrace('xyyux'), 3); // "yux", not 4
  assert.equal(longestDistinctTrace('mnopmn'), 4);
  assert.equal(longestDistinctTrace(''), 0);
});

test('Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label)', () =&gt; {
  // Even-length acyclic chain (4 nodes, distinct labels) — catches fast.parent before fast
  const r1 = { id: 1, label: 'Root', parent: null };
  const r2 = { id: 2, label: 'Dept', parent: r1 };
  const r3 = { id: 3, label: 'Lab', parent: r2 };
  const r4 = { id: 4, label: 'Rack', parent: r3 };
  assert.equal(hasParentChainCycle(r4), false);

  // Acyclic chain with duplicate labels ("Archive") — catches slow.label === fast.label
  const d1 = { id: 5, label: 'Root', parent: null };
  const d2 = { id: 6, label: 'Archive', parent: d1 };
  const d3 = { id: 7, label: 'Archive', parent: d2 };
  const d4 = { id: 8, label: 'Notes', parent: d3 };
  assert.equal(hasParentChainCycle(d4), false);

  // Real corrupted cycle: A -&gt; B -&gt; C -&gt; B
  const a = { id: 10, label: 'LabA', parent: null };
  const b = { id: 11, label: 'LabB', parent: null };
  const c = { id: 12, label: 'LabC', parent: null };
  a.parent = b;
  b.parent = c;
  c.parent = b;
  assert.equal(hasParentChainCycle(a), true);
  assert.equal(hasParentChainCycle(null), false);
});

test('Task 5D — canFixWithOneDrop: branch both left and right at first mismatch', () =&gt; {
  // Only dropping right ('y' -&gt; "xpp x") works; dropping left ('p' -&gt; "xpy x") fails
  assert.equal(canFixWithOneDrop('xppyx'), true);
  assert.equal(canFixWithOneDrop('kmmnk'), true);
  // Only dropping left works
  assert.equal(canFixWithOneDrop('xyppx'), true);
  // Already palindrome and impossible cases
  assert.equal(canFixWithOneDrop('radar'), true);
  assert.equal(canFixWithOneDrop('abcdef'), false);
});
EOF

cat &gt; lab2.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1–4 (Chapter 2: Two Pointers, Sliding Window &amp; Fast/Slow)
// Run tests: node --test --test-reporter=spec lab2.test.mjs

// --- Task 1: Two Pointers (Converging &amp; 3-Way Partition) ---

export function findBalancedTriples(readings) {
  // TODO: copy input, sort numerically, fix a[i], two-pointer for -a[i], deduplicate at i, l, r
  throw new Error('TODO: implement findBalancedTriples');
}

export function maxCoolingCapacity(barrierHeights) {
  // TODO: converging pointers l = 0, r = n - 1; move the shorter wall each step
  throw new Error('TODO: implement maxCoolingCapacity');
}

export function compactAndSortPriorities(priorities) {
  // TODO: Dutch National Flag (lo, mid, hi) in-place in 1 pass; return priorities
  throw new Error('TODO: implement compactAndSortPriorities');
}

// --- Task 2: Sliding Window (Fixed, Variable Longest, Variable Shortest) ---

export function maxWindowPowerSum(watts, k) {
  // TODO: fixed window of size k; one enters, one leaves; return null if k &lt;= 0 || k &gt; watts.length
  throw new Error('TODO: implement maxWindowPowerSum');
}

export function longestUniqueSessionSpan(events) {
  // TODO: variable longest window with Map of last seen index; jump with Math.max(l, prev + 1)
  throw new Error('TODO: implement longestUniqueSessionSpan');
}

export function shortestSpanReachingLoad(loads, minTotal) {
  // TODO: variable shortest window (all positive loads); shrink while sum &gt;= minTotal, record inside while
  throw new Error('TODO: implement shortestSpanReachingLoad');
}

// --- Task 3: Counting Windows &amp; Rate Limiter Simulation ---

export function countExactDistinctWindows(sensorIds, k) {
  // TODO: atMost(sensorIds, k) - atMost(sensorIds, k - 1); delete keys when count reaches 0
  throw new Error('TODO: implement countExactDistinctWindows');
}

export function simulateRateLimiters(timestampsMs, windowMs, limit) {
  // TODO: return { fixedClockAccepted, slidingLogAccepted }
  // fixedClock: bucket = Math.floor(t / windowMs), accept up to limit per bucket
  // slidingLog: monotonic head pointer on accepted timestamps; evict while log[head] &lt;= t - windowMs
  throw new Error('TODO: implement simulateRateLimiters');
}

// --- Task 4: Fast &amp; Slow Pointers (Floyd Cycle Entry, First Middle, Implicit List) ---

export function findCycleEntry(head) {
  // TODO: Floyd Phase 1 (slow/fast from head, check fast &amp;&amp; fast.next, compare by reference),
  // then Phase 2 (one pointer from head, one from meeting point, step 1 each)
  throw new Error('TODO: implement findCycleEntry');
}

export function splitAtFirstMiddle(head) {
  // TODO: return first middle node (null if empty); loop while (fast.next &amp;&amp; fast.next.next)
  throw new Error('TODO: implement splitAtFirstMiddle');
}

export function findDuplicateSensorSlot(nums) {
  // TODO: Floyd on implicit linked list i -&gt; nums[i] without mutating nums, O(1) space
  throw new Error('TODO: implement findDuplicateSensorSlot');
}
EOF

cat &gt; lab2.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  maxWindowPowerSum,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  simulateRateLimiters,
  findCycleEntry,
  splitAtFirstMiddle,
  findDuplicateSensorSlot,
} from './lab2.mjs';

function buildList(values, cyclePos = -1) {
  if (values.length === 0) return { head: null, nodes: [] };
  const nodes = values.map((id) =&gt; ({ id, next: null }));
  for (let i = 0; i &lt; nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  if (cyclePos &gt;= 0) {
    nodes[nodes.length - 1].next = nodes[cyclePos];
  }
  return { head: nodes[0], nodes };
}

test('Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability', () =&gt; {
  const raw = [-10, 4, 6, -4, 0, 4, -4, 10, 0, 0];
  const snapshot = JSON.stringify(raw);
  assert.deepEqual(findBalancedTriples(raw), [
    [-10, 0, 10],
    [-10, 4, 6],
    [-4, 0, 4],
    [0, 0, 0],
  ]);
  assert.equal(JSON.stringify(raw), snapshot);
  // All duplicates yielding one unique triple
  assert.deepEqual(findBalancedTriples([-3, 1, 1, 2, 2]), [[-3, 1, 2]]);
  // Positive-only early exit and short input
  assert.deepEqual(findBalancedTriples([1, 2, 3, 4]), []);
  assert.deepEqual(findBalancedTriples([0, 0]), []);
});

test('Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties', () =&gt; {
  assert.equal(maxCoolingCapacity([3, 9, 5, 2, 8, 4, 7]), 35); // walls 9 (idx 1) and 7 (idx 6) -&gt; 7 * 5 = 35
  assert.equal(maxCoolingCapacity([2, 100, 100, 2]), 100);
  assert.equal(maxCoolingCapacity([5, 5]), 5);
  assert.equal(maxCoolingCapacity([0, 0, 0]), 0);
});

test('Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition', () =&gt; {
  const arr = [2, 0, 1, 2, 0, 2, 1, 0];
  const ret = compactAndSortPriorities(arr);
  assert.equal(ret, arr); // must mutate and return same array reference
  assert.deepEqual(arr, [0, 0, 0, 1, 1, 2, 2, 2]);

  // Edge cases: missing group 1, single element, all equal
  assert.deepEqual(compactAndSortPriorities([2, 0, 2, 0]), [0, 0, 2, 2]);
  assert.deepEqual(compactAndSortPriorities([1]), [1]);
  assert.deepEqual(compactAndSortPriorities([]), []);
});

test('Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k', () =&gt; {
  // Windows of size 3: [15,-4,22]=33, [-4,22,8]=26, [22,8,-10]=20, [8,-10,30]=28, [-10,30,5]=25
  assert.equal(maxWindowPowerSum([15, -4, 22, 8, -10, 30, 5], 3), 33);
  assert.equal(maxWindowPowerSum([-8, -3, -5, -2, -9], 2), -7); // [-5, -2] = -7
  assert.equal(maxWindowPowerSum([4, 9], 2), 13);
  assert.equal(maxWindowPowerSum([4, 9], 3), null);
  assert.equal(maxWindowPowerSum([4, 9], 0), null);
});

test('Task 2 — longestUniqueSessionSpan: variable longest window with safe jump', () =&gt; {
  assert.equal(longestUniqueSessionSpan('rkkvzr'), 4); // "kvzr"
  assert.equal(longestUniqueSessionSpan('xyyux'), 3); // "yux"
  assert.equal(longestUniqueSessionSpan('abcdef'), 6);
  assert.equal(longestUniqueSessionSpan('zzzz'), 1);
  assert.equal(longestUniqueSessionSpan(''), 0);
});

test('Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while)', () =&gt; {
  assert.equal(shortestSpanReachingLoad([3, 1, 4, 2, 5, 2], 7), 2); // [2, 5] or [5, 2]
  assert.equal(shortestSpanReachingLoad([1, 1, 1, 9, 1], 9), 1); // [9]
  assert.equal(shortestSpanReachingLoad([2, 2, 2], 10), 0); // impossible
  assert.equal(shortestSpanReachingLoad([], 5), 0);
});

test('Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion', () =&gt; {
  // [7, 8, 7, 8, 9], k=2 =&gt; [7,8],[7,8,7],[7,8,7,8],[8,7],[8,7,8],[7,8],[8,9] =&gt; 7
  assert.equal(countExactDistinctWindows([7, 8, 7, 8, 9], 2), 7);
  // [4, 4, 4], k=1 =&gt; 6 subarrays; k=2 =&gt; 0
  assert.equal(countExactDistinctWindows([4, 4, 4], 1), 6);
  assert.equal(countExactDistinctWindows([4, 4, 4], 2), 0);
  assert.equal(countExactDistinctWindows([1, 2, 3], 0), 0);
});

test('Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary', () =&gt; {
  // Normal traffic: 1 request every 8,000 ms (7.5 req/min &lt;= limit 8 per 60,000 ms)
  const steady = Array.from({ length: 12 }, (_, i) =&gt; i * 8000);
  assert.deepEqual(simulateRateLimiters(steady, 60_000, 8), {
    fixedClockAccepted: 12,
    slidingLogAccepted: 12,
  });

  // Edge burst: 8 requests at 59,920..59,990 ms + 8 requests at 60,000..60,070 ms (16 in 150ms)
  const burst = [
    59_920, 59_930, 59_940, 59_950, 59_960, 59_970, 59_980, 59_990,
    60_000, 60_010, 60_020, 60_030, 60_040, 60_050, 60_060, 60_070,
  ];
  assert.deepEqual(simulateRateLimiters(burst, 60_000, 8), {
    fixedClockAccepted: 16,
    slidingLogAccepted: 8,
  });
});

test('Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate', () =&gt; {
  // Cycle starting at index 3 (a = 3, L = 4) with duplicate node ids!
  const { head: cycHead, nodes: cycNodes } = buildList([5, 5, 5, 9, 5, 5, 9], 3);
  assert.equal(findCycleEntry(cycHead), cycNodes[3]);

  // Cycle starting right at head (a = 0)
  const { head: headLoop, nodes: loopNodes } = buildList([1, 2], 0);
  assert.equal(findCycleEntry(headLoop), loopNodes[0]);

  // Acyclic list with identical ids (must NOT report false cycle)
  const { head: dupIdsHead } = buildList([7, 7, 7, 7], -1);
  assert.equal(findCycleEntry(dupIdsHead), null);
  assert.equal(findCycleEntry(null), null);

  // First middle: even length 4 -&gt; index 1 (id 20); odd length 5 -&gt; index 2 (id 30)
  const { head: evenHead, nodes: evenNodes } = buildList([10, 20, 30, 40]);
  assert.equal(splitAtFirstMiddle(evenHead), evenNodes[1]);
  const { head: oddHead, nodes: oddNodes } = buildList([10, 20, 30, 40, 50]);
  assert.equal(splitAtFirstMiddle(oddHead), oddNodes[2]);
  assert.equal(splitAtFirstMiddle(null), null);

  // Implicit list: duplicate slot without mutating array
  const slots = [3, 1, 4, 2, 5, 2];
  const snapshot = JSON.stringify(slots);
  assert.equal(findDuplicateSensorSlot(slots), 2);
  assert.equal(JSON.stringify(slots), snapshot);
  assert.equal(findDuplicateSensorSlot([2, 2, 2, 2, 2]), 2);
});
EOF</code></pre>


<p><strong>1. Create <code>khoi-dau/lab2.mjs</code></strong> (starter skeleton with all 11 function signatures):</p>
<pre><code class="language-javascript">// LabFlow — Starter skeleton for Tasks 1–4 (Chapter 2: Two Pointers, Sliding Window &amp; Fast/Slow)
// Run tests: node --test --test-reporter=spec lab2.test.mjs

// --- Task 1: Two Pointers (Converging &amp; 3-Way Partition) ---

export function findBalancedTriples(readings) {
  // TODO: copy input, sort numerically, fix a[i], two-pointer for -a[i], deduplicate at i, l, r
  throw new Error('TODO: implement findBalancedTriples');
}

export function maxCoolingCapacity(barrierHeights) {
  // TODO: converging pointers l = 0, r = n - 1; move the shorter wall each step
  throw new Error('TODO: implement maxCoolingCapacity');
}

export function compactAndSortPriorities(priorities) {
  // TODO: Dutch National Flag (lo, mid, hi) in-place in 1 pass; return priorities
  throw new Error('TODO: implement compactAndSortPriorities');
}

// --- Task 2: Sliding Window (Fixed, Variable Longest, Variable Shortest) ---

export function maxWindowPowerSum(watts, k) {
  // TODO: fixed window of size k; one enters, one leaves; return null if k &lt;= 0 || k &gt; watts.length
  throw new Error('TODO: implement maxWindowPowerSum');
}

export function longestUniqueSessionSpan(events) {
  // TODO: variable longest window with Map of last seen index; jump with Math.max(l, prev + 1)
  throw new Error('TODO: implement longestUniqueSessionSpan');
}

export function shortestSpanReachingLoad(loads, minTotal) {
  // TODO: variable shortest window (all positive loads); shrink while sum &gt;= minTotal, record inside while
  throw new Error('TODO: implement shortestSpanReachingLoad');
}

// --- Task 3: Counting Windows &amp; Rate Limiter Simulation ---

export function countExactDistinctWindows(sensorIds, k) {
  // TODO: atMost(sensorIds, k) - atMost(sensorIds, k - 1); delete keys when count reaches 0
  throw new Error('TODO: implement countExactDistinctWindows');
}

export function simulateRateLimiters(timestampsMs, windowMs, limit) {
  // TODO: return { fixedClockAccepted, slidingLogAccepted }
  // fixedClock: bucket = Math.floor(t / windowMs), accept up to limit per bucket
  // slidingLog: monotonic head pointer on accepted timestamps; evict while log[head] &lt;= t - windowMs
  throw new Error('TODO: implement simulateRateLimiters');
}

// --- Task 4: Fast &amp; Slow Pointers (Floyd Cycle Entry, First Middle, Implicit List) ---

export function findCycleEntry(head) {
  // TODO: Floyd Phase 1 (slow/fast from head, check fast &amp;&amp; fast.next, compare by reference),
  // then Phase 2 (one pointer from head, one from meeting point, step 1 each)
  throw new Error('TODO: implement findCycleEntry');
}

export function splitAtFirstMiddle(head) {
  // TODO: return first middle node (null if empty); loop while (fast.next &amp;&amp; fast.next.next)
  throw new Error('TODO: implement splitAtFirstMiddle');
}

export function findDuplicateSensorSlot(nums) {
  // TODO: Floyd on implicit linked list i -&gt; nums[i] without mutating nums, O(1) space
  throw new Error('TODO: implement findDuplicateSensorSlot');
}</code></pre>
<p><strong>2. Create the remaining 4 starter files</strong> inside <code>khoi-dau/</code> by expanding each block below and copying its contents verbatim:</p>
<details><summary>Starter file: <code>khoi-dau/incident-buggy.mjs</code> (Task 5 — 4 buggy functions)</summary>
<pre><code class="language-javascript">// LabFlow — Task 5: Incident module with 4 real Chapter 2 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Bug 5A: Valid alphanumeric ASCII palindrome check (Lesson 2.1)
function isAsciiLetter(code) {
  return (code &gt;= 65 &amp;&amp; code &lt;= 90) || (code &gt;= 97 &amp;&amp; code &lt;= 122);
}

export function isStrictPalindromeCode(codeStr) {
  let l = 0;
  let r = codeStr.length - 1;
  while (l &lt; r) {
    while (l &lt; codeStr.length &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(l))) l++;
    while (r &gt;= 0 &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(r))) r--;
    if (codeStr[l].toLowerCase() !== codeStr[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}

// Bug 5B: Longest distinct trace with jump optimisation (Lesson 2.2)
export function longestDistinctTrace(trace) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; trace.length; r++) {
    const ch = trace[r];
    if (last.has(ch)) {
      l = last.get(ch) + 1;
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

// Bug 5C: Detect cycle in LabFlow parentId resource chain (Lesson 2.3)
// Each node has shape: { id: number, label: string, parent: Node | null }
export function hasParentChainCycle(startNode) {
  if (!startNode) return false;
  let slow = startNode;
  let fast = startNode;
  while (fast.parent !== null &amp;&amp; fast !== null) {
    slow = slow.parent;
    fast = fast.parent.parent;
    if (slow &amp;&amp; fast &amp;&amp; slow.label === fast.label) return true;
  }
  return false;
}

// Bug 5D: Check if sensor frame becomes palindrome after dropping at most 1 char (Lesson 2.4)
function isPalindromeRange(s, l, r) {
  while (l &lt; r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

export function canFixWithOneDrop(frame) {
  let l = 0;
  let r = frame.length - 1;
  while (l &lt; r) {
    if (frame[l] !== frame[r]) {
      return isPalindromeRange(frame, l + 1, r);
    }
    l++;
    r--;
  }
  return true;
}</code></pre>
</details>
<details><summary>Starter file: <code>khoi-dau/lab2.test.mjs</code> (Tasks 1–4 unit tests)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  maxWindowPowerSum,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  simulateRateLimiters,
  findCycleEntry,
  splitAtFirstMiddle,
  findDuplicateSensorSlot,
} from './lab2.mjs';

function buildList(values, cyclePos = -1) {
  if (values.length === 0) return { head: null, nodes: [] };
  const nodes = values.map((id) =&gt; ({ id, next: null }));
  for (let i = 0; i &lt; nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  if (cyclePos &gt;= 0) {
    nodes[nodes.length - 1].next = nodes[cyclePos];
  }
  return { head: nodes[0], nodes };
}

test('Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability', () =&gt; {
  const raw = [-10, 4, 6, -4, 0, 4, -4, 10, 0, 0];
  const snapshot = JSON.stringify(raw);
  assert.deepEqual(findBalancedTriples(raw), [
    [-10, 0, 10],
    [-10, 4, 6],
    [-4, 0, 4],
    [0, 0, 0],
  ]);
  assert.equal(JSON.stringify(raw), snapshot);
  // All duplicates yielding one unique triple
  assert.deepEqual(findBalancedTriples([-3, 1, 1, 2, 2]), [[-3, 1, 2]]);
  // Positive-only early exit and short input
  assert.deepEqual(findBalancedTriples([1, 2, 3, 4]), []);
  assert.deepEqual(findBalancedTriples([0, 0]), []);
});

test('Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties', () =&gt; {
  assert.equal(maxCoolingCapacity([3, 9, 5, 2, 8, 4, 7]), 35); // walls 9 (idx 1) and 7 (idx 6) -&gt; 7 * 5 = 35
  assert.equal(maxCoolingCapacity([2, 100, 100, 2]), 100);
  assert.equal(maxCoolingCapacity([5, 5]), 5);
  assert.equal(maxCoolingCapacity([0, 0, 0]), 0);
});

test('Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition', () =&gt; {
  const arr = [2, 0, 1, 2, 0, 2, 1, 0];
  const ret = compactAndSortPriorities(arr);
  assert.equal(ret, arr); // must mutate and return same array reference
  assert.deepEqual(arr, [0, 0, 0, 1, 1, 2, 2, 2]);

  // Edge cases: missing group 1, single element, all equal
  assert.deepEqual(compactAndSortPriorities([2, 0, 2, 0]), [0, 0, 2, 2]);
  assert.deepEqual(compactAndSortPriorities([1]), [1]);
  assert.deepEqual(compactAndSortPriorities([]), []);
});

test('Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k', () =&gt; {
  // Windows of size 3: [15,-4,22]=33, [-4,22,8]=26, [22,8,-10]=20, [8,-10,30]=28, [-10,30,5]=25
  assert.equal(maxWindowPowerSum([15, -4, 22, 8, -10, 30, 5], 3), 33);
  assert.equal(maxWindowPowerSum([-8, -3, -5, -2, -9], 2), -7); // [-5, -2] = -7
  assert.equal(maxWindowPowerSum([4, 9], 2), 13);
  assert.equal(maxWindowPowerSum([4, 9], 3), null);
  assert.equal(maxWindowPowerSum([4, 9], 0), null);
});

test('Task 2 — longestUniqueSessionSpan: variable longest window with safe jump', () =&gt; {
  assert.equal(longestUniqueSessionSpan('rkkvzr'), 4); // "kvzr"
  assert.equal(longestUniqueSessionSpan('xyyux'), 3); // "yux"
  assert.equal(longestUniqueSessionSpan('abcdef'), 6);
  assert.equal(longestUniqueSessionSpan('zzzz'), 1);
  assert.equal(longestUniqueSessionSpan(''), 0);
});

test('Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while)', () =&gt; {
  assert.equal(shortestSpanReachingLoad([3, 1, 4, 2, 5, 2], 7), 2); // [2, 5] or [5, 2]
  assert.equal(shortestSpanReachingLoad([1, 1, 1, 9, 1], 9), 1); // [9]
  assert.equal(shortestSpanReachingLoad([2, 2, 2], 10), 0); // impossible
  assert.equal(shortestSpanReachingLoad([], 5), 0);
});

test('Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion', () =&gt; {
  // [7, 8, 7, 8, 9], k=2 =&gt; [7,8],[7,8,7],[7,8,7,8],[8,7],[8,7,8],[7,8],[8,9] =&gt; 7
  assert.equal(countExactDistinctWindows([7, 8, 7, 8, 9], 2), 7);
  // [4, 4, 4], k=1 =&gt; 6 subarrays; k=2 =&gt; 0
  assert.equal(countExactDistinctWindows([4, 4, 4], 1), 6);
  assert.equal(countExactDistinctWindows([4, 4, 4], 2), 0);
  assert.equal(countExactDistinctWindows([1, 2, 3], 0), 0);
});

test('Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary', () =&gt; {
  // Normal traffic: 1 request every 8,000 ms (7.5 req/min &lt;= limit 8 per 60,000 ms)
  const steady = Array.from({ length: 12 }, (_, i) =&gt; i * 8000);
  assert.deepEqual(simulateRateLimiters(steady, 60_000, 8), {
    fixedClockAccepted: 12,
    slidingLogAccepted: 12,
  });

  // Edge burst: 8 requests at 59,920..59,990 ms + 8 requests at 60,000..60,070 ms (16 in 150ms)
  const burst = [
    59_920, 59_930, 59_940, 59_950, 59_960, 59_970, 59_980, 59_990,
    60_000, 60_010, 60_020, 60_030, 60_040, 60_050, 60_060, 60_070,
  ];
  assert.deepEqual(simulateRateLimiters(burst, 60_000, 8), {
    fixedClockAccepted: 16,
    slidingLogAccepted: 8,
  });
});

test('Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate', () =&gt; {
  // Cycle starting at index 3 (a = 3, L = 4) with duplicate node ids!
  const { head: cycHead, nodes: cycNodes } = buildList([5, 5, 5, 9, 5, 5, 9], 3);
  assert.equal(findCycleEntry(cycHead), cycNodes[3]);

  // Cycle starting right at head (a = 0)
  const { head: headLoop, nodes: loopNodes } = buildList([1, 2], 0);
  assert.equal(findCycleEntry(headLoop), loopNodes[0]);

  // Acyclic list with identical ids (must NOT report false cycle)
  const { head: dupIdsHead } = buildList([7, 7, 7, 7], -1);
  assert.equal(findCycleEntry(dupIdsHead), null);
  assert.equal(findCycleEntry(null), null);

  // First middle: even length 4 -&gt; index 1 (id 20); odd length 5 -&gt; index 2 (id 30)
  const { head: evenHead, nodes: evenNodes } = buildList([10, 20, 30, 40]);
  assert.equal(splitAtFirstMiddle(evenHead), evenNodes[1]);
  const { head: oddHead, nodes: oddNodes } = buildList([10, 20, 30, 40, 50]);
  assert.equal(splitAtFirstMiddle(oddHead), oddNodes[2]);
  assert.equal(splitAtFirstMiddle(null), null);

  // Implicit list: duplicate slot without mutating array
  const slots = [3, 1, 4, 2, 5, 2];
  const snapshot = JSON.stringify(slots);
  assert.equal(findDuplicateSensorSlot(slots), 2);
  assert.equal(JSON.stringify(slots), snapshot);
  assert.equal(findDuplicateSensorSlot([2, 2, 2, 2, 2]), 2);
});</code></pre>
</details>
<details><summary>Starter file: <code>khoi-dau/incident.test.mjs</code> (Task 5 incident tests)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isStrictPalindromeCode,
  longestDistinctTrace,
  hasParentChainCycle,
  canFixWithOneDrop,
} from './incident-buggy.mjs';

test('Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count', () =&gt; {
  assert.equal(isStrictPalindromeCode('Lab-02:20-baL'), true);
  // Punctuation-only string must NOT walk out of bounds
  assert.equal(isStrictPalindromeCode('---:::'), true);
  // Digits MUST count (ignoring digits would falsely return true)
  assert.equal(isStrictPalindromeCode('7A'), false);
  assert.equal(isStrictPalindromeCode('9Z0'), false);
  assert.equal(isStrictPalindromeCode('0A0'), true);
});

test('Task 5B — longestDistinctTrace: left pointer must never jump backwards', () =&gt; {
  assert.equal(longestDistinctTrace('rkkvzr'), 4); // "kvzr", not 5
  assert.equal(longestDistinctTrace('xyyux'), 3); // "yux", not 4
  assert.equal(longestDistinctTrace('mnopmn'), 4);
  assert.equal(longestDistinctTrace(''), 0);
});

test('Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label)', () =&gt; {
  // Even-length acyclic chain (4 nodes, distinct labels) — catches fast.parent before fast
  const r1 = { id: 1, label: 'Root', parent: null };
  const r2 = { id: 2, label: 'Dept', parent: r1 };
  const r3 = { id: 3, label: 'Lab', parent: r2 };
  const r4 = { id: 4, label: 'Rack', parent: r3 };
  assert.equal(hasParentChainCycle(r4), false);

  // Acyclic chain with duplicate labels ("Archive") — catches slow.label === fast.label
  const d1 = { id: 5, label: 'Root', parent: null };
  const d2 = { id: 6, label: 'Archive', parent: d1 };
  const d3 = { id: 7, label: 'Archive', parent: d2 };
  const d4 = { id: 8, label: 'Notes', parent: d3 };
  assert.equal(hasParentChainCycle(d4), false);

  // Real corrupted cycle: A -&gt; B -&gt; C -&gt; B
  const a = { id: 10, label: 'LabA', parent: null };
  const b = { id: 11, label: 'LabB', parent: null };
  const c = { id: 12, label: 'LabC', parent: null };
  a.parent = b;
  b.parent = c;
  c.parent = b;
  assert.equal(hasParentChainCycle(a), true);
  assert.equal(hasParentChainCycle(null), false);
});

test('Task 5D — canFixWithOneDrop: branch both left and right at first mismatch', () =&gt; {
  // Only dropping right ('y' -&gt; "xpp x") works; dropping left ('p' -&gt; "xpy x") fails
  assert.equal(canFixWithOneDrop('xppyx'), true);
  assert.equal(canFixWithOneDrop('kmmnk'), true);
  // Only dropping left works
  assert.equal(canFixWithOneDrop('xyppx'), true);
  // Already palindrome and impossible cases
  assert.equal(canFixWithOneDrop('radar'), true);
  assert.equal(canFixWithOneDrop('abcdef'), false);
});</code></pre>
</details>
<details><summary>Starter file: <code>khoi-dau/bench.mjs</code> (Task 6 differential tests &amp; benchmarks)</summary>
<pre><code class="language-javascript">// Task 6 — Differential testing and real O(n^2) vs O(n) &amp; Set vs Floyd benchmarks
// Run ONLY after all 4 Tasks in lab2.mjs pass: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  findCycleEntry,
} from './lab2.mjs';

// Fixed Park-Miller PRNG for reproducible random tests
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Brute-force referees ---
function bruteBalancedTriples(readings) {
  const seen = new Set();
  const res = [];
  for (let i = 0; i &lt; readings.length; i++) {
    for (let j = i + 1; j &lt; readings.length; j++) {
      for (let k = j + 1; k &lt; readings.length; k++) {
        if (readings[i] + readings[j] + readings[k] === 0) {
          const t = [readings[i], readings[j], readings[k]].sort((a, b) =&gt; a - b);
          const key = t.join(',');
          if (!seen.has(key)) {
            seen.add(key);
            res.push(t);
          }
        }
      }
    }
  }
  return res.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

function bruteMaxCooling(heights) {
  let best = 0;
  for (let i = 0; i &lt; heights.length; i++) {
    for (let j = i + 1; j &lt; heights.length; j++) {
      const area = Math.min(heights[i], heights[j]) * (j - i);
      if (area &gt; best) best = area;
    }
  }
  return best;
}

function bruteLongestUnique(s) {
  let best = 0;
  for (let i = 0; i &lt; s.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; s.length; j++) {
      if (seen.has(s[j])) break;
      seen.add(s[j]);
      if (j - i + 1 &gt; best) best = j - i + 1;
    }
  }
  return best;
}

function bruteCountExactDistinct(arr, k) {
  let count = 0;
  for (let i = 0; i &lt; arr.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; arr.length; j++) {
      seen.add(arr[j]);
      if (seen.size === k) count++;
      else if (seen.size &gt; k) break;
    }
  }
  return count;
}

// TODO (Task 6): implement a brute-force O(n^2) referee for shortestSpanReachingLoad
// Try every starting index i and extend j until sum &gt;= minTotal; track minimum length (or 0 if none).
function bruteShortestSpan(loads, minTotal) {
  throw new Error('TODO: implement bruteShortestSpan');
}

// TODO (Task 6): add at least 1 custom edge case of your own: { loads: [...], minTotal: ... }
// Example: { loads: [4, 2, 1, 10], minTotal: 10 }
const CUSTOM_SPAN_EDGE_CASES = [
  // Add your custom edge case(s) here...
];

function findCycleEntryBySet(head) {
  const visited = new Set();
  let cur = head;
  while (cur !== null) {
    if (visited.has(cur)) return { entry: cur, setSize: visited.size };
    visited.add(cur);
    cur = cur.next;
  }
  return { entry: null, setSize: visited.size };
}

// --- Part 1: 200 random differential trials + custom edge cases ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;
  const ALPHABET = 'abcdefg';

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBalancedTriples
    const n1 = 3 + (rng() % 14);
    const readings = Array.from({ length: n1 }, () =&gt; (rng() % 13) - 6);
    assert.deepEqual(findBalancedTriples(readings), bruteBalancedTriples(readings));

    // 2. maxCoolingCapacity
    const n2 = 2 + (rng() % 25);
    const heights = Array.from({ length: n2 }, () =&gt; rng() % 50);
    assert.equal(maxCoolingCapacity(heights), bruteMaxCooling(heights));

    // 3. compactAndSortPriorities
    const n3 = rng() % 30;
    const prios = Array.from({ length: n3 }, () =&gt; rng() % 3);
    const expectedPrios = [...prios].sort((a, b) =&gt; a - b);
    const actualPrios = compactAndSortPriorities([...prios]);
    assert.deepEqual(actualPrios, expectedPrios);

    // 4. longestUniqueSessionSpan
    const n4 = rng() % 30;
    let s = '';
    for (let i = 0; i &lt; n4; i++) s += ALPHABET[rng() % ALPHABET.length];
    assert.equal(longestUniqueSessionSpan(s), bruteLongestUnique(s));

    // 5. shortestSpanReachingLoad (checked against your bruteShortestSpan referee)
    const n5 = 1 + (rng() % 30);
    const loads = Array.from({ length: n5 }, () =&gt; 1 + (rng() % 15));
    const minTotal = 1 + (rng() % 120);
    assert.equal(shortestSpanReachingLoad(loads, minTotal), bruteShortestSpan(loads, minTotal));

    // 6. countExactDistinctWindows
    const n6 = 1 + (rng() % 25);
    const sensorIds = Array.from({ length: n6 }, () =&gt; 1 + (rng() % 6));
    const k = 1 + (rng() % 5);
    assert.equal(countExactDistinctWindows(sensorIds, k), bruteCountExactDistinct(sensorIds, k));
  }

  assert.ok(
    CUSTOM_SPAN_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_SPAN_EDGE_CASES'
  );
  for (const tc of CUSTOM_SPAN_EDGE_CASES) {
    assert.equal(
      shortestSpanReachingLoad(tc.loads, tc.minTotal),
      bruteShortestSpan(tc.loads, tc.minTotal)
    );
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (6 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_SPAN_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Part 2: Real benchmarks ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  // 1. Two Pointers: Container O(n^2) vs O(n)
  for (const n of [5_000, 20_000]) {
    const rng = makeRng(101 + n);
    const heights = Array.from({ length: n }, () =&gt; 1 + (rng() % 10_000));
    const slow = measureMs(() =&gt; bruteMaxCooling(heights));
    const fast = measureMs(() =&gt; maxCoolingCapacity(heights));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[Container n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | twoPtr=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 2. Sliding Window: Shortest span worst-case (all 1s, minTotal = n / 2)
  for (const n of [5_000, 20_000]) {
    const loads = new Array(n).fill(1);
    const minTotal = Math.floor(n / 2);
    const slow = measureMs(() =&gt; bruteShortestSpan(loads, minTotal));
    const fast = measureMs(() =&gt; shortestSpanReachingLoad(loads, minTotal));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[ShortestSpan n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | window=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 3. Fast/Slow: Set O(n) space vs Floyd O(1) space on a 400,000-node rho-shaped list
  {
    const n = 400_000;
    const entryIdx = Math.floor(n / 2);
    const head = { id: 0, next: null };
    let prev = head;
    let entryNode = null;
    for (let i = 1; i &lt; n; i++) {
      const node = { id: i, next: null };
      if (i === entryIdx) entryNode = node;
      prev.next = node;
      prev = node;
    }
    prev.next = entryNode;

    const bySet = measureMs(() =&gt; findCycleEntryBySet(head));
    const byFloyd = measureMs(() =&gt; findCycleEntry(head));
    assert.equal(bySet.out.entry, entryNode);
    assert.equal(byFloyd.out, entryNode);
    const ratio = (bySet.ms / Math.max(byFloyd.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[CycleEntry n=&#36;{n}] set=&#36;{bySet.ms.toFixed(2)}ms (entries=&#36;{bySet.out.setSize}) | floyd=&#36;{byFloyd.ms.toFixed(2)}ms (extraRefs=2) | speedup=&#36;{ratio}x&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();</code></pre>
</details>
<p><strong>3. Run a sanity check</strong> from inside <code>khoi-dau/</code> to confirm the files are wired up (all 9 tests in <code>lab2.test.mjs</code> should fail with <code>TODO</code> right now):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab2.test.mjs</code></pre>
<div class="out">✖ Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability (0.513917ms)
✖ Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties (0.067ms)
✖ Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition (0.129375ms)
✖ Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k (0.071125ms)
✖ Task 2 — longestUniqueSessionSpan: variable longest window with safe jump (0.066209ms)
✖ Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while) (0.060666ms)
✖ Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion (0.052833ms)
✖ Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary (0.06725ms)
✖ Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate (0.150708ms)
ℹ tests 9
ℹ suites 0
ℹ pass 0
ℹ fail 9
…
  Error: TODO: implement findBalancedTriples</div>
<p><em>Timing note:</em> millisecond numbers like <code>(0.513917ms)</code> depend on CPU load and will differ on your machine. Always judge pass/fail by the <code>pass</code> and <code>fail</code> counters, never by raw milliseconds.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Tasks 1–4 in lab2.mjs</span><span class="lz-d">Implement each group of functions and run filtered tests to turn Tasks 1 through 4 green one by one.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Task 5 in incident-buggy.mjs</span><span class="lz-d">Run the failing incident suite, diagnose all 4 real symptoms, and patch each root cause cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Task 6 in bench.mjs</span><span class="lz-d">Write your brute-force referee and custom edge case, pass 200 differential trials, and read real speedup ratios.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Converging two pointers and 3-way in-place partitioning (Lessons 2.1 &amp; 2.4)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-1-hai-con-tro">Lesson 2.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-4-luyen">Lesson 2.4</a> show how monotonic pointers collapse O(n³) and O(n²) scans into one pass — provided you copy before sorting, deduplicate in every position, and maintain an explicit invariant.</p>
<p><strong>What to implement in <code>lab2.mjs</code>:</strong></p>
<ol>
  <li><code>findBalancedTriples(readings)</code>: return all <strong>unique</strong> sorted triples <code>[a, b, c]</code> from distinct indices with <code>a + b + c === 0</code>, without mutating <code>readings</code>. Copy and sort numerically with <code>(x, y) =&gt; x - y</code>, break early when <code>a[i] &gt; 0</code>, run converging pointers <code>while (l &lt; r)</code>, and skip equal values at <code>i</code>, <code>l</code>, and <code>r</code> (no <code>Set</code>).</li>
  <li><code>maxCoolingCapacity(barrierHeights)</code>: start at the widest tray (<code>l = 0, r = n - 1</code>), compute <code>Math.min(h[l], h[r]) * (r - l)</code>, and always move the shorter wall inward. Before writing code, write down in one sentence why no narrower tray using the shorter wall can beat the current area.</li>
  <li><code>compactAndSortPriorities(priorities)</code>: values are only <code>0</code> (critical), <code>1</code> (normal), and <code>2</code> (low). Sort <strong>in place in a single pass</strong> (O(n) time, O(1) space, no <code>.sort()</code>) using Dutch National Flag pointers <code>lo</code>, <code>mid</code>, <code>hi</code> and return the same array reference. Remember: swapping <code>mid</code> with <code>hi</code> brings in an unseen element, so do <strong>not</strong> increment <code>mid</code> in that branch.</li>
</ol>
<p><strong>Hand-check examples before running tests:</strong></p>
<ul>
  <li><code>findBalancedTriples([-3, 1, 1, 2, 2])</code> → <code>[[-3, 1, 2]]</code> (reported once, not twice).</li>
  <li><code>maxCoolingCapacity([3, 9, 5, 2, 8, 4, 7])</code> → <code>35</code> (walls <code>9</code> at index 1 and <code>7</code> at index 6: width 5 × height 7).</li>
  <li><code>compactAndSortPriorities([2, 0, 1, 2, 0, 2, 1, 0])</code> → <code>[0, 0, 0, 1, 1, 2, 2, 2]</code> in place.</li>
</ul>
<p>Run Task 1 tests only:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 1" lab2.test.mjs</code></pre>
<div class="out">✔ Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability (1.383666ms)
✔ Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties (0.129083ms)
✔ Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition (0.41275ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 94.060541</div>
<p><strong>Done when:</strong> All 3 Task 1 tests pass (<code>pass 3</code>, <code>fail 0</code>), <code>findBalancedTriples</code> never mutates the caller's array, and <code>compactAndSortPriorities</code> sorts in place and returns the exact same reference.</p>

<h4>Task 2 — Fixed, variable-longest, and variable-shortest sliding windows (Lesson 2.2)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Lesson 2.2</a> distinguishes three sliding-window templates that look nearly identical yet record their answer in different places. Writing all three side by side locks the distinction into muscle memory.</p>
<p><strong>What to implement in <code>lab2.mjs</code>:</strong></p>
<ol>
  <li><code>maxWindowPowerSum(watts, k)</code>: fixed window of size <code>k</code>. Return <code>null</code> if <code>k &lt;= 0 || k &gt; watts.length</code>. Sum the first <code>k</code> readings, then slide with <code>sum += watts[r] - watts[r - k]</code>. Works with negative numbers because the window size never shrinks or expands!</li>
  <li><code>longestUniqueSessionSpan(events)</code>: variable <strong>longest</strong> window. Track each character's last seen index in a <code>Map</code>; when <code>ch</code> has been seen before, jump with <code>l = Math.max(l, last.get(ch) + 1)</code> so <code>l</code> never moves backwards, then record <code>r - l + 1</code>.</li>
  <li><code>shortestSpanReachingLoad(loads, minTotal)</code>: variable <strong>shortest</strong> window on strictly positive integers (remember <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Lesson 1.2</a>: negative numbers break this window and require prefix sum). Add <code>loads[r]</code>, then <code>while (sum &gt;= minTotal)</code> record <code>Math.min(best, r - l + 1)</code> <em>inside</em> the loop before subtracting <code>loads[l++]</code>. Return <code>0</code> if no subarray reaches <code>minTotal</code>.</li>
</ol>
<p><strong>Hand-check examples before running tests:</strong></p>
<ul>
  <li><code>maxWindowPowerSum([15, -4, 22, 8, -10, 30, 5], 3)</code> → <code>33</code> (first block <code>[15, -4, 22]</code>); <code>maxWindowPowerSum([-8, -3, -5, -2, -9], 2)</code> → <code>-7</code>.</li>
  <li><code>longestUniqueSessionSpan('rkkvzr')</code> → <code>4</code> (<code>"kvzr"</code>, not <code>5</code>).</li>
  <li><code>shortestSpanReachingLoad([3, 1, 4, 2, 5, 2], 7)</code> → <code>2</code> (<code>[2, 5]</code> or <code>[5, 2]</code>).</li>
</ul>
<p>Run Task 2 tests only:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 2" lab2.test.mjs</code></pre>
<div class="out">✔ Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k (1.779833ms)
✔ Task 2 — longestUniqueSessionSpan: variable longest window with safe jump (0.109833ms)
✔ Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while) (0.085292ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.527167</div>
<p><strong>Done when:</strong> All 3 Task 2 tests pass (<code>pass 3</code>, <code>fail 0</code>), including all-negative fixed windows, backwards-jump traps (<code>'rkkvzr'</code>, <code>'xyyux'</code>), and impossible load thresholds returning <code>0</code>.</p>

<h4>Task 3 — Counting exact-k windows and simulating LabFlow's rate limiter (Lessons 2.2 &amp; 2.4)</h4>
<p><strong>Why this step matters:</strong> Two of the highest-value real-world skills in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Lesson 2.2</a> are turning non-monotonic "exact k" counting into <code>atMost(k) - atMost(k - 1)</code> and building a true sliding-window log rate limiter — the same mechanism used in <code>cuongthai.com</code>'s <code>defaultGioiHan.ts</code> to stop boundary bursts (see also <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 — Rate limiting, four ways</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Atomic rate limits</a>).</p>
<p><strong>What to implement in <code>lab2.mjs</code>:</strong></p>
<ol>
  <li><code>countExactDistinctWindows(sensorIds, k)</code>: if <code>k &lt;= 0</code> return <code>0</code>. Write a helper <code>countAtMostDistinct(arr, limit)</code> using a <code>Map</code> frequency counter: expand <code>r</code>, shrink <code>l</code> while <code>freq.size &gt; limit</code> (crucially calling <code>freq.delete(leftId)</code> when a count drops to <code>0</code>), and add <code>r - l + 1</code> valid subarrays ending at <code>r</code>. Return <code>countAtMostDistinct(sensorIds, k) - countAtMostDistinct(sensorIds, k - 1)</code>.</li>
  <li><code>simulateRateLimiters(timestampsMs, windowMs, limit)</code>: given sorted timestamps in milliseconds, simulate two limiters on the exact same traffic and return <code>{ fixedClockAccepted, slidingLogAccepted }</code>:
    <ul>
      <li><strong>Clock-aligned fixed window:</strong> bucket index is <code>Math.floor(t / windowMs)</code>; reset counter on a new bucket and accept when <code>bucketCount &lt; limit</code>.</li>
      <li><strong>Sliding window log:</strong> keep accepted timestamps in an array <code>log</code> plus a monotonic index <code>head</code> (avoiding <code>Array.shift()</code>, which costs O(log length) per eviction and becomes a bottleneck when <code>limit</code> is large — you will benchmark this in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>). For each arrival <code>t</code>, evict expired entries with <code>while (head &lt; log.length &amp;&amp; log[head] &lt;= t - windowMs) head++</code> (active window is <code>(t - windowMs, t]</code>), and accept if <code>log.length - head &lt; limit</code>.</li>
    </ul>
  </li>
</ol>
<p><strong>Hand-check examples before running tests:</strong></p>
<ul>
  <li><code>countExactDistinctWindows([7, 8, 7, 8, 9], 2)</code> → <code>12 - 5 = 7</code>.</li>
  <li>16 burst requests straddling the 60,000 ms boundary (8 at 59,920–59,990 ms + 8 at 60,000–60,070 ms) with <code>windowMs = 60_000, limit = 8</code> → <code>{ fixedClockAccepted: 16, slidingLogAccepted: 8 }</code>.</li>
</ul>
<p>Run Task 3 tests only:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 3" lab2.test.mjs</code></pre>
<div class="out">✔ Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion (1.016125ms)
✔ Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary (0.4705ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.518834</div>
<p><strong>Done when:</strong> Both Task 3 tests pass (<code>pass 2</code>, <code>fail 0</code>), steady traffic accepts all 12 requests on both limiters, and the boundary burst proves fixed clock accepts <code>16</code> while sliding log holds the line at <code>8</code>.</p>

<h4>Task 4 — Fast and slow pointers: Floyd cycle entry, first middle, and implicit lists (Lesson 2.3)</h4>
<p><strong>Why this step matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-3-nhanh-cham">Lesson 2.3</a> shows how speed-1 and speed-2 pointers solve cycle detection, cycle entry, list splitting, and even array duplicate finding in O(1) extra space — the exact trade-off interviewers ask for after you mention a <code>Set</code>.</p>
<p><strong>What to implement in <code>lab2.mjs</code>:</strong></p>
<ol>
  <li><code>findCycleEntry(head)</code>: start both <code>slow</code> and <code>fast</code> at <code>head</code>. Loop <code>while (fast !== null &amp;&amp; fast.next !== null)</code>, advancing <code>slow</code> by 1 and <code>fast</code> by 2. When <code>slow === fast</code> (reference equality, never <code>slow.id === fast.id</code>!), start Phase 2 with <code>p = head</code> and <code>q = slow</code> moving 1 step at a time until <code>p === q</code>, and return <code>p</code>. Return <code>null</code> if acyclic.</li>
  <li><code>splitAtFirstMiddle(head)</code>: return <code>null</code> if <code>head === null</code>. Otherwise start <code>slow = fast = head</code> and advance while <code>fast.next !== null &amp;&amp; fast.next.next !== null</code> so even-length lists stop at the <strong>first</strong> middle (the end of the left half, ready for splitting or palindrome checking in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Lesson 3.3</a>).</li>
  <li><code>findDuplicateSensorSlot(nums)</code>: array of length <code>n + 1</code> with values in <code>1..n</code> and one duplicated value. Treat <code>i -&gt; nums[i]</code> as an implicit linked list, run Floyd Phase 1 using <code>do … while (slow !== fast)</code> from <code>nums[0]</code>, then Phase 2 from <code>nums[0]</code> and <code>slow</code> until they meet at the duplicate — without mutating <code>nums</code> and in O(1) space. (You will also see an O(n log n) binary-search alternative in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Lesson 4.3</a>.)</li>
</ol>
<p><strong>Hand-check examples before running tests:</strong></p>
<ul>
  <li>8-node or 7-node list with duplicate <code>id</code>s and cycle at index 3 → returns exact node reference <code>nodes[3]</code>; acyclic <code>[7, 7, 7, 7]</code> → <code>null</code>.</li>
  <li><code>splitAtFirstMiddle</code> on <code>[10, 20, 30, 40]</code> → node <code>20</code> (not <code>30</code>); on <code>[10, 20, 30, 40, 50]</code> → node <code>30</code>.</li>
  <li><code>findDuplicateSensorSlot([3, 1, 4, 2, 5, 2])</code> → <code>2</code> (path <code>0 → 3 → 2 → 4 → 5 → 2 …</code>; two arrows enter <code>2</code>).</li>
</ul>
<p>Run Task 4 tests only:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 4" lab2.test.mjs</code></pre>
<div class="out">✔ Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate (1.186125ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.387333</div>
<p><strong>Done when:</strong> Task 4 passes (<code>pass 1</code>, <code>fail 0</code>), handles <code>a = 0</code> (cycle at head), ignores duplicate node IDs on acyclic lists, returns the first middle on even lengths, and leaves <code>nums</code> untouched.</p>

<h4>Task 5 — Production incident diagnosis: find and fix 4 real bugs in <code>incident-buggy.mjs</code> (Lessons 2.1–2.4)</h4>
<p><strong>Why this step matters:</strong> On the job, pointer bugs rarely fail on happy-path unit tests — they explode only on punctuation-only inputs, specific repeat patterns, even-length parent chains, or right-side mismatches. A teammate pushed <code>incident-buggy.mjs</code> to LabFlow staging and four alerts fired at once.</p>
<p>First, run the failing incident suite and inspect all four symptoms:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✖ Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count (0.468083ms)
✖ Task 5B — longestDistinctTrace: left pointer must never jump backwards (0.476917ms)
✖ Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label) (0.088792ms)
✖ Task 5D — canFixWithOneDrop: branch both left and right at first mismatch (0.112459ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
…
  TypeError: Cannot read properties of undefined (reading 'toLowerCase')
…
  5 !== 4
…
  TypeError: Cannot read properties of null (reading 'parent')
…
  false !== true</div>
<p><strong>Four symptoms to diagnose in <code>incident-buggy.mjs</code></strong> (inspect the code first, hypothesize the root cause, fix it, write 1–2 sentences per root cause in <code>NOTES.md</code>, and re-run; open Hints 1 → 3 only if stuck for more than 5 minutes):</p>
<ol>
  <li><strong>Incident 5A (<code>isStrictPalindromeCode</code>, Lesson 2.1):</strong> crashes with <code>TypeError: Cannot read properties of undefined (reading 'toLowerCase')</code> on <code>'---:::'</code> — and once you fix the bounds, <code>'7A'</code> still returns the wrong boolean.</li>
  <li><strong>Incident 5B (<code>longestDistinctTrace</code>, Lesson 2.2):</strong> returns <code>5</code> instead of <code>4</code> on <code>'rkkvzr'</code> (and <code>4</code> instead of <code>3</code> on <code>'xyyux'</code>).</li>
  <li><strong>Incident 5C (<code>hasParentChainCycle</code>, Lesson 2.3):</strong> crashes with <code>TypeError: Cannot read properties of null (reading 'parent')</code> on a 4-node acyclic chain — and once you fix the crash, an acyclic folder chain containing two distinct folders both named <code>'Archive'</code> still triggers a false cycle alarm.</li>
  <li><strong>Incident 5D (<code>canFixWithOneDrop</code>, Lesson 2.4):</strong> returns <code>false</code> on <code>'xppyx'</code> and <code>'kmmnk'</code> even though dropping one character produces a valid palindrome.</li>
</ol>
<p>Re-run <code>incident.test.mjs</code> after fixing all 4 incidents:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✔ Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count (0.444042ms)
✔ Task 5B — longestDistinctTrace: left pointer must never jump backwards (0.094959ms)
✔ Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label) (0.086958ms)
✔ Task 5D — canFixWithOneDrop: branch both left and right at first mismatch (0.443791ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.564833</div>
<p><strong>Done when:</strong> All 4 tests in <code>incident.test.mjs</code> pass (<code>pass 4</code>, <code>fail 0</code>), and you have written 1–2 sentences per bug in <code>NOTES.md</code> describing each root cause (including both hidden bugs in 5A and 5C) and cross-checked them against the "Task 5 root causes" bullet in Hint 2.</p>

<h4>Task 6 — Differential testing and real benchmarks in <code>bench.mjs</code> (Lessons 0.1, 0.2, 2.1–2.4)</h4>
<p><strong>Why this step matters:</strong> Passing 9 hand-picked unit tests does not prove your pointer elimination or window shrinking holds on every edge case. Writing an obviously-correct O(n²) referee and testing 200 random inputs catches off-by-one bugs instantly, while real timings make <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Lesson 0.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-3-nhanh-cham">Lesson 2.3</a>'s Set-vs-Floyd gap visible.</p>
<div class="callout warn"><p><strong>Prerequisite before running <code>bench.mjs</code>:</strong> run Task 6 only after Tasks 1–4 are all green (<code>lab2.test.mjs</code> reports <code>pass 9</code>, <code>fail 0</code>). Any unfinished <code>TODO</code> function in <code>lab2.mjs</code> will stop <code>bench.mjs</code> immediately.</p></div>
<p><strong>Step 6A — Complete the two <code>TODO</code>s in <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>bruteShortestSpan(loads, minTotal)</code> using a simple O(n²) nested loop: for each starting index <code>i</code>, sum forward with <code>j</code> until <code>sum &gt;= minTotal</code>, update the minimum length, and <code>break</code>. Return <code>0</code> if none reaches <code>minTotal</code>.</li>
  <li>Add at least <strong>1 custom edge case</strong> to <code>CUSTOM_SPAN_EDGE_CASES</code> — for example, a single trailing spike <code>{ loads: [4, 2, 1, 10], minTotal: 10 }</code> (answer <code>1</code>) or exact full-array sum <code>{ loads: [3, 3, 3], minTotal: 9 }</code> (answer <code>3</code>).</li>
</ol>
<p><strong>Step 6B — Run differential tests and benchmarks:</strong></p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<div class="out">DIFF-TEST: 200/200 PASS (6 functions verified against brute-force)
CUSTOM-EDGE: 2 case(s) PASS

BENCHMARK (Node v26.8.1, darwin arm64):
[Container n=5000] brute=44.48ms | twoPtr=0.05ms | speedup=891.9x
[Container n=20000] brute=737.80ms | twoPtr=0.05ms | speedup=16009.9x
[ShortestSpan n=5000] brute=9.67ms | window=0.06ms | speedup=169.2x
[ShortestSpan n=20000] brute=154.30ms | window=0.08ms | speedup=1983.5x
[CycleEntry n=400000] set=26.83ms (entries=400000) | floyd=1.69ms (extraRefs=2) | speedup=15.9x</div>
<p><em>Measurement note:</em> measured on the authoring machine (macOS arm64, Node v26.8.1) — your absolute milliseconds will differ. Read the <strong>scaling ratios on your own machine</strong>:</p>
<ul>
  <li><strong>Container curve:</strong> quadrupling <code>n</code> (5,000 → 20,000) multiplies brute-force time by ~16.6× (<code>44.48 → 737.80 ms</code>, matching 4² = 16), while two pointers stays sub-millisecond (<code>0.05 ms</code>).</li>
  <li><strong>ShortestSpan curve:</strong> quadrupling <code>n</code> multiplies brute-force by ~16.0× (<code>9.67 → 154.30 ms</code>), while the variable sliding window stays under <code>0.1 ms</code>.</li>
  <li><strong>Same Big-O, very different cost (Set vs Floyd):</strong> both are O(n) time on 400,000 nodes, yet <code>Set</code> takes <code>26.83 ms</code> and stores <code>400,000</code> references (hashing, probing, resizing), while Floyd takes <code>1.69 ms</code> with only <code>2</code> extra references — <strong>15.9× faster</strong> on the authoring machine.</li>
</ul>
<p><strong>Done when:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (6 functions verified against brute-force)</code> and <code>CUSTOM-EDGE: … PASS</code> with exit code 0, and your own timings show both O(n²) → O(n) speedups and Floyd beating <code>Set</code> in time and memory.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — letting the left pointer move backwards or forgetting to delete zero-count keys.</strong> In <code>longestUniqueSessionSpan</code>, writing <code>l = last.get(ch) + 1</code> without <code>Math.max</code> lets a stale character outside the current window pull <code>l</code> backwards (on <code>'rkkvzr'</code>, the final <code>'r'</code> drags <code>l</code> from 2 back to 1, wrongly counting two <code>'k'</code>s). In <code>countExactDistinctWindows</code>, decrementing a key to <code>0</code> without calling <code>freq.delete(leftId)</code> leaves a ghost entry in the <code>Map</code> so <code>freq.size</code> overcounts distinct IDs forever.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — shifting Floyd's starting point or swapping the null-check order.</strong> Checking <code>while (fast.next !== null &amp;&amp; fast !== null)</code> passes every odd-length acyclic list and throws <code>TypeError</code> on every even-length list when <code>fast</code> lands on <code>null</code>. And starting Phase 1 with <code>fast = head.next</code> (to avoid <code>do … while</code>) breaks the proof <code>a = kL - b</code> — Phase 2 will chase around the cycle forever without meeting! Always start both pointers at the exact same node in Phase 1 and Phase 2.</p></div>
<ul>
  <li><strong>Symptom:</strong> On <code>[-3, 1, 1, 2, 2]</code>, <code>findBalancedTriples</code> returns <code>[-3, 1, 2]</code> twice; or on <code>[-10, 4, 6, -4, 0, 4, -4, 10, 0, 0]</code> it duplicates <code>[-4, 0, 4]</code>, drops <code>[0, 0, 0]</code>, or misses <code>[-10, 0, 10]</code> and <code>[-10, 4, 6]</code>. <strong>Cause:</strong> skipping duplicates only at <code>i</code> (forgetting <code>l</code> and <code>r</code>), comparing <code>a[i] === a[i + 1]</code> instead of <code>a[i - 1]</code> (drops <code>[0, 0, 0]</code>), or calling <code>.sort()</code> without <code>(x, y) =&gt; x - y</code> (lexicographical sort puts <code>10</code> before <code>4</code>). <strong>Fix:</strong> sort numerically on a copy and deduplicate at all three indices using the previous value.</li>
  <li><strong>Symptom:</strong> <code>compactAndSortPriorities</code> leaves a <code>0</code> sitting inside the <code>1</code> region. <strong>Cause:</strong> incrementing <code>mid++</code> after swapping <code>priorities[mid]</code> with <code>priorities[hi]</code>, skipping inspection of the newly arrived value. <strong>Fix:</strong> only decrement <code>hi--</code> in the <code>=== 2</code> branch; leave <code>mid</code> where it is.</li>
  <li><strong>Symptom:</strong> <code>shortestSpanReachingLoad</code> records the wrong length (off by one window). <strong>Cause:</strong> using the "longest" template (recording <em>after</em> the <code>while</code> loop when the window is already invalid!). <strong>Fix:</strong> for shortest valid window, shrink <code>while (sum &gt;= minTotal)</code> and record <code>r - l + 1</code> <em>inside</em> the loop before removing <code>loads[l++]</code>.</li>
  <li><strong>Symptom:</strong> <code>simulateRateLimiters</code> degrades when <code>limit</code> (the active log size) is large — note that this lab's unit tests use <code>limit = 8</code> and do not benchmark <code>shift()</code> directly, so the slowdown stays hidden here. <strong>Cause:</strong> calling <code>log.shift()</code> inside the eviction loop costs O(log length) per eviction because every remaining entry is shifted left; it only becomes a real bottleneck when the log is large (benchmarked in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>). <strong>Fix:</strong> keep a monotonic <code>head</code> index and check active count via <code>log.length - head</code> so eviction stays O(1) amortised even for large <code>limit</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only if stuck for more than 5 minutes.</p>
<details><summary>Hint 1 — Pattern &amp; variant checklist</summary>
<ul>
  <li><strong>Task 1:</strong> 3Sum = copy + numeric sort + fix <code>i</code> + Two Sum II with 3-place dedup. Container = widest first, move shorter wall. Priorities = 3-way partition <code>[0, lo) = 0</code>, <code>[lo, mid) = 1</code>, <code>[mid, hi] = unseen</code>, <code>(hi, end] = 2</code>.</li>
  <li><strong>Task 2:</strong> Fixed window adds <code>watts[r]</code> and subtracts <code>watts[r - k]</code>. Longest unique jumps <code>l</code> monotonically. Shortest load shrinks while valid and records inside <code>while</code>.</li>
  <li><strong>Task 3:</strong> Exact <code>k</code> distinct = <code>atMost(k) - atMost(k - 1)</code>; for each <code>r</code>, every start in <code>[l..r]</code> is valid so add <code>r - l + 1</code>. Sliding log keeps accepted timestamps and advances <code>head</code> past <code>t - windowMs</code>.</li>
  <li><strong>Task 4:</strong> Floyd Phase 1 finds a meeting node inside the cycle; Phase 2 walks from <code>head</code> and from the meeting node at speed 1. First middle checks two steps ahead of <code>fast</code>: <code>fast.next &amp;&amp; fast.next.next</code>. Duplicate slot treats index <code>i</code> as pointing to <code>nums[i]</code>.</li>
  <li><strong>Task 5 (diagnostic questions):</strong> Run <code>incident.test.mjs</code>, read the failing input and first stack-trace line for each alert, and check which Chapter 2 invariant was violated: (5A) trace <code>l</code> and <code>r</code> by hand on an all-punctuation string, then verify which character classes count as alphanumeric; (5B) trace the window range <code>[l, r]</code> step by step on <code>'rkkvzr'</code> and check whether <code>l</code> ever moves backwards; (5C) read the first stack-trace line on the 4-node acyclic chain to see which variable can be <code>null</code>, then ask what two distinct nodes can share without forming a cycle; (5D) trace <code>'xppyx'</code> by hand up to the first mismatching pair <code>(l, r)</code> and list all valid ways to use your single deletion.</li>
  <li><strong>Task 6:</strong> For <code>bruteShortestSpan</code>, try every start <code>i</code> and grow <code>j</code> rightwards; the first <code>j</code> reaching <code>minTotal</code> is the shortest span starting at <code>i</code>, so you can <code>break</code> right away.</li>
</ul>
</details>
<details><summary>Hint 2 — Key invariants, edge cases &amp; Task 5 root causes</summary>
<ul>
  <li><strong>Task 1:</strong> In <code>findBalancedTriples</code>, break when <code>a[i] &gt; 0</code>; skip <code>i &gt; 0 &amp;&amp; a[i] === a[i - 1]</code>; after pushing a hit, do <code>l++; r--;</code> then skip equal values while <code>l &lt; r</code>. In <code>compactAndSortPriorities</code>, loop <code>while (mid &lt;= hi)</code> (inclusive — <code>mid === hi</code> is still unseen!).</li>
  <li><strong>Task 2:</strong> Initialise <code>best</code> in <code>maxWindowPowerSum</code> to the first window's sum (NOT <code>0</code> — all-negative arrays would fail!). In <code>shortestSpanReachingLoad</code>, initialise <code>best = Infinity</code> and return <code>best === Infinity ? 0 : best</code>.</li>
  <li><strong>Task 3:</strong> In <code>countAtMostDistinct</code>, handle <code>limit &lt;= 0</code> by returning <code>0</code> immediately (so <code>atMost(0)</code> works cleanly when <code>k = 1</code>). Always <code>freq.delete(leftId)</code> when count hits <code>0</code>.</li>
  <li><strong>Task 4:</strong> In <code>findDuplicateSensorSlot</code>, start BOTH Phase 1 and Phase 2 at the same convention (<code>nums[0]</code>), and use <code>do … while (slow !== fast)</code> in Phase 1 so the loop actually runs.</li>
  <li><strong>Task 5 root causes:</strong> (5A) inner skip loops lacked <code>l &lt; r</code> (walked off the string on <code>'---:::'</code>) AND <code>isAsciiLetter</code> ignored ASCII digits 48–57; (5B) <code>l = last.get(ch) + 1</code> lacked <code>Math.max(l, …)</code>; (5C) <code>fast.parent !== null &amp;&amp; fast !== null</code> checked <code>fast.parent</code> before <code>fast</code> AND <code>slow.label === fast.label</code> compared labels instead of object identity <code>slow === fast</code>; (5D) only tried <code>isPalindromeRange(frame, l + 1, r)</code> without <code>|| isPalindromeRange(frame, l, r - 1)</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Core code snippets (near-solution)</summary>
<ul>
  <li><strong>3-way partition branches (Task 1):</strong> <code>if (p[mid] === 0) { swap(lo, mid); lo++; mid++; } else if (p[mid] === 1) { mid++; } else { swap(mid, hi); hi--; }</code></li>
  <li><strong>Shortest window loop (Task 2):</strong> <code>sum += loads[r]; while (sum &gt;= minTotal) { best = Math.min(best, r - l + 1); sum -= loads[l++]; }</code></li>
  <li><strong>Sliding log eviction (Task 3):</strong> <code>while (head &lt; log.length &amp;&amp; log[head] &lt;= t - windowMs) head++; if (log.length - head &lt; limit) { log.push(t); slidingLogAccepted++; }</code></li>
  <li><strong>Floyd Phase 1 + 2 (Task 4):</strong> <code>while (fast !== null &amp;&amp; fast.next !== null) { slow = slow.next; fast = fast.next.next; if (slow === fast) { let p = head, q = slow; while (p !== q) { p = p.next; q = q.next; } return p; } }</code></li>
  <li><strong>Task 5 patches:</strong> (5A) check digits <code>48..57</code> + guard <code>l &lt; r</code> inside both skip loops; (5B) <code>l = Math.max(l, last.get(ch) + 1)</code>; (5C) <code>while (fast !== null &amp;&amp; fast.parent !== null)</code> and <code>if (slow === fast) return true</code>; (5D) <code>return isPalindromeRange(frame, l + 1, r) || isPalindromeRange(frame, l, r - 1)</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Converging &amp; 3-way partition (<code>findBalancedTriples</code>, <code>maxCoolingCapacity</code>, <code>compactAndSortPriorities</code>)</td><td>2</td><td>All 3 Task 1 tests pass; numeric sort without mutating input; 3-place dedup without <code>Set</code>; 1-pass in-place Dutch National Flag.</td></tr>
<tr><td>Task 2 — Fixed, longest &amp; shortest windows (3 functions)</td><td>2</td><td>All 3 Task 2 tests pass; handles all-negative fixed windows, safe monotonic jump, and shortest-window recording inside <code>while</code>.</td></tr>
<tr><td>Task 3 — Exact-k counting &amp; rate limiter simulation (2 functions)</td><td>1.5</td><td>Both Task 3 tests pass; deletes zero-count keys; sliding log uses monotonic <code>head</code> pointer (no <code>shift()</code>) and blocks boundary burst.</td></tr>
<tr><td>Task 4 — Fast &amp; slow pointers (3 functions)</td><td>1.5</td><td>Task 4 test passes; O(1) extra space; compares nodes by reference; returns first middle; leaves <code>nums</code> unmutated.</td></tr>
<tr><td>Task 5 — Diagnose &amp; fix 4 incidents in <code>incident-buggy.mjs</code></td><td>2</td><td>All 4 tests in <code>incident.test.mjs</code> pass (0.5 pt each) and <code>NOTES.md</code> records 1–2 sentences per root cause (including both bugs in 5A and 5C), cross-checked against Hint 2.</td></tr>
<tr><td>Task 6 — Differential tests &amp; benchmark analysis</td><td>1</td><td><code>bruteShortestSpan</code> + ≥ 1 custom edge case written; <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code> + <code>CUSTOM-EDGE</code> pass; explains O(n²) vs O(n) and Set vs Floyd ratios from your own run.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>13/13 unit tests + 200/200 differential trials + custom edge case green at target O(n) / O(n²) / O(1)-space complexity.</strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete reference implementation in <code>giai/lab2.mjs</code>:</p>
<pre><code class="language-javascript">// giai/lab2.mjs
export function findBalancedTriples(readings) {
  const a = [...readings].sort((x, y) =&gt; x - y);
  const res = [];
  for (let i = 0; i &lt; a.length - 2; i++) {
    if (a[i] &gt; 0) break;
    if (i &gt; 0 &amp;&amp; a[i] === a[i - 1]) continue;
    let l = i + 1;
    let r = a.length - 1;
    while (l &lt; r) {
      const sum = a[i] + a[l] + a[r];
      if (sum === 0) {
        res.push([a[i], a[l], a[r]]);
        l++;
        r--;
        while (l &lt; r &amp;&amp; a[l] === a[l - 1]) l++;
        while (l &lt; r &amp;&amp; a[r] === a[r + 1]) r--;
      } else if (sum &lt; 0) {
        l++;
      } else {
        r--;
      }
    }
  }
  return res;
}

export function maxCoolingCapacity(barrierHeights) {
  let l = 0;
  let r = barrierHeights.length - 1;
  let best = 0;
  while (l &lt; r) {
    const h = Math.min(barrierHeights[l], barrierHeights[r]);
    const area = h * (r - l);
    if (area &gt; best) best = area;
    if (barrierHeights[l] &lt; barrierHeights[r]) {
      l++;
    } else {
      r--;
    }
  }
  return best;
}

export function compactAndSortPriorities(priorities) {
  let lo = 0;
  let mid = 0;
  let hi = priorities.length - 1;
  while (mid &lt;= hi) {
    if (priorities[mid] === 0) {
      [priorities[lo], priorities[mid]] = [priorities[mid], priorities[lo]];
      lo++;
      mid++;
    } else if (priorities[mid] === 1) {
      mid++;
    } else {
      [priorities[mid], priorities[hi]] = [priorities[hi], priorities[mid]];
      hi--;
    }
  }
  return priorities;
}

export function maxWindowPowerSum(watts, k) {
  if (k &lt;= 0 || k &gt; watts.length) return null;
  let sum = 0;
  for (let i = 0; i &lt; k; i++) {
    sum += watts[i];
  }
  let best = sum;
  for (let r = k; r &lt; watts.length; r++) {
    sum += watts[r] - watts[r - k];
    if (sum &gt; best) best = sum;
  }
  return best;
}

export function longestUniqueSessionSpan(events) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; events.length; r++) {
    const ch = events[r];
    if (last.has(ch)) {
      l = Math.max(l, last.get(ch) + 1);
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

export function shortestSpanReachingLoad(loads, minTotal) {
  let l = 0;
  let sum = 0;
  let best = Infinity;
  for (let r = 0; r &lt; loads.length; r++) {
    sum += loads[r];
    while (sum &gt;= minTotal) {
      const len = r - l + 1;
      if (len &lt; best) best = len;
      sum -= loads[l];
      l++;
    }
  }
  return best === Infinity ? 0 : best;
}

function countAtMostDistinct(sensorIds, k) {
  if (k &lt;= 0) return 0;
  const freq = new Map();
  let l = 0;
  let total = 0;
  for (let r = 0; r &lt; sensorIds.length; r++) {
    const id = sensorIds[r];
    freq.set(id, (freq.get(id) ?? 0) + 1);
    while (freq.size &gt; k) {
      const leftId = sensorIds[l];
      const nextCount = freq.get(leftId) - 1;
      if (nextCount === 0) {
        freq.delete(leftId);
      } else {
        freq.set(leftId, nextCount);
      }
      l++;
    }
    total += r - l + 1;
  }
  return total;
}

export function countExactDistinctWindows(sensorIds, k) {
  if (k &lt;= 0) return 0;
  return countAtMostDistinct(sensorIds, k) - countAtMostDistinct(sensorIds, k - 1);
}

export function simulateRateLimiters(timestampsMs, windowMs, limit) {
  let fixedClockAccepted = 0;
  let currentBucket = -1;
  let bucketCount = 0;

  const log = [];
  let head = 0;
  let slidingLogAccepted = 0;

  for (const t of timestampsMs) {
    const bucket = Math.floor(t / windowMs);
    if (bucket !== currentBucket) {
      currentBucket = bucket;
      bucketCount = 0;
    }
    if (bucketCount &lt; limit) {
      bucketCount++;
      fixedClockAccepted++;
    }

    while (head &lt; log.length &amp;&amp; log[head] &lt;= t - windowMs) {
      head++;
    }
    if (log.length - head &lt; limit) {
      log.push(t);
      slidingLogAccepted++;
    }
  }

  return { fixedClockAccepted, slidingLogAccepted };
}

export function findCycleEntry(head) {
  let slow = head;
  let fast = head;
  while (fast !== null &amp;&amp; fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      let q = slow;
      while (p !== q) {
        p = p.next;
        q = q.next;
      }
      return p;
    }
  }
  return null;
}

export function splitAtFirstMiddle(head) {
  if (head === null) return null;
  let slow = head;
  let fast = head;
  while (fast.next !== null &amp;&amp; fast.next.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}

export function findDuplicateSensorSlot(nums) {
  let slow = nums[0];
  let fast = nums[0];
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);

  let p = nums[0];
  let q = slow;
  while (p !== q) {
    p = nums[p];
    q = nums[q];
  }
  return p;
}</code></pre>
<p>All 4 bugs fixed in <code>giai/incident-buggy.mjs</code>:</p>
<pre><code class="language-javascript">// giai/incident-buggy.mjs
function isAsciiAlnum(code) {
  return (
    (code &gt;= 48 &amp;&amp; code &lt;= 57) ||
    (code &gt;= 65 &amp;&amp; code &lt;= 90) ||
    (code &gt;= 97 &amp;&amp; code &lt;= 122)
  );
}

export function isStrictPalindromeCode(codeStr) {
  let l = 0;
  let r = codeStr.length - 1;
  while (l &lt; r) {
    while (l &lt; r &amp;&amp; !isAsciiAlnum(codeStr.charCodeAt(l))) l++;
    while (l &lt; r &amp;&amp; !isAsciiAlnum(codeStr.charCodeAt(r))) r--;
    if (codeStr[l].toLowerCase() !== codeStr[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}

export function longestDistinctTrace(trace) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; trace.length; r++) {
    const ch = trace[r];
    if (last.has(ch)) {
      l = Math.max(l, last.get(ch) + 1);
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

export function hasParentChainCycle(startNode) {
  let slow = startNode;
  let fast = startNode;
  while (fast !== null &amp;&amp; fast.parent !== null) {
    slow = slow.parent;
    fast = fast.parent.parent;
    if (slow === fast) return true;
  }
  return false;
}

function isPalindromeRange(s, l, r) {
  while (l &lt; r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

export function canFixWithOneDrop(frame) {
  let l = 0;
  let r = frame.length - 1;
  while (l &lt; r) {
    if (frame[l] !== frame[r]) {
      return isPalindromeRange(frame, l + 1, r) || isPalindromeRange(frame, l, r - 1);
    }
    l++;
    r--;
  }
  return true;
}</code></pre>
<p>Brute-force referee and custom edge cases in <code>giai/bench.mjs</code> (Task 6):</p>
<pre><code class="language-javascript">// giai/bench.mjs (Task 6 excerpt)
function bruteShortestSpan(loads, minTotal) {
  let best = Infinity;
  for (let i = 0; i &lt; loads.length; i++) {
    let sum = 0;
    for (let j = i; j &lt; loads.length; j++) {
      sum += loads[j];
      if (sum &gt;= minTotal) {
        if (j - i + 1 &lt; best) best = j - i + 1;
        break;
      }
    }
  }
  return best === Infinity ? 0 : best;
}

const CUSTOM_SPAN_EDGE_CASES = [
  { loads: [4, 2, 1, 10], minTotal: 10 },
  { loads: [3, 3, 3], minTotal: 9 },
];</code></pre>
<p>Real output of the full 13-test suite (<code>node --test --test-reporter=spec lab2.test.mjs incident.test.mjs</code>):</p>
<div class="out">✔ Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count (0.462666ms)
✔ Task 5B — longestDistinctTrace: left pointer must never jump backwards (0.096542ms)
✔ Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label) (0.088333ms)
✔ Task 5D — canFixWithOneDrop: branch both left and right at first mismatch (0.46975ms)
✔ Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability (1.52875ms)
✔ Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties (0.115875ms)
✔ Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition (0.121375ms)
✔ Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k (0.077ms)
✔ Task 2 — longestUniqueSessionSpan: variable longest window with safe jump (0.088125ms)
✔ Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while) (0.071458ms)
✔ Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion (0.088625ms)
✔ Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary (0.13425ms)
✔ Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate (0.18925ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.774042</div>
<p><strong>Why each key decision matters:</strong></p>
<ul>
  <li>In <code>findBalancedTriples</code>, sorting a shallow copy preserves the caller's readings array, while checking <code>a[i] === a[i - 1]</code> (never <code>a[i + 1]</code>) ensures valid repeated-value triples like <code>[0, 0, 0]</code> and <code>[-4, -4, 8]</code> are never dropped.</li>
  <li>In <code>simulateRateLimiters</code>, advancing a monotonic <code>head</code> index keeps eviction O(1) amortised instead of O(log length) per eviction with <code>Array.shift()</code> (important when <code>limit</code> is large).</li>
  <li>In <code>findDuplicateSensorSlot</code>, starting both phases at <code>nums[0]</code> keeps the tail distance <code>a</code> identical across both phases so <code>a = kL - b</code> holds even when <code>nums[0]</code> itself is the cycle entry.</li>
  <li>In <code>hasParentChainCycle</code>, checking <code>fast !== null</code> before <code>fast.parent !== null</code> avoids crashing on even-length acyclic chains, and <code>slow === fast</code> compares object identity rather than display labels.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Minimum Window Substring with <code>missing</code> counter (Lesson 2.2 — LC 76):</strong> write <code>minCoveringLogWindow(logStr, requiredChars)</code> that returns the shortest substring of <code>logStr</code> covering every character of <code>requiredChars</code> (including duplicates) in O(n) time. Track <code>bestStart</code> and <code>bestLen</code> and slice only once at the end (slicing inside the loop degrades to O(n²)). <em>Done when:</em> <code>minCoveringLogWindow('ADOBECODEBANC', 'ABC') === 'BANC'</code>, <code>minCoveringLogWindow('a', 'aa') === ''</code>, and 100 random trials match a brute-force referee.</li>
  <li><strong>Trapping Rain Water in O(1) space (Lesson 2.1 — LC 42):</strong> write <code>trappedCoolantVolume(heights)</code> first with O(n) prefix/suffix max arrays, then eliminate both arrays using converging pointers <code>l, r, leftMax, rightMax</code> — always finalising the lower side. <em>Done when:</em> returns <code>9</code> on <code>[4, 2, 0, 3, 2, 5]</code>, <code>6</code> on <code>[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]</code>, and matches the O(n)-space version on 200 random arrays.</li>
  <li><strong>Dual-window rate limiter + depth-capped parent audit (Lessons 2.2 &amp; 2.3):</strong> extend <code>simulateRateLimiters</code> with a third strategy enforcing <strong>two</strong> windows at once (3 requests/second AND 8 requests/minute) and verify how many requests survive the 16-request burst; also write <code>safeAncestors(node, maxDepth)</code> combining a depth cap (like <code>cuongthai.com</code>'s <code>pages.service.ts</code>) with Floyd cycle detection. <em>Done when:</em> the dual-window limiter caps the burst at 3 requests, and <code>safeAncestors</code> never hangs on corrupted cycles.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every pattern in this lab maps straight to production backend code and OJT / Junior technical interviews:</p>
<ul>
  <li><strong>In real systems:</strong> <code>cuongthai.com</code> runs a sliding window log in <code>src/services/agent/defaultGioiHan.ts</code> (and explains the fixed-window "cliff" in <code>quota.ts</code>), guards <code>parentId</code> hierarchies against DoS cycles on write (<code>notesHierarchy.service.ts</code>) and read via depth caps (<code>pages.service.ts</code>), and faces O(n²) event-loop stalls if any endpoint loops pairwise over a user-sent JSON body (<code>express.json({ limit: '10mb' })</code>). PostgreSQL also uses two pointers directly in <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-2-chien-luoc-join">Merge Join (Lesson 10.2)</a> when both tables are already ordered.</li>
  <li><strong>Interview question 1:</strong> <em>"Your sliding-window code has a <code>while</code> loop inside a <code>for</code> loop — isn't that O(n²)?"</em><br /><strong>Short model answer:</strong> No, it is amortised O(n). The right pointer <code>r</code> moves <code>n</code> steps, and because <code>l</code> only ever moves forward (never backwards), the inner <code>while</code> body runs at most <code>n</code> times across the entire execution — each element enters the window once and leaves at most once.</li>
  <li><strong>Interview question 2:</strong> <em>"In Container With Most Water, why is it safe to discard the shorter wall without checking its remaining pairs?"</em><br /><strong>Short model answer:</strong> Every other container using the shorter wall is strictly narrower (width shrinks) and still capped by at most that same shorter height, so none of them can beat the area we just recorded. Discarding it never loses the optimal answer.</li>
  <li><strong>Interview question 3:</strong> <em>"Why does Floyd's Phase 2 meet at the exact cycle entry, and when would you pick Floyd over a <code>Set</code> or a depth cap in production?"</em><br /><strong>Short model answer:</strong> At the Phase 1 meeting point, slow walked <code>a + b</code> and fast walked <code>2(a + b) = a + b + kL</code>, so <code>a = kL - b</code> — walking <code>a</code> steps from <code>head</code> and from the meeting point reaches the entry simultaneously. In production, validate on write, put a depth cap on reads when max tree depth is known, and use Floyd when length is unbounded and O(n) memory for a <code>Set</code> is too expensive.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Converging pointers</span><span class="v">Two indices starting at opposite ends (<code>0</code> and <code>n - 1</code>) that move inward, discarding impossible candidates at every step.</span></div>
  <div class="kv"><span class="k">Elimination argument</span><span class="v">The one-sentence proof that a discarded pointer position cannot belong to any optimal solution.</span></div>
  <div class="kv"><span class="k">Dutch National Flag</span><span class="v">Three-pointer (<code>lo</code>, <code>mid</code>, <code>hi</code>) one-pass, O(1)-space partition into three value regions.</span></div>
  <div class="kv"><span class="k">Amortised O(n)</span><span class="v">Total inner-loop work across the whole run is bounded by <code>n</code> because the left pointer is strictly monotonic.</span></div>
  <div class="kv"><span class="k">atMost(k) − atMost(k − 1)</span><span class="v">Standard trick turning non-monotonic "exact k" subarray counting into two monotonic sliding windows.</span></div>
  <div class="kv"><span class="k">Sliding window log</span><span class="v">Rate limiter storing accepted timestamps and evicting entries older than <code>t - windowMs</code> to stop boundary bursts.</span></div>
  <div class="kv"><span class="k">Floyd's tortoise &amp; hare</span><span class="v">Speed-1 and speed-2 pointers detecting cycles in O(1) space and finding the cycle entry via <code>a = kL - b</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Two pointers:</strong> never move a pointer without an elimination reason; sort numerically on a copy, deduplicate 3Sum in all 3 positions, and keep an explicit invariant for 3-way partitioning.</li>
  <li><strong>Sliding window:</strong> name the variant before coding (fixed; longest = shrink while invalid, record after; shortest = shrink while valid, record inside) and never let <code>l</code> move backwards.</li>
  <li><strong>Counting &amp; rate limiting:</strong> turn "exact k" into <code>atMost(k) - atMost(k - 1)</code> (deleting zero-count keys), and use a sliding log with a monotonic <code>head</code> pointer to defeat fixed-window boundary bursts.</li>
  <li><strong>Fast &amp; slow pointers:</strong> check <code>fast</code> before <code>fast.next</code>, compare node identity (not values), know first vs second middle, and spot implicit lists like <code>i -&gt; nums[i]</code>.</li>
  <li><strong>Proof by measurement:</strong> pair unit tests with 200 differential trials and real timings — even two O(n) algorithms (<code>Set</code> vs Floyd) can differ by an order of magnitude in time and memory.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner (node:test)</span><span class="lc-sub">Official documentation for Node's built-in test runner, --test-name-pattern filtering, and spec reporting.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">MDN — JavaScript Reference</span><span class="lc-sub">Official reference for Map, Set, Array.prototype.sort(), String.prototype.charCodeAt(), and strict equality.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-2-4-luyen">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Lesson 2.4 — Practice Set 2 (8 worked problems)</span><span class="lc-sub">Drill 8 timed Chapter 2 problems with step-by-step explanations before taking the Chapter 2 quiz.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab thực hành 2 · Hai con trỏ, Cửa sổ trượt &amp; Nhanh chậm</span>
<h2>Xây dựng và gỡ lỗi Bộ xử lý luồng, giới hạn tốc độ &amp; chu trình LabFlow</h2>
<p class="lead">Hai vòng lặp lồng chạy mượt trên vài ví dụ trong lớp rồi treo cứng khi gặp lưu lượng thật hoặc bài thi Online Assessment. Trong bài lab này, bạn sẽ tự tay cài đặt 11 hàm cốt lõi của Chương 2 cho LabFlow bằng Node.js — từ hai con trỏ đối đầu, phân hoạch cờ Hà Lan, cửa sổ trượt cố định/co giãn, bộ giới hạn tốc độ kiểu production tới thuật toán Floyd — chẩn đoán sửa 4 sự cố thật và tự kiểm chứng bằng 200 ca đối chiếu kèm số đo hiệu năng thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Một tuần sau khi bàn giao bộ đặt phòng và kiểm toán ở Lab 1, <strong>LabFlow</strong> (backend Node.js cho đồ án SWP391 tại FPTU) chuẩn bị đón luồng dữ liệu cảm biến IoT thời gian thực, thêm bộ giới hạn tốc độ API (rate limiter — lấy cảm hứng từ chính middleware thật của <code>cuongthai.com</code> ở <code>orderRateLimit.ts</code> và <code>defaultGioiHan.ts</code>), và quản lý cây thư mục tài nguyên phòng lab lồng nhau theo cột <code>parentId</code> (y hệt <code>notesHierarchy.service.ts</code> và <code>pages.service.ts</code> của CT Work). Đồng thời, đúng nhóm mẫu duyệt một lượt này là xương sống của các vòng <strong>Online Assessment (OA — bài thi lập trình trực tuyến)</strong> tuyển thực tập OJT Backend.</p>
<p>Trưởng nhóm giao cho bạn thư mục khởi đầu gồm 2 tệp mã nguồn, bộ kiểm thử <code>node:test</code> và kịch bản đo hiệu năng. Hãy dành <strong>90–120 phút</strong> (hoặc tách làm <strong>2 buổi</strong>: Buổi 1 làm Nhiệm vụ 1–4, Buổi 2 làm Nhiệm vụ 5–6) để hoàn thành cả 6 nhiệm vụ: làm xanh toàn bộ 13 bài kiểm thử đơn vị (unit test), vượt qua 200 ca kiểm thử đối chiếu ngẫu nhiên với trọng tài vét cạn, và tự đo mức tăng tốc O(n²) → O(n) cũng như chênh lệch O(n) bộ nhớ so với O(1) bộ nhớ ngay trên máy của bạn.</p>
<p>Bài lab luyện lại trọn vẹn cả chương 2 trong cùng một mã nguồn thống nhất: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-1-hai-con-tro">2.1 Hai con trỏ: một lượt thay cho hai vòng lồng</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">2.2 Cửa sổ trượt: cố định và co giãn</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-3-nhanh-cham">2.3 Con trỏ nhanh chậm: chu trình, điểm giữa và danh sách ẩn</a>, và các kỹ thuật tổng hợp trong <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-4-luyen">2.4 Bộ luyện 2</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">NV 1 · Hai con trỏ</span><span class="lz-v">Tìm bộ ba độ lệch cảm biến tổng bằng 0 không trùng (3Sum), tối đa sức chứa khay tản nhiệt (Container) và phân hoạch mức ưu tiên 0/1/2 tại chỗ trong một lượt (cờ Hà Lan — Bài 2.1 &amp; 2.4).</span></div>
<div class="lz-layer"><span class="lz-k">NV 2 · Cửa sổ trượt</span><span class="lz-v">Tính đỉnh công suất theo khung k phút (cửa sổ cố định), phiên dài nhất không trùng sự kiện (cửa sổ dài nhất nhảy an toàn) và đoạn ngắn nhất chạm ngưỡng tải (cửa sổ ngắn nhất — Bài 2.2).</span></div>
<div class="lz-layer"><span class="lz-k">NV 3 · Đếm &amp; Giới hạn</span><span class="lz-v">Đếm đoạn chứa đúng k cảm biến khác nhau bằng mẹo <code>atMost(k) - atMost(k - 1)</code>, rồi mô phỏng cửa sổ cố định so với nhật ký cửa sổ trượt trước đợt dồn request ở mép phút (Bài 2.2).</span></div>
<div class="lz-layer"><span class="lz-k">NV 4 · Nhanh chậm</span><span class="lz-v">Tìm đúng nút điểm vào chu trình bằng Floyd Pha 1 + Pha 2, tách danh sách liên kết ở điểm giữa thứ nhất và tìm khe cảm biến trùng với bộ nhớ O(1) trên danh sách ẩn (Bài 2.3).</span></div>
<div class="lz-layer"><span class="lz-k">NV 5 · Sửa sự cố</span><span class="lz-v">Chẩn đoán và vá 4 cảnh báo staging trong <code>incident-buggy.mjs</code> trải khắp Bài 2.1–2.4: biên/chữ số palindrome, con trỏ trái nhảy lùi, thứ tự kiểm null &amp; so nhãn chuỗi cha, và xoá một chiều.</span></div>
<div class="lz-layer"><span class="lz-k">NV 6 · Đối chiếu &amp; Đo</span><span class="lz-v">Tự viết trọng tài vét cạn và ca biên trong <code>bench.mjs</code>, vượt qua 200 ca đối chiếu cho 6 hàm, rồi đo Container O(n²) vs O(n), ShortestSpan O(n²) vs O(n) và Set vs Floyd trên 400.000 nút.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những ý khó nhớ nhất:</strong> hãy hình dung <em>hai con trỏ đối đầu (converging pointers)</em> như hai ngón tay đặt ở hai đầu danh sách hàng Shopee đã sắp theo giá — nếu hai món vượt voucher, món đắt kia ghép với món rẻ nhất còn vượt nên loại vĩnh viễn; <em>cửa sổ trượt co giãn (variable sliding window)</em> giống con sâu đo bò trên cành cây (đầu vươn phải, đuôi co từ trái khi vi phạm, không đầu nào đi lùi); còn <em>con trỏ nhanh chậm (fast and slow pointers)</em> như hai người chạy trên đường piste sân Mỹ Đình — người nhanh gấp đôi chắc chắn bắt kịp người chậm nếu và chỉ nếu đường chạy khép thành vòng.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi phát biểu được câu chứng minh loại trừ (elimination argument) trước khi dời con trỏ đối đầu, khử trùng 3Sum ở cả 3 vị trí không cần <code>Set</code>, và giữ vững bất biến (invariant) phân hoạch 3 phần trong một lượt.</li>
  <li>Tôi gọi tên đúng biến thể cửa sổ trượt trước khi gõ (cố định; dài nhất — co khi vi phạm, ghi nhận sau; ngắn nhất — co khi còn hợp lệ, ghi nhận bên trong) và không bao giờ để con trỏ trái lùi lại.</li>
  <li>Tôi đổi được bài đếm "đúng k" thành <code>atMost(k) - atMost(k - 1)</code> và tự viết bộ giới hạn tốc độ dạng nhật ký cửa sổ trượt (sliding window log) bằng con trỏ <code>head</code> O(1) khấu hao thay cho <code>Array.shift()</code>.</li>
  <li>Tôi viết trơn cả hai pha thuật toán Floyd (kiểm <code>fast</code> trước <code>fast.next</code>, so tham chiếu nút), chọn đúng điểm giữa thứ nhất/thứ hai và nhận ra danh sách liên kết ẩn trên mảng.</li>
  <li>Tôi khoanh vùng được lỗi con trỏ từ triệu chứng test đỏ và kiểm chứng mã tối ưu bằng kiểm thử đối chiếu kèm số đo thực tế.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab — 90–120 phút liền mạch, hoặc tách 2 buổi: xong Nhiệm vụ 1–4 với <code>lab2.test.mjs</code> xanh 9/9 trước rồi sang buổi 2 làm Nhiệm vụ 5–6):</strong></p><ul><li>Chạy <code>node --test --test-reporter=spec lab2.test.mjs incident.test.mjs</code> báo <code>tests 13</code>, <code>pass 13</code>, <code>fail 0</code>.</li><li>Chạy <code>node bench.mjs</code> in ra <code>DIFF-TEST: 200/200 PASS (6 functions verified against brute-force)</code> cùng <code>CUSTOM-EDGE: … PASS</code> (có ít nhất 1 ca biên do bạn tự thêm) và thoát với mã 0.</li><li>Bạn đã tạo tệp <code>NOTES.md</code> viết 1–2 câu nguyên nhân gốc của từng lỗi ở Nhiệm vụ 5 (đối chiếu khớp với đoạn "Nguyên nhân gốc Nhiệm vụ 5" ở Gợi ý 2), kèm 1–2 câu giải thích vì sao pha 2 của Floyd gặp đúng điểm vào (<code>a = kL - b</code>) và vì sao bộ giới hạn cửa sổ cố định để lọt đợt dồn ở mép.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy học:</strong> Node.js 22+ trên macOS, Windows hoặc Linux — không cài gói ngoài (không <code>npm install</code>), không cần mạng. Bộ khởi đầu dùng chuẩn ES Modules (<code>.mjs</code>) và bộ test dựng sẵn <code>node:test</code>. Nếu bạn muốn viết lại bằng TypeScript (<code>.ts</code>): Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> mặc định, còn bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Chạy ngay trong 2 phút:</strong> tạo thư mục <code>khoi-dau</code>, đi vào trong đó, rồi tạo đủ 5 tệp khởi đầu bên dưới theo đúng tên:</p>
<pre><code class="language-bash">node --version
mkdir -p khoi-dau
cd khoi-dau</code></pre>
<p>Cây thư mục làm việc của bạn sẽ gồm 5 tệp:</p>
<pre><code class="language-text">khoi-dau/
├── lab2.mjs            # Nhiệm vụ 1–4: 11 hàm cần điền vào các chỗ TODO
├── incident-buggy.mjs  # Nhiệm vụ 5: 4 hàm sự cố thật cần chẩn đoán và vá
├── lab2.test.mjs       # 9 bài kiểm thử cho Nhiệm vụ 1–4 (node:test)
├── incident.test.mjs   # 4 bài kiểm thử sự cố cho Nhiệm vụ 5 (node:test)
└── bench.mjs           # Nhiệm vụ 6: 200 ca đối chiếu + 3 phép đo hiệu năng thật</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>khoi-dau/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu dsa-lab-2 (5 tệp khởi đầu)
# Chạy bên trong thư mục khoi-dau/ vừa tạo ở trên

cat &gt; bench.mjs &lt;&lt;'EOF'
// Task 6 — Differential testing and real O(n^2) vs O(n) &amp; Set vs Floyd benchmarks
// Run ONLY after all 4 Tasks in lab2.mjs pass: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  findCycleEntry,
} from './lab2.mjs';

// Fixed Park-Miller PRNG for reproducible random tests
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Brute-force referees ---
function bruteBalancedTriples(readings) {
  const seen = new Set();
  const res = [];
  for (let i = 0; i &lt; readings.length; i++) {
    for (let j = i + 1; j &lt; readings.length; j++) {
      for (let k = j + 1; k &lt; readings.length; k++) {
        if (readings[i] + readings[j] + readings[k] === 0) {
          const t = [readings[i], readings[j], readings[k]].sort((a, b) =&gt; a - b);
          const key = t.join(',');
          if (!seen.has(key)) {
            seen.add(key);
            res.push(t);
          }
        }
      }
    }
  }
  return res.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

function bruteMaxCooling(heights) {
  let best = 0;
  for (let i = 0; i &lt; heights.length; i++) {
    for (let j = i + 1; j &lt; heights.length; j++) {
      const area = Math.min(heights[i], heights[j]) * (j - i);
      if (area &gt; best) best = area;
    }
  }
  return best;
}

function bruteLongestUnique(s) {
  let best = 0;
  for (let i = 0; i &lt; s.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; s.length; j++) {
      if (seen.has(s[j])) break;
      seen.add(s[j]);
      if (j - i + 1 &gt; best) best = j - i + 1;
    }
  }
  return best;
}

function bruteCountExactDistinct(arr, k) {
  let count = 0;
  for (let i = 0; i &lt; arr.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; arr.length; j++) {
      seen.add(arr[j]);
      if (seen.size === k) count++;
      else if (seen.size &gt; k) break;
    }
  }
  return count;
}

// TODO (Task 6): implement a brute-force O(n^2) referee for shortestSpanReachingLoad
// Try every starting index i and extend j until sum &gt;= minTotal; track minimum length (or 0 if none).
function bruteShortestSpan(loads, minTotal) {
  throw new Error('TODO: implement bruteShortestSpan');
}

// TODO (Task 6): add at least 1 custom edge case of your own: { loads: [...], minTotal: ... }
// Example: { loads: [4, 2, 1, 10], minTotal: 10 }
const CUSTOM_SPAN_EDGE_CASES = [
  // Add your custom edge case(s) here...
];

function findCycleEntryBySet(head) {
  const visited = new Set();
  let cur = head;
  while (cur !== null) {
    if (visited.has(cur)) return { entry: cur, setSize: visited.size };
    visited.add(cur);
    cur = cur.next;
  }
  return { entry: null, setSize: visited.size };
}

// --- Part 1: 200 random differential trials + custom edge cases ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;
  const ALPHABET = 'abcdefg';

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBalancedTriples
    const n1 = 3 + (rng() % 14);
    const readings = Array.from({ length: n1 }, () =&gt; (rng() % 13) - 6);
    assert.deepEqual(findBalancedTriples(readings), bruteBalancedTriples(readings));

    // 2. maxCoolingCapacity
    const n2 = 2 + (rng() % 25);
    const heights = Array.from({ length: n2 }, () =&gt; rng() % 50);
    assert.equal(maxCoolingCapacity(heights), bruteMaxCooling(heights));

    // 3. compactAndSortPriorities
    const n3 = rng() % 30;
    const prios = Array.from({ length: n3 }, () =&gt; rng() % 3);
    const expectedPrios = [...prios].sort((a, b) =&gt; a - b);
    const actualPrios = compactAndSortPriorities([...prios]);
    assert.deepEqual(actualPrios, expectedPrios);

    // 4. longestUniqueSessionSpan
    const n4 = rng() % 30;
    let s = '';
    for (let i = 0; i &lt; n4; i++) s += ALPHABET[rng() % ALPHABET.length];
    assert.equal(longestUniqueSessionSpan(s), bruteLongestUnique(s));

    // 5. shortestSpanReachingLoad (checked against your bruteShortestSpan referee)
    const n5 = 1 + (rng() % 30);
    const loads = Array.from({ length: n5 }, () =&gt; 1 + (rng() % 15));
    const minTotal = 1 + (rng() % 120);
    assert.equal(shortestSpanReachingLoad(loads, minTotal), bruteShortestSpan(loads, minTotal));

    // 6. countExactDistinctWindows
    const n6 = 1 + (rng() % 25);
    const sensorIds = Array.from({ length: n6 }, () =&gt; 1 + (rng() % 6));
    const k = 1 + (rng() % 5);
    assert.equal(countExactDistinctWindows(sensorIds, k), bruteCountExactDistinct(sensorIds, k));
  }

  assert.ok(
    CUSTOM_SPAN_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_SPAN_EDGE_CASES'
  );
  for (const tc of CUSTOM_SPAN_EDGE_CASES) {
    assert.equal(
      shortestSpanReachingLoad(tc.loads, tc.minTotal),
      bruteShortestSpan(tc.loads, tc.minTotal)
    );
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (6 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_SPAN_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Part 2: Real benchmarks ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  // 1. Two Pointers: Container O(n^2) vs O(n)
  for (const n of [5_000, 20_000]) {
    const rng = makeRng(101 + n);
    const heights = Array.from({ length: n }, () =&gt; 1 + (rng() % 10_000));
    const slow = measureMs(() =&gt; bruteMaxCooling(heights));
    const fast = measureMs(() =&gt; maxCoolingCapacity(heights));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[Container n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | twoPtr=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 2. Sliding Window: Shortest span worst-case (all 1s, minTotal = n / 2)
  for (const n of [5_000, 20_000]) {
    const loads = new Array(n).fill(1);
    const minTotal = Math.floor(n / 2);
    const slow = measureMs(() =&gt; bruteShortestSpan(loads, minTotal));
    const fast = measureMs(() =&gt; shortestSpanReachingLoad(loads, minTotal));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[ShortestSpan n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | window=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 3. Fast/Slow: Set O(n) space vs Floyd O(1) space on a 400,000-node rho-shaped list
  {
    const n = 400_000;
    const entryIdx = Math.floor(n / 2);
    const head = { id: 0, next: null };
    let prev = head;
    let entryNode = null;
    for (let i = 1; i &lt; n; i++) {
      const node = { id: i, next: null };
      if (i === entryIdx) entryNode = node;
      prev.next = node;
      prev = node;
    }
    prev.next = entryNode;

    const bySet = measureMs(() =&gt; findCycleEntryBySet(head));
    const byFloyd = measureMs(() =&gt; findCycleEntry(head));
    assert.equal(bySet.out.entry, entryNode);
    assert.equal(byFloyd.out, entryNode);
    const ratio = (bySet.ms / Math.max(byFloyd.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[CycleEntry n=&#36;{n}] set=&#36;{bySet.ms.toFixed(2)}ms (entries=&#36;{bySet.out.setSize}) | floyd=&#36;{byFloyd.ms.toFixed(2)}ms (extraRefs=2) | speedup=&#36;{ratio}x&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();
EOF

cat &gt; incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Task 5: Incident module with 4 real Chapter 2 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Bug 5A: Valid alphanumeric ASCII palindrome check (Lesson 2.1)
function isAsciiLetter(code) {
  return (code &gt;= 65 &amp;&amp; code &lt;= 90) || (code &gt;= 97 &amp;&amp; code &lt;= 122);
}

export function isStrictPalindromeCode(codeStr) {
  let l = 0;
  let r = codeStr.length - 1;
  while (l &lt; r) {
    while (l &lt; codeStr.length &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(l))) l++;
    while (r &gt;= 0 &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(r))) r--;
    if (codeStr[l].toLowerCase() !== codeStr[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}

// Bug 5B: Longest distinct trace with jump optimisation (Lesson 2.2)
export function longestDistinctTrace(trace) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; trace.length; r++) {
    const ch = trace[r];
    if (last.has(ch)) {
      l = last.get(ch) + 1;
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

// Bug 5C: Detect cycle in LabFlow parentId resource chain (Lesson 2.3)
// Each node has shape: { id: number, label: string, parent: Node | null }
export function hasParentChainCycle(startNode) {
  if (!startNode) return false;
  let slow = startNode;
  let fast = startNode;
  while (fast.parent !== null &amp;&amp; fast !== null) {
    slow = slow.parent;
    fast = fast.parent.parent;
    if (slow &amp;&amp; fast &amp;&amp; slow.label === fast.label) return true;
  }
  return false;
}

// Bug 5D: Check if sensor frame becomes palindrome after dropping at most 1 char (Lesson 2.4)
function isPalindromeRange(s, l, r) {
  while (l &lt; r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

export function canFixWithOneDrop(frame) {
  let l = 0;
  let r = frame.length - 1;
  while (l &lt; r) {
    if (frame[l] !== frame[r]) {
      return isPalindromeRange(frame, l + 1, r);
    }
    l++;
    r--;
  }
  return true;
}
EOF

cat &gt; incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isStrictPalindromeCode,
  longestDistinctTrace,
  hasParentChainCycle,
  canFixWithOneDrop,
} from './incident-buggy.mjs';

test('Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count', () =&gt; {
  assert.equal(isStrictPalindromeCode('Lab-02:20-baL'), true);
  // Punctuation-only string must NOT walk out of bounds
  assert.equal(isStrictPalindromeCode('---:::'), true);
  // Digits MUST count (ignoring digits would falsely return true)
  assert.equal(isStrictPalindromeCode('7A'), false);
  assert.equal(isStrictPalindromeCode('9Z0'), false);
  assert.equal(isStrictPalindromeCode('0A0'), true);
});

test('Task 5B — longestDistinctTrace: left pointer must never jump backwards', () =&gt; {
  assert.equal(longestDistinctTrace('rkkvzr'), 4); // "kvzr", not 5
  assert.equal(longestDistinctTrace('xyyux'), 3); // "yux", not 4
  assert.equal(longestDistinctTrace('mnopmn'), 4);
  assert.equal(longestDistinctTrace(''), 0);
});

test('Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label)', () =&gt; {
  // Even-length acyclic chain (4 nodes, distinct labels) — catches fast.parent before fast
  const r1 = { id: 1, label: 'Root', parent: null };
  const r2 = { id: 2, label: 'Dept', parent: r1 };
  const r3 = { id: 3, label: 'Lab', parent: r2 };
  const r4 = { id: 4, label: 'Rack', parent: r3 };
  assert.equal(hasParentChainCycle(r4), false);

  // Acyclic chain with duplicate labels ("Archive") — catches slow.label === fast.label
  const d1 = { id: 5, label: 'Root', parent: null };
  const d2 = { id: 6, label: 'Archive', parent: d1 };
  const d3 = { id: 7, label: 'Archive', parent: d2 };
  const d4 = { id: 8, label: 'Notes', parent: d3 };
  assert.equal(hasParentChainCycle(d4), false);

  // Real corrupted cycle: A -&gt; B -&gt; C -&gt; B
  const a = { id: 10, label: 'LabA', parent: null };
  const b = { id: 11, label: 'LabB', parent: null };
  const c = { id: 12, label: 'LabC', parent: null };
  a.parent = b;
  b.parent = c;
  c.parent = b;
  assert.equal(hasParentChainCycle(a), true);
  assert.equal(hasParentChainCycle(null), false);
});

test('Task 5D — canFixWithOneDrop: branch both left and right at first mismatch', () =&gt; {
  // Only dropping right ('y' -&gt; "xpp x") works; dropping left ('p' -&gt; "xpy x") fails
  assert.equal(canFixWithOneDrop('xppyx'), true);
  assert.equal(canFixWithOneDrop('kmmnk'), true);
  // Only dropping left works
  assert.equal(canFixWithOneDrop('xyppx'), true);
  // Already palindrome and impossible cases
  assert.equal(canFixWithOneDrop('radar'), true);
  assert.equal(canFixWithOneDrop('abcdef'), false);
});
EOF

cat &gt; lab2.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1–4 (Chapter 2: Two Pointers, Sliding Window &amp; Fast/Slow)
// Run tests: node --test --test-reporter=spec lab2.test.mjs

// --- Task 1: Two Pointers (Converging &amp; 3-Way Partition) ---

export function findBalancedTriples(readings) {
  // TODO: copy input, sort numerically, fix a[i], two-pointer for -a[i], deduplicate at i, l, r
  throw new Error('TODO: implement findBalancedTriples');
}

export function maxCoolingCapacity(barrierHeights) {
  // TODO: converging pointers l = 0, r = n - 1; move the shorter wall each step
  throw new Error('TODO: implement maxCoolingCapacity');
}

export function compactAndSortPriorities(priorities) {
  // TODO: Dutch National Flag (lo, mid, hi) in-place in 1 pass; return priorities
  throw new Error('TODO: implement compactAndSortPriorities');
}

// --- Task 2: Sliding Window (Fixed, Variable Longest, Variable Shortest) ---

export function maxWindowPowerSum(watts, k) {
  // TODO: fixed window of size k; one enters, one leaves; return null if k &lt;= 0 || k &gt; watts.length
  throw new Error('TODO: implement maxWindowPowerSum');
}

export function longestUniqueSessionSpan(events) {
  // TODO: variable longest window with Map of last seen index; jump with Math.max(l, prev + 1)
  throw new Error('TODO: implement longestUniqueSessionSpan');
}

export function shortestSpanReachingLoad(loads, minTotal) {
  // TODO: variable shortest window (all positive loads); shrink while sum &gt;= minTotal, record inside while
  throw new Error('TODO: implement shortestSpanReachingLoad');
}

// --- Task 3: Counting Windows &amp; Rate Limiter Simulation ---

export function countExactDistinctWindows(sensorIds, k) {
  // TODO: atMost(sensorIds, k) - atMost(sensorIds, k - 1); delete keys when count reaches 0
  throw new Error('TODO: implement countExactDistinctWindows');
}

export function simulateRateLimiters(timestampsMs, windowMs, limit) {
  // TODO: return { fixedClockAccepted, slidingLogAccepted }
  // fixedClock: bucket = Math.floor(t / windowMs), accept up to limit per bucket
  // slidingLog: monotonic head pointer on accepted timestamps; evict while log[head] &lt;= t - windowMs
  throw new Error('TODO: implement simulateRateLimiters');
}

// --- Task 4: Fast &amp; Slow Pointers (Floyd Cycle Entry, First Middle, Implicit List) ---

export function findCycleEntry(head) {
  // TODO: Floyd Phase 1 (slow/fast from head, check fast &amp;&amp; fast.next, compare by reference),
  // then Phase 2 (one pointer from head, one from meeting point, step 1 each)
  throw new Error('TODO: implement findCycleEntry');
}

export function splitAtFirstMiddle(head) {
  // TODO: return first middle node (null if empty); loop while (fast.next &amp;&amp; fast.next.next)
  throw new Error('TODO: implement splitAtFirstMiddle');
}

export function findDuplicateSensorSlot(nums) {
  // TODO: Floyd on implicit linked list i -&gt; nums[i] without mutating nums, O(1) space
  throw new Error('TODO: implement findDuplicateSensorSlot');
}
EOF

cat &gt; lab2.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  maxWindowPowerSum,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  simulateRateLimiters,
  findCycleEntry,
  splitAtFirstMiddle,
  findDuplicateSensorSlot,
} from './lab2.mjs';

function buildList(values, cyclePos = -1) {
  if (values.length === 0) return { head: null, nodes: [] };
  const nodes = values.map((id) =&gt; ({ id, next: null }));
  for (let i = 0; i &lt; nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  if (cyclePos &gt;= 0) {
    nodes[nodes.length - 1].next = nodes[cyclePos];
  }
  return { head: nodes[0], nodes };
}

test('Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability', () =&gt; {
  const raw = [-10, 4, 6, -4, 0, 4, -4, 10, 0, 0];
  const snapshot = JSON.stringify(raw);
  assert.deepEqual(findBalancedTriples(raw), [
    [-10, 0, 10],
    [-10, 4, 6],
    [-4, 0, 4],
    [0, 0, 0],
  ]);
  assert.equal(JSON.stringify(raw), snapshot);
  // All duplicates yielding one unique triple
  assert.deepEqual(findBalancedTriples([-3, 1, 1, 2, 2]), [[-3, 1, 2]]);
  // Positive-only early exit and short input
  assert.deepEqual(findBalancedTriples([1, 2, 3, 4]), []);
  assert.deepEqual(findBalancedTriples([0, 0]), []);
});

test('Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties', () =&gt; {
  assert.equal(maxCoolingCapacity([3, 9, 5, 2, 8, 4, 7]), 35); // walls 9 (idx 1) and 7 (idx 6) -&gt; 7 * 5 = 35
  assert.equal(maxCoolingCapacity([2, 100, 100, 2]), 100);
  assert.equal(maxCoolingCapacity([5, 5]), 5);
  assert.equal(maxCoolingCapacity([0, 0, 0]), 0);
});

test('Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition', () =&gt; {
  const arr = [2, 0, 1, 2, 0, 2, 1, 0];
  const ret = compactAndSortPriorities(arr);
  assert.equal(ret, arr); // must mutate and return same array reference
  assert.deepEqual(arr, [0, 0, 0, 1, 1, 2, 2, 2]);

  // Edge cases: missing group 1, single element, all equal
  assert.deepEqual(compactAndSortPriorities([2, 0, 2, 0]), [0, 0, 2, 2]);
  assert.deepEqual(compactAndSortPriorities([1]), [1]);
  assert.deepEqual(compactAndSortPriorities([]), []);
});

test('Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k', () =&gt; {
  // Windows of size 3: [15,-4,22]=33, [-4,22,8]=26, [22,8,-10]=20, [8,-10,30]=28, [-10,30,5]=25
  assert.equal(maxWindowPowerSum([15, -4, 22, 8, -10, 30, 5], 3), 33);
  assert.equal(maxWindowPowerSum([-8, -3, -5, -2, -9], 2), -7); // [-5, -2] = -7
  assert.equal(maxWindowPowerSum([4, 9], 2), 13);
  assert.equal(maxWindowPowerSum([4, 9], 3), null);
  assert.equal(maxWindowPowerSum([4, 9], 0), null);
});

test('Task 2 — longestUniqueSessionSpan: variable longest window with safe jump', () =&gt; {
  assert.equal(longestUniqueSessionSpan('rkkvzr'), 4); // "kvzr"
  assert.equal(longestUniqueSessionSpan('xyyux'), 3); // "yux"
  assert.equal(longestUniqueSessionSpan('abcdef'), 6);
  assert.equal(longestUniqueSessionSpan('zzzz'), 1);
  assert.equal(longestUniqueSessionSpan(''), 0);
});

test('Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while)', () =&gt; {
  assert.equal(shortestSpanReachingLoad([3, 1, 4, 2, 5, 2], 7), 2); // [2, 5] or [5, 2]
  assert.equal(shortestSpanReachingLoad([1, 1, 1, 9, 1], 9), 1); // [9]
  assert.equal(shortestSpanReachingLoad([2, 2, 2], 10), 0); // impossible
  assert.equal(shortestSpanReachingLoad([], 5), 0);
});

test('Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion', () =&gt; {
  // [7, 8, 7, 8, 9], k=2 =&gt; [7,8],[7,8,7],[7,8,7,8],[8,7],[8,7,8],[7,8],[8,9] =&gt; 7
  assert.equal(countExactDistinctWindows([7, 8, 7, 8, 9], 2), 7);
  // [4, 4, 4], k=1 =&gt; 6 subarrays; k=2 =&gt; 0
  assert.equal(countExactDistinctWindows([4, 4, 4], 1), 6);
  assert.equal(countExactDistinctWindows([4, 4, 4], 2), 0);
  assert.equal(countExactDistinctWindows([1, 2, 3], 0), 0);
});

test('Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary', () =&gt; {
  // Normal traffic: 1 request every 8,000 ms (7.5 req/min &lt;= limit 8 per 60,000 ms)
  const steady = Array.from({ length: 12 }, (_, i) =&gt; i * 8000);
  assert.deepEqual(simulateRateLimiters(steady, 60_000, 8), {
    fixedClockAccepted: 12,
    slidingLogAccepted: 12,
  });

  // Edge burst: 8 requests at 59,920..59,990 ms + 8 requests at 60,000..60,070 ms (16 in 150ms)
  const burst = [
    59_920, 59_930, 59_940, 59_950, 59_960, 59_970, 59_980, 59_990,
    60_000, 60_010, 60_020, 60_030, 60_040, 60_050, 60_060, 60_070,
  ];
  assert.deepEqual(simulateRateLimiters(burst, 60_000, 8), {
    fixedClockAccepted: 16,
    slidingLogAccepted: 8,
  });
});

test('Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate', () =&gt; {
  // Cycle starting at index 3 (a = 3, L = 4) with duplicate node ids!
  const { head: cycHead, nodes: cycNodes } = buildList([5, 5, 5, 9, 5, 5, 9], 3);
  assert.equal(findCycleEntry(cycHead), cycNodes[3]);

  // Cycle starting right at head (a = 0)
  const { head: headLoop, nodes: loopNodes } = buildList([1, 2], 0);
  assert.equal(findCycleEntry(headLoop), loopNodes[0]);

  // Acyclic list with identical ids (must NOT report false cycle)
  const { head: dupIdsHead } = buildList([7, 7, 7, 7], -1);
  assert.equal(findCycleEntry(dupIdsHead), null);
  assert.equal(findCycleEntry(null), null);

  // First middle: even length 4 -&gt; index 1 (id 20); odd length 5 -&gt; index 2 (id 30)
  const { head: evenHead, nodes: evenNodes } = buildList([10, 20, 30, 40]);
  assert.equal(splitAtFirstMiddle(evenHead), evenNodes[1]);
  const { head: oddHead, nodes: oddNodes } = buildList([10, 20, 30, 40, 50]);
  assert.equal(splitAtFirstMiddle(oddHead), oddNodes[2]);
  assert.equal(splitAtFirstMiddle(null), null);

  // Implicit list: duplicate slot without mutating array
  const slots = [3, 1, 4, 2, 5, 2];
  const snapshot = JSON.stringify(slots);
  assert.equal(findDuplicateSensorSlot(slots), 2);
  assert.equal(JSON.stringify(slots), snapshot);
  assert.equal(findDuplicateSensorSlot([2, 2, 2, 2, 2]), 2);
});
EOF</code></pre>


<p><strong>1. Tạo tệp <code>khoi-dau/lab2.mjs</code></strong> (khung khởi đầu với đủ 11 chữ ký hàm cho Nhiệm vụ 1–4):</p>
<pre><code class="language-javascript">// LabFlow — Khung khởi đầu Nhiệm vụ 1–4 (Chương 2: Hai con trỏ, Cửa sổ trượt &amp; Nhanh chậm)
// Chạy kiểm thử: node --test --test-reporter=spec lab2.test.mjs

// --- Nhiệm vụ 1: Hai con trỏ (Đối đầu &amp; Phân hoạch 3 phần) ---

export function findBalancedTriples(readings) {
  // TODO: sao chép, sắp theo số, cố định a[i], hai con trỏ tìm -a[i], khử trùng ở i, l, r
  throw new Error('TODO: implement findBalancedTriples');
}

export function maxCoolingCapacity(barrierHeights) {
  // TODO: hai con trỏ đối đầu l = 0, r = n - 1; mỗi bước dời bức tường thấp hơn
  throw new Error('TODO: implement maxCoolingCapacity');
}

export function compactAndSortPriorities(priorities) {
  // TODO: phân hoạch cờ Hà Lan (lo, mid, hi) tại chỗ trong 1 lượt; trả về chính mảng priorities
  throw new Error('TODO: implement compactAndSortPriorities');
}

// --- Nhiệm vụ 2: Cửa sổ trượt (Cố định, Dài nhất, Ngắn nhất) ---

export function maxWindowPowerSum(watts, k) {
  // TODO: cửa sổ cố định cỡ k; một vào một ra; trả null nếu k &lt;= 0 || k &gt; watts.length
  throw new Error('TODO: implement maxWindowPowerSum');
}

export function longestUniqueSessionSpan(events) {
  // TODO: cửa sổ dài nhất với Map lưu chỉ số gần nhất; nhảy bằng Math.max(l, prev + 1)
  throw new Error('TODO: implement longestUniqueSessionSpan');
}

export function shortestSpanReachingLoad(loads, minTotal) {
  // TODO: cửa sổ ngắn nhất (mảng toàn số dương); co khi sum &gt;= minTotal, ghi nhận BÊN TRONG while
  throw new Error('TODO: implement shortestSpanReachingLoad');
}

// --- Nhiệm vụ 3: Đếm mảng con &amp; Mô phỏng bộ giới hạn tốc độ ---

export function countExactDistinctWindows(sensorIds, k) {
  // TODO: atMost(sensorIds, k) - atMost(sensorIds, k - 1); nhớ xoá khoá khi bộ đếm về 0
  throw new Error('TODO: implement countExactDistinctWindows');
}

export function simulateRateLimiters(timestampsMs, windowMs, limit) {
  // TODO: trả về { fixedClockAccepted, slidingLogAccepted }
  // fixedClock: bucket = Math.floor(t / windowMs), nhận tối đa limit mỗi ô
  // slidingLog: con trỏ head đơn điệu trên mảng log; loại khi log[head] &lt;= t - windowMs
  throw new Error('TODO: implement simulateRateLimiters');
}

// --- Nhiệm vụ 4: Con trỏ nhanh chậm (Điểm vào Floyd, Điểm giữa thứ nhất, Danh sách ẩn) ---

export function findCycleEntry(head) {
  // TODO: Floyd Pha 1 (slow/fast từ head, kiểm fast &amp;&amp; fast.next, so tham chiếu),
  // rồi Pha 2 (một con từ head, một con từ điểm gặp, cùng tốc độ 1)
  throw new Error('TODO: implement findCycleEntry');
}

export function splitAtFirstMiddle(head) {
  // TODO: trả về nút điểm giữa thứ nhất (null nếu rỗng); lặp while (fast.next &amp;&amp; fast.next.next)
  throw new Error('TODO: implement splitAtFirstMiddle');
}

export function findDuplicateSensorSlot(nums) {
  // TODO: Floyd trên danh sách ẩn i -&gt; nums[i], không sửa mảng nums, bộ nhớ phụ O(1)
  throw new Error('TODO: implement findDuplicateSensorSlot');
}</code></pre>
<p><strong>2. Tạo 4 tệp khởi đầu còn lại</strong> trong <code>khoi-dau/</code> bằng cách mở từng khối bên dưới và chép nguyên văn:</p>
<details><summary>Tệp khởi đầu: <code>khoi-dau/incident-buggy.mjs</code> (Nhiệm vụ 5 — 4 hàm đang lỗi)</summary>
<pre><code class="language-javascript">// LabFlow — Nhiệm vụ 5: Tệp sự cố chứa 4 lỗi thật của Chương 2 cần chẩn đoán và vá
// Chạy kiểm thử: node --test --test-reporter=spec incident.test.mjs

// Lỗi 5A: Kiểm tra mã đối xứng chữ-số ASCII (Bài 2.1)
function isAsciiLetter(code) {
  return (code &gt;= 65 &amp;&amp; code &lt;= 90) || (code &gt;= 97 &amp;&amp; code &lt;= 122);
}

export function isStrictPalindromeCode(codeStr) {
  let l = 0;
  let r = codeStr.length - 1;
  while (l &lt; r) {
    while (l &lt; codeStr.length &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(l))) l++;
    while (r &gt;= 0 &amp;&amp; !isAsciiLetter(codeStr.charCodeAt(r))) r--;
    if (codeStr[l].toLowerCase() !== codeStr[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}

// Lỗi 5B: Chuỗi con không lặp dài nhất dùng mẹo nhảy (Bài 2.2)
export function longestDistinctTrace(trace) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; trace.length; r++) {
    const ch = trace[r];
    if (last.has(ch)) {
      l = last.get(ch) + 1;
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

// Lỗi 5C: Phát hiện vòng lặp trong chuỗi parentId của tài nguyên LabFlow (Bài 2.3)
// Mỗi nút có dạng: { id: number, label: string, parent: Node | null }
export function hasParentChainCycle(startNode) {
  if (!startNode) return false;
  let slow = startNode;
  let fast = startNode;
  while (fast.parent !== null &amp;&amp; fast !== null) {
    slow = slow.parent;
    fast = fast.parent.parent;
    if (slow &amp;&amp; fast &amp;&amp; slow.label === fast.label) return true;
  }
  return false;
}

// Lỗi 5D: Kiểm tra khung cảm biến có đối xứng sau khi bỏ tối đa 1 ký tự không (Bài 2.4)
function isPalindromeRange(s, l, r) {
  while (l &lt; r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

export function canFixWithOneDrop(frame) {
  let l = 0;
  let r = frame.length - 1;
  while (l &lt; r) {
    if (frame[l] !== frame[r]) {
      return isPalindromeRange(frame, l + 1, r);
    }
    l++;
    r--;
  }
  return true;
}</code></pre>
</details>
<details><summary>Tệp khởi đầu: <code>khoi-dau/lab2.test.mjs</code> (Bộ test Nhiệm vụ 1–4)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  maxWindowPowerSum,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  simulateRateLimiters,
  findCycleEntry,
  splitAtFirstMiddle,
  findDuplicateSensorSlot,
} from './lab2.mjs';

function buildList(values, cyclePos = -1) {
  if (values.length === 0) return { head: null, nodes: [] };
  const nodes = values.map((id) =&gt; ({ id, next: null }));
  for (let i = 0; i &lt; nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  if (cyclePos &gt;= 0) {
    nodes[nodes.length - 1].next = nodes[cyclePos];
  }
  return { head: nodes[0], nodes };
}

test('Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability', () =&gt; {
  const raw = [-10, 4, 6, -4, 0, 4, -4, 10, 0, 0];
  const snapshot = JSON.stringify(raw);
  assert.deepEqual(findBalancedTriples(raw), [
    [-10, 0, 10],
    [-10, 4, 6],
    [-4, 0, 4],
    [0, 0, 0],
  ]);
  assert.equal(JSON.stringify(raw), snapshot);
  // Mảng nhiều số trùng nhưng chỉ sinh đúng 1 bộ ba duy nhất
  assert.deepEqual(findBalancedTriples([-3, 1, 1, 2, 2]), [[-3, 1, 2]]);
  // Toàn số dương (dừng sớm) và mảng quá ngắn
  assert.deepEqual(findBalancedTriples([1, 2, 3, 4]), []);
  assert.deepEqual(findBalancedTriples([0, 0]), []);
});

test('Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties', () =&gt; {
  assert.equal(maxCoolingCapacity([3, 9, 5, 2, 8, 4, 7]), 35); // tường 9 (chỉ số 1) và 7 (chỉ số 6) -&gt; 7 * 5 = 35
  assert.equal(maxCoolingCapacity([2, 100, 100, 2]), 100);
  assert.equal(maxCoolingCapacity([5, 5]), 5);
  assert.equal(maxCoolingCapacity([0, 0, 0]), 0);
});

test('Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition', () =&gt; {
  const arr = [2, 0, 1, 2, 0, 2, 1, 0];
  const ret = compactAndSortPriorities(arr);
  assert.equal(ret, arr); // phải sửa tại chỗ và trả về đúng tham chiếu mảng gốc
  assert.deepEqual(arr, [0, 0, 0, 1, 1, 2, 2, 2]);

  // Ca biên: không có nhóm 1, một phần tử, mảng rỗng
  assert.deepEqual(compactAndSortPriorities([2, 0, 2, 0]), [0, 0, 2, 2]);
  assert.deepEqual(compactAndSortPriorities([1]), [1]);
  assert.deepEqual(compactAndSortPriorities([]), []);
});

test('Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k', () =&gt; {
  // Các cửa sổ cỡ 3: [15,-4,22]=33, [-4,22,8]=26, [22,8,-10]=20, [8,-10,30]=28, [-10,30,5]=25
  assert.equal(maxWindowPowerSum([15, -4, 22, 8, -10, 30, 5], 3), 33);
  assert.equal(maxWindowPowerSum([-8, -3, -5, -2, -9], 2), -7); // [-5, -2] = -7
  assert.equal(maxWindowPowerSum([4, 9], 2), 13);
  assert.equal(maxWindowPowerSum([4, 9], 3), null);
  assert.equal(maxWindowPowerSum([4, 9], 0), null);
});

test('Task 2 — longestUniqueSessionSpan: variable longest window with safe jump', () =&gt; {
  assert.equal(longestUniqueSessionSpan('rkkvzr'), 4); // "kvzr"
  assert.equal(longestUniqueSessionSpan('xyyux'), 3); // "yux"
  assert.equal(longestUniqueSessionSpan('abcdef'), 6);
  assert.equal(longestUniqueSessionSpan('zzzz'), 1);
  assert.equal(longestUniqueSessionSpan(''), 0);
});

test('Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while)', () =&gt; {
  assert.equal(shortestSpanReachingLoad([3, 1, 4, 2, 5, 2], 7), 2); // [2, 5] hoặc [5, 2]
  assert.equal(shortestSpanReachingLoad([1, 1, 1, 9, 1], 9), 1); // [9]
  assert.equal(shortestSpanReachingLoad([2, 2, 2], 10), 0); // không đạt ngưỡng
  assert.equal(shortestSpanReachingLoad([], 5), 0);
});

test('Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion', () =&gt; {
  // [7, 8, 7, 8, 9], k=2 =&gt; [7,8],[7,8,7],[7,8,7,8],[8,7],[8,7,8],[7,8],[8,9] =&gt; 7
  assert.equal(countExactDistinctWindows([7, 8, 7, 8, 9], 2), 7);
  // [4, 4, 4], k=1 =&gt; 6 đoạn; k=2 =&gt; 0
  assert.equal(countExactDistinctWindows([4, 4, 4], 1), 6);
  assert.equal(countExactDistinctWindows([4, 4, 4], 2), 0);
  assert.equal(countExactDistinctWindows([1, 2, 3], 0), 0);
});

test('Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary', () =&gt; {
  // Lưu lượng đều: mỗi 8.000 ms gửi 1 request (7,5 req/phút &lt;= hạn mức 8 / 60.000 ms)
  const steady = Array.from({ length: 12 }, (_, i) =&gt; i * 8000);
  assert.deepEqual(simulateRateLimiters(steady, 60_000, 8), {
    fixedClockAccepted: 12,
    slidingLogAccepted: 12,
  });

  // Đợt dồn ở mép phút: 8 request lúc 59.920..59.990 ms + 8 request lúc 60.000..60.070 ms (16 trong 150 ms)
  const burst = [
    59_920, 59_930, 59_940, 59_950, 59_960, 59_970, 59_980, 59_990,
    60_000, 60_010, 60_020, 60_030, 60_040, 60_050, 60_060, 60_070,
  ];
  assert.deepEqual(simulateRateLimiters(burst, 60_000, 8), {
    fixedClockAccepted: 16,
    slidingLogAccepted: 8,
  });
});

test('Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate', () =&gt; {
  // Chu trình bắt đầu tại chỉ số 3 (a = 3, L = 4) với các nút có id trùng nhau!
  const { head: cycHead, nodes: cycNodes } = buildList([5, 5, 5, 9, 5, 5, 9], 3);
  assert.equal(findCycleEntry(cycHead), cycNodes[3]);

  // Chu trình bắt đầu ngay tại head (a = 0)
  const { head: headLoop, nodes: loopNodes } = buildList([1, 2], 0);
  assert.equal(findCycleEntry(headLoop), loopNodes[0]);

  // Danh sách không chu trình nhưng nhiều nút cùng id (KHÔNG được báo chu trình giả)
  const { head: dupIdsHead } = buildList([7, 7, 7, 7], -1);
  assert.equal(findCycleEntry(dupIdsHead), null);
  assert.equal(findCycleEntry(null), null);

  // Điểm giữa thứ nhất: chẵn 4 nút -&gt; chỉ số 1 (id 20); lẻ 5 nút -&gt; chỉ số 2 (id 30)
  const { head: evenHead, nodes: evenNodes } = buildList([10, 20, 30, 40]);
  assert.equal(splitAtFirstMiddle(evenHead), evenNodes[1]);
  const { head: oddHead, nodes: oddNodes } = buildList([10, 20, 30, 40, 50]);
  assert.equal(splitAtFirstMiddle(oddHead), oddNodes[2]);
  assert.equal(splitAtFirstMiddle(null), null);

  // Danh sách ẩn: tìm khe trùng không sửa mảng đầu vào
  const slots = [3, 1, 4, 2, 5, 2];
  const snapshot = JSON.stringify(slots);
  assert.equal(findDuplicateSensorSlot(slots), 2);
  assert.equal(JSON.stringify(slots), snapshot);
  assert.equal(findDuplicateSensorSlot([2, 2, 2, 2, 2]), 2);
});</code></pre>
</details>
<details><summary>Tệp khởi đầu: <code>khoi-dau/incident.test.mjs</code> (Bộ test sự cố Nhiệm vụ 5)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isStrictPalindromeCode,
  longestDistinctTrace,
  hasParentChainCycle,
  canFixWithOneDrop,
} from './incident-buggy.mjs';

test('Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count', () =&gt; {
  assert.equal(isStrictPalindromeCode('Lab-02:20-baL'), true);
  // Chuỗi toàn dấu câu KHÔNG được chạy ra ngoài biên
  assert.equal(isStrictPalindromeCode('---:::'), true);
  // Chữ số PHẢI được tính (bỏ qua chữ số sẽ trả nhầm true)
  assert.equal(isStrictPalindromeCode('7A'), false);
  assert.equal(isStrictPalindromeCode('9Z0'), false);
  assert.equal(isStrictPalindromeCode('0A0'), true);
});

test('Task 5B — longestDistinctTrace: left pointer must never jump backwards', () =&gt; {
  assert.equal(longestDistinctTrace('rkkvzr'), 4); // "kvzr", không phải 5
  assert.equal(longestDistinctTrace('xyyux'), 3); // "yux", không phải 4
  assert.equal(longestDistinctTrace('mnopmn'), 4);
  assert.equal(longestDistinctTrace(''), 0);
});

test('Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label)', () =&gt; {
  // Chuỗi độ dài chẵn không chu trình (4 nút, nhãn khác nhau) — bắt lỗi kiểm fast.parent trước fast
  const r1 = { id: 1, label: 'Root', parent: null };
  const r2 = { id: 2, label: 'Dept', parent: r1 };
  const r3 = { id: 3, label: 'Lab', parent: r2 };
  const r4 = { id: 4, label: 'Rack', parent: r3 };
  assert.equal(hasParentChainCycle(r4), false);

  // Chuỗi không chu trình nhưng trùng nhãn ("Archive") — bắt lỗi so slow.label === fast.label
  const d1 = { id: 5, label: 'Root', parent: null };
  const d2 = { id: 6, label: 'Archive', parent: d1 };
  const d3 = { id: 7, label: 'Archive', parent: d2 };
  const d4 = { id: 8, label: 'Notes', parent: d3 };
  assert.equal(hasParentChainCycle(d4), false);

  // Chu trình hỏng thật: A -&gt; B -&gt; C -&gt; B
  const a = { id: 10, label: 'LabA', parent: null };
  const b = { id: 11, label: 'LabB', parent: null };
  const c = { id: 12, label: 'LabC', parent: null };
  a.parent = b;
  b.parent = c;
  c.parent = b;
  assert.equal(hasParentChainCycle(a), true);
  assert.equal(hasParentChainCycle(null), false);
});

test('Task 5D — canFixWithOneDrop: branch both left and right at first mismatch', () =&gt; {
  // Chỉ bỏ bên PHẢI ('y' -&gt; "xppx") mới thành công; bỏ bên trái ('p' -&gt; "xpyx") sẽ sai
  assert.equal(canFixWithOneDrop('xppyx'), true);
  assert.equal(canFixWithOneDrop('kmmnk'), true);
  // Chỉ bỏ bên trái mới thành công
  assert.equal(canFixWithOneDrop('xyppx'), true);
  // Vốn đã đối xứng và trường hợp không cứu được
  assert.equal(canFixWithOneDrop('radar'), true);
  assert.equal(canFixWithOneDrop('abcdef'), false);
});</code></pre>
</details>
<details><summary>Tệp khởi đầu: <code>khoi-dau/bench.mjs</code> (Nhiệm vụ 6 — kiểm thử đối chiếu &amp; đo hiệu năng)</summary>
<pre><code class="language-javascript">// Nhiệm vụ 6 — Kiểm thử đối chiếu và đo thật O(n^2) vs O(n) &amp; Set vs Floyd
// Chỉ chạy SAU khi cả 4 Nhiệm vụ trong lab2.mjs đã xanh: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBalancedTriples,
  maxCoolingCapacity,
  compactAndSortPriorities,
  longestUniqueSessionSpan,
  shortestSpanReachingLoad,
  countExactDistinctWindows,
  findCycleEntry,
} from './lab2.mjs';

// Bộ sinh số giả ngẫu nhiên Park-Miller cố định để tái lập được kết quả
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Các trọng tài vét cạn ---
function bruteBalancedTriples(readings) {
  const seen = new Set();
  const res = [];
  for (let i = 0; i &lt; readings.length; i++) {
    for (let j = i + 1; j &lt; readings.length; j++) {
      for (let k = j + 1; k &lt; readings.length; k++) {
        if (readings[i] + readings[j] + readings[k] === 0) {
          const t = [readings[i], readings[j], readings[k]].sort((a, b) =&gt; a - b);
          const key = t.join(',');
          if (!seen.has(key)) {
            seen.add(key);
            res.push(t);
          }
        }
      }
    }
  }
  return res.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
}

function bruteMaxCooling(heights) {
  let best = 0;
  for (let i = 0; i &lt; heights.length; i++) {
    for (let j = i + 1; j &lt; heights.length; j++) {
      const area = Math.min(heights[i], heights[j]) * (j - i);
      if (area &gt; best) best = area;
    }
  }
  return best;
}

function bruteLongestUnique(s) {
  let best = 0;
  for (let i = 0; i &lt; s.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; s.length; j++) {
      if (seen.has(s[j])) break;
      seen.add(s[j]);
      if (j - i + 1 &gt; best) best = j - i + 1;
    }
  }
  return best;
}

function bruteCountExactDistinct(arr, k) {
  let count = 0;
  for (let i = 0; i &lt; arr.length; i++) {
    const seen = new Set();
    for (let j = i; j &lt; arr.length; j++) {
      seen.add(arr[j]);
      if (seen.size === k) count++;
      else if (seen.size &gt; k) break;
    }
  }
  return count;
}

// TODO (Nhiệm vụ 6): tự viết trọng tài vét cạn O(n^2) cho shortestSpanReachingLoad
// Thử từng điểm đầu i, cộng dần theo j tới khi sum &gt;= minTotal; giữ độ dài ngắn nhất (hoặc 0 nếu không có).
function bruteShortestSpan(loads, minTotal) {
  throw new Error('TODO: implement bruteShortestSpan');
}

// TODO (Nhiệm vụ 6): thêm ít nhất 1 ca biên của riêng bạn dạng { loads: [...], minTotal: ... }
// Ví dụ: { loads: [4, 2, 1, 10], minTotal: 10 }
const CUSTOM_SPAN_EDGE_CASES = [
  // Thêm ca biên của bạn vào đây...
];

function findCycleEntryBySet(head) {
  const visited = new Set();
  let cur = head;
  while (cur !== null) {
    if (visited.has(cur)) return { entry: cur, setSize: visited.size };
    visited.add(cur);
    cur = cur.next;
  }
  return { entry: null, setSize: visited.size };
}

// --- Phần 1: 200 ca kiểm thử đối chiếu ngẫu nhiên + ca biên tự thêm ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;
  const ALPHABET = 'abcdefg';

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBalancedTriples
    const n1 = 3 + (rng() % 14);
    const readings = Array.from({ length: n1 }, () =&gt; (rng() % 13) - 6);
    assert.deepEqual(findBalancedTriples(readings), bruteBalancedTriples(readings));

    // 2. maxCoolingCapacity
    const n2 = 2 + (rng() % 25);
    const heights = Array.from({ length: n2 }, () =&gt; rng() % 50);
    assert.equal(maxCoolingCapacity(heights), bruteMaxCooling(heights));

    // 3. compactAndSortPriorities
    const n3 = rng() % 30;
    const prios = Array.from({ length: n3 }, () =&gt; rng() % 3);
    const expectedPrios = [...prios].sort((a, b) =&gt; a - b);
    const actualPrios = compactAndSortPriorities([...prios]);
    assert.deepEqual(actualPrios, expectedPrios);

    // 4. longestUniqueSessionSpan
    const n4 = rng() % 30;
    let s = '';
    for (let i = 0; i &lt; n4; i++) s += ALPHABET[rng() % ALPHABET.length];
    assert.equal(longestUniqueSessionSpan(s), bruteLongestUnique(s));

    // 5. shortestSpanReachingLoad (đối chiếu với trọng tài bruteShortestSpan của bạn)
    const n5 = 1 + (rng() % 30);
    const loads = Array.from({ length: n5 }, () =&gt; 1 + (rng() % 15));
    const minTotal = 1 + (rng() % 120);
    assert.equal(shortestSpanReachingLoad(loads, minTotal), bruteShortestSpan(loads, minTotal));

    // 6. countExactDistinctWindows
    const n6 = 1 + (rng() % 25);
    const sensorIds = Array.from({ length: n6 }, () =&gt; 1 + (rng() % 6));
    const k = 1 + (rng() % 5);
    assert.equal(countExactDistinctWindows(sensorIds, k), bruteCountExactDistinct(sensorIds, k));
  }

  assert.ok(
    CUSTOM_SPAN_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_SPAN_EDGE_CASES'
  );
  for (const tc of CUSTOM_SPAN_EDGE_CASES) {
    assert.equal(
      shortestSpanReachingLoad(tc.loads, tc.minTotal),
      bruteShortestSpan(tc.loads, tc.minTotal)
    );
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (6 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_SPAN_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Phần 2: Đo hiệu năng thật ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  // 1. Hai con trỏ: Container O(n^2) vs O(n)
  for (const n of [5_000, 20_000]) {
    const rng = makeRng(101 + n);
    const heights = Array.from({ length: n }, () =&gt; 1 + (rng() % 10_000));
    const slow = measureMs(() =&gt; bruteMaxCooling(heights));
    const fast = measureMs(() =&gt; maxCoolingCapacity(heights));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[Container n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | twoPtr=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 2. Cửa sổ trượt: trường hợp xấu nhất (toàn số 1, minTotal = n / 2)
  for (const n of [5_000, 20_000]) {
    const loads = new Array(n).fill(1);
    const minTotal = Math.floor(n / 2);
    const slow = measureMs(() =&gt; bruteShortestSpan(loads, minTotal));
    const fast = measureMs(() =&gt; shortestSpanReachingLoad(loads, minTotal));
    assert.equal(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[ShortestSpan n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | window=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 3. Nhanh chậm: Set bộ nhớ O(n) vs Floyd bộ nhớ O(1) trên danh sách chữ "rho" 400.000 nút
  {
    const n = 400_000;
    const entryIdx = Math.floor(n / 2);
    const head = { id: 0, next: null };
    let prev = head;
    let entryNode = null;
    for (let i = 1; i &lt; n; i++) {
      const node = { id: i, next: null };
      if (i === entryIdx) entryNode = node;
      prev.next = node;
      prev = node;
    }
    prev.next = entryNode;

    const bySet = measureMs(() =&gt; findCycleEntryBySet(head));
    const byFloyd = measureMs(() =&gt; findCycleEntry(head));
    assert.equal(bySet.out.entry, entryNode);
    assert.equal(byFloyd.out, entryNode);
    const ratio = (bySet.ms / Math.max(byFloyd.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[CycleEntry n=&#36;{n}] set=&#36;{bySet.ms.toFixed(2)}ms (entries=&#36;{bySet.out.setSize}) | floyd=&#36;{byFloyd.ms.toFixed(2)}ms (extraRefs=2) | speedup=&#36;{ratio}x&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();</code></pre>
</details>
<p><strong>3. Chạy thử kiểm tra môi trường:</strong> đứng bên trong <code>khoi-dau/</code>, chạy bộ test khởi đầu một lần để chắc chắn mọi tệp đã nối đúng (lúc mới tạo, cả 9 test trong <code>lab2.test.mjs</code> sẽ đỏ với thông báo <code>TODO</code>):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab2.test.mjs</code></pre>
<div class="out">✖ Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability (0.513917ms)
✖ Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties (0.067ms)
✖ Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition (0.129375ms)
✖ Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k (0.071125ms)
✖ Task 2 — longestUniqueSessionSpan: variable longest window with safe jump (0.066209ms)
✖ Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while) (0.060666ms)
✖ Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion (0.052833ms)
✖ Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary (0.06725ms)
✖ Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate (0.150708ms)
ℹ tests 9
ℹ suites 0
ℹ pass 0
ℹ fail 9
…
  Error: TODO: implement findBalancedTriples</div>
<p><em>Lưu ý về cột thời gian:</em> các số mili-giây như <code>(0.513917ms)</code> phụ thuộc tải CPU nên giá trị trên máy bạn sẽ khác. Luôn dựa vào số <code>pass</code> và <code>fail</code> để kiểm đạt, không so khớp từng con số mili-giây.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">NV 1–4 trong lab2.mjs</span><span class="lz-d">Hoàn thành từng nhóm hàm theo mỗi bài của chương và chạy lọc test để thấy từng nhiệm vụ chuyển xanh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">NV 5 trong incident-buggy.mjs</span><span class="lz-d">Chạy bộ test sự cố đang đỏ, đọc kỹ 4 triệu chứng thật rồi vá đúng từng lỗi gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">NV 6 trong bench.mjs</span><span class="lz-d">Tự viết trọng tài vét cạn + ca biên, vượt qua 200 ca đối chiếu và đọc tỉ lệ tốc độ đo thật.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Hai con trỏ đối đầu và phân hoạch 3 phần tại chỗ (Bài 2.1 &amp; 2.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-1-hai-con-tro">Bài 2.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-4-luyen">Bài 2.4</a> cho thấy các con trỏ đơn điệu biến vòng lặp O(n³) và O(n²) thành một lượt quét — với điều kiện bạn biết sao chép trước khi sắp xếp, khử trùng đủ mọi vị trí và giữ chặt bất biến.</p>
<p><strong>Việc phải làm trong <code>lab2.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>findBalancedTriples(readings)</code>: trả về mọi bộ ba <strong>khác nhau</strong> <code>[a, b, c]</code> (sắp tăng dần) lấy từ ba chỉ số khác nhau có tổng bằng <code>0</code>, không làm biến đổi mảng <code>readings</code> gốc. Sao chép và sắp bằng comparator số <code>(x, y) =&gt; x - y</code>, dừng sớm khi <code>a[i] &gt; 0</code>, chạy hai con trỏ đối đầu <code>while (l &lt; r)</code> và bỏ trùng ở cả ba vị trí <code>i</code>, <code>l</code>, <code>r</code> (không dùng <code>Set</code>).</li>
  <li>Viết <code>maxCoolingCapacity(barrierHeights)</code>: bắt đầu từ khay rộng nhất (<code>l = 0, r = n - 1</code>), tính diện tích <code>Math.min(h[l], h[r]) * (r - l)</code> và luôn dời bức tường thấp hơn vào trong. Trước khi gõ code, hãy ghi lại trong 1 câu chứng minh: vì sao mọi khay hẹp hơn dùng bức tường thấp hơn đều không thể thắng diện tích hiện tại.</li>
  <li>Viết <code>compactAndSortPriorities(priorities)</code>: mảng chỉ gồm các mức ưu tiên cảnh báo <code>0</code> (khẩn cấp), <code>1</code> (bình thường), <code>2</code> (thấp). Sắp xếp <strong>tại chỗ trong đúng một lượt</strong> (O(n) thời gian, O(1) bộ nhớ, không gọi <code>.sort()</code>) bằng phân hoạch cờ Hà Lan (Dutch National Flag) với 3 con trỏ <code>lo</code>, <code>mid</code>, <code>hi</code> và trả về đúng tham chiếu mảng đó. Nhớ kỹ: khi đổi chỗ <code>mid</code> với <code>hi</code> thì giá trị mới kéo về chưa được xem nên tuyệt đối <strong>không</strong> tăng <code>mid</code>.</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>findBalancedTriples([-3, 1, 1, 2, 2])</code> → <code>[[-3, 1, 2]]</code> (chỉ báo một lần, không trùng).</li>
  <li><code>maxCoolingCapacity([3, 9, 5, 2, 8, 4, 7])</code> → <code>35</code> (tường <code>9</code> ở chỉ số 1 và tường <code>7</code> ở chỉ số 6: rộng 5 × cao 7).</li>
  <li><code>compactAndSortPriorities([2, 0, 1, 2, 0, 2, 1, 0])</code> → <code>[0, 0, 0, 1, 1, 2, 2, 2]</code> tại chỗ.</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 1:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 1" lab2.test.mjs</code></pre>
<div class="out">✔ Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability (1.383666ms)
✔ Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties (0.129083ms)
✔ Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition (0.41275ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 94.060541</div>
<p><strong>Đạt khi:</strong> Cả 3 test của Task 1 đều xanh (<code>pass 3</code>, <code>fail 0</code>), <code>findBalancedTriples</code> giữ nguyên mảng gốc của nơi gọi, và <code>compactAndSortPriorities</code> sửa tại chỗ và trả về đúng tham chiếu mảng đầu vào.</p>

<h4>Nhiệm vụ 2 — Cửa sổ trượt cố định, co giãn dài nhất và co giãn ngắn nhất (Bài 2.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Bài 2.2</a> tách rõ ba biến thể cửa sổ trượt trông gần giống hệt nhau nhưng ghi nhận đáp án ở vị trí hoàn toàn khác nhau. Viết cả ba cạnh nhau giúp bạn không bao giờ nhầm khuôn khi vào phòng phỏng vấn.</p>
<p><strong>Việc phải làm trong <code>lab2.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>maxWindowPowerSum(watts, k)</code>: cửa sổ cố định cỡ <code>k</code>. Trả <code>null</code> nếu <code>k &lt;= 0 || k &gt; watts.length</code>. Cộng <code>k</code> phần tử đầu tiên, rồi trượt bằng <code>sum += watts[r] - watts[r - k]</code>. Vì kích thước cửa sổ không co giãn nên hàm này chạy đúng ngay cả khi có số âm.</li>
  <li>Viết <code>longestUniqueSessionSpan(events)</code>: cửa sổ co giãn <strong>dài nhất</strong>. Lưu chỉ số xuất hiện gần nhất của từng ký tự trong <code>Map</code>; khi gặp lại <code>ch</code>, nhảy con trỏ trái bằng <code>l = Math.max(l, last.get(ch) + 1)</code> để <code>l</code> không bao giờ đi lùi, rồi cập nhật kỷ lục <code>r - l + 1</code>.</li>
  <li>Viết <code>shortestSpanReachingLoad(loads, minTotal)</code>: cửa sổ co giãn <strong>ngắn nhất</strong> trên mảng toàn số dương (nhớ lại <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Bài 1.2</a>: nếu có số âm thì cửa sổ trượt gãy và phải chuyển sang tổng tiền tố). Cộng <code>loads[r]</code>, rồi <code>while (sum &gt;= minTotal)</code> thì ghi nhận <code>Math.min(best, r - l + 1)</code> <em>bên trong</em> vòng lặp trước khi trừ <code>loads[l++]</code>. Không có đoạn nào đạt ngưỡng thì trả <code>0</code>.</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>maxWindowPowerSum([15, -4, 22, 8, -10, 30, 5], 3)</code> → <code>33</code> (khối đầu <code>[15, -4, 22]</code>); <code>maxWindowPowerSum([-8, -3, -5, -2, -9], 2)</code> → <code>-7</code>.</li>
  <li><code>longestUniqueSessionSpan('rkkvzr')</code> → <code>4</code> (<code>"kvzr"</code>, không phải <code>5</code>).</li>
  <li><code>shortestSpanReachingLoad([3, 1, 4, 2, 5, 2], 7)</code> → <code>2</code> (<code>[2, 5]</code> hoặc <code>[5, 2]</code>).</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 2:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 2" lab2.test.mjs</code></pre>
<div class="out">✔ Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k (1.779833ms)
✔ Task 2 — longestUniqueSessionSpan: variable longest window with safe jump (0.109833ms)
✔ Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while) (0.085292ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.527167</div>
<p><strong>Đạt khi:</strong> Cả 3 test của Task 2 đều xanh (<code>pass 3</code>, <code>fail 0</code>), xử lý đúng mảng toàn số âm ở cửa sổ cố định, vượt qua ca bẫy nhảy lùi (<code>'rkkvzr'</code>, <code>'xyyux'</code>) và trả <code>0</code> khi không đạt ngưỡng tải.</p>

<h4>Nhiệm vụ 3 — Đếm mảng con đúng k loại và mô phỏng bộ giới hạn tốc độ LabFlow (Bài 2.2 &amp; 2.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Hai kỹ năng ăn điểm nhất ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Bài 2.2</a> là đổi bài đếm "đúng k" (vốn không đơn điệu) thành <code>atMost(k) - atMost(k - 1)</code> và dựng bộ giới hạn tốc độ kiểu nhật ký cửa sổ trượt — đúng cơ chế <code>cuongthai.com</code> đang chạy trong <code>defaultGioiHan.ts</code> để chặn đợt dồn request ở mép phút (xem thêm bản dựng trên Redis ở <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 — Giới hạn tần suất, bốn cách</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Tính nguyên tử</a>).</p>
<p><strong>Việc phải làm trong <code>lab2.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>countExactDistinctWindows(sensorIds, k)</code>: nếu <code>k &lt;= 0</code> trả <code>0</code>. Viết hàm phụ <code>countAtMostDistinct(arr, limit)</code> dùng <code>Map</code> đếm tần suất: mở rộng <code>r</code>, co <code>l</code> khi <code>freq.size &gt; limit</code> (bắt buộc gọi <code>freq.delete(leftId)</code> khi bộ đếm về <code>0</code>), và cộng <code>r - l + 1</code> mảng con hợp lệ kết thúc tại <code>r</code>. Trả về <code>countAtMostDistinct(sensorIds, k) - countAtMostDistinct(sensorIds, k - 1)</code>.</li>
  <li>Viết <code>simulateRateLimiters(timestampsMs, windowMs, limit)</code>: nhận mảng mốc thời gian request tăng dần (mili-giây), mô phỏng song song 2 bộ giới hạn và trả về <code>{ fixedClockAccepted, slidingLogAccepted }</code>:
    <ul>
      <li><strong>Cửa sổ cố định theo đồng hồ (<code>fixedClock</code>):</strong> tính ô <code>Math.floor(t / windowMs)</code>; sang ô mới thì đặt lại bộ đếm về 0 và nhận request khi <code>bucketCount &lt; limit</code>.</li>
      <li><strong>Nhật ký cửa sổ trượt (<code>slidingLog</code>):</strong> lưu các mốc đã nhận vào mảng <code>log</code> kèm chỉ số đơn điệu <code>head</code> (tránh gọi <code>Array.shift()</code> vốn tốn O(độ dài <code>log</code>) mỗi lần dời và chỉ thành nút thắt khi <code>limit</code> lớn — bạn sẽ đo thật bẫy này ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>). Với mỗi mốc <code>t</code>, bỏ mốc hết hạn bằng <code>while (head &lt; log.length &amp;&amp; log[head] &lt;= t - windowMs) head++</code> (cửa sổ hoạt động là <code>(t - windowMs, t]</code>), rồi nhận nếu <code>log.length - head &lt; limit</code>.</li>
    </ul>
  </li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>countExactDistinctWindows([7, 8, 7, 8, 9], 2)</code> → <code>12 - 5 = 7</code>.</li>
  <li>16 request dồn qua mốc 60.000 ms (8 request lúc 59.920–59.990 ms + 8 request lúc 60.000–60.070 ms) với <code>windowMs = 60_000, limit = 8</code> → <code>{ fixedClockAccepted: 16, slidingLogAccepted: 8 }</code>.</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 3:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 3" lab2.test.mjs</code></pre>
<div class="out">✔ Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion (1.016125ms)
✔ Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary (0.4705ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.518834</div>
<p><strong>Đạt khi:</strong> Cả 2 test của Task 3 đều xanh (<code>pass 2</code>, <code>fail 0</code>), lưu lượng bình thường được cả hai bộ nhận đủ 12 request, còn đợt dồn ở mép cho thấy cửa sổ cố định lọt <code>16</code> trong khi nhật ký cửa sổ trượt giữ đúng <code>8</code>.</p>

<h4>Nhiệm vụ 4 — Con trỏ nhanh chậm: điểm vào Floyd, điểm giữa thứ nhất và danh sách ẩn (Bài 2.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-3-nhanh-cham">Bài 2.3</a> chứng minh chỉ hai biến chạy tốc độ 1 và 2 là đủ để phát hiện chu trình, chỉ đúng điểm vào, tách đôi danh sách và tìm số trùng trên mảng trong O(1) bộ nhớ phụ — đúng câu hỏi nối tiếp của người phỏng vấn ngay sau khi bạn đề xuất dùng <code>Set</code>.</p>
<p><strong>Việc phải làm trong <code>lab2.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>findCycleEntry(head)</code>: đặt <code>slow = fast = head</code>. Lặp <code>while (fast !== null &amp;&amp; fast.next !== null)</code>, cho <code>slow</code> đi 1 bước và <code>fast</code> đi 2 bước. Khi <code>slow === fast</code> (so tham chiếu nút, tuyệt đối không so <code>slow.id === fast.id</code>!), chạy Pha 2: đặt <code>p = head</code>, <code>q = slow</code>, cả hai đi từng bước cho tới khi <code>p === q</code> rồi trả về <code>p</code>. Không có chu trình thì trả <code>null</code>.</li>
  <li>Viết <code>splitAtFirstMiddle(head)</code>: trả <code>null</code> nếu <code>head === null</code>. Ngược lại đặt <code>slow = fast = head</code> và lặp <code>while (fast.next !== null &amp;&amp; fast.next.next !== null)</code> để danh sách độ dài chẵn dừng ở <strong>điểm giữa thứ nhất</strong> (cuối nửa trái — bước chuẩn bị cho tách đôi và kiểm tra đối xứng sẽ học sâu ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Bài 3.3</a>).</li>
  <li>Viết <code>findDuplicateSensorSlot(nums)</code>: mảng dài <code>n + 1</code> chứa các số trong <code>1..n</code> với đúng một giá trị bị trùng. Đọc mảng thành danh sách ẩn <code>i -&gt; nums[i]</code>, chạy Pha 1 của Floyd bằng vòng <code>do … while (slow !== fast)</code> xuất phát từ <code>nums[0]</code>, rồi Pha 2 đưa <code>p = nums[0]</code> và <code>q = slow</code> đi từng bước cho tới khi gặp nhau — không sửa mảng <code>nums</code>, bộ nhớ phụ O(1). (Sang <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Bài 4.3</a> bạn sẽ biết thêm cách thứ hai bằng tìm nhị phân O(n log n).)</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li>Danh sách 7 nút có nhiều <code>id</code> giống nhau và chu trình quay về chỉ số 3 → trả đúng tham chiếu <code>nodes[3]</code>; danh sách không vòng <code>[7, 7, 7, 7]</code> → <code>null</code>.</li>
  <li><code>splitAtFirstMiddle</code> trên <code>[10, 20, 30, 40]</code> → nút <code>20</code> (không phải <code>30</code>); trên <code>[10, 20, 30, 40, 50]</code> → nút <code>30</code>.</li>
  <li><code>findDuplicateSensorSlot([3, 1, 4, 2, 5, 2])</code> → <code>2</code> (đường đi <code>0 → 3 → 2 → 4 → 5 → 2 …</code>; hai mũi tên cùng chỉ vào <code>2</code>).</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 4:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 4" lab2.test.mjs</code></pre>
<div class="out">✔ Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate (1.186125ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.387333</div>
<p><strong>Đạt khi:</strong> Test Task 4 xanh (<code>pass 1</code>, <code>fail 0</code>), qua được cả chu trình bắt đầu ngay tại <code>head</code> (<code>a = 0</code>), không báo chu trình giả khi nhiều nút trùng <code>id</code>, trả đúng điểm giữa thứ nhất ở độ dài chẵn và giữ nguyên mảng <code>nums</code>.</p>

<h4>Nhiệm vụ 5 — Bắt lỗi sự cố thật: chẩn đoán và vá 4 lỗi trong <code>incident-buggy.mjs</code> (Bài 2.1–2.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Ngoài đời đi làm, lỗi con trỏ hiếm khi lộ ở vài test đơn giản — chúng chỉ nổ khi gặp chuỗi toàn dấu câu, chuỗi lặp đặc biệt, chuỗi <code>parentId</code> độ dài chẵn, hoặc ký tự lỗi nằm bên phải. Một bạn trong nhóm vừa đẩy <code>incident-buggy.mjs</code> lên staging của LabFlow và 4 cảnh báo đồng loạt nổ.</p>
<p>Trước hết, chạy bộ test sự cố đang đỏ và đọc kỹ cả 4 triệu chứng:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✖ Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count (0.468083ms)
✖ Task 5B — longestDistinctTrace: left pointer must never jump backwards (0.476917ms)
✖ Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label) (0.088792ms)
✖ Task 5D — canFixWithOneDrop: branch both left and right at first mismatch (0.112459ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
…
  TypeError: Cannot read properties of undefined (reading 'toLowerCase')
…
  5 !== 4
…
  TypeError: Cannot read properties of null (reading 'parent')
…
  false !== true</div>
<p><strong>4 triệu chứng cần tự chẩn đoán trong <code>incident-buggy.mjs</code></strong> (đọc mã lỗi trước, tự đoán nguyên nhân gốc, sửa, ghi 1–2 câu nguyên nhân gốc của từng lỗi vào tệp <code>NOTES.md</code> rồi chạy lại; chỉ mở từng tầng Gợi ý 1 → 3 nếu kẹt quá 5 phút):</p>
<ol>
  <li><strong>Sự cố 5A (<code>isStrictPalindromeCode</code>, Bài 2.1):</strong> sập <code>TypeError: Cannot read properties of undefined (reading 'toLowerCase')</code> với <code>'---:::'</code> — và kể cả khi đã chặn biên, chuỗi <code>'7A'</code> vẫn trả sai giá trị đúng/sai.</li>
  <li><strong>Sự cố 5B (<code>longestDistinctTrace</code>, Bài 2.2):</strong> trả <code>5</code> thay vì <code>4</code> với <code>'rkkvzr'</code> (và <code>4</code> thay vì <code>3</code> với <code>'xyyux'</code>).</li>
  <li><strong>Sự cố 5C (<code>hasParentChainCycle</code>, Bài 2.3):</strong> sập <code>TypeError: Cannot read properties of null (reading 'parent')</code> trên chuỗi 4 nút không chu trình — và sau khi sửa lỗi sập, một chuỗi thư mục hợp lệ có hai thư mục khác nhau cùng tên <code>'Archive'</code> vẫn bị báo chu trình giả.</li>
  <li><strong>Sự cố 5D (<code>canFixWithOneDrop</code>, Bài 2.4):</strong> trả <code>false</code> với <code>'xppyx'</code> và <code>'kmmnk'</code> dù chỉ cần bỏ một ký tự là chuỗi đối xứng.</li>
</ol>
<p>Chạy lại <code>incident.test.mjs</code> sau khi vá đủ 4 sự cố:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✔ Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count (0.444042ms)
✔ Task 5B — longestDistinctTrace: left pointer must never jump backwards (0.094959ms)
✔ Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label) (0.086958ms)
✔ Task 5D — canFixWithOneDrop: branch both left and right at first mismatch (0.443791ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.564833</div>
<p><strong>Đạt khi:</strong> Cả 4 test trong <code>incident.test.mjs</code> đều xanh (<code>pass 4</code>, <code>fail 0</code>), và bạn đã viết 1–2 câu nguyên nhân gốc của từng lỗi vào tệp <code>NOTES.md</code> (đủ cả 2 lỗi ẩn trong 5A và 5C) rồi đối chiếu với đoạn "Nguyên nhân gốc Nhiệm vụ 5" ở Gợi ý 2.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu và đo hiệu năng thật trong <code>bench.mjs</code> (Bài 0.1, 0.2, 2.1–2.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Vài unit test viết tay không đủ bảo chứng rằng quy tắc dời con trỏ hay co cửa sổ của bạn đúng ở mọi ca biên. Tự viết trọng tài vét cạn O(n²) hiển-nhiên-đúng rồi đối chiếu 200 ca ngẫu nhiên (kỷ luật <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">Bài 0.2</a>) sẽ bắt sạch lỗi lệch một, còn số đo thật giúp bạn thấy tận mắt đường cong <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Bài 0.1</a> và khoảng cách Set vs Floyd ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-3-nhanh-cham">Bài 2.3</a>.</p>
<div class="callout warn"><p><strong>Điều kiện trước khi chạy <code>bench.mjs</code>:</strong> chỉ chạy Nhiệm vụ 6 sau khi cả 4 Nhiệm vụ đầu đã xanh hết (<code>lab2.test.mjs</code> báo <code>pass 9</code>, <code>fail 0</code>). Nếu còn bất kỳ hàm <code>TODO</code> nào trong <code>lab2.mjs</code>, lệnh sẽ dừng ngay với lỗi <code>Error: TODO: implement …</code>.</p></div>
<p><strong>Bước 6A — Hoàn thành 2 chỗ <code>TODO</code> trong <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Tự viết trọng tài vét cạn <code>bruteShortestSpan(loads, minTotal)</code> bằng hai vòng lặp O(n²): với mỗi điểm đầu <code>i</code>, cộng dồn theo <code>j</code> tới khi <code>sum &gt;= minTotal</code>, cập nhật độ dài ngắn nhất rồi <code>break</code>. Không đoạn nào đạt thì trả <code>0</code>.</li>
  <li>Thêm ít nhất <strong>1 ca biên tự nghĩ</strong> vào <code>CUSTOM_SPAN_EDGE_CASES</code> — ví dụ một đỉnh đột biến ở cuối mảng <code>{ loads: [4, 2, 1, 10], minTotal: 10 }</code> (đáp án <code>1</code>) hoặc tổng toàn mảng vừa khít ngưỡng <code>{ loads: [3, 3, 3], minTotal: 9 }</code> (đáp án <code>3</code>).</li>
</ol>
<p><strong>Bước 6B — Chạy kiểm thử đối chiếu và đo tốc độ:</strong></p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<div class="out">DIFF-TEST: 200/200 PASS (6 functions verified against brute-force)
CUSTOM-EDGE: 2 case(s) PASS

BENCHMARK (Node v26.8.1, darwin arm64):
[Container n=5000] brute=44.48ms | twoPtr=0.05ms | speedup=891.9x
[Container n=20000] brute=737.80ms | twoPtr=0.05ms | speedup=16009.9x
[ShortestSpan n=5000] brute=9.67ms | window=0.06ms | speedup=169.2x
[ShortestSpan n=20000] brute=154.30ms | window=0.08ms | speedup=1983.5x
[CycleEntry n=400000] set=26.83ms (entries=400000) | floyd=1.69ms (extraRefs=2) | speedup=15.9x</div>
<p><em>Lưu ý về số đo:</em> số liệu trên đo trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ cho ra số mili-giây khác. Hãy đọc <strong>tỉ lệ tăng trên chính máy bạn</strong>:</p>
<ul>
  <li><strong>Đường cong Container:</strong> khi <code>n</code> tăng 4 lần (5.000 → 20.000), bản vét cạn tăng ~16,6 lần (<code>44,48 → 737,80 ms</code>, khớp đúng bậc hai 4² = 16), còn hai con trỏ giữ dưới một phần mười mili-giây (<code>0,05 ms</code>).</li>
  <li><strong>Đường cong ShortestSpan:</strong> <code>n</code> tăng 4 lần làm vét cạn tăng ~16,0 lần (<code>9,67 → 154,30 ms</code>), còn cửa sổ trượt chỉ tốn dưới <code>0,1 ms</code>.</li>
  <li><strong>Cùng Big-O, khác hẳn chi phí thật (Set vs Floyd):</strong> trên 400.000 nút cả hai đều là O(n) thời gian, nhưng <code>Set</code> tốn <code>26,83 ms</code> và ôm <code>400.000</code> tham chiếu (băm, dò bảng, nới bảng), còn Floyd chỉ tốn <code>1,69 ms</code> với đúng <code>2</code> tham chiếu phụ — <strong>nhanh hơn 15,9 lần</strong> trên máy soạn.</li>
</ul>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> in ra <code>DIFF-TEST: 200/200 PASS (6 functions verified against brute-force)</code> cùng <code>CUSTOM-EDGE: … PASS</code> với mã thoát 0, và số đo trên máy bạn cho thấy rõ cả hai bước nhảy O(n²) → O(n) lẫn việc Floyd vượt trội <code>Set</code> về thời gian và bộ nhớ.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để con trỏ trái nhảy lùi hoặc quên xoá khoá khi bộ đếm về 0.</strong> Trong <code>longestUniqueSessionSpan</code>, viết <code>l = last.get(ch) + 1</code> thiếu <code>Math.max</code> sẽ khiến một ký tự cũ nằm ngoài cửa sổ kéo <code>l</code> tụt về sau (với <code>'rkkvzr'</code>, chữ <code>'r'</code> cuối kéo <code>l</code> từ 2 lùi về 1, đếm nhầm cả hai chữ <code>'k'</code>). Còn trong <code>countExactDistinctWindows</code>, giảm bộ đếm về <code>0</code> mà không gọi <code>freq.delete(leftId)</code> sẽ để lại khoá "ma" làm <code>freq.size</code> đếm dư số cảm biến khác nhau.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi điểm xuất phát của Floyd hoặc đảo ngược thứ tự kiểm null.</strong> Viết <code>while (fast.next !== null &amp;&amp; fast !== null)</code> sẽ lọt qua mọi danh sách độ dài lẻ rồi ném <code>TypeError</code> ở mọi danh sách độ dài chẵn khi <code>fast</code> nhảy vào <code>null</code>. Còn cho Pha 1 bắt đầu với <code>fast = head.next</code> (để né vòng <code>do … while</code>) sẽ phá vỡ đẳng thức <code>a = kL - b</code> — hai con trỏ Pha 2 sẽ chạy đuổi nhau quanh vòng mãi mãi! Luôn xuất phát cả hai con trỏ ở cùng một vị trí trong cả hai pha.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> Với <code>[-3, 1, 1, 2, 2]</code>, <code>findBalancedTriples</code> trả về <code>[-3, 1, 2]</code> hai lần; còn với <code>[-10, 4, 6, -4, 0, 4, -4, 10, 0, 0]</code> thì lặp <code>[-4, 0, 4]</code>, bỏ sót <code>[0, 0, 0]</code>, hoặc mất cả <code>[-10, 0, 10]</code> lẫn <code>[-10, 4, 6]</code>. <strong>Nguyên nhân:</strong> chỉ bỏ trùng ở <code>i</code> mà quên bỏ ở <code>l</code> và <code>r</code>, so <code>a[i] === a[i + 1]</code> thay vì <code>a[i - 1]</code> (làm rớt <code>[0, 0, 0]</code>), hoặc gọi <code>.sort()</code> thiếu <code>(x, y) =&gt; x - y</code> (sắp theo chuỗi khiến <code>10</code> đứng trước <code>4</code>). <strong>Cách sửa:</strong> sao chép, sắp bằng comparator số và khử trùng ở cả 3 vị trí theo giá trị đứng ngay trước nó.</li>
  <li><strong>Triệu chứng:</strong> <code>compactAndSortPriorities</code> để sót số <code>0</code> nằm giữa vùng số <code>1</code>. <strong>Nguyên nhân:</strong> tăng <code>mid++</code> ngay sau khi đổi chỗ <code>priorities[mid]</code> với <code>priorities[hi]</code>, bỏ qua phần tử chưa xem vừa từ cuối đổi lên. <strong>Cách sửa:</strong> ở nhánh <code>=== 2</code> chỉ giảm <code>hi--</code>, giữ nguyên <code>mid</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>shortestSpanReachingLoad</code> cho độ dài lệch nguyên một cửa sổ. <strong>Nguyên nhân:</strong> dùng nhầm khuôn "dài nhất" (ghi nhận <em>sau</em> vòng <code>while</code> khi cửa sổ đã không còn đạt <code>minTotal</code>). <strong>Cách sửa:</strong> cửa sổ ngắn nhất phải co <code>while (sum &gt;= minTotal)</code> và ghi nhận <code>r - l + 1</code> <em>bên trong</em> vòng <code>while</code> trước khi trừ <code>loads[l++]</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>simulateRateLimiters</code> chậm đi rõ rệt khi <code>limit</code> (độ dài nhật ký đang sống) lớn — lưu ý các test trong bài này dùng <code>limit = 8</code> và bài lab không đo riêng <code>shift()</code> nên độ chậm chưa lộ ở đây. <strong>Nguyên nhân:</strong> gọi <code>log.shift()</code> trong vòng loại mốc cũ tốn O(độ dài <code>log</code>) cho mỗi lần dời vì phải đẩy toàn bộ phần tử còn lại sang trái; chỉ thành vấn đề thật khi <code>log</code> lớn (đo thật ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>). <strong>Cách sửa:</strong> giữ chỉ số <code>head</code> tăng đơn điệu và kiểm tra số request đang sống bằng <code>log.length - head</code> để mỗi lần loại mốc tốn O(1) khấu hao ngay cả khi <code>limit</code> lớn.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng tầng gợi ý một khi bạn bị kẹt quá 5 phút.</p>
<details><summary>Gợi ý 1 — Bảng chọn mẫu và biến thể cho từng nhiệm vụ</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> 3Sum = sao chép + sắp số + cố định <code>i</code> + Two Sum II khử trùng 3 chỗ. Container = hai đầu rộng nhất, dời tường thấp hơn. Mức ưu tiên = phân hoạch 3 phần <code>[0, lo) = 0</code>, <code>[lo, mid) = 1</code>, <code>[mid, hi] = chưa xem</code>, <code>(hi, end] = 2</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Cửa sổ cố định cộng <code>watts[r]</code>, trừ <code>watts[r - k]</code>. Cửa sổ dài nhất nhảy <code>l</code> đơn điệu. Cửa sổ ngắn nhất co khi còn hợp lệ và ghi nhận ngay trong <code>while</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Đúng <code>k</code> loại = <code>atMost(k) - atMost(k - 1)</code>; tại mỗi <code>r</code>, mọi điểm đầu trong <code>[l..r]</code> đều hợp lệ nên cộng <code>r - l + 1</code>. Nhật ký trượt lưu mốc đã nhận và đẩy <code>head</code> qua khỏi <code>t - windowMs</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Pha 1 Floyd tìm điểm gặp trong vòng; Pha 2 đi tốc độ 1 từ <code>head</code> và từ điểm gặp. Điểm giữa thứ nhất dò trước hai bước: <code>fast.next &amp;&amp; fast.next.next</code>. Khe trùng đọc mảng như cạnh <code>i -&gt; nums[i]</code>.</li>
  <li><strong>Nhiệm vụ 5 (câu hỏi chẩn đoán):</strong> Chạy <code>incident.test.mjs</code>, đọc đầu vào gây đỏ cùng dòng stack trace đầu tiên của từng cảnh báo rồi đối chiếu xem bất biến Chương 2 nào bị phá: (5A) lần tay <code>l</code> và <code>r</code> trên chuỗi toàn dấu câu, sau đó kiểm tra những nhóm ký tự nào được tính là chữ-số; (5B) lần tay đoạn cửa sổ <code>[l, r]</code> từng bước trên <code>'rkkvzr'</code> xem <code>l</code> có bị kéo lùi không; (5C) đọc dòng stack trace đầu tiên trên chuỗi 4 nút không vòng để biết biến nào có thể là <code>null</code>, rồi tự hỏi hai nút khác nhau có thể trùng thuộc tính gì mà vẫn không tạo chu trình; (5D) lần tay <code>'xppyx'</code> tới cặp lệch đầu tiên <code>(l, r)</code> và liệt kê mọi cách hợp lệ để dùng quyền xoá duy nhất.</li>
  <li><strong>Nhiệm vụ 6:</strong> Trong <code>bruteShortestSpan</code>, thử từng điểm đầu <code>i</code> và kéo <code>j</code> sang phải; vị trí <code>j</code> đầu tiên đạt <code>minTotal</code> chính là đoạn ngắn nhất bắt đầu tại <code>i</code> nên <code>break</code> ngay được.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Bất biến, ca biên và nguyên nhân gốc Nhiệm vụ 5</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Trong <code>findBalancedTriples</code>, dừng sớm khi <code>a[i] &gt; 0</code>; bỏ qua nếu <code>i &gt; 0 &amp;&amp; a[i] === a[i - 1]</code>; khi trúng tổng 0 thì <code>l++; r--;</code> rồi bỏ tiếp các giá trị bằng nhau khi <code>l &lt; r</code>. Trong <code>compactAndSortPriorities</code>, lặp <code>while (mid &lt;= hi)</code> (có dấu bằng vì tại <code>mid === hi</code> phần tử đó vẫn chưa xem!).</li>
  <li><strong>Nhiệm vụ 2:</strong> Khởi tạo <code>best</code> trong <code>maxWindowPowerSum</code> bằng tổng cửa sổ đầu tiên (KHÔNG bằng <code>0</code> — mảng toàn số âm sẽ sai!). Trong <code>shortestSpanReachingLoad</code>, khởi tạo <code>best = Infinity</code> và trả <code>best === Infinity ? 0 : best</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Trong <code>countAtMostDistinct</code>, xử lý <code>limit &lt;= 0</code> bằng cách trả <code>0</code> ngay (để <code>atMost(0)</code> chạy sạch khi <code>k = 1</code>). Luôn gọi <code>freq.delete(leftId)</code> khi bộ đếm về <code>0</code>.</li>
  <li><strong>Nhiệm vụ 4:</strong> Trong <code>findDuplicateSensorSlot</code>, giữ cùng một quy ước xuất phát (<code>nums[0]</code>) ở CẢ Pha 1 lẫn Pha 2, và dùng <code>do … while (slow !== fast)</code> ở Pha 1 để vòng lặp chạy ít nhất một bước.</li>
  <li><strong>Nguyên nhân gốc Nhiệm vụ 5:</strong> (5A) hai vòng bỏ qua dấu câu thiếu <code>l &lt; r</code> (chạy tràn biên với <code>'---:::'</code>) VÀ <code>isAsciiLetter</code> bỏ quên chữ số ASCII 48–57; (5B) <code>l = last.get(ch) + 1</code> thiếu <code>Math.max(l, …)</code>; (5C) <code>fast.parent !== null &amp;&amp; fast !== null</code> đọc <code>fast.parent</code> trước khi kiểm <code>fast</code> VÀ <code>slow.label === fast.label</code> so nhãn chữ thay vì so tham chiếu nút <code>slow === fast</code>; (5D) chỉ thử nhánh trái <code>isPalindromeRange(frame, l + 1, r)</code> mà thiếu <code>|| isPalindromeRange(frame, l, r - 1)</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Công thức lõi (gần lời giải)</summary>
<ul>
  <li><strong>Ba nhánh phân hoạch (NV 1):</strong> <code>if (p[mid] === 0) { swap(lo, mid); lo++; mid++; } else if (p[mid] === 1) { mid++; } else { swap(mid, hi); hi--; }</code></li>
  <li><strong>Vòng lặp cửa sổ ngắn nhất (NV 2):</strong> <code>sum += loads[r]; while (sum &gt;= minTotal) { best = Math.min(best, r - l + 1); sum -= loads[l++]; }</code></li>
  <li><strong>Loại mốc cũ nhật ký trượt (NV 3):</strong> <code>while (head &lt; log.length &amp;&amp; log[head] &lt;= t - windowMs) head++; if (log.length - head &lt; limit) { log.push(t); slidingLogAccepted++; }</code></li>
  <li><strong>Floyd Pha 1 + Pha 2 (NV 4):</strong> <code>while (fast !== null &amp;&amp; fast.next !== null) { slow = slow.next; fast = fast.next.next; if (slow === fast) { let p = head, q = slow; while (p !== q) { p = p.next; q = q.next; } return p; } }</code></li>
  <li><strong>Bản vá Nhiệm vụ 5:</strong> (5A) thêm kiểm chữ số <code>48..57</code> + chặn <code>l &lt; r</code> ở cả hai vòng bỏ qua; (5B) <code>l = Math.max(l, last.get(ch) + 1)</code>; (5C) <code>while (fast !== null &amp;&amp; fast.parent !== null)</code> và <code>if (slow === fast) return true</code>; (5D) <code>return isPalindromeRange(frame, l + 1, r) || isPalindromeRange(frame, l, r - 1)</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Hai con trỏ đối đầu &amp; phân hoạch 3 phần (<code>findBalancedTriples</code>, <code>maxCoolingCapacity</code>, <code>compactAndSortPriorities</code>)</td><td>2</td><td>Cả 3 test Task 1 xanh; sắp số không sửa mảng gốc; khử trùng 3 chỗ không dùng <code>Set</code>; phân hoạch cờ Hà Lan tại chỗ 1 lượt.</td></tr>
<tr><td>Nhiệm vụ 2 — Cửa sổ cố định, dài nhất &amp; ngắn nhất (3 hàm)</td><td>2</td><td>Cả 3 test Task 2 xanh; xử lý đúng mảng toàn số âm ở cửa sổ cố định, nhảy đơn điệu an toàn và ghi nhận ngắn nhất bên trong <code>while</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — Đếm đúng k loại &amp; bộ giới hạn tốc độ (2 hàm)</td><td>1.5</td><td>Cả 2 test Task 3 xanh; xoá khoá khi bộ đếm về 0; nhật ký trượt dùng con trỏ <code>head</code> (không gọi <code>shift()</code>) và chặn được đợt dồn mép phút.</td></tr>
<tr><td>Nhiệm vụ 4 — Con trỏ nhanh chậm (3 hàm)</td><td>1.5</td><td>Test Task 4 xanh; bộ nhớ phụ O(1); so nút theo tham chiếu; trả đúng điểm giữa thứ nhất; không sửa mảng <code>nums</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Chẩn đoán &amp; sửa 4 sự cố trong <code>incident-buggy.mjs</code></td><td>2</td><td>Cả 4 test trong <code>incident.test.mjs</code> xanh (0,5 điểm/lỗi) và tệp <code>NOTES.md</code> ghi 1–2 câu nguyên nhân gốc cho từng lỗi (đủ 2 lỗi kép ở 5A và 5C), đã đối chiếu với Gợi ý 2.</td></tr>
<tr><td>Nhiệm vụ 6 — Kiểm thử đối chiếu &amp; phân tích số đo</td><td>1</td><td>Tự viết <code>bruteShortestSpan</code> + thêm ≥ 1 ca biên; <code>node bench.mjs</code> báo <code>DIFF-TEST: 200/200 PASS</code> + <code>CUSTOM-EDGE</code> đạt; đọc số đo máy mình để giải thích O(n²) vs O(n) và Set vs Floyd.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>13/13 unit test + 200/200 ca đối chiếu + ca biên tự thêm đều xanh ở đúng độ phức tạp mục tiêu O(n) / O(n²) / bộ nhớ O(1).</strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Mã lời giải đầy đủ trong <code>giai/lab2.mjs</code>:</p>
<pre><code class="language-javascript">// giai/lab2.mjs
export function findBalancedTriples(readings) {
  const a = [...readings].sort((x, y) =&gt; x - y);
  const res = [];
  for (let i = 0; i &lt; a.length - 2; i++) {
    if (a[i] &gt; 0) break;
    if (i &gt; 0 &amp;&amp; a[i] === a[i - 1]) continue;
    let l = i + 1;
    let r = a.length - 1;
    while (l &lt; r) {
      const sum = a[i] + a[l] + a[r];
      if (sum === 0) {
        res.push([a[i], a[l], a[r]]);
        l++;
        r--;
        while (l &lt; r &amp;&amp; a[l] === a[l - 1]) l++;
        while (l &lt; r &amp;&amp; a[r] === a[r + 1]) r--;
      } else if (sum &lt; 0) {
        l++;
      } else {
        r--;
      }
    }
  }
  return res;
}

export function maxCoolingCapacity(barrierHeights) {
  let l = 0;
  let r = barrierHeights.length - 1;
  let best = 0;
  while (l &lt; r) {
    const h = Math.min(barrierHeights[l], barrierHeights[r]);
    const area = h * (r - l);
    if (area &gt; best) best = area;
    if (barrierHeights[l] &lt; barrierHeights[r]) {
      l++;
    } else {
      r--;
    }
  }
  return best;
}

export function compactAndSortPriorities(priorities) {
  let lo = 0;
  let mid = 0;
  let hi = priorities.length - 1;
  while (mid &lt;= hi) {
    if (priorities[mid] === 0) {
      [priorities[lo], priorities[mid]] = [priorities[mid], priorities[lo]];
      lo++;
      mid++;
    } else if (priorities[mid] === 1) {
      mid++;
    } else {
      [priorities[mid], priorities[hi]] = [priorities[hi], priorities[mid]];
      hi--;
    }
  }
  return priorities;
}

export function maxWindowPowerSum(watts, k) {
  if (k &lt;= 0 || k &gt; watts.length) return null;
  let sum = 0;
  for (let i = 0; i &lt; k; i++) {
    sum += watts[i];
  }
  let best = sum;
  for (let r = k; r &lt; watts.length; r++) {
    sum += watts[r] - watts[r - k];
    if (sum &gt; best) best = sum;
  }
  return best;
}

export function longestUniqueSessionSpan(events) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; events.length; r++) {
    const ch = events[r];
    if (last.has(ch)) {
      l = Math.max(l, last.get(ch) + 1);
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

export function shortestSpanReachingLoad(loads, minTotal) {
  let l = 0;
  let sum = 0;
  let best = Infinity;
  for (let r = 0; r &lt; loads.length; r++) {
    sum += loads[r];
    while (sum &gt;= minTotal) {
      const len = r - l + 1;
      if (len &lt; best) best = len;
      sum -= loads[l];
      l++;
    }
  }
  return best === Infinity ? 0 : best;
}

function countAtMostDistinct(sensorIds, k) {
  if (k &lt;= 0) return 0;
  const freq = new Map();
  let l = 0;
  let total = 0;
  for (let r = 0; r &lt; sensorIds.length; r++) {
    const id = sensorIds[r];
    freq.set(id, (freq.get(id) ?? 0) + 1);
    while (freq.size &gt; k) {
      const leftId = sensorIds[l];
      const nextCount = freq.get(leftId) - 1;
      if (nextCount === 0) {
        freq.delete(leftId);
      } else {
        freq.set(leftId, nextCount);
      }
      l++;
    }
    total += r - l + 1;
  }
  return total;
}

export function countExactDistinctWindows(sensorIds, k) {
  if (k &lt;= 0) return 0;
  return countAtMostDistinct(sensorIds, k) - countAtMostDistinct(sensorIds, k - 1);
}

export function simulateRateLimiters(timestampsMs, windowMs, limit) {
  let fixedClockAccepted = 0;
  let currentBucket = -1;
  let bucketCount = 0;

  const log = [];
  let head = 0;
  let slidingLogAccepted = 0;

  for (const t of timestampsMs) {
    const bucket = Math.floor(t / windowMs);
    if (bucket !== currentBucket) {
      currentBucket = bucket;
      bucketCount = 0;
    }
    if (bucketCount &lt; limit) {
      bucketCount++;
      fixedClockAccepted++;
    }

    while (head &lt; log.length &amp;&amp; log[head] &lt;= t - windowMs) {
      head++;
    }
    if (log.length - head &lt; limit) {
      log.push(t);
      slidingLogAccepted++;
    }
  }

  return { fixedClockAccepted, slidingLogAccepted };
}

export function findCycleEntry(head) {
  let slow = head;
  let fast = head;
  while (fast !== null &amp;&amp; fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      let q = slow;
      while (p !== q) {
        p = p.next;
        q = q.next;
      }
      return p;
    }
  }
  return null;
}

export function splitAtFirstMiddle(head) {
  if (head === null) return null;
  let slow = head;
  let fast = head;
  while (fast.next !== null &amp;&amp; fast.next.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}

export function findDuplicateSensorSlot(nums) {
  let slow = nums[0];
  let fast = nums[0];
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);

  let p = nums[0];
  let q = slow;
  while (p !== q) {
    p = nums[p];
    q = nums[q];
  }
  return p;
}</code></pre>
<p>Bản đã vá đủ 4 sự cố trong <code>giai/incident-buggy.mjs</code>:</p>
<pre><code class="language-javascript">// giai/incident-buggy.mjs
function isAsciiAlnum(code) {
  return (
    (code &gt;= 48 &amp;&amp; code &lt;= 57) ||
    (code &gt;= 65 &amp;&amp; code &lt;= 90) ||
    (code &gt;= 97 &amp;&amp; code &lt;= 122)
  );
}

export function isStrictPalindromeCode(codeStr) {
  let l = 0;
  let r = codeStr.length - 1;
  while (l &lt; r) {
    while (l &lt; r &amp;&amp; !isAsciiAlnum(codeStr.charCodeAt(l))) l++;
    while (l &lt; r &amp;&amp; !isAsciiAlnum(codeStr.charCodeAt(r))) r--;
    if (codeStr[l].toLowerCase() !== codeStr[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}

export function longestDistinctTrace(trace) {
  const last = new Map();
  let l = 0;
  let best = 0;
  for (let r = 0; r &lt; trace.length; r++) {
    const ch = trace[r];
    if (last.has(ch)) {
      l = Math.max(l, last.get(ch) + 1);
    }
    last.set(ch, r);
    const len = r - l + 1;
    if (len &gt; best) best = len;
  }
  return best;
}

export function hasParentChainCycle(startNode) {
  let slow = startNode;
  let fast = startNode;
  while (fast !== null &amp;&amp; fast.parent !== null) {
    slow = slow.parent;
    fast = fast.parent.parent;
    if (slow === fast) return true;
  }
  return false;
}

function isPalindromeRange(s, l, r) {
  while (l &lt; r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

export function canFixWithOneDrop(frame) {
  let l = 0;
  let r = frame.length - 1;
  while (l &lt; r) {
    if (frame[l] !== frame[r]) {
      return isPalindromeRange(frame, l + 1, r) || isPalindromeRange(frame, l, r - 1);
    }
    l++;
    r--;
  }
  return true;
}</code></pre>
<p>Trọng tài vét cạn và ca biên tham khảo trong <code>giai/bench.mjs</code> (Nhiệm vụ 6):</p>
<pre><code class="language-javascript">// giai/bench.mjs (trích Nhiệm vụ 6)
function bruteShortestSpan(loads, minTotal) {
  let best = Infinity;
  for (let i = 0; i &lt; loads.length; i++) {
    let sum = 0;
    for (let j = i; j &lt; loads.length; j++) {
      sum += loads[j];
      if (sum &gt;= minTotal) {
        if (j - i + 1 &lt; best) best = j - i + 1;
        break;
      }
    }
  }
  return best === Infinity ? 0 : best;
}

const CUSTOM_SPAN_EDGE_CASES = [
  { loads: [4, 2, 1, 10], minTotal: 10 },
  { loads: [3, 3, 3], minTotal: 9 },
];</code></pre>
<p>Output chạy thật toàn bộ 13 bài kiểm thử (<code>node --test --test-reporter=spec lab2.test.mjs incident.test.mjs</code>):</p>
<div class="out">✔ Task 5A — isStrictPalindromeCode: punctuation-only bounds &amp; digits count (0.462666ms)
✔ Task 5B — longestDistinctTrace: left pointer must never jump backwards (0.096542ms)
✔ Task 5C — hasParentChainCycle: null-check order &amp; reference identity (not label) (0.088333ms)
✔ Task 5D — canFixWithOneDrop: branch both left and right at first mismatch (0.46975ms)
✔ Task 1 — findBalancedTriples: dedup at all 3 positions, numeric sort, immutability (1.52875ms)
✔ Task 1 — maxCoolingCapacity: move shorter wall, tall inner walls, ties (0.115875ms)
✔ Task 1 — compactAndSortPriorities: in-place 3-way Dutch National Flag partition (0.121375ms)
✔ Task 2 — maxWindowPowerSum: fixed window with negatives and boundary k (0.077ms)
✔ Task 2 — longestUniqueSessionSpan: variable longest window with safe jump (0.088125ms)
✔ Task 2 — shortestSpanReachingLoad: variable shortest window (record inside while) (0.071458ms)
✔ Task 3 — countExactDistinctWindows: atMost(k) - atMost(k - 1) and key deletion (0.088625ms)
✔ Task 3 — simulateRateLimiters: normal traffic vs edge burst across clock boundary (0.13425ms)
✔ Task 4 — fast &amp; slow: cycle entry by reference, first middle, implicit duplicate (0.18925ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.774042</div>
<p><strong>Vì sao mỗi quyết định quan trọng:</strong></p>
<ul>
  <li>Trong <code>findBalancedTriples</code>, sao chép nông trước khi sắp giữ nguyên mảng <code>readings</code> gốc, còn so <code>a[i] === a[i - 1]</code> (tuyệt đối không so <code>a[i + 1]</code>) đảm bảo các bộ ba có số lặp hợp lệ như <code>[0, 0, 0]</code> hay <code>[-4, -4, 8]</code> không bị bỏ sót.</li>
  <li>Trong <code>simulateRateLimiters</code>, đẩy chỉ số <code>head</code> đơn điệu giữ thao tác loại mốc cũ ở mức O(1) khấu hao thay vì O(độ dài <code>log</code>) mỗi lần gọi <code>Array.shift()</code> (quan trọng khi <code>limit</code> lớn).</li>
  <li>Trong <code>findDuplicateSensorSlot</code>, đặt cùng điểm xuất phát <code>nums[0]</code> ở cả hai pha giúp độ dài đuôi <code>a</code> khớp nhau tuyệt đối, nên <code>a = kL - b</code> vẫn đúng kể cả khi chính <code>nums[0]</code> là điểm vào chu trình.</li>
  <li>Trong <code>hasParentChainCycle</code>, kiểm <code>fast !== null</code> trước <code>fast.parent !== null</code> tránh sập ở chuỗi độ dài chẵn, còn <code>slow === fast</code> so đúng danh tính đối tượng thay vì tên thư mục.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Cửa sổ nhỏ nhất phủ đủ ký tự bằng biến <code>missing</code> (Bài 2.2 — LC 76):</strong> viết <code>minCoveringLogWindow(logStr, requiredChars)</code> trả về chuỗi con ngắn nhất của <code>logStr</code> chứa đủ mọi ký tự trong <code>requiredChars</code> (kể cả số lần lặp) trong O(n). Chỉ lưu <code>bestStart</code> và <code>bestLen</code> rồi cắt chuỗi đúng một lần ở cuối (cắt chuỗi trong vòng lặp sẽ rơi về O(n²)). <em>Đạt khi:</em> <code>minCoveringLogWindow('ADOBECODEBANC', 'ABC') === 'BANC'</code>, <code>minCoveringLogWindow('a', 'aa') === ''</code>, và khớp bản vét cạn trên 100 ca ngẫu nhiên.</li>
  <li><strong>Hứng nước mưa bộ nhớ O(1) (Bài 2.1 — LC 42):</strong> viết <code>trappedCoolantVolume(heights)</code> bản mảng tiền tố/hậu tố O(n) bộ nhớ trước, rồi bỏ cả hai mảng bằng hai con trỏ đối đầu <code>l, r, leftMax, rightMax</code> — luôn chốt ô ở phía thấp hơn. <em>Đạt khi:</em> trả <code>9</code> với <code>[4, 2, 0, 3, 2, 5]</code>, trả <code>6</code> với <code>[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]</code>, và khớp bản O(n) bộ nhớ trên 200 mảng ngẫu nhiên.</li>
  <li><strong>Bộ giới hạn hai tầng cửa sổ + kiểm tra chuỗi cha có trần độ sâu (Bài 2.2 &amp; 2.3):</strong> thêm vào <code>simulateRateLimiters</code> chiến lược thứ ba áp đồng thời <strong>hai</strong> cửa sổ (3 request/giây VÀ 8 request/phút) xem còn bao nhiêu request lọt qua đợt dồn 16 request; đồng thời viết <code>safeAncestors(node, maxDepth)</code> kết hợp trần độ sâu (như <code>pages.service.ts</code> của <code>cuongthai.com</code>) với phát hiện chu trình Floyd. <em>Đạt khi:</em> bộ hai tầng chặn đợt dồn xuống còn 3 request và <code>safeAncestors</code> không bao giờ treo trên chuỗi bị hỏng vòng.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Mọi mẫu bài trong lab này đều đi thẳng vào mã backend thật và các câu hỏi vòng phỏng vấn OJT / Junior:</p>
<ul>
  <li><strong>Trong dự án thật:</strong> Chính <code>cuongthai.com</code> dùng nhật ký cửa sổ trượt trong <code>src/services/agent/defaultGioiHan.ts</code> (và giải thích "vách đá" cửa sổ cố định trong <code>quota.ts</code>), chặn chu trình <code>parentId</code> chống DoS lúc ghi (<code>notesHierarchy.service.ts</code>) và đặt trần độ sâu lúc đọc (<code>pages.service.ts</code>), đồng thời đối mặt nguy cơ treo event loop nếu một endpoint nhận body JSON tới 10 MB (<code>express.json({ limit: '10mb' })</code>) mà chạy hai vòng lặp lồng O(n²). Ngoài ra PostgreSQL dùng trực tiếp hai con trỏ trong <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-2-chien-luoc-join">Merge Join (Bài 10.2)</a> khi hai bảng đã sắp sẵn.</li>
  <li><strong>Câu hỏi phỏng vấn 1:</strong> <em>"Code cửa sổ trượt của em có vòng <code>while</code> nằm trong vòng <code>for</code> — vậy là O(n²) đúng không?"</em><br /><strong>Trả lời mẫu ngắn:</strong> Dạ không, đây là O(n) khấu hao (amortised O(n)). Con trỏ phải <code>r</code> đi đúng <code>n</code> bước, còn con trỏ trái <code>l</code> chỉ đi tới và không bao giờ lùi, nên thân vòng <code>while</code> chạy tổng cộng tối đa <code>n</code> lần cho cả chương trình — mỗi phần tử vào cửa sổ một lần và rời tối đa một lần.</li>
  <li><strong>Câu hỏi phỏng vấn 2:</strong> <em>"Trong bài Container With Most Water, sao em dám bỏ bức tường thấp hơn mà không thử hết các cặp còn lại của nó?"</em><br /><strong>Trả lời mẫu ngắn:</strong> Mọi bể khác có dùng bức tường thấp hơn đều hẹp hơn (do hai con trỏ tiến vào trong) và chiều cao vẫn bị chặn tối đa bằng đúng bức tường thấp đó, nên không bể nào lớn hơn diện tích vừa tính. Bỏ nó đi chắc chắn không làm mất đáp án tối ưu.</li>
  <li><strong>Câu hỏi phỏng vấn 3:</strong> <em>"Vì sao Pha 2 của Floyd chắc chắn gặp nhau ở điểm vào chu trình, và khi đi làm em chọn Floyd, <code>Set</code> hay trần độ sâu?"</em><br /><strong>Trả lời mẫu ngắn:</strong> Tại điểm gặp Pha 1, con trỏ chậm đã đi <code>a + b</code> còn con trỏ nhanh đi gấp đôi <code>2(a + b) = a + b + kL</code>, suy ra <code>a = kL - b</code> — đi thêm <code>a</code> bước từ <code>head</code> và từ điểm gặp sẽ tới điểm vào cùng lúc. Khi đi làm, em kiểm tra chu trình ngay lúc ghi, đặt trần độ sâu lúc đọc khi biết độ sâu tối đa của cây, và dùng Floyd khi độ dài không giới hạn còn bộ nhớ O(n) cho <code>Set</code> quá đắt.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Converging pointers (con trỏ đối đầu)</span><span class="v">Hai chỉ số xuất phát từ hai đầu (<code>0</code> và <code>n - 1</code>) đi về phía nhau, mỗi bước loại các ứng viên vô dụng.</span></div>
  <div class="kv"><span class="k">Elimination argument (lập luận loại trừ)</span><span class="v">Câu chứng minh ngắn khẳng định vị trí con trỏ bị loại không thể nằm trong đáp án tối ưu nào.</span></div>
  <div class="kv"><span class="k">Dutch National Flag (phân hoạch cờ Hà Lan)</span><span class="v">Kỹ thuật 3 con trỏ (<code>lo</code>, <code>mid</code>, <code>hi</code>) chia mảng thành 3 nhóm tại chỗ trong một lượt, bộ nhớ O(1).</span></div>
  <div class="kv"><span class="k">Amortised O(n) (O(n) khấu hao)</span><span class="v">Tổng số lần chạy vòng <code>while</code> bên trong suốt cả bài bị chặn bởi <code>n</code> vì con trỏ trái chỉ đi tới.</span></div>
  <div class="kv"><span class="k">atMost(k) − atMost(k − 1) (tối đa k ⇒ đúng k)</span><span class="v">Mẹo đổi bài đếm "đúng k" không đơn điệu thành hiệu của hai cửa sổ trượt đơn điệu.</span></div>
  <div class="kv"><span class="k">Sliding window log (nhật ký cửa sổ trượt)</span><span class="v">Bộ giới hạn tốc độ lưu mốc thời gian request đã nhận và loại mốc cũ hơn <code>t - windowMs</code> để chặn đợt dồn ở mép.</span></div>
  <div class="kv"><span class="k">Floyd's tortoise &amp; hare (rùa và thỏ Floyd)</span><span class="v">Cặp con trỏ tốc độ 1 và 2 phát hiện chu trình với bộ nhớ O(1) và tìm điểm vào nhờ <code>a = kL - b</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Hai con trỏ:</strong> không bao giờ dời con trỏ nếu chưa có lập luận loại trừ; sao chép rồi sắp bằng comparator số, khử trùng 3Sum ở cả 3 vị trí, và giữ bất biến rõ ràng cho phân hoạch 3 phần.</li>
  <li><strong>Cửa sổ trượt:</strong> gọi tên đúng biến thể trước khi viết (cố định; dài nhất = co khi vi phạm, ghi sau; ngắn nhất = co khi còn hợp lệ, ghi bên trong) và không bao giờ để <code>l</code> đi lùi.</li>
  <li><strong>Đếm &amp; giới hạn tốc độ:</strong> biến "đúng k" thành <code>atMost(k) - atMost(k - 1)</code> (nhớ xoá khoá khi bộ đếm về 0), và dùng nhật ký trượt với con trỏ <code>head</code> đơn điệu để chống đợt dồn mép cửa sổ cố định.</li>
  <li><strong>Con trỏ nhanh chậm:</strong> kiểm <code>fast</code> trước <code>fast.next</code>, so tham chiếu nút chứ không so giá trị, phân biệt điểm giữa thứ nhất/thứ hai, và nhận ra danh sách ẩn như <code>i -&gt; nums[i]</code>.</li>
  <li><strong>Chứng minh bằng đo thật:</strong> ghép unit test với 200 ca đối chiếu và benchmark — ngay cả hai thuật toán cùng O(n) (<code>Set</code> vs Floyd) vẫn có thể chênh hơn một bậc về tốc độ và bộ nhớ.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về bộ test dựng sẵn của Node, lọc bằng --test-name-pattern và các kiểu báo cáo (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">MDN — Tài liệu tham khảo JavaScript</span><span class="lc-sub">Tra cứu chính thức cho Map, Set, Array.prototype.sort(), String.prototype.charCodeAt() và so sánh nghiêm ngặt (tiếng Anh).</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-2-4-luyen">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Bài 2.4 — Bộ luyện 2 (8 đề có lời giải từng bước)</span><span class="lc-sub">Luyện thêm 8 đề Chương 2 có bấm giờ trước khi làm bài kiểm tra cuối Chương 2.</span></span>
</a>
</div>
`,
};
