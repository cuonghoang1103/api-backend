/** Coding Interview Prep · 1.1 — Hash map và set: tra cứu O(1), đếm, gom nhóm theo khoá, phần bù. Đề tự soạn (không trùng đề LeetCode của bài). */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

/* ── 1. Set: lần quét thẻ trùng đầu tiên ── */
function firstRepeat(scans) {
  var seen = new Set(); // every id scanned so far — O(1) average lookup
  for (var i = 0; i < scans.length; i++) {
    var id = scans[i];
    if (seen.has(id)) return id; // the first time an id comes back, that IS the earliest second scan
    seen.add(id);
  }
  return null; // nobody scanned twice
}
const D1 = bai({
  ten: 'Lab check-in: the first student who scans twice', kho: 'EASY', phut: 10, ham: 'firstRepeat', kieu: '(string[] scans) -> string?',
  en: `<p>Every student taps their card on the reader at the door of lab AL-R205. The reader keeps the raw log <code>scans</code>: student IDs in the order they were tapped. A second tap by the same card usually means a friend is tapping in for someone who is absent, so the lab assistant wants the <b>first moment</b> a card shows up again.</p>
<p>Write <code>firstRepeat(scans)</code> that returns the ID whose <b>second</b> appearance comes earliest in the log, or <code>null</code> if every ID appears once.</p>
<p>Careful: "the ID that appeared first and repeats later" is not the same thing. In <code>["SE1", "SE2", "SE2", "SE1"]</code> the answer is <code>"SE2"</code> — its repeat happens at position 2, before SE1's repeat at position 3.</p>`,
  vi: `<p>Mỗi sinh viên quẹt thẻ ở đầu đọc cửa phòng lab AL-R205. Đầu đọc giữ log thô <code>scans</code>: mã sinh viên theo đúng thứ tự quẹt. Một thẻ quẹt lần hai thường là bạn quẹt hộ người vắng, nên trợ giảng muốn biết <b>thời điểm đầu tiên</b> một thẻ xuất hiện lại.</p>
<p>Viết <code>firstRepeat(scans)</code> trả về mã có lần xuất hiện <b>thứ hai</b> sớm nhất trong log, hoặc <code>null</code> nếu mã nào cũng chỉ xuất hiện một lần.</p>
<p>Cẩn thận: "mã xuất hiện đầu tiên và về sau lặp lại" là chuyện KHÁC. Với <code>["SE1", "SE2", "SE2", "SE1"]</code> đáp án là <code>"SE2"</code> — lần lặp của nó ở vị trí 2, trước lần lặp của SE1 ở vị trí 3.</p>`,
  dauVao: ['scans — array of student ID strings (0 ≤ length ≤ 2·10⁵).', 'scans — mảng chuỗi mã sinh viên (0 ≤ độ dài ≤ 2·10⁵).'],
  dauRa: ['The ID string, or null.', 'Chuỗi mã, hoặc null.'],
  rangBuoc: [['0 ≤ scans.length ≤ 200 000; IDs are case-sensitive ("se1" ≠ "SE1").', '0 ≤ scans.length ≤ 200 000; mã phân biệt hoa thường ("se1" ≠ "SE1").'], ['Target: O(n) time, O(n) extra memory.', 'Mục tiêu: O(n) thời gian, O(n) bộ nhớ phụ.']],
  goiY: [
    ['When you are at position i, the only question is: "have I seen this ID before?" Which structure answers that in O(1)?', 'Khi đứng ở vị trí i, câu hỏi duy nhất là: "mã này đã gặp chưa?" Cấu trúc nào trả lời câu đó trong O(1)?'],
    ['Scan left to right with a Set. Check first, then add. The first hit is the answer — you never need to look ahead.', 'Quét trái sang phải với một Set. Kiểm trước, thêm sau. Lần trúng đầu tiên là đáp án — không bao giờ cần nhìn về phía trước.'],
  ],
  loi: [
    ['Checking with <code>scans.slice(0, i).includes(id)</code> or <code>indexOf</code> inside the loop: correct on small logs, but O(n²) — the 200 000-scan check runs out of time.', 'Kiểm bằng <code>scans.slice(0, i).includes(id)</code> hay <code>indexOf</code> trong vòng lặp: đúng với log nhỏ nhưng O(n²) — kiểm 200 000 lượt quẹt hết giờ.'],
    ['Counting everything first, then returning the first ID with count ≥ 2 in input order: that finds the ID that <i>appeared</i> first, not the one that <i>repeated</i> first (fails <code>["SE1","SE2","SE2","SE1"]</code>).', 'Đếm hết trước rồi trả mã đầu tiên có số đếm ≥ 2 theo thứ tự đầu vào: đó là mã <i>xuất hiện</i> trước, không phải mã <i>lặp lại</i> trước (trượt <code>["SE1","SE2","SE2","SE1"]</code>).'],
    ['Using a plain object <code>{}</code> as the set: an ID like <code>"constructor"</code> or <code>"__proto__"</code> is "already there" before you add anything.', 'Dùng object thường <code>{}</code> làm tập: mã như <code>"constructor"</code> hay <code>"__proto__"</code> "đã có sẵn" trước khi bạn thêm gì.'],
  ],
  gt: ['One pass, and at every position we ask a Set whether the ID was seen before. The first "yes" is by definition the earliest second appearance, so we can stop immediately. Each <code>has</code>/<code>add</code> is O(1) on average ⇒ O(n) time, O(n) memory for the set. The brute force compares every scan with every earlier scan: n(n−1)/2 ≈ 2·10¹⁰ comparisons for n = 2·10⁵ — tens of seconds.', 'Một lượt quét, và ở mỗi vị trí ta hỏi Set xem mã đã gặp chưa. Câu "rồi" đầu tiên theo định nghĩa chính là lần xuất hiện thứ hai sớm nhất, nên dừng ngay được. Mỗi <code>has</code>/<code>add</code> trung bình O(1) ⇒ O(n) thời gian, O(n) bộ nhớ cho tập. Vét cạn so mỗi lượt quẹt với mọi lượt trước nó: n(n−1)/2 ≈ 2·10¹⁰ phép so với n = 2·10⁵ — hàng chục giây.'],
  kn: ['hash set', 'first repeated element'],
  tns: [tn('hash set', 'tập băm', 'Set trong JS: has/add trung bình O(1).'), tn('brute force', 'vét cạn'), tn('early return', 'trả về sớm', 'dừng vòng lặp ngay khi có đáp án.')],
  dau: `/**
 * scans: string[] — student IDs in tap order
 * returns the ID whose SECOND appearance comes first, or null
 */
function firstRepeat(scans) {
  // Write your solution here
  return null;
}
`,
  giai: '// Reference solution — one pass with a Set: check, then add.\n' + nguon(firstRepeat),
  cases: [
    { args: [['SE1', 'SE2', 'SE2', 'SE1']], moTa: ['SE2 repeats before SE1 does', 'SE2 lặp trước SE1'] },
    { args: [['HE180001', 'SE170234', 'HE180001']] },
    { args: [['SE1', 'SE2', 'SE3']], moTa: ['Nobody scanned twice ⇒ null', 'Không ai quẹt hai lần ⇒ null'] },
    { args: [[]], an: true, moTa: ['Empty log', 'Log rỗng'] },
    { args: [['se1', 'SE1', 'Se1', 'SE1']], an: true, moTa: ['IDs are case-sensitive', 'Mã phân biệt hoa thường'] },
    { args: [['constructor', 'toString', '__proto__', 'toString']], an: true, moTa: ['Tricky IDs that live on Object.prototype', 'Mã "khó" trùng tên thuộc tính của Object.prototype'] },
    { args: [['A', 'B', 'C', 'D', 'C', 'B', 'A']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 scans, the repeat is the very last one (O(n²) runs out of the 4 s limit)', 'Hiệu năng: 200 000 lượt quẹt, lần lặp là lượt cuối cùng (O(n²) hết trần 4 giây)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n - 1; i++) a[i] = "SE" + (100000 + i); a[n - 1] = a[R(n - 1)]; return firstRepeat(a);',
  }],
  saiMau: [
    { ten: ['O(n²): slice().includes() for every scan', 'O(n²): slice().includes() cho mỗi lượt quẹt'], chiHieuNang: true, ma: 'function firstRepeat(scans) {\n  for (var i = 0; i < scans.length; i++) if (scans.slice(0, i).includes(scans[i])) return scans[i];\n  return null;\n}\n' },
    { ten: ['Counts first, returns the first ID that appears twice anywhere', 'Đếm trước, trả mã đầu tiên có xuất hiện hai lần'], ma: 'function firstRepeat(scans) {\n  var c = new Map();\n  for (var id of scans) c.set(id, (c.get(id) || 0) + 1);\n  for (var id2 of scans) if (c.get(id2) > 1) return id2;\n  return null;\n}\n' },
  ],
});

