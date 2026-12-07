/**
 * dsa-interview — 🧪 Lab 6 — LabFlow Priority Scheduler, Live Median & Room Engine (Heaps & Intervals) / 🧪 Lab 6 — Bộ lập lịch ưu tiên, trung vị động & phân bổ phòng LabFlow (Heap & Khoảng)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-6.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-6/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — LabFlow Priority Scheduler, Live Median & Room Engine (Heaps & Intervals)|||🧪 Lab 6 — Bộ lập lịch ưu tiên, trung vị động & phân bổ phòng LabFlow (Heap & Khoảng)",
  slug: "dsa-lab-6",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 6: tự tay cài đặt 17 hàm/lớp heap, top-k, gộp k luồng, hai heap trung vị động, xoá lười và bài toán khoảng cho LabFlow bằng Node.js, vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Hands-on Lab 6 · Heaps &amp; Intervals</span>
<h2>Build and debug the LabFlow Priority Scheduler, Live Latency &amp; Room Allocation Engine</h2>
<p class="lead">Many backend and interview problems do not need a full sort — they repeatedly ask for the single best element right now, the live median of a stream, or the peak overlap across time slots. Yet a lying comparator, an unstable heap, a forgotten lazy-deletion prune, or a single flipped <code>&lt;</code> vs <code>&lt;=</code> on touching intervals silently breaks both coding interviews and production schedulers. In this lab, you will build 17 Chapter 6 heap, two-heap, and interval exports for LabFlow from scratch, diagnose and patch 4 realistic incidents, and back up your engineering choices with 200 differential trials and 4 real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 6 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for booking university labs, lending hardware, and collecting service telemetry), your team ships the scheduling and latency engine. The workload mirrors real modules inside <code>cuongthai.com</code> — Node.js internal timer priority queues, the discrete-event heap with a sequence tie-breaker in <code>queueing.ts</code>, the small bounded AI queue in <code>hangDoi.ts</code> (where a plain array beats a heap), batch P50/P85/P95 cycle-time percentiles in <code>flowMetrics.ts</code>, calendar overlap queries in <code>calendar.service.ts</code>, interval validation in <code>governance.ts</code>, and PostgreSQL <code>tstzrange</code> exclusion constraints — alongside the exact heap and interval patterns tested in backend <strong>OJT (On-the-Job Training — enterprise internship)</strong> / Intern <strong>Online Assessments (OA)</strong> and coding interviews. <em>(Notation such as <code>LC 215</code> throughout this lab refers to problem #215 on LeetCode.)</em></p>
<p>Plan for <strong>3–4 hours</strong> split cleanly into <strong>3 sessions</strong>: <strong>Session 1</strong> for Tasks 1–2 (~80–90 min), <strong>Session 2</strong> for Tasks 3–4 (~75–85 min, until <code>lab6.test.mjs</code> is 12/12 green), and <strong>Session 3</strong> for Tasks 5–6 (~55–65 min). Every task drills a core lesson of Chapter 6: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">6.1 Heaps and priority queues: top-k, merge k lists, writing a heap from scratch</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-2-trung-vi">6.2 Two heaps: streaming median</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">6.3 Interval problems: merge, insert, schedule, count rooms</a>, and the mixed problems in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">6.4 Practice set 6</a>. (You will reuse your <code>MinHeap</code> directly in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">Chapter 7 — Dijkstra</a> for shortest paths.)</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Heap &amp; Top-K (~40–45 min)</span><span class="lz-v">Write a 25-line comparator <code>MinHeap</code> from scratch, implement gatekeeper top-k (<code>kthLargest</code> LC 215, <code>kClosestStations</code> LC 973), merge k log streams in O(N log k) (<code>mergeKLogs</code> LC 23), and build a regret min-heap (<code>furthestLabUpgrade</code> LC 1642 — Lessons 6.1 &amp; 6.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Two Heaps (~40–45 min)</span><span class="lz-v">Pair a max-heap <code>lo</code> and min-heap <code>hi</code> for O(1) streaming medians (<code>MedianTracker</code> LC 295), add lazy deletion + <code>prune()</code> for <code>slidingWindowMedian</code> (LC 480), and run two-role heaps (locked vs open) for <code>maximizeGrantCapital</code> (LC 502 IPO — Lesson 6.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · Intervals Core (~35–40 min)</span><span class="lz-v">Distinguish half-open <code>[s, e)</code> vs closed <code>[s, e]</code> in <code>overlaps</code>, insert in one O(n) pass without sorting (<code>insertMaintenanceWindow</code> LC 57), run earliest-end greedy for <code>minRemovalsToFit</code> (LC 435) and <code>minPinsClosed</code> (LC 452, safe at +-2^31), and sort with descending end tie-break in <code>removeCoveredSlots</code> (LC 1288 — Lessons 6.3 &amp; 6.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Rooms &amp; Sweep (~40–45 min)</span><span class="lz-v">Count peak rooms with BOTH a min-heap of end times AND a +1/-1 sweep line (<code>minRoomsRequired</code> — Meeting Rooms II / LC 2406), bypass sorting with a difference array (<code>canCarryLabShuttle</code> LC 1094), intersect two sorted schedules via two pointers (<code>intersectAvailability</code> LC 986), and coordinate free + busy heaps in <code>mostBookedLabRoom</code> (LC 2402 — Lessons 6.3 &amp; 6.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Patch 4 Incidents (~30–35 min)</span><span class="lz-v">Reproduce, diagnose from failing test diffs, and fix 4 realistic Chapter 6 production incidents in <code>incident-buggy.mjs</code> — misordered ticket queue, wrong rolling medians, under-scheduled single room, and miscounted concurrent rooms — then log each root cause in <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing (~25–30 min)</span><span class="lz-v">Write the O(n^2) <code>bruteMinRooms</code> referee and custom edge cases in <code>bench.mjs</code>, pass 200 seeded differential trials, measure 4 real benchmarks, and fill in the benchmark sections of <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> picture a <em>priority queue / binary heap</em> as a hospital emergency triage room — nobody sorts the whole waiting room when a new patient walks in, the nurse only needs the most urgent patient right now; picture <em>two heaps for streaming median</em> as splitting a class by height into a short half (<code>lo</code>) and a tall half (<code>hi</code>) where you only watch the tallest person of the short half and the shortest person of the tall half standing at the seam; and picture <em>half-open vs closed intervals</em> as booking Lab 401 from <code>[9, 11)</code> and <code>[11, 13)</code> (no conflict: group A walks out at 11 and group B walks in at 11) versus piercing balloons <code>[1, 2]</code> and <code>[2, 3]</code> (a single arrow at <code>x = 2</code> hits both).</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can write a comparator-based binary <code>MinHeap</code> from memory in JavaScript/TypeScript, pick the right heap polarity for top-k gatekeepers (min-heap for k largest, max-heap for k closest), and merge k sorted streams in O(N log k) without mutating inputs.</li>
  <li>I can maintain the two invariants of a two-heap median tracker (<code>lo &lt;= hi</code> and <code>lo.size === hi.size</code> or <code>hi.size + 1</code>), implement lazy deletion with <code>prune()</code> for sliding windows, and reject non-finite inputs at the boundary.</li>
  <li>I can explicitly choose half-open <code>[s, e)</code> vs closed <code>[s, e]</code> before writing a single comparison, pick the right sort key (start for merge, end for greedy selection, start asc + end desc for covered intervals), and avoid comparator overflow or reversed-interval payloads.</li>
  <li>I can solve concurrent room counting both ways (min-heap of end times and +1/-1 sweep line), replace sorting with a difference array when coordinates are small, and justify algorithm choices with real benchmark measurements.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (Session 1: Tasks 1–2; Session 2: Tasks 3–4 until <code>lab6.test.mjs</code> is 12/12; Session 3: Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab6.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, enforced by <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>: 1 built-in case plus at least 1 custom edge case you added), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have completed the generated <code>khoi-dau/NOTES.md</code> template covering: (1) 1–2 sentences explaining the root cause and fix of each incident in Task 5 (<code>## 6A</code>–<code>## 6D</code>), (2) <code>## Benchmark 1</code> (why heap advantage narrows from <code>k = 10</code> to <code>k = 100,000</code> and why 3-way partition crushes 2-way Lomuto on all-equal arrays), (3) <code>## Benchmark 2</code> (why <code>sorted+splice</code> is competitive at <code>n = 1,500</code> yet loses badly to two heaps at <code>n = 40,000</code>), (4) <code>## Benchmark 3</code> (4x scaling of brute O(n^2) vs heap+sweep O(n log n)), and (5) <code>## Benchmark 4</code> (why the difference array beats sort-sweep on 100,000 shuttle trips and when it would NOT apply).</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ with a POSIX shell — macOS/Linux Terminal, or Git Bash / WSL on Windows — zero external packages, no <code>npm install</code>, no network required. Every starter file uses native ES modules (<code>.mjs</code>) and Node's built-in <code>node:test</code>. If you rewrite solutions in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 builds need <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below in an empty working directory to generate <code>khoi-dau/</code> with all 6 starter files (including the <code>NOTES.md</code> template) in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab6.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 6: Heaps &amp; Intervals)
// Run tests: node --test --test-reporter=spec lab6.test.mjs

// --- Task 1: Binary Heap, Top-K, Merge K Streams &amp; Regret Heap (Lessons 6.1 &amp; 6.4) ---

export class MinHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }

  get size() {
    return this.a.length;
  }

  peek() {
    return this.a[0];
  }

  push(val) {
    // TODO: append val to this.a, then sift up using parent = (i - 1) &gt;&gt; 1
    // Stop when i === 0 or this.cmp(this.a[i], this.a[p]) &gt;= 0
    throw new Error('TODO: implement MinHeap.push');
  }

  pop() {
    // TODO: return undefined if empty; save top = this.a[0];
    // move last = this.a.pop() to index 0 (if non-empty) and sift down:
    // compare left = 2*i + 1 and right = 2*i + 2, swap with the smaller child
    throw new Error('TODO: implement MinHeap.pop');
  }
}

export function kthLargest(nums, k) {
  // TODO: return the k-th largest value (1-indexed, duplicates count separately) (LC 215)
  // Keep a min-heap of size at most k (gatekeeper pattern): O(n log k) time, O(k) space
  // Throw RangeError if k &lt; 1 or k &gt; nums.length
  throw new Error('TODO: implement kthLargest');
}

export function kClosestStations(points, k) {
  // TODO: return the k points closest to origin (0, 0) using squared distance x*x + y*y (LC 973)
  // Keep a MAX-heap of size at most k so the farthest candidate sits on top and gets evicted
  // Return an array of [x, y] pairs (any order; tests sort by squared distance)
  throw new Error('TODO: implement kClosestStations');
}

export function mergeKLogs(sortedLists) {
  // TODO: merge k arrays of log entries { ts, source, msg } already sorted by ts ascending (LC 23)
  // Hold at most one active entry per non-empty list in a MinHeap ordered by (ts, listIdx)
  // Do NOT mutate the input arrays. Time: O(N log k), extra space: O(k)
  throw new Error('TODO: implement mergeKLogs');
}

export function furthestLabUpgrade(heights, credits, vouchers) {
  // TODO: start at station 0 and move right; going down/flat is free, climbing d costs d credits or 1 voucher (LC 1642)
  // Use a min-heap of size at most vouchers ("regret" heap): spend vouchers on climbs,
  // and whenever heap.size &gt; vouchers pop the smallest climb and pay it with credits.
  // If credits &lt; 0, return current index i; if you reach the end, return heights.length - 1
  throw new Error('TODO: implement furthestLabUpgrade');
}

// --- Task 2: Two Heaps — Live Median, Lazy-Deletion Window &amp; IPO (Lesson 6.2) ---

export class MedianTracker {
  constructor() {
    // TODO: initialize lo (max-heap for lower half) and hi (min-heap for upper half)
    throw new Error('TODO: implement MedianTracker constructor');
  }

  addNum(x) {
    // TODO: validate Number.isFinite(x) (throw RangeError on NaN/Infinity)
    // Route: if lo is empty or x &lt;= lo.peek(), push to lo; else push to hi
    // Rebalance so lo.size === hi.size or lo.size === hi.size + 1
    throw new Error('TODO: implement MedianTracker.addNum');
  }

  findMedian() {
    // TODO: return null if empty; lo.peek() if odd total; lo.peek() / 2 + hi.peek() / 2 if even
    throw new Error('TODO: implement MedianTracker.findMedian');
  }
}

export function slidingWindowMedian(nums, k) {
  // TODO: return the median of every contiguous window of length k (LC 480)
  // Use two heaps (lo max-heap, hi min-heap) + lazy deletion Map (delayed counts),
  // live counters loSize &amp; hiSize, prune() helper, and balance() helper.
  // Use lo.peek() / 2 + hi.peek() / 2 for even k. Return [] if k &lt;= 0 or k &gt; nums.length
  throw new Error('TODO: implement slidingWindowMedian');
}

export function maximizeGrantCapital(k, initialBudget, profits, capitals) {
  // TODO: pick at most k projects to maximize final budget (LC 502 IPO)
  // locked: min-heap of project indices sorted by capitals[i]
  // open: max-heap of unlocked project indices sorted by profits[i]
  // Each round, unlock all projects with capitals[i] &lt;= budget; if open is empty, break early
  throw new Error('TODO: implement maximizeGrantCapital');
}

// --- Task 3: Intervals — Overlap, O(n) Insert, Greedy by End &amp; Covered (Lessons 6.3 &amp; 6.4) ---

export function overlaps(a, b, mode = 'half-open') {
  // TODO: validate a[1] &gt;= a[0] and b[1] &gt;= b[0] (throw RangeError on reversed intervals)
  // 'half-open' [s, e): a[0] &lt; b[1] &amp;&amp; b[0] &lt; a[1]
  // 'closed'    [s, e]: a[0] &lt;= b[1] &amp;&amp; b[0] &lt;= a[1]
  // Throw RangeError on unknown mode
  throw new Error('TODO: implement overlaps');
}

export function insertMaintenanceWindow(intervals, newInterval) {
  // TODO: intervals is already sorted and non-overlapping; insert newInterval and merge touching/overlapping (LC 57)
  // Must run in ONE O(n) pass with 3 phases (before, merge, after) without calling sort()
  // Do NOT mutate input intervals or newInterval
  throw new Error('TODO: implement insertMaintenanceWindow');
}

export function minRemovalsToFit(intervals) {
  // TODO: minimum number of half-open intervals [s, e) to remove so the rest do not overlap (LC 435)
  // Touching edges like [9, 11] and [11, 13] do NOT overlap -&gt; keep both
  // Sort a copy by end ascending (safe comparator), greedily keep when start &gt;= lastEnd
  throw new Error('TODO: implement minRemovalsToFit');
}

export function minPinsClosed(intervals) {
  // TODO: minimum pins/arrows to pierce every closed interval [s, e] (LC 452)
  // Touching edges like [1, 2] and [2, 3] share one pin at x = 2
  // Sort a copy by end ascending (safe comparator, handles +-2^31); start shotAt = -Infinity
  throw new Error('TODO: implement minPinsClosed');
}

export function removeCoveredSlots(intervals) {
  // TODO: remove any interval [a, b] covered by another [c, d] (c &lt;= a &amp;&amp; b &lt;= d); return remaining count (LC 1288)
  // Sort a copy by start ascending, tie-break by end DESCENDING so wider interval comes first
  throw new Error('TODO: implement removeCoveredSlots');
}

// --- Task 4: Room Count (Heap + Sweep), Shuttle Diff Array, Intersections &amp; Rooms III (Lessons 6.3 &amp; 6.4) ---

export function minRoomsRequired(intervals, mode = 'half-open') {
  // TODO: return { heapRooms, sweepRooms } using BOTH methods:
  // 1) heapRooms: sort copy by start ascending; MinHeap of room end times
  //    half-open reuses room if heap.peek() &lt;= start; closed reuses only if heap.peek() &lt; start
  // 2) sweepRooms: build events [time, delta] (+1 at start, -1 at end)
  //    half-open tie-breaks -1 BEFORE +1; closed tie-breaks +1 BEFORE -1
  // Validate mode ('half-open' or 'closed') and bounds: half-open throws RangeError if e &lt;= s, closed throws if e &lt; s; empty -&gt; { heapRooms: 0, sweepRooms: 0 }
  throw new Error('TODO: implement minRoomsRequired');
}

export function canCarryLabShuttle(trips, capacity, maxStop = 1000) {
  // TODO: each trip is [passengers, from, to] (half-open: passengers alight at 'to' before new ones board) (LC 1094)
  // Use a difference array of size maxStop + 1 (NO sort!): O(n + maxStop)
  // Return true iff running load never exceeds capacity
  throw new Error('TODO: implement canCarryLabShuttle');
}

export function intersectAvailability(slotsA, slotsB) {
  // TODO: both lists are sorted &amp; disjoint closed intervals; return all non-empty intersections (LC 986)
  // Two pointers O(m + n): lo = max(a[0], b[0]), hi = min(a[1], b[1]); advance whichever ends first
  throw new Error('TODO: implement intersectAvailability');
}

export function mostBookedLabRoom(roomCount, bookings) {
  // TODO: rooms 0..roomCount-1, half-open bookings [start, end) with distinct start times (LC 2402)
  // Sort copy by start ascending. Maintain two MinHeaps:
  // - freeRooms: available room ids (smallest id on top)
  // - busyRooms: [endTime, roomId] (earliest endTime, then smallest roomId)
  // Before each booking, move all busy rooms with endTime &lt;= start into freeRooms.
  // If freeRooms non-empty take smallest id; else pop earliest busy room and delay booking keeping duration.
  // Return the room id with the most bookings (tie -&gt; smallest id)
  throw new Error('TODO: implement mostBookedLabRoom');
}
EOF
cat &gt; khoi-dau/lab6.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MinHeap,
  kthLargest,
  kClosestStations,
  mergeKLogs,
  furthestLabUpgrade,
  MedianTracker,
  slidingWindowMedian,
  maximizeGrantCapital,
  overlaps,
  insertMaintenanceWindow,
  minRemovalsToFit,
  minPinsClosed,
  removeCoveredSlots,
  minRoomsRequired,
  canCarryLabShuttle,
  intersectAvailability,
  mostBookedLabRoom,
} from './lab6.mjs';

function sortPointsByDist(pts) {
  return pts
    .slice()
    .sort((a, b) =&gt; (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]) || a[0] - b[0] || a[1] - b[1]);
}

function runWithoutSort(fn) {
  const origSort = Array.prototype.sort;
  Array.prototype.sort = () =&gt; {
    throw new Error('Array.prototype.sort() is forbidden in this O(n) function');
  };
  try {
    return fn();
  } finally {
    Array.prototype.sort = origSort;
  }
}

// --- Task 1 tests ---

test('T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop', () =&gt; {
  const minH = new MinHeap();
  assert.equal(minH.pop(), undefined);
  assert.equal(minH.peek(), undefined);

  for (const x of [14, 7, 22, 3, 19, 8, 3]) minH.push(x);
  assert.equal(minH.size, 7);
  assert.equal(minH.peek(), 3);

  const asc = [];
  while (minH.size &gt; 0) asc.push(minH.pop());
  assert.deepEqual(asc, [3, 3, 7, 8, 14, 19, 22]);
  assert.equal(minH.pop(), undefined);

  const maxH = new MinHeap((a, b) =&gt; b - a);
  for (const x of [14, 7, 22, 3, 19]) maxH.push(x);
  assert.equal(maxH.pop(), 22);
  assert.equal(maxH.pop(), 19);
  assert.equal(maxH.size, 3);
});

test('T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k)', () =&gt; {
  assert.equal(kthLargest([11, 4, 18, 7, 2, 15, 6], 3), 11);
  assert.equal(kthLargest([8, 8, 2, 8, 5], 2), 8);
  assert.equal(kthLargest([-5, -1, -9, -3], 1), -1);
  assert.throws(() =&gt; kthLargest([1, 2], 3), RangeError);
  assert.throws(() =&gt; kthLargest([1, 2], 0), RangeError);

  const stations = [[3, 3], [5, -1], [-2, 4], [1, -2], [0, 3]];
  assert.deepEqual(
    sortPointsByDist(kClosestStations(stations, 2)),
    sortPointsByDist([[1, -2], [0, 3]])
  );
  assert.deepEqual(kClosestStations([[2, 2]], 1), [[2, 2]]);
  assert.deepEqual(kClosestStations([], 0), []);
});

test('T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap)', () =&gt; {
  const listA = [{ ts: 10, source: 'nginx', msg: 'a1' }, { ts: 40, source: 'nginx', msg: 'a2' }];
  const listB = [];
  const listC = [{ ts: 5, source: 'api', msg: 'c1' }, { ts: 10, source: 'api', msg: 'c2' }, { ts: 50, source: 'api', msg: 'c3' }];
  const listD = [{ ts: 25, source: 'pg', msg: 'd1' }];

  const merged = mergeKLogs([listA, listB, listC, listD]);
  assert.deepEqual(
    merged.map((e) =&gt; e.msg),
    ['c1', 'a1', 'c2', 'd1', 'a2', 'c3']
  );
  // Input lists remain untouched
  assert.equal(listA.length, 2);
  assert.equal(listC.length, 3);
  assert.deepEqual(mergeKLogs([[], []]), []);

  // Regret heap: climbs are +5, +6, +1, +6, +5 -&gt; voucher covers +6, credits(6) cover +5 and +1 -&gt; stops at index 5
  assert.equal(furthestLabUpgrade([4, 9, 7, 13, 14, 10, 16, 21], 6, 1), 5);
  // All downhill -&gt; free to the end
  assert.equal(furthestLabUpgrade([10, 8, 8, 3, 1], 0, 0), 4);
  // Immediate climb impossible
  assert.equal(furthestLabUpgrade([2, 7, 1], 3, 0), 0);
});

// --- Task 2 tests ---

test('T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs', () =&gt; {
  const mt = new MedianTracker();
  assert.equal(mt.findMedian(), null);

  const stream = [12, 40, 5, 8, 25, 18];
  const expected = [12, 26, 12, 10, 12, 15];
  const got = stream.map((x) =&gt; {
    mt.addNum(x);
    return mt.findMedian();
  });
  assert.deepEqual(got, expected);

  const neg = new MedianTracker();
  for (const x of [-10, -10, -10, 4]) neg.addNum(x);
  assert.equal(neg.findMedian(), -10);

  assert.throws(() =&gt; mt.addNum(Number.NaN), RangeError);
  assert.throws(() =&gt; mt.addNum(Infinity), RangeError);
});

test('T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints', () =&gt; {
  assert.deepEqual(slidingWindowMedian([4, 1, 7, 1, 9, 3, 5], 3), [4, 1, 7, 3, 5]);
  assert.deepEqual(slidingWindowMedian([6, 2, 8, 4, 10], 2), [4, 5, 6, 7]);
  assert.deepEqual(slidingWindowMedian([2147483647, 2147483647, -2147483648], 2), [2147483647, -0.5]);
  assert.deepEqual(slidingWindowMedian([5, 5, 5, 5], 2), [5, 5, 5]);
  assert.deepEqual(slidingWindowMedian([1, 2], 5), []);
});

test('T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit', () =&gt; {
  // Initial 2 -&gt; unlock [0:(cap 0,+4), 1:(cap 2,+2)] -&gt; pick +4 (budget 6)
  // -&gt; unlock [2:(cap 5,+7), 3:(cap 4,+3)] -&gt; pick +7 (budget 13) -&gt; pick +3 (budget 16)
  assert.equal(maximizeGrantCapital(3, 2, [4, 2, 7, 3], [0, 2, 5, 4]), 16);
  // Early break when nothing is affordable
  assert.equal(maximizeGrantCapital(4, 1, [10, 20], [5, 8]), 1);
  // k = 0
  assert.equal(maximizeGrantCapital(0, 10, [5, 6], [0, 0]), 10);
});

// --- Task 3 tests ---

test('T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals', () =&gt; {
  assert.equal(overlaps([8, 10], [10, 12], 'half-open'), false);
  assert.equal(overlaps([8, 10], [10, 12], 'closed'), true);
  // Containment is overlap in both modes
  assert.equal(overlaps([8, 16], [10, 12], 'half-open'), true);
  assert.equal(overlaps([8, 16], [10, 12], 'closed'), true);
  assert.throws(() =&gt; overlaps([12, 8], [10, 14]), RangeError);
  assert.throws(() =&gt; overlaps([8, 10], [10, 12], 'invalid'), RangeError);
});

test('T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input', () =&gt; {
  const base = [[1, 3], [6, 9], [12, 15]];
  const snapshot = JSON.stringify(base);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow(base, [3, 6])), [[1, 9], [12, 15]]);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow(base, [4, 5])), [[1, 3], [4, 5], [6, 9], [12, 15]]);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow([], [5, 7])), [[5, 7]]);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow([[5, 8]], [1, 3])), [[1, 3], [5, 8]]);
  assert.equal(JSON.stringify(base), snapshot);
});

test('T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288)', () =&gt; {
  // Touching edges [10, 12] and [12, 14] do NOT overlap in LC 435
  assert.equal(minRemovalsToFit([[8, 18], [9, 10], [10, 12], [12, 14], [14, 16]]), 1);
  assert.equal(minRemovalsToFit([[1, 2], [2, 3], [3, 4]]), 0);
  assert.equal(minRemovalsToFit([]), 0);

  // LC 452 closed: touching [2, 4] and [4, 7] share one pin; extreme +-2^31 values safe
  assert.equal(minPinsClosed([[2, 4], [4, 7], [8, 10]]), 2);
  assert.equal(minPinsClosed([[-2147483646, -2147483645], [2147483646, 2147483647]]), 2);
  assert.equal(minPinsClosed([]), 0);

  // LC 1288: tie-break by end DESC is critical for [2, 4] vs [2, 9]
  assert.equal(removeCoveredSlots([[2, 4], [2, 9], [3, 6], [8, 12], [9, 11]]), 2);
  assert.equal(removeCoveredSlots([[5, 8], [5, 8]]), 1);
});

// --- Task 4 tests ---

test('T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes', () =&gt; {
  const labSlots = [[8, 10], [10, 12], [10, 13], [12, 14], [13, 15]];
  assert.deepEqual(minRoomsRequired(labSlots, 'half-open'), { heapRooms: 2, sweepRooms: 2 });
  assert.deepEqual(minRoomsRequired(labSlots, 'closed'), { heapRooms: 3, sweepRooms: 3 });

  // Point closed intervals [6, 6] and [6, 6] collide in closed mode
  assert.deepEqual(minRoomsRequired([[6, 6], [6, 6]], 'closed'), { heapRooms: 2, sweepRooms: 2 });
  assert.deepEqual(minRoomsRequired([], 'half-open'), { heapRooms: 0, sweepRooms: 0 });
  assert.throws(() =&gt; minRoomsRequired([[14, 10]], 'half-open'), RangeError);
  assert.throws(() =&gt; minRoomsRequired([[5, 5]], 'half-open'), RangeError);
});

test('T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers)', () =&gt; {
  assert.equal(runWithoutSort(() =&gt; canCarryLabShuttle([[3, 1, 5], [2, 4, 8]], 4)), false);
  // Half-open: 3 alight at stop 5 before 2 board at stop 5
  assert.equal(runWithoutSort(() =&gt; canCarryLabShuttle([[3, 1, 5], [2, 5, 8]], 4)), true);
  assert.equal(runWithoutSort(() =&gt; canCarryLabShuttle([[5, 0, 1000]], 5)), true);

  assert.deepEqual(
    intersectAvailability([[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]),
    [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]
  );
  assert.deepEqual(intersectAvailability([[1, 3]], [[5, 7]]), []);
});

test('T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms)', () =&gt; {
  // Unsorted input; rooms 0, 1, 2
  // [1,20]-&gt;r0, [2,10]-&gt;r1, [3,5]-&gt;r2, [4,9]-&gt;waits for r2@5 -&gt; [5,10],
  // [6,8]-&gt;r1@10 &amp; r2@10 tie -&gt; smaller roomId (r1) wins -&gt; [10,12]
  // Counts: r0:1, r1:2, r2:2 -&gt; tie -&gt; smallest room id = 1
  assert.equal(mostBookedLabRoom(3, [[4, 9], [1, 20], [6, 8], [2, 10], [3, 5]]), 1);
  // Single room handles all bookings sequentially
  assert.equal(mostBookedLabRoom(1, [[5, 8], [1, 4], [2, 3]]), 0);
  // Two rooms: [0,10]-&gt;r0, [1,5]-&gt;r1, [2,7]-&gt;r1@[5,10];
  // [3,4] sees both rooms free at 10; tie -&gt; smaller roomId (0) -&gt; [10,11]; counts 2:2 -&gt; 0
  assert.equal(mostBookedLabRoom(2, [[0, 10], [1, 5], [2, 7], [3, 4]]), 0);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 realistic Chapter 6 production incidents (Starter: intentionally buggy!)
// Run tests: node --test --test-reporter=spec incident.test.mjs
// Your job (Task 5): reproduce each failure, identify the root cause, and patch all 4 functions/classes.

// Self-contained binary heap so incident.test.mjs reproduces the 4 real bugs independently of lab6.mjs
class LocalHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i]; a[i] = a[p]; a[p] = tmp;
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        const tmp = a[i]; a[i] = a[best]; a[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

// --- Incident 6A (Lesson 6.1): Priority ticket queue ---
// Input tickets: [{ id: 'T1', priority: '2' }, ...] where priority arrives from query/form as a string or number.
// Required: return ticket IDs in ascending numeric priority order (1 before 2 before 10),
// preserving FIFO arrival order when two tickets share the same numeric priority.
// Reject non-finite priorities with RangeError.
export function drainPriorityTicketsBuggy(tickets) {
  const heap = new LocalHeap((a, b) =&gt; (a.priority &lt; b.priority ? -1 : a.priority &gt; b.priority ? 1 : 0));
  for (const t of tickets) {
    heap.push(t);
  }
  const order = [];
  while (heap.size &gt; 0) {
    order.push(heap.pop().id);
  }
  return order;
}

// --- Incident 6B (Lesson 6.2): Sliding-window rolling median ---
// Required: track exact median of a sliding window of size k using two heaps + lazy deletion.
// add(x) pushes x, evicts the value leaving the window once window exceeds k, and returns current median.
export class RollingMedianBuggy {
  constructor(k) {
    this.k = k;
    this.window = [];
    this.head = 0;
    this.lo = new LocalHeap((a, b) =&gt; a - b);
    this.hi = new LocalHeap((a, b) =&gt; a - b);
    this.delayed = new Map();
    this.loSize = 0;
    this.hiSize = 0;
  }

  _rebalance() {
    if (this.loSize &gt; this.hiSize + 1) {
      this.hi.push(this.lo.pop());
      this.loSize--;
      this.hiSize++;
    } else if (this.loSize &lt; this.hiSize) {
      this.lo.push(this.hi.pop());
      this.loSize++;
      this.hiSize--;
    }
  }

  add(x) {
    this.window.push(x);
    if (this.loSize === 0 || x &lt;= this.lo.peek()) {
      this.lo.push(x);
      this.loSize++;
    } else {
      this.hi.push(x);
      this.hiSize++;
    }
    this._rebalance();

    if (this.window.length - this.head &gt; this.k) {
      const out = this.window[this.head++];
      this.delayed.set(out, (this.delayed.get(out) || 0) + 1);
      if (out &lt;= this.lo.peek()) {
        this.loSize--;
      } else {
        this.hiSize--;
      }
      this._rebalance();
    }

    const active = this.loSize + this.hiSize;
    if (active % 2 === 1) return this.lo.peek();
    return this.lo.peek() / 2 + this.hi.peek() / 2;
  }
}

// --- Incident 6C (Lesson 6.3): Maximum non-overlapping room bookings ---
// Input: half-open bookings [start, end).
// Required: return the maximum number of non-overlapping bookings that fit in one lab room.
export function selectMaxBookingsBuggy(bookings) {
  if (bookings.length === 0) return 0;
  const sorted = bookings.slice().sort((a, b) =&gt; (a[0] &lt; b[0] ? -1 : a[0] &gt; b[0] ? 1 : 0));
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt;= lastEnd) {
      kept++;
      lastEnd = e;
    }
  }
  return kept;
}

// --- Incident 6D (Lesson 6.3): Concurrent room counter ---
// Input: half-open bookings [start, end) with strictly start &lt; end.
// Required: reject any booking with end &lt;= start (throw RangeError), and return the minimum rooms needed.
export function countConcurrentRoomsBuggy(bookings) {
  const events = [];
  for (const [s, e] of bookings) {
    events.push([s, 1]);
    events.push([e, -1]);
  }
  events.sort((a, b) =&gt; (a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : b[1] - a[1]));
  let active = 0;
  let maxRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  drainPriorityTicketsBuggy,
  RollingMedianBuggy,
  selectMaxBookingsBuggy,
  countConcurrentRoomsBuggy,
} from './incident-buggy.mjs';

test('Incident 6A — ticket queue drains in priority and FIFO arrival order', () =&gt; {
  const tickets = [
    { id: 'T1', priority: '10' },
    { id: 'T2', priority: '2' },
    { id: 'T3', priority: '2' },
    { id: 'T4', priority: '2' },
    { id: 'T5', priority: '1' },
    { id: 'T6', priority: '2' },
    { id: 'T7', priority: '2' },
    { id: 'T8', priority: '2' },
  ];
  assert.deepEqual(drainPriorityTicketsBuggy(tickets), [
    'T5',
    'T2',
    'T3',
    'T4',
    'T6',
    'T7',
    'T8',
    'T1',
  ]);
  assert.throws(() =&gt; drainPriorityTicketsBuggy([{ id: 'BAD', priority: 'urgent' }]), RangeError);
});

test('Incident 6B — rolling median tracks exact sliding-window medians', () =&gt; {
  const rm = new RollingMedianBuggy(3);
  const stream = [30, 10, 50, 5, 40, 20];
  // Windows: [30]-&gt;30, [30,10]-&gt;20, [30,10,50]-&gt;30, [10,50,5]-&gt;10, [50,5,40]-&gt;40, [5,40,20]-&gt;20
  const got = stream.map((x) =&gt; rm.add(x));
  assert.deepEqual(got, [30, 20, 30, 10, 40, 20]);
});

test('Incident 6C — single-room scheduler keeps maximum non-overlapping bookings', () =&gt; {
  const bookings = [[8, 18], [9, 10], [11, 12], [13, 14], [15, 16]];
  assert.equal(selectMaxBookingsBuggy(bookings), 4);
  // Touching half-open slots are both kept
  assert.equal(selectMaxBookingsBuggy([[9, 11], [11, 13], [13, 15]]), 3);
});

test('Incident 6D — concurrent room counter handles back-to-back and invalid bookings', () =&gt; {
  const bookings = [[8, 10], [10, 12], [10, 13], [12, 14], [13, 15]];
  assert.equal(countConcurrentRoomsBuggy(bookings), 2);
  // Invalid bookings must be rejected at the boundary
  assert.throws(() =&gt; countConcurrentRoomsBuggy([[8, 12], [14, 10]]), RangeError);
  assert.throws(() =&gt; countConcurrentRoomsBuggy([[10, 10]]), RangeError);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential testing (200 seeded trials) &amp; 4 real benchmarks (Task 6)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  MinHeap,
  kthLargest,
  MedianTracker,
  slidingWindowMedian,
  minRemovalsToFit,
  minRoomsRequired,
  canCarryLabShuttle,
} from './lab6.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(s, 1664525) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Task 6A: YOUR O(n^2) brute-force referee for minRoomsRequired (half-open [s, e)) ---
function bruteMinRooms(intervals) {
  // TODO (Task 6): compute exact maximum concurrent half-open intervals in O(n^2)
  // For each interval [t, _], count how many intervals [s, e) satisfy s &lt;= t &amp;&amp; t &lt; e.
  // Return the maximum count (0 for empty input).
  throw new Error('TODO (Task 6): implement bruteMinRooms in bench.mjs');
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  { label: 'chained touching slots need 1 room', intervals: [[8, 9], [9, 10], [10, 11], [11, 12]] },
  // TODO (Task 6): add at least 1 custom edge case, e.g. identical slots or nested containment
];

// --- Referees for the other 3 differential test suites ---
function bruteKthLargest(nums, k) {
  return nums.slice().sort((a, b) =&gt; b - a)[k - 1];
}

function bruteSlidingMedian(nums, k) {
  const out = [];
  for (let i = 0; i + k &lt;= nums.length; i++) {
    const win = nums.slice(i, i + k).sort((a, b) =&gt; a - b);
    const m = k &gt;&gt; 1;
    out.push(k % 2 === 1 ? win[m] : win[m - 1] / 2 + win[m] / 2);
  }
  return out;
}

function bruteMinRemovals(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals.slice().sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
  const n = sorted.length;
  const dp = new Array(n).fill(1);
  let best = 1;
  for (let i = 0; i &lt; n; i++) {
    for (let j = 0; j &lt; i; j++) {
      if (sorted[j][1] &lt;= sorted[i][0] &amp;&amp; dp[j] + 1 &gt; dp[i]) {
        dp[i] = dp[j] + 1;
      }
    }
    if (dp[i] &gt; best) best = dp[i];
  }
  return n - best;
}

// --- Differential test runner (200 seeded trials across 4 algorithms) ---
function runDiffTests() {
  const rng = makeRng(20261206);
  let passed = 0;

  // 50 trials: kthLargest vs sort
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rng() * 40);
    const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 31) - 15);
    const k = 1 + Math.floor(rng() * n);
    assert.equal(kthLargest(nums, k), bruteKthLargest(nums, k));
    passed++;
  }

  // 50 trials: slidingWindowMedian (small domain of 7 values -&gt; heavy duplicates on seam)
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rng() * 35);
    const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 7) - 3);
    const k = 1 + Math.floor(rng() * n);
    assert.deepEqual(slidingWindowMedian(nums, k), bruteSlidingMedian(nums, k));
    passed++;
  }

  // 50 trials: minRoomsRequired (heap + sweep) vs YOUR bruteMinRooms
  for (let t = 0; t &lt; 50; t++) {
    const n = Math.floor(rng() * 30);
    const intervals = [];
    for (let i = 0; i &lt; n; i++) {
      const s = Math.floor(rng() * 20);
      const e = s + 1 + Math.floor(rng() * 10);
      intervals.push([s, e]);
    }
    const expected = bruteMinRooms(intervals);
    const got = minRoomsRequired(intervals, 'half-open');
    assert.equal(got.heapRooms, expected);
    assert.equal(got.sweepRooms, expected);
    passed++;
  }

  // 50 trials: minRemovalsToFit (greedy by end) vs O(n^2) DP referee
  for (let t = 0; t &lt; 50; t++) {
    const n = Math.floor(rng() * 25);
    const intervals = [];
    for (let i = 0; i &lt; n; i++) {
      const s = Math.floor(rng() * 20);
      const e = s + 1 + Math.floor(rng() * 12);
      intervals.push([s, e]);
    }
    assert.equal(minRemovalsToFit(intervals), bruteMinRemovals(intervals));
    passed++;
  }

  console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

  assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2, 'Add at least 1 custom edge case');
  let customPass = 0;
  for (const c of CUSTOM_EDGE_CASES) {
    const expected = bruteMinRooms(c.intervals);
    const got = minRoomsRequired(c.intervals, 'half-open');
    assert.equal(got.heapRooms, expected, 'custom edge heapRooms failed: ' + c.label);
    assert.equal(got.sweepRooms, expected, 'custom edge sweepRooms failed: ' + c.label);
    customPass++;
  }
  console.log('CUSTOM-EDGE: ' + customPass + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

// --- Helpers for Benchmark 1 (Quickselect 3-way vs Lomuto 2-way) ---
function quickselect3Way(input, k) {
  const a = input.slice();
  const target = a.length - k;
  const rng = makeRng(42);
  let lo = 0;
  let hi = a.length - 1;
  while (lo &lt;= hi) {
    const pivot = a[lo + Math.floor(rng() * (hi - lo + 1))];
    let lt = lo;
    let i = lo;
    let gt = hi;
    while (i &lt;= gt) {
      if (a[i] &lt; pivot) {
        const tmp = a[lt]; a[lt] = a[i]; a[i] = tmp;
        lt++; i++;
      } else if (a[i] &gt; pivot) {
        const tmp = a[i]; a[i] = a[gt]; a[gt] = tmp;
        gt--;
      } else {
        i++;
      }
    }
    if (target &lt; lt) hi = lt - 1;
    else if (target &gt; gt) lo = gt + 1;
    else return a[target];
  }
  return a[target];
}

function quickselectLomuto(input, k) {
  const a = input.slice();
  const target = a.length - k;
  let lo = 0;
  let hi = a.length - 1;
  while (lo &lt;= hi) {
    const pivot = a[hi];
    let p = lo;
    for (let i = lo; i &lt; hi; i++) {
      if (a[i] &lt; pivot) {
        const tmp = a[p]; a[p] = a[i]; a[i] = tmp;
        p++;
      }
    }
    const tmp = a[p]; a[p] = a[hi]; a[hi] = tmp;
    if (p === target) return a[p];
    if (p &lt; target) lo = p + 1;
    else hi = p - 1;
  }
  return a[target];
}

// --- Helpers for Benchmark 2 (Baseline median methods) ---
function medianCopySortSum(stream) {
  const arr = [];
  let sum = 0;
  for (const x of stream) {
    arr.push(x);
    const s = arr.slice().sort((a, b) =&gt; a - b);
    const m = s.length &gt;&gt; 1;
    sum += s.length % 2 === 1 ? s[m] : s[m - 1] / 2 + s[m] / 2;
  }
  return sum;
}

function medianSortedSpliceSum(stream) {
  const arr = [];
  let sum = 0;
  for (const x of stream) {
    let lo = 0;
    let hi = arr.length;
    while (lo &lt; hi) {
      const mid = (lo + hi) &gt;&gt;&gt; 1;
      if (arr[mid] &gt;= x) hi = mid;
      else lo = mid + 1;
    }
    arr.splice(lo, 0, x);
    const m = arr.length &gt;&gt; 1;
    sum += arr.length % 2 === 1 ? arr[m] : arr[m - 1] / 2 + arr[m] / 2;
  }
  return sum;
}

function medianTwoHeapsSum(stream) {
  const mt = new MedianTracker();
  let sum = 0;
  for (const x of stream) {
    mt.addNum(x);
    sum += mt.findMedian();
  }
  return sum;
}

// --- Helper for Benchmark 4 (Sort-based sweep for Car Pooling) ---
function canCarrySortSweep(trips, capacity) {
  const events = [];
  for (const [num, from, to] of trips) {
    events.push([from, num]);
    events.push([to, -num]);
  }
  events.sort((a, b) =&gt; (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  let load = 0;
  for (const [, d] of events) {
    load += d;
    if (load &gt; capacity) return false;
  }
  return true;
}

function timeMs(fn) {
  const t0 = performance.now();
  const res = fn();
  return { ms: performance.now() - t0, res };
}

function runBenchmarks() {
  const rng = makeRng(777);

  console.log('');
  console.log('--- Benchmark 1: Top-K — Sort vs MinHeap(k) vs Quickselect 3-Way (Lesson 6.1) ---');
  const n1 = 200000;
  const arr1 = Array.from({ length: n1 }, () =&gt; Math.floor(rng() * 1000000));
  for (const k of [10, 100000]) {
    const tSort = timeMs(() =&gt; arr1.slice().sort((a, b) =&gt; b - a)[k - 1]);
    const tHeap = timeMs(() =&gt; kthLargest(arr1, k));
    const tQ3 = timeMs(() =&gt; quickselect3Way(arr1, k));
    assert.equal(tSort.res, tHeap.res);
    assert.equal(tSort.res, tQ3.res);
    console.log(
      'n=' + n1 + ' k=' + String(k).padStart(6) +
      ' | ans=' + tHeap.res +
      ' | sort=' + tSort.ms.toFixed(2) + ' ms' +
      ' | heap(k)=' + tHeap.ms.toFixed(2) + ' ms' +
      ' | qselect3=' + tQ3.ms.toFixed(2) + ' ms'
    );
  }
  const eqArr = new Array(8000).fill(42);
  const tLomuto = timeMs(() =&gt; quickselectLomuto(eqArr, 4000));
  const tThree = timeMs(() =&gt; quickselect3Way(eqArr, 4000));
  assert.equal(tLomuto.res, 42);
  assert.equal(tThree.res, 42);
  console.log(
    'all-equal n=8000 | lomuto-2way=' + tLomuto.ms.toFixed(2) + ' ms' +
    ' | three-way=' + tThree.ms.toFixed(2) + ' ms'
  );

  console.log('');
  console.log('--- Benchmark 2: Live Median After Every Add (Lesson 6.2) ---');
  for (const n of [1500, 3000]) {
    const stream = Array.from({ length: n }, () =&gt; Math.floor(rng() * 10000));
    const tCopy = timeMs(() =&gt; medianCopySortSum(stream));
    const tSplice = timeMs(() =&gt; medianSortedSpliceSum(stream));
    const tHeaps = timeMs(() =&gt; medianTwoHeapsSum(stream));
    assert.equal(tCopy.res, tHeaps.res);
    assert.equal(tSplice.res, tHeaps.res);
    console.log(
      'n=' + String(n).padStart(5) +
      ' | copy+sort=' + tCopy.ms.toFixed(2) + ' ms' +
      ' | sorted+splice=' + tSplice.ms.toFixed(2) + ' ms' +
      ' | two-heaps=' + tHeaps.ms.toFixed(2) + ' ms'
    );
  }
  const bigStream = Array.from({ length: 40000 }, () =&gt; Math.floor(rng() * 100000));
  const tSpliceBig = timeMs(() =&gt; medianSortedSpliceSum(bigStream));
  const tHeapsBig = timeMs(() =&gt; medianTwoHeapsSum(bigStream));
  assert.equal(tSpliceBig.res, tHeapsBig.res);
  console.log(
    'n=40000 | copy+sort=(skipped O(n^2 log n))' +
    ' | sorted+splice=' + tSpliceBig.ms.toFixed(2) + ' ms' +
    ' | two-heaps=' + tHeapsBig.ms.toFixed(2) + ' ms'
  );

  console.log('');
  console.log('--- Benchmark 3: Min Rooms — Brute O(n^2) vs Heap &amp; Sweep O(n log n) (Lesson 6.3) ---');
  for (const n of [2000, 8000]) {
    const intervals = Array.from({ length: n }, () =&gt; {
      const s = Math.floor(rng() * 10000);
      return [s, s + 1 + Math.floor(rng() * 500)];
    });
    const tBrute = timeMs(() =&gt; bruteMinRooms(intervals));
    const tOpt = timeMs(() =&gt; minRoomsRequired(intervals, 'half-open'));
    assert.equal(tOpt.res.heapRooms, tBrute.res);
    assert.equal(tOpt.res.sweepRooms, tBrute.res);
    console.log(
      'n=' + String(n).padStart(4) +
      ' | rooms=' + tBrute.res +
      ' | brute O(n^2)=' + tBrute.ms.toFixed(2) + ' ms' +
      ' | heap+sweep=' + tOpt.ms.toFixed(2) + ' ms'
    );
  }

  console.log('');
  console.log('--- Benchmark 4: Shuttle Capacity (100,000 trips, stops 0..1000) — Sort Sweep vs Diff Array (Lesson 6.3) ---');
  const trips = Array.from({ length: 100000 }, () =&gt; {
    const from = Math.floor(rng() * 990);
    const to = from + 1 + Math.floor(rng() * 10);
    return [1 + Math.floor(rng() * 3), from, to];
  });
  const tSortSweep = timeMs(() =&gt; canCarrySortSweep(trips, 5000));
  const tDiff = timeMs(() =&gt; canCarryLabShuttle(trips, 5000, 1000));
  assert.equal(tSortSweep.res, tDiff.res);
  console.log(
    'n=100000 | ok=' + tDiff.res +
    ' | sort-sweep=' + tSortSweep.ms.toFixed(2) + ' ms' +
    ' | diff-array=' + tDiff.ms.toFixed(2) + ' ms'
  );
}

runDiffTests();
runBenchmarks();
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 6 Notes — Incident Root Causes &amp; Benchmark Takeaways

## 6A
- Root cause &amp; fix (1-2 sentences):

## 6B
- Root cause &amp; fix (1-2 sentences):

## 6C
- Root cause &amp; fix (1-2 sentences):

## 6D
- Root cause &amp; fix (1-2 sentences):

## Benchmark 1
- Why heap advantage narrows from k = 10 to k = 100,000, and why 3-way partition beats 2-way Lomuto on all-equal arrays:

## Benchmark 2
- Why sorted+splice is competitive at n = 1,500 yet loses badly to two heaps at n = 40,000:

## Benchmark 3
- How brute O(n^2) vs heap+sweep O(n log n) scales when n grows 4x (2,000 -&gt; 8,000):

## Benchmark 4
- Why the difference array beats sort-sweep on 100,000 shuttle trips, and when it would NOT apply:
EOF
cd khoi-dau</code></pre>
<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── lab6.mjs            # 17 starter exports with TODOs (Tasks 1–4)
├── lab6.test.mjs       # 12 unit tests (T1.1–T4.3) using node:test
├── incident-buggy.mjs  # 4 realistic Chapter 6 production bugs (Task 5)
├── incident.test.mjs   # 4 failing incident regression tests (Task 5)
├── bench.mjs           # 200-trial differential tester + 4 benchmarks (Task 6)
└── NOTES.md            # Template with ## 6A–6D &amp; ## Benchmark 1–4 headings (Tasks 5–6)</code></pre>
<p><strong>Sanity check before coding:</strong> run the unit test suite right now to confirm the starter fails cleanly with <code>TODO</code> errors (12/12 fail is expected at the start):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab6.test.mjs</code></pre>
<div class="out">✖ T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop (0.901583ms)
✖ T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k) (0.073125ms)
✖ T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap) (0.069083ms)
✖ T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs (0.063959ms)
✖ T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints (0.057584ms)
✖ T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit (0.047666ms)
✖ T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals (0.053625ms)
✖ T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input (0.080292ms)
✖ T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288) (0.071125ms)
✖ T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes (0.097125ms)
✖ T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers) (0.073ms)
✖ T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms) (0.04725ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
…</div>
<p><em>Note:</em> your millisecond values in <code>(…ms)</code> and <code>duration_ms</code> will differ from the authoring machine (macOS arm64, Node v26.8.1). Every check in this lab uses exact <code>pass</code>/<code>fail</code> counts and deterministic assertions, never wall-clock milliseconds.</p>

<h3>🛠 Tasks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Verify starter fails</span><span class="lz-d">Run <code>lab6.test.mjs</code> and see 12/12 TODO failures.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Tasks 1–4 green</span><span class="lz-d">Implement <code>lab6.mjs</code> slice by slice using <code>--test-name-pattern</code> until 12/12 pass.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Task 5 incidents</span><span class="lz-d">Reproduce 4/4 bugs in <code>incident.test.mjs</code>, patch <code>incident-buggy.mjs</code>, log root causes.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Task 6 proof</span><span class="lz-d">Write <code>bruteMinRooms</code> + custom edges in <code>bench.mjs</code>, pass 200/200 diff trials &amp; read 4 benchmarks.</span></div>
</div>

<h4>Task 1 — Binary Heap from Scratch, Top-K Gatekeeper, Merge K Logs &amp; Regret Heap (~40–45 min)</h4>
<p><strong>Why this step:</strong> JavaScript and TypeScript have no built-in priority queue in their standard library, so writing a clean 25-line comparator <code>MinHeap</code> from memory is the entry ticket to every heap interview problem (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Lesson 6.1</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">Lesson 6.4</a>). From that single class you unlock opposite-polarity top-k gatekeepers, k-way log merging, and the "regret" heap pattern.</p>
<p><strong>What to implement in <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>MinHeap</code>: <code>push(val)</code> appends and sifts up via parent <code>(i - 1) &gt;&gt; 1</code> stopping when <code>cmp(a[i], a[p]) &gt;= 0</code>; <code>pop()</code> returns <code>undefined</code> if empty, moves the last leaf to index <code>0</code>, and sifts down by always swapping with the <em>smaller</em> child between <code>2*i + 1</code> and <code>2*i + 2</code>.</li>
  <li><code>kthLargest(nums, k)</code> (LC 215 — LeetCode problem #215): validate <code>1 &lt;= k &lt;= nums.length</code> (throw <code>RangeError</code> otherwise). Maintain a <strong>min-heap</strong> of size at most <code>k</code> — whenever <code>heap.size &gt; k</code>, pop the smallest element so the top is the k-th largest in O(n log k) time and O(k) space.</li>
  <li><code>kClosestStations(points, k)</code> (LC 973): flip the polarity to a <strong>max-heap</strong> of size at most <code>k</code> comparing squared distance <code>x*x + y*y</code> (no <code>Math.sqrt</code>), so the farthest candidate sits on top and gets evicted.</li>
  <li><code>mergeKLogs(sortedLists)</code> (LC 23): keep at most one active entry <code>{ entry, listIdx, itemIdx }</code> per non-empty list in a <code>MinHeap</code> ordered by <code>(ts, listIdx)</code>; pop the earliest entry, push the next element from its list, without mutating the input arrays.</li>
  <li><code>furthestLabUpgrade(heights, credits, vouchers)</code> (LC 1642): walk left to right; free when downhill/flat; for each climb <code>d &gt; 0</code>, push <code>d</code> into a min-heap; if <code>heap.size &gt; vouchers</code>, pop the smallest climb and pay it with <code>credits</code>. Stop and return <code>i</code> as soon as <code>credits &lt; 0</code>.</li>
</ul>
<p><strong>Run Task 1 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1[.]" lab6.test.mjs</code></pre>
<p><strong>Expected output (measured on authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ on your machine):</strong></p>
<div class="out">✔ T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop (1.398083ms)
✔ T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k) (0.3815ms)
✔ T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap) (0.169458ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.807</div>
<p><strong>Done when:</strong> <code>T1.1</code>, <code>T1.2</code>, and <code>T1.3</code> all pass (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>), input arrays in <code>mergeKLogs</code> stay untouched, and your heap works as both a min-heap and a max-heap solely by changing the comparator.</p>

<h4>Task 2 — Two Heaps: Live Latency Median, Lazy-Deletion Window &amp; Grant IPO (~40–45 min)</h4>
<p><strong>Why this step:</strong> When numbers arrive in a stream and callers ask for the median after every add, sorting each time costs O(n^2 log n) and shifting a sorted array costs O(n^2). Two opposing heaps maintain only the seam in O(log n) per update and O(1) per read (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-2-trung-vi">Lesson 6.2</a>). When items also expire out of a sliding window, a plain heap cannot remove arbitrary elements in O(log k), so you pair two heaps with lazy deletion.</p>
<p><strong>What to implement in <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>MedianTracker</code> (LC 295): <code>lo</code> is a max-heap <code>(a, b) =&gt; b - a</code>, <code>hi</code> is a min-heap <code>(a, b) =&gt; a - b</code>. In <code>addNum(x)</code>, reject non-finite inputs (<code>NaN</code>, <code>Infinity</code>) with <code>RangeError</code>; route <code>x</code> to <code>lo</code> if <code>lo.size === 0 || x &lt;= lo.peek()</code> else to <code>hi</code>; rebalance with a single <code>if / else if</code> so <code>lo.size === hi.size</code> or <code>hi.size + 1</code>. In <code>findMedian()</code>, return <code>null</code> when empty, <code>lo.peek()</code> when odd, and <code>lo.peek() / 2 + hi.peek() / 2</code> when even.</li>
  <li><code>slidingWindowMedian(nums, k)</code> (LC 480): return <code>[]</code> if <code>k &lt;= 0 || k &gt; nums.length</code>. Track dead counts in <code>delayed = new Map()</code> plus live sizes <code>loSize</code> and <code>hiSize</code>. Write <code>prune(heap)</code> to pop dead values sitting on top of a heap, call it after moving elements in <code>balance()</code>, when removing an element matching a top, and right before reading the median. Process each step by adding <code>nums[i]</code> before removing <code>nums[i - k]</code> so heaps never go empty mid-step even when <code>k === 1</code>.</li>
  <li><code>maximizeGrantCapital(k, initialBudget, profits, capitals)</code> (LC 502 IPO): two heaps with two different jobs — <code>locked</code> (min-heap of project indices ordered by <code>capitals[i]</code>) and <code>open</code> (max-heap of unlocked indices ordered by <code>profits[i]</code>). Each round, unlock every project with <code>capitals[i] &lt;= budget</code>; if <code>open</code> is empty, break early; otherwise add <code>profits[open.pop()]</code> to <code>budget</code>.</li>
</ul>
<p><strong>Run Task 2 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2[.]" lab6.test.mjs</code></pre>
<p><strong>Expected output (millisecond values will differ on your machine):</strong></p>
<div class="out">✔ T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs (1.276458ms)
✔ T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints (0.215833ms)
✔ T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit (0.098959ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.8505</div>
<p><strong>Done when:</strong> <code>T2.1</code>, <code>T2.2</code>, and <code>T2.3</code> all pass (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>), including duplicate values crossing the median seam, extreme 32-bit integers <code>[2147483647, 2147483647, -2147483648]</code>, and <code>RangeError</code> on <code>NaN</code>/<code>Infinity</code>.</p>

<h4>Task 3 — Interval Core: Overlap Rules, O(n) Insert, Earliest-End Greedy &amp; Covered Slots (~35–40 min)</h4>
<p><strong>Why this step:</strong> Interval problems look similar on the surface, yet each family needs a different sort key and edge-touching rule (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Lesson 6.3</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">Lesson 6.4</a>). Mixing up start-sort vs end-sort or <code>&lt;</code> vs <code>&lt;=</code> is the #1 way candidates drop points on interval interviews.</p>
<p><strong>What to implement in <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>overlaps(a, b, mode = 'half-open')</code>: reject unknown modes or reversed intervals (<code>end &lt; start</code>) with <code>RangeError</code>; return <code>a[0] &lt; b[1] &amp;&amp; b[0] &lt; a[1]</code> for <code>'half-open'</code> and <code>&lt;=</code> for <code>'closed'</code>.</li>
  <li><code>insertMaintenanceWindow(intervals, newInterval)</code> (LC 57): input is already sorted and disjoint — do <strong>not</strong> call <code>sort()</code> (<code>T3.2</code> overrides <code>Array.prototype.sort</code> to throw if called!). Run three sequential <code>while</code> loops in O(n): copy intervals strictly before (<code>intervals[i][1] &lt; s</code>), absorb overlapping/touching intervals (<code>intervals[i][0] &lt;= e</code>), push merged <code>[s, e]</code>, then copy the rest. Never mutate inputs.</li>
  <li><code>minRemovalsToFit(intervals)</code> (LC 435): half-open — sort a copy by <strong>end ascending</strong> using safe comparison <code>a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0</code>; greedily keep an interval when <code>s &gt;= lastEnd</code> (starting with <code>lastEnd = -Infinity</code>); return <code>intervals.length - kept</code>.</li>
  <li><code>minPinsClosed(intervals)</code> (LC 452): closed — sort a copy by <strong>end ascending</strong> (safe comparator, works at <code>+-2^31</code>); start <code>shotAt = -Infinity</code>; shoot a new pin when <code>s &gt; shotAt</code> (touching edges share a pin!).</li>
  <li><code>removeCoveredSlots(intervals)</code> (LC 1288): sort a copy by <strong>start ascending</strong>, tie-breaking by <strong>end descending</strong> so a wider interval like <code>[2, 9]</code> comes before <code>[2, 4]</code>; sweep once tracking <code>maxEnd</code> and count intervals with <code>e &gt; maxEnd</code>.</li>
</ul>
<p><strong>Run Task 3 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3[.]" lab6.test.mjs</code></pre>
<p><strong>Expected output (millisecond values will differ on your machine):</strong></p>
<div class="out">✔ T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals (0.739084ms)
✔ T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input (0.495042ms)
✔ T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288) (0.166375ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.786542</div>
<p><strong>Done when:</strong> <code>T3.1</code>, <code>T3.2</code>, and <code>T3.3</code> all pass (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>), including untouched input arrays and zero <code>.sort()</code> calls in <code>insertMaintenanceWindow</code>, extreme <code>+-2^31</code> coordinates in <code>minPinsClosed</code>, and same-start tie-breaking in <code>removeCoveredSlots</code>.</p>

<h4>Task 4 — Concurrent Rooms (Heap + Sweep), Shuttle Difference Array, Intersections &amp; Rooms III (~40–45 min)</h4>
<p><strong>Why this step:</strong> Counting peak simultaneous bookings is a classic interview benchmark (Meeting Rooms II / LC 2406) with two complementary O(n log n) techniques — a min-heap of end times and a +1/-1 sweep line (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Lesson 6.3</a>). When coordinates are small integers, a difference array (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Lesson 1.2</a>) drops sorting completely; and when rooms have IDs plus queuing delays, two heaps (<code>freeRooms</code> and <code>busyRooms</code>) solve Hard problem LC 2402 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">Lesson 6.4</a>).</p>
<p><strong>What to implement in <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>minRoomsRequired(intervals, mode = 'half-open')</code>: validate mode and bounds (<code>e &lt;= s</code> invalid for <code>'half-open'</code>; <code>e &lt; s</code> invalid for <code>'closed'</code> — throw <code>RangeError</code>). Return <code>{ heapRooms, sweepRooms }</code> computing BOTH:
    <br>— <em>Heap method:</em> sort a copy by start ascending; push end times into a min-heap, reusing a room (<code>pop()</code>) when <code>endHeap.peek() &lt;= s</code> (half-open) or <code>&lt; s</code> (closed); final <code>endHeap.size</code> is <code>heapRooms</code>.
    <br>— <em>Sweep method:</em> emit <code>[s, +1]</code> and <code>[e, -1]</code>; on timestamp ties put <code>-1</code> before <code>+1</code> for half-open, and <code>+1</code> before <code>-1</code> for closed; track maximum running <code>active</code> count as <code>sweepRooms</code>.</li>
  <li><code>canCarryLabShuttle(trips, capacity, maxStop = 1000)</code> (LC 1094): allocate <code>new Int32Array(maxStop + 1)</code>, add <code>passengers</code> at <code>from</code> and subtract at <code>to</code> (no sort! <code>T4.2</code> blocks <code>Array.prototype.sort</code>), then prefix-sum across <code>0..maxStop</code> returning <code>false</code> if load ever exceeds <code>capacity</code>.</li>
  <li><code>intersectAvailability(slotsA, slotsB)</code> (LC 986): two pointers <code>i</code>, <code>j</code> on sorted disjoint closed lists; compute <code>lo = Math.max(a[0], b[0])</code>, <code>hi = Math.min(a[1], b[1])</code>, record <code>[lo, hi]</code> if <code>lo &lt;= hi</code>, and advance whichever interval ends first.</li>
  <li><code>mostBookedLabRoom(roomCount, bookings)</code> (LC 2402): sort a copy of <code>bookings</code> by start; maintain <code>freeRooms</code> (min-heap of room IDs <code>0..roomCount - 1</code>) and <code>busyRooms</code> (min-heap of <code>[endTime, roomId]</code>). Before placing each booking, release all busy rooms with <code>endTime &lt;= start</code> back into <code>freeRooms</code>; if <code>freeRooms</code> is non-empty pick its top, otherwise pop <code>busyRooms</code> and delay the booking to <code>[freeAt, freeAt + (end - start))</code>. Return the room ID with the highest booking count (smallest ID on ties).</li>
</ul>
<p><strong>Run Task 4 tests:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4[.]" lab6.test.mjs</code></pre>
<p><strong>Expected output (millisecond values will differ on your machine):</strong></p>
<div class="out">✔ T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes (1.200084ms)
✔ T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers) (0.244375ms)
✔ T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms) (0.16025ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.155708</div>
<p><strong>Done when:</strong> <code>T4.1</code>, <code>T4.2</code>, and <code>T4.3</code> all pass (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>) AND running the whole <code>lab6.test.mjs</code> reports <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Task 5 — Production Incident Drill: Reproduce, Diagnose &amp; Patch 4 Bugs in <code>incident-buggy.mjs</code> (~30–35 min)</h4>
<p><strong>Why this step:</strong> On real backends and in OA debugging rounds, you rarely start from a blank file — you inherit a queue or scheduler that passes small happy-path checks and quietly breaks under realistic traffic. First run the regression tests to observe the real failure symptoms (<code>incident-buggy.mjs</code> bundles a self-contained <code>LocalHeap</code> so you can isolate each logic bug cleanly):</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Real starter failure output (excerpt showing the 4 symptoms):</strong></p>
<div class="out">✖ Incident 6A — ticket queue drains in priority and FIFO arrival order (1.357083ms)
✖ Incident 6B — rolling median tracks exact sliding-window medians (0.600958ms)
✖ Incident 6C — single-room scheduler keeps maximum non-overlapping bookings (0.299625ms)
✖ Incident 6D — concurrent room counter handles back-to-back and invalid bookings (0.151375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
…
    actual: [
      'T5', 'T1', 'T7',
      'T6', 'T2', 'T4',
      'T3', 'T8'
    ],
    expected: [
      'T5', 'T2', 'T3',
      'T4', 'T6', 'T7',
      'T8', 'T1'
    ],
…
    actual: [ 30, 20, 10, 10, 5, 5 ],
    expected: [ 30, 20, 30, 10, 40, 20 ],
…
  1 !== 4
…
  3 !== 2</div>
<p><strong>Investigate and patch all 4 incidents in <code>incident-buggy.mjs</code> (if stuck after 10 minutes, check Hint 2–3):</strong></p>
<ol>
  <li><strong>Incident 6A — <code>drainPriorityTicketsBuggy</code> (Lesson 6.1):</strong> Look at the diff: <code>T1</code> (priority <code>'10'</code>) drained right after <code>T5</code> (priority <code>'1'</code>) and before all six priority <code>'2'</code> tickets — and those six priority <code>'2'</code> tickets came out as <code>T7, T6, T2, T4, T3, T8</code> instead of <code>T2, T3, T4, T6, T7, T8</code>. <em>Diagnostic questions:</em> How is JavaScript comparing <code>'10'</code> against <code>'2'</code>? Why did equal-priority items lose arrival order inside a binary heap? And what happens when a malformed priority like <code>'urgent'</code> arrives?</li>
  <li><strong>Incident 6B — <code>RollingMedianBuggy</code> (Lesson 6.2):</strong> On stream <code>[30, 10, 50, 5, 40, 20]</code> with window <code>k = 3</code>, the class returned <code>[30, 20, 10, 10, 5, 5]</code> instead of <code>[30, 20, 30, 10, 40, 20]</code>. <em>Diagnostic questions:</em> When the window is <code>[30, 10, 50]</code>, what value is sitting on <code>lo.peek()</code> and why is it <code>10</code> instead of <code>30</code>? And once <code>5</code> is pushed at step 4 and should expire at step 6 (or stay out of the middle), what happens to values marked in <code>this.delayed</code>?</li>
  <li><strong>Incident 6C — <code>selectMaxBookingsBuggy</code> (Lesson 6.3):</strong> On <code>[[8, 18], [9, 10], [11, 12], [13, 14], [15, 16]]</code>, the scheduler keeps only <code>1</code> booking instead of <code>4</code>. <em>Diagnostic questions:</em> Trace which interval the loop picks first and why the next four intervals are all skipped. Which greedy sort order always leaves the most remaining timeline?</li>
  <li><strong>Incident 6D — <code>countConcurrentRoomsBuggy</code> (Lesson 6.3):</strong> On back-to-back half-open bookings <code>[[8, 10], [10, 12], [10, 13], [12, 14], [13, 15]]</code>, the counter returns <code>3</code> instead of <code>2</code>; and test 6D also checks invalid payloads <code>[[8, 12], [14, 10]]</code> and <code>[[10, 10]]</code>. <em>Diagnostic questions:</em> Inspect the sorted <code>events</code> array at timestamp <code>10</code> — which delta fires first, <code>+1</code> or <code>-1</code>? And what happens to the peak count if a reversed booking <code>[14, 10]</code> slips past validation?</li>
</ol>
<p><strong>Re-run after patching all 4:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Expected output after patching (millisecond values will differ on your machine):</strong></p>
<div class="out">✔ Incident 6A — ticket queue drains in priority and FIFO arrival order (1.062917ms)
✔ Incident 6B — rolling median tracks exact sliding-window medians (0.206584ms)
✔ Incident 6C — single-room scheduler keeps maximum non-overlapping bookings (0.124459ms)
✔ Incident 6D — concurrent room counter handles back-to-back and invalid bookings (0.192625ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.196666</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, and you have filled in sections <code>## 6A</code>–<code>## 6D</code> of <code>khoi-dau/NOTES.md</code> (1–2 concise sentences each).</p>

<h4>Task 6 — Differential Testing (200 Seeded Trials) &amp; 4 Real Benchmarks (~25–30 min)</h4>
<p><strong>Why this step:</strong> Lazy deletion and greedy interval code are notoriously easy to write "almost right" — passing 3 hand-picked cases while failing on duplicates straddling the median seam or subtle overlaps. Differential testing against a dead-simple brute-force referee catches hidden bugs automatically (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-2-trung-vi">Lesson 6.2</a>), and real timings turn Big-O formulas into concrete engineering judgment.</p>
<p><strong>What to edit in <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>bruteMinRooms(intervals)</code> in O(n^2): for each interval start time <code>t = intervals[i][0]</code>, count how many intervals <code>[s, e)</code> satisfy <code>s &lt;= t &amp;&amp; t &lt; e</code>, and return the maximum count (<code>0</code> for empty input).</li>
  <li>Add at least 1 custom edge case of your own to <code>CUSTOM_EDGE_CASES</code> (for example: three identical bookings, or nested containment inside one long slot). Notice <code>bench.mjs</code> explicitly enforces <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2, 'Add at least 1 custom edge case')</code>, so skipping this step fails fast.</li>
  <li>Run <code>node bench.mjs</code>, inspect all 4 benchmark blocks, and fill in sections <code>## Benchmark 1</code>–<code>## Benchmark 4</code> of <code>khoi-dau/NOTES.md</code>.</li>
</ol>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p><strong>Expected output (measured on authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ on your machine; <code>ans</code>, <code>rooms</code>, <code>ok</code>, and pass counts match identically because the PRNG seed is fixed):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Top-K — Sort vs MinHeap(k) vs Quickselect 3-Way (Lesson 6.1) ---
n=200000 k=    10 | ans=999934 | sort=36.98 ms | heap(k)=12.54 ms | qselect3=2.49 ms
n=200000 k=100000 | ans=500393 | sort=38.02 ms | heap(k)=32.91 ms | qselect3=3.79 ms
all-equal n=8000 | lomuto-2way=16.87 ms | three-way=0.07 ms

--- Benchmark 2: Live Median After Every Add (Lesson 6.2) ---
n= 1500 | copy+sort=113.26 ms | sorted+splice=0.65 ms | two-heaps=0.68 ms
n= 3000 | copy+sort=508.18 ms | sorted+splice=0.53 ms | two-heaps=0.59 ms
n=40000 | copy+sort=(skipped O(n^2 log n)) | sorted+splice=86.42 ms | two-heaps=13.13 ms

--- Benchmark 3: Min Rooms — Brute O(n^2) vs Heap &amp; Sweep O(n log n) (Lesson 6.3) ---
n=2000 | rooms=70 | brute O(n^2)=14.50 ms | heap+sweep=2.97 ms
n=8000 | rooms=240 | brute O(n^2)=248.82 ms | heap+sweep=8.04 ms

--- Benchmark 4: Shuttle Capacity (100,000 trips, stops 0..1000) — Sort Sweep vs Diff Array (Lesson 6.3) ---
n=100000 | ok=true | sort-sweep=61.56 ms | diff-array=7.40 ms</div>
<p><strong>How to read your numbers like an engineer:</strong></p>
<ul>
  <li><strong>Benchmark 1 (Top-K):</strong> at <code>k = 10</code>, <code>MinHeap(k)</code> (12.54 ms) beats full <code>sort</code> (36.98 ms) by ~3x while keeping only O(k) memory (works on streams!). At <code>k = 100,000</code>, <code>log k ≈ log n</code> so heap (32.91 ms) nearly matches sort (38.02 ms), while 3-way quickselect stays ~2.5–3.8 ms regardless of <code>k</code>. On 8,000 identical elements, 2-way Lomuto degenerates to O(n^2) (16.87 ms) whereas 3-way partition finishes in 0.07 ms.</li>
  <li><strong>Benchmark 2 (Live Median):</strong> <code>copy+sort</code> jumps from 113.26 ms to 508.18 ms when <code>n</code> doubles from 1,500 to 3,000 (~4.5x — signature of O(n^2 log n)). At <code>n = 1,500</code>, <code>sorted+splice</code> (0.65 ms) actually edges out two heaps (0.68 ms) thanks to tiny V8 memmove constants — yet at <code>n = 40,000</code> its O(n^2) shift blows up to 86.42 ms while two heaps stays at 13.13 ms (~6.6x faster).</li>
  <li><strong>Benchmark 3 (Min Rooms):</strong> multiplying <code>n</code> by 4 (2,000 → 8,000) makes <code>bruteMinRooms</code> jump ~17x (14.50 → 248.82 ms, O(n^2)) while heap + sweep grows only ~2.7x (2.97 → 8.04 ms, O(n log n)).</li>
  <li><strong>Benchmark 4 (Shuttle Capacity):</strong> on 100,000 trips over stops <code>0..1000</code>, skipping sort with a difference array cuts runtime from 61.56 ms down to 7.40 ms (~8.3x faster) — only because the stop coordinate domain is small and known ahead of time.</li>
</ul>
<p><strong>Done when:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), exits with code 0, and <code>khoi-dau/NOTES.md</code> explains all 4 benchmark takeaways.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Lying comparators (string order, 32-bit overflow) &amp; assuming heap stability.</strong> In JavaScript, priorities read from query strings or JSON forms arrive as strings, and <code>'10' &lt; '2'</code> is <code>true</code>. In Java, writing <code>(a, b) -&gt; a - b</code> or <code>(int)(a.deadline - b.deadline)</code> overflows 32-bit <code>int</code> near <code>+-2^31</code> (or deadlines ~25–50 days apart!), flipping order silently — always use <code>Integer.compare</code> / <code>Long.compare</code> in Java and explicit <code>&lt; / &gt;</code> numeric comparisons in JS. And remember: a binary heap is <em>not stable</em>; if equal-priority tickets need FIFO fairness, store a monotonic <code>seq</code> tie-breaker.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Reversed heap polarity or missing <code>prune()</code> in two heaps.</strong> Want the <code>k</code> <em>largest</em> elements? You need a <strong>min-heap</strong> (evict the smallest gatekeeper), not a max-heap. In <code>MedianTracker</code>, <code>lo</code> MUST be a max-heap and <code>hi</code> a min-heap — making both min-heaps puts the smallest number of the stream on <code>lo.peek()</code>. In sliding windows, failing to call <code>prune()</code> before reading tops or after shifting elements between heaps lets expired values pollute the median. (And in Java, compute even medians as <code>lo.peek() / 2.0 + hi.peek() / 2.0</code> so <code>MAX_VALUE + MAX_VALUE</code> does not overflow to <code>-1.0</code>!)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Wrong sort key, wrong tie-break, or unvalidated intervals.</strong> Sorting by <code>start</code> instead of <code>end</code> breaks "keep maximum non-overlapping intervals" (a single long early booking blocks many short ones). On half-open sweep lines, processing <code>+1</code> before <code>-1</code> at equal timestamps overcounts rooms by 1. On <code>removeCoveredSlots</code> (LC 1288), forgetting <code>end</code> <em>descending</em> as the tie-breaker lets <code>[2, 4]</code> escape being covered by <code>[2, 9]</code>. Finally, an attacker sending a reversed booking <code>[14, 10]</code> injects an early <code>-1</code> that hides real overbooking unless you validate <code>end &gt; start</code> at the API boundary.</p></div>
<ul>
  <li><strong>Symptom:</strong> <code>MinHeap.pop()</code> returns wrong order after 3–4 pops.<br><strong>Cause:</strong> Sifting down swapped with the left child (or the larger child) instead of comparing both children and picking the smaller one.<br><strong>Fix:</strong> Compute <code>best = i</code>, check <code>l &lt; n</code> and <code>r &lt; n</code> against <code>a[best]</code>, then swap <code>i</code> with <code>best</code>.</li>
  <li><strong>Symptom:</strong> <code>slidingWindowMedian</code> throws or returns <code>NaN</code> when <code>k = 1</code>.<br><strong>Cause:</strong> Removing <code>nums[i - k]</code> before adding <code>nums[i]</code> empties <code>lo</code> so <code>lo.peek()</code> becomes <code>undefined</code>.<br><strong>Fix:</strong> Call <code>add(nums[i])</code> first, then <code>remove(nums[i - k])</code>, and guard <code>hi.size &gt; 0</code> before reading <code>hi.peek()</code>.</li>
  <li><strong>Symptom:</strong> <code>insertMaintenanceWindow</code> mutates caller's array or runs in O(n log n).<br><strong>Cause:</strong> Pushing <code>newInterval</code> into the input array and calling <code>.sort()</code>.<br><strong>Fix:</strong> Copy into a fresh result array across three linear <code>while</code> phases without sorting.</li>
  <li><strong>Symptom:</strong> <code>mostBookedLabRoom</code> picks a higher room ID even though room 0 is already free.<br><strong>Cause:</strong> Checking <code>freeRooms</code> before releasing all <code>busyRooms</code> whose <code>endTime &lt;= start</code>.<br><strong>Fix:</strong> Always drain <code>while (busyRooms.size &gt; 0 &amp;&amp; busyRooms.peek()[0] &lt;= start)</code> into <code>freeRooms</code> first so freed rooms compete by room ID, not by old finish time.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving on your own first. Open Hint 1 only if you are stuck for 10+ minutes, then Hint 2, then Hint 3.</p>
<details><summary>Hint 1 — Direction and invariants (no code)</summary>
<ul>
  <li><strong>Task 1:</strong> Every array binary heap lives on two index formulas: parent is <code>(i - 1) &gt;&gt; 1</code>, children are <code>2*i + 1</code> and <code>2*i + 2</code>. Gatekeeper top-k always uses the <em>opposite</em> heap of the word in the prompt ("largest" → min-heap, "closest/smallest" → max-heap). For <code>furthestLabUpgrade</code>, imagine tentatively using a voucher on every climb, then paying back the cheapest climb with credits whenever you used one voucher too many.</li>
  <li><strong>Task 2:</strong> Write the two invariants of <code>MedianTracker</code> on paper first: (1) every value in <code>lo &lt;=</code> every value in <code>hi</code>, (2) <code>lo</code> has the same size as <code>hi</code> or one more. For lazy deletion, remember that <code>lo.size</code> includes dead elements — track <em>live</em> counts <code>loSize</code> and <code>hiSize</code> separately.</li>
  <li><strong>Task 3 &amp; 4:</strong> Before touching code, ask one question: <em>do touching intervals collide?</em> Half-open <code>[9, 11)</code> and <code>[11, 13)</code> do not; closed <code>[1, 2]</code> and <code>[2, 3]</code> do. Everything else — <code>&lt;</code> vs <code>&lt;=</code>, <code>-1</code> before <code>+1</code> vs <code>+1</code> before <code>-1</code> — follows mechanically from that one decision.</li>
  <li><strong>Task 5 &amp; 6:</strong> Read the assertion diff from <code>incident.test.mjs</code> line by line: each wrong output directly exposes which rule was flipped. In <code>bruteMinRooms</code>, a maximum peak always occurs at some interval's start time <code>t</code>.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact data structures, edge rules &amp; Task 5 root causes</summary>
<ul>
  <li><strong><code>mergeKLogs</code>:</strong> Push <code>{ entry: sortedLists[i][0], listIdx: i, itemIdx: 0 }</code> for every non-empty list. Comparator compares <code>a.entry.ts</code> vs <code>b.entry.ts</code>, breaking ties by <code>a.listIdx - b.listIdx</code>.</li>
  <li><strong><code>slidingWindowMedian</code>:</strong> Keep <code>delayed = new Map()</code> mapping value → dead count. When removing <code>x</code>, increment <code>delayed</code>, compare <code>x &lt;= lo.peek()</code> to decrement <code>loSize</code> or <code>hiSize</code>, prune the heap if <code>x</code> equals its top, then rebalance (and prune the source heap after popping from it).</li>
  <li><strong><code>removeCoveredSlots</code> &amp; <code>minRoomsRequired</code>:</strong> For covered intervals, sort by <code>a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : (a[1] &gt; b[1] ? -1 : 1)</code>. For <code>minRoomsRequired</code>, reject <code>e &lt;= s</code> in half-open mode and <code>e &lt; s</code> in closed mode; in sweep mode sort ties by <code>a[1] - b[1]</code> (half-open) or <code>b[1] - a[1]</code> (closed).</li>
  <li><strong><code>mostBookedLabRoom</code>:</strong> <code>freeRooms</code> holds integers <code>0..roomCount - 1</code>; <code>busyRooms</code> holds pairs <code>[endTime, roomId]</code> ordered by <code>endTime</code> then <code>roomId</code>. If no room is free, pop <code>[freeAt, rId]</code> and push <code>[freeAt + (end - start), rId]</code>.</li>
  <li><strong>Task 5 root causes (6A–6D):</strong> (6A) String priorities sort lexicographically (<code>'10' &lt; '2'</code>) and binary heaps are unstable — parse <code>Number(t.priority)</code> (reject non-finite with <code>RangeError</code>) and add arrival <code>seq</code> tie-breaker. (6B) <code>lo</code> is mistakenly a min-heap instead of a max-heap, and expired items in <code>delayed</code> are never pruned off heap tops. (6C) Sorting by <code>start</code> lets <code>[8, 18]</code> block four short slots — sort by <code>end</code> ascending instead. (6D) Sweep tie-breaking runs <code>+1</code> before <code>-1</code> (overcounting touching half-open slots) and skips <code>e &lt;= s</code> validation.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution pseudocode for the hardest parts &amp; Task 5 patches</summary>
<pre><code class="language-text">slidingWindowMedian(nums, k):
  lo = MaxHeap, hi = MinHeap, delayed = Map, loSize = 0, hiSize = 0
  prune(h): while h.size &gt; 0 and delayed.get(h.peek()) &gt; 0:
    v = h.pop(); decrement delayed[v] (delete if 0)
  balance():
    if loSize &gt; hiSize + 1: hi.push(lo.pop()); loSize--; hiSize++; prune(lo)
    else if loSize &lt; hiSize: lo.push(hi.pop()); loSize++; hiSize--; prune(hi)
  remove(x):
    delayed[x]++
    if x &lt;= lo.peek(): loSize--; if x === lo.peek() prune(lo)
    else: hiSize--; if hi.size &gt; 0 and x === hi.peek() prune(hi)
    balance()

mostBookedLabRoom(roomCount, bookings):
  sort copy of bookings by start asc
  freeRooms = MinHeap(0..roomCount-1)
  busyRooms = MinHeap by (endTime asc, roomId asc)
  for [s, e] of sorted:
    while busyRooms.size &gt; 0 and busyRooms.peek()[0] &lt;= s:
      freeRooms.push(busyRooms.pop()[1])
    if freeRooms.size &gt; 0: r = freeRooms.pop(); finish = e
    else: [freeAt, r] = busyRooms.pop(); finish = freeAt + (e - s)
    counts[r]++; busyRooms.push([finish, r])

Task 5 incident patches:
  6A: p = Number(t.priority); if (!Number.isFinite(p)) throw RangeError
      heap comparator: (a, b) =&gt; (a.p !== b.p ? a.p - b.p : a.seq - b.seq)
  6B: this.lo = new LocalHeap((a, b) =&gt; b - a)
      add _prune(heap) and call on eviction, after _rebalance pops, and before reading median
  6C: sort by end asc: (a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0)
  6D: if (e &lt;= s) throw RangeError
      tie-break -1 before +1: (a, b) =&gt; (a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : a[1] - b[1])</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Self-grade strictly using automated test output, manual code inspection against the reference solution, and your <code>khoi-dau/NOTES.md</code>:</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — <code>MinHeap</code>, <code>kthLargest</code>, <code>kClosestStations</code>, <code>mergeKLogs</code>, <code>furthestLabUpgrade</code></td><td>2</td><td><strong>Automated:</strong> <code>--test-name-pattern="^T1[.]"</code> passes 3/3 (unmutated inputs). <strong>Manual code check vs reference:</strong> gatekeeper heaps use opposite polarity and cap size at O(k) rather than pushing all <code>n</code> elements.</td></tr>
<tr><td>Task 2 — <code>MedianTracker</code>, <code>slidingWindowMedian</code> (lazy deletion), <code>maximizeGrantCapital</code></td><td>2</td><td><strong>Automated:</strong> <code>--test-name-pattern="^T2[.]"</code> passes 3/3 (rejects <code>NaN</code>/<code>Infinity</code>, extreme 32-bit ints &amp; seam duplicates). <strong>Manual code check:</strong> sliding window uses lazy deletion (<code>delayed</code> Map + <code>prune()</code>), not per-window sorting.</td></tr>
<tr><td>Task 3 — <code>overlaps</code>, O(n) <code>insertMaintenanceWindow</code>, <code>minRemovalsToFit</code>, <code>minPinsClosed</code>, <code>removeCoveredSlots</code></td><td>1.5</td><td><strong>Automated:</strong> <code>--test-name-pattern="^T3[.]"</code> passes 3/3 — <code>T3.2</code> overrides <code>Array.prototype.sort</code> to actively forbid <code>.sort()</code> in <code>insertMaintenanceWindow</code>, checks unmutated input, safe <code>+-2^31</code> comparator &amp; end-DESC tie-break.</td></tr>
<tr><td>Task 4 — <code>minRoomsRequired</code> (heap + sweep), <code>canCarryLabShuttle</code>, <code>intersectAvailability</code>, <code>mostBookedLabRoom</code></td><td>1.5</td><td><strong>Automated:</strong> <code>--test-name-pattern="^T4[.]"</code> passes 3/3 — <code>T4.2</code> forbids <code>Array.prototype.sort</code> in <code>canCarryLabShuttle</code>; <code>T4.1</code> verifies half-open <code>[5, 5]</code> rejection &amp; agreement. <strong>Manual code check vs reference:</strong> <code>heapRooms</code> and <code>sweepRooms</code> actually run two separate algorithms.</td></tr>
<tr><td>Task 5 — Patch 4 incidents (6A–6D) &amp; write root causes in <code>NOTES.md</code></td><td>1.5</td><td><strong>Automated:</strong> <code>incident.test.mjs</code> passes 4/4. <strong>Self-check:</strong> <code>khoi-dau/NOTES.md</code> (<code>## 6A</code>–<code>## 6D</code>) explains all 4 root causes clearly (compare with sample <code>NOTES.md</code> in Reference solution).</td></tr>
<tr><td>Task 6 — <code>bruteMinRooms</code> referee, 200 diff trials, custom edge case &amp; benchmark notes</td><td>1.5</td><td><strong>Automated:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code> &amp; <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code> enforced by <code>assert.ok</code>). <strong>Self-check:</strong> <code>khoi-dau/NOTES.md</code> (<code>## Benchmark 1</code>–<code>## 4</code>) matches key takeaways in sample <code>NOTES.md</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>lab6.test.mjs</code> + <code>incident.test.mjs</code> = 16/16 pass, <code>bench.mjs</code> exit 0, complete <code>khoi-dau/NOTES.md</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code against the reference below only after you have tried every task yourself. Notice how a single 25-line <code>MinHeap</code> powers all heap tasks without external packages.</p>
<p><strong>1. Complete <code>lab6.mjs</code> (Tasks 1–4):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 6: Heaps &amp; Intervals)
// Run tests: node --test --test-reporter=spec lab6.test.mjs

// --- Task 1: Binary Heap, Top-K, Merge K Streams &amp; Regret Heap (Lessons 6.1 &amp; 6.4) ---

export class MinHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }

  get size() {
    return this.a.length;
  }

  peek() {
    return this.a[0];
  }

  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i];
      a[i] = a[p];
      a[p] = tmp;
      i = p;
    }
  }

  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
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

export function kthLargest(nums, k) {
  if (!Number.isInteger(k) || k &lt; 1 || k &gt; nums.length) {
    throw new RangeError('k must be an integer between 1 and nums.length');
  }
  const heap = new MinHeap((a, b) =&gt; a - b);
  for (const x of nums) {
    heap.push(x);
    if (heap.size &gt; k) heap.pop();
  }
  return heap.peek();
}

export function kClosestStations(points, k) {
  if (k &lt;= 0 || points.length === 0) return [];
  const distSq = (p) =&gt; p[0] * p[0] + p[1] * p[1];
  const maxHeap = new MinHeap((a, b) =&gt; distSq(b) - distSq(a));
  for (const p of points) {
    maxHeap.push(p);
    if (maxHeap.size &gt; k) maxHeap.pop();
  }
  const res = [];
  while (maxHeap.size &gt; 0) res.push(maxHeap.pop());
  return res;
}

export function mergeKLogs(sortedLists) {
  const heap = new MinHeap((a, b) =&gt; {
    if (a.entry.ts !== b.entry.ts) return a.entry.ts &lt; b.entry.ts ? -1 : 1;
    return a.listIdx - b.listIdx;
  });
  for (let i = 0; i &lt; sortedLists.length; i++) {
    if (sortedLists[i].length &gt; 0) {
      heap.push({ entry: sortedLists[i][0], listIdx: i, itemIdx: 0 });
    }
  }
  const merged = [];
  while (heap.size &gt; 0) {
    const cur = heap.pop();
    merged.push(cur.entry);
    const nextIdx = cur.itemIdx + 1;
    if (nextIdx &lt; sortedLists[cur.listIdx].length) {
      heap.push({
        entry: sortedLists[cur.listIdx][nextIdx],
        listIdx: cur.listIdx,
        itemIdx: nextIdx,
      });
    }
  }
  return merged;
}

export function furthestLabUpgrade(heights, credits, vouchers) {
  if (heights.length &lt;= 1) return 0;
  const climbs = new MinHeap((a, b) =&gt; a - b);
  let rem = credits;
  for (let i = 0; i &lt; heights.length - 1; i++) {
    const diff = heights[i + 1] - heights[i];
    if (diff &lt;= 0) continue;
    climbs.push(diff);
    if (climbs.size &gt; vouchers) {
      rem -= climbs.pop();
      if (rem &lt; 0) return i;
    }
  }
  return heights.length - 1;
}

// --- Task 2: Two Heaps — Live Median, Lazy-Deletion Window &amp; IPO (Lesson 6.2) ---

export class MedianTracker {
  constructor() {
    this.lo = new MinHeap((a, b) =&gt; b - a);
    this.hi = new MinHeap((a, b) =&gt; a - b);
  }

  addNum(x) {
    if (typeof x !== 'number' || !Number.isFinite(x)) {
      throw new RangeError('addNum requires a finite number');
    }
    if (this.lo.size === 0 || x &lt;= this.lo.peek()) {
      this.lo.push(x);
    } else {
      this.hi.push(x);
    }
    if (this.lo.size &gt; this.hi.size + 1) {
      this.hi.push(this.lo.pop());
    } else if (this.lo.size &lt; this.hi.size) {
      this.lo.push(this.hi.pop());
    }
  }

  findMedian() {
    if (this.lo.size === 0) return null;
    if (this.lo.size &gt; this.hi.size) return this.lo.peek();
    return this.lo.peek() / 2 + this.hi.peek() / 2;
  }
}

export function slidingWindowMedian(nums, k) {
  if (k &lt;= 0 || k &gt; nums.length) return [];
  const lo = new MinHeap((a, b) =&gt; b - a);
  const hi = new MinHeap((a, b) =&gt; a - b);
  const delayed = new Map();
  let loSize = 0;
  let hiSize = 0;

  function prune(heap) {
    while (heap.size &gt; 0) {
      const top = heap.peek();
      const cnt = delayed.get(top) || 0;
      if (cnt === 0) break;
      heap.pop();
      if (cnt === 1) delayed.delete(top);
      else delayed.set(top, cnt - 1);
    }
  }

  function balance() {
    if (loSize &gt; hiSize + 1) {
      hi.push(lo.pop());
      loSize--;
      hiSize++;
      prune(lo);
    } else if (loSize &lt; hiSize) {
      lo.push(hi.pop());
      loSize++;
      hiSize--;
      prune(hi);
    }
  }

  function add(x) {
    if (loSize === 0 || x &lt;= lo.peek()) {
      lo.push(x);
      loSize++;
    } else {
      hi.push(x);
      hiSize++;
    }
    balance();
  }

  function remove(x) {
    delayed.set(x, (delayed.get(x) || 0) + 1);
    if (x &lt;= lo.peek()) {
      loSize--;
      if (x === lo.peek()) prune(lo);
    } else {
      hiSize--;
      if (hi.size &gt; 0 &amp;&amp; x === hi.peek()) prune(hi);
    }
    balance();
  }

  function median() {
    prune(lo);
    prune(hi);
    return k % 2 === 1 ? lo.peek() : lo.peek() / 2 + hi.peek() / 2;
  }

  for (let i = 0; i &lt; k; i++) add(nums[i]);
  const res = [median()];
  for (let i = k; i &lt; nums.length; i++) {
    add(nums[i]);
    remove(nums[i - k]);
    res.push(median());
  }
  return res;
}

export function maximizeGrantCapital(k, initialBudget, profits, capitals) {
  const locked = new MinHeap((i, j) =&gt; capitals[i] - capitals[j]);
  const open = new MinHeap((i, j) =&gt; profits[j] - profits[i]);
  for (let i = 0; i &lt; profits.length; i++) {
    locked.push(i);
  }
  let budget = initialBudget;
  for (let step = 0; step &lt; k; step++) {
    while (locked.size &gt; 0 &amp;&amp; capitals[locked.peek()] &lt;= budget) {
      open.push(locked.pop());
    }
    if (open.size === 0) break;
    budget += profits[open.pop()];
  }
  return budget;
}

// --- Task 3: Intervals — Overlap, O(n) Insert, Greedy by End &amp; Covered (Lessons 6.3 &amp; 6.4) ---

export function overlaps(a, b, mode = 'half-open') {
  if (mode !== 'half-open' &amp;&amp; mode !== 'closed') {
    throw new RangeError('mode must be "half-open" or "closed"');
  }
  if (a[1] &lt; a[0] || b[1] &lt; b[0]) {
    throw new RangeError('interval end must be &gt;= start');
  }
  if (mode === 'half-open') {
    return a[0] &lt; b[1] &amp;&amp; b[0] &lt; a[1];
  }
  return a[0] &lt;= b[1] &amp;&amp; b[0] &lt;= a[1];
}

export function insertMaintenanceWindow(intervals, newInterval) {
  const res = [];
  let s = newInterval[0];
  let e = newInterval[1];
  let i = 0;
  const n = intervals.length;

  while (i &lt; n &amp;&amp; intervals[i][1] &lt; s) {
    res.push([intervals[i][0], intervals[i][1]]);
    i++;
  }
  while (i &lt; n &amp;&amp; intervals[i][0] &lt;= e) {
    if (intervals[i][0] &lt; s) s = intervals[i][0];
    if (intervals[i][1] &gt; e) e = intervals[i][1];
    i++;
  }
  res.push([s, e]);
  while (i &lt; n) {
    res.push([intervals[i][0], intervals[i][1]]);
    i++;
  }
  return res;
}

export function minRemovalsToFit(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals
    .slice()
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0));
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt;= lastEnd) {
      kept++;
      lastEnd = e;
    }
  }
  return intervals.length - kept;
}

export function minPinsClosed(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals
    .slice()
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0));
  let pins = 0;
  let shotAt = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt; shotAt) {
      pins++;
      shotAt = e;
    }
  }
  return pins;
}

export function removeCoveredSlots(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals.slice().sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return a[1] &gt; b[1] ? -1 : a[1] &lt; b[1] ? 1 : 0;
  });
  let kept = 0;
  let maxEnd = -Infinity;
  for (const [, e] of sorted) {
    if (e &gt; maxEnd) {
      kept++;
      maxEnd = e;
    }
  }
  return kept;
}

// --- Task 4: Room Count (Heap + Sweep), Shuttle Diff Array, Intersections &amp; Rooms III (Lessons 6.3 &amp; 6.4) ---

export function minRoomsRequired(intervals, mode = 'half-open') {
  if (mode !== 'half-open' &amp;&amp; mode !== 'closed') {
    throw new RangeError('mode must be "half-open" or "closed"');
  }
  for (const [s, e] of intervals) {
    if (mode === 'half-open' ? e &lt;= s : e &lt; s) {
      throw new RangeError('invalid interval bounds for mode ' + mode);
    }
  }
  if (intervals.length === 0) return { heapRooms: 0, sweepRooms: 0 };

  // Method 1: sort by start + min-heap of end times
  const byStart = intervals.slice().sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0;
  });
  const endHeap = new MinHeap((a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0));
  for (const [s, e] of byStart) {
    if (endHeap.size &gt; 0) {
      const canReuse = mode === 'half-open' ? endHeap.peek() &lt;= s : endHeap.peek() &lt; s;
      if (canReuse) endHeap.pop();
    }
    endHeap.push(e);
  }
  const heapRooms = endHeap.size;

  // Method 2: sweep line (+1 at start, -1 at end)
  const events = [];
  for (const [s, e] of intervals) {
    events.push([s, 1]);
    events.push([e, -1]);
  }
  events.sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return mode === 'half-open' ? a[1] - b[1] : b[1] - a[1];
  });
  let active = 0;
  let sweepRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; sweepRooms) sweepRooms = active;
  }

  return { heapRooms, sweepRooms };
}

export function canCarryLabShuttle(trips, capacity, maxStop = 1000) {
  const diff = new Int32Array(maxStop + 1);
  for (const [passengers, from, to] of trips) {
    diff[from] += passengers;
    diff[to] -= passengers;
  }
  let load = 0;
  for (let i = 0; i &lt;= maxStop; i++) {
    load += diff[i];
    if (load &gt; capacity) return false;
  }
  return true;
}

export function intersectAvailability(slotsA, slotsB) {
  const res = [];
  let i = 0;
  let j = 0;
  while (i &lt; slotsA.length &amp;&amp; j &lt; slotsB.length) {
    const lo = Math.max(slotsA[i][0], slotsB[j][0]);
    const hi = Math.min(slotsA[i][1], slotsB[j][1]);
    if (lo &lt;= hi) res.push([lo, hi]);
    if (slotsA[i][1] &lt; slotsB[j][1]) i++;
    else j++;
  }
  return res;
}

export function mostBookedLabRoom(roomCount, bookings) {
  const sorted = bookings
    .slice()
    .sort((a, b) =&gt; (a[0] &lt; b[0] ? -1 : a[0] &gt; b[0] ? 1 : 0));
  const freeRooms = new MinHeap((a, b) =&gt; a - b);
  for (let r = 0; r &lt; roomCount; r++) freeRooms.push(r);

  const busyRooms = new MinHeap((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return a[1] - b[1];
  });

  const counts = new Array(roomCount).fill(0);
  for (const [start, end] of sorted) {
    while (busyRooms.size &gt; 0 &amp;&amp; busyRooms.peek()[0] &lt;= start) {
      freeRooms.push(busyRooms.pop()[1]);
    }
    let room;
    let finish;
    if (freeRooms.size &gt; 0) {
      room = freeRooms.pop();
      finish = end;
    } else {
      const [freeAt, rId] = busyRooms.pop();
      room = rId;
      finish = freeAt + (end - start);
    }
    counts[room]++;
    busyRooms.push([finish, room]);
  }

  let bestRoom = 0;
  for (let r = 1; r &lt; roomCount; r++) {
    if (counts[r] &gt; counts[bestRoom]) bestRoom = r;
  }
  return bestRoom;
}</code></pre>
<p><strong>2. Patched <code>incident-buggy.mjs</code> (Task 5):</strong></p>
<pre><code class="language-javascript">// LabFlow — 4 realistic Chapter 6 production incidents (Patched reference solution)
// Run tests: node --test --test-reporter=spec incident.test.mjs

class LocalHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i]; a[i] = a[p]; a[p] = tmp;
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        const tmp = a[i]; a[i] = a[best]; a[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

// --- Incident 6A (Patched): Numeric priority parsing + seq tie-breaker for FIFO ---
export function drainPriorityTicketsBuggy(tickets) {
  const heap = new LocalHeap((a, b) =&gt; (a.p !== b.p ? a.p - b.p : a.seq - b.seq));
  for (let seq = 0; seq &lt; tickets.length; seq++) {
    const t = tickets[seq];
    const p = Number(t.priority);
    if (!Number.isFinite(p)) {
      throw new RangeError('Invalid priority for ticket ' + t.id);
    }
    heap.push({ id: t.id, p, seq });
  }
  const order = [];
  while (heap.size &gt; 0) {
    order.push(heap.pop().id);
  }
  return order;
}

// --- Incident 6B (Patched): Max-heap lo + lazy-deletion prune before reading/rebalancing ---
export class RollingMedianBuggy {
  constructor(k) {
    this.k = k;
    this.window = [];
    this.head = 0;
    this.lo = new LocalHeap((a, b) =&gt; b - a);
    this.hi = new LocalHeap((a, b) =&gt; a - b);
    this.delayed = new Map();
    this.loSize = 0;
    this.hiSize = 0;
  }

  _prune(heap) {
    while (heap.size &gt; 0) {
      const top = heap.peek();
      const cnt = this.delayed.get(top) || 0;
      if (cnt === 0) break;
      heap.pop();
      if (cnt === 1) this.delayed.delete(top);
      else this.delayed.set(top, cnt - 1);
    }
  }

  _rebalance() {
    if (this.loSize &gt; this.hiSize + 1) {
      this.hi.push(this.lo.pop());
      this.loSize--;
      this.hiSize++;
      this._prune(this.lo);
    } else if (this.loSize &lt; this.hiSize) {
      this.lo.push(this.hi.pop());
      this.loSize++;
      this.hiSize--;
      this._prune(this.hi);
    }
  }

  add(x) {
    this.window.push(x);
    if (this.loSize === 0 || x &lt;= this.lo.peek()) {
      this.lo.push(x);
      this.loSize++;
    } else {
      this.hi.push(x);
      this.hiSize++;
    }
    this._rebalance();

    if (this.window.length - this.head &gt; this.k) {
      const out = this.window[this.head++];
      this.delayed.set(out, (this.delayed.get(out) || 0) + 1);
      if (out &lt;= this.lo.peek()) {
        this.loSize--;
        if (out === this.lo.peek()) this._prune(this.lo);
      } else {
        this.hiSize--;
        if (this.hi.size &gt; 0 &amp;&amp; out === this.hi.peek()) this._prune(this.hi);
      }
      this._rebalance();
    }

    this._prune(this.lo);
    this._prune(this.hi);
    const active = this.loSize + this.hiSize;
    if (active % 2 === 1) return this.lo.peek();
    return this.lo.peek() / 2 + this.hi.peek() / 2;
  }
}

// --- Incident 6C (Patched): Greedy interval selection sorted by END time ascending ---
export function selectMaxBookingsBuggy(bookings) {
  if (bookings.length === 0) return 0;
  const sorted = bookings
    .slice()
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0));
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt;= lastEnd) {
      kept++;
      lastEnd = e;
    }
  }
  return kept;
}

// --- Incident 6D (Patched): Validate end &gt; start &amp; process -1 before +1 on timestamp ties ---
export function countConcurrentRoomsBuggy(bookings) {
  const events = [];
  for (const [s, e] of bookings) {
    if (e &lt;= s) {
      throw new RangeError('Half-open booking must satisfy end &gt; start');
    }
    events.push([s, 1]);
    events.push([e, -1]);
  }
  events.sort((a, b) =&gt; (a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : a[1] - b[1]));
  let active = 0;
  let maxRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}</code></pre>
<p><strong>3. Task 6 additions in <code>bench.mjs</code> (with <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code> enforced in <code>runDiffTests</code>):</strong></p>
<pre><code class="language-javascript">// In bench.mjs — Task 6 referee and custom edge cases
// --- Task 6A: YOUR O(n^2) brute-force referee for minRoomsRequired (half-open [s, e)) ---
function bruteMinRooms(intervals) {
  let maxRooms = 0;
  for (let i = 0; i &lt; intervals.length; i++) {
    const t = intervals[i][0];
    let active = 0;
    for (let j = 0; j &lt; intervals.length; j++) {
      if (intervals[j][0] &lt;= t &amp;&amp; t &lt; intervals[j][1]) active++;
    }
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  { label: 'chained touching slots need 1 room', intervals: [[8, 9], [9, 10], [10, 11], [11, 12]] },
  { label: 'three identical bookings need 3 rooms', intervals: [[10, 14], [10, 14], [10, 14]] },
  { label: 'nested containment inside outer slot', intervals: [[8, 20], [9, 18], [10, 15], [15, 17]] },
];
// Enforced in runDiffTests():
// assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2, 'Add at least 1 custom edge case');</code></pre>
<p><strong>4. Sample <code>NOTES.md</code> (reference standard for Tasks 5 &amp; 6 — 1–2 concise sentences per section):</strong></p>
<pre><code class="language-text">## 6A
- String priorities sorted lexicographically ('10' &lt; '2') and binary heap swaps broke FIFO among equal-priority tickets. Parsing Number(t.priority) (throwing RangeError on non-finite values) and tie-breaking by arrival seq fixes both.

## 6B
- lo was created as a min-heap instead of a max-heap, exposing the stream minimum instead of the median seam, and expired values were never pruned off heap tops. Flipping lo to (a, b) =&gt; b - a and calling _prune(heap) on eviction, rebalance, and reads restores exact medians.

## 6C
- Sorting by start time let the early long booking [8, 18] block four short bookings. Sorting by end time ascending always leaves the most remaining timeline for later bookings.

## 6D
- On timestamp ties the sweep ran +1 before -1, overcounting touching half-open slots [8, 10) &amp; [10, 12), and never rejected invalid end &lt;= start bookings whose early -1 can hide real peaks. Validating e &gt; s (RangeError) and sorting ties by a[1] - b[1] (-1 before +1) fixes both.

## Benchmark 1
- At k = 10, MinHeap(k) does O(n log 10) work in O(k) RAM and beats full sort; at k = 100,000, log k approaches log n so heap overhead narrows the gap with sort. On 8,000 equal values, 2-way Lomuto degrades to O(n^2) while 3-way partition finishes in one O(n) pass.

## Benchmark 2
- At n = 1,500, sorted+splice stays competitive with two heaps due to small V8 memmove constants. By n = 40,000, its O(n^2) shifts blow up while two heaps scales smoothly at O(n log n).

## Benchmark 3
- Scaling n by 4x (2,000 -&gt; 8,000) makes bruteMinRooms grow ~16-17x (O(n^2)), whereas heap + sweep grows only ~2.7x (O(n log n)).

## Benchmark 4
- Because shuttle stops lie in a small known integer range 0..1000, a difference array skips sorting 200,000 events and runs in O(n + maxStop). It would NOT apply to unbounded timestamps (e.g., Unix ms up to 10^12), where allocating the array would exhaust RAM.</code></pre>
<p><strong>Why each design decision matters:</strong></p>
<ul>
  <li><strong>One generic comparator <code>MinHeap</code>:</strong> switching between min-heap, max-heap, tuple heap, or index-backed IPO heap only changes the comparator — zero duplicate sift-up/sift-down code to get wrong under interview pressure.</li>
  <li><strong><code>lo.peek() / 2 + hi.peek() / 2</code> &amp; <code>Number.isFinite(x)</code>:</strong> dividing before adding prevents 32-bit overflow habits from hurting you in Java interviews (LC 480 tests <code>Integer.MAX_VALUE</code>), and rejecting <code>NaN</code>/<code>Infinity</code> stops corrupted comparisons from silently breaking heap order.</li>
  <li><strong>Explicit <code>&lt; / &gt;</code> comparators instead of <code>a - b</code> on extreme bounds:</strong> handles <code>+-2^31</code> cleanly (LC 452) and builds the exact reflex that translates to <code>Integer.compare</code> / <code>Long.compare</code> in Java.</li>
  <li><strong>Both heap and sweep in <code>minRoomsRequired</code>:</strong> keeping <code>-1</code> before <code>+1</code> (half-open) vs <code>+1</code> before <code>-1</code> (closed) handles even zero-width closed point intervals <code>[6, 6]</code> without needing <code>end + 1</code> (no overflow risk at max int).</li>
  <li><strong>Release busy rooms before assigning in <code>mostBookedLabRoom</code>:</strong> guarantees every already-free room competes purely by smallest room ID rather than by whichever happened to finish earlier.</li>
</ul>
<p><strong>Real output of all 16 unit tests (authoring machine macOS arm64, Node v26.8.1):</strong></p>
<div class="out">✔ Incident 6A — ticket queue drains in priority and FIFO arrival order (0.944833ms)
✔ Incident 6B — rolling median tracks exact sliding-window medians (0.170625ms)
✔ Incident 6C — single-room scheduler keeps maximum non-overlapping bookings (0.113208ms)
✔ Incident 6D — concurrent room counter handles back-to-back and invalid bookings (0.202875ms)
✔ T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop (1.421458ms)
✔ T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k) (0.3465ms)
✔ T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap) (0.158583ms)
✔ T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs (0.15ms)
✔ T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints (0.197667ms)
✔ T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit (0.088167ms)
✔ T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals (0.095041ms)
✔ T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input (0.13575ms)
✔ T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288) (0.155917ms)
✔ T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes (0.277291ms)
✔ T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers) (0.192458ms)
✔ T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms) (0.141125ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.890208</div>
<p><strong>Real output of 200 differential trials &amp; 4 benchmarks (authoring machine macOS arm64, Node v26.8.1):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Top-K — Sort vs MinHeap(k) vs Quickselect 3-Way (Lesson 6.1) ---
n=200000 k=    10 | ans=999934 | sort=36.98 ms | heap(k)=12.54 ms | qselect3=2.49 ms
n=200000 k=100000 | ans=500393 | sort=38.02 ms | heap(k)=32.91 ms | qselect3=3.79 ms
all-equal n=8000 | lomuto-2way=16.87 ms | three-way=0.07 ms

--- Benchmark 2: Live Median After Every Add (Lesson 6.2) ---
n= 1500 | copy+sort=113.26 ms | sorted+splice=0.65 ms | two-heaps=0.68 ms
n= 3000 | copy+sort=508.18 ms | sorted+splice=0.53 ms | two-heaps=0.59 ms
n=40000 | copy+sort=(skipped O(n^2 log n)) | sorted+splice=86.42 ms | two-heaps=13.13 ms

--- Benchmark 3: Min Rooms — Brute O(n^2) vs Heap &amp; Sweep O(n log n) (Lesson 6.3) ---
n=2000 | rooms=70 | brute O(n^2)=14.50 ms | heap+sweep=2.97 ms
n=8000 | rooms=240 | brute O(n^2)=248.82 ms | heap+sweep=8.04 ms

--- Benchmark 4: Shuttle Capacity (100,000 trips, stops 0..1000) — Sort Sweep vs Diff Array (Lesson 6.3) ---
n=100000 | ok=true | sort-sweep=61.56 ms | diff-array=7.40 ms</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want mid/hard interview depth? Tackle these three extensions (each connects directly to Chapter 6 Hard problems or real backend defenses):</p>
<ol>
  <li><strong>Smallest Range Covering Elements from K Lists (Lesson 6.4 — LC 632, Hard):</strong> Write <code>smallestCoveringRange(lists)</code> given <code>k</code> non-empty sorted arrays of integers. Push the first element of each list into a <code>MinHeap</code> while tracking the running <code>currentMax</code>. Repeatedly pop the minimum <code>[val, listIdx, itemIdx]</code>, update the best range <code>[bestLo, bestHi]</code> (shorter width wins, tie-break by smaller <code>bestLo</code>), and push the next element of <code>listIdx</code> (updating <code>currentMax</code>). Stop as soon as one list runs out. <strong>Done when:</strong> <code>[[1,9,17],[4,10,22],[6,11,20]]</code> returns <code>[9, 11]</code>, <code>[[5,5],[5,5]]</code> returns <code>[5, 5]</code>, and 50 random test cases match an O(N^2) brute-force checker.</li>
  <li><strong>Earliest Deadline First Event Scheduler (Lesson 6.4 — LC 1353, Medium):</strong> Write <code>maxEventsAttended(events)</code> where each event spans closed days <code>[startDay, endDay]</code> and you can attend at most one event per day. Sort by <code>startDay</code>; advance <code>day</code> (jumping directly to the next event's <code>startDay</code> whenever the heap is empty so sparse days like <code>[1000000000, 1000000000]</code> stay O(n log n)!), push end days of events opening today, discard expired events (<code>end &lt; day</code>), and attend (pop) the event ending soonest. <strong>Done when:</strong> <code>[[1,3],[1,3],[1,3],[2,2],[4,4]]</code> returns <code>4</code>, sparse input <code>[[1,1],[1000000000,1000000000]]</code> returns <code>2</code>, and running a check script on that sparse input via <code>child_process.spawnSync(process.execPath, [file], { timeout: 3000 })</code> exits cleanly without being killed (<code>status === 0</code>, <code>error === undefined</code> — note that <code>node:test</code>'s own <code>{ timeout }</code> option cannot interrupt a synchronous JS loop; or run with <code>node -e</code> and press Ctrl+C if it stalls past a few seconds).</li>
  <li><strong>Anti-Starvation Priority Queue with Aging &amp; Bounded Capacity (Lesson 6.1 — Production Security):</strong> Build <code>BoundedAgingQueue(maxSize, ageStepMs, now = Date.now)</code> for LabFlow background jobs, accepting an injectable clock <code>now()</code> so tests stay deterministic. Reject pushes when full with an error carrying <code>err.code = 'QUEUE_FULL'</code> (mirroring <code>'day-hang'</code> in <code>cuongthai.com</code>'s <code>hangDoi.ts</code>), and ignore any client-supplied priority field by mapping server-side roles (<code>'robot' -&gt; 1</code>, <code>'user' -&gt; 2</code>, <code>'background' -&gt; 3</code> — intentionally renamed to English from <code>'robot' / 'nguoi' / 'nen'</code> in <code>hangDoi.ts</code>). <em>Key heap design trap:</em> if you store a time-varying effective priority like <code>base - (now() - enqueuedAtMs) / ageStepMs</code>, every item's key drifts as time advances and breaks heap order unless you rebuild the heap! Multiply by <code>ageStepMs</code> and drop the shared <code>-now()</code> term to get a <strong>fixed, time-invariant heap key</strong>: <code>key = base * ageStepMs + enqueuedAtMs</code> (breaking ties by monotonic <code>seq</code>). Smaller <code>key</code> wins — a <code>'background'</code> job (<code>base = 3</code>) enqueued at <code>t = 0</code> has <code>key = 3 * ageStepMs</code>, so once a <code>'user'</code> job (<code>base = 2</code>) arrives after <code>t &gt; ageStepMs</code> (<code>key &gt; 3 * ageStepMs</code>), the older background job naturally rises ahead without mutating any heap keys. <strong>Done when:</strong> pushing beyond <code>maxSize</code> throws <code>QUEUE_FULL</code>, and a <code>node:test</code> suite with an injected fake clock (<code>let t = 0; () =&gt; t</code>) deterministically verifies that a <code>'background'</code> job enqueued at <code>t = 0</code> overtakes a <code>'user'</code> job enqueued at <code>t = ageStepMs + 1</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js and Java production services, Chapter 6 structures sit right underneath everyday infrastructure: Node.js stores every <code>setTimeout</code> inside an internal binary heap (<code>PriorityQueue</code> with position tracking so <code>clearTimeout</code> removes from the middle in O(log n)); event simulators like <code>cuongthai.com</code>'s <code>queueing.ts</code> use a heap with a <code>seq</code> tie-breaker for deterministic FIFO; batch metrics like <code>flowMetrics.ts</code> deliberately pick plain sorting for static P50/P85/P95 reports instead of over-engineering two heaps; and real booking backends validate <code>end &gt; start</code> at the API boundary (like <code>governance.ts</code>) while enforcing no-overlap atomically in <a href="/courses/postgresql">PostgreSQL</a> via <code>tstzrange</code> + <code>EXCLUDE USING gist</code> so concurrent requests cannot race.</p>
<p><strong>Common interview questions &amp; concise model answers:</strong></p>
<ul>
  <li><strong>Q1: "Why use a min-heap of size <code>k</code> to find the <code>k</code> largest elements — and when is quickselect or plain sorting better?"</strong><br><em>Model answer:</em> "A min-heap of size <code>k</code> keeps the smallest of the top <code>k</code> on top as a gatekeeper, giving O(n log k) time and O(k) memory — and crucially it works on an unbounded stream. Quickselect achieves O(n) average time with 3-way partition and a random pivot, but it needs the whole array in memory and mutates it. When <code>k</code> is close to <code>n/2</code> on an in-memory static array, plain sort (especially Java's unboxed <code>Arrays.sort(int[])</code>) can even beat a boxed <code>PriorityQueue</code>."</li>
  <li><strong>Q2: "How do you compute a live median on a stream, and what changes if 99% of values lie in <code>[0, 100]</code> or if there are billions of events across servers?"</strong><br><em>Model answer:</em> "For unbounded integers in memory, a max-heap <code>lo</code> and min-heap <code>hi</code> keep <code>lo &lt;= hi</code> and <code>lo.size === hi.size</code> or <code>hi.size + 1</code>, giving O(log n) add and O(1) median. If 99% lie in <code>[0, 100]</code>, a 101-bucket count array plus two outlier counters (or tiny outlier heaps) answers in O(1). Across billions of distributed requests, exact median does not fit in RAM, so production telemetry uses bounded-memory sketches like Prometheus histograms or t-digest."</li>
  <li><strong>Q3: "Your Meeting Rooms II algorithm works in memory. In a real lab booking service, is checking overlap in Node.js before <code>INSERT</code> enough to prevent double booking?"</strong><br><em>Model answer:</em> "No — check-then-insert in Node.js has a race condition: two concurrent requests both see the slot free and both insert. In production I validate <code>end &gt; start</code> and maximum duration at the API layer, then enforce non-overlap inside PostgreSQL using a half-open <code>tstzrange</code> column with an <code>EXCLUDE USING gist (room_id WITH =, during WITH &amp;&amp;)</code> constraint."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Binary heap</span><span class="v">Complete binary tree stored in a flat array with parent at <code>(i - 1) &gt;&gt; 1</code> and children at <code>2i + 1</code>, <code>2i + 2</code>; O(1) peek, O(log n) push/pop.</span></div>
<div class="kv"><span class="k">Gatekeeper heap (size k)</span><span class="v">Opposite-polarity heap capped at size <code>k</code> whose top is the weakest candidate to evict; O(n log k) time and O(k) memory.</span></div>
<div class="kv"><span class="k">Heap instability &amp; sequence tie-breaker</span><span class="v">Heap swaps reorder equal-priority items; attaching a monotonic <code>seq</code> preserves FIFO order.</span></div>
<div class="kv"><span class="k">Two heaps (streaming median)</span><span class="v">Max-heap <code>lo</code> for the lower half and min-heap <code>hi</code> for the upper half keeping the median at the two tops.</span></div>
<div class="kv"><span class="k">Lazy deletion</span><span class="v">Mark removed items dead in a map and only pop them when they surface at a heap top via <code>prune()</code>.</span></div>
<div class="kv"><span class="k">Half-open [s, e) vs closed [s, e]</span><span class="v">Whether touching endpoints count as overlap — determines <code>&lt;</code> vs <code>&lt;=</code> and sweep tie-break order.</span></div>
<div class="kv"><span class="k">Greedy by earliest end</span><span class="v">Sorting by end time ascending maximizes non-overlapping intervals because finishing earliest leaves the most room.</span></div>
<div class="kv"><span class="k">Sweep line &amp; difference array</span><span class="v">Convert intervals to +1/-1 events; sort events for arbitrary coordinates, or index an array in O(n + M) when coordinates are small.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Memorize the 25-line comparator <code>MinHeap</code> for JS/TS interviews; always swap with the smaller child on sift-down, parse numeric priorities at the boundary, and add a <code>seq</code> tie-breaker whenever FIFO order matters.</li>
  <li>Pick top-k tools by workload: min-heap size <code>k</code> for small <code>k</code> or streams (O(n log k), O(k) RAM), 3-way random-pivot quickselect for in-memory O(n) average, and plain sort when data is static and small.</li>
  <li>Pair a max-heap <code>lo</code> and min-heap <code>hi</code> for streaming medians (O(log n) add, O(1) read), add <code>delayed</code> map + <code>prune()</code> for sliding windows, and use two-role heaps when items unlock dynamically (IPO, Meeting Rooms III).</li>
  <li>Decide half-open <code>[s, e)</code> vs closed <code>[s, e]</code> first, reject invalid <code>end &lt; start</code> payloads, sort by start for merge/cover (with end descending for cover) and by end for greedy selection, and use a difference array instead of sorting when coordinates fit a small range.</li>
  <li>Verify tricky lazy-deletion and greedy interval logic with seeded differential tests against a brute-force referee — and enforce real booking non-overlap in the database, not only in Node.js memory.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test) Documentation</span><span class="lc-sub">Official reference for the built-in test runner, --test-name-pattern filtering, and spec reporter used throughout this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript (Array.prototype.sort, Map &amp; Int32Array)</span><span class="lc-sub">Reference for stable sorting comparators, Map lookup semantics for lazy deletion, and typed arrays for difference-array sweeps.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab thực hành 6 · Heap và Khoảng</span>
<h2>Xây dựng và gỡ lỗi Bộ lập lịch ưu tiên, đo độ trễ trực tiếp &amp; phân bổ phòng LabFlow</h2>
<p class="lead">Rất nhiều bài toán backend và phỏng vấn không cần sắp xếp toàn bộ dữ liệu — chúng chỉ hỏi liên tục phần tử tốt nhất ngay lúc này, trung vị của luồng đang chảy, hay đỉnh chồng lấn giữa các khung giờ. Thế nhưng một comparator nói dối, một cái heap không ổn định, một bước quên <code>prune()</code> khi xoá lười, hay chỉ một dấu <code>&lt;</code> nhầm thành <code>&lt;=</code> ở khoảng chạm mép đủ làm hỏng âm thầm cả bài phỏng vấn lẫn hệ thống đặt phòng thật. Trong bài lab này, bạn sẽ tự tay cài đặt 17 hàm và lớp Chương 6 về heap, hai heap và khoảng cho LabFlow, bắt lỗi và vá 4 sự cố thật, đồng thời chứng minh lựa chọn kỹ thuật bằng 200 ca kiểm thử đối chiếu và 4 phép đo hiệu năng thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sang tuần 6 của đồ án <strong>LabFlow</strong> (backend Node.js môn SWP391 tại FPTU để đặt phòng lab, mượn thiết bị và giám sát độ trễ dịch vụ), nhóm bạn phải hoàn thiện bộ lập lịch ưu tiên, đo độ trễ trực tiếp và điều phối phòng. Toàn bộ yêu cầu bám sát những mảnh ghép thật đang chạy trên <code>cuongthai.com</code> — hàng đợi hẹn giờ nhị phân bên trong Node.js, heap sự kiện rời rạc có tiêu chí phụ số thứ tự <code>seq</code> trong <code>queueing.ts</code>, hàng đợi request AI giới hạn kích thước trong <code>hangDoi.ts</code> (nơi mảng thường lại thắng heap), báo cáo phân vị P50/P85/P95 theo lô trong <code>flowMetrics.ts</code>, truy vấn chồng lấn lịch trong <code>calendar.service.ts</code>, hàm chặn khoảng sai trong <code>governance.ts</code>, và ràng buộc loại trừ <code>tstzrange</code> của PostgreSQL — đồng thời phủ đúng các mẫu đề Heap và Khoảng hay ra nhất trong vòng <strong>Online Assessment (OA — bài thi lập trình trực tuyến)</strong> và phỏng vấn thực tập <strong>OJT (On-the-Job Training — thực tập tại doanh nghiệp)</strong> / backend. <em>(Ký hiệu dạng <code>LC 215</code> trong bài là đề số 215 trên LeetCode.)</em></p>
<p>Thời lượng dự kiến: <strong>3–4 giờ</strong>, chia gọn thành <strong>3 buổi</strong>: <strong>Buổi 1</strong> làm Nhiệm vụ 1–2 (~80–90 phút), <strong>Buổi 2</strong> làm Nhiệm vụ 3–4 (~75–85 phút, tới khi <code>lab6.test.mjs</code> xanh 12/12), và <strong>Buổi 3</strong> làm Nhiệm vụ 5–6 (~55–65 phút). Mỗi nhiệm vụ luyện trực tiếp một bài nền của Chương 6: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">6.1 Heap và hàng đợi ưu tiên: top-k, gộp k danh sách, tự viết heap</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-2-trung-vi">6.2 Hai heap: trung vị động</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">6.3 Bài toán khoảng: gộp, chèn, xếp lịch, đếm số phòng</a>, và các đề tổng hợp ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">6.4 Bộ luyện 6</a>. (Chính lớp <code>MinHeap</code> bạn tự viết hôm nay sẽ dùng lại ngay ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">Chương 7 — thuật toán Dijkstra</a> tìm đường ngắn nhất.)</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · Heap &amp; Top-K (~40–45 phút)</span><span class="lz-v">Tự viết lớp <code>MinHeap</code> 25 dòng nhận comparator, cài top-k người gác cửa (<code>kthLargest</code> LC 215, <code>kClosestStations</code> LC 973), gộp k luồng nhật ký O(N log k) (<code>mergeKLogs</code> LC 23) và heap "hối tiếc" (<code>furthestLabUpgrade</code> LC 1642 — Bài 6.1 &amp; 6.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Hai Heap (~40–45 phút)</span><span class="lz-v">Ghép max-heap <code>lo</code> với min-heap <code>hi</code> để đọc trung vị động O(1) (<code>MedianTracker</code> LC 295), thêm xoá lười (lazy deletion) + <code>prune()</code> cho <code>slidingWindowMedian</code> (LC 480) và dùng hai heap hai vai (khoá vs mở) cho <code>maximizeGrantCapital</code> (LC 502 IPO — Bài 6.2).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · Lõi Khoảng (~35–40 phút)</span><span class="lz-v">Phân biệt nửa mở <code>[s, e)</code> với đóng <code>[s, e]</code> trong <code>overlaps</code>, chèn một lượt O(n) không sắp xếp (<code>insertMaintenanceWindow</code> LC 57), tham lam theo điểm cuối cho <code>minRemovalsToFit</code> (LC 435) và <code>minPinsClosed</code> (LC 452, an toàn tại +-2^31), và sắp đầu tăng + cuối giảm cho <code>removeCoveredSlots</code> (LC 1288 — Bài 6.3 &amp; 6.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · Phòng &amp; Quét (~40–45 phút)</span><span class="lz-v">Đếm số phòng tối thiểu bằng CẢ HAI cách: min-heap giờ kết thúc VÀ đường quét +1/-1 (<code>minRoomsRequired</code> — Meeting Rooms II / LC 2406), bỏ sắp xếp bằng mảng hiệu (<code>canCarryLabShuttle</code> LC 1094), giao lịch hai con trỏ (<code>intersectAvailability</code> LC 986) và phối hợp hai heap phòng trống/bận trong <code>mostBookedLabRoom</code> (LC 2402 — Bài 6.3 &amp; 6.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố (~30–35 phút)</span><span class="lz-v">Tái hiện, tự chẩn đoán từ diff lỗi và vá 4 sự cố Chương 6 kinh điển trong <code>incident-buggy.mjs</code> — hàng đợi phiếu lệch thứ tự, trung vị cửa sổ trượt sai, lịch một phòng chọn thiếu lượt, và bộ đếm phòng đồng thời đếm sai — rồi ghi nguyên nhân gốc vào <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; Đo (~25–30 phút)</span><span class="lz-v">Tự viết trọng tài vét cạn O(n^2) <code>bruteMinRooms</code> cùng ca biên trong <code>bench.mjs</code>, vượt qua 200 ca đối chiếu có seed, chạy 4 phép đo hiệu năng thật và hoàn thành mục benchmark trong <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những chỗ dễ rối nhất:</strong> hãy hình dung <em>hàng đợi ưu tiên / binary heap (đống nhị phân)</em> như phòng cấp cứu phân loại bệnh nhân (triage) — không ai đi xếp hàng lại toàn bộ phòng chờ mỗi khi có ca mới, điều dưỡng chỉ cần biết ai nặng nhất ngay lúc này; hình dung <em>hai heap tính trung vị động</em> như chia đôi lớp theo chiều cao thành nhóm thấp (<code>lo</code>) và nhóm cao (<code>hi</code>), trong đó ta chỉ cần để mắt tới người cao nhất nhóm thấp và người thấp nhất nhóm cao đứng ngay đường nối giữa; và hình dung <em>khoảng nửa mở so với khoảng đóng</em> như đặt phòng lab 401 khung <code>[9, 11)</code> và <code>[11, 13)</code> (không trùng: nhóm A ra lúc 11 giờ, nhóm B vào lúc 11 giờ) khác hẳn bắn bóng bay <code>[1, 2]</code> và <code>[2, 3]</code> (một mũi tên tại <code>x = 2</code> xuyên thủng cả hai quả).</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi tự viết được lớp <code>MinHeap</code> nhận comparator từ trí nhớ bằng JavaScript/TypeScript, chọn đúng chiều heap "người gác cửa" cho top-k (min-heap cho k lớn nhất, max-heap cho k gần nhất), và gộp k luồng đã sắp trong O(N log k) không làm biến đổi đầu vào.</li>
  <li>Tôi giữ vững được hai bất biến của hai heap trung vị động (<code>lo &lt;= hi</code> và <code>lo.size === hi.size</code> hoặc <code>hi.size + 1</code>), cài được kỹ thuật xoá lười (lazy deletion) kèm <code>prune()</code> cho cửa sổ trượt, và chặn số không hữu hạn ngay tại biên API.</li>
  <li>Tôi luôn quyết định rõ nửa mở <code>[s, e)</code> hay đóng <code>[s, e]</code> trước khi viết phép so sánh, chọn đúng khoá sắp xếp (điểm đầu khi gộp, điểm cuối khi chọn nhiều nhất, đầu tăng + cuối giảm khi khử khoảng bị phủ), và tránh bẫy tràn số comparator hay khoảng đảo ngược.</li>
  <li>Tôi giải được bài đếm số phòng đồng thời theo cả hai cách (min-heap giờ kết thúc và đường quét +1/-1), thay sắp xếp bằng mảng hiệu (difference array) khi miền toạ độ nhỏ, và bảo vệ được lựa chọn thuật toán bằng số đo thực tế.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả bài lab</strong> (Buổi 1: Nhiệm vụ 1–2; Buổi 2: Nhiệm vụ 3–4 tới khi <code>lab6.test.mjs</code> xanh 12/12; Buổi 3: Nhiệm vụ 5–6):</p><ul><li><code>node --test --test-reporter=spec lab6.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, được ép trực tiếp bởi <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>: 1 ca sẵn có cộng ít nhất 1 ca biên do bạn tự thêm), in đủ 4 khối đo hiệu năng và thoát với mã 0.</li><li>Bạn đã điền đủ tệp khung <code>khoi-dau/NOTES.md</code> gồm: (1) 1–2 câu giải thích nguyên nhân gốc và cách vá cho từng sự cố ở Nhiệm vụ 5 (<code>## 6A</code>–<code>## 6D</code>), (2) <code>## Benchmark 1</code> (vì sao lợi thế heap thu hẹp khi <code>k</code> tăng từ <code>10</code> lên <code>100.000</code> và vì sao phân hoạch 3 phần đè bẹp Lomuto 2 phần trên mảng toàn số bằng nhau), (3) <code>## Benchmark 2</code> (vì sao <code>sorted+splice</code> nhanh ngang hai heap ở <code>n = 1.500</code> nhưng thua đậm ở <code>n = 40.000</code>), (4) <code>## Benchmark 3</code> (tỉ lệ tăng trưởng khi <code>n</code> tăng 4 lần của vét cạn O(n^2) so với heap+quét O(n log n)), và (5) <code>## Benchmark 4</code> (vì sao mảng hiệu thắng quét có sắp xếp trên 100.000 chuyến xe và khi nào KHÔNG dùng được mảng hiệu).</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ cùng một POSIX shell — Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows — không cần cài gói ngoài, không <code>npm install</code>, không cần mạng. Mọi tệp khởi đầu dùng ES module gốc (<code>.mjs</code>) và bộ kiểm thử tích hợp <code>node:test</code>. Nếu bạn muốn viết lại bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> (chỉ cú pháp kiểu xoá được); bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu chỉ trong một bước (dùng POSIX shell):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell không hỗ trợ cú pháp heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 không hỗ trợ <code>mkdir -p</code> — rồi chạy khối lệnh duy nhất bên dưới trong một thư mục làm việc trống để tạo thư mục <code>khoi-dau/</code> chứa đầy đủ 6 tệp khởi đầu (kèm khung <code>NOTES.md</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab6.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 6: Heaps &amp; Intervals)
// Run tests: node --test --test-reporter=spec lab6.test.mjs

// --- Task 1: Binary Heap, Top-K, Merge K Streams &amp; Regret Heap (Lessons 6.1 &amp; 6.4) ---

export class MinHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }

  get size() {
    return this.a.length;
  }

  peek() {
    return this.a[0];
  }

  push(val) {
    // TODO: append val to this.a, then sift up using parent = (i - 1) &gt;&gt; 1
    // Stop when i === 0 or this.cmp(this.a[i], this.a[p]) &gt;= 0
    throw new Error('TODO: implement MinHeap.push');
  }

  pop() {
    // TODO: return undefined if empty; save top = this.a[0];
    // move last = this.a.pop() to index 0 (if non-empty) and sift down:
    // compare left = 2*i + 1 and right = 2*i + 2, swap with the smaller child
    throw new Error('TODO: implement MinHeap.pop');
  }
}

export function kthLargest(nums, k) {
  // TODO: return the k-th largest value (1-indexed, duplicates count separately) (LC 215)
  // Keep a min-heap of size at most k (gatekeeper pattern): O(n log k) time, O(k) space
  // Throw RangeError if k &lt; 1 or k &gt; nums.length
  throw new Error('TODO: implement kthLargest');
}

export function kClosestStations(points, k) {
  // TODO: return the k points closest to origin (0, 0) using squared distance x*x + y*y (LC 973)
  // Keep a MAX-heap of size at most k so the farthest candidate sits on top and gets evicted
  // Return an array of [x, y] pairs (any order; tests sort by squared distance)
  throw new Error('TODO: implement kClosestStations');
}

export function mergeKLogs(sortedLists) {
  // TODO: merge k arrays of log entries { ts, source, msg } already sorted by ts ascending (LC 23)
  // Hold at most one active entry per non-empty list in a MinHeap ordered by (ts, listIdx)
  // Do NOT mutate the input arrays. Time: O(N log k), extra space: O(k)
  throw new Error('TODO: implement mergeKLogs');
}

export function furthestLabUpgrade(heights, credits, vouchers) {
  // TODO: start at station 0 and move right; going down/flat is free, climbing d costs d credits or 1 voucher (LC 1642)
  // Use a min-heap of size at most vouchers ("regret" heap): spend vouchers on climbs,
  // and whenever heap.size &gt; vouchers pop the smallest climb and pay it with credits.
  // If credits &lt; 0, return current index i; if you reach the end, return heights.length - 1
  throw new Error('TODO: implement furthestLabUpgrade');
}

// --- Task 2: Two Heaps — Live Median, Lazy-Deletion Window &amp; IPO (Lesson 6.2) ---

export class MedianTracker {
  constructor() {
    // TODO: initialize lo (max-heap for lower half) and hi (min-heap for upper half)
    throw new Error('TODO: implement MedianTracker constructor');
  }

  addNum(x) {
    // TODO: validate Number.isFinite(x) (throw RangeError on NaN/Infinity)
    // Route: if lo is empty or x &lt;= lo.peek(), push to lo; else push to hi
    // Rebalance so lo.size === hi.size or lo.size === hi.size + 1
    throw new Error('TODO: implement MedianTracker.addNum');
  }

  findMedian() {
    // TODO: return null if empty; lo.peek() if odd total; lo.peek() / 2 + hi.peek() / 2 if even
    throw new Error('TODO: implement MedianTracker.findMedian');
  }
}

export function slidingWindowMedian(nums, k) {
  // TODO: return the median of every contiguous window of length k (LC 480)
  // Use two heaps (lo max-heap, hi min-heap) + lazy deletion Map (delayed counts),
  // live counters loSize &amp; hiSize, prune() helper, and balance() helper.
  // Use lo.peek() / 2 + hi.peek() / 2 for even k. Return [] if k &lt;= 0 or k &gt; nums.length
  throw new Error('TODO: implement slidingWindowMedian');
}

export function maximizeGrantCapital(k, initialBudget, profits, capitals) {
  // TODO: pick at most k projects to maximize final budget (LC 502 IPO)
  // locked: min-heap of project indices sorted by capitals[i]
  // open: max-heap of unlocked project indices sorted by profits[i]
  // Each round, unlock all projects with capitals[i] &lt;= budget; if open is empty, break early
  throw new Error('TODO: implement maximizeGrantCapital');
}

// --- Task 3: Intervals — Overlap, O(n) Insert, Greedy by End &amp; Covered (Lessons 6.3 &amp; 6.4) ---

export function overlaps(a, b, mode = 'half-open') {
  // TODO: validate a[1] &gt;= a[0] and b[1] &gt;= b[0] (throw RangeError on reversed intervals)
  // 'half-open' [s, e): a[0] &lt; b[1] &amp;&amp; b[0] &lt; a[1]
  // 'closed'    [s, e]: a[0] &lt;= b[1] &amp;&amp; b[0] &lt;= a[1]
  // Throw RangeError on unknown mode
  throw new Error('TODO: implement overlaps');
}

export function insertMaintenanceWindow(intervals, newInterval) {
  // TODO: intervals is already sorted and non-overlapping; insert newInterval and merge touching/overlapping (LC 57)
  // Must run in ONE O(n) pass with 3 phases (before, merge, after) without calling sort()
  // Do NOT mutate input intervals or newInterval
  throw new Error('TODO: implement insertMaintenanceWindow');
}

export function minRemovalsToFit(intervals) {
  // TODO: minimum number of half-open intervals [s, e) to remove so the rest do not overlap (LC 435)
  // Touching edges like [9, 11] and [11, 13] do NOT overlap -&gt; keep both
  // Sort a copy by end ascending (safe comparator), greedily keep when start &gt;= lastEnd
  throw new Error('TODO: implement minRemovalsToFit');
}

export function minPinsClosed(intervals) {
  // TODO: minimum pins/arrows to pierce every closed interval [s, e] (LC 452)
  // Touching edges like [1, 2] and [2, 3] share one pin at x = 2
  // Sort a copy by end ascending (safe comparator, handles +-2^31); start shotAt = -Infinity
  throw new Error('TODO: implement minPinsClosed');
}

export function removeCoveredSlots(intervals) {
  // TODO: remove any interval [a, b] covered by another [c, d] (c &lt;= a &amp;&amp; b &lt;= d); return remaining count (LC 1288)
  // Sort a copy by start ascending, tie-break by end DESCENDING so wider interval comes first
  throw new Error('TODO: implement removeCoveredSlots');
}

// --- Task 4: Room Count (Heap + Sweep), Shuttle Diff Array, Intersections &amp; Rooms III (Lessons 6.3 &amp; 6.4) ---

export function minRoomsRequired(intervals, mode = 'half-open') {
  // TODO: return { heapRooms, sweepRooms } using BOTH methods:
  // 1) heapRooms: sort copy by start ascending; MinHeap of room end times
  //    half-open reuses room if heap.peek() &lt;= start; closed reuses only if heap.peek() &lt; start
  // 2) sweepRooms: build events [time, delta] (+1 at start, -1 at end)
  //    half-open tie-breaks -1 BEFORE +1; closed tie-breaks +1 BEFORE -1
  // Validate mode ('half-open' or 'closed') and bounds: half-open throws RangeError if e &lt;= s, closed throws if e &lt; s; empty -&gt; { heapRooms: 0, sweepRooms: 0 }
  throw new Error('TODO: implement minRoomsRequired');
}

export function canCarryLabShuttle(trips, capacity, maxStop = 1000) {
  // TODO: each trip is [passengers, from, to] (half-open: passengers alight at 'to' before new ones board) (LC 1094)
  // Use a difference array of size maxStop + 1 (NO sort!): O(n + maxStop)
  // Return true iff running load never exceeds capacity
  throw new Error('TODO: implement canCarryLabShuttle');
}

export function intersectAvailability(slotsA, slotsB) {
  // TODO: both lists are sorted &amp; disjoint closed intervals; return all non-empty intersections (LC 986)
  // Two pointers O(m + n): lo = max(a[0], b[0]), hi = min(a[1], b[1]); advance whichever ends first
  throw new Error('TODO: implement intersectAvailability');
}

export function mostBookedLabRoom(roomCount, bookings) {
  // TODO: rooms 0..roomCount-1, half-open bookings [start, end) with distinct start times (LC 2402)
  // Sort copy by start ascending. Maintain two MinHeaps:
  // - freeRooms: available room ids (smallest id on top)
  // - busyRooms: [endTime, roomId] (earliest endTime, then smallest roomId)
  // Before each booking, move all busy rooms with endTime &lt;= start into freeRooms.
  // If freeRooms non-empty take smallest id; else pop earliest busy room and delay booking keeping duration.
  // Return the room id with the most bookings (tie -&gt; smallest id)
  throw new Error('TODO: implement mostBookedLabRoom');
}
EOF
cat &gt; khoi-dau/lab6.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MinHeap,
  kthLargest,
  kClosestStations,
  mergeKLogs,
  furthestLabUpgrade,
  MedianTracker,
  slidingWindowMedian,
  maximizeGrantCapital,
  overlaps,
  insertMaintenanceWindow,
  minRemovalsToFit,
  minPinsClosed,
  removeCoveredSlots,
  minRoomsRequired,
  canCarryLabShuttle,
  intersectAvailability,
  mostBookedLabRoom,
} from './lab6.mjs';

function sortPointsByDist(pts) {
  return pts
    .slice()
    .sort((a, b) =&gt; (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]) || a[0] - b[0] || a[1] - b[1]);
}

function runWithoutSort(fn) {
  const origSort = Array.prototype.sort;
  Array.prototype.sort = () =&gt; {
    throw new Error('Array.prototype.sort() is forbidden in this O(n) function');
  };
  try {
    return fn();
  } finally {
    Array.prototype.sort = origSort;
  }
}

// --- Task 1 tests ---

test('T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop', () =&gt; {
  const minH = new MinHeap();
  assert.equal(minH.pop(), undefined);
  assert.equal(minH.peek(), undefined);

  for (const x of [14, 7, 22, 3, 19, 8, 3]) minH.push(x);
  assert.equal(minH.size, 7);
  assert.equal(minH.peek(), 3);

  const asc = [];
  while (minH.size &gt; 0) asc.push(minH.pop());
  assert.deepEqual(asc, [3, 3, 7, 8, 14, 19, 22]);
  assert.equal(minH.pop(), undefined);

  const maxH = new MinHeap((a, b) =&gt; b - a);
  for (const x of [14, 7, 22, 3, 19]) maxH.push(x);
  assert.equal(maxH.pop(), 22);
  assert.equal(maxH.pop(), 19);
  assert.equal(maxH.size, 3);
});

test('T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k)', () =&gt; {
  assert.equal(kthLargest([11, 4, 18, 7, 2, 15, 6], 3), 11);
  assert.equal(kthLargest([8, 8, 2, 8, 5], 2), 8);
  assert.equal(kthLargest([-5, -1, -9, -3], 1), -1);
  assert.throws(() =&gt; kthLargest([1, 2], 3), RangeError);
  assert.throws(() =&gt; kthLargest([1, 2], 0), RangeError);

  const stations = [[3, 3], [5, -1], [-2, 4], [1, -2], [0, 3]];
  assert.deepEqual(
    sortPointsByDist(kClosestStations(stations, 2)),
    sortPointsByDist([[1, -2], [0, 3]])
  );
  assert.deepEqual(kClosestStations([[2, 2]], 1), [[2, 2]]);
  assert.deepEqual(kClosestStations([], 0), []);
});

test('T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap)', () =&gt; {
  const listA = [{ ts: 10, source: 'nginx', msg: 'a1' }, { ts: 40, source: 'nginx', msg: 'a2' }];
  const listB = [];
  const listC = [{ ts: 5, source: 'api', msg: 'c1' }, { ts: 10, source: 'api', msg: 'c2' }, { ts: 50, source: 'api', msg: 'c3' }];
  const listD = [{ ts: 25, source: 'pg', msg: 'd1' }];

  const merged = mergeKLogs([listA, listB, listC, listD]);
  assert.deepEqual(
    merged.map((e) =&gt; e.msg),
    ['c1', 'a1', 'c2', 'd1', 'a2', 'c3']
  );
  // Input lists remain untouched
  assert.equal(listA.length, 2);
  assert.equal(listC.length, 3);
  assert.deepEqual(mergeKLogs([[], []]), []);

  // Regret heap: climbs are +5, +6, +1, +6, +5 -&gt; voucher covers +6, credits(6) cover +5 and +1 -&gt; stops at index 5
  assert.equal(furthestLabUpgrade([4, 9, 7, 13, 14, 10, 16, 21], 6, 1), 5);
  // All downhill -&gt; free to the end
  assert.equal(furthestLabUpgrade([10, 8, 8, 3, 1], 0, 0), 4);
  // Immediate climb impossible
  assert.equal(furthestLabUpgrade([2, 7, 1], 3, 0), 0);
});

// --- Task 2 tests ---

test('T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs', () =&gt; {
  const mt = new MedianTracker();
  assert.equal(mt.findMedian(), null);

  const stream = [12, 40, 5, 8, 25, 18];
  const expected = [12, 26, 12, 10, 12, 15];
  const got = stream.map((x) =&gt; {
    mt.addNum(x);
    return mt.findMedian();
  });
  assert.deepEqual(got, expected);

  const neg = new MedianTracker();
  for (const x of [-10, -10, -10, 4]) neg.addNum(x);
  assert.equal(neg.findMedian(), -10);

  assert.throws(() =&gt; mt.addNum(Number.NaN), RangeError);
  assert.throws(() =&gt; mt.addNum(Infinity), RangeError);
});

test('T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints', () =&gt; {
  assert.deepEqual(slidingWindowMedian([4, 1, 7, 1, 9, 3, 5], 3), [4, 1, 7, 3, 5]);
  assert.deepEqual(slidingWindowMedian([6, 2, 8, 4, 10], 2), [4, 5, 6, 7]);
  assert.deepEqual(slidingWindowMedian([2147483647, 2147483647, -2147483648], 2), [2147483647, -0.5]);
  assert.deepEqual(slidingWindowMedian([5, 5, 5, 5], 2), [5, 5, 5]);
  assert.deepEqual(slidingWindowMedian([1, 2], 5), []);
});

test('T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit', () =&gt; {
  // Initial 2 -&gt; unlock [0:(cap 0,+4), 1:(cap 2,+2)] -&gt; pick +4 (budget 6)
  // -&gt; unlock [2:(cap 5,+7), 3:(cap 4,+3)] -&gt; pick +7 (budget 13) -&gt; pick +3 (budget 16)
  assert.equal(maximizeGrantCapital(3, 2, [4, 2, 7, 3], [0, 2, 5, 4]), 16);
  // Early break when nothing is affordable
  assert.equal(maximizeGrantCapital(4, 1, [10, 20], [5, 8]), 1);
  // k = 0
  assert.equal(maximizeGrantCapital(0, 10, [5, 6], [0, 0]), 10);
});

// --- Task 3 tests ---

test('T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals', () =&gt; {
  assert.equal(overlaps([8, 10], [10, 12], 'half-open'), false);
  assert.equal(overlaps([8, 10], [10, 12], 'closed'), true);
  // Containment is overlap in both modes
  assert.equal(overlaps([8, 16], [10, 12], 'half-open'), true);
  assert.equal(overlaps([8, 16], [10, 12], 'closed'), true);
  assert.throws(() =&gt; overlaps([12, 8], [10, 14]), RangeError);
  assert.throws(() =&gt; overlaps([8, 10], [10, 12], 'invalid'), RangeError);
});

test('T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input', () =&gt; {
  const base = [[1, 3], [6, 9], [12, 15]];
  const snapshot = JSON.stringify(base);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow(base, [3, 6])), [[1, 9], [12, 15]]);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow(base, [4, 5])), [[1, 3], [4, 5], [6, 9], [12, 15]]);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow([], [5, 7])), [[5, 7]]);
  assert.deepEqual(runWithoutSort(() =&gt; insertMaintenanceWindow([[5, 8]], [1, 3])), [[1, 3], [5, 8]]);
  assert.equal(JSON.stringify(base), snapshot);
});

test('T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288)', () =&gt; {
  // Touching edges [10, 12] and [12, 14] do NOT overlap in LC 435
  assert.equal(minRemovalsToFit([[8, 18], [9, 10], [10, 12], [12, 14], [14, 16]]), 1);
  assert.equal(minRemovalsToFit([[1, 2], [2, 3], [3, 4]]), 0);
  assert.equal(minRemovalsToFit([]), 0);

  // LC 452 closed: touching [2, 4] and [4, 7] share one pin; extreme +-2^31 values safe
  assert.equal(minPinsClosed([[2, 4], [4, 7], [8, 10]]), 2);
  assert.equal(minPinsClosed([[-2147483646, -2147483645], [2147483646, 2147483647]]), 2);
  assert.equal(minPinsClosed([]), 0);

  // LC 1288: tie-break by end DESC is critical for [2, 4] vs [2, 9]
  assert.equal(removeCoveredSlots([[2, 4], [2, 9], [3, 6], [8, 12], [9, 11]]), 2);
  assert.equal(removeCoveredSlots([[5, 8], [5, 8]]), 1);
});

// --- Task 4 tests ---

test('T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes', () =&gt; {
  const labSlots = [[8, 10], [10, 12], [10, 13], [12, 14], [13, 15]];
  assert.deepEqual(minRoomsRequired(labSlots, 'half-open'), { heapRooms: 2, sweepRooms: 2 });
  assert.deepEqual(minRoomsRequired(labSlots, 'closed'), { heapRooms: 3, sweepRooms: 3 });

  // Point closed intervals [6, 6] and [6, 6] collide in closed mode
  assert.deepEqual(minRoomsRequired([[6, 6], [6, 6]], 'closed'), { heapRooms: 2, sweepRooms: 2 });
  assert.deepEqual(minRoomsRequired([], 'half-open'), { heapRooms: 0, sweepRooms: 0 });
  assert.throws(() =&gt; minRoomsRequired([[14, 10]], 'half-open'), RangeError);
  assert.throws(() =&gt; minRoomsRequired([[5, 5]], 'half-open'), RangeError);
});

test('T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers)', () =&gt; {
  assert.equal(runWithoutSort(() =&gt; canCarryLabShuttle([[3, 1, 5], [2, 4, 8]], 4)), false);
  // Half-open: 3 alight at stop 5 before 2 board at stop 5
  assert.equal(runWithoutSort(() =&gt; canCarryLabShuttle([[3, 1, 5], [2, 5, 8]], 4)), true);
  assert.equal(runWithoutSort(() =&gt; canCarryLabShuttle([[5, 0, 1000]], 5)), true);

  assert.deepEqual(
    intersectAvailability([[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]),
    [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]
  );
  assert.deepEqual(intersectAvailability([[1, 3]], [[5, 7]]), []);
});

test('T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms)', () =&gt; {
  // Unsorted input; rooms 0, 1, 2
  // [1,20]-&gt;r0, [2,10]-&gt;r1, [3,5]-&gt;r2, [4,9]-&gt;waits for r2@5 -&gt; [5,10],
  // [6,8]-&gt;r1@10 &amp; r2@10 tie -&gt; smaller roomId (r1) wins -&gt; [10,12]
  // Counts: r0:1, r1:2, r2:2 -&gt; tie -&gt; smallest room id = 1
  assert.equal(mostBookedLabRoom(3, [[4, 9], [1, 20], [6, 8], [2, 10], [3, 5]]), 1);
  // Single room handles all bookings sequentially
  assert.equal(mostBookedLabRoom(1, [[5, 8], [1, 4], [2, 3]]), 0);
  // Two rooms: [0,10]-&gt;r0, [1,5]-&gt;r1, [2,7]-&gt;r1@[5,10];
  // [3,4] sees both rooms free at 10; tie -&gt; smaller roomId (0) -&gt; [10,11]; counts 2:2 -&gt; 0
  assert.equal(mostBookedLabRoom(2, [[0, 10], [1, 5], [2, 7], [3, 4]]), 0);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 realistic Chapter 6 production incidents (Starter: intentionally buggy!)
// Run tests: node --test --test-reporter=spec incident.test.mjs
// Your job (Task 5): reproduce each failure, identify the root cause, and patch all 4 functions/classes.

// Self-contained binary heap so incident.test.mjs reproduces the 4 real bugs independently of lab6.mjs
class LocalHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i]; a[i] = a[p]; a[p] = tmp;
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        const tmp = a[i]; a[i] = a[best]; a[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

// --- Incident 6A (Lesson 6.1): Priority ticket queue ---
// Input tickets: [{ id: 'T1', priority: '2' }, ...] where priority arrives from query/form as a string or number.
// Required: return ticket IDs in ascending numeric priority order (1 before 2 before 10),
// preserving FIFO arrival order when two tickets share the same numeric priority.
// Reject non-finite priorities with RangeError.
export function drainPriorityTicketsBuggy(tickets) {
  const heap = new LocalHeap((a, b) =&gt; (a.priority &lt; b.priority ? -1 : a.priority &gt; b.priority ? 1 : 0));
  for (const t of tickets) {
    heap.push(t);
  }
  const order = [];
  while (heap.size &gt; 0) {
    order.push(heap.pop().id);
  }
  return order;
}

// --- Incident 6B (Lesson 6.2): Sliding-window rolling median ---
// Required: track exact median of a sliding window of size k using two heaps + lazy deletion.
// add(x) pushes x, evicts the value leaving the window once window exceeds k, and returns current median.
export class RollingMedianBuggy {
  constructor(k) {
    this.k = k;
    this.window = [];
    this.head = 0;
    this.lo = new LocalHeap((a, b) =&gt; a - b);
    this.hi = new LocalHeap((a, b) =&gt; a - b);
    this.delayed = new Map();
    this.loSize = 0;
    this.hiSize = 0;
  }

  _rebalance() {
    if (this.loSize &gt; this.hiSize + 1) {
      this.hi.push(this.lo.pop());
      this.loSize--;
      this.hiSize++;
    } else if (this.loSize &lt; this.hiSize) {
      this.lo.push(this.hi.pop());
      this.loSize++;
      this.hiSize--;
    }
  }

  add(x) {
    this.window.push(x);
    if (this.loSize === 0 || x &lt;= this.lo.peek()) {
      this.lo.push(x);
      this.loSize++;
    } else {
      this.hi.push(x);
      this.hiSize++;
    }
    this._rebalance();

    if (this.window.length - this.head &gt; this.k) {
      const out = this.window[this.head++];
      this.delayed.set(out, (this.delayed.get(out) || 0) + 1);
      if (out &lt;= this.lo.peek()) {
        this.loSize--;
      } else {
        this.hiSize--;
      }
      this._rebalance();
    }

    const active = this.loSize + this.hiSize;
    if (active % 2 === 1) return this.lo.peek();
    return this.lo.peek() / 2 + this.hi.peek() / 2;
  }
}

// --- Incident 6C (Lesson 6.3): Maximum non-overlapping room bookings ---
// Input: half-open bookings [start, end).
// Required: return the maximum number of non-overlapping bookings that fit in one lab room.
export function selectMaxBookingsBuggy(bookings) {
  if (bookings.length === 0) return 0;
  const sorted = bookings.slice().sort((a, b) =&gt; (a[0] &lt; b[0] ? -1 : a[0] &gt; b[0] ? 1 : 0));
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt;= lastEnd) {
      kept++;
      lastEnd = e;
    }
  }
  return kept;
}

// --- Incident 6D (Lesson 6.3): Concurrent room counter ---
// Input: half-open bookings [start, end) with strictly start &lt; end.
// Required: reject any booking with end &lt;= start (throw RangeError), and return the minimum rooms needed.
export function countConcurrentRoomsBuggy(bookings) {
  const events = [];
  for (const [s, e] of bookings) {
    events.push([s, 1]);
    events.push([e, -1]);
  }
  events.sort((a, b) =&gt; (a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : b[1] - a[1]));
  let active = 0;
  let maxRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  drainPriorityTicketsBuggy,
  RollingMedianBuggy,
  selectMaxBookingsBuggy,
  countConcurrentRoomsBuggy,
} from './incident-buggy.mjs';

test('Incident 6A — ticket queue drains in priority and FIFO arrival order', () =&gt; {
  const tickets = [
    { id: 'T1', priority: '10' },
    { id: 'T2', priority: '2' },
    { id: 'T3', priority: '2' },
    { id: 'T4', priority: '2' },
    { id: 'T5', priority: '1' },
    { id: 'T6', priority: '2' },
    { id: 'T7', priority: '2' },
    { id: 'T8', priority: '2' },
  ];
  assert.deepEqual(drainPriorityTicketsBuggy(tickets), [
    'T5',
    'T2',
    'T3',
    'T4',
    'T6',
    'T7',
    'T8',
    'T1',
  ]);
  assert.throws(() =&gt; drainPriorityTicketsBuggy([{ id: 'BAD', priority: 'urgent' }]), RangeError);
});

test('Incident 6B — rolling median tracks exact sliding-window medians', () =&gt; {
  const rm = new RollingMedianBuggy(3);
  const stream = [30, 10, 50, 5, 40, 20];
  // Windows: [30]-&gt;30, [30,10]-&gt;20, [30,10,50]-&gt;30, [10,50,5]-&gt;10, [50,5,40]-&gt;40, [5,40,20]-&gt;20
  const got = stream.map((x) =&gt; rm.add(x));
  assert.deepEqual(got, [30, 20, 30, 10, 40, 20]);
});

test('Incident 6C — single-room scheduler keeps maximum non-overlapping bookings', () =&gt; {
  const bookings = [[8, 18], [9, 10], [11, 12], [13, 14], [15, 16]];
  assert.equal(selectMaxBookingsBuggy(bookings), 4);
  // Touching half-open slots are both kept
  assert.equal(selectMaxBookingsBuggy([[9, 11], [11, 13], [13, 15]]), 3);
});

test('Incident 6D — concurrent room counter handles back-to-back and invalid bookings', () =&gt; {
  const bookings = [[8, 10], [10, 12], [10, 13], [12, 14], [13, 15]];
  assert.equal(countConcurrentRoomsBuggy(bookings), 2);
  // Invalid bookings must be rejected at the boundary
  assert.throws(() =&gt; countConcurrentRoomsBuggy([[8, 12], [14, 10]]), RangeError);
  assert.throws(() =&gt; countConcurrentRoomsBuggy([[10, 10]]), RangeError);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential testing (200 seeded trials) &amp; 4 real benchmarks (Task 6)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  MinHeap,
  kthLargest,
  MedianTracker,
  slidingWindowMedian,
  minRemovalsToFit,
  minRoomsRequired,
  canCarryLabShuttle,
} from './lab6.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(s, 1664525) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Task 6A: YOUR O(n^2) brute-force referee for minRoomsRequired (half-open [s, e)) ---
function bruteMinRooms(intervals) {
  // TODO (Task 6): compute exact maximum concurrent half-open intervals in O(n^2)
  // For each interval [t, _], count how many intervals [s, e) satisfy s &lt;= t &amp;&amp; t &lt; e.
  // Return the maximum count (0 for empty input).
  throw new Error('TODO (Task 6): implement bruteMinRooms in bench.mjs');
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  { label: 'chained touching slots need 1 room', intervals: [[8, 9], [9, 10], [10, 11], [11, 12]] },
  // TODO (Task 6): add at least 1 custom edge case, e.g. identical slots or nested containment
];

// --- Referees for the other 3 differential test suites ---
function bruteKthLargest(nums, k) {
  return nums.slice().sort((a, b) =&gt; b - a)[k - 1];
}

function bruteSlidingMedian(nums, k) {
  const out = [];
  for (let i = 0; i + k &lt;= nums.length; i++) {
    const win = nums.slice(i, i + k).sort((a, b) =&gt; a - b);
    const m = k &gt;&gt; 1;
    out.push(k % 2 === 1 ? win[m] : win[m - 1] / 2 + win[m] / 2);
  }
  return out;
}

function bruteMinRemovals(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals.slice().sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
  const n = sorted.length;
  const dp = new Array(n).fill(1);
  let best = 1;
  for (let i = 0; i &lt; n; i++) {
    for (let j = 0; j &lt; i; j++) {
      if (sorted[j][1] &lt;= sorted[i][0] &amp;&amp; dp[j] + 1 &gt; dp[i]) {
        dp[i] = dp[j] + 1;
      }
    }
    if (dp[i] &gt; best) best = dp[i];
  }
  return n - best;
}

// --- Differential test runner (200 seeded trials across 4 algorithms) ---
function runDiffTests() {
  const rng = makeRng(20261206);
  let passed = 0;

  // 50 trials: kthLargest vs sort
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rng() * 40);
    const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 31) - 15);
    const k = 1 + Math.floor(rng() * n);
    assert.equal(kthLargest(nums, k), bruteKthLargest(nums, k));
    passed++;
  }

  // 50 trials: slidingWindowMedian (small domain of 7 values -&gt; heavy duplicates on seam)
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rng() * 35);
    const nums = Array.from({ length: n }, () =&gt; Math.floor(rng() * 7) - 3);
    const k = 1 + Math.floor(rng() * n);
    assert.deepEqual(slidingWindowMedian(nums, k), bruteSlidingMedian(nums, k));
    passed++;
  }

  // 50 trials: minRoomsRequired (heap + sweep) vs YOUR bruteMinRooms
  for (let t = 0; t &lt; 50; t++) {
    const n = Math.floor(rng() * 30);
    const intervals = [];
    for (let i = 0; i &lt; n; i++) {
      const s = Math.floor(rng() * 20);
      const e = s + 1 + Math.floor(rng() * 10);
      intervals.push([s, e]);
    }
    const expected = bruteMinRooms(intervals);
    const got = minRoomsRequired(intervals, 'half-open');
    assert.equal(got.heapRooms, expected);
    assert.equal(got.sweepRooms, expected);
    passed++;
  }

  // 50 trials: minRemovalsToFit (greedy by end) vs O(n^2) DP referee
  for (let t = 0; t &lt; 50; t++) {
    const n = Math.floor(rng() * 25);
    const intervals = [];
    for (let i = 0; i &lt; n; i++) {
      const s = Math.floor(rng() * 20);
      const e = s + 1 + Math.floor(rng() * 12);
      intervals.push([s, e]);
    }
    assert.equal(minRemovalsToFit(intervals), bruteMinRemovals(intervals));
    passed++;
  }

  console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

  assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2, 'Add at least 1 custom edge case');
  let customPass = 0;
  for (const c of CUSTOM_EDGE_CASES) {
    const expected = bruteMinRooms(c.intervals);
    const got = minRoomsRequired(c.intervals, 'half-open');
    assert.equal(got.heapRooms, expected, 'custom edge heapRooms failed: ' + c.label);
    assert.equal(got.sweepRooms, expected, 'custom edge sweepRooms failed: ' + c.label);
    customPass++;
  }
  console.log('CUSTOM-EDGE: ' + customPass + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

// --- Helpers for Benchmark 1 (Quickselect 3-way vs Lomuto 2-way) ---
function quickselect3Way(input, k) {
  const a = input.slice();
  const target = a.length - k;
  const rng = makeRng(42);
  let lo = 0;
  let hi = a.length - 1;
  while (lo &lt;= hi) {
    const pivot = a[lo + Math.floor(rng() * (hi - lo + 1))];
    let lt = lo;
    let i = lo;
    let gt = hi;
    while (i &lt;= gt) {
      if (a[i] &lt; pivot) {
        const tmp = a[lt]; a[lt] = a[i]; a[i] = tmp;
        lt++; i++;
      } else if (a[i] &gt; pivot) {
        const tmp = a[i]; a[i] = a[gt]; a[gt] = tmp;
        gt--;
      } else {
        i++;
      }
    }
    if (target &lt; lt) hi = lt - 1;
    else if (target &gt; gt) lo = gt + 1;
    else return a[target];
  }
  return a[target];
}

function quickselectLomuto(input, k) {
  const a = input.slice();
  const target = a.length - k;
  let lo = 0;
  let hi = a.length - 1;
  while (lo &lt;= hi) {
    const pivot = a[hi];
    let p = lo;
    for (let i = lo; i &lt; hi; i++) {
      if (a[i] &lt; pivot) {
        const tmp = a[p]; a[p] = a[i]; a[i] = tmp;
        p++;
      }
    }
    const tmp = a[p]; a[p] = a[hi]; a[hi] = tmp;
    if (p === target) return a[p];
    if (p &lt; target) lo = p + 1;
    else hi = p - 1;
  }
  return a[target];
}

// --- Helpers for Benchmark 2 (Baseline median methods) ---
function medianCopySortSum(stream) {
  const arr = [];
  let sum = 0;
  for (const x of stream) {
    arr.push(x);
    const s = arr.slice().sort((a, b) =&gt; a - b);
    const m = s.length &gt;&gt; 1;
    sum += s.length % 2 === 1 ? s[m] : s[m - 1] / 2 + s[m] / 2;
  }
  return sum;
}

function medianSortedSpliceSum(stream) {
  const arr = [];
  let sum = 0;
  for (const x of stream) {
    let lo = 0;
    let hi = arr.length;
    while (lo &lt; hi) {
      const mid = (lo + hi) &gt;&gt;&gt; 1;
      if (arr[mid] &gt;= x) hi = mid;
      else lo = mid + 1;
    }
    arr.splice(lo, 0, x);
    const m = arr.length &gt;&gt; 1;
    sum += arr.length % 2 === 1 ? arr[m] : arr[m - 1] / 2 + arr[m] / 2;
  }
  return sum;
}

function medianTwoHeapsSum(stream) {
  const mt = new MedianTracker();
  let sum = 0;
  for (const x of stream) {
    mt.addNum(x);
    sum += mt.findMedian();
  }
  return sum;
}

// --- Helper for Benchmark 4 (Sort-based sweep for Car Pooling) ---
function canCarrySortSweep(trips, capacity) {
  const events = [];
  for (const [num, from, to] of trips) {
    events.push([from, num]);
    events.push([to, -num]);
  }
  events.sort((a, b) =&gt; (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
  let load = 0;
  for (const [, d] of events) {
    load += d;
    if (load &gt; capacity) return false;
  }
  return true;
}

function timeMs(fn) {
  const t0 = performance.now();
  const res = fn();
  return { ms: performance.now() - t0, res };
}

function runBenchmarks() {
  const rng = makeRng(777);

  console.log('');
  console.log('--- Benchmark 1: Top-K — Sort vs MinHeap(k) vs Quickselect 3-Way (Lesson 6.1) ---');
  const n1 = 200000;
  const arr1 = Array.from({ length: n1 }, () =&gt; Math.floor(rng() * 1000000));
  for (const k of [10, 100000]) {
    const tSort = timeMs(() =&gt; arr1.slice().sort((a, b) =&gt; b - a)[k - 1]);
    const tHeap = timeMs(() =&gt; kthLargest(arr1, k));
    const tQ3 = timeMs(() =&gt; quickselect3Way(arr1, k));
    assert.equal(tSort.res, tHeap.res);
    assert.equal(tSort.res, tQ3.res);
    console.log(
      'n=' + n1 + ' k=' + String(k).padStart(6) +
      ' | ans=' + tHeap.res +
      ' | sort=' + tSort.ms.toFixed(2) + ' ms' +
      ' | heap(k)=' + tHeap.ms.toFixed(2) + ' ms' +
      ' | qselect3=' + tQ3.ms.toFixed(2) + ' ms'
    );
  }
  const eqArr = new Array(8000).fill(42);
  const tLomuto = timeMs(() =&gt; quickselectLomuto(eqArr, 4000));
  const tThree = timeMs(() =&gt; quickselect3Way(eqArr, 4000));
  assert.equal(tLomuto.res, 42);
  assert.equal(tThree.res, 42);
  console.log(
    'all-equal n=8000 | lomuto-2way=' + tLomuto.ms.toFixed(2) + ' ms' +
    ' | three-way=' + tThree.ms.toFixed(2) + ' ms'
  );

  console.log('');
  console.log('--- Benchmark 2: Live Median After Every Add (Lesson 6.2) ---');
  for (const n of [1500, 3000]) {
    const stream = Array.from({ length: n }, () =&gt; Math.floor(rng() * 10000));
    const tCopy = timeMs(() =&gt; medianCopySortSum(stream));
    const tSplice = timeMs(() =&gt; medianSortedSpliceSum(stream));
    const tHeaps = timeMs(() =&gt; medianTwoHeapsSum(stream));
    assert.equal(tCopy.res, tHeaps.res);
    assert.equal(tSplice.res, tHeaps.res);
    console.log(
      'n=' + String(n).padStart(5) +
      ' | copy+sort=' + tCopy.ms.toFixed(2) + ' ms' +
      ' | sorted+splice=' + tSplice.ms.toFixed(2) + ' ms' +
      ' | two-heaps=' + tHeaps.ms.toFixed(2) + ' ms'
    );
  }
  const bigStream = Array.from({ length: 40000 }, () =&gt; Math.floor(rng() * 100000));
  const tSpliceBig = timeMs(() =&gt; medianSortedSpliceSum(bigStream));
  const tHeapsBig = timeMs(() =&gt; medianTwoHeapsSum(bigStream));
  assert.equal(tSpliceBig.res, tHeapsBig.res);
  console.log(
    'n=40000 | copy+sort=(skipped O(n^2 log n))' +
    ' | sorted+splice=' + tSpliceBig.ms.toFixed(2) + ' ms' +
    ' | two-heaps=' + tHeapsBig.ms.toFixed(2) + ' ms'
  );

  console.log('');
  console.log('--- Benchmark 3: Min Rooms — Brute O(n^2) vs Heap &amp; Sweep O(n log n) (Lesson 6.3) ---');
  for (const n of [2000, 8000]) {
    const intervals = Array.from({ length: n }, () =&gt; {
      const s = Math.floor(rng() * 10000);
      return [s, s + 1 + Math.floor(rng() * 500)];
    });
    const tBrute = timeMs(() =&gt; bruteMinRooms(intervals));
    const tOpt = timeMs(() =&gt; minRoomsRequired(intervals, 'half-open'));
    assert.equal(tOpt.res.heapRooms, tBrute.res);
    assert.equal(tOpt.res.sweepRooms, tBrute.res);
    console.log(
      'n=' + String(n).padStart(4) +
      ' | rooms=' + tBrute.res +
      ' | brute O(n^2)=' + tBrute.ms.toFixed(2) + ' ms' +
      ' | heap+sweep=' + tOpt.ms.toFixed(2) + ' ms'
    );
  }

  console.log('');
  console.log('--- Benchmark 4: Shuttle Capacity (100,000 trips, stops 0..1000) — Sort Sweep vs Diff Array (Lesson 6.3) ---');
  const trips = Array.from({ length: 100000 }, () =&gt; {
    const from = Math.floor(rng() * 990);
    const to = from + 1 + Math.floor(rng() * 10);
    return [1 + Math.floor(rng() * 3), from, to];
  });
  const tSortSweep = timeMs(() =&gt; canCarrySortSweep(trips, 5000));
  const tDiff = timeMs(() =&gt; canCarryLabShuttle(trips, 5000, 1000));
  assert.equal(tSortSweep.res, tDiff.res);
  console.log(
    'n=100000 | ok=' + tDiff.res +
    ' | sort-sweep=' + tSortSweep.ms.toFixed(2) + ' ms' +
    ' | diff-array=' + tDiff.ms.toFixed(2) + ' ms'
  );
}

runDiffTests();
runBenchmarks();
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 6 Notes — Incident Root Causes &amp; Benchmark Takeaways

## 6A
- Root cause &amp; fix (1-2 sentences):

## 6B
- Root cause &amp; fix (1-2 sentences):

## 6C
- Root cause &amp; fix (1-2 sentences):

## 6D
- Root cause &amp; fix (1-2 sentences):

## Benchmark 1
- Why heap advantage narrows from k = 10 to k = 100,000, and why 3-way partition beats 2-way Lomuto on all-equal arrays:

## Benchmark 2
- Why sorted+splice is competitive at n = 1,500 yet loses badly to two heaps at n = 40,000:

## Benchmark 3
- How brute O(n^2) vs heap+sweep O(n log n) scales when n grows 4x (2,000 -&gt; 8,000):

## Benchmark 4
- Why the difference array beats sort-sweep on 100,000 shuttle trips, and when it would NOT apply:
EOF
cd khoi-dau</code></pre>
<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── lab6.mjs            # 17 hàm/lớp khung có TODO (Nhiệm vụ 1–4)
├── lab6.test.mjs       # 12 unit test (T1.1–T4.3) bằng node:test
├── incident-buggy.mjs  # 4 sự cố thật của Chương 6 (Nhiệm vụ 5)
├── incident.test.mjs   # 4 test tái hiện sự cố đang đỏ (Nhiệm vụ 5)
├── bench.mjs           # 200 ca đối chiếu có seed + 4 phép đo thật (Nhiệm vụ 6)
└── NOTES.md            # Khung ghi chú sẵn đề mục ## 6A–6D &amp; ## Benchmark 1–4 (Nhiệm vụ 5–6)</code></pre>
<p><strong>Kiểm tra khởi động trước khi code:</strong> chạy bộ test ngay để chắc chắn bộ khung báo lỗi <code>TODO</code> gọn gàng (đỏ 12/12 là đúng lúc bắt đầu):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab6.test.mjs</code></pre>
<div class="out">✖ T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop (0.901583ms)
✖ T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k) (0.073125ms)
✖ T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap) (0.069083ms)
✖ T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs (0.063959ms)
✖ T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints (0.057584ms)
✖ T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit (0.047666ms)
✖ T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals (0.053625ms)
✖ T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input (0.080292ms)
✖ T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288) (0.071125ms)
✖ T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes (0.097125ms)
✖ T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers) (0.073ms)
✖ T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms) (0.04725ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
…</div>
<p><em>Lưu ý:</em> cột mili-giây trong ngoặc <code>(…ms)</code> và dòng <code>duration_ms</code> trên máy bạn sẽ khác với máy soạn (macOS arm64, Node v26.8.1). Mọi tiêu chí "Đạt khi" trong bài chỉ dựa trên số <code>pass</code>/<code>fail</code> và kết quả tất định, không dựa trên mili-giây.</p>

<h3>🛠 Các nhiệm vụ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác nhận khung đỏ</span><span class="lz-d">Chạy <code>lab6.test.mjs</code> thấy đủ 12/12 lỗi TODO.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xanh Nhiệm vụ 1–4</span><span class="lz-d">Hoàn thiện từng phần <code>lab6.mjs</code> với <code>--test-name-pattern</code> tới khi xanh 12/12.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá sự cố Nhiệm vụ 5</span><span class="lz-d">Chạy <code>incident.test.mjs</code> tái hiện 4/4 lỗi, vá <code>incident-buggy.mjs</code>, ghi nguyên nhân gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chứng minh Nhiệm vụ 6</span><span class="lz-d">Viết <code>bruteMinRooms</code> + ca biên trong <code>bench.mjs</code>, xanh 200/200 đối chiếu &amp; đọc 4 phép đo.</span></div>
</div>

<h4>Nhiệm vụ 1 — Tự viết Binary Heap, Top-K người gác cửa, Gộp K luồng &amp; Heap "hối tiếc" (~40–45 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> JavaScript và TypeScript không có hàng đợi ưu tiên sẵn trong thư viện chuẩn, nên viết lại sạch sẽ lớp <code>MinHeap</code> ~25 dòng có comparator từ trí nhớ là vé vào cửa của mọi bài phỏng vấn heap (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Bài 6.1</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">Bài 6.4</a>). Từ đúng một lớp đó bạn mở khoá cả top-k ngược chiều, gộp k luồng nhật ký lẫn mẫu heap "hối tiếc".</p>
<p><strong>Việc phải làm trong <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>MinHeap</code>: <code>push(val)</code> thêm vào cuối rồi nổi lên (sift up) qua cha <code>(i - 1) &gt;&gt; 1</code>, dừng khi <code>cmp(a[i], a[p]) &gt;= 0</code>; <code>pop()</code> trả <code>undefined</code> nếu rỗng, đưa lá cuối lên chỉ số <code>0</code> rồi chìm xuống (sift down) bằng cách luôn đổi chỗ với đứa con <em>nhỏ hơn</em> giữa <code>2*i + 1</code> và <code>2*i + 2</code>.</li>
  <li><code>kthLargest(nums, k)</code> (LC 215 — đề số 215 trên LeetCode): kiểm tra <code>1 &lt;= k &lt;= nums.length</code> (sai thì ném <code>RangeError</code>). Giữ một <strong>min-heap</strong> kích thước tối đa <code>k</code> — hễ <code>heap.size &gt; k</code> thì pop số nhỏ nhất ra, nhờ vậy đỉnh heap là số lớn thứ k trong thời gian O(n log k) và bộ nhớ O(k).</li>
  <li><code>kClosestStations(points, k)</code> (LC 973): đảo chiều thành <strong>max-heap</strong> kích thước tối đa <code>k</code> so theo khoảng cách bình phương <code>x*x + y*y</code> (không dùng <code>Math.sqrt</code>), để điểm xa nhất trong k ứng viên nằm trên đỉnh và bị loại.</li>
  <li><code>mergeKLogs(sortedLists)</code> (LC 23): giữ tối đa một phần tử <code>{ entry, listIdx, itemIdx }</code> cho mỗi luồng không rỗng trong <code>MinHeap</code> xếp theo <code>(ts, listIdx)</code>; pop phần tử sớm nhất rồi đẩy phần tử kế của đúng luồng đó vào, không làm biến đổi mảng đầu vào.</li>
  <li><code>furthestLabUpgrade(heights, credits, vouchers)</code> (LC 1642): đi từ trái sang phải; đi ngang/xuống miễn phí; mỗi lần leo <code>d &gt; 0</code> đẩy <code>d</code> vào min-heap; nếu <code>heap.size &gt; vouchers</code> thì pop lần leo nhỏ nhất để trả bù bằng <code>credits</code>. Hễ <code>credits &lt; 0</code> thì dừng và trả về chỉ số <code>i</code>.</li>
</ul>
<p><strong>Chạy kiểm thử Nhiệm vụ 1:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1[.]" lab6.test.mjs</code></pre>
<p><strong>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ khác ở cột mili-giây):</strong></p>
<div class="out">✔ T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop (1.398083ms)
✔ T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k) (0.3815ms)
✔ T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap) (0.169458ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.807</div>
<p><strong>Đạt khi:</strong> <code>T1.1</code>, <code>T1.2</code>, <code>T1.3</code> cùng xanh (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>), các mảng đầu vào của <code>mergeKLogs</code> giữ nguyên độ dài, và lớp <code>MinHeap</code> chạy được cả min-heap lẫn max-heap chỉ bằng đổi comparator.</p>

<h4>Nhiệm vụ 2 — Hai Heap: Trung vị độ trễ trực tiếp, Cửa sổ trượt xoá lười &amp; Cấp vốn IPO (~40–45 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi số liệu độ trễ chảy theo luồng và bị hỏi trung vị sau mỗi lần thêm, sao chép + sắp xếp tốn O(n^2 log n) còn chèn mảng đã sắp tốn O(n^2). Hai heap quay mặt vào nhau chỉ giữ đúng đường nối giữa trong O(log n) mỗi lần thêm và O(1) mỗi lần đọc (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-2-trung-vi">Bài 6.2</a>). Khi số cũ trôi khỏi cửa sổ trượt, binary heap không gỡ được phần tử ở giữa trong O(log k), nên bạn kết hợp hai heap với kỹ thuật xoá lười (lazy deletion).</p>
<p><strong>Việc phải làm trong <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>MedianTracker</code> (LC 295): <code>lo</code> là max-heap <code>(a, b) =&gt; b - a</code>, <code>hi</code> là min-heap <code>(a, b) =&gt; a - b</code>. Trong <code>addNum(x)</code>, chặn giá trị không hữu hạn (<code>NaN</code>, <code>Infinity</code>) bằng <code>RangeError</code>; định tuyến <code>x</code> vào <code>lo</code> nếu <code>lo.size === 0 || x &lt;= lo.peek()</code>, ngược lại vào <code>hi</code>; cân bằng bằng một cặp <code>if / else if</code> giữ <code>lo.size === hi.size</code> hoặc <code>hi.size + 1</code>. Trong <code>findMedian()</code>, trả <code>null</code> khi rỗng, <code>lo.peek()</code> khi lẻ, và <code>lo.peek() / 2 + hi.peek() / 2</code> khi chẵn.</li>
  <li><code>slidingWindowMedian(nums, k)</code> (LC 480): trả <code>[]</code> nếu <code>k &lt;= 0 || k &gt; nums.length</code>. Đếm phần tử đã chết trong <code>delayed = new Map()</code> cùng hai bộ đếm kích thước <em>sống</em> <code>loSize</code> và <code>hiSize</code>. Viết hàm <code>prune(heap)</code> để pop các giá trị chết trồi lên đỉnh, gọi nó sau khi chuyển đỉnh trong <code>balance()</code>, khi xoá phần tử trùng đỉnh, và ngay trước khi đọc trung vị. Ở mỗi bước trượt, gọi <code>add(nums[i])</code> trước rồi mới <code>remove(nums[i - k])</code> để heap không bao giờ rỗng giữa chừng kể cả khi <code>k === 1</code>.</li>
  <li><code>maximizeGrantCapital(k, initialBudget, profits, capitals)</code> (LC 502 IPO): hai heap đóng hai vai khác nhau — <code>locked</code> (min-heap chứa chỉ số dự án xếp theo <code>capitals[i]</code>) và <code>open</code> (max-heap chứa chỉ số dự án đã mở khoá xếp theo <code>profits[i]</code>). Mỗi vòng mở hết dự án có <code>capitals[i] &lt;= budget</code>; nếu <code>open</code> rỗng thì dừng sớm; ngược lại cộng <code>profits[open.pop()]</code> vào <code>budget</code>.</li>
</ul>
<p><strong>Chạy kiểm thử Nhiệm vụ 2:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2[.]" lab6.test.mjs</code></pre>
<p><strong>Output mong đợi (máy bạn sẽ khác ở cột mili-giây):</strong></p>
<div class="out">✔ T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs (1.276458ms)
✔ T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints (0.215833ms)
✔ T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit (0.098959ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.8505</div>
<p><strong>Đạt khi:</strong> <code>T2.1</code>, <code>T2.2</code>, <code>T2.3</code> cùng xanh (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>), bao gồm phần tử trùng nằm vắt qua đường nối, biên 32-bit <code>[2147483647, 2147483647, -2147483648]</code>, và ném <code>RangeError</code> khi đưa <code>NaN</code>/<code>Infinity</code>.</p>

<h4>Nhiệm vụ 3 — Lõi bài toán khoảng: Luật chạm mép, Chèn O(n), Tham lam điểm cuối &amp; Khử khoảng bị phủ (~35–40 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Các đề khoảng nhìn rất giống nhau nhưng mỗi họ đòi hỏi khoá sắp xếp và luật chạm mép khác hẳn (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Bài 6.3</a> &amp; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">Bài 6.4</a>). Nhầm giữa sắp theo điểm đầu với điểm cuối, hay nhầm <code>&lt;</code> với <code>&lt;=</code> là lỗi mất điểm phổ biến nhất khi phỏng vấn dạng khoảng.</p>
<p><strong>Việc phải làm trong <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>overlaps(a, b, mode = 'half-open')</code>: từ chối chế độ lạ hoặc khoảng đảo ngược (<code>end &lt; start</code>) bằng <code>RangeError</code>; trả về <code>a[0] &lt; b[1] &amp;&amp; b[0] &lt; a[1]</code> cho <code>'half-open'</code> và dùng <code>&lt;=</code> cho <code>'closed'</code>.</li>
  <li><code>insertMaintenanceWindow(intervals, newInterval)</code> (LC 57): đầu vào đã sắp sẵn và rời nhau — <strong>không</strong> gọi <code>sort()</code> (<code>T3.2</code> ghi đè <code>Array.prototype.sort</code> để ném lỗi nếu bạn gọi!). Chạy ba vòng <code>while</code> liên tiếp trong O(n): chép các khoảng kết thúc hẳn trước (<code>intervals[i][1] &lt; s</code>), nuốt mọi khoảng chồng lấn hoặc chạm mép (<code>intervals[i][0] &lt;= e</code>), đẩy khoảng gộp <code>[s, e]</code>, rồi chép phần còn lại. Không sửa mảng đầu vào.</li>
  <li><code>minRemovalsToFit(intervals)</code> (LC 435): nửa mở — sắp bản sao theo <strong>điểm cuối tăng dần</strong> bằng phép so sánh an toàn <code>a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0</code>; tham lam giữ khi <code>s &gt;= lastEnd</code> (khởi tạo <code>lastEnd = -Infinity</code>); trả về <code>intervals.length - kept</code>.</li>
  <li><code>minPinsClosed(intervals)</code> (LC 452): khoảng đóng — sắp bản sao theo <strong>điểm cuối tăng dần</strong> (an toàn ở biên <code>+-2^31</code>); khởi tạo <code>shotAt = -Infinity</code>; chỉ cần chốt/mũi tên mới khi <code>s &gt; shotAt</code> (hai khoảng chạm mép dùng chung một chốt!).</li>
  <li><code>removeCoveredSlots(intervals)</code> (LC 1288): sắp bản sao theo <strong>điểm đầu tăng dần</strong>, bằng đầu thì <strong>điểm cuối giảm dần</strong> để khoảng rộng hơn như <code>[2, 9]</code> đứng trước <code>[2, 4]</code>; quét một lượt với <code>maxEnd</code> và đếm khoảng có <code>e &gt; maxEnd</code>.</li>
</ul>
<p><strong>Chạy kiểm thử Nhiệm vụ 3:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3[.]" lab6.test.mjs</code></pre>
<p><strong>Output mong đợi (máy bạn sẽ khác ở cột mili-giây):</strong></p>
<div class="out">✔ T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals (0.739084ms)
✔ T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input (0.495042ms)
✔ T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288) (0.166375ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.786542</div>
<p><strong>Đạt khi:</strong> <code>T3.1</code>, <code>T3.2</code>, <code>T3.3</code> cùng xanh (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>), mảng đầu vào trong <code>insertMaintenanceWindow</code> không bị sửa và không gọi <code>.sort()</code>, toạ độ <code>+-2^31</code> qua sạch, và ca cùng điểm đầu ở <code>removeCoveredSlots</code> trả đúng <code>2</code> và <code>1</code>.</p>

<h4>Nhiệm vụ 4 — Đếm số phòng (Heap + Đường quét), Mảng hiệu xe đưa đón, Giao lịch &amp; Meeting Rooms III (~40–45 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Tìm số phòng đồng thời ít nhất (Meeting Rooms II / LC 2406) là đề kinh điển có hai lời giải O(n log n) bổ trợ cho nhau — min-heap giờ kết thúc và đường quét +1/-1 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Bài 6.3</a>). Khi toạ độ nguyên nhỏ, mảng hiệu (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Bài 1.2</a>) bỏ hẳn bước sắp xếp; còn khi phòng có đánh số và cuộc họp phải chờ lùi giờ, hai heap (<code>freeRooms</code> và <code>busyRooms</code>) giải trọn đề Hard LC 2402 (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-4-luyen">Bài 6.4</a>).</p>
<p><strong>Việc phải làm trong <code>lab6.mjs</code>:</strong></p>
<ul>
  <li><code>minRoomsRequired(intervals, mode = 'half-open')</code>: kiểm tra <code>mode</code> và biên khoảng (<code>e &lt;= s</code> sai ở <code>'half-open'</code>; <code>e &lt; s</code> sai ở <code>'closed'</code> — ném <code>RangeError</code>). Trả về <code>{ heapRooms, sweepRooms }</code> tính bằng CẢ HAI cách:
    <br>— <em>Cách Heap:</em> sắp bản sao theo điểm đầu tăng dần; đẩy giờ kết thúc vào min-heap, dùng lại phòng (<code>pop()</code>) khi <code>endHeap.peek() &lt;= s</code> (nửa mở) hoặc <code>&lt; s</code> (đóng); kích thước cuối <code>endHeap.size</code> là <code>heapRooms</code>.
    <br>— <em>Cách Đường quét:</em> tạo sự kiện <code>[s, +1]</code> và <code>[e, -1]</code>; khi trùng mốc thời gian đặt <code>-1</code> trước <code>+1</code> cho nửa mở, và <code>+1</code> trước <code>-1</code> cho đóng; giữ đỉnh bộ đếm <code>active</code> làm <code>sweepRooms</code>.</li>
  <li><code>canCarryLabShuttle(trips, capacity, maxStop = 1000)</code> (LC 1094): dùng mảng <code>new Int32Array(maxStop + 1)</code>, cộng <code>passengers</code> tại <code>from</code> và trừ tại <code>to</code> (không sắp xếp! <code>T4.2</code> chặn <code>Array.prototype.sort</code>), rồi cộng dồn từ <code>0..maxStop</code>, trả <code>false</code> ngay nếu tải vượt <code>capacity</code>.</li>
  <li><code>intersectAvailability(slotsA, slotsB)</code> (LC 986): hai con trỏ <code>i</code>, <code>j</code> trên hai danh sách khoảng đóng đã sắp và rời nhau; tính <code>lo = Math.max(a[0], b[0])</code>, <code>hi = Math.min(a[1], b[1])</code>, ghi <code>[lo, hi]</code> nếu <code>lo &lt;= hi</code>, rồi tiến con trỏ của khoảng kết thúc trước.</li>
  <li><code>mostBookedLabRoom(roomCount, bookings)</code> (LC 2402): sắp bản sao <code>bookings</code> theo giờ bắt đầu; giữ <code>freeRooms</code> (min-heap số phòng <code>0..roomCount - 1</code>) và <code>busyRooms</code> (min-heap <code>[endTime, roomId]</code>). Trước mỗi lượt đặt, trả toàn bộ phòng bận có <code>endTime &lt;= start</code> về <code>freeRooms</code>; còn phòng trống thì lấy số nhỏ nhất, không thì pop <code>busyRooms</code> và lùi lịch sang <code>[freeAt, freeAt + (end - start))</code>. Trả về số phòng tổ chức nhiều lượt nhất (bằng nhau lấy số nhỏ nhất).</li>
</ul>
<p><strong>Chạy kiểm thử Nhiệm vụ 4:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4[.]" lab6.test.mjs</code></pre>
<p><strong>Output mong đợi (máy bạn sẽ khác ở cột mili-giây):</strong></p>
<div class="out">✔ T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes (1.200084ms)
✔ T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers) (0.244375ms)
✔ T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms) (0.16025ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.155708</div>
<p><strong>Đạt khi:</strong> <code>T4.1</code>, <code>T4.2</code>, <code>T4.3</code> cùng xanh (<code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>) VÀ chạy toàn bộ <code>lab6.test.mjs</code> báo <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Nhiệm vụ 5 — Xử lý sự cố thật: Tái hiện, Chẩn đoán &amp; Vá 4 lỗi trong <code>incident-buggy.mjs</code> (~30–35 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm backend hay gặp vòng debug OA, hiếm khi bạn viết từ tệp trắng — bạn thường nhận một hàng đợi hoặc bộ xếp lịch vốn qua mấy ca đơn giản nhưng hỏng âm thầm khi gặp lưu lượng thật. Trước hết, chạy bộ test tái hiện để quan sát triệu chứng thật (tệp <code>incident-buggy.mjs</code> có sẵn lớp <code>LocalHeap</code> độc lập để bạn cô lập từng lỗi nghiệp vụ):</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Output lỗi thật trước khi vá (trích 4 triệu chứng chính):</strong></p>
<div class="out">✖ Incident 6A — ticket queue drains in priority and FIFO arrival order (1.357083ms)
✖ Incident 6B — rolling median tracks exact sliding-window medians (0.600958ms)
✖ Incident 6C — single-room scheduler keeps maximum non-overlapping bookings (0.299625ms)
✖ Incident 6D — concurrent room counter handles back-to-back and invalid bookings (0.151375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
…
    actual: [
      'T5', 'T1', 'T7',
      'T6', 'T2', 'T4',
      'T3', 'T8'
    ],
    expected: [
      'T5', 'T2', 'T3',
      'T4', 'T6', 'T7',
      'T8', 'T1'
    ],
…
    actual: [ 30, 20, 10, 10, 5, 5 ],
    expected: [ 30, 20, 30, 10, 40, 20 ],
…
  1 !== 4
…
  3 !== 2</div>
<p><strong>Tự điều tra và vá cả 4 sự cố trong <code>incident-buggy.mjs</code> (bí quá 10 phút hãy mở Gợi ý 2–3):</strong></p>
<ol>
  <li><strong>Sự cố 6A — <code>drainPriorityTicketsBuggy</code> (Bài 6.1):</strong> Nhìn vào diff: <code>T1</code> (độ ưu tiên <code>'10'</code>) lại chạy ngay sau <code>T5</code> (<code>'1'</code>) và nhảy lên trước cả 6 phiếu mức <code>'2'</code> — chưa kể 6 phiếu cùng mức <code>'2'</code> bị xáo thành <code>T7, T6, T2, T4, T3, T8</code> thay vì <code>T2, T3, T4, T6, T7, T8</code>. <em>Câu hỏi chẩn đoán:</em> JavaScript đang so sánh <code>'10'</code> với <code>'2'</code> theo quy tắc nào? Vì sao các phiếu cùng độ ưu tiên mất thứ tự đến trong heap nhị phân? Và chuyện gì xảy ra khi gặp giá trị hỏng như <code>'urgent'</code>?</li>
  <li><strong>Sự cố 6B — <code>RollingMedianBuggy</code> (Bài 6.2):</strong> Trên luồng <code>[30, 10, 50, 5, 40, 20]</code> với cửa sổ <code>k = 3</code>, lớp trả về <code>[30, 20, 10, 10, 5, 5]</code> thay vì <code>[30, 20, 30, 10, 40, 20]</code>. <em>Câu hỏi chẩn đoán:</em> Khi cửa sổ là <code>[30, 10, 50]</code>, giá trị nào đang nằm ở <code>lo.peek()</code> và vì sao nó là <code>10</code> thay vì <code>30</code>? Và sau khi phần tử cũ được ghi vào <code>this.delayed</code>, chuyện gì xảy ra nếu nó vẫn nằm lì trên đỉnh heap?</li>
  <li><strong>Sự cố 6C — <code>selectMaxBookingsBuggy</code> (Bài 6.3):</strong> Trên <code>[[8, 18], [9, 10], [11, 12], [13, 14], [15, 16]]</code>, hàm chỉ giữ được <code>1</code> lượt thay vì <code>4</code>. <em>Câu hỏi chẩn đoán:</em> Lần theo vòng lặp xem khoảng nào được chọn đầu tiên và vì sao 4 lượt ngắn tiếp theo đều bị loại. Thứ tự sắp xếp tham lam nào luôn chừa lại nhiều quỹ thời gian nhất cho các lượt sau?</li>
  <li><strong>Sự cố 6D — <code>countConcurrentRoomsBuggy</code> (Bài 6.3):</strong> Trên các lượt nửa mở nối đuôi <code>[[8, 10], [10, 12], [10, 13], [12, 14], [13, 15]]</code>, hàm trả <code>3</code> thay vì <code>2</code>; ngoài ra test 6D còn kiểm tra các đầu vào sai như <code>[[8, 12], [14, 10]]</code> và <code>[[10, 10]]</code>. <em>Câu hỏi chẩn đoán:</em> Soi mảng <code>events</code> sau khi sắp tại mốc giờ <code>10</code> — sự kiện <code>+1</code> hay <code>-1</code> đang chạy trước? Và bộ đếm đỉnh <code>active</code> bị méo thế nào nếu một khoảng đảo ngược <code>[14, 10]</code> lọt qua biên kiểm tra?</li>
</ol>
<p><strong>Chạy lại sau khi vá đủ 4 sự cố:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Output mong đợi sau khi vá (máy bạn sẽ khác ở cột mili-giây):</strong></p>
<div class="out">✔ Incident 6A — ticket queue drains in priority and FIFO arrival order (1.062917ms)
✔ Incident 6B — rolling median tracks exact sliding-window medians (0.206584ms)
✔ Incident 6C — single-room scheduler keeps maximum non-overlapping bookings (0.124459ms)
✔ Incident 6D — concurrent room counter handles back-to-back and invalid bookings (0.192625ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.196666</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, và bạn đã điền đủ các mục <code>## 6A</code>–<code>## 6D</code> trong <code>khoi-dau/NOTES.md</code> (1–2 câu gọn cho mỗi sự cố).</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca có seed) &amp; 4 Phép đo hiệu năng thật (~25–30 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Xoá lười và tham lam trên khoảng cực dễ viết "gần đúng" — qua vài ví dụ nhỏ nhưng gãy ngay khi phần tử trùng nằm vắt qua đường nối trung vị hay khi khoảng lồng nhau phức tạp. Kiểm thử đối chiếu (differential testing) với một trọng tài vét cạn đơn giản sẽ tự động phơi bày lỗi ẩn (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-2-trung-vi">Bài 6.2</a>), còn số đo thật giúp bạn biến công thức Big-O thành lập luận kỹ sư vững chắc.</p>
<p><strong>Việc cần sửa trong <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Cài <code>bruteMinRooms(intervals)</code> trong O(n^2): với từng mốc giờ bắt đầu <code>t = intervals[i][0]</code>, đếm xem có bao nhiêu khoảng nửa mở <code>[s, e)</code> thoả <code>s &lt;= t &amp;&amp; t &lt; e</code>, trả về số lớn nhất (<code>0</code> nếu rỗng).</li>
  <li>Thêm ít nhất 1 ca biên do bạn tự nghĩ vào <code>CUSTOM_EDGE_CASES</code> (ví dụ: ba lượt đặt trùng giờ y hệt, hoặc nhiều khoảng lồng gọn trong một khoảng lớn). Lưu ý <code>bench.mjs</code> kiểm chặt bằng <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2, 'Add at least 1 custom edge case')</code> nên quên bước này sẽ báo lỗi ngay.</li>
  <li>Chạy <code>node bench.mjs</code>, đọc kỹ 4 khối đo hiệu năng và điền các mục <code>## Benchmark 1</code>–<code>## Benchmark 4</code> trong <code>khoi-dau/NOTES.md</code>.</li>
</ol>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p><strong>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây trên máy bạn sẽ khác; còn <code>ans</code>, <code>rooms</code>, <code>ok</code> và số ca pass khớp hệt vì dùng seed cố định):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Top-K — Sort vs MinHeap(k) vs Quickselect 3-Way (Lesson 6.1) ---
n=200000 k=    10 | ans=999934 | sort=36.98 ms | heap(k)=12.54 ms | qselect3=2.49 ms
n=200000 k=100000 | ans=500393 | sort=38.02 ms | heap(k)=32.91 ms | qselect3=3.79 ms
all-equal n=8000 | lomuto-2way=16.87 ms | three-way=0.07 ms

--- Benchmark 2: Live Median After Every Add (Lesson 6.2) ---
n= 1500 | copy+sort=113.26 ms | sorted+splice=0.65 ms | two-heaps=0.68 ms
n= 3000 | copy+sort=508.18 ms | sorted+splice=0.53 ms | two-heaps=0.59 ms
n=40000 | copy+sort=(skipped O(n^2 log n)) | sorted+splice=86.42 ms | two-heaps=13.13 ms

--- Benchmark 3: Min Rooms — Brute O(n^2) vs Heap &amp; Sweep O(n log n) (Lesson 6.3) ---
n=2000 | rooms=70 | brute O(n^2)=14.50 ms | heap+sweep=2.97 ms
n=8000 | rooms=240 | brute O(n^2)=248.82 ms | heap+sweep=8.04 ms

--- Benchmark 4: Shuttle Capacity (100,000 trips, stops 0..1000) — Sort Sweep vs Diff Array (Lesson 6.3) ---
n=100000 | ok=true | sort-sweep=61.56 ms | diff-array=7.40 ms</div>
<p><strong>Đọc số đo như một kỹ sư:</strong></p>
<ul>
  <li><strong>Benchmark 1 (Top-K):</strong> ở <code>k = 10</code>, <code>MinHeap(k)</code> (12,54 ms) nhanh hơn <code>sort</code> (36,98 ms) khoảng 3 lần mà chỉ giữ bộ nhớ O(k) (chạy được trên luồng vô hạn!). Sang <code>k = 100.000</code>, <code>log k ≈ log n</code> nên heap (32,91 ms) gần sát sort (38,02 ms), còn quickselect 3 phần vẫn giữ ~2,5–3,8 ms bất kể <code>k</code>. Trên 8.000 số bằng nhau, Lomuto 2 phần tụt xuống O(n^2) (16,87 ms) trong khi phân hoạch 3 phần xong trong 0,07 ms.</li>
  <li><strong>Benchmark 2 (Trung vị động):</strong> <code>copy+sort</code> nhảy từ 113,26 ms lên 508,18 ms khi <code>n</code> tăng gấp đôi từ 1.500 lên 3.000 (~4,5 lần — dấu hiệu O(n^2 log n)). Ở <code>n = 1.500</code>, <code>sorted+splice</code> (0,65 ms) thậm chí nhỉnh hơn hai heap (0,68 ms) nhờ hằng số dời bộ nhớ nhỏ — nhưng tới <code>n = 40.000</code> phép dời mảng O(n^2) vọt lên 86,42 ms trong khi hai heap chỉ mất 13,13 ms (nhanh hơn ~6,6 lần).</li>
  <li><strong>Benchmark 3 (Số phòng tối thiểu):</strong> tăng <code>n</code> lên 4 lần (2.000 → 8.000) khiến <code>bruteMinRooms</code> chậm đi ~17 lần (14,50 → 248,82 ms, chữ ký O(n^2)) trong khi heap + đường quét chỉ tăng ~2,7 lần (2,97 → 8,04 ms, O(n log n)).</li>
  <li><strong>Benchmark 4 (Sức chứa xe đưa đón):</strong> trên 100.000 chuyến trong dải trạm <code>0..1000</code>, bỏ sắp xếp bằng mảng hiệu rút thời gian từ 61,56 ms xuống 7,40 ms (nhanh hơn ~8,3 lần) — với điều kiện then chốt là miền toạ độ nhỏ và biết trước.</li>
</ul>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), thoát với mã 0, và <code>khoi-dau/NOTES.md</code> có phân tích đủ 4 phép đo.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Comparator nói dối (so chuỗi, tràn số 32-bit) &amp; tưởng nhầm heap ổn định.</strong> Trong JavaScript, độ ưu tiên đi qua query/form JSON thường là chuỗi và <code>'10' &lt; '2'</code> cho ra <code>true</code>. Trong Java, viết <code>(a, b) -&gt; a - b</code> hay <code>(int)(a.deadline - b.deadline)</code> sẽ tràn số <code>int</code> 32-bit quanh biên <code>+-2^31</code> (hoặc hạn chót cách nhau ~25–50 ngày!), làm lật ngược thứ tự âm thầm — luôn dùng <code>Integer.compare</code> / <code>Long.compare</code> ở Java và so sánh số tường minh <code>&lt; / &gt;</code> ở JS. Và nhớ: heap nhị phân <em>không ổn định</em> (not stable); muốn phiếu cùng mức ưu tiên chạy theo thứ tự đến FIFO thì phải gắn thêm số thứ tự tăng dần <code>seq</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lộn chiều heap hoặc quên gọi <code>prune()</code> trong hai heap.</strong> Muốn lấy <code>k</code> số <em>lớn nhất</em> thì phải dùng <strong>min-heap</strong> (loại kẻ yếu nhất đang gác cửa), không phải max-heap. Trong <code>MedianTracker</code>, <code>lo</code> BẮT BUỘC là max-heap còn <code>hi</code> là min-heap — để cả hai làm min-heap sẽ đẩy số nhỏ nhất luồng lên <code>lo.peek()</code>. Ở cửa sổ trượt, quên <code>prune()</code> trước khi đọc đỉnh hoặc sau khi chuyển phần tử giữa hai heap sẽ làm giá trị đã hết hạn kẹt lại và trả sai trung vị. (Và bên Java, nhớ viết <code>lo.peek() / 2.0 + hi.peek() / 2.0</code> để tránh <code>MAX_VALUE + MAX_VALUE</code> tràn thành <code>-1.0</code>!)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn sai khoá sắp, sai luật hoà, hoặc bỏ lọt khoảng đảo ngược.</strong> Sắp theo điểm <code>start</code> cho bài "giữ nhiều khoảng không chồng lấn nhất" là sai (một lượt đặt dài từ đầu ngày sẽ chặn hết các lượt ngắn). Trên đường quét nửa mở, đặt <code>+1</code> trước <code>-1</code> khi trùng giờ làm đếm thừa 1 phòng. Ở bài <code>removeCoveredSlots</code> (LC 1288), quên tiêu chí phụ điểm cuối <em>giảm dần</em> làm <code>[2, 4]</code> không bị <code>[2, 9]</code> phủ. Cuối cùng, kẻ xấu gửi khoảng đảo ngược <code>[14, 10]</code> sẽ bắn một sự kiện <code>-1</code> sớm che mất đỉnh quá tải thật nếu bạn không chặn <code>end &gt; start</code> ở biên API.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> <code>MinHeap.pop()</code> ra sai thứ tự sau 3–4 lần lấy.<br><strong>Nguyên nhân:</strong> Khi chìm xuống (sift down) lại đổi chỗ với con trái (hoặc con lớn hơn) thay vì so cả hai con để chọn đứa nhỏ hơn.<br><strong>Cách sửa:</strong> Đặt <code>best = i</code>, kiểm lần lượt <code>l &lt; n</code> và <code>r &lt; n</code> với <code>a[best]</code>, rồi mới hoán đổi <code>i</code> với <code>best</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>slidingWindowMedian</code> lỗi hoặc ra <code>NaN</code> khi <code>k = 1</code>.<br><strong>Nguyên nhân:</strong> Gọi xoá <code>nums[i - k]</code> trước khi thêm <code>nums[i]</code> làm <code>lo</code> rỗng nên <code>lo.peek()</code> thành <code>undefined</code>.<br><strong>Cách sửa:</strong> Luôn gọi <code>add(nums[i])</code> trước rồi mới <code>remove(nums[i - k])</code>, và kiểm <code>hi.size &gt; 0</code> trước khi đọc <code>hi.peek()</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>insertMaintenanceWindow</code> làm hỏng mảng gốc hoặc chạy O(n log n).<br><strong>Nguyên nhân:</strong> Đẩy <code>newInterval</code> thẳng vào mảng đầu vào rồi gọi <code>.sort()</code>.<br><strong>Cách sửa:</strong> Đẩy sang mảng kết quả mới qua đúng ba vòng lặp <code>while</code> tuyến tính mà không sắp xếp.</li>
  <li><strong>Triệu chứng:</strong> <code>mostBookedLabRoom</code> chọn phòng có số lớn hơn dù phòng 0 đã trống.<br><strong>Nguyên nhân:</strong> Kiểm tra <code>freeRooms</code> trước khi giải phóng hết các phòng trong <code>busyRooms</code> có <code>endTime &lt;= start</code>.<br><strong>Cách sửa:</strong> Luôn chạy <code>while (busyRooms.size &gt; 0 &amp;&amp; busyRooms.peek()[0] &lt;= start)</code> đẩy về <code>freeRooms</code> trước, để các phòng đã trống cạnh tranh bằng số phòng chứ không bằng giờ kết thúc cũ.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Chỉ mở Gợi ý 1 khi bí quá 10 phút, rồi mới tới Gợi ý 2 và Gợi ý 3.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ và bất biến (chưa có code)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Toàn bộ binary heap trên mảng đứng trên hai công thức chỉ số: cha là <code>(i - 1) &gt;&gt; 1</code>, hai con là <code>2*i + 1</code> và <code>2*i + 2</code>. Heap gác cửa top-k luôn dùng <em>chiều ngược lại</em> với chữ trong đề ("lớn nhất" → min-heap, "gần nhất/nhỏ nhất" → max-heap). Với <code>furthestLabUpgrade</code>, cứ tạm dùng voucher cho mọi lần leo, hễ lố số voucher thì "hối tiếc" hoàn lại lần leo rẻ nhất trả bằng credit.</li>
  <li><strong>Nhiệm vụ 2:</strong> Viết hai bất biến của <code>MedianTracker</code> ra giấy trước: (1) mọi số trong <code>lo &lt;=</code> mọi số trong <code>hi</code>, (2) <code>lo</code> bằng <code>hi</code> hoặc hơn đúng 1 phần tử. Với xoá lười, nhớ rằng <code>lo.size</code> tính cả phần tử chết — hãy giữ riêng hai biến đếm phần tử <em>sống</em> <code>loSize</code> và <code>hiSize</code>.</li>
  <li><strong>Nhiệm vụ 3 &amp; 4:</strong> Trước khi gõ một dòng code nào, hỏi đúng một câu: <em>chạm mép có tính là trùng không?</em> Nửa mở <code>[9, 11)</code> và <code>[11, 13)</code> thì không; đóng <code>[1, 2]</code> và <code>[2, 3]</code> thì có. Mọi thứ sau đó — <code>&lt;</code> hay <code>&lt;=</code>, <code>-1</code> trước <code>+1</code> hay <code>+1</code> trước <code>-1</code> — tự động suy ra từ quyết định này.</li>
  <li><strong>Nhiệm vụ 5 &amp; 6:</strong> Đọc từng dòng diff lỗi của <code>incident.test.mjs</code>: kết quả sai chỉ thẳng luật nào đang bị lật ngược. Trong <code>bruteMinRooms</code>, số phòng đồng thời cực đại luôn đạt tại giờ bắt đầu <code>t</code> của ít nhất một lượt đặt.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Cấu trúc dữ liệu, luật biên cụ thể &amp; nguyên nhân gốc Nhiệm vụ 5</summary>
<ul>
  <li><strong><code>mergeKLogs</code>:</strong> Đẩy <code>{ entry: sortedLists[i][0], listIdx: i, itemIdx: 0 }</code> cho mỗi danh sách không rỗng. Comparator so <code>a.entry.ts</code> với <code>b.entry.ts</code>, bằng nhau thì so <code>a.listIdx - b.listIdx</code>.</li>
  <li><strong><code>slidingWindowMedian</code>:</strong> Giữ <code>delayed = new Map()</code> ánh xạ giá trị → số bản chết. Khi xoá <code>x</code>, tăng <code>delayed</code>, so <code>x &lt;= lo.peek()</code> để giảm <code>loSize</code> hoặc <code>hiSize</code>, gọi <code>prune</code> nếu <code>x</code> trùng đỉnh, rồi cân bằng (và <code>prune</code> heap nguồn sau khi pop chuyển đỉnh sang heap kia).</li>
  <li><strong><code>removeCoveredSlots</code> &amp; <code>minRoomsRequired</code>:</strong> Với bài phủ khoảng, sắp theo <code>a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : (a[1] &gt; b[1] ? -1 : 1)</code>. Với <code>minRoomsRequired</code>, chặn <code>e &lt;= s</code> ở nửa mở và <code>e &lt; s</code> ở đóng; ở đường quét sắp bằng giờ theo <code>a[1] - b[1]</code> (nửa mở) hoặc <code>b[1] - a[1]</code> (đóng).</li>
  <li><strong><code>mostBookedLabRoom</code>:</strong> <code>freeRooms</code> chứa số nguyên <code>0..roomCount - 1</code>; <code>busyRooms</code> chứa cặp <code>[endTime, roomId]</code> xếp theo <code>endTime</code> rồi <code>roomId</code>. Khi hết phòng trống, pop <code>[freeAt, rId]</code> và đẩy lại <code>[freeAt + (end - start), rId]</code>.</li>
  <li><strong>Nguyên nhân gốc Nhiệm vụ 5 (6A–6D):</strong> (6A) Độ ưu tiên dạng chuỗi bị so từ điển (<code>'10' &lt; '2'</code>) và heap nhị phân không ổn định — hãy ép số <code>Number(t.priority)</code> (ném <code>RangeError</code> nếu không hữu hạn) và gắn tiêu chí phụ <code>seq</code>. (6B) <code>lo</code> bị tạo thành min-heap thay vì max-heap, và phần tử hết hạn trong <code>delayed</code> không bao giờ được <code>_prune()</code> khỏi đỉnh heap. (6C) Sắp theo điểm <code>start</code> để <code>[8, 18]</code> chắn hết 4 lượt ngắn — phải sắp theo <code>end</code> tăng dần. (6D) Luật hoà đường quét đặt <code>+1</code> trước <code>-1</code> (đếm dư khi chạm mép nửa mở) và bỏ qua bước chặn <code>e &lt;= s</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Mã giả gần lời giải cho phần khó nhất &amp; cách vá Nhiệm vụ 5</summary>
<pre><code class="language-text">slidingWindowMedian(nums, k):
  lo = MaxHeap, hi = MinHeap, delayed = Map, loSize = 0, hiSize = 0
  prune(h): while h.size &gt; 0 and delayed.get(h.peek()) &gt; 0:
    v = h.pop(); decrement delayed[v] (delete if 0)
  balance():
    if loSize &gt; hiSize + 1: hi.push(lo.pop()); loSize--; hiSize++; prune(lo)
    else if loSize &lt; hiSize: lo.push(hi.pop()); loSize++; hiSize--; prune(hi)
  remove(x):
    delayed[x]++
    if x &lt;= lo.peek(): loSize--; if x === lo.peek() prune(lo)
    else: hiSize--; if hi.size &gt; 0 and x === hi.peek() prune(hi)
    balance()

mostBookedLabRoom(roomCount, bookings):
  sort copy of bookings by start asc
  freeRooms = MinHeap(0..roomCount-1)
  busyRooms = MinHeap by (endTime asc, roomId asc)
  for [s, e] of sorted:
    while busyRooms.size &gt; 0 and busyRooms.peek()[0] &lt;= s:
      freeRooms.push(busyRooms.pop()[1])
    if freeRooms.size &gt; 0: r = freeRooms.pop(); finish = e
    else: [freeAt, r] = busyRooms.pop(); finish = freeAt + (e - s)
    counts[r]++; busyRooms.push([finish, r])

Task 5 incident patches:
  6A: p = Number(t.priority); if (!Number.isFinite(p)) throw RangeError
      heap comparator: (a, b) =&gt; (a.p !== b.p ? a.p - b.p : a.seq - b.seq)
  6B: this.lo = new LocalHeap((a, b) =&gt; b - a)
      add _prune(heap) and call on eviction, after _rebalance pops, and before reading median
  6C: sort by end asc: (a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0)
  6D: if (e &lt;= s) throw RangeError
      tie-break -1 before +1: (a, b) =&gt; (a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : a[1] - b[1])</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm túc bằng kết hợp test tự động, tự soi code đối chiếu lời giải tham khảo và tệp <code>khoi-dau/NOTES.md</code> của bạn:</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — <code>MinHeap</code>, <code>kthLargest</code>, <code>kClosestStations</code>, <code>mergeKLogs</code>, <code>furthestLabUpgrade</code></td><td>2</td><td><strong>Test tự động:</strong> <code>--test-name-pattern="^T1[.]"</code> xanh 3/3 (không sửa mảng vào). <strong>Tự soi code đối chiếu lời giải:</strong> heap gác cửa đúng chiều ngược và giữ cỡ tối đa O(k), không đẩy cả <code>n</code> phần tử vào heap.</td></tr>
<tr><td>Nhiệm vụ 2 — <code>MedianTracker</code>, <code>slidingWindowMedian</code> (xoá lười), <code>maximizeGrantCapital</code></td><td>2</td><td><strong>Test tự động:</strong> <code>--test-name-pattern="^T2[.]"</code> xanh 3/3 (chặn <code>NaN</code>/<code>Infinity</code>, qua biên 32-bit &amp; phần tử trùng trên đường nối). <strong>Tự soi code:</strong> cửa sổ trượt dùng xoá lười (<code>delayed</code> Map + <code>prune()</code>), không sort lại từng cửa sổ.</td></tr>
<tr><td>Nhiệm vụ 3 — <code>overlaps</code>, <code>insertMaintenanceWindow</code> O(n), <code>minRemovalsToFit</code>, <code>minPinsClosed</code>, <code>removeCoveredSlots</code></td><td>1.5</td><td><strong>Test tự động:</strong> <code>--test-name-pattern="^T3[.]"</code> xanh 3/3 — <code>T3.2</code> ghi đè <code>Array.prototype.sort</code> để chặn thật việc gọi <code>.sort()</code> trong <code>insertMaintenanceWindow</code>, kiểm không sửa đầu vào, comparator an toàn <code>+-2^31</code> &amp; cuối giảm khi bằng đầu.</td></tr>
<tr><td>Nhiệm vụ 4 — <code>minRoomsRequired</code> (heap + quét), <code>canCarryLabShuttle</code>, <code>intersectAvailability</code>, <code>mostBookedLabRoom</code></td><td>1.5</td><td><strong>Test tự động:</strong> <code>--test-name-pattern="^T4[.]"</code> xanh 3/3 — <code>T4.2</code> chặn thật <code>Array.prototype.sort</code> trong <code>canCarryLabShuttle</code>; <code>T4.1</code> kiểm chặn <code>[5, 5]</code> ở nửa mở &amp; độ khớp. <strong>Tự soi code đối chiếu lời giải:</strong> <code>heapRooms</code> và <code>sweepRooms</code> thật sự chạy hai thuật toán độc lập.</td></tr>
<tr><td>Nhiệm vụ 5 — Vá 4 sự cố (6A–6D) &amp; ghi nguyên nhân gốc trong <code>NOTES.md</code></td><td>1.5</td><td><strong>Test tự động:</strong> <code>incident.test.mjs</code> xanh 4/4. <strong>Tự đối chiếu:</strong> <code>khoi-dau/NOTES.md</code> (<code>## 6A</code>–<code>## 6D</code>) giải thích rõ 4 nguyên nhân gốc (so với mẫu <code>NOTES.md</code> ở phần Lời giải tham khảo).</td></tr>
<tr><td>Nhiệm vụ 6 — Trọng tài <code>bruteMinRooms</code>, 200 ca đối chiếu, ca biên tự thêm &amp; nhận xét 4 phép đo</td><td>1.5</td><td><strong>Test tự động:</strong> <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code> &amp; <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code> ép bởi <code>assert.ok</code>). <strong>Tự đối chiếu:</strong> <code>khoi-dau/NOTES.md</code> (<code>## Benchmark 1</code>–<code>## 4</code>) đủ ý chính như mẫu <code>NOTES.md</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>lab6.test.mjs</code> + <code>incident.test.mjs</code> = 16/16 pass, <code>bench.mjs</code> thoát mã 0, đủ <code>khoi-dau/NOTES.md</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Chỉ đối chiếu bài của bạn với lời giải bên dưới sau khi đã tự làm hết các nhiệm vụ. Để ý cách một lớp <code>MinHeap</code> 25 dòng duy nhất gánh toàn bộ bài toán heap mà không cần gói ngoài nào.</p>
<p><strong>1. Toàn bộ <code>lab6.mjs</code> (Nhiệm vụ 1–4):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 6: Heaps &amp; Intervals)
// Run tests: node --test --test-reporter=spec lab6.test.mjs

// --- Task 1: Binary Heap, Top-K, Merge K Streams &amp; Regret Heap (Lessons 6.1 &amp; 6.4) ---

export class MinHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }

  get size() {
    return this.a.length;
  }

  peek() {
    return this.a[0];
  }

  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i];
      a[i] = a[p];
      a[p] = tmp;
      i = p;
    }
  }

  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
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

export function kthLargest(nums, k) {
  if (!Number.isInteger(k) || k &lt; 1 || k &gt; nums.length) {
    throw new RangeError('k must be an integer between 1 and nums.length');
  }
  const heap = new MinHeap((a, b) =&gt; a - b);
  for (const x of nums) {
    heap.push(x);
    if (heap.size &gt; k) heap.pop();
  }
  return heap.peek();
}

export function kClosestStations(points, k) {
  if (k &lt;= 0 || points.length === 0) return [];
  const distSq = (p) =&gt; p[0] * p[0] + p[1] * p[1];
  const maxHeap = new MinHeap((a, b) =&gt; distSq(b) - distSq(a));
  for (const p of points) {
    maxHeap.push(p);
    if (maxHeap.size &gt; k) maxHeap.pop();
  }
  const res = [];
  while (maxHeap.size &gt; 0) res.push(maxHeap.pop());
  return res;
}

export function mergeKLogs(sortedLists) {
  const heap = new MinHeap((a, b) =&gt; {
    if (a.entry.ts !== b.entry.ts) return a.entry.ts &lt; b.entry.ts ? -1 : 1;
    return a.listIdx - b.listIdx;
  });
  for (let i = 0; i &lt; sortedLists.length; i++) {
    if (sortedLists[i].length &gt; 0) {
      heap.push({ entry: sortedLists[i][0], listIdx: i, itemIdx: 0 });
    }
  }
  const merged = [];
  while (heap.size &gt; 0) {
    const cur = heap.pop();
    merged.push(cur.entry);
    const nextIdx = cur.itemIdx + 1;
    if (nextIdx &lt; sortedLists[cur.listIdx].length) {
      heap.push({
        entry: sortedLists[cur.listIdx][nextIdx],
        listIdx: cur.listIdx,
        itemIdx: nextIdx,
      });
    }
  }
  return merged;
}

export function furthestLabUpgrade(heights, credits, vouchers) {
  if (heights.length &lt;= 1) return 0;
  const climbs = new MinHeap((a, b) =&gt; a - b);
  let rem = credits;
  for (let i = 0; i &lt; heights.length - 1; i++) {
    const diff = heights[i + 1] - heights[i];
    if (diff &lt;= 0) continue;
    climbs.push(diff);
    if (climbs.size &gt; vouchers) {
      rem -= climbs.pop();
      if (rem &lt; 0) return i;
    }
  }
  return heights.length - 1;
}

// --- Task 2: Two Heaps — Live Median, Lazy-Deletion Window &amp; IPO (Lesson 6.2) ---

export class MedianTracker {
  constructor() {
    this.lo = new MinHeap((a, b) =&gt; b - a);
    this.hi = new MinHeap((a, b) =&gt; a - b);
  }

  addNum(x) {
    if (typeof x !== 'number' || !Number.isFinite(x)) {
      throw new RangeError('addNum requires a finite number');
    }
    if (this.lo.size === 0 || x &lt;= this.lo.peek()) {
      this.lo.push(x);
    } else {
      this.hi.push(x);
    }
    if (this.lo.size &gt; this.hi.size + 1) {
      this.hi.push(this.lo.pop());
    } else if (this.lo.size &lt; this.hi.size) {
      this.lo.push(this.hi.pop());
    }
  }

  findMedian() {
    if (this.lo.size === 0) return null;
    if (this.lo.size &gt; this.hi.size) return this.lo.peek();
    return this.lo.peek() / 2 + this.hi.peek() / 2;
  }
}

export function slidingWindowMedian(nums, k) {
  if (k &lt;= 0 || k &gt; nums.length) return [];
  const lo = new MinHeap((a, b) =&gt; b - a);
  const hi = new MinHeap((a, b) =&gt; a - b);
  const delayed = new Map();
  let loSize = 0;
  let hiSize = 0;

  function prune(heap) {
    while (heap.size &gt; 0) {
      const top = heap.peek();
      const cnt = delayed.get(top) || 0;
      if (cnt === 0) break;
      heap.pop();
      if (cnt === 1) delayed.delete(top);
      else delayed.set(top, cnt - 1);
    }
  }

  function balance() {
    if (loSize &gt; hiSize + 1) {
      hi.push(lo.pop());
      loSize--;
      hiSize++;
      prune(lo);
    } else if (loSize &lt; hiSize) {
      lo.push(hi.pop());
      loSize++;
      hiSize--;
      prune(hi);
    }
  }

  function add(x) {
    if (loSize === 0 || x &lt;= lo.peek()) {
      lo.push(x);
      loSize++;
    } else {
      hi.push(x);
      hiSize++;
    }
    balance();
  }

  function remove(x) {
    delayed.set(x, (delayed.get(x) || 0) + 1);
    if (x &lt;= lo.peek()) {
      loSize--;
      if (x === lo.peek()) prune(lo);
    } else {
      hiSize--;
      if (hi.size &gt; 0 &amp;&amp; x === hi.peek()) prune(hi);
    }
    balance();
  }

  function median() {
    prune(lo);
    prune(hi);
    return k % 2 === 1 ? lo.peek() : lo.peek() / 2 + hi.peek() / 2;
  }

  for (let i = 0; i &lt; k; i++) add(nums[i]);
  const res = [median()];
  for (let i = k; i &lt; nums.length; i++) {
    add(nums[i]);
    remove(nums[i - k]);
    res.push(median());
  }
  return res;
}

export function maximizeGrantCapital(k, initialBudget, profits, capitals) {
  const locked = new MinHeap((i, j) =&gt; capitals[i] - capitals[j]);
  const open = new MinHeap((i, j) =&gt; profits[j] - profits[i]);
  for (let i = 0; i &lt; profits.length; i++) {
    locked.push(i);
  }
  let budget = initialBudget;
  for (let step = 0; step &lt; k; step++) {
    while (locked.size &gt; 0 &amp;&amp; capitals[locked.peek()] &lt;= budget) {
      open.push(locked.pop());
    }
    if (open.size === 0) break;
    budget += profits[open.pop()];
  }
  return budget;
}

// --- Task 3: Intervals — Overlap, O(n) Insert, Greedy by End &amp; Covered (Lessons 6.3 &amp; 6.4) ---

export function overlaps(a, b, mode = 'half-open') {
  if (mode !== 'half-open' &amp;&amp; mode !== 'closed') {
    throw new RangeError('mode must be "half-open" or "closed"');
  }
  if (a[1] &lt; a[0] || b[1] &lt; b[0]) {
    throw new RangeError('interval end must be &gt;= start');
  }
  if (mode === 'half-open') {
    return a[0] &lt; b[1] &amp;&amp; b[0] &lt; a[1];
  }
  return a[0] &lt;= b[1] &amp;&amp; b[0] &lt;= a[1];
}

export function insertMaintenanceWindow(intervals, newInterval) {
  const res = [];
  let s = newInterval[0];
  let e = newInterval[1];
  let i = 0;
  const n = intervals.length;

  while (i &lt; n &amp;&amp; intervals[i][1] &lt; s) {
    res.push([intervals[i][0], intervals[i][1]]);
    i++;
  }
  while (i &lt; n &amp;&amp; intervals[i][0] &lt;= e) {
    if (intervals[i][0] &lt; s) s = intervals[i][0];
    if (intervals[i][1] &gt; e) e = intervals[i][1];
    i++;
  }
  res.push([s, e]);
  while (i &lt; n) {
    res.push([intervals[i][0], intervals[i][1]]);
    i++;
  }
  return res;
}

export function minRemovalsToFit(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals
    .slice()
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0));
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt;= lastEnd) {
      kept++;
      lastEnd = e;
    }
  }
  return intervals.length - kept;
}

export function minPinsClosed(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals
    .slice()
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0));
  let pins = 0;
  let shotAt = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt; shotAt) {
      pins++;
      shotAt = e;
    }
  }
  return pins;
}

export function removeCoveredSlots(intervals) {
  if (intervals.length === 0) return 0;
  const sorted = intervals.slice().sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return a[1] &gt; b[1] ? -1 : a[1] &lt; b[1] ? 1 : 0;
  });
  let kept = 0;
  let maxEnd = -Infinity;
  for (const [, e] of sorted) {
    if (e &gt; maxEnd) {
      kept++;
      maxEnd = e;
    }
  }
  return kept;
}

// --- Task 4: Room Count (Heap + Sweep), Shuttle Diff Array, Intersections &amp; Rooms III (Lessons 6.3 &amp; 6.4) ---

export function minRoomsRequired(intervals, mode = 'half-open') {
  if (mode !== 'half-open' &amp;&amp; mode !== 'closed') {
    throw new RangeError('mode must be "half-open" or "closed"');
  }
  for (const [s, e] of intervals) {
    if (mode === 'half-open' ? e &lt;= s : e &lt; s) {
      throw new RangeError('invalid interval bounds for mode ' + mode);
    }
  }
  if (intervals.length === 0) return { heapRooms: 0, sweepRooms: 0 };

  // Method 1: sort by start + min-heap of end times
  const byStart = intervals.slice().sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0;
  });
  const endHeap = new MinHeap((a, b) =&gt; (a &lt; b ? -1 : a &gt; b ? 1 : 0));
  for (const [s, e] of byStart) {
    if (endHeap.size &gt; 0) {
      const canReuse = mode === 'half-open' ? endHeap.peek() &lt;= s : endHeap.peek() &lt; s;
      if (canReuse) endHeap.pop();
    }
    endHeap.push(e);
  }
  const heapRooms = endHeap.size;

  // Method 2: sweep line (+1 at start, -1 at end)
  const events = [];
  for (const [s, e] of intervals) {
    events.push([s, 1]);
    events.push([e, -1]);
  }
  events.sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return mode === 'half-open' ? a[1] - b[1] : b[1] - a[1];
  });
  let active = 0;
  let sweepRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; sweepRooms) sweepRooms = active;
  }

  return { heapRooms, sweepRooms };
}

export function canCarryLabShuttle(trips, capacity, maxStop = 1000) {
  const diff = new Int32Array(maxStop + 1);
  for (const [passengers, from, to] of trips) {
    diff[from] += passengers;
    diff[to] -= passengers;
  }
  let load = 0;
  for (let i = 0; i &lt;= maxStop; i++) {
    load += diff[i];
    if (load &gt; capacity) return false;
  }
  return true;
}

export function intersectAvailability(slotsA, slotsB) {
  const res = [];
  let i = 0;
  let j = 0;
  while (i &lt; slotsA.length &amp;&amp; j &lt; slotsB.length) {
    const lo = Math.max(slotsA[i][0], slotsB[j][0]);
    const hi = Math.min(slotsA[i][1], slotsB[j][1]);
    if (lo &lt;= hi) res.push([lo, hi]);
    if (slotsA[i][1] &lt; slotsB[j][1]) i++;
    else j++;
  }
  return res;
}

export function mostBookedLabRoom(roomCount, bookings) {
  const sorted = bookings
    .slice()
    .sort((a, b) =&gt; (a[0] &lt; b[0] ? -1 : a[0] &gt; b[0] ? 1 : 0));
  const freeRooms = new MinHeap((a, b) =&gt; a - b);
  for (let r = 0; r &lt; roomCount; r++) freeRooms.push(r);

  const busyRooms = new MinHeap((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    return a[1] - b[1];
  });

  const counts = new Array(roomCount).fill(0);
  for (const [start, end] of sorted) {
    while (busyRooms.size &gt; 0 &amp;&amp; busyRooms.peek()[0] &lt;= start) {
      freeRooms.push(busyRooms.pop()[1]);
    }
    let room;
    let finish;
    if (freeRooms.size &gt; 0) {
      room = freeRooms.pop();
      finish = end;
    } else {
      const [freeAt, rId] = busyRooms.pop();
      room = rId;
      finish = freeAt + (end - start);
    }
    counts[room]++;
    busyRooms.push([finish, room]);
  }

  let bestRoom = 0;
  for (let r = 1; r &lt; roomCount; r++) {
    if (counts[r] &gt; counts[bestRoom]) bestRoom = r;
  }
  return bestRoom;
}</code></pre>
<p><strong>2. Bản vá <code>incident-buggy.mjs</code> (Nhiệm vụ 5):</strong></p>
<pre><code class="language-javascript">// LabFlow — 4 realistic Chapter 6 production incidents (Patched reference solution)
// Run tests: node --test --test-reporter=spec incident.test.mjs

class LocalHeap {
  constructor(compare = (a, b) =&gt; a - b) {
    this.a = [];
    this.cmp = compare;
  }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      const tmp = a[i]; a[i] = a[p]; a[p] = tmp;
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        const tmp = a[i]; a[i] = a[best]; a[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

// --- Incident 6A (Patched): Numeric priority parsing + seq tie-breaker for FIFO ---
export function drainPriorityTicketsBuggy(tickets) {
  const heap = new LocalHeap((a, b) =&gt; (a.p !== b.p ? a.p - b.p : a.seq - b.seq));
  for (let seq = 0; seq &lt; tickets.length; seq++) {
    const t = tickets[seq];
    const p = Number(t.priority);
    if (!Number.isFinite(p)) {
      throw new RangeError('Invalid priority for ticket ' + t.id);
    }
    heap.push({ id: t.id, p, seq });
  }
  const order = [];
  while (heap.size &gt; 0) {
    order.push(heap.pop().id);
  }
  return order;
}

// --- Incident 6B (Patched): Max-heap lo + lazy-deletion prune before reading/rebalancing ---
export class RollingMedianBuggy {
  constructor(k) {
    this.k = k;
    this.window = [];
    this.head = 0;
    this.lo = new LocalHeap((a, b) =&gt; b - a);
    this.hi = new LocalHeap((a, b) =&gt; a - b);
    this.delayed = new Map();
    this.loSize = 0;
    this.hiSize = 0;
  }

  _prune(heap) {
    while (heap.size &gt; 0) {
      const top = heap.peek();
      const cnt = this.delayed.get(top) || 0;
      if (cnt === 0) break;
      heap.pop();
      if (cnt === 1) this.delayed.delete(top);
      else this.delayed.set(top, cnt - 1);
    }
  }

  _rebalance() {
    if (this.loSize &gt; this.hiSize + 1) {
      this.hi.push(this.lo.pop());
      this.loSize--;
      this.hiSize++;
      this._prune(this.lo);
    } else if (this.loSize &lt; this.hiSize) {
      this.lo.push(this.hi.pop());
      this.loSize++;
      this.hiSize--;
      this._prune(this.hi);
    }
  }

  add(x) {
    this.window.push(x);
    if (this.loSize === 0 || x &lt;= this.lo.peek()) {
      this.lo.push(x);
      this.loSize++;
    } else {
      this.hi.push(x);
      this.hiSize++;
    }
    this._rebalance();

    if (this.window.length - this.head &gt; this.k) {
      const out = this.window[this.head++];
      this.delayed.set(out, (this.delayed.get(out) || 0) + 1);
      if (out &lt;= this.lo.peek()) {
        this.loSize--;
        if (out === this.lo.peek()) this._prune(this.lo);
      } else {
        this.hiSize--;
        if (this.hi.size &gt; 0 &amp;&amp; out === this.hi.peek()) this._prune(this.hi);
      }
      this._rebalance();
    }

    this._prune(this.lo);
    this._prune(this.hi);
    const active = this.loSize + this.hiSize;
    if (active % 2 === 1) return this.lo.peek();
    return this.lo.peek() / 2 + this.hi.peek() / 2;
  }
}

// --- Incident 6C (Patched): Greedy interval selection sorted by END time ascending ---
export function selectMaxBookingsBuggy(bookings) {
  if (bookings.length === 0) return 0;
  const sorted = bookings
    .slice()
    .sort((a, b) =&gt; (a[1] &lt; b[1] ? -1 : a[1] &gt; b[1] ? 1 : 0));
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s &gt;= lastEnd) {
      kept++;
      lastEnd = e;
    }
  }
  return kept;
}

// --- Incident 6D (Patched): Validate end &gt; start &amp; process -1 before +1 on timestamp ties ---
export function countConcurrentRoomsBuggy(bookings) {
  const events = [];
  for (const [s, e] of bookings) {
    if (e &lt;= s) {
      throw new RangeError('Half-open booking must satisfy end &gt; start');
    }
    events.push([s, 1]);
    events.push([e, -1]);
  }
  events.sort((a, b) =&gt; (a[0] !== b[0] ? (a[0] &lt; b[0] ? -1 : 1) : a[1] - b[1]));
  let active = 0;
  let maxRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}</code></pre>
<p><strong>3. Phần bổ sung Nhiệm vụ 6 trong <code>bench.mjs</code> (với kiểm tra <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code> trong <code>runDiffTests</code>):</strong></p>
<pre><code class="language-javascript">// In bench.mjs — Task 6 referee and custom edge cases
// --- Task 6A: YOUR O(n^2) brute-force referee for minRoomsRequired (half-open [s, e)) ---
function bruteMinRooms(intervals) {
  let maxRooms = 0;
  for (let i = 0; i &lt; intervals.length; i++) {
    const t = intervals[i][0];
    let active = 0;
    for (let j = 0; j &lt; intervals.length; j++) {
      if (intervals[j][0] &lt;= t &amp;&amp; t &lt; intervals[j][1]) active++;
    }
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  { label: 'chained touching slots need 1 room', intervals: [[8, 9], [9, 10], [10, 11], [11, 12]] },
  { label: 'three identical bookings need 3 rooms', intervals: [[10, 14], [10, 14], [10, 14]] },
  { label: 'nested containment inside outer slot', intervals: [[8, 20], [9, 18], [10, 15], [15, 17]] },
];
// Enforced in runDiffTests():
// assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2, 'Add at least 1 custom edge case');</code></pre>
<p><strong>4. Mẫu <code>NOTES.md</code> tham chiếu (chuẩn đối chiếu cho Nhiệm vụ 5 &amp; 6 — 1–2 câu gọn mỗi mục):</strong></p>
<pre><code class="language-text">## 6A
- Độ ưu tiên dạng chuỗi bị so từ điển ('10' &lt; '2') và heap nhị phân làm xáo thứ tự FIFO giữa các phiếu cùng mức. Ép số bằng Number(t.priority) (ném RangeError khi không hữu hạn) và gắn tiêu chí phụ seq xử lý triệt để cả hai lỗi.

## 6B
- lo bị khởi tạo thành min-heap thay vì max-heap nên lo.peek() trả số nhỏ nhất thay vì đường nối trung vị, đồng thời phần tử hết hạn không bao giờ được _prune() khỏi đỉnh heap. Đổi lo thành (a, b) =&gt; b - a và gọi _prune(heap) khi đẩy ra, sau khi cân bằng và trước khi đọc sẽ khôi phục trung vị chuẩn.

## 6C
- Sắp theo giờ bắt đầu khiến lượt dài [8, 18] chiếm phòng và chặn sạch 4 lượt ngắn hơn. Sắp theo điểm kết thúc tăng dần luôn chừa lại nhiều quỹ thời gian nhất cho các lượt phía sau.

## 6D
- Khi trùng mốc giờ, đường quét xử lý +1 trước -1 làm đếm dư các lượt nửa mở chạm mép [8, 10) và [10, 12), đồng thời không chặn khoảng sai end &lt;= start vốn có thể bắn -1 sớm che mất đỉnh quá tải. Kiểm e &gt; s (RangeError) và sắp bằng giờ theo a[1] - b[1] (-1 trước +1) khắc phục cả hai lỗi.

## Benchmark 1
- Ở k = 10, MinHeap(k) tốn O(n log 10) và O(k) RAM nên nhanh hơn hẳn full sort; sang k = 100.000, log k tiệm cận log n nên khoảng cách với sort thu hẹp. Trên 8.000 số bằng nhau, Lomuto 2 phần suy biến O(n^2) còn phân hoạch 3 phần chạy gọn một lượt O(n).

## Benchmark 2
- Ở n = 1.500, sorted+splice chạy ngang ngửa hai heap nhờ hằng số dịch mảng nhỏ trong V8. Tới n = 40.000, chi phí dịch mảng O(n^2) tăng vọt trong khi hai heap giữ mượt tốc độ O(n log n).

## Benchmark 3
- Khi tăng n lên 4 lần (2.000 -&gt; 8.000), bruteMinRooms chậm đi khoảng 16-17 lần (đúng O(n^2)), còn heap + đường quét chỉ tăng khoảng 2,7 lần (O(n log n)).

## Benchmark 4
- Vì các trạm xe nằm trong miền số nguyên nhỏ biết trước 0..1000, mảng hiệu bỏ qua bước sắp xếp 200.000 sự kiện để chạy O(n + maxStop). Kỹ thuật này KHÔNG dùng được nếu toạ độ là dấu thời gian rộng (vd Unix ms tới 10^12) vì cấp phát mảng sẽ tràn RAM.</code></pre>
<p><strong>Vì sao chọn các quyết định thiết kế này:</strong></p>
<ul>
  <li><strong>Một lớp <code>MinHeap</code> tổng quát nhận comparator:</strong> chuyển giữa min-heap, max-heap, heap cặp hay heap chỉ số của IPO chỉ cần đổi đúng hàm so sánh — không viết lặp sift-up/sift-down dễ sai dưới áp lực phỏng vấn.</li>
  <li><strong><code>lo.peek() / 2 + hi.peek() / 2</code> và <code>Number.isFinite(x)</code>:</strong> chia trước khi cộng giữ thói quen chống tràn 32-bit khi sang Java (LC 480 test <code>Integer.MAX_VALUE</code>), còn chặn <code>NaN</code>/<code>Infinity</code> ngăn phép so sánh hỏng làm nát cấu trúc heap trong im lặng.</li>
  <li><strong>So sánh tường minh <code>&lt; / &gt;</code> thay cho <code>a - b</code> ở biên cực trị:</strong> an toàn tuyệt đối ở <code>+-2^31</code> (LC 452) và tạo phản xạ dịch thẳng sang <code>Integer.compare</code> / <code>Long.compare</code> trong Java.</li>
  <li><strong>Chạy cả heap lẫn đường quét trong <code>minRoomsRequired</code>:</strong> quy ước <code>-1</code> trước <code>+1</code> (nửa mở) so với <code>+1</code> trước <code>-1</code> (đóng) xử lý chuẩn cả khoảng một điểm <code>[6, 6]</code> mà không cần cộng <code>end + 1</code> (không lo tràn ở max int).</li>
  <li><strong>Trả phòng bận về <code>freeRooms</code> trước khi chọn trong <code>mostBookedLabRoom</code>:</strong> bảo đảm mọi phòng đã trống đều cạnh tranh công bằng bằng số phòng nhỏ nhất thay vì theo giờ kết thúc cũ.</li>
</ul>
<p><strong>Output chạy thật toàn bộ 16 unit test (máy soạn macOS arm64, Node v26.8.1):</strong></p>
<div class="out">✔ Incident 6A — ticket queue drains in priority and FIFO arrival order (0.944833ms)
✔ Incident 6B — rolling median tracks exact sliding-window medians (0.170625ms)
✔ Incident 6C — single-room scheduler keeps maximum non-overlapping bookings (0.113208ms)
✔ Incident 6D — concurrent room counter handles back-to-back and invalid bookings (0.202875ms)
✔ T1.1 MinHeap supports custom comparator, sift-up/sift-down, duplicates &amp; empty pop (1.421458ms)
✔ T1.2 kthLargest (min-heap size k) &amp; kClosestStations (max-heap size k) (0.3465ms)
✔ T1.3 mergeKLogs (O(N log k)) &amp; furthestLabUpgrade (regret min-heap) (0.158583ms)
✔ T2.1 MedianTracker maintains two invariants on streams, negatives &amp; invalid inputs (0.15ms)
✔ T2.2 slidingWindowMedian handles duplicates across boundary &amp; extreme 32-bit ints (0.197667ms)
✔ T2.3 maximizeGrantCapital (IPO two-role heaps) unlocks &amp; picks best profit (0.088167ms)
✔ T3.1 overlaps distinguishes half-open vs closed edges &amp; rejects reversed intervals (0.095041ms)
✔ T3.2 insertMaintenanceWindow merges in one O(n) pass without mutating input (0.13575ms)
✔ T3.3 minRemovalsToFit (LC 435), minPinsClosed (LC 452 +-2^31) &amp; removeCoveredSlots (LC 1288) (0.155917ms)
✔ T4.1 minRoomsRequired agrees between heap &amp; sweep for both half-open and closed modes (0.277291ms)
✔ T4.2 canCarryLabShuttle (difference array) &amp; intersectAvailability (two pointers) (0.192458ms)
✔ T4.3 mostBookedLabRoom (Meeting Rooms III — two heaps: freeRooms + busyRooms) (0.141125ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.890208</div>
<p><strong>Output chạy thật 200 ca đối chiếu &amp; 4 phép đo hiệu năng (máy soạn macOS arm64, Node v26.8.1):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Top-K — Sort vs MinHeap(k) vs Quickselect 3-Way (Lesson 6.1) ---
n=200000 k=    10 | ans=999934 | sort=36.98 ms | heap(k)=12.54 ms | qselect3=2.49 ms
n=200000 k=100000 | ans=500393 | sort=38.02 ms | heap(k)=32.91 ms | qselect3=3.79 ms
all-equal n=8000 | lomuto-2way=16.87 ms | three-way=0.07 ms

--- Benchmark 2: Live Median After Every Add (Lesson 6.2) ---
n= 1500 | copy+sort=113.26 ms | sorted+splice=0.65 ms | two-heaps=0.68 ms
n= 3000 | copy+sort=508.18 ms | sorted+splice=0.53 ms | two-heaps=0.59 ms
n=40000 | copy+sort=(skipped O(n^2 log n)) | sorted+splice=86.42 ms | two-heaps=13.13 ms

--- Benchmark 3: Min Rooms — Brute O(n^2) vs Heap &amp; Sweep O(n log n) (Lesson 6.3) ---
n=2000 | rooms=70 | brute O(n^2)=14.50 ms | heap+sweep=2.97 ms
n=8000 | rooms=240 | brute O(n^2)=248.82 ms | heap+sweep=8.04 ms

--- Benchmark 4: Shuttle Capacity (100,000 trips, stops 0..1000) — Sort Sweep vs Diff Array (Lesson 6.3) ---
n=100000 | ok=true | sort-sweep=61.56 ms | diff-array=7.40 ms</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn rèn độ sâu phỏng vấn mức Medium/Hard? Thử ba mở rộng dưới đây (mỗi ý gắn trực tiếp với đề Hard Chương 6 hoặc phòng thủ backend thật):</p>
<ol>
  <li><strong>Khoảng nhỏ nhất phủ đủ K danh sách (Bài 6.4 — LC 632, Hard):</strong> Viết <code>smallestCoveringRange(lists)</code> cho <code>k</code> mảng số nguyên đã sắp không rỗng. Đẩy phần tử đầu mỗi mảng vào <code>MinHeap</code> đồng thời giữ <code>currentMax</code> đang chạy. Lặp: pop phần tử nhỏ nhất <code>[val, listIdx, itemIdx]</code>, cập nhật khoảng tốt nhất <code>[bestLo, bestHi]</code> (ưu tiên ngắn hơn, bằng độ dài ưu tiên <code>bestLo</code> nhỏ hơn), đẩy phần tử kế của <code>listIdx</code> (cập nhật <code>currentMax</code>). Dừng ngay khi một mảng cạn. <strong>Đạt khi:</strong> <code>[[1,9,17],[4,10,22],[6,11,20]]</code> trả về <code>[9, 11]</code>, <code>[[5,5],[5,5]]</code> trả về <code>[5, 5]</code>, và 50 ca ngẫu nhiên khớp trọng tài vét cạn O(N^2).</li>
  <li><strong>Xếp lịch sự kiện hạn chót sớm nhất trước (Bài 6.4 — LC 1353, Medium):</strong> Viết <code>maxEventsAttended(events)</code> với mỗi sự kiện kéo dài ngày đóng <code>[startDay, endDay]</code>, mỗi ngày dự tối đa một sự kiện. Sắp theo <code>startDay</code>; tăng biến <code>day</code> (nhảy thẳng tới <code>startDay</code> của sự kiện kế khi heap rỗng để đầu vào thưa như <code>[1000000000, 1000000000]</code> vẫn chạy O(n log n)!), đẩy ngày kết thúc của sự kiện mở hôm nay, vứt sự kiện đã hết hạn (<code>end &lt; day</code>), và dự (pop) sự kiện sắp hết hạn nhất. <strong>Đạt khi:</strong> <code>[[1,3],[1,3],[1,3],[2,2],[4,4]]</code> trả về <code>4</code>, đầu vào thưa <code>[[1,1],[1000000000,1000000000]]</code> trả về <code>2</code>, và khi chạy script kiểm đầu vào thưa đó qua <code>child_process.spawnSync(process.execPath, [file], { timeout: 3000 })</code> tiến trình con kết thúc gọn không bị kill (<code>status === 0</code>, <code>error === undefined</code> — lưu ý tuỳ chọn <code>{ timeout }</code> của <code>node:test</code> không ngắt được vòng lặp JS đồng bộ; hoặc chạy bằng <code>node -e</code> rồi bấm Ctrl+C nếu treo quá vài giây).</li>
  <li><strong>Hàng đợi ưu tiên chống bỏ đói (Aging) &amp; có trần kích thước (Bài 6.1 — Bảo mật hệ thống thật):</strong> Xây lớp <code>BoundedAgingQueue(maxSize, ageStepMs, now = Date.now)</code> cho việc chạy nền LabFlow, nhận hàm đồng hồ <code>now()</code> tiêm vào để test tất định. Từ chối khi đầy bằng lỗi có <code>err.code = 'QUEUE_FULL'</code> (giống <code>'day-hang'</code> trong <code>hangDoi.ts</code> của <code>cuongthai.com</code>), bỏ qua mọi trường <code>priority</code> do client tự gửi mà ánh xạ theo vai trò phía máy chủ (<code>'robot' -&gt; 1</code>, <code>'user' -&gt; 2</code>, <code>'background' -&gt; 3</code> — cố ý đổi tên tiếng Anh cho LabFlow từ <code>'robot' / 'nguoi' / 'nen'</code> trong <code>hangDoi.ts</code>). <em>Bẫy thiết kế heap cần tránh:</em> nếu bạn lưu độ ưu tiên hiệu dụng đổi theo đồng hồ dạng <code>base - (now() - enqueuedAtMs) / ageStepMs</code>, khoá của mọi phần tử trôi theo thời gian và làm hỏng bất biến heap trừ khi xây lại cả heap! Hãy nhân với <code>ageStepMs</code> rồi bỏ hằng số chung <code>-now()</code> để thu được <strong>khoá cố định không đổi theo thời gian</strong>: <code>key = base * ageStepMs + enqueuedAtMs</code> (bằng nhau phân xử theo <code>seq</code> tăng dần). Khoá nhỏ hơn ra trước — một việc <code>'background'</code> (<code>base = 3</code>) vào lúc <code>t = 0</code> có <code>key = 3 * ageStepMs</code>, nên khi việc <code>'user'</code> (<code>base = 2</code>) tới sau <code>t &gt; ageStepMs</code> (<code>key &gt; 3 * ageStepMs</code>), việc nền tự nhiên vượt lên trước mà không hề phải đổi khoá trong heap. <strong>Đạt khi:</strong> đẩy vượt <code>maxSize</code> ném <code>QUEUE_FULL</code>, và bộ test <code>node:test</code> dùng đồng hồ giả tiêm vào (<code>let t = 0; () =&gt; t</code>) xác nhận tất định việc <code>'background'</code> vào lúc <code>t = 0</code> vượt lên trước việc <code>'user'</code> vào lúc <code>t = ageStepMs + 1</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Trong dịch vụ backend Node.js và Java thật, cấu trúc dữ liệu Chương 6 nằm ngay dưới lớp hạ tầng chạy mỗi ngày: Node.js lưu mọi <code>setTimeout</code> trong binary heap nội bộ (<code>PriorityQueue</code> có theo dõi vị trí để <code>clearTimeout</code> gỡ giữa heap trong O(log n)); bộ mô phỏng hàng đợi như <code>queueing.ts</code> của <code>cuongthai.com</code> dùng heap kèm số thứ tự <code>seq</code> để bảo toàn FIFO; báo cáo theo lô như <code>flowMetrics.ts</code> cố ý chọn sắp xếp đơn giản cho P50/P85/P95 thay vì vẽ rắn thêm chân bằng hai heap; còn hệ thống đặt phòng thật luôn kiểm <code>end &gt; start</code> ở biên API (như <code>governance.ts</code>) và chặn đặt trùng nguyên tử trong <a href="/courses/postgresql">PostgreSQL</a> bằng <code>tstzrange</code> + <code>EXCLUDE USING gist</code> để hai request đồng thời không thể đua nhau ghi đè.</p>
<p><strong>Các câu phỏng vấn hay gặp &amp; câu trả lời mẫu ngắn gọn:</strong></p>
<ul>
  <li><strong>Câu 1: "Vì sao tìm <code>k</code> phần tử lớn nhất lại dùng min-heap kích thước <code>k</code> — và khi nào quickselect hay sắp xếp thẳng lại tốt hơn?"</strong><br><em>Trả lời mẫu:</em> "Min-heap kích thước <code>k</code> đặt người yếu nhất trong top <code>k</code> lên đỉnh làm người gác cửa, cho thời gian O(n log k), bộ nhớ O(k), và quan trọng nhất là chạy được trên luồng dữ liệu vô hạn. Quickselect (phân hoạch 3 phần + chốt ngẫu nhiên) đạt O(n) trung bình nhưng cần cả mảng trong RAM và xáo mảng. Khi <code>k</code> gần <code>n/2</code> trên mảng tĩnh trong bộ nhớ, sắp xếp thẳng (nhất là <code>Arrays.sort(int[])</code> không đóng hộp của Java) thậm chí có thể nhanh hơn <code>PriorityQueue</code>."</li>
  <li><strong>Câu 2: "Làm sao tính trung vị trực tiếp trên luồng, và thiết kế đổi thế nào nếu 99% số nằm trong <code>[0, 100]</code> hoặc có hàng tỷ sự kiện trên nhiều máy?"</strong><br><em>Trả lời mẫu:</em> "Với luồng số nguyên bất kỳ trong RAM, em ghép max-heap <code>lo</code> và min-heap <code>hi</code> giữ <code>lo &lt;= hi</code> và <code>lo.size === hi.size</code> hoặc <code>hi.size + 1</code>: thêm O(log n), đọc trung vị O(1). Nếu 99% số nằm trong <code>[0, 100]</code>, mảng đếm 101 ngăn cộng hai bộ đếm ngoại lai (hoặc hai heap ngoại lai tí hon) trả lời trong O(1). Ở quy mô hàng tỷ sự kiện phân tán, trung vị chính xác không vừa RAM nên hệ thống thật dùng bản phác thảo xấp xỉ (sketch) như histogram của Prometheus hoặc t-digest."</li>
  <li><strong>Câu 3: "Thuật toán Meeting Rooms II của bạn chạy đúng trong RAM. Ở dịch vụ đặt phòng lab thật, kiểm chồng lấn trong Node.js trước khi <code>INSERT</code> có đủ chặn đặt trùng không?"</strong><br><em>Trả lời mẫu:</em> "Không — kiểm rồi mới chèn ở tầng ứng dụng dính lỗi tranh chấp (race condition): hai request cùng lúc đều thấy phòng trống và cùng chèn vào. Đi làm em kiểm <code>end &gt; start</code> và trần thời lượng ở API, rồi khoá chặt chống chồng lấn ngay trong PostgreSQL bằng cột nửa mở <code>tstzrange</code> với ràng buộc <code>EXCLUDE USING gist (room_id WITH =, during WITH &amp;&amp;)</code>."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Binary heap (đống nhị phân)</span><span class="v">Cây nhị phân đầy đủ lưu trên mảng thường với cha ở <code>(i - 1) &gt;&gt; 1</code> và hai con ở <code>2i + 1</code>, <code>2i + 2</code>; peek O(1), push/pop O(log n).</span></div>
<div class="kv"><span class="k">Gatekeeper heap (heap gác cửa cỡ k)</span><span class="v">Heap ngược chiều giới hạn kích thước <code>k</code> giữ kẻ yếu nhất trên đỉnh để loại ra; thời gian O(n log k), bộ nhớ O(k).</span></div>
<div class="kv"><span class="k">Heap instability &amp; sequence tie-breaker (heap không ổn định &amp; số thứ tự phụ)</span><span class="v">Phép đổi chỗ trong heap làm xáo trộn phần tử cùng độ ưu tiên; gắn thêm số thứ tự <code>seq</code> giữ đúng FIFO.</span></div>
<div class="kv"><span class="k">Two heaps (hai heap trung vị động)</span><span class="v">Max-heap <code>lo</code> cho nửa nhỏ ghép min-heap <code>hi</code> cho nửa lớn để trung vị luôn nằm ở hai đỉnh.</span></div>
<div class="kv"><span class="k">Lazy deletion (xoá lười)</span><span class="v">Ghi phần tử đã hết hạn vào map và chỉ thật sự pop khi nó trồi lên đỉnh qua hàm <code>prune()</code>.</span></div>
<div class="kv"><span class="k">Half-open [s, e) vs closed [s, e] (khoảng nửa mở so với khoảng đóng)</span><span class="v">Quy ước hai khoảng chạm mép có trùng nhau hay không — quyết định dấu <code>&lt;</code> hay <code>&lt;=</code> và thứ tự hoà trên đường quét.</span></div>
<div class="kv"><span class="k">Greedy by earliest end (tham lam theo điểm kết thúc sớm nhất)</span><span class="v">Sắp theo điểm cuối tăng dần giúp chọn được nhiều khoảng không chồng lấn nhất vì khoảng xong sớm nhất chừa lại nhiều chỗ nhất.</span></div>
<div class="kv"><span class="k">Sweep line &amp; difference array (đường quét &amp; mảng hiệu)</span><span class="v">Đổi khoảng thành sự kiện +1/-1; sắp xếp cho toạ độ bất kỳ, hoặc cộng trừ trực tiếp trên mảng O(n + M) khi toạ độ nguyên nhỏ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thuộc lòng lớp <code>MinHeap</code> 25 dòng nhận comparator cho phỏng vấn JS/TS; luôn đổi với con nhỏ hơn khi chìm xuống, ép kiểu số cho độ ưu tiên ngay ở biên API, và gắn tiêu chí phụ <code>seq</code> bất cứ khi nào cần FIFO.</li>
  <li>Chọn công cụ top-k theo bối cảnh: min-heap cỡ <code>k</code> cho <code>k</code> nhỏ hoặc luồng dữ liệu (O(n log k), bộ nhớ O(k)), quickselect phân hoạch 3 phần + chốt ngẫu nhiên cho O(n) trung bình trong RAM, và sắp xếp thẳng khi dữ liệu tĩnh và nhỏ.</li>
  <li>Ghép max-heap <code>lo</code> với min-heap <code>hi</code> cho trung vị động (thêm O(log n), đọc O(1)), thêm map <code>delayed</code> + <code>prune()</code> cho cửa sổ trượt, và dùng hai heap hai vai khi phần tử mở khoá dần theo thời gian hay ngân sách (IPO, Meeting Rooms III).</li>
  <li>Chốt nửa mở <code>[s, e)</code> hay đóng <code>[s, e]</code> ngay từ đầu, từ chối khoảng sai <code>end &lt; start</code>, sắp theo đầu khi gộp/khử phủ (kèm điểm cuối giảm khi khử phủ) và theo cuối khi tham lam chọn nhiều nhất, và ưu tiên mảng hiệu bỏ sắp xếp khi miền toạ độ nhỏ.</li>
  <li>Kiểm chứng mã xoá lười và tham lam khoảng bằng kiểm thử đối chiếu có seed với trọng tài vét cạn — và luôn chặn đặt phòng trùng ở tầng cơ sở dữ liệu chứ không chỉ trong bộ nhớ Node.js.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về bộ test tích hợp, lọc --test-name-pattern và reporter spec dùng xuyên suốt bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript (Array.prototype.sort, Map &amp; Int32Array)</span><span class="lc-sub">Tra cứu comparator sắp xếp ổn định, Map dùng cho xoá lười và mảng định kiểu Int32Array cho mảng hiệu đường quét.</span></span>
</a>
</div>
`,
};
