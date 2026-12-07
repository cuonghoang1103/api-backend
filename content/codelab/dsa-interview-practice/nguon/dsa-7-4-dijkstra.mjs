/** Coding Interview Prep · 7.4 — Dijkstra và union-find: hỏi "cùng nhóm?" xen kẽ với gộp, nhóm lớn nhất sau mỗi lần gộp (hợp theo cỡ),
 * khoảng cách từ kho (Dijkstra + heap), cây khung nhỏ nhất (Kruskal), Dijkstra trên trạng thái (một chặng miễn phí), đếm số đường ngắn nhất.
 * Đề tự soạn — không trùng LC 743/787/1631/721/684/547/1584 của bài. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/** Heap nhị phân như bài 6.1 — `before(a, b)` = a ra TRƯỚC b. Lời giải Dijkstra ghép nó vào bằng nguon(Heap, …). */
class Heap {
  constructor(before) { this.a = []; this.before = before; }
  size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.before(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]]; i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.before(a[l], a[m])) m = l;
        if (r < a.length && this.before(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  }
}
const GHI_HEAP = {
  en: '<p><b>Note:</b> JavaScript has no built-in priority queue — write a small binary heap (lesson 6.1).</p>',
  vi: '<p><b>Lưu ý:</b> JavaScript không có sẵn hàng đợi ưu tiên — hãy tự viết một heap nhị phân nhỏ (bài 6.1).</p>',
};
const ROADS = { en: 'Roads are two-way: <code>[u, v, w]</code> joins <code>u</code> and <code>v</code> and takes <code>w</code> minutes (w ≥ 1). There may be several roads between the same two places.', vi: 'Đường đi hai chiều: <code>[u, v, w]</code> nối <code>u</code> với <code>v</code> và mất <code>w</code> phút (w ≥ 1). Giữa hai địa điểm có thể có nhiều con đường.' };

/* ── 1. Union-find cơ bản: gộp và hỏi xen kẽ ── */
function clubDesk(n, ops) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array(n).fill(1);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } // path halving
    return x;
  };
  const out = [];
  for (const [type, a, b] of ops) {
    const ra = find(a), rb = find(b);
    if (type === 0) {                    // merge: hang the smaller tree under the bigger one
      if (ra === rb) continue;
      if (size[ra] < size[rb]) { parent[ra] = rb; size[rb] += size[ra]; } else { parent[rb] = ra; size[ra] += size[rb]; }
    } else out.push(ra === rb);          // ask: same root ⇔ same club
  }
  return out;
}
const D1 = bai({
  ten: 'Student clubs desk: merge clubs and answer "same club?" on the fly', kho: 'EASY', phut: 15, ham: 'clubDesk',
  kieu: { args: ['int', 'int[][]'], ra: 'bool[]' },
  en: `<p><code>n</code> students start in their own one-person club. The student-affairs desk processes a log <code>ops</code> in order: <code>[0, a, b]</code> means "the clubs of a and b merge into one"; <code>[1, a, b]</code> is a question "are a and b in the same club right now?".</p>
<p>Write <code>clubDesk(n, ops)</code> returning the answers to the questions, in order. Merges and questions are interleaved, so you cannot wait until the end.</p>`,
  vi: `<p><code>n</code> sinh viên ban đầu mỗi người một câu lạc bộ một người. Phòng công tác sinh viên xử lý nhật ký <code>ops</code> theo thứ tự: <code>[0, a, b]</code> nghĩa là "câu lạc bộ của a và của b gộp làm một"; <code>[1, a, b]</code> là câu hỏi "lúc này a và b có cùng câu lạc bộ không?".</p>
<p>Viết <code>clubDesk(n, ops)</code> trả về câu trả lời cho các câu hỏi, theo thứ tự. Gộp và hỏi xen kẽ nhau, nên bạn không thể đợi tới cuối.</p>`,
  dauVao: ['n — number of students; ops — array of [type, a, b] with type 0 (merge) or 1 (ask).', 'n — số sinh viên; ops — mảng [type, a, b] với type 0 (gộp) hoặc 1 (hỏi).'],
  dauRa: ['boolean[] — one answer per question.', 'boolean[] — một câu trả lời cho mỗi câu hỏi.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ ops.length ≤ 2·10⁵.', '1 ≤ n ≤ 10⁵; 0 ≤ ops.length ≤ 2·10⁵.'], ['Target: ~O(1) amortised per operation (union-find with path compression + union by size). A BFS per question is O(n + m) each.', 'Mục tiêu: ~O(1) khấu hao mỗi thao tác (union-find có nén đường + hợp theo cỡ). BFS cho mỗi câu hỏi là O(n + m) mỗi lần.']],
  goiY: [
    ['Give every club a representative: <code>find(x)</code> follows <code>parent</code> pointers to the root. Same root ⇔ same club.', 'Cho mỗi câu lạc bộ một người đại diện: <code>find(x)</code> đi theo con trỏ <code>parent</code> tới gốc. Cùng gốc ⇔ cùng câu lạc bộ.'],
    ['Merge = point one root at the other. Keep trees flat: hang the smaller tree under the larger, and shortcut pointers inside <code>find</code>.', 'Gộp = cho một gốc trỏ vào gốc kia. Giữ cây thấp: treo cây nhỏ dưới cây lớn, và đi tắt con trỏ ngay trong <code>find</code>.'],
  ],
  loi: [
    ['Merging with <code>parent[a] = b</code> instead of <code>parent[find(a)] = find(b)</code>: a\'s old club-mates are left behind.', 'Gộp bằng <code>parent[a] = b</code> thay vì <code>parent[find(a)] = find(b)</code>: bạn cùng câu lạc bộ cũ của a bị bỏ lại.'],
    ['Comparing <code>parent[a] === parent[b]</code> instead of the roots.', 'So <code>parent[a] === parent[b]</code> thay vì so gốc.'],
    ['Running a BFS/DFS for every question: 10⁵ questions × 10⁵ edges ⇒ times out.', 'Chạy BFS/DFS cho mỗi câu hỏi: 10⁵ câu × 10⁵ cạnh ⇒ hết giờ.'],
    ['A recursive <code>find</code> without union by size can build a 10⁵-deep chain and overflow the stack.', '<code>find</code> đệ quy mà không hợp theo cỡ có thể dựng chuỗi sâu 10⁵ và tràn ngăn xếp.'],
  ],
  gt: ['Union-find keeps each group as a tree identified by its root. With union by size the trees stay O(log n) tall, and path halving flattens them further, giving an amortised cost of O(α(n)) — effectively constant — per merge or question. Total O(n + ops · α(n)) time, O(n) memory. Graph search would answer each question in O(n + m) and cannot be reused between interleaved merges.', 'Union-find giữ mỗi nhóm là một cây, nhận diện bằng gốc. Hợp theo cỡ giữ cây cao O(log n), và nén nửa đường làm cây phẳng hơn nữa, cho chi phí khấu hao O(α(n)) — thực tế là hằng số — mỗi lần gộp hay hỏi. Tổng O(n + ops · α(n)) thời gian, O(n) bộ nhớ. Tìm kiếm trên đồ thị trả lời mỗi câu trong O(n + m) và không dùng lại được giữa các lần gộp xen kẽ.'],
  kn: ['union-find', 'disjoint set union'],
  tns: [tn('union-find / DSU', 'cấu trúc hợp–tìm (tập rời nhau)'), tn('path compression', 'nén đường'), tn('union by size', 'hợp theo cỡ')],
  dau: `/**
 * n: number of students, ops: [type, a, b][] — type 0 merges the clubs of a and b, type 1 asks "same club?"
 * returns the answers to the questions, in order
 */
function clubDesk(n, ops) {
  // Write your solution here
  return ops.filter(o => o[0] === 1).map(o => o[1] === o[2]);
}
`,
  giai: '// Reference solution — union-find with union by size and path halving.\n' + nguon(clubDesk),
  viDu: vd('clubDesk', clubDesk,
    [[5, [[0, 0, 1], [1, 0, 2], [0, 1, 2], [1, 0, 2], [1, 3, 4]]], 'After merging {0,1} and then {0,1}+{2}: 0 and 2 become club-mates; 3 and 4 never merged.', 'Sau khi gộp {0,1} rồi {0,1}+{2}: 0 và 2 thành cùng câu lạc bộ; 3 và 4 chưa từng gộp.'],
    [[3, [[1, 1, 1], [0, 2, 0], [1, 0, 2]]], 'Everyone is in their own club; a merge, then a question.', 'Mỗi người ở câu lạc bộ của mình; một lần gộp rồi một câu hỏi.']),
  cases: [
    { args: [5, [[0, 0, 1], [1, 0, 2], [0, 1, 2], [1, 0, 2], [1, 3, 4]]] },
    { args: [3, [[1, 1, 1], [0, 2, 0], [1, 0, 2]]] },
    { args: [2, []], moTa: ['Empty log', 'Nhật ký rỗng'] },
    { args: [6, [[0, 0, 1], [0, 2, 3], [0, 4, 5], [1, 1, 3], [0, 1, 2], [1, 0, 3], [1, 0, 5]]], an: true, moTa: ['Old club-mates must follow a merge', 'Bạn cùng câu lạc bộ cũ phải đi theo khi gộp'] },
    { args: [4, [[0, 0, 1], [0, 1, 0], [0, 2, 2], [1, 2, 3], [1, 1, 0]]], an: true },
    { args: [5, [[0, 4, 3], [0, 3, 2], [0, 2, 1], [0, 1, 0], [1, 4, 0], [1, 0, 4]]], an: true, moTa: ['A chain of merges', 'Một chuỗi gộp'] },
    { args: [3, [[1, 0, 1], [1, 1, 2], [1, 0, 2]]], an: true },
    { args: [3, [[0, 0, 1], [0, 0, 2], [1, 1, 2]]], an: true, moTa: ['Merge through a non-root member', 'Gộp qua một thành viên không phải gốc'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 students, 200 000 interleaved operations (a search per question times out)', 'Hiệu năng: 100 000 sinh viên, 200 000 thao tác xen kẽ (tìm kiếm cho mỗi câu hỏi thì hết giờ)'],
    than: 'var n = 100000, ops = []; for (var i = 0; i < 200000; i++) ops.push([i % 2, R(n), R(n)]); var r = clubDesk(n, ops); var t = 0, h = 0; for (var k = 0; k < r.length; k++) if (r[k]) { t++; h = (h * 31 + k) % 1000000007; } return { asked: r.length, yes: t, h: h };',
  }],
  saiMau: [
    { ten: ['BFS over merges so far for every question', 'BFS trên các lần gộp tới lúc đó cho mỗi câu hỏi'], chiHieuNang: true, ma: 'function clubDesk(n, ops) {\n  var adj = Array.from({ length: n }, function () { return []; }), out = [];\n  ops.forEach(function (o) {\n    if (o[0] === 0) { adj[o[1]].push(o[2]); adj[o[2]].push(o[1]); return; }\n    var seen = new Set([o[1]]), q = [o[1]], ok = o[1] === o[2];\n    for (var h = 0; h < q.length && !ok; h++) adj[q[h]].forEach(function (w) { if (!seen.has(w)) { seen.add(w); q.push(w); if (w === o[2]) ok = true; } });\n    out.push(ok);\n  });\n  return out;\n}\n' },
    { ten: ['parent[a] = b (old members left behind)', 'parent[a] = b (bỏ lại thành viên cũ)'], ma: 'function clubDesk(n, ops) {\n  var p = []; for (var i = 0; i < n; i++) p.push(i);\n  function f(x) { while (p[x] !== x) x = p[x]; return x; }\n  var out = [];\n  ops.forEach(function (o) { if (o[0] === 0) { if (f(o[1]) !== f(o[2])) p[o[1]] = o[2]; } else out.push(f(o[1]) === f(o[2])); });\n  return out;\n}\n' },
  ],
});

