/**
 * dsa-interview — 🧪 Lab 3 — LabFlow Command, Queue & Cache Engine (Stacks, Queues & Linked Lists) / 🧪 Lab 3 — Bộ xử lý lệnh, hàng đợi & cache LabFlow (Stack, Queue & Danh sách liên kết)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-3.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-3/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 3 — LabFlow Command, Queue & Cache Engine (Stacks, Queues & Linked Lists)|||🧪 Lab 3 — Bộ xử lý lệnh, hàng đợi & cache LabFlow (Stack, Queue & Danh sách liên kết)",
  slug: "dsa-lab-3",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 3: tự tay cài đặt 12 hàm và cấu trúc dữ liệu (stack, monotonic stack/deque, bộ đệm vòng, queue hai stack, BFS, danh sách liên kết và LRU cache) cho LabFlow bằng Node.js, vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Hands-on Lab 3 · Stacks, Queues &amp; Linked Lists</span>
<h2>Build and debug the LabFlow Command, Queue &amp; Cache Engine</h2>
<p class="lead">Stacks, queues, and linked lists look deceptively short until one wrong comparison, an unguarded <code>Array.shift()</code>, a missing <code>slow.next = null</code>, or a forgotten recency refresh breaks production or times out an Online Assessment. In this lab, you will build 12 core Chapter 3 functions and data structures for LabFlow from scratch in Node.js, diagnose and patch 4 realistic incidents, and prove your speedups with 200 differential tests and 4 live benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 3 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for booking university labs, lending hardware, and collecting IoT telemetry), your team adds four backend capabilities modelled directly after real production code in <code>cuongthai.com</code> and classic backend OJT / Intern <strong>Online Assessments (OA)</strong>: a device-command and report-path parser (inspired by <code>HandCanvas.tsx</code> undo stacks and path-traversal guards), a bounded job queue and sensor-spike monitor (inspired by <code>hangDoi.ts</code> and <code>imageOptimizer.ts</code>), a linked audit-log pipeline, and an in-memory room-preview LRU cache (inspired by <code>anhTrangIelts</code> vs <code>gifs.routes.ts</code> / <code>projectCache.ts</code>).</p>
<p>Plan for <strong>90–120 minutes</strong> (or split cleanly into <strong>2 sessions</strong>: Session 1 for Tasks 1–4 until <code>lab3.test.mjs</code> is 12/12 green, Session 2 for Tasks 5–6). Every single task practises a core lesson of Chapter 3: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">3.1 Stack: bracket matching, undo and monotonic stack</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">3.2 Queue and deque: BFS order, sliding window maximum</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">3.3 Linked lists: reversal, dummy nodes and LRU cache</a>, and the mixed problems in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-4-luyen">3.4 Practice set 3</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Stacks &amp; Paths</span><span class="lz-v">Match nested script brackets (LC 20), normalize Unix report paths while spotting path traversal (LC 71), and decode multi-digit nested device commands (LC 394 — Lessons 3.1 &amp; 3.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Monotonic O(n)</span><span class="lz-v">Compute days until a strictly warmer server reading with a decreasing monotonic stack (LC 739) and peak rack wattage per k-slot window with a shift-free monotonic deque (LC 239 — Lessons 3.1 &amp; 3.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · Queues &amp; BFS</span><span class="lz-v">Implement a fixed-capacity ring buffer (LC 622), an amortised O(1) two-stack queue with a transfer counter (LC 232), and an 8-direction grid BFS with head-index queue (LC 1091 — Lesson 3.2).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Lists &amp; LRU</span><span class="lz-v">Merge sorted logs stably with a dummy head (LC 21), remove the n-th node from the end in one pass (LC 19), reverse full k-groups in O(1) space (LC 25), and build a from-scratch doubly-linked-list LRU cache (LC 146 — Lessons 3.3 &amp; 3.4).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Incident Fix</span><span class="lz-v">Diagnose and patch 4 staging failures in <code>incident-buggy.mjs</code>: wrong billing formula results, a worker crash on deep nested scripts, an audit chain hanging in an infinite loop, and a room-preview cache returning evicted entries while leaking memory.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing</span><span class="lz-v">Write the brute-force window referee and custom edge case in <code>bench.mjs</code>, pass 200 differential trials, and measure <code>Array.shift()</code> vs <code>head++</code> vs ring buffer, monotonic stack/deque speedups, and LRU vs FIFO + cache-busting scan.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> picture a <em>stack</em> as a stack of exam papers on a lecturer's desk — you only ever add or remove the top sheet (LIFO); picture a <em>queue</em> as the FPTU canteen lunch line (FIFO) and a <em>deque</em> as a bus with both front and rear doors where older passengers exit the front while weaker candidates leave the back; picture a <em>singly linked list</em> as a campus treasure hunt where each clue only points to the next spot (if you overwrite a clue before saving where it pointed, the rest of the hunt vanishes); and picture an <em>LRU cache</em> as a tiny desk holding at most <code>cap</code> textbooks — opening a book moves it back to the top of the desk, and when a new book arrives you put the dustiest one at the bottom back on the shelf.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can choose between a plain stack (nesting/undo), a monotonic stack (next greater/smaller in O(n)), and an explicit iterative stack (preventing call-stack overflow on deep input).</li>
  <li>I can implement O(1)-amortised queues and deques in JavaScript without <code>Array.shift()</code> — using a head index, a ring buffer (<code>(head + count) % cap</code>), or two stacks — and prove the speedup with real numbers.</li>
  <li>I can manipulate linked-list pointers cleanly in O(1) extra space using dummy heads, fixed-gap pointers (<code>n + 1</code>), in-place k-group reversal, and cycle-safe list splitting.</li>
  <li>I can build an O(1) LRU cache from scratch with a <code>Map</code> + sentinel doubly-linked list storing both <code>key</code> and <code>val</code>, and explain both why LRU beats FIFO on hot keys and how a single scan flushes LRU.</li>
  <li>I can diagnose real staging bugs from failing test traces and validate optimised solutions with 200 randomised differential trials.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (finish Tasks 1–4 for 12/12 in <code>lab3.test.mjs</code>, then complete Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab3.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: … PASS</code> (with at least 1 custom edge case you added), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have created <code>NOTES.md</code> with 1–2 sentences explaining the root cause of each bug in Task 5 (5A–5D), 1–2 sentences explaining why <code>TwoStackQueue</code> moves each element at most once (<code>transferCount === 100</code> for 100 pushed items), and 1–2 sentences explaining why LRU beat FIFO in Benchmark 4 yet dropped to <code>0/4</code> after the 8-key scan.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ with a POSIX shell — macOS/Linux Terminal, or Git Bash / WSL on Windows — zero external packages, no <code>npm install</code>, no network needed. Every starter file uses native ES modules (<code>.mjs</code>) and Node's built-in <code>node:test</code>. If you prefer rewriting in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 builds require <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below in an empty working directory to create <code>khoi-dau/</code> with all 5 starter files in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab3.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 3: Stacks, Queues &amp; Linked Lists)
// Run tests: node --test --test-reporter=spec lab3.test.mjs

// Shared singly-linked list helpers (already implemented for you)
export class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

export function fromArray(arr) {
  const dummy = new ListNode(0);
  let tail = dummy;
  for (const v of arr) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
}

export function toArray(head, maxSteps = 100000) {
  const out = [];
  let curr = head;
  let steps = 0;
  while (curr !== null) {
    if (steps &gt;= maxSteps) {
      throw new Error('Cycle detected while traversing linked list (exceeded ' + maxSteps + ' steps)');
    }
    out.push(curr.val);
    curr = curr.next;
    steps++;
  }
  return out;
}

// --- Task 1: Stack Matching, Path Normalization &amp; Nested Command Decoding ---

export function validateScriptBrackets(s) {
  // TODO: use an array stack; match (), [], {}; check empty before pop and stack.length === 0 at end
  throw new Error('TODO: implement validateScriptBrackets');
}

export function normalizeLabPath(rawPath) {
  // TODO: split by '/', ignore '' and '.', pop on '..', push directory names (including '...'), join with '/'
  throw new Error('TODO: implement normalizeLabPath');
}

export function decodeDeviceCommand(encoded) {
  // TODO: stack saves [prevText, repeatCount] on '[', parses multi-digit k, restores and repeats on ']'
  throw new Error('TODO: implement decodeDeviceCommand');
}

// --- Task 2: Monotonic Stack &amp; Monotonic Deque (O(n) Amortised) ---

export function daysUntilHotter(temps) {
  // TODO: decreasing monotonic stack of indices; pop while temps[i] &gt; temps[top]; ans[j] = i - j
  throw new Error('TODO: implement daysUntilHotter');
}

export function maxWindowSpikes(watts, k) {
  // TODO: decreasing monotonic deque of indices using array + head/tail indices (NO Array.shift())
  // Return [] if k &lt;= 0 || k &gt; watts.length
  throw new Error('TODO: implement maxWindowSpikes');
}

// --- Task 3: Circular Queue, Two-Stack Queue &amp; 8-Direction Grid BFS ---

export class CircularJobQueue {
  constructor(capacity) {
    this.cap = capacity;
    this.buf = new Array(capacity);
    this.head = 0;
    this.count = 0;
  }

  enqueue(job) {
    // TODO: return false if full; write at (head + count) % cap, increment count, return true
    throw new Error('TODO: implement CircularJobQueue.enqueue');
  }

  dequeue() {
    // TODO: return null if empty; read buf[head], advance head = (head + 1) % cap, decrement count
    throw new Error('TODO: implement CircularJobQueue.dequeue');
  }

  peek() {
    // TODO: return null if empty, else buf[head]
    throw new Error('TODO: implement CircularJobQueue.peek');
  }

  size() {
    return this.count;
  }

  isEmpty() {
    return this.count === 0;
  }

  isFull() {
    return this.count === this.cap;
  }
}

export class TwoStackQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
    this.transferCount = 0;
  }

  push(x) {
    // TODO: push x onto inbox
    throw new Error('TODO: implement TwoStackQueue.push');
  }

  _pourIfNeeded() {
    // TODO: ONLY pour inbox -&gt; outbox when outbox is empty; increment transferCount per moved element
    throw new Error('TODO: implement TwoStackQueue._pourIfNeeded');
  }

  pop() {
    // TODO: call _pourIfNeeded(), return null if outbox empty else outbox.pop()
    throw new Error('TODO: implement TwoStackQueue.pop');
  }

  peek() {
    // TODO: call _pourIfNeeded(), return null if outbox empty else outbox[outbox.length - 1]
    throw new Error('TODO: implement TwoStackQueue.peek');
  }

  empty() {
    return this.inbox.length === 0 &amp;&amp; this.outbox.length === 0;
  }
}

export function shortestLabRoute(grid) {
  // TODO: 8-direction BFS from (0,0) to (n-1,n-1) over 0-cells; return cell count or -1
  // Check blocked start/end first; mark visited on enqueue; use head index (NO Array.shift())
  throw new Error('TODO: implement shortestLabRoute');
}

// --- Task 4: Linked List Pointer Discipline &amp; From-Scratch LRU Cache ---

export function mergeSortedLogs(a, b) {
  // TODO: dummy head + tail pointer; attach smaller node (&lt;= for stability); attach remainder in O(1)
  throw new Error('TODO: implement mergeSortedLogs');
}

export function removeNthLogFromEnd(head, n) {
  // TODO: dummy head; advance fast by n + 1 steps from dummy; move fast &amp; slow together; unlink slow.next
  throw new Error('TODO: implement removeNthLogFromEnd');
}

export function reverseLogGroups(head, k) {
  // TODO: dummy head; for each full group of k nodes, reverse in-place with prev = after, reconnect before
  throw new Error('TODO: implement reverseLogGroups');
}

export class LabLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.evictions = 0;
    // Sentinel doubly-linked list: head &lt;-&gt; ...most recent to least recent... &lt;-&gt; tail
    this.head = { key: null, val: null, prev: null, next: null };
    this.tail = { key: null, val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key) {
    // TODO: return -1 if missing; else move node to front (after head) and return node.val
    throw new Error('TODO: implement LabLruCache.get');
  }

  put(key, val) {
    // TODO: if key exists, update val and move to front;
    // else create node with BOTH key and val, insert at front, store in map;
    // if map.size &gt; cap, unlink tail.prev, delete its key from map, increment this.evictions
    throw new Error('TODO: implement LabLruCache.put');
  }

  keysMostToLeast() {
    const keys = [];
    let curr = this.head.next;
    while (curr !== this.tail) {
      keys.push(curr.key);
      curr = curr.next;
    }
    return keys;
  }
}
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Task 5: Incident module with 4 real Chapter 3 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Incident 5A: Evaluate billing formula in Reverse Polish Notation (Lesson 3.1)
// Staging symptom: billing totals come back wrong on subtraction and negative division tests
export function evalFormulaRpn(tokens) {
  const st = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop();
      const a = st.pop();
      if (t === '+') st.push(a + b);
      else if (t === '-') st.push(b - a);
      else if (t === '*') st.push(a * b);
      else st.push(Math.floor(a / b));
    } else {
      st.push(Number(t));
    }
  }
  return st[0];
}

// Incident 5B: Validate nested command brackets and compute max nesting depth (Lesson 3.1)
// Staging symptom: worker crashes on deeply nested scripts and accepts malformed trailing input
export function checkNestedCommands(s) {
  const stack = [];
  let maxDepth = 0;
  const pairs = { ')': '(', ']': '[', '}': '{' };

  function walk(i) {
    if (i === s.length) return true;
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      if (stack.length &gt; maxDepth) maxDepth = stack.length;
    } else if (pairs[ch]) {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) return false;
    }
    return walk(i + 1);
  }

  const ok = walk(0);
  return { valid: ok, maxDepth: ok ? maxDepth : 0 };
}

// Incident 5C: Reorder linked audit chain L0-&gt;L1-&gt;...-&gt;Ln into L0-&gt;Ln-&gt;L1-&gt;Ln-1-&gt;... in-place (Lesson 3.3)
// Staging symptom: traversing the returned audit chain hangs in an infinite loop
export function reorderAuditChain(head) {
  if (!head || !head.next) return head;

  // 1. Find middle
  let slow = head;
  let fast = head;
  while (fast.next &amp;&amp; fast.next.next) {
    slow = slow.next;
    fast = fast.next.next;
  }

  // 2. Reverse second half
  let prev = null;
  let curr = slow.next;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  // 3. Interleave first half and reversed second half
  let p1 = head;
  let p2 = prev;
  while (p2) {
    const n1 = p1.next;
    const n2 = p2.next;
    p1.next = p2;
    p2.next = n1;
    p1 = n1;
    p2 = n2;
  }
  return head;
}

// Incident 5D: Fixed-capacity LRU cache for LabFlow room previews (Lesson 3.3)
// Staging symptom: evicted room previews remain reachable and map size drifts past capacity
export class BrokenLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.head = { val: null, prev: null, next: null };
    this.tail = { val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    return node.val;
  }

  put(key, val) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.val = val;
      this._remove(node);
      this._insertFront(node);
      return;
    }
    const node = { val, prev: null, next: null };
    this._insertFront(node);
    this.map.set(key, node);
    if (this.map.size &gt; this.cap) {
      const victim = this.tail.prev;
      this._remove(victim);
      this.map.delete(victim.val);
    }
  }
}
EOF
cat &gt; khoi-dau/lab3.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fromArray,
  toArray,
  validateScriptBrackets,
  normalizeLabPath,
  decodeDeviceCommand,
  daysUntilHotter,
  maxWindowSpikes,
  CircularJobQueue,
  TwoStackQueue,
  shortestLabRoute,
  mergeSortedLogs,
  removeNthLogFromEnd,
  reverseLogGroups,
  LabLruCache,
} from './lab3.mjs';

test('T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed', () =&gt; {
  assert.equal(validateScriptBrackets('{[()]}'), true);
  assert.equal(validateScriptBrackets(''), true);
  assert.equal(validateScriptBrackets('([)]'), false);
  assert.equal(validateScriptBrackets(']'), false);
  assert.equal(validateScriptBrackets('{[()]}['), false);
});

test('T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name', () =&gt; {
  assert.equal(normalizeLabPath('/labs/./iot//../reports/'), '/labs/reports');
  assert.equal(normalizeLabPath('/../../../'), '/');
  assert.equal(normalizeLabPath('/.../room/../sensor'), '/.../sensor');
  assert.equal(normalizeLabPath('/uploads/../../etc/passwd'), '/etc/passwd');
});

test('T1.3 decodeDeviceCommand: nested repeats and multi-digit counts', () =&gt; {
  assert.equal(decodeDeviceCommand('3[a2[c]]'), 'accaccacc');
  assert.equal(decodeDeviceCommand('2[ab]3[x]'), 'ababxxx');
  assert.equal(decodeDeviceCommand('12[p]'), 'pppppppppppp');
  assert.equal(decodeDeviceCommand('init2[ok1[z]]end'), 'initokzokzend');
});

test('T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail', () =&gt; {
  assert.deepEqual(
    daysUntilHotter([28, 31, 35, 33, 30, 34, 38, 32]),
    [1, 1, 4, 2, 1, 1, 0, 0]
  );
  assert.deepEqual(daysUntilHotter([34, 34, 34]), [0, 0, 0]);
  assert.deepEqual(daysUntilHotter([40, 35, 30, 25]), [0, 0, 0, 0]);
  assert.deepEqual(daysUntilHotter([]), []);
});

test('T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n', () =&gt; {
  assert.deepEqual(
    maxWindowSpikes([42, 65, 38, 29, 74, 61, 88, 95], 3),
    [65, 65, 74, 74, 88, 95]
  );
  assert.deepEqual(maxWindowSpikes([-8, -3, -12, -5, -1], 2), [-3, -3, -5, -1]);
  assert.deepEqual(maxWindowSpikes([9, 8, 7, 6], 2), [9, 8, 7]);
  assert.deepEqual(maxWindowSpikes([5, 2, 9], 1), [5, 2, 9]);
  assert.deepEqual(maxWindowSpikes([5, 2, 9], 3), [9]);
  assert.deepEqual(maxWindowSpikes([5, 2], 4), []);
});

test('T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order', () =&gt; {
  const q = new CircularJobQueue(3);
  assert.equal(q.isEmpty(), true);
  assert.equal(q.dequeue(), null);
  assert.equal(q.enqueue('job-1'), true);
  assert.equal(q.enqueue('job-2'), true);
  assert.equal(q.enqueue('job-3'), true);
  assert.equal(q.isFull(), true);
  assert.equal(q.enqueue('job-4'), false);
  assert.equal(q.dequeue(), 'job-1');
  assert.equal(q.enqueue('job-4'), true);
  assert.equal(q.peek(), 'job-2');
  assert.equal(q.size(), 3);
  assert.deepEqual([q.dequeue(), q.dequeue(), q.dequeue(), q.dequeue()], ['job-2', 'job-3', 'job-4', null]);
  assert.equal(q.isEmpty(), true);
});

test('T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count', () =&gt; {
  const q = new TwoStackQueue();
  for (let i = 1; i &lt;= 50; i++) q.push(i);
  assert.equal(q.peek(), 1);
  assert.equal(q.pop(), 1);
  assert.equal(q.pop(), 2);
  for (let i = 51; i &lt;= 100; i++) q.push(i);
  const drained = [1, 2];
  while (!q.empty()) drained.push(q.pop());
  assert.equal(drained.length, 100);
  assert.equal(drained[99], 100);
  assert.equal(q.transferCount, 100);
});

test('T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target', () =&gt; {
  assert.equal(shortestLabRoute([[0, 1], [1, 0]]), 2);
  assert.equal(
    shortestLabRoute([
      [0, 0, 0],
      [1, 1, 0],
      [1, 1, 0],
    ]),
    4
  );
  assert.equal(shortestLabRoute([[1, 0], [0, 0]]), -1);
  assert.equal(shortestLabRoute([[0, 1], [1, 1]]), -1);
  assert.equal(
    shortestLabRoute([
      [0, 1, 0, 0],
      [0, 1, 0, 1],
      [0, 0, 1, 0],
      [1, 1, 0, 0],
    ]),
    5
  );
});

test('T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs', () =&gt; {
  assert.deepEqual(
    toArray(mergeSortedLogs(fromArray([10, 30, 50]), fromArray([20, 30, 60]))),
    [10, 20, 30, 30, 50, 60]
  );
  assert.deepEqual(toArray(mergeSortedLogs(null, fromArray([5, 9]))), [5, 9]);
  assert.deepEqual(toArray(mergeSortedLogs(null, null)), []);
});

test('T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list', () =&gt; {
  assert.deepEqual(toArray(removeNthLogFromEnd(fromArray([10, 20, 30, 40, 50]), 2)), [10, 20, 30, 50]);
  assert.deepEqual(toArray(removeNthLogFromEnd(fromArray([101, 202, 303]), 3)), [202, 303]);
  assert.deepEqual(toArray(removeNthLogFromEnd(fromArray([777]), 1)), []);
});

test('T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail', () =&gt; {
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3, 4, 5]), 2)), [2, 1, 4, 3, 5]);
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3, 4, 5]), 3)), [3, 2, 1, 4, 5]);
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3, 4]), 2)), [2, 1, 4, 3]);
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3]), 1)), [1, 2, 3]);
});

test('T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal', () =&gt; {
  const cache = new LabLruCache(3);
  cache.put('lab:A101', 10);
  cache.put('lab:B204', 20);
  cache.put('lab:C305', 30);
  assert.equal(cache.get('lab:A101'), 10);
  assert.deepEqual(cache.keysMostToLeast(), ['lab:A101', 'lab:C305', 'lab:B204']);
  cache.put('lab:D410', 40);
  assert.equal(cache.get('lab:B204'), -1);
  assert.equal(cache.evictions, 1);
  cache.put('lab:C305', 35);
  assert.equal(cache.evictions, 1);
  assert.equal(cache.get('lab:C305'), 35);
  assert.deepEqual(cache.keysMostToLeast(), ['lab:C305', 'lab:D410', 'lab:A101']);
  assert.equal(cache.map.size, 3);
});
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { fromArray, toArray } from './lab3.mjs';
import {
  evalFormulaRpn,
  checkNestedCommands,
  reorderAuditChain,
  BrokenLruCache,
} from './incident-buggy.mjs';

test('Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division', () =&gt; {
  assert.equal(evalFormulaRpn(['15', '4', '-']), 11);
  assert.equal(evalFormulaRpn(['-9', '2', '/']), -4);
  assert.equal(evalFormulaRpn(['15', '4', '-', '-9', '2', '/', '+']), 7);
});

test('Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener', () =&gt; {
  const deep = '('.repeat(25000) + ')'.repeat(25000);
  assert.deepEqual(checkNestedCommands(deep), { valid: true, maxDepth: 25000 });
  assert.deepEqual(checkNestedCommands('{[()]}['), { valid: false, maxDepth: 0 });
});

test('Incident 5C — reorderAuditChain: interleaves without leaving a cycle', () =&gt; {
  const odd = reorderAuditChain(fromArray([10, 20, 30, 40, 50]));
  assert.deepEqual(toArray(odd, 20), [10, 50, 20, 40, 30]);
  const even = reorderAuditChain(fromArray([10, 20, 30, 40]));
  assert.deepEqual(toArray(even, 20), [10, 40, 20, 30]);
});

test('Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map', () =&gt; {
  const cache = new BrokenLruCache(2);
  cache.put('room:A101', 'ready');
  cache.put('room:B204', 'busy');
  assert.equal(cache.get('room:A101'), 'ready');
  cache.put('room:C305', 'maintenance');
  assert.equal(cache.get('room:B204'), -1);
  assert.equal(cache.get('room:A101'), 'ready');
  assert.equal(cache.map.size, 2);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Task 6: Differential testing (200 trials) + 4 real Chapter 3 benchmarks
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  fromArray,
  toArray,
  daysUntilHotter,
  maxWindowSpikes,
  CircularJobQueue,
  reverseLogGroups,
  LabLruCache,
} from './lab3.mjs';

// Seeded PRNG (mulberry32) so every run tests the exact same 200 random cases
function makeRng(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a = (a + 0x6d2b79f5) &gt;&gt;&gt; 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

function randInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

// --- Brute-force referees ---

function bruteDaysUntilHotter(temps) {
  const ans = new Array(temps.length).fill(0);
  for (let i = 0; i &lt; temps.length; i++) {
    for (let j = i + 1; j &lt; temps.length; j++) {
      if (temps[j] &gt; temps[i]) {
        ans[i] = j - i;
        break;
      }
    }
  }
  return ans;
}

// TODO (Task 6A): implement the O(n * k) brute-force referee for maxWindowSpikes
// Return [] if k &lt;= 0 || k &gt; nums.length; otherwise scan each window [i .. i + k - 1]
function bruteWindowMax(nums, k) {
  throw new Error('TODO: implement bruteWindowMax referee');
}

function bruteReverseGroups(arr, k) {
  const out = arr.slice();
  for (let i = 0; i + k &lt;= out.length; i += k) {
    let l = i;
    let r = i + k - 1;
    while (l &lt; r) {
      const tmp = out[l];
      out[l] = out[r];
      out[r] = tmp;
      l++;
      r--;
    }
  }
  return out;
}

class MapLruReferee {
  constructor(cap) {
    this.cap = cap;
    this.map = new Map();
  }
  get(k) {
    if (!this.map.has(k)) return -1;
    const v = this.map.get(k);
    this.map.delete(k);
    this.map.set(k, v);
    return v;
  }
  put(k, v) {
    if (this.map.has(k)) this.map.delete(k);
    this.map.set(k, v);
    if (this.map.size &gt; this.cap) {
      this.map.delete(this.map.keys().next().value);
    }
  }
}

// TODO (Task 6B): add at least 1 custom edge case of your own to test maxWindowSpikes
const CUSTOM_EDGE_CASES = [
  // Example format: { label: 'all equal negative', nums: [-5, -5, -5, -5], k: 2 }
];

function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. daysUntilHotter
    const n1 = randInt(rng, 0, 35);
    const temps = Array.from({ length: n1 }, () =&gt; randInt(rng, 15, 45));
    assert.deepEqual(daysUntilHotter(temps), bruteDaysUntilHotter(temps), 'daysUntilHotter trial ' + t);

    // 2. maxWindowSpikes
    const n2 = randInt(rng, 1, 35);
    const k2 = randInt(rng, 1, n2);
    const watts = Array.from({ length: n2 }, () =&gt; randInt(rng, -50, 120));
    assert.deepEqual(maxWindowSpikes(watts, k2), bruteWindowMax(watts, k2), 'maxWindowSpikes trial ' + t);

    // 3. reverseLogGroups
    const n3 = randInt(rng, 0, 30);
    const k3 = randInt(rng, 1, Math.max(1, n3 + 2));
    const logs = Array.from({ length: n3 }, (_, idx) =&gt; idx + 1);
    assert.deepEqual(
      toArray(reverseLogGroups(fromArray(logs), k3)),
      bruteReverseGroups(logs, k3),
      'reverseLogGroups trial ' + t
    );

    // 4. LabLruCache vs MapLruReferee
    const cap = randInt(rng, 1, 6);
    const mine = new LabLruCache(cap);
    const ref = new MapLruReferee(cap);
    for (let op = 0; op &lt; 40; op++) {
      const key = 'k' + randInt(rng, 1, 9);
      if (rng() &lt; 0.5) {
        const val = randInt(rng, 1, 999);
        mine.put(key, val);
        ref.put(key, val);
      } else {
        assert.equal(mine.get(key), ref.get(key), 'LabLruCache trial ' + t + ' op ' + op);
      }
      assert.equal(mine.map.size, ref.map.size, 'LabLruCache map size trial ' + t);
    }
  }
  console.log('DIFF-TEST: ' + TRIALS + '/' + TRIALS + ' PASS (4 algorithms verified against referees)');

  assert.ok(CUSTOM_EDGE_CASES.length &gt;= 1, 'Add at least 1 custom edge case in CUSTOM_EDGE_CASES');
  for (const c of CUSTOM_EDGE_CASES) {
    assert.deepEqual(maxWindowSpikes(c.nums, c.k), bruteWindowMax(c.nums, c.k), 'custom: ' + c.label);
  }
  console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

function timeMs(fn) {
  const t0 = performance.now();
  const res = fn();
  return { ms: performance.now() - t0, res };
}

function runBenchmarks() {
  console.log('--- Benchmark 1: Queue Array.shift() vs head++ vs CircularJobQueue ---');
  for (const n of [10000, 100000]) {
    const half = n &gt;&gt; 1;

    const rShift = timeMs(() =&gt; {
      const q = [];
      for (let i = 0; i &lt; half; i++) q.push(i);
      let sum = 0;
      for (let i = 0; i &lt; n; i++) {
        q.push(i);
        sum += q.shift();
      }
      return sum;
    });

    const rHead = timeMs(() =&gt; {
      const q = [];
      let head = 0;
      for (let i = 0; i &lt; half; i++) q.push(i);
      let sum = 0;
      for (let i = 0; i &lt; n; i++) {
        q.push(i);
        sum += q[head++];
      }
      return sum;
    });

    const rRing = timeMs(() =&gt; {
      const q = new CircularJobQueue(half + 2);
      for (let i = 0; i &lt; half; i++) q.enqueue(i);
      let sum = 0;
      for (let i = 0; i &lt; n; i++) {
        q.enqueue(i);
        sum += q.dequeue();
      }
      return sum;
    });

    assert.equal(rShift.res, rHead.res);
    assert.equal(rHead.res, rRing.res);
    console.log(
      'n=' + String(n).padStart(6) +
      ' | shift(): ' + rShift.ms.toFixed(2).padStart(8) + ' ms' +
      ' | head++: ' + rHead.ms.toFixed(2).padStart(6) + ' ms' +
      ' | ring: ' + rRing.ms.toFixed(2).padStart(6) + ' ms'
    );
  }

  console.log('--- Benchmark 2: daysUntilHotter O(n^2) vs Monotonic Stack O(n) (decreasing input) ---');
  const nTemp = 25000;
  const decTemps = Array.from({ length: nTemp }, (_, i) =&gt; nTemp - i);
  const bTemp = timeMs(() =&gt; bruteDaysUntilHotter(decTemps));
  const oTemp = timeMs(() =&gt; daysUntilHotter(decTemps));
  assert.deepEqual(bTemp.res, oTemp.res);
  console.log(
    'n=' + nTemp +
    ' | brute O(n^2): ' + bTemp.ms.toFixed(2).padStart(8) + ' ms' +
    ' | stack O(n): ' + oTemp.ms.toFixed(2).padStart(6) + ' ms'
  );

  console.log('--- Benchmark 3: maxWindowSpikes O(n*k) vs Monotonic Deque O(n) ---');
  const nWin = 30000;
  const kWin = 4000;
  const winData = Array.from({ length: nWin }, (_, i) =&gt; ((i * 1103515245 + 12345) &gt;&gt;&gt; 16) % 10000);
  const bWin = timeMs(() =&gt; bruteWindowMax(winData, kWin));
  const oWin = timeMs(() =&gt; maxWindowSpikes(winData, kWin));
  assert.deepEqual(bWin.res, oWin.res);
  console.log(
    'n=' + nWin + ', k=' + kWin +
    ' | brute O(n*k): ' + bWin.ms.toFixed(2).padStart(8) + ' ms' +
    ' | deque O(n): ' + oWin.ms.toFixed(2).padStart(6) + ' ms'
  );

  console.log('--- Benchmark 4: LRU vs FIFO hit rate + cache-busting scan (capacity=8) ---');
  const cap = 8;
  const lru = new LabLruCache(cap);
  const fifo = new Map();
  let lruHotHits = 0;
  let fifoHotHits = 0;
  const hotKeys = ['hot:0', 'hot:1', 'hot:2', 'hot:3'];
  for (let i = 0; i &lt; 4000; i++) {
    const key = i % 2 === 0 ? hotKeys[(i &gt;&gt; 1) % hotKeys.length] : 'cold:' + i;
    if (lru.get(key) !== -1) {
      if (i % 2 === 0) lruHotHits++;
    } else {
      lru.put(key, i);
    }
    if (fifo.has(key)) {
      if (i % 2 === 0) fifoHotHits++;
    } else {
      fifo.set(key, i);
      if (fifo.size &gt; cap) fifo.delete(fifo.keys().next().value);
    }
  }
  const beforeScan = hotKeys.filter((k) =&gt; lru.get(k) !== -1).length;
  for (let s = 0; s &lt; cap; s++) lru.put('scan:' + s, s);
  const afterScan = hotKeys.filter((k) =&gt; lru.get(k) !== -1).length;
  console.log('Hot requests (2000 total) | LRU hits: ' + lruHotHits + ' | FIFO hits: ' + fifoHotHits);
  console.log('Cache-busting scan (8 one-off keys) | hot keys in LRU before: ' + beforeScan + '/4 | after: ' + afterScan + '/4');
}

runDifferentialTests();
runBenchmarks();
EOF
cd khoi-dau</code></pre>
<p>Check that your Node version is 22+ and inspect the folder layout:</p>
<pre><code class="language-text">khoi-dau/
├── lab3.mjs            # Tasks 1-4: 12 exported functions/classes with TODO stubs + ListNode helpers
├── incident-buggy.mjs  # Task 5: 4 production-style functions/classes with real Chapter 3 bugs
├── lab3.test.mjs       # 12 unit tests for Tasks 1-4 (node:test)
├── incident.test.mjs   # 4 incident tests for Task 5 (node:test)
└── bench.mjs           # Task 6: 200 differential trials + 4 real benchmarks</code></pre>
<p>Run the starter test suite once right now to verify the harness works before writing any code (all 12 tests should fail with <code>TODO</code>):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab3.test.mjs</code></pre>
<div class="out">✖ T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed (1.032042ms)
✖ T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name (0.066875ms)
✖ T1.3 decodeDeviceCommand: nested repeats and multi-digit counts (0.051209ms)
✖ T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail (0.053459ms)
✖ T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n (0.056ms)
✖ T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order (0.096334ms)
✖ T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count (0.063792ms)
✖ T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target (0.204333ms)
✖ T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs (0.151458ms)
✖ T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list (0.116666ms)
✖ T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail (0.119708ms)
✖ T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal (0.093458ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.220625
…</div>
<p><em>Note on timings:</em> every millisecond figure in this lab was measured on the authoring machine (macOS arm64, Node v26.8.1). Your millisecond column will differ depending on CPU and load — judge completion strictly by <code>pass</code>/<code>fail</code> counts and speedup ratios.</p>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Stack matching, path normalization &amp; nested command decoding</h4>
<p><strong>What to build:</strong> implement <code>validateScriptBrackets(s)</code>, <code>normalizeLabPath(rawPath)</code>, and <code>decodeDeviceCommand(encoded)</code> inside <code>lab3.mjs</code>.</p>
<ul>
  <li><code>validateScriptBrackets(s)</code>: check that every <code>(</code>, <code>[</code>, <code>{</code> is closed by the matching type in LIFO order. Ignore any non-bracket characters if present, reject a closing bracket on an empty stack, and return <code>stack.length === 0</code> at the end so unclosed openers like <code>"{[()]}["</code> fail.</li>
  <li><code>normalizeLabPath(rawPath)</code>: split by <code>'/'</code>, skip <code>''</code> and <code>'.'</code>, pop on <code>'..'</code> (only if stack is non-empty — cannot go above root <code>'/'</code>), push every other segment including <code>'...'</code>, and return <code>'/' + stack.join('/')</code>. Notice in test <code>T1.2</code> that <code>/uploads/../../etc/passwd</code> resolves to <code>/etc/passwd</code> — canonicalizing is step 1; in a real Express handler you must still check that the resolved path stays inside your allowed upload root.</li>
  <li><code>decodeDeviceCommand(encoded)</code>: expand strings like <code>"3[a2[c]]"</code> into <code>"accaccacc"</code> and <code>"12[p]"</code> into 12 <code>'p'</code>s. Maintain current string <code>curr</code> and integer repeat counter <code>k</code>; on a digit do <code>k = k * 10 + (ch.charCodeAt(0) - 48)</code>; on <code>'['</code> push <code>[curr, k]</code> and reset both; on <code>']'</code> pop <code>[prev, count]</code> and set <code>curr = prev + curr.repeat(count)</code>.</li>
</ul>
<p><strong>Why this step matters:</strong> this practises all three non-monotonic stack uses from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Lesson 3.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-4-luyen">Lesson 3.4</a>: matching the most recent opener (LC 20), undoing the most recent directory (LC 71), and saving unfinished outer context like a manual call stack (LC 394).</p>
<p><strong>Run and verify:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T1 lab3.test.mjs</code></pre>
<div class="out">✔ T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed (1.033625ms)
✔ T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name (0.1145ms)
✔ T1.3 decodeDeviceCommand: nested repeats and multi-digit counts (0.110042ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.989125</div>
<p><strong>Done when:</strong> <code>--test-name-pattern=T1</code> reports <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>, including <code>"{[()]}["</code> returning <code>false</code> and <code>"12[p]"</code> returning 12 <code>'p'</code> characters (your <code>ms</code> values will differ).</p>

<h4>Task 2 — Monotonic stack &amp; monotonic deque in O(n)</h4>
<p><strong>What to build:</strong> implement <code>daysUntilHotter(temps)</code> and <code>maxWindowSpikes(watts, k)</code> in <code>lab3.mjs</code>.</p>
<ul>
  <li><code>daysUntilHotter(temps)</code>: return an array where <code>ans[i]</code> is the number of days until a <em>strictly warmer</em> temperature (<code>temps[j] &gt; temps[i]</code>), or <code>0</code> if none exists. Keep a decreasing monotonic stack of <strong>indices</strong> (not values!). Before pushing <code>i</code>, pop every waiting index <code>j</code> with <code>temps[i] &gt; temps[j]</code> and record <code>ans[j] = i - j</code>. Each index is pushed once and popped at most once → O(n) amortised time, O(n) space.</li>
  <li><code>maxWindowSpikes(watts, k)</code>: return the maximum of every contiguous window of length <code>k</code> (return <code>[]</code> if <code>k &lt;= 0 || k &gt; watts.length</code>). Keep a decreasing monotonic deque of <strong>indices</strong> backed by an array (or <code>Int32Array</code>) plus <code>head</code> and <code>tail</code> pointers — <strong>never call <code>Array.shift()</code></strong>. For each <code>i</code>: (1) advance <code>head</code> if <code>dq[head] &lt;= i - k</code>; (2) decrement <code>tail</code> while <code>watts[dq[tail - 1]] &lt;= watts[i]</code>; (3) write <code>dq[tail++] = i</code>; (4) once <code>i &gt;= k - 1</code>, push <code>watts[dq[head]]</code> to output.</li>
</ul>
<p><strong>Why this step matters:</strong> monotonic stacks (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Lesson 3.1</a>, LC 739) and monotonic deques (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>, LC 239) are the highest-leverage O(n²) → O(n) patterns in Chapter 3. Storing indices instead of values lets you compute distances (<code>i - j</code>) and evict expired window fronts (<code>dq[head] &lt;= i - k</code>).</p>
<p><strong>Run and verify:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T2 lab3.test.mjs</code></pre>
<div class="out">✔ T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail (1.226042ms)
✔ T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n (0.120541ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.501833</div>
<p><strong>Done when:</strong> <code>--test-name-pattern=T2</code> reports <code>tests 2</code>, <code>pass 2</code>, <code>fail 0</code>, equal temperatures <code>[34, 34, 34]</code> return <code>[0, 0, 0]</code>, negative windows return negative maxima (not <code>0</code>), and neither function uses <code>Array.shift()</code>.</p>

<h4>Task 3 — Circular queue, two-stack queue &amp; 8-direction lab-grid BFS</h4>
<p><strong>What to build:</strong> complete <code>CircularJobQueue</code>, <code>TwoStackQueue</code>, and <code>shortestLabRoute(grid)</code> in <code>lab3.mjs</code>.</p>
<ul>
  <li><code>CircularJobQueue</code> (LC 622): fixed-capacity ring buffer modelled after bounded queues like <code>LLM_LOCAL_HANG_TOI_DA</code> in <code>cuongthai.com</code>'s <code>hangDoi.ts</code>. Track <code>head</code> and <code>count</code> (do not rely on <code>head === tail</code> to distinguish full vs empty!). Compute the write slot as <code>(this.head + this.count) % this.cap</code>; on <code>dequeue()</code> advance <code>this.head = (this.head + 1) % this.cap</code> and decrement <code>count</code>.</li>
  <li><code>TwoStackQueue</code> (LC 232): <code>push(x)</code> appends to <code>inbox</code>; <code>_pourIfNeeded()</code> pours <code>inbox</code> into <code>outbox</code> <strong>only when <code>outbox.length === 0</code></strong>, incrementing <code>this.transferCount</code> on every popped-and-pushed item. Test <code>T3.2</code> pushes 100 items in two batches and asserts <code>q.transferCount === 100</code> — proving every element transfers at most once (O(1) amortised).</li>
  <li><code>shortestLabRoute(grid)</code> (LC 1091): shortest path in cell count from <code>(0, 0)</code> to <code>(n - 1, n - 1)</code> moving in 8 directions across <code>0</code>-cells (<code>1</code> = obstacle), or <code>-1</code> if unreachable. Check blocked start/end first, handle <code>n === 1</code>, mark each cell visited <strong>at enqueue time</strong> (never at dequeue time!), and use an array queue with a monotonic <code>head++</code> pointer. (Full graph algorithms — multi-source BFS, topological sort, Dijkstra — are covered later in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Chapter 7, Lesson 7.2</a>.)</li>
</ul>
<p><strong>Why this step matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a> shows why queue implementation details decide whether your code survives production traffic and OA hidden tests: ring buffers guarantee bounded memory, lazy pouring proves amortised O(1), and marking BFS cells on enqueue prevents duplicate-queue blowups.</p>
<p><strong>Run and verify:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T3 lab3.test.mjs</code></pre>
<div class="out">✔ T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order (1.360834ms)
✔ T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count (0.153209ms)
✔ T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target (0.137542ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.063125</div>
<p><strong>Done when:</strong> <code>--test-name-pattern=T3</code> reports <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>, wrap-around enqueue after dequeue succeeds on <code>CircularJobQueue</code>, <code>TwoStackQueue.transferCount</code> equals exactly <code>100</code>, and blocked-start grids return <code>-1</code>.</p>

<h4>Task 4 — Linked list pointer discipline &amp; from-scratch LRU cache</h4>
<p><strong>What to build:</strong> implement <code>mergeSortedLogs(a, b)</code>, <code>removeNthLogFromEnd(head, n)</code>, <code>reverseLogGroups(head, k)</code>, and <code>LabLruCache</code> in <code>lab3.mjs</code>.</p>
<ul>
  <li><code>mergeSortedLogs(a, b)</code> (LC 21): use a dummy head and <code>tail</code> pointer, pick <code>a</code> when <code>a.val &lt;= b.val</code> (stable merge), and attach the remaining non-null list in O(1).</li>
  <li><code>removeNthLogFromEnd(head, n)</code> (LC 19): place a dummy node before <code>head</code>, start both <code>fast</code> and <code>slow</code> at <code>dummy</code>, advance <code>fast</code> by <code>n + 1</code> steps so <code>slow</code> stops right before the target node, then set <code>slow.next = slow.next.next</code> and return <code>dummy.next</code>. Both deleting <code>head</code> (<code>[101, 202, 303], n = 3</code>) and deleting a single node (<code>[777], n = 1</code>) work without special <code>if</code> branches.</li>
  <li><code>reverseLogGroups(head, k)</code> (LC 25): walk the list in chunks of <code>k</code> full nodes starting from a dummy node. If fewer than <code>k</code> nodes remain, leave that short tail untouched and stop; otherwise reverse the <code>k</code> nodes in place and re-link the reversed block cleanly between the node before it and the rest of the list (O(n) time, O(1) extra space; see Hint 3 if you get stuck on pointer order).</li>
  <li><code>LabLruCache</code> (LC 146): combine <code>this.map</code> (key → node) with the pre-wired sentinel doubly-linked list (<code>this.head &lt;-&gt; ... &lt;-&gt; this.tail</code>). Write private helpers <code>_remove(node)</code> and <code>_insertFront(node)</code>. On <code>get(key)</code>: return <code>-1</code> if absent; else move the node to the front and return <code>node.val</code>. On <code>put(key, val)</code>: if present, update <code>val</code> and move to front (no eviction!); if new, create a node storing <strong>both <code>key</code> and <code>val</code></strong>, insert at front, add to <code>map</code>, and if <code>map.size &gt; cap</code> unlink <code>this.tail.prev</code>, delete <code>victim.key</code> from <code>map</code>, and increment <code>this.evictions</code>.</li>
</ul>
<p><strong>Why this step matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Lesson 3.3</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-4-luyen">Lesson 3.4</a> distill nearly every linked-list interview into four pointer moves: dummy head, <code>n + 1</code> gap, in-place reversal with saved <code>next</code>, and <code>Map</code> + doubly-linked list for O(1) LRU.</p>
<p><strong>Run and verify:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T4 lab3.test.mjs</code></pre>
<div class="out">✔ T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs (0.911084ms)
✔ T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list (0.104875ms)
✔ T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail (0.0975ms)
✔ T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal (0.1535ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.659875</div>
<p><strong>Done when:</strong> <code>--test-name-pattern=T4</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, and running the full <code>node --test --test-reporter=spec lab3.test.mjs</code> reports 12/12 passing.</p>

<h4>Task 5 — Incident debugging: diagnose and patch 4 real Chapter 3 failures</h4>
<p><strong>What went wrong on staging:</strong> four alerts fired in LabFlow's staging environment — billing formulas returned wrong negative totals, a deeply nested IoT script crashed the worker process with a stack overflow, an audit chain hung an endpoint in an infinite loop, and the room-preview cache kept serving evicted entries while leaking memory. All 4 buggy implementations live in <code>incident-buggy.mjs</code>.</p>
<p><strong>Step 1 — reproduce the 4 failures first:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✖ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.868917ms)
✖ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (1.947833ms)
✖ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.150709ms)
✖ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.20725ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.675208
…
✖ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.868917ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  -11 !== 11
…
✖ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (1.947833ms)
  RangeError: Maximum call stack size exceeded
…
✖ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.150709ms)
  Error: Cycle detected while traversing linked list (exceeded 20 steps)
…
✖ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.20725ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  'busy' !== -1</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the trace</span><span class="lz-d">Match each failing test to its symptom: <code>-11 !== 11</code> (5A), <code>RangeError: Maximum call stack size exceeded</code> (5B), <code>Cycle detected</code> (5C), <code>'busy' !== -1</code> (5D).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the broken invariant</span><span class="lz-d">Inspect each failing function in <code>incident-buggy.mjs</code>, trace both the first failing assertion and the remaining checks inside the same test (several functions hide a second bug!), and pinpoint the broken invariant.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Patch cleanly</span><span class="lz-d">Fix all 4 bugs directly in <code>incident-buggy.mjs</code> without changing <code>incident.test.mjs</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify &amp; log root causes</span><span class="lz-d">Turn <code>incident.test.mjs</code> 4/4 green and record 1–2 sentences per bug in <code>NOTES.md</code>.</span></div>
</div>

<p><strong>Why this step matters:</strong> these 4 staging alerts mirror classic real-world failure classes from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Lesson 3.1</a> (RPN expression evaluation edge cases and deep-nesting stack-overflow DoS like CVE-2020-36518) and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Lesson 3.3</a> (in-place linked-list corruption and broken LRU cache invariants). Diagnosing them yourself — including any second-layer bug hidden behind the first failing assertion — is what Task 5 tests.</p>
<p><strong>Step 2 — after patching <code>incident-buggy.mjs</code>, re-run:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✔ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.444333ms)
✔ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (2.892875ms)
✔ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.136958ms)
✔ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.110834ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.189625</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code> without editing <code>incident.test.mjs</code>, and you have written the 4 root causes in <code>NOTES.md</code>.</p>

<h4>Task 6 — Differential testing (200 trials) &amp; 4 real performance benchmarks</h4>
<p><strong>What to build:</strong> open <code>bench.mjs</code> and complete the two <code>TODO</code> blocks:</p>
<ol>
  <li>Implement the straightforward O(n·k) brute-force referee <code>bruteWindowMax(nums, k)</code> (return <code>[]</code> if <code>k &lt;= 0 || k &gt; nums.length</code>; otherwise scan each window <code>[i .. i + k - 1]</code> for its max).</li>
  <li>Add at least 1 custom edge case of your own to <code>CUSTOM_EDGE_CASES</code> (for example, all-equal negative numbers or strictly decreasing values that exercise front eviction on every step).</li>
</ol>
<p><strong>Why this step matters:</strong> hand-picked unit tests easily miss subtle off-by-one bugs. Differential testing against brute-force referees (including comparing your hand-built <code>LabLruCache</code> against JavaScript's built-in <code>Map</code> delete-and-set LRU across 200 × 40 = 8,000 random operations!) catches edge cases automatically, and the 4 benchmarks let you witness the exact V8 <code>Array.shift()</code> cliff (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>), monotonic O(n²) → O(n) speedups, and LRU vs FIFO + cache-busting scan (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Lesson 3.3</a>) on your own CPU.</p>
<p><strong>Run and inspect the live numbers:</strong></p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Queue Array.shift() vs head++ vs CircularJobQueue ---
n= 10000 | shift():     5.47 ms | head++:   0.39 ms | ring:   0.63 ms
n=100000 | shift():   832.49 ms | head++:   1.68 ms | ring:   1.62 ms
--- Benchmark 2: daysUntilHotter O(n^2) vs Monotonic Stack O(n) (decreasing input) ---
n=25000 | brute O(n^2):   189.61 ms | stack O(n):   0.68 ms
--- Benchmark 3: maxWindowSpikes O(n*k) vs Monotonic Deque O(n) ---
n=30000, k=4000 | brute O(n*k):   107.57 ms | deque O(n):   0.44 ms
--- Benchmark 4: LRU vs FIFO hit rate + cache-busting scan (capacity=8) ---
Hot requests (2000 total) | LRU hits: 1996 | FIFO hits: 1000
Cache-busting scan (8 one-off keys) | hot keys in LRU before: 4/4 | after: 0/4</div>
<p>Look closely at those real numbers (measured on macOS arm64, Node v26.8.1 — your millisecond numbers will vary, while the hit counts and ratios remain consistent): at <code>n = 100,000</code> (50,000 items queued), <code>Array.shift()</code> explodes to <code>832.49 ms</code> while <code>head++</code> (<code>1.68 ms</code>) and <code>CircularJobQueue</code> (<code>1.62 ms</code>) stay under 2 ms — roughly <strong>500× faster</strong>. Monotonic stack beats brute-force by ~279× on decreasing temperatures, monotonic deque beats brute-force by ~244×, and LRU nearly doubles FIFO hot-key hits (<code>1996</code> vs <code>1000</code>) — yet a single scan of 8 one-off keys flushes all 4 hot keys straight out (<code>4/4 → 0/4</code>).</p>
<p><strong>Done when:</strong> <code>node bench.mjs</code> exits 0, prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: … PASS</code>, and you have recorded your short answers in <code>NOTES.md</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting <code>Array.shift()</code> because small unit tests pass in 1 ms.</strong> V8's left-trimming optimisation hides the O(n) cost of <code>shift()</code> until the queue grows past roughly 12,000–16,000 elements. Above that cliff, every <code>shift()</code> re-indexes the backing array and turns an O(n) BFS or sliding window into O(n²) — as Benchmark 1 proves (<code>5.47 ms</code> at 10k jumping to <code>832.49 ms</code> at 100k). Always use a monotonic <code>head++</code> pointer or a ring buffer whenever a JS queue can grow large.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>slow.next = null</code> or losing <code>next</code> while rewiring linked lists.</strong> Overwriting <code>curr.next = prev</code> before saving <code>const next = curr.next</code> drops the rest of the list silently, and omitting <code>slow.next = null</code> in Reorder List (Incident 5C) leaves the middle node pointing back into the interleaved tail, creating an infinite cycle. Always draw 3–4 nodes and trace every arrow before typing.</p></div>
<ul>
  <li><strong>Symptom:</strong> RPN evaluates <code>['15', '4', '-']</code> as <code>-11</code>, <code>['-9', '2', '/']</code> as <code>-5</code>, or <code>['-1', '2', '/']</code> as <code>-0</code>. <strong>Cause:</strong> the first <code>pop()</code> is the <em>right</em> operand <code>b</code>, not <code>a</code>; <code>Math.floor(-4.5)</code> rounds down to <code>-5</code> instead of truncating toward zero; and <code>Math.trunc(-1 / 2)</code> returns <code>-0</code>, which fails <code>assert.equal(..., 0)</code> under <code>node:assert/strict</code>. <strong>Fix:</strong> compute <code>a - b</code> and <code>Math.trunc(a / b) || 0</code>.</li>
  <li><strong>Symptom:</strong> bracket validator returns <code>true</code> on <code>"{[()]}["</code> or throws <code>RangeError: Maximum call stack size exceeded</code> on 25,000 nested brackets. <strong>Cause:</strong> returning <code>true</code> without checking <code>stack.length === 0</code>, or recursing one stack frame per character. <strong>Fix:</strong> iterate with an explicit array stack and return <code>stack.length === 0</code>.</li>
  <li><strong>Symptom:</strong> <code>daysUntilHotter([34, 34, 34])</code> returns <code>[1, 1, 0]</code> instead of <code>[0, 0, 0]</code>. <strong>Cause:</strong> using <code>&gt;=</code> instead of <code>&gt;</code> when the problem asks for <em>strictly</em> warmer. <strong>Fix:</strong> verify tie rules deliberately before choosing <code>&gt;</code> vs <code>&gt;=</code>.</li>
  <li><strong>Symptom:</strong> <code>maxWindowSpikes</code> returns wrong maxima or crashes on negative numbers. <strong>Cause:</strong> storing values instead of indices (cannot tell when the front left the window <code>dq[head] &lt;= i - k</code>) or initializing window max to <code>0</code>. <strong>Fix:</strong> always store indices in the monotonic deque and initialize brute-force max to <code>nums[i]</code>.</li>
  <li><strong>Symptom:</strong> <code>TwoStackQueue.transferCount</code> is far larger than <code>100</code> (or FIFO order breaks). <strong>Cause:</strong> pouring <code>inbox</code> into <code>outbox</code> on every <code>pop()</code>/<code>peek()</code> instead of only when <code>outbox</code> is empty. <strong>Fix:</strong> guard the pour loop with <code>if (this.outbox.length === 0)</code>.</li>
  <li><strong>Symptom:</strong> <code>LabLruCache</code> behaves like FIFO or leaks keys in <code>map</code>. <strong>Cause:</strong> forgetting to move the node to the front on <code>get()</code> / update-<code>put()</code>, or storing only <code>val</code> in the node so eviction deletes the wrong key from <code>map</code>. <strong>Fix:</strong> move to front on every access, store <code>{ key, val, prev, next }</code>, and delete <code>victim.key</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task on your own first. Open one hint layer at a time if you get stuck for more than 10 minutes.</p>
<details><summary>Hint 1 — Guiding trace questions for Tasks 1–6</summary>
<ul>
  <li><strong>Task 1:</strong> trace <code>"12[a2[b]]"</code> character by character — what breaks if you only read single-digit counts, and what unfinished outer state must be saved the moment you hit <code>'['</code>? For <code>normalizeLabPath</code>, trace <code>"/a/./b/../../c/"</code> and <code>"/..."</code> on a stack.</li>
  <li><strong>Task 2:</strong> if you stored raw values instead of indices, how could you compute the day wait or detect when the front element slid past <code>i - k</code>? Trace <code>[34, 34, 34]</code> to verify whether ties should pop or stay.</li>
  <li><strong>Task 3:</strong> draw a 3-slot ring buffer after <code>enqueue×3, dequeue×2, enqueue×2</code> — why is <code>head === tail</code> ambiguous without <code>count</code>? In <code>TwoStackQueue</code>, ask what happens to FIFO order if you pour while <code>outbox</code> is still non-empty. In <code>shortestLabRoute</code>, draw a 2×2 open grid to see why marking <code>visited</code> on dequeue enqueues <code>(1, 1)</code> twice.</li>
  <li><strong>Task 4:</strong> draw a 5-node list with <code>k = 2</code>: before reversing a full block of <code>k</code> nodes, which two neighbor nodes outside the block must you record so the chain never breaks, and which node becomes the block's new tail? In <code>LabLruCache</code>, once you reach <code>tail.prev</code> in O(1), what extra field must live on that node so you can also delete it from <code>Map</code> in O(1)?</li>
  <li><strong>Task 5 (diagnostic checklist):</strong> read <em>every</em> assertion in each test of <code>incident.test.mjs</code>, not just the first line that threw:
    <ul>
      <li><em>5A:</em> on <code>['15', '4', '-']</code>, which popped number is the left operand? Then check how JS division rounds negative quotients like <code>-9 / 2</code> and <code>-1 / 2</code>.</li>
      <li><em>5B:</em> how many call-stack frames does <code>walk(0)</code> allocate for 50,000 characters, and when <code>"{[()]}["</code> reaches the end of the string, what is still sitting in <code>stack</code>?</li>
      <li><em>5C:</em> draw <code>[10, 20, 30, 40, 50]</code> right after finding <code>slow</code> (<code>30</code>) and reversing the second half (<code>50 → 40 → null</code>) — what does <code>30.next</code> still point to when interleaving begins?</li>
      <li><em>5D:</em> trace <code>put(A), put(B), get(A), put(C)</code> across both the linked list and <code>this.map</code> — why did <code>B</code> stay in cache, and what argument did <code>this.map.delete(...)</code> actually receive?</li>
    </ul>
  </li>
  <li><strong>Task 6:</strong> test your <code>bruteWindowMax</code> mentally on <code>[-5, -5, -5, -5]</code> (avoid initializing max to <code>0</code>!). For <code>NOTES.md</code>, count the maximum number of times one item can travel <code>inbox → outbox</code>, and trace the 8 slots of LRU vs FIFO across the first 20 requests of Benchmark 4.</li>
</ul>
</details>
<details><summary>Hint 2 — Root causes of all 4 staging incidents in Task 5</summary>
<ul>
  <li><strong>Incident 5A (<code>evalFormulaRpn</code>):</strong> two bugs in one function — <code>b - a</code> reverses subtraction (must be <code>a - b</code>), and <code>Math.floor(a / b)</code> rounds negative quotients downward (<code>-9 / 2 → -5</code>) instead of truncating toward zero (<code>Math.trunc(a / b) || 0 → -4</code>, where <code>|| 0</code> also normalizes <code>-0</code> from quotients like <code>-1 / 2</code> to <code>0</code>).</li>
  <li><strong>Incident 5B (<code>checkNestedCommands</code>):</strong> two bugs — recursive <code>walk(i + 1)</code> blows Node's call stack at 25,000 nested frames (replace with a <code>for</code> loop using the explicit array <code>stack</code>), and returning <code>true</code> at end-of-string misses unclosed openers (must check <code>stack.length === 0</code>).</li>
  <li><strong>Incident 5C (<code>reorderAuditChain</code>):</strong> after finding the middle <code>slow</code>, the code reverses <code>slow.next</code> without setting <code>slow.next = null</code>. The old middle node still points into the reversed tail, closing a cycle during interleaving.</li>
  <li><strong>Incident 5D (<code>BrokenLruCache</code>):</strong> two bugs — <code>get(key)</code> never moves the hit node to the front (turning LRU into FIFO), and nodes omit <code>key</code> so eviction calls <code>this.map.delete(victim.val)</code> instead of <code>this.map.delete(victim.key)</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution pointer wiring for <code>reverseLogGroups</code> &amp; <code>LabLruCache</code></summary>
<p><strong>Pointer order in <code>reverseLogGroups(head, k)</code>:</strong> start with <code>before = dummy</code>. Inside the outer loop, find <code>kth</code> by stepping <code>k</code> times from <code>before</code>; if <code>kth === null</code>, break. Save <code>const after = kth.next; const first = before.next;</code>. Reverse while <code>curr !== after</code> starting with <code>let prev = after; let curr = first;</code> (so the old head <code>first</code> automatically links to the next group!). Finally re-attach <code>before.next = kth; before = first;</code>.</p>
<p><strong>Doubly-linked helpers in <code>LabLruCache</code>:</strong> because <code>this.head</code> and <code>this.tail</code> are permanent sentinels, removing any real node is always two lines without null checks: <code>node.prev.next = node.next; node.next.prev = node.prev;</code>. Inserting right after <code>head</code> is four lines: <code>node.next = this.head.next; node.prev = this.head; this.head.next.prev = node; this.head.next = node;</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Stack matching, path normalization &amp; command decoding</td><td>1.5</td><td><code>--test-name-pattern=T1 lab3.test.mjs</code> passes 3/3 (including unclosed opener, <code>...</code> segment, multi-digit <code>12[p]</code>)</td></tr>
<tr><td>Task 2 — Monotonic stack &amp; shift-free monotonic deque</td><td>1.5</td><td><code>--test-name-pattern=T2 lab3.test.mjs</code> passes 2/2; O(n) single pass; zero calls to <code>Array.shift()</code></td></tr>
<tr><td>Task 3 — Ring buffer, two-stack queue &amp; 8-direction BFS</td><td>1.5</td><td><code>--test-name-pattern=T3 lab3.test.mjs</code> passes 3/3; <code>transferCount === 100</code>; visited marked on enqueue</td></tr>
<tr><td>Task 4 — Dummy-head lists, in-place k-group reversal &amp; from-scratch LRU</td><td>2</td><td><code>--test-name-pattern=T4 lab3.test.mjs</code> passes 4/4; O(1) extra space for list ops; doubly-linked list + Map storing <code>key</code></td></tr>
<tr><td>Task 5 — Diagnose &amp; fix all 4 staging incidents (5A–5D)</td><td>2</td><td><code>incident.test.mjs</code> passes 4/4 without editing the test file; root causes written clearly in <code>NOTES.md</code></td></tr>
<tr><td>Task 6 — Brute referee, 200 differential trials, custom edge case &amp; benchmark notes</td><td>1.5</td><td><code>node bench.mjs</code> prints <code>200/200 PASS</code> + <code>CUSTOM-EDGE</code> pass + 4 benchmarks; <code>NOTES.md</code> explains amortised transfer &amp; LRU scan flush</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full suite <code>tests 16 / pass 16 / fail 0</code> + <code>node bench.mjs</code> exit code 0 + complete <code>NOTES.md</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code against the reference below only after your own tests pass (or after you have worked through all 3 hint layers). Pay attention to <em>why</em> each invariant is written the way it is.</p>
<p><strong>1. Complete <code>lab3.mjs</code> (Tasks 1–4):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 3: Stacks, Queues &amp; Linked Lists)
// Run tests: node --test --test-reporter=spec lab3.test.mjs

export class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

export function fromArray(arr) {
  const dummy = new ListNode(0);
  let tail = dummy;
  for (const v of arr) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
}

export function toArray(head, maxSteps = 100000) {
  const out = [];
  let curr = head;
  let steps = 0;
  while (curr !== null) {
    if (steps &gt;= maxSteps) {
      throw new Error('Cycle detected while traversing linked list (exceeded ' + maxSteps + ' steps)');
    }
    out.push(curr.val);
    curr = curr.next;
    steps++;
  }
  return out;
}

// --- Task 1: Stack Matching, Path Normalization &amp; Nested Command Decoding ---

export function validateScriptBrackets(s) {
  const stack = [];
  const match = { ')': '(', ']': '[', '}': '{' };
  for (let i = 0; i &lt; s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (match[ch]) {
      if (stack.length === 0 || stack.pop() !== match[ch]) return false;
    }
  }
  return stack.length === 0;
}

export function normalizeLabPath(rawPath) {
  const stack = [];
  const parts = rawPath.split('/');
  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (stack.length &gt; 0) stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function decodeDeviceCommand(encoded) {
  const stack = [];
  let curr = '';
  let k = 0;
  for (let i = 0; i &lt; encoded.length; i++) {
    const ch = encoded[i];
    if (ch &gt;= '0' &amp;&amp; ch &lt;= '9') {
      k = k * 10 + (ch.charCodeAt(0) - 48);
    } else if (ch === '[') {
      stack.push([curr, k]);
      curr = '';
      k = 0;
    } else if (ch === ']') {
      const [prev, count] = stack.pop();
      curr = prev + curr.repeat(count);
    } else {
      curr += ch;
    }
  }
  return curr;
}

// --- Task 2: Monotonic Stack &amp; Monotonic Deque (O(n) Amortised) ---

export function daysUntilHotter(temps) {
  const ans = new Array(temps.length).fill(0);
  const stack = []; // indices waiting for a strictly warmer day; temps strictly/weakly decreasing bottom-&gt;top
  for (let i = 0; i &lt; temps.length; i++) {
    while (stack.length &gt; 0 &amp;&amp; temps[i] &gt; temps[stack[stack.length - 1]]) {
      const j = stack.pop();
      ans[j] = i - j;
    }
    stack.push(i);
  }
  return ans;
}

export function maxWindowSpikes(watts, k) {
  if (k &lt;= 0 || k &gt; watts.length) return [];
  const n = watts.length;
  const dq = new Int32Array(n); // ring-free monotonic deque backed by typed array with head/tail pointers
  let head = 0;
  let tail = 0;
  const out = [];

  for (let i = 0; i &lt; n; i++) {
    // 1. Evict front index if it slid out of window [i - k + 1 .. i]
    if (head &lt; tail &amp;&amp; dq[head] &lt;= i - k) head++;
    // 2. Pop from back while older values are &lt;= current value (they can never win again)
    while (head &lt; tail &amp;&amp; watts[dq[tail - 1]] &lt;= watts[i]) tail--;
    // 3. Push current index to back
    dq[tail++] = i;
    // 4. Record max once first full window of size k is formed
    if (i &gt;= k - 1) out.push(watts[dq[head]]);
  }
  return out;
}

// --- Task 3: Circular Queue, Two-Stack Queue &amp; 8-Direction Grid BFS ---

export class CircularJobQueue {
  constructor(capacity) {
    this.cap = capacity;
    this.buf = new Array(capacity);
    this.head = 0;
    this.count = 0;
  }

  enqueue(job) {
    if (this.count === this.cap) return false;
    const tail = (this.head + this.count) % this.cap;
    this.buf[tail] = job;
    this.count++;
    return true;
  }

  dequeue() {
    if (this.count === 0) return null;
    const job = this.buf[this.head];
    this.buf[this.head] = undefined;
    this.head = (this.head + 1) % this.cap;
    this.count--;
    return job;
  }

  peek() {
    if (this.count === 0) return null;
    return this.buf[this.head];
  }

  size() {
    return this.count;
  }

  isEmpty() {
    return this.count === 0;
  }

  isFull() {
    return this.count === this.cap;
  }
}

export class TwoStackQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
    this.transferCount = 0;
  }

  push(x) {
    this.inbox.push(x);
  }

  _pourIfNeeded() {
    if (this.outbox.length === 0) {
      while (this.inbox.length &gt; 0) {
        this.outbox.push(this.inbox.pop());
        this.transferCount++;
      }
    }
  }

  pop() {
    this._pourIfNeeded();
    if (this.outbox.length === 0) return null;
    return this.outbox.pop();
  }

  peek() {
    this._pourIfNeeded();
    if (this.outbox.length === 0) return null;
    return this.outbox[this.outbox.length - 1];
  }

  empty() {
    return this.inbox.length === 0 &amp;&amp; this.outbox.length === 0;
  }
}

export function shortestLabRoute(grid) {
  const n = grid.length;
  if (n === 0 || grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;
  if (n === 1) return 1;

  const dirs = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  const visited = Array.from({ length: n }, () =&gt; new Uint8Array(n));
  const qr = [];
  const qc = [];
  const qd = [];
  let head = 0;

  visited[0][0] = 1;
  qr.push(0);
  qc.push(0);
  qd.push(1);

  while (head &lt; qr.length) {
    const r = qr[head];
    const c = qc[head];
    const d = qd[head];
    head++;

    for (let k = 0; k &lt; dirs.length; k++) {
      const nr = r + dirs[k][0];
      const nc = c + dirs[k][1];
      if (nr &lt; 0 || nr &gt;= n || nc &lt; 0 || nc &gt;= n) continue;
      if (grid[nr][nc] === 1 || visited[nr][nc] === 1) continue;
      if (nr === n - 1 &amp;&amp; nc === n - 1) return d + 1;
      visited[nr][nc] = 1; // mark on enqueue so no cell enters the queue twice
      qr.push(nr);
      qc.push(nc);
      qd.push(d + 1);
    }
  }
  return -1;
}

// --- Task 4: Linked List Pointer Discipline &amp; From-Scratch LRU Cache ---

export function mergeSortedLogs(a, b) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (a !== null &amp;&amp; b !== null) {
    if (a.val &lt;= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}

export function removeNthLogFromEnd(head, n) {
  if (n &lt;= 0 || head === null) return head;
  const dummy = new ListNode(0, head);
  let fast = dummy;
  let slow = dummy;
  for (let i = 0; i &lt;= n; i++) {
    if (fast === null) return head;
    fast = fast.next;
  }
  while (fast !== null) {
    fast = fast.next;
    slow = slow.next;
  }
  slow.next = slow.next.next;
  return dummy.next;
}

export function reverseLogGroups(head, k) {
  if (k &lt;= 1 || head === null) return head;
  const dummy = new ListNode(0, head);
  let before = dummy;

  while (true) {
    let kth = before;
    for (let i = 0; i &lt; k &amp;&amp; kth !== null; i++) {
      kth = kth.next;
    }
    if (kth === null) break;

    const after = kth.next;
    const first = before.next;
    let prev = after;
    let curr = first;
    while (curr !== after) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }
    before.next = kth;
    before = first;
  }
  return dummy.next;
}

export class LabLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.evictions = 0;
    this.head = { key: null, val: null, prev: null, next: null };
    this.tail = { key: null, val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    this._remove(node);
    this._insertFront(node);
    return node.val;
  }

  put(key, val) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.val = val;
      this._remove(node);
      this._insertFront(node);
      return;
    }
    const node = { key, val, prev: null, next: null };
    this._insertFront(node);
    this.map.set(key, node);
    if (this.map.size &gt; this.cap) {
      const victim = this.tail.prev;
      this._remove(victim);
      this.map.delete(victim.key);
      this.evictions++;
    }
  }

  keysMostToLeast() {
    const keys = [];
    let curr = this.head.next;
    while (curr !== this.tail) {
      keys.push(curr.key);
      curr = curr.next;
    }
    return keys;
  }
}</code></pre>
<p><strong>2. Complete patched <code>incident-buggy.mjs</code> (Task 5):</strong></p>
<pre><code class="language-javascript">// LabFlow — Task 5: Fixed incident module (all 4 Chapter 3 bugs resolved)
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Fix 5A: preserve operand order (a - b), truncate division toward zero, and normalize -0 to 0
export function evalFormulaRpn(tokens) {
  const st = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop();
      const a = st.pop();
      if (t === '+') st.push(a + b);
      else if (t === '-') st.push(a - b);
      else if (t === '*') st.push(a * b);
      else st.push(Math.trunc(a / b) || 0);
    } else {
      st.push(Number(t));
    }
  }
  return st[0];
}

// Fix 5B: iterative explicit stack (no call-stack overflow at depth 25,000) + verify stack empty at end
export function checkNestedCommands(s) {
  const stack = [];
  let maxDepth = 0;
  const pairs = { ')': '(', ']': '[', '}': '{' };

  for (let i = 0; i &lt; s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      if (stack.length &gt; maxDepth) maxDepth = stack.length;
    } else if (pairs[ch]) {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) {
        return { valid: false, maxDepth: 0 };
      }
    }
  }
  const ok = stack.length === 0;
  return { valid: ok, maxDepth: ok ? maxDepth : 0 };
}

// Fix 5C: cut first half (slow.next = null) before reversing second half so interleaving creates no cycle
export function reorderAuditChain(head) {
  if (!head || !head.next) return head;

  let slow = head;
  let fast = head;
  while (fast.next &amp;&amp; fast.next.next) {
    slow = slow.next;
    fast = fast.next.next;
  }

  let prev = null;
  let curr = slow.next;
  slow.next = null; // CRITICAL: detach first half so the tail ends at null instead of forming a cycle
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  let p1 = head;
  let p2 = prev;
  while (p2) {
    const n1 = p1.next;
    const n2 = p2.next;
    p1.next = p2;
    p2.next = n1;
    p1 = n1;
    p2 = n2;
  }
  return head;
}

// Fix 5D: refresh recency on get() + store key inside each node so eviction deletes victim.key from Map
export class BrokenLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.head = { key: null, val: null, prev: null, next: null };
    this.tail = { key: null, val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    this._remove(node);
    this._insertFront(node);
    return node.val;
  }

  put(key, val) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.val = val;
      this._remove(node);
      this._insertFront(node);
      return;
    }
    const node = { key, val, prev: null, next: null };
    this._insertFront(node);
    this.map.set(key, node);
    if (this.map.size &gt; this.cap) {
      const victim = this.tail.prev;
      this._remove(victim);
      this.map.delete(victim.key);
    }
  }
}</code></pre>
<p><strong>3. Completed <code>bruteWindowMax</code> and <code>CUSTOM_EDGE_CASES</code> in <code>bench.mjs</code> (Task 6):</strong></p>
<pre><code class="language-javascript">function bruteWindowMax(nums, k) {
  if (k &lt;= 0 || k &gt; nums.length) return [];
  const out = [];
  for (let i = 0; i + k &lt;= nums.length; i++) {
    let mx = nums[i];
    for (let j = i + 1; j &lt; i + k; j++) {
      if (nums[j] &gt; mx) mx = nums[j];
    }
    out.push(mx);
  }
  return out;
}

const CUSTOM_EDGE_CASES = [
  { label: 'all equal negative', nums: [-5, -5, -5, -5], k: 2 },
  { label: 'strictly decreasing eviction', nums: [50, 40, 30, 20, 10], k: 3 },
];</code></pre>
<p><strong>4. Verified output of the full test suite (<code>node --test --test-reporter=spec lab3.test.mjs incident.test.mjs</code>):</strong></p>
<div class="out">✔ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.4605ms)
✔ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (3.515209ms)
✔ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.168667ms)
✔ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.182667ms)
✔ T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed (1.241542ms)
✔ T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name (0.147ms)
✔ T1.3 decodeDeviceCommand: nested repeats and multi-digit counts (0.131167ms)
✔ T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail (0.495166ms)
✔ T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n (0.129375ms)
✔ T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order (0.140916ms)
✔ T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count (0.155958ms)
✔ T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target (0.160958ms)
✔ T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs (0.161958ms)
✔ T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list (0.217417ms)
✔ T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail (0.112375ms)
✔ T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal (0.144458ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.963584</div>
<p><strong>5. Verified output of <code>node bench.mjs</code> (measured on macOS arm64, Node v26.8.1):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Queue Array.shift() vs head++ vs CircularJobQueue ---
n= 10000 | shift():     5.47 ms | head++:   0.39 ms | ring:   0.63 ms
n=100000 | shift():   832.49 ms | head++:   1.68 ms | ring:   1.62 ms
--- Benchmark 2: daysUntilHotter O(n^2) vs Monotonic Stack O(n) (decreasing input) ---
n=25000 | brute O(n^2):   189.61 ms | stack O(n):   0.68 ms
--- Benchmark 3: maxWindowSpikes O(n*k) vs Monotonic Deque O(n) ---
n=30000, k=4000 | brute O(n*k):   107.57 ms | deque O(n):   0.44 ms
--- Benchmark 4: LRU vs FIFO hit rate + cache-busting scan (capacity=8) ---
Hot requests (2000 total) | LRU hits: 1996 | FIFO hits: 1000
Cache-busting scan (8 one-off keys) | hot keys in LRU before: 4/4 | after: 0/4</div>
<p><strong>6. Sample <code>NOTES.md</code> (Tasks 5–6):</strong></p>
<div class="note-ct">
<ul>
  <li><strong>Incident 5A (<code>evalFormulaRpn</code>):</strong> subtraction evaluated <code>b - a</code> instead of <code>a - b</code> (the first <code>pop()</code> is the right operand <code>b</code>), and division used <code>Math.floor(a / b)</code> which rounds negative quotients toward −∞ (<code>-9 / 2 → -5</code>) instead of truncating toward zero (<code>Math.trunc(a / b) || 0 → -4</code>, which also normalizes <code>-0</code> to <code>0</code>).</li>
  <li><strong>Incident 5B (<code>checkNestedCommands</code>):</strong> recursive <code>walk(i + 1)</code> pushes one JS call frame per character and throws <code>RangeError: Maximum call stack size exceeded</code> on 25,000 nested brackets; rewriting with a <code>for</code> loop over an explicit array fixes stack overflow, and checking <code>stack.length === 0</code> at the end rejects unclosed openers.</li>
  <li><strong>Incident 5C (<code>reorderAuditChain</code>):</strong> reversing <code>slow.next</code> without first cutting <code>slow.next = null</code> left the middle node pointing into the reversed tail, closing an infinite cycle during interleaving.</li>
  <li><strong>Incident 5D (<code>BrokenLruCache</code>):</strong> <code>get(key)</code> never moved accessed nodes to the front (degrading LRU into FIFO), and nodes omitted <code>key</code> so eviction ran <code>this.map.delete(victim.val)</code> instead of <code>this.map.delete(victim.key)</code>, leaving stale evicted keys in <code>Map</code> and leaking memory.</li>
  <li><strong>Why <code>TwoStackQueue</code> reaches <code>transferCount === 100</code>:</strong> <code>_pourIfNeeded()</code> pours <code>inbox</code> into <code>outbox</code> only when <code>outbox</code> is empty, and an element in <code>outbox</code> never moves back to <code>inbox</code>. Thus each pushed item transfers <em>at most once</em> (0 times if still in <code>inbox</code>, 1 time once drained); in <code>T3.2</code> all 100 items are pushed in two 50-item batches and fully drained, so <code>50 + 50 = 100</code> transfers total (amortised O(1)).</li>
  <li><strong>Why LRU beats FIFO (<code>1996</code> vs <code>1000</code>) yet drops to <code>0/4</code> on the 8-key scan:</strong> in Benchmark 4 (<code>cap = 8</code>), 4 hot keys repeat every 8 requests alternating 1:1 with unique cold keys. After the first 4 misses load <code>hot:0..3</code>, LRU refreshes each hot key on every <code>get()</code> so all 4 stay in the top slots while cold keys only evict older cold keys (<code>2000 - 4 = 1996</code> hits). FIFO never refreshes age on hits, so each hot key enters on a miss, gets 1 hit 8 steps later, and is then pushed out by intervening cold inserts — locking into a 50% miss-hit cycle (<code>1000/2000</code> hits). However, pure LRU inserts every new key at the front regardless of frequency, so a single scan of <code>cap = 8</code> one-off keys pushes all 4 hot keys off the tail (<code>4/4 → 0/4</code>).</li>
</ul>
</div>
<p><strong>Why these key design decisions matter:</strong></p>
<ul>
  <li><code>maxWindowSpikes</code> uses an <code>Int32Array(n)</code> with <code>head</code>/<code>tail</code> indices instead of <code>Array.shift()</code>: zero heap-object boxing, zero re-indexing cliff, and O(n) worst-case time.</li>
  <li><code>shortestLabRoute</code> stores parallel typed/flat arrays (<code>qr</code>, <code>qc</code>, <code>qd</code>) and marks <code>visited[nr][nc] = 1</code> at enqueue time so each cell enters the queue at most once.</li>
  <li><code>reverseLogGroups</code> seeds <code>prev = after</code> so the reversed block's new tail links directly to the next group without a second traversal, and <code>before = first</code> advances cleanly to the node right before the next group.</li>
  <li><code>LabLruCache</code> stores <code>key</code> inside each doubly-linked node and keeps permanent <code>head</code>/<code>tail</code> sentinels, making both O(1) unlinking and O(1) map eviction branch-free.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Largest Rectangle in Histogram (LC 84 — Hard, Lesson 3.1):</strong> add <code>maxPowerRackArea(heights)</code> using an <em>increasing</em> monotonic stack of indices plus a sentinel <code>0</code> bar at the end so every bar computes both its previous smaller and next smaller boundary in one O(n) pass. <strong>Done when:</strong> <code>[2, 1, 5, 6, 2, 3] → 10</code>, <code>[2, 4] → 4</code>, and 200 differential trials against an O(n²) referee pass.</li>
  <li><strong>Bounded-Spread Subarray with Two Monotonic Deques (LC 1438 — Medium, Lessons 2.2 &amp; 3.4):</strong> add <code>longestStableWindow(readings, limit)</code> combining Chapter 2's variable sliding window (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Lesson 2.2</a>) with two shift-free monotonic deques (one decreasing for window max, one increasing for window min) so every step checks <code>max - min &lt;= limit</code> in O(1). <strong>Done when:</strong> <code>[10, 1, 2, 4, 7, 2], limit = 5 → 4</code>, <code>[4, 4, 4], limit = 0 → 3</code>, and 200 differential trials pass.</li>
  <li><strong>Scan-Resistant Segmented LRU / 2Q Cache (Lesson 3.3 &amp; Redis):</strong> Benchmark 4 proved that 8 one-off keys wipe out all 4 hot keys in an 8-slot LRU cache. Build a <code>ScanResistantCache(cap)</code> as a <strong>Segmented LRU</strong> sharing total capacity <code>probation.size + protected.size &lt;= cap</code> (with <code>protected</code> capped at <code>Math.floor(cap / 2)</code> — i.e. 4 when <code>cap = 8</code>): new keys enter <code>probation</code>; when full, evict the oldest key from <code>probation</code> (only touching <code>protected</code> if <code>probation</code> is empty); promote a key from <code>probation</code> to <code>protected</code> on its <strong>first hit inside <code>probation</code></strong> (its second overall access), demoting the LRU entry of <code>protected</code> back to <code>probation</code> if <code>protected</code> overflows. (Alternatively, implement classic 2Q with a ghost queue <code>A1out</code> of size <code>cap</code>.) Re-run the exact Benchmark 4 workload + 8-key scan. <strong>Done when:</strong> hot keys still achieve &gt;1,900/2,000 hits (1,996/2,000 with Segmented LRU, or 1,992/2,000 with 2Q) <em>and</em> all 4/4 hot keys survive the 8-key cache-busting scan.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every structure you built in this lab runs in real Node.js / Java backends — including <code>cuongthai.com</code> itself: undo stacks in <code>HandCanvas.tsx</code>, depth limits guarding against JSON/query-string stack-overflow DoS (<code>qs</code> depth limit 5, <code>express.json({ limit: '10mb' })</code>, Jackson CVE-2020-36518), bounded queues with overflow fallback in <code>hangDoi.ts</code> and Redis-backed <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">BullMQ job queues</a>, the Node <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-2-event-loop">event loop</a> (which only pulls from callback queues when the call stack is empty), and real LRU vs FIFO caches (<code>anhTrangIelts</code> vs <code>gifs.routes.ts</code> / <code>projectCache.ts</code>, alongside <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis eviction policies</a> like <code>allkeys-lru</code> and <code>allkeys-lfu</code>).</p>
<ul>
  <li><strong>Interview Q1: "Your monotonic stack has a <code>while</code> loop inside a <code>for</code> loop. Why isn't it O(n²)?"</strong><br /><em>Sample answer:</em> "Instead of multiplying loop bounds, I count total stack operations: each index is pushed once and popped at most once across the entire run, so the inner <code>while</code> executes at most <code>n</code> pops in total — O(n) amortised time (<em>each index is pushed and popped at most once</em>)."</li>
  <li><strong>Interview Q2: "In Node.js, why shouldn't you implement a BFS queue with <code>Array.shift()</code>, and what do you use instead?"</strong><br /><em>Sample answer:</em> "<code>shift()</code> is O(n) per call once the array grows beyond V8's small left-trimming threshold (~12k–16k items), turning an O(n) BFS into O(n²) and even enabling algorithmic-complexity DoS. In interviews and production I use a monotonic <code>head++</code> index for one-shot queues or a fixed-capacity ring buffer with <code>(head + count) % cap</code> (and in Java, <code>ArrayDeque</code> with consistent <code>offerLast</code>/<code>pollFirst</code> — never <code>java.util.Stack</code> or mixing <code>push</code> with <code>poll</code>)."</li>
  <li><strong>Interview Q3: "Why does an O(1) LRU cache need BOTH a hash map and a doubly-linked list, and when does LRU perform poorly?"</strong><br /><em>Sample answer:</em> "A hash map gives O(1) lookup by key but no recency order; a doubly-linked list gives O(1) removal/re-insertion once you hold the node (singly-linked needs O(n) to find the predecessor). Each node also stores its <code>key</code> so evicting <code>tail.prev</code> can delete from the map in O(1). In production I'd use JS <code>Map</code> (delete+set) or Java <code>LinkedHashMap(accessOrder=true)</code> plus TTL — and if sequential scans or cache-busting traffic are common, I'd switch to LFU or a 2Q/segmented LRU because one scan of size <code>cap</code> flushes a pure LRU cache."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">LIFO / Stack</span><span class="v">Last In, First Out — O(1) push, pop, and peek at one end for matching, undo, and unfinished nested work.</span></div>
  <div class="kv"><span class="k">Monotonic stack / deque</span><span class="v">Stack or double-ended queue kept strictly/weakly ordered so next-greater or sliding-window max runs in O(n) amortised time.</span></div>
  <div class="kv"><span class="k">Amortised O(1)</span><span class="v">Occasional steps do bulk work (pouring inbox → outbox, popping several elements), yet total work across n operations stays O(n).</span></div>
  <div class="kv"><span class="k">Ring buffer (Circular queue)</span><span class="v">Fixed-size array wrapping indices with <code>% cap</code>; tracks <code>head</code> + <code>count</code> to avoid shifting elements and distinguish full vs empty.</span></div>
  <div class="kv"><span class="k">Dummy node / Sentinel</span><span class="v">Placeholder node(s) before <code>head</code> (and at <code>tail</code> in a doubly-linked list) that eliminate null-pointer special cases.</span></div>
  <div class="kv"><span class="k">Call stack overflow</span><span class="v"><code>RangeError: Maximum call stack size exceeded</code> when recursion depth exhausts the runtime's fixed call-stack limit.</span></div>
  <div class="kv"><span class="k">LRU vs FIFO eviction</span><span class="v">LRU evicts the least-recently-used key (refreshing on hits); FIFO evicts the earliest-inserted key regardless of popularity.</span></div>
  <div class="kv"><span class="k">Cache-busting / Scan pollution</span><span class="v">A burst of one-off keys equal to cache capacity that flushes every hot entry out of a pure LRU cache.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Stacks solve "what is the most recent unfinished item?" — bracket matching, path canonicalization, nested decoding, and (with a monotonic invariant) O(n) next-greater queries.</li>
  <li>Never build large JavaScript queues or monotonic deques with <code>Array.shift()</code>: use a <code>head++</code> pointer, a <code>(head + count) % cap</code> ring buffer, or lazy two-stack pouring to keep true O(1) amortised cost.</li>
  <li>Linked-list bugs almost always come from broken pointer order: save <code>next</code> before flipping arrows, use dummy heads, cut <code>slow.next = null</code> before interleaving, and set <code>prev = after</code> for clean k-group reversal.</li>
  <li>An O(1) LRU cache pairs a <code>Map</code> with a sentinel doubly-linked list whose nodes store <code>key</code>; refresh recency on both <code>get</code> and <code>put</code>, and remember that a single full-capacity scan can flush pure LRU.</li>
  <li>Verify every optimised structure with seeded differential testing against a brute-force referee and measure real speedups instead of guessing Big-O.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Official API for node --test, reporters, and --test-name-pattern used throughout this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Reference</span><span class="lc-sub">Reference for Map insertion-order semantics, Int32Array, Math.trunc vs Math.floor, and Array.prototype.shift().</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab thực hành 3 · Stack, Queue &amp; Danh sách liên kết</span>
<h2>Xây dựng và sửa lỗi bộ xử lý lệnh, hàng đợi &amp; cache cho LabFlow</h2>
<p class="lead">Stack (ngăn xếp), queue (hàng đợi) và danh sách liên kết (linked list) trông ngắn gọn đánh lừa mắt — chỉ cần lệch một phép so sánh, gọi nhầm <code>Array.shift()</code>, quên một dòng <code>slow.next = null</code>, hay quên đưa nút lên đầu lúc <code>get()</code> là dịch vụ ngoài thực tế treo cứng hoặc bài test phỏng vấn quá giờ. Trong lab này, bạn tự tay cài đặt 12 hàm và cấu trúc dữ liệu cốt lõi của Chương 3 cho dự án LabFlow bằng Node.js, chẩn đoán và vá 4 sự cố thật, rồi tự chứng minh tốc độ bằng 200 ca đối chiếu cùng 4 phép đo chạy thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Sang tuần thứ 3 của <strong>LabFlow</strong> (backend Node.js cho đồ án SWP391 — đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến IoT), nhóm bạn bổ sung 4 mô-đun lấy cảm hứng trực tiếp từ mã production thật của <code>cuongthai.com</code> và các đề <strong>Online Assessment (OA — bài kiểm tra coding trực tuyến)</strong> hay gặp ở vòng tuyển dụng thực tập OJT / Backend: bộ kiểm tra kịch bản &amp; chuẩn hoá đường dẫn báo cáo (gắn với stack hoàn tác trong <code>HandCanvas.tsx</code> và cảnh báo path traversal), hàng đợi tác vụ có giới hạn &amp; bộ theo dõi đỉnh công suất (lấy ý từ <code>hangDoi.ts</code> và <code>imageOptimizer.ts</code>), đường ống nối/đảo chuỗi nhật ký, và bộ đệm LRU cache viết từ gốc (so trực tiếp với <code>anhTrangIelts</code> và <code>gifs.routes.ts</code> / <code>projectCache.ts</code>).</p>
<p>Thời lượng dự kiến: <strong>90–120 phút</strong> (có thể chia gọn thành <strong>2 buổi</strong>: Buổi 1 làm Nhiệm vụ 1–4 tới khi <code>lab3.test.mjs</code> xanh 12/12; Buổi 2 làm Nhiệm vụ 5–6). Lab luyện trọn vẹn mọi bài nền của Chương 3: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">3.1 Stack: khớp ngoặc, hoàn tác và monotonic stack</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">3.2 Queue và deque: thứ tự BFS, max cửa sổ trượt</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">3.3 Danh sách liên kết: đảo ngược, nút giả và LRU cache</a> và các bài tổng hợp trong <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-4-luyen">3.4 Bộ luyện 3</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · Stack &amp; Path</span><span class="lz-v">Khớp ngoặc kịch bản (LC 20), chuẩn hoá đường dẫn Unix kèm nhận diện path traversal (LC 71), và giải mã lệnh lồng nhau nhiều chữ số (LC 394 — Bài 3.1 &amp; 3.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Đơn điệu O(n)</span><span class="lz-v">Đếm số ngày chờ phòng máy chủ nóng hơn bằng monotonic stack giảm dần (LC 739) và tìm đỉnh công suất cửa sổ k bằng monotonic deque không dùng <code>shift()</code> (LC 239 — Bài 3.1 &amp; 3.2).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · Queue &amp; BFS</span><span class="lz-v">Cài đặt bộ đệm vòng sức chứa cố định (LC 622), hàng đợi từ hai stack kèm bộ đếm <code>transferCount</code> chứng minh O(1) khấu hao (LC 232), và BFS 8 hướng trên lưới bằng chỉ số <code>head++</code> (LC 1091 — Bài 3.2).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · List &amp; LRU</span><span class="lz-v">Trộn hai chuỗi nhật ký ổn định bằng nút giả (LC 21), xoá nút thứ n từ cuối trong 1 lượt (LC 19), đảo từng khối k nút tại chỗ O(1) bộ nhớ (LC 25), và dựng LRU cache từ gốc bằng Map + danh sách liên kết đôi (LC 146 — Bài 3.3 &amp; 3.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố</span><span class="lz-v">Chẩn đoán và sửa 4 sự cố staging trong <code>incident-buggy.mjs</code>: công thức RPN (ký pháp hậu tố) trả sai kết quả, worker sập trên kịch bản lồng sâu, chuỗi kiểm toán treo vòng lặp vô tận, và bộ đệm xem trước phòng lab trả về khoá đã bị đẩy kèm rò rỉ bộ nhớ.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; Đo</span><span class="lz-v">Tự viết trọng tài vét cạn và ca biên trong <code>bench.mjs</code>, vượt qua 200 ca đối chiếu, và tự đo <code>Array.shift()</code> vs <code>head++</code> vs bộ đệm vòng, tốc độ monotonic stack/deque, và LRU vs FIFO + đòn xả trôi cache.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những chỗ khó nhớ nhất:</strong> hãy hình dung <em>stack (ngăn xếp)</em> như chồng bài thi trên bàn giảng viên — chỉ bao giờ đặt thêm hoặc rút tờ trên cùng (LIFO — vào sau, ra trước); hình dung <em>queue (hàng đợi)</em> như hàng lấy cơm căng-tin FPTU (FIFO — vào trước, ra trước) còn <em>deque (hàng đợi hai đầu)</em> như chiếc xe buýt có cả cửa trước lẫn cửa sau để người quá cũ xuống cửa trước còn người yếu thế bị đẩy ra ở cửa sau; hình dung <em>danh sách liên kết đơn</em> như trò truy tìm kho báu trong trường mà mỗi tờ giấy chỉ ghi vị trí tờ kế tiếp (xoá tờ chỉ đường trước khi ghi nháp là mất trắng cả phần sau); và hình dung <em>LRU cache</em> như cái bàn học nhỏ chỉ để vừa <code>cap</code> cuốn giáo trình — cuốn nào bạn vừa mở đọc sẽ được đặt lại lên đầu bàn, còn khi mang cuốn mới về thì cất cuốn nằm im lâu nhất dưới đáy bàn lên kệ.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi phân biệt và viết được đúng loại stack: stack thường (khớp ngoặc, hoàn tác, ngữ cảnh lồng nhau), monotonic stack (phần tử lớn/nhỏ hơn kế tiếp trong O(n)), và stack tự quản bằng vòng lặp (chống tràn call stack khi đầu vào lồng sâu).</li>
  <li>Tôi cài được queue và deque O(1) khấu hao trong JavaScript mà không đụng tới <code>Array.shift()</code> — bằng chỉ số <code>head++</code>, bộ đệm vòng <code>(head + count) % cap</code>, hoặc hai stack — và đo được chênh lệch tốc độ bằng số thật.</li>
  <li>Tôi điều khiển con trỏ danh sách liên kết sạch sẽ với bộ nhớ phụ O(1): nút giả (dummy head), khoảng cách <code>n + 1</code>, đảo từng khối <code>k</code> tại chỗ và tách nửa danh sách không tạo chu trình.</li>
  <li>Tôi tự viết được LRU cache O(1) từ con số 0 bằng <code>Map</code> + danh sách liên kết đôi có hai nút lính canh (sentinel), lưu cả <code>key</code> lẫn <code>val</code> trong nút, và giải thích được vì sao LRU thắng FIFO nhưng vẫn bị xả trôi bởi một lượt quét khoá lạ.</li>
  <li>Tôi chẩn đoán được lỗi thật từ dấu vết kiểm thử thất bại và kiểm chứng lời giải tối ưu bằng 200 ca kiểm thử đối chiếu ngẫu nhiên.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt cho cả lab</strong> (làm Nhiệm vụ 1–4 cho xanh 12/12 ở <code>lab3.test.mjs</code>, rồi làm tiếp Nhiệm vụ 5–6):</p><ul><li>Chạy <code>node --test --test-reporter=spec lab3.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li>Chạy <code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: … PASS</code> (có ít nhất 1 ca biên do bạn tự thêm), in đủ 4 bảng số đo và thoát với mã 0.</li><li>Bạn tạo tệp <code>NOTES.md</code> ghi 1–2 câu về nguyên nhân gốc của từng lỗi ở Nhiệm vụ 5 (5A–5D), 1–2 câu giải thích vì sao <code>TwoStackQueue</code> chỉ chuyển mỗi phần tử tối đa một lần (<code>transferCount === 100</code> khi đẩy và rút hết 100 phần tử), và 1–2 câu giải thích vì sao LRU thắng FIFO ở Benchmark 4 nhưng lại rơi về <code>0/4</code> sau lượt quét 8 khoá lạ.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy:</strong> Node.js 22+ dùng shell POSIX — Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows — không cài gói ngoài, không <code>npm install</code>, không cần mạng. Toàn bộ tệp dùng ES module gốc (<code>.mjs</code>) và bộ test dựng sẵn <code>node:test</code>. Nếu bạn muốn viết bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> cú pháp xoá được; bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu chỉ trong một lệnh (cần shell POSIX):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell báo lỗi cú pháp với cú pháp heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 lỗi ở <code>mkdir -p</code> — rồi dán chạy khối lệnh dưới đây trong một thư mục trống để tạo <code>khoi-dau/</code> chứa đủ 5 tệp khởi đầu:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab3.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 3: Stacks, Queues &amp; Linked Lists)
// Run tests: node --test --test-reporter=spec lab3.test.mjs

// Shared singly-linked list helpers (already implemented for you)
export class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

export function fromArray(arr) {
  const dummy = new ListNode(0);
  let tail = dummy;
  for (const v of arr) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
}

export function toArray(head, maxSteps = 100000) {
  const out = [];
  let curr = head;
  let steps = 0;
  while (curr !== null) {
    if (steps &gt;= maxSteps) {
      throw new Error('Cycle detected while traversing linked list (exceeded ' + maxSteps + ' steps)');
    }
    out.push(curr.val);
    curr = curr.next;
    steps++;
  }
  return out;
}

// --- Task 1: Stack Matching, Path Normalization &amp; Nested Command Decoding ---

export function validateScriptBrackets(s) {
  // TODO: use an array stack; match (), [], {}; check empty before pop and stack.length === 0 at end
  throw new Error('TODO: implement validateScriptBrackets');
}

export function normalizeLabPath(rawPath) {
  // TODO: split by '/', ignore '' and '.', pop on '..', push directory names (including '...'), join with '/'
  throw new Error('TODO: implement normalizeLabPath');
}

export function decodeDeviceCommand(encoded) {
  // TODO: stack saves [prevText, repeatCount] on '[', parses multi-digit k, restores and repeats on ']'
  throw new Error('TODO: implement decodeDeviceCommand');
}

// --- Task 2: Monotonic Stack &amp; Monotonic Deque (O(n) Amortised) ---

export function daysUntilHotter(temps) {
  // TODO: decreasing monotonic stack of indices; pop while temps[i] &gt; temps[top]; ans[j] = i - j
  throw new Error('TODO: implement daysUntilHotter');
}

export function maxWindowSpikes(watts, k) {
  // TODO: decreasing monotonic deque of indices using array + head/tail indices (NO Array.shift())
  // Return [] if k &lt;= 0 || k &gt; watts.length
  throw new Error('TODO: implement maxWindowSpikes');
}

// --- Task 3: Circular Queue, Two-Stack Queue &amp; 8-Direction Grid BFS ---

export class CircularJobQueue {
  constructor(capacity) {
    this.cap = capacity;
    this.buf = new Array(capacity);
    this.head = 0;
    this.count = 0;
  }

  enqueue(job) {
    // TODO: return false if full; write at (head + count) % cap, increment count, return true
    throw new Error('TODO: implement CircularJobQueue.enqueue');
  }

  dequeue() {
    // TODO: return null if empty; read buf[head], advance head = (head + 1) % cap, decrement count
    throw new Error('TODO: implement CircularJobQueue.dequeue');
  }

  peek() {
    // TODO: return null if empty, else buf[head]
    throw new Error('TODO: implement CircularJobQueue.peek');
  }

  size() {
    return this.count;
  }

  isEmpty() {
    return this.count === 0;
  }

  isFull() {
    return this.count === this.cap;
  }
}

export class TwoStackQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
    this.transferCount = 0;
  }

  push(x) {
    // TODO: push x onto inbox
    throw new Error('TODO: implement TwoStackQueue.push');
  }

  _pourIfNeeded() {
    // TODO: ONLY pour inbox -&gt; outbox when outbox is empty; increment transferCount per moved element
    throw new Error('TODO: implement TwoStackQueue._pourIfNeeded');
  }

  pop() {
    // TODO: call _pourIfNeeded(), return null if outbox empty else outbox.pop()
    throw new Error('TODO: implement TwoStackQueue.pop');
  }

  peek() {
    // TODO: call _pourIfNeeded(), return null if outbox empty else outbox[outbox.length - 1]
    throw new Error('TODO: implement TwoStackQueue.peek');
  }

  empty() {
    return this.inbox.length === 0 &amp;&amp; this.outbox.length === 0;
  }
}

export function shortestLabRoute(grid) {
  // TODO: 8-direction BFS from (0,0) to (n-1,n-1) over 0-cells; return cell count or -1
  // Check blocked start/end first; mark visited on enqueue; use head index (NO Array.shift())
  throw new Error('TODO: implement shortestLabRoute');
}

// --- Task 4: Linked List Pointer Discipline &amp; From-Scratch LRU Cache ---

export function mergeSortedLogs(a, b) {
  // TODO: dummy head + tail pointer; attach smaller node (&lt;= for stability); attach remainder in O(1)
  throw new Error('TODO: implement mergeSortedLogs');
}

export function removeNthLogFromEnd(head, n) {
  // TODO: dummy head; advance fast by n + 1 steps from dummy; move fast &amp; slow together; unlink slow.next
  throw new Error('TODO: implement removeNthLogFromEnd');
}

export function reverseLogGroups(head, k) {
  // TODO: dummy head; for each full group of k nodes, reverse in-place with prev = after, reconnect before
  throw new Error('TODO: implement reverseLogGroups');
}

export class LabLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.evictions = 0;
    // Sentinel doubly-linked list: head &lt;-&gt; ...most recent to least recent... &lt;-&gt; tail
    this.head = { key: null, val: null, prev: null, next: null };
    this.tail = { key: null, val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key) {
    // TODO: return -1 if missing; else move node to front (after head) and return node.val
    throw new Error('TODO: implement LabLruCache.get');
  }

  put(key, val) {
    // TODO: if key exists, update val and move to front;
    // else create node with BOTH key and val, insert at front, store in map;
    // if map.size &gt; cap, unlink tail.prev, delete its key from map, increment this.evictions
    throw new Error('TODO: implement LabLruCache.put');
  }

  keysMostToLeast() {
    const keys = [];
    let curr = this.head.next;
    while (curr !== this.tail) {
      keys.push(curr.key);
      curr = curr.next;
    }
    return keys;
  }
}
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — Task 5: Incident module with 4 real Chapter 3 bugs to diagnose and fix
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Incident 5A: Evaluate billing formula in Reverse Polish Notation (Lesson 3.1)
// Staging symptom: billing totals come back wrong on subtraction and negative division tests
export function evalFormulaRpn(tokens) {
  const st = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop();
      const a = st.pop();
      if (t === '+') st.push(a + b);
      else if (t === '-') st.push(b - a);
      else if (t === '*') st.push(a * b);
      else st.push(Math.floor(a / b));
    } else {
      st.push(Number(t));
    }
  }
  return st[0];
}

// Incident 5B: Validate nested command brackets and compute max nesting depth (Lesson 3.1)
// Staging symptom: worker crashes on deeply nested scripts and accepts malformed trailing input
export function checkNestedCommands(s) {
  const stack = [];
  let maxDepth = 0;
  const pairs = { ')': '(', ']': '[', '}': '{' };

  function walk(i) {
    if (i === s.length) return true;
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      if (stack.length &gt; maxDepth) maxDepth = stack.length;
    } else if (pairs[ch]) {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) return false;
    }
    return walk(i + 1);
  }

  const ok = walk(0);
  return { valid: ok, maxDepth: ok ? maxDepth : 0 };
}

// Incident 5C: Reorder linked audit chain L0-&gt;L1-&gt;...-&gt;Ln into L0-&gt;Ln-&gt;L1-&gt;Ln-1-&gt;... in-place (Lesson 3.3)
// Staging symptom: traversing the returned audit chain hangs in an infinite loop
export function reorderAuditChain(head) {
  if (!head || !head.next) return head;

  // 1. Find middle
  let slow = head;
  let fast = head;
  while (fast.next &amp;&amp; fast.next.next) {
    slow = slow.next;
    fast = fast.next.next;
  }

  // 2. Reverse second half
  let prev = null;
  let curr = slow.next;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  // 3. Interleave first half and reversed second half
  let p1 = head;
  let p2 = prev;
  while (p2) {
    const n1 = p1.next;
    const n2 = p2.next;
    p1.next = p2;
    p2.next = n1;
    p1 = n1;
    p2 = n2;
  }
  return head;
}

// Incident 5D: Fixed-capacity LRU cache for LabFlow room previews (Lesson 3.3)
// Staging symptom: evicted room previews remain reachable and map size drifts past capacity
export class BrokenLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.head = { val: null, prev: null, next: null };
    this.tail = { val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    return node.val;
  }

  put(key, val) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.val = val;
      this._remove(node);
      this._insertFront(node);
      return;
    }
    const node = { val, prev: null, next: null };
    this._insertFront(node);
    this.map.set(key, node);
    if (this.map.size &gt; this.cap) {
      const victim = this.tail.prev;
      this._remove(victim);
      this.map.delete(victim.val);
    }
  }
}
EOF
cat &gt; khoi-dau/lab3.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fromArray,
  toArray,
  validateScriptBrackets,
  normalizeLabPath,
  decodeDeviceCommand,
  daysUntilHotter,
  maxWindowSpikes,
  CircularJobQueue,
  TwoStackQueue,
  shortestLabRoute,
  mergeSortedLogs,
  removeNthLogFromEnd,
  reverseLogGroups,
  LabLruCache,
} from './lab3.mjs';

test('T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed', () =&gt; {
  assert.equal(validateScriptBrackets('{[()]}'), true);
  assert.equal(validateScriptBrackets(''), true);
  assert.equal(validateScriptBrackets('([)]'), false);
  assert.equal(validateScriptBrackets(']'), false);
  assert.equal(validateScriptBrackets('{[()]}['), false);
});

test('T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name', () =&gt; {
  assert.equal(normalizeLabPath('/labs/./iot//../reports/'), '/labs/reports');
  assert.equal(normalizeLabPath('/../../../'), '/');
  assert.equal(normalizeLabPath('/.../room/../sensor'), '/.../sensor');
  assert.equal(normalizeLabPath('/uploads/../../etc/passwd'), '/etc/passwd');
});

test('T1.3 decodeDeviceCommand: nested repeats and multi-digit counts', () =&gt; {
  assert.equal(decodeDeviceCommand('3[a2[c]]'), 'accaccacc');
  assert.equal(decodeDeviceCommand('2[ab]3[x]'), 'ababxxx');
  assert.equal(decodeDeviceCommand('12[p]'), 'pppppppppppp');
  assert.equal(decodeDeviceCommand('init2[ok1[z]]end'), 'initokzokzend');
});

test('T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail', () =&gt; {
  assert.deepEqual(
    daysUntilHotter([28, 31, 35, 33, 30, 34, 38, 32]),
    [1, 1, 4, 2, 1, 1, 0, 0]
  );
  assert.deepEqual(daysUntilHotter([34, 34, 34]), [0, 0, 0]);
  assert.deepEqual(daysUntilHotter([40, 35, 30, 25]), [0, 0, 0, 0]);
  assert.deepEqual(daysUntilHotter([]), []);
});

test('T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n', () =&gt; {
  assert.deepEqual(
    maxWindowSpikes([42, 65, 38, 29, 74, 61, 88, 95], 3),
    [65, 65, 74, 74, 88, 95]
  );
  assert.deepEqual(maxWindowSpikes([-8, -3, -12, -5, -1], 2), [-3, -3, -5, -1]);
  assert.deepEqual(maxWindowSpikes([9, 8, 7, 6], 2), [9, 8, 7]);
  assert.deepEqual(maxWindowSpikes([5, 2, 9], 1), [5, 2, 9]);
  assert.deepEqual(maxWindowSpikes([5, 2, 9], 3), [9]);
  assert.deepEqual(maxWindowSpikes([5, 2], 4), []);
});

test('T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order', () =&gt; {
  const q = new CircularJobQueue(3);
  assert.equal(q.isEmpty(), true);
  assert.equal(q.dequeue(), null);
  assert.equal(q.enqueue('job-1'), true);
  assert.equal(q.enqueue('job-2'), true);
  assert.equal(q.enqueue('job-3'), true);
  assert.equal(q.isFull(), true);
  assert.equal(q.enqueue('job-4'), false);
  assert.equal(q.dequeue(), 'job-1');
  assert.equal(q.enqueue('job-4'), true);
  assert.equal(q.peek(), 'job-2');
  assert.equal(q.size(), 3);
  assert.deepEqual([q.dequeue(), q.dequeue(), q.dequeue(), q.dequeue()], ['job-2', 'job-3', 'job-4', null]);
  assert.equal(q.isEmpty(), true);
});

test('T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count', () =&gt; {
  const q = new TwoStackQueue();
  for (let i = 1; i &lt;= 50; i++) q.push(i);
  assert.equal(q.peek(), 1);
  assert.equal(q.pop(), 1);
  assert.equal(q.pop(), 2);
  for (let i = 51; i &lt;= 100; i++) q.push(i);
  const drained = [1, 2];
  while (!q.empty()) drained.push(q.pop());
  assert.equal(drained.length, 100);
  assert.equal(drained[99], 100);
  assert.equal(q.transferCount, 100);
});

test('T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target', () =&gt; {
  assert.equal(shortestLabRoute([[0, 1], [1, 0]]), 2);
  assert.equal(
    shortestLabRoute([
      [0, 0, 0],
      [1, 1, 0],
      [1, 1, 0],
    ]),
    4
  );
  assert.equal(shortestLabRoute([[1, 0], [0, 0]]), -1);
  assert.equal(shortestLabRoute([[0, 1], [1, 1]]), -1);
  assert.equal(
    shortestLabRoute([
      [0, 1, 0, 0],
      [0, 1, 0, 1],
      [0, 0, 1, 0],
      [1, 1, 0, 0],
    ]),
    5
  );
});

test('T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs', () =&gt; {
  assert.deepEqual(
    toArray(mergeSortedLogs(fromArray([10, 30, 50]), fromArray([20, 30, 60]))),
    [10, 20, 30, 30, 50, 60]
  );
  assert.deepEqual(toArray(mergeSortedLogs(null, fromArray([5, 9]))), [5, 9]);
  assert.deepEqual(toArray(mergeSortedLogs(null, null)), []);
});

test('T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list', () =&gt; {
  assert.deepEqual(toArray(removeNthLogFromEnd(fromArray([10, 20, 30, 40, 50]), 2)), [10, 20, 30, 50]);
  assert.deepEqual(toArray(removeNthLogFromEnd(fromArray([101, 202, 303]), 3)), [202, 303]);
  assert.deepEqual(toArray(removeNthLogFromEnd(fromArray([777]), 1)), []);
});

test('T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail', () =&gt; {
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3, 4, 5]), 2)), [2, 1, 4, 3, 5]);
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3, 4, 5]), 3)), [3, 2, 1, 4, 5]);
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3, 4]), 2)), [2, 1, 4, 3]);
  assert.deepEqual(toArray(reverseLogGroups(fromArray([1, 2, 3]), 1)), [1, 2, 3]);
});

test('T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal', () =&gt; {
  const cache = new LabLruCache(3);
  cache.put('lab:A101', 10);
  cache.put('lab:B204', 20);
  cache.put('lab:C305', 30);
  assert.equal(cache.get('lab:A101'), 10);
  assert.deepEqual(cache.keysMostToLeast(), ['lab:A101', 'lab:C305', 'lab:B204']);
  cache.put('lab:D410', 40);
  assert.equal(cache.get('lab:B204'), -1);
  assert.equal(cache.evictions, 1);
  cache.put('lab:C305', 35);
  assert.equal(cache.evictions, 1);
  assert.equal(cache.get('lab:C305'), 35);
  assert.deepEqual(cache.keysMostToLeast(), ['lab:C305', 'lab:D410', 'lab:A101']);
  assert.equal(cache.map.size, 3);
});
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { fromArray, toArray } from './lab3.mjs';
import {
  evalFormulaRpn,
  checkNestedCommands,
  reorderAuditChain,
  BrokenLruCache,
} from './incident-buggy.mjs';

test('Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division', () =&gt; {
  assert.equal(evalFormulaRpn(['15', '4', '-']), 11);
  assert.equal(evalFormulaRpn(['-9', '2', '/']), -4);
  assert.equal(evalFormulaRpn(['15', '4', '-', '-9', '2', '/', '+']), 7);
});

test('Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener', () =&gt; {
  const deep = '('.repeat(25000) + ')'.repeat(25000);
  assert.deepEqual(checkNestedCommands(deep), { valid: true, maxDepth: 25000 });
  assert.deepEqual(checkNestedCommands('{[()]}['), { valid: false, maxDepth: 0 });
});

test('Incident 5C — reorderAuditChain: interleaves without leaving a cycle', () =&gt; {
  const odd = reorderAuditChain(fromArray([10, 20, 30, 40, 50]));
  assert.deepEqual(toArray(odd, 20), [10, 50, 20, 40, 30]);
  const even = reorderAuditChain(fromArray([10, 20, 30, 40]));
  assert.deepEqual(toArray(even, 20), [10, 40, 20, 30]);
});

test('Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map', () =&gt; {
  const cache = new BrokenLruCache(2);
  cache.put('room:A101', 'ready');
  cache.put('room:B204', 'busy');
  assert.equal(cache.get('room:A101'), 'ready');
  cache.put('room:C305', 'maintenance');
  assert.equal(cache.get('room:B204'), -1);
  assert.equal(cache.get('room:A101'), 'ready');
  assert.equal(cache.map.size, 2);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Task 6: Differential testing (200 trials) + 4 real Chapter 3 benchmarks
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  fromArray,
  toArray,
  daysUntilHotter,
  maxWindowSpikes,
  CircularJobQueue,
  reverseLogGroups,
  LabLruCache,
} from './lab3.mjs';

// Seeded PRNG (mulberry32) so every run tests the exact same 200 random cases
function makeRng(seed) {
  let a = seed &gt;&gt;&gt; 0;
  return function next() {
    a = (a + 0x6d2b79f5) &gt;&gt;&gt; 0;
    let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a);
    t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t;
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}

function randInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

// --- Brute-force referees ---

function bruteDaysUntilHotter(temps) {
  const ans = new Array(temps.length).fill(0);
  for (let i = 0; i &lt; temps.length; i++) {
    for (let j = i + 1; j &lt; temps.length; j++) {
      if (temps[j] &gt; temps[i]) {
        ans[i] = j - i;
        break;
      }
    }
  }
  return ans;
}

// TODO (Task 6A): implement the O(n * k) brute-force referee for maxWindowSpikes
// Return [] if k &lt;= 0 || k &gt; nums.length; otherwise scan each window [i .. i + k - 1]
function bruteWindowMax(nums, k) {
  throw new Error('TODO: implement bruteWindowMax referee');
}

function bruteReverseGroups(arr, k) {
  const out = arr.slice();
  for (let i = 0; i + k &lt;= out.length; i += k) {
    let l = i;
    let r = i + k - 1;
    while (l &lt; r) {
      const tmp = out[l];
      out[l] = out[r];
      out[r] = tmp;
      l++;
      r--;
    }
  }
  return out;
}

class MapLruReferee {
  constructor(cap) {
    this.cap = cap;
    this.map = new Map();
  }
  get(k) {
    if (!this.map.has(k)) return -1;
    const v = this.map.get(k);
    this.map.delete(k);
    this.map.set(k, v);
    return v;
  }
  put(k, v) {
    if (this.map.has(k)) this.map.delete(k);
    this.map.set(k, v);
    if (this.map.size &gt; this.cap) {
      this.map.delete(this.map.keys().next().value);
    }
  }
}

// TODO (Task 6B): add at least 1 custom edge case of your own to test maxWindowSpikes
const CUSTOM_EDGE_CASES = [
  // Example format: { label: 'all equal negative', nums: [-5, -5, -5, -5], k: 2 }
];

function runDifferentialTests() {
  const rng = makeRng(20261206);
  const TRIALS = 200;

  for (let t = 0; t &lt; TRIALS; t++) {
    // 1. daysUntilHotter
    const n1 = randInt(rng, 0, 35);
    const temps = Array.from({ length: n1 }, () =&gt; randInt(rng, 15, 45));
    assert.deepEqual(daysUntilHotter(temps), bruteDaysUntilHotter(temps), 'daysUntilHotter trial ' + t);

    // 2. maxWindowSpikes
    const n2 = randInt(rng, 1, 35);
    const k2 = randInt(rng, 1, n2);
    const watts = Array.from({ length: n2 }, () =&gt; randInt(rng, -50, 120));
    assert.deepEqual(maxWindowSpikes(watts, k2), bruteWindowMax(watts, k2), 'maxWindowSpikes trial ' + t);

    // 3. reverseLogGroups
    const n3 = randInt(rng, 0, 30);
    const k3 = randInt(rng, 1, Math.max(1, n3 + 2));
    const logs = Array.from({ length: n3 }, (_, idx) =&gt; idx + 1);
    assert.deepEqual(
      toArray(reverseLogGroups(fromArray(logs), k3)),
      bruteReverseGroups(logs, k3),
      'reverseLogGroups trial ' + t
    );

    // 4. LabLruCache vs MapLruReferee
    const cap = randInt(rng, 1, 6);
    const mine = new LabLruCache(cap);
    const ref = new MapLruReferee(cap);
    for (let op = 0; op &lt; 40; op++) {
      const key = 'k' + randInt(rng, 1, 9);
      if (rng() &lt; 0.5) {
        const val = randInt(rng, 1, 999);
        mine.put(key, val);
        ref.put(key, val);
      } else {
        assert.equal(mine.get(key), ref.get(key), 'LabLruCache trial ' + t + ' op ' + op);
      }
      assert.equal(mine.map.size, ref.map.size, 'LabLruCache map size trial ' + t);
    }
  }
  console.log('DIFF-TEST: ' + TRIALS + '/' + TRIALS + ' PASS (4 algorithms verified against referees)');

  assert.ok(CUSTOM_EDGE_CASES.length &gt;= 1, 'Add at least 1 custom edge case in CUSTOM_EDGE_CASES');
  for (const c of CUSTOM_EDGE_CASES) {
    assert.deepEqual(maxWindowSpikes(c.nums, c.k), bruteWindowMax(c.nums, c.k), 'custom: ' + c.label);
  }
  console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

function timeMs(fn) {
  const t0 = performance.now();
  const res = fn();
  return { ms: performance.now() - t0, res };
}

function runBenchmarks() {
  console.log('--- Benchmark 1: Queue Array.shift() vs head++ vs CircularJobQueue ---');
  for (const n of [10000, 100000]) {
    const half = n &gt;&gt; 1;

    const rShift = timeMs(() =&gt; {
      const q = [];
      for (let i = 0; i &lt; half; i++) q.push(i);
      let sum = 0;
      for (let i = 0; i &lt; n; i++) {
        q.push(i);
        sum += q.shift();
      }
      return sum;
    });

    const rHead = timeMs(() =&gt; {
      const q = [];
      let head = 0;
      for (let i = 0; i &lt; half; i++) q.push(i);
      let sum = 0;
      for (let i = 0; i &lt; n; i++) {
        q.push(i);
        sum += q[head++];
      }
      return sum;
    });

    const rRing = timeMs(() =&gt; {
      const q = new CircularJobQueue(half + 2);
      for (let i = 0; i &lt; half; i++) q.enqueue(i);
      let sum = 0;
      for (let i = 0; i &lt; n; i++) {
        q.enqueue(i);
        sum += q.dequeue();
      }
      return sum;
    });

    assert.equal(rShift.res, rHead.res);
    assert.equal(rHead.res, rRing.res);
    console.log(
      'n=' + String(n).padStart(6) +
      ' | shift(): ' + rShift.ms.toFixed(2).padStart(8) + ' ms' +
      ' | head++: ' + rHead.ms.toFixed(2).padStart(6) + ' ms' +
      ' | ring: ' + rRing.ms.toFixed(2).padStart(6) + ' ms'
    );
  }

  console.log('--- Benchmark 2: daysUntilHotter O(n^2) vs Monotonic Stack O(n) (decreasing input) ---');
  const nTemp = 25000;
  const decTemps = Array.from({ length: nTemp }, (_, i) =&gt; nTemp - i);
  const bTemp = timeMs(() =&gt; bruteDaysUntilHotter(decTemps));
  const oTemp = timeMs(() =&gt; daysUntilHotter(decTemps));
  assert.deepEqual(bTemp.res, oTemp.res);
  console.log(
    'n=' + nTemp +
    ' | brute O(n^2): ' + bTemp.ms.toFixed(2).padStart(8) + ' ms' +
    ' | stack O(n): ' + oTemp.ms.toFixed(2).padStart(6) + ' ms'
  );

  console.log('--- Benchmark 3: maxWindowSpikes O(n*k) vs Monotonic Deque O(n) ---');
  const nWin = 30000;
  const kWin = 4000;
  const winData = Array.from({ length: nWin }, (_, i) =&gt; ((i * 1103515245 + 12345) &gt;&gt;&gt; 16) % 10000);
  const bWin = timeMs(() =&gt; bruteWindowMax(winData, kWin));
  const oWin = timeMs(() =&gt; maxWindowSpikes(winData, kWin));
  assert.deepEqual(bWin.res, oWin.res);
  console.log(
    'n=' + nWin + ', k=' + kWin +
    ' | brute O(n*k): ' + bWin.ms.toFixed(2).padStart(8) + ' ms' +
    ' | deque O(n): ' + oWin.ms.toFixed(2).padStart(6) + ' ms'
  );

  console.log('--- Benchmark 4: LRU vs FIFO hit rate + cache-busting scan (capacity=8) ---');
  const cap = 8;
  const lru = new LabLruCache(cap);
  const fifo = new Map();
  let lruHotHits = 0;
  let fifoHotHits = 0;
  const hotKeys = ['hot:0', 'hot:1', 'hot:2', 'hot:3'];
  for (let i = 0; i &lt; 4000; i++) {
    const key = i % 2 === 0 ? hotKeys[(i &gt;&gt; 1) % hotKeys.length] : 'cold:' + i;
    if (lru.get(key) !== -1) {
      if (i % 2 === 0) lruHotHits++;
    } else {
      lru.put(key, i);
    }
    if (fifo.has(key)) {
      if (i % 2 === 0) fifoHotHits++;
    } else {
      fifo.set(key, i);
      if (fifo.size &gt; cap) fifo.delete(fifo.keys().next().value);
    }
  }
  const beforeScan = hotKeys.filter((k) =&gt; lru.get(k) !== -1).length;
  for (let s = 0; s &lt; cap; s++) lru.put('scan:' + s, s);
  const afterScan = hotKeys.filter((k) =&gt; lru.get(k) !== -1).length;
  console.log('Hot requests (2000 total) | LRU hits: ' + lruHotHits + ' | FIFO hits: ' + fifoHotHits);
  console.log('Cache-busting scan (8 one-off keys) | hot keys in LRU before: ' + beforeScan + '/4 | after: ' + afterScan + '/4');
}

runDifferentialTests();
runBenchmarks();
EOF
cd khoi-dau</code></pre>
<p>Sau khi chạy xong, thư mục <code>khoi-dau/</code> của bạn có đúng 5 tệp sau:</p>
<pre><code class="language-text">khoi-dau/
├── lab3.mjs            # Nhiệm vụ 1-4: khung 12 hàm/lớp có TODO + trợ giúp ListNode
├── incident-buggy.mjs  # Nhiệm vụ 5: 4 hàm/lớp mang lỗi production thật của Chương 3
├── lab3.test.mjs       # 12 unit test cho Nhiệm vụ 1-4 (node:test)
├── incident.test.mjs   # 4 test sự cố cho Nhiệm vụ 5 (node:test)
└── bench.mjs           # Nhiệm vụ 6: 200 ca đối chiếu + 4 phép đo hiệu năng thật</code></pre>
<p>Chạy thử bộ test một lần ngay lúc này để chắc chắn khung kiểm thử hoạt động trước khi viết code (cả 12 test phải báo lỗi <code>TODO</code>):</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab3.test.mjs</code></pre>
<div class="out">✖ T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed (1.032042ms)
✖ T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name (0.066875ms)
✖ T1.3 decodeDeviceCommand: nested repeats and multi-digit counts (0.051209ms)
✖ T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail (0.053459ms)
✖ T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n (0.056ms)
✖ T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order (0.096334ms)
✖ T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count (0.063792ms)
✖ T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target (0.204333ms)
✖ T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs (0.151458ms)
✖ T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list (0.116666ms)
✖ T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail (0.119708ms)
✖ T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal (0.093458ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.220625
…</div>
<p><em>Lưu ý về số đo thời gian:</em> mọi con số mili-giây trong bài đều đo thật trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ khác ở cột mili-giây tuỳ CPU và tải hệ thống. Vì vậy mọi tiêu chí "Đạt khi" chỉ dựa vào số <code>pass</code>/<code>fail</code>, số lần trúng cache và tỉ lệ chênh lệch.</p>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Khớp ngoặc, chuẩn hoá đường dẫn &amp; giải mã lệnh lồng nhau</h4>
<p><strong>Việc phải làm:</strong> hoàn thiện 3 hàm <code>validateScriptBrackets(s)</code>, <code>normalizeLabPath(rawPath)</code> và <code>decodeDeviceCommand(encoded)</code> trong <code>lab3.mjs</code>.</p>
<ul>
  <li><code>validateScriptBrackets(s)</code>: kiểm tra mọi dấu mở <code>(</code>, <code>[</code>, <code>{</code> có được đóng đúng loại theo thứ tự LIFO hay không. Bỏ qua các ký tự không phải dấu ngoặc (nếu có), gặp dấu đóng khi stack rỗng phải trả <code>false</code> ngay; cuối chuỗi phải trả <code>stack.length === 0</code> để bắt các chuỗi còn dấu mở chưa đóng như <code>"{[()]}["</code>.</li>
  <li><code>normalizeLabPath(rawPath)</code>: tách theo <code>'/'</code>, bỏ qua mảnh rỗng <code>''</code> và <code>'.'</code>, gặp <code>'..'</code> thì pop (nếu stack chưa rỗng — không vượt lên trên thư mục gốc <code>'/'</code>), các tên khác kể cả <code>'...'</code> thì push, cuối cùng ghép <code>'/' + stack.join('/')</code>. Chú ý test <code>T1.2</code>: <code>/uploads/../../etc/passwd</code> chuẩn hoá ra <code>/etc/passwd</code> — đây là bước đầu của phòng chống tấn công <em>path traversal</em> (duyệt ngược thư mục); ở backend Express thật bạn còn phải kiểm kết quả vẫn nằm trong thư mục gốc cho phép.</li>
  <li><code>decodeDeviceCommand(encoded)</code>: giải mã chuỗi như <code>"3[a2[c]]"</code> → <code>"accaccacc"</code> và <code>"12[p]"</code> → 12 chữ <code>'p'</code>. Giữ chuỗi đang dựng <code>curr</code> và biến đếm <code>k</code>; gặp chữ số thì <code>k = k * 10 + (ch.charCodeAt(0) - 48)</code> (xử lý số nhiều chữ số); gặp <code>'['</code> thì push <code>[curr, k]</code> và đặt lại cả hai; gặp <code>']'</code> thì pop <code>[prev, count]</code> và gán <code>curr = prev + curr.repeat(count)</code>.</li>
</ul>
<p><strong>Vì sao làm bước này:</strong> luyện trọn 3 kiểu ứng dụng kinh điển của stack thường ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Bài 3.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-4-luyen">Bài 3.4</a>: khớp cặp gần nhất (LC 20), hoàn tác thư mục gần nhất (LC 71), và cất ngữ cảnh dở dang khi gặp ngoặc lồng (LC 394 — bản chất là tự viết call stack bằng tay).</p>
<p><strong>Chạy kiểm thử:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T1 lab3.test.mjs</code></pre>
<div class="out">✔ T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed (1.033625ms)
✔ T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name (0.1145ms)
✔ T1.3 decodeDeviceCommand: nested repeats and multi-digit counts (0.110042ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.989125</div>
<p><strong>Đạt khi:</strong> lệnh trên báo <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>, trong đó <code>"{[()]}["</code> trả <code>false</code> và <code>"12[p]"</code> trả đúng 12 chữ <code>'p'</code> (thời gian <code>ms</code> của bạn sẽ khác).</p>

<h4>Nhiệm vụ 2 — Monotonic stack &amp; monotonic deque trong O(n)</h4>
<p><strong>Việc phải làm:</strong> cài đặt <code>daysUntilHotter(temps)</code> và <code>maxWindowSpikes(watts, k)</code> trong <code>lab3.mjs</code>.</p>
<ul>
  <li><code>daysUntilHotter(temps)</code>: với mỗi ngày đo nhiệt độ phòng máy chủ, trả về số ngày phải chờ để gặp ngày nóng hơn <em>hẳn</em> (<code>temps[j] &gt; temps[i]</code>), không có thì <code>0</code>. Dùng một monotonic stack giảm dần chứa <strong>chỉ số</strong> (không lưu giá trị nhiệt độ!). Trước khi push <code>i</code>, pop mọi chỉ số <code>j</code> đang chờ mà <code>temps[i] &gt; temps[j]</code> và ghi <code>ans[j] = i - j</code>. Mỗi chỉ số chỉ vào 1 lần, ra tối đa 1 lần ⇒ O(n) khấu hao.</li>
  <li><code>maxWindowSpikes(watts, k)</code>: trả về công suất lớn nhất của mọi cửa sổ liên tiếp độ dài <code>k</code> (trả <code>[]</code> nếu <code>k &lt;= 0 || k &gt; watts.length</code>). Dùng monotonic deque giảm dần chứa <strong>chỉ số</strong> bằng mảng thường hoặc <code>Int32Array</code> kèm hai con trỏ <code>head</code>, <code>tail</code> — <strong>tuyệt đối không gọi <code>Array.shift()</code></strong>. Với từng <code>i</code>: (1) bỏ đầu nếu <code>dq[head] &lt;= i - k</code>; (2) giảm <code>tail</code> chừng nào <code>watts[dq[tail - 1]] &lt;= watts[i]</code>; (3) ghi <code>dq[tail++] = i</code>; (4) từ <code>i &gt;= k - 1</code> trở đi, đưa <code>watts[dq[head]]</code> vào kết quả.</li>
</ul>
<p><strong>Vì sao làm bước này:</strong> monotonic stack (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Bài 3.1</a>, LC 739) và monotonic deque (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>, LC 239) là cặp vũ khí đưa thuật toán O(n²) / O(n·k) xuống O(n) hay bị hỏi nhất trong phỏng vấn. Lưu chỉ số thay vì giá trị là chìa khoá để tính khoảng cách <code>i - j</code> và biết chính xác khi nào đầu deque trượt khỏi cửa sổ.</p>
<p><strong>Chạy kiểm thử:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T2 lab3.test.mjs</code></pre>
<div class="out">✔ T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail (1.226042ms)
✔ T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n (0.120541ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.501833</div>
<p><strong>Đạt khi:</strong> lệnh trên báo <code>tests 2</code>, <code>pass 2</code>, <code>fail 0</code>, dãy bằng nhau <code>[34, 34, 34]</code> trả <code>[0, 0, 0]</code>, mảng toàn số âm trả số âm lớn nhất (không phải <code>0</code>), và mã không chứa lời gọi <code>Array.shift()</code>.</p>

<h4>Nhiệm vụ 3 — Bộ đệm vòng, Queue hai stack &amp; BFS 8 hướng trên lưới phòng lab</h4>
<p><strong>Việc phải làm:</strong> hoàn thiện <code>CircularJobQueue</code>, <code>TwoStackQueue</code> và <code>shortestLabRoute(grid)</code> trong <code>lab3.mjs</code>.</p>
<ul>
  <li><code>CircularJobQueue</code> (LC 622): hàng đợi sức chứa cố định giống kiểu hàng đợi có trần <code>LLM_LOCAL_HANG_TOI_DA</code> trong <code>hangDoi.ts</code> của <code>cuongthai.com</code>. Lưu <code>head</code> và <code>count</code> (không dùng <code>head === tail</code> để phân biệt đầy và rỗng). Ô ghi mới nằm tại <code>(this.head + this.count) % this.cap</code>; khi <code>dequeue()</code> thì tăng <code>this.head = (this.head + 1) % this.cap</code> và giảm <code>count</code>.</li>
  <li><code>TwoStackQueue</code> (LC 232): <code>push(x)</code> đẩy vào <code>inbox</code>; <code>_pourIfNeeded()</code> chỉ đổ từ <code>inbox</code> sang <code>outbox</code> <strong>khi <code>outbox.length === 0</code></strong> và cộng <code>this.transferCount++</code> mỗi lần chuyển một phần tử. Test <code>T3.2</code> đẩy 100 phần tử chia làm 2 đợt và kiểm <code>q.transferCount === 100</code> — minh hoạ trực quan chi phí O(1) khấu hao.</li>
  <li><code>shortestLabRoute(grid)</code> (LC 1091): đường ngắn nhất tính theo số ô từ góc <code>(0, 0)</code> tới <code>(n - 1, n - 1)</code>, đi 8 hướng qua ô <code>0</code> (<code>1</code> là vật cản), không tới được trả <code>-1</code>. Phải kiểm ô đầu/cuối bị chặn trước, xử lý lưới <code>1×1</code>, đánh dấu <code>visited</code> <strong>ngay lúc đưa vào hàng</strong> (không chờ tới lúc lấy ra), và dùng hàng đợi chỉ số <code>head++</code> thay vì <code>shift()</code>. (Các thuật toán đồ thị nâng cao hơn như BFS nhiều nguồn, sắp xếp tô-pô và Dijkstra bạn sẽ học kỹ ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Chương 7 — Bài 7.2</a>.)</li>
</ul>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a> nhấn mạnh rằng cách cài đặt queue quyết định chương trình sống hay chết khi tải lớn: ring buffer chặn phình bộ nhớ, đổ lười chứng minh khấu hao, còn đánh dấu lúc enqueue ngăn hàng đợi BFS phình bản trùng.</p>
<p><strong>Chạy kiểm thử:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T3 lab3.test.mjs</code></pre>
<div class="out">✔ T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order (1.360834ms)
✔ T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count (0.153209ms)
✔ T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target (0.137542ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.063125</div>
<p><strong>Đạt khi:</strong> lệnh trên báo <code>tests 3</code>, <code>pass 3</code>, <code>fail 0</code>, <code>CircularJobQueue</code> quay vòng ghi đè đúng ô trống đầu mảng sau khi <code>dequeue()</code>, <code>TwoStackQueue.transferCount</code> bằng đúng <code>100</code>, và lưới có ô đầu bị chặn trả <code>-1</code>.</p>

<h4>Nhiệm vụ 4 — Kỷ luật con trỏ danh sách liên kết &amp; tự viết LRU cache từ gốc</h4>
<p><strong>Việc phải làm:</strong> hoàn thiện <code>mergeSortedLogs(a, b)</code>, <code>removeNthLogFromEnd(head, n)</code>, <code>reverseLogGroups(head, k)</code> và <code>LabLruCache</code> trong <code>lab3.mjs</code>.</p>
<ul>
  <li><code>mergeSortedLogs(a, b)</code> (LC 21): tạo nút giả <code>dummy</code> và con trỏ <code>tail</code>, chọn <code>a</code> khi <code>a.val &lt;= b.val</code> để giữ tính ổn định, hết một bên thì nối phần còn lại trong O(1).</li>
  <li><code>removeNthLogFromEnd(head, n)</code> (LC 19): đặt nút giả <code>dummy</code> trước <code>head</code>, cho cả <code>fast</code> và <code>slow</code> xuất phát từ <code>dummy</code>, đẩy <code>fast</code> đi trước <code>n + 1</code> bước để <code>slow</code> dừng ngay trước nút cần xoá, rồi nối <code>slow.next = slow.next.next</code> và trả <code>dummy.next</code>. Cả ca xoá <code>head</code> (<code>[101, 202, 303], n = 3</code>) lẫn ca danh sách 1 nút (<code>[777], n = 1</code>) đều chạy mượt không cần nhánh <code>if</code> riêng.</li>
  <li><code>reverseLogGroups(head, k)</code> (LC 25): duyệt danh sách theo từng khối đủ <code>k</code> nút xuất phát từ nút giả. Nếu còn ít hơn <code>k</code> nút ở đuôi thì giữ nguyên phần đuôi ngắn đó và dừng; ngược lại đảo khối <code>k</code> nút tại chỗ rồi nối khít khối vừa đảo giữa nút đứng trước nó và phần còn lại của danh sách (thời gian O(n), bộ nhớ phụ O(1); xem Gợi ý 3 nếu bị rối thứ tự nối con trỏ).</li>
  <li><code>LabLruCache</code> (LC 146): ghép <code>this.map</code> (khoá → nút) với danh sách liên kết đôi có sẵn 2 nút lính canh <code>this.head &lt;-&gt; ... &lt;-&gt; this.tail</code>. Viết hai hàm phụ <code>_remove(node)</code> và <code>_insertFront(node)</code>. Khi <code>get(key)</code>: không có trả <code>-1</code>; có thì gỡ và chèn nút lên đầu rồi trả <code>node.val</code>. Khi <code>put(key, val)</code>: nếu khoá đã có thì cập nhật <code>val</code> và đưa lên đầu (không loại ai cả!); nếu mới thì tạo nút chứa <strong>cả <code>key</code> lẫn <code>val</code></strong>, chèn đầu, lưu vào <code>map</code>, và nếu <code>map.size &gt; cap</code> thì gỡ <code>this.tail.prev</code>, xoá <code>victim.key</code> khỏi <code>map</code> và tăng <code>this.evictions</code>.</li>
</ul>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Bài 3.3</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-4-luyen">Bài 3.4</a> gom hầu hết đề phỏng vấn danh sách liên kết về 4 nước đi con trỏ: nút giả, khoảng cách <code>n + 1</code>, đảo ba con trỏ có cất <code>next</code>, và <code>Map</code> + danh sách liên kết đôi cho LRU O(1).</p>
<p><strong>Chạy kiểm thử:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern=T4 lab3.test.mjs</code></pre>
<div class="out">✔ T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs (0.911084ms)
✔ T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list (0.104875ms)
✔ T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail (0.0975ms)
✔ T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal (0.1535ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.659875</div>
<p><strong>Đạt khi:</strong> lệnh trên báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, và chạy đủ <code>node --test --test-reporter=spec lab3.test.mjs</code> xanh trọn 12/12.</p>

<h4>Nhiệm vụ 5 — Sửa sự cố staging: chẩn đoán và vá 4 lỗi thật của Chương 3</h4>
<p><strong>Chuyện vừa xảy ra trên staging:</strong> 4 cảnh báo cùng nổ trên môi trường thử nghiệm của LabFlow — công thức tính cước trả số âm sai, một kịch bản IoT lồng sâu đánh sập tiến trình worker vì tràn stack, chuỗi kiểm toán làm treo endpoint thành vòng lặp vô tận, còn bộ đệm xem trước phòng lab vẫn trả về khoá đáng lẽ đã bị đẩy đồng thời rò rỉ bộ nhớ. Cả 4 đoạn mã hỏng nằm trong <code>incident-buggy.mjs</code>.</p>
<p><strong>Bước 1 — chạy bộ test sự cố để tái hiện đủ 4 triệu chứng trước:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✖ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.868917ms)
✖ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (1.947833ms)
✖ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.150709ms)
✖ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.20725ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.675208
…
✖ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.868917ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  -11 !== 11
…
✖ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (1.947833ms)
  RangeError: Maximum call stack size exceeded
…
✖ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.150709ms)
  Error: Cycle detected while traversing linked list (exceeded 20 steps)
…
✖ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.20725ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  'busy' !== -1</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc triệu chứng</span><span class="lz-d">Khớp từng test trượt với dấu hiệu: <code>-11 !== 11</code> (5A), <code>RangeError: Maximum call stack size exceeded</code> (5B), <code>Cycle detected</code> (5C), <code>'busy' !== -1</code> (5D).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm bất biến bị vỡ</span><span class="lz-d">Mở từng hàm lỗi trong <code>incident-buggy.mjs</code>, lần vết từ ca kiểm trượt đầu tiên lẫn các ca kiểm phía sau trong cùng bài test (vài hàm giấu thêm lỗi tầng hai!), rồi chỉ ra bất biến bị phá vỡ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá gọn tại chỗ</span><span class="lz-d">Sửa trực tiếp cả 4 lỗi trong <code>incident-buggy.mjs</code>, không đụng vào <code>incident.test.mjs</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm chứng &amp; ghi nhật ký</span><span class="lz-d">Cho <code>incident.test.mjs</code> xanh 4/4 rồi ghi nguyên nhân gốc từng lỗi (1–2 câu) vào <code>NOTES.md</code>.</span></div>
</div>

<p><strong>Vì sao làm bước này:</strong> 4 cảnh báo này tái hiện đúng các nhóm sự cố thực tế đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Bài 3.1</a> (tính biểu thức RPN với ca biên số âm và lỗi tràn ngăn xếp do đầu vào lồng sâu kiểu CVE-2020-36518) và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Bài 3.3</a> (lỗi hỏng con trỏ danh sách liên kết tại chỗ và phá vỡ bất biến của LRU cache). Tự tay lần ra nguyên nhân gốc — kể cả lỗi tầng hai ẩn sau dòng assertion trượt đầu tiên — chính là điều Nhiệm vụ 5 chấm điểm.</p>
<p><strong>Bước 2 — sau khi vá <code>incident-buggy.mjs</code>, chạy lại:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✔ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.444333ms)
✔ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (2.892875ms)
✔ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.136958ms)
✔ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.110834ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 66.189625</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code> mà không sửa tệp test, và bạn đã ghi đủ 4 nguyên nhân gốc vào <code>NOTES.md</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca) &amp; 4 phép đo hiệu năng thật</h4>
<p><strong>Việc phải làm:</strong> mở <code>bench.mjs</code> và hoàn thiện hai chỗ <code>TODO</code>:</p>
<ol>
  <li>Viết hàm trọng tài vét cạn O(n·k) <code>bruteWindowMax(nums, k)</code> (trả <code>[]</code> nếu <code>k &lt;= 0 || k &gt; nums.length</code>; ngược lại quét từng cửa sổ <code>[i .. i + k - 1]</code> tìm phần tử lớn nhất).</li>
  <li>Tự thêm ít nhất 1 ca biên vào mảng <code>CUSTOM_EDGE_CASES</code> (ví dụ mảng toàn số âm bằng nhau hoặc mảng giảm hẳn buộc deque phải loại đầu hàng ở mọi bước).</li>
</ol>
<p><strong>Vì sao làm bước này:</strong> vài test tự nghĩ rất dễ bỏ sót lỗi lệch một (off-by-one). Kiểm thử đối chiếu 200 ca ngẫu nhiên có seed cố định với trọng tài vét cạn (bao gồm đối chiếu <code>LabLruCache</code> tự viết với bản ngắn dùng <code>Map</code> qua 200 × 40 = 8.000 thao tác ngẫu nhiên!) sẽ lôi mọi lỗi ẩn ra ánh sáng; còn 4 bảng đo thật cho bạn tự chứng kiến vách đá <code>Array.shift()</code> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>), cú nhảy O(n²) → O(n) của monotonic stack/deque, và sự khác biệt giữa LRU với FIFO kèm đòn xả trôi cache (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-3-linked-list">Bài 3.3</a>) ngay trên máy mình.</p>
<p><strong>Chạy và đọc bảng số đo thật:</strong></p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Queue Array.shift() vs head++ vs CircularJobQueue ---
n= 10000 | shift():     5.47 ms | head++:   0.39 ms | ring:   0.63 ms
n=100000 | shift():   832.49 ms | head++:   1.68 ms | ring:   1.62 ms
--- Benchmark 2: daysUntilHotter O(n^2) vs Monotonic Stack O(n) (decreasing input) ---
n=25000 | brute O(n^2):   189.61 ms | stack O(n):   0.68 ms
--- Benchmark 3: maxWindowSpikes O(n*k) vs Monotonic Deque O(n) ---
n=30000, k=4000 | brute O(n*k):   107.57 ms | deque O(n):   0.44 ms
--- Benchmark 4: LRU vs FIFO hit rate + cache-busting scan (capacity=8) ---
Hot requests (2000 total) | LRU hits: 1996 | FIFO hits: 1000
Cache-busting scan (8 one-off keys) | hot keys in LRU before: 4/4 | after: 0/4</div>
<p>Nhìn kỹ những con số chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — số mili-giây trên máy bạn sẽ khác, nhưng tỉ lệ trúng cache và hình dạng tăng trưởng sẽ giống hệt): ở <code>n = 100.000</code> (50.000 phần tử nằm chờ trong hàng), <code>Array.shift()</code> vọt lên <code>832.49 ms</code> trong khi <code>head++</code> (<code>1.68 ms</code>) và <code>CircularJobQueue</code> (<code>1.62 ms</code>) chỉ dưới 2 ms — nhanh hơn khoảng <strong>500 lần</strong>. Monotonic stack nhanh hơn vét cạn ~279 lần trên dãy nhiệt độ giảm dần, monotonic deque nhanh hơn vét cạn ~244 lần, còn LRU đạt tỉ lệ trúng khoá nóng gần gấp đôi FIFO (<code>1996</code> so với <code>1000</code>) — nhưng chỉ cần một lượt quét 8 khoá lạ dùng một lần là cả 4 khoá nóng bay sạch khỏi LRU (<code>4/4 → 0/4</code>).</p>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> thoát mã 0, in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: … PASS</code>, và bạn đã ghi đủ giải thích ngắn vào <code>NOTES.md</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng <code>Array.shift()</code> nhanh chỉ vì test nhỏ chạy mất 1 ms.</strong> Phép tối ưu left-trimming (cắt đầu mảng tại chỗ) của V8 che giấu chi phí O(n) của <code>shift()</code> khi hàng đợi còn nhỏ hơn khoảng 12.000–16.000 phần tử. Vượt qua vách đá đó, mỗi lần <code>shift()</code> phải dời cả mảng và biến một lượt BFS hay cửa sổ trượt O(n) thành O(n²) — đúng như Benchmark 1 vừa đo (<code>5.47 ms</code> ở 10k nhảy vọt lên <code>832.49 ms</code> ở 100k). Luôn dùng con trỏ <code>head++</code> hoặc bộ đệm vòng khi hàng đợi JS có thể phình lớn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên cắt <code>slow.next = null</code> hoặc làm mất <code>next</code> khi đảo con trỏ.</strong> Gán <code>curr.next = prev</code> trước khi cất <code>const next = curr.next</code> làm rơi trắng phần sau danh sách mà không ném lỗi nào; còn quên <code>slow.next = null</code> trong Reorder List (Sự cố 5C) khiến nút giữa vẫn trỏ vào đuôi vừa đảo, tạo chu trình lặp vô tận. Luôn vẽ 3–4 nút ra giấy và lần theo từng mũi tên trước khi code.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> RPN tính <code>['15', '4', '-']</code> ra <code>-11</code>, <code>['-9', '2', '/']</code> ra <code>-5</code>, hoặc <code>['-1', '2', '/']</code> ra <code>-0</code>. <strong>Nguyên nhân:</strong> lần <code>pop()</code> đầu tiên là toán hạng bên <em>phải</em> <code>b</code> chứ không phải <code>a</code>; <code>Math.floor(-4.5)</code> làm tròn xuống <code>-5</code> thay vì cắt về phía 0; và <code>Math.trunc(-1 / 2)</code> trả về <code>-0</code> làm <code>assert.equal(..., 0)</code> của <code>node:assert/strict</code> báo trượt. <strong>Cách sửa:</strong> tính <code>a - b</code> và dùng <code>Math.trunc(a / b) || 0</code>.</li>
  <li><strong>Triệu chứng:</strong> hàm kiểm ngoặc trả <code>true</code> với <code>"{[()]}["</code> hoặc ném <code>RangeError: Maximum call stack size exceeded</code> ở độ sâu 25.000. <strong>Nguyên nhân:</strong> quên kiểm <code>stack.length === 0</code> ở dòng cuối, hoặc viết đệ quy tốn một khung stack cho mỗi ký tự. <strong>Cách sửa:</strong> viết vòng lặp với stack mảng tự quản và trả về <code>stack.length === 0</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>daysUntilHotter([34, 34, 34])</code> trả <code>[1, 1, 0]</code> thay vì <code>[0, 0, 0]</code>. <strong>Nguyên nhân:</strong> dùng <code>&gt;=</code> thay vì <code>&gt;</code> trong khi đề đòi nóng hơn <em>hẳn</em>. <strong>Cách sửa:</strong> luôn xác nhận luật bằng nhau trước khi chọn <code>&gt;</code> hay <code>&gt;=</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>maxWindowSpikes</code> lệch kết quả hoặc trả <code>0</code> trên mảng toàn số âm. <strong>Nguyên nhân:</strong> lưu giá trị vào deque thay vì lưu chỉ số (không biết lúc nào đầu hàng đã trượt khỏi <code>i - k</code>) hoặc khởi tạo max bằng <code>0</code>. <strong>Cách sửa:</strong> luôn lưu chỉ số trong deque đơn điệu và khởi tạo max của trọng tài bằng <code>nums[i]</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>TwoStackQueue.transferCount</code> lớn hơn <code>100</code> rất nhiều (hoặc sai thứ tự FIFO). <strong>Nguyên nhân:</strong> đổ <code>inbox</code> sang <code>outbox</code> ở mọi lần <code>pop()</code>/<code>peek()</code> thay vì chỉ khi <code>outbox</code> rỗng. <strong>Cách sửa:</strong> bọc vòng đổ trong <code>if (this.outbox.length === 0)</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>LabLruCache</code> đẩy nhầm khoá nóng như FIFO hoặc rò rỉ kích thước <code>map</code>. <strong>Nguyên nhân:</strong> quên đưa nút lên đầu lúc <code>get()</code> / cập nhật <code>put()</code>, hoặc nút không lưu <code>key</code> nên lúc đẩy lại gọi <code>map.delete(victim.val)</code>. <strong>Cách sửa:</strong> đưa lên đầu sau mọi lượt chạm, lưu đủ <code>{ key, val, prev, next }</code> và xoá <code>victim.key</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự suy nghĩ trước. Chỉ mở từng tầng gợi ý một khi bạn bị kẹt quá 10 phút.</p>
<details><summary>Gợi ý 1 — Câu hỏi dẫn đường lần vết cho Nhiệm vụ 1–6</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> lần vết <code>"12[a2[b]]"</code> từng ký tự một — điều gì hỏng nếu bạn chỉ đọc số lặp 1 chữ số, và cần cất trạng thái bên ngoài nào ngay lúc gặp <code>'['</code>? Với <code>normalizeLabPath</code>, thử chạy tay <code>"/a/./b/../../c/"</code> và <code>"/..."</code> trên một stack.</li>
  <li><strong>Nhiệm vụ 2:</strong> nếu bạn lưu giá trị thô thay vì chỉ số, làm sao tính được số ngày phải chờ hay biết lúc nào đầu hàng đã trượt khỏi <code>i - k</code>? Thử chạy tay trên <code>[34, 34, 34]</code> để kiểm luật bằng nhau nên pop hay giữ lại.</li>
  <li><strong>Nhiệm vụ 3:</strong> vẽ bộ đệm vòng 3 ô sau chuỗi <code>enqueue×3, dequeue×2, enqueue×2</code> — vì sao <code>head === tail</code> bị nhập nhằng nếu thiếu <code>count</code>? Với <code>TwoStackQueue</code>, thử nghĩ xem thứ tự FIFO sẽ ra sao nếu đổ <code>inbox</code> khi <code>outbox</code> chưa rỗng. Với <code>shortestLabRoute</code>, vẽ lưới 2×2 trống để thấy vì sao đánh dấu <code>visited</code> lúc lấy ra sẽ đẩy ô <code>(1, 1)</code> vào hàng tới 2 lần.</li>
  <li><strong>Nhiệm vụ 4:</strong> vẽ danh sách 5 nút với <code>k = 2</code>: trước khi đảo một khối đủ <code>k</code> nút, bạn phải nhớ hai nút neo nào nằm ngoài khối để chuỗi không bị đứt, và nút nào sẽ trở thành đuôi mới của khối sau khi đảo? Với <code>LabLruCache</code>, khi đã cầm <code>tail.prev</code> trong O(1), nút đó cần thêm trường nào để xoá luôn khỏi <code>Map</code> trong O(1)?</li>
  <li><strong>Nhiệm vụ 5 (câu hỏi lần vết từng sự cố):</strong> hãy đọc <em>mọi</em> dòng assertion trong từng bài test của <code>incident.test.mjs</code>, đừng chỉ dừng ở dòng đầu tiên báo lỗi:
    <ul>
      <li><em>5A:</em> với <code>['15', '4', '-']</code>, số nào lấy ra trước là toán hạng bên trái? Sau đó kiểm cách JS làm tròn phép chia thương âm như <code>-9 / 2</code> và <code>-1 / 2</code>.</li>
      <li><em>5B:</em> <code>walk(0)</code> mở bao nhiêu khung lời gọi cho chuỗi 50.000 ký tự, và với <code>"{[()]}["</code> khi chạy hết chuỗi thì trong <code>stack</code> vẫn còn lại gì?</li>
      <li><em>5C:</em> vẽ <code>[10, 20, 30, 40, 50]</code> ngay sau bước 1 (<code>slow</code> ở <code>30</code>) và bước 2 (nửa sau đã đảo thành <code>50 → 40 → null</code>) — lúc bước 3 bắt đầu đan hai nửa, <code>30.next</code> đang trỏ vào đâu?</li>
      <li><em>5D:</em> lần vết <code>put(A), put(B), get(A), put(C)</code> trên cả danh sách lẫn <code>this.map</code> — vì sao <code>B</code> vẫn nằm trong cache, và <code>this.map.delete(...)</code> thực chất đã nhận tham số gì?</li>
    </ul>
  </li>
  <li><strong>Nhiệm vụ 6:</strong> thử chạy tay <code>bruteWindowMax</code> trên mảng toàn số âm <code>[-5, -5, -5, -5]</code> (đừng khởi tạo max bằng <code>0</code>!). Cho <code>NOTES.md</code>, đếm số lần tối đa một phần tử có thể đi từ <code>inbox → outbox</code>, rồi lần vết 8 ô của LRU và FIFO qua 20 yêu cầu đầu tiên của Benchmark 4.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Nguyên nhân gốc của cả 4 sự cố staging ở Nhiệm vụ 5</summary>
<ul>
  <li><strong>Sự cố 5A (<code>evalFormulaRpn</code>):</strong> có hai lỗi cùng lúc — <code>b - a</code> bị đảo ngược toán hạng (phải là <code>a - b</code>), và <code>Math.floor(a / b)</code> làm tròn xuống với số âm (<code>-9 / 2 → -5</code>) thay vì cắt về phía 0 (<code>Math.trunc(a / b) || 0 → -4</code>, trong đó <code>|| 0</code> chuẩn hoá luôn <code>-0</code> từ các thương như <code>-1 / 2</code> về <code>0</code>).</li>
  <li><strong>Sự cố 5B (<code>checkNestedCommands</code>):</strong> có hai lỗi — đệ quy <code>walk(i + 1)</code> làm tràn call stack của Node ở 25.000 ngoặc lồng nhau (đổi sang vòng <code>for</code> dùng chính mảng <code>stack</code>), và trả <code>true</code> ở cuối chuỗi bỏ sót dấu mở chưa đóng (phải kiểm <code>stack.length === 0</code>).</li>
  <li><strong>Sự cố 5C (<code>reorderAuditChain</code>):</strong> sau khi tìm điểm giữa <code>slow</code>, hàm đảo <code>slow.next</code> nhưng quên cắt <code>slow.next = null</code>. Nút giữa vẫn trỏ sang đuôi đã đảo, tạo thành vòng khép kín khi đan hai nửa.</li>
  <li><strong>Sự cố 5D (<code>BrokenLruCache</code>):</strong> có hai lỗi — <code>get(key)</code> không đưa nút vừa trúng lên đầu (làm LRU thoái hoá thành FIFO), và nút không lưu <code>key</code> nên lúc loại nút cuối lại gọi <code>this.map.delete(victim.val)</code> thay vì <code>this.map.delete(victim.key)</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Công thức nối con trỏ sát lời giải cho <code>reverseLogGroups</code> &amp; <code>LabLruCache</code></summary>
<p><strong>Thứ tự nối con trỏ trong <code>reverseLogGroups(head, k)</code>:</strong> bắt đầu bằng <code>before = dummy</code>. Trong vòng lặp ngoài, bước <code>k</code> lần từ <code>before</code> để lấy <code>kth</code>; nếu <code>kth === null</code> thì dừng. Cất <code>const after = kth.next; const first = before.next;</code>. Đảo chừng nào <code>curr !== after</code> với khởi đầu <code>let prev = after; let curr = first;</code> (nhờ đó nút đầu cũ <code>first</code> tự nối sẵn sang khối kế tiếp!). Cuối cùng nối <code>before.next = kth; before = first;</code>.</p>
<p><strong>Hai hàm phụ của <code>LabLruCache</code>:</strong> nhờ cặp nút lính canh <code>this.head</code> và <code>this.tail</code> luôn tồn tại, gỡ một nút thật chỉ mất 2 dòng không cần kiểm <code>null</code>: <code>node.prev.next = node.next; node.next.prev = node.prev;</code>. Chèn ngay sau <code>head</code> mất 4 dòng: <code>node.next = this.head.next; node.prev = this.head; this.head.next.prev = node; this.head.next = node;</code>.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Khớp ngoặc, chuẩn hoá đường dẫn &amp; giải mã lệnh</td><td>1.5</td><td><code>--test-name-pattern=T1 lab3.test.mjs</code> xanh 3/3 (bắt ngoặc hở, giữ tên <code>...</code>, xử lý số <code>12[p]</code>)</td></tr>
<tr><td>Nhiệm vụ 2 — Monotonic stack &amp; monotonic deque không <code>shift()</code></td><td>1.5</td><td><code>--test-name-pattern=T2 lab3.test.mjs</code> xanh 2/2; một lượt O(n); không gọi <code>Array.shift()</code></td></tr>
<tr><td>Nhiệm vụ 3 — Bộ đệm vòng, queue hai stack &amp; BFS 8 hướng</td><td>1.5</td><td><code>--test-name-pattern=T3 lab3.test.mjs</code> xanh 3/3; <code>transferCount === 100</code>; đánh dấu <code>visited</code> lúc enqueue</td></tr>
<tr><td>Nhiệm vụ 4 — Nút giả, đảo khối k tại chỗ &amp; LRU cache từ gốc</td><td>2</td><td><code>--test-name-pattern=T4 lab3.test.mjs</code> xanh 4/4; O(1) bộ nhớ phụ cho danh sách; danh sách liên kết đôi + Map lưu đủ <code>key</code></td></tr>
<tr><td>Nhiệm vụ 5 — Chẩn đoán &amp; vá đủ 4 sự cố staging (5A–5D)</td><td>2</td><td><code>incident.test.mjs</code> xanh 4/4 không sửa tệp test; ghi rõ nguyên nhân gốc trong <code>NOTES.md</code></td></tr>
<tr><td>Nhiệm vụ 6 — Trọng tài vét cạn, 200 ca đối chiếu, ca biên &amp; ghi chú số đo</td><td>1.5</td><td><code>node bench.mjs</code> in <code>200/200 PASS</code> + <code>CUSTOM-EDGE</code> đạt + 4 bảng đo; <code>NOTES.md</code> giải thích khấu hao &amp; xả trôi LRU</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Trọn bộ test <code>tests 16 / pass 16 / fail 0</code> + <code>node bench.mjs</code> mã thoát 0 + đủ <code>NOTES.md</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Chỉ đối chiếu phần này sau khi bạn đã tự chạy xanh bài của mình (hoặc đã đi hết cả 3 tầng gợi ý). Hãy đọc kỹ phần giải thích <em>vì sao</em> sau mỗi đoạn mã.</p>
<p><strong>1. Toàn bộ <code>lab3.mjs</code> hoàn chỉnh (Nhiệm vụ 1–4):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 3: Stacks, Queues &amp; Linked Lists)
// Run tests: node --test --test-reporter=spec lab3.test.mjs

export class ListNode {
  constructor(val, next = null) {
    this.val = val;
    this.next = next;
  }
}

export function fromArray(arr) {
  const dummy = new ListNode(0);
  let tail = dummy;
  for (const v of arr) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
}

export function toArray(head, maxSteps = 100000) {
  const out = [];
  let curr = head;
  let steps = 0;
  while (curr !== null) {
    if (steps &gt;= maxSteps) {
      throw new Error('Cycle detected while traversing linked list (exceeded ' + maxSteps + ' steps)');
    }
    out.push(curr.val);
    curr = curr.next;
    steps++;
  }
  return out;
}

// --- Task 1: Stack Matching, Path Normalization &amp; Nested Command Decoding ---

export function validateScriptBrackets(s) {
  const stack = [];
  const match = { ')': '(', ']': '[', '}': '{' };
  for (let i = 0; i &lt; s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (match[ch]) {
      if (stack.length === 0 || stack.pop() !== match[ch]) return false;
    }
  }
  return stack.length === 0;
}

export function normalizeLabPath(rawPath) {
  const stack = [];
  const parts = rawPath.split('/');
  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (stack.length &gt; 0) stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function decodeDeviceCommand(encoded) {
  const stack = [];
  let curr = '';
  let k = 0;
  for (let i = 0; i &lt; encoded.length; i++) {
    const ch = encoded[i];
    if (ch &gt;= '0' &amp;&amp; ch &lt;= '9') {
      k = k * 10 + (ch.charCodeAt(0) - 48);
    } else if (ch === '[') {
      stack.push([curr, k]);
      curr = '';
      k = 0;
    } else if (ch === ']') {
      const [prev, count] = stack.pop();
      curr = prev + curr.repeat(count);
    } else {
      curr += ch;
    }
  }
  return curr;
}

// --- Task 2: Monotonic Stack &amp; Monotonic Deque (O(n) Amortised) ---

export function daysUntilHotter(temps) {
  const ans = new Array(temps.length).fill(0);
  const stack = []; // indices waiting for a strictly warmer day; temps strictly/weakly decreasing bottom-&gt;top
  for (let i = 0; i &lt; temps.length; i++) {
    while (stack.length &gt; 0 &amp;&amp; temps[i] &gt; temps[stack[stack.length - 1]]) {
      const j = stack.pop();
      ans[j] = i - j;
    }
    stack.push(i);
  }
  return ans;
}

export function maxWindowSpikes(watts, k) {
  if (k &lt;= 0 || k &gt; watts.length) return [];
  const n = watts.length;
  const dq = new Int32Array(n); // ring-free monotonic deque backed by typed array with head/tail pointers
  let head = 0;
  let tail = 0;
  const out = [];

  for (let i = 0; i &lt; n; i++) {
    // 1. Evict front index if it slid out of window [i - k + 1 .. i]
    if (head &lt; tail &amp;&amp; dq[head] &lt;= i - k) head++;
    // 2. Pop from back while older values are &lt;= current value (they can never win again)
    while (head &lt; tail &amp;&amp; watts[dq[tail - 1]] &lt;= watts[i]) tail--;
    // 3. Push current index to back
    dq[tail++] = i;
    // 4. Record max once first full window of size k is formed
    if (i &gt;= k - 1) out.push(watts[dq[head]]);
  }
  return out;
}

// --- Task 3: Circular Queue, Two-Stack Queue &amp; 8-Direction Grid BFS ---

export class CircularJobQueue {
  constructor(capacity) {
    this.cap = capacity;
    this.buf = new Array(capacity);
    this.head = 0;
    this.count = 0;
  }

  enqueue(job) {
    if (this.count === this.cap) return false;
    const tail = (this.head + this.count) % this.cap;
    this.buf[tail] = job;
    this.count++;
    return true;
  }

  dequeue() {
    if (this.count === 0) return null;
    const job = this.buf[this.head];
    this.buf[this.head] = undefined;
    this.head = (this.head + 1) % this.cap;
    this.count--;
    return job;
  }

  peek() {
    if (this.count === 0) return null;
    return this.buf[this.head];
  }

  size() {
    return this.count;
  }

  isEmpty() {
    return this.count === 0;
  }

  isFull() {
    return this.count === this.cap;
  }
}

export class TwoStackQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
    this.transferCount = 0;
  }

  push(x) {
    this.inbox.push(x);
  }

  _pourIfNeeded() {
    if (this.outbox.length === 0) {
      while (this.inbox.length &gt; 0) {
        this.outbox.push(this.inbox.pop());
        this.transferCount++;
      }
    }
  }

  pop() {
    this._pourIfNeeded();
    if (this.outbox.length === 0) return null;
    return this.outbox.pop();
  }

  peek() {
    this._pourIfNeeded();
    if (this.outbox.length === 0) return null;
    return this.outbox[this.outbox.length - 1];
  }

  empty() {
    return this.inbox.length === 0 &amp;&amp; this.outbox.length === 0;
  }
}

export function shortestLabRoute(grid) {
  const n = grid.length;
  if (n === 0 || grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;
  if (n === 1) return 1;

  const dirs = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  const visited = Array.from({ length: n }, () =&gt; new Uint8Array(n));
  const qr = [];
  const qc = [];
  const qd = [];
  let head = 0;

  visited[0][0] = 1;
  qr.push(0);
  qc.push(0);
  qd.push(1);

  while (head &lt; qr.length) {
    const r = qr[head];
    const c = qc[head];
    const d = qd[head];
    head++;

    for (let k = 0; k &lt; dirs.length; k++) {
      const nr = r + dirs[k][0];
      const nc = c + dirs[k][1];
      if (nr &lt; 0 || nr &gt;= n || nc &lt; 0 || nc &gt;= n) continue;
      if (grid[nr][nc] === 1 || visited[nr][nc] === 1) continue;
      if (nr === n - 1 &amp;&amp; nc === n - 1) return d + 1;
      visited[nr][nc] = 1; // mark on enqueue so no cell enters the queue twice
      qr.push(nr);
      qc.push(nc);
      qd.push(d + 1);
    }
  }
  return -1;
}

// --- Task 4: Linked List Pointer Discipline &amp; From-Scratch LRU Cache ---

export function mergeSortedLogs(a, b) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (a !== null &amp;&amp; b !== null) {
    if (a.val &lt;= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}

export function removeNthLogFromEnd(head, n) {
  if (n &lt;= 0 || head === null) return head;
  const dummy = new ListNode(0, head);
  let fast = dummy;
  let slow = dummy;
  for (let i = 0; i &lt;= n; i++) {
    if (fast === null) return head;
    fast = fast.next;
  }
  while (fast !== null) {
    fast = fast.next;
    slow = slow.next;
  }
  slow.next = slow.next.next;
  return dummy.next;
}

export function reverseLogGroups(head, k) {
  if (k &lt;= 1 || head === null) return head;
  const dummy = new ListNode(0, head);
  let before = dummy;

  while (true) {
    let kth = before;
    for (let i = 0; i &lt; k &amp;&amp; kth !== null; i++) {
      kth = kth.next;
    }
    if (kth === null) break;

    const after = kth.next;
    const first = before.next;
    let prev = after;
    let curr = first;
    while (curr !== after) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }
    before.next = kth;
    before = first;
  }
  return dummy.next;
}

export class LabLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.evictions = 0;
    this.head = { key: null, val: null, prev: null, next: null };
    this.tail = { key: null, val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    this._remove(node);
    this._insertFront(node);
    return node.val;
  }

  put(key, val) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.val = val;
      this._remove(node);
      this._insertFront(node);
      return;
    }
    const node = { key, val, prev: null, next: null };
    this._insertFront(node);
    this.map.set(key, node);
    if (this.map.size &gt; this.cap) {
      const victim = this.tail.prev;
      this._remove(victim);
      this.map.delete(victim.key);
      this.evictions++;
    }
  }

  keysMostToLeast() {
    const keys = [];
    let curr = this.head.next;
    while (curr !== this.tail) {
      keys.push(curr.key);
      curr = curr.next;
    }
    return keys;
  }
}</code></pre>
<p><strong>2. Toàn bộ <code>incident-buggy.mjs</code> đã vá (Nhiệm vụ 5):</strong></p>
<pre><code class="language-javascript">// LabFlow — Task 5: Fixed incident module (all 4 Chapter 3 bugs resolved)
// Run tests: node --test --test-reporter=spec incident.test.mjs

// Fix 5A: preserve operand order (a - b), truncate division toward zero, and normalize -0 to 0
export function evalFormulaRpn(tokens) {
  const st = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop();
      const a = st.pop();
      if (t === '+') st.push(a + b);
      else if (t === '-') st.push(a - b);
      else if (t === '*') st.push(a * b);
      else st.push(Math.trunc(a / b) || 0);
    } else {
      st.push(Number(t));
    }
  }
  return st[0];
}

// Fix 5B: iterative explicit stack (no call-stack overflow at depth 25,000) + verify stack empty at end
export function checkNestedCommands(s) {
  const stack = [];
  let maxDepth = 0;
  const pairs = { ')': '(', ']': '[', '}': '{' };

  for (let i = 0; i &lt; s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      if (stack.length &gt; maxDepth) maxDepth = stack.length;
    } else if (pairs[ch]) {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) {
        return { valid: false, maxDepth: 0 };
      }
    }
  }
  const ok = stack.length === 0;
  return { valid: ok, maxDepth: ok ? maxDepth : 0 };
}

// Fix 5C: cut first half (slow.next = null) before reversing second half so interleaving creates no cycle
export function reorderAuditChain(head) {
  if (!head || !head.next) return head;

  let slow = head;
  let fast = head;
  while (fast.next &amp;&amp; fast.next.next) {
    slow = slow.next;
    fast = fast.next.next;
  }

  let prev = null;
  let curr = slow.next;
  slow.next = null; // CRITICAL: detach first half so the tail ends at null instead of forming a cycle
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }

  let p1 = head;
  let p2 = prev;
  while (p2) {
    const n1 = p1.next;
    const n2 = p2.next;
    p1.next = p2;
    p2.next = n1;
    p1 = n1;
    p2 = n2;
  }
  return head;
}

// Fix 5D: refresh recency on get() + store key inside each node so eviction deletes victim.key from Map
export class BrokenLruCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
    this.head = { key: null, val: null, prev: null, next: null };
    this.tail = { key: null, val: null, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _insertFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    this._remove(node);
    this._insertFront(node);
    return node.val;
  }

  put(key, val) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.val = val;
      this._remove(node);
      this._insertFront(node);
      return;
    }
    const node = { key, val, prev: null, next: null };
    this._insertFront(node);
    this.map.set(key, node);
    if (this.map.size &gt; this.cap) {
      const victim = this.tail.prev;
      this._remove(victim);
      this.map.delete(victim.key);
    }
  }
}</code></pre>
<p><strong>3. Phần hoàn thiện <code>bruteWindowMax</code> và <code>CUSTOM_EDGE_CASES</code> trong <code>bench.mjs</code> (Nhiệm vụ 6):</strong></p>
<pre><code class="language-javascript">function bruteWindowMax(nums, k) {
  if (k &lt;= 0 || k &gt; nums.length) return [];
  const out = [];
  for (let i = 0; i + k &lt;= nums.length; i++) {
    let mx = nums[i];
    for (let j = i + 1; j &lt; i + k; j++) {
      if (nums[j] &gt; mx) mx = nums[j];
    }
    out.push(mx);
  }
  return out;
}

const CUSTOM_EDGE_CASES = [
  { label: 'all equal negative', nums: [-5, -5, -5, -5], k: 2 },
  { label: 'strictly decreasing eviction', nums: [50, 40, 30, 20, 10], k: 3 },
];</code></pre>
<p><strong>4. Output chạy thật toàn bộ 16 unit test (<code>node --test --test-reporter=spec lab3.test.mjs incident.test.mjs</code>):</strong></p>
<div class="out">✔ Incident 5A — evalFormulaRpn: operand order and truncate-toward-zero division (0.4605ms)
✔ Incident 5B — checkNestedCommands: deep nesting (25,000) and unclosed opener (3.515209ms)
✔ Incident 5C — reorderAuditChain: interleaves without leaving a cycle (0.168667ms)
✔ Incident 5D — BrokenLruCache: refreshes recency on get and deletes evicted key from Map (0.182667ms)
✔ T1.1 validateScriptBrackets: nested, mismatched, closing-first, and unclosed (1.241542ms)
✔ T1.2 normalizeLabPath: dots, double slashes, root clamp, and triple-dot name (0.147ms)
✔ T1.3 decodeDeviceCommand: nested repeats and multi-digit counts (0.131167ms)
✔ T2.1 daysUntilHotter: strictly warmer next day with ties and decreasing tail (0.495166ms)
✔ T2.2 maxWindowSpikes: monotonic deque with negative values and k = 1 / k = n (0.129375ms)
✔ T3.1 CircularJobQueue: wrap-around indices, full/empty checks, and FIFO order (0.140916ms)
✔ T3.2 TwoStackQueue: FIFO order and O(1) amortised transfer count (0.155958ms)
✔ T3.3 shortestLabRoute: 8-direction BFS, blocked start/end, and unreachable target (0.160958ms)
✔ T4.1 mergeSortedLogs: merges two sorted lists and handles empty inputs (0.161958ms)
✔ T4.2 removeNthLogFromEnd: deletes tail, middle, head, and single-node list (0.217417ms)
✔ T4.3 reverseLogGroups: reverses full k-groups in-place and preserves short tail (0.112375ms)
✔ T4.4 LabLruCache: O(1) get/put, recency refresh, update without eviction, and victim removal (0.144458ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.963584</div>
<p><strong>5. Output chạy thật của <code>node bench.mjs</code> (đo trên macOS arm64, Node v26.8.1):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 2/2 PASS
--- Benchmark 1: Queue Array.shift() vs head++ vs CircularJobQueue ---
n= 10000 | shift():     5.47 ms | head++:   0.39 ms | ring:   0.63 ms
n=100000 | shift():   832.49 ms | head++:   1.68 ms | ring:   1.62 ms
--- Benchmark 2: daysUntilHotter O(n^2) vs Monotonic Stack O(n) (decreasing input) ---
n=25000 | brute O(n^2):   189.61 ms | stack O(n):   0.68 ms
--- Benchmark 3: maxWindowSpikes O(n*k) vs Monotonic Deque O(n) ---
n=30000, k=4000 | brute O(n*k):   107.57 ms | deque O(n):   0.44 ms
--- Benchmark 4: LRU vs FIFO hit rate + cache-busting scan (capacity=8) ---
Hot requests (2000 total) | LRU hits: 1996 | FIFO hits: 1000
Cache-busting scan (8 one-off keys) | hot keys in LRU before: 4/4 | after: 0/4</div>
<p><strong>6. Mẫu <code>NOTES.md</code> (Nhiệm vụ 5–6):</strong></p>
<div class="note-ct">
<ul>
  <li><strong>Sự cố 5A (<code>evalFormulaRpn</code>):</strong> phép trừ tính ngược <code>b - a</code> thay vì <code>a - b</code> (lần <code>pop()</code> đầu là toán hạng bên phải <code>b</code>), và phép chia dùng <code>Math.floor(a / b)</code> làm tròn thương âm về −∞ (<code>-9 / 2 → -5</code>) thay vì cắt về phía 0 (<code>Math.trunc(a / b) || 0 → -4</code>, đồng thời chuẩn hoá <code>-0</code> về <code>0</code>).</li>
  <li><strong>Sự cố 5B (<code>checkNestedCommands</code>):</strong> đệ quy <code>walk(i + 1)</code> mở một khung lời gọi cho mỗi ký tự nên ném <code>RangeError: Maximum call stack size exceeded</code> ở 25.000 cặp ngoặc lồng; đổi sang vòng <code>for</code> dùng stack mảng tự quản xử lý sạch tràn stack, và kiểm <code>stack.length === 0</code> ở cuối bắt được dấu mở dư.</li>
  <li><strong>Sự cố 5C (<code>reorderAuditChain</code>):</strong> đảo <code>slow.next</code> mà quên cắt <code>slow.next = null</code> khiến nút giữa vẫn trỏ sang đuôi nửa sau đã đảo, khép thành chu trình vô tận khi đan hai nửa.</li>
  <li><strong>Sự cố 5D (<code>BrokenLruCache</code>):</strong> <code>get(key)</code> không đưa nút vừa trúng lên đầu (làm LRU thoái hoá thành FIFO), và nút không lưu <code>key</code> nên lúc loại lại gọi <code>this.map.delete(victim.val)</code> thay vì <code>this.map.delete(victim.key)</code>, khiến khoá bị đẩy vẫn còn trong <code>Map</code> và gây rò rỉ bộ nhớ.</li>
  <li><strong>Vì sao <code>TwoStackQueue</code> đạt <code>transferCount === 100</code>:</strong> <code>_pourIfNeeded()</code> chỉ đổ <code>inbox</code> sang <code>outbox</code> khi <code>outbox</code> rỗng, và phần tử đã sang <code>outbox</code> không bao giờ quay lại <code>inbox</code>. Do đó mỗi phần tử đẩy vào chỉ chuyển <em>tối đa một lần</em> (0 lần nếu còn nằm trong <code>inbox</code>, 1 lần khi được rút ra); trong <code>T3.2</code> cả 100 phần tử được đẩy làm hai đợt 50 phần tử và rút sạch, nên tổng số lần chuyển là <code>50 + 50 = 100</code> (O(1) khấu hao).</li>
  <li><strong>Vì sao LRU thắng FIFO (<code>1996</code> so với <code>1000</code>) nhưng rớt về <code>0/4</code> sau lượt quét 8 khoá:</strong> ở Benchmark 4 (<code>cap = 8</code>), 4 khoá nóng lặp lại cách nhau đúng 8 lượt, xen kẽ 1:1 với các khoá lạnh duy nhất. Sau 4 lượt trượt đầu nạp <code>hot:0..3</code>, LRU làm mới vị trí khoá nóng lên đầu sau mỗi lần <code>get()</code> nên cả 4 khoá nóng luôn trụ lại trong nhóm đầu còn khoá lạnh mới chỉ đẩy khoá lạnh cũ (<code>2000 - 4 = 1996</code> lượt trúng). Ngược lại, FIFO không làm mới tuổi khi trúng, nên mỗi khoá nóng vào cache sau 1 lượt trượt, kịp trúng 1 lần sau đó 8 bước rồi bị các khoá lạnh chen vào đẩy khỏi đuôi — rơi vào chu kỳ trượt–trúng luân phiên 50% (<code>1000/2000</code> lượt trúng). Tuy nhiên vì LRU thuần luôn chèn mọi khoá mới lên đầu bất kể tần suất, một lượt quét <code>cap = 8</code> khoá lạ dùng một lần sẽ đẩy sạch cả 4 khoá nóng ra khỏi đuôi (<code>4/4 → 0/4</code>).</li>
</ul>
</div>
<p><strong>Vì sao lời giải chọn các thiết kế này:</strong></p>
<ul>
  <li><code>maxWindowSpikes</code> dùng <code>Int32Array(n)</code> với hai con trỏ <code>head</code>/<code>tail</code> thay cho <code>Array.shift()</code>: không tốn chi phí dời mảng, không rơi vào vách đá V8, giữ vững O(n) ở mọi kích thước.</li>
  <li><code>shortestLabRoute</code> lưu toạ độ bằng ba mảng phẳng (<code>qr</code>, <code>qc</code>, <code>qd</code>) và đánh dấu <code>visited[nr][nc] = 1</code> ngay lúc đưa vào hàng để mỗi ô vào hàng tối đa một lần.</li>
  <li><code>reverseLogGroups</code> đặt <code>prev = after</code> ngay từ đầu nên đuôi mới của khối tự nối thẳng vào khối kế tiếp mà không cần lượt duyệt thứ hai; sau đó <code>before = first</code> dời ngay tới nút đứng trước khối tiếp theo.</li>
  <li><code>LabLruCache</code> lưu cả <code>key</code> bên trong mỗi nút danh sách đôi kèm hai nút lính canh <code>head</code>/<code>tail</code>, giúp gỡ nút O(1) không cần nhánh kiểm <code>null</code> và xoá đúng khoá bị loại khỏi <code>Map</code> trong O(1).</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Largest Rectangle in Histogram (LC 84 — Hard, Bài 3.1):</strong> thêm hàm <code>maxPowerRackArea(heights)</code> dùng monotonic stack <em>tăng dần</em> chứa chỉ số kèm một cột lính canh cao <code>0</code> ở cuối để mỗi cột chốt đồng thời biên trái và biên phải trong một lượt O(n). <strong>Đạt khi:</strong> <code>[2, 1, 5, 6, 2, 3] → 10</code>, <code>[2, 4] → 4</code>, và qua 200 ca đối chiếu với trọng tài O(n²).</li>
  <li><strong>Đoạn con chênh lệch giới hạn bằng hai deque đơn điệu (LC 1438 — Medium, Bài 2.2 &amp; 3.4):</strong> thêm hàm <code>longestStableWindow(readings, limit)</code> ghép cửa sổ trượt co giãn (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Bài 2.2</a>) với hai deque đơn điệu không dùng <code>shift()</code> (một deque giảm cho max, một deque tăng cho min) để kiểm <code>max - min &lt;= limit</code> trong O(1). <strong>Đạt khi:</strong> <code>[10, 1, 2, 4, 7, 2], limit = 5 → 4</code>, <code>[4, 4, 4], limit = 0 → 3</code>, và qua 200 ca đối chiếu.</li>
  <li><strong>Cache chống quét Segmented LRU / 2Q (Bài 3.3 &amp; Redis):</strong> Benchmark 4 đã chứng minh 8 khoá lạ thổi bay toàn bộ 4 khoá nóng khỏi một LRU sức chứa 8. Hãy viết lớp <code>ScanResistantCache(cap)</code> theo mô hình <strong>Segmented LRU</strong> dùng chung tổng sức chứa <code>probation.size + protected.size &lt;= cap</code> (trong đó vùng <code>protected</code> có trần <code>Math.floor(cap / 2)</code> — tức 4 khi <code>cap = 8</code>): khoá mới đi vào <code>probation</code>; khi đầy ưu tiên đẩy khoá cũ nhất ở <code>probation</code> (chỉ đụng tới <code>protected</code> khi <code>probation</code> rỗng); thăng hạng khoá từ <code>probation</code> sang <code>protected</code> ngay ở <strong>lần trúng đầu tiên trong <code>probation</code></strong> (tức lần truy cập thứ hai), nếu <code>protected</code> vượt trần thì giáng nút LRU của <code>protected</code> về lại <code>probation</code>. (Hoặc cài 2Q cổ điển có thêm hàng ma <code>A1out</code> cỡ <code>cap</code>.) Chạy lại đúng tải Benchmark 4 + lượt quét 8 khoá lạ. <strong>Đạt khi:</strong> khoá nóng vẫn đạt &gt;1.900/2.000 lượt trúng (1.996/2.000 với Segmented LRU, hoặc 1.992/2.000 với 2Q) <em>và</em> cả 4/4 khoá nóng sống sót sau lượt quét 8 khoá lạ.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Toàn bộ các cấu trúc bạn vừa viết đều đang chạy hằng ngày trong backend Node.js / Java thật — kể cả chính <code>cuongthai.com</code>: mảng lịch sử hoàn tác trong <code>HandCanvas.tsx</code>, chốt giới hạn độ sâu chống DoS tràn stack (giới hạn mặc định 5 của <code>qs</code>, <code>express.json({ limit: '10mb' })</code>, lỗ hổng CVE-2020-36518 của Jackson), hàng đợi có trần kèm chuyển cổng dự phòng trong <code>hangDoi.ts</code> và hàng đợi job <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">BullMQ trên Redis</a>, cơ chế <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-2-event-loop">event loop của Node.js</a> (chỉ kéo việc từ hàng đợi khi call stack rỗng), và hai chính sách cache thật (<code>anhTrangIelts</code> dùng LRU còn <code>gifs.routes.ts</code> / <code>projectCache.ts</code> dùng FIFO kèm TTL (thời gian sống), song song với <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">các chính sách đẩy khoá Redis</a> như <code>allkeys-lru</code> và <code>allkeys-lfu</code>).</p>
<ul>
  <li><strong>Câu hỏi 1: "Monotonic stack của em có vòng <code>while</code> nằm trong <code>for</code>. Sao lại bảo là O(n) chứ không phải O(n²)?"</strong><br /><em>Trả lời mẫu:</em> "Thay vì nhân hai cận vòng lặp, em đếm tổng số thao tác stack trên toàn bộ lượt chạy: mỗi chỉ số chỉ được push đúng 1 lần và pop tối đa 1 lần, nên tổng số lần chạy của vòng <code>while</code> không bao giờ vượt quá <code>n</code> — tức O(n) khấu hao (<em>each index is pushed and popped at most once</em>)."</li>
  <li><strong>Câu hỏi 2: "Trong Node.js, vì sao không nên viết hàng đợi BFS bằng <code>Array.shift()</code>, và nên thay bằng gì?"</strong><br /><em>Trả lời mẫu:</em> "<code>shift()</code> tốn O(n) mỗi lần gọi khi mảng vượt ngưỡng tối ưu left-trimming của V8 (~12–16 nghìn phần tử), biến BFS O(n) thành O(n²) và dễ dính tấn công độ phức tạp thuật toán. Em dùng con trỏ <code>head++</code> cho hàng đợi chạy một lần hoặc bộ đệm vòng <code>(head + count) % cap</code> cho hàng đợi chạy lâu dài (bên Java thì dùng <code>ArrayDeque</code> thống nhất cặp <code>offerLast</code>/<code>pollFirst</code>, tuyệt đối không dùng lớp <code>Stack</code> cũ hay trộn <code>push</code> với <code>poll</code>)."</li>
  <li><strong>Câu hỏi 3: "Vì sao LRU cache O(1) cần CẢ hash map lẫn danh sách liên kết đôi, và khi nào LRU chạy kém?"</strong><br /><em>Trả lời mẫu:</em> "Hash map tra khoá trong O(1) nhưng không có thứ tự độ mới; danh sách liên kết đôi gỡ và chèn lại một nút đang cầm trong O(1) (danh sách đơn mất O(n) để tìm nút trước đó). Mỗi nút còn phải lưu cả <code>key</code> để khi đẩy <code>tail.prev</code> thì xoá được khỏi map trong O(1). Đi làm em sẽ dùng sẵn <code>Map</code> (delete+set) hoặc <code>LinkedHashMap(accessOrder=true)</code> kèm TTL — còn nếu hệ thống hay có lượt quét tuần tự hoặc bị cache-busting thì em đổi sang LFU (loại khoá ít dùng nhất) hoặc 2Q/segmented LRU vì chỉ một lượt quét bằng sức chứa là xả trôi LRU thuần."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">LIFO / Stack (vào sau ra trước / ngăn xếp)</span><span class="v">Chỉ thao tác ở một đầu với push, pop, peek đều O(1); dùng cho khớp cặp, hoàn tác và ngữ cảnh lồng nhau.</span></div>
  <div class="kv"><span class="k">Monotonic stack / deque (ngăn xếp / hàng đợi hai đầu đơn điệu)</span><span class="v">Cấu trúc luôn giữ thứ tự tăng hoặc giảm để tìm phần tử lớn/nhỏ hơn kế tiếp hoặc max cửa sổ trượt trong O(n).</span></div>
  <div class="kv"><span class="k">Amortised O(1) (O(1) khấu hao)</span><span class="v">Một vài bước riêng lẻ tốn nhiều công (đổ inbox → outbox, pop nhiều phần tử), nhưng tổng n thao tác vẫn chỉ là O(n).</span></div>
  <div class="kv"><span class="k">Ring buffer / Circular queue (bộ đệm vòng / hàng đợi vòng)</span><span class="v">Mảng kích thước cố định quay vòng bằng <code>% cap</code>; dùng <code>head</code> + <code>count</code> để khỏi dời phần tử và phân biệt đầy/rỗng.</span></div>
  <div class="kv"><span class="k">Dummy node / Sentinel (nút giả / nút lính canh)</span><span class="v">Nút giả đặt trước <code>head</code> (và ở <code>tail</code> trong danh sách đôi) giúp bỏ hết các nhánh xử lý riêng với <code>null</code>.</span></div>
  <div class="kv"><span class="k">Call stack overflow (tràn ngăn xếp lời gọi)</span><span class="v">Lỗi <code>RangeError: Maximum call stack size exceeded</code> khi độ sâu đệ quy vượt giới hạn khung stack cố định của tiến trình.</span></div>
  <div class="kv"><span class="k">LRU vs FIFO eviction (đẩy theo độ mới vs vào trước ra trước)</span><span class="v">LRU loại khoá lâu nhất chưa dùng (có làm mới khi trúng); FIFO loại khoá chèn sớm nhất bất kể có đang nóng hay không.</span></div>
  <div class="kv"><span class="k">Cache-busting / Scan pollution (phá cache / ô nhiễm do quét)</span><span class="v">Loạt khoá dùng một lần bằng đúng sức chứa quét sạch mọi khoá nóng ra khỏi LRU cache thuần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Stack giải câu hỏi "thứ dang dở gần nhất là gì?" — khớp ngoặc, chuẩn hoá đường dẫn, giải mã lệnh lồng nhau và (với bất biến đơn điệu) tìm phần tử lớn/nhỏ hơn kế tiếp trong O(n).</li>
  <li>Không bao giờ dùng <code>Array.shift()</code> cho hàng đợi hay deque cỡ lớn trong JavaScript: dùng con trỏ <code>head++</code>, bộ đệm vòng <code>(head + count) % cap</code> hoặc hai stack đổ lười để giữ đúng O(1) khấu hao.</li>
  <li>Kỷ luật con trỏ danh sách liên kết: cất <code>next</code> trước khi quay mũi tên, dùng nút giả, luôn cắt <code>slow.next = null</code> trước khi đan hai nửa, và đặt <code>prev = after</code> khi đảo từng khối <code>k</code> nút.</li>
  <li>LRU cache O(1) ghép <code>Map</code> với danh sách liên kết đôi có cặp nút lính canh và lưu <code>key</code> trong từng nút; nhớ làm mới độ mới ở cả <code>get</code> lẫn <code>put</code>, và nắm rõ điểm yếu bị xả trôi trước lượt quét khoá lạ.</li>
  <li>Luôn tự kiểm lời giải tối ưu bằng kiểm thử đối chiếu ngẫu nhiên với trọng tài vét cạn và đo tốc độ thật thay vì đoán bằng cảm giác.</li>
</ul>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về node --test, reporter và --test-name-pattern dùng xuyên suốt bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Reference</span><span class="lc-sub">Tra cứu thứ tự chèn của Map, Int32Array, Math.trunc so với Math.floor và chi phí Array.prototype.shift().</span></span>
</a>
</div>
`,
};
