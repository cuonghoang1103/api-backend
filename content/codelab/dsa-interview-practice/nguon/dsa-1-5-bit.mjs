/** Coding Interview Prep · 1.5 — Thao tác bit: XOR đếm khác biệt, liệt kê tập con bằng bitmask, đếm bit theo modulo k, AND của cả một đoạn,
 * XOR lớn nhất (trie bit), DP trên bitmask (đội nhỏ nhất đủ kỹ năng). Đề tự soạn — không trùng LC 136/191/231/338/268/190 của bài. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

/** Ví dụ hiện trong đề: chạy LỜI GIẢI THẬT (hàm của tệp này) để lấy output ⇒ không thể lệch đáp án. */
const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 1. XOR + n & (n − 1): khoảng cách Hamming ── */
function permissionDiff(a, b) {
  let x = a ^ b;      // a 1-bit exactly where the two masks disagree
  let count = 0;
  while (x !== 0) {
    x &= x - 1;       // clear the lowest set bit: the loop runs once per differing permission
    count++;
  }
  return count;
}
const B1 = bai({
  ten: 'Role audit: how many permissions differ between two roles', kho: 'EASY', phut: 10, ham: 'permissionDiff',
  kieu: { args: ['int', 'int'], ra: 'int' },
  en: `<p>The Code Lab admin panel stores each role's permissions as one 31-bit integer: bit <code>i</code> is 1 when the role has permission number <code>i</code> (view, submit, grade, publish…). Before merging two roles, the auditor wants to know how many permissions the two roles <b>disagree on</b> — granted by one and not by the other.</p>
<p>Write <code>permissionDiff(a, b)</code> returning that count. (Interview name: <i>Hamming distance</i> — same idea as LeetCode "Hamming Distance", our own data.)</p>`,
  vi: `<p>Trang quản trị Code Lab lưu quyền của mỗi vai trò thành một số nguyên 31 bit: bit <code>i</code> bằng 1 khi vai trò có quyền số <code>i</code> (xem, nộp bài, chấm, xuất bản…). Trước khi gộp hai vai trò, người kiểm muốn biết hai vai trò <b>lệch nhau</b> ở bao nhiêu quyền — một bên có, bên kia không.</p>
<p>Viết <code>permissionDiff(a, b)</code> trả về số đó. (Tên trong phỏng vấn: <i>khoảng cách Hamming</i> — cùng ý với "Hamming Distance" trên LeetCode, dữ liệu tự soạn.)</p>`,
  dauVao: ['a, b — integers, 0 ≤ a, b ≤ 2³¹ − 1.', 'a, b — số nguyên, 0 ≤ a, b ≤ 2³¹ − 1.'],
  dauRa: ['number — how many bit positions differ.', 'number — số vị trí bit khác nhau.'],
  rangBuoc: [['0 ≤ a, b ≤ 2147483647.', '0 ≤ a, b ≤ 2147483647.'], ['Target: O(number of bits) time, O(1) memory.', 'Mục tiêu: O(số bit) thời gian, O(1) bộ nhớ.']],
  goiY: [
    ['Which single operator gives a 1 exactly where two bits are different?', 'Toán tử nào cho ra 1 đúng ở chỗ hai bit khác nhau?'],
    ['<code>a ^ b</code> marks the disagreements; now count the 1-bits of that number.', '<code>a ^ b</code> đánh dấu chỗ lệch; giờ đếm số bit 1 của con số đó.'],
    ['<code>x &amp;= x - 1</code> erases the lowest 1-bit, so a loop that does it until <code>x</code> is 0 runs once per 1-bit.', '<code>x &amp;= x - 1</code> xoá bit 1 thấp nhất, nên vòng lặp làm vậy tới khi <code>x</code> bằng 0 chạy đúng một lần cho mỗi bit 1.'],
  ],
  loi: [
    ['Using <code>a &amp; b</code> or <code>a | b</code>: those count shared / combined permissions, not differences.', 'Dùng <code>a &amp; b</code> hoặc <code>a | b</code>: đó là đếm quyền chung / quyền gộp, không phải chỗ lệch.'],
    ['Comparing <code>a.toString(2)</code> and <code>b.toString(2)</code> character by character from the left: the strings have different lengths, so bit positions do not line up.', 'So <code>a.toString(2)</code> với <code>b.toString(2)</code> từng ký tự từ trái: hai chuỗi dài khác nhau nên các vị trí bit không thẳng hàng.'],
    ['Halving with <code>x / 2</code> instead of <code>x &gt;&gt; 1</code> or <code>Math.floor</code>: you get fractions and the loop never reaches 0 cleanly.', 'Chia đôi bằng <code>x / 2</code> thay vì <code>x &gt;&gt; 1</code> hay <code>Math.floor</code>: ra số lẻ thập phân và vòng lặp không về 0 gọn gàng.'],
  ],
  gt: ['XOR turns "where do the masks disagree?" into "which bits of one number are 1?". Kernighan\'s trick <code>x &amp;= x - 1</code> removes the lowest 1-bit each round, so the loop runs exactly popcount(a ^ b) ≤ 31 times: O(1) for fixed-width integers, O(1) memory. Checking all 31 bits with <code>(x &gt;&gt; i) &amp; 1</code> is just as correct.', 'XOR biến câu "hai mặt nạ lệch ở đâu?" thành "bit nào của một con số bằng 1?". Mẹo Kernighan <code>x &amp;= x - 1</code> xoá bit 1 thấp nhất mỗi vòng, nên vòng lặp chạy đúng popcount(a ^ b) ≤ 31 lần: O(1) với số nguyên độ rộng cố định, O(1) bộ nhớ. Duyệt cả 31 bit bằng <code>(x &gt;&gt; i) &amp; 1</code> cũng đúng y như vậy.'],
  kn: ['bit manipulation', 'XOR', 'popcount'],
  tns: [tn('XOR', 'phép hoặc loại trừ', '1 khi hai bit khác nhau.'), tn('Hamming distance', 'khoảng cách Hamming'), tn('popcount', 'số bit 1')],
  dau: `/**
 * a, b: number — permission masks (31-bit, non-negative)
 * returns how many permissions differ between the two roles
 */
function permissionDiff(a, b) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — XOR marks the differences, Kernighan counts them.\n' + nguon(permissionDiff),
  viDu: vd('permissionDiff', permissionDiff,
    [[5, 3], '5 = 101, 3 = 011 ⇒ XOR = 110 ⇒ 2 permissions differ.', '5 = 101, 3 = 011 ⇒ XOR = 110 ⇒ lệch 2 quyền.'],
    [[1024, 1023], '10000000000 vs 01111111111: every one of the 11 low bits differs.', '10000000000 với 01111111111: cả 11 bit thấp đều lệch.']),
  cases: [
    { args: [5, 3] },
    { args: [1024, 1023] },
    { args: [7, 7], moTa: ['Identical roles', 'Hai vai trò giống hệt'] },
    { args: [0, 0], an: true },
    { args: [2147483647, 0], an: true, moTa: ['All 31 bits differ', 'Lệch cả 31 bit'] },
    { args: [1, 2147483647], an: true },
    { args: [8, 1], an: true, moTa: ['Different binary lengths', 'Độ dài nhị phân khác nhau'] },
    { args: [123456789, 987654321], an: true },
    { args: [1073741824, 1], an: true },
  ],
  saiMau: [
    { ten: ['Compare toString(2) from the left without padding', 'So toString(2) từ trái, không đệm 0'], ma: 'function permissionDiff(a, b) {\n  var x = a.toString(2), y = b.toString(2), c = 0;\n  for (var i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) c++;\n  return c;\n}\n' },
    { ten: ['Counts a & b (shared) instead of a ^ b', 'Đếm a & b (quyền chung) thay vì a ^ b'], ma: 'function permissionDiff(a, b) {\n  var x = a & b, c = 0;\n  while (x) { x &= x - 1; c++; }\n  return c;\n}\n' },
  ],
});

/* ── 2. Bitmask = tập con: đếm combo đúng ngân sách ── */
function comboCount(prices, budget) {
  const n = prices.length;
  const sum = new Array(1 << n).fill(0); // sum[mask] = total price of the dishes whose bits are set in mask
  let count = 0;
  for (let mask = 1; mask < (1 << n); mask++) {    // start at 1: the empty set is not a combo
    const low = mask & -mask;                       // lowest set bit of mask
    const j = 31 - Math.clz32(low);                 // … and its index
    sum[mask] = sum[mask ^ low] + prices[j];        // reuse the subset without that dish: O(1) per mask
    if (sum[mask] === budget) count++;
  }
  return count;
}
const B2 = bai({
  ten: 'Canteen combos: how many dish sets cost exactly the voucher', kho: 'EASY', phut: 15, ham: 'comboCount',
  kieu: { args: ['int[]', 'int'], ra: 'int' },
  en: `<p>The FPTU canteen gives each student a voucher worth <code>budget</code> thousand VND, usable only if the order costs <b>exactly</b> that much. Today's menu has <code>prices.length</code> dishes (at most 20); <code>prices[i]</code> is the price of dish <code>i</code>, and some dishes (free iced tea) cost 0. Each dish can be taken at most once, and two dishes with the same price are still different dishes.</p>
<p>Write <code>comboCount(prices, budget)</code> returning how many <b>non-empty</b> sets of dishes cost exactly <code>budget</code>. With n ≤ 20 you can afford to look at every one of the 2ⁿ subsets — use the bitmask trick from the lesson: subset number <code>mask</code> contains dish <code>i</code> when bit <code>i</code> of <code>mask</code> is 1.</p>`,
  vi: `<p>Căng tin FPTU phát cho mỗi sinh viên một phiếu trị giá <code>budget</code> nghìn đồng, chỉ dùng được nếu đơn <b>đúng bằng</b> số đó. Thực đơn hôm nay có <code>prices.length</code> món (tối đa 20); <code>prices[i]</code> là giá món <code>i</code>, vài món (trà đá miễn phí) giá 0. Mỗi món lấy tối đa một lần, và hai món cùng giá vẫn là hai món khác nhau.</p>
<p>Viết <code>comboCount(prices, budget)</code> trả về số tập món <b>không rỗng</b> có tổng đúng bằng <code>budget</code>. Với n ≤ 20, duyệt hết 2ⁿ tập con là chấp nhận được — dùng mẹo bitmask của bài: tập con số <code>mask</code> chứa món <code>i</code> khi bit <code>i</code> của <code>mask</code> bằng 1.</p>`,
  dauVao: ['prices — array of integers ≥ 0 (length 0…20); budget — integer ≥ 0.', 'prices — mảng số nguyên ≥ 0 (độ dài 0…20); budget — số nguyên ≥ 0.'],
  dauRa: ['number — count of non-empty subsets whose sum equals budget.', 'number — số tập con không rỗng có tổng bằng budget.'],
  rangBuoc: [['0 ≤ n ≤ 20; 0 ≤ prices[i] ≤ 10⁴; 0 ≤ budget ≤ 2·10⁵.', '0 ≤ n ≤ 20; 0 ≤ prices[i] ≤ 10⁴; 0 ≤ budget ≤ 2·10⁵.'], ['Target: O(2ⁿ · n) or better (O(2ⁿ) with the lowest-bit reuse).', 'Mục tiêu: O(2ⁿ · n) hoặc tốt hơn (O(2ⁿ) khi dùng lại tổng qua bit thấp nhất).']],
  goiY: [
    ['Number the subsets 0 … 2ⁿ − 1. Subset <code>mask</code> takes dish <code>i</code> exactly when <code>(mask &gt;&gt; i) &amp; 1</code> is 1.', 'Đánh số tập con 0 … 2ⁿ − 1. Tập <code>mask</code> lấy món <code>i</code> đúng khi <code>(mask &gt;&gt; i) &amp; 1</code> bằng 1.'],
    ['Mask 0 is the empty set — a student cannot pay with an empty tray. Start from 1.', 'Mask 0 là tập rỗng — không ai thanh toán một khay trống. Bắt đầu từ 1.'],
    ['Faster: <code>mask &amp; -mask</code> is the lowest set bit; the sum of <code>mask</code> = the sum of <code>mask</code> without that bit + one price.', 'Nhanh hơn: <code>mask &amp; -mask</code> là bit 1 thấp nhất; tổng của <code>mask</code> = tổng của <code>mask</code> bỏ bit đó + một giá.'],
  ],
  loi: [
    ['Counting mask 0: with <code>budget = 0</code> the empty set would be counted as a combo.', 'Đếm cả mask 0: với <code>budget = 0</code> tập rỗng bị tính là một combo.'],
    ['De-duplicating prices with a <code>Set</code>: two 25k dishes are two different dishes, so they make different combos.', 'Khử trùng giá bằng <code>Set</code>: hai món 25k là hai món khác nhau, nên tạo combo khác nhau.'],
    ['Looping <code>mask &lt;= (1 &lt;&lt; n)</code>: one subset too many, and the extra mask points at a dish that does not exist.', 'Lặp <code>mask &lt;= (1 &lt;&lt; n)</code>: thừa một tập, và mask dư trỏ tới món không tồn tại.'],
  ],
  gt: ['Every subset of n dishes is one integer in [0, 2ⁿ), so a single loop visits each subset exactly once. Computing each sum from scratch costs O(n) ⇒ O(2ⁿ · n) ≈ 2·10⁷ for n = 20, fine. The reference reuses work: removing the lowest set bit gives a smaller mask whose sum is already known, so each sum is O(1) ⇒ O(2ⁿ) time, O(2ⁿ) memory. Starting at mask 1 is what keeps the empty tray out.', 'Mỗi tập con của n món là một số nguyên trong [0, 2ⁿ), nên một vòng lặp thăm mỗi tập con đúng một lần. Tính tổng từ đầu mỗi tập tốn O(n) ⇒ O(2ⁿ · n) ≈ 2·10⁷ khi n = 20, vẫn ổn. Lời giải mẫu dùng lại công: bỏ bit 1 thấp nhất cho một mask nhỏ hơn đã biết tổng, nên mỗi tổng là O(1) ⇒ O(2ⁿ) thời gian, O(2ⁿ) bộ nhớ. Bắt đầu từ mask 1 là điều giữ khay trống ở ngoài.'],
  kn: ['bitmask', 'subset enumeration'],
  tns: [tn('bitmask', 'mặt nạ bit', 'một số nguyên đại diện cho một tập con.'), tn('lowest set bit', 'bit 1 thấp nhất', 'mask & -mask.'), tn('subset', 'tập con')],
  dau: `/**
 * prices: number[] (n <= 20), budget: number
 * returns how many non-empty sets of dishes cost exactly budget
 */
function comboCount(prices, budget) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — every subset is a bitmask; reuse the sum of the mask without its lowest bit.\n' + nguon(comboCount),
  viDu: vd('comboCount', comboCount,
    [[[25, 30, 20, 35, 15], 50], 'Exactly 50: {30, 20} and {35, 15} ⇒ 2.', 'Đúng 50: {30, 20} và {35, 15} ⇒ 2.'],
    [[[0, 10, 0], 10], '{10}, {10, tea1}, {10, tea2}, {10, tea1, tea2} — free dishes multiply the combos.', '{10}, {10, trà1}, {10, trà2}, {10, trà1, trà2} — món miễn phí nhân số combo lên.']),
  cases: [
    { args: [[25, 30, 20, 35, 15], 50] },
    { args: [[0, 10, 0], 10] },
    { args: [[25, 25, 25], 50], moTa: ['Same price, different dishes', 'Cùng giá, khác món'] },
    { args: [[], 0], an: true, moTa: ['Empty menu', 'Thực đơn rỗng'] },
    { args: [[0, 0], 0], an: true, moTa: ['budget 0: the empty tray does not count', 'budget 0: khay trống không tính'] },
    { args: [[40], 40], an: true },
    { args: [[40], 39], an: true },
    { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 105], an: true, moTa: ['n = 20, half of the total', 'n = 20, nửa tổng'] },
    { args: [[5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], 50], an: true, moTa: ['C(20, 10)', 'C(20, 10)'] },
  ],
  saiMau: [
    { ten: ['Counts the empty set too', 'Đếm luôn tập rỗng'], ma: 'function comboCount(prices, budget) {\n  var n = prices.length, c = 0;\n  for (var m = 0; m < (1 << n); m++) { var s = 0; for (var i = 0; i < n; i++) if ((m >> i) & 1) s += prices[i]; if (s === budget) c++; }\n  return c;\n}\n' },
    { ten: ['De-duplicates prices with a Set', 'Khử trùng giá bằng Set'], ma: 'function comboCount(prices, budget) {\n  var p = Array.from(new Set(prices)), n = p.length, c = 0;\n  for (var m = 1; m < (1 << n); m++) { var s = 0; for (var i = 0; i < n; i++) if ((m >> i) & 1) s += p[i]; if (s === budget) c++; }\n  return c;\n}\n' },
  ],
});