/* ── 2. Phần bù + đếm: số cặp đơn hàng chạm đúng mức voucher ── */
function countPairs(prices, target) {
  var count = 0;
  var seen = new Map(); // price -> how many earlier items had this price
  for (var i = 0; i < prices.length; i++) {
    var need = target - prices[i];
    // every earlier item priced `need` forms a pair (j, i) with j < i — CHECK before INSERT, so i never pairs with itself
    count += seen.get(need) || 0;
    seen.set(prices[i], (seen.get(prices[i]) || 0) + 1);
  }
  return count;
}
const D2 = bai({
  ten: 'Voucher pairs: how many item pairs hit the exact total', kho: 'MEDIUM', phut: 15, ham: 'countPairs', kieu: '(int[] prices, int target) -> long',
  en: `<p>A campus shop runs a promotion: buy <b>exactly two</b> items whose prices add up to exactly <code>target</code> (in thousand VND) and the voucher covers both. Marketing wants to know how many different pairs of items on the shelf qualify.</p>
<p>Write <code>countPairs(prices, target)</code>: the number of index pairs <code>(i, j)</code> with <code>i &lt; j</code> and <code>prices[i] + prices[j] === target</code>. Items are different even when their prices are equal, so duplicates count separately.</p>`,
  vi: `<p>Căng-tin trường chạy khuyến mãi: mua <b>đúng hai</b> món có tổng giá đúng bằng <code>target</code> (nghìn đồng) thì voucher trả cả hai. Bộ phận marketing muốn biết trên kệ có bao nhiêu cặp món khác nhau đủ điều kiện.</p>
<p>Viết <code>countPairs(prices, target)</code>: số cặp chỉ số <code>(i, j)</code> với <code>i &lt; j</code> và <code>prices[i] + prices[j] === target</code>. Hai món là khác nhau kể cả khi cùng giá, nên giá trùng được đếm riêng.</p>`,
  dauVao: ['prices — array of positive integers; target — positive integer.', 'prices — mảng số nguyên dương; target — số nguyên dương.'],
  dauRa: ['The number of pairs (a number — it can exceed 2³¹ for large inputs).', 'Số cặp (một số — với đầu vào lớn có thể vượt 2³¹).'],
  rangBuoc: [['0 ≤ prices.length ≤ 200 000; 1 ≤ prices[i], target ≤ 10⁶.', '0 ≤ prices.length ≤ 200 000; 1 ≤ prices[i], target ≤ 10⁶.'], ['Target: O(n) time.', 'Mục tiêu: O(n) thời gian.']],
  goiY: [
    ['Fix the second item of the pair at position i. Which earlier prices complete it? Exactly the ones equal to <code>target − prices[i]</code>.', 'Cố định món thứ hai của cặp ở vị trí i. Những giá nào phía trước ghép được với nó? Đúng những giá bằng <code>target − prices[i]</code>.'],
    ['Keep a Map price → how many times seen so far. At each i add <code>seen.get(need)</code> to the answer, and only THEN record <code>prices[i]</code>.', 'Giữ Map giá → số lần đã gặp. Tại mỗi i cộng <code>seen.get(need)</code> vào đáp án, rồi MỚI ghi <code>prices[i]</code> vào.'],
  ],
  loi: [
    ['Insert before checking: when <code>prices[i] * 2 === target</code> the item pairs with itself (for <code>[50]</code>, target 100 you would answer 1 instead of 0).', 'Thêm trước khi kiểm: khi <code>prices[i] * 2 === target</code> món đó tự ghép với chính nó (với <code>[50]</code>, target 100 sẽ trả 1 thay vì 0).'],
    ['Storing a Set of prices instead of counts: <code>[30, 30, 70]</code>, target 100 has 2 pairs, a Set sees only one 30.', 'Lưu Set giá thay vì số đếm: <code>[30, 30, 70]</code>, target 100 có 2 cặp, Set chỉ thấy một số 30.'],
    ['Two nested loops: correct, but 2·10¹⁰ steps on the large shelf ⇒ out of time.', 'Hai vòng lồng nhau: đúng, nhưng 2·10¹⁰ bước với kệ lớn ⇒ hết giờ.'],
  ],
  gt: ['Every pair (j, i) with j &lt; i is counted exactly once — at the moment we stand on its right end i, when all earlier items are already in the map. Checking before inserting is what keeps i from pairing with itself, and storing counts (not a set) is what makes equal prices count separately. One pass, O(1) average per step ⇒ O(n) time and O(distinct prices) memory. The answer can reach about n²/2 = 2·10¹⁰, which a JS number holds exactly (below 2⁵³); in Java you would need a <code>long</code>.', 'Mỗi cặp (j, i) với j &lt; i được đếm đúng một lần — lúc ta đứng ở đầu phải i của nó, khi mọi món phía trước đã nằm trong map. Kiểm trước khi thêm giữ cho i không tự ghép với chính nó, và lưu SỐ ĐẾM (không phải tập) làm giá trùng được đếm riêng. Một lượt, trung bình O(1) mỗi bước ⇒ O(n) thời gian, O(số giá khác nhau) bộ nhớ. Đáp án có thể tới khoảng n²/2 = 2·10¹⁰, số JS giữ chính xác (dưới 2⁵³); trong Java phải dùng <code>long</code>.'],
  kn: ['hash map', 'complement lookup', 'counting pairs'],
  tns: [tn('complement', 'phần bù', 'giá trị còn thiếu: target − x.'), tn('frequency map', 'bảng tần suất', 'Map giá trị → số lần xuất hiện.'), tn('overflow', 'tràn số')],
  dau: `/**
 * prices: number[], target: number
 * returns how many index pairs i < j have prices[i] + prices[j] === target
 */
function countPairs(prices, target) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — complement lookup with a frequency map, check BEFORE insert.\n' + nguon(countPairs),
  cases: [
    { args: [[30, 70, 50, 20, 80], 100], moTa: ['(30,70) and (20,80)', '(30,70) và (20,80)'] },
    { args: [[30, 30, 70], 100], moTa: ['Equal prices are different items ⇒ 2', 'Cùng giá vẫn là hai món ⇒ 2'] },
    { args: [[50], 100], moTa: ['One item cannot pair with itself ⇒ 0', 'Một món không tự ghép với chính nó ⇒ 0'] },
    { args: [[], 10], an: true },
    { args: [[50, 50, 50, 50], 100], an: true, moTa: ['Four 50s ⇒ 6 pairs', 'Bốn món 50 ⇒ 6 cặp'] },
    { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9], 10], an: true },
    { args: [[15, 25, 35], 100], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 prices in [1, 1000], target 1000 (answer ≈ 2·10⁷ pairs; nested loops time out)', 'Hiệu năng: 200 000 giá trong [1, 1000], target 1000 (đáp án ≈ 2·10⁷ cặp; hai vòng lồng hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 1 + R(1000); return countPairs(a, 1000);',
  }],
  saiMau: [
    { ten: ['O(n²): two nested loops', 'O(n²): hai vòng lồng nhau'], chiHieuNang: true, ma: 'function countPairs(prices, target) {\n  var c = 0;\n  for (var i = 0; i < prices.length; i++) for (var j = i + 1; j < prices.length; j++) if (prices[i] + prices[j] === target) c++;\n  return c;\n}\n' },
    { ten: ['Insert before check (pairs an item with itself)', 'Thêm trước rồi mới kiểm (tự ghép với chính nó)'], ma: 'function countPairs(prices, target) {\n  var c = 0, seen = new Map();\n  for (var p of prices) { seen.set(p, (seen.get(p) || 0) + 1); c += seen.get(target - p) || 0; }\n  return c;\n}\n' },
  ],
});

/* ── 3. Gom nhóm theo khoá chuẩn hoá: máy lab cài cùng bộ phần mềm ── */
function groupSameSoftware(pcs) {
  var groups = new Map(); // canonical key -> list of PC ids, in input order
  for (var i = 0; i < pcs.length; i++) {
    // canonical form of a SET of apps: drop duplicates, sort, then JSON-encode.
    // JSON.stringify keeps the boundaries between names, so ["a,b"] and ["a","b"] get different keys.
    var key = JSON.stringify(Array.from(new Set(pcs[i].apps)).sort());
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(pcs[i].id);
  }
  var out = [];
  groups.forEach(function (ids) { if (ids.length >= 2) out.push(ids); }); // Map keeps insertion order = first appearance
  return out;
}
const D3 = bai({
  ten: 'Lab PCs with the exact same software', kho: 'MEDIUM', phut: 20, ham: 'groupSameSoftware',
  en: `<p>Before the PE exam the IT team exports the installed-software list of every PC in the lab: <code>pcs = [{ id, apps }]</code>. The lists come from different scripts, so the same app can be listed twice and the order is random. To push one exam image per configuration they need the machines that have <b>exactly the same set</b> of apps.</p>
<p>Write <code>groupSameSoftware(pcs)</code> returning an array of groups. A group is the array of PC ids (in input order) sharing the same set of apps; only groups with <b>at least two</b> PCs are returned, ordered by the position of their first PC in the input.</p>
<p>App names are free text and may contain any character, including commas and spaces (e.g. <code>"Eclipse 2024-09,Java 21"</code> is ONE app name). Names are case-sensitive.</p>`,
  vi: `<p>Trước buổi thi PE, đội IT xuất danh sách phần mềm đã cài của mọi máy trong phòng lab: <code>pcs = [{ id, apps }]</code>. Danh sách đến từ các script khác nhau nên một ứng dụng có thể bị liệt kê hai lần và thứ tự lộn xộn. Để đẩy một bản ảnh đề thi cho mỗi cấu hình, họ cần các máy có <b>đúng cùng một tập</b> ứng dụng.</p>
<p>Viết <code>groupSameSoftware(pcs)</code> trả về mảng các nhóm. Mỗi nhóm là mảng id máy (theo thứ tự đầu vào) có cùng tập ứng dụng; chỉ trả các nhóm có <b>ít nhất hai</b> máy, xếp theo vị trí máy đầu tiên của nhóm trong đầu vào.</p>
<p>Tên ứng dụng là chữ tự do, có thể chứa mọi ký tự kể cả dấu phẩy và khoảng trắng (vd <code>"Eclipse 2024-09,Java 21"</code> là MỘT tên ứng dụng). Tên phân biệt hoa thường.</p>`,
  dauVao: ['pcs — array of { id: string, apps: string[] }.', 'pcs — mảng { id: string, apps: string[] }.'],
  dauRa: ['string[][] — groups of ids.', 'string[][] — các nhóm id.'],
  rangBuoc: [['0 ≤ pcs.length ≤ 60 000; 0 ≤ apps.length ≤ 20.', '0 ≤ pcs.length ≤ 60 000; 0 ≤ apps.length ≤ 20.'], ['Target: O(n · m log m) where m = apps per PC.', 'Mục tiêu: O(n · m log m) với m = số ứng dụng mỗi máy.']],
  goiY: [
    ['Two PCs belong together exactly when some <i>canonical form</i> of their app lists is equal. Use that form as a Map key.', 'Hai máy cùng nhóm đúng khi một <i>dạng chuẩn</i> nào đó của danh sách ứng dụng bằng nhau. Dùng dạng đó làm khoá Map.'],
    ['Canonical form of a set: remove duplicates, sort. Then turn the array into a string that cannot be confused — <code>join(",")</code> can (<code>["a,b"]</code> vs <code>["a","b"]</code>); <code>JSON.stringify</code> cannot.', 'Dạng chuẩn của một tập: bỏ trùng, sắp xếp. Rồi biến mảng thành chuỗi không thể nhầm — <code>join(",")</code> nhầm được (<code>["a,b"]</code> và <code>["a","b"]</code>); <code>JSON.stringify</code> thì không.'],
  ],
  loi: [
    ['Building the key with <code>apps.sort().join(",")</code>: names containing a comma collide, and <code>sort()</code> also mutates the input.', 'Dựng khoá bằng <code>apps.sort().join(",")</code>: tên chứa dấu phẩy va nhau, và <code>sort()</code> còn sửa luôn mảng đầu vào.'],
    ['Forgetting to remove duplicates: <code>["Git","Git","Java"]</code> and <code>["Java","Git"]</code> are the same set.', 'Quên bỏ trùng: <code>["Git","Git","Java"]</code> và <code>["Java","Git"]</code> là cùng một tập.'],
    ['Comparing every pair of PCs: O(n²·m) — the 60 000-PC check times out.', 'So từng cặp máy: O(n²·m) — kiểm 60 000 máy hết giờ.'],
  ],
  gt: ['"Group things that are equivalent" = choose a key that is equal exactly when two things are equivalent, then one pass with a Map. Here equivalence is set equality, so the key must ignore order (sort) and multiplicity (Set), and its string encoding must be injective — JSON quotes and escapes each name, so no two different sets map to the same string. A JS Map iterates in insertion order, which gives "ordered by first PC" for free. Cost: O(m log m) per PC for the sort ⇒ O(n · m log m) total, versus O(n²·m) for pairwise comparison.', '"Gom những thứ tương đương" = chọn một khoá bằng nhau đúng khi hai thứ tương đương, rồi quét một lượt với Map. Ở đây tương đương là bằng nhau như TẬP, nên khoá phải bỏ qua thứ tự (sort) và số lần lặp (Set), và cách mã hoá thành chuỗi phải đơn ánh — JSON đặt nháy và thoát ký tự từng tên, nên hai tập khác nhau không bao giờ ra cùng chuỗi. Map của JS duyệt theo thứ tự thêm vào, nên "xếp theo máy đầu tiên" có sẵn. Chi phí: O(m log m) mỗi máy cho phép sắp ⇒ tổng O(n · m log m), so với O(n²·m) khi so từng cặp.'],
  kn: ['grouping by key', 'canonical form'],
  tns: [tn('canonical form', 'dạng chuẩn', 'một cách viết duy nhất cho mọi thứ tương đương nhau.'), tn('collision', 'va chạm khoá', 'hai thứ khác nhau ra cùng một khoá.'), tn('insertion order', 'thứ tự thêm vào')],
  dau: `/**
 * pcs: { id: string, apps: string[] }[]
 * returns groups (arrays of ids, input order) of >= 2 PCs that have exactly the same SET of apps
 */
function groupSameSoftware(pcs) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — Map from a canonical key (dedupe + sort + JSON) to the list of ids.\n' + nguon(groupSameSoftware),
  cases: [
    { args: [[{ id: 'PC01', apps: ['Java', 'Git'] }, { id: 'PC02', apps: ['NetBeans'] }, { id: 'PC03', apps: ['Git', 'Java'] }]], moTa: ['Order of apps does not matter', 'Thứ tự ứng dụng không quan trọng'] },
    { args: [[{ id: 'PC01', apps: ['Git', 'Git', 'Java'] }, { id: 'PC02', apps: ['Java', 'Git'] }, { id: 'PC03', apps: ['SQL Server'] }, { id: 'PC04', apps: ['SQL Server'] }]], moTa: ['Duplicates in a list are ignored; two groups', 'Bỏ qua tên lặp trong danh sách; hai nhóm'] },
    { args: [[{ id: 'PC01', apps: ['VS Code'] }, { id: 'PC02', apps: ['vs code'] }]], moTa: ['Names are case-sensitive ⇒ no group', 'Tên phân biệt hoa thường ⇒ không nhóm nào'] },
    { args: [[{ id: 'PC01', apps: ['Eclipse 2024-09,Java 21'] }, { id: 'PC02', apps: ['Eclipse 2024-09', 'Java 21'] }, { id: 'PC03', apps: ['Java 21', 'Eclipse 2024-09'] }]], an: true, moTa: ['A comma inside a name must not split it', 'Dấu phẩy trong tên không được tách tên ra'] },
    { args: [[]], an: true },
    { args: [[{ id: 'A', apps: [] }, { id: 'B', apps: ['Git'] }, { id: 'C', apps: [] }, { id: 'D', apps: ['Git'] }, { id: 'E', apps: [] }]], an: true, moTa: ['Empty app lists form a group too', 'Máy không cài gì cũng thành một nhóm'] },
  ],
  perf: [{
    moTa: ['Performance: 60 000 PCs, 12 apps each from 4 configurations (pairwise comparison times out)', 'Hiệu năng: 60 000 máy, mỗi máy 12 ứng dụng thuộc 4 cấu hình (so từng cặp hết giờ)'],
    than: 'var base = []; for (var k = 0; k < 20; k++) base.push("App " + k); var pcs = []; for (var i = 0; i < 60000; i++) { var cfg = R(4) === 0 ? R(60000) : R(4), apps = []; for (var j = 0; j < 12; j++) apps.push(base[(cfg + j * 7) % 20] + (cfg > 3 ? "#" + cfg : "")); for (var t = apps.length - 1; t > 0; t--) { var u = R(t + 1), x = apps[t]; apps[t] = apps[u]; apps[u] = x; } pcs.push({ id: "PC" + i, apps: apps }); } var g = groupSameSoftware(pcs); var tong = 0, lon = 0; for (var q = 0; q < g.length; q++) { tong += g[q].length; if (g[q].length > lon) lon = g[q].length; } return { groups: g.length, pcsInGroups: tong, largest: lon, firstIds: g.slice(0, 2).map(function (x) { return x.slice(0, 3); }) };',
  }],
  saiMau: [
    { ten: ['Key = apps.sort().join(",") (commas collide)', 'Khoá = apps.sort().join(",") (dấu phẩy va nhau)'], ma: 'function groupSameSoftware(pcs) {\n  var g = new Map();\n  for (var p of pcs) { var k = Array.from(new Set(p.apps)).sort().join(","); if (!g.has(k)) g.set(k, []); g.get(k).push(p.id); }\n  return [...g.values()].filter(function (x) { return x.length > 1; });\n}\n' },
  ],
});

