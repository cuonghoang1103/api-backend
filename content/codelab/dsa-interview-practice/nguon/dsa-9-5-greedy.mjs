/** Coding Interview Prep · 9.5 — Tham lam: khi nào chọn tốt nhất trước mắt là tốt nhất cả bài (và chứng minh bằng hoán đổi / "luôn đi trước"), khi nào thì sai. Chia suất ăn (sắp + hai con trỏ), thối tiền căng-tin, chia hai cơ sở (sắp theo chênh lệch), tách lô hàng (vị trí cuối), phủ hành lang bằng bộ phát (Jump Game II), đổ xăng ít lần nhất (heap). Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Chia suất ăn: sắp cả hai, suất nhỏ nhất vừa đủ ── */
function happyStudents(appetites, portions) {
  var a = appetites.slice().sort(function (x, y) { return x - y; });
  var p = portions.slice().sort(function (x, y) { return x - y; });
  var i = 0; // next (least hungry) student still waiting
  for (var j = 0; j < p.length && i < a.length; j++) {
    if (p[j] >= a[i]) i++; // the smallest portion that satisfies the least hungry student goes to them
    // otherwise portion j is too small for everyone left — skip it
  }
  return i;
}
const G1 = bai({
  ten: 'Volunteer lunch: feed as many students as possible', kho: 'EASY', phut: 15, ham: 'happyStudents',
  kieu: { args: ['int[]', 'int[]'], ra: 'int' },
  en: `<p>After a volunteer event the club has leftover lunch boxes of sizes <code>portions</code>. Student <code>i</code> is only satisfied by a box of size at least <code>appetites[i]</code>. Each box goes to at most one student and each student gets at most one box.</p>
<p>Write <code>happyStudents(appetites, portions)</code> returning the maximum number of satisfied students.</p>
<p>Equivalent LeetCode pattern: <i>Assign Cookies</i>. Large check: 200 000 students and boxes.</p>`,
  vi: `<p>Sau buổi tình nguyện, CLB còn dư các hộp cơm cỡ <code>portions</code>. Sinh viên <code>i</code> chỉ no khi nhận hộp cỡ ít nhất <code>appetites[i]</code>. Mỗi hộp cho tối đa một người và mỗi người nhận tối đa một hộp.</p>
<p>Viết <code>happyStudents(appetites, portions)</code> trả về số sinh viên no nhiều nhất.</p>
<p>Tương đương dạng LeetCode: <i>Assign Cookies</i>. Kiểm lớn: 200 000 sinh viên và hộp.</p>`,
  dauVao: ['appetites, portions — arrays of positive integers.', 'appetites, portions — mảng số nguyên dương.'],
  dauRa: ['number — maximum satisfied students.', 'number — số sinh viên no nhiều nhất.'],
  rangBuoc: [['0 ≤ lengths ≤ 200 000; values ≤ 10⁹.', '0 ≤ độ dài ≤ 200 000; giá trị ≤ 10⁹.'], ['Target O(n log n). Do not modify the inputs.', 'Mục tiêu O(n log n). Không sửa đầu vào.']],
  goiY: [
    ['Sort both arrays. The least hungry student is the easiest to satisfy — give them the smallest box that works.', 'Sắp cả hai mảng. Người ít đói nhất dễ làm no nhất — đưa họ hộp nhỏ nhất vừa đủ.'],
    ['Two pointers: walk the boxes from small to large; if the box fits the current student, both advance, otherwise only the box pointer moves (that box is too small for everyone left).', 'Hai con trỏ: đi các hộp từ nhỏ tới lớn; nếu hộp vừa người hiện tại thì cả hai tiến, không thì chỉ con trỏ hộp tiến (hộp đó quá nhỏ với mọi người còn lại).'],
  ],
  loi: [
    ['Serving students in input order with the first box that fits: a big box can be wasted on a small appetite.', 'Phục vụ theo thứ tự đầu vào với hộp đầu tiên vừa: hộp to có thể bị phí cho người ăn ít.'],
    ['For each student scanning all boxes for the smallest unused fit: correct but O(n²) — 4·10¹⁰ steps on the large check.', 'Với mỗi sinh viên quét mọi hộp tìm hộp nhỏ nhất chưa dùng vừa đủ: đúng nhưng O(n²) — 4·10¹⁰ bước ở kiểm lớn.'],
    ['Sorting with the default <code>sort()</code>: it compares as strings, so 100 comes before 9.', 'Sắp bằng <code>sort()</code> mặc định: so dạng chuỗi, nên 100 đứng trước 9.'],
  ],
  gt: ['Exchange argument: take an optimal assignment. If the least hungry student is unserved, or served by a box larger than the smallest box b that fits them, we can swap b in (giving their old box, or nothing, to whoever had b) without losing anyone — every student who could use b can use a larger box too. So some optimal solution gives the least hungry student the smallest fitting box, and the rest is the same problem on fewer items. Sorting dominates: O(n log n) time, O(n) for the copies.', 'Lập luận hoán đổi: lấy một cách chia tối ưu. Nếu người ít đói nhất không được phục vụ, hoặc nhận hộp lớn hơn hộp nhỏ nhất b vừa họ, ta đổi b vào (đưa hộp cũ của họ, hoặc không gì, cho người đang giữ b) mà không mất ai — ai dùng được b thì cũng dùng được hộp lớn hơn. Vậy có một lời giải tối ưu đưa người ít đói nhất hộp nhỏ nhất vừa đủ, phần còn lại là cùng bài toán với ít phần tử hơn. Sắp xếp chiếm phần lớn: O(n log n) thời gian, O(n) cho bản sao.'],
  kn: ['greedy', 'two pointers', 'exchange argument'],
  tns: [tn('greedy', 'tham lam'), tn('exchange argument', 'lập luận hoán đổi'), tn('two pointers', 'hai con trỏ'), tn('matching', 'ghép cặp')],
  dau: `/**
 * appetites: number[], portions: number[]
 * returns the maximum number of students that get a box of size >= their appetite
 */
function happyStudents(appetites, portions) {
  // Write your solution here
  return Math.min(appetites.length, portions.length);
}
`,
  giai: '// Reference solution — sort both, give the least hungry student the smallest box that fits.\n' + nguon(happyStudents),
  cases: [
    { args: [[1, 2, 3], [1, 1]], moTa: ['Two boxes of 1 ⇒ 1 student', 'Hai hộp cỡ 1 ⇒ 1 người'] },
    { args: [[2, 1], [1, 2, 3]], moTa: ['Everyone fed ⇒ 2', 'Ai cũng no ⇒ 2'] },
    { args: [[5, 9], [3]], moTa: ['Box too small ⇒ 0', 'Hộp quá nhỏ ⇒ 0'] },
    { args: [[], [1, 2]], an: true },
    { args: [[3], []], an: true },
    { args: [[10, 9, 100], [100, 10, 9]], an: true, moTa: ['Numeric sort, not string sort', 'Sắp theo số, không theo chuỗi'] },
    { args: [[1, 5], [6, 2]], an: true, moTa: ['Input order would give 6 to the first student', 'Theo thứ tự đầu vào sẽ đưa hộp 6 cho người đầu'] },
    { args: [[4, 4, 4, 4], [4, 4, 3, 5, 1]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 students and boxes (scanning all boxes per student ⇒ O(n²), times out)', 'Hiệu năng: 200 000 sinh viên và hộp (quét mọi hộp cho mỗi người ⇒ O(n²), hết giờ)'],
    than: 'var a = [], p = []; for (var i = 0; i < 200000; i++) { a.push(1 + R(1000000)); p.push(1 + R(1000000)); } var a0 = a[0]; return [happyStudents(a, p), a[0] === a0];',
  }],
  saiMau: [
    { ten: ['For each student, scan for the smallest fitting box (O(n²))', 'Mỗi người quét tìm hộp nhỏ nhất vừa đủ (O(n²))'], chiHieuNang: true, ma: 'function happyStudents(appetites, portions) {\n  var a = appetites.slice().sort(function (x, y) { return x - y; }), used = new Array(portions.length).fill(false), c = 0;\n  for (var x of a) { var bj = -1; for (var j = 0; j < portions.length; j++) if (!used[j] && portions[j] >= x && (bj < 0 || portions[j] < portions[bj])) bj = j; if (bj >= 0) { used[bj] = true; c++; } }\n  return c;\n}\n' },
    { ten: ['Input order, first box that fits', 'Theo thứ tự đầu vào, hộp đầu tiên vừa'], ma: 'function happyStudents(appetites, portions) {\n  var used = new Array(portions.length).fill(false), c = 0;\n  for (var x of appetites) for (var j = 0; j < portions.length; j++) if (!used[j] && portions[j] >= x) { used[j] = true; c++; break; }\n  return c;\n}\n' },
  ],
});

/* ── 2. Thối tiền căng-tin: giữ lại tờ linh hoạt nhất ── */
function cashierChange(bills) {
  var tens = 0, twenties = 0; // 50k notes are never given back as change, no need to count them
  for (var i = 0; i < bills.length; i++) {
    var b = bills[i];
    if (b === 10) tens++;
    else if (b === 20) { if (tens === 0) return false; tens--; twenties++; }
    else { // 50k: change 40k — prefer 20 + 10 + 10, because a 10 is needed by EVERY kind of change and a 20 is not
      if (twenties > 0 && tens >= 2) { twenties--; tens -= 2; }
      else if (tens >= 4) tens -= 4;
      else return false;
    }
  }
  return true;
}
const G2 = bai({
  ten: 'Canteen cashier: can everyone get their change?', kho: 'EASY', phut: 15, ham: 'cashierChange',
  kieu: { args: ['int[]'], ra: 'bool' },
  en: `<p>The canteen sells iced tea at <b>10k</b> each. Customers queue and pay one at a time with a single note of <code>10</code>, <code>20</code> or <code>50</code> (thousand đồng), listed in <code>bills</code>. The cashier starts with an empty drawer and must give exact change immediately, using only notes received earlier.</p>
<p>Write <code>cashierChange(bills)</code> returning <code>true</code> if every customer can be given correct change.</p>
<p>Equivalent LeetCode pattern: <i>Lemonade Change</i>, with 10/20/50 notes. The greedy question is which notes to hand back for a 50: there is a choice, and only one choice is always safe.</p>`,
  vi: `<p>Căng-tin bán trà đá giá <b>10k</b> một cốc. Khách xếp hàng trả lần lượt bằng một tờ <code>10</code>, <code>20</code> hoặc <code>50</code> (nghìn đồng), liệt kê trong <code>bills</code>. Thu ngân bắt đầu với ngăn kéo rỗng và phải thối đúng ngay, chỉ bằng các tờ đã nhận trước đó.</p>
<p>Viết <code>cashierChange(bills)</code> trả về <code>true</code> nếu thối được cho mọi khách.</p>
<p>Tương đương dạng LeetCode: <i>Lemonade Change</i>, với tờ 10/20/50. Câu hỏi tham lam là thối tờ nào cho khách trả 50: có lựa chọn, và chỉ một lựa chọn luôn an toàn.</p>`,
  dauVao: ['bills — array of 10, 20 or 50.', 'bills — mảng các giá trị 10, 20 hoặc 50.'],
  dauRa: ['boolean.', 'boolean.'],
  rangBuoc: [['0 ≤ bills.length ≤ 100 000.', '0 ≤ bills.length ≤ 100 000.']],
  goiY: [
    ['Only counts matter: how many 10s and 20s are in the drawer.', 'Chỉ số lượng là quan trọng: trong ngăn có bao nhiêu tờ 10 và 20.'],
    ['A 20 needs one 10 back. A 50 needs 40 back: either 20 + 10 + 10 or 10 × 4. Prefer giving the 20 — tens are needed by every kind of change, twenties only for 50s.', 'Tờ 20 cần thối một tờ 10. Tờ 50 cần thối 40: hoặc 20 + 10 + 10, hoặc 10 × 4. Ưu tiên đưa tờ 20 — tờ 10 cần cho mọi kiểu thối, tờ 20 chỉ cho tờ 50.'],
  ],
  loi: [
    ['Giving four 10s for a 50 whenever possible: the drawer runs out of 10s while useless 20s pile up.', 'Thối bốn tờ 10 cho tờ 50 mỗi khi được: ngăn kéo cạn tờ 10 trong khi tờ 20 vô dụng chất đống.'],
    ['Checking only the total amount in the drawer: 40k as two 20s cannot give change for a 20.', 'Chỉ kiểm tổng tiền trong ngăn: 40k dạng hai tờ 20 không thối được cho tờ 20.'],
    ['Forgetting that the 10 for a 20 must exist first (starting with a 20 ⇒ false).', 'Quên rằng phải có tờ 10 trước khi thối cho tờ 20 (khách đầu trả 20 ⇒ false).'],
  ],
  gt: ['Whenever both options for a 50 are available, giving 20 + 10 + 10 leaves the drawer with (tens + 2, twenties − 1) compared with the other option — two extra tens for one twenty. Any future payment that the other option could serve can still be served (a 20 used later for change can be replaced by two 10s), so the greedy choice "stays ahead". The other decisions are forced. One pass, O(n) time, O(1) memory.', 'Mỗi khi cả hai cách thối cho tờ 50 đều làm được, đưa 20 + 10 + 10 để lại ngăn kéo (10 nhiều hơn 2, 20 ít hơn 1) so với cách kia — thêm hai tờ 10 đổi một tờ 20. Mọi lần trả sau mà cách kia phục vụ được thì cách này vẫn phục vụ được (tờ 20 dùng để thối về sau thay được bằng hai tờ 10), nên lựa chọn tham lam "luôn đi trước". Các quyết định khác là bắt buộc. Một lượt, O(n) thời gian, O(1) bộ nhớ.'],
  kn: ['greedy', 'simulation', 'stays-ahead argument'],
  tns: [tn('change', 'tiền thối'), tn('stays ahead', 'luôn đi trước', 'sau mỗi bước, lựa chọn tham lam không tệ hơn mọi lựa chọn khác.'), tn('simulation', 'mô phỏng'), tn('greedy choice', 'lựa chọn tham lam')],
  dau: `/**
 * bills: number[] — each 10, 20 or 50 (price is 10)
 * returns true if exact change can be given to every customer in order
 */
function cashierChange(bills) {
  // Write your solution here
  return true;
}
`,
  giai: '// Reference solution — count 10s and 20s; for a 50 prefer giving 20 + 10 + 10.\n' + nguon(cashierChange),
  cases: [
    { args: [[10, 10, 20, 10, 50]], moTa: ['50 gets 20 + 10 + 10', '50 nhận 20 + 10 + 10'] },
    { args: [[20]], moTa: ['First customer pays 20 ⇒ false', 'Khách đầu trả 20 ⇒ false'] },
    { args: [[10, 10, 10, 10, 10, 20, 50, 20]], moTa: ['Giving four 10s for the 50 would fail the last customer', 'Thối bốn tờ 10 cho tờ 50 sẽ làm hỏng khách cuối'] },
    { args: [[]], an: true },
    { args: [[10, 20, 20]], an: true },
    { args: [[10, 10, 10, 10, 50]], an: true, moTa: ['Only four 10s available ⇒ use them', 'Chỉ có bốn tờ 10 ⇒ dùng chúng'] },
    { args: [[10, 20, 50]], an: true, moTa: ['20 + only one 10 ⇒ false', '20 + chỉ một tờ 10 ⇒ false'] },
    { args: [[10, 10, 20, 20, 10, 10, 50, 10, 50]], an: true },
    { args: [[50, 10]], an: true },
  ],
  saiMau: [
    { ten: ['Prefers four 10s for a 50', 'Ưu tiên bốn tờ 10 cho tờ 50'], ma: 'function cashierChange(bills) {\n  var t = 0, w = 0;\n  for (var b of bills) {\n    if (b === 10) t++;\n    else if (b === 20) { if (!t) return false; t--; w++; }\n    else if (t >= 4) t -= 4; else if (w && t >= 2) { w--; t -= 2; } else return false;\n  }\n  return true;\n}\n' },
    { ten: ['Checks only the total in the drawer', 'Chỉ kiểm tổng tiền trong ngăn'], ma: 'function cashierChange(bills) {\n  var total = 0;\n  for (var b of bills) { if (total < b - 10) return false; total += 10; }\n  return true;\n}\n' },
  ],
});

/* ── 3. Chia hai cơ sở: sắp theo chênh lệch chi phí ── */
function assignCampus(costs) {
  var c = costs.slice().sort(function (x, y) { return (x[0] - x[1]) - (y[0] - y[1]); }); // most "A-leaning" students first
  var half = c.length / 2, total = 0;
  for (var i = 0; i < c.length; i++) total += i < half ? c[i][0] : c[i][1]; // first half → campus A, rest → B
  return total;
}
const G3 = bai({
  ten: 'Orientation week: send exactly half the students to each campus', kho: 'MEDIUM', phut: 25, ham: 'assignCampus',
  kieu: { args: ['int[][]'], ra: 'long' },
  en: `<p>For orientation week, <code>2m</code> new students must be split evenly: exactly <code>m</code> go to campus A (Hòa Lạc) and <code>m</code> to campus B (downtown). <code>costs[i] = [a, b]</code> is the travel allowance the university pays if student <code>i</code> goes to A or to B.</p>
<p>Write <code>assignCampus(costs)</code> returning the minimum total allowance.</p>
<p>Equivalent LeetCode pattern: <i>Two City Scheduling</i>. Sending each student to their cheaper campus breaks the "exactly half" rule; a DP over (students, how many in A) is correct but O(m²). Large check: 100 000 students.</p>`,
  vi: `<p>Tuần định hướng, <code>2m</code> tân sinh viên phải chia đều: đúng <code>m</code> người tới cơ sở A (Hòa Lạc) và <code>m</code> người tới cơ sở B (nội thành). <code>costs[i] = [a, b]</code> là tiền đi lại trường trả nếu sinh viên <code>i</code> tới A hoặc tới B.</p>
<p>Viết <code>assignCampus(costs)</code> trả về tổng tiền nhỏ nhất.</p>
<p>Tương đương dạng LeetCode: <i>Two City Scheduling</i>. Cho mỗi người tới cơ sở rẻ hơn với họ thì phá luật "đúng một nửa"; DP theo (sinh viên, số người ở A) thì đúng nhưng O(m²). Kiểm lớn: 100 000 sinh viên.</p>`,
  dauVao: ['costs — array of 2m pairs [a, b] of non-negative integers.', 'costs — mảng 2m cặp [a, b] số nguyên không âm.'],
  dauRa: ['number — minimum total.', 'number — tổng nhỏ nhất.'],
  rangBuoc: [['0 ≤ 2m ≤ 100 000 (even); 0 ≤ a, b ≤ 10⁶.', '0 ≤ 2m ≤ 100 000 (chẵn); 0 ≤ a, b ≤ 10⁶.'], ['Target O(n log n).', 'Mục tiêu O(n log n).']],
  goiY: [
    ['Pretend everyone goes to B first. Moving student i to A changes the total by <code>a − b</code>.', 'Giả sử ban đầu mọi người tới B. Chuyển sinh viên i sang A làm tổng thay đổi <code>a − b</code>.'],
    ['You must move exactly m students — pick the m smallest values of <code>a − b</code>: sort by <code>a − b</code>, first half to A, second half to B.', 'Bạn phải chuyển đúng m người — chọn m giá trị <code>a − b</code> nhỏ nhất: sắp theo <code>a − b</code>, nửa đầu tới A, nửa sau tới B.'],
  ],
  loi: [
    ['Each student to their cheaper campus, then "fix" the counts by moving arbitrary students: the fix ignores how much each move costs.', 'Mỗi người tới cơ sở rẻ hơn với họ, rồi "sửa" số lượng bằng cách chuyển bừa: phần sửa bỏ qua chi phí của từng lần chuyển.'],
    ['Sorting by <code>a</code> (cheapest to A first) instead of by the difference: a student cheap for A may be even cheaper for B.', 'Sắp theo <code>a</code> (rẻ nhất tới A trước) thay vì theo chênh lệch: một người rẻ khi tới A có thể còn rẻ hơn khi tới B.'],
    ['A DP <code>dp[i][k]</code> (first i students, k in A): correct, but 2.5·10⁹ states for 100 000 students.', 'DP <code>dp[i][k]</code> (i người đầu, k người ở A): đúng, nhưng 2,5·10⁹ trạng thái với 100 000 sinh viên.'],
  ],
  gt: ['Total = Σ b + Σ over students sent to A of (a − b). Σ b is fixed, so we must choose exactly m students minimising the sum of their (a − b) — obviously the m smallest differences. Sorting by difference and splitting in the middle achieves exactly that (ties do not matter). O(n log n) time, O(n) memory for the sorted copy. This is the cleanest kind of greedy proof: rewrite the objective until the choice becomes "take the k smallest".', 'Tổng = Σ b + Σ theo người tới A của (a − b). Σ b cố định, nên phải chọn đúng m người sao cho tổng (a − b) của họ nhỏ nhất — hiển nhiên là m chênh lệch nhỏ nhất. Sắp theo chênh lệch rồi chia đôi ở giữa làm đúng điều đó (hoà nhau không ảnh hưởng). O(n log n) thời gian, O(n) bộ nhớ cho bản sao đã sắp. Đây là kiểu chứng minh tham lam gọn nhất: viết lại hàm mục tiêu tới khi lựa chọn thành "lấy k cái nhỏ nhất".'],
  kn: ['greedy', 'sorting by difference', 'objective rewriting'],
  tns: [tn('difference', 'chênh lệch'), tn('objective', 'hàm mục tiêu'), tn('balanced split', 'chia cân bằng'), tn('greedy', 'tham lam')],
  dau: `/**
 * costs: [a, b][] — allowance if the student goes to campus A or B (even length)
 * returns the minimum total with exactly half the students at each campus
 */
function assignCampus(costs) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — sort by a - b; first half to A, second half to B.\n' + nguon(assignCampus),
  cases: [
    { args: [[[10, 20], [30, 200], [400, 50], [30, 20]]], moTa: ['A: 10 + 30, B: 50 + 20 ⇒ 110', 'A: 10 + 30, B: 50 + 20 ⇒ 110'] },
    { args: [[[5, 1], [6, 2]]], moTa: ['Both prefer B, but one must go to A ⇒ 7', 'Cả hai thích B, nhưng một người phải tới A ⇒ 7'] },
    { args: [[]], moTa: ['Nobody ⇒ 0', 'Không ai ⇒ 0'] },
    { args: [[[1, 1], [1, 1]]], an: true },
    { args: [[[259, 770], [448, 54], [926, 667], [184, 139], [840, 118], [577, 469]]], an: true },
    { args: [[[1, 100], [2, 200], [3, 300], [4, 400]]], an: true, moTa: ['Sorting by a alone picks the wrong pair', 'Sắp chỉ theo a chọn sai cặp'] },
    { args: [[[0, 0], [1000000, 0], [0, 1000000], [500, 500]]], an: true },
    { args: [[[7, 3], [9, 2], [4, 8], [6, 6], [10, 1], [2, 9]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 students (DP over (student, count in A) ⇒ O(m²), times out)', 'Hiệu năng: 100 000 sinh viên (DP theo (sinh viên, số người ở A) ⇒ O(m²), hết giờ)'],
    than: 'var c = []; for (var i = 0; i < 100000; i++) c.push([R(1000001), R(1000001)]); return assignCampus(c);',
  }],
  saiMau: [
    { ten: ['DP over (student, count in A)', 'DP theo (sinh viên, số người ở A)'], chiHieuNang: true, ma: 'function assignCampus(costs) {\n  var n = costs.length, m = n / 2, dp = new Array(m + 1).fill(Infinity); dp[0] = 0;\n  for (var i = 0; i < n; i++) { for (var k = Math.min(i + 1, m); k >= 0; k--) { var viaB = dp[k] + costs[i][1], viaA = k > 0 ? dp[k - 1] + costs[i][0] : Infinity; dp[k] = Math.min(viaA, viaB); } }\n  return dp[m];\n}\n' },
    { ten: ['Sort by a only', 'Chỉ sắp theo a'], ma: 'function assignCampus(costs) {\n  var c = costs.slice().sort(function (x, y) { return x[0] - y[0]; }), t = 0;\n  for (var i = 0; i < c.length; i++) t += i < c.length / 2 ? c[i][0] : c[i][1];\n  return t;\n}\n' },
  ],
});

/* ── 4. Tách lô hàng: cắt ngay khi đi qua vị trí cuối của mọi mã đã gặp ── */
function splitBatches(ids) {
  var last = new Map();
  for (var i = 0; i < ids.length; i++) last.set(ids[i], i); // last position of every id
  var out = [], start = 0, end = 0;
  for (var j = 0; j < ids.length; j++) {
    var l = last.get(ids[j]);
    if (l > end) end = l;                // this batch must stretch at least to the last copy of ids[j]
    if (j === end) { out.push(end - start + 1); start = j + 1; } // nothing inside reaches further ⇒ cut here (as early as possible)
  }
  return out;
}
const G4 = bai({
  ten: 'Warehouse conveyor: cut into as many batches as possible', kho: 'MEDIUM', phut: 25, ham: 'splitBatches',
  kieu: { args: ['int[]'], ra: 'int[]' },
  en: `<p>Parcels for FPT dorms arrive on a conveyor in the order <code>ids</code> (each number is a customer ID; one customer can have several parcels). The warehouse cuts the line into consecutive batches, and every customer's parcels must all be in the <b>same</b> batch. More batches means more trucks can leave early.</p>
<p>Write <code>splitBatches(ids)</code> returning the sizes of the batches, left to right, when the line is cut into <b>as many batches as possible</b>. Empty input ⇒ <code>[]</code>.</p>
<p>Equivalent LeetCode pattern: <i>Partition Labels</i> (here with numeric IDs instead of 26 letters, so a per-element <code>lastIndexOf</code> is O(n²)). Large check: 200 000 parcels.</p>`,
  vi: `<p>Bưu kiện gửi tới ký túc xá FPT chạy trên băng chuyền theo thứ tự <code>ids</code> (mỗi số là mã khách hàng; một khách có thể có nhiều bưu kiện). Kho cắt dòng thành các lô liên tiếp, và mọi bưu kiện của cùng một khách phải nằm trong <b>cùng</b> một lô. Càng nhiều lô thì càng nhiều xe xuất phát sớm.</p>
<p>Viết <code>splitBatches(ids)</code> trả về kích thước các lô, từ trái sang phải, khi cắt thành <b>nhiều lô nhất có thể</b>. Đầu vào rỗng ⇒ <code>[]</code>.</p>
<p>Tương đương dạng LeetCode: <i>Partition Labels</i> (ở đây mã là số thay vì 26 chữ cái, nên gọi <code>lastIndexOf</code> cho từng phần tử là O(n²)). Kiểm lớn: 200 000 bưu kiện.</p>`,
  dauVao: ['ids — array of positive integers.', 'ids — mảng số nguyên dương.'],
  dauRa: ['number[] — batch sizes, left to right.', 'number[] — kích thước các lô, trái sang phải.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 1 ≤ ids[i] ≤ 10⁹.', '0 ≤ n ≤ 200 000; 1 ≤ ids[i] ≤ 10⁹.'], ['Target O(n).', 'Mục tiêu O(n).']],
  goiY: [
    ['First pass: record the LAST position of every ID in a Map.', 'Lượt đầu: ghi vị trí CUỐI của mọi mã vào một Map.'],
    ['Second pass: the current batch must extend to <code>end = max(last[id])</code> over the parcels seen in it. When the index reaches <code>end</code>, cut — as early as legally possible.', 'Lượt hai: lô hiện tại phải kéo dài tới <code>end = max(last[id])</code> qua các bưu kiện đã gặp trong lô. Khi chỉ số chạm <code>end</code>, cắt — sớm nhất mà vẫn hợp lệ.'],
  ],
  loi: [
    ['Calling <code>ids.lastIndexOf(x)</code> for every parcel: O(n) each ⇒ O(n²) when IDs are mostly distinct.', 'Gọi <code>ids.lastIndexOf(x)</code> cho mọi bưu kiện: mỗi lần O(n) ⇒ O(n²) khi mã gần như khác nhau.'],
    ['Cutting as soon as the current ID does not appear again later — forgetting earlier IDs in the same batch that still reach further.', 'Cắt ngay khi mã hiện tại không còn xuất hiện về sau — quên các mã trước đó trong cùng lô vẫn còn kéo xa hơn.'],
    ['Returning start/end positions or the batches themselves instead of their sizes.', 'Trả vị trí đầu/cuối hoặc chính các lô thay vì kích thước của chúng.'],
  ],
  gt: ['Any valid cut must lie after the last copy of every ID that appears before it, so the earliest legal cut after <code>start</code> is exactly the first index j where j equals the running maximum of last positions. Cutting there is safe ("stays ahead"): it leaves the longest possible remainder, and the remainder\'s best split is independent of the prefix. Repeating gives the maximum number of batches. Two linear passes with a Map: O(n) time, O(distinct IDs) memory.', 'Mọi chỗ cắt hợp lệ đều phải nằm sau bản cuối của mọi mã xuất hiện trước nó, nên chỗ cắt hợp lệ sớm nhất sau <code>start</code> đúng là chỉ số j đầu tiên mà j bằng max vị trí cuối đang chạy. Cắt ở đó là an toàn ("luôn đi trước"): nó để lại phần còn lại dài nhất có thể, và cách chia tốt nhất của phần còn lại không phụ thuộc phần đầu. Lặp lại cho số lô lớn nhất. Hai lượt tuyến tính với Map: O(n) thời gian, O(số mã khác nhau) bộ nhớ.'],
  kn: ['greedy', 'last occurrence', 'partitioning'],
  tns: [tn('last occurrence', 'lần xuất hiện cuối'), tn('partition', 'phân đoạn'), tn('running maximum', 'max đang chạy'), tn('earliest cut', 'chỗ cắt sớm nhất')],
  dau: `/**
 * ids: number[] — customer ID of each parcel in conveyor order
 * returns batch sizes when cut into the most batches with each customer in one batch
 */
function splitBatches(ids) {
  // Write your solution here
  return [ids.length];
}
`,
  giai: '// Reference solution — last position of each id, then cut when the index reaches the running max of last positions.\n' + nguon(splitBatches),
  cases: [
    { args: [[7, 3, 7, 5, 5, 9, 2, 9]], moTa: ['[7,3,7] [5,5] [9,2,9] ⇒ [3, 2, 3]', '[7,3,7] [5,5] [9,2,9] ⇒ [3, 2, 3]'] },
    { args: [[1, 2, 3, 4]], moTa: ['All distinct ⇒ four batches of 1', 'Toàn mã khác nhau ⇒ bốn lô cỡ 1'] },
    { args: [[4, 1, 2, 4]], moTa: ['First and last equal ⇒ one batch', 'Đầu và cuối trùng ⇒ một lô'] },
    { args: [[]], an: true },
    { args: [[42]], an: true },
    { args: [[1, 2, 1, 3, 2, 4]], an: true, moTa: ['Earlier ID 2 still reaches further', 'Mã 2 trước đó vẫn còn kéo xa hơn'] },
    { args: [[5, 5, 5, 6, 6, 7]], an: true },
    { args: [[9, 8, 7, 8, 9, 1, 2, 2, 1, 3]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 parcels with mostly distinct IDs (lastIndexOf per parcel ⇒ O(n²), times out)', 'Hiệu năng: 200 000 bưu kiện, mã gần như khác nhau (lastIndexOf cho từng bưu kiện ⇒ O(n²), hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(1 + R(1000000000)); for (var k = 0; k < 300; k++) { var p = R(200000); a[p] = a[R(200000)]; } var r = splitBatches(a); return [r.length, r.reduce(function (s, x) { return s + x; }, 0), Math.max.apply(null, r)];',
  }],
  saiMau: [
    { ten: ['lastIndexOf for every parcel', 'lastIndexOf cho từng bưu kiện'], chiHieuNang: true, ma: 'function splitBatches(ids) {\n  var out = [], start = 0, end = 0;\n  for (var j = 0; j < ids.length; j++) { end = Math.max(end, ids.lastIndexOf(ids[j])); if (j === end) { out.push(end - start + 1); start = j + 1; } }\n  return out;\n}\n' },
    { ten: ['Cut when the current ID does not appear again', 'Cắt khi mã hiện tại không còn xuất hiện'], ma: 'function splitBatches(ids) {\n  var last = new Map(); ids.forEach(function (x, i) { last.set(x, i); });\n  var out = [], start = 0;\n  for (var j = 0; j < ids.length; j++) if (last.get(ids[j]) === j) { out.push(j - start + 1); start = j + 1; }\n  return out;\n}\n' },
  ],
});

/* ── 5. Phủ hành lang bằng ít bộ phát nhất — Jump Game II trên khoảng ── */
function minRepeaters(n, ranges) {
  var reach = new Array(n + 1).fill(0); // reach[l] = furthest right end of a repeater whose coverage starts at l (clamped)
  for (var i = 0; i <= n; i++) {
    var l = Math.max(0, i - ranges[i]), r = Math.min(n, i + ranges[i]);
    if (r > reach[l]) reach[l] = r;
  }
  var count = 0, curEnd = 0, far = 0;
  for (var x = 0; x < n; x++) {
    if (reach[x] > far) far = reach[x];
    if (x === curEnd) {              // we must add a repeater to get past curEnd
      if (far <= x) return -1;       // nothing covering x reaches further ⇒ a gap
      count++;
      curEnd = far;                  // greedy: the one reaching furthest among those starting at or before x
    }
  }
  return count;
}
const G5 = bai({
  ten: 'Library corridor Wi-Fi: switch on the fewest repeaters', kho: 'HARD', phut: 35, ham: 'minRepeaters',
  kieu: { args: ['int', 'int[]'], ra: 'int' },
  en: `<p>The library's long corridor runs from position 0 to position <code>n</code>. At every integer position <code>i</code> (0 … n) there is a Wi-Fi repeater with range <code>ranges[i]</code>: when switched on, it covers the closed segment <code>[i − ranges[i], i + ranges[i]]</code>. To save power the IT team wants to switch on as few repeaters as possible so that the <b>whole</b> segment <code>[0, n]</code> is covered (covering touching segments like [0, 2] and [2, 5] is fine; [0, 2] and [3, 5] leave a gap).</p>
<p>Write <code>minRepeaters(n, ranges)</code> returning the minimum number, or <code>-1</code> if impossible.</p>
<p>Equivalent LeetCode pattern: <i>Minimum Number of Taps to Open to Water a Garden</i> — the lesson's Jump Game II greedy after turning each repeater into "from its left end you can jump to its right end". Large check: n = 100 000 with long ranges.</p>`,
  vi: `<p>Hành lang dài của thư viện chạy từ vị trí 0 tới vị trí <code>n</code>. Ở mỗi vị trí nguyên <code>i</code> (0 … n) có một bộ phát Wi-Fi tầm <code>ranges[i]</code>: khi bật, nó phủ đoạn đóng <code>[i − ranges[i], i + ranges[i]]</code>. Để tiết kiệm điện, đội IT muốn bật ít bộ phát nhất mà <b>toàn bộ</b> đoạn <code>[0, n]</code> được phủ (hai đoạn chạm nhau như [0, 2] và [2, 5] là được; [0, 2] và [3, 5] để hở).</p>
<p>Viết <code>minRepeaters(n, ranges)</code> trả về số nhỏ nhất, hoặc <code>-1</code> nếu không thể.</p>
<p>Tương đương dạng LeetCode: <i>Minimum Number of Taps to Open to Water a Garden</i> — tham lam Jump Game II của bài sau khi biến mỗi bộ phát thành "từ đầu trái nhảy được tới đầu phải". Kiểm lớn: n = 100 000 với tầm xa.</p>`,
  dauVao: ['n ≥ 1; ranges — n + 1 non-negative integers.', 'n ≥ 1; ranges — n + 1 số nguyên không âm.'],
  dauRa: ['number — minimum repeaters, or -1.', 'number — số bộ phát ít nhất, hoặc -1.'],
  rangBuoc: [['1 ≤ n ≤ 100 000; 0 ≤ ranges[i] ≤ 100 000.', '1 ≤ n ≤ 100 000; 0 ≤ ranges[i] ≤ 100 000.'], ['Target O(n).', 'Mục tiêu O(n).']],
  goiY: [
    ['Turn each repeater into an interval and keep, for every left end l (clamped to 0), the furthest right end reachable from l.', 'Biến mỗi bộ phát thành một đoạn và giữ, với mỗi đầu trái l (kẹp về 0), đầu phải xa nhất đi được từ l.'],
    ['Now it is Jump Game II: scan x = 0 … n − 1 tracking <code>far</code>; when x reaches the end of the current coverage, you must switch one more on — choose the one reaching <code>far</code>. If <code>far ≤ x</code> there is a gap.', 'Giờ nó là Jump Game II: quét x = 0 … n − 1, theo dõi <code>far</code>; khi x chạm cuối vùng đang phủ, bắt buộc bật thêm một bộ — chọn bộ với tới <code>far</code>. Nếu <code>far ≤ x</code> thì có khe hở.'],
  ],
  loi: [
    ['DP <code>best[x] = 1 + min best[l]</code> over every repeater covering x: correct, but O(n · range) — 10¹⁰ steps with long ranges.', 'DP <code>best[x] = 1 + min best[l]</code> qua mọi bộ phát phủ x: đúng, nhưng O(n · tầm) — 10¹⁰ bước khi tầm xa.'],
    ['Treating coverage as integer points: [0, 2] and [3, 5] "cover" 0 … 5 as points, but the corridor between 2 and 3 has no signal.', 'Coi vùng phủ là các điểm nguyên: [0, 2] và [3, 5] "phủ" các điểm 0 … 5, nhưng đoạn hành lang giữa 2 và 3 không có sóng.'],
    ['Not clamping <code>i − ranges[i]</code> at 0: a negative index into the reach array is silently ignored.', 'Không kẹp <code>i − ranges[i]</code> về 0: chỉ số âm vào mảng reach bị bỏ qua câm lặng.'],
  ],
  gt: ['After choosing k repeaters, the best possible state is "covered [0, curEnd]" with curEnd as large as possible. Among the repeaters whose interval starts at or before the current frontier, the one reaching furthest gives the largest next frontier, and any solution must use some repeater that starts at or before the frontier (otherwise there is a gap) — so the greedy stays ahead at every step and uses the minimum count. Building <code>reach</code> is O(n), the scan is O(n), memory O(n).', 'Sau khi chọn k bộ phát, trạng thái tốt nhất có thể là "đã phủ [0, curEnd]" với curEnd lớn nhất. Trong các bộ có đoạn bắt đầu ở hoặc trước biên hiện tại, bộ với xa nhất cho biên kế tiếp lớn nhất, và mọi lời giải đều phải dùng một bộ bắt đầu ở hoặc trước biên (không thì có khe) — nên tham lam luôn đi trước ở mọi bước và dùng số lượng nhỏ nhất. Dựng <code>reach</code> O(n), quét O(n), bộ nhớ O(n).'],
  kn: ['greedy', 'interval covering', 'jump game II'],
  tns: [tn('interval covering', 'phủ đoạn'), tn('frontier', 'biên đang phủ'), tn('clamp', 'kẹp giá trị'), tn('gap', 'khe hở')],
  dau: `/**
 * n: corridor length, ranges: number[] (n + 1 values) — repeater at i covers [i - r, i + r]
 * returns the fewest repeaters covering [0, n] completely, or -1
 */
function minRepeaters(n, ranges) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — reach[l] = furthest right end from left end l; then Jump Game II over 0..n.\n' + nguon(minRepeaters),
  cases: [
    { args: [5, [3, 4, 1, 1, 0, 0]], moTa: ['The repeater at 1 covers [−3, 5] ⇒ 1', 'Bộ ở vị trí 1 phủ [−3, 5] ⇒ 1'] },
    { args: [3, [0, 0, 0, 0]], moTa: ['All ranges 0 ⇒ -1', 'Mọi tầm bằng 0 ⇒ -1'] },
    { args: [7, [1, 2, 1, 0, 2, 1, 0, 1]], moTa: ['[0,3] + [2,6] + [6,8] ⇒ 3', '[0,3] + [2,6] + [6,8] ⇒ 3'] },
    { args: [1, [1, 0]], an: true },
    { args: [5, [1, 1, 0, 0, 1, 1]], an: true, moTa: ['[0,2] and [3,5] leave a gap ⇒ -1', '[0,2] và [3,5] để hở ⇒ -1'] },
    { args: [8, [4, 0, 0, 0, 4, 0, 0, 0, 4]], an: true, moTa: ['Touching segments are enough', 'Các đoạn chạm nhau là đủ'] },
    { args: [6, [0, 0, 0, 3, 0, 0, 0]], an: true },
    { args: [10, [0, 2, 0, 0, 3, 0, 0, 0, 2, 1, 0]], an: true },
    { args: [4, [0, 1, 0, 1, 0]], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 100 000 with ranges 20 000 … 50 000 (DP over every covering repeater ⇒ O(n · range), times out)', 'Hiệu năng: n = 100 000 với tầm 20 000 … 50 000 (DP qua mọi bộ phủ ⇒ O(n · tầm), hết giờ)'],
    than: 'var n = 100000, r = []; for (var i = 0; i <= n; i++) r.push(20000 + R(30000)); var s = []; for (var j = 0; j <= n; j++) s.push(R(3)); return [minRepeaters(n, r), minRepeaters(n, s)];',
  }],
  saiMau: [
    { ten: ['DP: best[x] over every repeater covering x (O(n · range))', 'DP: best[x] qua mọi bộ phủ x (O(n · tầm))'], chiHieuNang: true, ma: 'function minRepeaters(n, ranges) {\n  var by = [];\n  for (var i = 0; i <= n; i++) { var l = Math.max(0, i - ranges[i]), r = Math.min(n, i + ranges[i]); (by[l] || (by[l] = [])).push(r); }\n  var best = new Array(n + 1).fill(Infinity); best[0] = 0;\n  for (var s = 0; s <= n; s++) {\n    if (!by[s] || best[s] === Infinity) continue;\n    for (var r2 of by[s]) for (var x = s; x <= r2; x++) if (best[s] + 1 < best[x]) best[x] = best[s] + 1;\n  }\n  return best[n] === Infinity ? -1 : best[n];\n}\n' },
    { ten: ['Integer points instead of segments', 'Điểm nguyên thay vì đoạn'], ma: 'function minRepeaters(n, ranges) {\n  var reach = new Array(n + 2).fill(0);\n  for (var i = 0; i <= n; i++) { var l = Math.max(0, i - ranges[i]), r = Math.min(n, i + ranges[i]); if (r + 1 > reach[l]) reach[l] = r + 1; }\n  var c = 0, cur = 0, far = 0;\n  for (var x = 0; x <= n; x++) { if (reach[x] > far) far = reach[x]; if (x === cur) { if (far <= x) return -1; c++; cur = far; if (cur > n) break; } }\n  return c;\n}\n' },
  ],
});

/* ── 6. Đổ xăng ít lần nhất — tham lam "hồi tố" với max-heap tự viết ── */
function minRefuelStops(target, startFuel, stations) {
  var heap = []; // max-heap of fuel amounts of stations we have PASSED but not used
  function push(v) { heap.push(v); var i = heap.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (heap[p] >= heap[i]) break; var t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } }
  function pop() {
    var top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last; var i = 0;
      for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l] > heap[m]) m = l; if (r < heap.length && heap[r] > heap[m]) m = r; if (m === i) break; var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; }
    }
    return top;
  }
  var fuel = startFuel, stops = 0, i = 0; // fuel = how far we can reach from position 0
  while (fuel < target) {
    while (i < stations.length && stations[i][0] <= fuel) { push(stations[i][1]); i++; } // every station we could have reached
    if (!heap.length) return -1;  // stuck before the target and no reachable station left
    fuel += pop();                // pretend we stopped at the biggest one we passed — decided "in hindsight"
    stops++;
  }
  return stops;
}
const G6 = bai({
  ten: 'Field trip bus: the fewest fuel stops to Ha Long', kho: 'HARD', phut: 40, ham: 'minRefuelStops',
  kieu: { args: ['long', 'long', 'long[][]'], ra: 'int' },
  en: `<p>The class bus drives east from km 0 to the hotel at km <code>target</code>, burning 1 litre per km. It starts with <code>startFuel</code> litres and an unlimited tank. <code>stations</code> lists fuel stops <code>[km, litres]</code> sorted by km (0 &lt; km &lt; target); stopping at one adds all its litres. The bus can reach a station or the hotel with exactly 0 litres left.</p>
<p>Write <code>minRefuelStops(target, startFuel, stations)</code> returning the minimum number of stops, or <code>-1</code> if the hotel cannot be reached.</p>
<p>Equivalent LeetCode pattern: <i>Minimum Number of Refueling Stops</i>. "Stop at every station that is reachable" is wasteful; "decide later" is the trick — drive as far as the fuel allows, and only when stuck pretend you stopped at the <b>largest</b> station already passed (a max-heap). Large check: 100 000 stations.</p>`,
  vi: `<p>Xe của lớp chạy về phía đông từ km 0 tới khách sạn ở km <code>target</code>, tốn 1 lít mỗi km. Xe xuất phát với <code>startFuel</code> lít và bình không giới hạn. <code>stations</code> liệt kê các trạm <code>[km, lít]</code> theo km tăng dần (0 &lt; km &lt; target); dừng ở một trạm thì đổ thêm toàn bộ số lít của nó. Xe tới trạm hoặc khách sạn với đúng 0 lít vẫn được.</p>
<p>Viết <code>minRefuelStops(target, startFuel, stations)</code> trả về số lần dừng ít nhất, hoặc <code>-1</code> nếu không tới được khách sạn.</p>
<p>Tương đương dạng LeetCode: <i>Minimum Number of Refueling Stops</i>. "Gặp trạm nào tới được là dừng" thì phí; mẹo là "quyết định sau" — chạy xa hết mức xăng cho phép, và chỉ khi kẹt mới coi như đã dừng ở trạm <b>lớn nhất</b> đã đi qua (một max-heap). Kiểm lớn: 100 000 trạm.</p>`,
  dauVao: ['target, startFuel — positive integers; stations — [km, litres] sorted by km.', 'target, startFuel — số nguyên dương; stations — [km, lít] theo km tăng.'],
  dauRa: ['number — minimum stops, or -1.', 'number — số lần dừng ít nhất, hoặc -1.'],
  rangBuoc: [['1 ≤ target, startFuel ≤ 10⁹; 0 ≤ stations.length ≤ 100 000; 1 ≤ litres ≤ 10⁹.', '1 ≤ target, startFuel ≤ 10⁹; 0 ≤ stations.length ≤ 100 000; 1 ≤ lít ≤ 10⁹.'], ['Target O(n log n).', 'Mục tiêu O(n log n).']],
  goiY: [
    ['Think of <code>fuel</code> as "the furthest km reachable so far". Every station with km ≤ fuel could have been visited.', 'Coi <code>fuel</code> là "km xa nhất tới được tới giờ". Mọi trạm có km ≤ fuel đều có thể đã ghé.'],
    ['While fuel &lt; target: push the litres of all newly reachable stations into a max-heap; if the heap is empty you are stuck (−1); otherwise pop the largest, add it, count a stop.', 'Khi fuel &lt; target: đẩy số lít của mọi trạm mới tới được vào max-heap; nếu heap rỗng là kẹt (−1); không thì lấy trạm lớn nhất, cộng vào, đếm một lần dừng.'],
    ['Write the heap yourself (push = sift up, pop = move last to root and sift down) — JavaScript has none built in.', 'Tự viết heap (push = đẩy lên, pop = đưa phần tử cuối lên gốc rồi đẩy xuống) — JavaScript không có sẵn.'],
  ],
  loi: [
    ['Stopping at the furthest station you can still reach (the last one before running out): a small station there can cost an extra stop compared with a big one passed earlier.', 'Dừng ở trạm xa nhất còn tới được (trạm cuối trước khi cạn xăng): một trạm nhỏ ở đó có thể làm tốn thêm một lần dừng so với trạm lớn đã đi qua trước đó.'],
    ['Finding the largest passed station by scanning an array each time: O(n) per stop ⇒ O(n²) on the large check.', 'Tìm trạm lớn nhất đã qua bằng cách quét mảng mỗi lần: O(n) mỗi lần dừng ⇒ O(n²) ở kiểm lớn.'],
    ['DP <code>dp[k]</code> = furthest with k stops, updated for every station: correct but O(n²).', 'DP <code>dp[k]</code> = xa nhất với k lần dừng, cập nhật cho mọi trạm: đúng nhưng O(n²).'],
  ],
  gt: ['Exchange argument: suppose an optimal plan makes s stops. Before its first stop the bus can only reach stations with km ≤ startFuel; replacing that stop by the largest such station never reaches less far, and so on inductively — after k stops, the greedy\'s reach is at least that of any plan with k stops. Hence the first k at which reach ≥ target is optimal, and if the heap empties first no plan can continue. Each station is pushed and popped at most once: O(n log n) time, O(n) memory. Sums reach 10¹⁴ at most, exact in a JS number.', 'Lập luận hoán đổi: giả sử một phương án tối ưu dừng s lần. Trước lần dừng đầu xe chỉ tới được các trạm có km ≤ startFuel; thay lần dừng đó bằng trạm lớn nhất trong số đó không bao giờ đi được kém xa hơn, và cứ thế quy nạp — sau k lần dừng, tầm với của tham lam ít nhất bằng của mọi phương án k lần dừng. Vậy k đầu tiên mà tầm với ≥ target là tối ưu, và nếu heap rỗng trước thì không phương án nào đi tiếp được. Mỗi trạm được đẩy vào và lấy ra tối đa một lần: O(n log n) thời gian, O(n) bộ nhớ. Tổng tối đa 10¹⁴, chính xác trong số JS.'],
  kn: ['greedy', 'max-heap', 'deferred decision'],
  tns: [tn('max-heap', 'heap lớn nhất'), tn('deferred decision', 'quyết định hồi tố', 'chỉ chốt lựa chọn khi thật sự cần, chọn cái tốt nhất trong những gì đã thấy.'), tn('reach', 'tầm với'), tn('refuel stop', 'lần dừng đổ xăng')],
  dau: `/**
 * target: number, startFuel: number, stations: [km, litres][] sorted by km
 * returns the minimum number of refuelling stops to reach target, or -1
 */
function minRefuelStops(target, startFuel, stations) {
  // Write your solution here
  return stations.length;
}
`,
  giai: '// Reference solution — drive as far as possible; when stuck, refuel "in hindsight" at the largest passed station (max-heap).\n' + nguon(minRefuelStops),
  cases: [
    { args: [100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]], moTa: ['Stop at km 10 and km 60 ⇒ 2', 'Dừng ở km 10 và km 60 ⇒ 2'] },
    { args: [100, 1, [[10, 100]]], moTa: ['Cannot reach the first station ⇒ -1', 'Không tới được trạm đầu ⇒ -1'] },
    { args: [50, 50, []], moTa: ['Enough fuel already ⇒ 0', 'Đủ xăng sẵn ⇒ 0'] },
    { args: [100, 50, [[25, 30], [50, 25]]], an: true, moTa: ['Exactly 0 litres at the hotel is fine ⇒ 2', 'Tới khách sạn đúng 0 lít vẫn được ⇒ 2'] },
    { args: [100, 50, [[25, 25], [50, 24]]], an: true, moTa: ['One litre short ⇒ -1', 'Thiếu một lít ⇒ -1'] },
    { args: [300, 100, [[50, 200], [100, 10]]], an: true, moTa: ['Stopping at the furthest reachable station wastes a stop', 'Dừng ở trạm xa nhất còn tới được làm phí một lần dừng'] },
    { args: [400, 100, [[50, 10], [100, 200], [250, 150], [300, 10]]], an: true },
    { args: [10, 5, [[5, 5]]], an: true, moTa: ['Reach the station with 0 litres, then the hotel with 0', 'Tới trạm với 0 lít, rồi tới khách sạn với 0 lít'] },
    { args: [500, 100, [[100, 100], [200, 100], [300, 100], [400, 100]]], an: true, moTa: ['Must stop at every station', 'Phải dừng ở mọi trạm'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 small stations, 50 000 already passed before the first stop, tens of thousands of stops (scanning for the largest passed station ⇒ O(n²), times out)', 'Hiệu năng: 100 000 trạm nhỏ, 50 000 trạm đã qua trước lần dừng đầu, hàng chục nghìn lần dừng (quét tìm trạm lớn nhất đã qua ⇒ O(n²), hết giờ)'],
    than: 'var n = 100000, st = []; for (var i = 1; i <= n; i++) st.push([i, 1 + R(3)]); return [minRefuelStops(2 * n, n / 2, st), minRefuelStops(3 * n, n / 2, st)];',
  }],
  saiMau: [
    { ten: ['Scan an array for the largest passed station', 'Quét mảng tìm trạm lớn nhất đã qua'], chiHieuNang: true, ma: 'function minRefuelStops(target, startFuel, stations) {\n  var passed = [], fuel = startFuel, stops = 0, i = 0;\n  while (fuel < target) {\n    while (i < stations.length && stations[i][0] <= fuel) passed.push(stations[i++][1]);\n    if (!passed.length) return -1;\n    var bi = 0; for (var j = 1; j < passed.length; j++) if (passed[j] > passed[bi]) bi = j;\n    fuel += passed[bi]; passed[bi] = passed[passed.length - 1]; passed.pop(); stops++;\n  }\n  return stops;\n}\n' },
    { ten: ['Stop at the furthest reachable station', 'Dừng ở trạm xa nhất còn tới được'], ma: 'function minRefuelStops(target, startFuel, stations) {\n  var fuel = startFuel, stops = 0, i = 0, used = new Array(stations.length).fill(false);\n  while (fuel < target) {\n    var j = -1; for (var k = 0; k < stations.length && stations[k][0] <= fuel; k++) if (!used[k]) j = k;\n    if (j < 0) return -1;\n    used[j] = true; fuel += stations[j][1]; stops++;\n  }\n  return stops;\n}\n' },
  ],
});

export default mod('dsa-9-5-greedy', '9.5 Greedy: when the local best is the global best', [G1, G2, G3, G4, G5, G6]);
