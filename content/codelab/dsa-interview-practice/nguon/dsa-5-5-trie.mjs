/** Coding Interview Prep · 5.5 — Trie: đếm theo tiền tố, tiền tố phân biệt ngắn nhất, thay từ bằng gốc ngắn nhất, từ dựng từng chữ,
 * trie đảo cho luồng ký tự, trie + DFS trên lưới chữ. Đề tự soạn — không trùng LC 208/211/1268 của bài. */
import { mod, bai, tn, nguon, goi } from './_dsa.mjs';

const vd = (ham, fn, ...ds) => ds.map(([args, en, vi]) => ({ input: goi(ham, ...args), output: JSON.stringify(fn(...args)), explanation: `${en}|||${vi}` }));

/* ── 1. Trie có bộ đếm "số từ đi qua nút" ── */
function prefixCounts(emails, prefixes) {
  const root = { kids: new Map(), pass: 0 }; // pass = how many stored words go through this node
  for (const w of emails) {
    let node = root;
    node.pass++;                              // the root is the empty prefix: every word passes it
    for (const ch of w) {
      let nx = node.kids.get(ch);
      if (!nx) { nx = { kids: new Map(), pass: 0 }; node.kids.set(ch, nx); }
      node = nx;
      node.pass++;
    }
  }
  return prefixes.map((p) => {
    let node = root;
    for (const ch of p) {
      node = node.kids.get(ch);
      if (!node) return 0;                    // the path breaks: no email has this prefix
    }
    return node.pass;
  });
}
const T1 = bai({
  ten: 'Student email directory: how many addresses start with each prefix', kho: 'EASY', phut: 15, ham: 'prefixCounts',
  kieu: { args: ['string[]', 'string[]'], ra: 'int[]' },
  en: `<p>The FPTU mail server's "To:" box shows a hint like <i>"anhnt… — 37 matches"</i> while you type. It has the list of mailbox names <code>emails</code> (lowercase letters, digits and dots; the same name may appear twice for two campuses) and receives many typed prefixes.</p>
<p>Write <code>prefixCounts(emails, prefixes)</code> returning, for each prefix, how many entries of <code>emails</code> start with it (duplicates count separately; the empty prefix matches everything). Up to 10⁵ emails and 10⁵ prefixes.</p>`,
  vi: `<p>Ô "Tới:" của máy chủ thư FPTU hiện gợi ý kiểu <i>"anhnt… — 37 kết quả"</i> trong lúc bạn gõ. Nó có danh sách tên hộp thư <code>emails</code> (chữ thường, chữ số và dấu chấm; một tên có thể xuất hiện hai lần cho hai cơ sở) và nhận rất nhiều tiền tố được gõ.</p>
<p>Viết <code>prefixCounts(emails, prefixes)</code> trả về, với mỗi tiền tố, số mục trong <code>emails</code> bắt đầu bằng nó (mục trùng đếm riêng; tiền tố rỗng khớp tất cả). Tới 10⁵ email và 10⁵ tiền tố.</p>`,
  dauVao: ['emails — array of strings; prefixes — array of strings.', 'emails — mảng chuỗi; prefixes — mảng chuỗi.'],
  dauRa: ['number[] — one count per prefix.', 'number[] — một số đếm cho mỗi tiền tố.'],
  rangBuoc: [['0 ≤ emails.length, prefixes.length ≤ 10⁵; each string ≤ 30 characters.', '0 ≤ emails.length, prefixes.length ≤ 10⁵; mỗi chuỗi ≤ 30 ký tự.'], ['Target: O(total length of emails + total length of prefixes). Checking every email per prefix is O(n · q · L).', 'Mục tiêu: O(tổng độ dài emails + tổng độ dài prefixes). Kiểm mọi email cho mỗi tiền tố là O(n · q · L).']],
  goiY: [
    ['All emails that start with "anh" share the same first three steps in a trie. Count something on the node you reach after reading the prefix.', 'Mọi email bắt đầu bằng "anh" đi chung ba bước đầu trong trie. Hãy đếm một thứ gì đó trên nút bạn tới sau khi đọc tiền tố.'],
    ['Give every node a counter <code>pass</code>: when inserting a word, add 1 to every node on its path (including the root). The answer for a prefix is <code>pass</code> of its node, or 0 if the path breaks.', 'Cho mỗi nút một bộ đếm <code>pass</code>: khi chèn một từ, cộng 1 vào mọi nút trên đường đi (kể cả gốc). Đáp án cho một tiền tố là <code>pass</code> của nút đó, hoặc 0 nếu đường đi đứt.'],
  ],
  loi: [
    ['Counting only words that END at the node (<code>isEnd</code>): "anh" would count the mailbox "anh" but not "anhnt".', 'Chỉ đếm từ KẾT THÚC ở nút (<code>isEnd</code>): "anh" sẽ đếm hộp thư "anh" mà không đếm "anhnt".'],
    ['<code>emails.filter(e =&gt; e.startsWith(p))</code> per prefix: O(n · q) ⇒ the 10⁵ × 10⁵ check times out.', '<code>emails.filter(e =&gt; e.startsWith(p))</code> cho mỗi tiền tố: O(n · q) ⇒ kiểm 10⁵ × 10⁵ hết giờ.'],
    ['Storing emails in a Set: duplicates disappear, but two campuses with the same name are two mailboxes.', 'Lưu email vào Set: mục trùng biến mất, nhưng hai cơ sở cùng tên là hai hộp thư.'],
    ['Forgetting the empty prefix: it must return the total number of emails — count on the root too.', 'Quên tiền tố rỗng: nó phải trả tổng số email — hãy đếm cả ở gốc.'],
  ],
  gt: ['Every word that starts with a prefix walks through exactly the trie node of that prefix, so a counter incremented on the way in answers "how many words start with this?" in O(|prefix|). Building costs O(total characters), each query O(|p|). Memory is one node per distinct prefix. A sorted copy plus two binary searches per query (lower bound of p and of p + "\\uffff") is an equally good O(log n · L) alternative.', 'Mọi từ bắt đầu bằng một tiền tố đều đi qua đúng nút trie của tiền tố đó, nên một bộ đếm tăng lên lúc chèn trả lời "bao nhiêu từ bắt đầu bằng cái này?" trong O(|tiền tố|). Dựng tốn O(tổng số ký tự), mỗi truy vấn O(|p|). Bộ nhớ là một nút cho mỗi tiền tố khác nhau. Bản sao đã sắp cộng hai lần nhị phân mỗi truy vấn (cận dưới của p và của p + "\\uffff") là phương án O(log n · L) tốt ngang.'],
  kn: ['trie', 'prefix count'],
  tns: [tn('trie / prefix tree', 'cây tiền tố'), tn('pass count', 'số từ đi qua nút'), tn('autocomplete', 'gợi ý tự hoàn thành')],
  dau: `/**
 * emails: string[], prefixes: string[]
 * returns, for each prefix, how many emails start with it
 */
function prefixCounts(emails, prefixes) {
  // Write your solution here
  return prefixes.map(p => emails.includes(p) ? 1 : 0);
}
`,
  giai: '// Reference solution — a trie whose nodes count the words passing through them.\n' + nguon(prefixCounts),
  viDu: vd('prefixCounts', prefixCounts,
    [[['anhnt', 'anhnt2', 'anhtv', 'binhpq', 'anhnt'], ['anhnt', 'an', 'c']], '"anhnt" matches both anhnt entries and anhnt2 ⇒ 3; "an" ⇒ 4; nobody starts with "c".', '"anhnt" khớp hai mục anhnt và anhnt2 ⇒ 3; "an" ⇒ 4; không ai bắt đầu bằng "c".'],
    [[['hoa.lt', 'hoang'], ['', 'hoa.', 'hoang.x']], 'The empty prefix matches everything; a prefix longer than every email matches nothing.', 'Tiền tố rỗng khớp tất cả; tiền tố dài hơn mọi email thì không khớp gì.']),
  cases: [
    { args: [['anhnt', 'anhnt2', 'anhtv', 'binhpq', 'anhnt'], ['anhnt', 'an', 'c']] },
    { args: [['hoa.lt', 'hoang'], ['', 'hoa.', 'hoang.x']] },
    { args: [[], ['a', '']], moTa: ['No emails', 'Không có email'] },
    { args: [['a', 'ab', 'abc'], ['a', 'ab', 'abc', 'abcd', 'b']], an: true },
    { args: [['x'], []], an: true },
    { args: [['se1801', 'se1802', 'se1702', 'ai1801'], ['se18', 'se1', '1801', 's']], an: true },
    { args: [['dup', 'dup', 'dup'], ['dup', 'du', 'dupe']], an: true, moTa: ['Duplicates count separately', 'Mục trùng đếm riêng'] },
  ],
  perf: [{
    moTa: ['Performance: 100 000 emails × 100 000 prefixes (checking every email per prefix times out)', 'Hiệu năng: 100 000 email × 100 000 tiền tố (kiểm mọi email cho mỗi tiền tố thì hết giờ)'],
    than: 'var A = "abcdefgh"; function w(len) { var s = ""; for (var i = 0; i < len; i++) s += A[R(8)]; return s; } var e = []; for (var i = 0; i < 100000; i++) e.push(w(4 + R(5))); var p = []; for (var j = 0; j < 100000; j++) p.push(w(1 + R(5))); var r = prefixCounts(e, p); var h = 0, s = 0; for (var k = 0; k < r.length; k++) { h = (h * 31 + r[k]) % 1000000007; s += r[k]; } return { count: r.length, total: s, h: h };',
  }],
  saiMau: [
    { ten: ['startsWith on every email, O(n·q·L)', 'startsWith trên mọi email, O(n·q·L)'], chiHieuNang: true, ma: 'function prefixCounts(emails, prefixes) {\n  return prefixes.map(function (p) { var c = 0; for (var i = 0; i < emails.length; i++) if (emails[i].startsWith(p)) c++; return c; });\n}\n' },
    { ten: ['Counts only words that end at the node', 'Chỉ đếm từ kết thúc ở nút'], ma: 'function prefixCounts(emails, prefixes) {\n  var root = { k: {}, end: 0 };\n  emails.forEach(function (w) { var n = root; for (var i = 0; i < w.length; i++) n = n.k[w[i]] || (n.k[w[i]] = { k: {}, end: 0 }); n.end++; });\n  function sub(n) { var s = n.end; return s; }\n  return prefixes.map(function (p) { var n = root; for (var i = 0; i < p.length; i++) { n = n.k[p[i]]; if (!n) return 0; } return sub(n); });\n}\n' },
  ],
});

