/** Coding Interview Prep · 7.1 — Biểu diễn đồ thị: tập cạnh (hỏi nối thẳng O(1)), danh sách kề có khử trùng, lưới là đồ thị ngầm
 * (bậc của ô, bẫy chỉ số phẳng), kiểm cây (n − 1 cạnh + liên thông), đồ thị đảo (ai import tôi), đồ thị ẩn hàng–cột.
 * Đề tự soạn — không trùng LC 1971/997/463/1615/547/841 của bài. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 1. Tập cạnh: "có dây nối thẳng không?" trong O(1) ── */
function directLinks(n, cables, queries) {
  // one number per UNORDERED pair: (a, b) and (b, a) must give the same key. n ≤ 10^5 ⇒ key < 10^10, exact in a JS number
  const key = (a, b) => (a < b ? a * n + b : b * n + a);
  const edges = new Set();
  for (const [a, b] of cables) edges.add(key(a, b));
  return queries.map(([a, b]) => a !== b && edges.has(key(a, b)));
}
const G1 = bai({
  ten: 'Dorm network: is there a direct cable between two rooms?', kho: 'EASY', phut: 15, ham: 'directLinks',
  kieu: { args: ['int', 'int[][]', 'int[][]'], ra: 'bool[]' },
  en: `<p>The dorm has <code>n</code> rooms numbered <code>0 … n − 1</code>. The IT team's spreadsheet lists every network cable as a pair <code>[a, b]</code> (cables are two-way; the same cable may be listed twice, in either order). The help desk receives many questions "are rooms <code>a</code> and <code>b</code> connected by a <b>direct</b> cable?" — not through other rooms.</p>
<p>Write <code>directLinks(n, cables, queries)</code> returning one boolean per query. A room is never "directly cabled" to itself. With 10⁵ rooms an n × n matrix would need 10¹⁰ cells — choose a representation that fits.</p>`,
  vi: `<p>Ký túc xá có <code>n</code> phòng đánh số <code>0 … n − 1</code>. Bảng tính của đội IT liệt kê mọi dây mạng thành cặp <code>[a, b]</code> (dây hai chiều; cùng một dây có thể bị ghi hai lần, theo thứ tự bất kỳ). Quầy hỗ trợ nhận rất nhiều câu hỏi "phòng <code>a</code> và <code>b</code> có dây nối <b>thẳng</b> không?" — không qua phòng khác.</p>
<p>Viết <code>directLinks(n, cables, queries)</code> trả về một boolean cho mỗi truy vấn. Một phòng không bao giờ "nối thẳng" với chính nó. Với 10⁵ phòng, ma trận n × n cần 10¹⁰ ô — hãy chọn cách biểu diễn vừa sức.</p>`,
  dauVao: ['n — number of rooms; cables — array of [a, b] with a ≠ b; queries — array of [a, b].', 'n — số phòng; cables — mảng [a, b] với a ≠ b; queries — mảng [a, b].'],
  dauRa: ['boolean[] — one answer per query.', 'boolean[] — một câu trả lời cho mỗi truy vấn.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ cables.length, queries.length ≤ 2·10⁵.', '1 ≤ n ≤ 10⁵; 0 ≤ cables.length, queries.length ≤ 2·10⁵.'], ['Target: O(m + q). Scanning the cable list per query is O(m · q).', 'Mục tiêu: O(m + q). Quét danh sách dây cho mỗi truy vấn là O(m · q).']],
  goiY: [
    ['The only question is "is this exact edge present?" — that is a set-membership question, not a traversal.', 'Câu hỏi duy nhất là "cạnh này có tồn tại không?" — đó là câu hỏi thuộc tập hợp, không phải duyệt đồ thị.'],
    ['Store every cable in a <code>Set</code> under a key that is the same for <code>[a, b]</code> and <code>[b, a]</code>: e.g. <code>min · n + max</code> or the string <code>min + "," + max</code>.', 'Lưu mọi dây vào một <code>Set</code> với khoá giống nhau cho <code>[a, b]</code> và <code>[b, a]</code>: ví dụ <code>min · n + max</code> hoặc chuỗi <code>min + "," + max</code>.'],
  ],
  loi: [
    ['Keying by <code>a + "," + b</code> without ordering the pair: the cable listed as [3, 1] is not found for the query [1, 3].', 'Lấy khoá <code>a + "," + b</code> mà không sắp cặp: dây ghi là [3, 1] không được tìm thấy cho truy vấn [1, 3].'],
    ['Building an n × n adjacency matrix: 10¹⁰ cells for 10⁵ rooms — out of memory.', 'Dựng ma trận kề n × n: 10¹⁰ ô cho 10⁵ phòng — tràn bộ nhớ.'],
    ['<code>cables.some(...)</code> per query: O(m · q) = 4·10¹⁰ ⇒ times out.', '<code>cables.some(...)</code> cho mỗi truy vấn: O(m · q) = 4·10¹⁰ ⇒ hết giờ.'],
    ['Keying by <code>a * b</code> or <code>a + b</code>: different pairs collide ([2, 3] and [1, 6]).', 'Lấy khoá <code>a * b</code> hay <code>a + b</code>: các cặp khác nhau đụng khoá ([2, 3] và [1, 6]).'],
  ],
  gt: ['Choosing the representation by the question being asked: "is edge (a, b) present?" needs a membership structure, so a hash set of normalised pairs answers it in O(1) expected time. Building is O(m), queries O(q), memory O(m) — versus O(n²) memory for a matrix (the other O(1) option) and O(deg) per query for an adjacency list. The key <code>min · n + max</code> is unique for every unordered pair and stays below 10¹⁰, exact in a double.', 'Chọn cách biểu diễn theo câu hỏi được hỏi: "cạnh (a, b) có không?" cần một cấu trúc kiểm thuộc, nên một hash set các cặp đã chuẩn hoá trả lời trong O(1) kỳ vọng. Dựng O(m), truy vấn O(q), bộ nhớ O(m) — so với O(n²) bộ nhớ của ma trận (lựa chọn O(1) còn lại) và O(bậc) mỗi truy vấn của danh sách kề. Khoá <code>min · n + max</code> là duy nhất cho mỗi cặp không thứ tự và nhỏ hơn 10¹⁰, chính xác trong số thực double.'],
  kn: ['graph representation', 'edge set', 'hashing'],
  tns: [tn('edge set', 'tập cạnh'), tn('adjacency matrix', 'ma trận kề'), tn('unordered pair', 'cặp không thứ tự')],
  dau: `/**
 * n: number of rooms, cables: [a, b][] (two-way), queries: [a, b][]
 * returns, for each query, whether a direct cable joins a and b
 */
function directLinks(n, cables, queries) {
  // Write your solution here
  return queries.map(() => false);
}
`,
  giai: '// Reference solution — a hash set of normalised (min, max) pairs.\n' + nguon(directLinks),
  viDu: vd('directLinks', directLinks,
    [[5, [[0, 1], [3, 1], [2, 4]], [[1, 3], [0, 3], [4, 2], [2, 2]]], '[3, 1] answers [1, 3]; 0–3 only through room 1, not direct; a room is not cabled to itself.', '[3, 1] trả lời cho [1, 3]; 0–3 chỉ nối qua phòng 1, không thẳng; một phòng không nối với chính nó.'],
    [[3, [], [[0, 1]]], 'No cables at all.', 'Không có dây nào.']),
  cases: [
    { args: [5, [[0, 1], [3, 1], [2, 4]], [[1, 3], [0, 3], [4, 2], [2, 2]]] },
    { args: [3, [], [[0, 1]]] },
    { args: [4, [[0, 1], [1, 0], [0, 1]], [[1, 0], [2, 3]]], moTa: ['The same cable listed three times', 'Cùng một dây ghi ba lần'] },
    { args: [1, [], []], an: true },
    { args: [10, [[2, 3]], [[1, 6], [6, 1], [3, 2], [5, 0]]], an: true, moTa: ['Keys must not collide (2·3 = 1·6, 2+3 = 0+5)', 'Khoá không được đụng nhau (2·3 = 1·6, 2+3 = 0+5)'] },
    { args: [100000, [[99999, 0], [12345, 54321]], [[0, 99999], [54321, 12345], [0, 1]]], an: true },
    { args: [6, [[0, 5], [1, 4], [2, 3]], [[5, 0], [4, 1], [3, 2], [0, 1], [5, 4]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 200 000 cables, 200 000 questions (scanning the list per question times out)', 'Hiệu năng: 200 000 dây, 200 000 câu hỏi (quét danh sách mỗi câu thì hết giờ)'],
    than: 'var n = 100000, c = [], q = []; for (var i = 0; i < 200000; i++) { var a = R(n), b = R(n); if (a === b) b = (b + 1) % n; c.push([a, b]); } for (var j = 0; j < 200000; j++) q.push(j % 2 ? [c[R(200000)][1], c[R(200000)][0]] : [R(n), R(n)]); var r = directLinks(n, c, q); var t = 0, h = 0; for (var k = 0; k < r.length; k++) { if (r[k]) { t++; h = (h * 31 + k) % 1000000007; } } return { yes: t, h: h };',
  }],
  saiMau: [
    { ten: ['Scan every cable per query, O(m·q)', 'Quét mọi dây cho mỗi truy vấn, O(m·q)'], chiHieuNang: true, ma: 'function directLinks(n, cables, queries) {\n  return queries.map(function (q) { if (q[0] === q[1]) return false; for (var i = 0; i < cables.length; i++) { var c = cables[i]; if ((c[0] === q[0] && c[1] === q[1]) || (c[0] === q[1] && c[1] === q[0])) return true; } return false; });\n}\n' },
    { ten: ['Key a + "," + b without ordering the pair', 'Khoá a + "," + b không sắp cặp'], ma: 'function directLinks(n, cables, queries) {\n  var s = new Set(cables.map(function (c) { return c[0] + "," + c[1]; }));\n  return queries.map(function (q) { return q[0] !== q[1] && s.has(q[0] + "," + q[1]); });\n}\n' },
  ],
});

/* ── 2. Danh sách kề: hai chiều, khử trùng, sắp xếp ── */
function neighborTable(n, links) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of links) {
    if (a === b) continue;          // a self-link is not a neighbour
    adj[a].push(b);                 // undirected: record BOTH directions
    adj[b].push(a);
  }
  return adj.map((list) => {
    list.sort((x, y) => x - y);     // numeric sort, then drop repeats (they are adjacent after sorting)
    return list.filter((v, i) => i === 0 || v !== list[i - 1]);
  });
}
const G2 = bai({
  ten: 'Router admin page: the neighbour table of every switch', kho: 'EASY', phut: 15, ham: 'neighborTable',
  kieu: { args: ['int', 'int[][]'], ra: 'int[][]' },
  en: `<p>The campus network has <code>n</code> switches <code>0 … n − 1</code>. The discovery protocol produced a raw list of links <code>[a, b]</code>: every link is two-way, some were reported twice (in either direction), and a few faulty ports report a link from a switch to itself.</p>
<p>Write <code>neighborTable(n, links)</code> returning an array of <code>n</code> lists: list <code>i</code> holds the distinct neighbours of switch <code>i</code> in increasing order (no self-links). This is the adjacency list every graph algorithm starts from.</p>`,
  vi: `<p>Mạng của trường có <code>n</code> switch <code>0 … n − 1</code>. Giao thức dò tìm tạo ra danh sách liên kết thô <code>[a, b]</code>: mọi liên kết hai chiều, một số bị báo hai lần (theo chiều bất kỳ), và vài cổng lỗi báo liên kết từ một switch tới chính nó.</p>
<p>Viết <code>neighborTable(n, links)</code> trả về mảng gồm <code>n</code> danh sách: danh sách <code>i</code> chứa các hàng xóm khác nhau của switch <code>i</code> theo thứ tự tăng (không có liên kết tự thân). Đây là danh sách kề mà mọi thuật toán đồ thị bắt đầu từ đó.</p>`,
  dauVao: ['n — number of switches; links — array of [a, b].', 'n — số switch; links — mảng [a, b].'],
  dauRa: ['number[][] — n sorted lists of distinct neighbours.', 'number[][] — n danh sách hàng xóm khác nhau, đã sắp.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ links.length ≤ 2·10⁵.', '1 ≤ n ≤ 10⁵; 0 ≤ links.length ≤ 2·10⁵.'], ['Target: O(n + m log m). Scanning all links for every switch is O(n · m).', 'Mục tiêu: O(n + m log m). Quét mọi liên kết cho mỗi switch là O(n · m).']],
  goiY: [
    ['Create <code>n</code> empty arrays first (<code>Array.from({ length: n }, () =&gt; [])</code> — not <code>new Array(n).fill([])</code>!). Then one pass over the links.', 'Tạo trước <code>n</code> mảng rỗng (<code>Array.from({ length: n }, () =&gt; [])</code> — đừng dùng <code>new Array(n).fill([])</code>!). Rồi một lượt qua các liên kết.'],
    ['Two-way link ⇒ push <code>b</code> into <code>adj[a]</code> AND <code>a</code> into <code>adj[b]</code>. At the end sort each list numerically and drop equal neighbours.', 'Liên kết hai chiều ⇒ đẩy <code>b</code> vào <code>adj[a]</code> VÀ <code>a</code> vào <code>adj[b]</code>. Cuối cùng sắp từng danh sách theo số và bỏ hàng xóm trùng.'],
  ],
  loi: [
    ['<code>new Array(n).fill([])</code>: all n entries are the SAME array, so every switch gets every neighbour.', '<code>new Array(n).fill([])</code>: cả n phần tử là CÙNG một mảng, nên switch nào cũng nhận mọi hàng xóm.'],
    ['Recording only <code>adj[a].push(b)</code>: the link is two-way.', 'Chỉ ghi <code>adj[a].push(b)</code>: liên kết là hai chiều.'],
    ['<code>list.sort()</code> without a comparator sorts as strings: <code>[10, 9]</code> stays <code>[10, 9]</code>.', '<code>list.sort()</code> không comparator sắp như chuỗi: <code>[10, 9]</code> vẫn là <code>[10, 9]</code>.'],
    ['Keeping duplicates or self-links.', 'Giữ hàng xóm trùng hoặc liên kết tự thân.'],
  ],
  gt: ['One pass appends each link to both endpoints\' lists: O(n + m). Sorting the lists costs O(Σ deg log deg) ≤ O(m log m), and after sorting duplicates sit next to each other, so one filter removes them. Memory O(n + m) — the reason adjacency lists beat a matrix on sparse graphs (m ≪ n²). A Set per node also dedupes, but still needs the final sort.', 'Một lượt nối mỗi liên kết vào danh sách của cả hai đầu: O(n + m). Sắp các danh sách tốn O(Σ bậc log bậc) ≤ O(m log m), và sau khi sắp các phần tử trùng nằm cạnh nhau, nên một lần lọc là xoá được. Bộ nhớ O(n + m) — lý do danh sách kề thắng ma trận trên đồ thị thưa (m ≪ n²). Một Set cho mỗi nút cũng khử trùng được, nhưng vẫn cần sắp ở cuối.'],
  kn: ['graph representation', 'adjacency list'],
  tns: [tn('adjacency list', 'danh sách kề'), tn('undirected edge', 'cạnh vô hướng'), tn('self-loop', 'khuyên (cạnh tự nối)')],
  dau: `/**
 * n: number of switches, links: [a, b][] (two-way, may repeat, may contain [x, x])
 * returns n sorted lists of distinct neighbours
 */
function neighborTable(n, links) {
  // Write your solution here
  const adj = new Array(n).fill([]);
  for (const [a, b] of links) adj[a].push(b);
  return adj;
}
`,
  giai: '// Reference solution — append both directions, then sort numerically and drop duplicates.\n' + nguon(neighborTable),
  viDu: vd('neighborTable', neighborTable,
    [[4, [[0, 2], [2, 0], [1, 2], [3, 3]]], '0–2 reported twice ⇒ once; 3 only links to itself ⇒ no neighbours.', '0–2 báo hai lần ⇒ một lần; 3 chỉ nối với chính nó ⇒ không có hàng xóm.'],
    [[11, [[10, 0], [9, 0]]], 'Numeric order: 9 before 10.', 'Thứ tự số: 9 trước 10.']),
  cases: [
    { args: [4, [[0, 2], [2, 0], [1, 2], [3, 3]]] },
    { args: [11, [[10, 0], [9, 0]]] },
    { args: [3, []], moTa: ['No links', 'Không có liên kết'] },
    { args: [1, [[0, 0]]], an: true },
    { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]], an: true, moTa: ['A ring', 'Một vòng'] },
    { args: [4, [[0, 1], [0, 2], [0, 3], [1, 0], [2, 0], [3, 0]]], an: true },
    { args: [6, [[5, 4], [4, 5], [5, 4], [2, 1]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 switches, 200 000 links (scanning all links per switch times out)', 'Hiệu năng: 100 000 switch, 200 000 liên kết (quét mọi liên kết cho mỗi switch thì hết giờ)'],
    than: 'var n = 100000, L = []; for (var i = 0; i < 200000; i++) L.push([R(n), R(n)]); var r = neighborTable(n, L); var h = 0, tot = 0; for (var k = 0; k < r.length; k++) { tot += r[k].length; for (var j = 0; j < r[k].length; j++) h = (h * 31 + r[k][j] + k) % 1000000007; } return { n: r.length, total: tot, h: h };',
  }],
  saiMau: [
    { ten: ['Scan all links for every switch, O(n·m)', 'Quét mọi liên kết cho mỗi switch, O(n·m)'], chiHieuNang: true, ma: 'function neighborTable(n, links) {\n  var out = [];\n  for (var v = 0; v < n; v++) { var s = new Set(); for (var i = 0; i < links.length; i++) { var a = links[i][0], b = links[i][1]; if (a === b) continue; if (a === v) s.add(b); if (b === v) s.add(a); } out.push(Array.from(s).sort(function (x, y) { return x - y; })); }\n  return out;\n}\n' },
    { ten: ['One direction only', 'Chỉ ghi một chiều'], ma: 'function neighborTable(n, links) {\n  var adj = Array.from({ length: n }, function () { return new Set(); });\n  links.forEach(function (l) { if (l[0] !== l[1]) adj[l[0]].add(l[1]); });\n  return adj.map(function (s) { return Array.from(s).sort(function (x, y) { return x - y; }); });\n}\n' },
  ],
});

