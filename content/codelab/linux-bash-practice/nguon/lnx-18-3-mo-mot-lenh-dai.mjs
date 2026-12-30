/** 18.3 — Mổ lệnh bằng mã: cắt ở ; && || |, cắt thành từ, tìm mọi dấu >. Lời giải 2 đã so với bash thật (nguon/_so-bash.mjs). */
import { doiDau, goi, hien, jsBai, KHOA, nguon, tn } from './_lnx.mjs';

/* ── 1. Cắt thành từng lệnh ── */
function splitCommands(line) {
  // Walk through the line once. "quote" remembers which quote is open, or '' when none is.
  const parts = [];
  let part = '';
  let quote = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {                       // inside quotes nothing is special except the closing quote
      if (c === quote) quote = '';
      part += c;
    } else if (c === "'" || c === '"') {
      quote = c;
      part += c;
    } else if (c === ';' || c === '|' || (c === '&' && line[i + 1] === '&')) {
      parts.push(part.trim());
      part = '';
      if (line[i + 1] === c) i++;      // && and || are two characters long
    } else {
      part += c;
    }
  }
  parts.push(part.trim());
  return parts.filter(Boolean);
}
const E1 = jsBai({
  ten: '18.3-1 — Cut a line into its commands', kho: 'MEDIUM', phut: 20,
  en: `<p>This is cut 1 from the lesson. Write <code>splitCommands(line)</code>: it returns a list of the commands in the line. Cut at <code>;</code>, <code>&amp;&amp;</code>, <code>||</code> and <code>|</code>, but never inside single or double quotes. Remove spaces at both ends of every piece and leave out empty pieces.</p>${hien('cd app && npm test | tail -3\n⇒ ["cd app", "npm test", "tail -3"]')}<p>A single <code>&amp;</code> (as in <code>2&gt;&amp;1</code>) is not a place to cut in this exercise.</p>`,
  vi: `<p>Đây là nhát cắt 1 trong bài. Viết <code>splitCommands(line)</code>: trả về danh sách các lệnh trong dòng. Cắt ở <code>;</code>, <code>&amp;&amp;</code>, <code>||</code> và <code>|</code>, nhưng không bao giờ cắt bên trong nháy đơn hay nháy kép. Bỏ dấu cách ở hai đầu mỗi mảnh và bỏ mảnh rỗng.</p>${hien('cd app && npm test | tail -3\n⇒ ["cd app", "npm test", "tail -3"]')}<p>Một dấu <code>&amp;</code> đứng riêng (như trong <code>2&gt;&amp;1</code>) thì đề này không cắt.</p>`,
  goiY: [['Go through the line character by character and remember whether a quote is open.', 'Đi qua dòng chữ từng ký tự một và nhớ xem có dấu nháy nào đang mở không.'], ['When you find the second & or |, skip it with i++.', 'Gặp dấu & hay | thứ hai thì bỏ qua nó bằng i++.'], ['Do not forget the last piece after the loop.', 'Đừng quên mảnh cuối cùng sau khi hết vòng lặp.']],
  loi: [['line.split(/[;|]/) also cuts inside awk \'{print $1 "|" $2}\'.', 'line.split(/[;|]/) cắt luôn bên trong awk \'{print $1 "|" $2}\'.'], ['A " inside single quotes does not open anything: only the quote that opened can close.', 'Dấu " nằm trong nháy đơn không mở ra gì cả: nháy nào mở thì chỉ nháy đó đóng được.']],
  gt: ['Whoever reads a command without looking at the quotes cuts in the wrong place, a person as well as a program. The same idea stands in every real shell: one character after the other, and a memory for the open quote.', 'Đọc lệnh mà không nhìn dấu nháy thì cắt sai chỗ, người cũng vậy mà chương trình cũng vậy. Shell thật nào cũng làm theo đúng ý này: đi từng ký tự một, và nhớ dấu nháy đang mở.'],
  kn: ['parsing', 'quoting'], tns: [tn('delimiter', 'dấu ngăn cách', 'Ký tự cho biết chỗ một phần kết thúc.')],
  dau: `/** ⇒ list of commands, for example ["cd app", "npm test"] */
function splitCommands(line) {
  // This version ignores quotes. Repair it.
  return line.split(/&&|\\|\\||[;|]/).map((x) => x.trim()).filter(Boolean);
}
`,
  giai: '// Reference solution\n' + nguon(splitCommands),
  cases: [
    { goi: goi('splitCommands', 'cd app && npm test | tail -3') },
    { goi: goi('splitCommands', 'awk \'{print $1 "|" $2}\' a.txt | sort'), moTa: ['A | inside quotes', 'Dấu | nằm trong nháy'] },
    { goi: goi('splitCommands', 'npm test || echo "failed; look at the log" ; date') },
    { goi: goi('splitCommands', 'ls'), an: true },
    { goi: goi('splitCommands', "ssh an@server 'cd /srv && git pull'; echo done"), an: true, moTa: ['A whole command line inside quotes', 'Cả một dòng lệnh nằm trong nháy'] },
    { goi: goi('splitCommands', 'make > log.txt 2>&1 && echo ok;'), an: true, moTa: ['2>&1 and an empty last piece', '2>&1 và mảnh cuối rỗng'] },
    { goi: goi('splitCommands', `echo "it's" | wc -c`), an: true, moTa: ['An apostrophe inside double quotes', 'Dấu nháy đơn nằm trong nháy kép'] },
  ],
});

