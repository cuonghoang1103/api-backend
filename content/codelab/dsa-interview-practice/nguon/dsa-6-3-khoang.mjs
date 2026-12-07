/** Coding Interview Prep · 6.3 — Bài toán khoảng: độ dài hợp các khoảng (sắp theo đầu), khung giờ rảnh chung, xếp lịch k người (sắp theo cuối + chọn người rảnh muộn nhất). Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Sắp theo đầu + gộp: tổng số phút phòng lab có người dùng ── */
function busyMinutes(bookings) {
  const s = bookings.slice().sort((a, b) => a[0] - b[0]); // copy, then sort by START
  let total = 0, curS = null, curE = null;
  for (const [a, b] of s) {
    if (curE === null || a > curE) {          // a gap (a === curE just touches: same block, no gap)
      if (curE !== null) total += curE - curS;
      curS = a; curE = b;                       // open a new merged block
    } else if (b > curE) curE = b;              // overlaps: extend the current block
  }
  if (curE !== null) total += curE - curS;
  return total;
}
const D1 = bai({
  ten: 'Lab usage report: total minutes the room was booked', kho: 'EASY', phut: 15, ham: 'busyMinutes', kieu: '(int[][] bookings) -> int',
  en: `<p>Room AL-L301 is booked through an online form, and the form does not stop overlapping requests, so <code>bookings</code> is a messy list of half-open intervals <code>[start, end)</code> in minutes since the start of the semester. For the facility report, the department needs the <b>number of minutes during which the room was booked by at least one person</b>.</p>
<p>Write <code>busyMinutes(bookings)</code> returning the total length of the union of all intervals. Overlapping minutes are counted once. Do not modify the input.</p>`,
  vi: `<p>Phòng AL-L301 được đặt qua một form trực tuyến, và form không chặn các yêu cầu chồng giờ, nên <code>bookings</code> là danh sách lộn xộn các khoảng nửa mở <code>[start, end)</code>, tính bằng phút kể từ đầu học kỳ. Để làm báo cáo cơ sở vật chất, khoa cần <b>số phút mà phòng có ít nhất một người đặt</b>.</p>
<p>Viết <code>busyMinutes(bookings)</code> trả về tổng độ dài của hợp mọi khoảng. Phút bị chồng chỉ tính một lần. Không sửa đầu vào.</p>`,
  dauVao: ['bookings — array of [start, end] with start < end (integers), any order.', 'bookings — mảng [start, end] với start < end (số nguyên), thứ tự bất kỳ.'],
  dauRa: ['number — total booked minutes.', 'number — tổng số phút có người đặt.'],
  rangBuoc: [['0 ≤ bookings.length ≤ 2·10⁵; 0 ≤ start < end ≤ 10⁹.', '0 ≤ bookings.length ≤ 2·10⁵; 0 ≤ start < end ≤ 10⁹.'], ['Target: O(n log n).', 'Mục tiêu: O(n log n).']],
  goiY: [
    ['Summing <code>end − start</code> double-counts overlaps. Turn the list into disjoint blocks first — the "merge intervals" family: sort by start.', 'Cộng <code>end − start</code> sẽ đếm trùng phần chồng. Hãy biến danh sách thành các khối rời nhau trước — họ bài "gộp khoảng": sắp theo điểm đầu.'],
    ['Walk the sorted list keeping one open block <code>[curS, curE)</code>: if the next start is beyond <code>curE</code>, close the block (add its length) and open a new one; otherwise extend <code>curE</code>. You never need to store the merged list.', 'Đi qua danh sách đã sắp, giữ một khối đang mở <code>[curS, curE)</code>: nếu điểm đầu kế tiếp vượt quá <code>curE</code> thì đóng khối (cộng độ dài) và mở khối mới; ngược lại kéo dài <code>curE</code>. Không cần lưu danh sách đã gộp.'],
  ],
  loi: [
    ['Adding up <code>end − start</code> of every booking: overlapping minutes are counted two or three times.', 'Cộng <code>end − start</code> của mọi lượt đặt: phút chồng bị tính hai, ba lần.'],
    ['Extending with <code>curE = b</code> instead of <code>max(curE, b)</code>: a short booking inside a long one cuts the block short.', 'Kéo dài bằng <code>curE = b</code> thay vì <code>max(curE, b)</code>: một lượt đặt ngắn nằm trong lượt dài làm khối bị cắt cụt.'],
    ['Inserting each booking into a list of merged blocks by scanning the list: correct, but O(n²) when most bookings are disjoint.', 'Chèn từng lượt đặt vào danh sách khối đã gộp bằng cách quét cả danh sách: đúng, nhưng O(n²) khi phần lớn lượt đặt rời nhau.'],
  ],
  gt: ['After sorting by start, intervals that overlap are consecutive in the list, so one pass with a single open block builds the disjoint union; adding each block\'s length when it closes counts every booked minute exactly once. O(n log n) for the sort + O(n) for the pass, O(n) memory for the sorted copy. Touching blocks (<code>[0, 30)</code> and <code>[30, 60)</code>) may be merged or not — the total is the same.', 'Sau khi sắp theo điểm đầu, các khoảng chồng nhau nằm liền nhau trong danh sách, nên một lượt với một khối đang mở dựng được hợp rời nhau; cộng độ dài mỗi khối lúc đóng đếm mỗi phút có người đặt đúng một lần. O(n log n) cho sắp + O(n) cho lượt quét, O(n) bộ nhớ cho bản sao đã sắp. Hai khối chạm nhau (<code>[0, 30)</code> và <code>[30, 60)</code>) gộp hay không cũng ra cùng tổng.'],
  kn: ['intervals', 'merge intervals', 'sorting'],
  tns: [tn('half-open interval', 'khoảng nửa mở', '[start, end): gồm start, không gồm end.'), tn('union', 'hợp (của các khoảng)'), tn('disjoint', 'rời nhau')],
  dau: `/**
 * bookings: [start, end][] — half-open, possibly overlapping, any order
 * returns the total number of minutes covered by at least one booking
 */
function busyMinutes(bookings) {
  // Write your solution here
  let total = 0;
  for (const [s, e] of bookings) total += e - s;
  return total;
}
`,
  giai: '// Reference solution — sort by start, sweep with one open block, add each block when it closes.\n' + nguon(busyMinutes),
  cases: [
    { args: [[[60, 120], [0, 90], [200, 230]]], moTa: ['[0,120) + [200,230) = 150', '[0,120) + [200,230) = 150'] },
    { args: [[[0, 30], [30, 60]]], moTa: ['Touching bookings: 60', 'Hai lượt chạm nhau: 60'] },
    { args: [[]] },
    { args: [[[0, 600], [100, 120], [300, 310]]], an: true, moTa: ['Short bookings inside a long one', 'Lượt ngắn nằm trong lượt dài'] },
    { args: [[[5, 10], [5, 10], [5, 10]]], an: true, moTa: ['Duplicate bookings', 'Đặt trùng hệt nhau'] },
    { args: [[[900, 1000], [0, 1], [500, 950], [2, 3]]], an: true },
    { args: [[[0, 1000000000], [999999999, 1000000000]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 mostly disjoint bookings (scanning the merged list for every booking times out)', 'Hiệu năng: 200 000 lượt đặt phần lớn rời nhau (quét danh sách đã gộp cho mỗi lượt thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) { var s = R(1000000000 - 1000); a[i] = [s, s + 1 + R(1000)]; } return busyMinutes(a);',
  }],
  saiMau: [
    { ten: ['O(n²): insert into a merged list by scanning it', 'O(n²): chèn vào danh sách đã gộp bằng cách quét'], chiHieuNang: true, ma: 'function busyMinutes(bookings) {\n  var m = [];\n  for (var i = 0; i < bookings.length; i++) {\n    var s = bookings[i][0], e = bookings[i][1], keep = [];\n    for (var j = 0; j < m.length; j++) { if (m[j][1] < s || m[j][0] > e) keep.push(m[j]); else { s = Math.min(s, m[j][0]); e = Math.max(e, m[j][1]); } }\n    keep.push([s, e]); m = keep;\n  }\n  var t = 0; for (var k = 0; k < m.length; k++) t += m[k][1] - m[k][0];\n  return t;\n}\n' },
    { ten: ['Extends with curE = b (no max)', 'Kéo dài bằng curE = b (thiếu max)'], ma: 'function busyMinutes(bookings) {\n  var s = bookings.slice().sort(function (x, y) { return x[0] - y[0]; }), t = 0, cs = null, ce = null;\n  for (var p of s) { if (ce === null || p[0] > ce) { if (ce !== null) t += ce - cs; cs = p[0]; ce = p[1]; } else ce = p[1]; }\n  if (ce !== null) t += ce - cs;\n  return t;\n}\n' },
  ],
});

/* ── 2. Hợp lịch bận của cả nhóm ⇒ khe rảnh chung ── */
function commonFreeSlots(calendars, dayStart, dayEnd, minLen) {
  const busy = [];
  for (const person of calendars) for (const iv of person) busy.push(iv); // everyone's busy time in ONE list
  busy.sort((a, b) => a[0] - b[0]);
  const out = [];
  let free = dayStart; // the earliest minute nobody has claimed yet
  for (const [s, e] of busy) {
    if (s > free) {                                   // a gap between `free` and the next busy start
      const gs = free, ge = Math.min(s, dayEnd);
      if (ge - gs >= minLen) out.push([gs, ge]);
    }
    if (e > free) free = e;                           // busy until at least e
    if (free >= dayEnd) break;
  }
  if (dayEnd - free >= minLen) out.push([free, dayEnd]); // the tail of the day
  return out;
}
const D2 = bai({
  ten: 'SWP391 team: find common free slots for a meeting', kho: 'MEDIUM', phut: 25, ham: 'commonFreeSlots',
  en: `<p>A five-person SWP391 team wants to meet. Each member exported their busy times for the day: <code>calendars[p]</code> is a list of half-open intervals <code>[start, end)</code> in minutes after midnight (a person's own intervals may overlap and are not sorted).</p>
<p>Write <code>commonFreeSlots(calendars, dayStart, dayEnd, minLen)</code> returning every maximal interval inside <code>[dayStart, dayEnd)</code> when <b>nobody</b> is busy and that is at least <code>minLen</code> minutes long, as <code>[start, end]</code> pairs in time order. Busy intervals may stick out before <code>dayStart</code> or after <code>dayEnd</code>.</p>`,
  vi: `<p>Một nhóm SWP391 năm người muốn họp. Mỗi thành viên xuất giờ bận trong ngày: <code>calendars[p]</code> là danh sách khoảng nửa mở <code>[start, end)</code> tính bằng phút sau nửa đêm (các khoảng của cùng một người có thể chồng nhau và không được sắp).</p>
<p>Viết <code>commonFreeSlots(calendars, dayStart, dayEnd, minLen)</code> trả về mọi khoảng lớn nhất nằm trong <code>[dayStart, dayEnd)</code> mà <b>không ai</b> bận và dài ít nhất <code>minLen</code> phút, dạng cặp <code>[start, end]</code> theo thứ tự thời gian. Khoảng bận có thể chìa ra trước <code>dayStart</code> hoặc sau <code>dayEnd</code>.</p>`,
  dauVao: ['calendars — array (one per person) of [start, end] lists; dayStart < dayEnd; minLen ≥ 1.', 'calendars — mảng (mỗi người một phần tử) các danh sách [start, end]; dayStart < dayEnd; minLen ≥ 1.'],
  dauRa: ['[start, end][] — free slots, in time order.', '[start, end][] — các khe rảnh, theo thứ tự thời gian.'],
  rangBuoc: [['Up to 50 people and 2·10⁴ busy intervals in total; 0 ≤ times ≤ 1440.', 'Tối đa 50 người và tổng 2·10⁴ khoảng bận; 0 ≤ mốc giờ ≤ 1440.'], ['Target: O(N log N), N = total busy intervals.', 'Mục tiêu: O(N log N), N = tổng số khoảng bận.']],
  goiY: [
    ['Who is busy does not matter, only WHEN someone is busy: pour all intervals of all people into one list.', 'Ai bận không quan trọng, chỉ cần BIẾT LÚC NÀO có người bận: đổ mọi khoảng của mọi người vào một danh sách.'],
    ['Sort by start and keep <code>free</code> = the end of everything busy so far (starting at <code>dayStart</code>). A start greater than <code>free</code> reveals a gap <code>[free, start)</code>; clip it to the day and keep it if it is long enough. Do not forget the gap after the last busy interval.', 'Sắp theo điểm đầu và giữ <code>free</code> = điểm cuối của mọi thứ đã bận tới giờ (bắt đầu từ <code>dayStart</code>). Một điểm đầu lớn hơn <code>free</code> lộ ra khe <code>[free, start)</code>; cắt theo ngày rồi giữ nếu đủ dài. Đừng quên khe sau khoảng bận cuối cùng.'],
  ],
  loi: [
    ['Starting the sweep at the first busy interval instead of <code>dayStart</code>: the free time at the beginning of the day disappears.', 'Bắt đầu quét từ khoảng bận đầu tiên thay vì <code>dayStart</code>: thời gian rảnh đầu ngày biến mất.'],
    ['Setting <code>free = e</code> instead of <code>max(free, e)</code>: a short meeting inside a long one creates a fake gap.', 'Gán <code>free = e</code> thay vì <code>max(free, e)</code>: một cuộc họp ngắn nằm trong cuộc dài tạo ra khe giả.'],
    ['Not clipping to <code>[dayStart, dayEnd)</code>: a slot before 08:00 or one running past the end of the day is returned.', 'Không cắt theo <code>[dayStart, dayEnd)</code>: trả cả khe trước 08:00 hoặc khe chạy quá cuối ngày.'],
  ],
  gt: ['Merging all busy intervals of all people gives the times when at least one person is busy; the complement of that union inside the day is exactly the common free time. Sorting the N intervals and sweeping with a single "free from" pointer finds every gap in one pass: O(N log N) time, O(N) memory. Clipping with <code>dayStart</code> as the initial pointer and <code>min(s, dayEnd)</code> / the tail check keeps the slots inside the day.', 'Gộp mọi khoảng bận của mọi người cho ra những lúc có ít nhất một người bận; phần bù của hợp đó trong ngày chính là thời gian rảnh chung. Sắp N khoảng rồi quét với một con trỏ "rảnh từ" tìm mọi khe trong một lượt: O(N log N) thời gian, O(N) bộ nhớ. Dùng <code>dayStart</code> làm giá trị đầu của con trỏ, <code>min(s, dayEnd)</code> và phép kiểm phần đuôi giữ các khe nằm trong ngày.'],
  kn: ['intervals', 'sweep', 'complement of a union'],
  tns: [tn('free slot', 'khe rảnh'), tn('complement', 'phần bù'), tn('clip', 'cắt theo biên'), tn('maximal', 'lớn nhất (không mở rộng thêm được)')],
  dau: `/**
 * calendars: [start, end][][] — busy times per person (half-open, minutes after midnight)
 * returns every free slot [start, end] inside [dayStart, dayEnd) of length >= minLen, in time order
 */
function commonFreeSlots(calendars, dayStart, dayEnd, minLen) {
  // Write your solution here
  return [[dayStart, dayEnd]];
}
`,
  giai: '// Reference solution — one combined list of busy intervals, sort by start, sweep a "free from" pointer.\n' + nguon(commonFreeSlots),
  cases: [
    { args: [[[[480, 570], [720, 780]], [[540, 600], [840, 900]]], 480, 1020, 30], moTa: ['Two people, 08:00–17:00, at least 30 minutes', 'Hai người, 08:00–17:00, ít nhất 30 phút'] },
    { args: [[[[600, 660]], [[630, 700]], []], 480, 720, 60], moTa: ['Free at the start of the day; 20 minutes at the end is too short', 'Rảnh đầu ngày; 20 phút cuối là quá ngắn'] },
    { args: [[[[0, 1440]]], 480, 1020, 1], moTa: ['Someone is busy all day', 'Có người bận cả ngày'] },
    { args: [[], 480, 600, 15], an: true, moTa: ['Nobody has anything ⇒ the whole window', 'Không ai có lịch ⇒ cả khung'] },
    { args: [[[[500, 900], [520, 540]], [[600, 610]]], 480, 1000, 10], an: true, moTa: ['Short meetings inside a long one', 'Họp ngắn nằm trong họp dài'] },
    { args: [[[[400, 500], [1000, 1100]], [[700, 700 + 30]]], 480, 1020, 30], an: true, moTa: ['Busy intervals stick out of the day', 'Khoảng bận chìa ra ngoài ngày'] },
    { args: [[[[480, 540]], [[540, 600]], [[630, 660]]], 480, 720, 30], an: true, moTa: ['Back-to-back meetings leave no gap', 'Họp nối tiếp không để lại khe'] },
    { args: [[[[700, 720], [600, 650]], [[650, 700], [480, 490]]], 480, 760, 5], an: true },
  ],
  saiMau: [
    { ten: ['Sweep starts at the first busy interval (misses the morning)', 'Bắt đầu quét từ khoảng bận đầu (mất buổi sáng)'], ma: 'function commonFreeSlots(calendars, dayStart, dayEnd, minLen) {\n  var b = [].concat.apply([], calendars).sort(function (x, y) { return x[0] - y[0]; });\n  if (!b.length) return dayEnd - dayStart >= minLen ? [[dayStart, dayEnd]] : [];\n  var out = [], free = Math.max(dayStart, b[0][1]);\n  for (var i = 1; i < b.length; i++) { if (b[i][0] > free) { var ge = Math.min(b[i][0], dayEnd); if (ge - free >= minLen) out.push([free, ge]); } free = Math.max(free, b[i][1]); }\n  if (dayEnd - free >= minLen) out.push([free, dayEnd]);\n  return out;\n}\n' },
    { ten: ['free = e (no max)', 'free = e (thiếu max)'], ma: 'function commonFreeSlots(calendars, dayStart, dayEnd, minLen) {\n  var b = [].concat.apply([], calendars).sort(function (x, y) { return x[0] - y[0]; });\n  var out = [], free = dayStart;\n  for (var p of b) { if (p[0] > free) { var ge = Math.min(p[0], dayEnd); if (ge - free >= minLen) out.push([free, ge]); } free = p[1]; }\n  if (dayEnd - free >= minLen) out.push([free, dayEnd]);\n  return out;\n}\n' },
  ],
});

/* ── 3. Sắp theo cuối + giao cho người rảnh MUỘN nhất mà vẫn kịp ── */
function maxProctored(sessions, k) {
  const s = sessions.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]); // earliest END first
  const freeAt = new Array(k).fill(-Infinity); // when each proctor becomes free, kept SORTED ascending
  let count = 0;
  for (const [start, end] of s) {
    // binary search: the proctor who became free LATEST but still not after `start`
    let lo = 0, hi = freeAt.length - 1, best = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (freeAt[mid] <= start) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (best === -1) continue;   // nobody can take it: skip this session
    freeAt.splice(best, 1);      // that proctor is now busy until `end` …
    let i = best;                // … reinsert `end` keeping the array sorted (O(k))
    while (i < freeAt.length && freeAt[i] <= end) i++;
    freeAt.splice(i, 0, end);
    count++;
  }
  return count;
}
const D3 = bai({
  ten: 'Online exam proctoring: supervise as many sessions as possible', kho: 'HARD', phut: 35, ham: 'maxProctored', kieu: '(int[][] sessions, int k) -> int',
  en: `<p>During the FE week the testing centre runs many online exam sessions; session <code>i</code> is the half-open interval <code>sessions[i] = [start, end)</code> in minutes. There are <code>k</code> proctors. A proctor watches <b>one whole session at a time</b> and can start a new one at the minute the previous one ends. A session is valid only if one proctor watches it from start to end.</p>
<p>Write <code>maxProctored(sessions, k)</code> returning the maximum number of sessions that can be fully proctored.</p>`,
  vi: `<p>Trong tuần thi FE, trung tâm khảo thí chạy nhiều ca thi trực tuyến; ca <code>i</code> là khoảng nửa mở <code>sessions[i] = [start, end)</code> tính bằng phút. Có <code>k</code> giám thị. Một giám thị coi <b>trọn một ca tại một thời điểm</b> và có thể bắt đầu ca mới đúng phút ca trước kết thúc. Một ca chỉ hợp lệ nếu có một giám thị coi từ đầu tới cuối.</p>
<p>Viết <code>maxProctored(sessions, k)</code> trả về số ca nhiều nhất có thể được coi trọn.</p>`,
  dauVao: ['sessions — array of [start, end] with start < end; k — integer ≥ 1.', 'sessions — mảng [start, end] với start < end; k — số nguyên ≥ 1.'],
  dauRa: ['number — maximum sessions proctored.', 'number — số ca nhiều nhất được coi.'],
  rangBuoc: [['0 ≤ sessions.length ≤ 10⁵; 1 ≤ k ≤ 200; 0 ≤ start < end ≤ 10⁹.', '0 ≤ sessions.length ≤ 10⁵; 1 ≤ k ≤ 200; 0 ≤ start < end ≤ 10⁹.'], ['Target: O(n log n + n·k) or better.', 'Mục tiêu: O(n log n + n·k) hoặc tốt hơn.']],
  goiY: [
    ['With k = 1 this is the "choose the most non-overlapping intervals" family of the lesson: sort by END and take a session whenever it fits.', 'Với k = 1 đây là họ bài "chọn nhiều khoảng không chồng nhất" của bài học: sắp theo điểm CUỐI và nhận một ca mỗi khi nó vừa.'],
    ['With k proctors, process sessions by end time; a session fits if some proctor is free by its start. Which free proctor should take it? The one who became free the LATEST (but ≤ start) — keep the early-free ones for sessions that start early.', 'Với k giám thị, xử lý các ca theo thời điểm kết thúc; một ca vừa nếu có giám thị rảnh trước giờ bắt đầu của nó. Ai nên nhận? Người rảnh MUỘN nhất (nhưng ≤ start) — giữ những người rảnh sớm cho các ca bắt đầu sớm.'],
    ['Keep the proctors\' free times in a sorted array: binary search for the last value ≤ start, remove it, insert <code>end</code> in order.', 'Giữ thời điểm rảnh của các giám thị trong một mảng đã sắp: tìm nhị phân giá trị cuối cùng ≤ start, xoá nó, chèn <code>end</code> đúng thứ tự.'],
  ],
  loi: [
    ['Giving the session to ANY free proctor (the first one in the list, or the one free the longest): with <code>[[0,5],[0,10],[12,20],[6,30]]</code>, k = 2 the proctor free since minute 5 is spent on the 12:00 session, and <code>[6, 30)</code> is lost — 3 instead of 4.', 'Giao ca cho BẤT KỲ giám thị rảnh nào (người đầu danh sách, hay người rảnh lâu nhất): với <code>[[0,5],[0,10],[12,20],[6,30]]</code>, k = 2 người rảnh từ phút 5 bị dùng cho ca 12:00, và mất ca <code>[6, 30)</code> — ra 3 thay vì 4.'],
    ['Sorting by start time (or by length): the greedy is only correct in END order.', 'Sắp theo giờ bắt đầu (hoặc theo độ dài): tham lam chỉ đúng khi đi theo thứ tự điểm CUỐI.'],
    ['Treating touching sessions as overlapping: a proctor finishing at minute 60 can start a session at minute 60.', 'Coi hai ca chạm nhau là chồng: giám thị xong lúc phút 60 vẫn bắt đầu được ca phút 60.'],
  ],
  gt: ['Processing by end time is the classic interval-scheduling greedy: a session that ends earlier never blocks more future sessions than one that ends later. With several proctors, assigning the session to the proctor whose free time is the largest value ≤ start is the "best fit": an exchange argument shows any optimal schedule can be rearranged to make the same choice, because proctors free earlier are strictly more useful later. Sorting is O(n log n); each session does an O(log k) search plus an O(k) array shift ⇒ O(n log n + n·k) time, O(n + k) memory (a balanced BST/TreeMap makes it O(n log n) — in Java use <code>TreeMap.floorKey</code>).', 'Xử lý theo thời điểm kết thúc là tham lam xếp lịch kinh điển: ca kết thúc sớm không bao giờ chặn nhiều ca tương lai hơn ca kết thúc muộn. Với nhiều giám thị, giao ca cho người có giờ rảnh là giá trị lớn nhất ≤ start là "vừa khít nhất": lập luận hoán đổi cho thấy mọi lịch tối ưu đều sắp lại được để chọn giống vậy, vì người rảnh sớm hơn luôn hữu ích hơn về sau. Sắp O(n log n); mỗi ca một lần tìm O(log k) cộng một lần dời mảng O(k) ⇒ O(n log n + n·k) thời gian, O(n + k) bộ nhớ (cây BST cân bằng/TreeMap cho O(n log n) — Java dùng <code>TreeMap.floorKey</code>).'],
  kn: ['intervals', 'greedy', 'binary search'],
  tns: [tn('interval scheduling', 'xếp lịch khoảng'), tn('best fit', 'vừa khít nhất'), tn('floor', 'cận dưới', 'giá trị lớn nhất ≤ x.'), tn('exchange argument', 'lập luận hoán đổi')],
  dau: `/**
 * sessions: [start, end][] (half-open), k: number of proctors
 * returns the maximum number of sessions that can each be watched start-to-end by one proctor
 */
function maxProctored(sessions, k) {
  // Write your solution here
  return Math.min(sessions.length, k);
}
`,
  giai: '// Reference solution — sort by end; give each session to the proctor free the latest but still in time.\n' + nguon(maxProctored),
  cases: [
    { args: [[[0, 10], [12, 20], [3, 25]], 2], moTa: ['Best fit keeps the 0-free proctor for [3,25) ⇒ 3', 'Vừa khít giữ người rảnh từ 0 cho [3,25) ⇒ 3'] },
    { args: [[[0, 5], [0, 10], [12, 20], [6, 30]], 2], moTa: ['Best fit: 12:00 goes to the proctor free since 10 ⇒ 4', 'Vừa khít: ca 12:00 cho người rảnh từ phút 10 ⇒ 4'] },
    { args: [[[0, 60], [60, 120], [30, 90]], 1], moTa: ['One proctor, touching sessions ⇒ 2', 'Một giám thị, hai ca chạm nhau ⇒ 2'] },
    { args: [[], 3] },
    { args: [[[0, 100], [10, 20], [20, 30], [30, 40]], 1], an: true, moTa: ['End order beats start order', 'Theo điểm cuối thắng theo điểm đầu'] },
    { args: [[[0, 5], [0, 5], [0, 5], [0, 5]], 3], an: true },
    { args: [[[1, 4], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9]], 2], an: true },
    { args: [[[0, 10], [5, 15], [10, 20], [15, 25], [9, 11], [0, 30]], 2], an: true },
    { args: [[[0, 1000000000]], 1], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 sessions, 100 proctors', 'Hiệu năng: 100 000 ca, 100 giám thị'],
    than: 'var n = 100000, a = new Array(n); for (var i = 0; i < n; i++) { var s = R(1000000); a[i] = [s, s + 1 + R(5000)]; } return maxProctored(a, 100);',
  }],
  saiMau: [
    { ten: ['Gives the session to the first free proctor found', 'Giao ca cho giám thị rảnh đầu tiên tìm thấy'], ma: 'function maxProctored(sessions, k) {\n  var s = sessions.slice().sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; }), f = new Array(k).fill(-Infinity), c = 0;\n  for (var p of s) { for (var j = 0; j < k; j++) if (f[j] <= p[0]) { f[j] = p[1]; c++; break; } }\n  return c;\n}\n' },
    { ten: ['Greedy in START order', 'Tham lam theo thứ tự điểm ĐẦU'], ma: 'function maxProctored(sessions, k) {\n  var s = sessions.slice().sort(function (a, b) { return a[0] - b[0]; }), f = new Array(k).fill(-Infinity), c = 0;\n  for (var p of s) { var b = -1; for (var j = 0; j < k; j++) if (f[j] <= p[0] && (b < 0 || f[j] > f[b])) b = j; if (b >= 0) { f[b] = p[1]; c++; } }\n  return c;\n}\n' },
  ],
});