/* ── 3. Lưới = đồ thị ngầm: bậc của mỗi ô ── */
function corridorShape(grid) {
  const R = grid.length, C = R ? grid[0].length : 0;
  const DR = [-1, 1, 0, 0], DC = [0, 0, -1, 1]; // the 4 neighbours, generated on the fly — no graph is built
  let deadEnds = 0, junctions = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (grid[r][c] !== '.') continue;
      let deg = 0;
      for (let d = 0; d < 4; d++) {
        const nr = r + DR[d], nc = c + DC[d];
        if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === '.') deg++; // bounds FIRST, then the cell
      }
      if (deg === 1) deadEnds++;
      else if (deg >= 3) junctions++;
    }
  }
  return [deadEnds, junctions];
}
const G3 = bai({
  ten: 'Escape-room floor plan: count the dead ends and the junctions', kho: 'MEDIUM', phut: 20, ham: 'corridorShape',
  kieu: { args: ['string[]'], ra: 'int[]' },
  en: `<p>The club is designing an escape room on a grid: <code>grid</code> is an array of equal-length strings, <code>'.'</code> is floor, <code>'#'</code> is wall. Two floor cells are connected when they share a side (up, down, left, right — not diagonals). Puzzle designers want two numbers for balance:</p>
<ul><li>a <b>dead end</b> is a floor cell with exactly <b>one</b> floor neighbour;</li><li>a <b>junction</b> is a floor cell with <b>three or four</b> floor neighbours.</li></ul>
<p>Write <code>corridorShape(grid)</code> returning <code>[deadEnds, junctions]</code>. The grid is a graph you never build: neighbours are computed from coordinates.</p>`,
  vi: `<p>Câu lạc bộ đang thiết kế một phòng thoát hiểm trên lưới: <code>grid</code> là mảng chuỗi dài bằng nhau, <code>'.'</code> là sàn, <code>'#'</code> là tường. Hai ô sàn được nối khi chung một cạnh (lên, xuống, trái, phải — không tính chéo). Người thiết kế muốn hai con số để cân bằng câu đố:</p>
<ul><li><b>ngõ cụt</b> là ô sàn có đúng <b>một</b> ô sàn kề;</li><li><b>ngã ba/ngã tư</b> là ô sàn có <b>ba hoặc bốn</b> ô sàn kề.</li></ul>
<p>Viết <code>corridorShape(grid)</code> trả về <code>[deadEnds, junctions]</code>. Lưới là đồ thị bạn không bao giờ dựng: hàng xóm được tính từ toạ độ.</p>`,
  dauVao: ['grid — array of R strings of length C over {".", "#"}.', 'grid — mảng R chuỗi độ dài C trên {".", "#"}.'],
  dauRa: ['[number, number] — dead ends, junctions.', '[number, number] — số ngõ cụt, số ngã ba/ngã tư.'],
  rangBuoc: [['0 ≤ R, C ≤ 1000.', '0 ≤ R, C ≤ 1000.'], ['Target: O(R · C).', 'Mục tiêu: O(R · C).']],
  goiY: [
    ['For each floor cell look at its 4 neighbours with direction arrays <code>DR = [-1, 1, 0, 0]</code>, <code>DC = [0, 0, -1, 1]</code> and count the floor ones.', 'Với mỗi ô sàn, xét 4 ô kề bằng mảng hướng <code>DR = [-1, 1, 0, 0]</code>, <code>DC = [0, 0, -1, 1]</code> và đếm số ô sàn.'],
    ['Check the bounds before reading the neighbour. If you flatten the grid to one index <code>r · C + c</code>, ±1 must not jump to the previous/next row.', 'Kiểm biên trước khi đọc ô kề. Nếu làm phẳng lưới thành một chỉ số <code>r · C + c</code>, ±1 không được nhảy sang hàng trước/sau.'],
  ],
  loi: [
    ['Flattened index <code>i ± 1</code> without checking the column: the last cell of a row "touches" the first cell of the next row.', 'Chỉ số phẳng <code>i ± 1</code> mà không kiểm cột: ô cuối một hàng "chạm" ô đầu hàng kế tiếp.'],
    ['Counting the 8 neighbours (diagonals): corridors that only touch at a corner are not connected.', 'Đếm 8 ô kề (cả chéo): các hành lang chỉ chạm nhau ở góc thì không thông.'],
    ['Counting isolated floor cells (0 neighbours) as dead ends, or straight corridor cells (2) as anything.', 'Coi ô sàn cô lập (0 ô kề) là ngõ cụt, hoặc tính các ô hành lang thẳng (2) vào loại nào đó.'],
    ['Reading <code>grid[r - 1][c]</code> on row 0: <code>grid[-1]</code> is <code>undefined</code> and indexing it throws.', 'Đọc <code>grid[r - 1][c]</code> ở hàng 0: <code>grid[-1]</code> là <code>undefined</code> và đánh chỉ số vào nó sẽ ném lỗi.'],
  ],
  gt: ['A grid is an implicit graph: vertices are cells, edges join side-adjacent floor cells, and the neighbours of (r, c) are generated from the four direction offsets with a bounds check — no adjacency list needed. The degree of a cell is the number of floor neighbours, so one pass over the R · C cells with 4 checks each gives both counts: O(R · C) time, O(1) extra memory. Flattened indices are fine for storage, but adjacency must be decided in (r, c) coordinates.', 'Lưới là đồ thị ngầm: đỉnh là ô, cạnh nối các ô sàn chung cạnh, và hàng xóm của (r, c) được sinh từ bốn độ lệch hướng kèm kiểm biên — không cần danh sách kề. Bậc của một ô là số ô sàn kề, nên một lượt qua R · C ô, mỗi ô 4 phép kiểm, cho ra cả hai số: O(R · C) thời gian, O(1) bộ nhớ thêm. Chỉ số phẳng ổn để lưu trữ, nhưng quan hệ kề phải quyết định bằng toạ độ (r, c).'],
  kn: ['grid graph', 'degree', 'implicit graph'],
  tns: [tn('implicit graph', 'đồ thị ngầm'), tn('degree', 'bậc của đỉnh'), tn('direction array', 'mảng hướng')],
  dau: `/**
 * grid: string[] — '.' floor, '#' wall
 * returns [deadEnds, junctions]: floor cells with exactly 1 / at least 3 floor neighbours (4 directions)
 */
function corridorShape(grid) {
  // Write your solution here
  return [0, 0];
}
`,
  giai: '// Reference solution — the grid is an implicit graph: count floor neighbours with direction arrays.\n' + nguon(corridorShape),
  viDu: vd('corridorShape', corridorShape,
    [[['#.#', '...', '#.#']], 'A plus sign: the centre has 4 floor neighbours (junction), the four arms have 1 (dead ends).', 'Hình dấu cộng: ô giữa có 4 ô sàn kề (ngã tư), bốn nhánh mỗi nhánh 1 (ngõ cụt).'],
    [[['..#', '#..']], 'Row 0 ends with a wall: (0,1) touches (1,1) below, not (1,0) by wrapping.', 'Hàng 0 kết thúc bằng tường: (0,1) chạm (1,1) bên dưới, không phải (1,0) do quay vòng.']),
  cases: [
    { args: [['#.#', '...', '#.#']] },
    { args: [['..#', '#..']] },
    { args: [[]], moTa: ['Empty plan', 'Bản vẽ rỗng'] },
    { args: [['.']], an: true, moTa: ['One isolated cell', 'Một ô cô lập'] },
    { args: [['.#.', '#.#', '.#.']], an: true, moTa: ['Diagonals do not connect', 'Đường chéo không nối'] },
    { args: [['....', '....']], an: true },
    { args: [['#.', '.#', '..']], an: true },
    { args: [['.....']], an: true, moTa: ['One corridor', 'Một hành lang'] },
    { args: [['..', '..', '..', '..']], an: true },
    { args: [['#.#.#', '.....', '#.#.#']], an: true },
  ],
  saiMau: [
    { ten: ['Flattened index ±1 wraps between rows', 'Chỉ số phẳng ±1 quay vòng giữa các hàng'], ma: 'function corridorShape(grid) {\n  var R = grid.length, C = R ? grid[0].length : 0, s = grid.join(""), d = 0, j = 0;\n  for (var i = 0; i < s.length; i++) { if (s[i] !== ".") continue; var k = 0; [i - 1, i + 1, i - C, i + C].forEach(function (x) { if (x >= 0 && x < s.length && s[x] === ".") k++; }); if (k === 1) d++; else if (k >= 3) j++; }\n  return [d, j];\n}\n' },
    { ten: ['Counts 8 neighbours (diagonals too)', 'Đếm 8 ô kề (cả chéo)'], ma: 'function corridorShape(grid) {\n  var R = grid.length, C = R ? grid[0].length : 0, d = 0, j = 0;\n  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { if (grid[r][c] !== ".") continue; var k = 0; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { if (!a && !b) continue; var nr = r + a, nc = c + b; if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === ".") k++; } if (k === 1) d++; else if (k >= 3) j++; }\n  return [d, j];\n}\n' },
  ],
});

