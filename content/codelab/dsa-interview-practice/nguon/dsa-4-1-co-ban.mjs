/** Coding Interview Prep · 4.1 — Tìm nhị phân một khuôn "T đầu tiên": đếm ≥ x, tra khung giờ (T cuối), trên mảng tiền tố, và cửa sổ k phần tử gần nhất. Đề tự soạn (không trùng đề LeetCode của bài). */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. "T đầu tiên": bao nhiêu sinh viên đạt ít nhất x điểm ── */
function firstAtLeast(a, x) {
  var lo = 0, hi = a.length;               // answer lives in [lo, hi]; hi = a.length means "none"
  while (lo < hi) {
    var mid = lo + ((hi - lo) >> 1);       // never (lo + hi) / 2 in Java — it overflows
    if (a[mid] >= x) hi = mid;             // predicate true ⇒ the first true is at mid or to its left
    else lo = mid + 1;                     // false ⇒ strictly to the right
  }
  return lo;
}
function countAtLeast(scores, queries) {
  var n = scores.length;
  // scores is sorted ascending ⇒ everything from the first index with score >= x to the end qualifies
  return queries.map(function (x) { return n - firstAtLeast(scores, x); });
}
const D1 = bai({
  ten: 'Exam results: how many students reached at least x', kho: 'EASY', phut: 15, ham: 'countAtLeast', kieu: '(int[] scores, int[] queries) -> int[]',
  en: `<p>The training office has the final scores of a cohort, already <b>sorted ascending</b> (scores × 10, so 8.5 is 85). Different scholarships have different thresholds, and the dashboard asks many questions of the form "how many students scored <b>at least</b> <code>x</code>?".</p>
<p>Write <code>countAtLeast(scores, queries)</code> returning, for each <code>x</code> in <code>queries</code>, the number of scores <code>≥ x</code>.</p>`,
  vi: `<p>Phòng đào tạo có điểm tổng kết của một khoá, đã <b>sắp tăng dần</b> (điểm × 10, nên 8.5 là 85). Mỗi học bổng có ngưỡng riêng, và trang tổng quan hỏi rất nhiều câu dạng "bao nhiêu sinh viên đạt <b>ít nhất</b> <code>x</code>?".</p>
<p>Viết <code>countAtLeast(scores, queries)</code> trả về, với mỗi <code>x</code> trong <code>queries</code>, số điểm <code>≥ x</code>.</p>`,
  dauVao: ['scores — sorted ascending integers (duplicates allowed); queries — integers.', 'scores — số nguyên sắp tăng dần (có thể trùng); queries — số nguyên.'],
  dauRa: ['number[] — one count per query.', 'number[] — mỗi truy vấn một số đếm.'],
  rangBuoc: [['0 ≤ scores.length, queries.length ≤ 200 000; 0 ≤ values ≤ 100.', '0 ≤ scores.length, queries.length ≤ 200 000; 0 ≤ giá trị ≤ 100.'], ['Target: O(log n) per query.', 'Mục tiêu: O(log n) mỗi truy vấn.']],
  goiY: [
    ['Because the array is sorted, the predicate <code>scores[i] &gt;= x</code> is false … false true … true. You need the index of the FIRST true.', 'Vì mảng đã sắp, mệnh đề <code>scores[i] &gt;= x</code> là false … false true … true. Cần chỉ số của true ĐẦU TIÊN.'],
    ['Search on the half-open range <code>[0, n)</code>: <code>hi = n</code> means "no true at all". If <code>a[mid] &gt;= x</code> set <code>hi = mid</code>, else <code>lo = mid + 1</code>. Then the count is <code>n − lo</code>.', 'Tìm trên khoảng nửa mở <code>[0, n)</code>: <code>hi = n</code> nghĩa là "không có true nào". Nếu <code>a[mid] &gt;= x</code> thì <code>hi = mid</code>, ngược lại <code>lo = mid + 1</code>. Khi đó số đếm là <code>n − lo</code>.'],
  ],
  loi: [
    ['Using <code>&gt;</code> instead of <code>&gt;=</code>: students who scored exactly the threshold are not counted.', 'Dùng <code>&gt;</code> thay vì <code>&gt;=</code>: sinh viên đạt đúng ngưỡng không được đếm.'],
    ['Starting with <code>hi = n − 1</code>: when nobody reaches x the search still returns the last index and the count becomes 1 instead of 0.', 'Bắt đầu với <code>hi = n − 1</code>: khi không ai đạt x, phép tìm vẫn trả chỉ số cuối và số đếm thành 1 thay vì 0.'],
    ['Scanning (or <code>filter</code>) per query: O(n·q) = 4·10¹⁰ for 200 000 × 200 000.', 'Quét (hoặc <code>filter</code>) cho mỗi truy vấn: O(n·q) = 4·10¹⁰ với 200 000 × 200 000.'],
  ],
  gt: ['The invariant of the template: everything left of <code>lo</code> is false, everything from <code>hi</code> on is true. Each round halves <code>hi − lo</code> and keeps the invariant, so when <code>lo === hi</code> it is exactly the first true (or n if none). Then all of <code>[lo, n)</code> qualifies. O(log n) per query ⇒ O(q log n) total, O(1) extra memory besides the output.', 'Bất biến của khuôn: mọi thứ bên trái <code>lo</code> là false, mọi thứ từ <code>hi</code> trở đi là true. Mỗi vòng chia đôi <code>hi − lo</code> và giữ bất biến, nên khi <code>lo === hi</code> nó chính là true đầu tiên (hoặc n nếu không có). Khi đó cả đoạn <code>[lo, n)</code> đạt. O(log n) mỗi truy vấn ⇒ tổng O(q log n), O(1) bộ nhớ phụ ngoài kết quả.'],
  kn: ['binary search', 'lower bound'],
  tns: [tn('lower bound', 'cận dưới', 'chỉ số đầu tiên có giá trị ≥ x.'), tn('half-open range [lo, hi)', 'khoảng nửa mở'), tn('invariant', 'bất biến', 'điều luôn đúng sau mỗi vòng lặp.'), tn('predicate', 'mệnh đề (điều kiện đúng/sai)')],
  dau: `/**
 * scores: number[] (sorted ascending), queries: number[]
 * returns, for each x, how many scores are >= x
 */
function countAtLeast(scores, queries) {
  // Write your solution here
  return queries.map(function () { return 0; });
}
`,
  giai: '// Reference solution — "first true" binary search on [0, n), then n - index.\n' + nguon(firstAtLeast, countAtLeast),
  cases: [
    { args: [[55, 62, 70, 70, 85, 91], [70, 80, 50]] },
    { args: [[60, 60, 60], [60, 61]], moTa: ['Exactly the threshold counts', 'Đúng bằng ngưỡng vẫn được tính'] },
    { args: [[], [10]], an: true },
    { args: [[10, 20, 30], [0, 100, 30, 31, 10]], an: true },
    { args: [[50], [49, 50, 51]], an: true },
    { args: [[1, 1, 2, 2, 2, 3, 3, 3, 3], [2, 3, 4, 1]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 scores × 200 000 queries (scanning per query is 4·10¹⁰ steps)', 'Hiệu năng: 200 000 điểm × 200 000 truy vấn (quét mỗi truy vấn là 4·10¹⁰ bước)'],
    than: 'var n = 200000, a = new Array(n), q = new Array(n); for (var i = 0; i < n; i++) { a[i] = R(101); q[i] = R(102); } a.sort(function (x, y) { return x - y; }); var r = countAtLeast(a, q), s = 0; for (var j = 0; j < n; j++) s += r[j]; return { answers: r.length, sum: s, first: r.slice(0, 3) };',
  }],
  saiMau: [
    { ten: ['O(n·q): scan the scores for every query', 'O(n·q): quét điểm cho mỗi truy vấn'], chiHieuNang: true, ma: 'function countAtLeast(scores, queries) {\n  return queries.map(function (x) { var c = 0; for (var i = 0; i < scores.length; i++) if (scores[i] >= x) c++; return c; });\n}\n' },
    { ten: ['Uses > instead of >= (misses the threshold)', 'Dùng > thay vì >= (bỏ sót đúng ngưỡng)'], ma: 'function countAtLeast(scores, queries) {\n  return queries.map(function (x) { var lo = 0, hi = scores.length; while (lo < hi) { var m = (lo + hi) >> 1; if (scores[m] > x) hi = m; else lo = m + 1; } return scores.length - lo; });\n}\n' },
  ],
});

/* ── 2. "T cuối cùng": khung giờ nào chứa thời điểm t ── */
function slotOf(starts, ends, times) {
  return times.map(function (t) {
    // first index whose start is > t …
    var lo = 0, hi = starts.length;
    while (lo < hi) { var mid = lo + ((hi - lo) >> 1); if (starts[mid] > t) hi = mid; else lo = mid + 1; }
    var i = lo - 1;                          // … so lo - 1 is the LAST slot starting at or before t
    return i >= 0 && t < ends[i] ? i : -1;   // slots are half-open [start, end): t === end is already outside
  });
}
const D2 = bai({
  ten: 'Lab timetable: which slot is running at time t', kho: 'MEDIUM', phut: 20, ham: 'slotOf', kieu: '(int[] starts, int[] ends, int[] times) -> int[]',
  en: `<p>Room AL-L102 has a timetable of non-overlapping slots sorted by start time: slot <code>i</code> runs on the half-open interval <code>[starts[i], ends[i])</code> (minutes since midnight). There can be gaps between slots — breaks, lunch. The door screen receives many timestamps and must show which slot is running.</p>
<p>Write <code>slotOf(starts, ends, times)</code> returning, for each <code>t</code>, the index of the slot that contains <code>t</code>, or <code>-1</code> if the room is free at <code>t</code>.</p>`,
  vi: `<p>Phòng AL-L102 có thời khoá biểu gồm các ca không chồng nhau, sắp theo giờ bắt đầu: ca <code>i</code> chạy trên khoảng nửa mở <code>[starts[i], ends[i])</code> (phút tính từ nửa đêm). Giữa các ca có thể có khoảng trống — giải lao, ăn trưa. Màn hình ở cửa nhận rất nhiều mốc thời gian và phải hiện ca nào đang diễn ra.</p>
<p>Viết <code>slotOf(starts, ends, times)</code> trả về, với mỗi <code>t</code>, chỉ số ca chứa <code>t</code>, hoặc <code>-1</code> nếu phòng trống lúc <code>t</code>.</p>`,
  dauVao: ['starts, ends — same length, starts strictly increasing, starts[i] < ends[i] ≤ starts[i+1]; times — integers.', 'starts, ends — cùng độ dài, starts tăng ngặt, starts[i] < ends[i] ≤ starts[i+1]; times — số nguyên.'],
  dauRa: ['number[] — a slot index or -1 per time.', 'number[] — chỉ số ca hoặc -1 cho mỗi mốc.'],
  rangBuoc: [['0 ≤ slots, times ≤ 200 000; 0 ≤ values ≤ 10⁹.', '0 ≤ số ca, số mốc ≤ 200 000; 0 ≤ giá trị ≤ 10⁹.'], ['Target: O(log n) per time.', 'Mục tiêu: O(log n) mỗi mốc.']],
  goiY: [
    ['Only one slot can contain t: the LAST one that starts at or before t. Any earlier slot has already ended, any later one has not started.', 'Chỉ một ca có thể chứa t: ca CUỐI CÙNG bắt đầu không muộn hơn t. Mọi ca trước đó đã kết thúc, mọi ca sau chưa bắt đầu.'],
    ['"Last start ≤ t" = (first start &gt; t) − 1 — reuse the same first-true template with the predicate <code>starts[mid] &gt; t</code>. Then check <code>t &lt; ends[i]</code> for the gap case.', '"Start cuối ≤ t" = (start đầu tiên &gt; t) − 1 — dùng lại đúng khuôn true-đầu-tiên với mệnh đề <code>starts[mid] &gt; t</code>. Rồi kiểm <code>t &lt; ends[i]</code> cho trường hợp rơi vào khoảng trống.'],
  ],
  loi: [
    ['Treating slots as closed <code>[start, end]</code>: at exactly 09:30 when one class ends and the next starts, the screen shows the class that just finished.', 'Coi ca là đoạn đóng <code>[start, end]</code>: đúng 09:30 khi một ca kết thúc và ca sau bắt đầu, màn hình lại hiện ca vừa xong.'],
    ['Returning the last slot with start ≤ t without checking its end: during lunch the screen claims the morning class is still on.', 'Trả ca cuối có start ≤ t mà không kiểm end: giờ ăn trưa màn hình vẫn báo ca sáng đang học.'],
    ['Writing a second "last true" template with <code>lo = mid</code>: with <code>mid</code> rounded down it loops forever when <code>hi = lo + 1</code>. Derive "last" from "first" instead.', 'Viết thêm khuôn "true cuối" với <code>lo = mid</code>: khi <code>mid</code> làm tròn xuống nó lặp mãi lúc <code>hi = lo + 1</code>. Hãy suy "cuối" từ "đầu".'],
  ],
  gt: ['Starts are sorted, so "starts[i] &gt; t" is false…false true…true; its first true index minus one is the last slot that has started by t. Because slots do not overlap, that slot is the only candidate, and a single comparison with its end decides between "running" and "gap". One binary search per time ⇒ O(q log n), O(1) extra memory. Deriving the "last" answer from the "first" template avoids the classic infinite loop of a hand-written second template.', 'Starts đã sắp, nên "starts[i] &gt; t" là false…false true…true; chỉ số true đầu tiên trừ một là ca cuối đã bắt đầu tính tới t. Vì các ca không chồng nhau, đó là ứng viên duy nhất, và một phép so với end của nó quyết định "đang học" hay "khoảng trống". Mỗi mốc một lần tìm nhị phân ⇒ O(q log n), O(1) bộ nhớ phụ. Suy câu trả lời "cuối" từ khuôn "đầu" tránh được vòng lặp vô hạn kinh điển của khuôn thứ hai viết tay.'],
  kn: ['binary search', 'upper bound', 'intervals'],
  tns: [tn('upper bound', 'cận trên', 'chỉ số đầu tiên có giá trị > x.'), tn('last true', 'true cuối cùng'), tn('half-open interval', 'khoảng nửa mở', '[start, end): gồm start, không gồm end.')],
  dau: `/**
 * starts, ends: number[] — slot i is [starts[i], ends[i]), sorted, non-overlapping
 * times: number[]
 * returns for each t the index of the slot containing t, or -1
 */
function slotOf(starts, ends, times) {
  // Write your solution here
  return times.map(function () { return -1; });
}
`,
  giai: '// Reference solution — last start <= t = (first start > t) - 1, then check the end.\n' + nguon(slotOf),
  cases: [
    { args: [[450, 555, 660, 780], [540, 645, 750, 870], [460, 545, 555, 900]], moTa: ['In a slot, in a break, at a start, after the last slot', 'Trong ca, giờ nghỉ, đúng giờ bắt đầu, sau ca cuối'] },
    { args: [[450, 540], [540, 630], [540]], moTa: ['Back-to-back: at 540 the second slot is running', 'Nối tiếp: lúc 540 là ca thứ hai'] },
    { args: [[], [], [100]], an: true },
    { args: [[100], [200], [99, 100, 199, 200]], an: true },
    { args: [[0, 10, 20, 30], [5, 15, 25, 35], [4, 5, 9, 10, 34, 35, -1]], an: true },
    { args: [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [3, 1, 5, 6]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 slots × 200 000 timestamps (a linear scan per timestamp times out)', 'Hiệu năng: 200 000 ca × 200 000 mốc (quét tuyến tính mỗi mốc hết giờ)'],
    than: 'var n = 200000, s = new Array(n), e = new Array(n), x = 0; for (var i = 0; i < n; i++) { x += R(5); s[i] = x; x += 1 + R(10); e[i] = x; } var q = new Array(n); for (var j = 0; j < n; j++) q[j] = R(x + 10); var r = slotOf(s, e, q), free = 0, sum = 0; for (var k = 0; k < n; k++) { if (r[k] < 0) free++; else sum += r[k]; } return { free: free, sumOfIndexes: sum };',
  }],
  saiMau: [
    { ten: ['O(n·q): scan the slots for each timestamp', 'O(n·q): quét các ca cho mỗi mốc'], chiHieuNang: true, ma: 'function slotOf(starts, ends, times) {\n  return times.map(function (t) { for (var i = 0; i < starts.length; i++) if (starts[i] <= t && t < ends[i]) return i; return -1; });\n}\n' },
    { ten: ['Closed intervals [start, end]', 'Đoạn đóng [start, end]'], ma: 'function slotOf(starts, ends, times) {\n  return times.map(function (t) { var lo = 0, hi = starts.length; while (lo < hi) { var m = (lo + hi) >> 1; if (ends[m] >= t) hi = m; else lo = m + 1; } return lo < starts.length && starts[lo] <= t ? lo : -1; });\n}\n' },
  ],
});

/* ── 3. Tìm nhị phân trên mảng tiền tố: ngày đầu tiên vượt hạn mức lưu trữ ── */
function firstDayOver(dailyMB, quotas) {
  var pre = new Array(dailyMB.length), run = 0;
  for (var i = 0; i < dailyMB.length; i++) { run += dailyMB[i]; pre[i] = run; } // usage never decreases ⇒ pre is sorted
  return quotas.map(function (q) {
    var lo = 0, hi = pre.length;
    while (lo < hi) { var mid = lo + ((hi - lo) >> 1); if (pre[mid] > q) hi = mid; else lo = mid + 1; } // first day strictly OVER
    return lo < pre.length ? lo : -1;
  });
}
const D3 = bai({
  ten: 'Cloud drive: the first day a quota is exceeded', kho: 'MEDIUM', phut: 20, ham: 'firstDayOver', kieu: '(int[] dailyMB, int[] quotas) -> int[]',
  en: `<p>A student club shares one cloud drive. Nothing is ever deleted, and <code>dailyMB[d]</code> is how many MB were uploaded on day <code>d</code> (possibly 0). The admin compares several storage plans: for a plan with quota <code>q</code> MB, on which day does the total usage first go <b>strictly over</b> <code>q</code>?</p>
<p>Write <code>firstDayOver(dailyMB, quotas)</code> returning, for each quota, the first day index <code>d</code> with <code>dailyMB[0] + … + dailyMB[d] &gt; q</code>, or <code>-1</code> if usage never exceeds it.</p>`,
  vi: `<p>Một câu lạc bộ sinh viên dùng chung một ổ đám mây. Không bao giờ xoá gì, và <code>dailyMB[d]</code> là số MB được tải lên ở ngày <code>d</code> (có thể bằng 0). Quản trị viên so vài gói lưu trữ: với gói hạn mức <code>q</code> MB, ngày nào tổng dung lượng lần đầu <b>vượt hẳn</b> <code>q</code>?</p>
<p>Viết <code>firstDayOver(dailyMB, quotas)</code> trả về, với mỗi hạn mức, chỉ số ngày đầu tiên <code>d</code> có <code>dailyMB[0] + … + dailyMB[d] &gt; q</code>, hoặc <code>-1</code> nếu không bao giờ vượt.</p>`,
  dauVao: ['dailyMB — non-negative integers; quotas — non-negative integers.', 'dailyMB — số nguyên không âm; quotas — số nguyên không âm.'],
  dauRa: ['number[] — a day index or -1 per quota.', 'number[] — chỉ số ngày hoặc -1 cho mỗi hạn mức.'],
  rangBuoc: [['0 ≤ days, quotas ≤ 200 000; 0 ≤ dailyMB[d] ≤ 10⁴; 0 ≤ q ≤ 2·10⁹.', '0 ≤ số ngày, số hạn mức ≤ 200 000; 0 ≤ dailyMB[d] ≤ 10⁴; 0 ≤ q ≤ 2·10⁹.'], ['Target: O(n + q log n).', 'Mục tiêu: O(n + q log n).']],
  goiY: [
    ['The array itself is not sorted, but the running total is — uploads are never negative. Precompute the prefix sums once.', 'Bản thân mảng không sắp, nhưng tổng tích luỹ thì có — lượng tải lên không bao giờ âm. Tính mảng tổng tiền tố một lần.'],
    ['Now each quota is a "first true" search on the prefix array with the predicate <code>pre[d] &gt; q</code> (strictly over).', 'Giờ mỗi hạn mức là một phép tìm "true đầu tiên" trên mảng tiền tố với mệnh đề <code>pre[d] &gt; q</code> (vượt hẳn).'],
  ],
  loi: [
    ['Binary-searching <code>dailyMB</code> directly: it is not sorted, so the answer is garbage.', 'Tìm nhị phân thẳng trên <code>dailyMB</code>: mảng không sắp, nên kết quả là rác.'],
    ['Using <code>&gt;=</code>: reaching exactly the quota is still within the plan.', 'Dùng <code>&gt;=</code>: chạm đúng hạn mức vẫn nằm trong gói.'],
    ['Re-adding the days for every quota: O(n·q) — the 200 000 × 200 000 check times out.', 'Cộng lại các ngày cho mỗi hạn mức: O(n·q) — kiểm 200 000 × 200 000 hết giờ.'],
  ],
  gt: ['Non-negative daily uploads make the prefix sums non-decreasing, which is exactly what binary search needs: "pre[d] &gt; q" is false…false true…true. Building the prefix array is O(n); each quota is then one O(log n) search ⇒ O(n + q log n) time, O(n) memory. Zero-upload days create equal neighbours in the prefix array, which the first-true template handles without any special case.', 'Lượng tải mỗi ngày không âm làm tổng tiền tố không giảm, đúng điều tìm nhị phân cần: "pre[d] &gt; q" là false…false true…true. Dựng mảng tiền tố O(n); mỗi hạn mức là một lần tìm O(log n) ⇒ O(n + q log n) thời gian, O(n) bộ nhớ. Những ngày không tải gì tạo ra các phần tử bằng nhau liền kề trong mảng tiền tố, khuôn true-đầu-tiên xử lý chúng không cần trường hợp đặc biệt.'],
  kn: ['binary search', 'prefix sum'],
  tns: [tn('prefix sum', 'tổng tiền tố'), tn('monotonic', 'đơn điệu', 'không giảm (hoặc không tăng) dọc theo mảng.'), tn('quota', 'hạn mức')],
  dau: `/**
 * dailyMB: number[] (>= 0), quotas: number[]
 * returns for each quota the first day where the running total is > quota, or -1
 */
function firstDayOver(dailyMB, quotas) {
  // Write your solution here
  return quotas.map(function () { return -1; });
}
`,
  giai: '// Reference solution — prefix sums are sorted ⇒ first-true binary search per quota.\n' + nguon(firstDayOver),
  cases: [
    { args: [[300, 0, 500, 200, 0, 1000], [700, 799, 1000, 5000]] },
    { args: [[100, 100], [200, 199]], moTa: ['Reaching the quota exactly is not over', 'Chạm đúng hạn mức chưa phải vượt'] },
    { args: [[], [0]], an: true },
    { args: [[0, 0, 5], [0, 4, 5]], an: true },
    { args: [[7], [6, 7, 0]], an: true },
    { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [10, 15, 54, 55, 1]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days × 200 000 quotas (re-adding per quota is O(n·q))', 'Hiệu năng: 200 000 ngày × 200 000 hạn mức (cộng lại cho mỗi hạn mức là O(n·q))'],
    than: 'var n = 200000, d = new Array(n), q = new Array(n); for (var i = 0; i < n; i++) d[i] = R(4) ? R(10001) : 0; for (var j = 0; j < n; j++) q[j] = R(1100000000); var r = firstDayOver(d, q), never = 0, s = 0; for (var k = 0; k < n; k++) { if (r[k] < 0) never++; else s += r[k]; } return { never: never, sumOfDays: s };',
  }],
  saiMau: [
    { ten: ['O(n·q): add the days up again for every quota', 'O(n·q): cộng lại các ngày cho mỗi hạn mức'], chiHieuNang: true, ma: 'function firstDayOver(dailyMB, quotas) {\n  return quotas.map(function (q) { var s = 0; for (var d = 0; d < dailyMB.length; d++) { s += dailyMB[d]; if (s > q) return d; } return -1; });\n}\n' },
    { ten: ['Uses >= (reaching the quota counts as over)', 'Dùng >= (chạm hạn mức bị tính là vượt)'], ma: 'function firstDayOver(dailyMB, quotas) {\n  var p = [], s = 0; for (var x of dailyMB) { s += x; p.push(s); }\n  return quotas.map(function (q) { var lo = 0, hi = p.length; while (lo < hi) { var m = (lo + hi) >> 1; if (p[m] >= q) hi = m; else lo = m + 1; } return lo < p.length ? lo : -1; });\n}\n' },
  ],
});

/* ── 4. Tìm nhị phân trên vị trí cửa sổ: k mốc log gần thời điểm sự cố nhất ── */
function closestWindow(a, k, t) {
  // the answer is a window a[lo .. lo+k-1]; search its START in [0, n-k]
  var lo = 0, hi = a.length - k;
  while (lo < hi) {
    var mid = lo + ((hi - lo) >> 1);
    // compare the element just left of the window's right side with the one just past it:
    // if a[mid] is farther from t than a[mid+k], the window must start after mid (ties keep the smaller value ⇒ strict >)
    if (t - a[mid] > a[mid + k] - t) lo = mid + 1;
    else hi = mid;
  }
  return a.slice(lo, lo + k);
}
function nearestLogs(times, k, incidents) {
  return incidents.map(function (t) { return closestWindow(times, k, t); });
}
const D4 = bai({
  ten: 'Incident review: the k log entries nearest to the alert', kho: 'HARD', phut: 30, ham: 'nearestLogs', kieu: '(int[] times, int k, int[] incidents) -> int[][]',
  en: `<p>When the monitoring system fires an alert at time <code>t</code>, the on-call dashboard shows the <code>k</code> log entries whose timestamps are <b>closest</b> to <code>t</code>. <code>times</code> is sorted ascending (it may contain duplicates). Distance is <code>|times[i] − t|</code>; when two entries are equally close, the <b>earlier</b> (smaller) one wins.</p>
<p>Write <code>nearestLogs(times, k, incidents)</code> returning, for each incident time, the chosen <code>k</code> timestamps in ascending order. It is guaranteed that <code>1 ≤ k ≤ times.length</code>.</p>`,
  vi: `<p>Khi hệ thống giám sát báo động ở thời điểm <code>t</code>, bảng trực hiện <code>k</code> dòng log có mốc thời gian <b>gần</b> <code>t</code> nhất. <code>times</code> đã sắp tăng dần (có thể trùng). Khoảng cách là <code>|times[i] − t|</code>; khi hai dòng gần như nhau, dòng <b>sớm hơn</b> (nhỏ hơn) thắng.</p>
<p>Viết <code>nearestLogs(times, k, incidents)</code> trả về, với mỗi thời điểm sự cố, <code>k</code> mốc được chọn theo thứ tự tăng dần. Bảo đảm <code>1 ≤ k ≤ times.length</code>.</p>`,
  dauVao: ['times — sorted integers; k — 1 ≤ k ≤ n; incidents — integers (may lie outside the log range).', 'times — số nguyên đã sắp; k — 1 ≤ k ≤ n; incidents — số nguyên (có thể nằm ngoài khoảng log).'],
  dauRa: ['number[][] — k timestamps per incident, ascending.', 'number[][] — k mốc cho mỗi sự cố, tăng dần.'],
  rangBuoc: [['1 ≤ n ≤ 200 000; 1 ≤ k ≤ n; 0 ≤ incidents ≤ 100 000.', '1 ≤ n ≤ 200 000; 1 ≤ k ≤ n; 0 ≤ số sự cố ≤ 100 000.'], ['Target: O(log(n − k) + k) per incident.', 'Mục tiêu: O(log(n − k) + k) mỗi sự cố.']],
  goiY: [
    ['The answer is always a contiguous window <code>times[s .. s+k−1]</code> of the sorted array. So you only need its start <code>s</code>, which lies in <code>[0, n − k]</code>.', 'Đáp án luôn là một cửa sổ liền nhau <code>times[s .. s+k−1]</code> của mảng đã sắp. Nên chỉ cần điểm bắt đầu <code>s</code>, nằm trong <code>[0, n − k]</code>.'],
    ['For a candidate start <code>mid</code> compare <code>times[mid]</code> (would be dropped if we slide right) with <code>times[mid + k]</code> (would be added). If <code>t − times[mid] &gt; times[mid + k] − t</code>, sliding right is better ⇒ <code>lo = mid + 1</code>; otherwise <code>hi = mid</code>. Do not use <code>Math.abs</code> here — the signed form also handles t outside the window and duplicates.', 'Với điểm bắt đầu thử <code>mid</code>, so <code>times[mid]</code> (sẽ bị bỏ nếu trượt sang phải) với <code>times[mid + k]</code> (sẽ được thêm). Nếu <code>t − times[mid] &gt; times[mid + k] − t</code>, trượt phải tốt hơn ⇒ <code>lo = mid + 1</code>; ngược lại <code>hi = mid</code>. Đừng dùng <code>Math.abs</code> ở đây — dạng có dấu xử lý được cả t nằm ngoài cửa sổ lẫn giá trị trùng.'],
  ],
  loi: [
    ['Breaking ties the wrong way (<code>&gt;=</code>): for times <code>[1, 2, 3, 4, 5]</code>, k = 2, t = 3 you return <code>[3, 4]</code> instead of <code>[2, 3]</code>.', 'Phá hoà sai chiều (<code>&gt;=</code>): với times <code>[1, 2, 3, 4, 5]</code>, k = 2, t = 3 ra <code>[3, 4]</code> thay vì <code>[2, 3]</code>.'],
    ['Comparing with <code>Math.abs(times[mid] − t) &gt; Math.abs(times[mid+k] − t)</code>: with duplicates like <code>[1, 1, 2, 2, 2, 2, 2, 3, 3]</code>, k = 3, t = 3 the window can stop in the wrong place.', 'So bằng <code>Math.abs(times[mid] − t) &gt; Math.abs(times[mid+k] − t)</code>: với giá trị trùng như <code>[1, 1, 2, 2, 2, 2, 2, 3, 3]</code>, k = 3, t = 3 cửa sổ có thể dừng sai chỗ.'],
    ['Shrinking a window from both ends (or sorting by distance) for every incident: O(n) or O(n log n) per incident — the 100 000-incident check times out.', 'Thu cửa sổ từ hai đầu (hoặc sắp theo khoảng cách) cho mỗi sự cố: O(n) hoặc O(n log n) mỗi sự cố — kiểm 100 000 sự cố hết giờ.'],
  ],
  gt: ['Let f(s) = "window starting at s+1 is at least as good as window starting at s", i.e. <code>t − a[s] &gt; a[s+k] − t</code>. Because the array is sorted, f is true…true false…false along s (once the dropped element is no farther than the added one, it stays so for every later start), so the best start is the first s where f is false — a first-true search on the negation, over <code>[0, n−k]</code>. Strict <code>&gt;</code> keeps the left (smaller) element on ties. O(log(n−k)) to find the start plus O(k) to copy the window per incident; the brute force that shrinks from both ends costs O(n − k) per incident.', 'Gọi f(s) = "cửa sổ bắt đầu ở s+1 tốt ít nhất bằng cửa sổ bắt đầu ở s", tức <code>t − a[s] &gt; a[s+k] − t</code>. Vì mảng đã sắp, f là true…true false…false theo s (một khi phần tử bị bỏ không xa hơn phần tử được thêm thì điều đó còn đúng với mọi điểm bắt đầu sau), nên điểm bắt đầu tốt nhất là s đầu tiên mà f sai — một phép tìm true-đầu-tiên trên mệnh đề phủ định, trên <code>[0, n−k]</code>. Dấu <code>&gt;</code> ngặt giữ phần tử bên trái (nhỏ hơn) khi hoà. O(log(n−k)) để tìm điểm bắt đầu cộng O(k) để chép cửa sổ mỗi sự cố; vét cạn thu từ hai đầu tốn O(n − k) mỗi sự cố.'],
  kn: ['binary search', 'search on window start'],
  tns: [tn('window start', 'điểm bắt đầu cửa sổ'), tn('tie-breaking', 'phá hoà'), tn('contiguous', 'liền nhau'), tn('search space', 'không gian tìm kiếm', 'tập giá trị mà phép tìm nhị phân chạy trên đó (ở đây là [0, n−k]).')],
  dau: `/**
 * times: number[] (sorted), k: number, incidents: number[]
 * returns for each incident the k closest timestamps, ascending (ties -> the smaller one)
 */
function nearestLogs(times, k, incidents) {
  // Write your solution here
  return incidents.map(function () { return times.slice(0, k); });
}
`,
  giai: '// Reference solution — binary search on the START of the k-window over [0, n - k].\n' + nguon(closestWindow, nearestLogs),
  cases: [
    { args: [[100, 140, 150, 152, 190, 300], 3, [151, 0, 1000]] },
    { args: [[1, 2, 3, 4, 5], 2, [3]], moTa: ['Tie: 2 and 4 are equally close ⇒ keep 2', 'Hoà: 2 và 4 gần như nhau ⇒ giữ 2'] },
    { args: [[10], 1, [5, 10, 15]], an: true },
    { args: [[1, 1, 2, 2, 2, 2, 2, 3, 3], 3, [3, 1, 2]], an: true, moTa: ['Duplicates', 'Giá trị trùng'] },
    { args: [[1, 3, 5, 7, 9], 5, [4]], an: true, moTa: ['k = n', 'k = n'] },
    { args: [[0, 10, 20, 30, 40], 2, [15, 25, 35, -5, 45]], an: true },
    { args: [[1, 2, 3, 4, 5], 4, [-1, 6]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 timestamps, k = 5, 100 000 incidents (shrinking from both ends is O(n) per incident)', 'Hiệu năng: 200 000 mốc, k = 5, 100 000 sự cố (thu từ hai đầu là O(n) mỗi sự cố)'],
    than: 'var n = 200000, a = new Array(n), x = 0; for (var i = 0; i < n; i++) { x += R(7); a[i] = x; } var q = new Array(100000); for (var j = 0; j < q.length; j++) q[j] = R(x + 50) - 25; var r = nearestLogs(a, 5, q), s = 0; for (var k = 0; k < r.length; k++) s = (s + r[k][0] * 7 + r[k][4]) % 1000000007; return { answers: r.length, checksum: s, first: r[0] };',
  }],
  saiMau: [
    { ten: ['O(n) per incident: shrink the window from both ends', 'O(n) mỗi sự cố: thu cửa sổ từ hai đầu'], chiHieuNang: true, ma: 'function nearestLogs(times, k, incidents) {\n  return incidents.map(function (t) { var lo = 0, hi = times.length - 1; while (hi - lo + 1 > k) { if (t - times[lo] > times[hi] - t) lo++; else hi--; } return times.slice(lo, hi + 1); });\n}\n' },
    { ten: ['Compares Math.abs distances (breaks on duplicates)', 'So khoảng cách bằng Math.abs (hỏng khi có giá trị trùng)'], ma: 'function nearestLogs(times, k, incidents) {\n  return incidents.map(function (t) { var lo = 0, hi = times.length - k; while (lo < hi) { var m = (lo + hi) >> 1; if (Math.abs(t - times[m]) > Math.abs(times[m + k] - t)) lo = m + 1; else hi = m; } return times.slice(lo, lo + k); });\n}\n' },
    { ten: ['Ties go to the later timestamp (>=)', 'Hoà thì chọn mốc muộn hơn (>=)'], ma: 'function nearestLogs(times, k, incidents) {\n  return incidents.map(function (t) { var lo = 0, hi = times.length - k; while (lo < hi) { var m = (lo + hi) >> 1; if (t - times[m] >= times[m + k] - t) lo = m + 1; else hi = m; } return times.slice(lo, lo + k); });\n}\n' },
  ],
});

/* ── 5 (đợt 2). Vị trí đầu và cuối của một giá trị — hai lần "T đầu tiên" ── */
function scoreRange(scores, s) {
  function firstAtLeast(x) { // first index with scores[i] >= x (scores.length if none)
    var lo = 0, hi = scores.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (scores[mid] >= x) hi = mid; else lo = mid + 1; }
    return lo;
  }
  var first = firstAtLeast(s);
  if (first === scores.length || scores[first] !== s) return [-1, -1];
  return [first, firstAtLeast(s + 1) - 1]; // integer scores ⇒ "first ≥ s + 1" is one past the last s
}
const D5 = bai({
  ten: 'Exam rank list: where does a score start and end?', kho: 'EASY', phut: 15, ham: 'scoreRange',
  kieu: { args: ['int[]', 'int'], ra: 'int[]' },
  en: `<p>The exam office publishes all scores of a course in <b>non-decreasing</b> order (<code>scores</code>, integers 0 … 100, duplicates allowed). A student who scored <code>s</code> wants to know the block of positions holding that score — the first and the last index.</p>
<p>Write <code>scoreRange(scores, s)</code> returning <code>[first, last]</code>, or <code>[-1, -1]</code> if nobody scored <code>s</code>.</p>
<p>Equivalent LeetCode pattern: <i>Find First and Last Position of Element in Sorted Array</i>. The large check asks 200 000 questions on a list of a million scores with long runs of equal values — a linear scan, or one binary search followed by walking outwards, is too slow.</p>`,
  vi: `<p>Phòng khảo thí công bố mọi điểm của một môn theo thứ tự <b>không giảm</b> (<code>scores</code>, số nguyên 0 … 100, có thể trùng). Một sinh viên được <code>s</code> điểm muốn biết khối vị trí mang điểm đó — chỉ số đầu và chỉ số cuối.</p>
<p>Viết <code>scoreRange(scores, s)</code> trả về <code>[first, last]</code>, hoặc <code>[-1, -1]</code> nếu không ai được <code>s</code>.</p>
<p>Tương đương dạng LeetCode: <i>Find First and Last Position of Element in Sorted Array</i>. Kiểm lớn hỏi 200 000 câu trên danh sách một triệu điểm có những dải dài giá trị bằng nhau — quét tuyến tính, hoặc một lần tìm nhị phân rồi lan ra hai bên, đều quá chậm.</p>`,
  dauVao: ['scores — sorted non-decreasing integers; s — an integer.', 'scores — số nguyên đã sắp không giảm; s — một số nguyên.'],
  dauRa: ['[first, last] or [-1, -1].', '[first, last] hoặc [-1, -1].'],
  rangBuoc: [['0 ≤ n ≤ 10⁶; 0 ≤ scores[i], s ≤ 100.', '0 ≤ n ≤ 10⁶; 0 ≤ scores[i], s ≤ 100.'], ['Target O(log n) per call.', 'Mục tiêu O(log n) mỗi lời gọi.']],
  goiY: [
    ['Use the lesson\'s template "first index where <code>scores[i] ≥ x</code> is true". With x = s it gives the first position of s (check that it really holds s).', 'Dùng khuôn của bài "chỉ số đầu tiên mà <code>scores[i] ≥ x</code> đúng". Với x = s nó cho vị trí đầu của s (kiểm rằng ở đó đúng là s).'],
    ['The last position of s is one before the first position of a score ≥ s + 1 — the same template again.', 'Vị trí cuối của s nằm ngay trước vị trí đầu của điểm ≥ s + 1 — lại đúng khuôn đó.'],
  ],
  loi: [
    ['Finding one occurrence and walking left/right: O(n) when one score fills most of the list.', 'Tìm một vị trí rồi đi sang trái/phải: O(n) khi một mức điểm chiếm gần hết danh sách.'],
    ['Not checking <code>scores[first] === s</code>: for a missing score the template still returns an index (where s would be inserted).', 'Không kiểm <code>scores[first] === s</code>: với điểm không có, khuôn vẫn trả một chỉ số (chỗ s sẽ được chèn vào).'],
    ['Using <code>hi = n − 1</code> with <code>while (lo &lt; hi)</code>: "not found at the end" can no longer be represented and the last element is never rejected.', 'Dùng <code>hi = n − 1</code> với <code>while (lo &lt; hi)</code>: không còn cách biểu diễn "không thấy ở cuối" và phần tử cuối không bao giờ bị loại.'],
  ],
  gt: ['On a sorted list the predicate "scores[i] ≥ x" is false…false true…true, so the first-true search returns the boundary in O(log n). first = boundary for s; the block of s ends right before the boundary for s + 1 (scores are integers, so nothing lies strictly between s and s + 1). If the first boundary is the end of the list or holds a bigger score, s is absent. Two searches ⇒ O(log n) per call, O(1) memory — 200 000 calls on 10⁶ items is about 8·10⁶ steps.', 'Trên danh sách đã sắp, mệnh đề "scores[i] ≥ x" có dạng sai…sai đúng…đúng, nên tìm "đúng đầu tiên" trả ranh giới trong O(log n). first = ranh giới của s; khối của s kết thúc ngay trước ranh giới của s + 1 (điểm là số nguyên, không có gì nằm giữa s và s + 1). Nếu ranh giới đầu là cuối danh sách hoặc mang điểm lớn hơn thì s không có. Hai lần tìm ⇒ O(log n) mỗi lời gọi, O(1) bộ nhớ — 200 000 lời gọi trên 10⁶ phần tử là khoảng 8·10⁶ bước.'],
  kn: ['binary search', 'lower bound', 'upper bound'],
  tns: [tn('lower bound', 'cận dưới (vị trí đầu ≥ x)'), tn('upper bound', 'cận trên (vị trí đầu > x)'), tn('predicate', 'mệnh đề'), tn('duplicates', 'phần tử trùng')],
  dau: `/**
 * scores: number[] sorted non-decreasing, s: number
 * returns [first index of s, last index of s] or [-1, -1]
 */
function scoreRange(scores, s) {
  // Write your solution here
  return [scores.indexOf(s), scores.indexOf(s)];
}
`,
  giai: '// Reference solution — two "first index with scores[i] >= x" searches: x = s and x = s + 1.\n' + nguon(scoreRange),
  cases: [
    { args: [[5, 7, 7, 8, 8, 8, 10], 8], moTa: ['8 occupies positions 3 … 5', '8 nằm ở vị trí 3 … 5'] },
    { args: [[5, 7, 7, 8, 8, 8, 10], 6], moTa: ['Missing score ⇒ [-1, -1]', 'Không có điểm ⇒ [-1, -1]'] },
    { args: [[], 0], moTa: ['Empty list', 'Danh sách rỗng'] },
    { args: [[3], 3], an: true },
    { args: [[2, 2, 2, 2], 2], an: true, moTa: ['Everyone has the same score', 'Ai cũng cùng điểm'] },
    { args: [[1, 2, 3], 4], an: true, moTa: ['Above every score', 'Lớn hơn mọi điểm'] },
    { args: [[1, 2, 3], 0], an: true, moTa: ['Below every score', 'Nhỏ hơn mọi điểm'] },
    { args: [[0, 0, 1, 5, 5, 9, 100, 100], 100], an: true },
  ],
  perf: [{
    moTa: ['Performance: 10⁶ scores in 11 long runs, 200 000 queries (linear scan or walking outwards ⇒ times out)', 'Hiệu năng: 10⁶ điểm thành 11 dải dài, 200 000 câu hỏi (quét tuyến tính hoặc lan ra hai bên ⇒ hết giờ)'],
    than: 'var a = new Array(1000000); for (var i = 0; i < a.length; i++) a[i] = Math.floor(i / 100000) * 10; var t = 0; for (var q = 0; q < 200000; q++) { var r = scoreRange(a, R(11) * 10 + (R(5) ? 0 : 5)); t += r[0] * 3 + r[1]; } return t;',
  }],
  saiMau: [
    { ten: ['One binary search, then walk outwards', 'Một lần tìm nhị phân rồi lan ra hai bên'], chiHieuNang: true, ma: 'function scoreRange(scores, s) {\n  var lo = 0, hi = scores.length - 1, at = -1;\n  while (lo <= hi) { var m = (lo + hi) >> 1; if (scores[m] === s) { at = m; break; } if (scores[m] < s) lo = m + 1; else hi = m - 1; }\n  if (at < 0) return [-1, -1];\n  var f = at, l = at; while (f > 0 && scores[f - 1] === s) f--; while (l + 1 < scores.length && scores[l + 1] === s) l++;\n  return [f, l];\n}\n' },
    { ten: ['Linear scan', 'Quét tuyến tính'], chiHieuNang: true, ma: 'function scoreRange(scores, s) {\n  return [scores.indexOf(s), scores.lastIndexOf(s)];\n}\n' },
    { ten: ['Missing score not detected', 'Không phát hiện điểm vắng mặt'], ma: 'function scoreRange(scores, s) {\n  function f(x) { var lo = 0, hi = scores.length; while (lo < hi) { var m = (lo + hi) >> 1; if (scores[m] >= x) hi = m; else lo = m + 1; } return lo; }\n  return [f(s), f(s + 1) - 1];\n}\n' },
  ],
});

/* ── 6 (đợt 2). Tìm đỉnh: tìm nhị phân trên "độ dốc" — nhiều đáp án đúng ⇒ kiểm bằng hàm soát ── */
function findPeakHour(visits) {
  var lo = 0, hi = visits.length - 1;
  while (lo < hi) {
    var mid = (lo + hi) >> 1;
    if (visits[mid] > visits[mid + 1]) hi = mid; // going down after mid ⇒ a peak at mid or to its left
    else lo = mid + 1;                            // going up ⇒ a peak strictly to the right
  }
  return lo; // lo === hi: the slope changes from up to down here (or it is an end)
}
const PK = (arr, hien) => ({
  goi: `(function (a) { var i = findPeakHour(a); return typeof i === "number" && i >= 0 && i < a.length && (i === 0 || a[i - 1] < a[i]) && (i === a.length - 1 || a[i + 1] < a[i]); })(${typeof arr === 'string' ? arr : JSON.stringify(arr)})`,
  hien: `findPeakHour(${hien || JSON.stringify(arr)}) → is the returned index a peak?`,
});
const D6 = bai({
  ten: 'Library gate counter: find any peak hour', kho: 'MEDIUM', phut: 20, ham: 'findPeakHour',
  kieu: { args: ['int[]'], ra: 'int' },
  en: `<p>The library gate counts visitors per time slot: <code>visits[i]</code>. Neighbouring slots never have the same count. A slot is a <b>peak</b> if it is strictly larger than each neighbour that exists (the first and last slots have only one neighbour; a single slot is a peak).</p>
<p>Write <code>findPeakHour(visits)</code> returning the index of <b>any</b> peak. Several answers can be correct, so every check verifies that the index you return is a peak.</p>
<p>Equivalent LeetCode pattern: <i>Find Peak Element</i> — binary search without a sorted array: the "slope" at mid tells you which side surely holds a peak. The large check asks 2 000 times on two million slots: a linear scan is too slow.</p>`,
  vi: `<p>Cổng thư viện đếm lượt người theo từng khung giờ: <code>visits[i]</code>. Hai khung kề nhau không bao giờ có cùng số đếm. Một khung là <b>đỉnh</b> nếu nó lớn hơn hẳn mỗi khung kề có tồn tại (khung đầu và cuối chỉ có một khung kề; một khung duy nhất là đỉnh).</p>
<p>Viết <code>findPeakHour(visits)</code> trả về chỉ số của <b>một</b> đỉnh bất kỳ. Có thể có nhiều đáp án đúng, nên mỗi kiểm soát xem chỉ số bạn trả có phải đỉnh không.</p>
<p>Tương đương dạng LeetCode: <i>Find Peak Element</i> — tìm nhị phân mà không cần mảng đã sắp: "độ dốc" tại mid cho biết phía nào chắc chắn có đỉnh. Kiểm lớn hỏi 2 000 lần trên hai triệu khung: quét tuyến tính quá chậm.</p>`,
  dauVao: ['visits — non-empty array of integers, adjacent values distinct.', 'visits — mảng số nguyên không rỗng, hai giá trị kề nhau khác nhau.'],
  dauRa: ['number — the index of a peak.', 'number — chỉ số của một đỉnh.'],
  rangBuoc: [['1 ≤ n ≤ 2·10⁶.', '1 ≤ n ≤ 2·10⁶.'], ['Target O(log n).', 'Mục tiêu O(log n).']],
  goiY: [
    ['Compare <code>visits[mid]</code> with <code>visits[mid + 1]</code>. If it goes up, climbing to the right must reach a peak (the array ends eventually); if it goes down, mid or something to its left is a peak.', 'So <code>visits[mid]</code> với <code>visits[mid + 1]</code>. Nếu đang lên, cứ leo sang phải ắt gặp đỉnh (mảng phải kết thúc); nếu đang xuống, mid hoặc thứ gì bên trái nó là đỉnh.'],
    ['Keep the invariant "there is a peak in [lo, hi]" and shrink with <code>lo = mid + 1</code> or <code>hi = mid</code> until lo === hi.', 'Giữ bất biến "có một đỉnh trong [lo, hi]" và thu hẹp bằng <code>lo = mid + 1</code> hoặc <code>hi = mid</code> tới khi lo === hi.'],
  ],
  loi: [
    ['Returning the index of the maximum: always correct, but O(n) per call — the large check times out.', 'Trả chỉ số của giá trị lớn nhất: luôn đúng, nhưng O(n) mỗi lời gọi — kiểm lớn hết giờ.'],
    ['Comparing with <code>visits[mid − 1]</code> and moving <code>hi = mid − 1</code>: the peak can be skipped (and mid − 1 can be −1).', 'So với <code>visits[mid − 1]</code> rồi đặt <code>hi = mid − 1</code>: có thể nhảy qua mất đỉnh (và mid − 1 có thể là −1).'],
    ['Forgetting the ends: index 0 is a peak if <code>visits[0] &gt; visits[1]</code>, even though it has no left neighbour.', 'Quên hai đầu: chỉ số 0 là đỉnh nếu <code>visits[0] &gt; visits[1]</code>, dù nó không có hàng xóm trái.'],
  ],
  gt: ['Invariant: [lo, hi] contains a peak, and visits[lo − 1] &lt; visits[lo] (or lo = 0), visits[hi] &gt; visits[hi + 1] (or hi = n − 1). If visits[mid] &gt; visits[mid + 1], [lo, mid] keeps the invariant with the right "wall" at mid; otherwise [mid + 1, hi] keeps it with the left wall at mid. A range whose left side rises into it and whose right side falls out of it always contains a peak (its maximum is one). When lo === hi both walls hold, so lo is a peak. O(log n) per call, O(1) memory.', 'Bất biến: [lo, hi] chứa một đỉnh, và visits[lo − 1] &lt; visits[lo] (hoặc lo = 0), visits[hi] &gt; visits[hi + 1] (hoặc hi = n − 1). Nếu visits[mid] &gt; visits[mid + 1], [lo, mid] giữ bất biến với "bức tường" phải tại mid; ngược lại [mid + 1, hi] giữ nó với bức tường trái tại mid. Một khoảng mà bên trái đi lên vào nó và bên phải đi xuống ra khỏi nó luôn chứa một đỉnh (giá trị lớn nhất của nó là một đỉnh). Khi lo === hi cả hai bức tường đều đúng, nên lo là đỉnh. O(log n) mỗi lời gọi, O(1) bộ nhớ.'],
  kn: ['binary search', 'invariant', 'peak finding'],
  tns: [tn('peak', 'đỉnh'), tn('slope', 'độ dốc'), tn('invariant', 'bất biến'), tn('multiple valid answers', 'nhiều đáp án hợp lệ')],
  dau: `/**
 * visits: number[] (adjacent values differ)
 * returns the index of any peak (strictly greater than its existing neighbours)
 */
function findPeakHour(visits) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — binary search on the slope: down after mid ⇒ go left (keep mid), up ⇒ go right.\n' + nguon(findPeakHour),
  vdGt: ['The check calls your function and returns true when the index is a peak; [1, 3, 2] has exactly one peak, index 1.', 'Kiểm gọi hàm của bạn và trả true khi chỉ số là đỉnh; [1, 3, 2] có đúng một đỉnh, chỉ số 1.'],
  cases: [
    { ...PK([1, 3, 2]), moTa: ['[1, 3, 2] ⇒ 1', '[1, 3, 2] ⇒ 1'] },
    { ...PK([1, 2, 1, 3, 5, 6, 4]), moTa: ['Two peaks — either index 1 or 5 is accepted', 'Hai đỉnh — chỉ số 1 hay 5 đều được'] },
    { ...PK([7]), moTa: ['A single slot is a peak', 'Một khung duy nhất là đỉnh'] },
    { ...PK([1, 2, 3, 4, 5]), an: true, moTa: ['Rising all day ⇒ the last slot', 'Tăng cả ngày ⇒ khung cuối'] },
    { ...PK([9, 7, 5, 3]), an: true },
    { ...PK([2, 1]), an: true },
    { ...PK([1, 5, 1, 5, 1, 5, 1]), an: true },
    { ...PK([0, 10, 20, 30, 25, 40, 50, 60, 70, 65]), an: true },
  ],
  perf: [{
    moTa: ['Performance: 2 000 queries on 2 000 000 slots rising then falling (a linear scan ⇒ 4·10⁹ steps)', 'Hiệu năng: 2 000 câu hỏi trên 2 000 000 khung tăng rồi giảm (quét tuyến tính ⇒ 4·10⁹ bước)'],
    than: 'var n = 2000000, top = 1500000 + R(1000), a = new Array(n); for (var i = 0; i < n; i++) a[i] = i <= top ? i : 2 * top - i; var ok = 0; for (var q = 0; q < 2000; q++) { var p = findPeakHour(a); if (p === top) ok++; } return ok;',
  }],
  saiMau: [
    { ten: ['Index of the maximum (linear scan)', 'Chỉ số giá trị lớn nhất (quét tuyến tính)'], chiHieuNang: true, ma: 'function findPeakHour(visits) {\n  var b = 0;\n  for (var i = 1; i < visits.length; i++) if (visits[i] > visits[b]) b = i;\n  return b;\n}\n' },
    { ten: ['hi = mid − 1 skips the peak', 'hi = mid − 1 nhảy qua đỉnh'], ma: 'function findPeakHour(visits) {\n  var lo = 0, hi = visits.length - 1;\n  while (lo < hi) { var mid = (lo + hi) >> 1; if (visits[mid] > visits[mid + 1]) hi = mid - 1; else lo = mid + 1; }\n  return Math.max(0, lo);\n}\n' },
  ],
});

/* ── 7 (đợt 2). Trung vị của hai mảng đã sắp — tìm nhị phân trên vị trí cắt ── */
function medianOfTwo(a, b) {
  if (a.length > b.length) { var t = a; a = b; b = t; } // binary search on the SHORTER array
  var m = a.length, n = b.length, half = (m + n + 1) >> 1;
  var lo = 0, hi = m;
  while (lo <= hi) {
    var i = (lo + hi) >> 1, j = half - i; // take i from a and j from b into the left half
    var aL = i > 0 ? a[i - 1] : -Infinity, aR = i < m ? a[i] : Infinity;
    var bL = j > 0 ? b[j - 1] : -Infinity, bR = j < n ? b[j] : Infinity;
    if (aL > bR) hi = i - 1;          // took too many from a
    else if (bL > aR) lo = i + 1;     // took too few from a
    else {                            // every left element ≤ every right element
      var leftMax = Math.max(aL, bL);
      if ((m + n) % 2) return leftMax;
      return (leftMax + Math.min(aR, bR)) / 2;
    }
  }
  return NaN; // unreachable for sorted input
}
const D7 = bai({
  ten: 'Two campuses, one median: combine sorted score lists', kho: 'HARD', phut: 40, ham: 'medianOfTwo',
  kieu: { args: ['int[]', 'int[]'], ra: 'double' },
  en: `<p>Hòa Lạc and Quy Nhơn campuses each publish the scores of the same exam as a sorted (non-decreasing) list <code>a</code> and <code>b</code>. The academic board wants the <b>median</b> of all scores together: the middle value of the merged list, or the average of the two middle values when the total count is even.</p>
<p>Write <code>medianOfTwo(a, b)</code>. At least one list is non-empty.</p>
<p>Equivalent LeetCode pattern: <i>Median of Two Sorted Arrays</i> — binary search on how many elements of the shorter list go to the left half. The large check asks 3 000 times on two lists of a million scores: merging (O(m + n)) is too slow.</p>`,
  vi: `<p>Cơ sở Hòa Lạc và Quy Nhơn mỗi bên công bố điểm của cùng một kỳ thi dạng danh sách đã sắp (không giảm) <code>a</code> và <code>b</code>. Hội đồng muốn <b>trung vị</b> của mọi điểm gộp lại: giá trị ở giữa của danh sách gộp, hoặc trung bình hai giá trị giữa khi tổng số lượng là chẵn.</p>
<p>Viết <code>medianOfTwo(a, b)</code>. Ít nhất một danh sách không rỗng.</p>
<p>Tương đương dạng LeetCode: <i>Median of Two Sorted Arrays</i> — tìm nhị phân trên số phần tử của danh sách ngắn hơn đi vào nửa trái. Kiểm lớn hỏi 3 000 lần trên hai danh sách một triệu điểm: trộn (O(m + n)) quá chậm.</p>`,
  dauVao: ['a, b — sorted non-decreasing integer arrays, not both empty.', 'a, b — mảng số nguyên đã sắp không giảm, không cùng rỗng.'],
  dauRa: ['number — the median (may end in .5).', 'number — trung vị (có thể có .5).'],
  rangBuoc: [['0 ≤ m, n ≤ 10⁶; |values| ≤ 10⁹.', '0 ≤ m, n ≤ 10⁶; |giá trị| ≤ 10⁹.'], ['Target O(log min(m, n)). Do not modify the inputs.', 'Mục tiêu O(log min(m, n)). Không sửa đầu vào.']],
  goiY: [
    ['Cut a after i elements and b after j elements with i + j = ⌈(m + n)/2⌉. The cut is right when <code>a[i−1] ≤ b[j]</code> and <code>b[j−1] ≤ a[i]</code>.', 'Cắt a sau i phần tử và b sau j phần tử với i + j = ⌈(m + n)/2⌉. Chỗ cắt đúng khi <code>a[i−1] ≤ b[j]</code> và <code>b[j−1] ≤ a[i]</code>.'],
    ['If <code>a[i−1] &gt; b[j]</code>, i is too big; if <code>b[j−1] &gt; a[i]</code>, i is too small — binary search i over 0 … m on the shorter array. Use ±∞ for missing neighbours at the ends.', 'Nếu <code>a[i−1] &gt; b[j]</code>, i quá lớn; nếu <code>b[j−1] &gt; a[i]</code>, i quá nhỏ — tìm nhị phân i trong 0 … m trên mảng ngắn hơn. Dùng ±∞ cho hàng xóm không tồn tại ở hai đầu.'],
    ['Odd total: the median is max(left side). Even: average of max(left) and min(right).', 'Tổng lẻ: trung vị là max(phía trái). Chẵn: trung bình của max(trái) và min(phải).'],
  ],
  loi: [
    ['Merging the two lists (or concatenating and sorting): correct but O(m + n) per call.', 'Trộn hai danh sách (hoặc nối rồi sắp): đúng nhưng O(m + n) mỗi lời gọi.'],
    ['Binary searching on the longer array: j = half − i can become negative or exceed n.', 'Tìm nhị phân trên mảng dài hơn: j = half − i có thể âm hoặc vượt n.'],
    ['Integer division for the even case (<code>&gt;&gt; 1</code> or <code>Math.floor</code>): 2.5 becomes 2.', 'Chia nguyên ở trường hợp chẵn (<code>&gt;&gt; 1</code> hoặc <code>Math.floor</code>): 2.5 thành 2.'],
  ],
  gt: ['The merged left half consists of some prefix of a (i elements) and some prefix of b (j = half − i). It is the true left half iff every element in it is ≤ every element outside it, which for sorted arrays reduces to the two cross comparisons. As i grows, a[i−1] grows and b[j] shrinks, so "a[i−1] &gt; b[j]" is monotone in i — binary search finds the unique valid cut in O(log m). Searching the shorter array keeps j inside 0 … n. O(1) extra memory; the inputs are only read.', 'Nửa trái của danh sách gộp gồm một tiền tố của a (i phần tử) và một tiền tố của b (j = half − i). Đó là nửa trái thật khi và chỉ khi mọi phần tử trong nó ≤ mọi phần tử ngoài nó, mà với mảng đã sắp thì quy về hai phép so chéo. Khi i tăng, a[i−1] tăng và b[j] giảm, nên "a[i−1] &gt; b[j]" đơn điệu theo i — tìm nhị phân ra chỗ cắt hợp lệ duy nhất trong O(log m). Tìm trên mảng ngắn giữ j trong 0 … n. Bộ nhớ phụ O(1); đầu vào chỉ được đọc.'],
  kn: ['binary search', 'partition', 'median'],
  tns: [tn('median', 'trung vị'), tn('partition', 'chỗ cắt / phân hoạch'), tn('sentinel ±∞', 'lính canh ±∞'), tn('monotone', 'đơn điệu')],
  dau: `/**
 * a, b: number[] sorted non-decreasing (not both empty)
 * returns the median of all values together
 */
function medianOfTwo(a, b) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — binary search the cut in the shorter array so both halves are ordered.\n' + nguon(medianOfTwo),
  cases: [
    { args: [[1, 3], [2]], moTa: ['Merged 1 2 3 ⇒ 2', 'Gộp 1 2 3 ⇒ 2'] },
    { args: [[1, 2], [3, 4]], moTa: ['Even count ⇒ (2 + 3) / 2 = 2.5', 'Số lượng chẵn ⇒ (2 + 3) / 2 = 2.5'] },
    { args: [[], [7]], moTa: ['One list empty', 'Một danh sách rỗng'] },
    { args: [[5, 6, 7], []], an: true },
    { args: [[1, 1, 1], [1, 1]], an: true },
    { args: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]], an: true, moTa: ['All of a below all of b', 'Toàn bộ a nhỏ hơn toàn bộ b'] },
    { args: [[-5, 3, 6, 12, 15], [-12, -10, -6, -3, 4, 10]], an: true },
    { args: [[100], [1, 2, 3, 4, 5, 6]], an: true },
    { args: [[2, 2, 4, 4], [2, 2, 4, 4]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 3 000 queries on two lists of 10⁶ scores (merging ⇒ 6·10⁹ steps)', 'Hiệu năng: 3 000 câu hỏi trên hai danh sách 10⁶ điểm (trộn ⇒ 6·10⁹ bước)'],
    than: 'var a = [], b = [], x = 0, y = 0; for (var i = 0; i < 1000000; i++) { x += R(3); y += R(3); a.push(x); b.push(y + 7); } var s = 0; for (var q = 0; q < 3000; q++) s += medianOfTwo(q % 2 ? a : b, q % 2 ? b : a); return s;',
  }],
  saiMau: [
    { ten: ['Merge the two lists', 'Trộn hai danh sách'], chiHieuNang: true, ma: 'function medianOfTwo(a, b) {\n  var m = [], i = 0, j = 0;\n  while (i < a.length || j < b.length) m.push(j >= b.length || (i < a.length && a[i] <= b[j]) ? a[i++] : b[j++]);\n  var h = m.length >> 1;\n  return m.length % 2 ? m[h] : (m[h - 1] + m[h]) / 2;\n}\n' },
    { ten: ['Integer division in the even case', 'Chia nguyên ở trường hợp chẵn'], ma: 'function medianOfTwo(a, b) {\n  var m = a.concat(b).sort(function (x, y) { return x - y; }), h = m.length >> 1;\n  return m.length % 2 ? m[h] : Math.floor((m[h - 1] + m[h]) / 2);\n}\n' },
  ],
});

export default mod('dsa-4-1-co-ban', '4.1 Binary search: one first-true template', [D1, D2, D3, D4, D5, D6, D7]);