/* ── 2. Tiền tố phân biệt ngắn nhất ── */
function abbreviations(commands) {
  const root = { kids: new Map(), pass: 0 };
  for (const w of commands) {
    let node = root;
    for (const ch of w) {
      let nx = node.kids.get(ch);
      if (!nx) { nx = { kids: new Map(), pass: 0 }; node.kids.set(ch, nx); }
      node = nx;
      node.pass++;
    }
  }
  return commands.map((w) => {
    let node = root;
    for (let i = 0; i < w.length; i++) {
      node = node.kids.get(w[i]);
      if (node.pass === 1) return w.slice(0, i + 1); // only this command goes through here ⇒ unambiguous
    }
    return w; // w is a prefix of another command: only the full name identifies it
  });
}
const T2 = bai({
  ten: 'Lab CLI: the shortest unambiguous abbreviation of every command', kho: 'MEDIUM', phut: 20, ham: 'abbreviations',
  kieu: { args: ['string[]'], ra: 'string[]' },
  en: `<p>The lab-management command-line tool lets you type any prefix of a command as long as no other command starts with it — like <code>git che</code> for <code>checkout</code>. The help page wants to print, next to each command, its <b>shortest unambiguous prefix</b>.</p>
<p>Write <code>abbreviations(commands)</code> (all distinct, lowercase) returning an array where entry <code>i</code> is the shortest prefix of <code>commands[i]</code> that no other command starts with. If <code>commands[i]</code> is itself a prefix of another command (<code>run</code> and <code>runall</code>), no proper prefix works: return the whole command.</p>`,
  vi: `<p>Công cụ dòng lệnh quản lý phòng lab cho bạn gõ bất kỳ tiền tố nào của một lệnh, miễn không lệnh nào khác bắt đầu bằng nó — giống <code>git che</code> cho <code>checkout</code>. Trang trợ giúp muốn in cạnh mỗi lệnh <b>tiền tố phân biệt ngắn nhất</b> của nó.</p>
<p>Viết <code>abbreviations(commands)</code> (khác nhau hết, chữ thường) trả về mảng mà phần tử <code>i</code> là tiền tố ngắn nhất của <code>commands[i]</code> mà không lệnh nào khác bắt đầu bằng nó. Nếu <code>commands[i]</code> chính là tiền tố của một lệnh khác (<code>run</code> và <code>runall</code>), không tiền tố thật sự nào dùng được: trả nguyên lệnh.</p>`,
  dauVao: ['commands — array of distinct lowercase strings (length ≥ 1).', 'commands — mảng chuỗi chữ thường khác nhau (độ dài ≥ 1).'],
  dauRa: ['string[] — one abbreviation per command, same order.', 'string[] — một chữ viết tắt cho mỗi lệnh, cùng thứ tự.'],
  rangBuoc: [['0 ≤ n ≤ 8·10⁴; each command ≤ 20 characters.', '0 ≤ n ≤ 8·10⁴; mỗi lệnh ≤ 20 ký tự.'], ['Target: O(total characters). Comparing every pair is O(n² · L).', 'Mục tiêu: O(tổng số ký tự). So mọi cặp là O(n² · L).']],
  goiY: [
    ['A prefix is unambiguous exactly when only ONE command passes through its trie node.', 'Một tiền tố phân biệt được đúng khi chỉ MỘT lệnh đi qua nút trie của nó.'],
    ['Insert everything with a <code>pass</code> counter per node, then walk each command again and stop at the first node with <code>pass === 1</code>.', 'Chèn hết với bộ đếm <code>pass</code> trên mỗi nút, rồi đi lại từng lệnh và dừng ở nút đầu tiên có <code>pass === 1</code>.'],
    ['Alternative without a trie: sort the commands; the answer for a word needs 1 + max(common prefix with its sorted neighbours) characters.', 'Cách không cần trie: sắp các lệnh; đáp án cho một từ cần 1 + max(tiền tố chung với hai hàng xóm sau khi sắp) ký tự.'],
  ],
  loi: [
    ['Returning the first letter whenever it is unique "among first letters": uniqueness must hold for the whole prefix, not one position.', 'Trả chữ cái đầu khi nó "duy nhất trong các chữ đầu": tính duy nhất phải xét cả tiền tố, không chỉ một vị trí.'],
    ['Walking past the end of a command that is a prefix of another (<code>run</code> vs <code>runall</code>): <code>pass</code> never reaches 1 — return the full word instead of crashing or returning "".', 'Đi quá cuối một lệnh là tiền tố của lệnh khác (<code>run</code> với <code>runall</code>): <code>pass</code> không bao giờ về 1 — trả nguyên từ, đừng lỗi hay trả "".'],
    ['Checking each candidate prefix against all other commands: O(n² · L), the 8·10⁴-command check times out.', 'Kiểm mỗi tiền tố ứng viên với mọi lệnh khác: O(n² · L), kiểm 8·10⁴ lệnh hết giờ.'],
  ],
  gt: ['The node of prefix p is visited by exactly the commands that start with p, so <code>pass</code> on that node is how many commands p would match. The first node on a command\'s path with <code>pass = 1</code> is its shortest unambiguous prefix; if none exists, the command ends at a node shared with a longer command, and only the full name works (the CLI treats an exact match as winning). Two passes over all characters: O(total length) time and memory.', 'Nút của tiền tố p được đi qua bởi đúng các lệnh bắt đầu bằng p, nên <code>pass</code> ở nút đó là số lệnh mà p khớp. Nút đầu tiên trên đường đi của một lệnh có <code>pass = 1</code> là tiền tố phân biệt ngắn nhất; nếu không có, lệnh kết thúc ở một nút chung với lệnh dài hơn, và chỉ có tên đầy đủ dùng được (CLI coi khớp chính xác là thắng). Hai lượt qua mọi ký tự: O(tổng độ dài) thời gian và bộ nhớ.'],
  kn: ['trie', 'unique prefix'],
  tns: [tn('unambiguous prefix', 'tiền tố phân biệt (không nhập nhằng)'), tn('abbreviation', 'chữ viết tắt'), tn('longest common prefix', 'tiền tố chung dài nhất')],
  dau: `/**
 * commands: string[] — distinct
 * returns the shortest prefix of each command that no other command starts with
 */
function abbreviations(commands) {
  // Write your solution here
  return commands.map(c => c[0]);
}
`,
  giai: '// Reference solution — trie with pass counts; stop at the first node only one command goes through.\n' + nguon(abbreviations),
  viDu: vd('abbreviations', abbreviations,
    [[['checkout', 'cherry', 'commit', 'push', 'pull']], 'che… is shared by checkout and cherry, so they need "chec" and "cher"; "co" is enough for commit.', 'che… chung cho checkout và cherry, nên cần "chec" và "cher"; "co" là đủ cho commit.'],
    [[['run', 'runall', 'reset']], '"run" is a prefix of "runall": it must be typed in full.', '"run" là tiền tố của "runall": phải gõ đầy đủ.']),
  cases: [
    { args: [['checkout', 'cherry', 'commit', 'push', 'pull']] },
    { args: [['run', 'runall', 'reset']] },
    { args: [[]], moTa: ['No commands', 'Không có lệnh'] },
    { args: [['status']], an: true, moTa: ['One command ⇒ one letter', 'Một lệnh ⇒ một chữ'] },
    { args: [['a', 'ab', 'abc']], an: true },
    { args: [['log', 'login', 'logout', 'list']], an: true },
    { args: [['grade', 'grader', 'graph', 'group', 'g']], an: true },
    { args: [['zz', 'zy', 'yz']], an: true },
  ],
  perf: [{
    moTa: ['Performance: 80 000 commands (comparing every pair times out)', 'Hiệu năng: 80 000 lệnh (so mọi cặp thì hết giờ)'],
    than: 'var A = "abcdefghij", seen = new Set(), c = []; while (c.length < 80000) { var s = ""; var len = 5 + R(4); for (var i = 0; i < len; i++) s += A[R(10)]; if (!seen.has(s)) { seen.add(s); c.push(s); } } var r = abbreviations(c); var h = 0, tot = 0; for (var k = 0; k < r.length; k++) { tot += r[k].length; h = (h * 31 + r[k].length * 7 + r[k].charCodeAt(r[k].length - 1)) % 1000000007; } return { n: r.length, totalLen: tot, h: h };',
  }],
  saiMau: [
    { ten: ['Check each prefix against all others, O(n²·L)', 'Kiểm từng tiền tố với mọi lệnh khác, O(n²·L)'], chiHieuNang: true, ma: 'function abbreviations(commands) {\n  return commands.map(function (w, i) {\n    for (var k = 1; k <= w.length; k++) { var p = w.slice(0, k), ok = true; for (var j = 0; j < commands.length; j++) if (j !== i && commands[j].startsWith(p)) { ok = false; break; } if (ok) return p; }\n    return w;\n  });\n}\n' },
    { ten: ['Returns "" for a command that is a prefix of another', 'Trả "" cho lệnh là tiền tố của lệnh khác'], ma: 'function abbreviations(commands) {\n  return commands.map(function (w, i) {\n    for (var k = 1; k <= w.length; k++) { var p = w.slice(0, k), ok = true; for (var j = 0; j < commands.length; j++) if (j !== i && commands[j].startsWith(p)) { ok = false; break; } if (ok) return p; }\n    return "";\n  });\n}\n' },
  ],
});

