/** Coding Interview Prep · 2.2 — Cửa sổ trượt: cố định (tổng trượt, cửa sổ vòng) và co giãn (đếm trong cửa sổ, đếm số đoạn). Đề tự soạn. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

/* ── 1. Cửa sổ cố định: số tuần ngủ đủ ── */
function countRestedWindows(minutes, k, target) {
  if (k > minutes.length) return 0;
  var sum = 0;
  for (var i = 0; i < k; i++) sum += minutes[i];   // the first window [0, k-1]
  var good = sum >= target * k ? 1 : 0;           // compare totals, not averages: no floating-point division
  for (var r = k; r < minutes.length; r++) {
    sum += minutes[r] - minutes[r - k];            // slide by one: add the new day, drop the oldest
    if (sum >= target * k) good++;
  }
  return good;
}
const W1 = bai({
  ten: 'Sleep tracker: how many k-day stretches met the target', kho: 'EASY', phut: 10, ham: 'countRestedWindows', kieu: '(int[] minutes, int k, int target) -> int',
  en: `<p>A wellbeing app for FPT students records how many <b>minutes</b> the user slept each night, <code>minutes[i]</code>. Its weekly report asks: among all stretches of <code>k</code> consecutive nights, how many have an <b>average</b> of at least <code>target</code> minutes?</p>
<p>Write <code>countRestedWindows(minutes, k, target)</code> returning that count. If there are fewer than k nights, the answer is 0.</p>`,
  vi: `<p>Một app sức khoẻ cho sinh viên FPT ghi số <b>phút</b> người dùng ngủ mỗi đêm, <code>minutes[i]</code>. Báo cáo tuần hỏi: trong mọi chuỗi <code>k</code> đêm liên tiếp, có bao nhiêu chuỗi có <b>trung bình</b> ít nhất <code>target</code> phút?</p>
<p>Viết <code>countRestedWindows(minutes, k, target)</code> trả về số đó. Ít hơn k đêm thì đáp án là 0.</p>`,
  dauVao: ['minutes — array of non-negative integers; k ≥ 1; target ≥ 0.', 'minutes — mảng số nguyên không âm; k ≥ 1; target ≥ 0.'],
  dauRa: ['number — how many windows qualify.', 'number — số cửa sổ đạt.'],
  rangBuoc: [['0 ≤ minutes.length ≤ 200 000; 1 ≤ k ≤ 200 000; minutes[i] ≤ 1440.', '0 ≤ minutes.length ≤ 200 000; 1 ≤ k ≤ 200 000; minutes[i] ≤ 1440.'], ['Target: O(n).', 'Mục tiêu: O(n).']],
  goiY: [
    ['Two neighbouring windows share k − 1 nights. Recomputing each window from scratch costs O(k) — reuse the previous sum instead.', 'Hai cửa sổ kề nhau chung k − 1 đêm. Tính lại từng cửa sổ từ đầu tốn O(k) — hãy dùng lại tổng của cửa sổ trước.'],
    ['Keep <code>sum</code>; when the window moves right by one, <code>sum += minutes[r] − minutes[r − k]</code>. Compare <code>sum ≥ target · k</code> instead of dividing.', 'Giữ <code>sum</code>; khi cửa sổ dịch phải một, <code>sum += minutes[r] − minutes[r − k]</code>. So <code>sum ≥ target · k</code> thay vì chia.'],
  ],
  loi: [
    ['Off-by-one in the number of windows: there are <code>n − k + 1</code> of them, not <code>n − k</code> — the last window is often forgotten.', 'Lệch một ở số cửa sổ: có <code>n − k + 1</code> cửa sổ, không phải <code>n − k</code> — cửa sổ cuối hay bị quên.'],
    ['Recomputing every window with an inner loop or <code>slice().reduce()</code>: O(n·k), the 200 000-night check with k = 100 000 times out.', 'Tính lại từng cửa sổ bằng vòng trong hay <code>slice().reduce()</code>: O(n·k), kiểm 200 000 đêm với k = 100 000 hết giờ.'],
  ],
  gt: ['A fixed window moves by one element at a time, so its sum changes by exactly "new element − element that left": O(1) per step after an O(k) start ⇒ O(n) total, O(1) memory. Comparing <code>sum ≥ target·k</code> is the same test as <code>average ≥ target</code> but stays in integers.', 'Cửa sổ cố định dịch từng phần tử một, nên tổng của nó đổi đúng bằng "phần tử mới − phần tử vừa rời": O(1) mỗi bước sau O(k) khởi đầu ⇒ tổng O(n), bộ nhớ O(1). So <code>sum ≥ target·k</code> là cùng phép thử với <code>trung bình ≥ target</code> nhưng giữ nguyên số nguyên.'],
  kn: ['fixed sliding window', 'running sum'],
  tns: [tn('sliding window', 'cửa sổ trượt'), tn('fixed-size window', 'cửa sổ kích thước cố định'), tn('average', 'trung bình')],
  dau: `/**
 * minutes: number[] — minutes slept per night, k: window length, target: minimum average
 * returns how many windows of k consecutive nights have average >= target
 */
function countRestedWindows(minutes, k, target) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — one running sum slid across the array.\n' + nguon(countRestedWindows),
  cases: [
    { args: [[420, 360, 480, 450, 300], 3, 420], moTa: ['Windows 420/360/480, 360/480/450, 480/450/300 ⇒ 2', 'Ba cửa sổ ⇒ 2 đạt'] },
    { args: [[400, 500], 3, 300], moTa: ['Fewer nights than k ⇒ 0', 'Ít đêm hơn k ⇒ 0'] },
    { args: [[480, 480, 480], 3, 480], moTa: ['Exactly the target counts', 'Đúng bằng mục tiêu cũng tính'] },
    { args: [[], 1, 0], an: true },
    { args: [[300, 600, 300, 600, 300], 2, 450], an: true },
    { args: [[0, 0, 0, 1440], 1, 1], an: true },
    { args: [[420, 410, 430, 400, 440, 450, 390], 7, 420], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 nights, k = 100 000 (re-summing every window times out)', 'Hiệu năng: 200 000 đêm, k = 100 000 (cộng lại từng cửa sổ hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(300 + R(241)); return countRestedWindows(a, 100000, 420);',
  }],
  saiMau: [
    { ten: ['O(n·k): re-sum every window', 'O(n·k): cộng lại từng cửa sổ'], chiHieuNang: true, ma: 'function countRestedWindows(minutes, k, target) {\n  var c = 0;\n  for (var i = 0; i + k <= minutes.length; i++) { var s = 0; for (var j = i; j < i + k; j++) s += minutes[j]; if (s >= target * k) c++; }\n  return c;\n}\n' },
    { ten: ['Forgets the last window', 'Quên cửa sổ cuối'], ma: 'function countRestedWindows(minutes, k, target) {\n  var c = 0;\n  for (var i = 0; i + k < minutes.length; i++) { var s = 0; for (var j = i; j < i + k; j++) s += minutes[j]; if (s >= target * k) c++; }\n  return c;\n}\n' },
  ],
});

/* ── 2. Cửa sổ co giãn + đếm: đoạn log dài nhất không ai quá maxPer lần ── */
function longestFairStretch(users, maxPer) {
  var cnt = new Map();     // user -> occurrences inside the current window [l, r]
  var l = 0, best = 0;
  for (var r = 0; r < users.length; r++) {
    var u = users[r];
    cnt.set(u, (cnt.get(u) || 0) + 1);
    // only u can have become too frequent; shrink from the left until it is fine again (WHILE, not if)
    while (cnt.get(u) > maxPer) {
      cnt.set(users[l], cnt.get(users[l]) - 1);
      l++;
    }
    if (r - l + 1 > best) best = r - l + 1;
  }
  return best;
}
const W2 = bai({
  ten: 'Rate-limit audit: the longest stretch where nobody exceeds the quota', kho: 'MEDIUM', phut: 20, ham: 'longestFairStretch', kieu: '(string[] users, int maxPer) -> int',
  en: `<p>The LMS gateway writes the user ID of every request into <code>users</code>, in arrival order. To tune the rate limiter, the team wants the longest contiguous stretch of the log in which <b>no single user appears more than <code>maxPer</code> times</b>.</p>
<p>Write <code>longestFairStretch(users, maxPer)</code> returning the length of that stretch (0 for an empty log).</p>`,
  vi: `<p>Cổng LMS ghi mã người dùng của mọi request vào <code>users</code>, theo thứ tự đến. Để chỉnh bộ giới hạn tần suất, đội vận hành muốn đoạn log liên tiếp dài nhất trong đó <b>không người dùng nào xuất hiện quá <code>maxPer</code> lần</b>.</p>
<p>Viết <code>longestFairStretch(users, maxPer)</code> trả về độ dài đoạn đó (log rỗng thì 0).</p>`,
  dauVao: ['users — array of strings; maxPer — integer ≥ 1.', 'users — mảng chuỗi; maxPer — số nguyên ≥ 1.'],
  dauRa: ['number — length of the longest valid stretch.', 'number — độ dài đoạn hợp lệ dài nhất.'],
  rangBuoc: [['0 ≤ users.length ≤ 200 000; 1 ≤ maxPer ≤ 1000.', '0 ≤ users.length ≤ 200 000; 1 ≤ maxPer ≤ 1000.'], ['Target: O(n).', 'Mục tiêu: O(n).']],
  goiY: [
    ['If a stretch is valid, every shorter stretch inside it is valid too. That monotonicity is the signal for a variable-size window: grow on the right, shrink on the left.', 'Nếu một đoạn hợp lệ thì mọi đoạn ngắn hơn nằm trong nó cũng hợp lệ. Tính đơn điệu đó là tín hiệu của cửa sổ co giãn: nới bên phải, co bên trái.'],
    ['Keep a Map of counts for the window. After adding <code>users[r]</code>, only that user can be over the quota — move <code>l</code> right <b>while</b> its count is above <code>maxPer</code>.', 'Giữ Map số đếm của cửa sổ. Sau khi thêm <code>users[r]</code>, chỉ người đó có thể vượt hạn mức — dời <code>l</code> sang phải <b>chừng nào</b> số đếm của nó còn trên <code>maxPer</code>.'],
  ],
  loi: [
    ['Shrinking with <code>if</code> instead of <code>while</code>: one step left is not always enough (the extra copy of u can be far inside the window).', 'Co bằng <code>if</code> thay vì <code>while</code>: lùi một bước không phải lúc nào cũng đủ (bản thừa của u có thể nằm sâu trong cửa sổ).'],
    ['Jumping <code>l = r</code> when the quota breaks: valid stretches that still contain earlier requests are lost.', 'Nhảy <code>l = r</code> khi vượt hạn mức: mất các đoạn hợp lệ vẫn còn chứa request trước đó.'],
    ['Restarting a fresh count from every start position: O(n²), times out on 200 000 requests.', 'Đếm lại từ đầu cho mỗi vị trí bắt đầu: O(n²), hết giờ với 200 000 request.'],
  ],
  gt: ['Each index enters the window once (r) and leaves at most once (l), so the two pointers move at most 2n steps in total ⇒ O(n) time even though there is a loop inside a loop; the Map holds at most the distinct users of the window. The window is always valid after the inner loop, and for each r it is the longest valid window ending at r, so the maximum over r is the answer.', 'Mỗi chỉ số vào cửa sổ một lần (r) và rời nhiều nhất một lần (l), nên hai con trỏ đi tổng cộng tối đa 2n bước ⇒ O(n) thời gian dù có vòng lặp trong vòng lặp; Map chứa tối đa số người dùng khác nhau của cửa sổ. Sau vòng trong cửa sổ luôn hợp lệ, và với mỗi r nó là cửa sổ hợp lệ dài nhất kết thúc ở r, nên cực đại theo r là đáp án.'],
  kn: ['variable sliding window', 'amortised analysis'],
  tns: [tn('variable-size window', 'cửa sổ co giãn'), tn('amortised O(n)', 'O(n) khấu hao', 'tổng số bước của cả hai con trỏ ≤ 2n.'), tn('quota', 'hạn mức')],
  dau: `/**
 * users: string[] — user id of each request, maxPer: number
 * returns the length of the longest stretch where no user appears more than maxPer times
 */
function longestFairStretch(users, maxPer) {
  // Write your solution here
  return users.length;
}
`,
  giai: '// Reference solution — variable window, Map of counts, shrink WHILE the newest user is over quota.\n' + nguon(longestFairStretch),
  cases: [
    { args: [['an', 'binh', 'an', 'an', 'chi', 'binh'], 2], moTa: ['"binh an an chi binh" ⇒ 5', '"binh an an chi binh" ⇒ 5'] },
    { args: [['u1', 'u1', 'u1'], 1], moTa: ['Every request by the same user, quota 1 ⇒ 1', 'Cùng một người, hạn mức 1 ⇒ 1'] },
    { args: [[], 3] },
    { args: [['a', 'b', 'c', 'a', 'b', 'c'], 2], an: true, moTa: ['Nobody over quota ⇒ whole log', 'Không ai vượt ⇒ cả log'] },
    { args: [['x', 'y', 'x', 'z', 'y', 'x', 'y', 'z', 'z'], 1], an: true },
    { args: [['a', 'b', 'b', 'c', 'a', 'a', 'd', 'a'], 2], an: true, moTa: ['The extra copy is deep inside the window', 'Bản thừa nằm sâu trong cửa sổ'] },
    { args: [['p'], 5], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 requests (restarting from every start times out)', 'Hiệu năng: 200 000 request (đếm lại từ mỗi điểm bắt đầu hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push("u" + R(20000)); return longestFairStretch(a, 3);',
  }],
  saiMau: [
    { ten: ['O(n²): fresh count from every start', 'O(n²): đếm lại từ mỗi điểm bắt đầu'], chiHieuNang: true, ma: 'function longestFairStretch(users, maxPer) {\n  var best = 0;\n  for (var i = 0; i < users.length; i++) { var c = new Map(); for (var j = i; j < users.length; j++) { var k = (c.get(users[j]) || 0) + 1; if (k > maxPer) break; c.set(users[j], k); best = Math.max(best, j - i + 1); } }\n  return best;\n}\n' },
    { ten: ['Shrinks with if (one step)', 'Co bằng if (một bước)'], ma: 'function longestFairStretch(users, maxPer) {\n  var c = new Map(), l = 0, best = 0;\n  for (var r = 0; r < users.length; r++) { c.set(users[r], (c.get(users[r]) || 0) + 1); if (c.get(users[r]) > maxPer) { c.set(users[l], c.get(users[l]) - 1); l++; } best = Math.max(best, r - l + 1); }\n  return best;\n}\n' },
  ],
});

/* ── 3. Cửa sổ cố định trên mảng VÒNG: ít lần đổi chỗ nhất ── */
function minSeatSwaps(seats) {
  var n = seats.length, k = 0;
  for (var i = 0; i < n; i++) k += seats[i];      // window size = number of FPT students
  if (k === 0 || k === n) return 0;
  var inWin = 0;
  for (var j = 0; j < k; j++) inWin += seats[j];  // window over seats 0..k-1
  var best = inWin;
  // slide the window all the way round the table: index (s + k - 1) % n wraps past the last seat
  for (var s = 1; s < n; s++) {
    inWin += seats[(s + k - 1) % n] - seats[s - 1];
    if (inWin > best) best = inWin;
  }
  return k - best; // every outsider inside the best window must swap with a student outside it
}
const W3 = bai({
  ten: 'Round table: the fewest swaps to seat the FPT team together', kho: 'MEDIUM', phut: 20, ham: 'minSeatSwaps', kieu: '(int[] seats) -> int',
  en: `<p>At a job fair dinner the guests sit around a <b>round</b> table. <code>seats[i]</code> is <code>1</code> if seat <code>i</code> is taken by an FPT student and <code>0</code> otherwise; seat <code>n − 1</code> is next to seat <code>0</code>. The organiser wants all FPT students in one contiguous block of seats (it may wrap past seat 0). One <b>swap</b> exchanges the people in two seats.</p>
<p>Write <code>minSeatSwaps(seats)</code> returning the minimum number of swaps.</p>`,
  vi: `<p>Ở buổi tối ngày hội việc làm, khách ngồi quanh một bàn <b>tròn</b>. <code>seats[i]</code> là <code>1</code> nếu ghế <code>i</code> là sinh viên FPT, ngược lại <code>0</code>; ghế <code>n − 1</code> sát ghế <code>0</code>. Ban tổ chức muốn mọi sinh viên FPT ngồi thành một dãy ghế liền nhau (dãy có thể vòng qua ghế 0). Một lần <b>đổi chỗ</b> hoán đổi người ở hai ghế.</p>
<p>Viết <code>minSeatSwaps(seats)</code> trả về số lần đổi chỗ ít nhất.</p>`,
  dauVao: ['seats — array of 0/1 (the table is circular).', 'seats — mảng 0/1 (bàn tròn).'],
  dauRa: ['number — minimum swaps.', 'number — số lần đổi ít nhất.'],
  rangBuoc: [['1 ≤ seats.length ≤ 200 000.', '1 ≤ seats.length ≤ 200 000.'], ['Target: O(n).', 'Mục tiêu: O(n).']],
  goiY: [
    ['Let k = number of 1s. In the final arrangement they occupy SOME k consecutive seats. For a given block of k seats, how many swaps does it cost? Exactly the number of 0s inside it.', 'Gọi k = số chữ 1. Ở cuối, chúng chiếm MỘT dãy k ghế liên tiếp nào đó. Với một dãy k ghế cho trước, tốn bao nhiêu lần đổi? Đúng bằng số chữ 0 trong dãy.'],
    ['So find the window of size k (going round the circle: index <code>% n</code>) containing the most 1s, with a fixed sliding window. Answer = k − that maximum.', 'Vậy tìm cửa sổ kích thước k (đi vòng quanh bàn: chỉ số <code>% n</code>) chứa nhiều chữ 1 nhất, bằng cửa sổ trượt cố định. Đáp án = k − cực đại đó.'],
  ],
  loi: [
    ['Sliding only over the straight array: a block that wraps from the last seat to seat 0 is never tried.', 'Chỉ trượt trên mảng thẳng: dãy vòng từ ghế cuối sang ghế 0 không bao giờ được thử.'],
    ['Counting the 0s in a block, then the 1s outside, and adding both — each swap fixes one of each, so that double-counts.', 'Đếm số 0 trong dãy rồi số 1 ngoài dãy và cộng cả hai — mỗi lần đổi sửa một cái mỗi loại, nên bị đếm hai lần.'],
    ['Counting each window from scratch: O(n·k), the 200 000-seat check times out.', 'Đếm lại từng cửa sổ: O(n·k), kiểm 200 000 ghế hết giờ.'],
  ],
  gt: ['Fix the block of k seats the team will end up in: every outsider inside it must leave and every student outside must come in, and one swap does both, so the cost is the number of 0s in the block = k − (1s in the block). Minimising the cost = maximising the 1s in a size-k window. On a circle there are n such windows; using index <code>(s + k − 1) % n</code> slides through all of them in O(n) with O(1) memory.', 'Cố định dãy k ghế mà cả đội sẽ ngồi: mọi người ngoài đang ở trong dãy phải ra và mọi sinh viên ngoài dãy phải vào, một lần đổi làm được cả hai, nên chi phí là số chữ 0 trong dãy = k − (số chữ 1 trong dãy). Cực tiểu chi phí = cực đại số chữ 1 trong cửa sổ kích thước k. Trên vòng tròn có n cửa sổ như vậy; dùng chỉ số <code>(s + k − 1) % n</code> trượt qua hết trong O(n), bộ nhớ O(1).'],
  kn: ['fixed sliding window', 'circular array'],
  tns: [tn('circular array', 'mảng vòng', 'phần tử cuối nối với phần tử đầu.'), tn('swap', 'hoán đổi'), tn('modulo index', 'chỉ số lấy dư', 'i % n đưa chỉ số vượt cuối về đầu.')],
  dau: `/**
 * seats: number[] of 0/1 around a ROUND table
 * returns the minimum number of swaps so that all 1s sit in one contiguous (circular) block
 */
function minSeatSwaps(seats) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — window of size k = number of 1s, slid all the way round with % n.\n' + nguon(minSeatSwaps),
  cases: [
    { args: [[1, 0, 1, 0, 1]], moTa: ['Seats 4, 0 form a block across the wrap ⇒ 1 swap', 'Ghế 4, 0 liền nhau qua chỗ vòng ⇒ 1 lần'] },
    { args: [[0, 1, 0, 1, 1, 0, 0]] },
    { args: [[0, 0, 0]], moTa: ['No FPT student ⇒ 0', 'Không có sinh viên FPT ⇒ 0'] },
    { args: [[1, 1, 0, 0, 1]], an: true, moTa: ['Already together across seat 0', 'Đã liền nhau qua ghế 0'] },
    { args: [[1]], an: true },
    { args: [[1, 0, 0, 1, 0, 1, 1, 0, 1, 0]], an: true },
    { args: [[0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 seats, ~100 000 FPT students (counting each window times out)', 'Hiệu năng: 200 000 ghế, ~100 000 sinh viên FPT (đếm lại từng cửa sổ hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(R(2)); return minSeatSwaps(a);',
  }],
  saiMau: [
    { ten: ['Straight array only (no wrap-around)', 'Chỉ mảng thẳng (không vòng)'], ma: 'function minSeatSwaps(seats) {\n  var k = seats.reduce(function (a, b) { return a + b; }, 0), w = 0, best = 0;\n  if (!k) return 0;\n  for (var i = 0; i < seats.length; i++) { w += seats[i]; if (i >= k) w -= seats[i - k]; if (i >= k - 1) best = Math.max(best, w); }\n  return k - best;\n}\n' },
    { ten: ['O(n·k): count every circular window', 'O(n·k): đếm từng cửa sổ vòng'], chiHieuNang: true, ma: 'function minSeatSwaps(seats) {\n  var n = seats.length, k = 0;\n  for (var x of seats) k += x;\n  if (k === 0 || k === n) return 0;\n  var best = 0;\n  for (var s = 0; s < n; s++) { var w = 0; for (var j = 0; j < k; j++) w += seats[(s + j) % n]; if (w > best) best = w; }\n  return k - best;\n}\n' },
  ],
});

/* ── 4. Cửa sổ co giãn để ĐẾM số đoạn: đoạn có ít nhất k mẫu đạt đỉnh ── */
function countHotRanges(samples, k) {
  var peak = -Infinity;
  for (var i = 0; i < samples.length; i++) if (samples[i] > peak) peak = samples[i]; // the GLOBAL maximum
  var l = 0, inWin = 0, total = 0;
  for (var r = 0; r < samples.length; r++) {
    if (samples[r] === peak) inWin++;
    // shrink while [l, r] still has >= k peaks; afterwards every start 0..l-1 gives a valid range ending at r
    while (inWin >= k) {
      if (samples[l] === peak) inWin--;
      l++;
    }
    total += l; // ranges [0..l-1, r] all contain at least k peaks
  }
  return total;
}
const W4 = bai({
  ten: 'CPU monitor: count time ranges with at least k overload samples', kho: 'HARD', phut: 25, ham: 'countHotRanges', kieu: '(int[] samples, int k) -> int',
  en: `<p>A monitoring agent on the CT Work server records CPU load every second in <code>samples</code>. The <b>overload level</b> is the maximum value of the whole recording. An alert fires for a time range (a contiguous subarray) if the overload level occurs in it <b>at least <code>k</code> times</b>.</p>
<p>Write <code>countHotRanges(samples, k)</code> returning how many contiguous ranges would fire the alert. The answer can be large (up to about n²/2).</p>`,
  vi: `<p>Một agent giám sát trên máy chủ CT Work ghi tải CPU mỗi giây vào <code>samples</code>. <b>Mức quá tải</b> là giá trị lớn nhất của cả bản ghi. Cảnh báo bật cho một khoảng thời gian (mảng con liên tiếp) nếu mức quá tải xuất hiện trong đó <b>ít nhất <code>k</code> lần</b>.</p>
<p>Viết <code>countHotRanges(samples, k)</code> trả về số khoảng liên tiếp sẽ bật cảnh báo. Đáp án có thể lớn (tới khoảng n²/2).</p>`,
  dauVao: ['samples — array of integers (0–100); k — integer ≥ 1.', 'samples — mảng số nguyên (0–100); k — số nguyên ≥ 1.'],
  dauRa: ['number — count of ranges.', 'number — số khoảng.'],
  rangBuoc: [['0 ≤ samples.length ≤ 200 000; 1 ≤ k ≤ 200 000.', '0 ≤ samples.length ≤ 200 000; 1 ≤ k ≤ 200 000.'], ['Target: O(n).', 'Mục tiêu: O(n).']],
  goiY: [
    ['The overload level is a fixed number (the global max), so the question becomes "count subarrays containing at least k copies of one value". If [l, r] qualifies, so does every [l\', r] with l\' &lt; l.', 'Mức quá tải là một số cố định (cực đại toàn cục), nên câu hỏi thành "đếm mảng con chứa ít nhất k bản của một giá trị". Nếu [l, r] đạt thì mọi [l\', r] với l\' &lt; l cũng đạt.'],
    ['For each right end r, push l right while the window [l, r] still has ≥ k peaks. Then exactly the starts 0..l−1 work for this r: add <code>l</code>.', 'Với mỗi đầu phải r, đẩy l sang phải chừng nào cửa sổ [l, r] còn ≥ k đỉnh. Khi đó đúng các điểm bắt đầu 0..l−1 hợp lệ với r này: cộng <code>l</code>.'],
  ],
  loi: [
    ['Using the maximum of each window instead of the global maximum: a range of low values has its own "max" but is not an overload.', 'Dùng cực đại của từng cửa sổ thay vì cực đại toàn cục: một khoảng toàn giá trị thấp có "max" riêng nhưng không phải quá tải.'],
    ['Adding 1 per valid window instead of counting all valid starts for each r: you count windows found, not ranges.', 'Cộng 1 cho mỗi cửa sổ hợp lệ thay vì đếm mọi điểm bắt đầu hợp lệ cho mỗi r: bạn đếm số cửa sổ tìm được, không phải số khoảng.'],
    ['For each start, scanning right until k peaks are seen: O(n²) when peaks are rare — the large check times out.', 'Với mỗi điểm bắt đầu, quét sang phải tới khi thấy k đỉnh: O(n²) khi đỉnh hiếm — kiểm lớn hết giờ.'],
  ],
  gt: ['"At least k peaks" is monotone in the start: moving the start left only adds samples. So for each r the valid starts form a prefix 0..l−1, and after the inner loop l is exactly the first start that is NOT valid. l never moves back ⇒ both pointers move at most n steps ⇒ O(n) time, O(1) memory. The total can reach ~2·10¹⁰ — still exact in a JS number (Java: <code>long</code>).', '"Ít nhất k đỉnh" đơn điệu theo điểm bắt đầu: dời điểm bắt đầu sang trái chỉ thêm mẫu. Nên với mỗi r, các điểm bắt đầu hợp lệ là một đoạn đầu 0..l−1, và sau vòng trong l đúng là điểm bắt đầu đầu tiên KHÔNG hợp lệ. l không bao giờ lùi ⇒ cả hai con trỏ đi tối đa n bước ⇒ O(n) thời gian, O(1) bộ nhớ. Tổng có thể tới ~2·10¹⁰ — số JS vẫn giữ chính xác (Java: <code>long</code>).'],
  kn: ['counting subarrays with a sliding window', 'monotone condition'],
  tns: [tn('count subarrays', 'đếm mảng con'), tn('global maximum', 'cực đại toàn cục'), tn('monotone', 'đơn điệu', 'nới đoạn không làm điều kiện từ đúng thành sai.')],
  dau: `/**
 * samples: number[] — CPU load per second, k: number
 * returns how many contiguous ranges contain the global maximum at least k times
 */
function countHotRanges(samples, k) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — global peak, then a window that is pushed while it still has >= k peaks; add l per r.\n' + nguon(countHotRanges),
  cases: [
    { args: [[40, 95, 60, 95, 95], 2], moTa: ['Peak 95; ranges with ≥ 2 of them', 'Đỉnh 95; các khoảng có ≥ 2 lần'] },
    { args: [[70, 80, 70], 2], moTa: ['The peak occurs once ⇒ 0', 'Đỉnh chỉ xuất hiện một lần ⇒ 0'] },
    { args: [[50, 50, 50], 1], moTa: ['Every range qualifies ⇒ 6', 'Mọi khoảng đều đạt ⇒ 6'] },
    { args: [[], 1], an: true },
    { args: [[10, 100, 10, 10, 100, 10, 100], 2], an: true },
    { args: [[5, 1, 5, 1, 1, 5], 3], an: true },
    { args: [[90, 90, 10, 20, 90], 1], an: true },
    { args: [[30, 60, 30, 60], 3], an: true, moTa: ['k larger than the number of peaks ⇒ 0', 'k lớn hơn số đỉnh ⇒ 0'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 samples with rare peaks, k = 150 (scanning from every start times out)', 'Hiệu năng: 200 000 mẫu, đỉnh hiếm, k = 150 (quét từ mỗi điểm bắt đầu hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(R(1000) === 0 ? 100 : R(100)); return countHotRanges(a, 150);',
  }],
  saiMau: [
    { ten: ['O(n²): scan right from every start', 'O(n²): quét phải từ mỗi điểm bắt đầu'], chiHieuNang: true, ma: 'function countHotRanges(samples, k) {\n  var p = -Infinity, t = 0; for (var x of samples) if (x > p) p = x;\n  for (var i = 0; i < samples.length; i++) { var c = 0; for (var j = i; j < samples.length; j++) { if (samples[j] === p) c++; if (c >= k) { t += samples.length - j; break; } } }\n  return t;\n}\n' },
    { ten: ['+1 per valid window instead of +l', '+1 mỗi cửa sổ hợp lệ thay vì +l'], ma: 'function countHotRanges(samples, k) {\n  var p = -Infinity; for (var x of samples) if (x > p) p = x;\n  var l = 0, c = 0, t = 0;\n  for (var r = 0; r < samples.length; r++) { if (samples[r] === p) c++; if (c >= k) t++; while (c >= k) { if (samples[l] === p) c--; l++; } }\n  return t;\n}\n' },
  ],
});

/* ════ Đợt 2 (07/12/2026): thêm 3 đề — cửa sổ cố định tổng lớn nhất, cửa sổ co giãn với k lần "được miễn", đếm đoạn có ĐÚNG k loại ════ */
const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 5. Cửa sổ cố định: cộng phần tử vào, trừ phần tử ra ── */
function bestKDayRevenue(sales, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += sales[i];   // the first window
  let best = sum;                                  // NOT 0: every window may be negative
  for (let i = k; i < sales.length; i++) {
    sum += sales[i] - sales[i - k];                // slide: one day enters, one day leaves
    if (sum > best) best = sum;
  }
  return best;
}
const W5 = bai({
  ten: 'Campus café: the best k consecutive days of revenue', kho: 'EASY', phut: 10, ham: 'bestKDayRevenue',
  kieu: '(int[] sales, int k) -> long',
  en: `<p>The campus café records its daily profit in <code>sales</code> (thousand VND; negative on days it lost money). The manager wants to know the best total over any <code>k</code> <b>consecutive</b> days, to plan the next promotion of the same length.</p>
<p>Write <code>bestKDayRevenue(sales, k)</code> (with <code>1 ≤ k ≤ sales.length</code>) returning the maximum sum of <code>k</code> consecutive days. (Same idea as LeetCode "Maximum Average Subarray I", returning the sum.)</p>`,
  vi: `<p>Quán cà phê trong trường ghi lợi nhuận mỗi ngày vào <code>sales</code> (nghìn đồng; âm vào ngày lỗ). Quản lý muốn biết tổng tốt nhất trên <code>k</code> ngày <b>liên tiếp</b> bất kỳ, để lên kế hoạch cho đợt khuyến mãi kế tiếp cùng độ dài.</p>
<p>Viết <code>bestKDayRevenue(sales, k)</code> (với <code>1 ≤ k ≤ sales.length</code>) trả về tổng lớn nhất của <code>k</code> ngày liên tiếp. (Cùng ý với "Maximum Average Subarray I" trên LeetCode, trả về tổng.)</p>`,
  dauVao: ['sales — array of integers; k — window length.', 'sales — mảng số nguyên; k — độ dài cửa sổ.'],
  dauRa: ['number — the maximum k-day sum.', 'number — tổng k ngày lớn nhất.'],
  rangBuoc: [['1 ≤ k ≤ n ≤ 2·10⁵; |sales[i]| ≤ 10⁶.', '1 ≤ k ≤ n ≤ 2·10⁵; |sales[i]| ≤ 10⁶.'], ['Target: O(n). Summing each window from scratch is O(n · k).', 'Mục tiêu: O(n). Cộng lại từng cửa sổ từ đầu là O(n · k).']],
  goiY: [
    ['Two neighbouring windows share k − 1 days. What changes when the window moves one day to the right?', 'Hai cửa sổ cạnh nhau chung k − 1 ngày. Khi cửa sổ dịch sang phải một ngày, cái gì thay đổi?'],
    ['Add <code>sales[i]</code> (entering) and subtract <code>sales[i − k]</code> (leaving). Start <code>best</code> from the first window, not from 0.', 'Cộng <code>sales[i]</code> (vào) và trừ <code>sales[i − k]</code> (ra). Khởi tạo <code>best</code> bằng cửa sổ đầu tiên, không phải 0.'],
  ],
  loi: [
    ['Starting <code>best = 0</code>: if every k-day stretch lost money, the answer is negative.', 'Khởi tạo <code>best = 0</code>: nếu mọi đoạn k ngày đều lỗ, đáp án là số âm.'],
    ['Off-by-one when sliding: subtracting <code>sales[i − k + 1]</code> keeps a window of k − 1 days.', 'Lệch một khi trượt: trừ <code>sales[i − k + 1]</code> giữ lại cửa sổ k − 1 ngày.'],
    ['Re-summing every window: O(n · k) = 10¹⁰ for n = 2·10⁵, k = 10⁵.', 'Cộng lại từng cửa sổ: O(n · k) = 10¹⁰ với n = 2·10⁵, k = 10⁵.'],
  ],
  gt: ['Each window differs from the previous one by exactly one day in and one day out, so its sum is updated in O(1). One pass over n days: O(n) time, O(1) memory. Initialising the best with the first window (instead of 0 or −∞ checks scattered in the loop) makes all-negative inputs correct.', 'Mỗi cửa sổ khác cửa sổ trước đúng một ngày vào và một ngày ra, nên tổng được cập nhật trong O(1). Một lượt qua n ngày: O(n) thời gian, O(1) bộ nhớ. Khởi tạo giá trị tốt nhất bằng cửa sổ đầu tiên (thay vì 0 hay rải kiểm −∞ trong vòng lặp) giúp đầu vào toàn số âm vẫn đúng.'],
  kn: ['sliding window', 'fixed window'],
  tns: [tn('fixed-size window', 'cửa sổ cố định'), tn('slide', 'trượt'), tn('running sum', 'tổng chạy')],
  dau: `/**
 * sales: number[], k: number (1 <= k <= sales.length)
 * returns the maximum sum of k consecutive days
 */
function bestKDayRevenue(sales, k) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — slide a window of k days, one in, one out.\n' + nguon(bestKDayRevenue),
  viDu: vd('bestKDayRevenue', bestKDayRevenue,
    [[[300, -200, 500, 400, -100, 600], 3], 'Windows: 600, 700, 800, 900 ⇒ 900 (the last three days).', 'Các cửa sổ: 600, 700, 800, 900 ⇒ 900 (ba ngày cuối).'],
    [[[-50, -20, -70], 2], 'Every stretch loses money: the best is −70.', 'Đoạn nào cũng lỗ: tốt nhất là −70.']),
  cases: [
    { args: [[300, -200, 500, 400, -100, 600], 3] },
    { args: [[-50, -20, -70], 2] },
    { args: [[42], 1], moTa: ['One day', 'Một ngày'] },
    { args: [[5, -1, 7], 3], an: true, moTa: ['k = n', 'k = n'] },
    { args: [[1, 2, 3, 4, 5], 1], an: true },
    { args: [[-3, -3, -3, -3], 2], an: true },
    { args: [[1000000, -1000000, 1000000, 1000000], 2], an: true },
    { args: [[4, 0, 0, 0, 4, 3], 2], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days, k = 100 000 (re-summing each window times out)', 'Hiệu năng: 200 000 ngày, k = 100 000 (cộng lại từng cửa sổ thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(2000001) - 1000000; return [bestKDayRevenue(a, 100000), bestKDayRevenue(a, 77777)];',
  }],
  saiMau: [
    { ten: ['Re-sum every window, O(n·k)', 'Cộng lại từng cửa sổ, O(n·k)'], chiHieuNang: true, ma: 'function bestKDayRevenue(sales, k) {\n  var best = -Infinity;\n  for (var s = 0; s + k <= sales.length; s++) { var t = 0; for (var i = s; i < s + k; i++) t += sales[i]; if (t > best) best = t; }\n  return best;\n}\n' },
    { ten: ['best starts at 0', 'best khởi tạo bằng 0'], ma: 'function bestKDayRevenue(sales, k) {\n  var s = 0, best = 0;\n  for (var i = 0; i < sales.length; i++) { s += sales[i]; if (i >= k) s -= sales[i - k]; if (i >= k - 1 && s > best) best = s; }\n  return best;\n}\n' },
  ],
});

/* ── 6. Cửa sổ co giãn: tối đa k phần tử "xấu" ── */
function longestWithExcuses(days, k) {
  let l = 0, bad = 0, best = 0;
  for (let r = 0; r < days.length; r++) {
    if (days[r] === 0) bad++;              // an absence enters the window
    while (bad > k) {                      // too many absences: shrink from the left until it is valid again
      if (days[l] === 0) bad--;
      l++;
    }
    if (r - l + 1 > best) best = r - l + 1;
  }
  return best;
}
const W6 = bai({
  ten: 'Attendance streak: the longest run if up to k absences are excused', kho: 'MEDIUM', phut: 20, ham: 'longestWithExcuses',
  kieu: '(int[] days, int k) -> int',
  en: `<p>The gym app stores a member's days as <code>1</code> (went) or <code>0</code> (skipped). For the "streak" badge, the member may use up to <code>k</code> sick-day passes, each turning one skipped day into a counted day.</p>
<p>Write <code>longestWithExcuses(days, k)</code> returning the length of the longest run of consecutive days that contains <b>at most k</b> skipped days. (Same idea as LeetCode "Max Consecutive Ones III".)</p>`,
  vi: `<p>Ứng dụng phòng gym lưu các ngày của một hội viên là <code>1</code> (có đi) hoặc <code>0</code> (nghỉ). Để nhận huy hiệu "chuỗi ngày", hội viên được dùng tối đa <code>k</code> phiếu nghỉ ốm, mỗi phiếu biến một ngày nghỉ thành ngày được tính.</p>
<p>Viết <code>longestWithExcuses(days, k)</code> trả về độ dài đoạn ngày liên tiếp dài nhất chứa <b>tối đa k</b> ngày nghỉ. (Cùng ý với "Max Consecutive Ones III" trên LeetCode.)</p>`,
  dauVao: ['days — array of 0/1; k — integer ≥ 0.', 'days — mảng 0/1; k — số nguyên ≥ 0.'],
  dauRa: ['number — the longest window with at most k zeros.', 'number — cửa sổ dài nhất chứa tối đa k số 0.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 0 ≤ k ≤ n.', '0 ≤ n ≤ 2·10⁵; 0 ≤ k ≤ n.'], ['Target: O(n). Trying every start and extending is O(n²).', 'Mục tiêu: O(n). Thử mọi điểm đầu rồi kéo dài là O(n²).']],
  goiY: [
    ['Rephrase: find the longest window with at most k zeros. Windows with ≤ k zeros stay valid when they shrink — a sign for the variable sliding window.', 'Phát biểu lại: tìm cửa sổ dài nhất có tối đa k số 0. Cửa sổ có ≤ k số 0 vẫn hợp lệ khi co lại — dấu hiệu của cửa sổ trượt co giãn.'],
    ['Extend <code>r</code> every step and count zeros; while the count exceeds k, move <code>l</code> right (decrementing the count when a zero leaves). Record <code>r − l + 1</code>.', 'Mỗi bước kéo <code>r</code> và đếm số 0; khi số đếm vượt k, dịch <code>l</code> sang phải (giảm số đếm khi một số 0 rời đi). Ghi lại <code>r − l + 1</code>.'],
  ],
  loi: [
    ['Restarting the window right after the (k+1)-th absence (<code>l = r + 1</code>): the best window may still contain some of those absences.', 'Bắt đầu lại cửa sổ ngay sau ngày nghỉ thứ k+1 (<code>l = r + 1</code>): cửa sổ tốt nhất vẫn có thể chứa một số ngày nghỉ đó.'],
    ['Decrementing the absence count whenever <code>l</code> moves, even when the day leaving was a 1.', 'Giảm số ngày nghỉ mỗi khi <code>l</code> dịch, kể cả khi ngày rời đi là ngày 1.'],
    ['Trying every start day and extending as far as possible: O(n²) ⇒ times out.', 'Thử mọi ngày bắt đầu rồi kéo dài tối đa: O(n²) ⇒ hết giờ.'],
  ],
  gt: ['For each right end r, the best window ending at r starts at the smallest l keeping ≤ k zeros, and that l never moves left as r grows (adding days can only add zeros). So l and r each move at most n times: O(n) time, O(1) memory. The answer is the maximum window length seen.', 'Với mỗi đầu phải r, cửa sổ tốt nhất kết thúc ở r bắt đầu ở l nhỏ nhất còn giữ ≤ k số 0, và l đó không bao giờ lùi sang trái khi r tăng (thêm ngày chỉ có thể thêm số 0). Vậy l và r mỗi con trỏ đi tối đa n lần: O(n) thời gian, O(1) bộ nhớ. Đáp án là độ dài cửa sổ lớn nhất đã gặp.'],
  kn: ['sliding window', 'variable window'],
  tns: [tn('variable-size window', 'cửa sổ co giãn'), tn('constraint budget', 'ngân sách ràng buộc (k lần được miễn)'), tn('two pointers', 'hai con trỏ')],
  dau: `/**
 * days: number[] (0 = skipped, 1 = went), k: number of passes
 * returns the length of the longest run with at most k skipped days
 */
function longestWithExcuses(days, k) {
  // Write your solution here
  let best = 0, cur = 0;
  for (const d of days) { cur = d === 1 ? cur + 1 : 0; best = Math.max(best, cur); }
  return best;
}
`,
  giai: '// Reference solution — variable window holding at most k zeros.\n' + nguon(longestWithExcuses),
  viDu: vd('longestWithExcuses', longestWithExcuses,
    [[[1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1], 2], 'Days 3–8 (1, 0, 0, 1, 1, 1) use both passes ⇒ 6 (days 5–10 also give 6).', 'Ngày 3–8 (1, 0, 0, 1, 1, 1) dùng cả hai phiếu ⇒ 6 (ngày 5–10 cũng được 6).'],
    [[[0, 0, 1], 0], 'No passes: just the longest run of 1s.', 'Không có phiếu: chỉ là chuỗi số 1 dài nhất.']),
  cases: [
    { args: [[1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1], 2] },
    { args: [[0, 0, 1], 0] },
    { args: [[], 3], moTa: ['No days', 'Không có ngày nào'] },
    { args: [[0, 0, 0], 5], an: true, moTa: ['More passes than days', 'Nhiều phiếu hơn số ngày'] },
    { args: [[1, 1, 1], 0], an: true },
    { args: [[0, 1, 0, 1, 0, 1, 0], 1], an: true },
    { args: [[1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1], 2], an: true },
    { args: [[0], 0], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days (extending from every start times out)', 'Hiệu năng: 200 000 ngày (kéo dài từ mọi điểm đầu thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(10) ? 1 : 0; return [longestWithExcuses(a, 5000), longestWithExcuses(a, 0)];',
  }],
  saiMau: [
    { ten: ['Extend from every start, O(n²)', 'Kéo dài từ mọi điểm đầu, O(n²)'], chiHieuNang: true, ma: 'function longestWithExcuses(days, k) {\n  var best = 0;\n  for (var s = 0; s < days.length; s++) { var bad = 0, e = s; while (e < days.length && bad + (days[e] === 0 ? 1 : 0) <= k) { if (days[e] === 0) bad++; e++; } if (e - s > best) best = e - s; }\n  return best;\n}\n' },
    { ten: ['Restart the window after too many absences', 'Bắt đầu lại cửa sổ khi quá nhiều ngày nghỉ'], ma: 'function longestWithExcuses(days, k) {\n  var l = 0, bad = 0, best = 0;\n  for (var r = 0; r < days.length; r++) { if (days[r] === 0) bad++; if (bad > k) { l = r + 1; bad = 0; } if (r - l + 1 > best) best = r - l + 1; }\n  return best;\n}\n' },
  ],
});

/* ── 7. "Đúng k" = "tối đa k" − "tối đa k − 1" ── */
function basketsWithExactlyK(items, k) {
  // number of windows with AT MOST m distinct products: for each right end, every start in [l, r] works
  const atMost = (m) => {
    if (m <= 0) return 0;
    const cnt = new Map();
    let l = 0, total = 0;
    for (let r = 0; r < items.length; r++) {
      cnt.set(items[r], (cnt.get(items[r]) || 0) + 1);
      while (cnt.size > m) {                    // too many kinds: shrink
        const c = cnt.get(items[l]) - 1;
        if (c === 0) cnt.delete(items[l]); else cnt.set(items[l], c);
        l++;
      }
      total += r - l + 1;                       // windows [l..r], [l+1..r], …, [r..r]
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}
const W7 = bai({
  ten: 'Mini-mart checkout log: stretches with exactly k different products', kho: 'HARD', phut: 35, ham: 'basketsWithExactlyK',
  kieu: '(int[] items, int k) -> long',
  en: `<p>The dorm mini-mart's checkout log is a sequence of product IDs <code>items</code>, one per scanned item. For a "variety" study, the analyst counts the <b>contiguous stretches</b> of the log (subarrays) that contain <b>exactly <code>k</code> different products</b>. Stretches at different positions count separately even if they look the same.</p>
<p>Write <code>basketsWithExactlyK(items, k)</code>. With 2·10⁵ scans there are 2·10¹⁰ stretches, so do not enumerate them. (Same idea as LeetCode "Subarrays with K Different Integers".)</p>`,
  vi: `<p>Nhật ký thanh toán của tiệm tạp hoá ký túc xá là dãy mã sản phẩm <code>items</code>, mỗi lần quét một mã. Cho một nghiên cứu về "độ đa dạng", người phân tích đếm các <b>đoạn liên tiếp</b> của nhật ký (mảng con) chứa <b>đúng <code>k</code> sản phẩm khác nhau</b>. Các đoạn ở vị trí khác nhau tính riêng dù trông giống nhau.</p>
<p>Viết <code>basketsWithExactlyK(items, k)</code>. Với 2·10⁵ lần quét có 2·10¹⁰ đoạn, nên đừng liệt kê chúng. (Cùng ý với "Subarrays with K Different Integers" trên LeetCode.)</p>`,
  dauVao: ['items — array of positive integers; k — integer ≥ 1.', 'items — mảng số nguyên dương; k — số nguyên ≥ 1.'],
  dauRa: ['number — count of subarrays with exactly k distinct values (up to ~2·10¹⁰: long in Java).', 'number — số mảng con có đúng k giá trị khác nhau (tới ~2·10¹⁰: Java dùng long).'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ n (or k ≥ 1 when n = 0).', '0 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ n (hoặc k ≥ 1 khi n = 0).'], ['Target: O(n). Checking every start with a growing Set is O(n²).', 'Mục tiêu: O(n). Kiểm mọi điểm đầu với một Set lớn dần là O(n²).']],
  goiY: [
    ['"Exactly k" is not monotone (shrinking a window can drop below k), so one window does not work. "At most m" IS monotone.', '"Đúng k" không đơn điệu (co cửa sổ có thể tụt xuống dưới k), nên một cửa sổ là không đủ. "Tối đa m" thì CÓ đơn điệu.'],
    ['exactly(k) = atMost(k) − atMost(k − 1).', 'đúng(k) = tốiĐa(k) − tốiĐa(k − 1).'],
    ['atMost(m): variable window with a Map of counts; for each right end r, all starts from l to r are valid ⇒ add <code>r − l + 1</code>.', 'tốiĐa(m): cửa sổ co giãn với Map đếm; với mỗi đầu phải r, mọi điểm đầu từ l tới r đều hợp lệ ⇒ cộng <code>r − l + 1</code>.'],
  ],
  loi: [
    ['One window that adds <code>r − l + 1</code> whenever it has exactly k kinds: it also counts shorter stretches with fewer than k kinds.', 'Một cửa sổ cộng <code>r − l + 1</code> mỗi khi có đúng k loại: nó đếm luôn các đoạn ngắn hơn có ít hơn k loại.'],
    ['Removing a product from the Map when its count drops but is not 0: <code>cnt.size</code> then under-counts kinds.', 'Xoá sản phẩm khỏi Map khi số đếm giảm nhưng chưa về 0: <code>cnt.size</code> khi đó đếm thiếu số loại.'],
    ['Enumerating starts with a Set: O(n²) ⇒ times out.', 'Liệt kê điểm đầu với Set: O(n²) ⇒ hết giờ.'],
  ],
  gt: ['For "at most m distinct", the valid starts for a right end r form an interval [l, r] whose left end only moves right as r grows, so the two-pointer window counts all such subarrays in O(n): each r contributes r − l + 1. Subarrays with exactly k distinct are those with at most k minus those with at most k − 1. Two passes: O(n) time, O(k) memory for the Map. The total can reach n(n+1)/2 ≈ 2·10¹⁰ — exact in a JS number, long in Java.', 'Với "tối đa m loại", các điểm đầu hợp lệ cho một đầu phải r tạo thành đoạn [l, r] mà đầu trái chỉ dịch sang phải khi r tăng, nên cửa sổ hai con trỏ đếm hết các mảng con đó trong O(n): mỗi r góp r − l + 1. Mảng con có đúng k loại = số có tối đa k loại trừ số có tối đa k − 1 loại. Hai lượt: O(n) thời gian, O(k) bộ nhớ cho Map. Tổng có thể tới n(n+1)/2 ≈ 2·10¹⁰ — số JS chứa chính xác, Java dùng long.'],
  kn: ['sliding window', 'at-most trick', 'hash map'],
  tns: [tn('at-most trick', 'mẹo "tối đa k" trừ "tối đa k − 1"'), tn('distinct count', 'số phần tử khác nhau'), tn('subarray', 'mảng con (đoạn liên tiếp)')],
  dau: `/**
 * items: number[] (product IDs), k: number
 * returns how many contiguous stretches contain exactly k different products
 */
function basketsWithExactlyK(items, k) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — exactly(k) = atMost(k) − atMost(k − 1), each with a sliding window.\n' + nguon(basketsWithExactlyK),
  viDu: vd('basketsWithExactlyK', basketsWithExactlyK,
    [[[7, 3, 7, 5, 3], 2], '[7,3], [3,7], [7,5], [5,3], [7,3,7] ⇒ 5.', '[7,3], [3,7], [7,5], [5,3], [7,3,7] ⇒ 5.'],
    [[[4, 4, 4], 1], 'Every stretch has one kind: 3 + 2 + 1 = 6.', 'Đoạn nào cũng có một loại: 3 + 2 + 1 = 6.']),
  cases: [
    { args: [[7, 3, 7, 5, 3], 2] },
    { args: [[4, 4, 4], 1] },
    { args: [[1, 2], 3], moTa: ['k larger than the number of kinds', 'k lớn hơn số loại'] },
    { args: [[], 1], an: true },
    { args: [[9], 1], an: true },
    { args: [[1, 2, 1, 2, 3], 2], an: true },
    { args: [[1, 2, 1, 3, 4], 3], an: true },
    { args: [[5, 5, 6, 6, 7, 7, 5], 2], an: true },
    { args: [[1, 2, 3, 4, 5], 5], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 scans (one Set per start times out)', 'Hiệu năng: 200 000 lần quét (một Set cho mỗi điểm đầu thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 1 + R(50); var b = new Array(n); for (var j = 0; j < n; j++) b[j] = 1 + R(3); return [basketsWithExactlyK(a, 50), basketsWithExactlyK(b, 3), basketsWithExactlyK(a, 20)];',
  }],
  saiMau: [
    { ten: ['A growing Set from every start, O(n²)', 'Một Set lớn dần từ mọi điểm đầu, O(n²)'], chiHieuNang: true, ma: 'function basketsWithExactlyK(items, k) {\n  var c = 0;\n  for (var s = 0; s < items.length; s++) { var set = new Set(); for (var e = s; e < items.length; e++) { set.add(items[e]); if (set.size === k) c++; else if (set.size > k) break; } }\n  return c;\n}\n' },
    { ten: ['One window counting r − l + 1 when it has exactly k kinds', 'Một cửa sổ cộng r − l + 1 khi có đúng k loại'], ma: 'function basketsWithExactlyK(items, k) {\n  var cnt = new Map(), l = 0, t = 0;\n  for (var r = 0; r < items.length; r++) { cnt.set(items[r], (cnt.get(items[r]) || 0) + 1); while (cnt.size > k) { var c = cnt.get(items[l]) - 1; if (c === 0) cnt.delete(items[l]); else cnt.set(items[l], c); l++; } if (cnt.size === k) t += r - l + 1; }\n  return t;\n}\n' },
  ],
});

export default mod('dsa-2-2-cua-so', '2.2 Sliding window: fixed and variable size', [W1, W2, W3, W4, W5, W6, W7]);