/* ── 3. Đếm từng bit theo modulo k ── */
function scannedOnce(ids, k) {
  let result = 0;
  for (let b = 0; b < 32; b++) {             // all 32 bits — bit 31 is the sign bit of negative ids
    let ones = 0;
    for (const x of ids) ones += (x >> b) & 1;
    // every id that appears k times adds a multiple of k to this column; the leftover belongs to the lone id
    if (ones % k !== 0) result |= 1 << b;    // |= on bit 31 makes the result negative, exactly as the 32-bit id was
  }
  return result;
}
const B3 = bai({
  ten: 'Badge scanner: the one badge read only once when the rest are read k times', kho: 'MEDIUM', phut: 20, ham: 'scannedOnce',
  kieu: { args: ['int[]', 'int'], ra: 'int' },
  en: `<p>The library gate has <code>k</code> sensors in a row, so every visitor's badge is read exactly <code>k</code> times — except one visitor who jumped the barrier and was read only <b>once</b>. Badge ids are 32-bit signed integers (old badges have negative ids).</p>
<p>Write <code>scannedOnce(ids, k)</code> returning the id read once. The log can be huge, so aim for O(n) time and O(1) extra memory — no Map of counts. (Generalises LeetCode "Single Number II", which fixes k = 3.)</p>`,
  vi: `<p>Cổng thư viện có <code>k</code> cảm biến xếp hàng, nên thẻ của mỗi người được đọc đúng <code>k</code> lần — trừ một người nhảy rào chỉ bị đọc <b>một lần</b>. Mã thẻ là số nguyên 32 bit có dấu (thẻ cũ có mã âm).</p>
<p>Viết <code>scannedOnce(ids, k)</code> trả về mã bị đọc một lần. Nhật ký có thể rất lớn, nên nhắm O(n) thời gian và O(1) bộ nhớ thêm — không dùng Map đếm. (Tổng quát hoá "Single Number II" trên LeetCode, vốn cố định k = 3.)</p>`,
  dauVao: ['ids — array of 32-bit signed integers; k — integer ≥ 2. Exactly one value appears once, every other value appears exactly k times.', 'ids — mảng số nguyên 32 bit có dấu; k — số nguyên ≥ 2. Đúng một giá trị xuất hiện một lần, mọi giá trị khác xuất hiện đúng k lần.'],
  dauRa: ['number — the id that appears once.', 'number — mã xuất hiện một lần.'],
  rangBuoc: [['1 ≤ ids.length ≤ 3·10⁵; 2 ≤ k ≤ 10; −2³¹ ≤ ids[i] ≤ 2³¹ − 1.', '1 ≤ ids.length ≤ 3·10⁵; 2 ≤ k ≤ 10; −2³¹ ≤ ids[i] ≤ 2³¹ − 1.'], ['Target: O(32 · n) time, O(1) extra memory.', 'Mục tiêu: O(32 · n) thời gian, O(1) bộ nhớ thêm.']],
  goiY: [
    ['XOR of everything works when k = 2 (pairs cancel). Why does it break for k = 3?', 'XOR tất cả chạy khi k = 2 (cặp triệt tiêu nhau). Vì sao nó hỏng khi k = 3?'],
    ['Look at one bit position at a time. Each id that appears k times contributes 0 or k ones to that column. What does <code>ones % k</code> tell you?', 'Nhìn từng vị trí bit một. Mỗi mã xuất hiện k lần góp 0 hoặc k số 1 vào cột đó. <code>ones % k</code> cho bạn biết gì?'],
    ['Build the answer with <code>result |= 1 &lt;&lt; b</code> for every column whose count is not a multiple of k — over all 32 bits, including the sign bit 31.', 'Dựng đáp án bằng <code>result |= 1 &lt;&lt; b</code> cho mọi cột có số đếm không chia hết cho k — trên cả 32 bit, kể cả bit dấu 31.'],
  ],
  loi: [
    ['XOR-ing everything: only cancels pairs, so it is right for even k and wrong for k = 3, 5…', 'XOR tất cả: chỉ triệt tiêu theo cặp, nên đúng với k chẵn và sai với k = 3, 5…'],
    ['Looping bits 0…30 only: a negative lone id loses its sign bit.', 'Chỉ lặp bit 0…30: mã lẻ loi âm mất bit dấu.'],
    ['Using <code>x &gt;&gt;&gt; b</code> then building with <code>+= Math.pow(2, b)</code>: you return 2³¹ + x instead of the negative id.', 'Dùng <code>x &gt;&gt;&gt; b</code> rồi dựng bằng <code>+= Math.pow(2, b)</code>: trả về 2³¹ + x thay vì mã âm.'],
  ],
  gt: ['Column by column, the ids that appear k times add a multiple of k ones, so <code>ones % k</code> is exactly the lone id\'s bit (0 or 1). Collecting those bits with <code>|=</code> on a 32-bit integer rebuilds the id, sign included, because JavaScript bit operators work on 32-bit two\'s complement. Time O(32 · n), memory O(1). A Map of counts is O(n) memory; XOR is O(1) but only valid when k is even.', 'Theo từng cột, các mã xuất hiện k lần cộng vào một bội của k số 1, nên <code>ones % k</code> đúng bằng bit của mã lẻ loi (0 hoặc 1). Gom các bit đó bằng <code>|=</code> trên số nguyên 32 bit dựng lại mã, kể cả dấu, vì toán tử bit của JavaScript làm việc trên bù hai 32 bit. Thời gian O(32 · n), bộ nhớ O(1). Map đếm tốn O(n) bộ nhớ; XOR là O(1) nhưng chỉ đúng khi k chẵn.'],
  kn: ['bit manipulation', 'bit counting', "two's complement"],
  tns: [tn('bit column', 'cột bit', 'cùng một vị trí bit trên mọi số.'), tn("two's complement", 'bù hai'), tn('sign bit', 'bit dấu')],
  dau: `/**
 * ids: number[] (32-bit signed), k: number >= 2
 * every id appears exactly k times except one that appears once — return it
 */
function scannedOnce(ids, k) {
  // Write your solution here
  let x = 0;
  for (const id of ids) x ^= id;
  return x;
}
`,
  giai: '// Reference solution — count each bit column modulo k.\n' + nguon(scannedOnce),
  viDu: vd('scannedOnce', scannedOnce,
    [[[7, 3, 7, 7], 3], 'Bit 0: four 1s ⇒ 4 % 3 = 1; bit 1: four ⇒ 1; bit 2: three ⇒ 0 ⇒ 011 = 3.', 'Bit 0: bốn số 1 ⇒ 4 % 3 = 1; bit 1: bốn ⇒ 1; bit 2: ba ⇒ 0 ⇒ 011 = 3.'],
    [[[-4, 9, 9, 9, 9], 4], 'Negative lone id: bit 31 must be rebuilt too.', 'Mã lẻ loi âm: phải dựng lại cả bit 31.']),
  cases: [
    { args: [[7, 3, 7, 7], 3] },
    { args: [[-4, 9, 9, 9, 9], 4] },
    { args: [[5, 8, 5], 2], moTa: ['k = 2 (where XOR would also work)', 'k = 2 (chỗ XOR cũng đúng)'] },
    { args: [[42], 5], an: true, moTa: ['Only the lone id', 'Chỉ có mã lẻ loi'] },
    { args: [[0, 6, 6, 6], 3], an: true, moTa: ['The lone id is 0', 'Mã lẻ loi bằng 0'] },
    { args: [[-2147483648, 1, 1, 1], 3], an: true, moTa: ['Lone id −2³¹', 'Mã lẻ loi −2³¹'] },
    { args: [[2147483647, -1, -1, -1, -1, -1], 5], an: true },
    { args: [[-7, -7, -7, 12, 12, 12, -100], 3], an: true },
    { goi: '(function () { var a = []; for (var v = -50; v < 50; v++) if (v !== 13) for (var t = 0; t < 7; t++) a.push(v * 40503); a.push(13); return scannedOnce(a, 7); })()', hien: 'scannedOnce(<99 ids × 7 + one>, 7)', an: true, moTa: ['k = 7, 700 reads', 'k = 7, 700 lượt đọc'] },
  ],
  saiMau: [
    { ten: ['XOR everything (right only for even k)', 'XOR tất cả (chỉ đúng khi k chẵn)'], ma: 'function scannedOnce(ids, k) {\n  var x = 0;\n  for (var i = 0; i < ids.length; i++) x ^= ids[i];\n  return x;\n}\n' },
    { ten: ['Bits 0…30 only — loses the sign', 'Chỉ bit 0…30 — mất dấu'], ma: 'function scannedOnce(ids, k) {\n  var r = 0;\n  for (var b = 0; b < 31; b++) { var o = 0; for (var i = 0; i < ids.length; i++) o += (ids[i] >> b) & 1; if (o % k) r |= 1 << b; }\n  return r;\n}\n' },
  ],
});

