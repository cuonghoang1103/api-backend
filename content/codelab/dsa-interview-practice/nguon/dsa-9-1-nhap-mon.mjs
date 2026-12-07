/** Coding Interview Prep · 9.1 — Quy hoạch động từ số 0: đệ quy → nhớ → bảng → hai biến. Lát gạch (Fibonacci đội lốt), đếm cách trả tiền (bẫy memo bằng 0 + tràn ngăn xếp), đổi xu (nhớ bằng Map khi trạng thái thưa), ếch nhảy k bước (bảng O(nk)), số ngày ít nhất (nhớ trên trạng thái n/2, n/3). Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Lát gạch hành lang 2 × n — Fibonacci đội lốt, cuộn về hai biến ── */
function tileWays(n) {
  var MOD = 1000000007;
  // ways(i) = ways(i-1) [one vertical tile] + ways(i-2) [two horizontal tiles stacked]
  var a = 1, b = 1; // ways(0) = 1 (the empty floor), ways(1) = 1
  for (var i = 2; i <= n; i++) { var c = (a + b) % MOD; a = b; b = c; }
  return n === 0 ? 1 : b;
}
const F1 = bai({
  ten: 'Dorm corridor: count the ways to lay 2 × 1 tiles', kho: 'EASY', phut: 15, ham: 'tileWays',
  kieu: { args: ['int'], ra: 'int' },
  en: `<p>The dorm is re-tiling a corridor that is 2 units wide and <code>n</code> units long, using 2 × 1 tiles. A tile can be laid <b>vertically</b> (covering one column of both rows) or <b>horizontally</b> (two horizontal tiles stacked cover a 2 × 2 block).</p>
<p>Write <code>tileWays(n)</code> returning the number of different tilings, <b>modulo 1 000 000 007</b>. <code>n = 0</code> has exactly one tiling (nothing to do).</p>
<p>Equivalent LeetCode pattern: <i>Climbing Stairs</i> / <i>Fibonacci Number</i> in disguise — say the state, the transition, the base case and the order before coding. The large check is n = 1 000 000.</p>`,
  vi: `<p>Ký túc xá lát lại một hành lang rộng 2 đơn vị, dài <code>n</code> đơn vị, bằng gạch 2 × 1. Một viên có thể đặt <b>dọc</b> (phủ một cột của cả hai hàng) hoặc <b>ngang</b> (hai viên ngang chồng lên nhau phủ một khối 2 × 2).</p>
<p>Viết <code>tileWays(n)</code> trả về số cách lát khác nhau, <b>modulo 1 000 000 007</b>. <code>n = 0</code> có đúng một cách (không phải làm gì).</p>
<p>Tương đương dạng LeetCode: <i>Climbing Stairs</i> / <i>Fibonacci Number</i> đội lốt — nói trạng thái, chuyển, cơ sở và thứ tự trước khi code. Kiểm lớn là n = 1 000 000.</p>`,
  dauVao: ['n — corridor length (integer ≥ 0).', 'n — chiều dài hành lang (số nguyên ≥ 0).'],
  dauRa: ['A number in [0, 1 000 000 007).', 'Một số trong [0, 1 000 000 007).'],
  rangBuoc: [['0 ≤ n ≤ 1 000 000.', '0 ≤ n ≤ 1 000 000.'], ['Target O(n) time, O(1) memory.', 'Mục tiêu O(n) thời gian, O(1) bộ nhớ.']],
  goiY: [
    ['Look at the right end of the corridor: it is either one vertical tile (leaving length n − 1) or two stacked horizontal tiles (leaving n − 2).', 'Nhìn đầu bên phải hành lang: hoặc là một viên dọc (còn lại dài n − 1), hoặc hai viên ngang chồng nhau (còn lại n − 2).'],
    ['So <code>ways(n) = ways(n − 1) + ways(n − 2)</code>, <code>ways(0) = ways(1) = 1</code>. Fill from small to large and keep only the last two values; take the modulo at every step.', 'Vậy <code>ways(n) = ways(n − 1) + ways(n − 2)</code>, <code>ways(0) = ways(1) = 1</code>. Tính từ nhỏ tới lớn và chỉ giữ hai giá trị cuối; lấy modulo ở mỗi bước.'],
  ],
  loi: [
    ['Plain recursion <code>ways(n − 1) + ways(n − 2)</code>: about 1.6ⁿ calls — fine for n = 25, hopeless for n = 60.', 'Đệ quy trần <code>ways(n − 1) + ways(n − 2)</code>: khoảng 1,6ⁿ lời gọi — ổn với n = 25, vô vọng với n = 60.'],
    ['Taking the modulo only at the end: the values pass 2⁵³ around n = 78 and the result is wrong.', 'Chỉ lấy modulo ở cuối: giá trị vượt 2⁵³ quanh n = 78 và kết quả sai.'],
    ['Recursion with memo for n = 10⁶: correct in theory, but a million nested calls overflow the stack (<code>RangeError</code>).', 'Đệ quy có nhớ với n = 10⁶: đúng về lý thuyết, nhưng một triệu lời gọi lồng nhau làm tràn ngăn xếp (<code>RangeError</code>).'],
  ],
  gt: ['State: <code>ways(i)</code> = tilings of a 2 × i corridor. Transition: the rightmost column is either covered by a vertical tile or is half of a horizontal 2 × 2 block — these cases are disjoint and cover everything, so they add. Base: ways(0) = ways(1) = 1. Order: increasing i, and since step i reads only i − 1 and i − 2, two variables suffice. O(n) time, O(1) memory; the sum of two values below 10⁹+7 stays far below 2⁵³, so the modulo per step keeps every number exact.', 'Trạng thái: <code>ways(i)</code> = số cách lát hành lang 2 × i. Chuyển: cột phải cùng hoặc được phủ bởi một viên dọc, hoặc là nửa của một khối ngang 2 × 2 — hai trường hợp tách rời và phủ hết, nên cộng lại. Cơ sở: ways(0) = ways(1) = 1. Thứ tự: i tăng dần, và vì bước i chỉ đọc i − 1 và i − 2 nên hai biến là đủ. O(n) thời gian, O(1) bộ nhớ; tổng hai giá trị dưới 10⁹+7 vẫn xa dưới 2⁵³, nên lấy modulo mỗi bước giữ mọi số chính xác.'],
  kn: ['dynamic programming', 'recurrence', 'space optimisation'],
  tns: [tn('recurrence', 'công thức truy hồi'), tn('tabulation', 'lập bảng (từ dưới lên)'), tn('rolling variables', 'cuộn biến', 'chỉ giữ vài giá trị cuối của bảng.'), tn('modulo', 'phép lấy dư')],
  dau: `/**
 * n: corridor length
 * returns the number of ways to tile a 2 x n corridor with 2 x 1 tiles, modulo 1 000 000 007
 */
function tileWays(n) {
  // Write your solution here
  return n;
}
`,
  giai: '// Reference solution — ways(n) = ways(n-1) + ways(n-2), rolled into two variables, modulo at every step.\n' + nguon(tileWays),
  cases: [
    { args: [3], moTa: ['n = 3 ⇒ 3 tilings', 'n = 3 ⇒ 3 cách'] },
    { args: [4], moTa: ['n = 4 ⇒ 5', 'n = 4 ⇒ 5'] },
    { args: [0], moTa: ['Empty corridor ⇒ 1', 'Hành lang rỗng ⇒ 1'] },
    { args: [1], an: true },
    { args: [2], an: true },
    { args: [10], an: true },
    { args: [25], an: true },
    { args: [30], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 60 and n = 1 000 000 (plain recursion never finishes; recursion with memo overflows the stack; modulo needed every step)', 'Hiệu năng: n = 60 và n = 1 000 000 (đệ quy trần không bao giờ xong; đệ quy có nhớ tràn ngăn xếp; cần lấy modulo mỗi bước)'],
    than: 'return [tileWays(60), tileWays(100), tileWays(1000000)];',
  }],
  saiMau: [
    { ten: ['Plain recursion (exponential)', 'Đệ quy trần (hàm mũ)'], chiHieuNang: true, ma: 'function tileWays(n) {\n  if (n <= 1) return 1;\n  return (tileWays(n - 1) + tileWays(n - 2)) % 1000000007;\n}\n' },
    { ten: ['Modulo only at the end', 'Chỉ lấy modulo ở cuối'], ma: 'function tileWays(n) {\n  var a = 1, b = 1;\n  for (var i = 2; i <= n; i++) { var c = a + b; a = b; b = c; }\n  return b % 1000000007;\n}\n' },
  ],
});