/* ── 4. Đếm theo phần dư: ghép mọi khoản thành cặp chia hết cho k ── */
function canPairAll(amounts, k) {
  if (amounts.length % 2 !== 0) return false; // an odd count can never be fully paired
  var byRem = new Map(); // remainder (0..k-1) -> how many amounts have it
  for (var i = 0; i < amounts.length; i++) {
    var r = ((amounts[i] % k) + k) % k; // JS % keeps the sign: -3 % 5 === -3, normalise to 2
    byRem.set(r, (byRem.get(r) || 0) + 1);
  }
  var ok = true;
  byRem.forEach(function (cnt, r) {
    if (r === 0 || 2 * r === k) { if (cnt % 2 !== 0) ok = false; } // pairs within the class itself
    else if (cnt !== (byRem.get(k - r) || 0)) ok = false;            // r must meet k - r one for one
  });
  return ok;
}
const D4 = bai({
  ten: 'Cash drawer audit: pair every entry into multiples of k', kho: 'HARD', phut: 25, ham: 'canPairAll', kieu: '(int[] amounts, int k) -> bool',
  en: `<p>At closing time the shop's cash log <code>amounts</code> contains sales (positive) and refunds (negative), in thousand VND. The audit rule says the entries must be grouped into <b>pairs</b> (every entry used exactly once) so that the total of each pair is a multiple of <code>k</code> — the bank only accepts bundles of <code>k</code>.</p>
<p>Write <code>canPairAll(amounts, k)</code> that returns <code>true</code> if such a pairing exists, <code>false</code> otherwise. An empty log is trivially fine.</p>`,
  vi: `<p>Cuối ngày, sổ tiền mặt <code>amounts</code> của cửa hàng có khoản bán (dương) và khoản hoàn tiền (âm), đơn vị nghìn đồng. Luật kiểm toán: các khoản phải ghép thành từng <b>cặp</b> (mỗi khoản dùng đúng một lần) sao cho tổng mỗi cặp là bội của <code>k</code> — ngân hàng chỉ nhận từng bó <code>k</code>.</p>
<p>Viết <code>canPairAll(amounts, k)</code> trả về <code>true</code> nếu có cách ghép như vậy, ngược lại <code>false</code>. Sổ rỗng thì hiển nhiên ổn.</p>`,
  dauVao: ['amounts — array of integers (may be negative or zero); k — integer ≥ 1.', 'amounts — mảng số nguyên (có thể âm hoặc 0); k — số nguyên ≥ 1.'],
  dauRa: ['true / false', 'true / false'],
  rangBuoc: [['0 ≤ amounts.length ≤ 200 000; −10⁹ ≤ amounts[i] ≤ 10⁹; 1 ≤ k ≤ 10⁵.', '0 ≤ amounts.length ≤ 200 000; −10⁹ ≤ amounts[i] ≤ 10⁹; 1 ≤ k ≤ 10⁵.'], ['Target: O(n + k) time.', 'Mục tiêu: O(n + k) thời gian.']],
  goiY: [
    ['Only the remainder modulo k matters: a + b is a multiple of k exactly when <code>(a mod k) + (b mod k)</code> is 0 or k.', 'Chỉ phần dư modulo k là quan trọng: a + b là bội của k đúng khi <code>(a mod k) + (b mod k)</code> bằng 0 hoặc k.'],
    ['Count how many entries have each remainder r. Then every r must be matched one-for-one with k − r. Two classes pair with themselves: r = 0, and r = k/2 when k is even — their counts must be even.', 'Đếm số khoản theo từng phần dư r. Rồi mỗi r phải khớp một-một với k − r. Có hai lớp tự ghép với chính nó: r = 0, và r = k/2 khi k chẵn — số đếm của chúng phải chẵn.'],
    ['In JavaScript <code>-7 % 5</code> is <code>-2</code>, not 3. Normalise with <code>((x % k) + k) % k</code>.', 'Trong JavaScript <code>-7 % 5</code> là <code>-2</code>, không phải 3. Chuẩn hoá bằng <code>((x % k) + k) % k</code>.'],
  ],
  loi: [
    ['Using <code>x % k</code> directly: a refund of −3 with k = 5 lands in "remainder −3" and never meets its partner 3 (remainder 2 it should be).', 'Dùng thẳng <code>x % k</code>: khoản hoàn −3 với k = 5 rơi vào "phần dư −3" và không bao giờ gặp bạn ghép 3 (đúng ra phần dư là 2).'],
    ['Handling remainder 0 like the others: "count[0] must equal count[k − 0]" looks up remainder k, which never exists, so <code>[10, 20]</code> with k = 10 is wrongly rejected. Classes 0 and k/2 pair with themselves.', 'Xử lý phần dư 0 như các lớp khác: "count[0] phải bằng count[k − 0]" tra phần dư k — không bao giờ có — nên <code>[10, 20]</code> với k = 10 bị từ chối oan. Lớp 0 và lớp k/2 tự ghép với chính nó.'],
    ['Greedy search for a partner with nested loops: correct, but O(n²) on 200 000 entries.', 'Dò bạn ghép bằng hai vòng lồng: đúng, nhưng O(n²) với 200 000 khoản.'],
  ],
  gt: ['A pairing only cares about remainders, so we compress the n entries into at most k counters. If a valid pairing exists, every entry with remainder r is paired with one of remainder k − r, so the two counts are equal; the self-paired classes 0 and k/2 must have even counts. Conversely, if those conditions hold we can pair the classes up directly, so the test is exact. Counting is O(n), checking the classes O(k) ⇒ O(n + k) time and O(min(n, k)) memory. Normalising the remainder matters because JavaScript\'s % takes the sign of the dividend.', 'Một cách ghép chỉ quan tâm phần dư, nên ta nén n khoản thành tối đa k bộ đếm. Nếu có cách ghép hợp lệ thì mỗi khoản dư r ghép với một khoản dư k − r, nên hai số đếm bằng nhau; hai lớp tự ghép 0 và k/2 phải có số đếm chẵn. Ngược lại, nếu các điều kiện đó đúng thì ghép thẳng từng lớp được, nên phép thử là chính xác. Đếm O(n), soát các lớp O(k) ⇒ O(n + k) thời gian, O(min(n, k)) bộ nhớ. Phải chuẩn hoá phần dư vì % của JavaScript lấy dấu của số bị chia.'],
  kn: ['hash map counting', 'modular arithmetic'],
  tns: [tn('remainder', 'phần dư'), tn('modulo', 'phép lấy dư (mod)'), tn('self-paired class', 'lớp tự ghép', 'phần dư r mà r + r ≡ 0 (mod k): r = 0 và r = k/2.')],
  dau: `/**
 * amounts: number[] (sales > 0, refunds < 0), k: number
 * returns true if the entries can be split into pairs whose sums are all multiples of k
 */
function canPairAll(amounts, k) {
  // Write your solution here
  return false;
}
`,
  giai: '// Reference solution — count remainders (normalised for negatives), then match r with k - r.\n' + nguon(canPairAll),
  cases: [
    { args: [[12, 18, 7, 23], 10], moTa: ['12+18 and 7+23 ⇒ true', '12+18 và 7+23 ⇒ true'] },
    { args: [[1, 2, 3, 4], 10], moTa: ['No pair sums to a multiple of 10 ⇒ false', 'Không cặp nào có tổng là bội của 10 ⇒ false'] },
    { args: [[-3, 8, 4, 6], 5], moTa: ['Refund −3 pairs with 8 ⇒ true', 'Khoản hoàn −3 ghép với 8 ⇒ true'] },
    { args: [[], 7], an: true },
    { args: [[5, 15, 25, 35, 1, 9], 10], an: true, moTa: ['Remainder k/2 pairs within its own class ⇒ true', 'Lớp dư k/2 tự ghép trong lớp ⇒ true'] },
    { args: [[3, 7, 13, 17], 10], an: true },
    { args: [[10, 20, 0, -30], 10], an: true, moTa: ['Remainder 0 class, even count ⇒ true', 'Lớp dư 0, số đếm chẵn ⇒ true'] },
    { args: [[-7, -3, 2, 8, -1, 1], 5], an: true },
    { args: [[4, 6, 4], 5], an: true, moTa: ['Odd number of entries ⇒ false', 'Số khoản lẻ ⇒ false'] },
    { args: [[3, 3, 3, 3], 1], an: true, moTa: ['k = 1: everything is a multiple ⇒ true', 'k = 1: mọi số đều là bội ⇒ true'] },
    { args: [[2, 2, 3, 3], 5], an: true },
  ],
  perf: [
    {
      moTa: ['Performance: 200 000 entries that CAN be paired, k = 1000 (nested-loop pairing times out)', 'Hiệu năng: 200 000 khoản GHÉP ĐƯỢC, k = 1000 (ghép bằng vòng lồng hết giờ)'],
      than: 'var k = 1000, a = []; for (var i = 0; i < 100000; i++) { var x = R(2000000) - 1000000; a.push(x); a.push(k * (R(2000) - 1000) - x); } for (var t = a.length - 1; t > 0; t--) { var u = R(t + 1), y = a[t]; a[t] = a[u]; a[u] = y; } return canPairAll(a, k);',
    },
  ],
  saiMau: [
    { ten: ['O(n²): greedy partner search with nested loops', 'O(n²): dò bạn ghép tham lam bằng vòng lồng'], chiHieuNang: true, ma: 'function canPairAll(amounts, k) {\n  var used = new Array(amounts.length).fill(false);\n  for (var i = 0; i < amounts.length; i++) {\n    if (used[i]) continue;\n    var found = false;\n    for (var j = i + 1; j < amounts.length; j++) if (!used[j] && (amounts[i] + amounts[j]) % k === 0) { used[i] = used[j] = true; found = true; break; }\n    if (!found) return false;\n  }\n  return true;\n}\n' },
    { ten: ['Raw x % k (negative remainders)', 'Dùng thẳng x % k (phần dư âm)'], ma: 'function canPairAll(amounts, k) {\n  if (amounts.length % 2) return false;\n  var c = new Map();\n  for (var x of amounts) c.set(x % k, (c.get(x % k) || 0) + 1);\n  for (var [r, n] of c) { if (r === 0 || 2 * r === k) { if (n % 2) return false; } else if (n !== (c.get(k - r) || 0)) return false; }\n  return true;\n}\n' },
  ],
});