/* ── 4. AND của cả một đoạn = tiền tố chung ── */
function rangeAnd(lo, hi) {
  // Any bit below the highest bit where lo and hi differ flips somewhere inside [lo, hi] ⇒ it ANDs to 0.
  // So the answer is the common binary prefix of lo and hi, followed by zeros.
  let shift = 0;
  while (lo !== hi) {
    lo >>>= 1;   // >>> keeps values up to 2^31 − 1 non-negative
    hi >>>= 1;
    shift++;
  }
  return lo * Math.pow(2, shift); // multiply instead of << so a 31-bit result never turns negative
}
const B4 = bai({
  ten: 'Door controller: which bits survive an AND over a whole badge range', kho: 'MEDIUM', phut: 20, ham: 'rangeAnd',
  kieu: { args: ['int', 'int'], ra: 'int' },
  en: `<p>A dormitory door controller grants a "block permission" to a range of badge numbers <code>lo … hi</code>. To compute the permission bits the whole range has in common, the firmware ANDs together <b>every</b> number from <code>lo</code> to <code>hi</code> (inclusive). Ranges can contain billions of numbers, and the controller recomputes this on every reconfiguration.</p>
<p>Write <code>rangeAnd(lo, hi)</code> returning <code>lo &amp; (lo + 1) &amp; … &amp; hi</code> without looping over the range. (Same idea as LeetCode "Bitwise AND of Numbers Range".)</p>`,
  vi: `<p>Bộ điều khiển cửa ký túc xá cấp một "quyền khối" cho một đoạn mã thẻ <code>lo … hi</code>. Để tính các bit quyền mà cả đoạn cùng có, firmware AND lại <b>mọi</b> số từ <code>lo</code> tới <code>hi</code> (tính cả hai đầu). Một đoạn có thể chứa hàng tỉ số, và bộ điều khiển tính lại mỗi lần cấu hình.</p>
<p>Viết <code>rangeAnd(lo, hi)</code> trả về <code>lo &amp; (lo + 1) &amp; … &amp; hi</code> mà không lặp qua cả đoạn. (Cùng ý với "Bitwise AND of Numbers Range" trên LeetCode.)</p>`,
  dauVao: ['lo, hi — integers, 0 ≤ lo ≤ hi ≤ 2³¹ − 1.', 'lo, hi — số nguyên, 0 ≤ lo ≤ hi ≤ 2³¹ − 1.'],
  dauRa: ['number — the AND of every integer in [lo, hi].', 'number — AND của mọi số nguyên trong [lo, hi].'],
  rangBuoc: [['0 ≤ lo ≤ hi ≤ 2147483647.', '0 ≤ lo ≤ hi ≤ 2147483647.'], ['Target: O(31) per call. A loop over the range is O(hi − lo) — up to 2·10⁹ steps.', 'Mục tiêu: O(31) mỗi lần gọi. Lặp qua cả đoạn là O(hi − lo) — tới 2·10⁹ bước.']],
  goiY: [
    ['Write 12, 13, 14, 15 in binary. Which bits stay 1 in all of them, and which flip at least once?', 'Viết 12, 13, 14, 15 ở dạng nhị phân. Bit nào luôn bằng 1, bit nào lật ít nhất một lần?'],
    ['Find the highest bit where <code>lo</code> and <code>hi</code> differ: counting from lo to hi must pass through a number with that bit 0 and every lower bit … also flipping. Everything from there down becomes 0.', 'Tìm bit cao nhất mà <code>lo</code> và <code>hi</code> khác nhau: đếm từ lo tới hi buộc phải đi qua một số có bit đó bằng 0, và mọi bit thấp hơn cũng lật. Từ đó trở xuống đều thành 0.'],
    ['So the answer is the common prefix: shift both right until they are equal, then shift back. Or: <code>while (hi &gt; lo) hi &amp;= hi - 1</code>.', 'Vậy đáp án là tiền tố chung: dịch cả hai sang phải tới khi bằng nhau, rồi dịch trả lại. Hoặc: <code>while (hi &gt; lo) hi &amp;= hi - 1</code>.'],
  ],
  loi: [
    ['Looping <code>for (x = lo; x &lt;= hi; x++) acc &amp;= x</code>: correct, but 10⁹ steps per call — the many-ranges check times out.', 'Lặp <code>for (x = lo; x &lt;= hi; x++) acc &amp;= x</code>: đúng, nhưng 10⁹ bước mỗi lần gọi — kiểm nhiều đoạn hết giờ.'],
    ['Returning <code>lo &amp; hi</code>: the numbers in between can clear more bits (<code>5 &amp; 7 = 5</code>, but 5 &amp; 6 &amp; 7 = 4).', 'Trả <code>lo &amp; hi</code>: các số ở giữa có thể xoá thêm bit (<code>5 &amp; 7 = 5</code>, nhưng 5 &amp; 6 &amp; 7 = 4).'],
    ['Shifting back with <code>lo &lt;&lt; shift</code> when the prefix reaches bit 30 is fine, but <code>1 &lt;&lt; 31</code> is negative in JS — keep results ≤ 2³¹ − 1 non-negative.', 'Dịch trả bằng <code>lo &lt;&lt; shift</code> khi tiền tố tới bit 30 thì vẫn ổn, nhưng <code>1 &lt;&lt; 31</code> là số âm trong JS — giữ kết quả ≤ 2³¹ − 1 không âm.'],
  ],
  gt: ['If lo and hi first differ at bit p (hi has 1, lo has 0), the range contains the number "prefix, then 1, then all zeros", whose low p bits are all 0, and the number just before it, whose bit p is 0 — so bits p … 0 AND to 0. Bits above p are identical in lo and hi and therefore in every number between them. Shifting until equal finds the prefix in at most 31 steps: O(1) time, O(1) memory, no matter how large the range is.', 'Nếu lo và hi khác nhau lần đầu ở bit p (hi có 1, lo có 0), đoạn chứa số "tiền tố, rồi 1, rồi toàn 0" có p bit thấp bằng 0, và số ngay trước nó có bit p bằng 0 — nên các bit p … 0 AND ra 0. Các bit trên p giống nhau ở lo và hi nên giống nhau ở mọi số nằm giữa. Dịch tới khi bằng nhau tìm ra tiền tố trong tối đa 31 bước: O(1) thời gian, O(1) bộ nhớ, đoạn lớn cỡ nào cũng vậy.'],
  kn: ['bit manipulation', 'common prefix'],
  tns: [tn('common prefix', 'tiền tố chung'), tn('unsigned shift (>>>)', 'dịch phải không dấu'), tn('bitwise AND', 'phép AND theo bit')],
  dau: `/**
 * lo, hi: number, 0 <= lo <= hi <= 2^31 - 1
 * returns lo & (lo+1) & ... & hi
 */
function rangeAnd(lo, hi) {
  // Write your solution here
  return lo & hi;
}
`,
  giai: '// Reference solution — the answer is the common binary prefix of lo and hi.\n' + nguon(rangeAnd),
  viDu: vd('rangeAnd', rangeAnd,
    [[12, 15], '1100 & 1101 & 1110 & 1111 = 1100 = 12.', '1100 & 1101 & 1110 & 1111 = 1100 = 12.'],
    [[5, 7], '101 & 110 & 111 = 100 = 4 — not 5 & 7 = 5.', '101 & 110 & 111 = 100 = 4 — không phải 5 & 7 = 5.']),
  cases: [
    { args: [12, 15] },
    { args: [5, 7] },
    { args: [8, 8], moTa: ['One badge', 'Một thẻ'] },
    { args: [0, 0], an: true },
    { args: [7, 8], an: true, moTa: ['Crosses a power of two ⇒ 0', 'Băng qua một luỹ thừa 2 ⇒ 0'] },
    { args: [2147483646, 2147483647], an: true, moTa: ['Top of the range', 'Đỉnh miền giá trị'] },
    { args: [1073741824, 1073745000], an: true },
    { args: [600000000, 600000123], an: true },
    { args: [26, 30], an: true },
  ],
  perf: [{
    moTa: ['Performance: 60 ranges of ~10⁹ badges each (looping over a range times out)', 'Hiệu năng: 60 đoạn, mỗi đoạn ~10⁹ thẻ (lặp qua đoạn thì hết giờ)'],
    than: 'var h = 0; for (var i = 0; i < 60; i++) { var lo = 1073741824 + R(5000), hi = 2147483647 - R(5000); h = (h * 31 + rangeAnd(lo, hi)) % 1000000007; } for (var j = 0; j < 1000; j++) { var a = R(1000000000), b = a + R(64); h = (h * 31 + rangeAnd(a, b)) % 1000000007; } return h;',
  }],
  saiMau: [
    { ten: ['Loop over the whole range', 'Lặp qua cả đoạn'], chiHieuNang: true, ma: 'function rangeAnd(lo, hi) {\n  var acc = lo;\n  for (var x = lo + 1; x <= hi; x++) acc &= x;\n  return acc;\n}\n' },
    { ten: ['Returns lo & hi', 'Trả về lo & hi'], ma: 'function rangeAnd(lo, hi) {\n  return lo & hi;\n}\n' },
  ],
});

