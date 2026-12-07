/** Coding Interview Prep · 8.2 — Bốn núm vặn của khuôn quay lui: start = i hay i + 1, khi nào ghi, khi nào break, bỏ trùng cùng tầng. Tổ hợp, combination sum I/II, sinh ngoặc có trần độ sâu, tách địa chỉ IP, chia nhóm không phân biệt thứ tự nhóm. Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Tổ hợp k phần tử, cắt nhánh "không đủ người còn lại" ── */
function teamPicks(names, k) {
  var out = [], path = [], n = names.length;
  function go(start) {
    if (path.length === k) { out.push(path.slice()); return; } // record a COPY when the team is full
    for (var i = start; i < n; i++) {
      if (n - i < k - path.length) break; // PRUNE: not enough people left to fill the team
      path.push(names[i]); // choose
      go(i + 1);           // knob 1: start = i + 1 ⇒ each person at most once, no reordering
      path.pop();          // un-choose
    }
  }
  if (k >= 0 && k <= n) go(0);
  return out;
}
const C1 = bai({
  ten: 'SWP391 teams: every way to pick k members', kho: 'EASY', phut: 15, ham: 'teamPicks',
  kieu: { args: ['string[]', 'int'], ra: 'string[][]' },
  en: `<p>A lecturer wants to see every possible SWP391 team of exactly <code>k</code> students drawn from a list of volunteers <code>names</code> (all names distinct). A team is a <b>set</b> — the order inside it does not matter — so it is written with its members in the same order as in <code>names</code>.</p>
<p>Write <code>teamPicks(names, k)</code> returning every team, listed in lexicographic order of the members' <b>positions</b> in <code>names</code> (the team using positions <code>[0, 1]</code> comes before <code>[0, 2]</code>, which comes before <code>[1, 2]</code>). <code>k = 0</code> gives one empty team; <code>k &gt; names.length</code> gives none.</p>
<p>Equivalent LeetCode pattern: <i>Combinations</i>. The large check picks 27 of 30 students: there are only 4 060 teams, but a search that does not stop when too few students remain visits about a billion dead prefixes.</p>`,
  vi: `<p>Giảng viên muốn xem mọi nhóm SWP391 có đúng <code>k</code> sinh viên lấy từ danh sách tình nguyện <code>names</code> (tên không trùng). Một nhóm là một <b>tập hợp</b> — thứ tự bên trong không quan trọng — nên được viết với các thành viên theo đúng thứ tự xuất hiện trong <code>names</code>.</p>
<p>Viết <code>teamPicks(names, k)</code> trả về mọi nhóm, xếp theo thứ tự từ điển của <b>vị trí</b> các thành viên trong <code>names</code> (nhóm dùng vị trí <code>[0, 1]</code> đứng trước <code>[0, 2]</code>, rồi tới <code>[1, 2]</code>). <code>k = 0</code> cho một nhóm rỗng; <code>k &gt; names.length</code> thì không có nhóm nào.</p>
<p>Tương đương dạng LeetCode: <i>Combinations</i>. Kiểm lớn chọn 27 trong 30 sinh viên: chỉ có 4 060 nhóm, nhưng một lời tìm không dừng khi số người còn lại không đủ sẽ đi qua khoảng một tỉ tiền tố chết.</p>`,
  dauVao: ['names — array of distinct strings; k — team size (integer ≥ 0).', 'names — mảng chuỗi không trùng; k — cỡ nhóm (số nguyên ≥ 0).'],
  dauRa: ['string[][] — every team, in lexicographic order of positions.', 'string[][] — mọi nhóm, theo thứ tự từ điển của vị trí.'],
  rangBuoc: [['0 ≤ names.length ≤ 30; 0 ≤ k ≤ 30; the answer has at most 5 000 teams.', '0 ≤ names.length ≤ 30; 0 ≤ k ≤ 30; đáp án tối đa 5 000 nhóm.'], ['Work should be proportional to the answer, not to 2ⁿ.', 'Khối lượng phải tỉ lệ với đáp án, không phải với 2ⁿ.']],
  goiY: [
    ['Knob 1 of the lesson: after choosing position <code>i</code>, the next member may only come from positions <code>i + 1 …</code> — that is what turns permutations into combinations.', 'Núm 1 của bài: sau khi chọn vị trí <code>i</code>, thành viên kế tiếp chỉ được lấy từ vị trí <code>i + 1 …</code> — đó là thứ biến hoán vị thành tổ hợp.'],
    ['Record when <code>path.length === k</code> (knob 2), and stop the loop as soon as <code>n − i &lt; k − path.length</code>: fewer people remain than seats to fill.', 'Ghi khi <code>path.length === k</code> (núm 2), và dừng vòng lặp ngay khi <code>n − i &lt; k − path.length</code>: số người còn lại ít hơn số chỗ cần lấp.'],
  ],
  loi: [
    ['Starting the loop at 0 instead of <code>start</code>: the same team appears in every order (and a person can be picked twice).', 'Bắt đầu vòng lặp từ 0 thay vì <code>start</code>: cùng một nhóm hiện ra theo mọi thứ tự (và một người có thể bị chọn hai lần).'],
    ['No "not enough left" check: right answers, but for k close to n the search walks through almost all 2ⁿ prefixes ⇒ the 30-student check times out.', 'Không kiểm "không đủ người còn lại": đáp án đúng, nhưng khi k gần n lời tìm đi qua gần hết 2ⁿ tiền tố ⇒ kiểm 30 sinh viên hết giờ.'],
    ['Pushing <code>path</code> itself instead of a copy: every team in the result is the same (finally empty) array.', 'Đẩy chính <code>path</code> thay vì bản sao: mọi nhóm trong kết quả là cùng một mảng (cuối cùng rỗng).'],
    ['Returning <code>[]</code> for <code>k = 0</code>: choosing nobody is exactly one way.', 'Trả <code>[]</code> khi <code>k = 0</code>: không chọn ai là đúng một cách.'],
  ],
  gt: ['Every team corresponds to exactly one increasing sequence of positions, and the recursion with <code>start = i + 1</code> generates increasing sequences in lexicographic order (it is a preorder walk that tries smaller positions first). The prune is safe: if fewer than <code>k − path.length</code> positions remain, no completion exists below this node. With it, every visited node lies on the way to at least one team, so the work is O(C(n, k) · k) — proportional to the output; without it the tree has up to 2ⁿ nodes. Extra memory: O(k) for the path and recursion depth.', 'Mỗi nhóm ứng với đúng một dãy vị trí tăng dần, và đệ quy với <code>start = i + 1</code> sinh các dãy tăng theo thứ tự từ điển (đó là duyệt tiền thứ tự thử vị trí nhỏ trước). Phép cắt là an toàn: nếu còn ít hơn <code>k − path.length</code> vị trí thì bên dưới nút này không có cách hoàn thành nào. Có nó, mọi nút được thăm đều nằm trên đường tới ít nhất một nhóm, nên khối lượng là O(C(n, k) · k) — tỉ lệ với đầu ra; không có nó cây có tới 2ⁿ nút. Bộ nhớ phụ: O(k) cho đường đi và độ sâu đệ quy.'],
  kn: ['backtracking', 'combinations', 'pruning'],
  tns: [tn('combination', 'tổ hợp', 'chọn k phần tử, không kể thứ tự.'), tn('start index', 'chỉ số bắt đầu'), tn('pruning', 'cắt nhánh'), tn('lexicographic order', 'thứ tự từ điển')],
  dau: `/**
 * names: string[] (distinct), k: number
 * returns every team of k names, in lexicographic order of positions
 */
function teamPicks(names, k) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — combinations: start = i + 1, record at size k, stop when too few people remain.\n' + nguon(teamPicks),
  cases: [
    { args: [['An', 'Binh', 'Chi', 'Dung'], 2], moTa: ['4 students, teams of 2 ⇒ 6 teams', '4 sinh viên, nhóm 2 ⇒ 6 nhóm'] },
    { args: [['An', 'Binh', 'Chi'], 3], moTa: ['Everyone in one team', 'Tất cả vào một nhóm'] },
    { args: [['An', 'Binh'], 0], moTa: ['k = 0 ⇒ one empty team', 'k = 0 ⇒ một nhóm rỗng'] },
    { args: [[], 0], an: true, moTa: ['Nobody, k = 0 ⇒ [[]]', 'Không ai, k = 0 ⇒ [[]]'] },
    { args: [['An', 'Binh'], 3], an: true, moTa: ['k larger than the list ⇒ []', 'k lớn hơn danh sách ⇒ []'] },
    { args: [['Zed', 'Amy', 'Kim'], 2], an: true, moTa: ['Keep input order, do not sort names', 'Giữ thứ tự đầu vào, không sắp tên'] },
    { args: [['a', 'b', 'c', 'd', 'e'], 3], an: true },
    { args: [['a', 'b', 'c', 'd', 'e', 'f'], 1], an: true },
    { args: [['a', 'b', 'c', 'd', 'e', 'f'], 5], an: true },
  ],
  perf: [{
    moTa: ['Performance: 27 of 30 students ⇒ 4 060 teams (no "enough left" prune ⇒ ~2³⁰ prefixes, times out)', 'Hiệu năng: 27 trong 30 sinh viên ⇒ 4 060 nhóm (không cắt "đủ người" ⇒ ~2³⁰ tiền tố, hết giờ)'],
    than: 'var names = []; for (var i = 0; i < 30; i++) names.push("s" + i); var t = teamPicks(names, 27); return { count: t.length, first: t[0].join(","), last: t[t.length - 1].join(",") };',
  }],
  saiMau: [
    { ten: ['No "enough people left" prune', 'Không cắt nhánh "đủ người còn lại"'], chiHieuNang: true, ma: 'function teamPicks(names, k) {\n  var out = [], path = [];\n  function go(start) {\n    if (path.length === k) { out.push(path.slice()); return; }\n    for (var i = start; i < names.length; i++) { path.push(names[i]); go(i + 1); path.pop(); }\n  }\n  if (k <= names.length) go(0);\n  return out;\n}\n' },
    { ten: ['Loop starts at 0 (permutations, repeats)', 'Vòng lặp bắt đầu từ 0 (hoán vị, lặp người)'], ma: 'function teamPicks(names, k) {\n  var out = [], path = [];\n  function go() {\n    if (path.length === k) { out.push(path.slice()); return; }\n    for (var i = 0; i < names.length; i++) { path.push(names[i]); go(); path.pop(); }\n  }\n  if (k <= names.length) go();\n  return out;\n}\n' },
  ],
});

/* ── 2. Combination sum (được dùng lại) + trần số thẻ ── */
function topUpPlans(cards, amount, maxCards) {
  var c = cards.slice().sort(function (a, b) { return a - b; }); // sort a COPY — never mutate the input
  var out = [], path = [];
  function go(start, left) {
    if (left === 0) { out.push(path.slice()); return; }
    if (path.length === maxCards) return; // PRUNE: no card slot left, the rest can never be paid
    for (var i = start; i < c.length; i++) {
      if (c[i] > left) break; // sorted ⇒ every later card is too big as well (knob 3: break, not continue)
      path.push(c[i]);
      go(i, left - c[i]);     // knob 1: start = i ⇒ the same card value may be used again
      path.pop();
    }
  }
  go(0, amount);
  return out;
}
const C2 = bai({
  ten: 'Phone top-up: every card plan within the card limit', kho: 'MEDIUM', phut: 25, ham: 'topUpPlans',
  kieu: { args: ['int[]', 'int', 'int'], ra: 'int[][]' },
  en: `<p>A convenience store near the dorm sells scratch cards of the face values in <code>cards</code> (thousand đồng, all distinct, in any order), with unlimited stock. A student wants to top up exactly <code>amount</code> using <b>at most</b> <code>maxCards</code> cards.</p>
<p>Write <code>topUpPlans(cards, amount, maxCards)</code> returning every plan. A plan is a multiset of face values written in <b>non-decreasing</b> order; plans are listed in lexicographic order (compare numbers left to right). <code>amount = 0</code> has one plan: <code>[]</code>.</p>
<p>Equivalent LeetCode pattern: <i>Combination Sum</i> (with an extra length limit). The large check has cards 1 … 20, amount 100, at most 6 cards — enumerating every plan of any length and filtering at the end walks through tens of millions of plans.</p>`,
  vi: `<p>Cửa hàng tiện lợi gần ký túc xá bán thẻ cào mệnh giá trong <code>cards</code> (nghìn đồng, không trùng, thứ tự bất kỳ), không giới hạn số lượng. Một sinh viên muốn nạp đúng <code>amount</code> bằng <b>tối đa</b> <code>maxCards</code> thẻ.</p>
<p>Viết <code>topUpPlans(cards, amount, maxCards)</code> trả về mọi phương án. Một phương án là một đa tập mệnh giá viết theo thứ tự <b>không giảm</b>; các phương án xếp theo thứ tự từ điển (so từng số từ trái sang phải). <code>amount = 0</code> có một phương án: <code>[]</code>.</p>
<p>Tương đương dạng LeetCode: <i>Combination Sum</i> (thêm trần độ dài). Kiểm lớn có thẻ 1 … 20, số tiền 100, tối đa 6 thẻ — liệt kê mọi phương án với độ dài bất kỳ rồi lọc ở cuối sẽ đi qua hàng chục triệu phương án.</p>`,
  dauVao: ['cards — distinct positive integers; amount ≥ 0; maxCards ≥ 0.', 'cards — các số nguyên dương không trùng; amount ≥ 0; maxCards ≥ 0.'],
  dauRa: ['number[][] — plans (each non-decreasing), in lexicographic order.', 'number[][] — các phương án (mỗi phương án không giảm), theo thứ tự từ điển.'],
  rangBuoc: [['1 ≤ cards.length ≤ 20; 1 ≤ cards[i] ≤ 500; 0 ≤ amount ≤ 500; 0 ≤ maxCards ≤ 10; at most 20 000 plans.', '1 ≤ cards.length ≤ 20; 1 ≤ cards[i] ≤ 500; 0 ≤ amount ≤ 500; 0 ≤ maxCards ≤ 10; tối đa 20 000 phương án.'], ['Do not modify <code>cards</code>.', 'Không sửa mảng <code>cards</code>.']],
  goiY: [
    ['Sort a copy of the cards ascending. A plan is then a non-decreasing sequence of indices: after choosing index i, the next card starts at i again (reuse allowed), not at i + 1 and not at 0.', 'Sắp một bản sao các thẻ tăng dần. Khi đó một phương án là dãy chỉ số không giảm: sau khi chọn chỉ số i, thẻ tiếp theo bắt đầu lại từ i (được dùng lại), không phải i + 1 và cũng không phải 0.'],
    ['Two prunes: <code>break</code> as soon as <code>card &gt; left</code> (sorted ⇒ all later cards are bigger), and return when the path already holds <code>maxCards</code> cards but money is still left.', 'Hai phép cắt: <code>break</code> ngay khi <code>thẻ &gt; còn lại</code> (đã sắp ⇒ mọi thẻ sau đều lớn hơn), và quay lui khi đường đi đã có <code>maxCards</code> thẻ mà vẫn còn tiền.'],
  ],
  loi: [
    ['Recursing with <code>i + 1</code>: each face value can be used only once, so plans like <code>[10, 10]</code> disappear.', 'Đệ quy với <code>i + 1</code>: mỗi mệnh giá chỉ dùng được một lần, nên mất các phương án như <code>[10, 10]</code>.'],
    ['Recursing with 0: the same plan appears in every order (<code>[10, 20]</code> and <code>[20, 10]</code>).', 'Đệ quy với 0: cùng một phương án hiện ra theo mọi thứ tự (<code>[10, 20]</code> và <code>[20, 10]</code>).'],
    ['Checking the card limit only when the amount is reached: correct, but the search explores plans of any length — the 1 … 20 / 100 check times out.', 'Chỉ kiểm trần số thẻ khi đã đủ tiền: đúng, nhưng lời tìm đi qua phương án mọi độ dài — kiểm 1 … 20 / 100 hết giờ.'],
    ['Sorting <code>cards</code> in place: the caller\'s array changes.', 'Sắp <code>cards</code> tại chỗ: mảng của người gọi bị đổi.'],
  ],
  gt: ['Plans are multisets; writing each one in non-decreasing order gives it a unique representative, and the recursion <code>go(i, left − c[i])</code> generates exactly the non-decreasing sequences, in lexicographic order because smaller cards are tried first. Both prunes only discard subtrees that cannot contain a plan: a card larger than the remainder (and all later cards, being larger) overshoots, and a full path with money left cannot add cards. The tree size is bounded by the number of non-decreasing sequences of length ≤ maxCards, C(m + maxCards, maxCards) ≈ 2.3·10⁵ for the big check, instead of every partition of 100. Memory: O(maxCards) besides the output.', 'Phương án là đa tập; viết mỗi phương án theo thứ tự không giảm cho nó một đại diện duy nhất, và đệ quy <code>go(i, còn − c[i])</code> sinh đúng các dãy không giảm, theo thứ tự từ điển vì thẻ nhỏ được thử trước. Cả hai phép cắt chỉ bỏ cây con không thể chứa phương án: thẻ lớn hơn số còn lại (và mọi thẻ sau, vì lớn hơn) đều vượt, còn đường đi đã đủ thẻ mà còn tiền thì không thêm được thẻ. Cỡ cây bị chặn bởi số dãy không giảm độ dài ≤ maxCards, C(m + maxCards, maxCards) ≈ 2,3·10⁵ ở kiểm lớn, thay vì mọi cách phân tích 100. Bộ nhớ: O(maxCards) ngoài đầu ra.'],
  kn: ['backtracking', 'combination sum', 'pruning'],
  tns: [tn('multiset', 'đa tập', 'tập hợp cho phép phần tử lặp lại.'), tn('reuse', 'dùng lại'), tn('non-decreasing', 'không giảm'), tn('break vs continue', 'break hay continue')],
  dau: `/**
 * cards: number[] (distinct face values), amount: number, maxCards: number
 * returns every non-decreasing plan with sum === amount and length <= maxCards, lexicographically
 */
function topUpPlans(cards, amount, maxCards) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — sort a copy, start = i (reuse), break on too-big cards, stop at maxCards.\n' + nguon(topUpPlans),
  cases: [
    { args: [[20, 10, 50], 50, 3], moTa: ['[10,10,10,20] needs 4 cards ⇒ excluded', '[10,10,10,20] cần 4 thẻ ⇒ loại'] },
    { args: [[10, 20, 50], 50, 5], moTa: ['Same cards, up to 5 cards', 'Cùng thẻ, tối đa 5 thẻ'] },
    { args: [[30, 50], 40, 4], moTa: ['Impossible ⇒ []', 'Không thể ⇒ []'] },
    { args: [[5, 10], 0, 0], an: true, moTa: ['amount 0 ⇒ [[]]', 'Số tiền 0 ⇒ [[]]'] },
    { args: [[7], 21, 3], an: true, moTa: ['One card value used three times', 'Một mệnh giá dùng ba lần'] },
    { args: [[7], 21, 2], an: true, moTa: ['…but only two cards allowed', '…nhưng chỉ được hai thẻ'] },
    { args: [[3, 1, 2], 4, 4], an: true, moTa: ['Unsorted input', 'Đầu vào chưa sắp'] },
    { args: [[2, 3, 5, 7], 12, 3], an: true },
    { args: [[100, 200, 500], 500, 10], an: true },
  ],
  perf: [{
    moTa: ['Performance: cards 1 … 20, amount 100, at most 6 cards (filtering by length at the end ⇒ tens of millions of plans)', 'Hiệu năng: thẻ 1 … 20, số tiền 100, tối đa 6 thẻ (lọc độ dài ở cuối ⇒ hàng chục triệu phương án)'],
    than: 'var c = []; for (var i = 20; i >= 1; i--) c.push(i); var p = topUpPlans(c, 100, 6); return { count: p.length, first: p[0], last: p[p.length - 1], unchanged: c[0] === 20 };',
  }],
  saiMau: [
    { ten: ['Card limit checked only at the end', 'Chỉ kiểm trần số thẻ ở cuối'], chiHieuNang: true, ma: 'function topUpPlans(cards, amount, maxCards) {\n  var c = cards.slice().sort(function (a, b) { return a - b; }), out = [], path = [];\n  function go(start, left) {\n    if (left === 0) { if (path.length <= maxCards) out.push(path.slice()); return; }\n    for (var i = start; i < c.length && c[i] <= left; i++) { path.push(c[i]); go(i, left - c[i]); path.pop(); }\n  }\n  go(0, amount);\n  return out;\n}\n' },
    { ten: ['start = i + 1 (no reuse)', 'start = i + 1 (không dùng lại)'], ma: 'function topUpPlans(cards, amount, maxCards) {\n  var c = cards.slice().sort(function (a, b) { return a - b; }), out = [], path = [];\n  function go(start, left) {\n    if (left === 0) { out.push(path.slice()); return; }\n    if (path.length === maxCards) return;\n    for (var i = start; i < c.length && c[i] <= left; i++) { path.push(c[i]); go(i + 1, left - c[i]); path.pop(); }\n  }\n  go(0, amount);\n  return out;\n}\n' },
    { ten: ['Sorts the input in place', 'Sắp đầu vào tại chỗ'], ma: 'function topUpPlans(cards, amount, maxCards) {\n  var c = cards.sort(function (a, b) { return a - b; }), out = [], path = [];\n  function go(start, left) {\n    if (left === 0) { out.push(path.slice()); return; }\n    if (path.length === maxCards) return;\n    for (var i = start; i < c.length && c[i] <= left; i++) { path.push(c[i]); go(i, left - c[i]); path.pop(); }\n  }\n  go(0, amount);\n  return out;\n}\n' },
  ],
});

