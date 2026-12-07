/** Coding Interview Prep · 8.1 — Khuôn quay lui: chọn → đi tiếp → bỏ chọn; liệt kê theo thứ tự xác định, cắt nhánh theo ngân sách, kiểm ràng buộc sớm. Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Tích Descartes bằng quay lui: các mật khẩu ứng viên ── */
function passwordCandidates(slots) {
  var out = [], path = [];
  function go(i) {
    if (i === slots.length) { out.push(path.join('')); return; } // a full candidate: COPY it out (join makes a new string)
    for (var c = 0; c < slots[i].length; c++) {
      path.push(slots[i][c]); // choose
      go(i + 1);              // explore
      path.pop();             // un-choose — the next option starts from the same prefix
    }
  }
  go(0);
  return out;
}
const B1 = bai({
  ten: 'Forgot my password: every candidate from what I remember', kho: 'EASY', phut: 15, ham: 'passwordCandidates', kieu: '(string[] slots) -> string[]',
  en: `<p>A student locked out of the FAP portal remembers their password only partly: for each position they remember a few possible characters — "the first letter was <code>c</code> or <code>C</code>, then <code>@</code> or <code>a</code>, …". <code>slots[i]</code> is a string listing the possible characters of position <code>i</code>, in the order the student wants to try them.</p>
<p>Write <code>passwordCandidates(slots)</code> returning every candidate password, in the order a person would try them: first character varies slowest, last character fastest, and within a position characters keep the order given in <code>slots[i]</code>.</p>
<p>With no positions at all there is exactly one candidate, the empty string. If some position has no possible character, there is no candidate.</p>`,
  vi: `<p>Một sinh viên bị khoá khỏi cổng FAP chỉ nhớ mật khẩu lờ mờ: với mỗi vị trí bạn ấy nhớ vài ký tự có thể — "chữ đầu là <code>c</code> hoặc <code>C</code>, rồi <code>@</code> hoặc <code>a</code>, …". <code>slots[i]</code> là chuỗi liệt kê các ký tự có thể của vị trí <code>i</code>, theo thứ tự bạn ấy muốn thử.</p>
<p>Viết <code>passwordCandidates(slots)</code> trả về mọi mật khẩu ứng viên, theo thứ tự một người sẽ thử: ký tự đầu đổi chậm nhất, ký tự cuối đổi nhanh nhất, và trong một vị trí các ký tự giữ đúng thứ tự cho trong <code>slots[i]</code>.</p>
<p>Không có vị trí nào thì có đúng một ứng viên là chuỗi rỗng. Nếu một vị trí không có ký tự nào thì không có ứng viên nào.</p>`,
  dauVao: ['slots — array of strings (possible characters of each position).', 'slots — mảng chuỗi (các ký tự có thể của từng vị trí).'],
  dauRa: ['string[] — candidates in trial order.', 'string[] — các ứng viên theo thứ tự thử.'],
  rangBuoc: [['0 ≤ slots.length ≤ 12; the number of candidates is at most 20 000.', '0 ≤ slots.length ≤ 12; số ứng viên tối đa 20 000.'], ['Output-sized work is unavoidable: O(product · length).', 'Khối lượng bằng kích thước đầu ra là không tránh được: O(tích · độ dài).']],
  goiY: [
    ['Draw the decision tree: level i chooses the character of position i. Every leaf is one candidate, and a left-to-right walk of the leaves is exactly the trial order.', 'Vẽ cây quyết định: tầng i chọn ký tự cho vị trí i. Mỗi lá là một ứng viên, và đi các lá từ trái sang phải đúng là thứ tự thử.'],
    ['Template: <code>go(i)</code> — if <code>i === slots.length</code> record a COPY of the path; otherwise for each character: push, <code>go(i + 1)</code>, pop.', 'Khuôn: <code>go(i)</code> — nếu <code>i === slots.length</code> thì ghi một BẢN SAO của đường đi; ngược lại với mỗi ký tự: push, <code>go(i + 1)</code>, pop.'],
  ],
  loi: [
    ['Forgetting <code>path.pop()</code> (un-choose): the second option is appended after the first instead of replacing it, so candidates get longer and longer.', 'Quên <code>path.pop()</code> (bỏ chọn): lựa chọn thứ hai bị nối sau lựa chọn thứ nhất thay vì thay nó, nên ứng viên dài dần ra.'],
    ['Pushing the <code>path</code> array itself into the result: every entry is the same array, which is empty at the end.', 'Đẩy chính mảng <code>path</code> vào kết quả: mọi phần tử là cùng một mảng, cuối cùng nó rỗng.'],
    ['Returning <code>[]</code> for <code>slots = []</code>: the empty product has one element, the empty string.', 'Trả <code>[]</code> khi <code>slots = []</code>: tích rỗng có một phần tử là chuỗi rỗng.'],
  ],
  gt: ['This is the backtracking template in its purest form — no pruning, every branch is a valid answer. The recursion tree has one level per position and the leaves appear left to right in exactly the trial order, so no sorting is needed. Work: one node per prefix, and each leaf costs O(length) to copy ⇒ O(P · L) time where P is the number of candidates, O(L) extra stack depth. The base case <code>i === slots.length</code> handles both special inputs for free: zero slots gives one empty candidate, and an empty slot gives a loop with no iterations, so nothing is recorded.', 'Đây là khuôn quay lui ở dạng thuần nhất — không cắt nhánh, nhánh nào cũng là đáp án. Cây đệ quy có một tầng cho mỗi vị trí và các lá hiện ra từ trái sang phải đúng thứ tự thử, nên không cần sắp xếp. Khối lượng: một nút cho mỗi tiền tố, mỗi lá tốn O(độ dài) để chép ⇒ O(P · L) thời gian với P là số ứng viên, độ sâu ngăn xếp O(L). Ca cơ sở <code>i === slots.length</code> lo luôn hai đầu vào đặc biệt: không vị trí nào cho một ứng viên rỗng, còn vị trí rỗng cho vòng lặp không chạy lần nào nên không ghi gì.'],
  kn: ['backtracking', 'cartesian product', 'decision tree'],
  tns: [tn('backtracking', 'quay lui'), tn('choose / explore / un-choose', 'chọn / đi tiếp / bỏ chọn'), tn('decision tree', 'cây quyết định'), tn('cartesian product', 'tích Descartes')],
  dau: `/**
 * slots: string[] — possible characters of each position
 * returns every candidate password in trial order
 */
function passwordCandidates(slots) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — the backtracking template: choose, explore, un-choose.\n' + nguon(passwordCandidates),
  cases: [
    { args: [['cC', '@a', 't']], moTa: ['c@t, cat, C@t, Cat', 'c@t, cat, C@t, Cat'] },
    { args: [['01', '01', '01']], moTa: ['All 3-bit strings in counting order', 'Mọi chuỗi 3 bit theo thứ tự đếm'] },
    { args: [[]], moTa: ['No positions ⇒ [""]', 'Không vị trí nào ⇒ [""]'] },
    { args: [['ab', '', 'c']], an: true, moTa: ['An empty position ⇒ []', 'Một vị trí rỗng ⇒ []'] },
    { args: [['x']], an: true },
    { args: [['ba', 'dc']], an: true, moTa: ['Keep the given order, do not sort', 'Giữ thứ tự cho sẵn, không sắp lại'] },
    { args: [['Hh', 'e3', 'l1', 'l1', 'o0']], an: true },
  ],
  saiMau: [
    { ten: ['No un-choose (path grows forever)', 'Không bỏ chọn (đường đi dài mãi)'], ma: 'function passwordCandidates(slots) {\n  var out = [], path = [];\n  function go(i) {\n    if (i === slots.length) { out.push(path.join("")); return; }\n    for (var ch of slots[i]) { path.push(ch); go(i + 1); }\n  }\n  go(0);\n  return out;\n}\n' },
  ],
});

/* ── 2. Mọi đường đi đơn trong ngân sách — cắt nhánh khi vượt ngân sách ── */
function routesWithinBudget(n, roads, from, to, budget) {
  var adj = [];
  for (var i = 0; i < n; i++) adj.push([]);
  for (var e = 0; e < roads.length; e++) { adj[roads[e][0]].push([roads[e][1], roads[e][2]]); adj[roads[e][1]].push([roads[e][0], roads[e][2]]); }
  for (var j = 0; j < n; j++) adj[j].sort(function (a, b) { return a[0] - b[0]; }); // smaller neighbour first ⇒ paths come out in lexicographic order
  var out = [], path = [from], onPath = new Uint8Array(n);
  onPath[from] = 1;
  function go(u, cost) {
    if (u === to) { out.push(path.slice()); return; } // a route ends the first time it reaches `to`
    for (var k = 0; k < adj[u].length; k++) {
      var v = adj[u][k][0], w = adj[u][k][1];
      if (onPath[v] || cost + w > budget) continue; // PRUNE: costs are positive, so an over-budget prefix can never recover
      onPath[v] = 1; path.push(v);   // choose
      go(v, cost + w);               // explore
      path.pop(); onPath[v] = 0;     // un-choose
    }
  }
  go(from, 0);
  return out;
}
const B2 = bai({
  ten: 'Campus tour: every route that fits the time budget', kho: 'MEDIUM', phut: 25, ham: 'routesWithinBudget', kieu: '(int n, int[][] roads, int source, int target, int budget) -> int[][]',
  en: `<p>The open-day team plans guided tours. The campus has <code>n</code> spots <code>0 … n−1</code>; <code>roads</code> lists walkways <code>[a, b, minutes]</code> (two-way, at most one walkway per pair, minutes ≥ 1). A tour starts at <code>from</code>, ends at <code>to</code>, never visits a spot twice, and must take <b>at most</b> <code>budget</code> minutes in total.</p>
<p>Write <code>routesWithinBudget(n, roads, from, to, budget)</code> returning every such tour as an array of spots, sorted lexicographically (compare spot numbers left to right). A tour ends the moment it reaches <code>to</code>. If <code>from === to</code> the only tour is <code>[from]</code>.</p>
<p>The large check is a 7 × 7 grid of spots with 1-minute walkways: it has over 500 million simple routes corner to corner, but fewer than a thousand fit the budget — you must stop exploring a route as soon as it goes over budget.</p>`,
  vi: `<p>Ban tổ chức ngày hội tuyển sinh lên kế hoạch các tour dẫn khách. Khuôn viên có <code>n</code> điểm <code>0 … n−1</code>; <code>roads</code> liệt kê lối đi <code>[a, b, phút]</code> (hai chiều, mỗi cặp tối đa một lối, phút ≥ 1). Một tour bắt đầu ở <code>from</code>, kết thúc ở <code>to</code>, không ghé điểm nào hai lần, và tổng thời gian <b>không quá</b> <code>budget</code> phút.</p>
<p>Viết <code>routesWithinBudget(n, roads, from, to, budget)</code> trả về mọi tour như vậy dạng mảng điểm, sắp theo thứ tự từ điển (so số hiệu điểm từ trái sang phải). Tour kết thúc ngay khi chạm <code>to</code>. Nếu <code>from === to</code> thì tour duy nhất là <code>[from]</code>.</p>
<p>Kiểm lớn là lưới 7 × 7 điểm với lối đi 1 phút: từ góc này tới góc kia có hơn 500 triệu đường đi đơn, nhưng chưa tới một nghìn đường vừa ngân sách — bạn phải dừng khám phá một đường ngay khi nó vượt ngân sách.</p>`,
  dauVao: ['n; roads — array of [a, b, minutes]; from, to — spots; budget — minutes.', 'n; roads — mảng [a, b, phút]; from, to — điểm; budget — số phút.'],
  dauRa: ['number[][] — tours in lexicographic order.', 'number[][] — các tour theo thứ tự từ điển.'],
  rangBuoc: [['1 ≤ n ≤ 60; 0 ≤ roads.length ≤ 200; 1 ≤ minutes ≤ 100; the answer has at most 5 000 tours.', '1 ≤ n ≤ 60; 0 ≤ roads.length ≤ 200; 1 ≤ phút ≤ 100; đáp án tối đa 5 000 tour.'], ['Enumerating all simple paths and filtering at the end is NOT feasible.', 'Liệt kê mọi đường đi đơn rồi lọc ở cuối là KHÔNG khả thi.']],
  goiY: [
    ['Backtracking over paths: the state is (current spot, minutes so far, set of spots on the path). Choose a neighbour, explore, then remove it from the path again.', 'Quay lui trên đường đi: trạng thái là (điểm hiện tại, số phút đã đi, tập điểm trên đường). Chọn một hàng xóm, đi tiếp, rồi gỡ nó khỏi đường đi.'],
    ['Minutes are positive, so a prefix that is already over budget can only get worse: skip that neighbour before recursing. That single check is what makes the 7 × 7 grid fast.', 'Số phút luôn dương, nên một tiền tố đã vượt ngân sách chỉ có tệ hơn: bỏ qua hàng xóm đó trước khi đệ quy. Một phép kiểm ấy là thứ làm lưới 7 × 7 chạy nhanh.'],
    ['Visit neighbours in increasing order and the tours come out already sorted — no final sort needed (but sorting is also acceptable).', 'Thăm hàng xóm theo thứ tự tăng dần thì các tour ra sẵn đã sắp — không cần sắp ở cuối (sắp cũng được).'],
  ],
  loi: [
    ['Checking the budget only when reaching <code>to</code>: correct on small maps, but it walks through all 575 million simple paths of the grid ⇒ out of time.', 'Chỉ kiểm ngân sách khi chạm <code>to</code>: đúng với bản đồ nhỏ, nhưng phải đi hết 575 triệu đường đi đơn của lưới ⇒ hết giờ.'],
    ['Forgetting to unmark a spot after returning (un-choose): later routes can no longer pass through it, so tours go missing.', 'Quên bỏ đánh dấu một điểm khi quay về (bỏ chọn): các đường sau không đi qua nó được nữa, nên mất tour.'],
    ['Continuing past <code>to</code> and coming back: a tour must end the first time it reaches <code>to</code>.', 'Đi tiếp qua <code>to</code> rồi vòng lại: tour phải kết thúc ngay lần đầu chạm <code>to</code>.'],
  ],
  gt: ['Every tour is a root-to-leaf path in the backtracking tree, so the tree contains them all; pruning removes only subtrees whose prefix already exceeds the budget, and since every walkway costs ≥ 1 minute no tour below such a prefix can fit — the answer set is unchanged. The cost is the number of prefixes that fit the budget (times the degree), not the number of simple paths: on the 7 × 7 grid with budget 13 that is tens of thousands of prefixes instead of 5.7·10⁸ paths. Exploring neighbours in increasing order is a preorder walk, which lists root-to-leaf paths lexicographically.', 'Mỗi tour là một đường từ gốc tới lá của cây quay lui, nên cây chứa đủ chúng; cắt nhánh chỉ bỏ những cây con có tiền tố đã vượt ngân sách, và vì lối nào cũng tốn ≥ 1 phút nên không tour nào bên dưới tiền tố đó vừa — tập đáp án không đổi. Chi phí là số tiền tố còn vừa ngân sách (nhân bậc của nút), không phải số đường đi đơn: ở lưới 7 × 7 với ngân sách 13 đó là vài chục nghìn tiền tố thay vì 5,7·10⁸ đường. Thăm hàng xóm theo thứ tự tăng là duyệt tiền thứ tự, liệt kê các đường gốc–lá theo thứ tự từ điển.'],
  kn: ['backtracking', 'pruning', 'simple paths'],
  tns: [tn('pruning', 'cắt nhánh', 'bỏ cả cây con khi biết chắc nó không chứa đáp án.'), tn('simple path', 'đường đi đơn', 'không qua đỉnh nào hai lần.'), tn('budget', 'ngân sách'), tn('lexicographic order', 'thứ tự từ điển')],
  dau: `/**
 * n: number, roads: [a, b, minutes][], from: number, to: number, budget: number
 * returns every simple route from -> to with total minutes <= budget, sorted lexicographically
 */
function routesWithinBudget(n, roads, from, to, budget) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — backtracking over simple paths, pruned as soon as the budget is exceeded.\n' + nguon(routesWithinBudget),
  cases: [
    { args: [4, [[0, 1, 5], [1, 3, 5], [0, 2, 3], [2, 3, 3], [1, 2, 1]], 0, 3, 10], moTa: ['Four routes fit in 10 minutes', 'Bốn tour vừa 10 phút'] },
    { args: [4, [[0, 1, 5], [1, 3, 5], [0, 2, 3], [2, 3, 3], [1, 2, 1]], 0, 3, 6], moTa: ['Only 0-2-3 fits in 6 minutes', 'Chỉ 0-2-3 vừa 6 phút'] },
    { args: [3, [[0, 1, 1]], 0, 2, 50], moTa: ['Unreachable ⇒ []', 'Không tới được ⇒ []'] },
    { args: [2, [[0, 1, 4]], 1, 1, 0], an: true, moTa: ['from === to ⇒ [[from]]', 'from === to ⇒ [[from]]'] },
    { args: [5, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [0, 4, 4], [1, 3, 2]], 0, 4, 4], an: true, moTa: ['Exactly on budget counts', 'Đúng bằng ngân sách vẫn tính'] },
    { args: [5, [[0, 1, 2], [1, 2, 2], [2, 0, 2], [2, 3, 1], [3, 4, 1], [1, 4, 9]], 0, 4, 20], an: true, moTa: ['A cycle near the start must not be walked twice', 'Chu trình gần điểm đầu không được đi hai lần'] },
    { args: [6, [[0, 5, 1], [0, 1, 1], [1, 5, 1], [1, 2, 1], [2, 5, 1], [5, 3, 1]], 0, 5, 3], an: true, moTa: ['A route stops at `to`, it does not pass through it', 'Tour dừng ở `to`, không đi xuyên qua'] },
  ],
  perf: [{
    moTa: ['Performance: 7 × 7 grid, corner to corner, budget 13 minutes ⇒ 924 tours (no pruning = 5.7·10⁸ paths ⇒ times out)', 'Hiệu năng: lưới 7 × 7, góc tới góc, ngân sách 13 phút ⇒ 924 tour (không cắt nhánh = 5,7·10⁸ đường ⇒ hết giờ)'],
    than: 'var S = 7, roads = []; for (var r = 0; r < S; r++) for (var c = 0; c < S; c++) { var id = r * S + c; if (c + 1 < S) roads.push([id, id + 1, 1]); if (r + 1 < S) roads.push([id, id + S, 1]); } var t = routesWithinBudget(S * S, roads, 0, S * S - 1, 13); return { count: t.length, first: t[0], last: t[t.length - 1] };',
  }],
  saiMau: [
    { ten: ['No pruning: enumerate every simple path, filter by budget at the end', 'Không cắt nhánh: liệt kê mọi đường đi đơn, lọc ngân sách ở cuối'], chiHieuNang: true, ma: 'function routesWithinBudget(n, roads, from, to, budget) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  for (var e of roads) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); }\n  adj.forEach(function (l) { l.sort(function (a, b) { return a[0] - b[0]; }); });\n  var out = [], path = [from], on = new Uint8Array(n); on[from] = 1;\n  function go(u, cost) {\n    if (u === to) { if (cost <= budget) out.push(path.slice()); return; }\n    for (var x of adj[u]) { if (on[x[0]]) continue; on[x[0]] = 1; path.push(x[0]); go(x[0], cost + x[1]); path.pop(); on[x[0]] = 0; }\n  }\n  go(from, 0);\n  return out;\n}\n' },
    { ten: ['Spots never unmarked (no un-choose)', 'Không bỏ đánh dấu điểm (thiếu bỏ chọn)'], ma: 'function routesWithinBudget(n, roads, from, to, budget) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  for (var e of roads) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); }\n  adj.forEach(function (l) { l.sort(function (a, b) { return a[0] - b[0]; }); });\n  var out = [], path = [from], on = new Uint8Array(n); on[from] = 1;\n  function go(u, cost) {\n    if (u === to) { out.push(path.slice()); return; }\n    for (var x of adj[u]) { if (on[x[0]] || cost + x[1] > budget) continue; on[x[0]] = 1; path.push(x[0]); go(x[0], cost + x[1]); path.pop(); }\n  }\n  go(from, 0);\n  return out;\n}\n' },
  ],
});

