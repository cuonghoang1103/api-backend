/**
 * dsa-interview — 🧪 Lab 1 — LabFlow Booking & Audit Engine (Arrays, Hashing & Bits) / 🧪 Lab 1 — Bộ xử lý đặt phòng & kiểm toán LabFlow (Mảng, Băm & Bit)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — LabFlow Booking & Audit Engine (Arrays, Hashing & Bits)|||🧪 Lab 1 — Bộ xử lý đặt phòng & kiểm toán LabFlow (Mảng, Băm & Bit)",
  slug: "dsa-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 1: tự tay cài đặt 4 mô-đun cốt lõi cho LabFlow bằng Node.js, chẩn đoán sửa 4 lỗi sự cố thật và chạy kiểm thử đối chiếu kèm đo hiệu năng vét cạn so với tối ưu.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Hands-on Lab 1 · Arrays, Hashing, Prefix Sum, Sorting &amp; Bits</span>
<h2>Build and debug the LabFlow Booking &amp; Audit Engine</h2>
<p class="lead">Reading a pattern feels effortless until a blank editor and a failing test suite stare back at you. In this lab, you will implement four core algorithmic modules for LabFlow using Node.js, diagnose four real production-style bugs in an audit script, and verify your work with differential testing and real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>It is Friday afternoon before midterm week at FPTU. Your team's <strong>LabFlow</strong> backend (Node.js — the lab booking and IoT equipment tracking system from your SWP391 project) is about to handle 150+ student groups booking rooms, checking out sensor kits, and running nightly audit jobs. At the same time, the exact four patterns you need for this ticket are the bread-and-butter problems of an <strong>Online Assessment (OA)</strong> for Backend Intern (OJT) roles.</p>
<p>Your tech lead hands you a starter workspace with two JavaScript modules, a <code>node:test</code> test suite, and a benchmark script. You have <strong>60–90 minutes</strong> to complete all six tasks, make all 12 unit tests pass, pass 200 randomised differential tests against brute-force referees, and verify the speedups with real measurements.</p>
<p>This lab practises every core lesson of Chapter 1 in one cohesive codebase: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">1.1 Hash map and set</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">1.2 Prefix sum and difference array</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sorting as a tool, comparators and top-k</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">1.4 Bit manipulation (XOR, n &amp; (n − 1) and bitmask)</a>, and the testing discipline from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-4-luyen">1.5 Practice set 1</a> plus <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">0.2 Six-step framework</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Hash Map</span><span class="lz-v">Pair IoT kits to hit a budget in O(n) (check before store) and group anagram tags with a collision-safe canonical key (Lesson 1.1).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Prefix &amp; Diff</span><span class="lz-v">Count net-change windows with negatives using prefix sum + <code>Map([[0, 1]])</code>, and compute hourly lab occupancy in O(n + q) with a difference array (Lesson 1.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · Sort &amp; Bucket</span><span class="lz-v">Merge maintenance windows without mutating caller data, and find top-k borrowed items via O(n) frequency buckets (Lesson 1.3).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Bitwise</span><span class="lz-v">Find one unreturned RFID tag in O(1) space via XOR, and enforce 32-bit lab permissions with bitmasks and Brian Kernighan's loop (Lesson 1.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Incident Fix</span><span class="lz-v">Diagnose and fix four real staging alerts in <code>audit-buggy.mjs</code> spanning Lessons 1.1–1.4 — from map collisions and prefix sums to sorting and 32-bit bitwise traps.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing</span><span class="lz-v">Write a brute-force referee and a custom edge case in <code>bench.mjs</code>, run 200 differential tests, and compare O(n²) vs O(n), O(n·q) vs O(n + q), and sort vs bucket on your own machine.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> think of a <em>hash map</em> as a canteen cashier drawer with labelled slots (you jump straight to the 9k slot instead of testing every pair of notes); a <em>prefix sum</em> as an electric meter (electricity used from March to July is simply July's reading minus February's reading); and a <em>bitmask</em> as an 8-switch light panel next to the lab door where flipping the same switch twice returns it to its original state (that is why XOR cancels pairs).</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can apply the "check before store" rule and canonical keys with <code>Map</code> so duplicate values and delimiter collisions never slip through.</li>
  <li>I can choose prefix sum + <code>Map</code> over sliding window whenever negative numbers or zeros exist, and use a half-open difference array for batch range updates.</li>
  <li>I can write numeric, non-mutating comparators in JavaScript and explain when O(n) bucket sort beats or trails O(n log n) sort in practice.</li>
  <li>I can use XOR cancellation, <code>n &amp; (n - 1)</code>, and unsigned 32-bit shifts (<code>&gt;&gt;&gt; 0</code>) without falling into JavaScript's signed 32-bit traps.</li>
  <li>I can diagnose subtle bugs from failing test output and verify optimised code with differential testing and real benchmarks.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p><ul><li><code>node --test --test-reporter=spec lab1.test.mjs audit.test.mjs</code> reports <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (5 functions verified against brute-force)</code> and <code>CUSTOM-EDGE: … PASS</code> (with at least 1 custom edge case you added) and finishes without assertion errors.</li><li>You can explain out loud why each of the four bugs in Task 5 broke and why the fixed version is safe on edge cases.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ (macOS, Windows, or Linux — no external packages, no <code>npm install</code>, no network). The starter files use standard ES modules (<code>.mjs</code>) so every Node 22+ release runs them directly with built-in <code>node:test</code> and no <code>package.json</code>. If you prefer rewriting them in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run strip-only <code>.ts</code> files natively; older Node 22 builds need <code>node --experimental-strip-types</code>.</p>
<p><strong>Quick start (copy-and-run in 2 minutes):</strong> create a working folder named <code>khoi-dau</code>, move into it, and create the 5 starter files below with the exact filenames (keeping the <code>.mjs</code> extension):</p>
<pre><code class="language-bash">node --version
mkdir -p khoi-dau
cd khoi-dau</code></pre>
<p>Your working folder should have this layout:</p>
<pre><code class="language-text">khoi-dau/
├── lab1.mjs         # Tasks 1–4: 10 exported functions with TODO stubs
├── audit-buggy.mjs  # Task 5: 4 production-style functions with real bugs
├── lab1.test.mjs    # 8 unit tests for Tasks 1–4 (node:test)
├── audit.test.mjs   # 4 incident tests for Task 5 (node:test)
└── bench.mjs        # Task 6: 200 differential tests + 3 real benchmarks</code></pre>

<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) inside the <code>khoi-dau/</code> folder you just created above. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete dsa-lab-1 starter kit (5 starter files)
# Run this inside the khoi-dau/ folder you created above

cat &gt; audit-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Nhiệm vụ 5: Tệp kiểm toán có 4 lỗi thật cần chẩn đoán và sửa
// Chạy kiểm thử: node --test audit.test.mjs

/**
 * Đếm số lần thao tác &#96;target&#96; xuất hiện trong danh sách &#96;actions&#96;.
 * Sự cố báo về: gặp tên hành động "constructor", "toString" hoặc "__proto__" thì trả sai kiểu / sai số.
 *
 * @param {string[]} actions
 * @param {string} target
 * @returns {number}
 */
export function countActionHits(actions, target) {
  const counts = {};
  for (const action of actions) {
    counts[action] = (counts[action] || 0) + 1;
  }
  return counts[target] || 0;
}

/**
 * Đếm số mảng con liên tiếp (khác rỗng) của &#96;deltas&#96; có tổng chia hết cho &#96;k&#96; (k &gt; 0).
 * deltas có thể chứa số âm và số 0.
 * Sự cố báo về: bỏ sót đoạn bắt đầu ở chỉ số 0 và đếm sai khi có số âm.
 *
 * @param {number[]} deltas
 * @param {number} k
 * @returns {number}
 */
export function countDivisibleWindows(deltas, k) {
  const seen = new Map();
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    const rem = sum % k;
    count += seen.get(rem) ?? 0;
    seen.set(rem, (seen.get(rem) ?? 0) + 1);
  }
  return count;
}

/**
 * Trả về mảng MỚI chứa các độ trễ (ms) xếp tăng dần theo giá trị số.
 * KHÔNG được làm đổi mảng &#96;msList&#96; mà nơi gọi truyền vào.
 * Sự cố báo về: 1000ms lại đứng trước 9ms, và mảng gốc của telemetry bị xáo trộn.
 *
 * @param {number[]} msList
 * @returns {number[]}
 */
export function rankLatencies(msList) {
  return msList.sort();
}

/**
 * Đổi chuỗi IPv4 (vd "203.113.10.5") sang số nguyên 32-bit không dấu.
 * Hàm phụ này ĐÃ ĐÚNG — không cần sửa.
 *
 * @param {string} ip
 * @returns {number}
 */
export function ipv4ToInt(ip) {
  return (
    ip
      .split('.')
      .reduce((acc, octet) =&gt; (acc &lt;&lt; 8) | Number(octet), 0) &gt;&gt;&gt; 0
  );
}

/**
 * Kiểm tra địa chỉ IPv4 &#96;ipInt&#96; có thuộc dải CIDR (networkInt / prefixBits) hay không.
 * prefixBits nằm trong đoạn 0..32.
 * Sự cố báo về: IP bắt đầu từ 128 trở lên (vd 203.113.10.5 trong 203.113.0.0/16) luôn bị từ chối,
 * và dải 0.0.0.0/0 (prefixBits = 0) cũng cho kết quả sai.
 *
 * @param {number} ipInt
 * @param {number} networkInt
 * @param {number} prefixBits
 * @returns {boolean}
 */
export function isIpInSubnet(ipInt, networkInt, prefixBits) {
  const mask = ~0 &lt;&lt; (32 - prefixBits);
  return (ipInt &amp; mask) === networkInt;
}
EOF

cat &gt; audit.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countActionHits,
  countDivisibleWindows,
  rankLatencies,
  ipv4ToInt,
  isIpInSubnet,
} from './audit-buggy.mjs';

test('Task 5A — countActionHits: safe with Object.prototype keys', () =&gt; {
  const actions = ['login', 'book', 'constructor', 'login', '__proto__', '__proto__'];
  assert.equal(countActionHits(actions, 'login'), 2);
  assert.equal(countActionHits(actions, 'constructor'), 1);
  assert.equal(countActionHits(actions, '__proto__'), 2);
  assert.equal(countActionHits(actions, 'toString'), 0);
});

test('Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo', () =&gt; {
  // [2] và [-1, 2, 9] =&gt; 2 đoạn có tổng chia hết cho 2
  assert.equal(countDivisibleWindows([-1, 2, 9], 2), 2);
  // [5], [5], [5, 5] =&gt; 3 đoạn (bỏ {0: 1} sẽ chỉ ra 1)
  assert.equal(countDivisibleWindows([5, 5], 5), 3);
  // [-3, 3, -6], k = 3 =&gt; mọi đoạn đều chia hết cho 3: 6 đoạn
  assert.equal(countDivisibleWindows([-3, 3, -6], 3), 6);
});

test('Task 5C — rankLatencies: numeric order and does not mutate input', () =&gt; {
  const raw = [120, 9, 45, 1000, 25];
  const snapshot = JSON.stringify(raw);
  const ranked = rankLatencies(raw);
  assert.deepEqual(ranked, [9, 25, 45, 120, 1000]);
  assert.equal(JSON.stringify(raw), snapshot);
});

test('Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0)', () =&gt; {
  const net = ipv4ToInt('203.113.0.0');
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), net, 16), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.114.10.5'), net, 16), false);
  assert.equal(isIpInSubnet(ipv4ToInt('10.0.5.1'), ipv4ToInt('10.0.0.0'), 8), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), ipv4ToInt('0.0.0.0'), 0), true);
});
EOF

cat &gt; bench.mjs &lt;&lt;'EOF'
// Nhiệm vụ 6 — Kiểm thử đối chiếu (differential testing) và đo thật O(n^2) vs O(n)
// Chạy (chỉ sau khi cả 4 Task trong lab1.mjs đã xanh): node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBudgetPair,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
} from './lab1.mjs';

// Bộ sinh số giả ngẫu nhiên Park-Miller cố định (cùng kiểu bài 1.2 để tái lập được)
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Các bản vét cạn làm "trọng tài" ---
function bruteBudgetPair(costs, budget) {
  for (let i = 0; i &lt; costs.length; i++) {
    for (let j = i + 1; j &lt; costs.length; j++) {
      if (costs[i] + costs[j] === budget) return [i, j];
    }
  }
  return null;
}

function bruteCountTargetWindows(deltas, target) {
  let count = 0;
  for (let i = 0; i &lt; deltas.length; i++) {
    let sum = 0;
    for (let j = i; j &lt; deltas.length; j++) {
      sum += deltas[j];
      if (sum === target) count++;
    }
  }
  return count;
}

function bruteHourlyOccupancy(totalHours, bookings) {
  const res = new Array(totalHours).fill(0);
  for (const [start, end, seats] of bookings) {
    for (let h = start; h &lt; end; h++) res[h] += seats;
  }
  return res;
}

// TODO (Nhiệm vụ 6): tự viết trọng tài vét cạn cho mergeMaintenanceWindows
// Gợi ý: sao chép mảng, lặp tìm bất kỳ cặp khoảng (i, j) nào giao hoặc chạm nhau
// (Math.max(s1, s2) &lt;= Math.min(e1, e2)), gộp lại và lặp tiếp tới khi không còn cặp nào gộp được,
// cuối cùng sắp kết quả tăng dần theo điểm đầu.
function bruteMergeWindows(windows) {
  throw new Error('TODO: implement bruteMergeWindows');
}

// TODO (Nhiệm vụ 6): thêm ít nhất 1 ca biên của riêng bạn cho mergeMaintenanceWindows
// Ví dụ: khoảng độ dài 0 lồng trong khoảng khác + chạm mép: [[4, 4], [2, 6], [6, 8], [3, 5]]
const CUSTOM_MERGE_EDGE_CASES = [
  // Thêm ca biên của bạn vào đây...
];

function topKBySort(itemIds, k) {
  if (k &lt;= 0) return [];
  const freq = new Map();
  for (const id of itemIds) freq.set(id, (freq.get(id) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) =&gt; b[1] - a[1])
    .slice(0, k)
    .map(([id]) =&gt; id);
}