/* ── 3. Trie có cờ kết thúc: thay mỗi từ bằng gốc ngắn nhất ── */
function normaliseTags(roots, text) {
  const root = {};                        // children by character; END marks the end of a registered root
  const END = '$';
  for (const r of roots) {
    let node = root;
    for (const ch of r) node = node[ch] || (node[ch] = {});
    node[END] = true;
  }
  if (text === '') return '';
  return text.split(' ').map((word) => {
    let node = root;
    for (let i = 0; i < word.length; i++) {
      node = node[word[i]];
      if (!node) return word;             // no root continues here ⇒ keep the word
      if (node[END]) return word.slice(0, i + 1); // the FIRST end we meet is the shortest root
    }
    return word;
  }).join(' ');
}
const T3 = bai({
  ten: 'Hashtag normaliser: replace each word by its shortest registered root', kho: 'MEDIUM', phut: 20, ham: 'normaliseTags',
  kieu: { args: ['string[]', 'string'], ra: 'string' },
  en: `<p>The campus social feed groups posts by topic: moderators register short <b>roots</b> (<code>react</code>, <code>java</code>, <code>intern</code>…), and before indexing a post every word that <b>starts with</b> a registered root is replaced by that root (<code>reacthooks → react</code>, <code>internship → intern</code>). If several roots fit, the <b>shortest</b> wins; a word that starts with no registered root is kept.</p>
<p>Write <code>normaliseTags(roots, text)</code>; <code>text</code> is lowercase words separated by single spaces. Return the normalised text. (Same idea as LeetCode "Replace Words".)</p>`,
  vi: `<p>Bảng tin mạng xã hội của trường nhóm bài theo chủ đề: người kiểm duyệt đăng ký các <b>gốc</b> ngắn (<code>react</code>, <code>java</code>, <code>intern</code>…), và trước khi đánh chỉ mục một bài, mọi từ <b>bắt đầu bằng</b> một gốc đã đăng ký được thay bằng gốc đó (<code>reacthooks → react</code>, <code>internship → intern</code>). Nếu nhiều gốc khớp, gốc <b>ngắn nhất</b> thắng; từ không khớp gốc nào thì giữ nguyên.</p>
<p>Viết <code>normaliseTags(roots, text)</code>; <code>text</code> là các từ chữ thường cách nhau đúng một dấu cách. Trả về văn bản đã chuẩn hoá. (Cùng ý với "Replace Words" trên LeetCode.)</p>`,
  dauVao: ['roots — array of lowercase strings (may repeat); text — lowercase words separated by single spaces (may be "").', 'roots — mảng chuỗi chữ thường (có thể trùng); text — các từ chữ thường cách nhau một dấu cách (có thể là "").'],
  dauRa: ['string — the text with each word replaced by its shortest matching root.', 'string — văn bản với mỗi từ được thay bằng gốc khớp ngắn nhất.'],
  rangBuoc: [['0 ≤ roots.length ≤ 2·10⁴ (each ≤ 10 chars); text has up to 2·10⁵ words (each ≤ 15 chars).', '0 ≤ roots.length ≤ 2·10⁴ (mỗi gốc ≤ 10 ký tự); text có tới 2·10⁵ từ (mỗi từ ≤ 15 ký tự).'], ['Target: O(total characters). Testing every root for every word is O(words · roots).', 'Mục tiêu: O(tổng số ký tự). Thử mọi gốc cho mọi từ là O(số từ · số gốc).']],
  goiY: [
    ['Put the roots in a trie with an "end of root" flag. Walking a word through the trie, the first flagged node you meet is the shortest root.', 'Đưa các gốc vào trie với cờ "kết thúc gốc". Đi một từ qua trie, nút có cờ đầu tiên gặp chính là gốc ngắn nhất.'],
    ['Stop early in both directions: at the first flagged node (answer found) and when the next character has no child (no root fits — keep the word).', 'Dừng sớm theo cả hai hướng: ở nút có cờ đầu tiên (đã có đáp án) và khi ký tự kế tiếp không có con (không gốc nào khớp — giữ nguyên từ).'],
  ],
  loi: [
    ['Using the LONGEST matching root (walking to the end of the word): <code>react</code> and <code>reacthooks</code> both registered ⇒ the answer is <code>react</code>.', 'Dùng gốc khớp DÀI nhất (đi tới cuối từ): đăng ký cả <code>react</code> và <code>reacthooks</code> ⇒ đáp án là <code>react</code>.'],
    ['Checking only whether the word is <i>in</i> the trie, forgetting the end flag: a path through <code>reac</code> is not a registered root.', 'Chỉ kiểm từ có <i>nằm trong</i> trie không mà quên cờ kết thúc: đường đi qua <code>reac</code> không phải là một gốc đã đăng ký.'],
    ['Looping over every root with <code>startsWith</code> for every word: 4·10⁹ checks on the big input.', 'Lặp mọi gốc bằng <code>startsWith</code> cho mọi từ: 4·10⁹ phép kiểm với đầu vào lớn.'],
    ['<code>"".split(" ")</code> is <code>[""]</code>: handle the empty text so you return "" (the reference does).', '<code>"".split(" ")</code> là <code>[""]</code>: xử lý văn bản rỗng để trả "" (lời giải mẫu có làm).'],
  ],
  gt: ['A word starts with root r exactly when r\'s end flag lies on the word\'s path in the trie, and the flags on that path appear in order of length — so the first one met is the shortest root, and the walk never needs more than min(|word|, longest root) steps. Building is O(Σ|roots|), rewriting O(Σ|words|) time; memory O(Σ|roots|). A Set of roots with "try every prefix length 1…10" is an equally fast alternative.', 'Một từ bắt đầu bằng gốc r đúng khi cờ kết thúc của r nằm trên đường đi của từ trong trie, và các cờ trên đường đó xuất hiện theo thứ tự độ dài — nên cờ gặp đầu tiên là gốc ngắn nhất, và đường đi không bao giờ cần quá min(|từ|, gốc dài nhất) bước. Dựng O(Σ|gốc|), viết lại O(Σ|từ|) thời gian; bộ nhớ O(Σ|gốc|). Một Set các gốc với "thử mọi độ dài tiền tố 1…10" là phương án nhanh ngang.'],
  kn: ['trie', 'end-of-word flag'],
  tns: [tn('root / stem', 'gốc từ'), tn('end-of-word flag', 'cờ kết thúc từ'), tn('normalisation', 'chuẩn hoá')],
  dau: `/**
 * roots: string[], text: string (words separated by single spaces)
 * returns the text with every word replaced by its shortest root (if any)
 */
function normaliseTags(roots, text) {
  // Write your solution here
  return text;
}
`,
  giai: '// Reference solution — trie of roots; the first end flag on a word\'s path is its shortest root.\n' + nguon(normaliseTags),
  viDu: vd('normaliseTags', normaliseTags,
    [[['react', 'intern', 'java'], 'looking for internship reacthooks javascript devs'], 'internship → intern, reacthooks → react, javascript → java; other words unchanged.', 'internship → intern, reacthooks → react, javascript → java; các từ khác giữ nguyên.'],
    [[['re', 'react'], 'reactnative rest'], 'Both roots fit "reactnative": the shorter "re" wins.', 'Cả hai gốc khớp "reactnative": gốc ngắn hơn "re" thắng.']),
  cases: [
    { args: [['react', 'intern', 'java'], 'looking for internship reacthooks javascript devs'] },
    { args: [['re', 'react'], 'reactnative rest'] },
    { args: [[], 'nothing changes here'], moTa: ['No roots', 'Không có gốc'] },
    { args: [['a'], ''], an: true, moTa: ['Empty text', 'Văn bản rỗng'] },
    { args: [['reac'], 'react rea reac'], an: true },
    { args: [['cat', 'cat', 'ca'], 'cattle cart cab c'], an: true },
    { args: [['spring', 'sprint', 'sp'], 'springboot sprintreview spa s'], an: true },
    { args: [['abc'], 'ab abc abcd'], an: true },
  ],
  perf: [{
    moTa: ['Performance: 20 000 roots, 200 000 words (trying every root per word times out)', 'Hiệu năng: 20 000 gốc, 200 000 từ (thử mọi gốc cho mỗi từ thì hết giờ)'],
    than: 'var A = "abcdefghijklmnop"; function w(len) { var s = ""; for (var i = 0; i < len; i++) s += A[R(16)]; return s; } var r = []; for (var i = 0; i < 20000; i++) r.push(w(4 + R(4))); var ws = []; for (var j = 0; j < 200000; j++) ws.push(w(3 + R(9))); var out = normaliseTags(r, ws.join(" ")); var h = 0; for (var k = 0; k < out.length; k += 7) h = (h * 31 + out.charCodeAt(k)) % 1000000007; return { len: out.length, h: h };',
  }],
  saiMau: [
    { ten: ['Every root for every word, O(words·roots)', 'Mọi gốc cho mọi từ, O(số từ·số gốc)'], chiHieuNang: true, ma: 'function normaliseTags(roots, text) {\n  if (text === "") return "";\n  return text.split(" ").map(function (w) { var best = null; for (var i = 0; i < roots.length; i++) if (w.startsWith(roots[i]) && (best === null || roots[i].length < best.length)) best = roots[i]; return best === null ? w : best; }).join(" ");\n}\n' },
    { ten: ['Longest matching root', 'Gốc khớp dài nhất'], ma: 'function normaliseTags(roots, text) {\n  if (text === "") return "";\n  return text.split(" ").map(function (w) { var best = null; for (var i = 0; i < roots.length; i++) if (w.startsWith(roots[i]) && (best === null || roots[i].length > best.length)) best = roots[i]; return best === null ? w : best; }).join(" ");\n}\n' },
  ],
});

