/** Coding Interview Prep · 4.3 — Tìm nhị phân trên KHÔNG GIAN ĐÁP ÁN: tối đa hoá phần chia (T cuối), tối thiểu hoá đoạn dài nhất sau khi cắt, khoảng cách cặp nhỏ thứ k (đếm bằng hai con trỏ). Đề tự soạn (không trùng đề LeetCode của bài). */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. "Tối đa hoá": khẩu phần lớn nhất chia đều cho mọi sinh viên ── */
function maxPortion(bags, students) {
  function enough(x) { // can every student get a portion of exactly x grams?
    var count = 0;
    for (var i = 0; i < bags.length; i++) { count += Math.floor(bags[i] / x); if (count >= students) return true; }
    return false;
  }
  // enough(x) is true … true false … false as x grows ⇒ find the FIRST false in [1, max+1), the answer is one less
  var lo = 1, hi = 1;
  for (var j = 0; j < bags.length; j++) if (bags[j] + 1 > hi) hi = bags[j] + 1; // x = max+1 is always "not enough"
  while (lo < hi) {
    var mid = lo + ((hi - lo) >> 1);
    if (!enough(mid)) hi = mid; else lo = mid + 1;
  }
  return lo - 1; // 0 when even 1-gram portions are not enough
}
const D1 = bai({
  ten: 'Volunteer kitchen: the biggest equal portion for everyone', kho: 'EASY', phut: 20, ham: 'maxPortion', kieu: '(int[] bags, long students) -> int',
  en: `<p>The student union's charity kitchen received bags of rice of different weights, <code>bags[i]</code> grams. Every one of the <code>students</code> volunteers' families must receive <b>one portion of the same weight</b> <code>x</code> (a whole number of grams). A portion has to come from a single bag — you cannot combine two half-empty bags — and leftovers smaller than <code>x</code> stay in the kitchen.</p>
<p>Write <code>maxPortion(bags, students)</code> returning the largest possible <code>x</code>, or <code>0</code> if even 1-gram portions are not enough.</p>`,
  vi: `<p>Bếp từ thiện của hội sinh viên nhận các bao gạo nặng khác nhau, <code>bags[i]</code> gam. Mỗi gia đình trong số <code>students</code> gia đình được nhận <b>một phần cùng khối lượng</b> <code>x</code> (số gam nguyên). Một phần phải lấy từ một bao duy nhất — không được gộp hai bao vơi — và phần dư nhỏ hơn <code>x</code> ở lại bếp.</p>
<p>Viết <code>maxPortion(bags, students)</code> trả về <code>x</code> lớn nhất có thể, hoặc <code>0</code> nếu ngay cả phần 1 gam cũng không đủ.</p>`,
  dauVao: ['bags — positive integers; students — positive integer.', 'bags — số nguyên dương; students — số nguyên dương.'],
  dauRa: ['The largest x, or 0.', 'x lớn nhất, hoặc 0.'],
  rangBuoc: [['1 ≤ bags.length ≤ 100 000; 1 ≤ bags[i] ≤ 10⁷; 1 ≤ students ≤ 10¹².', '1 ≤ bags.length ≤ 100 000; 1 ≤ bags[i] ≤ 10⁷; 1 ≤ students ≤ 10¹².'], ['Target: O(n log(max bag)).', 'Mục tiêu: O(n log(bao lớn nhất)).']],
  goiY: [
    ['Do not search the bags — search the ANSWER. For a fixed x, checking "is x enough?" is easy: <code>Σ floor(bags[i] / x) ≥ students</code>.', 'Đừng tìm trên các bao — tìm trên ĐÁP ÁN. Với một x cố định, kiểm "x có đủ không?" rất dễ: <code>Σ floor(bags[i] / x) ≥ students</code>.'],
    ['Bigger portions mean fewer of them, so "enough" is true…true false…false. Find the first x that is NOT enough on <code>[1, max + 1)</code> and answer one less — the "last true" without a second template.', 'Phần càng lớn thì càng ít phần, nên "đủ" là true…true false…false. Tìm x đầu tiên KHÔNG đủ trên <code>[1, max + 1)</code> rồi trả bớt một — "true cuối" mà không cần khuôn thứ hai.'],
  ],
  loi: [
    ['Searching on <code>[1, max]</code> and returning <code>lo</code>: when even 1 gram is not enough you answer 1 instead of 0.', 'Tìm trên <code>[1, max]</code> rồi trả <code>lo</code>: khi ngay cả 1 gam cũng không đủ thì trả 1 thay vì 0.'],
    ['Using <code>sum(bags) / students</code>: portions cannot be combined across bags (<code>[9, 1]</code>, 2 families ⇒ 4, not 5).', 'Dùng <code>sum(bags) / students</code>: không được gộp phần giữa các bao (<code>[9, 1]</code>, 2 gia đình ⇒ 4, không phải 5).'],
    ['Trying x = 1, 2, 3, … until it fails: O(answer · n) — with 50 families and 10⁷-gram bags that is 10¹² steps.', 'Thử x = 1, 2, 3, … tới khi hỏng: O(đáp án · n) — với 50 gia đình và bao 10⁷ gam là 10¹² bước.'],
  ],
  gt: ['Feasibility is monotone in x: if portions of x grams are enough, any smaller portion is too (every bag yields at least as many). So we binary-search x itself, from 1 to max+1 (max+1 is never feasible because no bag can give such a portion). Each check is O(n) with an early exit, and there are O(log max) ≈ 24 checks ⇒ O(n log max). The answer is (first infeasible) − 1, which is naturally 0 when even x = 1 fails.', 'Tính khả thi đơn điệu theo x: nếu phần x gam đủ thì mọi phần nhỏ hơn cũng đủ (mỗi bao cho ít nhất bằng số phần đó). Vì vậy ta tìm nhị phân trên chính x, từ 1 tới max+1 (max+1 không bao giờ khả thi vì không bao nào cho được phần như thế). Mỗi lần kiểm O(n) có thoát sớm, và có O(log max) ≈ 24 lần kiểm ⇒ O(n log max). Đáp án là (x không khả thi đầu tiên) − 1, tự nhiên bằng 0 khi ngay cả x = 1 cũng hỏng.'],
  kn: ['binary search on the answer', 'maximise with a feasibility check'],
  tns: [tn('search on the answer', 'tìm nhị phân trên không gian đáp án'), tn('feasibility check', 'hàm kiểm khả thi', 'trả lời "x có làm được không?".'), tn('monotone predicate', 'mệnh đề đơn điệu')],
  dau: `/**
 * bags: number[] (grams), students: number
 * returns the largest whole x such that every student can get one x-gram portion from a single bag (0 if impossible)
 */
function maxPortion(bags, students) {
  // Write your solution here
  var total = 0;
  for (var b of bags) total += b;
  return Math.floor(total / students);
}
`,
  giai: '// Reference solution — binary search on x; answer = first x that is NOT enough, minus one.\n' + nguon(maxPortion),
  cases: [
    { args: [[5000, 8000, 3000], 5], moTa: ['2 666 g: 1 + 3 + 1 = 5 portions', '2 666 g: 1 + 3 + 1 = 5 phần'] },
    { args: [[9, 1], 2], moTa: ['Bags cannot be combined ⇒ 4', 'Không gộp được bao ⇒ 4'] },
    { args: [[2, 3], 6], moTa: ['Not even 1 gram each ⇒ 0', 'Không đủ cả 1 gam mỗi phần ⇒ 0'] },
    { args: [[10000000], 1], an: true },
    { args: [[7, 7, 7], 3], an: true },
    { args: [[1, 1, 1], 3], an: true },
    { args: [[100, 1, 1, 1], 4], an: true },
    { args: [[10000000, 10000000], 1000000000000], an: true, moTa: ['Huge number of students', 'Số gia đình rất lớn'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 bags up to 10⁷ g, 50 families (trying x = 1, 2, 3 … takes ~10¹² steps)', 'Hiệu năng: 100 000 bao tới 10⁷ g, 50 gia đình (thử x = 1, 2, 3 … tốn ~10¹² bước)'],
    than: 'var a = new Array(100000); for (var i = 0; i < a.length; i++) a[i] = 1 + R(10000000); return [maxPortion(a, 50), maxPortion(a, 123456789)];',
  }],
  saiMau: [
    { ten: ['Tries x = 1, 2, 3 … until it fails', 'Thử x = 1, 2, 3 … tới khi hỏng'], ma: 'function maxPortion(bags, students) {\n  var x = 1;\n  for (;;) { var c = 0; for (var b of bags) c += Math.floor(b / x); if (c < students) return x - 1; x++; }\n}\n' },
    { ten: ['Search on [1, max], returns lo (never 0)', 'Tìm trên [1, max], trả lo (không bao giờ ra 0)'], ma: 'function maxPortion(bags, students) {\n  var lo = 1, hi = 1; for (var b0 of bags) if (b0 > hi) hi = b0;\n  while (lo < hi) { var m = lo + Math.ceil((hi - lo) / 2), c = 0; for (var b of bags) c += Math.floor(b / m); if (c >= students) lo = m; else hi = m - 1; }\n  return lo;\n}\n' },
  ],
});

/* ── 2. "Tối thiểu hoá cái lớn nhất": cắt video bài giảng thành đoạn ── */
function shortestLongestSegment(lengths, maxCuts) {
  function cutsNeeded(x) { // cuts so that no segment is longer than x
    var cuts = 0;
    for (var i = 0; i < lengths.length; i++) cuts += Math.ceil(lengths[i] / x) - 1; // a video of L needs ceil(L/x) pieces
    return cuts;
  }
  var lo = 1, hi = 1;
  for (var j = 0; j < lengths.length; j++) if (lengths[j] > hi) hi = lengths[j]; // x = max needs 0 cuts ⇒ always feasible
  while (lo < hi) {                       // first x with cutsNeeded(x) <= maxCuts (false … false true … true)
    var mid = lo + ((hi - lo) >> 1);
    if (cutsNeeded(mid) <= maxCuts) hi = mid; else lo = mid + 1;
  }
  return lo;
}
const D2 = bai({
  ten: 'Lecture videos: cut so the longest segment is as short as possible', kho: 'MEDIUM', phut: 25, ham: 'shortestLongestSegment', kieu: '(int[] lengths, int maxCuts) -> int',
  en: `<p>The course team uploads recorded lectures to a platform that works best with short segments. <code>lengths[i]</code> is the length of video <code>i</code> in seconds. The editor can make at most <code>maxCuts</code> cuts <b>in total</b>; each cut splits one segment into two at any whole second. Videos are never joined.</p>
<p>Write <code>shortestLongestSegment(lengths, maxCuts)</code> returning the smallest possible length of the <b>longest</b> segment after cutting.</p>`,
  vi: `<p>Nhóm làm khoá học tải bài giảng quay sẵn lên một nền tảng chạy tốt nhất với đoạn ngắn. <code>lengths[i]</code> là độ dài video <code>i</code> tính bằng giây. Người dựng được cắt tối đa <code>maxCuts</code> nhát <b>tổng cộng</b>; mỗi nhát chia một đoạn thành hai ở một giây nguyên bất kỳ. Không bao giờ ghép các video với nhau.</p>
<p>Viết <code>shortestLongestSegment(lengths, maxCuts)</code> trả về độ dài nhỏ nhất có thể của đoạn <b>dài nhất</b> sau khi cắt.</p>`,
  dauVao: ['lengths — positive integers; maxCuts — integer ≥ 0.', 'lengths — số nguyên dương; maxCuts — số nguyên ≥ 0.'],
  dauRa: ['The minimal possible longest-segment length.', 'Độ dài nhỏ nhất có thể của đoạn dài nhất.'],
  rangBuoc: [['1 ≤ lengths.length ≤ 100 000; 1 ≤ lengths[i] ≤ 10⁹; 0 ≤ maxCuts ≤ 10⁹.', '1 ≤ lengths.length ≤ 100 000; 1 ≤ lengths[i] ≤ 10⁹; 0 ≤ maxCuts ≤ 10⁹.'], ['Target: O(n log(max length)).', 'Mục tiêu: O(n log(độ dài lớn nhất)).']],
  goiY: [
    ['Fix a target x for the longest segment. How many cuts does a video of length L need so that every piece is ≤ x? <code>ceil(L / x) − 1</code> — and the videos are independent.', 'Cố định một mục tiêu x cho đoạn dài nhất. Video dài L cần bao nhiêu nhát để mọi mảnh ≤ x? <code>ceil(L / x) − 1</code> — và các video độc lập với nhau.'],
    ['Larger x needs fewer cuts, so "cutsNeeded(x) ≤ maxCuts" is false…false true…true on <code>[1, max]</code>. Binary-search the first true.', 'x càng lớn càng cần ít nhát, nên "cutsNeeded(x) ≤ maxCuts" là false…false true…true trên <code>[1, max]</code>. Tìm nhị phân true đầu tiên.'],
  ],
  loi: [
    ['Greedy "always cut the longest segment in half": <code>[9]</code> with 2 cuts gives 9 → 5 + 4 → 3 + 2 + 4 ⇒ 4, but 3 + 3 + 3 ⇒ 3 is possible.', 'Tham lam "luôn cắt đôi đoạn dài nhất": <code>[9]</code> với 2 nhát ra 9 → 5 + 4 → 3 + 2 + 4 ⇒ 4, trong khi 3 + 3 + 3 ⇒ 3 làm được.'],
    ['Counting <code>Math.floor(L / x)</code> cuts: a video of exactly 2x needs one cut, not two (off by one whenever x divides L).', 'Đếm <code>Math.floor(L / x)</code> nhát: video dài đúng 2x chỉ cần một nhát, không phải hai (lệch một mỗi khi x chia hết L).'],
    ['Trying x = 1, 2, 3 … until it fits: with 10⁹-second videos and few cuts that is ~10⁹ checks.', 'Thử x = 1, 2, 3 … tới khi vừa: với video 10⁹ giây và ít nhát cắt là ~10⁹ lần kiểm.'],
  ],
  gt: ['For a target x the cheapest way to make every piece of a video ≤ x uses exactly <code>ceil(L/x) − 1</code> cuts, and the videos do not interact, so the total is a sum. That total never increases as x grows, which makes "x is achievable with maxCuts cuts" monotone — binary search on x over [1, max] (x = max needs no cut, so a true always exists). O(n) per check × O(log max) ≈ 30 checks ⇒ O(n log max). Greedy halving looks natural but splits unevenly; the answer-space search never has to decide where to cut.', 'Với mục tiêu x, cách rẻ nhất để mọi mảnh của một video ≤ x dùng đúng <code>ceil(L/x) − 1</code> nhát, và các video không ảnh hưởng nhau, nên tổng là một phép cộng. Tổng đó không bao giờ tăng khi x tăng, nên "x làm được với maxCuts nhát" là đơn điệu — tìm nhị phân trên x trong [1, max] (x = max không cần nhát nào, nên luôn có một true). O(n) mỗi lần kiểm × O(log max) ≈ 30 lần ⇒ O(n log max). Cắt đôi tham lam trông tự nhiên nhưng chia không đều; tìm trên không gian đáp án không bao giờ phải quyết định cắt ở đâu.'],
  kn: ['binary search on the answer', 'minimise the maximum'],
  tns: [tn('minimise the maximum', 'tối thiểu hoá giá trị lớn nhất'), tn('ceiling division', 'chia làm tròn lên', 'ceil(L / x).'), tn('greedy', 'tham lam')],
  dau: `/**
 * lengths: number[] (seconds), maxCuts: number
 * returns the smallest possible length of the longest segment
 */
function shortestLongestSegment(lengths, maxCuts) {
  // Write your solution here
  var longest = 0;
  for (var L of lengths) if (L > longest) longest = L;
  return longest;
}
`,
  giai: '// Reference solution — binary search on x: first x with sum(ceil(L/x) - 1) <= maxCuts.\n' + nguon(shortestLongestSegment),
  cases: [
    { args: [[9], 2], moTa: ['3 + 3 + 3 (halving greedily gives 4)', '3 + 3 + 3 (cắt đôi tham lam ra 4)'] },
    { args: [[2700, 1800, 600], 4] },
    { args: [[500, 300], 0], moTa: ['No cuts ⇒ the longest video', 'Không cắt ⇒ video dài nhất'] },
    { args: [[1, 1, 1], 100], an: true },
    { args: [[10, 10], 2], an: true, moTa: ['Exact division: 10 = 5 + 5 needs one cut each', 'Chia hết: 10 = 5 + 5 cần một nhát mỗi video'] },
    { args: [[1000000000], 999999999], an: true },
    { args: [[7, 17, 4, 9], 5], an: true },
    { args: [[1000000000, 1], 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 videos up to 10⁹ s, 1 000 cuts (trying x = 1, 2, 3 … never finishes)', 'Hiệu năng: 100 000 video tới 10⁹ giây, 1 000 nhát (thử x = 1, 2, 3 … không bao giờ xong)'],
    than: 'var a = new Array(100000); for (var i = 0; i < a.length; i++) a[i] = 1 + R(1000000000); return shortestLongestSegment(a, 1000);',
  }],
  saiMau: [
    { ten: ['Greedy: always halve the longest segment', 'Tham lam: luôn cắt đôi đoạn dài nhất'], ma: 'function shortestLongestSegment(lengths, maxCuts) {\n  var a = lengths.slice();\n  for (var c = 0; c < maxCuts && c < 1000; c++) { var i = 0; for (var j = 1; j < a.length; j++) if (a[j] > a[i]) i = j; var L = a[i]; a[i] = Math.ceil(L / 2); a.push(Math.floor(L / 2)); }\n  var m = 0; for (var x of a) if (x > m) m = x;\n  return m;\n}\n' },
    { ten: ['Tries x = 1, 2, 3 … until it fits (also times out on a hidden case)', 'Thử x = 1, 2, 3 … tới khi vừa (hết giờ cả ở một ca ẩn)'], ma: 'function shortestLongestSegment(lengths, maxCuts) {\n  for (var x = 1; ; x++) { var c = 0; for (var L of lengths) c += Math.ceil(L / x) - 1; if (c <= maxCuts) return x; }\n}\n' },
  ],
});

/* ── 3. Tìm trên đáp án + đếm bằng hai con trỏ: khoảng cách cặp nhỏ thứ k ── */
function kthSmallestGap(latencies, k) {
  var a = latencies.slice().sort(function (x, y) { return x - y; }); // numeric sort on a COPY
  function pairsWithin(d) { // number of pairs i < j with a[j] - a[i] <= d — two pointers, O(n)
    var count = 0, i = 0;
    for (var j = 0; j < a.length; j++) {
      while (a[j] - a[i] > d) i++;
      count += j - i; // every i' in [i, j) pairs with j
    }
    return count;
  }
  var lo = 0, hi = a[a.length - 1] - a[0];  // the answer is a gap value in [0, max - min]
  while (lo < hi) {                          // first d with at least k pairs within d
    var mid = lo + Math.floor((hi - lo) / 2);
    if (pairsWithin(mid) >= k) hi = mid; else lo = mid + 1;
  }
  return lo;
}
const D3 = bai({
  ten: 'Network lab: the k-th smallest latency gap between two PCs', kho: 'HARD', phut: 35, ham: 'kthSmallestGap', kieu: '(int[] latencies, long k) -> int',
  en: `<p>The networking lab measured the ping latency of every PC to the gateway, <code>latencies[i]</code> in microseconds. To pick a threshold for "these two PCs behave alike", the instructor wants the <code>k</code>-th smallest value among the gaps <code>|latencies[i] − latencies[j]|</code> over all pairs <code>i &lt; j</code> (1-indexed, gaps counted with multiplicity).</p>
<p>Write <code>kthSmallestGap(latencies, k)</code>. With 100 000 PCs there are about 5·10⁹ pairs — you cannot list them.</p>`,
  vi: `<p>Phòng lab mạng đo độ trễ ping của mọi máy tới gateway, <code>latencies[i]</code> micro giây. Để chọn ngưỡng "hai máy này giống nhau", giảng viên muốn giá trị nhỏ thứ <code>k</code> trong các khoảng cách <code>|latencies[i] − latencies[j]|</code> của mọi cặp <code>i &lt; j</code> (đếm từ 1, khoảng cách trùng được đếm đủ lần).</p>
<p>Viết <code>kthSmallestGap(latencies, k)</code>. Với 100 000 máy có khoảng 5·10⁹ cặp — không thể liệt kê hết.</p>`,
  dauVao: ['latencies — non-negative integers, n ≥ 2; 1 ≤ k ≤ n(n−1)/2.', 'latencies — số nguyên không âm, n ≥ 2; 1 ≤ k ≤ n(n−1)/2.'],
  dauRa: ['The k-th smallest pair gap.', 'Khoảng cách cặp nhỏ thứ k.'],
  rangBuoc: [['2 ≤ n ≤ 100 000; 0 ≤ latencies[i] ≤ 10⁹.', '2 ≤ n ≤ 100 000; 0 ≤ latencies[i] ≤ 10⁹.'], ['Target: O(n log n + n log W), W = max − min.', 'Mục tiêu: O(n log n + n log W), W = max − min.']],
  goiY: [
    ['Search the ANSWER d in <code>[0, max − min]</code>. "At least k pairs have gap ≤ d" is false…false true…true in d; the first true is the k-th smallest gap.', 'Tìm trên ĐÁP ÁN d trong <code>[0, max − min]</code>. "Có ít nhất k cặp có khoảng cách ≤ d" là false…false true…true theo d; true đầu tiên chính là khoảng cách nhỏ thứ k.'],
    ['After sorting, count pairs with gap ≤ d in O(n) with two pointers: for each right end j move i forward while <code>a[j] − a[i] &gt; d</code>; then j − i partners lie in the window.', 'Sau khi sắp, đếm số cặp có khoảng cách ≤ d trong O(n) bằng hai con trỏ: với mỗi đầu phải j đẩy i lên khi <code>a[j] − a[i] &gt; d</code>; khi đó có j − i bạn ghép nằm trong cửa sổ.'],
    ['Sort numerically on a copy: <code>slice().sort((x, y) =&gt; x − y)</code>. The default <code>sort()</code> compares strings ("100" &lt; "9").', 'Sắp theo số trên một bản sao: <code>slice().sort((x, y) =&gt; x − y)</code>. <code>sort()</code> mặc định so chuỗi ("100" &lt; "9").'],
  ],
  loi: [
    ['Calling <code>sort()</code> without a comparator: latencies of different digit counts end up in string order and the two-pointer count is wrong.', 'Gọi <code>sort()</code> không có hàm so sánh: độ trễ khác số chữ số bị xếp theo thứ tự chuỗi và phép đếm hai con trỏ sai.'],
    ['Searching for "the first d with exactly k pairs": counts jump over k when several pairs share a gap, so no d has exactly k. Use "at least k".', 'Tìm "d đầu tiên có đúng k cặp": số đếm nhảy qua k khi nhiều cặp cùng khoảng cách, nên không d nào có đúng k. Dùng "ít nhất k".'],
    ['Counting pairs ≤ d with two nested loops: O(n²) per check — 5·10⁹ × 30 steps.', 'Đếm cặp ≤ d bằng hai vòng lồng: O(n²) mỗi lần kiểm — 5·10⁹ × 30 bước.'],
  ],
  gt: ['Let C(d) = number of pairs with gap ≤ d. C is non-decreasing in d, and the k-th smallest gap g is exactly the smallest d with C(d) ≥ k (C(g−1) &lt; k ≤ C(g)), so a first-true search over [0, W] finds it — and the result is always a real gap. After an O(n log n) sort, C(d) takes O(n) with two pointers because i only moves forward as j moves forward. With ≈ 30 values of d that is O(n log n + n log W) time and O(n) memory, instead of materialising ~5·10⁹ gaps.', 'Gọi C(d) = số cặp có khoảng cách ≤ d. C không giảm theo d, và khoảng cách nhỏ thứ k là g đúng bằng d nhỏ nhất có C(d) ≥ k (C(g−1) &lt; k ≤ C(g)), nên phép tìm true-đầu-tiên trên [0, W] tìm ra nó — và kết quả luôn là một khoảng cách có thật. Sau khi sắp O(n log n), C(d) tốn O(n) bằng hai con trỏ vì i chỉ tiến khi j tiến. Với ≈ 30 giá trị d là O(n log n + n log W) thời gian và O(n) bộ nhớ, thay vì dựng ra ~5·10⁹ khoảng cách.'],
  kn: ['binary search on the answer', 'two pointers', 'counting'],
  tns: [tn('k-th smallest', 'nhỏ thứ k'), tn('counting function', 'hàm đếm', 'C(d): có bao nhiêu thứ ≤ d.'), tn('with multiplicity', 'đếm cả lặp', 'giá trị trùng được tính đủ số lần.'), tn('comparator', 'hàm so sánh')],
  dau: `/**
 * latencies: number[], k: number (1-indexed)
 * returns the k-th smallest |latencies[i] - latencies[j]| over all pairs i < j
 */
function kthSmallestGap(latencies, k) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — binary search on the gap d; count pairs <= d with two pointers on the sorted copy.\n' + nguon(kthSmallestGap),
  cases: [
    { args: [[120, 90, 135, 100], 2], moTa: ['Gaps 10, 15, 20, 30, 35, 45 ⇒ 2nd is 15', 'Khoảng cách 10, 15, 20, 30, 35, 45 ⇒ thứ 2 là 15'] },
    { args: [[5, 5, 5], 3], moTa: ['All gaps are 0', 'Mọi khoảng cách là 0'] },
    { args: [[9, 100], 1], moTa: ['Numeric sort, not string sort', 'Sắp theo số, không theo chuỗi'] },
    { args: [[1, 3, 1], 1], an: true },
    { args: [[1, 3, 1], 3], an: true },
    { args: [[10, 2, 33, 4, 1000, 7], 7], an: true },
    { args: [[0, 1000000000], 1], an: true },
    { args: [[1, 2, 3, 4, 5, 6], 15], an: true, moTa: ['k = n(n−1)/2 ⇒ max − min', 'k = n(n−1)/2 ⇒ max − min'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 PCs (~5·10⁹ pairs; counting with nested loops times out)', 'Hiệu năng: 100 000 máy (~5·10⁹ cặp; đếm bằng vòng lồng hết giờ)'],
    than: 'var n = 100000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(1000000000); var before = a[0] + a[n - 1]; return [kthSmallestGap(a, 1), kthSmallestGap(a, 2500000000), before === a[0] + a[n - 1]];',
  }],
  saiMau: [
    { ten: ['O(n² log W): count pairs with nested loops', 'O(n² log W): đếm cặp bằng vòng lồng'], chiHieuNang: true, ma: 'function kthSmallestGap(latencies, k) {\n  var a = latencies, mx = a[0], mn = a[0]; for (var v of a) { if (v > mx) mx = v; if (v < mn) mn = v; }\n  var lo = 0, hi = mx - mn;\n  while (lo < hi) { var m = Math.floor((lo + hi) / 2), c = 0; for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) if (Math.abs(a[i] - a[j]) <= m) c++; if (c >= k) hi = m; else lo = m + 1; }\n  return lo;\n}\n' },
    { ten: ['sort() without a comparator (string order)', 'sort() không có hàm so sánh (thứ tự chuỗi)'], ma: 'function kthSmallestGap(latencies, k) {\n  var a = latencies.slice().sort();\n  function c(d) { var n = 0, i = 0; for (var j = 0; j < a.length; j++) { while (a[j] - a[i] > d) i++; n += j - i; } return n; }\n  var lo = 0, hi = Math.abs(a[a.length - 1] - a[0]);\n  while (lo < hi) { var m = Math.floor((lo + hi) / 2); if (c(m) >= k) hi = m; else lo = m + 1; }\n  return lo;\n}\n' },
  ],
});

/* ── 4 (đợt 2). Tốc độ nhỏ nhất kịp hạn — "T đầu tiên" trên tốc độ ── */
function printSpeed(pages, hours) {
  var ceil = Math.ceil; // local alias: one lookup instead of one per order
  function hoursAt(speed) { // each order takes ceil(p / speed) whole hours (the printer does one order per hour slot)
    var h = 0;
    for (var i = 0; i < pages.length; i++) { h += ceil(pages[i] / speed); if (h > hours) return h; } // stop early
    return h;
  }
  var lo = 1, hi = 1;
  for (var j = 0; j < pages.length; j++) if (pages[j] > hi) hi = pages[j]; // speed = max pages: one hour per order — always enough
  while (lo < hi) { // first speed where hoursAt(speed) <= hours (monotone: faster never takes longer)
    var mid = Math.floor((lo + hi) / 2);
    if (hoursAt(mid) <= hours) hi = mid; else lo = mid + 1;
  }
  return lo;
}
const D4 = bai({
  ten: 'Print shop rush: the slowest printer speed that still makes the deadline', kho: 'EASY', phut: 20, ham: 'printSpeed',
  kieu: { args: ['int[]', 'int'], ra: 'int' },
  en: `<p>Before exam week the campus print shop has orders of <code>pages[i]</code> pages and <code>hours</code> hours left. A printer set to <code>speed</code> pages/hour works on one order at a time and only switches orders at the start of an hour, so order i takes <code>⌈pages[i] / speed⌉</code> hours. Slower is quieter and cheaper.</p>
<p>Write <code>printSpeed(pages, hours)</code> returning the <b>smallest integer speed</b> that finishes all orders within <code>hours</code>. It is guaranteed that <code>hours ≥ pages.length</code>, so an answer exists.</p>
<p>Equivalent LeetCode pattern: <i>Koko Eating Bananas</i>. Large check: 100 000 orders of up to 10⁹ pages — trying speeds 1, 2, 3, … is hopeless.</p>`,
  vi: `<p>Trước tuần thi, tiệm in của trường có các đơn <code>pages[i]</code> trang và còn <code>hours</code> giờ. Máy in đặt tốc độ <code>speed</code> trang/giờ làm từng đơn một và chỉ đổi đơn ở đầu mỗi giờ, nên đơn i mất <code>⌈pages[i] / speed⌉</code> giờ. Chạy chậm thì êm và tiết kiệm hơn.</p>
<p>Viết <code>printSpeed(pages, hours)</code> trả về <b>tốc độ nguyên nhỏ nhất</b> in xong mọi đơn trong <code>hours</code> giờ. Bảo đảm <code>hours ≥ pages.length</code>, nên luôn có đáp án.</p>
<p>Tương đương dạng LeetCode: <i>Koko Eating Bananas</i>. Kiểm lớn: 100 000 đơn tới 10⁹ trang — thử tốc độ 1, 2, 3, … là vô vọng.</p>`,
  dauVao: ['pages — positive integers; hours — integer ≥ pages.length.', 'pages — số nguyên dương; hours — số nguyên ≥ pages.length.'],
  dauRa: ['number — the minimum speed.', 'number — tốc độ nhỏ nhất.'],
  rangBuoc: [['1 ≤ n ≤ 100 000; 1 ≤ pages[i] ≤ 10⁹; n ≤ hours ≤ 10⁹.', '1 ≤ n ≤ 100 000; 1 ≤ pages[i] ≤ 10⁹; n ≤ hours ≤ 10⁹.'], ['Target O(n log max).', 'Mục tiêu O(n log max).']],
  goiY: [
    ['Monotone question: "can speed v finish in time?" — if v works, every faster speed works too. So binary search for the first v that works.', 'Câu hỏi đơn điệu: "tốc độ v có kịp không?" — nếu v kịp thì mọi tốc độ nhanh hơn cũng kịp. Vậy tìm nhị phân v đầu tiên kịp.'],
    ['Range: 1 … max(pages) (at max(pages) every order takes exactly 1 hour). The check sums <code>Math.ceil(p / v)</code>.', 'Khoảng: 1 … max(pages) (ở max(pages) mọi đơn mất đúng 1 giờ). Phép kiểm cộng <code>Math.ceil(p / v)</code>.'],
  ],
  loi: [
    ['Trying speeds upward from 1: up to 10⁹ checks of O(n) each.', 'Thử tốc độ tăng dần từ 1: tới 10⁹ lần kiểm, mỗi lần O(n).'],
    ['Answering <code>⌈total pages / hours⌉</code>: ignores that each order wastes the rest of its last hour.', 'Trả <code>⌈tổng trang / hours⌉</code>: bỏ qua việc mỗi đơn phí phần còn lại của giờ cuối.'],
    ['Using <code>Math.floor</code> instead of <code>Math.ceil</code>: an order of 5 pages at speed 4 needs 2 hours, not 1.', 'Dùng <code>Math.floor</code> thay vì <code>Math.ceil</code>: đơn 5 trang ở tốc độ 4 cần 2 giờ, không phải 1.'],
  ],
  gt: ['hoursAt(v) is non-increasing in v, so the predicate hoursAt(v) ≤ hours is false…false true…true over 1 … max(pages), and max(pages) is true because n ≤ hours. The first-true binary search does O(log max) ≈ 30 checks of O(n) each — about 3·10⁶ steps for the big input. Stopping the sum once it exceeds <code>hours</code> keeps it cheap and keeps the sum small.', 'hoursAt(v) không tăng theo v, nên mệnh đề hoursAt(v) ≤ hours có dạng sai…sai đúng…đúng trên 1 … max(pages), và max(pages) cho đúng vì n ≤ hours. Tìm nhị phân "đúng đầu tiên" làm O(log max) ≈ 30 lần kiểm, mỗi lần O(n) — khoảng 3·10⁶ bước ở đầu vào lớn. Dừng phép cộng khi đã vượt <code>hours</code> giữ nó rẻ và giữ tổng nhỏ.'],
  kn: ['binary search on the answer', 'monotone predicate', 'ceiling division'],
  tns: [tn('answer space', 'không gian đáp án'), tn('feasibility check', 'phép kiểm khả thi'), tn('ceiling', 'làm tròn lên'), tn('monotone', 'đơn điệu')],
  dau: `/**
 * pages: number[], hours: number (>= pages.length)
 * returns the smallest integer speed so that sum(ceil(pages[i] / speed)) <= hours
 */
function printSpeed(pages, hours) {
  // Write your solution here
  return Math.max(...pages);
}
`,
  giai: '// Reference solution — first speed in [1, max(pages)] whose total hours fit.\n' + nguon(printSpeed),
  cases: [
    { args: [[3, 6, 7, 11], 8], moTa: ['Speed 4 ⇒ 1 + 2 + 2 + 3 = 8 hours', 'Tốc độ 4 ⇒ 1 + 2 + 2 + 3 = 8 giờ'] },
    { args: [[30, 11, 23, 4, 20], 5], moTa: ['One hour per order ⇒ 30', 'Mỗi đơn một giờ ⇒ 30'] },
    { args: [[30, 11, 23, 4, 20], 6], moTa: ['One spare hour ⇒ 23', 'Dư một giờ ⇒ 23'] },
    { args: [[1], 1], an: true },
    { args: [[1001], 2], an: true, moTa: ['One order over two hours ⇒ 501', 'Một đơn trong hai giờ ⇒ 501'] },
    { args: [[5, 5, 5, 5], 1000], an: true, moTa: ['Plenty of time ⇒ speed 1', 'Thừa thời gian ⇒ tốc độ 1'] },
    { args: [[9, 9, 9], 7], an: true, moTa: ['Total/hours says 4, the ceilings force 5', 'Tổng/giờ ra 4, phần làm tròn buộc phải là 5'] },
    { args: [[7, 1, 7, 1, 7], 7], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 orders up to 10⁹ pages (trying speeds 1, 2, 3, … ⇒ times out)', 'Hiệu năng: 100 000 đơn tới 10⁹ trang (thử tốc độ 1, 2, 3, … ⇒ hết giờ)'],
    than: 'var p = []; for (var i = 0; i < 100000; i++) p.push(1 + R(1000000000)); return [printSpeed(p, 100000), printSpeed(p, 250000), printSpeed(p, 1000000000)];',
  }],
  saiMau: [
    { ten: ['Try speeds 1, 2, 3, … until one fits', 'Thử tốc độ 1, 2, 3, … tới khi kịp'], chiHieuNang: true, ma: 'function printSpeed(pages, hours) {\n  for (var v = 1; ; v++) { var h = 0; for (var p of pages) h += Math.ceil(p / v); if (h <= hours) return v; }\n}\n' },
    { ten: ['ceil(total pages / hours)', 'ceil(tổng trang / hours)'], ma: 'function printSpeed(pages, hours) {\n  var t = 0; for (var p of pages) t += p;\n  return Math.ceil(t / hours);\n}\n' },
  ],
});

/* ── 5 (đợt 2). Tối đa hoá khoảng cách nhỏ nhất — "T cuối cùng" + đặt tham lam ── */
function placeAccessPoints(positions, k) {
  var p = positions.slice().sort(function (a, b) { return a - b; });
  function fits(d) { // can we place k points with every gap >= d? greedy: always take the leftmost allowed spot
    var count = 1, last = p[0];
    for (var i = 1; i < p.length; i++) if (p[i] - last >= d) { count++; last = p[i]; if (count >= k) return true; }
    return count >= k;
  }
  var lo = 0, hi = p[p.length - 1] - p[0]; // answer in [0, span]; fits(0) is always true
  while (lo < hi) { // LAST d where fits(d) is true
    var mid = Math.floor((lo + hi + 1) / 2); // round UP so lo = mid always makes progress
    if (fits(mid)) lo = mid; else hi = mid - 1;
  }
  return lo;
}
const D5 = bai({
  ten: 'Dorm Wi-Fi: spread k access points as far apart as possible', kho: 'MEDIUM', phut: 25, ham: 'placeAccessPoints',
  kieu: { args: ['int[]', 'int'], ra: 'int' },
  en: `<p>A long dorm corridor has power sockets at the distinct positions <code>positions</code> (metres). IT must mount <code>k</code> access points on sockets so that interference is low: they want the <b>smallest distance between any two access points</b> to be as large as possible.</p>
<p>Write <code>placeAccessPoints(positions, k)</code> returning that largest possible minimum distance (<code>2 ≤ k ≤ positions.length</code>).</p>
<p>Equivalent LeetCode pattern: <i>Magnetic Force Between Two Balls</i> / <i>Aggressive Cows</i> — maximise the minimum, so binary search for the <b>last</b> feasible distance. Large check: 100 000 sockets over 10⁹ metres.</p>`,
  vi: `<p>Hành lang ký túc xá dài có ổ điện ở các vị trí khác nhau <code>positions</code> (mét). IT phải gắn <code>k</code> bộ phát Wi-Fi vào ổ sao cho ít nhiễu: họ muốn <b>khoảng cách nhỏ nhất giữa hai bộ phát bất kỳ</b> càng lớn càng tốt.</p>
<p>Viết <code>placeAccessPoints(positions, k)</code> trả về khoảng cách nhỏ nhất lớn nhất có thể đó (<code>2 ≤ k ≤ positions.length</code>).</p>
<p>Tương đương dạng LeetCode: <i>Magnetic Force Between Two Balls</i> / <i>Aggressive Cows</i> — tối đa hoá cái nhỏ nhất, nên tìm nhị phân khoảng cách khả thi <b>cuối cùng</b>. Kiểm lớn: 100 000 ổ trên 10⁹ mét.</p>`,
  dauVao: ['positions — distinct non-negative integers (any order); k — number of access points.', 'positions — số nguyên không âm khác nhau (thứ tự bất kỳ); k — số bộ phát.'],
  dauRa: ['number — the maximum possible minimum gap.', 'number — khoảng cách nhỏ nhất lớn nhất có thể.'],
  rangBuoc: [['2 ≤ k ≤ n ≤ 100 000; 0 ≤ positions[i] ≤ 10⁹.', '2 ≤ k ≤ n ≤ 100 000; 0 ≤ positions[i] ≤ 10⁹.'], ['Do not modify <code>positions</code>.', 'Không sửa <code>positions</code>.']],
  goiY: [
    ['Feasibility of a distance d is easy: sort, put the first point on the leftmost socket, then always on the next socket at least d further. If you place k, d is feasible.', 'Kiểm khả thi một khoảng d thì dễ: sắp xếp, đặt bộ đầu ở ổ trái nhất, rồi luôn đặt ở ổ kế tiếp cách ít nhất d. Đặt được k bộ thì d khả thi.'],
    ['Feasible d\'s form a prefix 0 … D, so binary search the LAST true. Use <code>mid = ⌊(lo + hi + 1) / 2⌋</code> with <code>lo = mid</code> / <code>hi = mid − 1</code>.', 'Các d khả thi tạo thành tiền tố 0 … D, nên tìm nhị phân "đúng CUỐI cùng". Dùng <code>mid = ⌊(lo + hi + 1) / 2⌋</code> với <code>lo = mid</code> / <code>hi = mid − 1</code>.'],
  ],
  loi: [
    ['Forgetting to sort: the greedy placement assumes sockets in corridor order.', 'Quên sắp xếp: cách đặt tham lam giả định ổ theo thứ tự dọc hành lang.'],
    ['<code>mid = ⌊(lo + hi) / 2⌋</code> together with <code>lo = mid</code>: when hi = lo + 1 the loop never ends.', '<code>mid = ⌊(lo + hi) / 2⌋</code> cùng với <code>lo = mid</code>: khi hi = lo + 1 vòng lặp không bao giờ dừng.'],
    ['Trying d = 1, 2, 3, … one by one: up to 10⁹ feasibility checks.', 'Thử d = 1, 2, 3, … lần lượt: tới 10⁹ lần kiểm khả thi.'],
  ],
  gt: ['Greedy feasibility is exact: if any placement with gaps ≥ d exists, moving each point to the leftmost allowed socket (in order) keeps all gaps ≥ d, so the greedy places at least as many points. Feasibility is monotone (a smaller d is easier), so the answer is the last feasible d in [0, span]. Sorting O(n log n) plus O(log span) ≈ 30 greedy passes of O(n). The rounding-up mid is what guarantees progress for "last true".', 'Kiểm khả thi tham lam là chính xác: nếu có cách đặt với mọi khoảng ≥ d, dời từng bộ về ổ hợp lệ trái nhất (theo thứ tự) vẫn giữ mọi khoảng ≥ d, nên tham lam đặt được ít nhất chừng ấy bộ. Tính khả thi đơn điệu (d nhỏ hơn dễ hơn), nên đáp án là d khả thi cuối cùng trong [0, độ dài]. Sắp O(n log n) cộng O(log độ dài) ≈ 30 lượt tham lam O(n). mid làm tròn lên là thứ bảo đảm vòng lặp tiến lên với "đúng cuối cùng".'],
  kn: ['binary search on the answer', 'greedy feasibility', 'last true'],
  tns: [tn('maximise the minimum', 'tối đa hoá giá trị nhỏ nhất'), tn('last true', 'đúng cuối cùng'), tn('feasibility', 'tính khả thi'), tn('round up', 'làm tròn lên')],
  dau: `/**
 * positions: number[] (distinct socket positions), k: number of access points
 * returns the largest possible minimum distance between chosen positions
 */
function placeAccessPoints(positions, k) {
  // Write your solution here
  return 1;
}
`,
  giai: '// Reference solution — sort a copy; binary search the last distance d for which greedy placement fits k points.\n' + nguon(placeAccessPoints),
  cases: [
    { args: [[1, 2, 3, 4, 7], 3], moTa: ['1, 4, 7 ⇒ 3', '1, 4, 7 ⇒ 3'] },
    { args: [[5, 4, 3, 2, 1, 1000000000], 2], moTa: ['Two points: the two ends ⇒ 999 999 999', 'Hai bộ: hai đầu ⇒ 999 999 999'] },
    { args: [[9, 1, 4], 3], moTa: ['Unsorted input, all sockets used ⇒ 3', 'Đầu vào chưa sắp, dùng mọi ổ ⇒ 3'] },
    { args: [[0, 10], 2], an: true },
    { args: [[1, 2, 8, 4, 9], 3], an: true },
    { args: [[0, 3, 6, 9, 12, 15], 4], an: true },
    { args: [[100, 101, 102, 200, 201, 300], 4], an: true },
    { args: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 10], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 sockets over 10⁹ m, k = 2, 50 and 5 000 (linear search on d ⇒ times out)', 'Hiệu năng: 100 000 ổ trên 10⁹ m, k = 2, 50 và 5 000 (dò d tuyến tính ⇒ hết giờ)'],
    than: 'var s = new Set(); while (s.size < 100000) s.add(R(1000000000)); var p = Array.from(s); var f = p[0]; return [placeAccessPoints(p, 2), placeAccessPoints(p, 50), placeAccessPoints(p, 5000), p[0] === f];',
  }],
  saiMau: [
    { ten: ['Try d = span, span − 1, … until feasible', 'Thử d = độ dài, độ dài − 1, … tới khi khả thi'], chiHieuNang: true, ma: 'function placeAccessPoints(positions, k) {\n  var p = positions.slice().sort(function (a, b) { return a - b; });\n  function fits(d) { var c = 1, last = p[0]; for (var i = 1; i < p.length; i++) if (p[i] - last >= d) { c++; last = p[i]; } return c >= k; }\n  var d = p[p.length - 1] - p[0]; while (!fits(d)) d--;\n  return d;\n}\n' },
    { ten: ['No sort', 'Không sắp xếp'], ma: 'function placeAccessPoints(positions, k) {\n  var p = positions;\n  function fits(d) { var c = 1, last = p[0]; for (var i = 1; i < p.length; i++) if (p[i] - last >= d) { c++; last = p[i]; } return c >= k; }\n  var lo = 0, hi = 1000000000;\n  while (lo < hi) { var m = Math.floor((lo + hi + 1) / 2); if (fits(m)) lo = m; else hi = m - 1; }\n  return lo;\n}\n' },
  ],
});

/* ── 6 (đợt 2). Số nhỏ thứ k trong bảng cửu chương m × n — đếm thay vì liệt kê ── */
function kthInTable(m, n, k) {
  function countAtMost(x) { // how many products i*j (1 ≤ i ≤ m, 1 ≤ j ≤ n) are ≤ x: row i contributes min(n, ⌊x/i⌋)
    var c = 0;
    for (var i = 1; i <= m; i++) { var r = Math.floor(x / i); if (r === 0) break; c += r < n ? r : n; }
    return c;
  }
  var lo = 1, hi = m * n;
  while (lo < hi) { // FIRST x with countAtMost(x) >= k — that x is itself a product in the table
    var mid = Math.floor((lo + hi) / 2);
    if (countAtMost(mid) >= k) hi = mid; else lo = mid + 1;
  }
  return lo;
}
const D6 = bai({
  ten: 'Bulk price grid: the k-th cheapest combination', kho: 'HARD', phut: 35, ham: 'kthInTable',
  kieu: { args: ['int', 'int', 'long'], ra: 'long' },
  en: `<p>The stationery shop prices bulk orders with a grid: buying <code>i</code> packs (1 ≤ i ≤ m) of a <code>j</code>-notebook bundle (1 ≤ j ≤ n) costs <code>i · j</code> thousand đồng. The grid has m · n entries (with repeats).</p>
<p>Write <code>kthInTable(m, n, k)</code> returning the k-th smallest entry of the grid (1-based, counting repeats).</p>
<p>Equivalent LeetCode pattern: <i>Kth Smallest Number in Multiplication Table</i>. The large checks have m = n = 30 000: 9·10⁸ entries — you cannot list them. Binary search on the <b>value</b>, and count entries ≤ x row by row in O(m).</p>`,
  vi: `<p>Nhà sách định giá đơn sỉ theo một bảng: mua <code>i</code> gói (1 ≤ i ≤ m) loại bó <code>j</code> cuốn vở (1 ≤ j ≤ n) giá <code>i · j</code> nghìn đồng. Bảng có m · n ô (có lặp giá trị).</p>
<p>Viết <code>kthInTable(m, n, k)</code> trả về giá trị nhỏ thứ k của bảng (đếm từ 1, tính cả lặp).</p>
<p>Tương đương dạng LeetCode: <i>Kth Smallest Number in Multiplication Table</i>. Các kiểm lớn có m = n = 30 000: 9·10⁸ ô — không thể liệt kê. Tìm nhị phân trên <b>giá trị</b>, và đếm số ô ≤ x theo từng hàng trong O(m).</p>`,
  dauVao: ['m, n — grid size; k — rank (1 ≤ k ≤ m · n).', 'm, n — cỡ bảng; k — thứ hạng (1 ≤ k ≤ m · n).'],
  dauRa: ['number — the k-th smallest entry.', 'number — giá trị nhỏ thứ k.'],
  rangBuoc: [['1 ≤ m, n ≤ 30 000.', '1 ≤ m, n ≤ 30 000.'], ['Target O(m log(m·n)).', 'Mục tiêu O(m log(m·n)).']],
  goiY: [
    ['"How many entries are ≤ x?" is easy: row i holds i, 2i, …, n·i, so it contributes <code>min(n, ⌊x / i⌋)</code>.', '"Có bao nhiêu ô ≤ x?" thì dễ: hàng i chứa i, 2i, …, n·i, nên góp <code>min(n, ⌊x / i⌋)</code>.'],
    ['That count is non-decreasing in x. The answer is the FIRST x whose count reaches k — search x in [1, m·n].', 'Số đếm đó không giảm theo x. Đáp án là x ĐẦU TIÊN có số đếm đạt k — tìm x trong [1, m·n].'],
    ['No need to check that x is a product: the first x with count ≥ k always is (the count only jumps at products).', 'Không cần kiểm x có phải tích không: x đầu tiên có số đếm ≥ k luôn là một tích (số đếm chỉ nhảy tại các tích).'],
  ],
  loi: [
    ['Building all m·n products and sorting: impossible at 9·10⁸ entries.', 'Dựng cả m·n tích rồi sắp: bất khả với 9·10⁸ ô.'],
    ['Searching for an x with count EXACTLY k: with repeats such an x may not exist.', 'Tìm x có số đếm ĐÚNG BẰNG k: khi có lặp thì x như vậy có thể không tồn tại.'],
    ['Counting <code>⌊x / i⌋</code> without capping at n: rows count products beyond the grid.', 'Đếm <code>⌊x / i⌋</code> mà không chặn ở n: các hàng đếm cả tích nằm ngoài bảng.'],
  ],
  gt: ['Let c(x) = number of entries ≤ x. c is non-decreasing, c(m·n) = m·n ≥ k, and the k-th smallest value v is exactly the smallest x with c(x) ≥ k (c(v − 1) &lt; k ≤ c(v) by definition of rank). So a first-true binary search over x ∈ [1, m·n] returns v; c(x) costs O(m) (with an early break once ⌊x/i⌋ = 0). Total O(m · log(m·n)) ≈ 30 000 · 30 = 9·10⁵ steps per query. Values stay below 9·10⁸, exact.', 'Gọi c(x) = số ô ≤ x. c không giảm, c(m·n) = m·n ≥ k, và giá trị nhỏ thứ k là v đúng bằng x nhỏ nhất có c(x) ≥ k (theo định nghĩa thứ hạng, c(v − 1) &lt; k ≤ c(v)). Vậy tìm nhị phân "đúng đầu tiên" trên x ∈ [1, m·n] trả về v; c(x) tốn O(m) (dừng sớm khi ⌊x/i⌋ = 0). Tổng O(m · log(m·n)) ≈ 30 000 · 30 = 9·10⁵ bước mỗi truy vấn. Giá trị dưới 9·10⁸, chính xác.'],
  kn: ['binary search on the answer', 'counting', 'k-th smallest'],
  tns: [tn('k-th smallest', 'nhỏ thứ k'), tn('rank', 'thứ hạng'), tn('count function', 'hàm đếm'), tn('multiplication table', 'bảng cửu chương')],
  dau: `/**
 * m, n: grid size, k: 1-based rank
 * returns the k-th smallest value among i * j (1 <= i <= m, 1 <= j <= n)
 */
function kthInTable(m, n, k) {
  // Write your solution here
  return k;
}
`,
  giai: '// Reference solution — first x whose count of products <= x reaches k; count row by row with min(n, floor(x / i)).\n' + nguon(kthInTable),
  cases: [
    { args: [3, 3, 5], moTa: ['1 2 2 3 3 4 6 6 9 ⇒ 3', '1 2 2 3 3 4 6 6 9 ⇒ 3'] },
    { args: [2, 3, 6], moTa: ['Largest entry ⇒ 6', 'Ô lớn nhất ⇒ 6'] },
    { args: [1, 1, 1], moTa: ['1 × 1 grid', 'Bảng 1 × 1'] },
    { args: [3, 3, 1], an: true },
    { args: [3, 3, 9], an: true },
    { args: [4, 4, 7], an: true, moTa: ['A value repeated several times', 'Một giá trị lặp nhiều lần'] },
    { args: [1, 50, 37], an: true, moTa: ['A single row', 'Một hàng duy nhất'] },
    { args: [45, 12, 300], an: true },
    { args: [100, 100, 5000], an: true },
  ],
  perf: [{
    moTa: ['Performance: m = n = 30 000 (9·10⁸ entries — listing them is impossible)', 'Hiệu năng: m = n = 30 000 (9·10⁸ ô — không thể liệt kê)'],
    than: 'return [kthInTable(30000, 30000, 450000000), kthInTable(30000, 29999, 1 + R(899970000)), kthInTable(29000, 30000, 7)];',
  }],
  saiMau: [
    { ten: ['List every product and sort', 'Liệt kê mọi tích rồi sắp'], chiHieuNang: true, ma: 'function kthInTable(m, n, k) {\n  var a = [];\n  for (var i = 1; i <= m; i++) for (var j = 1; j <= n; j++) a.push(i * j);\n  a.sort(function (x, y) { return x - y; });\n  return a[k - 1];\n}\n' },
    { ten: ['Row count not capped at n', 'Đếm theo hàng không chặn ở n'], ma: 'function kthInTable(m, n, k) {\n  function c(x) { var t = 0; for (var i = 1; i <= m; i++) t += Math.floor(x / i); return t; }\n  var lo = 1, hi = m * n;\n  while (lo < hi) { var mid = Math.floor((lo + hi) / 2); if (c(mid) >= k) hi = mid; else lo = mid + 1; }\n  return lo;\n}\n' },
  ],
});

export default mod('dsa-4-3-khong-gian-dap-an', '4.3 Binary search on the answer', [D1, D2, D3, D4, D5, D6]);
