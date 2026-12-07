/** Coding Interview Prep · 5.3 — BST: đếm trong khoảng có cắt nhánh O(h + k), floor/ceil O(h), tìm hai khoá bị đổi chỗ bằng in-order. Đề tự soạn. */
import { mod, bai, tn, nguon, boc } from './_dsa.mjs';

const T = (fn, arr, ...rest) => {
  const a = typeof arr === 'string' ? arr : JSON.stringify(arr);
  const r = rest.map((x) => `, ${JSON.stringify(x)}`).join('');
  return { goi: boc(`${fn}(__cay(${a})${r})`), hien: `${fn}(${typeof arr === 'string' ? '<sorted chain of 1000 keys>' : a}${r})` };
};
/** BST lệch phải 1000 khoá 0, 10, 20, … (như chèn theo thứ tự tăng dần). */
const XICH = '(function () { var a = [0]; for (var i = 1; i < 1000; i++) a.push(null, i * 10); return a; })()';
/** Thân kiểm hiệu năng: BST cân bằng 200 000 khoá 0, 5, 10, … dựng từ mảng sắp sẵn (độ sâu 18). */
const CAY_LON = 'var n = 200000, keys = new Array(n); for (var i = 0; i < n; i++) keys[i] = i * 5; function build(lo, hi) { if (lo > hi) return null; var m = (lo + hi) >> 1; return { val: keys[m], left: build(lo, m - 1), right: build(m + 1, hi) }; } var root = build(0, n - 1);';

