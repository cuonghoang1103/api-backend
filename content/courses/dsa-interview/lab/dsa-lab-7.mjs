/**
 * dsa-interview — 🧪 Lab 7 — LabFlow Campus Network, Dependency Planner & Routing Engine (Graphs) / 🧪 Lab 7 — Bộ mạng lưới phòng lab, lịch tiên quyết & định tuyến LabFlow (Đồ thị)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dsa-interview/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/dsa-lab-7.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T02:57.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dsa-interview/chay/dsa-lab-7/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 7 — LabFlow Campus Network, Dependency Planner & Routing Engine (Graphs)|||🧪 Lab 7 — Bộ mạng lưới phòng lab, lịch tiên quyết & định tuyến LabFlow (Đồ thị)",
  slug: "dsa-lab-7",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Lab thực hành tổng hợp Chương 7: tự tay cài đặt 19 hàm/lớp biểu diễn đồ thị, BFS/DFS, BFS nhiều nguồn, sắp xếp tô-pô Kahn & DFS 3 màu, đường găng, Dijkstra, Bellman-Ford và Union-Find/Kruskal cho LabFlow bằng Node.js, vá 4 sự cố thật và chạy 200 ca đối chiếu kèm 4 phép đo hiệu năng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Hands-on Lab 7 · Graphs</span>
<h2>Build and debug the LabFlow Campus Network, Dependency Planner &amp; Routing Engine</h2>
<p class="lead">Interviewers rarely hand you a ready-made Graph class — they hand you cable pairs, floor grids, prerequisite lists, config codes, or latency links, and the first test is spotting the graph hidden inside. One shared array from <code>new Array(n).fill([])</code>, one missing reverse edge, one 2-color cycle check on a diamond, or one uncopied Bellman-Ford round silently breaks both coding interviews and backend services. In this lab, you will build 19 Chapter 7 graph functions and classes for LabFlow from scratch, patch 4 realistic incidents, and prove your complexity choices with 200 differential trials and 4 real benchmarks.</p>

<h3>🎬 Scenario</h3>
<p>In week 7 of <strong>LabFlow</strong> (your FPTU SWP391 Node.js backend for booking university labs, monitoring campus IoT sensors, planning prerequisite maintenance tasks, and routing telemetry across buildings), your team must ship the core graph engine. Every workload mirrors real modules inside <code>cuongthai.com</code> — bidirectional friendship lookups in <code>src/services/friend.service.ts</code> (where querying only one direction hides half the links), 2-hop mutual-connection BFS in <code>src/services/follow.service.ts</code>, DAG critical-path calculation resilient to user-entered cycles in <code>src/services/work/planning.service.ts</code>, 3-color cycle breaking in <code>src/services/work/sqlDesign/layout.ts</code>, real dependency cycles in <code>package-lock.json</code>, and OSPF/CRM identity-merge rules — alongside the exact graph patterns tested in backend <strong>OJT (On-the-Job Training — enterprise internship)</strong> / Intern <strong>Online Assessments (OA)</strong> and coding interviews. <em>(Notation such as <code>LC 1971</code> throughout this lab refers to problem #1971 on LeetCode.)</em></p>
<p>Plan for <strong>3–4 hours</strong> split cleanly into <strong>3 sessions</strong>: <strong>Session 1</strong> for Tasks 1–2 (~80–90 min), <strong>Session 2</strong> for Tasks 3–4 (~80–90 min, until <code>lab7.test.mjs</code> is 12/12 green), and <strong>Session 3</strong> for Tasks 5–6 (~55–65 min). Every task drills a core lesson of Chapter 7: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-1-bieu-dien">7.1 Graph representation: edge list, adjacency list, matrix, grid</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">7.2 BFS and DFS: counting islands, multi-source spread, unweighted shortest paths</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">7.3 Topological sort and cycle detection: Kahn and 3-color DFS</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">7.4 Weighted shortest paths and union-find: Dijkstra, Bellman-Ford, disjoint sets</a>, and the mixed problems in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">7.5 Practice set 7</a>. It also reuses your head-pointer queue from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a> and the 25-line <code>MinHeap</code> from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Lesson 6.1</a>. (Enumerating all possible paths or configurations with DFS backtracking comes next in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Chapter 8 — Backtracking</a>.)</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Task 1 · Graph Core &amp; Grid (~40 min)</span><span class="lz-v">Build a bounds-checked adjacency list (<code>buildAdj</code>), run iterative reachability (<code>hasPathIterative</code> LC 1971), skip graph construction when degrees suffice (<code>findLabCoordinator</code> LC 997), and scan an implicit 4-dir grid for island count, max area, and perimeter without mutating input (<code>scanFloorClusters</code> LC 200/695/463 — Lessons 7.1 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 2 · BFS Patterns (~45 min)</span><span class="lz-v">Reconstruct unweighted shortest paths via head-pointer BFS + <code>parent[]</code> (<code>shortestPathUnweighted</code>), run level-by-level multi-source BFS (<code>alertSpreadTime</code> LC 994, <code>distanceToNearestExit</code> LC 542), walk reverse uphill from two borders (<code>dualZoneCoverage</code> LC 417), and generate 26*L implicit state neighbors (<code>minConfigMutations</code> LC 127 — Lessons 7.2 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 3 · Topo &amp; Cycles (~40 min)</span><span class="lz-v">Run level-by-level Kahn with cycle-shadow reporting (<code>planLabScheduleKahn</code> LC 210), extract exact directed cycles via 3-color DFS (<code>detectCycleThreeColor</code>), compute cycle-safe project critical paths (<code>projectCriticalPath</code> CT Work / LC 2050), and run reverse Kahn for terminal safety (<code>findSafeEndpoints</code> LC 802 — Lessons 7.3 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 4 · Weighted &amp; DSU (~45 min)</span><span class="lz-v">Run lazy-deletion <code>MinHeap</code> Dijkstra with path reconstruction and negative-weight guard (<code>networkLatencyDijkstra</code> LC 743), copy-per-round Bellman-Ford for hop limits (<code>cheapestRouteWithinStops</code> LC 787), minimax Dijkstra (<code>minEffortPath</code> LC 1631), plus iterative <code>DisjointSet</code> powering <code>findRedundantCable</code> (LC 684), <code>mergeUserIdentities</code> (LC 721), and Kruskal <code>minCableCostMST</code> (LC 1584 — Lessons 7.4 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Task 5 · Patch 4 Incidents (~30 min)</span><span class="lz-v">Reproduce, diagnose from failing test diffs, and patch 4 realistic Chapter 7 production bugs in <code>incident-buggy.mjs</code> — shared adjacency arrays + one-way links, late BFS marking + recursive stack crash, inverted edges + 2-color diamond false positive, and in-place Bellman-Ford + negative-edge Dijkstra — then log each root cause in <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Task 6 · Proof &amp; Timing (~25 min)</span><span class="lz-v">Write the O(V^2) <code>refDijkstraArray</code> referee and custom edge cases in <code>bench.mjs</code>, pass 200 seeded differential trials across 4 graph algorithms, measure 4 real benchmarks (matrix vs list, BFS mark timing + recursive crash, array vs heap Dijkstra, naive vs optimized DSU), and complete <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Everyday mental models for the trickiest parts:</strong> picture an <em>adjacency list vs adjacency matrix</em> as the route sign posted at each campus bus stop (listing only buses leaving that stop) versus a giant wall chart with V*V mostly blank squares; picture <em>BFS vs DFS</em> as a rumor spreading table by table (the round you first hear it is guaranteed to be the shortest distance) versus exploring a building with a ball of string (going as deep as possible down one corridor before backtracking); picture <em>topological sort</em> as getting dressed for class (socks before shoes, shirt before jacket — a cycle is a rulebook saying both jacket before shirt and shirt before jacket); and picture <em>Dijkstra vs Union-Find</em> as a map app locking nearby landmarks in increasing travel time (valid only when no road takes negative minutes) versus merging class chat groups by pointing the smaller group to the larger one.</p></div>

<h3>🎯 Goals and done-when</h3>
<ul>
  <li>I can perform Step 0 on any disguised graph problem (name vertices, edges, direction, weights, and storage), guard against O(V^2) matrix allocation and <code>fill([])</code> aliasing, and traverse large grids iteratively without stack overflows.</li>
  <li>I can pick BFS vs DFS with confidence, mark nodes visited on enqueue, run multi-source BFS by level, walk backward from grid borders, and generate neighbors on implicit state graphs instead of comparing all pairs.</li>
  <li>I can implement both Kahn's algorithm (including minimum semesters, critical path, and reversed-graph safe states) and 3-color DFS (WHITE/GRAY/BLACK) to extract exact directed cycles without tripping on valid diamond DAGs.</li>
  <li>I can choose between heap Dijkstra, hop-limited or negative-weight Bellman-Ford, minimax Dijkstra, and iterative Union-Find (union by size + path compression) for cycle detection, transitive merging, and Kruskal MST, backed by real timing measurements.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when</strong> (Session 1: Tasks 1–2; Session 2: Tasks 3–4 until <code>lab7.test.mjs</code> is 12/12; Session 3: Tasks 5–6):</p><ul><li><code>node --test --test-reporter=spec lab7.test.mjs incident.test.mjs</code> reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> and <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, enforced by <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>: 1 built-in case plus at least 1 custom edge case you added), prints all 4 benchmark blocks, and exits with code 0.</li><li>You have completed the generated <code>khoi-dau/NOTES.md</code> template covering: (1) 1–2 sentences explaining the root cause and fix of each incident in Task 5 (<code>## 7A</code>–<code>## 7D</code>), and (2) all four benchmark takeaways (<code>## Benchmark 1</code>–<code>## Benchmark 4</code>).</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Requirements:</strong> Node.js 22+ with a POSIX shell — macOS/Linux Terminal, or Git Bash / WSL on Windows — zero external packages, no <code>npm install</code>, no network required. Every starter file uses native ES modules (<code>.mjs</code>) and Node's built-in <code>node:test</code>. If you rewrite solutions in TypeScript (<code>.ts</code>), Node 22.18+ and Node 23.6+ run type-strippable <code>.ts</code> files directly; earlier Node 22 builds need <code>node --experimental-strip-types</code>.</p>
<p><strong>Create the complete starter workspace in one step (POSIX shell required):</strong> open Terminal (macOS/Linux) or Git Bash / WSL (Windows) — <em>do not paste into PowerShell</em>, because PowerShell rejects <code>&lt;&lt;'EOF'</code> heredocs and Windows PowerShell 5.1 rejects <code>mkdir -p</code> — then run the single block below in an empty working directory to generate <code>khoi-dau/</code> with all 6 starter files (including the <code>NOTES.md</code> template) in full:</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab7.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 7: Graphs)
// Run tests: node --test --test-reporter=spec lab7.test.mjs

// --- Helper provided from Chapter 6 (Lesson 6.1) for Dijkstra in Task 4 ---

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
        let smallest = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[smallest]) &lt; 0) smallest = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[smallest]) &lt; 0) smallest = r;
        if (smallest === i) break;
        const tmp = a[i];
        a[i] = a[smallest];
        a[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  }
}

// --- Task 1: Graph Representation, Iterative Traversal, Degree &amp; Implicit Grid (Lessons 7.1 &amp; 7.5) ---

export function buildAdj(n, edges, directed = false) {
  // TODO: guard against invalid or huge n (throw RangeError if !Number.isInteger(n) || n &lt; 0 || n &gt; 200000)
  // Allocate n independent arrays with Array.from({ length: n }, () =&gt; []) (NEVER new Array(n).fill([]))
  // Validate each edge [u, v]: both must be integers in [0, n - 1] (throw RangeError otherwise)
  // Add u -&gt; v, and also v -&gt; u when directed === false
  throw new Error('TODO: implement buildAdj');
}

export function hasPathIterative(n, edges, src, dst) {
  // TODO: undirected reachability from src to dst in O(V + E) (LC 1971)
  // Return true immediately if src === dst (after validating src, dst in [0, n - 1])
  // Use buildAdj(n, edges, false) + explicit stack + Uint8Array seen
  // Mark seen[v] = 1 WHEN PUSHING onto the stack so no node is pushed twice
  throw new Error('TODO: implement hasPathIterative');
}

export function findLabCoordinator(n, trusts) {
  // TODO: 1-indexed people 1..n; trusts[i] = [a, b] means a trusts b (LC 997 Town Judge)
  // Coordinator trusts nobody (out-degree 0) and is trusted by everyone else (in-degree n - 1)
  // Do NOT build an adjacency list — maintain only score[1..n] = indeg - outdeg in O(V + E)
  // Return the unique id with score[i] === n - 1, or -1 if none exists
  throw new Error('TODO: implement findLabCoordinator');
}

export function scanFloorClusters(grid) {
  // TODO: implicit 4-directional grid graph of '1' (active sensor) and '0' (empty)
  // Combines Number of Islands (LC 200), Max Area (LC 695), and Island Perimeter (LC 463)
  // Do NOT mutate the input grid (keep a separate Uint8Array visited of size R * C)
  // Use an explicit stack (iterative DFS) so large all-'1' grids never overflow the call stack
  // Return { count, maxArea, totalPerimeter }
  throw new Error('TODO: implement scanFloorClusters');
}

// --- Task 2: Single-Source &amp; Multi-Source BFS, Reverse Boundary &amp; Implicit States (Lessons 7.2 &amp; 7.5) ---

export function shortestPathUnweighted(n, edges, src, dst) {
  // TODO: shortest path in an undirected unweighted graph using BFS with a head index (NO Array.shift())
  // Track dist (Int32Array filled with -1) and parent (Int32Array filled with -1)
  // Mark dist[v] = dist[u] + 1 WHEN ENQUEUING; reconstruct path from dst back to src
  // Return { distance, path } (or { distance: -1, path: [] } if unreachable)
  throw new Error('TODO: implement shortestPathUnweighted');
}

export function alertSpreadTime(grid) {
  // TODO: multi-source BFS by level (LC 994 Rotting Oranges)
  // 2 = alerting sensor (source at minute 0), 1 = normal sensor, 0 = wall/empty
  // Do NOT mutate the input grid; enqueue all 2s at minute 0 and process level by level
  // Return minimum minutes until no 1 remains, or -1 if any 1 is unreachable
  throw new Error('TODO: implement alertSpreadTime');
}

export function distanceToNearestExit(grid) {
  // TODO: multi-source BFS from every 0-cell (exit) to compute shortest 4-dir distance for every cell (LC 542)
  // Do NOT mutate the input grid; return a new R x C number matrix (0 for exits)
  throw new Error('TODO: implement distanceToNearestExit');
}

export function dualZoneCoverage(heights) {
  // TODO: reverse BFS from two borders (LC 417 Pacific Atlantic Water Flow)
  // Zone A touches top row and left col; Zone B touches bottom row and right col
  // Signal flows downhill (from higher/equal to lower/equal), so walk UPHILL (nh &gt;= h) from each border
  // Return sorted list of [r, c] cells (by r asc, then c asc) reachable from BOTH borders
  throw new Error('TODO: implement dualZoneCoverage');
}

export function minConfigMutations(start, target, bank) {
  // TODO: implicit state-graph BFS (LC 127 Word Ladder)
  // Each step changes exactly one lowercase letter a..z; every intermediate code must be in bank
  // Generate 26 * L neighbors instead of comparing all pairs; delete from Set when enqueuing
  // Return number of codes in the shortest chain (including start and target), or 0 if impossible
  throw new Error('TODO: implement minConfigMutations');
}

// --- Task 3: Topological Sort, 3-Color Cycle Detection, Critical Path &amp; Safe States (Lessons 7.3 &amp; 7.5) ---

export function planLabScheduleKahn(n, prerequisites) {
  // TODO: prerequisites[i] = [task, prereq] means prereq -&gt; task (LC 210 + level-by-level semesters)
  // Run Kahn's algorithm level by level (use a head index or current/next layer arrays)
  // If all n tasks complete: return { possible: true, order, semesters, stuck: [] }
  // If a cycle blocks some tasks: return { possible: false, order: [], semesters: -1, stuck }
  // where stuck is sorted ascending and lists every task not placed in order (cycle + its shadow)
  throw new Error('TODO: implement planLabScheduleKahn');
}

export function detectCycleThreeColor(n, edges) {
  // TODO: directed edges [u, v] mean u -&gt; v; run 3-color DFS (0=WHITE, 1=GRAY, 2=BLACK)
  // If an edge enters a GRAY node, reconstruct the exact cycle path [start, ..., start]
  // and return { hasCycle: true, cycle, topoOrder: [] }
  // If acyclic (DAG), reverse the post-order finish list to produce a valid topoOrder
  // and return { hasCycle: false, cycle: [], topoOrder }
  throw new Error('TODO: implement detectCycleThreeColor');
}

export function projectCriticalPath(durations, deps) {
  // TODO: durations[i] &gt;= 0 is task i hours; deps[j] = [u, v] means u -&gt; v (CT Work criticalPath / LC 2050)
  // Run Kahn's algorithm while propagating earliestFinish[v] = max(earliestFinish[v], earliestFinish[u] + durations[v])
  // Tasks on or downstream of a cycle must NOT hang: collect them sorted in blockedByCycle,
  // set their earliestFinish to -1, and compute totalHours as max finish among completed tasks (0 if none)
  // Return { totalHours, earliestFinish, blockedByCycle }
  throw new Error('TODO: implement projectCriticalPath');
}

export function findSafeEndpoints(adj) {
  // TODO: adj[u] lists outgoing directed neighbors of u (LC 802 Find Eventual Safe States)
  // A node is safe iff every path starting from it eventually reaches a terminal node (outdeg === 0)
  // Build the reversed graph + outdeg array, run Kahn starting from outdeg === 0 nodes
  // Return all safe node indices in ascending order
  throw new Error('TODO: implement findSafeEndpoints');
}

// --- Task 4: Weighted Shortest Paths (Dijkstra, Bellman-Ford) &amp; Union-Find / MST (Lessons 7.4 &amp; 7.5) ---

export function networkLatencyDijkstra(n, edges, src, dst) {
  // TODO: directed weighted edges [u, v, w] (0-indexed); throw RangeError if any weight w &lt; 0
  // Run Dijkstra with MinHeap + lazy deletion (if (d &gt; dist[u]) continue)
  // Maintain parent[] to reconstruct pathToDst (or [] if dst unreachable)
  // Return { dist, allReached, maxReachableDelay, pathToDst }
  // where maxReachableDelay is the maximum finite dist across all nodes if allReached, else -1
  throw new Error('TODO: implement networkLatencyDijkstra');
}

export function cheapestRouteWithinStops(n, flights, src, dst, k) {
  // TODO: flights[i] = [from, to, price]; cheapest cost from src to dst with at most k stops (k + 1 edges) (LC 787)
  // Throw RangeError if k &lt; 0
  // Run Bellman-Ford for k + 1 rounds, relaxing into a COPY next = cost.slice() each round
  // Return minimum cost, or -1 if unreachable within k stops
  throw new Error('TODO: implement cheapestRouteWithinStops');
}

export function minEffortPath(heights) {
  // TODO: path from (0, 0) to (R - 1, C - 1) minimizing the max absolute height jump along the path (LC 1631)
  // Use Dijkstra with MinHeap + lazy deletion, combining effort via Math.max(currEffort, absDiff)
  throw new Error('TODO: implement minEffortPath');
}

export class DisjointSet {
  constructor(n) {
    // TODO: initialize parent[i] = i, size[i] = 1, and components = n
    throw new Error('TODO: implement DisjointSet constructor');
  }

  find(x) {
    // TODO: iterative 2-pass path compression (NO recursion) so long chains never overflow the stack
    throw new Error('TODO: implement DisjointSet.find');
  }

  union(a, b) {
    // TODO: union by size (attach smaller root under larger root), decrement components
    // Return true if merged two distinct sets, false if already in the same set
    throw new Error('TODO: implement DisjointSet.union');
  }

  connected(a, b) {
    // TODO: return true iff a and b share the same root
    throw new Error('TODO: implement DisjointSet.connected');
  }
}

export function findRedundantCable(edges) {
  // TODO: 1-indexed nodes 1..n where edges.length === n (LC 684 Redundant Connection)
  // Return the first edge [u, v] whose endpoints are already connected in DisjointSet
  throw new Error('TODO: implement findRedundantCable');
}

export function mergeUserIdentities(accounts) {
  // TODO: accounts[i] = [name, email1, email2, ...] (LC 721 Accounts Merge)
  // Merge accounts sharing any verified email transitively via DisjointSet
  // Return [name, ...sortedEmails] per merged person, sorted by name asc then first email asc
  throw new Error('TODO: implement mergeUserIdentities');
}

export function minCableCostMST(points) {
  // TODO: points[i] = [x, y]; cable cost between two points is Manhattan |x1 - x2| + |y1 - y2| (LC 1584)
  // Use Kruskal's algorithm: build all edges, sort by cost asc, pick edges via DisjointSet until n - 1 picked
  // Return total minimum cable cost (0 when points.length &lt;= 1)
  throw new Error('TODO: implement minCableCostMST');
}
EOF
cat &gt; khoi-dau/lab7.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdj,
  hasPathIterative,
  findLabCoordinator,
  scanFloorClusters,
  shortestPathUnweighted,
  alertSpreadTime,
  distanceToNearestExit,
  dualZoneCoverage,
  minConfigMutations,
  planLabScheduleKahn,
  detectCycleThreeColor,
  projectCriticalPath,
  findSafeEndpoints,
  networkLatencyDijkstra,
  cheapestRouteWithinStops,
  minEffortPath,
  DisjointSet,
  findRedundantCable,
  mergeUserIdentities,
  minCableCostMST,
} from './lab7.mjs';

// --- Task 1 tests ---

test('T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists', () =&gt; {
  const undir = buildAdj(5, [[0, 1], [0, 2], [1, 3], [3, 4]], false);
  assert.deepEqual(undir, [[1, 2], [0, 3], [0], [1, 4], [3]]);
  // Mutating one list must never leak into another vertex list
  undir[0].push(99);
  assert.deepEqual(undir[2], [0]);

  const dir = buildAdj(4, [[0, 1], [0, 2], [2, 3]], true);
  assert.deepEqual(dir, [[1, 2], [], [3], []]);

  assert.throws(() =&gt; buildAdj(-1, []), RangeError);
  assert.throws(() =&gt; buildAdj(200001, []), RangeError);
  assert.throws(() =&gt; buildAdj(3, [[0, 3]]), RangeError);
  assert.throws(() =&gt; buildAdj(3, [[-1, 2]]), RangeError);
});

test('T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997)', () =&gt; {
  const edges = [[0, 1], [1, 2], [2, 0], [3, 4]];
  assert.equal(hasPathIterative(5, edges, 0, 2), true);
  assert.equal(hasPathIterative(5, edges, 2, 0), true);
  assert.equal(hasPathIterative(5, edges, 0, 4), false);
  assert.equal(hasPathIterative(5, edges, 4, 4), true);

  // Chain of 25,000 nodes: would overflow recursion, must succeed iteratively
  const chainLen = 25000;
  const chain = [];
  for (let i = 0; i &lt; chainLen - 1; i++) chain.push([i, i + 1]);
  assert.equal(hasPathIterative(chainLen, chain, chainLen - 1, 0), true);

  assert.equal(findLabCoordinator(4, [[1, 3], [2, 3], [4, 3]]), 3);
  assert.equal(findLabCoordinator(4, [[1, 3], [2, 3], [4, 3], [3, 1]]), -1);
  assert.equal(findLabCoordinator(1, []), 1);
  assert.equal(findLabCoordinator(3, [[1, 2], [2, 3]]), -1);
});

test('T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid', () =&gt; {
  const grid = [
    ['1', '1', '0', '0', '1'],
    ['1', '0', '0', '1', '1'],
    ['0', '0', '1', '0', '0'],
    ['1', '1', '0', '0', '0'],
  ];
  const snapshot = grid.map((r) =&gt; r.slice());
  const res = scanFloorClusters(grid);
  assert.deepEqual(res, { count: 4, maxArea: 3, totalPerimeter: 26 });
  assert.deepEqual(grid, snapshot);

  // Checkerboard: diagonals are NOT connected
  const diag = [
    ['1', '0', '1'],
    ['0', '1', '0'],
    ['1', '0', '1'],
  ];
  assert.deepEqual(scanFloorClusters(diag), { count: 5, maxArea: 1, totalPerimeter: 20 });

  // All-zero grid
  assert.deepEqual(scanFloorClusters([['0', '0'], ['0', '0']]), {
    count: 0,
    maxArea: 0,
    totalPerimeter: 0,
  });
});

// --- Task 2 tests ---

test('T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path', () =&gt; {
  const edges = [
    [0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [1, 2], [5, 6],
  ];
  const r1 = shortestPathUnweighted(7, edges, 0, 6);
  assert.equal(r1.distance, 4);
  assert.equal(r1.path.length, 5);
  assert.equal(r1.path[0], 0);
  assert.equal(r1.path[r1.path.length - 1], 6);

  // Verify every consecutive step is an actual edge
  const edgeSet = new Set(edges.flatMap(([u, v]) =&gt; [u + '-' + v, v + '-' + u]));
  for (let i = 0; i &lt; r1.path.length - 1; i++) {
    assert.equal(edgeSet.has(r1.path[i] + '-' + r1.path[i + 1]), true);
  }

  assert.deepEqual(shortestPathUnweighted(4, [[0, 1], [2, 3]], 0, 3), {
    distance: -1,
    path: [],
  });
  assert.deepEqual(shortestPathUnweighted(3, [], 2, 2), { distance: 0, path: [2] });
});

test('T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542)', () =&gt; {
  const floor1 = [
    [2, 1, 1, 0],
    [1, 1, 0, 1],
    [0, 1, 1, 2],
  ];
  const snap1 = floor1.map((r) =&gt; r.slice());
  assert.equal(alertSpreadTime(floor1), 2);
  assert.deepEqual(floor1, snap1);

  assert.equal(alertSpreadTime([[2, 1, 0, 1]]), -1);
  assert.equal(alertSpreadTime([[0, 2, 0]]), 0);
  assert.equal(alertSpreadTime([[2, 1, 1, 1, 1, 2]]), 2);

  const exits = [
    [0, 1, 1],
    [1, 1, 1],
    [1, 1, 0],
  ];
  const snapExits = exits.map((r) =&gt; r.slice());
  assert.deepEqual(distanceToNearestExit(exits), [
    [0, 1, 2],
    [1, 2, 1],
    [2, 1, 0],
  ]);
  assert.deepEqual(exits, snapExits);
});

test('T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127)', () =&gt; {
  const heights = [
    [1, 2, 2, 3, 5],
    [3, 2, 3, 4, 4],
    [2, 4, 5, 3, 1],
    [6, 7, 1, 4, 5],
    [5, 1, 1, 2, 4],
  ];
  assert.deepEqual(dualZoneCoverage(heights), [
    [0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0],
  ]);

  // Bowl trap: center cell (1,1) = 1 cannot reach either border
  const bowl = [
    [5, 5, 5],
    [5, 1, 5],
    [5, 5, 5],
  ];
  assert.deepEqual(dualZoneCoverage(bowl), [
    [0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2],
  ]);

  assert.equal(
    minConfigMutations('lab', 'pod', ['lab', 'lad', 'pad', 'pod', 'lob', 'pob']),
    4
  );
  assert.equal(
    minConfigMutations('lab', 'pod', ['lab', 'lad', 'pad']),
    0
  );
  assert.equal(minConfigMutations('same', 'same', ['same']), 1);
});

// --- Task 3 tests ---

test('T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow', () =&gt; {
  // 0-&gt;1, 0-&gt;2, 1-&gt;3, 2-&gt;3, 4-&gt;5 (note: [task, prereq] = prereq -&gt; task)
  const prereqs = [[1, 0], [2, 0], [3, 1], [3, 2], [5, 4]];
  const res = planLabScheduleKahn(6, prereqs);
  assert.equal(res.possible, true);
  assert.equal(res.semesters, 3);
  assert.equal(res.order.length, 6);
  assert.deepEqual(res.stuck, []);
  const pos = new Map(res.order.map((v, i) =&gt; [v, i]));
  for (const [task, pre] of prereqs) {
    assert.ok(pos.get(pre) &lt; pos.get(task), 'prereq ' + pre + ' must precede ' + task);
  }

  // Cycle 1 -&gt; 2 -&gt; 3 -&gt; 1 plus shadow node 4 depending on 2, while 0 -&gt; 5 is independent
  const withCycle = [[2, 1], [3, 2], [1, 3], [4, 2], [5, 0]];
  const cyc = planLabScheduleKahn(6, withCycle);
  assert.equal(cyc.possible, false);
  assert.deepEqual(cyc.order, []);
  assert.equal(cyc.semesters, -1);
  assert.deepEqual(cyc.stuck, [1, 2, 3, 4]);
});

test('T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle', () =&gt; {
  // Diamond + tail: 0-&gt;1, 0-&gt;2, 1-&gt;4, 2-&gt;4, 4-&gt;5, 2-&gt;3 (NO cycle)
  const dagEdges = [[0, 1], [0, 2], [1, 4], [2, 4], [4, 5], [2, 3]];
  const dag = detectCycleThreeColor(6, dagEdges);
  assert.equal(dag.hasCycle, false);
  assert.deepEqual(dag.cycle, []);
  assert.equal(dag.topoOrder.length, 6);
  const pos = new Map(dag.topoOrder.map((v, i) =&gt; [v, i]));
  for (const [u, v] of dagEdges) {
    assert.ok(pos.get(u) &lt; pos.get(v));
  }

  // Cycle 2 -&gt; 3 -&gt; 4 -&gt; 2 attached to 0 -&gt; 1 -&gt; 2
  const cycEdges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]];
  const cyc = detectCycleThreeColor(5, cycEdges);
  assert.equal(cyc.hasCycle, true);
  assert.deepEqual(cyc.topoOrder, []);
  assert.ok(cyc.cycle.length &gt;= 4);
  assert.equal(cyc.cycle[0], cyc.cycle[cyc.cycle.length - 1]);
  const cycEdgeSet = new Set(cycEdges.map(([u, v]) =&gt; u + '-&gt;' + v));
  for (let i = 0; i &lt; cyc.cycle.length - 1; i++) {
    assert.equal(cycEdgeSet.has(cyc.cycle[i] + '-&gt;' + cyc.cycle[i + 1]), true);
  }
});

test('T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802)', () =&gt; {
  // durations: [2, 4, 3, 5, 1]; deps: 0-&gt;1, 0-&gt;2, 1-&gt;3, 2-&gt;3, 3-&gt;4
  // Critical path: 0 (2) -&gt; 1 (6) -&gt; 3 (11) -&gt; 4 (12)
  const cp = projectCriticalPath([2, 4, 3, 5, 1], [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]);
  assert.deepEqual(cp, {
    totalHours: 12,
    earliestFinish: [2, 6, 5, 11, 12],
    blockedByCycle: [],
  });

  // With cycle between 1 &lt;-&gt; 2 and downstream 3, independent task 0 (duration 4) still finishes
  const cpCyc = projectCriticalPath([4, 2, 3, 5], [[1, 2], [2, 1], [2, 3]]);
  assert.deepEqual(cpCyc, {
    totalHours: 4,
    earliestFinish: [4, -1, -1, -1],
    blockedByCycle: [1, 2, 3],
  });

  // Safe states (LC 802)
  assert.deepEqual(findSafeEndpoints([[1, 2], [2, 3], [5], [0], [5], [], []]), [2, 4, 5, 6]);
  assert.deepEqual(findSafeEndpoints([[0]]), []);
  assert.deepEqual(findSafeEndpoints([[1], [2], [1], [0], []]), [4]);
});

// --- Task 4 tests ---

test('T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection', () =&gt; {
  // 0-&gt;1 (4), 0-&gt;2 (1), 2-&gt;1 (2), 1-&gt;3 (1), 2-&gt;3 (6)
  // Best to 1 is 0-&gt;2-&gt;1 (3), best to 3 is 0-&gt;2-&gt;1-&gt;3 (4)
  const edges = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 6]];
  const r = networkLatencyDijkstra(4, edges, 0, 3);
  assert.deepEqual(r.dist, [0, 3, 1, 4]);
  assert.equal(r.allReached, true);
  assert.equal(r.maxReachableDelay, 4);
  assert.deepEqual(r.pathToDst, [0, 2, 1, 3]);

  // Disconnected node 3
  const r2 = networkLatencyDijkstra(4, [[0, 1, 2], [1, 2, 3]], 0, 3);
  assert.equal(r2.allReached, false);
  assert.equal(r2.maxReachableDelay, -1);
  assert.deepEqual(r2.pathToDst, []);

  // Must reject negative weights
  assert.throws(() =&gt; networkLatencyDijkstra(3, [[0, 1, 2], [1, 2, -1]], 0, 2), RangeError);
});

test('T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631)', () =&gt; {
  const flights = [[0, 1, 100], [1, 2, 100], [2, 3, 100], [0, 2, 500], [1, 3, 600]];
  assert.equal(cheapestRouteWithinStops(4, flights, 0, 3, 0), -1);
  assert.equal(cheapestRouteWithinStops(4, flights, 0, 3, 1), 600);
  assert.equal(cheapestRouteWithinStops(4, flights, 0, 3, 2), 300);
  assert.throws(() =&gt; cheapestRouteWithinStops(4, flights, 0, 3, -1), RangeError);

  const terrain = [
    [1, 2, 2],
    [3, 8, 2],
    [5, 3, 5],
  ];
  assert.equal(minEffortPath(terrain), 2);
  assert.equal(minEffortPath([[7]]), 0);
  assert.equal(
    minEffortPath([
      [1, 2, 1, 1, 1],
      [1, 2, 1, 2, 1],
      [1, 2, 1, 2, 1],
      [1, 2, 1, 2, 1],
      [1, 1, 1, 2, 1],
    ]),
    0
  );
});

test('T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584)', () =&gt; {
  const dsu = new DisjointSet(5);
  assert.equal(dsu.components, 5);
  assert.equal(dsu.union(0, 1), true);
  assert.equal(dsu.union(1, 2), true);
  assert.equal(dsu.union(0, 2), false);
  assert.equal(dsu.connected(0, 2), true);
  assert.equal(dsu.connected(0, 3), false);
  assert.equal(dsu.components, 3);

  assert.deepEqual(findRedundantCable([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]), [1, 4]);
  assert.deepEqual(findRedundantCable([[1, 2], [1, 3], [2, 3]]), [2, 3]);

  const merged = mergeUserIdentities([
    ['Minh', 'minh1@fpt.edu.vn', 'minh2@fpt.edu.vn'],
    ['Minh', 'minh3@fpt.edu.vn'],
    ['Minh', 'minh2@fpt.edu.vn', 'minh3@fpt.edu.vn'],
    ['Lan', 'lan@fpt.edu.vn'],
  ]);
  assert.deepEqual(merged, [
    ['Lan', 'lan@fpt.edu.vn'],
    ['Minh', 'minh1@fpt.edu.vn', 'minh2@fpt.edu.vn', 'minh3@fpt.edu.vn'],
  ]);

  assert.equal(minCableCostMST([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]), 20);
  assert.equal(minCableCostMST([[3, 12], [-2, 5], [-4, 1]]), 18);
  assert.equal(minCableCostMST([[5, 5]]), 0);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 production incidents to diagnose &amp; fix in Task 5 (Chapter 7: Graphs)
// Run: node --test --test-reporter=spec incident.test.mjs

// --- Incident 7A: Lab station connectivity check returns inconsistent answers ---
export function canReachStationBuggy(n, cables, src, dst) {
  const adj = new Array(n).fill([]);
  for (const [u, v] of cables) {
    adj[u].push(v);
  }
  const seen = new Uint8Array(n);
  const stack = [src];
  seen[src] = 1;
  while (stack.length &gt; 0) {
    const u = stack.pop();
    if (u === dst) return true;
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = 1;
        stack.push(v);
      }
    }
  }
  return false;
}

// --- Incident 7B: Sensor zone scanner inflates queue work and crashes on large rooms ---
export function scanActiveZoneBuggy(grid, sr, sc) {
  const R = grid.length;
  const C = grid[0].length;
  if (grid[sr][sc] !== 1) return { area: 0, enqueueCount: 0 };

  if (R * C &gt; 10000) {
    const visited = new Uint8Array(R * C);
    let area = 0;
    function dfs(r, c) {
      if (r &lt; 0 || r &gt;= R || c &lt; 0 || c &gt;= C) return;
      const id = r * C + c;
      if (visited[id] || grid[r][c] !== 1) return;
      visited[id] = 1;
      area++;
      dfs(r + 1, c);
      dfs(r - 1, c);
      dfs(r, c + 1);
      dfs(r, c - 1);
    }
    dfs(sr, sc);
    return { area, enqueueCount: area };
  }

  const visited = new Uint8Array(R * C);
  const queue = [sr * C + sc];
  let head = 0;
  let area = 0;
  let enqueueCount = 1;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (head &lt; queue.length) {
    const cur = queue[head++];
    if (visited[cur]) continue;
    visited[cur] = 1;
    area++;
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; grid[nr][nc] === 1 &amp;&amp; !visited[nr * C + nc]) {
        queue.push(nr * C + nc);
        enqueueCount++;
      }
    }
  }
  return { area, enqueueCount };
}

// --- Incident 7C: Prerequisite validator rejects valid plans and returns inverted order ---
export function validateAndOrderPlanBuggy(n, prerequisites) {
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [task, prereq] of prerequisites) {
    out[task].push(prereq);
    indeg[prereq]++;
  }

  const visited = new Uint8Array(n);
  function hasCycleDfs(u) {
    visited[u] = 1;
    for (const v of out[u]) {
      if (visited[v]) return true;
      if (hasCycleDfs(v)) return true;
    }
    return false;
  }

  for (let i = 0; i &lt; n; i++) {
    if (!visited[i] &amp;&amp; hasCycleDfs(i)) {
      return { valid: false, order: [] };
    }
  }

  const queue = [];
  for (let i = 0; i &lt; n; i++) if (indeg[i] === 0) queue.push(i);
  const order = [];
  let head = 0;
  while (head &lt; queue.length) {
    const u = queue[head++];
    order.push(u);
    for (const v of out[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return { valid: order.length === n, order };
}

// --- Incident 7D: Hop-limited routing violates hop budget and fails on negative relay adjustment ---
export function routeWithMaxStopsBuggy(n, links, src, dst, maxStops) {
  const INF = 1e15;
  const cost = new Array(n).fill(INF);
  cost[src] = 0;
  for (let round = 0; round &lt;= maxStops; round++) {
    for (const [u, v, w] of links) {
      if (cost[u] + w &lt; cost[v]) {
        cost[v] = cost[u] + w;
      }
    }
  }
  return cost[dst] === INF ? -1 : cost[dst];
}

export function shortestWithAdjustmentBuggy(n, links, src, dst) {
  const INF = 1e15;
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v, w] of links) adj[u].push([v, w]);
  const dist = new Array(n).fill(INF);
  const done = new Uint8Array(n);
  dist[src] = 0;

  for (let iter = 0; iter &lt; n; iter++) {
    let u = -1;
    for (let i = 0; i &lt; n; i++) {
      if (!done[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
    }
    if (u === -1 || dist[u] === INF) break;
    done[u] = 1;
    for (const [v, w] of adj[u]) {
      if (!done[v] &amp;&amp; dist[u] + w &lt; dist[v]) {
        dist[v] = dist[u] + w;
      }
    }
  }
  return dist[dst] === INF ? -1 : dist[dst];
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canReachStationBuggy,
  scanActiveZoneBuggy,
  validateAndOrderPlanBuggy,
  routeWithMaxStopsBuggy,
  shortestWithAdjustmentBuggy,
} from './incident-buggy.mjs';

test('Incident 7A — bidirectional station links stay isolated per component and work in both directions', () =&gt; {
  // Component 1: 0-1-2; Component 2: 3-4
  const cables = [[0, 1], [1, 2], [3, 4]];
  assert.equal(canReachStationBuggy(5, cables, 0, 2), true);
  assert.equal(canReachStationBuggy(5, cables, 2, 0), true);
  assert.equal(canReachStationBuggy(5, cables, 4, 3), true);
  assert.equal(canReachStationBuggy(5, cables, 0, 4), false);
  assert.equal(canReachStationBuggy(5, cables, 3, 1), false);
});

test('Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room', () =&gt; {
  const small = Array.from({ length: 60 }, () =&gt; new Array(60).fill(1));
  const rSmall = scanActiveZoneBuggy(small, 0, 0);
  assert.equal(rSmall.area, 3600);
  assert.equal(rSmall.enqueueCount, 3600);

  const large = Array.from({ length: 250 }, () =&gt; new Array(250).fill(1));
  const rLarge = scanActiveZoneBuggy(large, 0, 0);
  assert.equal(rLarge.area, 62500);
  assert.equal(rLarge.enqueueCount, 62500);
});

test('Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles', () =&gt; {
  // [task, prereq] =&gt; prereq -&gt; task: 0-&gt;1, 0-&gt;2, 1-&gt;4, 2-&gt;4, 4-&gt;5, 2-&gt;3
  const prereqs = [[1, 0], [2, 0], [4, 1], [4, 2], [5, 4], [3, 2]];
  const res = validateAndOrderPlanBuggy(6, prereqs);
  assert.equal(res.valid, true);
  assert.equal(res.order.length, 6);
  const pos = new Map(res.order.map((v, i) =&gt; [v, i]));
  for (const [task, prereq] of prereqs) {
    assert.ok(pos.get(prereq) &lt; pos.get(task), 'prereq ' + prereq + ' must come before ' + task);
  }

  // Real cycle: 0 -&gt; 1 -&gt; 2 -&gt; 0
  const cyc = validateAndOrderPlanBuggy(3, [[1, 0], [2, 1], [0, 2]]);
  assert.equal(cyc.valid, false);
  assert.deepEqual(cyc.order, []);
});

test('Incident 7D — hop-limited router respects maxStops and handles negative relay offset', () =&gt; {
  // 0-&gt;1 (80), 1-&gt;2 (90), 2-&gt;3 (70), 0-&gt;3 (450)
  // maxStops = 1 allows at most 2 edges: 0-&gt;3 (450) is valid; 0-&gt;1-&gt;2-&gt;3 (240) needs 3 edges!
  const links = [[0, 1, 80], [1, 2, 90], [2, 3, 70], [0, 3, 450]];
  assert.equal(routeWithMaxStopsBuggy(4, links, 0, 3, 1), 450);
  assert.equal(routeWithMaxStopsBuggy(4, links, 0, 3, 2), 240);
  assert.equal(routeWithMaxStopsBuggy(4, links, 0, 2, 0), -1);

  // Graph with a negative adjustment edge (no negative cycle):
  // 0-&gt;1 (3), 0-&gt;2 (7), 2-&gt;1 (-5), 1-&gt;3 (2) =&gt; 0-&gt;2-&gt;1-&gt;3 costs 7 + (-5) + 2 = 4 (NOT 3 + 2 = 5)
  const adjLinks = [[0, 1, 3], [0, 2, 7], [2, 1, -5], [1, 3, 2]];
  assert.equal(shortestWithAdjustmentBuggy(4, adjLinks, 0, 3), 4);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential testing (200 seeded trials) &amp; 4 real benchmarks (Task 6)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  buildAdj,
  scanFloorClusters,
  shortestPathUnweighted,
  planLabScheduleKahn,
  detectCycleThreeColor,
  networkLatencyDijkstra,
  DisjointSet,
  minCableCostMST,
} from './lab7.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(s, 1664525) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Task 6A: YOUR O(V^2) array-based Dijkstra referee (Lesson 7.4) ---
function refDijkstraArray(n, edges, src) {
  // TODO: implement the simple O(V^2) array-scan Dijkstra (no MinHeap)
  // Build adjacency list of [v, w] pairs, keep dist[n] filled with Infinity, done = new Uint8Array(n)
  // Set dist[src] = 0; repeat n times: pick unvisited u with smallest dist[u], mark done[u] = 1, relax outgoing edges
  // Return the dist array
  throw new Error('TODO: implement refDijkstraArray');
}

// --- Built-in referees for the other 3 differential checks ---

function refUnweightedDistMatrix(n, edges, src, dst) {
  const mat = Array.from({ length: n }, () =&gt; new Uint8Array(n));
  for (const [u, v] of edges) {
    mat[u][v] = 1;
    mat[v][u] = 1;
  }
  const dist = new Int32Array(n).fill(-1);
  dist[src] = 0;
  const q = [src];
  let head = 0;
  while (head &lt; q.length) {
    const u = q[head++];
    if (u === dst) return dist[u];
    for (let v = 0; v &lt; n; v++) {
      if (mat[u][v] &amp;&amp; dist[v] === -1) {
        dist[v] = dist[u] + 1;
        q.push(v);
      }
    }
  }
  return -1;
}

function refPrimMST(points) {
  const n = points.length;
  if (n &lt;= 1) return 0;
  const inTree = new Uint8Array(n);
  const minCost = new Array(n).fill(Infinity);
  minCost[0] = 0;
  let total = 0;
  for (let step = 0; step &lt; n; step++) {
    let u = -1;
    for (let i = 0; i &lt; n; i++) {
      if (!inTree[i] &amp;&amp; (u === -1 || minCost[i] &lt; minCost[u])) u = i;
    }
    inTree[u] = 1;
    total += minCost[u];
    for (let v = 0; v &lt; n; v++) {
      if (!inTree[v]) {
        const d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);
        if (d &lt; minCost[v]) minCost[v] = d;
      }
    }
  }
  return total;
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  {
    label: 'direct slow edge beaten by 3-hop shortcut',
    n: 4,
    edges: [[0, 3, 50], [0, 1, 5], [1, 2, 6], [2, 3, 7]],
    src: 0,
    dst: 3,
  },
  // TODO: add at least 1 more custom edge case object { label, n, edges, src, dst }
];

function runDiffTests() {
  const rng = makeRng(202607);
  let total = 0;

  // 1. 50 trials: networkLatencyDijkstra (MinHeap) vs refDijkstraArray (O(V^2))
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rng() * 25);
    const eCount = Math.floor(rng() * (n * 3));
    const edges = [];
    for (let i = 0; i &lt; eCount; i++) {
      const u = Math.floor(rng() * n);
      const v = Math.floor(rng() * n);
      const w = Math.floor(rng() * 50);
      edges.push([u, v, w]);
    }
    const src = Math.floor(rng() * n);
    const dst = Math.floor(rng() * n);
    const got = networkLatencyDijkstra(n, edges, src, dst);
    const expectedDist = refDijkstraArray(n, edges, src);
    assert.deepEqual(got.dist, expectedDist, 'Dijkstra mismatch on trial ' + t);
    if (expectedDist[dst] === Infinity) {
      assert.deepEqual(got.pathToDst, []);
    } else {
      assert.equal(got.pathToDst[0], src);
      assert.equal(got.pathToDst[got.pathToDst.length - 1], dst);
    }
    total++;
  }

  // 2. 50 trials: shortestPathUnweighted vs matrix BFS referee
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rng() * 25);
    const eCount = Math.floor(rng() * (n * 2));
    const edges = [];
    for (let i = 0; i &lt; eCount; i++) {
      edges.push([Math.floor(rng() * n), Math.floor(rng() * n)]);
    }
    const src = Math.floor(rng() * n);
    const dst = Math.floor(rng() * n);
    const got = shortestPathUnweighted(n, edges, src, dst);
    const exp = refUnweightedDistMatrix(n, edges, src, dst);
    assert.equal(got.distance, exp, 'BFS mismatch on trial ' + t);
    if (exp === -1) assert.deepEqual(got.path, []);
    else assert.equal(got.path.length, exp + 1);
    total++;
  }

  // 3. 50 trials: planLabScheduleKahn vs detectCycleThreeColor agreement + edge validity
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rng() * 20);
    const makeDag = t % 2 === 0;
    const edges = [];
    const prereqs = [];
    const eCount = Math.floor(rng() * (n * 2));
    for (let i = 0; i &lt; eCount; i++) {
      let u = Math.floor(rng() * n);
      let v = Math.floor(rng() * n);
      if (makeDag) {
        if (u === v) continue;
        if (u &gt; v) {
          const tmp = u;
          u = v;
          v = tmp;
        }
      }
      edges.push([u, v]);
      prereqs.push([v, u]);
    }
    const kahn = planLabScheduleKahn(n, prereqs);
    const dfs = detectCycleThreeColor(n, edges);
    assert.equal(kahn.possible, !dfs.hasCycle, 'Cycle agreement mismatch on trial ' + t);
    if (kahn.possible) {
      const posK = new Map(kahn.order.map((x, i) =&gt; [x, i]));
      const posD = new Map(dfs.topoOrder.map((x, i) =&gt; [x, i]));
      for (const [u, v] of edges) {
        assert.ok(posK.get(u) &lt; posK.get(v));
        assert.ok(posD.get(u) &lt; posD.get(v));
      }
    }
    total++;
  }

  // 4. 50 trials: minCableCostMST (Kruskal + DisjointSet) vs refPrimMST (O(n^2) Prim)
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rng() * 25);
    const points = Array.from({ length: n }, () =&gt; [
      Math.floor(rng() * 201) - 100,
      Math.floor(rng() * 201) - 100,
    ]);
    assert.equal(minCableCostMST(points), refPrimMST(points), 'MST mismatch on trial ' + t);
    total++;
  }

  console.log('DIFF-TEST: ' + total + '/200 PASS (4 algorithms verified against referees)');

  assert.ok(
    CUSTOM_EDGE_CASES.length &gt;= 2,
    'Add at least 1 custom edge case to CUSTOM_EDGE_CASES in bench.mjs'
  );
  for (const tc of CUSTOM_EDGE_CASES) {
    const got = networkLatencyDijkstra(tc.n, tc.edges, tc.src, tc.dst);
    const exp = refDijkstraArray(tc.n, tc.edges, tc.src);
    assert.deepEqual(got.dist, exp, 'Custom edge case failed: ' + tc.label);
  }
  console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

// --- Helpers for Benchmarks ---

function timeMs(fn) {
  const t0 = performance.now();
  const res = fn();
  return { ms: performance.now() - t0, res };
}

function makeSparseGraph(V, rng) {
  const edges = [];
  for (let u = 0; u &lt; V; u++) {
    edges.push([u, (u + 1) % V, 1 + Math.floor(rng() * 50)]);
    for (let k = 0; k &lt; 3; k++) {
      edges.push([u, Math.floor(rng() * V), 1 + Math.floor(rng() * 50)]);
    }
  }
  return edges;
}

function bfsMatrix(V, edges) {
  const mat = new Uint8Array(V * V);
  for (const [u, v] of edges) mat[u * V + v] = 1;
  const seen = new Uint8Array(V);
  const q = new Int32Array(V);
  let head = 0;
  let tail = 0;
  seen[0] = 1;
  q[tail++] = 0;
  while (head &lt; tail) {
    const u = q[head++];
    const row = u * V;
    for (let v = 0; v &lt; V; v++) {
      if (mat[row + v] &amp;&amp; !seen[v]) {
        seen[v] = 1;
        q[tail++] = v;
      }
    }
  }
  return tail;
}

function bfsList(V, edges) {
  const adj = buildAdj(V, edges.map(([u, v]) =&gt; [u, v]), true);
  const seen = new Uint8Array(V);
  const q = new Int32Array(V);
  let head = 0;
  let tail = 0;
  seen[0] = 1;
  q[tail++] = 0;
  while (head &lt; tail) {
    const u = q[head++];
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = 1;
        q[tail++] = v;
      }
    }
  }
  return tail;
}

function bfsMarkOnEnqueue(N) {
  const seen = new Uint8Array(N * N);
  const q = new Int32Array(N * N);
  let head = 0;
  let tail = 0;
  seen[0] = 1;
  q[tail++] = 0;
  let enqueues = 1;
  let maxQ = 1;
  const drs = [1, -1, 0, 0];
  const dcs = [0, 0, 1, -1];
  while (head &lt; tail) {
    const cur = q[head++];
    const r = (cur / N) | 0;
    const c = cur % N;
    for (let d = 0; d &lt; 4; d++) {
      const nr = r + drs[d];
      const nc = c + dcs[d];
      if (nr &gt;= 0 &amp;&amp; nr &lt; N &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; N) {
        const nid = nr * N + nc;
        if (!seen[nid]) {
          seen[nid] = 1;
          q[tail++] = nid;
          enqueues++;
          const sz = tail - head;
          if (sz &gt; maxQ) maxQ = sz;
        }
      }
    }
  }
  return { visited: tail, enqueues, maxQ };
}

function bfsMarkOnDequeue(N) {
  const seen = new Uint8Array(N * N);
  const q = [];
  let head = 0;
  q.push(0);
  let enqueues = 1;
  let maxQ = 1;
  let visited = 0;
  const drs = [1, -1, 0, 0];
  const dcs = [0, 0, 1, -1];
  while (head &lt; q.length) {
    const cur = q[head++];
    if (seen[cur]) continue;
    seen[cur] = 1;
    visited++;
    const r = (cur / N) | 0;
    const c = cur % N;
    for (let d = 0; d &lt; 4; d++) {
      const nr = r + drs[d];
      const nc = c + dcs[d];
      if (nr &gt;= 0 &amp;&amp; nr &lt; N &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; N) {
        const nid = nr * N + nc;
        if (!seen[nid]) {
          q.push(nid);
          enqueues++;
          const sz = q.length - head;
          if (sz &gt; maxQ) maxQ = sz;
        }
      }
    }
  }
  return { visited, enqueues, maxQ };
}

function naiveUnionFindBench(n) {
  const parent = Array.from({ length: n }, (_, i) =&gt; i);
  let hops = 0;
  function find(x) {
    while (parent[x] !== x) {
      x = parent[x];
      hops++;
    }
    return x;
  }
  for (let i = 0; i &lt; n - 1; i++) {
    const ra = find(i);
    const rb = find(i + 1);
    if (ra !== rb) parent[ra] = rb;
  }
  for (let i = 0; i &lt; n; i++) find(i % 2 === 0 ? 0 : n - 1);
  return hops;
}

function optimizedUnionFindBench(n) {
  const dsu = new DisjointSet(n);
  let hops = 0;
  function findCount(x) {
    let r = x;
    while (dsu.parent[r] !== r) {
      r = dsu.parent[r];
      hops++;
    }
    while (x !== r) {
      const next = dsu.parent[x];
      dsu.parent[x] = r;
      x = next;
      hops++;
    }
    return r;
  }
  for (let i = 0; i &lt; n - 1; i++) {
    let ra = findCount(i);
    let rb = findCount(i + 1);
    if (ra !== rb) {
      if (dsu.size[ra] &lt; dsu.size[rb]) {
        const tmp = ra;
        ra = rb;
        rb = tmp;
      }
      dsu.parent[rb] = ra;
      dsu.size[ra] += dsu.size[rb];
    }
  }
  for (let i = 0; i &lt; n; i++) findCount(i % 2 === 0 ? 0 : n - 1);
  return hops;
}

function runBenchmarks() {
  const rng = makeRng(909);

  console.log('');
  console.log('--- Benchmark 1: Adjacency Matrix O(V^2) vs Adjacency List O(V + E) (Lesson 7.1) ---');
  for (const V of [2000, 8000]) {
    const edges = makeSparseGraph(V, rng);
    const tMat = timeMs(() =&gt; bfsMatrix(V, edges));
    const tList = timeMs(() =&gt; bfsList(V, edges));
    assert.equal(tMat.res, V);
    assert.equal(tList.res, V);
    console.log(
      'V=' + String(V).padStart(4) + ' E=' + String(edges.length).padStart(5) +
      ' | cells(mat)=' + (V * V) +
      ' | matrix=' + tMat.ms.toFixed(2) + ' ms' +
      ' | list=' + tList.ms.toFixed(2) + ' ms'
    );
  }

  console.log('');
  console.log('--- Benchmark 2: BFS Mark Timing (400x400) &amp; Recursive DFS Limit (200x200) (Lesson 7.2) ---');
  const tEnq = timeMs(() =&gt; bfsMarkOnEnqueue(400));
  const tDeq = timeMs(() =&gt; bfsMarkOnDequeue(400));
  assert.equal(tEnq.res.visited, 160000);
  assert.equal(tDeq.res.visited, 160000);
  console.log(
    '400x400 mark-on-enqueue | enqueues=' + tEnq.res.enqueues +
    ' | maxQ=' + tEnq.res.maxQ + ' | time=' + tEnq.ms.toFixed(2) + ' ms'
  );
  console.log(
    '400x400 mark-on-dequeue | enqueues=' + tDeq.res.enqueues +
    ' | maxQ=' + tDeq.res.maxQ + ' | time=' + tDeq.ms.toFixed(2) + ' ms'
  );

  const solidGrid = Array.from({ length: 200 }, () =&gt; new Array(200).fill('1'));
  let maxDepth = 0;
  let crashed = false;
  const seenRec = new Uint8Array(200 * 200);
  function recFlood(r, c, depth) {
    if (depth &gt; maxDepth) maxDepth = depth;
    seenRec[r * 200 + c] = 1;
    if (r + 1 &lt; 200 &amp;&amp; !seenRec[(r + 1) * 200 + c]) recFlood(r + 1, c, depth + 1);
    if (r - 1 &gt;= 0 &amp;&amp; !seenRec[(r - 1) * 200 + c]) recFlood(r - 1, c, depth + 1);
    if (c + 1 &lt; 200 &amp;&amp; !seenRec[r * 200 + (c + 1)]) recFlood(r, c + 1, depth + 1);
    if (c - 1 &gt;= 0 &amp;&amp; !seenRec[r * 200 + (c - 1)]) recFlood(r, c - 1, depth + 1);
  }
  try {
    recFlood(0, 0, 1);
  } catch (err) {
    crashed = err instanceof RangeError;
  }
  const tIter = timeMs(() =&gt; scanFloorClusters(solidGrid));
  assert.equal(tIter.res.maxArea, 40000);
  console.log(
    '200x200 solid | recursive-crash=' + crashed +
    ' (depth~' + maxDepth + ')' +
    ' | iterative-DFS=' + tIter.ms.toFixed(2) + ' ms (area=' + tIter.res.maxArea + ')'
  );

  console.log('');
  console.log('--- Benchmark 3: Dijkstra Array O(V^2) vs MinHeap O(E log V) on Sparse Graph (Lesson 7.4) ---');
  for (const V of [2000, 10000]) {
    const edges = makeSparseGraph(V, rng);
    const tArr = timeMs(() =&gt; refDijkstraArray(V, edges, 0));
    const tHeap = timeMs(() =&gt; networkLatencyDijkstra(V, edges, 0, V - 1));
    assert.deepEqual(tHeap.res.dist, tArr.res);
    console.log(
      'V=' + String(V).padStart(5) + ' E=' + String(edges.length).padStart(5) +
      ' | array O(V^2)=' + tArr.ms.toFixed(2) + ' ms' +
      ' | heap O(E log V)=' + tHeap.ms.toFixed(2) + ' ms'
    );
  }

  console.log('');
  console.log('--- Benchmark 4: Union-Find Naive O(n^2) vs Size+Compression O(n alpha(n)) (Lesson 7.4) ---');
  for (const n of [2000, 8000]) {
    const tNaive = timeMs(() =&gt; naiveUnionFindBench(n));
    const tOpt = timeMs(() =&gt; optimizedUnionFindBench(n));
    console.log(
      'n=' + String(n).padStart(4) +
      ' | naive-hops=' + String(tNaive.res).padStart(8) + ' (' + tNaive.ms.toFixed(2) + ' ms)' +
      ' | opt-hops=' + String(tOpt.res).padStart(5) + ' (' + tOpt.ms.toFixed(2) + ' ms)'
    );
  }
}

runDiffTests();
runBenchmarks();
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 7 Notes — Incident Root Causes &amp; Benchmark Takeaways

## 7A
- Root cause &amp; fix (1-2 sentences):

## 7B
- Root cause &amp; fix (1-2 sentences):

## 7C
- Root cause &amp; fix (1-2 sentences):

## 7D
- Root cause &amp; fix (1-2 sentences):

## Benchmark 1
- From V = 2,000 to V = 8,000 (4x vertices), matrix cells jump 16x (4,000,000 -&gt; 64,000,000) while edge count E grows 4x (8,000 -&gt; 32,000). Why does O(V^2) grow much faster than O(V + E), and why is matrix allocation dangerous on API inputs?

## Benchmark 2
- Why does marking on dequeue nearly double enqueueCount on a 400x400 grid, and why does recursive DFS crash on a solid 200x200 grid while iterative DFS finishes cleanly?

## Benchmark 3
- At V = 2,000 vs V = 10,000 on sparse graphs (E = 4V), how do O(V^2) array Dijkstra and O(E log V) heap Dijkstra scale, and when is the array version still acceptable?

## Benchmark 4
- Why does naive Union-Find jump ~32M pointer hops at n = 8,000 while union-by-size + path compression stays near O(n)?
EOF</code></pre>
<p>Move into <code>khoi-dau</code> and run the starter tests once to confirm the harness works (every Task 1–4 test should fail cleanly with <code>Error: TODO</code>):</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab7.test.mjs</code></pre>
<p>Expected starter output (measured on the authoring machine: macOS arm64, Node v26.8.1 — your millisecond timings will differ):</p>
<div class="out">✖ T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists (1.290625ms)
✖ T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997) (0.0945ms)
✖ T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid (0.073667ms)
✖ T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path (0.075209ms)
✖ T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542) (0.068625ms)
✖ T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127) (0.059958ms)
✖ T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow (0.074834ms)
✖ T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle (0.072708ms)
✖ T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802) (0.079166ms)
✖ T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection (0.103458ms)
✖ T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631) (0.072083ms)
✖ T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584) (0.067958ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.062458
…</div>

<h3>🛠 Tasks</h3>
<p>Follow the Chapter 7 Step-0 decision flow before coding any function:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">Name V, E &amp; storage</span><span class="lz-d">Identify vertices, edges, directed vs undirected, weights. Default to adjacency list O(V + E); for grids compute 4/8 neighbors on the fly.</span></div>
<div class="lz-step"><span class="lz-k">Unweighted</span><span class="lz-t">BFS or iterative DFS</span><span class="lz-d">Fewest steps or multi-source spread =&gt; BFS (mark on enqueue). Components or flood fill =&gt; iterative DFS/BFS.</span></div>
<div class="lz-step"><span class="lz-k">Dependencies</span><span class="lz-t">Kahn or 3-color DFS</span><span class="lz-d">Prerequisites, semesters, critical path, safe states =&gt; Kahn. Need the exact directed cycle path =&gt; 3-color DFS.</span></div>
<div class="lz-step"><span class="lz-k">Weighted / Groups</span><span class="lz-t">Dijkstra, BF, or DSU</span><span class="lz-d">Non-negative weights or minimax =&gt; MinHeap Dijkstra. Hop limit or negative edges =&gt; Bellman-Ford. Dynamic groups / MST =&gt; DisjointSet.</span></div>
</div>

<h4>Task 1 — Graph Representation, Iterative Traversal, Degree-Only Shortcut &amp; Implicit Grid (~40 min)</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-1-bieu-dien">Lesson 7.1</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">Lesson 7.5</a> show that half of graph interview bugs happen before the algorithm even starts — aliasing arrays with <code>fill([])</code>, forgetting the reverse edge, allocating O(V^2) memory on client inputs, or mutating a caller's grid. Here you build LabFlow's safe graph foundation.</p>
<p><strong>What to implement in <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>buildAdj(n, edges, directed = false)</code>: reject invalid or oversized <code>n</code> (<code>!Number.isInteger(n) || n &lt; 0 || n &gt; 200000</code>) and out-of-range endpoints with <code>RangeError</code>; allocate <code>n</code> independent lists via <code>Array.from({ length: n }, () =&gt; [])</code>; push <code>u -&gt; v</code> (and <code>v -&gt; u</code> when undirected).</li>
  <li><code>hasPathIterative(n, edges, src, dst)</code> (LC 1971): undirected reachability using an explicit stack and <code>Uint8Array</code> <code>seen</code> marked <em>when pushing</em>, surviving a 25,000-node chain without recursion.</li>
  <li><code>findLabCoordinator(n, trusts)</code> (LC 997): 1-indexed people <code>1..n</code>; maintain only <code>score[i] = indeg - outdeg</code> in an <code>Int32Array(n + 1)</code> without allocating an adjacency list.</li>
  <li><code>scanFloorClusters(grid)</code> (LC 200 + LC 695 + LC 463): scan 4-directional <code>'1'</code> sensor clusters using iterative DFS and a separate <code>Uint8Array(R * C)</code> <code>visited</code> (never mutate <code>grid</code>). For every cell popped from a cluster, each neighbor that is out of bounds or not <code>'1'</code> adds 1 to <code>totalPerimeter</code> (check bounds BEFORE indexing <code>grid[nr][nc]</code>). Return <code>{ count, maxArea, totalPerimeter }</code>.</li>
</ul>
<p>Run Task 1 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1[.]" lab7.test.mjs</code></pre>
<p>Expected output (authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ on your machine):</p>
<div class="out">✔ T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists (1.780458ms)
✔ T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997) (8.27ms)
✔ T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid (0.30475ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.178208</div>
<p><strong>Done when:</strong> all 3 tests <code>T1.1</code>–<code>T1.3</code> pass (<code>pass 3</code>, <code>fail 0</code>), including the 25,000-node chain and non-mutation check on <code>grid</code>.</p>

<h4>Task 2 — Single-Source BFS, Multi-Source Spread, Reverse Border Walk &amp; Implicit States (~45 min)</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Lesson 7.2</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">Lesson 7.5</a> prove that one BFS skeleton — a queue with a <code>head</code> index (from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Lesson 3.2</a>) plus marking on enqueue — solves five distinct interview archetypes once you pick the right starting frontier.</p>
<p><strong>What to implement in <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>shortestPathUnweighted(n, edges, src, dst)</code>: undirected BFS with a <code>head</code> index (no <code>Array.shift()</code>), <code>dist</code> and <code>parent</code> arrays initialized to <code>-1</code>; mark <code>dist[v]</code> on enqueue and walk <code>parent</code> back from <code>dst</code> to return <code>{ distance, path }</code>.</li>
  <li><code>alertSpreadTime(grid)</code> (LC 994): multi-source BFS on a copied grid (do not mutate input). Seed layer 0 with every <code>2</code> cell, count initial <code>1</code> cells, expand layer by layer with a <code>next</code> array, and return minimum minutes or <code>-1</code> if any <code>1</code> remains unreachable.</li>
  <li><code>distanceToNearestExit(grid)</code> (LC 542): seed BFS queue with every <code>0</code> cell at distance <code>0</code> and compute the shortest 4-dir distance for every cell in O(R*C).</li>
  <li><code>dualZoneCoverage(heights)</code> (LC 417): run two reverse BFS passes — one starting from the top/left border (Zone A) and one from the bottom/right border (Zone B) — stepping only uphill (<code>heights[nr][nc] &gt;= heights[r][c]</code>). Return sorted <code>[r, c]</code> cells reached by both passes.</li>
  <li><code>minConfigMutations(start, target, bank)</code> (LC 127): put <code>bank</code> into a <code>Set</code>, generate 26 lowercase single-character neighbors at each of the <code>L</code> positions (O(N * 26 * L) instead of O(N^2 * L)), delete from the <code>Set</code> when enqueuing, and return total states in the shortest chain (or <code>0</code>).</li>
</ul>
<p>Run Task 2 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2[.]" lab7.test.mjs</code></pre>
<p>Expected output (authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ):</p>
<div class="out">✔ T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path (1.003083ms)
✔ T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542) (1.51325ms)
✔ T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127) (0.442166ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.316291</div>
<p><strong>Done when:</strong> all 3 tests <code>T2.1</code>–<code>T2.3</code> pass (<code>pass 3</code>, <code>fail 0</code>), leaving input grids unmodified.</p>

<h4>Task 3 — Topological Sort (Kahn), 3-Color Cycle Extraction, Critical Path &amp; Safe States (~40 min)</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">Lesson 7.3</a> connects Course Schedule II (LC 210), FPTU's real Software Engineering prerequisite graph, CT Work's <code>criticalPath</code> in <code>planning.service.ts</code>, and 3-color cycle detection in <code>sqlDesign/layout.ts</code>. Knowing when Kahn beats DFS (layers, no recursion, shadow detection) and when 3-color DFS beats Kahn (printing the exact cycle) is a staple backend interview follow-up.</p>
<p><strong>What to implement in <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>planLabScheduleKahn(n, prerequisites)</code> (LC 210 + semesters): pay close attention to edge direction — <code>[task, prereq]</code> means <code>prereq -&gt; task</code>. Process zero-indegree nodes layer by layer to count minimum <code>semesters</code>. If <code>order.length &lt; n</code>, return <code>{ possible: false, order: [], semesters: -1, stuck }</code> where <code>stuck</code> lists every unplaced node sorted ascending (both the cycle and its downstream shadow).</li>
  <li><code>detectCycleThreeColor(n, edges)</code>: directed edges <code>[u, v]</code> mean <code>u -&gt; v</code>. Maintain <code>color</code> (<code>0 = WHITE</code>, <code>1 = GRAY</code>, <code>2 = BLACK</code>) and an active <code>pathStack</code>. An edge to a <code>GRAY</code> node closes a cycle — slice <code>pathStack</code> from <code>v</code> and append <code>v</code> to return <code>{ hasCycle: true, cycle, topoOrder: [] }</code>. On a DAG, reverse post-order finish times to return a valid <code>topoOrder</code>.</li>
  <li><code>projectCriticalPath(durations, deps)</code> (CT Work <code>criticalPath</code> / LC 2050): run Kahn while propagating <code>earliestFinish[v] = Math.max(earliestFinish[v], earliestFinish[u] + durations[v])</code>. Nodes blocked by a cycle must not hang — set their finish time to <code>-1</code>, list them in <code>blockedByCycle</code>, and compute <code>totalHours</code> across completed tasks.</li>
  <li><code>findSafeEndpoints(adj)</code> (LC 802): reverse all directed edges, track each node's original <code>outdeg</code>, and run Kahn starting from terminal nodes (<code>outdeg === 0</code>). Return all safe nodes in ascending order.</li>
</ul>
<p>Run Task 3 tests:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3[.]" lab7.test.mjs</code></pre>
<p>Expected output (authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ):</p>
<div class="out">✔ T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow (1.140584ms)
✔ T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle (0.267709ms)
✔ T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802) (0.249458ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.906792</div>
<p><strong>Done when:</strong> all 3 tests <code>T3.1</code>–<code>T3.3</code> pass (<code>pass 3</code>, <code>fail 0</code>), including diamond DAG acceptance and exact cycle extraction.</p>

<h4>Task 4 — Weighted Shortest Paths (Dijkstra, Bellman-Ford, Minimax) &amp; Union-Find / MST (~45 min)</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">Lesson 7.4</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">Lesson 7.5</a> show what happens once edges carry latency, cost, height jumps, or dynamic group merges. A single negative weight or hop constraint invalidates Dijkstra, while missing union-by-size or iterative path compression degrades Union-Find from near O(1) to O(n) per query. Notice <code>MinHeap</code> from <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Lesson 6.1</a> is already provided at the top of <code>khoi-dau/lab7.mjs</code> so you can focus 100% on graph logic.</p>
<p><strong>What to implement in <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>networkLatencyDijkstra(n, edges, src, dst)</code> (LC 743 + path reconstruction): validate every weight <code>w &gt;= 0</code> (throw <code>RangeError</code> if negative), run <code>MinHeap</code> Dijkstra with lazy deletion (<code>if (d &gt; dist[u]) continue</code>), maintain <code>parent[]</code>, and return <code>{ dist, allReached, maxReachableDelay, pathToDst }</code>.</li>
  <li><code>cheapestRouteWithinStops(n, flights, src, dst, k)</code> (LC 787): reject <code>k &lt; 0</code> with <code>RangeError</code>; run Bellman-Ford for <code>k + 1</code> rounds, relaxing from previous-round <code>cost</code> into a fresh copy <code>next = cost.slice()</code> every round so one round never chains two edges.</li>
  <li><code>minEffortPath(heights)</code> (LC 1631): grid Dijkstra where edge cost is <code>Math.abs(heights[nr][nc] - heights[r][c])</code> and path cost combines with <code>Math.max(effort, step)</code> (valid because effort never decreases when extending a path).</li>
  <li><code>DisjointSet</code>: store <code>this.parent</code>, <code>this.size</code>, and <code>this.components</code>; implement <em>iterative 2-pass path compression</em> in <code>find(x)</code> (no recursion) and <em>union by size</em> in <code>union(a, b)</code>.</li>
  <li>Three DSU applications: <code>findRedundantCable(edges)</code> (LC 684 — first 1-indexed edge whose <code>union</code> returns <code>false</code>), <code>mergeUserIdentities(accounts)</code> (LC 721 — transitive email merge using verified emails, sorted output), and <code>minCableCostMST(points)</code> (LC 1584 — Kruskal: build Manhattan edges, sort ascending, accept via <code>DisjointSet</code> until <code>n - 1</code> edges picked).</li>
</ul>
<p>Run Task 4 tests (and then the full 12-test suite):</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4[.]" lab7.test.mjs</code></pre>
<p>Expected output (authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ):</p>
<div class="out">✔ T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection (1.219958ms)
✔ T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631) (0.299625ms)
✔ T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584) (0.359958ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.852333</div>
<p><strong>Done when:</strong> <code>T4.1</code>–<code>T4.3</code> pass, and running <code>node --test --test-reporter=spec lab7.test.mjs</code> reports <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Task 5 — Production Incident Drill: Reproduce, Diagnose &amp; Patch 4 Bugs in <code>incident-buggy.mjs</code> (~30 min)</h4>
<p><strong>Why this task matters:</strong> Diagnosing silent graph bugs in existing production code is the #1 skill tested during OJT and backend code reviews. Four LabFlow helpers in <code>khoi-dau/incident-buggy.mjs</code> are broken in ways taken directly from real pitfalls in Lessons 7.1–7.4.</p>
<p><strong>Step 1 — Reproduce all 4 failures first:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Expected failing output before your patches (authoring machine macOS arm64, Node v26.8.1 — millisecond timings and the <code>file:///.../khoi-dau/incident.test.mjs</code> file path will differ on your machine):</p>
<div class="out">✖ Incident 7A — bidirectional station links stay isolated per component and work in both directions (1.048042ms)
✖ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (3.319125ms)
✖ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.231875ms)
✖ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.131458ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.687375

✖ failing tests:

test at incident.test.mjs:11:1
✖ Incident 7A — bidirectional station links stay isolated per component and work in both directions (1.048042ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  false !== true
…
✖ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (3.319125ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  7081 !== 3600
  
      at TestContext.&lt;anonymous&gt; (file:///.../khoi-dau/incident.test.mjs:25:10)
…
✖ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.231875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  false !== true
  
      at TestContext.&lt;anonymous&gt; (file:///.../khoi-dau/incident.test.mjs:37:10)
…
✖ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.131458ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  240 !== 450
  
      at TestContext.&lt;anonymous&gt; (file:///.../khoi-dau/incident.test.mjs:54:10)
…</div>
<p><strong>Step 2 — Diagnose and fix all 4 incidents in <code>khoi-dau/incident-buggy.mjs</code>:</strong></p>
<ol>
  <li><strong>Incident 7A (<code>canReachStationBuggy</code> — Lesson 7.1):</strong> Unrelated lab components merge together and reverse station queries return <code>false</code>. Inspect how <code>adj</code> is allocated and how bidirectional cables are stored (the exact bug behind one-way <code>Friendship</code> queries in <code>cuongthai.com</code>).</li>
  <li><strong>Incident 7B (<code>scanActiveZoneBuggy</code> — Lesson 7.2):</strong> On a 60x60 room, <code>enqueueCount</code> hits <code>7081</code> instead of <code>3600</code>; on a 250x250 room, the scanner crashes with <code>RangeError: Maximum call stack size exceeded</code>. Unify both branches into one iterative BFS that marks <code>visited</code> <em>when enqueuing</em>.</li>
  <li><strong>Incident 7C (<code>validateAndOrderPlanBuggy</code> — Lesson 7.3):</strong> A valid 6-task diamond DAG is rejected as cyclic, and even acyclic chains come out in inverted order. Fix both the edge direction of <code>[task, prereq]</code> and the 2-color cycle check (upgrade to 3-color WHITE/GRAY/BLACK).</li>
  <li><strong>Incident 7D (<code>routeWithMaxStopsBuggy</code> &amp; <code>shortestWithAdjustmentBuggy</code> — Lesson 7.4):</strong> With <code>maxStops = 1</code>, the router returns <code>240</code> (a 3-edge route!) instead of <code>450</code>; and on a network with a <code>-5</code> adjustment link, the shortest route returns <code>5</code> instead of <code>4</code>. Fix per-round array copying in Bellman-Ford and switch the negative-adjustment router from settled Dijkstra to Bellman-Ford.</li>
</ol>
<p><strong>Step 3 — Re-run incident tests and record root causes in <code>khoi-dau/NOTES.md</code> (<code>## 7A</code>–<code>## 7D</code>):</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Expected output after all 4 patches (authoring machine macOS arm64, Node v26.8.1 — millisecond values will differ):</p>
<div class="out">✔ Incident 7A — bidirectional station links stay isolated per component and work in both directions (0.546084ms)
✔ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (9.207417ms)
✔ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.6425ms)
✔ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.161083ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 79.121291</div>
<p><strong>Done when:</strong> <code>incident.test.mjs</code> reports <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, and sections <code>## 7A</code>–<code>## 7D</code> in <code>khoi-dau/NOTES.md</code> each explain the root cause and fix in 1–2 sentences.</p>

<h4>Task 6 — Differential Testing (200 Seeded Trials) &amp; 4 Real Benchmarks (~25 min)</h4>
<p><strong>Why this task matters:</strong> Small hand-crafted tests miss subtle graph edge cases (parallel edges, zero-weight shortcuts, self-loops, disconnected nodes). Running your optimized algorithms against simple brute-force referees across 200 seeded graphs proves correctness, while the 4 benchmarks let you observe the exact scaling walls of Chapter 7 on your own CPU.</p>
<p><strong>What to edit in <code>khoi-dau/bench.mjs</code>:</strong></p>
<ol>
  <li><strong>Task 6A:</strong> Implement <code>refDijkstraArray(n, edges, src)</code> using the simple O(V^2) array-scan Dijkstra (no <code>MinHeap</code> — Lesson 7.4). It will verify your <code>MinHeap</code> <code>networkLatencyDijkstra</code> across 50 random weighted graphs and power Benchmark 3.</li>
  <li><strong>Task 6B:</strong> Add at least 1 custom edge case object <code>{ label, n, edges, src, dst }</code> to <code>CUSTOM_EDGE_CASES</code> (for example: parallel edges with a 0-weight shortcut, or an unreachable destination in a disconnected component). <code>runDiffTests()</code> enforces <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>.</li>
</ol>
<p>Run the verification and benchmark suite:</p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p>Expected output (measured on the authoring machine: macOS arm64, Node v26.8.1 — your millisecond timings and recursive crash depth <code>depth~…</code>, around 7–8 thousand frames depending on machine, will differ; for Benchmark 1 focus on the deterministic 16x jump in matrix cells <code>4,000,000 -&gt; 64,000,000</code> vs 4x edge growth <code>8,000 -&gt; 32,000</code> rather than millisecond ratios, alongside deterministic <code>DIFF-TEST</code>, <code>enqueues</code>, <code>maxQ</code>, and <code>naive-hops</code>/<code>opt-hops</code>):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Adjacency Matrix O(V^2) vs Adjacency List O(V + E) (Lesson 7.1) ---
V=2000 E= 8000 | cells(mat)=4000000 | matrix=8.12 ms | list=2.05 ms
V=8000 E=32000 | cells(mat)=64000000 | matrix=115.41 ms | list=23.02 ms

--- Benchmark 2: BFS Mark Timing (400x400) &amp; Recursive DFS Limit (200x200) (Lesson 7.2) ---
400x400 mark-on-enqueue | enqueues=160000 | maxQ=400 | time=4.23 ms
400x400 mark-on-dequeue | enqueues=319201 | maxQ=799 | time=6.82 ms
200x200 solid | recursive-crash=true (depth~7756) | iterative-DFS=6.62 ms (area=40000)

--- Benchmark 3: Dijkstra Array O(V^2) vs MinHeap O(E log V) on Sparse Graph (Lesson 7.4) ---
V= 2000 E= 8000 | array O(V^2)=7.45 ms | heap O(E log V)=3.14 ms
V=10000 E=40000 | array O(V^2)=361.06 ms | heap O(E log V)=9.01 ms

--- Benchmark 4: Union-Find Naive O(n^2) vs Size+Compression O(n alpha(n)) (Lesson 7.4) ---
n=2000 | naive-hops= 1999000 (6.65 ms) | opt-hops= 5996 (0.56 ms)
n=8000 | naive-hops=31996000 (103.01 ms) | opt-hops=23996 (1.13 ms)</div>
<p>Finally, run the full 16-test verification command and complete sections <code>## Benchmark 1</code>–<code>## Benchmark 4</code> in <code>khoi-dau/NOTES.md</code>:</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab7.test.mjs incident.test.mjs</code></pre>
<p><strong>Done when:</strong> <code>node bench.mjs</code> exits with code 0 printing <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), and all 4 benchmark blocks; the combined test run reports <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>; and <code>khoi-dau/NOTES.md</code> is filled in.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Marking BFS visited on dequeue instead of enqueue, or aliasing lists with <code>new Array(n).fill([])</code>.</strong> Both bugs pass naive small-graph checks yet corrupt production services: <code>fill([])</code> hands every vertex the exact same array reference (silently merging disconnected clusters), while late BFS marking pushes every grid cell nearly twice (<code>319,201</code> vs <code>160,000</code> on a 400x400 grid — and up to O(E) on dense graphs). Always allocate with <code>Array.from({ length: n }, () =&gt; [])</code> and set <code>visited[nid] = 1</code> at the exact line you enqueue or push.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Detecting directed cycles with a 2-color visited set, or flipping <code>[task, prereq]</code> edges.</strong> In a directed graph, reaching an already-visited node is NOT a cycle if that node has already finished (a diamond DAG like <code>0 -&gt; 1 -&gt; 4</code> and <code>0 -&gt; 2 -&gt; 4</code> visits node 4 twice cleanly). Only an edge into a <code>GRAY</code> ancestor currently on the active DFS stack closes a cycle. Similarly, flipping <code>[task, prereq]</code> into <code>task -&gt; prereq</code> still detects cycles accurately (so Course Schedule I passes!) while returning a completely backward schedule for Course Schedule II.</p></div>
<ul>
  <li><strong>Symptom:</strong> Recursive grid DFS crashes with <code>RangeError: Maximum call stack size exceeded</code> on an all-land 200x200 room.<br><strong>Cause:</strong> A solid grid makes DFS snake cell by cell to depth R*C — around 7–8 thousand frames (varies by machine) already blows V8's default call stack.<br><strong>Fix:</strong> Replace recursion with an explicit stack or queue on the heap (encoding each cell as integer <code>r * C + c</code>).</li>
  <li><strong>Symptom:</strong> <code>cheapestRouteWithinStops</code> returns a cheaper price that uses more than <code>k + 1</code> flights.<br><strong>Cause:</strong> Relaxing edges in place lets an update made to node <code>u</code> in round <code>r</code> immediately flow into node <code>v</code> during the same round <code>r</code>.<br><strong>Fix:</strong> Copy <code>const next = cost.slice()</code> at the start of every round, read from <code>cost[u]</code>, and write only to <code>next[v]</code>.</li>
  <li><strong>Symptom:</strong> <code>networkLatencyDijkstra</code> silently produces wrong distances on a graph with one negative edge, or spins slowly on dense graphs.<br><strong>Cause:</strong> Dijkstra's greedy settlement invariant breaks when any weight is negative (requiring Bellman-Ford); and omitting <code>if (d &gt; dist[u]) continue</code> re-relaxes stale heap entries.<br><strong>Fix:</strong> Validate <code>w &gt;= 0</code> at the API boundary, keep the stale-entry check, and switch to Bellman-Ford whenever negative weights are legal.</li>
  <li><strong>Symptom:</strong> <code>DisjointSet</code> takes hundreds of milliseconds on 8,000 sequential unions and finds.<br><strong>Cause:</strong> Naive union builds a linked-list chain of depth <code>n</code>, turning each <code>find</code> into O(n) (or crashing with stack overflow if <code>find</code> is recursive).<br><strong>Fix:</strong> Attach the smaller tree under the larger root (union by size) and use iterative 2-pass path compression in <code>find(x)</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only when stuck.</p>
<details><summary>Hint 1 — Mental model &amp; Step 0 checklist (direction, frontier, and data structures)</summary>
<ul>
  <li><strong>Task 1:</strong> Encode every grid cell <code>(r, c)</code> as <code>r * C + c</code> so <code>visited</code> is a flat <code>Uint8Array(R * C)</code> and your stack holds plain integers. In <code>scanFloorClusters</code>, when you check all 4 neighbors of a popped land cell, any neighbor that fails bounds OR is not <code>'1'</code> contributes exactly <code>+1</code> to <code>totalPerimeter</code>.</li>
  <li><strong>Task 2:</strong> In <code>alertSpreadTime</code> and <code>distanceToNearestExit</code>, push <em>all</em> sources into the queue before the while loop starts. In <code>dualZoneCoverage</code>, reverse the flow: walk uphill (<code>heights[nr][nc] &gt;= heights[r][c]</code>) starting from the border cells. In <code>minConfigMutations</code>, never compare all pairs of words — loop over position <code>0..L-1</code> and letters <code>a..z</code>.</li>
  <li><strong>Task 3:</strong> Write <code>// [task, prereq] =&gt; prereq -&gt; task</code> right above your loop in <code>planLabScheduleKahn</code>. For <code>findSafeEndpoints</code>, flip every edge <code>u -&gt; v</code> into <code>rev[v].push(u)</code> and count original <code>outdeg[u] = adj[u].length</code>; nodes with <code>outdeg === 0</code> are your starting queue.</li>
  <li><strong>Task 4:</strong> In <code>networkLatencyDijkstra</code>, push <code>[0, src]</code> into <code>new MinHeap((a, b) =&gt; a[0] - b[0])</code> and always guard with <code>if (d &gt; dist[u]) continue</code>. In <code>minEffortPath</code>, change only the relaxation formula from <code>d + w</code> to <code>Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]))</code>.</li>
</ul>
</details>
<details><summary>Hint 2 — Key invariants for tricky functions (3-color cycle extraction, critical path, DSU)</summary>
<ul>
  <li><strong>Exact cycle extraction in <code>detectCycleThreeColor</code>:</strong> Keep <code>pathStack = []</code> and <code>posInStack = new Int32Array(n).fill(-1)</code>. When entering <code>u</code>, set <code>color[u] = 1</code>, <code>posInStack[u] = pathStack.length</code>, <code>pathStack.push(u)</code>. If an outgoing edge hits <code>v</code> with <code>color[v] === 1</code>, the exact cycle is <code>pathStack.slice(posInStack[v]).concat([v])</code>! When leaving <code>u</code>, pop <code>pathStack</code>, reset <code>posInStack[u] = -1</code>, set <code>color[u] = 2</code>, and push <code>u</code> to <code>finishOrder</code>.</li>
  <li><strong>Cycle-safe <code>projectCriticalPath</code>:</strong> Initialize <code>earliestFinish[i] = durations[i]</code> for every <code>indeg[i] === 0</code> node (and <code>-1</code> for all others). Whenever Kahn processes <code>u -&gt; v</code>, update <code>earliestFinish[v] = Math.max(earliestFinish[v], earliestFinish[u] + durations[v])</code> BEFORE decrementing <code>indeg[v]</code>. After the queue empties, any node with <code>!placed[i]</code> is blocked by a cycle: force <code>earliestFinish[i] = -1</code> and push <code>i</code> to <code>blockedByCycle</code>.</li>
  <li><strong>Iterative 2-pass <code>DisjointSet.find(x)</code>:</strong> Pass 1: <code>let root = x; while (this.parent[root] !== root) root = this.parent[root];</code>. Pass 2: <code>while (x !== root) { const next = this.parent[x]; this.parent[x] = root; x = next; } return root;</code>. Zero recursion, immune to stack overflow.</li>
  <li><strong><code>mergeUserIdentities</code>:</strong> Assign each unique email an integer id <code>0..M-1</code> and record its owner name. For each account, union <code>emailId(acc[1])</code> with <code>emailId(acc[2..k])</code>. Then group all emails by <code>dsu.find(id)</code>, sort each group's emails, prepend the name, and sort the final list by name then first email.</li>
</ul>
</details>
<details><summary>Hint 3 — Near-solution skeletons for Incidents 7A–7D and Task 6 referee</summary>
<pre><code class="language-javascript">// Incident 7A: allocate independent arrays + add both directions
const adj = Array.from({ length: n }, () =&gt; []);
for (const [u, v] of cables) { adj[u].push(v); adj[v].push(u); }

// Incident 7B: single iterative BFS, mark visited[nid] = 1 WHEN ENQUEUING
visited[startId] = 1;
queue[tail++] = startId;
// inside neighbor loop:
if (!visited[nid]) { visited[nid] = 1; queue[tail++] = nid; enqueueCount++; }

// Incident 7C: prereq -&gt; task + 3-color DFS (0=WHITE, 1=GRAY, 2=BLACK)
out[prereq].push(task);
indeg[task]++;
// inside DFS: color[u] = 1; if (color[v] === 1) return true; ... color[u] = 2;

// Incident 7D: copy cost array each round; Bellman-Ford for negative edge
const next = cost.slice();
if (cost[u] &lt; INF &amp;&amp; cost[u] + w &lt; next[v]) next[v] = cost[u] + w;
cost = next;

// Task 6A referee: O(V^2) array-scan Dijkstra
for (let step = 0; step &lt; n; step++) {
  let u = -1;
  for (let i = 0; i &lt; n; i++) if (!done[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
  if (u === -1 || dist[u] === Infinity) break;
  done[u] = 1;
  for (const [v, w] of adj[u]) if (dist[u] + w &lt; dist[v]) dist[v] = dist[u] + w;
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td><strong>Task 1 — Representation &amp; Implicit Grid</strong> (<code>buildAdj</code>, <code>hasPathIterative</code>, <code>findLabCoordinator</code>, <code>scanFloorClusters</code>)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T1[.]" lab7.test.mjs</code> passes 3/3 (including 25,000-node chain and non-mutated grid).</td></tr>
<tr><td><strong>Task 2 — BFS Archetypes</strong> (<code>shortestPathUnweighted</code>, <code>alertSpreadTime</code>, <code>distanceToNearestExit</code>, <code>dualZoneCoverage</code>, <code>minConfigMutations</code>)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T2[.]" lab7.test.mjs</code> passes 3/3 with head-pointer BFS and 26*L neighbor generation.</td></tr>
<tr><td><strong>Task 3 — Topo Sort &amp; Cycles</strong> (<code>planLabScheduleKahn</code>, <code>detectCycleThreeColor</code>, <code>projectCriticalPath</code>, <code>findSafeEndpoints</code>)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T3[.]" lab7.test.mjs</code> passes 3/3 (diamond DAG, exact cycle path, cycle-safe critical path, safe states).</td></tr>
<tr><td><strong>Task 4 — Weighted Shortest Paths &amp; DSU</strong> (<code>networkLatencyDijkstra</code>, <code>cheapestRouteWithinStops</code>, <code>minEffortPath</code>, <code>DisjointSet</code> + 3 apps)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T4[.]" lab7.test.mjs</code> passes 3/3 (negative weight throws <code>RangeError</code>, iterative <code>find</code>, Kruskal MST).</td></tr>
<tr><td><strong>Task 5 — 4 Production Incidents Patched &amp; Documented</strong></td><td>2</td><td><code>node --test incident.test.mjs</code> passes 4/4 AND <code>khoi-dau/NOTES.md</code> explains root cause + fix for <code>7A</code>–<code>7D</code>.</td></tr>
<tr><td><strong>Task 6 — 200 Differential Trials, Custom Edge Cases &amp; 4 Benchmarks</strong></td><td>2</td><td><code>node bench.mjs</code> prints <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), all 4 benchmarks, AND <code>NOTES.md</code> covers Benchmarks 1–4.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Combined run <code>node --test --test-reporter=spec lab7.test.mjs incident.test.mjs</code> reports <code>16/16 pass</code> and <code>node bench.mjs</code> exits 0.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Complete reference solution for Tasks 1–4 (<code>lab7.mjs</code>):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 7: Graphs)
// Run tests: node --test --test-reporter=spec lab7.test.mjs

// --- Helper from Chapter 6 (Lesson 6.1) for Dijkstra in Task 4 ---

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
        let smallest = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[smallest]) &lt; 0) smallest = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[smallest]) &lt; 0) smallest = r;
        if (smallest === i) break;
        const tmp = a[i];
        a[i] = a[smallest];
        a[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  }
}

// --- Task 1: Graph Representation, Iterative Traversal, Degree &amp; Implicit Grid (Lessons 7.1 &amp; 7.5) ---

export function buildAdj(n, edges, directed = false) {
  if (!Number.isInteger(n) || n &lt; 0 || n &gt; 200000) {
    throw new RangeError('n must be an integer in [0, 200000]');
  }
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v] of edges) {
    if (!Number.isInteger(u) || !Number.isInteger(v) || u &lt; 0 || u &gt;= n || v &lt; 0 || v &gt;= n) {
      throw new RangeError('Edge endpoint out of bounds: [' + u + ', ' + v + ']');
    }
    adj[u].push(v);
    if (!directed) adj[v].push(u);
  }
  return adj;
}

export function hasPathIterative(n, edges, src, dst) {
  const adj = buildAdj(n, edges, false);
  if (!Number.isInteger(src) || !Number.isInteger(dst) || src &lt; 0 || src &gt;= n || dst &lt; 0 || dst &gt;= n) {
    throw new RangeError('src/dst out of bounds');
  }
  if (src === dst) return true;
  const seen = new Uint8Array(n);
  const stack = [src];
  seen[src] = 1;
  while (stack.length &gt; 0) {
    const u = stack.pop();
    for (const v of adj[u]) {
      if (v === dst) return true;
      if (!seen[v]) {
        seen[v] = 1;
        stack.push(v);
      }
    }
  }
  return false;
}

export function findLabCoordinator(n, trusts) {
  if (!Number.isInteger(n) || n &lt; 1) {
    throw new RangeError('n must be &gt;= 1');
  }
  const score = new Int32Array(n + 1);
  for (const [a, b] of trusts) {
    score[a]--;
    score[b]++;
  }
  for (let i = 1; i &lt;= n; i++) {
    if (score[i] === n - 1) return i;
  }
  return -1;
}

export function scanFloorClusters(grid) {
  const R = grid.length;
  if (R === 0) return { count: 0, maxArea: 0, totalPerimeter: 0 };
  const C = grid[0].length;
  const visited = new Uint8Array(R * C);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let count = 0;
  let maxArea = 0;
  let totalPerimeter = 0;

  for (let sr = 0; sr &lt; R; sr++) {
    for (let sc = 0; sc &lt; C; sc++) {
      const startId = sr * C + sc;
      if (grid[sr][sc] !== '1' || visited[startId]) continue;
      count++;
      let area = 0;
      const stack = [startId];
      visited[startId] = 1;

      while (stack.length &gt; 0) {
        const cur = stack.pop();
        area++;
        const r = (cur / C) | 0;
        const c = cur % C;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr &lt; 0 || nr &gt;= R || nc &lt; 0 || nc &gt;= C || grid[nr][nc] !== '1') {
            totalPerimeter++;
          } else {
            const nid = nr * C + nc;
            if (!visited[nid]) {
              visited[nid] = 1;
              stack.push(nid);
            }
          }
        }
      }
      if (area &gt; maxArea) maxArea = area;
    }
  }
  return { count, maxArea, totalPerimeter };
}

// --- Task 2: Single-Source &amp; Multi-Source BFS, Reverse Boundary &amp; Implicit States (Lessons 7.2 &amp; 7.5) ---

export function shortestPathUnweighted(n, edges, src, dst) {
  const adj = buildAdj(n, edges, false);
  if (src === dst) return { distance: 0, path: [src] };

  const dist = new Int32Array(n).fill(-1);
  const parent = new Int32Array(n).fill(-1);
  const queue = [src];
  let head = 0;
  dist[src] = 0;

  while (head &lt; queue.length) {
    const u = queue[head++];
    if (u === dst) break;
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        parent[v] = u;
        queue.push(v);
      }
    }
  }

  if (dist[dst] === -1) return { distance: -1, path: [] };
  const path = [];
  for (let cur = dst; cur !== -1; cur = parent[cur]) path.push(cur);
  path.reverse();
  return { distance: dist[dst], path };
}

export function alertSpreadTime(grid) {
  const R = grid.length;
  if (R === 0) return 0;
  const C = grid[0].length;
  const state = grid.map((row) =&gt; row.slice());
  let layer = [];
  let normalCount = 0;

  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (state[r][c] === 2) layer.push(r * C + c);
      else if (state[r][c] === 1) normalCount++;
    }
  }
  if (normalCount === 0) return 0;

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;
  while (layer.length &gt; 0 &amp;&amp; normalCount &gt; 0) {
    const next = [];
    for (const cur of layer) {
      const r = (cur / C) | 0;
      const c = cur % C;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; state[nr][nc] === 1) {
          state[nr][nc] = 2;
          normalCount--;
          next.push(nr * C + nc);
        }
      }
    }
    if (next.length &gt; 0) minutes++;
    layer = next;
  }

  return normalCount === 0 ? minutes : -1;
}

export function distanceToNearestExit(grid) {
  const R = grid.length;
  if (R === 0) return [];
  const C = grid[0].length;
  const dist = Array.from({ length: R }, () =&gt; new Array(C).fill(-1));
  const queue = [];
  let head = 0;

  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (grid[r][c] === 0) {
        dist[r][c] = 0;
        queue.push(r * C + c);
      }
    }
  }

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (head &lt; queue.length) {
    const cur = queue[head++];
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        queue.push(nr * C + nc);
      }
    }
  }
  return dist;
}

export function dualZoneCoverage(heights) {
  const R = heights.length;
  if (R === 0) return [];
  const C = heights[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function bfsFromStarts(starts) {
    const seen = new Uint8Array(R * C);
    const queue = [];
    let head = 0;
    for (const id of starts) {
      if (!seen[id]) {
        seen[id] = 1;
        queue.push(id);
      }
    }
    while (head &lt; queue.length) {
      const cur = queue[head++];
      const r = (cur / C) | 0;
      const c = cur % C;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C) {
          const nid = nr * C + nc;
          if (!seen[nid] &amp;&amp; heights[nr][nc] &gt;= heights[r][c]) {
            seen[nid] = 1;
            queue.push(nid);
          }
        }
      }
    }
    return seen;
  }

  const zoneAStarts = [];
  const zoneBStarts = [];
  for (let c = 0; c &lt; C; c++) {
    zoneAStarts.push(c);
    zoneBStarts.push((R - 1) * C + c);
  }
  for (let r = 0; r &lt; R; r++) {
    zoneAStarts.push(r * C);
    zoneBStarts.push(r * C + (C - 1));
  }

  const reachA = bfsFromStarts(zoneAStarts);
  const reachB = bfsFromStarts(zoneBStarts);
  const both = [];
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      const id = r * C + c;
      if (reachA[id] &amp;&amp; reachB[id]) both.push([r, c]);
    }
  }
  return both;
}

export function minConfigMutations(start, target, bank) {
  if (start === target) return 1;
  const dict = new Set(bank);
  if (!dict.has(target)) return 0;
  dict.delete(start);

  let layer = [start];
  let steps = 1;
  const L = start.length;

  while (layer.length &gt; 0) {
    const next = [];
    for (const code of layer) {
      for (let i = 0; i &lt; L; i++) {
        const origCode = code.charCodeAt(i);
        const prefix = code.slice(0, i);
        const suffix = code.slice(i + 1);
        for (let ch = 97; ch &lt;= 122; ch++) {
          if (ch === origCode) continue;
          const cand = prefix + String.fromCharCode(ch) + suffix;
          if (cand === target) return steps + 1;
          if (dict.has(cand)) {
            dict.delete(cand);
            next.push(cand);
          }
        }
      }
    }
    steps++;
    layer = next;
  }
  return 0;
}

// --- Task 3: Topological Sort, 3-Color Cycle Detection, Critical Path &amp; Safe States (Lessons 7.3 &amp; 7.5) ---

export function planLabScheduleKahn(n, prerequisites) {
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [task, prereq] of prerequisites) {
    // [task, prereq] means prereq -&gt; task
    out[prereq].push(task);
    indeg[task]++;
  }

  let layer = [];
  for (let i = 0; i &lt; n; i++) {
    if (indeg[i] === 0) layer.push(i);
  }

  const order = [];
  const placed = new Uint8Array(n);
  let semesters = 0;

  while (layer.length &gt; 0) {
    semesters++;
    const next = [];
    for (const u of layer) {
      order.push(u);
      placed[u] = 1;
      for (const v of out[u]) {
        indeg[v]--;
        if (indeg[v] === 0) next.push(v);
      }
    }
    layer = next;
  }

  if (order.length &lt; n) {
    const stuck = [];
    for (let i = 0; i &lt; n; i++) {
      if (!placed[i]) stuck.push(i);
    }
    return { possible: false, order: [], semesters: -1, stuck };
  }
  return { possible: true, order, semesters, stuck: [] };
}

export function detectCycleThreeColor(n, edges) {
  const out = buildAdj(n, edges, true);
  // 0 = WHITE (unvisited), 1 = GRAY (on active DFS path), 2 = BLACK (done)
  const color = new Uint8Array(n);
  const pathStack = [];
  const posInStack = new Int32Array(n).fill(-1);
  const finishOrder = [];
  let foundCycle = null;

  function dfs(u) {
    color[u] = 1;
    posInStack[u] = pathStack.length;
    pathStack.push(u);

    for (const v of out[u]) {
      if (color[v] === 1) {
        foundCycle = pathStack.slice(posInStack[v]).concat([v]);
        return true;
      }
      if (color[v] === 0) {
        if (dfs(v)) return true;
      }
    }

    pathStack.pop();
    posInStack[u] = -1;
    color[u] = 2;
    finishOrder.push(u);
    return false;
  }

  for (let i = 0; i &lt; n; i++) {
    if (color[i] === 0) {
      if (dfs(i)) {
        return { hasCycle: true, cycle: foundCycle, topoOrder: [] };
      }
    }
  }

  finishOrder.reverse();
  return { hasCycle: false, cycle: [], topoOrder: finishOrder };
}

export function projectCriticalPath(durations, deps) {
  const n = durations.length;
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [u, v] of deps) {
    out[u].push(v);
    indeg[v]++;
  }

  const earliestFinish = new Array(n).fill(-1);
  const queue = [];
  let head = 0;
  for (let i = 0; i &lt; n; i++) {
    if (indeg[i] === 0) {
      earliestFinish[i] = durations[i];
      queue.push(i);
    }
  }

  const placed = new Uint8Array(n);
  while (head &lt; queue.length) {
    const u = queue[head++];
    placed[u] = 1;
    for (const v of out[u]) {
      const candidate = earliestFinish[u] + durations[v];
      if (candidate &gt; earliestFinish[v]) earliestFinish[v] = candidate;
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }

  const blockedByCycle = [];
  let totalHours = 0;
  for (let i = 0; i &lt; n; i++) {
    if (!placed[i]) {
      earliestFinish[i] = -1;
      blockedByCycle.push(i);
    } else if (earliestFinish[i] &gt; totalHours) {
      totalHours = earliestFinish[i];
    }
  }

  return { totalHours, earliestFinish, blockedByCycle };
}

export function findSafeEndpoints(adj) {
  const n = adj.length;
  const rev = Array.from({ length: n }, () =&gt; []);
  const outdeg = new Int32Array(n);

  for (let u = 0; u &lt; n; u++) {
    outdeg[u] = adj[u].length;
    for (const v of adj[u]) rev[v].push(u);
  }

  const safe = new Uint8Array(n);
  const queue = [];
  let head = 0;
  for (let i = 0; i &lt; n; i++) {
    if (outdeg[i] === 0) queue.push(i);
  }

  while (head &lt; queue.length) {
    const v = queue[head++];
    safe[v] = 1;
    for (const u of rev[v]) {
      outdeg[u]--;
      if (outdeg[u] === 0) queue.push(u);
    }
  }

  const ans = [];
  for (let i = 0; i &lt; n; i++) {
    if (safe[i]) ans.push(i);
  }
  return ans;
}

// --- Task 4: Weighted Shortest Paths (Dijkstra, Bellman-Ford) &amp; Union-Find / MST (Lessons 7.4 &amp; 7.5) ---

export function networkLatencyDijkstra(n, edges, src, dst) {
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v, w] of edges) {
    if (w &lt; 0) {
      throw new RangeError('Dijkstra requires non-negative weights, got ' + w);
    }
    adj[u].push([v, w]);
  }

  const dist = new Array(n).fill(Infinity);
  const parent = new Int32Array(n).fill(-1);
  dist[src] = 0;

  const heap = new MinHeap((a, b) =&gt; a[0] - b[0]);
  heap.push([0, src]);

  while (heap.size &gt; 0) {
    const [d, u] = heap.pop();
    if (d &gt; dist[u]) continue; // lazy deletion: skip stale entry
    for (const [v, w] of adj[u]) {
      const nd = d + w;
      if (nd &lt; dist[v]) {
        dist[v] = nd;
        parent[v] = u;
        heap.push([nd, v]);
      }
    }
  }

  let allReached = true;
  let maxDelay = 0;
  for (let i = 0; i &lt; n; i++) {
    if (dist[i] === Infinity) {
      allReached = false;
      break;
    }
    if (dist[i] &gt; maxDelay) maxDelay = dist[i];
  }

  const pathToDst = [];
  if (dist[dst] !== Infinity) {
    for (let cur = dst; cur !== -1; cur = parent[cur]) pathToDst.push(cur);
    pathToDst.reverse();
  }

  return {
    dist,
    allReached,
    maxReachableDelay: allReached ? maxDelay : -1,
    pathToDst,
  };
}

export function cheapestRouteWithinStops(n, flights, src, dst, k) {
  if (!Number.isInteger(k) || k &lt; 0) {
    throw new RangeError('k must be a non-negative integer');
  }
  const INF = 1e15;
  let cost = new Array(n).fill(INF);
  cost[src] = 0;

  for (let round = 0; round &lt;= k; round++) {
    const next = cost.slice();
    let updated = false;
    for (const [u, v, w] of flights) {
      if (cost[u] &lt; INF &amp;&amp; cost[u] + w &lt; next[v]) {
        next[v] = cost[u] + w;
        updated = true;
      }
    }
    cost = next;
    if (!updated) break;
  }

  return cost[dst] &gt;= INF ? -1 : cost[dst];
}

export function minEffortPath(heights) {
  const R = heights.length;
  const C = heights[0].length;
  const best = new Array(R * C).fill(Infinity);
  best[0] = 0;

  const heap = new MinHeap((a, b) =&gt; a[0] - b[0]);
  heap.push([0, 0]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const target = R * C - 1;

  while (heap.size &gt; 0) {
    const [effort, cur] = heap.pop();
    if (effort &gt; best[cur]) continue;
    if (cur === target) return effort;
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C) {
        const nid = nr * C + nc;
        const step = Math.abs(heights[nr][nc] - heights[r][c]);
        const ne = effort &gt; step ? effort : step;
        if (ne &lt; best[nid]) {
          best[nid] = ne;
          heap.push([ne, nid]);
        }
      }
    }
  }
  return 0;
}

export class DisjointSet {
  constructor(n) {
    this.parent = Int32Array.from({ length: n }, (_, i) =&gt; i);
    this.size = new Int32Array(n).fill(1);
    this.components = n;
  }

  find(x) {
    let root = x;
    while (this.parent[root] !== root) root = this.parent[root];
    while (x !== root) {
      const next = this.parent[x];
      this.parent[x] = root;
      x = next;
    }
    return root;
  }

  union(a, b) {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] &lt; this.size[rb]) {
      const tmp = ra;
      ra = rb;
      rb = tmp;
    }
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    this.components--;
    return true;
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

export function findRedundantCable(edges) {
  const n = edges.length;
  const dsu = new DisjointSet(n + 1);
  for (const [u, v] of edges) {
    if (!dsu.union(u, v)) return [u, v];
  }
  return [];
}

export function mergeUserIdentities(accounts) {
  const emailToId = new Map();
  const idToEmail = [];
  const emailToName = new Map();

  for (const acc of accounts) {
    const name = acc[0];
    for (let i = 1; i &lt; acc.length; i++) {
      const email = acc[i];
      if (!emailToId.has(email)) {
        emailToId.set(email, idToEmail.length);
        idToEmail.push(email);
        emailToName.set(email, name);
      }
    }
  }

  const dsu = new DisjointSet(idToEmail.length);
  for (const acc of accounts) {
    if (acc.length &lt;= 2) continue;
    const firstId = emailToId.get(acc[1]);
    for (let i = 2; i &lt; acc.length; i++) {
      dsu.union(firstId, emailToId.get(acc[i]));
    }
  }

  const groups = new Map();
  for (let id = 0; id &lt; idToEmail.length; id++) {
    const root = dsu.find(id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(idToEmail[id]);
  }

  const result = [];
  for (const emails of groups.values()) {
    emails.sort();
    const name = emailToName.get(emails[0]);
    result.push([name, ...emails]);
  }
  result.sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    if (a[1] !== b[1]) return a[1] &lt; b[1] ? -1 : 1;
    return 0;
  });
  return result;
}

export function minCableCostMST(points) {
  const n = points.length;
  if (n &lt;= 1) return 0;
  const edges = [];
  for (let i = 0; i &lt; n; i++) {
    for (let j = i + 1; j &lt; n; j++) {
      const cost = Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]);
      edges.push([cost, i, j]);
    }
  }
  edges.sort((a, b) =&gt; a[0] - b[0]);

  const dsu = new DisjointSet(n);
  let total = 0;
  let picked = 0;
  for (const [cost, u, v] of edges) {
    if (dsu.union(u, v)) {
      total += cost;
      picked++;
      if (picked === n - 1) break;
    }
  }
  return total;
}</code></pre>
<p><strong>2. Complete patched fixes for Task 5 (<code>incident-buggy.mjs</code>):</strong></p>
<pre><code class="language-javascript">// LabFlow — Patched reference fixes for all 4 production incidents (Task 5)
// Run: node --test --test-reporter=spec incident.test.mjs

// --- Incident 7A (Patched): distinct adjacency arrays + bidirectional edges ---
export function canReachStationBuggy(n, cables, src, dst) {
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v] of cables) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const seen = new Uint8Array(n);
  const stack = [src];
  seen[src] = 1;
  while (stack.length &gt; 0) {
    const u = stack.pop();
    if (u === dst) return true;
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = 1;
        stack.push(v);
      }
    }
  }
  return false;
}

// --- Incident 7B (Patched): iterative BFS + mark visited ON ENQUEUE ---
export function scanActiveZoneBuggy(grid, sr, sc) {
  const R = grid.length;
  const C = grid[0].length;
  if (grid[sr][sc] !== 1) return { area: 0, enqueueCount: 0 };

  const visited = new Uint8Array(R * C);
  const queue = new Int32Array(R * C);
  let head = 0;
  let tail = 0;
  const startId = sr * C + sc;
  visited[startId] = 1;
  queue[tail++] = startId;

  let area = 0;
  let enqueueCount = 1;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (head &lt; tail) {
    const cur = queue[head++];
    area++;
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; grid[nr][nc] === 1) {
        const nid = nr * C + nc;
        if (!visited[nid]) {
          visited[nid] = 1;
          queue[tail++] = nid;
          enqueueCount++;
        }
      }
    }
  }
  return { area, enqueueCount };
}

// --- Incident 7C (Patched): correct prereq -&gt; task edge direction + 3-color DFS ---
export function validateAndOrderPlanBuggy(n, prerequisites) {
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [task, prereq] of prerequisites) {
    out[prereq].push(task);
    indeg[task]++;
  }

  // 0 = WHITE, 1 = GRAY (in recursion stack), 2 = BLACK (finished)
  const color = new Uint8Array(n);
  function hasCycleDfs(u) {
    color[u] = 1;
    for (const v of out[u]) {
      if (color[v] === 1) return true;
      if (color[v] === 0 &amp;&amp; hasCycleDfs(v)) return true;
    }
    color[u] = 2;
    return false;
  }

  for (let i = 0; i &lt; n; i++) {
    if (color[i] === 0 &amp;&amp; hasCycleDfs(i)) {
      return { valid: false, order: [] };
    }
  }

  const queue = [];
  for (let i = 0; i &lt; n; i++) if (indeg[i] === 0) queue.push(i);
  const order = [];
  let head = 0;
  while (head &lt; queue.length) {
    const u = queue[head++];
    order.push(u);
    for (const v of out[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return { valid: order.length === n, order };
}

// --- Incident 7D (Patched): copy cost array per round + Bellman-Ford for negative edges ---
export function routeWithMaxStopsBuggy(n, links, src, dst, maxStops) {
  const INF = 1e15;
  let cost = new Array(n).fill(INF);
  cost[src] = 0;
  for (let round = 0; round &lt;= maxStops; round++) {
    const next = cost.slice();
    for (const [u, v, w] of links) {
      if (cost[u] &lt; INF &amp;&amp; cost[u] + w &lt; next[v]) {
        next[v] = cost[u] + w;
      }
    }
    cost = next;
  }
  return cost[dst] &gt;= INF ? -1 : cost[dst];
}

export function shortestWithAdjustmentBuggy(n, links, src, dst) {
  const INF = 1e15;
  const dist = new Array(n).fill(INF);
  dist[src] = 0;
  for (let round = 0; round &lt; n - 1; round++) {
    let changed = false;
    for (const [u, v, w] of links) {
      if (dist[u] &lt; INF &amp;&amp; dist[u] + w &lt; dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return dist[dst] &gt;= INF ? -1 : dist[dst];
}</code></pre>
<p><strong>3. Task 6 additions in <code>bench.mjs</code> (<code>refDijkstraArray</code> + <code>CUSTOM_EDGE_CASES</code>):</strong></p>
<pre><code class="language-javascript">// In bench.mjs — Task 6 referee and custom edge cases
// --- Task 6A: YOUR O(V^2) array-based Dijkstra referee (Lesson 7.4) ---
function refDijkstraArray(n, edges, src) {
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  const done = new Uint8Array(n);
  dist[src] = 0;

  for (let step = 0; step &lt; n; step++) {
    let u = -1;
    for (let i = 0; i &lt; n; i++) {
      if (!done[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) break;
    done[u] = 1;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w &lt; dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  {
    label: 'direct slow edge beaten by 3-hop shortcut',
    n: 4,
    edges: [[0, 3, 50], [0, 1, 5], [1, 2, 6], [2, 3, 7]],
    src: 0,
    dst: 3,
  },
  {
    label: 'parallel edges and zero-weight shortcut',
    n: 4,
    edges: [[0, 1, 10], [0, 1, 2], [1, 2, 0], [2, 3, 3], [0, 3, 9]],
    src: 0,
    dst: 3,
  },
  {
    label: 'unreachable destination with disconnected component',
    n: 5,
    edges: [[0, 1, 4], [1, 2, 4], [3, 4, 1]],
    src: 0,
    dst: 4,
  },
];</code></pre>
<p><strong>4. Reference <code>NOTES.md</code> answers (concise 1–2 sentences per section):</strong></p>
<pre><code class="language-text"># Lab 7 Notes — Incident Root Causes &amp; Benchmark Takeaways

## 7A
- Root cause &amp; fix: new Array(n).fill([]) shared one array reference across every vertex (merging unrelated components) and each undirected cable was pushed in only one direction (u -&gt; v without v -&gt; u). Allocating independent arrays via Array.from({ length: n }, () =&gt; []) and adding both u -&gt; v and v -&gt; u fixes both bugs.

## 7B
- Root cause &amp; fix: The small-grid branch marked cells visited on dequeue instead of on enqueue (causing nearly 2x duplicate queue pushes), while the large-grid branch fell back to recursive DFS that overflowed the Node.js call stack on a solid 250x250 room. Switching to a single iterative BFS that marks visited[nid] = 1 at enqueue time keeps enqueueCount equal to area and handles 62,500 cells safely.

## 7C
- Root cause &amp; fix: Edges for [task, prereq] were inserted backward (task -&gt; prereq instead of prereq -&gt; task), and cycle detection used a 2-color visited array that falsely flagged valid diamond DAGs as cycles. Flipping edge insertion to prereq -&gt; task and switching to 3-color DFS (WHITE/GRAY/BLACK where only edges into GRAY close a cycle) resolves both errors.

## 7D
- Root cause &amp; fix: routeWithMaxStopsBuggy relaxed edges in place without copying cost per round, allowing multiple hops to chain within a single round and violate maxStops; shortestWithAdjustmentBuggy used textbook Dijkstra with a settled set, which locks a node too early when a negative adjustment edge exists. Copying cost into next each round in Bellman-Ford and running V - 1 Bellman-Ford rounds for negative weights fixes both routes.

## Benchmark 1
- Growing V by 4x (2,000 -&gt; 8,000) multiplies matrix cells by 16x (4,000,000 -&gt; 64,000,000, O(V^2) memory and row-scan work), while edge count E grows 4x (8,000 -&gt; 32,000) so adjacency-list BFS stays O(V + E) in memory and work (millisecond ratios vary by machine and cache, so compare deterministic cell/edge counts and asymptotic growth). Allocating V x V from client-supplied n lets a single API payload exhaust RAM or freeze the Node.js event loop.

## Benchmark 2
- Marking on dequeue lets multiple neighbors enqueue the same cell before it is popped, nearly doubling enqueues (319,201 vs 160,000 on 400x400). On a solid 200x200 grid, recursive DFS snakes through thousands of nested frames until V8 throws RangeError, whereas an explicit stack on the heap visits all 40,000 cells in a few milliseconds.

## Benchmark 3
- Going 5x from V = 2,000 to V = 10,000 makes O(V^2) array Dijkstra ~25x slower while O(E log V) MinHeap Dijkstra grows roughly linearly with a log factor. The array version stays simpler and fine for small graphs (V &lt;= ~1,000) or dense graphs where E ~ V^2.

## Benchmark 4
- Naive Union-Find attaches the chain under the next node, creating depth n so n/2 calls to find(0) perform O(n^2) (31,996,000) pointer hops at n = 8,000 (16x higher than at n = 2,000). Combining union-by-size with iterative path compression keeps tree height flat so total hops scale linearly (5,996 -&gt; 23,996, exactly 4x).</code></pre>
<p><strong>Why each key design decision was made:</strong></p>
<ul>
  <li><strong>Input ceiling in <code>buildAdj</code> (<code>n &lt;= 200000</code>) and independent arrays:</strong> mirrors real API schema guards so client payloads cannot trigger O(n^2) memory exhaustion, while <code>Array.from</code> eliminates the silent <code>fill([])</code> aliasing bug.</li>
  <li><strong>Flat <code>Uint8Array(R * C)</code> + integer cell ids <code>r * C + c</code>:</strong> avoids allocating thousands of small <code>[r, c]</code> tuple arrays on every grid push, keeps the caller's input grid untouched, and eliminates recursion limits on large rooms.</li>
  <li><strong>Separate Kahn and 3-color DFS implementations:</strong> Kahn handles minimum semesters, critical path, and cycle-shadow detection without recursion; 3-color DFS with <code>pathStack</code> gives the exact directed cycle when engineers need to report which circular dependency broke a build or curriculum.</li>
  <li><strong>Negative-weight rejection in <code>networkLatencyDijkstra</code>:</strong> enforces the precondition at the boundary rather than returning silently corrupted distances when untrusted weights slip in.</li>
  <li><strong>Iterative 2-pass path compression + union by size in <code>DisjointSet</code>:</strong> guarantees O(alpha(n)) amortized time on any input sequence while remaining completely immune to stack overflow on deep chains.</li>
</ul>
<p><strong>Real output of all 16 unit tests (authoring machine macOS arm64, Node v26.8.1):</strong></p>
<div class="out">✔ Incident 7A — bidirectional station links stay isolated per component and work in both directions (0.501542ms)
✔ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (7.337833ms)
✔ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.623417ms)
✔ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.154542ms)
✔ T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists (1.634875ms)
✔ T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997) (8.481041ms)
✔ T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid (0.251166ms)
✔ T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path (0.18875ms)
✔ T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542) (0.244416ms)
✔ T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127) (0.334708ms)
✔ T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow (0.208542ms)
✔ T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle (0.178334ms)
✔ T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802) (0.214292ms)
✔ T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection (0.275167ms)
✔ T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631) (0.243792ms)
✔ T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584) (0.304042ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.355375</div>
<p><strong>Real output of 200 differential trials &amp; 4 benchmarks (authoring machine macOS arm64, Node v26.8.1 — millisecond timings and <code>depth~…</code> around 7–8 thousand frames vary by machine):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Adjacency Matrix O(V^2) vs Adjacency List O(V + E) (Lesson 7.1) ---
V=2000 E= 8000 | cells(mat)=4000000 | matrix=8.12 ms | list=2.05 ms
V=8000 E=32000 | cells(mat)=64000000 | matrix=115.41 ms | list=23.02 ms

--- Benchmark 2: BFS Mark Timing (400x400) &amp; Recursive DFS Limit (200x200) (Lesson 7.2) ---
400x400 mark-on-enqueue | enqueues=160000 | maxQ=400 | time=4.23 ms
400x400 mark-on-dequeue | enqueues=319201 | maxQ=799 | time=6.82 ms
200x200 solid | recursive-crash=true (depth~7756) | iterative-DFS=6.62 ms (area=40000)

--- Benchmark 3: Dijkstra Array O(V^2) vs MinHeap O(E log V) on Sparse Graph (Lesson 7.4) ---
V= 2000 E= 8000 | array O(V^2)=7.45 ms | heap O(E log V)=3.14 ms
V=10000 E=40000 | array O(V^2)=361.06 ms | heap O(E log V)=9.01 ms

--- Benchmark 4: Union-Find Naive O(n^2) vs Size+Compression O(n alpha(n)) (Lesson 7.4) ---
n=2000 | naive-hops= 1999000 (6.65 ms) | opt-hops= 5996 (0.56 ms)
n=8000 | naive-hops=31996000 (103.01 ms) | opt-hops=23996 (1.13 ms)</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want deeper Medium/Hard graph mastery? Try these three extensions tied directly to Lesson 7.5 and real backend reliability:</p>
<ol>
  <li><strong>Path with Maximum Probability (Lesson 7.5 — LC 1514, Medium):</strong> Implement <code>maxReliabilityPath(n, edges, probs, src, dst)</code> on an undirected network where each link has a delivery success probability in <code>[0, 1]</code>. Reuse your <code>MinHeap</code> as a max-heap via comparator <code>(a, b) =&gt; b[0] - a[0]</code>, set <code>best[src] = 1</code>, skip stale entries (<code>p &lt; best[u]</code>), and relax with <code>p * w &gt; best[v]</code> (valid because multiplying by <code>w &lt;= 1</code> never increases path probability). <strong>Done when:</strong> edges <code>[[0,1],[1,2],[0,2]]</code> with probs <code>[0.5, 0.5, 0.2]</code> return <code>0.25</code> within <code>1e-5</code>, and disconnected targets return <code>0</code>.</li>
  <li><strong>Swim in Rising Water — Two Different Algorithms (Lesson 7.5 — LC 778, Hard):</strong> Solve the rising-water minimax grid problem (<code>n x n</code> heights, earliest time <code>t</code> to go from <code>(0, 0)</code> to <code>(n - 1, n - 1)</code> stepping only on cells <code>&lt;= t</code>) in <em>two ways</em>: (a) minimax Dijkstra with <code>MinHeap</code> starting at <code>grid[0][0]</code>, and (b) Binary Search on Answer (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Lesson 4.3</a>) + BFS checking reachability for threshold <code>mid</code>. <strong>Done when:</strong> both implementations return <code>3</code> on <code>[[0,2],[1,3]]</code>, return <code>16</code> on the 5x5 spiral grid, and agree across 50 random 10x10 grids.</li>
  <li><strong>Lexicographically Smallest Topological Order &amp; Bounded Crawler Budget (Lessons 7.2 &amp; 7.3 — Real Systems):</strong> Upgrade <code>planLabScheduleKahn</code> to accept an option <code>{ lexicographical: true }</code> that swaps the FIFO queue for your <code>MinHeap</code> so whenever multiple tasks are ready, the lowest-numbered task always runs first; and write a <code>boundedGraphBfs(startUrl, fetchLinks, { maxDepth, maxPages })</code> helper that normalizes query parameters before adding to <code>visited</code> and stops cleanly once either budget is hit (defending against infinite crawler traps from Lesson 7.2). <strong>Done when:</strong> lexicographical Kahn returns <code>[0, 1, 2, 3, 4, 5]</code> on the Task 3.1 graph (instead of <code>[0, 4, …]</code>), and a cyclic/infinite mock link generator terminates cleanly at exactly <code>maxPages</code> visited URLs.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js and Java backends, Chapter 7 graph algorithms power core infrastructure every day: <code>cuongthai.com</code> stores social edges in PostgreSQL tables (<code>Follow</code> with two indexes acting as bidirectional adjacency lists, and <code>Friendship</code> queried in both directions inside <code>friend.service.ts</code>), runs a 2-layer SQL BFS for friend suggestions in <code>follow.service.ts</code>, computes DAG critical paths while safely isolating user-entered cycles in <code>planning.service.ts</code>, breaks foreign-key cycles with 3-color DFS in <code>sqlDesign/layout.ts</code>, and resolves package dependency graphs (whose real <code>package-lock.json</code> contains the <code>prosemirror-state &lt;-&gt; prosemirror-view</code> cycle). At the network layer, OSPF routers run Dijkstra to build forwarding tables, while CRM and fraud systems run Union-Find (only on verified identifiers, preventing account pre-hijacking).</p>
<p><strong>Common interview questions &amp; concise model answers:</strong></p>
<ul>
  <li><strong>Q1: "Your recursive DFS works on our 10x10 sample grid. What breaks if we deploy it on 1000x1000 user-uploaded floor plans?"</strong><br><em>Model answer:</em> "On an all-land grid, recursive DFS snakes cell by cell to depth R*C (up to 10^6 frames), blowing Node's call stack around ~8,000 frames and Java's default thread stack around ~25,000 frames. In production I validate grid size at the API boundary and run iterative BFS/DFS using an explicit stack or typed-array queue on the heap, marking cells visited on enqueue."</li>
  <li><strong>Q2: "When do you pick Kahn's algorithm over 3-color DFS for dependency validation, and why does a 2-color visited set fail?"</strong><br><em>Model answer:</em> "A 2-color visited set falsely flags valid diamond DAGs because a finished node is visited twice from two paths; 3-color DFS only flags edges entering a GRAY ancestor on the active path. I default to Kahn because it is iterative (safe for 10^5 nodes), naturally counts minimum layers/semesters, and swaps FIFO for a min-heap for lexicographical order; I pick 3-color DFS when the caller needs the exact cycle path printed."</li>
  <li><strong>Q3: "Why does Dijkstra fail when we add a 'maximum k stops' constraint or a negative edge, and what replaces it?"</strong><br><em>Model answer:</em> "Dijkstra assumes that once a node is settled at its minimum cost, no later path can beat it — a negative edge breaks monotonicity, and a hop limit means the cheapest prefix might burn too many hops so cost alone is no longer the full state. I switch to Bellman-Ford: V - 1 rounds for negative weights (plus round V to detect negative cycles), or k + 1 rounds copying the distance array each round for at most k stops."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Adjacency list vs adjacency matrix</span><span class="v">Neighbor arrays per vertex using O(V + E) memory (default for sparse graphs) vs a V x V table using O(V^2) memory.</span></div>
<div class="kv"><span class="k">Implicit graph</span><span class="v">A graph whose edges are computed on the fly from rules (4/8 grid neighbors or 1-letter mutations) instead of stored upfront.</span></div>
<div class="kv"><span class="k">Multi-source BFS</span><span class="v">Seeding all starting nodes into the queue at distance 0 so frontiers expand simultaneously in O(V + E).</span></div>
<div class="kv"><span class="k">Topological order &amp; DAG</span><span class="v">A linear listing of a directed acyclic graph where every edge u -&gt; v places u before v.</span></div>
<div class="kv"><span class="k">Kahn's algorithm vs 3-color DFS</span><span class="v">Iterative in-degree queue peeling (gives layers and cycle shadow) vs WHITE/GRAY/BLACK DFS (extracts exact cycle via back edges into GRAY).</span></div>
<div class="kv"><span class="k">Dijkstra with lazy deletion</span><span class="v">Non-negative shortest paths via MinHeap pushing improved distances and skipping stale pops (<code>d &gt; dist[u]</code>) in O(E log V).</span></div>
<div class="kv"><span class="k">Bellman-Ford (per-round copy)</span><span class="v">Edge-relaxation rounds handling negative weights (V - 1 rounds) or at-most-k-stops limits (k + 1 rounds copying the array each round).</span></div>
<div class="kv"><span class="k">Disjoint Set Union (Union-Find) &amp; MST</span><span class="v">Parent-pointer forest with union by size and iterative path compression giving near O(1) connectivity and Kruskal's Minimum Spanning Tree.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always start with Step 0: name vertices, edges, direction, weights, and storage; default to adjacency lists allocated with <code>Array.from</code> (never <code>fill([])</code>), add both arrows for undirected edges, and cap input size before allocating.</li>
  <li>Use BFS with a head pointer and mark-on-enqueue for unweighted shortest paths, multi-source spread, and reverse-border walks; use an explicit stack on the heap so large grids never crash the call stack.</li>
  <li>Use Kahn's algorithm for iterative topological sorting, minimum semesters, critical paths, and reversed-graph safe states; use 3-color DFS (never 2-color) when you need the exact directed cycle path.</li>
  <li>Use <code>MinHeap</code> Dijkstra with lazy deletion for non-negative or minimax weights (validating <code>w &gt;= 0</code>), and switch to Bellman-Ford with per-round array copies for hop budgets or negative edges.</li>
  <li>Combine union by size and iterative 2-pass path compression in <code>DisjointSet</code> for near-O(1) dynamic connectivity, undirected cycle detection, transitive account merges (on verified keys only), and Kruskal MST.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Test Runner (node:test) documentation</span><span class="lc-sub">Official reference for built-in test runner, --test-name-pattern filtering, and spec reporter used across this lab.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript (Array.from, Set, Map &amp; TypedArrays)</span><span class="lc-sub">Reference for safe adjacency allocation (Array.from), O(1) dictionary lookups (Set/Map), and compact Uint8Array/Int32Array visited and DSU tables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Lab thực hành 7 · Đồ thị</span>
<h2>Xây dựng và gỡ lỗi bộ mạng lưới phòng lab, lịch tiên quyết &amp; định tuyến LabFlow</h2>
<p class="lead">Người phỏng vấn gần như không bao giờ đưa sẵn một lớp Graph — họ đưa danh sách cặp cáp, lưới mặt bằng, bảng môn tiên quyết, mã cấu hình hay tuyến mạng có độ trễ, và bài kiểm tra đầu tiên là bạn có nhìn ra đồ thị (graph) ẩn bên trong không. Chỉ một mảng dùng chung từ <code>new Array(n).fill([])</code>, một chiều cạnh bị quên, một phép kiểm chu trình hai màu trên hình thoi, hay một vòng Bellman-Ford quên sao chép mảng sẽ âm thầm đánh sập cả buổi phỏng vấn lẫn dịch vụ backend. Trong bài lab này, bạn tự tay cài đặt 19 hàm và lớp đồ thị Chương 7 cho LabFlow, chẩn đoán và vá 4 sự cố thật, rồi chứng minh lựa chọn độ phức tạp bằng 200 ca kiểm thử đối chiếu cùng 4 phép đo hiệu năng chạy thật.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tuần thứ 7 của dự án <strong>LabFlow</strong> (backend Node.js cho đồ án SWP391 của bạn ở FPTU — đặt phòng lab, giám sát cảm biến IoT quanh khuôn viên, lập lịch các tác vụ bảo trì có điều kiện tiên quyết và định tuyến dữ liệu giữa các toà nhà), nhóm bạn cần bàn giao bộ xử lý đồ thị cốt lõi. Mọi bài toán đều phản chiếu đúng các mô-đun đang chạy thật trong <code>cuongthai.com</code> — truy vấn kết bạn hai chiều trong <code>src/services/friend.service.ts</code> (chỉ lọc một chiều sẽ làm biến mất một nửa quan hệ bạn bè), BFS hai tầng gợi ý bạn chung trong <code>src/services/follow.service.ts</code>, tính đường găng (critical path) có chống treo khi người dùng nhập chu trình trong <code>src/services/work/planning.service.ts</code>, DFS ba màu phát hiện cạnh ngược trong <code>src/services/work/sqlDesign/layout.ts</code>, chu trình phụ thuộc thật trong <code>package-lock.json</code>, cùng quy tắc định tuyến OSPF và gộp định danh CRM — song song với đúng các mẫu đề đồ thị của vòng <strong>Online Assessment (OA — bài test trực tuyến)</strong> và phỏng vấn backend cho đợt thực tập <strong>OJT (On-the-Job Training — thực tập tại doanh nghiệp)</strong>. <em>(Ký hiệu kiểu <code>LC 1971</code> trong bài là đề số 1971 trên LeetCode.)</em></p>
<p>Dự kiến làm trong <strong>3–4 giờ</strong>, chia gọn thành <strong>3 phiên</strong>: <strong>Phiên 1</strong> cho Nhiệm vụ 1–2 (~80–90 phút), <strong>Phiên 2</strong> cho Nhiệm vụ 3–4 (~80–90 phút, cho tới khi <code>lab7.test.mjs</code> xanh đủ 12/12), và <strong>Phiên 3</strong> cho Nhiệm vụ 5–6 (~55–65 phút). Mỗi nhiệm vụ luyện trực tiếp một bài nền của Chương 7: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-1-bieu-dien">7.1 Biểu diễn đồ thị: danh sách cạnh, danh sách kề, ma trận, lưới</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">7.2 BFS và DFS: đếm đảo, lan truyền nhiều nguồn, đường ngắn nhất không trọng số</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">7.3 Sắp xếp tô-pô và phát hiện chu trình: Kahn và DFS ba màu</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">7.4 Đường ngắn nhất có trọng số và union-find: Dijkstra, Bellman-Ford, gộp nhóm</a>, và các đề trộn ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">7.5 Bộ luyện 7</a>. Bài cũng dùng lại hàng đợi có chỉ số đầu hàng ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a> và lớp <code>MinHeap</code> 25 dòng ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Bài 6.1</a>. (Phần liệt kê mọi đường đi hoặc mọi cấu hình bằng DFS quay lui bạn sẽ học tiếp ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Chương 8 — Quay lui</a>.)</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 1 · Biểu diễn &amp; Lưới (~40 phút)</span><span class="lz-v">Dựng danh sách kề có kiểm biên (<code>buildAdj</code>), kiểm tới-được lặp không đệ quy (<code>hasPathIterative</code> LC 1971), bỏ dựng đồ thị khi chỉ cần bậc (<code>findLabCoordinator</code> LC 997), và quét lưới ngầm 4 hướng tính số cụm, diện tích lớn nhất và tổng chu vi không sửa đầu vào (<code>scanFloorClusters</code> LC 200/695/463 — Bài 7.1 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 2 · Các mẫu BFS (~45 phút)</span><span class="lz-v">Dựng lại đường ngắn nhất không trọng số bằng BFS chỉ số đầu hàng + <code>parent[]</code> (<code>shortestPathUnweighted</code>), BFS nhiều nguồn theo tầng (<code>alertSpreadTime</code> LC 994, <code>distanceToNearestExit</code> LC 542), đi ngược lên dốc từ hai biên (<code>dualZoneCoverage</code> LC 417), và sinh 26*L láng giềng trạng thái ngầm (<code>minConfigMutations</code> LC 127 — Bài 7.2 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 3 · Tô-pô &amp; Chu trình (~40 phút)</span><span class="lz-v">Chạy Kahn theo tầng có báo cáo đỉnh bị kẹt (<code>planLabScheduleKahn</code> LC 210), rút đúng đường đi chu trình bằng DFS ba màu (<code>detectCycleThreeColor</code>), tính đường găng dự án an toàn với chu trình (<code>projectCriticalPath</code> CT Work / LC 2050), và chạy Kahn trên đồ thị đảo chiều tìm đỉnh an toàn (<code>findSafeEndpoints</code> LC 802 — Bài 7.3 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 4 · Trọng số &amp; Union-Find (~45 phút)</span><span class="lz-v">Chạy Dijkstra <code>MinHeap</code> xoá lười kèm dựng lộ trình và chặn trọng số âm (<code>networkLatencyDijkstra</code> LC 743), Bellman-Ford sao chép mảng mỗi vòng cho giới hạn số chặng (<code>cheapestRouteWithinStops</code> LC 787), Dijkstra minimax (<code>minEffortPath</code> LC 1631), cùng <code>DisjointSet</code> lặp cho <code>findRedundantCable</code> (LC 684), <code>mergeUserIdentities</code> (LC 721) và Kruskal <code>minCableCostMST</code> (LC 1584 — Bài 7.4 &amp; 7.5).</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 5 · Vá 4 sự cố thật (~30 phút)</span><span class="lz-v">Tái hiện, chẩn đoán từ diff test trượt và vá 4 lỗi thật của Chương 7 trong <code>incident-buggy.mjs</code> — mảng kề dùng chung + thiếu mũi tên ngược, đánh dấu BFS muộn + nổ stack đệ quy, lật ngược cạnh + DFS hai màu báo oan hình thoi, và Bellman-Ford tại chỗ + Dijkstra gặp cạnh âm — rồi ghi nguyên nhân gốc vào <code>khoi-dau/NOTES.md</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhiệm vụ 6 · Đối chiếu &amp; Đo thật (~25 phút)</span><span class="lz-v">Tự viết trọng tài O(V^2) <code>refDijkstraArray</code> và ca biên riêng trong <code>bench.mjs</code>, vượt qua 200 ca kiểm thử đối chiếu có seed cho 4 thuật toán đồ thị, chạy 4 phép đo hiệu năng thật (ma trận vs danh sách, thời điểm đánh dấu BFS + cú sập đệ quy, Dijkstra mảng vs heap, Union-Find ngây thơ vs tối ưu) và hoàn thiện <code>khoi-dau/NOTES.md</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Liên tưởng đời thường cho những ý dễ rối nhất:</strong> hình dung <em>danh sách kề (adjacency list) so với ma trận kề (adjacency matrix)</em> như tấm biển ở từng trạm xe buýt quanh trường (chỉ liệt kê các tuyến đi thẳng từ đúng trạm đó) đối lập với tấm bảng V*V dán tường mà hầu hết các ô đều bỏ trống; hình dung <em>BFS so với DFS</em> như tin đồn lan theo từng bàn (vòng bạn nghe lần đầu chắc chắn là khoảng cách ngắn nhất) đối lập với cầm cuộn chỉ thám hiểm toà nhà (đi sâu tới tận ngõ cụt rồi mới lần chỉ quay lại); hình dung <em>sắp xếp tô-pô (topological sort)</em> như mặc đồ đi học (tất trước giày, áo sơ mi trước áo khoác — còn chu trình là cuốn nội quy vô lý bắt áo khoác trước sơ mi lẫn sơ mi trước áo khoác); và hình dung <em>Dijkstra so với Union-Find</em> như app bản đồ chốt các địa điểm quanh trường theo số phút tăng dần (chỉ đúng khi không có con đường tốn thời gian âm) và gộp nhóm chat bằng cách treo nhóm nhỏ dưới nhóm lớn.</p></div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
  <li>Tôi làm thuần thục Bước 0 cho mọi đề đồ thị ẩn (gọi tên đỉnh, cạnh, hướng, trọng số, cách lưu), chặn được bẫy cấp phát ma trận O(V^2) và lỗi dùng chung mảng <code>fill([])</code>, đồng thời duyệt lưới lớn bằng vòng lặp không tràn call stack.</li>
  <li>Tôi chọn đúng giữa BFS và DFS, luôn đánh dấu đã thăm lúc đưa vào hàng đợi, chạy chuẩn BFS nhiều nguồn theo từng tầng, biết đi ngược lên dốc từ biên lưới và sinh láng giềng trên đồ thị trạng thái ngầm thay vì so mọi cặp.</li>
  <li>Tôi tự viết được cả thuật toán Kahn (tính số học kỳ sớm nhất, đường găng dự án, đỉnh an toàn trên đồ thị đảo chiều) lẫn DFS ba màu (TRẮNG/XÁM/ĐEN) rút ra đúng đường đi chu trình mà không báo oan đồ thị hình thoi hợp lệ.</li>
  <li>Tôi chọn đúng giữa Dijkstra dùng heap, Bellman-Ford giới hạn số chặng hoặc có trọng số âm, Dijkstra minimax và Union-Find lặp (hợp theo kích thước + nén đường hai lượt) cho phát hiện chu trình, gộp tài khoản bắc cầu và cây khung nhỏ nhất Kruskal, có số đo thực tế chứng minh.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả bài lab</strong> (Phiên 1: Nhiệm vụ 1–2; Phiên 2: Nhiệm vụ 3–4 tới khi <code>lab7.test.mjs</code> xanh 12/12; Phiên 3: Nhiệm vụ 5–6):</p><ul><li><code>node --test --test-reporter=spec lab7.test.mjs incident.test.mjs</code> báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>.</li><li><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)</code> và <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>, được chốt bằng <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>: 1 ca mẫu sẵn cộng ít nhất 1 ca biên bạn tự thêm), in đủ 4 khối benchmark và thoát với mã 0.</li><li>Bạn đã điền đủ tệp <code>khoi-dau/NOTES.md</code> gồm: (1) 1–2 câu nêu nguyên nhân gốc và cách vá cho từng sự cố ở Nhiệm vụ 5 (<code>## 7A</code>–<code>## 7D</code>), và (2) rút ra kết luận cho cả 4 phép đo (<code>## Benchmark 1</code>–<code>## Benchmark 4</code>).</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu môi trường:</strong> Node.js 22+ cùng shell POSIX — Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows — không cài gói ngoài, không cần <code>npm install</code>, không cần mạng. Mọi tệp khởi đầu dùng ES module gốc (<code>.mjs</code>) và bộ test tích hợp <code>node:test</code>. Nếu bạn muốn viết lại lời giải bằng TypeScript (<code>.ts</code>), Node 22.18+ và Node 23.6+ chạy thẳng tệp <code>.ts</code> xoá kiểu được; các bản Node 22 cũ hơn cần thêm cờ <code>node --experimental-strip-types</code>.</p>
<p><strong>Dựng trọn bộ khởi đầu trong một lệnh (dùng shell POSIX):</strong> mở Terminal (macOS/Linux) hoặc Git Bash / WSL (Windows) — <em>không dán vào PowerShell</em> vì PowerShell không hỗ trợ heredoc <code>&lt;&lt;'EOF'</code> và Windows PowerShell 5.1 báo lỗi <code>mkdir -p</code> — rồi chạy khối lệnh duy nhất bên dưới trong một thư mục làm việc trống để sinh đủ cả 6 tệp trong <code>khoi-dau/</code> (gồm cả khung <code>NOTES.md</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau
cat &gt; khoi-dau/lab7.mjs &lt;&lt;'EOF'
// LabFlow — Starter skeleton for Tasks 1-4 (Chapter 7: Graphs)
// Run tests: node --test --test-reporter=spec lab7.test.mjs

// --- Helper provided from Chapter 6 (Lesson 6.1) for Dijkstra in Task 4 ---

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
        let smallest = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[smallest]) &lt; 0) smallest = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[smallest]) &lt; 0) smallest = r;
        if (smallest === i) break;
        const tmp = a[i];
        a[i] = a[smallest];
        a[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  }
}

// --- Task 1: Graph Representation, Iterative Traversal, Degree &amp; Implicit Grid (Lessons 7.1 &amp; 7.5) ---

export function buildAdj(n, edges, directed = false) {
  // TODO: guard against invalid or huge n (throw RangeError if !Number.isInteger(n) || n &lt; 0 || n &gt; 200000)
  // Allocate n independent arrays with Array.from({ length: n }, () =&gt; []) (NEVER new Array(n).fill([]))
  // Validate each edge [u, v]: both must be integers in [0, n - 1] (throw RangeError otherwise)
  // Add u -&gt; v, and also v -&gt; u when directed === false
  throw new Error('TODO: implement buildAdj');
}

export function hasPathIterative(n, edges, src, dst) {
  // TODO: undirected reachability from src to dst in O(V + E) (LC 1971)
  // Return true immediately if src === dst (after validating src, dst in [0, n - 1])
  // Use buildAdj(n, edges, false) + explicit stack + Uint8Array seen
  // Mark seen[v] = 1 WHEN PUSHING onto the stack so no node is pushed twice
  throw new Error('TODO: implement hasPathIterative');
}

export function findLabCoordinator(n, trusts) {
  // TODO: 1-indexed people 1..n; trusts[i] = [a, b] means a trusts b (LC 997 Town Judge)
  // Coordinator trusts nobody (out-degree 0) and is trusted by everyone else (in-degree n - 1)
  // Do NOT build an adjacency list — maintain only score[1..n] = indeg - outdeg in O(V + E)
  // Return the unique id with score[i] === n - 1, or -1 if none exists
  throw new Error('TODO: implement findLabCoordinator');
}

export function scanFloorClusters(grid) {
  // TODO: implicit 4-directional grid graph of '1' (active sensor) and '0' (empty)
  // Combines Number of Islands (LC 200), Max Area (LC 695), and Island Perimeter (LC 463)
  // Do NOT mutate the input grid (keep a separate Uint8Array visited of size R * C)
  // Use an explicit stack (iterative DFS) so large all-'1' grids never overflow the call stack
  // Return { count, maxArea, totalPerimeter }
  throw new Error('TODO: implement scanFloorClusters');
}

// --- Task 2: Single-Source &amp; Multi-Source BFS, Reverse Boundary &amp; Implicit States (Lessons 7.2 &amp; 7.5) ---

export function shortestPathUnweighted(n, edges, src, dst) {
  // TODO: shortest path in an undirected unweighted graph using BFS with a head index (NO Array.shift())
  // Track dist (Int32Array filled with -1) and parent (Int32Array filled with -1)
  // Mark dist[v] = dist[u] + 1 WHEN ENQUEUING; reconstruct path from dst back to src
  // Return { distance, path } (or { distance: -1, path: [] } if unreachable)
  throw new Error('TODO: implement shortestPathUnweighted');
}

export function alertSpreadTime(grid) {
  // TODO: multi-source BFS by level (LC 994 Rotting Oranges)
  // 2 = alerting sensor (source at minute 0), 1 = normal sensor, 0 = wall/empty
  // Do NOT mutate the input grid; enqueue all 2s at minute 0 and process level by level
  // Return minimum minutes until no 1 remains, or -1 if any 1 is unreachable
  throw new Error('TODO: implement alertSpreadTime');
}

export function distanceToNearestExit(grid) {
  // TODO: multi-source BFS from every 0-cell (exit) to compute shortest 4-dir distance for every cell (LC 542)
  // Do NOT mutate the input grid; return a new R x C number matrix (0 for exits)
  throw new Error('TODO: implement distanceToNearestExit');
}

export function dualZoneCoverage(heights) {
  // TODO: reverse BFS from two borders (LC 417 Pacific Atlantic Water Flow)
  // Zone A touches top row and left col; Zone B touches bottom row and right col
  // Signal flows downhill (from higher/equal to lower/equal), so walk UPHILL (nh &gt;= h) from each border
  // Return sorted list of [r, c] cells (by r asc, then c asc) reachable from BOTH borders
  throw new Error('TODO: implement dualZoneCoverage');
}

export function minConfigMutations(start, target, bank) {
  // TODO: implicit state-graph BFS (LC 127 Word Ladder)
  // Each step changes exactly one lowercase letter a..z; every intermediate code must be in bank
  // Generate 26 * L neighbors instead of comparing all pairs; delete from Set when enqueuing
  // Return number of codes in the shortest chain (including start and target), or 0 if impossible
  throw new Error('TODO: implement minConfigMutations');
}

// --- Task 3: Topological Sort, 3-Color Cycle Detection, Critical Path &amp; Safe States (Lessons 7.3 &amp; 7.5) ---

export function planLabScheduleKahn(n, prerequisites) {
  // TODO: prerequisites[i] = [task, prereq] means prereq -&gt; task (LC 210 + level-by-level semesters)
  // Run Kahn's algorithm level by level (use a head index or current/next layer arrays)
  // If all n tasks complete: return { possible: true, order, semesters, stuck: [] }
  // If a cycle blocks some tasks: return { possible: false, order: [], semesters: -1, stuck }
  // where stuck is sorted ascending and lists every task not placed in order (cycle + its shadow)
  throw new Error('TODO: implement planLabScheduleKahn');
}

export function detectCycleThreeColor(n, edges) {
  // TODO: directed edges [u, v] mean u -&gt; v; run 3-color DFS (0=WHITE, 1=GRAY, 2=BLACK)
  // If an edge enters a GRAY node, reconstruct the exact cycle path [start, ..., start]
  // and return { hasCycle: true, cycle, topoOrder: [] }
  // If acyclic (DAG), reverse the post-order finish list to produce a valid topoOrder
  // and return { hasCycle: false, cycle: [], topoOrder }
  throw new Error('TODO: implement detectCycleThreeColor');
}

export function projectCriticalPath(durations, deps) {
  // TODO: durations[i] &gt;= 0 is task i hours; deps[j] = [u, v] means u -&gt; v (CT Work criticalPath / LC 2050)
  // Run Kahn's algorithm while propagating earliestFinish[v] = max(earliestFinish[v], earliestFinish[u] + durations[v])
  // Tasks on or downstream of a cycle must NOT hang: collect them sorted in blockedByCycle,
  // set their earliestFinish to -1, and compute totalHours as max finish among completed tasks (0 if none)
  // Return { totalHours, earliestFinish, blockedByCycle }
  throw new Error('TODO: implement projectCriticalPath');
}

export function findSafeEndpoints(adj) {
  // TODO: adj[u] lists outgoing directed neighbors of u (LC 802 Find Eventual Safe States)
  // A node is safe iff every path starting from it eventually reaches a terminal node (outdeg === 0)
  // Build the reversed graph + outdeg array, run Kahn starting from outdeg === 0 nodes
  // Return all safe node indices in ascending order
  throw new Error('TODO: implement findSafeEndpoints');
}

// --- Task 4: Weighted Shortest Paths (Dijkstra, Bellman-Ford) &amp; Union-Find / MST (Lessons 7.4 &amp; 7.5) ---

export function networkLatencyDijkstra(n, edges, src, dst) {
  // TODO: directed weighted edges [u, v, w] (0-indexed); throw RangeError if any weight w &lt; 0
  // Run Dijkstra with MinHeap + lazy deletion (if (d &gt; dist[u]) continue)
  // Maintain parent[] to reconstruct pathToDst (or [] if dst unreachable)
  // Return { dist, allReached, maxReachableDelay, pathToDst }
  // where maxReachableDelay is the maximum finite dist across all nodes if allReached, else -1
  throw new Error('TODO: implement networkLatencyDijkstra');
}

export function cheapestRouteWithinStops(n, flights, src, dst, k) {
  // TODO: flights[i] = [from, to, price]; cheapest cost from src to dst with at most k stops (k + 1 edges) (LC 787)
  // Throw RangeError if k &lt; 0
  // Run Bellman-Ford for k + 1 rounds, relaxing into a COPY next = cost.slice() each round
  // Return minimum cost, or -1 if unreachable within k stops
  throw new Error('TODO: implement cheapestRouteWithinStops');
}

export function minEffortPath(heights) {
  // TODO: path from (0, 0) to (R - 1, C - 1) minimizing the max absolute height jump along the path (LC 1631)
  // Use Dijkstra with MinHeap + lazy deletion, combining effort via Math.max(currEffort, absDiff)
  throw new Error('TODO: implement minEffortPath');
}

export class DisjointSet {
  constructor(n) {
    // TODO: initialize parent[i] = i, size[i] = 1, and components = n
    throw new Error('TODO: implement DisjointSet constructor');
  }

  find(x) {
    // TODO: iterative 2-pass path compression (NO recursion) so long chains never overflow the stack
    throw new Error('TODO: implement DisjointSet.find');
  }

  union(a, b) {
    // TODO: union by size (attach smaller root under larger root), decrement components
    // Return true if merged two distinct sets, false if already in the same set
    throw new Error('TODO: implement DisjointSet.union');
  }

  connected(a, b) {
    // TODO: return true iff a and b share the same root
    throw new Error('TODO: implement DisjointSet.connected');
  }
}

export function findRedundantCable(edges) {
  // TODO: 1-indexed nodes 1..n where edges.length === n (LC 684 Redundant Connection)
  // Return the first edge [u, v] whose endpoints are already connected in DisjointSet
  throw new Error('TODO: implement findRedundantCable');
}

export function mergeUserIdentities(accounts) {
  // TODO: accounts[i] = [name, email1, email2, ...] (LC 721 Accounts Merge)
  // Merge accounts sharing any verified email transitively via DisjointSet
  // Return [name, ...sortedEmails] per merged person, sorted by name asc then first email asc
  throw new Error('TODO: implement mergeUserIdentities');
}

export function minCableCostMST(points) {
  // TODO: points[i] = [x, y]; cable cost between two points is Manhattan |x1 - x2| + |y1 - y2| (LC 1584)
  // Use Kruskal's algorithm: build all edges, sort by cost asc, pick edges via DisjointSet until n - 1 picked
  // Return total minimum cable cost (0 when points.length &lt;= 1)
  throw new Error('TODO: implement minCableCostMST');
}
EOF
cat &gt; khoi-dau/lab7.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdj,
  hasPathIterative,
  findLabCoordinator,
  scanFloorClusters,
  shortestPathUnweighted,
  alertSpreadTime,
  distanceToNearestExit,
  dualZoneCoverage,
  minConfigMutations,
  planLabScheduleKahn,
  detectCycleThreeColor,
  projectCriticalPath,
  findSafeEndpoints,
  networkLatencyDijkstra,
  cheapestRouteWithinStops,
  minEffortPath,
  DisjointSet,
  findRedundantCable,
  mergeUserIdentities,
  minCableCostMST,
} from './lab7.mjs';

// --- Task 1 tests ---

test('T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists', () =&gt; {
  const undir = buildAdj(5, [[0, 1], [0, 2], [1, 3], [3, 4]], false);
  assert.deepEqual(undir, [[1, 2], [0, 3], [0], [1, 4], [3]]);
  // Mutating one list must never leak into another vertex list
  undir[0].push(99);
  assert.deepEqual(undir[2], [0]);

  const dir = buildAdj(4, [[0, 1], [0, 2], [2, 3]], true);
  assert.deepEqual(dir, [[1, 2], [], [3], []]);

  assert.throws(() =&gt; buildAdj(-1, []), RangeError);
  assert.throws(() =&gt; buildAdj(200001, []), RangeError);
  assert.throws(() =&gt; buildAdj(3, [[0, 3]]), RangeError);
  assert.throws(() =&gt; buildAdj(3, [[-1, 2]]), RangeError);
});

test('T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997)', () =&gt; {
  const edges = [[0, 1], [1, 2], [2, 0], [3, 4]];
  assert.equal(hasPathIterative(5, edges, 0, 2), true);
  assert.equal(hasPathIterative(5, edges, 2, 0), true);
  assert.equal(hasPathIterative(5, edges, 0, 4), false);
  assert.equal(hasPathIterative(5, edges, 4, 4), true);

  // Chain of 25,000 nodes: would overflow recursion, must succeed iteratively
  const chainLen = 25000;
  const chain = [];
  for (let i = 0; i &lt; chainLen - 1; i++) chain.push([i, i + 1]);
  assert.equal(hasPathIterative(chainLen, chain, chainLen - 1, 0), true);

  assert.equal(findLabCoordinator(4, [[1, 3], [2, 3], [4, 3]]), 3);
  assert.equal(findLabCoordinator(4, [[1, 3], [2, 3], [4, 3], [3, 1]]), -1);
  assert.equal(findLabCoordinator(1, []), 1);
  assert.equal(findLabCoordinator(3, [[1, 2], [2, 3]]), -1);
});

test('T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid', () =&gt; {
  const grid = [
    ['1', '1', '0', '0', '1'],
    ['1', '0', '0', '1', '1'],
    ['0', '0', '1', '0', '0'],
    ['1', '1', '0', '0', '0'],
  ];
  const snapshot = grid.map((r) =&gt; r.slice());
  const res = scanFloorClusters(grid);
  assert.deepEqual(res, { count: 4, maxArea: 3, totalPerimeter: 26 });
  assert.deepEqual(grid, snapshot);

  // Checkerboard: diagonals are NOT connected
  const diag = [
    ['1', '0', '1'],
    ['0', '1', '0'],
    ['1', '0', '1'],
  ];
  assert.deepEqual(scanFloorClusters(diag), { count: 5, maxArea: 1, totalPerimeter: 20 });

  // All-zero grid
  assert.deepEqual(scanFloorClusters([['0', '0'], ['0', '0']]), {
    count: 0,
    maxArea: 0,
    totalPerimeter: 0,
  });
});

// --- Task 2 tests ---

test('T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path', () =&gt; {
  const edges = [
    [0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [1, 2], [5, 6],
  ];
  const r1 = shortestPathUnweighted(7, edges, 0, 6);
  assert.equal(r1.distance, 4);
  assert.equal(r1.path.length, 5);
  assert.equal(r1.path[0], 0);
  assert.equal(r1.path[r1.path.length - 1], 6);

  // Verify every consecutive step is an actual edge
  const edgeSet = new Set(edges.flatMap(([u, v]) =&gt; [u + '-' + v, v + '-' + u]));
  for (let i = 0; i &lt; r1.path.length - 1; i++) {
    assert.equal(edgeSet.has(r1.path[i] + '-' + r1.path[i + 1]), true);
  }

  assert.deepEqual(shortestPathUnweighted(4, [[0, 1], [2, 3]], 0, 3), {
    distance: -1,
    path: [],
  });
  assert.deepEqual(shortestPathUnweighted(3, [], 2, 2), { distance: 0, path: [2] });
});

test('T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542)', () =&gt; {
  const floor1 = [
    [2, 1, 1, 0],
    [1, 1, 0, 1],
    [0, 1, 1, 2],
  ];
  const snap1 = floor1.map((r) =&gt; r.slice());
  assert.equal(alertSpreadTime(floor1), 2);
  assert.deepEqual(floor1, snap1);

  assert.equal(alertSpreadTime([[2, 1, 0, 1]]), -1);
  assert.equal(alertSpreadTime([[0, 2, 0]]), 0);
  assert.equal(alertSpreadTime([[2, 1, 1, 1, 1, 2]]), 2);

  const exits = [
    [0, 1, 1],
    [1, 1, 1],
    [1, 1, 0],
  ];
  const snapExits = exits.map((r) =&gt; r.slice());
  assert.deepEqual(distanceToNearestExit(exits), [
    [0, 1, 2],
    [1, 2, 1],
    [2, 1, 0],
  ]);
  assert.deepEqual(exits, snapExits);
});

test('T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127)', () =&gt; {
  const heights = [
    [1, 2, 2, 3, 5],
    [3, 2, 3, 4, 4],
    [2, 4, 5, 3, 1],
    [6, 7, 1, 4, 5],
    [5, 1, 1, 2, 4],
  ];
  assert.deepEqual(dualZoneCoverage(heights), [
    [0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0],
  ]);

  // Bowl trap: center cell (1,1) = 1 cannot reach either border
  const bowl = [
    [5, 5, 5],
    [5, 1, 5],
    [5, 5, 5],
  ];
  assert.deepEqual(dualZoneCoverage(bowl), [
    [0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2],
  ]);

  assert.equal(
    minConfigMutations('lab', 'pod', ['lab', 'lad', 'pad', 'pod', 'lob', 'pob']),
    4
  );
  assert.equal(
    minConfigMutations('lab', 'pod', ['lab', 'lad', 'pad']),
    0
  );
  assert.equal(minConfigMutations('same', 'same', ['same']), 1);
});

// --- Task 3 tests ---

test('T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow', () =&gt; {
  // 0-&gt;1, 0-&gt;2, 1-&gt;3, 2-&gt;3, 4-&gt;5 (note: [task, prereq] = prereq -&gt; task)
  const prereqs = [[1, 0], [2, 0], [3, 1], [3, 2], [5, 4]];
  const res = planLabScheduleKahn(6, prereqs);
  assert.equal(res.possible, true);
  assert.equal(res.semesters, 3);
  assert.equal(res.order.length, 6);
  assert.deepEqual(res.stuck, []);
  const pos = new Map(res.order.map((v, i) =&gt; [v, i]));
  for (const [task, pre] of prereqs) {
    assert.ok(pos.get(pre) &lt; pos.get(task), 'prereq ' + pre + ' must precede ' + task);
  }

  // Cycle 1 -&gt; 2 -&gt; 3 -&gt; 1 plus shadow node 4 depending on 2, while 0 -&gt; 5 is independent
  const withCycle = [[2, 1], [3, 2], [1, 3], [4, 2], [5, 0]];
  const cyc = planLabScheduleKahn(6, withCycle);
  assert.equal(cyc.possible, false);
  assert.deepEqual(cyc.order, []);
  assert.equal(cyc.semesters, -1);
  assert.deepEqual(cyc.stuck, [1, 2, 3, 4]);
});

test('T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle', () =&gt; {
  // Diamond + tail: 0-&gt;1, 0-&gt;2, 1-&gt;4, 2-&gt;4, 4-&gt;5, 2-&gt;3 (NO cycle)
  const dagEdges = [[0, 1], [0, 2], [1, 4], [2, 4], [4, 5], [2, 3]];
  const dag = detectCycleThreeColor(6, dagEdges);
  assert.equal(dag.hasCycle, false);
  assert.deepEqual(dag.cycle, []);
  assert.equal(dag.topoOrder.length, 6);
  const pos = new Map(dag.topoOrder.map((v, i) =&gt; [v, i]));
  for (const [u, v] of dagEdges) {
    assert.ok(pos.get(u) &lt; pos.get(v));
  }

  // Cycle 2 -&gt; 3 -&gt; 4 -&gt; 2 attached to 0 -&gt; 1 -&gt; 2
  const cycEdges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]];
  const cyc = detectCycleThreeColor(5, cycEdges);
  assert.equal(cyc.hasCycle, true);
  assert.deepEqual(cyc.topoOrder, []);
  assert.ok(cyc.cycle.length &gt;= 4);
  assert.equal(cyc.cycle[0], cyc.cycle[cyc.cycle.length - 1]);
  const cycEdgeSet = new Set(cycEdges.map(([u, v]) =&gt; u + '-&gt;' + v));
  for (let i = 0; i &lt; cyc.cycle.length - 1; i++) {
    assert.equal(cycEdgeSet.has(cyc.cycle[i] + '-&gt;' + cyc.cycle[i + 1]), true);
  }
});

test('T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802)', () =&gt; {
  // durations: [2, 4, 3, 5, 1]; deps: 0-&gt;1, 0-&gt;2, 1-&gt;3, 2-&gt;3, 3-&gt;4
  // Critical path: 0 (2) -&gt; 1 (6) -&gt; 3 (11) -&gt; 4 (12)
  const cp = projectCriticalPath([2, 4, 3, 5, 1], [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]);
  assert.deepEqual(cp, {
    totalHours: 12,
    earliestFinish: [2, 6, 5, 11, 12],
    blockedByCycle: [],
  });

  // With cycle between 1 &lt;-&gt; 2 and downstream 3, independent task 0 (duration 4) still finishes
  const cpCyc = projectCriticalPath([4, 2, 3, 5], [[1, 2], [2, 1], [2, 3]]);
  assert.deepEqual(cpCyc, {
    totalHours: 4,
    earliestFinish: [4, -1, -1, -1],
    blockedByCycle: [1, 2, 3],
  });

  // Safe states (LC 802)
  assert.deepEqual(findSafeEndpoints([[1, 2], [2, 3], [5], [0], [5], [], []]), [2, 4, 5, 6]);
  assert.deepEqual(findSafeEndpoints([[0]]), []);
  assert.deepEqual(findSafeEndpoints([[1], [2], [1], [0], []]), [4]);
});

// --- Task 4 tests ---

test('T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection', () =&gt; {
  // 0-&gt;1 (4), 0-&gt;2 (1), 2-&gt;1 (2), 1-&gt;3 (1), 2-&gt;3 (6)
  // Best to 1 is 0-&gt;2-&gt;1 (3), best to 3 is 0-&gt;2-&gt;1-&gt;3 (4)
  const edges = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 6]];
  const r = networkLatencyDijkstra(4, edges, 0, 3);
  assert.deepEqual(r.dist, [0, 3, 1, 4]);
  assert.equal(r.allReached, true);
  assert.equal(r.maxReachableDelay, 4);
  assert.deepEqual(r.pathToDst, [0, 2, 1, 3]);

  // Disconnected node 3
  const r2 = networkLatencyDijkstra(4, [[0, 1, 2], [1, 2, 3]], 0, 3);
  assert.equal(r2.allReached, false);
  assert.equal(r2.maxReachableDelay, -1);
  assert.deepEqual(r2.pathToDst, []);

  // Must reject negative weights
  assert.throws(() =&gt; networkLatencyDijkstra(3, [[0, 1, 2], [1, 2, -1]], 0, 2), RangeError);
});

test('T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631)', () =&gt; {
  const flights = [[0, 1, 100], [1, 2, 100], [2, 3, 100], [0, 2, 500], [1, 3, 600]];
  assert.equal(cheapestRouteWithinStops(4, flights, 0, 3, 0), -1);
  assert.equal(cheapestRouteWithinStops(4, flights, 0, 3, 1), 600);
  assert.equal(cheapestRouteWithinStops(4, flights, 0, 3, 2), 300);
  assert.throws(() =&gt; cheapestRouteWithinStops(4, flights, 0, 3, -1), RangeError);

  const terrain = [
    [1, 2, 2],
    [3, 8, 2],
    [5, 3, 5],
  ];
  assert.equal(minEffortPath(terrain), 2);
  assert.equal(minEffortPath([[7]]), 0);
  assert.equal(
    minEffortPath([
      [1, 2, 1, 1, 1],
      [1, 2, 1, 2, 1],
      [1, 2, 1, 2, 1],
      [1, 2, 1, 2, 1],
      [1, 1, 1, 2, 1],
    ]),
    0
  );
});

test('T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584)', () =&gt; {
  const dsu = new DisjointSet(5);
  assert.equal(dsu.components, 5);
  assert.equal(dsu.union(0, 1), true);
  assert.equal(dsu.union(1, 2), true);
  assert.equal(dsu.union(0, 2), false);
  assert.equal(dsu.connected(0, 2), true);
  assert.equal(dsu.connected(0, 3), false);
  assert.equal(dsu.components, 3);

  assert.deepEqual(findRedundantCable([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]), [1, 4]);
  assert.deepEqual(findRedundantCable([[1, 2], [1, 3], [2, 3]]), [2, 3]);

  const merged = mergeUserIdentities([
    ['Minh', 'minh1@fpt.edu.vn', 'minh2@fpt.edu.vn'],
    ['Minh', 'minh3@fpt.edu.vn'],
    ['Minh', 'minh2@fpt.edu.vn', 'minh3@fpt.edu.vn'],
    ['Lan', 'lan@fpt.edu.vn'],
  ]);
  assert.deepEqual(merged, [
    ['Lan', 'lan@fpt.edu.vn'],
    ['Minh', 'minh1@fpt.edu.vn', 'minh2@fpt.edu.vn', 'minh3@fpt.edu.vn'],
  ]);

  assert.equal(minCableCostMST([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]), 20);
  assert.equal(minCableCostMST([[3, 12], [-2, 5], [-4, 1]]), 18);
  assert.equal(minCableCostMST([[5, 5]]), 0);
});
EOF
cat &gt; khoi-dau/incident-buggy.mjs &lt;&lt;'EOF'
// LabFlow — 4 production incidents to diagnose &amp; fix in Task 5 (Chapter 7: Graphs)
// Run: node --test --test-reporter=spec incident.test.mjs

// --- Incident 7A: Lab station connectivity check returns inconsistent answers ---
export function canReachStationBuggy(n, cables, src, dst) {
  const adj = new Array(n).fill([]);
  for (const [u, v] of cables) {
    adj[u].push(v);
  }
  const seen = new Uint8Array(n);
  const stack = [src];
  seen[src] = 1;
  while (stack.length &gt; 0) {
    const u = stack.pop();
    if (u === dst) return true;
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = 1;
        stack.push(v);
      }
    }
  }
  return false;
}

// --- Incident 7B: Sensor zone scanner inflates queue work and crashes on large rooms ---
export function scanActiveZoneBuggy(grid, sr, sc) {
  const R = grid.length;
  const C = grid[0].length;
  if (grid[sr][sc] !== 1) return { area: 0, enqueueCount: 0 };

  if (R * C &gt; 10000) {
    const visited = new Uint8Array(R * C);
    let area = 0;
    function dfs(r, c) {
      if (r &lt; 0 || r &gt;= R || c &lt; 0 || c &gt;= C) return;
      const id = r * C + c;
      if (visited[id] || grid[r][c] !== 1) return;
      visited[id] = 1;
      area++;
      dfs(r + 1, c);
      dfs(r - 1, c);
      dfs(r, c + 1);
      dfs(r, c - 1);
    }
    dfs(sr, sc);
    return { area, enqueueCount: area };
  }

  const visited = new Uint8Array(R * C);
  const queue = [sr * C + sc];
  let head = 0;
  let area = 0;
  let enqueueCount = 1;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (head &lt; queue.length) {
    const cur = queue[head++];
    if (visited[cur]) continue;
    visited[cur] = 1;
    area++;
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; grid[nr][nc] === 1 &amp;&amp; !visited[nr * C + nc]) {
        queue.push(nr * C + nc);
        enqueueCount++;
      }
    }
  }
  return { area, enqueueCount };
}

// --- Incident 7C: Prerequisite validator rejects valid plans and returns inverted order ---
export function validateAndOrderPlanBuggy(n, prerequisites) {
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [task, prereq] of prerequisites) {
    out[task].push(prereq);
    indeg[prereq]++;
  }

  const visited = new Uint8Array(n);
  function hasCycleDfs(u) {
    visited[u] = 1;
    for (const v of out[u]) {
      if (visited[v]) return true;
      if (hasCycleDfs(v)) return true;
    }
    return false;
  }

  for (let i = 0; i &lt; n; i++) {
    if (!visited[i] &amp;&amp; hasCycleDfs(i)) {
      return { valid: false, order: [] };
    }
  }

  const queue = [];
  for (let i = 0; i &lt; n; i++) if (indeg[i] === 0) queue.push(i);
  const order = [];
  let head = 0;
  while (head &lt; queue.length) {
    const u = queue[head++];
    order.push(u);
    for (const v of out[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return { valid: order.length === n, order };
}

// --- Incident 7D: Hop-limited routing violates hop budget and fails on negative relay adjustment ---
export function routeWithMaxStopsBuggy(n, links, src, dst, maxStops) {
  const INF = 1e15;
  const cost = new Array(n).fill(INF);
  cost[src] = 0;
  for (let round = 0; round &lt;= maxStops; round++) {
    for (const [u, v, w] of links) {
      if (cost[u] + w &lt; cost[v]) {
        cost[v] = cost[u] + w;
      }
    }
  }
  return cost[dst] === INF ? -1 : cost[dst];
}

export function shortestWithAdjustmentBuggy(n, links, src, dst) {
  const INF = 1e15;
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v, w] of links) adj[u].push([v, w]);
  const dist = new Array(n).fill(INF);
  const done = new Uint8Array(n);
  dist[src] = 0;

  for (let iter = 0; iter &lt; n; iter++) {
    let u = -1;
    for (let i = 0; i &lt; n; i++) {
      if (!done[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
    }
    if (u === -1 || dist[u] === INF) break;
    done[u] = 1;
    for (const [v, w] of adj[u]) {
      if (!done[v] &amp;&amp; dist[u] + w &lt; dist[v]) {
        dist[v] = dist[u] + w;
      }
    }
  }
  return dist[dst] === INF ? -1 : dist[dst];
}
EOF
cat &gt; khoi-dau/incident.test.mjs &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canReachStationBuggy,
  scanActiveZoneBuggy,
  validateAndOrderPlanBuggy,
  routeWithMaxStopsBuggy,
  shortestWithAdjustmentBuggy,
} from './incident-buggy.mjs';

test('Incident 7A — bidirectional station links stay isolated per component and work in both directions', () =&gt; {
  // Component 1: 0-1-2; Component 2: 3-4
  const cables = [[0, 1], [1, 2], [3, 4]];
  assert.equal(canReachStationBuggy(5, cables, 0, 2), true);
  assert.equal(canReachStationBuggy(5, cables, 2, 0), true);
  assert.equal(canReachStationBuggy(5, cables, 4, 3), true);
  assert.equal(canReachStationBuggy(5, cables, 0, 4), false);
  assert.equal(canReachStationBuggy(5, cables, 3, 1), false);
});

test('Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room', () =&gt; {
  const small = Array.from({ length: 60 }, () =&gt; new Array(60).fill(1));
  const rSmall = scanActiveZoneBuggy(small, 0, 0);
  assert.equal(rSmall.area, 3600);
  assert.equal(rSmall.enqueueCount, 3600);

  const large = Array.from({ length: 250 }, () =&gt; new Array(250).fill(1));
  const rLarge = scanActiveZoneBuggy(large, 0, 0);
  assert.equal(rLarge.area, 62500);
  assert.equal(rLarge.enqueueCount, 62500);
});

test('Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles', () =&gt; {
  // [task, prereq] =&gt; prereq -&gt; task: 0-&gt;1, 0-&gt;2, 1-&gt;4, 2-&gt;4, 4-&gt;5, 2-&gt;3
  const prereqs = [[1, 0], [2, 0], [4, 1], [4, 2], [5, 4], [3, 2]];
  const res = validateAndOrderPlanBuggy(6, prereqs);
  assert.equal(res.valid, true);
  assert.equal(res.order.length, 6);
  const pos = new Map(res.order.map((v, i) =&gt; [v, i]));
  for (const [task, prereq] of prereqs) {
    assert.ok(pos.get(prereq) &lt; pos.get(task), 'prereq ' + prereq + ' must come before ' + task);
  }

  // Real cycle: 0 -&gt; 1 -&gt; 2 -&gt; 0
  const cyc = validateAndOrderPlanBuggy(3, [[1, 0], [2, 1], [0, 2]]);
  assert.equal(cyc.valid, false);
  assert.deepEqual(cyc.order, []);
});

test('Incident 7D — hop-limited router respects maxStops and handles negative relay offset', () =&gt; {
  // 0-&gt;1 (80), 1-&gt;2 (90), 2-&gt;3 (70), 0-&gt;3 (450)
  // maxStops = 1 allows at most 2 edges: 0-&gt;3 (450) is valid; 0-&gt;1-&gt;2-&gt;3 (240) needs 3 edges!
  const links = [[0, 1, 80], [1, 2, 90], [2, 3, 70], [0, 3, 450]];
  assert.equal(routeWithMaxStopsBuggy(4, links, 0, 3, 1), 450);
  assert.equal(routeWithMaxStopsBuggy(4, links, 0, 3, 2), 240);
  assert.equal(routeWithMaxStopsBuggy(4, links, 0, 2, 0), -1);

  // Graph with a negative adjustment edge (no negative cycle):
  // 0-&gt;1 (3), 0-&gt;2 (7), 2-&gt;1 (-5), 1-&gt;3 (2) =&gt; 0-&gt;2-&gt;1-&gt;3 costs 7 + (-5) + 2 = 4 (NOT 3 + 2 = 5)
  const adjLinks = [[0, 1, 3], [0, 2, 7], [2, 1, -5], [1, 3, 2]];
  assert.equal(shortestWithAdjustmentBuggy(4, adjLinks, 0, 3), 4);
});
EOF
cat &gt; khoi-dau/bench.mjs &lt;&lt;'EOF'
// LabFlow — Differential testing (200 seeded trials) &amp; 4 real benchmarks (Task 6)
// Run: node bench.mjs
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import {
  buildAdj,
  scanFloorClusters,
  shortestPathUnweighted,
  planLabScheduleKahn,
  detectCycleThreeColor,
  networkLatencyDijkstra,
  DisjointSet,
  minCableCostMST,
} from './lab7.mjs';

function makeRng(seed) {
  let s = seed &gt;&gt;&gt; 0;
  return () =&gt; {
    s = (Math.imul(s, 1664525) + 1013904223) &gt;&gt;&gt; 0;
    return s / 4294967296;
  };
}

// --- Task 6A: YOUR O(V^2) array-based Dijkstra referee (Lesson 7.4) ---
function refDijkstraArray(n, edges, src) {
  // TODO: implement the simple O(V^2) array-scan Dijkstra (no MinHeap)
  // Build adjacency list of [v, w] pairs, keep dist[n] filled with Infinity, done = new Uint8Array(n)
  // Set dist[src] = 0; repeat n times: pick unvisited u with smallest dist[u], mark done[u] = 1, relax outgoing edges
  // Return the dist array
  throw new Error('TODO: implement refDijkstraArray');
}

// --- Built-in referees for the other 3 differential checks ---

function refUnweightedDistMatrix(n, edges, src, dst) {
  const mat = Array.from({ length: n }, () =&gt; new Uint8Array(n));
  for (const [u, v] of edges) {
    mat[u][v] = 1;
    mat[v][u] = 1;
  }
  const dist = new Int32Array(n).fill(-1);
  dist[src] = 0;
  const q = [src];
  let head = 0;
  while (head &lt; q.length) {
    const u = q[head++];
    if (u === dst) return dist[u];
    for (let v = 0; v &lt; n; v++) {
      if (mat[u][v] &amp;&amp; dist[v] === -1) {
        dist[v] = dist[u] + 1;
        q.push(v);
      }
    }
  }
  return -1;
}

function refPrimMST(points) {
  const n = points.length;
  if (n &lt;= 1) return 0;
  const inTree = new Uint8Array(n);
  const minCost = new Array(n).fill(Infinity);
  minCost[0] = 0;
  let total = 0;
  for (let step = 0; step &lt; n; step++) {
    let u = -1;
    for (let i = 0; i &lt; n; i++) {
      if (!inTree[i] &amp;&amp; (u === -1 || minCost[i] &lt; minCost[u])) u = i;
    }
    inTree[u] = 1;
    total += minCost[u];
    for (let v = 0; v &lt; n; v++) {
      if (!inTree[v]) {
        const d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);
        if (d &lt; minCost[v]) minCost[v] = d;
      }
    }
  }
  return total;
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  {
    label: 'direct slow edge beaten by 3-hop shortcut',
    n: 4,
    edges: [[0, 3, 50], [0, 1, 5], [1, 2, 6], [2, 3, 7]],
    src: 0,
    dst: 3,
  },
  // TODO: add at least 1 more custom edge case object { label, n, edges, src, dst }
];

function runDiffTests() {
  const rng = makeRng(202607);
  let total = 0;

  // 1. 50 trials: networkLatencyDijkstra (MinHeap) vs refDijkstraArray (O(V^2))
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rng() * 25);
    const eCount = Math.floor(rng() * (n * 3));
    const edges = [];
    for (let i = 0; i &lt; eCount; i++) {
      const u = Math.floor(rng() * n);
      const v = Math.floor(rng() * n);
      const w = Math.floor(rng() * 50);
      edges.push([u, v, w]);
    }
    const src = Math.floor(rng() * n);
    const dst = Math.floor(rng() * n);
    const got = networkLatencyDijkstra(n, edges, src, dst);
    const expectedDist = refDijkstraArray(n, edges, src);
    assert.deepEqual(got.dist, expectedDist, 'Dijkstra mismatch on trial ' + t);
    if (expectedDist[dst] === Infinity) {
      assert.deepEqual(got.pathToDst, []);
    } else {
      assert.equal(got.pathToDst[0], src);
      assert.equal(got.pathToDst[got.pathToDst.length - 1], dst);
    }
    total++;
  }

  // 2. 50 trials: shortestPathUnweighted vs matrix BFS referee
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rng() * 25);
    const eCount = Math.floor(rng() * (n * 2));
    const edges = [];
    for (let i = 0; i &lt; eCount; i++) {
      edges.push([Math.floor(rng() * n), Math.floor(rng() * n)]);
    }
    const src = Math.floor(rng() * n);
    const dst = Math.floor(rng() * n);
    const got = shortestPathUnweighted(n, edges, src, dst);
    const exp = refUnweightedDistMatrix(n, edges, src, dst);
    assert.equal(got.distance, exp, 'BFS mismatch on trial ' + t);
    if (exp === -1) assert.deepEqual(got.path, []);
    else assert.equal(got.path.length, exp + 1);
    total++;
  }

  // 3. 50 trials: planLabScheduleKahn vs detectCycleThreeColor agreement + edge validity
  for (let t = 0; t &lt; 50; t++) {
    const n = 2 + Math.floor(rng() * 20);
    const makeDag = t % 2 === 0;
    const edges = [];
    const prereqs = [];
    const eCount = Math.floor(rng() * (n * 2));
    for (let i = 0; i &lt; eCount; i++) {
      let u = Math.floor(rng() * n);
      let v = Math.floor(rng() * n);
      if (makeDag) {
        if (u === v) continue;
        if (u &gt; v) {
          const tmp = u;
          u = v;
          v = tmp;
        }
      }
      edges.push([u, v]);
      prereqs.push([v, u]);
    }
    const kahn = planLabScheduleKahn(n, prereqs);
    const dfs = detectCycleThreeColor(n, edges);
    assert.equal(kahn.possible, !dfs.hasCycle, 'Cycle agreement mismatch on trial ' + t);
    if (kahn.possible) {
      const posK = new Map(kahn.order.map((x, i) =&gt; [x, i]));
      const posD = new Map(dfs.topoOrder.map((x, i) =&gt; [x, i]));
      for (const [u, v] of edges) {
        assert.ok(posK.get(u) &lt; posK.get(v));
        assert.ok(posD.get(u) &lt; posD.get(v));
      }
    }
    total++;
  }

  // 4. 50 trials: minCableCostMST (Kruskal + DisjointSet) vs refPrimMST (O(n^2) Prim)
  for (let t = 0; t &lt; 50; t++) {
    const n = 1 + Math.floor(rng() * 25);
    const points = Array.from({ length: n }, () =&gt; [
      Math.floor(rng() * 201) - 100,
      Math.floor(rng() * 201) - 100,
    ]);
    assert.equal(minCableCostMST(points), refPrimMST(points), 'MST mismatch on trial ' + t);
    total++;
  }

  console.log('DIFF-TEST: ' + total + '/200 PASS (4 algorithms verified against referees)');

  assert.ok(
    CUSTOM_EDGE_CASES.length &gt;= 2,
    'Add at least 1 custom edge case to CUSTOM_EDGE_CASES in bench.mjs'
  );
  for (const tc of CUSTOM_EDGE_CASES) {
    const got = networkLatencyDijkstra(tc.n, tc.edges, tc.src, tc.dst);
    const exp = refDijkstraArray(tc.n, tc.edges, tc.src);
    assert.deepEqual(got.dist, exp, 'Custom edge case failed: ' + tc.label);
  }
  console.log('CUSTOM-EDGE: ' + CUSTOM_EDGE_CASES.length + '/' + CUSTOM_EDGE_CASES.length + ' PASS');
}

// --- Helpers for Benchmarks ---

function timeMs(fn) {
  const t0 = performance.now();
  const res = fn();
  return { ms: performance.now() - t0, res };
}

function makeSparseGraph(V, rng) {
  const edges = [];
  for (let u = 0; u &lt; V; u++) {
    edges.push([u, (u + 1) % V, 1 + Math.floor(rng() * 50)]);
    for (let k = 0; k &lt; 3; k++) {
      edges.push([u, Math.floor(rng() * V), 1 + Math.floor(rng() * 50)]);
    }
  }
  return edges;
}

function bfsMatrix(V, edges) {
  const mat = new Uint8Array(V * V);
  for (const [u, v] of edges) mat[u * V + v] = 1;
  const seen = new Uint8Array(V);
  const q = new Int32Array(V);
  let head = 0;
  let tail = 0;
  seen[0] = 1;
  q[tail++] = 0;
  while (head &lt; tail) {
    const u = q[head++];
    const row = u * V;
    for (let v = 0; v &lt; V; v++) {
      if (mat[row + v] &amp;&amp; !seen[v]) {
        seen[v] = 1;
        q[tail++] = v;
      }
    }
  }
  return tail;
}

function bfsList(V, edges) {
  const adj = buildAdj(V, edges.map(([u, v]) =&gt; [u, v]), true);
  const seen = new Uint8Array(V);
  const q = new Int32Array(V);
  let head = 0;
  let tail = 0;
  seen[0] = 1;
  q[tail++] = 0;
  while (head &lt; tail) {
    const u = q[head++];
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = 1;
        q[tail++] = v;
      }
    }
  }
  return tail;
}

function bfsMarkOnEnqueue(N) {
  const seen = new Uint8Array(N * N);
  const q = new Int32Array(N * N);
  let head = 0;
  let tail = 0;
  seen[0] = 1;
  q[tail++] = 0;
  let enqueues = 1;
  let maxQ = 1;
  const drs = [1, -1, 0, 0];
  const dcs = [0, 0, 1, -1];
  while (head &lt; tail) {
    const cur = q[head++];
    const r = (cur / N) | 0;
    const c = cur % N;
    for (let d = 0; d &lt; 4; d++) {
      const nr = r + drs[d];
      const nc = c + dcs[d];
      if (nr &gt;= 0 &amp;&amp; nr &lt; N &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; N) {
        const nid = nr * N + nc;
        if (!seen[nid]) {
          seen[nid] = 1;
          q[tail++] = nid;
          enqueues++;
          const sz = tail - head;
          if (sz &gt; maxQ) maxQ = sz;
        }
      }
    }
  }
  return { visited: tail, enqueues, maxQ };
}

function bfsMarkOnDequeue(N) {
  const seen = new Uint8Array(N * N);
  const q = [];
  let head = 0;
  q.push(0);
  let enqueues = 1;
  let maxQ = 1;
  let visited = 0;
  const drs = [1, -1, 0, 0];
  const dcs = [0, 0, 1, -1];
  while (head &lt; q.length) {
    const cur = q[head++];
    if (seen[cur]) continue;
    seen[cur] = 1;
    visited++;
    const r = (cur / N) | 0;
    const c = cur % N;
    for (let d = 0; d &lt; 4; d++) {
      const nr = r + drs[d];
      const nc = c + dcs[d];
      if (nr &gt;= 0 &amp;&amp; nr &lt; N &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; N) {
        const nid = nr * N + nc;
        if (!seen[nid]) {
          q.push(nid);
          enqueues++;
          const sz = q.length - head;
          if (sz &gt; maxQ) maxQ = sz;
        }
      }
    }
  }
  return { visited, enqueues, maxQ };
}

function naiveUnionFindBench(n) {
  const parent = Array.from({ length: n }, (_, i) =&gt; i);
  let hops = 0;
  function find(x) {
    while (parent[x] !== x) {
      x = parent[x];
      hops++;
    }
    return x;
  }
  for (let i = 0; i &lt; n - 1; i++) {
    const ra = find(i);
    const rb = find(i + 1);
    if (ra !== rb) parent[ra] = rb;
  }
  for (let i = 0; i &lt; n; i++) find(i % 2 === 0 ? 0 : n - 1);
  return hops;
}

function optimizedUnionFindBench(n) {
  const dsu = new DisjointSet(n);
  let hops = 0;
  function findCount(x) {
    let r = x;
    while (dsu.parent[r] !== r) {
      r = dsu.parent[r];
      hops++;
    }
    while (x !== r) {
      const next = dsu.parent[x];
      dsu.parent[x] = r;
      x = next;
      hops++;
    }
    return r;
  }
  for (let i = 0; i &lt; n - 1; i++) {
    let ra = findCount(i);
    let rb = findCount(i + 1);
    if (ra !== rb) {
      if (dsu.size[ra] &lt; dsu.size[rb]) {
        const tmp = ra;
        ra = rb;
        rb = tmp;
      }
      dsu.parent[rb] = ra;
      dsu.size[ra] += dsu.size[rb];
    }
  }
  for (let i = 0; i &lt; n; i++) findCount(i % 2 === 0 ? 0 : n - 1);
  return hops;
}

function runBenchmarks() {
  const rng = makeRng(909);

  console.log('');
  console.log('--- Benchmark 1: Adjacency Matrix O(V^2) vs Adjacency List O(V + E) (Lesson 7.1) ---');
  for (const V of [2000, 8000]) {
    const edges = makeSparseGraph(V, rng);
    const tMat = timeMs(() =&gt; bfsMatrix(V, edges));
    const tList = timeMs(() =&gt; bfsList(V, edges));
    assert.equal(tMat.res, V);
    assert.equal(tList.res, V);
    console.log(
      'V=' + String(V).padStart(4) + ' E=' + String(edges.length).padStart(5) +
      ' | cells(mat)=' + (V * V) +
      ' | matrix=' + tMat.ms.toFixed(2) + ' ms' +
      ' | list=' + tList.ms.toFixed(2) + ' ms'
    );
  }

  console.log('');
  console.log('--- Benchmark 2: BFS Mark Timing (400x400) &amp; Recursive DFS Limit (200x200) (Lesson 7.2) ---');
  const tEnq = timeMs(() =&gt; bfsMarkOnEnqueue(400));
  const tDeq = timeMs(() =&gt; bfsMarkOnDequeue(400));
  assert.equal(tEnq.res.visited, 160000);
  assert.equal(tDeq.res.visited, 160000);
  console.log(
    '400x400 mark-on-enqueue | enqueues=' + tEnq.res.enqueues +
    ' | maxQ=' + tEnq.res.maxQ + ' | time=' + tEnq.ms.toFixed(2) + ' ms'
  );
  console.log(
    '400x400 mark-on-dequeue | enqueues=' + tDeq.res.enqueues +
    ' | maxQ=' + tDeq.res.maxQ + ' | time=' + tDeq.ms.toFixed(2) + ' ms'
  );

  const solidGrid = Array.from({ length: 200 }, () =&gt; new Array(200).fill('1'));
  let maxDepth = 0;
  let crashed = false;
  const seenRec = new Uint8Array(200 * 200);
  function recFlood(r, c, depth) {
    if (depth &gt; maxDepth) maxDepth = depth;
    seenRec[r * 200 + c] = 1;
    if (r + 1 &lt; 200 &amp;&amp; !seenRec[(r + 1) * 200 + c]) recFlood(r + 1, c, depth + 1);
    if (r - 1 &gt;= 0 &amp;&amp; !seenRec[(r - 1) * 200 + c]) recFlood(r - 1, c, depth + 1);
    if (c + 1 &lt; 200 &amp;&amp; !seenRec[r * 200 + (c + 1)]) recFlood(r, c + 1, depth + 1);
    if (c - 1 &gt;= 0 &amp;&amp; !seenRec[r * 200 + (c - 1)]) recFlood(r, c - 1, depth + 1);
  }
  try {
    recFlood(0, 0, 1);
  } catch (err) {
    crashed = err instanceof RangeError;
  }
  const tIter = timeMs(() =&gt; scanFloorClusters(solidGrid));
  assert.equal(tIter.res.maxArea, 40000);
  console.log(
    '200x200 solid | recursive-crash=' + crashed +
    ' (depth~' + maxDepth + ')' +
    ' | iterative-DFS=' + tIter.ms.toFixed(2) + ' ms (area=' + tIter.res.maxArea + ')'
  );

  console.log('');
  console.log('--- Benchmark 3: Dijkstra Array O(V^2) vs MinHeap O(E log V) on Sparse Graph (Lesson 7.4) ---');
  for (const V of [2000, 10000]) {
    const edges = makeSparseGraph(V, rng);
    const tArr = timeMs(() =&gt; refDijkstraArray(V, edges, 0));
    const tHeap = timeMs(() =&gt; networkLatencyDijkstra(V, edges, 0, V - 1));
    assert.deepEqual(tHeap.res.dist, tArr.res);
    console.log(
      'V=' + String(V).padStart(5) + ' E=' + String(edges.length).padStart(5) +
      ' | array O(V^2)=' + tArr.ms.toFixed(2) + ' ms' +
      ' | heap O(E log V)=' + tHeap.ms.toFixed(2) + ' ms'
    );
  }

  console.log('');
  console.log('--- Benchmark 4: Union-Find Naive O(n^2) vs Size+Compression O(n alpha(n)) (Lesson 7.4) ---');
  for (const n of [2000, 8000]) {
    const tNaive = timeMs(() =&gt; naiveUnionFindBench(n));
    const tOpt = timeMs(() =&gt; optimizedUnionFindBench(n));
    console.log(
      'n=' + String(n).padStart(4) +
      ' | naive-hops=' + String(tNaive.res).padStart(8) + ' (' + tNaive.ms.toFixed(2) + ' ms)' +
      ' | opt-hops=' + String(tOpt.res).padStart(5) + ' (' + tOpt.ms.toFixed(2) + ' ms)'
    );
  }
}

runDiffTests();
runBenchmarks();
EOF
cat &gt; khoi-dau/NOTES.md &lt;&lt;'EOF'
# Lab 7 Notes — Incident Root Causes &amp; Benchmark Takeaways

## 7A
- Root cause &amp; fix (1-2 sentences):

## 7B
- Root cause &amp; fix (1-2 sentences):

## 7C
- Root cause &amp; fix (1-2 sentences):

## 7D
- Root cause &amp; fix (1-2 sentences):

## Benchmark 1
- From V = 2,000 to V = 8,000 (4x vertices), matrix cells jump 16x (4,000,000 -&gt; 64,000,000) while edge count E grows 4x (8,000 -&gt; 32,000). Why does O(V^2) grow much faster than O(V + E), and why is matrix allocation dangerous on API inputs?

## Benchmark 2
- Why does marking on dequeue nearly double enqueueCount on a 400x400 grid, and why does recursive DFS crash on a solid 200x200 grid while iterative DFS finishes cleanly?

## Benchmark 3
- At V = 2,000 vs V = 10,000 on sparse graphs (E = 4V), how do O(V^2) array Dijkstra and O(E log V) heap Dijkstra scale, and when is the array version still acceptable?

## Benchmark 4
- Why does naive Union-Find jump ~32M pointer hops at n = 8,000 while union-by-size + path compression stays near O(n)?
EOF</code></pre>
<p>Chuyển vào thư mục <code>khoi-dau</code> và chạy thử bộ test lần đầu để chắc chắn khung chạy hoạt động bình thường (cả 12 test Nhiệm vụ 1–4 phải báo đỏ gọn với <code>Error: TODO</code>):</p>
<pre><code class="language-bash">cd khoi-dau
node --test --test-reporter=spec lab7.test.mjs</code></pre>
<p>Output khởi đầu mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây trên máy bạn sẽ khác):</p>
<div class="out">✖ T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists (1.290625ms)
✖ T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997) (0.0945ms)
✖ T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid (0.073667ms)
✖ T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path (0.075209ms)
✖ T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542) (0.068625ms)
✖ T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127) (0.059958ms)
✖ T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow (0.074834ms)
✖ T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle (0.072708ms)
✖ T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802) (0.079166ms)
✖ T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection (0.103458ms)
✖ T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631) (0.072083ms)
✖ T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584) (0.067958ms)
ℹ tests 12
ℹ suites 0
ℹ pass 0
ℹ fail 12
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 71.062458
…</div>

<h3>🛠 Các nhiệm vụ</h3>
<p>Trước khi gõ bất kỳ hàm nào, đi đúng theo dòng chảy Bước 0 chọn thuật toán đồ thị của Chương 7:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">Gọi tên V, E &amp; cách lưu</span><span class="lz-d">Xác định đỉnh, cạnh, có hướng hay vô hướng, có trọng số không. Mặc định danh sách kề O(V + E); lưới thì tính 4/8 láng giềng tại chỗ.</span></div>
<div class="lz-step"><span class="lz-k">Không trọng số</span><span class="lz-t">BFS hoặc DFS lặp</span><span class="lz-d">Ít bước nhất hoặc lan nhiều nguồn =&gt; BFS (đánh dấu lúc đẩy vào). Đếm cụm / tô loang =&gt; DFS/BFS lặp.</span></div>
<div class="lz-step"><span class="lz-k">Phụ thuộc</span><span class="lz-t">Kahn hoặc DFS 3 màu</span><span class="lz-d">Tiên quyết, số học kỳ, đường găng, đỉnh an toàn =&gt; Kahn. Cần in chính xác đường đi chu trình =&gt; DFS 3 màu.</span></div>
<div class="lz-step"><span class="lz-k">Trọng số / Nhóm</span><span class="lz-t">Dijkstra, BF hoặc DSU</span><span class="lz-d">Trọng số &gt;= 0 hoặc minimax =&gt; Dijkstra MinHeap. Giới hạn chặng hoặc cạnh âm =&gt; Bellman-Ford. Nhóm động / MST =&gt; DisjointSet.</span></div>
</div>

<h4>Nhiệm vụ 1 — Biểu diễn đồ thị, Duyệt lặp, Mẹo chỉ cần bậc &amp; Lưới ngầm (~40 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-1-bieu-dien">Bài 7.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">Bài 7.5</a> chỉ ra một nửa số lỗi đồ thị xảy ra trước khi thuật toán kịp chạy — dùng chung mảng do <code>fill([])</code>, quên thêm mũi tên ngược, cấp phát O(V^2) theo đầu vào client, hoặc làm biến đổi lưới của hàm gọi. Nhiệm vụ này xây phần móng an toàn cho LabFlow.</p>
<p><strong>Cần cài đặt trong <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>buildAdj(n, edges, directed = false)</code>: chặn <code>n</code> sai hoặc quá lớn (<code>!Number.isInteger(n) || n &lt; 0 || n &gt; 200000</code>) và đỉnh ngoài biên bằng <code>RangeError</code>; cấp phát <code>n</code> mảng riêng bằng <code>Array.from({ length: n }, () =&gt; [])</code>; thêm <code>u -&gt; v</code> (và <code>v -&gt; u</code> nếu vô hướng).</li>
  <li><code>hasPathIterative(n, edges, src, dst)</code> (LC 1971): kiểm đường đi vô hướng bằng stack tường minh và <code>Uint8Array</code> <code>seen</code> đánh dấu <em>ngay lúc đẩy vào stack</em>, chạy mượt trên chuỗi 25.000 đỉnh mà không đệ quy.</li>
  <li><code>findLabCoordinator(n, trusts)</code> (LC 997): đánh số người <code>1..n</code>; chỉ giữ đúng một mảng điểm <code>score[i] = indeg - outdeg</code> (<code>Int32Array(n + 1)</code>), không dựng danh sách kề.</li>
  <li><code>scanFloorClusters(grid)</code> (LC 200 + LC 695 + LC 463): quét các cụm cảm biến <code>'1'</code> nối 4 hướng bằng DFS lặp và mảng <code>Uint8Array(R * C)</code> <code>visited</code> riêng (không sửa <code>grid</code>). Với mỗi ô lấy ra, mỗi hướng kề chạm biên hoặc không phải <code>'1'</code> cộng 1 vào <code>totalPerimeter</code> (kiểm biên TRƯỚC khi đọc <code>grid[nr][nc]</code>). Trả về <code>{ count, maxArea, totalPerimeter }</code>.</li>
</ul>
<p>Chạy kiểm thử Nhiệm vụ 1:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T1[.]" lab7.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây trên máy bạn sẽ khác):</p>
<div class="out">✔ T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists (1.780458ms)
✔ T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997) (8.27ms)
✔ T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid (0.30475ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.178208</div>
<p><strong>Đạt khi:</strong> đủ 3 test <code>T1.1</code>–<code>T1.3</code> xanh (<code>pass 3</code>, <code>fail 0</code>), vượt qua chuỗi 25.000 đỉnh và giữ nguyên <code>grid</code> đầu vào.</p>

<h4>Nhiệm vụ 2 — BFS một nguồn, Lan truyền nhiều nguồn, Đi ngược từ biên &amp; Đồ thị trạng thái ngầm (~45 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-2-bfs-dfs">Bài 7.2</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">Bài 7.5</a> cho thấy chỉ một khung BFS — hàng đợi có chỉ số đầu hàng <code>head</code> (từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">Bài 3.2</a>) kèm đánh dấu lúc đưa vào hàng — giải trọn 5 kiểu bài phỏng vấn kinh điển chỉ bằng cách chọn đúng biên xuất phát.</p>
<p><strong>Cần cài đặt trong <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>shortestPathUnweighted(n, edges, src, dst)</code>: BFS vô hướng dùng chỉ số đầu hàng <code>head</code> (không gọi <code>Array.shift()</code>), giữ mảng <code>dist</code> và <code>parent</code> khởi tạo <code>-1</code>; gán <code>dist[v]</code> lúc đẩy vào hàng và lần ngược <code>parent</code> từ <code>dst</code> để trả <code>{ distance, path }</code>.</li>
  <li><code>alertSpreadTime(grid)</code> (LC 994): BFS nhiều nguồn (multi-source BFS) trên bản sao lưới (không sửa lưới gốc). Cho mọi ô <code>2</code> vào tầng 0, đếm số ô <code>1</code> ban đầu, loang từng tầng bằng mảng <code>next</code>, trả số phút ít nhất hoặc <code>-1</code> nếu còn ô <code>1</code> không nhận được cảnh báo.</li>
  <li><code>distanceToNearestExit(grid)</code> (LC 542): đưa mọi ô cửa thoát hiểm <code>0</code> vào hàng đợi ở khoảng cách <code>0</code> và tính khoảng cách ngắn nhất 4 hướng cho mọi ô trong O(R*C).</li>
  <li><code>dualZoneCoverage(heights)</code> (LC 417): chạy hai lượt BFS ngược — một lượt từ biên trên/trái (Vùng A) và một lượt từ biên dưới/phải (Vùng B) — chỉ leo lên dốc (<code>heights[nr][nc] &gt;= heights[r][c]</code>). Trả danh sách <code>[r, c]</code> đã sắp xếp thuộc giao hai lượt.</li>
  <li><code>minConfigMutations(start, target, bank)</code> (LC 127): đưa <code>bank</code> vào <code>Set</code>, sinh 26 chữ thường ở từng vị trí trong <code>L</code> vị trí (O(N * 26 * L) thay vì so mọi cặp O(N^2 * L)), xoá khỏi <code>Set</code> lúc đưa vào hàng để đánh dấu đã thăm, trả số mã trên chuỗi ngắn nhất (hoặc <code>0</code>).</li>
</ul>
<p>Chạy kiểm thử Nhiệm vụ 2:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T2[.]" lab7.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây sẽ khác):</p>
<div class="out">✔ T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path (1.003083ms)
✔ T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542) (1.51325ms)
✔ T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127) (0.442166ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 69.316291</div>
<p><strong>Đạt khi:</strong> đủ 3 test <code>T2.1</code>–<code>T2.3</code> xanh (<code>pass 3</code>, <code>fail 0</code>) và không làm biến đổi các lưới đầu vào.</p>

<h4>Nhiệm vụ 3 — Sắp xếp tô-pô (Kahn), Rút chu trình DFS ba màu, Đường găng &amp; Đỉnh an toàn (~40 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">Bài 7.3</a> nối liền Course Schedule II (LC 210), sơ đồ môn tiên quyết thật ngành SE FPTU, hàm <code>criticalPath</code> trong <code>planning.service.ts</code> của CT Work và DFS ba màu trong <code>sqlDesign/layout.ts</code>. Hiểu rõ khi nào Kahn hơn DFS (xếp theo học kỳ, không đệ quy, liệt kê cái bóng chu trình) và khi nào DFS ba màu hơn Kahn (in đúng vòng lặp) là câu hỏi nối tiếp cực phổ biến.</p>
<p><strong>Cần cài đặt trong <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>planLabScheduleKahn(n, prerequisites)</code> (LC 210 + số học kỳ): chốt chắc chiều mũi tên — <code>[task, prereq]</code> nghĩa là <code>prereq -&gt; task</code>. Xử lý các đỉnh bậc vào 0 theo từng tầng để đếm số <code>semesters</code> tối thiểu. Nếu <code>order.length &lt; n</code>, trả về <code>{ possible: false, order: [], semesters: -1, stuck }</code> với <code>stuck</code> gồm mọi đỉnh bị kẹt (chu trình lẫn cái bóng phía sau nó) tăng dần.</li>
  <li><code>detectCycleThreeColor(n, edges)</code>: cạnh có hướng <code>[u, v]</code> là <code>u -&gt; v</code>. Giữ <code>color</code> (<code>0 = TRẮNG</code>, <code>1 = XÁM</code>, <code>2 = ĐEN</code>) và ngăn xếp đường đang đi <code>pathStack</code>. Cạnh đâm vào đỉnh <code>XÁM</code> khép chu trình — cắt <code>pathStack</code> từ vị trí của <code>v</code> rồi nối <code>v</code> vào cuối để trả <code>{ hasCycle: true, cycle, topoOrder: [] }</code>. Nếu là DAG, đảo ngược thứ tự kết thúc thành <code>topoOrder</code>.</li>
  <li><code>projectCriticalPath(durations, deps)</code> (<code>criticalPath</code> của CT Work / LC 2050): chạy Kahn kết hợp cập nhật <code>earliestFinish[v] = Math.max(earliestFinish[v], earliestFinish[u] + durations[v])</code>. Các việc bị chu trình chặn không được làm treo request — đặt thời điểm xong bằng <code>-1</code>, gom vào <code>blockedByCycle</code>, và lấy <code>totalHours</code> là max trên các việc đã hoàn tất.</li>
  <li><code>findSafeEndpoints(adj)</code> (LC 802): đảo chiều mọi cạnh có hướng, đếm <code>outdeg</code> gốc của từng đỉnh, rồi chạy Kahn từ các đỉnh cuối (<code>outdeg === 0</code>). Trả danh sách đỉnh an toàn tăng dần.</li>
</ul>
<p>Chạy kiểm thử Nhiệm vụ 3:</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T3[.]" lab7.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây sẽ khác):</p>
<div class="out">✔ T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow (1.140584ms)
✔ T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle (0.267709ms)
✔ T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802) (0.249458ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.906792</div>
<p><strong>Đạt khi:</strong> đủ 3 test <code>T3.1</code>–<code>T3.3</code> xanh (<code>pass 3</code>, <code>fail 0</code>), bao gồm chấp nhận DAG hình thoi và trích xuất đúng đường chu trình.</p>

<h4>Nhiệm vụ 4 — Đường ngắn nhất có trọng số (Dijkstra, Bellman-Ford, Minimax) &amp; Union-Find / MST (~45 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-4-dijkstra">Bài 7.4</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-5-luyen">Bài 7.5</a> chỉ ra điều xảy ra ngay khi cạnh mang độ trễ, giá vé, chênh lệch độ cao hoặc thao tác gộp nhóm động. Chỉ một cạnh âm hay giới hạn số điểm dừng đã phá vỡ bất biến của Dijkstra, còn thiếu hợp theo kích thước hay nén đường lặp khiến Union-Find tụt từ gần O(1) xuống O(n) mỗi lần hỏi. Lớp <code>MinHeap</code> từ <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">Bài 6.1</a> đã được đặt sẵn ở đầu <code>khoi-dau/lab7.mjs</code> để bạn tập trung trọn vẹn vào thuật toán đồ thị.</p>
<p><strong>Cần cài đặt trong <code>khoi-dau/lab7.mjs</code>:</strong></p>
<ul>
  <li><code>networkLatencyDijkstra(n, edges, src, dst)</code> (LC 743 + dựng lộ trình): kiểm mọi trọng số <code>w &gt;= 0</code> (ném <code>RangeError</code> nếu âm), chạy Dijkstra với <code>MinHeap</code> + xoá lười (<code>if (d &gt; dist[u]) continue</code>), giữ <code>parent[]</code>, trả về <code>{ dist, allReached, maxReachableDelay, pathToDst }</code>.</li>
  <li><code>cheapestRouteWithinStops(n, flights, src, dst, k)</code> (LC 787): chặn <code>k &lt; 0</code> bằng <code>RangeError</code>; chạy Bellman-Ford đúng <code>k + 1</code> vòng, mỗi vòng đọc từ <code>cost</code> vòng trước và ghi vào bản sao <code>next = cost.slice()</code> để không nối hai chặng trong cùng một vòng.</li>
  <li><code>minEffortPath(heights)</code> (LC 1631): Dijkstra trên lưới với chi phí bước là <code>Math.abs(heights[nr][nc] - heights[r][c])</code> và kết hợp bằng <code>Math.max(effort, step)</code> (đúng vì chi phí không bao giờ giảm khi kéo dài đường đi).</li>
  <li><code>DisjointSet</code>: giữ <code>this.parent</code>, <code>this.size</code> và <code>this.components</code>; cài <em>nén đường hai lượt bằng vòng lặp</em> trong <code>find(x)</code> (không đệ quy) và <em>hợp theo kích thước</em> trong <code>union(a, b)</code>.</li>
  <li>Ba ứng dụng thực chiến của DSU: <code>findRedundantCable(edges)</code> (LC 684 — cạnh 1-indexed đầu tiên làm <code>union</code> trả <code>false</code>), <code>mergeUserIdentities(accounts)</code> (LC 721 — gộp bắc cầu theo email đã xác thực, sắp xếp đầu ra), và <code>minCableCostMST(points)</code> (LC 1584 — Kruskal: dựng các cạnh khoảng cách Manhattan, sắp tăng dần, nhận cạnh qua <code>DisjointSet</code> tới đủ <code>n - 1</code> cạnh).</li>
</ul>
<p>Chạy kiểm thử Nhiệm vụ 4 (sau đó chạy cả bộ 12 test):</p>
<pre><code class="language-bash">node --test --test-reporter=spec --test-name-pattern="^T4[.]" lab7.test.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây sẽ khác):</p>
<div class="out">✔ T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection (1.219958ms)
✔ T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631) (0.299625ms)
✔ T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584) (0.359958ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.852333</div>
<p><strong>Đạt khi:</strong> <code>T4.1</code>–<code>T4.3</code> đều xanh, và chạy <code>node --test --test-reporter=spec lab7.test.mjs</code> báo <code>tests 12</code>, <code>pass 12</code>, <code>fail 0</code>.</p>

<h4>Nhiệm vụ 5 — Xử lý sự cố thật: Tái hiện, Chẩn đoán &amp; Vá 4 lỗi trong <code>incident-buggy.mjs</code> (~30 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Khoanh vùng và vá các lỗi đồ thị âm thầm trong code có sẵn là kỹ năng đi làm quan trọng nhất khi thực tập OJT và review PR. Bốn hàm LabFlow trong <code>khoi-dau/incident-buggy.mjs</code> đang hỏng theo đúng 4 cái bẫy thật của Bài 7.1–7.4.</p>
<p><strong>Bước 1 — Chạy bộ test sự cố để tái hiện đủ 4 lỗi trước khi sửa:</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Output lỗi trước khi vá (chạy thật trên máy soạn macOS arm64, Node v26.8.1 — đường dẫn tệp <code>file:///.../khoi-dau/incident.test.mjs</code> và cột mili-giây sẽ khác máy bạn):</p>
<div class="out">✖ Incident 7A — bidirectional station links stay isolated per component and work in both directions (1.048042ms)
✖ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (3.319125ms)
✖ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.231875ms)
✖ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.131458ms)
ℹ tests 4
ℹ suites 0
ℹ pass 0
ℹ fail 4
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 68.687375

✖ failing tests:

test at incident.test.mjs:11:1
✖ Incident 7A — bidirectional station links stay isolated per component and work in both directions (1.048042ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  false !== true
…
✖ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (3.319125ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  7081 !== 3600
  
      at TestContext.&lt;anonymous&gt; (file:///.../khoi-dau/incident.test.mjs:25:10)
…
✖ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.231875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  false !== true
  
      at TestContext.&lt;anonymous&gt; (file:///.../khoi-dau/incident.test.mjs:37:10)
…
✖ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.131458ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  240 !== 450
  
      at TestContext.&lt;anonymous&gt; (file:///.../khoi-dau/incident.test.mjs:54:10)
…</div>
<p><strong>Bước 2 — Chẩn đoán và vá cả 4 sự cố trong <code>khoi-dau/incident-buggy.mjs</code>:</strong></p>
<ol>
  <li><strong>Sự cố 7A (<code>canReachStationBuggy</code> — Bài 7.1):</strong> Các cụm phòng lab tách rời bị trộn lẫn với nhau và truy vấn theo chiều ngược lại trả về <code>false</code>. Kiểm tra cách cấp phát <code>adj</code> và cách nạp cạnh cáp hai chiều (đúng nguyên nhân lỗi truy vấn bảng <code>Friendship</code> một chiều ở <code>cuongthai.com</code>).</li>
  <li><strong>Sự cố 7B (<code>scanActiveZoneBuggy</code> — Bài 7.2):</strong> Trên phòng 60x60, <code>enqueueCount</code> phình lên <code>7081</code> thay vì <code>3600</code>; trên phòng 250x250, bộ quét chết vì <code>RangeError: Maximum call stack size exceeded</code>. Gộp hai nhánh thành một BFS lặp duy nhất đánh dấu <code>visited</code> <em>ngay lúc đẩy vào hàng đợi</em>.</li>
  <li><strong>Sự cố 7C (<code>validateAndOrderPlanBuggy</code> — Bài 7.3):</strong> Một đồ thị hình thoi 6 việc hợp lệ bị từ chối báo có chu trình, còn các chuỗi không vòng lại in ra thứ tự bị đảo ngược. Sửa cả chiều mũi tên của <code>[task, prereq]</code> lẫn phép kiểm chu trình 2 màu (nâng lên 3 màu TRẮNG/XÁM/ĐEN).</li>
  <li><strong>Sự cố 7D (<code>routeWithMaxStopsBuggy</code> &amp; <code>shortestWithAdjustmentBuggy</code> — Bài 7.4):</strong> Với <code>maxStops = 1</code>, bộ định tuyến trả về <code>240</code> (lộ trình đi tận 3 chặng!) thay vì <code>450</code>; và trên mạng có một liên kết bù trừ <code>-5</code>, lộ trình ngắn nhất trả <code>5</code> thay vì <code>4</code>. Sửa sao chép mảng mỗi vòng trong Bellman-Ford và đổi bộ tìm đường có trọng số âm từ Dijkstra bản chốt sang Bellman-Ford.</li>
</ol>
<p><strong>Bước 3 — Chạy lại bộ test sự cố và ghi nguyên nhân gốc vào <code>khoi-dau/NOTES.md</code> (<code>## 7A</code>–<code>## 7D</code>):</strong></p>
<pre><code class="language-bash">node --test --test-reporter=spec incident.test.mjs</code></pre>
<p>Output mong đợi sau khi vá đủ 4 sự cố (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây sẽ khác):</p>
<div class="out">✔ Incident 7A — bidirectional station links stay isolated per component and work in both directions (0.546084ms)
✔ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (9.207417ms)
✔ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.6425ms)
✔ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.161083ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 79.121291</div>
<p><strong>Đạt khi:</strong> <code>incident.test.mjs</code> báo <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, và các mục <code>## 7A</code>–<code>## 7D</code> trong <code>khoi-dau/NOTES.md</code> mỗi mục giải thích rõ nguyên nhân gốc + cách sửa trong 1–2 câu.</p>

<h4>Nhiệm vụ 6 — Kiểm thử đối chiếu (200 ca có seed) &amp; 4 Phép đo hiệu năng thật (~25 phút)</h4>
<p><strong>Vì sao làm bước này:</strong> Vài test viết tay rất dễ bỏ sót ca biên đồ thị (cạnh song song, đường tắt trọng số 0, tự khuyên, đỉnh cô lập). Đối chiếu thuật toán tối ưu với trọng tài đơn giản trên 200 đồ thị ngẫu nhiên có seed chứng minh độ đúng, còn 4 phép đo hiệu năng cho bạn tận mắt thấy bức tường Big-O của Chương 7 trên chính máy mình.</p>
<p><strong>Cần sửa trong <code>khoi-dau/bench.mjs</code>:</strong></p>
<ol>
  <li><strong>Nhiệm vụ 6A:</strong> Tự cài đặt <code>refDijkstraArray(n, edges, src)</code> bằng Dijkstra mảng quét tuyến tính O(V^2) (không dùng <code>MinHeap</code> — Bài 7.4). Trọng tài này sẽ kiểm chéo <code>networkLatencyDijkstra</code> trên 50 đồ thị có trọng số ngẫu nhiên và làm mốc so sánh cho Benchmark 3.</li>
  <li><strong>Nhiệm vụ 6B:</strong> Thêm ít nhất 1 ca biên riêng dạng <code>{ label, n, edges, src, dst }</code> vào mảng <code>CUSTOM_EDGE_CASES</code> (ví dụ: cạnh song song kèm đường tắt trọng số 0, hoặc đích nằm ở thành phần rời không tới được). Hàm <code>runDiffTests()</code> ép buộc <code>assert.ok(CUSTOM_EDGE_CASES.length &gt;= 2)</code>.</li>
</ol>
<p>Chạy kiểm thử đối chiếu và 4 phép đo hiệu năng:</p>
<pre><code class="language-bash">node bench.mjs</code></pre>
<p>Output mong đợi (đo trên máy soạn macOS arm64, Node v26.8.1 — cột mili-giây và độ sâu sập đệ quy <code>depth~…</code> — khoảng 7–8 nghìn khung, đổi theo máy — sẽ khác; riêng Benchmark 1 hãy dựa vào đại lượng tất định là ô ma trận tăng 16 lần <code>4.000.000 -&gt; 64.000.000</code> và số cạnh tăng 4 lần <code>8.000 -&gt; 32.000</code> chứ không dựa vào tỉ lệ mili-giây, cùng các chỉ số tất định <code>DIFF-TEST</code>, <code>enqueues</code>, <code>maxQ</code> và <code>naive-hops</code>/<code>opt-hops</code>):</p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Adjacency Matrix O(V^2) vs Adjacency List O(V + E) (Lesson 7.1) ---
V=2000 E= 8000 | cells(mat)=4000000 | matrix=8.12 ms | list=2.05 ms
V=8000 E=32000 | cells(mat)=64000000 | matrix=115.41 ms | list=23.02 ms

--- Benchmark 2: BFS Mark Timing (400x400) &amp; Recursive DFS Limit (200x200) (Lesson 7.2) ---
400x400 mark-on-enqueue | enqueues=160000 | maxQ=400 | time=4.23 ms
400x400 mark-on-dequeue | enqueues=319201 | maxQ=799 | time=6.82 ms
200x200 solid | recursive-crash=true (depth~7756) | iterative-DFS=6.62 ms (area=40000)

--- Benchmark 3: Dijkstra Array O(V^2) vs MinHeap O(E log V) on Sparse Graph (Lesson 7.4) ---
V= 2000 E= 8000 | array O(V^2)=7.45 ms | heap O(E log V)=3.14 ms
V=10000 E=40000 | array O(V^2)=361.06 ms | heap O(E log V)=9.01 ms

--- Benchmark 4: Union-Find Naive O(n^2) vs Size+Compression O(n alpha(n)) (Lesson 7.4) ---
n=2000 | naive-hops= 1999000 (6.65 ms) | opt-hops= 5996 (0.56 ms)
n=8000 | naive-hops=31996000 (103.01 ms) | opt-hops=23996 (1.13 ms)</div>
<p>Cuối cùng, chạy lệnh gộp cả 16 unit test và điền nốt 4 mục <code>## Benchmark 1</code>–<code>## Benchmark 4</code> trong <code>khoi-dau/NOTES.md</code>:</p>
<pre><code class="language-bash">node --test --test-reporter=spec lab7.test.mjs incident.test.mjs</code></pre>
<p><strong>Đạt khi:</strong> <code>node bench.mjs</code> thoát mã 0, in <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>) và đủ 4 khối benchmark; lệnh test tổng báo <code>tests 16</code>, <code>pass 16</code>, <code>fail 0</code>; và <code>khoi-dau/NOTES.md</code> đã điền đủ.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh dấu BFS đã thăm lúc lấy ra thay vì lúc đẩy vào, hoặc dùng <code>new Array(n).fill([])</code>.</strong> Cả hai lỗi đều dễ lọt qua các ví dụ nhỏ nhưng phá nát hệ thống thật: <code>fill([])</code> nhét đúng một tham chiếu mảng vào mọi đỉnh (làm các thành phần tách rời tự dính thành một), còn đánh dấu BFS muộn làm mỗi ô lưới bị đẩy vào hàng gần hai lần (<code>319.201</code> so với <code>160.000</code> trên lưới 400x400 — và phình tới O(E) trên đồ thị dày). Luôn tạo danh sách kề bằng <code>Array.from({ length: n }, () =&gt; [])</code> và gán <code>visited[nid] = 1</code> ngay tại dòng đưa vào hàng đợi hoặc stack.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phát hiện chu trình đồ thị có hướng bằng tập visited hai màu, hoặc lật ngược chiều cạnh <code>[task, prereq]</code>.</strong> Trong đồ thị có hướng, chạm lại một đỉnh đã thăm KHÔNG phải chu trình nếu đỉnh đó đã duyệt xong (hình thoi <code>0 -&gt; 1 -&gt; 4</code> và <code>0 -&gt; 2 -&gt; 4</code> đi tới đỉnh 4 hai lần mà hoàn toàn hợp lệ). Chỉ cạnh đâm vào tổ tiên đang mang màu <code>XÁM</code> trên đường đệ quy hiện tại mới khép chu trình. Tương tự, lật nhầm <code>[task, prereq]</code> thành <code>task -&gt; prereq</code> vẫn phát hiện chu trình đúng (nên Course Schedule I vẫn qua!) nhưng trả về thứ tự học lộn ngược hoàn toàn ở Course Schedule II.</p></div>
<ul>
  <li><strong>Triệu chứng:</strong> DFS đệ quy trên lưới toàn đất 200x200 chết với <code>RangeError: Maximum call stack size exceeded</code>.<br><strong>Nguyên nhân:</strong> Lưới đồng nhất khiến DFS đi hình rắn sâu tới R*C tầng — khoảng 7–8 nghìn khung (đổi theo máy) đã làm tràn call stack mặc định của V8.<br><strong>Cách sửa:</strong> Chuyển sang DFS/BFS lặp bằng stack hoặc hàng đợi cấp trên heap (mã hoá mỗi ô thành số nguyên <code>r * C + c</code>).</li>
  <li><strong>Triệu chứng:</strong> <code>cheapestRouteWithinStops</code> trả về giá rẻ hơn nhưng đi vượt quá <code>k + 1</code> chặng.<br><strong>Nguyên nhân:</strong> Nới lỏng trực tiếp trên mảng <code>cost</code> làm giá mới cập nhật cho đỉnh <code>u</code> ở vòng <code>r</code> chảy luôn sang đỉnh <code>v</code> ngay trong cùng vòng <code>r</code>.<br><strong>Cách sửa:</strong> Đầu mỗi vòng sao chép <code>const next = cost.slice()</code>, chỉ đọc từ <code>cost[u]</code> và chỉ ghi vào <code>next[v]</code>.</li>
  <li><strong>Triệu chứng:</strong> <code>networkLatencyDijkstra</code> trả sai khoảng cách trong im lặng khi có một cạnh âm, hoặc chạy chậm bất thường trên đồ thị dày.<br><strong>Nguyên nhân:</strong> Bất biến "đã chốt là nhỏ nhất" của Dijkstra gãy ngay khi có trọng số âm (cần Bellman-Ford); còn thiếu dòng <code>if (d &gt; dist[u]) continue</code> khiến phần tử heap cũ bị nới lỏng lại vô ích.<br><strong>Cách sửa:</strong> Kiểm <code>w &gt;= 0</code> ngay ở biên hàm, giữ dòng bỏ qua phần tử cũ và đổi sang Bellman-Ford khi đầu vào cho phép trọng số âm.</li>
  <li><strong>Triệu chứng:</strong> <code>DisjointSet</code> mất hàng trăm mili-giây trên 8.000 lượt hợp và tìm nối tiếp.<br><strong>Nguyên nhân:</strong> Bản ngây thơ dựng thành chuỗi dài sâu <code>n</code> khiến mỗi lần <code>find</code> tốn O(n) (hoặc tràn stack nếu <code>find</code> đệ quy).<br><strong>Cách sửa:</strong> Treo cây nhỏ dưới gốc cây lớn (hợp theo kích thước) và nén đường hai lượt bằng vòng lặp trong <code>find(x)</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước cho tới khi thật sự kẹt mới mở từng bậc gợi ý một.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ &amp; bước 0 (chiều cạnh, biên xuất phát và cấu trúc dữ liệu)</summary>
<ul>
  <li><strong>Nhiệm vụ 1:</strong> Mã hoá mỗi ô lưới <code>(r, c)</code> thành <code>r * C + c</code> để <code>visited</code> là mảng phẳng <code>Uint8Array(R * C)</code> và stack chỉ chứa số nguyên. Trong <code>scanFloorClusters</code>, khi kiểm 4 hướng quanh ô đất vừa pop, hướng nào ra ngoài biên HOẶC không phải <code>'1'</code> đều cộng đúng <code>+1</code> vào <code>totalPerimeter</code>.</li>
  <li><strong>Nhiệm vụ 2:</strong> Trong <code>alertSpreadTime</code> và <code>distanceToNearestExit</code>, đưa <em>mọi</em> nguồn vào hàng đợi trước khi vòng while bắt đầu. Trong <code>dualZoneCoverage</code>, đảo chiều chảy: xuất phát từ các ô biên và chỉ đi lên dốc (<code>heights[nr][nc] &gt;= heights[r][c]</code>). Trong <code>minConfigMutations</code>, đừng so mọi cặp từ — lặp từng vị trí <code>0..L-1</code> và 26 chữ <code>a..z</code>.</li>
  <li><strong>Nhiệm vụ 3:</strong> Ghi ngay chú thích <code>// [task, prereq] =&gt; prereq -&gt; task</code> trên vòng lặp của <code>planLabScheduleKahn</code>. Với <code>findSafeEndpoints</code>, đảo mọi cạnh <code>u -&gt; v</code> thành <code>rev[v].push(u)</code> và đếm <code>outdeg[u] = adj[u].length</code> gốc; các đỉnh <code>outdeg === 0</code> chính là hàng đợi khởi đầu.</li>
  <li><strong>Nhiệm vụ 4:</strong> Trong <code>networkLatencyDijkstra</code>, đẩy <code>[0, src]</code> vào <code>new MinHeap((a, b) =&gt; a[0] - b[0])</code> và luôn có dòng <code>if (d &gt; dist[u]) continue</code>. Trong <code>minEffortPath</code>, chỉ đổi công thức nới lỏng từ <code>d + w</code> sang <code>Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]))</code>.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Bất biến then chốt cho các hàm khó (rút chu trình 3 màu, đường găng, DSU)</summary>
<ul>
  <li><strong>Rút đúng chu trình trong <code>detectCycleThreeColor</code>:</strong> Giữ <code>pathStack = []</code> và <code>posInStack = new Int32Array(n).fill(-1)</code>. Khi vào <code>u</code>, gán <code>color[u] = 1</code>, <code>posInStack[u] = pathStack.length</code>, <code>pathStack.push(u)</code>. Nếu gặp cạnh sang <code>v</code> đang có <code>color[v] === 1</code>, chu trình chính xác là <code>pathStack.slice(posInStack[v]).concat([v])</code>! Khi rời <code>u</code>, pop <code>pathStack</code>, đặt lại <code>posInStack[u] = -1</code>, gán <code>color[u] = 2</code> và đẩy <code>u</code> vào <code>finishOrder</code>.</li>
  <li><strong>Hàm <code>projectCriticalPath</code> chống treo:</strong> Khởi tạo <code>earliestFinish[i] = durations[i]</code> cho mọi đỉnh <code>indeg[i] === 0</code> (còn lại là <code>-1</code>). Mỗi khi Kahn đi cạnh <code>u -&gt; v</code>, cập nhật <code>earliestFinish[v] = Math.max(earliestFinish[v], earliestFinish[u] + durations[v])</code> TRƯỚC khi giảm <code>indeg[v]</code>. Sau vòng lặp, mọi đỉnh có <code>!placed[i]</code> đều bị chu trình chặn: đặt <code>earliestFinish[i] = -1</code> và thêm vào <code>blockedByCycle</code>.</li>
  <li><strong><code>DisjointSet.find(x)</code> lặp hai lượt:</strong> Lượt 1: <code>let root = x; while (this.parent[root] !== root) root = this.parent[root];</code>. Lượt 2: <code>while (x !== root) { const next = this.parent[x]; this.parent[x] = root; x = next; } return root;</code>. Không đệ quy, miễn nhiễm tràn stack.</li>
  <li><strong><code>mergeUserIdentities</code>:</strong> Gán cho mỗi email duy nhất một id nguyên <code>0..M-1</code> và lưu tên chủ tài khoản. Với mỗi tài khoản, gọi <code>dsu.union</code> giữa <code>emailId(acc[1])</code> với <code>emailId(acc[2..k])</code>. Sau đó gom email theo <code>dsu.find(id)</code>, sắp xếp email trong từng nhóm, ghép tên lên đầu và sắp xếp kết quả theo tên rồi email đầu tiên.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung gần lời giải cho 4 sự cố 7A–7D và trọng tài Nhiệm vụ 6</summary>
<pre><code class="language-javascript">// Incident 7A: allocate independent arrays + add both directions
const adj = Array.from({ length: n }, () =&gt; []);
for (const [u, v] of cables) { adj[u].push(v); adj[v].push(u); }

// Incident 7B: single iterative BFS, mark visited[nid] = 1 WHEN ENQUEUING
visited[startId] = 1;
queue[tail++] = startId;
// inside neighbor loop:
if (!visited[nid]) { visited[nid] = 1; queue[tail++] = nid; enqueueCount++; }

// Incident 7C: prereq -&gt; task + 3-color DFS (0=WHITE, 1=GRAY, 2=BLACK)
out[prereq].push(task);
indeg[task]++;
// inside DFS: color[u] = 1; if (color[v] === 1) return true; ... color[u] = 2;

// Incident 7D: copy cost array each round; Bellman-Ford for negative edge
const next = cost.slice();
if (cost[u] &lt; INF &amp;&amp; cost[u] + w &lt; next[v]) next[v] = cost[u] + w;
cost = next;

// Task 6A referee: O(V^2) array-scan Dijkstra
for (let step = 0; step &lt; n; step++) {
  let u = -1;
  for (let i = 0; i &lt; n; i++) if (!done[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
  if (u === -1 || dist[u] === Infinity) break;
  done[u] = 1;
  for (const [v, w] of adj[u]) if (dist[u] + w &lt; dist[v]) dist[v] = dist[u] + w;
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td><strong>Nhiệm vụ 1 — Biểu diễn &amp; Lưới ngầm</strong> (<code>buildAdj</code>, <code>hasPathIterative</code>, <code>findLabCoordinator</code>, <code>scanFloorClusters</code>)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T1[.]" lab7.test.mjs</code> xanh 3/3 (qua chuỗi 25.000 đỉnh và giữ nguyên <code>grid</code>).</td></tr>
<tr><td><strong>Nhiệm vụ 2 — Các mẫu BFS</strong> (<code>shortestPathUnweighted</code>, <code>alertSpreadTime</code>, <code>distanceToNearestExit</code>, <code>dualZoneCoverage</code>, <code>minConfigMutations</code>)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T2[.]" lab7.test.mjs</code> xanh 3/3 bằng BFS chỉ số đầu hàng và sinh láng giềng 26*L.</td></tr>
<tr><td><strong>Nhiệm vụ 3 — Tô-pô &amp; Chu trình</strong> (<code>planLabScheduleKahn</code>, <code>detectCycleThreeColor</code>, <code>projectCriticalPath</code>, <code>findSafeEndpoints</code>)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T3[.]" lab7.test.mjs</code> xanh 3/3 (DAG hình thoi, rút đúng chu trình, đường găng an toàn, đỉnh an toàn).</td></tr>
<tr><td><strong>Nhiệm vụ 4 — Trọng số &amp; Union-Find</strong> (<code>networkLatencyDijkstra</code>, <code>cheapestRouteWithinStops</code>, <code>minEffortPath</code>, <code>DisjointSet</code> + 3 ứng dụng)</td><td>1.5</td><td><code>node --test --test-name-pattern="^T4[.]" lab7.test.mjs</code> xanh 3/3 (chặn trọng số âm bằng <code>RangeError</code>, <code>find</code> lặp, Kruskal MST).</td></tr>
<tr><td><strong>Nhiệm vụ 5 — Vá &amp; ghi chép 4 sự cố thật</strong></td><td>2</td><td><code>node --test incident.test.mjs</code> xanh 4/4 VÀ <code>khoi-dau/NOTES.md</code> giải thích rõ nguyên nhân gốc + cách sửa <code>7A</code>–<code>7D</code>.</td></tr>
<tr><td><strong>Nhiệm vụ 6 — 200 ca đối chiếu, ca biên riêng &amp; 4 phép đo</strong></td><td>2</td><td><code>node bench.mjs</code> in <code>DIFF-TEST: 200/200 PASS</code>, <code>CUSTOM-EDGE: N/N PASS</code> (<code>N &gt;= 2</code>), đủ 4 khối benchmark VÀ hoàn thiện <code>NOTES.md</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Lệnh gộp <code>node --test --test-reporter=spec lab7.test.mjs incident.test.mjs</code> báo <code>16/16 pass</code> và <code>node bench.mjs</code> thoát mã 0.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lời giải đầy đủ Nhiệm vụ 1–4 (<code>lab7.mjs</code>):</strong></p>
<pre><code class="language-javascript">// LabFlow — Reference solution for Tasks 1-4 (Chapter 7: Graphs)
// Run tests: node --test --test-reporter=spec lab7.test.mjs

// --- Helper from Chapter 6 (Lesson 6.1) for Dijkstra in Task 4 ---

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
        let smallest = i;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[smallest]) &lt; 0) smallest = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[smallest]) &lt; 0) smallest = r;
        if (smallest === i) break;
        const tmp = a[i];
        a[i] = a[smallest];
        a[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  }
}

// --- Task 1: Graph Representation, Iterative Traversal, Degree &amp; Implicit Grid (Lessons 7.1 &amp; 7.5) ---

export function buildAdj(n, edges, directed = false) {
  if (!Number.isInteger(n) || n &lt; 0 || n &gt; 200000) {
    throw new RangeError('n must be an integer in [0, 200000]');
  }
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v] of edges) {
    if (!Number.isInteger(u) || !Number.isInteger(v) || u &lt; 0 || u &gt;= n || v &lt; 0 || v &gt;= n) {
      throw new RangeError('Edge endpoint out of bounds: [' + u + ', ' + v + ']');
    }
    adj[u].push(v);
    if (!directed) adj[v].push(u);
  }
  return adj;
}

export function hasPathIterative(n, edges, src, dst) {
  const adj = buildAdj(n, edges, false);
  if (!Number.isInteger(src) || !Number.isInteger(dst) || src &lt; 0 || src &gt;= n || dst &lt; 0 || dst &gt;= n) {
    throw new RangeError('src/dst out of bounds');
  }
  if (src === dst) return true;
  const seen = new Uint8Array(n);
  const stack = [src];
  seen[src] = 1;
  while (stack.length &gt; 0) {
    const u = stack.pop();
    for (const v of adj[u]) {
      if (v === dst) return true;
      if (!seen[v]) {
        seen[v] = 1;
        stack.push(v);
      }
    }
  }
  return false;
}

export function findLabCoordinator(n, trusts) {
  if (!Number.isInteger(n) || n &lt; 1) {
    throw new RangeError('n must be &gt;= 1');
  }
  const score = new Int32Array(n + 1);
  for (const [a, b] of trusts) {
    score[a]--;
    score[b]++;
  }
  for (let i = 1; i &lt;= n; i++) {
    if (score[i] === n - 1) return i;
  }
  return -1;
}

export function scanFloorClusters(grid) {
  const R = grid.length;
  if (R === 0) return { count: 0, maxArea: 0, totalPerimeter: 0 };
  const C = grid[0].length;
  const visited = new Uint8Array(R * C);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let count = 0;
  let maxArea = 0;
  let totalPerimeter = 0;

  for (let sr = 0; sr &lt; R; sr++) {
    for (let sc = 0; sc &lt; C; sc++) {
      const startId = sr * C + sc;
      if (grid[sr][sc] !== '1' || visited[startId]) continue;
      count++;
      let area = 0;
      const stack = [startId];
      visited[startId] = 1;

      while (stack.length &gt; 0) {
        const cur = stack.pop();
        area++;
        const r = (cur / C) | 0;
        const c = cur % C;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr &lt; 0 || nr &gt;= R || nc &lt; 0 || nc &gt;= C || grid[nr][nc] !== '1') {
            totalPerimeter++;
          } else {
            const nid = nr * C + nc;
            if (!visited[nid]) {
              visited[nid] = 1;
              stack.push(nid);
            }
          }
        }
      }
      if (area &gt; maxArea) maxArea = area;
    }
  }
  return { count, maxArea, totalPerimeter };
}

// --- Task 2: Single-Source &amp; Multi-Source BFS, Reverse Boundary &amp; Implicit States (Lessons 7.2 &amp; 7.5) ---

export function shortestPathUnweighted(n, edges, src, dst) {
  const adj = buildAdj(n, edges, false);
  if (src === dst) return { distance: 0, path: [src] };

  const dist = new Int32Array(n).fill(-1);
  const parent = new Int32Array(n).fill(-1);
  const queue = [src];
  let head = 0;
  dist[src] = 0;

  while (head &lt; queue.length) {
    const u = queue[head++];
    if (u === dst) break;
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        parent[v] = u;
        queue.push(v);
      }
    }
  }

  if (dist[dst] === -1) return { distance: -1, path: [] };
  const path = [];
  for (let cur = dst; cur !== -1; cur = parent[cur]) path.push(cur);
  path.reverse();
  return { distance: dist[dst], path };
}

export function alertSpreadTime(grid) {
  const R = grid.length;
  if (R === 0) return 0;
  const C = grid[0].length;
  const state = grid.map((row) =&gt; row.slice());
  let layer = [];
  let normalCount = 0;

  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (state[r][c] === 2) layer.push(r * C + c);
      else if (state[r][c] === 1) normalCount++;
    }
  }
  if (normalCount === 0) return 0;

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;
  while (layer.length &gt; 0 &amp;&amp; normalCount &gt; 0) {
    const next = [];
    for (const cur of layer) {
      const r = (cur / C) | 0;
      const c = cur % C;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; state[nr][nc] === 1) {
          state[nr][nc] = 2;
          normalCount--;
          next.push(nr * C + nc);
        }
      }
    }
    if (next.length &gt; 0) minutes++;
    layer = next;
  }

  return normalCount === 0 ? minutes : -1;
}

export function distanceToNearestExit(grid) {
  const R = grid.length;
  if (R === 0) return [];
  const C = grid[0].length;
  const dist = Array.from({ length: R }, () =&gt; new Array(C).fill(-1));
  const queue = [];
  let head = 0;

  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      if (grid[r][c] === 0) {
        dist[r][c] = 0;
        queue.push(r * C + c);
      }
    }
  }

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (head &lt; queue.length) {
    const cur = queue[head++];
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        queue.push(nr * C + nc);
      }
    }
  }
  return dist;
}

export function dualZoneCoverage(heights) {
  const R = heights.length;
  if (R === 0) return [];
  const C = heights[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function bfsFromStarts(starts) {
    const seen = new Uint8Array(R * C);
    const queue = [];
    let head = 0;
    for (const id of starts) {
      if (!seen[id]) {
        seen[id] = 1;
        queue.push(id);
      }
    }
    while (head &lt; queue.length) {
      const cur = queue[head++];
      const r = (cur / C) | 0;
      const c = cur % C;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C) {
          const nid = nr * C + nc;
          if (!seen[nid] &amp;&amp; heights[nr][nc] &gt;= heights[r][c]) {
            seen[nid] = 1;
            queue.push(nid);
          }
        }
      }
    }
    return seen;
  }

  const zoneAStarts = [];
  const zoneBStarts = [];
  for (let c = 0; c &lt; C; c++) {
    zoneAStarts.push(c);
    zoneBStarts.push((R - 1) * C + c);
  }
  for (let r = 0; r &lt; R; r++) {
    zoneAStarts.push(r * C);
    zoneBStarts.push(r * C + (C - 1));
  }

  const reachA = bfsFromStarts(zoneAStarts);
  const reachB = bfsFromStarts(zoneBStarts);
  const both = [];
  for (let r = 0; r &lt; R; r++) {
    for (let c = 0; c &lt; C; c++) {
      const id = r * C + c;
      if (reachA[id] &amp;&amp; reachB[id]) both.push([r, c]);
    }
  }
  return both;
}

export function minConfigMutations(start, target, bank) {
  if (start === target) return 1;
  const dict = new Set(bank);
  if (!dict.has(target)) return 0;
  dict.delete(start);

  let layer = [start];
  let steps = 1;
  const L = start.length;

  while (layer.length &gt; 0) {
    const next = [];
    for (const code of layer) {
      for (let i = 0; i &lt; L; i++) {
        const origCode = code.charCodeAt(i);
        const prefix = code.slice(0, i);
        const suffix = code.slice(i + 1);
        for (let ch = 97; ch &lt;= 122; ch++) {
          if (ch === origCode) continue;
          const cand = prefix + String.fromCharCode(ch) + suffix;
          if (cand === target) return steps + 1;
          if (dict.has(cand)) {
            dict.delete(cand);
            next.push(cand);
          }
        }
      }
    }
    steps++;
    layer = next;
  }
  return 0;
}

// --- Task 3: Topological Sort, 3-Color Cycle Detection, Critical Path &amp; Safe States (Lessons 7.3 &amp; 7.5) ---

export function planLabScheduleKahn(n, prerequisites) {
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [task, prereq] of prerequisites) {
    // [task, prereq] means prereq -&gt; task
    out[prereq].push(task);
    indeg[task]++;
  }

  let layer = [];
  for (let i = 0; i &lt; n; i++) {
    if (indeg[i] === 0) layer.push(i);
  }

  const order = [];
  const placed = new Uint8Array(n);
  let semesters = 0;

  while (layer.length &gt; 0) {
    semesters++;
    const next = [];
    for (const u of layer) {
      order.push(u);
      placed[u] = 1;
      for (const v of out[u]) {
        indeg[v]--;
        if (indeg[v] === 0) next.push(v);
      }
    }
    layer = next;
  }

  if (order.length &lt; n) {
    const stuck = [];
    for (let i = 0; i &lt; n; i++) {
      if (!placed[i]) stuck.push(i);
    }
    return { possible: false, order: [], semesters: -1, stuck };
  }
  return { possible: true, order, semesters, stuck: [] };
}

export function detectCycleThreeColor(n, edges) {
  const out = buildAdj(n, edges, true);
  // 0 = WHITE (unvisited), 1 = GRAY (on active DFS path), 2 = BLACK (done)
  const color = new Uint8Array(n);
  const pathStack = [];
  const posInStack = new Int32Array(n).fill(-1);
  const finishOrder = [];
  let foundCycle = null;

  function dfs(u) {
    color[u] = 1;
    posInStack[u] = pathStack.length;
    pathStack.push(u);

    for (const v of out[u]) {
      if (color[v] === 1) {
        foundCycle = pathStack.slice(posInStack[v]).concat([v]);
        return true;
      }
      if (color[v] === 0) {
        if (dfs(v)) return true;
      }
    }

    pathStack.pop();
    posInStack[u] = -1;
    color[u] = 2;
    finishOrder.push(u);
    return false;
  }

  for (let i = 0; i &lt; n; i++) {
    if (color[i] === 0) {
      if (dfs(i)) {
        return { hasCycle: true, cycle: foundCycle, topoOrder: [] };
      }
    }
  }

  finishOrder.reverse();
  return { hasCycle: false, cycle: [], topoOrder: finishOrder };
}

export function projectCriticalPath(durations, deps) {
  const n = durations.length;
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [u, v] of deps) {
    out[u].push(v);
    indeg[v]++;
  }

  const earliestFinish = new Array(n).fill(-1);
  const queue = [];
  let head = 0;
  for (let i = 0; i &lt; n; i++) {
    if (indeg[i] === 0) {
      earliestFinish[i] = durations[i];
      queue.push(i);
    }
  }

  const placed = new Uint8Array(n);
  while (head &lt; queue.length) {
    const u = queue[head++];
    placed[u] = 1;
    for (const v of out[u]) {
      const candidate = earliestFinish[u] + durations[v];
      if (candidate &gt; earliestFinish[v]) earliestFinish[v] = candidate;
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }

  const blockedByCycle = [];
  let totalHours = 0;
  for (let i = 0; i &lt; n; i++) {
    if (!placed[i]) {
      earliestFinish[i] = -1;
      blockedByCycle.push(i);
    } else if (earliestFinish[i] &gt; totalHours) {
      totalHours = earliestFinish[i];
    }
  }

  return { totalHours, earliestFinish, blockedByCycle };
}

export function findSafeEndpoints(adj) {
  const n = adj.length;
  const rev = Array.from({ length: n }, () =&gt; []);
  const outdeg = new Int32Array(n);

  for (let u = 0; u &lt; n; u++) {
    outdeg[u] = adj[u].length;
    for (const v of adj[u]) rev[v].push(u);
  }

  const safe = new Uint8Array(n);
  const queue = [];
  let head = 0;
  for (let i = 0; i &lt; n; i++) {
    if (outdeg[i] === 0) queue.push(i);
  }

  while (head &lt; queue.length) {
    const v = queue[head++];
    safe[v] = 1;
    for (const u of rev[v]) {
      outdeg[u]--;
      if (outdeg[u] === 0) queue.push(u);
    }
  }

  const ans = [];
  for (let i = 0; i &lt; n; i++) {
    if (safe[i]) ans.push(i);
  }
  return ans;
}

// --- Task 4: Weighted Shortest Paths (Dijkstra, Bellman-Ford) &amp; Union-Find / MST (Lessons 7.4 &amp; 7.5) ---

export function networkLatencyDijkstra(n, edges, src, dst) {
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v, w] of edges) {
    if (w &lt; 0) {
      throw new RangeError('Dijkstra requires non-negative weights, got ' + w);
    }
    adj[u].push([v, w]);
  }

  const dist = new Array(n).fill(Infinity);
  const parent = new Int32Array(n).fill(-1);
  dist[src] = 0;

  const heap = new MinHeap((a, b) =&gt; a[0] - b[0]);
  heap.push([0, src]);

  while (heap.size &gt; 0) {
    const [d, u] = heap.pop();
    if (d &gt; dist[u]) continue; // lazy deletion: skip stale entry
    for (const [v, w] of adj[u]) {
      const nd = d + w;
      if (nd &lt; dist[v]) {
        dist[v] = nd;
        parent[v] = u;
        heap.push([nd, v]);
      }
    }
  }

  let allReached = true;
  let maxDelay = 0;
  for (let i = 0; i &lt; n; i++) {
    if (dist[i] === Infinity) {
      allReached = false;
      break;
    }
    if (dist[i] &gt; maxDelay) maxDelay = dist[i];
  }

  const pathToDst = [];
  if (dist[dst] !== Infinity) {
    for (let cur = dst; cur !== -1; cur = parent[cur]) pathToDst.push(cur);
    pathToDst.reverse();
  }

  return {
    dist,
    allReached,
    maxReachableDelay: allReached ? maxDelay : -1,
    pathToDst,
  };
}

export function cheapestRouteWithinStops(n, flights, src, dst, k) {
  if (!Number.isInteger(k) || k &lt; 0) {
    throw new RangeError('k must be a non-negative integer');
  }
  const INF = 1e15;
  let cost = new Array(n).fill(INF);
  cost[src] = 0;

  for (let round = 0; round &lt;= k; round++) {
    const next = cost.slice();
    let updated = false;
    for (const [u, v, w] of flights) {
      if (cost[u] &lt; INF &amp;&amp; cost[u] + w &lt; next[v]) {
        next[v] = cost[u] + w;
        updated = true;
      }
    }
    cost = next;
    if (!updated) break;
  }

  return cost[dst] &gt;= INF ? -1 : cost[dst];
}

export function minEffortPath(heights) {
  const R = heights.length;
  const C = heights[0].length;
  const best = new Array(R * C).fill(Infinity);
  best[0] = 0;

  const heap = new MinHeap((a, b) =&gt; a[0] - b[0]);
  heap.push([0, 0]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const target = R * C - 1;

  while (heap.size &gt; 0) {
    const [effort, cur] = heap.pop();
    if (effort &gt; best[cur]) continue;
    if (cur === target) return effort;
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C) {
        const nid = nr * C + nc;
        const step = Math.abs(heights[nr][nc] - heights[r][c]);
        const ne = effort &gt; step ? effort : step;
        if (ne &lt; best[nid]) {
          best[nid] = ne;
          heap.push([ne, nid]);
        }
      }
    }
  }
  return 0;
}

export class DisjointSet {
  constructor(n) {
    this.parent = Int32Array.from({ length: n }, (_, i) =&gt; i);
    this.size = new Int32Array(n).fill(1);
    this.components = n;
  }

  find(x) {
    let root = x;
    while (this.parent[root] !== root) root = this.parent[root];
    while (x !== root) {
      const next = this.parent[x];
      this.parent[x] = root;
      x = next;
    }
    return root;
  }

  union(a, b) {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] &lt; this.size[rb]) {
      const tmp = ra;
      ra = rb;
      rb = tmp;
    }
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    this.components--;
    return true;
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

export function findRedundantCable(edges) {
  const n = edges.length;
  const dsu = new DisjointSet(n + 1);
  for (const [u, v] of edges) {
    if (!dsu.union(u, v)) return [u, v];
  }
  return [];
}

export function mergeUserIdentities(accounts) {
  const emailToId = new Map();
  const idToEmail = [];
  const emailToName = new Map();

  for (const acc of accounts) {
    const name = acc[0];
    for (let i = 1; i &lt; acc.length; i++) {
      const email = acc[i];
      if (!emailToId.has(email)) {
        emailToId.set(email, idToEmail.length);
        idToEmail.push(email);
        emailToName.set(email, name);
      }
    }
  }

  const dsu = new DisjointSet(idToEmail.length);
  for (const acc of accounts) {
    if (acc.length &lt;= 2) continue;
    const firstId = emailToId.get(acc[1]);
    for (let i = 2; i &lt; acc.length; i++) {
      dsu.union(firstId, emailToId.get(acc[i]));
    }
  }

  const groups = new Map();
  for (let id = 0; id &lt; idToEmail.length; id++) {
    const root = dsu.find(id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(idToEmail[id]);
  }

  const result = [];
  for (const emails of groups.values()) {
    emails.sort();
    const name = emailToName.get(emails[0]);
    result.push([name, ...emails]);
  }
  result.sort((a, b) =&gt; {
    if (a[0] !== b[0]) return a[0] &lt; b[0] ? -1 : 1;
    if (a[1] !== b[1]) return a[1] &lt; b[1] ? -1 : 1;
    return 0;
  });
  return result;
}

export function minCableCostMST(points) {
  const n = points.length;
  if (n &lt;= 1) return 0;
  const edges = [];
  for (let i = 0; i &lt; n; i++) {
    for (let j = i + 1; j &lt; n; j++) {
      const cost = Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]);
      edges.push([cost, i, j]);
    }
  }
  edges.sort((a, b) =&gt; a[0] - b[0]);

  const dsu = new DisjointSet(n);
  let total = 0;
  let picked = 0;
  for (const [cost, u, v] of edges) {
    if (dsu.union(u, v)) {
      total += cost;
      picked++;
      if (picked === n - 1) break;
    }
  }
  return total;
}</code></pre>
<p><strong>2. Bản vá đầy đủ Nhiệm vụ 5 (<code>incident-buggy.mjs</code>):</strong></p>
<pre><code class="language-javascript">// LabFlow — Patched reference fixes for all 4 production incidents (Task 5)
// Run: node --test --test-reporter=spec incident.test.mjs

// --- Incident 7A (Patched): distinct adjacency arrays + bidirectional edges ---
export function canReachStationBuggy(n, cables, src, dst) {
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v] of cables) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const seen = new Uint8Array(n);
  const stack = [src];
  seen[src] = 1;
  while (stack.length &gt; 0) {
    const u = stack.pop();
    if (u === dst) return true;
    for (const v of adj[u]) {
      if (!seen[v]) {
        seen[v] = 1;
        stack.push(v);
      }
    }
  }
  return false;
}

// --- Incident 7B (Patched): iterative BFS + mark visited ON ENQUEUE ---
export function scanActiveZoneBuggy(grid, sr, sc) {
  const R = grid.length;
  const C = grid[0].length;
  if (grid[sr][sc] !== 1) return { area: 0, enqueueCount: 0 };

  const visited = new Uint8Array(R * C);
  const queue = new Int32Array(R * C);
  let head = 0;
  let tail = 0;
  const startId = sr * C + sc;
  visited[startId] = 1;
  queue[tail++] = startId;

  let area = 0;
  let enqueueCount = 1;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (head &lt; tail) {
    const cur = queue[head++];
    area++;
    const r = (cur / C) | 0;
    const c = cur % C;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr &gt;= 0 &amp;&amp; nr &lt; R &amp;&amp; nc &gt;= 0 &amp;&amp; nc &lt; C &amp;&amp; grid[nr][nc] === 1) {
        const nid = nr * C + nc;
        if (!visited[nid]) {
          visited[nid] = 1;
          queue[tail++] = nid;
          enqueueCount++;
        }
      }
    }
  }
  return { area, enqueueCount };
}

// --- Incident 7C (Patched): correct prereq -&gt; task edge direction + 3-color DFS ---
export function validateAndOrderPlanBuggy(n, prerequisites) {
  const out = Array.from({ length: n }, () =&gt; []);
  const indeg = new Int32Array(n);
  for (const [task, prereq] of prerequisites) {
    out[prereq].push(task);
    indeg[task]++;
  }

  // 0 = WHITE, 1 = GRAY (in recursion stack), 2 = BLACK (finished)
  const color = new Uint8Array(n);
  function hasCycleDfs(u) {
    color[u] = 1;
    for (const v of out[u]) {
      if (color[v] === 1) return true;
      if (color[v] === 0 &amp;&amp; hasCycleDfs(v)) return true;
    }
    color[u] = 2;
    return false;
  }

  for (let i = 0; i &lt; n; i++) {
    if (color[i] === 0 &amp;&amp; hasCycleDfs(i)) {
      return { valid: false, order: [] };
    }
  }

  const queue = [];
  for (let i = 0; i &lt; n; i++) if (indeg[i] === 0) queue.push(i);
  const order = [];
  let head = 0;
  while (head &lt; queue.length) {
    const u = queue[head++];
    order.push(u);
    for (const v of out[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return { valid: order.length === n, order };
}

// --- Incident 7D (Patched): copy cost array per round + Bellman-Ford for negative edges ---
export function routeWithMaxStopsBuggy(n, links, src, dst, maxStops) {
  const INF = 1e15;
  let cost = new Array(n).fill(INF);
  cost[src] = 0;
  for (let round = 0; round &lt;= maxStops; round++) {
    const next = cost.slice();
    for (const [u, v, w] of links) {
      if (cost[u] &lt; INF &amp;&amp; cost[u] + w &lt; next[v]) {
        next[v] = cost[u] + w;
      }
    }
    cost = next;
  }
  return cost[dst] &gt;= INF ? -1 : cost[dst];
}

export function shortestWithAdjustmentBuggy(n, links, src, dst) {
  const INF = 1e15;
  const dist = new Array(n).fill(INF);
  dist[src] = 0;
  for (let round = 0; round &lt; n - 1; round++) {
    let changed = false;
    for (const [u, v, w] of links) {
      if (dist[u] &lt; INF &amp;&amp; dist[u] + w &lt; dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return dist[dst] &gt;= INF ? -1 : dist[dst];
}</code></pre>
<p><strong>3. Phần bổ sung Nhiệm vụ 6 trong <code>bench.mjs</code> (<code>refDijkstraArray</code> + <code>CUSTOM_EDGE_CASES</code>):</strong></p>
<pre><code class="language-javascript">// In bench.mjs — Task 6 referee and custom edge cases
// --- Task 6A: YOUR O(V^2) array-based Dijkstra referee (Lesson 7.4) ---
function refDijkstraArray(n, edges, src) {
  const adj = Array.from({ length: n }, () =&gt; []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  const done = new Uint8Array(n);
  dist[src] = 0;

  for (let step = 0; step &lt; n; step++) {
    let u = -1;
    for (let i = 0; i &lt; n; i++) {
      if (!done[i] &amp;&amp; (u === -1 || dist[i] &lt; dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) break;
    done[u] = 1;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w &lt; dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

// --- Task 6B: Add at least 1 custom edge case of your own below ---
const CUSTOM_EDGE_CASES = [
  {
    label: 'direct slow edge beaten by 3-hop shortcut',
    n: 4,
    edges: [[0, 3, 50], [0, 1, 5], [1, 2, 6], [2, 3, 7]],
    src: 0,
    dst: 3,
  },
  {
    label: 'parallel edges and zero-weight shortcut',
    n: 4,
    edges: [[0, 1, 10], [0, 1, 2], [1, 2, 0], [2, 3, 3], [0, 3, 9]],
    src: 0,
    dst: 3,
  },
  {
    label: 'unreachable destination with disconnected component',
    n: 5,
    edges: [[0, 1, 4], [1, 2, 4], [3, 4, 1]],
    src: 0,
    dst: 4,
  },
];</code></pre>
<p><strong>4. Mẫu <code>NOTES.md</code> tham chiếu (1–2 câu gọn cho từng mục):</strong></p>
<pre><code class="language-text">## 7A
- new Array(n).fill([]) dùng chung một mảng cho mọi đỉnh (làm trộn các thành phần không liên quan) và mỗi cáp vô hướng chỉ thêm một chiều u -&gt; v mà quên v -&gt; u. Cấp phát mảng độc lập bằng Array.from({ length: n }, () =&gt; []) và đẩy đủ cả hai chiều u -&gt; v, v -&gt; u khắc phục cả hai lỗi.

## 7B
- Nhánh lưới nhỏ đánh dấu visited lúc lấy ra thay vì lúc đưa vào hàng đợi (làm số lần đẩy vào phình gần gấp đôi: 7.081 thay vì 3.600), còn nhánh lưới lớn dùng DFS đệ quy làm tràn call stack Node.js trên lưới 250x250 toàn 1. Gộp thành một BFS lặp duy nhất đánh dấu visited[nid] = 1 ngay lúc enqueue giữ enqueueCount === area và chạy an toàn trên 62.500 ô.

## 7C
- Cạnh tiên quyết [task, prereq] bị nạp ngược chiều (task -&gt; prereq thay vì prereq -&gt; task) và bộ kiểm chu trình dùng mảng visited 2 màu nên báo sai hình thoi hợp lệ là có chu trình. Đổi chiều nạp cạnh sang prereq -&gt; task và dùng DFS 3 màu (TRẮNG/XÁM/ĐEN, chỉ cạnh đi vào XÁM mới khép chu trình) giải quyết triệt để.

## 7D
- routeWithMaxStopsBuggy nới lỏng tại chỗ không sao chép mảng cost mỗi vòng nên nhiều chặng nối tiếp nhau trong cùng một vòng và phá giới hạn maxStops; shortestWithAdjustmentBuggy dùng Dijkstra bản chốt tập done nên chốt sớm đỉnh 1 trước khi thấy cạnh âm -5. Sao chép mảng cost vào next mỗi vòng và chạy V - 1 vòng Bellman-Ford cho đồ thị có trọng số âm khắc phục cả hai lộ trình.

## Benchmark 1
- Khi V tăng 4 lần (2.000 -&gt; 8.000), số ô ma trận kề tăng đúng 16 lần (4.000.000 -&gt; 64.000.000, bộ nhớ và công quét hàng đều O(V^2)), còn số cạnh E chỉ tăng 4 lần (8.000 -&gt; 32.000) nên danh sách kề giữ độ phức tạp O(V + E) ở cả bộ nhớ lẫn bước duyệt (tỉ lệ mili-giây đổi theo máy và cache, nên so theo số ô, số cạnh tất định và tốc độ tăng trưởng Big-O). Cấp ma trận V x V từ tham số n do client gửi cho phép một request làm tràn RAM hoặc treo event loop Node.js.

## Benchmark 2
- Đánh dấu lúc lấy ra khiến nhiều láng giềng cùng đẩy lại một ô trước khi nó được pop, làm tổng số lần enqueue và đỉnh hàng đợi tăng gần gấp đôi (319.201 vs 160.000 trên lưới 400x400). Trên lưới 200x200 toàn 1, DFS đệ quy đi hình rắn tới giới hạn call stack rồi ném RangeError, còn DFS lặp bằng stack trên heap hoàn tất 40.000 ô trong vài mili-giây.

## Benchmark 3
- Tăng V lên 5 lần (2.000 -&gt; 10.000) trên đồ thị thưa E = 4V làm Dijkstra mảng O(V^2) chậm vọt từ ~7,5 ms lên ~361 ms, còn Dijkstra MinHeap O(E log V) chỉ mất ~9 ms (nhanh hơn ~40 lần). Bản mảng chỉ hợp lý với đồ thị nhỏ (V &lt;= ~1.000) hoặc đồ thị dày E xấp xỉ V^2.

## Benchmark 4
- Union-Find ngây thơ gắn chuỗi dài sâu n nên n/2 lần find(0) nhảy tới 31.996.000 bước con trỏ ở n = 8.000 (tăng đúng 16 lần khi n tăng 4 lần). Kết hợp hợp theo kích thước và nén đường bằng vòng lặp giữ cây gần phẳng nên tổng số bước tăng tuyến tính đúng 4 lần (5.996 -&gt; 23.996).</code></pre>
<p><strong>Vì sao chọn các quyết định thiết kế này:</strong></p>
<ul>
  <li><strong>Chặn trần đầu vào trong <code>buildAdj</code> (<code>n &lt;= 200000</code>) và cấp mảng độc lập:</strong> tái hiện đúng chốt kiểm schema ở biên API ngăn payload client gây nổ RAM O(n^2), đồng thời dùng <code>Array.from</code> diệt tận gốc bẫy <code>fill([])</code> dùng chung mảng.</li>
  <li><strong>Mảng phẳng <code>Uint8Array(R * C)</code> + mã hoá ô <code>r * C + c</code>:</strong> tránh cấp phát hàng chục nghìn mảng con <code>[r, c]</code> khi đẩy vào stack/queue, giữ nguyên lưới của bên gọi và loại bỏ hoàn toàn nguy cơ tràn call stack trên phòng lớn.</li>
  <li><strong>Tách riêng Kahn và DFS ba màu:</strong> Kahn xử lý mượt số học kỳ, đường găng và cái bóng chu trình mà không đệ quy; DFS ba màu kèm <code>pathStack</code> in ra đúng vòng lặp khi kỹ sư cần biết chính xác chuỗi phụ thuộc vòng nào đang làm gãy bản build hay chương trình học.</li>
  <li><strong>Chặn trọng số âm ngay cửa <code>networkLatencyDijkstra</code>:</strong> ép điều kiện tiền đề ở biên thay vì trả khoảng cách sai trong im lặng khi dữ liệu không tin cậy lọt vào.</li>
  <li><strong>Nén đường hai lượt bằng vòng lặp + hợp theo kích thước trong <code>DisjointSet</code>:</strong> bảo đảm độ phức tạp khấu hao O(alpha(n)) trên mọi chuỗi thao tác mà tuyệt đối không thể tràn stack.</li>
</ul>
<p><strong>Output chạy thật toàn bộ 16 unit test (máy soạn macOS arm64, Node v26.8.1):</strong></p>
<div class="out">✔ Incident 7A — bidirectional station links stay isolated per component and work in both directions (0.501542ms)
✔ Incident 7B — sensor zone scan avoids duplicate queue pushes and survives 250x250 room (7.337833ms)
✔ Incident 7C — prerequisite planner accepts diamond DAG in prereq-first order and rejects cycles (0.623417ms)
✔ Incident 7D — hop-limited router respects maxStops and handles negative relay offset (0.154542ms)
✔ T1.1 buildAdj guards n &amp; vertex bounds and separates directed vs undirected lists (1.634875ms)
✔ T1.2 hasPathIterative (LC 1971) &amp; findLabCoordinator (LC 997) (8.481041ms)
✔ T1.3 scanFloorClusters counts islands, max area &amp; perimeter without mutating grid (0.251166ms)
✔ T2.1 shortestPathUnweighted uses BFS head-pointer and reconstructs path (0.18875ms)
✔ T2.2 alertSpreadTime (LC 994) &amp; distanceToNearestExit (LC 542) (0.244416ms)
✔ T2.3 dualZoneCoverage (LC 417) &amp; minConfigMutations (LC 127) (0.334708ms)
✔ T3.1 planLabScheduleKahn handles DAG layers, disconnected chains &amp; cycle shadow (0.208542ms)
✔ T3.2 detectCycleThreeColor passes diamond DAG &amp; extracts exact directed cycle (0.178334ms)
✔ T3.3 projectCriticalPath (CT Work DAG) &amp; findSafeEndpoints (LC 802) (0.214292ms)
✔ T4.1 networkLatencyDijkstra (LC 743 + path) &amp; negative weight rejection (0.275167ms)
✔ T4.2 cheapestRouteWithinStops (LC 787) &amp; minEffortPath (LC 1631) (0.243792ms)
✔ T4.3 DisjointSet, findRedundantCable (LC 684), mergeUserIdentities (LC 721) &amp; minCableCostMST (LC 1584) (0.304042ms)
ℹ tests 16
ℹ suites 0
ℹ pass 16
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 76.355375</div>
<p><strong>Output chạy thật 200 ca đối chiếu &amp; 4 phép đo hiệu năng (máy soạn macOS arm64, Node v26.8.1 — cột mili-giây và độ sâu <code>depth~…</code> khoảng 7–8 nghìn khung đổi theo máy):</strong></p>
<div class="out">DIFF-TEST: 200/200 PASS (4 algorithms verified against referees)
CUSTOM-EDGE: 3/3 PASS

--- Benchmark 1: Adjacency Matrix O(V^2) vs Adjacency List O(V + E) (Lesson 7.1) ---
V=2000 E= 8000 | cells(mat)=4000000 | matrix=8.12 ms | list=2.05 ms
V=8000 E=32000 | cells(mat)=64000000 | matrix=115.41 ms | list=23.02 ms

--- Benchmark 2: BFS Mark Timing (400x400) &amp; Recursive DFS Limit (200x200) (Lesson 7.2) ---
400x400 mark-on-enqueue | enqueues=160000 | maxQ=400 | time=4.23 ms
400x400 mark-on-dequeue | enqueues=319201 | maxQ=799 | time=6.82 ms
200x200 solid | recursive-crash=true (depth~7756) | iterative-DFS=6.62 ms (area=40000)

--- Benchmark 3: Dijkstra Array O(V^2) vs MinHeap O(E log V) on Sparse Graph (Lesson 7.4) ---
V= 2000 E= 8000 | array O(V^2)=7.45 ms | heap O(E log V)=3.14 ms
V=10000 E=40000 | array O(V^2)=361.06 ms | heap O(E log V)=9.01 ms

--- Benchmark 4: Union-Find Naive O(n^2) vs Size+Compression O(n alpha(n)) (Lesson 7.4) ---
n=2000 | naive-hops= 1999000 (6.65 ms) | opt-hops= 5996 (0.56 ms)
n=8000 | naive-hops=31996000 (103.01 ms) | opt-hops=23996 (1.13 ms)</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn rèn sâu mức Medium/Hard của Chương 7? Thử ba mở rộng dưới đây gắn trực tiếp với Bài 7.5 và độ bền hệ thống backend:</p>
<ol>
  <li><strong>Đường đi có xác suất thành công lớn nhất (Bài 7.5 — LC 1514, Medium):</strong> Cài đặt <code>maxReliabilityPath(n, edges, probs, src, dst)</code> trên mạng vô hướng mà mỗi liên kết có xác suất truyền thành công trong <code>[0, 1]</code>. Tái sử dụng <code>MinHeap</code> thành max-heap qua bộ so sánh <code>(a, b) =&gt; b[0] - a[0]</code>, đặt <code>best[src] = 1</code>, bỏ qua phần tử cũ (<code>p &lt; best[u]</code>), và nới lỏng khi <code>p * w &gt; best[v]</code> (hợp lệ vì nhân với <code>w &lt;= 1</code> không bao giờ làm đường tốt lên). <strong>Đạt khi:</strong> các cạnh <code>[[0,1],[1,2],[0,2]]</code> với xác suất <code>[0.5, 0.5, 0.2]</code> trả về <code>0.25</code> (sai số trong <code>1e-5</code>) và đích không tới được trả về <code>0</code>.</li>
  <li><strong>Bơi trong nước dâng — Giải bằng hai công cụ khác nhau (Bài 7.5 — LC 778, Hard):</strong> Giải bài đường minimax trên lưới <code>n x n</code> (thời điểm sớm nhất <code>t</code> để đi từ <code>(0, 0)</code> tới <code>(n - 1, n - 1)</code> chỉ qua các ô có độ cao <code>&lt;= t</code>) bằng <em>hai cách</em>: (a) Dijkstra minimax dùng <code>MinHeap</code> bắt đầu từ <code>grid[0][0]</code>, và (b) Tìm kiếm nhị phân trên không gian đáp án (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Bài 4.3</a>) + BFS kiểm tới-được với ngưỡng <code>mid</code>. <strong>Đạt khi:</strong> cả hai bản đều trả <code>3</code> trên <code>[[0,2],[1,3]]</code>, trả <code>16</code> trên lưới xoắn ốc 5x5 và cho kết quả giống hệt nhau trên 50 lưới 10x10 ngẫu nhiên.</li>
  <li><strong>Thứ tự tô-pô nhỏ nhất theo từ điển &amp; Ngân sách chống bẫy crawler (Bài 7.2 &amp; 7.3 — Hệ thống thật):</strong> Mở rộng <code>planLabScheduleKahn</code> nhận thêm tuỳ chọn <code>{ lexicographical: true }</code> thay hàng đợi FIFO bằng <code>MinHeap</code> để khi nhiều việc cùng sẵn sàng thì luôn chọn số thứ tự nhỏ nhất trước; đồng thời viết hàm <code>boundedGraphBfs(startUrl, fetchLinks, { maxDepth, maxPages })</code> chuẩn hoá tham số truy vấn URL trước khi đánh dấu <code>visited</code> và dừng sạch khi chạm bất kỳ ngưỡng nào (phòng bẫy crawler vô hạn ở Bài 7.2). <strong>Đạt khi:</strong> Kahn từ điển trả về <code>[0, 1, 2, 3, 4, 5]</code> trên đồ thị T3.1 (thay vì <code>[0, 4, …]</code>), và bộ sinh URL vòng lặp vô hạn dừng gọn ở đúng <code>maxPages</code> trang đã thăm.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Trong hệ thống backend Node.js và Java đi làm thật, đồ thị Chương 7 nằm ngay dưới các tính năng cốt lõi: <code>cuongthai.com</code> lưu mạng xã hội trong <a href="/courses/postgresql">PostgreSQL</a> (bảng <code>Follow</code> với hai chỉ mục đóng vai danh sách kề hai chiều, còn bảng <code>Friendship</code> luôn lọc cả hai chiều trong <code>friend.service.ts</code>), chạy BFS hai tầng SQL để gợi ý người quen trong <code>follow.service.ts</code>, tính đường găng DAG có cách ly chu trình người dùng nhập trong <code>planning.service.ts</code>, phá vòng khoá ngoại bằng DFS ba màu trong <code>sqlDesign/layout.ts</code>, và quản lý cây phụ thuộc gói (chính <code>package-lock.json</code> có chu trình thật <code>prosemirror-state &lt;-&gt; prosemirror-view</code>). Ở tầng mạng, router OSPF chạy Dijkstra để lập bảng định tuyến, còn hệ thống CRM và chống gian lận dùng Union-Find (chỉ gộp trên định danh đã xác thực để chặn tấn công chiếm tài khoản trước khi đăng ký).</p>
<p><strong>Các câu phỏng vấn hay gặp &amp; câu trả lời mẫu ngắn gọn:</strong></p>
<ul>
  <li><strong>Câu 1: "DFS đệ quy của bạn chạy ổn trên lưới ví dụ 10x10. Chuyện gì xảy ra nếu đưa lên hệ thống thật với sơ đồ 1000x1000 người dùng tải lên?"</strong><br><em>Trả lời mẫu:</em> "Trên lưới toàn đất, DFS đệ quy đi hình rắn sâu tới R*C tầng (tới 10^6 khung gọi), làm nổ call stack Node quanh ~8.000 tầng và thread stack mặc định của Java quanh ~25.000 tầng. Khi đi làm em chặn trần kích thước ngay cửa API và đổi sang BFS/DFS lặp dùng stack hoặc hàng đợi mảng định kiểu trên heap, đánh dấu đã thăm ngay lúc đưa vào hàng."</li>
  <li><strong>Câu 2: "Khi nào bạn chọn thuật toán Kahn thay vì DFS ba màu để kiểm tra phụ thuộc, và vì sao tập visited hai màu lại sai?"</strong><br><em>Trả lời mẫu:</em> "Tập visited hai màu báo oan các DAG hình thoi hợp lệ vì một đỉnh đã duyệt xong bị chạm tới từ hai nhánh; DFS ba màu chỉ báo chu trình khi cạnh đâm vào đỉnh XÁM đang nằm trên đường đệ quy hiện tại. Em mặc định chọn Kahn vì nó lặp (an toàn tới 10^5 đỉnh), đếm sẵn số tầng/học kỳ và dễ đổi sang min-heap lấy thứ tự từ điển; em chọn DFS ba màu khi cần in chính xác đường đi của chu trình."</li>
  <li><strong>Câu 3: "Vì sao Dijkstra sai khi thêm ràng buộc 'tối đa k điểm dừng' hoặc có cạnh âm, và bạn thay bằng gì?"</strong><br><em>Trả lời mẫu:</em> "Dijkstra giả định một đỉnh đã chốt ở chi phí nhỏ nhất thì không đường nào về sau vượt qua được — cạnh âm phá tính đơn điệu, còn giới hạn số điểm dừng làm lộ trình rẻ nhất có thể đã tiêu quá nhiều chặng nên chi phí không còn đủ làm toàn bộ trạng thái. Em chuyển sang Bellman-Ford: V - 1 vòng cho trọng số âm (cộng vòng V để bắt chu trình âm), hoặc k + 1 vòng có sao chép mảng khoảng cách mỗi vòng cho tối đa k điểm dừng."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Adjacency list vs adjacency matrix (danh sách kề so với ma trận kề)</span><span class="v">Mảng láng giềng theo từng đỉnh tốn bộ nhớ O(V + E) (mặc định cho đồ thị thưa) so với bảng V x V tốn O(V^2).</span></div>
<div class="kv"><span class="k">Implicit graph (đồ thị ngầm)</span><span class="v">Đồ thị tính cạnh tại chỗ theo luật (4/8 ô kề trên lưới hoặc đổi 1 chữ cái) mà không cần dựng sẵn danh sách kề.</span></div>
<div class="kv"><span class="k">Multi-source BFS (BFS nhiều nguồn)</span><span class="v">Đưa mọi đỉnh nguồn vào hàng đợi ngay ở khoảng cách 0 để các biên cùng loang đồng thời trong O(V + E).</span></div>
<div class="kv"><span class="k">Topological order &amp; DAG (thứ tự tô-pô &amp; đồ thị có hướng không chu trình)</span><span class="v">Cách liệt kê các đỉnh của DAG sao cho mọi cạnh u -&gt; v đều có u đứng trước v.</span></div>
<div class="kv"><span class="k">Kahn's algorithm vs 3-color DFS (thuật toán Kahn so với DFS ba màu)</span><span class="v">Bóc dần đỉnh bậc vào 0 bằng hàng đợi (lặp, ra tầng và cái bóng chu trình) so với DFS TRẮNG/XÁM/ĐEN (rút đúng vòng lặp qua cạnh vào XÁM).</span></div>
<div class="kv"><span class="k">Dijkstra with lazy deletion (Dijkstra với xoá lười)</span><span class="v">Đường ngắn nhất trọng số không âm bằng MinHeap, đẩy thêm bản tốt hơn và bỏ qua phần tử cũ (<code>d &gt; dist[u]</code>) trong O(E log V).</span></div>
<div class="kv"><span class="k">Bellman-Ford (nới lỏng theo vòng có sao chép)</span><span class="v">Nới lỏng mọi cạnh theo từng vòng, xử lý trọng số âm (V - 1 vòng) hoặc giới hạn tối đa k điểm dừng (k + 1 vòng sao chép mảng mỗi vòng).</span></div>
<div class="kv"><span class="k">Disjoint Set Union &amp; MST (hợp-tìm &amp; cây khung nhỏ nhất)</span><span class="v">Rừng con trỏ cha với hợp theo kích thước và nén đường lặp cho truy vấn cùng nhóm gần O(1) và thuật toán Kruskal nối mọi điểm rẻ nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn bắt đầu bằng Bước 0: gọi tên đỉnh, cạnh, hướng, trọng số và cách lưu; mặc định dùng danh sách kề cấp phát bằng <code>Array.from</code> (cấm <code>fill([])</code>), thêm đủ hai mũi tên cho đồ thị vô hướng và chặn trần kích thước trước khi cấp phát.</li>
  <li>Dùng BFS có chỉ số đầu hàng và đánh dấu lúc đẩy vào cho đường ngắn nhất không trọng số, lan truyền nhiều nguồn và đi ngược từ biên lưới; luôn dùng stack/queue tường minh trên heap để lưới lớn không làm tràn call stack.</li>
  <li>Dùng thuật toán Kahn để sắp xếp tô-pô lặp, đếm số học kỳ tối thiểu, tính đường găng dự án và tìm đỉnh an toàn trên đồ thị đảo chiều; dùng DFS ba màu (tuyệt đối không dùng hai màu) khi cần trích xuất chính xác đường đi chu trình.</li>
  <li>Dùng Dijkstra <code>MinHeap</code> kèm xoá lười cho trọng số không âm hoặc bài toán minimax (kiểm <code>w &gt;= 0</code> ngay biên hàm), và đổi sang Bellman-Ford có sao chép mảng mỗi vòng khi có giới hạn số chặng hoặc trọng số âm.</li>
  <li>Kết hợp hợp theo kích thước và nén đường lặp hai lượt trong <code>DisjointSet</code> cho kiểm tra liên thông gần O(1), bắt cạnh khép chu trình vô hướng, gộp tài khoản bắc cầu (chỉ trên định danh đã xác thực) và cây khung nhỏ nhất Kruskal.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js Test Runner (node:test)</span><span class="lc-sub">Tài liệu chính thức về bộ test tích hợp, lọc --test-name-pattern và reporter spec dùng xuyên suốt bài lab này.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript (Array.from, Set, Map &amp; TypedArrays)</span><span class="lc-sub">Tra cứu cấp phát danh sách kề an toàn (Array.from), tra cứu O(1) bằng Set/Map và mảng định kiểu Uint8Array/Int32Array cho visited và DSU.</span></span>
</a>
</div>
`,
};
