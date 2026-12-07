/** Coding Interview Prep · 7.3 — Sắp xếp tô-pô: soát thứ tự chạy, số học kỳ tối thiểu (Kahn theo tầng), thứ tự nhỏ nhất theo từ điển (Kahn + heap). Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Soát một thứ tự chạy CI có tôn trọng phụ thuộc ── */
function respectsDeps(order, deps) {
  var pos = new Map(); // job -> its position in the proposed order, O(1) lookup
  for (var i = 0; i < order.length; i++) pos.set(order[i], i);
  for (var j = 0; j < deps.length; j++) {
    var a = deps[j][0], b = deps[j][1];
    if (!pos.has(a) || !pos.has(b)) return false; // a job that never runs cannot satisfy anything
    if (pos.get(a) >= pos.get(b)) return false;  // `a` must run strictly before `b`
  }
  return true;
}
const T1 = bai({
  ten: 'CI pipeline: does this run order respect every dependency?', kho: 'EASY', phut: 10, ham: 'respectsDeps', kieu: '(string[] order, string[][] deps) -> bool',
  en: `<p>The CI server of the SWP391 team runs build jobs one at a time. A teammate hand-wrote the run order <code>order</code> (job names), and the pipeline config lists <code>deps</code>: each pair <code>[a, b]</code> means job <code>a</code> must <b>finish before</b> job <code>b</code> starts.</p>
<p>Write <code>respectsDeps(order, deps)</code> returning <code>true</code> if the order satisfies every dependency, <code>false</code> otherwise. A dependency that mentions a job missing from <code>order</code> makes the order invalid.</p>`,
  vi: `<p>Máy chủ CI của nhóm SWP391 chạy các job build lần lượt từng cái. Một bạn trong nhóm tự viết tay thứ tự chạy <code>order</code> (tên job), còn cấu hình pipeline có <code>deps</code>: mỗi cặp <code>[a, b]</code> nghĩa là job <code>a</code> phải <b>xong trước</b> khi job <code>b</code> bắt đầu.</p>
<p>Viết <code>respectsDeps(order, deps)</code> trả về <code>true</code> nếu thứ tự thoả mọi phụ thuộc, ngược lại <code>false</code>. Một phụ thuộc nhắc tới job không có trong <code>order</code> làm thứ tự không hợp lệ.</p>`,
  dauVao: ['order — array of distinct job names; deps — array of [a, b].', 'order — mảng tên job không trùng; deps — mảng [a, b].'],
  dauRa: ['true / false', 'true / false'],
  rangBuoc: [['0 ≤ order.length, deps.length ≤ 200 000.', '0 ≤ order.length, deps.length ≤ 200 000.'], ['Target: O(order + deps).', 'Mục tiêu: O(order + deps).']],
  goiY: [
    ['An order is a valid topological order exactly when every edge goes "forward" in it.', 'Một thứ tự là thứ tự tô-pô hợp lệ đúng khi mọi cạnh đều đi "về phía trước" trong nó.'],
    ['Precompute <code>position[job]</code> once in a Map, then each dependency is a single comparison.', 'Tính sẵn <code>position[job]</code> một lần trong Map, rồi mỗi phụ thuộc chỉ là một phép so sánh.'],
  ],
  loi: [
    ['Calling <code>order.indexOf(a)</code> for every dependency: O(order · deps) — the 150 000 × 150 000 check times out.', 'Gọi <code>order.indexOf(a)</code> cho mỗi phụ thuộc: O(order · deps) — kiểm 150 000 × 150 000 hết giờ.'],
    ['Treating a missing job as "fine": <code>indexOf</code> returns −1, and −1 &lt; anything looks like "runs first".', 'Coi job vắng mặt là "ổn": <code>indexOf</code> trả −1, mà −1 &lt; mọi thứ nên trông như "chạy trước".'],
  ],
  gt: ['Checking a topological order does not need any graph algorithm: an order is valid iff every edge (a, b) has pos(a) &lt; pos(b). Building the position map is O(n) and each dependency is O(1) on average ⇒ O(n + m) time, O(n) memory. This is also how you test your own topological sort in an interview: generate an order, then verify it this way.', 'Soát một thứ tự tô-pô không cần thuật toán đồ thị nào: thứ tự hợp lệ khi và chỉ khi mọi cạnh (a, b) có pos(a) &lt; pos(b). Dựng map vị trí tốn O(n) và mỗi phụ thuộc trung bình O(1) ⇒ O(n + m) thời gian, O(n) bộ nhớ. Đây cũng là cách tự kiểm hàm sắp tô-pô của mình khi phỏng vấn: sinh một thứ tự rồi soát theo cách này.'],
  kn: ['topological order', 'verification'],
  tns: [tn('topological order', 'thứ tự tô-pô', 'thứ tự mà mọi cạnh đều đi từ trước ra sau.'), tn('dependency', 'phụ thuộc'), tn('pipeline', 'dây chuyền build/CI')],
  dau: `/**
 * order: string[] — proposed run order; deps: [a, b][] — a must run before b
 * returns true if every dependency is respected
 */
function respectsDeps(order, deps) {
  // Write your solution here
  return true;
}
`,
  giai: '// Reference solution — position map, then one comparison per dependency.\n' + nguon(respectsDeps),
  cases: [
    { args: [['lint', 'test', 'build', 'deploy'], [['lint', 'build'], ['test', 'build'], ['build', 'deploy']]], moTa: ['Valid order ⇒ true', 'Thứ tự hợp lệ ⇒ true'] },
    { args: [['build', 'lint', 'deploy'], [['lint', 'build']]], moTa: ['build runs before lint ⇒ false', 'build chạy trước lint ⇒ false'] },
    { args: [['lint', 'deploy'], [['build', 'deploy']]], moTa: ['build never runs ⇒ false', 'build không bao giờ chạy ⇒ false'] },
    { args: [[], []], an: true },
    { args: [['a', 'b'], [['a', 'a']]], an: true, moTa: ['A job that depends on itself ⇒ false', 'Job phụ thuộc chính nó ⇒ false'] },
    { args: [['x', 'y', 'z'], []], an: true },
    { args: [['a', 'b', 'c', 'd'], [['a', 'd'], ['b', 'c'], ['c', 'd'], ['a', 'c'], ['d', 'b']]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 150 000 jobs, 150 000 dependencies, the only violation is the last one (indexOf per dependency times out)', 'Hiệu năng: 150 000 job, 150 000 phụ thuộc, vi phạm duy nhất nằm cuối (indexOf cho mỗi phụ thuộc hết giờ)'],
    than: 'var n = 150000, o = new Array(n); for (var i = 0; i < n; i++) o[i] = "job-" + i; var d = []; for (var j = 0; j < 150000; j++) { var a = R(n - 1); d.push([o[a], o[a + 1 + R(n - 1 - a)]]); } d.push([o[n - 1], o[R(n - 1)]]); return respectsDeps(o, d);',
  }],
  saiMau: [
    { ten: ['O(n·m): indexOf for every dependency', 'O(n·m): indexOf cho mỗi phụ thuộc'], chiHieuNang: true, ma: 'function respectsDeps(order, deps) {\n  for (var d of deps) { var i = order.indexOf(d[0]), j = order.indexOf(d[1]); if (i < 0 || j < 0 || i >= j) return false; }\n  return true;\n}\n' },
    { ten: ['Missing jobs treated as fine (indexOf −1)', 'Coi job vắng là ổn (indexOf −1)'], ma: 'function respectsDeps(order, deps) {\n  var p = new Map(order.map(function (x, i) { return [x, i]; }));\n  for (var d of deps) { var i = p.has(d[0]) ? p.get(d[0]) : -1, j = p.has(d[1]) ? p.get(d[1]) : Infinity; if (i >= j) return false; }\n  return true;\n}\n' },
  ],
});

/* ── 2. Kahn theo tầng: số học kỳ tối thiểu ── */
function minSemesters(n, prereqs) {
  var adj = [], indeg = new Array(n).fill(0);
  for (var i = 0; i < n; i++) adj.push([]);
  for (var e = 0; e < prereqs.length; e++) { adj[prereqs[e][0]].push(prereqs[e][1]); indeg[prereqs[e][1]]++; }
  var layer = [];
  for (var c = 0; c < n; c++) if (indeg[c] === 0) layer.push(c); // semester 1: everything with no prerequisite
  var semesters = 0, taken = 0;
  while (layer.length) {
    semesters++;
    taken += layer.length;
    var next = [];
    for (var k = 0; k < layer.length; k++) {
      var u = layer[k];
      for (var t = 0; t < adj[u].length; t++) if (--indeg[adj[u][t]] === 0) next.push(adj[u][t]); // last prerequisite just passed
    }
    layer = next;
  }
  return taken === n ? semesters : -1; // courses left over ⇒ they sit on a cycle
}
const T2 = bai({
  ten: 'Study plan: the minimum number of semesters', kho: 'MEDIUM', phut: 20, ham: 'minSemesters', kieu: '(int n, int[][] prereqs) -> int',
  en: `<p>A curriculum has <code>n</code> courses numbered <code>0 … n−1</code>. Each pair <code>[a, b]</code> in <code>prereqs</code> means course <code>a</code> must be <b>passed in an earlier semester</b> than course <code>b</code>. Suppose a student may take any number of courses in one semester and passes everything.</p>
<p>Write <code>minSemesters(n, prereqs)</code> that returns the minimum number of semesters needed to finish all courses, or <code>−1</code> if the prerequisites contain a cycle (the curriculum can never be finished). With <code>n = 0</code> the answer is 0.</p>`,
  vi: `<p>Một chương trình học có <code>n</code> môn đánh số <code>0 … n−1</code>. Mỗi cặp <code>[a, b]</code> trong <code>prereqs</code> nghĩa là môn <code>a</code> phải <b>qua ở một học kỳ trước</b> môn <code>b</code>. Giả sử sinh viên được học bao nhiêu môn một kỳ cũng được và qua hết.</p>
<p>Viết <code>minSemesters(n, prereqs)</code> trả về số học kỳ tối thiểu để học xong mọi môn, hoặc <code>−1</code> nếu các điều kiện tiên quyết có chu trình (không bao giờ học xong được). Với <code>n = 0</code> đáp án là 0.</p>`,
  dauVao: ['n — number of courses; prereqs — array of [a, b].', 'n — số môn; prereqs — mảng [a, b].'],
  dauRa: ['A number (semesters) or −1.', 'Một số (học kỳ) hoặc −1.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 0 ≤ prereqs.length ≤ 300 000; pairs may repeat.', '0 ≤ n ≤ 200 000; 0 ≤ prereqs.length ≤ 300 000; cặp có thể lặp.'], ['Target: O(n + prereqs). Chains can be 200 000 courses long — avoid deep recursion.', 'Mục tiêu: O(n + prereqs). Chuỗi có thể dài 200 000 môn — tránh đệ quy sâu.']],
  goiY: [
    ['Semester 1 contains every course with no prerequisite. Removing them may free new courses — those are semester 2. That is Kahn\'s algorithm, processed layer by layer.', 'Kỳ 1 gồm mọi môn không có tiên quyết. Bỏ chúng đi có thể "mở khoá" môn mới — đó là kỳ 2. Đó chính là thuật toán Kahn, xử lý theo từng tầng.'],
    ['Keep in-degrees. When you process a layer, decrement the in-degree of each successor; a course whose in-degree hits 0 goes into the NEXT layer. Count the layers; if fewer than n courses were ever taken, there is a cycle.', 'Giữ bậc vào. Khi xử lý một tầng, giảm bậc vào của từng môn kế tiếp; môn có bậc vào về 0 vào tầng KẾ TIẾP. Đếm số tầng; nếu số môn đã học ít hơn n thì có chu trình.'],
  ],
  loi: [
    ['Rescanning all n courses every semester to find the ones that became available: O(n · semesters) = O(n²) on a long chain.', 'Quét lại cả n môn mỗi học kỳ để tìm môn vừa được mở: O(n · số kỳ) = O(n²) với chuỗi dài.'],
    ['Returning the number of layers even when some courses were never taken — a cycle must give −1.', 'Trả số tầng kể cả khi có môn chưa từng học — có chu trình phải trả −1.'],
    ['Recursive DFS for the longest path: correct, but a 200 000-course chain overflows the call stack.', 'DFS đệ quy tìm đường dài nhất: đúng, nhưng chuỗi 200 000 môn tràn ngăn xếp gọi hàm.'],
  ],
  gt: ['A course in layer d has a prerequisite chain of length d − 1 ending at it and cannot be taken earlier, and Kahn puts it in the first semester where all its prerequisites are done — so the number of layers is exactly the length of the longest chain. Each course enters a layer once and each edge decrements one in-degree once ⇒ O(n + m) time and memory. Duplicate pairs are harmless: they add 1 to the in-degree and are subtracted once each. A cycle leaves its courses with in-degree > 0 forever, which <code>taken &lt; n</code> detects.', 'Môn ở tầng d có một chuỗi tiên quyết dài d − 1 kết thúc ở nó nên không thể học sớm hơn, và Kahn đặt nó vào kỳ đầu tiên mà mọi tiên quyết đã xong — nên số tầng đúng bằng độ dài chuỗi dài nhất. Mỗi môn vào một tầng một lần và mỗi cạnh giảm một bậc vào một lần ⇒ O(n + m) thời gian và bộ nhớ. Cặp lặp vô hại: cộng 1 vào bậc vào và được trừ mỗi lần một. Chu trình làm các môn của nó mãi có bậc vào > 0, phép thử <code>taken &lt; n</code> bắt được.'],
  kn: ["Kahn's algorithm", 'longest path in a DAG', 'cycle detection'],
  tns: [tn('in-degree', 'bậc vào', 'số cạnh đi vào một nút.'), tn('DAG (directed acyclic graph)', 'đồ thị có hướng không chu trình'), tn('prerequisite', 'môn tiên quyết'), tn('layer', 'tầng')],
  dau: `/**
 * n: number of courses (0..n-1), prereqs: [a, b][] — a before b
 * returns the minimum number of semesters, or -1 if there is a cycle
 */
function minSemesters(n, prereqs) {
  // Write your solution here
  return n;
}
`,
  giai: "// Reference solution — Kahn's algorithm layer by layer; layers = semesters.\n" + nguon(minSemesters),
  cases: [
    { args: [4, [[0, 1], [0, 2], [1, 3], [2, 3]]], moTa: ['0 → {1, 2} → 3 ⇒ 3 semesters', '0 → {1, 2} → 3 ⇒ 3 kỳ'] },
    { args: [3, []], moTa: ['No prerequisites ⇒ 1 semester', 'Không có tiên quyết ⇒ 1 kỳ'] },
    { args: [3, [[0, 1], [1, 2], [2, 0]]], moTa: ['Cycle ⇒ −1', 'Chu trình ⇒ −1'] },
    { args: [0, []], an: true },
    { args: [5, [[0, 1], [0, 1], [1, 2], [3, 4]]], an: true, moTa: ['Duplicate pair', 'Cặp lặp'] },
    { args: [6, [[0, 1], [1, 2], [3, 4], [4, 4], [2, 5]]], an: true, moTa: ['Self-loop ⇒ −1', 'Tự vòng ⇒ −1'] },
    { args: [6, [[5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [5, 0]]], an: true },
    { args: [7, [[0, 3], [1, 3], [2, 4], [3, 5], [4, 5], [5, 6], [1, 6]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 courses with a chain of length 200 000 (rescanning every semester times out; recursion overflows)', 'Hiệu năng: 200 000 môn có một chuỗi dài 200 000 (quét lại mỗi kỳ hết giờ; đệ quy tràn ngăn xếp)'],
    than: 'var n = 200000, p = []; for (var i = 0; i + 1 < n; i++) p.push([i, i + 1]); for (var j = 0; j < 100000; j++) { var a = R(n - 1); p.push([a, a + 1 + R(n - 1 - a)]); } return minSemesters(n, p);',
  }],
  saiMau: [
    { ten: ['O(n²): rescan all courses every semester', 'O(n²): quét lại mọi môn mỗi kỳ'], chiHieuNang: true, ma: 'function minSemesters(n, prereqs) {\n  var indeg = new Array(n).fill(0), adj = Array.from({ length: n }, function () { return []; });\n  for (var e of prereqs) { adj[e[0]].push(e[1]); indeg[e[1]]++; }\n  var done = new Array(n).fill(false), taken = 0, sem = 0;\n  while (taken < n) {\n    var now = [];\n    for (var c = 0; c < n; c++) if (!done[c] && indeg[c] === 0) now.push(c);\n    if (!now.length) return -1;\n    sem++;\n    for (var u of now) { done[u] = true; taken++; for (var v of adj[u]) indeg[v]--; }\n  }\n  return sem;\n}\n' },
    { ten: ['Ignores leftover courses (no cycle check)', 'Bỏ qua môn còn sót (không kiểm chu trình)'], ma: 'function minSemesters(n, prereqs) {\n  var indeg = new Array(n).fill(0), adj = Array.from({ length: n }, function () { return []; });\n  for (var e of prereqs) { adj[e[0]].push(e[1]); indeg[e[1]]++; }\n  var layer = [], s = 0;\n  for (var c = 0; c < n; c++) if (!indeg[c]) layer.push(c);\n  while (layer.length) { s++; var nx = []; for (var u of layer) for (var v of adj[u]) if (--indeg[v] === 0) nx.push(v); layer = nx; }\n  return s;\n}\n' },
  ],
});

/* ── 3. Kahn + min-heap: thứ tự nhỏ nhất theo từ điển ── */
function smallestOrder(tasks, deps) {
  var idx = new Map();
  for (var i = 0; i < tasks.length; i++) idx.set(tasks[i], i);
  var adj = tasks.map(function () { return []; }), indeg = new Array(tasks.length).fill(0);
  for (var e = 0; e < deps.length; e++) { var a = idx.get(deps[e][0]), b = idx.get(deps[e][1]); adj[a].push(b); indeg[b]++; }
  // binary min-heap of task names: push/pop O(log n)
  var heap = [];
  function push(x) {
    heap.push(x);
    var k = heap.length - 1;
    while (k > 0) { var p = (k - 1) >> 1; if (heap[p] <= x) break; heap[k] = heap[p]; k = p; }
    heap[k] = x;
  }
  function pop() {
    var top = heap[0], last = heap.pop();
    if (heap.length) {
      var k = 0, n = heap.length;
      for (;;) {
        var l = 2 * k + 1, r = l + 1, m = k;
        var best = last;
        if (l < n && heap[l] < best) { m = l; best = heap[l]; }
        if (r < n && heap[r] < best) { m = r; best = heap[r]; }
        if (m === k) break;
        heap[k] = heap[m]; k = m;
      }
      heap[k] = last;
    }
    return top;
  }
  for (var c = 0; c < tasks.length; c++) if (indeg[c] === 0) push(tasks[c]);
  var out = [];
  while (heap.length) {
    var name = pop(); // the smallest name among the tasks that are ready RIGHT NOW
    out.push(name);
    var u = idx.get(name);
    for (var t = 0; t < adj[u].length; t++) if (--indeg[adj[u][t]] === 0) push(tasks[adj[u][t]]);
  }
  return out.length === tasks.length ? out : []; // a cycle leaves tasks behind
}
const T3 = bai({
  ten: 'Release checklist: the alphabetically smallest valid order', kho: 'HARD', phut: 35, ham: 'smallestOrder', kieu: '(string[] tasks, string[][] deps) -> string[]',
  en: `<p>The release manager prints the deployment checklist for the night shift. <code>tasks</code> are task names, <code>deps</code> pairs <code>[a, b]</code> mean <code>a</code> must be done before <code>b</code>. Many orders are valid, so to make every printout identical the team agreed on one rule: among all valid orders, print the <b>lexicographically smallest</b> one — at every step, do the smallest-named task that is ready.</p>
<p>Write <code>smallestOrder(tasks, deps)</code> returning that order as an array, or <code>[]</code> if the dependencies contain a cycle. Compare names with plain JavaScript string comparison (<code>a &lt; b</code>, i.e. UTF-16 code units — <code>"Z" &lt; "a"</code>).</p>`,
  vi: `<p>Người quản lý phát hành in danh sách việc triển khai cho ca đêm. <code>tasks</code> là tên các việc, cặp <code>[a, b]</code> trong <code>deps</code> nghĩa là <code>a</code> phải làm trước <code>b</code>. Có nhiều thứ tự hợp lệ, nên để mọi bản in giống hệt nhau, nhóm thống nhất một luật: trong mọi thứ tự hợp lệ, in thứ tự <b>nhỏ nhất theo từ điển</b> — ở mỗi bước, làm việc có tên nhỏ nhất trong số việc đã sẵn sàng.</p>
<p>Viết <code>smallestOrder(tasks, deps)</code> trả về thứ tự đó dạng mảng, hoặc <code>[]</code> nếu phụ thuộc có chu trình. So tên bằng phép so chuỗi thường của JavaScript (<code>a &lt; b</code>, tức theo đơn vị mã UTF-16 — <code>"Z" &lt; "a"</code>).</p>`,
  dauVao: ['tasks — array of distinct names; deps — array of [a, b] using names from tasks.', 'tasks — mảng tên không trùng; deps — mảng [a, b] dùng tên trong tasks.'],
  dauRa: ['string[] — the order, or [] on a cycle.', 'string[] — thứ tự, hoặc [] khi có chu trình.'],
  rangBuoc: [['0 ≤ tasks.length ≤ 100 000; 0 ≤ deps.length ≤ 200 000.', '0 ≤ tasks.length ≤ 100 000; 0 ≤ deps.length ≤ 200 000.'], ['Target: O((n + m) log n). JavaScript has no built-in priority queue — write a small binary heap.', 'Mục tiêu: O((n + m) log n). JavaScript không có hàng đợi ưu tiên dựng sẵn — tự viết một heap nhị phân nhỏ.']],
  goiY: [
    ['Kahn\'s algorithm already gives you the set of tasks that are ready. "Smallest valid order" just means: always take the smallest name from that set.', 'Thuật toán Kahn đã cho bạn tập các việc đang sẵn sàng. "Thứ tự hợp lệ nhỏ nhất" chỉ có nghĩa: luôn lấy tên nhỏ nhất trong tập đó.'],
    ['You need "insert" and "remove the minimum" many times ⇒ a min-heap. Scanning the ready list or re-sorting it each step is O(n²) when most tasks are ready at once.', 'Bạn cần "thêm" và "lấy nhỏ nhất" rất nhiều lần ⇒ min-heap. Quét danh sách sẵn sàng hay sắp lại nó mỗi bước là O(n²) khi phần lớn việc sẵn sàng cùng lúc.'],
    ['Heap in an array: children of k are 2k+1 and 2k+2, parent is (k−1)>>1. Push = append then sift up; pop = move the last element to the root then sift down.', 'Heap trong mảng: con của k là 2k+1 và 2k+2, cha là (k−1)>>1. Push = thêm cuối rồi đẩy lên; pop = đưa phần tử cuối lên gốc rồi đẩy xuống.'],
  ],
  loi: [
    ['Picking the minimum with a linear scan (or <code>ready.sort()</code>) every step: correct, but O(n²) with tens of thousands of ready tasks.', 'Lấy nhỏ nhất bằng cách quét tuyến tính (hoặc <code>ready.sort()</code>) mỗi bước: đúng, nhưng O(n²) với hàng chục nghìn việc sẵn sàng.'],
    ['Sorting the tasks first and then running plain Kahn with a FIFO queue: the result is valid but not the smallest (a task freed later can be smaller than one already waiting).', 'Sắp xếp các việc trước rồi chạy Kahn thường với hàng đợi FIFO: kết quả hợp lệ nhưng không nhỏ nhất (việc được mở sau có thể nhỏ hơn việc đang chờ).'],
    ['Using <code>localeCompare</code> instead of <code>&lt;</code>: it orders "Z" after "a" and disagrees with the specified comparison.', 'Dùng <code>localeCompare</code> thay cho <code>&lt;</code>: nó xếp "Z" sau "a" và khác với phép so mà đề quy định.'],
  ],
  gt: ['Greedy is correct here: at any moment, the first task of the lexicographically smallest order must be ready, and choosing the smallest ready task never blocks anything (it only frees more tasks). Kahn + min-heap does exactly that: each task is pushed and popped once (O(log n) each) and each edge is processed once ⇒ O((n + m) log n) time, O(n + m) memory. The FIFO version is a valid order but not the smallest, because readiness and alphabetical order are independent.', 'Tham lam đúng ở đây: tại mọi thời điểm, việc đầu tiên của thứ tự nhỏ nhất theo từ điển phải đang sẵn sàng, và chọn việc sẵn sàng nhỏ nhất không bao giờ chặn gì (nó chỉ mở thêm việc). Kahn + min-heap làm đúng điều đó: mỗi việc được push và pop một lần (mỗi lần O(log n)) và mỗi cạnh xử lý một lần ⇒ O((n + m) log n) thời gian, O(n + m) bộ nhớ. Bản FIFO cho thứ tự hợp lệ nhưng không nhỏ nhất, vì "sẵn sàng" và "thứ tự chữ cái" độc lập với nhau.'],
  kn: ["Kahn's algorithm", 'binary heap', 'lexicographic order'],
  tns: [tn('lexicographically smallest', 'nhỏ nhất theo từ điển'), tn('min-heap', 'đống nhỏ nhất', 'cây nhị phân trong mảng, gốc luôn là phần tử nhỏ nhất.'), tn('sift up / sift down', 'đẩy lên / đẩy xuống'), tn('priority queue', 'hàng đợi ưu tiên')],
  dau: `/**
 * tasks: string[], deps: [a, b][] — a before b
 * returns the lexicographically smallest valid order, or [] if there is a cycle
 */
function smallestOrder(tasks, deps) {
  // Write your solution here
  return tasks.slice().sort();
}
`,
  giai: "// Reference solution — Kahn's algorithm with a hand-written binary min-heap of ready task names.\n" + nguon(smallestOrder),
  cases: [
    { args: [['migrate-db', 'build', 'backup', 'smoke-test'], [['backup', 'migrate-db'], ['build', 'smoke-test'], ['migrate-db', 'smoke-test']]], moTa: ['backup, build, migrate-db, smoke-test', 'backup, build, migrate-db, smoke-test'] },
    { args: [['c', 'b', 'a'], [['c', 'a']]], moTa: ['"a" waits for "c": b, c, a', '"a" phải chờ "c": b, c, a'] },
    { args: [['x', 'y'], [['x', 'y'], ['y', 'x']]], moTa: ['Cycle ⇒ []', 'Chu trình ⇒ []'] },
    { args: [[], []], an: true },
    { args: [['beta', 'Alpha', 'alpha'], []], an: true, moTa: ['Code-unit order: uppercase first', 'Theo đơn vị mã: chữ hoa trước'] },
    { args: [['d', 'a', 'c', 'b', 'e'], [['d', 'a'], ['e', 'b'], ['c', 'e']]], an: true, moTa: ['Freed tasks can jump ahead of waiting ones', 'Việc vừa mở có thể vượt việc đang chờ'] },
    { args: [['t1', 't2', 't3', 't4'], [['t4', 't3'], ['t3', 't2'], ['t2', 't1'], ['t4', 't1']]], an: true },
    { args: [['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'b']]], an: true, moTa: ['Cycle not involving the first task ⇒ []', 'Chu trình không chứa việc đầu ⇒ []'] },
  ],
  perf: [{
    moTa: ['Performance: 80 000 tasks, 40 000 dependencies, most tasks ready at once (linear-scan minimum times out)', 'Hiệu năng: 80 000 việc, 40 000 phụ thuộc, phần lớn việc sẵn sàng cùng lúc (quét tìm nhỏ nhất hết giờ)'],
    than: 'var n = 80000, t = []; for (var i = 0; i < n; i++) t.push((R(1679616) + 1679616).toString(36) + "-" + i); var d = []; for (var j = 0; j < 40000; j++) { var a = R(n - 1); d.push([t[a], t[a + 1 + R(Math.min(50, n - 1 - a))]]); } var o = smallestOrder(t, d); return { length: o.length, first: o.slice(0, 3), last: o[o.length - 1], at40000: o[40000] };',
  }],
  saiMau: [
    { ten: ['O(n²): linear scan for the smallest ready task', 'O(n²): quét tuyến tính tìm việc sẵn sàng nhỏ nhất'], chiHieuNang: true, ma: 'function smallestOrder(tasks, deps) {\n  var idx = new Map(tasks.map(function (x, i) { return [x, i]; })), adj = tasks.map(function () { return []; }), indeg = tasks.map(function () { return 0; });\n  for (var d of deps) { adj[idx.get(d[0])].push(idx.get(d[1])); indeg[idx.get(d[1])]++; }\n  var ready = []; tasks.forEach(function (x, i) { if (!indeg[i]) ready.push(x); });\n  var out = [];\n  while (ready.length) {\n    var m = 0; for (var i = 1; i < ready.length; i++) if (ready[i] < ready[m]) m = i;\n    var name = ready[m]; ready[m] = ready[ready.length - 1]; ready.pop(); out.push(name);\n    for (var v of adj[idx.get(name)]) if (--indeg[v] === 0) ready.push(tasks[v]);\n  }\n  return out.length === tasks.length ? out : [];\n}\n' },
    { ten: ['Sort once, then plain FIFO Kahn', 'Sắp một lần rồi Kahn FIFO thường'], ma: 'function smallestOrder(tasks, deps) {\n  var s = tasks.slice().sort(), idx = new Map(s.map(function (x, i) { return [x, i]; })), adj = s.map(function () { return []; }), indeg = s.map(function () { return 0; });\n  for (var d of deps) { adj[idx.get(d[0])].push(idx.get(d[1])); indeg[idx.get(d[1])]++; }\n  var q = []; s.forEach(function (x, i) { if (!indeg[i]) q.push(i); });\n  for (var h = 0; h < q.length; h++) for (var v of adj[q[h]]) if (--indeg[v] === 0) q.push(v);\n  return q.length === s.length ? q.map(function (i) { return s[i]; }) : [];\n}\n' },
  ],
});

/* ── 4 (đợt 2). Đường găng: thời điểm xong sớm nhất khi chạy song song không giới hạn ── */
function projectFinish(n, durations, deps) {
  var adj = [], indeg = new Int32Array(n), finish = new Float64Array(n), start = new Float64Array(n);
  for (var i = 0; i < n; i++) adj.push([]);
  for (var e = 0; e < deps.length; e++) { adj[deps[e][0]].push(deps[e][1]); indeg[deps[e][1]]++; }
  var q = [], head = 0, done = 0, best = 0;
  for (var v = 0; v < n; v++) if (indeg[v] === 0) q.push(v);
  while (head < q.length) {
    var u = q[head++];
    done++;
    finish[u] = start[u] + durations[u];           // all prerequisites of u are final when it leaves the queue
    if (finish[u] > best) best = finish[u];
    for (var k = 0; k < adj[u].length; k++) {
      var w = adj[u][k];
      if (finish[u] > start[w]) start[w] = finish[u]; // w can only start after its LATEST prerequisite
      if (--indeg[w] === 0) q.push(w);
    }
  }
  return done === n ? best : -1; // some task never reached in-degree 0 ⇒ a cycle
}
const T4 = bai({
  ten: 'Capstone project plan: the earliest possible finish', kho: 'MEDIUM', phut: 25, ham: 'projectFinish',
  kieu: { args: ['int', 'int[]', 'int[][]'], ra: 'long' },
  en: `<p>An SWP391 team has <code>n</code> tasks (<code>0 … n−1</code>), task i takes <code>durations[i]</code> days, and <code>deps</code> lists pairs <code>[a, b]</code>: task a must be finished before task b starts. With enough people, any number of tasks can run in parallel.</p>
<p>Write <code>projectFinish(n, durations, deps)</code> returning the earliest day on which every task is finished (the project starts at day 0), or <code>-1</code> if the dependencies contain a cycle.</p>
<p>Equivalent LeetCode pattern: <i>Parallel Courses III</i> — the critical path, computed in topological order. Large check: 100 000 tasks and 200 000 dependencies.</p>`,
  vi: `<p>Một nhóm SWP391 có <code>n</code> việc (<code>0 … n−1</code>), việc i mất <code>durations[i]</code> ngày, và <code>deps</code> liệt kê các cặp <code>[a, b]</code>: việc a phải xong trước khi việc b bắt đầu. Đủ người thì bao nhiêu việc cũng chạy song song được.</p>
<p>Viết <code>projectFinish(n, durations, deps)</code> trả về ngày sớm nhất mà mọi việc đều xong (dự án bắt đầu ở ngày 0), hoặc <code>-1</code> nếu các phụ thuộc có chu trình.</p>
<p>Tương đương dạng LeetCode: <i>Parallel Courses III</i> — đường găng, tính theo thứ tự tô-pô. Kiểm lớn: 100 000 việc và 200 000 phụ thuộc.</p>`,
  dauVao: ['n; durations — positive integers; deps — array of [a, b], a ≠ b.', 'n; durations — số nguyên dương; deps — mảng [a, b], a ≠ b.'],
  dauRa: ['number — earliest finishing day, or -1.', 'number — ngày xong sớm nhất, hoặc -1.'],
  rangBuoc: [['0 ≤ n ≤ 100 000; 0 ≤ deps.length ≤ 200 000; 1 ≤ durations[i] ≤ 10⁴.', '0 ≤ n ≤ 100 000; 0 ≤ deps.length ≤ 200 000; 1 ≤ durations[i] ≤ 10⁴.'], ['Target O(n + m).', 'Mục tiêu O(n + m).']],
  goiY: [
    ['A task can start when its LAST prerequisite finishes: <code>start[b] = max(finish[a])</code> over its prerequisites, <code>finish[b] = start[b] + durations[b]</code>.', 'Một việc bắt đầu được khi điều kiện CUỐI CÙNG của nó xong: <code>start[b] = max(finish[a])</code> qua các điều kiện, <code>finish[b] = start[b] + durations[b]</code>.'],
    ['Process tasks in Kahn order (in-degree 0 first): when a task is dequeued, all its prerequisites are final. If fewer than n tasks get dequeued, there is a cycle.', 'Xử lý theo thứ tự Kahn (bậc vào 0 trước): khi một việc ra khỏi hàng, mọi điều kiện của nó đã chốt. Nếu ít hơn n việc ra khỏi hàng thì có chu trình.'],
  ],
  loi: [
    ['Summing all durations: that is the time for ONE person, not the parallel finish.', 'Cộng mọi thời lượng: đó là thời gian cho MỘT người, không phải lúc xong khi chạy song song.'],
    ['Relaxing every dependency again and again until nothing changes: O(n · m) on long chains, and it never stops on a cycle.', 'Nới mọi phụ thuộc lặp đi lặp lại tới khi không đổi: O(n · m) trên chuỗi dài, và không bao giờ dừng nếu có chu trình.'],
    ['Taking the minimum instead of the maximum over prerequisites.', 'Lấy min thay vì max qua các điều kiện.'],
    ['Forgetting cycle detection: tasks on the cycle are silently skipped.', 'Quên phát hiện chu trình: các việc trên chu trình bị bỏ qua câm lặng.'],
  ],
  gt: ['In a DAG, the earliest finish of a task is its duration plus the latest finish among its prerequisites — the longest path ending there (the critical path). Kahn\'s order guarantees that when a task is dequeued every prerequisite has already pushed its finish into <code>start</code>, so each value is computed exactly once. The project finishes at the maximum finish. A cycle leaves some in-degrees positive forever, which the <code>done</code> counter detects. O(n + m) time and memory.', 'Trong DAG, thời điểm xong sớm nhất của một việc là thời lượng cộng thời điểm xong muộn nhất trong các điều kiện — đường dài nhất kết thúc tại đó (đường găng). Thứ tự Kahn bảo đảm khi một việc ra khỏi hàng thì mọi điều kiện đã đẩy thời điểm xong của chúng vào <code>start</code>, nên mỗi giá trị tính đúng một lần. Dự án xong ở giá trị xong lớn nhất. Chu trình để lại bậc vào dương mãi, bộ đếm <code>done</code> phát hiện điều đó. O(n + m) thời gian và bộ nhớ.'],
  kn: ['topological sort', 'critical path', 'DAG longest path'],
  tns: [tn('critical path', 'đường găng'), tn('in-degree', 'bậc vào'), tn('longest path in a DAG', 'đường dài nhất trên DAG'), tn('cycle detection', 'phát hiện chu trình')],
  dau: `/**
 * n: tasks, durations: number[], deps: [a, b][] (a before b)
 * returns the earliest day all tasks are finished with unlimited parallelism, or -1 on a cycle
 */
function projectFinish(n, durations, deps) {
  // Write your solution here
  return durations.reduce(function (s, x) { return s + x; }, 0);
}
`,
  giai: '// Reference solution — Kahn order; start[b] = max finish of prerequisites; -1 if not every task is processed.\n' + nguon(projectFinish),
  cases: [
    { args: [3, [3, 2, 5], [[0, 2], [1, 2]]], moTa: ['Task 2 waits for task 0 (3 days) ⇒ 8', 'Việc 2 chờ việc 0 (3 ngày) ⇒ 8'] },
    { args: [5, [1, 2, 3, 4, 5], [[0, 4], [1, 4], [2, 4], [3, 4]]], moTa: ['Four in parallel then one ⇒ 9', 'Bốn việc song song rồi một việc ⇒ 9'] },
    { args: [2, [1, 1], [[0, 1], [1, 0]]], moTa: ['Cycle ⇒ -1', 'Chu trình ⇒ -1'] },
    { args: [0, [], []], an: true },
    { args: [3, [4, 6, 2], []], an: true, moTa: ['No dependencies ⇒ the longest task', 'Không phụ thuộc ⇒ việc dài nhất'] },
    { args: [4, [2, 3, 4, 1], [[0, 1], [1, 2], [2, 3]]], an: true, moTa: ['A chain ⇒ the sum', 'Một chuỗi ⇒ tổng'] },
    { args: [6, [1, 10, 1, 1, 1, 1], [[0, 1], [0, 2], [2, 3], [3, 4], [1, 5], [4, 5]]], an: true },
    { args: [4, [1, 1, 1, 1], [[0, 1], [1, 2], [2, 1], [0, 3]]], an: true, moTa: ['Cycle in the middle ⇒ -1', 'Chu trình ở giữa ⇒ -1'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 tasks, a long backbone chain + 100 000 random forward edges (relax-until-stable ⇒ O(n · m))', 'Hiệu năng: 100 000 việc, một chuỗi xương sống dài + 100 000 cạnh tiến ngẫu nhiên (nới tới khi ổn định ⇒ O(n · m))'],
    than: 'var n = 100000, d = [], e = []; for (var i = 0; i < n; i++) d.push(1 + R(10000)); for (var j = n - 1; j > 0; j--) e.push([j - 1, j]); for (var k = 0; k < 100000; k++) { var a = R(n - 1); e.push([a, a + 1 + R(n - 1 - a)]); } var r1 = projectFinish(n, d, e); e.push([n - 1, 0]); return [r1, projectFinish(n, d, e)];',
  }],
  saiMau: [
    { ten: ['Relax every edge until nothing changes', 'Nới mọi cạnh tới khi không đổi'], chiHieuNang: true, ma: 'function projectFinish(n, durations, deps) {\n  var f = durations.slice(), changed = true, rounds = 0;\n  while (changed) { if (++rounds > n + 1) return -1; changed = false; for (var e of deps) { var c = f[e[0]] + durations[e[1]]; if (c > f[e[1]]) { f[e[1]] = c; changed = true; } } }\n  var b = 0; for (var x of f) if (x > b) b = x;\n  return b;\n}\n' },
    { ten: ['No cycle detection', 'Không phát hiện chu trình'], ma: 'function projectFinish(n, durations, deps) {\n  var adj = Array.from({ length: n }, function () { return []; }), ind = new Array(n).fill(0), st = new Array(n).fill(0), q = [], b = 0;\n  for (var e of deps) { adj[e[0]].push(e[1]); ind[e[1]]++; }\n  for (var v = 0; v < n; v++) if (!ind[v]) q.push(v);\n  for (var h = 0; h < q.length; h++) { var u = q[h], f = st[u] + durations[u]; b = Math.max(b, f); for (var w of adj[u]) { st[w] = Math.max(st[w], f); if (--ind[w] === 0) q.push(w); } }\n  return b;\n}\n' },
  ],
});

/* ── 5 (đợt 2). Suy thứ tự chữ cái từ từ điển đã sắp — dựng đồ thị từ cặp kề, Kahn + chọn nhỏ nhất ── */
function alienOrder(words) {
  var present = new Array(26).fill(false), edge = [], indeg = new Array(26).fill(0);
  for (var a = 0; a < 26; a++) edge.push(new Array(26).fill(false));
  for (var i = 0; i < words.length; i++) for (var j = 0; j < words[i].length; j++) present[words[i].charCodeAt(j) - 97] = true;
  for (var w = 0; w + 1 < words.length; w++) {
    var x = words[w], y = words[w + 1], m = Math.min(x.length, y.length), k = 0;
    while (k < m && x[k] === y[k]) k++;
    if (k === m) { if (x.length > y.length) return ''; continue; } // "abc" before "ab" can never be sorted
    var u = x.charCodeAt(k) - 97, v = y.charCodeAt(k) - 97;     // ONLY the first difference tells us anything
    if (!edge[u][v]) { edge[u][v] = true; indeg[v]++; }
  }
  var out = '', total = 0;
  for (var t = 0; t < 26; t++) if (present[t]) total++;
  for (;;) { // Kahn, always taking the smallest available letter ⇒ the lexicographically smallest valid order
    var pick = -1;
    for (var c = 0; c < 26; c++) if (present[c] && indeg[c] === 0) { pick = c; break; }
    if (pick < 0) break;
    present[pick] = false; out += String.fromCharCode(97 + pick);
    for (var d = 0; d < 26; d++) if (edge[pick][d]) indeg[d]--;
  }
  return out.length === total ? out : ''; // letters left over ⇒ a cycle
}
const T5 = bai({
  ten: 'Invented alphabet: recover the letter order from a sorted word list', kho: 'HARD', phut: 40, ham: 'alienOrder',
  kieu: { args: ['string[]'], ra: 'string' },
  en: `<p>For a linguistics club game, a student invented a new order of the lowercase letters and gave you a word list <code>words</code> that is <b>sorted</b> by that order (compared like a dictionary: first different letter decides; a word comes before any longer word it is a prefix of).</p>
<p>Write <code>alienOrder(words)</code> returning an order of <b>all letters that appear</b> in the words that is consistent with the list. If several orders are consistent, return the <b>alphabetically smallest</b> one (in normal a–z order) — e.g. letters with no constraint come out as a, b, c… If the list cannot be sorted in any order (a contradiction, or a word before its own prefix), return <code>""</code>.</p>
<p>Equivalent LeetCode pattern: <i>Alien Dictionary</i> (with a deterministic tie-break). Only <b>adjacent</b> words give information, and only at their first differing letter.</p>`,
  vi: `<p>Trong trò chơi của CLB ngôn ngữ học, một sinh viên nghĩ ra thứ tự mới cho các chữ thường và đưa bạn danh sách từ <code>words</code> đã <b>sắp</b> theo thứ tự đó (so như từ điển: chữ khác nhau đầu tiên quyết định; một từ đứng trước mọi từ dài hơn mà nó là tiền tố).</p>
<p>Viết <code>alienOrder(words)</code> trả về một thứ tự của <b>mọi chữ xuất hiện</b> trong các từ, khớp với danh sách. Nếu nhiều thứ tự cùng khớp, trả thứ tự <b>nhỏ nhất theo a–z thông thường</b> — ví dụ các chữ không bị ràng buộc ra theo a, b, c… Nếu danh sách không thể là đã sắp theo bất kỳ thứ tự nào (mâu thuẫn, hoặc một từ đứng trước chính tiền tố của nó), trả <code>""</code>.</p>
<p>Tương đương dạng LeetCode: <i>Alien Dictionary</i> (có luật chọn xác định). Chỉ các từ <b>kề nhau</b> cho thông tin, và chỉ ở chữ khác nhau đầu tiên.</p>`,
  dauVao: ['words — array of lowercase strings.', 'words — mảng chuỗi chữ thường.'],
  dauRa: ['string — the smallest consistent order, or "".', 'string — thứ tự khớp nhỏ nhất, hoặc "".'],
  rangBuoc: [['1 ≤ words.length ≤ 10 000; total length ≤ 100 000.', '1 ≤ words.length ≤ 10 000; tổng độ dài ≤ 100 000.']],
  goiY: [
    ['For each adjacent pair, find the first position where they differ: that gives one edge <code>x[k] → y[k]</code>. If one word is a prefix of the other, the shorter must come first — otherwise the input is invalid.', 'Với mỗi cặp kề nhau, tìm vị trí khác nhau đầu tiên: nó cho một cạnh <code>x[k] → y[k]</code>. Nếu từ này là tiền tố của từ kia thì từ ngắn phải đứng trước — không thì đầu vào không hợp lệ.'],
    ['Topological sort of the letters with Kahn\'s algorithm, always taking the smallest available letter (26 letters ⇒ a simple scan is enough). Letters left over mean a cycle.', 'Sắp tô-pô các chữ bằng Kahn, luôn lấy chữ nhỏ nhất đang sẵn sàng (26 chữ ⇒ quét đơn giản là đủ). Còn chữ thừa nghĩa là có chu trình.'],
  ],
  loi: [
    ['Adding edges for every position of a pair, not only the first difference: letters after the first difference say nothing.', 'Thêm cạnh cho mọi vị trí của một cặp, không chỉ chỗ khác đầu tiên: các chữ sau chỗ khác đầu tiên không nói lên gì.'],
    ['Missing the prefix check: <code>["abc", "ab"]</code> is impossible.', 'Thiếu kiểm tiền tố: <code>["abc", "ab"]</code> là không thể.'],
    ['Forgetting letters that appear but have no edges — they must still be in the answer.', 'Quên các chữ có xuất hiện nhưng không có cạnh — chúng vẫn phải có trong đáp án.'],
    ['DFS-based topological order: valid, but not the smallest one the statement asks for.', 'Thứ tự tô-pô kiểu DFS: hợp lệ, nhưng không phải thứ tự nhỏ nhất đề yêu cầu.'],
  ],
  gt: ['A sorted list implies exactly the constraints from adjacent pairs at their first difference (constraints between non-adjacent words follow by transitivity), plus the prefix rule. An order is consistent iff it is a topological order of that letter graph. Kahn\'s algorithm finds one iff the graph is acyclic; always choosing the smallest available letter yields the lexicographically smallest topological order (the standard exchange argument: any smaller first letter would have to be available). Building the graph is O(total length); the Kahn loop is O(26²).', 'Một danh sách đã sắp cho ra đúng các ràng buộc từ các cặp kề tại chỗ khác đầu tiên (ràng buộc giữa các từ không kề suy ra bằng bắc cầu), cộng luật tiền tố. Một thứ tự là khớp khi và chỉ khi nó là thứ tự tô-pô của đồ thị chữ đó. Kahn tìm được một thứ tự khi và chỉ khi đồ thị không có chu trình; luôn chọn chữ nhỏ nhất đang sẵn sàng cho thứ tự tô-pô nhỏ nhất theo từ điển (lập luận hoán đổi chuẩn: bất kỳ chữ đầu nhỏ hơn nào cũng phải đang sẵn sàng). Dựng đồ thị O(tổng độ dài); vòng Kahn O(26²).'],
  kn: ['topological sort', 'graph construction', 'lexicographically smallest order'],
  tns: [tn('alien dictionary', 'từ điển người ngoài hành tinh'), tn('first difference', 'chỗ khác nhau đầu tiên'), tn('transitivity', 'tính bắc cầu'), tn('Kahn\'s algorithm', 'thuật toán Kahn')],
  dau: `/**
 * words: string[] sorted by an unknown letter order
 * returns the alphabetically smallest consistent order of all letters that appear, or ""
 */
function alienOrder(words) {
  // Write your solution here
  return '';
}
`,
  giai: '// Reference solution — edges from the first difference of adjacent words, prefix check, Kahn taking the smallest letter.\n' + nguon(alienOrder),
  cases: [
    { args: [['wrt', 'wrf', 'er', 'ett', 'rftt']], moTa: ['t<f, w<e, r<t, e<r ⇒ "wertf"', 't<f, w<e, r<t, e<r ⇒ "wertf"'] },
    { args: [['z', 'x', 'z']], moTa: ['z<x and x<z ⇒ ""', 'z<x và x<z ⇒ ""'] },
    { args: [['abc', 'ab']], moTa: ['Word before its prefix ⇒ ""', 'Từ đứng trước tiền tố của nó ⇒ ""'] },
    { args: [['z']], an: true },
    { args: [['ba', 'bc', 'ac', 'cab']], an: true },
    { args: [['cab', 'cab', 'cabd']], an: true, moTa: ['No information ⇒ alphabetical', 'Không có thông tin ⇒ theo a–z'] },
    { args: [['qx', 'qy', 'p']], an: true, moTa: ['Only x<y and q<p; the rest free', 'Chỉ x<y và q<p; còn lại tự do'] },
    { args: [['ab', 'adc']], an: true, moTa: ['Letters after the first difference say nothing', 'Chữ sau chỗ khác đầu tiên không nói gì'] },
    { args: [['a', 'b', 'ca', 'cc']], an: true },
  ],
  saiMau: [
    { ten: ['No prefix check', 'Không kiểm tiền tố'], ma: 'function alienOrder(words) {\n  var pres = {}, edge = {}, ind = {};\n  for (var w of words) for (var ch of w) { pres[ch] = true; ind[ch] = ind[ch] || 0; }\n  for (var i = 0; i + 1 < words.length; i++) { var x = words[i], y = words[i + 1]; for (var k = 0; k < Math.min(x.length, y.length); k++) if (x[k] !== y[k]) { var key = x[k] + y[k]; if (!edge[key]) { edge[key] = 1; ind[y[k]]++; } break; } }\n  var out = "", left = Object.keys(pres).sort();\n  while (left.length) { var p = left.find(function (c) { return ind[c] === 0; }); if (!p) return ""; out += p; left = left.filter(function (c) { return c !== p; }); for (var c of left) if (edge[p + c]) ind[c]--; }\n  return out;\n}\n' },
    { ten: ['Edges from every differing position', 'Cạnh từ mọi vị trí khác nhau'], ma: 'function alienOrder(words) {\n  var pres = {}, edge = {}, ind = {};\n  for (var w of words) for (var ch of w) { pres[ch] = true; ind[ch] = ind[ch] || 0; }\n  for (var i = 0; i + 1 < words.length; i++) { var x = words[i], y = words[i + 1], m = Math.min(x.length, y.length), same = true; for (var k = 0; k < m; k++) if (x[k] !== y[k]) { same = false; var key = x[k] + y[k]; if (!edge[key]) { edge[key] = 1; ind[y[k]]++; } } if (same && x.length > y.length) return ""; }\n  var out = "", left = Object.keys(pres).sort();\n  while (left.length) { var p = left.find(function (c) { return ind[c] === 0; }); if (!p) return ""; out += p; left = left.filter(function (c) { return c !== p; }); for (var c of left) if (edge[p + c]) ind[c]--; }\n  return out;\n}\n' },
  ],
});

export default mod('dsa-7-3-topo', '7.3 Topological sort: verify, layer, order', [T1, T2, T3, T4, T5]);