/* ── 1. Đếm trong khoảng: cắt nhánh nhờ tính chất BST ── */
function countInRange(root, lo, hi) {
  if (root === null) return 0;
  if (root.val < lo) return countInRange(root.right, lo, hi); // whole left subtree is even smaller: skip it
  if (root.val > hi) return countInRange(root.left, lo, hi);  // whole right subtree is even larger: skip it
  return 1 + countInRange(root.left, lo, hi) + countInRange(root.right, lo, hi);
}
const D1 = bai({
  ten: 'Grade index: count the scores inside a range', kho: 'EASY', phut: 15,
  en: `<p>The exam office indexes final scores (×10, so 85 means 8.5) in a binary search tree: for every node, all keys in the left subtree are smaller and all keys in the right subtree are larger; keys are distinct. Lecturers keep asking "how many students scored between <code>lo</code> and <code>hi</code>?" — thousands of times a day.</p>
<p>Write <code>countInRange(root, lo, hi)</code> returning how many keys <code>k</code> satisfy <code>lo ≤ k ≤ hi</code>. Use the BST ordering: a query must not walk the whole tree when the range is narrow.</p>`,
  vi: `<p>Phòng khảo thí lập chỉ mục điểm tổng kết (×10, nên 85 nghĩa là 8.5) bằng cây nhị phân tìm kiếm (BST): với mọi nút, mọi khoá ở cây con trái nhỏ hơn, mọi khoá ở cây con phải lớn hơn; các khoá đôi một khác nhau. Giảng viên liên tục hỏi "bao nhiêu sinh viên có điểm từ <code>lo</code> đến <code>hi</code>?" — hàng nghìn lần mỗi ngày.</p>
<p>Viết <code>countInRange(root, lo, hi)</code> trả về số khoá <code>k</code> thoả <code>lo ≤ k ≤ hi</code>. Hãy dùng thứ tự của BST: khi khoảng hẹp, một truy vấn không được đi hết cả cây.</p>`,
  dauVao: ['root — BST node or null; lo ≤ hi integers.', 'root — nút BST hoặc null; lo ≤ hi là số nguyên.'],
  dauRa: ['number', 'number'],
  rangBuoc: [['0 ≤ nodes ≤ 2·10⁵; the performance check runs 20 000 queries on a balanced tree.', '0 ≤ số nút ≤ 2·10⁵; kiểm hiệu năng chạy 20 000 truy vấn trên cây cân bằng.'], ['Target: O(h + k) per query (h = height, k = answer).', 'Mục tiêu: O(h + k) mỗi truy vấn (h = chiều cao, k = đáp án).']],
  goiY: [
    ['If <code>root.val &lt; lo</code>, can anything in the LEFT subtree be inside the range?', 'Nếu <code>root.val &lt; lo</code>, có khoá nào ở cây con TRÁI nằm trong khoảng được không?'],
    ['Three cases: below the range ⇒ go right only; above ⇒ go left only; inside ⇒ count 1 and go both ways.', 'Ba trường hợp: dưới khoảng ⇒ chỉ sang phải; trên khoảng ⇒ chỉ sang trái; trong khoảng ⇒ đếm 1 và đi cả hai phía.'],
  ],
  loi: [
    ['Visiting every node and testing <code>lo ≤ val ≤ hi</code>: correct but O(n) per query — 20 000 queries × 200 000 nodes runs out of time.', 'Thăm mọi nút rồi thử <code>lo ≤ val ≤ hi</code>: đúng nhưng O(n) mỗi truy vấn — 20 000 truy vấn × 200 000 nút hết giờ.'],
    ['Using <code>&lt;</code> instead of <code>≤</code> at the ends: the range is inclusive on both sides.', 'Dùng <code>&lt;</code> thay cho <code>≤</code> ở hai đầu: khoảng bao gồm cả hai đầu mút.'],
  ],
  gt: ['The BST property lets us discard a whole subtree with one comparison. The nodes we actually visit are the two search paths towards lo and hi (≤ 2h nodes) plus the k nodes inside the range, so a query costs O(h + k) instead of O(n); on a balanced tree h ≈ log₂ n ≈ 18 for n = 2·10⁵. Recursion depth is h.', 'Tính chất BST cho phép bỏ cả một cây con chỉ bằng một phép so. Các nút thật sự được thăm là hai đường tìm về phía lo và hi (≤ 2h nút) cộng k nút trong khoảng, nên một truy vấn tốn O(h + k) thay vì O(n); trên cây cân bằng h ≈ log₂ n ≈ 18 với n = 2·10⁵. Độ sâu đệ quy là h.'],
  kn: ['binary search tree', 'pruning'],
  tns: [tn('binary search tree (BST)', 'cây nhị phân tìm kiếm'), tn('pruning', 'cắt nhánh', 'bỏ qua cả cây con chắc chắn không chứa đáp án.'), tn('inclusive', 'bao gồm hai đầu mút')],
  dau: `/**
 * root: BST node { val, left, right } | null; lo <= hi
 * returns how many keys k satisfy lo <= k <= hi
 */
function countInRange(root, lo, hi) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — prune with the BST property: O(h + k) per query.\n' + nguon(countInRange),
  cases: [
    { ...T('countInRange', [70, 50, 85, 40, 60, 80, 95], 55, 82), moTa: ['60, 70, 80', '60, 70, 80'] },
    { ...T('countInRange', [70, 50, 85, 40, 60, 80, 95], 85, 85), moTa: ['Both ends are inclusive', 'Hai đầu mút đều tính'] },
    { ...T('countInRange', [], 0, 100) },
    { ...T('countInRange', [70, 50, 85, 40, 60, 80, 95], 0, 39), an: true },
    { ...T('countInRange', [70, 50, 85, 40, 60, 80, 95], 0, 100), an: true },
    { ...T('countInRange', [20, 10, 30, 5, 15, 25, 35, null, null, 12, 18], 11, 19), an: true },
    { ...T('countInRange', XICH, 4995, 9990), an: true, moTa: ['Sorted-insert chain (depth 1000)', 'Chuỗi do chèn tăng dần (sâu 1000)'] },
  ],
  perf: [{
    moTa: ['Performance: balanced BST of 200 000 keys, 20 000 narrow queries (visiting every node per query times out)', 'Hiệu năng: BST cân bằng 200 000 khoá, 20 000 truy vấn hẹp (mỗi truy vấn đi hết cây thì hết giờ)'],
    than: CAY_LON + ' var tot = 0; for (var q = 0; q < 20000; q++) { var lo = R(n * 5); tot += countInRange(root, lo, lo + 40); } return tot;',
  }],
  saiMau: [
    { ten: ['O(n) per query: visits every node', 'O(n) mỗi truy vấn: thăm mọi nút'], chiHieuNang: true, ma: 'function countInRange(root, lo, hi) {\n  if (!root) return 0;\n  return (root.val >= lo && root.val <= hi ? 1 : 0) + countInRange(root.left, lo, hi) + countInRange(root.right, lo, hi);\n}\n' },
  ],
});

/* ── 2. Floor/ceil: đi một đường từ gốc ── */
function lockerFloorCeil(root, x) {
  var floor = null, ceil = null;
  var node = root;
  while (node !== null) {          // one root-to-leaf path: O(h), no recursion needed
    if (node.val === x) return [x, x];
    if (node.val < x) { floor = node.val; node = node.right; } // best "≤ x" so far; anything closer is to the right
    else { ceil = node.val; node = node.left; }                // best "≥ x" so far; anything closer is to the left
  }
  return [floor, ceil];
}
const D2 = bai({
  ten: 'Locker desk: nearest free locker below and above', kho: 'MEDIUM', phut: 20,
  en: `<p>The library keeps the numbers of its <b>free</b> lockers in a BST (distinct keys). A student asks for locker <code>x</code>; if it is taken, the desk offers the closest free locker number on each side.</p>
<p>Write <code>lockerFloorCeil(root, x)</code> returning <code>[floor, ceil]</code>: <code>floor</code> = the largest key <code>≤ x</code>, <code>ceil</code> = the smallest key <code>≥ x</code>; use <code>null</code> for a side that has no such key. If <code>x</code> itself is free, the answer is <code>[x, x]</code>.</p>`,
  vi: `<p>Thư viện lưu số các tủ đồ <b>còn trống</b> trong một BST (khoá đôi một khác nhau). Sinh viên xin tủ <code>x</code>; nếu tủ đó đã có người, quầy gợi ý số tủ trống gần nhất ở mỗi phía.</p>
<p>Viết <code>lockerFloorCeil(root, x)</code> trả về <code>[floor, ceil]</code>: <code>floor</code> = khoá lớn nhất <code>≤ x</code>, <code>ceil</code> = khoá nhỏ nhất <code>≥ x</code>; phía nào không có thì dùng <code>null</code>. Nếu chính <code>x</code> còn trống, đáp án là <code>[x, x]</code>.</p>`,
  dauVao: ['root — BST node or null; x — integer.', 'root — nút BST hoặc null; x — số nguyên.'],
  dauRa: ['[floor, ceil] — numbers or null.', '[floor, ceil] — số hoặc null.'],
  rangBuoc: [['0 ≤ nodes ≤ 2·10⁵; the performance check runs 20 000 lookups on a balanced tree.', '0 ≤ số nút ≤ 2·10⁵; kiểm hiệu năng chạy 20 000 lần tra trên cây cân bằng.'], ['Target: O(h) per call.', 'Mục tiêu: O(h) mỗi lần gọi.']],
  goiY: [
    ['Walk down from the root as if searching for x. Every node you pass is a candidate for floor or for ceil.', 'Đi xuống từ gốc như đang tìm x. Mỗi nút đi qua là ứng viên cho floor hoặc ceil.'],
    ['If <code>node.val &lt; x</code> it is the best floor so far (anything better is on its right) ⇒ record it and go right; otherwise it is the best ceil so far ⇒ record it and go left.', 'Nếu <code>node.val &lt; x</code> thì nó là floor tốt nhất tới giờ (cái tốt hơn nằm bên phải) ⇒ ghi lại rồi sang phải; ngược lại nó là ceil tốt nhất tới giờ ⇒ ghi lại rồi sang trái.'],
  ],
  loi: [
    ['Building the in-order list on every call and scanning it: O(n) per call ⇒ the 20 000-lookup check times out.', 'Dựng danh sách in-order mỗi lần gọi rồi quét: O(n) mỗi lần ⇒ kiểm 20 000 lần tra hết giờ.'],
    ['Using <code>0</code> or <code>-1</code> for "no locker": 0 can be a real locker number — return <code>null</code>.', 'Dùng <code>0</code> hay <code>-1</code> cho "không có tủ": 0 có thể là số tủ thật — hãy trả <code>null</code>.'],
    ['Stopping at the first node smaller than x: a closer floor may still be in its right subtree.', 'Dừng ở nút đầu tiên nhỏ hơn x: floor gần hơn có thể vẫn nằm trong cây con phải của nó.'],
  ],
  gt: ['The search path for x passes, by the BST property, through the closest smaller key and the closest larger key (one of them is the last node where the path turned right, the other where it turned left). Recording candidates while walking therefore finds both in one root-to-leaf walk: O(h) time and O(1) memory with a loop. Twenty thousand lookups on a balanced tree of 2·10⁵ keys cost about 20 000 × 18 steps.', 'Theo tính chất BST, đường tìm x đi qua khoá nhỏ hơn gần nhất và khoá lớn hơn gần nhất (một cái là nút cuối cùng đường đi rẽ phải, cái kia là nút cuối cùng rẽ trái). Ghi ứng viên trong lúc đi nên tìm được cả hai trong một lượt gốc → lá: O(h) thời gian và O(1) bộ nhớ với vòng lặp. Hai mươi nghìn lần tra trên cây cân bằng 2·10⁵ khoá tốn khoảng 20 000 × 18 bước.'],
  kn: ['binary search tree', 'floor and ceiling'],
  tns: [tn('floor', 'cận dưới', 'khoá lớn nhất ≤ x.'), tn('ceiling', 'cận trên', 'khoá nhỏ nhất ≥ x.'), tn('search path', 'đường tìm kiếm')],
  dau: `/**
 * root: BST node | null, x: number
 * returns [largest key <= x, smallest key >= x], null where none exists
 */
function lockerFloorCeil(root, x) {
  // Write your solution here
  return [null, null];
}
`,
  giai: '// Reference solution — one walk down the search path, recording floor/ceil candidates.\n' + nguon(lockerFloorCeil),
  cases: [
    { ...T('lockerFloorCeil', [40, 20, 60, 10, 30, 50, 70], 33), moTa: ['33 is taken ⇒ 30 and 40', '33 đã có người ⇒ 30 và 40'] },
    { ...T('lockerFloorCeil', [40, 20, 60, 10, 30, 50, 70], 50), moTa: ['50 is free ⇒ [50, 50]', '50 còn trống ⇒ [50, 50]'] },
    { ...T('lockerFloorCeil', [40, 20, 60, 10, 30, 50, 70], 5), moTa: ['Nothing below ⇒ floor null', 'Không có tủ nhỏ hơn ⇒ floor null'] },
    { ...T('lockerFloorCeil', [], 7), an: true },
    { ...T('lockerFloorCeil', [40, 20, 60, 10, 30, 50, 70], 99), an: true },
    { ...T('lockerFloorCeil', [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 12), an: true, moTa: ['Ceil 13 sits in the left subtree of 14', 'Ceil 13 nằm trong cây con trái của 14'] },
    { ...T('lockerFloorCeil', [5, 0, 9], 2), an: true, moTa: ['Locker 0 is a real locker', 'Tủ số 0 là tủ thật'] },
    { ...T('lockerFloorCeil', XICH, 9985), an: true },
  ],
  perf: [{
    moTa: ['Performance: balanced BST of 200 000 keys, 20 000 lookups (an in-order list per call times out)', 'Hiệu năng: BST cân bằng 200 000 khoá, 20 000 lần tra (dựng danh sách in-order mỗi lần thì hết giờ)'],
    than: CAY_LON + ' var s = 0, nulls = 0; for (var q = 0; q < 20000; q++) { var r = lockerFloorCeil(root, R(n * 5 + 10) - 5); if (r[0] === null) nulls++; else s += r[0]; if (r[1] === null) nulls++; else s += r[1]; } return [s, nulls];',
  }],
  saiMau: [
    { ten: ['O(n) per call: in-order list + linear scan', 'O(n) mỗi lần: danh sách in-order + quét tuyến tính'], chiHieuNang: true, ma: 'function lockerFloorCeil(root, x) {\n  var a = [];\n  (function io(n) { if (!n) return; io(n.left); a.push(n.val); io(n.right); })(root);\n  var f = null, c = null;\n  for (var v of a) { if (v <= x) f = v; if (v >= x && c === null) c = v; }\n  return [f, c];\n}\n' },
    { ten: ['Uses 0 for "none"', 'Dùng 0 cho "không có"'], ma: 'function lockerFloorCeil(root, x) {\n  var f = 0, c = 0, n = root;\n  while (n) { if (n.val === x) return [x, x]; if (n.val < x) { f = n.val; n = n.right; } else { c = n.val; n = n.left; } }\n  return [f || null, c || null];\n}\n' },
  ],
});

/* ── 3. In-order phải tăng dần: tìm hai khoá bị đổi chỗ ── */
function findSwapped(root) {
  var prev = null, first = null, second = null;
  var stack = [], node = root;
  while (node !== null || stack.length) { // iterative in-order: safe for deep trees
    while (node !== null) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (prev !== null && prev.val > node.val) { // a "descent" in what must be an increasing sequence
      if (first === null) first = prev;         // first descent: the bigger one is misplaced
      second = node;                            // last descent: the smaller one is misplaced
    }
    prev = node;
    node = node.right;
  }
  if (first === null) return [];
  return [second.val, first.val]; // ascending
}
const D3 = bai({
  ten: 'Data-entry slip: find the two swapped keys in a BST', kho: 'HARD', phut: 25, ham: 'findSwapped', kieu: '(TreeNode root) -> int[]',
  en: `<p>A night job rebuilt the student-ID index (a BST with distinct keys) and a bug <b>swapped the keys of exactly two nodes</b> — or, on a lucky night, did nothing. The shape of the tree is fine; only two values are in each other's place.</p>
<p>Write <code>findSwapped(root)</code> returning the two swapped keys in ascending order <code>[small, big]</code>, or <code>[]</code> if the tree is a valid BST. Do not modify the tree.</p>`,
  vi: `<p>Một job chạy đêm dựng lại chỉ mục mã sinh viên (BST, khoá đôi một khác nhau) và một lỗi đã <b>đổi chỗ khoá của đúng hai nút</b> — hoặc, đêm may mắn, không làm gì. Hình dạng cây vẫn đúng; chỉ có hai giá trị nằm nhầm chỗ của nhau.</p>
<p>Viết <code>findSwapped(root)</code> trả về hai khoá bị đổi theo thứ tự tăng <code>[nhỏ, lớn]</code>, hoặc <code>[]</code> nếu cây là BST hợp lệ. Không sửa cây.</p>`,
  dauVao: ['root — tree node or null.', 'root — nút cây hoặc null.'],
  dauRa: ['[small, big] or [].', '[nhỏ, lớn] hoặc [].'],
  rangBuoc: [['0 ≤ nodes ≤ 10⁵; depth up to 1000.', '0 ≤ số nút ≤ 10⁵; độ sâu tới 1000.'], ['Target: O(n) time, O(h) memory.', 'Mục tiêu: O(n) thời gian, O(h) bộ nhớ.']],
  goiY: [
    ['The in-order traversal of a valid BST is strictly increasing. What does the sequence look like after swapping two values?', 'Duyệt giữa (in-order) một BST hợp lệ cho dãy tăng ngặt. Sau khi đổi chỗ hai giá trị, dãy trông thế nào?'],
    ['Look for "descents" (<code>prev &gt; cur</code>). Two non-adjacent keys give two descents: the big key is <code>prev</code> of the FIRST descent, the small key is <code>cur</code> of the LAST. Adjacent keys give only one descent — then both come from it.', 'Tìm các chỗ "giảm" (<code>prev &gt; cur</code>). Hai khoá không kề nhau cho hai chỗ giảm: khoá lớn là <code>prev</code> của chỗ giảm ĐẦU, khoá nhỏ là <code>cur</code> của chỗ giảm CUỐI. Hai khoá kề nhau chỉ cho một chỗ giảm — khi đó cả hai lấy từ chỗ đó.'],
  ],
  loi: [
    ['Checking each node only against its own children (<code>left.val &lt; val &lt; right.val</code>): a swap between distant nodes passes that local test — the same trap as in Validate BST.', 'Chỉ so mỗi nút với hai con của nó (<code>left.val &lt; val &lt; right.val</code>): đổi chỗ giữa hai nút xa nhau vẫn qua phép thử cục bộ đó — đúng cái bẫy của Validate BST.'],
    ['Taking both keys from the first descent only: wrong when the swapped keys are not neighbours in sorted order.', 'Lấy cả hai khoá từ chỗ giảm đầu tiên: sai khi hai khoá bị đổi không đứng cạnh nhau trong thứ tự sắp.'],
  ],
  gt: ['In-order turns the BST into its sorted sequence. Swapping two values creates either one descent (if they were adjacent in sorted order) or two descents; in both cases the larger misplaced key is the left element of the first descent and the smaller one is the right element of the last descent, which is exactly what the two variables record. An explicit stack keeps memory at O(h) and avoids recursion; one pass ⇒ O(n) time.', 'In-order biến BST thành dãy đã sắp. Đổi chỗ hai giá trị tạo ra hoặc một chỗ giảm (nếu chúng kề nhau trong thứ tự sắp), hoặc hai chỗ giảm; trong cả hai trường hợp, khoá lớn nằm sai là phần tử trái của chỗ giảm đầu, khoá nhỏ là phần tử phải của chỗ giảm cuối — đúng thứ hai biến ghi lại. Ngăn xếp tự quản giữ bộ nhớ O(h) và không cần đệ quy; một lượt ⇒ O(n) thời gian.'],
  kn: ['in-order traversal', 'binary search tree'],
  tns: [tn('in-order', 'duyệt giữa (trái–gốc–phải)'), tn('descent', 'chỗ giảm', 'cặp liền nhau mà phần tử trước lớn hơn phần tử sau.'), tn('invariant', 'bất biến')],
  dau: `/**
 * root: { val, left, right } | null — a BST in which the keys of two nodes may have been swapped
 * returns [small, big] (the swapped keys, ascending) or [] if the tree is a valid BST
 */
function findSwapped(root) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — iterative in-order; first descent gives the big key, last descent the small key.\n' + nguon(findSwapped),
  cases: [
    { ...T('findSwapped', [40, 20, 60, 10, 50, 30, 70]), moTa: ['30 and 50 swapped across the root', '30 và 50 bị đổi qua hai phía gốc'] },
    { ...T('findSwapped', [40, 30, 60, 10, 20]), moTa: ['Neighbours 20 and 30 swapped: one descent', 'Hai khoá kề nhau 20 và 30: một chỗ giảm'] },
    { ...T('findSwapped', [40, 20, 60, 10, 30, 50, 70]), moTa: ['Valid BST ⇒ []', 'BST hợp lệ ⇒ []'] },
    { ...T('findSwapped', []), an: true },
    { ...T('findSwapped', [10, 40]), an: true, moTa: ['Two nodes, swapped root and child', 'Hai nút, đổi gốc với con'] },
    { ...T('findSwapped', [70, 20, 60, 10, 30, 50, 40]), an: true, moTa: ['The root itself is misplaced', 'Chính gốc nằm sai chỗ'] },
    { ...T('findSwapped', [8, 3, 10, 1, 6, null, 14, null, null, 4, 13, 7]), an: true },
    { goi: boc('findSwapped(__cay((function () { var a = [0]; for (var i = 1; i < 1000; i++) a.push(null, i * 10); var t = a[2]; a[2] = a[1996]; a[1996] = t; return a; })()))'), an: true, moTa: ['Depth 1000 chain, keys 10 and 9980 swapped', 'Chuỗi sâu 1000, đổi khoá 10 và 9980'] },
  ],
  saiMau: [
    { ten: ['Local check against children only', 'Chỉ so cục bộ với hai con'], ma: 'function findSwapped(root) {\n  var bad = [];\n  (function go(n) { if (!n) return; if (n.left && n.left.val > n.val) bad.push(n.left.val, n.val); if (n.right && n.right.val < n.val) bad.push(n.val, n.right.val); go(n.left); go(n.right); })(root);\n  if (!bad.length) return [];\n  return [Math.min.apply(null, bad), Math.max.apply(null, bad)];\n}\n' },
    { ten: ['Both keys from the first descent', 'Lấy cả hai khoá từ chỗ giảm đầu'], ma: 'function findSwapped(root) {\n  var a = [];\n  (function io(n) { if (!n) return; io(n.left); a.push(n.val); io(n.right); })(root);\n  for (var i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return [a[i], a[i - 1]];\n  return [];\n}\n' },
  ],
});