/* ── 4. Cây = n − 1 cạnh + liên thông ── */
function isTreeNetwork(n, cables) {
  if (cables.length !== n - 1) return false;  // a tree on n nodes has exactly n − 1 edges
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of cables) { adj[a].push(b); adj[b].push(a); }
  // with exactly n − 1 edges, "connected" ⇔ "no cycle": check connectivity with an iterative DFS from 0
  const seen = new Uint8Array(n);
  const stack = [0];
  seen[0] = 1;
  let count = 1;
  while (stack.length) {
    const v = stack.pop();
    for (const w of adj[v]) if (!seen[w]) { seen[w] = 1; count++; stack.push(w); }
  }
  return count === n;
}
const G4 = bai({
  ten: 'Campus cabling plan: does it form a tree?', kho: 'MEDIUM', phut: 20, ham: 'isTreeNetwork',
  kieu: { args: ['int', 'int[][]'], ra: 'bool' },
  en: `<p>The facilities team proposes cables <code>[a, b]</code> between <code>n</code> buildings <code>0 … n − 1</code>. The budget rule says the plan must be a <b>tree</b>: every building reachable from every other, and <b>no redundant cable</b> — no loop, no cable listed twice, no cable from a building to itself.</p>
<p>Write <code>isTreeNetwork(n, cables)</code> returning <code>true</code> exactly when the plan is a tree. One building with no cable is a tree. (Same idea as LeetCode "Graph Valid Tree".)</p>`,
  vi: `<p>Đội cơ sở vật chất đề xuất các dây <code>[a, b]</code> giữa <code>n</code> toà nhà <code>0 … n − 1</code>. Luật ngân sách yêu cầu phương án phải là một <b>cây</b>: toà nào cũng tới được mọi toà khác, và <b>không có dây thừa</b> — không vòng, không dây ghi hai lần, không dây từ một toà tới chính nó.</p>
<p>Viết <code>isTreeNetwork(n, cables)</code> trả <code>true</code> đúng khi phương án là một cây. Một toà nhà không có dây nào là một cây. (Cùng ý với "Graph Valid Tree" trên LeetCode.)</p>`,
  dauVao: ['n — number of buildings (≥ 1); cables — array of [a, b].', 'n — số toà nhà (≥ 1); cables — mảng [a, b].'],
  dauRa: ['boolean.', 'boolean.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ cables.length ≤ 2·10⁵.', '1 ≤ n ≤ 10⁵; 0 ≤ cables.length ≤ 2·10⁵.'], ['Target: O(n + m) time and memory. An n × n matrix needs 10¹⁰ cells.', 'Mục tiêu: O(n + m) thời gian và bộ nhớ. Ma trận n × n cần 10¹⁰ ô.']],
  goiY: [
    ['A tree on n vertices has exactly n − 1 edges. With exactly n − 1 edges, "connected" and "no cycle" become the same condition.', 'Cây trên n đỉnh có đúng n − 1 cạnh. Khi có đúng n − 1 cạnh, "liên thông" và "không có chu trình" trở thành cùng một điều kiện.'],
    ['So: reject if <code>cables.length !== n - 1</code>; otherwise build an adjacency list and check that a DFS/BFS from 0 reaches all n buildings.', 'Vậy: loại ngay nếu <code>cables.length !== n - 1</code>; ngược lại dựng danh sách kề và kiểm DFS/BFS từ 0 tới được đủ n toà.'],
    ['Use an explicit stack — a recursive DFS on a 10⁵-building chain overflows the call stack.', 'Dùng ngăn xếp tự quản — DFS đệ quy trên chuỗi 10⁵ toà sẽ tràn ngăn xếp lời gọi.'],
  ],
  loi: [
    ['Checking only the edge count: 4 buildings with a triangle 0–1–2 and building 3 alone also have 3 cables.', 'Chỉ kiểm số cạnh: 4 toà với tam giác 0–1–2 và toà 3 đứng riêng cũng có 3 dây.'],
    ['Checking only connectivity: an extra cable creates a loop but everything is still reachable.', 'Chỉ kiểm liên thông: một dây thừa tạo vòng nhưng mọi toà vẫn tới được.'],
    ['Allocating an n × n adjacency matrix: impossible at n = 10⁵.', 'Cấp phát ma trận kề n × n: không thể khi n = 10⁵.'],
    ['Recursive DFS on a long chain: <code>RangeError: Maximum call stack size exceeded</code>.', 'DFS đệ quy trên chuỗi dài: <code>RangeError: Maximum call stack size exceeded</code>.'],
  ],
  gt: ['A connected graph with n vertices has at least n − 1 edges, and exactly n − 1 iff it is acyclic; so "n − 1 edges and connected" characterises trees. Duplicated cables and self-loops automatically fail one of the two tests (they waste an edge, so the n − 1 edges cannot reach everything). The edge-count check is O(1), the adjacency list O(n + m), the iterative DFS O(n + m); memory O(n + m). Union-find (lesson 7.4) is the other classic: a union that finds both ends already joined is a cycle.', 'Đồ thị liên thông n đỉnh có ít nhất n − 1 cạnh, và đúng n − 1 khi và chỉ khi không có chu trình; nên "n − 1 cạnh và liên thông" đặc trưng cho cây. Dây trùng và khuyên tự động trượt một trong hai phép kiểm (chúng phí một cạnh, nên n − 1 cạnh không thể nối tới mọi toà). Kiểm số cạnh O(1), danh sách kề O(n + m), DFS lặp O(n + m); bộ nhớ O(n + m). Union-find (bài 7.4) là cách kinh điển còn lại: một phép hợp thấy hai đầu đã cùng nhóm chính là chu trình.'],
  kn: ['graph representation', 'tree', 'connectivity'],
  tns: [tn('tree', 'cây (đồ thị liên thông không chu trình)'), tn('cycle', 'chu trình'), tn('connected', 'liên thông')],
  dau: `/**
 * n: number of buildings, cables: [a, b][]
 * returns true if the cables form a tree on all n buildings
 */
function isTreeNetwork(n, cables) {
  // Write your solution here
  return cables.length === n - 1;
}
`,
  giai: '// Reference solution — exactly n − 1 edges, and a DFS from 0 reaches everyone.\n' + nguon(isTreeNetwork),
  viDu: vd('isTreeNetwork', isTreeNetwork,
    [[5, [[0, 1], [0, 2], [0, 3], [1, 4]]], '4 cables, everyone reachable ⇒ a tree.', '4 dây, ai cũng tới được ⇒ là cây.'],
    [[4, [[0, 1], [1, 2], [2, 0]]], '3 cables = n − 1, but building 3 is cut off and 0–1–2 is a loop.', '3 dây = n − 1, nhưng toà 3 bị tách riêng và 0–1–2 là một vòng.']),
  cases: [
    { args: [5, [[0, 1], [0, 2], [0, 3], [1, 4]]] },
    { args: [4, [[0, 1], [1, 2], [2, 0]]] },
    { args: [1, []], moTa: ['One building', 'Một toà nhà'] },
    { args: [3, [[0, 1], [1, 2], [2, 0]]], an: true, moTa: ['Connected but with a loop', 'Liên thông nhưng có vòng'] },
    { args: [3, [[0, 1], [1, 0]]], an: true, moTa: ['A duplicated cable', 'Dây ghi hai lần'] },
    { args: [2, [[1, 1]]], an: true, moTa: ['Self-loop', 'Dây tự nối'] },
    { args: [2, []], an: true },
    { args: [6, [[5, 4], [4, 3], [3, 2], [2, 1], [1, 0]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: a 100 000-building chain (deep DFS; a matrix does not fit)', 'Hiệu năng: chuỗi 100 000 toà (DFS sâu; ma trận không vừa)'],
    than: 'var c = []; for (var i = 1; i < 100000; i++) c.push([i - 1, i]); return isTreeNetwork(100000, c);',
  }, {
    moTa: ['Performance: 100 000 buildings, random tree + one variant with a loop (a matrix does not fit)', 'Hiệu năng: 100 000 toà, cây ngẫu nhiên + một biến thể có vòng (ma trận không vừa)'],
    than: 'var n = 100000, c = []; for (var i = 1; i < n; i++) c.push([R(i), i]); var a = isTreeNetwork(n, c); var d = c.slice(); d[R(n - 1)] = [R(n), R(n)]; var b = isTreeNetwork(n, d); return [a, b];',
  }],
  saiMau: [
    { ten: ['n × n adjacency matrix', 'Ma trận kề n × n'], chiHieuNang: true, ma: 'function isTreeNetwork(n, cables) {\n  if (cables.length !== n - 1) return false;\n  var M = new Uint8Array(n * n), seen = new Uint8Array(n), st = [0], cnt = 1; seen[0] = 1;\n  cables.forEach(function (c) { M[c[0] * n + c[1]] = 1; M[c[1] * n + c[0]] = 1; });\n  while (st.length) { var v = st.pop(); for (var w = 0; w < n; w++) if (M[v * n + w] && !seen[w]) { seen[w] = 1; cnt++; st.push(w); } }\n  return cnt === n;\n}\n' },
    { ten: ['Checks only the number of cables', 'Chỉ kiểm số dây'], ma: 'function isTreeNetwork(n, cables) {\n  return cables.length === n - 1;\n}\n' },
    { ten: ['Checks only connectivity', 'Chỉ kiểm liên thông'], ma: 'function isTreeNetwork(n, cables) {\n  var adj = Array.from({ length: n }, function () { return []; });\n  cables.forEach(function (c) { adj[c[0]].push(c[1]); adj[c[1]].push(c[0]); });\n  var seen = new Uint8Array(n), st = [0], cnt = 1; seen[0] = 1;\n  while (st.length) { var v = st.pop(); adj[v].forEach(function (w) { if (!seen[w]) { seen[w] = 1; cnt++; st.push(w); } }); }\n  return cnt === n;\n}\n' },
  ],
});

/* ── 5. Đồ thị đảo: "ai import tôi?" ── */
function importedBy(n, imports, queries) {
  const rev = Array.from({ length: n }, () => []); // rev[b] = modules that import b  (edge a → b reversed)
  for (const [a, b] of imports) rev[b].push(a);
  const cache = new Map();                          // the same module may be asked about many times
  return queries.map((q) => {
    if (!cache.has(q)) {
      const list = rev[q].slice().sort((x, y) => x - y);
      cache.set(q, list.filter((v, i) => i === 0 || v !== list[i - 1]));
    }
    return cache.get(q);
  });
}
const G5 = bai({
  ten: 'Monorepo refactor: which modules import this one?', kho: 'MEDIUM', phut: 20, ham: 'importedBy',
  kieu: { args: ['int', 'int[][]', 'int[]'], ra: 'int[][]' },
  en: `<p>The SWP391 monorepo has <code>n</code> modules <code>0 … n − 1</code>. The build tool lists every import as a directed pair <code>[a, b]</code>: "module <code>a</code> imports module <code>b</code>" (a file may import the same module twice). Before renaming module <code>q</code>, you must know who will break: every module that imports <code>q</code> <b>directly</b>.</p>
<p>Write <code>importedBy(n, imports, queries)</code> returning, for each queried module, the sorted list of distinct modules that import it. The import graph is stored "forwards"; the question is asked "backwards".</p>`,
  vi: `<p>Monorepo SWP391 có <code>n</code> module <code>0 … n − 1</code>. Công cụ build liệt kê mọi lệnh import thành cặp có hướng <code>[a, b]</code>: "module <code>a</code> import module <code>b</code>" (một tệp có thể import cùng một module hai lần). Trước khi đổi tên module <code>q</code>, bạn phải biết ai sẽ hỏng: mọi module import <code>q</code> <b>trực tiếp</b>.</p>
<p>Viết <code>importedBy(n, imports, queries)</code> trả về, với mỗi module được hỏi, danh sách đã sắp các module khác nhau import nó. Đồ thị import được lưu "xuôi"; câu hỏi lại hỏi "ngược".</p>`,
  dauVao: ['n — number of modules; imports — array of [a, b] (a ≠ b); queries — array of module ids.', 'n — số module; imports — mảng [a, b] (a ≠ b); queries — mảng mã module.'],
  dauRa: ['number[][] — one sorted list of importers per query.', 'number[][] — mỗi truy vấn một danh sách module import nó, đã sắp.'],
  rangBuoc: [['1 ≤ n ≤ 10⁵; 0 ≤ imports.length ≤ 2·10⁵; 0 ≤ queries.length ≤ 10⁵.', '1 ≤ n ≤ 10⁵; 0 ≤ imports.length ≤ 2·10⁵; 0 ≤ queries.length ≤ 10⁵.'], ['Target: O(n + m + output). Scanning all imports per query is O(m · q).', 'Mục tiêu: O(n + m + kích thước kết quả). Quét mọi import cho mỗi truy vấn là O(m · q).']],
  goiY: [
    ['The forward adjacency list answers "what does a import?". You need the TRANSPOSE graph: reverse every edge.', 'Danh sách kề xuôi trả lời "a import những gì?". Bạn cần đồ thị CHUYỂN VỊ: đảo chiều mọi cạnh.'],
    ['<code>rev[b].push(a)</code> for every <code>[a, b]</code>, then sort + dedupe the lists you are asked about. Remember answers if the same module is asked twice.', '<code>rev[b].push(a)</code> cho mọi <code>[a, b]</code>, rồi sắp + khử trùng những danh sách được hỏi. Nhớ lại đáp án nếu một module bị hỏi hai lần.'],
  ],
  loi: [
    ['Answering with the forward list <code>adj[q]</code>: that is what q imports, not who imports q.', 'Trả danh sách xuôi <code>adj[q]</code>: đó là những gì q import, không phải ai import q.'],
    ['Filtering the whole import list for every query: O(m · q) = 2·10¹⁰ ⇒ times out.', 'Lọc toàn bộ danh sách import cho mỗi truy vấn: O(m · q) = 2·10¹⁰ ⇒ hết giờ.'],
    ['Forgetting to dedupe: a module that imports q from two files appears twice.', 'Quên khử trùng: một module import q từ hai tệp sẽ xuất hiện hai lần.'],
  ],
  gt: ['Reversing every edge once builds the transpose graph in O(n + m); in it, the neighbours of q are exactly the modules with an edge into q. Each answer is then a sort + dedupe of rev[q]: total O(n + m log m) in the worst case, O(n + m) memory, and a cache keeps repeated questions free. Transposes appear everywhere: "who follows me", reverse dependencies in npm, and the second pass of Kosaraju\'s strongly-connected-components algorithm.', 'Đảo chiều mọi cạnh một lần dựng đồ thị chuyển vị trong O(n + m); trong đó, hàng xóm của q chính là các module có cạnh đi vào q. Mỗi câu trả lời là sắp + khử trùng rev[q]: tổng O(n + m log m) trường hợp xấu, bộ nhớ O(n + m), và bộ nhớ đệm giữ cho câu hỏi lặp lại không tốn gì. Đồ thị chuyển vị xuất hiện khắp nơi: "ai theo dõi tôi", phụ thuộc ngược trong npm, và lượt thứ hai của thuật toán thành phần liên thông mạnh Kosaraju.'],
  kn: ['graph representation', 'directed graph', 'transpose graph'],
  tns: [tn('directed edge', 'cạnh có hướng'), tn('transpose graph', 'đồ thị chuyển vị (đảo chiều cạnh)'), tn('reverse dependency', 'phụ thuộc ngược')],
  dau: `/**
 * n: number of modules, imports: [a, b][] meaning "a imports b", queries: number[]
 * returns, for each query q, the sorted distinct modules that import q
 */
function importedBy(n, imports, queries) {
  // Write your solution here
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of imports) adj[a].push(b);
  return queries.map(q => adj[q]);
}
`,
  giai: '// Reference solution — build the transpose graph once; sort + dedupe the asked lists (cached).\n' + nguon(importedBy),
  viDu: vd('importedBy', importedBy,
    [[5, [[0, 3], [1, 3], [3, 4], [2, 3], [1, 3]], [3, 4, 0]], 'Module 3 is imported by 0, 1 (twice) and 2; 4 by 3; nobody imports 0.', 'Module 3 được 0, 1 (hai lần) và 2 import; 4 được 3 import; không ai import 0.'],
    [[3, [[0, 1]], [1, 1]], 'The same module asked twice.', 'Cùng một module hỏi hai lần.']),
  cases: [
    { args: [5, [[0, 3], [1, 3], [3, 4], [2, 3], [1, 3]], [3, 4, 0]] },
    { args: [3, [[0, 1]], [1, 1]] },
    { args: [2, [], [0, 1]], moTa: ['No imports', 'Không có import'] },
    { args: [4, [[3, 0], [2, 0], [1, 0]], []], an: true },
    { args: [4, [[0, 1], [1, 2], [2, 3], [3, 0]], [0, 1, 2, 3]], an: true, moTa: ['A cycle of imports', 'Vòng import'] },
    { args: [12, [[11, 5], [10, 5], [9, 5], [2, 5]], [5]], an: true, moTa: ['Numeric order', 'Thứ tự số'] },
    { args: [3, [[0, 1], [0, 2], [1, 2]], [2, 1, 0]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 modules, 200 000 imports, 100 000 questions (scanning per question times out)', 'Hiệu năng: 100 000 module, 200 000 import, 100 000 câu hỏi (quét mỗi câu thì hết giờ)'],
    than: 'var n = 100000, im = [], q = []; for (var i = 0; i < 200000; i++) { var a = R(n), b = R(n); if (a === b) b = (b + 1) % n; im.push([a, b]); } for (var j = 0; j < 100000; j++) q.push(R(n)); var r = importedBy(n, im, q); var h = 0, tot = 0; for (var k = 0; k < r.length; k++) { tot += r[k].length; for (var t = 0; t < r[k].length; t++) h = (h * 31 + r[k][t]) % 1000000007; } return { total: tot, h: h };',
  }],
  saiMau: [
    { ten: ['Filter all imports per query, O(m·q)', 'Lọc mọi import cho mỗi truy vấn, O(m·q)'], chiHieuNang: true, ma: 'function importedBy(n, imports, queries) {\n  return queries.map(function (q) { var s = new Set(); for (var i = 0; i < imports.length; i++) if (imports[i][1] === q) s.add(imports[i][0]); return Array.from(s).sort(function (x, y) { return x - y; }); });\n}\n' },
    { ten: ['No dedupe', 'Không khử trùng'], ma: 'function importedBy(n, imports, queries) {\n  var rev = Array.from({ length: n }, function () { return []; });\n  imports.forEach(function (e) { rev[e[1]].push(e[0]); });\n  return queries.map(function (q) { return rev[q].slice().sort(function (x, y) { return x - y; }); });\n}\n' },
  ],
});

/* ── 6. Đồ thị ẩn: hàng và cột là đỉnh, mỗi ghế là một cạnh ── */
function proctorGroups(seats) {
  // Vertices = distinct rows and distinct columns; each seat is an EDGE joining its row to its column.
  // Two seats sharing a row or a column share a vertex ⇒ the groups are the connected components that contain a seat.
  const id = new Map(); // 'r12' / 'c7' → vertex number
  const parent = [];
  const vertex = (k) => { if (!id.has(k)) { id.set(k, parent.length); parent.push(parent.length); } return id.get(k); };
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let components = 0;
  for (const [r, c] of seats) {
    const before = parent.length;
    const a = vertex('r' + r), b = vertex('c' + c);
    components += parent.length - before;     // every new vertex starts as its own component
    const ra = find(a), rb = find(b);
    if (ra !== rb) { parent[ra] = rb; components--; } // joining two components
  }
  return components;
}
const G6 = bai({
  ten: 'Exam hall: how many proctor groups when seats share rows or columns', kho: 'HARD', phut: 35, ham: 'proctorGroups',
  kieu: { args: ['int[][]'], ra: 'int' },
  en: `<p>In a huge exam hall, <code>seats[i] = [row, col]</code> is an occupied seat. Proctors are assigned so that two occupied seats in the <b>same row or the same column</b> are watched by the same group — and this is transitive: if A shares a row with B and B shares a column with C, then A, B, C are one group.</p>
<p>Write <code>proctorGroups(seats)</code> returning the number of groups. Rows and columns are numbered up to 10⁹ and there are up to 10⁵ seats, so comparing every pair of seats (10¹⁰ pairs) is too slow — find a smarter graph. (Close to LeetCode "Most Stones Removed with Same Row or Column", which asks n − groups.)</p>`,
  vi: `<p>Trong một phòng thi rất lớn, <code>seats[i] = [row, col]</code> là một ghế có người. Giám thị được phân sao cho hai ghế có người <b>cùng hàng hoặc cùng cột</b> do cùng một nhóm trông — và quan hệ này bắc cầu: nếu A cùng hàng với B và B cùng cột với C, thì A, B, C là một nhóm.</p>
<p>Viết <code>proctorGroups(seats)</code> trả về số nhóm. Hàng và cột đánh số tới 10⁹ và có tới 10⁵ ghế, nên so mọi cặp ghế (10¹⁰ cặp) là quá chậm — hãy tìm một đồ thị khôn hơn. (Gần với "Most Stones Removed with Same Row or Column" trên LeetCode, đề đó hỏi n − số nhóm.)</p>`,
  dauVao: ['seats — array of [row, col] (0 ≤ row, col ≤ 10⁹; a seat may be listed twice).', 'seats — mảng [row, col] (0 ≤ row, col ≤ 10⁹; một ghế có thể bị ghi hai lần).'],
  dauRa: ['number — the number of proctor groups.', 'number — số nhóm giám thị.'],
  rangBuoc: [['0 ≤ seats.length ≤ 10⁵.', '0 ≤ seats.length ≤ 10⁵.'], ['Target: O(n α(n)) with union-find (or O(n) with BFS over row/column vertices). The seat-to-seat graph has O(n²) edges.', 'Mục tiêu: O(n α(n)) với union-find (hoặc O(n) với BFS trên các đỉnh hàng/cột). Đồ thị ghế-nối-ghế có O(n²) cạnh.']],
  goiY: [
    ['Building edges between seats can create n² edges (everyone in one row). Change what the vertices are.', 'Dựng cạnh giữa các ghế có thể tạo n² cạnh (mọi người cùng một hàng). Hãy đổi thứ đóng vai đỉnh.'],
    ['Make every distinct ROW and every distinct COLUMN a vertex, and each seat an EDGE between its row and its column. Two seats in the same row now share a vertex.', 'Cho mỗi HÀNG khác nhau và mỗi CỘT khác nhau làm một đỉnh, và mỗi ghế là một CẠNH nối hàng với cột của nó. Hai ghế cùng hàng giờ chung một đỉnh.'],
    ['The answer is the number of connected components of that bipartite graph. Union-find with a Map from "r&lt;row&gt;" / "c&lt;col&gt;" to an index does it in one pass (rows and columns need different keys!).', 'Đáp án là số thành phần liên thông của đồ thị hai phía đó. Union-find với Map từ "r&lt;row&gt;" / "c&lt;col&gt;" sang chỉ số làm được trong một lượt (hàng và cột phải khác khoá!).'],
  ],
  loi: [
    ['Comparing every pair of seats: O(n²) = 10¹⁰ ⇒ times out.', 'So mọi cặp ghế: O(n²) = 10¹⁰ ⇒ hết giờ.'],
    ['Using the same key space for rows and columns: row 5 and column 5 become one vertex and unrelated seats merge.', 'Dùng chung không gian khoá cho hàng và cột: hàng 5 và cột 5 thành một đỉnh và các ghế không liên quan bị gộp.'],
    ['Allocating arrays of size 10⁹ for rows/columns: map the coordinates that actually occur instead.', 'Cấp phát mảng cỡ 10⁹ cho hàng/cột: hãy ánh xạ chỉ những toạ độ thực sự xuất hiện.'],
    ['Counting distinct rows (or columns) only: rows joined through a shared column are one group.', 'Chỉ đếm số hàng (hoặc cột) khác nhau: các hàng nối với nhau qua một cột chung là một nhóm.'],
  ],
  gt: ['Seats are connected iff they share a row or column, transitively — exactly the connectivity of the bipartite graph whose vertices are rows ∪ columns and whose edges are seats (two seats sharing a row share that row vertex). That graph has at most 2n vertices and n edges, unlike the seat graph with up to n² edges. Union-find with path halving counts components on the fly: each new vertex adds one, each successful union removes one. O(n α(n)) time, O(n) memory. Picking the right vertices is the whole representation lesson.', 'Các ghế nối nhau khi và chỉ khi chung hàng hoặc cột, theo bắc cầu — đúng bằng tính liên thông của đồ thị hai phía có đỉnh là hàng ∪ cột và cạnh là ghế (hai ghế cùng hàng chung đỉnh hàng đó). Đồ thị đó có tối đa 2n đỉnh và n cạnh, khác với đồ thị ghế có tới n² cạnh. Union-find với nén nửa đường đếm thành phần ngay trong lúc chạy: mỗi đỉnh mới cộng một, mỗi phép hợp thành công trừ một. O(n α(n)) thời gian, O(n) bộ nhớ. Chọn đúng thứ làm đỉnh chính là toàn bộ bài học về biểu diễn.'],
  kn: ['graph modelling', 'bipartite graph', 'union-find'],
  tns: [tn('bipartite graph', 'đồ thị hai phía'), tn('connected component', 'thành phần liên thông'), tn('coordinate mapping', 'ánh xạ toạ độ (nén toạ độ)')],
  dau: `/**
 * seats: [row, col][] — occupied seats
 * returns the number of groups (seats sharing a row or a column, transitively)
 */
function proctorGroups(seats) {
  // Write your solution here
  return new Set(seats.map(s => s[0])).size;
}
`,
  giai: '// Reference solution — rows and columns are vertices, each seat is an edge; count components with union-find.\n' + nguon(proctorGroups),
  viDu: vd('proctorGroups', proctorGroups,
    [[[[0, 0], [0, 7], [5, 7], [3, 3], [9, 1]]], '(0,0)–(0,7) share row 0, (0,7)–(5,7) share column 7 ⇒ one group; (3,3) and (9,1) are alone ⇒ 3.', '(0,0)–(0,7) chung hàng 0, (0,7)–(5,7) chung cột 7 ⇒ một nhóm; (3,3) và (9,1) đứng riêng ⇒ 3.'],
    [[[[5, 2], [2, 5]]], 'Row 5 and column 5 are different things: 2 groups.', 'Hàng 5 và cột 5 là hai thứ khác nhau: 2 nhóm.']),
  cases: [
    { args: [[[0, 0], [0, 7], [5, 7], [3, 3], [9, 1]]] },
    { args: [[[5, 2], [2, 5]]] },
    { args: [[]], moTa: ['Empty hall', 'Phòng trống'] },
    { args: [[[1000000000, 1000000000]]], an: true },
    { args: [[[1, 1], [1, 1], [1, 1]]], an: true, moTa: ['The same seat listed three times', 'Cùng một ghế ghi ba lần'] },
    { args: [[[0, 0], [1, 1], [2, 2], [0, 2]]], an: true },
    { args: [[[0, 1], [1, 0], [1, 2], [2, 1], [3, 3]]], an: true },
    { args: [[[0, 0], [0, 1], [0, 2], [0, 3]]], an: true, moTa: ['Everyone in one row', 'Mọi người cùng một hàng'] },
    { args: [[[4, 4], [4, 5], [6, 5], [6, 4], [7, 9], [8, 10], [7, 10]]], an: true },
  ],
  perf: [{
    moTa: ['Performance: 100 000 seats (comparing every pair times out)', 'Hiệu năng: 100 000 ghế (so mọi cặp thì hết giờ)'],
    than: 'var s = []; for (var i = 0; i < 100000; i++) s.push([R(150000), R(150000)]); for (var j = 0; j < 2000; j++) s.push([7, R(1000000000)]); return proctorGroups(s);',
  }],
  saiMau: [
    { ten: ['Union every pair of seats, O(n²)', 'Hợp mọi cặp ghế, O(n²)'], chiHieuNang: true, ma: 'function proctorGroups(seats) {\n  var n = seats.length, p = []; for (var i = 0; i < n; i++) p.push(i);\n  function f(x) { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n  var g = n;\n  for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) if (seats[a][0] === seats[b][0] || seats[a][1] === seats[b][1]) { var x = f(a), y = f(b); if (x !== y) { p[x] = y; g--; } }\n  return g;\n}\n' },
    { ten: ['Rows and columns share one key space', 'Hàng và cột dùng chung khoá'], ma: 'function proctorGroups(seats) {\n  var id = new Map(), p = [];\n  function v(k) { if (!id.has(k)) { id.set(k, p.length); p.push(p.length); } return id.get(k); }\n  function f(x) { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; }\n  var g = 0;\n  seats.forEach(function (s) { var before = p.length, a = v(s[0]), b = v(s[1]); g += p.length - before; var x = f(a), y = f(b); if (x !== y) { p[x] = y; g--; } });\n  return g;\n}\n' },
  ],
});

export default mod('dsa-7-1-bieu-dien', '7.1 Representing graphs: edge sets, adjacency lists, grids, transposes, implicit graphs', [G1, G2, G3, G4, G5, G6]);