/* ── 2. Cắt thành từ như shell ── */
function toWords(command) {
  // Same walk as before, but quotes disappear and spaces outside quotes end a word.
  const words = [];
  let word = null;                     // null = no word started yet, '' = an empty word like ""
  let quote = '';
  for (const c of command) {
    if (quote) {
      if (c === quote) quote = '';
      else word += c;
    } else if (c === "'" || c === '"') {
      quote = c;
      word = word ?? '';
    } else if (c === ' ') {
      if (word !== null) words.push(word);
      word = null;
    } else {
      word = (word ?? '') + c;
    }
  }
  if (word !== null) words.push(word);
  return words;
}
const E2 = jsBai({
  ten: '18.3-2 — What does the program receive?', kho: 'MEDIUM', phut: 20,
  en: `<p>Write <code>toWords(command)</code>. It returns the words exactly as the program receives them: cut at spaces, but not inside quotes, and the quotes themselves are gone. There are no variables, stars or backslashes in this exercise.</p>${hien('rm -v "ghi chu.txt"      ⇒ ["rm", "-v", "ghi chu.txt"]\nrm -rf ./build /         ⇒ ["rm", "-rf", "./build", "/"]')}<p>With such a function you see at once when a space has turned one target into two.</p>`,
  vi: `<p>Viết <code>toWords(command)</code>. Nó trả về các từ đúng như chương trình nhận được: cắt ở dấu cách, nhưng không cắt trong nháy, và bản thân dấu nháy thì biến mất. Đề này không có biến, dấu sao hay gạch chéo ngược.</p>${hien('rm -v "ghi chu.txt"      ⇒ ["rm", "-v", "ghi chu.txt"]\nrm -rf ./build /         ⇒ ["rm", "-rf", "./build", "/"]')}<p>Có hàm này, bạn thấy ngay lúc một dấu cách biến một mục tiêu thành hai.</p>`,
  goiY: [['Text next to a quote belongs to the same word: a"b c"d is one word.', 'Chữ dính liền với dấu nháy thuộc cùng một từ: a"b c"d là một từ.'], ['Two spaces in a row do not make an empty word, but "" does.', 'Hai dấu cách liền nhau không tạo ra từ rỗng, còn "" thì có.'], ['Use null for “no word started”.', 'Dùng null để nói “chưa bắt đầu từ nào”.']],
  loi: [['command.split(" ") breaks "ghi chu.txt" into two words that still carry a quote.', 'command.split(" ") chẻ "ghi chu.txt" thành hai từ còn dính dấu nháy.'], ['Treating "" as nothing. For a program an empty word is a real argument.', 'Coi "" là không có gì. Với chương trình, một từ rỗng vẫn là một đối số thật.']],
  gt: ['This is what a shell does before it starts a program, and what printf \'[%s]\\n\' makes visible. The Bumblebee accident (rm -rf /usr /lib/…) is one single space in this function.', 'Đây là việc shell làm trước khi khởi động một chương trình, và printf \'[%s]\\n\' cho bạn thấy nó. Tai nạn của Bumblebee (rm -rf /usr /lib/…) chính là một dấu cách trong hàm này.'],
  kn: ['word splitting', 'quoting'], tns: [tn('argument', 'đối số', 'Một từ được đưa cho chương trình.')],
  dau: `/** ⇒ list of words as the program receives them */
function toWords(command) {
  // Write your solution here
  return command.split(' ');
}
`,
  giai: '// Reference solution\n' + nguon(toWords),
  cases: [
    { goi: goi('toWords', 'rm -v "ghi chu.txt"') },
    { goi: goi('toWords', 'rm -rf ./build /'), moTa: ['One space too many', 'Thừa một dấu cách'] },
    { goi: goi('toWords', "grep  -n 'a \"b\" c'   f.txt"), moTa: ['Quotes inside quotes, several spaces', 'Nháy trong nháy, nhiều dấu cách'] },
    { goi: goi('toWords', 'echo a"b c"d'), an: true, moTa: ['Text next to a quote', 'Chữ dính liền dấu nháy'] },
    { goi: goi('toWords', 'git commit -m ""'), an: true, moTa: ['An empty word', 'Một từ rỗng'] },
    { goi: goi('toWords', '  ls   -la  '), an: true, moTa: ['Spaces at both ends', 'Dấu cách ở hai đầu'] },
  ],
});

