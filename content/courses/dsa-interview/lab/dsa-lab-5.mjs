/**
 * dsa-interview — 🧪 Lab 5 — LabFlow Hierarchy, BST Index & Autocomplete Engine (Trees, BST & Trie) / 🧪 Lab 5 — Bộ phân cấp, chỉ mục BST & gợi ý tìm kiếm LabFlow (Cây, BST & Trie)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-5.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-5/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 5 — LabFlow Hierarchy, BST Index & Autocomplete Engine (Trees, BST & Trie)|||🧪 Lab 5 — Bộ phân cấp, chỉ mục BST & gợi ý tìm kiếm LabFlow (Cây, BST & Trie)",
  slug: "dsa-lab-5",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 5: tự tay cài đặt 12 mô-đun cây nhị phân, duyệt lặp DFS/BFS, khuôn đệ quy, BST, Trie gợi ý/ký tự đại diện và cầu nối khoảng cách K cho LabFlow bằng Node.js, vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Hands-on Lab 5 · Trees, BST &amp; Trie</span>
<h2>Build and debug the LabFlow Hierarchy, BST Index &amp; Autocomplete Engine</h2>
<p class="lead">Almost every tree interview question boils down to a traversal plus one extra line — yet a live <code>queue.length</code> loop, a recursive stack overflow at 10,000 nodes, a parent-only BST check, a leaked module variable, or a Trie <code>search()</code> missing <code>isEnd</code> silently breaks both coding interviews and production backends. In this lab, you will build 12 Chapter 5 tree, BST, and Trie modules for LabFlow from scratch, diagnose and patch 4 realistic incidents, and prove your engineering choices with 200 differential trials and 4 real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 5 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for booking university labs, lending hardware, and organizing lab documentation), your team is building the hierarchy, search-index, and type-ahead autocomplete engine. The requirements mirror both real production systems in <code>cuongthai.com</code> — recursive document walkers (<code>walk()</code> and <code>nodeText()</code> in <code>ghiNhanhNoiDung.ts</code>), sidebar flattening and search autocomplete (<code>SearchAutocomplete.tsx</code>), PostgreSQL B-tree code lookups (<code>nextCode()</code> in <code>projectRequest.service.ts</code>), and stack-overflow / cycle guards (<code>movePage</code> in <code>pages.service.ts</code>, <code>CVE-2020-36518</code>) — and the exact tree patterns asked in backend OJT / Intern <strong>Online Assessments (OA)</strong> and technical interviews.</p>
<p>Plan for <strong>90–120 minutes</strong> (or split cleanly into <strong>2 sessions</strong>: Session 1 for Tasks 1–4 until <code>lab5.test.mjs</code> is 12/12 green, Session 2 for Tasks 5–6). Every task directly drills a core lesson of Chapter 5: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">5.1 Tree traversal: DFS (pre/in/post) and level-order BFS</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">5.2 Recursion on trees: "what does the function return to parent?"</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">5.3 Binary search trees: validate, kth smallest, LCA, insert and delete</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">5.4 Trie: prefix tree and search autocomplete</a>, and the mixed problems in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">5.5 Practice set 5</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Traversals &amp; Build</span><span class="lz-v">Build LeetCode arrays via queue + <code>head</code> (not <code>2i+1</code>), implement explicit-stack pre/in/post DFS surviving 25,000-node chains, run single-pass BFS analytics (<code>levels</code>, <code>rightView</code>, <code>zigzag</code>), and reconstruct trees from pre+in in O(n) (Lessons 5.1 &amp; 5.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · Tree Recursion</span><span class="lz-v">Apply the 3-question template to <code>treeDiameter</code> (LC 543), sentinel <code>-1</code> <code>isHeightBalanced</code> (LC 110), negative-safe <code>maxPathSum</code> (LC 124), top-down <code>collectPathSums</code> (LC 113), general-tree <code>lowestCommonAncestorBT</code> (LC 236), and pre-order codec <code>serializeTree</code> / <code>deserializeTree</code> (LC 297 — Lessons 5.2 &amp; 5.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · BST Engine</span><span class="lz-v">Validate strict BSTs with ancestor open intervals <code>(lo, hi)</code> using <code>null</code> bounds (LC 98), stop early on iterative <code>kthSmallestBST</code> (LC 230), walk O(h)/O(1) <code>lcaBST</code> (LC 235), delete all 3 cases via in-order successor (LC 450), and build balanced BSTs from sorted arrays (LC 108 — Lesson 5.3).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Trie &amp; Distance K</span><span class="lz-v">Build <code>LabTrie</code> with <code>Map</code> children, shared <code>_walk()</code>, <code>passCount</code>, lexicographical early-stop <code>suggest()</code>, and wildcard <code>.</code> DFS (LC 208 &amp; 211), plus turn a tree into an undirected graph via parent map + BFS for <code>nodesAtDistanceK</code> (LC 863 — Lessons 5.4 &amp; 5.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Patch 4 Incidents</span><span class="lz-v">Reproduce, diagnose, and fix 4 realistic Chapter 5 bugs in <code>incident-buggy.mjs</code> covering level-order BFS, tree path recursion, BST validation, and Trie search/autocomplete — then document every root cause in <code>NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing</span><span class="lz-v">Write the O(n^2) <code>bruteTreeDiameter</code> referee and custom edge cases in <code>bench.mjs</code>, pass 200 seeded differential trials, and measure V8 recursion crash depth vs iterative BFS, BST sorted degeneration, diameter visits, and prefix-query tradeoffs.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> picture <em>pre/in/post-order DFS</em> as walking through folders on your laptop — copying a folder creates parent before children (pre-order), deleting a folder or summing disk size finishes children before parent (post-order), and reading a level-by-level org chart is BFS; picture <em>bottom-up tree recursion</em> as the academic office counting enrolled students — each class leader counts one room and reports a single number upward without ever seeing the whole university; picture a <em>BST</em> as library call-number signposts where every turn permanently narrows the allowed shelf range from all previous turns, not just the last sign; and picture a <em>Trie</em> as typing a name into your phone contacts — each letter steps one branch deeper, and a tiny flag marks where a real contact name ends.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can build binary trees from LeetCode level-order arrays using a queue, write iterative pre/in/post DFS with explicit stacks that never overflow V8 on 25,000-node chains, and run level-order BFS with a frozen <code>size</code> and O(1) <code>head</code> index.</li>
  <li>I can answer "what does my helper return to parent?" before coding — distinguishing the return value from a local global-best record, using sentinel <code>-1</code> to avoid O(n^2) recomputation, passing top-down parameters, and serializing trees unambiguously with <code>#</code>.</li>
  <li>I can enforce the ancestor-level open-interval BST invariant <code>(lo, hi)</code>, stop early on iterative in-order <code>k</code>-th queries, delete nodes across all three cases, and explain with real numbers why sorted inserts degenerate a plain BST into O(n^2).</li>
  <li>I can build a Unicode-safe <code>Map</code>-based Trie with <code>isEnd</code>, lexicographical early-stop autocomplete, wildcard DFS, and explain when sorted array + binary search beats a Trie on memory — plus convert a tree into a graph with a parent map to prepare for Chapter 7.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (finish Tasks 1–4 for 12/12 in <code>lab5.test.mjs</code>, then complete Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab5.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>: 1 built-in case plus at least 1 custom edge case you added), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have written <code>NOTES.md</code> containing: (1) 1–2 sentences explaining the root cause of each bug in Task 5 (5A–5D), (2) the exact stack-overflow depth measured on your machine in Benchmark 1 and why iterative BFS finishes 200,000 nodes cleanly, (3) why Benchmark 2's sorted steps grew 9x when <code>n</code> grew 3x (from 5,000 to 15,000), and (4) why Benchmark 4's sorted array + binary search is competitive with Trie for pure prefix counts.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ with a POSIX shell — macOS/Linux Terminal, or Git Bash / WSL on Windows — zero external packages, no <code>npm install</code>, no network required. Every starter file uses native ES modules (<code>.mjs</code>) and Node's built-in <code>node:test</code>. If you rewrite solutions in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 builds need <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below in an empty working directory to generate <code>khoi-dau/</code> with all 5 starter files in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab5.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 5: Trees, BST &amp; Trie)
// Run tests: node --test --test-reporter=spec lab5.test.mjs

export class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// --- Task 1: Tree Build, Iterative DFS &amp; Level-Order BFS (Lessons 5.1 &amp; 5.5) ---

export function buildTree(values) {
  // TODO: rebuild binary tree from LeetCode level-order array (with nulls)
  // Use a queue with a head index (NOT 2*i+1, NOT Array.shift())
  // Return null for empty array or values[0] === null / undefined
  throw new Error('TODO: implement buildTree');
}

export function iterativeTraversals(root) {
  // TODO: return { preorder, inorder, postorder } using explicit stacks (NO recursion!)
  // Must handle 25,000-node skewed chains without RangeError
  // - preorder: push right then left
  // - inorder: while (cur !== null || stack.length &gt; 0) slide left, pop &amp; record, go right
  // - postorder: mirror preorder (root, right, left) then reverse
  throw new Error('TODO: implement iterativeTraversals');
}

export function levelOrderAnalytics(root) {
  // TODO: single BFS pass with head index and frozen size = queue.length - head
  // Return { levels, rightView, zigzag }
  // - levels: array of level arrays top-to-bottom, left-to-right
  // - rightView: last value of each level (LC 199)
  // - zigzag: even depth left-to-right, odd depth right-to-left using index (size - 1 - k) (LC 103)
  throw new Error('TODO: implement levelOrderAnalytics');
}

export function buildFromPreIn(preorder, inorder) {
  // TODO: rebuild binary tree from unique preorder &amp; inorder arrays in O(n) (LC 105)
  // Build a Map(val -&gt; inorderIndex) once, advance a shared preIdx pointer, build left then right
  throw new Error('TODO: implement buildFromPreIn');
}

// --- Task 2: Tree Recursion — Bottom-Up, Top-Down, LCA &amp; Codec (Lessons 5.2 &amp; 5.5) ---

export function treeDiameter(root) {
  // TODO: longest path in EDGES between any two nodes (LC 543)
  // Helper returns subtree height (null -&gt; 0); updates local best = Math.max(best, l + r)
  throw new Error('TODO: implement treeDiameter');
}

export function isHeightBalanced(root) {
  // TODO: single-pass O(n) balance check (LC 110)
  // Helper returns subtree height, or sentinel -1 immediately if any subtree is unbalanced
  throw new Error('TODO: implement isHeightBalanced');
}

export function maxPathSum(root) {
  // TODO: maximum path sum between any two nodes, values may be negative (LC 124)
  // Initialize best = -Infinity (NOT 0!); clamp child gain with Math.max(0, gain(child))
  throw new Error('TODO: implement maxPathSum');
}

export function collectPathSums(root, targetSum) {
  // TODO: return all root-to-leaf paths whose values sum to targetSum (LC 113)
  // Top-down remaining sum; ONLY leaves (!node.left &amp;&amp; !node.right) can end a path; copy [...path]
  throw new Error('TODO: implement collectPathSums');
}

export function lowestCommonAncestorBT(root, pVal, qVal) {
  // TODO: LCA of two distinct values in a GENERAL binary tree (not BST — LC 236)
  // Return the TreeNode (or null if tree empty). Bottom-up: if both left &amp; right non-null, return node
  throw new Error('TODO: implement lowestCommonAncestorBT');
}

export function serializeTree(root) {
  // TODO: pre-order serialization with '#' for null, joined by ',' (LC 297)
  throw new Error('TODO: implement serializeTree');
}

export function deserializeTree(data) {
  // TODO: reconstruct tree from serializeTree() output using a shared read index
  throw new Error('TODO: implement deserializeTree');
}

// --- Task 3: Binary Search Trees — Validate, Kth, LCA, Delete &amp; Balance (Lesson 5.3) ---

export function isValidBST(root) {
  // TODO: strict BST validation using open interval (lo, hi) with null for unbounded (LC 98)
  // Every left descendant &lt; node.val, every right descendant &gt; node.val (no duplicates)
  throw new Error('TODO: implement isValidBST');
}

export function kthSmallestBST(root, k) {
  // TODO: iterative in-order traversal stopping early as soon as k reaches 0 (LC 230)
  // Return the k-th smallest value (1-indexed), or null if k is out of range
  throw new Error('TODO: implement kthSmallestBST');
}

export function lcaBST(root, pVal, qVal) {
  // TODO: iterative O(h) time, O(1) space LCA in a BST (LC 235)
  // Walk down while both pVal and qVal lie strictly on the same side; return the split TreeNode
  throw new Error('TODO: implement lcaBST');
}

export function deleteBSTNode(root, key) {
  // TODO: delete key from BST returning new subtree root (LC 450)
  // Handle 3 cases: 0 children -&gt; null; 1 child -&gt; return that child;
  // 2 children -&gt; copy in-order successor (min of right subtree), delete successor from right
  throw new Error('TODO: implement deleteBSTNode');
}

export function buildBalancedBST(sortedArr) {
  // TODO: build height-balanced BST from strictly sorted array (LC 108)
  // Pick mid = lo + Math.floor((hi - lo) / 2) as root, recurse on [lo, mid - 1] and [mid + 1, hi]
  throw new Error('TODO: implement buildBalancedBST');
}

// --- Task 4: LabFlow Trie, Autocomplete, Wildcards &amp; Distance-K Bridge (Lessons 5.4 &amp; 5.5) ---

export class LabTrie {
  constructor() {
    this.root = { children: new Map(), isEnd: false, passCount: 0 };
    this.nodeCount = 1;
  }

  _walk(str) {
    // TODO: follow characters of str from this.root; return final node or null if missing
    throw new Error('TODO: implement LabTrie._walk');
  }

  insert(word) {
    // TODO: If search(word) is already true, return false without changing anything;
    // otherwise walk/create nodes (incrementing this.nodeCount on each new node),
    // passCount++ on root and each node on the path, set isEnd = true, return true.
    throw new Error('TODO: implement LabTrie.insert');
  }

  search(word) {
    // TODO: use _walk(word) and check node.isEnd
    throw new Error('TODO: implement LabTrie.search');
  }

  startsWith(prefix) {
    // TODO: use _walk(prefix) !== null
    throw new Error('TODO: implement LabTrie.startsWith');
  }

  countPrefix(prefix) {
    // TODO: return number of inserted unique words starting with prefix in O(L)
    throw new Error('TODO: implement LabTrie.countPrefix');
  }

  suggest(prefix, k = 3) {
    // TODO: walk to prefix node, run pre-order DFS sorting Map keys lexicographically,
    // collect at most k words and STOP DFS immediately when result.length === k
    throw new Error('TODO: implement LabTrie.suggest');
  }

  searchWildcard(pattern) {
    // TODO: DFS matching pattern where '.' matches any single child key (LC 211)
    throw new Error('TODO: implement LabTrie.searchWildcard');
  }
}

export function nodesAtDistanceK(root, targetVal, k) {
  // TODO: return sorted array of all node values at exact edge distance k from targetVal (LC 863)
  // Step 1: build parent Map iteratively (find targetNode at the same time)
  // Step 2: BFS k layers from targetNode over [left, right, parent] with a seen Set
  // Return values sorted ascending numerically for deterministic comparison
  throw new Error('TODO: implement nodesAtDistanceK');
}
EOF
cat &gt; khoi-dau/lab5.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TreeNode,
  buildTree,
  iterativeTraversals,
  levelOrderAnalytics,
  buildFromPreIn,
  treeDiameter,
  isHeightBalanced,
  maxPathSum,
  collectPathSums,
  lowestCommonAncestorBT,
  serializeTree,
  deserializeTree,
  isValidBST,
  kthSmallestBST,
  lcaBST,
  deleteBSTNode,
  buildBalancedBST,
  LabTrie,
  nodesAtDistanceK,
} from './lab5.mjs';

// --- Task 1: Tree Build, Iterative DFS &amp; Level-Order BFS ---

test('T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map)', () =&gt; {
  assert.equal(buildTree([]), null);
  assert.equal(buildTree([null]), null);

  // Sparse array trap: [1, null, 2, 3] =&gt; 3 is LEFT child of 2, NOT index 3 of full tree
  const sparse = buildTree([1, null, 2, 3]);
  assert.equal(sparse.val, 1);
  assert.equal(sparse.left, null);
  assert.equal(sparse.right.val, 2);
  assert.equal(sparse.right.left.val, 3);
  assert.equal(sparse.right.right, null);

  // Rebuild LabFlow org blueprint from preorder + inorder (LC 105)
  const pre = [10, 6, 4, 8, 14, 18];
  const ino = [4, 6, 8, 10, 14, 18];
  const rebuilt = buildFromPreIn(pre, ino);
  const trav = iterativeTraversals(rebuilt);
  assert.deepEqual(trav.preorder, pre);
  assert.deepEqual(trav.inorder, ino);
  assert.deepEqual(trav.postorder, [4, 8, 6, 18, 14, 10]);

  // Left-skewed chain via pre/in
  const skew = buildFromPreIn([9, 7, 5], [5, 7, 9]);
  assert.equal(skew.left.left.val, 5);
  assert.equal(skew.right, null);
});

test('T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain', () =&gt; {
  assert.deepEqual(iterativeTraversals(null), {
    preorder: [],
    inorder: [],
    postorder: [],
  });

  const root = buildTree([10, 6, 14, 4, 8, null, 18]);
  assert.deepEqual(iterativeTraversals(root), {
    preorder: [10, 6, 4, 8, 14, 18],
    inorder: [4, 6, 8, 10, 14, 18],
    postorder: [4, 8, 6, 18, 14, 10],
  });

  // 25,000-node right-skewed chain: recursive DFS crashes V8 (~10k limit), explicit stack must survive
  const n = 25_000;
  const head = new TreeNode(0);
  let cur = head;
  for (let i = 1; i &lt; n; i++) {
    cur.right = new TreeNode(i);
    cur = cur.right;
  }
  const big = iterativeTraversals(head);
  assert.equal(big.preorder.length, n);
  assert.equal(big.inorder.length, n);
  assert.equal(big.postorder.length, n);
  assert.equal(big.preorder[0], 0);
  assert.equal(big.preorder[n - 1], n - 1);
  assert.equal(big.postorder[0], n - 1);
  assert.equal(big.postorder[n - 1], 0);
});

test('T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass', () =&gt; {
  assert.deepEqual(levelOrderAnalytics(null), {
    levels: [],
    rightView: [],
    zigzag: [],
  });

  const tree = buildTree([10, 6, 14, 4, 8, null, 18]);
  assert.deepEqual(levelOrderAnalytics(tree), {
    levels: [[10], [6, 14], [4, 8, 18]],
    rightView: [10, 14, 18],
    zigzag: [[10], [14, 6], [4, 8, 18]],
  });

  // Right-view trap: right subtree stops early, deepest visible node comes from left branch!
  const leftDeep = buildTree([10, 20, 30, 40, null, null, null, 50]);
  assert.deepEqual(levelOrderAnalytics(leftDeep), {
    levels: [[10], [20, 30], [40], [50]],
    rightView: [10, 30, 40, 50],
    zigzag: [[10], [30, 20], [40], [50]],
  });
});

// --- Task 2: Tree Recursion — Bottom-Up, Top-Down, LCA &amp; Codec ---

test('T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap)', () =&gt; {
  // Diameter off-root bend: longest path bends at node 2 (6 edges), through root is only 4
  const offRoot = buildTree([1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8]);
  assert.equal(treeDiameter(offRoot), 6);
  assert.equal(treeDiameter(buildTree([42])), 0);
  assert.equal(treeDiameter(null), 0);

  // Balanced trap: root's two subtrees both have height 3, but inner subtrees are unbalanced
  assert.equal(isHeightBalanced(buildTree([10, 6, 14, 4, 8, 12, 18])), true);
  assert.equal(isHeightBalanced(buildTree([1, 2, 2, 3, null, null, 3, 4, null, null, 4])), false);
  assert.equal(isHeightBalanced(null), true);

  // Max path sum: off-root bend with negative root, and all-negative single node
  assert.equal(maxPathSum(buildTree([-12, 8, 25, null, null, 14, 9])), 48); // 14 + 25 + 9
  assert.equal(maxPathSum(buildTree([-7])), -7);
  assert.equal(maxPathSum(buildTree([4, -2, -5])), 4);
});

test('T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT', () =&gt; {
  // Non-leaf trap: root=10 already equals target 10, but root has a child so NOT a valid path!
  assert.deepEqual(collectPathSums(buildTree([10, 5]), 10), []);
  assert.deepEqual(collectPathSums(null, 0), []);

  const costTree = buildTree([5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1]);
  assert.deepEqual(collectPathSums(costTree, 22), [
    [5, 4, 11, 2],
    [5, 8, 4, 5],
  ]);

  // General Binary Tree LCA (not a BST)
  const bt = buildTree([30, 50, 10, 60, 20, 0, 80, null, null, 70, 40]);
  assert.equal(lowestCommonAncestorBT(bt, 50, 10).val, 30);
  assert.equal(lowestCommonAncestorBT(bt, 50, 40).val, 50); // ancestor of the other
  assert.equal(lowestCommonAncestorBT(bt, 70, 80).val, 30);
  assert.equal(lowestCommonAncestorBT(bt, 70, 70).val, 70);
});

test('T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure', () =&gt; {
  assert.equal(serializeTree(null), '#');
  assert.equal(deserializeTree('#'), null);

  const cases = [
    [10, 6, 14, 4, 8, null, 18],
    [1, null, 2, null, 3, null, 4],
    [-15, 0, 2147483647, -2147483648, null],
  ];
  for (const arr of cases) {
    const orig = buildTree(arr);
    const encoded = serializeTree(orig);
    const decoded = deserializeTree(encoded);
    assert.equal(serializeTree(decoded), encoded);
    assert.deepEqual(levelOrderAnalytics(decoded).levels, levelOrderAnalytics(orig).levels);
  }
});

// --- Task 3: Binary Search Trees ---

test('T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints', () =&gt; {
  assert.equal(isValidBST(null), true);
  assert.equal(isValidBST(buildTree([2147483647])), true);
  assert.equal(isValidBST(buildTree([-2147483648])), true);
  assert.equal(isValidBST(buildTree([10, 6, 14, 4, 8, 12, 18])), true);

  // Grandparent trap: 9 &lt; 18 (valid vs parent 18), but 9 &lt; 12 (violates grandparent 12!)
  assert.equal(isValidBST(buildTree([12, 5, 18, null, null, 9, 24])), false);
  // Strict inequality: duplicates are invalid
  assert.equal(isValidBST(buildTree([8, 8, 10])), false);
  assert.equal(isValidBST(buildTree([8, 5, 8])), false);
});

test('T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk)', () =&gt; {
  const bst = buildTree([12, 6, 18, 3, 9, 15, 24, 1, null, 7, 10]);
  assert.equal(kthSmallestBST(bst, 1), 1);
  assert.equal(kthSmallestBST(bst, 4), 7);
  assert.equal(kthSmallestBST(bst, 7), 12);
  assert.equal(kthSmallestBST(bst, 10), 24);
  assert.equal(kthSmallestBST(bst, 99), null);

  assert.equal(lcaBST(bst, 1, 10).val, 6);
  assert.equal(lcaBST(bst, 6, 10).val, 6); // p is ancestor of q
  assert.equal(lcaBST(bst, 7, 24).val, 12);
  assert.equal(lcaBST(bst, 15, 24).val, 18);
});

test('T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108)', () =&gt; {
  // Build balanced BST from sorted equipment IDs
  const ids = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  let root = buildBalancedBST(ids);
  assert.equal(isValidBST(root), true);
  assert.equal(isHeightBalanced(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, ids);

  // Case 1: delete leaf (10)
  root = deleteBSTNode(root, 10);
  assert.equal(isValidBST(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 50, 60, 70, 80, 90]);

  // Case 2: delete node with 1 child (20 after 10 removed, or 80)
  root = deleteBSTNode(root, 80);
  assert.equal(isValidBST(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 50, 60, 70, 90]);

  // Case 3: delete node with 2 children (root 50)
  root = deleteBSTNode(root, 50);
  assert.equal(isValidBST(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 60, 70, 90]);

  // Deleting non-existent key leaves tree intact
  root = deleteBSTNode(root, 999);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 60, 70, 90]);
});

// --- Task 4: LabFlow Trie, Autocomplete, Wildcards &amp; Distance-K Bridge ---

test('T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix', () =&gt; {
  const trie = new LabTrie();
  assert.equal(trie.insert('labflow'), true);
  assert.equal(trie.insert('labflow'), false); // duplicate ignored
  assert.equal(trie.insert('labroom'), true);
  assert.equal(trie.insert('laser'), true);
  assert.equal(trie.insert('lamp'), true);
  assert.equal(trie.insert('lập-trình'), true); // Map supports Unicode/hyphens safely

  assert.equal(trie.search('labflow'), true);
  assert.equal(trie.search('lab'), false); // prefix only, isEnd is false!
  assert.equal(trie.startsWith('lab'), true);
  assert.equal(trie.startsWith('lập'), true);
  assert.equal(trie.search('lập-trình'), true);
  assert.equal(trie.countPrefix('la'), 4);
  assert.equal(trie.countPrefix('lab'), 2);
  assert.equal(trie.countPrefix('xyz'), 0);

  // Inserting prefix 'lab' flips isEnd without breaking existing words
  assert.equal(trie.insert('lab'), true);
  assert.equal(trie.search('lab'), true);
  assert.equal(trie.countPrefix('lab'), 3);
});

test('T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211)', () =&gt; {
  const trie = new LabTrie();
  // Deliberately insert OUT of alphabetical order to catch unsorted Map iteration
  for (const w of ['sensor-z', 'sensor-c', 'sensor-a', 'sensor-b', 'sensor', 'server-1']) {
    trie.insert(w);
  }
  assert.deepEqual(trie.suggest('sensor', 3), ['sensor', 'sensor-a', 'sensor-b']);
  assert.deepEqual(trie.suggest('s', 2), ['sensor', 'sensor-a']);
  assert.deepEqual(trie.suggest('missing', 3), []);

  // Wildcards
  assert.equal(trie.searchWildcard('sensor-.'), true);
  assert.equal(trie.searchWildcard('s....r'), true);
  assert.equal(trie.searchWildcard('s....r-.'), true);
  assert.equal(trie.searchWildcard('....'), false);
  assert.equal(trie.searchWildcard('sensor-..'), false);
});

test('T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863)', () =&gt; {
  const tree = buildTree([30, 50, 10, 60, 20, 0, 80, null, null, 70, 40]);
  assert.deepEqual(nodesAtDistanceK(tree, 50, 0), [50]);
  assert.deepEqual(nodesAtDistanceK(tree, 50, 1), [20, 30, 60]);
  assert.deepEqual(nodesAtDistanceK(tree, 50, 2), [10, 40, 70]);
  assert.deepEqual(nodesAtDistanceK(tree, 70, 3), [30, 60]);
  assert.deepEqual(nodesAtDistanceK(tree, 80, 5), [40, 70]);
  assert.deepEqual(nodesAtDistanceK(tree, 999, 2), []);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 REALISTIC CHAPTER 5 INCIDENTS (Task 5)
// Run: node --test --test-reporter=spec incident.test.mjs
// Diagnose each failure from the test output and patch the 4 buggy implementations below.

// Incident 5A (Lesson 5.1): investigate why levelOrderBuggy returns wrong level boundaries
export function levelOrderBuggy(root) {
  if (root === null) return [];
  const res = [];
  const queue = [root];
  while (queue.length &gt; 0) {
    const level = [];
    for (let k = 0; k &lt; queue.length; k++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}

// Incident 5B (Lesson 5.2): investigate why maxPathSumBuggy fails across consecutive calls and negative trees
let bestPathScore = 0;

export function maxPathSumBuggy(root) {
  if (root === null) return 0;
  function gain(node) {
    if (node === null) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    if (node.val + l + r &gt; bestPathScore) {
      bestPathScore = node.val + l + r;
    }
    return node.val + Math.max(l, r);
  }
  gain(root);
  return bestPathScore;
}

// Incident 5C (Lesson 5.3): investigate why isValidBSTBuggy accepts invalid BSTs
export function isValidBSTBuggy(root) {
  if (root === null) return true;
  if (root.left !== null &amp;&amp; root.left.val &gt; root.val) return false;
  if (root.right !== null &amp;&amp; root.right.val &lt; root.val) return false;
  return isValidBSTBuggy(root.left) &amp;&amp; isValidBSTBuggy(root.right);
}

// Incident 5D (Lesson 5.4): investigate why SearchTrieBuggy fails search() and suggest() tests
export class SearchTrieBuggy {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }

  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) {
        cur.children.set(ch, { children: new Map(), isEnd: false });
      }
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }

  _walk(str) {
    let cur = this.root;
    for (const ch of str) {
      if (!cur.children.has(ch)) return null;
      cur = cur.children.get(ch);
    }
    return cur;
  }

  search(word) {
    return this._walk(word) !== null;
  }

  suggest(prefix, k = 3) {
    const start = this._walk(prefix);
    if (!start) return [];
    const res = [];
    const chars = [...prefix];
    function dfs(node) {
      if (res.length &gt;= k) return;
      if (node.isEnd) {
        res.push(chars.join(''));
        if (res.length &gt;= k) return;
      }
      for (const [ch, child] of node.children.entries()) {
        chars.push(ch);
        dfs(child);
        chars.pop();
        if (res.length &gt;= k) return;
      }
    }
    dfs(start);
    return res;
  }
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { TreeNode } from './lab5.mjs';
import {
  levelOrderBuggy,
  maxPathSumBuggy,
  isValidBSTBuggy,
  SearchTrieBuggy,
} from './incident-buggy.mjs';

function makeTree(arr) {
  if (!arr.length || arr[0] === null) return null;
  const root = new TreeNode(arr[0]);
  const q = [root];
  let h = 0;
  let i = 1;
  while (h &lt; q.length &amp;&amp; i &lt; arr.length) {
    const cur = q[h++];
    if (i &lt; arr.length &amp;&amp; arr[i] !== null) {
      cur.left = new TreeNode(arr[i]);
      q.push(cur.left);
    }
    i++;
    if (i &lt; arr.length &amp;&amp; arr[i] !== null) {
      cur.right = new TreeNode(arr[i]);
      q.push(cur.right);
    }
    i++;
  }
  return root;
}

test('Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed)', () =&gt; {
  const tree = makeTree([10, 20, 30, 40, 50, null, 60]);
  assert.deepEqual(levelOrderBuggy(tree), [[10], [20, 30], [40, 50, 60]]);
  assert.deepEqual(levelOrderBuggy(makeTree([1, 2, 3])), [[1], [2, 3]]);
});

test('Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees', () =&gt; {
  // First call produces a large positive score (15 + 10 + 20 = 45)
  assert.equal(maxPathSumBuggy(makeTree([15, 10, 20])), 45);
  // Second call on a smaller positive tree must NOT return 45!
  assert.equal(maxPathSumBuggy(makeTree([2, 3])), 5);
  // Third call on an all-negative tree must return -4 (NOT 0 and NOT 45!)
  assert.equal(maxPathSumBuggy(makeTree([-8, -4, -9])), -4);
});

test('Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates', () =&gt; {
  // 8 is left child of 14 (8 &lt; 14), but sits inside right subtree of 10 (violates 8 &gt; 10!)
  assert.equal(isValidBSTBuggy(makeTree([10, 6, 14, null, null, 8, 18])), false);
  // Strict BST rejects duplicates
  assert.equal(isValidBSTBuggy(makeTree([7, 7, 7])), false);
  assert.equal(isValidBSTBuggy(makeTree([10, 6, 14, 4, 8, 12, 18])), true);
});

test('Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest()', () =&gt; {
  const trie = new SearchTrieBuggy();
  for (const w of ['labroom', 'labflow', 'laser', 'lamp']) {
    trie.insert(w);
  }
  assert.equal(trie.search('labflow'), true);
  assert.equal(trie.search('lab'), false);
  assert.equal(trie.search('las'), false);
  assert.deepEqual(trie.suggest('la', 3), ['labflow', 'labroom', 'lamp']);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Task 6: Differential testing (200 seeded trials) + 4 Real Benchmarks
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  TreeNode,
  buildTree,
  iterativeTraversals,
  treeDiameter,
  isValidBST,
  kthSmallestBST,
  buildBalancedBST,
  LabTrie,
} from './lab5.mjs';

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

function naiveHeight(node, counter) {
  if (node === null) return 0;
  if (counter) counter.visits++;
  return 1 + Math.max(naiveHeight(node.left, counter), naiveHeight(node.right, counter));
}

function bruteTreeDiameter(root, counter) {
  // TODO (Task 6): implement O(n^2) brute-force diameter referee:
  // If root is null return 0.
  // Compute leftH = naiveHeight(root.left, counter) and rightH = naiveHeight(root.right, counter),
  // then return Math.max(leftH + rightH, bruteTreeDiameter(root.left, counter), bruteTreeDiameter(root.right, counter))
  throw new Error('TODO: implement bruteTreeDiameter referee in bench.mjs');
}

function refIsValidBST(root) {
  const vals = iterativeTraversals(root).inorder;
  for (let i = 1; i &lt; vals.length; i++) {
    if (vals[i] &lt;= vals[i - 1]) return false;
  }
  return true;
}

function refKthSmallest(root, k) {
  const vals = iterativeTraversals(root).inorder;
  return k &gt;= 1 &amp;&amp; k &lt;= vals.length ? vals[k - 1] : null;
}

function refWildcardMatch(word, pattern) {
  if (word.length !== pattern.length) return false;
  for (let i = 0; i &lt; word.length; i++) {
    if (pattern[i] !== '.' &amp;&amp; pattern[i] !== word[i]) return false;
  }
  return true;
}

// TODO (Task 6): add at least 1 custom edge case of your own to this array
const CUSTOM_EDGE_CASES = [
  { label: 'off-root bend deeper than root', arr: [1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8] },
];

// --- Random generators ---

function randomBinaryTree(rng, maxNodes) {
  const count = Math.floor(rng() * maxNodes);
  if (count === 0) return null;
  const root = new TreeNode(Math.floor(rng() * 60) - 20);
  const nodes = [root];
  for (let i = 1; i &lt; count; i++) {
    const parent = nodes[Math.floor(rng() * nodes.length)];
    const child = new TreeNode(Math.floor(rng() * 60) - 20);
    if (rng() &lt; 0.5) {
      if (parent.left === null) {
        parent.left = child;
        nodes.push(child);
      } else if (parent.right === null) {
        parent.right = child;
        nodes.push(child);
      }
    } else {
      if (parent.right === null) {
        parent.right = child;
        nodes.push(child);
      } else if (parent.left === null) {
        parent.left = child;
        nodes.push(child);
      }
    }
  }
  return root;
}

function insertBSTIter(root, val) {
  const node = new TreeNode(val);
  if (root === null) return { root: node, steps: 1, depth: 1 };
  let cur = root;
  let steps = 0;
  let depth = 1;
  while (true) {
    steps++;
    if (val &lt; cur.val) {
      if (cur.left === null) {
        cur.left = node;
        return { root, steps, depth: depth + 1 };
      }
      cur = cur.left;
    } else if (val &gt; cur.val) {
      if (cur.right === null) {
        cur.right = node;
        return { root, steps, depth: depth + 1 };
      }
      cur = cur.right;
    } else {
      return { root, steps, depth };
    }
    depth++;
  }
}

function randomBST(rng, maxNodes) {
  const n = 1 + Math.floor(rng() * maxNodes);
  const used = new Set();
  let root = null;
  while (used.size &lt; n) {
    const v = Math.floor(rng() * 200) - 100;
    if (used.has(v)) continue;
    used.add(v);
    root = insertBSTIter(root, v).root;
  }
  return { root, size: n };
}

function runDifferentialTests() {
  const rng = mulberry32(20260505);
  let passed = 0;

  // 1) 50 trials: treeDiameter (O(n)) vs bruteTreeDiameter (O(n^2))
  for (let t = 0; t &lt; 50; t++) {
    const root = randomBinaryTree(rng, 45);
    assert.equal(treeDiameter(root), bruteTreeDiameter(root));
    passed++;
  }

  // 2) 50 trials: isValidBST (open interval) vs refIsValidBST (in-order strictly increasing)
  for (let t = 0; t &lt; 50; t++) {
    const root = t % 2 === 0 ? randomBST(rng, 40).root : randomBinaryTree(rng, 30);
    assert.equal(isValidBST(root), refIsValidBST(root));
    passed++;
  }

  // 3) 50 trials: kthSmallestBST vs refKthSmallest
  for (let t = 0; t &lt; 50; t++) {
    const { root, size } = randomBST(rng, 50);
    const k = 1 + Math.floor(rng() * size);
    assert.equal(kthSmallestBST(root, k), refKthSmallest(root, k));
    passed++;
  }

  // 4) 50 trials: LabTrie vs linear array referee
  const letters = 'abcdef';
  for (let t = 0; t &lt; 50; t++) {
    const trie = new LabTrie();
    const set = new Set();
    const wordCount = 5 + Math.floor(rng() * 25);
    for (let i = 0; i &lt; wordCount; i++) {
      const len = 1 + Math.floor(rng() * 6);
      let w = '';
      for (let j = 0; j &lt; len; j++) w += letters[Math.floor(rng() * letters.length)];
      trie.insert(w);
      set.add(w);
    }
    const sortedWords = [...set].sort();
    const prefLen = 1 + Math.floor(rng() * 3);
    let prefix = '';
    for (let j = 0; j &lt; prefLen; j++) prefix += letters[Math.floor(rng() * letters.length)];

    const expectedPrefixWords = sortedWords.filter((w) =&gt; w.startsWith(prefix));
    assert.equal(trie.startsWith(prefix), expectedPrefixWords.length &gt; 0);
    assert.equal(trie.countPrefix(prefix), expectedPrefixWords.length);
    assert.deepEqual(trie.suggest(prefix, 3), expectedPrefixWords.slice(0, 3));

    const probe = sortedWords[Math.floor(rng() * sortedWords.length)];
    assert.equal(trie.search(probe), true);
    let wild = '';
    for (let j = 0; j &lt; probe.length; j++) {
      wild += rng() &lt; 0.35 ? '.' : probe[j];
    }
    const expectedWild = sortedWords.some((w) =&gt; refWildcardMatch(w, wild));
    assert.equal(trie.searchWildcard(wild), expectedWild);
    passed++;
  }

  console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

  for (const tc of CUSTOM_EDGE_CASES) {
    const root = buildTree(tc.arr);
    assert.equal(treeDiameter(root), bruteTreeDiameter(root), 'Custom case failed: ' + tc.label);
  }
  console.log(
    'CUSTOM-EDGE: ' +
      CUSTOM_EDGE_CASES.length +
      '/' +
      CUSTOM_EDGE_CASES.length +
      ' PASS' +
      (CUSTOM_EDGE_CASES.length &lt; 2 ? ' (add &gt;= 1 custom edge case in CUSTOM_EDGE_CASES)' : '')
  );
}

// --- Benchmarks ---

function buildSkewedChain(n) {
  const head = new TreeNode(0);
  let cur = head;
  for (let i = 1; i &lt; n; i++) {
    cur.right = new TreeNode(i);
    cur = cur.right;
  }
  return head;
}

function benchmark1RecursionDepthVsIterative() {
  console.log('&#92;n--- Benchmark 1: Recursive Stack Limit vs Iterative BFS Height (Lesson 5.2) ---');
  const chain = buildSkewedChain(200_000);

  let maxReached = 0;
  function recHeight(node, depth) {
    if (node === null) return 0;
    maxReached = depth;
    return 1 + recHeight(node.right, depth + 1);
  }
  let recError = 'none';
  try {
    recHeight(chain, 1);
  } catch (err) {
    recError = err.name + ': ' + err.message;
  }

  const t0 = performance.now();
  let iterHeight = 0;
  let cur = chain;
  const queue = [cur];
  let head = 0;
  while (head &lt; queue.length) {
    const size = queue.length - head;
    for (let k = 0; k &lt; size; k++) {
      const node = queue[head++];
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    iterHeight++;
  }
  const iterMs = (performance.now() - t0).toFixed(2);

  console.log('skewed chain n=200000 | recursive crashed at depth=' + maxReached + ' (' + recError + ')');
  console.log('skewed chain n=200000 | iterative BFS height=' + iterHeight + ' in ' + iterMs + ' ms');
}

function treeHeightIter(root) {
  if (root === null) return 0;
  const q = [root];
  let head = 0;
  let h = 0;
  while (head &lt; q.length) {
    const size = q.length - head;
    for (let k = 0; k &lt; size; k++) {
      const node = q[head++];
      if (node.left !== null) q.push(node.left);
      if (node.right !== null) q.push(node.right);
    }
    h++;
  }
  return h;
}

function benchmark2BstDegeneration() {
  console.log('&#92;n--- Benchmark 2: BST Insert Sorted vs Shuffled vs Balanced Rebuild (Lesson 5.3) ---');
  for (const n of [5_000, 15_000]) {
    const sorted = Array.from({ length: n }, (_, i) =&gt; i);
    const shuffled = sorted.slice();
    const rng = mulberry32(n + 99);
    for (let i = n - 1; i &gt; 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    let t0 = performance.now();
    let sRoot = null;
    let sSteps = 0;
    let sMaxH = 0;
    for (const v of sorted) {
      const r = insertBSTIter(sRoot, v);
      sRoot = r.root;
      sSteps += r.steps;
      if (r.depth &gt; sMaxH) sMaxH = r.depth;
    }
    const sortedMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    let rRoot = null;
    let rSteps = 0;
    let rMaxH = 0;
    for (const v of shuffled) {
      const r = insertBSTIter(rRoot, v);
      rRoot = r.root;
      rSteps += r.steps;
      if (r.depth &gt; rMaxH) rMaxH = r.depth;
    }
    const shuffledMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    const bRoot = buildBalancedBST(sorted);
    const bMs = (performance.now() - t0).toFixed(2);
    const bH = treeHeightIter(bRoot);

    console.log(
      'n=' +
        String(n).padStart(5) +
        ' | sorted: h=' +
        sMaxH +
        ' steps=' +
        sSteps +
        ' (' +
        sortedMs +
        ' ms) | shuffled: h=' +
        rMaxH +
        ' steps=' +
        rSteps +
        ' (' +
        shuffledMs +
        ' ms) | balanced(LC108): h=' +
        bH +
        ' (' +
        bMs +
        ' ms)'
    );
  }
}

function benchmark3DiameterNaiveVsPostOrder() {
  console.log('&#92;n--- Benchmark 3: Diameter Naive O(n^2) vs Single-Pass Post-Order O(n) (Lesson 5.2) ---');
  for (const n of [500, 2_000]) {
    const skew = buildSkewedChain(n);
    const counter = { visits: 0 };
    let t0 = performance.now();
    const dBrute = bruteTreeDiameter(skew, counter);
    const bruteMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    const dFast = treeDiameter(skew);
    const fastMs = (performance.now() - t0).toFixed(2);
    assert.equal(dBrute, dFast);

    console.log(
      'skewed n=' +
        String(n).padStart(4) +
        ' | diameter=' +
        dFast +
        ' | naive visits=' +
        counter.visits +
        ' (' +
        bruteMs +
        ' ms) | post-order visits=' +
        n +
        ' (' +
        fastMs +
        ' ms)'
    );
  }
}

function lowerBoundStr(arr, target) {
  let lo = 0;
  let hi = arr.length;
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] &gt;= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function benchmark4PrefixQueries() {
  console.log('&#92;n--- Benchmark 4: 1,000 Prefix Count Queries — Scan vs LabTrie vs Sorted+BSearch (Lesson 5.4) ---');
  const letters = 'abcdef';
  const queriesCount = 1_000;

  for (const n of [10_000, 50_000]) {
    const rng = mulberry32(n + 777);
    const set = new Set();
    while (set.size &lt; n) {
      let w = '';
      for (let j = 0; j &lt; 8; j++) w += letters[Math.floor(rng() * letters.length)];
      set.add(w);
    }
    const words = [...set];
    const sorted = words.slice().sort();
    const trie = new LabTrie();
    for (const w of words) trie.insert(w);

    const prefixes = [];
    for (let q = 0; q &lt; queriesCount; q++) {
      const len = 2 + Math.floor(rng() * 3);
      let p = '';
      for (let j = 0; j &lt; len; j++) p += letters[Math.floor(rng() * letters.length)];
      prefixes.push(p);
    }

    let t0 = performance.now();
    let scanSum = 0;
    for (const p of prefixes) {
      for (let i = 0; i &lt; words.length; i++) {
        if (words[i].startsWith(p)) scanSum++;
      }
    }
    const scanMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    let trieSum = 0;
    for (const p of prefixes) {
      trieSum += trie.countPrefix(p);
    }
    const trieMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    let bsSum = 0;
    for (const p of prefixes) {
      bsSum += lowerBoundStr(sorted, p + '{') - lowerBoundStr(sorted, p);
    }
    const bsMs = (performance.now() - t0).toFixed(2);

    assert.equal(scanSum, trieSum);
    assert.equal(scanSum, bsSum);

    console.log(
      'n=' +
        String(n).padStart(5) +
        ' (trieNodes=' +
        trie.nodeCount +
        ', totalMatches=' +
        trieSum +
        ') | scan=' +
        scanMs +
        ' ms | trie=' +
        trieMs +
        ' ms | sorted+bsearch=' +
        bsMs +
        ' ms'
    );
  }
}

runDifferentialTests();
benchmark1RecursionDepthVsIterative();
benchmark2BstDegeneration();
benchmark3DiameterNaiveVsPostOrder();
benchmark4PrefixQueries();
EOF</code></pre>
<p>Verify that the starter workspace runs and all 12 TODO tests fail cleanly before you start coding:</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab5.test.mjs</code></pre>
<div class="out">✖ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (0.997958ms)
✖ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (0.088792ms)
✖ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.062375ms)
✖ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (0.058834ms)
✖ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.060125ms)
✖ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.068792ms)
✖ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.050375ms)
✖ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.045541ms)
✖ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.082167ms)
✖ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.121667ms)
✖ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.07125ms)
✖ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.049291ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 88.535875</div>
<p><em>Note on timing lines:</em> millisecond durations above were recorded on the authoring machine (macOS arm64, Node v26.8.1); your machine's timings will differ. Focus on the exact pass/fail counts.</p>

<h3>🛠 Tasks</h3>
<p>Work through Tasks 1 to 6 in order. Run each task's filtered test command immediately after implementing it so bugs are caught in isolation.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Build, DFS &amp; BFS</span><span class="lz-d">Queue builder, explicit-stack pre/in/post, single-pass BFS analytics, and O(n) pre+in rebuild.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Recursion &amp; Codec</span><span class="lz-d">Diameter, sentinel -1 balance, negative-safe max path sum, leaf paths, general LCA, and codec.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">BST Operations</span><span class="lz-d">Open-interval validation, early-stop kth smallest, O(h) BST LCA, 3-case delete, and balanced rebuild.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Trie &amp; Distance K</span><span class="lz-d">Map-based Trie with passCount, sorted early-stop suggest, wildcard DFS, and parent-map BFS.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Patch 4 Incidents</span><span class="lz-d">Reproduce 4 failing tests in incident-buggy.mjs, diagnose root causes, and patch cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">200 Trials &amp; Bench</span><span class="lz-d">Write bruteTreeDiameter referee, pass 200 differential checks, and read 4 real benchmarks.</span></div>
</div>

<h4>Task 1 — Tree Build, Iterative DFS &amp; Level-Order BFS (Lessons 5.1 &amp; 5.5)</h4>
<p><strong>Why this matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">Lesson 5.1</a> shows that every tree question starts by reading a LeetCode array safely and traversing without crashing the call stack on skewed trees; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">Lesson 5.5 (LC 105)</a> shows how pre-order (gives root) and in-order (splits left/right) rebuild a tree in O(n) using an index map. Notice also <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>: use a <code>head</code> pointer instead of <code>Array.shift()</code> so dequeuing stays O(1).</p>
<p><strong>What to implement in <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>buildTree(values)</code>: return <code>null</code> for empty input or leading <code>null</code>. Otherwise create the root, push it into a queue with <code>head = 0</code>, and for each dequeued node attach the next two entries as <code>left</code> and <code>right</code> when non-null. Never index by <code>2 * i + 1</code>.</li>
  <li><code>iterativeTraversals(root)</code>: return <code>{ preorder, inorder, postorder }</code> using explicit arrays as stacks (no recursion — test <code>T1.2</code> feeds a 25,000-node right-skewed chain that crashes recursive V8 DFS!). For pre-order push right then left; for in-order loop while <code>cur !== null || stack.length &gt; 0</code>; for post-order run mirror pre-order (root, right, left) then <code>.reverse()</code>.</li>
  <li><code>levelOrderAnalytics(root)</code>: run ONE BFS pass with <code>head</code> and frozen <code>const size = queue.length - head</code> per level. Populate <code>levels</code>, record <code>node.val</code> into <code>rightView</code> when <code>k === size - 1</code>, and write into <code>zigRow[leftToRight ? k : size - 1 - k]</code> without reversing any queue.</li>
  <li><code>buildFromPreIn(preorder, inorder)</code>: build <code>Map(value -&gt; inorderIndex)</code> once, keep a shared <code>preIdx</code> pointer, and write <code>make(lo, hi)</code> that builds <code>left</code> BEFORE <code>right</code>.</li>
</ul>
<p>Run Task 1 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (1.543834ms)
✔ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (7.99575ms)
✔ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.242417ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 75.714042</div>
<p><strong>Done when:</strong> <code>T1.1</code>, <code>T1.2</code>, and <code>T1.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including the sparse <code>[1, null, 2, 3]</code> test, the 25,000-node chain without stack overflow, and the left-deep right-side-view trap.</p>

<h4>Task 2 — Tree Recursion: Bottom-Up, Top-Down, LCA &amp; Codec (Lessons 5.2 &amp; 5.5)</h4>
<p><strong>Why this matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Lesson 5.2</a> gives the three-question mental model that turns Easy, Medium, and Hard tree questions into five-line functions: (1) base case for <code>null</code>, (2) what the helper returns to its parent (a single extendible branch, NOT the global answer), and (3) how to combine children or pass top-down state. <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">Lesson 5.5 (LC 236)</a> applies bottom-up reporting to general binary tree LCA.</p>
<p><strong>What to implement in <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>treeDiameter(root)</code> (LC 543): declare local <code>let best = 0</code> inside the function (never module-level!). Helper returns subtree height (<code>null -&gt; 0</code>) and updates <code>best = Math.max(best, l + r)</code> so paths bending below the root are caught.</li>
  <li><code>isHeightBalanced(root)</code> (LC 110): single-pass helper returns subtree height, or sentinel <code>-1</code> immediately whenever left, right, or <code>Math.abs(l - r) &gt; 1</code> fails — O(n), never re-calling height on subtrees.</li>
  <li><code>maxPathSum(root)</code> (LC 124): return <code>0</code> for empty tree; otherwise initialize local <code>let best = -Infinity</code> (never <code>0</code>!). Helper clamps negative branches with <code>Math.max(0, gain(child))</code>, updates <code>best</code> with <code>node.val + l + r</code>, and returns <code>node.val + Math.max(l, r)</code> to parent.</li>
  <li><code>collectPathSums(root, targetSum)</code> (LC 113): top-down DFS passing remaining sum <code>rem</code>. Push on entry, check strict leaf <code>node.left === null &amp;&amp; node.right === null &amp;&amp; rem === node.val</code>, push a copy <code>[...path]</code>, and pop on exit (a preview of Chapter 8 backtracking — you will expand this pattern in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Lesson 8.1</a>).</li>
  <li><code>lowestCommonAncestorBT(root, pVal, qVal)</code> (LC 236): return <code>root</code> immediately if <code>root === null || root.val === pVal || root.val === qVal</code>. Recurse left and right; if both are non-null, <code>root</code> is the split point; otherwise forward whichever side is non-null.</li>
  <li><code>serializeTree(root)</code> &amp; <code>deserializeTree(data)</code> (LC 297): pre-order emitting <code>'#'</code> for every <code>null</code>, joined by <code>','</code>; deserialize reads tokens via one shared index <code>idx</code>.</li>
</ul>
<p>Run Task 2 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (1.468ms)
✔ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.530584ms)
✔ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.247292ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.982084</div>
<p><strong>Done when:</strong> <code>T2.1</code>, <code>T2.2</code>, and <code>T2.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including the off-root diameter bend, all-negative single node <code>[-7]</code>, non-leaf path-sum trap <code>[10, 5]</code>, and codec round-trips.</p>

<h4>Task 3 — Binary Search Trees: Validate, Kth, LCA, Delete &amp; Rebalance (Lesson 5.3)</h4>
<p><strong>Why this matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">Lesson 5.3</a> freezes binary search into a dynamic tree structure where every operation runs in O(h) — which is O(log n) only when balanced and O(n) when degenerate (as you will prove in Benchmark 2). This is also the conceptual ancestor of PostgreSQL's B-tree indexes (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1 — B-tree indexes</a>).</p>
<p><strong>What to implement in <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>isValidBST(root)</code> (LC 98): recursive helper <code>ok(node, lo, hi)</code> starting with <code>(root, null, null)</code>. Reject when <code>lo !== null &amp;&amp; node.val &lt;= lo</code> or <code>hi !== null &amp;&amp; node.val &gt;= hi</code>. Recurse left with <code>(lo, node.val)</code> and right with <code>(node.val, hi)</code>. Using <code>null</code> avoids sentinel collisions with extreme 32-bit integers like <code>2147483647</code>.</li>
  <li><code>kthSmallestBST(root, k)</code> (LC 230): iterative in-order traversal from Task 1 that decrements <code>rem</code> on each pop and returns immediately when <code>rem === 0</code> (O(h + k) time, never building the full sorted array). Return <code>null</code> if <code>k &lt;= 0</code> or <code>k</code> exceeds tree size.</li>
  <li><code>lcaBST(root, pVal, qVal)</code> (LC 235): iterative O(h) time, O(1) space loop — move left if both values are strictly smaller than <code>cur.val</code>, move right if both are strictly larger, else return <code>cur</code> (automatically handles one node being an ancestor of the other).</li>
  <li><code>deleteBSTNode(root, key)</code> (LC 450): recursive helper returning the new subtree root so parents re-attach cleanly. Handle all 3 cases when <code>key === root.val</code>: no left child -&gt; return <code>root.right</code>; no right child -&gt; return <code>root.left</code>; two children -&gt; find leftmost node in <code>root.right</code> (in-order successor), copy its value into <code>root.val</code>, and set <code>root.right = deleteBSTNode(root.right, succ.val)</code>.</li>
  <li><code>buildBalancedBST(sortedArr)</code> (LC 108): pick safe middle <code>mid = lo + Math.floor((hi - lo) / 2)</code> as root and recurse on <code>[lo, mid - 1]</code> and <code>[mid + 1, hi]</code>.</li>
</ul>
<p>Run Task 3 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.633125ms)
✔ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.129375ms)
✔ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.541542ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.950375</div>
<p><strong>Done when:</strong> <code>T3.1</code>, <code>T3.2</code>, and <code>T3.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including the grandparent violation <code>[12, 5, 18, null, null, 9, 24]</code>, duplicate rejection, and all three deletion cases.</p>

<h4>Task 4 — LabFlow Trie Autocomplete, Wildcards &amp; Distance-K Bridge (Lessons 5.4 &amp; 5.5)</h4>
<p><strong>Why this matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Lesson 5.4</a> shows how a Trie answers prefix, count, autocomplete, and wildcard queries in O(L) independent of dictionary size — powering type-ahead search bars like <code>cuongthai.com</code>'s <code>SearchAutocomplete.tsx</code>. And <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">Lesson 5.5 (LC 863)</a> bridges Chapter 5 into <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Chapter 7 (Graphs BFS/DFS)</a> by adding parent pointers to turn a tree into an undirected graph.</p>
<p><strong>What to implement in <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>LabTrie</code>: each node has <code>{ children: new Map(), isEnd: false, passCount: 0 }</code>; track <code>this.nodeCount</code> whenever a new node is created.
    <ul>
      <li><code>_walk(str)</code>: walk character-by-character via <code>cur.children.get(ch)</code>, returning <code>null</code> on the first miss.</li>
      <li><code>insert(word)</code>: if <code>this.search(word)</code> is already <code>true</code>, return <code>false</code> so duplicate inserts do not inflate <code>passCount</code>. Otherwise increment <code>passCount</code> on root and every node along <code>word</code>, create missing nodes (incrementing <code>this.nodeCount</code>), set <code>isEnd = true</code>, and return <code>true</code>.</li>
      <li><code>search(word)</code> &amp; <code>startsWith(prefix)</code> &amp; <code>countPrefix(prefix)</code>: all share <code>_walk()</code>. <code>search</code> requires <code>node !== null &amp;&amp; node.isEnd</code>; <code>countPrefix</code> returns <code>node ? node.passCount : 0</code> in O(L).</li>
      <li><code>suggest(prefix, k = 3)</code>: walk to <code>prefix</code>, then run pre-order DFS sorting <code>[...node.children.keys()].sort()</code> so results are strictly alphabetical (JavaScript <code>Map</code> preserves insertion order, NOT alphabetical order!). Stop DFS immediately once <code>res.length &gt;= k</code>.</li>
      <li><code>searchWildcard(pattern)</code> (LC 211): recursive DFS over <code>(node, idx)</code>; on a normal letter follow one child, on <code>'.'</code> try every child value and return <code>true</code> on the first match; at <code>idx === pattern.length</code> return <code>node.isEnd</code>.</li>
    </ul>
  </li>
  <li><code>nodesAtDistanceK(root, targetVal, k)</code> (LC 863): first pass builds a <code>parent</code> <code>Map</code> iteratively using an explicit stack while locating <code>targetNode</code>. Second pass runs frozen-size BFS for <code>k</code> layers starting at <code>targetNode</code> with a <code>seen</code> <code>Set</code> (mandatory because <code>child -&gt; parent -&gt; child</code> is a cycle!), expanding to <code>[left, right, parent.get(cur)]</code>. Return remaining frontier values sorted ascending numerically <code>(a, b) =&gt; a - b</code>.</li>
</ul>
<p>Run Task 4 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.731208ms)
✔ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.572458ms)
✔ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.24025ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.516</div>
<p><strong>Done when:</strong> <code>T4.1</code>, <code>T4.2</code>, and <code>T4.3</code> all pass (<code>pass 3</code>, <code>fail 0</code>), including Unicode words, out-of-order inserts returning sorted suggestions, wildcard patterns, and multi-hop up-and-down distance-K traversal.</p>

<h4>Task 5 — Incident Response: Diagnose &amp; Patch 4 Real Chapter 5 Bugs (<code>incident-buggy.mjs</code>)</h4>
<p><strong>Why this matters:</strong> On the job and in code reviews, you spend more time finding subtle bugs in "almost working" code than writing algorithms from a blank file. First run the incident test suite WITHOUT editing anything so you see all 4 symptoms fail for real:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✖ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (2.980167ms)
✖ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.285708ms)
✖ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.120125ms)
✖ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.167125ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.016166
…
  actual: [ [ 10, 20, 30 ], [ 40, 50 ], [ 60 ] ],
  expected: [ [ 10 ], [ 20, 30 ], [ 40, 50, 60 ] ],
…
  45 !== 5
…
  true !== false</div>
<p>Now inspect <code>incident-buggy.mjs</code>, diagnose each bug yourself from the failing symptoms below (using the mental models from Lessons 5.1–5.4), patch all 4 functions/classes, and record a 1–2 sentence root-cause note for each incident in <code>NOTES.md</code> (if stuck for more than 5 minutes, open Hints 1–3 one level at a time):</p>
<ul>
  <li><strong>Incident 5A (<code>levelOrderBuggy</code> — Lesson 5.1):</strong> Test <code>Incident 5A</code> fails on <code>[10, 20, 30, 40, 50, null, 60]</code> with <code>actual: [[10, 20, 30], [40, 50], [60]]</code> vs <code>expected: [[10], [20, 30], [40, 50, 60]]</code> — nodes from deeper levels spill into earlier ones. Trace the queue loop step by step, find both why level boundaries break and any hidden time-complexity trap, patch <code>levelOrderBuggy</code>, and log the root cause in <code>NOTES.md</code>.</li>
  <li><strong>Incident 5B (<code>maxPathSumBuggy</code> — Lesson 5.2):</strong> Test <code>Incident 5B</code> runs three consecutive calls: <code>[15, 10, 20]</code> passes (<code>45</code>), then <code>[2, 3]</code> fails with <code>actual: 45</code> vs <code>expected: 5</code>. Even after you fix that first failure, the third call on an all-negative tree <code>[-8, -4, -9]</code> must return <code>-4</code> (not <code>0</code>). Find both bugs in <code>maxPathSumBuggy</code>, patch them, and record both root causes in <code>NOTES.md</code>.</li>
  <li><strong>Incident 5C (<code>isValidBSTBuggy</code> — Lesson 5.3):</strong> Test <code>Incident 5C</code> fails on <code>[10, 6, 14, null, null, 8, 18]</code> with <code>actual: true</code> vs <code>expected: false</code> (and must also return <code>false</code> on duplicate keys <code>[7, 7, 7]</code> while keeping valid BSTs returning <code>true</code>). Inspect what <code>isValidBSTBuggy</code> currently validates at each node, identify what invariant is missing, patch it, and write the root cause in <code>NOTES.md</code>.</li>
  <li><strong>Incident 5D (<code>SearchTrieBuggy</code> — Lesson 5.4):</strong> Test <code>Incident 5D</code> inserts <code>['labroom', 'labflow', 'laser', 'lamp']</code>, then fails on <code>trie.search('lab')</code> with <code>actual: true</code> vs <code>expected: false</code> (same for <code>'las'</code>), and also expects <code>trie.suggest('la', 3)</code> to return <code>['labflow', 'labroom', 'lamp']</code> in strict alphabetical order. Trace both <code>search()</code> and <code>suggest()</code>, find both root causes, patch them, and log them in <code>NOTES.md</code>.</li>
</ul>
<p>Re-run <code>node --test --test-reporter=spec incident.test.mjs</code> after patching:</p>
<div class="out">✔ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (0.757083ms)
✔ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.503209ms)
✔ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.143666ms)
✔ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.239208ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.709459</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, and you have written all 4 root causes in <code>NOTES.md</code>.</p>

<h4>Task 6 — Differential Testing (200 Trials) &amp; 4 Real Benchmarks (<code>bench.mjs</code>)</h4>
<p><strong>Why this matters:</strong> Passing unit tests proves your code works on examples you already thought of. Differential testing pits your optimized Chapter 5 implementations against slow, dead-simple independent referees across 200 randomized inputs — and the 4 benchmarks give you real numbers you can cite in interviews.</p>
<p><strong>What to edit in <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Implement <code>bruteTreeDiameter(root, counter)</code> (the naive O(n^2) algorithm from Lesson 5.2 that calls <code>naiveHeight(root.left, counter)</code> and <code>naiveHeight(root.right, counter)</code> at every node and takes the max across <code>leftH + rightH</code> and both recursive subtrees).</li>
  <li>Add at least 1 custom edge case of your own to <code>CUSTOM_EDGE_CASES</code> (for example, a single-node tree or a right-skewed chain).</li>
</ol>
<p>Run the entire test suite and benchmark harness:</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab5.test.mjs incident.test.mjs
node bench.mjs</code></pre>
<p>Expected full test suite output (measured on macOS arm64, Node v26.8.1 — millisecond column will vary on your machine):</p>
<div class="out">✔ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (0.842875ms)
✔ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.90375ms)
✔ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.136292ms)
✔ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.235958ms)
✔ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (1.858917ms)
✔ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (7.534125ms)
✔ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.264583ms)
✔ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (0.29425ms)
✔ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.16ms)
✔ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.209417ms)
✔ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.085584ms)
✔ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.096125ms)
✔ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.176916ms)
✔ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.212833ms)
✔ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.474084ms)
✔ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.667292ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.132917</div>
<p>Expected differential tests and 4 benchmarks output (measured on macOS arm64, Node v26.8.1 — millisecond column and V8 stack crash depth will vary slightly by OS/Node version; visit counts, heights, steps, and <code>totalMatches</code> are deterministic):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Recursive Stack Limit vs Iterative BFS Height (Lesson 5.2) ---
skewed chain n=200000 | recursive crashed at depth=7750 (RangeError: Maximum call stack size exceeded)
skewed chain n=200000 | iterative BFS height=200000 in 2.63 ms

--- Benchmark 2: BST Insert Sorted vs Shuffled vs Balanced Rebuild (Lesson 5.3) ---
n= 5000 | sorted: h=5000 steps=12497501 (29.69 ms) | shuffled: h=30 steps=71674 (0.59 ms) | balanced(LC108): h=13 (0.44 ms)
n=15000 | sorted: h=15000 steps=112492501 (278.29 ms) | shuffled: h=32 steps=255048 (2.52 ms) | balanced(LC108): h=14 (0.49 ms)

--- Benchmark 3: Diameter Naive O(n^2) vs Single-Pass Post-Order O(n) (Lesson 5.2) ---
skewed n= 500 | diameter=499 | naive visits=124750 (2.91 ms) | post-order visits=500 (0.01 ms)
skewed n=2000 | diameter=1999 | naive visits=1999000 (27.22 ms) | post-order visits=2000 (0.03 ms)

--- Benchmark 4: 1,000 Prefix Count Queries — Scan vs LabTrie vs Sorted+BSearch (Lesson 5.4) ---
n=10000 (trieNodes=36091, totalMatches=111820) | scan=49.86 ms | trie=0.20 ms | sorted+bsearch=0.79 ms
n=50000 (trieNodes=136719, totalMatches=585444) | scan=259.76 ms | trie=0.11 ms | sorted+bsearch=0.67 ms</div>
<p><em>Note on <code>CUSTOM-EDGE</code>:</em> your run will print <code>CUSTOM-EDGE: N/N PASS</code> with <code>N &gt;= 2</code> (1 built-in case plus however many custom edge cases you added — if you add 1 case, seeing <code>2/2 PASS</code> is expected; the reference run above added 2 cases, so it prints <code>3/3 PASS</code>).</p>
<p><strong>Read the numbers like an engineer:</strong></p>
<ul>
  <li><strong>Benchmark 1 (Lesson 5.2):</strong> Recursive height crashed with <code>RangeError: Maximum call stack size exceeded</code> at depth <code>7750</code> — below a standard 10,000-node LeetCode skewed tree! Meanwhile iterative BFS measured all <code>200000</code> levels in <code>2.63 ms</code> because its queue lives on the heap.</li>
  <li><strong>Benchmark 2 (Lesson 5.3):</strong> Tripling sorted keys from <code>5,000</code> to <code>15,000</code> tripled height (<code>5000 -&gt; 15000</code>) and multiplied steps by <strong>9.00x</strong> (<code>12,497,501 -&gt; 112,492,501</code>, exact O(n^2)), jumping from <code>29.69 ms</code> to <code>278.29 ms</code>. Shuffled keys stayed at height <code>32</code> (<code>2.52 ms</code>), and <code>buildBalancedBST</code> hit optimal height <code>14</code> in <code>0.49 ms</code>.</li>
  <li><strong>Benchmark 3 (Lesson 5.2):</strong> On a 2,000-node skewed chain, naive O(n^2) diameter did <code>1,999,000</code> node visits (<code>27.22 ms</code>) while single-pass post-order did exactly <code>2,000</code> visits (<code>0.03 ms</code> — ~900x faster).</li>
  <li><strong>Benchmark 4 (Lesson 5.4):</strong> Across 1,000 prefix queries, linear scan grew 5.2x from <code>49.86 ms</code> (n=10,000) to <code>259.76 ms</code> (n=50,000). <code>LabTrie</code> stayed at <code>0.11–0.20 ms</code> (independent of <code>n</code>, even faster after JIT warmup!), while sorted array + two binary searches (from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Lesson 4.1</a>) finished in <code>0.67–0.79 ms</code> with <strong>zero</strong> extra trie nodes (versus <code>136,719</code> trie nodes!).</li>
</ul>
<p><strong>Done when:</strong> all 16 tests pass, <code>DIFF-TEST: 200/200 PASS</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>; the reference output above shows <code>3/3 PASS</code> because it adds 2 cases) print cleanly, all 4 benchmark blocks print, and your takeaways are saved in <code>NOTES.md</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Indexing a LeetCode tree array with <code>2*i + 1</code> and <code>2*i + 2</code>.</strong> That formula belongs to binary heaps (Chapter 6), where every level is packed without gaps. In LeetCode's sparse level-order format, missing nodes do NOT emit child placeholders: in <code>[1, null, 2, 3]</code>, value <code>3</code> is the left child of <code>2</code>, not slot 3 of a full tree. Always reconstruct with a queue.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Reading live <code>queue.length</code> inside the BFS level loop or using <code>Array.shift()</code>.</strong> Mutating the queue while comparing <code>k &lt; queue.length</code> bleeds the next level into the current one, and <code>shift()</code> degrades a 100,000-node BFS from O(n) to O(n^2) in JavaScript. Always freeze <code>const size = queue.length - head</code> before the inner loop and advance <code>head++</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Returning the global answer to the parent, leaking module state, or initializing max path sum to <code>0</code>.</strong> In Diameter and Max Path Sum, a path cannot fork at an ancestor, so the helper MUST return one single downward branch while updating a <em>function-local</em> <code>best</code> variable (starting at <code>-Infinity</code> when values can be negative). Also watch out in Java: never pass <code>Integer.MIN_VALUE</code>/<code>MAX_VALUE</code> as BST bounds because real node values can equal <code>2147483647</code> — use nullable <code>Integer</code> or <code>null</code> bounds.</p></div>
<ul>
  <li><strong>Symptom:</strong> <code>collectPathSums</code> returns partial root-to-internal-node paths or arrays of empty <code>[]</code>. <strong>Cause:</strong> forgot <code>!node.left &amp;&amp; !node.right</code> leaf check, or pushed <code>path</code> directly instead of copying <code>[...path]</code> before backtracking pops it. <strong>Fix:</strong> check both children are <code>null</code> and push <code>[...path]</code>.</li>
  <li><strong>Symptom:</strong> <code>deleteBSTNode</code> silently fails to remove a node when deleting a child or root. <strong>Cause:</strong> called <code>deleteBSTNode(root.left, key)</code> without assigning <code>root.left = ...</code>. <strong>Fix:</strong> always reassign the returned subtree root.</li>
  <li><strong>Symptom:</strong> <code>LabTrie.suggest</code> returns words out of alphabetical order or visits the entire subtree before slicing <code>k</code>. <strong>Cause:</strong> JavaScript <code>Map</code> iterates in insertion order, and missing early-return checks keep recursing after <code>res.length === k</code>. <strong>Fix:</strong> sort <code>[...node.children.keys()].sort()</code> and guard both before and inside the child loop.</li>
  <li><strong>Symptom:</strong> <code>nodesAtDistanceK</code> hangs in an infinite loop. <strong>Cause:</strong> forgot a <code>seen</code> <code>Set</code> after adding <code>parent</code> links, bouncing forever between <code>child -&gt; parent -&gt; child</code>. <strong>Fix:</strong> mark nodes in <code>seen</code> at enqueue time.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open only one hint layer at a time if stuck for more than 5 minutes.</p>
<details><summary>Hint 1 — Mental models and invariants (Tasks 1–5)</summary>
<ul>
  <li><strong>Task 1:</strong> For iterative in-order, keep two nested loops: outer <code>while (cur !== null || stack.length &gt; 0)</code>, inner <code>while (cur !== null)</code> sliding left. For post-order, mirror pre-order (push left then right) and reverse the output array once at the end.</li>
  <li><strong>Task 2:</strong> Write one sentence before each helper: Diameter returns <em>height</em>; Balanced returns <em>height or -1</em>; Max Path Sum returns <em>best single-side downward gain</em>; General LCA returns <em>the matched node or split node found below</em>.</li>
  <li><strong>Task 3:</strong> Every BST node inherits a shrinking open interval <code>(lo, hi)</code> from ALL ancestors. For <code>deleteBSTNode</code> with two children, the in-order successor is the leftmost node of <code>root.right</code> — it is guaranteed to have no left child, so deleting it recursively hits an easy case.</li>
  <li><strong>Task 4:</strong> Share one private <code>_walk(str)</code> across <code>search</code>, <code>startsWith</code>, <code>countPrefix</code>, and <code>suggest</code>. In <code>nodesAtDistanceK</code>, once every node knows its <code>parent</code>, each node has at most three neighbors: <code>left</code>, <code>right</code>, and <code>parent</code>.</li>
  <li><strong>Task 5 (where to look — no patches yet):</strong> 5A — watch how the inner loop's upper bound changes while items are removed and pushed; 5B — check both where the running maximum variable is declared across calls and what happens when every node value is negative; 5C — ask whether a node's legal range comes only from its immediate parent or from every ancestor above it (and whether equal values are allowed); 5D — distinguish "prefix path exists" from "a complete word ends here", and recall what iteration order JavaScript <code>Map</code> uses.</li>
</ul>
</details>
<details><summary>Hint 2 — Key code structure and edge traps (Tasks 1–5)</summary>
<ul>
  <li><strong><code>buildFromPreIn</code>:</strong> Do NOT use <code>slice()</code> or <code>inorder.indexOf()</code> inside recursion (that turns O(n) into O(n^2)). Precompute a <code>Map</code> of <code>val -&gt; index</code>, advance a single <code>preIdx</code> counter, and ALWAYS construct <code>node.left</code> before <code>node.right</code> because pre-order visits the entire left subtree first.</li>
  <li><strong><code>LabTrie.insert</code>:</strong> Check <code>if (this.search(word)) return false;</code> up front so reinserting an existing word never double-counts <code>passCount</code>.</li>
  <li><strong>Task 5 incidents (root causes &amp; fix strategy):</strong> 5A — the loop reads live <code>queue.length</code> while mutating the array, so freeze the level's item count before the inner loop and replace <code>shift()</code> with a <code>head</code> index; 5B — the module-scoped variable leaks across calls and starting at <code>0</code> masks all-negative sums, so scope it inside the function with the lowest possible initial sentinel; 5C — parent-only checks miss grandparent bounds and duplicates, so switch to a recursive helper carrying ancestor bounds <code>(lo, hi)</code> with strict inequalities; 5D — <code>search()</code> must also verify the end-of-word marker, and <code>suggest()</code> must sort child characters alphabetically before recursing.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution walkthrough for the trickiest functions (Tasks 2–6)</summary>
<ul>
  <li><strong><code>isHeightBalanced</code>:</strong> <code>const l = check(node.left); if (l === -1) return -1; const r = check(node.right); if (r === -1) return -1; if (Math.abs(l - r) &gt; 1) return -1; return 1 + Math.max(l, r);</code></li>
  <li><strong><code>deleteBSTNode</code> (2-child branch):</strong> <code>let succ = root.right; while (succ.left !== null) succ = succ.left; root.val = succ.val; root.right = deleteBSTNode(root.right, succ.val);</code></li>
  <li><strong><code>nodesAtDistanceK</code>:</strong> After running exactly <code>k</code> frozen-size BFS rounds, every node still sitting in <code>queue[head .. queue.length - 1]</code> is at exact distance <code>k</code> — just drain them into an array and sort numerically.</li>
  <li><strong>Task 5 concrete patches:</strong> 5A — freeze <code>const size = queue.length - head;</code> before the inner loop and read <code>const node = queue[head++];</code>; 5B — remove the module-level variable and put <code>let best = -Infinity;</code> inside <code>maxPathSumBuggy</code>; 5C — replace with <code>ok(node, lo, hi)</code> returning <code>false</code> if <code>(lo !== null &amp;&amp; node.val &lt;= lo) || (hi !== null &amp;&amp; node.val &gt;= hi)</code>; 5D — in <code>search(word)</code> return <code>node !== null &amp;&amp; node.isEnd</code>, and in <code>suggest()</code> loop over <code>[...node.children.keys()].sort()</code>.</li>
  <li><strong><code>bruteTreeDiameter</code> in <code>bench.mjs</code>:</strong> Call <code>naiveHeight(root.left, counter)</code> and <code>naiveHeight(root.right, counter)</code>, then return <code>Math.max(leftH + rightH, bruteTreeDiameter(root.left, counter), bruteTreeDiameter(root.right, counter))</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — <code>buildTree</code>, iterative DFS (survives 25k chain), BFS analytics &amp; O(n) <code>buildFromPreIn</code></td><td>1.5</td><td><code>--test-name-pattern="^T1&#92;."</code> passes 3/3 with zero recursion in <code>iterativeTraversals</code> and zero <code>Array.shift()</code></td></tr>
<tr><td>Task 2 — Tree recursion (<code>treeDiameter</code>, <code>isHeightBalanced</code>, <code>maxPathSum</code>, <code>collectPathSums</code>, <code>lowestCommonAncestorBT</code>, codec)</td><td>2</td><td><code>--test-name-pattern="^T2&#92;."</code> passes 3/3; sentinel <code>-1</code> used (O(n)); <code>-Infinity</code> and leaf checks handled</td></tr>
<tr><td>Task 3 — BST engine (<code>isValidBST</code>, early-stop <code>kthSmallestBST</code>, O(h) <code>lcaBST</code>, 3-case <code>deleteBSTNode</code>, <code>buildBalancedBST</code>)</td><td>2</td><td><code>--test-name-pattern="^T3&#92;."</code> passes 3/3; <code>null</code> open-interval bounds and iterative early-stop verified</td></tr>
<tr><td>Task 4 — <code>LabTrie</code> (<code>Map</code>, <code>passCount</code>, sorted early-stop <code>suggest</code>, wildcards) &amp; <code>nodesAtDistanceK</code></td><td>1.5</td><td><code>--test-name-pattern="^T4&#92;."</code> passes 3/3; Unicode keys work and BFS uses a <code>seen</code> set</td></tr>
<tr><td>Task 5 — Diagnose and patch all 4 incidents in <code>incident-buggy.mjs</code> + root-cause notes</td><td>1.5</td><td><code>incident.test.mjs</code> passes 4/4 AND <code>NOTES.md</code> explains all 4 bugs (5A–5D) clearly</td></tr>
<tr><td>Task 6 — Write <code>bruteTreeDiameter</code>, add &gt;= 1 custom edge case, pass 200 differential trials &amp; analyze 4 benchmarks</td><td>1.5</td><td><code>node bench.mjs</code> prints <code>200/200 PASS</code>, <code>CUSTOM-EDGE</code> (&gt;= 2 cases), all 4 benchmarks, and analysis in <code>NOTES.md</code></td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 16 tests pass, 200 differential trials pass, and <code>NOTES.md</code> is complete</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code against the reference solution below. Pay special attention to <strong>why</strong> each design decision was made — interviewers ask those exact follow-up questions.</p>
<p><strong>1. Complete <code>lab5.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Complete reference solution for Tasks 1-4 (Chapter 5: Trees, BST &amp; Trie)

export class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// --- Task 1: Tree Build, Iterative DFS &amp; Level-Order BFS (Lessons 5.1 &amp; 5.5) ---

export function buildTree(values) {
  if (!values || values.length === 0 || values[0] === null || values[0] === undefined) {
    return null;
  }
  const root = new TreeNode(values[0]);
  const queue = [root];
  let head = 0;
  let i = 1;
  while (head &lt; queue.length &amp;&amp; i &lt; values.length) {
    const cur = queue[head++];
    if (i &lt; values.length &amp;&amp; values[i] !== null &amp;&amp; values[i] !== undefined) {
      cur.left = new TreeNode(values[i]);
      queue.push(cur.left);
    }
    i++;
    if (i &lt; values.length &amp;&amp; values[i] !== null &amp;&amp; values[i] !== undefined) {
      cur.right = new TreeNode(values[i]);
      queue.push(cur.right);
    }
    i++;
  }
  return root;
}

export function iterativeTraversals(root) {
  const preorder = [];
  if (root !== null) {
    const stack = [root];
    while (stack.length &gt; 0) {
      const node = stack.pop();
      preorder.push(node.val);
      if (node.right !== null) stack.push(node.right);
      if (node.left !== null) stack.push(node.left);
    }
  }

  const inorder = [];
  {
    const stack = [];
    let cur = root;
    while (cur !== null || stack.length &gt; 0) {
      while (cur !== null) {
        stack.push(cur);
        cur = cur.left;
      }
      cur = stack.pop();
      inorder.push(cur.val);
      cur = cur.right;
    }
  }

  const postorder = [];
  if (root !== null) {
    const stack = [root];
    while (stack.length &gt; 0) {
      const node = stack.pop();
      postorder.push(node.val);
      if (node.left !== null) stack.push(node.left);
      if (node.right !== null) stack.push(node.right);
    }
    postorder.reverse();
  }

  return { preorder, inorder, postorder };
}

export function levelOrderAnalytics(root) {
  if (root === null) {
    return { levels: [], rightView: [], zigzag: [] };
  }
  const levels = [];
  const rightView = [];
  const zigzag = [];
  const queue = [root];
  let head = 0;
  let leftToRight = true;

  while (head &lt; queue.length) {
    const size = queue.length - head;
    const row = new Array(size);
    const zigRow = new Array(size);
    for (let k = 0; k &lt; size; k++) {
      const node = queue[head++];
      row[k] = node.val;
      zigRow[leftToRight ? k : size - 1 - k] = node.val;
      if (k === size - 1) rightView.push(node.val);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    levels.push(row);
    zigzag.push(zigRow);
    leftToRight = !leftToRight;
  }

  return { levels, rightView, zigzag };
}

export function buildFromPreIn(preorder, inorder) {
  if (!preorder || preorder.length === 0) return null;
  const inPos = new Map();
  for (let i = 0; i &lt; inorder.length; i++) {
    inPos.set(inorder[i], i);
  }
  let preIdx = 0;
  function make(lo, hi) {
    if (lo &gt; hi) return null;
    const val = preorder[preIdx++];
    const mid = inPos.get(val);
    const node = new TreeNode(val);
    node.left = make(lo, mid - 1);
    node.right = make(mid + 1, hi);
    return node;
  }
  return make(0, inorder.length - 1);
}

// --- Task 2: Tree Recursion — Bottom-Up, Top-Down, LCA &amp; Codec (Lessons 5.2 &amp; 5.5) ---

export function treeDiameter(root) {
  let best = 0;
  function height(node) {
    if (node === null) return 0;
    const l = height(node.left);
    const r = height(node.right);
    if (l + r &gt; best) best = l + r;
    return 1 + Math.max(l, r);
  }
  height(root);
  return best;
}

export function isHeightBalanced(root) {
  function check(node) {
    if (node === null) return 0;
    const l = check(node.left);
    if (l === -1) return -1;
    const r = check(node.right);
    if (r === -1) return -1;
    if (Math.abs(l - r) &gt; 1) return -1;
    return 1 + Math.max(l, r);
  }
  return check(root) !== -1;
}

export function maxPathSum(root) {
  if (root === null) return 0;
  let best = -Infinity;
  function gain(node) {
    if (node === null) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    if (node.val + l + r &gt; best) best = node.val + l + r;
    return node.val + Math.max(l, r);
  }
  gain(root);
  return best;
}

export function collectPathSums(root, targetSum) {
  const res = [];
  const path = [];
  function dfs(node, rem) {
    if (node === null) return;
    path.push(node.val);
    if (node.left === null &amp;&amp; node.right === null &amp;&amp; rem === node.val) {
      res.push([...path]);
    } else {
      dfs(node.left, rem - node.val);
      dfs(node.right, rem - node.val);
    }
    path.pop();
  }
  dfs(root, targetSum);
  return res;
}

export function lowestCommonAncestorBT(root, pVal, qVal) {
  if (root === null || root.val === pVal || root.val === qVal) return root;
  const left = lowestCommonAncestorBT(root.left, pVal, qVal);
  const right = lowestCommonAncestorBT(root.right, pVal, qVal);
  if (left !== null &amp;&amp; right !== null) return root;
  return left !== null ? left : right;
}

export function serializeTree(root) {
  const out = [];
  function dfs(node) {
    if (node === null) {
      out.push('#');
      return;
    }
    out.push(String(node.val));
    dfs(node.left);
    dfs(node.right);
  }
  dfs(root);
  return out.join(',');
}

export function deserializeTree(data) {
  if (!data) return null;
  const tokens = data.split(',');
  let idx = 0;
  function build() {
    if (idx &gt;= tokens.length) return null;
    const tok = tokens[idx++];
    if (tok === '#') return null;
    const node = new TreeNode(Number(tok));
    node.left = build();
    node.right = build();
    return node;
  }
  return build();
}

// --- Task 3: Binary Search Trees — Validate, Kth, LCA, Delete &amp; Balance (Lesson 5.3) ---

export function isValidBST(root) {
  function ok(node, lo, hi) {
    if (node === null) return true;
    if (lo !== null &amp;&amp; node.val &lt;= lo) return false;
    if (hi !== null &amp;&amp; node.val &gt;= hi) return false;
    return ok(node.left, lo, node.val) &amp;&amp; ok(node.right, node.val, hi);
  }
  return ok(root, null, null);
}

export function kthSmallestBST(root, k) {
  if (k &lt;= 0) return null;
  const stack = [];
  let cur = root;
  let rem = k;
  while (cur !== null || stack.length &gt; 0) {
    while (cur !== null) {
      stack.push(cur);
      cur = cur.left;
    }
    cur = stack.pop();
    rem--;
    if (rem === 0) return cur.val;
    cur = cur.right;
  }
  return null;
}

export function lcaBST(root, pVal, qVal) {
  let cur = root;
  while (cur !== null) {
    if (pVal &lt; cur.val &amp;&amp; qVal &lt; cur.val) {
      cur = cur.left;
    } else if (pVal &gt; cur.val &amp;&amp; qVal &gt; cur.val) {
      cur = cur.right;
    } else {
      return cur;
    }
  }
  return null;
}

export function deleteBSTNode(root, key) {
  if (root === null) return null;
  if (key &lt; root.val) {
    root.left = deleteBSTNode(root.left, key);
  } else if (key &gt; root.val) {
    root.right = deleteBSTNode(root.right, key);
  } else {
    if (root.left === null) return root.right;
    if (root.right === null) return root.left;
    let succ = root.right;
    while (succ.left !== null) succ = succ.left;
    root.val = succ.val;
    root.right = deleteBSTNode(root.right, succ.val);
  }
  return root;
}

export function buildBalancedBST(sortedArr) {
  function make(lo, hi) {
    if (lo &gt; hi) return null;
    const mid = lo + Math.floor((hi - lo) / 2);
    return new TreeNode(sortedArr[mid], make(lo, mid - 1), make(mid + 1, hi));
  }
  return make(0, sortedArr.length - 1);
}

// --- Task 4: LabFlow Trie, Autocomplete, Wildcards &amp; Distance-K Bridge (Lessons 5.4 &amp; 5.5) ---

export class LabTrie {
  constructor() {
    this.root = { children: new Map(), isEnd: false, passCount: 0 };
    this.nodeCount = 1;
  }

  _walk(str) {
    let cur = this.root;
    for (const ch of str) {
      const next = cur.children.get(ch);
      if (!next) return null;
      cur = next;
    }
    return cur;
  }

  insert(word) {
    if (this.search(word)) return false;
    let cur = this.root;
    cur.passCount++;
    for (const ch of word) {
      let next = cur.children.get(ch);
      if (!next) {
        next = { children: new Map(), isEnd: false, passCount: 0 };
        cur.children.set(ch, next);
        this.nodeCount++;
      }
      cur = next;
      cur.passCount++;
    }
    cur.isEnd = true;
    return true;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null &amp;&amp; node.isEnd;
  }

  startsWith(prefix) {
    return this._walk(prefix) !== null;
  }

  countPrefix(prefix) {
    const node = this._walk(prefix);
    return node === null ? 0 : node.passCount;
  }

  suggest(prefix, k = 3) {
    if (k &lt;= 0) return [];
    const start = this._walk(prefix);
    if (start === null) return [];
    const res = [];
    const chars = [...prefix];
    function dfs(node) {
      if (res.length &gt;= k) return;
      if (node.isEnd) {
        res.push(chars.join(''));
        if (res.length &gt;= k) return;
      }
      const keys = [...node.children.keys()].sort();
      for (const ch of keys) {
        chars.push(ch);
        dfs(node.children.get(ch));
        chars.pop();
        if (res.length &gt;= k) return;
      }
    }
    dfs(start);
    return res;
  }

  searchWildcard(pattern) {
    function dfs(node, idx) {
      if (idx === pattern.length) return node.isEnd;
      const ch = pattern[idx];
      if (ch === '.') {
        for (const child of node.children.values()) {
          if (dfs(child, idx + 1)) return true;
        }
        return false;
      }
      const next = node.children.get(ch);
      return next ? dfs(next, idx + 1) : false;
    }
    return dfs(this.root, 0);
  }
}

export function nodesAtDistanceK(root, targetVal, k) {
  if (root === null) return [];
  const parent = new Map();
  let targetNode = null;
  const stack = [root];
  while (stack.length &gt; 0) {
    const node = stack.pop();
    if (node.val === targetVal) targetNode = node;
    if (node.left !== null) {
      parent.set(node.left, node);
      stack.push(node.left);
    }
    if (node.right !== null) {
      parent.set(node.right, node);
      stack.push(node.right);
    }
  }
  if (targetNode === null) return [];
  if (k === 0) return [targetNode.val];

  const seen = new Set([targetNode]);
  const queue = [targetNode];
  let head = 0;
  let dist = 0;

  while (head &lt; queue.length &amp;&amp; dist &lt; k) {
    const size = queue.length - head;
    for (let i = 0; i &lt; size; i++) {
      const cur = queue[head++];
      for (const nei of [cur.left, cur.right, parent.get(cur) ?? null]) {
        if (nei !== null &amp;&amp; !seen.has(nei)) {
          seen.add(nei);
          queue.push(nei);
        }
      }
    }
    dist++;
  }

  const out = [];
  while (head &lt; queue.length) {
    out.push(queue[head++].val);
  }
  return out.sort((a, b) =&gt; a - b);
}</code></pre>
<p><strong>2. Patched <code>incident-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Patched reference solution for the 4 Chapter 5 incidents (Task 5)

// Fix 5A (Lesson 5.1): Freeze level size before inner loop and use O(1) head pointer
export function levelOrderBuggy(root) {
  if (root === null) return [];
  const res = [];
  const queue = [root];
  let head = 0;
  while (head &lt; queue.length) {
    const size = queue.length - head;
    const level = new Array(size);
    for (let k = 0; k &lt; size; k++) {
      const node = queue[head++];
      level[k] = node.val;
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}

// Fix 5B (Lesson 5.2): Keep best strictly local to each call and initialize to -Infinity
export function maxPathSumBuggy(root) {
  if (root === null) return 0;
  let best = -Infinity;
  function gain(node) {
    if (node === null) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    if (node.val + l + r &gt; best) {
      best = node.val + l + r;
    }
    return node.val + Math.max(l, r);
  }
  gain(root);
  return best;
}

// Fix 5C (Lesson 5.3): Pass open interval (lo, hi) inherited from ALL ancestors with strict inequalities
export function isValidBSTBuggy(root) {
  function ok(node, lo, hi) {
    if (node === null) return true;
    if (lo !== null &amp;&amp; node.val &lt;= lo) return false;
    if (hi !== null &amp;&amp; node.val &gt;= hi) return false;
    return ok(node.left, lo, node.val) &amp;&amp; ok(node.right, node.val, hi);
  }
  return ok(root, null, null);
}

// Fix 5D (Lesson 5.4): Require node.isEnd in search() and sort Map keys in suggest()
export class SearchTrieBuggy {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }

  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) {
        cur.children.set(ch, { children: new Map(), isEnd: false });
      }
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }

  _walk(str) {
    let cur = this.root;
    for (const ch of str) {
      if (!cur.children.has(ch)) return null;
      cur = cur.children.get(ch);
    }
    return cur;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null &amp;&amp; node.isEnd;
  }

  suggest(prefix, k = 3) {
    if (k &lt;= 0) return [];
    const start = this._walk(prefix);
    if (!start) return [];
    const res = [];
    const chars = [...prefix];
    function dfs(node) {
      if (res.length &gt;= k) return;
      if (node.isEnd) {
        res.push(chars.join(''));
        if (res.length &gt;= k) return;
      }
      const keys = [...node.children.keys()].sort();
      for (const ch of keys) {
        chars.push(ch);
        dfs(node.children.get(ch));
        chars.pop();
        if (res.length &gt;= k) return;
      }
    }
    dfs(start);
    return res;
  }
}</code></pre>
<p><strong>3. Task 6 additions in <code>bench.mjs</code>:</strong></p>
<pre><code class="language-javascript">// In bench.mjs — Task 6 referee and custom edge cases
function bruteTreeDiameter(root, counter) {
  if (root === null) return 0;
  const leftH = naiveHeight(root.left, counter);
  const rightH = naiveHeight(root.right, counter);
  return Math.max(
    leftH + rightH,
    bruteTreeDiameter(root.left, counter),
    bruteTreeDiameter(root.right, counter)
  );
}

const CUSTOM_EDGE_CASES = [
  { label: 'off-root bend deeper than root', arr: [1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8] },
  { label: 'single root node has diameter 0', arr: [99] },
  { label: 'right-skewed 6-node chain', arr: [1, null, 2, null, 3, null, 4, null, 5, null, 6] },
];</code></pre>
<p><strong>Why these decisions matter:</strong></p>
<ul>
  <li><strong>Queue + <code>head</code> pointer instead of <code>Array.shift()</code>:</strong> keeps <code>buildTree</code>, <code>levelOrderAnalytics</code>, and <code>nodesAtDistanceK</code> strictly O(n) in JavaScript without shifting the whole array on every pop.</li>
  <li><strong>Explicit stacks for traversals:</strong> V8's call stack crashes around ~7,000–10,000 frames (we measured <code>7750</code> in Benchmark 1), so explicit heap stacks are mandatory whenever trees can be skewed.</li>
  <li><strong>Sentinel <code>-1</code> and local <code>best = -Infinity</code>:</strong> turns O(n^2) top-down height re-calls into a single O(n) post-order sweep, prevents cross-test state leaks, and handles all-negative trees accurately.</li>
  <li><strong><code>null</code> bounds in <code>isValidBST</code>:</strong> cleaner than sentinel constants and immune to 32-bit <code>int</code> edge collisions (a classic Java interview trap).</li>
  <li><strong><code>Map</code> children + <code>passCount</code> in <code>LabTrie</code>:</strong> handles Unicode/hyphens safely (unlike fixed 26-slot <code>ch - 'a'</code> arrays) and answers <code>countPrefix</code> in O(L), while sorting keys at each visited node guarantees alphabetical autocomplete with early stop at <code>k</code>.</li>
</ul>
<p><strong>Verified full test run output:</strong></p>
<div class="out">✔ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (0.842875ms)
✔ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.90375ms)
✔ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.136292ms)
✔ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.235958ms)
✔ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (1.858917ms)
✔ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (7.534125ms)
✔ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.264583ms)
✔ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (0.29425ms)
✔ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.16ms)
✔ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.209417ms)
✔ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.085584ms)
✔ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.096125ms)
✔ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.176916ms)
✔ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.212833ms)
✔ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.474084ms)
✔ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.667292ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.132917</div>
<p><strong>Verified differential testing &amp; 4 benchmarks output:</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Recursive Stack Limit vs Iterative BFS Height (Lesson 5.2) ---
skewed chain n=200000 | recursive crashed at depth=7750 (RangeError: Maximum call stack size exceeded)
skewed chain n=200000 | iterative BFS height=200000 in 2.63 ms

--- Benchmark 2: BST Insert Sorted vs Shuffled vs Balanced Rebuild (Lesson 5.3) ---
n= 5000 | sorted: h=5000 steps=12497501 (29.69 ms) | shuffled: h=30 steps=71674 (0.59 ms) | balanced(LC108): h=13 (0.44 ms)
n=15000 | sorted: h=15000 steps=112492501 (278.29 ms) | shuffled: h=32 steps=255048 (2.52 ms) | balanced(LC108): h=14 (0.49 ms)

--- Benchmark 3: Diameter Naive O(n^2) vs Single-Pass Post-Order O(n) (Lesson 5.2) ---
skewed n= 500 | diameter=499 | naive visits=124750 (2.91 ms) | post-order visits=500 (0.01 ms)
skewed n=2000 | diameter=1999 | naive visits=1999000 (27.22 ms) | post-order visits=2000 (0.03 ms)

--- Benchmark 4: 1,000 Prefix Count Queries — Scan vs LabTrie vs Sorted+BSearch (Lesson 5.4) ---
n=10000 (trieNodes=36091, totalMatches=111820) | scan=49.86 ms | trie=0.20 ms | sorted+bsearch=0.79 ms
n=50000 (trieNodes=136719, totalMatches=585444) | scan=259.76 ms | trie=0.11 ms | sorted+bsearch=0.67 ms</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want to push toward Senior / Hard interview readiness? Tackle these three extensions (each adds a real production or Hard-interview capability):</p>
<ol>
  <li><strong>Order-Statistic BST &amp; Lazy <code>BSTIterator</code> (Lesson 5.3 — LC 173 &amp; follow-up):</strong> Augment <code>TreeNode</code> with a <code>subtreeSize</code> field maintained on insert/delete so <code>kthSmallest(k)</code> runs in O(h) instead of O(h + k), AND implement a <code>BSTIterator</code> class with <code>next()</code> (amortized O(1)) and <code>hasNext()</code> using O(h) memory. <strong>Done when:</strong> 100 random sequences of inserts, deletes, and <code>k</code>-th queries match a sorted-array referee and <code>BSTIterator</code> yields the exact in-order sequence using stack size &lt;= tree height.</li>
  <li><strong>Production <code>parentId</code> Cycle &amp; Depth Guard (Lessons 5.1 &amp; 5.2 — mirroring <code>cuongthai.com</code>'s <code>pages.service.ts</code>):</strong> Implement two functions:
    <br>— <code>movePageSafe(parentMap, pageId, newParentId, maxDepth = 10)</code> where <code>parentMap</code> is a <code>Map&lt;string, string | null&gt;</code> mapping each page ID to its parent ID (<code>null</code> = root at depth <code>1</code>), <code>pageId: string</code>, and <code>newParentId: string | null</code>. Walk upward from <code>newParentId</code> (capped at <code>100</code> steps so pre-corrupted loops cannot hang): if you encounter <code>pageId</code> or exceed 100 steps, throw an <code>Error</code> with <code>err.code = 'WORK_PAGE_CYCLE'</code> without mutating <code>parentMap</code>. Next, compute <code>newParentDepth + subtreeHeight(pageId)</code> (where a leaf page has <code>subtreeHeight = 1</code>, and <code>newParentDepth = 0</code> when <code>newParentId === null</code>): if the sum exceeds <code>maxDepth</code>, throw an <code>Error</code> with <code>err.code = 'WORK_PAGE_DEPTH'</code> without mutating <code>parentMap</code>. Otherwise, call <code>parentMap.set(pageId, newParentId)</code> and return <code>{ ok: true, depth: newParentDepth + 1 }</code>.
    <br>— <code>assertJsonMaxDepth(payload, maxDepth = 10)</code> taking any parsed JSON value (<code>payload: unknown</code> — plain objects, arrays, or primitives) and walking nested objects/arrays iteratively with an explicit stack (no recursion): if nesting depth exceeds <code>maxDepth</code>, throw an <code>Error</code> with <code>err.code = 'JSON_MAX_DEPTH'</code>; otherwise return the measured max depth (e.g., primitive -&gt; <code>0</code>, <code>{ a: [{ b: 1 }] }</code> -&gt; <code>3</code>).
    <br><em>Concrete I/O example:</em> with <code>const m = new Map([['p1', null], ['p2', 'p1'], ['p3', 'p2']])</code>: <code>movePageSafe(m, 'p1', 'p3', 10)</code> throws <code>err.code === 'WORK_PAGE_CYCLE'</code> (and <code>m.get('p1')</code> stays <code>null</code>); <code>movePageSafe(m, 'p3', 'p1', 10)</code> mutates <code>m</code> and returns <code>{ ok: true, depth: 2 }</code>; <code>movePageSafe(new Map([['a', null], ['b', 'a'], ['c', null]]), 'c', 'b', 2)</code> throws <code>err.code === 'WORK_PAGE_DEPTH'</code>; <code>assertJsonMaxDepth({ a: [{ b: 1 }] }, 2)</code> throws <code>err.code === 'JSON_MAX_DEPTH'</code>.
    <br><strong>Done when:</strong> your own <code>node:test</code> suite verifies all 4 cases above plus self-parenting (<code>pageId === newParentId</code>), a pre-corrupted 2-node loop <code>Map([['x', 'y'], ['y', 'x'], ['z', null]])</code> throwing <code>'WORK_PAGE_CYCLE'</code> without hanging, and an 11-level nested JSON object throwing <code>'JSON_MAX_DEPTH'</code> without a <code>RangeError</code>.</li>
  <li><strong>Tree DP Returning a Pair &amp; Grid Trie Pruning (Lesson 5.5 — LC 337 &amp; LC 212):</strong> Implement <code>maxNonAdjacentTreeScore(root)</code> (House Robber III — bottom-up helper returning <code>[takeMe, skipMe]</code> in O(n) without memo maps) AND <code>findWordsOnGrid(board, words)</code> (Word Search II — insert words into a Trie, backtrack on the 2D board, clear found words to prevent duplicates, and prune empty Trie leaves as recursion unwinds). <strong>Done when:</strong> <code>[4, 1, null, 2, null, 3]</code> returns <code>7</code> (proving alternating-level greedy fails) and a 4x4 grid finds all valid words while counting dramatically fewer DFS calls than searching each word independently.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js and Java backends, Chapter 5 shows up constantly: recursive AST/TipTap rich-text walkers and DOM trees (pre/post-order DFS with depth caps to defend against CVE-2020-36518 deep-JSON attacks), hierarchical documents/menus stored via <code>parentId</code> (cycle detection + subtree collection), database B-tree indexes and Java <code>TreeMap</code> range queries (<code>floorKey</code>/<code>ceilingKey</code>), and type-ahead autocomplete endpoints (where you must defend against memory exhaustion and user-enumeration attacks with length caps, permission filters, and per-user rate limits).</p>
<p><strong>Common interview questions &amp; crisp model answers:</strong></p>
<ul>
  <li><strong>Q1: "Your recursive DFS works on all sample tests. What happens if production sends a skewed 100,000-node tree?"</strong><br><em>Model answer:</em> "Recursion depth equals tree height <code>h</code>, which becomes 100,000 on a skewed chain. On V8/Node, the default call stack overflows around 7,000–10,000 frames (<code>RangeError</code>), and even Java's 2 MB thread stack overflows around ~60,000 frames. I would switch to an iterative traversal using an explicit heap stack — or enforce a server-side max depth cap if the tree comes from untrusted client JSON."</li>
  <li><strong>Q2: "In Diameter of Binary Tree (or Max Path Sum), why does your helper return height (or single-branch gain) instead of the final answer?"</strong><br><em>Model answer:</em> "Because a valid path cannot fork at a parent node. A parent can only extend ONE side of my subtree, so I return the best single downward branch to my parent while testing the bent two-sided path (<code>left + right</code>) against a function-local <code>best</code> variable."</li>
  <li><strong>Q3: "What is the time complexity of BST search/insert/delete — is it always O(log n)?"</strong><br><em>Model answer:</em> "No — it is O(h), where <code>h</code> is the tree height. It is O(log n) only if the BST is balanced. Inserting already-sorted keys (like auto-increment IDs or timestamps) turns an unbalanced BST into a linked list of height <code>n</code>, making <code>n</code> inserts O(n^2). In production we use self-balancing trees like Red-Black trees (Java <code>TreeMap</code>) or B-trees (PostgreSQL indexes)."</li>
  <li><strong>Q4: "When would you pick a Trie over a sorted array + binary search for autocomplete, and what security risks come with exposing autocomplete publicly?"</strong><br><em>Model answer:</em> "For static prefix counting, a sorted array + two binary searches is nearly as fast in O(L log n) and uses far less RAM than allocating Trie nodes. A Trie wins when we need dynamic inserts, wildcard branching (<code>.</code>), or pruning a multi-word search on a grid/text. Public autocomplete APIs need max query/word length limits (to prevent memory exhaustion), strict permission filtering, and server-side per-user rate limiting (to block enumeration scripts that query <code>a</code>, <code>ab</code>, <code>abc</code>…)."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Explicit stack DFS</span><span class="v">Iterative pre/in/post traversal using a heap array instead of the runtime call stack, preventing stack overflow on skewed trees.</span></div>
<div class="kv"><span class="k">Frozen level size</span><span class="v">Capturing <code>size = queue.length - head</code> before the BFS inner loop so newly enqueued children never bleed into the current level.</span></div>
<div class="kv"><span class="k">Bottom-up vs Top-down</span><span class="v">Returning computed subtree values upward to the parent (post-order) versus passing path context downward via parameters (pre-order).</span></div>
<div class="kv"><span class="k">Sentinel value</span><span class="v">An impossible return value (such as <code>-1</code> for height) that carries an early-failure signal up the recursion without extra passes.</span></div>
<div class="kv"><span class="k">BST open-interval invariant</span><span class="v">Every node must lie strictly inside <code>(lo, hi)</code> inherited from all ancestors, not merely satisfy its immediate parent.</span></div>
<div class="kv"><span class="k">In-order successor</span><span class="v">The next larger key in a BST — the leftmost node of the right subtree — used to replace a deleted node that has two children.</span></div>
<div class="kv"><span class="k">Degenerate (skewed) tree</span><span class="v">A tree shaped like a linked list (height = <code>n</code>), produced when sorted keys are inserted into an unbalanced BST.</span></div>
<div class="kv"><span class="k">Trie (prefix tree) &amp; <code>isEnd</code></span><span class="v">A character-edged tree sharing common prefixes where <code>isEnd</code> distinguishes full stored words from intermediate prefixes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Reconstruct LeetCode trees with a queue + O(1) <code>head</code> index (never <code>2i+1</code> or <code>Array.shift()</code>), freeze <code>size</code> per BFS level, and use explicit stacks whenever a tree can skew past ~7,000 nodes.</li>
  <li>Before writing recursive tree code, state aloud: base case, what the helper returns to its parent (a single extendible quantity), and whether a function-local <code>best</code> records two-sided bends.</li>
  <li>Validate BSTs with ancestor open intervals <code>(lo, hi)</code> using <code>null</code> bounds, stop early in iterative in-order for <code>k</code>-th smallest, and remember that plain BSTs degrade to O(n^2) on sorted input without rebalancing.</li>
  <li>In a Trie, share <code>_walk()</code>, require <code>isEnd</code> in <code>search()</code>, sort <code>Map</code> keys for alphabetical autocomplete with early stop at <code>k</code>, and weigh Trie memory against sorted array + binary search.</li>
  <li>Adding a <code>parent</code> map turns any tree into an undirected graph — run BFS with a <code>seen</code> set to solve distance-K problems and step straight into Chapter 7.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test)</span><span class="lc-sub">Official documentation for built-in tests, --test-name-pattern filtering, and spec reporters used throughout this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript (Map, Set, Array &amp; Recursion)</span><span class="lc-sub">Reference for Map insertion-order semantics, Set lookups, numeric Array.prototype.sort comparators, and RangeError call-stack limits.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab thực hành 5 · Cây, BST &amp; Trie</span>
<h2>Xây dựng và sửa lỗi bộ phân cấp, chỉ mục BST &amp; gợi ý tìm kiếm cho LabFlow</h2>
<p class="lead">Gần như mọi đề cây trong phỏng vấn đều là một phép duyệt cộng thêm một dòng — nhưng chỉ cần đọc <code>queue.length</code> động trong vòng lặp, tràn ngăn xếp đệ quy ở 10.000 nút, kiểm BST nông theo cha-con, rò biến trạng thái cấp tệp, hay <code>search()</code> của Trie quên cờ <code>isEnd</code> là đủ làm hỏng cả bài phỏng vấn lẫn backend production. Trong lab này, bạn sẽ tự tay cài đặt 12 mô-đun cây, BST và Trie cho LabFlow, chẩn đoán vá 4 sự cố thật, và chứng minh lựa chọn kỹ thuật bằng 200 ca kiểm thử đối chiếu cùng 4 phép đo hiệu năng thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tuần 5 của <strong>LabFlow</strong> (backend Node.js đồ án SWP391 tại FPTU để đặt phòng lab, mượn thiết bị và quản lý cây tài liệu phòng thí nghiệm), nhóm của bạn cần xây dựng bộ xử lý phân cấp, chỉ mục tìm kiếm và ô gợi ý khi gõ (autocomplete). Bài toán bám sát cả hệ thống thật của <code>cuongthai.com</code> — hàm duyệt cây tài liệu đệ quy (<code>walk()</code> và <code>nodeText()</code> trong <code>ghiNhanhNoiDung.ts</code>), làm phẳng cây danh mục và ô gợi ý tìm kiếm (<code>SearchAutocomplete.tsx</code>), tra cứu mã phiếu theo chỉ mục B-tree PostgreSQL (<code>nextCode()</code> trong <code>projectRequest.service.ts</code>), và lá chắn chống chu trình / tràn ngăn xếp (<code>movePage</code> trong <code>pages.service.ts</code>, <code>CVE-2020-36518</code>) — lẫn đúng các mẫu đề cây hay ra trong vòng <strong>Online Assessment (OA — bài thi trực tuyến)</strong> và phỏng vấn OJT/Intern backend.</p>
<p>Thời lượng dự kiến: <strong>90–120 phút</strong> (có thể tách gọn thành <strong>2 buổi</strong>: Buổi 1 làm Nhiệm vụ 1–4 tới khi <code>lab5.test.mjs</code> xanh 12/12; Buổi 2 làm Nhiệm vụ 5–6). Mọi nhiệm vụ đều luyện trực tiếp các bài nền của Chương 5: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">5.1 Duyệt cây: DFS (trước/giữa/sau) và BFS theo tầng</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">5.2 Đệ quy trên cây: "hàm trả gì cho cha?"</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">5.3 Cây nhị phân tìm kiếm: kiểm hợp lệ, nhỏ thứ k, LCA, chèn và xoá</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">5.4 Trie: cây tiền tố và ô gợi ý tìm kiếm</a>, và các đề tổng hợp ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">5.5 Bộ luyện 5</a>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · Dựng &amp; Duyệt</span><span class="lz-v">Dựng cây mảng LeetCode bằng hàng đợi + chỉ số <code>head</code> (không dùng <code>2i+1</code>), viết DFS bản lặp bằng ngăn xếp tự quản chịu được sợi dây 25.000 nút, phân tích BFS một lượt (<code>levels</code>, <code>rightView</code>, <code>zigzag</code>) và dựng lại cây từ pre+in trong O(n) (Bài 5.1 &amp; 5.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Đệ quy trên cây</span><span class="lz-v">Áp khuôn 3 câu hỏi cho <code>treeDiameter</code> (LC 543), <code>isHeightBalanced</code> trả canh gác <code>-1</code> (LC 110), <code>maxPathSum</code> an toàn với số âm (LC 124), đệ quy từ trên xuống <code>collectPathSums</code> (LC 113), LCA cây tổng quát <code>lowestCommonAncestorBT</code> (LC 236) và bộ mã hoá pre-order <code>serializeTree</code> / <code>deserializeTree</code> (LC 297 — Bài 5.2 &amp; 5.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · Bộ xử lý BST</span><span class="lz-v">Kiểm BST nghiêm ngặt bằng khoảng mở mọi tổ tiên <code>(lo, hi)</code> dùng cận <code>null</code> (LC 98), tìm nhỏ thứ <code>k</code> dừng sớm bằng in-order lặp (LC 230), LCA BST đi một đường O(h)/O(1) (LC 235), xoá đủ 3 trường hợp bằng phần tử kế tiếp in-order (LC 450) và dựng BST cân bằng từ mảng đã sắp (LC 108 — Bài 5.3).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · Trie &amp; Khoảng cách K</span><span class="lz-v">Cài <code>LabTrie</code> dùng <code>Map</code>, hàm <code>_walk()</code> dùng chung, <code>passCount</code>, gợi ý <code>suggest()</code> theo thứ tự chữ cái dừng sớm ở <code>k</code>, tìm ký tự đại diện <code>.</code> (LC 208 &amp; 211), và biến cây thành đồ thị vô hướng qua map cha + BFS cho <code>nodesAtDistanceK</code> (LC 863 — Bài 5.4 &amp; 5.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố thật</span><span class="lz-v">Tái hiện, chẩn đoán và vá 4 sự cố Chương 5 thật trong <code>incident-buggy.mjs</code> trải qua BFS theo tầng, đệ quy tổng đường đi, kiểm hợp lệ BST và Trie tìm kiếm/gợi ý — rồi ghi đủ nguyên nhân gốc vào <code>NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; Đo thật</span><span class="lz-v">Tự viết trọng tài vét cạn O(n^2) <code>bruteTreeDiameter</code> và ca biên trong <code>bench.mjs</code>, vượt 200 ca kiểm thử đối chiếu, rồi đọc 4 phép đo thật: giới hạn tràn ngăn xếp V8 vs BFS lặp, suy biến BST, số lượt thăm đường kính và hiệu năng truy vấn tiền tố.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những ý khó nhất:</strong> hình dung <em>DFS trước/giữa/sau</em> như thao tác trên cây thư mục laptop — chép thư mục phải tạo cha trước rồi mới bỏ con vào (pre-order), xoá thư mục hay cộng dung lượng phải xong hết con rồi mới tới cha (post-order), còn đọc sơ đồ tổ chức hết tầng này tới tầng sau là BFS; hình dung <em>đệ quy từ dưới lên</em> (bottom-up recursion) như phòng đào tạo đếm sĩ số — mỗi lớp trưởng chỉ đếm phòng mình rồi báo đúng một con số lên trên mà không cần biết cả trường; hình dung <em>BST (cây nhị phân tìm kiếm)</em> như các biển báo kệ sách thư viện nơi mỗi lần rẽ thu hẹp vĩnh viễn khoảng kệ cho phép thừa hưởng từ mọi biển báo phía trước chứ không chỉ biển báo ngay trước mặt; và hình dung <em>Trie (cây tiền tố)</em> như gõ tên vào danh bạ điện thoại — mỗi chữ cái đi sâu xuống một nhánh, còn cờ <code>isEnd</code> đánh dấu chỗ một tên thật sự kết thúc.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi dựng được cây nhị phân từ mảng theo tầng kiểu LeetCode bằng hàng đợi, viết được cả 3 phép duyệt DFS bản lặp bằng ngăn xếp tự quản không tràn stack V8 trên sợi dây 25.000 nút, và chạy được BFS theo tầng với <code>size</code> chốt trước cùng chỉ số <code>head</code> O(1).</li>
  <li>Tôi trả lời được câu "hàm phụ trả gì cho cha?" trước khi gõ mã — tách bạch giá trị trả cho cha với kỷ lục cục bộ, dùng giá trị canh gác <code>-1</code> để tránh O(n^2), truyền tham số từ trên xuống, và tuần tự hoá cây không mơ hồ bằng ký hiệu <code>#</code>.</li>
  <li>Tôi kiểm soát được bất biến BST mức mọi tổ tiên bằng khoảng mở <code>(lo, hi)</code>, dừng sớm với in-order lặp khi tìm nhỏ thứ <code>k</code>, xoá đủ 3 trường hợp, và giải thích bằng số đo thật vì sao chèn dữ liệu đã sắp làm BST trơn tụt về O(n^2).</li>
  <li>Tôi xây được <code>LabTrie</code> dùng <code>Map</code> an toàn với tiếng Việt, có <code>isEnd</code>, autocomplete dừng sớm theo thứ tự chữ cái, DFS ký tự đại diện, biết khi nào mảng sắp xếp + tìm nhị phân thắng Trie về bộ nhớ — và biết thêm liên kết cha để chuyển cây thành đồ thị chuẩn bị cho Chương 7.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab</strong> (làm xong Nhiệm vụ 1–4 để <code>lab5.test.mjs</code> đạt 12/12, rồi làm tiếp Nhiệm vụ 5–6):</p><ul><li><code>node --test --test-reporter=spec lab5.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>: 1 ca có sẵn cộng ít nhất 1 ca biên bạn tự thêm), in đủ 4 khối benchmark, và thoát với mã 0.</li><li>Bạn đã viết tệp <code>NOTES.md</code> gồm: (1) 1–2 câu giải thích nguyên nhân gốc của từng lỗi ở Nhiệm vụ 5 (5A–5D), (2) độ sâu tràn ngăn xếp đo được trên máy bạn ở Benchmark 1 và vì sao BFS lặp đi hết 200.000 nút êm ru, (3) vì sao số bước chèn đã sắp ở Benchmark 2 tăng đúng 9 lần khi <code>n</code> tăng 3 lần (5.000 lên 15.000), và (4) vì sao mảng sắp xếp + tìm nhị phân ở Benchmark 4 rất cạnh tranh với Trie cho bài đếm tiền tố thuần tuý.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ cùng shell POSIX — Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows — không cài gói ngoài, không cần <code>npm install</code>, không cần mạng. Mọi tệp dùng ES module chuẩn (<code>.mjs</code>) và bộ test tích hợp <code>node:test</code>. Nếu bạn muốn viết lại bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> (chỉ cú pháp kiểu xoá được); bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu trong một bước (cần shell POSIX):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell không hỗ trợ heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 không hỗ trợ <code>mkdir -p</code> — rồi chạy khối lệnh duy nhất dưới đây trong một thư mục rỗng để tạo đủ 5 tệp trong <code>khoi-dau/</code>:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab5.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 5: Trees, BST &amp; Trie)
// Run tests: node --test --test-reporter=spec lab5.test.mjs

export class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// --- Task 1: Tree Build, Iterative DFS &amp; Level-Order BFS (Lessons 5.1 &amp; 5.5) ---

export function buildTree(values) {
  // TODO: rebuild binary tree from LeetCode level-order array (with nulls)
  // Use a queue with a head index (NOT 2*i+1, NOT Array.shift())
  // Return null for empty array or values[0] === null / undefined
  throw new Error('TODO: implement buildTree');
}

export function iterativeTraversals(root) {
  // TODO: return { preorder, inorder, postorder } using explicit stacks (NO recursion!)
  // Must handle 25,000-node skewed chains without RangeError
  // - preorder: push right then left
  // - inorder: while (cur !== null || stack.length &gt; 0) slide left, pop &amp; record, go right
  // - postorder: mirror preorder (root, right, left) then reverse
  throw new Error('TODO: implement iterativeTraversals');
}

export function levelOrderAnalytics(root) {
  // TODO: single BFS pass with head index and frozen size = queue.length - head
  // Return { levels, rightView, zigzag }
  // - levels: array of level arrays top-to-bottom, left-to-right
  // - rightView: last value of each level (LC 199)
  // - zigzag: even depth left-to-right, odd depth right-to-left using index (size - 1 - k) (LC 103)
  throw new Error('TODO: implement levelOrderAnalytics');
}

export function buildFromPreIn(preorder, inorder) {
  // TODO: rebuild binary tree from unique preorder &amp; inorder arrays in O(n) (LC 105)
  // Build a Map(val -&gt; inorderIndex) once, advance a shared preIdx pointer, build left then right
  throw new Error('TODO: implement buildFromPreIn');
}

// --- Task 2: Tree Recursion — Bottom-Up, Top-Down, LCA &amp; Codec (Lessons 5.2 &amp; 5.5) ---

export function treeDiameter(root) {
  // TODO: longest path in EDGES between any two nodes (LC 543)
  // Helper returns subtree height (null -&gt; 0); updates local best = Math.max(best, l + r)
  throw new Error('TODO: implement treeDiameter');
}

export function isHeightBalanced(root) {
  // TODO: single-pass O(n) balance check (LC 110)
  // Helper returns subtree height, or sentinel -1 immediately if any subtree is unbalanced
  throw new Error('TODO: implement isHeightBalanced');
}

export function maxPathSum(root) {
  // TODO: maximum path sum between any two nodes, values may be negative (LC 124)
  // Initialize best = -Infinity (NOT 0!); clamp child gain with Math.max(0, gain(child))
  throw new Error('TODO: implement maxPathSum');
}

export function collectPathSums(root, targetSum) {
  // TODO: return all root-to-leaf paths whose values sum to targetSum (LC 113)
  // Top-down remaining sum; ONLY leaves (!node.left &amp;&amp; !node.right) can end a path; copy [...path]
  throw new Error('TODO: implement collectPathSums');
}

export function lowestCommonAncestorBT(root, pVal, qVal) {
  // TODO: LCA of two distinct values in a GENERAL binary tree (not BST — LC 236)
  // Return the TreeNode (or null if tree empty). Bottom-up: if both left &amp; right non-null, return node
  throw new Error('TODO: implement lowestCommonAncestorBT');
}

export function serializeTree(root) {
  // TODO: pre-order serialization with '#' for null, joined by ',' (LC 297)
  throw new Error('TODO: implement serializeTree');
}

export function deserializeTree(data) {
  // TODO: reconstruct tree from serializeTree() output using a shared read index
  throw new Error('TODO: implement deserializeTree');
}

// --- Task 3: Binary Search Trees — Validate, Kth, LCA, Delete &amp; Balance (Lesson 5.3) ---

export function isValidBST(root) {
  // TODO: strict BST validation using open interval (lo, hi) with null for unbounded (LC 98)
  // Every left descendant &lt; node.val, every right descendant &gt; node.val (no duplicates)
  throw new Error('TODO: implement isValidBST');
}

export function kthSmallestBST(root, k) {
  // TODO: iterative in-order traversal stopping early as soon as k reaches 0 (LC 230)
  // Return the k-th smallest value (1-indexed), or null if k is out of range
  throw new Error('TODO: implement kthSmallestBST');
}

export function lcaBST(root, pVal, qVal) {
  // TODO: iterative O(h) time, O(1) space LCA in a BST (LC 235)
  // Walk down while both pVal and qVal lie strictly on the same side; return the split TreeNode
  throw new Error('TODO: implement lcaBST');
}

export function deleteBSTNode(root, key) {
  // TODO: delete key from BST returning new subtree root (LC 450)
  // Handle 3 cases: 0 children -&gt; null; 1 child -&gt; return that child;
  // 2 children -&gt; copy in-order successor (min of right subtree), delete successor from right
  throw new Error('TODO: implement deleteBSTNode');
}

export function buildBalancedBST(sortedArr) {
  // TODO: build height-balanced BST from strictly sorted array (LC 108)
  // Pick mid = lo + Math.floor((hi - lo) / 2) as root, recurse on [lo, mid - 1] and [mid + 1, hi]
  throw new Error('TODO: implement buildBalancedBST');
}

// --- Task 4: LabFlow Trie, Autocomplete, Wildcards &amp; Distance-K Bridge (Lessons 5.4 &amp; 5.5) ---

export class LabTrie {
  constructor() {
    this.root = { children: new Map(), isEnd: false, passCount: 0 };
    this.nodeCount = 1;
  }

  _walk(str) {
    // TODO: follow characters of str from this.root; return final node or null if missing
    throw new Error('TODO: implement LabTrie._walk');
  }

  insert(word) {
    // TODO: If search(word) is already true, return false without changing anything;
    // otherwise walk/create nodes (incrementing this.nodeCount on each new node),
    // passCount++ on root and each node on the path, set isEnd = true, return true.
    throw new Error('TODO: implement LabTrie.insert');
  }

  search(word) {
    // TODO: use _walk(word) and check node.isEnd
    throw new Error('TODO: implement LabTrie.search');
  }

  startsWith(prefix) {
    // TODO: use _walk(prefix) !== null
    throw new Error('TODO: implement LabTrie.startsWith');
  }

  countPrefix(prefix) {
    // TODO: return number of inserted unique words starting with prefix in O(L)
    throw new Error('TODO: implement LabTrie.countPrefix');
  }

  suggest(prefix, k = 3) {
    // TODO: walk to prefix node, run pre-order DFS sorting Map keys lexicographically,
    // collect at most k words and STOP DFS immediately when result.length === k
    throw new Error('TODO: implement LabTrie.suggest');
  }

  searchWildcard(pattern) {
    // TODO: DFS matching pattern where '.' matches any single child key (LC 211)
    throw new Error('TODO: implement LabTrie.searchWildcard');
  }
}

export function nodesAtDistanceK(root, targetVal, k) {
  // TODO: return sorted array of all node values at exact edge distance k from targetVal (LC 863)
  // Step 1: build parent Map iteratively (find targetNode at the same time)
  // Step 2: BFS k layers from targetNode over [left, right, parent] with a seen Set
  // Return values sorted ascending numerically for deterministic comparison
  throw new Error('TODO: implement nodesAtDistanceK');
}
EOF
cat &gt; khoi-dau/lab5.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TreeNode,
  buildTree,
  iterativeTraversals,
  levelOrderAnalytics,
  buildFromPreIn,
  treeDiameter,
  isHeightBalanced,
  maxPathSum,
  collectPathSums,
  lowestCommonAncestorBT,
  serializeTree,
  deserializeTree,
  isValidBST,
  kthSmallestBST,
  lcaBST,
  deleteBSTNode,
  buildBalancedBST,
  LabTrie,
  nodesAtDistanceK,
} from './lab5.mjs';

// --- Task 1: Tree Build, Iterative DFS &amp; Level-Order BFS ---

test('T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map)', () =&gt; {
  assert.equal(buildTree([]), null);
  assert.equal(buildTree([null]), null);

  // Sparse array trap: [1, null, 2, 3] =&gt; 3 is LEFT child of 2, NOT index 3 of full tree
  const sparse = buildTree([1, null, 2, 3]);
  assert.equal(sparse.val, 1);
  assert.equal(sparse.left, null);
  assert.equal(sparse.right.val, 2);
  assert.equal(sparse.right.left.val, 3);
  assert.equal(sparse.right.right, null);

  // Rebuild LabFlow org blueprint from preorder + inorder (LC 105)
  const pre = [10, 6, 4, 8, 14, 18];
  const ino = [4, 6, 8, 10, 14, 18];
  const rebuilt = buildFromPreIn(pre, ino);
  const trav = iterativeTraversals(rebuilt);
  assert.deepEqual(trav.preorder, pre);
  assert.deepEqual(trav.inorder, ino);
  assert.deepEqual(trav.postorder, [4, 8, 6, 18, 14, 10]);

  // Left-skewed chain via pre/in
  const skew = buildFromPreIn([9, 7, 5], [5, 7, 9]);
  assert.equal(skew.left.left.val, 5);
  assert.equal(skew.right, null);
});

test('T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain', () =&gt; {
  assert.deepEqual(iterativeTraversals(null), {
    preorder: [],
    inorder: [],
    postorder: [],
  });

  const root = buildTree([10, 6, 14, 4, 8, null, 18]);
  assert.deepEqual(iterativeTraversals(root), {
    preorder: [10, 6, 4, 8, 14, 18],
    inorder: [4, 6, 8, 10, 14, 18],
    postorder: [4, 8, 6, 18, 14, 10],
  });

  // 25,000-node right-skewed chain: recursive DFS crashes V8 (~10k limit), explicit stack must survive
  const n = 25_000;
  const head = new TreeNode(0);
  let cur = head;
  for (let i = 1; i &lt; n; i++) {
    cur.right = new TreeNode(i);
    cur = cur.right;
  }
  const big = iterativeTraversals(head);
  assert.equal(big.preorder.length, n);
  assert.equal(big.inorder.length, n);
  assert.equal(big.postorder.length, n);
  assert.equal(big.preorder[0], 0);
  assert.equal(big.preorder[n - 1], n - 1);
  assert.equal(big.postorder[0], n - 1);
  assert.equal(big.postorder[n - 1], 0);
});

test('T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass', () =&gt; {
  assert.deepEqual(levelOrderAnalytics(null), {
    levels: [],
    rightView: [],
    zigzag: [],
  });

  const tree = buildTree([10, 6, 14, 4, 8, null, 18]);
  assert.deepEqual(levelOrderAnalytics(tree), {
    levels: [[10], [6, 14], [4, 8, 18]],
    rightView: [10, 14, 18],
    zigzag: [[10], [14, 6], [4, 8, 18]],
  });

  // Right-view trap: right subtree stops early, deepest visible node comes from left branch!
  const leftDeep = buildTree([10, 20, 30, 40, null, null, null, 50]);
  assert.deepEqual(levelOrderAnalytics(leftDeep), {
    levels: [[10], [20, 30], [40], [50]],
    rightView: [10, 30, 40, 50],
    zigzag: [[10], [30, 20], [40], [50]],
  });
});

// --- Task 2: Tree Recursion — Bottom-Up, Top-Down, LCA &amp; Codec ---

test('T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap)', () =&gt; {
  // Diameter off-root bend: longest path bends at node 2 (6 edges), through root is only 4
  const offRoot = buildTree([1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8]);
  assert.equal(treeDiameter(offRoot), 6);
  assert.equal(treeDiameter(buildTree([42])), 0);
  assert.equal(treeDiameter(null), 0);

  // Balanced trap: root's two subtrees both have height 3, but inner subtrees are unbalanced
  assert.equal(isHeightBalanced(buildTree([10, 6, 14, 4, 8, 12, 18])), true);
  assert.equal(isHeightBalanced(buildTree([1, 2, 2, 3, null, null, 3, 4, null, null, 4])), false);
  assert.equal(isHeightBalanced(null), true);

  // Max path sum: off-root bend with negative root, and all-negative single node
  assert.equal(maxPathSum(buildTree([-12, 8, 25, null, null, 14, 9])), 48); // 14 + 25 + 9
  assert.equal(maxPathSum(buildTree([-7])), -7);
  assert.equal(maxPathSum(buildTree([4, -2, -5])), 4);
});

test('T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT', () =&gt; {
  // Non-leaf trap: root=10 already equals target 10, but root has a child so NOT a valid path!
  assert.deepEqual(collectPathSums(buildTree([10, 5]), 10), []);
  assert.deepEqual(collectPathSums(null, 0), []);

  const costTree = buildTree([5, 4, 8, 11, null, 13, 4, 7, 2, null, null, 5, 1]);
  assert.deepEqual(collectPathSums(costTree, 22), [
    [5, 4, 11, 2],
    [5, 8, 4, 5],
  ]);

  // General Binary Tree LCA (not a BST)
  const bt = buildTree([30, 50, 10, 60, 20, 0, 80, null, null, 70, 40]);
  assert.equal(lowestCommonAncestorBT(bt, 50, 10).val, 30);
  assert.equal(lowestCommonAncestorBT(bt, 50, 40).val, 50); // ancestor of the other
  assert.equal(lowestCommonAncestorBT(bt, 70, 80).val, 30);
  assert.equal(lowestCommonAncestorBT(bt, 70, 70).val, 70);
});

test('T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure', () =&gt; {
  assert.equal(serializeTree(null), '#');
  assert.equal(deserializeTree('#'), null);

  const cases = [
    [10, 6, 14, 4, 8, null, 18],
    [1, null, 2, null, 3, null, 4],
    [-15, 0, 2147483647, -2147483648, null],
  ];
  for (const arr of cases) {
    const orig = buildTree(arr);
    const encoded = serializeTree(orig);
    const decoded = deserializeTree(encoded);
    assert.equal(serializeTree(decoded), encoded);
    assert.deepEqual(levelOrderAnalytics(decoded).levels, levelOrderAnalytics(orig).levels);
  }
});

// --- Task 3: Binary Search Trees ---

test('T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints', () =&gt; {
  assert.equal(isValidBST(null), true);
  assert.equal(isValidBST(buildTree([2147483647])), true);
  assert.equal(isValidBST(buildTree([-2147483648])), true);
  assert.equal(isValidBST(buildTree([10, 6, 14, 4, 8, 12, 18])), true);

  // Grandparent trap: 9 &lt; 18 (valid vs parent 18), but 9 &lt; 12 (violates grandparent 12!)
  assert.equal(isValidBST(buildTree([12, 5, 18, null, null, 9, 24])), false);
  // Strict inequality: duplicates are invalid
  assert.equal(isValidBST(buildTree([8, 8, 10])), false);
  assert.equal(isValidBST(buildTree([8, 5, 8])), false);
});

test('T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk)', () =&gt; {
  const bst = buildTree([12, 6, 18, 3, 9, 15, 24, 1, null, 7, 10]);
  assert.equal(kthSmallestBST(bst, 1), 1);
  assert.equal(kthSmallestBST(bst, 4), 7);
  assert.equal(kthSmallestBST(bst, 7), 12);
  assert.equal(kthSmallestBST(bst, 10), 24);
  assert.equal(kthSmallestBST(bst, 99), null);

  assert.equal(lcaBST(bst, 1, 10).val, 6);
  assert.equal(lcaBST(bst, 6, 10).val, 6); // p is ancestor of q
  assert.equal(lcaBST(bst, 7, 24).val, 12);
  assert.equal(lcaBST(bst, 15, 24).val, 18);
});

test('T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108)', () =&gt; {
  // Build balanced BST from sorted equipment IDs
  const ids = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  let root = buildBalancedBST(ids);
  assert.equal(isValidBST(root), true);
  assert.equal(isHeightBalanced(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, ids);

  // Case 1: delete leaf (10)
  root = deleteBSTNode(root, 10);
  assert.equal(isValidBST(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 50, 60, 70, 80, 90]);

  // Case 2: delete node with 1 child (20 after 10 removed, or 80)
  root = deleteBSTNode(root, 80);
  assert.equal(isValidBST(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 50, 60, 70, 90]);

  // Case 3: delete node with 2 children (root 50)
  root = deleteBSTNode(root, 50);
  assert.equal(isValidBST(root), true);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 60, 70, 90]);

  // Deleting non-existent key leaves tree intact
  root = deleteBSTNode(root, 999);
  assert.deepEqual(iterativeTraversals(root).inorder, [20, 30, 40, 60, 70, 90]);
});

// --- Task 4: LabFlow Trie, Autocomplete, Wildcards &amp; Distance-K Bridge ---

test('T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix', () =&gt; {
  const trie = new LabTrie();
  assert.equal(trie.insert('labflow'), true);
  assert.equal(trie.insert('labflow'), false); // duplicate ignored
  assert.equal(trie.insert('labroom'), true);
  assert.equal(trie.insert('laser'), true);
  assert.equal(trie.insert('lamp'), true);
  assert.equal(trie.insert('lập-trình'), true); // Map supports Unicode/hyphens safely

  assert.equal(trie.search('labflow'), true);
  assert.equal(trie.search('lab'), false); // prefix only, isEnd is false!
  assert.equal(trie.startsWith('lab'), true);
  assert.equal(trie.startsWith('lập'), true);
  assert.equal(trie.search('lập-trình'), true);
  assert.equal(trie.countPrefix('la'), 4);
  assert.equal(trie.countPrefix('lab'), 2);
  assert.equal(trie.countPrefix('xyz'), 0);

  // Inserting prefix 'lab' flips isEnd without breaking existing words
  assert.equal(trie.insert('lab'), true);
  assert.equal(trie.search('lab'), true);
  assert.equal(trie.countPrefix('lab'), 3);
});

test('T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211)', () =&gt; {
  const trie = new LabTrie();
  // Deliberately insert OUT of alphabetical order to catch unsorted Map iteration
  for (const w of ['sensor-z', 'sensor-c', 'sensor-a', 'sensor-b', 'sensor', 'server-1']) {
    trie.insert(w);
  }
  assert.deepEqual(trie.suggest('sensor', 3), ['sensor', 'sensor-a', 'sensor-b']);
  assert.deepEqual(trie.suggest('s', 2), ['sensor', 'sensor-a']);
  assert.deepEqual(trie.suggest('missing', 3), []);

  // Wildcards
  assert.equal(trie.searchWildcard('sensor-.'), true);
  assert.equal(trie.searchWildcard('s....r'), true);
  assert.equal(trie.searchWildcard('s....r-.'), true);
  assert.equal(trie.searchWildcard('....'), false);
  assert.equal(trie.searchWildcard('sensor-..'), false);
});

test('T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863)', () =&gt; {
  const tree = buildTree([30, 50, 10, 60, 20, 0, 80, null, null, 70, 40]);
  assert.deepEqual(nodesAtDistanceK(tree, 50, 0), [50]);
  assert.deepEqual(nodesAtDistanceK(tree, 50, 1), [20, 30, 60]);
  assert.deepEqual(nodesAtDistanceK(tree, 50, 2), [10, 40, 70]);
  assert.deepEqual(nodesAtDistanceK(tree, 70, 3), [30, 60]);
  assert.deepEqual(nodesAtDistanceK(tree, 80, 5), [40, 70]);
  assert.deepEqual(nodesAtDistanceK(tree, 999, 2), []);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 REALISTIC CHAPTER 5 INCIDENTS (Task 5)
// Run: node --test --test-reporter=spec incident.test.mjs
// Diagnose each failure from the test output and patch the 4 buggy implementations below.

// Incident 5A (Lesson 5.1): investigate why levelOrderBuggy returns wrong level boundaries
export function levelOrderBuggy(root) {
  if (root === null) return [];
  const res = [];
  const queue = [root];
  while (queue.length &gt; 0) {
    const level = [];
    for (let k = 0; k &lt; queue.length; k++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}

// Incident 5B (Lesson 5.2): investigate why maxPathSumBuggy fails across consecutive calls and negative trees
let bestPathScore = 0;

export function maxPathSumBuggy(root) {
  if (root === null) return 0;
  function gain(node) {
    if (node === null) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    if (node.val + l + r &gt; bestPathScore) {
      bestPathScore = node.val + l + r;
    }
    return node.val + Math.max(l, r);
  }
  gain(root);
  return bestPathScore;
}

// Incident 5C (Lesson 5.3): investigate why isValidBSTBuggy accepts invalid BSTs
export function isValidBSTBuggy(root) {
  if (root === null) return true;
  if (root.left !== null &amp;&amp; root.left.val &gt; root.val) return false;
  if (root.right !== null &amp;&amp; root.right.val &lt; root.val) return false;
  return isValidBSTBuggy(root.left) &amp;&amp; isValidBSTBuggy(root.right);
}

// Incident 5D (Lesson 5.4): investigate why SearchTrieBuggy fails search() and suggest() tests
export class SearchTrieBuggy {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }

  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) {
        cur.children.set(ch, { children: new Map(), isEnd: false });
      }
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }

  _walk(str) {
    let cur = this.root;
    for (const ch of str) {
      if (!cur.children.has(ch)) return null;
      cur = cur.children.get(ch);
    }
    return cur;
  }

  search(word) {
    return this._walk(word) !== null;
  }

  suggest(prefix, k = 3) {
    const start = this._walk(prefix);
    if (!start) return [];
    const res = [];
    const chars = [...prefix];
    function dfs(node) {
      if (res.length &gt;= k) return;
      if (node.isEnd) {
        res.push(chars.join(''));
        if (res.length &gt;= k) return;
      }
      for (const [ch, child] of node.children.entries()) {
        chars.push(ch);
        dfs(child);
        chars.pop();
        if (res.length &gt;= k) return;
      }
    }
    dfs(start);
    return res;
  }
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { TreeNode } from './lab5.mjs';
import {
  levelOrderBuggy,
  maxPathSumBuggy,
  isValidBSTBuggy,
  SearchTrieBuggy,
} from './incident-buggy.mjs';

function makeTree(arr) {
  if (!arr.length || arr[0] === null) return null;
  const root = new TreeNode(arr[0]);
  const q = [root];
  let h = 0;
  let i = 1;
  while (h &lt; q.length &amp;&amp; i &lt; arr.length) {
    const cur = q[h++];
    if (i &lt; arr.length &amp;&amp; arr[i] !== null) {
      cur.left = new TreeNode(arr[i]);
      q.push(cur.left);
    }
    i++;
    if (i &lt; arr.length &amp;&amp; arr[i] !== null) {
      cur.right = new TreeNode(arr[i]);
      q.push(cur.right);
    }
    i++;
  }
  return root;
}

test('Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed)', () =&gt; {
  const tree = makeTree([10, 20, 30, 40, 50, null, 60]);
  assert.deepEqual(levelOrderBuggy(tree), [[10], [20, 30], [40, 50, 60]]);
  assert.deepEqual(levelOrderBuggy(makeTree([1, 2, 3])), [[1], [2, 3]]);
});

test('Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees', () =&gt; {
  // First call produces a large positive score (15 + 10 + 20 = 45)
  assert.equal(maxPathSumBuggy(makeTree([15, 10, 20])), 45);
  // Second call on a smaller positive tree must NOT return 45!
  assert.equal(maxPathSumBuggy(makeTree([2, 3])), 5);
  // Third call on an all-negative tree must return -4 (NOT 0 and NOT 45!)
  assert.equal(maxPathSumBuggy(makeTree([-8, -4, -9])), -4);
});

test('Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates', () =&gt; {
  // 8 is left child of 14 (8 &lt; 14), but sits inside right subtree of 10 (violates 8 &gt; 10!)
  assert.equal(isValidBSTBuggy(makeTree([10, 6, 14, null, null, 8, 18])), false);
  // Strict BST rejects duplicates
  assert.equal(isValidBSTBuggy(makeTree([7, 7, 7])), false);
  assert.equal(isValidBSTBuggy(makeTree([10, 6, 14, 4, 8, 12, 18])), true);
});

test('Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest()', () =&gt; {
  const trie = new SearchTrieBuggy();
  for (const w of ['labroom', 'labflow', 'laser', 'lamp']) {
    trie.insert(w);
  }
  assert.equal(trie.search('labflow'), true);
  assert.equal(trie.search('lab'), false);
  assert.equal(trie.search('las'), false);
  assert.deepEqual(trie.suggest('la', 3), ['labflow', 'labroom', 'lamp']);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Task 6: Differential testing (200 seeded trials) + 4 Real Benchmarks
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  TreeNode,
  buildTree,
  iterativeTraversals,
  treeDiameter,
  isValidBST,
  kthSmallestBST,
  buildBalancedBST,
  LabTrie,
} from './lab5.mjs';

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

function naiveHeight(node, counter) {
  if (node === null) return 0;
  if (counter) counter.visits++;
  return 1 + Math.max(naiveHeight(node.left, counter), naiveHeight(node.right, counter));
}

function bruteTreeDiameter(root, counter) {
  // TODO (Task 6): implement O(n^2) brute-force diameter referee:
  // If root is null return 0.
  // Compute leftH = naiveHeight(root.left, counter) and rightH = naiveHeight(root.right, counter),
  // then return Math.max(leftH + rightH, bruteTreeDiameter(root.left, counter), bruteTreeDiameter(root.right, counter))
  throw new Error('TODO: implement bruteTreeDiameter referee in bench.mjs');
}

function refIsValidBST(root) {
  const vals = iterativeTraversals(root).inorder;
  for (let i = 1; i &lt; vals.length; i++) {
    if (vals[i] &lt;= vals[i - 1]) return false;
  }
  return true;
}

function refKthSmallest(root, k) {
  const vals = iterativeTraversals(root).inorder;
  return k &gt;= 1 &amp;&amp; k &lt;= vals.length ? vals[k - 1] : null;
}

function refWildcardMatch(word, pattern) {
  if (word.length !== pattern.length) return false;
  for (let i = 0; i &lt; word.length; i++) {
    if (pattern[i] !== '.' &amp;&amp; pattern[i] !== word[i]) return false;
  }
  return true;
}

// TODO (Task 6): add at least 1 custom edge case of your own to this array
const CUSTOM_EDGE_CASES = [
  { label: 'off-root bend deeper than root', arr: [1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8] },
];

// --- Random generators ---

function randomBinaryTree(rng, maxNodes) {
  const count = Math.floor(rng() * maxNodes);
  if (count === 0) return null;
  const root = new TreeNode(Math.floor(rng() * 60) - 20);
  const nodes = [root];
  for (let i = 1; i &lt; count; i++) {
    const parent = nodes[Math.floor(rng() * nodes.length)];
    const child = new TreeNode(Math.floor(rng() * 60) - 20);
    if (rng() &lt; 0.5) {
      if (parent.left === null) {
        parent.left = child;
        nodes.push(child);
      } else if (parent.right === null) {
        parent.right = child;
        nodes.push(child);
      }
    } else {
      if (parent.right === null) {
        parent.right = child;
        nodes.push(child);
      } else if (parent.left === null) {
        parent.left = child;
        nodes.push(child);
      }
    }
  }
  return root;
}

function insertBSTIter(root, val) {
  const node = new TreeNode(val);
  if (root === null) return { root: node, steps: 1, depth: 1 };
  let cur = root;
  let steps = 0;
  let depth = 1;
  while (true) {
    steps++;
    if (val &lt; cur.val) {
      if (cur.left === null) {
        cur.left = node;
        return { root, steps, depth: depth + 1 };
      }
      cur = cur.left;
    } else if (val &gt; cur.val) {
      if (cur.right === null) {
        cur.right = node;
        return { root, steps, depth: depth + 1 };
      }
      cur = cur.right;
    } else {
      return { root, steps, depth };
    }
    depth++;
  }
}

function randomBST(rng, maxNodes) {
  const n = 1 + Math.floor(rng() * maxNodes);
  const used = new Set();
  let root = null;
  while (used.size &lt; n) {
    const v = Math.floor(rng() * 200) - 100;
    if (used.has(v)) continue;
    used.add(v);
    root = insertBSTIter(root, v).root;
  }
  return { root, size: n };
}

function runDifferentialTests() {
  const rng = mulberry32(20260505);
  let passed = 0;

  // 1) 50 trials: treeDiameter (O(n)) vs bruteTreeDiameter (O(n^2))
  for (let t = 0; t &lt; 50; t++) {
    const root = randomBinaryTree(rng, 45);
    assert.equal(treeDiameter(root), bruteTreeDiameter(root));
    passed++;
  }

  // 2) 50 trials: isValidBST (open interval) vs refIsValidBST (in-order strictly increasing)
  for (let t = 0; t &lt; 50; t++) {
    const root = t % 2 === 0 ? randomBST(rng, 40).root : randomBinaryTree(rng, 30);
    assert.equal(isValidBST(root), refIsValidBST(root));
    passed++;
  }

  // 3) 50 trials: kthSmallestBST vs refKthSmallest
  for (let t = 0; t &lt; 50; t++) {
    const { root, size } = randomBST(rng, 50);
    const k = 1 + Math.floor(rng() * size);
    assert.equal(kthSmallestBST(root, k), refKthSmallest(root, k));
    passed++;
  }

  // 4) 50 trials: LabTrie vs linear array referee
  const letters = 'abcdef';
  for (let t = 0; t &lt; 50; t++) {
    const trie = new LabTrie();
    const set = new Set();
    const wordCount = 5 + Math.floor(rng() * 25);
    for (let i = 0; i &lt; wordCount; i++) {
      const len = 1 + Math.floor(rng() * 6);
      let w = '';
      for (let j = 0; j &lt; len; j++) w += letters[Math.floor(rng() * letters.length)];
      trie.insert(w);
      set.add(w);
    }
    const sortedWords = [...set].sort();
    const prefLen = 1 + Math.floor(rng() * 3);
    let prefix = '';
    for (let j = 0; j &lt; prefLen; j++) prefix += letters[Math.floor(rng() * letters.length)];

    const expectedPrefixWords = sortedWords.filter((w) =&gt; w.startsWith(prefix));
    assert.equal(trie.startsWith(prefix), expectedPrefixWords.length &gt; 0);
    assert.equal(trie.countPrefix(prefix), expectedPrefixWords.length);
    assert.deepEqual(trie.suggest(prefix, 3), expectedPrefixWords.slice(0, 3));

    const probe = sortedWords[Math.floor(rng() * sortedWords.length)];
    assert.equal(trie.search(probe), true);
    let wild = '';
    for (let j = 0; j &lt; probe.length; j++) {
      wild += rng() &lt; 0.35 ? '.' : probe[j];
    }
    const expectedWild = sortedWords.some((w) =&gt; refWildcardMatch(w, wild));
    assert.equal(trie.searchWildcard(wild), expectedWild);
    passed++;
  }

  console.log('DIFF-TEST: ' + passed + '/200 PASS (4 algorithms verified against referees)');

  for (const tc of CUSTOM_EDGE_CASES) {
    const root = buildTree(tc.arr);
    assert.equal(treeDiameter(root), bruteTreeDiameter(root), 'Custom case failed: ' + tc.label);
  }
  console.log(
    'CUSTOM-EDGE: ' +
      CUSTOM_EDGE_CASES.length +
      '/' +
      CUSTOM_EDGE_CASES.length +
      ' PASS' +
      (CUSTOM_EDGE_CASES.length &lt; 2 ? ' (add &gt;= 1 custom edge case in CUSTOM_EDGE_CASES)' : '')
  );
}

// --- Benchmarks ---

function buildSkewedChain(n) {
  const head = new TreeNode(0);
  let cur = head;
  for (let i = 1; i &lt; n; i++) {
    cur.right = new TreeNode(i);
    cur = cur.right;
  }
  return head;
}

function benchmark1RecursionDepthVsIterative() {
  console.log('&#92;n--- Benchmark 1: Recursive Stack Limit vs Iterative BFS Height (Lesson 5.2) ---');
  const chain = buildSkewedChain(200_000);

  let maxReached = 0;
  function recHeight(node, depth) {
    if (node === null) return 0;
    maxReached = depth;
    return 1 + recHeight(node.right, depth + 1);
  }
  let recError = 'none';
  try {
    recHeight(chain, 1);
  } catch (err) {
    recError = err.name + ': ' + err.message;
  }

  const t0 = performance.now();
  let iterHeight = 0;
  let cur = chain;
  const queue = [cur];
  let head = 0;
  while (head &lt; queue.length) {
    const size = queue.length - head;
    for (let k = 0; k &lt; size; k++) {
      const node = queue[head++];
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    iterHeight++;
  }
  const iterMs = (performance.now() - t0).toFixed(2);

  console.log('skewed chain n=200000 | recursive crashed at depth=' + maxReached + ' (' + recError + ')');
  console.log('skewed chain n=200000 | iterative BFS height=' + iterHeight + ' in ' + iterMs + ' ms');
}

function treeHeightIter(root) {
  if (root === null) return 0;
  const q = [root];
  let head = 0;
  let h = 0;
  while (head &lt; q.length) {
    const size = q.length - head;
    for (let k = 0; k &lt; size; k++) {
      const node = q[head++];
      if (node.left !== null) q.push(node.left);
      if (node.right !== null) q.push(node.right);
    }
    h++;
  }
  return h;
}

function benchmark2BstDegeneration() {
  console.log('&#92;n--- Benchmark 2: BST Insert Sorted vs Shuffled vs Balanced Rebuild (Lesson 5.3) ---');
  for (const n of [5_000, 15_000]) {
    const sorted = Array.from({ length: n }, (_, i) =&gt; i);
    const shuffled = sorted.slice();
    const rng = mulberry32(n + 99);
    for (let i = n - 1; i &gt; 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    let t0 = performance.now();
    let sRoot = null;
    let sSteps = 0;
    let sMaxH = 0;
    for (const v of sorted) {
      const r = insertBSTIter(sRoot, v);
      sRoot = r.root;
      sSteps += r.steps;
      if (r.depth &gt; sMaxH) sMaxH = r.depth;
    }
    const sortedMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    let rRoot = null;
    let rSteps = 0;
    let rMaxH = 0;
    for (const v of shuffled) {
      const r = insertBSTIter(rRoot, v);
      rRoot = r.root;
      rSteps += r.steps;
      if (r.depth &gt; rMaxH) rMaxH = r.depth;
    }
    const shuffledMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    const bRoot = buildBalancedBST(sorted);
    const bMs = (performance.now() - t0).toFixed(2);
    const bH = treeHeightIter(bRoot);

    console.log(
      'n=' +
        String(n).padStart(5) +
        ' | sorted: h=' +
        sMaxH +
        ' steps=' +
        sSteps +
        ' (' +
        sortedMs +
        ' ms) | shuffled: h=' +
        rMaxH +
        ' steps=' +
        rSteps +
        ' (' +
        shuffledMs +
        ' ms) | balanced(LC108): h=' +
        bH +
        ' (' +
        bMs +
        ' ms)'
    );
  }
}

function benchmark3DiameterNaiveVsPostOrder() {
  console.log('&#92;n--- Benchmark 3: Diameter Naive O(n^2) vs Single-Pass Post-Order O(n) (Lesson 5.2) ---');
  for (const n of [500, 2_000]) {
    const skew = buildSkewedChain(n);
    const counter = { visits: 0 };
    let t0 = performance.now();
    const dBrute = bruteTreeDiameter(skew, counter);
    const bruteMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    const dFast = treeDiameter(skew);
    const fastMs = (performance.now() - t0).toFixed(2);
    assert.equal(dBrute, dFast);

    console.log(
      'skewed n=' +
        String(n).padStart(4) +
        ' | diameter=' +
        dFast +
        ' | naive visits=' +
        counter.visits +
        ' (' +
        bruteMs +
        ' ms) | post-order visits=' +
        n +
        ' (' +
        fastMs +
        ' ms)'
    );
  }
}

function lowerBoundStr(arr, target) {
  let lo = 0;
  let hi = arr.length;
  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] &gt;= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function benchmark4PrefixQueries() {
  console.log('&#92;n--- Benchmark 4: 1,000 Prefix Count Queries — Scan vs LabTrie vs Sorted+BSearch (Lesson 5.4) ---');
  const letters = 'abcdef';
  const queriesCount = 1_000;

  for (const n of [10_000, 50_000]) {
    const rng = mulberry32(n + 777);
    const set = new Set();
    while (set.size &lt; n) {
      let w = '';
      for (let j = 0; j &lt; 8; j++) w += letters[Math.floor(rng() * letters.length)];
      set.add(w);
    }
    const words = [...set];
    const sorted = words.slice().sort();
    const trie = new LabTrie();
    for (const w of words) trie.insert(w);

    const prefixes = [];
    for (let q = 0; q &lt; queriesCount; q++) {
      const len = 2 + Math.floor(rng() * 3);
      let p = '';
      for (let j = 0; j &lt; len; j++) p += letters[Math.floor(rng() * letters.length)];
      prefixes.push(p);
    }

    let t0 = performance.now();
    let scanSum = 0;
    for (const p of prefixes) {
      for (let i = 0; i &lt; words.length; i++) {
        if (words[i].startsWith(p)) scanSum++;
      }
    }
    const scanMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    let trieSum = 0;
    for (const p of prefixes) {
      trieSum += trie.countPrefix(p);
    }
    const trieMs = (performance.now() - t0).toFixed(2);

    t0 = performance.now();
    let bsSum = 0;
    for (const p of prefixes) {
      bsSum += lowerBoundStr(sorted, p + '{') - lowerBoundStr(sorted, p);
    }
    const bsMs = (performance.now() - t0).toFixed(2);

    assert.equal(scanSum, trieSum);
    assert.equal(scanSum, bsSum);

    console.log(
      'n=' +
        String(n).padStart(5) +
        ' (trieNodes=' +
        trie.nodeCount +
        ', totalMatches=' +
        trieSum +
        ') | scan=' +
        scanMs +
        ' ms | trie=' +
        trieMs +
        ' ms | sorted+bsearch=' +
        bsMs +
        ' ms'
    );
  }
}

runDifferentialTests();
benchmark1RecursionDepthVsIterative();
benchmark2BstDegeneration();
benchmark3DiameterNaiveVsPostOrder();
benchmark4PrefixQueries();
EOF</code></pre>
<p>Kiểm tra nhanh bộ khởi đầu chạy được và cả 12 test TODO đang báo đỏ đúng kỳ vọng trước khi bạn bắt đầu code:</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab5.test.mjs</code></pre>
<div class="out">✖ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (0.997958ms)
✖ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (0.088792ms)
✖ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.062375ms)
✖ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (0.058834ms)
✖ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.060125ms)
✖ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.068792ms)
✖ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.050375ms)
✖ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.045541ms)
✖ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.082167ms)
✖ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.121667ms)
✖ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.07125ms)
✖ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.049291ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 88.535875</div>
<p><em>Lưu ý về số mili-giây:</em> thời gian chạy phía trên đo trên máy soạn (macOS arm64, Node v26.8.1) — máy bạn sẽ khác ở cột mili-giây; hãy đối chiếu theo số lượng <code>pass</code>/<code>fail</code>.</p>

<h3>🛠 Các nhiệm vụ</h3>
<p>Làm lần lượt từ Nhiệm vụ 1 tới Nhiệm vụ 6. Chạy lệnh lọc test ngay sau mỗi nhiệm vụ để phát hiện lỗi sớm trong phạm vi nhỏ.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Dựng, DFS &amp; BFS</span><span class="lz-d">Dựng cây bằng hàng đợi, DFS bản lặp, phân tích BFS một lượt và dựng lại cây từ pre+in O(n).</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Đệ quy &amp; Codec</span><span class="lz-d">Đường kính, cân bằng canh gác -1, tổng đường đi âm, đường tới lá, LCA tổng quát và tuần tự hoá.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Thao tác BST</span><span class="lz-d">Kiểm khoảng mở, nhỏ thứ k dừng sớm, LCA BST O(h), xoá 3 trường hợp và dựng cây cân bằng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Trie &amp; Cách K</span><span class="lz-d">Trie dùng Map + passCount, gợi ý sắp chữ cái dừng sớm, ký tự đại diện và BFS có map cha.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vá 4 sự cố</span><span class="lz-d">Tái hiện 4 lỗi trong incident-buggy.mjs, chẩn đoán nguyên nhân gốc và sửa sạch.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">200 ca &amp; Đo thật</span><span class="lz-d">Viết trọng tài bruteTreeDiameter, chạy 200 ca đối chiếu và đọc 4 phép đo hiệu năng thật.</span></div>
</div>

<h4>Nhiệm vụ 1 — Dựng cây, DFS bản lặp &amp; BFS theo tầng (Bài 5.1 &amp; 5.5)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-1-duyet">Bài 5.1</a> chỉ ra rằng mọi bài cây đều khởi đầu từ việc dựng đúng định dạng mảng LeetCode và duyệt an toàn không sập ngăn xếp trên cây lệch; <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">Bài 5.5 (LC 105)</a> chứng minh cách pre-order (chỉ ra gốc) ghép với in-order (chia trái/phải) dựng lại cây trong O(n) nhờ map chỉ số. Nhớ lại <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>: luôn dùng chỉ số <code>head</code> thay cho <code>Array.shift()</code> để lấy đầu hàng đợi tốn O(1).</p>
<p><strong>Việc cần cài trong <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>buildTree(values)</code>: trả <code>null</code> nếu mảng rỗng hoặc phần tử đầu là <code>null</code>. Ngược lại tạo gốc, đưa vào hàng đợi kèm <code>head = 0</code>, mỗi nút lấy ra gắn hai phần tử kế tiếp làm <code>left</code> và <code>right</code> khi khác <code>null</code>. Không bao giờ đánh chỉ số kiểu <code>2 * i + 1</code>.</li>
  <li><code>iterativeTraversals(root)</code>: trả về <code>{ preorder, inorder, postorder }</code> dùng mảng làm ngăn xếp tự quản (tuyệt đối không đệ quy — test <code>T1.2</code> đưa sợi dây lệch phải 25.000 nút mà đệ quy V8 sẽ sập!). Pre-order đẩy phải rồi trái; in-order lặp với điều kiện <code>cur !== null || stack.length &gt; 0</code>; post-order chạy pre-order soi gương (gốc, phải, trái) rồi gọi <code>.reverse()</code>.</li>
  <li><code>levelOrderAnalytics(root)</code>: chạy MỘT lượt BFS với <code>head</code> và chốt <code>const size = queue.length - head</code> trước vòng trong. Ghi đồng thời <code>levels</code>, giữ nút <code>k === size - 1</code> vào <code>rightView</code>, và ghi <code>zigRow[leftToRight ? k : size - 1 - k]</code> mà không đảo hàng đợi.</li>
  <li><code>buildFromPreIn(preorder, inorder)</code>: dựng <code>Map(giá trị -&gt; chỉ số in-order)</code> một lần, giữ con trỏ <code>preIdx</code> dùng chung, viết hàm <code>make(lo, hi)</code> dựng cây con <code>left</code> TRƯỚC <code>right</code>.</li>
</ul>
<p>Chạy test Nhiệm vụ 1:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (1.543834ms)
✔ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (7.99575ms)
✔ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.242417ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 75.714042</div>
<p><strong>Đạt khi:</strong> <code>T1.1</code>, <code>T1.2</code> và <code>T1.3</code> cùng xanh (<code>pass 3</code>, <code>fail 0</code>), vượt qua ca thưa <code>[1, null, 2, 3]</code>, sợi dây 25.000 nút không tràn ngăn xếp và bẫy nhìn từ phải khi nhánh trái sâu hơn.</p>

<h4>Nhiệm vụ 2 — Đệ quy trên cây: Từ dưới lên, từ trên xuống, LCA &amp; Tuần tự hoá (Bài 5.2 &amp; 5.5)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Bài 5.2</a> đưa khuôn ba câu hỏi biến cả đề Easy, Medium lẫn Hard thành năm dòng code: (1) điều kiện dừng cho <code>null</code>, (2) hàm phụ trả gì cho cha (một nhánh đơn nối dài được, KHÔNG phải đáp án chung), và (3) gộp từ con hoặc truyền tham số xuống. <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">Bài 5.5 (LC 236)</a> áp đệ quy từ dưới lên để tìm tổ tiên chung thấp nhất trên cây tổng quát.</p>
<p><strong>Việc cần cài trong <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>treeDiameter(root)</code> (LC 543): khai báo <code>let best = 0</code> cục bộ bên trong hàm (không để cấp tệp!). Hàm phụ trả chiều cao cây con (<code>null -&gt; 0</code>) và cập nhật <code>best = Math.max(best, l + r)</code> để bắt được đường gập không qua gốc.</li>
  <li><code>isHeightBalanced(root)</code> (LC 110): hàm phụ một lượt trả chiều cao cây con, hoặc trả giá trị canh gác (sentinel value) <code>-1</code> ngay khi con trái, con phải hoặc <code>Math.abs(l - r) &gt; 1</code> vi phạm — giữ O(n), không đi lại cây con.</li>
  <li><code>maxPathSum(root)</code> (LC 124): trả <code>0</code> nếu cây rỗng; ngược lại khởi tạo cục bộ <code>let best = -Infinity</code> (tuyệt đối không đặt <code>0</code>!). Hàm phụ cắt nhánh âm bằng <code>Math.max(0, gain(con))</code>, cập nhật <code>best</code> bằng <code>node.val + l + r</code> và trả <code>node.val + Math.max(l, r)</code> cho cha.</li>
  <li><code>collectPathSums(root, targetSum)</code> (LC 113): DFS từ trên xuống truyền phần tổng còn thiếu <code>rem</code>. Đẩy nút khi vào, chỉ chốt khi đúng là lá <code>node.left === null &amp;&amp; node.right === null &amp;&amp; rem === node.val</code>, chép bản sao <code>[...path]</code>, rồi bật ra lúc quay lên (bước đệm sang quay lui — bạn sẽ học kỹ ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Bài 8.1</a>).</li>
  <li><code>lowestCommonAncestorBT(root, pVal, qVal)</code> (LC 236): trả <code>root</code> ngay nếu <code>root === null || root.val === pVal || root.val === qVal</code>. Đệ quy hai phía; cả hai khác <code>null</code> thì <code>root</code> là điểm tách; không thì chuyển nguyên phía khác <code>null</code> lên.</li>
  <li><code>serializeTree(root)</code> &amp; <code>deserializeTree(data)</code> (LC 297): duyệt pre-order ghi <code>'#'</code> cho mọi <code>null</code>, nối bằng <code>','</code>; giải tuần tự đọc lần lượt bằng một con trỏ chỉ số <code>idx</code> dùng chung.</li>
</ul>
<p>Chạy test Nhiệm vụ 2:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (1.468ms)
✔ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.530584ms)
✔ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.247292ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.982084</div>
<p><strong>Đạt khi:</strong> <code>T2.1</code>, <code>T2.2</code> và <code>T2.3</code> cùng xanh (<code>pass 3</code>, <code>fail 0</code>), vượt qua đường kính gập ngoài gốc, cây một nút âm <code>[-7]</code>, bẫy gốc chưa phải lá <code>[10, 5]</code> và vòng khép kín tuần tự hoá/giải tuần tự.</p>

<h4>Nhiệm vụ 3 — Cây nhị phân tìm kiếm: Kiểm hợp lệ, Nhỏ thứ k, LCA, Xoá &amp; Cân bằng (Bài 5.3)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-3-bst">Bài 5.3</a> đóng băng tìm kiếm nhị phân thành cấu trúc động chạy O(h) — chỉ là O(log n) khi cây cân bằng và tụt thành O(n) khi suy biến (đo thật ở Benchmark 2). Đây cũng là tiền thân của chỉ mục B-tree trong PostgreSQL (xem thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-1-chi-muc-la-gi">PostgreSQL 9.1 — Chỉ mục B-tree</a>).</p>
<p><strong>Việc cần cài trong <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>isValidBST(root)</code> (LC 98): hàm phụ đệ quy <code>ok(node, lo, hi)</code> khởi đầu <code>(root, null, null)</code>. Từ chối khi <code>lo !== null &amp;&amp; node.val &lt;= lo</code> hoặc <code>hi !== null &amp;&amp; node.val &gt;= hi</code>. Đi trái truyền <code>(lo, node.val)</code>, đi phải truyền <code>(node.val, hi)</code>. Dùng <code>null</code> tránh đụng hằng biên như <code>2147483647</code>.</li>
  <li><code>kthSmallestBST(root, k)</code> (LC 230): in-order bản lặp từ Nhiệm vụ 1, giảm <code>rem</code> mỗi lần bật nút khỏi ngăn xếp và trả về ngay khi <code>rem === 0</code> (O(h + k) thời gian, không gom toàn bộ mảng). Trả <code>null</code> nếu <code>k &lt;= 0</code> hoặc vượt cỡ cây.</li>
  <li><code>lcaBST(root, pVal, qVal)</code> (LC 235): vòng lặp O(h) thời gian, O(1) bộ nhớ — cả hai nhỏ hơn <code>cur.val</code> thì đi trái, cả hai lớn hơn thì đi phải, ngược lại trả ngay <code>cur</code> (xử lý tự động cả trường hợp nút này là tổ tiên của nút kia).</li>
  <li><code>deleteBSTNode(root, key)</code> (LC 450): hàm đệ quy trả về gốc cây con mới để cha gắn lại. Khi <code>key === root.val</code> xử lý đủ 3 trường hợp: không có con trái -&gt; trả <code>root.right</code>; không có con phải -&gt; trả <code>root.left</code>; có hai con -&gt; tìm nút trái nhất trong <code>root.right</code> (phần tử kế tiếp in-order — in-order successor), chép giá trị lên <code>root.val</code> rồi gán <code>root.right = deleteBSTNode(root.right, succ.val)</code>.</li>
  <li><code>buildBalancedBST(sortedArr)</code> (LC 108): chọn giữa an toàn <code>mid = lo + Math.floor((hi - lo) / 2)</code> làm gốc rồi đệ quy <code>[lo, mid - 1]</code> và <code>[mid + 1, hi]</code>.</li>
</ul>
<p>Chạy test Nhiệm vụ 3:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.633125ms)
✔ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.129375ms)
✔ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.541542ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.950375</div>
<p><strong>Đạt khi:</strong> <code>T3.1</code>, <code>T3.2</code> và <code>T3.3</code> cùng xanh (<code>pass 3</code>, <code>fail 0</code>), bắt được bẫy ông/bà <code>[12, 5, 18, null, null, 9, 24]</code>, loại bỏ khoá trùng và xoá đúng cả 3 trường hợp.</p>

<h4>Nhiệm vụ 4 — Trie gợi ý LabFlow, Ký tự đại diện &amp; Cầu nối Khoảng cách K (Bài 5.4 &amp; 5.5)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-5-trie">Bài 5.4</a> cho thấy Trie trả lời truy vấn tiền tố, đếm từ, autocomplete và ký tự đại diện trong O(L) không phụ thuộc tổng số từ — đúng nhu cầu của ô tìm kiếm kiểu <code>SearchAutocomplete.tsx</code> trên <code>cuongthai.com</code>. Còn <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-4-luyen">Bài 5.5 (LC 863)</a> bắc cầu từ Chương 5 sang <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Chương 7 (BFS/DFS trên đồ thị)</a> bằng cách gắn liên kết cha để biến cây thành đồ thị vô hướng.</p>
<p><strong>Việc cần cài trong <code>lab5.mjs</code>:</strong></p>
<ul>
  <li><code>LabTrie</code>: mỗi nút chứa <code>{ children: new Map(), isEnd: false, passCount: 0 }</code>; tăng <code>this.nodeCount</code> mỗi khi tạo nút mới.
    <ul>
      <li><code>_walk(str)</code>: đi theo từng ký tự qua <code>cur.children.get(ch)</code>, thiếu thì trả <code>null</code> ngay.</li>
      <li><code>insert(word)</code>: nếu <code>this.search(word)</code> đã <code>true</code> thì trả <code>false</code> để không cộng dồn <code>passCount</code> cho từ trùng. Ngược lại tăng <code>passCount</code> ở gốc và mọi nút trên đường đi, tạo nút thiếu (tăng <code>this.nodeCount</code>), bật <code>isEnd = true</code> và trả <code>true</code>.</li>
      <li><code>search(word)</code>, <code>startsWith(prefix)</code> và <code>countPrefix(prefix)</code>: dùng chung <code>_walk()</code>. <code>search</code> bắt buộc <code>node !== null &amp;&amp; node.isEnd</code>; <code>countPrefix</code> trả <code>node ? node.passCount : 0</code> trong O(L).</li>
      <li><code>suggest(prefix, k = 3)</code>: đi tới nút tiền tố rồi chạy DFS pre-order với khoá đã sắp xếp <code>[...node.children.keys()].sort()</code> để đảm bảo thứ tự chữ cái (vì <code>Map</code> của JavaScript duyệt theo thứ tự chèn, KHÔNG theo chữ cái!). Dừng DFS ngay lập tức khi <code>res.length &gt;= k</code>.</li>
      <li><code>searchWildcard(pattern)</code> (LC 211): DFS đệ quy theo <code>(node, idx)</code>; ký tự thường đi đúng một nhánh, gặp <code>'.'</code> thử mọi con và trả <code>true</code> ngay khi một nhánh khớp; tới cuối mẫu trả <code>node.isEnd</code>.</li>
    </ul>
  </li>
  <li><code>nodesAtDistanceK(root, targetVal, k)</code> (LC 863): lượt 1 dựng <code>Map</code> lưu cha bằng ngăn xếp tự quản đồng thời tìm <code>targetNode</code>. Lượt 2 chạy BFS chốt cỡ tầng đúng <code>k</code> vòng từ <code>targetNode</code> có tập <code>seen</code> (bắt buộc vì <code>con -&gt; cha -&gt; con</code> tạo chu trình!), mở rộng tới <code>[left, right, parent.get(cur)]</code>. Trả mảng giá trị còn lại trong biên đã sắp tăng dần theo số <code>(a, b) =&gt; a - b</code>.</li>
</ul>
<p>Chạy test Nhiệm vụ 4:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4&#92;." lab5.test.mjs</code></pre>
<div class="out">✔ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.731208ms)
✔ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.572458ms)
✔ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.24025ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.516</div>
<p><strong>Đạt khi:</strong> <code>T4.1</code>, <code>T4.2</code> và <code>T4.3</code> cùng xanh (<code>pass 3</code>, <code>fail 0</code>), hỗ trợ từ tiếng Việt/gạch ngang, gợi ý đúng thứ tự chữ cái dù chèn lộn xộn, khớp ký tự đại diện và đi lên-xuống đúng <code>k</code> cạnh.</p>

<h4>Nhiệm vụ 5 — Xử lý sự cố: Chẩn đoán &amp; vá 4 lỗi Chương 5 thật (<code>incident-buggy.mjs</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm và review PR, kỹ năng ăn tiền nhất là nhìn vào một đoạn mã "trông có vẻ đúng" và chỉ trúng nguyên nhân gốc trong vài phút. Đầu tiên hãy chạy bộ test sự cố KHI CHƯA SỬA GÌ để tận mắt thấy cả 4 triệu chứng hỏng:</p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<div class="out">✖ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (2.980167ms)
✖ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.285708ms)
✖ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.120125ms)
✖ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.167125ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.016166
…
  actual: [ [ 10, 20, 30 ], [ 40, 50 ], [ 60 ] ],
  expected: [ [ 10 ], [ 20, 30 ], [ 40, 50, 60 ] ],
…
  45 !== 5
…
  true !== false</div>
<p>Giờ mở <code>incident-buggy.mjs</code>, tự chẩn đoán từng lỗi dựa trên các triệu chứng hỏng bên dưới (đối chiếu với tư duy Bài 5.1–5.4), vá cả 4 hàm/lớp rồi ghi 1–2 câu nguyên nhân gốc cho mỗi sự cố vào <code>NOTES.md</code> (bí quá 5 phút hãy mở dần từng tầng Gợi ý 1–3):</p>
<ul>
  <li><strong>Sự cố 5A (<code>levelOrderBuggy</code> — Bài 5.1):</strong> Test <code>Incident 5A</code> đỏ trên <code>[10, 20, 30, 40, 50, null, 60]</code> với <code>actual: [[10, 20, 30], [40, 50], [60]]</code> trong khi <code>expected: [[10], [20, 30], [40, 50, 60]]</code> — các nút tầng sau bị tràn ngược vào tầng trước. Hãy lần theo vòng lặp hàng đợi từng bước, tìm xem vì sao ranh giới tầng bị vỡ (và kiểm luôn bẫy độ phức tạp thời gian), vá <code>levelOrderBuggy</code> rồi ghi nguyên nhân gốc vào <code>NOTES.md</code>.</li>
  <li><strong>Sự cố 5B (<code>maxPathSumBuggy</code> — Bài 5.2):</strong> Test <code>Incident 5B</code> chạy ba lượt liên tiếp: <code>[15, 10, 20]</code> xanh (<code>45</code>), rồi lượt hai trên <code>[2, 3]</code> đỏ với <code>actual: 45</code> trong khi <code>expected: 5</code>. Khi sửa xong lỗi đầu, lượt ba trên cây toàn số âm <code>[-8, -4, -9]</code> vẫn phải trả đúng <code>-4</code> (không được trả <code>0</code>). Tìm đủ cả hai lỗi trong <code>maxPathSumBuggy</code>, vá và ghi cả hai nguyên nhân gốc vào <code>NOTES.md</code>.</li>
  <li><strong>Sự cố 5C (<code>isValidBSTBuggy</code> — Bài 5.3):</strong> Test <code>Incident 5C</code> đỏ trên <code>[10, 6, 14, null, null, 8, 18]</code> với <code>actual: true</code> trong khi <code>expected: false</code> (đồng thời cũng phải trả <code>false</code> với cây có khoá trùng <code>[7, 7, 7]</code> mà vẫn giữ <code>true</code> cho BST hợp lệ). Kiểm xem <code>isValidBSTBuggy</code> hiện đang so cái gì tại mỗi nút, chỉ ra bất biến bị thiếu, vá lại và ghi nguyên nhân gốc vào <code>NOTES.md</code>.</li>
  <li><strong>Sự cố 5D (<code>SearchTrieBuggy</code> — Bài 5.4):</strong> Test <code>Incident 5D</code> chèn <code>['labroom', 'labflow', 'laser', 'lamp']</code>, rồi đỏ ngay ở <code>trie.search('lab')</code> với <code>actual: true</code> trong khi <code>expected: false</code> (tương tự với <code>'las'</code>), và còn yêu cầu <code>trie.suggest('la', 3)</code> trả <code>['labflow', 'labroom', 'lamp']</code> đúng thứ tự chữ cái. Lần theo cả <code>search()</code> lẫn <code>suggest()</code>, tìm hai nguyên nhân gốc, vá xong và ghi vào <code>NOTES.md</code>.</li>
</ul>
<p>Chạy lại <code>node --test --test-reporter=spec incident.test.mjs</code> sau khi vá:</p>
<div class="out">✔ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (0.757083ms)
✔ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.503209ms)
✔ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.143666ms)
✔ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.239208ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.709459</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code> và bạn đã ghi đủ 4 nguyên nhân gốc vào <code>NOTES.md</code>.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca) &amp; 4 phép đo hiệu năng thật (<code>bench.mjs</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Vượt qua unit test mới chỉ chứng minh code đúng trên vài ví dụ bạn tự nghĩ ra. Kiểm thử đối chiếu (differential testing) đem lời giải tối ưu Chương 5 đọ trực diện với các trọng tài vét cạn đơn giản trên 200 đầu vào ngẫu nhiên có seed — còn 4 phép đo cho bạn con số thật để nói tự tin trước người phỏng vấn.</p>
<p><strong>Việc cần sửa trong <code>bench.mjs</code>:</strong></p>
<ol>
  <li>Tự viết <code>bruteTreeDiameter(root, counter)</code> (bản vét cạn O(n^2) ở Bài 5.2: gọi <code>naiveHeight(root.left, counter)</code> và <code>naiveHeight(root.right, counter)</code> ở từng nút, rồi lấy lớn nhất giữa <code>leftH + rightH</code> và hai lời gọi đệ quy sang trái/phải).</li>
  <li>Thêm ít nhất 1 ca biên của riêng bạn vào mảng <code>CUSTOM_EDGE_CASES</code> (ví dụ cây một nút hoặc sợi dây lệch phải).</li>
</ol>
<p>Chạy toàn bộ bộ test và kịch bản đo:</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab5.test.mjs incident.test.mjs
node bench.mjs</code></pre>
<p>Output mong đợi của toàn bộ 16 unit test (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây trên máy bạn sẽ khác):</p>
<div class="out">✔ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (0.842875ms)
✔ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.90375ms)
✔ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.136292ms)
✔ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.235958ms)
✔ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (1.858917ms)
✔ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (7.534125ms)
✔ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.264583ms)
✔ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (0.29425ms)
✔ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.16ms)
✔ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.209417ms)
✔ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.085584ms)
✔ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.096125ms)
✔ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.176916ms)
✔ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.212833ms)
✔ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.474084ms)
✔ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.667292ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.132917</div>
<p>Output mong đợi của 200 ca đối chiếu và 4 phép đo (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây và độ sâu tràn ngăn xếp V8 sẽ lệch đôi chút tuỳ máy/phiên bản Node; số lượt thăm, chiều cao, số bước và <code>totalMatches</code> là cố định):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Recursive Stack Limit vs Iterative BFS Height (Lesson 5.2) ---
skewed chain n=200000 | recursive crashed at depth=7750 (RangeError: Maximum call stack size exceeded)
skewed chain n=200000 | iterative BFS height=200000 in 2.63 ms

--- Benchmark 2: BST Insert Sorted vs Shuffled vs Balanced Rebuild (Lesson 5.3) ---
n= 5000 | sorted: h=5000 steps=12497501 (29.69 ms) | shuffled: h=30 steps=71674 (0.59 ms) | balanced(LC108): h=13 (0.44 ms)
n=15000 | sorted: h=15000 steps=112492501 (278.29 ms) | shuffled: h=32 steps=255048 (2.52 ms) | balanced(LC108): h=14 (0.49 ms)

--- Benchmark 3: Diameter Naive O(n^2) vs Single-Pass Post-Order O(n) (Lesson 5.2) ---
skewed n= 500 | diameter=499 | naive visits=124750 (2.91 ms) | post-order visits=500 (0.01 ms)
skewed n=2000 | diameter=1999 | naive visits=1999000 (27.22 ms) | post-order visits=2000 (0.03 ms)

--- Benchmark 4: 1,000 Prefix Count Queries — Scan vs LabTrie vs Sorted+BSearch (Lesson 5.4) ---
n=10000 (trieNodes=36091, totalMatches=111820) | scan=49.86 ms | trie=0.20 ms | sorted+bsearch=0.79 ms
n=50000 (trieNodes=136719, totalMatches=585444) | scan=259.76 ms | trie=0.11 ms | sorted+bsearch=0.67 ms</div>
<p><em>Lưu ý về dòng <code>CUSTOM-EDGE</code>:</em> máy bạn sẽ in <code>CUSTOM-EDGE: N/N PASS</code> với <code>N &gt;= 2</code> (1 ca có sẵn cộng số ca biên bạn tự thêm — nếu bạn thêm 1 ca thì in <code>2/2 PASS</code> là hoàn toàn đúng; bản giải mẫu ở trên thêm 2 ca nên in <code>3/3 PASS</code>).</p>
<p><strong>Đọc các con số như một kỹ sư:</strong></p>
<ul>
  <li><strong>Benchmark 1 (Bài 5.2):</strong> Hàm tính chiều cao đệ quy sập bằng <code>RangeError: Maximum call stack size exceeded</code> ở độ sâu <code>7750</code> — còn thấp hơn cả ràng buộc sợi dây 10.000 nút quen thuộc của LeetCode! Trong khi đó BFS bản lặp đi trọn <code>200000</code> tầng chỉ trong <code>2.63 ms</code> vì hàng đợi nằm trên heap.</li>
  <li><strong>Benchmark 2 (Bài 5.3):</strong> Tăng số khoá đã sắp gấp 3 lần (<code>5.000 -&gt; 15.000</code>) làm chiều cao tăng 3 lần (<code>5000 -&gt; 15000</code>) và số bước tăng đúng <strong>9,00 lần</strong> (<code>12.497.501 -&gt; 112.492.501</code>, chuẩn O(n^2)), thời gian vọt từ <code>29.69 ms</code> lên <code>278.29 ms</code>. Khoá xáo trộn giữ chiều cao ở <code>32</code> (<code>2.52 ms</code>), còn <code>buildBalancedBST</code> đạt chiều cao tối ưu <code>14</code> trong <code>0.49 ms</code>.</li>
  <li><strong>Benchmark 3 (Bài 5.2):</strong> Trên sợi dây 2.000 nút, đường kính vét cạn O(n^2) thăm tới <code>1.999.000</code> lượt (<code>27.22 ms</code>), còn post-order một lượt thăm đúng <code>2.000</code> lượt (<code>0.03 ms</code> — nhanh hơn ~900 lần).</li>
  <li><strong>Benchmark 4 (Bài 5.4):</strong> Với 1.000 truy vấn đếm tiền tố, quét mảng tăng 5,2 lần từ <code>49.86 ms</code> (n=10.000) lên <code>259.76 ms</code> (n=50.000). <code>LabTrie</code> đứng yên ở <code>0.11–0.20 ms</code> (không phụ thuộc <code>n</code>, sau khi JIT nóng máy còn nhanh hơn!), còn mảng đã sắp + hai lần tìm nhị phân (từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Bài 4.1</a>) chỉ mất <code>0.67–0.79 ms</code> mà tốn <strong>0</strong> nút trie phụ (so với <code>136.719</code> nút của Trie!).</li>
</ul>
<p><strong>Đạt khi:</strong> toàn bộ 16 unit test xanh, in <code>DIFF-TEST: 200/200 PASS</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>; output mẫu ở trên in <code>3/3 PASS</code> vì bản giải mẫu thêm 2 ca), đủ 4 khối benchmark và bạn đã ghi nhận xét vào <code>NOTES.md</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dựng mảng cây LeetCode bằng chỉ số <code>2*i + 1</code> và <code>2*i + 2</code>.</strong> Công thức đó thuộc về heap nhị phân (Chương 6), nơi mọi tầng đều đầy kín. Ở định dạng mảng thưa của LeetCode, nút <code>null</code> không sinh ra chỗ giữ cho con: trong <code>[1, null, 2, 3]</code>, giá trị <code>3</code> là con trái của <code>2</code> chứ không phải ô chỉ số 3 của cây đầy đủ. Luôn dựng bằng hàng đợi.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc <code>queue.length</code> trực tiếp trong vòng lặp tầng BFS hoặc dùng <code>Array.shift()</code>.</strong> Vừa sửa hàng đợi vừa kiểm <code>k &lt; queue.length</code> làm tầng sau lọt vào tầng hiện tại, còn <code>shift()</code> đẩy BFS 100.000 nút từ O(n) lên O(n^2) trong JavaScript. Luôn chốt <code>const size = queue.length - head</code> trước vòng trong và tăng <code>head++</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trả đáp án chung cho cha, rò biến cấp tệp hoặc khởi tạo tổng đường đi lớn nhất bằng <code>0</code>.</strong> Ở Diameter và Max Path Sum, đường đi không được rẽ nhánh tại cha, nên hàm phụ PHẢI trả về một nhánh đi xuống đơn và chỉ cập nhật biến <code>best</code> <em>cục bộ trong hàm</em> (khởi tạo <code>-Infinity</code> khi nút có thể mang số âm). Lưu ý thêm với Java: đừng dùng <code>Integer.MIN_VALUE</code>/<code>MAX_VALUE</code> làm cận BST vì nút thật có thể mang đúng <code>2147483647</code> — hãy dùng <code>Integer</code> cho phép <code>null</code>.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> <code>collectPathSums</code> trả cả đường dừng ở nút giữa hoặc trả toàn mảng rỗng <code>[]</code>. <strong>Nguyên nhân:</strong> quên kiểm lá <code>!node.left &amp;&amp; !node.right</code>, hoặc đẩy trực tiếp <code>path</code> thay vì chép <code>[...path]</code> trước khi quay lui rút phần tử ra. <strong>Cách sửa:</strong> kiểm cả hai con bằng <code>null</code> và lưu <code>[...path]</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>deleteBSTNode</code> xoá nút con hoặc gốc nhưng cây không đổi. <strong>Nguyên nhân:</strong> gọi <code>deleteBSTNode(root.left, key)</code> mà quên gán lại <code>root.left = ...</code>. <strong>Cách sửa:</strong> luôn gán lại gốc cây con do lời gọi đệ quy trả về.</li>
  <li><strong>Triệu chứng:</strong> <code>LabTrie.suggest</code> trả gợi ý sai thứ tự chữ cái hoặc duyệt cả cây con rồi mới cắt lấy <code>k</code>. <strong>Nguyên nhân:</strong> <code>Map</code> trong JavaScript duyệt theo thứ tự chèn, và thiếu chốt dừng sớm khi <code>res.length === k</code>. <strong>Cách sửa:</strong> sắp <code>[...node.children.keys()].sort()</code> và chặn cả trước lẫn trong vòng lặp con.</li>
  <li><strong>Triệu chứng:</strong> <code>nodesAtDistanceK</code> treo vòng lặp vô tận. <strong>Nguyên nhân:</strong> thiếu tập <code>seen</code> sau khi gắn liên kết cha, chạy qua lại mãi giữa <code>con -&gt; cha -&gt; con</code>. <strong>Cách sửa:</strong> đánh dấu vào <code>seen</code> ngay lúc đẩy vào hàng đợi.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước khi mở. Bí quá 5 phút mới mở từng tầng gợi ý một.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ và bất biến cốt lõi (Nhiệm vụ 1–5)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> In-order bản lặp gồm hai vòng lồng: vòng ngoài <code>while (cur !== null || stack.length &gt; 0)</code>, vòng trong <code>while (cur !== null)</code> trượt hết sang trái. Post-order bản lặp chỉ cần chạy pre-order soi gương (đẩy trái trước phải) rồi đảo mảng kết quả một lần ở cuối.</li>
  <li><strong>Nhiệm vụ 2:</strong> Nói rõ một câu trước mỗi hàm: Diameter trả <em>chiều cao</em>; Balanced trả <em>chiều cao hoặc -1</em>; Max Path Sum trả <em>lợi ích tốt nhất đi xuống một phía</em>; LCA tổng quát trả <em>nút đã tìm thấy hoặc điểm tách bên dưới</em>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Mọi nút BST thừa hưởng khoảng mở <code>(lo, hi)</code> co dần từ MỌI tổ tiên. Khi xoá nút hai con ở <code>deleteBSTNode</code>, phần tử kế tiếp in-order là nút trái nhất của <code>root.right</code> — nó chắc chắn không có con trái nên gọi xoá nó sẽ rơi vào trường hợp dễ.</li>
  <li><strong>Nhiệm vụ 4:</strong> Dùng chung một hàm riêng <code>_walk(str)</code> cho <code>search</code>, <code>startsWith</code>, <code>countPrefix</code> và <code>suggest</code>. Ở <code>nodesAtDistanceK</code>, khi mỗi nút đã có con trỏ <code>parent</code>, nó có tối đa ba hàng xóm: <code>left</code>, <code>right</code> và <code>parent</code>.</li>
  <li><strong>Nhiệm vụ 5 (hướng khoanh vùng — chưa nêu cách vá):</strong> 5A — theo dõi cận trên của vòng lặp trong đổi thế nào khi hàng đợi bị lấy ra và thêm vào giữa chừng; 5B — kiểm xem biến lưu tổng lớn nhất đang khai báo ở phạm vi nào qua nhiều lần gọi và điều gì xảy ra khi mọi nút đều mang số âm; 5C — tự hỏi khoảng giá trị hợp lệ của một nút chỉ phụ thuộc cha trực tiếp hay mọi tổ tiên phía trên (và khoá trùng có hợp lệ không); 5D — phân biệt "đường tiền tố có tồn tại" với "một từ trọn vẹn kết thúc tại đây", và nhớ lại thứ tự duyệt khoá của <code>Map</code> trong JavaScript.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Cấu trúc mã then chốt và bẫy biên (Nhiệm vụ 1–5)</summary>
<ul>
  <li><strong><code>buildFromPreIn</code>:</strong> Đừng dùng <code>slice()</code> hay <code>inorder.indexOf()</code> trong đệ quy (sẽ biến O(n) thành O(n^2)). Dựng trước một <code>Map</code> ánh xạ <code>val -&gt; index</code>, tăng dần một biến <code>preIdx</code> duy nhất, và LUÔN dựng <code>node.left</code> trước <code>node.right</code> vì pre-order liệt kê trọn cây con trái trước.</li>
  <li><strong><code>LabTrie.insert</code>:</strong> Kiểm <code>if (this.search(word)) return false;</code> ngay đầu để chèn lại từ đã có không làm tăng gấp đôi <code>passCount</code>.</li>
  <li><strong>Sự cố Nhiệm vụ 5 (nguyên nhân gốc &amp; hướng vá):</strong> 5A — vòng lặp đọc lại <code>queue.length</code> động trong lúc mảng bị sửa, nên chốt số phần tử của tầng trước vòng trong và thay <code>shift()</code> bằng chỉ số <code>head</code>; 5B — biến cấp tệp rò trạng thái giữa các lần gọi và khởi tạo <code>0</code> nuốt mất cây toàn âm, nên đưa biến vào trong hàm với giá trị canh gác nhỏ nhất có thể; 5C — so cha-con bỏ sót cận tổ tiên và khoá trùng, nên chuyển sang hàm đệ quy mang khoảng tổ tiên <code>(lo, hi)</code> với bất đẳng thức chặt; 5D — <code>search()</code> phải kiểm thêm cờ kết thúc từ và <code>suggest()</code> phải sắp các ký tự con theo bảng chữ cái trước khi đệ quy.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung gần lời giải cho những hàm dễ vướng nhất (Nhiệm vụ 2–6)</summary>
<ul>
  <li><strong><code>isHeightBalanced</code>:</strong> <code>const l = check(node.left); if (l === -1) return -1; const r = check(node.right); if (r === -1) return -1; if (Math.abs(l - r) &gt; 1) return -1; return 1 + Math.max(l, r);</code></li>
  <li><strong><code>deleteBSTNode</code> (nhánh 2 con):</strong> <code>let succ = root.right; while (succ.left !== null) succ = succ.left; root.val = succ.val; root.right = deleteBSTNode(root.right, succ.val);</code></li>
  <li><strong><code>nodesAtDistanceK</code>:</strong> Sau khi chạy đúng <code>k</code> vòng BFS chốt cỡ tầng, mọi nút còn lại trong <code>queue[head .. queue.length - 1]</code> chính là các nút cách đúng <code>k</code> cạnh — chỉ cần rút ra mảng và sắp tăng dần theo số.</li>
  <li><strong>Bản vá cụ thể cho Nhiệm vụ 5:</strong> 5A — chốt <code>const size = queue.length - head;</code> trước vòng trong và lấy nút bằng <code>const node = queue[head++];</code>; 5B — xoá biến cấp tệp và khai báo <code>let best = -Infinity;</code> bên trong <code>maxPathSumBuggy</code>; 5C — thay bằng <code>ok(node, lo, hi)</code> trả <code>false</code> khi <code>(lo !== null &amp;&amp; node.val &lt;= lo) || (hi !== null &amp;&amp; node.val &gt;= hi)</code>; 5D — trong <code>search(word)</code> trả <code>node !== null &amp;&amp; node.isEnd</code>, và trong <code>suggest()</code> duyệt <code>[...node.children.keys()].sort()</code>.</li>
  <li><strong><code>bruteTreeDiameter</code> trong <code>bench.mjs</code>:</strong> Gọi <code>naiveHeight(root.left, counter)</code> và <code>naiveHeight(root.right, counter)</code>, rồi trả về <code>Math.max(leftH + rightH, bruteTreeDiameter(root.left, counter), bruteTreeDiameter(root.right, counter))</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — <code>buildTree</code>, DFS bản lặp (chịu được 25k nút), phân tích BFS &amp; <code>buildFromPreIn</code> O(n)</td><td>1.5</td><td><code>--test-name-pattern="^T1&#92;."</code> xanh 3/3, không đệ quy trong <code>iterativeTraversals</code> và không dùng <code>Array.shift()</code></td></tr>
<tr><td>Nhiệm vụ 2 — Đệ quy trên cây (<code>treeDiameter</code>, <code>isHeightBalanced</code>, <code>maxPathSum</code>, <code>collectPathSums</code>, <code>lowestCommonAncestorBT</code>, codec)</td><td>2</td><td><code>--test-name-pattern="^T2&#92;."</code> xanh 3/3; dùng canh gác <code>-1</code> (O(n)); xử lý đúng <code>-Infinity</code> và điều kiện lá</td></tr>
<tr><td>Nhiệm vụ 3 — Bộ BST (<code>isValidBST</code>, <code>kthSmallestBST</code> dừng sớm, <code>lcaBST</code> O(h), xoá 3 trường hợp, <code>buildBalancedBST</code>)</td><td>2</td><td><code>--test-name-pattern="^T3&#92;."</code> xanh 3/3; dùng cận mở <code>null</code> và in-order lặp dừng sớm</td></tr>
<tr><td>Nhiệm vụ 4 — <code>LabTrie</code> (<code>Map</code>, <code>passCount</code>, <code>suggest</code> sắp chữ cái dừng sớm, ký tự đại diện) &amp; <code>nodesAtDistanceK</code></td><td>1.5</td><td><code>--test-name-pattern="^T4&#92;."</code> xanh 3/3; chạy được từ có dấu và BFS có tập <code>seen</code></td></tr>
<tr><td>Nhiệm vụ 5 — Chẩn đoán và vá đủ 4 sự cố trong <code>incident-buggy.mjs</code> + ghi chú nguyên nhân gốc</td><td>1.5</td><td><code>incident.test.mjs</code> xanh 4/4 VÀ <code>NOTES.md</code> giải thích rõ cả 4 lỗi (5A–5D)</td></tr>
<tr><td>Nhiệm vụ 6 — Viết <code>bruteTreeDiameter</code>, thêm &gt;= 1 ca biên, vượt 200 ca đối chiếu &amp; phân tích 4 benchmark</td><td>1.5</td><td><code>node bench.mjs</code> in <code>200/200 PASS</code>, <code>CUSTOM-EDGE</code> (&gt;= 2 ca), đủ 4 benchmark và nhận xét trong <code>NOTES.md</code></td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đủ 16 test xanh, 200 ca đối chiếu đạt và hoàn chỉnh <code>NOTES.md</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu lời giải của bạn với bản chuẩn bên dưới. Chú ý kỹ phần <strong>vì sao</strong> cho từng quyết định thiết kế — đó chính là câu hỏi nối tiếp người phỏng vấn hay đào sâu.</p>
<p><strong>1. Mã đầy đủ <code>lab5.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Complete reference solution for Tasks 1-4 (Chapter 5: Trees, BST &amp; Trie)

export class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// --- Task 1: Tree Build, Iterative DFS &amp; Level-Order BFS (Lessons 5.1 &amp; 5.5) ---

export function buildTree(values) {
  if (!values || values.length === 0 || values[0] === null || values[0] === undefined) {
    return null;
  }
  const root = new TreeNode(values[0]);
  const queue = [root];
  let head = 0;
  let i = 1;
  while (head &lt; queue.length &amp;&amp; i &lt; values.length) {
    const cur = queue[head++];
    if (i &lt; values.length &amp;&amp; values[i] !== null &amp;&amp; values[i] !== undefined) {
      cur.left = new TreeNode(values[i]);
      queue.push(cur.left);
    }
    i++;
    if (i &lt; values.length &amp;&amp; values[i] !== null &amp;&amp; values[i] !== undefined) {
      cur.right = new TreeNode(values[i]);
      queue.push(cur.right);
    }
    i++;
  }
  return root;
}

export function iterativeTraversals(root) {
  const preorder = [];
  if (root !== null) {
    const stack = [root];
    while (stack.length &gt; 0) {
      const node = stack.pop();
      preorder.push(node.val);
      if (node.right !== null) stack.push(node.right);
      if (node.left !== null) stack.push(node.left);
    }
  }

  const inorder = [];
  {
    const stack = [];
    let cur = root;
    while (cur !== null || stack.length &gt; 0) {
      while (cur !== null) {
        stack.push(cur);
        cur = cur.left;
      }
      cur = stack.pop();
      inorder.push(cur.val);
      cur = cur.right;
    }
  }

  const postorder = [];
  if (root !== null) {
    const stack = [root];
    while (stack.length &gt; 0) {
      const node = stack.pop();
      postorder.push(node.val);
      if (node.left !== null) stack.push(node.left);
      if (node.right !== null) stack.push(node.right);
    }
    postorder.reverse();
  }

  return { preorder, inorder, postorder };
}

export function levelOrderAnalytics(root) {
  if (root === null) {
    return { levels: [], rightView: [], zigzag: [] };
  }
  const levels = [];
  const rightView = [];
  const zigzag = [];
  const queue = [root];
  let head = 0;
  let leftToRight = true;

  while (head &lt; queue.length) {
    const size = queue.length - head;
    const row = new Array(size);
    const zigRow = new Array(size);
    for (let k = 0; k &lt; size; k++) {
      const node = queue[head++];
      row[k] = node.val;
      zigRow[leftToRight ? k : size - 1 - k] = node.val;
      if (k === size - 1) rightView.push(node.val);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    levels.push(row);
    zigzag.push(zigRow);
    leftToRight = !leftToRight;
  }

  return { levels, rightView, zigzag };
}

export function buildFromPreIn(preorder, inorder) {
  if (!preorder || preorder.length === 0) return null;
  const inPos = new Map();
  for (let i = 0; i &lt; inorder.length; i++) {
    inPos.set(inorder[i], i);
  }
  let preIdx = 0;
  function make(lo, hi) {
    if (lo &gt; hi) return null;
    const val = preorder[preIdx++];
    const mid = inPos.get(val);
    const node = new TreeNode(val);
    node.left = make(lo, mid - 1);
    node.right = make(mid + 1, hi);
    return node;
  }
  return make(0, inorder.length - 1);
}

// --- Task 2: Tree Recursion — Bottom-Up, Top-Down, LCA &amp; Codec (Lessons 5.2 &amp; 5.5) ---

export function treeDiameter(root) {
  let best = 0;
  function height(node) {
    if (node === null) return 0;
    const l = height(node.left);
    const r = height(node.right);
    if (l + r &gt; best) best = l + r;
    return 1 + Math.max(l, r);
  }
  height(root);
  return best;
}

export function isHeightBalanced(root) {
  function check(node) {
    if (node === null) return 0;
    const l = check(node.left);
    if (l === -1) return -1;
    const r = check(node.right);
    if (r === -1) return -1;
    if (Math.abs(l - r) &gt; 1) return -1;
    return 1 + Math.max(l, r);
  }
  return check(root) !== -1;
}

export function maxPathSum(root) {
  if (root === null) return 0;
  let best = -Infinity;
  function gain(node) {
    if (node === null) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    if (node.val + l + r &gt; best) best = node.val + l + r;
    return node.val + Math.max(l, r);
  }
  gain(root);
  return best;
}

export function collectPathSums(root, targetSum) {
  const res = [];
  const path = [];
  function dfs(node, rem) {
    if (node === null) return;
    path.push(node.val);
    if (node.left === null &amp;&amp; node.right === null &amp;&amp; rem === node.val) {
      res.push([...path]);
    } else {
      dfs(node.left, rem - node.val);
      dfs(node.right, rem - node.val);
    }
    path.pop();
  }
  dfs(root, targetSum);
  return res;
}

export function lowestCommonAncestorBT(root, pVal, qVal) {
  if (root === null || root.val === pVal || root.val === qVal) return root;
  const left = lowestCommonAncestorBT(root.left, pVal, qVal);
  const right = lowestCommonAncestorBT(root.right, pVal, qVal);
  if (left !== null &amp;&amp; right !== null) return root;
  return left !== null ? left : right;
}

export function serializeTree(root) {
  const out = [];
  function dfs(node) {
    if (node === null) {
      out.push('#');
      return;
    }
    out.push(String(node.val));
    dfs(node.left);
    dfs(node.right);
  }
  dfs(root);
  return out.join(',');
}

export function deserializeTree(data) {
  if (!data) return null;
  const tokens = data.split(',');
  let idx = 0;
  function build() {
    if (idx &gt;= tokens.length) return null;
    const tok = tokens[idx++];
    if (tok === '#') return null;
    const node = new TreeNode(Number(tok));
    node.left = build();
    node.right = build();
    return node;
  }
  return build();
}

// --- Task 3: Binary Search Trees — Validate, Kth, LCA, Delete &amp; Balance (Lesson 5.3) ---

export function isValidBST(root) {
  function ok(node, lo, hi) {
    if (node === null) return true;
    if (lo !== null &amp;&amp; node.val &lt;= lo) return false;
    if (hi !== null &amp;&amp; node.val &gt;= hi) return false;
    return ok(node.left, lo, node.val) &amp;&amp; ok(node.right, node.val, hi);
  }
  return ok(root, null, null);
}

export function kthSmallestBST(root, k) {
  if (k &lt;= 0) return null;
  const stack = [];
  let cur = root;
  let rem = k;
  while (cur !== null || stack.length &gt; 0) {
    while (cur !== null) {
      stack.push(cur);
      cur = cur.left;
    }
    cur = stack.pop();
    rem--;
    if (rem === 0) return cur.val;
    cur = cur.right;
  }
  return null;
}

export function lcaBST(root, pVal, qVal) {
  let cur = root;
  while (cur !== null) {
    if (pVal &lt; cur.val &amp;&amp; qVal &lt; cur.val) {
      cur = cur.left;
    } else if (pVal &gt; cur.val &amp;&amp; qVal &gt; cur.val) {
      cur = cur.right;
    } else {
      return cur;
    }
  }
  return null;
}

export function deleteBSTNode(root, key) {
  if (root === null) return null;
  if (key &lt; root.val) {
    root.left = deleteBSTNode(root.left, key);
  } else if (key &gt; root.val) {
    root.right = deleteBSTNode(root.right, key);
  } else {
    if (root.left === null) return root.right;
    if (root.right === null) return root.left;
    let succ = root.right;
    while (succ.left !== null) succ = succ.left;
    root.val = succ.val;
    root.right = deleteBSTNode(root.right, succ.val);
  }
  return root;
}

export function buildBalancedBST(sortedArr) {
  function make(lo, hi) {
    if (lo &gt; hi) return null;
    const mid = lo + Math.floor((hi - lo) / 2);
    return new TreeNode(sortedArr[mid], make(lo, mid - 1), make(mid + 1, hi));
  }
  return make(0, sortedArr.length - 1);
}

// --- Task 4: LabFlow Trie, Autocomplete, Wildcards &amp; Distance-K Bridge (Lessons 5.4 &amp; 5.5) ---

export class LabTrie {
  constructor() {
    this.root = { children: new Map(), isEnd: false, passCount: 0 };
    this.nodeCount = 1;
  }

  _walk(str) {
    let cur = this.root;
    for (const ch of str) {
      const next = cur.children.get(ch);
      if (!next) return null;
      cur = next;
    }
    return cur;
  }

  insert(word) {
    if (this.search(word)) return false;
    let cur = this.root;
    cur.passCount++;
    for (const ch of word) {
      let next = cur.children.get(ch);
      if (!next) {
        next = { children: new Map(), isEnd: false, passCount: 0 };
        cur.children.set(ch, next);
        this.nodeCount++;
      }
      cur = next;
      cur.passCount++;
    }
    cur.isEnd = true;
    return true;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null &amp;&amp; node.isEnd;
  }

  startsWith(prefix) {
    return this._walk(prefix) !== null;
  }

  countPrefix(prefix) {
    const node = this._walk(prefix);
    return node === null ? 0 : node.passCount;
  }

  suggest(prefix, k = 3) {
    if (k &lt;= 0) return [];
    const start = this._walk(prefix);
    if (start === null) return [];
    const res = [];
    const chars = [...prefix];
    function dfs(node) {
      if (res.length &gt;= k) return;
      if (node.isEnd) {
        res.push(chars.join(''));
        if (res.length &gt;= k) return;
      }
      const keys = [...node.children.keys()].sort();
      for (const ch of keys) {
        chars.push(ch);
        dfs(node.children.get(ch));
        chars.pop();
        if (res.length &gt;= k) return;
      }
    }
    dfs(start);
    return res;
  }

  searchWildcard(pattern) {
    function dfs(node, idx) {
      if (idx === pattern.length) return node.isEnd;
      const ch = pattern[idx];
      if (ch === '.') {
        for (const child of node.children.values()) {
          if (dfs(child, idx + 1)) return true;
        }
        return false;
      }
      const next = node.children.get(ch);
      return next ? dfs(next, idx + 1) : false;
    }
    return dfs(this.root, 0);
  }
}

export function nodesAtDistanceK(root, targetVal, k) {
  if (root === null) return [];
  const parent = new Map();
  let targetNode = null;
  const stack = [root];
  while (stack.length &gt; 0) {
    const node = stack.pop();
    if (node.val === targetVal) targetNode = node;
    if (node.left !== null) {
      parent.set(node.left, node);
      stack.push(node.left);
    }
    if (node.right !== null) {
      parent.set(node.right, node);
      stack.push(node.right);
    }
  }
  if (targetNode === null) return [];
  if (k === 0) return [targetNode.val];

  const seen = new Set([targetNode]);
  const queue = [targetNode];
  let head = 0;
  let dist = 0;

  while (head &lt; queue.length &amp;&amp; dist &lt; k) {
    const size = queue.length - head;
    for (let i = 0; i &lt; size; i++) {
      const cur = queue[head++];
      for (const nei of [cur.left, cur.right, parent.get(cur) ?? null]) {
        if (nei !== null &amp;&amp; !seen.has(nei)) {
          seen.add(nei);
          queue.push(nei);
        }
      }
    }
    dist++;
  }

  const out = [];
  while (head &lt; queue.length) {
    out.push(queue[head++].val);
  }
  return out.sort((a, b) =&gt; a - b);
}</code></pre>
<p><strong>2. Bản đã vá <code>incident-buggy.mjs</code>:</strong></p>
<pre><code class="language-javascript">// LabFlow — Patched reference solution for the 4 Chapter 5 incidents (Task 5)

// Fix 5A (Lesson 5.1): Freeze level size before inner loop and use O(1) head pointer
export function levelOrderBuggy(root) {
  if (root === null) return [];
  const res = [];
  const queue = [root];
  let head = 0;
  while (head &lt; queue.length) {
    const size = queue.length - head;
    const level = new Array(size);
    for (let k = 0; k &lt; size; k++) {
      const node = queue[head++];
      level[k] = node.val;
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}

// Fix 5B (Lesson 5.2): Keep best strictly local to each call and initialize to -Infinity
export function maxPathSumBuggy(root) {
  if (root === null) return 0;
  let best = -Infinity;
  function gain(node) {
    if (node === null) return 0;
    const l = Math.max(0, gain(node.left));
    const r = Math.max(0, gain(node.right));
    if (node.val + l + r &gt; best) {
      best = node.val + l + r;
    }
    return node.val + Math.max(l, r);
  }
  gain(root);
  return best;
}

// Fix 5C (Lesson 5.3): Pass open interval (lo, hi) inherited from ALL ancestors with strict inequalities
export function isValidBSTBuggy(root) {
  function ok(node, lo, hi) {
    if (node === null) return true;
    if (lo !== null &amp;&amp; node.val &lt;= lo) return false;
    if (hi !== null &amp;&amp; node.val &gt;= hi) return false;
    return ok(node.left, lo, node.val) &amp;&amp; ok(node.right, node.val, hi);
  }
  return ok(root, null, null);
}

// Fix 5D (Lesson 5.4): Require node.isEnd in search() and sort Map keys in suggest()
export class SearchTrieBuggy {
  constructor() {
    this.root = { children: new Map(), isEnd: false };
  }

  insert(word) {
    let cur = this.root;
    for (const ch of word) {
      if (!cur.children.has(ch)) {
        cur.children.set(ch, { children: new Map(), isEnd: false });
      }
      cur = cur.children.get(ch);
    }
    cur.isEnd = true;
  }

  _walk(str) {
    let cur = this.root;
    for (const ch of str) {
      if (!cur.children.has(ch)) return null;
      cur = cur.children.get(ch);
    }
    return cur;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null &amp;&amp; node.isEnd;
  }

  suggest(prefix, k = 3) {
    if (k &lt;= 0) return [];
    const start = this._walk(prefix);
    if (!start) return [];
    const res = [];
    const chars = [...prefix];
    function dfs(node) {
      if (res.length &gt;= k) return;
      if (node.isEnd) {
        res.push(chars.join(''));
        if (res.length &gt;= k) return;
      }
      const keys = [...node.children.keys()].sort();
      for (const ch of keys) {
        chars.push(ch);
        dfs(node.children.get(ch));
        chars.pop();
        if (res.length &gt;= k) return;
      }
    }
    dfs(start);
    return res;
  }
}</code></pre>
<p><strong>3. Phần bổ sung Nhiệm vụ 6 trong <code>bench.mjs</code>:</strong></p>
<pre><code class="language-javascript">// In bench.mjs — Task 6 referee and custom edge cases
function bruteTreeDiameter(root, counter) {
  if (root === null) return 0;
  const leftH = naiveHeight(root.left, counter);
  const rightH = naiveHeight(root.right, counter);
  return Math.max(
    leftH + rightH,
    bruteTreeDiameter(root.left, counter),
    bruteTreeDiameter(root.right, counter)
  );
}

const CUSTOM_EDGE_CASES = [
  { label: 'off-root bend deeper than root', arr: [1, 2, null, 3, 4, 5, null, null, 6, 7, null, null, 8] },
  { label: 'single root node has diameter 0', arr: [99] },
  { label: 'right-skewed 6-node chain', arr: [1, null, 2, null, 3, null, 4, null, 5, null, 6] },
];</code></pre>
<p><strong>Vì sao chọn các quyết định thiết kế này:</strong></p>
<ul>
  <li><strong>Hàng đợi dùng chỉ số <code>head</code> thay cho <code>Array.shift()</code>:</strong> giữ <code>buildTree</code>, <code>levelOrderAnalytics</code> và <code>nodesAtDistanceK</code> đúng O(n) trong JavaScript, tránh dịch cả mảng mỗi lần lấy phần tử đầu.</li>
  <li><strong>Ngăn xếp tự quản cho duyệt DFS:</strong> ngăn xếp lời gọi V8 sập quanh 7.000–10.000 tầng (chính bạn vừa đo được <code>7750</code> ở Benchmark 1), nên ngăn xếp trên heap là bắt buộc khi cây có thể lệch.</li>
  <li><strong>Giá trị canh gác <code>-1</code> và <code>best = -Infinity</code> cục bộ:</strong> hạ phép kiểm cân bằng từ O(n^2) xuống một lượt post-order O(n), chặn rò trạng thái giữa các test và xử lý chính xác cây toàn số âm.</li>
  <li><strong>Cận <code>null</code> trong <code>isValidBST</code>:</strong> đọc rõ hơn hằng vô cực và miễn nhiễm với lỗi đụng giá trị thật ở biên 32-bit <code>int</code> (cái bẫy kinh điển bên Java).</li>
  <li><strong><code>Map</code> con + <code>passCount</code> trong <code>LabTrie</code>:</strong> hỗ trợ tiếng Việt có dấu và ký tự đặc biệt (khác với mảng 26 ô <code>ch - 'a'</code>), đếm tiền tố trong O(L), đồng thời sắp khoá tại từng nút giúp gợi ý theo đúng thứ tự chữ cái và dừng sớm ở <code>k</code>.</li>
</ul>
<p><strong>Output chạy thật toàn bộ 16 unit test:</strong></p>
<div class="out">✔ Incident 5A — levelOrderBuggy freezes queue size per level (no cross-level bleed) (0.842875ms)
✔ Incident 5B — maxPathSumBuggy resets local state and handles all-negative trees (0.90375ms)
✔ Incident 5C — isValidBSTBuggy enforces ancestor interval (lo, hi) and rejects duplicates (0.136292ms)
✔ Incident 5D — SearchTrieBuggy requires isEnd in search() and sorts Map keys in suggest() (0.235958ms)
✔ T1.1 buildTree (queue, not 2i+1) &amp; buildFromPreIn (O(n) Map) (1.858917ms)
✔ T1.2 iterativeTraversals handles empty, standard, and 25,000-node skewed chain (7.534125ms)
✔ T1.3 levelOrderAnalytics computes levels, rightView, and zigzag in one BFS pass (0.264583ms)
✔ T2.1 treeDiameter, isHeightBalanced (-1 sentinel) &amp; maxPathSum (negative trap) (0.29425ms)
✔ T2.2 collectPathSums (strict leaf check + copy) &amp; lowestCommonAncestorBT (0.16ms)
✔ T2.3 serializeTree &amp; deserializeTree round-trip preserves exact structure (0.209417ms)
✔ T3.1 isValidBST enforces grandparent open interval, strict inequality &amp; extreme ints (0.085584ms)
✔ T3.2 kthSmallestBST (iterative early-stop) &amp; lcaBST (O(h) split walk) (0.096125ms)
✔ T3.3 deleteBSTNode (3 cases) &amp; buildBalancedBST (LC 108) (0.176916ms)
✔ T4.1 LabTrie core: insert, search (isEnd), startsWith &amp; countPrefix (0.212833ms)
✔ T4.2 LabTrie suggest (lexicographical early-stop) &amp; searchWildcard (LC 211) (0.474084ms)
✔ T4.3 nodesAtDistanceK converts tree to undirected graph via parent map + BFS (LC 863) (0.667292ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.132917</div>
<p><strong>Output chạy thật 200 ca đối chiếu &amp; 4 phép đo hiệu năng:</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Recursive Stack Limit vs Iterative BFS Height (Lesson 5.2) ---
skewed chain n=200000 | recursive crashed at depth=7750 (RangeError: Maximum call stack size exceeded)
skewed chain n=200000 | iterative BFS height=200000 in 2.63 ms

--- Benchmark 2: BST Insert Sorted vs Shuffled vs Balanced Rebuild (Lesson 5.3) ---
n= 5000 | sorted: h=5000 steps=12497501 (29.69 ms) | shuffled: h=30 steps=71674 (0.59 ms) | balanced(LC108): h=13 (0.44 ms)
n=15000 | sorted: h=15000 steps=112492501 (278.29 ms) | shuffled: h=32 steps=255048 (2.52 ms) | balanced(LC108): h=14 (0.49 ms)

--- Benchmark 3: Diameter Naive O(n^2) vs Single-Pass Post-Order O(n) (Lesson 5.2) ---
skewed n= 500 | diameter=499 | naive visits=124750 (2.91 ms) | post-order visits=500 (0.01 ms)
skewed n=2000 | diameter=1999 | naive visits=1999000 (27.22 ms) | post-order visits=2000 (0.03 ms)

--- Benchmark 4: 1,000 Prefix Count Queries — Scan vs LabTrie vs Sorted+BSearch (Lesson 5.4) ---
n=10000 (trieNodes=36091, totalMatches=111820) | scan=49.86 ms | trie=0.20 ms | sorted+bsearch=0.79 ms
n=50000 (trieNodes=136719, totalMatches=585444) | scan=259.76 ms | trie=0.11 ms | sorted+bsearch=0.67 ms</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn rèn tầm phỏng vấn trung cấp/khó? Thử ba mở rộng dưới đây (mỗi ý đều gắn với kỹ năng đi làm hoặc đề Hard thật):</p>
<ol>
  <li><strong>Cây thống kê thứ tự (Order-Statistic BST) &amp; <code>BSTIterator</code> lười (Bài 5.3 — LC 173 &amp; câu hỏi nối tiếp):</strong> Bổ sung trường <code>subtreeSize</code> vào <code>TreeNode</code> và cập nhật khi chèn/xoá để <code>kthSmallest(k)</code> chạy trong O(h) thay vì O(h + k); ĐỒNG THỜI cài lớp <code>BSTIterator</code> có <code>next()</code> (khấu hao O(1)) và <code>hasNext()</code> với bộ nhớ O(h). <strong>Đạt khi:</strong> 100 chuỗi chèn/xoá/truy vấn nhỏ thứ <code>k</code> ngẫu nhiên khớp trọng tài mảng đã sắp và <code>BSTIterator</code> duyệt đúng in-order với cỡ ngăn xếp &lt;= chiều cao cây.</li>
  <li><strong>Lá chắn chống chu trình &amp; trần độ sâu cho bảng <code>parentId</code> (Bài 5.1 &amp; 5.2 — mô phỏng <code>pages.service.ts</code> của <code>cuongthai.com</code>):</strong> Cài hai hàm:
    <br>— <code>movePageSafe(parentMap, pageId, newParentId, maxDepth = 10)</code> trong đó <code>parentMap</code> là <code>Map&lt;string, string | null&gt;</code> ánh xạ từng ID trang tới ID cha của nó (<code>null</code> = trang gốc ở độ sâu <code>1</code>), <code>pageId: string</code>, và <code>newParentId: string | null</code>. Đi ngược chuỗi cha từ <code>newParentId</code> (chặn trần <code>100</code> bước để vòng hỏng sẵn không gây treo): nếu gặp <code>pageId</code> hoặc quá 100 bước, ném <code>Error</code> có <code>err.code = 'WORK_PAGE_CYCLE'</code> mà không sửa <code>parentMap</code>. Tiếp theo, tính <code>newParentDepth + subtreeHeight(pageId)</code> (trang lá có <code>subtreeHeight = 1</code>, còn <code>newParentDepth = 0</code> khi <code>newParentId === null</code>): nếu tổng vượt <code>maxDepth</code>, ném <code>Error</code> có <code>err.code = 'WORK_PAGE_DEPTH'</code> mà không sửa <code>parentMap</code>. Ngược lại, gọi <code>parentMap.set(pageId, newParentId)</code> và trả về <code>{ ok: true, depth: newParentDepth + 1 }</code>.
    <br>— <code>assertJsonMaxDepth(payload, maxDepth = 10)</code> nhận bất kỳ giá trị JSON đã parse nào (<code>payload: unknown</code> — object thuần, mảng hoặc kiểu nguyên thuỷ) và duyệt các object/mảng lồng nhau bằng ngăn xếp tường minh (không đệ quy): nếu độ sâu lồng vượt <code>maxDepth</code>, ném <code>Error</code> có <code>err.code = 'JSON_MAX_DEPTH'</code>; ngược lại trả về độ sâu lớn nhất đo được (vd: giá trị nguyên thuỷ -&gt; <code>0</code>, <code>{ a: [{ b: 1 }] }</code> -&gt; <code>3</code>).
    <br><em>Ví dụ vào/ra cụ thể:</em> với <code>const m = new Map([['p1', null], ['p2', 'p1'], ['p3', 'p2']])</code>: <code>movePageSafe(m, 'p1', 'p3', 10)</code> ném lỗi có <code>err.code === 'WORK_PAGE_CYCLE'</code> (và <code>m.get('p1')</code> vẫn là <code>null</code>); <code>movePageSafe(m, 'p3', 'p1', 10)</code> cập nhật <code>m</code> và trả <code>{ ok: true, depth: 2 }</code>; <code>movePageSafe(new Map([['a', null], ['b', 'a'], ['c', null]]), 'c', 'b', 2)</code> ném lỗi có <code>err.code === 'WORK_PAGE_DEPTH'</code>; <code>assertJsonMaxDepth({ a: [{ b: 1 }] }, 2)</code> ném lỗi có <code>err.code === 'JSON_MAX_DEPTH'</code>.
    <br><strong>Đạt khi:</strong> bộ test <code>node:test</code> bạn tự viết kiểm qua cả 4 ca trên cộng thêm tự làm cha chính mình (<code>pageId === newParentId</code>), chuỗi vòng 2 nút hỏng sẵn <code>Map([['x', 'y'], ['y', 'x'], ['z', null]])</code> ném <code>'WORK_PAGE_CYCLE'</code> mà không treo, và object JSON lồng 11 tầng ném <code>'JSON_MAX_DEPTH'</code> mà không tràn ngăn xếp <code>RangeError</code>.</li>
  <li><strong>DP trên cây trả một cặp &amp; Cắt nhánh Trie trên lưới (Bài 5.5 — LC 337 &amp; LC 212):</strong> Cài <code>maxNonAdjacentTreeScore(root)</code> (House Robber III — đệ quy từ dưới lên trả cặp <code>[lấyTôi, bỏTôi]</code> trong O(n) không cần map ghi nhớ) VÀ <code>findWordsOnGrid(board, words)</code> (Word Search II — bỏ từ vào Trie, quay lui trên lưới 2D, xoá đánh dấu từ đã tìm để không trùng và cắt các lá Trie rỗng khi quay lui). <strong>Đạt khi:</strong> <code>[4, 1, null, 2, null, 3]</code> trả về <code>7</code> (chứng minh tham lam cách tầng sai) và lưới 4x4 tìm đủ từ với số lời gọi DFS ít hơn rất nhiều so với dò từng từ lẻ.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Trong backend Node.js và Java thật, kiến thức Chương 5 xuất hiện hằng ngày: hàm duyệt AST / văn bản định dạng TipTap và cây DOM (DFS trước/sau có trần độ sâu để chặn tấn công JSON lồng sâu kiểu CVE-2020-36518), quản lý tài liệu/danh mục phân cấp lưu bằng <code>parentId</code> (kiểm chu trình + gom cây con khi xoá), chỉ mục B-tree trong CSDL cùng truy vấn khoảng <code>floorKey</code>/<code>ceilingKey</code> của <code>TreeMap</code> Java, và endpoint autocomplete (phải có trần độ dài chống cạn RAM, lọc theo quyền và rate limit theo người dùng để chống script dò liệt kê).</p>
<p><strong>Các câu phỏng vấn hay gặp &amp; câu trả lời mẫu ngắn gọn:</strong></p>
<ul>
  <li><strong>Câu 1: "DFS đệ quy của bạn qua hết ví dụ rồi. Nếu production gửi một cây lệch 100.000 nút thì sao?"</strong><br><em>Trả lời mẫu:</em> "Độ sâu đệ quy bằng chiều cao cây <code>h</code>, tức 100.000 trên cây sợi dây. Trên V8/Node ngăn xếp lời gọi tràn quanh 7.000–10.000 tầng (<code>RangeError</code>), còn Java mặc định 2 MB cũng tràn quanh 60.000 tầng. Em sẽ chuyển sang duyệt lặp bằng ngăn xếp tự quản trên heap — hoặc đặt trần độ sâu ở máy chủ nếu cây là JSON từ client."</li>
  <li><strong>Câu 2: "Ở bài Đường kính (hoặc Max Path Sum), vì sao hàm phụ trả về chiều cao (hay lợi ích một nhánh) thay vì trả thẳng đáp án cuối?"</strong><br><em>Trả lời mẫu:</em> "Vì một đường đi hợp lệ không được rẽ nhánh ở nút cha. Cha chỉ nối dài được MỘT phía của em, nên em trả nhánh đi xuống tốt nhất cho cha, còn đường gập hai phía (<code>trái + phải</code>) thì cập nhật vào biến <code>best</code> cục bộ của hàm."</li>
  <li><strong>Câu 3: "Độ phức tạp tìm/chèn/xoá của BST có luôn là O(log n) không?"</strong><br><em>Trả lời mẫu:</em> "Không — chính xác là O(h) với <code>h</code> là chiều cao cây. Nó chỉ là O(log n) khi cây cân bằng. Nếu chèn dữ liệu đã sắp sẵn (ID tự tăng, mốc thời gian), BST trơn suy biến thành danh sách liên kết cao <code>n</code>, đẩy <code>n</code> lần chèn lên O(n^2). Đi làm ta dùng cây tự cân bằng như cây đỏ-đen (<code>TreeMap</code> Java) hoặc B-tree (chỉ mục PostgreSQL)."</li>
  <li><strong>Câu 4: "Khi nào nên chọn Trie thay vì mảng sắp xếp + tìm nhị phân cho autocomplete, và mở API gợi ý công khai cần lo rủi ro bảo mật gì?"</strong><br><em>Trả lời mẫu:</em> "Nếu chỉ đếm tiền tố trên tập từ tĩnh, mảng sắp xếp + hai lần tìm nhị phân chạy O(L log n) gần nhanh ngang Trie mà tốn ít RAM hơn nhiều. Trie thắng khi cần vừa chèn vừa truy vấn, khớp ký tự đại diện (<code>.</code>) hoặc cắt nhánh dò nhiều từ trên lưới/văn bản. Khi mở API gợi ý công khai cần trần độ dài/số lượng từ (chống cạn RAM), lọc đúng quyền người gọi và giới hạn tần suất ở máy chủ (chống script dò liệt kê <code>a</code>, <code>ab</code>, <code>abc</code>…)."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Explicit stack DFS (DFS ngăn xếp tự quản)</span><span class="v">Duyệt trước/giữa/sau bản lặp dùng mảng trên heap thay cho call stack, tránh tràn ngăn xếp trên cây lệch.</span></div>
<div class="kv"><span class="k">Frozen level size (chốt cỡ tầng)</span><span class="v">Lưu <code>size = queue.length - head</code> trước vòng lặp trong của BFS để các nút con mới thêm không lọt vào tầng hiện tại.</span></div>
<div class="kv"><span class="k">Bottom-up / Top-down (từ dưới lên / từ trên xuống)</span><span class="v">Trả kết quả cây con ngược lên cho cha (post-order) so với truyền ngữ cảnh đường đi xuống qua tham số (pre-order).</span></div>
<div class="kv"><span class="k">Sentinel value (giá trị canh gác)</span><span class="v">Giá trị không thể xuất hiện bình thường (như <code>-1</code> cho chiều cao) dùng để báo lỗi sớm lên trên mà không phải duyệt lại.</span></div>
<div class="kv"><span class="k">BST open-interval invariant (bất biến khoảng mở BST)</span><span class="v">Mọi nút phải nằm nghiêm ngặt trong khoảng <code>(lo, hi)</code> thừa hưởng từ mọi tổ tiên, không chỉ so với cha trực tiếp.</span></div>
<div class="kv"><span class="k">In-order successor (phần tử kế tiếp in-order)</span><span class="v">Khoá lớn hơn kế tiếp trong BST — nút trái nhất của cây con phải — dùng thay thế khi xoá nút có hai con.</span></div>
<div class="kv"><span class="k">Degenerate tree (cây suy biến)</span><span class="v">BST có hình sợi dây (chiều cao bằng <code>n</code>) sinh ra khi chèn dữ liệu đã sắp xếp vào cây không tự cân bằng.</span></div>
<div class="kv"><span class="k">Trie / <code>isEnd</code> (cây tiền tố / cờ cuối từ)</span><span class="v">Cây có cạnh là ký tự dùng chung tiền tố, trong đó cờ <code>isEnd</code> phân biệt từ trọn vẹn đã lưu với tiền tố trung gian.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Dựng cây LeetCode bằng hàng đợi + chỉ số <code>head</code> O(1) (tránh <code>2i+1</code> và <code>Array.shift()</code>), chốt <code>size</code> mỗi tầng BFS, và chuyển sang ngăn xếp tự quản khi cây có thể lệch quá ~7.000 nút.</li>
  <li>Trước khi viết đệ quy trên cây, luôn nói rõ: điều kiện dừng, hàm phụ trả đại lượng nào cha nối dài được, và dùng biến <code>best</code> cục bộ (khởi tạo <code>-Infinity</code> khi có số âm) cho đường đi gập hai phía.</li>
  <li>Kiểm BST bằng khoảng mở mọi tổ tiên <code>(lo, hi)</code> với cận <code>null</code>, tìm nhỏ thứ <code>k</code> dừng sớm bằng in-order lặp, và nhớ BST trơn suy biến O(n^2) trên dữ liệu đã sắp nếu không cân bằng.</li>
  <li>Với Trie, dùng chung <code>_walk()</code>, kiểm <code>isEnd</code> trong <code>search()</code>, sắp khoá <code>Map</code> khi gợi ý kèm dừng sớm ở <code>k</code>, và biết cân nhắc mảng sắp xếp + tìm nhị phân khi ưu tiên tiết kiệm RAM.</li>
  <li>Gắn thêm <code>parent</code> map biến mọi cây thành đồ thị vô hướng — chạy BFS kèm tập <code>seen</code> để giải bài khoảng cách K và bước thẳng sang Chương 7.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về bộ test tích hợp, lọc --test-name-pattern và reporter spec dùng xuyên suốt bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript (Map, Set, Array &amp; Đệ quy)</span><span class="lc-sub">Tra cứu thứ tự chèn của Map, tập Set, comparator sắp xếp số của Array.prototype.sort và lỗi tràn ngăn xếp RangeError.</span></span>
</a>
</div>
`,
};