/* ── 4 (đợt 2). Một người dự được hết không — sắp theo đầu, so với khoảng liền trước ── */
function canAttendAll(meetings) {
  var m = meetings.slice().sort(function (a, b) { return a[0] - b[0]; });
  for (var i = 1; i < m.length; i++) if (m[i][0] < m[i - 1][1]) return false; // starts before the previous one ends
  return true; // touching (end === next start) is fine: [start, end) half-open
}
const D4 = bai({
  ten: 'Teaching assistant: can one person attend every office hour?', kho: 'EASY', phut: 15, ham: 'canAttendAll',
  kieu: { args: ['int[][]'], ra: 'bool' },
  en: `<p>A teaching assistant is asked to sit in on every office-hour session in <code>meetings</code>, each <code>[start, end)</code> in minutes (half-open: a session ending at 10:00 and one starting at 10:00 do not clash). The list is in no particular order.</p>
<p>Write <code>canAttendAll(meetings)</code> returning <code>true</code> if no two sessions overlap.</p>
<p>Equivalent LeetCode pattern: <i>Meeting Rooms</i>. Large check: 200 000 sessions that do not overlap, shuffled — comparing every pair is O(n²).</p>`,
  vi: `<p>Một trợ giảng được nhờ ngồi mọi buổi giờ hỏi bài trong <code>meetings</code>, mỗi buổi <code>[start, end)</code> tính bằng phút (nửa mở: buổi kết thúc lúc 10:00 và buổi bắt đầu lúc 10:00 không trùng). Danh sách không theo thứ tự nào.</p>
<p>Viết <code>canAttendAll(meetings)</code> trả về <code>true</code> nếu không có hai buổi nào chồng nhau.</p>
<p>Tương đương dạng LeetCode: <i>Meeting Rooms</i>. Kiểm lớn: 200 000 buổi không chồng nhau, xáo trộn — so mọi cặp là O(n²).</p>`,
  dauVao: ['meetings — array of [start, end] with start < end.', 'meetings — mảng [start, end] với start < end.'],
  dauRa: ['boolean.', 'boolean.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 0 ≤ start < end ≤ 10⁹.', '0 ≤ n ≤ 200 000; 0 ≤ start < end ≤ 10⁹.'], ['Do not modify the input.', 'Không sửa đầu vào.']],
  goiY: [
    ['After sorting by start, an overlap — if any — always shows up between two NEIGHBOURS in the sorted order.', 'Sau khi sắp theo giờ bắt đầu, nếu có chồng lấn thì nó luôn lộ ra giữa hai buổi KỀ NHAU trong thứ tự đã sắp.'],
    ['Check <code>m[i].start &lt; m[i−1].end</code> for every i (strictly less: touching is allowed).', 'Kiểm <code>m[i].start &lt; m[i−1].end</code> với mọi i (nhỏ hơn hẳn: chạm nhau thì được).'],
  ],
  loi: [
    ['Comparing every pair of sessions: O(n²) — 2·10¹⁰ pairs for the large check.', 'So mọi cặp buổi: O(n²) — 2·10¹⁰ cặp ở kiểm lớn.'],
    ['Using <code>&lt;=</code>: back-to-back sessions are reported as a clash.', 'Dùng <code>&lt;=</code>: hai buổi nối tiếp bị báo là trùng.'],
    ['Sorting <code>meetings</code> in place: the caller\'s array is reordered.', 'Sắp <code>meetings</code> tại chỗ: mảng của người gọi bị đảo thứ tự.'],
  ],
  gt: ['If sessions a and c overlap (a starts first) and b starts between them, then b starts before a ends, so a and b overlap too — whenever some pair overlaps, some ADJACENT pair in start order overlaps. Hence checking neighbours is enough. Sorting O(n log n) + one pass O(n); memory O(n) for the copy.', 'Nếu hai buổi a và c chồng nhau và b nằm giữa chúng theo giờ bắt đầu, thì b bắt đầu trước khi a kết thúc nên a và b cũng chồng — tức là luôn có một cặp KỀ NHAU trong thứ tự đã sắp bị chồng. Vì vậy chỉ cần kiểm các cặp kề. Sắp O(n log n) + một lượt O(n); bộ nhớ O(n) cho bản sao.'],
  kn: ['intervals', 'sorting', 'half-open intervals'],
  tns: [tn('half-open interval', 'khoảng nửa mở'), tn('overlap', 'chồng lấn'), tn('adjacent pair', 'cặp kề nhau'), tn('sort by start', 'sắp theo đầu')],
  dau: `/**
 * meetings: [start, end][] (half-open)
 * returns true if no two sessions overlap
 */
function canAttendAll(meetings) {
  // Write your solution here
  return true;
}
`,
  giai: '// Reference solution — sort a copy by start, compare each session with the previous one.\n' + nguon(canAttendAll),
  cases: [
    { args: [[[0, 30], [5, 10], [15, 20]]], moTa: ['[0,30) covers the others ⇒ false', '[0,30) phủ các buổi khác ⇒ false'] },
    { args: [[[7, 10], [2, 4]]], moTa: ['Disjoint ⇒ true', 'Rời nhau ⇒ true'] },
    { args: [[[9, 10], [10, 11]]], moTa: ['Back to back ⇒ true', 'Nối tiếp ⇒ true'] },
    { args: [[]], an: true },
    { args: [[[1, 5]]], an: true },
    { args: [[[1, 5], [5, 9], [4, 6]]], an: true },
    { args: [[[10, 20], [0, 10], [20, 30], [30, 31]]], an: true },
    { args: [[[1, 100], [50, 51], [200, 300]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 disjoint sessions, shuffled (every-pair check ⇒ 2·10¹⁰ comparisons)', 'Hiệu năng: 200 000 buổi rời nhau, xáo trộn (so mọi cặp ⇒ 2·10¹⁰ phép so)'],
    than: 'var m = []; for (var i = 0; i < 200000; i++) m.push([i * 10, i * 10 + 1 + R(10)]); for (var j = m.length - 1; j > 0; j--) { var k = R(j + 1), t = m[j]; m[j] = m[k]; m[k] = t; } var f = m[0][0]; var a = canAttendAll(m); m.push([555555, 555556]); return [a, canAttendAll(m), m[0][0] === f];',
  }],
  saiMau: [
    { ten: ['Compare every pair', 'So mọi cặp'], chiHieuNang: true, ma: 'function canAttendAll(meetings) {\n  for (var i = 0; i < meetings.length; i++) for (var j = i + 1; j < meetings.length; j++) if (meetings[i][0] < meetings[j][1] && meetings[j][0] < meetings[i][1]) return false;\n  return true;\n}\n' },
    { ten: ['Touching counted as a clash', 'Chạm nhau bị tính là trùng'], ma: 'function canAttendAll(meetings) {\n  var m = meetings.slice().sort(function (a, b) { return a[0] - b[0]; });\n  for (var i = 1; i < m.length; i++) if (m[i][0] <= m[i - 1][1]) return false;\n  return true;\n}\n' },
  ],
});

/* ── 5 (đợt 2). Chèn một khoảng vào danh sách đã gộp — ba pha: trước, chồng, sau ── */
function insertBooking(bookings, nb) {
  var out = [], i = 0, n = bookings.length, s = nb[0], e = nb[1];
  while (i < n && bookings[i][1] < s) out.push(bookings[i++].slice());   // 1) entirely before (not even touching)
  while (i < n && bookings[i][0] <= e) {                                // 2) overlapping or touching ⇒ absorb
    if (bookings[i][0] < s) s = bookings[i][0];
    if (bookings[i][1] > e) e = bookings[i][1];
    i++;
  }
  out.push([s, e]);
  while (i < n) out.push(bookings[i++].slice());                         // 3) entirely after
  return out;
}
const D5 = bai({
  ten: 'Lab booking calendar: insert a new slot and merge', kho: 'MEDIUM', phut: 20, ham: 'insertBooking',
  kieu: { args: ['int[][]', 'int[]'], ra: 'int[][]' },
  en: `<p>The lab calendar stores busy blocks <code>bookings</code> as closed intervals <code>[start, end]</code>, sorted by start, never overlapping or touching (touching blocks were already merged). A new booking <code>nb</code> arrives.</p>
<p>Write <code>insertBooking(bookings, nb)</code> returning the new calendar in the same normal form: sorted, with every overlapping <b>or touching</b> blocks merged into one (<code>[1, 3]</code> and <code>[3, 5]</code> become <code>[1, 5]</code>). Do not modify the input.</p>
<p>Equivalent LeetCode pattern: <i>Insert Interval</i> — one linear pass, no sorting needed.</p>`,
  vi: `<p>Lịch phòng lab lưu các khối bận <code>bookings</code> dạng khoảng đóng <code>[start, end]</code>, sắp theo start, không bao giờ chồng hay chạm nhau (khối chạm nhau đã được gộp sẵn). Một lượt đặt mới <code>nb</code> đến.</p>
<p>Viết <code>insertBooking(bookings, nb)</code> trả về lịch mới cùng dạng chuẩn: đã sắp, mọi khối chồng <b>hoặc chạm</b> nhau gộp thành một (<code>[1, 3]</code> và <code>[3, 5]</code> thành <code>[1, 5]</code>). Không sửa đầu vào.</p>
<p>Tương đương dạng LeetCode: <i>Insert Interval</i> — một lượt tuyến tính, không cần sắp.</p>`,
  dauVao: ['bookings — sorted, disjoint, non-touching [start, end]; nb — [start, end].', 'bookings — đã sắp, rời nhau, không chạm [start, end]; nb — [start, end].'],
  dauRa: ['number[][] — the merged calendar.', 'number[][] — lịch đã gộp.'],
  rangBuoc: [['0 ≤ n ≤ 10⁵; 0 ≤ start ≤ end ≤ 10⁹.', '0 ≤ n ≤ 10⁵; 0 ≤ start ≤ end ≤ 10⁹.'], ['Target O(n).', 'Mục tiêu O(n).']],
  goiY: [
    ['Three phases: copy blocks that end before <code>nb</code> starts; absorb every block that starts at or before <code>nb</code>\'s (growing) end; copy the rest.', 'Ba pha: chép các khối kết thúc trước khi <code>nb</code> bắt đầu; nuốt mọi khối bắt đầu trước hoặc đúng lúc <code>nb</code> (đang lớn dần) kết thúc; chép phần còn lại.'],
    ['While absorbing, extend <code>nb</code> to <code>min(start)</code> and <code>max(end)</code>. Touching means <code>block.start === e</code> or <code>block.end === s</code> — both merge.', 'Khi nuốt, nới <code>nb</code> thành <code>min(start)</code> và <code>max(end)</code>. Chạm nhau là <code>block.start === e</code> hoặc <code>block.end === s</code> — đều gộp.'],
  ],
  loi: [
    ['Merging with only one neighbour: a long new booking can swallow many blocks.', 'Chỉ gộp với một hàng xóm: một lượt đặt dài có thể nuốt nhiều khối.'],
    ['Using strict comparisons so touching blocks stay separate.', 'Dùng so sánh nghiêm ngặt nên các khối chạm nhau vẫn tách rời.'],
    ['Pushing the original arrays into the result and then mutating them: the caller\'s data changes.', 'Đẩy chính các mảng gốc vào kết quả rồi sửa chúng: dữ liệu của người gọi bị đổi.'],
  ],
  gt: ['Because the calendar is sorted and blocks are pairwise separated, the blocks that interact with nb form one contiguous run: everything ending before s comes first, everything starting after the final e comes last. The absorbing loop maintains [s, e] as the union of nb with the blocks seen so far; each block is looked at once ⇒ O(n) time, O(n) for the output. The result stays sorted and separated: the merged block is strictly after phase 1 and strictly before phase 3.', 'Vì lịch đã sắp và các khối đôi một tách rời, những khối tương tác với nb tạo thành một dải liền: mọi khối kết thúc trước s đứng đầu, mọi khối bắt đầu sau e cuối cùng đứng cuối. Vòng nuốt giữ [s, e] là hợp của nb với các khối đã gặp; mỗi khối xét một lần ⇒ O(n) thời gian, O(n) cho đầu ra. Kết quả vẫn sắp và tách rời: khối đã gộp nằm hẳn sau pha 1 và hẳn trước pha 3.'],
  kn: ['intervals', 'merge', 'linear scan'],
  tns: [tn('insert interval', 'chèn khoảng'), tn('touching', 'chạm nhau'), tn('closed interval', 'khoảng đóng'), tn('normal form', 'dạng chuẩn')],
  dau: `/**
 * bookings: [start, end][] sorted, disjoint, non-touching; nb: [start, end]
 * returns the calendar with nb inserted and overlapping/touching blocks merged
 */
function insertBooking(bookings, nb) {
  // Write your solution here
  return bookings.concat([nb]);
}
`,
  giai: '// Reference solution — copy blocks before, absorb overlapping/touching ones, copy blocks after.\n' + nguon(insertBooking),
  cases: [
    { args: [[[1, 3], [6, 9]], [2, 5]], moTa: ['Merges with [1,3] ⇒ [[1,5],[6,9]]', 'Gộp với [1,3] ⇒ [[1,5],[6,9]]'] },
    { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], moTa: ['Swallows three blocks', 'Nuốt ba khối'] },
    { args: [[], [5, 7]], moTa: ['Empty calendar', 'Lịch rỗng'] },
    { args: [[[1, 5]], [6, 8]], an: true, moTa: ['Not touching (5 < 6) ⇒ separate', 'Không chạm (5 < 6) ⇒ tách riêng'] },
    { args: [[[1, 5]], [5, 8]], an: true, moTa: ['Touching ⇒ [[1, 8]]', 'Chạm nhau ⇒ [[1, 8]]'] },
    { args: [[[3, 5], [7, 9]], [0, 1]], an: true, moTa: ['Before everything', 'Trước tất cả'] },
    { args: [[[3, 5], [7, 9]], [10, 12]], an: true, moTa: ['After everything', 'Sau tất cả'] },
    { args: [[[3, 5], [7, 9]], [0, 20]], an: true, moTa: ['Covers everything', 'Phủ tất cả'] },
    { args: [[[1, 2], [4, 6]], [2, 4]], an: true, moTa: ['Bridges two blocks', 'Nối hai khối'] },
  ],
  saiMau: [
    { ten: ['Merges with one neighbour only', 'Chỉ gộp với một hàng xóm'], ma: 'function insertBooking(bookings, nb) {\n  var out = bookings.map(function (b) { return b.slice(); }), s = nb[0], e = nb[1];\n  for (var i = 0; i < out.length; i++) if (out[i][0] <= e && s <= out[i][1]) { out[i] = [Math.min(s, out[i][0]), Math.max(e, out[i][1])]; return out; }\n  out.push([s, e]); out.sort(function (a, b) { return a[0] - b[0]; });\n  return out;\n}\n' },
    { ten: ['Touching blocks not merged', 'Không gộp khối chạm nhau'], ma: 'function insertBooking(bookings, nb) {\n  var out = [], i = 0, s = nb[0], e = nb[1];\n  while (i < bookings.length && bookings[i][1] <= s) out.push(bookings[i++].slice());\n  while (i < bookings.length && bookings[i][0] < e) { s = Math.min(s, bookings[i][0]); e = Math.max(e, bookings[i][1]); i++; }\n  out.push([s, e]);\n  while (i < bookings.length) out.push(bookings[i++].slice());\n  return out;\n}\n' },
  ],
});

