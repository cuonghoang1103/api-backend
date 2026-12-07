/** Coding Interview Prep · 9.4 — Nhận ra quy hoạch động và nói trạng thái trước khi code: "kết thúc tại đây" (Kadane, hình vuông trên lưới), máy trạng thái (mua bán có phí), tiền tố chuỗi (tách hashtag), LIS đội lốt (xếp hộp lồng nhau), DP trên khoảng (gộp tệp kề nhau — nơi tham lam/heap sai). Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. "Kết thúc tại đây" một chiều — Kadane ── */
function bestSegment(profits) {
  var endHere = profits[0], best = profits[0]; // best segment ENDING at the current day, and overall
  for (var i = 1; i < profits.length; i++) {
    endHere = Math.max(profits[i], endHere + profits[i]); // extend yesterday's best segment, or start fresh today
    if (endHere > best) best = endHere;
  }
  return best;
}
const R1 = bai({
  ten: 'Canteen stall: the most profitable run of consecutive days', kho: 'EASY', phut: 15, ham: 'bestSegment',
  kieu: { args: ['int[]'], ra: 'long' },
  en: `<p>A student runs a snack stall in the canteen; <code>profits[i]</code> is the profit (possibly negative) of day <code>i</code>. For a pitch to the student union they want to quote the best <b>consecutive</b> stretch of days: the largest possible sum of a non-empty contiguous segment.</p>
<p>Write <code>bestSegment(profits)</code> returning that sum. The segment must contain at least one day, so if every day lost money the answer is the smallest loss.</p>
<p>Equivalent LeetCode pattern: <i>Maximum Subarray</i> — the "ending here" family of states. Large check: 500 000 days.</p>`,
  vi: `<p>Một sinh viên bán đồ ăn vặt ở căng-tin; <code>profits[i]</code> là lợi nhuận (có thể âm) của ngày <code>i</code>. Để thuyết trình với hội sinh viên, bạn ấy muốn nêu chuỗi ngày <b>liên tiếp</b> tốt nhất: tổng lớn nhất của một đoạn liên tiếp không rỗng.</p>
<p>Viết <code>bestSegment(profits)</code> trả về tổng đó. Đoạn phải có ít nhất một ngày, nên nếu ngày nào cũng lỗ thì đáp án là khoản lỗ nhỏ nhất.</p>
<p>Tương đương dạng LeetCode: <i>Maximum Subarray</i> — họ trạng thái "kết thúc tại đây". Kiểm lớn: 500 000 ngày.</p>`,
  dauVao: ['profits — non-empty array of integers.', 'profits — mảng số nguyên không rỗng.'],
  dauRa: ['number — the maximum segment sum.', 'number — tổng đoạn lớn nhất.'],
  rangBuoc: [['1 ≤ n ≤ 10⁶; |profits[i]| ≤ 10⁶.', '1 ≤ n ≤ 10⁶; |profits[i]| ≤ 10⁶.'], ['Target O(n) time, O(1) memory.', 'Mục tiêu O(n) thời gian, O(1) bộ nhớ.']],
  goiY: [
    ['"Best segment anywhere" is hard to extend; "best segment that ENDS today" is easy: it either is today alone, or yesterday\'s best ending segment plus today.', '"Đoạn tốt nhất ở đâu cũng được" khó mở rộng; "đoạn tốt nhất KẾT THÚC hôm nay" thì dễ: hoặc chỉ gồm hôm nay, hoặc là đoạn tốt nhất kết thúc hôm qua cộng hôm nay.'],
    ['<code>end[i] = max(p[i], end[i−1] + p[i])</code>; the answer is the max of all <code>end[i]</code>. Start both from <code>p[0]</code>, not from 0.', '<code>end[i] = max(p[i], end[i−1] + p[i])</code>; đáp án là max của mọi <code>end[i]</code>. Khởi tạo cả hai bằng <code>p[0]</code>, không phải 0.'],
  ],
  loi: [
    ['Initialising <code>best = 0</code>: an all-negative week returns 0, i.e. the empty segment, which is not allowed.', 'Khởi tạo <code>best = 0</code>: một tuần toàn lỗ trả về 0, tức đoạn rỗng — không được phép.'],
    ['Trying every pair (start, end): O(n²) — 10¹¹ steps for 500 000 days.', 'Thử mọi cặp (đầu, cuối): O(n²) — 10¹¹ bước với 500 000 ngày.'],
    ['Dropping the running sum only when it becomes negative but then comparing before adding today: the order of the two lines matters.', 'Bỏ tổng đang chạy khi nó âm nhưng lại so sánh trước khi cộng hôm nay: thứ tự hai dòng là quan trọng.'],
  ],
  gt: ['State: end[i] = best sum of a segment ending exactly at day i. Every such segment is either [i] alone or a segment ending at i − 1 extended by day i, and for the latter the best choice is end[i − 1] — so end[i] = max(p[i], end[i−1] + p[i]). Every non-empty segment ends somewhere, so the answer is max end[i]. Only the previous value is needed ⇒ O(1) memory, one pass ⇒ O(n). Sums stay within ±10¹², exact in a JS number.', 'Trạng thái: end[i] = tổng lớn nhất của đoạn kết thúc đúng tại ngày i. Mọi đoạn như vậy hoặc chỉ là [i], hoặc là một đoạn kết thúc tại i − 1 nối thêm ngày i, và với loại sau lựa chọn tốt nhất là end[i − 1] — nên end[i] = max(p[i], end[i−1] + p[i]). Mọi đoạn không rỗng đều kết thúc ở đâu đó, nên đáp án là max end[i]. Chỉ cần giá trị trước ⇒ O(1) bộ nhớ, một lượt ⇒ O(n). Tổng nằm trong ±10¹², chính xác trong số JS.'],
  kn: ['dynamic programming', 'Kadane', 'ending-here state'],
  tns: [tn('contiguous segment', 'đoạn liên tiếp'), tn('ending here', 'kết thúc tại đây'), tn('running sum', 'tổng đang chạy'), tn('Kadane\'s algorithm', 'thuật toán Kadane')],
  dau: `/**
 * profits: number[] (non-empty)
 * returns the largest sum of a non-empty contiguous segment
 */
function bestSegment(profits) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — Kadane: best segment ending here = max(today, yesterday\'s best + today).\n' + nguon(bestSegment),
  cases: [
    { args: [[3, -5, 4, -1, 2, 1, -6, 2]], moTa: ['4 − 1 + 2 + 1 = 6', '4 − 1 + 2 + 1 = 6'] },
    { args: [[-3, -1, -7]], moTa: ['All losses ⇒ the smallest loss, −1', 'Toàn lỗ ⇒ khoản lỗ nhỏ nhất, −1'] },
    { args: [[5]], moTa: ['One day', 'Một ngày'] },
    { args: [[2, 3, 4]], an: true, moTa: ['Take everything', 'Lấy hết'] },
    { args: [[0, 0, 0]], an: true },
    { args: [[1, -1, 1, -1, 1]], an: true },
    { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], an: true },
    { args: [[1000000, -1, 1000000, -1000000, 1000000]], an: true },
    { args: [[-5, 10, -20, 15, -1, 7, -30, 9]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 500 000 days (every-pair O(n²) ⇒ times out)', 'Hiệu năng: 500 000 ngày (thử mọi cặp O(n²) ⇒ hết giờ)'],
    than: 'var p = new Array(500000); for (var i = 0; i < p.length; i++) p[i] = R(2000001) - 1000000; var q = p.map(function (x) { return -Math.abs(x) - 1; }); return [bestSegment(p), bestSegment(q)];',
  }],
  saiMau: [
    { ten: ['Every (start, end) pair', 'Mọi cặp (đầu, cuối)'], chiHieuNang: true, ma: 'function bestSegment(profits) {\n  var best = -Infinity;\n  for (var i = 0; i < profits.length; i++) { var s = 0; for (var j = i; j < profits.length; j++) { s += profits[j]; if (s > best) best = s; } }\n  return best;\n}\n' },
    { ten: ['best starts at 0 (empty segment allowed)', 'best khởi tạo 0 (cho đoạn rỗng)'], ma: 'function bestSegment(profits) {\n  var cur = 0, best = 0;\n  for (var x of profits) { cur = Math.max(0, cur + x); best = Math.max(best, cur); }\n  return best;\n}\n' },
  ],
});

/* ── 2. Máy trạng thái: mua bán có phí giao dịch ── */
function textbookProfit(prices, fee) {
  var free = 0, hold = -Infinity; // free = best cash holding no book; hold = best cash while holding one book
  for (var i = 0; i < prices.length; i++) {
    var prevFree = free;
    free = Math.max(free, hold + prices[i] - fee); // rest, or sell today (pay the fee once per round trip)
    hold = Math.max(hold, prevFree - prices[i]);   // rest, or buy today with yesterday's free cash
  }
  return free;
}
const R2 = bai({
  ten: 'Second-hand textbooks: trade with a fee per sale', kho: 'MEDIUM', phut: 25, ham: 'textbookProfit',
  kieu: { args: ['int[]', 'int'], ra: 'long' },
  en: `<p>A student trades one popular textbook on the university's second-hand group. <code>prices[i]</code> is the price on day <code>i</code>. They can hold <b>at most one copy</b> at a time: buy a copy, later sell it, buy again later, and so on (buying and selling on the same day is pointless). Every <b>sale</b> costs a platform fee of <code>fee</code>.</p>
<p>Write <code>textbookProfit(prices, fee)</code> returning the maximum total profit (0 if no trade is worth it).</p>
<p>Equivalent LeetCode pattern: <i>Best Time to Buy and Sell Stock with Transaction Fee</i> — a two-state machine (holding / not holding), the sibling of the lesson's cooldown example. Large check: 200 000 days.</p>`,
  vi: `<p>Một sinh viên buôn một cuốn giáo trình "hot" trên nhóm đồ cũ của trường. <code>prices[i]</code> là giá ngày <code>i</code>. Bạn ấy giữ <b>tối đa một cuốn</b> mỗi lúc: mua, sau đó bán, sau nữa lại mua… (mua và bán cùng ngày là vô nghĩa). Mỗi <b>lần bán</b> mất phí nền tảng <code>fee</code>.</p>
<p>Viết <code>textbookProfit(prices, fee)</code> trả về tổng lợi nhuận lớn nhất (0 nếu không giao dịch nào đáng).</p>
<p>Tương đương dạng LeetCode: <i>Best Time to Buy and Sell Stock with Transaction Fee</i> — máy hai trạng thái (đang giữ / không giữ), anh em với ví dụ có ngày nghỉ trong bài. Kiểm lớn: 200 000 ngày.</p>`,
  dauVao: ['prices — array of non-negative integers; fee ≥ 0.', 'prices — mảng số nguyên không âm; fee ≥ 0.'],
  dauRa: ['number — maximum profit.', 'number — lợi nhuận lớn nhất.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 0 ≤ prices[i] ≤ 10⁶; 0 ≤ fee ≤ 10⁶.', '0 ≤ n ≤ 200 000; 0 ≤ prices[i] ≤ 10⁶; 0 ≤ fee ≤ 10⁶.'], ['Target O(n).', 'Mục tiêu O(n).']],
  goiY: [
    ['At the end of each day you are in one of two states: holding a book or not. Track the best cash for each state.', 'Cuối mỗi ngày bạn ở một trong hai trạng thái: đang giữ sách hoặc không. Theo dõi số tiền tốt nhất cho mỗi trạng thái.'],
    ['<code>free = max(free, hold + price − fee)</code> (sell today), <code>hold = max(hold, oldFree − price)</code> (buy today). Start with <code>free = 0</code>, <code>hold = −∞</code>.', '<code>free = max(free, hold + giá − fee)</code> (bán hôm nay), <code>hold = max(hold, freeCũ − giá)</code> (mua hôm nay). Khởi tạo <code>free = 0</code>, <code>hold = −∞</code>.'],
  ],
  loi: [
    ['Summing every positive day-to-day rise and subtracting the fee for each: a long rise split into many small "trades" pays the fee many times.', 'Cộng mọi lần tăng giá ngày-qua-ngày và trừ phí cho mỗi lần: một đợt tăng dài bị chẻ thành nhiều "giao dịch" nhỏ, trả phí nhiều lần.'],
    ['Charging the fee on both buy and sell: the answer is too low.', 'Tính phí cả lúc mua lẫn lúc bán: đáp án quá thấp.'],
    ['For every sell day, scanning all earlier buy days: O(n²), too slow for 200 000 days (and it still needs the previous trades\' profit).', 'Với mỗi ngày bán, quét mọi ngày mua trước đó: O(n²), quá chậm với 200 000 ngày (và vẫn cần lãi của các giao dịch trước).'],
  ],
  gt: ['The state machine has two states per day, and every action is a transition: rest (stay), buy (free → hold, −price), sell (hold → free, +price − fee). The best value of each state after day i depends only on both states after day i − 1, so two variables suffice; using yesterday\'s <code>free</code> when buying prevents a same-day sell-and-buy from being counted twice (it would be harmless anyway). The answer is <code>free</code> at the end — finishing while holding a book is never better. O(n) time, O(1) memory.', 'Máy trạng thái có hai trạng thái mỗi ngày, và mọi hành động là một bước chuyển: nghỉ (giữ nguyên), mua (free → hold, −giá), bán (hold → free, +giá − phí). Giá trị tốt nhất của mỗi trạng thái sau ngày i chỉ phụ thuộc hai trạng thái sau ngày i − 1, nên hai biến là đủ; dùng <code>free</code> của hôm qua khi mua để không đếm việc bán-rồi-mua cùng ngày hai lần (mà kể cả có cũng vô hại). Đáp án là <code>free</code> lúc cuối — kết thúc khi còn giữ sách không bao giờ tốt hơn. O(n) thời gian, O(1) bộ nhớ.'],
  kn: ['dynamic programming', 'state machine', 'stock trading'],
  tns: [tn('state machine', 'máy trạng thái'), tn('transaction fee', 'phí giao dịch'), tn('hold / free', 'đang giữ / không giữ'), tn('transition', 'bước chuyển')],
  dau: `/**
 * prices: number[] (daily price), fee: number (paid on every sale)
 * returns the maximum total profit holding at most one copy at a time
 */
function textbookProfit(prices, fee) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — two states per day: free (no book) and hold (one book).\n' + nguon(textbookProfit),
  cases: [
    { args: [[10, 30, 20, 80, 40, 90], 20], moTa: ['Buy 10 sell 80, buy 40 sell 90 ⇒ 80', 'Mua 10 bán 80, mua 40 bán 90 ⇒ 80'] },
    { args: [[10, 30, 20, 80, 40, 90], 50], moTa: ['High fee ⇒ one trade 10 → 90 ⇒ 30', 'Phí cao ⇒ một giao dịch 10 → 90 ⇒ 30'] },
    { args: [[90, 70, 50], 1], moTa: ['Falling prices ⇒ 0', 'Giá giảm ⇒ 0'] },
    { args: [[], 5], an: true },
    { args: [[50], 0], an: true },
    { args: [[1, 2, 3, 4, 5, 6], 2], an: true, moTa: ['A long rise is one trade, not five', 'Đợt tăng dài là một giao dịch, không phải năm'] },
    { args: [[1, 3, 2, 8, 4, 9], 2], an: true },
    { args: [[5, 5, 5, 5], 0], an: true },
    { args: [[3, 9, 1, 7, 2, 12, 6, 10], 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days (scan every earlier buy day ⇒ O(n²), times out)', 'Hiệu năng: 200 000 ngày (quét mọi ngày mua trước ⇒ O(n²), hết giờ)'],
    than: 'var p = []; for (var i = 0; i < 200000; i++) p.push(R(1000001)); return [textbookProfit(p, 0), textbookProfit(p, 300000), textbookProfit(p, 999999)];',
  }],
  saiMau: [
    { ten: ['O(n²): best[i] over every buy day', 'O(n²): best[i] qua mọi ngày mua'], chiHieuNang: true, ma: 'function textbookProfit(prices, fee) {\n  var n = prices.length, best = new Array(n + 1).fill(0);\n  for (var i = 1; i <= n; i++) { best[i] = best[i - 1]; for (var j = 1; j < i; j++) best[i] = Math.max(best[i], best[j - 1] + prices[i - 1] - prices[j - 1] - fee); }\n  return best[n];\n}\n' },
    { ten: ['Sum of rises minus a fee for each', 'Cộng các lần tăng, trừ phí mỗi lần'], ma: 'function textbookProfit(prices, fee) {\n  var t = 0;\n  for (var i = 1; i < prices.length; i++) if (prices[i] - prices[i - 1] > fee) t += prices[i] - prices[i - 1] - fee;\n  return t;\n}\n' },
  ],
});

/* ── 3. "Kết thúc tại đây" trên lưới — đếm hình vuông toàn 1 ── */
function countSquareSpots(grid) {
  var R = grid.length, C = R ? grid[0].length : 0, total = 0;
  var prev = new Int32Array(C + 1), cur = new Int32Array(C + 1); // side of the largest all-1 square with bottom-right corner here
  for (var r = 0; r < R; r++) {
    for (var c = 0; c < C; c++) {
      if (grid[r][c] === '1') {
        cur[c + 1] = 1 + Math.min(prev[c + 1], cur[c], prev[c]); // up, left, up-left
        total += cur[c + 1]; // a corner with largest side s is the corner of exactly s squares (sides 1..s)
      } else cur[c + 1] = 0;
    }
    var t = prev; prev = cur; cur = t;
  }
  return total;
}
const R3 = bai({
  ten: 'Poster wall: count every square spot that is completely free', kho: 'MEDIUM', phut: 25, ham: 'countSquareSpots',
  kieu: { args: ['string[]'], ra: 'long' },
  en: `<p>The student union maps the notice wall as a grid: <code>grid[r][c]</code> is <code>'1'</code> if that tile is free and <code>'0'</code> if something is already pinned there. A square poster of any side length k ≥ 1 can go on any k × k block of free tiles.</p>
<p>Write <code>countSquareSpots(grid)</code> returning the number of such blocks (all sizes, all positions; overlapping blocks count separately).</p>
<p>Equivalent LeetCode pattern: <i>Count Square Submatrices with All Ones</i> — the lesson's Maximal Square state, summed instead of maximised. Large check: an 800 × 800 wall.</p>`,
  vi: `<p>Hội sinh viên số hoá bảng tin thành lưới: <code>grid[r][c]</code> là <code>'1'</code> nếu ô trống và <code>'0'</code> nếu đã có thứ ghim ở đó. Một poster vuông cạnh k ≥ 1 bất kỳ dán được lên mọi khối k × k toàn ô trống.</p>
<p>Viết <code>countSquareSpots(grid)</code> trả về số khối như vậy (mọi cỡ, mọi vị trí; các khối chồng nhau tính riêng).</p>
<p>Tương đương dạng LeetCode: <i>Count Square Submatrices with All Ones</i> — trạng thái Maximal Square của bài, nhưng cộng dồn thay vì lấy max. Kiểm lớn: bảng tin 800 × 800.</p>`,
  dauVao: ['grid — array of R strings of length C over "0"/"1".', 'grid — mảng R chuỗi dài C gồm "0"/"1".'],
  dauRa: ['number — the count of all-free square blocks.', 'number — số khối vuông toàn ô trống.'],
  rangBuoc: [['0 ≤ R, C ≤ 800.', '0 ≤ R, C ≤ 800.'], ['Target O(R · C).', 'Mục tiêu O(R · C).']],
  goiY: [
    ['State "ending here": <code>s[r][c]</code> = side of the largest free square whose bottom-right corner is (r, c).', 'Trạng thái "kết thúc tại đây": <code>s[r][c]</code> = cạnh hình vuông trống lớn nhất có góc dưới-phải tại (r, c).'],
    ['<code>s[r][c] = 1 + min(up, left, up-left)</code> for a free tile, 0 otherwise. A corner with value s is the corner of exactly s squares (sides 1 … s), so the answer is the sum of all values.', '<code>s[r][c] = 1 + min(trên, trái, chéo trên-trái)</code> với ô trống, 0 nếu không. Một góc có giá trị s là góc của đúng s hình vuông (cạnh 1 … s), nên đáp án là tổng mọi giá trị.'],
  ],
  loi: [
    ['For each top-left corner, growing the square and re-checking the new row and column: O(n⁴) on a free wall.', 'Với mỗi góc trên-trái, nới hình vuông rồi kiểm lại hàng và cột mới: O(n⁴) trên bảng trống.'],
    ['Taking the <code>max</code> of the table (that is the Maximal Square answer, not the count).', 'Lấy <code>max</code> của bảng (đó là đáp án Maximal Square, không phải số đếm).'],
    ['Comparing <code>grid[r][c] === 1</code> with a number: the grid holds characters, so nothing is ever free.', 'So <code>grid[r][c] === 1</code> với số: lưới chứa ký tự, nên không ô nào được coi là trống.'],
  ],
  gt: ['A k × k free square with corner (r, c) exists iff the three neighbouring corners (up, left, up-left) each have a free square of side k − 1 — so the largest side at (r, c) is 1 + the minimum of the three. All squares with this corner are nested, sides 1 … s, hence exactly s of them, and every square has exactly one bottom-right corner, so summing counts each square once. Two rolling rows give O(C) memory, one pass O(R · C) time; the 800 × 800 answer (~1.7·10⁸) fits easily.', 'Tồn tại hình vuông trống k × k với góc (r, c) khi và chỉ khi ba góc lân cận (trên, trái, chéo trên-trái) đều có hình vuông trống cạnh k − 1 — nên cạnh lớn nhất tại (r, c) là 1 + min của ba. Mọi hình vuông có góc này lồng nhau, cạnh 1 … s, nên có đúng s cái, và mỗi hình vuông có đúng một góc dưới-phải, nên cộng dồn đếm mỗi hình đúng một lần. Hai hàng cuộn cho bộ nhớ O(C), một lượt O(R · C) thời gian; đáp án 800 × 800 (~1,7·10⁸) vừa thoải mái.'],
  kn: ['2D dynamic programming', 'ending-here state', 'counting'],
  tns: [tn('bottom-right corner', 'góc dưới-phải'), tn('submatrix', 'ma trận con'), tn('rolling rows', 'hàng cuộn'), tn('maximal square', 'hình vuông lớn nhất')],
  dau: `/**
 * grid: string[] of '0'/'1' ('1' = free tile)
 * returns the number of all-'1' square blocks of every size
 */
function countSquareSpots(grid) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — side[r][c] = 1 + min(up, left, up-left); every corner contributes its side to the count.\n' + nguon(countSquareSpots),
  cases: [
    { args: [['0111', '1111', '0111']], moTa: ['10 ones + 4 squares 2 × 2 + 1 square 3 × 3 = 15', '10 ô + 4 hình 2 × 2 + 1 hình 3 × 3 = 15'] },
    { args: [['101', '110', '011']], moTa: ['Only 1 × 1 spots ⇒ 6', 'Chỉ có chỗ 1 × 1 ⇒ 6'] },
    { args: [['000']], moTa: ['Wall full ⇒ 0', 'Bảng kín ⇒ 0'] },
    { args: [[]], an: true },
    { args: [['1']], an: true },
    { args: [['11', '11']], an: true },
    { args: [['1111', '1111', '1111', '1111']], an: true },
    { args: [['11011', '11111', '01111', '11110']], an: true },
    { args: [['1', '1', '1', '1']], an: true, moTa: ['A single column', 'Một cột duy nhất'] },
  ],
  perf: [{
    moTa: ['Performance: 800 × 800 free wall and a random one (grow-and-check ⇒ O(n⁴), times out)', 'Hiệu năng: bảng 800 × 800 trống và một bảng ngẫu nhiên (nới rồi kiểm ⇒ O(n⁴), hết giờ)'],
    than: 'var a = [], b = [], row = ""; for (var c = 0; c < 800; c++) row += "1"; for (var r = 0; r < 800; r++) { a.push(row); var s = ""; for (var c2 = 0; c2 < 800; c2++) s += R(20) ? "1" : "0"; b.push(s); } return [countSquareSpots(a), countSquareSpots(b)];',
  }],
  saiMau: [
    { ten: ['Grow each square and re-check (O(n⁴))', 'Nới từng hình vuông và kiểm lại (O(n⁴))'], chiHieuNang: true, ma: 'function countSquareSpots(grid) {\n  var R = grid.length, C = R ? grid[0].length : 0, t = 0;\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {\n    for (var k = 1; r + k <= R && c + k <= C; k++) {\n      var ok = true;\n      for (var i = 0; i < k && ok; i++) if (grid[r + k - 1][c + i] !== "1" || grid[r + i][c + k - 1] !== "1") ok = false;\n      if (!ok) break;\n      t++;\n    }\n  }\n  return t;\n}\n' },
    { ten: ['Returns the largest square area instead of the count', 'Trả diện tích hình vuông lớn nhất thay vì số đếm'], ma: 'function countSquareSpots(grid) {\n  var R = grid.length, C = R ? grid[0].length : 0, best = 0, d = [];\n  for (var r = 0; r < R; r++) { d.push([]); for (var c = 0; c < C; c++) { d[r][c] = grid[r][c] === "1" ? 1 + Math.min(r ? d[r - 1][c] : 0, c ? d[r][c - 1] : 0, r && c ? d[r - 1][c - 1] : 0) : 0; best = Math.max(best, d[r][c]); } }\n  return best * best;\n}\n' },
  ],
});

/* ── 4. Tiền tố chuỗi — tách hashtag thành ít từ nhất ── */
function fewestHashtagWords(tag, words) {
  var dict = new Set(words), maxLen = 0;
  for (var w of dict) if (w.length > maxLen) maxLen = w.length;
  var n = tag.length, best = new Array(n + 1).fill(Infinity); // best[i] = fewest words covering tag[0 .. i)
  best[0] = 0;
  for (var i = 1; i <= n; i++) {
    for (var len = 1; len <= maxLen && len <= i; len++) { // the LAST word ends at i and has length len
      if (best[i - len] + 1 < best[i] && dict.has(tag.slice(i - len, i))) best[i] = best[i - len] + 1;
    }
  }
  return best[n] === Infinity ? -1 : best[n];
}
const R4 = bai({
  ten: 'Hashtag reader: split it into the fewest dictionary words', kho: 'MEDIUM', phut: 25, ham: 'fewestHashtagWords',
  kieu: { args: ['string', 'string[]'], ra: 'int' },
  en: `<p>A screen reader for the university's social page must read hashtags such as <code>#codelabfptu</code> aloud, so it splits the tag (without the <code>#</code>) into words from a dictionary <code>words</code>. Fewer words sound more natural.</p>
<p>Write <code>fewestHashtagWords(tag, words)</code> returning the minimum number of dictionary words whose concatenation is exactly <code>tag</code> (words may repeat), or <code>-1</code> if the tag cannot be split. The empty tag needs 0 words.</p>
<p>Equivalent LeetCode pattern: <i>Word Break</i>, minimisation variant — a prefix state on a string. Large check: a 3 000-character tag of <code>a</code>'s ending in <code>b</code> with dictionary <code>a, aa, …</code>: recursion without memo explodes; greedy "longest word first" is wrong.</p>`,
  vi: `<p>Trình đọc màn hình của trang mạng xã hội trường phải đọc to các hashtag như <code>#codelabfptu</code>, nên nó tách tag (bỏ <code>#</code>) thành các từ trong từ điển <code>words</code>. Ít từ nghe tự nhiên hơn.</p>
<p>Viết <code>fewestHashtagWords(tag, words)</code> trả về số từ điển ít nhất mà nối lại đúng bằng <code>tag</code> (từ được lặp lại), hoặc <code>-1</code> nếu không tách được. Tag rỗng cần 0 từ.</p>
<p>Tương đương dạng LeetCode: <i>Word Break</i>, biến thể tối thiểu — trạng thái tiền tố trên chuỗi. Kiểm lớn: tag 3 000 ký tự <code>a</code> kết thúc bằng <code>b</code> với từ điển <code>a, aa, …</code>: đệ quy không nhớ bùng nổ; tham lam "từ dài nhất trước" thì sai.</p>`,
  dauVao: ['tag — lowercase string; words — array of non-empty lowercase strings.', 'tag — chuỗi chữ thường; words — mảng chuỗi chữ thường không rỗng.'],
  dauRa: ['number — fewest words, or -1.', 'number — số từ ít nhất, hoặc -1.'],
  rangBuoc: [['0 ≤ tag.length ≤ 3 000; 1 ≤ words.length ≤ 1 000; 1 ≤ word length ≤ 20.', '0 ≤ tag.length ≤ 3 000; 1 ≤ words.length ≤ 1 000; 1 ≤ độ dài từ ≤ 20.'], ['Target O(n · L) dictionary lookups, L = longest word.', 'Mục tiêu O(n · L) lần tra từ điển, L = từ dài nhất.']],
  goiY: [
    ['State: <code>best[i]</code> = fewest words that spell the first i characters. The last of those words ends at i.', 'Trạng thái: <code>best[i]</code> = số từ ít nhất ghép thành i ký tự đầu. Từ cuối cùng trong đó kết thúc tại i.'],
    ['<code>best[i] = 1 + min best[i − len]</code> over lengths len where <code>tag.slice(i − len, i)</code> is a word; only lengths up to the longest word matter. Put the words in a Set.', '<code>best[i] = 1 + min best[i − len]</code> qua các độ dài len mà <code>tag.slice(i − len, i)</code> là một từ; chỉ cần xét độ dài tới từ dài nhất. Cho từ điển vào Set.'],
  ],
  loi: [
    ['Greedy longest match from the left: <code>"abcd"</code> with words <code>abc, ab, cd</code> takes <code>abc</code> and gets stuck, although <code>ab + cd</code> works.', 'Tham lam khớp dài nhất từ trái: <code>"abcd"</code> với từ <code>abc, ab, cd</code> lấy <code>abc</code> rồi kẹt, dù <code>ab + cd</code> được.'],
    ['Recursion over "which word comes first" without memo: exponential on inputs like <code>aaaa…ab</code>.', 'Đệ quy theo "từ nào đứng đầu" không nhớ: hàm mũ với đầu vào như <code>aaaa…ab</code>.'],
    ['Looking words up with <code>words.includes</code>: every lookup scans the whole list.', 'Tra từ bằng <code>words.includes</code>: mỗi lần tra quét cả danh sách.'],
  ],
  gt: ['Any split of tag[0..i) ends with some dictionary word tag[i−len..i), and the rest is a split of tag[0..i−len) — the fewest words for that prefix is best[i − len] (optimal substructure). Taking the minimum over all valid last words gives best[i]; best[0] = 0, and unreachable prefixes stay ∞ ⇒ answer −1. Filling i left to right makes each best[i − len] available. Time O(n · L) slices/lookups (each slice is O(L), so O(n · L²) characters in the worst case — still about 10⁶ for the limits), memory O(n + dictionary).', 'Mọi cách tách tag[0..i) đều kết thúc bằng một từ tag[i−len..i), phần còn lại là một cách tách tag[0..i−len) — số từ ít nhất cho tiền tố đó là best[i − len] (cấu trúc con tối ưu). Lấy min qua mọi từ cuối hợp lệ cho best[i]; best[0] = 0, tiền tố không tách được giữ ∞ ⇒ đáp án −1. Điền i từ trái sang phải để mỗi best[i − len] đã sẵn. Thời gian O(n · L) lần cắt/tra (mỗi lần cắt O(L), nên O(n · L²) ký tự trong trường hợp xấu — vẫn cỡ 10⁶ với ràng buộc), bộ nhớ O(n + từ điển).'],
  kn: ['dynamic programming', 'prefix state', 'word break'],
  tns: [tn('prefix', 'tiền tố'), tn('segmentation', 'tách từ'), tn('dictionary lookup', 'tra từ điển'), tn('optimal substructure', 'cấu trúc con tối ưu')],
  dau: `/**
 * tag: string, words: string[]
 * returns the fewest dictionary words whose concatenation is tag, or -1
 */
function fewestHashtagWords(tag, words) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — best[i] = 1 + min best[i - len] over dictionary words ending at i.\n' + nguon(fewestHashtagWords),
  cases: [
    { args: ['codelabfptu', ['code', 'lab', 'codelab', 'fpt', 'u', 'fptu']], moTa: ['codelab + fptu ⇒ 2', 'codelab + fptu ⇒ 2'] },
    { args: ['abcd', ['abc', 'ab', 'cd']], moTa: ['Greedy abc gets stuck; ab + cd ⇒ 2', 'Tham lam abc bị kẹt; ab + cd ⇒ 2'] },
    { args: ['hello', ['hel', 'lo', 'he']], moTa: ['Impossible ⇒ -1', 'Không tách được ⇒ -1'] },
    { args: ['', ['a']], an: true, moTa: ['Empty tag ⇒ 0', 'Tag rỗng ⇒ 0'] },
    { args: ['aaaa', ['a', 'aa']], an: true },
    { args: ['studyhardplayhard', ['study', 'hard', 'play', 'stud', 'yhard', 'playhard']], an: true },
    { args: ['xyz', ['x', 'y']], an: true },
    { args: ['catsanddogs', ['cat', 'cats', 'and', 'sand', 'dog', 'dogs', 's']], an: true },
    { args: ['abab', ['ab', 'aba', 'b', 'a']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 3 000 a\'s ending in "b", dictionary a … a×10 (recursion without memo ⇒ exponential) + a 3 000-char solvable tag', 'Hiệu năng: 3 000 chữ a kết thúc bằng "b", từ điển a … a×10 (đệ quy không nhớ ⇒ hàm mũ) + một tag 3 000 ký tự tách được'],
    than: 'var w = [], s = ""; for (var i = 1; i <= 10; i++) { s += "a"; w.push(s); } var t = ""; for (var j = 0; j < 3000; j++) t += "a"; var syl = ["ba", "na", "ban", "ana", "nab"], u = ""; while (u.length < 2990) u += syl[R(5)]; return [fewestHashtagWords(t + "b", w), fewestHashtagWords(t, w), fewestHashtagWords(u, syl)];',
  }],
  saiMau: [
    { ten: ['Recursion over the first word, no memo', 'Đệ quy theo từ đầu, không nhớ'], chiHieuNang: true, ma: 'function fewestHashtagWords(tag, words) {\n  function f(i) {\n    if (i === tag.length) return 0;\n    var b = Infinity;\n    for (var w of words) if (tag.startsWith(w, i)) b = Math.min(b, 1 + f(i + w.length));\n    return b;\n  }\n  var r = f(0);\n  return r === Infinity ? -1 : r;\n}\n' },
    { ten: ['Greedy longest word first', 'Tham lam từ dài nhất trước'], ma: 'function fewestHashtagWords(tag, words) {\n  var i = 0, k = 0, ws = words.slice().sort(function (a, b) { return b.length - a.length; });\n  while (i < tag.length) { var w = ws.find(function (x) { return tag.startsWith(x, i); }); if (!w) return -1; i += w.length; k++; }\n  return k;\n}\n' },
  ],
});

/* ── 5. LIS đội lốt: xếp hộp lồng nhau (sắp rộng tăng, cao GIẢM khi rộng bằng) ── */
function stackBoxes(boxes) {
  var b = boxes.slice().sort(function (x, y) { return x[0] - y[0] || y[1] - x[1]; });
  // After this sort, a nesting chain = a strictly increasing subsequence of heights.
  // Equal widths are sorted by height DESCENDING so two of them can never both be chosen.
  var tails = []; // tails[L] = smallest possible last height of an increasing run of length L + 1
  for (var i = 0; i < b.length; i++) {
    var h = b[i][1], lo = 0, hi = tails.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (tails[mid] < h) lo = mid + 1; else hi = mid; } // first tail ≥ h
    tails[lo] = h;
  }
  return tails.length;
}
const R5 = bai({
  ten: 'Moving out of the dorm: the longest chain of nesting boxes', kho: 'HARD', phut: 35, ham: 'stackBoxes',
  kieu: { args: ['int[][]'], ra: 'int' },
  en: `<p>Moving out at the end of the semester, a student wants to pack boxes inside each other to save space. Box <code>[w, h]</code> fits inside box <code>[W, H]</code> iff <code>w &lt; W</code> <b>and</b> <code>h &lt; H</code> (strictly; boxes cannot be rotated).</p>
<p>Write <code>stackBoxes(boxes)</code> returning the largest number of boxes that can be nested one inside another in a single chain.</p>
<p>Equivalent LeetCode pattern: <i>Russian Doll Envelopes</i> — a Longest Increasing Subsequence in disguise. Large check: 100 000 boxes, so the O(n²) LIS is too slow; you need the O(n log n) "tails" method plus the right sort for equal widths.</p>`,
  vi: `<p>Dọn khỏi ký túc xá cuối kỳ, một sinh viên muốn lồng các hộp vào nhau cho gọn. Hộp <code>[w, h]</code> vừa trong hộp <code>[W, H]</code> khi và chỉ khi <code>w &lt; W</code> <b>và</b> <code>h &lt; H</code> (nghiêm ngặt; không xoay hộp).</p>
<p>Viết <code>stackBoxes(boxes)</code> trả về số hộp lớn nhất lồng được vào nhau thành một chuỗi.</p>
<p>Tương đương dạng LeetCode: <i>Russian Doll Envelopes</i> — dãy con tăng dài nhất đội lốt. Kiểm lớn: 100 000 hộp, nên LIS O(n²) quá chậm; cần cách "tails" O(n log n) cộng với cách sắp đúng cho các hộp cùng chiều rộng.</p>`,
  dauVao: ['boxes — array of [w, h] with positive integers.', 'boxes — mảng [w, h] số nguyên dương.'],
  dauRa: ['number — the longest nesting chain.', 'number — chuỗi lồng dài nhất.'],
  rangBuoc: [['0 ≤ n ≤ 100 000; 1 ≤ w, h ≤ 10⁹.', '0 ≤ n ≤ 100 000; 1 ≤ w, h ≤ 10⁹.'], ['Target O(n log n). Do not modify the input.', 'Mục tiêu O(n log n). Không sửa đầu vào.']],
  goiY: [
    ['Sort by width. Then a chain is a subsequence whose heights strictly increase — the LIS problem on heights.', 'Sắp theo chiều rộng. Khi đó một chuỗi là dãy con có chiều cao tăng nghiêm ngặt — bài LIS trên chiều cao.'],
    ['Trap: boxes with the SAME width must not both be picked. Sort equal widths by height DESCENDING, then no two of them can form an increasing pair.', 'Bẫy: hai hộp CÙNG chiều rộng không được chọn cả hai. Sắp các hộp cùng rộng theo chiều cao GIẢM dần, khi đó không hai hộp nào trong số đó tạo được cặp tăng.'],
    ['LIS in O(n log n): keep <code>tails[L]</code> = smallest last height of an increasing run of length L + 1; for each height, binary-search the first tail ≥ h and replace it (or append).', 'LIS trong O(n log n): giữ <code>tails[L]</code> = chiều cao cuối nhỏ nhất của dãy tăng dài L + 1; với mỗi chiều cao, tìm nhị phân tail đầu tiên ≥ h và thay nó (hoặc nối vào cuối).'],
  ],
  loi: [
    ['Sorting equal widths by height ascending: <code>[5, 4], [5, 7]</code> is counted as a chain of 2 although the widths are equal.', 'Sắp các hộp cùng rộng theo cao tăng dần: <code>[5, 4], [5, 7]</code> bị tính là chuỗi 2 dù chiều rộng bằng nhau.'],
    ['The O(n²) LIS (<code>dp[i] = 1 + max dp[j]</code>): correct, but 5·10⁹ comparisons for 100 000 boxes.', 'LIS O(n²) (<code>dp[i] = 1 + max dp[j]</code>): đúng, nhưng 5·10⁹ phép so với 100 000 hộp.'],
    ['Binary-searching for the first tail &gt; h instead of ≥ h: equal heights extend the run, breaking "strictly".', 'Tìm nhị phân tail đầu tiên &gt; h thay vì ≥ h: chiều cao bằng nhau kéo dài dãy, phá chữ "nghiêm ngặt".'],
  ],
  gt: ['After sorting by (width asc, height desc), any strictly increasing subsequence of heights has strictly increasing widths as well: two boxes of equal width appear in decreasing height order, so they cannot both be in it. Conversely every nesting chain, listed from small to large, is such a subsequence. So the answer is the LIS of heights. The tails array is sorted and tails[L] is the smallest possible end of an increasing run of length L + 1; replacing the first tail ≥ h keeps that invariant, and its length is the LIS (patience sorting). O(n log n) time, O(n) memory.', 'Sau khi sắp theo (rộng tăng, cao giảm), mọi dãy con chiều cao tăng nghiêm ngặt cũng có chiều rộng tăng nghiêm ngặt: hai hộp cùng rộng xuất hiện theo chiều cao giảm, nên không thể cùng nằm trong dãy. Ngược lại mọi chuỗi lồng, liệt kê từ nhỏ tới lớn, là một dãy con như thế. Vậy đáp án là LIS của chiều cao. Mảng tails luôn sắp tăng và tails[L] là phần tử cuối nhỏ nhất có thể của một dãy tăng dài L + 1; thay tail đầu tiên ≥ h giữ nguyên bất biến đó, và độ dài mảng chính là LIS (patience sorting). O(n log n) thời gian, O(n) bộ nhớ.'],
  kn: ['longest increasing subsequence', 'sorting trick', 'binary search'],
  tns: [tn('longest increasing subsequence (LIS)', 'dãy con tăng dài nhất'), tn('patience sorting', 'sắp xếp kiểu bài patience'), tn('strictly', 'nghiêm ngặt'), tn('in disguise', 'đội lốt')],
  dau: `/**
 * boxes: [w, h][]
 * returns the length of the longest chain of boxes nested strictly in both dimensions
 */
function stackBoxes(boxes) {
  // Write your solution here
  return boxes.length;
}
`,
  giai: '// Reference solution — sort (w asc, h desc), then O(n log n) LIS on heights with the tails array.\n' + nguon(stackBoxes),
  cases: [
    { args: [[[5, 4], [6, 4], [6, 7], [2, 3]]], moTa: ['[2,3] ⊂ [5,4] ⊂ [6,7] ⇒ 3', '[2,3] ⊂ [5,4] ⊂ [6,7] ⇒ 3'] },
    { args: [[[1, 1], [1, 1], [1, 1]]], moTa: ['Identical boxes ⇒ 1', 'Hộp giống hệt ⇒ 1'] },
    { args: [[[4, 5], [4, 6], [6, 7], [2, 3], [1, 1]]], moTa: ['Equal widths must not chain', 'Cùng rộng không được nối'] },
    { args: [[]], an: true },
    { args: [[[3, 3]]], an: true },
    { args: [[[1, 9], [2, 8], [3, 7], [4, 6]]], an: true, moTa: ['Widths up, heights down ⇒ 1', 'Rộng tăng, cao giảm ⇒ 1'] },
    { args: [[[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]], an: true },
    { args: [[[2, 100], [3, 200], [4, 300], [5, 500], [5, 400], [5, 250], [6, 370], [6, 360], [7, 380]]], an: true },
    { args: [[[10, 8], [1, 12], [6, 15], [2, 18]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 random boxes (O(n²) LIS ⇒ 5·10⁹ steps, times out)', 'Hiệu năng: 100 000 hộp ngẫu nhiên (LIS O(n²) ⇒ 5·10⁹ bước, hết giờ)'],
    than: 'var b = []; for (var i = 0; i < 100000; i++) b.push([1 + R(1000), 1 + R(1000000)]); var first = b[0].join(); var r = stackBoxes(b); return [r, b[0].join() === first];',
  }],
  saiMau: [
    { ten: ['O(n²) LIS after the correct sort', 'LIS O(n²) sau khi sắp đúng'], chiHieuNang: true, ma: 'function stackBoxes(boxes) {\n  var b = boxes.slice().sort(function (x, y) { return x[0] - y[0] || y[1] - x[1]; }), dp = [], best = 0;\n  for (var i = 0; i < b.length; i++) { dp[i] = 1; for (var j = 0; j < i; j++) if (b[j][1] < b[i][1] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1; if (dp[i] > best) best = dp[i]; }\n  return best;\n}\n' },
    { ten: ['Equal widths sorted by height ascending', 'Cùng rộng sắp theo cao tăng dần'], ma: 'function stackBoxes(boxes) {\n  var b = boxes.slice().sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }), t = [];\n  for (var x of b) { var lo = 0, hi = t.length; while (lo < hi) { var m = (lo + hi) >> 1; if (t[m] < x[1]) lo = m + 1; else hi = m; } t[lo] = x[1]; }\n  return t.length;\n}\n' },
  ],
});

/* ── 6. DP trên khoảng: gộp các tệp KỀ NHAU với chi phí nhỏ nhất ── */
function minMergeCost(sizes) {
  var n = sizes.length;
  if (n <= 1) return 0;
  var pre = [0];
  for (var i = 0; i < n; i++) pre.push(pre[i] + sizes[i]);
  // cost[i][j] = cheapest way to merge sizes[i..j] into ONE file
  var cost = [];
  for (var a = 0; a < n; a++) cost.push(new Float64Array(n));
  for (var len = 2; len <= n; len++) {          // ORDER: shorter intervals first
    for (var l = 0; l + len - 1 < n; l++) {
      var r = l + len - 1, best = Infinity;
      for (var m = l; m < r; m++) {             // the LAST merge joins [l..m] and [m+1..r]
        var c = cost[l][m] + cost[m + 1][r];
        if (c < best) best = c;
      }
      cost[l][r] = best + pre[r + 1] - pre[l]; // the last merge always costs the whole range
    }
  }
  return cost[0][n - 1];
}
const R6 = bai({
  ten: 'Lecture recordings: merge adjacent clips at the lowest cost', kho: 'HARD', phut: 40, ham: 'minMergeCost',
  kieu: { args: ['int[]'], ra: 'long' },
  en: `<p>A lecture was recorded as <code>n</code> consecutive clips of sizes <code>sizes[0 … n−1]</code> (MB). The video tool can only merge two <b>adjacent</b> clips at a time, and merging clips of sizes x and y costs x + y (it re-encodes both) and produces one clip of size x + y in their place. Repeat until one file remains.</p>
<p>Write <code>minMergeCost(sizes)</code> returning the minimum total cost. Zero or one clip costs 0.</p>
<p>This looks like lesson 6.1's "merge log files" (heap, any two files) — but the adjacency rule breaks the greedy: the right state is an interval <code>[l, r]</code> and the choice is where the last merge splits it. Equivalent LeetCode pattern: <i>Minimum Cost to Merge Stones</i> with K = 2.</p>`,
  vi: `<p>Một buổi giảng được ghi thành <code>n</code> đoạn liên tiếp cỡ <code>sizes[0 … n−1]</code> (MB). Công cụ video chỉ gộp được hai đoạn <b>kề nhau</b> mỗi lần, gộp hai đoạn cỡ x và y tốn x + y (mã hoá lại cả hai) và tạo một đoạn cỡ x + y thay vào chỗ chúng. Lặp lại tới khi còn một tệp.</p>
<p>Viết <code>minMergeCost(sizes)</code> trả về tổng chi phí nhỏ nhất. Không có hoặc chỉ một đoạn thì tốn 0.</p>
<p>Đề này trông giống "gộp tệp log" của bài 6.1 (heap, hai tệp bất kỳ) — nhưng luật kề nhau làm tham lam sai: trạng thái đúng là một khoảng <code>[l, r]</code> và lựa chọn là lần gộp cuối chia nó ở đâu. Tương đương dạng LeetCode: <i>Minimum Cost to Merge Stones</i> với K = 2.</p>`,
  dauVao: ['sizes — array of positive integers.', 'sizes — mảng số nguyên dương.'],
  dauRa: ['number — minimum total cost.', 'number — tổng chi phí nhỏ nhất.'],
  rangBuoc: [['0 ≤ n ≤ 200; 1 ≤ sizes[i] ≤ 10⁶.', '0 ≤ n ≤ 200; 1 ≤ sizes[i] ≤ 10⁶.'], ['Target O(n³).', 'Mục tiêu O(n³).']],
  goiY: [
    ['Think about the LAST merge: it joins the file made from <code>[l..m]</code> with the file made from <code>[m+1..r]</code>, and it costs the total size of <code>[l..r]</code> no matter what.', 'Nghĩ về lần gộp CUỐI: nó nối tệp tạo từ <code>[l..m]</code> với tệp tạo từ <code>[m+1..r]</code>, và luôn tốn tổng cỡ của <code>[l..r]</code> bất kể thế nào.'],
    ['<code>cost[l][r] = min over m of cost[l][m] + cost[m+1][r] + sum(l..r)</code>, <code>cost[i][i] = 0</code>. Compute by increasing interval length; prefix sums give <code>sum(l..r)</code> in O(1).', '<code>cost[l][r] = min theo m của cost[l][m] + cost[m+1][r] + tổng(l..r)</code>, <code>cost[i][i] = 0</code>. Tính theo độ dài khoảng tăng dần; tổng tiền tố cho <code>tổng(l..r)</code> trong O(1).'],
  ],
  loi: [
    ['Greedy "merge the cheapest adjacent pair": on <code>[3, 2, 2, 3]</code> it merges 2 + 2 first and pays 21, while (3 + 2) and (2 + 3) first pays 20.', 'Tham lam "gộp cặp kề rẻ nhất": với <code>[3, 2, 2, 3]</code> nó gộp 2 + 2 trước và tốn 21, trong khi gộp (3 + 2) và (2 + 3) trước chỉ tốn 20.'],
    ['Using a heap as in 6.1 (merge the two smallest anywhere): ignores adjacency, so the answer can be lower than possible.', 'Dùng heap như 6.1 (gộp hai đoạn nhỏ nhất bất kỳ): bỏ qua luật kề nhau, nên đáp án có thể thấp hơn mức làm được.'],
    ['Filling the table by l and r in plain index order: <code>cost[m+1][r]</code> is read before it is computed. Iterate by interval length.', 'Điền bảng theo l và r theo thứ tự chỉ số thường: <code>cost[m+1][r]</code> bị đọc trước khi tính. Hãy lặp theo độ dài khoảng.'],
  ],
  gt: ['Any merge sequence for [l..r] ends with one merge of two adjacent blocks [l..m] and [m+1..r]; those were built independently, so the cheapest total with that split is cost[l][m] + cost[m+1][r] plus the final merge, which always costs sum(l..r). Minimising over m gives the recurrence (optimal substructure on intervals). Processing by length guarantees both sub-intervals are done. O(n³) time (1.3·10⁶ inner steps for n = 200), O(n²) memory. The greedy fails because a cheap early merge can create a large block that must be re-encoded many times later — exactly the kind of choice DP explores and greedy cannot undo.', 'Mọi chuỗi gộp cho [l..r] đều kết thúc bằng một lần gộp hai khối kề [l..m] và [m+1..r]; hai khối đó dựng độc lập, nên tổng rẻ nhất với cách chia đó là cost[l][m] + cost[m+1][r] cộng lần gộp cuối, luôn tốn tổng(l..r). Lấy min theo m cho công thức (cấu trúc con tối ưu trên khoảng). Xử lý theo độ dài bảo đảm hai khoảng con đã xong. O(n³) thời gian (1,3·10⁶ bước trong cùng với n = 200), O(n²) bộ nhớ. Tham lam sai vì một lần gộp rẻ lúc đầu có thể tạo khối lớn phải mã hoá lại nhiều lần về sau — đúng loại lựa chọn DP xét hết còn tham lam không rút lại được.'],
  kn: ['interval DP', 'prefix sums', 'greedy vs DP'],
  tns: [tn('interval DP', 'quy hoạch động trên khoảng'), tn('split point', 'điểm chia'), tn('prefix sum', 'tổng tiền tố'), tn('adjacent', 'kề nhau')],
  dau: `/**
 * sizes: number[] (clip sizes in order)
 * returns the minimum total cost to merge adjacent clips into one (merging x and y costs x + y)
 */
function minMergeCost(sizes) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — interval DP by increasing length: cost[l][r] = min_m cost[l][m] + cost[m+1][r] + sum(l..r).\n' + nguon(minMergeCost),
  cases: [
    { args: [[3, 2, 4]], moTa: ['(3+2) then +4 ⇒ 5 + 9 = 14', '(3+2) rồi +4 ⇒ 5 + 9 = 14'] },
    { args: [[1, 1, 1, 1]], moTa: ['Pairs first ⇒ 2 + 2 + 4 = 8', 'Gộp cặp trước ⇒ 2 + 2 + 4 = 8'] },
    { args: [[7]], moTa: ['One clip ⇒ 0', 'Một đoạn ⇒ 0'] },
    { args: [[]], an: true },
    { args: [[5, 9]], an: true },
    { args: [[3, 2, 2, 3]], an: true, moTa: ['Cheapest adjacent pair first is not optimal', 'Gộp cặp kề rẻ nhất trước không tối ưu'] },
    { args: [[10, 1, 10, 1, 10]], an: true, moTa: ['Heap merging would ignore adjacency', 'Gộp bằng heap sẽ bỏ qua luật kề nhau'] },
    { args: [[7, 4, 4, 2, 6]], an: true },
    { args: [[4, 1, 1, 4]], an: true },
    { args: [[3, 5, 1, 2, 6, 8, 2, 9, 4, 1]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 clips (recursion over split points without memo ⇒ Catalan many orders, times out)', 'Hiệu năng: 200 đoạn (đệ quy theo điểm chia không nhớ ⇒ số Catalan cách gộp, hết giờ)'],
    than: 'var s = []; for (var i = 0; i < 200; i++) s.push(1 + R(1000000)); return [minMergeCost(s), minMergeCost(s.slice(0, 57))];',
  }],
  saiMau: [
    { ten: ['Recursion over the split point, no memo', 'Đệ quy theo điểm chia, không nhớ'], chiHieuNang: true, ma: 'function minMergeCost(sizes) {\n  var pre = [0]; for (var x of sizes) pre.push(pre[pre.length - 1] + x);\n  function f(l, r) { if (l >= r) return 0; var b = Infinity; for (var m = l; m < r; m++) b = Math.min(b, f(l, m) + f(m + 1, r)); return b + pre[r + 1] - pre[l]; }\n  return f(0, sizes.length - 1);\n}\n' },
    { ten: ['Greedy: merge the cheapest adjacent pair', 'Tham lam: gộp cặp kề rẻ nhất'], ma: 'function minMergeCost(sizes) {\n  var a = sizes.slice(), t = 0;\n  while (a.length > 1) { var bi = 0; for (var i = 1; i + 1 < a.length; i++) if (a[i] + a[i + 1] < a[bi] + a[bi + 1]) bi = i; var c = a[bi] + a[bi + 1]; t += c; a.splice(bi, 2, c); }\n  return t;\n}\n' },
    { ten: ['Heap: merge the two smallest anywhere', 'Heap: gộp hai đoạn nhỏ nhất bất kỳ'], ma: 'function minMergeCost(sizes) {\n  var a = sizes.slice().sort(function (x, y) { return x - y; }), t = 0;\n  while (a.length > 1) { var c = a.shift() + a.shift(); t += c; var i = 0; while (i < a.length && a[i] < c) i++; a.splice(i, 0, c); }\n  return t;\n}\n' },
  ],
});

export default mod('dsa-9-4-nhan-dien', '9.4 Recognising DP: say the state before the code', [R1, R2, R3, R4, R5, R6]);