/* ── 3. Xếp lịch thi: phép gán nhỏ nhất theo từ điển, kiểm xung đột NGAY khi chọn ── */
function examSlots(n, conflicts, k) {
  var adj = [];
  for (var i = 0; i < n; i++) adj.push([]);
  for (var e = 0; e < conflicts.length; e++) { adj[conflicts[e][0]].push(conflicts[e][1]); adj[conflicts[e][1]].push(conflicts[e][0]); }
  var slot = new Array(n).fill(-1);
  function ok(x, s) { // is slot s free of conflicts with the exams ALREADY placed?
    for (var t = 0; t < adj[x].length; t++) if (slot[adj[x][t]] === s) return false;
    return true;
  }
  function go(x) {
    if (x === n) return true; // every exam placed
    for (var s = 0; s < k; s++) {
      if (!ok(x, s)) continue; // prune immediately — do not build a full timetable to find out
      slot[x] = s;               // choose
      if (go(x + 1)) return true; // the first complete assignment in this order is the smallest one
      slot[x] = -1;              // un-choose
    }
    return false;
  }
  return go(0) ? slot : [];
}
const B3 = bai({
  ten: 'Exam timetable: the earliest-slot assignment with no clashes', kho: 'HARD', phut: 35, ham: 'examSlots', kieu: '(int n, int[][] conflicts, int k) -> int[]',
  en: `<p>The exam office must place <code>n</code> exams (<code>0 … n−1</code>) into <code>k</code> time slots (<code>0 … k−1</code>). Each pair <code>[a, b]</code> in <code>conflicts</code> means some student sits both exams, so they must be in <b>different</b> slots.</p>
<p>Write <code>examSlots(n, conflicts, k)</code> returning an array <code>slot</code> of length n, or <code>[]</code> if no clash-free timetable exists. When several timetables work, return the <b>lexicographically smallest</b> one: exam 0 gets the smallest slot that still allows a complete timetable, then exam 1, and so on.</p>
<p>The large checks have 40 exams and 3 slots: 3⁴⁰ ≈ 1.2·10¹⁹ complete timetables. You must reject a slot the moment it clashes with an exam already placed.</p>`,
  vi: `<p>Phòng khảo thí phải xếp <code>n</code> môn thi (<code>0 … n−1</code>) vào <code>k</code> ca (<code>0 … k−1</code>). Mỗi cặp <code>[a, b]</code> trong <code>conflicts</code> nghĩa là có sinh viên thi cả hai môn, nên chúng phải ở các ca <b>khác nhau</b>.</p>
<p>Viết <code>examSlots(n, conflicts, k)</code> trả về mảng <code>slot</code> dài n, hoặc <code>[]</code> nếu không có lịch nào không trùng. Khi có nhiều lịch hợp lệ, trả lịch <b>nhỏ nhất theo từ điển</b>: môn 0 nhận ca nhỏ nhất mà vẫn còn xếp trọn được, rồi tới môn 1, cứ thế.</p>
<p>Các kiểm lớn có 40 môn và 3 ca: 3⁴⁰ ≈ 1,2·10¹⁹ lịch đầy đủ. Bạn phải loại một ca ngay khi nó trùng với môn đã xếp.</p>`,
  dauVao: ['n — exams; conflicts — array of [a, b] (a ≠ b); k — slots (≥ 1).', 'n — số môn; conflicts — mảng [a, b] (a ≠ b); k — số ca (≥ 1).'],
  dauRa: ['number[] — slot of each exam, or [].', 'number[] — ca của từng môn, hoặc [].'],
  rangBuoc: [['0 ≤ n ≤ 40; 0 ≤ conflicts.length ≤ 200; 1 ≤ k ≤ 5.', '0 ≤ n ≤ 40; 0 ≤ conflicts.length ≤ 200; 1 ≤ k ≤ 5.'], ['The tests are built so that backtracking with an immediate clash check finishes fast; generating whole timetables first does not.', 'Bộ kiểm được dựng để quay lui có kiểm trùng ngay lập tức chạy nhanh; sinh cả lịch rồi mới kiểm thì không.']],
  goiY: [
    ['Decide exams in order 0, 1, 2, … and try slots 0, 1, …, k−1 for each. Because of this order, the FIRST complete timetable you reach is the lexicographically smallest — return immediately.', 'Quyết định các môn theo thứ tự 0, 1, 2, … và thử ca 0, 1, …, k−1 cho mỗi môn. Nhờ thứ tự này, lịch đầy đủ ĐẦU TIÊN bạn chạm tới chính là lịch nhỏ nhất theo từ điển — trả về ngay.'],
    ['Before placing exam x in slot s, check only x\'s neighbours that are already placed. A clash means the whole subtree is dead: skip s.', 'Trước khi đặt môn x vào ca s, chỉ cần kiểm các hàng xóm của x đã được xếp. Trùng nghĩa là cả cây con đã chết: bỏ qua s.'],
    ['Let <code>go(x)</code> return true/false so success can stop the search, and reset <code>slot[x]</code> when you back out.', 'Cho <code>go(x)</code> trả true/false để thành công thì dừng tìm, và đặt lại <code>slot[x]</code> khi lùi ra.'],
  ],
  loi: [
    ['Building every complete timetable and checking clashes at the end: right answers for tiny inputs, k^n work — the 40-exam checks never finish.', 'Dựng mọi lịch đầy đủ rồi mới kiểm trùng: đúng với đầu vào tí hon, khối lượng k^n — kiểm 40 môn không bao giờ xong.'],
    ['Not stopping at the first complete timetable: the search continues through the whole tree (and may overwrite the answer with a larger one).', 'Không dừng ở lịch đầy đủ đầu tiên: việc tìm chạy tiếp hết cây (và có thể ghi đè đáp án bằng lịch lớn hơn).'],
    ['Greedy without backtracking ("give each exam its smallest free slot"): sometimes it paints itself into a corner and reports [] although a timetable exists.', 'Tham lam không quay lui ("cho mỗi môn ca trống nhỏ nhất"): có lúc tự dồn mình vào góc và báo [] dù có lịch.'],
  ],
  gt: ['This is graph colouring by backtracking. Trying exams in index order and slots in increasing order visits complete assignments in lexicographic order, so the first one found is the answer and we stop. The clash check at choice time prunes every subtree that contains a conflict between placed exams, which is what makes the 40-exam instances fast (an impossible clique at the start is rejected after a handful of nodes); without it the search is k^n leaves. Worst case remains exponential — colouring is NP-hard — which is why interviewers ask about pruning, not about a polynomial algorithm. Memory: O(n + conflicts).', 'Đây là tô màu đồ thị bằng quay lui. Thử môn theo chỉ số và ca theo thứ tự tăng thì các phép gán đầy đủ hiện ra theo thứ tự từ điển, nên phép đầu tiên tìm thấy là đáp án và ta dừng. Phép kiểm trùng lúc chọn cắt mọi cây con chứa xung đột giữa các môn đã xếp — đó là thứ làm các ca 40 môn chạy nhanh (một clique không thể xếp ở đầu bị loại sau vài nút); không có nó việc tìm là k^n lá. Trường hợp xấu nhất vẫn là hàm mũ — tô màu là NP-khó — nên người phỏng vấn hỏi về cắt nhánh chứ không đòi thuật toán đa thức. Bộ nhớ: O(n + conflicts).'],
  kn: ['backtracking', 'graph colouring', 'constraint satisfaction'],
  tns: [tn('graph colouring', 'tô màu đồ thị'), tn('constraint', 'ràng buộc'), tn('clique', 'clique — nhóm đỉnh đôi một kề nhau'), tn('NP-hard', 'NP-khó', 'chưa ai biết thuật toán đa thức.')],
  dau: `/**
 * n: number of exams, conflicts: [a, b][], k: number of slots
 * returns the lexicographically smallest clash-free slot array, or [] if impossible
 */
function examSlots(n, conflicts, k) {
  // Write your solution here
  return new Array(n).fill(0);
}
`,
  giai: '// Reference solution — backtracking in index order, clash check at choice time, stop at the first full timetable.\n' + nguon(examSlots),
  cases: [
    { args: [3, [[0, 1], [1, 2]], 2], moTa: ['A path of 3 exams, 2 slots ⇒ [0, 1, 0]', 'Chuỗi 3 môn, 2 ca ⇒ [0, 1, 0]'] },
    { args: [3, [[0, 1], [1, 2], [0, 2]], 2], moTa: ['Triangle, 2 slots ⇒ []', 'Tam giác, 2 ca ⇒ []'] },
    { args: [4, [], 1], moTa: ['No conflicts ⇒ everything in slot 0', 'Không xung đột ⇒ tất cả ca 0'] },
    { args: [0, [], 3], an: true },
    { args: [5, [[0, 1], [0, 2], [3, 4], [1, 3], [2, 4], [1, 2]], 3], an: true },
    { args: [6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3]], 3], an: true },
    { args: [6, [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]], 2], an: true, moTa: ['Complete bipartite ⇒ two slots suffice', 'Hai phía đầy đủ ⇒ hai ca là đủ'] },
    { args: [7, [[0, 4], [1, 4], [2, 4], [3, 4], [0, 1], [2, 3], [5, 6], [4, 5], [1, 2]], 3], an: true },
    { args: [6, [[0, 2], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5]], 3], an: true, moTa: ['Greedy smallest-free-slot gets stuck at exam 5, backtracking does not', 'Tham lam ca trống nhỏ nhất kẹt ở môn 5, quay lui thì không'] },
  ],
  perf: [{
    moTa: ['Performance: 40 exams, 3 slots — a solvable sparse timetable and an impossible one (4 mutually clashing exams at the start). k^n enumeration times out', 'Hiệu năng: 40 môn, 3 ca — một lịch thưa xếp được và một lịch không thể (4 môn đầu trùng đôi một). Liệt kê k^n hết giờ'],
    than: 'var n = 40, col = [], c1 = []; for (var i = 0; i < n; i++) col.push(R(3)); for (var e = 0; e < 70; e++) { var a = R(n), b = R(n); if (a !== b && col[a] !== col[b]) c1.push([a, b]); } var c2 = c1.slice(); c2.push([0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]); return [examSlots(n, c1, 3), examSlots(n, c2, 3)];',
  }],
  saiMau: [
    { ten: ['k^n: build every full timetable, check clashes at the end', 'k^n: dựng mọi lịch đầy đủ, kiểm trùng ở cuối'], chiHieuNang: true, ma: 'function examSlots(n, conflicts, k) {\n  var slot = new Array(n).fill(0);\n  function go(x) {\n    if (x === n) return conflicts.every(function (c) { return slot[c[0]] !== slot[c[1]]; });\n    for (var s = 0; s < k; s++) { slot[x] = s; if (go(x + 1)) return true; }\n    return false;\n  }\n  return go(0) ? slot : [];\n}\n' },
    { ten: ['Greedy smallest free slot, no backtracking', 'Tham lam ca trống nhỏ nhất, không quay lui'], ma: 'function examSlots(n, conflicts, k) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  for (var c of conflicts) { adj[c[0]].push(c[1]); adj[c[1]].push(c[0]); }\n  var slot = new Array(n).fill(-1);\n  for (var x = 0; x < n; x++) {\n    for (var s = 0; s < k; s++) if (adj[x].every(function (y) { return slot[y] !== s; })) { slot[x] = s; break; }\n    if (slot[x] < 0) return [];\n  }\n  return slot;\n}\n' },
  ],
});