/* ── 3. File nào sẽ bị ghi? ── */
function filesWritten(line) {
  // First blank out everything in quotes, because a > in there is only text for another program.
  const plain = line.replace(/'[^']*'|"[^"]*"/g, (x) => 'q'.repeat(x.length));
  const found = [];
  const re = /(\d?)(>>?)\s*(&?)([^\s;|&]+)/g;
  for (let m = re.exec(plain); m; m = re.exec(plain)) {
    if (m[3] === '&') continue;        // 2>&1 joins two channels, no file
    const start = m.index + m[0].length - m[4].length;
    const name = line.slice(start, start + m[4].length).replace(/^["']|["']$/g, '');
    if (name !== '/dev/null') found.push({ file: name, mode: m[2] === '>>' ? 'append' : 'overwrite' });
  }
  return found;
}
const E3 = jsBai({
  ten: '18.3-3 — Which files will be written?', kho: 'HARD', phut: 25,
  en: `<p>Cut 4: where does the text go? Write <code>filesWritten(line)</code>. For every <code>&gt;</code> and <code>&gt;&gt;</code> it returns <code>{ file, mode }</code>, with mode <code>"overwrite"</code> or <code>"append"</code>, in the order of the line.</p><ul><li>A <code>&gt;</code> inside quotes does not count: <code>awk '$3 &gt; 50'</code> compares numbers.</li><li><code>2&gt;&amp;1</code> writes no file, and <code>/dev/null</code> is the bin: leave both out.</li><li><code>2&gt; errors.txt</code> does write a file.</li></ul>`,
  vi: `<p>Nhát cắt 4: chữ đổ đi đâu? Viết <code>filesWritten(line)</code>. Với mỗi dấu <code>&gt;</code> và <code>&gt;&gt;</code>, trả về <code>{ file, mode }</code>, trong đó mode là <code>"overwrite"</code> (ghi đè) hoặc <code>"append"</code> (ghi thêm), theo thứ tự trong dòng.</p><ul><li>Dấu <code>&gt;</code> trong nháy thì không tính: <code>awk '$3 &gt; 50'</code> là so hai con số.</li><li><code>2&gt;&amp;1</code> không ghi file nào, còn <code>/dev/null</code> là thùng rác: bỏ cả hai.</li><li><code>2&gt; loi.txt</code> thì có ghi file.</li></ul>`,
  goiY: [['Make the quoted parts harmless first: replace them by the same number of letters q, so that all positions stay the same.', 'Trước hết làm cho phần trong nháy thành vô hại: thay nó bằng đúng ngần ấy chữ q, để mọi vị trí giữ nguyên.'], ['A regular expression for: an optional digit, > or >>, spaces, a name.', 'Một biểu thức chính quy cho: một chữ số có thể có, > hoặc >>, dấu cách, rồi tới cái tên.'], ['Take the name from the original line, otherwise > "bao cao.txt" becomes qqqq.', 'Lấy tên từ dòng gốc, nếu không thì > "bao cao.txt" thành qqqq.']],
  loi: [['Finding a file in awk \'$3 > 50\'.', 'Tìm ra một file trong awk \'$3 > 50\'.'], ['Reporting &1 as a file name.', 'Báo &1 là tên file.']],
  gt: ['sort a.csv > a.csv is the reason to look at every > first. A program like this one could warn you: does the file that is written also stand on the reading side?', 'sort a.csv > a.csv là lý do phải nhìn mọi dấu > trước tiên. Một chương trình như thế này có thể cảnh báo bạn: file bị ghi có nằm cả ở phía được đọc không?'],
  kn: ['redirection', 'regular expressions'], tns: [tn('overwrite', 'ghi đè'), tn('append', 'ghi thêm vào cuối')],
  dau: `/** ⇒ list of { file, mode: "overwrite" | "append" } */
function filesWritten(line) {
  // Write your solution here
  return [];
}
`,
  giai: '// Reference solution\n' + nguon(filesWritten),
  cases: [
    { goi: goi('filesWritten', 'sort a.csv > b.csv') },
    { goi: goi('filesWritten', "awk '$3 > 50 {print $1}' a.txt >> kq.txt"), moTa: ['A > inside quotes is a comparison', 'Dấu > trong nháy là phép so'] },
    { goi: goi('filesWritten', 'make > log.txt 2>&1; ls 2>/dev/null') },
    { goi: goi('filesWritten', 'cat a.txt | wc -l'), an: true, moTa: ['Nothing is written', 'Không ghi gì'] },
    { goi: goi('filesWritten', 'npm test > ok.txt 2> loi.txt && echo xong >>nhat-ky.txt'), an: true, moTa: ['Three files', 'Ba file'] },
    { goi: goi('filesWritten', 'date > "bao cao.txt"'), an: true, moTa: ['A name with a space', 'Tên có dấu cách'] },
  ],
});

const moduleCu = doiDau({ slug: 'lnx-18-3-mo-mot-lenh-dai', ten: '18.3 Take a long command apart', khoa: KHOA, baiHoc: 'lnx-18-3-mo-mot-lenh-dai', de: [E1, E2, E3] });

import { themLuyen } from "./_tu-luyen.mjs";
export default themLuyen("lnx-18-3-mo-mot-lenh-dai", moduleCu);
