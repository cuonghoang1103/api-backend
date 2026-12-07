/** Coding Interview Prep · 3.3 — Danh sách liên kết: nút giả khi chèn, cắt-nối khi xoay, hai danh sách phụ khi tách ổn định, merge sort trên danh sách. Đề tự soạn (không trùng đề LeetCode của bài). */
import { mod, bai, tn, nguon, TAO } from './_dsa.mjs';

const NUT = `<p>A node is <code>{ val, next }</code>; the list ends with <code>next === null</code>, and an empty list is <code>null</code>. The grader builds the list from an array, calls your function, and reads the returned list back into an array.</p>`;
const NUT_VI = `<p>Một nút là <code>{ val, next }</code>; danh sách kết thúc khi <code>next === null</code>, danh sách rỗng là <code>null</code>. Máy chấm dựng danh sách từ một mảng, gọi hàm của bạn, rồi đọc danh sách trả về thành mảng.</p>`;
const ds = (fn, a, ...rest) => `__raDs(${fn}(__ds(${JSON.stringify(a)})${rest.map((x) => `, ${JSON.stringify(x)}`).join('')}))`;
const hienDs = (fn, a, ...rest) => `${fn}(list ${JSON.stringify(a)}${rest.map((x) => `, ${JSON.stringify(x)}`).join('')})`;
/** ca danh sách: goi dùng __ds/__raDs (boc), hien là chữ dễ đọc */
const ca = (o, fn, a, ...rest) => ({ ...o, goi: `(function () {\n${TAO}\nreturn (${ds(fn, a, ...rest)});\n})()`, hien: hienDs(fn, a, ...rest) });

/* ── 1. Nút giả: chèn một đăng ký vào danh sách đã sắp ── */
function insertSorted(head, val) {
  var dummy = { val: 0, next: head }; // a fake node BEFORE the head: inserting at the front is no longer a special case
  var prev = dummy;
  // walk while the next node is <= val, so equal values keep their order (the new one goes after them)
  while (prev.next !== null && prev.next.val <= val) prev = prev.next;
  prev.next = { val: val, next: prev.next };
  return dummy.next; // the head may have changed
}

/* ── 2. Cắt và nối: đưa k bài cuối của playlist lên đầu ── */
function moveLastToFront(head, k) {
  if (head === null) return null;
  var n = 1, tail = head;
  while (tail.next !== null) { tail = tail.next; n++; } // one pass: length + tail
  k = k % n;                                           // k may be far larger than the list
  if (k === 0) return head;
  var newTail = head;
  for (var i = 1; i < n - k; i++) newTail = newTail.next; // the (n-k)-th node becomes the new tail
  var newHead = newTail.next;
  newTail.next = null; // cut…
  tail.next = head;    // …and glue the old tail to the old head
  return newHead;
}

/* ── 3. Hai danh sách phụ: tách ổn định theo mức ưu tiên ── */
function priorityFirst(head, x) {
  var lowDummy = { val: 0, next: null }, highDummy = { val: 0, next: null };
  var low = lowDummy, high = highDummy; // tails of the two lists being built
  for (var cur = head; cur !== null; cur = cur.next) {
    if (cur.val < x) { low.next = cur; low = cur; }   // append at the TAIL ⇒ relative order is kept
    else { high.next = cur; high = cur; }
  }
  high.next = null;         // the last "high" node may still point into the old list — cut it, or you get a cycle
  low.next = highDummy.next; // glue: all urgent tickets, then the rest
  return lowDummy.next;
}