/* ── 3. Combination sum II — đầu vào có trùng, đáp án không trùng (bỏ trùng CÙNG TẦNG) ── */
function uniqueRefunds(amounts, target) {
  var a = amounts.slice().sort(function (x, y) { return x - y; });
  var out = [], path = [];
  function go(start, left) {
    if (left === 0) { out.push(path.slice()); return; }
    for (var i = start; i < a.length; i++) {
      if (i > start && a[i] === a[i - 1]) continue; // knob 4: the same value was already tried AT THIS LEVEL
      if (a[i] > left) break;
      path.push(a[i]);
      go(i + 1, left - a[i]); // each receipt at most once
      path.pop();
    }
  }
  go(0, target);
  return out;
}
const C3 = bai({
  ten: 'Refund desk: distinct sets of receipts that add up exactly', kho: 'MEDIUM', phut: 25, ham: 'uniqueRefunds',
  kieu: { args: ['int[]', 'int'], ra: 'int[][]' },
  en: `<p>The canteen owes a student exactly <code>target</code> thousand đồng and pays it back by handing over some of the unused meal receipts in <code>amounts</code> (each receipt can be handed over at most once; several receipts can have the same value).</p>
<p>Write <code>uniqueRefunds(amounts, target)</code> returning every <b>distinct</b> way, as a multiset of values: two ways that use different receipts with the same values count once. Write each way in non-decreasing order and list them in lexicographic order. <code>target = 0</code> has one way: <code>[]</code>.</p>
<p>Equivalent LeetCode pattern: <i>Combination Sum II</i>. The large check has forty 1 000 đ receipts and ten 5 000 đ receipts with target 25: only 6 distinct answers, but more than 10¹¹ ways to choose actual receipts.</p>`,
  vi: `<p>Căng-tin nợ một sinh viên đúng <code>target</code> nghìn đồng và trả lại bằng cách đưa một số phiếu ăn chưa dùng trong <code>amounts</code> (mỗi phiếu đưa tối đa một lần; nhiều phiếu có thể cùng mệnh giá).</p>
<p>Viết <code>uniqueRefunds(amounts, target)</code> trả về mọi cách <b>khác nhau</b>, dạng đa tập mệnh giá: hai cách dùng phiếu khác nhau nhưng cùng mệnh giá chỉ tính một lần. Viết mỗi cách theo thứ tự không giảm và liệt kê theo thứ tự từ điển. <code>target = 0</code> có một cách: <code>[]</code>.</p>
<p>Tương đương dạng LeetCode: <i>Combination Sum II</i>. Kiểm lớn có bốn mươi phiếu 1 000 đ và mười phiếu 5 000 đ với target 25: chỉ 6 đáp án khác nhau, nhưng hơn 10¹¹ cách chọn phiếu cụ thể.</p>`,
  dauVao: ['amounts — positive integers (duplicates allowed); target ≥ 0.', 'amounts — số nguyên dương (có thể trùng); target ≥ 0.'],
  dauRa: ['number[][] — distinct multisets, each non-decreasing, lexicographic.', 'number[][] — các đa tập khác nhau, mỗi cái không giảm, theo thứ tự từ điển.'],
  rangBuoc: [['0 ≤ amounts.length ≤ 60; 1 ≤ amounts[i] ≤ 100; 0 ≤ target ≤ 100.', '0 ≤ amounts.length ≤ 60; 1 ≤ amounts[i] ≤ 100; 0 ≤ target ≤ 100.'], ['Deduplicating at the end (a Set of strings) is too slow.', 'Khử trùng ở cuối (Set chuỗi) là quá chậm.']],
  goiY: [
    ['Sort a copy. Equal values are now adjacent, and choosing "the second 1" at some level produces exactly the same subtree as choosing "the first 1" there.', 'Sắp một bản sao. Các giá trị bằng nhau giờ đứng cạnh nhau, và chọn "số 1 thứ hai" ở một tầng sinh ra đúng cây con giống như chọn "số 1 thứ nhất" ở tầng đó.'],
    ['So at each level, skip <code>a[i]</code> when <code>i &gt; start</code> and <code>a[i] === a[i − 1]</code>. Note <code>i &gt; start</code>, not <code>i &gt; 0</code>: going DEEPER with the next equal value is allowed (that is how <code>[1, 1, 3]</code> is built).', 'Vậy ở mỗi tầng, bỏ <code>a[i]</code> khi <code>i &gt; start</code> và <code>a[i] === a[i − 1]</code>. Chú ý <code>i &gt; start</code>, không phải <code>i &gt; 0</code>: đi SÂU hơn bằng giá trị bằng nhau kế tiếp vẫn được (đó là cách dựng <code>[1, 1, 3]</code>).'],
  ],
  loi: [
    ['<code>i &gt; 0</code> instead of <code>i &gt; start</code>: it also forbids using two equal values in the same answer, so <code>[1, 1, 3]</code> vanishes.', '<code>i &gt; 0</code> thay vì <code>i &gt; start</code>: cấm luôn việc dùng hai giá trị bằng nhau trong cùng một đáp án, nên mất <code>[1, 1, 3]</code>.'],
    ['Generating everything and deduplicating with a Set: right answers, but the duplicate-heavy check explores 10¹¹ branches.', 'Sinh hết rồi khử trùng bằng Set: đáp án đúng, nhưng kiểm nhiều phần tử trùng đi qua 10¹¹ nhánh.'],
    ['Recursing with <code>i</code> instead of <code>i + 1</code>: one receipt gets handed over several times.', 'Đệ quy với <code>i</code> thay vì <code>i + 1</code>: một phiếu bị đưa nhiều lần.'],
  ],
  gt: ['After sorting, a multiset answer has a canonical form: among equal values always use the earliest copies first. The same-level skip enforces exactly that — at a given level only the first copy of each value may start a branch — so every distinct multiset is generated once and no duplicate subtree is ever entered. The <code>break</code> is valid because values are sorted. The number of visited nodes is bounded by the number of distinct value-multisets with sum ≤ target, which is tiny compared with the number of receipt subsets. Order: smaller values first ⇒ lexicographic output. Memory O(n) for the copy and path.', 'Sau khi sắp, một đáp án đa tập có dạng chuẩn: trong các giá trị bằng nhau luôn dùng các bản đứng trước. Phép bỏ cùng tầng ép đúng điều đó — ở một tầng chỉ bản đầu tiên của mỗi giá trị được mở nhánh — nên mỗi đa tập khác nhau được sinh đúng một lần và không bao giờ đi vào cây con trùng. <code>break</code> hợp lệ vì giá trị đã sắp. Số nút thăm bị chặn bởi số đa tập giá trị có tổng ≤ target, nhỏ xíu so với số tập con phiếu. Thứ tự: giá trị nhỏ trước ⇒ đầu ra theo thứ tự từ điển. Bộ nhớ O(n) cho bản sao và đường đi.'],
  kn: ['backtracking', 'deduplication', 'combination sum II'],
  tns: [tn('same-level skip', 'bỏ trùng cùng tầng', 'ở một tầng, chỉ bản đầu của mỗi giá trị được mở nhánh.'), tn('duplicate', 'phần tử trùng'), tn('canonical form', 'dạng chuẩn'), tn('multiset', 'đa tập')],
  dau: `/**
 * amounts: number[] (may contain duplicates), target: number
 * returns every DISTINCT multiset of amounts (each receipt at most once) with sum === target
 */
function uniqueRefunds(amounts, target) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — sort, start = i + 1, skip equal values at the same level (i > start).\n' + nguon(uniqueRefunds),
  cases: [
    { args: [[3, 1, 1, 2, 4], 5], moTa: ['[1,1,3], [1,4], [2,3] — [1,4] only once', '[1,1,3], [1,4], [2,3] — [1,4] chỉ một lần'] },
    { args: [[2, 2, 2, 2], 4], moTa: ['Four equal receipts ⇒ just [[2,2]]', 'Bốn phiếu bằng nhau ⇒ chỉ [[2,2]]'] },
    { args: [[5, 10], 7], moTa: ['Impossible ⇒ []', 'Không thể ⇒ []'] },
    { args: [[], 0], an: true, moTa: ['No receipts, target 0 ⇒ [[]]', 'Không phiếu, target 0 ⇒ [[]]'] },
    { args: [[1, 1, 1], 3], an: true, moTa: ['All equal values used together', 'Dùng cùng lúc mọi giá trị bằng nhau'] },
    { args: [[10, 1, 2, 7, 6, 1, 5], 8], an: true },
    { args: [[4, 4, 2, 1, 4, 2, 8, 1], 9], an: true },
    { args: [[50], 50], an: true },
  ],
  perf: [{
    moTa: ['Performance: forty 1s + ten 5s, target 25 ⇒ 6 answers (dedupe-at-the-end ⇒ > 10¹¹ branches)', 'Hiệu năng: bốn mươi số 1 + mười số 5, target 25 ⇒ 6 đáp án (khử trùng ở cuối ⇒ > 10¹¹ nhánh)'],
    than: 'var a = []; for (var i = 0; i < 40; i++) a.push(1); for (var j = 0; j < 10; j++) a.splice(R(a.length + 1), 0, 5); var r = uniqueRefunds(a, 25); return r.map(function (x) { return x.length; });',
  }],
  saiMau: [
    { ten: ['Generate every subset, dedupe with a Set', 'Sinh mọi tập con, khử trùng bằng Set'], chiHieuNang: true, ma: 'function uniqueRefunds(amounts, target) {\n  var a = amounts.slice().sort(function (x, y) { return x - y; }), seen = new Set(), out = [], path = [];\n  function go(start, left) {\n    if (left === 0) { var key = path.join(","); if (!seen.has(key)) { seen.add(key); out.push(path.slice()); } return; }\n    for (var i = start; i < a.length && a[i] <= left; i++) { path.push(a[i]); go(i + 1, left - a[i]); path.pop(); }\n  }\n  go(0, target);\n  return out.sort(function (x, y) { for (var i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]; return x.length - y.length; });\n}\n' },
    { ten: ['Skips duplicates with i > 0 (wrong level)', 'Bỏ trùng bằng i > 0 (sai tầng)'], ma: 'function uniqueRefunds(amounts, target) {\n  var a = amounts.slice().sort(function (x, y) { return x - y; }), out = [], path = [];\n  function go(start, left) {\n    if (left === 0) { out.push(path.slice()); return; }\n    for (var i = start; i < a.length; i++) {\n      if (i > 0 && a[i] === a[i - 1]) continue;\n      if (a[i] > left) break;\n      path.push(a[i]); go(i + 1, left - a[i]); path.pop();\n    }\n  }\n  go(0, target);\n  return out;\n}\n' },
  ],
});

/* ── 4. Sinh ngoặc với trần độ sâu — cắt nhánh bằng hai bộ đếm ── */
function sessionLogs(n, maxDepth) {
  var out = [], buf = [];
  function go(open, close) { // open = '(' used, close = ')' used; current depth = open - close
    if (open === n && close === n) { out.push(buf.join('')); return; }
    if (open < n && open - close < maxDepth) { buf.push('('); go(open + 1, close); buf.pop(); } // '(' first ⇒ lexicographic
    if (close < open) { buf.push(')'); go(open, close + 1); buf.pop(); } // never close more than opened
  }
  go(0, 0);
  return out;
}
const C4 = bai({
  ten: 'Nested study sessions: every valid log with a depth limit', kho: 'MEDIUM', phut: 25, ham: 'sessionLogs',
  kieu: { args: ['int', 'int'], ra: 'string[]' },
  en: `<p>A study-timer app logs <code>(</code> when a focus session starts and <code>)</code> when the most recent open session ends. Sessions can nest (a short "review" session inside a long one), but the app only allows at most <code>maxDepth</code> sessions open at the same time.</p>
<p>Write <code>sessionLogs(n, maxDepth)</code> returning every valid log of exactly <code>n</code> sessions: <code>n</code> opens and <code>n</code> closes, never closing more than is open, and never more than <code>maxDepth</code> open at once. Return them in ascending string order (<code>(</code> sorts before <code>)</code>). <code>n = 0</code> gives <code>[""]</code>.</p>
<p>Equivalent LeetCode pattern: <i>Generate Parentheses</i> with an extra depth bound. The large check is n = 18, depth ≤ 2: 131 072 logs, while there are 477 million balanced logs of that length.</p>`,
  vi: `<p>Một app hẹn giờ học ghi <code>(</code> khi một phiên tập trung bắt đầu và <code>)</code> khi phiên đang mở gần nhất kết thúc. Các phiên có thể lồng nhau (một phiên "ôn nhanh" nằm trong phiên dài), nhưng app chỉ cho phép tối đa <code>maxDepth</code> phiên mở cùng lúc.</p>
<p>Viết <code>sessionLogs(n, maxDepth)</code> trả về mọi nhật ký hợp lệ của đúng <code>n</code> phiên: <code>n</code> lần mở và <code>n</code> lần đóng, không bao giờ đóng nhiều hơn số đang mở, và không bao giờ quá <code>maxDepth</code> phiên mở cùng lúc. Trả theo thứ tự chuỗi tăng dần (<code>(</code> đứng trước <code>)</code>). <code>n = 0</code> cho <code>[""]</code>.</p>
<p>Tương đương dạng LeetCode: <i>Generate Parentheses</i> có thêm trần độ sâu. Kiểm lớn là n = 18, độ sâu ≤ 2: 131 072 nhật ký, trong khi có 477 triệu nhật ký cân bằng cùng độ dài.</p>`,
  dauVao: ['n — number of sessions (≥ 0); maxDepth — maximum simultaneous open sessions (≥ 0).', 'n — số phiên (≥ 0); maxDepth — số phiên mở cùng lúc tối đa (≥ 0).'],
  dauRa: ['string[] — valid logs in ascending order.', 'string[] — các nhật ký hợp lệ theo thứ tự tăng dần.'],
  rangBuoc: [['0 ≤ n ≤ 18; 0 ≤ maxDepth ≤ 18; at most 140 000 logs in the answer.', '0 ≤ n ≤ 18; 0 ≤ maxDepth ≤ 18; đáp án tối đa 140 000 nhật ký.'], ['Generating all balanced logs and filtering by depth is too slow.', 'Sinh mọi nhật ký cân bằng rồi lọc độ sâu là quá chậm.']],
  goiY: [
    ['The state is two counters: opens used and closes used. The current depth is their difference.', 'Trạng thái là hai bộ đếm: số lần mở và số lần đóng đã dùng. Độ sâu hiện tại là hiệu của chúng.'],
    ['You may append <code>(</code> if opens remain AND depth &lt; maxDepth; you may append <code>)</code> if closes &lt; opens. Try <code>(</code> first and the output is already sorted.', 'Được thêm <code>(</code> nếu còn lượt mở VÀ độ sâu &lt; maxDepth; được thêm <code>)</code> nếu số đóng &lt; số mở. Thử <code>(</code> trước thì đầu ra đã sắp sẵn.'],
  ],
  loi: [
    ['Checking the depth only on complete logs: correct output, but the search builds all Catalan(n) balanced logs — 477 million for n = 18.', 'Chỉ kiểm độ sâu trên nhật ký hoàn chỉnh: đầu ra đúng, nhưng lời tìm dựng hết Catalan(n) nhật ký cân bằng — 477 triệu với n = 18.'],
    ['Allowing <code>)</code> whenever closes &lt; n: produces logs like <code>)(</code> that close a session that was never opened.', 'Cho phép <code>)</code> khi số đóng &lt; n: sinh ra nhật ký như <code>)(</code> đóng một phiên chưa từng mở.'],
    ['Returning <code>[]</code> for n = 0: the empty log is valid.', 'Trả <code>[]</code> khi n = 0: nhật ký rỗng là hợp lệ.'],
  ],
  gt: ['A prefix can be completed into a valid log iff closes ≤ opens ≤ n and depth ≤ maxDepth (then close everything one by one, never exceeding the current depth). The two guards keep exactly those prefixes, so every leaf is an answer and no node is wasted except when <code>maxDepth = 0</code> with n &gt; 0 (dies at the root). Trying <code>(</code> before <code>)</code> walks the tree in lexicographic order. Work is O(answers · 2n); memory O(n) for the buffer and depth of recursion.', 'Một tiền tố hoàn thành được thành nhật ký hợp lệ khi và chỉ khi số đóng ≤ số mở ≤ n và độ sâu ≤ maxDepth (khi đó đóng dần từng phiên, không bao giờ vượt độ sâu hiện tại). Hai điều kiện giữ đúng các tiền tố đó, nên mỗi lá là một đáp án và không nút nào phí, trừ khi <code>maxDepth = 0</code> với n &gt; 0 (chết ngay ở gốc). Thử <code>(</code> trước <code>)</code> là đi cây theo thứ tự từ điển. Khối lượng O(số đáp án · 2n); bộ nhớ O(n) cho bộ đệm và độ sâu đệ quy.'],
  kn: ['backtracking', 'generate parentheses', 'counter pruning'],
  tns: [tn('balanced', 'cân bằng'), tn('nesting depth', 'độ sâu lồng nhau'), tn('Catalan number', 'số Catalan', 'số dãy ngoặc cân bằng có n cặp.'), tn('pruning', 'cắt nhánh')],
  dau: `/**
 * n: number of sessions, maxDepth: max sessions open at once
 * returns every valid log (string of '(' and ')') in ascending order
 */
function sessionLogs(n, maxDepth) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — two counters; "(" only while depth < maxDepth, ")" only while close < open.\n' + nguon(sessionLogs),
  cases: [
    { args: [3, 3], moTa: ['No real limit ⇒ all 5 balanced logs', 'Không giới hạn thật ⇒ đủ 5 nhật ký cân bằng'] },
    { args: [3, 2], moTa: ['Depth ≤ 2 removes ((()))', 'Độ sâu ≤ 2 loại ((()))'] },
    { args: [3, 1], moTa: ['Depth 1 ⇒ only ()()()', 'Độ sâu 1 ⇒ chỉ ()()()'] },
    { args: [0, 0], an: true, moTa: ['n = 0 ⇒ [""]', 'n = 0 ⇒ [""]'] },
    { args: [2, 0], an: true, moTa: ['Depth 0 with sessions ⇒ []', 'Độ sâu 0 mà có phiên ⇒ []'] },
    { args: [1, 5], an: true },
    { args: [4, 2], an: true },
    { args: [4, 3], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 18, depth ≤ 2 ⇒ 131 072 logs (filtering 477 million balanced logs ⇒ times out)', 'Hiệu năng: n = 18, độ sâu ≤ 2 ⇒ 131 072 nhật ký (lọc 477 triệu nhật ký cân bằng ⇒ hết giờ)'],
    than: 'var r = sessionLogs(18, 2); return { count: r.length, first: r[0], last: r[r.length - 1], mid: r[12345] };',
  }],
  saiMau: [
    { ten: ['Build every balanced log, filter by depth at the end', 'Dựng mọi nhật ký cân bằng, lọc độ sâu ở cuối'], chiHieuNang: true, ma: 'function sessionLogs(n, maxDepth) {\n  var out = [];\n  function go(s, open, close, deepest) {\n    if (open === n && close === n) { if (deepest <= maxDepth) out.push(s); return; }\n    if (open < n) go(s + "(", open + 1, close, Math.max(deepest, open + 1 - close));\n    if (close < open) go(s + ")", open, close + 1, deepest);\n  }\n  go("", 0, 0, 0);\n  return out;\n}\n' },
    { ten: ['Close allowed whenever close < n', 'Cho đóng khi số đóng < n'], ma: 'function sessionLogs(n, maxDepth) {\n  var out = [];\n  function go(s, open, close) {\n    if (open === n && close === n) { out.push(s); return; }\n    if (open < n && open - close < maxDepth) go(s + "(", open + 1, close);\n    if (close < n) go(s + ")", open, close + 1);\n  }\n  go("", 0, 0);\n  return out;\n}\n' },
  ],
});

