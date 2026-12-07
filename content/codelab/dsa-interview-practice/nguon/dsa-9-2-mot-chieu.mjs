/** Coding Interview Prep · 9.2 — Quy hoạch động một chiều: đếm cách (mod), trạng thái có thêm "độ dài chuỗi", DP trên khoảng đã sắp + tìm nhị phân. Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Đếm cách leo cầu thang có bậc hỏng ── */
function stairWays(n, broken) {
  var MOD = 1000000007;
  var bad = new Set(broken);
  // ways[i] = number of ways to stand on step i; only the last two values are needed
  var prev2 = 0, prev1 = 1; // ways[-1] = 0, ways[0] = 1 (the ground floor is never broken)
  for (var i = 1; i <= n; i++) {
    var cur = bad.has(i) ? 0 : (prev1 + prev2) % MOD; // arrive from i-1 (one step) or i-2 (two steps)
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}
const P1 = bai({
  ten: 'Wet stairs: count the safe ways up', kho: 'EASY', phut: 15, ham: 'stairWays', kieu: '(int n, int[] broken) -> int',
  en: `<p>After the rain, some steps of the outdoor staircase to the Alpha building are wet and slippery. A student standing on the ground (step 0) wants to reach step <code>n</code>, moving up <b>1 or 2 steps</b> at a time and never landing on a step listed in <code>broken</code>.</p>
<p>Write <code>stairWays(n, broken)</code> that returns the number of different ways to reach step <code>n</code>, <b>modulo 1 000 000 007</b>. If step <code>n</code> itself is wet, the answer is 0.</p>`,
  vi: `<p>Sau cơn mưa, vài bậc của cầu thang ngoài trời lên toà Alpha bị ướt và trơn. Một sinh viên đứng ở mặt đất (bậc 0) muốn lên bậc <code>n</code>, mỗi lần bước lên <b>1 hoặc 2 bậc</b> và không bao giờ đặt chân lên bậc có trong <code>broken</code>.</p>
<p>Viết <code>stairWays(n, broken)</code> trả về số cách khác nhau để lên bậc <code>n</code>, <b>modulo 1 000 000 007</b>. Nếu chính bậc <code>n</code> bị ướt thì đáp án là 0.</p>`,
  dauVao: ['n — target step (≥ 0); broken — array of distinct step numbers in 1 … n.', 'n — bậc đích (≥ 0); broken — mảng số bậc không trùng trong 1 … n.'],
  dauRa: ['A number in [0, 1 000 000 007).', 'Một số trong [0, 1 000 000 007).'],
  rangBuoc: [['0 ≤ n ≤ 200 000.', '0 ≤ n ≤ 200 000.'], ['Target: O(n) time, O(1) extra memory besides the set of broken steps.', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ phụ ngoài tập bậc hỏng.']],
  goiY: [
    ['Name the state: <code>ways[i]</code> = number of ways to stand on step i. The last move into step i came from i − 1 or i − 2.', 'Đặt tên trạng thái: <code>ways[i]</code> = số cách đứng ở bậc i. Bước cuối vào bậc i đến từ i − 1 hoặc i − 2.'],
    ['Transition: <code>ways[i] = broken ? 0 : ways[i−1] + ways[i−2]</code>, base <code>ways[0] = 1</code>. Take the modulo at every step, and keep only the last two values.', 'Chuyển trạng thái: <code>ways[i] = hỏng ? 0 : ways[i−1] + ways[i−2]</code>, cơ sở <code>ways[0] = 1</code>. Lấy modulo ở mỗi bước, và chỉ giữ hai giá trị cuối.'],
  ],
  loi: [
    ['Plain recursion <code>f(i) = f(i−1) + f(i−2)</code> without memo: exponential, and for n = 200 000 it also overflows the call stack.', 'Đệ quy trần <code>f(i) = f(i−1) + f(i−2)</code> không nhớ: hàm mũ, và với n = 200 000 còn tràn ngăn xếp gọi hàm.'],
    ['Taking the modulo only at the end: the counts grow like Fibonacci numbers and lose precision after ~78 steps (2⁵³).', 'Chỉ lấy modulo ở cuối: số cách tăng như dãy Fibonacci và mất chính xác sau khoảng 78 bậc (2⁵³).'],
    ['Using <code>broken.includes(i)</code> inside the loop: O(n · |broken|).', 'Dùng <code>broken.includes(i)</code> trong vòng lặp: O(n · |broken|).'],
  ],
  gt: ['The four DP questions: state <code>ways[i]</code>; transition from the only two possible previous steps; base case <code>ways[0] = 1</code> (one way to "be" on the ground — do nothing); answer <code>ways[n]</code>. A wet step simply has 0 ways, which automatically blocks every path through it. Each step is computed once from two values ⇒ O(n) time, and since <code>ways[i]</code> only reads the two previous values two variables suffice. Sums stay below 2·10⁹ before the modulo, far inside the exact range of a JS number.', 'Bốn câu hỏi DP: trạng thái <code>ways[i]</code>; chuyển từ đúng hai bậc trước có thể; cơ sở <code>ways[0] = 1</code> (một cách để "ở" mặt đất — không làm gì); đáp án <code>ways[n]</code>. Bậc ướt đơn giản có 0 cách, tự động chặn mọi đường đi qua nó. Mỗi bậc tính một lần từ hai giá trị ⇒ O(n) thời gian, và vì <code>ways[i]</code> chỉ đọc hai giá trị trước nên hai biến là đủ. Tổng trước khi lấy modulo luôn dưới 2·10⁹, nằm gọn trong vùng chính xác của số JS.'],
  kn: ['1D dynamic programming', 'counting paths', 'modular arithmetic'],
  tns: [tn('state', 'trạng thái'), tn('transition', 'chuyển trạng thái'), tn('base case', 'trường hợp cơ sở'), tn('memoization', 'ghi nhớ kết quả', 'lưu đáp án bài toán con để không tính lại.')],
  dau: `/**
 * n: target step, broken: number[] — wet steps (never land on them)
 * returns the number of ways to reach step n with moves of 1 or 2, modulo 1 000 000 007
 */
function stairWays(n, broken) {
  // Write your solution here
  return 1;
}
`,
  giai: '// Reference solution — ways[i] = ways[i-1] + ways[i-2] (0 on wet steps), rolled into two variables.\n' + nguon(stairWays),
  cases: [
    { args: [4, []], moTa: ['No wet step: 5 ways', 'Không bậc ướt: 5 cách'] },
    { args: [5, [2]], moTa: ['Step 2 is wet ⇒ 2 ways', 'Bậc 2 ướt ⇒ 2 cách'] },
    { args: [6, [3, 4]], moTa: ['Two wet steps in a row block everything ⇒ 0', 'Hai bậc ướt liền nhau chặn hết ⇒ 0'] },
    { args: [0, []], an: true, moTa: ['Already there ⇒ 1', 'Đã ở đích ⇒ 1'] },
    { args: [7, [7]], an: true, moTa: ['Target step wet ⇒ 0', 'Bậc đích ướt ⇒ 0'] },
    { args: [1, []], an: true },
    { args: [24, [5, 11, 17]], an: true },
    { args: [25, []], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 200 000 with 30 000 wet steps (plain recursion overflows / never finishes; the modulo must be taken every step)', 'Hiệu năng: n = 200 000 với 30 000 bậc ướt (đệ quy trần tràn ngăn xếp / không bao giờ xong; phải lấy modulo mỗi bước)'],
    than: 'var n = 200000, b = new Set(); while (b.size < 30000) { var s = 1 + R(n); if (!b.has(s - 1) && !b.has(s + 1) && s !== n) b.add(s); } return [stairWays(n, Array.from(b)), stairWays(90, [])];',
  }],
  saiMau: [
    { ten: ['Plain recursion without memo', 'Đệ quy trần không nhớ'], chiHieuNang: true, ma: 'function stairWays(n, broken) {\n  var bad = new Set(broken);\n  function f(i) { if (i < 0 || bad.has(i)) return 0; if (i === 0) return 1; return (f(i - 1) + f(i - 2)) % 1000000007; }\n  return f(n);\n}\n' },
    { ten: ['Modulo only at the end (precision lost)', 'Chỉ lấy modulo ở cuối (mất chính xác)'], ma: 'function stairWays(n, broken) {\n  var bad = new Set(broken), a = 0, b = 1;\n  for (var i = 1; i <= n; i++) { var c = bad.has(i) ? 0 : a + b; a = b; b = c; }\n  return b % 1000000007;\n}\n' },
  ],
});

/* ── 2. Trạng thái kèm "độ dài chuỗi": ca làm thêm, không quá 2 ngày liền ── */
function maxShiftPay(pay) {
  // r = best total if today is a REST day; w1 = best if today is worked and it is the 1st day of a streak; w2 = 2nd day of a streak
  var r = 0, w1 = -Infinity, w2 = -Infinity;
  for (var i = 0; i < pay.length; i++) {
    var nr = Math.max(r, w1, w2); // resting resets the streak
    var nw1 = r + pay[i];          // a new streak can only start after a rest day
    var nw2 = w1 + pay[i];         // a 2-day streak extends a 1-day streak; there is no w3
    r = nr; w1 = nw1; w2 = nw2;
  }
  return Math.max(r, w1, w2);
}
const P2 = bai({
  ten: 'Part-time shifts: never three days in a row', kho: 'MEDIUM', phut: 20, ham: 'maxShiftPay', kieu: '(int[] pay) -> long',
  en: `<p>A student works part-time at a coffee shop near campus. <code>pay[i]</code> is what the shift on day <code>i</code> pays (in thousand VND). Because of classes, the student refuses to work <b>three days in a row</b> — at most two consecutive working days, then at least one day off.</p>
<p>Write <code>maxShiftPay(pay)</code> returning the maximum total pay over the whole period. Working on no day at all (total 0) is allowed.</p>`,
  vi: `<p>Một sinh viên làm thêm ở quán cà phê gần trường. <code>pay[i]</code> là tiền ca ngày <code>i</code> (nghìn đồng). Vì còn đi học, bạn ấy không chịu làm <b>ba ngày liền</b> — tối đa hai ngày làm liên tiếp, rồi nghỉ ít nhất một ngày.</p>
<p>Viết <code>maxShiftPay(pay)</code> trả về tổng tiền lớn nhất trong cả giai đoạn. Không làm ngày nào (tổng 0) cũng được.</p>`,
  dauVao: ['pay — array of non-negative integers.', 'pay — mảng số nguyên không âm.'],
  dauRa: ['A number — the maximum total.', 'Một số — tổng lớn nhất.'],
  rangBuoc: [['0 ≤ pay.length ≤ 200 000; 0 ≤ pay[i] ≤ 10⁶.', '0 ≤ pay.length ≤ 200 000; 0 ≤ pay[i] ≤ 10⁶.'], ['Target: O(n) time, O(1) memory.', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ.']],
  goiY: [
    ['"Best total up to day i" is not enough information: whether you may work on day i + 1 depends on how many days in a row you have just worked. Put that into the state.', '"Tổng tốt nhất tới ngày i" là chưa đủ thông tin: được làm ngày i + 1 hay không còn tuỳ bạn vừa làm liền mấy ngày. Đưa điều đó vào trạng thái.'],
    ['Three states per day: rest, 1st day of a streak, 2nd day of a streak. rest ← max of all three; 1st ← rest + pay; 2nd ← 1st + pay.', 'Ba trạng thái mỗi ngày: nghỉ, ngày 1 của chuỗi, ngày 2 của chuỗi. nghỉ ← max cả ba; ngày 1 ← nghỉ + tiền; ngày 2 ← ngày 1 + tiền.'],
  ],
  loi: [
    ['Reusing the House Robber recurrence <code>max(dp[i−1], dp[i−2] + pay[i])</code>: that forbids TWO days in a row, which is stricter than the rule here.', 'Dùng lại công thức House Robber <code>max(dp[i−1], dp[i−2] + pay[i])</code>: công thức đó cấm HAI ngày liền, chặt hơn luật ở đây.'],
    ['Try-all recursion (work / rest each day, carrying the streak) without memo: about 1.8ⁿ calls ⇒ hopeless for n = 200 000.', 'Đệ quy thử hết (làm / nghỉ mỗi ngày, mang theo độ dài chuỗi) không nhớ: khoảng 1,8ⁿ lời gọi ⇒ vô vọng với n = 200 000.'],
    ['Updating <code>r, w1, w2</code> in place one after another: <code>w2</code> then reads the NEW <code>w1</code> of the same day. Compute all three from the old values first.', 'Cập nhật <code>r, w1, w2</code> tại chỗ lần lượt: <code>w2</code> sẽ đọc <code>w1</code> MỚI của cùng ngày. Tính cả ba từ giá trị cũ trước.'],
  ],
  gt: ['The extra dimension "length of the current streak" (0, 1 or 2) makes the future depend only on the state, which is the condition for DP to be correct. Every valid schedule ends each day in exactly one of the three states, and the transitions enumerate all legal ways to get there, so the maximum is exact. The table is n × 3 but each row only needs the previous one ⇒ O(n) time, O(1) memory. <code>-Infinity</code> marks "impossible" (you cannot be on day 2 of a streak before any day has passed).', 'Chiều thêm "độ dài chuỗi hiện tại" (0, 1 hoặc 2) làm cho tương lai chỉ phụ thuộc trạng thái — đúng điều kiện để DP đúng. Mọi lịch hợp lệ kết thúc mỗi ngày ở đúng một trong ba trạng thái, và các phép chuyển liệt kê đủ mọi cách hợp lệ để tới đó, nên giá trị lớn nhất là chính xác. Bảng là n × 3 nhưng mỗi hàng chỉ cần hàng trước ⇒ O(n) thời gian, O(1) bộ nhớ. <code>-Infinity</code> đánh dấu "không thể" (không thể ở ngày 2 của chuỗi khi chưa có ngày nào trôi qua).'],
  kn: ['1D DP with extra state', 'state machine DP'],
  tns: [tn('state machine', 'máy trạng thái'), tn('streak', 'chuỗi ngày liên tiếp'), tn('rolling variables', 'biến cuốn', 'chỉ giữ hàng trước của bảng DP.')],
  dau: `/**
 * pay: number[] — pay of each day's shift
 * returns the maximum total pay without working 3 days in a row
 */
function maxShiftPay(pay) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — three rolling states: rest, 1st day of a streak, 2nd day of a streak.\n' + nguon(maxShiftPay),
  cases: [
    { args: [[5, 5, 5, 5]], moTa: ['Work, work, rest, work ⇒ 15', 'Làm, làm, nghỉ, làm ⇒ 15'] },
    { args: [[10, 1, 1, 10]], moTa: ['Two-in-a-row IS allowed ⇒ 21', 'Hai ngày liền VẪN được ⇒ 21'] },
    { args: [[3, 100, 3]], moTa: ['⇒ 103', '⇒ 103'] },
    { args: [[]], an: true },
    { args: [[0, 0, 0]], an: true },
    { args: [[7]], an: true },
    { args: [[4, 4, 9, 4, 4, 9, 4, 4]], an: true },
    { args: [[50, 1, 50, 50, 1, 50, 50, 50, 1, 2]], an: true },
    { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days (try-all recursion is exponential)', 'Hiệu năng: 200 000 ngày (đệ quy thử hết là hàm mũ)'],
    than: 'var n = 200000, p = new Array(n); for (var i = 0; i < n; i++) p[i] = R(1000001); return maxShiftPay(p);',
  }],
  saiMau: [
    { ten: ['Try-all recursion without memo', 'Đệ quy thử hết không nhớ'], chiHieuNang: true, ma: 'function maxShiftPay(pay) {\n  function f(i, streak) {\n    if (i === pay.length) return 0;\n    var best = f(i + 1, 0);\n    if (streak < 2) best = Math.max(best, pay[i] + f(i + 1, streak + 1));\n    return best;\n  }\n  return f(0, 0);\n}\n' },
    { ten: ['House Robber recurrence (forbids 2 in a row)', 'Công thức House Robber (cấm 2 ngày liền)'], ma: 'function maxShiftPay(pay) {\n  var a = 0, b = 0;\n  for (var x of pay) { var c = Math.max(b, a + x); a = b; b = c; }\n  return b;\n}\n' },
  ],
});

/* ── 3. DP trên khoảng đã sắp theo giờ kết thúc + tìm nhị phân ── */
function maxBookingRevenue(bookings) {
  var b = bookings.slice().sort(function (x, y) { return x[1] - y[1]; }); // copy, then sort by END time
  var ends = b.map(function (x) { return x[1]; });
  var dp = new Array(b.length + 1); // dp[i] = best revenue using only the first i bookings (by end time)
  dp[0] = 0;
  for (var i = 1; i <= b.length; i++) {
    var start = b[i - 1][0];
    // binary search: how many bookings end at or before `start`? (half-open: ending at 10 and starting at 10 is fine)
    var lo = 0, hi = i - 1;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (ends[mid] <= start) lo = mid + 1; else hi = mid; }
    dp[i] = Math.max(dp[i - 1], dp[lo] + b[i - 1][2]); // skip booking i, or take it after the last compatible one
  }
  return dp[b.length];
}
const P3 = bai({
  ten: 'Meeting room: accept the bookings that earn the most', kho: 'HARD', phut: 35, ham: 'maxBookingRevenue', kieu: '(int[][] bookings) -> int',
  en: `<p>The startup incubator rents out its one big meeting room. Each request in <code>bookings</code> is <code>[start, end, price]</code> (times in minutes, <code>start &lt; end</code>). The room can host one booking at a time; times are <b>half-open</b>, so a booking ending at 600 and another starting at 600 do not clash.</p>
<p>Write <code>maxBookingRevenue(bookings)</code> returning the maximum total price of a set of non-overlapping bookings. Do not modify the input array.</p>`,
  vi: `<p>Vườn ươm khởi nghiệp cho thuê phòng họp lớn duy nhất của mình. Mỗi yêu cầu trong <code>bookings</code> là <code>[start, end, price]</code> (thời gian tính bằng phút, <code>start &lt; end</code>). Phòng chỉ phục vụ một lịch tại một thời điểm; thời gian là <b>nửa mở</b>, nên lịch kết thúc lúc 600 và lịch bắt đầu lúc 600 không đụng nhau.</p>
<p>Viết <code>maxBookingRevenue(bookings)</code> trả về tổng giá lớn nhất của một tập lịch không chồng nhau. Không sửa mảng đầu vào.</p>`,
  dauVao: ['bookings — array of [start, end, price] with integers 0 ≤ start < end ≤ 10⁹, 1 ≤ price ≤ 10⁶.', 'bookings — mảng [start, end, price] với số nguyên 0 ≤ start < end ≤ 10⁹, 1 ≤ price ≤ 10⁶.'],
  dauRa: ['A number — the maximum revenue.', 'Một số — doanh thu lớn nhất.'],
  rangBuoc: [['0 ≤ bookings.length ≤ 100 000.', '0 ≤ bookings.length ≤ 100 000.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['Sort by end time. Look at the booking that ends last: either you reject it, or you accept it and then only bookings that end by its start are still possible.', 'Sắp theo giờ kết thúc. Xét lịch kết thúc muộn nhất: hoặc bạn từ chối nó, hoặc nhận nó và khi đó chỉ còn các lịch kết thúc trước giờ bắt đầu của nó.'],
    ['<code>dp[i]</code> = best revenue using the first i bookings in end order. <code>dp[i] = max(dp[i−1], price + dp[j])</code> where j = number of bookings with <code>end ≤ start</code> — find j by binary search on the sorted ends.', '<code>dp[i]</code> = doanh thu tốt nhất dùng i lịch đầu theo thứ tự kết thúc. <code>dp[i] = max(dp[i−1], giá + dp[j])</code> với j = số lịch có <code>end ≤ start</code> — tìm j bằng tìm nhị phân trên dãy end đã sắp.'],
  ],
  loi: [
    ['Greedy "earliest end first" (the classic unweighted interval scheduling): maximises the NUMBER of bookings, not the money — one expensive long booking beats three cheap short ones.', 'Tham lam "kết thúc sớm nhất trước" (bài xếp lịch không trọng số kinh điển): tối đa SỐ lịch chứ không phải tiền — một lịch dài đắt thắng ba lịch ngắn rẻ.'],
    ['Finding the compatible predecessor by scanning every earlier booking: O(n²) — the 100 000-booking check times out.', 'Tìm lịch tương thích trước đó bằng cách quét mọi lịch trước: O(n²) — kiểm 100 000 lịch hết giờ.'],
    ['Using <code>end &lt; start</code> in the binary search: back-to-back bookings (end = next start) are wrongly treated as clashing.', 'Dùng <code>end &lt; start</code> trong tìm nhị phân: hai lịch nối tiếp (end = start kế) bị coi nhầm là đụng nhau.'],
    ['Sorting <code>bookings</code> in place — the caller\'s array changes order.', 'Sắp <code>bookings</code> tại chỗ — mảng của nơi gọi bị đổi thứ tự.'],
  ],
  gt: ['After sorting by end, the optimal set for the first i bookings either excludes booking i (value dp[i−1]) or includes it, and then everything else in the set must end by its start — exactly the first j bookings, because ends are sorted. Both options are covered, so dp is exact. Sorting costs O(n log n) and each of the n binary searches O(log n) ⇒ O(n log n) total, O(n) memory. This is "1D DP over a sorted order": the index is the position in end-time order, and binary search replaces the inner loop that makes the naive DP quadratic.', 'Sau khi sắp theo end, tập tối ưu cho i lịch đầu hoặc không chứa lịch i (giá trị dp[i−1]) hoặc chứa nó, và khi đó mọi lịch khác trong tập phải kết thúc trước giờ bắt đầu của nó — đúng j lịch đầu, vì end đã sắp. Cả hai lựa chọn đều được xét, nên dp chính xác. Sắp tốn O(n log n) và mỗi lần tìm nhị phân trong n lần tốn O(log n) ⇒ tổng O(n log n), bộ nhớ O(n). Đây là "DP một chiều trên một thứ tự đã sắp": chỉ số là vị trí theo giờ kết thúc, và tìm nhị phân thay cho vòng lặp trong làm DP ngây thơ thành bậc hai.'],
  kn: ['weighted interval scheduling', '1D DP', 'binary search'],
  tns: [tn('weighted interval scheduling', 'xếp lịch khoảng có trọng số'), tn('half-open interval', 'khoảng nửa mở'), tn('predecessor', 'phần tử đứng trước tương thích'), tn('upper bound', 'cận trên', 'vị trí đầu tiên lớn hơn giá trị cần tìm.')],
  dau: `/**
 * bookings: [start, end, price][] — half-open time intervals
 * returns the maximum total price of non-overlapping bookings
 */
function maxBookingRevenue(bookings) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — sort by end, dp[i] = max(skip, take + dp[last compatible]) with binary search.\n' + nguon(maxBookingRevenue),
  cases: [
    { args: [[[540, 600, 50], [600, 660, 50], [540, 660, 120]]], moTa: ['One long booking beats two short ones ⇒ 120', 'Một lịch dài thắng hai lịch ngắn ⇒ 120'] },
    { args: [[[540, 600, 70], [600, 660, 70], [540, 660, 120]]], moTa: ['Back-to-back bookings are compatible ⇒ 140', 'Lịch nối tiếp không đụng nhau ⇒ 140'] },
    { args: [[[1, 3, 5], [2, 5, 6], [4, 6, 5], [6, 7, 4], [5, 8, 11], [7, 9, 2]]], moTa: ['⇒ 17', '⇒ 17'] },
    { args: [[]], an: true },
    { args: [[[0, 10, 7]]], an: true },
    { args: [[[1, 2, 1], [1, 2, 9], [1, 2, 4]]], an: true, moTa: ['Identical slots: keep the best one', 'Cùng một khung giờ: giữ lịch giá cao nhất'] },
    { args: [[[5, 9, 3], [0, 5, 3], [9, 12, 3], [0, 12, 8], [3, 6, 4]]], an: true, moTa: ['Unsorted input', 'Đầu vào chưa sắp'] },
    { args: [[[10, 20, 5], [12, 18, 2], [13, 14, 2], [15, 16, 2], [17, 18, 2], [19, 30, 1]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 bookings over one month (scanning all earlier bookings per booking times out)', 'Hiệu năng: 100 000 lịch trong một tháng (quét mọi lịch trước cho mỗi lịch hết giờ)'],
    than: 'var n = 100000, b = []; for (var i = 0; i < n; i++) { var s = R(43200); b.push([s, s + 1 + R(240), 1 + R(1000)]); } var copy = JSON.stringify(b.slice(0, 5)); var v = maxBookingRevenue(b); return [v, JSON.stringify(b.slice(0, 5)) === copy];',
  }],
  saiMau: [
    { ten: ['O(n²): scan every earlier booking for the best compatible dp', 'O(n²): quét mọi lịch trước tìm dp tương thích tốt nhất'], chiHieuNang: true, ma: 'function maxBookingRevenue(bookings) {\n  var b = bookings.slice().sort(function (x, y) { return x[1] - y[1]; }), dp = [];\n  for (var i = 0; i < b.length; i++) {\n    var take = b[i][2];\n    for (var j = 0; j < i; j++) if (b[j][1] <= b[i][0]) take = Math.max(take, dp[j] + b[i][2]);\n    dp.push(Math.max(i ? dp[i - 1] : 0, take));\n  }\n  return b.length ? dp[b.length - 1] : 0;\n}\n' },
    { ten: ['Greedy earliest end (maximises count, not money)', 'Tham lam kết thúc sớm nhất (tối đa số lịch, không phải tiền)'], ma: 'function maxBookingRevenue(bookings) {\n  var b = bookings.slice().sort(function (x, y) { return x[1] - y[1]; }), t = -Infinity, s = 0;\n  for (var x of b) if (x[0] >= t) { s += x[2]; t = x[1]; }\n  return s;\n}\n' },
  ],
});

/* ── 4 (đợt 2). Đếm cách giải mã — trạng thái tiền tố, hai chuyển có điều kiện ── */
function decodeWays(s) {
  var MOD = 1000000007, n = s.length;
  var prev2 = 1, prev1 = s.charCodeAt(0) === 48 ? 0 : 1; // ways(0) = 1 (empty prefix), ways(1)
  if (n === 0) return 1;
  for (var i = 2; i <= n; i++) {
    var one = s.charCodeAt(i - 1) - 48, ten = s.charCodeAt(i - 2) - 48, two = ten * 10 + one;
    var cur = 0;
    if (one !== 0) cur = prev1;                          // last letter uses one digit 1..9
    if (ten !== 0 && two <= 26) cur = (cur + prev2) % MOD; // last letter uses two digits 10..26 (no leading zero)
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}
const P4 = bai({
  ten: 'Old SMS code: in how many ways can the digits be read as letters?', kho: 'MEDIUM', phut: 20, ham: 'decodeWays',
  kieu: { args: ['string'], ra: 'int' },
  en: `<p>A student found an old phone where messages were typed with the code A = 1, B = 2, …, Z = 26 and the separators were lost, leaving only the digit string <code>s</code>. A letter uses one digit (1–9) or two digits (10–26); a piece may not start with 0, so <code>"06"</code> is not a letter.</p>
<p>Write <code>decodeWays(s)</code> returning the number of ways to read <code>s</code> as letters, <b>modulo 1 000 000 007</b>. The empty string has 1 reading.</p>
<p>Equivalent LeetCode pattern: <i>Decode Ways</i>. Large check: a million digits.</p>`,
  vi: `<p>Một sinh viên tìm được chiếc điện thoại cũ nhắn tin theo mã A = 1, B = 2, …, Z = 26 và mất hết dấu phân cách, chỉ còn chuỗi chữ số <code>s</code>. Một chữ cái dùng một chữ số (1–9) hoặc hai chữ số (10–26); một mảnh không được bắt đầu bằng 0, nên <code>"06"</code> không phải chữ cái.</p>
<p>Viết <code>decodeWays(s)</code> trả về số cách đọc <code>s</code> thành chữ cái, <b>modulo 1 000 000 007</b>. Chuỗi rỗng có 1 cách đọc.</p>
<p>Tương đương dạng LeetCode: <i>Decode Ways</i>. Kiểm lớn: một triệu chữ số.</p>`,
  dauVao: ['s — string of digits.', 's — chuỗi chữ số.'],
  dauRa: ['A number in [0, 1 000 000 007).', 'Một số trong [0, 1 000 000 007).'],
  rangBuoc: [['0 ≤ s.length ≤ 10⁶.', '0 ≤ s.length ≤ 10⁶.'], ['Target O(n) time, O(1) memory.', 'Mục tiêu O(n) thời gian, O(1) bộ nhớ.']],
  goiY: [
    ['State: <code>ways[i]</code> = readings of the first i digits. The last letter uses either digit i alone or digits i−1, i together.', 'Trạng thái: <code>ways[i]</code> = số cách đọc i chữ số đầu. Chữ cái cuối dùng hoặc riêng chữ số i, hoặc chữ số i−1 và i cùng nhau.'],
    ['Add <code>ways[i−1]</code> if digit i is not 0; add <code>ways[i−2]</code> if the two-digit number is between 10 and 26. Keep two variables, modulo at each step.', 'Cộng <code>ways[i−1]</code> nếu chữ số i khác 0; cộng <code>ways[i−2]</code> nếu số hai chữ số nằm trong 10 … 26. Giữ hai biến, lấy modulo mỗi bước.'],
  ],
  loi: [
    ['Accepting "0" as a one-digit letter or "05" as a two-digit letter.', 'Chấp nhận "0" là chữ cái một chữ số hoặc "05" là chữ cái hai chữ số.'],
    ['Plain recursion <code>f(i) = f(i+1) + f(i+2)</code>: exponential (and a million deep).', 'Đệ quy trần <code>f(i) = f(i+1) + f(i+2)</code>: hàm mũ (và sâu một triệu tầng).'],
    ['Comparing the two-digit piece as a string (<code>"3" &lt; "26"</code> is false but <code>"100" &lt; "26"</code> is true).', 'So mảnh hai chữ số dạng chuỗi (<code>"3" &lt; "26"</code> là sai nhưng <code>"100" &lt; "26"</code> lại đúng).'],
  ],
  gt: ['Every reading of the first i digits ends with a letter made of the last one or last two digits; these cases are disjoint, and each is valid only under its digit condition — so ways[i] is the sum of the valid cases. Base ways[0] = 1, ways[1] = (s[0] ≠ "0"). A zero that cannot be paired (like "30" or "00") makes ways 0 from then on, automatically. One pass, two variables: O(n) time, O(1) memory; char codes avoid creating substrings.', 'Mọi cách đọc i chữ số đầu đều kết thúc bằng một chữ cái làm từ chữ số cuối hoặc hai chữ số cuối; hai trường hợp tách rời, và mỗi trường hợp chỉ hợp lệ khi thoả điều kiện chữ số của nó — nên ways[i] là tổng các trường hợp hợp lệ. Cơ sở ways[0] = 1, ways[1] = (s[0] ≠ "0"). Một số 0 không ghép được (như "30" hay "00") tự động làm ways bằng 0 từ đó về sau. Một lượt, hai biến: O(n) thời gian, O(1) bộ nhớ; dùng mã ký tự để khỏi tạo chuỗi con.'],
  kn: ['1D dynamic programming', 'counting', 'string parsing'],
  tns: [tn('decode', 'giải mã'), tn('prefix state', 'trạng thái tiền tố'), tn('leading zero', 'số 0 đứng đầu'), tn('modulo', 'lấy dư')],
  dau: `/**
 * s: string of digits
 * returns the number of ways to read s with A=1 … Z=26, modulo 1 000 000 007
 */
function decodeWays(s) {
  // Write your solution here
  return 1;
}
`,
  giai: '// Reference solution — ways[i] from ways[i-1] (one digit, not 0) and ways[i-2] (two digits 10..26), rolled.\n' + nguon(decodeWays),
  cases: [
    { args: ['226'], moTa: ['2 2 6 · 22 6 · 2 26 ⇒ 3', '2 2 6 · 22 6 · 2 26 ⇒ 3'] },
    { args: ['12'], moTa: ['AB or L ⇒ 2', 'AB hoặc L ⇒ 2'] },
    { args: ['06'], moTa: ['Leading zero ⇒ 0', 'Số 0 đứng đầu ⇒ 0'] },
    { args: [''], an: true },
    { args: ['10'], an: true, moTa: ['Only "10" ⇒ 1', 'Chỉ "10" ⇒ 1'] },
    { args: ['100'], an: true, moTa: ['The last 0 cannot be read ⇒ 0', 'Số 0 cuối không đọc được ⇒ 0'] },
    { args: ['2101'], an: true },
    { args: ['27'], an: true, moTa: ['27 is not a letter ⇒ 1', '27 không phải chữ cái ⇒ 1'] },
    { args: ['1111111111111111111111111'], an: true, moTa: ['25 ones ⇒ Fibonacci', '25 chữ số 1 ⇒ Fibonacci'] },
  ],
  perf: [{
    moTa: ['Performance: a million digits (plain recursion ⇒ exponential / stack overflow)', 'Hiệu năng: một triệu chữ số (đệ quy trần ⇒ hàm mũ / tràn ngăn xếp)'],
    than: 'var a = new Array(1000000); for (var i = 0; i < a.length; i++) a[i] = R(9) === 0 ? "0" : String(1 + R(2)); for (var j = 0; j < a.length; j++) if (a[j] === "0" && (j === 0 || a[j - 1] === "0")) a[j] = "1"; var s = a.join(""); return [decodeWays(s), decodeWays(s.slice(0, 1000))];',
  }],
  saiMau: [
    { ten: ['Plain recursion', 'Đệ quy trần'], chiHieuNang: true, ma: 'function decodeWays(s) {\n  function f(i) { if (i === s.length) return 1; if (s[i] === "0") return 0; var t = f(i + 1); if (i + 1 < s.length && Number(s.slice(i, i + 2)) <= 26) t += f(i + 2); return t % 1000000007; }\n  return f(0);\n}\n' },
    { ten: ['Zero accepted as a letter', 'Chấp nhận 0 là chữ cái'], ma: 'function decodeWays(s) {\n  var a = 1, b = 1;\n  for (var i = 2; i <= s.length; i++) { var two = Number(s.slice(i - 2, i)), c = b; if (two <= 26) c += a; a = b; b = c % 1000000007; }\n  return b;\n}\n' },
  ],
});

/* ── 5 (đợt 2). Ít tờ tiền nhất — DP trên số tiền (tham lam sai với mệnh giá lạ) ── */
function fewestNotes(notes, amount) {
  var INF = 1e9, best = new Array(amount + 1).fill(INF);
  best[0] = 0;
  for (var a = 1; a <= amount; a++) {
    for (var j = 0; j < notes.length; j++) {
      var c = notes[j];
      if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1; // the LAST note handed over is c
    }
  }
  return best[amount] >= INF ? -1 : best[amount];
}
const P5 = bai({
  ten: 'Campus game tokens: pay exactly with the fewest tokens', kho: 'MEDIUM', phut: 20, ham: 'fewestNotes',
  kieu: { args: ['int[]', 'int'], ra: 'int' },
  en: `<p>The campus arcade uses tokens of the values in <code>notes</code> (distinct, unlimited supply) — and the values are odd, like 1, 3 and 4. A game costs <code>amount</code>; pay exactly with as few tokens as possible.</p>
<p>Write <code>fewestNotes(notes, amount)</code> returning the minimum number of tokens, or <code>-1</code> if the amount cannot be paid exactly. <code>amount = 0</code> needs 0 tokens.</p>
<p>Equivalent LeetCode pattern: <i>Coin Change</i>. "Biggest token first" fails here (6 = 4 + 1 + 1 uses 3, but 3 + 3 uses 2) — lesson 9.5 shows why. Large check: amount 100 000.</p>`,
  vi: `<p>Khu trò chơi trong trường dùng token có giá trị trong <code>notes</code> (không trùng, không giới hạn số lượng) — và các giá trị khá lạ, như 1, 3 và 4. Một lượt chơi giá <code>amount</code>; trả đúng bằng ít token nhất.</p>
<p>Viết <code>fewestNotes(notes, amount)</code> trả về số token ít nhất, hoặc <code>-1</code> nếu không trả đúng được. <code>amount = 0</code> cần 0 token.</p>
<p>Tương đương dạng LeetCode: <i>Coin Change</i>. "Token lớn nhất trước" sai ở đây (6 = 4 + 1 + 1 dùng 3, nhưng 3 + 3 chỉ dùng 2) — bài 9.5 giải thích vì sao. Kiểm lớn: số tiền 100 000.</p>`,
  dauVao: ['notes — distinct positive integers; amount ≥ 0.', 'notes — số nguyên dương không trùng; amount ≥ 0.'],
  dauRa: ['number — minimum tokens, or -1.', 'number — số token ít nhất, hoặc -1.'],
  rangBuoc: [['1 ≤ notes.length ≤ 12; 1 ≤ notes[i] ≤ 10 000; 0 ≤ amount ≤ 100 000.', '1 ≤ notes.length ≤ 12; 1 ≤ notes[i] ≤ 10 000; 0 ≤ amount ≤ 100 000.'], ['Target O(amount · notes).', 'Mục tiêu O(amount · notes).']],
  goiY: [
    ['State: <code>best[a]</code> = fewest tokens for amount a. The last token is some c ≤ a, so <code>best[a] = 1 + min best[a − c]</code>.', 'Trạng thái: <code>best[a]</code> = ít token nhất cho số tiền a. Token cuối là một c ≤ a, nên <code>best[a] = 1 + min best[a − c]</code>.'],
    ['Fill a = 1 … amount in order with "infinity" for unreachable amounts; return −1 if <code>best[amount]</code> stays infinite.', 'Điền a = 1 … amount theo thứ tự với "vô cực" cho số tiền không đạt được; trả −1 nếu <code>best[amount]</code> vẫn vô cực.'],
  ],
  loi: [
    ['Greedy largest token first: 6 with [1, 3, 4] gives 3 tokens, the optimum is 2.', 'Tham lam token lớn nhất trước: 6 với [1, 3, 4] cho 3 token, tối ưu là 2.'],
    ['Plain recursion over the last token without memo: exponential in the amount.', 'Đệ quy trần theo token cuối không nhớ: hàm mũ theo số tiền.'],
    ['Initialising unreachable amounts with 0 or <code>amount</code>: the minimum then picks up impossible values.', 'Khởi tạo số tiền không đạt được bằng 0 hoặc <code>amount</code>: phép min nhặt nhầm giá trị không thể.'],
  ],
  gt: ['Any optimal payment of a ends with some token c, and the rest is a payment of a − c, which must itself be optimal (otherwise improve it). So best[a] = 1 + min over c of best[a − c], with best[0] = 0 and unreachable amounts infinite. Increasing a guarantees every best[a − c] is ready. O(amount · notes) = 1.2·10⁶ steps for the big check; memory O(amount).', 'Mọi cách trả tối ưu cho a đều kết thúc bằng một token c, phần còn lại là một cách trả a − c, mà bản thân nó phải tối ưu (không thì cải thiện được). Vậy best[a] = 1 + min theo c của best[a − c], với best[0] = 0 và số tiền không đạt được là vô cực. a tăng dần bảo đảm mọi best[a − c] đã sẵn. O(amount · notes) = 1,2·10⁶ bước ở kiểm lớn; bộ nhớ O(amount).'],
  kn: ['1D dynamic programming', 'coin change', 'greedy counterexample'],
  tns: [tn('coin change', 'đổi tiền'), tn('unbounded', 'không giới hạn số lượng'), tn('infinity sentinel', 'giá trị canh vô cực'), tn('optimal substructure', 'cấu trúc con tối ưu')],
  dau: `/**
 * notes: number[] (distinct token values, unlimited), amount: number
 * returns the fewest tokens summing exactly to amount, or -1
 */
function fewestNotes(notes, amount) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — best[a] = 1 + min best[a - c] over token values c, filled for a = 1..amount.\n' + nguon(fewestNotes),
  cases: [
    { args: [[1, 3, 4], 6], moTa: ['3 + 3 ⇒ 2 (greedy says 3)', '3 + 3 ⇒ 2 (tham lam ra 3)'] },
    { args: [[2], 3], moTa: ['Odd amount with 2s ⇒ -1', 'Số lẻ với token 2 ⇒ -1'] },
    { args: [[5, 10], 0], moTa: ['Nothing to pay ⇒ 0', 'Không phải trả ⇒ 0'] },
    { args: [[1, 2, 5], 11], an: true },
    { args: [[7], 7], an: true },
    { args: [[3, 7], 11], an: true, moTa: ['Unreachable ⇒ -1', 'Không trả được ⇒ -1'] },
    { args: [[9, 6, 5, 1], 11], an: true, moTa: ['6 + 5 ⇒ 2', '6 + 5 ⇒ 2'] },
    { args: [[2, 5], 23], an: true },
    { args: [[1, 4, 6, 9], 30], an: true },
  ],
  perf: [{
    moTa: ['Performance: amount 100 000 with 12 token values (plain recursion ⇒ exponential)', 'Hiệu năng: số tiền 100 000 với 12 mệnh giá (đệ quy trần ⇒ hàm mũ)'],
    than: 'var c = [7, 13, 29, 31, 101, 211, 503, 997, 1009, 2003, 4999, 9973]; return [fewestNotes(c, 100000), fewestNotes([3, 7, 11], 99999), fewestNotes([1000, 2000], 99999)];',
  }],
  saiMau: [
    { ten: ['Plain recursion over the last token', 'Đệ quy trần theo token cuối'], chiHieuNang: true, ma: 'function fewestNotes(notes, amount) {\n  function f(a) { if (a === 0) return 0; var b = Infinity; for (var c of notes) if (c <= a) b = Math.min(b, 1 + f(a - c)); return b; }\n  var r = f(amount);\n  return r === Infinity ? -1 : r;\n}\n' },
    { ten: ['Greedy: biggest token first', 'Tham lam: token lớn nhất trước'], ma: 'function fewestNotes(notes, amount) {\n  var c = notes.slice().sort(function (a, b) { return b - a; }), k = 0;\n  for (var x of c) { k += Math.floor(amount / x); amount %= x; }\n  return amount ? -1 : k;\n}\n' },
  ],
});

/* ── 6 (đợt 2). Đoạn ngoặc hợp lệ dài nhất — DP "kết thúc tại đây" ── */
function longestBalanced(s) {
  var n = s.length, best = 0, dp = new Int32Array(n); // dp[i] = length of the longest valid segment ENDING at i
  for (var i = 1; i < n; i++) {
    if (s.charCodeAt(i) !== 41) continue; // only ')' can end a valid segment
    if (s.charCodeAt(i - 1) === 40) dp[i] = (i >= 2 ? dp[i - 2] : 0) + 2; // "...()"
    else {
      var j = i - dp[i - 1] - 1; // the char just before the valid block that ends at i-1
      if (j >= 0 && s.charCodeAt(j) === 40) dp[i] = dp[i - 1] + 2 + (j >= 1 ? dp[j - 1] : 0); // "( block )" + whatever ends before it
    }
    if (dp[i] > best) best = dp[i];
  }
  return best;
}
const P6 = bai({
  ten: 'Session log repair: the longest well-formed stretch', kho: 'HARD', phut: 35, ham: 'longestBalanced',
  kieu: { args: ['string'], ra: 'int' },
  en: `<p>A study-timer app logs <code>(</code> when a session opens and <code>)</code> when it closes; a crash corrupted the log <code>s</code>. The engineers want the length of the longest <b>contiguous</b> stretch of the log that is well-formed on its own (every <code>)</code> closes an earlier <code>(</code> inside the stretch, and everything opened is closed).</p>
<p>Write <code>longestBalanced(s)</code> returning that length (0 if none).</p>
<p>Equivalent LeetCode pattern: <i>Longest Valid Parentheses</i>. State "ending here": <code>dp[i]</code> = length of the longest well-formed stretch ending exactly at i. Large check: 600 000 characters, including a long nested block — checking every start position is O(n²).</p>`,
  vi: `<p>App hẹn giờ học ghi <code>(</code> khi mở một phiên và <code>)</code> khi đóng; một lần sập làm hỏng nhật ký <code>s</code>. Kỹ sư muốn độ dài đoạn <b>liên tiếp</b> dài nhất của nhật ký mà tự thân hợp lệ (mọi <code>)</code> đóng một <code>(</code> mở trước đó trong đoạn, và mọi thứ mở đều được đóng).</p>
<p>Viết <code>longestBalanced(s)</code> trả về độ dài đó (0 nếu không có).</p>
<p>Tương đương dạng LeetCode: <i>Longest Valid Parentheses</i>. Trạng thái "kết thúc tại đây": <code>dp[i]</code> = độ dài đoạn hợp lệ dài nhất kết thúc đúng tại i. Kiểm lớn: 600 000 ký tự, có một khối lồng rất dài — xét mọi vị trí bắt đầu là O(n²).</p>`,
  dauVao: ['s — string of "(" and ")".', 's — chuỗi gồm "(" và ")".'],
  dauRa: ['number — the longest valid length.', 'number — độ dài hợp lệ dài nhất.'],
  rangBuoc: [['0 ≤ s.length ≤ 600 000.', '0 ≤ s.length ≤ 600 000.'], ['Target O(n).', 'Mục tiêu O(n).']],
  goiY: [
    ['A valid stretch ends with <code>)</code>. If <code>s[i−1] = (</code>, then <code>dp[i] = dp[i−2] + 2</code> — a pair glued after whatever ended at i−2.', 'Đoạn hợp lệ kết thúc bằng <code>)</code>. Nếu <code>s[i−1] = (</code> thì <code>dp[i] = dp[i−2] + 2</code> — một cặp dán sau đoạn kết thúc tại i−2.'],
    ['If <code>s[i−1] = )</code>, skip the block ending at i−1: look at <code>j = i − dp[i−1] − 1</code>. If <code>s[j] = (</code>, it matches s[i]: <code>dp[i] = dp[i−1] + 2 + dp[j−1]</code> (glue the stretch that ends right before j).', 'Nếu <code>s[i−1] = )</code>, bỏ qua khối kết thúc tại i−1: xét <code>j = i − dp[i−1] − 1</code>. Nếu <code>s[j] = (</code>, nó khớp với s[i]: <code>dp[i] = dp[i−1] + 2 + dp[j−1]</code> (dán đoạn kết thúc ngay trước j).'],
    ['(An equally good O(n) alternative keeps a stack of indices with a "last unmatched" sentinel.)', '(Cách O(n) khác cũng tốt: ngăn xếp chỉ số với một lính canh "vị trí không khớp cuối cùng".)'],
  ],
  loi: [
    ['Counting all matched pairs in the whole string: <code>"()(()"</code> has 2 matched pairs but the longest contiguous valid stretch is 2, not 4.', 'Đếm mọi cặp khớp trong cả chuỗi: <code>"()(()"</code> có 2 cặp khớp nhưng đoạn liên tiếp hợp lệ dài nhất là 2, không phải 4.'],
    ['Forgetting to glue <code>dp[j − 1]</code>: <code>"()(())"</code> gives 4 instead of 6.', 'Quên dán <code>dp[j − 1]</code>: <code>"()(())"</code> cho 4 thay vì 6.'],
    ['Trying every start position with a counter: O(n²) on long nested blocks.', 'Thử mọi vị trí bắt đầu với một bộ đếm: O(n²) trên khối lồng dài.'],
  ],
  gt: ['dp[i] is defined for segments ending exactly at i, so the answer is max dp[i]. A valid segment ending in ")" either ends with "()" (then it is that pair plus the valid segment ending at i−2, possibly empty) or ends with ")" closing a "(" at j that wraps the maximal valid block ending at i−1 — maximal because any longer valid block would also be wrapped. Preceding valid text that ends at j−1 is glued on. Each i is O(1): O(n) time, O(n) memory (Int32Array).', 'dp[i] định nghĩa cho các đoạn kết thúc đúng tại i, nên đáp án là max dp[i]. Một đoạn hợp lệ kết thúc bằng ")" hoặc kết thúc bằng "()" (khi đó là cặp đó cộng đoạn hợp lệ kết thúc tại i−2, có thể rỗng), hoặc kết thúc bằng ")" đóng một "(" ở j bao lấy khối hợp lệ lớn nhất kết thúc tại i−1 — lớn nhất vì mọi khối hợp lệ dài hơn cũng sẽ bị bao. Đoạn hợp lệ đứng trước kết thúc tại j−1 được dán thêm. Mỗi i O(1): O(n) thời gian, O(n) bộ nhớ (Int32Array).'],
  kn: ['1D dynamic programming', 'ending-here state', 'parentheses'],
  tns: [tn('well-formed', 'hợp lệ / cân bằng'), tn('contiguous', 'liên tiếp'), tn('ending here', 'kết thúc tại đây'), tn('sentinel', 'lính canh')],
  dau: `/**
 * s: string of '(' and ')'
 * returns the length of the longest contiguous well-formed substring
 */
function longestBalanced(s) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — dp[i] = longest valid segment ending at i, glueing the block before the matching "(".\n' + nguon(longestBalanced),
  cases: [
    { args: ['(()'], moTa: ['"()" ⇒ 2', '"()" ⇒ 2'] },
    { args: [')()())'], moTa: ['"()()" ⇒ 4', '"()()" ⇒ 4'] },
    { args: [''], moTa: ['Empty ⇒ 0', 'Rỗng ⇒ 0'] },
    { args: ['()(())'], an: true, moTa: ['Glue the block before ⇒ 6', 'Dán khối phía trước ⇒ 6'] },
    { args: ['()(()'], an: true, moTa: ['Two pairs, not contiguous ⇒ 2', 'Hai cặp, không liên tiếp ⇒ 2'] },
    { args: ['))))(((('], an: true },
    { args: ['((()))())('], an: true },
    { args: [')(((((()())()()))()(()))('], an: true },
    { args: ['()'], an: true },
  ],
  perf: [{
    moTa: ['Performance: 600 000 characters — a 300 000-deep nested block plus random noise (every-start scan ⇒ O(n²))', 'Hiệu năng: 600 000 ký tự — một khối lồng sâu 300 000 cộng nhiễu ngẫu nhiên (quét mọi điểm đầu ⇒ O(n²))'],
    than: 'var a = []; for (var i = 0; i < 150000; i++) a.push("("); for (var j = 0; j < 150000; j++) a.push(")"); for (var k = 0; k < 300000; k++) a.push(R(2) ? "(" : ")"); a.splice(R(1000), 0, ")"); var s = a.join(""); return [longestBalanced(s), longestBalanced(s.slice(300000))];',
  }],
  saiMau: [
    { ten: ['Every start position with a counter', 'Mọi vị trí bắt đầu với bộ đếm'], chiHieuNang: true, ma: 'function longestBalanced(s) {\n  var best = 0;\n  for (var i = 0; i < s.length; i++) { var bal = 0; for (var j = i; j < s.length; j++) { bal += s[j] === "(" ? 1 : -1; if (bal < 0) break; if (bal === 0 && j - i + 1 > best) best = j - i + 1; } }\n  return best;\n}\n' },
    { ten: ['Counts all matched pairs', 'Đếm mọi cặp khớp'], ma: 'function longestBalanced(s) {\n  var open = 0, pairs = 0;\n  for (var c of s) { if (c === "(") open++; else if (open) { open--; pairs++; } }\n  return 2 * pairs;\n}\n' },
  ],
});

export default mod('dsa-9-2-mot-chieu', '9.2 1D dynamic programming: count, extra state, sorted DP', [P1, P2, P3, P4, P5, P6]);