/** Ca kiểm trả CÂY ⇒ in ra mảng theo tầng. */
const TC = (fn, arr, ...rest) => {
  const r = rest.map((x) => `, ${JSON.stringify(x)}`).join('');
  return { goi: boc(`__raCay(${fn}(__cay(${JSON.stringify(arr)})${r}))`), hien: `${fn}(${JSON.stringify(arr)}${r})  →  as level-order array` };
};

/* ── 4 (đợt 2). Kiểm cây có đúng là BST — truyền KHOẢNG xuống, không chỉ so với con ── */
function isValidIndex(root) {
  // iterative in-order: a BST with distinct keys is exactly a tree whose in-order sequence strictly increases
  var stack = [], node = root, prev = -Infinity;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (node.val <= prev) return false; // not strictly increasing ⇒ some ancestor's bound is broken
    prev = node.val;
    node = node.right;
  }
  return true;
}
const D4 = bai({
  ten: 'Library catalogue index: is it still a valid search tree?', kho: 'EASY', phut: 15, ham: 'isValidIndex',
  kieu: { args: ['TreeNode?'], ra: 'bool' },
  en: `<p>The library catalogue keeps book IDs in a binary search tree. After a crash, someone patched nodes by hand. Check whether the tree is still a valid BST: for <b>every</b> node, all IDs in its left subtree are strictly smaller and all IDs in its right subtree are strictly larger (so duplicates are not allowed). An empty tree is valid.</p>
<p>Write <code>isValidIndex(root)</code> returning <code>true</code> or <code>false</code>.</p>
<p>Equivalent LeetCode pattern: <i>Validate Binary Search Tree</i>. Comparing each node only with its two children is the classic wrong answer.</p>`,
  vi: `<p>Danh mục thư viện giữ mã sách trong một cây nhị phân tìm kiếm. Sau một sự cố, có người vá các nút bằng tay. Hãy kiểm cây có còn là BST hợp lệ: với <b>mọi</b> nút, mọi mã trong cây con trái nhỏ hơn hẳn và mọi mã trong cây con phải lớn hơn hẳn (nên không được trùng). Cây rỗng là hợp lệ.</p>
<p>Viết <code>isValidIndex(root)</code> trả về <code>true</code> hoặc <code>false</code>.</p>
<p>Tương đương dạng LeetCode: <i>Validate Binary Search Tree</i>. Chỉ so mỗi nút với hai con là lời giải sai kinh điển.</p>`,
  dauVao: ['root — tree node or null; values are integers (may be negative).', 'root — nút cây hoặc null; giá trị là số nguyên (có thể âm).'],
  dauRa: ['boolean.', 'boolean.'],
  rangBuoc: [['0 ≤ nodes ≤ 10⁵; depth ≤ 3 000.', '0 ≤ số nút ≤ 10⁵; độ sâu ≤ 3 000.']],
  goiY: [
    ['A node constrains its whole subtree, not just its children: pass an allowed range <code>(low, high)</code> down — going left sets <code>high = node.val</code>, going right sets <code>low = node.val</code>.', 'Một nút ràng buộc cả cây con của nó, không chỉ hai con: truyền khoảng cho phép <code>(low, high)</code> xuống — đi trái đặt <code>high = node.val</code>, đi phải đặt <code>low = node.val</code>.'],
    ['Equivalent and often simpler: an in-order walk of a valid BST is strictly increasing — compare each value with the previous one.', 'Tương đương và thường gọn hơn: duyệt trung thứ tự một BST hợp lệ cho dãy tăng nghiêm ngặt — so mỗi giá trị với giá trị trước.'],
  ],
  loi: [
    ['Checking only <code>left.val &lt; node.val &lt; right.val</code>: a grandchild on the wrong side of the root slips through.', 'Chỉ kiểm <code>left.val &lt; node.val &lt; right.val</code>: một cháu nằm sai phía của gốc lọt qua.'],
    ['Using <code>≤</code>: duplicate IDs are accepted.', 'Dùng <code>≤</code>: mã trùng được chấp nhận.'],
    ['Starting the range at 0 or at a "big number": negative IDs or very large IDs are rejected. Use ±Infinity.', 'Khởi tạo khoảng bằng 0 hoặc một "số to": mã âm hoặc rất lớn bị loại nhầm. Dùng ±Infinity.'],
  ],
  gt: ['For distinct keys, the BST property holds at every node iff the in-order sequence is strictly increasing: in-order lists the left subtree, the node, then the right subtree, so a violation of any ancestor\'s bound shows up as a descent somewhere in the sequence, and conversely an increasing sequence means every left subtree is below and every right subtree above its node. The explicit stack avoids deep recursion and stops at the first descent. O(n) time, O(h) memory.', 'Với khoá khác nhau, tính chất BST đúng ở mọi nút khi và chỉ khi dãy trung thứ tự tăng nghiêm ngặt: trung thứ tự liệt kê cây con trái, nút, rồi cây con phải, nên vi phạm cận của bất kỳ tổ tiên nào cũng hiện ra thành một chỗ giảm trong dãy, và ngược lại dãy tăng nghĩa là mọi cây con trái nằm dưới và mọi cây con phải nằm trên nút của nó. Ngăn xếp tự quản tránh đệ quy sâu và dừng ở chỗ giảm đầu tiên. O(n) thời gian, O(h) bộ nhớ.'],
  kn: ['binary search tree', 'in-order traversal', 'range constraints'],
  tns: [tn('BST property', 'tính chất BST'), tn('in-order', 'trung thứ tự'), tn('bounds', 'cận'), tn('strictly increasing', 'tăng nghiêm ngặt')],
  dau: `/**
 * root: { val, left, right } | null
 * returns true if the tree is a valid BST with strictly distinct keys
 */
function isValidIndex(root) {
  // Write your solution here
  return true;
}
`,
  giai: '// Reference solution — iterative in-order; the sequence must strictly increase.\n' + nguon(isValidIndex),
  cases: [
    { ...T('isValidIndex', [20, 10, 30, 5, 15, 25, 35]), moTa: ['A proper index ⇒ true', 'Chỉ mục đúng ⇒ true'] },
    { ...T('isValidIndex', [20, 10, 30, 5, 25]), moTa: ['25 is in the LEFT subtree of 20 ⇒ false', '25 nằm trong cây con TRÁI của 20 ⇒ false'] },
    { ...T('isValidIndex', []), moTa: ['Empty ⇒ true', 'Rỗng ⇒ true'] },
    { ...T('isValidIndex', [2, 2]), an: true, moTa: ['Duplicate ID ⇒ false', 'Mã trùng ⇒ false'] },
    { ...T('isValidIndex', [-10, -20, 0]), an: true, moTa: ['Negative IDs are fine', 'Mã âm vẫn hợp lệ'] },
    { ...T('isValidIndex', [5, 1, 8, null, null, 4, 9]), an: true, moTa: ['4 under 8 but right of 5 ⇒ false', '4 dưới 8 nhưng bên phải 5 ⇒ false'] },
    { ...T('isValidIndex', [7]), an: true },
    { ...T('isValidIndex', XICH), an: true, moTa: ['1 000-deep chain, increasing ⇒ true', 'Chuỗi sâu 1 000, tăng dần ⇒ true'] },
    { ...T('isValidIndex', [2147483647, 1]), an: true },
  ],
  saiMau: [
    { ten: ['Compares each node only with its children', 'Chỉ so mỗi nút với hai con'], ma: 'function isValidIndex(root) {\n  function ok(n) { if (!n) return true; if (n.left && n.left.val >= n.val) return false; if (n.right && n.right.val <= n.val) return false; return ok(n.left) && ok(n.right); }\n  return ok(root);\n}\n' },
    { ten: ['Allows duplicates (<=)', 'Cho phép trùng (<=)'], ma: 'function isValidIndex(root) {\n  function ok(n, lo, hi) { if (!n) return true; if (n.val < lo || n.val > hi) return false; return ok(n.left, lo, n.val) && ok(n.right, n.val, hi); }\n  return ok(root, -Infinity, Infinity);\n}\n' },
  ],
});