/* ── 4 (đợt 2). Mọi tập con — ghi ở MỌI nút của cây (không chỉ ở lá) ── */
function snackSets(items) {
  var out = [], path = [];
  function go(start) {
    out.push(path.slice()); // every node of the tree is a subset — record on the way in (preorder)
    for (var i = start; i < items.length; i++) {
      path.push(items[i]); // choose
      go(i + 1);           // explore: later items only
      path.pop();          // un-choose
    }
  }
  go(0);
  return out;
}
const B4 = bai({
  ten: 'Club snack box: list every possible combo', kho: 'EASY', phut: 15, ham: 'snackSets',
  kieu: { args: ['string[]'], ra: 'string[][]' },
  en: `<p>The coding club offers a "build your own snack box" with the distinct items in <code>items</code>; a box may contain any subset (including the empty box). The menu board lists every combo, each written with its items in the same order as <code>items</code>.</p>
<p>Write <code>snackSets(items)</code> returning all 2ⁿ combos in this exact order: lexicographic order of the items' <b>positions</b> — <code>[]</code>, <code>[0]</code>, <code>[0,1]</code>, <code>[0,1,2]</code>, <code>[0,2]</code>, <code>[1]</code>, <code>[1,2]</code>, <code>[2]</code> for three items.</p>
<p>Equivalent LeetCode pattern: <i>Subsets</i>, with a fixed output order. This order is exactly the preorder of the backtracking tree where every node is recorded.</p>`,
  vi: `<p>CLB lập trình có món "tự chọn hộp đồ ăn vặt" với các món khác nhau trong <code>items</code>; một hộp có thể chứa tập con bất kỳ (kể cả hộp rỗng). Bảng thực đơn liệt kê mọi combo, mỗi combo ghi các món theo đúng thứ tự trong <code>items</code>.</p>
<p>Viết <code>snackSets(items)</code> trả về đủ 2ⁿ combo theo đúng thứ tự: thứ tự từ điển của <b>vị trí</b> các món — <code>[]</code>, <code>[0]</code>, <code>[0,1]</code>, <code>[0,1,2]</code>, <code>[0,2]</code>, <code>[1]</code>, <code>[1,2]</code>, <code>[2]</code> với ba món.</p>
<p>Tương đương dạng LeetCode: <i>Subsets</i>, có cố định thứ tự đầu ra. Thứ tự này chính là tiền thứ tự của cây quay lui ghi lại MỌI nút.</p>`,
  dauVao: ['items — array of distinct strings.', 'items — mảng chuỗi khác nhau.'],
  dauRa: ['string[][] — all subsets in the required order.', 'string[][] — mọi tập con theo thứ tự yêu cầu.'],
  rangBuoc: [['0 ≤ n ≤ 15.', '0 ≤ n ≤ 15.']],
  goiY: [
    ['Same template as combinations, but there is no target size: every node of the tree is already a valid combo, so record <code>path</code> as soon as you enter <code>go</code>.', 'Cùng khuôn với tổ hợp, nhưng không có cỡ đích: mọi nút của cây đều đã là một combo hợp lệ, nên ghi <code>path</code> ngay khi vào <code>go</code>.'],
    ['Loop <code>i</code> from <code>start</code>; recurse with <code>i + 1</code>. Recording before the loop gives exactly the required (preorder) order.', 'Lặp <code>i</code> từ <code>start</code>; đệ quy với <code>i + 1</code>. Ghi trước vòng lặp cho đúng thứ tự (tiền thứ tự) yêu cầu.'],
  ],
  loi: [
    ['The "doubling" loop (start with [[]], append each item to every existing subset): correct set of subsets, different order.', 'Vòng "nhân đôi" (bắt đầu [[]], nối mỗi món vào mọi tập đã có): đúng tập hợp các tập con, sai thứ tự.'],
    ['Include/exclude recursion recording only at the leaves: also all subsets, but in another order.', 'Đệ quy chọn/không chọn chỉ ghi ở lá: cũng đủ tập con, nhưng thứ tự khác.'],
    ['Forgetting the empty combo.', 'Quên combo rỗng.'],
  ],
  gt: ['Each subset is an increasing sequence of positions, and each increasing sequence is the path to exactly one node of the tree (choose the positions in order). Recording on entry is a preorder walk, and preorder with children tried in increasing position order lists the sequences lexicographically — a prefix comes before its extensions, and smaller next positions first. 2ⁿ nodes, each copied in O(n): O(n · 2ⁿ) time and output, O(n) extra stack.', 'Mỗi tập con là một dãy vị trí tăng dần, và mỗi dãy tăng là đường tới đúng một nút của cây (chọn các vị trí theo thứ tự). Ghi khi vào là duyệt tiền thứ tự, và tiền thứ tự với các con thử theo vị trí tăng dần liệt kê các dãy theo thứ tự từ điển — tiền tố đứng trước các phần mở rộng của nó, vị trí kế tiếp nhỏ hơn đứng trước. 2ⁿ nút, mỗi nút chép O(n): O(n · 2ⁿ) thời gian và đầu ra, O(n) ngăn xếp phụ.'],
  kn: ['backtracking', 'subsets', 'preorder'],
  tns: [tn('subset', 'tập con'), tn('power set', 'tập lũy thừa (mọi tập con)'), tn('preorder', 'tiền thứ tự'), tn('record at every node', 'ghi ở mọi nút')],
  dau: `/**
 * items: string[] (distinct)
 * returns every subset (items kept in input order), in lexicographic order of positions
 */
function snackSets(items) {
  // Write your solution here
  return [[]];
}
`,
  giai: '// Reference solution — record the path at every node (preorder), choose later items only.\n' + nguon(snackSets),
  cases: [
    { args: [['milk', 'bun', 'tea']], moTa: ['8 combos in preorder', '8 combo theo tiền thứ tự'] },
    { args: [[]], moTa: ['No items ⇒ only the empty box', 'Không có món ⇒ chỉ hộp rỗng'] },
    { args: [['x']], moTa: ['[[], ["x"]]', '[[], ["x"]]'] },
    { args: [['b', 'a']], an: true, moTa: ['Keep the given order', 'Giữ thứ tự cho sẵn'] },
    { args: [['p', 'q', 'r', 's']], an: true },
    { args: [['1', '2', '3', '4', '5']], an: true },
    { args: [['z', 'y', 'x']], an: true, moTa: ['Reverse-alphabetical input stays as given', 'Đầu vào ngược a–z vẫn giữ nguyên'] },
    { args: [['a', 'b', 'c', 'd', 'e', 'f', 'g']], an: true, moTa: ['7 items ⇒ 128 combos', '7 món ⇒ 128 combo'] },
  ],
  saiMau: [
    { ten: ['Doubling loop (different order)', 'Vòng nhân đôi (khác thứ tự)'], ma: 'function snackSets(items) {\n  var out = [[]];\n  for (var it of items) { var n = out.length; for (var i = 0; i < n; i++) out.push(out[i].concat([it])); }\n  return out;\n}\n' },
    { ten: ['Include/exclude, record only at leaves', 'Chọn/không chọn, chỉ ghi ở lá'], ma: 'function snackSets(items) {\n  var out = [], path = [];\n  function go(i) { if (i === items.length) { out.push(path.slice()); return; } path.push(items[i]); go(i + 1); path.pop(); go(i + 1); }\n  go(0);\n  return out;\n}\n' },
  ],
});