/* ── 4. Merge sort trên danh sách liên kết ── */
function mergeLists(a, b) {
  var dummy = { val: 0, next: null }, tail = dummy;
  while (a !== null && b !== null) {      // ITERATIVE merge: a recursive one is n frames deep
    if (a.val <= b.val) { tail.next = a; a = a.next; } // <= keeps equal timestamps in their original order (stable)
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}
function sortLog(head) {
  if (head === null || head.next === null) return head;
  var slow = head, fast = head.next;      // fast starts one ahead ⇒ slow stops at the END of the left half
  while (fast !== null && fast.next !== null) { slow = slow.next; fast = fast.next.next; }
  var right = slow.next;
  slow.next = null;                        // split into two lists
  return mergeLists(sortLog(head), sortLog(right)); // recursion depth is only log2(n)
}

const D1 = bai({
  ten: 'Exam registration: insert into a sorted linked list', kho: 'EASY', phut: 15, ham: 'insertSorted', kieu: '(ListNode head, int val) -> ListNode',
  en: `<p>The exam office keeps re-take registrations as a singly linked list ordered by registration number (ascending). Late registrations arrive one at a time and must be inserted <b>in place</b>, keeping the order; if the number already exists, the new node goes <b>after</b> the existing ones.</p>
<p>Write <code>insertSorted(head, val)</code> that inserts a new node with value <code>val</code> and returns the head of the list (which changes when the new value is the smallest).</p>${NUT}`,
  vi: `<p>Phòng khảo thí giữ danh sách đăng ký thi lại dưới dạng danh sách liên kết đơn sắp theo số đăng ký (tăng dần). Đăng ký muộn đến từng cái một và phải được chèn <b>tại chỗ</b>, giữ thứ tự; nếu số đó đã có, nút mới đứng <b>sau</b> các nút sẵn có.</p>
<p>Viết <code>insertSorted(head, val)</code> chèn một nút mới giá trị <code>val</code> và trả về đầu danh sách (đầu đổi khi giá trị mới là nhỏ nhất).</p>${NUT_VI}`,
  dauVao: ['head — a sorted list (or null); val — an integer.', 'head — danh sách đã sắp (hoặc null); val — số nguyên.'],
  dauRa: ['The head of the list after insertion.', 'Đầu danh sách sau khi chèn.'],
  rangBuoc: [['0 ≤ length ≤ 10⁴.', '0 ≤ độ dài ≤ 10⁴.'], ['O(n) time, O(1) extra memory — do not copy into an array.', 'O(n) thời gian, O(1) bộ nhớ phụ — đừng chép ra mảng.']],
  goiY: [
    ['There are three cases: empty list, insert before the head, insert somewhere after it. A <b>dummy node</b> in front of the head turns them into one case.', 'Có ba trường hợp: danh sách rỗng, chèn trước đầu, chèn đâu đó phía sau. Một <b>nút giả</b> đặt trước đầu biến chúng thành một trường hợp.'],
    ['Walk a pointer <code>prev</code> from the dummy while <code>prev.next.val &lt;= val</code>; then link the new node between <code>prev</code> and <code>prev.next</code>; return <code>dummy.next</code>.', 'Đi con trỏ <code>prev</code> từ nút giả khi <code>prev.next.val &lt;= val</code>; rồi nối nút mới giữa <code>prev</code> và <code>prev.next</code>; trả về <code>dummy.next</code>.'],
  ],
  loi: [
    ['Returning the old <code>head</code> unconditionally: when <code>val</code> is the smallest the new node is lost.', 'Luôn trả về <code>head</code> cũ: khi <code>val</code> nhỏ nhất thì nút mới bị mất.'],
    ['Reading <code>cur.next.val</code> without checking <code>cur.next !== null</code> ⇒ <code>TypeError</code> when inserting at the end or into an empty list.', 'Đọc <code>cur.next.val</code> mà không kiểm <code>cur.next !== null</code> ⇒ <code>TypeError</code> khi chèn ở cuối hoặc vào danh sách rỗng.'],
    ['Overwriting <code>prev.next</code> before saving it: the rest of the list is cut off. Create the node as <code>{ val, next: prev.next }</code> first.', 'Ghi đè <code>prev.next</code> trước khi giữ lại nó: phần còn lại của danh sách bị cắt mất. Tạo nút <code>{ val, next: prev.next }</code> trước.'],
  ],
  gt: ['The dummy node guarantees every real node, including the head, has a predecessor, so "insert after prev" covers all positions. The loop stops at the last node whose value is ≤ val, which puts duplicates in arrival order. One walk ⇒ O(n) time, O(1) extra memory (one new node).', 'Nút giả bảo đảm mọi nút thật, kể cả đầu, đều có nút đứng trước, nên "chèn sau prev" phủ mọi vị trí. Vòng lặp dừng ở nút cuối cùng có giá trị ≤ val, nên giá trị trùng đứng theo thứ tự đến. Một lượt đi ⇒ O(n) thời gian, O(1) bộ nhớ phụ (một nút mới).'],
  kn: ['linked list', 'dummy node'],
  tns: [tn('dummy (sentinel) node', 'nút giả (lính canh)', 'nút đặt trước đầu để mọi nút đều có nút đứng trước.'), tn('singly linked list', 'danh sách liên kết đơn'), tn('in place', 'tại chỗ', 'sửa liên kết, không dựng cấu trúc mới.')],
  dau: `/**
 * head: { val, next } | null — sorted ascending; val: number
 * returns the head after inserting a new node with value val (after any equal values)
 */
function insertSorted(head, val) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — dummy node, one walk.\n' + nguon(insertSorted),
  cases: [
    ca({}, 'insertSorted', [101, 105, 110], 107),
    ca({ moTa: ['New smallest value ⇒ new head', 'Giá trị nhỏ nhất mới ⇒ đầu mới'] }, 'insertSorted', [101, 105], 99),
    ca({ moTa: ['Empty list', 'Danh sách rỗng'] }, 'insertSorted', [], 5),
    ca({ an: true, moTa: ['Insert at the end', 'Chèn ở cuối'] }, 'insertSorted', [1, 2, 3], 9),
    ca({ an: true }, 'insertSorted', [4, 4, 4], 4),
    ca({ an: true }, 'insertSorted', [-5, 0, 5], -1),
    ca({ an: true }, 'insertSorted', [7], 7),
  ],
  saiMau: [
    { ten: ['Always returns the old head', 'Luôn trả về đầu cũ'], ma: 'function insertSorted(head, val) {\n  if (!head) return { val: val, next: null };\n  var cur = head;\n  while (cur.next && cur.next.val <= val) cur = cur.next;\n  cur.next = { val: val, next: cur.next };\n  return head;\n}\n' },
  ],
});

const D2 = bai({
  ten: 'Playlist: move the last k songs to the front', kho: 'MEDIUM', phut: 20,
  en: `<p>The campus radio stores tonight's playlist as a singly linked list. The DJ wants the last <code>k</code> songs moved to the front, in the same order (a "rotation"). <code>k</code> comes from a slider and can be much larger than the playlist — rotating by the list length gives the same playlist back.</p>
<p>Write <code>moveLastToFront(head, k)</code> that does this by <b>relinking</b> nodes and returns the new head.</p>${NUT}`,
  vi: `<p>Đài phát thanh của trường lưu playlist tối nay dưới dạng danh sách liên kết đơn. DJ muốn đưa <code>k</code> bài cuối lên đầu, giữ nguyên thứ tự (một phép "xoay"). <code>k</code> lấy từ một thanh trượt và có thể lớn hơn nhiều so với playlist — xoay đúng bằng độ dài danh sách thì ra lại playlist cũ.</p>
<p>Viết <code>moveLastToFront(head, k)</code> làm việc đó bằng cách <b>nối lại</b> các nút và trả về đầu mới.</p>${NUT_VI}`,
  dauVao: ['head — a list (or null); k — integer ≥ 0.', 'head — danh sách (hoặc null); k — số nguyên ≥ 0.'],
  dauRa: ['The new head.', 'Đầu mới.'],
  rangBuoc: [['0 ≤ length ≤ 200 000; 0 ≤ k ≤ 2·10⁹.', '0 ≤ độ dài ≤ 200 000; 0 ≤ k ≤ 2·10⁹.'], ['Target: O(n) time, O(1) extra memory.', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ phụ.']],
  goiY: [
    ['Rotating one song at a time is k walks to the tail. Instead: how many songs stay at the back? <code>n − (k mod n)</code>.', 'Xoay từng bài một là k lần đi tới đuôi. Thay vào đó: bao nhiêu bài ở lại phía sau? <code>n − (k mod n)</code>.'],
    ['One pass finds n and the tail. Reduce <code>k %= n</code> (0 ⇒ unchanged). Walk to node number n − k: it becomes the new tail, its <code>next</code> is the new head; cut there and attach the old tail to the old head.', 'Một lượt tìm n và đuôi. Rút gọn <code>k %= n</code> (0 ⇒ giữ nguyên). Đi tới nút thứ n − k: nó thành đuôi mới, <code>next</code> của nó là đầu mới; cắt ở đó và nối đuôi cũ vào đầu cũ.'],
  ],
  loi: [
    ['Forgetting <code>k %= n</code>: with k = 2·10⁹ the "walk n − k steps" goes negative, or a step-by-step loop runs two billion times.', 'Quên <code>k %= n</code>: với k = 2·10⁹ thì "đi n − k bước" thành số âm, hoặc vòng xoay từng bước chạy hai tỉ lần.'],
    ['Not cutting <code>newTail.next = null</code>: the list becomes a cycle and anything that walks it never ends.', 'Không cắt <code>newTail.next = null</code>: danh sách thành vòng và mọi thứ đi trên nó chạy mãi.'],
    ['Off-by-one when walking to the new tail (n − k nodes, i.e. n − k − 1 steps from the head): the playlist is rotated by k ± 1.', 'Lệch một khi đi tới đuôi mới (n − k nút, tức n − k − 1 bước từ đầu): playlist bị xoay k ± 1.'],
    ['Rotating one song per step (walk to the tail, move it to the front) k mod n times: O(n·k) — the 200 000-song check times out.', 'Xoay từng bài (đi tới đuôi, đưa lên đầu) k mod n lần: O(n·k) — kiểm 200 000 bài hết giờ.'],
  ],
  gt: ['A rotation by k is one cut and one glue: the last k nodes keep their order and the first n − k keep theirs. After reducing k modulo n (rotating by n is the identity) we need the node at position n − k, which takes at most one more walk. Total two passes ⇒ O(n) time, O(1) extra memory, no node is copied. The step-by-step version costs O(n) per song moved ⇒ O(n·k).', 'Xoay k là một lần cắt và một lần nối: k nút cuối giữ thứ tự của chúng, n − k nút đầu giữ thứ tự của chúng. Sau khi rút k modulo n (xoay n là giữ nguyên) ta cần nút ở vị trí n − k, tốn thêm tối đa một lượt đi. Tổng hai lượt ⇒ O(n) thời gian, O(1) bộ nhớ phụ, không chép nút nào. Bản xoay từng bước tốn O(n) cho mỗi bài được chuyển ⇒ O(n·k).'],
  kn: ['linked list', 'rotation'],
  tns: [tn('rotate', 'xoay'), tn('tail', 'đuôi (nút cuối)'), tn('relink', 'nối lại liên kết'), tn('cycle', 'vòng (chu trình)')],
  dau: `/**
 * head: { val, next } | null, k: number
 * returns the new head after moving the last k nodes to the front
 */
function moveLastToFront(head, k) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — length + tail in one pass, k %= n, cut once, glue once.\n' + nguon(moveLastToFront),
  cases: [
    ca({}, 'moveLastToFront', ['intro', 'song A', 'song B', 'song C', 'outro'], 2),
    ca({ moTa: ['k larger than the playlist (7 % 3 = 1)', 'k lớn hơn playlist (7 % 3 = 1)'] }, 'moveLastToFront', [1, 2, 3], 7),
    ca({ moTa: ['k = 0 ⇒ unchanged', 'k = 0 ⇒ giữ nguyên'] }, 'moveLastToFront', [1, 2, 3], 0),
    ca({ an: true }, 'moveLastToFront', [], 5),
    ca({ an: true, moTa: ['k = n ⇒ unchanged', 'k = n ⇒ giữ nguyên'] }, 'moveLastToFront', [1, 2, 3, 4], 4),
    ca({ an: true }, 'moveLastToFront', [9], 1000000000),
    ca({ an: true, moTa: ['Huge k', 'k rất lớn'] }, 'moveLastToFront', [1, 2, 3, 4, 5, 6], 2000000001),
    ca({ an: true }, 'moveLastToFront', [1, 2], 1),
  ],
  perf: [{
    moTa: ['Performance: 200 000 songs, k = 100 000 (rotating one song at a time is O(n·k))', 'Hiệu năng: 200 000 bài, k = 100 000 (xoay từng bài là O(n·k))'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = i; var r = __raDs(moveLastToFront(__ds(a), 100000 + 3 * n)), s = 0; for (var j = 0; j < r.length; j += 1000) s += r[j] * (j + 1); return { length: r.length, first: r.slice(0, 3), last: r[r.length - 1], checksum: s };',
  }],
  saiMau: [
    { ten: ['O(n·k): move the tail to the front k % n times', 'O(n·k): đưa đuôi lên đầu k % n lần'], chiHieuNang: true, ma: 'function moveLastToFront(head, k) {\n  if (!head || !head.next) return head;\n  var n = 0; for (var c = head; c; c = c.next) n++;\n  for (var s = 0; s < k % n; s++) { var p = head; while (p.next.next) p = p.next; var t = p.next; p.next = null; t.next = head; head = t; }\n  return head;\n}\n' },
    { ten: ['Walks one node too far (rotates by k − 1)', 'Đi quá một nút (xoay k − 1)'], ma: 'function moveLastToFront(head, k) {\n  if (!head) return null;\n  var n = 1, tail = head; while (tail.next) { tail = tail.next; n++; }\n  k %= n; if (!k) return head;\n  var nt = head; for (var i = 0; i < n - k; i++) nt = nt.next;\n  if (!nt || !nt.next) return head;\n  var nh = nt.next; nt.next = null; tail.next = head; return nh;\n}\n' },
  ],
});

const D3 = bai({
  ten: 'Help desk: urgent tickets first, order kept', kho: 'MEDIUM', phut: 20, ham: 'priorityFirst', kieu: '(ListNode head, int x) -> ListNode',
  en: `<p>The IT help desk queue is a linked list of ticket priority numbers (smaller = more urgent). Before the morning stand-up, every ticket with priority <b>below</b> <code>x</code> must move ahead of the others. Inside each part the original order must stay the same — people who reported first are served first.</p>
<p>Write <code>priorityFirst(head, x)</code> that rearranges the <b>existing nodes</b> and returns the new head.</p>${NUT}`,
  vi: `<p>Hàng đợi bộ phận hỗ trợ IT là danh sách liên kết các số ưu tiên của phiếu (số nhỏ = gấp hơn). Trước buổi họp sáng, mọi phiếu có ưu tiên <b>nhỏ hơn</b> <code>x</code> phải lên trước các phiếu còn lại. Trong mỗi phần, thứ tự ban đầu giữ nguyên — ai báo trước được xử lý trước.</p>
<p>Viết <code>priorityFirst(head, x)</code> sắp lại <b>các nút có sẵn</b> và trả về đầu mới.</p>${NUT_VI}`,
  dauVao: ['head — a list (or null); x — an integer.', 'head — danh sách (hoặc null); x — số nguyên.'],
  dauRa: ['The new head.', 'Đầu mới.'],
  rangBuoc: [['0 ≤ length ≤ 200 000.', '0 ≤ độ dài ≤ 200 000.'], ['O(n) time, O(1) extra memory.', 'O(n) thời gian, O(1) bộ nhớ phụ.']],
  goiY: [
    ['Build two separate lists while you walk: "urgent" and "the rest". Two dummy heads make the first append easy.', 'Vừa đi vừa dựng hai danh sách riêng: "gấp" và "còn lại". Hai nút giả làm lần thêm đầu tiên dễ dàng.'],
    ['Always append at the TAIL of each list (keep a tail pointer) — that is what keeps the order. At the end set the last node of "the rest" to <code>null</code> and glue the two lists.', 'Luôn thêm vào ĐUÔI mỗi danh sách (giữ con trỏ đuôi) — chính điều đó giữ thứ tự. Cuối cùng đặt nút cuối của "còn lại" trỏ <code>null</code> rồi nối hai danh sách.'],
  ],
  loi: [
    ['Moving urgent nodes to the FRONT of the list one by one: they end up in reverse order (<code>[5, 1, 2]</code>, x = 3 gives <code>[2, 1, 5]</code>).', 'Đưa từng nút gấp lên ĐẦU danh sách: chúng bị đảo ngược thứ tự (<code>[5, 1, 2]</code>, x = 3 ra <code>[2, 1, 5]</code>).'],
    ['Forgetting <code>high.next = null</code>: the last "rest" node still points to an urgent node behind it ⇒ a cycle.', 'Quên <code>high.next = null</code>: nút "còn lại" cuối vẫn trỏ tới một nút gấp phía sau nó ⇒ thành vòng.'],
    ['Using <code>&lt;=</code>: priority exactly <code>x</code> is not urgent.', 'Dùng <code>&lt;=</code>: ưu tiên đúng bằng <code>x</code> không phải gấp.'],
  ],
  gt: ['Every node is visited once and appended to the tail of exactly one of two lists, so each list keeps the original relative order (a stable partition). The dummies remove the "first node of a list" special case; cutting the tail of the second list prevents a cycle, because that node\'s old <code>next</code> may point to a node that moved. O(n) time, O(1) extra memory — no new nodes.', 'Mỗi nút được thăm một lần và gắn vào đuôi đúng một trong hai danh sách, nên mỗi danh sách giữ thứ tự tương đối ban đầu (tách ổn định). Nút giả bỏ trường hợp đặc biệt "nút đầu của danh sách"; cắt đuôi danh sách thứ hai chặn vòng lặp, vì <code>next</code> cũ của nút đó có thể trỏ tới một nút đã bị chuyển đi. O(n) thời gian, O(1) bộ nhớ phụ — không tạo nút mới.'],
  kn: ['linked list', 'stable partition', 'dummy node'],
  tns: [tn('stable partition', 'tách ổn định', 'chia hai nhóm mà giữ thứ tự trong mỗi nhóm.'), tn('tail pointer', 'con trỏ đuôi'), tn('cycle', 'vòng (chu trình)')],
  dau: `/**
 * head: { val, next } | null, x: number
 * returns the head after moving every node with val < x before the others (stable)
 */
function priorityFirst(head, x) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — two dummy-headed lists appended at the tail, then glued.\n' + nguon(priorityFirst),
  cases: [
    ca({}, 'priorityFirst', [4, 1, 3, 2, 5, 2], 3),
    ca({ moTa: ['Order inside each part is kept', 'Thứ tự trong mỗi phần giữ nguyên'] }, 'priorityFirst', [5, 1, 2], 3),
    ca({ an: true }, 'priorityFirst', [], 3),
    ca({ an: true, moTa: ['Everything urgent', 'Tất cả đều gấp'] }, 'priorityFirst', [1, 2, 1], 9),
    ca({ an: true, moTa: ['Nothing urgent', 'Không có gì gấp'] }, 'priorityFirst', [7, 8, 9], 1),
    ca({ an: true, moTa: ['Priority equal to x is not urgent', 'Ưu tiên bằng x không gấp'] }, 'priorityFirst', [3, 3, 2, 3, 1], 3),
    ca({ an: true, moTa: ['The last node is urgent (cycle trap)', 'Nút cuối là gấp (bẫy thành vòng)'] }, 'priorityFirst', [6, 7, 1], 5),
  ],
  saiMau: [
    { ten: ['Moves urgent nodes to the front (reverses them)', 'Đưa nút gấp lên đầu (đảo ngược chúng)'], ma: 'function priorityFirst(head, x) {\n  var d = { next: head }, prev = d, cur = head;\n  while (cur) { var nx = cur.next; if (cur.val < x && prev !== d) { prev.next = nx; cur.next = d.next; d.next = cur; } else prev = cur; cur = nx; }\n  return d.next;\n}\n' },
    { ten: ['Forgets to cut the tail (cycle)', 'Quên cắt đuôi (thành vòng)'], ma: 'function priorityFirst(head, x) {\n  var ld = { next: null }, hd = { next: null }, l = ld, h = hd;\n  for (var c = head; c; c = c.next) { if (c.val < x) { l.next = c; l = c; } else { h.next = c; h = c; } }\n  l.next = hd.next;\n  return ld.next;\n}\n' },
  ],
});

const D4 = bai({
  ten: 'Lab logs: sort a linked list of timestamps', kho: 'HARD', phut: 35, ham: 'sortLog', kieu: '(ListNode head) -> ListNode',
  en: `<p>Each PC in a lab streams its log lines into one shared singly linked list, so the timestamps (seconds, integers) arrive out of order. Write <code>sortLog(head)</code> that sorts the list ascending by <b>relinking nodes</b> and returns the new head. Equal timestamps must keep their original relative order.</p>
<p>The list can hold 200 000 lines. Interview follow-up you should be ready for: "now do it without copying the values into an array".</p>${NUT}`,
  vi: `<p>Mỗi máy trong phòng lab đẩy dòng log vào một danh sách liên kết đơn dùng chung, nên các mốc thời gian (giây, số nguyên) đến lộn xộn. Viết <code>sortLog(head)</code> sắp danh sách tăng dần bằng cách <b>nối lại các nút</b> và trả về đầu mới. Mốc bằng nhau phải giữ thứ tự tương đối ban đầu.</p>
<p>Danh sách có thể dài 200 000 dòng. Câu hỏi nối tiếp nên chuẩn bị: "giờ làm mà không chép giá trị ra mảng".</p>${NUT_VI}`,
  dauVao: ['head — a list (or null).', 'head — danh sách (hoặc null).'],
  dauRa: ['The head of the sorted list.', 'Đầu danh sách đã sắp.'],
  rangBuoc: [['0 ≤ length ≤ 200 000; 0 ≤ val ≤ 10⁹.', '0 ≤ độ dài ≤ 200 000; 0 ≤ val ≤ 10⁹.'], ['Target: O(n log n) time; recursion depth must stay small.', 'Mục tiêu: O(n log n) thời gian; độ sâu đệ quy phải nhỏ.']],
  goiY: [
    ['Insertion sort is natural on a list but O(n²). Merge sort only needs "split in half" and "merge two sorted lists" — both are cheap on linked lists (no random access needed).', 'Sắp xếp chèn rất tự nhiên trên danh sách nhưng O(n²). Merge sort chỉ cần "chia đôi" và "trộn hai danh sách đã sắp" — cả hai đều rẻ trên danh sách liên kết (không cần truy cập ngẫu nhiên).'],
    ['Split with slow/fast pointers (start fast one node ahead so slow stops at the end of the left half), cut, sort both halves recursively (depth log n), then merge with a dummy node.', 'Chia bằng con trỏ chậm/nhanh (cho nhanh đi trước một nút để chậm dừng ở cuối nửa trái), cắt, sắp hai nửa bằng đệ quy (sâu log n), rồi trộn với nút giả.'],
    ['Write the MERGE as a loop. A recursive merge goes one frame deeper per node: 200 000 frames overflow the call stack.', 'Viết bước TRỘN bằng vòng lặp. Trộn đệ quy sâu thêm một tầng mỗi nút: 200 000 tầng làm tràn call stack.'],
  ],
  loi: [
    ['Recursive <code>merge(a, b)</code>: correct and pretty, but its depth is the length of the result — <code>RangeError: Maximum call stack size exceeded</code> on the 200 000-line check.', '<code>merge(a, b)</code> đệ quy: đúng và đẹp, nhưng độ sâu bằng độ dài kết quả — <code>RangeError: Maximum call stack size exceeded</code> ở kiểm 200 000 dòng.'],
    ['Splitting with slow = fast = head on a 2-node list: slow ends on the 2nd node, the "left half" is the whole list ⇒ infinite recursion. Start <code>fast = head.next</code>.', 'Chia với slow = fast = head trên danh sách 2 nút: slow dừng ở nút thứ 2, "nửa trái" là cả danh sách ⇒ đệ quy vô hạn. Bắt đầu <code>fast = head.next</code>.'],
    ['Merging with <code>&lt;</code> instead of <code>&lt;=</code>: equal timestamps from the right half jump ahead — the sort is no longer stable.', 'Trộn bằng <code>&lt;</code> thay vì <code>&lt;=</code>: mốc bằng nhau ở nửa phải nhảy lên trước — phép sắp không còn ổn định.'],
    ['Insertion sort: O(n²) ≈ 10¹⁰ steps for 200 000 lines.', 'Sắp xếp chèn: O(n²) ≈ 10¹⁰ bước với 200 000 dòng.'],
  ],
  gt: ['Top-down merge sort: each level of recursion splits every sublist in half with slow/fast pointers (O(n) per level) and merges pairs back (O(n) per level); there are ⌈log₂ n⌉ levels ⇒ O(n log n) time. Recursion depth is log₂ n ≈ 18 for 200 000 nodes, and the merge is a loop, so the call stack stays tiny; extra memory is O(log n). Taking from the left list on ties (<code>&lt;=</code>) makes it stable. (Bottom-up merge sort reaches O(1) extra memory — a good follow-up answer.)', 'Merge sort từ trên xuống: mỗi tầng đệ quy chia mọi danh sách con làm đôi bằng con trỏ chậm/nhanh (O(n) mỗi tầng) rồi trộn lại từng cặp (O(n) mỗi tầng); có ⌈log₂ n⌉ tầng ⇒ O(n log n) thời gian. Độ sâu đệ quy là log₂ n ≈ 18 với 200 000 nút, và bước trộn là vòng lặp, nên call stack rất nhỏ; bộ nhớ phụ O(log n). Lấy từ danh sách trái khi bằng nhau (<code>&lt;=</code>) làm phép sắp ổn định. (Merge sort từ dưới lên đạt O(1) bộ nhớ phụ — một câu trả lời tốt cho câu hỏi nối tiếp.)'],
  kn: ['linked list', 'merge sort', 'slow/fast pointers'],
  tns: [tn('merge sort', 'sắp xếp trộn'), tn('stable sort', 'sắp xếp ổn định', 'phần tử bằng nhau giữ thứ tự ban đầu.'), tn('call stack overflow', 'tràn ngăn xếp lời gọi'), tn('slow/fast pointers', 'con trỏ chậm/nhanh')],
  dau: `/**
 * head: { val, next } | null
 * returns the head of the list sorted ascending (stable), by relinking nodes
 */
function sortLog(head) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — top-down merge sort: split with slow/fast, ITERATIVE stable merge.\n' + nguon(mergeLists, sortLog),
  cases: [
    ca({}, 'sortLog', [1730, 1712, 1745, 1700, 1712]),
    ca({ moTa: ['Already sorted', 'Đã sắp sẵn'] }, 'sortLog', [1, 2, 3, 4]),
    ca({ an: true }, 'sortLog', []),
    ca({ an: true }, 'sortLog', [42]),
    ca({ an: true, moTa: ['Two nodes (split trap)', 'Hai nút (bẫy khi chia)'] }, 'sortLog', [9, 3]),
    ca({ an: true }, 'sortLog', [5, 4, 3, 2, 1, 0]),
    ca({ an: true }, 'sortLog', [7, 7, 1, 7, 1, 0, 7]),
  ],
  perf: [{
    moTa: ['Performance: 200 000 log lines (insertion sort is O(n²); a recursive merge overflows the stack)', 'Hiệu năng: 200 000 dòng log (sắp chèn là O(n²); trộn đệ quy làm tràn stack)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(1000000000); var r = __raDs(sortLog(__ds(a))), ok = r.length === n, s = 0; for (var j = 1; j < r.length; j++) if (r[j - 1] > r[j]) ok = false; for (var k = 0; k < r.length; k += 1000) s = (s + r[k]) % 1000000007; return { length: r.length, sorted: ok, first: r[0], last: r[r.length - 1], checksum: s };',
  }],
  saiMau: [
    { ten: ['O(n²): insertion sort on the list', 'O(n²): sắp chèn trên danh sách'], chiHieuNang: true, ma: 'function sortLog(head) {\n  var d = { next: null };\n  while (head) { var nx = head.next, p = d; while (p.next && p.next.val <= head.val) p = p.next; head.next = p.next; p.next = head; head = nx; }\n  return d.next;\n}\n' },
    { ten: ['Recursive merge (call stack overflows at 200 000 nodes)', 'Trộn đệ quy (tràn call stack ở 200 000 nút)'], chiHieuNang: true, ma: 'function merge(a, b) {\n  if (!a) return b; if (!b) return a;\n  if (a.val <= b.val) { a.next = merge(a.next, b); return a; }\n  b.next = merge(a, b.next); return b;\n}\nfunction sortLog(head) {\n  if (!head || !head.next) return head;\n  var s = head, f = head.next; while (f && f.next) { s = s.next; f = f.next.next; }\n  var r = s.next; s.next = null;\n  return merge(sortLog(head), sortLog(r));\n}\n' },
  ],
});

/* ════ Đợt 2 (07/12/2026): thêm 3 đề — xoá mọi nút có giá trị (nút giả), đảo một đoạn [l, r], đảo từng nhóm k ════ */
// ví dụ hiện trong đề: dựng danh sách THẬT trong Node, chạy lời giải tham chiếu, đọc ra mảng
const dsJs = (a) => { let h = null; for (let i = a.length - 1; i >= 0; i--) h = { val: a[i], next: h }; return h; };
const raJs = (h) => { const o = []; while (h && o.length < 1000000) { o.push(h.val); h = h.next; } return o; };
const vdDs = (ham, fn, ...ds) => ds.map(([a, rest, en, vi]) => ({
  input: `${ham}(list ${JSON.stringify(a)}${rest.map((x) => `, ${JSON.stringify(x)}`).join('')})`,
  output: JSON.stringify(raJs(fn(dsJs(a), ...rest))), explanation: `${en}|||${vi}`,
}));

/* ── 5. Nút giả: xoá mọi nút có giá trị cho trước ── */
function removeCancelled(head, cancelId) {
  const dummy = { val: 0, next: head };   // the head itself may have to go: the dummy makes that a normal case
  let prev = dummy;
  while (prev.next !== null) {
    if (prev.next.val === cancelId) prev.next = prev.next.next; // unlink — and do NOT advance: the new next may match too
    else prev = prev.next;
  }
  return dummy.next;
}
const D5 = bai({
  ten: 'Food-delivery queue: drop every order from a cancelled customer', kho: 'EASY', phut: 15, ham: 'removeCancelled',
  kieu: '(ListNode? head, int cancelId) -> ListNode?',
  en: `<p>The canteen's delivery queue is a singly linked list; each node's <code>val</code> is the customer ID of an order. A customer just cancelled everything: remove <b>every</b> node whose value is <code>cancelId</code>, keep the other orders in their original order, and return the (possibly new) head. (Same idea as LeetCode "Remove Linked List Elements".)</p>${NUT}`,
  vi: `<p>Hàng đợi giao đồ ăn của căng tin là một danh sách liên kết đơn; <code>val</code> của mỗi nút là mã khách của một đơn. Một khách vừa huỷ tất cả: hãy xoá <b>mọi</b> nút có giá trị <code>cancelId</code>, giữ các đơn khác đúng thứ tự cũ, và trả về đầu danh sách (có thể là đầu mới). (Cùng ý với "Remove Linked List Elements" trên LeetCode.)</p>${NUT_VI}`,
  dauVao: ['head — the first node (or null); cancelId — the value to remove.', 'head — nút đầu (hoặc null); cancelId — giá trị cần xoá.'],
  dauRa: ['The head of the list without any node equal to cancelId.', 'Đầu danh sách không còn nút nào bằng cancelId.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵.', '0 ≤ n ≤ 2·10⁵.'], ['Target: one pass, O(n) time, O(1) extra memory.', 'Mục tiêu: một lượt, O(n) thời gian, O(1) bộ nhớ thêm.']],
  goiY: [
    ['Removing a node means changing the <code>next</code> of the node BEFORE it — and the first node has nobody before it. Put a dummy node in front.', 'Xoá một nút nghĩa là đổi <code>next</code> của nút ĐỨNG TRƯỚC nó — mà nút đầu không có ai đứng trước. Hãy đặt một nút giả phía trước.'],
    ['Look at <code>prev.next</code>: if it matches, unlink it and stay where you are (the new next may match too); otherwise move <code>prev</code> forward.', 'Xét <code>prev.next</code>: nếu khớp, tháo nó ra và đứng yên (nút kế mới cũng có thể khớp); ngược lại tiến <code>prev</code>.'],
  ],
  loi: [
    ['Advancing <code>prev</code> right after unlinking: two consecutive cancelled orders — the second one survives.', 'Tiến <code>prev</code> ngay sau khi tháo: hai đơn bị huỷ liên tiếp — đơn thứ hai sống sót.'],
    ['Returning the original <code>head</code>: wrong when the first orders were removed.', 'Trả về <code>head</code> ban đầu: sai khi các đơn đầu bị xoá.'],
    ['Searching from the head again after every removal: O(n²) when the customer has many orders.', 'Tìm lại từ đầu sau mỗi lần xoá: O(n²) khi khách có nhiều đơn.'],
  ],
  gt: ['The dummy node gives every real node a predecessor, so "remove the head" and "remove from the middle" are the same operation. Not advancing after an unlink handles runs of matching nodes. One pass: O(n) time, O(1) extra memory; the answer is <code>dummy.next</code>, which may differ from the original head or be null.', 'Nút giả cho mọi nút thật một nút đứng trước, nên "xoá nút đầu" và "xoá ở giữa" là cùng một thao tác. Không tiến sau khi tháo xử lý được các dãy nút khớp liên tiếp. Một lượt: O(n) thời gian, O(1) bộ nhớ thêm; đáp án là <code>dummy.next</code>, có thể khác đầu ban đầu hoặc là null.'],
  kn: ['linked list', 'dummy node'],
  tns: [tn('dummy / sentinel node', 'nút giả (nút canh)'), tn('unlink', 'tháo nút khỏi danh sách'), tn('predecessor', 'nút đứng trước')],
  dau: `/**
 * head: { val, next } | null, cancelId: number
 * returns the list without any node whose val === cancelId
 */
function removeCancelled(head, cancelId) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — dummy node; unlink matches without advancing.\n' + nguon(removeCancelled),
  viDu: vdDs('removeCancelled', removeCancelled,
    [[7, 3, 7, 7, 5, 7], [7], 'Customer 7 had four orders, two of them in a row, one at the head.', 'Khách 7 có bốn đơn, hai đơn liền nhau, một đơn ở đầu.'],
    [[4, 4], [4], 'Everything is removed ⇒ empty list.', 'Xoá hết ⇒ danh sách rỗng.']),
  cases: [
    ca({}, 'removeCancelled', [7, 3, 7, 7, 5, 7], 7),
    ca({}, 'removeCancelled', [4, 4], 4),
    ca({ moTa: ['Nothing to remove', 'Không có gì để xoá'] }, 'removeCancelled', [1, 2, 3], 9),
    ca({ an: true }, 'removeCancelled', [], 1),
    ca({ an: true, moTa: ['Only the tail', 'Chỉ nút cuối'] }, 'removeCancelled', [1, 2, 3], 3),
    ca({ an: true }, 'removeCancelled', [2, 2, 2, 1, 2, 2], 2),
    ca({ an: true }, 'removeCancelled', [5], 5),
    ca({ an: true }, 'removeCancelled', [0, -1, 0, -1], -1),
  ],
  perf: [{
    moTa: ['Performance: 200 000 orders, half of them cancelled (restarting from the head times out)', 'Hiệu năng: 200 000 đơn, một nửa bị huỷ (tìm lại từ đầu thì hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(i % 2 ? 42 : R(1000)); var r = __raDs(removeCancelled(__ds(a), 42)); var h = 0; for (var k = 0; k < r.length; k++) h = (h * 31 + r[k]) % 1000000007; return { len: r.length, h: h };',
  }],
  saiMau: [
    { ten: ['Restart from the head after every removal, O(n²)', 'Tìm lại từ đầu sau mỗi lần xoá, O(n²)'], chiHieuNang: true, ma: 'function removeCancelled(head, cancelId) {\n  var d = { val: 0, next: head };\n  for (;;) { var p = d; while (p.next && p.next.val !== cancelId) p = p.next; if (!p.next) break; p.next = p.next.next; }\n  return d.next;\n}\n' },
    { ten: ['Advances after unlinking (misses consecutive matches)', 'Tiến sau khi tháo (bỏ sót nút khớp liên tiếp)'], ma: 'function removeCancelled(head, cancelId) {\n  var d = { val: 0, next: head }, p = d;\n  while (p && p.next) { if (p.next.val === cancelId) p.next = p.next.next; p = p.next; }\n  return d.next;\n}\n' },
  ],
});

/* ── 6. Đảo một đoạn [l, r] tại chỗ (chèn lên đầu đoạn) ── */
function reverseSegment(head, l, r) {
  const dummy = { val: 0, next: head };
  let before = dummy;
  for (let i = 1; i < l; i++) before = before.next;   // the node just before position l
  const first = before.next;                          // will end up as the LAST node of the segment
  for (let i = 0; i < r - l; i++) {
    const moved = first.next;                         // take the node after `first` …
    first.next = moved.next;
    moved.next = before.next;                         // … and insert it right after `before`
    before.next = moved;
  }
  return dummy.next;
}
const D6 = bai({
  ten: 'Playlist editor: reverse the songs between two positions', kho: 'MEDIUM', phut: 20, ham: 'reverseSegment',
  kieu: '(ListNode? head, int l, int r) -> ListNode?',
  en: `<p>The club radio stores tonight's playlist as a singly linked list. The DJ selects positions <code>l</code> to <code>r</code> (1-based, inclusive) and presses "reverse": the songs in that range must appear in the opposite order, the rest stays as it is. Do it by relinking nodes in one pass, without copying values into an array. (Same idea as LeetCode "Reverse Linked List II".)</p>${NUT}`,
  vi: `<p>Đài phát thanh câu lạc bộ lưu danh sách phát tối nay thành danh sách liên kết đơn. DJ chọn các vị trí từ <code>l</code> tới <code>r</code> (đánh số từ 1, tính cả hai đầu) và bấm "đảo": các bài trong đoạn đó phải hiện theo thứ tự ngược lại, phần còn lại giữ nguyên. Làm bằng cách nối lại các nút trong một lượt, không chép giá trị ra mảng. (Cùng ý với "Reverse Linked List II" trên LeetCode.)</p>${NUT_VI}`,
  dauVao: ['head — the first node; l, r — positions with 1 ≤ l ≤ r ≤ n.', 'head — nút đầu; l, r — vị trí với 1 ≤ l ≤ r ≤ n.'],
  dauRa: ['The head of the list with positions l…r reversed.', 'Đầu danh sách với các vị trí l…r đã đảo.'],
  rangBuoc: [['1 ≤ n ≤ 2·10⁵.', '1 ≤ n ≤ 2·10⁵.'], ['Target: O(n) time, O(1) extra memory.', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ thêm.']],
  goiY: [
    ['Find the node just BEFORE position l (a dummy node makes l = 1 work). Call it <code>before</code>; the node at position l is <code>first</code>.', 'Tìm nút ngay TRƯỚC vị trí l (nút giả giúp l = 1 chạy được). Gọi nó là <code>before</code>; nút ở vị trí l là <code>first</code>.'],
    ['Repeat r − l times: detach the node right after <code>first</code> and insert it right after <code>before</code>. <code>first</code> drifts to the end of the segment and the order flips.', 'Lặp r − l lần: tách nút ngay sau <code>first</code> và chèn nó ngay sau <code>before</code>. <code>first</code> trôi dần về cuối đoạn và thứ tự bị lật.'],
  ],
  loi: [
    ['Treating l and r as 0-based: the reversed range is shifted by one.', 'Coi l và r là đánh số từ 0: đoạn bị đảo lệch đi một vị trí.'],
    ['No dummy node: when l = 1 the head changes and the old head is returned.', 'Không có nút giả: khi l = 1 thì đầu danh sách đổi mà vẫn trả về đầu cũ.'],
    ['Reversing the segment but not reconnecting its last node to the node after r: the tail is lost.', 'Đảo đoạn nhưng không nối nút cuối của nó với nút sau r: mất phần đuôi.'],
  ],
  gt: ['Each iteration moves one node from just after <code>first</code> to the front of the segment, so after r − l moves the segment is reversed, <code>first</code> is its last node and still points to the node after position r — no separate reconnection step needed. Walking to l is O(l), the moves O(r − l): O(n) time, O(1) memory. The dummy node covers l = 1.', 'Mỗi vòng chuyển một nút từ ngay sau <code>first</code> lên đầu đoạn, nên sau r − l lần đoạn đã đảo, <code>first</code> là nút cuối của nó và vẫn trỏ tới nút sau vị trí r — không cần bước nối lại riêng. Đi tới l tốn O(l), các lần chuyển O(r − l): O(n) thời gian, O(1) bộ nhớ. Nút giả lo trường hợp l = 1.'],
  kn: ['linked list', 'in-place reversal', 'dummy node'],
  tns: [tn('head insertion', 'chèn vào đầu'), tn('1-based index', 'chỉ số đánh từ 1'), tn('in place', 'tại chỗ')],
  dau: `/**
 * head: { val, next }, l, r: 1-based positions (l <= r)
 * returns the list with positions l..r reversed
 */
function reverseSegment(head, l, r) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — dummy node, then move each next node to the front of the segment.\n' + nguon(reverseSegment),
  viDu: vdDs('reverseSegment', reverseSegment,
    [[100, 1, 2, 3, 4, 200], [2, 5], 'Positions 2–5 (songs 1, 2, 3, 4) become 4, 3, 2, 1; the intro 100 and outro 200 stay.', 'Vị trí 2–5 (bài 1, 2, 3, 4) thành 4, 3, 2, 1; intro 100 và outro 200 giữ nguyên.'],
    [[1, 2, 3], [1, 3], 'The whole list (the head changes).', 'Cả danh sách (đầu danh sách đổi).']),
  cases: [
    ca({}, 'reverseSegment', [100, 1, 2, 3, 4, 200], 2, 5),
    ca({}, 'reverseSegment', [1, 2, 3], 1, 3),
    ca({ moTa: ['l = r: unchanged', 'l = r: giữ nguyên'] }, 'reverseSegment', [1, 2, 3], 2, 2),
    ca({ an: true }, 'reverseSegment', [9], 1, 1),
    ca({ an: true, moTa: ['Starts at the head', 'Bắt đầu từ đầu'] }, 'reverseSegment', [1, 2, 3, 4, 5], 1, 2),
    ca({ an: true, moTa: ['Ends at the tail', 'Kết thúc ở cuối'] }, 'reverseSegment', [1, 2, 3, 4, 5], 3, 5),
    ca({ an: true }, 'reverseSegment', [10, 20, 30, 40, 50, 60, 70], 3, 6),
    ca({ an: true }, 'reverseSegment', [1, 2], 1, 2),
  ],
  saiMau: [
    { ten: ['Treats l and r as 0-based', 'Coi l, r là đánh số từ 0'], ma: 'function reverseSegment(head, l, r) {\n  var d = { val: 0, next: head }, b = d;\n  for (var i = 0; i < l; i++) b = b.next;\n  var f = b.next;\n  for (var k = 0; k < r - l && f && f.next; k++) { var m = f.next; f.next = m.next; m.next = b.next; b.next = m; }\n  return d.next;\n}\n' },
    { ten: ['No dummy node: returns the old head', 'Không có nút giả: trả về đầu cũ'], ma: 'function reverseSegment(head, l, r) {\n  var d = { val: 0, next: head }, b = d;\n  for (var i = 1; i < l; i++) b = b.next;\n  var f = b.next;\n  for (var k = 0; k < r - l; k++) { var m = f.next; f.next = m.next; m.next = b.next; b.next = m; }\n  return head;\n}\n' },
  ],
});

/* ── 7. Đảo từng nhóm k nút; nhóm cuối thiếu thì giữ nguyên ── */
function reverseInBatches(head, k) {
  const dummy = { val: 0, next: head };
  let before = dummy;                       // the node before the current group
  for (;;) {
    let probe = before;                     // is there a full group of k nodes after `before`?
    for (let i = 0; i < k && probe !== null; i++) probe = probe.next;
    if (probe === null) break;              // fewer than k left: keep them as they are
    const first = before.next;              // reverse the group in place (head insertion, as in the previous exercise)
    for (let i = 0; i < k - 1; i++) {
      const moved = first.next;
      first.next = moved.next;
      moved.next = before.next;
      before.next = moved;
    }
    before = first;                         // `first` is now the last node of the reversed group
  }
  return dummy.next;
}
const D7 = bai({
  ten: 'Parcel sorting belt: reverse every batch of k parcels', kho: 'HARD', phut: 35, ham: 'reverseInBatches',
  kieu: '(ListNode? head, int k) -> ListNode?',
  en: `<p>At the campus post office, parcels ride a belt modelled as a singly linked list. The loading robot takes parcels in <b>batches of <code>k</code></b> and, because of how it stacks them, each full batch comes out <b>reversed</b>. If fewer than <code>k</code> parcels remain at the end, that last partial batch keeps its order.</p>
<p>Write <code>reverseInBatches(head, k)</code> that relinks the nodes accordingly and returns the head, in O(n) time and O(1) extra memory. (Same idea as LeetCode "Reverse Nodes in k-Group".)</p>${NUT}`,
  vi: `<p>Ở bưu cục trong trường, các bưu kiện đi trên băng chuyền được mô hình hoá là danh sách liên kết đơn. Robot xếp hàng lấy bưu kiện theo <b>lô <code>k</code> cái</b> và, do cách nó xếp chồng, mỗi lô đủ <code>k</code> ra khỏi máy theo thứ tự <b>ngược</b>. Nếu ở cuối còn ít hơn <code>k</code> bưu kiện, lô thiếu đó giữ nguyên thứ tự.</p>
<p>Viết <code>reverseInBatches(head, k)</code> nối lại các nút tương ứng và trả về đầu danh sách, trong O(n) thời gian và O(1) bộ nhớ thêm. (Cùng ý với "Reverse Nodes in k-Group" trên LeetCode.)</p>${NUT_VI}`,
  dauVao: ['head — the first node (or null); k — batch size ≥ 1.', 'head — nút đầu (hoặc null); k — cỡ lô ≥ 1.'],
  dauRa: ['The head of the list with every full batch of k reversed.', 'Đầu danh sách với mọi lô đủ k đã đảo.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ 2·10⁵.', '0 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ 2·10⁵.'], ['Target: O(n) time, O(1) extra memory. Walking from the head to each batch is O(n² / k).', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ thêm. Đi từ đầu tới từng lô là O(n² / k).']],
  goiY: [
    ['Keep a pointer <code>before</code> = the node just before the current batch (start with a dummy). First check that k nodes exist after it; if not, stop.', 'Giữ con trỏ <code>before</code> = nút ngay trước lô hiện tại (bắt đầu từ nút giả). Trước hết kiểm có đủ k nút sau nó không; không đủ thì dừng.'],
    ['Reverse the batch with head insertion (k − 1 moves). Its old first node is now its last node — that becomes the next <code>before</code>.', 'Đảo lô bằng chèn vào đầu (k − 1 lần chuyển). Nút đầu cũ của lô giờ là nút cuối — nó trở thành <code>before</code> tiếp theo.'],
  ],
  loi: [
    ['Reversing the last partial batch too: <code>[1, 2, 3, 4, 5]</code>, k = 2 must end with 5, not change it.', 'Đảo luôn lô cuối thiếu: <code>[1, 2, 3, 4, 5]</code>, k = 2 phải kết thúc bằng 5 giữ nguyên.'],
    ['Walking from the head to find each batch: O(n² / k) — with k = 2 and 2·10⁵ parcels it times out.', 'Đi từ đầu để tìm từng lô: O(n² / k) — với k = 2 và 2·10⁵ bưu kiện thì hết giờ.'],
    ['Losing the link between batches: the reversed batch must point to the rest of the list, and the previous batch must point to its new first node.', 'Làm mất liên kết giữa các lô: lô đã đảo phải trỏ tới phần còn lại, và lô trước phải trỏ tới nút đầu mới của nó.'],
    ['Recursion over the batches: n / k levels deep — with k = 1 and 2·10⁵ nodes it overflows the stack.', 'Đệ quy theo từng lô: sâu n / k tầng — với k = 1 và 2·10⁵ nút thì tràn ngăn xếp.'],
  ],
  gt: ['Each batch is handled with the head-insertion reversal of the previous exercise, using <code>before</code> as the anchor; after it, the old first node is the batch\'s tail and already points to the next batch, so it becomes the next anchor. Every node is visited a constant number of times (once by the probe, once by the reversal): O(n) time, O(1) memory, no recursion. The probe before reversing is what keeps the final partial batch intact.', 'Mỗi lô được xử lý bằng phép đảo chèn-vào-đầu của bài trước, với <code>before</code> làm mỏ neo; sau đó, nút đầu cũ là đuôi của lô và đã trỏ sẵn tới lô kế, nên nó thành mỏ neo tiếp theo. Mỗi nút được thăm một số lần cố định (một lần bởi bước dò, một lần bởi bước đảo): O(n) thời gian, O(1) bộ nhớ, không đệ quy. Bước dò trước khi đảo là thứ giữ lô thiếu cuối cùng nguyên vẹn.'],
  kn: ['linked list', 'in-place reversal', 'dummy node'],
  tns: [tn('batch / group', 'lô / nhóm'), tn('anchor node', 'nút mỏ neo'), tn('probe', 'bước dò trước')],
  dau: `/**
 * head: { val, next } | null, k: batch size
 * reverses every full batch of k nodes; a final partial batch keeps its order
 */
function reverseInBatches(head, k) {
  // Write your solution here
  return head;
}
`,
  giai: '// Reference solution — probe k nodes, reverse them by head insertion, move the anchor.\n' + nguon(reverseInBatches),
  viDu: vdDs('reverseInBatches', reverseInBatches,
    [[1, 2, 3, 4, 5, 6, 7, 8], [3], 'Batches [1,2,3] and [4,5,6] reversed; [7,8] is a partial batch and stays.', 'Lô [1,2,3] và [4,5,6] bị đảo; [7,8] là lô thiếu nên giữ nguyên.'],
    [[101, 102, 103, 104], [2], 'Two full batches of 2.', 'Hai lô đủ, mỗi lô 2.']),
  cases: [
    ca({}, 'reverseInBatches', [1, 2, 3, 4, 5, 6, 7, 8], 3),
    ca({}, 'reverseInBatches', [101, 102, 103, 104], 2),
    ca({ moTa: ['k = 1: unchanged', 'k = 1: giữ nguyên'] }, 'reverseInBatches', [1, 2, 3], 1),
    ca({ an: true }, 'reverseInBatches', [], 2),
    ca({ an: true, moTa: ['k = n: reverse everything', 'k = n: đảo tất cả'] }, 'reverseInBatches', [1, 2, 3, 4], 4),
    ca({ an: true, moTa: ['k > n: unchanged', 'k > n: giữ nguyên'] }, 'reverseInBatches', [1, 2, 3], 5),
    ca({ an: true }, 'reverseInBatches', [1, 2, 3, 4, 5], 2),
    ca({ an: true }, 'reverseInBatches', [9, 8, 7, 6, 5, 4, 3, 2, 1, 0], 4),
  ],
  perf: [{
    moTa: ['Performance: 200 000 parcels, k = 2 and k = 1 (walking from the head to each batch times out)', 'Hiệu năng: 200 000 bưu kiện, k = 2 và k = 1 (đi từ đầu tới từng lô thì hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(i); var r = __raDs(reverseInBatches(__ds(a), 2)); var s = __raDs(reverseInBatches(__ds(a), 1)); var h = 0; for (var k = 0; k < r.length; k++) h = (h * 31 + r[k]) % 1000000007; return { len: r.length, first: r.slice(0, 6), h: h, same: s.length === a.length && s[199999] === 199999 };',
  }],
  saiMau: [
    { ten: ['Walk from the head to every batch, O(n²/k)', 'Đi từ đầu tới từng lô, O(n²/k)'], chiHieuNang: true, ma: 'function reverseInBatches(head, k) {\n  var d = { val: 0, next: head };\n  for (var g = 0; ; g++) {\n    var b = d; for (var t = 0; t < g * k; t++) b = b.next;\n    var p = b; for (var i = 0; i < k && p; i++) p = p.next; if (!p) break;\n    var f = b.next; for (var j = 0; j < k - 1; j++) { var m = f.next; f.next = m.next; m.next = b.next; b.next = m; }\n  }\n  return d.next;\n}\n' },
    { ten: ['Also reverses the last partial batch', 'Đảo luôn lô thiếu cuối cùng'], ma: 'function reverseInBatches(head, k) {\n  var d = { val: 0, next: head }, b = d;\n  while (b.next) { var f = b.next, c = 1; while (c < k && f.next) { var m = f.next; f.next = m.next; m.next = b.next; b.next = m; c++; } b = f; }\n  return d.next;\n}\n' },
  ],
});

export default mod('dsa-3-3-linked-list', '3.3 Linked list: dummy nodes, cut & glue, merge sort', [D1, D2, D3, D4, D5, D6, D7]);