/* ── 5 (đợt 2). Phần tử nhỏ thứ k — in-order dừng sớm, O(h + k) ── */
function kthSmallestScore(root, k) {
  var stack = [], node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; } // go to the smallest unvisited key
    node = stack.pop();
    if (--k === 0) return node.val; // the k-th key popped in in-order is the k-th smallest — stop here
    node = node.right;
  }
  return null; // k larger than the tree (not tested)
}
const D5 = bai({
  ten: 'Scholarship shortlist: the k-th best rank without sorting everything', kho: 'MEDIUM', phut: 20, ham: 'kthSmallestScore',
  kieu: { args: ['TreeNode', 'int'], ra: 'int' },
  en: `<p>The scholarship office stores applicants' rank numbers in a BST (distinct keys; rank 1 is best). Committee members repeatedly ask "who is the k-th best?", usually for small k.</p>
<p>Write <code>kthSmallestScore(root, k)</code> returning the k-th smallest key (1-based, 1 ≤ k ≤ number of nodes).</p>
<p>Equivalent LeetCode pattern: <i>Kth Smallest Element in a BST</i>. The large check asks 20 000 questions with k ≤ 20 on a tree of 200 000 keys: an in-order walk that collects all keys each time is too slow — stop after k steps.</p>`,
  vi: `<p>Phòng học bổng lưu số thứ hạng của ứng viên trong một BST (khoá khác nhau; hạng 1 là tốt nhất). Thành viên hội đồng liên tục hỏi "ai đứng thứ k?", thường với k nhỏ.</p>
<p>Viết <code>kthSmallestScore(root, k)</code> trả về khoá nhỏ thứ k (đếm từ 1, 1 ≤ k ≤ số nút).</p>
<p>Tương đương dạng LeetCode: <i>Kth Smallest Element in a BST</i>. Kiểm lớn hỏi 20 000 câu với k ≤ 20 trên cây 200 000 khoá: duyệt trung thứ tự gom hết khoá mỗi lần là quá chậm — hãy dừng sau k bước.</p>`,
  dauVao: ['root — non-empty BST; k — 1 ≤ k ≤ nodes.', 'root — BST không rỗng; k — 1 ≤ k ≤ số nút.'],
  dauRa: ['number — the k-th smallest key.', 'number — khoá nhỏ thứ k.'],
  rangBuoc: [['1 ≤ nodes ≤ 2·10⁵.', '1 ≤ số nút ≤ 2·10⁵.'], ['Target O(h + k) per query.', 'Mục tiêu O(h + k) mỗi truy vấn.']],
  goiY: [
    ['In-order visits keys in increasing order, so the k-th visited key is the answer.', 'Trung thứ tự thăm khoá theo thứ tự tăng, nên khoá thứ k được thăm là đáp án.'],
    ['Use the iterative in-order with a stack (push the left spine, pop, go right) and return as soon as you have popped k nodes — you never touch the rest of the tree.', 'Dùng trung thứ tự lặp với ngăn xếp (đẩy cả sườn trái, lấy ra, sang phải) và trả về ngay khi đã lấy ra k nút — không chạm tới phần còn lại của cây.'],
  ],
  loi: [
    ['Building the full sorted array of keys on every call: O(n) per query ⇒ 4·10⁹ steps on the large check.', 'Dựng cả mảng khoá đã sắp ở mỗi lời gọi: O(n) mỗi truy vấn ⇒ 4·10⁹ bước ở kiểm lớn.'],
    ['Off by one: returning the key after k pops, or treating k as 0-based.', 'Lệch một: trả khoá sau k + 1 lần lấy ra, hoặc coi k là đếm từ 0.'],
    ['A recursive in-order that "finds" the answer but keeps recursing through the whole tree because the return value is ignored.', 'Trung thứ tự đệ quy "tìm thấy" đáp án nhưng vẫn đệ quy hết cây vì giá trị trả về bị bỏ qua.'],
  ],
  gt: ['The iterative in-order pops keys in increasing order; before the first pop it pushes the left spine (h nodes), and each later pop does O(1) amortised work plus pushing a left spine of the right child. Stopping at the k-th pop therefore costs O(h + k): with h ≈ 18 and k ≤ 20 that is about 40 node visits per query instead of 200 000. Memory O(h) for the stack.', 'Trung thứ tự lặp lấy khoá ra theo thứ tự tăng; trước lần lấy đầu nó đẩy sườn trái (h nút), và mỗi lần lấy sau tốn O(1) khấu hao cộng việc đẩy sườn trái của con phải. Dừng ở lần lấy thứ k vì vậy tốn O(h + k): với h ≈ 18 và k ≤ 20 là khoảng 40 lần thăm nút mỗi truy vấn thay vì 200 000. Bộ nhớ O(h) cho ngăn xếp.'],
  kn: ['binary search tree', 'iterative in-order', 'early exit'],
  tns: [tn('k-th smallest', 'nhỏ thứ k'), tn('left spine', 'sườn trái'), tn('early exit', 'dừng sớm'), tn('amortised', 'khấu hao')],
  dau: `/**
 * root: BST { val, left, right }, k: 1-based rank
 * returns the k-th smallest key
 */
function kthSmallestScore(root, k) {
  // Write your solution here
  return root.val;
}
`,
  giai: '// Reference solution — iterative in-order with a stack, stop at the k-th pop.\n' + nguon(kthSmallestScore),
  cases: [
    { ...T('kthSmallestScore', [5, 3, 6, 2, 4, null, null, 1], 3), moTa: ['1 2 3 4 5 6 ⇒ 3rd is 3', '1 2 3 4 5 6 ⇒ thứ 3 là 3'] },
    { ...T('kthSmallestScore', [5, 3, 6, 2, 4, null, null, 1], 1), moTa: ['k = 1 ⇒ the minimum', 'k = 1 ⇒ nhỏ nhất'] },
    { ...T('kthSmallestScore', [8], 1), moTa: ['One node', 'Một nút'] },
    { ...T('kthSmallestScore', [5, 3, 6, 2, 4, null, null, 1], 6), an: true, moTa: ['k = n ⇒ the maximum', 'k = n ⇒ lớn nhất'] },
    { ...T('kthSmallestScore', [20, 10, 30, 5, 15, 25, 35], 4), an: true, moTa: ['The root itself', 'Chính là gốc'] },
    { ...T('kthSmallestScore', XICH, 777), an: true, moTa: ['1 000-deep chain', 'Chuỗi sâu 1 000'] },
    { ...T('kthSmallestScore', [50, 30, 70, 20, 40, 60, 80, null, 25, 35], 5), an: true },
    { ...T('kthSmallestScore', [3, 1, 4, null, 2], 2), an: true },
  ],
  perf: [{
    moTa: ['Performance: 20 000 queries with k ≤ 20 on 200 000 keys (collecting every key per query ⇒ 4·10⁹ visits)', 'Hiệu năng: 20 000 truy vấn với k ≤ 20 trên 200 000 khoá (gom mọi khoá mỗi truy vấn ⇒ 4·10⁹ lần thăm)'],
    than: CAY_LON + ' var t = 0; for (var q = 0; q < 20000; q++) t += kthSmallestScore(root, 1 + R(20)); t += kthSmallestScore(root, n); return t;',
  }],
  saiMau: [
    { ten: ['Full in-order into an array every call', 'Duyệt trung thứ tự gom cả mảng mỗi lần gọi'], chiHieuNang: true, ma: 'function kthSmallestScore(root, k) {\n  var a = [], st = [], n = root;\n  while (n || st.length) { while (n) { st.push(n); n = n.left; } n = st.pop(); a.push(n.val); n = n.right; }\n  return a[k - 1];\n}\n' },
    { ten: ['k treated as 0-based', 'Coi k đếm từ 0'], ma: 'function kthSmallestScore(root, k) {\n  var st = [], n = root, i = 0;\n  while (n || st.length) { while (n) { st.push(n); n = n.left; } n = st.pop(); if (i++ === k) return n.val; n = n.right; }\n  return null;\n}\n' },
  ],
});

