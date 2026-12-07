/** Coding Interview Prep · 3.2 — Queue và deque: giới hạn tần suất bằng hàng đợi, xoay vòng (round-robin), hai deque đơn điệu cho max−min cửa sổ. Đề tự soạn (không trùng đề LeetCode của bài). */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

/* ── 1. Hàng đợi thời gian: giới hạn số lần đăng nhập trong một cửa sổ ── */
function allowRequests(times, limit, windowMs) {
  var q = [], head = 0; // timestamps of ACCEPTED requests; q[head..] are the ones still inside the window
  var out = new Array(times.length);
  for (var i = 0; i < times.length; i++) {
    var t = times[i];
    // the window is (t - windowMs, t]: anything at or before t - windowMs has expired — drop it from the FRONT
    while (head < q.length && q[head] <= t - windowMs) head++;
    if (q.length - head < limit) { q.push(t); out[i] = true; } // only accepted requests occupy the window
    else out[i] = false;
  }
  return out;
}
const D1 = bai({
  ten: 'Login rate limiter: accept or reject each attempt', kho: 'EASY', phut: 15, ham: 'allowRequests', kieu: '(int[] times, int limit, int windowMs) -> bool[]',
  en: `<p>To slow down password guessing, the FAP-style login endpoint accepts at most <code>limit</code> attempts per account in any sliding window of <code>windowMs</code> milliseconds. An attempt at time <code>t</code> is <b>accepted</b> if fewer than <code>limit</code> <b>accepted</b> attempts happened in the window <code>(t − windowMs, t]</code>; otherwise it is rejected — and a rejected attempt does <b>not</b> use up a slot.</p>
<p>Write <code>allowRequests(times, limit, windowMs)</code>. <code>times</code> is sorted in non-decreasing order. Return an array of booleans, one per attempt.</p>`,
  vi: `<p>Để làm chậm việc dò mật khẩu, endpoint đăng nhập kiểu FAP nhận tối đa <code>limit</code> lần thử mỗi tài khoản trong bất kỳ cửa sổ trượt <code>windowMs</code> mili giây nào. Lần thử ở thời điểm <code>t</code> được <b>nhận</b> nếu trong cửa sổ <code>(t − windowMs, t]</code> có ít hơn <code>limit</code> lần thử <b>đã được nhận</b>; ngược lại bị từ chối — và lần bị từ chối <b>không</b> chiếm chỗ.</p>
<p>Viết <code>allowRequests(times, limit, windowMs)</code>. <code>times</code> đã sắp không giảm. Trả về mảng boolean, mỗi lần thử một phần tử.</p>`,
  dauVao: ['times — sorted timestamps (ms); limit ≥ 1; windowMs ≥ 1.', 'times — mốc thời gian đã sắp (ms); limit ≥ 1; windowMs ≥ 1.'],
  dauRa: ['boolean[] of the same length.', 'boolean[] cùng độ dài.'],
  rangBuoc: [['0 ≤ times.length ≤ 200 000; 1 ≤ limit ≤ 10⁵; 1 ≤ windowMs ≤ 10⁹.', '0 ≤ times.length ≤ 200 000; 1 ≤ limit ≤ 10⁵; 1 ≤ windowMs ≤ 10⁹.'], ['Target: O(n) total.', 'Mục tiêu: tổng O(n).']],
  goiY: [
    ['Accepted attempts leave the window in the same order they entered it — oldest first. That is a queue.', 'Các lần được nhận rời cửa sổ đúng thứ tự chúng vào — cũ nhất ra trước. Đó là một hàng đợi.'],
    ['Before deciding on time t, pop from the front every accepted time ≤ t − windowMs. Then the queue length is exactly "accepted attempts in the window". Push t only if you accept it.', 'Trước khi quyết định ở thời điểm t, lấy khỏi đầu hàng mọi mốc đã nhận ≤ t − windowMs. Khi đó độ dài hàng đợi đúng bằng "số lần đã nhận trong cửa sổ". Chỉ đẩy t vào nếu nhận nó.'],
  ],
  loi: [
    ['Pushing every attempt, rejected ones too: a bot that keeps hammering stays blocked forever, and the count no longer matches the rule.', 'Đẩy mọi lần thử, kể cả lần bị từ chối: bot cứ gõ liên tục sẽ bị chặn mãi, và số đếm không còn khớp luật.'],
    ['Off-by-one on the boundary: the window is <code>(t − windowMs, t]</code>, so an attempt exactly <code>windowMs</code> ago has already expired (use <code>&lt;=</code> when dropping).', 'Lệch một ở biên: cửa sổ là <code>(t − windowMs, t]</code>, nên lần thử cách đúng <code>windowMs</code> đã hết hạn (bỏ ra bằng <code>&lt;=</code>).'],
    ['Re-counting the whole history with <code>filter</code> for every attempt: O(n²) — the 200 000-attempt check times out.', 'Đếm lại cả lịch sử bằng <code>filter</code> cho mỗi lần thử: O(n²) — kiểm 200 000 lần thử hết giờ.'],
  ],
  gt: ['Because times arrive sorted, the accepted timestamps inside the window always form a contiguous suffix of "everything accepted so far": once an old one expires it never comes back. A queue with a moving <code>head</code> index represents that suffix; each accepted timestamp is pushed once and dropped once ⇒ O(n) total, O(n) memory (O(limit) if you compact the array). Using a head index instead of <code>shift()</code> keeps every pop O(1) regardless of engine.', 'Vì mốc thời gian đến theo thứ tự, các mốc đã nhận nằm trong cửa sổ luôn là một đoạn cuối liền nhau của "mọi thứ đã nhận": mốc cũ đã hết hạn thì không bao giờ quay lại. Một hàng đợi với chỉ số <code>head</code> di chuyển biểu diễn đoạn đó; mỗi mốc được đẩy một lần và bỏ một lần ⇒ tổng O(n), bộ nhớ O(n) (O(limit) nếu dồn mảng). Dùng chỉ số head thay cho <code>shift()</code> giữ mỗi lần lấy ra là O(1) trên mọi engine.'],
  kn: ['queue', 'sliding-window rate limiting'],
  tns: [tn('rate limiter', 'bộ giới hạn tần suất'), tn('sliding window log', 'nhật ký cửa sổ trượt', 'lưu mốc thời gian từng request trong cửa sổ.'), tn('FIFO — first in, first out', 'vào trước, ra trước')],
  dau: `/**
 * times: number[] (sorted), limit: number, windowMs: number
 * returns one boolean per attempt: accepted or rejected
 */
function allowRequests(times, limit, windowMs) {
  // Write your solution here
  return times.map(function () { return true; });
}
`,
  giai: '// Reference solution — a queue (array + head index) of ACCEPTED timestamps.\n' + nguon(allowRequests),
  cases: [
    { args: [[0, 100, 200, 300, 1000, 1001], 3, 1000], moTa: ['4th attempt rejected; at 1000 the attempt at 0 has expired', 'Lần thứ 4 bị từ chối; tới 1000 thì lần ở 0 đã hết hạn'] },
    { args: [[5, 5, 5, 5], 2, 10], moTa: ['Same millisecond', 'Cùng một mili giây'] },
    { args: [[], 3, 1000], an: true },
    { args: [[0, 10, 20, 30, 40, 50], 1, 25], an: true, moTa: ['Rejected attempts do not occupy a slot', 'Lần bị từ chối không chiếm chỗ'] },
    { args: [[0, 999, 1000, 1999, 2000], 1, 1000], an: true, moTa: ['Exactly windowMs ago has expired', 'Cách đúng windowMs là đã hết hạn'] },
    { args: [[1, 2, 3, 4, 5, 6, 7, 8], 3, 4], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 attempts, limit 50 000, a long window (re-counting the history is O(n²))', 'Hiệu năng: 200 000 lần thử, limit 50 000, cửa sổ dài (đếm lại lịch sử là O(n²))'],
    than: 'var n = 200000, t = [], x = 0; for (var i = 0; i < n; i++) { x += R(3); t.push(x); } var r = allowRequests(t, 50000, 150000), ok = 0, s = 0; for (var j = 0; j < n; j++) if (r[j]) { ok++; s = (s + j) % 1000000007; } return { accepted: ok, indexChecksum: s };',
  }],
  saiMau: [
    { ten: ['O(n²): count accepted times inside the window from scratch', 'O(n²): đếm lại các mốc đã nhận trong cửa sổ từ đầu'], chiHieuNang: true, ma: 'function allowRequests(times, limit, windowMs) {\n  var acc = [], out = [];\n  for (var t of times) { var c = 0; for (var a of acc) if (a > t - windowMs) c++; if (c < limit) { acc.push(t); out.push(true); } else out.push(false); }\n  return out;\n}\n' },
    { ten: ['Rejected attempts also enter the queue', 'Lần bị từ chối cũng vào hàng đợi'], ma: 'function allowRequests(times, limit, windowMs) {\n  var q = [], h = 0, out = [];\n  for (var t of times) { while (h < q.length && q[h] <= t - windowMs) h++; out.push(q.length - h < limit); q.push(t); }\n  return out;\n}\n' },
  ],
});

