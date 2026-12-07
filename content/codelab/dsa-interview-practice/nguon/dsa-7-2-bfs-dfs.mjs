/** Coding Interview Prep · 7.2 — BFS và DFS: đếm theo tầng, vùng liên thông bằng stack tường minh, BFS trên "tuyến" thay vì "điểm". Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. BFS theo tầng: thiết bị trong k bước nhảy ── */
function devicesWithinHops(n, links, start, k) {
  var adj = [];
  for (var i = 0; i < n; i++) adj.push([]);
  for (var e = 0; e < links.length; e++) { adj[links[e][0]].push(links[e][1]); adj[links[e][1]].push(links[e][0]); } // undirected
  var dist = new Array(n).fill(-1);
  dist[start] = 0;
  var queue = [start], head = 0, count = 0; // head index instead of queue.shift(): O(1) dequeue
  while (head < queue.length) {
    var u = queue[head++];
    if (dist[u] === k) continue; // neighbours would be k + 1 hops away
    for (var j = 0; j < adj[u].length; j++) {
      var v = adj[u][j];
      if (dist[v] !== -1) continue;
      dist[v] = dist[u] + 1; // mark when ENQUEUED, so no device enters the queue twice
      count++;
      queue.push(v);
    }
  }
  return count;
}
const E1 = bai({
  ten: 'Mesh Wi-Fi: devices within k hops of the router', kho: 'EASY', phut: 15, ham: 'devicesWithinHops', kieu: '(int n, int[][] links, int start, int k) -> int',
  en: `<p>The dormitory runs a mesh Wi-Fi network: <code>n</code> access points numbered <code>0 … n−1</code>, and <code>links</code> lists the pairs that can talk to each other directly (both ways). Each hop adds latency, so the support team only guarantees a good connection to access points at most <code>k</code> hops away from the main router <code>start</code>.</p>
<p>Write <code>devicesWithinHops(n, links, start, k)</code> that returns how many access points <b>other than the router itself</b> are reachable from <code>start</code> using at most <code>k</code> links. The network may be disconnected, and the same link may be listed twice.</p>`,
  vi: `<p>Ký túc xá chạy mạng Wi-Fi mesh: <code>n</code> điểm phát số <code>0 … n−1</code>, và <code>links</code> liệt kê các cặp nói chuyện trực tiếp được với nhau (cả hai chiều). Mỗi bước nhảy (hop) thêm độ trễ, nên đội hỗ trợ chỉ cam kết kết nối tốt tới các điểm phát cách router chính <code>start</code> tối đa <code>k</code> bước.</p>
<p>Viết <code>devicesWithinHops(n, links, start, k)</code> trả về số điểm phát <b>khác chính router</b> tới được từ <code>start</code> bằng tối đa <code>k</code> liên kết. Mạng có thể không liên thông, và một liên kết có thể bị liệt kê hai lần.</p>`,
  dauVao: ['n — number of access points; links — array of [a, b]; start — router id; k — max hops (≥ 0).', 'n — số điểm phát; links — mảng [a, b]; start — id router; k — số bước tối đa (≥ 0).'],
  dauRa: ['A number.', 'Một số.'],
  rangBuoc: [['1 ≤ n ≤ 200 000; 0 ≤ links.length ≤ 300 000; 0 ≤ k ≤ n.', '1 ≤ n ≤ 200 000; 0 ≤ links.length ≤ 300 000; 0 ≤ k ≤ n.'], ['Target: O(n + links) time.', 'Mục tiêu: O(n + links) thời gian.']],
  goiY: [
    ['"Within k steps" is a question about shortest distance in an unweighted graph — that is exactly what BFS computes, layer by layer.', '"Trong k bước" là câu hỏi về khoảng cách ngắn nhất trên đồ thị không trọng số — đúng thứ BFS tính, từng tầng một.'],
    ['Build an adjacency list once (both directions). Keep <code>dist[]</code> initialised to −1; set <code>dist[v]</code> the moment you push v, and do not expand a node whose distance is already k.', 'Dựng danh sách kề một lần (cả hai chiều). Giữ <code>dist[]</code> khởi tạo −1; gán <code>dist[v]</code> ngay lúc đẩy v vào hàng đợi, và đừng mở rộng nút đã cách k bước.'],
  ],
  loi: [
    ['Finding neighbours by scanning the whole <code>links</code> array for every dequeued node: correct, but O(n · links) — the 150 000-node check times out.', 'Tìm hàng xóm bằng cách quét cả mảng <code>links</code> cho mỗi nút lấy ra: đúng, nhưng O(n · links) — kiểm 150 000 nút hết giờ.'],
    ['Marking visited when a node is DEQUEUED instead of enqueued: a node can enter the queue several times and gets counted twice (fails the triangle case).', 'Đánh dấu đã thăm lúc LẤY RA thay vì lúc ĐẨY VÀO: một nút có thể vào hàng đợi nhiều lần và bị đếm hai lần (trượt ca tam giác).'],
    ['Using <code>queue.shift()</code> on a huge array: in the worst case each shift moves the whole array; prefer a head index.', 'Dùng <code>queue.shift()</code> trên mảng rất lớn: trường hợp xấu mỗi lần shift dời cả mảng; nên dùng chỉ số đầu hàng (head).'],
  ],
  gt: ['BFS visits nodes in order of distance from <code>start</code>, so the first time we reach a node we know its shortest hop count. Setting <code>dist</code> at enqueue time guarantees every node is pushed at most once ⇒ each node and each adjacency entry is processed once: O(n + links) time, O(n + links) memory for the adjacency list. Stopping the expansion at distance k is what turns "reachable" into "reachable within k".', 'BFS thăm các nút theo thứ tự khoảng cách tới <code>start</code>, nên lần đầu chạm tới một nút ta biết luôn số bước ngắn nhất của nó. Gán <code>dist</code> lúc đẩy vào bảo đảm mỗi nút vào hàng đợi tối đa một lần ⇒ mỗi nút và mỗi mục kề xử lý một lần: O(n + links) thời gian, O(n + links) bộ nhớ cho danh sách kề. Dừng mở rộng ở khoảng cách k là thứ biến "tới được" thành "tới được trong k bước".'],
  kn: ['BFS', 'shortest path in unweighted graph'],
  tns: [tn('breadth-first search (BFS)', 'tìm kiếm theo chiều rộng'), tn('adjacency list', 'danh sách kề'), tn('hop', 'bước nhảy', 'một cạnh trên đường đi.'), tn('layer', 'tầng', 'các nút cùng khoảng cách tới nguồn.')],
  dau: `/**
 * n: number, links: [a, b][], start: number, k: number
 * returns how many access points (other than start) are at most k hops away
 */
function devicesWithinHops(n, links, start, k) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — BFS with an adjacency list, dist[] set at enqueue time, head index as the queue front.\n' + nguon(devicesWithinHops),
  cases: [
    { args: [6, [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5]], 0, 2], moTa: ['1, 4 (1 hop) and 2, 5 (2 hops) ⇒ 4', '1, 4 (1 bước) và 2, 5 (2 bước) ⇒ 4'] },
    { args: [3, [[0, 1], [1, 2], [0, 2]], 0, 1], moTa: ['Triangle: each neighbour counted once ⇒ 2', 'Tam giác: mỗi hàng xóm đếm một lần ⇒ 2'] },
    { args: [4, [[0, 1], [2, 3]], 0, 5], moTa: ['Disconnected network ⇒ 1', 'Mạng không liên thông ⇒ 1'] },
    { args: [5, [[0, 1], [1, 2]], 2, 0], an: true, moTa: ['k = 0 ⇒ 0', 'k = 0 ⇒ 0'] },
    { args: [1, [], 0, 3], an: true },
    { args: [5, [[0, 1], [0, 1], [1, 0], [1, 2], [2, 3], [3, 4]], 1, 2], an: true, moTa: ['Duplicate links', 'Liên kết lặp'] },
    { args: [7, [[3, 0], [3, 1], [3, 2], [0, 4], [1, 4], [2, 5], [5, 6], [4, 6]], 3, 2], an: true },
  ],
  perf: [{
    moTa: ['Performance: 150 000 access points, 200 000 links, k = 40 (scanning all links per node times out)', 'Hiệu năng: 150 000 điểm phát, 200 000 liên kết, k = 40 (quét mọi liên kết cho mỗi nút hết giờ)'],
    than: 'var n = 150000, L = []; for (var i = 1; i < n; i++) L.push([i, R(i)]); for (var j = 0; j < 50000; j++) L.push([R(n), R(n)]); return devicesWithinHops(n, L, 7, 40);',
  }],
  saiMau: [
    { ten: ['O(V·E): scan every link to find neighbours', 'O(V·E): quét mọi liên kết để tìm hàng xóm'], chiHieuNang: true, ma: 'function devicesWithinHops(n, links, start, k) {\n  var dist = new Array(n).fill(-1); dist[start] = 0;\n  var q = [start], h = 0, c = 0;\n  while (h < q.length) {\n    var u = q[h++]; if (dist[u] === k) continue;\n    for (var e of links) {\n      var v = e[0] === u ? e[1] : (e[1] === u ? e[0] : -1);\n      if (v < 0 || dist[v] !== -1) continue;\n      dist[v] = dist[u] + 1; c++; q.push(v);\n    }\n  }\n  return c;\n}\n' },
    { ten: ['Visited marked on dequeue, counted on enqueue', 'Đánh dấu khi lấy ra, đếm khi đẩy vào'], ma: 'function devicesWithinHops(n, links, start, k) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  for (var e of links) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); }\n  var seen = new Array(n).fill(false), q = [[start, 0]], h = 0, c = 0;\n  while (h < q.length) {\n    var x = q[h++], u = x[0], d = x[1];\n    if (seen[u]) continue; seen[u] = true;\n    if (d === k) continue;\n    for (var v of adj[u]) if (!seen[v]) { q.push([v, d + 1]); c++; }\n  }\n  return c;\n}\n' },
  ],
});

/* ── 2. DFS bằng stack tường minh: phòng lớn nhất trên sơ đồ tầng ── */
function largestRoom(plan) {
  var R = plan.length, C = R ? plan[0].length : 0;
  var seen = new Uint8Array(R * C); // cell (r, c) -> index r * C + c
  var best = 0, stack = [];
  for (var r0 = 0; r0 < R; r0++) for (var c0 = 0; c0 < C; c0++) {
    if (plan[r0][c0] !== '.' || seen[r0 * C + c0]) continue;
    var area = 0;
    seen[r0 * C + c0] = 1; stack.push(r0 * C + c0);
    while (stack.length) { // explicit stack: no recursion, so a 250 000-cell room cannot overflow the call stack
      var id = stack.pop(), r = (id / C) | 0, c = id % C;
      area++;
      var nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      for (var t = 0; t < 4; t++) {
        var rr = nb[t][0], cc = nb[t][1];
        if (rr < 0 || cc < 0 || rr >= R || cc >= C) continue;
        if (plan[rr][cc] !== '.' || seen[rr * C + cc]) continue;
        seen[rr * C + cc] = 1; // mark when pushed
        stack.push(rr * C + cc);
      }
    }
    if (area > best) best = area;
  }
  return best;
}
const E2 = bai({
  ten: 'Floor plan: the largest connected room', kho: 'MEDIUM', phut: 20, ham: 'largestRoom', kieu: '(string[] plan) -> int',
  en: `<p>The facilities office scanned the floor plan of the new Beta building into a grid of strings: <code>'.'</code> is floor, <code>'#'</code> is a wall. Two floor cells belong to the same room when they touch <b>horizontally or vertically</b> (diagonal touching does not count — you cannot walk through the corner of two walls).</p>
<p>Write <code>largestRoom(plan)</code> that returns the number of floor cells in the largest room, or 0 if there is no floor at all.</p>
<p><b>Size warning:</b> plans go up to 700 × 700, and one corridor-shaped room can contain about 250 000 cells. A recursive DFS goes that many calls deep and overflows the call stack (<code>RangeError: Maximum call stack size exceeded</code>) — use an explicit stack or a queue.</p>`,
  vi: `<p>Phòng hành chính quét sơ đồ tầng toà Beta mới thành lưới chuỗi: <code>'.'</code> là sàn, <code>'#'</code> là tường. Hai ô sàn thuộc cùng một phòng khi chúng chạm nhau <b>theo hàng ngang hoặc hàng dọc</b> (chạm chéo không tính — không ai đi xuyên qua góc giữa hai bức tường).</p>
<p>Viết <code>largestRoom(plan)</code> trả về số ô sàn của phòng lớn nhất, hoặc 0 nếu không có ô sàn nào.</p>
<p><b>Cảnh báo kích thước:</b> sơ đồ tới 700 × 700, và một phòng hình hành lang có thể chứa khoảng 250 000 ô. DFS đệ quy sẽ lồng sâu ngần ấy lời gọi và tràn ngăn xếp gọi hàm (<code>RangeError: Maximum call stack size exceeded</code>) — hãy dùng stack tường minh hoặc hàng đợi.</p>`,
  dauVao: ['plan — array of equal-length strings made of "." and "#".', 'plan — mảng chuỗi cùng độ dài gồm "." và "#".'],
  dauRa: ['A number — the size of the largest room.', 'Một số — kích thước phòng lớn nhất.'],
  rangBuoc: [['0 ≤ rows, cols ≤ 700.', '0 ≤ số hàng, số cột ≤ 700.'], ['Target: O(rows · cols) time; no recursion deeper than a few thousand calls.', 'Mục tiêu: O(hàng · cột) thời gian; không đệ quy sâu quá vài nghìn lời gọi.']],
  goiY: [
    ['Every floor cell belongs to exactly one room. Loop over all cells; each unvisited floor cell starts a flood fill that counts its room.', 'Mỗi ô sàn thuộc đúng một phòng. Duyệt mọi ô; mỗi ô sàn chưa thăm bắt đầu một lượt loang (flood fill) đếm phòng của nó.'],
    ['Do the flood fill with your own array as a stack: push the start cell, then pop → count → push its unvisited floor neighbours. Mark a cell when you push it.', 'Làm loang bằng một mảng tự quản làm stack: đẩy ô đầu, rồi lấy ra → đếm → đẩy các hàng xóm là sàn chưa thăm. Đánh dấu ô lúc đẩy vào.'],
  ],
  loi: [
    ['Recursive DFS: fine on small plans, but the 700 × 700 snake-shaped corridor needs ~250 000 nested calls ⇒ stack overflow.', 'DFS đệ quy: ổn với sơ đồ nhỏ, nhưng hành lang ngoằn ngoèo 700 × 700 cần ~250 000 lời gọi lồng nhau ⇒ tràn ngăn xếp.'],
    ['Counting diagonal neighbours: two rooms that only touch at a corner get merged.', 'Tính cả hàng xóm chéo: hai phòng chỉ chạm nhau ở góc bị gộp làm một.'],
    ['Marking a cell visited only when it is popped: the same cell can be pushed by two neighbours and counted twice.', 'Chỉ đánh dấu khi lấy ra: cùng một ô có thể bị hai hàng xóm đẩy vào và đếm hai lần.'],
  ],
  gt: ['Each floor cell is pushed exactly once (it is marked at push time) and popped once, and each pop looks at 4 neighbours ⇒ O(rows · cols) time and O(rows · cols) memory for the visited array and the stack. An explicit stack keeps the same DFS order without using the engine\'s call stack, whose depth limit (roughly 10⁴ frames) is far below the 2.5·10⁵ cells of the longest room. Encoding a cell as <code>r * cols + c</code> avoids allocating a pair per cell.', 'Mỗi ô sàn được đẩy đúng một lần (đánh dấu lúc đẩy) và lấy ra một lần, mỗi lần lấy ra xét 4 hàng xóm ⇒ O(hàng · cột) thời gian và O(hàng · cột) bộ nhớ cho mảng đã thăm và stack. Stack tường minh giữ đúng thứ tự DFS mà không dùng ngăn xếp gọi hàm của engine, vốn chỉ sâu cỡ 10⁴ khung — kém xa 2,5·10⁵ ô của phòng dài nhất. Mã hoá ô thành <code>r * cols + c</code> tránh phải tạo một cặp cho mỗi ô.'],
  kn: ['DFS', 'flood fill', 'connected components on a grid'],
  tns: [tn('flood fill', 'loang', 'tô hết vùng liên thông từ một ô.'), tn('connected component', 'thành phần liên thông'), tn('call stack', 'ngăn xếp gọi hàm'), tn('stack overflow', 'tràn ngăn xếp')],
  dau: `/**
 * plan: string[] — "." floor, "#" wall
 * returns the number of cells in the largest 4-directionally connected room (0 if none)
 */
function largestRoom(plan) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — flood fill with an explicit stack (no recursion), cells encoded as r * C + c.\n' + nguon(largestRoom),
  cases: [
    { args: [['..#..', '..#..', '###..', '#....']], moTa: ['Two rooms: 4 cells and 9 cells ⇒ 9', 'Hai phòng: 4 ô và 9 ô ⇒ 9'] },
    { args: [['.#', '#.']], moTa: ['Diagonal touching is not a connection ⇒ 1', 'Chạm chéo không tính là nối ⇒ 1'] },
    { args: [['###', '###']], moTa: ['No floor ⇒ 0', 'Không có sàn ⇒ 0'] },
    { args: [[]], an: true },
    { args: [['.']], an: true },
    { args: [['.....', '.###.', '.#.#.', '.###.', '.....']], an: true, moTa: ['A ring around a 1-cell room ⇒ 16', 'Vòng bao quanh phòng 1 ô ⇒ 16'] },
    { args: [['..#...#..', '#.#.#.#.#', '..#.#....']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 700 × 700 snake corridor of ~245 000 cells (recursive DFS overflows the stack)', 'Hiệu năng: hành lang hình rắn 700 × 700 khoảng 245 000 ô (DFS đệ quy tràn ngăn xếp)'],
    than: 'var N = 700, rows = []; for (var r = 0; r < N; r++) { if (r % 2 === 0) rows.push(".".repeat(N)); else { var gap = (r % 4 === 1) ? N - 1 : 0; var s = ""; for (var c = 0; c < N; c++) s += c === gap ? "." : "#"; rows.push(s); } } var small = []; for (var i = 0; i < 60; i++) { var t = ""; for (var j = 0; j < 60; j++) t += R(3) ? "." : "#"; small.push(t); } return [largestRoom(rows), largestRoom(small)];',
  }],
  saiMau: [
    { ten: ['Recursive DFS (stack overflow on the big corridor)', 'DFS đệ quy (tràn ngăn xếp ở hành lang lớn)'], chiHieuNang: true, ma: 'function largestRoom(plan) {\n  var R = plan.length, C = R ? plan[0].length : 0, seen = new Set(), best = 0;\n  function dfs(r, c) {\n    if (r < 0 || c < 0 || r >= R || c >= C || plan[r][c] !== "." || seen.has(r * C + c)) return 0;\n    seen.add(r * C + c);\n    return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);\n  }\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) best = Math.max(best, dfs(r, c));\n  return best;\n}\n' },
    { ten: ['8 directions (diagonals merge rooms)', '8 hướng (đường chéo gộp phòng)'], ma: 'function largestRoom(plan) {\n  var R = plan.length, C = R ? plan[0].length : 0, seen = new Uint8Array(R * C), best = 0;\n  for (var i = 0; i < R; i++) for (var j = 0; j < C; j++) {\n    if (plan[i][j] !== "." || seen[i * C + j]) continue;\n    var st = [[i, j]], a = 0; seen[i * C + j] = 1;\n    while (st.length) { var p = st.pop(); a++;\n      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var r = p[0] + dr, c = p[1] + dc;\n        if (r >= 0 && c >= 0 && r < R && c < C && plan[r][c] === "." && !seen[r * C + c]) { seen[r * C + c] = 1; st.push([r, c]); } } }\n    best = Math.max(best, a);\n  }\n  return best;\n}\n' },
  ],
});

/* ── 3. BFS trên tuyến: ít chuyến xe đưa đón nhất ── */
function fewestShuttles(routes, from, to) {
  if (from === to) return 0;
  var byStop = new Map(); // stop -> indexes of routes that stop there
  for (var i = 0; i < routes.length; i++) for (var j = 0; j < routes[i].length; j++) {
    var s = routes[i][j];
    if (!byStop.has(s)) byStop.set(s, []);
    byStop.get(s).push(i);
  }
  var usedRoute = new Uint8Array(routes.length), seenStop = new Set([from]);
  var queue = (byStop.get(from) || []).slice(), head = 0, level = 1;
  for (var q = 0; q < queue.length; q++) usedRoute[queue[q]] = 1;
  while (head < queue.length) {
    var end = queue.length; // one BFS layer = all routes reachable with `level` rides
    for (; head < end; head++) {
      var stops = routes[queue[head]];
      for (var k = 0; k < stops.length; k++) {
        var st = stops[k];
        if (st === to) return level;
        if (seenStop.has(st)) continue;
        seenStop.add(st);
        var rs = byStop.get(st);
        for (var t = 0; t < rs.length; t++) if (!usedRoute[rs[t]]) { usedRoute[rs[t]] = 1; queue.push(rs[t]); } // each route expanded ONCE
      }
    }
    level++;
  }
  return -1;
}
const E3 = bai({
  ten: 'Campus shuttles: the fewest rides between two stops', kho: 'HARD', phut: 30, ham: 'fewestShuttles', kieu: '(int[][] routes, int source, int target) -> int',
  en: `<p>FPT's shuttle buses run fixed loops: <code>routes[i]</code> is the list of stops (numbers) bus line <code>i</code> visits, and a bus goes back and forth along its line forever, so you can ride it between any two of its stops. You can change lines at any stop that both lines serve.</p>
<p>Write <code>fewestShuttles(routes, from, to)</code>: the minimum number of <b>buses you have to board</b> to travel from stop <code>from</code> to stop <code>to</code>. Return 0 when <code>from === to</code> and −1 when it is impossible. Walking is not allowed.</p>`,
  vi: `<p>Xe đưa đón của FPT chạy các tuyến cố định: <code>routes[i]</code> là danh sách trạm (số) mà tuyến <code>i</code> đi qua, và xe chạy đi chạy lại mãi trên tuyến, nên bạn đi được giữa hai trạm bất kỳ của tuyến đó. Bạn đổi tuyến được ở trạm mà cả hai tuyến cùng dừng.</p>
<p>Viết <code>fewestShuttles(routes, from, to)</code>: số <b>chuyến xe ít nhất phải lên</b> để đi từ trạm <code>from</code> tới trạm <code>to</code>. Trả 0 khi <code>from === to</code> và −1 khi không thể. Không được đi bộ.</p>`,
  dauVao: ['routes — array of arrays of stop numbers (no duplicate stop inside one route); from, to — stop numbers.', 'routes — mảng các mảng số trạm (trong một tuyến không lặp trạm); from, to — số trạm.'],
  dauRa: ['The number of buses, 0, or −1.', 'Số chuyến xe, 0, hoặc −1.'],
  rangBuoc: [['1 ≤ routes.length ≤ 500; total number of stop entries ≤ 600 000; stop numbers up to 10⁹.', '1 ≤ routes.length ≤ 500; tổng số mục trạm ≤ 600 000; số trạm tới 10⁹.'], ['Target: O(total stop entries).', 'Mục tiêu: O(tổng số mục trạm).']],
  goiY: [
    ['The answer counts <i>buses</i>, not stops. Think of each route as a node: two routes are adjacent when they share a stop. Then it is a shortest path in an unweighted graph ⇒ BFS.', 'Đáp án đếm <i>chuyến xe</i>, không đếm trạm. Coi mỗi tuyến là một nút: hai tuyến kề nhau khi có chung một trạm. Khi đó là đường ngắn nhất trên đồ thị không trọng số ⇒ BFS.'],
    ['Do not build route–route edges pairwise. Keep <code>stop → routes</code> in a Map; BFS over routes layer by layer, and when you expand a route walk its stops, enqueuing the not-yet-used routes of each new stop. Mark both routes and stops so each is expanded once.', 'Đừng dựng cạnh tuyến–tuyến theo từng cặp. Giữ Map <code>trạm → các tuyến</code>; BFS trên tuyến theo từng tầng, mở rộng một tuyến thì đi qua các trạm của nó, đẩy các tuyến chưa dùng của mỗi trạm mới. Đánh dấu cả tuyến lẫn trạm để mỗi thứ chỉ mở rộng một lần.'],
  ],
  loi: [
    ['BFS over stops where every stop re-reads all stops of all its routes: the same long route is scanned once per stop ⇒ O(Σ len²), too slow for 1 500-stop lines.', 'BFS trên trạm mà mỗi trạm đọc lại mọi trạm của mọi tuyến của nó: cùng một tuyến dài bị quét một lần cho mỗi trạm ⇒ O(Σ độ dài²), quá chậm với tuyến 1 500 trạm.'],
    ['Counting stops (or edges between stops) instead of boardings: riding three stops on the same bus is still ONE bus.', 'Đếm trạm (hoặc cạnh giữa trạm) thay vì số lần lên xe: đi ba trạm trên cùng một xe vẫn là MỘT chuyến.'],
    ['Forgetting <code>from === to</code> ⇒ 0, or crashing when <code>from</code> is not served by any route (should return −1).', 'Quên <code>from === to</code> ⇒ 0, hoặc lỗi khi <code>from</code> không có tuyến nào dừng (phải trả −1).'],
  ],
  gt: ['Modelling matters more than the search: the cost is "number of boardings", so the nodes of the BFS are routes. Layer 1 is every route through <code>from</code>; a route in layer d is reached with d rides. Because each route is enqueued once (<code>usedRoute</code>) and each stop is expanded once (<code>seenStop</code>), every stop entry is touched a constant number of times ⇒ O(total stop entries) time and memory. Building explicit route–route edges would cost O(routes² · length) just to compare lines.', 'Mô hình hoá quan trọng hơn thuật toán tìm: chi phí là "số lần lên xe", nên nút của BFS là tuyến. Tầng 1 là mọi tuyến qua <code>from</code>; tuyến ở tầng d tới được bằng d chuyến. Vì mỗi tuyến vào hàng đợi một lần (<code>usedRoute</code>) và mỗi trạm mở rộng một lần (<code>seenStop</code>), mỗi mục trạm chỉ bị chạm hằng số lần ⇒ O(tổng số mục trạm) thời gian và bộ nhớ. Dựng cạnh tuyến–tuyến tường minh sẽ tốn O(tuyến² · độ dài) chỉ để so các tuyến.'],
  kn: ['BFS', 'graph modelling', 'shortest path on an implicit graph'],
  tns: [tn('implicit graph', 'đồ thị ngầm', 'đồ thị không cho sẵn cạnh, phải tự suy ra.'), tn('boarding', 'lần lên xe'), tn('layer-by-layer BFS', 'BFS theo từng tầng')],
  dau: `/**
 * routes: number[][] — stops of each bus line; from, to: stop numbers
 * returns the minimum number of buses to board, 0 if from === to, -1 if impossible
 */
function fewestShuttles(routes, from, to) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — BFS whose nodes are ROUTES; stop -> routes map; each route and each stop expanded once.\n' + nguon(fewestShuttles),
  cases: [
    { args: [[[1, 2, 7], [3, 6, 7]], 1, 6], moTa: ['Ride line 0 to stop 7, change to line 1 ⇒ 2', 'Đi tuyến 0 tới trạm 7, đổi sang tuyến 1 ⇒ 2'] },
    { args: [[[1, 2, 3, 4, 5]], 1, 5], moTa: ['Same bus all the way ⇒ 1', 'Một xe đi suốt ⇒ 1'] },
    { args: [[[1, 2], [3, 4]], 1, 4], moTa: ['No shared stop ⇒ −1', 'Không có trạm chung ⇒ −1'] },
    { args: [[[1, 2]], 9, 9], an: true, moTa: ['from === to ⇒ 0', 'from === to ⇒ 0'] },
    { args: [[[1, 2]], 9, 2], an: true, moTa: ['Start stop served by no line ⇒ −1', 'Trạm xuất phát không có tuyến nào ⇒ −1'] },
    { args: [[[7, 12], [4, 5, 15], [6], [15, 19], [9, 12, 13]], 15, 12], an: true },
    { args: [[[1, 10], [10, 20], [20, 30], [30, 40], [1, 40]], 1, 30], an: true, moTa: ['A shortcut line beats the long chain ⇒ 2', 'Tuyến tắt thắng chuỗi dài ⇒ 2'] },
    { args: [[[1, 2, 3], [3, 4, 5], [5, 6, 1]], 2, 6], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 lines × 1 500 stops chained end to end (re-scanning a line per stop times out)', 'Hiệu năng: 200 tuyến × 1 500 trạm nối nối tiếp (quét lại cả tuyến cho mỗi trạm hết giờ)'],
    than: 'var routes = []; for (var i = 0; i < 200; i++) { var r = [i, i + 1]; for (var j = 0; j < 1498; j++) r.push(1000 + i * 100000 + j * 37 + R(30)); routes.push(r); } return [fewestShuttles(routes, 0, 200), fewestShuttles(routes, 0, 999999999)];',
  }],
  saiMau: [
    { ten: ['BFS over stops, re-reading whole lines for every stop', 'BFS trên trạm, đọc lại cả tuyến cho mỗi trạm'], chiHieuNang: true, ma: 'function fewestShuttles(routes, from, to) {\n  if (from === to) return 0;\n  var by = new Map();\n  routes.forEach(function (r, i) { r.forEach(function (s) { if (!by.has(s)) by.set(s, []); by.get(s).push(i); }); });\n  var dist = new Map([[from, 0]]), q = [from], h = 0;\n  while (h < q.length) {\n    var s = q[h++];\n    for (var ri of by.get(s) || []) for (var t of routes[ri]) {\n      if (dist.has(t)) continue;\n      dist.set(t, dist.get(s) + 1);\n      if (t === to) return dist.get(t);\n      q.push(t);\n    }\n  }\n  return -1;\n}\n' },
  ],
});

/* ── 4 (đợt 2). Đếm vùng liên thông trên lưới — loang bằng NGĂN XẾP TỰ QUẢN (không đệ quy) ── */
function countDormBlocks(map) {
  var R = map.length, C = R ? map[0].length : 0, seen = new Uint8Array(R * C), blocks = 0, stack = [];
  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
    if (map[r][c] !== '#' || seen[r * C + c]) continue;
    blocks++;                         // a new, unvisited building cell starts a new block
    seen[r * C + c] = 1; stack.push(r * C + c);
    while (stack.length) {            // flood the whole block; mark when PUSHING so no cell enters twice
      var p = stack.pop(), pr = (p / C) | 0, pc = p - pr * C;
      if (pr > 0 && map[pr - 1][pc] === '#' && !seen[p - C]) { seen[p - C] = 1; stack.push(p - C); }
      if (pr + 1 < R && map[pr + 1][pc] === '#' && !seen[p + C]) { seen[p + C] = 1; stack.push(p + C); }
      if (pc > 0 && map[pr][pc - 1] === '#' && !seen[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
      if (pc + 1 < C && map[pr][pc + 1] === '#' && !seen[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
    }
  }
  return blocks;
}
const E4 = bai({
  ten: 'Campus map: how many separate dorm blocks?', kho: 'EASY', phut: 20, ham: 'countDormBlocks',
  kieu: { args: ['string[]'], ra: 'int' },
  en: `<p>A satellite map of the campus is a grid <code>map</code> of strings: <code>'#'</code> is a building cell, <code>'.'</code> is open ground. Building cells that touch <b>up, down, left or right</b> belong to the same block (diagonal contact does not connect).</p>
<p>Write <code>countDormBlocks(map)</code> returning the number of separate blocks.</p>
<p>Equivalent LeetCode pattern: <i>Number of Islands</i>. The large check is a 1 000 × 1 000 map that is one single block: a recursive DFS goes one million calls deep and crashes with <code>RangeError</code> — use an explicit stack or a queue.</p>`,
  vi: `<p>Ảnh vệ tinh khuôn viên là lưới chuỗi <code>map</code>: <code>'#'</code> là ô nhà, <code>'.'</code> là đất trống. Các ô nhà chạm nhau theo <b>trên, dưới, trái, phải</b> thuộc cùng một khối (chạm chéo không tính).</p>
<p>Viết <code>countDormBlocks(map)</code> trả về số khối tách rời.</p>
<p>Tương đương dạng LeetCode: <i>Number of Islands</i>. Kiểm lớn là bản đồ 1 000 × 1 000 chỉ gồm một khối: DFS đệ quy lồng sâu một triệu lời gọi và sập với <code>RangeError</code> — hãy dùng ngăn xếp tự quản hoặc hàng đợi.</p>`,
  dauVao: ['map — array of R strings of length C over "#" and ".".', 'map — mảng R chuỗi dài C gồm "#" và ".".'],
  dauRa: ['number — count of blocks.', 'number — số khối.'],
  rangBuoc: [['0 ≤ R, C ≤ 1 000.', '0 ≤ R, C ≤ 1 000.'], ['Target O(R · C).', 'Mục tiêu O(R · C).']],
  goiY: [
    ['Scan every cell. An unvisited <code>#</code> starts a new block: count it and flood-fill the whole block so its other cells are never counted again.', 'Quét mọi ô. Một ô <code>#</code> chưa thăm mở một khối mới: đếm nó và loang hết cả khối để các ô khác của khối không bị đếm lại.'],
    ['Flood with an explicit stack of cell indices <code>r · C + c</code>; mark a cell as seen when you PUSH it, not when you pop it.', 'Loang bằng ngăn xếp tự quản chứa chỉ số ô <code>r · C + c</code>; đánh dấu đã thấy khi ĐẨY vào, không phải khi lấy ra.'],
  ],
  loi: [
    ['Recursive DFS: correct on small maps, <code>RangeError: Maximum call stack size exceeded</code> on the 1 000 × 1 000 block.', 'DFS đệ quy: đúng với bản đồ nhỏ, <code>RangeError: Maximum call stack size exceeded</code> với khối 1 000 × 1 000.'],
    ['Connecting diagonal neighbours: two blocks touching at a corner are merged.', 'Nối cả hàng xóm chéo: hai khối chạm góc bị gộp thành một.'],
    ['Marking cells only when popped: the same cell is pushed many times (up to 4×), wasting time and memory.', 'Chỉ đánh dấu khi lấy ra: cùng một ô bị đẩy nhiều lần (tới 4 lần), phí thời gian và bộ nhớ.'],
  ],
  gt: ['Each flood fill visits exactly the connected component of its starting cell (4-neighbourhood), and the outer scan starts a fill only at cells not yet seen, so each component is counted once. Every cell is pushed and popped at most once and looks at 4 neighbours: O(R · C) time; the seen array and the stack are O(R · C) memory, and no recursion means no call-stack limit.', 'Mỗi lần loang thăm đúng thành phần liên thông của ô xuất phát (4 hướng), và vòng quét ngoài chỉ bắt đầu loang ở ô chưa thấy, nên mỗi thành phần được đếm một lần. Mỗi ô được đẩy và lấy ra tối đa một lần, xét 4 hàng xóm: O(R · C) thời gian; mảng đánh dấu và ngăn xếp O(R · C) bộ nhớ, và không đệ quy nên không vướng giới hạn ngăn xếp lời gọi.'],
  kn: ['flood fill', 'connected components', 'explicit stack'],
  tns: [tn('connected component', 'thành phần liên thông'), tn('flood fill', 'loang'), tn('4-neighbourhood', 'lân cận 4 hướng'), tn('call stack overflow', 'tràn ngăn xếp lời gọi')],
  dau: `/**
 * map: string[] of '#' (building) and '.' (open)
 * returns the number of 4-connected building blocks
 */
function countDormBlocks(map) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — scan cells; each unseen "#" starts a flood fill with an explicit stack.\n' + nguon(countDormBlocks),
  cases: [
    { args: [['##..#', '#...#', '..#..', '....#']], moTa: ['4 blocks', '4 khối'] },
    { args: [['#.', '.#']], moTa: ['Diagonal contact ⇒ 2 blocks', 'Chạm chéo ⇒ 2 khối'] },
    { args: [['...']], moTa: ['No buildings ⇒ 0', 'Không có nhà ⇒ 0'] },
    { args: [[]], an: true },
    { args: [['#']], an: true },
    { args: [['###', '#.#', '###']], an: true, moTa: ['A ring is one block', 'Một vòng là một khối'] },
    { args: [['#.#.#', '.#.#.', '#.#.#']], an: true, moTa: ['Checkerboard ⇒ 8', 'Bàn cờ ⇒ 8'] },
    { args: [['#...#', '#.#.#', '#.#.#', '###.#']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 1 000 × 1 000 single block + a random map (recursive DFS ⇒ RangeError)', 'Hiệu năng: một khối 1 000 × 1 000 + một bản đồ ngẫu nhiên (DFS đệ quy ⇒ RangeError)'],
    than: 'var row = "", a = [], b = []; for (var c = 0; c < 1000; c++) row += "#"; for (var r = 0; r < 1000; r++) { a.push(row); var s = ""; for (var c2 = 0; c2 < 1000; c2++) s += R(5) < 2 ? "#" : "."; b.push(s); } return [countDormBlocks(a), countDormBlocks(b)];',
  }],
  saiMau: [
    { ten: ['Recursive DFS', 'DFS đệ quy'], chiHieuNang: true, ma: 'function countDormBlocks(map) {\n  var R = map.length, C = R ? map[0].length : 0, seen = {}, n = 0;\n  function dfs(r, c) { if (r < 0 || c < 0 || r >= R || c >= C || map[r][c] !== "#" || seen[r * C + c]) return; seen[r * C + c] = 1; dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1); }\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (map[r][c] === "#" && !seen[r * C + c]) { n++; dfs(r, c); }\n  return n;\n}\n' },
    { ten: ['Diagonal neighbours connect', 'Hàng xóm chéo cũng nối'], ma: 'function countDormBlocks(map) {\n  var R = map.length, C = R ? map[0].length : 0, seen = new Uint8Array(R * C), n = 0;\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {\n    if (map[r][c] !== "#" || seen[r * C + c]) continue; n++; var st = [[r, c]]; seen[r * C + c] = 1;\n    while (st.length) { var p = st.pop(); for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var y = p[0] + dr, x = p[1] + dc; if (y >= 0 && x >= 0 && y < R && x < C && map[y][x] === "#" && !seen[y * C + x]) { seen[y * C + x] = 1; st.push([y, x]); } } }\n  }\n  return n;\n}\n' },
  ],
});

/* ── 5 (đợt 2). BFS nhiều nguồn — virus lan trong phòng máy ── */
function infectionMinutes(grid) {
  var R = grid.length, C = R ? grid[0].length : 0, healthy = 0;
  var dist = new Int32Array(R * C).fill(-1), q = new Int32Array(R * C), head = 0, tail = 0;
  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
    var ch = grid[r][c];
    if (ch === '2') { dist[r * C + c] = 0; q[tail++] = r * C + c; } // ALL infected PCs start in the queue at minute 0
    else if (ch === '1') healthy++;
  }
  var minutes = 0;
  while (head < tail) {
    var p = q[head++], pr = (p / C) | 0, pc = p - pr * C, d = dist[p];
    var nb = [pr > 0 ? p - C : -1, pr + 1 < R ? p + C : -1, pc > 0 ? p - 1 : -1, pc + 1 < C ? p + 1 : -1];
    for (var i = 0; i < 4; i++) {
      var x = nb[i];
      if (x < 0 || dist[x] !== -1) continue;
      var xr = (x / C) | 0;
      if (grid[xr][x - xr * C] !== '1') continue; // only healthy PCs get infected; empty desks block the spread
      dist[x] = d + 1; minutes = d + 1; healthy--;
      q[tail++] = x;
    }
  }
  return healthy > 0 ? -1 : minutes;
}
const E5 = bai({
  ten: 'Computer lab outbreak: minutes until every PC is infected', kho: 'MEDIUM', phut: 25, ham: 'infectionMinutes',
  kieu: { args: ['string[]'], ra: 'int' },
  en: `<p>A worm spreads through a computer lab laid out as a grid <code>grid</code>: <code>'2'</code> is an infected PC, <code>'1'</code> a healthy PC, <code>'0'</code> an empty desk. Every minute, each infected PC infects the healthy PCs directly up, down, left and right of it (cables do not cross empty desks).</p>
<p>Write <code>infectionMinutes(grid)</code> returning the number of minutes until no healthy PC is left, <code>0</code> if there is none at the start, or <code>-1</code> if some PC can never be reached.</p>
<p>Equivalent LeetCode pattern: <i>Rotting Oranges</i> — multi-source BFS: put <b>every</b> infected PC in the queue at minute 0. Large check: 1 000 × 1 000 lab with one infected corner — re-scanning the whole grid every minute does 2·10⁹ steps.</p>`,
  vi: `<p>Một con sâu máy tính lan trong phòng máy bố trí dạng lưới <code>grid</code>: <code>'2'</code> là máy đã nhiễm, <code>'1'</code> máy lành, <code>'0'</code> bàn trống. Mỗi phút, mỗi máy nhiễm lây sang các máy lành ngay trên, dưới, trái, phải nó (dây mạng không đi qua bàn trống).</p>
<p>Viết <code>infectionMinutes(grid)</code> trả về số phút tới khi không còn máy lành, <code>0</code> nếu ngay từ đầu không có máy lành, hoặc <code>-1</code> nếu có máy không bao giờ bị lây.</p>
<p>Tương đương dạng LeetCode: <i>Rotting Oranges</i> — BFS nhiều nguồn: đưa <b>mọi</b> máy nhiễm vào hàng đợi ở phút 0. Kiểm lớn: phòng 1 000 × 1 000 với một góc nhiễm — quét lại cả lưới mỗi phút tốn 2·10⁹ bước.</p>`,
  dauVao: ['grid — array of strings over "0", "1", "2".', 'grid — mảng chuỗi gồm "0", "1", "2".'],
  dauRa: ['number — minutes, 0, or -1.', 'number — số phút, 0, hoặc -1.'],
  rangBuoc: [['0 ≤ R, C ≤ 1 000.', '0 ≤ R, C ≤ 1 000.'], ['Target O(R · C).', 'Mục tiêu O(R · C).']],
  goiY: [
    ['Enqueue all <code>\'2\'</code> cells with distance 0 and count the healthy ones. BFS: each newly infected neighbour gets distance + 1.', 'Đưa mọi ô <code>\'2\'</code> vào hàng với khoảng cách 0 và đếm số máy lành. BFS: mỗi hàng xóm vừa nhiễm nhận khoảng cách + 1.'],
    ['The answer is the largest distance assigned — unless some healthy PC was never reached (then −1).', 'Đáp án là khoảng cách lớn nhất được gán — trừ khi còn máy lành chưa bao giờ được chạm tới (khi đó −1).'],
  ],
  loi: [
    ['Running a separate BFS from each infected PC and combining: correct but O(sources · R · C).', 'Chạy BFS riêng từ từng máy nhiễm rồi kết hợp: đúng nhưng O(số nguồn · R · C).'],
    ['Simulating minute by minute over the whole grid: O(minutes · R · C).', 'Mô phỏng từng phút trên cả lưới: O(số phút · R · C).'],
    ['Forgetting the −1 case: a healthy PC walled in by empty desks is silently ignored.', 'Quên trường hợp −1: máy lành bị bàn trống vây quanh bị bỏ qua câm lặng.'],
  ],
  gt: ['Multi-source BFS is BFS from a virtual super-source connected to every infected PC: it assigns each reachable healthy PC its distance to the NEAREST infected PC, which is exactly the minute it gets infected. The last infection time is the maximum distance. Each cell enters the queue at most once: O(R · C) time and memory (typed arrays keep the million-cell grid compact).', 'BFS nhiều nguồn chính là BFS từ một siêu nguồn ảo nối tới mọi máy nhiễm: nó gán cho mỗi máy lành tới được khoảng cách tới máy nhiễm GẦN NHẤT, đúng là phút nó bị lây. Thời điểm lây cuối cùng là khoảng cách lớn nhất. Mỗi ô vào hàng đợi tối đa một lần: O(R · C) thời gian và bộ nhớ (typed array giữ lưới một triệu ô gọn gàng).'],
  kn: ['multi-source BFS', 'grid BFS', 'shortest distance'],
  tns: [tn('multi-source BFS', 'BFS nhiều nguồn'), tn('super source', 'siêu nguồn'), tn('distance layer', 'lớp khoảng cách'), tn('unreachable', 'không tới được')],
  dau: `/**
 * grid: string[] of '0' (empty), '1' (healthy), '2' (infected)
 * returns minutes until no healthy PC remains, 0 if none at start, -1 if impossible
 */
function infectionMinutes(grid) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — multi-source BFS from every infected PC at once.\n' + nguon(infectionMinutes),
  cases: [
    { args: [['211', '110', '011']], moTa: ['4 minutes', '4 phút'] },
    { args: [['211', '011', '101']], moTa: ['Bottom-left PC isolated ⇒ -1', 'Máy góc dưới trái bị cô lập ⇒ -1'] },
    { args: [['02']], moTa: ['No healthy PC ⇒ 0', 'Không có máy lành ⇒ 0'] },
    { args: [[]], an: true },
    { args: [['1']], an: true, moTa: ['Healthy but no source ⇒ -1', 'Máy lành mà không có nguồn ⇒ -1'] },
    { args: [['2111112']], an: true, moTa: ['Two sources meet in the middle ⇒ 3', 'Hai nguồn gặp nhau ở giữa ⇒ 3'] },
    { args: [['21111', '00001', '11111', '10000', '11112']], an: true },
    { args: [['2', '1', '1', '1']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 1 000 × 1 000 lab infected from one corner (minute-by-minute full scans ⇒ ~2·10⁹ steps)', 'Hiệu năng: phòng 1 000 × 1 000 lây từ một góc (quét cả lưới từng phút ⇒ ~2·10⁹ bước)'],
    than: 'var g = [], row = ""; for (var c = 0; c < 1000; c++) row += "1"; for (var r = 0; r < 1000; r++) g.push(row); g[0] = "2" + row.slice(1); var h = []; for (var r2 = 0; r2 < 1000; r2++) { var s = ""; for (var c2 = 0; c2 < 1000; c2++) s += R(10) === 0 ? "0" : (R(2000) === 0 ? "2" : "1"); h.push(s); } return [infectionMinutes(g), infectionMinutes(h)];',
  }],
  saiMau: [
    { ten: ['Minute-by-minute simulation over the whole grid', 'Mô phỏng từng phút trên cả lưới'], chiHieuNang: true, ma: 'function infectionMinutes(grid) {\n  var g = grid.map(function (s) { return s.split(""); }), R = g.length, C = R ? g[0].length : 0, t = 0;\n  for (;;) {\n    var nx = [];\n    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (g[r][c] === "1" && ((r > 0 && g[r - 1][c] === "2") || (r + 1 < R && g[r + 1][c] === "2") || (c > 0 && g[r][c - 1] === "2") || (c + 1 < C && g[r][c + 1] === "2"))) nx.push([r, c]);\n    if (!nx.length) break;\n    for (var p of nx) g[p[0]][p[1]] = "2"; t++;\n  }\n  for (var r2 = 0; r2 < R; r2++) if (g[r2].indexOf("1") >= 0) return -1;\n  return t;\n}\n' },
    { ten: ['Never returns -1', 'Không bao giờ trả -1'], ma: 'function infectionMinutes(grid) {\n  var R = grid.length, C = R ? grid[0].length : 0, d = {}, q = [], h = 0, m = 0;\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (grid[r][c] === "2") { d[r + "," + c] = 0; q.push([r, c]); }\n  while (h < q.length) { var p = q[h++]; for (var s of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { var y = p[0] + s[0], x = p[1] + s[1]; if (y < 0 || x < 0 || y >= R || x >= C || grid[y][x] !== "1" || (y + "," + x) in d) continue; d[y + "," + x] = d[p[0] + "," + p[1]] + 1; m = Math.max(m, d[y + "," + x]); q.push([y, x]); } }\n  return m;\n}\n' },
  ],
});

/* ── 6 (đợt 2). BFS trên trạng thái mở rộng (ô, số tường còn được phá) ── */
function robotBreakWalls(grid, k) {
  var R = grid.length, C = grid[0].length;
  if (R === 1 && C === 1) return 0;
  if (k >= R + C - 3) return R + C - 2; // enough breaks to walk the straight Manhattan route through anything
  // best[cell] = the MOST breaks left with which we have reached this cell so far; arriving with fewer (or equal) is never useful
  var best = new Int16Array(R * C).fill(-1);
  var q = [[0, 0, k]], head = 0, steps = 0;
  best[0] = k;
  while (head < q.length) {
    var levelEnd = q.length;
    steps++;
    for (; head < levelEnd; head++) {
      var cur = q[head], r = cur[0], c = cur[1], left = cur[2];
      var moves = [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]];
      for (var i = 0; i < 4; i++) {
        var nr = moves[i][0], nc = moves[i][1];
        if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
        var nl = left - (grid[nr][nc] === '1' ? 1 : 0);
        if (nl < 0 || nl <= best[nr * C + nc]) continue; // out of breaks, or already reached with at least as many left
        if (nr === R - 1 && nc === C - 1) return steps;
        best[nr * C + nc] = nl;
        q.push([nr, nc, nl]);
      }
    }
  }
  return -1;
}
const E6 = bai({
  ten: 'Delivery robot: the shortest route if it may break through k walls', kho: 'HARD', phut: 40, ham: 'robotBreakWalls',
  kieu: { args: ['string[]', 'int'], ra: 'int' },
  en: `<p>A delivery robot in a renovated building moves on a grid <code>grid</code>: <code>'0'</code> is free floor, <code>'1'</code> a temporary partition wall. It starts at the top-left cell and must reach the bottom-right cell (both free), moving up/down/left/right one cell per step. It may knock down <b>at most</b> <code>k</code> partitions in total (entering a wall cell knocks it down).</p>
<p>Write <code>robotBreakWalls(grid, k)</code> returning the minimum number of steps, or <code>-1</code> if impossible.</p>
<p>Equivalent LeetCode pattern: <i>Shortest Path in a Grid with Obstacles Elimination</i>. A plain "visited cell" array is wrong: reaching a cell with more breaks left can matter. BFS over states <b>(cell, breaks left)</b>, keeping for each cell the most breaks left seen so far.</p>`,
  vi: `<p>Một robot giao hàng trong toà nhà đang sửa di chuyển trên lưới <code>grid</code>: <code>'0'</code> là sàn trống, <code>'1'</code> là vách ngăn tạm. Nó bắt đầu ở ô trái trên và phải tới ô phải dưới (cả hai đều trống), mỗi bước đi lên/xuống/trái/phải một ô. Nó được phá <b>tối đa</b> <code>k</code> vách trong cả hành trình (đi vào ô vách là phá vách đó).</p>
<p>Viết <code>robotBreakWalls(grid, k)</code> trả về số bước ít nhất, hoặc <code>-1</code> nếu không thể.</p>
<p>Tương đương dạng LeetCode: <i>Shortest Path in a Grid with Obstacles Elimination</i>. Một mảng "ô đã thăm" thường là sai: tới một ô mà còn nhiều lượt phá hơn có thể quan trọng. BFS trên trạng thái <b>(ô, số lượt phá còn lại)</b>, giữ cho mỗi ô số lượt phá còn lại nhiều nhất đã thấy.</p>`,
  dauVao: ['grid — R strings of length C over "0"/"1", grid[0][0] = grid[R-1][C-1] = "0"; k ≥ 0.', 'grid — R chuỗi dài C gồm "0"/"1", grid[0][0] = grid[R-1][C-1] = "0"; k ≥ 0.'],
  dauRa: ['number — minimum steps, or -1.', 'number — số bước ít nhất, hoặc -1.'],
  rangBuoc: [['1 ≤ R, C ≤ 80; 0 ≤ k ≤ R · C.', '1 ≤ R, C ≤ 80; 0 ≤ k ≤ R · C.'], ['Target O(R · C · k).', 'Mục tiêu O(R · C · k).']],
  goiY: [
    ['State = (row, col, breaks left). Moving into a wall costs one break. BFS by levels gives the fewest steps.', 'Trạng thái = (hàng, cột, lượt phá còn lại). Đi vào vách tốn một lượt phá. BFS theo tầng cho số bước ít nhất.'],
    ['Prune: if a cell was already reached with at least as many breaks left, arriving again (with the same or more steps) cannot be better. Store <code>best[cell]</code> = max breaks left seen.', 'Cắt: nếu một ô đã được tới với số lượt phá còn lại ít nhất bằng, tới lại (với số bước bằng hoặc nhiều hơn) không thể tốt hơn. Lưu <code>best[ô]</code> = số lượt phá còn lại lớn nhất đã thấy.'],
    ['Shortcut: with k ≥ R + C − 3 you can walk the straight route and break whatever is on it — the answer is R + C − 2.', 'Lối tắt: với k ≥ R + C − 3 có thể đi thẳng tuyến ngắn nhất và phá mọi thứ trên đó — đáp án là R + C − 2.'],
  ],
  loi: [
    ['A plain visited[r][c]: the first visit may have used up its breaks, and a later visit with breaks left is wrongly rejected.', 'Mảng visited[r][c] thường: lần tới đầu có thể đã tiêu hết lượt phá, và lần tới sau còn lượt phá bị loại sai.'],
    ['Ignoring k (walking through walls freely): returns the Manhattan distance even when the walls are too many.', 'Bỏ qua k (đi xuyên vách tự do): trả khoảng cách Manhattan dù vách quá nhiều.'],
    ['DFS trying every path: exponential, and the first path found is not the shortest.', 'DFS thử mọi đường: hàm mũ, và đường tìm thấy đầu tiên không phải ngắn nhất.'],
  ],
  gt: ['BFS over the state graph (cell, breaks left) explores states in order of steps, so the first time the target is reached is optimal. The pruning is safe: among states at the same cell, one with more breaks left dominates (any continuation of the weaker state is available to the stronger one), and BFS reaches it no later. So each cell is expanded at most k + 1 times: O(R · C · k) time and the queue is bounded likewise; with the Manhattan shortcut, k is effectively at most R + C. Memory O(R · C · k) worst case.', 'BFS trên đồ thị trạng thái (ô, lượt phá còn lại) duyệt trạng thái theo số bước, nên lần đầu chạm đích là tối ưu. Phép cắt an toàn: trong các trạng thái cùng ô, cái còn nhiều lượt phá hơn trội hơn (mọi cách đi tiếp của trạng thái yếu đều có sẵn cho trạng thái mạnh), và BFS tới nó không muộn hơn. Vậy mỗi ô được mở rộng tối đa k + 1 lần: O(R · C · k) thời gian và hàng đợi cũng bị chặn như thế; với lối tắt Manhattan, k thực chất không quá R + C. Bộ nhớ O(R · C · k) trường hợp xấu.'],
  kn: ['BFS on states', 'state augmentation', 'dominance pruning'],
  tns: [tn('state augmentation', 'mở rộng trạng thái'), tn('dominance', 'trội hơn'), tn('implicit graph', 'đồ thị ngầm'), tn('Manhattan distance', 'khoảng cách Manhattan')],
  dau: `/**
 * grid: string[] of '0' (floor) and '1' (wall), k: max walls to break
 * returns the fewest steps from top-left to bottom-right, or -1
 */
function robotBreakWalls(grid, k) {
  // Write your solution here
  return grid.length + grid[0].length - 2;
}
`,
  giai: '// Reference solution — BFS over (cell, breaks left), keeping per cell the most breaks left seen.\n' + nguon(robotBreakWalls),
  cases: [
    { args: [['000', '110', '000', '011', '000'], 1], moTa: ['Break one wall ⇒ 6 steps', 'Phá một vách ⇒ 6 bước'] },
    { args: [['011', '111', '100'], 1], moTa: ['Needs 2 breaks ⇒ -1', 'Cần phá 2 vách ⇒ -1'] },
    { args: [['0'], 0], moTa: ['Already there ⇒ 0', 'Đã ở đích ⇒ 0'] },
    { args: [['0110', '0110', '0000'], 0], an: true, moTa: ['k = 0: walk around', 'k = 0: đi vòng'] },
    { args: [['01', '10'], 0], an: true, moTa: ['Boxed in, k = 0 ⇒ -1', 'Bị vây, k = 0 ⇒ -1'] },
    { args: [['0000000', '1111110', '0000000', '0111111', '0000000'], 1], an: true, moTa: ['A visited-cell array blocks the second visit with a break left', 'Mảng đã-thăm chặn lần tới thứ hai còn lượt phá'] },
    { args: [['0101', '1010', '0101', '1010'], 10], an: true, moTa: ['Plenty of breaks ⇒ Manhattan', 'Thừa lượt phá ⇒ Manhattan'] },
    { args: [['00000', '01110', '01010', '01110', '00000'], 1], an: true },
    { args: [['0111', '1111', '1111', '1110'], 4], an: true },
  ],
  perf: [{
    moTa: ['Performance: 80 × 80 grids with 30–45% walls, k = 10 and 25 (exhaustive DFS ⇒ exponential)', 'Hiệu năng: lưới 80 × 80 với 30–45% vách, k = 10 và 25 (DFS vét cạn ⇒ hàm mũ)'],
    than: 'function g(p) { var a = []; for (var r = 0; r < 80; r++) { var s = ""; for (var c = 0; c < 80; c++) s += R(100) < p ? "1" : "0"; a.push(s); } a[0] = "0" + a[0].slice(1); a[79] = a[79].slice(0, 79) + "0"; return a; } return [robotBreakWalls(g(30), 10), robotBreakWalls(g(45), 25), robotBreakWalls(g(60), 3)];',
  }],
  saiMau: [
    { ten: ['Plain visited[cell] (ignores breaks left)', 'Mảng visited[ô] thường (bỏ qua lượt phá còn lại)'], ma: 'function robotBreakWalls(grid, k) {\n  var R = grid.length, C = grid[0].length, seen = {}, q = [[0, 0, k, 0]], h = 0; seen["0,0"] = 1;\n  while (h < q.length) { var s = q[h++]; if (s[0] === R - 1 && s[1] === C - 1) return s[3]; for (var d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { var y = s[0] + d[0], x = s[1] + d[1]; if (y < 0 || x < 0 || y >= R || x >= C || seen[y + "," + x]) continue; var l = s[2] - (grid[y][x] === "1" ? 1 : 0); if (l < 0) continue; seen[y + "," + x] = 1; q.push([y, x, l, s[3] + 1]); } }\n  return -1;\n}\n' },
    { ten: ['Ignores k', 'Bỏ qua k'], ma: 'function robotBreakWalls(grid, k) {\n  return grid.length + grid[0].length - 2;\n}\n' },
  ],
});

export default mod('dsa-7-2-bfs-dfs', '7.2 BFS & DFS: layers, flood fill, implicit graphs', [E1, E2, E3, E4, E5, E6]);
