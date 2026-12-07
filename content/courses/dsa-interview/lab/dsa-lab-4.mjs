/**
 * dsa-interview — 🧪 Lab 4 — LabFlow Search, Ring-Log, Peak & Capacity Engine (Binary Search) / 🧪 Lab 4 — Bộ tìm kiếm, nhật ký vòng, dò đỉnh & sức chứa LabFlow (Tìm kiếm nhị phân)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-4.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-4/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 4 — LabFlow Search, Ring-Log, Peak & Capacity Engine (Binary Search)|||🧪 Lab 4 — Bộ tìm kiếm, nhật ký vòng, dò đỉnh & sức chứa LabFlow (Tìm kiếm nhị phân)",
  slug: "dsa-lab-4",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 4: dùng duy nhất khuôn bất biến firstTrue trên [lo, hi) để cài đặt 12 mô-đun tìm kiếm nhị phân cho LabFlow (cận, lịch sử cấu hình, nhật ký vòng, dò đỉnh, ma trận, không gian đáp án, tìm phi mã), vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Hands-on Lab 4 · Binary Search</span>
<h2>Build and debug the LabFlow Search, Ring-Log, Peak &amp; Capacity Engine</h2>
<p class="lead">Binary search fits in eight lines, yet a single off-by-one bound, a JavaScript <code>&gt;&gt; 1</code> bitwise overflow, a hidden duplicate in a rotated buffer, or a broken greedy check silently corrupts production data or times out an interview submission. In this lab, you will build 12 Chapter 4 functions and data structures for LabFlow from ONE single invariant template (<code>firstTrue</code> on half-open <code>[lo, hi)</code>), diagnose and patch 4 realistic incidents, and prove your speedups with 200 differential trials and 4 real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 4 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for booking university labs, lending hardware, and collecting IoT telemetry), your team ships four search and capacity-planning capabilities modelled directly after real production code in <code>cuongthai.com</code> and classic backend OJT / Intern <strong>Online Assessments (OA)</strong>: sorted booking-slot bounds &amp; append-only config history (mirroring <code>BangPhuDe.tsx</code> and <code>sqlDesign/lexer.ts</code>), rotated IoT ring-buffer logs, server throughput peak tuning &amp; 2D seat/metric lookups, answer-space schedulers for R2 uploads and daily batch workers, and a galloping OOM batch-size prober plus PDF title fitter (mirroring the 6 GB VPS OOM history and <code>reportBuilder.ts</code>).</p>
<p>Plan for <strong>90–120 minutes</strong> (or split cleanly into <strong>2 sessions</strong>: Session 1 for Tasks 1–4 until <code>lab4.test.mjs</code> is 12/12 green, Session 2 for Tasks 5–6). Every single task practises a core lesson of Chapter 4: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">4.1 Binary search: one invariant template for every variant</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-2-xoay">4.2 Rotated arrays, peaks and matrices: binary search when data is not fully sorted</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">4.3 Binary search on the answer space: minimum speed, capacity and days</a>, and the mixed problems in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">4.4 Practice set 4</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Template &amp; Bounds</span><span class="lz-v">Write ONE <code>firstTrue(lo, hi, ok)</code> template, layer <code>lowerBound</code> / <code>upperBound</code> / booking-slot range (LC 704, 35, 34), an append-only timestamp store (LC 981), and sort-once compatible device counts (LC 2300 — Lessons 4.1 &amp; 4.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Rotated, Peak, 2D</span><span class="lz-v">Find the oldest entry in a rotated ring-log with duplicate trimming (LC 153 / 154), search distinct rotated logs in two passes (LC 33), tune server throughput peaks (LC 162), and distinguish virtual-1D matrix search (LC 74) from O(m + n) staircase walk (LC 240 — Lesson 4.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · Answer Space</span><span class="lz-v">Apply the 4-step recipe to minimum R2 upload rate (LC 875), minimum daily batch capacity (LC 1011 / 410), and maximize-the-minimum sensor spacing via <code>firstTrue(!ok) - 1</code> (LC 1552 — Lessons 4.3 &amp; 4.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Galloping &amp; Pairs</span><span class="lz-v">Probe an unknown GPU/VPS OOM batch ceiling with exponential (galloping) search + <code>firstTrue</code>, locate an unpaired sensor ID on pair indices (LC 540), and fit PDF report titles like <code>cuongthai.com</code>'s <code>reportBuilder.ts</code> (Lessons 4.3 &amp; 4.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Patch 4 Incidents</span><span class="lz-v">Diagnose and fix 4 real Chapter 4 bugs in <code>incident-buggy.mjs</code>: an infinite-loop off-by-one, a JavaScript 32-bit <code>&gt;&gt; 1</code> overflow at 2.1 billion, a rotated duplicate blind spot, and a broken greedy check with wrong lower bound.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing</span><span class="lz-v">Write the brute-force capacity referee and custom edge cases in <code>bench.mjs</code>, pass 200 seeded differential trials, and measure linear vs binary lookups, rotated duplicate degradation, answer-space speedups, and galloping probe counts.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> picture <em>binary search</em> as looking up your name on an A–Z exam-room list posted outside the hall — every check asks one yes/no question ("is this row &gt;= my name?") along a row of <code>F…F T…T</code> answers and throws away half the remaining list; picture a <em>rotated ring-log</em> as a dashcam SD card that overwrites the oldest clip once full, so timestamps climb, drop once at the oldest clip, and climb again; picture <em>peak finding</em> as climbing a foggy mountain range where you can only check whether the next step goes uphill or downhill — stepping uphill always reaches a peak or the edge; picture <em>binary search on the answer</em> as choosing the fewest pages per night to finish 5 subjects in 8 evenings — if 15 pages/night works, 16 also works; and picture <em>galloping search</em> as testing a bookshelf with 1, 2, 4, 8, 16… books until it creaks, then halving only the last doubled bracket.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can write the single half-open <code>[lo, hi)</code> invariant template <code>firstTrue(lo, hi, ok)</code> from memory, explain its invariant aloud, and derive <code>lowerBound</code>, <code>upperBound</code>, and "last &lt;= target" (<code>upperBound - 1</code>) without introducing a second loop style.</li>
  <li>I can apply the exact same <code>firstTrue</code> template to rotated arrays (two passes, plus trailing duplicate trimming), non-monotone peak finding, row-major 2D matrices, pair indices, and text truncation — and recognize when binary search is the <em>wrong</em> tool (LC 240 staircase).</li>
  <li>I can solve both "minimize the maximum" and "maximize the minimum" answer-space problems with the 4-step recipe (name answer → greedy <code>check</code> → 1-sentence monotonicity proof → tight bounds) and probe unknown upper bounds with galloping search.</li>
  <li>I can diagnose classic binary-search production bugs — off-by-one infinite loops, 32-bit bitwise/int midpoint overflow, rotated duplicate attacks, and off-by-one greedy checks — and prove correctness with 200 differential trials plus real measurements.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (finish Tasks 1–4 for 12/12 in <code>lab4.test.mjs</code>, then complete Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab4.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (with at least <strong>2</strong> custom edge cases you added, so <code>N &gt;= 2</code>), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have filled in <code>khoi-dau/NOTES.md</code> (created during Setup with a 4-section template): (1) the hand trace table for <code>bookingSlotRange(slots, 135)</code> plus a 1–2 sentence explanation of the loop invariant, (2) 1–2 sentences on the root cause of each bug in Task 5 (5A–5D), (3) 1–2 sentences on why Benchmark 2 jumped from <code>17</code> steps to <code>100000</code> steps on duplicate input (adversary argument), and (4) 1–2 sentences on why Benchmark 4 needed only <code>20</code> probes for limit <code>541</code> instead of <code>542</code> (and why engineers still back off ~10% on real GPUs/VPS).</li></ul><p><strong>Deliverables (inside <code>khoi-dau/</code>):</strong> <code>lab4.mjs</code>, <code>incident-buggy.mjs</code>, <code>bench.mjs</code>, <code>NOTES.md</code>.</p></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ with a POSIX shell — macOS/Linux Terminal, or Git Bash / WSL on Windows — zero external packages, no <code>npm install</code>, no network required. Every starter file uses native ES modules (<code>.mjs</code>) and Node's built-in <code>node:test</code>. If you prefer rewriting in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 builds require <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below in an empty working directory to create <code>khoi-dau/</code> with all 6 starter files in full (including the <code>NOTES.md</code> template):</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab4.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 4: Binary Search)
// Run tests: node --test --test-reporter=spec lab4.test.mjs

// --- Task 1: One Invariant Template &amp; Boundaries (Lessons 4.1 &amp; 4.4) ---

export function firstTrue(lo, hi, ok) {
  // TODO: return the first integer x in half-open [lo, hi) where ok(x) is true (or hi if none)
  // Maintain the [lo, hi) invariant and use an overflow-safe midpoint
  throw new Error('TODO: implement firstTrue');
}

export function lowerBound(arr, target) {
  // TODO: first index i in [0, arr.length) with arr[i] &gt;= target (delegate to firstTrue)
  throw new Error('TODO: implement lowerBound');
}

export function upperBound(arr, target) {
  // TODO: first index i in [0, arr.length) with arr[i] &gt; target (delegate to firstTrue)
  throw new Error('TODO: implement upperBound');
}

export function bookingSlotRange(timestamps, targetTs) {
  // TODO: return { first, last, count, insertAt } using lowerBound &amp; upperBound
  // When targetTs is absent, return { first: -1, last: -1, count: 0, insertAt } without reading past end
  throw new Error('TODO: implement bookingSlotRange');
}

export class LabConfigTimeline {
  constructor() {
    this.store = new Map();
  }

  set(key, value, timestamp) {
    // TODO: append (timestamp, value) to key's append-only history in O(1) (timestamps strictly increase per key)
    throw new Error('TODO: implement LabConfigTimeline.set');
  }

  get(key, timestamp) {
    // TODO: return the latest value with time &lt;= timestamp in O(log k), or '' if key missing / none &lt;= timestamp
    throw new Error('TODO: implement LabConfigTimeline.get');
  }
}

export function countCompatibleDevices(taskLoads, devicePower, minScore) {
  // TODO: copy and sort devicePower numerically (do NOT mutate input),
  // then for each load count devices with load * power &gt;= minScore in O(log m)
  throw new Error('TODO: implement countCompatibleDevices');
}

// --- Task 2: Rotated Ring-Logs, Peaks &amp; Matrices (Lesson 4.2) ---

export function findRingLogOldestIndex(timestamps) {
  // TODO: return -1 if empty; otherwise return the rotation start (oldest entry) index in a rotated ring-log
  // Must handle wrap-around duplicates (including duplicates of the minimum like [1, 3, 3, 1, 1] -&gt; 3; all-equal -&gt; 0)
  throw new Error('TODO: implement findRingLogOldestIndex');
}

export function searchRotatedDistinct(timestamps, target) {
  // TODO: find target in a rotated array of distinct timestamps in O(log n) using two clean passes over firstTrue
  // Return -1 if absent (do NOT trim the tail — values are distinct)
  throw new Error('TODO: implement searchRotatedDistinct');
}

export function findThroughputPeak(rpsSamples) {
  // TODO: adjacent values are distinct; return any peak index in O(log n) using firstTrue
  // Watch the upper bound so you never read past the last element
  throw new Error('TODO: implement findThroughputPeak');
}

export function searchRoomSeatMatrix(matrix, target) {
  // TODO: row-major globally sorted matrix (LC 74) — search in O(log(rows * cols)) using firstTrue on a virtual 1D index
  throw new Error('TODO: implement searchRoomSeatMatrix');
}

export function searchMetricTableStaircase(matrix, target) {
  // TODO: row-sorted &amp; column-sorted matrix (LC 240) — NOT binary search!
  // Return true iff target exists using an O(m + n) corner walk
  throw new Error('TODO: implement searchMetricTableStaircase');
}

// --- Task 3: Binary Search on the Answer Space (Lessons 4.3 &amp; 4.4) ---

export function minUploadRate(chunkSizes, maxHours) {
  // TODO: LC 875 — minimum integer upload rate so total hours to upload all chunks &lt;= maxHours
  throw new Error('TODO: implement minUploadRate');
}

export function minDailyBatchCapacity(jobWeights, maxDays) {
  // TODO: LC 1011 / LC 410 — minimum daily capacity to process jobs in order within maxDays
  throw new Error('TODO: implement minDailyBatchCapacity');
}

export function maxMinSensorGap(positions, sensorCount) {
  // TODO: LC 1552 — maximum possible minimum distance between sensorCount sensors
  // Do NOT mutate positions; reuse the SAME firstTrue template (no separate "last true" loop)
  throw new Error('TODO: implement maxMinSensorGap');
}

// --- Task 4: Galloping Probe, Pair Search &amp; Title Fitting (Lessons 4.3 &amp; 4.4) ---

export function findMaxSafeBatchSize(isOom) {
  // TODO: unknown upper bound — wrap isOom to count probes, bracket the OOM ceiling by doubling,
  // then narrow with firstTrue; return { maxBatch, probes } (return { maxBatch: 0, probes } if batch 1 already OOMs)
  throw new Error('TODO: implement findMaxSafeBatchSize');
}

export function findUnpairedSensorId(sortedIds) {
  // TODO: LC 540 — every ID appears twice adjacently except one; return the single ID in O(log n) using firstTrue on pair indices
  throw new Error('TODO: implement findUnpairedSensorId');
}

export function fitReportTitle(title, charWidths, maxWidth) {
  // TODO: inspired by cuongthai.com reportBuilder.ts fitText
  // Wrap width measurement to count probes; return { text, probes } with full title if it fits (1 probe),
  // otherwise the longest prefix + '...' fitting &lt;= maxWidth (or '' if even '...' exceeds maxWidth)
  throw new Error('TODO: implement fitReportTitle');
}
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Task 5: Incident module with 4 real Chapter 4 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Incident 5A: Insert slot lookup hangs or returns wrong index for targets past the end (Lesson 4.1)
// Staging symptom: searching a timestamp greater than all existing bookings hits MAX_STEPS guard
export function findInsertSlotBuggy(sortedArr, target) {
  let lo = 0;
  let hi = sortedArr.length - 1;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: infinite loop at lo=' + lo + ', hi=' + hi);
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (sortedArr[mid] &gt;= target) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return lo;
}

// Incident 5B: Release bisector fails on large build numbers (&gt; 2^30) due to JS 32-bit bitwise shift (Lesson 4.1)
// Staging symptom: works on small build IDs, then throws negative mid / STUCK on n = 2_100_000_000
export function findFirstBrokenReleaseBuggy(totalBuilds, isBroken) {
  let lo = 1;
  let hi = totalBuilds;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: exceeded ' + MAX_STEPS + ' steps at lo=' + lo + ', hi=' + hi);
    }
    const mid = (lo + hi) &gt;&gt; 1;
    if (mid &lt; 1) {
      throw new Error('OVERFLOW: negative mid=' + mid + ' from lo=' + lo + ', hi=' + hi);
    }
    if (isBroken(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

// Incident 5C: Rotated ring-log minimum silently returns wrong value when duplicates wrap around (Lesson 4.2)
// Staging symptom: on [4, 4, 4, 2, 4, 4], returns 4 (index 0) instead of 2 (index 3)
export function findRotatedMinBuggy(arr) {
  if (arr.length === 0) return -1;
  let lo = 0;
  let hi = arr.length;
  const last = arr[hi - 1];
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] &lt;= last) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return arr[lo];
}

// Incident 5D: Batch capacity planner under-provisions workers due to wrong lower bound &amp; greedy off-by-one (Lesson 4.3)
// Staging symptom: returns a capacity smaller than the heaviest single job or packs jobs into impossible days
export function minWorkersCapacityBuggy(jobs, maxDays) {
  let lo = 1;
  let hi = 0;
  for (const j of jobs) hi += j;

  const canPack = (cap) =&gt; {
    let days = 0;
    let load = 0;
    for (const j of jobs) {
      if (load + j &gt; cap) {
        days++;
        load = 0;
      } else {
        load += j;
      }
    }
    return days &lt;= maxDays;
  };

  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canPack(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}
EOF
cat &gt; khoi-dau/lab4.test.mjs &lt;&lt;'EOF'
// LabFlow — Unit tests for Tasks 1-4 (12 tests)
// Run all: node --test --test-reporter=spec lab4.test.mjs
// Run one task: node --test --test-reporter=spec --test-name-pattern="^T1" lab4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  firstTrue,
  lowerBound,
  upperBound,
  bookingSlotRange,
  LabConfigTimeline,
  countCompatibleDevices,
  findRingLogOldestIndex,
  searchRotatedDistinct,
  findThroughputPeak,
  searchRoomSeatMatrix,
  searchMetricTableStaircase,
  minUploadRate,
  minDailyBatchCapacity,
  maxMinSensorGap,
  findMaxSafeBatchSize,
  findUnpairedSensorId,
  fitReportTitle,
} from './lab4.mjs';

// --- Task 1 ---

test('T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end', () =&gt; {
  const slots = [100, 120, 120, 120, 150, 180, 180, 210];
  assert.equal(firstTrue(0, slots.length, (i) =&gt; slots[i] &gt;= 120), 1);
  assert.equal(lowerBound(slots, 120), 1);
  assert.equal(upperBound(slots, 120), 4);
  assert.deepEqual(bookingSlotRange(slots, 120), { first: 1, last: 3, count: 3, insertAt: 1 });
  assert.deepEqual(bookingSlotRange(slots, 135), { first: -1, last: -1, count: 0, insertAt: 4 });
  assert.deepEqual(bookingSlotRange(slots, 50), { first: -1, last: -1, count: 0, insertAt: 0 });
  assert.deepEqual(bookingSlotRange(slots, 999), { first: -1, last: -1, count: 0, insertAt: 8 });
  assert.deepEqual(bookingSlotRange([], 120), { first: -1, last: -1, count: 0, insertAt: 0 });
  assert.deepEqual(bookingSlotRange([7], 7), { first: 0, last: 0, count: 1, insertAt: 0 });
});

test('T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries', () =&gt; {
  const cfg = new LabConfigTimeline();
  cfg.set('max_batch', '32', 10);
  cfg.set('max_batch', '64', 25);
  cfg.set('max_batch', '128', 40);
  cfg.set('region', 'ap-sg', 15);

  assert.equal(cfg.get('max_batch', 5), '');
  assert.equal(cfg.get('max_batch', 10), '32');
  assert.equal(cfg.get('max_batch', 24), '32');
  assert.equal(cfg.get('max_batch', 25), '64');
  assert.equal(cfg.get('max_batch', 99), '128');
  assert.equal(cfg.get('region', 14), '');
  assert.equal(cfg.get('region', 15), 'ap-sg');
  assert.equal(cfg.get('unknown_key', 100), '');
});

test('T1.3 countCompatibleDevices: sort once without mutating input and binary search per task', () =&gt; {
  const power = [8, 2, 15, 4, 10];
  const powerCopy = power.slice();
  assert.deepEqual(countCompatibleDevices([5, 1, 10], power, 40), [3, 0, 4]);
  assert.deepEqual(power, powerCopy); // input array must not be mutated
  assert.deepEqual(countCompatibleDevices([100000], [100000, 99999], 10000000000), [1]);
  assert.deepEqual(countCompatibleDevices([3, 6], [10, 2, 100], 12), [2, 3]);
});

// --- Task 2 ---

test('T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates', () =&gt; {
  const ring = [1005, 1009, 1012, 1020, 940, 951, 957, 1001];
  assert.equal(findRingLogOldestIndex(ring), 4);
  assert.equal(findRingLogOldestIndex([10, 20, 30, 40]), 0);
  assert.equal(findRingLogOldestIndex([42]), 0);
  assert.equal(findRingLogOldestIndex([]), -1);
  // Duplicates wrapping around (including duplicates of the minimum itself)
  assert.equal(findRingLogOldestIndex([9, 9, 9, 3, 9]), 3);
  assert.equal(findRingLogOldestIndex([5, 5, 5, 5]), 0);
  assert.equal(findRingLogOldestIndex([6, 8, 2, 2, 2]), 2);
  assert.equal(findRingLogOldestIndex([1, 3, 3, 1, 1]), 3);
  assert.equal(findRingLogOldestIndex([2, 5, 2, 2]), 2);

  // Two-pass search on distinct rotated arrays
  assert.equal(searchRotatedDistinct(ring, 951), 5);
  assert.equal(searchRotatedDistinct(ring, 1009), 1);
  assert.equal(searchRotatedDistinct(ring, 940), 4);
  assert.equal(searchRotatedDistinct(ring, 1001), 7);
  assert.equal(searchRotatedDistinct(ring, 960), -1);
  assert.equal(searchRotatedDistinct([10, 20, 30, 40], 30), 2);
  assert.equal(searchRotatedDistinct([10], 10), 0);
  assert.equal(searchRotatedDistinct([10], 5), -1);
  assert.equal(searchRotatedDistinct([], 5), -1);
});

test('T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing', () =&gt; {
  const isPeak = (a, i) =&gt;
    i &gt;= 0 &amp;&amp;
    i &lt; a.length &amp;&amp;
    (i === 0 || a[i] &gt; a[i - 1]) &amp;&amp;
    (i === a.length - 1 || a[i] &gt; a[i + 1]);

  const multi = [120, 310, 240, 180, 420, 590, 480];
  assert.equal(isPeak(multi, findThroughputPeak(multi)), true);

  const mountain = [50, 190, 460, 720, 510, 230];
  assert.equal(findThroughputPeak(mountain), 3);

  assert.equal(findThroughputPeak([10, 20, 30, 40]), 3);
  assert.equal(findThroughputPeak([40, 30, 20, 10]), 0);
  assert.equal(findThroughputPeak([99]), 0);
});

test('T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk)', () =&gt; {
  const rowMajor = [
    [101, 104, 109, 112],
    [201, 205, 210, 218],
    [302, 311, 320, 335],
  ];
  assert.equal(searchRoomSeatMatrix(rowMajor, 210), true);
  assert.equal(searchRoomSeatMatrix(rowMajor, 101), true);
  assert.equal(searchRoomSeatMatrix(rowMajor, 335), true);
  assert.equal(searchRoomSeatMatrix(rowMajor, 206), false);
  assert.equal(searchRoomSeatMatrix(rowMajor, 500), false);
  assert.equal(searchRoomSeatMatrix([], 101), false);

  // Row-sorted &amp; column-sorted, but NOT globally sorted row-by-row (after 15 comes 5!)
  const table = [
    [2, 6, 10, 15],
    [5, 8, 13, 19],
    [9, 12, 18, 25],
    [14, 20, 24, 30],
  ];
  assert.equal(searchMetricTableStaircase(table, 12), true);
  assert.equal(searchMetricTableStaircase(table, 14), true);
  assert.equal(searchMetricTableStaircase(table, 15), true);
  assert.equal(searchMetricTableStaircase(table, 17), false);
  assert.equal(searchMetricTableStaircase(table, 1), false);
  assert.equal(searchMetricTableStaircase([], 10), false);
});

// --- Task 3 ---

test('T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks', () =&gt; {
  assert.equal(minUploadRate([6, 14, 22, 28, 35], 9), 14);
  assert.equal(minUploadRate([12, 25, 18], 3), 25); // maxHours === chunks.length =&gt; max(chunks)
  assert.equal(minUploadRate([1000000000], 2), 500000000);
  assert.equal(minUploadRate([312884470], 312884469), 2);
});

test('T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general)', () =&gt; {
  const jobs = [12, 7, 15, 9, 6, 11, 8];
  assert.equal(minDailyBatchCapacity(jobs, 3), 25); // [12,7]=19 | [15,9]=24 | [6,11,8]=25
  assert.equal(minDailyBatchCapacity(jobs, 1), 68);
  assert.equal(minDailyBatchCapacity(jobs, jobs.length), 15);
  assert.equal(minDailyBatchCapacity([10, 20, 30, 40], 2), 60);
});

test('T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1', () =&gt; {
  const spots = [18, 4, 31, 7, 25, 12]; // unsorted input!
  const copy = spots.slice();
  assert.equal(maxMinSensorGap(spots, 3), 13); // e.g. 4, 18, 31 =&gt; min gap = min(14, 13) = 13
  assert.deepEqual(spots, copy); // must not mutate input
  assert.equal(maxMinSensorGap([4, 7, 12, 18, 25, 31], 2), 27);
  assert.equal(maxMinSensorGap([4, 7, 12, 18, 25, 31], 6), 3);
  assert.equal(maxMinSensorGap([1, 1000000000, 500000000], 3), 499999999);
});

// --- Task 4 ---

test('T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency', () =&gt; {
  const r1 = findMaxSafeBatchSize((b) =&gt; b &gt; 541);
  assert.equal(r1.maxBatch, 541);
  assert.equal(r1.probes, 20); // 11 doubling probes (1..1024) + 9 binary probes in [513, 1024)

  const r2 = findMaxSafeBatchSize((b) =&gt; b &gt; 1);
  assert.equal(r2.maxBatch, 1);
  assert.equal(r2.probes, 2);

  const r3 = findMaxSafeBatchSize((b) =&gt; b &gt;= 1);
  assert.equal(r3.maxBatch, 0);
  assert.equal(r3.probes, 1);

  const r4 = findMaxSafeBatchSize((b) =&gt; b &gt; 20000);
  assert.equal(r4.maxBatch, 20000);
  assert.ok(r4.probes &lt;= 32, 'expected &lt;= 32 probes, got ' + r4.probes);
});

test('T4.2 findUnpairedSensorId: binary search on pair indices in O(log n)', () =&gt; {
  assert.equal(findUnpairedSensorId([10, 10, 14, 18, 18, 22, 22, 30, 30]), 14);
  assert.equal(findUnpairedSensorId([5, 9, 9, 12, 12]), 5); // unpaired at start
  assert.equal(findUnpairedSensorId([3, 3, 7, 7, 99]), 99); // unpaired at end
  assert.equal(findUnpairedSensorId([42]), 42); // single element
});

test('T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue', () =&gt; {
  const fixed8 = () =&gt; 8;
  const title = 'LabFlow Weekly IoT Audit Report'; // 31 chars =&gt; width 248

  const full = fitReportTitle(title, fixed8, 300);
  assert.equal(full.text, title);
  assert.equal(full.probes, 1);

  const trunc = fitReportTitle(title, fixed8, 120); // '...' = 24px =&gt; 96px left =&gt; 12 chars
  assert.equal(trunc.text, 'LabFlow Week...');
  assert.ok(trunc.probes &lt;= 7, 'expected &lt;= 7 probes, got ' + trunc.probes);

  const tiny = fitReportTitle(title, fixed8, 16); // even '...' (24px) does not fit
  assert.equal(tiny.text, '');

  const variableWidth = (ch) =&gt; (ch === ' ' || ch === 'i' || ch === 'l' || ch === 'I' ? 4 : 10);
  const v = fitReportTitle('LabFlow IoT Summary', variableWidth, 80);
  assert.ok(v.text.endsWith('...'));
  let w = 0;
  for (const ch of v.text) w += variableWidth(ch);
  assert.ok(w &lt;= 80, 'rendered width ' + w + ' exceeded 80');
});
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
// LabFlow — Incident regression tests for Task 5 (4 tests)
// Run: node --test --test-reporter=spec incident.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findInsertSlotBuggy,
  findFirstBrokenReleaseBuggy,
  findRotatedMinBuggy,
  minWorkersCapacityBuggy,
} from './incident-buggy.mjs';

test('Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging', () =&gt; {
  const arr = [10, 25, 40, 55, 70];
  assert.equal(findInsertSlotBuggy(arr, 40), 2);
  assert.equal(findInsertSlotBuggy(arr, 30), 2);
  assert.equal(findInsertSlotBuggy(arr, 5), 0);
  assert.equal(findInsertSlotBuggy(arr, 90), 5);
  assert.equal(findInsertSlotBuggy([], 10), 0);
});

test('Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion', () =&gt; {
  let calls = 0;
  const firstBroken = 1950000000;
  const ans = findFirstBrokenReleaseBuggy(2100000000, (v) =&gt; {
    calls++;
    return v &gt;= firstBroken;
  });
  assert.equal(ans, firstBroken);
  assert.ok(calls &lt;= 32, 'expected &lt;= 32 checks, got ' + calls);
  assert.equal(findFirstBrokenReleaseBuggy(1, () =&gt; true), 1);
});

test('Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search', () =&gt; {
  assert.equal(findRotatedMinBuggy([4, 4, 4, 2, 4, 4]), 2);
  assert.equal(findRotatedMinBuggy([7, 7, 7, 7]), 7);
  assert.equal(findRotatedMinBuggy([5, 8, 9, 1, 1, 3, 5]), 1);
  assert.equal(findRotatedMinBuggy([10, 20, 30]), 10);
});

test('Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day', () =&gt; {
  assert.equal(minWorkersCapacityBuggy([5, 9, 4, 8, 6], 3), 14);
  assert.equal(minWorkersCapacityBuggy([10, 20, 30], 3), 30);
  assert.equal(minWorkersCapacityBuggy([10, 20, 30], 1), 60);
  assert.equal(minWorkersCapacityBuggy([8, 8, 8, 8], 2), 16);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Task 6: Differential testing (200 seeded trials) + 4 Real Benchmarks
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  lowerBound,
  bookingSlotRange,
  findRingLogOldestIndex,
  searchRotatedDistinct,
  minDailyBatchCapacity,
  maxMinSensorGap,
  findMaxSafeBatchSize,
} from './lab4.mjs';

// Seeded PRNG (mulberry32) so every learner sees identical differential test cases
function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

// --- Referees ---

function bruteBookingSlotRange(arr, target) {
  let first = -1;
  let last = -1;
  let insertAt = arr.length;
  for (let i = 0; i &lt; arr.length; i++) {
    if (insertAt === arr.length &amp;&amp; arr[i] &gt;= target) insertAt = i;
    if (arr[i] === target) {
      if (first === -1) first = i;
      last = i;
    }
  }
  return {
    first,
    last,
    count: first === -1 ? 0 : last - first + 1,
    insertAt,
  };
}

function greedyDaysNeeded(weights, cap) {
  let days = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w &gt; cap) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}

// TODO (Task 6.1): implement O(n * sum) brute-force referee for minDailyBatchCapacity
// Start at cap = Math.max(...weights) and increment cap by 1 until greedyDaysNeeded(weights, cap) &lt;= maxDays.
function bruteMinDailyBatchCapacity(weights, maxDays) {
  throw new Error('TODO: implement bruteMinDailyBatchCapacity in bench.mjs');
}

function bruteMaxMinSensorGap(positions, m) {
  const sorted = positions.slice().sort((a, b) =&gt; a - b);
  const span = sorted[sorted.length - 1] - sorted[0];
  for (let g = span; g &gt;= 1; g--) {
    let placed = 1;
    let prev = sorted[0];
    for (let i = 1; i &lt; sorted.length; i++) {
      if (sorted[i] - prev &gt;= g) {
        placed++;
        prev = sorted[i];
      }
    }
    if (placed &gt;= m) return g;
  }
  return 0;
}

// TODO (Task 6.2): add at least 2 custom edge cases of your own for minDailyBatchCapacity
// Format: { label: 'short description', weights: [...], maxDays: k }
const CUSTOM_EDGE_CASES = [
  // Example 1: { label: 'single heavy spike at end', weights: [1, 1, 1, 50], maxDays: 2 },
  // Example 2: { label: 'all equal jobs split evenly', weights: [9, 9, 9, 9, 9, 9], maxDays: 3 },
];

// --- 200 Seeded Differential Trials (50 per algorithm) ---

function runDifferentialTests() {
  const rand = mulberry32(42026);
  let passed = 0;

  // 1) 50 trials: bookingSlotRange vs linear scan
  for (let t = 0; t &lt; 50; t++) {
    const n = Math.floor(rand() * 25);
    const arr = [];
    for (let i = 0; i &lt; n; i++) arr.push(Math.floor(rand() * 15) - 5);
    arr.sort((a, b) =&gt; a - b);
    const target = Math.floor(rand() * 19) - 7;
    assert.deepEqual(bookingSlotRange(arr, target), bruteBookingSlotRange(arr, target));
    passed++;
  }

  // 2) 50 trials: searchRotatedDistinct vs indexOf
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rand() * 25);
    const base = [];
    let cur = Math.floor(rand() * 5);
    for (let i = 0; i &lt; n; i++) {
      cur += 1 + Math.floor(rand() * 4);
      base.push(cur);
    }
    const rot = Math.floor(rand() * n);
    const rotated = base.slice(rot).concat(base.slice(0, rot));
    const target = rand() &lt; 0.7 ? rotated[Math.floor(rand() * n)] : cur + 3;
    assert.equal(searchRotatedDistinct(rotated, target), rotated.indexOf(target));
    passed++;
  }

  // 3) 50 trials: minDailyBatchCapacity vs bruteMinDailyBatchCapacity
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rand() * 14);
    const weights = [];
    for (let i = 0; i &lt; n; i++) weights.push(1 + Math.floor(rand() * 20));
    const maxDays = 1 + Math.floor(rand() * n);
    assert.equal(minDailyBatchCapacity(weights, maxDays), bruteMinDailyBatchCapacity(weights, maxDays));
    passed++;
  }

  // 4) 50 trials: maxMinSensorGap vs bruteMaxMinSensorGap
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rand() * 10);
    const set = new Set();
    while (set.size &lt; n) set.add(1 + Math.floor(rand() * 40));
    const positions = [...set];
    // Shuffle deterministically
    for (let i = positions.length - 1; i &gt; 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = positions[i];
      positions[i] = positions[j];
      positions[j] = tmp;
    }
    const m = 2 + Math.floor(rand() * (n - 1));
    assert.equal(maxMinSensorGap(positions, m), bruteMaxMinSensorGap(positions, m));
    passed++;
  }

  console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

  assert.ok(
    CUSTOM_EDGE_CASES.length &gt;= 2,
    'Add at least 2 custom edge cases to CUSTOM_EDGE_CASES in bench.mjs'
  );
  for (const tc of CUSTOM_EDGE_CASES) {
    assert.equal(
      minDailyBatchCapacity(tc.weights, tc.maxDays),
      bruteMinDailyBatchCapacity(tc.weights, tc.maxDays),
      'Custom edge case failed: ' + tc.label
    );
  }
  console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

// --- 4 Real Benchmarks ---

function benchLinearVsBinary() {
  console.log('--- Benchmark 1: Linear scan vs Binary search (200 lookups each) ---');
  for (const n of [1000, 100000, 5000000]) {
    const arr = new Int32Array(n);
    for (let i = 0; i &lt; n; i++) arr[i] = i * 2;
    const queries = [];
    for (let q = 0; q &lt; 200; q++) queries.push(Math.floor(((q + 1) * n) / 201) * 2);

    // Count exact comparisons + wall time for linear scan
    let linCmp = 0;
    const t0 = performance.now();
    for (const x of queries) {
      for (let i = 0; i &lt; n; i++) {
        linCmp++;
        if (arr[i] &gt;= x) break;
      }
    }
    const linMs = performance.now() - t0;

    // Count exact comparisons + wall time for binary search
    let binCmp = 0;
    const t1 = performance.now();
    for (const x of queries) {
      let lo = 0;
      let hi = n;
      while (lo &lt; hi) {
        binCmp++;
        const mid = lo + Math.floor((hi - lo) / 2);
        if (arr[mid] &gt;= x) hi = mid;
        else lo = mid + 1;
      }
    }
    const binMs = performance.now() - t1;

    // Also sanity-check exported lowerBound on last query
    assert.equal(lowerBound(arr, queries[199]), queries[199] / 2);

    console.log(
      'n=' +
        String(n).padStart(7) +
        ' | linear avgCmp=' +
        (linCmp / queries.length).toFixed(1).padStart(9) +
        ' (' +
        linMs.toFixed(2).padStart(7) +
        ' ms)' +
        ' | binary avgCmp=' +
        (binCmp / queries.length).toFixed(1).padStart(4) +
        ' (' +
        binMs.toFixed(2).padStart(5) +
        ' ms)'
    );
  }
}

function benchRotatedAdversary() {
  console.log('--- Benchmark 2: Rotated ring-log distinct vs duplicate adversary (n=100000) ---');
  const n = 100000;
  const pivot = 63421;
  const distinct = new Int32Array(n);
  for (let i = 0; i &lt; n; i++) distinct[(i + pivot) % n] = i * 2;

  const dup = new Int32Array(n).fill(7);
  dup[1] = 2; // worst case: trailing trim must strip n - 2 duplicates

  const countSteps = (arr) =&gt; {
    let steps = 0;
    let hi = arr.length;
    while (hi &gt; 1 &amp;&amp; arr[hi - 1] === arr[0]) {
      hi--;
      steps++;
    }
    let lo = 0;
    const last = arr[hi - 1];
    while (lo &lt; hi) {
      steps++;
      const mid = lo + Math.floor((hi - lo) / 2);
      if (arr[mid] &lt;= last) hi = mid;
      else lo = mid + 1;
    }
    return { idx: lo, steps };
  };

  const t0 = performance.now();
  const dRes = countSteps(distinct);
  const dMs = performance.now() - t0;
  assert.equal(findRingLogOldestIndex(distinct), pivot);
  assert.equal(dRes.idx, pivot);

  const t1 = performance.now();
  const aRes = countSteps(dup);
  const aMs = performance.now() - t1;
  assert.equal(findRingLogOldestIndex(dup), 1);
  assert.equal(aRes.idx, 1);

  console.log(
    'distinct rotated | idx=' +
      dRes.idx +
      ' | steps=' +
      String(dRes.steps).padStart(6) +
      ' | time=' +
      dMs.toFixed(3) +
      ' ms'
  );
  console.log(
    'duplicate attack | idx=' +
      aRes.idx +
      '     | steps=' +
      String(aRes.steps).padStart(6) +
      ' | time=' +
      aMs.toFixed(3) +
      ' ms'
  );
}

function benchAnswerSpace() {
  console.log('--- Benchmark 3: Answer-space search linear vs binary (n=400 jobs, maxDays=4) ---');
  const rand = mulberry32(9901);
  const weights = [];
  for (let i = 0; i &lt; 400; i++) weights.push(50 + Math.floor(rand() * 200));
  const maxDays = 4;

  let maxW = 0;
  let totalW = 0;
  for (const w of weights) {
    if (w &gt; maxW) maxW = w;
    totalW += w;
  }

  let linChecks = 0;
  const t0 = performance.now();
  let linAns = maxW;
  while (true) {
    linChecks++;
    if (greedyDaysNeeded(weights, linAns) &lt;= maxDays) break;
    linAns++;
  }
  const linMs = performance.now() - t0;

  let binChecks = 0;
  const t1 = performance.now();
  let lo = maxW;
  let hi = totalW;
  while (lo &lt; hi) {
    binChecks++;
    const mid = lo + Math.floor((hi - lo) / 2);
    if (greedyDaysNeeded(weights, mid) &lt;= maxDays) hi = mid;
    else lo = mid + 1;
  }
  const binMs = performance.now() - t1;

  assert.equal(minDailyBatchCapacity(weights, maxDays), linAns);
  assert.equal(lo, linAns);

  console.log(
    'ans=' +
      linAns +
      ' | linear checks=' +
      String(linChecks).padStart(5) +
      ' (' +
      linMs.toFixed(2) +
      ' ms) | binary checks=' +
      String(binChecks).padStart(2) +
      ' (' +
      binMs.toFixed(3) +
      ' ms)'
  );
}

function benchGallopingProbe() {
  console.log('--- Benchmark 4: GPU/VPS OOM batch probing linear vs galloping ---');
  for (const limit of [541, 20000]) {
    const linProbes = limit + 1; // tries 1, 2, ..., limit (ok), limit+1 (OOM)
    const gal = findMaxSafeBatchSize((b) =&gt; b &gt; limit);
    assert.equal(gal.maxBatch, limit);
    console.log(
      'OOM limit=' +
        String(limit).padStart(5) +
        ' | linear probes=' +
        String(linProbes).padStart(5) +
        ' | galloping+binary probes=' +
        String(gal.probes).padStart(2)
    );
  }
}

runDifferentialTests();
benchLinearVsBinary();
benchRotatedAdversary();
benchAnswerSpace();
benchGallopingProbe();
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 4 Notes (LabFlow — Chapter 4: Binary Search)

## 1. Task 1 — Hand trace: bookingSlotRange(slots, 135) &amp; Loop Invariant

Array: slots = [100, 120, 120, 120, 150, 180, 180, 210] (n = 8)
Query: lowerBound(slots, 135) = firstTrue(0, 8, (i) =&gt; slots[i] &gt;= 135)

| Step | lo | hi | mid | slots[mid] | ok (slots[mid] &gt;= 135) | Update |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 8 | 4 | 150 | T | hi = 4 |
| 2 | ? | ? | ? | ? | ? | ? |
| 3 | ? | ? | ? | ? | ? | ? |
| Stop | ? | ? | - | - | lo === hi -&gt; insertAt = ?, first = ? | return lo |

Loop invariant (1-2 sentences in your own words):
- TODO:

## 2. Task 5 — Root causes (Incidents 5A-5D)

- Incident 5A (findInsertSlotBuggy): TODO
- Incident 5B (findFirstBrokenReleaseBuggy): TODO
- Incident 5C (findRotatedMinBuggy): TODO
- Incident 5D (minWorkersCapacityBuggy): TODO

## 3. Task 6 — Benchmark 2 (Rotated duplicate adversary: 17 vs 100000 steps)

- TODO:

## 4. Task 6 — Benchmark 4 (Galloping OOM probe: 20 vs 542 probes &amp; ~10% safety margin)

- TODO:
EOF</code></pre>
<p>Verify the folder layout inside <code>khoi-dau/</code>:</p>
<pre><code class="language-text">khoi-dau/
  lab4.mjs           # 12 exports with TODO markers (Tasks 1-4)
  incident-buggy.mjs # 4 real Chapter 4 staging bugs to diagnose &amp; patch (Task 5)
  lab4.test.mjs      # 12 unit tests covering Tasks 1-4 (node:test)
  incident.test.mjs  # 4 regression tests for Task 5
  bench.mjs          # 200 seeded differential trials + 4 real benchmarks (Task 6)
  NOTES.md           # 4-section notes template (Task 1 trace, Task 5, Benchmark 2 &amp; 4)</code></pre>
<p>Move into <code>khoi-dau/</code> and run the starter test suite once to confirm everything is wired up (all 12 tests should fail with <code>TODO</code> errors):</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab4.test.mjs</code></pre>
<div class="out">✖ T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end (1.094167ms)
✖ T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries (0.104459ms)
✖ T1.3 countCompatibleDevices: sort once without mutating input and binary search per task (0.074708ms)
✖ T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates (0.075833ms)
✖ T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing (0.063959ms)
✖ T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk) (0.060125ms)
✖ T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks (0.060459ms)
✖ T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general) (0.114083ms)
✖ T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1 (0.078833ms)
✖ T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency (0.119375ms)
✖ T4.2 findUnpairedSensorId: binary search on pair indices in O(log n) (0.070333ms)
✖ T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue (0.085ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.2715
…</div>
<p class="note-ct">Millisecond timings inside <code>node --test</code> were recorded on the authoring machine (macOS arm64, Node v26.8.1) and will vary slightly on your machine; every <strong>Done when</strong> criterion checks pass/fail counts and deterministic algorithmic metrics, never raw milliseconds.</p>

<h3>🛠 Tasks</h3>

<h4>Task 1 — One Invariant Template &amp; Boundaries (Lessons 4.1 &amp; 4.4)</h4>
<p><strong>Why this step:</strong> In <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Lesson 4.1</a> you saw that every classic boundary question — LC 704, LC 35, LC 34, and the subtitle lookup in <code>BangPhuDe.tsx</code> — collapses into ONE loop when you keep the half-open invariant <code>[lo, hi)</code> ("everything left of <code>lo</code> is F; everything from <code>hi</code> on is T"). In <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">Lesson 4.4</a> you extended that same template to append-only timelines (LC 981) and sort-once multi-query counting (LC 2300).</p>
<p><strong>What to build in <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>firstTrue(lo, hi, ok)</code>: find the smallest integer in half-open <code>[lo, hi)</code> where <code>ok</code> returns true (or <code>hi</code> if none). Keep the loop invariant intact and use an overflow-safe midpoint calculation.</li>
  <li><code>lowerBound(arr, target)</code> and <code>upperBound(arr, target)</code>: delegate directly to <code>firstTrue</code> for the first index <code>&gt;= target</code> and the first index <code>&gt; target</code> (no duplicated <code>while</code> loop).</li>
  <li><code>bookingSlotRange(timestamps, targetTs)</code>: combine <code>lowerBound</code> and <code>upperBound</code> to return <code>{ first, last, count, insertAt }</code>. When <code>targetTs</code> is absent (including empty arrays and targets past the end), return <code>{ first: -1, last: -1, count: 0, insertAt }</code> without reading out of bounds.</li>
  <li><code>LabConfigTimeline</code>: <code>set(key, value, timestamp)</code> appends to per-key parallel <code>times</code>/<code>values</code> arrays in O(1); <code>get(key, timestamp)</code> returns the most recent value at or before <code>timestamp</code> in O(log k) using <code>firstTrue</code>, or <code>''</code> if the key is missing or every stored timestamp is later than <code>timestamp</code>.</li>
  <li><code>countCompatibleDevices(taskLoads, devicePower, minScore)</code>: copy and numerically sort <code>devicePower</code> once (never mutate caller input and never call parameterless <code>.sort()</code>!), then binary-search with <code>firstTrue</code> per task load to count how many devices achieve <code>load * power &gt;= minScore</code>.</li>
</ul>
<p><strong>Hand trace &amp; invariant check (fill in section 1 of <code>khoi-dau/NOTES.md</code>):</strong> before moving past Task 1, trace <code>lowerBound(slots, 135)</code> inside <code>bookingSlotRange(slots, 135)</code> for <code>slots = [100, 120, 120, 120, 150, 180, 180, 210]</code> (<code>n = 8</code>) by hand. Row 1 is filled as a sample; complete Steps 2–3, the stopping row, and write 1–2 sentences stating the loop invariant in your own words (what holds left of <code>lo</code>, from <code>hi</code> onward, and why returning <code>lo</code> is exact when <code>lo === hi</code>):</p>
<table>
<thead><tr><th>Step</th><th><code>lo</code></th><th><code>hi</code></th><th><code>mid</code></th><th><code>slots[mid]</code></th><th><code>ok</code> (<code>&gt;= 135</code>)</th><th>Update</th></tr></thead>
<tbody>
<tr><td>1 (sample)</td><td><code>0</code></td><td><code>8</code></td><td><code>4</code></td><td><code>150</code></td><td><code>T</code></td><td><code>hi = 4</code></td></tr>
<tr><td>2</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td></tr>
<tr><td>3</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td></tr>
<tr><td>Stop</td><td>?</td><td>?</td><td>—</td><td>—</td><td><code>lo === hi</code> → <code>insertAt = ?</code>, <code>first = ?</code></td><td>return <code>lo</code></td></tr>
</tbody>
</table>
<p>Run the Task 1 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1" lab4.test.mjs</code></pre>
<p><strong>Expected output</strong> (timings in ms will differ on your machine):</p>
<div class="out">✔ T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end (1.6665ms)
✔ T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries (0.136125ms)
✔ T1.3 countCompatibleDevices: sort once without mutating input and binary search per task (0.153291ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.661167</div>
<p><strong>Done when:</strong> <code>T1.1</code>, <code>T1.2</code>, and <code>T1.3</code> all show <code>pass 3</code>, <code>fail 0</code>, every function calls <code>firstTrue</code> without duplicating the <code>while</code> loop, and section 1 of <code>khoi-dau/NOTES.md</code> has the completed trace table plus your 1–2 sentence invariant explanation.</p>

<h4>Task 2 — Rotated Ring-Logs, Throughput Peaks &amp; 2D Matrices (Lesson 4.2)</h4>
<p><strong>Why this step:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-2-xoay">Lesson 4.2</a> proved that binary search does NOT require a sorted array — it only needs a local yes/no predicate with an <code>F -&gt; T</code> boundary. Just as importantly, it showed two places where naive binary search breaks: rotated arrays with duplicates (requiring tail trimming and accepting O(n) worst case) and row/column-sorted matrices (LC 240, where an O(m + n) staircase walk beats row-major binary search).</p>
<p><strong>What to build in <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>findRingLogOldestIndex(timestamps)</code> (LC 153 / 154): return <code>-1</code> if empty; otherwise return the <em>rotation start (oldest entry) index</em> where the circular non-decreasing order begins (or <code>0</code> if all elements are equal, since every rotation looks identical). Watch out for wrap-around duplicates — including when copies of the <em>minimum</em> itself wrap across both ends, such as <code>[1, 3, 3, 1, 1]</code> (oldest index is <code>3</code>, reading <code>1, 1, 1, 3, 3</code>) or <code>[2, 5, 2, 2]</code> (oldest index is <code>2</code>): trimming trailing copies of <code>timestamps[0]</code> alone would strip those wrapped minimums unless you check whether the remaining element right before the trimmed tail is strictly greater than <code>timestamps[0]</code>!</li>
  <li><code>searchRotatedDistinct(timestamps, target)</code> (LC 33): all timestamps are distinct (do <em>not</em> trim the tail). Use the clear two-pass strategy from Lesson 4.2 — Pass 1 locates the rotation pivot with <code>firstTrue</code>; Pass 2 runs <code>firstTrue</code> on whichever sorted half can contain <code>target</code>, then verifies an exact match or returns <code>-1</code>.</li>
  <li><code>findThroughputPeak(rpsSamples)</code> (LC 162): adjacent values are distinct; return any peak index in O(log n) using <code>firstTrue</code> on a local slope comparison, choosing the upper bound carefully so you never read past the last element.</li>
  <li><code>searchRoomSeatMatrix(matrix, target)</code> (LC 74): treat the globally row-major sorted <code>rows * cols</code> matrix as one virtual 1D array and search with <code>firstTrue</code> in O(log(rows * cols)).</li>
  <li><code>searchMetricTableStaircase(matrix, target)</code> (LC 240): rows and columns are each sorted, but rows do NOT continue globally from the previous row. Do NOT use binary search — eliminate one row or column per step in O(m + n) from a corner.</li>
</ul>
<p>Run the Task 2 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2" lab4.test.mjs</code></pre>
<p><strong>Expected output</strong> (timings in ms will differ on your machine):</p>
<div class="out">✔ T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates (1.129834ms)
✔ T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing (0.122334ms)
✔ T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk) (0.132541ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.74425</div>
<p><strong>Done when:</strong> <code>T2.1</code>, <code>T2.2</code>, and <code>T2.3</code> report <code>pass 3</code>, <code>fail 0</code>, including wrap-around duplicates like <code>[9, 9, 9, 3, 9] -&gt; 3</code>, <code>[1, 3, 3, 1, 1] -&gt; 3</code>, and <code>[2, 5, 2, 2] -&gt; 2</code>, plus non-row-major matrices.</p>

<h4>Task 3 — Binary Search on the Answer Space (Lessons 4.3 &amp; 4.4)</h4>
<p><strong>Why this step:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Lesson 4.3</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">Lesson 4.4</a> turn tough optimization problems into 20 lines of code by searching the space of candidate answers rather than array indices. Follow the four-step recipe before coding each function:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Name the answer x</span><span class="lz-d">Write what x is: upload rate, daily batch capacity, or minimum sensor gap.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write O(n) check(x)</span><span class="lz-d">Greedy simulation returning true/false — never binary search inside check(x).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Prove monotonicity</span><span class="lz-d">One sentence: if x works, does x + 1 work (F…F T…T) or does x - 1 work (T…T F…F)?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Tight [lo, hi) + firstTrue</span><span class="lz-d">Pick tight bounds where <code>hi</code> is a known <code>T</code>; for max-of-min, flip the predicate into <code>F…F T…T</code> so you stay on the same template.</span></div>
</div>

<p><strong>What to build in <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>minUploadRate(chunkSizes, maxHours)</code> (LC 875): find the smallest integer upload rate (MB/hour) so uploading every chunk (each chunk takes whole hours rounded up) finishes within <code>maxHours</code>. Choose tight bounds where the upper bound is already guaranteed feasible.</li>
  <li><code>minDailyBatchCapacity(jobWeights, maxDays)</code> (LC 1011 / LC 410): find the smallest daily worker capacity that completes all jobs in their given order within <code>maxDays</code>. Write a clean O(n) greedy packer for <code>check(cap)</code> and pick tight bounds so no single job exceeds capacity.</li>
  <li><code>maxMinSensorGap(positions, sensorCount)</code> (LC 1552): place <code>sensorCount</code> sensors at available coordinates so the smallest distance between any two sensors is as large as possible. Do not mutate <code>positions</code>; sort a copy, write a greedy placement check, and reuse the SAME <code>firstTrue</code> template (no separate "last true" loop).</li>
</ul>
<p>Run the Task 3 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3" lab4.test.mjs</code></pre>
<p><strong>Expected output</strong> (timings in ms will differ on your machine):</p>
<div class="out">✔ T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks (0.634084ms)
✔ T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general) (0.138958ms)
✔ T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1 (0.468291ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 78.180833</div>
<p><strong>Done when:</strong> <code>T3.1</code>, <code>T3.2</code>, and <code>T3.3</code> report <code>pass 3</code>, <code>fail 0</code>, and <code>maxMinSensorGap</code> reuses <code>firstTrue</code> rather than writing a separate "last true" loop.</p>

<h4>Task 4 — Galloping OOM Probe, Pair Index Search &amp; PDF Title Fitting (Lessons 4.3 &amp; 4.4)</h4>
<p><strong>Why this step:</strong> Real engineering problems rarely hand you a neat upper bound <code>hi</code> or a sorted value array. In <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Lesson 4.3</a> you saw two production uses: (1) probing the maximum batch size before OOM (just like protecting <code>cuongthai.com</code>'s 6 GB VPS from <code>Exited (137)</code> kills) via exponential/galloping search, and (2) truncating PDF report titles in <code>src/services/work/reportBuilder.ts</code> (<code>fitText</code>). In <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">Lesson 4.4</a> you searched pair indices (LC 540) to find an unpaired ID in O(log n).</p>
<p><strong>What to build in <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>findMaxSafeBatchSize(isOom)</code>: wrap <code>isOom</code> so every call increments a <code>probes</code> counter. Handle the case where batch size <code>1</code> already OOMs (return <code>maxBatch: 0</code>); otherwise bracket the unknown ceiling by doubling (<code>1, 2, 4, 8, …</code>) until you hit OOM, then narrow ONLY the last doubled interval with <code>firstTrue</code> and return <code>{ maxBatch, probes }</code>. For limit <code>541</code>, an exact galloping + binary search takes <code>20</code> probes!</li>
  <li><code>findUnpairedSensorId(sortedIds)</code> (LC 540): every sensor ID appears twice adjacently except one single ID. Use <code>firstTrue</code> over pair indices (not raw array indices) to locate and return the unpaired ID in O(log n) without reading out of bounds on the final lone element.</li>
  <li><code>fitReportTitle(title, charWidths, maxWidth)</code>: wrap width measurement to count <code>probes</code>. If the full title already fits within <code>maxWidth</code>, return it in 1 probe; otherwise use <code>firstTrue</code> to find the longest prefix that fits with <code>'...'</code> appended (or <code>''</code> if even <code>'...'</code> exceeds <code>maxWidth</code>), returning <code>{ text, probes }</code>.</li>
</ul>
<p>Run the Task 4 tests (and then all 12 tests in <code>lab4.test.mjs</code>):</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4" lab4.test.mjs</code></pre>
<p><strong>Expected output</strong> (timings in ms will differ on your machine):</p>
<div class="out">✔ T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency (0.635625ms)
✔ T4.2 findUnpairedSensorId: binary search on pair indices in O(log n) (0.085333ms)
✔ T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue (0.157916ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.592</div>
<p><strong>Done when:</strong> <code>T4.1</code>, <code>T4.2</code>, and <code>T4.3</code> report <code>pass 3</code>, <code>fail 0</code>, and running <code>node --test --test-reporter=spec lab4.test.mjs</code> passes all <strong>12/12</strong> tests.</p>

<h4>Task 5 — Incident Response: Diagnose &amp; Patch 4 Chapter 4 Bugs (<code>incident-buggy.mjs</code>)</h4>
<p><strong>Why this step:</strong> On the job and during code reviews, you rarely write binary search from an empty file — you diagnose subtle off-by-one hangs, overflow failures at scale, and broken greedy predicates in existing code. Run the incident suite BEFORE editing anything to inspect all 4 real failure traces:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Expected failing output before patching:</strong></p>
<div class="out">✖ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.419833ms)
✖ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.090292ms)
✖ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.606875ms)
✖ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (0.5485ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.164542
…
✖ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.419833ms)
  Error: STUCK: infinite loop at lo=1, hi=2
…
✖ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.090292ms)
  Error: OVERFLOW: negative mid=-572483648 from lo=1050000001, hi=2100000000
…
✖ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.606875ms)
  4 !== 2
…
✖ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (0.5485ms)
  5 !== 14</div>
<p>Inspect each failure in <code>incident-buggy.mjs</code>, fix all 4 functions, and fill in section 2 of <code>khoi-dau/NOTES.md</code> with a 1–2 sentence root-cause note for each incident:</p>
<ol>
  <li><strong>Incident 5A (<code>findInsertSlotBuggy</code> — Lesson 4.1):</strong> fails with <code>STUCK: infinite loop at lo=1, hi=2</code> (and cannot return <code>arr.length</code> for targets past the end). Fix both the initial <code>hi</code> bound and the <code>else</code> branch.</li>
  <li><strong>Incident 5B (<code>findFirstBrokenReleaseBuggy</code> — Lesson 4.1):</strong> fails with <code>OVERFLOW: negative mid=-572483648 from lo=1050000001, hi=2100000000</code> because JS bitwise <code>&gt;&gt; 1</code> coerces the sum to a 32-bit signed integer. Switch to the overflow-safe midpoint formula.</li>
  <li><strong>Incident 5C (<code>findRotatedMinBuggy</code> — Lesson 4.2):</strong> silently returns <code>4</code> instead of <code>2</code> on <code>[4, 4, 4, 2, 4, 4]</code> because every element satisfies <code>&lt;= 4</code>. Trim trailing copies of <code>arr[0]</code> before taking <code>last = arr[hi - 1]</code>.</li>
  <li><strong>Incident 5D (<code>minWorkersCapacityBuggy</code> — Lesson 4.3):</strong> returns capacity <code>5</code> for <code>[5, 9, 4, 8, 6]</code> even though one job weighs <code>9</code>! Find all three defects: wrong <code>lo</code>, wrong starting <code>days</code>, and dropping the overflowing job instead of placing it into the new day's <code>load</code>.</li>
</ol>
<p>Re-run <code>incident.test.mjs</code> after patching:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Expected output after patching:</strong></p>
<div class="out">✔ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.5555ms)
✔ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.199834ms)
✔ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.166834ms)
✔ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (1.033041ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.361208</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, and <code>NOTES.md</code> explains all four root causes clearly.</p>

<h4>Task 6 — Differential Testing (200 Trials) &amp; 4 Real Benchmarks (<code>bench.mjs</code>)</h4>
<p><strong>Why this step:</strong> Passing 12 hand-picked unit tests does not prove a binary search has zero boundary bugs — remember Lesson 4.1's four "almost right" loops that each passed several examples! In <code>bench.mjs</code> you will finish two short <code>TODO</code>s, run 200 seeded differential trials against brute-force referees, and measure all four performance stories of Chapter 4 on your own CPU:</p>
<ul>
  <li><strong>Task 6.1:</strong> Implement <code>bruteMinDailyBatchCapacity(weights, maxDays)</code> in <code>bench.mjs</code>: start at <code>cap = max(weights)</code> and increment <code>cap</code> by 1 until <code>greedyDaysNeeded(weights, cap) &lt;= maxDays</code>.</li>
  <li><strong>Task 6.2:</strong> Add at least <strong>2</strong> custom edge cases of your own to <code>CUSTOM_EDGE_CASES</code> (for example, a single heavy spike at the end <code>[1, 1, 1, 50]</code> and all-equal jobs splitting evenly <code>[9, 9, 9, 9, 9, 9]</code>).</li>
  <li><strong>Task 6.3:</strong> Run <code>node bench.mjs</code> and fill in sections 3 and 4 of <code>khoi-dau/NOTES.md</code>: (a) why Benchmark 2 degrades from <code>17</code> steps to <code>100000</code> steps on the duplicate attack (and why no algorithm can avoid O(n)), and (b) why Benchmark 4 finds OOM limit <code>541</code> in <code>20</code> probes instead of <code>542</code>, plus why engineers still subtract a ~10% safety margin in production.</li>
</ul>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p><strong>Expected output</strong> (measured on macOS arm64, Node v26.8.1 — your <code>ms</code> values will differ, <code>CUSTOM-EDGE</code> prints <code>N/N PASS</code> where <code>N</code> is the number of custom edge cases you added with <code>N &gt;= 2</code>, while <code>avgCmp</code>, <code>steps</code>, <code>checks</code>, and <code>probes</code> will match identically):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Linear scan vs Binary search (200 lookups each) ---
n=   1000 | linear avgCmp=    500.5 (   0.71 ms) | binary avgCmp=10.0 ( 0.08 ms)
n= 100000 | linear avgCmp=  50000.5 (   9.53 ms) | binary avgCmp=16.6 ( 0.13 ms)
n=5000000 | linear avgCmp=2500000.5 ( 639.07 ms) | binary avgCmp=22.3 ( 0.23 ms)
--- Benchmark 2: Rotated ring-log distinct vs duplicate adversary (n=100000) ---
distinct rotated | idx=63421 | steps=    17 | time=0.045 ms
duplicate attack | idx=1     | steps=100000 | time=0.425 ms
--- Benchmark 3: Answer-space search linear vs binary (n=400 jobs, maxDays=4) ---
ans=15037 | linear checks=14789 (8.57 ms) | binary checks=16 (0.011 ms)
--- Benchmark 4: GPU/VPS OOM batch probing linear vs galloping ---
OOM limit=  541 | linear probes=  542 | galloping+binary probes=20
OOM limit=20000 | linear probes=20001 | galloping+binary probes=30</div>
<p><strong>Done when:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), all 4 benchmark blocks with exit code 0, and your <code>khoi-dau/NOTES.md</code> answers all required sections.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing half-open <code>[lo, hi)</code> with <code>hi = n - 1</code> or <code>lo = mid</code>, or writing <code>(lo + hi) &gt;&gt; 1</code> in JavaScript.</strong> Setting <code>hi = n - 1</code> makes "after the last element" unreachable (breaking LC 35 and past-end range queries). Setting <code>lo = mid</code> with floor division hangs forever as soon as <code>hi = lo + 1</code> and <code>ok(lo)</code> is false. And writing <code>(lo + hi) &gt;&gt; 1</code> triggers 32-bit signed integer overflow once <code>lo + hi &gt; 2^31 - 1</code> — the exact same failure mode as Joshua Bloch's 2006 JDK bug (<code>JDK-6412541</code>) in Java's <code>(lo + hi) / 2</code>. Fix: ALWAYS use <code>[0, n)</code>, <code>lo + Math.floor((hi - lo) / 2)</code> (Java: <code>lo + (hi - lo) / 2</code>), <code>hi = mid</code>, and <code>lo = mid + 1</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running binary search where monotonicity silently breaks.</strong> Three classic places: (1) rotated arrays with duplicates like <code>[4, 4, 4, 2, 4, 4]</code> where <code>a[i] &lt;= last</code> is all-true (must trim trailing copies of <code>a[0]</code>, worst-case O(n)); (2) LC 240 row-and-column-sorted matrices that are NOT globally sorted in row-major order (must use O(m + n) staircase walk from top-right); and (3) noisy or flaky real-world predicates such as flaky <code>git bisect</code> tests or fragmented GPU memory (one false reading sends binary search into the wrong half permanently).</p></div>

<ul>
  <li><strong>Reading <code>arr[first]</code> before checking <code>first &lt; arr.length</code>:</strong> <em>Symptom:</em> <code>bookingSlotRange</code> or <code>searchRotatedDistinct</code> throws <code>ArrayIndexOutOfBoundsException</code> in Java or compares against <code>undefined</code> in JS. <em>Cause:</em> when target exceeds all elements, <code>lowerBound</code> returns <code>n</code>. <em>Fix:</em> always short-circuit with <code>first === arr.length || arr[first] !== target</code>.</li>
  <li><strong>Calling JavaScript <code>.sort()</code> without a comparator (or mutating caller arrays):</strong> <em>Symptom:</em> <code>countCompatibleDevices</code> or <code>maxMinSensorGap</code> sorts <code>10</code> before <code>2</code>, silently breaking binary search because the array is NOT numerically sorted! <em>Cause:</em> JS <code>Array.prototype.sort()</code> sorts strings lexicographically by default and mutates in place. <em>Fix:</em> always write <code>arr.slice().sort((a, b) =&gt; a - b)</code>.</li>
  <li><strong>Returning early on <code>arr[mid] === target</code> in boundary problems:</strong> <em>Symptom:</em> <code>bookingSlotRange([100, 120, 120, 120, 150], 120)</code> returns index <code>2</code> instead of <code>1</code>. <em>Cause:</em> matching <code>target</code> only finds <em>some</em> copy, not the <em>first</em>. <em>Fix:</em> never early-return inside <code>firstTrue</code>; let <code>hi = mid</code> shrink until <code>lo === hi</code>.</li>
  <li><strong>Off-by-one inside greedy <code>check(x)</code> (Task 3 &amp; Incident 5D):</strong> <em>Symptom:</em> binary search returns an impossibly small capacity or wrong day count even though <code>firstTrue</code> is spotless. <em>Cause:</em> initializing <code>days = 0</code> instead of <code>1</code>, using <code>lo = 1</code> instead of <code>max(weights)</code>, or putting <code>load += w</code> inside an <code>else</code> branch so the overflowing job is dropped. <em>Fix:</em> test <code>check(x)</code> standalone on 4–5 hand-picked values to confirm the row is truly <code>F…F T…T</code> before calling <code>firstTrue</code>.</li>
  <li><strong>Forgetting <code>hi = n - 1</code> in <code>findThroughputPeak</code>:</strong> <em>Symptom:</em> <code>rpsSamples[mid] &gt; rpsSamples[mid + 1]</code> compares a number with <code>undefined</code> at <code>mid = n - 1</code>. <em>Cause:</em> searching <code>[0, n)</code> instead of <code>[0, n - 1)</code>. <em>Fix:</em> index <code>n - 1</code> is already a known <code>T</code> (past the end is <code>-Infinity</code>), so pass <code>hi = n - 1</code>.</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Guiding questions: mental model and F…F T…T shape (open only if stuck)</summary>
<ul>
  <li><strong>Task 1:</strong> In <code>LabConfigTimeline.get</code>, the timestamps are strictly increasing. The latest timestamp <code>&lt;= t</code> sits immediately before which element in the array? What monotone yes/no question puts every <code>&lt;= t</code> on the <code>F</code> side and every later timestamp on the <code>T</code> side?</li>
  <li><strong>Task 2:</strong> In a rotated array, why does comparing against <code>a[0]</code> behave differently when the array has 0 rotations, whereas comparing against the last element classifies both halves cleanly? For <code>findRingLogOldestIndex</code>, what happens on <code>[1, 3, 3, 1, 1]</code> after you trim trailing <code>1</code>s — where did the drop actually occur? And for <code>findThroughputPeak</code>, as you scan left to right across a mountain, what local comparison between neighbors flips from <code>F</code> to <code>T</code> at the first peak?</li>
  <li><strong>Task 3:</strong> In <code>maxMinSensorGap</code>, as <code>gap</code> increases, feasibility <code>canPlace(gap)</code> forms <code>T…T F…F</code>. What does the row of <code>!canPlace(gap)</code> look like, and how is the largest feasible gap positioned relative to the first <code>T</code> of <code>!canPlace</code>?</li>
  <li><strong>Task 4:</strong> In <code>findUnpairedSensorId</code>, inspect pairs <code>(0, 1), (2, 3), (4, 5)…</code>: what holds for every pair <em>before</em> the lone element versus every pair <em>starting at or after</em> the lone element? And in <code>findMaxSafeBatchSize</code>, once doubling hits OOM at <code>bound * 2</code>, which exact integer range still needs binary search?</li>
</ul>
</details>

<details><summary>Hint 2 — Predicate formulas, exact [lo, hi) bounds, and edge-case traps</summary>
<ul>
  <li><strong>Task 1.2 &amp; 1.3 (<code>LabConfigTimeline.get</code> &amp; <code>countCompatibleDevices</code>):</strong> For "latest &lt;= t", use <code>firstTrue(0, times.length, (i) =&gt; times[i] &gt; t) - 1</code> (return <code>''</code> if index &lt; 0). For <code>countCompatibleDevices</code>, copy and sort via <code>devicePower.slice().sort((a, b) =&gt; a - b)</code>; for each <code>load</code>, <code>idx = firstTrue(0, m, (j) =&gt; load * sorted[j] &gt;= minScore)</code> gives the first valid device, so the count is <code>m - idx</code>.</li>
  <li><strong>Task 2.1a (<code>findRingLogOldestIndex</code> — duplicates allowed):</strong> Trim trailing copies of <code>a[0]</code> with <code>while (hi &gt; 1 &amp;&amp; a[hi - 1] === a[0]) hi--;</code>. First check the wrap-around-minimum case: if <code>hi &lt; a.length &amp;&amp; a[hi - 1] &gt; a[0]</code>, the drop happened right between <code>hi - 1</code> and <code>hi</code>, so return <code>hi</code>! Otherwise read <code>last = a[hi - 1]</code> (NOT <code>a[a.length - 1]</code>!) and return <code>firstTrue(0, hi, (i) =&gt; a[i] &lt;= last)</code>.</li>
  <li><strong>Task 2.1b (<code>searchRotatedDistinct</code> — distinct elements, NO tail trimming):</strong> Because all elements are distinct, do NOT trim the tail — read <code>last = a[n - 1]</code> directly. Pass 1 finds <code>pivot = firstTrue(0, n, (i) =&gt; a[i] &lt;= last)</code>. Pass 2 searches <code>[pivot, n)</code> if <code>target &lt;= last</code>, else <code>[0, pivot)</code>, and checks <code>idx &lt; hi &amp;&amp; a[idx] === target</code>.</li>
  <li><strong>Task 2.2 (<code>findThroughputPeak</code>):</strong> Run <code>firstTrue(0, n - 1, (i) =&gt; a[i] &gt; a[i + 1])</code>. Setting <code>hi = n - 1</code> prevents reading <code>a[n]</code> because index <code>n - 1</code> is already a guaranteed <code>T</code> (past the end is <code>-Infinity</code>).</li>
  <li><strong>Task 3.3 (<code>maxMinSensorGap</code>):</strong> Negate <code>canPlace</code> and subtract 1: <code>firstTrue(1, span + 1, (gap) =&gt; !canPlace(gap)) - 1</code> where <code>span = sorted[n - 1] - sorted[0]</code>. Set <code>hi = span + 1</code> (not <code>span</code>!), because when <code>sensorCount === 2</code> the answer IS <code>span</code>, so <code>span</code> is still feasible (<code>F</code> for <code>!canPlace</code>) and <code>span + 1</code> is the first guaranteed <code>T</code>.</li>
  <li><strong>Task 4.1 &amp; 4.2 (<code>findMaxSafeBatchSize</code> &amp; <code>findUnpairedSensorId</code>):</strong> In <code>findMaxSafeBatchSize</code>, check <code>probe(1)</code> first, double <code>while (!probe(bound * 2)) bound *= 2;</code>, then return <code>firstTrue(bound + 1, bound * 2, probe) - 1</code>. In <code>findUnpairedSensorId</code>, search pair index <code>p</code> in <code>[0, Math.floor((n - 1) / 2))</code> with <code>ok(p) = a[2 * p] !== a[2 * p + 1]</code> and return <code>a[2 * p]</code>.</li>
  <li><strong>Task 4.3 (<code>fitReportTitle</code>):</strong> Check <code>measure(title) &lt;= maxWidth</code> first (1 probe). Otherwise run <code>firstTrue(0, title.length, (k) =&gt; measure(title.slice(0, k) + '...') &gt; maxWidth)</code> and subtract 1.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution structure for Tasks 2–6</summary>
<p><strong>Task 2.3 (virtual 1D matrix vs staircase):</strong></p>
<pre><code class="language-javascript">// LC 74: map 1D index k -&gt; (Math.floor(k / cols), k % cols)
const idx = firstTrue(0, rows * cols, (k) =&gt; matrix[Math.floor(k / cols)][k % cols] &gt;= target);
return idx &lt; rows * cols &amp;&amp; matrix[Math.floor(idx / cols)][idx % cols] === target;

// LC 240: top-right staircase walk O(m + n)
let r = 0, c = matrix[0].length - 1;
while (r &lt; matrix.length &amp;&amp; c &gt;= 0) {
  if (matrix[r][c] === target) return true;
  if (matrix[r][c] &gt; target) c--; else r++;
}
return false;</code></pre>
<p><strong>Task 5 (4 one-to-four-line fixes):</strong> 5A: <code>hi = sortedArr.length</code> and <code>lo = mid + 1</code>; 5B: <code>mid = lo + Math.floor((hi - lo) / 2)</code>; 5C: <code>while (hi &gt; 1 &amp;&amp; arr[hi - 1] === arr[0]) hi--;</code> before <code>const last = arr[hi - 1];</code>; 5D: <code>lo = Math.max(...jobs)</code>, <code>let days = 1</code>, and move <code>load += j</code> outside the <code>else</code> so it always runs.</p>
<p><strong>Task 6 (<code>bruteMinDailyBatchCapacity</code>):</strong> Start <code>cap</code> at <code>max(weights)</code>, then <code>while (greedyDaysNeeded(weights, cap) &gt; maxDays) cap++; return cap;</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — <code>firstTrue</code>, bounds, <code>bookingSlotRange</code>, <code>LabConfigTimeline</code>, <code>countCompatibleDevices</code> + hand trace</td><td>1.5</td><td><code>--test-name-pattern="^T1"</code> passes 3/3; all helpers call <code>firstTrue</code>; input arrays unmutated; <code>NOTES.md</code> has the <code>bookingSlotRange(slots, 135)</code> trace table &amp; invariant.</td></tr>
<tr><td>Task 2 — Rotated ring-log (with duplicate trim &amp; wrap-around min), 2-pass search, peak, LC 74 &amp; LC 240 matrices</td><td>1.5</td><td><code>--test-name-pattern="^T2"</code> passes 3/3 (including <code>[1, 3, 3, 1, 1] -&gt; 3</code>); LC 240 uses O(m + n) staircase walk.</td></tr>
<tr><td>Task 3 — Answer-space search (<code>minUploadRate</code>, <code>minDailyBatchCapacity</code>, <code>maxMinSensorGap</code>)</td><td>1.5</td><td><code>--test-name-pattern="^T3"</code> passes 3/3; LC 1552 reuses <code>firstTrue</code> via <code>!canPlace</code> and <code>- 1</code>.</td></tr>
<tr><td>Task 4 — Galloping OOM probe, pair-index search (LC 540), PDF title fitting</td><td>1.5</td><td><code>--test-name-pattern="^T4"</code> passes 3/3; <code>limit = 541</code> takes exactly 20 probes; <code>lab4.test.mjs</code> 12/12 green.</td></tr>
<tr><td>Task 5 — Diagnose &amp; patch all 4 incidents in <code>incident-buggy.mjs</code> + root-cause notes</td><td>2</td><td><code>incident.test.mjs</code> passes 4/4 (0 fails) and <code>NOTES.md</code> explains 5A–5D root causes clearly.</td></tr>
<tr><td>Task 6 — Brute-force referee, &gt;= 2 custom edge cases, 200 differential trials, 4 benchmarks + analysis</td><td>2</td><td><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), all 4 benchmark blocks, and <code>NOTES.md</code> explains Benchmarks 2 &amp; 4.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full suite 16/16 pass + <code>bench.mjs</code> exit 0 + deliverables (<code>lab4.mjs</code>, <code>incident-buggy.mjs</code>, <code>bench.mjs</code>, <code>NOTES.md</code>).</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Complete <code>lab4.mjs</code> (Tasks 1–4 — every binary search calls the exact same <code>firstTrue</code>):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 4: Binary Search)
// Run tests: node --test --test-reporter=spec lab4.test.mjs

// --- Task 1: One Invariant Template &amp; Boundaries (Lessons 4.1 &amp; 4.4) ---

// Invariant: every index &lt; lo is false; every index &gt;= hi is true.
export function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (ok(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

export function lowerBound(arr, target) {
  return firstTrue(0, arr.length, (i) =&gt; arr[i] &gt;= target);
}

export function upperBound(arr, target) {
  return firstTrue(0, arr.length, (i) =&gt; arr[i] &gt; target);
}

export function bookingSlotRange(timestamps, targetTs) {
  const first = lowerBound(timestamps, targetTs);
  const upper = upperBound(timestamps, targetTs);
  if (first === timestamps.length || timestamps[first] !== targetTs) {
    return { first: -1, last: -1, count: 0, insertAt: first };
  }
  return { first, last: upper - 1, count: upper - first, insertAt: first };
}

export class LabConfigTimeline {
  constructor() {
    this.store = new Map();
  }

  set(key, value, timestamp) {
    let entry = this.store.get(key);
    if (!entry) {
      entry = { times: [], values: [] };
      this.store.set(key, entry);
    }
    entry.times.push(timestamp);
    entry.values.push(value);
  }

  get(key, timestamp) {
    const entry = this.store.get(key);
    if (!entry) return '';
    const idx = firstTrue(0, entry.times.length, (i) =&gt; entry.times[i] &gt; timestamp) - 1;
    return idx &lt; 0 ? '' : entry.values[idx];
  }
}

export function countCompatibleDevices(taskLoads, devicePower, minScore) {
  const sorted = devicePower.slice().sort((a, b) =&gt; a - b);
  const m = sorted.length;
  const out = new Array(taskLoads.length);
  for (let i = 0; i &lt; taskLoads.length; i++) {
    const load = taskLoads[i];
    const idx = firstTrue(0, m, (j) =&gt; load * sorted[j] &gt;= minScore);
    out[i] = m - idx;
  }
  return out;
}

// --- Task 2: Rotated Ring-Logs, Peaks &amp; Matrices (Lesson 4.2) ---

export function findRingLogOldestIndex(timestamps) {
  if (timestamps.length === 0) return -1;
  let hi = timestamps.length;
  while (hi &gt; 1 &amp;&amp; timestamps[hi - 1] === timestamps[0]) {
    hi--;
  }
  if (hi &lt; timestamps.length &amp;&amp; timestamps[hi - 1] &gt; timestamps[0]) {
    return hi;
  }
  const last = timestamps[hi - 1];
  return firstTrue(0, hi, (i) =&gt; timestamps[i] &lt;= last);
}

export function searchRotatedDistinct(timestamps, target) {
  const n = timestamps.length;
  if (n === 0) return -1;
  const last = timestamps[n - 1];
  const pivot = firstTrue(0, n, (i) =&gt; timestamps[i] &lt;= last);
  const lo = target &lt;= last ? pivot : 0;
  const hi = target &lt;= last ? n : pivot;
  const idx = firstTrue(lo, hi, (i) =&gt; timestamps[i] &gt;= target);
  return idx &lt; hi &amp;&amp; timestamps[idx] === target ? idx : -1;
}

export function findThroughputPeak(rpsSamples) {
  return firstTrue(0, rpsSamples.length - 1, (i) =&gt; rpsSamples[i] &gt; rpsSamples[i + 1]);
}

export function searchRoomSeatMatrix(matrix, target) {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  const rows = matrix.length;
  const cols = matrix[0].length;
  const total = rows * cols;
  const idx = firstTrue(0, total, (k) =&gt; matrix[Math.floor(k / cols)][k % cols] &gt;= target);
  return idx &lt; total &amp;&amp; matrix[Math.floor(idx / cols)][idx % cols] === target;
}

export function searchMetricTableStaircase(matrix, target) {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  let r = 0;
  let c = matrix[0].length - 1;
  while (r &lt; matrix.length &amp;&amp; c &gt;= 0) {
    const v = matrix[r][c];
    if (v === target) return true;
    if (v &gt; target) c--;
    else r++;
  }
  return false;
}

// --- Task 3: Binary Search on the Answer Space (Lessons 4.3 &amp; 4.4) ---

export function minUploadRate(chunkSizes, maxHours) {
  let maxChunk = 0;
  for (const s of chunkSizes) {
    if (s &gt; maxChunk) maxChunk = s;
  }
  return firstTrue(1, maxChunk, (rate) =&gt; {
    let hours = 0;
    for (const s of chunkSizes) {
      hours += Math.ceil(s / rate);
    }
    return hours &lt;= maxHours;
  });
}

export function minDailyBatchCapacity(jobWeights, maxDays) {
  let maxW = 0;
  let totalW = 0;
  for (const w of jobWeights) {
    if (w &gt; maxW) maxW = w;
    totalW += w;
  }
  return firstTrue(maxW, totalW, (cap) =&gt; {
    let days = 1;
    let load = 0;
    for (const w of jobWeights) {
      if (load + w &gt; cap) {
        days++;
        load = 0;
      }
      load += w;
    }
    return days &lt;= maxDays;
  });
}

export function maxMinSensorGap(positions, sensorCount) {
  const sorted = positions.slice().sort((a, b) =&gt; a - b);
  const canPlace = (gap) =&gt; {
    let placed = 1;
    let prev = sorted[0];
    for (let i = 1; i &lt; sorted.length; i++) {
      if (sorted[i] - prev &gt;= gap) {
        placed++;
        prev = sorted[i];
        if (placed &gt;= sensorCount) return true;
      }
    }
    return placed &gt;= sensorCount;
  };
  const span = sorted[sorted.length - 1] - sorted[0];
  return firstTrue(1, span + 1, (gap) =&gt; !canPlace(gap)) - 1;
}

// --- Task 4: Galloping Probe, Pair Search &amp; Title Fitting (Lessons 4.3 &amp; 4.4) ---

export function findMaxSafeBatchSize(isOom) {
  let probes = 0;
  const probe = (b) =&gt; {
    probes++;
    return isOom(b);
  };
  if (probe(1)) return { maxBatch: 0, probes };
  let bound = 1;
  while (!probe(bound * 2)) {
    bound *= 2;
  }
  const maxBatch = firstTrue(bound + 1, bound * 2, probe) - 1;
  return { maxBatch, probes };
}

export function findUnpairedSensorId(sortedIds) {
  const pairHi = Math.floor((sortedIds.length - 1) / 2);
  const p = firstTrue(0, pairHi, (i) =&gt; sortedIds[2 * i] !== sortedIds[2 * i + 1]);
  return sortedIds[2 * p];
}

export function fitReportTitle(title, charWidths, maxWidth) {
  let probes = 0;
  const measure = (s) =&gt; {
    probes++;
    let w = 0;
    for (let i = 0; i &lt; s.length; i++) w += charWidths(s[i]);
    return w;
  };
  if (measure(title) &lt;= maxWidth) {
    return { text: title, probes };
  }
  const firstTooWide = firstTrue(
    0,
    title.length,
    (k) =&gt; measure(title.slice(0, k) + '...') &gt; maxWidth
  );
  const bestLen = firstTooWide - 1;
  if (bestLen &lt; 0) return { text: '', probes };
  return { text: title.slice(0, bestLen) + '...', probes };
}</code></pre>
<p><strong>2. Patched <code>incident-buggy.mjs</code> (Task 5 — all 4 Chapter 4 bugs fixed):</strong></p>
<pre><code class="language-javascript">// LabFlow — Task 5 Reference solution: all 4 Chapter 4 incidents patched
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Incident 5A fixed: half-open [0, n) so past-end targets return n, and lo = mid + 1 so range strictly shrinks
export function findInsertSlotBuggy(sortedArr, target) {
  let lo = 0;
  let hi = sortedArr.length;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: infinite loop at lo=' + lo + ', hi=' + hi);
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (sortedArr[mid] &gt;= target) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

// Incident 5B fixed: lo + Math.floor((hi - lo) / 2) avoids JS 32-bit signed overflow in (lo + hi) &gt;&gt; 1
export function findFirstBrokenReleaseBuggy(totalBuilds, isBroken) {
  let lo = 1;
  let hi = totalBuilds;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: exceeded ' + MAX_STEPS + ' steps at lo=' + lo + ', hi=' + hi);
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (mid &lt; 1) {
      throw new Error('OVERFLOW: negative mid=' + mid + ' from lo=' + lo + ', hi=' + hi);
    }
    if (isBroken(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

// Incident 5C fixed: trim trailing copies of arr[0] so the remaining range is strictly F...F T...T
export function findRotatedMinBuggy(arr) {
  if (arr.length === 0) return -1;
  let lo = 0;
  let hi = arr.length;
  while (hi &gt; 1 &amp;&amp; arr[hi - 1] === arr[0]) {
    hi--;
  }
  const last = arr[hi - 1];
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] &lt;= last) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return arr[lo];
}

// Incident 5D fixed: lo = max(jobs), days starts at 1, and overflowing job enters the new day's load
export function minWorkersCapacityBuggy(jobs, maxDays) {
  let lo = 0;
  let hi = 0;
  for (const j of jobs) {
    if (j &gt; lo) lo = j;
    hi += j;
  }

  const canPack = (cap) =&gt; {
    let days = 1;
    let load = 0;
    for (const j of jobs) {
      if (load + j &gt; cap) {
        days++;
        load = 0;
      }
      load += j;
    }
    return days &lt;= maxDays;
  };

  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canPack(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}</code></pre>
<p><strong>3. Completed <code>bruteMinDailyBatchCapacity</code> and <code>CUSTOM_EDGE_CASES</code> in <code>bench.mjs</code> (Task 6):</strong></p>
<pre><code class="language-javascript">function bruteMinDailyBatchCapacity(weights, maxDays) {
  let cap = 0;
  for (const w of weights) {
    if (w &gt; cap) cap = w;
  }
  while (greedyDaysNeeded(weights, cap) &gt; maxDays) {
    cap++;
  }
  return cap;
}

const CUSTOM_EDGE_CASES = [
  { label: 'single heavy spike at end', weights: [1, 1, 1, 50], maxDays: 2 },
  { label: 'all equal jobs split evenly', weights: [9, 9, 9, 9, 9, 9], maxDays: 3 },
];</code></pre>
<p><strong>4. Verified output of the full test suite (<code>node --test --test-reporter=spec lab4.test.mjs incident.test.mjs</code>):</strong></p>
<div class="out">✔ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.414792ms)
✔ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.123ms)
✔ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.082208ms)
✔ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (0.535542ms)
✔ T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end (1.532833ms)
✔ T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries (0.226042ms)
✔ T1.3 countCompatibleDevices: sort once without mutating input and binary search per task (0.159ms)
✔ T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates (0.134458ms)
✔ T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing (0.09025ms)
✔ T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk) (0.111458ms)
✔ T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks (0.097334ms)
✔ T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general) (0.106041ms)
✔ T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1 (0.131ms)
✔ T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency (0.338625ms)
✔ T4.2 findUnpairedSensorId: binary search on pair indices in O(log n) (0.100542ms)
✔ T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue (0.172084ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.314125</div>
<p><strong>5. Verified output of <code>node bench.mjs</code> (measured on macOS arm64, Node v26.8.1):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Linear scan vs Binary search (200 lookups each) ---
n=   1000 | linear avgCmp=    500.5 (   0.71 ms) | binary avgCmp=10.0 ( 0.08 ms)
n= 100000 | linear avgCmp=  50000.5 (   9.53 ms) | binary avgCmp=16.6 ( 0.13 ms)
n=5000000 | linear avgCmp=2500000.5 ( 639.07 ms) | binary avgCmp=22.3 ( 0.23 ms)
--- Benchmark 2: Rotated ring-log distinct vs duplicate adversary (n=100000) ---
distinct rotated | idx=63421 | steps=    17 | time=0.045 ms
duplicate attack | idx=1     | steps=100000 | time=0.425 ms
--- Benchmark 3: Answer-space search linear vs binary (n=400 jobs, maxDays=4) ---
ans=15037 | linear checks=14789 (8.57 ms) | binary checks=16 (0.011 ms)
--- Benchmark 4: GPU/VPS OOM batch probing linear vs galloping ---
OOM limit=  541 | linear probes=  542 | galloping+binary probes=20
OOM limit=20000 | linear probes=20001 | galloping+binary probes=30</div>
<p><strong>6. Sample <code>NOTES.md</code> (Tasks 1, 5 &amp; 6):</strong></p>
<div class="note-ct">
<p><strong>Task 1 — Hand trace of <code>lowerBound(slots, 135)</code> on <code>slots = [100, 120, 120, 120, 150, 180, 180, 210]</code>:</strong></p>
<table>
<thead><tr><th>Step</th><th><code>lo</code></th><th><code>hi</code></th><th><code>mid</code></th><th><code>slots[mid]</code></th><th><code>ok</code> (<code>&gt;= 135</code>)</th><th>Update</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>0</code></td><td><code>8</code></td><td><code>4</code></td><td><code>150</code></td><td><code>T</code></td><td><code>hi = 4</code></td></tr>
<tr><td>2</td><td><code>0</code></td><td><code>4</code></td><td><code>2</code></td><td><code>120</code></td><td><code>F</code></td><td><code>lo = 3</code></td></tr>
<tr><td>3</td><td><code>3</code></td><td><code>4</code></td><td><code>3</code></td><td><code>120</code></td><td><code>F</code></td><td><code>lo = 4</code></td></tr>
<tr><td>Stop</td><td><code>4</code></td><td><code>4</code></td><td>—</td><td>—</td><td><code>lo === hi</code> → <code>insertAt = 4</code>, <code>first = -1</code> (<code>slots[4]=150 !== 135</code>)</td><td>return <code>{ first: -1, last: -1, count: 0, insertAt: 4 }</code></td></tr>
</tbody>
</table>
<ul>
  <li><strong>Loop invariant (Task 1):</strong> before and after every iteration, every index <code>&lt; lo</code> is <code>F</code> and every index <code>&gt;= hi</code> is <code>T</code>. Since <code>lo &lt; hi</code> places <code>mid</code> strictly inside <code>[lo, hi)</code>, both <code>hi = mid</code> and <code>lo = mid + 1</code> strictly shrink the interval until <code>lo === hi</code>, guaranteeing <code>lo</code> is the first <code>T</code>.</li>
  <li><strong>Incident 5A (<code>findInsertSlotBuggy</code>):</strong> <code>hi</code> started at <code>arr.length - 1</code> (excluding the valid past-end insertion slot <code>n</code>), and the false branch assigned <code>lo = mid</code> instead of <code>lo = mid + 1</code>, causing an infinite loop whenever <code>hi === lo + 1</code> and <code>arr[lo] &lt; target</code>.</li>
  <li><strong>Incident 5B (<code>findFirstBrokenReleaseBuggy</code>):</strong> <code>(lo + hi) &gt;&gt; 1</code> converts <code>lo + hi</code> to a 32-bit signed integer before shifting right; when <code>lo = 1,050,000,001</code> and <code>hi = 2,100,000,000</code>, the sum exceeds <code>2^31 - 1</code> and wraps to negative <code>mid = -572,483,648</code>. Replacing it with <code>lo + Math.floor((hi - lo) / 2)</code> stays exact up to <code>2^53</code>.</li>
  <li><strong>Incident 5C (<code>findRotatedMinBuggy</code>):</strong> with duplicates wrapping across both ends (<code>[4, 4, 4, 2, 4, 4]</code>), every element satisfies <code>arr[i] &lt;= 4</code>, so the predicate row is all-<code>T</code> and returns index <code>0</code> (<code>4</code>) instead of <code>2</code>. Trimming trailing entries equal to <code>arr[0]</code> restores a strict <code>F…F T…T</code> boundary.</li>
  <li><strong>Incident 5D (<code>minWorkersCapacityBuggy</code>):</strong> three compounding bugs — <code>lo = 1</code> allowed capacities smaller than the heaviest single job (<code>9</code>), <code>days</code> started at <code>0</code> instead of <code>1</code>, and putting <code>load += j</code> inside <code>else</code> silently dropped every overflowing job instead of placing it into the new day.</li>
  <li><strong>Why Benchmark 2 jumped from <code>17</code> steps to <code>100000</code> steps (adversary argument):</strong> on a distinct rotated array of 100,000 items, binary search eliminates half the array every step (<code>ceil(log2 100000) = 17</code>). On an adversarial array full of <code>7</code>s with a single hidden <code>2</code>, every unread slot could hold the <code>2</code>, so NO algorithm can beat O(n) worst-case — trimming duplicates takes linear steps by mathematical necessity.</li>
  <li><strong>Why Benchmark 4 needed only <code>20</code> probes for limit <code>541</code> (and why production backs off ~10%):</strong> doubling <code>1, 2, 4, …, 512, 1024</code> brackets an unknown limit in <code>floor(log2(541)) + 2 = 11</code> probes, and binary search over <code>[513, 1024)</code> finishes in <code>9</code> more probes (<code>20</code> total vs <code>542</code> linear probes). Real GPU/VPS memory is only <em>nearly</em> monotone (allocator fragmentation, longer inputs, concurrent processes on a 6 GB VPS), so engineers back off ~10% below the probed ceiling as a safety margin.</li>
</ul>
</div>
<p><strong>Why these key design decisions matter:</strong></p>
<ul>
  <li>Every single binary search in <code>lab4.mjs</code> — bounds, timelines, rotated arrays, peaks, virtual 2D matrices, answer-space min/max, galloping probes, pair indices, and title truncation — calls the <em>exact same</em> 10-line <code>firstTrue</code> function. Zero duplicated loops means zero chance of mixing half-open and closed-interval bugs under interview pressure.</li>
  <li><code>searchRotatedDistinct</code> intentionally uses two clean O(log n) passes instead of the error-prone 4-branch one-pass version: same Big-O, half the cognitive load, trivial to verify on edge cases like 1-element or unrotated arrays.</li>
  <li><code>searchMetricTableStaircase</code> deliberately refuses binary search on LC 240: picking the right O(m + n) staircase algorithm when row-major monotonicity does not hold is a high-signal engineering judgment in interviews.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Median of Two Sorted Arrays (LC 4 — Hard, Lesson 4.4):</strong> add <code>medianTwoSortedArrays(a, b)</code> in O(log min(m, n)) using the exact same <code>firstTrue</code> on partition index <code>i</code> in <code>[0, m)</code> of the <em>shorter</em> array (<code>j = Math.floor((m + n + 1) / 2) - i</code>, sentinel values <code>-Infinity</code> / <code>+Infinity</code>, predicate <code>a[i] &gt;= b[j - 1]</code>). <strong>Done when:</strong> <code>[1, 4, 9]</code> &amp; <code>[2, 3] -&gt; 3</code>, <code>[1, 4]</code> &amp; <code>[2, 3] -&gt; 2.5</code>, one empty array works, and 500 seeded differential trials against merge-and-sort pass with 0 mismatches.</li>
  <li><strong>Kth Missing Positive Number on a Computed Array (LC 1539 — Lesson 4.4):</strong> add <code>kthMissingPositive(arr, k)</code> in O(log n) time and O(1) space using <code>missing(i) = arr[i] - (i + 1)</code> inside <code>firstTrue(0, arr.length, (i) =&gt; arr[i] - (i + 1) &gt;= k)</code> without allocating any helper array, returning <code>idx + k</code>. <strong>Done when:</strong> <code>[3, 4, 7, 12, 13], k = 3 -&gt; 5</code>, <code>k = 1 -&gt; 1</code>, <code>k = 9 -&gt; 14</code>, and <code>[1, 2, 3], k = 2 -&gt; 5</code> all pass.</li>
  <li><strong>Skip-Aware <code>git bisect</code> Simulator &amp; Galloping-Probe Detector (Lessons 4.1 &amp; 4.3):</strong> simulate a 128-commit repo (commits <code>#1..#128</code>) where commit <code>#91</code> introduces a bug (<code>#1..#90</code> return <code>0</code>, <code>#91..#128</code> return <code>1</code>) EXCEPT the fixed 5 unbuildable commits <code>[64, 65, 88, 92, 96]</code> return exit code <code>125</code> ("skip", just like <code>git bisect skip</code>). Notice that neither <code>#90</code> nor <code>#91</code> is skipped so <code>#91</code> remains uniquely identifiable (if <code>#90</code> or <code>#91</code> were skipped, real <code>git bisect</code> could only report an ambiguous range), while <code>64</code> and <code>65</code> guarantee even the first midpoint hits a skip. Implement a bisector that steps to the nearest non-skipped neighbor inside <code>[lo, hi)</code> when <code>mid</code> returns <code>125</code>. Bonus: write a tiny Express-style middleware detector that flags clients sending a doubling-then-halving sequence of payload sizes (an attacker galloping for your WAF/rate-limit threshold). <strong>Done when:</strong> your simulator pinpoints commit <code>#91</code> on the fixed skip list <code>[64, 65, 88, 92, 96]</code> in <code>&lt;= 12</code> test runs (our reference nearest-neighbor bisector takes 9–10 runs, hitting 2–3 skipped commits), and your detector flags a galloping probe trace while passing normal traffic.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Binary search runs quietly across real production stacks — including <code>cuongthai.com</code> itself: active-subtitle lookup in <code>BangPhuDe.tsx</code> and character-to-line lookup in <code>src/services/work/sqlDesign/lexer.ts</code> ("last &lt;= target"), PDF title truncation in <code>src/services/work/reportBuilder.ts</code> (<code>fitText</code>), <a href="/courses/git/learn?lessonSlug=git-2-4-bisect"><code>git bisect</code></a> finding a breaking commit in ~7 runs instead of 70+, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL B-tree index pages</a> binary-searching keys inside every 8 KB page, and security defenses against attackers who weaponize binary search — from <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">blind SQL injection</a> (7 yes/no queries per ASCII byte) and rotated-duplicate complexity attacks (see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Lesson 1.1 HashDoS</a>) to galloping-probing hidden WAF/rate-limit thresholds (note why <code>cuongthai.com</code>'s <code>orderRateLimit.ts</code> uses <code>express-rate-limit</code> with <code>standardHeaders: true</code> for capacity limits, while security lockouts add jitter and multi-key counters).</p>
<ul>
  <li><strong>Interview Q1: "Why do you use half-open <code>[lo, hi)</code> and <code>lo + Math.floor((hi - lo) / 2)</code> instead of <code>while (lo &lt;= hi)</code> or <code>(lo + hi) &gt;&gt; 1</code>?"</strong><br /><em>Sample answer:</em> "Half-open <code>[lo, hi)</code> keeps a clean two-sentence invariant — everything left of <code>lo</code> is false, everything from <code>hi</code> on is true — so <code>hi = n</code> naturally represents 'after the last element', both branches strictly shrink the interval, and the exact same loop handles lower bound, upper bound, rotated arrays, peaks, and answer-space search. Writing <code>lo + Math.floor((hi - lo) / 2)</code> prevents 32-bit signed overflow in both JS bitwise <code>&gt;&gt; 1</code> and Java <code>(lo + hi) / 2</code> (the 2006 JDK-6412541 bug) when searching value ranges up to <code>2^31 - 1</code>."</li>
  <li><strong>Interview Q2: "In Search in Rotated Sorted Array (LC 33), why use two binary searches instead of one, and what happens if duplicates are allowed?"</strong><br /><em>Sample answer:</em> "Two passes are still O(log n) time and O(1) space — Pass 1 finds the rotation point via <code>a[i] &lt;= a[n - 1]</code> (comparing to the last element so unrotated arrays need no special case), Pass 2 runs plain <code>lowerBound</code> on the valid half — and avoid four brittle branch conditions. If duplicates are allowed (LC 81 / 154), I trim trailing copies of <code>a[0]</code> first, and the worst case necessarily becomes O(n): by an adversary argument, in an array of all 7s with one hidden 2, every unread slot could hold the 2."</li>
  <li><strong>Interview Q3: "How do you recognize Binary Search on the Answer when the problem never mentions searching, and how do you handle 'maximize the minimum'?"</strong><br /><em>Sample answer:</em> "Whenever the prompt asks for the smallest speed/capacity/days (or largest minimum gap) with constraints like <code>n &lt;= 10^5</code> and values up to <code>10^9</code>, and checking a candidate <code>x</code> is an easy O(n) greedy simulation whose feasibility is monotone in <code>x</code>, I binary-search the answer in O(n log M). For 'maximize the minimum' where <code>canPlace(g)</code> is <code>T…T F…F</code>, I don't switch templates — I negate the predicate to <code>!canPlace(g)</code> (<code>F…F T…T</code>) and return <code>firstTrue(lo, hi, !canPlace) - 1</code>."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Invariant</span><span class="v">Condition true before and after every loop iteration: left of <code>lo</code> is false, from <code>hi</code> onward is true.</span></div>
  <div class="kv"><span class="k">Half-open range [lo, hi)</span><span class="v">Includes <code>lo</code>, excludes <code>hi</code>; empty iff <code>lo === hi</code>; allows <code>hi = n</code> as the "not found / past end" slot.</span></div>
  <div class="kv"><span class="k">Lower / Upper bound</span><span class="v">First index with <code>a[i] &gt;= x</code> / first index with <code>a[i] &gt; x</code>; all copies of <code>x</code> occupy <code>[lower, upper)</code>.</span></div>
  <div class="kv"><span class="k">Monotone predicate</span><span class="v">Boolean function switching from <code>F</code> to <code>T</code> at most once (<code>F…F T…T</code>) without ever flipping back.</span></div>
  <div class="kv"><span class="k">Adversary argument</span><span class="v">Lower-bound proof showing an attacker can hide the target in any unread duplicate slot, forcing O(n) worst case.</span></div>
  <div class="kv"><span class="k">Binary search on the answer</span><span class="v">Searching candidate numeric answers with an O(n) greedy feasibility check in O(n log M) total time.</span></div>
  <div class="kv"><span class="k">Galloping / Exponential search</span><span class="v">Doubling probes (1, 2, 4, 8, …) to bracket an unknown upper bound, then running binary search on the last bracket.</span></div>
  <div class="kv"><span class="k">32-bit midpoint overflow</span><span class="v"><code>(lo + hi) &gt;&gt; 1</code> in JS (and <code>(lo + hi) / 2</code> in Java) wraps negative once <code>lo + hi &gt; 2^31 - 1</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>One invariant template — <code>firstTrue(lo, hi, ok)</code> on half-open <code>[lo, hi)</code> with <code>lo + Math.floor((hi - lo) / 2)</code> — solves bounds, timelines, rotated logs, peaks, virtual matrices, answer-space problems, pair indices, and title fitting without switching loop styles.</li>
  <li>"Last element &lt;= target" and "maximize the minimum" never need a second loop: negate the predicate into <code>F…F T…T</code> and return <code>firstTrue - 1</code>.</li>
  <li>Know where binary search stops working: rotated arrays with duplicates degrade to O(n) worst case (trim trailing copies of <code>a[0]</code>), LC 240 matrices need an O(m + n) staircase walk, and noisy real-world metrics need retries plus a safety margin.</li>
  <li>When the upper bound is unknown and every probe is expensive (GPU/VPS OOM ceiling), galloping search (1, 2, 4, 8, …) followed by <code>firstTrue</code> finds the ceiling in ~2·log2(ans) probes.</li>
  <li>Always verify boundary logic with seeded differential testing against a brute-force referee and watch out for JS <code>&gt;&gt; 1</code> overflow and parameterless <code>.sort()</code>.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Official API for node --test, reporters, and --test-name-pattern used throughout this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Reference</span><span class="lc-sub">Reference for bitwise right shift (&gt;&gt;) 32-bit coercion, Number.MAX_SAFE_INTEGER, Math.floor, and Array.prototype.sort().</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Lab thực hành 4 · Tìm kiếm nhị phân</span>
<h2>Xây dựng và sửa lỗi bộ tìm kiếm, nhật ký vòng, dò đỉnh &amp; sức chứa cho LabFlow</h2>
<p class="lead">Tìm kiếm nhị phân (binary search) gói gọn trong tám dòng lệnh, nhưng chỉ một cận lệch một (off-by-one), một phép dịch bit <code>&gt;&gt; 1</code> tràn 32 bit trong JavaScript, một phần tử trùng lẩn trong bộ đệm vòng, hay một hàm kiểm tham lam viết sai là đủ làm hỏng dữ liệu production hoặc quá giờ bài test phỏng vấn. Trong lab này, bạn tự tay cài đặt 12 hàm và cấu trúc của Chương 4 cho LabFlow từ DUY NHẤT một khuôn bất biến (<code>firstTrue</code> trên đoạn nửa mở <code>[lo, hi)</code>), chẩn đoán và vá 4 sự cố thật, rồi tự chứng minh tốc độ bằng 200 ca đối chiếu cùng 4 phép đo chạy thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sang tuần thứ 4 của <strong>LabFlow</strong> (backend Node.js cho đồ án SWP391 — đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến IoT), nhóm bạn hoàn thiện 4 nhóm tính năng tìm kiếm và lập kế hoạch sức chứa mô phỏng trực tiếp từ mã production thật của <code>cuongthai.com</code> cùng các đề <strong>Online Assessment (OA — bài kiểm tra coding trực tuyến)</strong> vòng tuyển thực tập OJT / Backend: tra cứu khung giờ đặt phòng &amp; lịch sử cấu hình chỉ ghi thêm (giống <code>BangPhuDe.tsx</code> và <code>sqlDesign/lexer.ts</code>), nhật ký vòng IoT, dò đỉnh thông lượng máy chủ &amp; tra cứu bảng ghế/chỉ số 2D, bộ lập lịch tốc độ tải R2 &amp; sức chứa lô việc hằng ngày trên không gian đáp án, và bộ dò trần batch size chống hết RAM (OOM) kiểu tìm phi mã cùng hàm cắt ngắn tiêu đề báo cáo PDF (nối thẳng lịch sử VPS 6 GB RAM bị giết <code>Exited (137)</code> và hàm <code>fitText</code> trong <code>reportBuilder.ts</code>).</p>
<p>Thời lượng dự kiến: <strong>90–120 phút</strong> (có thể chia gọn thành <strong>2 buổi</strong>: Buổi 1 làm Nhiệm vụ 1–4 tới khi <code>lab4.test.mjs</code> xanh 12/12; Buổi 2 làm Nhiệm vụ 5–6). Mọi nhiệm vụ đều luyện trực tiếp bài nền của Chương 4: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">4.1 Tìm kiếm nhị phân: một khuôn bất biến cho mọi biến thể</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-2-xoay">4.2 Mảng xoay, tìm đỉnh, ma trận: nhị phân khi mảng không sắp hẳn</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">4.3 Tìm nhị phân trên không gian đáp án: tốc độ, sức chứa, số ngày nhỏ nhất</a> và các bài tổng hợp trong <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">4.4 Bộ luyện 4</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · Khuôn &amp; Cận</span><span class="lz-v">Viết MỘT khuôn <code>firstTrue(lo, hi, ok)</code>, dựng <code>lowerBound</code> / <code>upperBound</code> / khung giờ đặt phòng (LC 704, 35, 34), kho lịch sử cấu hình theo mốc thời gian (LC 981), và đếm thiết bị tương thích kiểu sắp một lần tìm nhiều lần (LC 2300 — Bài 4.1 &amp; 4.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Xoay, Đỉnh, 2D</span><span class="lz-v">Tìm mục cũ nhất trong nhật ký vòng có cắt phần tử trùng (LC 153 / 154), tìm trên mảng xoay khác nhau bằng hai lượt (LC 33), dò đỉnh thông lượng máy chủ (LC 162), và phân biệt ma trận mảng ảo 1D (LC 74) với đi bậc thang O(m + n) (LC 240 — Bài 4.2).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · Đáp án</span><span class="lz-v">Áp dụng công thức 4 bước cho tốc độ tải R2 nhỏ nhất (LC 875), sức chứa lô việc hằng ngày nhỏ nhất (LC 1011 / 410), và làm lớn nhất khoảng cách nhỏ nhất giữa cảm biến bằng <code>firstTrue(!ok) - 1</code> (LC 1552 — Bài 4.3 &amp; 4.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · Phi mã &amp; Cặp</span><span class="lz-v">Dò trần batch size chưa biết cận trên bằng tìm phi mã (galloping search) + <code>firstTrue</code>, tìm mã cảm biến lẻ cặp trên chỉ số cặp (LC 540), và cắt ngắn tiêu đề báo cáo PDF như <code>reportBuilder.ts</code> của <code>cuongthai.com</code> (Bài 4.3 &amp; 4.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố</span><span class="lz-v">Chẩn đoán và sửa 4 lỗi Chương 4 thật trong <code>incident-buggy.mjs</code>: vòng lặp treo vô tận vì lệch một, tràn số 32 bit do <code>&gt;&gt; 1</code> ở 2,1 tỷ, điểm mù phần tử trùng trên mảng xoay, và hàm kiểm tham lam lệch một kèm cận dưới sai.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; Đo</span><span class="lz-v">Tự viết trọng tài vét cạn và ca biên trong <code>bench.mjs</code>, vượt qua 200 ca đối chiếu cố định seed, và tự đo tìm tuyến tính vs nhị phân, suy biến mảng xoay có trùng, tăng tốc trên không gian đáp án, và số lần dò tìm phi mã.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những chỗ khó nhớ nhất:</strong> hãy hình dung <em>tìm kiếm nhị phân</em> như tìm tên mình trên danh sách phòng thi xếp theo vần A–Z ngoài hành lang — mỗi lần liếc mắt bạn hỏi đúng một câu có/không ("tên ở dòng này có &gt;= tên mình không?") trên hàng câu trả lời <code>F…F T…T</code> rồi vứt luôn một nửa danh sách; hình dung <em>nhật ký vòng bị xoay</em> như thẻ nhớ camera hành trình ghi đè clip cũ nhất khi đầy, nên mốc thời gian tăng dần, tụt xuống đúng một chỗ ở clip cũ nhất rồi tăng tiếp; hình dung <em>tìm đỉnh</em> như leo núi trong sương mù — bạn chỉ nhìn được bước tiếp theo đi lên hay đi xuống, cứ bước về phía dốc lên thì chắc chắn gặp một đỉnh hoặc chạm mép; hình dung <em>tìm trên không gian đáp án</em> như chọn số trang tối thiểu cần đọc mỗi tối để ôn xong 5 môn trong 8 tối — nếu 15 trang/tối kịp thì 16 trang chắc chắn kịp; và hình dung <em>tìm phi mã</em> như thử đặt 1, 2, 4, 8, 16… cuốn sách lên giá cho tới khi giá kêu răng rắc, rồi chỉ chia đôi đúng khoảng nhân đôi cuối cùng.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi viết được khuôn đoạn nửa mở <code>[lo, hi)</code> duy nhất <code>firstTrue(lo, hi, ok)</code> từ trí nhớ, nói trôi chảy bất biến (invariant) bằng lời, và suy ra <code>lowerBound</code> (cận dưới), <code>upperBound</code> (cận trên) cùng "phần tử cuối &lt;= target" (<code>upperBound - 1</code>) mà không cần học khuôn vòng lặp thứ hai.</li>
  <li>Tôi áp dụng được đúng khuôn <code>firstTrue</code> cho mảng xoay (hai lượt, kèm cắt phần tử trùng ở đuôi), tìm đỉnh trên hàng không đơn điệu, ma trận mảng ảo 1D, tìm trên chỉ số cặp, cắt ngắn tiêu đề PDF — và nhận ra ngay khi nào nhị phân là công cụ SAI (đi bậc thang LC 240).</li>
  <li>Tôi giải được cả bài "làm nhỏ nhất giá trị lớn nhất" lẫn "làm lớn nhất giá trị nhỏ nhất" trên không gian đáp án theo đúng công thức 4 bước (gọi tên đáp án → <code>check</code> tham lam → 1 câu chứng minh đơn điệu → cận chặt) và biết dùng tìm phi mã khi không biết cận trên.</li>
  <li>Tôi chẩn đoán được các lỗi tìm kiếm nhị phân kinh điển ngoài thực tế — treo vòng lặp vì lệch một, tràn số 32 bit trong phép dịch bit/chia nguyên, đòn tấn công mảng xoay có trùng, lỗi lệch một trong hàm kiểm tham lam — và chứng minh lời giải bằng 200 ca đối chiếu cùng số đo thật.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab</strong> (làm xong Nhiệm vụ 1–4 để xanh 12/12 ở <code>lab4.test.mjs</code>, rồi hoàn tất Nhiệm vụ 5–6):</p><ul><li><code>node --test --test-reporter=spec lab4.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (có ít nhất <strong>2</strong> ca biên do chính bạn thêm, tức <code>N &gt;= 2</code>), in đủ cả 4 khối benchmark, và thoát với mã 0.</li><li>Bạn đã điền đủ <code>khoi-dau/NOTES.md</code> (tạo sẵn ở bước Chuẩn bị với khung 4 mục): (1) bảng vết tay cho <code>bookingSlotRange(slots, 135)</code> kèm 1–2 câu phát biểu bất biến vòng lặp, (2) 1–2 câu giải thích nguyên nhân gốc của từng lỗi ở Nhiệm vụ 5 (5A–5D), (3) 1–2 câu giải thích vì sao Benchmark 2 tăng vọt từ <code>17</code> bước lên <code>100000</code> bước khi bị trùng (lập luận đối thủ), và (4) 1–2 câu giải thích vì sao Benchmark 4 chỉ cần <code>20</code> lần dò cho ngưỡng <code>541</code> thay vì <code>542</code> (và vì sao kỹ sư vẫn phải lùi biên an toàn ~10% trên GPU/VPS thật).</li></ul><p><strong>Nộp (trong <code>khoi-dau/</code>):</strong> <code>lab4.mjs</code>, <code>incident-buggy.mjs</code>, <code>bench.mjs</code>, <code>NOTES.md</code>.</p></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu:</strong> Node.js 22+ và shell kiểu POSIX — Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows — không cài thêm gói ngoài, không cần <code>npm install</code>, không cần mạng. Mọi tệp đều dùng ES module chuẩn (<code>.mjs</code>) và bộ test tích hợp <code>node:test</code>. Nếu bạn muốn tự viết lại bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> xoá được kiểu; các bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu trong một bước (bắt buộc dùng shell POSIX):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell từ chối cú pháp heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 không hỗ trợ <code>mkdir -p</code> — rồi chạy duy nhất khối lệnh bên dưới trong một thư mục trống để tạo <code>khoi-dau/</code> với đầy đủ 6 tệp khởi đầu (kèm sẵn khung <code>NOTES.md</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab4.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 4: Binary Search)
// Run tests: node --test --test-reporter=spec lab4.test.mjs

// --- Task 1: One Invariant Template &amp; Boundaries (Lessons 4.1 &amp; 4.4) ---

export function firstTrue(lo, hi, ok) {
  // TODO: return the first integer x in half-open [lo, hi) where ok(x) is true (or hi if none)
  // Maintain the [lo, hi) invariant and use an overflow-safe midpoint
  throw new Error('TODO: implement firstTrue');
}

export function lowerBound(arr, target) {
  // TODO: first index i in [0, arr.length) with arr[i] &gt;= target (delegate to firstTrue)
  throw new Error('TODO: implement lowerBound');
}

export function upperBound(arr, target) {
  // TODO: first index i in [0, arr.length) with arr[i] &gt; target (delegate to firstTrue)
  throw new Error('TODO: implement upperBound');
}

export function bookingSlotRange(timestamps, targetTs) {
  // TODO: return { first, last, count, insertAt } using lowerBound &amp; upperBound
  // When targetTs is absent, return { first: -1, last: -1, count: 0, insertAt } without reading past end
  throw new Error('TODO: implement bookingSlotRange');
}

export class LabConfigTimeline {
  constructor() {
    this.store = new Map();
  }

  set(key, value, timestamp) {
    // TODO: append (timestamp, value) to key's append-only history in O(1) (timestamps strictly increase per key)
    throw new Error('TODO: implement LabConfigTimeline.set');
  }

  get(key, timestamp) {
    // TODO: return the latest value with time &lt;= timestamp in O(log k), or '' if key missing / none &lt;= timestamp
    throw new Error('TODO: implement LabConfigTimeline.get');
  }
}

export function countCompatibleDevices(taskLoads, devicePower, minScore) {
  // TODO: copy and sort devicePower numerically (do NOT mutate input),
  // then for each load count devices with load * power &gt;= minScore in O(log m)
  throw new Error('TODO: implement countCompatibleDevices');
}

// --- Task 2: Rotated Ring-Logs, Peaks &amp; Matrices (Lesson 4.2) ---

export function findRingLogOldestIndex(timestamps) {
  // TODO: return -1 if empty; otherwise return the rotation start (oldest entry) index in a rotated ring-log
  // Must handle wrap-around duplicates (including duplicates of the minimum like [1, 3, 3, 1, 1] -&gt; 3; all-equal -&gt; 0)
  throw new Error('TODO: implement findRingLogOldestIndex');
}

export function searchRotatedDistinct(timestamps, target) {
  // TODO: find target in a rotated array of distinct timestamps in O(log n) using two clean passes over firstTrue
  // Return -1 if absent (do NOT trim the tail — values are distinct)
  throw new Error('TODO: implement searchRotatedDistinct');
}

export function findThroughputPeak(rpsSamples) {
  // TODO: adjacent values are distinct; return any peak index in O(log n) using firstTrue
  // Watch the upper bound so you never read past the last element
  throw new Error('TODO: implement findThroughputPeak');
}

export function searchRoomSeatMatrix(matrix, target) {
  // TODO: row-major globally sorted matrix (LC 74) — search in O(log(rows * cols)) using firstTrue on a virtual 1D index
  throw new Error('TODO: implement searchRoomSeatMatrix');
}

export function searchMetricTableStaircase(matrix, target) {
  // TODO: row-sorted &amp; column-sorted matrix (LC 240) — NOT binary search!
  // Return true iff target exists using an O(m + n) corner walk
  throw new Error('TODO: implement searchMetricTableStaircase');
}

// --- Task 3: Binary Search on the Answer Space (Lessons 4.3 &amp; 4.4) ---

export function minUploadRate(chunkSizes, maxHours) {
  // TODO: LC 875 — minimum integer upload rate so total hours to upload all chunks &lt;= maxHours
  throw new Error('TODO: implement minUploadRate');
}

export function minDailyBatchCapacity(jobWeights, maxDays) {
  // TODO: LC 1011 / LC 410 — minimum daily capacity to process jobs in order within maxDays
  throw new Error('TODO: implement minDailyBatchCapacity');
}

export function maxMinSensorGap(positions, sensorCount) {
  // TODO: LC 1552 — maximum possible minimum distance between sensorCount sensors
  // Do NOT mutate positions; reuse the SAME firstTrue template (no separate "last true" loop)
  throw new Error('TODO: implement maxMinSensorGap');
}

// --- Task 4: Galloping Probe, Pair Search &amp; Title Fitting (Lessons 4.3 &amp; 4.4) ---

export function findMaxSafeBatchSize(isOom) {
  // TODO: unknown upper bound — wrap isOom to count probes, bracket the OOM ceiling by doubling,
  // then narrow with firstTrue; return { maxBatch, probes } (return { maxBatch: 0, probes } if batch 1 already OOMs)
  throw new Error('TODO: implement findMaxSafeBatchSize');
}

export function findUnpairedSensorId(sortedIds) {
  // TODO: LC 540 — every ID appears twice adjacently except one; return the single ID in O(log n) using firstTrue on pair indices
  throw new Error('TODO: implement findUnpairedSensorId');
}

export function fitReportTitle(title, charWidths, maxWidth) {
  // TODO: inspired by cuongthai.com reportBuilder.ts fitText
  // Wrap width measurement to count probes; return { text, probes } with full title if it fits (1 probe),
  // otherwise the longest prefix + '...' fitting &lt;= maxWidth (or '' if even '...' exceeds maxWidth)
  throw new Error('TODO: implement fitReportTitle');
}
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Task 5: Incident module with 4 real Chapter 4 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Incident 5A: Insert slot lookup hangs or returns wrong index for targets past the end (Lesson 4.1)
// Staging symptom: searching a timestamp greater than all existing bookings hits MAX_STEPS guard
export function findInsertSlotBuggy(sortedArr, target) {
  let lo = 0;
  let hi = sortedArr.length - 1;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: infinite loop at lo=' + lo + ', hi=' + hi);
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (sortedArr[mid] &gt;= target) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return lo;
}

// Incident 5B: Release bisector fails on large build numbers (&gt; 2^30) due to JS 32-bit bitwise shift (Lesson 4.1)
// Staging symptom: works on small build IDs, then throws negative mid / STUCK on n = 2_100_000_000
export function findFirstBrokenReleaseBuggy(totalBuilds, isBroken) {
  let lo = 1;
  let hi = totalBuilds;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: exceeded ' + MAX_STEPS + ' steps at lo=' + lo + ', hi=' + hi);
    }
    const mid = (lo + hi) &gt;&gt; 1;
    if (mid &lt; 1) {
      throw new Error('OVERFLOW: negative mid=' + mid + ' from lo=' + lo + ', hi=' + hi);
    }
    if (isBroken(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

// Incident 5C: Rotated ring-log minimum silently returns wrong value when duplicates wrap around (Lesson 4.2)
// Staging symptom: on [4, 4, 4, 2, 4, 4], returns 4 (index 0) instead of 2 (index 3)
export function findRotatedMinBuggy(arr) {
  if (arr.length === 0) return -1;
  let lo = 0;
  let hi = arr.length;
  const last = arr[hi - 1];
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] &lt;= last) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return arr[lo];
}

// Incident 5D: Batch capacity planner under-provisions workers due to wrong lower bound &amp; greedy off-by-one (Lesson 4.3)
// Staging symptom: returns a capacity smaller than the heaviest single job or packs jobs into impossible days
export function minWorkersCapacityBuggy(jobs, maxDays) {
  let lo = 1;
  let hi = 0;
  for (const j of jobs) hi += j;

  const canPack = (cap) =&gt; {
    let days = 0;
    let load = 0;
    for (const j of jobs) {
      if (load + j &gt; cap) {
        days++;
        load = 0;
      } else {
        load += j;
      }
    }
    return days &lt;= maxDays;
  };

  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canPack(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}
EOF
cat &gt; khoi-dau/lab4.test.mjs &lt;&lt;'EOF'
// LabFlow — Unit tests for Tasks 1-4 (12 tests)
// Run all: node --test --test-reporter=spec lab4.test.mjs
// Run one task: node --test --test-reporter=spec --test-name-pattern="^T1" lab4.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  firstTrue,
  lowerBound,
  upperBound,
  bookingSlotRange,
  LabConfigTimeline,
  countCompatibleDevices,
  findRingLogOldestIndex,
  searchRotatedDistinct,
  findThroughputPeak,
  searchRoomSeatMatrix,
  searchMetricTableStaircase,
  minUploadRate,
  minDailyBatchCapacity,
  maxMinSensorGap,
  findMaxSafeBatchSize,
  findUnpairedSensorId,
  fitReportTitle,
} from './lab4.mjs';

// --- Task 1 ---

test('T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end', () =&gt; {
  const slots = [100, 120, 120, 120, 150, 180, 180, 210];
  assert.equal(firstTrue(0, slots.length, (i) =&gt; slots[i] &gt;= 120), 1);
  assert.equal(lowerBound(slots, 120), 1);
  assert.equal(upperBound(slots, 120), 4);
  assert.deepEqual(bookingSlotRange(slots, 120), { first: 1, last: 3, count: 3, insertAt: 1 });
  assert.deepEqual(bookingSlotRange(slots, 135), { first: -1, last: -1, count: 0, insertAt: 4 });
  assert.deepEqual(bookingSlotRange(slots, 50), { first: -1, last: -1, count: 0, insertAt: 0 });
  assert.deepEqual(bookingSlotRange(slots, 999), { first: -1, last: -1, count: 0, insertAt: 8 });
  assert.deepEqual(bookingSlotRange([], 120), { first: -1, last: -1, count: 0, insertAt: 0 });
  assert.deepEqual(bookingSlotRange([7], 7), { first: 0, last: 0, count: 1, insertAt: 0 });
});

test('T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries', () =&gt; {
  const cfg = new LabConfigTimeline();
  cfg.set('max_batch', '32', 10);
  cfg.set('max_batch', '64', 25);
  cfg.set('max_batch', '128', 40);
  cfg.set('region', 'ap-sg', 15);

  assert.equal(cfg.get('max_batch', 5), '');
  assert.equal(cfg.get('max_batch', 10), '32');
  assert.equal(cfg.get('max_batch', 24), '32');
  assert.equal(cfg.get('max_batch', 25), '64');
  assert.equal(cfg.get('max_batch', 99), '128');
  assert.equal(cfg.get('region', 14), '');
  assert.equal(cfg.get('region', 15), 'ap-sg');
  assert.equal(cfg.get('unknown_key', 100), '');
});

test('T1.3 countCompatibleDevices: sort once without mutating input and binary search per task', () =&gt; {
  const power = [8, 2, 15, 4, 10];
  const powerCopy = power.slice();
  assert.deepEqual(countCompatibleDevices([5, 1, 10], power, 40), [3, 0, 4]);
  assert.deepEqual(power, powerCopy); // input array must not be mutated
  assert.deepEqual(countCompatibleDevices([100000], [100000, 99999], 10000000000), [1]);
  assert.deepEqual(countCompatibleDevices([3, 6], [10, 2, 100], 12), [2, 3]);
});

// --- Task 2 ---

test('T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates', () =&gt; {
  const ring = [1005, 1009, 1012, 1020, 940, 951, 957, 1001];
  assert.equal(findRingLogOldestIndex(ring), 4);
  assert.equal(findRingLogOldestIndex([10, 20, 30, 40]), 0);
  assert.equal(findRingLogOldestIndex([42]), 0);
  assert.equal(findRingLogOldestIndex([]), -1);
  // Duplicates wrapping around (including duplicates of the minimum itself)
  assert.equal(findRingLogOldestIndex([9, 9, 9, 3, 9]), 3);
  assert.equal(findRingLogOldestIndex([5, 5, 5, 5]), 0);
  assert.equal(findRingLogOldestIndex([6, 8, 2, 2, 2]), 2);
  assert.equal(findRingLogOldestIndex([1, 3, 3, 1, 1]), 3);
  assert.equal(findRingLogOldestIndex([2, 5, 2, 2]), 2);

  // Two-pass search on distinct rotated arrays
  assert.equal(searchRotatedDistinct(ring, 951), 5);
  assert.equal(searchRotatedDistinct(ring, 1009), 1);
  assert.equal(searchRotatedDistinct(ring, 940), 4);
  assert.equal(searchRotatedDistinct(ring, 1001), 7);
  assert.equal(searchRotatedDistinct(ring, 960), -1);
  assert.equal(searchRotatedDistinct([10, 20, 30, 40], 30), 2);
  assert.equal(searchRotatedDistinct([10], 10), 0);
  assert.equal(searchRotatedDistinct([10], 5), -1);
  assert.equal(searchRotatedDistinct([], 5), -1);
});

test('T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing', () =&gt; {
  const isPeak = (a, i) =&gt;
    i &gt;= 0 &amp;&amp;
    i &lt; a.length &amp;&amp;
    (i === 0 || a[i] &gt; a[i - 1]) &amp;&amp;
    (i === a.length - 1 || a[i] &gt; a[i + 1]);

  const multi = [120, 310, 240, 180, 420, 590, 480];
  assert.equal(isPeak(multi, findThroughputPeak(multi)), true);

  const mountain = [50, 190, 460, 720, 510, 230];
  assert.equal(findThroughputPeak(mountain), 3);

  assert.equal(findThroughputPeak([10, 20, 30, 40]), 3);
  assert.equal(findThroughputPeak([40, 30, 20, 10]), 0);
  assert.equal(findThroughputPeak([99]), 0);
});

test('T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk)', () =&gt; {
  const rowMajor = [
    [101, 104, 109, 112],
    [201, 205, 210, 218],
    [302, 311, 320, 335],
  ];
  assert.equal(searchRoomSeatMatrix(rowMajor, 210), true);
  assert.equal(searchRoomSeatMatrix(rowMajor, 101), true);
  assert.equal(searchRoomSeatMatrix(rowMajor, 335), true);
  assert.equal(searchRoomSeatMatrix(rowMajor, 206), false);
  assert.equal(searchRoomSeatMatrix(rowMajor, 500), false);
  assert.equal(searchRoomSeatMatrix([], 101), false);

  // Row-sorted &amp; column-sorted, but NOT globally sorted row-by-row (after 15 comes 5!)
  const table = [
    [2, 6, 10, 15],
    [5, 8, 13, 19],
    [9, 12, 18, 25],
    [14, 20, 24, 30],
  ];
  assert.equal(searchMetricTableStaircase(table, 12), true);
  assert.equal(searchMetricTableStaircase(table, 14), true);
  assert.equal(searchMetricTableStaircase(table, 15), true);
  assert.equal(searchMetricTableStaircase(table, 17), false);
  assert.equal(searchMetricTableStaircase(table, 1), false);
  assert.equal(searchMetricTableStaircase([], 10), false);
});

// --- Task 3 ---

test('T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks', () =&gt; {
  assert.equal(minUploadRate([6, 14, 22, 28, 35], 9), 14);
  assert.equal(minUploadRate([12, 25, 18], 3), 25); // maxHours === chunks.length =&gt; max(chunks)
  assert.equal(minUploadRate([1000000000], 2), 500000000);
  assert.equal(minUploadRate([312884470], 312884469), 2);
});

test('T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general)', () =&gt; {
  const jobs = [12, 7, 15, 9, 6, 11, 8];
  assert.equal(minDailyBatchCapacity(jobs, 3), 25); // [12,7]=19 | [15,9]=24 | [6,11,8]=25
  assert.equal(minDailyBatchCapacity(jobs, 1), 68);
  assert.equal(minDailyBatchCapacity(jobs, jobs.length), 15);
  assert.equal(minDailyBatchCapacity([10, 20, 30, 40], 2), 60);
});

test('T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1', () =&gt; {
  const spots = [18, 4, 31, 7, 25, 12]; // unsorted input!
  const copy = spots.slice();
  assert.equal(maxMinSensorGap(spots, 3), 13); // e.g. 4, 18, 31 =&gt; min gap = min(14, 13) = 13
  assert.deepEqual(spots, copy); // must not mutate input
  assert.equal(maxMinSensorGap([4, 7, 12, 18, 25, 31], 2), 27);
  assert.equal(maxMinSensorGap([4, 7, 12, 18, 25, 31], 6), 3);
  assert.equal(maxMinSensorGap([1, 1000000000, 500000000], 3), 499999999);
});

// --- Task 4 ---

test('T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency', () =&gt; {
  const r1 = findMaxSafeBatchSize((b) =&gt; b &gt; 541);
  assert.equal(r1.maxBatch, 541);
  assert.equal(r1.probes, 20); // 11 doubling probes (1..1024) + 9 binary probes in [513, 1024)

  const r2 = findMaxSafeBatchSize((b) =&gt; b &gt; 1);
  assert.equal(r2.maxBatch, 1);
  assert.equal(r2.probes, 2);

  const r3 = findMaxSafeBatchSize((b) =&gt; b &gt;= 1);
  assert.equal(r3.maxBatch, 0);
  assert.equal(r3.probes, 1);

  const r4 = findMaxSafeBatchSize((b) =&gt; b &gt; 20000);
  assert.equal(r4.maxBatch, 20000);
  assert.ok(r4.probes &lt;= 32, 'expected &lt;= 32 probes, got ' + r4.probes);
});

test('T4.2 findUnpairedSensorId: binary search on pair indices in O(log n)', () =&gt; {
  assert.equal(findUnpairedSensorId([10, 10, 14, 18, 18, 22, 22, 30, 30]), 14);
  assert.equal(findUnpairedSensorId([5, 9, 9, 12, 12]), 5); // unpaired at start
  assert.equal(findUnpairedSensorId([3, 3, 7, 7, 99]), 99); // unpaired at end
  assert.equal(findUnpairedSensorId([42]), 42); // single element
});

test('T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue', () =&gt; {
  const fixed8 = () =&gt; 8;
  const title = 'LabFlow Weekly IoT Audit Report'; // 31 chars =&gt; width 248

  const full = fitReportTitle(title, fixed8, 300);
  assert.equal(full.text, title);
  assert.equal(full.probes, 1);

  const trunc = fitReportTitle(title, fixed8, 120); // '...' = 24px =&gt; 96px left =&gt; 12 chars
  assert.equal(trunc.text, 'LabFlow Week...');
  assert.ok(trunc.probes &lt;= 7, 'expected &lt;= 7 probes, got ' + trunc.probes);

  const tiny = fitReportTitle(title, fixed8, 16); // even '...' (24px) does not fit
  assert.equal(tiny.text, '');

  const variableWidth = (ch) =&gt; (ch === ' ' || ch === 'i' || ch === 'l' || ch === 'I' ? 4 : 10);
  const v = fitReportTitle('LabFlow IoT Summary', variableWidth, 80);
  assert.ok(v.text.endsWith('...'));
  let w = 0;
  for (const ch of v.text) w += variableWidth(ch);
  assert.ok(w &lt;= 80, 'rendered width ' + w + ' exceeded 80');
});
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
// LabFlow — Incident regression tests for Task 5 (4 tests)
// Run: node --test --test-reporter=spec incident.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findInsertSlotBuggy,
  findFirstBrokenReleaseBuggy,
  findRotatedMinBuggy,
  minWorkersCapacityBuggy,
} from './incident-buggy.mjs';

test('Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging', () =&gt; {
  const arr = [10, 25, 40, 55, 70];
  assert.equal(findInsertSlotBuggy(arr, 40), 2);
  assert.equal(findInsertSlotBuggy(arr, 30), 2);
  assert.equal(findInsertSlotBuggy(arr, 5), 0);
  assert.equal(findInsertSlotBuggy(arr, 90), 5);
  assert.equal(findInsertSlotBuggy([], 10), 0);
});

test('Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion', () =&gt; {
  let calls = 0;
  const firstBroken = 1950000000;
  const ans = findFirstBrokenReleaseBuggy(2100000000, (v) =&gt; {
    calls++;
    return v &gt;= firstBroken;
  });
  assert.equal(ans, firstBroken);
  assert.ok(calls &lt;= 32, 'expected &lt;= 32 checks, got ' + calls);
  assert.equal(findFirstBrokenReleaseBuggy(1, () =&gt; true), 1);
});

test('Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search', () =&gt; {
  assert.equal(findRotatedMinBuggy([4, 4, 4, 2, 4, 4]), 2);
  assert.equal(findRotatedMinBuggy([7, 7, 7, 7]), 7);
  assert.equal(findRotatedMinBuggy([5, 8, 9, 1, 1, 3, 5]), 1);
  assert.equal(findRotatedMinBuggy([10, 20, 30]), 10);
});

test('Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day', () =&gt; {
  assert.equal(minWorkersCapacityBuggy([5, 9, 4, 8, 6], 3), 14);
  assert.equal(minWorkersCapacityBuggy([10, 20, 30], 3), 30);
  assert.equal(minWorkersCapacityBuggy([10, 20, 30], 1), 60);
  assert.equal(minWorkersCapacityBuggy([8, 8, 8, 8], 2), 16);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Task 6: Differential testing (200 seeded trials) + 4 Real Benchmarks
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  lowerBound,
  bookingSlotRange,
  findRingLogOldestIndex,
  searchRotatedDistinct,
  minDailyBatchCapacity,
  maxMinSensorGap,
  findMaxSafeBatchSize,
} from './lab4.mjs';

// Seeded PRNG (mulberry32) so every learner sees identical differential test cases
function mulberry32(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

// --- Referees ---

function bruteBookingSlotRange(arr, target) {
  let first = -1;
  let last = -1;
  let insertAt = arr.length;
  for (let i = 0; i &lt; arr.length; i++) {
    if (insertAt === arr.length &amp;&amp; arr[i] &gt;= target) insertAt = i;
    if (arr[i] === target) {
      if (first === -1) first = i;
      last = i;
    }
  }
  return {
    first,
    last,
    count: first === -1 ? 0 : last - first + 1,
    insertAt,
  };
}

function greedyDaysNeeded(weights, cap) {
  let days = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w &gt; cap) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}

// TODO (Task 6.1): implement O(n * sum) brute-force referee for minDailyBatchCapacity
// Start at cap = Math.max(...weights) and increment cap by 1 until greedyDaysNeeded(weights, cap) &lt;= maxDays.
function bruteMinDailyBatchCapacity(weights, maxDays) {
  throw new Error('TODO: implement bruteMinDailyBatchCapacity in bench.mjs');
}

function bruteMaxMinSensorGap(positions, m) {
  const sorted = positions.slice().sort((a, b) =&gt; a - b);
  const span = sorted[sorted.length - 1] - sorted[0];
  for (let g = span; g &gt;= 1; g--) {
    let placed = 1;
    let prev = sorted[0];
    for (let i = 1; i &lt; sorted.length; i++) {
      if (sorted[i] - prev &gt;= g) {
        placed++;
        prev = sorted[i];
      }
    }
    if (placed &gt;= m) return g;
  }
  return 0;
}

// TODO (Task 6.2): add at least 2 custom edge cases of your own for minDailyBatchCapacity
// Format: { label: 'short description', weights: [...], maxDays: k }
const CUSTOM_EDGE_CASES = [
  // Example 1: { label: 'single heavy spike at end', weights: [1, 1, 1, 50], maxDays: 2 },
  // Example 2: { label: 'all equal jobs split evenly', weights: [9, 9, 9, 9, 9, 9], maxDays: 3 },
];

// --- 200 Seeded Differential Trials (50 per algorithm) ---

function runDifferentialTests() {
  const rand = mulberry32(42026);
  let passed = 0;

  // 1) 50 trials: bookingSlotRange vs linear scan
  for (let t = 0; t &lt; 50; t++) {
    const n = Math.floor(rand() * 25);
    const arr = [];
    for (let i = 0; i &lt; n; i++) arr.push(Math.floor(rand() * 15) - 5);
    arr.sort((a, b) =&gt; a - b);
    const target = Math.floor(rand() * 19) - 7;
    assert.deepEqual(bookingSlotRange(arr, target), bruteBookingSlotRange(arr, target));
    passed++;
  }

  // 2) 50 trials: searchRotatedDistinct vs indexOf
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rand() * 25);
    const base = [];
    let cur = Math.floor(rand() * 5);
    for (let i = 0; i &lt; n; i++) {
      cur += 1 + Math.floor(rand() * 4);
      base.push(cur);
    }
    const rot = Math.floor(rand() * n);
    const rotated = base.slice(rot).concat(base.slice(0, rot));
    const target = rand() &lt; 0.7 ? rotated[Math.floor(rand() * n)] : cur + 3;
    assert.equal(searchRotatedDistinct(rotated, target), rotated.indexOf(target));
    passed++;
  }

  // 3) 50 trials: minDailyBatchCapacity vs bruteMinDailyBatchCapacity
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rand() * 14);
    const weights = [];
    for (let i = 0; i &lt; n; i++) weights.push(1 + Math.floor(rand() * 20));
    const maxDays = 1 + Math.floor(rand() * n);
    assert.equal(minDailyBatchCapacity(weights, maxDays), bruteMinDailyBatchCapacity(weights, maxDays));
    passed++;
  }

  // 4) 50 trials: maxMinSensorGap vs bruteMaxMinSensorGap
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rand() * 10);
    const set = new Set();
    while (set.size &lt; n) set.add(1 + Math.floor(rand() * 40));
    const positions = [...set];
    // Shuffle deterministically
    for (let i = positions.length - 1; i &gt; 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = positions[i];
      positions[i] = positions[j];
      positions[j] = tmp;
    }
    const m = 2 + Math.floor(rand() * (n - 1));
    assert.equal(maxMinSensorGap(positions, m), bruteMaxMinSensorGap(positions, m));
    passed++;
  }

  console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

  assert.ok(
    CUSTOM_EDGE_CASES.length &gt;= 2,
    'Add at least 2 custom edge cases to CUSTOM_EDGE_CASES in bench.mjs'
  );
  for (const tc of CUSTOM_EDGE_CASES) {
    assert.equal(
      minDailyBatchCapacity(tc.weights, tc.maxDays),
      bruteMinDailyBatchCapacity(tc.weights, tc.maxDays),
      'Custom edge case failed: ' + tc.label
    );
  }
  console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

// --- 4 Real Benchmarks ---

function benchLinearVsBinary() {
  console.log('--- Benchmark 1: Linear scan vs Binary search (200 lookups each) ---');
  for (const n of [1000, 100000, 5000000]) {
    const arr = new Int32Array(n);
    for (let i = 0; i &lt; n; i++) arr[i] = i * 2;
    const queries = [];
    for (let q = 0; q &lt; 200; q++) queries.push(Math.floor(((q + 1) * n) / 201) * 2);

    // Count exact comparisons + wall time for linear scan
    let linCmp = 0;
    const t0 = performance.now();
    for (const x of queries) {
      for (let i = 0; i &lt; n; i++) {
        linCmp++;
        if (arr[i] &gt;= x) break;
      }
    }
    const linMs = performance.now() - t0;

    // Count exact comparisons + wall time for binary search
    let binCmp = 0;
    const t1 = performance.now();
    for (const x of queries) {
      let lo = 0;
      let hi = n;
      while (lo &lt; hi) {
        binCmp++;
        const mid = lo + Math.floor((hi - lo) / 2);
        if (arr[mid] &gt;= x) hi = mid;
        else lo = mid + 1;
      }
    }
    const binMs = performance.now() - t1;

    // Also sanity-check exported lowerBound on last query
    assert.equal(lowerBound(arr, queries[199]), queries[199] / 2);

    console.log(
      'n=' +
        String(n).padStart(7) +
        ' | linear avgCmp=' +
        (linCmp / queries.length).toFixed(1).padStart(9) +
        ' (' +
        linMs.toFixed(2).padStart(7) +
        ' ms)' +
        ' | binary avgCmp=' +
        (binCmp / queries.length).toFixed(1).padStart(4) +
        ' (' +
        binMs.toFixed(2).padStart(5) +
        ' ms)'
    );
  }
}

function benchRotatedAdversary() {
  console.log('--- Benchmark 2: Rotated ring-log distinct vs duplicate adversary (n=100000) ---');
  const n = 100000;
  const pivot = 63421;
  const distinct = new Int32Array(n);
  for (let i = 0; i &lt; n; i++) distinct[(i + pivot) % n] = i * 2;

  const dup = new Int32Array(n).fill(7);
  dup[1] = 2; // worst case: trailing trim must strip n - 2 duplicates

  const countSteps = (arr) =&gt; {
    let steps = 0;
    let hi = arr.length;
    while (hi &gt; 1 &amp;&amp; arr[hi - 1] === arr[0]) {
      hi--;
      steps++;
    }
    let lo = 0;
    const last = arr[hi - 1];
    while (lo &lt; hi) {
      steps++;
      const mid = lo + Math.floor((hi - lo) / 2);
      if (arr[mid] &lt;= last) hi = mid;
      else lo = mid + 1;
    }
    return { idx: lo, steps };
  };

  const t0 = performance.now();
  const dRes = countSteps(distinct);
  const dMs = performance.now() - t0;
  assert.equal(findRingLogOldestIndex(distinct), pivot);
  assert.equal(dRes.idx, pivot);

  const t1 = performance.now();
  const aRes = countSteps(dup);
  const aMs = performance.now() - t1;
  assert.equal(findRingLogOldestIndex(dup), 1);
  assert.equal(aRes.idx, 1);

  console.log(
    'distinct rotated | idx=' +
      dRes.idx +
      ' | steps=' +
      String(dRes.steps).padStart(6) +
      ' | time=' +
      dMs.toFixed(3) +
      ' ms'
  );
  console.log(
    'duplicate attack | idx=' +
      aRes.idx +
      '     | steps=' +
      String(aRes.steps).padStart(6) +
      ' | time=' +
      aMs.toFixed(3) +
      ' ms'
  );
}

function benchAnswerSpace() {
  console.log('--- Benchmark 3: Answer-space search linear vs binary (n=400 jobs, maxDays=4) ---');
  const rand = mulberry32(9901);
  const weights = [];
  for (let i = 0; i &lt; 400; i++) weights.push(50 + Math.floor(rand() * 200));
  const maxDays = 4;

  let maxW = 0;
  let totalW = 0;
  for (const w of weights) {
    if (w &gt; maxW) maxW = w;
    totalW += w;
  }

  let linChecks = 0;
  const t0 = performance.now();
  let linAns = maxW;
  while (true) {
    linChecks++;
    if (greedyDaysNeeded(weights, linAns) &lt;= maxDays) break;
    linAns++;
  }
  const linMs = performance.now() - t0;

  let binChecks = 0;
  const t1 = performance.now();
  let lo = maxW;
  let hi = totalW;
  while (lo &lt; hi) {
    binChecks++;
    const mid = lo + Math.floor((hi - lo) / 2);
    if (greedyDaysNeeded(weights, mid) &lt;= maxDays) hi = mid;
    else lo = mid + 1;
  }
  const binMs = performance.now() - t1;

  assert.equal(minDailyBatchCapacity(weights, maxDays), linAns);
  assert.equal(lo, linAns);

  console.log(
    'ans=' +
      linAns +
      ' | linear checks=' +
      String(linChecks).padStart(5) +
      ' (' +
      linMs.toFixed(2) +
      ' ms) | binary checks=' +
      String(binChecks).padStart(2) +
      ' (' +
      binMs.toFixed(3) +
      ' ms)'
  );
}

function benchGallopingProbe() {
  console.log('--- Benchmark 4: GPU/VPS OOM batch probing linear vs galloping ---');
  for (const limit of [541, 20000]) {
    const linProbes = limit + 1; // tries 1, 2, ..., limit (ok), limit+1 (OOM)
    const gal = findMaxSafeBatchSize((b) =&gt; b &gt; limit);
    assert.equal(gal.maxBatch, limit);
    console.log(
      'OOM limit=' +
        String(limit).padStart(5) +
        ' | linear probes=' +
        String(linProbes).padStart(5) +
        ' | galloping+binary probes=' +
        String(gal.probes).padStart(2)
    );
  }
}

runDifferentialTests();
benchLinearVsBinary();
benchRotatedAdversary();
benchAnswerSpace();
benchGallopingProbe();
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 4 Notes (LabFlow — Chapter 4: Binary Search)

## 1. Task 1 — Hand trace: bookingSlotRange(slots, 135) &amp; Loop Invariant

Array: slots = [100, 120, 120, 120, 150, 180, 180, 210] (n = 8)
Query: lowerBound(slots, 135) = firstTrue(0, 8, (i) =&gt; slots[i] &gt;= 135)

| Step | lo | hi | mid | slots[mid] | ok (slots[mid] &gt;= 135) | Update |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 8 | 4 | 150 | T | hi = 4 |
| 2 | ? | ? | ? | ? | ? | ? |
| 3 | ? | ? | ? | ? | ? | ? |
| Stop | ? | ? | - | - | lo === hi -&gt; insertAt = ?, first = ? | return lo |

Loop invariant (1-2 sentences in your own words):
- TODO:

## 2. Task 5 — Root causes (Incidents 5A-5D)

- Incident 5A (findInsertSlotBuggy): TODO
- Incident 5B (findFirstBrokenReleaseBuggy): TODO
- Incident 5C (findRotatedMinBuggy): TODO
- Incident 5D (minWorkersCapacityBuggy): TODO

## 3. Task 6 — Benchmark 2 (Rotated duplicate adversary: 17 vs 100000 steps)

- TODO:

## 4. Task 6 — Benchmark 4 (Galloping OOM probe: 20 vs 542 probes &amp; ~10% safety margin)

- TODO:
EOF</code></pre>
<p>Kiểm tra cấu trúc thư mục <code>khoi-dau/</code> vừa tạo:</p>
<pre><code class="language-text">khoi-dau/
  lab4.mjs           # 12 exports with TODO markers (Tasks 1-4)
  incident-buggy.mjs # 4 real Chapter 4 staging bugs to diagnose &amp; patch (Task 5)
  lab4.test.mjs      # 12 unit tests covering Tasks 1-4 (node:test)
  incident.test.mjs  # 4 regression tests for Task 5
  bench.mjs          # 200 seeded differential trials + 4 real benchmarks (Task 6)
  NOTES.md           # 4-section notes template (Task 1 trace, Task 5, Benchmark 2 &amp; 4)</code></pre>
<p>Vào thư mục <code>khoi-dau/</code> và chạy thử bộ test khởi đầu một lần để chắc chắn mọi thứ đã nối đúng (cả 12 test sẽ báo đỏ lỗi <code>TODO</code>):</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab4.test.mjs</code></pre>
<div class="out">✖ T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end (1.094167ms)
✖ T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries (0.104459ms)
✖ T1.3 countCompatibleDevices: sort once without mutating input and binary search per task (0.074708ms)
✖ T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates (0.075833ms)
✖ T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing (0.063959ms)
✖ T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk) (0.060125ms)
✖ T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks (0.060459ms)
✖ T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general) (0.114083ms)
✖ T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1 (0.078833ms)
✖ T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency (0.119375ms)
✖ T4.2 findUnpairedSensorId: binary search on pair indices in O(log n) (0.070333ms)
✖ T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue (0.085ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.2715
…</div>
<p class="note-ct">Cột thời gian mili-giây trong <code>node --test</code> được đo trên máy soạn (macOS arm64, Node v26.8.1) và sẽ khác đôi chút trên máy bạn; mọi tiêu chí <strong>Đạt khi</strong> chỉ dựa vào số <code>pass</code>/<code>fail</code> và các đại lượng thuật toán cố định, không dựa vào số mili-giây.</p>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Khuôn bất biến duy nhất &amp; các bài toán cận (Bài 4.1 &amp; 4.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Bài 4.1</a> bạn đã thấy mọi câu hỏi ranh giới kinh điển — LC 704, LC 35, LC 34, và câu hỏi phụ đề trong <code>BangPhuDe.tsx</code> — đều thu về ĐÚNG MỘT vòng lặp khi giữ chặt bất biến nửa mở <code>[lo, hi)</code> ("bên trái <code>lo</code> toàn F; từ <code>hi</code> trở đi toàn T"). Ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">Bài 4.4</a> bạn mở rộng cùng khuôn đó sang kho lịch sử cấu hình chỉ ghi thêm (LC 981) và bài toán sắp một lần tìm nhiều lần (LC 2300).</p>
<p><strong>Việc cần cài đặt trong <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>firstTrue(lo, hi, ok)</code>: tìm số nguyên nhỏ nhất trong đoạn nửa mở <code>[lo, hi)</code> mà <code>ok</code> trả đúng (hoặc trả <code>hi</code> nếu không có). Giữ chặt bất biến vòng lặp và dùng công thức điểm giữa chống tràn số.</li>
  <li><code>lowerBound(arr, target)</code> và <code>upperBound(arr, target)</code>: uỷ quyền trực tiếp cho <code>firstTrue</code> để tìm chỉ số đầu tiên <code>&gt;= target</code> và chỉ số đầu tiên <code>&gt; target</code> (không chép lại vòng <code>while</code>).</li>
  <li><code>bookingSlotRange(timestamps, targetTs)</code>: kết hợp <code>lowerBound</code> và <code>upperBound</code> trả về <code>{ first, last, count, insertAt }</code>. Khi không thấy <code>targetTs</code> (kể cả mảng rỗng hoặc vượt cuối mảng), trả <code>{ first: -1, last: -1, count: 0, insertAt }</code> mà không đọc lố ra ngoài mảng.</li>
  <li><code>LabConfigTimeline</code>: <code>set(key, value, timestamp)</code> nối vào cuối hai mảng song song <code>times</code>/<code>values</code> của từng khoá trong O(1); <code>get(key, timestamp)</code> trả giá trị mới nhất tại mốc <code>&lt;= timestamp</code> trong O(log k) bằng <code>firstTrue</code>, hoặc <code>''</code> nếu không có khoá hay mọi mốc đều lớn hơn <code>timestamp</code>.</li>
  <li><code>countCompatibleDevices(taskLoads, devicePower, minScore)</code>: sao chép và sắp xếp <code>devicePower</code> theo số một lần (tuyệt đối không sửa mảng đầu vào và không gọi <code>.sort()</code> trần!), rồi tìm nhị phân bằng <code>firstTrue</code> cho từng tác vụ để đếm số thiết bị có <code>load * power &gt;= minScore</code>.</li>
</ul>
<p><strong>Lập bảng vết tay &amp; kiểm bất biến (điền vào mục 1 của <code>khoi-dau/NOTES.md</code>):</strong> trước khi sang Nhiệm vụ 2, tự tay lập bảng vết cho <code>lowerBound(slots, 135)</code> bên trong <code>bookingSlotRange(slots, 135)</code> với <code>slots = [100, 120, 120, 120, 150, 180, 180, 210]</code> (<code>n = 8</code>). Hàng 1 đã điền mẫu; bạn tự điền bước 2–3, dòng dừng và viết 1–2 câu phát biểu bất biến vòng lặp bằng lời của mình (điều gì đúng bên trái <code>lo</code>, từ <code>hi</code> trở đi, và vì sao trả <code>lo</code> khi <code>lo === hi</code> chắc chắn trúng <code>T</code> đầu tiên):</p>
<table>
<thead><tr><th>Bước</th><th><code>lo</code></th><th><code>hi</code></th><th><code>mid</code></th><th><code>slots[mid]</code></th><th><code>ok</code> (<code>&gt;= 135</code>)</th><th>Cập nhật</th></tr></thead>
<tbody>
<tr><td>1 (mẫu)</td><td><code>0</code></td><td><code>8</code></td><td><code>4</code></td><td><code>150</code></td><td><code>T</code></td><td><code>hi = 4</code></td></tr>
<tr><td>2</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td></tr>
<tr><td>3</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td><td>?</td></tr>
<tr><td>Dừng</td><td>?</td><td>?</td><td>—</td><td>—</td><td><code>lo === hi</code> → <code>insertAt = ?</code>, <code>first = ?</code></td><td>trả <code>lo</code></td></tr>
</tbody>
</table>
<p>Chạy bộ test của Nhiệm vụ 1:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1" lab4.test.mjs</code></pre>
<p><strong>Output mong đợi</strong> (số mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end (1.6665ms)
✔ T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries (0.136125ms)
✔ T1.3 countCompatibleDevices: sort once without mutating input and binary search per task (0.153291ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.661167</div>
<p><strong>Đạt khi:</strong> <code>T1.1</code>, <code>T1.2</code> và <code>T1.3</code> đều báo <code>pass 3</code>, <code>fail 0</code>, mọi hàm đều gọi lại <code>firstTrue</code> chứ không chép lại vòng <code>while</code>, và mục 1 của <code>khoi-dau/NOTES.md</code> đã điền đủ bảng vết cùng 1–2 câu phát biểu bất biến.</p>

<h4>Nhiệm vụ 2 — Nhật ký vòng bị xoay, dò đỉnh thông lượng &amp; ma trận 2D (Bài 4.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-2-xoay">Bài 4.2</a> chứng minh tìm kiếm nhị phân KHÔNG cần mảng đã sắp — nó chỉ cần một câu hỏi có/không có ranh giới <code>F -&gt; T</code>. Quan trọng không kém, bài chỉ ra hai chỗ nhị phân ngây thơ gãy: mảng xoay có phần tử trùng (phải cắt đuôi trùng và chấp nhận O(n) xấu nhất) và ma trận chỉ sắp theo hàng + cột (LC 240, đi bậc thang O(m + n) mới đúng).</p>
<p><strong>Việc cần cài đặt trong <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>findRingLogOldestIndex(timestamps)</code> (LC 153 / 154): mảng rỗng trả <code>-1</code>; còn lại trả về <em>đúng chỉ số bắt đầu xoay (mục cũ nhất)</em> nơi thứ tự không giảm quay vòng bắt đầu (nếu mọi phần tử bằng nhau như <code>[5, 5, 5, 5]</code> thì mọi điểm xoay giống hệt nhau nên trả <code>0</code>). Chú ý ca phần tử trùng quay vòng — kể cả khi chính <em>giá trị nhỏ nhất</em> bị cắt đôi ở hai đầu như <code>[1, 3, 3, 1, 1]</code> (mục cũ nhất là <code>3</code>, đọc vòng từ 3 ra <code>1, 1, 1, 3, 3</code>) hay <code>[2, 5, 2, 2]</code> (mục cũ nhất là <code>2</code>): chỉ cắt các bản sao của <code>timestamps[0]</code> ở đuôi sẽ cắt mất đoạn giá trị nhỏ nhất đó trừ khi bạn kiểm thêm trường hợp phần tử ngay trước đuôi bị cắt lớn hơn hẳn <code>timestamps[0]</code>!</li>
  <li><code>searchRotatedDistinct(timestamps, target)</code> (LC 33): mọi mốc đều đôi một khác nhau (<em>không</em> cắt đuôi). Dùng cách hai lượt rõ ràng của Bài 4.2 — Lượt 1 tìm điểm xoay bằng <code>firstTrue</code>; Lượt 2 chạy <code>firstTrue</code> trên đúng nửa đã sắp có thể chứa <code>target</code>, rồi kiểm khớp chính xác hoặc trả <code>-1</code>.</li>
  <li><code>findThroughputPeak(rpsSamples)</code> (LC 162): hai điểm kề khác nhau; trả về chỉ số một đỉnh bất kỳ trong O(log n) bằng <code>firstTrue</code> dựa trên so sánh độ dốc cục bộ, chú ý chọn cận trên sao cho không đọc vượt phần tử cuối.</li>
  <li><code>searchRoomSeatMatrix(matrix, target)</code> (LC 74): coi ma trận <code>rows * cols</code> sắp nối tiếp toàn cục theo hàng như một mảng ảo 1 chiều và tìm bằng <code>firstTrue</code> trong O(log(rows * cols)).</li>
  <li><code>searchMetricTableStaircase(matrix, target)</code> (LC 240): mỗi hàng và mỗi cột đều tăng dần nhưng hàng sau KHÔNG nối tiếp toàn cục sau hàng trước. KHÔNG dùng tìm kiếm nhị phân — loại bỏ mỗi bước một hàng hoặc một cột trong O(m + n) từ một góc.</li>
</ul>
<p>Chạy bộ test của Nhiệm vụ 2:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2" lab4.test.mjs</code></pre>
<p><strong>Output mong đợi</strong> (số mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates (1.129834ms)
✔ T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing (0.122334ms)
✔ T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk) (0.132541ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.74425</div>
<p><strong>Đạt khi:</strong> <code>T2.1</code>, <code>T2.2</code> và <code>T2.3</code> báo <code>pass 3</code>, <code>fail 0</code>, vượt qua cả mảng xoay có phần tử trùng quay vòng như <code>[9, 9, 9, 3, 9] -&gt; 3</code>, <code>[1, 3, 3, 1, 1] -&gt; 3</code> và <code>[2, 5, 2, 2] -&gt; 2</code>, lẫn ma trận không sắp theo hàng nối tiếp.</p>

<h4>Nhiệm vụ 3 — Tìm kiếm nhị phân trên không gian đáp án (Bài 4.3 &amp; 4.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Bài 4.3</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">Bài 4.4</a> biến các đề tối ưu khó thành khoảng hai mươi dòng code bằng cách tìm trực tiếp trên khoảng các đáp án có thể thay vì trên chỉ số mảng. Hãy đi đủ 4 bước sau trước khi gõ từng hàm:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gọi tên đáp án x</span><span class="lz-d">Viết rõ x là gì: tốc độ tải, sức chứa mỗi ngày, hay khoảng cách cảm biến nhỏ nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết check(x) O(n)</span><span class="lz-d">Mô phỏng tham lam trả đúng/sai — tuyệt đối không lồng tìm kiếm trong check(x).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chứng minh đơn điệu</span><span class="lz-d">Một câu: x được thì x + 1 có được không (F…F T…T) hay x - 1 được (T…T F…F)?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn [lo, hi) + firstTrue</span><span class="lz-d">Chọn cận chặt với <code>hi</code> chắc chắn là <code>T</code>; với bài lớn nhất của nhỏ nhất, lật điều kiện về <code>F…F T…T</code> để giữ nguyên một khuôn.</span></div>
</div>

<p><strong>Việc cần cài đặt trong <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>minUploadRate(chunkSizes, maxHours)</code> (LC 875): tìm tốc độ tải nguyên nhỏ nhất (MB/giờ) sao cho tải hết các mảnh (mỗi mảnh làm tròn lên theo giờ nguyên) kịp trong <code>maxHours</code>. Chọn cận chặt sao cho cận trên chắc chắn khả thi.</li>
  <li><code>minDailyBatchCapacity(jobWeights, maxDays)</code> (LC 1011 / LC 410): tìm sức chứa hằng ngày nhỏ nhất để xử lý hết các công việc theo đúng thứ tự trong <code>maxDays</code>. Viết hàm kiểm tham lam O(n) gọn sạch và chọn cận dưới/trên chặt để không công việc nào vượt sức chứa.</li>
  <li><code>maxMinSensorGap(positions, sensorCount)</code> (LC 1552): đặt <code>sensorCount</code> cảm biến vào các vị trí có sẵn sao cho khoảng cách nhỏ nhất giữa hai cảm biến bất kỳ lớn nhất có thể. Không sửa mảng <code>positions</code>; sắp xếp bản sao, viết hàm kiểm đặt cảm biến tham lam, và tái sử dụng ĐÚNG khuôn <code>firstTrue</code> (không viết vòng lặp "T cuối cùng" riêng).</li>
</ul>
<p>Chạy bộ test của Nhiệm vụ 3:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3" lab4.test.mjs</code></pre>
<p><strong>Output mong đợi</strong> (số mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks (0.634084ms)
✔ T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general) (0.138958ms)
✔ T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1 (0.468291ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 78.180833</div>
<p><strong>Đạt khi:</strong> <code>T3.1</code>, <code>T3.2</code> và <code>T3.3</code> báo <code>pass 3</code>, <code>fail 0</code>, và <code>maxMinSensorGap</code> tái sử dụng <code>firstTrue</code> chứ không viết vòng lặp "T cuối cùng" riêng.</p>

<h4>Nhiệm vụ 4 — Tìm phi mã dò trần OOM, tìm trên chỉ số cặp &amp; cắt tiêu đề PDF (Bài 4.3 &amp; 4.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Bài toán ngoài đời hiếm khi cho sẵn cận trên <code>hi</code> đẹp hay một mảng giá trị đã sắp. Ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Bài 4.3</a> bạn đã gặp hai bài toán thật: (1) dò batch size lớn nhất trước khi hết bộ nhớ OOM (nối trực tiếp nỗi đau VPS 6 GB của <code>cuongthai.com</code> từng bị hệ điều hành giết <code>Exited (137)</code>) bằng tìm phi mã (galloping / exponential search), và (2) cắt ngắn tiêu đề báo cáo PDF trong <code>src/services/work/reportBuilder.ts</code> (<code>fitText</code>). Ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-4-luyen">Bài 4.4</a> bạn tìm phần tử lẻ cặp (LC 540) bằng cách nhị phân trên chỉ số cặp.</p>
<p><strong>Việc cần cài đặt trong <code>lab4.mjs</code>:</strong></p>
<ul>
  <li><code>findMaxSafeBatchSize(isOom)</code>: bọc <code>isOom</code> để đếm mọi lần gọi vào <code>probes</code>. Xử lý trường hợp ngay batch size <code>1</code> đã OOM (trả <code>maxBatch: 0</code>); ngược lại kẹp cận trên chưa biết bằng cách nhân đôi (<code>1, 2, 4, 8, …</code>) tới khi chạm OOM, rồi thu hẹp CHỈ khoảng nhân đôi cuối cùng bằng <code>firstTrue</code> và trả <code>{ maxBatch, probes }</code>. Với ngưỡng <code>541</code>, tìm phi mã + nhị phân chuẩn tốn đúng <code>20</code> lần dò!</li>
  <li><code>findUnpairedSensorId(sortedIds)</code> (LC 540): mọi mã cảm biến xuất hiện thành cặp kề nhau trừ đúng một mã lẻ. Dùng <code>firstTrue</code> trên chỉ số cặp (không phải chỉ số phần tử thô) để tìm và trả mã lẻ trong O(log n) mà không đọc vượt biên ở phần tử lẻ cuối cùng.</li>
  <li><code>fitReportTitle(title, charWidths, maxWidth)</code>: bọc hàm đo bề rộng để đếm <code>probes</code>. Nếu cả tiêu đề đã vừa <code>&lt;= maxWidth</code> thì trả nguyên vẹn sau 1 lần đo; ngược lại dùng <code>firstTrue</code> tìm tiền tố dài nhất khi ghép thêm <code>'...'</code> vẫn không vượt <code>maxWidth</code> (trả <code>''</code> nếu ngay cả <code>'...'</code> cũng quá rộng), trả về <code>{ text, probes }</code>.</li>
</ul>
<p>Chạy bộ test của Nhiệm vụ 4 (rồi chạy cả 12 test trong <code>lab4.test.mjs</code>):</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4" lab4.test.mjs</code></pre>
<p><strong>Output mong đợi</strong> (số mili-giây sẽ khác trên máy bạn):</p>
<div class="out">✔ T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency (0.635625ms)
✔ T4.2 findUnpairedSensorId: binary search on pair indices in O(log n) (0.085333ms)
✔ T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue (0.157916ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.592</div>
<p><strong>Đạt khi:</strong> <code>T4.1</code>, <code>T4.2</code> và <code>T4.3</code> báo <code>pass 3</code>, <code>fail 0</code>, và lệnh <code>node --test --test-reporter=spec lab4.test.mjs</code> vượt qua đủ <strong>12/12</strong> test.</p>

<h4>Nhiệm vụ 5 — Xử lý sự cố: Chẩn đoán &amp; vá 4 lỗi Chương 4 thật (<code>incident-buggy.mjs</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm và review code bạn ít khi viết tìm kiếm nhị phân từ trang trắng — phần lớn thời gian bạn phải bắt các lỗi treo vòng lặp lệch một, lỗi tràn số khi dữ liệu phình to, hay hàm kiểm tham lam sai ngầm trong mã có sẵn. Hãy chạy bộ test sự cố TRƯỚC khi sửa để xem tận mắt 4 dấu vết lỗi thật:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Output lỗi mong đợi trước khi vá:</strong></p>
<div class="out">✖ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.419833ms)
✖ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.090292ms)
✖ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.606875ms)
✖ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (0.5485ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.164542
…
✖ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.419833ms)
  Error: STUCK: infinite loop at lo=1, hi=2
…
✖ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.090292ms)
  Error: OVERFLOW: negative mid=-572483648 from lo=1050000001, hi=2100000000
…
✖ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.606875ms)
  4 !== 2
…
✖ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (0.5485ms)
  5 !== 14</div>
<p>Đọc từng lỗi trong <code>incident-buggy.mjs</code>, vá đủ cả 4 hàm, và điền vào mục 2 của <code>khoi-dau/NOTES.md</code> 1–2 câu nguyên nhân gốc cho mỗi sự cố:</p>
<ol>
  <li><strong>Sự cố 5A (<code>findInsertSlotBuggy</code> — Bài 4.1):</strong> chết với <code>STUCK: infinite loop at lo=1, hi=2</code> (và không trả được <code>arr.length</code> khi target lớn hơn mọi phần tử). Sửa cả cận <code>hi</code> ban đầu lẫn nhánh <code>else</code>.</li>
  <li><strong>Sự cố 5B (<code>findFirstBrokenReleaseBuggy</code> — Bài 4.1):</strong> chết với <code>OVERFLOW: negative mid=-572483648 from lo=1050000001, hi=2100000000</code> vì phép dịch bit <code>&gt;&gt; 1</code> trong JS ép tổng về số nguyên 32 bit có dấu. Đổi sang công thức điểm giữa chống tràn số.</li>
  <li><strong>Sự cố 5C (<code>findRotatedMinBuggy</code> — Bài 4.2):</strong> trả sai lặng lẽ ra <code>4</code> thay vì <code>2</code> trên <code>[4, 4, 4, 2, 4, 4]</code> vì mọi phần tử đều <code>&lt;= 4</code>. Cắt các phần tử cuối bằng <code>arr[0]</code> trước khi lấy <code>last = arr[hi - 1]</code>.</li>
  <li><strong>Sự cố 5D (<code>minWorkersCapacityBuggy</code> — Bài 4.3):</strong> trả ra sức chứa <code>5</code> cho <code>[5, 9, 4, 8, 6]</code> dù riêng một việc đã nặng <code>9</code>! Tìm đủ ba lỗi: sai <code>lo</code>, đếm <code>days</code> từ 0 thay vì 1, và đánh rơi công việc tràn ngày thay vì đưa vào <code>load</code> của ngày mới.</li>
</ol>
<p>Chạy lại <code>incident.test.mjs</code> sau khi vá:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p><strong>Output mong đợi sau khi vá:</strong></p>
<div class="out">✔ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.5555ms)
✔ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.199834ms)
✔ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.166834ms)
✔ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (1.033041ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.361208</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, và <code>NOTES.md</code> giải thích rõ nguyên nhân gốc của cả 4 sự cố.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca) &amp; 4 phép đo hiệu năng thật (<code>bench.mjs</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Qua 12 unit test viết tay chưa đủ bảo đảm không còn lỗi biên — nhớ 4 bản "gần đúng" ở Bài 4.1 đều qua được vài ví dụ đẹp! Trong <code>bench.mjs</code> bạn sẽ hoàn thiện hai chỗ <code>TODO</code> ngắn, chạy 200 ca kiểm thử đối chiếu cố định seed so với trọng tài vét cạn, và tự đo 4 câu chuyện hiệu năng của Chương 4 ngay trên CPU của mình:</p>
<ul>
  <li><strong>Nhiệm vụ 6.1:</strong> Cài đặt <code>bruteMinDailyBatchCapacity(weights, maxDays)</code> trong <code>bench.mjs</code>: bắt đầu từ <code>cap = max(weights)</code> và tăng <code>cap</code> thêm 1 tới khi <code>greedyDaysNeeded(weights, cap) &lt;= maxDays</code>.</li>
  <li><strong>Nhiệm vụ 6.2:</strong> Thêm ít nhất <strong>2</strong> ca biên do chính bạn nghĩ ra vào <code>CUSTOM_EDGE_CASES</code> (ví dụ một việc cực nặng nằm cuối <code>[1, 1, 1, 50]</code> và các việc bằng nhau chia chẵn số ngày <code>[9, 9, 9, 9, 9, 9]</code>).</li>
  <li><strong>Nhiệm vụ 6.3:</strong> Chạy <code>node bench.mjs</code> và điền vào mục 3 và 4 của <code>khoi-dau/NOTES.md</code>: (a) vì sao Benchmark 2 tăng vọt từ <code>17</code> bước lên <code>100000</code> bước trước mảng trùng (và vì sao không thuật toán nào tránh được O(n)), và (b) vì sao Benchmark 4 tìm ra trần OOM <code>541</code> chỉ sau <code>20</code> lần dò thay vì <code>542</code>, cộng lý do kỹ sư vẫn phải chừa biên an toàn ~10% ngoài thực tế.</li>
</ul>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p><strong>Output mong đợi</strong> (đo trên máy soạn macOS arm64, Node v26.8.1 — giá trị <code>ms</code> trên máy bạn sẽ khác, dòng <code>CUSTOM-EDGE</code> in <code>N/N PASS</code> với <code>N</code> là số ca biên bạn thêm với <code>N &gt;= 2</code>, còn <code>avgCmp</code>, <code>steps</code>, <code>checks</code> và <code>probes</code> sẽ khớp tuyệt đối):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Linear scan vs Binary search (200 lookups each) ---
n=   1000 | linear avgCmp=    500.5 (   0.71 ms) | binary avgCmp=10.0 ( 0.08 ms)
n= 100000 | linear avgCmp=  50000.5 (   9.53 ms) | binary avgCmp=16.6 ( 0.13 ms)
n=5000000 | linear avgCmp=2500000.5 ( 639.07 ms) | binary avgCmp=22.3 ( 0.23 ms)
--- Benchmark 2: Rotated ring-log distinct vs duplicate adversary (n=100000) ---
distinct rotated | idx=63421 | steps=    17 | time=0.045 ms
duplicate attack | idx=1     | steps=100000 | time=0.425 ms
--- Benchmark 3: Answer-space search linear vs binary (n=400 jobs, maxDays=4) ---
ans=15037 | linear checks=14789 (8.57 ms) | binary checks=16 (0.011 ms)
--- Benchmark 4: GPU/VPS OOM batch probing linear vs galloping ---
OOM limit=  541 | linear probes=  542 | galloping+binary probes=20
OOM limit=20000 | linear probes=20001 | galloping+binary probes=30</div>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), đủ cả 4 khối benchmark với mã thoát 0, và <code>khoi-dau/NOTES.md</code> trả lời đủ mọi mục yêu cầu.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trộn đoạn nửa mở <code>[lo, hi)</code> với <code>hi = n - 1</code> hay <code>lo = mid</code>, hoặc viết <code>(lo + hi) &gt;&gt; 1</code> trong JavaScript.</strong> Đặt <code>hi = n - 1</code> làm đáp án "sau phần tử cuối" trở thành bất khả thi (hỏng LC 35 và tra cứu vượt cuối mảng). Đặt <code>lo = mid</code> cùng phép làm tròn xuống sẽ treo vô tận ngay khi <code>hi = lo + 1</code> mà <code>ok(lo)</code> sai. Còn viết <code>(lo + hi) &gt;&gt; 1</code> gây tràn số nguyên 32 bit có dấu ngay khi <code>lo + hi &gt; 2^31 - 1</code> — y hệt lỗi JDK năm 2006 của Joshua Bloch (<code>JDK-6412541</code>) với <code>(lo + hi) / 2</code> trong Java. Cách tránh: LUÔN viết <code>[0, n)</code>, <code>lo + Math.floor((hi - lo) / 2)</code> (Java: <code>lo + (hi - lo) / 2</code>), <code>hi = mid</code> và <code>lo = mid + 1</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng tìm kiếm nhị phân ở nơi tính đơn điệu âm thầm bị phá vỡ.</strong> Ba chỗ kinh điển: (1) mảng xoay có phần tử trùng như <code>[4, 4, 4, 2, 4, 4]</code> khiến hàng <code>a[i] &lt;= last</code> toàn T (phải cắt đuôi bằng <code>a[0]</code>, xấu nhất O(n)); (2) ma trận kiểu LC 240 chỉ sắp riêng từng hàng và từng cột chứ không sắp nối tiếp toàn ma trận (phải đi bậc thang O(m + n) từ góc trên phải); và (3) hàm kiểm ngoài đời bị nhiễu hoặc chập chờn như test flaky trong <code>git bisect</code> hay phân mảnh bộ nhớ GPU (một lần trả sai đẩy nhị phân rẽ hẳn sang nửa sai).</p></div>

<ul>
  <li><strong>Đọc <code>arr[first]</code> trước khi kiểm <code>first &lt; arr.length</code>:</strong> <em>Triệu chứng:</em> <code>bookingSlotRange</code> hoặc <code>searchRotatedDistinct</code> văng <code>ArrayIndexOutOfBoundsException</code> trong Java hoặc so sánh với <code>undefined</code> trong JS. <em>Nguyên nhân:</em> khi target lớn hơn mọi phần tử, <code>lowerBound</code> trả về <code>n</code>. <em>Cách sửa:</em> luôn kiểm ngắn mạch <code>first === arr.length || arr[first] !== target</code>.</li>
  <li><strong>Gọi <code>.sort()</code> không có hàm so sánh trong JavaScript (hoặc làm biến đổi mảng đầu vào):</strong> <em>Triệu chứng:</em> <code>countCompatibleDevices</code> hoặc <code>maxMinSensorGap</code> xếp <code>10</code> đứng trước <code>2</code>, làm nhị phân trả rác lặng lẽ vì mảng thực chất CHƯA sắp theo số! <em>Nguyên nhân:</em> <code>Array.prototype.sort()</code> mặc định sắp theo chữ cái và sửa trực tiếp mảng gốc. <em>Cách sửa:</em> luôn viết <code>arr.slice().sort((a, b) =&gt; a - b)</code>.</li>
  <li><strong>Trả về sớm khi thấy <code>arr[mid] === target</code> ở bài toán tìm ranh giới:</strong> <em>Triệu chứng:</em> <code>bookingSlotRange([100, 120, 120, 120, 150], 120)</code> trả chỉ số <code>2</code> thay vì <code>1</code>. <em>Nguyên nhân:</em> khớp <code>target</code> mới chỉ tìm được <em>một</em> bản sao, chưa chắc là bản sao <em>đầu tiên</em>. <em>Cách sửa:</em> không return sớm trong <code>firstTrue</code>; cứ kéo <code>hi = mid</code> cho tới khi <code>lo === hi</code>.</li>
  <li><strong>Lỗi lệch một trong hàm kiểm tham lam <code>check(x)</code> (Nhiệm vụ 3 &amp; Sự cố 5D):</strong> <em>Triệu chứng:</em> nhị phân trả sức chứa nhỏ bất hợp lý hoặc đếm sai số ngày dù <code>firstTrue</code> không sai một chữ. <em>Nguyên nhân:</em> đếm <code>days = 0</code> thay vì <code>1</code>, đặt <code>lo = 1</code> nhỏ hơn kiện nặng nhất, hoặc đặt <code>load += w</code> trong nhánh <code>else</code> làm mất kiện tràn ngày. <em>Cách sửa:</em> chạy thử riêng <code>check(x)</code> với 4–5 giá trị chọn tay xem hàng có đúng dạng <code>F…F T…T</code> trước khi lắp vào <code>firstTrue</code>.</li>
  <li><strong>Quên đặt <code>hi = n - 1</code> trong <code>findThroughputPeak</code>:</strong> <em>Triệu chứng:</em> <code>rpsSamples[mid] &gt; rpsSamples[mid + 1]</code> so một số với <code>undefined</code> tại <code>mid = n - 1</code>. <em>Nguyên nhân:</em> tìm trên <code>[0, n)</code> thay vì <code>[0, n - 1)</code>. <em>Cách sửa:</em> chỉ số <code>n - 1</code> tự nó đã là một <code>T</code> biết trước (ngoài mảng coi như <code>-Infinity</code>), nên truyền <code>hi = n - 1</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Câu hỏi dẫn: hướng nghĩ và dáng hàng F…F T…T (chỉ mở khi bí)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Trong <code>LabConfigTimeline.get</code>, các mốc thời gian tăng nghiêm ngặt. Mốc mới nhất <code>&lt;= t</code> nằm ngay trước ô nào trong mảng? Câu hỏi có/không đơn điệu nào xếp mọi mốc <code>&lt;= t</code> về phía <code>F</code> và mọi mốc lớn hơn về phía <code>T</code>?</li>
  <li><strong>Nhiệm vụ 2:</strong> Trên mảng xoay, vì sao so với <code>a[0]</code> lại rắc rối khi mảng không bị xoay (xoay 0 bước), trong khi so với phần tử cuối lại tách gọn hai nửa? Với <code>findRingLogOldestIndex</code>, điều gì xảy ra trên <code>[1, 3, 3, 1, 1]</code> sau khi bạn cắt các số <code>1</code> ở đuôi — chỗ tụt dốc thực sự nằm ở đâu? Còn với <code>findThroughputPeak</code>, khi đi từ trái sang phải qua một dãy núi, so sánh cục bộ nào giữa hai ô kề nhau đổi từ <code>F</code> sang <code>T</code> ngay tại đỉnh đầu tiên?</li>
  <li><strong>Nhiệm vụ 3:</strong> Trong <code>maxMinSensorGap</code>, khi <code>gap</code> tăng dần thì <code>canPlace(gap)</code> có dạng <code>T…T F…F</code>. Vậy hàng F/T của <code>!canPlace(gap)</code> trông thế nào, và khoảng cách khả thi lớn nhất đứng ở vị trí nào so với ô <code>T</code> đầu tiên của <code>!canPlace</code>?</li>
  <li><strong>Nhiệm vụ 4:</strong> Trong <code>findUnpairedSensorId</code>, hãy nhìn các cặp <code>(0, 1), (2, 3), (4, 5)…</code>: điều gì đúng cho mọi cặp <em>trước</em> phần tử lẻ so với mọi cặp <em>từ phần tử lẻ trở đi</em>? Còn trong <code>findMaxSafeBatchSize</code>, ngay khi bước nhân đôi chạm OOM tại <code>bound * 2</code>, chính xác khoảng số nguyên nào vẫn cần tìm nhị phân?</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức điều kiện, cận [lo, hi) chính xác và các ca biên dễ vấp</summary>
<ul>
  <li><strong>Nhiệm vụ 1.2 &amp; 1.3 (<code>LabConfigTimeline.get</code> &amp; <code>countCompatibleDevices</code>):</strong> Với "mốc mới nhất &lt;= t", dùng <code>firstTrue(0, times.length, (i) =&gt; times[i] &gt; t) - 1</code> (trả <code>''</code> nếu chỉ số &lt; 0). Với <code>countCompatibleDevices</code>, sao chép và sắp bằng <code>devicePower.slice().sort((a, b) =&gt; a - b)</code>; với từng <code>load</code>, <code>idx = firstTrue(0, m, (j) =&gt; load * sorted[j] &gt;= minScore)</code> là thiết bị đầu tiên đạt chuẩn, nên số lượng là <code>m - idx</code>.</li>
  <li><strong>Nhiệm vụ 2.1a (<code>findRingLogOldestIndex</code> — cho phép trùng):</strong> Cắt các bản sao của <code>a[0]</code> ở cuối bằng <code>while (hi &gt; 1 &amp;&amp; a[hi - 1] === a[0]) hi--;</code>. Trước hết kiểm ca giá trị nhỏ nhất quay vòng: nếu <code>hi &lt; a.length &amp;&amp; a[hi - 1] &gt; a[0]</code> thì chỗ tụt dốc nằm ngay giữa <code>hi - 1</code> và <code>hi</code>, nên trả thẳng <code>hi</code>! Ngược lại đọc <code>last = a[hi - 1]</code> (KHÔNG phải <code>a[a.length - 1]</code>!) và trả <code>firstTrue(0, hi, (i) =&gt; a[i] &lt;= last)</code>.</li>
  <li><strong>Nhiệm vụ 2.1b (<code>searchRotatedDistinct</code> — mảng khác nhau, KHÔNG cắt đuôi):</strong> Vì mọi phần tử đôi một khác nhau nên KHÔNG cắt đuôi — đọc thẳng <code>last = a[n - 1]</code>. Lượt 1 tìm <code>pivot = firstTrue(0, n, (i) =&gt; a[i] &lt;= last)</code>. Lượt 2 tìm trong <code>[pivot, n)</code> nếu <code>target &lt;= last</code>, ngược lại trong <code>[0, pivot)</code>, rồi kiểm <code>idx &lt; hi &amp;&amp; a[idx] === target</code>.</li>
  <li><strong>Nhiệm vụ 2.2 (<code>findThroughputPeak</code>):</strong> Chạy <code>firstTrue(0, n - 1, (i) =&gt; a[i] &gt; a[i + 1])</code>. Đặt <code>hi = n - 1</code> để không bao giờ đọc <code>a[n]</code>, vì chỉ số <code>n - 1</code> tự nó đã chắc chắn là <code>T</code> (ngoài mảng coi như <code>-Infinity</code>).</li>
  <li><strong>Nhiệm vụ 3.3 (<code>maxMinSensorGap</code>):</strong> Phủ định <code>canPlace</code> rồi trừ 1: <code>firstTrue(1, span + 1, (gap) =&gt; !canPlace(gap)) - 1</code> với <code>span = sorted[n - 1] - sorted[0]</code>. Phải đặt <code>hi = span + 1</code> (chứ không phải <code>span</code>!), vì khi <code>sensorCount === 2</code> đáp án chính là <code>span</code>, nên <code>span</code> vẫn khả thi (<code>F</code> với <code>!canPlace</code>) và <code>span + 1</code> mới là <code>T</code> chắc chắn đầu tiên.</li>
  <li><strong>Nhiệm vụ 4.1 &amp; 4.2 (<code>findMaxSafeBatchSize</code> &amp; <code>findUnpairedSensorId</code>):</strong> Trong <code>findMaxSafeBatchSize</code>, kiểm <code>probe(1)</code> trước, lặp <code>while (!probe(bound * 2)) bound *= 2;</code>, rồi trả <code>firstTrue(bound + 1, bound * 2, probe) - 1</code>. Trong <code>findUnpairedSensorId</code>, tìm chỉ số cặp <code>p</code> trong <code>[0, Math.floor((n - 1) / 2))</code> với <code>ok(p) = a[2 * p] !== a[2 * p + 1]</code> rồi trả <code>a[2 * p]</code>.</li>
  <li><strong>Nhiệm vụ 4.3 (<code>fitReportTitle</code>):</strong> Kiểm <code>measure(title) &lt;= maxWidth</code> trước (1 lần đo). Nếu không vừa, chạy <code>firstTrue(0, title.length, (k) =&gt; measure(title.slice(0, k) + '...') &gt; maxWidth)</code> rồi trừ 1.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung gần lời giải cho Nhiệm vụ 2–6</summary>
<p><strong>Nhiệm vụ 2.3 (ma trận ảo 1D so với đi bậc thang):</strong></p>
<pre><code class="language-javascript">// LC 74: ánh xạ chỉ số 1D k -&gt; (Math.floor(k / cols), k % cols)
const idx = firstTrue(0, rows * cols, (k) =&gt; matrix[Math.floor(k / cols)][k % cols] &gt;= target);
return idx &lt; rows * cols &amp;&amp; matrix[Math.floor(idx / cols)][idx % cols] === target;

// LC 240: đi bậc thang từ góc trên phải O(m + n)
let r = 0, c = matrix[0].length - 1;
while (r &lt; matrix.length &amp;&amp; c &gt;= 0) {
  if (matrix[r][c] === target) return true;
  if (matrix[r][c] &gt; target) c--; else r++;
}
return false;</code></pre>
<p><strong>Nhiệm vụ 5 (4 chỗ vá từ 1–4 dòng):</strong> 5A: <code>hi = sortedArr.length</code> và <code>lo = mid + 1</code>; 5B: <code>mid = lo + Math.floor((hi - lo) / 2)</code>; 5C: thêm <code>while (hi &gt; 1 &amp;&amp; arr[hi - 1] === arr[0]) hi--;</code> trước <code>const last = arr[hi - 1];</code>; 5D: <code>lo = Math.max(...jobs)</code>, <code>let days = 1</code>, và đưa <code>load += j</code> ra ngoài nhánh <code>else</code> để luôn cộng vào ngày hiện tại.</p>
<p><strong>Nhiệm vụ 6 (<code>bruteMinDailyBatchCapacity</code>):</strong> Khởi đầu <code>cap</code> bằng <code>max(weights)</code>, rồi <code>while (greedyDaysNeeded(weights, cap) &gt; maxDays) cap++; return cap;</code>.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — <code>firstTrue</code>, cận dưới/trên, <code>bookingSlotRange</code>, <code>LabConfigTimeline</code>, <code>countCompatibleDevices</code> + bảng vết tay</td><td>1.5</td><td><code>--test-name-pattern="^T1"</code> đạt 3/3; mọi hàm gọi <code>firstTrue</code>; không sửa mảng đầu vào; <code>NOTES.md</code> đủ bảng vết <code>bookingSlotRange(slots, 135)</code> &amp; bất biến.</td></tr>
<tr><td>Nhiệm vụ 2 — Nhật ký vòng (cắt trùng &amp; min quay vòng), tìm 2 lượt, tìm đỉnh, ma trận LC 74 &amp; LC 240</td><td>1.5</td><td><code>--test-name-pattern="^T2"</code> đạt 3/3 (kể cả <code>[1, 3, 3, 1, 1] -&gt; 3</code>); LC 240 dùng đi bậc thang O(m + n).</td></tr>
<tr><td>Nhiệm vụ 3 — Tìm trên không gian đáp án (<code>minUploadRate</code>, <code>minDailyBatchCapacity</code>, <code>maxMinSensorGap</code>)</td><td>1.5</td><td><code>--test-name-pattern="^T3"</code> đạt 3/3; LC 1552 tái sử dụng <code>firstTrue</code> bằng <code>!canPlace</code> và <code>- 1</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Tìm phi mã dò trần OOM, tìm trên chỉ số cặp (LC 540), cắt ngắn tiêu đề PDF</td><td>1.5</td><td><code>--test-name-pattern="^T4"</code> đạt 3/3; <code>limit = 541</code> đúng 20 lần dò; <code>lab4.test.mjs</code> xanh 12/12.</td></tr>
<tr><td>Nhiệm vụ 5 — Chẩn đoán &amp; vá đủ 4 sự cố trong <code>incident-buggy.mjs</code> + ghi chú nguyên nhân</td><td>2</td><td><code>incident.test.mjs</code> đạt 4/4 (0 lỗi) và <code>NOTES.md</code> giải thích rõ gốc rễ 5A–5D.</td></tr>
<tr><td>Nhiệm vụ 6 — Trọng tài vét cạn, &gt;= 2 ca biên tự thêm, 200 ca đối chiếu, 4 benchmark + phân tích</td><td>2</td><td><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), đủ 4 benchmark và <code>NOTES.md</code> phân tích Benchmark 2 &amp; 4.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Trọn bộ test 16/16 xanh + <code>bench.mjs</code> thoát mã 0 + đủ tệp nộp (<code>lab4.mjs</code>, <code>incident-buggy.mjs</code>, <code>bench.mjs</code>, <code>NOTES.md</code>).</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Mã đầy đủ <code>lab4.mjs</code> (Nhiệm vụ 1–4 — mọi phép tìm nhị phân gọi đúng một hàm <code>firstTrue</code>):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 4: Binary Search)
// Run tests: node --test --test-reporter=spec lab4.test.mjs

// --- Task 1: One Invariant Template &amp; Boundaries (Lessons 4.1 &amp; 4.4) ---

// Invariant: every index &lt; lo is false; every index &gt;= hi is true.
export function firstTrue(lo, hi, ok) {
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (ok(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

export function lowerBound(arr, target) {
  return firstTrue(0, arr.length, (i) =&gt; arr[i] &gt;= target);
}

export function upperBound(arr, target) {
  return firstTrue(0, arr.length, (i) =&gt; arr[i] &gt; target);
}

export function bookingSlotRange(timestamps, targetTs) {
  const first = lowerBound(timestamps, targetTs);
  const upper = upperBound(timestamps, targetTs);
  if (first === timestamps.length || timestamps[first] !== targetTs) {
    return { first: -1, last: -1, count: 0, insertAt: first };
  }
  return { first, last: upper - 1, count: upper - first, insertAt: first };
}

export class LabConfigTimeline {
  constructor() {
    this.store = new Map();
  }

  set(key, value, timestamp) {
    let entry = this.store.get(key);
    if (!entry) {
      entry = { times: [], values: [] };
      this.store.set(key, entry);
    }
    entry.times.push(timestamp);
    entry.values.push(value);
  }

  get(key, timestamp) {
    const entry = this.store.get(key);
    if (!entry) return '';
    const idx = firstTrue(0, entry.times.length, (i) =&gt; entry.times[i] &gt; timestamp) - 1;
    return idx &lt; 0 ? '' : entry.values[idx];
  }
}

export function countCompatibleDevices(taskLoads, devicePower, minScore) {
  const sorted = devicePower.slice().sort((a, b) =&gt; a - b);
  const m = sorted.length;
  const out = new Array(taskLoads.length);
  for (let i = 0; i &lt; taskLoads.length; i++) {
    const load = taskLoads[i];
    const idx = firstTrue(0, m, (j) =&gt; load * sorted[j] &gt;= minScore);
    out[i] = m - idx;
  }
  return out;
}

// --- Task 2: Rotated Ring-Logs, Peaks &amp; Matrices (Lesson 4.2) ---

export function findRingLogOldestIndex(timestamps) {
  if (timestamps.length === 0) return -1;
  let hi = timestamps.length;
  while (hi &gt; 1 &amp;&amp; timestamps[hi - 1] === timestamps[0]) {
    hi--;
  }
  if (hi &lt; timestamps.length &amp;&amp; timestamps[hi - 1] &gt; timestamps[0]) {
    return hi;
  }
  const last = timestamps[hi - 1];
  return firstTrue(0, hi, (i) =&gt; timestamps[i] &lt;= last);
}

export function searchRotatedDistinct(timestamps, target) {
  const n = timestamps.length;
  if (n === 0) return -1;
  const last = timestamps[n - 1];
  const pivot = firstTrue(0, n, (i) =&gt; timestamps[i] &lt;= last);
  const lo = target &lt;= last ? pivot : 0;
  const hi = target &lt;= last ? n : pivot;
  const idx = firstTrue(lo, hi, (i) =&gt; timestamps[i] &gt;= target);
  return idx &lt; hi &amp;&amp; timestamps[idx] === target ? idx : -1;
}

export function findThroughputPeak(rpsSamples) {
  return firstTrue(0, rpsSamples.length - 1, (i) =&gt; rpsSamples[i] &gt; rpsSamples[i + 1]);
}

export function searchRoomSeatMatrix(matrix, target) {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  const rows = matrix.length;
  const cols = matrix[0].length;
  const total = rows * cols;
  const idx = firstTrue(0, total, (k) =&gt; matrix[Math.floor(k / cols)][k % cols] &gt;= target);
  return idx &lt; total &amp;&amp; matrix[Math.floor(idx / cols)][idx % cols] === target;
}

export function searchMetricTableStaircase(matrix, target) {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  let r = 0;
  let c = matrix[0].length - 1;
  while (r &lt; matrix.length &amp;&amp; c &gt;= 0) {
    const v = matrix[r][c];
    if (v === target) return true;
    if (v &gt; target) c--;
    else r++;
  }
  return false;
}

// --- Task 3: Binary Search on the Answer Space (Lessons 4.3 &amp; 4.4) ---

export function minUploadRate(chunkSizes, maxHours) {
  let maxChunk = 0;
  for (const s of chunkSizes) {
    if (s &gt; maxChunk) maxChunk = s;
  }
  return firstTrue(1, maxChunk, (rate) =&gt; {
    let hours = 0;
    for (const s of chunkSizes) {
      hours += Math.ceil(s / rate);
    }
    return hours &lt;= maxHours;
  });
}

export function minDailyBatchCapacity(jobWeights, maxDays) {
  let maxW = 0;
  let totalW = 0;
  for (const w of jobWeights) {
    if (w &gt; maxW) maxW = w;
    totalW += w;
  }
  return firstTrue(maxW, totalW, (cap) =&gt; {
    let days = 1;
    let load = 0;
    for (const w of jobWeights) {
      if (load + w &gt; cap) {
        days++;
        load = 0;
      }
      load += w;
    }
    return days &lt;= maxDays;
  });
}

export function maxMinSensorGap(positions, sensorCount) {
  const sorted = positions.slice().sort((a, b) =&gt; a - b);
  const canPlace = (gap) =&gt; {
    let placed = 1;
    let prev = sorted[0];
    for (let i = 1; i &lt; sorted.length; i++) {
      if (sorted[i] - prev &gt;= gap) {
        placed++;
        prev = sorted[i];
        if (placed &gt;= sensorCount) return true;
      }
    }
    return placed &gt;= sensorCount;
  };
  const span = sorted[sorted.length - 1] - sorted[0];
  return firstTrue(1, span + 1, (gap) =&gt; !canPlace(gap)) - 1;
}

// --- Task 4: Galloping Probe, Pair Search &amp; Title Fitting (Lessons 4.3 &amp; 4.4) ---

export function findMaxSafeBatchSize(isOom) {
  let probes = 0;
  const probe = (b) =&gt; {
    probes++;
    return isOom(b);
  };
  if (probe(1)) return { maxBatch: 0, probes };
  let bound = 1;
  while (!probe(bound * 2)) {
    bound *= 2;
  }
  const maxBatch = firstTrue(bound + 1, bound * 2, probe) - 1;
  return { maxBatch, probes };
}

export function findUnpairedSensorId(sortedIds) {
  const pairHi = Math.floor((sortedIds.length - 1) / 2);
  const p = firstTrue(0, pairHi, (i) =&gt; sortedIds[2 * i] !== sortedIds[2 * i + 1]);
  return sortedIds[2 * p];
}

export function fitReportTitle(title, charWidths, maxWidth) {
  let probes = 0;
  const measure = (s) =&gt; {
    probes++;
    let w = 0;
    for (let i = 0; i &lt; s.length; i++) w += charWidths(s[i]);
    return w;
  };
  if (measure(title) &lt;= maxWidth) {
    return { text: title, probes };
  }
  const firstTooWide = firstTrue(
    0,
    title.length,
    (k) =&gt; measure(title.slice(0, k) + '...') &gt; maxWidth
  );
  const bestLen = firstTooWide - 1;
  if (bestLen &lt; 0) return { text: '', probes };
  return { text: title.slice(0, bestLen) + '...', probes };
}</code></pre>
<p><strong>2. Mã đã vá <code>incident-buggy.mjs</code> (Nhiệm vụ 5 — sửa đủ 4 lỗi Chương 4):</strong></p>
<pre><code class="language-javascript">// LabFlow — Task 5 Reference solution: all 4 Chapter 4 incidents patched
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Incident 5A fixed: half-open [0, n) so past-end targets return n, and lo = mid + 1 so range strictly shrinks
export function findInsertSlotBuggy(sortedArr, target) {
  let lo = 0;
  let hi = sortedArr.length;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: infinite loop at lo=' + lo + ', hi=' + hi);
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (sortedArr[mid] &gt;= target) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

// Incident 5B fixed: lo + Math.floor((hi - lo) / 2) avoids JS 32-bit signed overflow in (lo + hi) &gt;&gt; 1
export function findFirstBrokenReleaseBuggy(totalBuilds, isBroken) {
  let lo = 1;
  let hi = totalBuilds;
  let steps = 0;
  const MAX_STEPS = 100;
  while (lo &lt; hi) {
    if (++steps &gt; MAX_STEPS) {
      throw new Error('STUCK: exceeded ' + MAX_STEPS + ' steps at lo=' + lo + ', hi=' + hi);
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    if (mid &lt; 1) {
      throw new Error('OVERFLOW: negative mid=' + mid + ' from lo=' + lo + ', hi=' + hi);
    }
    if (isBroken(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

// Incident 5C fixed: trim trailing copies of arr[0] so the remaining range is strictly F...F T...T
export function findRotatedMinBuggy(arr) {
  if (arr.length === 0) return -1;
  let lo = 0;
  let hi = arr.length;
  while (hi &gt; 1 &amp;&amp; arr[hi - 1] === arr[0]) {
    hi--;
  }
  const last = arr[hi - 1];
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] &lt;= last) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return arr[lo];
}

// Incident 5D fixed: lo = max(jobs), days starts at 1, and overflowing job enters the new day's load
export function minWorkersCapacityBuggy(jobs, maxDays) {
  let lo = 0;
  let hi = 0;
  for (const j of jobs) {
    if (j &gt; lo) lo = j;
    hi += j;
  }

  const canPack = (cap) =&gt; {
    let days = 1;
    let load = 0;
    for (const j of jobs) {
      if (load + j &gt; cap) {
        days++;
        load = 0;
      }
      load += j;
    }
    return days &lt;= maxDays;
  };

  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canPack(mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}</code></pre>
<p><strong>3. Phần hoàn thiện <code>bruteMinDailyBatchCapacity</code> và <code>CUSTOM_EDGE_CASES</code> trong <code>bench.mjs</code> (Nhiệm vụ 6):</strong></p>
<pre><code class="language-javascript">function bruteMinDailyBatchCapacity(weights, maxDays) {
  let cap = 0;
  for (const w of weights) {
    if (w &gt; cap) cap = w;
  }
  while (greedyDaysNeeded(weights, cap) &gt; maxDays) {
    cap++;
  }
  return cap;
}

const CUSTOM_EDGE_CASES = [
  { label: 'single heavy spike at end', weights: [1, 1, 1, 50], maxDays: 2 },
  { label: 'all equal jobs split evenly', weights: [9, 9, 9, 9, 9, 9], maxDays: 3 },
];</code></pre>
<p><strong>4. Output chạy thật của trọn bộ test (<code>node --test --test-reporter=spec lab4.test.mjs incident.test.mjs</code>):</strong></p>
<div class="out">✔ Incident 5A — findInsertSlotBuggy: half-open [0, n) and lo = mid + 1 handle past-end targets without hanging (0.414792ms)
✔ Incident 5B — findFirstBrokenReleaseBuggy: overflow-safe midpoint handles build IDs up to 2.1 billion (0.123ms)
✔ Incident 5C — findRotatedMinBuggy: trims trailing duplicates equal to arr[0] before binary search (0.082208ms)
✔ Incident 5D — minWorkersCapacityBuggy: starts lo at max(jobs), counts days from 1, and carries overflowing job into new day (0.535542ms)
✔ T1.1 firstTrue, lowerBound, upperBound and bookingSlotRange: bounds, missing, empty, and past-end (1.532833ms)
✔ T1.2 LabConfigTimeline: append-only history and last-timestamp &lt;= t queries (0.226042ms)
✔ T1.3 countCompatibleDevices: sort once without mutating input and binary search per task (0.159ms)
✔ T2.1 findRingLogOldestIndex &amp; searchRotatedDistinct: rotated, non-rotated, single, and duplicates (0.134458ms)
✔ T2.2 findThroughputPeak: non-monotone multi-peak, mountain, strictly increasing and decreasing (0.09025ms)
✔ T2.3 searchRoomSeatMatrix (virtual 1D) &amp; searchMetricTableStaircase (O(m+n) walk) (0.111458ms)
✔ T3.1 minUploadRate: minimum upload speed across normal, tight-hours, and huge chunks (0.097334ms)
✔ T3.2 minDailyBatchCapacity: greedy packing bounds (maxDays = 1, n, and general) (0.106041ms)
✔ T3.3 maxMinSensorGap: maximize-the-minimum via firstTrue(!canPlace) - 1 (0.131ms)
✔ T4.1 findMaxSafeBatchSize: exponential/galloping search + exact probe efficiency (0.338625ms)
✔ T4.2 findUnpairedSensorId: binary search on pair indices in O(log n) (0.100542ms)
✔ T4.3 fitReportTitle: longest prefix + ellipsis fitting maxWidth using firstTrue (0.172084ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.314125</div>
<p><strong>5. Output chạy thật của <code>node bench.mjs</code> (đo trên máy soạn macOS arm64, Node v26.8.1):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Linear scan vs Binary search (200 lookups each) ---
n=   1000 | linear avgCmp=    500.5 (   0.71 ms) | binary avgCmp=10.0 ( 0.08 ms)
n= 100000 | linear avgCmp=  50000.5 (   9.53 ms) | binary avgCmp=16.6 ( 0.13 ms)
n=5000000 | linear avgCmp=2500000.5 ( 639.07 ms) | binary avgCmp=22.3 ( 0.23 ms)
--- Benchmark 2: Rotated ring-log distinct vs duplicate adversary (n=100000) ---
distinct rotated | idx=63421 | steps=    17 | time=0.045 ms
duplicate attack | idx=1     | steps=100000 | time=0.425 ms
--- Benchmark 3: Answer-space search linear vs binary (n=400 jobs, maxDays=4) ---
ans=15037 | linear checks=14789 (8.57 ms) | binary checks=16 (0.011 ms)
--- Benchmark 4: GPU/VPS OOM batch probing linear vs galloping ---
OOM limit=  541 | linear probes=  542 | galloping+binary probes=20
OOM limit=20000 | linear probes=20001 | galloping+binary probes=30</div>
<p><strong>6. Mẫu <code>NOTES.md</code> (Nhiệm vụ 1, 5 &amp; 6):</strong></p>
<div class="note-ct">
<p><strong>Nhiệm vụ 1 — Bảng vết tay của <code>lowerBound(slots, 135)</code> trên <code>slots = [100, 120, 120, 120, 150, 180, 180, 210]</code>:</strong></p>
<table>
<thead><tr><th>Bước</th><th><code>lo</code></th><th><code>hi</code></th><th><code>mid</code></th><th><code>slots[mid]</code></th><th><code>ok</code> (<code>&gt;= 135</code>)</th><th>Cập nhật</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>0</code></td><td><code>8</code></td><td><code>4</code></td><td><code>150</code></td><td><code>T</code></td><td><code>hi = 4</code></td></tr>
<tr><td>2</td><td><code>0</code></td><td><code>4</code></td><td><code>2</code></td><td><code>120</code></td><td><code>F</code></td><td><code>lo = 3</code></td></tr>
<tr><td>3</td><td><code>3</code></td><td><code>4</code></td><td><code>3</code></td><td><code>120</code></td><td><code>F</code></td><td><code>lo = 4</code></td></tr>
<tr><td>Dừng</td><td><code>4</code></td><td><code>4</code></td><td>—</td><td>—</td><td><code>lo === hi</code> → <code>insertAt = 4</code>, <code>first = -1</code> (<code>slots[4]=150 !== 135</code>)</td><td>trả <code>{ first: -1, last: -1, count: 0, insertAt: 4 }</code></td></tr>
</tbody>
</table>
<ul>
  <li><strong>Bất biến vòng lặp (Nhiệm vụ 1):</strong> trước và sau mỗi vòng lặp, mọi chỉ số <code>&lt; lo</code> đều cho <code>F</code> và mọi chỉ số <code>&gt;= hi</code> đều cho <code>T</code>. Vì <code>lo &lt; hi</code> đặt <code>mid</code> nằm gọn bên trong <code>[lo, hi)</code>, cả hai nhánh <code>hi = mid</code> và <code>lo = mid + 1</code> đều thu hẹp đoạn ngặt cho tới khi <code>lo === hi</code>, bảo đảm <code>lo</code> chính là ô <code>T</code> đầu tiên.</li>
  <li><strong>Sự cố 5A (<code>findInsertSlotBuggy</code>):</strong> <code>hi</code> bắt đầu ở <code>arr.length - 1</code> (bỏ mất vị trí chèn hợp lệ sau phần tử cuối là <code>n</code>), đồng thời nhánh sai gán <code>lo = mid</code> thay vì <code>lo = mid + 1</code> khiến vòng lặp treo vô tận mỗi khi <code>hi === lo + 1</code> mà <code>arr[lo] &lt; target</code>.</li>
  <li><strong>Sự cố 5B (<code>findFirstBrokenReleaseBuggy</code>):</strong> <code>(lo + hi) &gt;&gt; 1</code> ép <code>lo + hi</code> về số nguyên 32 bit có dấu trước khi dịch phải; khi <code>lo = 1.050.000.001</code> và <code>hi = 2.100.000.000</code>, tổng vượt <code>2^31 - 1</code> và quay vòng thành <code>mid = -572.483.648</code>. Đổi sang <code>lo + Math.floor((hi - lo) / 2)</code> giữ chính xác tới <code>2^53</code>.</li>
  <li><strong>Sự cố 5C (<code>findRotatedMinBuggy</code>):</strong> khi phần tử trùng bọc cả hai đầu (<code>[4, 4, 4, 2, 4, 4]</code>), mọi phần tử đều thoả <code>arr[i] &lt;= 4</code> nên hàng điều kiện toàn <code>T</code> và trả chỉ số <code>0</code> (<code>4</code>) thay vì <code>2</code>. Cắt các phần tử cuối bằng <code>arr[0]</code> khôi phục lại ranh giới <code>F…F T…T</code>.</li>
  <li><strong>Sự cố 5D (<code>minWorkersCapacityBuggy</code>):</strong> ba lỗi chồng lên nhau — <code>lo = 1</code> cho phép sức chứa nhỏ hơn kiện nặng nhất (<code>9</code>), <code>days</code> đếm từ <code>0</code> thay vì <code>1</code>, và đặt <code>load += j</code> trong nhánh <code>else</code> làm công việc tràn ngày bị bỏ sót thay vì cộng vào ngày mới.</li>
  <li><strong>Vì sao Benchmark 2 nhảy từ <code>17</code> bước lên <code>100000</code> bước (lập luận đối thủ):</strong> trên mảng xoay 100.000 phần tử khác nhau, mỗi vòng nhị phân vứt một nửa mảng (<code>ceil(log2 100000) = 17</code>). Trên mảng đối thủ toàn số <code>7</code> giấu đúng một số <code>2</code>, bất kỳ ô nào chưa đọc đều có thể là số <code>2</code>, nên KHÔNG thuật toán nào thoát khỏi O(n) ở trường hợp xấu nhất — phép cắt phần tử trùng buộc phải tốn tuyến tính về mặt toán học.</li>
  <li><strong>Vì sao Benchmark 4 chỉ cần <code>20</code> lần dò cho ngưỡng <code>541</code> (và vì sao ngoài thực tế phải lùi ~10%):</strong> nhân đôi <code>1, 2, 4, …, 512, 1024</code> kẹp được trần chưa biết trong <code>floor(log2(541)) + 2 = 11</code> lần dò, rồi nhị phân trên <code>[513, 1024)</code> tốn thêm <code>9</code> lần (tổng <code>20</code> thay vì <code>542</code> lần dò tuyến tính). Bộ nhớ GPU/VPS thật chỉ <em>gần</em> đơn điệu (phân mảnh bộ cấp phát, đầu vào dài hơn, tiến trình khác chạy chung trên VPS 6 GB), nên kỹ sư luôn lùi khoảng 10% dưới trần đo được làm biên an toàn.</li>
</ul>
</div>
<p><strong>Vì sao những quyết định thiết kế này quan trọng:</strong></p>
<ul>
  <li>Mọi phép tìm nhị phân trong <code>lab4.mjs</code> — cận, lịch sử cấu hình, mảng xoay, đỉnh, ma trận ảo, không gian đáp án hai chiều, dò phi mã, chỉ số cặp và cắt ngắn tiêu đề — đều gọi <em>đúng một</em> hàm <code>firstTrue</code> dài 10 dòng. Không lặp lại vòng lặp nghĩa là không còn rủi ro trộn lẫn đoạn đóng/nửa mở khi bị áp lực phỏng vấn.</li>
  <li><code>searchRotatedDistinct</code> cố ý dùng hai lượt O(log n) sáng sủa thay vì bản một lượt bốn nhánh khó nhớ: cùng Big-O, giảm nửa tải nhận thức, kiểm cực nhanh các ca biên như mảng 1 phần tử hoặc mảng không xoay.</li>
  <li><code>searchMetricTableStaircase</code> chủ động từ chối nhị phân trên LC 240: biết dừng lại và chọn đi bậc thang O(m + n) khi ma trận không sắp nối tiếp theo hàng là điểm cộng lớn về phán đoán kỹ thuật khi phỏng vấn.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Trung vị của hai mảng đã sắp (LC 4 — Hard, Bài 4.4):</strong> bổ sung <code>medianTwoSortedArrays(a, b)</code> chạy O(log min(m, n)) bằng đúng <code>firstTrue</code> trên điểm chia <code>i</code> trong <code>[0, m)</code> của mảng <em>ngắn hơn</em> (<code>j = Math.floor((m + n + 1) / 2) - i</code>, lính canh <code>-Infinity</code> / <code>+Infinity</code>, điều kiện <code>a[i] &gt;= b[j - 1]</code>). <strong>Đạt khi:</strong> <code>[1, 4, 9]</code> &amp; <code>[2, 3] -&gt; 3</code>, <code>[1, 4]</code> &amp; <code>[2, 3] -&gt; 2.5</code>, xử lý tốt khi một mảng rỗng, và vượt qua 500 ca đối chiếu cố định seed so với trộn rồi sắp.</li>
  <li><strong>Số nguyên dương bị thiếu thứ k trên mảng tính ra (LC 1539 — Bài 4.4):</strong> bổ sung <code>kthMissingPositive(arr, k)</code> trong O(log n) thời gian và O(1) bộ nhớ với <code>missing(i) = arr[i] - (i + 1)</code> ngay trong <code>firstTrue(0, arr.length, (i) =&gt; arr[i] - (i + 1) &gt;= k)</code> mà không cấp phát mảng phụ, trả về <code>idx + k</code>. <strong>Đạt khi:</strong> <code>[3, 4, 7, 12, 13], k = 3 -&gt; 5</code>, <code>k = 1 -&gt; 1</code>, <code>k = 9 -&gt; 14</code> và <code>[1, 2, 3], k = 2 -&gt; 5</code> đều xanh.</li>
  <li><strong>Bộ mô phỏng <code>git bisect</code> xử lý commit lỗi build (mã 125) &amp; bộ phát hiện dò ngưỡng phi mã (Bài 4.1 &amp; 4.3):</strong> mô phỏng một kho 128 commit (từ <code>#1</code> đến <code>#128</code>) trong đó commit <code>#91</code> gây lỗi (<code>#1..#90</code> trả <code>0</code>, <code>#91..#128</code> trả <code>1</code>) NGOẠI TRỪ 5 commit cố định <code>[64, 65, 88, 92, 96]</code> không build được nên trả mã thoát <code>125</code> ("bỏ qua", giống <code>git bisect skip</code>). Chú ý cả <code>#90</code> lẫn <code>#91</code> đều không nằm trong danh sách bỏ qua để <code>#91</code> xác định được duy nhất (nếu <code>#90</code> hoặc <code>#91</code> bị skip, <code>git bisect</code> thật chỉ có thể báo một khoảng mơ hồ), còn <code>64</code> và <code>65</code> bảo đảm ngay điểm giữa đầu tiên đã vấp commit <code>125</code>. Cài đặt hàm bisect biết dịch sang láng giềng gần nhất chưa bị skip trong <code>[lo, hi)</code> khi <code>mid</code> trả <code>125</code>. Nâng cao: viết một hàm middleware kiểu Express phát hiện client gửi chuỗi request có kích thước nhân đôi rồi chia đôi (kẻ tấn công đang dò phi mã ngưỡng WAF/rate limit). <strong>Đạt khi:</strong> bộ mô phỏng tìm trúng commit <code>#91</code> trên danh sách skip cố định <code>[64, 65, 88, 92, 96]</code> trong <code>&lt;= 12</code> lần chạy test (lời giải tham khảo chọn láng giềng gần nhất đo được 9–10 lần chạy, chạm 2–3 commit bị skip), và bộ phát hiện gắn cờ chuỗi dò phi mã mà không báo nhầm lưu lượng bình thường.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Tìm kiếm nhị phân chạy âm thầm khắp hệ thống thật — ngay trong chính <code>cuongthai.com</code>: tìm câu phụ đề đang đọc trong <code>BangPhuDe.tsx</code> và đổi vị trí ký tự sang số dòng trong <code>src/services/work/sqlDesign/lexer.ts</code> ("cuối cùng &lt;= t"), cắt ngắn tiêu đề báo cáo PDF trong <code>src/services/work/reportBuilder.ts</code> (<code>fitText</code>), lệnh <a href="/courses/git/learn?lessonSlug=git-2-4-bisect"><code>git bisect</code></a> tìm commit làm hỏng sau ~7 lần chạy test thay vì hơn 70 lần, <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">chỉ mục B-tree của PostgreSQL</a> tìm nhị phân khoá trong từng trang 8 KB, và phòng thủ trước kẻ xấu lợi dụng chính nhị phân — từ <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">blind SQL injection</a> (7 câu hỏi có/không cho mỗi byte ASCII) và tấn công suy biến độ phức tạp trên mảng xoay có trùng (xem thêm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Bài 1.1 HashDoS</a>) tới tìm phi mã dò ngưỡng WAF/rate-limit bí mật (đó là lý do <code>orderRateLimit.ts</code> của <code>cuongthai.com</code> dùng <code>express-rate-limit</code> với <code>standardHeaders: true</code> cho giới hạn năng lực, còn ngưỡng bảo mật khoá tài khoản phải kết hợp độ nhiễu ngẫu nhiên và nhiều bộ đếm).</p>
<ul>
  <li><strong>Câu hỏi PV 1: "Sao em dùng đoạn nửa mở <code>[lo, hi)</code> và <code>lo + Math.floor((hi - lo) / 2)</code> thay vì <code>while (lo &lt;= hi)</code> hay <code>(lo + hi) &gt;&gt; 1</code>?"</strong><br /><em>Trả lời mẫu:</em> "Đoạn nửa mở <code>[lo, hi)</code> giữ bất biến gói trong hai câu — bên trái <code>lo</code> toàn sai, từ <code>hi</code> trở đi toàn đúng — nên <code>hi = n</code> biểu diễn tự nhiên đáp án 'sau phần tử cuối', cả hai nhánh đều thu hẹp đoạn ngặt nên luôn dừng, và cùng một vòng lặp giải được cận dưới/trên, mảng xoay, tìm đỉnh lẫn không gian đáp án. Cách viết <code>lo + Math.floor((hi - lo) / 2)</code> tránh tràn số 32 bit có dấu trong cả <code>&gt;&gt; 1</code> của JS lẫn <code>(lo + hi) / 2</code> của Java (bug JDK-6412541 năm 2006) khi tìm trên khoảng giá trị tới <code>2^31 - 1</code>."</li>
  <li><strong>Câu hỏi PV 2: "Với bài Search in Rotated Sorted Array (LC 33), sao em dùng hai lần tìm nhị phân thay vì một lượt, và nếu có phần tử trùng thì sao?"</strong><br /><em>Trả lời mẫu:</em> "Hai lượt vẫn là O(log n) thời gian và O(1) bộ nhớ — Lượt 1 tìm điểm xoay bằng <code>a[i] &lt;= a[n - 1]</code> (so với phần tử cuối để mảng không xoay không cần nhánh riêng), Lượt 2 chạy <code>lowerBound</code> trên đúng nửa chứa target — tránh được bốn nhánh so sánh rất dễ lệch một. Nếu cho phép trùng (LC 81 / 154), em cắt các bản sao của <code>a[0]</code> ở cuối trước, và trường hợp xấu nhất buộc phải là O(n): theo lập luận đối thủ, trong mảng toàn số 7 giấu một số 2, bất kỳ ô nào chưa đọc cũng có thể chứa số 2."</li>
  <li><strong>Câu hỏi PV 3: "Làm sao em nhận ra bài toán tìm nhị phân trên không gian đáp án khi đề không hề nhắc chữ 'tìm kiếm', và xử lý 'làm lớn nhất giá trị nhỏ nhất' thế nào?"</strong><br /><em>Trả lời mẫu:</em> "Hễ đề hỏi tốc độ/sức chứa/số ngày nhỏ nhất (hoặc khoảng cách nhỏ nhất lớn nhất) với ràng buộc cỡ <code>n &lt;= 10^5</code> và giá trị tới <code>10^9</code>, mà kiểm tra một đáp án thử <code>x</code> chỉ tốn một lượt tham lam O(n) có tính đơn điệu theo <code>x</code>, em tìm nhị phân trên đáp án trong O(n log M). Với dạng 'làm lớn nhất giá trị nhỏ nhất' khi <code>canPlace(g)</code> có dạng <code>T…T F…F</code>, em không đổi khuôn — chỉ cần phủ định thành <code>!canPlace(g)</code> (<code>F…F T…T</code>) rồi trả về <code>firstTrue(lo, hi, !canPlace) - 1</code>."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Invariant (bất biến)</span><span class="v">Điều kiện luôn đúng trước và sau mỗi vòng lặp: bên trái <code>lo</code> toàn F, từ <code>hi</code> trở đi toàn T.</span></div>
  <div class="kv"><span class="k">Half-open range (đoạn nửa mở) [lo, hi)</span><span class="v">Gồm <code>lo</code>, không gồm <code>hi</code>; rỗng khi <code>lo === hi</code>; cho phép <code>hi = n</code> đại diện ô "sau cuối".</span></div>
  <div class="kv"><span class="k">Lower / Upper bound (cận dưới / cận trên)</span><span class="v">Chỉ số đầu tiên có <code>a[i] &gt;= x</code> / đầu tiên có <code>a[i] &gt; x</code>; mọi bản sao của <code>x</code> nằm trong <code>[lower, upper)</code>.</span></div>
  <div class="kv"><span class="k">Monotone predicate (điều kiện đơn điệu)</span><span class="v">Hàm có/không chỉ chuyển từ <code>F</code> sang <code>T</code> tối đa một lần (<code>F…F T…T</code>) và không quay ngược lại.</span></div>
  <div class="kv"><span class="k">Adversary argument (lập luận đối thủ)</span><span class="v">Chứng minh cận dưới: kẻ chọn đầu vào có thể giấu đáp án vào bất kỳ ô trùng nào bạn chưa đọc, buộc xấu nhất O(n).</span></div>
  <div class="kv"><span class="k">Binary search on the answer (tìm trên đáp án)</span><span class="v">Tìm nhị phân trên khoảng giá trị đáp án kết hợp hàm kiểm tham lam O(n), tổng chi phí O(n log M).</span></div>
  <div class="kv"><span class="k">Galloping / Exponential search (tìm phi mã)</span><span class="v">Nhân đôi mức thử (1, 2, 4, 8, …) để kẹp cận trên chưa biết, rồi tìm nhị phân trên khoảng cuối.</span></div>
  <div class="kv"><span class="k">32-bit midpoint overflow (tràn số điểm giữa 32 bit)</span><span class="v"><code>(lo + hi) &gt;&gt; 1</code> trong JS (và <code>(lo + hi) / 2</code> trong Java) quay vòng thành số âm khi <code>lo + hi &gt; 2^31 - 1</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một khuôn bất biến duy nhất — <code>firstTrue(lo, hi, ok)</code> trên đoạn nửa mở <code>[lo, hi)</code> với <code>lo + Math.floor((hi - lo) / 2)</code> — giải gọn mọi bài toán cận, lịch sử cấu hình, nhật ký vòng, tìm đỉnh, ma trận ảo, không gian đáp án, chỉ số cặp và cắt ngắn tiêu đề mà không phải đổi kiểu vòng lặp.</li>
  <li>"Phần tử cuối &lt;= target" và "làm lớn nhất giá trị nhỏ nhất" không cần khuôn thứ hai: phủ định điều kiện về dạng <code>F…F T…T</code> rồi trả <code>firstTrue - 1</code>.</li>
  <li>Biết ranh giới nơi tìm kiếm nhị phân dừng tác dụng: mảng xoay có trùng suy biến O(n) xấu nhất (cắt đuôi bằng <code>a[0]</code>), ma trận LC 240 phải đi bậc thang O(m + n), và phép đo thật bị nhiễu cần thử lại kèm biên an toàn.</li>
  <li>Khi chưa biết cận trên mà mỗi lần dò rất đắt (trần OOM của GPU/VPS), tìm phi mã (1, 2, 4, 8, …) nối với <code>firstTrue</code> tìm ra ngưỡng sau ~2·log2(đáp án) lần dò.</li>
  <li>Luôn kiểm chứng logic ranh giới bằng kiểm thử đối chiếu cố định seed so với trọng tài vét cạn, và cảnh giác bẫy <code>&gt;&gt; 1</code> cùng <code>.sort()</code> không comparator của JavaScript.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức cho node --test, bộ hiển thị kết quả và --test-name-pattern dùng xuyên suốt lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Reference</span><span class="lc-sub">Tài liệu chuẩn về ép kiểu 32 bit của toán tử dịch bit (&gt;&gt;), Number.MAX_SAFE_INTEGER, Math.floor và Array.prototype.sort().</span></span>
</a>
</div>
`,
};
