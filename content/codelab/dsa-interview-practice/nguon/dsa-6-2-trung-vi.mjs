/** Coding Interview Prep · 6.2 — Hai heap: ngưỡng top-k động (một heap), phân vị p động (hai heap tách theo hạng), tổng quãng đường
 * tới trung vị (hai heap + tổng), hai heap hai việc (máy chấm rảnh / bận), trung vị cửa sổ trượt có xoá lười + chi phí.
 * Đề tự soạn — không trùng LC 295/480/502/4 của bài. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/** Heap nhị phân như bài 6.1/6.2 — `before(a, b)` = a phải ra TRƯỚC b. Là mã thật (lời giải ghép nó vào bằng nguon). */
class Heap {
  constructor(before) { this.a = []; this.before = before; }
  size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) {                       // sift up
      const p = (i - 1) >> 1;
      if (!this.before(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]]; i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {                          // sift down
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.before(a[l], a[m])) m = l;
        if (r < a.length && this.before(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  }
}
const GHI = {
  en: '<p><b>Note:</b> JavaScript has no built-in priority queue — write a small binary heap (the one from lessons 6.1/6.2 is enough).</p>',
  vi: '<p><b>Lưu ý:</b> JavaScript không có sẵn hàng đợi ưu tiên — hãy tự viết một heap nhị phân nhỏ (bản của bài 6.1/6.2 là đủ).</p>',
};
const KHUNG = `// JavaScript has no PriorityQueue: write a small heap here (push / pop / peek / size).
`;

/* ── 1. Một heap nhỏ cỡ k: ngưỡng top-k sau mỗi điểm mới ── */
function prizeLine(scores, k) {
  const h = new Heap((a, b) => a < b); // min-heap of the k best scores so far: its top is the k-th best
  const out = [];
  for (const s of scores) {
    h.push(s);
    if (h.size() > k) h.pop();         // drop the weakest of the k + 1
    out.push(h.size() === k ? h.peek() : -1);
  }
  return out;
}
const M1 = bai({
  ten: 'Hackathon live board: the score you need to be in the prize zone', kho: 'EASY', phut: 15, ham: 'prizeLine',
  kieu: { args: ['int[]', 'int'], ra: 'int[]' },
  en: `<p>During the FPTU hackathon, team scores arrive one at a time (<code>scores</code>, in arrival order). The top <code>k</code> scores win prizes, and the live board shows the <b>prize line</b>: the k-th highest score received so far. Until <code>k</code> scores have arrived, the board shows <code>-1</code>.</p>
<p>Write <code>prizeLine(scores, k)</code> returning the value on the board after each score. Equal scores are separate teams.</p>${GHI.en}`,
  vi: `<p>Trong hackathon FPTU, điểm các đội tới lần lượt (<code>scores</code>, theo thứ tự tới). <code>k</code> điểm cao nhất có giải, và bảng trực tiếp hiện <b>vạch giải</b>: điểm cao thứ k trong số đã nhận. Khi chưa đủ <code>k</code> điểm, bảng hiện <code>-1</code>.</p>
<p>Viết <code>prizeLine(scores, k)</code> trả về giá trị trên bảng sau mỗi điểm. Điểm bằng nhau là các đội khác nhau.</p>${GHI.vi}`,
  dauVao: ['scores — array of non-negative integers; k — integer ≥ 1.', 'scores — mảng số nguyên không âm; k — số nguyên ≥ 1.'],
  dauRa: ['number[] — the k-th highest so far after each score (−1 while fewer than k).', 'number[] — điểm cao thứ k tới lúc đó sau mỗi điểm (−1 khi chưa đủ k).'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ 2·10⁵.', '0 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ 2·10⁵.'], ['Target: O(n log k). Re-sorting after every score is O(n² log n).', 'Mục tiêu: O(n log k). Sắp lại sau mỗi điểm là O(n² log n).']],
  goiY: [
    ['You only care about the k best scores. Among them, which one is shown — and which one is thrown out when a better score arrives?', 'Bạn chỉ quan tâm k điểm tốt nhất. Trong đó, điểm nào được hiện — và điểm nào bị loại khi có điểm tốt hơn tới?'],
    ['Both are the WEAKEST of the k best ⇒ keep them in a MIN-heap of size k: push, pop if size &gt; k, the top is the prize line.', 'Cả hai đều là điểm YẾU NHẤT trong k điểm tốt nhất ⇒ giữ chúng trong heap NHỎ cỡ k: đẩy vào, size &gt; k thì bỏ đỉnh, đỉnh chính là vạch giải.'],
  ],
  loi: [
    ['Using a MAX-heap of all scores and popping k times per update: O(n · k log n).', 'Dùng heap LỚN chứa mọi điểm rồi pop k lần mỗi lượt: O(n · k log n).'],
    ['Sorting a copy after every new score: correct, O(n² log n) ⇒ times out at 2·10⁵.', 'Sắp lại một bản sao sau mỗi điểm mới: đúng, O(n² log n) ⇒ hết giờ ở 2·10⁵.'],
    ['De-duplicating equal scores: two teams with 90 points are two prize places.', 'Khử trùng điểm bằng nhau: hai đội 90 điểm là hai suất giải.'],
  ],
  gt: ['The k best scores so far are exactly what matters, and the k-th best is the smallest of them — the top of a min-heap. A new score either beats that top (it enters, the old top leaves) or not (it leaves immediately): one push and at most one pop, O(log k). Total O(n log k) time, O(k) memory. This is the one-heap half of the two-heap pattern: the "upper" heap with nothing below it.', 'k điểm tốt nhất tới lúc đó chính là thứ quan trọng, và điểm tốt thứ k là điểm nhỏ nhất trong chúng — đỉnh của heap nhỏ. Một điểm mới hoặc hơn đỉnh đó (nó vào, đỉnh cũ ra) hoặc không (nó ra ngay): một lần push và tối đa một lần pop, O(log k). Tổng O(n log k) thời gian, O(k) bộ nhớ. Đây là nửa một-heap của mẫu hai heap: heap "trên" mà không có gì bên dưới.'],
  kn: ['heap', 'top-k', 'streaming'],
  tns: [tn('min-heap', 'heap nhỏ'), tn('k-th largest', 'phần tử lớn thứ k'), tn('stream', 'luồng dữ liệu')],
  dau: `${KHUNG}
/**
 * scores: number[], k: number
 * returns the k-th highest score so far after each score (-1 while fewer than k)
 */
function prizeLine(scores, k) {
  // Write your solution here
  return scores.map(() => -1);
}
`,
  giai: '// Reference solution — a min-heap that keeps only the k best scores.\n' + nguon(Heap, prizeLine),
  viDu: vd('prizeLine', prizeLine,
    [[[70, 85, 60, 90, 85], 3], 'Third score: line = 60; 90 pushes 60 out (line 70); the second 85 pushes 70 out (line 85).', 'Điểm thứ ba: vạch = 60; 90 đẩy 60 ra (vạch 70); điểm 85 thứ hai đẩy 70 ra (vạch 85).'],
    [[[50, 40], 1], 'k = 1: the line is the best score so far.', 'k = 1: vạch là điểm cao nhất tới lúc đó.']),
  cases: [
    { args: [[70, 85, 60, 90, 85], 3] },
    { args: [[50, 40], 1] },
    { args: [[10, 20], 5], moTa: ['Never k scores', 'Chưa bao giờ đủ k điểm'] },
    { args: [[], 2], an: true },
    { args: [[90, 90, 90, 80], 2], an: true, moTa: ['Equal scores are separate teams', 'Điểm bằng nhau là đội khác nhau'] },
    { args: [[1, 2, 3, 4, 5, 6], 2], an: true },
    { args: [[6, 5, 4, 3, 2, 1], 2], an: true },
    { args: [[0, 100, 0, 100, 0], 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 scores, k = 50 000 (re-sorting per score times out)', 'Hiệu năng: 200 000 điểm, k = 50 000 (sắp lại mỗi điểm thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(1000000); var r = prizeLine(a, 50000); var h = 0; for (var j = 0; j < r.length; j++) h = (h * 31 + r[j] + 1) % 1000000007; return { len: r.length, last: r.slice(-3), h: h };',
  }],
  saiMau: [
    { ten: ['Re-sort after every score', 'Sắp lại sau mỗi điểm'], chiHieuNang: true, ma: 'function prizeLine(scores, k) {\n  var seen = [], out = [];\n  for (var i = 0; i < scores.length; i++) { seen.push(scores[i]); var s = seen.slice().sort(function (x, y) { return y - x; }); out.push(s.length >= k ? s[k - 1] : -1); }\n  return out;\n}\n' },
    { ten: ['De-duplicates equal scores', 'Khử trùng điểm bằng nhau'], ma: 'function prizeLine(scores, k) {\n  var seen = new Set(), out = [];\n  for (var i = 0; i < scores.length; i++) { seen.add(scores[i]); var s = Array.from(seen).sort(function (x, y) { return y - x; }); out.push(s.length >= k ? s[k - 1] : -1); }\n  return out;\n}\n' },
  ],
});

/* ── 2. Hai heap tách theo HẠNG: phân vị p động ── */
function percentileLine(times, p) {
  const low = new Heap((a, b) => a > b);  // max-heap: the r smallest values (r = rank of the percentile)
  const high = new Heap((a, b) => a < b); // min-heap: everything else
  const out = [];
  for (let n = 1; n <= times.length; n++) {
    const x = times[n - 1];
    if (low.size() && x <= low.peek()) low.push(x); else high.push(x);
    const r = Math.ceil((p * n) / 100);   // nearest-rank: at least p% of the values are <= the answer
    while (low.size() > r) high.push(low.pop());
    while (low.size() < r) low.push(high.pop());
    out.push(low.peek());                 // the r-th smallest value
  }
  return out;
}
const M2 = bai({
  ten: 'API dashboard: the p-th percentile latency after every request', kho: 'MEDIUM', phut: 25, ham: 'percentileLine',
  kieu: { args: ['int[]', 'int'], ra: 'int[]' },
  en: `<p>The Code Lab API dashboard shows "p95 latency": the response time that at least 95% of requests stayed under. It must update after <b>every</b> request. Response times (ms) arrive in <code>times</code>; the percentile <code>p</code> (1…100) is configurable.</p>
<p>Use the <b>nearest-rank</b> definition: with <code>n</code> values so far, let <code>r = ⌈p · n / 100⌉</code>; the p-th percentile is the <code>r</code>-th smallest value. Write <code>percentileLine(times, p)</code> returning the percentile after each request. (With <code>p = 50</code> this is the lower median — LeetCode's "Find Median from Data Stream" generalised to any rank.)</p>${GHI.en}`,
  vi: `<p>Bảng giám sát API Code Lab hiện "độ trễ p95": thời gian phản hồi mà ít nhất 95% yêu cầu không vượt quá. Nó phải cập nhật sau <b>mỗi</b> yêu cầu. Thời gian phản hồi (ms) tới trong <code>times</code>; phân vị <code>p</code> (1…100) cấu hình được.</p>
<p>Dùng định nghĩa <b>hạng gần nhất</b>: với <code>n</code> giá trị tới lúc đó, đặt <code>r = ⌈p · n / 100⌉</code>; phân vị thứ p là giá trị nhỏ thứ <code>r</code>. Viết <code>percentileLine(times, p)</code> trả về phân vị sau mỗi yêu cầu. (Với <code>p = 50</code> đây là trung vị dưới — "Find Median from Data Stream" của LeetCode tổng quát hoá cho hạng bất kỳ.)</p>${GHI.vi}`,
  dauVao: ['times — array of non-negative integers; p — integer 1…100.', 'times — mảng số nguyên không âm; p — số nguyên 1…100.'],
  dauRa: ['number[] — the p-th percentile after each value.', 'number[] — phân vị thứ p sau mỗi giá trị.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 0 ≤ times[i] ≤ 10⁹.', '0 ≤ n ≤ 2·10⁵; 0 ≤ times[i] ≤ 10⁹.'], ['Target: O(n log n). Sorting after every request is O(n² log n).', 'Mục tiêu: O(n log n). Sắp sau mỗi yêu cầu là O(n² log n).']],
  goiY: [
    ['The median pattern splits the values into "lower half" and "upper half". Here split them into "the r smallest" and "the rest" — r just is not n/2.', 'Mẫu trung vị tách các giá trị thành "nửa dưới" và "nửa trên". Ở đây tách thành "r giá trị nhỏ nhất" và "phần còn lại" — chỉ là r không bằng n/2.'],
    ['Keep the r smallest in a MAX-heap (its top is the answer) and the rest in a MIN-heap. Insert on the correct side, then move tops across until the max-heap has exactly r elements.', 'Giữ r giá trị nhỏ nhất trong heap LỚN (đỉnh là đáp án) và phần còn lại trong heap NHỎ. Chèn vào đúng bên, rồi chuyển đỉnh qua lại tới khi heap lớn có đúng r phần tử.'],
    ['r grows by at most 1 per value, so each rebalance moves at most one or two elements.', 'r tăng tối đa 1 mỗi giá trị, nên mỗi lần cân bằng chuyển tối đa một hai phần tử.'],
  ],
  loi: [
    ['Using <code>Math.floor</code> or <code>Math.round</code> for the rank: p95 of 10 values is the 10th smallest, not the 9th.', 'Dùng <code>Math.floor</code> hoặc <code>Math.round</code> cho hạng: p95 của 10 giá trị là giá trị nhỏ thứ 10, không phải thứ 9.'],
    ['Splitting the heaps in half (the median recipe) and returning a top: right only for p = 50.', 'Chia hai heap làm đôi (công thức trung vị) rồi trả một đỉnh: chỉ đúng khi p = 50.'],
    ['Sorting a growing array after every request: O(n² log n) ⇒ times out.', 'Sắp lại mảng đang lớn dần sau mỗi yêu cầu: O(n² log n) ⇒ hết giờ.'],
    ['Pushing every new value into the low heap and then fixing: a huge latency must go to the high side, or the low heap\'s top is wrong.', 'Đẩy mọi giá trị mới vào heap dưới rồi mới sửa: độ trễ rất lớn phải sang bên trên, không thì đỉnh heap dưới sai.'],
  ],
  gt: ['Invariant: every value in <code>low</code> ≤ every value in <code>high</code>, and <code>low</code> holds exactly r = ⌈p·n/100⌉ values. Then <code>low</code>\'s maximum is the r-th smallest value, i.e. the percentile. Inserting on the side that keeps the order invariant and moving one top across when the size is off restores both in O(log n). Total O(n log n) time, O(n) memory. The median is the special case p = 50; real monitoring systems (Prometheus, Datadog) use approximate sketches (t-digest, HDR histograms) when even O(n) memory is too much.', 'Bất biến: mọi giá trị trong <code>low</code> ≤ mọi giá trị trong <code>high</code>, và <code>low</code> giữ đúng r = ⌈p·n/100⌉ giá trị. Khi đó max của <code>low</code> là giá trị nhỏ thứ r, tức là phân vị. Chèn vào bên giữ đúng bất biến thứ tự rồi chuyển một đỉnh khi kích thước lệch sẽ khôi phục cả hai trong O(log n). Tổng O(n log n) thời gian, O(n) bộ nhớ. Trung vị là trường hợp riêng p = 50; hệ thống giám sát thật (Prometheus, Datadog) dùng phác thảo xấp xỉ (t-digest, HDR histogram) khi O(n) bộ nhớ cũng là quá nhiều.'],
  kn: ['two heaps', 'percentile', 'streaming'],
  tns: [tn('percentile (nearest-rank)', 'phân vị (hạng gần nhất)'), tn('p95 latency', 'độ trễ p95'), tn('rebalance', 'cân bằng lại')],
  dau: `${KHUNG}
/**
 * times: number[] — latencies in arrival order, p: 1..100
 * returns the nearest-rank p-th percentile after each value
 */
function percentileLine(times, p) {
  // Write your solution here
  return times.slice();
}
`,
  giai: '// Reference solution — max-heap of the r smallest values + min-heap of the rest, r = ceil(p*n/100).\n' + nguon(Heap, percentileLine),
  viDu: vd('percentileLine', percentileLine,
    [[[120, 80, 300, 95, 110, 2000, 90, 105, 100, 130], 90], 'After 10 requests r = ⌈9⌉ = 9 ⇒ the 9th smallest is 300; the 2000 ms outlier only matters when r = n.', 'Sau 10 yêu cầu r = ⌈9⌉ = 9 ⇒ giá trị nhỏ thứ 9 là 300; giá trị ngoại lai 2000 ms chỉ có tác dụng khi r = n.'],
    [[[5, 1, 3, 2], 50], 'p = 50 is the lower median: 5, then 1, then 3, then 2.', 'p = 50 là trung vị dưới: 5, rồi 1, rồi 3, rồi 2.']),
  cases: [
    { args: [[120, 80, 300, 95, 110, 2000, 90, 105, 100, 130], 90] },
    { args: [[5, 1, 3, 2], 50] },
    { args: [[], 95], moTa: ['No requests', 'Chưa có yêu cầu'] },
    { args: [[7, 3, 9], 100], an: true, moTa: ['p = 100 is the maximum', 'p = 100 là giá trị lớn nhất'] },
    { args: [[7, 3, 9, 1], 1], an: true, moTa: ['p = 1 is the minimum', 'p = 1 là giá trị nhỏ nhất'] },
    { args: [[10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 95], an: true, moTa: ['Ceil, not round', 'Làm tròn lên, không làm tròn gần'] },
    { args: [[4, 4, 4, 1, 1, 9], 75], an: true },
    { args: [[1000000000, 0, 500000000], 34], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 latencies, p = 95 (sorting after each one times out)', 'Hiệu năng: 200 000 độ trễ, p = 95 (sắp sau mỗi giá trị thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 20 + R(500) + (R(50) === 0 ? R(100000) : 0); var r = percentileLine(a, 95); var h = 0; for (var j = 0; j < r.length; j++) h = (h * 31 + r[j]) % 1000000007; return { len: r.length, last: r.slice(-3), h: h };',
  }],
  saiMau: [
    { ten: ['Sort after every request', 'Sắp sau mỗi yêu cầu'], chiHieuNang: true, ma: 'function percentileLine(times, p) {\n  var seen = [], out = [];\n  for (var i = 0; i < times.length; i++) { seen.push(times[i]); var s = seen.slice().sort(function (x, y) { return x - y; }); out.push(s[Math.ceil(p * s.length / 100) - 1]); }\n  return out;\n}\n' },
    { ten: ['Rounds the rank instead of ceil', 'Làm tròn hạng thay vì làm tròn lên'], ma: 'function percentileLine(times, p) {\n  var seen = [], out = [];\n  for (var i = 0; i < times.length; i++) { seen.push(times[i]); var s = seen.slice().sort(function (x, y) { return x - y; }); var r = Math.max(1, Math.round(p * s.length / 100)); out.push(s[r - 1]); }\n  return out;\n}\n' },
  ],
});

/* ── 3. Hai heap + tổng hai nửa: tổng quãng đường tới trung vị ── */
function meetupCost(homes) {
  const low = new Heap((a, b) => a > b), high = new Heap((a, b) => a < b);
  let lowSum = 0, highSum = 0;            // sums of each half: the cost needs them, not the individual values
  const out = [];
  for (const x of homes) {
    if (low.size() && x <= low.peek()) { low.push(x); lowSum += x; } else { high.push(x); highSum += x; }
    if (low.size() > high.size() + 1) { const v = low.pop(); lowSum -= v; high.push(v); highSum += v; }
    else if (high.size() > low.size()) { const v = high.pop(); highSum -= v; low.push(v); lowSum += v; }
    const m = low.peek();                 // a median: any point between the two middle values is optimal
    // Σ|x − m| = (m·|low| − Σlow) + (Σhigh − m·|high|)
    out.push(m * low.size() - lowSum + highSum - m * high.size());
  }
  return out;
}
const M3 = bai({
  ten: 'Study group on one long street: the least total walking after each new member', kho: 'MEDIUM', phut: 25, ham: 'meetupCost',
  kieu: { args: ['int[]'], ra: 'long[]' },
  en: `<p>A study group lives along Nguyễn Trãi street; <code>homes[i]</code> is the house number (a position in metres) of the i-th member to join. Whenever someone joins, the group picks the café position that <b>minimises the total walking distance</b> of all current members, Σ|home − café|, and the app shows that minimum.</p>
<p>Write <code>meetupCost(homes)</code> returning the minimum total distance after each member joins. Several members may live at the same number.</p>${GHI.en}`,
  vi: `<p>Một nhóm học sống dọc phố Nguyễn Trãi; <code>homes[i]</code> là số nhà (vị trí tính bằng mét) của thành viên thứ i tham gia. Mỗi khi có người tham gia, nhóm chọn vị trí quán cà phê <b>làm nhỏ nhất tổng quãng đường đi bộ</b> của mọi thành viên hiện có, Σ|nhà − quán|, và app hiện giá trị nhỏ nhất đó.</p>
<p>Viết <code>meetupCost(homes)</code> trả về tổng quãng đường nhỏ nhất sau mỗi lần có người tham gia. Nhiều người có thể ở cùng số nhà.</p>${GHI.vi}`,
  dauVao: ['homes — array of non-negative integers.', 'homes — mảng số nguyên không âm.'],
  dauRa: ['number[] — the minimum Σ|home − café| after each join.', 'number[] — Σ|nhà − quán| nhỏ nhất sau mỗi lần tham gia.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 0 ≤ homes[i] ≤ 10⁹ (answers up to ~10¹⁴ — still exact in a JS number; use long in Java).', '0 ≤ n ≤ 2·10⁵; 0 ≤ homes[i] ≤ 10⁹ (đáp án tới ~10¹⁴ — số JS vẫn chính xác; Java dùng long).'], ['Target: O(n log n). Recomputing the sum over all members each time is O(n²).', 'Mục tiêu: O(n log n). Tính lại tổng trên mọi thành viên mỗi lần là O(n²).']],
  goiY: [
    ['Where is the best café? Moving it one metre right helps everyone to its right and hurts everyone to its left — so it is optimal at a MEDIAN.', 'Quán đặt ở đâu là tốt nhất? Dời nó sang phải một mét thì lợi cho mọi người bên phải và thiệt cho mọi người bên trái — nên tối ưu ở TRUNG VỊ.'],
    ['Maintain the median with two heaps. The cost needs Σ|x − m|, which splits into the two halves: <code>m·|low| − Σlow + Σhigh − m·|high|</code>.', 'Duy trì trung vị bằng hai heap. Chi phí cần Σ|x − m|, tách được theo hai nửa: <code>m·|low| − Σlow + Σhigh − m·|high|</code>.'],
    ['So besides the heaps keep the running SUM of each half, updated on every push, pop and move.', 'Vậy ngoài hai heap hãy giữ TỔNG của mỗi nửa, cập nhật ở mọi lần push, pop và chuyển.'],
  ],
  loi: [
    ['Meeting at the AVERAGE position: it minimises the sum of SQUARED distances, not of distances — <code>[0, 0, 100]</code> average 33 costs 133, the median 0 costs 100.', 'Gặp ở vị trí TRUNG BÌNH: nó làm nhỏ nhất tổng BÌNH PHƯƠNG khoảng cách, không phải tổng khoảng cách — <code>[0, 0, 100]</code> trung bình 33 tốn 133, trung vị 0 tốn 100.'],
    ['Recomputing Σ|x − m| over all members after each join: O(n²) ⇒ times out.', 'Tính lại Σ|x − m| trên mọi thành viên sau mỗi lần tham gia: O(n²) ⇒ hết giờ.'],
    ['Forgetting to update the sums when a top moves from one heap to the other.', 'Quên cập nhật tổng khi một đỉnh chuyển từ heap này sang heap kia.'],
  ],
  gt: ['For points on a line, f(m) = Σ|x − m| decreases while more points are right of m than left of it and increases afterwards, so any median minimises it. Two heaps keep the lower half (max-heap) and upper half (min-heap) with sizes differing by at most one, so the lower top is a median. Because every lower value ≤ m ≤ every upper value, Σ|x − m| = (m·|low| − Σlow) + (Σhigh − m·|high|) — O(1) once the two sums are maintained. Each join is O(log n): O(n log n) total, O(n) memory.', 'Với các điểm trên một đường thẳng, f(m) = Σ|x − m| giảm khi bên phải m có nhiều điểm hơn bên trái, rồi tăng sau đó, nên mọi trung vị đều làm nó nhỏ nhất. Hai heap giữ nửa dưới (heap lớn) và nửa trên (heap nhỏ) với kích thước lệch nhau tối đa một, nên đỉnh nửa dưới là một trung vị. Vì mọi giá trị dưới ≤ m ≤ mọi giá trị trên, Σ|x − m| = (m·|low| − Σlow) + (Σhigh − m·|high|) — O(1) khi đã giữ hai tổng. Mỗi lần tham gia O(log n): tổng O(n log n), bộ nhớ O(n).'],
  kn: ['two heaps', 'median', 'running sums'],
  tns: [tn('median minimises absolute deviation', 'trung vị làm nhỏ nhất tổng độ lệch tuyệt đối'), tn('running sum', 'tổng cộng dồn'), tn('lower median', 'trung vị dưới')],
  dau: `${KHUNG}
/**
 * homes: number[] — positions in joining order
 * returns the minimum total walking distance to one café after each join
 */
function meetupCost(homes) {
  // Write your solution here
  return homes.map(() => 0);
}
`,
  giai: '// Reference solution — two heaps for the median + the running sum of each half.\n' + nguon(Heap, meetupCost),
  viDu: vd('meetupCost', meetupCost,
    [[[100, 300, 200, 1000]], '{100}: 0; {100, 300}: 200 anywhere between; {100, 200, 300}: meet at 200 ⇒ 200; add 1000: meet at 200 ⇒ 100 + 0 + 100 + 800 = 1000.', '{100}: 0; {100, 300}: 200, gặp đâu ở giữa cũng được; {100, 200, 300}: gặp ở 200 ⇒ 200; thêm 1000: gặp ở 200 ⇒ 100 + 0 + 100 + 800 = 1000.'],
    [[[0, 0, 100]], 'The median (0) costs 100; the average (33) would cost 133.', 'Trung vị (0) tốn 100; trung bình (33) sẽ tốn 133.']),
  cases: [
    { args: [[100, 300, 200, 1000]] },
    { args: [[0, 0, 100]] },
    { args: [[]], moTa: ['Nobody yet', 'Chưa có ai'] },
    { args: [[42]], an: true },
    { args: [[5, 5, 5, 5]], an: true, moTa: ['Same house', 'Cùng một nhà'] },
    { args: [[1, 2, 3, 4, 5, 6, 7]], an: true },
    { args: [[7, 6, 5, 4, 3, 2, 1]], an: true },
    { args: [[1000000000, 0, 1000000000, 0, 999999999]], an: true, moTa: ['Large positions', 'Vị trí lớn'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 members (recomputing the sum each time times out)', 'Hiệu năng: 200 000 thành viên (tính lại tổng mỗi lần thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(1000000000); var r = meetupCost(a); var h = 0; for (var j = 0; j < r.length; j++) h = (h * 31 + r[j] % 1000000007) % 1000000007; return { len: r.length, last: r[r.length - 1], h: h };',
  }],
  saiMau: [
    { ten: ['Recompute Σ|x − median| each time, O(n²)', 'Tính lại Σ|x − trung vị| mỗi lần, O(n²)'], chiHieuNang: true, ma: 'function meetupCost(homes) {\n  var s = [], out = [];\n  for (var i = 0; i < homes.length; i++) {\n    var x = homes[i], lo = 0, hi = s.length; while (lo < hi) { var m = (lo + hi) >> 1; if (s[m] < x) lo = m + 1; else hi = m; } s.splice(lo, 0, x);\n    var med = s[(s.length - 1) >> 1], c = 0; for (var j = 0; j < s.length; j++) c += Math.abs(s[j] - med); out.push(c);\n  }\n  return out;\n}\n' },
    { ten: ['Meet at the rounded average', 'Gặp ở trung bình làm tròn'], ma: 'function meetupCost(homes) {\n  var out = [], sum = 0;\n  for (var i = 0; i < homes.length; i++) { sum += homes[i]; var a = Math.round(sum / (i + 1)), c = 0; for (var j = 0; j <= i; j++) c += Math.abs(homes[j] - a); out.push(c); }\n  return out;\n}\n' },
  ],
});

/* ── 4. Hai heap, hai việc: máy rảnh (theo trọng số, chỉ số) và máy bận (theo giờ rảnh) ── */
function assignGraders(weights, jobs) {
  // free machines: lightest first, then smallest index
  const free = new Heap((a, b) => (a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1]));
  // busy machines: the one that frees up first (ties do not matter: all of them are released together)
  const busy = new Heap((a, b) => a[2] < b[2]);
  weights.forEach((w, i) => free.push([w, i, 0]));
  const out = [];
  let t = 0;
  for (let j = 0; j < jobs.length; j++) {
    t = Math.max(t, j);                                   // job j arrives at second j, never before an earlier job is placed
    while (busy.size() && busy.peek()[2] <= t) free.push(busy.pop());
    if (!free.size()) {                                   // everyone busy: wait for the first machine to finish
      t = busy.peek()[2];
      while (busy.size() && busy.peek()[2] <= t) free.push(busy.pop());
    }
    const m = free.pop();
    out.push(m[1]);
    busy.push([m[0], m[1], t + jobs[j]]);
  }
  return out;
}
const M4 = bai({
  ten: 'Code Lab grading farm: which machine grades each submission', kho: 'MEDIUM', phut: 30, ham: 'assignGraders',
  kieu: { args: ['int[]', 'int[]'], ra: 'int[]' },
  en: `<p>The Code Lab grading farm has machines <code>0 … m − 1</code>; <code>weights[i]</code> is how loaded machine <code>i</code> already is with other services (lighter is better). Submission <code>j</code> arrives at second <code>j</code> and takes <code>jobs[j]</code> seconds to grade. Submissions are placed <b>in order</b>: at the moment submission j can be placed, it goes to the <b>free</b> machine with the smallest weight, ties → smallest index. If no machine is free, it waits for the earliest moment one finishes (machines finishing at the same second become free together), and later submissions wait behind it.</p>
<p>Write <code>assignGraders(weights, jobs)</code> returning the machine index for each submission. (Same idea as LeetCode "Process Tasks Using Servers".)</p>${GHI.en}`,
  vi: `<p>Trạm chấm Code Lab có các máy <code>0 … m − 1</code>; <code>weights[i]</code> là mức máy <code>i</code> đang gánh dịch vụ khác (nhẹ hơn là tốt hơn). Bài nộp <code>j</code> tới ở giây <code>j</code> và chấm mất <code>jobs[j]</code> giây. Bài nộp được xếp <b>theo thứ tự</b>: lúc bài j xếp được, nó vào máy <b>rảnh</b> có trọng số nhỏ nhất, hoà → chỉ số nhỏ nhất. Không máy nào rảnh thì nó chờ tới thời điểm sớm nhất có máy xong (các máy xong cùng giây cùng rảnh), và các bài sau chờ phía sau nó.</p>
<p>Viết <code>assignGraders(weights, jobs)</code> trả về chỉ số máy cho mỗi bài nộp. (Cùng ý với "Process Tasks Using Servers" trên LeetCode.)</p>${GHI.vi}`,
  dauVao: ['weights — array of non-negative integers (m ≥ 1); jobs — array of positive integers.', 'weights — mảng số nguyên không âm (m ≥ 1); jobs — mảng số nguyên dương.'],
  dauRa: ['number[] — the machine index for each submission.', 'number[] — chỉ số máy cho mỗi bài nộp.'],
  rangBuoc: [['1 ≤ m ≤ 2·10⁵; 0 ≤ n ≤ 2·10⁵; jobs[j] ≤ 2·10⁵.', '1 ≤ m ≤ 2·10⁵; 0 ≤ n ≤ 2·10⁵; jobs[j] ≤ 2·10⁵.'], ['Target: O((n + m) log m). Scanning every machine per submission is O(n · m).', 'Mục tiêu: O((n + m) log m). Quét mọi máy cho mỗi bài nộp là O(n · m).']],
  goiY: [
    ['Two different questions are asked over and over: "which FREE machine is best?" (by weight, index) and "which BUSY machine frees up first?" (by finish time). One heap each.', 'Có hai câu hỏi khác nhau bị hỏi đi hỏi lại: "máy RẢNH nào tốt nhất?" (theo trọng số, chỉ số) và "máy BẬN nào rảnh sớm nhất?" (theo giờ xong). Mỗi câu một heap.'],
    ['Keep a clock <code>t = max(t, j)</code>. Release every busy machine with finish ≤ t; if none is free, jump <code>t</code> to the earliest finish and release again; pop the best free machine and push it to busy with finish <code>t + jobs[j]</code>.', 'Giữ đồng hồ <code>t = max(t, j)</code>. Thả mọi máy bận có giờ xong ≤ t; nếu không máy nào rảnh, nhảy <code>t</code> tới giờ xong sớm nhất rồi thả lại; lấy máy rảnh tốt nhất và đẩy sang bận với giờ xong <code>t + jobs[j]</code>.'],
  ],
  loi: [
    ['Scanning all machines for every submission: O(n · m) = 4·10¹⁰ ⇒ times out.', 'Quét mọi máy cho mỗi bài nộp: O(n · m) = 4·10¹⁰ ⇒ hết giờ.'],
    ['Using <code>j</code> as the start time after a wait: if submission 3 had to wait until second 10, submission 4 also cannot start before 10 — keep <code>t</code> monotone.', 'Dùng <code>j</code> làm giờ bắt đầu sau khi phải chờ: nếu bài 3 phải chờ tới giây 10, bài 4 cũng không thể bắt đầu trước 10 — giữ <code>t</code> không giảm.'],
    ['When everyone is busy, picking the machine that finishes first instead of the best among those finishing at that same second.', 'Khi mọi máy đều bận, chọn máy xong sớm nhất thay vì máy tốt nhất trong các máy cùng xong ở giây đó.'],
    ['Comparing only the weight: ties must go to the smaller index.', 'Chỉ so trọng số: hoà thì phải theo chỉ số nhỏ hơn.'],
  ],
  gt: ['Each heap answers one question in O(log m): the free heap orders by (weight, index), the busy heap by finish time. A machine moves free → busy when it takes a job and busy → free when its finish time ≤ the clock, so every machine moves O(1) times per job: O((n + m) log m) time, O(m) memory. The clock is max(previous placement time, arrival time) because placements happen in order; jumping it to the earliest finish when all machines are busy avoids simulating idle seconds.', 'Mỗi heap trả lời một câu hỏi trong O(log m): heap rảnh xếp theo (trọng số, chỉ số), heap bận theo giờ xong. Một máy chuyển rảnh → bận khi nhận việc và bận → rảnh khi giờ xong ≤ đồng hồ, nên mỗi máy chuyển O(1) lần mỗi việc: O((n + m) log m) thời gian, O(m) bộ nhớ. Đồng hồ là max(lúc xếp bài trước, lúc tới) vì việc xếp đi theo thứ tự; nhảy nó tới giờ xong sớm nhất khi mọi máy bận giúp khỏi mô phỏng từng giây rảnh.'],
  kn: ['two heaps', 'event simulation'],
  tns: [tn('event simulation', 'mô phỏng theo sự kiện'), tn('tie-break', 'luật phân xử khi hoà'), tn('free / busy pool', 'nhóm máy rảnh / bận')],
  dau: `${KHUNG}
/**
 * weights: number[] (machine loads), jobs: number[] (grading time of submission j, arriving at second j)
 * returns the machine index for each submission
 */
function assignGraders(weights, jobs) {
  // Write your solution here
  return jobs.map((_, j) => j % weights.length);
}
`,
  giai: '// Reference solution — a heap of free machines (weight, index) and a heap of busy machines (finish time).\n' + nguon(Heap, assignGraders),
  viDu: vd('assignGraders', assignGraders,
    [[[3, 3, 2], [1, 2, 3, 2, 1, 2]], 'Job 0 → machine 2 (lightest); job 1 at t=1 → 2 again (it finished at 1); job 2 → 0; job 3 at t=3 → 2; …', 'Bài 0 → máy 2 (nhẹ nhất); bài 1 ở t=1 → lại máy 2 (nó xong ở 1); bài 2 → 0; bài 3 ở t=3 → 2; …'],
    [[[5], [3, 1, 1]], 'One machine: job 1 waits until 3, job 2 until 4.', 'Một máy: bài 1 chờ tới 3, bài 2 tới 4.']),
  cases: [
    { args: [[3, 3, 2], [1, 2, 3, 2, 1, 2]] },
    { args: [[5], [3, 1, 1]] },
    { args: [[1, 2], []], moTa: ['No submissions', 'Không có bài nộp'] },
    { args: [[5, 1, 4, 3, 2], [2, 1, 2, 4, 5, 2, 1]], an: true },
    { args: [[2, 2, 2], [10, 10, 10, 1, 1]], an: true, moTa: ['All busy; several finish together ⇒ smallest index', 'Mọi máy bận; nhiều máy xong cùng lúc ⇒ chỉ số nhỏ nhất'] },
    { args: [[1, 0], [5, 5, 1, 1, 1]], an: true },
    { args: [[0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1]], an: true },
    { args: [[7, 1], [100, 1, 1, 1]], an: true, moTa: ['The light machine is stuck on a long job', 'Máy nhẹ kẹt ở việc dài'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 machines, 200 000 submissions (scanning machines per job times out)', 'Hiệu năng: 200 000 máy, 200 000 bài nộp (quét các máy cho mỗi bài thì hết giờ)'],
    than: 'var m = 200000, w = new Array(m); for (var i = 0; i < m; i++) w[i] = R(100000); var n = 200000, jb = new Array(n); for (var j = 0; j < n; j++) jb[j] = 1 + R(400000); var r = assignGraders(w, jb); var h = 0; for (var k = 0; k < r.length; k++) h = (h * 31 + r[k]) % 1000000007; return { len: r.length, first: r.slice(0, 4), h: h };',
  }],
  saiMau: [
    { ten: ['Scan every machine per submission, O(n·m)', 'Quét mọi máy cho mỗi bài, O(n·m)'], chiHieuNang: true, ma: 'function assignGraders(weights, jobs) {\n  var m = weights.length, fin = new Array(m).fill(0), out = [], t = 0;\n  for (var j = 0; j < jobs.length; j++) {\n    t = Math.max(t, j);\n    var minF = Infinity; for (var i = 0; i < m; i++) if (fin[i] < minF) minF = fin[i];\n    if (minF > t) t = minF;\n    var b = -1; for (var k = 0; k < m; k++) if (fin[k] <= t && (b < 0 || weights[k] < weights[b])) b = k;\n    out.push(b); fin[b] = t + jobs[j];\n  }\n  return out;\n}\n' },
    { ten: ['Starts each job at its arrival second even after a wait', 'Bắt đầu mỗi bài ở giây tới kể cả sau khi đã chờ'], ma: 'function assignGraders(weights, jobs) {\n  var m = weights.length, fin = new Array(m).fill(0), out = [];\n  for (var j = 0; j < jobs.length; j++) {\n    var t = j, minF = Infinity; for (var i = 0; i < m; i++) if (fin[i] < minF) minF = fin[i];\n    if (minF > t) t = minF;\n    var b = -1; for (var k = 0; k < m; k++) if (fin[k] <= t && (b < 0 || weights[k] < weights[b])) b = k;\n    out.push(b); fin[b] = j + jobs[j];\n  }\n  return out;\n}\n' },
  ],
});

/* ── 5. Trung vị cửa sổ trượt với XOÁ LƯỜI + tổng hai nửa ── */
function windowMeetupCost(a, k) {
  const low = new Heap((x, y) => x > y), high = new Heap((x, y) => x < y);
  const delayed = new Map();              // value -> how many copies are logically deleted but still inside a heap
  let lowSize = 0, highSize = 0, lowSum = 0, highSum = 0; // VALID elements only
  const clean = (h) => {                  // pop deleted values while they sit on top
    while (h.size() && (delayed.get(h.peek()) || 0) > 0) { const v = h.pop(); delayed.set(v, delayed.get(v) - 1); }
  };
  const balance = () => {                 // keep lowSize = highSize or highSize + 1 (low's top = lower median)
    while (lowSize > highSize + 1) { const v = low.pop(); lowSize--; lowSum -= v; high.push(v); highSize++; highSum += v; clean(low); }
    while (lowSize < highSize) { const v = high.pop(); highSize--; highSum -= v; low.push(v); lowSize++; lowSum += v; clean(high); }
  };
  const out = [];
  for (let i = 0; i < a.length; i++) {
    const x = a[i];                       // add the new day
    if (lowSize === 0 || x <= low.peek()) { low.push(x); lowSize++; lowSum += x; } else { high.push(x); highSize++; highSum += x; }
    if (i >= k) {                         // remove the day that left the window — lazily
      const y = a[i - k];
      delayed.set(y, (delayed.get(y) || 0) + 1);
      if (y <= low.peek()) { lowSize--; lowSum -= y; if (y === low.peek()) clean(low); }
      else { highSize--; highSum -= y; if (y === high.peek()) clean(high); }
    }
    balance();
    if (i >= k - 1) {
      const m = low.peek();
      out.push(m * lowSize - lowSum + highSum - m * highSize);
    }
  }
  return out;
}
const M5 = bai({
  ten: 'Warehouse stock: cheapest way to equalise every k-day window', kho: 'HARD', phut: 45, ham: 'windowMeetupCost',
  kieu: { args: ['int[]', 'int'], ra: 'long[]' },
  en: `<p>A campus bookshop records the stock level of its best-seller every evening in <code>a</code>. For planning, the manager looks at every window of <code>k</code> consecutive days and asks: if we had restocked or returned books so that all <code>k</code> days had the <b>same</b> level, what is the minimum total number of books moved, Σ|a[d] − level| over the window?</p>
<p>Write <code>windowMeetupCost(a, k)</code> returning that minimum for each window, from the window starting at day 0 to the one ending at the last day (<code>n − k + 1</code> values). (The two-heap sliding-window median of the lesson, plus the cost.)</p>${GHI.en}`,
  vi: `<p>Nhà sách trong trường ghi mức tồn kho của cuốn bán chạy mỗi tối vào <code>a</code>. Để lập kế hoạch, quản lý xét mọi cửa sổ <code>k</code> ngày liên tiếp và hỏi: nếu nhập thêm hoặc trả bớt sách để cả <code>k</code> ngày có <b>cùng</b> một mức, tổng số sách phải dịch chuyển nhỏ nhất là bao nhiêu, Σ|a[d] − mức| trên cửa sổ?</p>
<p>Viết <code>windowMeetupCost(a, k)</code> trả về giá trị nhỏ nhất đó cho từng cửa sổ, từ cửa sổ bắt đầu ở ngày 0 tới cửa sổ kết thúc ở ngày cuối (<code>n − k + 1</code> giá trị). (Trung vị cửa sổ trượt bằng hai heap của bài, cộng thêm chi phí.)</p>${GHI.vi}`,
  dauVao: ['a — array of non-negative integers; k — integer, 1 ≤ k ≤ max(1, n).', 'a — mảng số nguyên không âm; k — số nguyên, 1 ≤ k ≤ max(1, n).'],
  dauRa: ['number[] — n − k + 1 minimum costs ([] when n &lt; k).', 'number[] — n − k + 1 chi phí nhỏ nhất ([] khi n &lt; k).'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 0 ≤ a[i] ≤ 10⁹ (costs up to ~10¹⁴; long in Java).', '0 ≤ n ≤ 2·10⁵; 0 ≤ a[i] ≤ 10⁹ (chi phí tới ~10¹⁴; Java dùng long).'], ['Target: O(n log n). Sorting each window, or summing |x − m| over each window, is O(n · k).', 'Mục tiêu: O(n log n). Sắp từng cửa sổ, hoặc cộng |x − m| trên từng cửa sổ, là O(n · k).']],
  goiY: [
    ['The best common level is the window\'s median, and Σ|x − m| = m·|low| − Σlow + Σhigh − m·|high| with two heaps and two sums (like the study-group problem).', 'Mức chung tốt nhất là trung vị của cửa sổ, và Σ|x − m| = m·|low| − Σlow + Σhigh − m·|high| với hai heap và hai tổng (như bài nhóm học).'],
    ['The new part is REMOVING the day that leaves the window. A heap cannot delete from the middle — mark it in a <code>delayed</code> map and throw it away only when it reaches a top (lazy deletion).', 'Phần mới là XOÁ ngày rời cửa sổ. Heap không xoá được ở giữa — đánh dấu nó trong map <code>delayed</code> và chỉ vứt đi khi nó lên tới đỉnh (xoá lười).'],
    ['Because the heaps now contain dead values, track the sizes and sums of VALID elements yourself, and clean a heap\'s top every time it may have become a dead value (after a removal and after moving its top).', 'Vì trong heap giờ có giá trị chết, hãy tự theo dõi kích thước và tổng của phần tử HỢP LỆ, và dọn đỉnh của một heap mỗi khi nó có thể vừa thành giá trị chết (sau khi xoá và sau khi chuyển đỉnh của nó).'],
  ],
  loi: [
    ['Sorting every window (or keeping a sorted array with <code>splice</code> and summing): O(n · k) ⇒ the 2·10⁵-day check times out.', 'Sắp từng cửa sổ (hoặc giữ mảng đã sắp bằng <code>splice</code> rồi cộng): O(n · k) ⇒ kiểm 2·10⁵ ngày hết giờ.'],
    ['Using <code>heap.size()</code> after lazy deletion: dead values are still inside, so the balance and the cost formula are off.', 'Dùng <code>heap.size()</code> sau khi xoá lười: giá trị chết vẫn nằm trong đó, nên việc cân bằng và công thức chi phí bị lệch.'],
    ['Deciding which side the leaving value is on by searching the heaps: compare it with the low top instead — values ≤ low top are in the lower half.', 'Tìm trong heap để biết giá trị rời đi ở bên nào: hãy so với đỉnh heap dưới — giá trị ≤ đỉnh dưới nằm ở nửa dưới.'],
    ['Using the window average as the level: it minimises squared, not absolute, deviation.', 'Dùng trung bình cửa sổ làm mức: nó làm nhỏ nhất độ lệch bình phương, không phải tuyệt đối.'],
  ],
  gt: ['Invariants after each step: every valid value in <code>low</code> ≤ every valid value in <code>high</code>; the valid counts satisfy lowSize ∈ {highSize, highSize + 1}; both tops are valid. Then <code>low</code>\'s top is the lower median and the cost is m·lowSize − lowSum + highSum − m·highSize. A leaving value y ≤ low top belongs to the lower half (if it equals the top it is cleaned immediately; if smaller, it stays buried until it surfaces), otherwise to the upper half. Each value is pushed, moved and popped O(1) times amortised ⇒ O(n log n) time, O(n) memory. Without lazy deletion you would need a balanced BST or an indexed heap.', 'Bất biến sau mỗi bước: mọi giá trị hợp lệ trong <code>low</code> ≤ mọi giá trị hợp lệ trong <code>high</code>; số lượng hợp lệ thoả lowSize ∈ {highSize, highSize + 1}; cả hai đỉnh đều hợp lệ. Khi đó đỉnh <code>low</code> là trung vị dưới và chi phí là m·lowSize − lowSum + highSum − m·highSize. Giá trị rời đi y ≤ đỉnh dưới thuộc nửa dưới (nếu bằng đỉnh thì được dọn ngay; nếu nhỏ hơn thì nằm vùi tới khi nổi lên), ngược lại thuộc nửa trên. Mỗi giá trị được push, chuyển và pop O(1) lần theo khấu hao ⇒ O(n log n) thời gian, O(n) bộ nhớ. Không có xoá lười thì phải dùng cây tìm kiếm cân bằng hoặc heap có chỉ mục.'],
  kn: ['two heaps', 'lazy deletion', 'sliding window', 'median'],
  tns: [tn('lazy deletion', 'xoá lười', 'đánh dấu xoá, chỉ loại bỏ khi phần tử lên đỉnh.'), tn('sliding window median', 'trung vị cửa sổ trượt'), tn('amortised', 'khấu hao (tính trung bình trên cả chuỗi thao tác)')],
  dau: `${KHUNG}
/**
 * a: number[] — daily stock levels, k: window length
 * returns, for each window of k days, the minimum total |a[d] - level| to make them equal
 */
function windowMeetupCost(a, k) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — two heaps with lazy deletion, plus the valid size and sum of each half.\n' + nguon(Heap, windowMeetupCost),
  viDu: vd('windowMeetupCost', windowMeetupCost,
    [[[40, 10, 30, 70, 20, 20], 3], '[40,10,30] median 30 ⇒ 10+20+0 = 30; [10,30,70] ⇒ 60; [30,70,20] ⇒ 50; [70,20,20] ⇒ 50.', '[40,10,30] trung vị 30 ⇒ 10+20+0 = 30; [10,30,70] ⇒ 60; [30,70,20] ⇒ 50; [70,20,20] ⇒ 50.'],
    [[[5, 9, 1], 1], 'k = 1: every window is already equal ⇒ all zeros.', 'k = 1: mỗi cửa sổ đã bằng nhau sẵn ⇒ toàn 0.']),
  cases: [
    { args: [[40, 10, 30, 70, 20, 20], 3] },
    { args: [[5, 9, 1], 1] },
    { args: [[1, 2], 3], moTa: ['Fewer days than k', 'Ít ngày hơn k'] },
    { args: [[], 1], an: true },
    { args: [[8, 8, 8, 8, 8], 4], an: true },
    { args: [[1, 100, 1, 100, 1, 100, 1], 2], an: true, moTa: ['Even window: any level between the middles', 'Cửa sổ chẵn: mức nào giữa hai giá trị giữa cũng được'] },
    { args: [[5, 5, 1, 5, 5, 1, 1, 5], 3], an: true, moTa: ['Duplicates leaving and entering', 'Giá trị trùng ra vào cửa sổ'] },
    { args: [[1000000000, 0, 1000000000, 0, 1000000000], 5], an: true, moTa: ['k = n', 'k = n'] },
    { args: [[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9], 4], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days, k = 60 000 (per-window sorting or summing times out)', 'Hiệu năng: 200 000 ngày, k = 60 000 (sắp hay cộng theo từng cửa sổ thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(1000) * 1000 + R(1000); var r = windowMeetupCost(a, 60000); var h = 0; for (var j = 0; j < r.length; j++) h = (h * 31 + r[j] % 1000000007) % 1000000007; return { len: r.length, first: r[0], last: r[r.length - 1], h: h };',
  }],
  saiMau: [
    { ten: ['Sorted window with splice + sum per window, O(n·k)', 'Cửa sổ đã sắp bằng splice + cộng từng cửa sổ, O(n·k)'], chiHieuNang: true, ma: 'function windowMeetupCost(a, k) {\n  var w = [], out = [];\n  function pos(x) { var lo = 0, hi = w.length; while (lo < hi) { var m = (lo + hi) >> 1; if (w[m] < x) lo = m + 1; else hi = m; } return lo; }\n  for (var i = 0; i < a.length; i++) {\n    w.splice(pos(a[i]), 0, a[i]);\n    if (i >= k) w.splice(pos(a[i - k]), 1);\n    if (i >= k - 1) { var med = w[(k - 1) >> 1], c = 0; for (var j = 0; j < w.length; j++) c += Math.abs(w[j] - med); out.push(c); }\n  }\n  return out;\n}\n' },
    { ten: ['Window average as the level', 'Lấy trung bình cửa sổ làm mức'], ma: 'function windowMeetupCost(a, k) {\n  var out = [];\n  for (var i = 0; i + k <= a.length; i++) { var s = 0; for (var j = i; j < i + k; j++) s += a[j]; var avg = Math.round(s / k), c = 0; for (var t = i; t < i + k; t++) c += Math.abs(a[t] - avg); out.push(c); }\n  return out;\n}\n' },
  ],
});

export default mod('dsa-6-2-trung-vi', '6.2 Two heaps: percentiles, medians with sums, free/busy pools, lazy deletion', [M1, M2, M3, M4, M5]);