// --- Phần 1: Kiểm thử đối chiếu 200 ca ngẫu nhiên + ca biên tự thêm ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBudgetPair
    const n1 = 2 + (rng() % 30);
    const costs = Array.from({ length: n1 }, () =&gt; (rng() % 41) - 20);
    const budget = (rng() % 41) - 20;
    const fastPair = findBudgetPair(costs, budget);
    const slowPair = bruteBudgetPair(costs, budget);
    if (slowPair === null) {
      assert.equal(fastPair, null);
    } else {
      assert.notEqual(fastPair, null);
      assert.ok(fastPair[0] &gt;= 0 &amp;&amp; fastPair[0] &lt; fastPair[1] &amp;&amp; fastPair[1] &lt; n1);
      assert.equal(costs[fastPair[0]] + costs[fastPair[1]], budget);
    }

    // 2. countTargetWindows
    const n2 = 1 + (rng() % 35);
    const deltas = Array.from({ length: n2 }, () =&gt; (rng() % 11) - 5);
    const target = (rng() % 11) - 5;
    assert.equal(countTargetWindows(deltas, target), bruteCountTargetWindows(deltas, target));

    // 3. hourlyRoomOccupancy
    const hours = 4 + (rng() % 24);
    const q = 1 + (rng() % 25);
    const bookings = [];
    for (let i = 0; i &lt; q; i++) {
      const a = rng() % hours;
      const b = a + 1 + (rng() % (hours - a));
      const seats = 1 + (rng() % 10);
      bookings.push([a, b, seats]);
    }
    assert.deepEqual(hourlyRoomOccupancy(hours, bookings), bruteHourlyOccupancy(hours, bookings));

    // 4. mergeMaintenanceWindows (đối chiếu với trọng tài bruteMergeWindows của bạn)
    const wCount = rng() % 12;
    const windows = Array.from({ length: wCount }, () =&gt; {
      const s = rng() % 25;
      const e = s + (rng() % 8);
      return [s, e];
    });
    assert.deepEqual(mergeMaintenanceWindows(windows), bruteMergeWindows(windows));

    // 5. findUnreturnedTag
    const pairs = 1 + (rng() % 20);
    const unique = (rng() % 100000) - 50000;
    const scanLog = [unique];
    for (let i = 0; i &lt; pairs; i++) {
      const id = (rng() % 100000) - 50000;
      scanLog.push(id, id);
    }
    assert.equal(findUnreturnedTag(scanLog), unique);
  }

  assert.ok(
    CUSTOM_MERGE_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_MERGE_EDGE_CASES'
  );
  for (const tc of CUSTOM_MERGE_EDGE_CASES) {
    assert.deepEqual(mergeMaintenanceWindows(tc), bruteMergeWindows(tc));
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (5 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_MERGE_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Phần 2: Đo thật vét cạn so với tối ưu ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  // 1. Two Sum (worst case: cặp duy nhất nằm ở hai phần tử cuối)
  for (const n of [10_000, 40_000]) {
    const arr = Array.from({ length: n }, (_, i) =&gt; i + 1);
    const target = arr[n - 2] + arr[n - 1];
    const slow = measureMs(() =&gt; bruteBudgetPair(arr, target));
    const fast = measureMs(() =&gt; findBudgetPair(arr, target));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[TwoSum n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | hashMap=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 2. Difference array vs naive range add (n = 20_000 giờ, q = 20_000 lượt đặt)
  {
    const rng = makeRng(99);
    const n = 20_000;
    const q = 20_000;
    const bookings = Array.from({ length: q }, () =&gt; {
      const a = rng() % n;
      const b = a + 1 + (rng() % (n - a));
      return [a, b, 1 + (rng() % 5)];
    });
    const slow = measureMs(() =&gt; bruteHourlyOccupancy(n, bookings));
    const fast = measureMs(() =&gt; hourlyRoomOccupancy(n, bookings));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[DiffArray n=&#36;{n}, q=&#36;{q}] naive=&#36;{slow.ms.toFixed(2)}ms | diff=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 3. Top-K: sort O(n log n) vs bucket O(n) ở n = 200_000
  {
    const rng = makeRng(777);
    const n = 200_000;
    const items = Array.from({ length: n }, () =&gt; rng() % 50_000);
    const bySort = measureMs(() =&gt; topKBySort(items, 10));
    const byBucket = measureMs(() =&gt; topKBorrowedItems(items, 10));
    assert.equal(byBucket.out.length, 10);
    assert.equal(bySort.out.length, 10);
    console.log(
      &#96;[TopK n=&#36;{n}, k=10] sort=&#36;{bySort.ms.toFixed(2)}ms | bucket=&#36;{byBucket.ms.toFixed(2)}ms&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();
EOF

cat &gt; lab1.mjs &lt;&lt;'EOF'
// LabFlow — Lab chương 1: Mảng và băm (Khung khởi đầu — điền các phần TODO)
// Chạy kiểm thử: node --test lab1.test.mjs

// ============================================================
// Nhiệm vụ 1 — Hash Map &amp; Set (Bài 1.1)
// ============================================================

/**
 * Tìm hai chỉ số khác nhau [i, j] (i &lt; j) sao cho costs[i] + costs[j] === budget.
 * Trả về null nếu không có cặp nào.
 * Yêu cầu: O(n) thời gian, O(n) bộ nhớ — "tra trước, cất sau".
 *
 * @param {number[]} costs
 * @param {number} budget
 * @returns {[number, number] | null}
 */
export function findBudgetPair(costs, budget) {
  // TODO: dùng Map lưu giá trị -&gt; chỉ số đã thấy; tra phần bù (budget - costs[i]) TRƯỚC khi cất
  throw new Error('TODO: implement findBudgetPair');
}

/**
 * Gom các nhãn thiết bị (chữ thường a-z) là đảo chữ (anagram) của nhau thành từng nhóm.
 * Giữ thứ tự xuất hiện đầu tiên của từng nhóm và từng phần tử trong nhóm.
 * Yêu cầu: dùng Map với khoá chuẩn hoá (tần suất 26 chữ có dấu ngăn '#' hoặc chữ đã sắp).
 *
 * @param {string[]} tags
 * @returns {string[][]}
 */
export function groupSimilarTags(tags) {
  // TODO: dựng khoá chuẩn hoá (nhớ dấu ngăn nếu dùng bộ đếm 26 ô) rồi gom bằng Map
  throw new Error('TODO: implement groupSimilarTags');
}

// ============================================================
// Nhiệm vụ 2 — Tổng tiền tố &amp; Hiệu mảng (Bài 1.2)
// ============================================================

/**
 * Đếm số mảng con liên tiếp (khác rỗng) của deltas có tổng đúng bằng target.
 * deltas có thể chứa số âm, số 0 và số dương.
 * Yêu cầu: O(n) thời gian, O(n) bộ nhớ (tổng tiền tố + Map khởi tạo {0: 1}).
 *
 * @param {number[]} deltas
 * @param {number} target
 * @returns {number}
 */
export function countTargetWindows(deltas, target) {
  // TODO: giữ tổng chạy + Map đếm tiền tố đã thấy (nhớ tiền tố rỗng 0 -&gt; 1)
  throw new Error('TODO: implement countTargetWindows');
}

/**
 * Tính số sinh viên có mặt trong phòng lab ở mỗi khung giờ 0 .. totalHours - 1.
 * Mỗi lượt đặt là [startHour, endHour, seats] theo đoạn nửa mở [startHour, endHour).
 * Yêu cầu: O(totalHours + bookings.length) bằng hiệu mảng (difference array).
 *
 * @param {number} totalHours
 * @param {Array&lt;[number, number, number]&gt;} bookings
 * @returns {number[]}
 */
export function hourlyRoomOccupancy(totalHours, bookings) {
  // TODO: tạo mảng diff cỡ totalHours + 1, cộng ở startHour, trừ ở endHour, rồi cộng dồn 1 lượt
  throw new Error('TODO: implement hourlyRoomOccupancy');
}

// ============================================================
// Nhiệm vụ 3 — Sắp xếp làm công cụ &amp; Top-K (Bài 1.3)
// ============================================================

/**
 * Gộp các khung giờ bảo trì [start, end] (đoạn đóng: chạm mép như [8, 10] và [10, 12] sẽ gộp).
 * Trả về mảng mới đã sắp theo điểm đầu tăng dần.
 * QUAN TRỌNG: không làm thay đổi mảng đầu vào (không mutate windows hay phần tử bên trong).
 *
 * @param {Array&lt;[number, number]&gt;} windows
 * @returns {Array&lt;[number, number]&gt;}
 */
export function mergeMaintenanceWindows(windows) {
  // TODO: sao chép trước khi sort bằng comparator số; quét 1 lượt và dùng Math.max cho điểm cuối
  throw new Error('TODO: implement mergeMaintenanceWindows');
}

/**
 * Trả về k mã thiết bị được mượn nhiều nhất trong nhật ký itemIds.
 * Yêu cầu: O(n) thời gian bằng sắp xếp theo xô (bucket sort theo tần suất).
 *
 * @param {number[]} itemIds
 * @param {number} k
 * @returns {number[]}
 */
export function topKBorrowedItems(itemIds, k) {
  // TODO: đếm tần suất bằng Map, xếp vào mảng xô cỡ itemIds.length + 1, quét từ cao xuống thấp
  throw new Error('TODO: implement topKBorrowedItems');
}

// ============================================================
// Nhiệm vụ 4 — Thao tác bit: XOR, n &amp; (n - 1), Bitmask (Bài 1.4)
// ============================================================

/**
 * Mọi mã thẻ trong scanLog xuất hiện đúng 2 lần (mượn + trả), trừ đúng 1 thẻ chưa trả.
 * Trả về mã thẻ lẻ loi đó (có thể là số nguyên 32-bit âm hoặc dương).
 * Yêu cầu: O(n) thời gian, O(1) bộ nhớ phụ bằng XOR.
 *
 * @param {number[]} scanLog
 * @returns {number}
 */
export function findUnreturnedTag(scanLog) {
  // TODO: XOR dồn tất cả phần tử
  throw new Error('TODO: implement findUnreturnedTag');
}

/**
 * Kiểm tra userMask có bật ĐỦ mọi bit quyền trong requiredMask hay không.
 * Quy ước mặt nạ quyền LabFlow: số nguyên 32-bit có dấu, chỉ dùng các bit 0..30 (mask &gt;= 0).
 * (Nếu cần dùng cả bit 31 không dấu như 2 ** 31, phải ép &gt;&gt;&gt; 0 ở cả hai vế.)
 *
 * @param {number} userMask
 * @param {number} requiredMask
 * @returns {boolean}
 */
export function hasAllPermissions(userMask, requiredMask) {
  // TODO: chú ý độ ưu tiên toán tử giữa &amp; và ===
  throw new Error('TODO: implement hasAllPermissions');
}

/**
 * Đếm số bit 1 trong toàn bộ 32 bit (biểu diễn bù hai 32-bit, kể cả bit 31, vd -1 có 32 bit 1).
 * Yêu cầu: dùng vòng lặp Brian Kernighan n &amp;= n - 1 và xử lý số không dấu bằng &gt;&gt;&gt; 0.
 *
 * @param {number} mask
 * @returns {number}
 */
export function countPermissions(mask) {
  // TODO: ép về 32-bit không dấu (mask &gt;&gt;&gt; 0) rồi lặp n &amp;= n - 1
  throw new Error('TODO: implement countPermissions');
}

/**
 * Kiểm tra mask có biểu diễn ĐÚNG MỘT quyền duy nhất trong các bit 0..30 hay không
 * (luỹ thừa của 2 dương trong int32 có dấu: 1 &lt;&lt; 0 .. 1 &lt;&lt; 30; 0 và số âm như -2147483648 trả false).
 *
 * @param {number} mask
 * @returns {boolean}
 */
export function isSinglePermission(mask) {
  // TODO: nhớ chặn mask &lt;= 0 trước khi kiểm (mask &amp; (mask - 1)) === 0
  throw new Error('TODO: implement isSinglePermission');
}
EOF

cat &gt; lab1.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBudgetPair,
  groupSimilarTags,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
  hasAllPermissions,
  countPermissions,
  isSinglePermission,
} from './lab1.mjs';

test('Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives', () =&gt; {
  assert.deepEqual(findBudgetPair([120, 45, 80, 55, 200], 100), [1, 3]);
  // Kiểm tra luật "tra trước, cất sau": một thiết bị 50 không được tự ghép với chính nó
  assert.equal(findBudgetPair([50, 12, 30], 100), null);
  assert.deepEqual(findBudgetPair([50, 12, 50], 100), [0, 2]);
  // Số âm và không tìm thấy
  assert.deepEqual(findBudgetPair([-3, 10, 7, -1], 4), [0, 2]);
  assert.equal(findBudgetPair([], 10), null);
});

test('Task 1 — groupSimilarTags: anagrams and delimiter collision guard', () =&gt; {
  const groups = groupSimilarTags([
    'relay',
    'sensor',
    'early',
    'snesor',
    'layer',
    'constructor',
  ]);
  assert.deepEqual(groups, [
    ['relay', 'early', 'layer'],
    ['sensor', 'snesor'],
    ['constructor'],
  ]);

  // Bẫy thiếu dấu ngăn '#': [1, 11] và [11, 1] ghép trần đều thành "111"
  const tricky = groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab']);
  assert.equal(tricky.length, 2);
  assert.deepEqual(tricky, [['abbbbbbbbbbb'], ['aaaaaaaaaaab']]);
  assert.deepEqual(groupSimilarTags([]), []);
});

test('Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0', () =&gt; {
  // Các đoạn tổng = 2: [3,-1], [3,-1,2,-2], [2], [2,-2,2], [2] =&gt; 5
  assert.equal(countTargetWindows([3, -1, 2, -2, 2], 2), 5);
  // Toàn số 0, k = 0: n*(n+1)/2 = 10; kiểm tra không đếm đoạn rỗng
  assert.equal(countTargetWindows([0, 0, 0, 0], 0), 10);
  // Ca làm gãy cửa sổ trượt vì có số âm ở giữa
  assert.equal(countTargetWindows([4, -2, 5, -3], 4), 2);
  assert.equal(countTargetWindows([], 0), 0);
});

test('Task 2 — hourlyRoomOccupancy: difference array half-open [start, end)', () =&gt; {
  const bookings = [
    [0, 3, 10],
    [1, 4, 5],
    [3, 6, 8],
    [2, 6, 4],
  ];
  assert.deepEqual(hourlyRoomOccupancy(6, bookings), [10, 15, 19, 17, 12, 12]);
  // Đoạn chạm sát biên cuối totalHours và không có lượt đặt
  assert.deepEqual(hourlyRoomOccupancy(4, [[0, 4, 7]]), [7, 7, 7, 7]);
  assert.deepEqual(hourlyRoomOccupancy(3, []), [0, 0, 0]);
});

test('Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability', () =&gt; {
  const input = [
    [10, 14],
    [2, 6],
    [8, 10],
    [3, 5],
    [18, 20],
  ];
  const snapshot = JSON.stringify(input);
  const merged = mergeMaintenanceWindows(input);
  assert.deepEqual(merged, [
    [2, 6],
    [8, 14],
    [18, 20],
  ]);
  // Đảm bảo không làm biến đổi mảng gốc của nơi gọi
  assert.equal(JSON.stringify(input), snapshot);
  assert.deepEqual(mergeMaintenanceWindows([]), []);
  assert.deepEqual(mergeMaintenanceWindows([[5, 9]]), [[5, 9]]);
});

test('Task 3 — topKBorrowedItems: bucket sort top-k frequencies', () =&gt; {
  const log = [101, 202, 101, 303, 202, 101, 404, 202, 101, 303];
  assert.deepEqual(topKBorrowedItems(log, 2), [101, 202]);
  assert.deepEqual(topKBorrowedItems(log, 3), [101, 202, 303]);
  assert.deepEqual(topKBorrowedItems([7, 7, 7], 1), [7]);
  assert.deepEqual(topKBorrowedItems([1, 2, 3], 0), []);
});

test('Task 4 — findUnreturnedTag: XOR cancellation including negatives', () =&gt; {
  assert.equal(findUnreturnedTag([501, 204, 999, 501, 204]), 999);
  assert.equal(findUnreturnedTag([-105, 88, -105, -2147483648, 88]), -2147483648);
  assert.equal(findUnreturnedTag([42]), 42);
});

test('Task 4 — bitmask permissions: check, Kernighan popcount, power of two', () =&gt; {
  const READ = 1 &lt;&lt; 0;
  const BOOK = 1 &lt;&lt; 1;
  const IOT = 1 &lt;&lt; 3;
  const ADMIN = 1 &lt;&lt; 7;

  const studentMask = READ | BOOK | IOT;
  assert.equal(hasAllPermissions(studentMask, READ | IOT), true);
  assert.equal(hasAllPermissions(studentMask, BOOK | ADMIN), false);

  assert.equal(countPermissions(0), 0);
  assert.equal(countPermissions(studentMask), 3);
  assert.equal(countPermissions(0b10110100), 4);
  // Số âm -1 có đủ 32 bit 1 trong biểu diễn bù hai 32-bit
  assert.equal(countPermissions(-1), 32);

  assert.equal(isSinglePermission(1), true);
  assert.equal(isSinglePermission(ADMIN), true);
  assert.equal(isSinglePermission(READ | BOOK), false);
  assert.equal(isSinglePermission(0), false);
  assert.equal(isSinglePermission(-8), false);
});
EOF</code></pre>


<p><strong>1. Create <code>khoi-dau/lab1.mjs</code></strong> (Tasks 1–4 starter skeleton with all 10 function signatures):</p>
<pre><code class="language-javascript">// Starter skeleton in khoi-dau/lab1.mjs
export function findBudgetPair(costs, budget) {
  // TODO: Map value -&gt; index; check complement BEFORE storing
  throw new Error('TODO: implement findBudgetPair');
}

export function groupSimilarTags(tags) {
  // TODO: canonical key (26-letter counts joined with '#') + Map
  throw new Error('TODO: implement groupSimilarTags');
}

export function countTargetWindows(deltas, target) {
  // TODO: running prefix sum + Map seeded with [[0, 1]]
  throw new Error('TODO: implement countTargetWindows');
}

export function hourlyRoomOccupancy(totalHours, bookings) {
  // TODO: difference array of size totalHours + 1, then 1 prefix sweep
  throw new Error('TODO: implement hourlyRoomOccupancy');
}

export function mergeMaintenanceWindows(windows) {
  // TODO: copy input, sort numerically, sweep with Math.max
  throw new Error('TODO: implement mergeMaintenanceWindows');
}

export function topKBorrowedItems(itemIds, k) {
  // TODO: count with Map, place in buckets[freq], scan from n down to 1
  throw new Error('TODO: implement topKBorrowedItems');
}

export function findUnreturnedTag(scanLog) {
  // TODO: XOR all IDs in O(1) extra space
  throw new Error('TODO: implement findUnreturnedTag');
}

export function hasAllPermissions(userMask, requiredMask) {
  // TODO: signed int32 bits 0..30; mind operator precedence between &amp; and ===
  throw new Error('TODO: implement hasAllPermissions');
}

export function countPermissions(mask) {
  // TODO: coerce unsigned with &gt;&gt;&gt; 0, then Brian Kernighan n &amp;= n - 1
  throw new Error('TODO: implement countPermissions');
}

export function isSinglePermission(mask) {
  // TODO: signed int32 bits 0..30; guard mask &gt; 0 before (mask &amp; (mask - 1)) === 0
  throw new Error('TODO: implement isSinglePermission');
}</code></pre>
<p><strong>2. Create the remaining 4 starter files</strong> inside <code>khoi-dau/</code> by expanding each block below and copying its contents verbatim:</p>
<details><summary>Starter file: <code>khoi-dau/audit-buggy.mjs</code> (Task 5 — 4 buggy functions)</summary>
<pre><code class="language-javascript">// LabFlow — Task 5: Audit module with 4 real bugs to diagnose and fix
// Run tests: node --test audit.test.mjs

export function countActionHits(actions, target) {
  const counts = {};
  for (const action of actions) {
    counts[action] = (counts[action] || 0) + 1;
  }
  return counts[target] || 0;
}

export function countDivisibleWindows(deltas, k) {
  const seen = new Map();
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    const rem = sum % k;
    count += seen.get(rem) ?? 0;
    seen.set(rem, (seen.get(rem) ?? 0) + 1);
  }
  return count;
}

export function rankLatencies(msList) {
  return msList.sort();
}

// Helper is ALREADY correct — do not modify.
export function ipv4ToInt(ip) {
  return (
    ip
      .split('.')
      .reduce((acc, octet) =&gt; (acc &lt;&lt; 8) | Number(octet), 0) &gt;&gt;&gt; 0
  );
}

export function isIpInSubnet(ipInt, networkInt, prefixBits) {
  const mask = ~0 &lt;&lt; (32 - prefixBits);
  return (ipInt &amp; mask) === networkInt;
}</code></pre>
</details>
<details><summary>Starter file: <code>khoi-dau/lab1.test.mjs</code> (Tasks 1–4 unit tests)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBudgetPair,
  groupSimilarTags,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
  hasAllPermissions,
  countPermissions,
  isSinglePermission,
} from './lab1.mjs';

test('Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives', () =&gt; {
  assert.deepEqual(findBudgetPair([120, 45, 80, 55, 200], 100), [1, 3]);
  // Check-before-store guard: a single 50 must not pair with itself
  assert.equal(findBudgetPair([50, 12, 30], 100), null);
  assert.deepEqual(findBudgetPair([50, 12, 50], 100), [0, 2]);
  // Negatives and empty input
  assert.deepEqual(findBudgetPair([-3, 10, 7, -1], 4), [0, 2]);
  assert.equal(findBudgetPair([], 10), null);
});

test('Task 1 — groupSimilarTags: anagrams and delimiter collision guard', () =&gt; {
  const groups = groupSimilarTags([
    'relay',
    'sensor',
    'early',
    'snesor',
    'layer',
    'constructor',
  ]);
  assert.deepEqual(groups, [
    ['relay', 'early', 'layer'],
    ['sensor', 'snesor'],
    ['constructor'],
  ]);

  // Delimiter guard: [1, 11] and [11, 1] both become "111" without '#'
  const tricky = groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab']);
  assert.equal(tricky.length, 2);
  assert.deepEqual(tricky, [['abbbbbbbbbbb'], ['aaaaaaaaaaab']]);
  assert.deepEqual(groupSimilarTags([]), []);
});

test('Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0', () =&gt; {
  // Subarrays summing to 2: [3,-1], [3,-1,2,-2], [2], [2,-2,2], [2] =&gt; 5
  assert.equal(countTargetWindows([3, -1, 2, -2, 2], 2), 5);
  // All zeros, k = 0: n*(n+1)/2 = 10; must not count empty subarrays
  assert.equal(countTargetWindows([0, 0, 0, 0], 0), 10);
  // Case that breaks sliding window due to negatives
  assert.equal(countTargetWindows([4, -2, 5, -3], 4), 2);
  assert.equal(countTargetWindows([], 0), 0);
});

test('Task 2 — hourlyRoomOccupancy: difference array half-open [start, end)', () =&gt; {
  const bookings = [
    [0, 3, 10],
    [1, 4, 5],
    [3, 6, 8],
    [2, 6, 4],
  ];
  assert.deepEqual(hourlyRoomOccupancy(6, bookings), [10, 15, 19, 17, 12, 12]);
  // Boundary booking ending at totalHours and empty bookings
  assert.deepEqual(hourlyRoomOccupancy(4, [[0, 4, 7]]), [7, 7, 7, 7]);
  assert.deepEqual(hourlyRoomOccupancy(3, []), [0, 0, 0]);
});

test('Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability', () =&gt; {
  const input = [
    [10, 14],
    [2, 6],
    [8, 10],
    [3, 5],
    [18, 20],
  ];
  const snapshot = JSON.stringify(input);
  const merged = mergeMaintenanceWindows(input);
  assert.deepEqual(merged, [
    [2, 6],
    [8, 14],
    [18, 20],
  ]);
  // Ensure caller input is never mutated
  assert.equal(JSON.stringify(input), snapshot);
  assert.deepEqual(mergeMaintenanceWindows([]), []);
  assert.deepEqual(mergeMaintenanceWindows([[5, 9]]), [[5, 9]]);
});

test('Task 3 — topKBorrowedItems: bucket sort top-k frequencies', () =&gt; {
  const log = [101, 202, 101, 303, 202, 101, 404, 202, 101, 303];
  assert.deepEqual(topKBorrowedItems(log, 2), [101, 202]);
  assert.deepEqual(topKBorrowedItems(log, 3), [101, 202, 303]);
  assert.deepEqual(topKBorrowedItems([7, 7, 7], 1), [7]);
  assert.deepEqual(topKBorrowedItems([1, 2, 3], 0), []);
});

test('Task 4 — findUnreturnedTag: XOR cancellation including negatives', () =&gt; {
  assert.equal(findUnreturnedTag([501, 204, 999, 501, 204]), 999);
  assert.equal(findUnreturnedTag([-105, 88, -105, -2147483648, 88]), -2147483648);
  assert.equal(findUnreturnedTag([42]), 42);
});

test('Task 4 — bitmask permissions: check, Kernighan popcount, power of two', () =&gt; {
  const READ = 1 &lt;&lt; 0;
  const BOOK = 1 &lt;&lt; 1;
  const IOT = 1 &lt;&lt; 3;
  const ADMIN = 1 &lt;&lt; 7;

  const studentMask = READ | BOOK | IOT;
  assert.equal(hasAllPermissions(studentMask, READ | IOT), true);
  assert.equal(hasAllPermissions(studentMask, BOOK | ADMIN), false);

  assert.equal(countPermissions(0), 0);
  assert.equal(countPermissions(studentMask), 3);
  assert.equal(countPermissions(0b10110100), 4);
  // Signed -1 has all 32 bits set in two's complement
  assert.equal(countPermissions(-1), 32);

  assert.equal(isSinglePermission(1), true);
  assert.equal(isSinglePermission(ADMIN), true);
  assert.equal(isSinglePermission(READ | BOOK), false);
  assert.equal(isSinglePermission(0), false);
  assert.equal(isSinglePermission(-8), false);
});</code></pre>
</details>
<details><summary>Starter file: <code>khoi-dau/audit.test.mjs</code> (Task 5 incident tests)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countActionHits,
  countDivisibleWindows,
  rankLatencies,
  ipv4ToInt,
  isIpInSubnet,
} from './audit-buggy.mjs';

test('Task 5A — countActionHits: safe with Object.prototype keys', () =&gt; {
  const actions = ['login', 'book', 'constructor', 'login', '__proto__', '__proto__'];
  assert.equal(countActionHits(actions, 'login'), 2);
  assert.equal(countActionHits(actions, 'constructor'), 1);
  assert.equal(countActionHits(actions, '__proto__'), 2);
  assert.equal(countActionHits(actions, 'toString'), 0);
});

test('Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo', () =&gt; {
  // [2] and [-1, 2, 9] =&gt; 2 subarrays divisible by 2
  assert.equal(countDivisibleWindows([-1, 2, 9], 2), 2);
  // [5], [5], [5, 5] =&gt; 3 subarrays
  assert.equal(countDivisibleWindows([5, 5], 5), 3);
  // [-3, 3, -6], k = 3 =&gt; all 6 subarrays divisible by 3
  assert.equal(countDivisibleWindows([-3, 3, -6], 3), 6);
});

test('Task 5C — rankLatencies: numeric order and does not mutate input', () =&gt; {
  const raw = [120, 9, 45, 1000, 25];
  const snapshot = JSON.stringify(raw);
  const ranked = rankLatencies(raw);
  assert.deepEqual(ranked, [9, 25, 45, 120, 1000]);
  assert.equal(JSON.stringify(raw), snapshot);
});

test('Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0)', () =&gt; {
  const net = ipv4ToInt('203.113.0.0');
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), net, 16), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.114.10.5'), net, 16), false);
  assert.equal(isIpInSubnet(ipv4ToInt('10.0.5.1'), ipv4ToInt('10.0.0.0'), 8), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), ipv4ToInt('0.0.0.0'), 0), true);
});</code></pre>
</details>
<details><summary>Starter file: <code>khoi-dau/bench.mjs</code> (Task 6 differential tests &amp; benchmarks)</summary>
<pre><code class="language-javascript">// Task 6 — Differential testing and real O(n^2) vs O(n) benchmarks
// Run ONLY after all 4 Tasks in lab1.mjs pass: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBudgetPair,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
} from './lab1.mjs';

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
function bruteBudgetPair(costs, budget) {
  for (let i = 0; i &lt; costs.length; i++) {
    for (let j = i + 1; j &lt; costs.length; j++) {
      if (costs[i] + costs[j] === budget) return [i, j];
    }
  }
  return null;
}

function bruteCountTargetWindows(deltas, target) {
  let count = 0;
  for (let i = 0; i &lt; deltas.length; i++) {
    let sum = 0;
    for (let j = i; j &lt; deltas.length; j++) {
      sum += deltas[j];
      if (sum === target) count++;
    }
  }
  return count;
}

function bruteHourlyOccupancy(totalHours, bookings) {
  const res = new Array(totalHours).fill(0);
  for (const [start, end, seats] of bookings) {
    for (let h = start; h &lt; end; h++) res[h] += seats;
  }
  return res;
}

// TODO (Task 6): implement a brute-force referee for mergeMaintenanceWindows
// Copy windows, repeatedly merge any overlapping/touching pair (i, j) where
// Math.max(s1, s2) &lt;= Math.min(e1, e2) until no pair changes, then sort ascending.
function bruteMergeWindows(windows) {
  throw new Error('TODO: implement bruteMergeWindows');
}

// TODO (Task 6): add at least 1 custom edge case of your own for mergeMaintenanceWindows
// Example: [[4, 4], [2, 6], [6, 8], [3, 5]]
const CUSTOM_MERGE_EDGE_CASES = [
  // Add your custom edge case(s) here...
];

function topKBySort(itemIds, k) {
  if (k &lt;= 0) return [];
  const freq = new Map();
  for (const id of itemIds) freq.set(id, (freq.get(id) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) =&gt; b[1] - a[1])
    .slice(0, k)
    .map(([id]) =&gt; id);
}