/* ── 2. Dijkstra + heap: khoảng cách từ kho tới mọi điểm ── */
function deliveryTimes(n, roads, hub) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of roads) { adj[u].push([v, w]); adj[v].push([u, w]); }
  const dist = new Array(n).fill(Infinity);
  dist[hub] = 0;
  const pq = new Heap((a, b) => a[0] < b[0]); // [distance, node], smallest distance first
  pq.push([0, hub]);
  while (pq.size()) {
    const [d, u] = pq.pop();
    if (d > dist[u]) continue;                  // stale entry: u was already settled with a shorter distance
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) { dist[v] = d + w; pq.push([dist[v], v]); }
    }
  }
  return dist.map((d) => (d === Infinity ? -1 : d));
}
const D2 = bai({
  ten: 'Delivery hub: the fastest time to every drop-off point', kho: 'MEDIUM', phut: 25, ham: 'deliveryTimes',
  kieu: { args: ['int', 'int[][]', 'int'], ra: 'long[]' },
  en: `<p>A food-delivery start-up near Hòa Lạc has <code>n</code> places <code>0 … n − 1</code> and a hub at <code>hub</code>. ${ROADS.en}</p>
<p>Write <code>deliveryTimes(n, roads, hub)</code> returning an array whose entry <code>i</code> is the fastest travel time from the hub to place <code>i</code>, or <code>-1</code> if it cannot be reached.</p>${GHI_HEAP.en}`,
  vi: `<p>Một start-up giao đồ ăn gần Hòa Lạc có <code>n</code> địa điểm <code>0 … n − 1</code> và kho ở <code>hub</code>. ${ROADS.vi}</p>
<p>Viết <code>deliveryTimes(n, roads, hub)</code> trả về mảng mà phần tử <code>i</code> là thời gian đi nhanh nhất từ kho tới địa điểm <code>i</code>, hoặc <code>-1</code> nếu không tới được.</p>${GHI_HEAP.vi}`,
  dauVao: ['n; roads — array of [u, v, w]; hub — the start place.', 'n; roads — mảng [u, v, w]; hub — địa điểm xuất phát.'],
  dauRa: ['number[] — n shortest times (−1 if unreachable).', 'number[] — n thời gian ngắn nhất (−1 nếu không tới được).'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ roads.length ≤ 2·10⁵; 1 ≤ w ≤ 10⁴.', '1 ≤ n ≤ 10⁵; 0 ≤ roads.length ≤ 2·10⁵; 1 ≤ w ≤ 10⁴.'], ['Target: O((n + m) log n). Dijkstra that scans all nodes for the minimum is O(n²).', 'Mục tiêu: O((n + m) log n). Dijkstra quét mọi đỉnh để tìm nhỏ nhất là O(n²).']],
  goiY: [
    ['BFS counts roads, not minutes. With positive weights, the place with the smallest tentative time that is not yet settled is final — always expand it next.', 'BFS đếm số con đường, không đếm phút. Với trọng số dương, địa điểm chưa chốt có thời gian tạm nhỏ nhất là đã chốt — luôn mở rộng nó trước.'],
    ['Push <code>[dist, node]</code> into a min-heap whenever you improve a distance; when you pop an entry whose distance is larger than <code>dist[node]</code>, skip it (it is stale).', 'Đẩy <code>[dist, node]</code> vào heap nhỏ mỗi khi cải thiện một khoảng cách; khi pop ra mục có khoảng cách lớn hơn <code>dist[node]</code>, bỏ qua (mục cũ).'],
  ],
  loi: [
    ['Using BFS (fewest roads): a 3-road route of 3 minutes beats a 1-road route of 10 minutes.', 'Dùng BFS (ít con đường nhất): tuyến 3 đoạn tốn 3 phút thắng tuyến 1 đoạn tốn 10 phút.'],
    ['Adding only one direction of each road.', 'Chỉ thêm một chiều của mỗi con đường.'],
    ['Linear scan for the closest unsettled node: O(n²) = 10¹⁰ for 10⁵ places ⇒ times out.', 'Quét tuyến tính tìm đỉnh chưa chốt gần nhất: O(n²) = 10¹⁰ với 10⁵ địa điểm ⇒ hết giờ.'],
    ['Leaving <code>Infinity</code> in the output instead of −1.', 'Để <code>Infinity</code> trong kết quả thay vì −1.'],
  ],
  gt: ['With non-negative weights, when the heap yields the unsettled place with the smallest tentative distance, no other path can improve it later (any detour only adds time), so it is final. Each road can lower a distance and push one heap entry, so at most O(m) entries: O((n + m) log n) time with lazy deletion of stale entries, O(n + m) memory. Parallel roads need no special case — the heap simply keeps the better one.', 'Với trọng số không âm, khi heap đưa ra địa điểm chưa chốt có khoảng cách tạm nhỏ nhất, không đường nào khác có thể cải thiện nó sau này (đi vòng chỉ thêm thời gian), nên nó là cuối cùng. Mỗi con đường có thể giảm một khoảng cách và đẩy một mục vào heap, nên có tối đa O(m) mục: O((n + m) log n) thời gian với xoá lười các mục cũ, O(n + m) bộ nhớ. Đường song song không cần xử lý riêng — heap tự giữ con đường tốt hơn.'],
  kn: ['Dijkstra', 'heap', 'shortest path'],
  tns: [tn('Dijkstra', 'thuật toán Dijkstra'), tn('relaxation', 'nới cạnh (cập nhật khoảng cách)'), tn('stale entry', 'mục cũ trong heap')],
  dau: `// JavaScript has no PriorityQueue: write a small heap here.

/**
 * n: number of places, roads: [u, v, w][] (two-way), hub: start
 * returns the shortest time from hub to every place (-1 if unreachable)
 */
function deliveryTimes(n, roads, hub) {
  // Write your solution here
  return new Array(n).fill(-1);
}
`,
  giai: '// Reference solution — Dijkstra with a binary heap and lazy deletion of stale entries.\n' + nguon(Heap, deliveryTimes),
  viDu: vd('deliveryTimes', deliveryTimes,
    [[5, [[0, 1, 10], [0, 2, 1], [2, 3, 1], [3, 1, 1], [1, 4, 5]], 0], '0→1 directly is 10, but 0→2→3→1 is 3; place 4 = 3 + 5 = 8.', '0→1 trực tiếp tốn 10, nhưng 0→2→3→1 chỉ 3; địa điểm 4 = 3 + 5 = 8.'],
    [[3, [[0, 1, 4]], 1], 'Place 2 has no road at all.', 'Địa điểm 2 không có con đường nào.']),
  cases: [
    { args: [5, [[0, 1, 10], [0, 2, 1], [2, 3, 1], [3, 1, 1], [1, 4, 5]], 0] },
    { args: [3, [[0, 1, 4]], 1] },
    { args: [1, [], 0], moTa: ['Only the hub', 'Chỉ có kho'] },
    { args: [3, [[0, 1, 7], [0, 1, 2], [1, 0, 5], [1, 2, 1]], 2], an: true, moTa: ['Parallel roads', 'Đường song song'] },
    { args: [4, [[3, 2, 1], [2, 1, 1], [1, 0, 1]], 0], an: true, moTa: ['Roads listed in the other direction', 'Đường ghi theo chiều ngược'] },
    { args: [6, [[0, 1, 2], [1, 2, 2], [2, 5, 2], [0, 3, 1], [3, 4, 1], [4, 5, 10]], 0], an: true },
    { args: [4, [[0, 1, 10000], [1, 2, 10000], [2, 3, 10000]], 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 places, 200 000 roads (O(n²) Dijkstra times out)', 'Hiệu năng: 100 000 địa điểm, 200 000 con đường (Dijkstra O(n²) thì hết giờ)'],
    than: 'var n = 100000, r = []; for (var i = 1; i < n; i++) r.push([R(i), i, 1 + R(10000)]); for (var j = 0; j < 100001; j++) r.push([R(n), R(n), 1 + R(10000)]); var d = deliveryTimes(n, r, 0); var h = 0, mx = 0; for (var k = 0; k < n; k++) { h = (h * 31 + d[k]) % 1000000007; if (d[k] > mx) mx = d[k]; } return { max: mx, h: h };',
  }],
  saiMau: [
    { ten: ['Dijkstra with a linear scan, O(n²)', 'Dijkstra quét tuyến tính, O(n²)'], chiHieuNang: true, ma: 'function deliveryTimes(n, roads, hub) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  roads.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });\n  var d = new Array(n).fill(Infinity), done = new Uint8Array(n); d[hub] = 0;\n  for (var it = 0; it < n; it++) { var u = -1; for (var i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (d[u] === Infinity) break; done[u] = 1; adj[u].forEach(function (e) { if (d[u] + e[1] < d[e[0]]) d[e[0]] = d[u] + e[1]; }); }\n  return d.map(function (x) { return x === Infinity ? -1 : x; });\n}\n' },
    { ten: ['BFS order (first time reached is final)', 'Thứ tự BFS (tới lần đầu là chốt)'], ma: 'function deliveryTimes(n, roads, hub) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  roads.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });\n  var d = new Array(n).fill(-1), q = [hub]; d[hub] = 0;\n  for (var h = 0; h < q.length; h++) adj[q[h]].forEach(function (e) { if (d[e[0]] < 0) { d[e[0]] = d[q[h]] + e[1]; q.push(e[0]); } });\n  return d;\n}\n' },
  ],
});

/* ── 3. Union-find + cỡ nhóm: nhóm lớn nhất sau mỗi lần kết bạn ── */
function largestGroupAfterEach(n, pairs) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size = new Array(n).fill(1);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let best = n > 0 ? 1 : 0;              // before any pair everyone is a group of one
  const out = [];
  for (const [a, b] of pairs) {
    let ra = find(a), rb = find(b);
    if (ra !== rb) {
      if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
      parent[rb] = ra;                    // smaller under larger
      size[ra] += size[rb];               // the size lives on the ROOT only
      if (size[ra] > best) best = size[ra]; // groups only grow, so the maximum never goes down
    }
    out.push(best);
  }
  return out;
}
const D3 = bai({
  ten: 'Orientation week: the biggest friend group after every new friendship', kho: 'MEDIUM', phut: 20, ham: 'largestGroupAfterEach',
  kieu: { args: ['int', 'int[][]'], ra: 'int[]' },
  en: `<p>During orientation week, <code>n</code> new students (<code>0 … n − 1</code>) gradually make friends; <code>pairs</code> lists the new friendships in order. A <b>friend group</b> is a set of students connected through chains of friendships. The welcome app shows, after each new friendship, the size of the <b>largest</b> group so far.</p>
<p>Write <code>largestGroupAfterEach(n, pairs)</code> returning that size after every pair (a pair may repeat or join students already in one group).</p>`,
  vi: `<p>Trong tuần định hướng, <code>n</code> tân sinh viên (<code>0 … n − 1</code>) dần kết bạn; <code>pairs</code> liệt kê các tình bạn mới theo thứ tự. Một <b>nhóm bạn</b> là tập sinh viên nối với nhau qua chuỗi tình bạn. App chào mừng hiện, sau mỗi tình bạn mới, cỡ của nhóm <b>lớn nhất</b> tới lúc đó.</p>
<p>Viết <code>largestGroupAfterEach(n, pairs)</code> trả về cỡ đó sau mỗi cặp (một cặp có thể lặp lại hoặc nối hai người đã cùng nhóm).</p>`,
  dauVao: ['n — number of students (≥ 1); pairs — array of [a, b].', 'n — số sinh viên (≥ 1); pairs — mảng [a, b].'],
  dauRa: ['number[] — the largest group size after each pair.', 'number[] — cỡ nhóm lớn nhất sau mỗi cặp.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ pairs.length ≤ 2·10⁵.', '1 ≤ n ≤ 10⁵; 0 ≤ pairs.length ≤ 2·10⁵.'], ['Target: ~O(α(n)) per pair. Recomputing components after every pair is O(n + m) each.', 'Mục tiêu: ~O(α(n)) mỗi cặp. Tính lại các thành phần sau mỗi cặp là O(n + m) mỗi lần.']],
  goiY: [
    ['Union-find already merges groups; also keep <code>size[root]</code> and update it when two roots are joined.', 'Union-find vốn đã gộp nhóm; hãy giữ thêm <code>size[gốc]</code> và cập nhật nó khi nối hai gốc.'],
    ['Groups never split, so the answer can only grow: after a successful union, <code>best = max(best, size[newRoot])</code>.', 'Nhóm không bao giờ tách, nên đáp án chỉ có thể tăng: sau một phép hợp thành công, <code>best = max(best, size[gốcMới])</code>.'],
  ],
  loi: [
    ['Adding sizes when the two students are ALREADY in one group (a repeated friendship) — the group does not grow.', 'Cộng cỡ khi hai sinh viên ĐÃ cùng một nhóm (tình bạn lặp lại) — nhóm không lớn thêm.'],
    ['Reading <code>size[a]</code> instead of <code>size[find(a)]</code>: only the root\'s size is up to date.', 'Đọc <code>size[a]</code> thay vì <code>size[find(a)]</code>: chỉ cỡ ở gốc là cập nhật.'],
    ['Re-running a BFS over all students after each pair: O(m · (n + m)) ⇒ times out.', 'Chạy lại BFS trên mọi sinh viên sau mỗi cặp: O(m · (n + m)) ⇒ hết giờ.'],
  ],
  gt: ['Union-find with a size per root merges two groups in near-constant time and knows the size of the merged group immediately. Because merges are the only events, the largest size is monotone, so a running maximum is enough — no need to scan all groups. O(n + m α(n)) time, O(n) memory. (If groups could also split, you would need offline tricks or a different structure.)', 'Union-find có cỡ ở mỗi gốc gộp hai nhóm trong thời gian gần hằng số và biết ngay cỡ của nhóm đã gộp. Vì gộp là sự kiện duy nhất, cỡ lớn nhất chỉ tăng, nên giữ một giá trị max chạy là đủ — không cần quét mọi nhóm. O(n + m α(n)) thời gian, O(n) bộ nhớ. (Nếu nhóm còn có thể tách, bạn cần mẹo xử lý ngoại tuyến hoặc cấu trúc khác.)'],
  kn: ['union-find', 'union by size'],
  tns: [tn('component size', 'cỡ thành phần liên thông'), tn('monotone', 'đơn điệu (chỉ tăng)'), tn('root', 'gốc (người đại diện)')],
  dau: `/**
 * n: number of students, pairs: [a, b][] — friendships in order
 * returns the size of the largest friend group after each pair
 */
function largestGroupAfterEach(n, pairs) {
  // Write your solution here
  return pairs.map(() => 2);
}
`,
  giai: '// Reference solution — union-find with sizes on the roots and a running maximum.\n' + nguon(largestGroupAfterEach),
  viDu: vd('largestGroupAfterEach', largestGroupAfterEach,
    [[6, [[0, 1], [2, 3], [1, 0], [1, 2], [4, 5]]], '{0,1} → 2; {2,3} → 2; repeat → 2; {0,1,2,3} → 4; {4,5} → still 4.', '{0,1} → 2; {2,3} → 2; lặp lại → 2; {0,1,2,3} → 4; {4,5} → vẫn 4.'],
    [[3, [[2, 2]]], 'A student "befriending" themselves changes nothing.', 'Một sinh viên "kết bạn" với chính mình không đổi gì.']),
  cases: [
    { args: [6, [[0, 1], [2, 3], [1, 0], [1, 2], [4, 5]]] },
    { args: [3, [[2, 2]]] },
    { args: [4, []], moTa: ['No friendships', 'Chưa có tình bạn nào'] },
    { args: [1, [[0, 0]]], an: true },
    { args: [5, [[0, 1], [0, 1], [1, 0], [0, 1]]], an: true, moTa: ['The same friendship again and again', 'Cùng một tình bạn lặp đi lặp lại'] },
    { args: [8, [[0, 1], [2, 3], [4, 5], [6, 7], [1, 3], [5, 7], [3, 7]]], an: true },
    { args: [5, [[4, 3], [3, 2], [2, 1], [1, 0]]], an: true },
    { args: [6, [[0, 1], [0, 2], [3, 4], [1, 2], [4, 5], [5, 3]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 students, 200 000 friendships (recomputing groups each time times out)', 'Hiệu năng: 100 000 sinh viên, 200 000 tình bạn (tính lại các nhóm mỗi lần thì hết giờ)'],
    than: 'var n = 100000, p = []; for (var i = 0; i < 200000; i++) p.push([R(n), R(n)]); var r = largestGroupAfterEach(n, p); var h = 0; for (var k = 0; k < r.length; k += 97) h = (h * 31 + r[k]) % 1000000007; return { first: r.slice(0, 3), last: r[r.length - 1], h: h };',
  }],
  saiMau: [
    { ten: ['BFS all groups after every pair', 'BFS mọi nhóm sau mỗi cặp'], chiHieuNang: true, ma: 'function largestGroupAfterEach(n, pairs) {\n  var adj = Array.from({ length: n }, function () { return []; }), out = [];\n  pairs.forEach(function (p) {\n    adj[p[0]].push(p[1]); adj[p[1]].push(p[0]);\n    var seen = new Uint8Array(n), best = 0;\n    for (var s = 0; s < n; s++) { if (seen[s]) continue; seen[s] = 1; var q = [s]; for (var h = 0; h < q.length; h++) adj[q[h]].forEach(function (w) { if (!seen[w]) { seen[w] = 1; q.push(w); } }); if (q.length > best) best = q.length; }\n    out.push(best);\n  });\n  return out;\n}\n' },
    { ten: ['Adds sizes even inside one group', 'Cộng cỡ cả khi đã cùng nhóm'], ma: 'function largestGroupAfterEach(n, pairs) {\n  var p = [], sz = new Array(n).fill(1), best = 1, out = []; for (var i = 0; i < n; i++) p.push(i);\n  function f(x) { while (p[x] !== x) x = p[x]; return x; }\n  pairs.forEach(function (e) { var a = f(e[0]), b = f(e[1]); if (a !== b) p[b] = a; sz[a] += sz[b]; if (sz[a] > best) best = sz[a]; out.push(best); });\n  return out;\n}\n' },
  ],
});

/* ── 4. Kruskal: cây khung nhỏ nhất ── */
function cheapestCabling(n, offers) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const sorted = offers.slice().sort((a, b) => a[2] - b[2]); // cheapest offer first (copy: do not reorder the input)
  let cost = 0, used = 0;
  for (const [a, b, c] of sorted) {
    const ra = find(a), rb = find(b);
    if (ra === rb) continue;          // would close a loop: never needed
    parent[ra] = rb;
    cost += c;
    if (++used === n - 1) break;      // a spanning tree has exactly n − 1 cables
  }
  return used === n - 1 ? cost : -1;
}
const D4 = bai({
  ten: 'New campus: the cheapest set of fibre cables that connects every building', kho: 'MEDIUM', phut: 25, ham: 'cheapestCabling',
  kieu: { args: ['int', 'int[][]'], ra: 'long' },
  en: `<p>The new campus has <code>n</code> buildings <code>0 … n − 1</code>. Contractors sent offers <code>[a, b, cost]</code>: "we can lay a fibre cable between buildings a and b for <code>cost</code> million VND". Pick offers so that every building can reach every other (possibly through others) at the <b>minimum total cost</b>.</p>
<p>Write <code>cheapestCabling(n, offers)</code> returning that minimum, or <code>-1</code> if even accepting every offer leaves some building cut off. One building needs no cable (cost 0). (Same idea as LeetCode "Connecting Cities With Minimum Cost".)</p>`,
  vi: `<p>Cơ sở mới có <code>n</code> toà nhà <code>0 … n − 1</code>. Các nhà thầu gửi báo giá <code>[a, b, cost]</code>: "chúng tôi kéo được một dây quang giữa toà a và b với giá <code>cost</code> triệu đồng". Hãy chọn báo giá sao cho toà nào cũng tới được mọi toà khác (có thể qua toà khác) với <b>tổng chi phí nhỏ nhất</b>.</p>
<p>Viết <code>cheapestCabling(n, offers)</code> trả về giá nhỏ nhất đó, hoặc <code>-1</code> nếu nhận hết mọi báo giá vẫn còn toà bị tách riêng. Một toà nhà thì không cần dây (giá 0). (Cùng ý với "Connecting Cities With Minimum Cost" trên LeetCode.)</p>`,
  dauVao: ['n — number of buildings (≥ 1); offers — array of [a, b, cost].', 'n — số toà nhà (≥ 1); offers — mảng [a, b, cost].'],
  dauRa: ['number — minimum total cost, or −1.', 'number — tổng chi phí nhỏ nhất, hoặc −1.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ offers.length ≤ 2·10⁵; 1 ≤ cost ≤ 10⁴.', '1 ≤ n ≤ 10⁵; 0 ≤ offers.length ≤ 2·10⁵; 1 ≤ cost ≤ 10⁴.'], ['Target: O(m log m) (Kruskal) or O(m log n) (Prim with a heap). Prim with a linear scan is O(n²).', 'Mục tiêu: O(m log m) (Kruskal) hoặc O(m log n) (Prim với heap). Prim quét tuyến tính là O(n²).']],
  goiY: [
    ['Go through the offers from cheapest to most expensive and accept an offer unless its two buildings are already connected.', 'Duyệt báo giá từ rẻ tới đắt và nhận một báo giá trừ khi hai toà của nó đã được nối với nhau.'],
    ['"Already connected?" is exactly the union-find question. Stop after accepting n − 1 cables; if you never reach n − 1, return −1.', '"Đã nối chưa?" chính là câu hỏi của union-find. Dừng khi đã nhận n − 1 dây; nếu không bao giờ đủ n − 1, trả −1.'],
  ],
  loi: [
    ['Letting every building pick its own cheapest cable: the chosen cables may form two separate islands.', 'Cho mỗi toà tự chọn dây rẻ nhất của mình: các dây được chọn có thể tạo thành hai đảo tách rời.'],
    ['Sorting <code>offers</code> in place: the caller\'s array is reordered (sort a copy).', 'Sắp <code>offers</code> tại chỗ: mảng của người gọi bị đổi thứ tự (hãy sắp một bản sao).'],
    ['Returning the sum anyway when fewer than n − 1 cables were accepted.', 'Vẫn trả tổng khi nhận được ít hơn n − 1 dây.'],
    ['<code>offers.sort()</code> without a comparator sorts the arrays as strings.', '<code>offers.sort()</code> không comparator sắp các mảng như chuỗi.'],
  ],
  gt: ['Kruskal\'s greedy choice is safe by the cut property: the cheapest offer crossing any split of the buildings into two sides belongs to some minimum spanning tree, and the cheapest offer joining two different components is such an offer. Union-find rejects offers that would close a loop in ~O(1). Sorting dominates: O(m log m) time, O(n + m) memory. The answer is −1 when the offers graph is disconnected — exactly when fewer than n − 1 offers are accepted.', 'Lựa chọn tham lam của Kruskal an toàn nhờ tính chất lát cắt: báo giá rẻ nhất băng qua bất kỳ cách chia các toà thành hai phía nào cũng thuộc một cây khung nhỏ nhất nào đó, và báo giá rẻ nhất nối hai thành phần khác nhau là một báo giá như vậy. Union-find loại các báo giá tạo vòng trong ~O(1). Việc sắp chiếm phần lớn: O(m log m) thời gian, O(n + m) bộ nhớ. Đáp án là −1 khi đồ thị báo giá không liên thông — đúng khi nhận được ít hơn n − 1 báo giá.'],
  kn: ['minimum spanning tree', 'Kruskal', 'union-find'],
  tns: [tn('minimum spanning tree', 'cây khung nhỏ nhất'), tn('cut property', 'tính chất lát cắt'), tn('Kruskal / Prim', 'thuật toán Kruskal / Prim')],
  dau: `/**
 * n: number of buildings, offers: [a, b, cost][]
 * returns the minimum total cost to connect all buildings, or -1
 */
function cheapestCabling(n, offers) {
  // Write your solution here
  return offers.reduce((s, o) => s + o[2], 0);
}
`,
  giai: '// Reference solution — Kruskal: cheapest offers first, union-find rejects loops.\n' + nguon(cheapestCabling),
  viDu: vd('cheapestCabling', cheapestCabling,
    [[4, [[0, 1, 5], [1, 2, 3], [0, 2, 4], [2, 3, 7], [1, 3, 9]]], 'Take 3 (1–2), 4 (0–2), skip 5 (0–1 already connected), take 7 (2–3) ⇒ 14.', 'Nhận 3 (1–2), 4 (0–2), bỏ 5 (0–1 đã nối), nhận 7 (2–3) ⇒ 14.'],
    [[4, [[0, 1, 1], [2, 3, 1]]], 'Two islands {0,1} and {2,3}: impossible.', 'Hai đảo {0,1} và {2,3}: không thể.']),
  cases: [
    { args: [4, [[0, 1, 5], [1, 2, 3], [0, 2, 4], [2, 3, 7], [1, 3, 9]]] },
    { args: [4, [[0, 1, 1], [2, 3, 1]]] },
    { args: [1, []], moTa: ['One building', 'Một toà nhà'] },
    { args: [2, []], an: true },
    { args: [3, [[0, 1, 4], [0, 1, 2], [1, 2, 6], [1, 2, 6]]], an: true, moTa: ['Duplicate offers between the same buildings', 'Báo giá trùng giữa cùng hai toà'] },
    { args: [5, [[0, 1, 1], [1, 2, 1], [2, 0, 1], [3, 4, 1], [2, 3, 10000]]], an: true },
    { args: [4, [[0, 1, 2], [1, 2, 2], [2, 3, 2], [3, 0, 2], [0, 2, 1]]], an: true },
    { args: [6, [[0, 1, 9], [0, 2, 1], [2, 1, 1], [3, 4, 2], [4, 5, 2], [5, 3, 1], [1, 4, 8], [2, 5, 9]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 buildings, 200 000 offers (O(n²) Prim times out)', 'Hiệu năng: 100 000 toà, 200 000 báo giá (Prim O(n²) thì hết giờ)'],
    than: 'var n = 100000, o = []; for (var i = 1; i < n; i++) o.push([R(i), i, 1 + R(10000)]); for (var j = 0; j < 100001; j++) o.push([R(n), R(n), 1 + R(10000)]); return cheapestCabling(n, o);',
  }],
  saiMau: [
    { ten: ['Prim with a linear scan, O(n²)', 'Prim quét tuyến tính, O(n²)'], chiHieuNang: true, ma: 'function cheapestCabling(n, offers) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  offers.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });\n  var best = new Array(n).fill(Infinity), inT = new Uint8Array(n), cost = 0; best[0] = 0;\n  for (var it = 0; it < n; it++) { var u = -1; for (var i = 0; i < n; i++) if (!inT[i] && (u < 0 || best[i] < best[u])) u = i; if (best[u] === Infinity) return -1; inT[u] = 1; cost += best[u]; adj[u].forEach(function (e) { if (!inT[e[0]] && e[1] < best[e[0]]) best[e[0]] = e[1]; }); }\n  return cost;\n}\n' },
    { ten: ['Each building picks its own cheapest cable', 'Mỗi toà tự chọn dây rẻ nhất của mình'], ma: 'function cheapestCabling(n, offers) {\n  if (n === 1) return 0;\n  var pick = new Array(n).fill(null);\n  offers.forEach(function (e, i) { [e[0], e[1]].forEach(function (v) { if (!pick[v] || e[2] < pick[v][1]) pick[v] = [i, e[2]]; }); });\n  if (pick.some(function (p) { return !p; })) return -1;\n  var s = new Set(pick.map(function (p) { return p[0]; })), c = 0; s.forEach(function (i) { c += offers[i][2]; });\n  return c;\n}\n' },
  ],
});

/* ── 5. Dijkstra trên TRẠNG THÁI (đỉnh, đã dùng vé chưa) ── */
function freeRideRoute(n, roads, from, to) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of roads) { adj[u].push([v, w]); adj[v].push([u, w]); }
  // state = node * 2 + used: used = 1 once the free-ride voucher has been spent
  const dist = new Array(2 * n).fill(Infinity);
  dist[from * 2] = 0;
  const pq = new Heap((a, b) => a[0] < b[0]);
  pq.push([0, from * 2]);
  while (pq.size()) {
    const [d, s] = pq.pop();
    if (d > dist[s]) continue;
    const u = s >> 1, used = s & 1;
    for (const [v, w] of adj[u]) {
      const pay = v * 2 + used;                      // pay for this road as usual
      if (d + w < dist[pay]) { dist[pay] = d + w; pq.push([d + w, pay]); }
      if (!used && d < dist[v * 2 + 1]) {            // or spend the voucher on THIS road: it costs 0
        dist[v * 2 + 1] = d; pq.push([d, v * 2 + 1]);
      }
    }
  }
  const best = Math.min(dist[to * 2], dist[to * 2 + 1]);
  return best === Infinity ? -1 : best;
}
const D5 = bai({
  ten: 'Ride-hailing voucher: the cheapest trip when one ride is free', kho: 'HARD', phut: 40, ham: 'freeRideRoute',
  kieu: { args: ['int', 'int[][]', 'int', 'int'], ra: 'long' },
  en: `<p>You need to get from stop <code>from</code> to stop <code>to</code> across Hà Nội by motorbike taxi. Each road <code>[u, v, w]</code> is a two-way ride costing <code>w</code> thousand VND. Your ride-hailing app gave you <b>one voucher</b>: exactly one ride (one road) of your choice is free; you may also not use it.</p>
<p>Write <code>freeRideRoute(n, roads, from, to)</code> returning the minimum total you pay, or <code>-1</code> if <code>to</code> cannot be reached. (Shortest path on an expanded state graph — the "Dijkstra with a coupon" pattern.)</p>${GHI_HEAP.en}`,
  vi: `<p>Bạn cần đi từ điểm <code>from</code> tới điểm <code>to</code> qua Hà Nội bằng xe ôm công nghệ. Mỗi con đường <code>[u, v, w]</code> là một chuyến hai chiều giá <code>w</code> nghìn đồng. App gọi xe tặng bạn <b>một phiếu</b>: đúng một chuyến (một con đường) tuỳ bạn chọn được miễn phí; bạn cũng có thể không dùng.</p>
<p>Viết <code>freeRideRoute(n, roads, from, to)</code> trả về tổng tiền nhỏ nhất phải trả, hoặc <code>-1</code> nếu không tới được <code>to</code>. (Đường ngắn nhất trên đồ thị trạng thái mở rộng — mẫu "Dijkstra có phiếu giảm giá".)</p>${GHI_HEAP.vi}`,
  dauVao: ['n — number of stops; roads — array of [u, v, w]; from, to — stops.', 'n — số điểm; roads — mảng [u, v, w]; from, to — các điểm.'],
  dauRa: ['number — minimum total cost, or −1.', 'number — tổng chi phí nhỏ nhất, hoặc −1.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ roads.length ≤ 2·10⁵; 1 ≤ w ≤ 10⁴.', '1 ≤ n ≤ 10⁵; 0 ≤ roads.length ≤ 2·10⁵; 1 ≤ w ≤ 10⁴.'], ['Target: O((n + m) log n). Trying "make road e free" for every road and re-running Dijkstra is O(m · (n + m) log n).', 'Mục tiêu: O((n + m) log n). Thử "cho đường e miễn phí" với mọi con đường rồi chạy lại Dijkstra là O(m · (n + m) log n).']],
  goiY: [
    ['Where you are is not enough to describe the situation: you also need to know whether the voucher is still in your pocket.', 'Chỉ biết đang ở đâu là chưa đủ mô tả tình huống: bạn còn cần biết phiếu còn trong túi hay không.'],
    ['Make 2n states <code>(stop, used)</code>. From <code>(u, 0)</code> a road to v leads to <code>(v, 0)</code> for w or to <code>(v, 1)</code> for 0; from <code>(u, 1)</code> only to <code>(v, 1)</code> for w.', 'Tạo 2n trạng thái <code>(điểm, đãDùng)</code>. Từ <code>(u, 0)</code> một con đường tới v dẫn tới <code>(v, 0)</code> với giá w hoặc tới <code>(v, 1)</code> với giá 0; từ <code>(u, 1)</code> chỉ tới <code>(v, 1)</code> với giá w.'],
    ['Run ordinary Dijkstra on the state graph; the answer is <code>min(dist(to, 0), dist(to, 1))</code>.', 'Chạy Dijkstra bình thường trên đồ thị trạng thái; đáp án là <code>min(dist(to, 0), dist(to, 1))</code>.'],
  ],
  loi: [
    ['Finding the normal cheapest route and then making its most expensive road free: a route with one huge road may become the best once that road is free.', 'Tìm tuyến rẻ nhất bình thường rồi miễn phí con đường đắt nhất trên đó: một tuyến có một đoạn cực đắt có thể thành tốt nhất khi đoạn đó được miễn phí.'],
    ['Keeping one distance per stop: arriving with the voucher unused is a different (more valuable) situation from arriving with it spent.', 'Giữ một khoảng cách cho mỗi điểm: tới nơi khi còn phiếu là tình huống khác (đáng giá hơn) so với tới nơi khi đã dùng phiếu.'],
    ['Allowing the voucher on several roads (letting <code>(u, 1)</code> also take free roads).', 'Cho dùng phiếu trên nhiều con đường (để <code>(u, 1)</code> cũng đi đường miễn phí).'],
    ['Re-running Dijkstra once per road: 2·10⁵ runs ⇒ times out.', 'Chạy lại Dijkstra một lần cho mỗi con đường: 2·10⁵ lần ⇒ hết giờ.'],
  ],
  gt: ['The state graph has 2n vertices and at most 3 directed edges per road and direction, all with non-negative weights, so Dijkstra on it is correct and costs O((n + m) log n). A path in the state graph from (from, 0) to (to, ·) is exactly a trip with the voucher used on at most one road (the single 0-cost edge from layer 0 to layer 1). The same "add what you still own to the state" trick handles k vouchers (k + 1 layers), fuel levels, or "at most k stops".', 'Đồ thị trạng thái có 2n đỉnh và tối đa 3 cạnh có hướng cho mỗi con đường và mỗi chiều, đều có trọng số không âm, nên Dijkstra trên nó đúng và tốn O((n + m) log n). Một đường đi trong đồ thị trạng thái từ (from, 0) tới (to, ·) chính là một chuyến đi dùng phiếu trên tối đa một con đường (cạnh giá 0 duy nhất từ tầng 0 sang tầng 1). Cùng mẹo "thêm thứ bạn còn sở hữu vào trạng thái" xử lý được k phiếu (k + 1 tầng), mức nhiên liệu, hay "tối đa k điểm dừng".'],
  kn: ['Dijkstra', 'state graph', 'layered graph'],
  tns: [tn('state graph', 'đồ thị trạng thái'), tn('layered graph', 'đồ thị phân tầng'), tn('voucher / coupon', 'phiếu giảm giá')],
  dau: `// JavaScript has no PriorityQueue: write a small heap here.

/**
 * n: number of stops, roads: [u, v, w][] (two-way), from, to: stops
 * one road may be taken for free; returns the minimum total cost, or -1
 */
function freeRideRoute(n, roads, from, to) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — Dijkstra on states (stop, voucherUsed): 2n vertices.\n' + nguon(Heap, freeRideRoute),
  viDu: vd('freeRideRoute', freeRideRoute,
    [[3, [[0, 2, 100], [0, 1, 30], [1, 2, 30]], 0, 2], 'Without the voucher 0→1→2 costs 60; with it the direct 100k ride is free ⇒ 0.', 'Không có phiếu 0→1→2 tốn 60; có phiếu thì chuyến thẳng 100k miễn phí ⇒ 0.'],
    [[4, [[0, 1, 5], [1, 2, 7], [2, 3, 4]], 0, 3], 'One route only: make its 7k ride free ⇒ 9.', 'Chỉ một tuyến: miễn phí chuyến 7k ⇒ 9.']),
  cases: [
    { args: [3, [[0, 2, 100], [0, 1, 30], [1, 2, 30]], 0, 2] },
    { args: [4, [[0, 1, 5], [1, 2, 7], [2, 3, 4]], 0, 3] },
    { args: [2, [], 0, 1], moTa: ['Unreachable', 'Không tới được'] },
    { args: [1, [], 0, 0], an: true, moTa: ['Already there', 'Đã ở nơi cần tới'] },
    { args: [5, [[0, 1, 10], [1, 4, 10], [0, 2, 1], [2, 3, 1], [3, 4, 50]], 0, 4], an: true, moTa: ['The cheap route has one huge ride', 'Tuyến rẻ có một chuyến cực đắt'] },
    { args: [4, [[0, 1, 3], [1, 2, 3], [2, 3, 3], [0, 3, 20]], 3, 0], an: true },
    { args: [3, [[0, 1, 8], [0, 1, 2], [1, 2, 6]], 0, 2], an: true, moTa: ['Parallel roads', 'Đường song song'] },
    { args: [6, [[0, 1, 4], [1, 2, 4], [2, 5, 4], [0, 3, 1], [3, 4, 1], [4, 5, 9], [1, 4, 2]], 0, 5], an: true },
  ],
  perf: [{
    moTa: ['Performance: 60 000 stops, 120 000 roads (one Dijkstra per road times out)', 'Hiệu năng: 60 000 điểm, 120 000 con đường (một lần Dijkstra cho mỗi đường thì hết giờ)'],
    than: 'var n = 60000, r = []; for (var i = 1; i < n; i++) r.push([R(i), i, 1 + R(10000)]); for (var j = 0; j < 60001; j++) r.push([R(n), R(n), 1 + R(10000)]); return freeRideRoute(n, r, 0, n - 1);',
  }],
  saiMau: [
    { ten: ['Make each road free in turn and re-run Dijkstra, O(m·(n+m) log n)', 'Lần lượt cho từng đường miễn phí rồi chạy lại Dijkstra, O(m·(n+m) log n)'], chiHieuNang: true, ma: 'function freeRideRoute(n, roads, from, to) {\n  function dij(free) {\n    var adj = Array.from({ length: n }, function () { return []; });\n    roads.forEach(function (e, i) { var w = i === free ? 0 : e[2]; adj[e[0]].push([e[1], w]); adj[e[1]].push([e[0], w]); });\n    var d = new Array(n).fill(Infinity), h = [[0, from]]; d[from] = 0;\n    function up(i) { while (i > 0) { var p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; var t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }\n    function down(i) { for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) return; var t = h[m]; h[m] = h[i]; h[i] = t; i = m; } }\n    while (h.length) { var top = h[0], last = h.pop(); if (h.length) { h[0] = last; down(0); } var du = top[0], u = top[1]; if (du > d[u]) continue; adj[u].forEach(function (e) { if (du + e[1] < d[e[0]]) { d[e[0]] = du + e[1]; h.push([d[e[0]], e[0]]); up(h.length - 1); } }); }\n    return d[to];\n  }\n  var best = dij(-1);\n  for (var i = 0; i < roads.length; i++) best = Math.min(best, dij(i));\n  return best === Infinity ? -1 : best;\n}\n' },
    { ten: ['Normal cheapest route, then its most expensive ride free', 'Tuyến rẻ nhất bình thường rồi miễn phí chuyến đắt nhất'], ma: 'function freeRideRoute(n, roads, from, to) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  roads.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });\n  var d = new Array(n).fill(Infinity), mx = new Array(n).fill(0), done = new Uint8Array(n); d[from] = 0;\n  for (var it = 0; it < n; it++) { var u = -1; for (var i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (d[u] === Infinity) break; done[u] = 1; adj[u].forEach(function (e) { if (d[u] + e[1] < d[e[0]]) { d[e[0]] = d[u] + e[1]; mx[e[0]] = Math.max(mx[u], e[1]); } }); }\n  return d[to] === Infinity ? -1 : d[to] - mx[to];\n}\n' },
    { ten: ['One distance per stop (voucher state forgotten)', 'Một khoảng cách cho mỗi điểm (quên trạng thái phiếu)'], ma: 'function freeRideRoute(n, roads, from, to) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  roads.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });\n  var d = new Array(n).fill(Infinity), u0 = new Array(n).fill(false), done = new Uint8Array(n); d[from] = 0;\n  for (var it = 0; it < n; it++) { var u = -1; for (var i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (d[u] === Infinity) break; done[u] = 1; adj[u].forEach(function (e) { var c = u0[u] ? e[1] : 0; if (d[u] + c < d[e[0]]) { d[e[0]] = d[u] + c; u0[e[0]] = u0[u] || c === 0; } }); }\n  return d[to] === Infinity ? -1 : d[to];\n}\n' },
  ],
});

/* ── 6. Dijkstra + đếm số đường ngắn nhất ── */
function countFastestRoutes(n, roads, from, to) {
  const MOD = 1000000007;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of roads) { adj[u].push([v, w]); adj[v].push([u, w]); }
  const dist = new Array(n).fill(Infinity), ways = new Array(n).fill(0);
  dist[from] = 0; ways[from] = 1;
  const pq = new Heap((a, b) => a[0] < b[0]);
  pq.push([0, from]);
  while (pq.size()) {
    const [d, u] = pq.pop();
    if (d > dist[u]) continue;           // settled already: its ways[] is final when it is popped first
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {             // strictly better: every fastest route to v now goes through u
        dist[v] = d + w; ways[v] = ways[u]; pq.push([dist[v], v]);
      } else if (d + w === dist[v]) {    // equally fast: add u's routes
        ways[v] = (ways[v] + ways[u]) % MOD;
      }
    }
  }
  return ways[to];
}
const D6 = bai({
  ten: 'Delivery planner: how many different fastest routes are there?', kho: 'HARD', phut: 40, ham: 'countFastestRoutes',
  kieu: { args: ['int', 'int[][]', 'int', 'int'], ra: 'int' },
  en: `<p>A delivery planner wants to spread riders over different streets: it asks how many <b>different routes</b> from <code>from</code> to <code>to</code> take the <b>minimum possible time</b>. ${ROADS.en} Two routes are different if their sequences of roads differ (parallel roads count as different roads).</p>
<p>Write <code>countFastestRoutes(n, roads, from, to)</code> returning that number modulo <code>1 000 000 007</code> (0 if <code>to</code> is unreachable; 1 if <code>from === to</code>). (Same idea as LeetCode "Number of Ways to Arrive at Destination".)</p>${GHI_HEAP.en}`,
  vi: `<p>Một bộ lập lịch giao hàng muốn rải tài xế ra nhiều tuyến phố: nó hỏi có bao nhiêu <b>tuyến khác nhau</b> từ <code>from</code> tới <code>to</code> mất <b>thời gian nhỏ nhất có thể</b>. ${ROADS.vi} Hai tuyến khác nhau nếu dãy con đường của chúng khác nhau (đường song song tính là đường khác nhau).</p>
<p>Viết <code>countFastestRoutes(n, roads, from, to)</code> trả về số đó modulo <code>1 000 000 007</code> (0 nếu không tới được <code>to</code>; 1 nếu <code>from === to</code>). (Cùng ý với "Number of Ways to Arrive at Destination" trên LeetCode.)</p>${GHI_HEAP.vi}`,
  dauVao: ['n; roads — array of [u, v, w]; from, to.', 'n; roads — mảng [u, v, w]; from, to.'],
  dauRa: ['number — count of fastest routes mod 10⁹ + 7.', 'number — số tuyến nhanh nhất mod 10⁹ + 7.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ roads.length ≤ 2·10⁵; 1 ≤ w ≤ 10⁴.', '1 ≤ n ≤ 10⁵; 0 ≤ roads.length ≤ 2·10⁵; 1 ≤ w ≤ 10⁴.'], ['Target: O((n + m) log n). Enumerating routes is exponential.', 'Mục tiêu: O((n + m) log n). Liệt kê các tuyến là hàm mũ.']],
  goiY: [
    ['Every fastest route to v ends with a road u → v where <code>dist[u] + w = dist[v]</code>. So <code>ways[v]</code> = Σ <code>ways[u]</code> over those u.', 'Mọi tuyến nhanh nhất tới v kết thúc bằng một con đường u → v với <code>dist[u] + w = dist[v]</code>. Vậy <code>ways[v]</code> = Σ <code>ways[u]</code> trên các u đó.'],
    ['Do it inside Dijkstra: when you find a strictly shorter distance to v, RESET <code>ways[v] = ways[u]</code>; when you find an equal one, ADD <code>ways[u]</code>.', 'Làm ngay trong Dijkstra: khi tìm được khoảng cách tới v ngắn hơn hẳn, ĐẶT LẠI <code>ways[v] = ways[u]</code>; khi tìm được khoảng cách bằng, CỘNG thêm <code>ways[u]</code>.'],
    ['It is correct because u is popped (settled, with final ways) before any v that it can reach with a positive weight. Take the modulo on every addition.', 'Nó đúng vì u được pop (đã chốt, ways cuối cùng) trước mọi v mà nó tới được bằng trọng số dương. Lấy modulo ở mỗi phép cộng.'],
  ],
  loi: [
    ['Counting routes with the fewest ROADS (BFS) instead of the least TIME.', 'Đếm các tuyến ít CON ĐƯỜNG nhất (BFS) thay vì ít THỜI GIAN nhất.'],
    ['Adding instead of resetting when a strictly shorter distance is found: routes that are no longer fastest stay counted.', 'Cộng thay vì đặt lại khi tìm được khoảng cách ngắn hơn hẳn: các tuyến không còn nhanh nhất vẫn bị đếm.'],
    ['Enumerating all routes with DFS: exponential (a 40 × 40 street grid has ~10²² fastest routes).', 'Liệt kê mọi tuyến bằng DFS: hàm mũ (lưới phố 40 × 40 có ~10²² tuyến nhanh nhất).'],
    ['Taking the modulo only at the end: the counts overflow 2⁵³ long before and lose precision.', 'Chỉ lấy modulo ở cuối: số đếm vượt 2⁵³ từ lâu và mất chính xác.'],
  ],
  gt: ['Dijkstra settles nodes in non-decreasing distance; because all weights are positive, every u with dist[u] + w = dist[v] is settled before v, so when v is popped its ways[v] already sums all predecessors on fastest routes. Resetting on strict improvement discards routes that stopped being fastest. Stale heap entries are skipped, so each node contributes once. O((n + m) log n) time, O(n + m) memory; with zero-weight roads the argument breaks (equal distances could be settled in the wrong order), which is why the problem demands w ≥ 1.', 'Dijkstra chốt các đỉnh theo khoảng cách không giảm; vì mọi trọng số dương, mọi u có dist[u] + w = dist[v] được chốt trước v, nên khi v được pop thì ways[v] đã cộng đủ mọi đỉnh trước trên các tuyến nhanh nhất. Đặt lại khi cải thiện hẳn loại bỏ các tuyến không còn nhanh nhất. Mục cũ trong heap bị bỏ qua, nên mỗi đỉnh đóng góp một lần. O((n + m) log n) thời gian, O(n + m) bộ nhớ; nếu có đường trọng số 0 thì lập luận vỡ (khoảng cách bằng nhau có thể chốt sai thứ tự), vì vậy đề yêu cầu w ≥ 1.'],
  kn: ['Dijkstra', 'counting paths', 'DAG of shortest paths'],
  tns: [tn('shortest-path DAG', 'DAG đường đi ngắn nhất', 'các cạnh nằm trên ít nhất một đường ngắn nhất.'), tn('modulo arithmetic', 'số học đồng dư'), tn('settled node', 'đỉnh đã chốt')],
  dau: `// JavaScript has no PriorityQueue: write a small heap here.

/**
 * n: number of places, roads: [u, v, w][] (two-way), from, to
 * returns the number of fastest routes from -> to, modulo 1e9+7
 */
function countFastestRoutes(n, roads, from, to) {
  // Write your solution here
  return 1;
}
`,
  giai: '// Reference solution — Dijkstra that also counts: reset on strict improvement, add on ties.\n' + nguon(Heap, countFastestRoutes),
  viDu: vd('countFastestRoutes', countFastestRoutes,
    [[4, [[0, 1, 2], [0, 2, 1], [2, 1, 1], [1, 3, 5], [2, 3, 6]], 0, 3], 'Fastest time 7: 0→1→3, 0→2→1→3 and 0→2→3 ⇒ 3 routes.', 'Thời gian nhanh nhất 7: 0→1→3, 0→2→1→3 và 0→2→3 ⇒ 3 tuyến.'],
    [[2, [[0, 1, 3], [1, 0, 3], [0, 1, 4]], 0, 1], 'Two parallel 3-minute roads are two different routes.', 'Hai con đường song song 3 phút là hai tuyến khác nhau.']),
  cases: [
    { args: [4, [[0, 1, 2], [0, 2, 1], [2, 1, 1], [1, 3, 5], [2, 3, 6]], 0, 3] },
    { args: [2, [[0, 1, 3], [1, 0, 3], [0, 1, 4]], 0, 1] },
    { args: [3, [[0, 1, 1]], 0, 2], moTa: ['Unreachable ⇒ 0', 'Không tới được ⇒ 0'] },
    { args: [1, [], 0, 0], an: true, moTa: ['from = to ⇒ 1', 'from = to ⇒ 1'] },
    { args: [4, [[0, 1, 1], [1, 3, 1], [0, 2, 1], [2, 3, 1], [0, 3, 2]], 0, 3], an: true },
    { args: [5, [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1], [3, 4, 1], [0, 4, 3]], 4, 0], an: true },
    { args: [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 10], [0, 2, 3]], 0, 3], an: true, moTa: ['A shorter route replaces earlier counts', 'Tuyến ngắn hơn thay thế số đếm cũ'] },
    { args: [6, [[0, 1, 2], [0, 2, 1], [2, 1, 1], [1, 3, 1], [2, 3, 2], [3, 4, 1], [3, 5, 1], [4, 5, 1], [5, 4, 1]], 0, 5], an: true },
  ],
  perf: [{
    moTa: ['Performance: a 300 × 300 street grid, all blocks 1 minute (huge counts; enumeration times out)', 'Hiệu năng: lưới phố 300 × 300, mọi đoạn 1 phút (số đếm khổng lồ; liệt kê thì hết giờ)'],
    than: 'var S = 300, r = []; for (var i = 0; i < S; i++) for (var j = 0; j < S; j++) { var v = i * S + j; if (j + 1 < S) r.push([v, v + 1, 1]); if (i + 1 < S) r.push([v, v + S, 1]); } return [countFastestRoutes(S * S, r, 0, S * S - 1), countFastestRoutes(S * S, r, 7 * S + 3, 150 * S + 222)];',
  }],
  saiMau: [
    { ten: ['DFS over all routes (exponential)', 'DFS qua mọi tuyến (hàm mũ)'], chiHieuNang: true, ma: 'function countFastestRoutes(n, roads, from, to) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  roads.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });\n  var best = Infinity, cnt = 0, seen = new Uint8Array(n);\n  function go(u, d) { if (d > best) return; if (u === to) { if (d < best) { best = d; cnt = 0; } cnt++; return; } seen[u] = 1; adj[u].forEach(function (e) { if (!seen[e[0]]) go(e[0], d + e[1]); }); seen[u] = 0; }\n  go(from, 0);\n  return best === Infinity ? 0 : cnt % 1000000007;\n}\n' },
    { ten: ['Counts the routes with the fewest roads (BFS)', 'Đếm tuyến ít con đường nhất (BFS)'], ma: 'function countFastestRoutes(n, roads, from, to) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  roads.forEach(function (e) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); });\n  var d = new Array(n).fill(-1), w = new Array(n).fill(0), q = [from]; d[from] = 0; w[from] = 1;\n  for (var h = 0; h < q.length; h++) { var u = q[h]; adj[u].forEach(function (v) { if (d[v] < 0) { d[v] = d[u] + 1; w[v] = w[u]; q.push(v); } else if (d[v] === d[u] + 1) w[v] = (w[v] + w[u]) % 1000000007; }); }\n  return w[to];\n}\n' },
  ],
});

export default mod('dsa-7-4-dijkstra', '7.4 Dijkstra and union-find: groups, sizes, spanning trees, state graphs, counting shortest paths', [D1, D2, D3, D4, D5, D6]);