/* ════ Đợt 2 (07/12/2026): thêm 3 đề — tần suất giữ thứ tự, chuỗi số liên tiếp dài nhất, nhiều điểm thẳng hàng nhất ════ */
const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 5. Đếm tần suất rồi quét lại theo thứ tự gốc ── */
function firstLoner(authors) {
  const count = new Map();
  for (const a of authors) count.set(a, (count.get(a) || 0) + 1); // pass 1: how many times each author posted
  for (const a of authors) if (count.get(a) === 1) return a;       // pass 2: original order, first with count 1
  return '';
}
const D5 = bai({
  ten: 'Class chat: the first student who posted exactly once', kho: 'EASY', phut: 10, ham: 'firstLoner',
  kieu: '(string[] authors) -> string',
  en: `<p>The lecturer exports the class group chat as the list of message authors in time order, <code>authors</code>. To encourage quiet students, she wants the <b>first</b> student (in chat order) who posted <b>exactly one</b> message all week.</p>
<p>Write <code>firstLoner(authors)</code> returning that name, or <code>""</code> if everybody posted 0 or at least 2 times. Names are case-sensitive. (Same idea as LeetCode "First Unique Character in a String", on names instead of letters.)</p>`,
  vi: `<p>Giảng viên xuất nhóm chat của lớp thành danh sách tác giả các tin nhắn theo thứ tự thời gian, <code>authors</code>. Để khích lệ các bạn ít nói, cô muốn tìm sinh viên <b>đầu tiên</b> (theo thứ tự chat) chỉ gửi <b>đúng một</b> tin cả tuần.</p>
<p>Viết <code>firstLoner(authors)</code> trả về tên đó, hoặc <code>""</code> nếu ai cũng gửi 0 hoặc từ 2 tin trở lên. Tên phân biệt hoa thường. (Cùng ý với "First Unique Character in a String" trên LeetCode, trên tên thay vì chữ cái.)</p>`,
  dauVao: ['authors — array of strings (names).', 'authors — mảng chuỗi (tên).'],
  dauRa: ['string — the first name that occurs exactly once, or "".', 'string — tên đầu tiên xuất hiện đúng một lần, hoặc "".'],
  rangBuoc: [['0 ≤ authors.length ≤ 2·10⁵.', '0 ≤ authors.length ≤ 2·10⁵.'], ['Target: O(n). Counting each name with indexOf/lastIndexOf or a nested loop is O(n²).', 'Mục tiêu: O(n). Đếm từng tên bằng indexOf/lastIndexOf hay vòng lồng là O(n²).']],
  goiY: [
    ['You cannot know a student posted only once until you have seen the WHOLE chat — so one pass is not enough.', 'Bạn không thể biết một bạn chỉ gửi một lần cho tới khi đã xem HẾT đoạn chat — nên một lượt là không đủ.'],
    ['Pass 1: count every name in a <code>Map</code>. Pass 2: walk the list again in order and return the first name whose count is 1.', 'Lượt 1: đếm mọi tên bằng một <code>Map</code>. Lượt 2: đi lại danh sách theo thứ tự và trả về tên đầu tiên có số đếm bằng 1.'],
  ],
  loi: [
    ['Returning the first name of the <code>Map</code> iteration with count 1: a Map keeps first-insertion order, which happens to work — but iterating an object with numeric-looking keys does not (keys like "2" are sorted first).', 'Trả tên đầu tiên khi duyệt <code>Map</code> có số đếm 1: Map giữ thứ tự chèn lần đầu, nên tình cờ vẫn đúng — nhưng duyệt object có khoá trông như số thì không (khoá kiểu "2" được xếp lên đầu).'],
    ['<code>authors.indexOf(a) === authors.lastIndexOf(a)</code> for every name: correct but O(n²) — times out on 2·10⁵ messages.', '<code>authors.indexOf(a) === authors.lastIndexOf(a)</code> cho mọi tên: đúng nhưng O(n²) — hết giờ với 2·10⁵ tin.'],
    ['Lower-casing names: "An" and "an" are different accounts here.', 'Chuyển tên về chữ thường: ở đây "An" và "an" là hai tài khoản khác nhau.'],
  ],
  gt: ['Uniqueness is a property of the whole list, so it needs a full counting pass; order is a property of the original list, so the answer comes from a second pass over it. Two linear passes with O(1) expected Map operations: O(n) time, O(k) memory for k distinct names. Using a plain object as the counter breaks the order guarantee for names like "2" and is open to keys such as "__proto__" — a Map has neither problem.', 'Tính duy nhất là thuộc tính của cả danh sách, nên cần một lượt đếm trọn; thứ tự là thuộc tính của danh sách gốc, nên đáp án đến từ lượt thứ hai trên nó. Hai lượt tuyến tính với thao tác Map O(1) kỳ vọng: O(n) thời gian, O(k) bộ nhớ cho k tên khác nhau. Dùng object thường làm bộ đếm phá vỡ đảm bảo thứ tự với tên kiểu "2" và dễ dính khoá như "__proto__" — Map không mắc lỗi nào trong hai lỗi đó.'],
  kn: ['hash map', 'frequency count'],
  tns: [tn('frequency count', 'đếm tần suất'), tn('two-pass', 'hai lượt duyệt'), tn('insertion order', 'thứ tự chèn')],
  dau: `/**
 * authors: string[] — message authors in time order
 * returns the first author who posted exactly once, or ""
 */
function firstLoner(authors) {
  // Write your solution here
  return authors.length ? authors[0] : '';
}
`,
  giai: '// Reference solution — count with a Map, then scan again in the original order.\n' + nguon(firstLoner),
  viDu: vd('firstLoner', firstLoner,
    [[['Minh', 'Lan', 'Minh', 'Huy', 'Lan', 'Trang']], 'Minh and Lan posted twice; Huy is the first who posted once.', 'Minh và Lan gửi hai lần; Huy là người đầu tiên chỉ gửi một lần.'],
    [[['An', 'an', 'An']], 'Case-sensitive: "an" posted once.', 'Phân biệt hoa thường: "an" gửi một lần.']),
  cases: [
    { args: [['Minh', 'Lan', 'Minh', 'Huy', 'Lan', 'Trang']] },
    { args: [['An', 'an', 'An']] },
    { args: [['Bao', 'Bao']], moTa: ['Nobody posted once', 'Không ai gửi đúng một lần'] },
    { args: [[]], an: true },
    { args: [['Solo']], an: true },
    { args: [['5', 'b', '3', 'b']], an: true, moTa: ['Number-like names keep chat order', 'Tên trông như số vẫn giữ thứ tự chat'] },
    { args: [['a', 'b', 'c', 'c', 'b', 'a', 'd', 'e']], an: true },
    { args: [['__proto__', 'constructor', '__proto__']], an: true, moTa: ['Names that break a plain object', 'Tên làm hỏng object thường'] },
  ],
  perf: [{
    moTa: ['Performance: 200 000 messages (indexOf/lastIndexOf per message times out)', 'Hiệu năng: 200 000 tin (indexOf/lastIndexOf cho mỗi tin thì hết giờ)'],
    than: 'var a = []; for (var i = 0; i < 199999; i++) a.push("sv" + (i % 99999)); a.push("lastOne"); return firstLoner(a);',
  }],
  saiMau: [
    { ten: ['indexOf === lastIndexOf for every name, O(n²)', 'indexOf === lastIndexOf cho mọi tên, O(n²)'], chiHieuNang: true, ma: 'function firstLoner(authors) {\n  for (var i = 0; i < authors.length; i++) if (authors.indexOf(authors[i]) === authors.lastIndexOf(authors[i])) return authors[i];\n  return "";\n}\n' },
    { ten: ['Plain object as the counter, iterate its keys', 'Object thường làm bộ đếm, duyệt khoá của nó'], ma: 'function firstLoner(authors) {\n  var c = {};\n  authors.forEach(function (a) { c[a] = (c[a] || 0) + 1; });\n  for (var k in c) if (c[k] === 1) return k;\n  return "";\n}\n' },
  ],
});

