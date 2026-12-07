/** Coding Interview Prep · 6.1 — Heap / hàng đợi ưu tiên tự viết: k nhỏ nhất, gộp tệp chi phí nhỏ nhất (tham lam + heap), mô phỏng quầy hỗ trợ theo ưu tiên. Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/** Heap nhị phân 25 dòng (như bài 6.1) — `before(a, b)` = a phải ra TRƯỚC b. Ghép vào đầu mỗi lời giải. */
const HEAP = `// A binary heap: before(a, b) === true means a must come out before b.
class Heap {
  constructor(before) { this.a = []; this.before = before; }
  size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) {                       // sift up: swap with the parent while we beat it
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
      for (;;) {                          // sift down: swap with the better child while it beats us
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
`;
const GHI_HEAP = {
  en: '<p><b>Note:</b> JavaScript has no built-in priority queue. Write a small binary heap yourself (the 25-line one from lesson 6.1 is enough) — or any other approach that meets the complexity target.</p>',
  vi: '<p><b>Lưu ý:</b> JavaScript không có sẵn hàng đợi ưu tiên. Hãy tự viết một heap nhị phân nhỏ (bản 25 dòng của bài 6.1 là đủ) — hoặc cách khác bất kỳ đạt mục tiêu độ phức tạp.</p>',
};
const KHUNG_HEAP = `// JavaScript has no PriorityQueue: write a small heap here (push / pop / peek / size),
// e.g. class Heap { constructor(before) { ... } push(x) { ... } pop() { ... } }
`;