// --- Part 1: 200 random differential trials + custom edge cases ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBudgetPair
    const n1 = 2 + (rng() % 30);
    const costs = Array.from({ length: n1 }, () =&gt; (rng() % 41) - 20);
    const budget = (rng() % 41) - 20;
    const fastPair = findBudgetPair(costs, budget);
    const slowPair = bruteBudgetPair(costs, budget);
    if (slowPair === null) {
      assert.equal(fastPair, null);
    } else {
      assert.notEqual(fastPair, null);
      assert.ok(fastPair[0] &gt;= 0 &amp;&amp; fastPair[0] &lt; fastPair[1] &amp;&amp; fastPair[1] &lt; n1);
      assert.equal(costs[fastPair[0]] + costs[fastPair[1]], budget);
    }

    // 2. countTargetWindows
    const n2 = 1 + (rng() % 35);
    const deltas = Array.from({ length: n2 }, () =&gt; (rng() % 11) - 5);
    const target = (rng() % 11) - 5;
    assert.equal(countTargetWindows(deltas, target), bruteCountTargetWindows(deltas, target));

    // 3. hourlyRoomOccupancy
    const hours = 4 + (rng() % 24);
    const q = 1 + (rng() % 25);
    const bookings = [];
    for (let i = 0; i &lt; q; i++) {
      const a = rng() % hours;
      const b = a + 1 + (rng() % (hours - a));
      const seats = 1 + (rng() % 10);
      bookings.push([a, b, seats]);
    }
    assert.deepEqual(hourlyRoomOccupancy(hours, bookings), bruteHourlyOccupancy(hours, bookings));

    // 4. mergeMaintenanceWindows (checked against your bruteMergeWindows referee)
    const wCount = rng() % 12;
    const windows = Array.from({ length: wCount }, () =&gt; {
      const s = rng() % 25;
      const e = s + (rng() % 8);
      return [s, e];
    });
    assert.deepEqual(mergeMaintenanceWindows(windows), bruteMergeWindows(windows));

    // 5. findUnreturnedTag
    const pairs = 1 + (rng() % 20);
    const unique = (rng() % 100000) - 50000;
    const scanLog = [unique];
    for (let i = 0; i &lt; pairs; i++) {
      const id = (rng() % 100000) - 50000;
      scanLog.push(id, id);
    }
    assert.equal(findUnreturnedTag(scanLog), unique);
  }

  assert.ok(
    CUSTOM_MERGE_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_MERGE_EDGE_CASES'
  );
  for (const tc of CUSTOM_MERGE_EDGE_CASES) {
    assert.deepEqual(mergeMaintenanceWindows(tc), bruteMergeWindows(tc));
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (5 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_MERGE_EDGE_CASES.length} case(s) PASS&#96;);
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

  for (const n of [10_000, 40_000]) {
    const arr = Array.from({ length: n }, (_, i) =&gt; i + 1);
    const target = arr[n - 2] + arr[n - 1];
    const slow = measureMs(() =&gt; bruteBudgetPair(arr, target));
    const fast = measureMs(() =&gt; findBudgetPair(arr, target));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[TwoSum n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | hashMap=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  {
    const rng = makeRng(99);
    const n = 20_000;
    const q = 20_000;
    const bookings = Array.from({ length: q }, () =&gt; {
      const a = rng() % n;
      const b = a + 1 + (rng() % (n - a));
      return [a, b, 1 + (rng() % 5)];
    });
    const slow = measureMs(() =&gt; bruteHourlyOccupancy(n, bookings));
    const fast = measureMs(() =&gt; hourlyRoomOccupancy(n, bookings));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[DiffArray n=&#36;{n}, q=&#36;{q}] naive=&#36;{slow.ms.toFixed(2)}ms | diff=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  {
    const rng = makeRng(777);
    const n = 200_000;
    const items = Array.from({ length: n }, () =&gt; rng() % 50_000);
    const bySort = measureMs(() =&gt; topKBySort(items, 10));
    const byBucket = measureMs(() =&gt; topKBorrowedItems(items, 10));
    assert.equal(byBucket.out.length, 10);
    assert.equal(bySort.out.length, 10);
    console.log(
      &#96;[TopK n=&#36;{n}, k=10] sort=&#36;{bySort.ms.toFixed(2)}ms | bucket=&#36;{byBucket.ms.toFixed(2)}ms&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();</code></pre>
</details>
<p><strong>3. Smoke-test your setup:</strong> inside <code>khoi-dau/</code>, run the starter test suite once to confirm everything is wired up (all 8 tests in <code>lab1.test.mjs</code> should fail with <code>TODO</code> right now):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab1.test.mjs</code></pre>
<div class="out">✖ Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives (0.475333ms)
✖ Task 1 — groupSimilarTags: anagrams and delimiter collision guard (0.07075ms)
✖ Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0 (0.590375ms)
✖ Task 2 — hourlyRoomOccupancy: difference array half-open [start, end) (0.13575ms)
✖ Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability (0.113708ms)
✖ Task 3 — topKBorrowedItems: bucket sort top-k frequencies (0.0985ms)
✖ Task 4 — findUnreturnedTag: XOR cancellation including negatives (0.058375ms)
✖ Task 4 — bitmask permissions: check, Kernighan popcount, power of two (0.059583ms)
ℹ tests 8
ℹ suites 0
ℹ pass 0
ℹ fail 8
…
  Error: TODO: implement findBudgetPair</div>
<p><em>Note on timing numbers:</em> millisecond durations in <code>node --test</code> (such as <code>(0.475333ms)</code>) depend on CPU load and will differ on your machine. Always check <code>pass</code> and <code>fail</code> counts, never the millisecond value.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Tasks 1–4 in lab1.mjs</span><span class="lz-d">Implement two functions per chapter pattern and turn each filtered test suite green one by one.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Task 5 in audit-buggy.mjs</span><span class="lz-d">Run the failing audit suite, read the four symptoms, and patch each root cause.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Task 6 in bench.mjs</span><span class="lz-d">Verify 200 random differential cases against brute force and read the real runtime ratios.</span></div>
</div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Pair kit budgets and group anagram tags with Map (Lesson 1.1)</h4>
<p><strong>Why this step:</strong> In <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Lesson 1.1</a>, you learned two foundational hash map moves: turning an inner search loop into an O(1) lookup with "check before store", and grouping equivalent items by designing a collision-free canonical key.</p>
<p><strong>What to do in <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>findBudgetPair(costs, budget)</code>: return <code>[i, j]</code> with <code>i &lt; j</code> where <code>costs[i] + costs[j] === budget</code>, or <code>null</code> if none exists. A single kit must never pair with itself (e.g., <code>[50, 12, 30]</code> with budget <code>100</code> must return <code>null</code>, while <code>[50, 12, 50]</code> returns <code>[0, 2]</code>).</li>
  <li>Implement <code>groupSimilarTags(tags)</code>: group lowercase <code>a–z</code> equipment tags that are anagrams (preserving first-seen group order and item order). Use a 26-slot frequency array joined with a delimiter (<code>'#'</code>) — do not concatenate counts without a delimiter, or <code>'abbbbbbbbbbb'</code> (<code>[1, 11]</code>) and <code>'aaaaaaaaaaab'</code> (<code>[11, 1]</code>) will both produce <code>"111…"</code> and collide.</li>
</ol>
<p><strong>Hand-check before running tests:</strong></p>
<ul>
  <li><code>findBudgetPair([120, 45, 80, 55, 200], 100)</code> → <code>[1, 3]</code>; <code>findBudgetPair([50, 12, 30], 100)</code> → <code>null</code> (self-pair guard).</li>
  <li><code>groupSimilarTags(['relay', 'sensor', 'early', 'snesor', 'layer'])</code> → <code>[['relay', 'early', 'layer'], ['sensor', 'snesor']]</code>; <code>groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab'])</code> → <code>[['abbbbbbbbbbb'], ['aaaaaaaaaaab']]</code>.</li>
</ul>
<p>Run only Task 1 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 1" lab1.test.mjs</code></pre>
<div class="out">✔ Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives (0.83175ms)
✔ Task 1 — groupSimilarTags: anagrams and delimiter collision guard (0.586542ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.053958</div>
<p><strong>Done when:</strong> Both hand-check examples above match your dry run and both Task 1 tests pass (<code>pass 2</code>, <code>fail 0</code>), including the self-pair guard and the <code>'abbbbbbbbbbb'</code> vs <code>'aaaaaaaaaaab'</code> delimiter check (duration values will vary on your machine).</p>

<h4>Task 2 — Count net-change windows and hourly room occupancy (Lesson 1.2)</h4>
<p><strong>Why this step:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Lesson 1.2</a> showed why prefix sum turns subarray sum queries into an O(1) lookup — even with negative values where <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">sliding window (Chapter 2)</a> breaks — and how reversing the idea gives the difference array for batch interval updates.</p>
<p><strong>What to do in <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>countTargetWindows(deltas, target)</code>: count non-empty contiguous subarrays whose sum equals <code>target</code>. Keep a running <code>sum</code> and a <code>Map</code> counting previous prefix sums, seeded with <code>new Map([[0, 1]])</code> for the empty prefix. Look up <code>sum - target</code> <em>before</em> incrementing <code>seen</code> for <code>sum</code> so <code>target = 0</code> never counts empty subarrays.</li>
  <li>Implement <code>hourlyRoomOccupancy(totalHours, bookings)</code>: each booking is <code>[startHour, endHour, seats]</code> in half-open form <code>[startHour, endHour)</code>. Allocate <code>new Int32Array(totalHours + 1)</code>, add <code>seats</code> at <code>diff[startHour]</code>, subtract <code>seats</code> at <code>diff[endHour]</code>, then compute the running sum for hours <code>0 .. totalHours - 1</code>.</li>
</ol>
<p><strong>Hand-check before running tests:</strong></p>
<ul>
  <li><code>countTargetWindows([3, -1, 2, -2, 2], 2)</code> → <code>5</code> (subarrays <code>[3, -1]</code>, <code>[3, -1, 2, -2]</code>, <code>[2]</code>, <code>[2, -2, 2]</code>, and the last <code>[2]</code>); <code>countTargetWindows([0, 0, 0, 0], 0)</code> → <code>10</code>.</li>
  <li><code>hourlyRoomOccupancy(6, [[0, 3, 10], [1, 4, 5], [3, 6, 8], [2, 6, 4]])</code> → <code>[10, 15, 19, 17, 12, 12]</code>.</li>
</ul>
<p>Run only Task 2 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 2" lab1.test.mjs</code></pre>
<div class="out">✔ Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0 (0.540292ms)
✔ Task 2 — hourlyRoomOccupancy: difference array half-open [start, end) (0.924834ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.889208</div>
<p><strong>Done when:</strong> Both hand-check examples above match your trace and both Task 2 tests pass (<code>pass 2</code>, <code>fail 0</code>), correctly handling negative deltas, all-zero arrays, and bookings that end right at <code>totalHours</code>.</p>

<h4>Task 3 — Merge maintenance windows and compute Top-K borrowed kits (Lesson 1.3)</h4>
<p><strong>Why this step:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Lesson 1.3</a> showed that sorting places related items side by side so a messy problem turns into one linear scan — provided you pass a numeric comparator and avoid mutating the caller's array. For top-k, frequencies live in <code>1..n</code>, which lets you drop O(n log n) sorting to O(n) bucket sort (and in Chapter 6 you will compare this with an O(n log k) <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">heap</a> and deep-dive into <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">interval problems</a>).</p>
<p><strong>What to do in <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>mergeMaintenanceWindows(windows)</code>: clone both the outer array and each <code>[start, end]</code> pair before sorting with <code>(a, b) =&gt; a[0] - b[0] || a[1] - b[1]</code>. Sweep once: if <code>start &lt;= last[1]</code>, extend <code>last[1] = Math.max(last[1], end)</code> (never overwrite blindly or a nested window like <code>[3, 5]</code> shrinks <code>[2, 6]</code>); otherwise push a new window.</li>
  <li>Implement <code>topKBorrowedItems(itemIds, k)</code>: return <code>[]</code> if <code>k &lt;= 0</code> or <code>itemIds</code> is empty. Count frequencies with a <code>Map</code>, create <code>itemIds.length + 1</code> buckets, place each <code>id</code> in <code>buckets[count]</code>, and walk from the highest bucket down until you collect <code>k</code> IDs.</li>
</ol>
<p><strong>Hand-check before running tests:</strong></p>
<ul>
  <li><code>mergeMaintenanceWindows([[10, 14], [2, 6], [8, 10], [3, 5], [18, 20]])</code> → <code>[[2, 6], [8, 14], [18, 20]]</code> (and the original input array remains unchanged).</li>
  <li><code>topKBorrowedItems([101, 202, 101, 303, 202, 101, 404, 202, 101, 303], 2)</code> → <code>[101, 202]</code> (counts: <code>101</code>→4, <code>202</code>→3, <code>303</code>→2, <code>404</code>→1).</li>
</ul>
<p>Run only Task 3 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 3" lab1.test.mjs</code></pre>
<div class="out">✔ Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability (1.241833ms)
✔ Task 3 — topKBorrowedItems: bucket sort top-k frequencies (0.191459ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.664375</div>
<p><strong>Done when:</strong> Both hand-check examples above match your output, both Task 3 tests pass (<code>pass 2</code>, <code>fail 0</code>), and the caller's <code>windows</code> array remains untouched after merging.</p>

<h4>Task 4 — Find the unreturned RFID tag and check lab permission bitmasks (Lesson 1.4)</h4>
<p><strong>Why this step:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">Lesson 1.4</a> introduced three compact tools that show up in both interviews and backend permission/network code: XOR cancellation in O(1) memory, bitmask permission checks, and Brian Kernighan's <code>n &amp; (n - 1)</code> trick.</p>
<div class="callout warn"><p><strong>Bitmask signedness convention:</strong> in LabFlow, <code>hasAllPermissions</code> and <code>isSinglePermission</code> treat permission masks as <strong>signed 32-bit integers using bits 0–30 only</strong> (<code>1 &lt;&lt; 0</code> through <code>1 &lt;&lt; 30</code>, i.e., non-negative int32; <code>0</code> and negative values such as <code>-8</code> or <code>-2147483648</code> return <code>false</code> in <code>isSinglePermission</code>). If you ever need bit 31 as an unsigned flag (such as <code>2 ** 31</code>), coerce both sides with <code>&gt;&gt;&gt; 0</code> before comparing: <code>((userMask &amp; requiredMask) &gt;&gt;&gt; 0) === (requiredMask &gt;&gt;&gt; 0)</code>. By contrast, <code>countPermissions(mask)</code> counts all <strong>32 bits</strong> of the two's-complement bit pattern (so <code>countPermissions(-1) === 32</code>).</p></div>
<p><strong>What to do in <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>findUnreturnedTag(scanLog)</code>: XOR every tag ID into an accumulator starting at <code>0</code>. Because <code>x ^ x === 0</code>, <code>x ^ 0 === x</code>, and XOR is commutative and associative, every borrowed-and-returned pair cancels out — even for negative 32-bit signed integers.</li>
  <li>Implement <code>hasAllPermissions(userMask, requiredMask)</code>: check <code>(userMask &amp; requiredMask) === requiredMask</code> (parentheses are mandatory because <code>===</code> binds tighter than <code>&amp;</code>; assumes bits 0–30 per the convention above).</li>
  <li>Implement <code>countPermissions(mask)</code>: coerce to unsigned 32-bit via <code>let n = mask &gt;&gt;&gt; 0</code>, then loop <code>n = (n &amp; (n - 1)) &gt;&gt;&gt; 0</code> and increment a counter until <code>n === 0</code>. This handles <code>-1</code> (all 32 bits set) cleanly in 32 steps.</li>
  <li>Implement <code>isSinglePermission(mask)</code>: return <code>true</code> only when <code>mask &gt; 0 &amp;&amp; (mask &amp; (mask - 1)) === 0</code> (a single bit among bits 0–30).</li>
</ol>
<p><strong>Hand-check before running tests:</strong></p>
<ul>
  <li><code>findUnreturnedTag([501, 204, 999, 501, 204])</code> → <code>999</code>; <code>findUnreturnedTag([-105, 88, -105, -2147483648, 88])</code> → <code>-2147483648</code>.</li>
  <li>With <code>READ = 1 &lt;&lt; 0</code>, <code>BOOK = 1 &lt;&lt; 1</code>, <code>IOT = 1 &lt;&lt; 3</code>, <code>ADMIN = 1 &lt;&lt; 7</code> and <code>studentMask = READ | BOOK | IOT</code> (<code>11</code>): <code>hasAllPermissions(studentMask, READ | IOT)</code> → <code>true</code>, <code>hasAllPermissions(studentMask, BOOK | ADMIN)</code> → <code>false</code>, <code>countPermissions(studentMask)</code> → <code>3</code>, <code>countPermissions(-1)</code> → <code>32</code>, <code>isSinglePermission(ADMIN)</code> → <code>true</code>, <code>isSinglePermission(0)</code> → <code>false</code>.</li>
</ul>
<p>Run only Task 4 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 4" lab1.test.mjs</code></pre>
<div class="out">✔ Task 4 — findUnreturnedTag: XOR cancellation including negatives (0.530542ms)
✔ Task 4 — bitmask permissions: check, Kernighan popcount, power of two (0.120333ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.766292</div>
<p><strong>Done when:</strong> Every hand-check example above matches your trace and both Task 4 tests pass (<code>pass 2</code>, <code>fail 0</code>), including <code>countPermissions(-1) === 32</code> and <code>isSinglePermission(0) === false</code>.</p>

<h4>Task 5 — Incident response: diagnose and fix 4 real bugs in <code>audit-buggy.mjs</code> (Lessons 1.1–1.4)</h4>
<p><strong>Why this step:</strong> On the job, you spend far more time debugging broken production code than writing greenfield functions. A teammate pushed <code>audit-buggy.mjs</code> to LabFlow's nightly audit job and four staging alerts fired — each one mirrors a real trap from Chapter 1 (including a real IPv4 CIDR incident from <code>src/utils/cidr.ts</code> in cuongthai.com).</p>
<p>First, run the failing audit test suite and read all four symptoms carefully:</p>
<pre><code class="language-bash">node --test --test-reporter=spec audit.test.mjs</code></pre>
<div class="out">✖ Task 5A — countActionHits: safe with Object.prototype keys (0.991875ms)
✖ Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo (0.133542ms)
✖ Task 5C — rankLatencies: numeric order and does not mutate input (1.031666ms)
✖ Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0) (0.143041ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
…
  + 'function Object() { [native code] }1'
  - 1
…
  0 !== 2
…
    actual: [ 1000, 120, 25, 45, 9 ],
    expected: [ 9, 25, 45, 120, 1000 ],
…
  false !== true</div>
<p><strong>Symptoms to diagnose in <code>audit-buggy.mjs</code>:</strong> read the failing output above alongside the code in <code>audit-buggy.mjs</code>, form your own hypothesis for each root cause, then patch and re-run <code>audit.test.mjs</code> (if you get stuck for more than 5 minutes, open Hints 1 → 3 below rather than guessing blindly):</p>
<ol>
  <li><strong>Incident 5A (<code>countActionHits</code>, Lesson 1.1):</strong> counting <code>'constructor'</code> returns <code>'function Object() { [native code] }1'</code> instead of <code>1</code>, and <code>'toString'</code> / <code>'__proto__'</code> misbehave.</li>
  <li><strong>Incident 5B (<code>countDivisibleWindows</code>, Lesson 1.2):</strong> returns <code>0</code> instead of <code>2</code> on <code>[-1, 2, 9]</code> with <code>k = 2</code>, and undercounts valid subarrays starting at index <code>0</code>.</li>
  <li><strong>Incident 5C (<code>rankLatencies</code>, Lesson 1.3):</strong> turns <code>[120, 9, 45, 1000, 25]</code> into <code>[1000, 120, 25, 45, 9]</code> and also mutates the caller's original telemetry array.</li>
  <li><strong>Incident 5D (<code>isIpInSubnet</code>, Lesson 1.4):</strong> returns <code>false</code> for <code>203.113.10.5</code> inside <code>203.113.0.0/16</code>, and also fails on the catch-all range <code>0.0.0.0/0</code>.</li>
</ol>
<p>Re-run <code>audit.test.mjs</code> after fixing all four bugs:</p>
<pre><code class="language-bash">node --test --test-reporter=spec audit.test.mjs</code></pre>
<div class="out">✔ Task 5A — countActionHits: safe with Object.prototype keys (0.4485ms)
✔ Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo (0.092833ms)
✔ Task 5C — rankLatencies: numeric order and does not mutate input (0.403875ms)
✔ Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0) (0.555125ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.56725</div>
<p><strong>Done when:</strong> All four tests in <code>audit.test.mjs</code> pass (<code>pass 4</code>, <code>fail 0</code>) and you can name the exact Chapter 1 root cause for each of the four failures.</p>

<h4>Task 6 — Write a brute-force referee, run differential tests, and analyse benchmarks (Lessons 0.1, 0.2, 1.1–1.5)</h4>
<p><strong>Why this step:</strong> Unit tests only check the edge cases you thought of. In <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">Lesson 0.2</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-4-luyen">Lesson 1.5</a>, you learned <strong>differential testing</strong> — writing a slow, obviously-correct brute-force referee to verify an optimised function across hundreds of random inputs — and in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Lesson 0.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3</a>, you saw why real measurements beat guesses about constant factors.</p>
<div class="callout warn"><p><strong>Prerequisite before running <code>bench.mjs</code>:</strong> run Task 6 <strong>only after Tasks 1–4 are all green</strong> (<code>lab1.test.mjs</code> reports <code>pass 8</code>, <code>fail 0</code>). Because <code>bench.mjs</code> imports and executes your functions from <code>lab1.mjs</code>, leaving any starter stub unfinished stops the script immediately with <code>Error: TODO: implement &lt;functionName&gt;</code> (for example, <code>Error: TODO: implement findBudgetPair</code>). If you see that message, finish the named function in <code>lab1.mjs</code> first.</p></div>
<p><strong>Step 6A — Practise differential testing in <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>bruteMergeWindows(windows)</code> in <code>bench.mjs</code> as an obviously-correct O(n³) referee: clone the intervals, loop until no two intervals overlap or touch (<code>Math.max(s1, s2) &lt;= Math.min(e1, e2)</code>), merge any overlapping/touching pair and remove the second interval, then sort the result ascending. It is already wired into the 200-trial random loop against your <code>mergeMaintenanceWindows</code>.</li>
  <li>Add at least <strong>1 custom edge case</strong> of your own to <code>CUSTOM_MERGE_EDGE_CASES</code> in <code>bench.mjs</code> — for example, a mix of zero-length, nested, and touching windows like <code>[[4, 4], [2, 6], [6, 8], [3, 5]]</code> (expects <code>[[2, 8]]</code>) or a bridge interval like <code>[[1, 2], [3, 4], [2, 3]]</code> (expects <code>[[1, 4]]</code>).</li>
</ol>
<p><strong>Step 6B — Run the verification and benchmark script:</strong></p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<div class="out">DIFF-TEST: 200/200 PASS (5 functions verified against brute-force)
CUSTOM-EDGE: 2 case(s) PASS

BENCHMARK (Node v26.8.1, darwin arm64):
[TwoSum n=10000] brute=76.57ms | hashMap=0.99ms | speedup=77.3x
[TwoSum n=40000] brute=1230.29ms | hashMap=3.65ms | speedup=337.1x
[DiffArray n=20000, q=20000] naive=97.37ms | diff=1.42ms | speedup=68.7x
[TopK n=200000, k=10] sort=20.02ms | bucket=34.94ms</div>
<p><em>Measurement note:</em> the numbers above were captured on the authoring machine (macOS arm64, Node v26.8.1) — your exact millisecond timings will differ. Read your own <strong>ratios</strong>, not our absolute digits:</p>
<ul>
  <li><strong>TwoSum scaling:</strong> when <code>n</code> grows 4× (10,000 → 40,000), brute force jumps ~16.1× (<code>76.57 → 1230.29 ms</code> — textbook quadratic 4² = 16), while Hash Map grows ~3.7× (<code>0.99 → 3.65 ms</code> — linear O(n)), delivering a <strong>337.1× speedup</strong> on the authoring machine.</li>
  <li><strong>Difference array scaling:</strong> 20,000 range updates across 20,000 slots drop from <code>97.37 ms</code> to <code>1.42 ms</code> (<strong>68.7× faster</strong> on the authoring machine).</li>
  <li><strong>Top-K reality check (compare your own run):</strong> on the authoring machine, <code>sort=20.02ms</code> ran slightly faster than <code>bucket=34.94ms</code>, while on another CPU or load <code>bucket</code> may edge ahead. Either way, notice how <strong>close</strong> O(n log n) sort and O(n) bucket stay: both pay the exact same O(n) <code>Map</code> frequency-counting pass, and afterwards bucket sort must allocate <code>n + 1</code> (200,001) bucket arrays while sort only orders the <code>m</code> distinct keys (~49,000). That proves Lesson 1.3's engineering rule: Big-O gives the growth curve, but for close curves (O(n log n) vs O(n)), <strong>always measure on your real workload before adding complexity</strong>.</li>
</ul>
<p><strong>Done when:</strong> <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (5 functions verified against brute-force)</code> and <code>CUSTOM-EDGE: … PASS</code> (with at least 1 custom edge case you added) with exit code 0, your Hash Map and Difference Array beat brute force by a wide margin, and you can read your own Top-K measurements to compare <code>sort</code> vs <code>bucket</code> and explain why the two stay close (shared counting pass + bucket allocating <code>n + 1</code> arrays).</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — storing before checking in <code>findBudgetPair</code> or <code>countTargetWindows</code>.</strong> If you insert <code>costs[i]</code> into <code>seen</code> before looking up <code>budget - costs[i]</code>, then <code>[50, 12, 30]</code> with <code>budget = 100</code> pairs index <code>0</code> with itself and returns <code>[0, 0]</code>. Similarly, in <code>countTargetWindows([0, 0, 0, 0], 0)</code>, storing <code>sum</code> before reading <code>seen.get(sum - target)</code> counts empty subarrays and inflates the answer from <code>10</code> to <code>14</code>. Always <em>query first, update second</em>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — operator precedence and signed 32-bit shifts in JavaScript bitwise code.</strong> Two classic JavaScript bit traps hit Task 4 immediately: first, <code>===</code> binds tighter than <code>&amp;</code>, so writing <code>userMask &amp; requiredMask === requiredMask</code> silently parses as <code>userMask &amp; (requiredMask === requiredMask)</code> and breaks permission checks — always wrap <code>(userMask &amp; requiredMask) === requiredMask</code>. Second, every bitwise operator converts operands to <strong>signed 32-bit integers</strong>, so a naive loop like <code>while (n !== 0) n &gt;&gt;= 1</code> loops forever on <code>-1</code> (arithmetic right shift keeps filling the sign bit with <code>1</code>). Always coerce with <code>&gt;&gt;&gt; 0</code> when walking all 32 bits as unsigned.</p></div>
<ul>
  <li><strong>Symptom:</strong> <code>groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab'])</code> merges two non-anagrams into one group. <strong>Cause:</strong> joining 26 counts with <code>''</code> turns both <code>[1, 11, …]</code> and <code>[11, 1, …]</code> into <code>"1110…"</code>. <strong>Fix:</strong> always join with a delimiter such as <code>counts.join('#')</code>.</li>
  <li><strong>Symptom:</strong> <code>mergeMaintenanceWindows([[2, 6], [3, 5]])</code> returns <code>[[2, 5]]</code> or mutates the caller's input array. <strong>Cause:</strong> assigning <code>last[1] = end</code> shrinks nested intervals, and a shallow copy <code>[...windows]</code> still shares inner <code>[start, end]</code> pairs. <strong>Fix:</strong> deep-clone pairs with <code>windows.map(([s, e]) =&gt; [s, e])</code> and update <code>last[1] = Math.max(last[1], end)</code>.</li>
  <li><strong>Symptom:</strong> <code>isSinglePermission(0)</code> or <code>isSinglePermission(-2147483648)</code> returns <code>true</code>. <strong>Cause:</strong> checking only <code>(mask &amp; (mask - 1)) === 0</code> passes for <code>0</code> (<code>0 &amp; -1 === 0</code>) and for negative bit-31 masks outside LabFlow's bits 0–30 convention. <strong>Fix:</strong> always guard <code>mask &gt; 0</code> first.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open one hint layer at a time only if you get stuck for more than 5 minutes.</p>
<details><summary>Hint 1 — Pattern direction for each task</summary>
<ul>
  <li><strong>Task 1:</strong> Two Sum needs <code>Map&lt;value, index&gt;</code>; grouping anagrams needs <code>Map&lt;canonicalKey, string[]&gt;</code>.</li>
  <li><strong>Task 2:</strong> A subarray with sum equal to <code>target</code> ⇔ two prefix sums that differ by <code>target</code>; think back to Two Sum. Hourly occupancy only adds at start and subtracts at end.</li>
  <li><strong>Task 3:</strong> Sorting intervals by start time means each new interval can only overlap the <em>last</em> merged interval. For top-k, frequency is at most <code>itemIds.length</code>, so frequency can be an array index.</li>
  <li><strong>Task 4:</strong> Duplicate IDs vanish under XOR. For permissions, bitwise AND keeps only shared bits; <code>n &amp; (n - 1)</code> clears the lowest <code>1</code> bit.</li>
  <li><strong>Task 5:</strong> Read each failing test like an incident report: (5A) what properties does a plain <code>{}</code> inherit automatically? (5B) what does <code>-1 % 2</code> evaluate to in JavaScript, and what if a valid subarray starts at index <code>0</code>? (5C) how does <code>.sort()</code> compare numbers with no arguments, and does it mutate? (5D) what sign do bitwise results have in JS, and what happens when a shift count is <code>32</code>?</li>
  <li><strong>Task 6:</strong> For <code>bruteMergeWindows</code>, ignore sorting at first — repeatedly find <em>any</em> two intervals that overlap or touch, merge them into one, and stop when a full pass makes no change.</li>
</ul>
</details>
<details><summary>Hint 2 — Formulas, invariants, edge cases, and Task 5 root causes</summary>
<ul>
  <li><strong>Task 1:</strong> Check <code>seen.has(budget - costs[i])</code> before calling <code>seen.set</code>. For tags, use <code>new Int32Array(26)</code> indexed by <code>tag.charCodeAt(i) - 97</code> and <code>counts.join('#')</code>.</li>
  <li><strong>Task 2:</strong> Look up <code>prevPrefix = currentSum - target</code> in your prefix map, seeded with <code>new Map([[0, 1]])</code> so subarrays starting at index <code>0</code> match the empty prefix. Allocate <code>diff</code> with length <code>totalHours + 1</code> so <code>endHour === totalHours</code> stays in bounds.</li>
  <li><strong>Task 3:</strong> Copy pairs with <code>windows.map(([s, e]) =&gt; [s, e])</code> before sorting — a shallow <code>[...windows]</code> still shares inner arrays!</li>
  <li><strong>Task 4:</strong> Guard <code>mask &gt; 0</code> in <code>isSinglePermission</code> (bits 0–30 convention) and coerce <code>mask &gt;&gt;&gt; 0</code> before Brian Kernighan's loop in <code>countPermissions</code>.</li>
  <li><strong>Task 5 root causes:</strong> (5A) plain <code>{}</code> inherits <code>Object.prototype.constructor</code> and <code>toString</code> → switch to <code>Map</code>; (5B) missing empty prefix <code>0 → 1</code> AND JS <code>%</code> preserves negative signs → normalise remainders to <code>0 .. k - 1</code>; (5C) bare <code>.sort()</code> compares UTF-16 strings and sorts in place → clone and pass a numeric comparator; (5D) JS takes shift counts mod 32 (so <code>32 - 0 = 32</code> shifts by <code>0</code>, breaking <code>/0</code>) AND bitwise <code>&amp;</code> returns signed int32 (negative for IPs <code>&gt;= 128.0.0.0</code>).</li>
  <li><strong>Task 6:</strong> Two closed intervals <code>[s1, e1]</code> and <code>[s2, e2]</code> overlap or touch iff <code>Math.max(s1, s2) &lt;= Math.min(e1, e2)</code>; their union is <code>[Math.min(s1, s2), Math.max(e1, e2)]</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Key core snippets (nearly the solution)</summary>
<ul>
  <li><strong>Prefix sum loop (Task 2a):</strong> <code>sum += x; count += seen.get(sum - target) ?? 0; seen.set(sum, (seen.get(sum) ?? 0) + 1);</code></li>
  <li><strong>Difference sweep (Task 2b):</strong> <code>diff[start] += seats; diff[end] -= seats;</code> then accumulate <code>cur += diff[h]</code> for <code>0 &lt;= h &lt; totalHours</code>.</li>
  <li><strong>Merge condition (Task 3a):</strong> <code>if (start &lt;= last[1]) last[1] = Math.max(last[1], end); else merged.push([start, end]);</code></li>
  <li><strong>Kernighan loop (Task 4):</strong> <code>let n = mask &gt;&gt;&gt; 0; while (n !== 0) { n = (n &amp; (n - 1)) &gt;&gt;&gt; 0; count++; }</code></li>
  <li><strong>Task 5 fixes:</strong> (5A) <code>const counts = new Map();</code> (5B) <code>const seen = new Map([[0, 1]]);</code> + <code>const rem = ((sum % k) + k) % k;</code> (5C) <code>return [...msList].sort((a, b) =&gt; a - b);</code> (5D) <code>if (prefixBits === 0) return true;</code> + <code>((ipInt &amp; mask) &gt;&gt;&gt; 0) === ((networkInt &amp; mask) &gt;&gt;&gt; 0)</code>.</li>
  <li><strong>Brute-force merge (Task 6):</strong> inside a <code>while (changed)</code> loop over pairs <code>(i, j)</code>, when <code>Math.max(res[i][0], res[j][0]) &lt;= Math.min(res[i][1], res[j][1])</code>, replace <code>res[i]</code> with the merged range, <code>res.splice(j, 1)</code>, and set <code>changed = true</code>; sort at the end.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Hash map &amp; canonical key (<code>findBudgetPair</code>, <code>groupSimilarTags</code>)</td><td>1.5</td><td>Both Task 1 tests pass; O(n) single pass, check-before-store, delimiter <code>'#'</code> prevents collision.</td></tr>
<tr><td>Task 2 — Prefix sum &amp; difference array (<code>countTargetWindows</code>, <code>hourlyRoomOccupancy</code>)</td><td>2</td><td>Both Task 2 tests pass; handles negative deltas, zeros, index-0 matches, and half-open end boundary.</td></tr>
<tr><td>Task 3 — Sorting &amp; bucket Top-K (<code>mergeMaintenanceWindows</code>, <code>topKBorrowedItems</code>)</td><td>1.5</td><td>Both Task 3 tests pass; caller input is not mutated; uses numeric comparator and frequency buckets.</td></tr>
<tr><td>Task 4 — Bitwise &amp; bitmask (4 functions)</td><td>1.5</td><td>Both Task 4 tests pass; XOR uses O(1) space; follows bits 0–30 convention and handles <code>-1</code> (32 bits), <code>0</code>, and negatives safely.</td></tr>
<tr><td>Task 5 — Debug &amp; fix 4 real bugs in <code>audit-buggy.mjs</code></td><td>2</td><td>All 4 tests in <code>audit.test.mjs</code> pass (0.5 pt per bug) and you can explain each root cause.</td></tr>
<tr><td>Task 6 — Differential testing &amp; benchmark analysis</td><td>1.5</td><td>You implemented <code>bruteMergeWindows</code> + at least 1 custom edge case; <code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code> + <code>CUSTOM-EDGE</code> pass; you read your own numbers to explain O(n²) vs O(n) scaling and why sort and bucket stay close at n = 200,000.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>All 12 unit tests + 200 differential tests + custom edge case green; clean O(n)/O(n log n) implementations.</strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Complete reference implementation of <code>giai/lab1.mjs</code>:</p>
<pre><code class="language-javascript">// giai/lab1.mjs
export function findBudgetPair(costs, budget) {
  const seen = new Map();
  for (let i = 0; i &lt; costs.length; i++) {
    const need = budget - costs[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    if (!seen.has(costs[i])) {
      seen.set(costs[i], i);
    }
  }
  return null;
}

export function groupSimilarTags(tags) {
  const groups = new Map();
  for (const tag of tags) {
    const counts = new Int32Array(26);
    for (let i = 0; i &lt; tag.length; i++) {
      counts[tag.charCodeAt(i) - 97]++;
    }
    const key = counts.join('#');
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = [];
      groups.set(key, bucket);
    }
    bucket.push(tag);
  }
  return [...groups.values()];
}

export function countTargetWindows(deltas, target) {
  const seen = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    count += seen.get(sum - target) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}

export function hourlyRoomOccupancy(totalHours, bookings) {
  const diff = new Int32Array(totalHours + 1);
  for (const [start, end, seats] of bookings) {
    diff[start] += seats;
    diff[end] -= seats;
  }
  const occupancy = new Array(totalHours);
  let cur = 0;
  for (let h = 0; h &lt; totalHours; h++) {
    cur += diff[h];
    occupancy[h] = cur;
  }
  return occupancy;
}

export function mergeMaintenanceWindows(windows) {
  if (windows.length === 0) return [];
  const sorted = windows
    .map(([start, end]) =&gt; [start, end])
    .sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);

  const merged = [sorted[0]];
  for (let i = 1; i &lt; sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start &lt;= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

export function topKBorrowedItems(itemIds, k) {
  if (k &lt;= 0 || itemIds.length === 0) return [];
  const freq = new Map();
  for (const id of itemIds) {
    freq.set(id, (freq.get(id) ?? 0) + 1);
  }
  const buckets = Array.from({ length: itemIds.length + 1 }, () =&gt; []);
  for (const [id, count] of freq) {
    buckets[count].push(id);
  }
  const result = [];
  for (let c = buckets.length - 1; c &gt;= 1 &amp;&amp; result.length &lt; k; c--) {
    for (const id of buckets[c]) {
      result.push(id);
      if (result.length === k) break;
    }
  }
  return result;
}

export function findUnreturnedTag(scanLog) {
  let acc = 0;
  for (const id of scanLog) {
    acc ^= id;
  }
  return acc;
}

export function hasAllPermissions(userMask, requiredMask) {
  return (userMask &amp; requiredMask) === requiredMask;
}

export function countPermissions(mask) {
  let n = mask &gt;&gt;&gt; 0;
  let count = 0;
  while (n !== 0) {
    n = (n &amp; (n - 1)) &gt;&gt;&gt; 0;
    count++;
  }
  return count;
}

export function isSinglePermission(mask) {
  return mask &gt; 0 &amp;&amp; (mask &amp; (mask - 1)) === 0;
}</code></pre>
<p>Complete fixed version of <code>giai/audit-buggy.mjs</code>:</p>
<pre><code class="language-javascript">// giai/audit-buggy.mjs
export function countActionHits(actions, target) {
  const counts = new Map();
  for (const action of actions) {
    counts.set(action, (counts.get(action) ?? 0) + 1);
  }
  return counts.get(target) ?? 0;
}

export function countDivisibleWindows(deltas, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    const rem = ((sum % k) + k) % k;
    count += seen.get(rem) ?? 0;
    seen.set(rem, (seen.get(rem) ?? 0) + 1);
  }
  return count;
}

export function rankLatencies(msList) {
  return [...msList].sort((a, b) =&gt; a - b);
}

export function ipv4ToInt(ip) {
  return (
    ip
      .split('.')
      .reduce((acc, octet) =&gt; (acc &lt;&lt; 8) | Number(octet), 0) &gt;&gt;&gt; 0
  );
}

export function isIpInSubnet(ipInt, networkInt, prefixBits) {
  if (prefixBits === 0) return true;
  const mask = (~0 &lt;&lt; (32 - prefixBits)) &gt;&gt;&gt; 0;
  return ((ipInt &amp; mask) &gt;&gt;&gt; 0) === ((networkInt &amp; mask) &gt;&gt;&gt; 0);
}</code></pre>
<p>Reference brute-force referee and custom edge cases in <code>giai/bench.mjs</code> (Task 6):</p>
<pre><code class="language-javascript">// giai/bench.mjs (Task 6 excerpt)
function bruteMergeWindows(windows) {
  const res = windows.map(([s, e]) =&gt; [s, e]);
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i &lt; res.length &amp;&amp; !changed; i++) {
      for (let j = i + 1; j &lt; res.length &amp;&amp; !changed; j++) {
        if (Math.max(res[i][0], res[j][0]) &lt;= Math.min(res[i][1], res[j][1])) {
          res[i] = [Math.min(res[i][0], res[j][0]), Math.max(res[i][1], res[j][1])];
          res.splice(j, 1);
          changed = true;
        }
      }
    }
  }
  return res.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
}

const CUSTOM_MERGE_EDGE_CASES = [
  [[4, 4], [2, 6], [6, 8], [3, 5]],
  [[1, 2], [3, 4], [2, 3]],
];</code></pre>
<p>Full verification run (<code>node --test --test-reporter=spec lab1.test.mjs audit.test.mjs</code>):</p>
<div class="out">✔ Task 5A — countActionHits: safe with Object.prototype keys (0.437ms)
✔ Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo (0.098167ms)
✔ Task 5C — rankLatencies: numeric order and does not mutate input (0.395834ms)
✔ Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0) (0.646875ms)
✔ Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives (0.781417ms)
✔ Task 1 — groupSimilarTags: anagrams and delimiter collision guard (0.531541ms)
✔ Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0 (0.089584ms)
✔ Task 2 — hourlyRoomOccupancy: difference array half-open [start, end) (0.098666ms)
✔ Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability (0.136167ms)
✔ Task 3 — topKBorrowedItems: bucket sort top-k frequencies (0.13425ms)
✔ Task 4 — findUnreturnedTag: XOR cancellation including negatives (0.063625ms)
✔ Task 4 — bitmask permissions: check, Kernighan popcount, power of two (0.08375ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.461167</div>
<p><strong>Why these key decisions matter:</strong></p>
<ul>
  <li><code>if (!seen.has(costs[i])) seen.set(costs[i], i)</code> keeps the earliest index for duplicate values while checking <code>need</code> first prevents self-pairing.</li>
  <li><code>windows.map(([s, e]) =&gt; [s, e])</code> deep-clones each 2-element interval so updating <code>last[1]</code> never leaks back into the caller's nested arrays.</li>
  <li><code>n = (n &amp; (n - 1)) &gt;&gt;&gt; 0</code> guarantees <code>n</code> stays a non-negative 32-bit integer on every iteration, even when bit 31 is set (<code>mask = -1</code>).</li>
  <li><code>((sum % k) + k) % k</code> maps negative remainders like <code>-1 % 5 = -1</code> to <code>4</code>, placing equivalent prefixes in the same map bucket.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>2D Lab Heatmap (Lesson 1.2 — LC 304):</strong> Write a class <code>LabHeatMap(grid)</code> where <code>grid[r][c]</code> is power consumption of room <code>r</code> at hour <code>c</code>. Precompute an <code>(m + 1) × (n + 1)</code> 2D prefix table in the constructor so <code>regionSum(r1, c1, r2, c2)</code> answers any rectangle query in O(1) via inclusion–exclusion. <em>Done when:</em> differential tests against a nested-loop sum pass 100 random queries on a 10 × 12 grid.</li>
  <li><strong>Triple-Scan RFID Audit (Lesson 1.4 &amp; 1.5 — LC 137):</strong> Suppose every returned kit is scanned <strong>three times</strong> (checkout, check-in, quality inspection), except one kit scanned only once. Write <code>findSingleInTriples(scanLog)</code> in O(n) time and O(1) space by counting each of the 32 bit positions modulo 3, preserving sign bit 31 via <code>ans |= 1 &lt;&lt; b</code>. <em>Done when:</em> your function returns <code>-1</code> on <code>[4, -1, 4, 4]</code> and <code>-2147483648</code> on <code>[7, 7, -2147483648, 7]</code>.</li>
  <li><strong>Whitelist + Vietnamese Multi-Key Sort (Lesson 1.3):</strong> Write <code>sortStudents(list, sortBy)</code> supporting an allow-list <code>['score', 'name']</code> (fallback to <code>'score'</code> on unknown columns to block injection/leaks), sorting by score descending and breaking ties using <code>a.name.localeCompare(b.name, 'vi')</code> so <code>"Ánh"</code> sorts near <code>"An"</code> and <code>"Đức"</code> sorts after <code>"Dũng"</code>. <em>Done when:</em> unknown <code>sortBy</code> falls back cleanly and Vietnamese names order properly without mutating <code>list</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every task in this lab maps straight to production backend code and OJT / Junior screening rounds:</p>
<ul>
  <li><strong>Real systems:</strong> <code>cuongthai.com</code> uses <code>Set</code> deduplication for listening history, whitelisted <code>allowedSortColumns</code> in admin/GitHub routes, <code>localeCompare(b, 'vi')</code> for friend lists, and unsigned <code>&gt;&gt;&gt; 0</code> CIDR bitmasks in <code>src/utils/cidr.ts</code> for VNPay IPN verification — the exact pattern you fixed in Task 5D.</li>
  <li><strong>Interview Q1:</strong> <em>"Why can't we use sliding window for <code>countTargetWindows</code> to get O(1) space?"</em><br /><strong>Model answer:</strong> Sliding window assumes shrinking the left edge always decreases the sum. With negative numbers or zeros, shrinking can increase or preserve the sum, so the invariant breaks. Prefix sum + hash map handles arbitrary integers in O(n) time and O(n) space; sliding window only works if all numbers are strictly positive (Chapter 2).</li>
  <li><strong>Interview Q2:</strong> <em>"Your bucket sort for Top-K is O(n), yet in benchmarks at n = 200,000 it runs right alongside — or even slightly slower than (as on the authoring machine) — O(n log n) sort. Why?"</em><br /><strong>Model answer:</strong> Both approaches pay the same O(n) hash-map counting pass. Afterwards, bucket sort allocates <code>n + 1</code> arrays while sort only orders the <code>m</code> distinct keys (~49,000 here). A theoretical log factor (~16) is easily absorbed by allocation overhead — so in production I prefer the simpler sort (or a size-k heap in Chapter 6) unless profiling on real traffic proves otherwise.</li>
  <li><strong>Interview Q3:</strong> <em>"What is the real complexity of Hash Map lookups, and what breaks it?"</em><br /><strong>Model answer:</strong> O(1) <em>expected</em> (average), O(n) worst case if many keys collide into the same bucket (HashDoS). In JavaScript, also avoid plain <code>{}</code> for attacker-controlled keys to prevent <code>Object.prototype</code> collisions and prototype pollution — use <code>Map</code> or <code>Object.create(null)</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Check before store</span><span class="v">Querying the hash map before inserting the current element so an element never pairs with itself or counts an empty subarray.</span></div>
  <div class="kv"><span class="k">Canonical key</span><span class="v">A normalised signature that is identical if and only if two items belong to the same group (e.g., frequency counts joined with <code>'#'</code>).</span></div>
  <div class="kv"><span class="k">Empty prefix</span><span class="v">The initial <code>P[0] = 0</code> (seeded as <code>Map([[0, 1]])</code>) representing the sum before index 0.</span></div>
  <div class="kv"><span class="k">Difference array</span><span class="v">An array storing deltas at interval boundaries (<code>+v</code> at <code>l</code>, <code>-v</code> at <code>r</code>) so batch range updates run in O(n + q).</span></div>
  <div class="kv"><span class="k">Half-open range [l, r)</span><span class="v">An interval that includes <code>l</code> and excludes <code>r</code>; length is <code>r - l</code> and adjacent ranges do not collide.</span></div>
  <div class="kv"><span class="k">Unsigned right shift (&gt;&gt;&gt; 0)</span><span class="v">JavaScript idiom that reinterprets a 32-bit bitwise result as an unsigned integer (0 .. 2³² − 1).</span></div>
  <div class="kv"><span class="k">Differential testing</span><span class="v">Comparing an optimised algorithm against a slow, obviously correct brute-force referee across hundreds of random inputs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Hash map / Set:</strong> trade O(n) memory to eliminate inner search loops — always query before storing and use <code>Map</code> instead of <code>{}</code> for untrusted keys.</li>
  <li><strong>Prefix sum &amp; difference array:</strong> seed <code>Map([[0, 1]])</code>, normalise negative modulo with <code>((sum % k) + k) % k</code>, and use half-open <code>[start, end)</code> boundaries for range updates.</li>
  <li><strong>Sorting as a tool:</strong> never call bare <code>.sort()</code> on numbers, clone before sorting, and verify Big-O trade-offs like sort vs bucket with real benchmarks.</li>
  <li><strong>Bitwise operations:</strong> XOR cancels pairs in O(1) space; <code>n &amp; (n - 1)</code> strips the lowest 1-bit; always guard 32-bit sign bits with <code>&gt;&gt;&gt; 0</code> in JavaScript.</li>
  <li><strong>Testing discipline:</strong> pair targeted edge-case unit tests (<code>node:test</code>) with randomised differential tests before calling any interview solution "done".</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner (node:test)</span><span class="lc-sub">Official documentation for built-in tests, filtering with --test-name-pattern, and reporters.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">MDN — JavaScript Reference</span><span class="lc-sub">Official reference for Map, Set, Array.prototype.sort(), Int32Array, and 32-bit bitwise operators.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-1-4-luyen">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Lesson 1.5 — Practice set 1 (8 step-by-step problems)</span><span class="lc-sub">Review timed drills and solutions before taking the Chapter 1 Quiz.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab thực hành 1 · Mảng, Băm, Tổng tiền tố, Sắp xếp &amp; Bit</span>
<h2>Xây dựng và gỡ lỗi Bộ xử lý đặt phòng &amp; kiểm toán LabFlow</h2>
<p class="lead">Đọc bài thấy hiểu ngay là chuyện dễ — nhưng chỉ khi đứng trước tệp trống và bộ kiểm thử đang đỏ, kỹ năng mới thật sự thành của bạn. Trong bài lab này, bạn sẽ tự tay cài đặt 4 mô-đun thuật toán cốt lõi cho LabFlow bằng Node.js, chẩn đoán sửa 4 lỗi sự cố thật trong tệp kiểm toán, rồi tự kiểm chứng bằng kiểm thử đối chiếu và số đo hiệu năng chạy thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Chiều thứ Sáu trước tuần thi giữa kỳ ở FPTU. Backend của <strong>LabFlow</strong> (hệ thống đặt phòng lab và quản lý mượn thiết bị IoT bằng Node.js — đề tài đồ án SWP391 quen thuộc) chuẩn bị đón hơn 150 nhóm sinh viên đăng ký phòng, mượn bộ kit cảm biến và chạy job kiểm toán cuối ngày. Cùng lúc đó, đúng 4 mẫu bài trong ticket này là dạng bài gặp dày đặc nhất ở vòng <strong>Online Assessment (OA — bài thi lập trình trực tuyến)</strong> khi ứng tuyển thực tập OJT / Backend Node.js.</p>
<p>Trưởng nhóm giao cho bạn một thư mục khởi đầu gồm 2 tệp mã nguồn, bộ kiểm thử <code>node:test</code> và một kịch bản đo hiệu năng. Bạn có <strong>60–90 phút</strong> để hoàn thành cả 6 nhiệm vụ: làm xanh toàn bộ 12 bài kiểm thử đơn vị (unit test), vượt qua 200 ca kiểm thử đối chiếu ngẫu nhiên với bản vét cạn, và tự nhìn thấy chênh lệch tốc độ bằng số đo thật.</p>
<p>Bài lab luyện lại trọn vẹn các bài nền của Chương 1 trong cùng một bối cảnh thống nhất: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">1.1 Hash map và set</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">1.2 Tổng tiền tố và hiệu mảng</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sắp xếp làm công cụ, comparator và top-k</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">1.4 Thao tác bit (XOR, n &amp; (n − 1) và bitmask)</a>, cùng kỷ luật kiểm thử của <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-4-luyen">1.5 Bộ luyện 1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">0.2 Khung 6 bước giải mọi đề</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">NV 1 · Hash Map</span><span class="lz-v">Ghép cặp bộ kit IoT khớp ngân sách trong O(n) ("tra trước, cất sau") và gom nhãn đảo chữ bằng khoá chuẩn hoá không va chạm (Bài 1.1).</span></div>
<div class="lz-layer"><span class="lz-k">NV 2 · Tiền tố &amp; Hiệu</span><span class="lz-v">Đếm khung thời gian đạt tổng mục tiêu (có số âm) bằng tổng tiền tố + <code>Map([[0, 1]])</code>, và tính số sinh viên theo giờ bằng hiệu mảng O(n + q) (Bài 1.2).</span></div>
<div class="lz-layer"><span class="lz-k">NV 3 · Sắp &amp; Xô</span><span class="lz-v">Gộp khung bảo trì mà không sửa mảng gốc của nơi gọi, và tìm top-k thiết bị mượn nhiều nhất bằng xô tần suất O(n) (Bài 1.3).</span></div>
<div class="lz-layer"><span class="lz-k">NV 4 · Thao tác bit</span><span class="lz-v">Tìm 1 thẻ RFID chưa trả với bộ nhớ O(1) bằng XOR, và kiểm tra quyền phòng lab 32-bit bằng bitmask + vòng lặp Kernighan (Bài 1.4).</span></div>
<div class="lz-layer"><span class="lz-k">NV 5 · Sửa sự cố</span><span class="lz-v">Chẩn đoán và vá 4 cảnh báo thật trên staging trong <code>audit-buggy.mjs</code> trải khắp Bài 1.1–1.4 — từ bảng băm, tổng tiền tố tới sắp xếp và bẫy bit 32-bit.</span></div>
<div class="lz-layer"><span class="lz-k">NV 6 · Đối chiếu &amp; Đo</span><span class="lz-v">Tự viết trọng tài vét cạn và ca biên trong <code>bench.mjs</code>, chạy 200 ca kiểm thử đối chiếu rồi so sánh O(n²) với O(n), O(n·q) với O(n + q), và sort với xô ngay trên máy bạn.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những ý dễ rối nhất:</strong> hãy hình dung <em>hash map (bảng băm)</em> như ngăn kéo thu ngân chia ô (cần thối 9k thì nhìn thẳng ô 9k thay vì ghép thử từng cặp tờ tiền); <em>tổng tiền tố (prefix sum)</em> như công-tơ điện nhà trọ (tiền điện từ tháng 3 tới tháng 7 chỉ là số đọc cuối tháng 7 trừ cuối tháng 2); còn <em>bitmask (mặt nạ bit)</em> như bảng 8 công tắc đèn cạnh cửa phòng lab — gạt cùng một công tắc hai lần thì đèn về y chỗ cũ (đó là lý do XOR triệt tiêu mọi cặp).</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi viết được luật "tra trước, cất sau" và khoá chuẩn hoá bằng <code>Map</code> để không bao giờ dính lỗi tự ghép chính mình hay va chạm khi thiếu dấu ngăn.</li>
  <li>Tôi chọn đúng tổng tiền tố + <code>Map</code> thay cho cửa sổ trượt khi dữ liệu có số âm/số 0, và dùng hiệu mảng đoạn nửa mở cho bài toán cập nhật nhiều khung giờ.</li>
  <li>Tôi viết được comparator (hàm so sánh) theo số, không làm biến đổi mảng gốc, và giải thích được vì sao thực tế sắp xếp theo xô O(n) đôi khi sát hoặc chậm hơn sắp xếp O(n log n).</li>
  <li>Tôi áp dụng được XOR, <code>n &amp; (n - 1)</code> và phép dịch không dấu <code>&gt;&gt;&gt; 0</code> mà không rơi vào bẫy số nguyên 32-bit có dấu của JavaScript.</li>
  <li>Tôi đọc được triệu chứng từ bộ test đang đỏ để khoanh vùng đúng lỗi gốc và kiểm chứng mã tối ưu bằng kiểm thử đối chiếu (differential testing).</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bài lab):</strong></p><ul><li>Chạy <code>node --test --test-reporter=spec lab1.test.mjs audit.test.mjs</code> cho kết quả <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</li><li>Chạy <code>node bench.mjs</code> in ra <code>DIFF-TEST: 200/200 PASS (5 functions verified against brute-force)</code> và <code>CUSTOM-EDGE: … PASS</code> (có ít nhất 1 ca biên do bạn tự thêm), kết thúc không lỗi.</li><li>Bạn tự giải thích thành tiếng được vì sao cả 4 lỗi ở Nhiệm vụ 5 xảy ra và vì sao bản đã sửa an toàn ở các ca biên.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy học:</strong> Node.js 22+ trên macOS, Windows hoặc Linux — không cần cài gói ngoài (không <code>npm install</code>), không cần mạng. Bộ khởi đầu dùng mô-đun chuẩn ES (<code>.mjs</code>) để mọi bản Node 22+ chạy thẳng với bộ test dựng sẵn <code>node:test</code> mà không cần <code>package.json</code>. Nếu bạn muốn viết lại bằng TypeScript (<code>.ts</code>): Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> mặc định, còn bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Chạy được ngay trong 2 phút:</strong> tạo một thư mục làm việc tên <code>khoi-dau</code>, đi vào trong đó, rồi tạo đủ 5 tệp khởi đầu bên dưới theo đúng tên (giữ nguyên đuôi <code>.mjs</code>):</p>
<pre><code class="language-bash">node --version
mkdir -p khoi-dau
cd khoi-dau</code></pre>
<p>Cấu trúc thư mục làm việc của bạn sẽ gồm 5 tệp:</p>
<pre><code class="language-text">khoi-dau/
├── lab1.mjs         # Nhiệm vụ 1–4: 10 hàm cần điền vào các chỗ TODO
├── audit-buggy.mjs  # Nhiệm vụ 5: 4 hàm kiểm toán đang có 4 lỗi thật
├── lab1.test.mjs    # 8 bài kiểm thử cho Nhiệm vụ 1–4 (node:test)
├── audit.test.mjs   # 4 bài kiểm thử sự cố cho Nhiệm vụ 5 (node:test)
└── bench.mjs        # Nhiệm vụ 6: 200 ca đối chiếu + 3 phép đo hiệu năng thật</code></pre>

<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) ngay bên trong thư mục <code>khoi-dau/</code> vừa tạo ở trên. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu dsa-lab-1 (5 tệp khởi đầu)
# Chạy bên trong thư mục khoi-dau/ vừa tạo ở trên

cat &gt; audit-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Nhiệm vụ 5: Tệp kiểm toán có 4 lỗi thật cần chẩn đoán và sửa
// Chạy kiểm thử: node --test audit.test.mjs

/**
 * Đếm số lần thao tác &#96;target&#96; xuất hiện trong danh sách &#96;actions&#96;.
 * Sự cố báo về: gặp tên hành động "constructor", "toString" hoặc "__proto__" thì trả sai kiểu / sai số.
 *
 * @param {string[]} actions
 * @param {string} target
 * @returns {number}
 */
export function countActionHits(actions, target) {
  const counts = {};
  for (const action of actions) {
    counts[action] = (counts[action] || 0) + 1;
  }
  return counts[target] || 0;
}

/**
 * Đếm số mảng con liên tiếp (khác rỗng) của &#96;deltas&#96; có tổng chia hết cho &#96;k&#96; (k &gt; 0).
 * deltas có thể chứa số âm và số 0.
 * Sự cố báo về: bỏ sót đoạn bắt đầu ở chỉ số 0 và đếm sai khi có số âm.
 *
 * @param {number[]} deltas
 * @param {number} k
 * @returns {number}
 */
export function countDivisibleWindows(deltas, k) {
  const seen = new Map();
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    const rem = sum % k;
    count += seen.get(rem) ?? 0;
    seen.set(rem, (seen.get(rem) ?? 0) + 1);
  }
  return count;
}

/**
 * Trả về mảng MỚI chứa các độ trễ (ms) xếp tăng dần theo giá trị số.
 * KHÔNG được làm đổi mảng &#96;msList&#96; mà nơi gọi truyền vào.
 * Sự cố báo về: 1000ms lại đứng trước 9ms, và mảng gốc của telemetry bị xáo trộn.
 *
 * @param {number[]} msList
 * @returns {number[]}
 */
export function rankLatencies(msList) {
  return msList.sort();
}

/**
 * Đổi chuỗi IPv4 (vd "203.113.10.5") sang số nguyên 32-bit không dấu.
 * Hàm phụ này ĐÃ ĐÚNG — không cần sửa.
 *
 * @param {string} ip
 * @returns {number}
 */
export function ipv4ToInt(ip) {
  return (
    ip
      .split('.')
      .reduce((acc, octet) =&gt; (acc &lt;&lt; 8) | Number(octet), 0) &gt;&gt;&gt; 0
  );
}

/**
 * Kiểm tra địa chỉ IPv4 &#96;ipInt&#96; có thuộc dải CIDR (networkInt / prefixBits) hay không.
 * prefixBits nằm trong đoạn 0..32.
 * Sự cố báo về: IP bắt đầu từ 128 trở lên (vd 203.113.10.5 trong 203.113.0.0/16) luôn bị từ chối,
 * và dải 0.0.0.0/0 (prefixBits = 0) cũng cho kết quả sai.
 *
 * @param {number} ipInt
 * @param {number} networkInt
 * @param {number} prefixBits
 * @returns {boolean}
 */
export function isIpInSubnet(ipInt, networkInt, prefixBits) {
  const mask = ~0 &lt;&lt; (32 - prefixBits);
  return (ipInt &amp; mask) === networkInt;
}
EOF

cat &gt; audit.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countActionHits,
  countDivisibleWindows,
  rankLatencies,
  ipv4ToInt,
  isIpInSubnet,
} from './audit-buggy.mjs';

test('Task 5A — countActionHits: safe with Object.prototype keys', () =&gt; {
  const actions = ['login', 'book', 'constructor', 'login', '__proto__', '__proto__'];
  assert.equal(countActionHits(actions, 'login'), 2);
  assert.equal(countActionHits(actions, 'constructor'), 1);
  assert.equal(countActionHits(actions, '__proto__'), 2);
  assert.equal(countActionHits(actions, 'toString'), 0);
});

test('Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo', () =&gt; {
  // [2] và [-1, 2, 9] =&gt; 2 đoạn có tổng chia hết cho 2
  assert.equal(countDivisibleWindows([-1, 2, 9], 2), 2);
  // [5], [5], [5, 5] =&gt; 3 đoạn (bỏ {0: 1} sẽ chỉ ra 1)
  assert.equal(countDivisibleWindows([5, 5], 5), 3);
  // [-3, 3, -6], k = 3 =&gt; mọi đoạn đều chia hết cho 3: 6 đoạn
  assert.equal(countDivisibleWindows([-3, 3, -6], 3), 6);
});

test('Task 5C — rankLatencies: numeric order and does not mutate input', () =&gt; {
  const raw = [120, 9, 45, 1000, 25];
  const snapshot = JSON.stringify(raw);
  const ranked = rankLatencies(raw);
  assert.deepEqual(ranked, [9, 25, 45, 120, 1000]);
  assert.equal(JSON.stringify(raw), snapshot);
});

test('Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0)', () =&gt; {
  const net = ipv4ToInt('203.113.0.0');
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), net, 16), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.114.10.5'), net, 16), false);
  assert.equal(isIpInSubnet(ipv4ToInt('10.0.5.1'), ipv4ToInt('10.0.0.0'), 8), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), ipv4ToInt('0.0.0.0'), 0), true);
});
EOF