/* ── 4. Từ dựng được từng chữ một ── */
function longestBuildable(words) {
  const root = { kids: {}, end: false };
  for (const w of words) {
    let node = root;
    for (const ch of w) node = node.kids[ch] || (node.kids[ch] = { kids: {}, end: false });
    node.end = true;
  }
  let best = '';
  // DFS only through nodes that are complete words: every prefix along the path is then in the list
  function dfs(node, path) {
    if (path.length > best.length || (path.length === best.length && path < best)) best = path;
    for (const ch of Object.keys(node.kids)) {
      const kid = node.kids[ch];
      if (kid.end) dfs(kid, path + ch);
    }
  }
  dfs(root, '');
  return best;
}
const T4 = bai({
  ten: 'Sticker quest: the longest word built one letter per level', kho: 'MEDIUM', phut: 20, ham: 'longestBuildable',
  kieu: { args: ['string[]'], ra: 'string' },
  en: `<p>In the club's chat app, a word sticker unlocks only if the word <b>without its last letter</b> is already unlocked: level 1 is any one-letter word, level 2 adds a letter to it, and so on. Given the dictionary <code>words</code> of the sticker pack, find the longest word that can be fully unlocked — i.e. every prefix of it (length 1, 2, …) is in <code>words</code>.</p>
<p>Write <code>longestBuildable(words)</code>; on ties return the alphabetically smallest; return <code>""</code> if no word qualifies. (Same idea as LeetCode "Longest Word in Dictionary".)</p>`,
  vi: `<p>Trong app chat của câu lạc bộ, một sticker chữ chỉ mở khoá khi từ đó <b>bỏ chữ cuối</b> đã được mở: cấp 1 là từ một chữ cái bất kỳ, cấp 2 thêm một chữ vào nó, cứ thế. Cho từ điển <code>words</code> của bộ sticker, tìm từ dài nhất mở khoá được trọn vẹn — tức là mọi tiền tố của nó (độ dài 1, 2, …) đều nằm trong <code>words</code>.</p>
<p>Viết <code>longestBuildable(words)</code>; hoà thì trả từ nhỏ nhất theo thứ tự từ điển; trả <code>""</code> nếu không từ nào đạt. (Cùng ý với "Longest Word in Dictionary" trên LeetCode.)</p>`,
  dauVao: ['words — array of lowercase strings (length ≥ 1, may repeat).', 'words — mảng chuỗi chữ thường (độ dài ≥ 1, có thể trùng).'],
  dauRa: ['string — the longest fully buildable word (alphabetically smallest on ties), or "".', 'string — từ dựng được dài nhất (hoà thì nhỏ nhất theo từ điển), hoặc "".'],
  rangBuoc: [['0 ≤ words.length ≤ 10⁵; each word ≤ 30 characters.', '0 ≤ words.length ≤ 10⁵; mỗi từ ≤ 30 ký tự.'], ['Target: O(total characters) with a trie (a Set + sort is O(n log n · L), also fine).', 'Mục tiêu: O(tổng số ký tự) với trie (Set + sắp là O(n log n · L), cũng ổn).']],
  goiY: [
    ['In a trie, "every prefix is a word" means every node on the path is marked as the end of a word.', 'Trong trie, "mọi tiền tố đều là từ" nghĩa là mọi nút trên đường đi đều được đánh dấu là kết thúc một từ.'],
    ['DFS from the root, but only step into children whose <code>end</code> flag is set. The deepest node reached is the answer; compare ties alphabetically.', 'DFS từ gốc, nhưng chỉ bước vào con có cờ <code>end</code>. Nút sâu nhất tới được là đáp án; hoà thì so theo thứ tự từ điển.'],
  ],
  loi: [
    ['Only checking that the word minus its last letter exists: <code>"ab"</code> may exist without <code>"a"</code> — every prefix must exist.', 'Chỉ kiểm từ bỏ chữ cuối có tồn tại: <code>"ab"</code> có thể có mà không có <code>"a"</code> — mọi tiền tố đều phải có.'],
    ['Forgetting the tie-break: two buildable words of the same length ⇒ return the alphabetically smaller one.', 'Quên luật hoà: hai từ dựng được cùng độ dài ⇒ trả từ nhỏ hơn theo thứ tự từ điển.'],
    ['Returning the longest word in the list whether or not it is buildable.', 'Trả từ dài nhất danh sách bất kể có dựng được hay không.'],
  ],
  gt: ['A word is buildable exactly when all nodes on its trie path carry the end flag, so a DFS that only enters flagged children visits precisely the buildable words; the deepest one (alphabetically smallest on ties) is the answer. Building is O(Σ|w|) and the DFS visits each node at most once: O(total characters) time and memory. Equivalent approach: sort words, then keep a Set of buildable words, adding w when w without its last letter is already in the Set.', 'Một từ dựng được đúng khi mọi nút trên đường đi trong trie đều có cờ kết thúc, nên DFS chỉ đi vào con có cờ sẽ thăm đúng các từ dựng được; từ sâu nhất (hoà thì nhỏ nhất theo từ điển) là đáp án. Dựng O(Σ|w|) và DFS thăm mỗi nút tối đa một lần: O(tổng số ký tự) thời gian và bộ nhớ. Cách tương đương: sắp các từ, giữ một Set các từ dựng được, thêm w khi w bỏ chữ cuối đã nằm trong Set.'],
  kn: ['trie', 'DFS'],
  tns: [tn('buildable word', 'từ dựng được'), tn('tie-break', 'luật phân xử khi hoà'), tn('lexicographic order', 'thứ tự từ điển')],
  dau: `/**
 * words: string[]
 * returns the longest word whose every prefix is in words (alphabetically smallest on ties), or ""
 */
function longestBuildable(words) {
  // Write your solution here
  return words.reduce((a, b) => (b.length > a.length ? b : a), '');
}
`,
  giai: '// Reference solution — trie + DFS that only steps through nodes ending a word.\n' + nguon(longestBuildable),
  viDu: vd('longestBuildable', longestBuildable,
    [[['c', 'co', 'cod', 'code', 'coder', 'b', 'bu', 'bug', 'bugs']], 'Both chains are complete; "coder" (5) beats "bugs" (4).', 'Cả hai chuỗi đều trọn; "coder" (5) hơn "bugs" (4).'],
    [[['a', 'ap', 'app', 'appl', 'apply', 'apple', 'banana']], '"apply" and "apple" both work: the alphabetically smaller "apple" wins; "banana" has no prefixes.', '"apply" và "apple" đều được: "apple" nhỏ hơn theo từ điển thắng; "banana" không có tiền tố nào.']),
  cases: [
    { args: [['c', 'co', 'cod', 'code', 'coder', 'b', 'bu', 'bug', 'bugs']] },
    { args: [['a', 'ap', 'app', 'appl', 'apply', 'apple', 'banana']] },
    { args: [['hello', 'world']], moTa: ['No one-letter start ⇒ ""', 'Không có từ một chữ ⇒ ""'] },
    { args: [[]], an: true },
    { args: [['z', 'y', 'x']], an: true, moTa: ['All length 1 ⇒ smallest', 'Đều dài 1 ⇒ nhỏ nhất'] },
    { args: [['a', 'ab', 'abc', 'abcd', 'b', 'abd', 'abde', 'abdef', 'ac']], an: true },
    { args: [['ab', 'abc', 'abcd']], an: true, moTa: ['Missing "a"', 'Thiếu "a"'] },
    { args: [['m', 'm', 'ma', 'mat', 'math', 'mb', 'mba', 'mbaa']], an: true },
  ],
  saiMau: [
    { ten: ['Checks only the word minus its last letter', 'Chỉ kiểm từ bỏ chữ cuối'], ma: 'function longestBuildable(words) {\n  var s = new Set(words), best = "";\n  words.forEach(function (w) { if ((w.length === 1 || s.has(w.slice(0, -1))) && (w.length > best.length || (w.length === best.length && w < best))) best = w; });\n  return best;\n}\n' },
    { ten: ['No alphabetical tie-break', 'Không phân xử hoà theo từ điển'], ma: 'function longestBuildable(words) {\n  var s = new Set(words), best = "";\n  words.forEach(function (w) { for (var k = 1; k < w.length; k++) if (!s.has(w.slice(0, k))) return; if (w.length > best.length) best = w; });\n  return best;\n}\n' },
  ],
});