/* ── 1. k phần tử nhỏ nhất: heap LỚN cỡ k ── */
function fastestLaps(times, k) {
  // keep the k fastest seen so far in a MAX-heap: its top is the slowest of them, the one to evict
  const h = new Heap((a, b) => a > b);
  for (const t of times) {
    if (h.size() < k) h.push(t);
    else if (k > 0 && t < h.peek()) { h.pop(); h.push(t); }
  }
  const out = [];
  while (h.size()) out.push(h.pop()); // slowest first …
  return out.reverse();               // … so reverse for ascending order
}
const D1 = bai({
  ten: 'Go-kart club: the k fastest lap times', kho: 'EASY', phut: 15, ham: 'fastestLaps', kieu: '(int[] times, int k) -> int[]',
  en: `<p>The FPTU go-kart club logs every lap time (in milliseconds) of a race day in <code>times</code>. The leaderboard screen shows the <code>k</code> fastest laps, fastest first.</p>
<p>Write <code>fastestLaps(times, k)</code> returning the <code>k</code> smallest values in ascending order (duplicates are separate laps and are kept). If there are fewer than <code>k</code> laps, return them all, sorted. <b>Do not modify</b> <code>times</code> — the timing system still uses it.</p>${GHI_HEAP.en}`,
  vi: `<p>Câu lạc bộ go-kart FPTU ghi mọi thời gian vòng chạy (mili giây) của một ngày đua vào <code>times</code>. Màn hình bảng xếp hạng hiện <code>k</code> vòng nhanh nhất, nhanh nhất trước.</p>
<p>Viết <code>fastestLaps(times, k)</code> trả về <code>k</code> giá trị nhỏ nhất theo thứ tự tăng dần (giá trị trùng là các vòng khác nhau, giữ cả). Nếu ít hơn <code>k</code> vòng, trả hết, đã sắp. <b>Không sửa</b> <code>times</code> — hệ thống bấm giờ vẫn dùng nó.</p>${GHI_HEAP.vi}`,
  dauVao: ['times — array of positive integers; k — integer ≥ 0.', 'times — mảng số nguyên dương; k — số nguyên ≥ 0.'],
  dauRa: ['number[] — at most k values, ascending.', 'number[] — tối đa k giá trị, tăng dần.'],
  rangBuoc: [['0 ≤ times.length ≤ 2·10⁵; 0 ≤ k ≤ 2·10⁵; times[i] ≤ 10⁷.', '0 ≤ times.length ≤ 2·10⁵; 0 ≤ k ≤ 2·10⁵; times[i] ≤ 10⁷.'], ['Target: O(n log k) (a copy + numeric sort, O(n log n), is also accepted).', 'Mục tiêu: O(n log k) (sao chép + sắp theo số, O(n log n), cũng được chấp nhận).']],
  goiY: [
    ['Keep only the best k candidates. Which one is the first to be pushed out when a faster lap arrives? The SLOWEST of them — so you want fast access to the maximum.', 'Chỉ giữ k ứng viên tốt nhất. Khi có vòng nhanh hơn tới, ai bị đẩy ra trước? Vòng CHẬM NHẤT trong số đó — nên cần lấy nhanh phần tử lớn nhất.'],
    ['A max-heap of size k: push while size &lt; k; afterwards, if the new time beats the top, pop the top and push the new one. At the end pop everything and reverse.', 'Heap lớn (max-heap) cỡ k: đẩy vào khi size &lt; k; sau đó, nếu thời gian mới tốt hơn đỉnh thì bỏ đỉnh và đẩy cái mới vào. Cuối cùng lấy hết ra rồi đảo ngược.'],
  ],
  loi: [
    ['<code>times.sort()</code> with no comparator sorts as STRINGS (<code>10000</code> before <code>9000</code>) and sorts the input in place.', '<code>times.sort()</code> không comparator sắp như CHUỖI (<code>10000</code> trước <code>9000</code>) và sắp luôn mảng đầu vào.'],
    ['Finding and removing the minimum k times with a linear scan + <code>splice</code>: O(n·k) ⇒ times out with k = 10⁵.', 'Tìm và xoá phần tử nhỏ nhất k lần bằng quét tuyến tính + <code>splice</code>: O(n·k) ⇒ hết giờ khi k = 10⁵.'],
    ['Using a MIN-heap of size k: its top is the fastest lap, the one you must keep.', 'Dùng heap NHỎ cỡ k: đỉnh là vòng nhanh nhất — đúng cái phải giữ lại.'],
  ],
  gt: ['The max-heap always holds the k fastest laps seen so far, with the slowest of them on top, so deciding whether a new lap enters costs one comparison and at most one pop + push, O(log k). Total O(n log k) time and O(k) memory; the final drain is O(k log k). A copy followed by <code>sort((a, b) =&gt; a - b)</code> is O(n log n) and also fine here — what fails is the O(n·k) repeated minimum.', 'Heap lớn luôn giữ k vòng nhanh nhất đã gặp, vòng chậm nhất trong đó nằm ở đỉnh, nên quyết định một vòng mới có vào hay không tốn một phép so và tối đa một pop + push, O(log k). Tổng O(n log k) thời gian, O(k) bộ nhớ; lấy hết ở cuối O(k log k). Sao chép rồi <code>sort((a, b) =&gt; a - b)</code> là O(n log n) cũng ổn ở đây — thứ trượt là O(n·k) tìm nhỏ nhất lặp lại.'],
  kn: ['heap', 'top-k'],
  tns: [tn('max-heap', 'heap lớn (đỉnh là phần tử lớn nhất)'), tn('top-k', 'k phần tử tốt nhất'), tn('evict', 'đẩy ra (loại khỏi tập giữ lại)')],
  dau: `${KHUNG_HEAP}
/**
 * times: number[] (lap times, ms), k: number
 * returns the k smallest times, ascending (times must not be modified)
 */
function fastestLaps(times, k) {
  // Write your solution here
  return times.slice(0, k);
}
`,
  giai: '// Reference solution — max-heap of size k (its top is the slowest lap kept).\n' + HEAP + '\n' + nguon(fastestLaps),
  cases: [
    { args: [[61200, 59800, 60500, 58900, 62000], 3], moTa: ['Three fastest of five', 'Ba vòng nhanh nhất trong năm'] },
    { args: [[9000, 10000, 9500, 8000], 2], moTa: ['Numbers, not strings: 8000, 9000', 'So theo số, không theo chuỗi: 8000, 9000'] },
    { args: [[70000, 65000], 5], moTa: ['Fewer laps than k', 'Ít vòng hơn k'] },
    { args: [[], 3], an: true },
    { args: [[5, 1, 4], 0], an: true, moTa: ['k = 0', 'k = 0'] },
    { args: [[7, 7, 3, 7, 3], 4], an: true, moTa: ['Duplicates are separate laps', 'Giá trị trùng là các vòng riêng'] },
    { goi: '(function () { var a = [900, 100, 500, 300]; fastestLaps(a, 2); return a; })()', an: true, moTa: ['The input array must be unchanged', 'Mảng đầu vào phải giữ nguyên'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 laps, k = 100 000 (repeated minimum search times out)', 'Hiệu năng: 200 000 vòng, k = 100 000 (tìm nhỏ nhất lặp lại thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 50000 + R(30000); var r = fastestLaps(a, 100000); var s = 0; for (var j = 0; j < r.length; j++) s += r[j]; return { len: r.length, first: r.slice(0, 3), last: r.slice(-3), sum: s };',
  }],
  saiMau: [
    { ten: ['O(n·k): find and splice the minimum k times', 'O(n·k): tìm rồi splice phần tử nhỏ nhất k lần'], chiHieuNang: true, ma: 'function fastestLaps(times, k) {\n  var a = times.slice(), out = [];\n  while (out.length < k && a.length) { var m = 0; for (var i = 1; i < a.length; i++) if (a[i] < a[m]) m = i; out.push(a[m]); a.splice(m, 1); }\n  return out;\n}\n' },
    { ten: ['times.sort() — string order, mutates the input', 'times.sort() — thứ tự chuỗi, sửa đầu vào'], ma: 'function fastestLaps(times, k) {\n  return times.sort().slice(0, k);\n}\n' },
  ],
});

/* ── 2. Tham lam + heap nhỏ: gộp tệp log với chi phí nhỏ nhất ── */
function mergeLogsCost(sizes) {
  const h = new Heap((a, b) => a < b); // min-heap: always merge the two smallest files
  for (const s of sizes) h.push(s);
  let cost = 0;
  while (h.size() > 1) {
    const merged = h.pop() + h.pop();
    cost += merged;   // reading both and writing the result costs their total size
    h.push(merged);   // the merged file goes BACK in: it may be small enough to be merged early again
  }
  return cost;
}
const D2 = bai({
  ten: 'Log rotation: merge all log files at minimum cost', kho: 'MEDIUM', phut: 20, ham: 'mergeLogsCost', kieu: '(int[] sizes) -> long',
  en: `<p>Every night the server keeps one log file per service, with sizes <code>sizes</code> (MB). The archiver can only merge <b>two files at a time</b>, and merging files of sizes <code>a</code> and <code>b</code> costs <code>a + b</code> (it reads both and writes the result, which is a file of size <code>a + b</code>). Files can be merged in any order until one file is left.</p>
<p>Write <code>mergeLogsCost(sizes)</code> returning the minimum total cost. Zero or one file costs <code>0</code>.</p>${GHI_HEAP.en}`,
  vi: `<p>Mỗi đêm máy chủ giữ một tệp log cho mỗi dịch vụ, kích thước <code>sizes</code> (MB). Bộ lưu trữ chỉ gộp được <b>hai tệp một lúc</b>, và gộp hai tệp cỡ <code>a</code> và <code>b</code> tốn <code>a + b</code> (đọc cả hai và ghi kết quả là một tệp cỡ <code>a + b</code>). Có thể gộp theo thứ tự bất kỳ cho tới khi còn một tệp.</p>
<p>Viết <code>mergeLogsCost(sizes)</code> trả về tổng chi phí nhỏ nhất. Không tệp hoặc một tệp thì tốn <code>0</code>.</p>${GHI_HEAP.vi}`,
  dauVao: ['sizes — array of positive integers.', 'sizes — mảng số nguyên dương.'],
  dauRa: ['number — minimum total cost.', 'number — tổng chi phí nhỏ nhất.'],
  rangBuoc: [['0 ≤ sizes.length ≤ 10⁵; 1 ≤ sizes[i] ≤ 10⁴.', '0 ≤ sizes.length ≤ 10⁵; 1 ≤ sizes[i] ≤ 10⁴.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['A file\'s size is paid once for every merge it takes part in, so the largest files should be merged as few times as possible — i.e. as late as possible.', 'Kích thước một tệp bị trả lại mỗi lần nó tham gia một lần gộp, nên tệp to nên bị gộp càng ít lần càng tốt — tức là càng muộn càng tốt.'],
    ['Greedy: always merge the two smallest files currently available, and put the result back. "Repeatedly take the smallest two, insert one" = a min-heap.', 'Tham lam: luôn gộp hai tệp nhỏ nhất đang có, rồi bỏ kết quả trở lại. "Lặp lại: lấy hai cái nhỏ nhất, chèn một cái" = heap nhỏ (min-heap).'],
  ],
  loi: [
    ['Sorting once and merging left to right (running total): the merged file is not always among the two smallest — <code>[1, 1, 1, 1]</code> costs 9 that way, the optimum is 8.', 'Sắp một lần rồi gộp trái sang phải (cộng dồn): tệp vừa gộp không phải lúc nào cũng nằm trong hai tệp nhỏ nhất — <code>[1, 1, 1, 1]</code> theo cách đó tốn 9, tối ưu là 8.'],
    ['Re-sorting the whole array after every merge: correct, but O(n² log n) ⇒ the 10⁵-file check times out.', 'Sắp lại cả mảng sau mỗi lần gộp: đúng, nhưng O(n² log n) ⇒ kiểm 10⁵ tệp hết giờ.'],
  ],
  gt: ['This is Huffman\'s algorithm: the total cost equals Σ size × (number of merges the file is part of), and an exchange argument shows the two smallest files can always be merged first in some optimal plan. The heap makes each "take two smallest, insert one" O(log n): n − 1 rounds ⇒ O(n log n) time, O(n) memory. The answer can reach about 10⁴ × 10⁵ × 17 ≈ 1.7·10¹⁰ — fine for a JS number, <code>long</code> in Java.', 'Đây là thuật toán Huffman: tổng chi phí bằng Σ kích thước × (số lần gộp mà tệp tham gia), và lập luận hoán đổi cho thấy luôn có một phương án tối ưu gộp hai tệp nhỏ nhất trước. Heap làm mỗi lượt "lấy hai cái nhỏ nhất, chèn một" là O(log n): n − 1 lượt ⇒ O(n log n) thời gian, O(n) bộ nhớ. Đáp án có thể tới khoảng 10⁴ × 10⁵ × 17 ≈ 1,7·10¹⁰ — số JS chứa được, Java dùng <code>long</code>.'],
  kn: ['heap', 'greedy', 'Huffman'],
  tns: [tn('min-heap', 'heap nhỏ (đỉnh là phần tử nhỏ nhất)'), tn('greedy choice', 'lựa chọn tham lam'), tn('Huffman coding', 'mã Huffman', 'cùng thuật toán: gộp hai tần suất nhỏ nhất.')],
  dau: `${KHUNG_HEAP}
/**
 * sizes: number[] — file sizes (MB); merging a and b costs a + b and yields a file of size a + b
 * returns the minimum total cost to end with one file
 */
function mergeLogsCost(sizes) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — Huffman greedy with a min-heap: always merge the two smallest.\n' + HEAP + '\n' + nguon(mergeLogsCost),
  cases: [
    { args: [[4, 3, 2, 6]], moTa: ['2+3=5, 4+5=9, 6+9=15 ⇒ 29', '2+3=5, 4+5=9, 6+9=15 ⇒ 29'] },
    { args: [[1, 1, 1, 1]], moTa: ['(1+1) + (1+1) + (2+2) = 8, not 9', '(1+1) + (1+1) + (2+2) = 8, không phải 9'] },
    { args: [[42]] },
    { args: [[]], an: true },
    { args: [[5, 5]], an: true },
    { args: [[10, 1, 1, 1, 1, 1]], an: true },
    { args: [[20, 4, 8, 2, 1, 7, 3, 9]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 files (re-sorting after every merge times out)', 'Hiệu năng: 100 000 tệp (sắp lại sau mỗi lần gộp thì hết giờ)'],
    than: 'var n = 100000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 1 + R(10000); return mergeLogsCost(a);',
  }],
  saiMau: [
    { ten: ['O(n² log n): re-sort the array after every merge', 'O(n² log n): sắp lại mảng sau mỗi lần gộp'], chiHieuNang: true, ma: 'function mergeLogsCost(sizes) {\n  var a = sizes.slice(), c = 0;\n  while (a.length > 1) { a.sort(function (x, y) { return x - y; }); var m = a.shift() + a.shift(); c += m; a.push(m); }\n  return c;\n}\n' },
    { ten: ['Sort once, merge left to right', 'Sắp một lần, gộp trái sang phải'], ma: 'function mergeLogsCost(sizes) {\n  var a = sizes.slice().sort(function (x, y) { return x - y; }), c = 0, run = a[0] || 0;\n  for (var i = 1; i < a.length; i++) { run += a[i]; c += run; }\n  return c;\n}\n' },
  ],
});

/* ── 3. Mô phỏng theo thời gian + heap theo nhiều tiêu chí ── */
function helpDeskOrder(tickets) {
  const byArrival = tickets.slice().sort((a, b) => a.arrive - b.arrive || a.id - b.id); // copy: do not touch the input
  // most urgent first; ties: earlier arrival, then smaller id
  const h = new Heap((a, b) => a.priority !== b.priority ? a.priority > b.priority
    : a.arrive !== b.arrive ? a.arrive < b.arrive : a.id < b.id);
  const out = [];
  let t = 0, i = 0;
  while (out.length < tickets.length) {
    if (h.size() === 0 && t < byArrival[i].arrive) t = byArrival[i].arrive; // idle: jump to the next arrival
    while (i < byArrival.length && byArrival[i].arrive <= t) h.push(byArrival[i++]); // everyone who is waiting now
    const job = h.pop();
    out.push(job.id);
    t += job.minutes; // nobody is interrupted: the agent finishes the ticket first
  }
  return out;
}
const D3 = bai({
  ten: 'IT help desk: the order tickets get served', kho: 'HARD', phut: 30, ham: 'helpDeskOrder',
  en: `<p>The campus IT help desk has <b>one</b> agent. Each ticket is <code>{ id, arrive, minutes, priority }</code>: it shows up at minute <code>arrive</code>, takes <code>minutes</code> to handle, and a larger <code>priority</code> is more urgent. Whenever the agent is free, they take the waiting ticket with the <b>highest priority</b>; ties go to the earlier <code>arrive</code>, then to the smaller <code>id</code>. A ticket that is being handled is never interrupted. If nobody is waiting, the agent waits for the next arrival. A ticket arriving exactly when the agent becomes free is already waiting.</p>
<p>Write <code>helpDeskOrder(tickets)</code> returning the ids in the order they are served. The input may be in any order and must not be modified.</p>${GHI_HEAP.en}`,
  vi: `<p>Quầy hỗ trợ IT của trường có <b>một</b> nhân viên. Mỗi phiếu là <code>{ id, arrive, minutes, priority }</code>: tới ở phút <code>arrive</code>, xử lý mất <code>minutes</code> phút, <code>priority</code> lớn hơn là gấp hơn. Mỗi khi rảnh, nhân viên lấy phiếu đang chờ có <b>độ ưu tiên cao nhất</b>; hoà thì phiếu tới sớm hơn trước, rồi tới <code>id</code> nhỏ hơn. Phiếu đang xử lý không bao giờ bị ngắt. Không ai chờ thì nhân viên đợi phiếu kế tiếp tới. Phiếu tới đúng lúc nhân viên vừa rảnh coi như đã đang chờ.</p>
<p>Viết <code>helpDeskOrder(tickets)</code> trả về các id theo thứ tự được phục vụ. Đầu vào có thể ở thứ tự bất kỳ và không được sửa.</p>${GHI_HEAP.vi}`,
  dauVao: ['tickets — array of { id, arrive, minutes, priority } (integers, ids distinct, minutes ≥ 1).', 'tickets — mảng { id, arrive, minutes, priority } (số nguyên, id khác nhau, minutes ≥ 1).'],
  dauRa: ['number[] — ids in serving order.', 'number[] — các id theo thứ tự phục vụ.'],
  rangBuoc: [['0 ≤ tickets.length ≤ 10⁵; 0 ≤ arrive ≤ 10⁹.', '0 ≤ tickets.length ≤ 10⁵; 0 ≤ arrive ≤ 10⁹.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['Two orders are involved: tickets ENTER the waiting room by arrival time (sort once), and LEAVE it by priority (a heap with a three-level comparator).', 'Có hai thứ tự: phiếu VÀO phòng chờ theo thời gian tới (sắp một lần), và RA khỏi phòng chờ theo ưu tiên (heap với comparator ba tầng).'],
    ['Loop: if the heap is empty, jump the clock to the next arrival; push every ticket with <code>arrive ≤ t</code>; pop the best, record it, advance <code>t</code> by its minutes.', 'Vòng lặp: nếu heap rỗng, nhảy đồng hồ tới lần tới kế tiếp; đẩy mọi phiếu có <code>arrive ≤ t</code>; lấy phiếu tốt nhất, ghi lại, tăng <code>t</code> thêm số phút của nó.'],
  ],
  loi: [
    ['Scanning the whole waiting list for the best ticket each time: O(n²) when many tickets wait — the 10⁵-ticket check times out.', 'Quét cả danh sách chờ để tìm phiếu tốt nhất mỗi lần: O(n²) khi nhiều phiếu cùng chờ — kiểm 10⁵ phiếu hết giờ.'],
    ['Advancing the clock by 1 minute when idle: arrivals can be 10⁹ minutes apart. Jump straight to the next arrival.', 'Tăng đồng hồ từng phút khi rảnh: hai lần tới có thể cách nhau 10⁹ phút. Hãy nhảy thẳng tới lần tới kế tiếp.'],
    ['Pushing only tickets with <code>arrive &lt; t</code>: a ticket arriving exactly at <code>t</code> is already waiting.', 'Chỉ đẩy phiếu có <code>arrive &lt; t</code>: phiếu tới đúng phút <code>t</code> đã đang chờ.'],
  ],
  gt: ['Sorting by arrival lets a single pointer feed the waiting room in time order; the heap answers "most urgent waiting ticket" in O(log n) with the three-level tie-break written into its comparator. Each ticket is pushed and popped once ⇒ O(n log n) total (sort + heap), O(n) memory. Jumping the clock when the heap is empty keeps the loop independent of the size of the time values.', 'Sắp theo thời gian tới cho phép một con trỏ đưa phiếu vào phòng chờ đúng thứ tự thời gian; heap trả lời "phiếu chờ gấp nhất" trong O(log n) với luật hoà ba tầng viết trong comparator. Mỗi phiếu vào và ra heap một lần ⇒ tổng O(n log n) (sắp + heap), O(n) bộ nhớ. Nhảy đồng hồ khi heap rỗng giữ vòng lặp không phụ thuộc vào độ lớn của mốc thời gian.'],
  kn: ['heap', 'event simulation'],
  tns: [tn('priority queue', 'hàng đợi ưu tiên'), tn('tie-break', 'luật phân xử khi hoà'), tn('simulation', 'mô phỏng'), tn('non-preemptive', 'không ngắt ngang', 'việc đang làm không bị việc gấp hơn chen vào.')],
  dau: `${KHUNG_HEAP}
/**
 * tickets: { id, arrive, minutes, priority }[] — one agent, non-preemptive
 * returns ids in serving order (highest priority first; ties: earlier arrive, then smaller id)
 */
function helpDeskOrder(tickets) {
  // Write your solution here
  return tickets.map(t => t.id);
}
`,
  giai: '// Reference solution — sort by arrival once, a heap of waiting tickets ordered by (priority, arrive, id).\n' + HEAP + '\n' + nguon(helpDeskOrder),
  cases: [
    { args: [[{ id: 1, arrive: 0, minutes: 10, priority: 1 }, { id: 2, arrive: 2, minutes: 5, priority: 1 }, { id: 3, arrive: 3, minutes: 4, priority: 5 }]], moTa: ['Ticket 1 is not interrupted; then urgent 3 jumps ahead of 2', 'Phiếu 1 không bị ngắt; rồi phiếu gấp 3 chen trước 2'] },
    { args: [[{ id: 7, arrive: 100, minutes: 1, priority: 0 }, { id: 4, arrive: 0, minutes: 3, priority: 2 }]], moTa: ['Idle gap: jump to minute 100', 'Thời gian rảnh: nhảy tới phút 100'] },
    { args: [[]] },
    { args: [[{ id: 5, arrive: 0, minutes: 2, priority: 3 }, { id: 2, arrive: 0, minutes: 2, priority: 3 }, { id: 9, arrive: 1, minutes: 2, priority: 3 }]], an: true, moTa: ['Ties: arrival, then id', 'Hoà: theo giờ tới, rồi id'] },
    { args: [[{ id: 1, arrive: 0, minutes: 5, priority: 0 }, { id: 2, arrive: 5, minutes: 1, priority: 9 }, { id: 3, arrive: 4, minutes: 1, priority: 1 }]], an: true, moTa: ['Arriving exactly when the agent frees up counts as waiting', 'Tới đúng lúc nhân viên rảnh coi như đang chờ'] },
    { args: [[{ id: 3, arrive: 1000000000, minutes: 1, priority: 1 }, { id: 1, arrive: 0, minutes: 1, priority: 1 }, { id: 2, arrive: 500000000, minutes: 1, priority: 1 }]], an: true, moTa: ['Huge gaps between arrivals', 'Các lần tới cách nhau rất xa'] },
    { args: [[{ id: 1, arrive: 0, minutes: 4, priority: 1 }, { id: 2, arrive: 1, minutes: 1, priority: 2 }, { id: 3, arrive: 1, minutes: 1, priority: 3 }, { id: 4, arrive: 6, minutes: 1, priority: 0 }, { id: 5, arrive: 2, minutes: 9, priority: 0 }]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 tickets in the first 1000 minutes — thousands wait at once (a linear scan per pick times out)', 'Hiệu năng: 100 000 phiếu trong 1000 phút đầu — hàng nghìn phiếu cùng chờ (quét tuyến tính mỗi lần chọn thì hết giờ)'],
    than: 'var n = 100000, a = []; for (var i = 0; i < n; i++) a.push({ id: i, arrive: R(1000), minutes: 1 + R(5), priority: R(5) }); var r = helpDeskOrder(a); var h = 0; for (var j = 0; j < r.length; j++) h = (h * 31 + r[j]) % 1000000007; return { count: r.length, first: r.slice(0, 5), last: r.slice(-5), hash: h };',
  }],
  saiMau: [
    { ten: ['O(n²): scan + splice the waiting list each time', 'O(n²): quét + splice danh sách chờ mỗi lần'], chiHieuNang: true, ma: 'function helpDeskOrder(tickets) {\n  var arr = tickets.slice().sort(function (a, b) { return a.arrive - b.arrive || a.id - b.id; });\n  var wait = [], out = [], t = 0, i = 0;\n  while (out.length < tickets.length) {\n    if (!wait.length && t < arr[i].arrive) t = arr[i].arrive;\n    while (i < arr.length && arr[i].arrive <= t) wait.push(arr[i++]);\n    var b = 0;\n    for (var j = 1; j < wait.length; j++) { var x = wait[j], y = wait[b]; if (x.priority > y.priority || (x.priority === y.priority && (x.arrive < y.arrive || (x.arrive === y.arrive && x.id < y.id)))) b = j; }\n    var job = wait.splice(b, 1)[0]; out.push(job.id); t += job.minutes;\n  }\n  return out;\n}\n' },
    { ten: ['Only tickets with arrive < t are waiting', 'Chỉ phiếu có arrive < t mới tính là đang chờ'], ma: 'function helpDeskOrder(tickets) {\n  var arr = tickets.slice().sort(function (a, b) { return a.arrive - b.arrive || a.id - b.id; });\n  var wait = [], out = [], t = 0, i = 0;\n  while (out.length < tickets.length) {\n    if (!wait.length && t <= arr[i].arrive) { t = arr[i].arrive; wait.push(arr[i++]); }\n    while (i < arr.length && arr[i].arrive < t) wait.push(arr[i++]);\n    wait.sort(function (x, y) { return y.priority - x.priority || x.arrive - y.arrive || x.id - y.id; });\n    var job = wait.shift(); out.push(job.id); t += job.minutes;\n  }\n  return out;\n}\n' },
  ],
});

/* ── 4 (đợt 2). Phần tử lớn thứ k trên luồng — min-heap cỡ k ── */
function leaderboardKth(scores, k) {
  var h = []; // min-heap holding the k largest scores seen so far; h[0] is the k-th largest
  function up(i) { while (i > 0) { var p = (i - 1) >> 1; if (h[p] <= h[i]) break; var t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }
  function down(i) {
    for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) return; var t = h[m]; h[m] = h[i]; h[i] = t; i = m; }
  }
  var out = [];
  for (var i = 0; i < scores.length; i++) {
    var s = scores[i];
    if (h.length < k) { h.push(s); up(h.length - 1); }
    else if (s > h[0]) { h[0] = s; down(0); } // the new score beats the current k-th ⇒ it replaces the smallest of the top k
    out.push(h.length === k ? h[0] : -1);
  }
  return out;
}
const D4 = bai({
  ten: 'Hackathon live board: the k-th best score after every submission', kho: 'EASY', phut: 20, ham: 'leaderboardKth',
  kieu: { args: ['int[]', 'int'], ra: 'int[]' },
  en: `<p>During the FPT hackathon, scores arrive one submission at a time (<code>scores</code>, in arrival order). The live board shows the score of the team currently in <b>k-th place</b> — the cut-off for the final round. Ties count separately (two teams with 90 take two places).</p>
<p>Write <code>leaderboardKth(scores, k)</code> returning an array with one entry per submission: the k-th largest score among the submissions so far, or <code>-1</code> while fewer than k have arrived.</p>
<p>Equivalent LeetCode pattern: <i>Kth Largest Element in a Stream</i>. Large check: 200 000 submissions with k = 1 000 — sorting after every submission is far too slow; keep a <b>min-heap of size k</b>.</p>`,
  vi: `<p>Trong hackathon FPT, điểm đến lần lượt theo từng bài nộp (<code>scores</code>, theo thứ tự đến). Bảng trực tiếp hiện điểm của đội đang đứng <b>thứ k</b> — ngưỡng vào chung kết. Điểm bằng nhau tính riêng (hai đội 90 điểm chiếm hai vị trí).</p>
<p>Viết <code>leaderboardKth(scores, k)</code> trả về mảng mỗi bài nộp một phần tử: điểm lớn thứ k trong các bài đã nộp tới lúc đó, hoặc <code>-1</code> khi chưa đủ k bài.</p>
<p>Tương đương dạng LeetCode: <i>Kth Largest Element in a Stream</i>. Kiểm lớn: 200 000 bài nộp với k = 1 000 — sắp lại sau mỗi bài là quá chậm; hãy giữ một <b>min-heap cỡ k</b>.</p>`,
  dauVao: ['scores — array of integers (arrival order); k ≥ 1.', 'scores — mảng số nguyên (thứ tự đến); k ≥ 1.'],
  dauRa: ['number[] — same length as scores.', 'number[] — cùng độ dài với scores.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 1 ≤ k ≤ 10 000; 0 ≤ scores[i] ≤ 10⁹.', '0 ≤ n ≤ 200 000; 1 ≤ k ≤ 10 000; 0 ≤ scores[i] ≤ 10⁹.'], ['Target O(n log k).', 'Mục tiêu O(n log k).']],
  goiY: [
    ['Keep only the k largest scores so far. Among them, the SMALLEST one is the k-th largest overall — so store them in a min-heap.', 'Chỉ giữ k điểm lớn nhất tới giờ. Trong số đó, điểm NHỎ NHẤT là điểm lớn thứ k của tất cả — nên cất chúng trong min-heap.'],
    ['New score: if the heap has fewer than k items, push; else if it beats the heap top, replace the top and sift down. The answer is the top once the heap holds k.', 'Điểm mới: nếu heap chưa đủ k phần tử thì đẩy vào; không thì nếu nó lớn hơn đỉnh heap, thay đỉnh rồi đẩy xuống. Đáp án là đỉnh khi heap đã đủ k.'],
  ],
  loi: [
    ['Sorting all scores after every submission: O(n² log n).', 'Sắp lại mọi điểm sau mỗi bài nộp: O(n² log n).'],
    ['Sorting with the default <code>sort()</code>: 100 is placed before 99 because it compares as strings.', 'Sắp bằng <code>sort()</code> mặc định: 100 bị xếp trước 99 vì so dạng chuỗi.'],
    ['Using a max-heap of everything and popping k times per submission: O(n · k log n).', 'Dùng max-heap chứa tất cả rồi lấy ra k lần mỗi bài: O(n · k log n).'],
  ],
  gt: ['Invariant: the heap holds exactly the min(k, seen) largest scores so far. A new score smaller than or equal to the top cannot enter the top k (ties: the existing equal score already occupies that place, and the value of the k-th place is unchanged either way). A larger one enters and evicts the current k-th. With the invariant, the heap minimum is the k-th largest. Each step is O(log k): 200 000 · log₂ 1 000 ≈ 2·10⁶ operations. Memory O(k) plus the output.', 'Bất biến: heap giữ đúng min(k, số đã thấy) điểm lớn nhất tới giờ. Điểm mới nhỏ hơn hoặc bằng đỉnh không thể vào top k (khi hoà, điểm bằng nó đã chiếm chỗ đó, và giá trị của vị trí thứ k không đổi dù theo cách nào). Điểm lớn hơn thì vào và đẩy điểm thứ k hiện tại ra. Với bất biến này, phần tử nhỏ nhất của heap là điểm lớn thứ k. Mỗi bước O(log k): 200 000 · log₂ 1 000 ≈ 2·10⁶ thao tác. Bộ nhớ O(k) cộng đầu ra.'],
  kn: ['heap', 'top-k', 'streaming'],
  tns: [tn('min-heap', 'heap nhỏ nhất'), tn('stream', 'luồng dữ liệu'), tn('top-k', 'k phần tử lớn nhất'), tn('sift down', 'đẩy xuống')],
  dau: `/**
 * scores: number[] in arrival order, k: number
 * returns, after each submission, the k-th largest score so far (or -1 if fewer than k)
 */
function leaderboardKth(scores, k) {
  // Write your solution here
  return scores.map(function () { return -1; });
}
`,
  giai: '// Reference solution — min-heap holding the k largest scores; its top is the k-th largest.\n' + nguon(leaderboardKth),
  cases: [
    { args: [[40, 70, 50, 90, 60, 30], 3], moTa: ['-1, -1, 40, 50, 60, 60', '-1, -1, 40, 50, 60, 60'] },
    { args: [[5, 5, 5], 2], moTa: ['Ties take separate places', 'Điểm hoà chiếm vị trí riêng'] },
    { args: [[100, 99, 9], 1], moTa: ['k = 1 ⇒ running maximum (numeric order!)', 'k = 1 ⇒ max đang chạy (so theo số!)'] },
    { args: [[], 2], an: true },
    { args: [[1, 2], 3], an: true, moTa: ['Never enough submissions', 'Không bao giờ đủ bài'] },
    { args: [[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5], 4], an: true },
    { args: [[10, 9, 8, 7, 6, 5], 2], an: true },
    { args: [[0, 1000000000, 0, 1000000000], 2], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 submissions, k = 1 000 (sorting after each one ⇒ times out)', 'Hiệu năng: 200 000 bài nộp, k = 1 000 (sắp lại sau mỗi bài ⇒ hết giờ)'],
    than: 'var s = []; for (var i = 0; i < 200000; i++) s.push(R(1000000001)); var r = leaderboardKth(s, 1000), t = 0; for (var j = 0; j < r.length; j += 97) t += r[j]; return [t, r[999], r[r.length - 1]];',
  }],
  saiMau: [
    { ten: ['Sort everything after every submission', 'Sắp tất cả sau mỗi bài nộp'], chiHieuNang: true, ma: 'function leaderboardKth(scores, k) {\n  var seen = [], out = [];\n  for (var s of scores) { seen.push(s); seen.sort(function (a, b) { return b - a; }); out.push(seen.length >= k ? seen[k - 1] : -1); }\n  return out;\n}\n' },
    { ten: ['Default (string) sort', 'Sắp mặc định (theo chuỗi)'], ma: 'function leaderboardKth(scores, k) {\n  var seen = [], out = [];\n  for (var s of scores) { seen.push(s); var c = seen.slice().sort().reverse(); out.push(c.length >= k ? c[k - 1] : -1); }\n  return out;\n}\n' },
  ],
});

/* ── 5 (đợt 2). k thẻ phổ biến nhất — đếm bằng Map, hoà thì theo bảng chữ cái ── */
function topKFrequentTags(tags, k) {
  var cnt = new Map();
  for (var i = 0; i < tags.length; i++) cnt.set(tags[i], (cnt.get(tags[i]) || 0) + 1);
  var entries = Array.from(cnt.entries());
  entries.sort(function (a, b) { // more frequent first; equal counts ⇒ alphabetical (code-unit order)
    if (a[1] !== b[1]) return b[1] - a[1];
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  });
  var out = [];
  for (var j = 0; j < k && j < entries.length; j++) out.push(entries[j][0]);
  return out;
}
const D5 = bai({
  ten: 'Campus forum: the k most used hashtags this week', kho: 'MEDIUM', phut: 20, ham: 'topKFrequentTags',
  kieu: { args: ['string[]', 'int'], ra: 'string[]' },
  en: `<p>The student forum logs every hashtag used this week in <code>tags</code> (lowercase strings, with repeats). The homepage shows the <code>k</code> most used tags, most used first; tags used equally often are shown in alphabetical order (plain string comparison).</p>
<p>Write <code>topKFrequentTags(tags, k)</code>. If there are fewer than k distinct tags, return them all.</p>
<p>Equivalent LeetCode pattern: <i>Top K Frequent Words</i>. Count with a <code>Map</code> in one pass; then either sort the distinct tags or keep a heap of size k. Large check: 200 000 uses of 50 000 different tags — counting each distinct tag with <code>filter</code> is O(n · m).</p>`,
  vi: `<p>Diễn đàn sinh viên ghi lại mọi hashtag được dùng trong tuần vào <code>tags</code> (chuỗi chữ thường, có lặp). Trang chủ hiện <code>k</code> thẻ được dùng nhiều nhất, nhiều nhất trước; các thẻ dùng ngang nhau xếp theo bảng chữ cái (so chuỗi thường).</p>
<p>Viết <code>topKFrequentTags(tags, k)</code>. Nếu có ít hơn k thẻ khác nhau, trả hết.</p>
<p>Tương đương dạng LeetCode: <i>Top K Frequent Words</i>. Đếm bằng <code>Map</code> trong một lượt; rồi hoặc sắp các thẻ khác nhau, hoặc giữ heap cỡ k. Kiểm lớn: 200 000 lần dùng của 50 000 thẻ khác nhau — đếm từng thẻ bằng <code>filter</code> là O(n · m).</p>`,
  dauVao: ['tags — array of lowercase strings; k ≥ 1.', 'tags — mảng chuỗi chữ thường; k ≥ 1.'],
  dauRa: ['string[] — up to k tags in the required order.', 'string[] — tối đa k thẻ theo đúng thứ tự.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 1 ≤ k ≤ 1 000.', '0 ≤ n ≤ 200 000; 1 ≤ k ≤ 1 000.'], ['Target O(n + m log m) (m = distinct tags) or O(n + m log k).', 'Mục tiêu O(n + m log m) (m = số thẻ khác nhau) hoặc O(n + m log k).']],
  goiY: [
    ['One pass with a Map: tag → count.', 'Một lượt với Map: thẻ → số lần.'],
    ['Order the distinct tags by (count descending, tag ascending) and take the first k. Make the comparator return a number for both keys.', 'Xếp các thẻ khác nhau theo (số lần giảm, thẻ tăng) rồi lấy k cái đầu. Hàm so sánh phải trả số cho cả hai khoá.'],
  ],
  loi: [
    ['Ties left in first-appearance order: the spec asks for alphabetical order.', 'Để thẻ hoà theo thứ tự xuất hiện đầu: đề yêu cầu theo bảng chữ cái.'],
    ['Counting each distinct tag with <code>tags.filter(...)</code>: O(n) per tag.', 'Đếm từng thẻ khác nhau bằng <code>tags.filter(...)</code>: O(n) mỗi thẻ.'],
    ['Comparator <code>a[0] &gt; b[0]</code> returning a boolean: <code>sort</code> needs a negative / zero / positive number.', 'Hàm so sánh <code>a[0] &gt; b[0]</code> trả boolean: <code>sort</code> cần số âm / không / dương.'],
  ],
  gt: ['Counting is O(n) with a Map. Sorting the m distinct tags by the composite key gives exactly the required order, and the first k entries are the answer; total O(n + m log m). (A heap of size k ordered by the reverse key gives O(n + m log k), useful when m is huge and k small.) Memory O(m).', 'Đếm là O(n) với Map. Sắp m thẻ khác nhau theo khoá ghép cho đúng thứ tự yêu cầu, và k phần tử đầu là đáp án; tổng O(n + m log m). (Heap cỡ k theo khoá đảo cho O(n + m log k), có ích khi m rất lớn và k nhỏ.) Bộ nhớ O(m).'],
  kn: ['hash map counting', 'top-k', 'custom comparator'],
  tns: [tn('frequency', 'tần suất'), tn('comparator', 'hàm so sánh'), tn('tie-break', 'luật phân xử khi hoà'), tn('top-k', 'k phần tử đứng đầu')],
  dau: `/**
 * tags: string[], k: number
 * returns the k most frequent tags (ties alphabetically)
 */
function topKFrequentTags(tags, k) {
  // Write your solution here
  return tags.slice(0, k);
}
`,
  giai: '// Reference solution — count with a Map, sort distinct tags by (count desc, tag asc), take k.\n' + nguon(topKFrequentTags),
  cases: [
    { args: [['ai', 'exam', 'ai', 'lab', 'exam', 'ai'], 2], moTa: ['ai ×3, exam ×2', 'ai ×3, exam ×2'] },
    { args: [['lab', 'ai', 'exam'], 2], moTa: ['All tied ⇒ alphabetical: ai, exam', 'Hoà hết ⇒ theo chữ cái: ai, exam'] },
    { args: [['x'], 5], moTa: ['Fewer distinct tags than k', 'Ít thẻ hơn k'] },
    { args: [[], 3], an: true },
    { args: [['b', 'a', 'b', 'a', 'c'], 3], an: true },
    { args: [['zoom', 'zoo', 'zoom', 'zoo', 'z'], 2], an: true, moTa: ['Prefix ties: "zoo" < "zoom"', 'Hoà có tiền tố: "zoo" < "zoom"'] },
    { args: [['a', 'b', 'c', 'd', 'e', 'f', 'g', 'a', 'g', 'g'], 1], an: true },
    { args: [['dev', 'Dev', 'dev'], 2], an: true, moTa: ['Case-sensitive: "Dev" < "dev"', 'Phân biệt hoa thường: "Dev" < "dev"'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 uses of 50 000 tags (counting each distinct tag with filter ⇒ 10¹⁰ steps)', 'Hiệu năng: 200 000 lần dùng của 50 000 thẻ (đếm từng thẻ bằng filter ⇒ 10¹⁰ bước)'],
    than: 'var t = []; for (var i = 0; i < 200000; i++) { var x = R(50000); t.push("t" + (R(4) ? x : x % 300)); } return topKFrequentTags(t, 10);',
  }],
  saiMau: [
    { ten: ['Count each distinct tag with filter', 'Đếm từng thẻ bằng filter'], chiHieuNang: true, ma: 'function topKFrequentTags(tags, k) {\n  var uniq = Array.from(new Set(tags));\n  var e = uniq.map(function (u) { return [u, tags.filter(function (x) { return x === u; }).length]; });\n  e.sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); });\n  return e.slice(0, k).map(function (x) { return x[0]; });\n}\n' },
    { ten: ['Ties in first-appearance order', 'Hoà theo thứ tự xuất hiện'], ma: 'function topKFrequentTags(tags, k) {\n  var c = new Map(); for (var t of tags) c.set(t, (c.get(t) || 0) + 1);\n  return Array.from(c.entries()).sort(function (a, b) { return b[1] - a[1]; }).slice(0, k).map(function (x) { return x[0]; });\n}\n' },
  ],
});

/* ── 6 (đợt 2). Vốn khởi nghiệp: chọn ≤ k dự án — mở khoá theo vốn, lấy lãi lớn nhất (sắp + max-heap) ── */
function startupFund(k, capital, profits, needs) {
  var n = profits.length, idx = [];
  for (var i = 0; i < n; i++) idx.push(i);
  idx.sort(function (a, b) { return needs[a] - needs[b]; }); // projects by required capital
  var h = []; // max-heap of profits of projects we can already afford
  function push(v) { h.push(v); var i = h.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (h[p] >= h[i]) break; var t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }
  function pop() {
    var top = h[0], last = h.pop();
    if (h.length) { h[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < h.length && h[l] > h[m]) m = l; if (r < h.length && h[r] > h[m]) m = r; if (m === i) break; var t = h[m]; h[m] = h[i]; h[i] = t; i = m; } }
    return top;
  }
  var j = 0;
  for (var round = 0; round < k; round++) {
    while (j < n && needs[idx[j]] <= capital) { push(profits[idx[j]]); j++; } // unlock everything affordable now
    if (!h.length) break;  // nothing affordable — more rounds cannot help
    capital += pop();      // best affordable project; capital only grows, so unlocked projects stay unlocked
  }
  return capital;
}
const D6 = bai({
  ten: 'Student start-up fund: pick projects to grow your capital', kho: 'HARD', phut: 35, ham: 'startupFund',
  kieu: { args: ['int', 'long', 'int[]', 'int[]'], ra: 'long' },
  en: `<p>A student start-up has <code>capital</code> million đồng and time for at most <code>k</code> projects, done one after another. Project i can only be started if current capital is at least <code>needs[i]</code> (the money is not spent — it is a deposit), and when finished it adds <code>profits[i]</code> to the capital. Each project can be done once.</p>
<p>Write <code>startupFund(k, capital, profits, needs)</code> returning the maximum final capital.</p>
<p>Equivalent LeetCode pattern: <i>IPO</i>. Greedy with two structures: projects sorted by <code>needs</code> (to unlock them as capital grows) and a <b>max-heap</b> of the profits of unlocked projects. Large check: 100 000 projects with k = 100 000 — scanning all projects each round is O(n · k).</p>`,
  vi: `<p>Một start-up sinh viên có <code>capital</code> triệu đồng và thời gian cho tối đa <code>k</code> dự án, làm lần lượt. Dự án i chỉ bắt đầu được nếu vốn hiện có ít nhất <code>needs[i]</code> (tiền không bị tiêu — chỉ là ký quỹ), và khi xong nó cộng <code>profits[i]</code> vào vốn. Mỗi dự án làm một lần.</p>
<p>Viết <code>startupFund(k, capital, profits, needs)</code> trả về vốn cuối cùng lớn nhất.</p>
<p>Tương đương dạng LeetCode: <i>IPO</i>. Tham lam với hai cấu trúc: dự án sắp theo <code>needs</code> (để mở khoá dần khi vốn tăng) và một <b>max-heap</b> lãi của các dự án đã mở khoá. Kiểm lớn: 100 000 dự án với k = 100 000 — quét mọi dự án mỗi vòng là O(n · k).</p>`,
  dauVao: ['k ≥ 0; capital ≥ 0; profits, needs — arrays of equal length of non-negative integers.', 'k ≥ 0; capital ≥ 0; profits, needs — hai mảng cùng độ dài số nguyên không âm.'],
  dauRa: ['number — maximum final capital.', 'number — vốn cuối lớn nhất.'],
  rangBuoc: [['0 ≤ n, k ≤ 100 000; 0 ≤ profits[i] ≤ 10⁴; 0 ≤ needs[i], capital ≤ 10⁹.', '0 ≤ n, k ≤ 100 000; 0 ≤ profits[i] ≤ 10⁴; 0 ≤ needs[i], capital ≤ 10⁹.'], ['Target O(n log n). Do not modify the inputs.', 'Mục tiêu O(n log n). Không sửa đầu vào.']],
  goiY: [
    ['Profits are never negative, so among the projects you can afford right now, taking the most profitable one is never worse — it leaves you with the most capital for unlocking others.', 'Lãi không bao giờ âm, nên trong các dự án làm được ngay, chọn cái lãi nhất không bao giờ tệ hơn — nó để lại nhiều vốn nhất để mở khoá cái khác.'],
    ['Sort project indices by need. Each round: move every newly affordable project into a max-heap of profits; pop the best. Stop early if the heap is empty.', 'Sắp chỉ số dự án theo vốn cần. Mỗi vòng: chuyển mọi dự án mới làm được vào max-heap lãi; lấy cái tốt nhất. Dừng sớm nếu heap rỗng.'],
  ],
  loi: [
    ['Picking the most profitable project overall without checking you can afford it.', 'Chọn dự án lãi nhất trong tất cả mà không kiểm có đủ vốn không.'],
    ['Picking the cheapest project first: a cheap but low-profit project wastes one of the k slots.', 'Chọn dự án cần ít vốn nhất trước: dự án rẻ mà lãi thấp làm phí một trong k lượt.'],
    ['Re-scanning all projects every round for the best affordable one: O(n · k) = 10¹⁰ on the large check.', 'Mỗi vòng quét lại mọi dự án tìm cái làm được tốt nhất: O(n · k) = 10¹⁰ ở kiểm lớn.'],
  ],
  gt: ['Exchange argument: let P be the most profitable affordable project in some round. If an optimal plan does not take P now, swap its current choice with P — capital after this round is at least as large, so everything affordable later in the optimal plan remains affordable, and P (if the plan took it later) can be replaced by the displaced project. So greedy is optimal. Capital never decreases, so a project once unlocked stays unlocked — which is why the sorted pointer only moves forward. Sorting O(n log n), each project pushed/popped once: O((n + k) log n). Memory O(n).', 'Lập luận hoán đổi: gọi P là dự án lãi nhất làm được ở một vòng. Nếu một phương án tối ưu không chọn P lúc này, đổi lựa chọn hiện tại của nó lấy P — vốn sau vòng này ít nhất bằng, nên mọi thứ làm được về sau trong phương án tối ưu vẫn làm được, và P (nếu phương án chọn nó sau) được thay bằng dự án bị đổi ra. Vậy tham lam là tối ưu. Vốn không bao giờ giảm, nên dự án đã mở khoá luôn mở khoá — vì thế con trỏ trên danh sách đã sắp chỉ tiến lên. Sắp O(n log n), mỗi dự án vào/ra heap một lần: O((n + k) log n). Bộ nhớ O(n).'],
  kn: ['greedy', 'max-heap', 'sorting + sweep'],
  tns: [tn('max-heap', 'heap lớn nhất'), tn('unlock', 'mở khoá'), tn('exchange argument', 'lập luận hoán đổi'), tn('capital', 'vốn')],
  dau: `/**
 * k: max projects, capital: starting capital, profits: number[], needs: number[]
 * returns the maximum capital after doing at most k projects
 */
function startupFund(k, capital, profits, needs) {
  // Write your solution here
  return capital;
}
`,
  giai: '// Reference solution — sort by need, unlock into a max-heap of profits, take the best each round.\n' + nguon(startupFund),
  cases: [
    { args: [2, 0, [1, 2, 3], [0, 1, 1]], moTa: ['Do project 0 (+1), then project 2 (+3) ⇒ 4', 'Làm dự án 0 (+1), rồi dự án 2 (+3) ⇒ 4'] },
    { args: [3, 0, [1, 2, 3], [0, 1, 2]], moTa: ['All three in order ⇒ 6', 'Cả ba theo thứ tự ⇒ 6'] },
    { args: [5, 1, [10, 20], [5, 6]], moTa: ['Nothing affordable ⇒ stays 1', 'Không làm được gì ⇒ vẫn 1'] },
    { args: [0, 7, [5], [0]], an: true, moTa: ['k = 0', 'k = 0'] },
    { args: [3, 0, [], []], an: true },
    { args: [1, 10, [1, 100, 5], [0, 10, 11]], an: true, moTa: ['Most profitable affordable, not the cheapest', 'Lãi nhất trong số làm được, không phải rẻ nhất'] },
    { args: [2, 0, [100, 1], [1000, 0]], an: true, moTa: ['The big project stays locked', 'Dự án lớn vẫn bị khoá'] },
    { args: [4, 2, [3, 1, 4, 1, 5, 9], [2, 0, 6, 1, 9, 20]], an: true },
    { args: [10, 0, [0, 0, 1], [0, 0, 0]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 projects, k = 100 000 (re-scanning each round ⇒ 10¹⁰ steps)', 'Hiệu năng: 100 000 dự án, k = 100 000 (quét lại mỗi vòng ⇒ 10¹⁰ bước)'],
    than: 'var p = [], q = []; for (var i = 0; i < 100000; i++) { p.push(1 + R(10000)); q.push(R(500000000)); } return [startupFund(100000, 1, p, q), startupFund(50000, 1000000, p, q), p[0] + q[0]];',
  }],
  saiMau: [
    { ten: ['Re-scan every project each round', 'Quét lại mọi dự án mỗi vòng'], chiHieuNang: true, ma: 'function startupFund(k, capital, profits, needs) {\n  var used = new Array(profits.length).fill(false);\n  for (var r = 0; r < k; r++) { var b = -1; for (var i = 0; i < profits.length; i++) if (!used[i] && needs[i] <= capital && (b < 0 || profits[i] > profits[b])) b = i; if (b < 0) break; used[b] = true; capital += profits[b]; }\n  return capital;\n}\n' },
    { ten: ['Cheapest project first', 'Dự án rẻ nhất trước'], ma: 'function startupFund(k, capital, profits, needs) {\n  var idx = profits.map(function (_, i) { return i; }).sort(function (a, b) { return needs[a] - needs[b]; }), j = 0;\n  for (var r = 0; r < k && j < idx.length && needs[idx[j]] <= capital; r++) capital += profits[idx[j++]];\n  return capital;\n}\n' },
  ],
});

export default mod('dsa-6-1-heap', '6.1 Heaps and priority queues: top-k, greedy merging, scheduling', [D1, D2, D3, D4, D5, D6]);
