/** Coding Interview Prep · 2.1 — Hai con trỏ: cùng chiều trên hai mảng đã sắp, hai đầu tiến vào nhau (ghép cặp, cặp tốt nhất ≤ ngân sách, đếm cặp trong khoảng). Đề tự soạn. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

/* ── 1. Hai con trỏ cùng chiều trên hai mảng đã sắp: ai vắng mặt ── */
function missingStudents(roster, present) {
  var out = [];
  var j = 0; // pointer into `present`; both arrays are sorted ascending, so it only moves forward
  for (var i = 0; i < roster.length; i++) {
    while (j < present.length && present[j] < roster[i]) j++; // skip scans of IDs smaller than roster[i]
    if (j < present.length && present[j] === roster[i]) j++;  // found: this student was present
    else out.push(roster[i]);                                  // not in `present` ⇒ absent
  }
  return out;
}
const T1 = bai({
  ten: 'Roll call: who on the roster did not show up', kho: 'EASY', phut: 10, ham: 'missingStudents', kieu: '(int[] roster, int[] present) -> int[]',
  en: `<p>For every slot, FAP exports two lists of student numbers, both <b>sorted ascending</b>: <code>roster</code> (everybody enrolled in the class, no duplicates) and <code>present</code> (the cards that were scanned — may contain IDs of students from other classes, but no duplicates).</p>
<p>Write <code>missingStudents(roster, present)</code> returning, in ascending order, the roster IDs that do not appear in <code>present</code>. Aim for one pass over both lists and O(1) extra memory besides the output.</p>`,
  vi: `<p>Mỗi slot, FAP xuất hai danh sách mã số sinh viên, cả hai <b>đã sắp tăng dần</b>: <code>roster</code> (mọi người đăng ký lớp, không trùng) và <code>present</code> (các thẻ đã quẹt — có thể có mã sinh viên lớp khác, không trùng).</p>
<p>Viết <code>missingStudents(roster, present)</code> trả về, theo thứ tự tăng dần, các mã trong roster không xuất hiện trong <code>present</code>. Cố gắng đi một lượt qua cả hai danh sách và O(1) bộ nhớ phụ ngoài kết quả.</p>`,
  dauVao: ['roster, present — sorted arrays of distinct positive integers.', 'roster, present — mảng số nguyên dương khác nhau, đã sắp tăng.'],
  dauRa: ['number[] — absent IDs, ascending.', 'number[] — mã vắng, tăng dần.'],
  rangBuoc: [['0 ≤ roster.length, present.length ≤ 200 000.', '0 ≤ roster.length, present.length ≤ 200 000.'], ['Target: O(n + m) time, O(1) extra memory.', 'Mục tiêu: O(n + m) thời gian, O(1) bộ nhớ phụ.']],
  goiY: [
    ['<code>present.includes(id)</code> for every roster ID re-scans the whole list each time. But both lists are sorted — what does that let you skip?', '<code>present.includes(id)</code> cho từng mã trong roster quét lại cả danh sách mỗi lần. Nhưng cả hai đã sắp — điều đó cho phép bỏ qua gì?'],
    ['Keep a pointer j in <code>present</code> that never moves back: advance it while <code>present[j] &lt; roster[i]</code>; then either it points at roster[i] (present) or past it (absent).', 'Giữ con trỏ j trong <code>present</code> không bao giờ lùi: tiến nó khi <code>present[j] &lt; roster[i]</code>; khi đó hoặc nó trỏ đúng roster[i] (có mặt) hoặc đã vượt qua (vắng).'],
  ],
  loi: [
    ['Using <code>includes</code>/<code>indexOf</code> inside the loop: O(n·m) — the 200 000-student check times out.', 'Dùng <code>includes</code>/<code>indexOf</code> trong vòng lặp: O(n·m) — kiểm 200 000 sinh viên hết giờ.'],
    ['Advancing both pointers on every step (like a zip): an ID of another class in <code>present</code> shifts everything by one.', 'Tiến cả hai con trỏ ở mỗi bước (như ghép khoá kéo): một mã của lớp khác trong <code>present</code> làm lệch mọi thứ một vị trí.'],
    ['Forgetting the roster IDs after <code>present</code> runs out — they are all absent.', 'Quên các mã roster còn lại khi <code>present</code> đã hết — tất cả đều vắng.'],
  ],
  gt: ['Because both lists are sorted, the pointer j into <code>present</code> only ever moves forward: every element of each list is passed once ⇒ O(n + m) time, and only two indexes ⇒ O(1) extra memory. A Set would also be O(n + m) time but O(m) memory; the nested <code>includes</code> is O(n·m).', 'Vì cả hai danh sách đã sắp, con trỏ j trong <code>present</code> chỉ tiến về trước: mỗi phần tử của mỗi danh sách được đi qua một lần ⇒ O(n + m) thời gian, và chỉ có hai chỉ số ⇒ O(1) bộ nhớ phụ. Dùng Set cũng O(n + m) thời gian nhưng O(m) bộ nhớ; <code>includes</code> lồng trong vòng lặp là O(n·m).'],
  kn: ['two pointers (same direction)', 'merge-like scan'],
  tns: [tn('two pointers', 'hai con trỏ'), tn('sorted', 'đã sắp xếp'), tn('set difference', 'hiệu hai tập', 'phần tử có ở A mà không có ở B.')],
  dau: `/**
 * roster, present: sorted ascending arrays of distinct numbers
 * returns roster IDs that are not in present, ascending
 */
function missingStudents(roster, present) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — one forward-only pointer into `present`.\n' + nguon(missingStudents),
  cases: [
    { args: [[101, 102, 105, 109], [102, 109]] },
    { args: [[101, 102, 105], [100, 101, 103, 105, 200]], moTa: ['present contains IDs from other classes', 'present có mã của lớp khác'] },
    { args: [[1, 2, 3], []], moTa: ['Nobody scanned ⇒ everyone absent', 'Không ai quẹt ⇒ vắng hết'] },
    { args: [[], [5, 6]], an: true },
    { args: [[4, 8, 15, 16, 23, 42], [1, 2, 3, 4, 8, 15]], an: true, moTa: ['IDs after present runs out', 'Các mã sau khi present đã hết'] },
    { args: [[10, 20, 30], [10, 20, 30]], an: true },
    { args: [[7, 70, 700], [8, 80, 800]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 enrolled, 200 000 scans (includes() per student times out)', 'Hiệu năng: 200 000 đăng ký, 200 000 lượt quẹt (includes() cho từng người hết giờ)'],
    than: 'var a = [], b = [], x = 1000, y = 1000; for (var i = 0; i < 200000; i++) { x += 1 + R(3); a.push(x); y += 1 + R(3); b.push(y); } var r = missingStudents(a, b); var s = 0; for (var t = 0; t < r.length; t++) s = (s + r[t]) % 1000000007; return { count: r.length, checksum: s, first: r.slice(0, 3) };',
  }],
  saiMau: [
    { ten: ['O(n·m): filter + includes', 'O(n·m): filter + includes'], chiHieuNang: true, ma: 'function missingStudents(roster, present) {\n  return roster.filter(function (id) { return !present.includes(id); });\n}\n' },
    { ten: ['Zip: advance both pointers every step', 'Kiểu khoá kéo: tiến cả hai con trỏ mỗi bước'], ma: 'function missingStudents(roster, present) {\n  var out = [];\n  for (var i = 0; i < roster.length; i++) if (roster[i] !== present[i]) out.push(roster[i]);\n  return out;\n}\n' },
  ],
});

/* ── 2. Hai đầu tiến vào nhau: số chuyến thang máy ít nhất ── */
function minTrips(weights, limit) {
  var w = weights.slice().sort(function (a, b) { return a - b; });
  var lo = 0, hi = w.length - 1, trips = 0;
  while (lo <= hi) {
    // the heaviest box always goes now; it takes the lightest box along if both fit
    if (lo < hi && w[lo] + w[hi] <= limit) lo++;
    hi--;
    trips++;
  }
  return trips;
}
const T2 = bai({
  ten: 'Moving day: the fewest elevator trips, two boxes at a time', kho: 'MEDIUM', phut: 15, ham: 'minTrips', kieu: '(int[] weights, int limit) -> int',
  en: `<p>The lab is moving from building Alpha to Beta. The service elevator carries <b>at most two boxes</b> per trip and their total weight must not exceed <code>limit</code> kg. Every single box weighs at most <code>limit</code>.</p>
<p>Write <code>minTrips(weights, limit)</code> returning the minimum number of trips needed to move every box. Do not modify <code>weights</code>.</p>`,
  vi: `<p>Phòng lab chuyển từ toà Alpha sang toà Beta. Thang máy chở hàng mang <b>tối đa hai thùng</b> mỗi chuyến và tổng khối lượng không vượt quá <code>limit</code> kg. Mỗi thùng riêng lẻ nặng không quá <code>limit</code>.</p>
<p>Viết <code>minTrips(weights, limit)</code> trả về số chuyến ít nhất để chở hết các thùng. Không sửa <code>weights</code>.</p>`,
  dauVao: ['weights — array of positive integers ≤ limit; limit — positive integer.', 'weights — mảng số nguyên dương ≤ limit; limit — số nguyên dương.'],
  dauRa: ['number — minimum trips.', 'number — số chuyến ít nhất.'],
  rangBuoc: [['0 ≤ weights.length ≤ 200 000; 1 ≤ limit ≤ 10⁵.', '0 ≤ weights.length ≤ 200 000; 1 ≤ limit ≤ 10⁵.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['The heaviest box must go on some trip. Who is the best partner for it? The lightest box — if even the lightest does not fit, nothing does.', 'Thùng nặng nhất kiểu gì cũng phải đi một chuyến. Bạn đồng hành tốt nhất của nó là ai? Thùng nhẹ nhất — nếu thùng nhẹ nhất cũng không vừa thì không thùng nào vừa.'],
    ['Sort, put <code>lo</code> at the lightest and <code>hi</code> at the heaviest. Each trip takes <code>hi</code>; it also takes <code>lo</code> when <code>w[lo] + w[hi] ≤ limit</code>. Stop when the pointers cross.', 'Sắp xếp, đặt <code>lo</code> ở thùng nhẹ nhất và <code>hi</code> ở thùng nặng nhất. Mỗi chuyến mang <code>hi</code>; mang thêm <code>lo</code> khi <code>w[lo] + w[hi] ≤ limit</code>. Dừng khi hai con trỏ vượt nhau.'],
  ],
  loi: [
    ['<code>while (lo &lt; hi)</code>: the last single box in the middle is never counted.', '<code>while (lo &lt; hi)</code>: thùng lẻ cuối cùng ở giữa không bao giờ được đếm.'],
    ['Pairing the two lightest boxes first ("fill trips with small ones"): <code>[1, 2, 3, 4]</code>, limit 5 ⇒ 1+2, 3, 4 = 3 trips, but 1+4, 2+3 = 2.', 'Ghép hai thùng nhẹ nhất trước ("lấp chuyến bằng thùng nhỏ"): <code>[1, 2, 3, 4]</code>, limit 5 ⇒ 1+2, 3, 4 = 3 chuyến, trong khi 1+4, 2+3 = 2.'],
    ['Searching a partner with a nested loop and a "used" flag array: correct, O(n²) — the 200 000-box check times out.', 'Tìm bạn ghép bằng vòng lồng và mảng cờ "đã dùng": đúng, O(n²) — kiểm 200 000 thùng hết giờ.'],
  ],
  gt: ['Exchange argument: in an optimal plan the heaviest box H rides with someone or alone. If the lightest box L fits with H, swapping L into H\'s trip never makes the plan worse; if L does not fit, H must ride alone. So "heaviest with lightest-if-it-fits" is safe at every step, and each step removes one or two boxes. Sorting is O(n log n), the two-pointer walk O(n).', 'Lập luận hoán đổi: trong một phương án tối ưu, thùng nặng nhất H đi cùng ai đó hoặc đi một mình. Nếu thùng nhẹ nhất L vừa với H, đổi L vào chuyến của H không bao giờ làm phương án tệ đi; nếu L không vừa, H buộc phải đi một mình. Vậy "nặng nhất đi với nhẹ nhất nếu vừa" an toàn ở mọi bước, và mỗi bước bớt một hoặc hai thùng. Sắp xếp O(n log n), đi hai con trỏ O(n).'],
  kn: ['two pointers (opposite ends)', 'greedy pairing'],
  tns: [tn('opposite-end pointers', 'hai con trỏ ở hai đầu'), tn('exchange argument', 'lập luận hoán đổi', 'chứng minh một lựa chọn tham lam không làm hỏng phương án tối ưu.'), tn('greedy', 'tham lam')],
  dau: `/**
 * weights: number[] (each <= limit), limit: number — at most two boxes per trip
 * returns the minimum number of trips
 */
function minTrips(weights, limit) {
  // Write your solution here
  return weights.length;
}
`,
  giai: '// Reference solution — sort, heaviest goes every trip, takes the lightest if it fits.\n' + nguon(minTrips),
  cases: [
    { args: [[1, 2, 3, 4], 5], moTa: ['1+4 and 2+3 ⇒ 2 trips', '1+4 và 2+3 ⇒ 2 chuyến'] },
    { args: [[50, 60, 70], 100], moTa: ['Nothing pairs ⇒ 3', 'Không ghép được ⇒ 3'] },
    { args: [[30], 100], moTa: ['A single box', 'Một thùng duy nhất'] },
    { args: [[], 100], an: true },
    { args: [[40, 60, 40, 60, 50], 100], an: true, moTa: ['Odd count: the middle box rides alone', 'Số lẻ: thùng giữa đi một mình'] },
    { args: [[3, 5, 3, 4], 5], an: true },
    { args: [[10, 10, 10, 10], 20], an: true },
    { args: [[90, 15, 80, 20, 5, 85], 100], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 boxes (nested-loop partner search times out)', 'Hiệu năng: 200 000 thùng (tìm bạn ghép bằng vòng lồng hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(1 + R(100000)); return minTrips(a, 100000);',
  }],
  saiMau: [
    { ten: ['O(n²): partner search with a used[] array', 'O(n²): tìm bạn ghép với mảng used[]'], chiHieuNang: true, ma: 'function minTrips(weights, limit) {\n  var w = weights.slice().sort(function (a, b) { return a - b; }), used = new Array(w.length).fill(false), t = 0;\n  for (var h = w.length - 1; h >= 0; h--) {\n    if (used[h]) continue; used[h] = true; t++;\n    for (var l = 0; l < h; l++) if (!used[l]) { if (w[l] + w[h] <= limit) used[l] = true; break; }\n  }\n  return t;\n}\n' },
    { ten: ['while (lo < hi) — loses the middle box', 'while (lo < hi) — mất thùng ở giữa'], ma: 'function minTrips(weights, limit) {\n  var w = weights.slice().sort(function (a, b) { return a - b; }), lo = 0, hi = w.length - 1, t = 0;\n  while (lo < hi) { if (w[lo] + w[hi] <= limit) lo++; hi--; t++; }\n  return t;\n}\n' },
  ],
});

/* ── 3. Hai đầu tiến vào nhau: cặp quà tốt nhất không vượt ngân sách ── */
function bestGiftPair(prices, budget) {
  var p = prices.slice().sort(function (a, b) { return a - b; });
  var lo = 0, hi = p.length - 1, best = -1;
  while (lo < hi) {             // lo < hi: two DIFFERENT items
    var s = p[lo] + p[hi];
    if (s <= budget) {
      if (s > best) best = s;   // feasible: remember it, then try a more expensive cheap item
      lo++;
    } else {
      hi--;                     // too expensive: the priciest item cannot pair with anything left
    }
  }
  return best;
}
const T3 = bai({
  ten: 'Teachers\' Day gift: two items, as close to the budget as possible', kho: 'MEDIUM', phut: 15, ham: 'bestGiftPair', kieu: '(int[] prices, int budget) -> int',
  en: `<p>For Vietnamese Teachers' Day (20/11) the class fund buys <b>two different items</b> from the campus shop for their lecturer. They want to spend as much of the fund as possible without going over: the largest total <code>prices[i] + prices[j]</code> (<code>i ≠ j</code>) that is <code>≤ budget</code>.</p>
<p>Write <code>bestGiftPair(prices, budget)</code> returning that total, or <code>-1</code> if no two items fit. Do not modify <code>prices</code>.</p>`,
  vi: `<p>Ngày Nhà giáo Việt Nam (20/11), quỹ lớp mua <b>hai món khác nhau</b> ở cửa hàng trong trường tặng giảng viên. Lớp muốn tiêu càng nhiều tiền quỹ càng tốt mà không vượt: tổng lớn nhất <code>prices[i] + prices[j]</code> (<code>i ≠ j</code>) mà <code>≤ budget</code>.</p>
<p>Viết <code>bestGiftPair(prices, budget)</code> trả về tổng đó, hoặc <code>-1</code> nếu không có hai món nào vừa. Không sửa <code>prices</code>.</p>`,
  dauVao: ['prices — array of positive integers (thousand VND); budget — positive integer.', 'prices — mảng số nguyên dương (nghìn đồng); budget — số nguyên dương.'],
  dauRa: ['number — the best total, or -1.', 'number — tổng tốt nhất, hoặc -1.'],
  rangBuoc: [['0 ≤ prices.length ≤ 200 000; 1 ≤ prices[i], budget ≤ 10⁹.', '0 ≤ prices.length ≤ 200 000; 1 ≤ prices[i], budget ≤ 10⁹.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['After sorting, look at the cheapest and the priciest item. If their sum is over budget, can the priciest item be part of ANY valid pair?', 'Sau khi sắp, nhìn món rẻ nhất và món đắt nhất. Nếu tổng của chúng vượt ngân sách, món đắt nhất còn nằm trong cặp hợp lệ NÀO được không?'],
    ['Over budget ⇒ <code>hi−−</code>. Within budget ⇒ record it and <code>lo++</code> (a pricier partner for hi might still fit). Loop while <code>lo &lt; hi</code>.', 'Vượt ngân sách ⇒ <code>hi−−</code>. Trong ngân sách ⇒ ghi nhận rồi <code>lo++</code> (một bạn đắt hơn cho hi có thể vẫn vừa). Lặp khi <code>lo &lt; hi</code>.'],
  ],
  loi: [
    ['<code>while (lo &lt;= hi)</code> buys the same item twice: <code>[40]</code>, budget 100 would give 80.', '<code>while (lo &lt;= hi)</code> mua cùng một món hai lần: <code>[40]</code>, budget 100 sẽ ra 80.'],
    ['Stopping at the first pair that fits — the first feasible sum is not necessarily the largest.', 'Dừng ở cặp vừa đầu tiên — tổng vừa đầu tiên chưa chắc lớn nhất.'],
    ['Trying all pairs: O(n²), times out on 200 000 items.', 'Thử mọi cặp: O(n²), hết giờ với 200 000 món.'],
  ],
  gt: ['In sorted order, if p[lo] + p[hi] &gt; budget then p[hi] plus any remaining item is even larger, so hi can be discarded; if it fits, p[lo] paired with anything smaller than p[hi] is worse, so lo is done after we record the sum. Every step discards one item and never discards the optimum ⇒ O(n) after an O(n log n) sort.', 'Theo thứ tự đã sắp, nếu p[lo] + p[hi] &gt; budget thì p[hi] cộng với món nào còn lại cũng lớn hơn nữa, nên bỏ được hi; nếu vừa, p[lo] ghép với món nào rẻ hơn p[hi] đều tệ hơn, nên ghi tổng rồi xong với lo. Mỗi bước loại một món và không bao giờ loại mất đáp án ⇒ O(n) sau phép sắp O(n log n).'],
  kn: ['two pointers (opposite ends)', 'pair sum ≤ budget'],
  tns: [tn('budget', 'ngân sách'), tn('feasible', 'khả thi', 'thoả ràng buộc (ở đây: ≤ budget).'), tn('discard', 'loại bỏ')],
  dau: `/**
 * prices: number[], budget: number
 * returns the largest prices[i] + prices[j] (i != j) that is <= budget, or -1
 */
function bestGiftPair(prices, budget) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — sort a copy, shrink from both ends.\n' + nguon(bestGiftPair),
  cases: [
    { args: [[120, 350, 80, 260, 410], 500], moTa: ['80 + 410 = 490', '80 + 410 = 490'] },
    { args: [[300, 400], 500], moTa: ['Nothing fits ⇒ −1', 'Không cặp nào vừa ⇒ −1'] },
    { args: [[250, 250, 100], 500], moTa: ['Two items with the same price are still two items', 'Hai món cùng giá vẫn là hai món'] },
    { args: [[40], 100], an: true, moTa: ['One item cannot be bought twice', 'Không mua một món hai lần'] },
    { args: [[], 100], an: true },
    { args: [[5, 15, 25, 35, 45], 59], an: true },
    { args: [[100, 1, 99, 2, 98], 100], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 items (trying every pair times out)', 'Hiệu năng: 200 000 món (thử mọi cặp hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(2 * (1 + R(400000000))); return bestGiftPair(a, 800000001);',
  }],
  saiMau: [
    { ten: ['O(n²): all pairs', 'O(n²): mọi cặp'], chiHieuNang: true, ma: 'function bestGiftPair(prices, budget) {\n  var best = -1;\n  for (var i = 0; i < prices.length; i++) for (var j = i + 1; j < prices.length; j++) { var s = prices[i] + prices[j]; if (s <= budget && s > best) best = s; }\n  return best;\n}\n' },
    { ten: ['lo <= hi (same item twice)', 'lo <= hi (một món mua hai lần)'], ma: 'function bestGiftPair(prices, budget) {\n  var p = prices.slice().sort(function (a, b) { return a - b; }), lo = 0, hi = p.length - 1, best = -1;\n  while (lo <= hi) { var s = p[lo] + p[hi]; if (s <= budget) { best = Math.max(best, s); lo++; } else hi--; }\n  return best;\n}\n' },
  ],
});

/* ── 4. Đếm cặp có tổng trong [lo, hi] = đếm(≤ hi) − đếm(≤ lo − 1) ── */
function countAtMost(sorted, cap) {
  // number of pairs i < j with sorted[i] + sorted[j] <= cap, in O(n)
  var l = 0, r = sorted.length - 1, c = 0;
  while (l < r) {
    if (sorted[l] + sorted[r] <= cap) { c += r - l; l++; } // sorted[l] fits with EVERY index l+1..r
    else r--;
  }
  return c;
}
function countFittingPairs(sizes, lo, hi) {
  var s = sizes.slice().sort(function (a, b) { return a - b; });
  return countAtMost(s, hi) - countAtMost(s, lo - 1); // "between" = "at most hi" minus "at most lo-1"
}
const T4 = bai({
  ten: 'Merged lab groups: count pairs whose size fits the room', kho: 'HARD', phut: 25, ham: 'countFittingPairs', kieu: '(int[] sizes, int lo, int hi) -> long',
  en: `<p>For the hackathon the organisers merge study groups two by two. A merged pair is usable only if its total size fits a hackathon room: at least <code>lo</code> people (otherwise the room is wasted) and at most <code>hi</code> (fire safety). Given the group sizes, how many different pairs of groups are usable?</p>
<p>Write <code>countFittingPairs(sizes, lo, hi)</code>: the number of index pairs <code>i &lt; j</code> with <code>lo ≤ sizes[i] + sizes[j] ≤ hi</code>. Do not modify <code>sizes</code>.</p>`,
  vi: `<p>Cho hackathon, ban tổ chức gộp các nhóm học hai nhóm một. Một cặp gộp chỉ dùng được nếu tổng số người vừa một phòng thi: ít nhất <code>lo</code> người (không thì phí phòng) và nhiều nhất <code>hi</code> (an toàn cháy nổ). Cho kích thước các nhóm, có bao nhiêu cặp nhóm khác nhau dùng được?</p>
<p>Viết <code>countFittingPairs(sizes, lo, hi)</code>: số cặp chỉ số <code>i &lt; j</code> với <code>lo ≤ sizes[i] + sizes[j] ≤ hi</code>. Không sửa <code>sizes</code>.</p>`,
  dauVao: ['sizes — array of positive integers; lo ≤ hi — integers.', 'sizes — mảng số nguyên dương; lo ≤ hi — số nguyên.'],
  dauRa: ['number — count of pairs (may exceed 2³¹).', 'number — số cặp (có thể vượt 2³¹).'],
  rangBuoc: [['0 ≤ sizes.length ≤ 200 000; 1 ≤ sizes[i] ≤ 10⁶; 0 ≤ lo ≤ hi ≤ 2·10⁶.', '0 ≤ sizes.length ≤ 200 000; 1 ≤ sizes[i] ≤ 10⁶; 0 ≤ lo ≤ hi ≤ 2·10⁶.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['Counting pairs "between lo and hi" directly is awkward. Counting pairs with sum "at most X" is easy with two pointers — and between = atMost(hi) − atMost(lo − 1).', 'Đếm thẳng cặp "trong khoảng lo..hi" thì khó. Đếm cặp có tổng "không quá X" thì dễ với hai con trỏ — và trong khoảng = atMost(hi) − atMost(lo − 1).'],
    ['atMost(X) on a sorted array: with l at the left and r at the right, if <code>s[l] + s[r] ≤ X</code> then s[l] pairs with every index l+1..r — add <code>r − l</code> at once and move l; otherwise move r.', 'atMost(X) trên mảng đã sắp: l ở trái, r ở phải, nếu <code>s[l] + s[r] ≤ X</code> thì s[l] ghép được với MỌI chỉ số l+1..r — cộng ngay <code>r − l</code> rồi tiến l; ngược lại lùi r.'],
  ],
  loi: [
    ['Adding 1 instead of <code>r − l</code> when the pair fits: you count one pair where there are many.', 'Cộng 1 thay vì <code>r − l</code> khi cặp vừa: đếm một cặp trong khi có rất nhiều.'],
    ['Subtracting <code>atMost(lo)</code> instead of <code>atMost(lo − 1)</code>: pairs whose sum is exactly lo disappear.', 'Trừ <code>atMost(lo)</code> thay vì <code>atMost(lo − 1)</code>: các cặp có tổng đúng bằng lo biến mất.'],
    ['Checking every pair: O(n²), times out on 200 000 groups.', 'Soát mọi cặp: O(n²), hết giờ với 200 000 nhóm.'],
  ],
  gt: ['In sorted order, if s[l] + s[r] ≤ X then s[l] + s[k] ≤ X for every k in (l, r], so all r − l pairs starting at l are counted in one step and l is finished; otherwise s[r] is too big for every remaining partner, so r is finished. Each step finishes one index ⇒ atMost is O(n). The range count is the difference of two prefix-style counts, the same "between = at most hi − at most lo−1" trick used with prefix sums. Total O(n log n) for the sort.', 'Theo thứ tự đã sắp, nếu s[l] + s[r] ≤ X thì s[l] + s[k] ≤ X với mọi k trong (l, r], nên cả r − l cặp bắt đầu từ l được đếm trong một bước và xong l; ngược lại s[r] quá lớn với mọi bạn ghép còn lại, nên xong r. Mỗi bước xong một chỉ số ⇒ atMost là O(n). Số đếm trong khoảng là hiệu của hai số đếm kiểu tiền tố — cùng mẹo "trong khoảng = không quá hi − không quá lo−1" của tổng tiền tố. Tổng cộng O(n log n) cho phép sắp.'],
  kn: ['two pointers counting', 'range = atMost(hi) − atMost(lo − 1)'],
  tns: [tn('count in bulk', 'đếm theo lô', 'cộng r − l cặp một lần thay vì từng cặp.'), tn('inclusive range', 'khoảng đóng', 'gồm cả hai đầu.'), tn('at most', 'không quá (≤)')],
  dau: `/**
 * sizes: number[], lo <= hi
 * returns the number of pairs i < j with lo <= sizes[i] + sizes[j] <= hi
 */
function countFittingPairs(sizes, lo, hi) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — atMost(hi) - atMost(lo - 1), each counted with two pointers on a sorted copy.\n' + nguon(countAtMost, countFittingPairs),
  cases: [
    { args: [[3, 5, 8, 2], 7, 10], moTa: ['3+5, 5+2 and 8+2 fit ⇒ 3 pairs', '3+5, 5+2 và 8+2 vừa ⇒ 3 cặp'] },
    { args: [[4, 4, 4], 8, 8], moTa: ['Three equal groups ⇒ 3 pairs', 'Ba nhóm bằng nhau ⇒ 3 cặp'] },
    { args: [[1, 2], 10, 20], moTa: ['Too small ⇒ 0', 'Quá nhỏ ⇒ 0'] },
    { args: [[], 0, 5], an: true },
    { args: [[6, 1, 9, 3, 7, 2], 9, 9], an: true, moTa: ['Sum exactly lo = hi', 'Tổng đúng bằng lo = hi'] },
    { args: [[10, 20, 30, 40, 50], 0, 1000], an: true, moTa: ['Every pair fits ⇒ n(n−1)/2', 'Mọi cặp đều vừa ⇒ n(n−1)/2'] },
    { args: [[5, 5, 5, 5, 6, 6], 10, 11], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 groups (checking every pair times out)', 'Hiệu năng: 200 000 nhóm (soát mọi cặp hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 200000; i++) a.push(1 + R(1000000)); return countFittingPairs(a, 700000, 1300000);',
  }],
  saiMau: [
    { ten: ['O(n²): every pair', 'O(n²): mọi cặp'], chiHieuNang: true, ma: 'function countFittingPairs(sizes, lo, hi) {\n  var c = 0;\n  for (var i = 0; i < sizes.length; i++) for (var j = i + 1; j < sizes.length; j++) { var s = sizes[i] + sizes[j]; if (s >= lo && s <= hi) c++; }\n  return c;\n}\n' },
    { ten: ['atMost(hi) − atMost(lo) (drops sums equal to lo)', 'atMost(hi) − atMost(lo) (mất các tổng bằng lo)'], ma: 'function countFittingPairs(sizes, lo, hi) {\n  var s = sizes.slice().sort(function (a, b) { return a - b; });\n  function am(x) { var l = 0, r = s.length - 1, c = 0; while (l < r) { if (s[l] + s[r] <= x) { c += r - l; l++; } else r--; } return c; }\n  return am(hi) - am(lo);\n}\n' },
  ],
});

/* ════ Đợt 2 (07/12/2026): thêm 3 đề — bình phương đã sắp, bộ ba tổng 0 không trùng, nước đọng sau mưa ════ */
const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 5. Hai con trỏ từ hai đầu, điền từ cuối ── */
function squaredDeviations(devs) {
  const n = devs.length, out = new Array(n);
  let l = 0, r = n - 1;
  for (let k = n - 1; k >= 0; k--) {       // the largest square is always at one of the two ENDS
    if (Math.abs(devs[l]) > Math.abs(devs[r])) { out[k] = devs[l] * devs[l]; l++; }
    else { out[k] = devs[r] * devs[r]; r--; }
  }
  return out;
}
const T5 = bai({
  ten: 'Thermostat log: squared deviations, still in order', kho: 'EASY', phut: 10, ham: 'squaredDeviations',
  kieu: '(int[] devs) -> int[]',
  en: `<p>The server-room thermostat stores each reading's deviation from the target temperature, already <b>sorted in non-decreasing order</b> (<code>devs</code>, negative = too cold). The analytics job needs the <b>squared</b> deviations, also in non-decreasing order.</p>
<p>Write <code>squaredDeviations(devs)</code> returning the sorted squares in O(n) — without calling a sort. (Same idea as LeetCode "Squares of a Sorted Array".)</p>`,
  vi: `<p>Bộ điều nhiệt phòng máy chủ lưu độ lệch của mỗi lần đo so với nhiệt độ mục tiêu, đã <b>sắp không giảm</b> (<code>devs</code>, âm = quá lạnh). Tác vụ phân tích cần các độ lệch <b>bình phương</b>, cũng theo thứ tự không giảm.</p>
<p>Viết <code>squaredDeviations(devs)</code> trả về các bình phương đã sắp trong O(n) — không gọi hàm sắp xếp. (Cùng ý với "Squares of a Sorted Array" trên LeetCode.)</p>`,
  dauVao: ['devs — integers sorted in non-decreasing order.', 'devs — số nguyên đã sắp không giảm.'],
  dauRa: ['number[] — the squares, in non-decreasing order.', 'number[] — các bình phương, theo thứ tự không giảm.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; |devs[i]| ≤ 10⁴.', '0 ≤ n ≤ 2·10⁵; |devs[i]| ≤ 10⁴.'], ['Target: O(n) with two pointers (squaring then sorting is O(n log n)).', 'Mục tiêu: O(n) với hai con trỏ (bình phương rồi sắp là O(n log n)).']],
  goiY: [
    ['Squaring breaks the order only for the negative part: −9 is "small" but 81 is big. Where is the LARGEST square?', 'Bình phương chỉ làm hỏng thứ tự ở phần âm: −9 thì "nhỏ" nhưng 81 thì lớn. Bình phương LỚN NHẤT nằm ở đâu?'],
    ['It is at one of the two ends. Put pointers at both ends, compare absolute values, and fill the output from the back.', 'Nó nằm ở một trong hai đầu. Đặt con trỏ ở hai đầu, so giá trị tuyệt đối, và điền kết quả từ cuối lên.'],
  ],
  loi: [
    ['Squaring in place and returning without re-ordering: <code>[−3, 1]</code> becomes <code>[9, 1]</code>.', 'Bình phương tại chỗ rồi trả về không sắp lại: <code>[−3, 1]</code> thành <code>[9, 1]</code>.'],
    ['Comparing <code>devs[l] &gt; devs[r]</code> instead of their absolute values.', 'So <code>devs[l] &gt; devs[r]</code> thay vì so giá trị tuyệt đối.'],
    ['Filling the output from the front: the two ends give the largest squares, not the smallest.', 'Điền kết quả từ đầu: hai đầu cho bình phương lớn nhất, không phải nhỏ nhất.'],
  ],
  gt: ['The squares of a sorted array form a "valley": decreasing over the negatives, increasing over the non-negatives. The biggest remaining square is therefore always at the left or right end of the unprocessed part, so taking the larger end and writing from the back produces the sorted output in one pass: O(n) time, O(n) for the result. Squaring and sorting is O(n log n) — accepted by the grader, but the point of the exercise is the O(n) merge.', 'Bình phương của một mảng đã sắp tạo thành "thung lũng": giảm trên phần âm, tăng trên phần không âm. Vì vậy bình phương lớn nhất còn lại luôn ở đầu trái hoặc đầu phải của phần chưa xử lý, nên lấy đầu lớn hơn và ghi từ cuối lên cho ra kết quả đã sắp trong một lượt: O(n) thời gian, O(n) cho kết quả. Bình phương rồi sắp là O(n log n) — máy chấm vẫn nhận, nhưng điểm chính của bài là phép trộn O(n).'],
  kn: ['two pointers', 'merge'],
  tns: [tn('two pointers', 'hai con trỏ'), tn('absolute value', 'giá trị tuyệt đối'), tn('non-decreasing', 'không giảm')],
  dau: `/**
 * devs: number[] — sorted, may contain negatives
 * returns the squares in non-decreasing order
 */
function squaredDeviations(devs) {
  // Write your solution here
  return devs.map(x => x * x);
}
`,
  giai: '// Reference solution — two pointers at the ends, write the larger square from the back.\n' + nguon(squaredDeviations),
  viDu: vd('squaredDeviations', squaredDeviations,
    [[[-7, -3, 0, 2, 5]], 'Ends compared by absolute value: 49, then 25, 9, 4, 0 — written from the back.', 'So hai đầu theo giá trị tuyệt đối: 49, rồi 25, 9, 4, 0 — ghi từ cuối lên.'],
    [[[-4, -2, -1]], 'All negative: the order fully reverses.', 'Toàn số âm: thứ tự đảo ngược hoàn toàn.']),
  cases: [
    { args: [[-7, -3, 0, 2, 5]] },
    { args: [[-4, -2, -1]] },
    { args: [[]], moTa: ['No readings', 'Không có lần đo'] },
    { args: [[6]], an: true },
    { args: [[1, 2, 3]], an: true },
    { args: [[-3, -3, 3, 3]], an: true, moTa: ['Equal absolute values', 'Giá trị tuyệt đối bằng nhau'] },
    { args: [[-10000, -1, 0, 0, 9999]], an: true },
    { args: [[-5, -4, 1, 2, 3, 4, 6]], an: true },
  ],
  saiMau: [
    { ten: ['Squares without re-ordering', 'Bình phương mà không sắp lại'], ma: 'function squaredDeviations(devs) {\n  return devs.map(function (x) { return x * x; });\n}\n' },
    { ten: ['Compares signed values instead of absolute values', 'So giá trị có dấu thay vì giá trị tuyệt đối'], ma: 'function squaredDeviations(devs) {\n  var n = devs.length, out = new Array(n), l = 0, r = n - 1;\n  for (var k = n - 1; k >= 0; k--) { if (devs[l] > devs[r]) { out[k] = devs[l] * devs[l]; l++; } else { out[k] = devs[r] * devs[r]; r--; } }\n  return out;\n}\n' },
  ],
});

/* ── 6. Sắp + cố định một phần tử + hai con trỏ, bỏ trùng ── */
function zeroSumTriples(amounts) {
  const a = amounts.slice().sort((x, y) => x - y);
  const out = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;          // same first value ⇒ same triples: skip
    if (a[i] > 0) break;                                // smallest of the three is positive ⇒ no zero sum
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const s = a[i] + a[l] + a[r];
      if (s < 0) l++;
      else if (s > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        while (l < r && a[l] === a[l + 1]) l++;         // skip duplicates of the second value
        while (l < r && a[r] === a[r - 1]) r--;         // … and of the third
        l++; r--;
      }
    }
  }
  return out; // generated in lexicographic order already
}
const T6 = bai({
  ten: 'Expense audit: every distinct trio of transactions that cancels out', kho: 'MEDIUM', phut: 25, ham: 'zeroSumTriples',
  kieu: '(int[] amounts) -> int[][]',
  en: `<p>The student union's books contain transaction amounts <code>amounts</code> (positive = income, negative = spending). An auditor suspects money moved in circles and wants every <b>distinct</b> triple of values <code>[a, b, c]</code> taken from three <b>different</b> transactions with <code>a + b + c = 0</code>.</p>
<p>Write <code>zeroSumTriples(amounts)</code> returning the triples, each sorted ascending, the list sorted lexicographically, and no triple repeated even if the values appear many times. (Same idea as LeetCode "3Sum".)</p>`,
  vi: `<p>Sổ sách của hội sinh viên chứa các khoản giao dịch <code>amounts</code> (dương = thu, âm = chi). Kiểm toán viên nghi tiền bị quay vòng và muốn mọi bộ ba giá trị <b>khác nhau</b> <code>[a, b, c]</code> lấy từ ba giao dịch <b>khác nhau</b> có <code>a + b + c = 0</code>.</p>
<p>Viết <code>zeroSumTriples(amounts)</code> trả về các bộ ba, mỗi bộ sắp tăng dần, danh sách sắp theo thứ tự từ điển, và không bộ ba nào lặp lại dù giá trị xuất hiện nhiều lần. (Cùng ý với "3Sum" trên LeetCode.)</p>`,
  dauVao: ['amounts — array of integers.', 'amounts — mảng số nguyên.'],
  dauRa: ['number[][] — distinct triples [a, b, c], a ≤ b ≤ c, sorted lexicographically.', 'number[][] — các bộ ba khác nhau [a, b, c], a ≤ b ≤ c, sắp theo thứ tự từ điển.'],
  rangBuoc: [['0 ≤ n ≤ 3000; |amounts[i]| ≤ 10⁵.', '0 ≤ n ≤ 3000; |amounts[i]| ≤ 10⁵.'], ['Target: O(n²). Three nested loops are O(n³) ≈ 4.5·10⁹ for n = 3000.', 'Mục tiêu: O(n²). Ba vòng lồng là O(n³) ≈ 4,5·10⁹ với n = 3000.']],
  goiY: [
    ['Sort a copy. Fix the smallest value <code>a[i]</code>; now you need two values in <code>a[i+1..]</code> summing to <code>−a[i]</code> — the sorted two-pointer pair problem.', 'Sắp một bản sao. Cố định giá trị nhỏ nhất <code>a[i]</code>; giờ cần hai giá trị trong <code>a[i+1..]</code> có tổng <code>−a[i]</code> — bài cặp hai con trỏ trên mảng đã sắp.'],
    ['Duplicates: skip <code>i</code> when <code>a[i] === a[i − 1]</code>, and after a hit move <code>l</code> and <code>r</code> past equal neighbours. Then the triples come out in lexicographic order for free.', 'Trùng lặp: bỏ qua <code>i</code> khi <code>a[i] === a[i − 1]</code>, và sau mỗi lần khớp đẩy <code>l</code>, <code>r</code> qua các giá trị bằng nhau. Khi đó các bộ ba tự ra đúng thứ tự từ điển.'],
  ],
  loi: [
    ['No duplicate skipping: <code>[−1, −1, 0, 1, 1]</code> reports <code>[−1, 0, 1]</code> several times.', 'Không bỏ trùng: <code>[−1, −1, 0, 1, 1]</code> báo <code>[−1, 0, 1]</code> nhiều lần.'],
    ['Using the same transaction twice (e.g. <code>[0]</code> → <code>[0, 0, 0]</code>): the three must be different positions.', 'Dùng một giao dịch hai lần (ví dụ <code>[0]</code> → <code>[0, 0, 0]</code>): ba giá trị phải ở ba vị trí khác nhau.'],
    ['Three nested loops + a Set of strings: correct, O(n³) ⇒ times out at n = 3000.', 'Ba vòng lồng + một Set chuỗi: đúng, O(n³) ⇒ hết giờ khi n = 3000.'],
    ['Sorting the input array in place.', 'Sắp mảng đầu vào tại chỗ.'],
  ],
  gt: ['After sorting, for a fixed smallest element the pair sum over a[l..r] moves monotonically with the pointers: too small ⇒ l++, too big ⇒ r−−, so each i costs O(n) and the whole search O(n²). Skipping equal values for the first element and after each hit guarantees every distinct triple appears exactly once, and because i, then l increase, the output is already lexicographic. O(n²) time, O(n) for the sorted copy (plus the output).', 'Sau khi sắp, với phần tử nhỏ nhất cố định, tổng cặp trên a[l..r] thay đổi đơn điệu theo con trỏ: nhỏ quá ⇒ l++, lớn quá ⇒ r−−, nên mỗi i tốn O(n) và cả việc tìm O(n²). Bỏ qua giá trị bằng nhau ở phần tử đầu và sau mỗi lần khớp bảo đảm mỗi bộ ba khác nhau xuất hiện đúng một lần, và vì i rồi l đều tăng nên kết quả đã theo thứ tự từ điển. O(n²) thời gian, O(n) cho bản sao đã sắp (cộng kết quả).'],
  kn: ['two pointers', 'sorting', 'deduplication'],
  tns: [tn('3Sum', 'bài toán ba số'), tn('deduplication', 'khử trùng'), tn('lexicographic order', 'thứ tự từ điển')],
  dau: `/**
 * amounts: number[]
 * returns all distinct [a, b, c] (a <= b <= c) from three different positions with a + b + c === 0, sorted
 */
function zeroSumTriples(amounts) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — sort a copy, fix the first value, two pointers for the other two, skip duplicates.\n' + nguon(zeroSumTriples),
  viDu: vd('zeroSumTriples', zeroSumTriples,
    [[[-50, 20, 30, -20, 0, 50, -50]], '−50 + 0 + 50, −50 + 20 + 30, −20 + 0 + 20; −50 appears twice but each triple is listed once.', '−50 + 0 + 50, −50 + 20 + 30, −20 + 0 + 20; −50 xuất hiện hai lần nhưng mỗi bộ ba chỉ liệt kê một lần.'],
    [[[0, 0, 0, 0]], 'Three different transactions of 0 ⇒ one triple.', 'Ba giao dịch khác nhau bằng 0 ⇒ một bộ ba.']),
  cases: [
    { args: [[-50, 20, 30, -20, 0, 50, -50]] },
    { args: [[0, 0, 0, 0]] },
    { args: [[1, 2, -4]], moTa: ['No triple', 'Không có bộ ba'] },
    { args: [[]], an: true },
    { args: [[0, 0]], an: true, moTa: ['Only two transactions', 'Chỉ có hai giao dịch'] },
    { args: [[-1, -1, 0, 1, 1, 2, -2, 2]], an: true },
    { args: [[3, -6, 3, 3, -6, 0]], an: true },
    { args: [[-100000, 50000, 50000, 100000, 0, -100000]], an: true },
    { goi: '(function () { var a = [2, -1, -1]; zeroSumTriples(a); return a; })()', an: true, moTa: ['The input must not be modified', 'Không được sửa đầu vào'] },
  ],
  perf: [{
    moTa: ['Performance: 3 000 transactions (three nested loops time out)', 'Hiệu năng: 3 000 giao dịch (ba vòng lồng thì hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 3000; i++) a.push(R(40001) - 20000); var r = zeroSumTriples(a); var h = 0; for (var k = 0; k < r.length; k++) h = (h * 31 + r[k][0] * 7 + r[k][1] + 1000003) % 1000000007; return { count: r.length, first: r[0], h: h };',
  }],
  saiMau: [
    { ten: ['Three nested loops + Set, O(n³)', 'Ba vòng lồng + Set, O(n³)'], chiHieuNang: true, ma: 'function zeroSumTriples(amounts) {\n  var a = amounts.slice().sort(function (x, y) { return x - y; }), seen = new Set(), out = [];\n  for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) for (var k = j + 1; k < a.length; k++) if (a[i] + a[j] + a[k] === 0) { var key = a[i] + "," + a[j]; if (!seen.has(key)) { seen.add(key); out.push([a[i], a[j], a[k]]); } }\n  return out.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });\n}\n' },
    { ten: ['No duplicate skipping', 'Không bỏ trùng'], ma: 'function zeroSumTriples(amounts) {\n  var a = amounts.slice().sort(function (x, y) { return x - y; }), out = [];\n  for (var i = 0; i < a.length - 2; i++) { var l = i + 1, r = a.length - 1; while (l < r) { var s = a[i] + a[l] + a[r]; if (s < 0) l++; else if (s > 0) r--; else { out.push([a[i], a[l], a[r]]); l++; r--; } } }\n  return out;\n}\n' },
  ],
});

/* ── 7. Hai con trỏ + max hai phía ── */
function trappedRain(heights) {
  let l = 0, r = heights.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    // the lower side decides: water over it is bounded by ITS max, the other side is at least as tall
    if (heights[l] < heights[r]) {
      if (heights[l] >= leftMax) leftMax = heights[l]; else water += leftMax - heights[l];
      l++;
    } else {
      if (heights[r] >= rightMax) rightMax = heights[r]; else water += rightMax - heights[r];
      r--;
    }
  }
  return water;
}
const T7 = bai({
  ten: 'Rooftop garden: how much rain stays between the planter walls', kho: 'HARD', phut: 30, ham: 'trappedRain',
  kieu: '(int[] heights) -> long',
  en: `<p>The rooftop garden of building Alpha is a row of 1-metre-wide planter sections with wall heights <code>heights[i]</code> (cm). After a heavy rain, water stays above section <code>i</code> up to the height of the <b>lower</b> of the tallest wall on its left and the tallest wall on its right; water over the edges runs off.</p>
<p>Write <code>trappedRain(heights)</code> returning the total water (sum over sections of the water depth, in cm·m) — in one pass and O(1) extra memory. (Same idea as LeetCode "Trapping Rain Water".)</p>`,
  vi: `<p>Vườn sân thượng toà Alpha là một dãy ô bồn cây rộng 1 mét với chiều cao vách <code>heights[i]</code> (cm). Sau một trận mưa lớn, nước đọng trên ô <code>i</code> tới độ cao của vách <b>thấp hơn</b> trong hai vách: vách cao nhất bên trái và vách cao nhất bên phải; nước tràn qua mép thì chảy mất.</p>
<p>Viết <code>trappedRain(heights)</code> trả về tổng lượng nước (tổng độ sâu nước trên các ô, đơn vị cm·m) — trong một lượt và O(1) bộ nhớ thêm. (Cùng ý với "Trapping Rain Water" trên LeetCode.)</p>`,
  dauVao: ['heights — array of non-negative integers.', 'heights — mảng số nguyên không âm.'],
  dauRa: ['number — total trapped water (up to ~2·10⁹: long in Java).', 'number — tổng lượng nước đọng (tới ~2·10⁹: Java dùng long).'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 0 ≤ heights[i] ≤ 10⁴.', '0 ≤ n ≤ 2·10⁵; 0 ≤ heights[i] ≤ 10⁴.'], ['Target: O(n) time, O(1) memory. Scanning left and right from every section is O(n²).', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ. Quét trái và phải từ mọi ô là O(n²).']],
  goiY: [
    ['Water over i = <code>min(maxLeft(i), maxRight(i)) − heights[i]</code> (if positive). Two prefix-max arrays give O(n) time and O(n) memory.', 'Nước trên ô i = <code>min(maxTrái(i), maxPhải(i)) − heights[i]</code> (nếu dương). Hai mảng max tiền tố cho O(n) thời gian và O(n) bộ nhớ.'],
    ['To drop the arrays: keep pointers at both ends with <code>leftMax</code>, <code>rightMax</code>. If <code>heights[l] &lt; heights[r]</code>, the right side already has a wall at least as high, so the water over l is decided by <code>leftMax</code> alone.', 'Để bỏ hai mảng: giữ con trỏ ở hai đầu với <code>leftMax</code>, <code>rightMax</code>. Nếu <code>heights[l] &lt; heights[r]</code>, phía phải đã có một vách cao ít nhất bằng, nên nước trên l chỉ do <code>leftMax</code> quyết định.'],
    ['Move the pointer on the LOWER side; add <code>leftMax − heights[l]</code> (or the right version) when positive.', 'Di chuyển con trỏ ở phía THẤP hơn; cộng <code>leftMax − heights[l]</code> (hoặc bản bên phải) khi dương.'],
  ],
  loi: [
    ['Using only the nearest taller wall on each side instead of the tallest one.', 'Chỉ dùng vách cao hơn gần nhất mỗi bên thay vì vách cao nhất.'],
    ['Moving the pointer on the TALLER side: its water depends on the unknown max on the other side.', 'Di chuyển con trỏ ở phía CAO hơn: nước ở đó phụ thuộc max chưa biết của phía bên kia.'],
    ['Scanning left and right for every section: O(n²) = 4·10¹⁰ ⇒ times out.', 'Quét trái và phải cho từng ô: O(n²) = 4·10¹⁰ ⇒ hết giờ.'],
    ['Counting water over the two edge sections: nothing holds it there.', 'Tính nước trên hai ô ở mép: không có gì giữ nước ở đó.'],
  ],
  gt: ['Water over i is min(maxLeft(i), maxRight(i)) − h[i]. We always advance the LOWER side, so every wall passed on the left was lower than some wall still standing on the right: when we settle l, maxRight(l) ≥ leftMax, and leftMax is exactly maxLeft(l). Hence the water over l is leftMax − h[l] (or 0) — no need to know the rest of the right side. Symmetrically for r. Each step settles one section: O(n) time, O(1) memory. The sum can exceed 2³¹ (2·10⁵ × 10⁴), hence long in Java.', 'Nước trên i là min(maxTrái(i), maxPhải(i)) − h[i]. Ta luôn đẩy phía THẤP hơn, nên mọi vách đã đi qua bên trái đều thấp hơn một vách còn đứng bên phải: khi chốt ô l, maxPhải(l) ≥ leftMax, và leftMax đúng bằng maxTrái(l). Vì vậy nước trên l là leftMax − h[l] (hoặc 0) — không cần biết phần còn lại của bên phải. Đối xứng với r. Mỗi bước chốt một ô: O(n) thời gian, O(1) bộ nhớ. Tổng có thể vượt 2³¹ (2·10⁵ × 10⁴), nên Java dùng long.'],
  kn: ['two pointers', 'prefix maximum'],
  tns: [tn('prefix maximum', 'max tiền tố'), tn('bottleneck', 'nút cổ chai (vách thấp hơn quyết định)'), tn('invariant', 'bất biến')],
  dau: `/**
 * heights: number[] — wall heights of the planter sections
 * returns the total water trapped after the rain
 */
function trappedRain(heights) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — two pointers; the lower side is settled by its own running max.\n' + nguon(trappedRain),
  viDu: vd('trappedRain', trappedRain,
    [[[0, 30, 0, 20, 10, 0, 10, 30, 20, 10, 20, 10]], 'Between the two 30 cm walls the water level is 30; between 20 and 20 near the end it is 20.', 'Giữa hai vách 30 cm mực nước là 30; giữa hai vách 20 ở gần cuối là 20.'],
    [[[40, 20, 0, 30, 20, 50]], 'Water up to 40 everywhere between the 40 and 50 walls: 20 + 40 + 10 + 20 = 90.', 'Nước tới 40 ở mọi ô giữa vách 40 và 50: 20 + 40 + 10 + 20 = 90.']),
  cases: [
    { args: [[0, 30, 0, 20, 10, 0, 10, 30, 20, 10, 20, 10]] },
    { args: [[40, 20, 0, 30, 20, 50]] },
    { args: [[]], moTa: ['No sections', 'Không có ô nào'] },
    { args: [[5]], an: true },
    { args: [[1, 2, 3, 4, 5]], an: true, moTa: ['Only rising: nothing stays', 'Chỉ đi lên: không đọng gì'] },
    { args: [[5, 0, 5]], an: true },
    { args: [[3, 0, 0, 0, 1]], an: true, moTa: ['The lower wall decides', 'Vách thấp hơn quyết định'] },
    { args: [[2, 0, 2, 0, 2, 0, 2]], an: true },
    { args: [[10000, 0, 0, 0, 10000]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 sections (scanning both sides per section times out)', 'Hiệu năng: 200 000 ô (quét hai phía cho mỗi ô thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(10001); a[0] = 10000; a[n - 1] = 10000; var b = new Array(n); for (var j = 0; j < n; j++) b[j] = R(100); return [trappedRain(a), trappedRain(b)];',
  }],
  saiMau: [
    { ten: ['Scan both sides for every section, O(n²)', 'Quét hai phía cho mỗi ô, O(n²)'], chiHieuNang: true, ma: 'function trappedRain(heights) {\n  var w = 0;\n  for (var i = 0; i < heights.length; i++) { var l = 0, r = 0; for (var a = 0; a <= i; a++) l = Math.max(l, heights[a]); for (var b = i; b < heights.length; b++) r = Math.max(r, heights[b]); w += Math.min(l, r) - heights[i]; }\n  return w;\n}\n' },
    { ten: ['Moves the pointer on the taller side', 'Di chuyển con trỏ ở phía cao hơn'], ma: 'function trappedRain(heights) {\n  var l = 0, r = heights.length - 1, lm = 0, rm = 0, w = 0;\n  while (l < r) { if (heights[l] > heights[r]) { if (heights[l] >= lm) lm = heights[l]; else w += lm - heights[l]; l++; } else { if (heights[r] >= rm) rm = heights[r]; else w += rm - heights[r]; r--; } }\n  return w;\n}\n' },
  ],
});

export default mod('dsa-2-1-hai-con-tro', '2.1 Two pointers: one pass instead of two nested loops', [T1, T2, T3, T4, T5, T6, T7]);