/* ── 5 (đợt 2). Hoán vị có phần tử trùng — sắp + bỏ trùng cùng tầng ── */
function uniqueLineups(names) {
  var a = names.slice().sort(); // equal names become neighbours; default sort = the output order we want
  var out = [], path = [], used = new Array(a.length).fill(false);
  function go() {
    if (path.length === a.length) { out.push(path.slice()); return; }
    for (var i = 0; i < a.length; i++) {
      if (used[i]) continue;
      // Same name as the previous copy, and that copy is NOT in the current path ⇒ putting this copy here
      // would build exactly the subtree the previous copy already built at this level. Skip it.
      if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) continue;
      used[i] = true; path.push(a[i]);
      go();
      path.pop(); used[i] = false;
    }
  }
  go();
  return out;
}
const B5 = bai({
  ten: 'Presentation order: every distinct line-up of the speakers', kho: 'MEDIUM', phut: 25, ham: 'uniqueLineups',
  kieu: { args: ['string[]'], ra: 'string[][]' },
  en: `<p>For a seminar, each group sends speakers whose names are in <code>names</code>; several speakers can share a first name, and two line-ups that differ only by swapping two people with the same name look identical on the printed programme.</p>
<p>Write <code>uniqueLineups(names)</code> returning every <b>distinct</b> ordering of the names, sorted in lexicographic order (compare element by element with normal string comparison).</p>
<p>Equivalent LeetCode pattern: <i>Permutations II</i>. Large check: 13 speakers, ten of them named "An" — only 858 distinct line-ups, but 6.2·10⁹ raw permutations: generating them all and removing duplicates afterwards times out.</p>`,
  vi: `<p>Cho một seminar, mỗi nhóm cử diễn giả có tên trong <code>names</code>; nhiều diễn giả có thể trùng tên, và hai cách xếp chỉ khác nhau bởi việc đổi chỗ hai người cùng tên trông y hệt nhau trên chương trình in.</p>
<p>Viết <code>uniqueLineups(names)</code> trả về mọi thứ tự <b>khác nhau</b> của các tên, sắp theo thứ tự từ điển (so từng phần tử bằng phép so chuỗi thông thường).</p>
<p>Tương đương dạng LeetCode: <i>Permutations II</i>. Kiểm lớn: 13 diễn giả, mười người tên "An" — chỉ có 858 cách xếp khác nhau, nhưng 6,2·10⁹ hoán vị thô: sinh hết rồi mới bỏ trùng sẽ hết giờ.</p>`,
  dauVao: ['names — array of strings (duplicates allowed).', 'names — mảng chuỗi (có thể trùng).'],
  dauRa: ['string[][] — distinct orderings, lexicographic.', 'string[][] — các thứ tự khác nhau, theo thứ tự từ điển.'],
  rangBuoc: [['0 ≤ n ≤ 13; at most 20 000 distinct orderings.', '0 ≤ n ≤ 13; tối đa 20 000 thứ tự khác nhau.'], ['Do not modify the input.', 'Không sửa đầu vào.']],
  goiY: [
    ['Sort a copy so equal names are adjacent, then use the permutation template with a <code>used</code> array.', 'Sắp một bản sao để tên trùng đứng cạnh nhau, rồi dùng khuôn hoán vị với mảng <code>used</code>.'],
    ['Skip copy i when <code>a[i] === a[i−1]</code> and copy i−1 is not used: equal names must be placed in their sorted order, so each distinct line-up is built once.', 'Bỏ bản i khi <code>a[i] === a[i−1]</code> và bản i−1 chưa được dùng: các tên trùng phải được đặt theo thứ tự đã sắp, nên mỗi cách xếp khác nhau chỉ dựng một lần.'],
  ],
  loi: [
    ['Generating all n! permutations and deduplicating with a Set: right output, 6.2·10⁹ permutations on the large check.', 'Sinh đủ n! hoán vị rồi khử trùng bằng Set: đầu ra đúng, 6,2·10⁹ hoán vị ở kiểm lớn.'],
    ['Skipping every copy that equals the previous one (without looking at <code>used</code>): line-ups containing the same name twice disappear.', 'Bỏ mọi bản bằng bản trước (không nhìn <code>used</code>): các cách xếp chứa cùng một tên hai lần biến mất.'],
    ['Forgetting to sort first: equal names are not adjacent, so the skip rule misses duplicates.', 'Quên sắp trước: tên trùng không đứng cạnh nhau, nên luật bỏ trùng không bắt hết.'],
  ],
  gt: ['Rule "among equal names, the copies are used in index order" picks one canonical permutation of indices for every distinct line-up. The condition <code>a[i] === a[i−1] && !used[i−1]</code> forbids exactly the index permutations that break that rule, so each distinct line-up is generated once, and since the sorted copy is tried in increasing order the output is lexicographic. Work is O(n · number of distinct line-ups) plus the pruned branches; memory O(n) plus the output.', 'Luật "trong các tên bằng nhau, các bản được dùng theo thứ tự chỉ số" chọn đúng một hoán vị chỉ số chuẩn cho mỗi cách xếp khác nhau. Điều kiện <code>a[i] === a[i−1] && !used[i−1]</code> cấm đúng những hoán vị chỉ số phá luật đó, nên mỗi cách xếp sinh đúng một lần, và vì bản sao đã sắp được thử theo thứ tự tăng nên đầu ra theo thứ tự từ điển. Khối lượng O(n · số cách xếp khác nhau) cộng các nhánh bị cắt; bộ nhớ O(n) cộng đầu ra.'],
  kn: ['backtracking', 'permutations with duplicates', 'deduplication'],
  tns: [tn('permutation', 'hoán vị'), tn('multiset permutation', 'hoán vị của đa tập'), tn('used array', 'mảng đã dùng'), tn('canonical order', 'thứ tự chuẩn')],
  dau: `/**
 * names: string[] (may repeat)
 * returns every distinct ordering, sorted lexicographically
 */
function uniqueLineups(names) {
  // Write your solution here
  return [names.slice()];
}
`,
  giai: '// Reference solution — sort a copy; permutation template; skip a duplicate whose previous copy is unused.\n' + nguon(uniqueLineups),
  cases: [
    { args: [['An', 'Binh', 'An']], moTa: ['3 distinct line-ups', '3 cách xếp khác nhau'] },
    { args: [['Chi', 'An', 'Binh']], moTa: ['All distinct ⇒ 6, sorted', 'Khác nhau hết ⇒ 6, đã sắp'] },
    { args: [[]], moTa: ['Nobody ⇒ [[]]', 'Không ai ⇒ [[]]'] },
    { args: [['Lan', 'Lan', 'Lan']], an: true, moTa: ['Everyone the same ⇒ one line-up', 'Ai cũng cùng tên ⇒ một cách xếp'] },
    { args: [['A', 'B', 'A', 'B']], an: true },
    { args: [['x']], an: true },
    { args: [['b', 'a', 'c', 'a', 'b']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 13 speakers, ten named "An" ⇒ 858 line-ups (all 13! permutations + dedupe ⇒ times out)', 'Hiệu năng: 13 diễn giả, mười người tên "An" ⇒ 858 cách xếp (sinh 13! hoán vị + khử trùng ⇒ hết giờ)'],
    than: 'var n = ["Binh", "An", "An", "Chi", "An", "An", "An", "Binh", "An", "An", "An", "An", "An"]; var r = uniqueLineups(n); return { count: r.length, first: r[0].join(), last: r[r.length - 1].join(), input: n.join() };',
  }],
  saiMau: [
    { ten: ['All permutations, dedupe with a Set', 'Mọi hoán vị, khử trùng bằng Set'], chiHieuNang: true, ma: 'function uniqueLineups(names) {\n  var seen = new Set(), out = [], path = [], used = new Array(names.length).fill(false);\n  function go() {\n    if (path.length === names.length) { var k = JSON.stringify(path); if (!seen.has(k)) { seen.add(k); out.push(path.slice()); } return; }\n    for (var i = 0; i < names.length; i++) { if (used[i]) continue; used[i] = true; path.push(names[i]); go(); path.pop(); used[i] = false; }\n  }\n  go();\n  return out.sort(function (a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; return 0; });\n}\n' },
    { ten: ['Skips every equal neighbour (ignores used)', 'Bỏ mọi bản trùng liền trước (không nhìn used)'], ma: 'function uniqueLineups(names) {\n  var a = names.slice().sort(), out = [], path = [], used = new Array(a.length).fill(false);\n  function go() {\n    if (path.length === a.length) { out.push(path.slice()); return; }\n    for (var i = 0; i < a.length; i++) { if (used[i] || (i > 0 && a[i] === a[i - 1])) continue; used[i] = true; path.push(a[i]); go(); path.pop(); used[i] = false; }\n  }\n  go();\n  return out;\n}\n' },
  ],
});

/* ── 6 (đợt 2). Mọi cách tách câu — quay lui + cắt nhánh bằng bảng "hậu tố tách được" ── */
function wordBreakSentences(s, words) {
  var dict = new Set(words), n = s.length, maxLen = 0;
  dict.forEach(function (w) { if (w.length > maxLen) maxLen = w.length; });
  // ok[i] = can s[i..] be split into dictionary words? (DP from the right) — the pruning table
  var ok = new Array(n + 1).fill(false);
  ok[n] = true;
  for (var i = n - 1; i >= 0; i--) {
    for (var len = 1; len <= maxLen && i + len <= n; len++) if (ok[i + len] && dict.has(s.slice(i, i + len))) { ok[i] = true; break; }
  }
  var out = [], path = [];
  function go(pos) {
    if (pos === n) { out.push(path.join(' ')); return; }
    for (var l = 1; l <= maxLen && pos + l <= n; l++) {
      if (!ok[pos + l]) continue;            // PRUNE: the rest after this word can never be split
      var w = s.slice(pos, pos + l);
      if (!dict.has(w)) continue;
      path.push(w); go(pos + l); path.pop(); // choose / explore / un-choose
    }
  }
  if (ok[0]) go(0);
  return out.sort();
}
const B6 = bai({
  ten: 'Lost spaces: every way to read a run-together sentence', kho: 'HARD', phut: 40, ham: 'wordBreakSentences',
  kieu: { args: ['string', 'string[]'], ra: 'string[]' },
  en: `<p>An old student chat export lost all its spaces. Given a message <code>s</code> (lowercase, no spaces) and a dictionary <code>words</code>, list <b>every</b> way to insert spaces so that each piece is a dictionary word (words may be reused).</p>
<p>Write <code>wordBreakSentences(s, words)</code> returning the sentences (words joined by single spaces) sorted in ascending string order (JavaScript's default sort). If <code>s</code> cannot be split, return <code>[]</code>.</p>
<p>Equivalent LeetCode pattern: <i>Word Break II</i>. Large check: 60 a's followed by "b" with dictionary a … aaaaaa — there is no answer, but plain backtracking explores billions of splits of the a's before discovering that. Prune with a table of "suffixes that can be split" first.</p>`,
  vi: `<p>Một bản xuất tin nhắn cũ của sinh viên bị mất hết dấu cách. Cho tin nhắn <code>s</code> (chữ thường, không dấu cách) và từ điển <code>words</code>, liệt kê <b>mọi</b> cách chèn dấu cách để mỗi mảnh là một từ trong từ điển (được dùng lại từ).</p>
<p>Viết <code>wordBreakSentences(s, words)</code> trả về các câu (từ nối bằng một dấu cách) sắp theo thứ tự chuỗi tăng dần (sort mặc định của JavaScript). Nếu <code>s</code> không tách được, trả <code>[]</code>.</p>
<p>Tương đương dạng LeetCode: <i>Word Break II</i>. Kiểm lớn: 60 chữ a rồi "b" với từ điển a … aaaaaa — không có đáp án nào, nhưng quay lui trần đi qua hàng tỉ cách tách chuỗi a rồi mới phát hiện ra. Hãy cắt nhánh bằng bảng "hậu tố tách được" trước.</p>`,
  dauVao: ['s — lowercase string; words — array of non-empty lowercase strings.', 's — chuỗi chữ thường; words — mảng chuỗi chữ thường không rỗng.'],
  dauRa: ['string[] — all sentences, sorted.', 'string[] — mọi câu, đã sắp.'],
  rangBuoc: [['0 ≤ s.length ≤ 100; 1 ≤ words.length ≤ 1 000; word length ≤ 10; at most 10 000 sentences.', '0 ≤ s.length ≤ 100; 1 ≤ words.length ≤ 1 000; độ dài từ ≤ 10; tối đa 10 000 câu.']],
  goiY: [
    ['Backtracking: at position <code>pos</code>, try every dictionary word that starts there, recurse after it, pop it.', 'Quay lui: ở vị trí <code>pos</code>, thử mọi từ trong từ điển bắt đầu tại đó, đệ quy sau nó, rồi bỏ nó ra.'],
    ['First compute <code>ok[i]</code> = "s[i..] can be split" with the DP from lesson 9.4 (from right to left). Then only recurse into positions with <code>ok[pos + len]</code> true — every branch you enter leads to at least one sentence.', 'Trước hết tính <code>ok[i]</code> = "s[i..] tách được" bằng DP của bài 9.4 (từ phải sang trái). Rồi chỉ đệ quy vào vị trí có <code>ok[pos + len]</code> đúng — mọi nhánh bạn đi vào đều dẫn tới ít nhất một câu.'],
    ['Empty string ⇒ one sentence, the empty string <code>[""]</code>.', 'Chuỗi rỗng ⇒ một câu là chuỗi rỗng <code>[""]</code>.'],
  ],
  loi: [
    ['Backtracking without the <code>ok</code> table: on inputs with no answer it explores an exponential number of dead splits.', 'Quay lui không có bảng <code>ok</code>: với đầu vào vô nghiệm nó đi qua số cách tách chết theo hàm mũ.'],
    ['Using each dictionary word at most once: "aaaa" with ["a", "aa"] has 5 sentences, not 1.', 'Mỗi từ trong từ điển chỉ dùng một lần: "aaaa" với ["a", "aa"] có 5 câu, không phải 1.'],
    ['Forgetting to sort the result.', 'Quên sắp kết quả.'],
  ],
  gt: ['ok[i] is computed right to left: s[i..] splits iff some word s[i..i+len) is in the dictionary and s[i+len..] splits. The backtracking then enters position p only if ok[p] holds, so every node of the search tree lies on a path to at least one sentence — the search does O(total length of the output × maxLen) work instead of exploring dead branches. The DP is O(n · maxLen) slices. Words may repeat because the dictionary is a set and every position can reuse it. Memory O(n) plus the output.', 'ok[i] tính từ phải sang trái: s[i..] tách được khi và chỉ khi có một từ s[i..i+len) trong từ điển và s[i+len..] tách được. Phần quay lui sau đó chỉ đi vào vị trí p khi ok[p] đúng, nên mọi nút của cây tìm kiếm nằm trên đường tới ít nhất một câu — khối lượng O(tổng độ dài đầu ra × maxLen) thay vì đi qua các nhánh chết. DP là O(n · maxLen) lần cắt chuỗi. Từ được dùng lại vì từ điển là một tập và vị trí nào cũng dùng lại được. Bộ nhớ O(n) cộng đầu ra.'],
  kn: ['backtracking', 'pruning with DP', 'word break'],
  tns: [tn('word break', 'tách từ'), tn('suffix', 'hậu tố'), tn('feasibility table', 'bảng khả thi'), tn('dead branch', 'nhánh chết')],
  dau: `/**
 * s: string without spaces, words: string[] (dictionary, reusable)
 * returns every way to split s into dictionary words, as sentences sorted ascending
 */
function wordBreakSentences(s, words) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — DP table of splittable suffixes, then backtracking that only enters splittable positions.\n' + nguon(wordBreakSentences),
  cases: [
    { args: ['catsanddog', ['cat', 'cats', 'and', 'sand', 'dog']], moTa: ['"cat sand dog", "cats and dog"', '"cat sand dog", "cats and dog"'] },
    { args: ['studyhardplayhard', ['study', 'hard', 'play', 'playhard', 'stud', 'yhard']], moTa: ['Four readings', 'Bốn cách đọc'] },
    { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], moTa: ['No reading ⇒ []', 'Không đọc được ⇒ []'] },
    { args: ['', ['a']], an: true, moTa: ['Empty message ⇒ [""]', 'Tin rỗng ⇒ [""]'] },
    { args: ['aaaa', ['a', 'aa']], an: true, moTa: ['Words reused ⇒ 5 sentences', 'Dùng lại từ ⇒ 5 câu'] },
    { args: ['pineapplepenapple', ['apple', 'pen', 'applepen', 'pine', 'pineapple']], an: true },
    { args: ['abc', ['abc', 'a', 'b', 'c', 'ab', 'bc']], an: true },
    { args: ['xyz', ['x', 'y']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 60 a\'s + "b" (no answer) and a solvable 24-letter message (plain backtracking ⇒ billions of dead splits)', 'Hiệu năng: 60 chữ a + "b" (vô nghiệm) và một tin 24 chữ tách được (quay lui trần ⇒ hàng tỉ cách tách chết)'],
    than: 'var w = [], p = ""; for (var i = 0; i < 6; i++) { p += "a"; w.push(p); } var s = ""; for (var j = 0; j < 60; j++) s += "a"; var r1 = wordBreakSentences(s + "b", w); var r2 = wordBreakSentences("catsanddogcatsanddogsand", ["cat", "cats", "and", "sand", "dog", "dogs"]); return [r1.length, r2.length, r2[0], r2[r2.length - 1]];',
  }],
  saiMau: [
    { ten: ['Plain backtracking, no pruning table', 'Quay lui trần, không bảng cắt nhánh'], chiHieuNang: true, ma: 'function wordBreakSentences(s, words) {\n  var out = [], path = [];\n  function go(pos) { if (pos === s.length) { out.push(path.join(" ")); return; } for (var w of words) if (s.startsWith(w, pos)) { path.push(w); go(pos + w.length); path.pop(); } }\n  go(0);\n  return out.sort();\n}\n' },
    { ten: ['Each word used at most once', 'Mỗi từ chỉ dùng một lần'], ma: 'function wordBreakSentences(s, words) {\n  var out = [], path = [], used = {};\n  function go(pos) { if (pos === s.length) { out.push(path.join(" ")); return; } for (var w of words) if (!used[w] && s.startsWith(w, pos)) { used[w] = 1; path.push(w); go(pos + w.length); path.pop(); used[w] = 0; } }\n  go(0);\n  return out.sort();\n}\n' },
  ],
});

export default mod('dsa-8-1-mau', '8.1 Backtracking template: choose, explore, un-choose', [B1, B2, B3, B4, B5, B6]);