/* ── 6. Set + chỉ bắt đầu đếm ở đầu chuỗi ── */
function longestIdRun(ids) {
  const set = new Set(ids);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;          // not the START of a run: its run is counted from the smaller end
    let len = 1;
    while (set.has(x + len)) len++;         // walk up the run once
    if (len > best) best = len;
  }
  return best;
}
const D6 = bai({
  ten: 'Lost student cards: the longest run of consecutive IDs that were found', kho: 'MEDIUM', phut: 20, ham: 'longestIdRun',
  kieu: '(int[] ids) -> int',
  en: `<p>The lost-and-found office logs the ID numbers on the student cards it receives, in no particular order (the same card may be handed in twice; old test cards have negative numbers). To find the class that lost a whole box of cards, it wants the length of the <b>longest run of consecutive ID numbers</b> that all appear in the log, e.g. 1801, 1802, 1803, 1804.</p>
<p>Write <code>longestIdRun(ids)</code> in O(n) expected time. (Same idea as LeetCode "Longest Consecutive Sequence".)</p>`,
  vi: `<p>Phòng giữ đồ thất lạc ghi số ID trên các thẻ sinh viên nhận được, không theo thứ tự nào (cùng một thẻ có thể được nộp hai lần; thẻ thử cũ có số âm). Để tìm lớp làm mất cả hộp thẻ, phòng muốn biết độ dài của <b>dãy số ID liên tiếp dài nhất</b> mà mọi số đều có trong nhật ký, ví dụ 1801, 1802, 1803, 1804.</p>
<p>Viết <code>longestIdRun(ids)</code> trong O(n) kỳ vọng. (Cùng ý với "Longest Consecutive Sequence" trên LeetCode.)</p>`,
  dauVao: ['ids — array of integers (may repeat, may be negative).', 'ids — mảng số nguyên (có thể trùng, có thể âm).'],
  dauRa: ['number — length of the longest run of consecutive integers present.', 'number — độ dài dãy số nguyên liên tiếp dài nhất có mặt.'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; |ids[i]| ≤ 10⁹.', '0 ≤ n ≤ 2·10⁵; |ids[i]| ≤ 10⁹.'], ['Target: O(n) with a Set (sorting, O(n log n), is also accepted). Walking up from EVERY number is O(n²) on one long run.', 'Mục tiêu: O(n) với Set (sắp xếp, O(n log n), cũng được chấp nhận). Đi lên từ MỌI số là O(n²) trên một dãy dài.']],
  goiY: [
    ['Put everything in a <code>Set</code> so "is x present?" is O(1). From x you can walk x + 1, x + 2, … while present.', 'Đưa hết vào một <code>Set</code> để "x có không?" là O(1). Từ x bạn có thể đi x + 1, x + 2, … khi còn có mặt.'],
    ['Walking from every x repeats work: from 1801 you count 4, from 1802 you count 3 again… Only start walking when <code>x − 1</code> is NOT in the set — x is then the start of its run.', 'Đi từ mọi x là làm lặp: từ 1801 đếm 4, từ 1802 lại đếm 3… Chỉ bắt đầu đi khi <code>x − 1</code> KHÔNG có trong tập — khi đó x là điểm đầu của dãy.'],
  ],
  loi: [
    ['Walking up from every number: a run of 2·10⁵ consecutive IDs costs ~2·10¹⁰ steps.', 'Đi lên từ mọi số: một dãy 2·10⁵ ID liên tiếp tốn ~2·10¹⁰ bước.'],
    ['Sorting and counting neighbours that differ by 1 but forgetting duplicates: <code>[1, 2, 2, 3]</code> is a run of 3, not "broken" at the repeated 2.', 'Sắp rồi đếm các số liền kề chênh 1 nhưng quên phần tử trùng: <code>[1, 2, 2, 3]</code> là dãy dài 3, không bị "đứt" ở số 2 lặp lại.'],
    ['<code>ids.sort()</code> without a comparator sorts as strings (−1 after −10, 10 before 9).', '<code>ids.sort()</code> không comparator sắp như chuỗi (−1 sau −10, 10 trước 9).'],
  ],
  gt: ['Each run is walked exactly once — from its smallest element, the only one whose predecessor is missing — and every other element is skipped with a single O(1) lookup. So the total work is O(n) expected time plus O(n) memory for the Set. Sorting first gives O(n log n) and is a perfectly good interview answer; the trap is the O(n²) version that restarts the walk from every element.', 'Mỗi dãy được đi đúng một lần — từ phần tử nhỏ nhất, phần tử duy nhất không có số liền trước — và mọi phần tử khác bị bỏ qua bằng một lần tra O(1). Vậy tổng công là O(n) kỳ vọng cộng O(n) bộ nhớ cho Set. Sắp trước cho O(n log n) và vẫn là câu trả lời phỏng vấn tốt; cái bẫy là bản O(n²) bắt đầu đi lại từ mọi phần tử.'],
  kn: ['hash set', 'run detection'],
  tns: [tn('hash set', 'tập băm'), tn('run / streak', 'dãy liên tiếp'), tn('amortised O(n)', 'O(n) khấu hao')],
  dau: `/**
 * ids: number[]
 * returns the length of the longest run of consecutive integers present in ids
 */
function longestIdRun(ids) {
  // Write your solution here
  return ids.length ? 1 : 0;
}
`,
  giai: '// Reference solution — Set; walk only from numbers whose predecessor is missing.\n' + nguon(longestIdRun),
  viDu: vd('longestIdRun', longestIdRun,
    [[[1803, 77, 1801, 1804, 5, 1802, 76]], '1801–1804 is a run of 4; 76–77 a run of 2.', '1801–1804 là dãy dài 4; 76–77 dài 2.'],
    [[[0, -1, 1, 1, -2]], 'Duplicates do not break a run: −2…1 has length 4.', 'Phần tử trùng không làm đứt dãy: −2…1 dài 4.']),
  cases: [
    { args: [[1803, 77, 1801, 1804, 5, 1802, 76]] },
    { args: [[0, -1, 1, 1, -2]] },
    { args: [[]], moTa: ['No cards', 'Không có thẻ'] },
    { args: [[42]], an: true },
    { args: [[7, 7, 7]], an: true },
    { args: [[4, 4, 5, 5, 6, 6, 7]], an: true, moTa: ['Duplicates inside the run', 'Phần tử trùng nằm giữa dãy'] },
    { args: [[10, 9, 1, 3, 2]], an: true, moTa: ['Numeric, not string order', 'Thứ tự số, không phải chuỗi'] },
    { args: [[1000000000, -1000000000, 999999999]], an: true },
    { args: [[5, 6, 100, 101, 102, 7, 8, 103, 104, 105]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 IDs forming one long run, shuffled (walking from every ID times out)', 'Hiệu năng: 200 000 ID tạo một dãy dài, đã xáo (đi từ mọi ID thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 500000 - i; for (var j = n - 1; j > 0; j--) { var k = R(j + 1), t = a[j]; a[j] = a[k]; a[k] = t; } a.push(-7, 1000000); return longestIdRun(a);',
  }],
  saiMau: [
    { ten: ['Walk up from every number, O(n²)', 'Đi lên từ mọi số, O(n²)'], chiHieuNang: true, ma: 'function longestIdRun(ids) {\n  var s = new Set(ids), best = 0;\n  s.forEach(function (x) { var l = 1; while (s.has(x + l)) l++; if (l > best) best = l; });\n  return best;\n}\n' },
    { ten: ['Sorted scan where a duplicate breaks the run', 'Quét sau khi sắp, phần tử trùng làm đứt dãy'], ma: 'function longestIdRun(ids) {\n  if (!ids.length) return 0;\n  var a = ids.slice().sort(function (x, y) { return x - y; }), best = 1, cur = 1;\n  for (var i = 1; i < a.length; i++) { if (a[i] === a[i - 1] + 1) cur++; else cur = 1; if (cur > best) best = cur; }\n  return best;\n}\n' },
  ],
});

/* ── 7. Băm hệ số góc đã chuẩn hoá ── */
function maxOnOneLine(points) {
  const gcd = (a, b) => { while (b) { const t = a % b; a = b; b = t; } return a; };
  let best = 0;
  for (let i = 0; i < points.length; i++) {
    const slopes = new Map(); // direction from point i (reduced, sign-normalised) → how many points lie that way
    let same = 0, local = 0;
    for (let j = i + 1; j < points.length; j++) {
      let dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1];
      if (dx === 0 && dy === 0) { same++; continue; }       // a second sensor at the very same spot
      const g = gcd(Math.abs(dx), Math.abs(dy));
      dx /= g; dy /= g;
      if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; } // (2, 4) and (-1, -2) are the same line
      const key = dx * 40001 + (dy + 20000);                 // 0 ≤ dx ≤ 2·10⁴, |dy| ≤ 2·10⁴ ⇒ unique small-integer key
      const c = (slopes.get(key) || 0) + 1;
      slopes.set(key, c);
      if (c > local) local = c;
    }
    best = Math.max(best, local + same + 1);                 // point i itself + duplicates + best direction
  }
  return best;
}
const D7 = bai({
  ten: 'Drone survey: the most sensors on one straight line', kho: 'HARD', phut: 35, ham: 'maxOnOneLine',
  kieu: '(int[][] points) -> int',
  en: `<p>A drone will fly <b>one straight line</b> over the rice fields to read soil sensors by short-range radio, and it only reads sensors lying exactly on its path. Sensor positions are integer grid coordinates <code>points[i] = [x, y]</code>; two sensors may sit at the same spot (both are read).</p>
<p>Write <code>maxOnOneLine(points)</code> returning the maximum number of sensors on one straight line. (Same idea as LeetCode "Max Points on a Line", including duplicate points.)</p>`,
  vi: `<p>Một drone sẽ bay <b>một đường thẳng</b> qua cánh đồng để đọc cảm biến đất bằng sóng tầm ngắn, và chỉ đọc được cảm biến nằm đúng trên đường bay. Vị trí cảm biến là toạ độ nguyên <code>points[i] = [x, y]</code>; hai cảm biến có thể nằm cùng một chỗ (đều được đọc).</p>
<p>Viết <code>maxOnOneLine(points)</code> trả về số cảm biến tối đa nằm trên một đường thẳng. (Cùng ý với "Max Points on a Line" trên LeetCode, có tính điểm trùng.)</p>`,
  dauVao: ['points — array of [x, y] integers.', 'points — mảng các [x, y] nguyên.'],
  dauRa: ['number — the maximum number of points on one line.', 'number — số điểm tối đa trên một đường thẳng.'],
  rangBuoc: [['0 ≤ n ≤ 2000; |x|, |y| ≤ 10⁴.', '0 ≤ n ≤ 2000; |x|, |y| ≤ 10⁴.'], ['Target: O(n²) hash-map work. Testing every pair against every third point is O(n³) ≈ 4·10⁹.', 'Mục tiêu: O(n²) thao tác hash map. Thử mọi cặp với mọi điểm thứ ba là O(n³) ≈ 4·10⁹.']],
  goiY: [
    ['Fix one point P. Every line through P is a direction from P; the points on the same line through P share the same direction.', 'Cố định một điểm P. Mỗi đường thẳng qua P là một hướng từ P; các điểm trên cùng đường qua P có chung hướng.'],
    ['Represent a direction exactly — no floating-point slopes: divide (dx, dy) by gcd(|dx|, |dy|) and fix the sign (dx &gt; 0, or dx = 0 and dy &gt; 0). Count directions in a Map.', 'Biểu diễn hướng chính xác — không dùng hệ số góc số thực: chia (dx, dy) cho gcd(|dx|, |dy|) và cố định dấu (dx &gt; 0, hoặc dx = 0 và dy &gt; 0). Đếm hướng bằng Map.'],
    ['Points identical to P lie on EVERY line through P: count them separately and add them to the best direction (+1 for P itself).', 'Điểm trùng với P nằm trên MỌI đường qua P: đếm riêng rồi cộng vào hướng tốt nhất (+1 cho chính P).'],
  ],
  loi: [
    ['Using <code>dy / dx</code> as the key: vertical lines divide by 0, and 1/3 vs 2/6 can differ in floating point for large coordinates.', 'Dùng <code>dy / dx</code> làm khoá: đường thẳng đứng chia cho 0, và 1/3 với 2/6 có thể khác nhau ở số thực khi toạ độ lớn.'],
    ['Not normalising the sign: (1, 2) and (−1, −2) are the same line but different keys.', 'Không chuẩn hoá dấu: (1, 2) và (−1, −2) là cùng một đường nhưng khác khoá.'],
    ['Ignoring duplicate points, or counting them as a direction of their own.', 'Bỏ qua điểm trùng, hoặc coi chúng là một hướng riêng.'],
    ['Testing every pair against every other point: O(n³) ⇒ times out at n = 2000.', 'Thử mọi cặp với mọi điểm khác: O(n³) ⇒ hết giờ khi n = 2000.'],
  ],
  gt: ['Any line containing at least two points passes through its first point P (in index order) and is identified, among lines through P, by its reduced direction. Hashing the exact integer pair (dx/g, dy/g) with a fixed sign groups precisely the points on that line; duplicates of P are added to every line. Each pair is examined once: O(n² log C) time (gcd), O(n) memory per anchor. Floating-point slopes are the classic bug: they fail on vertical lines and can merge or split lines through rounding.', 'Mọi đường chứa ít nhất hai điểm đều đi qua điểm đầu tiên P của nó (theo thứ tự chỉ số) và được nhận diện, trong các đường qua P, bằng hướng đã rút gọn. Băm chính xác cặp số nguyên (dx/g, dy/g) với dấu cố định gom đúng các điểm trên đường đó; điểm trùng P được cộng vào mọi đường. Mỗi cặp xét một lần: O(n² log C) thời gian (gcd), O(n) bộ nhớ cho mỗi điểm neo. Hệ số góc số thực là lỗi kinh điển: nó hỏng với đường thẳng đứng và có thể gộp hay tách nhầm đường do làm tròn.'],
  kn: ['hash map', 'geometry', 'gcd normalisation'],
  tns: [tn('collinear', 'thẳng hàng'), tn('gcd', 'ước chung lớn nhất'), tn('canonical form', 'dạng chuẩn tắc')],
  dau: `/**
 * points: [x, y][] (integers, duplicates allowed)
 * returns the maximum number of points on one straight line
 */
function maxOnOneLine(points) {
  // Write your solution here
  return Math.min(points.length, 2);
}
`,
  giai: '// Reference solution — for each anchor, hash the reduced, sign-normalised direction to every later point.\n' + nguon(maxOnOneLine),
  viDu: vd('maxOnOneLine', maxOnOneLine,
    [[[[0, 0], [2, 1], [4, 2], [1, 3], [6, 3], [5, 5]]], '(0,0), (2,1), (4,2), (6,3) lie on y = x/2 ⇒ 4.', '(0,0), (2,1), (4,2), (6,3) nằm trên y = x/2 ⇒ 4.'],
    [[[[3, 3], [3, 3], [3, 9], [7, 1]]], 'Two sensors at (3,3) and one at (3,9): the vertical line x = 3 reads 3.', 'Hai cảm biến ở (3,3) và một ở (3,9): đường thẳng đứng x = 3 đọc được 3.']),
  cases: [
    { args: [[[0, 0], [2, 1], [4, 2], [1, 3], [6, 3], [5, 5]]] },
    { args: [[[3, 3], [3, 3], [3, 9], [7, 1]]] },
    { args: [[]], moTa: ['No sensors', 'Không có cảm biến'] },
    { args: [[[5, -5]]], an: true },
    { args: [[[1, 1], [1, 1], [1, 1]]], an: true, moTa: ['All at one spot', 'Tất cả cùng một chỗ'] },
    { args: [[[0, 0], [1, 1], [2, 2], [-3, -3], [1, 0], [2, 0], [3, 0], [4, 0]]], an: true },
    { args: [[[0, 0], [10000, 9999], [-10000, -9999], [1, 1], [9999, 9998]]], an: true, moTa: ['Nearly equal slopes', 'Hệ số góc gần bằng nhau'] },
    { args: [[[2, 0], [2, 5], [2, -7], [0, 2], [5, 2]]], an: true, moTa: ['A vertical line', 'Một đường thẳng đứng'] },
    { args: [[[1, 2], [2, 4], [-1, -2], [-2, -4], [3, 5]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 2 000 sensors (testing each pair against every point times out)', 'Hiệu năng: 2 000 cảm biến (thử mỗi cặp với mọi điểm thì hết giờ)'],
    than: 'var p = []; for (var i = 0; i < 1700; i++) p.push([R(20001) - 10000, R(20001) - 10000]); for (var j = 0; j < 300; j++) p.push([-6000 + 37 * j, 4000 - 23 * j]); return maxOnOneLine(p);',
  }],
  saiMau: [
    { ten: ['Every pair × every point, O(n³)', 'Mọi cặp × mọi điểm, O(n³)'], chiHieuNang: true, ma: 'function maxOnOneLine(points) {\n  var n = points.length; if (n < 3) return n; var best = 1;\n  for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {\n    var dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1], c = 0;\n    if (dx === 0 && dy === 0) { for (var k = 0; k < n; k++) if (points[k][0] === points[i][0] && points[k][1] === points[i][1]) c++; }\n    else for (var k2 = 0; k2 < n; k2++) if (dx * (points[k2][1] - points[i][1]) === dy * (points[k2][0] - points[i][0])) c++;\n    if (c > best) best = c;\n  }\n  return best;\n}\n' },
    { ten: ['Floating-point slope dy/dx, duplicates ignored', 'Hệ số góc số thực dy/dx, bỏ qua điểm trùng'], ma: 'function maxOnOneLine(points) {\n  var best = Math.min(points.length, 1);\n  for (var i = 0; i < points.length; i++) { var m = new Map(); for (var j = i + 1; j < points.length; j++) { var s = (points[j][1] - points[i][1]) / (points[j][0] - points[i][0]); var c = (m.get(s) || 1) + 1; m.set(s, c); if (c > best) best = c; } }\n  return best;\n}\n' },
  ],
});

export default mod('dsa-1-1-hash-map', '1.1 Hash map & set: trade memory for time', [D1, D2, D3, D4, D5, D6, D7]);
