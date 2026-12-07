/** Coding Interview Prep · 8.3 — Cắt nhánh: biết sớm là hỏng thì đừng đi tiếp. Xếp chỗ không cạnh nhau (kiểm ngay lúc chọn), N-Queens có ô cấm (ba mảng đánh dấu), Word Search (đếm chữ trước + gỡ dấu đã thăm), chia việc cho k máy (nhánh và cận + phá đối xứng), Sudoku (bitmask + ô ít lựa chọn nhất). Đề tự soạn. */
import { mod, bai, tn, nguon } from './_dsa.mjs';

/* ── 1. Hoán vị có ràng buộc kề nhau — kiểm NGAY khi đặt người ── */
function seatings(n, chatty) {
  var bad = [];
  for (var i = 0; i < n; i++) bad.push(new Uint8Array(n));
  for (var e = 0; e < chatty.length; e++) { bad[chatty[e][0]][chatty[e][1]] = 1; bad[chatty[e][1]][chatty[e][0]] = 1; }
  var used = new Uint8Array(n), count = 0;
  function go(placed, last) {
    if (placed === n) { count++; return; }
    for (var x = 0; x < n; x++) {
      if (used[x]) continue;
      if (last >= 0 && bad[last][x]) continue; // PRUNE now: this prefix can never become a valid row
      used[x] = 1;          // choose
      go(placed + 1, x);    // explore
      used[x] = 0;          // un-choose
    }
  }
  go(0, -1);
  return count;
}
const N1 = bai({
  ten: 'Exam hall row: seat everyone, no chatty pair side by side', kho: 'EASY', phut: 20, ham: 'seatings',
  kieu: { args: ['int', 'int[][]'], ra: 'long' },
  en: `<p>An invigilator seats <code>n</code> students (<code>0 … n−1</code>) in one row of <code>n</code> chairs. Each pair <code>[a, b]</code> in <code>chatty</code> are friends who whisper during exams, so they must not sit in <b>adjacent</b> chairs.</p>
<p>Write <code>seatings(n, chatty)</code> returning the number of different seatings (orderings of all students along the row) that respect every pair. <code>n = 0</code> has one (empty) seating.</p>
<p>The large check has 13 students where almost every pair is chatty: 13! ≈ 6.2·10⁹ orderings exist, but only prefixes with no chatty neighbours are worth extending — check each new student against the one just placed, before going deeper.</p>`,
  vi: `<p>Giám thị xếp <code>n</code> sinh viên (<code>0 … n−1</code>) vào một hàng <code>n</code> ghế. Mỗi cặp <code>[a, b]</code> trong <code>chatty</code> là bạn thân hay thì thầm trong giờ thi, nên không được ngồi ở hai ghế <b>cạnh nhau</b>.</p>
<p>Viết <code>seatings(n, chatty)</code> trả về số cách xếp khác nhau (thứ tự mọi sinh viên dọc hàng ghế) thoả mọi cặp. <code>n = 0</code> có một cách xếp (rỗng).</p>
<p>Kiểm lớn có 13 sinh viên mà gần như cặp nào cũng hay nói chuyện: có 13! ≈ 6,2·10⁹ thứ tự, nhưng chỉ đáng đi tiếp những tiền tố không có hai người hay nói chuyện ngồi cạnh — kiểm người mới với người vừa xếp, trước khi đi sâu hơn.</p>`,
  dauVao: ['n — number of students; chatty — array of [a, b], a ≠ b.', 'n — số sinh viên; chatty — mảng [a, b], a ≠ b.'],
  dauRa: ['number — count of valid seatings.', 'number — số cách xếp hợp lệ.'],
  rangBuoc: [['0 ≤ n ≤ 13; 0 ≤ chatty.length ≤ 78; the answer fits in a JS number.', '0 ≤ n ≤ 13; 0 ≤ chatty.length ≤ 78; đáp án vừa một số JS.']],
  goiY: [
    ['This is the permutations template: a <code>used</code> array, choose any unused student for the next chair, recurse, un-choose.', 'Đây là khuôn hoán vị: một mảng <code>used</code>, chọn sinh viên chưa ngồi bất kỳ cho ghế kế tiếp, đệ quy, bỏ chọn.'],
    ['The only constraint involving the new chair is with the chair just before it. Check it when you choose — not when the row is full.', 'Ràng buộc duy nhất liên quan ghế mới là với ghế ngay trước nó. Kiểm khi chọn — không đợi tới khi đủ hàng.'],
    ['Use an n × n table (or a Set of "a,b" keys) so each check is O(1).', 'Dùng bảng n × n (hoặc Set khoá "a,b") để mỗi lần kiểm là O(1).'],
  ],
  loi: [
    ['Generating all n! orderings and checking at the end: correct but 6·10⁹ leaves for n = 13.', 'Sinh đủ n! thứ tự rồi mới kiểm: đúng nhưng 6·10⁹ lá với n = 13.'],
    ['Storing pairs one-way only (<code>bad[a][b]</code> without <code>bad[b][a]</code>): b sitting left of a slips through.', 'Chỉ lưu cặp một chiều (<code>bad[a][b]</code> mà thiếu <code>bad[b][a]</code>): b ngồi bên trái a lọt qua.'],
    ['Forgetting <code>used[x] = 0</code> when backing out: students vanish from later branches and the count is far too small.', 'Quên <code>used[x] = 0</code> khi lùi ra: sinh viên biến mất khỏi các nhánh sau và số đếm nhỏ hẳn đi.'],
  ],
  gt: ['A seating is valid iff every pair of neighbouring chairs is allowed. When we put student x right after <code>last</code>, the pair (last, x) is the only new neighbour pair, so checking it at choice time keeps exactly the prefixes that can still be valid — no valid seating is lost and no dead prefix is extended. The number of visited nodes is the number of valid prefixes; with dense restrictions that is a tiny fraction of n!. Worst case (no restrictions) is still Θ(n · n!) because then the answer itself is n!. Memory: O(n²) for the table, O(n) recursion.', 'Một cách xếp hợp lệ khi và chỉ khi mọi cặp ghế cạnh nhau đều được phép. Khi đặt x ngay sau <code>last</code>, cặp (last, x) là cặp hàng xóm mới duy nhất, nên kiểm nó lúc chọn giữ đúng các tiền tố còn có thể hợp lệ — không mất cách xếp nào và không kéo dài tiền tố chết nào. Số nút thăm là số tiền tố hợp lệ; khi ràng buộc dày, con số đó chỉ là phần nhỏ xíu của n!. Trường hợp xấu nhất (không ràng buộc) vẫn Θ(n · n!) vì khi đó chính đáp án là n!. Bộ nhớ: O(n²) cho bảng, O(n) đệ quy.'],
  kn: ['backtracking', 'permutations', 'pruning'],
  tns: [tn('permutation', 'hoán vị'), tn('adjacent', 'kề nhau / cạnh nhau'), tn('prefix', 'tiền tố'), tn('pruning', 'cắt nhánh')],
  dau: `/**
 * n: number of students, chatty: [a, b][] pairs that must not be adjacent
 * returns the number of orderings of 0..n-1 with no chatty pair side by side
 */
function seatings(n, chatty) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — permutations with the neighbour check done at choice time.\n' + nguon(seatings),
  cases: [
    { args: [3, [[0, 1]]], moTa: ['0 and 1 apart ⇒ only 0-2-1 and 1-2-0', '0 và 1 tách ra ⇒ chỉ 0-2-1 và 1-2-0'] },
    { args: [4, []], moTa: ['No restriction ⇒ 4! = 24', 'Không ràng buộc ⇒ 4! = 24'] },
    { args: [3, [[0, 1], [1, 2], [0, 2]]], moTa: ['Everyone chatty ⇒ 0', 'Ai cũng nói chuyện ⇒ 0'] },
    { args: [0, []], an: true, moTa: ['Empty hall ⇒ 1', 'Phòng trống ⇒ 1'] },
    { args: [1, []], an: true },
    { args: [2, [[1, 0]]], an: true, moTa: ['Pair given as [1, 0]', 'Cặp cho dạng [1, 0]'] },
    { args: [5, [[0, 1], [2, 3]]], an: true },
    { args: [6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]], an: true },
    { args: [7, [[0, 6], [1, 5], [2, 4], [3, 0], [3, 6]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 13 students, only ~24 allowed neighbour pairs (all others chatty) — brute force n! ⇒ times out', 'Hiệu năng: 13 sinh viên, chỉ ~24 cặp được ngồi cạnh (còn lại đều hay nói chuyện) — vét n! ⇒ hết giờ'],
    than: 'var n = 13, ok = {}; for (var i = 0; i < n; i++) { ok[i + "," + ((i + 1) % n)] = 1; var j = R(n); if (j !== i) ok[i + "," + j] = 1; } var ch = []; for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) if (!ok[a + "," + b] && !ok[b + "," + a]) ch.push([a, b]); return [ch.length, seatings(n, ch)];',
  }],
  saiMau: [
    { ten: ['All n! orderings, check at the end', 'Sinh đủ n! thứ tự, kiểm ở cuối'], chiHieuNang: true, ma: 'function seatings(n, chatty) {\n  var bad = new Set(chatty.map(function (p) { return p[0] + "," + p[1]; }).concat(chatty.map(function (p) { return p[1] + "," + p[0]; })));\n  var used = new Array(n).fill(false), row = [], count = 0;\n  function go() {\n    if (row.length === n) { for (var i = 1; i < n; i++) if (bad.has(row[i - 1] + "," + row[i])) return; count++; return; }\n    for (var x = 0; x < n; x++) { if (used[x]) continue; used[x] = true; row.push(x); go(); row.pop(); used[x] = false; }\n  }\n  go();\n  return count;\n}\n' },
    { ten: ['Pairs stored one way only', 'Chỉ lưu cặp một chiều'], ma: 'function seatings(n, chatty) {\n  var bad = new Set(chatty.map(function (p) { return p[0] + "," + p[1]; }));\n  var used = new Array(n).fill(false), count = 0;\n  function go(placed, last) {\n    if (placed === n) { count++; return; }\n    for (var x = 0; x < n; x++) { if (used[x] || (last >= 0 && bad.has(last + "," + x))) continue; used[x] = true; go(placed + 1, x); used[x] = false; }\n  }\n  go(0, -1);\n  return count;\n}\n' },
  ],
});

/* ── 2. N-Queens có ô cấm — ba mảng đánh dấu cột / chéo / chéo ngược ── */
function proctorPlacements(n, blocked) {
  var isBlocked = new Uint8Array(n * n);
  for (var i = 0; i < blocked.length; i++) isBlocked[blocked[i][0] * n + blocked[i][1]] = 1;
  var col = new Uint8Array(n), diag = new Uint8Array(2 * n), anti = new Uint8Array(2 * n), count = 0;
  function go(r) {
    if (r === n) { count++; return; }
    for (var c = 0; c < n; c++) {
      // diag index r - c + n (constant along "\"), anti index r + c (constant along "/")
      if (isBlocked[r * n + c] || col[c] || diag[r - c + n] || anti[r + c]) continue; // O(1) clash test
      col[c] = diag[r - c + n] = anti[r + c] = 1;
      go(r + 1);
      col[c] = diag[r - c + n] = anti[r + c] = 0;
    }
  }
  go(0);
  return count;
}
const N2 = bai({
  ten: 'Exam hall proctors: count placements that watch every line', kho: 'MEDIUM', phut: 25, ham: 'proctorPlacements',
  kieu: { args: ['int', 'int[][]'], ra: 'int' },
  en: `<p>A square exam hall has an <code>n × n</code> grid of standing spots. The faculty places exactly <code>n</code> proctors so that no two of them watch the same line: no two in the same row, the same column, or the same diagonal (either direction). Some spots in <code>blocked</code> (<code>[row, col]</code>) hold a pillar or a projector and cannot be used.</p>
<p>Write <code>proctorPlacements(n, blocked)</code> returning the number of valid placements. <code>n = 0</code> gives 1.</p>
<p>Equivalent LeetCode pattern: <i>N-Queens II</i> with forbidden cells. The large check is n = 11 (2 680 placements): checking the board only when all 11 proctors are placed means 11¹¹ ≈ 2.9·10¹¹ boards.</p>`,
  vi: `<p>Một phòng thi vuông có lưới <code>n × n</code> chỗ đứng. Khoa đặt đúng <code>n</code> giám thị sao cho không hai người nào canh cùng một đường: không cùng hàng, không cùng cột, không cùng đường chéo (cả hai hướng). Một số chỗ trong <code>blocked</code> (<code>[hàng, cột]</code>) có cột nhà hoặc máy chiếu nên không dùng được.</p>
<p>Viết <code>proctorPlacements(n, blocked)</code> trả về số cách đặt hợp lệ. <code>n = 0</code> cho 1.</p>
<p>Tương đương dạng LeetCode: <i>N-Queens II</i> có ô cấm. Kiểm lớn là n = 11 (2 680 cách): chỉ kiểm bàn khi đã đặt đủ 11 người nghĩa là 11¹¹ ≈ 2,9·10¹¹ bàn.</p>`,
  dauVao: ['n — grid size; blocked — array of [row, col] (0-based, distinct).', 'n — cỡ lưới; blocked — mảng [hàng, cột] (từ 0, không trùng).'],
  dauRa: ['number — count of placements.', 'number — số cách đặt.'],
  rangBuoc: [['0 ≤ n ≤ 11; 0 ≤ blocked.length ≤ n².', '0 ≤ n ≤ 11; 0 ≤ blocked.length ≤ n².']],
  goiY: [
    ['Exactly one proctor per row, so decide row by row: for row r try every column c.', 'Mỗi hàng đúng một giám thị, nên quyết định theo từng hàng: với hàng r thử mọi cột c.'],
    ['A diagonal "\\" has constant <code>r − c</code>, an anti-diagonal "/" has constant <code>r + c</code>. Keep three boolean arrays (columns, <code>r − c + n</code>, <code>r + c</code>) so a clash test is O(1).', 'Đường chéo "\\" có <code>r − c</code> không đổi, chéo ngược "/" có <code>r + c</code> không đổi. Giữ ba mảng đúng/sai (cột, <code>r − c + n</code>, <code>r + c</code>) để kiểm xung đột là O(1).'],
    ['Skip blocked cells exactly like an attacked cell, and clear all three marks when you back out.', 'Bỏ qua ô cấm y như ô bị canh, và xoá cả ba dấu khi lùi ra.'],
  ],
  loi: [
    ['Placing all n and validating the full board: correct for n ≤ 7, then n^n blows up.', 'Đặt đủ n rồi mới soát cả bàn: đúng tới n ≤ 7, sau đó n^n bùng nổ.'],
    ['Tracking only one diagonal direction: placements with two proctors on the same "/" line are counted.', 'Chỉ theo dõi một hướng chéo: cách đặt có hai giám thị cùng đường "/" vẫn bị đếm.'],
    ['Using <code>r − c</code> as an array index without the <code>+ n</code> offset: negative indices on a typed array are silently ignored.', 'Dùng <code>r − c</code> làm chỉ số mảng mà không cộng <code>+ n</code>: chỉ số âm trên typed array bị bỏ qua câm lặng.'],
  ],
  gt: ['Choosing one column per row removes the row constraint by construction. The three marker arrays describe exactly which columns and diagonals are already watched, so a cell is rejected at choice time iff placing there would clash (or it is blocked) — the subtree below a clash contains no valid board, so pruning loses nothing. For n = 11 the pruned tree has about 1.7·10⁵ nodes instead of 2.9·10¹¹ leaves. Time is proportional to the number of consistent partial boards × n; memory O(n).', 'Chọn một cột cho mỗi hàng loại bỏ ràng buộc hàng ngay từ cách dựng. Ba mảng đánh dấu mô tả đúng những cột và đường chéo đã bị canh, nên một ô bị loại lúc chọn khi và chỉ khi đặt ở đó gây xung đột (hoặc ô bị cấm) — cây con dưới một xung đột không chứa bàn hợp lệ nào, nên cắt nhánh không mất gì. Với n = 11 cây sau khi cắt có khoảng 1,7·10⁵ nút thay vì 2,9·10¹¹ lá. Thời gian tỉ lệ với số bàn dở dang còn nhất quán × n; bộ nhớ O(n).'],
  kn: ['backtracking', 'N-Queens', 'constraint marking'],
  tns: [tn('diagonal', 'đường chéo'), tn('anti-diagonal', 'đường chéo ngược'), tn('marker array', 'mảng đánh dấu'), tn('pruning', 'cắt nhánh')],
  dau: `/**
 * n: grid size, blocked: [row, col][] unusable spots
 * returns the number of ways to place n proctors with no shared row, column or diagonal
 */
function proctorPlacements(n, blocked) {
  // Write your solution here
  return 0;
}
`,
  giai: '// Reference solution — row by row, O(1) clash test with column / diagonal / anti-diagonal markers.\n' + nguon(proctorPlacements),
  cases: [
    { args: [4, []], moTa: ['Classic 4 × 4 ⇒ 2', '4 × 4 cổ điển ⇒ 2'] },
    { args: [4, [[0, 1]]], moTa: ['A pillar kills one of the two ⇒ 1', 'Một cột nhà loại một trong hai ⇒ 1'] },
    { args: [3, []], moTa: ['3 × 3 is impossible ⇒ 0', '3 × 3 không thể ⇒ 0'] },
    { args: [0, []], an: true, moTa: ['n = 0 ⇒ 1', 'n = 0 ⇒ 1'] },
    { args: [1, [[0, 0]]], an: true, moTa: ['The only spot is blocked ⇒ 0', 'Chỗ duy nhất bị cấm ⇒ 0'] },
    { args: [5, []], an: true },
    { args: [6, [[0, 0], [5, 5]]], an: true },
    { args: [7, []], an: true },
    { args: [7, [[3, 3], [0, 4], [6, 2], [2, 0]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: n = 11 empty hall + n = 10 with pillars (validating complete boards ⇒ 11¹¹ boards, times out)', 'Hiệu năng: n = 11 phòng trống + n = 10 có cột nhà (soát bàn đầy đủ ⇒ 11¹¹ bàn, hết giờ)'],
    than: 'var b = []; for (var i = 0; i < 8; i++) b.push([R(10), R(10)]); var seen = {}; b = b.filter(function (p) { var k = p.join(); if (seen[k]) return false; seen[k] = 1; return true; }); return [proctorPlacements(11, []), proctorPlacements(10, b)];',
  }],
  saiMau: [
    { ten: ['Place all, validate the full board at the end', 'Đặt đủ rồi mới soát cả bàn'], chiHieuNang: true, ma: 'function proctorPlacements(n, blocked) {\n  var blk = new Set(blocked.map(function (p) { return p[0] * 100 + p[1]; })), pos = [], count = 0;\n  function valid() { for (var a = 0; a < n; a++) { if (blk.has(a * 100 + pos[a])) return false; for (var b = a + 1; b < n; b++) if (pos[a] === pos[b] || Math.abs(pos[a] - pos[b]) === b - a) return false; } return true; }\n  function go(r) { if (r === n) { if (valid()) count++; return; } for (var c = 0; c < n; c++) { pos[r] = c; go(r + 1); } }\n  go(0);\n  return count;\n}\n' },
    { ten: ['Only one diagonal direction tracked', 'Chỉ theo dõi một hướng chéo'], ma: 'function proctorPlacements(n, blocked) {\n  var blk = new Set(blocked.map(function (p) { return p[0] * 100 + p[1]; })), col = {}, d = {}, count = 0;\n  function go(r) { if (r === n) { count++; return; } for (var c = 0; c < n; c++) { if (blk.has(r * 100 + c) || col[c] || d[r - c]) continue; col[c] = d[r - c] = true; go(r + 1); col[c] = d[r - c] = false; } }\n  go(0);\n  return count;\n}\n' },
  ],
});

/* ── 3. Word Search — đếm chữ trước, đánh dấu tại chỗ và GỠ dấu ── */
function wordOnBoard(board, word) {
  var R = board.length, C = R ? board[0].length : 0;
  if (word.length > R * C) return false;
  // Count-prune: if the board does not have enough of some letter, no search can succeed.
  var need = {}, have = {};
  for (var i = 0; i < word.length; i++) need[word[i]] = (need[word[i]] || 0) + 1;
  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) have[board[r][c]] = (have[board[r][c]] || 0) + 1;
  for (var ch in need) if ((have[ch] || 0) < need[ch]) return false;
  var seen = new Uint8Array(R * C);
  function dfs(r, c, k) {
    if (r < 0 || c < 0 || r >= R || c >= C || seen[r * C + c] || board[r][c] !== word[k]) return false;
    if (k === word.length - 1) return true;
    seen[r * C + c] = 1; // mark "in the current path"
    var found = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);
    seen[r * C + c] = 0; // UNMARK — another path may pass through this cell
    return found;
  }
  if (word.length === 0) return true;
  for (var r2 = 0; r2 < R; r2++) for (var c2 = 0; c2 < C; c2++) if (dfs(r2, c2, 0)) return true;
  return false;
}
const N3 = bai({
  ten: 'English club crossword: is the word hidden on the board?', kho: 'MEDIUM', phut: 25, ham: 'wordOnBoard',
  kieu: { args: ['string[]', 'string'], ra: 'bool' },
  en: `<p>The English club prints a letter grid <code>board</code> (an array of equal-length strings) and asks whether a <code>word</code> can be traced on it: start on any cell, move up/down/left/right to a neighbouring cell for each next letter, and never use the same cell twice within one word.</p>
<p>Write <code>wordOnBoard(board, word)</code> returning <code>true</code> or <code>false</code>. The empty word is always found.</p>
<p>Equivalent LeetCode pattern: <i>Word Search</i>. The large checks use a 7 × 7 board full of <code>a</code> and words such as <code>aaa…ab</code> (20 a's then b): without first comparing letter counts, the search tries hundreds of millions of paths before giving up.</p>`,
  vi: `<p>CLB tiếng Anh in một lưới chữ <code>board</code> (mảng các chuỗi cùng độ dài) và hỏi một <code>word</code> có vẽ được trên đó không: bắt đầu ở ô bất kỳ, mỗi chữ tiếp theo đi lên/xuống/trái/phải sang ô kề, và trong một từ không dùng một ô hai lần.</p>
<p>Viết <code>wordOnBoard(board, word)</code> trả về <code>true</code> hoặc <code>false</code>. Từ rỗng luôn tìm thấy.</p>
<p>Tương đương dạng LeetCode: <i>Word Search</i>. Các kiểm lớn dùng bàn 7 × 7 toàn chữ <code>a</code> và các từ như <code>aaa…ab</code> (20 chữ a rồi b): không so số lượng chữ trước thì lời tìm thử hàng trăm triệu đường rồi mới bỏ cuộc.</p>`,
  dauVao: ['board — array of R strings, each of length C; word — a string.', 'board — mảng R chuỗi, mỗi chuỗi dài C; word — một chuỗi.'],
  dauRa: ['boolean.', 'boolean.'],
  rangBuoc: [['0 ≤ R, C ≤ 8; 0 ≤ word.length ≤ 70; letters a–z / A–Z.', '0 ≤ R, C ≤ 8; 0 ≤ word.length ≤ 70; chữ a–z / A–Z.']],
  goiY: [
    ['DFS from every cell: <code>dfs(r, c, k)</code> = can <code>word[k…]</code> be traced starting at (r, c)? Fail fast on out-of-board, already-used or wrong letter.', 'DFS từ mọi ô: <code>dfs(r, c, k)</code> = có vẽ được <code>word[k…]</code> bắt đầu từ (r, c) không? Thất bại ngay khi ra ngoài bàn, ô đã dùng hoặc sai chữ.'],
    ['Mark the cell before recursing and UNMARK it after — the mark means "on the current path", not "visited forever".', 'Đánh dấu ô trước khi đệ quy và GỠ dấu sau đó — dấu nghĩa là "đang nằm trên đường hiện tại", không phải "đã thăm vĩnh viễn".'],
    ['Before any search, count letters: if the board has fewer copies of some letter than the word needs, answer false immediately.', 'Trước khi tìm, đếm chữ: nếu bàn có ít bản của một chữ hơn số từ cần, trả false ngay.'],
  ],
  loi: [
    ['Never unmarking cells: a failed path poisons cells that a later, correct path needs.', 'Không gỡ dấu: một đường thất bại "đầu độc" những ô mà đường đúng về sau cần dùng.'],
    ['Allowing a cell to be reused (no mark at all): <code>"aba"</code> is found on a board that has only one <code>a</code>.', 'Cho dùng lại ô (không đánh dấu): tìm thấy <code>"aba"</code> trên bàn chỉ có một chữ <code>a</code>.'],
    ['No letter-count check: right answers, but on a board full of one letter the search is exponential and the large check times out.', 'Không đếm chữ trước: đáp án đúng, nhưng trên bàn toàn một chữ lời tìm là hàm mũ và kiểm lớn hết giờ.'],
  ],
  gt: ['The DFS explores exactly the simple paths whose letters match a prefix of the word, so it answers correctly; un-marking on return restores the board for sibling branches. The worst case is still about R·C·3^(L−1) paths, which is why the letter-count test matters: a word that needs more copies of a letter than the board has can never be traced, and that is detected in O(R·C + L). (Another common trick: if the last letter is rarer than the first, search the reversed word.) Memory: O(R·C) for marks plus O(L) recursion.', 'DFS đi đúng các đường đơn có chữ khớp một tiền tố của từ, nên trả lời đúng; gỡ dấu khi quay về khôi phục bàn cho các nhánh anh em. Trường hợp xấu vẫn khoảng R·C·3^(L−1) đường, nên phép đếm chữ mới quan trọng: từ cần nhiều bản của một chữ hơn bàn có thì không bao giờ vẽ được, và điều đó phát hiện trong O(R·C + L). (Một mẹo hay gặp khác: nếu chữ cuối hiếm hơn chữ đầu, tìm từ đảo ngược.) Bộ nhớ: O(R·C) cho dấu cộng O(L) đệ quy.'],
  kn: ['backtracking', 'grid DFS', 'pruning'],
  tns: [tn('grid', 'lưới'), tn('visited mark', 'dấu đã thăm'), tn('letter count', 'đếm chữ'), tn('simple path', 'đường đi đơn')],
  dau: `/**
 * board: string[] (letter grid), word: string
 * returns true if word can be traced with up/down/left/right moves, each cell at most once
 */
function wordOnBoard(board, word) {
  // Write your solution here
  return false;
}
`,
  giai: '// Reference solution — letter-count prune, then DFS that marks a cell on the way in and unmarks it on the way out.\n' + nguon(wordOnBoard),
  cases: [
    { args: [['CAT', 'ODE', 'GXS'], 'CODE'], moTa: ['C-O down, then D-E right', 'C-O xuống, rồi D-E sang phải'] },
    { args: [['CAT', 'ODE', 'GXS'], 'CATS'], moTa: ['S is not next to T ⇒ false', 'S không kề T ⇒ false'] },
    { args: [['AB', 'CD'], 'ABA'], moTa: ['Cannot reuse the A ⇒ false', 'Không dùng lại chữ A ⇒ false'] },
    { args: [['ABCE', 'SFES', 'ADEE'], 'ESEE'], an: true, moTa: ['Needs a cell that a failed path touched first', 'Cần ô mà một đường thất bại đã đi qua trước'] },
    { args: [['aa', 'bx'], 'aab'], an: true, moTa: ['The first try from the top-left marks the cell the real path needs', 'Lần thử đầu từ góc trái trên đánh dấu đúng ô mà đường đúng cần'] },
    { args: [['A'], 'A'], an: true },
    { args: [['A'], ''], an: true, moTa: ['Empty word ⇒ true', 'Từ rỗng ⇒ true'] },
    { args: [[], 'A'], an: true, moTa: ['Empty board ⇒ false', 'Bàn rỗng ⇒ false'] },
    { args: [['aaa', 'aaa'], 'aaaaaaa'], an: true, moTa: ['Word longer than the board ⇒ false', 'Từ dài hơn bàn ⇒ false'] },
    { args: [['abc', 'fed', 'ghi'], 'abcdefghi'], an: true, moTa: ['Snake through every cell', 'Đi rắn qua mọi ô'] },
  ],
  perf: [{
    moTa: ['Performance: 7 × 7 board of "a" — 20 a\'s + "b", and 30 a\'s + "c" (no count check ⇒ exponential, times out)', 'Hiệu năng: bàn 7 × 7 toàn "a" — 20 chữ a + "b", và 30 chữ a + "c" (không đếm chữ ⇒ hàm mũ, hết giờ)'],
    than: 'var b = []; for (var i = 0; i < 7; i++) b.push("aaaaaaa"); var w1 = "", w2 = ""; for (var j = 0; j < 20; j++) w1 += "a"; for (var k = 0; k < 30; k++) w2 += "a"; return [wordOnBoard(b, w1 + "b"), wordOnBoard(b, w2 + "c"), wordOnBoard(b, w1)];',
  }],
  saiMau: [
    { ten: ['No letter-count prune', 'Không cắt nhánh đếm chữ'], chiHieuNang: true, ma: 'function wordOnBoard(board, word) {\n  var R = board.length, C = R ? board[0].length : 0;\n  if (!word.length) return true;\n  var seen = {};\n  function dfs(r, c, k) {\n    if (r < 0 || c < 0 || r >= R || c >= C || seen[r + "," + c] || board[r][c] !== word[k]) return false;\n    if (k === word.length - 1) return true;\n    seen[r + "," + c] = true;\n    var f = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);\n    seen[r + "," + c] = false;\n    return f;\n  }\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (dfs(r, c, 0)) return true;\n  return false;\n}\n' },
    { ten: ['Cells never unmarked', 'Không gỡ dấu ô'], ma: 'function wordOnBoard(board, word) {\n  var R = board.length, C = R ? board[0].length : 0;\n  if (!word.length) return true;\n  var seen = {};\n  function dfs(r, c, k) {\n    if (r < 0 || c < 0 || r >= R || c >= C || seen[r + "," + c] || board[r][c] !== word[k]) return false;\n    if (k === word.length - 1) return true;\n    seen[r + "," + c] = true;\n    return dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);\n  }\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (dfs(r, c, 0)) return true;\n  return false;\n}\n' },
    { ten: ['No visited mark (cells reused)', 'Không đánh dấu (dùng lại ô)'], ma: 'function wordOnBoard(board, word) {\n  var R = board.length, C = R ? board[0].length : 0;\n  if (!word.length) return true;\n  if (word.length > R * C) return false;\n  function dfs(r, c, k) {\n    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== word[k]) return false;\n    if (k === word.length - 1) return true;\n    return dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);\n  }\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (dfs(r, c, 0)) return true;\n  return false;\n}\n' },
  ],
});

/* ── 4. Nhánh và cận: chia việc cho k máy, tối thiểu hoá máy bận nhất ── */
function minMakespan(jobs, k) {
  var a = jobs.slice().sort(function (x, y) { return y - x; }); // biggest jobs first ⇒ bad branches overflow early
  var load = new Array(k).fill(0), best = 0;
  for (var i = 0; i < a.length; i++) best += a[i]; // trivial upper bound: one machine does everything
  var total = best, lower = Math.max(a.length ? a[0] : 0, Math.ceil(total / k)); // no schedule can beat this
  function go(i, curMax) {
    if (best === lower) return; // already optimal — stop the whole search
    if (i === a.length) { best = curMax; return; } // reached only when curMax < best (see the bound below)
    var tried = new Set();
    for (var w = 0; w < k; w++) {
      if (tried.has(load[w])) continue; // SYMMETRY: two machines with equal load give identical subtrees
      tried.add(load[w]);
      var nl = load[w] + a[i];
      if (nl >= best) continue;          // BOUND: this branch cannot beat the best schedule found so far
      load[w] = nl;
      go(i + 1, Math.max(curMax, nl));
      load[w] -= a[i];
    }
  }
  if (a.length) go(0, 0);
  return a.length ? best : 0;
}
const N4 = bai({
  ten: 'Render farm: split the jobs so the busiest machine finishes earliest', kho: 'HARD', phut: 40, ham: 'minMakespan',
  kieu: { args: ['int[]', 'int'], ra: 'long' },
  en: `<p>The multimedia lab must render <code>jobs</code> (each a number of seconds) on <code>k</code> identical machines. Every job runs entirely on one machine; a machine runs its jobs one after another. The lab is done when the <b>busiest</b> machine is done.</p>
<p>Write <code>minMakespan(jobs, k)</code> returning the smallest possible finishing time (the minimum over all assignments of the largest machine total). No jobs ⇒ 0.</p>
<p>Equivalent LeetCode pattern: <i>Find Minimum Time to Finish All Jobs</i>. The large checks have 12 jobs on 4–6 machines: 6¹² ≈ 2·10⁹ assignments. You need branch and bound — abandon a branch whose machine already reaches the best answer known — plus "machines with equal load are interchangeable".</p>`,
  vi: `<p>Phòng lab đa phương tiện phải render các việc <code>jobs</code> (mỗi việc tính bằng giây) trên <code>k</code> máy giống nhau. Mỗi việc chạy trọn trên một máy; một máy chạy các việc của nó lần lượt. Lab xong khi máy <b>bận nhất</b> xong.</p>
<p>Viết <code>minMakespan(jobs, k)</code> trả về thời điểm xong nhỏ nhất có thể (giá trị nhỏ nhất, trên mọi cách chia, của tổng lớn nhất một máy). Không có việc ⇒ 0.</p>
<p>Tương đương dạng LeetCode: <i>Find Minimum Time to Finish All Jobs</i>. Các kiểm lớn có 12 việc trên 4–6 máy: 6¹² ≈ 2·10⁹ cách chia. Bạn cần nhánh và cận — bỏ nhánh có máy đã chạm đáp án tốt nhất đang biết — cộng với "các máy có tải bằng nhau là hoán đổi được".</p>`,
  dauVao: ['jobs — positive integers; k — number of machines (≥ 1).', 'jobs — số nguyên dương; k — số máy (≥ 1).'],
  dauRa: ['number — the minimum possible makespan.', 'number — thời điểm xong nhỏ nhất có thể.'],
  rangBuoc: [['0 ≤ jobs.length ≤ 12; 1 ≤ k ≤ 12; 1 ≤ jobs[i] ≤ 10⁷.', '0 ≤ jobs.length ≤ 12; 1 ≤ k ≤ 12; 1 ≤ jobs[i] ≤ 10⁷.'], ['A greedy rule ("give each job to the least-loaded machine") is not always optimal.', 'Luật tham lam ("đưa mỗi việc cho máy rảnh nhất") không phải lúc nào cũng tối ưu.']],
  goiY: [
    ['Backtrack over jobs: job i goes to machine 0, 1, …, k−1. Keep the best complete answer found so far in a variable.', 'Quay lui theo việc: việc i đi vào máy 0, 1, …, k−1. Giữ đáp án đầy đủ tốt nhất đã tìm được trong một biến.'],
    ['Bound: if putting job i on machine w makes its load ≥ best, that branch cannot improve — skip it. Sort jobs in decreasing order so the bound bites early.', 'Cận: nếu đặt việc i lên máy w làm tải ≥ best thì nhánh đó không thể cải thiện — bỏ. Sắp việc giảm dần để cận phát huy sớm.'],
    ['Symmetry: if two machines currently have the same load, trying the job on both builds identical subtrees — try only the first (in particular, only one empty machine).', 'Đối xứng: nếu hai máy đang có cùng tải, thử việc trên cả hai sẽ dựng hai cây con giống hệt — chỉ thử máy đầu tiên (đặc biệt, chỉ một máy trống).'],
  ],
  loi: [
    ['Greedy "least loaded machine" (even with jobs sorted descending): e.g. [3, 3, 2, 2, 2] on 2 machines gives 7, the optimum is 6.', 'Tham lam "máy rảnh nhất" (kể cả khi đã sắp việc giảm dần): ví dụ [3, 3, 2, 2, 2] trên 2 máy cho 7, tối ưu là 6.'],
    ['Plain backtracking over all kⁿ assignments: correct, but 2·10⁹ leaves for the large check.', 'Quay lui trần qua mọi kⁿ cách chia: đúng, nhưng 2·10⁹ lá ở kiểm lớn.'],
    ['Pruning with <code>&gt;</code> instead of <code>≥</code> is fine for correctness but much weaker; pruning with the CURRENT branch\'s value instead of the global best is wrong.', 'Cắt bằng <code>&gt;</code> thay vì <code>≥</code> vẫn đúng nhưng yếu hơn nhiều; cắt bằng giá trị của nhánh HIỆN TẠI thay vì best toàn cục là sai.'],
    ['Forgetting the empty input: <code>Math.max()</code> of nothing is <code>-Infinity</code>.', 'Quên đầu vào rỗng: <code>Math.max()</code> của rỗng là <code>-Infinity</code>.'],
  ],
  gt: ['Branch and bound keeps the search exact: a branch is discarded only if every completion of it has makespan ≥ best, which cannot improve the answer. The symmetry rule is also exact — machines are identical, so swapping two machines with equal loads maps one subtree onto the other. Sorting jobs decreasingly makes loads large early, so the bound cuts high in the tree; the lower bound max(biggest job, ⌈total / k⌉) lets the search stop as soon as it is met. The worst case remains exponential (the problem is NP-hard), but on 12 jobs the pruned tree is a few thousand nodes instead of kⁿ. Memory: O(n + k).', 'Nhánh và cận giữ lời tìm chính xác: một nhánh chỉ bị bỏ khi mọi cách hoàn thành nó đều có thời điểm xong ≥ best, không thể cải thiện đáp án. Luật đối xứng cũng chính xác — các máy giống nhau, nên đổi chỗ hai máy cùng tải biến cây con này thành cây con kia. Sắp việc giảm dần làm tải lớn lên sớm, nên cận cắt ở tầng cao; cận dưới max(việc lớn nhất, ⌈tổng / k⌉) cho phép dừng ngay khi chạm tới. Trường hợp xấu vẫn hàm mũ (bài toán NP-khó), nhưng với 12 việc cây sau khi cắt chỉ vài nghìn nút thay vì kⁿ. Bộ nhớ: O(n + k).'],
  kn: ['branch and bound', 'symmetry breaking', 'scheduling'],
  tns: [tn('branch and bound', 'nhánh và cận', 'bỏ nhánh khi biết chắc nó không tốt hơn đáp án đang có.'), tn('makespan', 'thời điểm xong (của máy bận nhất)'), tn('upper bound', 'cận trên'), tn('lower bound', 'cận dưới')],
  dau: `/**
 * jobs: number[] (seconds), k: number of identical machines
 * returns the minimum possible time at which the busiest machine finishes
 */
function minMakespan(jobs, k) {
  // Write your solution here
  return Math.max(0, ...jobs);
}
`,
  giai: '// Reference solution — backtracking with a global best (bound), equal-load symmetry skip, jobs sorted descending.\n' + nguon(minMakespan),
  cases: [
    { args: [[3, 3, 2, 2, 2], 2], moTa: ['3+3 | 2+2+2 ⇒ 6 (greedy gives 7)', '3+3 | 2+2+2 ⇒ 6 (tham lam ra 7)'] },
    { args: [[5, 1, 4, 2], 2], moTa: ['5+1 | 4+2 ⇒ 6', '5+1 | 4+2 ⇒ 6'] },
    { args: [[7, 2, 2], 3], moTa: ['One job per machine ⇒ the biggest job, 7', 'Mỗi máy một việc ⇒ việc lớn nhất, 7'] },
    { args: [[], 3], an: true, moTa: ['No jobs ⇒ 0', 'Không việc ⇒ 0'] },
    { args: [[10], 1], an: true },
    { args: [[4, 4, 4], 1], an: true, moTa: ['One machine ⇒ the total', 'Một máy ⇒ tổng'] },
    { args: [[1, 2, 4, 7, 8], 2], an: true },
    { args: [[6, 5, 4, 3, 3, 2, 1], 3], an: true },
    { args: [[9, 8, 7, 3, 3, 3, 3], 3], an: true },
    { args: [[2, 2, 2, 2, 2, 2, 2, 2], 3], an: true, moTa: ['All equal: symmetry matters', 'Toàn bằng nhau: đối xứng quan trọng'] },
  ],
  perf: [{
    moTa: ['Performance: 12 random jobs on 4, 5 and 6 machines (plain kⁿ backtracking ⇒ up to 2·10⁹ leaves, times out)', 'Hiệu năng: 12 việc ngẫu nhiên trên 4, 5 và 6 máy (quay lui kⁿ trần ⇒ tới 2·10⁹ lá, hết giờ)'],
    than: 'var out = []; for (var k = 4; k <= 6; k++) { var j = []; for (var i = 0; i < 12; i++) j.push(1000 + R(9000000)); out.push(minMakespan(j, k)); } return out;',
  }],
  saiMau: [
    { ten: ['Try every assignment, no bound', 'Thử mọi cách chia, không cận'], chiHieuNang: true, ma: 'function minMakespan(jobs, k) {\n  var load = new Array(k).fill(0), best = Infinity;\n  if (!jobs.length) return 0;\n  function go(i) {\n    if (i === jobs.length) { best = Math.min(best, Math.max.apply(null, load)); return; }\n    for (var w = 0; w < k; w++) { load[w] += jobs[i]; go(i + 1); load[w] -= jobs[i]; }\n  }\n  go(0);\n  return best;\n}\n' },
    { ten: ['Greedy: biggest job to the least-loaded machine', 'Tham lam: việc lớn nhất cho máy rảnh nhất'], ma: 'function minMakespan(jobs, k) {\n  var a = jobs.slice().sort(function (x, y) { return y - x; }), load = new Array(k).fill(0);\n  for (var i = 0; i < a.length; i++) { var w = load.indexOf(Math.min.apply(null, load)); load[w] += a[i]; }\n  return a.length ? Math.max.apply(null, load) : 0;\n}\n' },
  ],
});

/* ── 5. Sudoku: bitmask + chọn ô ít lựa chọn nhất (MRV) ── */
function solveSudoku(rows) {
  var g = [], rowM = new Array(9).fill(0), colM = new Array(9).fill(0), boxM = new Array(9).fill(0), empty = [];
  for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) {
    var ch = rows[r][c], b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
    if (ch === '.') { g.push(0); empty.push(r * 9 + c); continue; }
    var d = ch.charCodeAt(0) - 48, bit = 1 << d;
    if ((rowM[r] | colM[c] | boxM[b]) & bit) return []; // the givens already clash
    rowM[r] |= bit; colM[c] |= bit; boxM[b] |= bit; g.push(d);
  }
  function go(left) {
    if (left === 0) return true;
    // MRV: pick the empty cell with the FEWEST legal digits — a 0 means this branch is dead, a 1 is forced
    var best = -1, bestFree = 0, bestCount = 10;
    for (var i = 0; i < empty.length; i++) {
      var p = empty[i]; if (g[p]) continue;
      var pr = (p / 9) | 0, pc = p % 9, pb = ((pr / 3) | 0) * 3 + ((pc / 3) | 0);
      var free = ~(rowM[pr] | colM[pc] | boxM[pb]) & 0x3fe, cnt = 0; // bits 1..9 still allowed
      for (var x = free; x; x &= x - 1) cnt++;
      if (cnt < bestCount) { bestCount = cnt; best = p; bestFree = free; if (cnt <= 1) break; }
    }
    if (bestCount === 0) return false;
    var r2 = (best / 9) | 0, c2 = best % 9, b2 = ((r2 / 3) | 0) * 3 + ((c2 / 3) | 0);
    for (var dd = 1; dd <= 9; dd++) {
      var bit2 = 1 << dd; if (!(bestFree & bit2)) continue;
      g[best] = dd; rowM[r2] |= bit2; colM[c2] |= bit2; boxM[b2] |= bit2;       // choose
      if (go(left - 1)) return true;                                           // explore
      g[best] = 0; rowM[r2] &= ~bit2; colM[c2] &= ~bit2; boxM[b2] &= ~bit2;   // un-choose
    }
    return false;
  }
  if (!go(empty.length)) return [];
  var out = [];
  for (var rr = 0; rr < 9; rr++) out.push(g.slice(rr * 9, rr * 9 + 9).join(''));
  return out;
}
const HARD_PUZ = ['.........', '.....3.85', '..1.2....', '...5.7...', '..4...1..', '.9.......', '5......73', '..2.1....', '....4...9'];
const N5 = bai({
  ten: 'Student newspaper Sudoku: fill the puzzle, fast', kho: 'HARD', phut: 45, ham: 'solveSudoku',
  kieu: { args: ['string[]'], ra: 'string[]' },
  en: `<p>The student newspaper prints a Sudoku every week and wants a solver to check the puzzles before printing. <code>rows</code> is 9 strings of 9 characters: a digit <code>1</code>–<code>9</code> or <code>.</code> for an empty cell. Fill the grid so every row, every column and every 3 × 3 box contains each digit exactly once.</p>
<p>Write <code>solveSudoku(rows)</code> returning the filled grid as 9 strings, or <code>[]</code> if the puzzle has no solution (including when the given digits already clash). All test puzzles with a solution have exactly one.</p>
<p>Equivalent LeetCode pattern: <i>Sudoku Solver</i>. The large check contains puzzles built to defeat "fill cells top-left to bottom-right": that order needs over 10⁸ steps on them. Always fill the empty cell with the <b>fewest</b> legal digits next (MRV), and keep row/column/box digits in bitmasks.</p>`,
  vi: `<p>Báo sinh viên in Sudoku mỗi tuần và muốn có bộ giải để soát đề trước khi in. <code>rows</code> là 9 chuỗi 9 ký tự: chữ số <code>1</code>–<code>9</code> hoặc <code>.</code> cho ô trống. Điền lưới sao cho mỗi hàng, mỗi cột và mỗi khối 3 × 3 chứa mỗi chữ số đúng một lần.</p>
<p>Viết <code>solveSudoku(rows)</code> trả về lưới đã điền dạng 9 chuỗi, hoặc <code>[]</code> nếu đề vô nghiệm (kể cả khi các số cho sẵn đã mâu thuẫn). Mọi đề có nghiệm trong bộ kiểm đều có đúng một nghiệm.</p>
<p>Tương đương dạng LeetCode: <i>Sudoku Solver</i>. Kiểm lớn chứa các đề dựng để đánh bại "điền ô từ trái trên xuống phải dưới": thứ tự đó cần hơn 10⁸ bước. Luôn điền tiếp ô trống có <b>ít</b> chữ số hợp lệ nhất (MRV), và giữ chữ số của hàng/cột/khối trong bitmask.</p>`,
  dauVao: ['rows — 9 strings of length 9 over "1"–"9" and ".".', 'rows — 9 chuỗi dài 9 gồm "1"–"9" và ".".'],
  dauRa: ['string[] — the solved grid (9 strings), or [].', 'string[] — lưới đã giải (9 chuỗi), hoặc [].'],
  rangBuoc: [['Do not modify <code>rows</code>.', 'Không sửa <code>rows</code>.'], ['Solvable test puzzles have a unique solution.', 'Các đề có nghiệm trong bộ kiểm có nghiệm duy nhất.']],
  goiY: [
    ['Keep three arrays of 9 bitmasks: bit d of <code>rowM[r]</code> is set if digit d is already in row r (same for columns and boxes, box = ⌊r/3⌋·3 + ⌊c/3⌋). Legal digits of a cell = <code>~(rowM | colM | boxM)</code>.', 'Giữ ba mảng 9 bitmask: bit d của <code>rowM[r]</code> bật nếu chữ số d đã có trong hàng r (tương tự cho cột và khối, khối = ⌊r/3⌋·3 + ⌊c/3⌋). Chữ số hợp lệ của một ô = <code>~(rowM | colM | boxM)</code>.'],
    ['At each step scan the empty cells and pick the one with the fewest legal digits. 0 ⇒ dead end, return false at once; 1 ⇒ a forced move, no branching.', 'Ở mỗi bước quét các ô trống và chọn ô ít chữ số hợp lệ nhất. 0 ⇒ ngõ cụt, trả false ngay; 1 ⇒ nước bắt buộc, không rẽ nhánh.'],
    ['Return true up the recursion as soon as the grid is full, so the first solution stops the search; undo all three masks when backing out.', 'Trả true ngược lên đệ quy ngay khi lưới đầy, để nghiệm đầu tiên dừng lời tìm; khi lùi ra thì hoàn tác cả ba mask.'],
  ],
  loi: [
    ['Filling cells in reading order: fine for newspaper puzzles, but on the adversarial puzzles the search takes seconds to minutes.', 'Điền ô theo thứ tự đọc: ổn với đề báo, nhưng trên các đề "chống vét" lời tìm mất vài giây tới vài phút.'],
    ['Not checking the givens: a grid whose clues already clash should return [] — a solver that trusts the input may still "solve" it.', 'Không kiểm các số cho sẵn: lưới có gợi ý mâu thuẫn phải trả [] — bộ giải tin đầu vào có thể vẫn "giải" ra.'],
    ['Forgetting to undo a mask bit when backtracking: digits stay forbidden and solvable puzzles come back as [].', 'Quên hoàn tác bit của mask khi quay lui: chữ số bị cấm mãi và đề có nghiệm trả về [].'],
  ],
  gt: ['Bitmasks make "which digits are legal here?" a single OR and NOT, so each node costs O(cells) for the MRV scan. MRV is the key pruning: a cell with 0 options kills the branch immediately (instead of discovering the contradiction many levels deeper), and cells with 1 option are filled without branching, so most puzzles need almost no backtracking and even adversarial ones take only thousands of nodes. Correctness: every value placed is legal with respect to all filled cells, and the search is exhaustive over the remaining options, so it finds the solution when one exists and returns [] otherwise. Memory: O(81).', 'Bitmask biến câu "ô này được những chữ số nào?" thành một phép OR và NOT, nên mỗi nút tốn O(số ô) cho lượt quét MRV. MRV là phép cắt then chốt: ô có 0 lựa chọn giết nhánh ngay (thay vì phát hiện mâu thuẫn ở tầng sâu hơn nhiều), còn ô có 1 lựa chọn được điền không rẽ nhánh, nên đa số đề gần như không phải quay lui và cả đề "chống vét" cũng chỉ vài nghìn nút. Tính đúng: mỗi giá trị đặt vào đều hợp lệ với mọi ô đã điền, và lời tìm vét hết các lựa chọn còn lại, nên tìm ra nghiệm nếu có và trả [] nếu không. Bộ nhớ: O(81).'],
  kn: ['backtracking', 'bitmask', 'MRV heuristic'],
  tns: [tn('bitmask', 'mặt nạ bit'), tn('most constrained variable (MRV)', 'biến bị ràng buộc nhất (ô ít lựa chọn nhất)'), tn('forced move', 'nước đi bắt buộc'), tn('dead end', 'ngõ cụt')],
  dau: `/**
 * rows: string[9] of "1"-"9" and "."
 * returns the solved grid (string[9]) or [] if there is no solution
 */
function solveSudoku(rows) {
  // Write your solution here
  return rows.slice();
}
`,
  giai: '// Reference solution — row/column/box bitmasks, always branch on the empty cell with the fewest legal digits.\n' + nguon(solveSudoku),
  cases: [
    { args: [['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79']], moTa: ['A newspaper puzzle', 'Một đề trên báo'] },
    { args: [['534678912', '672195348', '198342567', '859761423', '426853791', '713924856', '961537284', '287419635', '34528617.']], moTa: ['One empty cell', 'Một ô trống'] },
    { args: [['55.......', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........']], moTa: ['Clashing givens ⇒ []', 'Gợi ý mâu thuẫn ⇒ []'] },
    { args: [['..9748...', '7........', '.2.1.9...', '..7...24.', '.64.1.59.', '.98...3..', '...8.3.2.', '........6', '...2759..']], an: true },
    { args: [['8........', '..36.....', '.7..9.2..', '.5...7...', '....457..', '...1...3.', '..1....68', '..85...1.', '.9....4..']], an: true, moTa: ['A famously hard puzzle (21 clues)', 'Một đề nổi tiếng khó (21 gợi ý)'] },
    { args: [['12345678.', '........9', '.........', '.........', '.........', '.........', '.........', '.........', '.........']], an: true, moTa: ['No digit fits the corner ⇒ []', 'Góc không chữ số nào hợp ⇒ []'] },
    { args: [['..3.2.6..', '9..3.5..1', '..18.64..', '..81.29..', '7.......8', '..67.82..', '..26.95..', '8..2.3..9', '..5.1.3..']], an: true },
    { args: [['4.....8.5', '.3.......', '...7.....', '.2.....6.', '....8.4..', '....1....', '...6.3.7.', '5..2.....', '1.4......']], an: true, moTa: ['17-clue style puzzle', 'Đề kiểu 17 gợi ý'] },
  ],
  perf: [{
    moTa: ['Performance: three puzzles built against reading-order filling (that order ⇒ ~10⁸ steps, times out; MRV ⇒ milliseconds)', 'Hiệu năng: ba đề dựng để chống điền theo thứ tự đọc (thứ tự đó ⇒ ~10⁸ bước, hết giờ; MRV ⇒ vài mili giây)'],
    than: `var P = ${JSON.stringify(HARD_PUZ)}; var V = [P, [0,1,2,5,3,4,8,6,7].map(function (i) { return P[i]; }), [0,1,2,3,4,5,7,6,8].map(function (i) { return P[i]; })]; return V.map(function (v) { var s = solveSudoku(v); return s.length ? s[0] + s[8] : "none"; });`,
  }],
  saiMau: [
    { ten: ['Reading order (bitmasks, no MRV)', 'Thứ tự đọc (có bitmask, không MRV)'], chiHieuNang: true, ma: 'function solveSudoku(rows) {\n  var g = [], R = [0,0,0,0,0,0,0,0,0], C = R.slice(), B = R.slice();\n  for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) { var ch = rows[r][c]; if (ch === ".") { g.push(0); continue; } var d = +ch, b = ((r / 3) | 0) * 3 + ((c / 3) | 0), bit = 1 << d; if ((R[r] | C[c] | B[b]) & bit) return []; R[r] |= bit; C[c] |= bit; B[b] |= bit; g.push(d); }\n  function go(p) {\n    while (p < 81 && g[p]) p++;\n    if (p === 81) return true;\n    var r = (p / 9) | 0, c = p % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0), u = R[r] | C[c] | B[b];\n    for (var d = 1; d <= 9; d++) { var bit = 1 << d; if (u & bit) continue; g[p] = d; R[r] |= bit; C[c] |= bit; B[b] |= bit; if (go(p + 1)) return true; g[p] = 0; R[r] &= ~bit; C[c] &= ~bit; B[b] &= ~bit; }\n    return false;\n  }\n  if (!go(0)) return [];\n  var out = []; for (var i = 0; i < 9; i++) out.push(g.slice(i * 9, i * 9 + 9).join(""));\n  return out;\n}\n' },
    { ten: ['Trusts the givens (no clash check)', 'Tin các số cho sẵn (không kiểm mâu thuẫn)'], ma: 'function solveSudoku(rows) {\n  var g = [], R = [0,0,0,0,0,0,0,0,0], C = R.slice(), B = R.slice(), empty = [];\n  for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) { var ch = rows[r][c]; if (ch === ".") { g.push(0); empty.push(r * 9 + c); continue; } var d = +ch, b = ((r / 3) | 0) * 3 + ((c / 3) | 0); R[r] |= 1 << d; C[c] |= 1 << d; B[b] |= 1 << d; g.push(d); }\n  function go(left) {\n    if (!left) return true;\n    var best = -1, bf = 0, bc = 10;\n    for (var p of empty) { if (g[p]) continue; var r = (p / 9) | 0, c = p % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0), f = ~(R[r] | C[c] | B[b]) & 1022, n = 0; for (var x = f; x; x &= x - 1) n++; if (n < bc) { bc = n; best = p; bf = f; } }\n    if (!bc) return false;\n    var r = (best / 9) | 0, c = best % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);\n    for (var d = 1; d <= 9; d++) { var bit = 1 << d; if (!(bf & bit)) continue; g[best] = d; R[r] |= bit; C[c] |= bit; B[b] |= bit; if (go(left - 1)) return true; g[best] = 0; R[r] &= ~bit; C[c] &= ~bit; B[b] &= ~bit; }\n    return false;\n  }\n  if (!go(empty.length)) return [];\n  var out = []; for (var i = 0; i < 9; i++) out.push(g.slice(i * 9, i * 9 + 9).join(""));\n  return out;\n}\n' },
  ],
});

export default mod('dsa-8-3-cat-nhanh', '8.3 Pruning: fail early, bound, break symmetry', [N1, N2, N3, N4, N5]);