/* ── 5. Trie theo bit: XOR lớn nhất của hai số ── */
function maxPairXor(ids) {
  const n = ids.length;
  if (n < 2) return 0;
  // binary trie over bits 30…0 stored in flat arrays: child[2*node + bit] = child node index (0 = none)
  const child = new Int32Array(2 * (n * 31 + 1));
  let nodes = 1; // node 0 is the root
  let best = 0;
  for (let k = 0; k < n; k++) {
    const x = ids[k];
    if (k > 0) {           // query BEFORE inserting x: greedily walk to the opposite bit whenever it exists
      let node = 0, cur = 0;
      for (let b = 30; b >= 0; b--) {
        const bit = (x >> b) & 1, want = bit ^ 1;
        if (child[2 * node + want]) { cur |= 1 << b; node = child[2 * node + want]; }
        else node = child[2 * node + bit];
      }
      if (cur > best) best = cur;
    }
    let node = 0;          // insert x
    for (let b = 30; b >= 0; b--) {
      const bit = (x >> b) & 1;
      if (!child[2 * node + bit]) child[2 * node + bit] = nodes++;
      node = child[2 * node + bit];
    }
  }
  return best;
}
const B5 = bai({
  ten: 'Network lab: the two machine IDs that differ the most (maximum XOR)', kho: 'HARD', phut: 35, ham: 'maxPairXor',
  kieu: { args: ['int[]'], ra: 'int' },
  en: `<p>For a load-balancing experiment the network lab wants to pick the two machines whose 31-bit hardware IDs are "as far apart as possible" in the bitwise sense: the pair <code>i &lt; j</code> with the largest <code>ids[i] ^ ids[j]</code>.</p>
<p>Write <code>maxPairXor(ids)</code> returning that maximum XOR value (0 if there are fewer than two machines). There are up to 1.5·10⁵ machines, so checking every pair is far too slow. (Same idea as LeetCode "Maximum XOR of Two Numbers in an Array".)</p>`,
  vi: `<p>Cho một thí nghiệm cân bằng tải, phòng lab mạng muốn chọn hai máy có mã phần cứng 31 bit "xa nhau nhất" theo nghĩa bit: cặp <code>i &lt; j</code> có <code>ids[i] ^ ids[j]</code> lớn nhất.</p>
<p>Viết <code>maxPairXor(ids)</code> trả về giá trị XOR lớn nhất đó (0 nếu có ít hơn hai máy). Có tới 1,5·10⁵ máy, nên thử mọi cặp là quá chậm. (Cùng ý với "Maximum XOR of Two Numbers in an Array" trên LeetCode.)</p>`,
  dauVao: ['ids — array of integers, 0 ≤ ids[i] ≤ 2³¹ − 1 (values may repeat).', 'ids — mảng số nguyên, 0 ≤ ids[i] ≤ 2³¹ − 1 (giá trị có thể trùng).'],
  dauRa: ['number — max of ids[i] ^ ids[j] over i &lt; j, or 0.', 'number — max của ids[i] ^ ids[j] với i &lt; j, hoặc 0.'],
  rangBuoc: [['0 ≤ n ≤ 1.5·10⁵.', '0 ≤ n ≤ 1,5·10⁵.'], ['Target: O(31 · n) time. All pairs is O(n²) ≈ 10¹⁰.', 'Mục tiêu: O(31 · n) thời gian. Mọi cặp là O(n²) ≈ 10¹⁰.']],
  goiY: [
    ['A XOR is large when its HIGH bits are 1. Decide the answer bit by bit from bit 30 down — greedy is safe because one high bit outweighs all lower bits together.', 'XOR lớn khi các bit CAO bằng 1. Quyết định đáp án từng bit từ bit 30 xuống — tham lam an toàn vì một bit cao nặng hơn mọi bit thấp cộng lại.'],
    ['Put every id into a binary trie (one level per bit, two children: 0 and 1). For a given x, walk down choosing the child with the OPPOSITE bit whenever it exists.', 'Đưa mọi mã vào một trie nhị phân (mỗi tầng một bit, hai con: 0 và 1). Với một x, đi xuống chọn con có bit NGƯỢC LẠI mỗi khi nó tồn tại.'],
    ['Query each id against the trie of the ids inserted before it, then insert it. Flat <code>Int32Array</code>s are much faster than objects for 4·10⁶ nodes.', 'Truy vấn mỗi mã với trie của các mã đã chèn trước nó, rồi mới chèn nó. <code>Int32Array</code> phẳng nhanh hơn object nhiều khi có 4·10⁶ nút.'],
  ],
  loi: [
    ['Trying all pairs: ~10¹⁰ XORs for 1.5·10⁵ ids ⇒ times out.', 'Thử mọi cặp: ~10¹⁰ phép XOR với 1,5·10⁵ mã ⇒ hết giờ.'],
    ['Pairing the largest id with the smallest: <code>[8, 7, 1]</code> gives 8 ^ 1 = 9, but 8 ^ 7 = 15.', 'Ghép mã lớn nhất với mã nhỏ nhất: <code>[8, 7, 1]</code> cho 8 ^ 1 = 9, nhưng 8 ^ 7 = 15.'],
    ['Walking the trie from bit 0 upwards: the greedy choice only works from the most significant bit down.', 'Đi trie từ bit 0 lên: lựa chọn tham lam chỉ đúng khi đi từ bit cao nhất xuống.'],
    ['Inserting x before querying it: x ^ x = 0 is harmless, but with one element you must return 0, not crash on an empty trie.', 'Chèn x trước khi truy vấn chính nó: x ^ x = 0 thì vô hại, nhưng với một phần tử phải trả 0, đừng lỗi trên trie rỗng.'],
  ],
  gt: ['Bit 30 is worth more than bits 29…0 combined, so the best partner for x is found greedily: at each level take the opposite bit if some earlier id has it. The trie answers exactly "does an id with this prefix exist?". Each insertion and query walks 31 levels ⇒ O(31 · n) time and at most 31 · n nodes of memory. A hash-set alternative builds the answer prefix by prefix (also O(31 · n)).', 'Bit 30 đáng giá hơn bit 29…0 cộng lại, nên bạn tốt nhất của x được tìm tham lam: ở mỗi tầng lấy bit ngược nếu có mã trước đó mang nó. Trie trả lời đúng câu "có mã nào với tiền tố này không?". Mỗi lần chèn và truy vấn đi 31 tầng ⇒ O(31 · n) thời gian và tối đa 31 · n nút bộ nhớ. Cách thay thế bằng hash set dựng đáp án từng tiền tố (cũng O(31 · n)).'],
  kn: ['bit manipulation', 'binary trie', 'greedy'],
  tns: [tn('binary trie', 'trie nhị phân', 'cây mỗi tầng là một bit.'), tn('most significant bit', 'bit cao nhất'), tn('greedy', 'tham lam')],
  dau: `/**
 * ids: number[] — 31-bit non-negative integers
 * returns the maximum ids[i] ^ ids[j] over i < j (0 if fewer than two ids)
 */
function maxPairXor(ids) {
  // Write your solution here
  if (ids.length < 2) return 0;
  return Math.max(...ids) ^ Math.min(...ids);
}
`,
  giai: '// Reference solution — binary trie, greedy from the highest bit.\n' + nguon(maxPairXor),
  viDu: vd('maxPairXor', maxPairXor,
    [[[3, 10, 5, 25, 2, 8]], '5 ^ 25 = 00101 ^ 11001 = 11100 = 28.', '5 ^ 25 = 00101 ^ 11001 = 11100 = 28.'],
    [[[8, 7, 1]], '8 ^ 7 = 15 beats largest ^ smallest = 9.', '8 ^ 7 = 15 hơn lớn nhất ^ nhỏ nhất = 9.']),
  cases: [
    { args: [[3, 10, 5, 25, 2, 8]] },
    { args: [[8, 7, 1]] },
    { args: [[42]], moTa: ['One machine', 'Một máy'] },
    { args: [[]], an: true },
    { args: [[6, 6, 6]], an: true, moTa: ['All equal ⇒ 0', 'Bằng nhau hết ⇒ 0'] },
    { args: [[0, 2147483647]], an: true },
    { args: [[1073741824, 1073741823, 5]], an: true },
    { args: [[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]], an: true },
    { args: [[1, 2, 4, 8, 16, 32, 64]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 150 000 machine IDs (all pairs ≈ 10¹⁰ XORs times out)', 'Hiệu năng: 150 000 mã máy (mọi cặp ≈ 10¹⁰ phép XOR thì hết giờ)'],
    than: 'var n = 150000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(2147483647); return maxPairXor(a);',
  }],
  saiMau: [
    { ten: ['All pairs, O(n²)', 'Mọi cặp, O(n²)'], chiHieuNang: true, ma: 'function maxPairXor(ids) {\n  var best = 0;\n  for (var i = 0; i < ids.length; i++) for (var j = i + 1; j < ids.length; j++) { var v = ids[i] ^ ids[j]; if (v > best) best = v; }\n  return best;\n}\n' },
    { ten: ['Largest XOR smallest', 'Lớn nhất XOR nhỏ nhất'], ma: 'function maxPairXor(ids) {\n  if (ids.length < 2) return 0;\n  var mx = ids[0], mn = ids[0];\n  for (var i = 1; i < ids.length; i++) { if (ids[i] > mx) mx = ids[i]; if (ids[i] < mn) mn = ids[i]; }\n  return mx ^ mn;\n}\n' },
  ],
});

/* ── 6. DP trên bitmask: đội nhỏ nhất đủ kỹ năng ── */
function smallestTeam(m, students) {
  const FULL = (1 << m) - 1;
  const INF = Infinity;
  const dp = new Array(1 << m).fill(INF); // dp[mask] = fewest students whose combined skills are exactly mask
  dp[0] = 0;
  for (const s of students) {
    const sk = s & FULL;
    if (sk === 0) continue;               // a student with no needed skill never helps
    // going downwards is not needed: using a student twice never lowers a minimum, so a forward pass is safe
    for (let mask = 0; mask <= FULL; mask++) {
      if (dp[mask] === INF) continue;
      const nm = mask | sk;
      if (dp[mask] + 1 < dp[nm]) dp[nm] = dp[mask] + 1;
    }
  }
  return dp[FULL] === INF ? -1 : dp[FULL];
}
const B6 = bai({
  ten: 'SWP391 team: the fewest students who cover every required skill', kho: 'HARD', phut: 40, ham: 'smallestTeam',
  kieu: { args: ['int', 'int[]'], ra: 'int' },
  en: `<p>The SWP391 project needs <code>m</code> skills (React, Spring, SQL, testing, UI design…), numbered <code>0 … m − 1</code>. Each candidate student is described by a bitmask <code>students[i]</code>: bit <code>j</code> is 1 when the student has skill <code>j</code> (bits ≥ m can be ignored).</p>
<p>Write <code>smallestTeam(m, students)</code> returning the <b>minimum number of students</b> whose skills together cover all <code>m</code> skills, or <code>-1</code> if even everybody together cannot. With <code>m = 0</code> the answer is 0. (Same idea as LeetCode "Smallest Sufficient Team", returning only the size.)</p>`,
  vi: `<p>Đồ án SWP391 cần <code>m</code> kỹ năng (React, Spring, SQL, kiểm thử, thiết kế UI…), đánh số <code>0 … m − 1</code>. Mỗi sinh viên ứng tuyển được mô tả bằng một bitmask <code>students[i]</code>: bit <code>j</code> bằng 1 khi sinh viên có kỹ năng <code>j</code> (bit ≥ m bỏ qua).</p>
<p>Viết <code>smallestTeam(m, students)</code> trả về <b>số sinh viên ít nhất</b> mà kỹ năng gộp lại phủ đủ <code>m</code> kỹ năng, hoặc <code>-1</code> nếu cả lớp cộng lại cũng không đủ. Với <code>m = 0</code> đáp án là 0. (Cùng ý với "Smallest Sufficient Team" trên LeetCode, chỉ trả về số người.)</p>`,
  dauVao: ['m — integer 0…16; students — array of non-negative integers (skill bitmasks).', 'm — số nguyên 0…16; students — mảng số nguyên không âm (bitmask kỹ năng).'],
  dauRa: ['number — smallest team size, or −1.', 'number — số người ít nhất của đội, hoặc −1.'],
  rangBuoc: [['0 ≤ m ≤ 16; 0 ≤ students.length ≤ 60.', '0 ≤ m ≤ 16; 0 ≤ students.length ≤ 60.'], ['Target: O(2ᵐ · n) ≈ 4·10⁶. Trying subsets of students is O(2ⁿ) — hopeless for n = 60.', 'Mục tiêu: O(2ᵐ · n) ≈ 4·10⁶. Thử các tập con sinh viên là O(2ⁿ) — vô vọng khi n = 60.']],
  goiY: [
    ['There are only 2¹⁶ = 65 536 possible "sets of skills covered so far", but 2⁶⁰ sets of students. Which one should be the DP state?', 'Chỉ có 2¹⁶ = 65 536 "tập kỹ năng đã phủ" khả dĩ, nhưng có 2⁶⁰ tập sinh viên. Cái nào nên làm trạng thái DP?'],
    ['<code>dp[mask]</code> = fewest students whose combined skills are <code>mask</code>. Adding student s moves you from <code>mask</code> to <code>mask | s</code> at cost +1.', '<code>dp[mask]</code> = số sinh viên ít nhất mà kỹ năng gộp lại là <code>mask</code>. Thêm sinh viên s đưa bạn từ <code>mask</code> tới <code>mask | s</code> với giá +1.'],
    ['Start from <code>dp[0] = 0</code>, everything else ∞; for each student relax every mask; answer <code>dp[(1 &lt;&lt; m) - 1]</code>.', 'Bắt đầu với <code>dp[0] = 0</code>, còn lại ∞; với mỗi sinh viên, cập nhật mọi mask; đáp án là <code>dp[(1 &lt;&lt; m) - 1]</code>.'],
  ],
  loi: [
    ['Greedy "take whoever adds the most new skills": skills {0,1,2,3}, {0,1,4}, {2,3,5} — greedy takes the first and still needs two more (3), the optimum is 2.', 'Tham lam "lấy người thêm nhiều kỹ năng mới nhất": kỹ năng {0,1,2,3}, {0,1,4}, {2,3,5} — tham lam lấy người đầu rồi vẫn cần thêm hai (3), tối ưu là 2.'],
    ['Enumerating subsets of STUDENTS: fine for 10 students, but 2⁶⁰ for 60 — and <code>1 &lt;&lt; 60</code> silently wraps in JS.', 'Liệt kê tập con SINH VIÊN: ổn với 10 người, nhưng 2⁶⁰ với 60 người — và <code>1 &lt;&lt; 60</code> âm thầm quay vòng trong JS.'],
    ['Forgetting the impossible case: if nobody has skill j, return −1 instead of ∞ or a huge number.', 'Quên trường hợp không thể: nếu không ai có kỹ năng j, trả −1 chứ đừng trả ∞ hay một số rất lớn.'],
    ['Not masking away bits ≥ m: an extra skill bit makes <code>mask | s</code> overflow the table.', 'Không cắt bỏ các bit ≥ m: một bit kỹ năng thừa làm <code>mask | s</code> vượt khỏi bảng.'],
  ],
  gt: ['The state is the set of skills covered, a number below 2ᵐ. Processing students one by one and relaxing <code>dp[mask | s] = min(dp[mask | s], dp[mask] + 1)</code> for every mask is a shortest-path / knapsack over masks: after all students, <code>dp[FULL]</code> is the smallest team. Using the same student twice can never help a minimum, so a single forward pass per student is safe. Time O(n · 2ᵐ) ≈ 60 · 65 536 ≈ 4·10⁶, memory O(2ᵐ). The exponential part is in m (16), not n (60) — that is the whole trick.', 'Trạng thái là tập kỹ năng đã phủ, một số nhỏ hơn 2ᵐ. Xử lý từng sinh viên và cập nhật <code>dp[mask | s] = min(dp[mask | s], dp[mask] + 1)</code> cho mọi mask là bài đường đi ngắn nhất / cái túi trên mask: sau mọi sinh viên, <code>dp[FULL]</code> là đội nhỏ nhất. Dùng cùng một sinh viên hai lần không bao giờ làm giảm giá trị nhỏ nhất, nên một lượt tiến cho mỗi sinh viên là an toàn. Thời gian O(n · 2ᵐ) ≈ 60 · 65 536 ≈ 4·10⁶, bộ nhớ O(2ᵐ). Phần mũ nằm ở m (16), không ở n (60) — đó là toàn bộ mẹo.'],
  kn: ['bitmask DP', 'set cover'],
  tns: [tn('bitmask DP', 'quy hoạch động trên bitmask'), tn('state', 'trạng thái'), tn('set cover', 'bài toán phủ tập', 'NP-khó nói chung, giải được vì m nhỏ.')],
  dau: `/**
 * m: number of required skills (<= 16), students: number[] — skill bitmasks
 * returns the minimum team size covering all m skills, or -1
 */
function smallestTeam(m, students) {
  // Write your solution here
  return students.length ? 1 : -1;
}
`,
  giai: '// Reference solution — DP over skill masks (2^m states), one relaxation pass per student.\n' + nguon(smallestTeam),
  viDu: vd('smallestTeam', smallestTeam,
    [[6, [15, 19, 44]], '15 = {0,1,2,3}, 19 = {0,1,4}, 44 = {2,3,5}: 19 | 44 = 63 covers all six ⇒ 2.', '15 = {0,1,2,3}, 19 = {0,1,4}, 44 = {2,3,5}: 19 | 44 = 63 phủ đủ sáu ⇒ 2.'],
    [[3, [1, 2]], 'Nobody knows skill 2 ⇒ −1.', 'Không ai biết kỹ năng 2 ⇒ −1.']),
  cases: [
    { args: [6, [15, 19, 44]] },
    { args: [3, [1, 2]] },
    { args: [3, [7, 1, 2, 4]], moTa: ['One student knows everything', 'Một người biết hết'] },
    { args: [0, []], an: true, moTa: ['No skill needed', 'Không cần kỹ năng nào'] },
    { args: [2, []], an: true },
    { args: [4, [1, 2, 4, 8, 3, 12]], an: true },
    { args: [4, [16, 32, 15]], an: true, moTa: ['Bits above m are ignored', 'Bit vượt m bị bỏ qua'] },
    { args: [5, [1, 2, 4, 8, 16, 0, 0]], an: true },
    { args: [8, [3, 12, 48, 192, 129, 6, 24, 96, 255 - 1]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 16 skills, 60 students with 1–2 skills each (enumerating student subsets times out)', 'Hiệu năng: 16 kỹ năng, 60 sinh viên mỗi người 1–2 kỹ năng (liệt kê tập con sinh viên thì hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 60; i++) { var s = 1 << R(16); if (R(2)) s |= 1 << R(16); a.push(s); } for (var b = 0; b < 16; b++) a[b] |= 1 << b; return smallestTeam(16, a);',
  }],
  saiMau: [
    { ten: ['Greedy: most new skills first', 'Tham lam: ai thêm nhiều kỹ năng mới nhất'], ma: 'function smallestTeam(m, students) {\n  var full = (1 << m) - 1, have = 0, c = 0;\n  while (have !== full) {\n    var best = -1, gain = 0;\n    for (var i = 0; i < students.length; i++) { var g = students[i] & full & ~have, k = 0; while (g) { g &= g - 1; k++; } if (k > gain) { gain = k; best = i; } }\n    if (best < 0) return -1;\n    have |= students[best] & full; c++;\n  }\n  return c;\n}\n' },
    { ten: ['Enumerate subsets of students, O(2ⁿ · n)', 'Liệt kê tập con sinh viên, O(2ⁿ · n)'], chiHieuNang: true, ma: 'function smallestTeam(m, students) {\n  var full = (1 << m) - 1, n = students.length, best = Infinity;\n  for (var s = 0; s < Math.pow(2, n); s++) {\n    var have = 0, c = 0, x = s;\n    for (var i = 0; i < n && x > 0; i++) { if (x % 2 === 1) { have |= students[i]; c++; } x = Math.floor(x / 2); }\n    if ((have & full) === full && c < best) best = c;\n  }\n  return best === Infinity ? -1 : best;\n}\n' },
  ],
});

export default mod('dsa-1-5-bit', '1.5 Bit manipulation: XOR, bit columns, bitmask subsets and bitmask DP', [B1, B2, B3, B4, B5, B6]);