cat &gt; bench.mjs &lt;&lt;'EOF'
// Nhiệm vụ 6 — Kiểm thử đối chiếu (differential testing) và đo thật O(n^2) vs O(n)
// Chạy (chỉ sau khi cả 4 Task trong lab1.mjs đã xanh): node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBudgetPair,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
} from './lab1.mjs';

// Bộ sinh số giả ngẫu nhiên Park-Miller cố định (cùng kiểu bài 1.2 để tái lập được)
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Các bản vét cạn làm "trọng tài" ---
function bruteBudgetPair(costs, budget) {
  for (let i = 0; i &lt; costs.length; i++) {
    for (let j = i + 1; j &lt; costs.length; j++) {
      if (costs[i] + costs[j] === budget) return [i, j];
    }
  }
  return null;
}

function bruteCountTargetWindows(deltas, target) {
  let count = 0;
  for (let i = 0; i &lt; deltas.length; i++) {
    let sum = 0;
    for (let j = i; j &lt; deltas.length; j++) {
      sum += deltas[j];
      if (sum === target) count++;
    }
  }
  return count;
}

function bruteHourlyOccupancy(totalHours, bookings) {
  const res = new Array(totalHours).fill(0);
  for (const [start, end, seats] of bookings) {
    for (let h = start; h &lt; end; h++) res[h] += seats;
  }
  return res;
}

