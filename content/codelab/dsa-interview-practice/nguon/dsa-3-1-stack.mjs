/** Coding Interview Prep · 3.1 — Stack: khớp ngoặc (trả vị trí lỗi), ngăn xếp đơn điệu, stack nhớ thêm thông tin, đóng góp của từng phần tử. Đề tự soạn (không trùng đề LeetCode của bài). */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

/* ── 1. Khớp ngoặc: vị trí ngoặc lỗi đầu tiên (để tô đỏ trong trình soạn thảo) ── */
function firstBadBracket(code) {
  var OPEN = { ')': '(', ']': '[', '}': '{' }; // closing -> the opener it needs
  var stack = []; // INDEXES of openers still waiting for their partner
  for (var i = 0; i < code.length; i++) {
    var ch = code[i];
    if (ch === '(' || ch === '[' || ch === '{') stack.push(i);
    else if (OPEN[ch]) {
      // a closer must match the MOST RECENT unclosed opener — that is the top of the stack
      if (!stack.length || code[stack[stack.length - 1]] !== OPEN[ch]) return i;
      stack.pop();
    }
    // every other character (letters, quotes, spaces) is ignored
  }
  // leftovers: the earliest unclosed opener sits at the BOTTOM of the stack
  return stack.length ? stack[0] : -1;
}
const D1 = bai({
  ten: 'Editor lint: the first bracket to underline', kho: 'EASY', phut: 15, ham: 'firstBadBracket', kieu: '(string code) -> int',
  en: `<p>The code editor in CT Work's snippet box underlines the <b>first</b> bracket that breaks the structure, so a student sees where their <code>if</code> block went wrong before pressing Run. Brackets are <code>()</code>, <code>[]</code> and <code>{}</code>; every other character is ignored.</p>
<p>Write <code>firstBadBracket(code)</code> returning the index to underline:</p>
<ul><li>scanning left to right, the first <b>closing</b> bracket that has no opener waiting, or whose most recent unclosed opener is of a different kind ⇒ its index;</li>
<li>if the scan ends cleanly but some openers were never closed ⇒ the index of the <b>earliest</b> unclosed opener;</li>
<li>a perfectly balanced snippet ⇒ <code>-1</code>.</li></ul>`,
  vi: `<p>Trình soạn thảo trong ô đoạn mã của CT Work gạch chân ngoặc <b>đầu tiên</b> làm vỡ cấu trúc, để sinh viên thấy khối <code>if</code> sai ở đâu trước khi bấm Chạy. Ngoặc gồm <code>()</code>, <code>[]</code>, <code>{}</code>; mọi ký tự khác bỏ qua.</p>
<p>Viết <code>firstBadBracket(code)</code> trả về chỉ số cần gạch chân:</p>
<ul><li>quét trái sang phải, ngoặc <b>đóng</b> đầu tiên mà không có ngoặc mở nào đang chờ, hoặc ngoặc mở chưa đóng gần nhất lại khác loại ⇒ chỉ số của nó;</li>
<li>nếu quét hết êm nhưng còn ngoặc mở chưa đóng ⇒ chỉ số ngoặc mở chưa đóng <b>sớm nhất</b>;</li>
<li>đoạn mã cân bằng hoàn toàn ⇒ <code>-1</code>.</li></ul>`,
  dauVao: ['code — a string (0 ≤ length ≤ 2·10⁵).', 'code — một chuỗi (0 ≤ độ dài ≤ 2·10⁵).'],
  dauRa: ['An index, or -1.', 'Một chỉ số, hoặc -1.'],
  rangBuoc: [['0 ≤ code.length ≤ 200 000.', '0 ≤ code.length ≤ 200 000.'], ['Target: O(n) time, O(n) memory.', 'Mục tiêu: O(n) thời gian, O(n) bộ nhớ.']],
  goiY: [
    ['A closing bracket must match the opener that was opened LAST and is still open — "last in, first out" is a stack.', 'Ngoặc đóng phải khớp ngoặc mở được mở SAU CÙNG mà vẫn còn mở — "vào sau, ra trước" chính là stack.'],
    ['Push the <b>index</b> of each opener, not the character: you can still read the character with <code>code[index]</code>, and at the end <code>stack[0]</code> is the earliest unclosed one.', 'Đẩy <b>chỉ số</b> của ngoặc mở, không đẩy ký tự: vẫn đọc được ký tự bằng <code>code[index]</code>, và cuối cùng <code>stack[0]</code> là ngoặc chưa đóng sớm nhất.'],
  ],
  loi: [
    ['Counting each bracket type separately: <code>"([)]"</code> has one of each pair and looks balanced, but the <code>)</code> at index 2 closes a <code>[</code>.', 'Đếm riêng từng loại ngoặc: <code>"([)]"</code> có đủ mỗi cặp một cái nên trông cân bằng, nhưng <code>)</code> ở chỉ số 2 lại đóng một <code>[</code>.'],
    ['Reporting the top of the stack at the end: for <code>"(("</code> that is index 1, but the bracket that was never closed FIRST is index 0.', 'Báo đỉnh stack ở cuối: với <code>"(("</code> đó là chỉ số 1, nhưng ngoặc bị bỏ dở SỚM NHẤT là chỉ số 0.'],
    ['Calling <code>stack[stack.length - 1]</code> on an empty stack for an input like <code>")"</code> — check emptiness first.', 'Đọc <code>stack[stack.length - 1]</code> khi stack rỗng với đầu vào như <code>")"</code> — kiểm rỗng trước.'],
  ],
  gt: ['Brackets nest, so the only opener a closer may match is the most recent one still open — exactly the top of a stack. Storing indexes keeps both facts we need: the kind (via <code>code[idx]</code>) and the position for the underline. The first violation while scanning is a closer that finds an empty stack or the wrong kind on top; if none happens, the leftovers are in opening order, so the bottom <code>stack[0]</code> is the earliest. Each character is pushed and popped at most once ⇒ O(n) time, O(n) memory in the worst case (all openers).', 'Ngoặc lồng nhau, nên ngoặc đóng chỉ được khớp với ngoặc mở gần nhất còn đang mở — đúng là đỉnh stack. Lưu chỉ số giữ được cả hai điều cần: loại ngoặc (qua <code>code[idx]</code>) và vị trí để gạch chân. Lỗi đầu tiên khi quét là một ngoặc đóng gặp stack rỗng hoặc đỉnh sai loại; nếu không có, phần còn lại nằm theo thứ tự mở, nên đáy <code>stack[0]</code> là sớm nhất. Mỗi ký tự được đẩy và lấy ra tối đa một lần ⇒ O(n) thời gian, O(n) bộ nhớ trường hợp xấu nhất (toàn ngoặc mở).'],
  kn: ['stack', 'bracket matching'],
  tns: [tn('stack', 'ngăn xếp', 'vào sau ra trước (LIFO).'), tn('LIFO — last in, first out', 'vào sau, ra trước'), tn('opener / closer', 'ngoặc mở / ngoặc đóng')],
  dau: `/**
 * code: string
 * returns the index of the first bracket to underline, or -1 if balanced
 */
function firstBadBracket(code) {
  // Write your solution here
  return -1;
}
`,
  giai: '// Reference solution — a stack of opener INDEXES.\n' + nguon(firstBadBracket),
  cases: [
    { args: ['if (a[i] > 0) { sum += a[i]; }'], moTa: ['Balanced ⇒ -1', 'Cân bằng ⇒ -1'] },
    { args: ['([)]'], moTa: ['")" closes a "[" ⇒ 2', '")" đóng một "[" ⇒ 2'] },
    { args: ['((x)('], moTa: ['Two openers never closed: report the earliest ⇒ 0', 'Hai ngoặc mở bị bỏ dở: báo cái sớm nhất ⇒ 0'] },
    { args: [''], an: true },
    { args: ['}'], an: true, moTa: ['Closer with nothing open ⇒ 0', 'Ngoặc đóng khi chưa mở gì ⇒ 0'] },
    { args: ['for (i = 0; i < n; i++) { if (a[i]) { x(); } '], an: true },
    { args: ['{[()()]}{'], an: true },
    { args: ['a(b[c]d)e]f'], an: true },
    { args: ['"(" + ")"'], an: true, moTa: ['Brackets inside quotes still count', 'Ngoặc trong nháy vẫn tính'] },
  ],
  perf: [{
    moTa: ['Performance: a 200 000-character snippet with one unclosed opener', 'Hiệu năng: đoạn mã 200 000 ký tự có một ngoặc mở bị bỏ dở'],
    than: 'var P = "([{", Q = ")]}", out = [], st = []; while (out.length < 199990) { var r = R(10); if (r < 4 || !st.length) { var k = R(3); st.push(k); out.push(P[k]); } else if (r < 8) out.push(Q[st.pop()]); else out.push("x"); } while (st.length) out.push(Q[st.pop()]); var p = R(out.length); out.splice(p, 0, "("); return firstBadBracket(out.join(""));',
  }],
  saiMau: [
    { ten: ['Counts each bracket type separately', 'Đếm riêng từng loại ngoặc'], ma: 'function firstBadBracket(code) {\n  var c = { "(": 0, "[": 0, "{": 0 }, m = { ")": "(", "]": "[", "}": "{" }, first = {};\n  for (var i = 0; i < code.length; i++) { var ch = code[i]; if (ch in c) { if (!c[ch]) first[ch] = i; c[ch]++; } else if (m[ch]) { if (!c[m[ch]]) return i; c[m[ch]]--; } }\n  var best = -1; for (var k in c) if (c[k] && (best < 0 || first[k] < best)) best = first[k];\n  return best;\n}\n' },
    { ten: ['Reports the TOP of the stack at the end', 'Báo ĐỈNH stack ở cuối'], ma: 'function firstBadBracket(code) {\n  var m = { ")": "(", "]": "[", "}": "{" }, st = [];\n  for (var i = 0; i < code.length; i++) { var ch = code[i]; if ("([{".includes(ch)) st.push(i); else if (m[ch]) { if (!st.length || code[st[st.length - 1]] !== m[ch]) return i; st.pop(); } }\n  return st.length ? st[st.length - 1] : -1;\n}\n' },
  ],
});

