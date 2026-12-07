/** Coding Interview Prep · 4.2 — Nhị phân khi mảng không sắp hẳn: nhận ra mảng xoay, phần tử mới nhất của bộ đệm vòng, phần tử lẻ cặp
 * (vị từ theo chẵn/lẻ), đếm theo khoảng trên mảng xoay, tìm trên "dãy núi" chỉ qua API đọc có hạn mức.
 * Đề tự soạn — không trùng LC 153/33/154/162 của bài. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 1. Mảng có phải là một mảng đã sắp bị xoay? (một lần quét) ── */
function isRotatedSorted(times) {
  const n = times.length;
  let drops = 0;
  for (let i = 0; i < n; i++) {
    // compare with the NEXT element in circular order: the last one is followed by the first
    if (times[i] > times[(i + 1) % n]) drops++;
    if (drops > 1) return false; // a sorted ring has at most one place where it "falls"
  }
  return true;
}
const X1 = bai({
  ten: 'Bus stop display: is the departure list just rotated, or scrambled?', kho: 'EASY', phut: 10, ham: 'isRotatedSorted',
  kieu: '(int[] times) -> bool',
  en: `<p>The LED board at the FPTU bus stop scrolls today's departure times (minutes after midnight), which are sorted in non-decreasing order — but the board may start showing from <b>any</b> position and wrap around. After a firmware glitch, the operator dumps what the board currently holds into <code>times</code>.</p>
<p>Write <code>isRotatedSorted(times)</code> returning <code>true</code> if <code>times</code> is a non-decreasing list rotated by some amount (including 0), and <code>false</code> if the order is scrambled. Equal times (two buses at 07:30) are allowed. An empty or one-element list is trivially fine.</p>`,
  vi: `<p>Bảng LED ở trạm xe buýt FPTU chạy chữ các giờ khởi hành hôm nay (số phút tính từ nửa đêm), vốn đã sắp không giảm — nhưng bảng có thể bắt đầu hiện từ <b>bất kỳ</b> vị trí nào rồi quay vòng. Sau một lần lỗi firmware, người vận hành xuất nội dung bảng đang giữ vào <code>times</code>.</p>
<p>Viết <code>isRotatedSorted(times)</code> trả <code>true</code> nếu <code>times</code> là một danh sách không giảm bị xoay đi một đoạn (kể cả 0), và <code>false</code> nếu thứ tự bị xáo trộn. Giờ trùng nhau (hai xe cùng 07:30) được phép. Danh sách rỗng hoặc một phần tử thì hiển nhiên đúng.</p>`,
  dauVao: ['times — array of integers.', 'times — mảng số nguyên.'],
  dauRa: ['boolean.', 'boolean.'],
  rangBuoc: [['0 ≤ times.length ≤ 10⁵; 0 ≤ times[i] ≤ 1439.', '0 ≤ times.length ≤ 10⁵; 0 ≤ times[i] ≤ 1439.'], ['Target: O(n) time, O(1) memory — no sorting.', 'Mục tiêu: O(n) thời gian, O(1) bộ nhớ — không sắp xếp.']],
  goiY: [
    ['Draw a sorted list on a circle. Walking once around the circle, how many times can the value go DOWN?', 'Vẽ một danh sách đã sắp lên một vòng tròn. Đi đúng một vòng, giá trị có thể GIẢM bao nhiêu lần?'],
    ['Count the "drops" <code>times[i] &gt; times[i + 1]</code> — and do not forget the pair (last, first), because the circle closes there.', 'Đếm số "lần rơi" <code>times[i] &gt; times[i + 1]</code> — và đừng quên cặp (cuối, đầu), vì vòng tròn khép lại ở đó.'],
  ],
  loi: [
    ['Skipping the wrap-around pair: <code>[20, 10, 30]</code> has one drop inside, but 30 → 20 is a second one ⇒ scrambled.', 'Bỏ qua cặp quay vòng: <code>[20, 10, 30]</code> chỉ có một lần rơi bên trong, nhưng 30 → 20 là lần thứ hai ⇒ bị xáo.'],
    ['Counting equal neighbours as drops (<code>&gt;=</code>): <code>[450, 450, 450]</code> is perfectly sorted.', 'Coi hai giá trị bằng nhau là một lần rơi (<code>&gt;=</code>): <code>[450, 450, 450]</code> hoàn toàn đã sắp.'],
    ['Trying every rotation and checking it: correct but O(n²).', 'Thử mọi phép xoay rồi kiểm từng cái: đúng nhưng O(n²).'],
  ],
  gt: ['A non-decreasing list written on a circle goes down at most once — at the seam where the largest value is followed by the smallest. Conversely, if the circular walk goes down at most once, starting right after that drop reads a non-decreasing list. So counting circular drops decides it in one pass: O(n) time, O(1) memory. This "find the single seam" view is exactly what the binary-search problems of this lesson exploit.', 'Một danh sách không giảm viết lên vòng tròn giảm tối đa một lần — ở mối nối nơi giá trị lớn nhất đứng trước giá trị nhỏ nhất. Ngược lại, nếu đi vòng mà giảm tối đa một lần thì bắt đầu ngay sau lần rơi đó sẽ đọc ra một danh sách không giảm. Vậy đếm số lần rơi theo vòng quyết định được trong một lượt: O(n) thời gian, O(1) bộ nhớ. Góc nhìn "tìm mối nối duy nhất" này chính là thứ các bài nhị phân của bài học khai thác.'],
  kn: ['rotated array', 'circular index'],
  tns: [tn('rotation', 'phép xoay'), tn('wrap-around', 'quay vòng', 'phần tử cuối nối với phần tử đầu.'), tn('non-decreasing', 'không giảm')],
  dau: `/**
 * times: number[]
 * returns true if times is a non-decreasing list rotated by some amount
 */
function isRotatedSorted(times) {
  // Write your solution here
  for (let i = 0; i + 1 < times.length; i++) if (times[i] > times[i + 1]) return false;
  return true;
}
`,
  giai: '// Reference solution — count the circular drops; a rotated sorted list has at most one.\n' + nguon(isRotatedSorted),
  viDu: vd('isRotatedSorted', isRotatedSorted,
    [[[900, 1020, 1200, 390, 450, 450, 600]], 'Starts at 15:00 and wraps to 06:30: one drop (1200 → 390), and 600 ≤ 900 at the seam.', 'Bắt đầu từ 15:00 rồi quay về 06:30: một lần rơi (1200 → 390), và 600 ≤ 900 ở mối nối.'],
    [[[20, 10, 30]], 'Drops 20 → 10 and 30 → 20 (wrap): scrambled.', 'Rơi 20 → 10 và 30 → 20 (quay vòng): bị xáo.']),
  cases: [
    { args: [[900, 1020, 1200, 390, 450, 450, 600]] },
    { args: [[20, 10, 30]] },
    { args: [[450, 450, 450]], moTa: ['All equal', 'Bằng nhau hết'] },
    { args: [[]], an: true },
    { args: [[7]], an: true },
    { args: [[1, 2, 3, 4]], an: true, moTa: ['Rotated by 0', 'Xoay 0'] },
    { args: [[3, 4, 1, 2, 2]], an: true },
    { args: [[3, 4, 1, 2, 5]], an: true },
    { args: [[2, 1]], an: true },
    { args: [[5, 5, 1, 5]], an: true },
    { args: [[5, 1, 5, 1]], an: true },
  ],
  saiMau: [
    { ten: ['Forgets the wrap-around pair', 'Quên cặp quay vòng'], ma: 'function isRotatedSorted(times) {\n  var d = 0;\n  for (var i = 0; i + 1 < times.length; i++) if (times[i] > times[i + 1]) d++;\n  return d <= 1;\n}\n' },
    { ten: ['Counts equal neighbours as drops', 'Coi giá trị bằng nhau là lần rơi'], ma: 'function isRotatedSorted(times) {\n  var n = times.length, d = 0;\n  for (var i = 0; i < n; i++) if (times[i] >= times[(i + 1) % n]) d++;\n  return d <= 1;\n}\n' },
  ],
});