// TODO (Nhiệm vụ 6): tự viết trọng tài vét cạn cho mergeMaintenanceWindows
// Gợi ý: sao chép mảng, lặp tìm bất kỳ cặp khoảng (i, j) nào giao hoặc chạm nhau
// (Math.max(s1, s2) &lt;= Math.min(e1, e2)), gộp lại và lặp tiếp tới khi không còn cặp nào gộp được,
// cuối cùng sắp kết quả tăng dần theo điểm đầu.
function bruteMergeWindows(windows) {
  throw new Error('TODO: implement bruteMergeWindows');
}

// TODO (Nhiệm vụ 6): thêm ít nhất 1 ca biên của riêng bạn cho mergeMaintenanceWindows
// Ví dụ: khoảng độ dài 0 lồng trong khoảng khác + chạm mép: [[4, 4], [2, 6], [6, 8], [3, 5]]
const CUSTOM_MERGE_EDGE_CASES = [
  // Thêm ca biên của bạn vào đây...
];

function topKBySort(itemIds, k) {
  if (k &lt;= 0) return [];
  const freq = new Map();
  for (const id of itemIds) freq.set(id, (freq.get(id) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) =&gt; b[1] - a[1])
    .slice(0, k)
    .map(([id]) =&gt; id);
}

// --- Phần 1: Kiểm thử đối chiếu 200 ca ngẫu nhiên + ca biên tự thêm ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBudgetPair
    const n1 = 2 + (rng() % 30);
    const costs = Array.from({ length: n1 }, () =&gt; (rng() % 41) - 20);
    const budget = (rng() % 41) - 20;
    const fastPair = findBudgetPair(costs, budget);
    const slowPair = bruteBudgetPair(costs, budget);
    if (slowPair === null) {
      assert.equal(fastPair, null);
    } else {
      assert.notEqual(fastPair, null);
      assert.ok(fastPair[0] &gt;= 0 &amp;&amp; fastPair[0] &lt; fastPair[1] &amp;&amp; fastPair[1] &lt; n1);
      assert.equal(costs[fastPair[0]] + costs[fastPair[1]], budget);
    }

    // 2. countTargetWindows
    const n2 = 1 + (rng() % 35);
    const deltas = Array.from({ length: n2 }, () =&gt; (rng() % 11) - 5);
    const target = (rng() % 11) - 5;
    assert.equal(countTargetWindows(deltas, target), bruteCountTargetWindows(deltas, target));

    // 3. hourlyRoomOccupancy
    const hours = 4 + (rng() % 24);
    const q = 1 + (rng() % 25);
    const bookings = [];
    for (let i = 0; i &lt; q; i++) {
      const a = rng() % hours;
      const b = a + 1 + (rng() % (hours - a));
      const seats = 1 + (rng() % 10);
      bookings.push([a, b, seats]);
    }
    assert.deepEqual(hourlyRoomOccupancy(hours, bookings), bruteHourlyOccupancy(hours, bookings));

    // 4. mergeMaintenanceWindows (đối chiếu với trọng tài bruteMergeWindows của bạn)
    const wCount = rng() % 12;
    const windows = Array.from({ length: wCount }, () =&gt; {
      const s = rng() % 25;
      const e = s + (rng() % 8);
      return [s, e];
    });
    assert.deepEqual(mergeMaintenanceWindows(windows), bruteMergeWindows(windows));

    // 5. findUnreturnedTag
    const pairs = 1 + (rng() % 20);
    const unique = (rng() % 100000) - 50000;
    const scanLog = [unique];
    for (let i = 0; i &lt; pairs; i++) {
      const id = (rng() % 100000) - 50000;
      scanLog.push(id, id);
    }
    assert.equal(findUnreturnedTag(scanLog), unique);
  }

  assert.ok(
    CUSTOM_MERGE_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_MERGE_EDGE_CASES'
  );
  for (const tc of CUSTOM_MERGE_EDGE_CASES) {
    assert.deepEqual(mergeMaintenanceWindows(tc), bruteMergeWindows(tc));
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (5 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_MERGE_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Phần 2: Đo thật vét cạn so với tối ưu ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  // 1. Two Sum (worst case: cặp duy nhất nằm ở hai phần tử cuối)
  for (const n of [10_000, 40_000]) {
    const arr = Array.from({ length: n }, (_, i) =&gt; i + 1);
    const target = arr[n - 2] + arr[n - 1];
    const slow = measureMs(() =&gt; bruteBudgetPair(arr, target));
    const fast = measureMs(() =&gt; findBudgetPair(arr, target));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[TwoSum n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | hashMap=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 2. Difference array vs naive range add (n = 20_000 giờ, q = 20_000 lượt đặt)
  {
    const rng = makeRng(99);
    const n = 20_000;
    const q = 20_000;
    const bookings = Array.from({ length: q }, () =&gt; {
      const a = rng() % n;
      const b = a + 1 + (rng() % (n - a));
      return [a, b, 1 + (rng() % 5)];
    });
    const slow = measureMs(() =&gt; bruteHourlyOccupancy(n, bookings));
    const fast = measureMs(() =&gt; hourlyRoomOccupancy(n, bookings));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[DiffArray n=&#36;{n}, q=&#36;{q}] naive=&#36;{slow.ms.toFixed(2)}ms | diff=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  // 3. Top-K: sort O(n log n) vs bucket O(n) ở n = 200_000
  {
    const rng = makeRng(777);
    const n = 200_000;
    const items = Array.from({ length: n }, () =&gt; rng() % 50_000);
    const bySort = measureMs(() =&gt; topKBySort(items, 10));
    const byBucket = measureMs(() =&gt; topKBorrowedItems(items, 10));
    assert.equal(byBucket.out.length, 10);
    assert.equal(bySort.out.length, 10);
    console.log(
      &#96;[TopK n=&#36;{n}, k=10] sort=&#36;{bySort.ms.toFixed(2)}ms | bucket=&#36;{byBucket.ms.toFixed(2)}ms&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();
EOF

cat &gt; lab1.mjs &lt;&lt;'EOF'
// LabFlow — Lab chương 1: Mảng và băm (Khung khởi đầu — điền các phần TODO)
// Chạy kiểm thử: node --test lab1.test.mjs

// ============================================================
// Nhiệm vụ 1 — Hash Map &amp; Set (Bài 1.1)
// ============================================================

/**
 * Tìm hai chỉ số khác nhau [i, j] (i &lt; j) sao cho costs[i] + costs[j] === budget.
 * Trả về null nếu không có cặp nào.
 * Yêu cầu: O(n) thời gian, O(n) bộ nhớ — "tra trước, cất sau".
 *
 * @param {number[]} costs
 * @param {number} budget
 * @returns {[number, number] | null}
 */
export function findBudgetPair(costs, budget) {
  // TODO: dùng Map lưu giá trị -&gt; chỉ số đã thấy; tra phần bù (budget - costs[i]) TRƯỚC khi cất
  throw new Error('TODO: implement findBudgetPair');
}

/**
 * Gom các nhãn thiết bị (chữ thường a-z) là đảo chữ (anagram) của nhau thành từng nhóm.
 * Giữ thứ tự xuất hiện đầu tiên của từng nhóm và từng phần tử trong nhóm.
 * Yêu cầu: dùng Map với khoá chuẩn hoá (tần suất 26 chữ có dấu ngăn '#' hoặc chữ đã sắp).
 *
 * @param {string[]} tags
 * @returns {string[][]}
 */
export function groupSimilarTags(tags) {
  // TODO: dựng khoá chuẩn hoá (nhớ dấu ngăn nếu dùng bộ đếm 26 ô) rồi gom bằng Map
  throw new Error('TODO: implement groupSimilarTags');
}

// ============================================================
// Nhiệm vụ 2 — Tổng tiền tố &amp; Hiệu mảng (Bài 1.2)
// ============================================================

/**
 * Đếm số mảng con liên tiếp (khác rỗng) của deltas có tổng đúng bằng target.
 * deltas có thể chứa số âm, số 0 và số dương.
 * Yêu cầu: O(n) thời gian, O(n) bộ nhớ (tổng tiền tố + Map khởi tạo {0: 1}).
 *
 * @param {number[]} deltas
 * @param {number} target
 * @returns {number}
 */
export function countTargetWindows(deltas, target) {
  // TODO: giữ tổng chạy + Map đếm tiền tố đã thấy (nhớ tiền tố rỗng 0 -&gt; 1)
  throw new Error('TODO: implement countTargetWindows');
}

/**
 * Tính số sinh viên có mặt trong phòng lab ở mỗi khung giờ 0 .. totalHours - 1.
 * Mỗi lượt đặt là [startHour, endHour, seats] theo đoạn nửa mở [startHour, endHour).
 * Yêu cầu: O(totalHours + bookings.length) bằng hiệu mảng (difference array).
 *
 * @param {number} totalHours
 * @param {Array&lt;[number, number, number]&gt;} bookings
 * @returns {number[]}
 */
export function hourlyRoomOccupancy(totalHours, bookings) {
  // TODO: tạo mảng diff cỡ totalHours + 1, cộng ở startHour, trừ ở endHour, rồi cộng dồn 1 lượt
  throw new Error('TODO: implement hourlyRoomOccupancy');
}

// ============================================================
// Nhiệm vụ 3 — Sắp xếp làm công cụ &amp; Top-K (Bài 1.3)
// ============================================================

/**
 * Gộp các khung giờ bảo trì [start, end] (đoạn đóng: chạm mép như [8, 10] và [10, 12] sẽ gộp).
 * Trả về mảng mới đã sắp theo điểm đầu tăng dần.
 * QUAN TRỌNG: không làm thay đổi mảng đầu vào (không mutate windows hay phần tử bên trong).
 *
 * @param {Array&lt;[number, number]&gt;} windows
 * @returns {Array&lt;[number, number]&gt;}
 */
export function mergeMaintenanceWindows(windows) {
  // TODO: sao chép trước khi sort bằng comparator số; quét 1 lượt và dùng Math.max cho điểm cuối
  throw new Error('TODO: implement mergeMaintenanceWindows');
}

/**
 * Trả về k mã thiết bị được mượn nhiều nhất trong nhật ký itemIds.
 * Yêu cầu: O(n) thời gian bằng sắp xếp theo xô (bucket sort theo tần suất).
 *
 * @param {number[]} itemIds
 * @param {number} k
 * @returns {number[]}
 */
export function topKBorrowedItems(itemIds, k) {
  // TODO: đếm tần suất bằng Map, xếp vào mảng xô cỡ itemIds.length + 1, quét từ cao xuống thấp
  throw new Error('TODO: implement topKBorrowedItems');
}

// ============================================================
// Nhiệm vụ 4 — Thao tác bit: XOR, n &amp; (n - 1), Bitmask (Bài 1.4)
// ============================================================

/**
 * Mọi mã thẻ trong scanLog xuất hiện đúng 2 lần (mượn + trả), trừ đúng 1 thẻ chưa trả.
 * Trả về mã thẻ lẻ loi đó (có thể là số nguyên 32-bit âm hoặc dương).
 * Yêu cầu: O(n) thời gian, O(1) bộ nhớ phụ bằng XOR.
 *
 * @param {number[]} scanLog
 * @returns {number}
 */
export function findUnreturnedTag(scanLog) {
  // TODO: XOR dồn tất cả phần tử
  throw new Error('TODO: implement findUnreturnedTag');
}

/**
 * Kiểm tra userMask có bật ĐỦ mọi bit quyền trong requiredMask hay không.
 * Quy ước mặt nạ quyền LabFlow: số nguyên 32-bit có dấu, chỉ dùng các bit 0..30 (mask &gt;= 0).
 * (Nếu cần dùng cả bit 31 không dấu như 2 ** 31, phải ép &gt;&gt;&gt; 0 ở cả hai vế.)
 *
 * @param {number} userMask
 * @param {number} requiredMask
 * @returns {boolean}
 */
export function hasAllPermissions(userMask, requiredMask) {
  // TODO: chú ý độ ưu tiên toán tử giữa &amp; và ===
  throw new Error('TODO: implement hasAllPermissions');
}

/**
 * Đếm số bit 1 trong toàn bộ 32 bit (biểu diễn bù hai 32-bit, kể cả bit 31, vd -1 có 32 bit 1).
 * Yêu cầu: dùng vòng lặp Brian Kernighan n &amp;= n - 1 và xử lý số không dấu bằng &gt;&gt;&gt; 0.
 *
 * @param {number} mask
 * @returns {number}
 */
export function countPermissions(mask) {
  // TODO: ép về 32-bit không dấu (mask &gt;&gt;&gt; 0) rồi lặp n &amp;= n - 1
  throw new Error('TODO: implement countPermissions');
}

/**
 * Kiểm tra mask có biểu diễn ĐÚNG MỘT quyền duy nhất trong các bit 0..30 hay không
 * (luỹ thừa của 2 dương trong int32 có dấu: 1 &lt;&lt; 0 .. 1 &lt;&lt; 30; 0 và số âm như -2147483648 trả false).
 *
 * @param {number} mask
 * @returns {boolean}
 */
export function isSinglePermission(mask) {
  // TODO: nhớ chặn mask &lt;= 0 trước khi kiểm (mask &amp; (mask - 1)) === 0
  throw new Error('TODO: implement isSinglePermission');
}
EOF

cat &gt; lab1.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBudgetPair,
  groupSimilarTags,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
  hasAllPermissions,
  countPermissions,
  isSinglePermission,
} from './lab1.mjs';

test('Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives', () =&gt; {
  assert.deepEqual(findBudgetPair([120, 45, 80, 55, 200], 100), [1, 3]);
  // Kiểm tra luật "tra trước, cất sau": một thiết bị 50 không được tự ghép với chính nó
  assert.equal(findBudgetPair([50, 12, 30], 100), null);
  assert.deepEqual(findBudgetPair([50, 12, 50], 100), [0, 2]);
  // Số âm và không tìm thấy
  assert.deepEqual(findBudgetPair([-3, 10, 7, -1], 4), [0, 2]);
  assert.equal(findBudgetPair([], 10), null);
});

test('Task 1 — groupSimilarTags: anagrams and delimiter collision guard', () =&gt; {
  const groups = groupSimilarTags([
    'relay',
    'sensor',
    'early',
    'snesor',
    'layer',
    'constructor',
  ]);
  assert.deepEqual(groups, [
    ['relay', 'early', 'layer'],
    ['sensor', 'snesor'],
    ['constructor'],
  ]);

  // Bẫy thiếu dấu ngăn '#': [1, 11] và [11, 1] ghép trần đều thành "111"
  const tricky = groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab']);
  assert.equal(tricky.length, 2);
  assert.deepEqual(tricky, [['abbbbbbbbbbb'], ['aaaaaaaaaaab']]);
  assert.deepEqual(groupSimilarTags([]), []);
});

test('Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0', () =&gt; {
  // Các đoạn tổng = 2: [3,-1], [3,-1,2,-2], [2], [2,-2,2], [2] =&gt; 5
  assert.equal(countTargetWindows([3, -1, 2, -2, 2], 2), 5);
  // Toàn số 0, k = 0: n*(n+1)/2 = 10; kiểm tra không đếm đoạn rỗng
  assert.equal(countTargetWindows([0, 0, 0, 0], 0), 10);
  // Ca làm gãy cửa sổ trượt vì có số âm ở giữa
  assert.equal(countTargetWindows([4, -2, 5, -3], 4), 2);
  assert.equal(countTargetWindows([], 0), 0);
});

test('Task 2 — hourlyRoomOccupancy: difference array half-open [start, end)', () =&gt; {
  const bookings = [
    [0, 3, 10],
    [1, 4, 5],
    [3, 6, 8],
    [2, 6, 4],
  ];
  assert.deepEqual(hourlyRoomOccupancy(6, bookings), [10, 15, 19, 17, 12, 12]);
  // Đoạn chạm sát biên cuối totalHours và không có lượt đặt
  assert.deepEqual(hourlyRoomOccupancy(4, [[0, 4, 7]]), [7, 7, 7, 7]);
  assert.deepEqual(hourlyRoomOccupancy(3, []), [0, 0, 0]);
});

test('Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability', () =&gt; {
  const input = [
    [10, 14],
    [2, 6],
    [8, 10],
    [3, 5],
    [18, 20],
  ];
  const snapshot = JSON.stringify(input);
  const merged = mergeMaintenanceWindows(input);
  assert.deepEqual(merged, [
    [2, 6],
    [8, 14],
    [18, 20],
  ]);
  // Đảm bảo không làm biến đổi mảng gốc của nơi gọi
  assert.equal(JSON.stringify(input), snapshot);
  assert.deepEqual(mergeMaintenanceWindows([]), []);
  assert.deepEqual(mergeMaintenanceWindows([[5, 9]]), [[5, 9]]);
});

test('Task 3 — topKBorrowedItems: bucket sort top-k frequencies', () =&gt; {
  const log = [101, 202, 101, 303, 202, 101, 404, 202, 101, 303];
  assert.deepEqual(topKBorrowedItems(log, 2), [101, 202]);
  assert.deepEqual(topKBorrowedItems(log, 3), [101, 202, 303]);
  assert.deepEqual(topKBorrowedItems([7, 7, 7], 1), [7]);
  assert.deepEqual(topKBorrowedItems([1, 2, 3], 0), []);
});

test('Task 4 — findUnreturnedTag: XOR cancellation including negatives', () =&gt; {
  assert.equal(findUnreturnedTag([501, 204, 999, 501, 204]), 999);
  assert.equal(findUnreturnedTag([-105, 88, -105, -2147483648, 88]), -2147483648);
  assert.equal(findUnreturnedTag([42]), 42);
});

test('Task 4 — bitmask permissions: check, Kernighan popcount, power of two', () =&gt; {
  const READ = 1 &lt;&lt; 0;
  const BOOK = 1 &lt;&lt; 1;
  const IOT = 1 &lt;&lt; 3;
  const ADMIN = 1 &lt;&lt; 7;

  const studentMask = READ | BOOK | IOT;
  assert.equal(hasAllPermissions(studentMask, READ | IOT), true);
  assert.equal(hasAllPermissions(studentMask, BOOK | ADMIN), false);

  assert.equal(countPermissions(0), 0);
  assert.equal(countPermissions(studentMask), 3);
  assert.equal(countPermissions(0b10110100), 4);
  // Số âm -1 có đủ 32 bit 1 trong biểu diễn bù hai 32-bit
  assert.equal(countPermissions(-1), 32);

  assert.equal(isSinglePermission(1), true);
  assert.equal(isSinglePermission(ADMIN), true);
  assert.equal(isSinglePermission(READ | BOOK), false);
  assert.equal(isSinglePermission(0), false);
  assert.equal(isSinglePermission(-8), false);
});
EOF</code></pre>


<p><strong>1. Tạo tệp <code>khoi-dau/lab1.mjs</code></strong> (khung mã khởi đầu gồm đủ 10 chữ ký hàm bạn sẽ tự viết ở Nhiệm vụ 1–4):</p>
<pre><code class="language-javascript">// Khung khởi đầu trong khoi-dau/lab1.mjs
export function findBudgetPair(costs, budget) {
  // TODO: dùng Map lưu giá trị -&gt; chỉ số; tra phần bù TRƯỚC khi cất
  throw new Error('TODO: implement findBudgetPair');
}

export function groupSimilarTags(tags) {
  // TODO: dựng khoá chuẩn hoá (26 bộ đếm nối bằng '#') + Map
  throw new Error('TODO: implement groupSimilarTags');
}

export function countTargetWindows(deltas, target) {
  // TODO: tổng chạy + Map khởi tạo [[0, 1]]
  throw new Error('TODO: implement countTargetWindows');
}

export function hourlyRoomOccupancy(totalHours, bookings) {
  // TODO: hiệu mảng cỡ totalHours + 1, rồi cộng dồn 1 lượt
  throw new Error('TODO: implement hourlyRoomOccupancy');
}

export function mergeMaintenanceWindows(windows) {
  // TODO: sao chép đầu vào, sắp bằng comparator số, quét 1 lượt với Math.max
  throw new Error('TODO: implement mergeMaintenanceWindows');
}

export function topKBorrowedItems(itemIds, k) {
  // TODO: đếm bằng Map, xếp vào buckets[tần suất], quét từ n xuống 1
  throw new Error('TODO: implement topKBorrowedItems');
}

export function findUnreturnedTag(scanLog) {
  // TODO: XOR dồn tất cả mã thẻ với bộ nhớ phụ O(1)
  throw new Error('TODO: implement findUnreturnedTag');
}

export function hasAllPermissions(userMask, requiredMask) {
  // TODO: int32 có dấu dùng bit 0..30; cẩn thận độ ưu tiên giữa &amp; và ===
  throw new Error('TODO: implement hasAllPermissions');
}

export function countPermissions(mask) {
  // TODO: ép không dấu bằng &gt;&gt;&gt; 0, rồi vòng lặp Kernighan n &amp;= n - 1
  throw new Error('TODO: implement countPermissions');
}

export function isSinglePermission(mask) {
  // TODO: int32 có dấu dùng bit 0..30; chặn mask &gt; 0 trước khi kiểm (mask &amp; (mask - 1)) === 0
  throw new Error('TODO: implement isSinglePermission');
}</code></pre>
<p><strong>2. Tạo 4 tệp khởi đầu còn lại</strong> trong <code>khoi-dau/</code> bằng cách mở từng khối bên dưới và chép nguyên văn vào đúng tên tệp:</p>
<details><summary>Tệp khởi đầu: <code>khoi-dau/audit-buggy.mjs</code> (Nhiệm vụ 5 — 4 hàm đang lỗi)</summary>
<pre><code class="language-javascript">// LabFlow — Nhiệm vụ 5: Tệp kiểm toán có 4 lỗi thật cần chẩn đoán và sửa
// Chạy kiểm thử: node --test audit.test.mjs

export function countActionHits(actions, target) {
  const counts = {};
  for (const action of actions) {
    counts[action] = (counts[action] || 0) + 1;
  }
  return counts[target] || 0;
}

export function countDivisibleWindows(deltas, k) {
  const seen = new Map();
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    const rem = sum % k;
    count += seen.get(rem) ?? 0;
    seen.set(rem, (seen.get(rem) ?? 0) + 1);
  }
  return count;
}

export function rankLatencies(msList) {
  return msList.sort();
}

// Hàm phụ này ĐÃ ĐÚNG — không cần sửa.
export function ipv4ToInt(ip) {
  return (
    ip
      .split('.')
      .reduce((acc, octet) =&gt; (acc &lt;&lt; 8) | Number(octet), 0) &gt;&gt;&gt; 0
  );
}

export function isIpInSubnet(ipInt, networkInt, prefixBits) {
  const mask = ~0 &lt;&lt; (32 - prefixBits);
  return (ipInt &amp; mask) === networkInt;
}</code></pre>
</details>
<details><summary>Tệp khởi đầu: <code>khoi-dau/lab1.test.mjs</code> (Bộ test Nhiệm vụ 1–4)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findBudgetPair,
  groupSimilarTags,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
  hasAllPermissions,
  countPermissions,
  isSinglePermission,
} from './lab1.mjs';

test('Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives', () =&gt; {
  assert.deepEqual(findBudgetPair([120, 45, 80, 55, 200], 100), [1, 3]);
  // Kiểm tra luật "tra trước, cất sau": một thiết bị 50 không được tự ghép với chính nó
  assert.equal(findBudgetPair([50, 12, 30], 100), null);
  assert.deepEqual(findBudgetPair([50, 12, 50], 100), [0, 2]);
  // Số âm và không tìm thấy
  assert.deepEqual(findBudgetPair([-3, 10, 7, -1], 4), [0, 2]);
  assert.equal(findBudgetPair([], 10), null);
});

test('Task 1 — groupSimilarTags: anagrams and delimiter collision guard', () =&gt; {
  const groups = groupSimilarTags([
    'relay',
    'sensor',
    'early',
    'snesor',
    'layer',
    'constructor',
  ]);
  assert.deepEqual(groups, [
    ['relay', 'early', 'layer'],
    ['sensor', 'snesor'],
    ['constructor'],
  ]);

  // Bẫy thiếu dấu ngăn '#': [1, 11] và [11, 1] ghép trần đều thành "111"
  const tricky = groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab']);
  assert.equal(tricky.length, 2);
  assert.deepEqual(tricky, [['abbbbbbbbbbb'], ['aaaaaaaaaaab']]);
  assert.deepEqual(groupSimilarTags([]), []);
});

test('Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0', () =&gt; {
  // Các đoạn tổng = 2: [3,-1], [3,-1,2,-2], [2], [2,-2,2], [2] =&gt; 5
  assert.equal(countTargetWindows([3, -1, 2, -2, 2], 2), 5);
  // Toàn số 0, k = 0: n*(n+1)/2 = 10; kiểm tra không đếm đoạn rỗng
  assert.equal(countTargetWindows([0, 0, 0, 0], 0), 10);
  // Ca làm gãy cửa sổ trượt vì có số âm ở giữa
  assert.equal(countTargetWindows([4, -2, 5, -3], 4), 2);
  assert.equal(countTargetWindows([], 0), 0);
});

test('Task 2 — hourlyRoomOccupancy: difference array half-open [start, end)', () =&gt; {
  const bookings = [
    [0, 3, 10],
    [1, 4, 5],
    [3, 6, 8],
    [2, 6, 4],
  ];
  assert.deepEqual(hourlyRoomOccupancy(6, bookings), [10, 15, 19, 17, 12, 12]);
  // Đoạn chạm sát biên cuối totalHours và không có lượt đặt
  assert.deepEqual(hourlyRoomOccupancy(4, [[0, 4, 7]]), [7, 7, 7, 7]);
  assert.deepEqual(hourlyRoomOccupancy(3, []), [0, 0, 0]);
});

test('Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability', () =&gt; {
  const input = [
    [10, 14],
    [2, 6],
    [8, 10],
    [3, 5],
    [18, 20],
  ];
  const snapshot = JSON.stringify(input);
  const merged = mergeMaintenanceWindows(input);
  assert.deepEqual(merged, [
    [2, 6],
    [8, 14],
    [18, 20],
  ]);
  // Đảm bảo không làm biến đổi mảng gốc của nơi gọi
  assert.equal(JSON.stringify(input), snapshot);
  assert.deepEqual(mergeMaintenanceWindows([]), []);
  assert.deepEqual(mergeMaintenanceWindows([[5, 9]]), [[5, 9]]);
});

test('Task 3 — topKBorrowedItems: bucket sort top-k frequencies', () =&gt; {
  const log = [101, 202, 101, 303, 202, 101, 404, 202, 101, 303];
  assert.deepEqual(topKBorrowedItems(log, 2), [101, 202]);
  assert.deepEqual(topKBorrowedItems(log, 3), [101, 202, 303]);
  assert.deepEqual(topKBorrowedItems([7, 7, 7], 1), [7]);
  assert.deepEqual(topKBorrowedItems([1, 2, 3], 0), []);
});

test('Task 4 — findUnreturnedTag: XOR cancellation including negatives', () =&gt; {
  assert.equal(findUnreturnedTag([501, 204, 999, 501, 204]), 999);
  assert.equal(findUnreturnedTag([-105, 88, -105, -2147483648, 88]), -2147483648);
  assert.equal(findUnreturnedTag([42]), 42);
});

test('Task 4 — bitmask permissions: check, Kernighan popcount, power of two', () =&gt; {
  const READ = 1 &lt;&lt; 0;
  const BOOK = 1 &lt;&lt; 1;
  const IOT = 1 &lt;&lt; 3;
  const ADMIN = 1 &lt;&lt; 7;

  const studentMask = READ | BOOK | IOT;
  assert.equal(hasAllPermissions(studentMask, READ | IOT), true);
  assert.equal(hasAllPermissions(studentMask, BOOK | ADMIN), false);

  assert.equal(countPermissions(0), 0);
  assert.equal(countPermissions(studentMask), 3);
  assert.equal(countPermissions(0b10110100), 4);
  // Số âm -1 có đủ 32 bit 1 trong biểu diễn bù hai 32-bit
  assert.equal(countPermissions(-1), 32);

  assert.equal(isSinglePermission(1), true);
  assert.equal(isSinglePermission(ADMIN), true);
  assert.equal(isSinglePermission(READ | BOOK), false);
  assert.equal(isSinglePermission(0), false);
  assert.equal(isSinglePermission(-8), false);
});</code></pre>
</details>
<details><summary>Tệp khởi đầu: <code>khoi-dau/audit.test.mjs</code> (Bộ test sự cố Nhiệm vụ 5)</summary>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countActionHits,
  countDivisibleWindows,
  rankLatencies,
  ipv4ToInt,
  isIpInSubnet,
} from './audit-buggy.mjs';

test('Task 5A — countActionHits: safe with Object.prototype keys', () =&gt; {
  const actions = ['login', 'book', 'constructor', 'login', '__proto__', '__proto__'];
  assert.equal(countActionHits(actions, 'login'), 2);
  assert.equal(countActionHits(actions, 'constructor'), 1);
  assert.equal(countActionHits(actions, '__proto__'), 2);
  assert.equal(countActionHits(actions, 'toString'), 0);
});

test('Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo', () =&gt; {
  // [2] và [-1, 2, 9] =&gt; 2 đoạn có tổng chia hết cho 2
  assert.equal(countDivisibleWindows([-1, 2, 9], 2), 2);
  // [5], [5], [5, 5] =&gt; 3 đoạn
  assert.equal(countDivisibleWindows([5, 5], 5), 3);
  // [-3, 3, -6], k = 3 =&gt; mọi đoạn đều chia hết cho 3: 6 đoạn
  assert.equal(countDivisibleWindows([-3, 3, -6], 3), 6);
});

test('Task 5C — rankLatencies: numeric order and does not mutate input', () =&gt; {
  const raw = [120, 9, 45, 1000, 25];
  const snapshot = JSON.stringify(raw);
  const ranked = rankLatencies(raw);
  assert.deepEqual(ranked, [9, 25, 45, 120, 1000]);
  assert.equal(JSON.stringify(raw), snapshot);
});

test('Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0)', () =&gt; {
  const net = ipv4ToInt('203.113.0.0');
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), net, 16), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.114.10.5'), net, 16), false);
  assert.equal(isIpInSubnet(ipv4ToInt('10.0.5.1'), ipv4ToInt('10.0.0.0'), 8), true);
  assert.equal(isIpInSubnet(ipv4ToInt('203.113.10.5'), ipv4ToInt('0.0.0.0'), 0), true);
});</code></pre>
</details>
<details><summary>Tệp khởi đầu: <code>khoi-dau/bench.mjs</code> (Nhiệm vụ 6 — kiểm thử đối chiếu &amp; đo hiệu năng)</summary>
<pre><code class="language-javascript">// Nhiệm vụ 6 — Kiểm thử đối chiếu (differential testing) và đo thật O(n^2) vs O(n)
// Chỉ chạy sau khi cả 4 Task trong lab1.mjs đã xanh: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  findBudgetPair,
  countTargetWindows,
  hourlyRoomOccupancy,
  mergeMaintenanceWindows,
  topKBorrowedItems,
  findUnreturnedTag,
} from './lab1.mjs';

// Bộ sinh số giả ngẫu nhiên Park-Miller cố định để tái lập được kết quả
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s &lt;= 0) s += 2147483646;
  return () =&gt; {
    s = (s * 48271) % 2147483647;
    return s;
  };
}