/* ── 2. Ngăn xếp đơn điệu: phút gần nhất trước đó có lưu lượng CAO HƠN ── */
function previousHigher(counts) {
  var res = new Array(counts.length);
  var stack = []; // indexes; their counts are strictly DECREASING from bottom to top
  for (var i = 0; i < counts.length; i++) {
    // anything not higher than counts[i] can never be "the previous higher" for i or anyone after i
    while (stack.length && counts[stack[stack.length - 1]] <= counts[i]) stack.pop();
    res[i] = stack.length ? stack[stack.length - 1] : -1;
    stack.push(i);
  }
  return res;
}
const D2 = bai({
  ten: 'Traffic spikes: the previous busier minute', kho: 'MEDIUM', phut: 20, ham: 'previousHigher', kieu: '(int[] counts) -> int[]',
  en: `<p>The API gateway of the FPT course portal stores <code>counts[i]</code> = number of requests in minute <code>i</code>. When a minute looks busy, the on-call engineer asks: "when was the last minute that was even <b>busier</b>?" — that tells them whether this is a new peak or just a small wave.</p>
<p>Write <code>previousHigher(counts)</code> returning an array <code>res</code> where <code>res[i]</code> is the largest index <code>j &lt; i</code> with <code>counts[j] &gt; counts[i]</code> (strictly greater), or <code>-1</code> if there is none.</p>`,
  vi: `<p>Cổng API của cổng học tập FPT lưu <code>counts[i]</code> = số request trong phút <code>i</code>. Khi một phút trông đông, kỹ sư trực hỏi: "lần gần nhất có phút còn <b>đông hơn</b> là khi nào?" — để biết đây là đỉnh mới hay chỉ một gợn sóng nhỏ.</p>
<p>Viết <code>previousHigher(counts)</code> trả về mảng <code>res</code> với <code>res[i]</code> là chỉ số lớn nhất <code>j &lt; i</code> có <code>counts[j] &gt; counts[i]</code> (lớn hơn hẳn), hoặc <code>-1</code> nếu không có.</p>`,
  dauVao: ['counts — array of non-negative integers.', 'counts — mảng số nguyên không âm.'],
  dauRa: ['number[] of the same length.', 'number[] cùng độ dài.'],
  rangBuoc: [['0 ≤ counts.length ≤ 200 000; 0 ≤ counts[i] ≤ 10⁹.', '0 ≤ counts.length ≤ 200 000; 0 ≤ counts[i] ≤ 10⁹.'], ['Target: O(n) time.', 'Mục tiêu: O(n) thời gian.']],
  goiY: [
    ['Walking backwards from i works, but a steadily growing traffic curve makes every walk go all the way back: O(n²). What can you forget forever?', 'Đi lùi từ i thì đúng, nhưng một đường lưu lượng tăng đều làm mọi lần đi lùi chạy tới đầu mảng: O(n²). Cái gì có thể quên vĩnh viễn?'],
    ['If an earlier minute j has <code>counts[j] ≤ counts[i]</code>, minute i is both later and at least as busy — j can never be the answer for anyone after i. Pop such j from a stack; the top that survives is the answer.', 'Nếu phút j trước đó có <code>counts[j] ≤ counts[i]</code>, phút i vừa muộn hơn vừa đông ít nhất bằng — j không bao giờ là đáp án cho ai sau i nữa. Lấy những j đó khỏi stack; đỉnh còn lại chính là đáp án.'],
  ],
  loi: [
    ['Popping with <code>&lt;</code> instead of <code>&lt;=</code>: an equal minute stays on the stack and is reported as "busier" (for <code>[5, 5]</code> you would answer <code>[-1, 0]</code> instead of <code>[-1, -1]</code>).', 'Lấy ra với <code>&lt;</code> thay vì <code>&lt;=</code>: phút bằng nhau còn nằm trên stack và bị báo là "đông hơn" (với <code>[5, 5]</code> sẽ ra <code>[-1, 0]</code> thay vì <code>[-1, -1]</code>).'],
    ['Pushing the count instead of the index: you then know <i>how busy</i> the previous peak was but not <i>when</i>.', 'Đẩy số đếm thay vì chỉ số: khi đó biết đỉnh trước <i>đông bao nhiêu</i> nhưng không biết <i>khi nào</i>.'],
    ['Walking backwards for every minute: fine on random data, O(n²) on a rising curve — the large check is exactly that.', 'Đi lùi cho mỗi phút: ổn với dữ liệu ngẫu nhiên, O(n²) với đường tăng dần — kiểm lớn chính là trường hợp đó.'],
  ],
  gt: ['The stack keeps only the minutes that can still be somebody\'s answer: going from bottom to top they are later and strictly less busy, so the counts are strictly decreasing — a <b>monotonic stack</b>. For minute i we pop everything not higher than it (those are dominated by i forever), and whatever is left on top is the latest strictly-higher minute. Each index is pushed once and popped at most once, so all the while-loops together run at most n times ⇒ O(n) amortised time, O(n) memory.', 'Stack chỉ giữ những phút còn có thể là đáp án của ai đó: từ đáy lên đỉnh chúng muộn dần và ít đông hơn hẳn, nên số đếm giảm ngặt — một <b>monotonic stack (ngăn xếp đơn điệu)</b>. Với phút i ta lấy ra mọi phút không cao hơn nó (chúng bị i lấn át mãi mãi), cái còn lại trên đỉnh là phút gần nhất cao hơn hẳn. Mỗi chỉ số vào một lần, ra tối đa một lần, nên tất cả vòng while cộng lại chạy tối đa n lần ⇒ O(n) khấu hao, O(n) bộ nhớ.'],
  kn: ['monotonic stack', 'previous greater element'],
  tns: [tn('monotonic stack', 'ngăn xếp đơn điệu', 'stack mà giá trị luôn tăng (hoặc giảm) từ đáy lên đỉnh.'), tn('dominated', 'bị lấn át', 'không bao giờ còn là đáp án tốt hơn.'), tn('amortised O(n)', 'O(n) khấu hao', 'tổng chi phí cả lượt là O(n) dù một bước có thể tốn nhiều.')],
  dau: `/**
 * counts: number[] — requests per minute
 * returns res[i] = latest j < i with counts[j] > counts[i], or -1
 */
function previousHigher(counts) {
  // Write your solution here
  return counts.map(function () { return -1; });
}
`,
  giai: '// Reference solution — monotonic (strictly decreasing) stack of indexes.\n' + nguon(previousHigher),
  cases: [
    { args: [[120, 80, 95, 60, 200, 150]] },
    { args: [[5, 5, 5]], moTa: ['Equal is not busier ⇒ all -1', 'Bằng nhau không phải đông hơn ⇒ toàn -1'] },
    { args: [[]], an: true },
    { args: [[9, 7, 5, 3, 1]], an: true },
    { args: [[1, 2, 3, 4, 5]], an: true },
    { args: [[50, 10, 50, 20, 40, 30, 60, 0]], an: true },
    { args: [[0]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 minutes of steadily rising traffic (walking back each time is O(n²))', 'Hiệu năng: 200 000 phút lưu lượng tăng đều (mỗi lần đi lùi là O(n²))'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 3 * i + R(5); var r = previousHigher(a), s = 0, neg = 0; for (var j = 0; j < n; j++) { if (r[j] < 0) neg++; else s += r[j]; } return { length: r.length, minusOnes: neg, sumOfIndexes: s, last: r[n - 1] };',
  }],
  saiMau: [
    { ten: ['O(n²): walk backwards from every minute', 'O(n²): đi lùi từ mỗi phút'], chiHieuNang: true, ma: 'function previousHigher(counts) {\n  var res = [];\n  for (var i = 0; i < counts.length; i++) { var j = i - 1; while (j >= 0 && counts[j] <= counts[i]) j--; res.push(j); }\n  return res;\n}\n' },
    { ten: ['Pops with < (equal counted as busier)', 'Lấy ra với < (bằng nhau bị tính là đông hơn)'], ma: 'function previousHigher(counts) {\n  var res = [], st = [];\n  for (var i = 0; i < counts.length; i++) { while (st.length && counts[st[st.length - 1]] < counts[i]) st.pop(); res.push(st.length ? st[st.length - 1] : -1); st.push(i); }\n  return res;\n}\n' },
  ],
});

/* ── 3. Stack nhớ thêm thông tin: giỏ hàng có hoàn tác + món đắt nhất ── */
function cartMax(ops) {
  var stack = []; // each entry: [price, the max price of the cart at the moment this item was added]
  var out = [];
  for (var i = 0; i < ops.length; i++) {
    var op = ops[i];
    if (op === 'undo') { if (stack.length) stack.pop(); }          // undo on an empty cart does nothing
    else if (op === 'max') out.push(stack.length ? stack[stack.length - 1][1] : null);
    else {                                                         // "add <price>"
      var price = Number(op.slice(4));
      var best = stack.length ? Math.max(price, stack[stack.length - 1][1]) : price;
      stack.push([price, best]); // the max BELOW never changes while this item is on top ⇒ remember it now
    }
  }
  return out;
}
const D3 = bai({
  ten: 'Shopping cart with undo: the priciest item, instantly', kho: 'MEDIUM', phut: 20, ham: 'cartMax',
  en: `<p>The campus shop app has a cart where the only way to remove items is <b>Undo</b> (it removes the most recently added item that is still in the cart). The header shows the price of the most expensive item in the cart and must refresh instantly, even for students who build carts of thousands of stationery items.</p>
<p>Write <code>cartMax(ops)</code>. Each op is one of <code>"add &lt;price&gt;"</code>, <code>"undo"</code> (does nothing if the cart is empty) or <code>"max"</code>. Return the array of answers to the <code>"max"</code> ops, in order — the highest price currently in the cart, or <code>null</code> if the cart is empty.</p>`,
  vi: `<p>App căng-tin trường có giỏ hàng mà cách duy nhất để bỏ món là <b>Hoàn tác</b> (bỏ món được thêm gần nhất còn trong giỏ). Đầu trang hiện giá món đắt nhất trong giỏ và phải cập nhật tức thì, kể cả với sinh viên dồn hàng nghìn món văn phòng phẩm.</p>
<p>Viết <code>cartMax(ops)</code>. Mỗi thao tác là <code>"add &lt;giá&gt;"</code>, <code>"undo"</code> (giỏ rỗng thì không làm gì) hoặc <code>"max"</code>. Trả về mảng câu trả lời của các thao tác <code>"max"</code>, theo thứ tự — giá cao nhất đang có trong giỏ, hoặc <code>null</code> nếu giỏ rỗng.</p>`,
  dauVao: ['ops — array of strings "add P" (P integer), "undo", "max".', 'ops — mảng chuỗi "add P" (P nguyên), "undo", "max".'],
  dauRa: ['(number | null)[] — one entry per "max".', '(number | null)[] — mỗi "max" một phần tử.'],
  rangBuoc: [['0 ≤ ops.length ≤ 200 000; 1 ≤ P ≤ 10⁷.', '0 ≤ ops.length ≤ 200 000; 1 ≤ P ≤ 10⁷.'], ['Target: O(1) per op.', 'Mục tiêu: O(1) mỗi thao tác.']],
  goiY: [
    ['Undo always removes the LAST added item — the cart is a stack. The hard part is "max" after an undo: the old maximum might be the item that just left.', 'Hoàn tác luôn bỏ món thêm SAU CÙNG — giỏ là một stack. Phần khó là "max" sau khi hoàn tác: giá cao nhất cũ có thể chính là món vừa bị bỏ.'],
    ['While an item sits on top, everything below it never changes. So when you push an item, also store "max of the cart including this item" next to it. Undo pops both; "max" reads the top.', 'Khi một món nằm trên đỉnh, mọi thứ bên dưới không đổi. Nên khi đẩy một món, lưu luôn "max của giỏ tính cả món này" bên cạnh. Hoàn tác lấy ra cả hai; "max" đọc đỉnh.'],
  ],
  loi: [
    ['Keeping a single variable <code>maxSoFar</code>: after undoing the 90 000₫ item the header still shows 90 000₫.', 'Giữ một biến <code>maxSoFar</code> duy nhất: sau khi hoàn tác món 90 000₫ đầu trang vẫn hiện 90 000₫.'],
    ['Recomputing <code>Math.max(...cart)</code> on every "max": correct, but O(n) per query — and the spread of 100 000 numbers can even throw <code>RangeError</code>.', 'Tính lại <code>Math.max(...cart)</code> ở mỗi "max": đúng, nhưng O(n) mỗi truy vấn — và spread 100 000 số còn có thể ném <code>RangeError</code>.'],
    ['Comparing prices as strings: <code>"9" &gt; "10"</code>. Convert with <code>Number()</code>.', 'So giá dạng chuỗi: <code>"9" &gt; "10"</code>. Đổi bằng <code>Number()</code>.'],
  ],
  gt: ['The max of a stack only changes at the top, so it can be stored per level: entry k remembers the max of entries 0..k. Push computes it from the previous level in O(1), pop simply discards the level and the level below already holds the right answer, and "max" reads the top. Every op is O(1), O(n) memory for the stack. This is the "stack remembers extra facts" pattern of the lesson (Min Stack) in a different shell.', 'Max của một stack chỉ đổi ở đỉnh, nên lưu được theo từng tầng: phần tử k nhớ max của các phần tử 0..k. Đẩy tính nó từ tầng trước trong O(1), lấy ra chỉ việc bỏ tầng đó và tầng dưới đã giữ sẵn đáp án đúng, còn "max" đọc đỉnh. Mọi thao tác O(1), O(n) bộ nhớ cho stack. Đây là mẫu "stack nhớ thêm thông tin" của bài (Min Stack) trong một vỏ khác.'],
  kn: ['stack', 'augmented stack'],
  tns: [tn('augmented stack', 'stack mang thêm thông tin', 'mỗi tầng lưu thêm một giá trị tổng hợp như max/min.'), tn('undo', 'hoàn tác'), tn('O(1) per operation', 'O(1) mỗi thao tác')],
  dau: `/**
 * ops: string[] — "add <price>", "undo", "max"
 * returns the answers of the "max" ops (null when the cart is empty)
 */
function cartMax(ops) {
  // Write your solution here
  var best = null, out = [];
  for (var op of ops) {
    if (op.startsWith('add ')) best = Math.max(best || 0, Number(op.slice(4)));
    else if (op === 'max') out.push(best);
  }
  return out;
}
`,
  giai: '// Reference solution — every stack level stores (price, max up to this level).\n' + nguon(cartMax),
  cases: [
    { args: [['add 15000', 'add 90000', 'add 32000', 'max', 'undo', 'max', 'undo', 'max']], moTa: ['Undo the 90 000 item ⇒ max falls back', 'Hoàn tác món 90 000 ⇒ max tụt về'] },
    { args: [['max', 'undo', 'add 7000', 'max']], moTa: ['Empty cart ⇒ null; undo on empty does nothing', 'Giỏ rỗng ⇒ null; hoàn tác khi rỗng không làm gì'] },
    { args: [[]], an: true },
    { args: [['add 9', 'add 10', 'max', 'undo', 'max']], an: true, moTa: ['Numbers, not strings', 'So số, không so chuỗi'] },
    { args: [['add 50', 'add 50', 'undo', 'max', 'undo', 'max', 'undo', 'max']], an: true },
    { args: [['add 1', 'add 2', 'add 3', 'undo', 'undo', 'add 1', 'max', 'add 5', 'max', 'undo', 'undo', 'undo', 'max']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 adds then 100 000 "max" queries (rescanning the cart is O(n) per query)', 'Hiệu năng: 100 000 lần thêm rồi 100 000 truy vấn "max" (quét lại giỏ là O(n) mỗi truy vấn)'],
    than: 'var ops = []; for (var i = 0; i < 100000; i++) ops.push("add " + (1 + R(10000000))); for (var j = 0; j < 100000; j++) ops.push(j % 50 === 49 ? "undo" : "max"); var r = cartMax(ops), s = 0; for (var k = 0; k < r.length; k++) s += r[k]; return { answers: r.length, sum: s, last: r[r.length - 1] };',
  }],
  saiMau: [
    { ten: ['O(n) per "max": rescan the cart', 'O(n) mỗi "max": quét lại giỏ'], chiHieuNang: true, ma: 'function cartMax(ops) {\n  var cart = [], out = [];\n  for (var op of ops) {\n    if (op === "undo") cart.pop();\n    else if (op === "max") { var b = null; for (var x of cart) if (b === null || x > b) b = x; out.push(b); }\n    else cart.push(Number(op.slice(4)));\n  }\n  return out;\n}\n' },
    { ten: ['One running max variable (undo never lowers it)', 'Một biến max chạy (hoàn tác không hạ nó xuống)'], ma: 'function cartMax(ops) {\n  var cart = [], best = null, out = [];\n  for (var op of ops) {\n    if (op === "undo") { cart.pop(); if (!cart.length) best = null; }\n    else if (op === "max") out.push(best);\n    else { var p = Number(op.slice(4)); cart.push(p); best = best === null ? p : Math.max(best, p); }\n  }\n  return out;\n}\n' },
  ],
});

/* ── 4. Đóng góp của từng phần tử: tổng "nút cổ chai" của mọi đoạn ngày ── */
function sumOfBottlenecks(caps) {
  var n = caps.length;
  var left = new Array(n), right = new Array(n), st = [];
  // left[i]: how many start positions make caps[i] the min — stop at the previous STRICTLY smaller value
  for (var i = 0; i < n; i++) {
    while (st.length && caps[st[st.length - 1]] >= caps[i]) st.pop();
    left[i] = i - (st.length ? st[st.length - 1] : -1);
    st.push(i);
  }
  st = [];
  // right[i]: how many end positions — stop at the next smaller OR EQUAL value (ties belong to the leftmost one)
  for (var j = n - 1; j >= 0; j--) {
    while (st.length && caps[st[st.length - 1]] > caps[j]) st.pop();
    right[j] = (st.length ? st[st.length - 1] : n) - j;
    st.push(j);
  }
  var total = 0;
  for (var k = 0; k < n; k++) total += caps[k] * left[k] * right[k]; // caps[k] is the min of left*right ranges
  return total;
}
const D4 = bai({
  ten: 'Capacity planning: the bottleneck of every stretch of days', kho: 'HARD', phut: 35, ham: 'sumOfBottlenecks', kieu: '(int[] caps) -> long',
  en: `<p>The exam server's capacity forecast gives <code>caps[i]</code> = how many concurrent students it can serve on day <code>i</code>. A booking of the server for a <b>contiguous stretch</b> of days can only promise the <b>smallest</b> capacity in that stretch (its bottleneck). The planning team wants one number to compare forecasts: the sum of the bottleneck over <b>all</b> contiguous stretches.</p>
<p>Write <code>sumOfBottlenecks(caps)</code> returning <code>Σ min(caps[l..r])</code> over all <code>0 ≤ l ≤ r &lt; n</code>.</p>`,
  vi: `<p>Dự báo sức chứa của máy chủ thi cho <code>caps[i]</code> = số sinh viên đồng thời phục vụ được ở ngày <code>i</code>. Một lần đặt máy chủ cho một <b>chuỗi ngày liên tiếp</b> chỉ hứa được sức chứa <b>nhỏ nhất</b> trong chuỗi đó (nút cổ chai). Nhóm kế hoạch muốn một con số để so các bản dự báo: tổng nút cổ chai của <b>mọi</b> chuỗi ngày liên tiếp.</p>
<p>Viết <code>sumOfBottlenecks(caps)</code> trả về <code>Σ min(caps[l..r])</code> với mọi <code>0 ≤ l ≤ r &lt; n</code>.</p>`,
  dauVao: ['caps — array of positive integers.', 'caps — mảng số nguyên dương.'],
  dauRa: ['A number (it fits exactly in a JS number for these limits).', 'Một số (với giới hạn này vừa chính xác trong số JS).'],
  rangBuoc: [['0 ≤ caps.length ≤ 200 000; 1 ≤ caps[i] ≤ 10⁴ (the answer stays below 2⁵³).', '0 ≤ caps.length ≤ 200 000; 1 ≤ caps[i] ≤ 10⁴ (đáp án luôn dưới 2⁵³).'], ['Target: O(n).', 'Mục tiêu: O(n).']],
  goiY: [
    ['Turn the question around: instead of "what is the min of each stretch", ask "for how many stretches is <code>caps[i]</code> the min?" Then the answer is <code>Σ caps[i] × count(i)</code>.', 'Lật câu hỏi: thay vì "min của từng chuỗi là gì", hỏi "<code>caps[i]</code> là min của bao nhiêu chuỗi?" Khi đó đáp án là <code>Σ caps[i] × count(i)</code>.'],
    ['caps[i] is the min of [l..r] when l lies after the previous smaller value and r before the next smaller value. A monotonic stack finds both boundaries in O(n): count(i) = (i − prevSmaller) × (nextSmaller − i).', 'caps[i] là min của [l..r] khi l nằm sau giá trị nhỏ hơn đứng trước và r nằm trước giá trị nhỏ hơn đứng sau. Monotonic stack tìm cả hai biên trong O(n): count(i) = (i − prevSmaller) × (nextSmaller − i).'],
    ['Ties: with <code>[2, 2]</code> the stretch [0..1] must be counted ONCE. Make one side strict (&lt;) and the other non-strict (≤).', 'Giá trị bằng nhau: với <code>[2, 2]</code> chuỗi [0..1] chỉ được đếm MỘT lần. Cho một phía so ngặt (&lt;), phía kia không ngặt (≤).'],
  ],
  loi: [
    ['Strict on both sides: every stretch whose minimum appears twice is counted twice (<code>[2, 2]</code> gives 8 instead of 6).', 'Ngặt cả hai phía: mọi chuỗi có giá trị min xuất hiện hai lần bị đếm hai lần (<code>[2, 2]</code> ra 8 thay vì 6).'],
    ['Two loops with a running minimum: O(n²) = 2·10¹⁰ steps for 200 000 days.', 'Hai vòng với min chạy: O(n²) = 2·10¹⁰ bước với 200 000 ngày.'],
    ['Taking the result modulo 10⁹+7 out of habit from LeetCode — this task asks for the exact sum.', 'Theo thói quen LeetCode mà lấy dư 10⁹+7 — đề này hỏi tổng chính xác.'],
  ],
  gt: ['Contribution counting: every stretch has exactly one "owner" of its minimum if ties are broken consistently (here: the leftmost equal value owns it, because the left scan stops at a strictly smaller value and the right scan stops at a smaller-or-equal one). The owner i can start anywhere in (prevSmaller, i] and end anywhere in [i, nextSmallerOrEqual), so it owns left[i] × right[i] stretches. Both boundary arrays come from one monotonic-stack pass each — every index pushed and popped at most once ⇒ O(n) time, O(n) memory. The largest possible answer is 10⁴ × n(n+1)/2 ≈ 2·10¹⁴, below 2⁵³, so plain numbers are exact (Java: <code>long</code>).', 'Đếm đóng góp: mỗi chuỗi có đúng một "chủ" của giá trị min nếu phá hoà nhất quán (ở đây: giá trị bằng nhau đứng trái nhất làm chủ, vì lượt quét trái dừng ở giá trị nhỏ hơn hẳn còn lượt quét phải dừng ở giá trị nhỏ hơn hoặc bằng). Chủ i có thể bắt đầu bất cứ đâu trong (prevSmaller, i] và kết thúc bất cứ đâu trong [i, nextSmallerOrEqual), nên nó làm chủ left[i] × right[i] chuỗi. Mỗi mảng biên lấy từ một lượt monotonic stack — mỗi chỉ số vào/ra tối đa một lần ⇒ O(n) thời gian, O(n) bộ nhớ. Đáp án lớn nhất là 10⁴ × n(n+1)/2 ≈ 2·10¹⁴, dưới 2⁵³, nên số thường là chính xác (Java: <code>long</code>).'],
  kn: ['monotonic stack', 'contribution technique'],
  tns: [tn('contribution technique', 'kỹ thuật đếm đóng góp', 'đổi "tổng theo đoạn" thành "mỗi phần tử góp bao nhiêu".'), tn('bottleneck', 'nút cổ chai'), tn('tie-breaking', 'phá hoà', 'quy tắc chọn một khi hai giá trị bằng nhau.'), tn('next smaller element', 'phần tử nhỏ hơn kế tiếp')],
  dau: `/**
 * caps: number[] — capacity per day
 * returns the sum of min(caps[l..r]) over all contiguous stretches l..r
 */
function sumOfBottlenecks(caps) {
  // Write your solution here
  var total = 0;
  for (var i = 0; i < caps.length; i++) total += caps[i];
  return total;
}
`,
  giai: '// Reference solution — contribution counting with two monotonic-stack passes (ties: strict left, non-strict right).\n' + nguon(sumOfBottlenecks),
  cases: [
    { args: [[3, 1, 2, 4]], moTa: ['10 stretches, bottlenecks sum to 17', '10 chuỗi, tổng nút cổ chai 17'] },
    { args: [[2, 2]], moTa: ['Ties: [2], [2], [2,2] ⇒ 6', 'Bằng nhau: [2], [2], [2,2] ⇒ 6'] },
    { args: [[]], an: true },
    { args: [[5]], an: true },
    { args: [[1, 2, 3, 4, 5]], an: true },
    { args: [[4, 4, 4, 4]], an: true },
    { args: [[7, 3, 7, 3, 7, 1, 9]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 days (two nested loops = 2·10¹⁰ steps)', 'Hiệu năng: 200 000 ngày (hai vòng lồng = 2·10¹⁰ bước)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 1 + R(10000); return sumOfBottlenecks(a);',
  }],
  saiMau: [
    { ten: ['O(n²): running minimum from every start', 'O(n²): min chạy từ mỗi điểm đầu'], chiHieuNang: true, ma: 'function sumOfBottlenecks(caps) {\n  var t = 0;\n  for (var l = 0; l < caps.length; l++) { var m = Infinity; for (var r = l; r < caps.length; r++) { if (caps[r] < m) m = caps[r]; t += m; } }\n  return t;\n}\n' },
    { ten: ['Strict on both sides (ties counted twice)', 'Ngặt cả hai phía (bằng nhau bị đếm hai lần)'], ma: 'function sumOfBottlenecks(caps) {\n  var n = caps.length, L = [], Rr = [], st = [];\n  for (var i = 0; i < n; i++) { while (st.length && caps[st[st.length - 1]] > caps[i]) st.pop(); L[i] = i - (st.length ? st[st.length - 1] : -1); st.push(i); }\n  st = [];\n  for (var j = n - 1; j >= 0; j--) { while (st.length && caps[st[st.length - 1]] > caps[j]) st.pop(); Rr[j] = (st.length ? st[st.length - 1] : n) - j; st.push(j); }\n  var t = 0; for (var k = 0; k < n; k++) t += caps[k] * L[k] * Rr[k];\n  return t;\n}\n' },
  ],
});

/* ════ Đợt 2 (07/12/2026): thêm 3 đề — xoá cặp kề bằng stack, giải nén lồng nhau, hình chữ nhật lớn nhất (stack đơn điệu) ════ */
const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 5. Stack ký tự: cặp kề giống nhau triệt tiêu ── */
function removeStutter(text) {
  const st = [];
  for (const ch of text) {
    if (st.length && st[st.length - 1] === ch) st.pop(); // the new char cancels the one just before it
    else st.push(ch);
  }
  return st.join('');
}
const D5 = bai({
  ten: 'Sticky keyboard: cancel every doubled letter until none is left', kho: 'EASY', phut: 15, ham: 'removeStutter',
  kieu: '(string text) -> string',
  en: `<p>A lab keyboard has a sticky key bug: whenever two <b>identical letters</b> end up next to each other, the editor deletes both. Deleting a pair can bring two other identical letters together, which then vanish too, and so on until no two neighbours are equal.</p>
<p>Write <code>removeStutter(text)</code> returning the final text. The result does not depend on the order in which pairs are removed. (Same idea as LeetCode "Remove All Adjacent Duplicates In String".)</p>`,
  vi: `<p>Bàn phím phòng lab bị lỗi phím dính: hễ hai <b>chữ cái giống nhau</b> đứng cạnh nhau là trình soạn thảo xoá cả hai. Xoá một cặp có thể làm hai chữ giống nhau khác đứng cạnh nhau, và chúng cũng biến mất, cứ thế tới khi không còn hai chữ kề nhau nào giống nhau.</p>
<p>Viết <code>removeStutter(text)</code> trả về văn bản cuối cùng. Kết quả không phụ thuộc thứ tự xoá các cặp. (Cùng ý với "Remove All Adjacent Duplicates In String" trên LeetCode.)</p>`,
  dauVao: ['text — string of lowercase letters.', 'text — chuỗi chữ thường.'],
  dauRa: ['string — the text after all cancellations.', 'string — văn bản sau mọi lần triệt tiêu.'],
  rangBuoc: [['0 ≤ text.length ≤ 2·10⁵.', '0 ≤ text.length ≤ 2·10⁵.'], ['Target: O(n) with a stack. Repeatedly searching and replacing pairs is O(n²) in the worst case.', 'Mục tiêu: O(n) với stack. Lặp lại việc tìm và thay các cặp là O(n²) trường hợp xấu.']],
  goiY: [
    ['When a new letter arrives, the only letter it can cancel with is the one right before it in the CURRENT (already cleaned) text.', 'Khi một chữ mới tới, chữ duy nhất nó có thể triệt tiêu là chữ ngay trước nó trong văn bản HIỆN TẠI (đã được dọn).'],
    ['Keep the cleaned text as a stack: equal to the top ⇒ pop; otherwise push. Join at the end.', 'Giữ văn bản đã dọn như một stack: bằng đỉnh ⇒ pop; ngược lại push. Cuối cùng nối lại.'],
  ],
  loi: [
    ['One left-to-right pass that removes pairs but never looks back: "abba" becomes "aa" instead of "".', 'Một lượt trái sang phải xoá các cặp mà không nhìn lại: "abba" thành "aa" thay vì "".'],
    ['Looping <code>text = text.replace(/(.)\\1/g, "")</code> until nothing changes: correct, but a nested text needs n/2 passes ⇒ O(n²).', 'Lặp <code>text = text.replace(/(.)\\1/g, "")</code> tới khi không đổi: đúng, nhưng văn bản lồng nhau cần n/2 lượt ⇒ O(n²).'],
    ['Building the result with <code>result = result.slice(0, -1)</code> on every pop: strings are immutable, each slice copies — O(n²). Use an array as the stack.', 'Dựng kết quả bằng <code>result = result.slice(0, -1)</code> mỗi lần pop: chuỗi bất biến, mỗi lần slice là một lần chép — O(n²). Hãy dùng mảng làm stack.'],
  ],
  gt: ['Invariant: the stack holds the fully reduced form of the prefix read so far (no two neighbours equal). A new letter can only cancel the top; if it does, the letter below the top is now adjacent to the next input letter, exactly as the cascading deletion requires. Each letter is pushed and popped at most once: O(n) time, O(n) memory.', 'Bất biến: stack giữ dạng đã rút gọn hoàn toàn của phần đầu đã đọc (không có hai chữ kề nhau giống nhau). Một chữ mới chỉ có thể triệt tiêu đỉnh; nếu vậy, chữ dưới đỉnh giờ kề với chữ kế tiếp của đầu vào, đúng như việc xoá dây chuyền yêu cầu. Mỗi chữ được push và pop tối đa một lần: O(n) thời gian, O(n) bộ nhớ.'],
  kn: ['stack', 'string processing'],
  tns: [tn('stack', 'ngăn xếp'), tn('cascade', 'dây chuyền'), tn('reduction', 'rút gọn')],
  dau: `/**
 * text: string
 * returns the text after repeatedly deleting pairs of equal neighbouring letters
 */
function removeStutter(text) {
  // Write your solution here
  return text;
}
`,
  giai: '// Reference solution — the cleaned text lives on a stack; an equal letter cancels the top.\n' + nguon(removeStutter),
  viDu: vd('removeStutter', removeStutter,
    [['helllo'], 'One "ll" pair disappears; the third l stays ⇒ "helo".', 'Một cặp "ll" biến mất; chữ l thứ ba ở lại ⇒ "helo".'],
    [['xabbay'], 'bb goes, then the two a\'s meet and go ⇒ "xy".', 'bb biến mất, rồi hai chữ a gặp nhau và biến mất ⇒ "xy".']),
  cases: [
    { args: ['helllo'] },
    { args: ['xabbay'] },
    { args: [''], moTa: ['Empty text', 'Văn bản rỗng'] },
    { args: ['a'], an: true },
    { args: ['abba'], an: true, moTa: ['Cascades down to nothing', 'Dây chuyền tới rỗng'] },
    { args: ['aaaa'], an: true },
    { args: ['abcdef'], an: true },
    { args: ['mississippi'], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 letters that cancel from the middle outwards (repeated replace times out)', 'Hiệu năng: 200 000 chữ triệt tiêu từ giữa ra ngoài (thay lặp lại thì hết giờ)'],
    than: 'var h = [], prev = ""; for (var i = 0; i < 100000; i++) { var c; do { c = "abcd"[R(4)]; } while (c === prev); h.push(c); prev = c; } var s = h.join("") + h.slice().reverse().join(""); var t = ""; for (var j = 0; j < 30; j++) t += "abcde"[R(5)]; return [removeStutter(s).length, removeStutter(t)];',
  }],
  saiMau: [
    { ten: ['Repeated regex replace until stable, O(n²)', 'Lặp thay bằng regex tới khi ổn định, O(n²)'], chiHieuNang: true, ma: 'function removeStutter(text) {\n  var prev;\n  do { prev = text; text = text.replace(/(.)\\1/g, ""); } while (text !== prev);\n  return text;\n}\n' },
    { ten: ['One pass, never looks back', 'Một lượt, không nhìn lại'], ma: 'function removeStutter(text) {\n  var out = "";\n  for (var i = 0; i < text.length; i++) { if (i + 1 < text.length && text[i] === text[i + 1]) { i++; continue; } out += text[i]; }\n  return out;\n}\n' },
  ],
});

/* ── 6. Stack các ngữ cảnh: khi gặp "[" cất chuỗi hiện tại + số lần lặp ── */
function expandStickers(code) {
  const stack = [];          // saved [textBefore, repeatCount] for every open bracket
  let cur = '', num = 0;
  for (const ch of code) {
    if (ch >= '0' && ch <= '9') num = num * 10 + (ch.charCodeAt(0) - 48); // counts can have several digits
    else if (ch === '[') { stack.push([cur, num]); cur = ''; num = 0; }  // enter a new group
    else if (ch === ']') { const [before, k] = stack.pop(); cur = before + cur.repeat(k); } // close it
    else cur += ch;
  }
  return cur;
}
const D6 = bai({
  ten: 'Chat sticker codes: expand the compressed message', kho: 'MEDIUM', phut: 25, ham: 'expandStickers',
  kieu: '(string code) -> string',
  en: `<p>The club's chat bot compresses long sticker messages: <code>k[text]</code> means "<code>text</code> repeated <code>k</code> times", groups can be <b>nested</b>, and <code>k</code> may have several digits. For example <code>2[ha3[!]]</code> means <code>ha!!!ha!!!</code>.</p>
<p>Write <code>expandStickers(code)</code> returning the expanded message. The input is always well-formed (letters, digits right before every <code>[</code>, balanced brackets) and the output has at most 10⁵ characters. (Same idea as LeetCode "Decode String".)</p>`,
  vi: `<p>Bot chat của câu lạc bộ nén các tin nhắn sticker dài: <code>k[text]</code> nghĩa là "<code>text</code> lặp lại <code>k</code> lần", các nhóm có thể <b>lồng nhau</b>, và <code>k</code> có thể nhiều chữ số. Ví dụ <code>2[ha3[!]]</code> nghĩa là <code>ha!!!ha!!!</code>.</p>
<p>Viết <code>expandStickers(code)</code> trả về tin nhắn đã giải nén. Đầu vào luôn đúng dạng (chữ cái, số đứng ngay trước mỗi <code>[</code>, ngoặc cân bằng) và đầu ra tối đa 10⁵ ký tự. (Cùng ý với "Decode String" trên LeetCode.)</p>`,
  dauVao: ['code — a well-formed compressed string (letters, "!", digits, brackets).', 'code — chuỗi nén đúng dạng (chữ, "!", chữ số, ngoặc vuông).'],
  dauRa: ['string — the expanded message.', 'string — tin nhắn đã giải nén.'],
  rangBuoc: [['1 ≤ code.length ≤ 3·10⁴; 1 ≤ k ≤ 300; output ≤ 10⁵ characters.', '1 ≤ code.length ≤ 3·10⁴; 1 ≤ k ≤ 300; đầu ra ≤ 10⁵ ký tự.'], ['Target: O(output length) roughly.', 'Mục tiêu: xấp xỉ O(độ dài đầu ra).']],
  goiY: [
    ['When you meet <code>[</code>, you must "pause" what you were building and the count in front of the bracket, and start a fresh string inside. That pause is a stack push.', 'Khi gặp <code>[</code>, bạn phải "tạm dừng" chuỗi đang dựng và số đứng trước ngoặc, rồi bắt đầu một chuỗi mới bên trong. Việc tạm dừng đó là một lần push vào stack.'],
    ['On <code>]</code>: pop <code>[before, k]</code> and continue with <code>before + inside.repeat(k)</code>. Digits: <code>num = num · 10 + digit</code>.', 'Khi gặp <code>]</code>: pop <code>[before, k]</code> rồi tiếp tục với <code>before + inside.repeat(k)</code>. Chữ số: <code>num = num · 10 + chữ_số</code>.'],
  ],
  loi: [
    ['Reading only one digit: <code>12[a]</code> becomes "aa" (or crashes).', 'Chỉ đọc một chữ số: <code>12[a]</code> thành "aa" (hoặc lỗi).'],
    ['A single regex pass like <code>/(\\d+)\\[(.*?)\\]/</code>: the lazy match stops at the first <code>]</code> and breaks nested groups.', 'Một lượt regex kiểu <code>/(\\d+)\\[(.*?)\\]/</code>: phép khớp lười dừng ở <code>]</code> đầu tiên và làm hỏng nhóm lồng nhau.'],
    ['Forgetting to reset <code>num</code> after pushing it: the next group inherits the old count.', 'Quên đặt lại <code>num</code> sau khi push: nhóm kế tiếp thừa hưởng số cũ.'],
    ['Losing the text BEFORE a group (e.g. "ab2[c]" → "cc").', 'Mất phần chữ TRƯỚC một nhóm (ví dụ "ab2[c]" → "cc").'],
  ],
  gt: ['Brackets nest, so the most recently opened group is always the first to close — a stack of saved contexts (text built so far, repeat count) mirrors the nesting exactly. Each character of the input is processed once; the work is dominated by building the output strings, roughly O(output · depth) in the worst case with string concatenation, O(output) with arrays of pieces. Memory is O(depth + output).', 'Các ngoặc lồng nhau, nên nhóm mở gần nhất luôn là nhóm đóng trước — một stack các ngữ cảnh đã cất (chuỗi đã dựng, số lần lặp) phản ánh đúng cấu trúc lồng. Mỗi ký tự đầu vào xử lý một lần; công việc chủ yếu là dựng chuỗi đầu ra, xấp xỉ O(đầu ra · độ sâu) trường hợp xấu khi nối chuỗi, O(đầu ra) nếu dùng mảng các mảnh. Bộ nhớ O(độ sâu + đầu ra).'],
  kn: ['stack', 'parsing', 'nested structure'],
  tns: [tn('parser', 'bộ phân tích cú pháp'), tn('nesting', 'lồng nhau'), tn('context', 'ngữ cảnh')],
  dau: `/**
 * code: string — like "3[ab]2[c]" or "2[ha3[!]]"
 * returns the expanded message
 */
function expandStickers(code) {
  // Write your solution here
  return code.replace(/[0-9\\[\\]]/g, '');
}
`,
  giai: '// Reference solution — a stack of [text before the bracket, repeat count].\n' + nguon(expandStickers),
  viDu: vd('expandStickers', expandStickers,
    [['3[ab]2[c]'], 'ab three times, then c twice.', 'ab ba lần, rồi c hai lần.'],
    [['2[ha3[!]]'], 'Inner group first: ha!!!, then twice.', 'Nhóm trong trước: ha!!!, rồi lặp hai lần.']),
  cases: [
    { args: ['3[ab]2[c]'] },
    { args: ['2[ha3[!]]'] },
    { args: ['hello'], moTa: ['No groups', 'Không có nhóm'] },
    { args: ['12[a]'], an: true, moTa: ['Two-digit count', 'Số hai chữ số'] },
    { args: ['ab2[c]de'], an: true, moTa: ['Text around a group', 'Chữ quanh một nhóm'] },
    { args: ['2[a2[b2[c]]]'], an: true, moTa: ['Three levels', 'Ba tầng lồng'] },
    { args: ['3[z]2[2[y]pq4[2[jk]e1[f]]]ef'], an: true },
    { args: ['1[x]'], an: true },
    { args: ['100[ab]'], an: true },
  ],
  saiMau: [
    { ten: ['One digit only', 'Chỉ đọc một chữ số'], ma: 'function expandStickers(code) {\n  var st = [], cur = "", num = 0;\n  for (var i = 0; i < code.length; i++) { var ch = code[i]; if (ch >= "0" && ch <= "9") num = +ch; else if (ch === "[") { st.push([cur, num]); cur = ""; num = 0; } else if (ch === "]") { var t = st.pop(); cur = t[0] + cur.repeat(t[1]); } else cur += ch; }\n  return cur;\n}\n' },
    { ten: ['One lazy regex pass', 'Một lượt regex lười'], ma: 'function expandStickers(code) {\n  return code.replace(/(\\d+)\\[(.*?)\\]/g, function (m, k, t) { return t.repeat(+k); });\n}\n' },
  ],
});

/* ── 7. Stack đơn điệu: với mỗi cột, đoạn nó là cột thấp nhất ── */
function largestBillboard(heights) {
  const st = [];             // indices of bars with INCREASING heights
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i]; // a 0-height sentinel flushes the stack at the end
    while (st.length && heights[st[st.length - 1]] >= h) {
      const top = st.pop();
      // bar `top` is the lowest of everything between the new stack top (exclusive) and i (exclusive)
      const left = st.length ? st[st.length - 1] + 1 : 0;
      const area = heights[top] * (i - left);
      if (area > best) best = area;
    }
    st.push(i);
  }
  return best;
}
const D7 = bai({
  ten: 'Skyline billboard: the largest rectangle that fits on the rooftops', kho: 'HARD', phut: 40, ham: 'largestBillboard',
  kieu: '(int[] heights) -> long',
  en: `<p>An advertising company wants to hang one rectangular billboard across the facades of a row of buildings, each 1 metre wide, with heights <code>heights[i]</code> (metres). The billboard sits on the ground, spans a contiguous range of buildings, and cannot be taller than the <b>lowest</b> building in that range.</p>
<p>Write <code>largestBillboard(heights)</code> returning the maximum possible area (m²). (Same idea as LeetCode "Largest Rectangle in Histogram".)</p>`,
  vi: `<p>Một công ty quảng cáo muốn treo một tấm biển hình chữ nhật dọc mặt tiền một dãy nhà, mỗi nhà rộng 1 mét, cao <code>heights[i]</code> mét. Tấm biển đặt sát mặt đất, trải trên một dãy nhà liên tiếp, và không được cao hơn nhà <b>thấp nhất</b> trong dãy đó.</p>
<p>Viết <code>largestBillboard(heights)</code> trả về diện tích lớn nhất có thể (m²). (Cùng ý với "Largest Rectangle in Histogram" trên LeetCode.)</p>`,
  dauVao: ['heights — array of non-negative integers.', 'heights — mảng số nguyên không âm.'],
  dauRa: ['number — the maximum area (up to ~2·10⁹: long in Java).', 'number — diện tích lớn nhất (tới ~2·10⁹: Java dùng long).'],
  rangBuoc: [['0 ≤ n ≤ 2·10⁵; 0 ≤ heights[i] ≤ 10⁴.', '0 ≤ n ≤ 2·10⁵; 0 ≤ heights[i] ≤ 10⁴.'], ['Target: O(n) with a monotonic stack. Trying every range is O(n²).', 'Mục tiêu: O(n) với stack đơn điệu. Thử mọi dãy là O(n²).']],
  goiY: [
    ['In the best billboard, some building is the lowest one. For every building i, how wide can a billboard of height <code>heights[i]</code> be? Until the first LOWER building on each side.', 'Trong tấm biển tốt nhất, có một nhà là nhà thấp nhất. Với mỗi nhà i, tấm biển cao <code>heights[i]</code> rộng được bao nhiêu? Tới nhà THẤP HƠN đầu tiên ở mỗi bên.'],
    ['A stack of indices with increasing heights finds both limits: when a lower bar <code>i</code> arrives, every taller bar popped has its right limit at <code>i</code> and its left limit just after the bar now under it.', 'Một stack chỉ số với chiều cao tăng dần tìm được cả hai giới hạn: khi cột thấp hơn <code>i</code> tới, mọi cột cao hơn bị pop có giới hạn phải ở <code>i</code> và giới hạn trái ngay sau cột đang nằm dưới nó.'],
    ['Append a virtual building of height 0 at the end so every bar is popped.', 'Thêm một toà nhà ảo cao 0 ở cuối để mọi cột đều được pop.'],
  ],
  loi: [
    ['Only extending to the right of each building: the best rectangle for a bar may extend to its left too.', 'Chỉ mở rộng sang phải của mỗi nhà: hình tốt nhất cho một cột có thể mở rộng cả sang trái.'],
    ['Computing the width as <code>i − top</code> instead of <code>i − (newTop + 1)</code>: bars already popped to the left of <code>top</code> were taller and belong to its rectangle.', 'Tính độ rộng là <code>i − top</code> thay vì <code>i − (đỉnhMới + 1)</code>: các cột đã bị pop bên trái <code>top</code> cao hơn và thuộc về hình của nó.'],
    ['Forgetting to flush the stack at the end (no 0 sentinel): increasing skylines report 0.', 'Quên dọn stack ở cuối (không có lính canh 0): dãy nhà tăng dần báo 0.'],
    ['Trying every range with a running minimum: O(n²) ⇒ times out.', 'Thử mọi dãy với min chạy: O(n²) ⇒ hết giờ.'],
  ],
  gt: ['The optimal rectangle has the height of its lowest bar, and for that bar it extends exactly to the nearest strictly lower bars on both sides. The increasing stack computes those limits for every bar: a bar is popped by the first lower-or-equal bar to its right, and the bar beneath it in the stack is the nearest lower bar to its left (equal heights are handled because the last of a run of equals gets the full width). Every index is pushed and popped once: O(n) time, O(n) memory.', 'Hình chữ nhật tối ưu cao bằng cột thấp nhất của nó, và với cột đó nó trải đúng tới các cột thấp hơn gần nhất ở hai bên. Stack tăng dần tính các giới hạn đó cho mọi cột: một cột bị pop bởi cột thấp-hơn-hoặc-bằng đầu tiên bên phải, và cột nằm dưới nó trong stack là cột thấp hơn gần nhất bên trái (chiều cao bằng nhau vẫn đúng vì cột cuối của một dãy bằng nhau nhận đủ độ rộng). Mỗi chỉ số được push và pop một lần: O(n) thời gian, O(n) bộ nhớ.'],
  kn: ['monotonic stack', 'histogram'],
  tns: [tn('monotonic stack', 'stack đơn điệu'), tn('histogram', 'biểu đồ cột'), tn('sentinel', 'phần tử canh (lính canh)')],
  dau: `/**
 * heights: number[] — building heights, 1 m wide each
 * returns the largest rectangle area under the skyline
 */
function largestBillboard(heights) {
  // Write your solution here
  return Math.max(0, ...heights);
}
`,
  giai: '// Reference solution — increasing monotonic stack with a 0-height sentinel at the end.\n' + nguon(largestBillboard),
  viDu: vd('largestBillboard', largestBillboard,
    [[[2, 1, 5, 6, 2, 3]], 'Buildings 2–3 (heights 5, 6) at height 5 ⇒ 10.', 'Nhà 2–3 (cao 5, 6) ở độ cao 5 ⇒ 10.'],
    [[[4, 4, 4, 1, 4]], 'The first three buildings at height 4 ⇒ 12; the full row at height 1 is only 5.', 'Ba nhà đầu ở độ cao 4 ⇒ 12; cả dãy ở độ cao 1 chỉ được 5.']),
  cases: [
    { args: [[2, 1, 5, 6, 2, 3]] },
    { args: [[4, 4, 4, 1, 4]] },
    { args: [[]], moTa: ['No buildings', 'Không có nhà'] },
    { args: [[7]], an: true },
    { args: [[1, 2, 3, 4, 5]], an: true, moTa: ['Increasing (needs the final flush)', 'Tăng dần (cần dọn stack ở cuối)'] },
    { args: [[5, 4, 3, 2, 1]], an: true },
    { args: [[0, 0, 0]], an: true },
    { args: [[2, 4, 2]], an: true, moTa: ['The best rectangle extends to the left', 'Hình tốt nhất mở rộng sang trái'] },
    { args: [[6, 2, 5, 4, 5, 1, 6]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 buildings (trying every range times out)', 'Hiệu năng: 200 000 nhà (thử mọi dãy thì hết giờ)'],
    than: 'var n = 200000, a = new Array(n); for (var i = 0; i < n; i++) a[i] = 5000 + R(5001); var b = []; for (var j = 0; j < n; j++) b.push(1 + (j % 10000)); return [largestBillboard(a), largestBillboard(b)];',
  }],
  saiMau: [
    { ten: ['Every range with a running minimum, O(n²)', 'Mọi dãy với min chạy, O(n²)'], chiHieuNang: true, ma: 'function largestBillboard(heights) {\n  var best = 0;\n  for (var i = 0; i < heights.length; i++) { var m = Infinity; for (var j = i; j < heights.length; j++) { if (heights[j] < m) m = heights[j]; if (m * (j - i + 1) > best) best = m * (j - i + 1); } }\n  return best;\n}\n' },
    { ten: ['Only extends to the right', 'Chỉ mở rộng sang phải'], ma: 'function largestBillboard(heights) {\n  var best = 0;\n  for (var i = 0; i < heights.length; i++) { var j = i; while (j < heights.length && heights[j] >= heights[i]) j++; if (heights[i] * (j - i) > best) best = heights[i] * (j - i); }\n  return best;\n}\n' },
  ],
});

export default mod('dsa-3-1-stack', '3.1 Stack: matching, monotonic stack, undo', [D1, D2, D3, D4, D5, D6, D7]);