/* ── 2. Bộ đệm vòng: chỉ số của bản ghi MỚI nhất ── */
function newestIndex(buf) {
  const n = buf.length;
  if (n === 0) return -1;
  // find the OLDEST entry (the minimum) with the lesson's template: compare with the right end
  let lo = 0, hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (buf[mid] > buf[hi]) lo = mid + 1; // the seam is to the right of mid
    else hi = mid;                         // mid..hi is sorted: the minimum is at mid or to its left
  }
  return (lo - 1 + n) % n; // the newest entry sits just before the oldest one (circularly)
}
const X2 = bai({
  ten: 'Ring-buffer log: the index of the newest entry', kho: 'MEDIUM', phut: 15, ham: 'newestIndex',
  // không khai kieu: kiểm hiệu năng gọi hàm hàng nghìn lần trên cùng mảng 2·10⁶ phần tử ⇒ tổng tham số > 24 triệu ký tự (giới hạn máy chấm đa ngôn ngữ)
  en: `<p>The Code Lab grader keeps the timestamps of its last <code>n</code> submissions in a fixed-size <b>ring buffer</b>: new entries overwrite the oldest slot and the write position moves on, wrapping around at the end. So <code>buf</code> is a strictly increasing sequence that has been rotated by an unknown amount.</p>
<p>The monitoring dashboard asks thousands of times per second "where is the newest entry?". Write <code>newestIndex(buf)</code> returning the index of the largest timestamp (−1 for an empty buffer) in O(log n).</p>`,
  vi: `<p>Máy chấm Code Lab giữ mốc thời gian của <code>n</code> lượt nộp gần nhất trong một <b>bộ đệm vòng</b> cố định: bản ghi mới đè lên ô cũ nhất và vị trí ghi tiến lên, tới cuối thì quay về đầu. Vậy <code>buf</code> là một dãy tăng ngặt bị xoay đi một đoạn không biết trước.</p>
<p>Bảng giám sát hỏi hàng nghìn lần mỗi giây "bản ghi mới nhất nằm ở đâu?". Viết <code>newestIndex(buf)</code> trả về chỉ số của mốc thời gian lớn nhất (−1 nếu bộ đệm rỗng) trong O(log n).</p>`,
  dauVao: ['buf — array of distinct integers: a strictly increasing sequence rotated by some amount.', 'buf — mảng số nguyên khác nhau: một dãy tăng ngặt bị xoay đi một đoạn.'],
  dauRa: ['number — index of the maximum, or −1.', 'number — chỉ số của phần tử lớn nhất, hoặc −1.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁶; the function is called thousands of times on the same buffer.', '0 ≤ n ≤ 2·10⁶; hàm bị gọi hàng nghìn lần trên cùng một bộ đệm.'], ['Target: O(log n) per call. A linear scan is O(n) per call.', 'Mục tiêu: O(log n) mỗi lần gọi. Quét tuyến tính là O(n) mỗi lần.']],
  goiY: [
    ['The newest entry is right before the oldest one (circularly). Finding the oldest = finding the minimum of a rotated array — the lesson\'s worked example.', 'Bản ghi mới nhất nằm ngay trước bản ghi cũ nhất (theo vòng). Tìm bản cũ nhất = tìm phần tử nhỏ nhất của mảng xoay — ví dụ giải mẫu của bài.'],
    ['Compare <code>buf[mid]</code> with <code>buf[hi]</code>: bigger ⇒ the seam is right of mid (<code>lo = mid + 1</code>); otherwise <code>hi = mid</code>. Loop while <code>lo &lt; hi</code>.', 'So <code>buf[mid]</code> với <code>buf[hi]</code>: lớn hơn ⇒ mối nối ở bên phải mid (<code>lo = mid + 1</code>); ngược lại <code>hi = mid</code>. Lặp khi <code>lo &lt; hi</code>.'],
    ['Answer <code>(lo - 1 + n) % n</code> — the <code>+ n</code> handles a buffer that is not rotated at all (oldest at 0 ⇒ newest at n − 1).', 'Đáp án <code>(lo - 1 + n) % n</code> — phần <code>+ n</code> lo trường hợp bộ đệm không hề xoay (cũ nhất ở 0 ⇒ mới nhất ở n − 1).'],
  ],
  loi: [
    ['A linear scan for the maximum: right, but O(n) per call — thousands of calls on 2·10⁶ entries time out.', 'Quét tuyến tính tìm max: đúng, nhưng O(n) mỗi lần gọi — hàng nghìn lần gọi trên 2·10⁶ phần tử thì hết giờ.'],
    ['Comparing <code>buf[mid]</code> with <code>buf[lo]</code>: when the buffer is not rotated both halves look "sorted" and the search walks the wrong way.', 'So <code>buf[mid]</code> với <code>buf[lo]</code>: khi bộ đệm không xoay, cả hai nửa trông đều "đã sắp" và việc tìm đi sai hướng.'],
    ['Returning <code>lo - 1</code> without the modulo: −1 for an unrotated buffer.', 'Trả <code>lo - 1</code> không lấy modulo: ra −1 với bộ đệm không xoay.'],
  ],
  gt: ['Everything left of the seam is larger than everything right of it, so "is <code>buf[mid] &gt; buf[hi]</code>?" is a monotone yes…yes/no…no predicate over mid — binary search finds the first "no", the oldest entry, in O(log n). The newest entry is the one just before it on the circle. Each call is O(log n) time and O(1) memory, so 8 000 calls on 2·10⁶ entries cost ~170 000 steps instead of ~10¹⁰.', 'Mọi phần tử bên trái mối nối lớn hơn mọi phần tử bên phải, nên câu hỏi "<code>buf[mid] &gt; buf[hi]</code>?" là vị từ đơn điệu có…có/không…không theo mid — nhị phân tìm ra "không" đầu tiên, bản ghi cũ nhất, trong O(log n). Bản ghi mới nhất là phần tử ngay trước nó trên vòng. Mỗi lần gọi O(log n) thời gian, O(1) bộ nhớ, nên 8 000 lần gọi trên 2·10⁶ phần tử tốn ~170 000 bước thay vì ~10¹⁰.'],
  kn: ['binary search', 'rotated array', 'ring buffer'],
  tns: [tn('ring buffer', 'bộ đệm vòng'), tn('seam / pivot', 'mối nối / điểm xoay'), tn('monotone predicate', 'vị từ đơn điệu')],
  dau: `/**
 * buf: number[] — a strictly increasing sequence, rotated
 * returns the index of the newest (largest) timestamp, or -1 if empty
 */
function newestIndex(buf) {
  // Write your solution here
  return buf.length - 1;
}
`,
  giai: '// Reference solution — binary search for the oldest entry (the minimum), the newest is just before it.\n' + nguon(newestIndex),
  viDu: vd('newestIndex', newestIndex,
    [[[1040, 1055, 1070, 1003, 1012, 1028]], 'Oldest 1003 is at index 3, so the newest (1070) is at index 2.', 'Cũ nhất 1003 ở chỉ số 3, nên mới nhất (1070) ở chỉ số 2.'],
    [[[5, 8, 13]], 'Not rotated: the newest is the last slot.', 'Không xoay: mới nhất ở ô cuối.']),
  cases: [
    { args: [[1040, 1055, 1070, 1003, 1012, 1028]] },
    { args: [[5, 8, 13]] },
    { args: [[]], moTa: ['Empty buffer', 'Bộ đệm rỗng'] },
    { args: [[99]], an: true },
    { args: [[13, 5, 8]], an: true },
    { args: [[8, 13, 5]], an: true },
    { args: [[2, 1]], an: true },
    { args: [[-30, -20, -10, -90, -80]], an: true, moTa: ['Negative values', 'Giá trị âm'] },
    { args: [[7, 8, 9, 10, 11, 12, 13, 1, 2, 3, 4, 5, 6]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 8 000 calls on 2 000 000-entry buffers (a linear scan per call times out)', 'Hiệu năng: 8 000 lần gọi trên bộ đệm 2 000 000 phần tử (quét tuyến tính mỗi lần thì hết giờ)'],
    than: 'var n = 2000000, base = new Array(n); for (var i = 0; i < n; i++) base[i] = 3 * i + R(3); var h = 0; for (var t = 0; t < 4; t++) { var k = 500000 + R(1000000), a = base.slice(k).concat(base.slice(0, k)); for (var j = 0; j < 2000; j++) h = (h * 31 + newestIndex(a)) % 1000000007; } return h;',
  }],
  saiMau: [
    { ten: ['Linear scan for the maximum', 'Quét tuyến tính tìm max'], chiHieuNang: true, ma: 'function newestIndex(buf) {\n  var b = -1;\n  for (var i = 0; i < buf.length; i++) if (b < 0 || buf[i] > buf[b]) b = i;\n  return b;\n}\n' },
    { ten: ['Returns lo − 1 without the modulo', 'Trả lo − 1 không lấy modulo'], ma: 'function newestIndex(buf) {\n  if (!buf.length) return -1;\n  var lo = 0, hi = buf.length - 1;\n  while (lo < hi) { var m = (lo + hi) >> 1; if (buf[m] > buf[hi]) lo = m + 1; else hi = m; }\n  return lo - 1;\n}\n' },
  ],
});