/* ── 6 (đợt 2). Xoá khoá khỏi BST — quy ước: nút hai con lấy khoá KẾ TIẾP (successor) ── */
function deleteKey(root, key) {
  if (!root) return null;
  if (key < root.val) { root.left = deleteKey(root.left, key); return root; }
  if (key > root.val) { root.right = deleteKey(root.right, key); return root; }
  if (!root.left) return root.right;  // 0 or 1 child: the child (or null) takes the node's place
  if (!root.right) return root.left;
  var s = root.right;                 // 2 children: smallest key of the right subtree = in-order successor
  while (s.left) s = s.left;
  root.val = s.val;                   // copy it up …
  root.right = deleteKey(root.right, s.val); // … and delete it from the right subtree (it has no left child)
  return root;
}
const D6 = bai({
  ten: 'Withdrawn course code: delete a key from the catalogue BST', kho: 'MEDIUM', phut: 25, ham: 'deleteKey',
  kieu: { args: ['TreeNode?', 'int'], ra: 'TreeNode?' },
  yc: [
    ['Write the function in <code>solution.js</code> and <b>return</b> the root of the resulting tree.', 'Viết hàm trong <code>solution.js</code> và <b>trả về</b> gốc của cây kết quả.'],
    ['You may modify the tree in place; the root may change (or become null).', 'Được sửa cây tại chỗ; gốc có thể đổi (hoặc thành null).'],
    ['Follow the convention exactly: a node with two children is replaced by its in-order <b>successor</b>.', 'Theo đúng quy ước: nút có hai con được thay bằng khoá <b>kế tiếp</b> trong trung thứ tự (successor).'],
  ],
  en: `<p>The training department keeps course codes (distinct integers) in a BST. When a course is withdrawn, its code must be removed and the tree must remain a BST. To make every system produce the same tree, the department fixes the convention:</p>
<ul><li>key not present ⇒ the tree is unchanged;</li><li>node with no child ⇒ removed; one child ⇒ that child takes its place;</li><li>two children ⇒ copy the <b>smallest key of the right subtree</b> (the in-order successor) into the node, then delete that key from the right subtree.</li></ul>
<p>Write <code>deleteKey(root, key)</code> returning the new root. Checks print the result as a level-order array.</p>
<p>Equivalent LeetCode pattern: <i>Delete Node in a BST</i> (with the successor convention fixed).</p>`,
  vi: `<p>Phòng đào tạo giữ mã môn (số nguyên khác nhau) trong một BST. Khi một môn bị rút, mã của nó phải bị xoá và cây vẫn phải là BST. Để mọi hệ thống cho ra cùng một cây, phòng quy ước:</p>
<ul><li>khoá không có ⇒ cây giữ nguyên;</li><li>nút không con ⇒ bỏ đi; một con ⇒ con đó thế chỗ;</li><li>hai con ⇒ chép <b>khoá nhỏ nhất của cây con phải</b> (khoá kế tiếp trong trung thứ tự) vào nút, rồi xoá khoá đó khỏi cây con phải.</li></ul>
<p>Viết <code>deleteKey(root, key)</code> trả về gốc mới. Các kiểm in kết quả dạng mảng theo tầng.</p>
<p>Tương đương dạng LeetCode: <i>Delete Node in a BST</i> (đã cố định quy ước successor).</p>`,
  dauVao: ['root — BST or null; key — integer.', 'root — BST hoặc null; key — số nguyên.'],
  dauRa: ['The root of the BST without key (level-order array in the checks).', 'Gốc của BST không còn key (mảng theo tầng trong các kiểm).'],
  rangBuoc: [['0 ≤ nodes ≤ 10⁴; depth ≤ 1 000.', '0 ≤ số nút ≤ 10⁴; độ sâu ≤ 1 000.'], ['Target O(h).', 'Mục tiêu O(h).']],
  goiY: [
    ['Search like a BST lookup, recursing into one side and re-attaching the returned subtree: <code>root.left = deleteKey(root.left, key)</code>.', 'Tìm như tra BST, đệ quy vào một phía rồi gắn lại cây con trả về: <code>root.left = deleteKey(root.left, key)</code>.'],
    ['At the key: handle 0/1 child by returning the other child. With 2 children, walk to the leftmost node of the right subtree, copy its key, then delete that key from the right subtree (it has at most a right child).', 'Tại khoá: trường hợp 0/1 con thì trả con còn lại. Hai con thì đi tới nút trái nhất của cây con phải, chép khoá của nó, rồi xoá khoá đó khỏi cây con phải (nó tối đa chỉ có con phải).'],
  ],
  loi: [
    ['Detaching the successor with <code>parent.left = null</code>: its right subtree is lost.', 'Tháo successor bằng <code>parent.left = null</code>: mất luôn cây con phải của nó.'],
    ['Using the predecessor (largest key of the left subtree): still a BST, but not the agreed tree — the checks compare exact shapes.', 'Dùng predecessor (khoá lớn nhất của cây con trái): vẫn là BST, nhưng không phải cây đã quy ước — các kiểm so đúng hình dạng.'],
    ['Forgetting to return the (possibly new) root, or not re-attaching the recursive result to the parent.', 'Quên trả gốc (có thể đã đổi), hoặc không gắn kết quả đệ quy lại vào cha.'],
  ],
  gt: ['Correctness follows the three cases. With 0/1 child, splicing the child up keeps the BST order because the whole child subtree was already on the correct side of every ancestor. With 2 children, the successor s is larger than everything in the left subtree and smaller than everything else in the right subtree, so writing s into the node preserves the order; s has no left child, so deleting it from the right subtree is a 0/1-child case. The search and the walk to s follow one root-to-leaf path: O(h) time, O(h) recursion.', 'Tính đúng theo ba trường hợp. 0/1 con: kéo con lên vẫn giữ thứ tự BST vì cả cây con đó vốn đã nằm đúng phía so với mọi tổ tiên. 2 con: successor s lớn hơn mọi thứ trong cây con trái và nhỏ hơn mọi thứ khác trong cây con phải, nên ghi s vào nút vẫn giữ thứ tự; s không có con trái, nên xoá nó khỏi cây con phải là trường hợp 0/1 con. Việc tìm và đi tới s nằm trên một đường gốc–lá: O(h) thời gian, O(h) đệ quy.'],
  kn: ['binary search tree', 'deletion', 'in-order successor'],
  tns: [tn('in-order successor', 'khoá kế tiếp trong trung thứ tự'), tn('predecessor', 'khoá liền trước'), tn('splice', 'nối tắt / kéo con lên'), tn('re-attach', 'gắn lại')],
  dau: `/**
 * root: BST { val, left, right } | null, key: number
 * returns the root after deleting key (two children => replace with the in-order successor)
 */
function deleteKey(root, key) {
  // Write your solution here
  return root;
}
`,
  giai: '// Reference solution — recursive delete; two children ⇒ copy the in-order successor and delete it on the right.\n' + nguon(deleteKey),
  cases: [
    { ...TC('deleteKey', [5, 3, 6, 2, 4, null, 7], 3), moTa: ['3 has two children ⇒ successor 4 moves up', '3 có hai con ⇒ successor 4 lên thay'] },
    { ...TC('deleteKey', [5, 3, 6, 2, 4, null, 7], 0), moTa: ['Missing key ⇒ unchanged', 'Khoá không có ⇒ giữ nguyên'] },
    { ...TC('deleteKey', [5, 3, 6, 2, 4, null, 7], 6), moTa: ['One child ⇒ 7 takes its place', 'Một con ⇒ 7 thế chỗ'] },
    { ...TC('deleteKey', [], 1), an: true },
    { ...TC('deleteKey', [1], 1), an: true, moTa: ['Delete the only node ⇒ []', 'Xoá nút duy nhất ⇒ []'] },
    { ...TC('deleteKey', [50, 30, 70, 20, 40, 60, 80, null, null, null, null, 55, 65, null, null, null, 58], 50), an: true, moTa: ['Root with two children; the successor has a right child', 'Gốc hai con; successor có con phải'] },
    { ...TC('deleteKey', [10, 5, 15, 2], 2), an: true, moTa: ['Leaf', 'Lá'] },
    { ...TC('deleteKey', [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 3), an: true },
    { ...TC('deleteKey', [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 8), an: true },
  ],
  saiMau: [
    { ten: ['Uses the in-order predecessor', 'Dùng predecessor'], ma: 'function deleteKey(root, key) {\n  if (!root) return null;\n  if (key < root.val) { root.left = deleteKey(root.left, key); return root; }\n  if (key > root.val) { root.right = deleteKey(root.right, key); return root; }\n  if (!root.left) return root.right; if (!root.right) return root.left;\n  var p = root.left; while (p.right) p = p.right;\n  root.val = p.val; root.left = deleteKey(root.left, p.val);\n  return root;\n}\n' },
    { ten: ['Drops the successor\'s right subtree', 'Làm mất cây con phải của successor'], ma: 'function deleteKey(root, key) {\n  if (!root) return null;\n  if (key < root.val) { root.left = deleteKey(root.left, key); return root; }\n  if (key > root.val) { root.right = deleteKey(root.right, key); return root; }\n  if (!root.left) return root.right; if (!root.right) return root.left;\n  var par = root, s = root.right; while (s.left) { par = s; s = s.left; }\n  root.val = s.val;\n  if (par === root) par.right = null; else par.left = null;\n  return root;\n}\n' },
  ],
});

export default mod('dsa-5-3-bst', '5.3 Binary search trees: prune, floor/ceil, in-order', [D1, D2, D3, D4, D5, D6]);