// --- Các bản vét cạn làm "trọng tài" ---
function bruteBudgetPair(costs, budget) {
  for (let i = 0; i &lt; costs.length; i++) {
    for (let j = i + 1; j &lt; costs.length; j++) {
      if (costs[i] + costs[j] === budget) return [i, j];
    }
  }
  return null;
}

function bruteCountTargetWindows(deltas, target) {
  let count = 0;
  for (let i = 0; i &lt; deltas.length; i++) {
    let sum = 0;
    for (let j = i; j &lt; deltas.length; j++) {
      sum += deltas[j];
      if (sum === target) count++;
    }
  }
  return count;
}

function bruteHourlyOccupancy(totalHours, bookings) {
  const res = new Array(totalHours).fill(0);
  for (const [start, end, seats] of bookings) {
    for (let h = start; h &lt; end; h++) res[h] += seats;
  }
  return res;
}

// TODO (Nhiệm vụ 6): tự viết trọng tài vét cạn cho mergeMaintenanceWindows
// Sao chép mảng, lặp gộp bất kỳ cặp (i, j) nào giao hoặc chạm nhau
// (Math.max(s1, s2) &lt;= Math.min(e1, e2)) tới khi không đổi nữa, rồi sắp tăng dần.
function bruteMergeWindows(windows) {
  throw new Error('TODO: implement bruteMergeWindows');
}

// TODO (Nhiệm vụ 6): thêm ít nhất 1 ca biên của riêng bạn cho mergeMaintenanceWindows
// Ví dụ: [[4, 4], [2, 6], [6, 8], [3, 5]]
const CUSTOM_MERGE_EDGE_CASES = [
  // Thêm ca biên của bạn vào đây...
];

function topKBySort(itemIds, k) {
  if (k &lt;= 0) return [];
  const freq = new Map();
  for (const id of itemIds) freq.set(id, (freq.get(id) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) =&gt; b[1] - a[1])
    .slice(0, k)
    .map(([id]) =&gt; id);
}