/* ── 3. Vị từ theo chẵn/lẻ: phần tử lẻ cặp trong mảng đã sắp ── */
function unreturnedKey(log) {
  // Before the lone key, every pair starts at an EVEN index; after it, pairs start at odd indices.
  let lo = 0, hi = log.length - 1;
  while (lo < hi) {
    let mid = (lo + hi) >> 1;
    if (mid % 2 === 1) mid--;                       // look at the pair that should start at an even index
    if (log[mid] === log[mid + 1]) lo = mid + 2;    // pair intact ⇒ the lone key is further right
    else hi = mid;                                  // pair broken ⇒ the lone key is at mid or to its left
  }
  return log[lo];
}
const X3 = bai({
  ten: 'Locker keys: the one key that was taken out and never brought back', kho: 'MEDIUM', phut: 20, ham: 'unreturnedKey',
  // không khai kieu: kiểm hiệu năng gọi hàm hàng nghìn lần trên cùng mảng 2·10⁶ phần tử ⇒ tổng tham số > 24 triệu ký tự (giới hạn máy chấm đa ngôn ngữ)
  en: `<p>The library logs every locker key movement, and the nightly report lists the locker numbers <b>sorted</b>: each locker appears twice (key out, key in) — except one locker whose key was never returned, which appears once. The report is huge and the security app queries it repeatedly.</p>
<p>Write <code>unreturnedKey(log)</code> returning that locker number in O(log n) time. (Same idea as LeetCode "Single Element in a Sorted Array".)</p>`,
  vi: `<p>Thư viện ghi lại mọi lượt mượn/trả chìa khoá tủ, và báo cáo mỗi đêm liệt kê số tủ đã <b>sắp xếp</b>: mỗi tủ xuất hiện hai lần (lấy chìa, trả chìa) — trừ một tủ có chìa chưa bao giờ được trả, chỉ xuất hiện một lần. Báo cáo rất lớn và ứng dụng an ninh truy vấn nó nhiều lần.</p>
<p>Viết <code>unreturnedKey(log)</code> trả về số tủ đó trong O(log n). (Cùng ý với "Single Element in a Sorted Array" trên LeetCode.)</p>`,
  dauVao: ['log — sorted array of integers, odd length; every value appears exactly twice except one.', 'log — mảng số nguyên đã sắp, độ dài lẻ; mọi giá trị xuất hiện đúng hai lần trừ một giá trị.'],
  dauRa: ['number — the value that appears once.', 'number — giá trị xuất hiện một lần.'],
  rangBuoc: [['1 ≤ log.length ≤ 2·10⁶ + 1; called thousands of times on the same report.', '1 ≤ log.length ≤ 2·10⁶ + 1; bị gọi hàng nghìn lần trên cùng một báo cáo.'], ['Target: O(log n) per call. XOR of everything is O(n) per call.', 'Mục tiêu: O(log n) mỗi lần gọi. XOR tất cả là O(n) mỗi lần.']],
  goiY: [
    ['Index the pairs: before the lone key, the first copy of each pair sits at an EVEN index; after it, at an odd index. That is a yes…yes/no…no question you can binary-search.', 'Đánh chỉ số các cặp: trước tủ lẻ loi, bản đầu của mỗi cặp nằm ở chỉ số CHẴN; sau nó, ở chỉ số lẻ. Đó là câu hỏi có…có/không…không mà bạn nhị phân được.'],
    ['Force <code>mid</code> to be even (<code>if (mid % 2) mid--</code>). If <code>log[mid] === log[mid + 1]</code> the pair is intact ⇒ <code>lo = mid + 2</code>; else <code>hi = mid</code>.', 'Ép <code>mid</code> chẵn (<code>if (mid % 2) mid--</code>). Nếu <code>log[mid] === log[mid + 1]</code> thì cặp còn nguyên ⇒ <code>lo = mid + 2</code>; ngược lại <code>hi = mid</code>.'],
  ],
  loi: [
    ['XOR of the whole log: correct but O(n) per call, the repeated-query check times out.', 'XOR cả báo cáo: đúng nhưng O(n) mỗi lần gọi, kiểm truy vấn lặp lại hết giờ.'],
    ['Not normalising <code>mid</code> to even: comparing <code>log[mid]</code> with <code>log[mid + 1]</code> at an odd mid asks a different question and jumps the wrong way.', 'Không đưa <code>mid</code> về chẵn: so <code>log[mid]</code> với <code>log[mid + 1]</code> ở mid lẻ là hỏi một câu khác và nhảy sai hướng.'],
    ['Moving <code>lo = mid + 1</code> instead of <code>mid + 2</code>: <code>lo</code> becomes odd and the parity reasoning breaks.', 'Dịch <code>lo = mid + 1</code> thay vì <code>mid + 2</code>: <code>lo</code> thành lẻ và lập luận chẵn/lẻ vỡ.'],
  ],
  gt: ['The array is not "sorted by the answer", but the predicate "the pair starting at even index i is intact" is true for every even i left of the lone key and false from it onward — monotone, so binary search over even indices finds the first false, which is the lone key. Each step halves the range: O(log n) time, O(1) memory.', 'Mảng không "sắp theo đáp án", nhưng vị từ "cặp bắt đầu ở chỉ số chẵn i còn nguyên" đúng với mọi i chẵn bên trái tủ lẻ loi và sai từ nó trở đi — đơn điệu, nên nhị phân trên các chỉ số chẵn tìm ra chỗ sai đầu tiên, chính là tủ lẻ loi. Mỗi bước chia đôi đoạn: O(log n) thời gian, O(1) bộ nhớ.'],
  kn: ['binary search', 'parity'],
  tns: [tn('parity', 'tính chẵn lẻ'), tn('predicate', 'vị từ (câu hỏi có/không)'), tn('invariant', 'bất biến')],
  dau: `/**
 * log: number[] — sorted; every locker appears twice except one
 * returns the locker that appears once
 */
function unreturnedKey(log) {
  // Write your solution here
  return log[0];
}
`,
  giai: '// Reference solution — binary search on "is the pair at this even index intact?".\n' + nguon(unreturnedKey),
  viDu: vd('unreturnedKey', unreturnedKey,
    [[[101, 101, 105, 105, 107, 112, 112]], 'Pairs at 0, 2 intact; the pair starting at 4 is broken ⇒ 107.', 'Cặp ở 0, 2 nguyên; cặp bắt đầu ở 4 vỡ ⇒ 107.'],
    [[[3, 7, 7, 9, 9]], 'The lone key is the first one.', 'Tủ lẻ loi là tủ đầu tiên.']),
  cases: [
    { args: [[101, 101, 105, 105, 107, 112, 112]] },
    { args: [[3, 7, 7, 9, 9]] },
    { args: [[42]], moTa: ['Only one entry', 'Chỉ một bản ghi'] },
    { args: [[1, 1, 2, 2, 3]], an: true, moTa: ['The lone key is last', 'Tủ lẻ loi ở cuối'] },
    { args: [[-5, -5, -2, 0, 0]], an: true },
    { args: [[1, 1, 2, 3, 3, 4, 4, 8, 8]], an: true },
    { args: [[0, 1, 1]], an: true },
    { args: [[10, 10, 20, 20, 30, 30, 40, 40, 50, 50, 60]], an: true },
    { args: [[10, 10, 20, 30, 30, 40, 40, 50, 50, 60, 60]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 5 000 queries on a 2 000 001-entry report (O(n) per query times out)', 'Hiệu năng: 5 000 truy vấn trên báo cáo 2 000 001 phần tử (O(n) mỗi truy vấn thì hết giờ)'],
    than: 'var p = 1000000, lone = 300000 + R(400000), a = []; for (var i = 0; i < p; i++) { var v = 2 * i + (i >= lone ? 1 : 0); a.push(v, v); } a.splice(2 * lone, 0, 2 * lone); var h = 0; for (var j = 0; j < 5000; j++) h = (h + unreturnedKey(a)) % 1000000007; return { len: a.length, h: h };',
  }],
  saiMau: [
    { ten: ['XOR of the whole log', 'XOR cả báo cáo'], chiHieuNang: true, ma: 'function unreturnedKey(log) {\n  var x = 0;\n  for (var i = 0; i < log.length; i++) x ^= log[i];\n  return x;\n}\n' },
    { ten: ['Odd mid not normalised', 'Không đưa mid lẻ về chẵn'], ma: 'function unreturnedKey(log) {\n  var lo = 0, hi = log.length - 1;\n  while (lo < hi) { var m = (lo + hi) >> 1; if (log[m] === log[m + 1]) lo = m + 2; else hi = m; }\n  return log[lo];\n}\n' },
  ],
});

/* ── 4. Đếm theo khoảng trên mảng xoay: tìm điểm xoay một lần, rồi nhị phân hai nửa đã sắp ── */
function rangeCounts(prices, queries) {
  const n = prices.length;
  let lo = 0, hi = n - 1;
  while (lo < hi) {                       // index of the minimum = start of the sorted run
    const mid = (lo + hi) >> 1;
    if (prices[mid] > prices[hi]) lo = mid + 1; else hi = mid;
  }
  const p = lo; // prices[p..n-1] and prices[0..p-1] are both sorted
  // how many values <= x in the sorted slice [from, to)
  const countLE = (from, to, x) => {
    let l = from, h = to;
    while (l < h) { const m = (l + h) >> 1; if (prices[m] <= x) l = m + 1; else h = m; }
    return l - from;
  };
  const le = (x) => countLE(p, n, x) + countLE(0, p, x);
  return queries.map(([a, b]) => (a > b ? 0 : le(b) - le(a - 1)));
}
const X4 = bai({
  ten: 'Price board on a carousel: how many prices fall in each range', kho: 'MEDIUM', phut: 25, ham: 'rangeCounts',
  kieu: '(int[] prices, int[][] queries) -> int[]',
  en: `<p>A second-hand laptop shop near campus shows its asking prices (thousand VND, all different) on a rotating carousel: the list is sorted ascending but the carousel starts at an arbitrary item, so <code>prices</code> is a <b>rotated</b> sorted array. Shoppers type a budget range <code>[a, b]</code> and want to know how many laptops cost between <code>a</code> and <code>b</code> inclusive.</p>
<p>Write <code>rangeCounts(prices, queries)</code> where <code>queries[i] = [a, b]</code>; return an array with one count per query (a range with <code>a &gt; b</code> counts 0). Up to 2·10⁵ prices and 2·10⁵ queries.</p>`,
  vi: `<p>Một tiệm laptop cũ gần trường hiện giá chào (nghìn đồng, khác nhau hết) trên một băng chạy vòng: danh sách sắp tăng dần nhưng băng bắt đầu từ một món bất kỳ, nên <code>prices</code> là mảng đã sắp bị <b>xoay</b>. Khách gõ khoảng ngân sách <code>[a, b]</code> và muốn biết có bao nhiêu máy giá từ <code>a</code> tới <code>b</code> (tính cả hai đầu).</p>
<p>Viết <code>rangeCounts(prices, queries)</code> với <code>queries[i] = [a, b]</code>; trả về mảng gồm một số đếm cho mỗi truy vấn (khoảng có <code>a &gt; b</code> đếm 0). Tới 2·10⁵ giá và 2·10⁵ truy vấn.</p>`,
  dauVao: ['prices — distinct integers, a rotated ascending array; queries — array of [a, b].', 'prices — số nguyên khác nhau, mảng tăng dần bị xoay; queries — mảng các [a, b].'],
  dauRa: ['number[] — one count per query.', 'number[] — một số đếm cho mỗi truy vấn.'],
  rangBuoc: [['0 ≤ n, q ≤ 2·10⁵; |values| ≤ 10⁹.', '0 ≤ n, q ≤ 2·10⁵; |giá trị| ≤ 10⁹.'], ['Target: O(log n) to find the rotation, then O(log n) per query. Scanning per query is O(n · q) = 4·10¹⁰.', 'Mục tiêu: O(log n) để tìm điểm xoay, rồi O(log n) mỗi truy vấn. Quét mỗi truy vấn là O(n · q) = 4·10¹⁰.']],
  goiY: [
    ['Find the rotation point (index of the minimum) once. Then <code>prices[p..n-1]</code> and <code>prices[0..p-1]</code> are two ordinary sorted arrays.', 'Tìm điểm xoay (chỉ số phần tử nhỏ nhất) một lần. Khi đó <code>prices[p..n-1]</code> và <code>prices[0..p-1]</code> là hai mảng đã sắp bình thường.'],
    ['"How many in [a, b]" = (how many ≤ b) − (how many ≤ a − 1). Each "how many ≤ x" is an upper-bound binary search in both halves.', '"Bao nhiêu trong [a, b]" = (bao nhiêu ≤ b) − (bao nhiêu ≤ a − 1). Mỗi "bao nhiêu ≤ x" là một lần nhị phân cận trên trên cả hai nửa.'],
    ['(Copying and sorting once, O(n log n), then two binary searches per query is also fine — what fails is touching every price per query.)', '(Sao chép và sắp một lần, O(n log n), rồi hai lần nhị phân mỗi truy vấn cũng ổn — thứ trượt là chạm vào mọi giá ở mỗi truy vấn.)'],
  ],
  loi: [
    ['Filtering the whole array per query: O(n · q) ⇒ times out.', 'Lọc cả mảng ở mỗi truy vấn: O(n · q) ⇒ hết giờ.'],
    ['Binary-searching the rotated array as if it were sorted: answers are wrong as soon as the range spans the seam.', 'Nhị phân trên mảng xoay như thể nó đã sắp: sai ngay khi khoảng vắt qua mối nối.'],
    ['Searching only the part after the rotation point and forgetting <code>prices[0..p-1]</code>.', 'Chỉ tìm phần sau điểm xoay mà quên <code>prices[0..p-1]</code>.'],
    ['Using lower bound for both ends: <code>count(&lt; b)</code> drops a laptop priced exactly <code>b</code>.', 'Dùng cận dưới cho cả hai đầu: <code>count(&lt; b)</code> bỏ mất chiếc giá đúng bằng <code>b</code>.'],
  ],
  gt: ['A rotated sorted array is two sorted runs glued together; one O(log n) search finds the glue point (the minimum). After that every question about order is two ordinary binary searches. Counting by "≤ b minus ≤ a − 1" avoids off-by-one at both inclusive ends. Total O(log n + q log n) time, O(1) extra memory besides the output.', 'Mảng đã sắp bị xoay là hai đoạn đã sắp dán vào nhau; một lần tìm O(log n) ra điểm dán (phần tử nhỏ nhất). Sau đó mọi câu hỏi về thứ tự là hai lần nhị phân thường. Đếm bằng "≤ b trừ ≤ a − 1" tránh lệch một ở cả hai đầu tính-cả. Tổng O(log n + q log n) thời gian, O(1) bộ nhớ thêm ngoài kết quả.'],
  kn: ['binary search', 'rotated array', 'upper bound'],
  tns: [tn('upper bound', 'cận trên', 'chỉ số đầu tiên có giá trị > x.'), tn('rotation point', 'điểm xoay'), tn('inclusive range', 'khoảng tính cả hai đầu')],
  dau: `/**
 * prices: number[] — distinct, a rotated ascending array
 * queries: [a, b][] — returns how many prices lie in [a, b] for each query
 */
function rangeCounts(prices, queries) {
  // Write your solution here
  return queries.map(() => 0);
}
`,
  giai: '// Reference solution — find the rotation point once, then two upper-bound searches per query.\n' + nguon(rangeCounts),
  viDu: vd('rangeCounts', rangeCounts,
    [[[7200, 8500, 9900, 3500, 4200, 6100], [[4000, 8000], [9000, 3600], [0, 100000]]], '[4000, 8000] → 4200, 6100, 7200 (spans the seam); a > b → 0; everything → 6.', '[4000, 8000] → 4200, 6100, 7200 (vắt qua mối nối); a > b → 0; tất cả → 6.'],
    [[[1, 2, 3], [[2, 2], [4, 9]]], 'Not rotated; a single-value range counts the exact match.', 'Không xoay; khoảng một giá trị đếm đúng món trùng.']),
  cases: [
    { args: [[7200, 8500, 9900, 3500, 4200, 6100], [[4000, 8000], [9000, 3600], [0, 100000]]] },
    { args: [[1, 2, 3], [[2, 2], [4, 9]]] },
    { args: [[], [[1, 5]]], moTa: ['No laptops', 'Không có máy nào'] },
    { args: [[50], [[50, 50], [51, 60], [0, 49]]], an: true },
    { args: [[30, 40, 10, 20], [[10, 40], [15, 35], [40, 40], [10, 10]]], an: true },
    { args: [[-5, 0, 5, -20, -10], [[-15, 1], [-100, -6]]], an: true },
    { args: [[2, 3, 4, 5, 1], [[1, 1], [5, 5], [2, 4]]], an: true },
    { args: [[9, 1, 3, 5, 7], []], an: true, moTa: ['No queries', 'Không truy vấn'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 prices, 200 000 queries (scanning per query times out)', 'Hiệu năng: 200 000 giá, 200 000 truy vấn (quét mỗi truy vấn thì hết giờ)'],
    than: 'var n = 200000, s = new Array(n); for (var i = 0; i < n; i++) s[i] = 5 * i + R(5); var k = R(n), a = s.slice(k).concat(s.slice(0, k)); var q = []; for (var j = 0; j < 200000; j++) { var x = R(1000000), y = x + R(200000); q.push([x, y]); } var r = rangeCounts(a, q); var h = 0; for (var t = 0; t < r.length; t++) h = (h * 31 + r[t]) % 1000000007; return { count: r.length, first: r.slice(0, 4), h: h };',
  }],
  saiMau: [
    { ten: ['Scan every price per query, O(n·q)', 'Quét mọi giá mỗi truy vấn, O(n·q)'], chiHieuNang: true, ma: 'function rangeCounts(prices, queries) {\n  return queries.map(function (q) { var c = 0; for (var i = 0; i < prices.length; i++) if (prices[i] >= q[0] && prices[i] <= q[1]) c++; return c; });\n}\n' },
    { ten: ['Only searches the part after the rotation point', 'Chỉ tìm phần sau điểm xoay'], ma: 'function rangeCounts(prices, queries) {\n  var n = prices.length, lo = 0, hi = n - 1;\n  while (lo < hi) { var m = (lo + hi) >> 1; if (prices[m] > prices[hi]) lo = m + 1; else hi = m; }\n  function le(x) { var l = lo, h = n; while (l < h) { var m = (l + h) >> 1; if (prices[m] <= x) l = m + 1; else h = m; } return l - lo; }\n  return queries.map(function (q) { return q[0] > q[1] ? 0 : le(q[1]) - le(q[0] - 1); });\n}\n' },
  ],
});

/* ── 5. Dãy núi chỉ đọc qua API có hạn mức: đỉnh, rồi hai lần nhị phân ── */
function findOnTrail(trail, target) {
  const n = trail.length();
  // 1. the peak: first index whose next point is lower (2 reads per step)
  let lo = 0, hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (trail.get(mid) < trail.get(mid + 1)) lo = mid + 1; // still climbing ⇒ peak is to the right
    else hi = mid;                                         // descending ⇒ peak at mid or left
  }
  const peak = lo;
  // 2. the ascending side first — it holds the SMALLER index if the height appears on both sides
  lo = 0; hi = peak;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, v = trail.get(mid);
    if (v === target) return mid;
    if (v < target) lo = mid + 1; else hi = mid - 1;
  }
  // 3. the descending side: same search with the comparison flipped
  lo = peak + 1; hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, v = trail.get(mid);
    if (v === target) return mid;
    if (v > target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
/** Ca kiểm: dựng đối tượng trail đếm số lần đọc; vượt hạn mức ⇒ trả chuỗi báo lỗi thay vì đáp án. */
const TRAIL = (taoMang, target) => `(function () {
  var a = ${taoMang}, reads = 0;
  var trail = { length: function () { return a.length; }, get: function (i) { reads++; if (!(i >= 0 && i < a.length)) throw new RangeError('get(' + i + ') is outside the trail'); return a[i]; } };
  var lim = 4 * Math.ceil(Math.log2(a.length + 1)) + 8;
  var r = findOnTrail(trail, ${target});
  return reads > lim ? 'too many reads: ' + reads + ' > ' + lim : r;
})()`;
const caTrail = (o, mang, target) => ({ ...o, goi: TRAIL(JSON.stringify(mang), target), hien: `findOnTrail(trail of ${JSON.stringify(mang)}, ${target})` });
const caTrailLon = (o, ma, moTaMang, target) => ({ ...o, goi: TRAIL(ma, target), hien: `findOnTrail(trail of ${moTaMang}, ${target})` });
const X5 = bai({
  ten: 'Hiking app: find a height on the trail with very few sensor reads', kho: 'HARD', phut: 35, ham: 'findOnTrail',
  en: `<p>A hiking app stores the altitude profile of the Ba Vì trail on a remote sensor box. The profile <b>strictly rises</b> to a single summit and then <b>strictly falls</b> (either side may be empty). Reading one point costs a radio packet, so you only get an API: <code>trail.length()</code> and <code>trail.get(i)</code>.</p>
<p>Write <code>findOnTrail(trail, target)</code> returning the <b>smallest</b> index whose altitude equals <code>target</code>, or −1. You may call <code>trail.get</code> at most <code>4·⌈log₂(n + 1)⌉ + 8</code> times — the grader counts, and returns <code>"too many reads"</code> instead of your answer when you exceed it. (Same idea as LeetCode "Find in Mountain Array".)</p>`,
  vi: `<p>Một ứng dụng leo núi lưu hồ sơ độ cao của cung đường Ba Vì trên một hộp cảm biến ở xa. Hồ sơ <b>tăng ngặt</b> tới một đỉnh duy nhất rồi <b>giảm ngặt</b> (mỗi phía có thể rỗng). Đọc một điểm tốn một gói tin vô tuyến, nên bạn chỉ có API: <code>trail.length()</code> và <code>trail.get(i)</code>.</p>
<p>Viết <code>findOnTrail(trail, target)</code> trả về chỉ số <b>nhỏ nhất</b> có độ cao bằng <code>target</code>, hoặc −1. Bạn được gọi <code>trail.get</code> tối đa <code>4·⌈log₂(n + 1)⌉ + 8</code> lần — máy chấm đếm, và trả <code>"too many reads"</code> thay cho đáp án khi bạn vượt mức. (Cùng ý với "Find in Mountain Array" trên LeetCode.)</p>`,
  dauVao: ['trail — object with length() and get(i); target — integer.', 'trail — object có length() và get(i); target — số nguyên.'],
  dauRa: ['number — smallest index with get(i) === target, or −1.', 'number — chỉ số nhỏ nhất có get(i) === target, hoặc −1.'],
  rangBuoc: [['1 ≤ n ≤ 10⁶; altitudes are integers; get(i) outside [0, n) throws.', '1 ≤ n ≤ 10⁶; độ cao là số nguyên; get(i) ngoài [0, n) sẽ ném lỗi.'], ['At most 4·⌈log₂(n + 1)⌉ + 8 reads (≈ 88 for n = 10⁶).', 'Tối đa 4·⌈log₂(n + 1)⌉ + 8 lần đọc (≈ 88 khi n = 10⁶).']],
  goiY: [
    ['Three binary searches: find the summit, then search the rising side, then the falling side.', 'Ba lần nhị phân: tìm đỉnh, rồi tìm ở sườn lên, rồi ở sườn xuống.'],
    ['Summit: compare <code>get(mid)</code> with <code>get(mid + 1)</code> — rising ⇒ <code>lo = mid + 1</code>, else <code>hi = mid</code> (this is the peak template of the lesson).', 'Đỉnh: so <code>get(mid)</code> với <code>get(mid + 1)</code> — đang lên ⇒ <code>lo = mid + 1</code>, ngược lại <code>hi = mid</code> (đây là khuôn tìm đỉnh của bài).'],
    ['Search the rising side <code>[0, peak]</code> FIRST (smaller indices); on the falling side flip the comparison because values decrease.', 'Tìm sườn lên <code>[0, peak]</code> TRƯỚC (chỉ số nhỏ hơn); ở sườn xuống đảo phép so vì giá trị giảm dần.'],
  ],
  loi: [
    ['Scanning with <code>get(i)</code> from 0: n reads — the grader stops you at ~88.', 'Quét <code>get(i)</code> từ 0: n lần đọc — máy chấm chặn bạn ở ~88.'],
    ['Searching the falling side first: when the height appears on both sides you return the larger index.', 'Tìm sườn xuống trước: khi độ cao xuất hiện ở cả hai sườn, bạn trả về chỉ số lớn hơn.'],
    ['Using the ascending comparison on the falling side: <code>v &lt; target ⇒ lo = mid + 1</code> walks away from the target there.', 'Dùng phép so của sườn lên cho sườn xuống: <code>v &lt; target ⇒ lo = mid + 1</code> ở đó đi ra xa mục tiêu.'],
    ['Calling <code>get(mid + 1)</code> when <code>mid = n − 1</code>: out of range. The loop <code>while (lo &lt; hi)</code> guarantees <code>mid &lt; hi ≤ n − 1</code>.', 'Gọi <code>get(mid + 1)</code> khi <code>mid = n − 1</code>: ra ngoài. Vòng <code>while (lo &lt; hi)</code> bảo đảm <code>mid &lt; hi ≤ n − 1</code>.'],
  ],
  gt: ['"Is the trail still rising at mid?" is true up to the summit and false after it, so the summit is found with ⌈log₂ n⌉ steps of 2 reads. Each side is strictly monotone, so an ordinary binary search finds the target there in ⌊log₂ n⌋ + 1 reads — rising side first, because any index there is smaller than any index on the falling side. Worst case ≈ 4·log₂ n reads, O(log n) time, O(1) memory. Caching reads in a Map would shave a few, but is not needed.', '"Ở mid cung đường còn đang lên không?" đúng tới đỉnh và sai sau đó, nên đỉnh được tìm trong ⌈log₂ n⌉ bước, mỗi bước 2 lần đọc. Mỗi sườn đơn điệu ngặt, nên một lần nhị phân thường tìm mục tiêu ở đó trong ⌊log₂ n⌋ + 1 lần đọc — sườn lên trước, vì mọi chỉ số ở đó nhỏ hơn mọi chỉ số ở sườn xuống. Tệ nhất ≈ 4·log₂ n lần đọc, O(log n) thời gian, O(1) bộ nhớ. Nhớ đệm các lần đọc bằng Map bớt được vài lần, nhưng không cần.'],
  kn: ['binary search', 'peak finding', 'bitonic array'],
  tns: [tn('bitonic / mountain array', 'mảng hình núi', 'tăng ngặt rồi giảm ngặt.'), tn('summit / peak', 'đỉnh'), tn('query budget', 'hạn mức truy vấn')],
  dau: `/**
 * trail: { length(): number, get(i): number } — strictly up, then strictly down
 * returns the smallest index i with trail.get(i) === target, or -1
 * at most 4 * ceil(log2(n + 1)) + 8 calls to trail.get are allowed
 */
function findOnTrail(trail, target) {
  // Write your solution here
  for (let i = 0; i < trail.length(); i++) if (trail.get(i) === target) return i;
  return -1;
}
`,
  giai: '// Reference solution — binary search for the summit, then the rising side, then the falling side.\n' + nguon(findOnTrail),
  viDu: [
    { input: 'findOnTrail(trail of [200, 450, 800, 1296, 900, 450, 120], 450)', output: '1', explanation: '450 is on both sides (indices 1 and 5): the smaller index is 1.|||450 có ở cả hai sườn (chỉ số 1 và 5): chỉ số nhỏ hơn là 1.' },
    { input: 'findOnTrail(trail of [200, 450, 800, 1296, 900, 450, 120], 1000)', output: '-1', explanation: 'Never at exactly 1000 m.|||Không có điểm nào đúng 1000 m.' },
  ],
  cases: [
    caTrail({}, [200, 450, 800, 1296, 900, 450, 120], 450),
    caTrail({}, [200, 450, 800, 1296, 900, 450, 120], 1000),
    caTrail({ moTa: ['Target only on the falling side', 'Mục tiêu chỉ ở sườn xuống'] }, [200, 450, 800, 1296, 900, 450, 120], 120),
    caTrail({ an: true, moTa: ['One point', 'Một điểm'] }, [500], 500),
    caTrail({ an: true, moTa: ['Only rising', 'Chỉ có sườn lên'] }, [1, 3, 5, 7, 9], 7),
    caTrail({ an: true, moTa: ['Only falling', 'Chỉ có sườn xuống'] }, [9, 7, 5, 3, 1], 3),
    caTrail({ an: true, moTa: ['Target is the summit', 'Mục tiêu là đỉnh'] }, [1, 5, 2], 5),
    caTrailLon({ an: true, moTa: ['~10⁶ points, height on both sides (a scan exceeds the read budget)', '~10⁶ điểm, độ cao có ở hai sườn (quét thì vượt hạn mức đọc)'] },
      '(function () { var b = []; for (var i = 0; i < 500000; i++) b.push(2 * i); for (var j = 499998; j >= 0; j--) b.push(2 * j); return b; })()', '[0, 2, …, 999998, 999996, …, 2, 0]', 777776),
    caTrailLon({ an: true, moTa: ['10⁶ points, height on the falling side only', '10⁶ điểm, độ cao chỉ ở sườn xuống'] },
      '(function () { var b = []; for (var i = 0; i < 300000; i++) b.push(2 * i); for (var j = 699999; j >= 0; j--) b.push(2 * j + 1); return b; })()', '[0, 2, …, 599998, 1399999, …, 3, 1]', 77),
    caTrailLon({ an: true, moTa: ['~10⁶ points, height absent', '~10⁶ điểm, không có độ cao này'] },
      '(function () { var b = []; for (var i = 0; i < 500000; i++) b.push(2 * i); for (var j = 499999; j >= 1; j--) b.push(2 * j + 1); return b; })()', '[0, 2, …, 999998, 999999, …, 5, 3]', 1),
  ],
  saiMau: [
    { ten: ['Linear scan with get(i)', 'Quét tuyến tính bằng get(i)'], ma: 'function findOnTrail(trail, target) {\n  for (var i = 0; i < trail.length(); i++) if (trail.get(i) === target) return i;\n  return -1;\n}\n' },
    { ten: ['Searches the falling side first', 'Tìm sườn xuống trước'], ma: 'function findOnTrail(trail, target) {\n  var n = trail.length(), lo = 0, hi = n - 1;\n  while (lo < hi) { var m = (lo + hi) >> 1; if (trail.get(m) < trail.get(m + 1)) lo = m + 1; else hi = m; }\n  var p = lo;\n  lo = p + 1; hi = n - 1;\n  while (lo <= hi) { var m2 = (lo + hi) >> 1, v = trail.get(m2); if (v === target) return m2; if (v > target) lo = m2 + 1; else hi = m2 - 1; }\n  lo = 0; hi = p;\n  while (lo <= hi) { var m3 = (lo + hi) >> 1, w = trail.get(m3); if (w === target) return m3; if (w < target) lo = m3 + 1; else hi = m3 - 1; }\n  return -1;\n}\n' },
  ],
});

export default mod('dsa-4-2-xoay', '4.2 Rotated arrays and search variants: seams, parity, peaks', [X1, X2, X3, X4, X5]);