/* ── 6 (đợt 2). Gán phòng số nhỏ nhất còn trống — hai min-heap (phòng bận theo giờ xong, phòng rảnh theo số) ── */
function assignRooms(bookings) {
  function Heap(less) { this.a = []; this.less = less; }
  Heap.prototype.push = function (x) { var a = this.a; a.push(x); var i = a.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; var t = a[p]; a[p] = a[i]; a[i] = t; i = p; } };
  Heap.prototype.pop = function () {
    var a = this.a, top = a[0], last = a.pop();
    if (a.length) { a[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && this.less(a[l], a[m])) m = l; if (r < a.length && this.less(a[r], a[m])) m = r; if (m === i) break; var t = a[m]; a[m] = a[i]; a[i] = t; i = m; } }
    return top;
  };
  var order = [];
  for (var i = 0; i < bookings.length; i++) order.push(i);
  order.sort(function (x, y) { return bookings[x][0] - bookings[y][0] || x - y; }); // by start, ties by input order
  var busy = new Heap(function (x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); }); // [end, room]
  var free = new Heap(function (x, y) { return x < y; });                                          // room numbers
  var rooms = 0, out = new Array(bookings.length);
  for (var k = 0; k < order.length; k++) {
    var b = bookings[order[k]];
    while (busy.a.length && busy.a[0][0] <= b[0]) free.push(busy.pop()[1]); // release every room finished by now
    var room = free.a.length ? free.pop() : rooms++;                         // lowest free number, or open a new room
    out[order[k]] = room;
    busy.push([b[1], room]);
  }
  return out;
}
const D6 = bai({
  ten: 'Lab rooms: assign every booking the lowest-numbered free room', kho: 'HARD', phut: 40, ham: 'assignRooms',
  kieu: { args: ['int[][]'], ra: 'int[]' },
  en: `<p>The faculty assigns lab rooms automatically. Bookings <code>[start, end)</code> (half-open) are processed in order of start time (equal starts: in input order). Each booking gets the <b>lowest-numbered room that is free</b> at its start (a room is free if every booking in it has ended by then, i.e. end ≤ start); if none is free, a new room with the next number (0, 1, 2, …) is opened.</p>
<p>Write <code>assignRooms(bookings)</code> returning the room number of every booking, <b>in input order</b>.</p>
<p>Two heaps: busy rooms keyed by end time, and free room numbers. Related LeetCode patterns: <i>Meeting Rooms II</i> (how many rooms) and <i>Meeting Rooms III</i>. Large check: 50 000 rooms stay busy all day while 150 000 short bookings arrive — scanning rooms 0, 1, 2, … per booking is too slow.</p>`,
  vi: `<p>Khoa gán phòng lab tự động. Các lượt đặt <code>[start, end)</code> (nửa mở) được xử lý theo giờ bắt đầu (bắt đầu bằng nhau: theo thứ tự đầu vào). Mỗi lượt nhận <b>phòng số nhỏ nhất đang trống</b> lúc nó bắt đầu (phòng trống nếu mọi lượt trong đó đã kết thúc, tức end ≤ start); nếu không phòng nào trống, mở phòng mới với số tiếp theo (0, 1, 2, …).</p>
<p>Viết <code>assignRooms(bookings)</code> trả về số phòng của từng lượt, <b>theo thứ tự đầu vào</b>.</p>
<p>Hai heap: phòng bận theo giờ kết thúc, và số phòng đang trống. Dạng LeetCode liên quan: <i>Meeting Rooms II</i> (bao nhiêu phòng) và <i>Meeting Rooms III</i>. Kiểm lớn: 50 000 phòng bận cả ngày trong khi 150 000 lượt ngắn kéo đến — quét phòng 0, 1, 2, … cho mỗi lượt là quá chậm.</p>`,
  dauVao: ['bookings — array of [start, end] with start < end.', 'bookings — mảng [start, end] với start < end.'],
  dauRa: ['number[] — room of each booking, in input order.', 'number[] — phòng của từng lượt, theo thứ tự đầu vào.'],
  rangBuoc: [['0 ≤ n ≤ 200 000; 0 ≤ start < end ≤ 10⁹.', '0 ≤ n ≤ 200 000; 0 ≤ start < end ≤ 10⁹.'], ['Target O(n log n).', 'Mục tiêu O(n log n).']],
  goiY: [
    ['Sort booking indices by (start, index). Keep a min-heap <code>busy</code> of [end, room] and a min-heap <code>free</code> of room numbers.', 'Sắp chỉ số các lượt theo (start, chỉ số). Giữ min-heap <code>busy</code> các cặp [end, phòng] và min-heap <code>free</code> các số phòng.'],
    ['For each booking: move every busy room with <code>end ≤ start</code> into <code>free</code>; take the smallest free number, or open room <code>rooms++</code>; push [end, room] into busy. Write the room at the booking\'s ORIGINAL index.', 'Với mỗi lượt: chuyển mọi phòng bận có <code>end ≤ start</code> sang <code>free</code>; lấy số trống nhỏ nhất, hoặc mở phòng <code>rooms++</code>; đẩy [end, phòng] vào busy. Ghi phòng vào chỉ số GỐC của lượt.'],
  ],
  loi: [
    ['Giving the room that freed up earliest instead of the lowest-numbered free room.', 'Đưa phòng trống sớm nhất thay vì phòng trống có số nhỏ nhất.'],
    ['Releasing rooms with <code>end &lt; start</code>: back-to-back bookings cannot reuse a room.', 'Giải phóng phòng với <code>end &lt; start</code>: lượt nối tiếp không dùng lại được phòng.'],
    ['Returning rooms in sorted order instead of input order.', 'Trả số phòng theo thứ tự đã sắp thay vì thứ tự đầu vào.'],
    ['Scanning an array of room end times for every booking: O(n · rooms).', 'Quét mảng giờ kết thúc của các phòng cho mỗi lượt: O(n · số phòng).'],
  ],
  gt: ['Invariant before booking k: <code>busy</code> holds exactly the rooms whose last booking ends after the previous start, <code>free</code> the others, and rooms are numbered 0 … rooms−1 without gaps. Since starts are processed in non-decreasing order, a room that is free now stays free for later bookings until it is reused, so moving it once from busy to free is enough. The smallest free number is the heap minimum, which is the rule. Each booking does O(1) heap operations plus releases that are paid once per booking ⇒ O(n log n) time, O(n) memory.', 'Bất biến trước lượt k: <code>busy</code> giữ đúng các phòng có lượt cuối kết thúc sau giờ bắt đầu trước đó, <code>free</code> giữ phần còn lại, và các phòng đánh số 0 … rooms−1 không khuyết. Vì giờ bắt đầu được xử lý không giảm, phòng trống bây giờ vẫn trống cho các lượt sau tới khi được dùng lại, nên chuyển nó một lần từ busy sang free là đủ. Số trống nhỏ nhất là đỉnh heap, đúng như luật. Mỗi lượt làm O(1) thao tác heap cộng các lần giải phóng được trả một lần cho mỗi lượt ⇒ O(n log n) thời gian, O(n) bộ nhớ.'],
  kn: ['intervals', 'two heaps', 'simulation'],
  tns: [tn('min-heap', 'heap nhỏ nhất'), tn('release', 'giải phóng'), tn('simulation', 'mô phỏng'), tn('lowest free id', 'số trống nhỏ nhất')],
  dau: `/**
 * bookings: [start, end][] (half-open)
 * returns the room number of every booking (input order), lowest-numbered free room rule
 */
function assignRooms(bookings) {
  // Write your solution here
  return bookings.map(function () { return 0; });
}
`,
  giai: '// Reference solution — process by start; busy heap [end, room] releases into a free-room heap.\n' + nguon(assignRooms),
  cases: [
    { args: [[[0, 10], [1, 5], [2, 7], [3, 4]]], moTa: ['Four overlapping bookings ⇒ rooms 0, 1, 2, 3', 'Bốn lượt chồng nhau ⇒ phòng 0, 1, 2, 3'] },
    { args: [[[1, 5], [5, 10], [2, 6]]], moTa: ['Back to back reuses room 0', 'Nối tiếp dùng lại phòng 0'] },
    { args: [[]], moTa: ['No bookings', 'Không có lượt'] },
    { args: [[[10, 20], [0, 5]]], an: true, moTa: ['Input order ≠ start order', 'Thứ tự đầu vào ≠ thứ tự bắt đầu'] },
    { args: [[[0, 10], [0, 3], [3, 8], [9, 12], [10, 11]]], an: true, moTa: ['Room 1 frees at 3, room 0 at 10 — lowest number wins', 'Phòng 1 trống lúc 3, phòng 0 lúc 10 — số nhỏ thắng'] },
    { args: [[[0, 4], [1, 2], [2, 3], [3, 6], [5, 7]]], an: true },
    { args: [[[5, 6], [5, 6], [5, 6]]], an: true, moTa: ['Equal starts: input order', 'Bắt đầu bằng nhau: theo thứ tự đầu vào'] },
    { args: [[[0, 100], [10, 20], [30, 40], [15, 35], [20, 30]]], an: true, moTa: ['Earliest-freed room is not the lowest-numbered', 'Phòng trống sớm nhất không phải phòng số nhỏ nhất'] },
  ],
  perf: [{
    moTa: ['Performance: 50 000 bookings that never end + 150 000 short ones, shuffled (scanning rooms 0, 1, 2, … per booking ⇒ 7·10⁹ steps)', 'Hiệu năng: 50 000 lượt gần như không kết thúc + 150 000 lượt ngắn, xáo trộn (quét phòng 0, 1, 2, … cho mỗi lượt ⇒ 7·10⁹ bước)'],
    than: 'var b = []; for (var i = 0; i < 50000; i++) b.push([i, 1000000000 - R(1000)]); for (var j = 0; j < 150000; j++) { var s = 50000 + j * 2; b.push([s, s + 1 + R(3)]); } for (var x = b.length - 1; x > 0; x--) { var y = R(x + 1), tt = b[x]; b[x] = b[y]; b[y] = tt; } var r = assignRooms(b), mx = 0, t = 0; for (var j = 0; j < r.length; j++) { if (r[j] > mx) mx = r[j]; t += r[j] * (j % 7); } return [mx + 1, t];',
  }],
  saiMau: [
    { ten: ['Scan every room for the lowest free one', 'Quét mọi phòng tìm phòng trống số nhỏ nhất'], chiHieuNang: true, ma: 'function assignRooms(bookings) {\n  var order = bookings.map(function (_, i) { return i; }).sort(function (x, y) { return bookings[x][0] - bookings[y][0] || x - y; });\n  var ends = [], out = new Array(bookings.length);\n  for (var i of order) { var b = bookings[i], r = 0; while (r < ends.length && ends[r] > b[0]) r++; if (r === ends.length) ends.push(0); ends[r] = b[1]; out[i] = r; }\n  return out;\n}\n' },
    { ten: ['Earliest-freed room instead of lowest number', 'Phòng trống sớm nhất thay vì số nhỏ nhất'], ma: 'function assignRooms(bookings) {\n  var order = bookings.map(function (_, i) { return i; }).sort(function (x, y) { return bookings[x][0] - bookings[y][0] || x - y; });\n  var ends = [], out = new Array(bookings.length);\n  for (var i of order) { var b = bookings[i], best = -1; for (var r = 0; r < ends.length; r++) if (ends[r] <= b[0] && (best < 0 || ends[r] < ends[best])) best = r; if (best < 0) { best = ends.length; ends.push(0); } ends[best] = b[1]; out[i] = best; }\n  return out;\n}\n' },
  ],
});

export default mod('dsa-6-3-khoang', '6.3 Intervals: merge, free slots, scheduling', [D1, D2, D3, D4, D5, D6]);