/* ── 2. Xoay vòng (round-robin): thứ tự in xong của hàng đợi máy in ── */
function printOrder(jobs, quantum) {
  var q = [], head = 0, done = [];
  for (var i = 0; i < jobs.length; i++) q.push([jobs[i].id, jobs[i].pages]); // copy: never modify the input
  while (head < q.length) {
    var job = q[head++];                     // take the job at the FRONT
    var left = job[1] - quantum;             // it prints up to `quantum` pages this turn
    if (left <= 0) done.push(job[0]);        // finished during this turn
    else q.push([job[0], left]);             // otherwise it goes to the BACK with the pages it still has
  }
  return done;
}
const D2 = bai({
  ten: 'Library printer: who finishes first under round-robin', kho: 'MEDIUM', phut: 20, ham: 'printOrder',
  en: `<p>The shared printer in the FPT library is fair: it takes the job at the front of the queue, prints at most <code>quantum</code> pages of it, and if the job still has pages left it goes to the <b>back</b> of the queue. A 300-page thesis therefore cannot block a student who only needs a 2-page form.</p>
<p>Write <code>printOrder(jobs, quantum)</code>: <code>jobs</code> is the initial queue (front first) of <code>{ id, pages }</code>. Return the job ids in the order they <b>finish</b>.</p>`,
  vi: `<p>Máy in chung ở thư viện FPT rất công bằng: nó lấy lệnh in ở đầu hàng, in tối đa <code>quantum</code> trang của lệnh đó, và nếu lệnh còn trang thì xếp xuống <b>cuối</b> hàng. Nhờ vậy một quyển khoá luận 300 trang không chặn được bạn chỉ cần in tờ đơn 2 trang.</p>
<p>Viết <code>printOrder(jobs, quantum)</code>: <code>jobs</code> là hàng đợi ban đầu (đầu hàng trước) gồm <code>{ id, pages }</code>. Trả về các id theo thứ tự <b>in xong</b>.</p>`,
  dauVao: ['jobs — array of { id: string, pages: positive integer }; quantum — positive integer.', 'jobs — mảng { id: string, pages: số nguyên dương }; quantum — số nguyên dương.'],
  dauRa: ['string[] — ids in finishing order.', 'string[] — id theo thứ tự in xong.'],
  rangBuoc: [['0 ≤ jobs.length ≤ 100 000; total number of turns ≤ 10⁶.', '0 ≤ jobs.length ≤ 100 000; tổng số lượt ≤ 10⁶.'], ['Target: O(1) per turn.', 'Mục tiêu: O(1) mỗi lượt.']],
  goiY: [
    ['Just simulate — the rules ARE a queue: take from the front, maybe add to the back.', 'Cứ mô phỏng — luật chính là một hàng đợi: lấy ở đầu, có thể thêm vào cuối.'],
    ['Make every queue operation O(1): keep a <code>head</code> index into an array (or write a small ring buffer). Rebuilding the array with <code>slice(1)</code> or <code>[...q.slice(1), job]</code> each turn copies the whole queue.', 'Cho mọi thao tác hàng đợi O(1): giữ chỉ số <code>head</code> trên mảng (hoặc tự viết ring buffer nhỏ). Dựng lại mảng bằng <code>slice(1)</code> hay <code>[...q.slice(1), job]</code> mỗi lượt là chép cả hàng đợi.'],
  ],
  loi: [
    ['Decreasing <code>pages</code> on the input objects: the caller\'s data is destroyed (and the next run gives different results). Copy first.', 'Trừ <code>pages</code> thẳng trên object đầu vào: dữ liệu của người gọi bị phá (và lần chạy sau ra kết quả khác). Chép ra trước.'],
    ['Putting an unfinished job back at the FRONT (or re-inserting it at its old position): that is "finish the current job first", not round-robin.', 'Đặt lệnh chưa xong lại ĐẦU hàng (hoặc chèn về vị trí cũ): đó là "in xong lệnh hiện tại trước", không phải xoay vòng.'],
    ['<code>q = q.slice(1).concat([job])</code> every turn: correct, but O(queue length) per turn ⇒ ~10¹¹ steps on the large check.', '<code>q = q.slice(1).concat([job])</code> mỗi lượt: đúng, nhưng O(độ dài hàng) mỗi lượt ⇒ ~10¹¹ bước ở kiểm lớn.'],
  ],
  gt: ['The printer policy is literally a FIFO queue with re-enqueueing, so a faithful simulation is correct by construction. The cost is one O(1) dequeue + at most one O(1) enqueue per turn ⇒ O(T) for T turns (here ≤ 10⁶) and O(n) live memory. The array-with-head trick grows the array by one entry per re-queue (≤ T entries); a ring buffer of size n would cap memory at O(n) — the lesson\'s circular-queue design.', 'Chính sách của máy in đúng nghĩa đen là hàng đợi FIFO có xếp lại cuối hàng, nên mô phỏng trung thực là đúng theo cách dựng. Chi phí là một lần lấy O(1) + tối đa một lần thêm O(1) mỗi lượt ⇒ O(T) với T lượt (ở đây ≤ 10⁶) và O(n) bộ nhớ đang dùng. Mẹo mảng + head làm mảng dài thêm một phần tử mỗi lần xếp lại (≤ T phần tử); một ring buffer cỡ n giữ bộ nhớ ở O(n) — đúng thiết kế hàng đợi vòng của bài.'],
  kn: ['queue', 'round-robin scheduling', 'simulation'],
  tns: [tn('round-robin', 'xoay vòng', 'mỗi việc được một lượt ngắn rồi xuống cuối hàng.'), tn('quantum / time slice', 'lượng tử / lát thời gian'), tn('enqueue / dequeue', 'thêm vào hàng / lấy ra khỏi hàng')],
  dau: `/**
 * jobs: { id: string, pages: number }[] (front of the queue first), quantum: number
 * returns the ids in the order the jobs finish
 */
function printOrder(jobs, quantum) {
  // Write your solution here
  return jobs.map(function (j) { return j.id; });
}
`,
  giai: '// Reference solution — simulate the queue with an array + head index (O(1) per turn).\n' + nguon(printOrder),
  cases: [
    { args: [[{ id: 'thesis', pages: 7 }, { id: 'form', pages: 2 }, { id: 'slides', pages: 4 }], 3], moTa: ['The 2-page form finishes first', 'Tờ đơn 2 trang in xong trước'] },
    { args: [[{ id: 'a', pages: 3 }, { id: 'b', pages: 3 }], 3], moTa: ['Exactly quantum pages ⇒ finishes in its first turn', 'Đúng quantum trang ⇒ xong ngay lượt đầu'] },
    { args: [[], 5], an: true },
    { args: [[{ id: 'x', pages: 10 }], 1], an: true },
    { args: [[{ id: 'p1', pages: 5 }, { id: 'p2', pages: 1 }, { id: 'p3', pages: 9 }, { id: 'p4', pages: 5 }, { id: 'p5', pages: 2 }], 2], an: true },
    { args: [[{ id: 'big', pages: 100 }, { id: 'small', pages: 1 }], 1000], an: true, moTa: ['Huge quantum ⇒ plain FIFO', 'Quantum rất lớn ⇒ FIFO thường'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 jobs, ~10⁶ turns (rebuilding the array every turn is far too slow)', 'Hiệu năng: 100 000 lệnh in, ~10⁶ lượt (dựng lại mảng mỗi lượt là quá chậm)'],
    than: 'var jobs = []; for (var i = 0; i < 100000; i++) jobs.push({ id: "J" + i, pages: 1 + R(200) }); var r = printOrder(jobs, 10), s = 0; for (var j = 0; j < r.length; j += 997) s = (s * 31 + Number(r[j].slice(1))) % 1000000007; return { finished: r.length, first: r.slice(0, 3), last: r[r.length - 1], sample: s, inputUntouched: jobs[0].pages + jobs[99999].pages };',
  }],
  saiMau: [
    { ten: ['q = q.slice(1).concat(...) every turn', 'q = q.slice(1).concat(...) mỗi lượt'], chiHieuNang: true, ma: 'function printOrder(jobs, quantum) {\n  var q = jobs.map(function (j) { return [j.id, j.pages]; }), done = [];\n  while (q.length) { var j = q[0]; q = q.slice(1); if (j[1] <= quantum) done.push(j[0]); else q = q.concat([[j[0], j[1] - quantum]]); }\n  return done;\n}\n' },
    { ten: ['Unfinished job goes back to the FRONT', 'Lệnh chưa xong quay lại ĐẦU hàng'], ma: 'function printOrder(jobs, quantum) {\n  var q = jobs.map(function (j) { return [j.id, j.pages]; }), done = [];\n  while (q.length) { var j = q.shift(); if (j[1] <= quantum) done.push(j[0]); else q.unshift([j[0], j[1] - quantum]); }\n  return done;\n}\n' },
  ],
});

/* ── 3. Hai deque đơn điệu: biên độ nhiệt (max − min) của mọi cửa sổ k phút ── */
function windowSwing(temps, k) {
  var out = [];
  if (k > temps.length) return out;
  var mx = [], hx = 0; // indexes, temps DECREASING from head ⇒ temps[mx[hx]] is the window max
  var mn = [], hn = 0; // indexes, temps INCREASING from head ⇒ temps[mn[hn]] is the window min
  for (var i = 0; i < temps.length; i++) {
    while (mx.length > hx && temps[mx[mx.length - 1]] <= temps[i]) mx.pop(); // smaller & older can never be the max again
    mx.push(i);
    while (mn.length > hn && temps[mn[mn.length - 1]] >= temps[i]) mn.pop(); // larger & older can never be the min again
    mn.push(i);
    if (mx[hx] <= i - k) hx++; // the front fell out of the window [i-k+1, i]
    if (mn[hn] <= i - k) hn++;
    if (i >= k - 1) out.push(temps[mx[hx]] - temps[mn[hn]]);
  }
  return out;
}
const D3 = bai({
  ten: 'Server room sensor: temperature swing in every k-minute window', kho: 'HARD', phut: 30, ham: 'windowSwing', kieu: '(int[] temps, int k) -> int[]',
  en: `<p>A sensor in the server room of the Hoa Lac campus logs one temperature per minute: <code>temps[i]</code> (tenths of a degree, integers). A swing — max minus min — larger than 30 inside any 10-minute window suggests the air conditioner is cycling badly, so the facility team wants the swing of <b>every</b> window of <code>k</code> consecutive minutes.</p>
<p>Write <code>windowSwing(temps, k)</code> returning an array of length <code>n − k + 1</code> whose element <code>i</code> is <code>max(temps[i..i+k−1]) − min(temps[i..i+k−1])</code>. If <code>k &gt; n</code> return <code>[]</code>.</p>`,
  vi: `<p>Cảm biến trong phòng máy chủ cơ sở Hoà Lạc ghi mỗi phút một nhiệt độ: <code>temps[i]</code> (phần mười độ, số nguyên). Biên độ — max trừ min — lớn hơn 30 trong bất kỳ cửa sổ 10 phút nào cho thấy điều hoà bật tắt thất thường, nên đội cơ sở vật chất muốn biên độ của <b>mọi</b> cửa sổ <code>k</code> phút liên tiếp.</p>
<p>Viết <code>windowSwing(temps, k)</code> trả về mảng độ dài <code>n − k + 1</code> mà phần tử <code>i</code> là <code>max(temps[i..i+k−1]) − min(temps[i..i+k−1])</code>. Nếu <code>k &gt; n</code> trả <code>[]</code>.</p>`,
  dauVao: ['temps — array of integers (may be negative); k ≥ 1.', 'temps — mảng số nguyên (có thể âm); k ≥ 1.'],
  dauRa: ['number[] of length max(0, n − k + 1).', 'number[] độ dài max(0, n − k + 1).'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 1 ≤ k ≤ 200 000; −10⁶ ≤ temps[i] ≤ 10⁶.', '0 ≤ n ≤ 200 000; 1 ≤ k ≤ 200 000; −10⁶ ≤ temps[i] ≤ 10⁶.'], ['Target: O(n), independent of k.', 'Mục tiêu: O(n), không phụ thuộc k.']],
  goiY: [
    ['Max and min are two independent questions. Solve "max of every window" in O(n) first — then do the mirror image for the min.', 'Max và min là hai câu hỏi độc lập. Giải "max của mọi cửa sổ" trong O(n) trước — rồi làm bản đối xứng cho min.'],
    ['For the max keep a deque of INDEXES whose temperatures decrease from front to back: before pushing i, pop from the back everything ≤ temps[i]; drop the front when its index leaves the window. The front is the max. Store indexes, not values — you need them to know when an element expires.', 'Cho max, giữ một deque CHỈ SỐ mà nhiệt độ giảm dần từ đầu về cuối: trước khi đẩy i, lấy ra từ cuối mọi phần tử ≤ temps[i]; bỏ phần tử đầu khi chỉ số của nó rời cửa sổ. Phần tử đầu là max. Lưu chỉ số, không lưu giá trị — cần chúng để biết khi nào phần tử hết hạn.'],
  ],
  loi: [
    ['Off-by-one when expiring: the window ending at i is <code>[i − k + 1, i]</code>, so the front must go when its index is <code>≤ i − k</code>. Using <code>&lt; i − k</code> silently computes windows of size k + 1.', 'Lệch một khi cho hết hạn: cửa sổ kết thúc ở i là <code>[i − k + 1, i]</code>, nên phần tử đầu phải ra khi chỉ số <code>≤ i − k</code>. Dùng <code>&lt; i − k</code> là âm thầm tính cửa sổ cỡ k + 1.'],
    ['<code>Math.max(...temps.slice(i, i + k))</code> per window: O(n·k) = 10¹⁰ for n = 2·10⁵, k = 10⁵ (and the spread can overflow the call stack).', '<code>Math.max(...temps.slice(i, i + k))</code> cho mỗi cửa sổ: O(n·k) = 10¹⁰ với n = 2·10⁵, k = 10⁵ (và spread còn có thể tràn call stack).'],
    ['Using <code>shift()</code> to drop the front on a deque of 10⁵ elements: depending on the engine each shift can cost O(length). A head index is always O(1).', 'Dùng <code>shift()</code> để bỏ phần tử đầu trên deque 10⁵ phần tử: tuỳ engine mỗi lần shift có thể tốn O(độ dài). Chỉ số head luôn O(1).'],
  ],
  gt: ['In the max deque an element is removed from the back as soon as a newer element is at least as warm — it can never be the maximum of any window that still contains the newer one. What remains is decreasing, so the front is the max of the current window once expired fronts are dropped. The min deque is the mirror image. Every index enters and leaves each deque at most once ⇒ O(n) total no matter how large k is, O(k) live memory. The brute force recomputes every window: O(n·k).', 'Trong deque max, một phần tử bị lấy ra từ cuối ngay khi có phần tử mới hơn ấm ít nhất bằng nó — nó không bao giờ còn là max của cửa sổ nào vẫn chứa phần tử mới. Phần còn lại giảm dần, nên phần tử đầu là max của cửa sổ hiện tại sau khi bỏ những phần tử đầu đã hết hạn. Deque min là bản đối xứng. Mỗi chỉ số vào và ra mỗi deque tối đa một lần ⇒ tổng O(n) bất kể k lớn bao nhiêu, O(k) bộ nhớ đang dùng. Vét cạn tính lại từng cửa sổ: O(n·k).'],
  kn: ['monotonic deque', 'sliding window maximum/minimum'],
  tns: [tn('deque (double-ended queue)', 'hàng đợi hai đầu'), tn('monotonic deque', 'deque đơn điệu', 'giá trị luôn tăng hoặc giảm từ đầu về cuối.'), tn('expire', 'hết hạn (rời cửa sổ)'), tn('swing / range', 'biên độ (max − min)')],
  dau: `/**
 * temps: number[], k: number
 * returns max - min of every window of k consecutive values
 */
function windowSwing(temps, k) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — two monotonic deques of indexes (max: decreasing, min: increasing), O(n).\n' + nguon(windowSwing),
  cases: [
    { args: [[250, 262, 241, 270, 255, 258], 3], moTa: ['Windows of 3 minutes', 'Cửa sổ 3 phút'] },
    { args: [[5, 5, 5, 5], 2], moTa: ['Constant temperature ⇒ swing 0', 'Nhiệt độ không đổi ⇒ biên độ 0'] },
    { args: [[1, 2, 3], 5], moTa: ['k > n ⇒ []', 'k > n ⇒ []'] },
    { args: [[], 1], an: true },
    { args: [[7, -3, 4], 1], an: true, moTa: ['k = 1 ⇒ every swing is 0', 'k = 1 ⇒ mọi biên độ là 0'] },
    { args: [[1, 9, 2, 8, 3, 7, 4, 6, 5], 4], an: true },
    { args: [[10, 1, 1, 1, 1, 10], 3], an: true, moTa: ['The old max must expire on time', 'Max cũ phải hết hạn đúng lúc'] },
    { args: [[-5, -1, -9, -2], 4], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 200 000, k = 100 000 (recomputing each window is O(n·k) = 10¹⁰)', 'Hiệu năng: n = 200 000, k = 100 000 (tính lại từng cửa sổ là O(n·k) = 10¹⁰)'],
    than: 'var n = 200000, a = new Array(n), x = 0; for (var i = 0; i < n; i++) { x += R(21) - 10; a[i] = x; } var r = windowSwing(a, 100000), s = 0, m = 0; for (var j = 0; j < r.length; j++) { s += r[j]; if (r[j] > m) m = r[j]; } return { windows: r.length, sum: s, maxSwing: m, first: r[0], last: r[r.length - 1] };',
  }],
  saiMau: [
    { ten: ['O(n·k): recompute max and min of every window', 'O(n·k): tính lại max và min từng cửa sổ'], chiHieuNang: true, ma: 'function windowSwing(temps, k) {\n  var out = [];\n  for (var i = 0; i + k <= temps.length; i++) { var a = temps[i], b = temps[i]; for (var j = i; j < i + k; j++) { if (temps[j] > a) a = temps[j]; if (temps[j] < b) b = temps[j]; } out.push(a - b); }\n  return out;\n}\n' },
    { ten: ['Expires with < i − k (windows of size k + 1)', 'Hết hạn với < i − k (cửa sổ cỡ k + 1)'], ma: 'function windowSwing(temps, k) {\n  var out = [], mx = [], mn = [], hx = 0, hn = 0;\n  if (k > temps.length) return out;\n  for (var i = 0; i < temps.length; i++) {\n    while (mx.length > hx && temps[mx[mx.length - 1]] <= temps[i]) mx.pop(); mx.push(i);\n    while (mn.length > hn && temps[mn[mn.length - 1]] >= temps[i]) mn.pop(); mn.push(i);\n    if (mx[hx] < i - k) hx++; if (mn[hn] < i - k) hn++;\n    if (i >= k - 1) out.push(temps[mx[hx]] - temps[mn[hn]]);\n  }\n  return out;\n}\n' },
  ],
});

/* ════ Đợt 2 (07/12/2026): thêm 3 đề — mô phỏng vòng tròn bằng queue, DP + deque max cửa sổ, deque đơn điệu trên tổng tiền tố có số âm ════ */
const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 4. Queue vòng: đếm k − 1 người chuyển ra sau, người thứ k rời vòng ── */
function eliminationOrder(n, k) {
  const q = [];
  for (let i = 1; i <= n; i++) q.push(i);
  let head = 0;                                // q[head..] is the circle, in counting order (no O(n) shift())
  const out = [];
  while (head < q.length) {
    const size = q.length - head;
    const skip = (k - 1) % size;               // passing the ball around a full circle changes nothing
    for (let s = 0; s < skip; s++) q.push(q[head++]); // the first k − 1 players go to the back of the queue
    out.push(q[head++]);                       // the k-th leaves
  }
  return out;
}
const D4 = bai({
  ten: 'Orientation game: the order players leave the circle', kho: 'EASY', phut: 15, ham: 'eliminationOrder',
  kieu: '(int n, int k) -> int[]',
  en: `<p>In an orientation-week ice-breaker, <code>n</code> freshmen numbered <code>1 … n</code> stand in a circle. Counting starts at player 1: players count 1, 2, …, and the player who says <code>k</code> leaves the circle; counting restarts at 1 with the next player. This repeats until everyone has left.</p>
<p>Write <code>eliminationOrder(n, k)</code> returning the players in the order they leave. (The classic Josephus problem, simulated with a queue.)</p>`,
  vi: `<p>Trong một trò làm quen tuần định hướng, <code>n</code> tân sinh viên đánh số <code>1 … n</code> đứng thành vòng tròn. Bắt đầu đếm từ người số 1: mọi người đếm 1, 2, …, và người nói <code>k</code> rời vòng; việc đếm bắt đầu lại từ 1 với người kế tiếp. Lặp lại tới khi mọi người đều rời vòng.</p>
<p>Viết <code>eliminationOrder(n, k)</code> trả về thứ tự rời vòng của các người chơi. (Bài Josephus kinh điển, mô phỏng bằng queue.)</p>`,
  dauVao: ['n — number of players; k — the count, k ≥ 1.', 'n — số người chơi; k — số đếm, k ≥ 1.'],
  dauRa: ['number[] — the players in leaving order.', 'number[] — các người chơi theo thứ tự rời vòng.'],
  rangBuoc: [['0 ≤ n ≤ 2000; 1 ≤ k ≤ 10⁹.', '0 ≤ n ≤ 2000; 1 ≤ k ≤ 10⁹.'], ['Target: O(n²) at most — reduce k modulo the circle size, do not count to 10⁹.', 'Mục tiêu: tối đa O(n²) — rút gọn k theo modulo cỡ vòng, đừng đếm tới 10⁹.']],
  goiY: [
    ['A queue is a circle you can rotate: "player says a number but stays" = take from the front, put at the back.', 'Queue là một vòng tròn xoay được: "người chơi đếm nhưng vẫn ở lại" = lấy ở đầu, đặt vào cuối.'],
    ['Rotate k − 1 players, then remove the front one. With k up to 10⁹, rotating a full circle changes nothing: rotate <code>(k − 1) % size</code> times.', 'Xoay k − 1 người, rồi loại người ở đầu. Với k tới 10⁹, xoay đủ một vòng không đổi gì: chỉ xoay <code>(k − 1) % size</code> lần.'],
  ],
  loi: [
    ['Rotating k times instead of k − 1: the (k+1)-th player leaves.', 'Xoay k lần thay vì k − 1: người thứ k+1 bị loại.'],
    ['Counting all the way to k when k = 10⁹: billions of steps per elimination.', 'Đếm tới k khi k = 10⁹: hàng tỉ bước cho mỗi lần loại.'],
    ['Restarting the count from player 1 after each elimination instead of from the next player.', 'Bắt đầu đếm lại từ người số 1 sau mỗi lần loại thay vì từ người kế tiếp.'],
  ],
  gt: ['The queue always lists the circle starting from the player who will say "1". Moving the first (k − 1) mod size players to the back and dequeuing the next one is exactly one round of the game, and leaves the queue starting at the next player. With a head index instead of <code>shift()</code>, each round costs O(k mod size) ≤ O(n): O(n²) total, O(n²) array growth bounded by the rotations (fine for n ≤ 2000). The closed-form Josephus recurrence gives only the LAST survivor, not the full order.', 'Queue luôn liệt kê vòng tròn bắt đầu từ người sẽ nói "1". Chuyển (k − 1) mod size người đầu ra cuối rồi lấy người kế ra chính là một lượt chơi, và để queue bắt đầu ở người kế tiếp. Dùng chỉ số đầu thay vì <code>shift()</code>, mỗi lượt tốn O(k mod size) ≤ O(n): tổng O(n²), mảng lớn thêm theo số lần xoay (ổn với n ≤ 2000). Công thức truy hồi Josephus chỉ cho người sống sót CUỐI CÙNG, không cho cả thứ tự.'],
  kn: ['queue', 'simulation', 'Josephus problem'],
  tns: [tn('queue', 'hàng đợi'), tn('rotation', 'phép xoay vòng'), tn('Josephus problem', 'bài toán Josephus')],
  dau: `/**
 * n: number of players (1..n in a circle), k: every k-th player leaves
 * returns the players in leaving order
 */
function eliminationOrder(n, k) {
  // Write your solution here
  const out = [];
  for (let i = k; i <= n; i += k) out.push(i);
  return out;
}
`,
  giai: '// Reference solution — a queue as the circle; rotate (k − 1) mod size, then dequeue.\n' + nguon(eliminationOrder),
  viDu: vd('eliminationOrder', eliminationOrder,
    [[7, 3], '3 and 6 leave in the first lap; counting continues from 7: 7, 1, 2 ⇒ 2 leaves, …', '3 và 6 rời vòng ở lượt đầu; đếm tiếp từ 7: 7, 1, 2 ⇒ 2 rời vòng, …'],
    [[4, 1], 'k = 1: players leave in their own order.', 'k = 1: người chơi rời vòng theo đúng thứ tự.']),
  cases: [
    { args: [7, 3] },
    { args: [4, 1] },
    { args: [0, 5], moTa: ['Nobody plays', 'Không ai chơi'] },
    { args: [1, 1000000000], an: true },
    { args: [5, 2], an: true },
    { args: [6, 6], an: true },
    { args: [10, 1000000000], an: true, moTa: ['Huge k', 'k rất lớn'] },
    { args: [2000, 7], an: true, moTa: ['2 000 players', '2 000 người chơi'] },
  ],
  saiMau: [
    { ten: ['Rotates k times instead of k − 1', 'Xoay k lần thay vì k − 1'], ma: 'function eliminationOrder(n, k) {\n  var q = [], out = []; for (var i = 1; i <= n; i++) q.push(i);\n  while (q.length) { var s = k % q.length; for (var t = 0; t < s; t++) q.push(q.shift()); out.push(q.shift()); }\n  return out;\n}\n' },
    { ten: ['Restarts counting at player 1 every time', 'Mỗi lần đều đếm lại từ người số 1'], ma: 'function eliminationOrder(n, k) {\n  var q = [], out = []; for (var i = 1; i <= n; i++) q.push(i);\n  while (q.length) { var idx = (k - 1) % q.length; out.push(q.splice(idx, 1)[0]); }\n  return out;\n}\n' },
  ],
});

/* ── 5. DP + deque giữ max của k giá trị dp trước ── */
function bestJumpScore(points, k) {
  const n = points.length;
  const dp = new Array(n);
  dp[0] = points[0];
  const dq = [0];                 // indices with DECREASING dp; dq[head] is the best reachable predecessor
  let head = 0;
  for (let i = 1; i < n; i++) {
    if (dq[head] < i - k) head++;                // the best one is now too far behind
    dp[i] = points[i] + dp[dq[head]];
    while (dq.length > head && dp[dq[dq.length - 1]] <= dp[i]) dq.pop(); // dominated: older AND not better
    dq.push(i);
  }
  return dp[n - 1];
}
const D5 = bai({
  ten: 'Stepping-stone path in the park: collect the most points jumping at most k stones', kho: 'MEDIUM', phut: 30, ham: 'bestJumpScore',
  kieu: '(int[] points, int k) -> long',
  en: `<p>A team-building game in the park uses a line of stepping stones; landing on stone <code>i</code> adds <code>points[i]</code> to your score (some stones are traps with negative points). You start on stone 0 (its points count), must finish on the last stone, and each jump moves you forward by <b>1 to <code>k</code></b> stones.</p>
<p>Write <code>bestJumpScore(points, k)</code> returning the maximum possible score. (Same idea as LeetCode "Jump Game VI".)</p>`,
  vi: `<p>Một trò chơi gắn kết đội trong công viên dùng một hàng đá bước; đáp xuống đá <code>i</code> cộng <code>points[i]</code> vào điểm (một số đá là bẫy với điểm âm). Bạn bắt đầu ở đá 0 (điểm của nó được tính), phải kết thúc ở đá cuối, và mỗi lần nhảy tiến <b>1 tới <code>k</code></b> viên.</p>
<p>Viết <code>bestJumpScore(points, k)</code> trả về điểm lớn nhất có thể. (Cùng ý với "Jump Game VI" trên LeetCode.)</p>`,
  dauVao: ['points — array of integers (n ≥ 1); k — integer ≥ 1.', 'points — mảng số nguyên (n ≥ 1); k — số nguyên ≥ 1.'],
  dauRa: ['number — the best total score (up to ~2·10⁹ in absolute value: long in Java).', 'number — tổng điểm tốt nhất (trị tuyệt đối tới ~2·10⁹: Java dùng long).'],
  rangBuoc: [['1 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ n; |points[i]| ≤ 10⁴.', '1 ≤ n ≤ 2·10⁵; 1 ≤ k ≤ n; |points[i]| ≤ 10⁴.'], ['Target: O(n). The plain DP that scans the previous k stones is O(n · k).', 'Mục tiêu: O(n). DP thường quét k viên trước đó là O(n · k).']],
  goiY: [
    ['DP: <code>dp[i] = points[i] + max(dp[i − k], …, dp[i − 1])</code>. Greedily jumping to the best-looking stone does not work.', 'DP: <code>dp[i] = points[i] + max(dp[i − k], …, dp[i − 1])</code>. Nhảy tham lam tới viên trông tốt nhất thì không đúng.'],
    ['The max over the last k dp values is a sliding-window maximum — keep a deque of indices with decreasing dp (lesson 3.2).', 'Max trên k giá trị dp gần nhất là bài max cửa sổ trượt — giữ một deque các chỉ số có dp giảm dần (bài 3.2).'],
    ['Before using the front, drop it if it is more than k stones behind; after computing dp[i], pop from the back every index whose dp is ≤ dp[i].', 'Trước khi dùng phần tử đầu, bỏ nó nếu đã cách quá k viên; sau khi tính dp[i], pop từ cuối mọi chỉ số có dp ≤ dp[i].'],
  ],
  loi: [
    ['Greedy: jump to the stone with the most points within reach — a big stone can sit right behind a trap you are then forced onto.', 'Tham lam: nhảy tới viên nhiều điểm nhất trong tầm — một viên điểm cao có thể nằm ngay sau một cái bẫy mà bạn buộc phải đáp xuống.'],
    ['Skipping negative stones "for free": you must land somewhere every ≤ k stones, and stone 0 and the last stone always count.', 'Bỏ qua đá âm "miễn phí": cứ tối đa k viên bạn phải đáp một lần, và đá 0 với đá cuối luôn được tính.'],
    ['Scanning the last k dp values for every stone: O(n · k) = 2·10¹⁰ ⇒ times out.', 'Quét k giá trị dp gần nhất cho mỗi viên: O(n · k) = 2·10¹⁰ ⇒ hết giờ.'],
  ],
  gt: ['Every path to stone i comes from one of the k previous stones, so dp[i] = points[i] + max of those dp values is optimal by induction. The deque holds candidates in index order with strictly decreasing dp: an index that is older and not better than a newer one can never be the maximum again, so it is removed for good. Each index enters and leaves the deque once: O(n) time, O(n) memory (O(k) for the deque).', 'Mọi đường tới đá i đều đến từ một trong k viên trước, nên dp[i] = points[i] + max các giá trị dp đó là tối ưu theo quy nạp. Deque giữ các ứng viên theo thứ tự chỉ số với dp giảm ngặt: một chỉ số cũ hơn mà không tốt hơn chỉ số mới sẽ không bao giờ là max nữa, nên bị loại vĩnh viễn. Mỗi chỉ số vào và ra deque một lần: O(n) thời gian, O(n) bộ nhớ (O(k) cho deque).'],
  kn: ['dynamic programming', 'monotonic deque', 'sliding window maximum'],
  tns: [tn('monotonic deque', 'hàng đợi hai đầu đơn điệu'), tn('sliding window maximum', 'max cửa sổ trượt'), tn('dominated candidate', 'ứng viên bị lấn át')],
  dau: `/**
 * points: number[], k: max jump length
 * returns the best score from stone 0 to the last stone
 */
function bestJumpScore(points, k) {
  // Write your solution here
  return points.reduce((a, b) => a + b, 0);
}
`,
  giai: '// Reference solution — dp with a monotonic deque over the last k dp values.\n' + nguon(bestJumpScore),
  viDu: vd('bestJumpScore', bestJumpScore,
    [[[10, -5, -2, 4, 0, 3], 3], '0 → 3 → 5 (or via 4): 10 + 4 + 0 + 3 = 17; the traps −5 and −2 are jumped over.', '0 → 3 → 5 (hoặc qua 4): 10 + 4 + 0 + 3 = 17; nhảy qua bẫy −5 và −2.'],
    [[[1, -10, -1, -10, 5], 2], 'You must land on a trap: 1 → 2 → 4 gives 1 − 1 + 5 = 5.', 'Bắt buộc đáp xuống một bẫy: 1 → 2 → 4 cho 1 − 1 + 5 = 5.']),
  cases: [
    { args: [[10, -5, -2, 4, 0, 3], 3] },
    { args: [[1, -10, -1, -10, 5], 2] },
    { args: [[-7], 3], moTa: ['One stone', 'Một viên đá'] },
    { args: [[1, 2, 3, 4], 1], an: true, moTa: ['k = 1: every stone', 'k = 1: mọi viên đá'] },
    { args: [[5, -100, -100, -100, 5], 4], an: true },
    { args: [[0, 9, -1, -1, -1, 9, 0], 2], an: true, moTa: ['Greedy picks the wrong stone', 'Tham lam chọn sai viên'] },
    { args: [[-1, -2, -3, -4, -5], 5], an: true },
    { args: [[3, -1, -1, -1, -1, 3, -1, 3], 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 stones, k = 100 000 (scanning the last k values times out)', 'Hiệu năng: 200 000 viên đá, k = 100 000 (quét k giá trị gần nhất thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(20001) - 10000; return [bestJumpScore(a, 100000), bestJumpScore(a, 3)];',
  }],
  saiMau: [
    { ten: ['Plain DP scanning k predecessors, O(n·k)', 'DP thường quét k viên trước, O(n·k)'], chiHieuNang: true, ma: 'function bestJumpScore(points, k) {\n  var dp = [points[0]];\n  for (var i = 1; i < points.length; i++) { var m = -Infinity; for (var j = Math.max(0, i - k); j < i; j++) if (dp[j] > m) m = dp[j]; dp.push(points[i] + m); }\n  return dp[points.length - 1];\n}\n' },
    { ten: ['Greedy: jump to the best stone in reach', 'Tham lam: nhảy tới viên tốt nhất trong tầm'], ma: 'function bestJumpScore(points, k) {\n  var i = 0, s = points[0], n = points.length;\n  while (i < n - 1) { if (i + k >= n - 1) { s += points[n - 1]; break; } var b = i + 1; for (var j = i + 1; j <= i + k; j++) if (points[j] > points[b]) b = j; s += points[b]; i = b; }\n  return s;\n}\n' },
  ],
});

/* ── 6. Tổng tiền tố + deque tăng dần (có số âm nên không dùng được cửa sổ hai con trỏ) ── */
function shortestGoalStretch(net, goal) {
  const n = net.length;
  const pre = new Array(n + 1);
  pre[0] = 0;
  for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + net[i];
  let best = Infinity;
  const dq = [];   // candidate start indices with INCREASING prefix sums
  let head = 0;
  for (let j = 0; j <= n; j++) {
    // the oldest start that already reaches the goal will never give a shorter stretch later: use it and drop it
    while (dq.length > head && pre[j] - pre[dq[head]] >= goal) { best = Math.min(best, j - dq[head]); head++; }
    // a start with a prefix sum ≥ pre[j] is worse than j (larger sum to subtract AND further left): drop it
    while (dq.length > head && pre[dq[dq.length - 1]] >= pre[j]) dq.pop();
    dq.push(j);
  }
  return best === Infinity ? -1 : best;
}
const D6 = bai({
  ten: 'Fundraiser ledger with refunds: the shortest run of days that reached the goal', kho: 'HARD', phut: 40, ham: 'shortestGoalStretch',
  kieu: '(int[] net, int goal) -> int',
  en: `<p>The fundraiser's ledger lists the <b>net</b> money of each day in <code>net</code> — negative on days with refunds. For the thank-you post, the organisers want the <b>shortest run of consecutive days</b> whose net total is <b>at least</b> <code>goal</code>.</p>
<p>Write <code>shortestGoalStretch(net, goal)</code> returning that length, or <code>-1</code> if no run reaches the goal. Because of the negative days the usual two-pointer window does not work. (Same idea as LeetCode "Shortest Subarray with Sum at Least K".)</p>`,
  vi: `<p>Sổ quỹ của đợt gây quỹ ghi số tiền <b>ròng</b> mỗi ngày vào <code>net</code> — âm vào ngày có hoàn tiền. Để viết bài cảm ơn, ban tổ chức muốn tìm <b>đoạn ngày liên tiếp ngắn nhất</b> có tổng ròng <b>ít nhất</b> bằng <code>goal</code>.</p>
<p>Viết <code>shortestGoalStretch(net, goal)</code> trả về độ dài đó, hoặc <code>-1</code> nếu không đoạn nào đạt. Vì có ngày âm nên cửa sổ hai con trỏ thông thường không dùng được. (Cùng ý với "Shortest Subarray with Sum at Least K" trên LeetCode.)</p>`,
  dauVao: ['net — array of integers (may be negative); goal — integer ≥ 1.', 'net — mảng số nguyên (có thể âm); goal — số nguyên ≥ 1.'],
  dauRa: ['number — the shortest length, or −1.', 'number — độ dài ngắn nhất, hoặc −1.'],
  rangBuoc: [['0 ≤ n ≤ 10⁵; |net[i]| ≤ 10⁵; 1 ≤ goal ≤ 10⁹.', '0 ≤ n ≤ 10⁵; |net[i]| ≤ 10⁵; 1 ≤ goal ≤ 10⁹.'], ['Target: O(n). Checking every start/end pair with prefix sums is O(n²).', 'Mục tiêu: O(n). Kiểm mọi cặp đầu/cuối với tổng tiền tố là O(n²).']],
  goiY: [
    ['With prefix sums P, a run (i, j] works when <code>P[j] − P[i] ≥ goal</code>. For each end j you want the LATEST start i with a small enough P[i].', 'Với tổng tiền tố P, đoạn (i, j] đạt khi <code>P[j] − P[i] ≥ goal</code>. Với mỗi đầu cuối j, bạn cần điểm đầu i GẦN NHẤT có P[i] đủ nhỏ.'],
    ['Two pruning rules give a deque of starts with increasing P: (1) if a later start has P ≤ an earlier one, the earlier is useless; (2) once a start has been matched with some j, later j\'s can only be longer — drop it from the front.', 'Hai luật tỉa cho ra một deque các điểm đầu với P tăng dần: (1) nếu một điểm đầu sau có P ≤ một điểm đầu trước, điểm trước vô dụng; (2) khi một điểm đầu đã khớp với j nào đó, các j sau chỉ dài hơn — bỏ nó khỏi đầu deque.'],
    ['For each j: pop from the front while <code>P[j] − P[front] ≥ goal</code> (recording lengths), pop from the back while <code>P[back] ≥ P[j]</code>, then push j.', 'Với mỗi j: pop ở đầu khi <code>P[j] − P[front] ≥ goal</code> (ghi lại độ dài), pop ở cuối khi <code>P[back] ≥ P[j]</code>, rồi push j.'],
  ],
  loi: [
    ['The two-pointer window that shrinks while the sum is ≥ goal: with negative days, shrinking can INCREASE the sum, so it misses answers.', 'Cửa sổ hai con trỏ co lại khi tổng ≥ goal: với ngày âm, co lại có thể làm TĂNG tổng, nên bỏ sót đáp án.'],
    ['Forgetting the empty prefix P[0] = 0: runs starting at day 0 are never considered.', 'Quên tiền tố rỗng P[0] = 0: các đoạn bắt đầu từ ngày 0 không bao giờ được xét.'],
    ['Checking every pair: O(n²) = 5·10⁹ ⇒ times out.', 'Kiểm mọi cặp: O(n²) = 5·10⁹ ⇒ hết giờ.'],
  ],
  gt: ['Rule (1): if i₁ &lt; i₂ and P[i₁] ≥ P[i₂], any j that works with i₁ also works with i₂ and gives a shorter run — so i₁ can be discarded; the remaining starts have increasing P. Rule (2): if j works with the front start, later ends only make that run longer, so the front can be discarded after recording j − front. Each index is pushed and popped at most once: O(n) time, O(n) memory. The two-pointer window needs non-negative values precisely because it relies on monotone sums.', 'Luật (1): nếu i₁ &lt; i₂ và P[i₁] ≥ P[i₂], mọi j khớp với i₁ cũng khớp với i₂ và cho đoạn ngắn hơn — nên i₁ bị loại; các điểm đầu còn lại có P tăng dần. Luật (2): nếu j khớp với điểm đầu ở đầu deque, các đầu cuối sau chỉ làm đoạn đó dài hơn, nên bỏ nó sau khi ghi j − front. Mỗi chỉ số được push và pop tối đa một lần: O(n) thời gian, O(n) bộ nhớ. Cửa sổ hai con trỏ cần giá trị không âm chính vì nó dựa vào tổng đơn điệu.'],
  kn: ['monotonic deque', 'prefix sum', 'negative numbers'],
  tns: [tn('monotonic deque', 'hàng đợi hai đầu đơn điệu'), tn('prefix sum', 'tổng tiền tố'), tn('pruning', 'tỉa ứng viên')],
  dau: `/**
 * net: number[] (may be negative), goal: number
 * returns the length of the shortest run with sum >= goal, or -1
 */
function shortestGoalStretch(net, goal) {
  // Write your solution here
  let l = 0, s = 0, best = Infinity;
  for (let r = 0; r < net.length; r++) {
    s += net[r];
    while (s >= goal) { best = Math.min(best, r - l + 1); s -= net[l++]; }
  }
  return best === Infinity ? -1 : best;
}
`,
  giai: '// Reference solution — prefix sums + a deque of starts with increasing prefix sums.\n' + nguon(shortestGoalStretch),
  viDu: vd('shortestGoalStretch', shortestGoalStretch,
    [[[200, -300, 500, 100, -50, 400], 500], '[500] alone reaches 500 ⇒ 1.', 'Riêng [500] đã đạt 500 ⇒ 1.'],
    [[[84, -37, 32, 40, 95], 167], '[32, 40, 95] = 167 ⇒ 3; the window that starts at 84 would be longer.', '[32, 40, 95] = 167 ⇒ 3; cửa sổ bắt đầu từ 84 thì dài hơn.']),
  cases: [
    { args: [[200, -300, 500, 100, -50, 400], 500] },
    { args: [[84, -37, 32, 40, 95], 167] },
    { args: [[1, 2], 4], moTa: ['Never reached', 'Không bao giờ đạt'] },
    { args: [[], 1], an: true },
    { args: [[10], 10], an: true },
    { args: [[2, -1, 2], 3], an: true, moTa: ['Needs the whole ledger', 'Cần cả sổ'] },
    { args: [[-28, 81, -20, 28, -29], 89], an: true },
    { args: [[48, 99, 37, 4, -31], 140], an: true },
    { args: [[1, 1, -100, 1, 1, 1], 3], an: true, moTa: ['A refund splits the ledger', 'Một ngày hoàn tiền chia đôi sổ'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 days with refunds (checking every pair times out)', 'Hiệu năng: 100 000 ngày có hoàn tiền (kiểm mọi cặp thì hết giờ)'],
    than: 'var n = 100000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = R(1001) - 520; return [shortestGoalStretch(a, 5000000), shortestGoalStretch(a, 30000), shortestGoalStretch(a, 1000000000)];',
  }],
  saiMau: [
    { ten: ['Every pair with prefix sums, O(n²)', 'Mọi cặp với tổng tiền tố, O(n²)'], chiHieuNang: true, ma: 'function shortestGoalStretch(net, goal) {\n  var n = net.length, p = [0], best = Infinity;\n  for (var i = 0; i < n; i++) p.push(p[i] + net[i]);\n  for (var a = 0; a < n; a++) for (var b = a + 1; b <= n && b - a < best; b++) if (p[b] - p[a] >= goal) { best = b - a; break; }\n  return best === Infinity ? -1 : best;\n}\n' },
    { ten: ['Two-pointer window (assumes no negatives)', 'Cửa sổ hai con trỏ (giả định không có số âm)'], ma: 'function shortestGoalStretch(net, goal) {\n  var l = 0, s = 0, best = Infinity;\n  for (var r = 0; r < net.length; r++) { s += net[r]; while (s >= goal && l <= r) { best = Math.min(best, r - l + 1); s -= net[l++]; } }\n  return best === Infinity ? -1 : best;\n}\n' },
  ],
});

export default mod('dsa-3-2-queue', '3.2 Queue & deque: rate limits, round-robin, window extremes', [D1, D2, D3, D4, D5, D6]);