/* ── 5. Trie đảo ngược cho luồng ký tự ── */
function bannedAlerts(banned, stream) {
  const root = {};
  let maxLen = 0;
  for (const w of banned) {                 // insert each word REVERSED: we read the stream backwards from the newest char
    let node = root;
    for (let i = w.length - 1; i >= 0; i--) node = node[w[i]] || (node[w[i]] = {});
    node.$ = true;
    if (w.length > maxLen) maxLen = w.length;
  }
  const alerts = [];
  for (let i = 0; i < stream.length; i++) {
    let node = root;
    // walk back at most maxLen characters; stop as soon as the path breaks or a word ends here
    for (let j = i; j >= 0 && j > i - maxLen; j--) {
      node = node[stream[j]];
      if (!node) break;
      if (node.$) { alerts.push(i); break; }
    }
  }
  return alerts;
}
const T5 = bai({
  ten: 'Livestream chat filter: the moments a banned word has just been typed', kho: 'HARD', phut: 35, ham: 'bannedAlerts',
  kieu: { args: ['string[]', 'string'], ra: 'int[]' },
  en: `<p>The club's livestream receives the chat as one long stream of characters, one at a time. Every time a new character arrives, the moderation bot must decide <b>immediately</b> whether some banned word <b>ends right here</b> — i.e. the last characters received spell a word from <code>banned</code>.</p>
<p>Write <code>bannedAlerts(banned, stream)</code> returning, in increasing order, every index <code>i</code> of <code>stream</code> such that some banned word ends at position <code>i</code> (report each index once, even if several words end there). (Same idea as LeetCode "Stream of Characters".)</p>`,
  vi: `<p>Buổi livestream của câu lạc bộ nhận phần chat như một luồng ký tự dài, từng ký tự một. Mỗi khi có ký tự mới, bot kiểm duyệt phải quyết định <b>ngay</b> xem có từ cấm nào <b>vừa kết thúc ở đây</b> không — tức là các ký tự nhận được cuối cùng ghép thành một từ trong <code>banned</code>.</p>
<p>Viết <code>bannedAlerts(banned, stream)</code> trả về, theo thứ tự tăng, mọi chỉ số <code>i</code> của <code>stream</code> sao cho có một từ cấm kết thúc ở vị trí <code>i</code> (mỗi chỉ số báo một lần, dù nhiều từ cùng kết thúc ở đó). (Cùng ý với "Stream of Characters" trên LeetCode.)</p>`,
  dauVao: ['banned — array of non-empty lowercase strings; stream — lowercase string.', 'banned — mảng chuỗi chữ thường không rỗng; stream — chuỗi chữ thường.'],
  dauRa: ['number[] — ascending indices where a banned word ends.', 'number[] — các chỉ số tăng dần nơi một từ cấm kết thúc.'],
  rangBuoc: [['0 ≤ banned.length ≤ 2·10⁴, each word ≤ 20 characters; 0 ≤ stream.length ≤ 2·10⁵.', '0 ≤ banned.length ≤ 2·10⁴, mỗi từ ≤ 20 ký tự; 0 ≤ stream.length ≤ 2·10⁵.'], ['Target: O(stream.length · longest word). Checking every banned word at every position is O(stream · words).', 'Mục tiêu: O(độ dài stream · từ dài nhất). Kiểm mọi từ cấm ở mọi vị trí là O(stream · số từ).']],
  goiY: [
    ['When character i arrives, the question is about the SUFFIXES of what you have received. A trie answers prefix questions — so insert the banned words reversed.', 'Khi ký tự i tới, câu hỏi là về các HẬU TỐ của những gì đã nhận. Trie trả lời câu hỏi tiền tố — nên hãy chèn các từ cấm theo chiều ngược.'],
    ['From position i walk backwards (i, i − 1, …) down the reversed trie; stop when the path breaks or you hit an end flag (alert at i).', 'Từ vị trí i đi lùi (i, i − 1, …) xuống trie đảo; dừng khi đường đi đứt hoặc gặp cờ kết thúc (báo động ở i).'],
    ['The walk never needs more than the length of the longest banned word, so each new character costs at most 20 steps.', 'Đường đi lùi không bao giờ cần quá độ dài từ cấm dài nhất, nên mỗi ký tự mới tốn tối đa 20 bước.'],
  ],
  loi: [
    ['Checking every banned word with <code>endsWith</code> at every position: 2·10⁵ × 2·10⁴ = 4·10⁹ checks ⇒ times out.', 'Kiểm mọi từ cấm bằng <code>endsWith</code> ở mọi vị trí: 2·10⁵ × 2·10⁴ = 4·10⁹ lần kiểm ⇒ hết giờ.'],
    ['Inserting the words forwards and walking forwards from each start: that finds where words START, and reports the wrong index (or needs future characters a live bot does not have).', 'Chèn từ theo chiều xuôi và đi xuôi từ mỗi điểm bắt đầu: cách đó tìm nơi từ BẮT ĐẦU, và báo sai chỉ số (hoặc cần ký tự tương lai mà bot trực tiếp không có).'],
    ['Reporting the same index twice when two words end there (<code>"bad"</code> and <code>"ad"</code>).', 'Báo cùng một chỉ số hai lần khi hai từ cùng kết thúc ở đó (<code>"bad"</code> và <code>"ad"</code>).'],
    ['Breaking at the first end flag is fine (one alert per index), but breaking when a node has no end flag is not — a longer word may still end further back.', 'Dừng ở cờ kết thúc đầu tiên thì đúng (một báo động mỗi chỉ số), nhưng dừng khi nút không có cờ thì sai — một từ dài hơn vẫn có thể kết thúc xa hơn về phía sau.'],
  ],
  gt: ['A banned word ends at i exactly when it is a suffix of stream[0..i], i.e. its reverse is a prefix of stream read backwards from i. The reversed trie lets one backward walk test every banned word at once, and the walk is cut off by the trie depth (≤ 20) or a missing child. Total O(stream · maxLen) time, O(Σ|banned|) memory — the right shape for a live filter, which can only look at characters already received. Aho–Corasick reaches O(stream + Σ|banned| + alerts) and is the industrial version.', 'Một từ cấm kết thúc ở i đúng khi nó là hậu tố của stream[0..i], tức là chuỗi đảo của nó là tiền tố của stream đọc ngược từ i. Trie đảo cho phép một lượt đi lùi kiểm mọi từ cấm cùng lúc, và lượt đi bị chặn bởi độ sâu trie (≤ 20) hoặc một con không tồn tại. Tổng O(stream · maxLen) thời gian, O(Σ|banned|) bộ nhớ — đúng dạng cho bộ lọc trực tiếp, vốn chỉ nhìn được các ký tự đã nhận. Aho–Corasick đạt O(stream + Σ|banned| + số báo động) và là phiên bản công nghiệp.'],
  kn: ['trie', 'reversed trie', 'streaming'],
  tns: [tn('suffix', 'hậu tố'), tn('reversed trie', 'trie đảo ngược'), tn('Aho–Corasick', 'thuật toán Aho–Corasick', 'trie + liên kết thất bại, khớp nhiều mẫu một lượt.')],
  dau: `/**
 * banned: string[], stream: string
 * returns every index i (ascending) where some banned word ends at stream[i]
 */
function bannedAlerts(banned, stream) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — banned words in a REVERSED trie; from each new character walk backwards at most maxLen steps.\n' + nguon(bannedAlerts),
  viDu: vd('bannedAlerts', bannedAlerts,
    [[['spam', 'scam', 'am'], 'iamscammed'], '"am" ends at 2; "scam" (and "am") end at 6 — one alert per index.', '"am" kết thúc ở 2; "scam" (và "am") kết thúc ở 6 — mỗi chỉ số một báo động.'],
    [[['bad', 'badword'], 'abadwordx'], '"bad" ends at 3, "badword" at 7.', '"bad" kết thúc ở 3, "badword" ở 7.']),
  cases: [
    { args: [['spam', 'scam', 'am'], 'iamscammed'] },
    { args: [['bad', 'badword'], 'abadwordx'] },
    { args: [['x'], ''], moTa: ['Empty stream', 'Luồng rỗng'] },
    { args: [[], 'hello'], an: true, moTa: ['No banned words', 'Không có từ cấm'] },
    { args: [['aa'], 'aaaa'], an: true, moTa: ['Overlapping matches', 'Khớp chồng lên nhau'] },
    { args: [['abc', 'c'], 'abcabc'], an: true },
    { args: [['longword', 'word'], 'swordlongwordd'], an: true },
    { args: [['q'], 'qqq'], an: true },
    { args: [['xyz'], 'xyxyzxyz'], an: true },
  ],
  perf: [{
    moTa: ['Performance: 20 000 banned words, a 200 000-character stream (checking every word at every position times out)', 'Hiệu năng: 20 000 từ cấm, luồng 200 000 ký tự (kiểm mọi từ ở mọi vị trí thì hết giờ)'],
    than: 'var A = "abcd"; function w(len) { var s = ""; for (var i = 0; i < len; i++) s += A[R(4)]; return s; } var b = []; for (var i = 0; i < 20000; i++) b.push(w(8 + R(13))); var st = w(200000); var r = bannedAlerts(b, st); var h = 0; for (var k = 0; k < r.length; k++) h = (h * 31 + r[k]) % 1000000007; return { count: r.length, first: r.slice(0, 5), h: h };',
  }],
  saiMau: [
    { ten: ['endsWith for every word at every position', 'endsWith cho mọi từ ở mọi vị trí'], chiHieuNang: true, ma: 'function bannedAlerts(banned, stream) {\n  var out = [];\n  for (var i = 0; i < stream.length; i++) {\n    for (var k = 0; k < banned.length; k++) { var w = banned[k], L = w.length; if (L <= i + 1 && stream.substr(i - L + 1, L) === w) { out.push(i); break; } }\n  }\n  return out;\n}\n' },
    { ten: ['Reports the start index instead of the end', 'Báo chỉ số bắt đầu thay vì kết thúc'], ma: 'function bannedAlerts(banned, stream) {\n  var out = [];\n  for (var i = 0; i < stream.length; i++) for (var k = 0; k < banned.length; k++) if (stream.startsWith(banned[k], i)) { out.push(i); break; }\n  return out;\n}\n' },
  ],
});

/* ── 6. Trie + DFS trên lưới: tìm mọi từ một lượt ── */
function traceableWords(board, words) {
  const root = {};                        // children by letter; '$' stores the word that ends at the node
  for (const w of words) {
    let node = root;
    for (const ch of w) node = node[ch] || (node[ch] = {});
    node.$ = w;
  }
  const R = board.length, C = R ? board[0].length : 0;
  const used = board.map(() => new Array(C).fill(false));
  const found = [];
  function dfs(r, c, node) {
    const next = node[board[r][c]];
    if (!next) return;                    // no dictionary word continues with this letter: prune
    if (next.$ !== undefined) { found.push(next.$); delete next.$; } // report each word once
    used[r][c] = true;                    // a tile can be used once per word
    if (r > 0 && !used[r - 1][c]) dfs(r - 1, c, next);
    if (r + 1 < R && !used[r + 1][c]) dfs(r + 1, c, next);
    if (c > 0 && !used[r][c - 1]) dfs(r, c - 1, next);
    if (c + 1 < C && !used[r][c + 1]) dfs(r, c + 1, next);
    used[r][c] = false;                   // undo for other paths
  }
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) dfs(r, c, root);
  return found.sort();
}
const T6 = bai({
  ten: 'Club night word grid: every dictionary word you can trace', kho: 'HARD', phut: 40, ham: 'traceableWords',
  kieu: { args: ['string[]', 'string[]'], ra: 'string[]' },
  en: `<p>At the English club's game night, a grid of letter tiles <code>board</code> (rows given as strings of equal length) is laid on the table. A word can be <b>traced</b> by starting on any tile and moving up/down/left/right to a neighbouring tile for each next letter, <b>never using the same tile twice</b> in one word.</p>
<p>Write <code>traceableWords(board, words)</code> returning every word of the dictionary <code>words</code> that can be traced, <b>without duplicates</b>, sorted alphabetically. (Same idea as LeetCode "Word Search II".)</p>`,
  vi: `<p>Ở buổi chơi của câu lạc bộ tiếng Anh, một lưới ô chữ <code>board</code> (mỗi hàng là một chuỗi, các hàng dài bằng nhau) được bày trên bàn. Một từ <b>vẽ được</b> nếu bắt đầu ở ô bất kỳ và với mỗi chữ kế tiếp đi lên/xuống/trái/phải sang ô kề, <b>không dùng một ô hai lần</b> trong cùng một từ.</p>
<p>Viết <code>traceableWords(board, words)</code> trả về mọi từ trong từ điển <code>words</code> vẽ được, <b>không trùng</b>, sắp theo thứ tự từ điển. (Cùng ý với "Word Search II" trên LeetCode.)</p>`,
  dauVao: ['board — array of equal-length lowercase strings (may be empty); words — array of non-empty lowercase strings (may repeat).', 'board — mảng chuỗi chữ thường dài bằng nhau (có thể rỗng); words — mảng chuỗi chữ thường không rỗng (có thể trùng).'],
  dauRa: ['string[] — distinct traceable words, sorted.', 'string[] — các từ vẽ được, không trùng, đã sắp.'],
  rangBuoc: [['board up to 12 × 12; up to 3·10⁴ words of length ≤ 10.', 'board tối đa 12 × 12; tới 3·10⁴ từ độ dài ≤ 10.'], ['Target: one DFS over the board guided by a trie of all words, instead of one DFS per word.', 'Mục tiêu: một lượt DFS trên lưới dẫn đường bởi trie của mọi từ, thay vì một lượt DFS cho mỗi từ.']],
  goiY: [
    ['Searching word by word repeats the same walks for words that share a prefix. Put every word in a trie and walk the board and the trie together.', 'Tìm từng từ một lặp lại cùng những đường đi cho các từ chung tiền tố. Đưa mọi từ vào trie rồi đi lưới và trie cùng lúc.'],
    ['DFS(r, c, node): move to <code>node[board[r][c]]</code>; if it does not exist, prune. Mark the tile used, recurse to the 4 neighbours, unmark (backtracking).', 'DFS(r, c, node): đi tới <code>node[board[r][c]]</code>; không tồn tại thì cắt nhánh. Đánh dấu ô đã dùng, đệ quy sang 4 ô kề, bỏ đánh dấu (quay lui).'],
    ['Store the whole word at its end node; when you reach it, record it and delete the mark so it is reported once.', 'Lưu cả từ ở nút kết thúc của nó; khi tới đó, ghi lại rồi xoá dấu để chỉ báo một lần.'],
  ],
  loi: [
    ['Forgetting to mark tiles: <code>"aba"</code> is reported on a board <code>["ab"]</code> by bouncing a → b → a on the same tile.', 'Quên đánh dấu ô: <code>"aba"</code> bị báo trên lưới <code>["ab"]</code> do nảy a → b → a trên cùng một ô.'],
    ['Not unmarking after the recursion: tiles stay blocked for paths that start elsewhere, and valid words are missed.', 'Không bỏ đánh dấu sau đệ quy: ô bị chặn mãi cho các đường bắt đầu ở chỗ khác, bỏ sót từ hợp lệ.'],
    ['Reporting a word every time it is traced (or once per copy in the dictionary): the output must have no duplicates.', 'Báo một từ mỗi lần vẽ được nó (hoặc một lần cho mỗi bản trong từ điển): kết quả không được trùng.'],
    ['Forgetting to sort the result.', 'Quên sắp xếp kết quả.'],
  ],
  gt: ['Words that share a prefix share the same path in the trie, so one backtracking DFS from every tile explores each board path at most once for all words together, and stops as soon as no word continues (the trie child is missing). Deleting the end mark after a hit prevents duplicates. In the worst case the DFS is exponential in the word length (≤ 4 · 3^(L−1) paths per start tile), but it is bounded by L ≤ 10 and by the trie\'s pruning; building the trie is O(Σ|w|). Per-word search multiplies the whole board search by the number of words.', 'Các từ chung tiền tố đi chung một đường trong trie, nên một lượt DFS quay lui từ mỗi ô khám phá mỗi đường trên lưới tối đa một lần cho mọi từ cùng lúc, và dừng ngay khi không từ nào đi tiếp (con trong trie không có). Xoá dấu kết thúc sau khi tìm thấy ngăn báo trùng. Trường hợp xấu nhất DFS là mũ theo độ dài từ (≤ 4 · 3^(L−1) đường mỗi ô xuất phát), nhưng bị chặn bởi L ≤ 10 và việc cắt nhánh của trie; dựng trie O(Σ|w|). Tìm từng từ nhân toàn bộ lượt tìm trên lưới lên theo số từ.'],
  kn: ['trie', 'backtracking', 'grid DFS'],
  tns: [tn('backtracking', 'quay lui'), tn('pruning', 'cắt nhánh'), tn('visited mark', 'dấu đã thăm')],
  dau: `/**
 * board: string[] — rows of letters, words: string[]
 * returns the distinct traceable words, sorted
 */
function traceableWords(board, words) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution — one backtracking DFS over the board, guided by a trie of all words.\n' + nguon(traceableWords),
  viDu: vd('traceableWords', traceableWords,
    [[['code', 'lpie', 'abug'], ['code', 'cold', 'bug', 'pie', 'cope', 'lab', 'clap']], 'code (row 0), bug (row 2), pie (row 1) trace directly; lab goes l → a → b down then right; cope, cold, clap cannot be traced.', 'code (hàng 0), bug (hàng 2), pie (hàng 1) vẽ thẳng; lab đi l → a → b xuống rồi sang phải; cope, cold, clap không vẽ được.'],
    [[['ab'], ['aba', 'ab', 'ba', 'ab']], '"aba" would need the "a" tile twice; "ab" is listed twice but reported once.', '"aba" phải dùng ô "a" hai lần; "ab" có hai lần trong từ điển nhưng chỉ báo một lần.']),
  cases: [
    { args: [['code', 'lpie', 'abug'], ['code', 'cold', 'bug', 'pie', 'cope', 'lab', 'clap']] },
    { args: [['ab'], ['aba', 'ab', 'ba', 'ab']] },
    { args: [[], ['a']], moTa: ['Empty board', 'Lưới rỗng'] },
    { args: [['a'], ['a', 'aa', 'b']], an: true },
    { args: [['aa', 'aa'], ['aaaa', 'aaaaa', 'aaa']], an: true, moTa: ['Four tiles: "aaaaa" needs a fifth', 'Bốn ô: "aaaaa" cần ô thứ năm'] },
    { args: [['abc', 'fed', 'ghi'], ['abcdefghi', 'adg', 'cfi', 'abed', 'ihgfedcba', 'aei']], an: true },
    { args: [['oaan', 'etae', 'ihkr', 'iflv'], ['oath', 'pea', 'eat', 'rain', 'hike', 'tea', 'ate', 'eta', 'neat']], an: true },
    { args: [['xy', 'zw'], []], an: true, moTa: ['Empty dictionary', 'Từ điển rỗng'] },
    { args: [['abab', 'baba'], ['abab', 'baba', 'abba', 'aabb', 'bab']], an: true },
  ],
  saiMau: [
    { ten: ['Never marks tiles as used', 'Không đánh dấu ô đã dùng'], ma: 'function traceableWords(board, words) {\n  var R = board.length, C = R ? board[0].length : 0, out = new Set();\n  function go(r, c, w, k) { if (board[r][c] !== w[k]) return false; if (k === w.length - 1) return true; var d = [[1,0],[-1,0],[0,1],[0,-1]]; for (var i = 0; i < 4; i++) { var nr = r + d[i][0], nc = c + d[i][1]; if (nr >= 0 && nr < R && nc >= 0 && nc < C && go(nr, nc, w, k + 1)) return true; } return false; }\n  words.forEach(function (w) { for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) if (go(r, c, w, 0)) out.add(w); });\n  return Array.from(out).sort();\n}\n' },
    { ten: ['Duplicates when a word is listed twice', 'Trùng khi một từ có hai lần trong từ điển'], ma: 'function traceableWords(board, words) {\n  var R = board.length, C = R ? board[0].length : 0, out = [];\n  var used = board.map(function () { return new Array(C).fill(false); });\n  function go(r, c, w, k) { if (board[r][c] !== w[k]) return false; if (k === w.length - 1) return true; used[r][c] = true; var d = [[1,0],[-1,0],[0,1],[0,-1]], ok = false; for (var i = 0; i < 4 && !ok; i++) { var nr = r + d[i][0], nc = c + d[i][1]; if (nr >= 0 && nr < R && nc >= 0 && nc < C && !used[nr][nc]) ok = go(nr, nc, w, k + 1); } used[r][c] = false; return ok; }\n  words.forEach(function (w) { var hit = false; for (var r = 0; r < R && !hit; r++) for (var c = 0; c < C && !hit; c++) hit = go(r, c, w, 0); if (hit) out.push(w); });\n  return out.sort();\n}\n' },
  ],
});

export default mod('dsa-5-5-trie', '5.5 Tries: prefix counts, unique prefixes, roots, streams and word grids', [T1, T2, T3, T4, T5, T6]);