/* ── 5. Tách chuỗi thành các mảnh hợp lệ: khôi phục địa chỉ IPv4 ── */
function ipCandidates(s) {
  var out = [], parts = [];
  function go(pos) {
    if (parts.length === 4) { if (pos === s.length) out.push(parts.join('.')); return; }
    var remainingParts = 4 - parts.length, remainingChars = s.length - pos;
    if (remainingChars < remainingParts || remainingChars > 3 * remainingParts) return; // PRUNE: cannot fit
    for (var len = 1; len <= 3 && pos + len <= s.length; len++) {
      var piece = s.slice(pos, pos + len);
      if (len > 1 && piece[0] === '0') break; // "0" is fine, "01"/"012" are not — and longer ones start with 0 too
      if (Number(piece) > 255) break;         // longer pieces only get bigger
      parts.push(piece); // the choice = where this piece ends
      go(pos + len);
      parts.pop();
    }
  }
  go(0);
  return out;
}
const C5 = bai({
  ten: 'Network lab: put the dots back into an IP address', kho: 'MEDIUM', phut: 20, ham: 'ipCandidates',
  kieu: { args: ['string'], ra: 'string[]' },
  en: `<p>In the networking lab a student copied the IPv4 address of a router into their notebook but forgot the dots: only the digit string <code>s</code> remains. An IPv4 address is four numbers <b>0 … 255</b> joined by dots; a number has no leading zero unless it is exactly <code>0</code> (<code>0</code> is fine, <code>01</code> and <code>00</code> are not).</p>
<p>Write <code>ipCandidates(s)</code> returning every address that uses <b>all</b> the digits of <code>s</code> in order, sorted in ascending string order. If none exists, return <code>[]</code>.</p>
<p>Equivalent LeetCode pattern: <i>Restore IP Addresses</i> — the same "the choice is where the piece ends" idea as palindrome partitioning in the lesson.</p>`,
  vi: `<p>Trong phòng lab mạng, một sinh viên chép địa chỉ IPv4 của router vào vở nhưng quên dấu chấm: chỉ còn chuỗi chữ số <code>s</code>. Địa chỉ IPv4 là bốn số <b>0 … 255</b> nối bằng dấu chấm; một số không có số 0 đứng đầu trừ khi nó đúng là <code>0</code> (<code>0</code> hợp lệ, <code>01</code> và <code>00</code> thì không).</p>
<p>Viết <code>ipCandidates(s)</code> trả về mọi địa chỉ dùng <b>hết</b> các chữ số của <code>s</code> theo đúng thứ tự, sắp theo thứ tự chuỗi tăng dần. Không có thì trả <code>[]</code>.</p>
<p>Tương đương dạng LeetCode: <i>Restore IP Addresses</i> — cùng ý "lựa chọn là mảnh kết thúc ở đâu" như phân tách palindrome trong bài.</p>`,
  dauVao: ['s — a string of digits.', 's — chuỗi chữ số.'],
  dauRa: ['string[] — every valid address, ascending.', 'string[] — mọi địa chỉ hợp lệ, tăng dần.'],
  rangBuoc: [['0 ≤ s.length ≤ 20; s contains only 0–9.', '0 ≤ s.length ≤ 20; s chỉ gồm 0–9.']],
  goiY: [
    ['Choose the length of the next piece: 1, 2 or 3 digits. After four pieces you must be exactly at the end of the string.', 'Chọn độ dài mảnh tiếp theo: 1, 2 hoặc 3 chữ số. Sau bốn mảnh bạn phải đứng đúng ở cuối chuỗi.'],
    ['Reject a piece that starts with 0 and is longer than 1, or whose value is above 255. Prune early: with r pieces left, the remaining characters must be between r and 3r.', 'Loại mảnh bắt đầu bằng 0 mà dài hơn 1, hoặc có giá trị trên 255. Cắt sớm: còn r mảnh thì số ký tự còn lại phải nằm giữa r và 3r.'],
    ['Pieces of length 1, 2, 3 tried in that order already give ascending string order, because "." sorts before every digit.', 'Thử mảnh dài 1, 2, 3 theo thứ tự đó là đã ra thứ tự chuỗi tăng dần, vì "." đứng trước mọi chữ số.'],
  ],
  loi: [
    ['Accepting <code>"01"</code> or <code>"00"</code> as a piece: <code>1.01.1.1</code> is not a valid address.', 'Chấp nhận <code>"01"</code> hoặc <code>"00"</code> làm một mảnh: <code>1.01.1.1</code> không phải địa chỉ hợp lệ.'],
    ['Stopping after four pieces without checking that every digit was used.', 'Dừng sau bốn mảnh mà không kiểm đã dùng hết chữ số chưa.'],
    ['Comparing pieces as strings (<code>"99" &gt; "255"</code> is true as strings).', 'So sánh mảnh dạng chuỗi (<code>"99" &gt; "255"</code> là đúng khi so chuỗi).'],
  ],
  gt: ['The decision tree has depth 4 and branching ≤ 3, so at most 81 leaves — the search is O(1) in the size of the answer, and the length window prune makes long strings (over 12 digits) die at the root. Each kept piece satisfies both rules, and a leaf is recorded only when all digits are consumed, so every output is a valid address; every valid address corresponds to one root-to-leaf path, so none is missed. Within a level, a shorter piece yields a string with "." where a longer one has a digit, and "." &lt; "0", so the preorder walk emits addresses in ascending order.', 'Cây quyết định sâu 4 và mỗi nút rẽ ≤ 3 nhánh, nên tối đa 81 lá — việc tìm là O(1) theo cỡ đáp án, và phép cắt theo cửa sổ độ dài làm chuỗi dài (trên 12 chữ số) chết ngay ở gốc. Mỗi mảnh được giữ thoả cả hai luật, và lá chỉ được ghi khi đã dùng hết chữ số, nên mọi đầu ra là địa chỉ hợp lệ; mỗi địa chỉ hợp lệ ứng với một đường gốc–lá, nên không sót cái nào. Trong một tầng, mảnh ngắn hơn cho chuỗi có "." ở chỗ mảnh dài hơn có chữ số, mà "." &lt; "0", nên duyệt tiền thứ tự cho địa chỉ theo thứ tự tăng dần.'],
  kn: ['backtracking', 'string partitioning', 'validation'],
  tns: [tn('partition', 'phân tách'), tn('leading zero', 'số 0 đứng đầu'), tn('IPv4 octet', 'một phần (octet) của IPv4'), tn('pruning', 'cắt nhánh')],
  dau: `/**
 * s: string of digits
 * returns every valid IPv4 address using all digits, sorted ascending
 */
function ipCandidates(s) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — choose where each of the 4 pieces ends; reject leading zeros and values > 255.\n' + nguon(ipCandidates),
  cases: [
    { args: ['19216811'], moTa: ['A familiar router address', 'Địa chỉ router quen thuộc'] },
    { args: ['0000'], moTa: ['Only 0.0.0.0', 'Chỉ 0.0.0.0'] },
    { args: ['1111'], moTa: ['Only 1.1.1.1', 'Chỉ 1.1.1.1'] },
    { args: ['101023'], an: true },
    { args: ['010010'], an: true, moTa: ['Leading zeros everywhere', 'Số 0 đầu khắp nơi'] },
    { args: ['255255255255'], an: true },
    { args: ['256256256256'], an: true, moTa: ['Every piece over 255 ⇒ []', 'Mảnh nào cũng quá 255 ⇒ []'] },
    { args: ['123'], an: true, moTa: ['Too short ⇒ []', 'Quá ngắn ⇒ []'] },
    { args: ['1234567890123'], an: true, moTa: ['Too long ⇒ []', 'Quá dài ⇒ []'] },
    { args: [''], an: true },
  ],
  saiMau: [
    { ten: ['Leading zeros accepted', 'Chấp nhận số 0 đứng đầu'], ma: 'function ipCandidates(s) {\n  var out = [], parts = [];\n  function go(pos) {\n    if (parts.length === 4) { if (pos === s.length) out.push(parts.join(".")); return; }\n    for (var len = 1; len <= 3 && pos + len <= s.length; len++) { var p = s.slice(pos, pos + len); if (Number(p) > 255) break; parts.push(p); go(pos + len); parts.pop(); }\n  }\n  go(0);\n  return out;\n}\n' },
    { ten: ['Does not require all digits to be used', 'Không bắt dùng hết chữ số'], ma: 'function ipCandidates(s) {\n  var out = [], parts = [];\n  function go(pos) {\n    if (parts.length === 4) { out.push(parts.join(".")); return; }\n    for (var len = 1; len <= 3 && pos + len <= s.length; len++) { var p = s.slice(pos, pos + len); if (len > 1 && p[0] === "0") break; if (Number(p) > 255) break; parts.push(p); go(pos + len); parts.pop(); }\n  }\n  go(0);\n  return out.filter(function (x, i) { return out.indexOf(x) === i; }).sort();\n}\n' },
  ],
});

/* ── 6. Chia thành các nhóm KHÔNG đánh số — bỏ đối xứng bằng "người nhỏ nhất mở nhóm mới" ── */
function teamSplits(n, size, rivals) {
  if (n % size !== 0) return 0;
  var bad = [];
  for (var i = 0; i < n; i++) bad.push(new Uint8Array(n));
  for (var e = 0; e < rivals.length; e++) { bad[rivals[e][0]][rivals[e][1]] = 1; bad[rivals[e][1]][rivals[e][0]] = 1; }
  var used = new Uint8Array(n), team = [], count = 0;
  function fits(x) { for (var t = 0; t < team.length; t++) if (bad[x][team[t]]) return false; return true; }
  function fill(from, placed) { // complete the current team with members > `from`, in increasing order
    if (team.length === size) { // team full ⇒ start the next team
      var saved = team; team = [];
      openTeam(placed);
      team = saved;
      return;
    }
    for (var x = from + 1; x < n; x++) {
      if (used[x] || !fits(x)) continue; // rival check at choice time
      used[x] = 1; team.push(x);
      fill(x, placed + 1);
      team.pop(); used[x] = 0;
    }
  }
  function openTeam(placed) {
    if (placed === n) { count++; return; }
    var first = 0; while (used[first]) first++; // SYMMETRY BREAK: the smallest unplaced student always opens the next team
    used[first] = 1; team.push(first);
    fill(first, placed + 1);
    team.pop(); used[first] = 0;
  }
  openTeam(0);
  return count;
}
const C6 = bai({
  ten: 'Lab groups: count the splits with no rivals together', kho: 'HARD', phut: 40, ham: 'teamSplits',
  kieu: { args: ['int', 'int', 'int[][]'], ra: 'int' },
  en: `<p>A lab class of <code>n</code> students (numbered <code>0 … n−1</code>) must be split into groups of exactly <code>size</code> students each. Some pairs in <code>rivals</code> refuse to work together, so they may not be in the same group. Groups are <b>not numbered</b>: the split {{0,1},{2,3}} is the same as {{2,3},{1,0}}.</p>
<p>Write <code>teamSplits(n, size, rivals)</code> returning the number of different splits. If <code>n</code> is not divisible by <code>size</code>, return 0. <code>n = 0</code> has exactly one (empty) split.</p>
<p>The heart of the problem is the lesson's hardest knob — avoiding answers that differ only by order — applied to groups instead of single values. The large check has 15 students in groups of 3 (up to 1 401 400 splits): labelling the groups and dividing by 5! at the end does 120 times too much work.</p>`,
  vi: `<p>Một lớp thực hành có <code>n</code> sinh viên (đánh số <code>0 … n−1</code>) phải chia thành các nhóm đúng <code>size</code> người. Một số cặp trong <code>rivals</code> không chịu làm chung, nên không được ở cùng nhóm. Các nhóm <b>không đánh số</b>: cách chia {{0,1},{2,3}} giống hệt {{2,3},{1,0}}.</p>
<p>Viết <code>teamSplits(n, size, rivals)</code> trả về số cách chia khác nhau. Nếu <code>n</code> không chia hết cho <code>size</code>, trả 0. <code>n = 0</code> có đúng một cách chia (rỗng).</p>
<p>Cốt lõi của đề là núm khó nhất của bài — tránh các đáp án chỉ khác nhau về thứ tự — áp cho nhóm thay vì từng giá trị. Kiểm lớn có 15 sinh viên chia nhóm 3 (tới 1 401 400 cách): đánh số nhóm rồi chia 5! ở cuối làm thừa 120 lần.</p>`,
  dauVao: ['n — students; size — group size (≥ 1); rivals — array of [a, b], a ≠ b.', 'n — số sinh viên; size — cỡ nhóm (≥ 1); rivals — mảng [a, b], a ≠ b.'],
  dauRa: ['number — the count of splits.', 'number — số cách chia.'],
  rangBuoc: [['0 ≤ n ≤ 16; 1 ≤ size ≤ n (or size = 1 when n = 0); 0 ≤ rivals.length ≤ 60.', '0 ≤ n ≤ 16; 1 ≤ size ≤ n (hoặc size = 1 khi n = 0); 0 ≤ rivals.length ≤ 60.'], ['Counting labelled groups and dividing by (n/size)! is too slow for the big check.', 'Đếm nhóm có đánh số rồi chia cho (n/size)! là quá chậm với kiểm lớn.']],
  goiY: [
    ['Give every split one canonical description: the smallest student not yet placed always OPENS the next group. Then no two branches describe the same split.', 'Cho mỗi cách chia một mô tả chuẩn: sinh viên nhỏ nhất chưa xếp luôn MỞ nhóm tiếp theo. Khi đó không có hai nhánh nào mô tả cùng một cách chia.'],
    ['Inside a group, add the other members in increasing number order (start = last member + 1) — the combinations knob — and check rivals against the current group at choice time.', 'Trong một nhóm, thêm các thành viên còn lại theo số hiệu tăng dần (start = thành viên cuối + 1) — núm tổ hợp — và kiểm đối thủ với nhóm hiện tại ngay lúc chọn.'],
    ['When a group reaches <code>size</code>, recurse into "open the next group"; when everyone is placed, count 1.', 'Khi một nhóm đủ <code>size</code>, đệ quy sang "mở nhóm tiếp theo"; khi mọi người đã được xếp, đếm 1.'],
  ],
  loi: [
    ['Letting any unplaced student open a group: each split is counted (n/size)! times.', 'Cho bất kỳ sinh viên chưa xếp nào mở nhóm: mỗi cách chia bị đếm (n/size)! lần.'],
    ['Choosing group members in any order (not increasing): each group is counted size! times over.', 'Chọn thành viên nhóm theo thứ tự bất kỳ (không tăng dần): mỗi nhóm bị đếm thừa size! lần.'],
    ['Labelling groups 0 … k−1 and dividing by k! at the end: the number is right, but the search is k! times bigger and the 15-student check times out.', 'Đánh số nhóm 0 … k−1 rồi chia k! ở cuối: con số đúng, nhưng lời tìm to gấp k! lần và kiểm 15 sinh viên hết giờ.'],
    ['Checking rivals only when a split is complete: dead groups are extended all the way down.', 'Chỉ kiểm đối thủ khi cách chia đã xong: nhóm đã hỏng vẫn bị kéo dài tới tận đáy.'],
  ],
  gt: ['Canonical form: list the groups by their smallest member, and each group\'s members in increasing order. Every split has exactly one such form, and the recursion generates exactly the canonical forms — the first member of each new group is forced (the smallest unplaced student) and the others are chosen increasingly — so the count has no duplicates and needs no division. The rival check at choice time prunes every subtree that already contains a conflict. Without rivals the number of leaves is n! / ((size!)^k · k!), e.g. 1 401 400 for n = 15, size = 3, versus 1.7·10⁸ when groups are labelled. Memory: O(n²) for the conflict matrix, O(n) recursion depth.', 'Dạng chuẩn: liệt kê các nhóm theo thành viên nhỏ nhất, và thành viên trong nhóm theo thứ tự tăng. Mỗi cách chia có đúng một dạng như vậy, và đệ quy sinh đúng các dạng chuẩn — thành viên đầu của mỗi nhóm mới là bắt buộc (sinh viên nhỏ nhất chưa xếp) còn các thành viên khác chọn tăng dần — nên phép đếm không trùng và không cần chia. Kiểm đối thủ lúc chọn cắt mọi cây con đã chứa xung đột. Không có đối thủ, số lá là n! / ((size!)^k · k!), ví dụ 1 401 400 với n = 15, size = 3, so với 1,7·10⁸ khi đánh số nhóm. Bộ nhớ: O(n²) cho ma trận xung đột, độ sâu đệ quy O(n).'],
  kn: ['backtracking', 'symmetry breaking', 'set partitions'],
  tns: [tn('symmetry breaking', 'phá đối xứng', 'chọn một đại diện duy nhất cho các lời giải chỉ khác nhau về thứ tự/nhãn.'), tn('set partition', 'phân hoạch tập hợp'), tn('canonical form', 'dạng chuẩn'), tn('conflict', 'xung đột')],
  dau: `/**
 * n: number of students, size: group size, rivals: [a, b][]
 * returns the number of ways to split students into unlabelled groups of \`size\` with no rivals together
 */
function teamSplits(n, size, rivals) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — the smallest unplaced student opens each group; members added in increasing order.\n' + nguon(teamSplits),
  cases: [
    { args: [4, 2, []], moTa: ['4 students in pairs ⇒ 3 splits', '4 sinh viên chia cặp ⇒ 3 cách'] },
    { args: [4, 2, [[0, 1]]], moTa: ['0 and 1 are rivals ⇒ 2 splits', '0 và 1 là đối thủ ⇒ 2 cách'] },
    { args: [6, 3, []], moTa: ['6 students in groups of 3 ⇒ 10', '6 sinh viên nhóm 3 ⇒ 10'] },
    { args: [0, 1, []], an: true, moTa: ['Nobody ⇒ 1 empty split', 'Không ai ⇒ 1 cách chia rỗng'] },
    { args: [5, 2, []], an: true, moTa: ['Not divisible ⇒ 0', 'Không chia hết ⇒ 0'] },
    { args: [3, 1, [[0, 1], [1, 2]]], an: true, moTa: ['Groups of 1 never clash', 'Nhóm 1 người không bao giờ xung đột'] },
    { args: [3, 3, [[0, 2]]], an: true, moTa: ['One group, contains a rival pair ⇒ 0', 'Một nhóm chứa cặp đối thủ ⇒ 0'] },
    { args: [8, 2, [[0, 1], [2, 3], [4, 5], [6, 7]]], an: true },
    { args: [9, 3, [[0, 1], [0, 2], [3, 4], [5, 8], [6, 7]]], an: true },
    { args: [8, 4, [[0, 4], [1, 5], [2, 6], [3, 7], [0, 7]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 15 students, groups of 3 — no rivals and 6 random rival pairs (labelled groups ÷ 5! ⇒ ~1.7·10⁸ leaves, times out)', 'Hiệu năng: 15 sinh viên, nhóm 3 — không đối thủ và 6 cặp đối thủ ngẫu nhiên (nhóm đánh số ÷ 5! ⇒ ~1,7·10⁸ lá, hết giờ)'],
    than: 'var r = []; while (r.length < 6) { var a = R(15), b = R(15); if (a !== b) r.push([a, b]); } return [teamSplits(15, 3, []), teamSplits(15, 3, r)];',
  }],
  saiMau: [
    { ten: ['Labelled groups, divide by k! at the end', 'Nhóm đánh số, chia k! ở cuối'], chiHieuNang: true, ma: 'function teamSplits(n, size, rivals) {\n  if (n % size !== 0) return 0;\n  var k = n / size, g = new Array(n).fill(-1), cnt = new Array(k).fill(0), total = 0;\n  function clash(x, t) { for (var r of rivals) { if (r[0] === x && g[r[1]] === t) return true; if (r[1] === x && g[r[0]] === t) return true; } return false; }\n  function go(x) {\n    if (x === n) { total++; return; }\n    for (var t = 0; t < k; t++) { if (cnt[t] === size || clash(x, t)) continue; g[x] = t; cnt[t]++; go(x + 1); cnt[t]--; g[x] = -1; }\n  }\n  go(0);\n  var f = 1; for (var i = 2; i <= k; i++) f *= i;\n  return total / f;\n}\n' },
    { ten: ['Any unplaced student may open a group (overcounts)', 'Ai chưa xếp cũng mở được nhóm (đếm thừa)'], ma: 'function teamSplits(n, size, rivals) {\n  if (n % size !== 0) return 0;\n  var used = new Array(n).fill(false), team = [], count = 0;\n  function ok(x) { return team.every(function (y) { return !rivals.some(function (r) { return (r[0] === x && r[1] === y) || (r[1] === x && r[0] === y); }); }); }\n  function go(placed, from) {\n    if (placed === n) { count++; return; }\n    if (team.length === size) { var s = team; team = []; go(placed, -1); team = s; return; }\n    for (var x = team.length ? from + 1 : 0; x < n; x++) { if (used[x] || !ok(x)) continue; used[x] = true; team.push(x); go(placed + 1, x); team.pop(); used[x] = false; }\n  }\n  go(0, -1);\n  return count;\n}\n' },
  ],
});

export default mod('dsa-8-2-to-hop', '8.2 Combinations, combination sum and duplicate-free answers', [C1, C2, C3, C4, C5, C6]);