/* ── 2. Đếm cách trả tiền có thứ tự — bẫy memo bằng 0 và bẫy tràn ngăn xếp ── */
function payOrders(n, coins) {
  var MOD = 1000000007;
  var ways = new Array(n + 1).fill(0); // bottom-up: no recursion depth, and 0 is a REAL value, not "not computed"
  ways[0] = 1; // one way to pay nothing: hand over no coin
  for (var s = 1; s <= n; s++) {
    var t = 0;
    for (var j = 0; j < coins.length; j++) if (coins[j] <= s) t += ways[s - coins[j]]; // the LAST coin handed over
    ways[s] = t % MOD;
  }
  return ways[n];
}
const F2 = bai({
  ten: 'Vending machine: in how many orders can you insert the coins?', kho: 'EASY', phut: 20, ham: 'payOrders',
  kieu: { args: ['int', 'int[]'], ra: 'int' },
  en: `<p>The vending machine in the library lobby accepts coins of the values in <code>coins</code> (distinct, unlimited supply). A drink costs <code>n</code>. Inserting 1 then 2 is a <b>different</b> order from 2 then 1 — the machine logs the sequence.</p>
<p>Write <code>payOrders(n, coins)</code> returning the number of sequences of coins whose sum is exactly <code>n</code>, <b>modulo 1 000 000 007</b>. <code>n = 0</code> has one sequence (insert nothing).</p>
<p>Two traps from the lesson live here. Many amounts can have <b>0</b> ways (e.g. odd amounts with only even coins), so a memo that tests <code>if (memo[s])</code> recomputes them forever; and the large check is n = 100 000, deeper than the call stack allows for top-down recursion.</p>`,
  vi: `<p>Máy bán nước ở sảnh thư viện nhận xu có mệnh giá trong <code>coins</code> (không trùng, không giới hạn số lượng). Một chai giá <code>n</code>. Bỏ 1 rồi 2 là thứ tự <b>khác</b> với 2 rồi 1 — máy ghi lại cả dãy.</p>
<p>Viết <code>payOrders(n, coins)</code> trả về số dãy xu có tổng đúng bằng <code>n</code>, <b>modulo 1 000 000 007</b>. <code>n = 0</code> có một dãy (không bỏ xu nào).</p>
<p>Hai cái bẫy của bài nằm ở đây. Nhiều số tiền có <b>0</b> cách (ví dụ số lẻ khi chỉ có xu chẵn), nên memo kiểm <code>if (memo[s])</code> sẽ tính lại chúng mãi; và kiểm lớn là n = 100 000, sâu hơn mức ngăn xếp cho phép với đệ quy từ trên xuống.</p>`,
  dauVao: ['n — price (≥ 0); coins — distinct positive integers.', 'n — giá (≥ 0); coins — các số nguyên dương không trùng.'],
  dauRa: ['A number in [0, 1 000 000 007).', 'Một số trong [0, 1 000 000 007).'],
  rangBuoc: [['0 ≤ n ≤ 100 000; 1 ≤ coins.length ≤ 10; 1 ≤ coins[i] ≤ 1 000.', '0 ≤ n ≤ 100 000; 1 ≤ coins.length ≤ 10; 1 ≤ coins[i] ≤ 1 000.']],
  goiY: [
    ['Look at the LAST coin of the sequence: if it is c, the coins before it form any sequence for <code>s − c</code>. So <code>ways(s) = Σ ways(s − c)</code> over coins c ≤ s.', 'Nhìn đồng xu CUỐI của dãy: nếu là c, các xu trước nó là một dãy bất kỳ cho <code>s − c</code>. Vậy <code>ways(s) = Σ ways(s − c)</code> qua các xu c ≤ s.'],
    ['Fill an array from s = 0 up to n (bottom-up): no recursion, and a stored 0 is just a value.', 'Điền mảng từ s = 0 lên n (từ dưới lên): không đệ quy, và số 0 đã lưu chỉ là một giá trị.'],
    ['If you prefer a memo, mark "computed" with <code>memo[s] !== undefined</code> (or a separate array), never with truthiness.', 'Nếu thích dùng memo, đánh dấu "đã tính" bằng <code>memo[s] !== undefined</code> (hoặc mảng riêng), đừng bao giờ dựa vào giá trị đúng/sai.'],
  ],
  loi: [
    ['<code>if (memo[s]) return memo[s]</code>: amounts with 0 ways are never treated as computed, so the recursion below them runs again and again — exponential.', '<code>if (memo[s]) return memo[s]</code>: số tiền có 0 cách không bao giờ được coi là đã tính, nên phần đệ quy bên dưới chạy lại mãi — hàm mũ.'],
    ['Top-down recursion for n = 100 000: one nested call per unit of money ⇒ <code>RangeError: Maximum call stack size exceeded</code>.', 'Đệ quy từ trên xuống với n = 100 000: mỗi đơn vị tiền một lời gọi lồng ⇒ <code>RangeError: Maximum call stack size exceeded</code>.'],
    ['Looping coins outside and amounts inside: that counts <b>combinations</b> (order ignored), not sequences.', 'Vòng xu ở ngoài, vòng số tiền ở trong: cách đó đếm <b>tổ hợp</b> (bỏ qua thứ tự), không phải dãy.'],
  ],
  gt: ['Classifying sequences by their last coin splits them into disjoint groups, each in bijection with the sequences of the remaining amount — so the counts add. The base case ways(0) = 1 counts the empty sequence. Filling s in increasing order guarantees every ways(s − c) is ready. Time O(n · |coins|), memory O(n); no recursion means no stack limit, and "0 ways" is stored like any other value so nothing is recomputed. (Swapping the two loops would build each multiset only in one canonical order — that is the different problem "count combinations".)', 'Phân loại các dãy theo đồng xu cuối chia chúng thành các nhóm rời nhau, mỗi nhóm song ánh với các dãy của số tiền còn lại — nên các số đếm cộng lại. Cơ sở ways(0) = 1 đếm dãy rỗng. Điền s tăng dần bảo đảm mọi ways(s − c) đã sẵn sàng. Thời gian O(n · |coins|), bộ nhớ O(n); không đệ quy nên không vướng trần ngăn xếp, và "0 cách" được lưu như mọi giá trị khác nên không tính lại gì. (Đổi chỗ hai vòng lặp sẽ chỉ dựng mỗi đa tập theo một thứ tự chuẩn — đó là bài khác: "đếm tổ hợp".)'],
  kn: ['dynamic programming', 'counting sequences', 'memoisation pitfalls'],
  tns: [tn('memoisation', 'ghi nhớ (memo)'), tn('bottom-up', 'từ dưới lên'), tn('call stack', 'ngăn xếp lời gọi'), tn('sentinel value', 'giá trị canh', 'giá trị đặc biệt đánh dấu "chưa tính" — không được trùng giá trị thật.')],
  dau: `/**
 * n: price, coins: number[] (distinct values, unlimited supply)
 * returns the number of ORDERED coin sequences summing to n, modulo 1 000 000 007
 */
function payOrders(n, coins) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — bottom-up table over amounts: ways[s] = sum of ways[s - c] (classify by the last coin).\n' + nguon(payOrders),
  cases: [
    { args: [4, [1, 2]], moTa: ['1111, 112, 121, 211, 22 ⇒ 5', '1111, 112, 121, 211, 22 ⇒ 5'] },
    { args: [5, [2, 4]], moTa: ['Odd price, even coins ⇒ 0', 'Giá lẻ, xu chẵn ⇒ 0'] },
    { args: [0, [5]], moTa: ['n = 0 ⇒ 1', 'n = 0 ⇒ 1'] },
    { args: [7, [1, 3, 4]], an: true },
    { args: [3, [5]], an: true, moTa: ['Every coin too big ⇒ 0', 'Xu nào cũng quá lớn ⇒ 0'] },
    { args: [12, [3]], an: true, moTa: ['Only one sequence: 3+3+3+3', 'Chỉ một dãy: 3+3+3+3'] },
    { args: [30, [2, 5, 10]], an: true },
    { args: [40, [1, 2]], an: true, moTa: ['Grows like Fibonacci — needs the modulo', 'Tăng như Fibonacci — cần modulo'] },
    { args: [41, [2, 6, 10]], an: true, moTa: ['Odd amount again ⇒ 0', 'Lại số lẻ ⇒ 0'] },
  ],
  perf: [{
    moTa: ['Performance: n = 100 000 with odd amounts unreachable (top-down recursion overflows the stack; a truthy memo recomputes every 0)', 'Hiệu năng: n = 100 000 với mọi số lẻ không trả được (đệ quy từ trên xuống tràn ngăn xếp; memo kiểm đúng/sai tính lại mọi số 0)'],
    than: 'return [payOrders(100000, [2, 4, 6, 8]), payOrders(99999, [2, 4, 6, 8]), payOrders(100000, [1, 7, 30, 365])];',
  }],
  saiMau: [
    { ten: ['Top-down memo tested with truthiness', 'Memo từ trên xuống kiểm bằng đúng/sai'], chiHieuNang: true, ma: 'function payOrders(n, coins) {\n  var memo = {};\n  function f(s) {\n    if (s === 0) return 1;\n    if (memo[s]) return memo[s];\n    var t = 0;\n    for (var c of coins) if (c <= s) t = (t + f(s - c)) % 1000000007;\n    memo[s] = t;\n    return t;\n  }\n  return f(n);\n}\n' },
    { ten: ['Counts combinations (coins loop outside)', 'Đếm tổ hợp (vòng xu ở ngoài)'], ma: 'function payOrders(n, coins) {\n  var w = new Array(n + 1).fill(0); w[0] = 1;\n  for (var c of coins) for (var s = c; s <= n; s++) w[s] = (w[s] + w[s - c]) % 1000000007;\n  return w[n];\n}\n' },
  ],
});

/* ── 3. Đổi xu — trạng thái thưa (n tới 10⁹) ⇒ nhớ bằng Map, không lập bảng được ── */
function bestExchange(n) {
  var memo = new Map();
  function f(x) {
    if (x < 12) return x; // small coins are never worth splitting (x/2 + x/3 + x/4 < x for x < 12)
    var hit = memo.get(x);
    if (hit !== undefined) return hit;
    var v = Math.max(x, f(Math.floor(x / 2)) + f(Math.floor(x / 3)) + f(Math.floor(x / 4)));
    memo.set(x, v);
    return v;
  }
  return f(n);
}
const F3 = bai({
  ten: 'Campus token exchange: keep the token or split it?', kho: 'MEDIUM', phut: 25, ham: 'bestExchange',
  kieu: { args: ['long'], ra: 'long' },
  en: `<p>At the spring festival, a game token worth <code>x</code> points can be exchanged at a booth for three tokens worth <code>⌊x/2⌋</code>, <code>⌊x/3⌋</code> and <code>⌊x/4⌋</code> points — and each of those can be exchanged again, as often as you like. At the end you cash in your tokens for points.</p>
<p>Write <code>bestExchange(n)</code> returning the maximum number of points obtainable from one token worth <code>n</code>.</p>
<p>The value can be up to 10⁹, so a table indexed by value is impossible, and plain recursion makes about n¹·⁰⁸ calls. Only a few thousand distinct values are ever reached — memoise them in a <code>Map</code>.</p>`,
  vi: `<p>Ở hội xuân, một token trò chơi giá trị <code>x</code> điểm có thể đổi tại quầy thành ba token giá trị <code>⌊x/2⌋</code>, <code>⌊x/3⌋</code> và <code>⌊x/4⌋</code> — và mỗi token đó lại đổi tiếp được, bao nhiêu lần cũng được. Cuối cùng bạn quy đổi các token ra điểm.</p>
<p>Viết <code>bestExchange(n)</code> trả về số điểm lớn nhất thu được từ một token giá trị <code>n</code>.</p>
<p>Giá trị có thể tới 10⁹, nên bảng đánh chỉ số theo giá trị là không thể, còn đệ quy trần gọi khoảng n¹·⁰⁸ lần. Chỉ vài nghìn giá trị khác nhau từng được chạm tới — nhớ chúng trong một <code>Map</code>.</p>`,
  dauVao: ['n — token value (integer ≥ 0).', 'n — giá trị token (số nguyên ≥ 0).'],
  dauRa: ['number — maximum points.', 'number — số điểm lớn nhất.'],
  rangBuoc: [['0 ≤ n ≤ 10⁹; the answer is below 2⁵³.', '0 ≤ n ≤ 10⁹; đáp án dưới 2⁵³.']],
  goiY: [
    ['Recurrence: <code>f(x) = max(x, f(⌊x/2⌋) + f(⌊x/3⌋) + f(⌊x/4⌋))</code>, with <code>f(0) = 0</code>.', 'Truy hồi: <code>f(x) = max(x, f(⌊x/2⌋) + f(⌊x/3⌋) + f(⌊x/4⌋))</code>, với <code>f(0) = 0</code>.'],
    ['The reachable values are all of the form ⌊n / (2^a 3^b)⌋ — only a few thousand. Top-down with a <code>Map</code> visits each once; recursion depth is only about log₂ n.', 'Các giá trị chạm tới được đều có dạng ⌊n / (2^a 3^b)⌋ — chỉ vài nghìn. Từ trên xuống với một <code>Map</code> thăm mỗi giá trị một lần; độ sâu đệ quy chỉ khoảng log₂ n.'],
  ],
  loi: [
    ['Plain recursion without memo: the same small values are recomputed millions of times — n = 10⁹ never finishes.', 'Đệ quy trần không nhớ: cùng những giá trị nhỏ bị tính lại hàng triệu lần — n = 10⁹ không bao giờ xong.'],
    ['A bottom-up array of size n + 1: 10⁹ entries do not fit in memory (and most of them are never needed).', 'Mảng từ dưới lên cỡ n + 1: 10⁹ phần tử không vừa bộ nhớ (và phần lớn không bao giờ cần tới).'],
    ['Always splitting (forgetting the <code>max</code> with x): small tokens like 5 → 2 + 1 + 1 = 4 lose points.', 'Luôn tách (quên <code>max</code> với x): token nhỏ như 5 → 2 + 1 + 1 = 4 bị mất điểm.'],
  ],
  gt: ['The four sentences: state f(x) = best points from one token of value x; transition: either cash it (x) or exchange it, after which the three tokens are independent subproblems; base f(0) = 0 (the code short-cuts x &lt; 12, where splitting never helps); order: top-down, because only the values reachable from n matter. Since ⌊⌊n/a⌋/b⌋ = ⌊n/(ab)⌋, every reachable value is ⌊n / (2^a 3^b)⌋ (4 = 2²), i.e. O(log² n) states — about 2 000 for n = 10⁹ — each computed once in O(1). Recursion depth is O(log n), so no stack problem. This is the case where memoisation beats tabulation: the state space is huge but sparse.', 'Bốn câu: trạng thái f(x) = điểm tốt nhất từ một token giá trị x; chuyển: hoặc quy đổi luôn (x), hoặc đem đổi, sau đó ba token là ba bài con độc lập; cơ sở f(0) = 0 (mã cắt ngắn x &lt; 12, nơi tách không bao giờ lợi); thứ tự: từ trên xuống, vì chỉ các giá trị chạm tới được từ n mới quan trọng. Vì ⌊⌊n/a⌋/b⌋ = ⌊n/(ab)⌋, mọi giá trị chạm tới được là ⌊n / (2^a 3^b)⌋ (4 = 2²), tức O(log² n) trạng thái — khoảng 2 000 với n = 10⁹ — mỗi trạng thái tính một lần O(1). Độ sâu đệ quy O(log n), nên không lo ngăn xếp. Đây là trường hợp nhớ thắng lập bảng: không gian trạng thái khổng lồ nhưng thưa.'],
  kn: ['memoisation', 'sparse state space', 'top-down DP'],
  tns: [tn('top-down', 'từ trên xuống'), tn('sparse states', 'trạng thái thưa'), tn('overlapping subproblems', 'bài con chồng lặp'), tn('Map', 'bảng băm Map')],
  dau: `/**
 * n: token value
 * returns the maximum points obtainable by exchanging (x -> x/2, x/3, x/4, floored) or cashing in
 */
function bestExchange(n) {
  // Write your solution here
  return n;
}
`,
  giai: '// Reference solution — top-down recursion with a Map memo over the sparse set of reachable values.\n' + nguon(bestExchange),
  cases: [
    { args: [12], moTa: ['12 → 6 + 4 + 3 = 13', '12 → 6 + 4 + 3 = 13'] },
    { args: [2], moTa: ['Small token: keep it', 'Token nhỏ: giữ nguyên'] },
    { args: [24], moTa: ['Split 12 again ⇒ 27', 'Tách tiếp 12 ⇒ 27'] },
    { args: [0], an: true },
    { args: [11], an: true },
    { args: [100], an: true },
    { args: [1000], an: true },
    { args: [123456], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 10⁹ and two other large values (plain recursion ⇒ ~10⁹ calls; an array of size n does not fit)', 'Hiệu năng: n = 10⁹ và hai giá trị lớn khác (đệ quy trần ⇒ ~10⁹ lời gọi; mảng cỡ n không vừa)'],
    than: 'return [bestExchange(1000000000), bestExchange(987654321), bestExchange(50000000)];',
  }],
  saiMau: [
    { ten: ['Plain recursion, no memo', 'Đệ quy trần, không nhớ'], chiHieuNang: true, ma: 'function bestExchange(n) {\n  if (n === 0) return 0;\n  return Math.max(n, bestExchange(Math.floor(n / 2)) + bestExchange(Math.floor(n / 3)) + bestExchange(Math.floor(n / 4)));\n}\n' },
    { ten: ['Always splits (no max with x)', 'Luôn tách (thiếu max với x)'], ma: 'function bestExchange(n) {\n  var m = new Map();\n  function f(x) { if (x < 2) return x; if (m.has(x)) return m.get(x); var v = f(Math.floor(x / 2)) + f(Math.floor(x / 3)) + f(Math.floor(x / 4)); m.set(x, v); return v; }\n  return f(n);\n}\n' },
  ],
});

/* ── 4. Ếch nhảy tối đa k bước — bảng O(nk) ── */
function minEnergy(heights, k) {
  var n = heights.length;
  if (n === 0) return 0;
  var best = new Array(n).fill(Infinity); // best[i] = least energy to stand on stone i
  best[0] = 0;
  for (var i = 1; i < n; i++) {
    for (var j = Math.max(0, i - k); j < i; j++) { // the last jump came from one of the k stones before i
      var cand = best[j] + Math.abs(heights[i] - heights[j]);
      if (cand < best[i]) best[i] = cand;
    }
  }
  return best[n - 1];
}
const F4 = bai({
  ten: 'Hiking trail: the least tiring way across the stepping stones', kho: 'MEDIUM', phut: 25, ham: 'minEnergy',
  kieu: { args: ['int[]', 'int'], ra: 'long' },
  en: `<p>On the FPT camping trip, a student crosses a stream on stepping stones of heights <code>heights[0 … n−1]</code>, starting on stone 0 and ending on stone <code>n − 1</code>. From stone i they can jump forward to any of the next <code>k</code> stones (i + 1 … i + k). A jump from i to j costs <code>|heights[i] − heights[j]|</code> energy.</p>
<p>Write <code>minEnergy(heights, k)</code> returning the least total energy needed. With one stone (or none) the answer is 0.</p>
<p>Equivalent pattern: the classic "Frog jump with k steps" (AtCoder DP contest style). Large check: n = 50 000, k = 60.</p>`,
  vi: `<p>Trong chuyến cắm trại của FPT, một sinh viên qua suối trên các phiến đá cao <code>heights[0 … n−1]</code>, bắt đầu ở phiến 0 và kết thúc ở phiến <code>n − 1</code>. Từ phiến i có thể nhảy tới bất kỳ phiến nào trong <code>k</code> phiến kế tiếp (i + 1 … i + k). Một cú nhảy từ i tới j tốn <code>|heights[i] − heights[j]|</code> sức.</p>
<p>Viết <code>minEnergy(heights, k)</code> trả về tổng sức ít nhất cần dùng. Một phiến (hoặc không phiến nào) thì đáp án là 0.</p>
<p>Tương đương dạng: "Frog jump k bước" kinh điển (kiểu AtCoder DP contest). Kiểm lớn: n = 50 000, k = 60.</p>`,
  dauVao: ['heights — array of integers; k — maximum jump length (≥ 1).', 'heights — mảng số nguyên; k — bước nhảy dài nhất (≥ 1).'],
  dauRa: ['number — the minimum total energy.', 'number — tổng sức ít nhất.'],
  rangBuoc: [['0 ≤ n ≤ 100 000; 1 ≤ k ≤ 100; 0 ≤ heights[i] ≤ 10⁹.', '0 ≤ n ≤ 100 000; 1 ≤ k ≤ 100; 0 ≤ heights[i] ≤ 10⁹.'], ['Target O(n · k).', 'Mục tiêu O(n · k).']],
  goiY: [
    ['State: <code>best[i]</code> = least energy to stand on stone i. The last jump into i came from some j in [i − k, i − 1].', 'Trạng thái: <code>best[i]</code> = sức ít nhất để đứng trên phiến i. Cú nhảy cuối vào i đến từ một j trong [i − k, i − 1].'],
    ['<code>best[i] = min over j of best[j] + |h[i] − h[j]|</code>, <code>best[0] = 0</code>; fill i from left to right.', '<code>best[i] = min theo j của best[j] + |h[i] − h[j]|</code>, <code>best[0] = 0</code>; điền i từ trái sang phải.'],
  ],
  loi: [
    ['Greedy: always jump to the stone with the smallest immediate cost — a cheap first jump can lead into an expensive cliff.', 'Tham lam: luôn nhảy tới phiến tốn ít nhất trước mắt — một cú nhảy đầu rẻ có thể dẫn vào vách đá đắt.'],
    ['Plain recursion over the last jump: about kⁿ-ish calls, dead for n in the hundreds.', 'Đệ quy trần theo cú nhảy cuối: số lời gọi cỡ hàm mũ, chết khi n vài trăm.'],
    ['Letting j go below 0 (<code>heights[-1]</code> is <code>undefined</code> ⇒ <code>NaN</code> spreads through the table).', 'Để j xuống dưới 0 (<code>heights[-1]</code> là <code>undefined</code> ⇒ <code>NaN</code> lan khắp bảng).'],
  ],
  gt: ['Every route to stone i ends with one jump from some j in the window, and the cheapest route through j is best[j] plus that jump (optimal substructure), so the minimum over the window is exactly best[i]. Base best[0] = 0; increasing i guarantees the window is already computed. O(n · k) time — 3·10⁶ steps for the large check — and O(n) memory (a ring buffer of k values would make it O(k)). Totals stay below 10¹⁴, exact in a JS number.', 'Mọi đường tới phiến i đều kết thúc bằng một cú nhảy từ một j trong cửa sổ, và đường rẻ nhất qua j là best[j] cộng cú nhảy đó (cấu trúc con tối ưu), nên min trên cửa sổ đúng là best[i]. Cơ sở best[0] = 0; i tăng dần bảo đảm cửa sổ đã được tính. Thời gian O(n · k) — 3·10⁶ bước ở kiểm lớn — và bộ nhớ O(n) (vòng đệm k giá trị sẽ làm nó O(k)). Tổng luôn dưới 10¹⁴, chính xác trong số JS.'],
  kn: ['dynamic programming', 'optimal substructure', 'sliding window of states'],
  tns: [tn('optimal substructure', 'cấu trúc con tối ưu'), tn('state', 'trạng thái'), tn('transition', 'chuyển trạng thái'), tn('greedy', 'tham lam')],
  dau: `/**
 * heights: number[], k: max jump length
 * returns the least total |h[i] - h[j]| to go from stone 0 to stone n-1
 */
function minEnergy(heights, k) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — best[i] = min over the k previous stones of best[j] + |h[i] - h[j]|.\n' + nguon(minEnergy),
  cases: [
    { args: [[10, 30, 40, 50, 20], 3], moTa: ['10 → 30 → 20 costs 30', '10 → 30 → 20 tốn 30'] },
    { args: [[10, 20, 10], 1], moTa: ['k = 1: must step on every stone', 'k = 1: phải đặt chân lên mọi phiến'] },
    { args: [[10, 10], 100], moTa: ['Flat ⇒ 0', 'Bằng phẳng ⇒ 0'] },
    { args: [[5], 2], an: true, moTa: ['One stone ⇒ 0', 'Một phiến ⇒ 0'] },
    { args: [[], 2], an: true },
    { args: [[0, 1, 100, 2, 100, 3], 2], an: true, moTa: ['Greedy steps onto the cliff', 'Tham lam bước lên vách'] },
    { args: [[40, 10, 20, 70, 80, 10, 20, 70, 80, 60], 4], an: true },
    { args: [[1, 1000000000, 1, 1000000000, 1, 1000000000, 1], 2], an: true },
    { args: [[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4], 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 50 000, k = 60 (recursion without a table ⇒ exponential)', 'Hiệu năng: n = 50 000, k = 60 (đệ quy không bảng ⇒ hàm mũ)'],
    than: 'var h = []; for (var i = 0; i < 50000; i++) h.push(R(1000000000)); return [minEnergy(h, 60), minEnergy(h, 1), minEnergy(h.slice(0, 5000), 37)];',
  }],
  saiMau: [
    { ten: ['Plain recursion over the last jump', 'Đệ quy trần theo cú nhảy cuối'], chiHieuNang: true, ma: 'function minEnergy(heights, k) {\n  if (heights.length <= 1) return 0;\n  function f(i) {\n    if (i === 0) return 0;\n    var b = Infinity;\n    for (var j = Math.max(0, i - k); j < i; j++) b = Math.min(b, f(j) + Math.abs(heights[i] - heights[j]));\n    return b;\n  }\n  return f(heights.length - 1);\n}\n' },
    { ten: ['Greedy: cheapest next jump', 'Tham lam: cú nhảy kế rẻ nhất'], ma: 'function minEnergy(heights, k) {\n  var i = 0, n = heights.length, tot = 0;\n  while (i < n - 1) {\n    var bj = i + 1;\n    for (var j = i + 1; j <= Math.min(n - 1, i + k); j++) if (Math.abs(heights[j] - heights[i]) < Math.abs(heights[bj] - heights[i])) bj = j;\n    tot += Math.abs(heights[bj] - heights[i]); i = bj;\n  }\n  return tot;\n}\n' },
  ],
});

/* ── 5. Số ngày ít nhất — nhớ trên các trạng thái n/2^a/3^b (không lập bảng tới 2·10⁹ được) ── */
function fewestDays(n) {
  var memo = new Map();
  function f(x) {
    if (x <= 1) return x; // 0 documents: done; 1 document: one day
    var hit = memo.get(x);
    if (hit !== undefined) return hit;
    // Optimal plans only subtract 1 to reach a multiple of 2 or 3, then divide:
    //   x % 2 days of "-1", one day of "/2", then f(x/2); same with 3.
    var v = 1 + Math.min(x % 2 + f(Math.floor(x / 2)), x % 3 + f(Math.floor(x / 3)));
    memo.set(x, v);
    return v;
  }
  return f(n);
}
const F5 = bai({
  ten: 'Print queue: the fewest days to clear every document', kho: 'HARD', phut: 35, ham: 'fewestDays',
  kieu: { args: ['long'], ra: 'int' },
  en: `<p>The faculty print shop has a queue of <code>n</code> documents. Each day it does exactly <b>one</b> of these:</p>
<ul><li>print 1 document;</li><li>if the queue size is divisible by 2, print half of the queue;</li><li>if the queue size is divisible by 3, print two thirds of the queue.</li></ul>
<p>Write <code>fewestDays(n)</code> returning the minimum number of days to empty the queue. <code>n</code> can be up to 2·10⁹.</p>
<p>Equivalent LeetCode pattern: <i>Minimum Number of Days to Eat N Oranges</i>. A table over 0 … n is far too big, and a greedy "divide whenever you can" is wrong. Key observation: an optimal plan only prints single documents to reach the next multiple of 2 or 3 — so only states of the form ⌊n / (2^a 3^b)⌋ matter.</p>`,
  vi: `<p>Tiệm in của khoa có hàng đợi <code>n</code> tài liệu. Mỗi ngày tiệm làm đúng <b>một</b> trong các việc:</p>
<ul><li>in 1 tài liệu;</li><li>nếu số tài liệu chia hết cho 2, in một nửa hàng đợi;</li><li>nếu số tài liệu chia hết cho 3, in hai phần ba hàng đợi.</li></ul>
<p>Viết <code>fewestDays(n)</code> trả về số ngày ít nhất để hàng đợi rỗng. <code>n</code> có thể tới 2·10⁹.</p>
<p>Tương đương dạng LeetCode: <i>Minimum Number of Days to Eat N Oranges</i>. Bảng trên 0 … n là quá lớn, còn tham lam "chia được thì chia" là sai. Quan sát then chốt: phương án tối ưu chỉ in lẻ từng tài liệu để tới bội số kế tiếp của 2 hoặc 3 — nên chỉ các trạng thái dạng ⌊n / (2^a 3^b)⌋ là quan trọng.</p>`,
  dauVao: ['n — queue size (integer ≥ 0).', 'n — số tài liệu (số nguyên ≥ 0).'],
  dauRa: ['number — minimum days.', 'number — số ngày ít nhất.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁹.', '0 ≤ n ≤ 2·10⁹.']],
  goiY: [
    ['Start with the obvious DP <code>d(x) = 1 + min(d(x − 1), d(x/2) if even, d(x/3) if divisible by 3)</code> — correct, but it needs every value up to n.', 'Bắt đầu từ DP hiển nhiên <code>d(x) = 1 + min(d(x − 1), d(x/2) nếu chẵn, d(x/3) nếu chia hết cho 3)</code> — đúng, nhưng cần mọi giá trị tới n.'],
    ['Printing single documents many times in a row and then halving is never better than halving earlier. So from x, either print <code>x % 2</code> singles then halve, or <code>x % 3</code> singles then take a third.', 'In lẻ nhiều lần liên tiếp rồi mới chia đôi không bao giờ tốt hơn chia đôi sớm hơn. Vậy từ x, hoặc in <code>x % 2</code> tài liệu lẻ rồi chia đôi, hoặc in <code>x % 3</code> tài liệu lẻ rồi lấy một phần ba.'],
    ['<code>f(x) = 1 + min(x % 2 + f(⌊x/2⌋), x % 3 + f(⌊x/3⌋))</code>, <code>f(0) = 0, f(1) = 1</code>, memoised in a Map — a few hundred states.', '<code>f(x) = 1 + min(x % 2 + f(⌊x/2⌋), x % 3 + f(⌊x/3⌋))</code>, <code>f(0) = 0, f(1) = 1</code>, nhớ trong Map — vài trăm trạng thái.'],
  ],
  loi: [
    ['Greedy (divide by 3 when possible, else by 2, else print one): n = 10 takes 5 days that way, but 10 → 9 → 3 → 1 → 0 takes 4.', 'Tham lam (chia 3 khi được, không thì chia 2, không nữa thì in một): n = 10 mất 5 ngày theo cách đó, nhưng 10 → 9 → 3 → 1 → 0 chỉ mất 4.'],
    ['A bottom-up table up to n: correct for small n, but 2·10⁹ entries are impossible.', 'Bảng từ dưới lên tới n: đúng với n nhỏ, nhưng 2·10⁹ phần tử là không thể.'],
    ['Top-down with the "−1" branch kept: recursion depth n ⇒ stack overflow, and the memo grows to n entries.', 'Từ trên xuống mà vẫn giữ nhánh "−1": độ sâu đệ quy n ⇒ tràn ngăn xếp, và memo phình tới n phần tử.'],
  ],
  gt: ['Exchange argument: in any plan, a block of single prints followed by a halving can be reordered so that at most one single print (to fix the parity) precedes the halving, without increasing the day count — 2 single prints before halving equal 1 single print after it. The same holds for thirds with at most 2 singles. Hence the recurrence above is exact. The states reached are ⌊n / (2^a 3^b)⌋, O(log² n) of them (a few hundred for 2·10⁹), each computed once with a Map; recursion depth O(log n). This is the lesson\'s "say the state before the code" taken one step further: choosing a smarter state set turns an impossible table into a tiny memo.', 'Lập luận hoán đổi: trong mọi phương án, một khối in lẻ rồi chia đôi có thể sắp lại để chỉ còn nhiều nhất một lần in lẻ (sửa tính chẵn lẻ) trước khi chia đôi, mà không tăng số ngày — 2 lần in lẻ trước khi chia đôi bằng 1 lần in lẻ sau đó. Điều tương tự đúng cho chia ba với nhiều nhất 2 lần in lẻ. Vì vậy công thức trên là chính xác. Các trạng thái chạm tới là ⌊n / (2^a 3^b)⌋, O(log² n) cái (vài trăm với 2·10⁹), mỗi cái tính một lần bằng Map; độ sâu đệ quy O(log n). Đây là "nói trạng thái trước khi code" đi thêm một bước: chọn tập trạng thái khôn hơn biến một bảng bất khả thành một memo bé xíu.'],
  kn: ['memoisation', 'state reduction', 'exchange argument'],
  tns: [tn('exchange argument', 'lập luận hoán đổi'), tn('state space', 'không gian trạng thái'), tn('memoisation', 'ghi nhớ'), tn('greedy counterexample', 'phản ví dụ cho tham lam')],
  dau: `/**
 * n: number of documents in the queue
 * returns the minimum number of days (print 1 / print half if even / print two thirds if divisible by 3)
 */
function fewestDays(n) {
  // Write your solution here
  return n;
}
`,
  giai: '// Reference solution — f(x) = 1 + min(x%2 + f(x/2), x%3 + f(x/3)) memoised over the O(log² n) reachable states.\n' + nguon(fewestDays),
  cases: [
    { args: [10], moTa: ['10 → 9 → 3 → 1 → 0 ⇒ 4 (greedy says 5)', '10 → 9 → 3 → 1 → 0 ⇒ 4 (tham lam ra 5)'] },
    { args: [6], moTa: ['6 → 2 → 1 → 0 ⇒ 3', '6 → 2 → 1 → 0 ⇒ 3'] },
    { args: [1], moTa: ['One document ⇒ 1 day', 'Một tài liệu ⇒ 1 ngày'] },
    { args: [0], an: true, moTa: ['Empty queue ⇒ 0', 'Hàng rỗng ⇒ 0'] },
    { args: [2], an: true },
    { args: [56], an: true },
    { args: [97], an: true },
    { args: [1000], an: true },
    { args: [65535], an: true },
  ],
  perf: [{
    moTa: ['Performance: n up to 2·10⁹ (a table over 0 … n cannot be built)', 'Hiệu năng: n tới 2·10⁹ (không dựng nổi bảng 0 … n)'],
    than: 'return [fewestDays(2000000000), fewestDays(1999999999), fewestDays(123456789), fewestDays(820592)];',
  }],
  saiMau: [
    { ten: ['Bottom-up table over 0 … n', 'Bảng từ dưới lên trên 0 … n'], chiHieuNang: true, ma: 'function fewestDays(n) {\n  var d = new Array(n + 1); d[0] = 0;\n  for (var x = 1; x <= n; x++) { var v = d[x - 1]; if (x % 2 === 0) v = Math.min(v, d[x / 2]); if (x % 3 === 0) v = Math.min(v, d[x / 3]); d[x] = v + 1; }\n  return d[n];\n}\n' },
    { ten: ['Greedy: divide by 3, else 2, else print one', 'Tham lam: chia 3, không thì chia 2, không thì in một'], ma: 'function fewestDays(n) {\n  var d = 0;\n  while (n > 0) { if (n % 3 === 0) n = n / 3; else if (n % 2 === 0) n = n / 2; else n -= 1; d++; }\n  return d;\n}\n' },
  ],
});

export default mod('dsa-9-1-nhap-mon', '9.1 DP from zero: recursion, memo, table, two variables', [F1, F2, F3, F4, F5]);