// --- Phần 1: Kiểm thử đối chiếu 200 ca ngẫu nhiên + ca biên tự thêm ---
function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. findBudgetPair
    const n1 = 2 + (rng() % 30);
    const costs = Array.from({ length: n1 }, () =&gt; (rng() % 41) - 20);
    const budget = (rng() % 41) - 20;
    const fastPair = findBudgetPair(costs, budget);
    const slowPair = bruteBudgetPair(costs, budget);
    if (slowPair === null) {
      assert.equal(fastPair, null);
    } else {
      assert.notEqual(fastPair, null);
      assert.ok(fastPair[0] &gt;= 0 &amp;&amp; fastPair[0] &lt; fastPair[1] &amp;&amp; fastPair[1] &lt; n1);
      assert.equal(costs[fastPair[0]] + costs[fastPair[1]], budget);
    }

    // 2. countTargetWindows
    const n2 = 1 + (rng() % 35);
    const deltas = Array.from({ length: n2 }, () =&gt; (rng() % 11) - 5);
    const target = (rng() % 11) - 5;
    assert.equal(countTargetWindows(deltas, target), bruteCountTargetWindows(deltas, target));

    // 3. hourlyRoomOccupancy
    const hours = 4 + (rng() % 24);
    const q = 1 + (rng() % 25);
    const bookings = [];
    for (let i = 0; i &lt; q; i++) {
      const a = rng() % hours;
      const b = a + 1 + (rng() % (hours - a));
      const seats = 1 + (rng() % 10);
      bookings.push([a, b, seats]);
    }
    assert.deepEqual(hourlyRoomOccupancy(hours, bookings), bruteHourlyOccupancy(hours, bookings));

    // 4. mergeMaintenanceWindows (đối chiếu với trọng tài bruteMergeWindows của bạn)
    const wCount = rng() % 12;
    const windows = Array.from({ length: wCount }, () =&gt; {
      const s = rng() % 25;
      const e = s + (rng() % 8);
      return [s, e];
    });
    assert.deepEqual(mergeMaintenanceWindows(windows), bruteMergeWindows(windows));

    // 5. findUnreturnedTag
    const pairs = 1 + (rng() % 20);
    const unique = (rng() % 100000) - 50000;
    const scanLog = [unique];
    for (let i = 0; i &lt; pairs; i++) {
      const id = (rng() % 100000) - 50000;
      scanLog.push(id, id);
    }
    assert.equal(findUnreturnedTag(scanLog), unique);
  }

  assert.ok(
    CUSTOM_MERGE_EDGE_CASES.length &gt;= 1,
    'TODO: add at least 1 custom edge case to CUSTOM_MERGE_EDGE_CASES'
  );
  for (const tc of CUSTOM_MERGE_EDGE_CASES) {
    assert.deepEqual(mergeMaintenanceWindows(tc), bruteMergeWindows(tc));
  }

  console.log(&#96;DIFF-TEST: &#36;{TRIALS}/&#36;{TRIALS} PASS (5 functions verified against brute-force)&#96;);
  console.log(&#96;CUSTOM-EDGE: &#36;{CUSTOM_MERGE_EDGE_CASES.length} case(s) PASS&#96;);
}

function measureMs(fn) {
  const t0 = performance.now();
  const out = fn();
  const ms = performance.now() - t0;
  return { ms, out };
}

// --- Phần 2: Đo thật vét cạn so với tối ưu ---
function runBenchmarks() {
  console.log('&#92;nBENCHMARK (Node ' + process.version + ', ' + process.platform + ' ' + process.arch + '):');

  for (const n of [10_000, 40_000]) {
    const arr = Array.from({ length: n }, (_, i) =&gt; i + 1);
    const target = arr[n - 2] + arr[n - 1];
    const slow = measureMs(() =&gt; bruteBudgetPair(arr, target));
    const fast = measureMs(() =&gt; findBudgetPair(arr, target));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[TwoSum n=&#36;{n}] brute=&#36;{slow.ms.toFixed(2)}ms | hashMap=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  {
    const rng = makeRng(99);
    const n = 20_000;
    const q = 20_000;
    const bookings = Array.from({ length: q }, () =&gt; {
      const a = rng() % n;
      const b = a + 1 + (rng() % (n - a));
      return [a, b, 1 + (rng() % 5)];
    });
    const slow = measureMs(() =&gt; bruteHourlyOccupancy(n, bookings));
    const fast = measureMs(() =&gt; hourlyRoomOccupancy(n, bookings));
    assert.deepEqual(fast.out, slow.out);
    const ratio = (slow.ms / Math.max(fast.ms, 0.001)).toFixed(1);
    console.log(
      &#96;[DiffArray n=&#36;{n}, q=&#36;{q}] naive=&#36;{slow.ms.toFixed(2)}ms | diff=&#36;{fast.ms.toFixed(2)}ms | speedup=&#36;{ratio}x&#96;
    );
  }

  {
    const rng = makeRng(777);
    const n = 200_000;
    const items = Array.from({ length: n }, () =&gt; rng() % 50_000);
    const bySort = measureMs(() =&gt; topKBySort(items, 10));
    const byBucket = measureMs(() =&gt; topKBorrowedItems(items, 10));
    assert.equal(byBucket.out.length, 10);
    assert.equal(bySort.out.length, 10);
    console.log(
      &#96;[TopK n=&#36;{n}, k=10] sort=&#36;{bySort.ms.toFixed(2)}ms | bucket=&#36;{byBucket.ms.toFixed(2)}ms&#96;
    );
  }
}

runDifferentialTests();
runBenchmarks();</code></pre>
</details>
<p><strong>3. Chạy thử kiểm tra môi trường:</strong> đứng bên trong <code>khoi-dau/</code>, chạy bộ test khởi đầu một lần để chắc chắn mọi tệp đã nối đúng (lúc mới tạo, cả 8 test trong <code>lab1.test.mjs</code> sẽ đỏ với thông báo <code>TODO</code>):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab1.test.mjs</code></pre>
<div class="out">✖ Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives (0.475333ms)
✖ Task 1 — groupSimilarTags: anagrams and delimiter collision guard (0.07075ms)
✖ Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0 (0.590375ms)
✖ Task 2 — hourlyRoomOccupancy: difference array half-open [start, end) (0.13575ms)
✖ Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability (0.113708ms)
✖ Task 3 — topKBorrowedItems: bucket sort top-k frequencies (0.0985ms)
✖ Task 4 — findUnreturnedTag: XOR cancellation including negatives (0.058375ms)
✖ Task 4 — bitmask permissions: check, Kernighan popcount, power of two (0.059583ms)
ℹ tests 8
ℹ suites 0
ℹ pass 0
ℹ fail 8
…
  Error: TODO: implement findBudgetPair</div>
<p><em>Lưu ý về cột thời gian:</em> các số mili-giây như <code>(0.475333ms)</code> phụ thuộc tải CPU nên giá trị trên máy bạn sẽ khác. Luôn kiểm tra số <code>pass</code> và <code>fail</code>, không dựa vào con số mili-giây để đánh giá đạt/chưa đạt.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">NV 1–4 trong lab1.mjs</span><span class="lz-d">Hoàn thành từng cặp hàm theo mỗi bài của chương và chạy lọc test để thấy từng phần chuyển xanh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">NV 5 trong audit-buggy.mjs</span><span class="lz-d">Chạy bộ test kiểm toán đang đỏ, đọc 4 triệu chứng thật rồi vá đúng từng lỗi gốc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">NV 6 trong bench.mjs</span><span class="lz-d">Chạy 200 ca đối chiếu ngẫu nhiên với trọng tài vét cạn và đọc tỉ lệ tốc độ đo thật.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Ghép cặp ngân sách thiết bị và gom nhãn đảo chữ bằng Map (Bài 1.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Bài 1.1</a>, bạn học hai nước đi nền tảng của hash map: thay vòng lặp lồng đi tìm bằng một lần tra O(1) theo luật "tra trước, cất sau", và gom nhóm bằng khoá chuẩn hoá (canonical key) không bị va chạm.</p>
<p><strong>Việc phải làm trong <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>findBudgetPair(costs, budget)</code>: trả về <code>[i, j]</code> (<code>i &lt; j</code>) sao cho <code>costs[i] + costs[j] === budget</code>, hoặc <code>null</code> nếu không có. Một bộ kit không bao giờ được tự ghép với chính nó (ví dụ <code>[50, 12, 30]</code> với ngân sách <code>100</code> phải trả <code>null</code>, còn <code>[50, 12, 50]</code> trả <code>[0, 2]</code>).</li>
  <li>Viết <code>groupSimilarTags(tags)</code>: gom các nhãn thiết bị (chữ thường <code>a–z</code>) là đảo chữ (anagram) của nhau thành từng nhóm, giữ đúng thứ tự xuất hiện đầu tiên. Dùng mảng đếm 26 ô nối bằng dấu ngăn <code>'#'</code> — tuyệt đối không nối trần không có dấu ngăn, nếu không <code>'abbbbbbbbbbb'</code> (<code>[1, 11]</code>) và <code>'aaaaaaaaaaab'</code> (<code>[11, 1]</code>) đều ra chuỗi <code>"111…"</code> và bị gom nhầm.</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>findBudgetPair([120, 45, 80, 55, 200], 100)</code> → <code>[1, 3]</code>; <code>findBudgetPair([50, 12, 30], 100)</code> → <code>null</code> (chống tự ghép).</li>
  <li><code>groupSimilarTags(['relay', 'sensor', 'early', 'snesor', 'layer'])</code> → <code>[['relay', 'early', 'layer'], ['sensor', 'snesor']]</code>; <code>groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab'])</code> → <code>[['abbbbbbbbbbb'], ['aaaaaaaaaaab']]</code>.</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 1:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 1" lab1.test.mjs</code></pre>
<div class="out">✔ Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives (0.83175ms)
✔ Task 1 — groupSimilarTags: anagrams and delimiter collision guard (0.586542ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.053958</div>
<p><strong>Đạt khi:</strong> Cả 2 ví dụ tự kiểm tay ở trên khớp kết quả và cả 2 test của Task 1 đều xanh (<code>pass 2</code>, <code>fail 0</code>), vượt qua cả ca chống tự ghép lẫn ca bẫy dấu ngăn <code>'abbbbbbbbbbb'</code> / <code>'aaaaaaaaaaab'</code> (số mili-giây trên máy bạn sẽ khác).</p>

<h4>Nhiệm vụ 2 — Đếm khung biến động đạt mục tiêu và số người trong phòng lab theo giờ (Bài 1.2)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">Bài 1.2</a> chỉ ra cách tổng tiền tố biến bài toán đếm mảng con thành phép tra O(1) — chạy đúng cả khi có số âm, nơi <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">cửa sổ trượt (sẽ học kỹ ở Chương 2)</a> bị gãy — và cách lật ngược thành hiệu mảng (difference array) để xử lý hàng chục nghìn lượt đặt phòng trong O(n + q).</p>
<p><strong>Việc phải làm trong <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>countTargetWindows(deltas, target)</code>: đếm số mảng con liên tiếp khác rỗng có tổng bằng <code>target</code> (mảng có cả số âm và số 0). Giữ tổng chạy <code>sum</code> và một <code>Map</code> đếm số lần gặp từng tiền tố, khởi tạo sẵn <code>new Map([[0, 1]])</code> cho tiền tố rỗng. Nhớ cộng <code>seen.get(sum - target)</code> <em>trước</em> khi cập nhật <code>sum</code> vào map để <code>target = 0</code> không đếm nhầm đoạn rỗng.</li>
  <li>Viết <code>hourlyRoomOccupancy(totalHours, bookings)</code>: mỗi lượt đặt là <code>[startHour, endHour, seats]</code> theo đoạn nửa mở <code>[startHour, endHour)</code>. Tạo <code>new Int32Array(totalHours + 1)</code>, cộng <code>seats</code> vào <code>diff[startHour]</code>, trừ <code>seats</code> ở <code>diff[endHour]</code>, rồi cộng dồn một lượt cho các giờ <code>0 .. totalHours - 1</code>.</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>countTargetWindows([3, -1, 2, -2, 2], 2)</code> → <code>5</code> (5 đoạn là <code>[3, -1]</code>, <code>[3, -1, 2, -2]</code>, <code>[2]</code>, <code>[2, -2, 2]</code> và <code>[2]</code> ở cuối); <code>countTargetWindows([0, 0, 0, 0], 0)</code> → <code>10</code>.</li>
  <li><code>hourlyRoomOccupancy(6, [[0, 3, 10], [1, 4, 5], [3, 6, 8], [2, 6, 4]])</code> → <code>[10, 15, 19, 17, 12, 12]</code>.</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 2:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 2" lab1.test.mjs</code></pre>
<div class="out">✔ Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0 (0.540292ms)
✔ Task 2 — hourlyRoomOccupancy: difference array half-open [start, end) (0.924834ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.889208</div>
<p><strong>Đạt khi:</strong> Cả 2 ví dụ tự kiểm tay ở trên khớp kết quả và cả 2 test của Task 2 đều xanh (<code>pass 2</code>, <code>fail 0</code>), chạy đúng với mảng có số âm, mảng toàn số 0 và lượt đặt chạm sát biên cuối <code>totalHours</code>.</p>

<h4>Nhiệm vụ 3 — Gộp khung giờ bảo trì và tìm Top-K thiết bị mượn nhiều nhất (Bài 1.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Bài 1.3</a> cho thấy sắp xếp đặt những thứ liên quan đứng cạnh nhau để biến bài rối thành một lượt quét — với điều kiện viết đúng comparator số và không làm biến đổi mảng của nơi gọi. Còn với top-k, tần suất nằm trong đoạn <code>1..n</code> nên có thể dùng xô (bucket sort) đạt O(n) (sang Chương 6 bạn sẽ so thêm với <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">heap O(n log k)</a> và học trọn <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">họ bài toán khoảng</a>).</p>
<p><strong>Việc phải làm trong <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>mergeMaintenanceWindows(windows)</code>: sao chép cả mảng ngoài lẫn từng cặp <code>[start, end]</code> trước khi sắp bằng <code>(a, b) =&gt; a[0] - b[0] || a[1] - b[1]</code>. Quét một lượt: nếu <code>start &lt;= last[1]</code> thì nới <code>last[1] = Math.max(last[1], end)</code> (không gán đè trực tiếp, nếu không khoảng con <code>[3, 5]</code> nằm trong <code>[2, 6]</code> sẽ làm khoảng bị co lại); ngược lại mở một khoảng mới.</li>
  <li>Viết <code>topKBorrowedItems(itemIds, k)</code>: trả <code>[]</code> nếu <code>k &lt;= 0</code> hoặc mảng rỗng. Đếm tần suất bằng <code>Map</code>, tạo mảng <code>itemIds.length + 1</code> xô, xếp từng <code>id</code> vào <code>buckets[count]</code>, rồi quét ngược từ xô lớn nhất xuống cho tới khi gom đủ <code>k</code> phần tử.</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>mergeMaintenanceWindows([[10, 14], [2, 6], [8, 10], [3, 5], [18, 20]])</code> → <code>[[2, 6], [8, 14], [18, 20]]</code> (đồng thời mảng đầu vào gốc không bị thay đổi).</li>
  <li><code>topKBorrowedItems([101, 202, 101, 303, 202, 101, 404, 202, 101, 303], 2)</code> → <code>[101, 202]</code> (tần suất: <code>101</code>→4, <code>202</code>→3, <code>303</code>→2, <code>404</code>→1).</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 3:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 3" lab1.test.mjs</code></pre>
<div class="out">✔ Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability (1.241833ms)
✔ Task 3 — topKBorrowedItems: bucket sort top-k frequencies (0.191459ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.664375</div>
<p><strong>Đạt khi:</strong> Cả 2 ví dụ tự kiểm tay ở trên khớp kết quả, cả 2 test của Task 3 đều xanh (<code>pass 2</code>, <code>fail 0</code>) và mảng đầu vào <code>windows</code> của nơi gọi vẫn giữ nguyên sau khi gọi hàm.</p>

<h4>Nhiệm vụ 4 — Tìm thẻ RFID chưa trả và kiểm soát quyền phòng lab bằng bitmask (Bài 1.4)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">Bài 1.4</a> trang bị 3 công cụ gọn mà sắc cho cả phỏng vấn lẫn code backend phân quyền/mạng: XOR triệt tiêu với bộ nhớ O(1), kiểm tra quyền bằng mặt nạ bit (bitmask), và mẹo <code>n &amp; (n - 1)</code> của Brian Kernighan.</p>
<div class="callout warn"><p><strong>Quy ước dấu của mặt nạ bit:</strong> trong LabFlow, <code>hasAllPermissions</code> và <code>isSinglePermission</code> hiểu mặt nạ quyền là <strong>số nguyên 32-bit có dấu, chỉ dùng các bit 0–30</strong> (<code>1 &lt;&lt; 0</code> đến <code>1 &lt;&lt; 30</code>, tức số int32 không âm; <code>0</code> và các số âm như <code>-8</code> hay <code>-2147483648</code> đều trả <code>false</code> ở <code>isSinglePermission</code>). Nếu sau này bạn cần dùng bit 31 làm cờ không dấu (như <code>2 ** 31</code>), phải ép <code>&gt;&gt;&gt; 0</code> ở cả hai vế trước khi so sánh: <code>((userMask &amp; requiredMask) &gt;&gt;&gt; 0) === (requiredMask &gt;&gt;&gt; 0)</code>. Riêng <code>countPermissions(mask)</code> đếm đủ <strong>cả 32 bit</strong> của biểu diễn bù hai (nên <code>countPermissions(-1) === 32</code>).</p></div>
<p><strong>Việc phải làm trong <code>lab1.mjs</code>:</strong></p>
<ol>
  <li>Viết <code>findUnreturnedTag(scanLog)</code>: XOR lần lượt mọi mã thẻ vào biến dồn bắt đầu từ <code>0</code>. Vì <code>x ^ x === 0</code>, <code>x ^ 0 === x</code> và XOR có tính giao hoán, kết hợp nên mọi cặp mượn–trả tự triệt tiêu — chạy đúng cả với số nguyên 32-bit âm.</li>
  <li>Viết <code>hasAllPermissions(userMask, requiredMask)</code>: kiểm tra <code>(userMask &amp; requiredMask) === requiredMask</code> (bắt buộc có ngoặc tròn vì <code>===</code> ưu tiên cao hơn <code>&amp;</code>; áp dụng quy ước bit 0–30 ở trên).</li>
  <li>Viết <code>countPermissions(mask)</code>: ép về số 32-bit không dấu bằng <code>let n = mask &gt;&gt;&gt; 0</code>, rồi lặp <code>n = (n &amp; (n - 1)) &gt;&gt;&gt; 0</code> và tăng biến đếm tới khi <code>n === 0</code>. Cách này xử lý sạch cả <code>-1</code> (đủ 32 bit 1) trong đúng 32 vòng.</li>
  <li>Viết <code>isSinglePermission(mask)</code>: chỉ trả <code>true</code> khi <code>mask &gt; 0 &amp;&amp; (mask &amp; (mask - 1)) === 0</code> (đúng một bit duy nhất trong các bit 0–30).</li>
</ol>
<p><strong>Ví dụ tự kiểm bằng tay trước khi chạy test:</strong></p>
<ul>
  <li><code>findUnreturnedTag([501, 204, 999, 501, 204])</code> → <code>999</code>; <code>findUnreturnedTag([-105, 88, -105, -2147483648, 88])</code> → <code>-2147483648</code>.</li>
  <li>Với <code>READ = 1 &lt;&lt; 0</code>, <code>BOOK = 1 &lt;&lt; 1</code>, <code>IOT = 1 &lt;&lt; 3</code>, <code>ADMIN = 1 &lt;&lt; 7</code> và <code>studentMask = READ | BOOK | IOT</code> (<code>11</code>): <code>hasAllPermissions(studentMask, READ | IOT)</code> → <code>true</code>, <code>hasAllPermissions(studentMask, BOOK | ADMIN)</code> → <code>false</code>, <code>countPermissions(studentMask)</code> → <code>3</code>, <code>countPermissions(-1)</code> → <code>32</code>, <code>isSinglePermission(ADMIN)</code> → <code>true</code>, <code>isSinglePermission(0)</code> → <code>false</code>.</li>
</ul>
<p>Chạy riêng kiểm thử của Nhiệm vụ 4:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="Task 4" lab1.test.mjs</code></pre>
<div class="out">✔ Task 4 — findUnreturnedTag: XOR cancellation including negatives (0.530542ms)
✔ Task 4 — bitmask permissions: check, Kernighan popcount, power of two (0.120333ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.766292</div>
<p><strong>Đạt khi:</strong> Mọi ví dụ tự kiểm tay ở trên khớp kết quả và cả 2 test của Task 4 đều xanh (<code>pass 2</code>, <code>fail 0</code>), bao gồm <code>countPermissions(-1) === 32</code> và <code>isSinglePermission(0) === false</code>.</p>

<h4>Nhiệm vụ 5 — Bắt lỗi sự cố thật: chẩn đoán và sửa 4 lỗi trong <code>audit-buggy.mjs</code> (Bài 1.1–1.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm, phần lớn thời gian của bạn là đọc triệu chứng lỗi rồi vá mã có sẵn chứ không phải viết từ trang trắng. Một bạn trong nhóm vừa đẩy <code>audit-buggy.mjs</code> lên job kiểm toán hằng đêm của LabFlow và 4 cảnh báo đồng loạt nổ trên staging — mỗi lỗi là một cái bẫy thật của Chương 1 (bao gồm một sự cố IPv4 CIDR thật từ <code>src/utils/cidr.ts</code> của chính cuongthai.com).</p>
<p>Trước hết, chạy bộ test kiểm toán đang lỗi và đọc kỹ cả 4 triệu chứng:</p>
<pre><code class="language-bash">node --test --test-reporter=spec audit.test.mjs</code></pre>
<div class="out">✖ Task 5A — countActionHits: safe with Object.prototype keys (0.991875ms)
✖ Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo (0.133542ms)
✖ Task 5C — rankLatencies: numeric order and does not mutate input (1.031666ms)
✖ Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0) (0.143041ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
…
  + 'function Object() { [native code] }1'
  - 1
…
  0 !== 2
…
    actual: [ 1000, 120, 25, 45, 9 ],
    expected: [ 9, 25, 45, 120, 1000 ],
…
  false !== true</div>
<p><strong>4 triệu chứng cần tự chẩn đoán trong <code>audit-buggy.mjs</code>:</strong> hãy đọc kỹ output đỏ ở trên, đối chiếu với mã trong <code>audit-buggy.mjs</code>, tự đoán nguyên nhân gốc rồi sửa và chạy lại <code>audit.test.mjs</code> (nếu kẹt quá 5 phút thì mở từng tầng Gợi ý 1 → 3 bên dưới):</p>
<ol>
  <li><strong>Sự cố 5A (<code>countActionHits</code>, Bài 1.1):</strong> đếm thao tác <code>'constructor'</code> lại trả về chuỗi <code>'function Object() { [native code] }1'</code> thay vì số <code>1</code>, còn <code>'toString'</code> và <code>'__proto__'</code> cũng hành xử bất thường.</li>
  <li><strong>Sự cố 5B (<code>countDivisibleWindows</code>, Bài 1.2):</strong> trả <code>0</code> thay vì <code>2</code> với mảng <code>[-1, 2, 9]</code>, <code>k = 2</code>, đồng thời đếm thiếu các đoạn hợp lệ bắt đầu từ chỉ số <code>0</code>.</li>
  <li><strong>Sự cố 5C (<code>rankLatencies</code>, Bài 1.3):</strong> sắp <code>[120, 9, 45, 1000, 25]</code> thành <code>[1000, 120, 25, 45, 9]</code> và còn làm xáo trộn luôn mảng gốc của nơi gọi.</li>
  <li><strong>Sự cố 5D (<code>isIpInSubnet</code>, Bài 1.4):</strong> trả <code>false</code> cho IP <code>203.113.10.5</code> thuộc dải <code>203.113.0.0/16</code>, và cũng sai luôn với dải bao trùm <code>0.0.0.0/0</code>.</li>
</ol>
<p>Chạy lại <code>audit.test.mjs</code> sau khi vá đủ 4 lỗi:</p>
<pre><code class="language-bash">node --test --test-reporter=spec audit.test.mjs</code></pre>
<div class="out">✔ Task 5A — countActionHits: safe with Object.prototype keys (0.4485ms)
✔ Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo (0.092833ms)
✔ Task 5C — rankLatencies: numeric order and does not mutate input (0.403875ms)
✔ Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0) (0.555125ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.56725</div>
<p><strong>Đạt khi:</strong> Cả 4 test trong <code>audit.test.mjs</code> đều xanh (<code>pass 4</code>, <code>fail 0</code>) và bạn gọi tên được chính xác nguyên nhân gốc của từng lỗi gắn với bài học Chương 1.</p>

<h4>Nhiệm vụ 6 — Tự viết trọng tài vét cạn, chạy kiểm thử đối chiếu và phân tích số đo (Bài 0.1, 0.2, 1.1–1.5)</h4>
<p><strong>Vì sao làm bước này:</strong> Unit test chỉ kiểm tra những ca biên bạn nghĩ ra. Ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">Bài 0.2</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-4-luyen">Bài 1.5</a>, bạn đã học <strong>kiểm thử đối chiếu (differential testing)</strong> — tự viết một bản vét cạn chậm-nhưng-hiển-nhiên-đúng làm "trọng tài" cho hàng trăm ca ngẫu nhiên — còn ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Bài 0.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3</a>, bạn thấy vì sao phải đo thật thay vì đoán hằng số ẩn sau Big-O.</p>
<div class="callout warn"><p><strong>Điều kiện trước khi chạy <code>bench.mjs</code>:</strong> chỉ chạy Nhiệm vụ 6 <strong>khi cả 4 Nhiệm vụ đầu đã xanh hết</strong> (<code>lab1.test.mjs</code> báo <code>pass 8</code>, <code>fail 0</code>). Vì <code>bench.mjs</code> gọi trực tiếp các hàm từ <code>lab1.mjs</code>, nếu còn bất kỳ hàm nào đang để khung <code>TODO</code> thì lệnh sẽ dừng ngay với lỗi <code>Error: TODO: implement &lt;tênHàm&gt;</code> (ví dụ <code>Error: TODO: implement findBudgetPair</code>). Khi thấy dòng này, hãy nhìn tên hàm ngay sau chữ <code>implement</code> rồi quay lại hoàn thiện trong <code>lab1.mjs</code>.</p></div>
<p><strong>Bước 6A — Luyện kiểm thử đối chiếu ngay trong <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Tự viết hàm trọng tài vét cạn <code>bruteMergeWindows(windows)</code> trong <code>bench.mjs</code> (ý tưởng O(n³) dễ đúng): sao chép mảng khoảng, lặp cho tới khi không còn cặp nào giao hoặc chạm mép (<code>Math.max(s1, s2) &lt;= Math.min(e1, e2)</code>), cứ thấy cặp giao/chạm thì gộp thành một khoảng rồi xoá phần tử thứ hai, cuối cùng sắp tăng dần theo điểm đầu. Hàm này đã được nối sẵn vào vòng lặp 200 ca ngẫu nhiên để đối chiếu với <code>mergeMaintenanceWindows</code> của bạn.</li>
  <li>Thêm ít nhất <strong>1 ca biên mới do bạn nghĩ ra</strong> vào mảng <code>CUSTOM_MERGE_EDGE_CASES</code> trong <code>bench.mjs</code> — ví dụ vừa có khoảng độ dài 0, khoảng lồng nhau và chạm mép như <code>[[4, 4], [2, 6], [6, 8], [3, 5]]</code> (mong đợi <code>[[2, 8]]</code>), hoặc khoảng cầu nối như <code>[[1, 2], [3, 4], [2, 3]]</code> (mong đợi <code>[[1, 4]]</code>).</li>
</ol>
<p><strong>Bước 6B — Chạy kịch bản kiểm chứng và đo tốc độ:</strong></p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<div class="out">DIFF-TEST: 200/200 PASS (5 functions verified against brute-force)
CUSTOM-EDGE: 2 case(s) PASS

BENCHMARK (Node v26.8.1, darwin arm64):
[TwoSum n=10000] brute=76.57ms | hashMap=0.99ms | speedup=77.3x
[TwoSum n=40000] brute=1230.29ms | hashMap=3.65ms | speedup=337.1x
[DiffArray n=20000, q=20000] naive=97.37ms | diff=1.42ms | speedup=68.7x
[TopK n=200000, k=10] sort=20.02ms | bucket=34.94ms</div>
<p><em>Lưu ý về số đo:</em> các con số trên được đo trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ ra số mili-giây khác. Hãy đọc <strong>tỉ lệ tăng của chính máy bạn</strong>, không so khớp từng chữ số tuyệt đối:</p>
<ul>
  <li><strong>Đường cong TwoSum:</strong> khi <code>n</code> tăng 4 lần (10.000 → 40.000), bản vét cạn nhảy gấp ~16,1 lần (<code>76,57 → 1230,29 ms</code> — khớp đúng bậc hai 4² = 16), còn Hash Map tăng ~3,7 lần (<code>0,99 → 3,65 ms</code> — tuyến tính O(n)), tạo ra mức nhanh hơn <strong>337,1 lần</strong> trên máy soạn.</li>
  <li><strong>Đường cong Hiệu mảng:</strong> 20.000 lượt cập nhật đoạn trên 20.000 ô giảm từ <code>97,37 ms</code> xuống <code>1,42 ms</code> (<strong>nhanh hơn 68,7 lần</strong> trên máy soạn).</li>
  <li><strong>Thực tế của Top-K (đọc số đo trên chính máy bạn):</strong> trên máy soạn, <code>sort=20.02ms</code> nhỉnh hơn nhẹ so với <code>bucket=34.94ms</code>, còn trên máy khác hoặc tải CPU khác thì <code>bucket</code> hoàn toàn có thể thắng lại vài mili-giây. Điều đáng chú ý là hai bên <strong>rất sát nhau</strong> dù Big-O là O(n log n) và O(n): cả hai cùng tốn một lượt đếm tần suất O(n) bằng <code>Map</code>, và sau đó bản xô phải cấp phát <code>n + 1</code> (200.001) mảng con trong khi bản sắp xếp chỉ sắp khoảng <code>m ≈ 49.000</code> khoá khác nhau. Đúng bài học của Bài 1.3: Big-O cho biết hình dạng đường cong, nhưng giữa hai đường cong sát nhau, <strong>hãy luôn đo thật trên tải thực tế trước khi làm code phức tạp thêm</strong>.</li>
</ul>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> in ra <code>DIFF-TEST: 200/200 PASS (5 functions verified against brute-force)</code> kèm <code>CUSTOM-EDGE: … PASS</code> (có ít nhất 1 ca biên mới do bạn thêm) và thoát với mã 0; bản Hash Map và Hiệu mảng nhanh hơn rõ rệt so với vét cạn; và bạn đọc được chính số đo của mình để so sánh <code>sort</code> với <code>bucket</code>, giải thích vì sao hai bên sát nhau (cùng tốn một lượt đếm <code>Map</code>, còn xô phải cấp phát <code>n + 1</code> mảng).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cất trước rồi mới tra trong <code>findBudgetPair</code> hoặc <code>countTargetWindows</code>.</strong> Nếu bạn ghi <code>costs[i]</code> vào <code>seen</code> trước khi tra <code>budget - costs[i]</code>, thì đầu vào <code>[50, 12, 30]</code> với <code>budget = 100</code> sẽ tự ghép chỉ số <code>0</code> với chính nó và trả về <code>[0, 0]</code>. Tương tự, trong <code>countTargetWindows([0, 0, 0, 0], 0)</code>, nếu tăng bộ đếm <code>seen</code> trước khi cộng <code>seen.get(sum - target)</code> thì mỗi bước sẽ tự đếm thêm một đoạn rỗng, đẩy đáp án từ <code>10</code> thành <code>14</code>. Quy tắc vàng: <em>luôn tra trước, cập nhật sau</em>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — độ ưu tiên toán tử và phép dịch có dấu 32-bit trong JavaScript.</strong> Hai cái bẫy kinh điển của thao tác bit rất dễ dính ngay ở Nhiệm vụ 4: thứ nhất, <code>===</code> ưu tiên cao hơn <code>&amp;</code> nên viết thiếu ngoặc <code>userMask &amp; requiredMask === requiredMask</code> sẽ bị hiểu thành <code>userMask &amp; (requiredMask === requiredMask)</code> — luôn phải bọc ngoặc <code>(userMask &amp; requiredMask) === requiredMask</code>. Thứ hai, mọi toán tử bit trong JavaScript đều làm việc trên <strong>số nguyên 32-bit có dấu</strong>, nên vòng lặp ngây thơ <code>while (n !== 0) n &gt;&gt;= 1</code> sẽ treo vô hạn với <code>-1</code> (dịch phải có dấu giữ nguyên bit dấu <code>1</code>). Luôn ép <code>&gt;&gt;&gt; 0</code> khi duyệt đủ 32 bit không dấu.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> <code>groupSimilarTags(['abbbbbbbbbbb', 'aaaaaaaaaaab'])</code> gom nhầm hai chuỗi không phải đảo chữ vào cùng một nhóm. <strong>Nguyên nhân:</strong> nối 26 số đếm bằng <code>''</code> làm cả <code>[1, 11, …]</code> lẫn <code>[11, 1, …]</code> thành <code>"1110…"</code>. <strong>Cách sửa:</strong> luôn nối kèm dấu ngăn như <code>counts.join('#')</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>mergeMaintenanceWindows([[2, 6], [3, 5]])</code> trả về <code>[[2, 5]]</code> hoặc làm biến đổi mảng đầu vào của nơi gọi. <strong>Nguyên nhân:</strong> gán đè <code>last[1] = end</code> làm co khoảng con, còn sao chép nông <code>[...windows]</code> vẫn dùng chung các mảng cặp <code>[start, end]</code> bên trong. <strong>Cách sửa:</strong> sao chép sâu bằng <code>windows.map(([s, e]) =&gt; [s, e])</code> và luôn cập nhật <code>last[1] = Math.max(last[1], end)</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>isSinglePermission(0)</code> hoặc <code>isSinglePermission(-2147483648)</code> trả về <code>true</code>. <strong>Nguyên nhân:</strong> chỉ kiểm <code>(mask &amp; (mask - 1)) === 0</code> thì cả <code>0</code> (<code>0 &amp; -1 === 0</code>) lẫn số âm bật bit dấu 31 (nằm ngoài quy ước bit 0–30 của LabFlow) đều lọt qua. <strong>Cách sửa:</strong> luôn chặn <code>mask &gt; 0</code> trước.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng tầng gợi ý một khi bạn bị kẹt quá 5 phút.</p>
<details><summary>Gợi ý 1 — Hướng chọn mẫu cho từng nhiệm vụ</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Ghép cặp ngân sách cần <code>Map&lt;giá trị, chỉ số&gt;</code>; gom nhãn đảo chữ cần <code>Map&lt;khoá chuẩn hoá, mảng nhãn&gt;</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Đoạn có tổng bằng <code>target</code> ⇔ hai tổng tiền tố cách nhau đúng <code>target</code>; nhớ lại bài Two Sum. Số người theo giờ chỉ cộng lúc vào và trừ lúc ra.</li>
  <li><strong>Nhiệm vụ 3:</strong> Sau khi sắp theo giờ bắt đầu, mỗi khoảng mới chỉ có thể chồng lên khoảng đã gộp <em>cuối cùng</em>. Với top-k, tần suất không bao giờ vượt <code>itemIds.length</code> nên dùng chính tần suất làm chỉ số mảng xô.</li>
  <li><strong>Nhiệm vụ 4:</strong> Mọi mã xuất hiện chẵn lần tự triệt tiêu qua XOR. Kiểm quyền dùng phép AND; <code>n &amp; (n - 1)</code> xoá đúng bit 1 thấp nhất mỗi vòng.</li>
  <li><strong>Nhiệm vụ 5:</strong> Hãy đọc từng test đỏ như biên bản sự cố: (5A) đối tượng <code>{}</code> rỗng tự kế thừa sẵn những thuộc tính gì? (5B) <code>-1 % 2</code> trong JavaScript ra mấy, và đoạn bắt đầu từ chỉ số <code>0</code> có tiền tố trước nó là bao nhiêu? (5C) gọi <code>.sort()</code> không đối số so các con số theo kiểu gì và có sửa tại chỗ không? (5D) kết quả phép toán bit trong JS mang dấu gì, và dịch trái <code>32</code> bit sẽ ra sao?</li>
  <li><strong>Nhiệm vụ 6:</strong> Với <code>bruteMergeWindows</code>, tạm quên chuyện sắp xếp — cứ tìm <em>bất kỳ</em> hai khoảng nào giao hoặc chạm nhau, gộp thành một rồi lặp tiếp tới khi cả lượt không còn cặp nào gộp được nữa.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Công thức, bất biến, ca biên và nguyên nhân gốc Nhiệm vụ 5</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Kiểm <code>seen.has(budget - costs[i])</code> trước khi gọi <code>seen.set</code>. Với nhãn, dùng <code>new Int32Array(26)</code> đánh chỉ số <code>tag.charCodeAt(i) - 97</code> và ghép bằng <code>counts.join('#')</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Tra <code>tiềnTốCũ = tổngHiệnTại - target</code> trong <code>Map</code> đã khởi tạo sẵn <code>new Map([[0, 1]])</code> để mọi đoạn bắt đầu từ chỉ số <code>0</code> khớp được với tiền tố rỗng. Mảng <code>diff</code> phải dài <code>totalHours + 1</code> để lượt đặt kết thúc ở <code>endHour === totalHours</code> không tràn chỉ số.</li>
  <li><strong>Nhiệm vụ 3:</strong> Phải sao chép cả mảng con bằng <code>windows.map(([s, e]) =&gt; [s, e])</code> — nếu chỉ viết <code>[...windows]</code>, việc sửa <code>last[1]</code> vẫn làm hỏng mảng con bên trong đầu vào!</li>
  <li><strong>Nhiệm vụ 4:</strong> Nhớ chặn <code>mask &gt; 0</code> trong <code>isSinglePermission</code> (quy ước bit 0–30) và ép <code>mask &gt;&gt;&gt; 0</code> trước vòng lặp Kernighan trong <code>countPermissions</code>.</li>
  <li><strong>Nguyên nhân gốc Nhiệm vụ 5:</strong> (5A) đối tượng <code>{}</code> kế thừa <code>Object.prototype.constructor</code> và <code>toString</code> → đổi sang <code>Map</code>; (5B) thiếu tiền tố rỗng <code>0 → 1</code> VÀ phép <code>%</code> của JS giữ dấu âm → chuẩn hoá số dư về đoạn <code>0 .. k - 1</code>; (5C) <code>.sort()</code> trần so theo chuỗi UTF-16 (<code>"1000" &lt; "9"</code>) và sửa tại chỗ → sao chép rồi truyền comparator số; (5D) JS lấy số bước dịch theo mod 32 (nên <code>32 - 0 = 32</code> biến thành dịch <code>0</code>, làm sai <code>/0</code>) VÀ phép <code>&amp;</code> trả int32 có dấu (ra số âm với IP từ <code>128.0.0.0</code> trở lên).</li>
  <li><strong>Nhiệm vụ 6:</strong> Hai đoạn đóng <code>[s1, e1]</code> và <code>[s2, e2]</code> giao hoặc chạm mép đúng khi <code>Math.max(s1, s2) &lt;= Math.min(e1, e2)</code>; hợp của chúng là <code>[Math.min(s1, s2), Math.max(e1, e2)]</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Công thức lõi (gần lời giải)</summary>
<ul>
  <li><strong>Vòng lặp tổng tiền tố (NV 2a):</strong> <code>sum += x; count += seen.get(sum - target) ?? 0; seen.set(sum, (seen.get(sum) ?? 0) + 1);</code></li>
  <li><strong>Quét hiệu mảng (NV 2b):</strong> <code>diff[start] += seats; diff[end] -= seats;</code> rồi cộng dồn <code>cur += diff[h]</code> với <code>0 &lt;= h &lt; totalHours</code>.</li>
  <li><strong>Nhánh gộp khoảng (NV 3a):</strong> <code>if (start &lt;= last[1]) last[1] = Math.max(last[1], end); else merged.push([start, end]);</code></li>
  <li><strong>Vòng lặp Kernighan (NV 4):</strong> <code>let n = mask &gt;&gt;&gt; 0; while (n !== 0) { n = (n &amp; (n - 1)) &gt;&gt;&gt; 0; count++; }</code></li>
  <li><strong>Bản vá Nhiệm vụ 5:</strong> (5A) <code>const counts = new Map();</code> (5B) <code>const seen = new Map([[0, 1]]);</code> + <code>const rem = ((sum % k) + k) % k;</code> (5C) <code>return [...msList].sort((a, b) =&gt; a - b);</code> (5D) <code>if (prefixBits === 0) return true;</code> + <code>((ipInt &amp; mask) &gt;&gt;&gt; 0) === ((networkInt &amp; mask) &gt;&gt;&gt; 0)</code>.</li>
  <li><strong>Gộp vét cạn (NV 6):</strong> trong vòng <code>while (changed)</code> duyệt mọi cặp <code>(i, j)</code>, hễ <code>Math.max(res[i][0], res[j][0]) &lt;= Math.min(res[i][1], res[j][1])</code> thì thay <code>res[i]</code> bằng đoạn hợp, gọi <code>res.splice(j, 1)</code> và đặt <code>changed = true</code>; cuối cùng sắp tăng dần.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Hash map &amp; khoá chuẩn hoá (<code>findBudgetPair</code>, <code>groupSimilarTags</code>)</td><td>1.5</td><td>Cả 2 test Task 1 xanh; duyệt O(n), tra trước cất sau, có dấu ngăn <code>'#'</code> tránh va chạm.</td></tr>
<tr><td>Nhiệm vụ 2 — Tiền tố &amp; hiệu mảng (<code>countTargetWindows</code>, <code>hourlyRoomOccupancy</code>)</td><td>2</td><td>Cả 2 test Task 2 xanh; xử lý đúng số âm, số 0, đoạn từ chỉ số 0 và biên nửa mở cuối cùng.</td></tr>
<tr><td>Nhiệm vụ 3 — Sắp xếp &amp; Top-K bằng xô (<code>mergeMaintenanceWindows</code>, <code>topKBorrowedItems</code>)</td><td>1.5</td><td>Cả 2 test Task 3 xanh; không sửa mảng gốc của nơi gọi; dùng comparator số và xô tần suất.</td></tr>
<tr><td>Nhiệm vụ 4 — Thao tác bit &amp; bitmask (4 hàm)</td><td>1.5</td><td>Cả 2 test Task 4 xanh; XOR bộ nhớ O(1); đúng quy ước bit 0–30 và xử lý an toàn <code>-1</code> (32 bit 1), <code>0</code> và số âm.</td></tr>
<tr><td>Nhiệm vụ 5 — Chẩn đoán &amp; sửa 4 lỗi trong <code>audit-buggy.mjs</code></td><td>2</td><td>Cả 4 test trong <code>audit.test.mjs</code> xanh (0,5 điểm/lỗi) và giải thích được từng nguyên nhân gốc.</td></tr>
<tr><td>Nhiệm vụ 6 — Kiểm thử đối chiếu &amp; phân tích số đo</td><td>1.5</td><td>Tự viết <code>bruteMergeWindows</code> + thêm ít nhất 1 ca biên; <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code> + <code>CUSTOM-EDGE</code> đạt; đọc số đo trên máy mình để giải thích tỉ lệ O(n²) so với O(n) và vì sao sort với xô chạy sát nhau ở n = 200.000.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>12/12 unit test + 200/200 ca đối chiếu + ca biên tự thêm đều xanh; độ phức tạp đạt chuẩn O(n) / O(n log n).</strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Mã lời giải đầy đủ trong <code>giai/lab1.mjs</code>:</p>
<pre><code class="language-javascript">// giai/lab1.mjs
export function findBudgetPair(costs, budget) {
  const seen = new Map();
  for (let i = 0; i &lt; costs.length; i++) {
    const need = budget - costs[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    if (!seen.has(costs[i])) {
      seen.set(costs[i], i);
    }
  }
  return null;
}

export function groupSimilarTags(tags) {
  const groups = new Map();
  for (const tag of tags) {
    const counts = new Int32Array(26);
    for (let i = 0; i &lt; tag.length; i++) {
      counts[tag.charCodeAt(i) - 97]++;
    }
    const key = counts.join('#');
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = [];
      groups.set(key, bucket);
    }
    bucket.push(tag);
  }
  return [...groups.values()];
}

export function countTargetWindows(deltas, target) {
  const seen = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    count += seen.get(sum - target) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}

export function hourlyRoomOccupancy(totalHours, bookings) {
  const diff = new Int32Array(totalHours + 1);
  for (const [start, end, seats] of bookings) {
    diff[start] += seats;
    diff[end] -= seats;
  }
  const occupancy = new Array(totalHours);
  let cur = 0;
  for (let h = 0; h &lt; totalHours; h++) {
    cur += diff[h];
    occupancy[h] = cur;
  }
  return occupancy;
}

export function mergeMaintenanceWindows(windows) {
  if (windows.length === 0) return [];
  const sorted = windows
    .map(([start, end]) =&gt; [start, end])
    .sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);

  const merged = [sorted[0]];
  for (let i = 1; i &lt; sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start &lt;= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

export function topKBorrowedItems(itemIds, k) {
  if (k &lt;= 0 || itemIds.length === 0) return [];
  const freq = new Map();
  for (const id of itemIds) {
    freq.set(id, (freq.get(id) ?? 0) + 1);
  }
  const buckets = Array.from({ length: itemIds.length + 1 }, () =&gt; []);
  for (const [id, count] of freq) {
    buckets[count].push(id);
  }
  const result = [];
  for (let c = buckets.length - 1; c &gt;= 1 &amp;&amp; result.length &lt; k; c--) {
    for (const id of buckets[c]) {
      result.push(id);
      if (result.length === k) break;
    }
  }
  return result;
}

export function findUnreturnedTag(scanLog) {
  let acc = 0;
  for (const id of scanLog) {
    acc ^= id;
  }
  return acc;
}

export function hasAllPermissions(userMask, requiredMask) {
  return (userMask &amp; requiredMask) === requiredMask;
}

export function countPermissions(mask) {
  let n = mask &gt;&gt;&gt; 0;
  let count = 0;
  while (n !== 0) {
    n = (n &amp; (n - 1)) &gt;&gt;&gt; 0;
    count++;
  }
  return count;
}

export function isSinglePermission(mask) {
  return mask &gt; 0 &amp;&amp; (mask &amp; (mask - 1)) === 0;
}</code></pre>
<p>Bản đã vá đủ 4 lỗi trong <code>giai/audit-buggy.mjs</code>:</p>
<pre><code class="language-javascript">// giai/audit-buggy.mjs
export function countActionHits(actions, target) {
  const counts = new Map();
  for (const action of actions) {
    counts.set(action, (counts.get(action) ?? 0) + 1);
  }
  return counts.get(target) ?? 0;
}

export function countDivisibleWindows(deltas, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const x of deltas) {
    sum += x;
    const rem = ((sum % k) + k) % k;
    count += seen.get(rem) ?? 0;
    seen.set(rem, (seen.get(rem) ?? 0) + 1);
  }
  return count;
}

export function rankLatencies(msList) {
  return [...msList].sort((a, b) =&gt; a - b);
}

export function ipv4ToInt(ip) {
  return (
    ip
      .split('.')
      .reduce((acc, octet) =&gt; (acc &lt;&lt; 8) | Number(octet), 0) &gt;&gt;&gt; 0
  );
}

export function isIpInSubnet(ipInt, networkInt, prefixBits) {
  if (prefixBits === 0) return true;
  const mask = (~0 &lt;&lt; (32 - prefixBits)) &gt;&gt;&gt; 0;
  return ((ipInt &amp; mask) &gt;&gt;&gt; 0) === ((networkInt &amp; mask) &gt;&gt;&gt; 0);
}</code></pre>
<p>Trọng tài vét cạn và ca biên tham khảo trong <code>giai/bench.mjs</code> (Nhiệm vụ 6):</p>
<pre><code class="language-javascript">// giai/bench.mjs (trích Nhiệm vụ 6)
function bruteMergeWindows(windows) {
  const res = windows.map(([s, e]) =&gt; [s, e]);
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i &lt; res.length &amp;&amp; !changed; i++) {
      for (let j = i + 1; j &lt; res.length &amp;&amp; !changed; j++) {
        if (Math.max(res[i][0], res[j][0]) &lt;= Math.min(res[i][1], res[j][1])) {
          res[i] = [Math.min(res[i][0], res[j][0]), Math.max(res[i][1], res[j][1])];
          res.splice(j, 1);
          changed = true;
        }
      }
    }
  }
  return res.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
}

const CUSTOM_MERGE_EDGE_CASES = [
  [[4, 4], [2, 6], [6, 8], [3, 5]],
  [[1, 2], [3, 4], [2, 3]],
];</code></pre>
<p>Output chạy thật toàn bộ 12 bài kiểm thử (<code>node --test --test-reporter=spec lab1.test.mjs audit.test.mjs</code>):</p>
<div class="out">✔ Task 5A — countActionHits: safe with Object.prototype keys (0.437ms)
✔ Task 5B — countDivisibleWindows: empty prefix {0: 1} and negative modulo (0.098167ms)
✔ Task 5C — rankLatencies: numeric order and does not mutate input (0.395834ms)
✔ Task 5D — isIpInSubnet: unsigned 32-bit CIDR match (IP &gt;= 128.x and /0) (0.646875ms)
✔ Task 1 — findBudgetPair: basic, duplicates, self-pair guard, negatives (0.781417ms)
✔ Task 1 — groupSimilarTags: anagrams and delimiter collision guard (0.531541ms)
✔ Task 2 — countTargetWindows: prefix sum with negatives, zeros, index-0 (0.089584ms)
✔ Task 2 — hourlyRoomOccupancy: difference array half-open [start, end) (0.098666ms)
✔ Task 3 — mergeMaintenanceWindows: numeric sort, containment, touching, immutability (0.136167ms)
✔ Task 3 — topKBorrowedItems: bucket sort top-k frequencies (0.13425ms)
✔ Task 4 — findUnreturnedTag: XOR cancellation including negatives (0.063625ms)
✔ Task 4 — bitmask permissions: check, Kernighan popcount, power of two (0.08375ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.461167</div>
<p><strong>Vì sao mỗi quyết định quan trọng:</strong></p>
<ul>
  <li><code>if (!seen.has(costs[i])) seen.set(costs[i], i)</code> giữ chỉ số xuất hiện sớm nhất khi có số trùng, còn tra <code>need</code> trước giúp một phần tử không bao giờ tự ghép với chính nó.</li>
  <li><code>windows.map(([s, e]) =&gt; [s, e])</code> sao chép sâu từng cặp khoảng 2 phần tử để dòng cập nhật <code>last[1]</code> không rò ngược ra làm hỏng mảng lồng của nơi gọi.</li>
  <li><code>n = (n &amp; (n - 1)) &gt;&gt;&gt; 0</code> giữ <code>n</code> luôn là số 32-bit không dấu ở mọi vòng lặp, ngay cả khi bit 31 đang bật (<code>mask = -1</code>).</li>
  <li><code>((sum % k) + k) % k</code> đưa mọi số dư âm như <code>-1 % 5 = -1</code> về <code>4</code>, nhờ đó hai tiền tố cùng lớp đồng dư rơi đúng vào một ngăn của <code>Map</code>.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Bản đồ nhiệt điện năng 2 chiều (Bài 1.2 — LC 304):</strong> Viết lớp <code>LabHeatMap(grid)</code> trong đó <code>grid[r][c]</code> là công suất điện phòng <code>r</code> ở giờ <code>c</code>. Dựng bảng tổng tiền tố 2D cỡ <code>(m + 1) × (n + 1)</code> trong hàm khởi tạo để <code>regionSum(r1, c1, r2, c2)</code> trả tổng mọi khung chữ nhật trong O(1) bằng bao hàm – loại trừ. <em>Đạt khi:</em> đối chiếu với vòng lặp 2 chiều qua hết 100 truy vấn ngẫu nhiên trên lưới 10 × 12.</li>
  <li><strong>Kiểm kê RFID quét 3 lần (Bài 1.4 &amp; 1.5 — LC 137):</strong> Giả sử mỗi bộ kit đã trả được quét đúng <strong>3 lần</strong> (mượn, trả, kiểm định), trừ 1 bộ kit mới quét 1 lần. Viết <code>findSingleInTriples(scanLog)</code> trong O(n) thời gian và O(1) bộ nhớ bằng cách đếm từng vị trí trong 32 bit theo mod 3, giữ bit dấu 31 bằng <code>ans |= 1 &lt;&lt; b</code>. <em>Đạt khi:</em> trả đúng <code>-1</code> với <code>[4, -1, 4, 4]</code> và <code>-2147483648</code> với <code>[7, 7, -2147483648, 7]</code>.</li>
  <li><strong>Sắp xếp tiếng Việt nhiều khoá + danh sách trắng (Bài 1.3):</strong> Viết <code>sortStudents(list, sortBy)</code> chỉ chấp nhận cột sắp trong danh sách trắng <code>['score', 'name']</code> (cột lạ thì quay về <code>'score'</code> để chống rò rỉ/injection), sắp theo điểm giảm dần và cùng điểm thì theo <code>a.name.localeCompare(b.name, 'vi')</code> để <code>"Ánh"</code> đứng gần <code>"An"</code> và <code>"Đức"</code> sau <code>"Dũng"</code>. <em>Đạt khi:</em> cột lạ tự rơi về mặc định, tên tiếng Việt đúng thứ tự và mảng <code>list</code> gốc không bị đổi.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Cả 6 nhiệm vụ của bài lab đều đi thẳng vào mã nguồn thật ở công ty và vòng lọc kỹ thuật OJT / Junior:</p>
<ul>
  <li><strong>Trong dự án thật:</strong> Chính <code>cuongthai.com</code> dùng <code>Set</code> để khử trùng lịch sử nghe nhạc, dùng danh sách trắng <code>allowedSortColumns</code> ở route admin và GitHub, dùng <code>localeCompare(b, 'vi')</code> để xếp danh sách bạn bè, và dùng mặt nạ CIDR ép <code>&gt;&gt;&gt; 0</code> trong <code>src/utils/cidr.ts</code> để xác thực IP máy chủ VNPay — đúng loại lỗi bạn vừa vá ở Nhiệm vụ 5D.</li>
  <li><strong>Câu hỏi phỏng vấn 1:</strong> <em>"Sao không dùng cửa sổ trượt cho <code>countTargetWindows</code> để hạ bộ nhớ xuống O(1)?"</em><br /><strong>Trả lời mẫu ngắn:</strong> Cửa sổ trượt dựa trên giả định co đầu trái thì tổng luôn giảm. Khi mảng có số âm hoặc số 0, co đầu trái có thể làm tổng tăng hoặc giữ nguyên nên bất biến bị gãy. Tổng tiền tố + hash map đúng với mọi số nguyên trong O(n) thời gian và O(n) bộ nhớ; cửa sổ trượt chỉ dùng được khi đề đảm bảo toàn số dương (sẽ học ở Chương 2).</li>
  <li><strong>Câu hỏi phỏng vấn 2:</strong> <em>"Bản xô cho Top-K là O(n), sao khi đo thực tế ở n = 200.000 nó lại chạy sát nút — thậm chí chậm hơn nhẹ (như trên máy soạn) — so với bản sắp xếp O(n log n)?"</em><br /><strong>Trả lời mẫu ngắn:</strong> Cả hai đều tốn chung lượt đếm O(n) bằng hash map. Sau đó bản xô phải cấp phát <code>n + 1</code> mảng con, còn bản sắp xếp chỉ sắp <code>m</code> khoá khác nhau (~49.000). Thừa số log (~16) dễ bị chi phí cấp phát bộ nhớ nuốt mất — nên ở production em ưu tiên bản sắp xếp gọn (hoặc heap cỡ k ở Chương 6), chỉ đổi sang xô khi đo thật trên tải thực tế thấy cần.</li>
  <li><strong>Câu hỏi phỏng vấn 3:</strong> <em>"Độ phức tạp tra cứu hash map là bao nhiêu, và điều gì có thể phá vỡ nó?"</em><br /><strong>Trả lời mẫu ngắn:</strong> O(1) <em>kỳ vọng (trung bình)</em>, xấu nhất O(n) nếu nhiều khoá va chạm dồn vào một ô (tấn công HashDoS). Trong JavaScript còn phải tránh dùng <code>{}</code> làm từ điển cho khoá do người dùng gửi để không dính va chạm <code>Object.prototype</code> và lỗ hổng prototype pollution — hãy dùng <code>Map</code> hoặc <code>Object.create(null)</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Check before store (tra trước, cất sau)</span><span class="v">Tra cứu hash map trước khi lưu phần tử hiện tại để một phần tử không tự ghép với chính nó hay đếm nhầm đoạn rỗng.</span></div>
  <div class="kv"><span class="k">Canonical key (khoá chuẩn hoá)</span><span class="v">Chữ ký sau chuẩn hoá, bằng nhau đúng khi hai phần tử thuộc cùng một nhóm (vd bộ đếm 26 chữ nối bằng <code>'#'</code>).</span></div>
  <div class="kv"><span class="k">Empty prefix (tiền tố rỗng)</span><span class="v">Giá trị khởi đầu <code>P[0] = 0</code> (gieo <code>Map([[0, 1]])</code>), đại diện cho tổng trước chỉ số 0.</span></div>
  <div class="kv"><span class="k">Difference array (hiệu mảng)</span><span class="v">Mảng lưu chênh lệch ở hai biên đoạn (<code>+v</code> tại <code>l</code>, <code>-v</code> tại <code>r</code>) giúp cập nhật hàng loạt trong O(n + q).</span></div>
  <div class="kv"><span class="k">Half-open range [l, r) (đoạn nửa mở)</span><span class="v">Đoạn lấy <code>l</code> và bỏ <code>r</code>; độ dài là <code>r - l</code>, hai đoạn kề nhau không bị tính chồng.</span></div>
  <div class="kv"><span class="k">Unsigned right shift (&gt;&gt;&gt; 0 — dịch phải không dấu)</span><span class="v">Thành ngữ JavaScript đọc lại kết quả phép bit 32-bit như số nguyên không dấu (0 .. 2³² − 1).</span></div>
  <div class="kv"><span class="k">Differential testing (kiểm thử đối chiếu)</span><span class="v">So đầu ra của thuật toán tối ưu với bản vét cạn chậm-nhưng-hiển-nhiên-đúng trên hàng trăm ca ngẫu nhiên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Hash map / Set:</strong> đổi bộ nhớ O(n) để xoá vòng lặp lồng đi tìm — luôn tra trước cất sau và dùng <code>Map</code> thay cho <code>{}</code> với khoá không tin cậy.</li>
  <li><strong>Tổng tiền tố &amp; hiệu mảng:</strong> luôn gieo <code>Map([[0, 1]])</code>, chuẩn hoá số dư âm bằng <code>((sum % k) + k) % k</code>, và quy về đoạn nửa mở <code>[start, end)</code> ngay đầu hàm.</li>
  <li><strong>Sắp xếp làm công cụ:</strong> không gọi <code>.sort()</code> trần trên số, luôn sao chép trước khi sắp, và đo thật trước khi tin tuyệt đối vào hằng số Big-O giữa sắp xếp và xô.</li>
  <li><strong>Thao tác bit:</strong> XOR triệt tiêu cặp với bộ nhớ O(1); <code>n &amp; (n - 1)</code> xoá bit 1 thấp nhất; luôn canh bit dấu 32-bit bằng <code>&gt;&gt;&gt; 0</code> trong JavaScript.</li>
  <li><strong>Kỷ luật kiểm thử:</strong> ghép unit test ca biên (<code>node:test</code>) với kiểm thử đối chiếu ngẫu nhiên trước khi nói "xong" trong phỏng vấn hay pull request.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về bộ test dựng sẵn của Node, lọc bằng --test-name-pattern và các kiểu báo cáo (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">MDN — Tài liệu tham khảo JavaScript</span><span class="lc-sub">Tra cứu chính thức cho Map, Set, Array.prototype.sort(), Int32Array và quy tắc toán tử bit 32-bit (tiếng Anh).</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-1-4-luyen">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Bài 1.5 — Bộ luyện 1 (8 đề có lời giải từng bước)</span><span class="lc-sub">Ôn thêm 8 đề tổng hợp có bấm giờ trước khi làm bài kiểm tra cuối Chương 1.</span></span>
</a>
</div>
`,
};
