/**
 * Chương 7 — Ngữ cảnh: agent tìm đúng code thế nào (khoá ai-coding). Bài đã soạn; ghép theo slug vào khung() trong ai-coding.mjs.
 * Kết quả lệnh = chạy thật trên bản lab datlich chia tầng (bài 2.1), Node 22.23.3 · git 2.51.1 · gitleaks 8.30.1, ngày 27/12/2026.
 * Bản "AI nộp", agent giả và số liệu ví dụ do người soạn viết để minh hoạ, không gọi mô hình nào.
 */
import G07_1 from './giang/aic-07-1.mjs';
import G07_2 from './giang/aic-07-2.mjs';
import G07_3 from './giang/aic-07-3.mjs';
import G07_4 from './giang/aic-07-4.mjs';

export default {
  lessons: [
    {
      title: "7.1 — How coding assistants find the right code (RAG itself → RAG & Vector Search)|||7.1 — Trợ lý code tìm đúng đoạn code thế nào (học RAG → khoá RAG & Vector Search)",
      slug: "ai-7-1-embedding",
      type: "LESSON",
      isFreePreview: true,
      description: "Vì sao agent nói không có trong khi mã nằm ngay đó. Tìm theo chữ và tìm theo nghĩa khác nhau ra sao, embedding trong một câu, và sáu lý do khiến agent không thấy một tệp.",
      content: `
${G07_1}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1</span>
<h2>How AI tools find code in your repo</h2>
<p class="lead">You ask "where are clashing bookings handled?" and the agent says there is nothing, although it is right there. The agent is not lying. It searched for the wrong word, or the search tool skipped that file. This lesson shows two ways to find code, and why an agent sometimes "cannot see" a file.</p>

<h3>Goals</h3>
<ul>
<li>Say what an embedding is in one sentence.</li>
<li>Tell search by text from search by meaning, and know where each fails.</li>
<li>Find out why an agent does not see a file, and fix it.</li>
<li>Write questions that already contain the keywords.</li>
</ul>

<h3>Where to start</h3>
<p>The <code>datlich</code> repo at the tag <code>goc</code>, printed in full in <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">lesson 2.1</a>. It has only four files in <code>src</code>, so you can check every result by eye.</p>

<h3>The model does not have your repo</h3>
<p>In a new session the model knows nothing about your code. The tool must <em>find</em> some pieces and put them into the context. If the right piece is not included, the answer is incomplete, or worse, guessed. There are two main ways to search:</p>
<table>
<thead><tr><th></th><th>By text</th><th>By meaning</th></tr></thead>
<tbody>
<tr><td>How</td><td>Scan files for the exact string, like <code>grep</code></td><td>Turn code into lists of numbers, find those close to the question</td></tr>
<tr><td>Strong when</td><td>You know a function name, error code or API path</td><td>You can only describe it in words</td></tr>
<tr><td>Weak when</td><td>The code uses other words than the question</td><td>You need one exact name, or the index is old</td></tr>
<tr><td>Example</td><td><a href="https://code.claude.com/docs/en/tools-reference" target="_blank" rel="noopener">grep in Claude Code</a>: run as a shell command on macOS and Linux, a separate Grep tool on Windows</td><td><a href="https://docs.github.com/en/copilot/concepts/prompting-and-context/repository-indexing" target="_blank" rel="noopener">GitHub Copilot's semantic index</a></td></tr>
</tbody>
</table>
<p>Tools change their approach quickly, and many use both. At the end of 2026, Cursor's documentation address leads to the Grok Build docs. Its page about indexing now opens a <a href="https://docs.grok.com/build/agents-window/agent/tools/search" target="_blank" rel="noopener">Grok Build page</a>, which says the tool matches exact text with an index on your own machine and stores no embeddings of the code. So do not memorise "tool X uses method Y". Check the official page for the version you use.</p>

<h3>Where text search fails</h3>
<p>The first command searches for "đụng giờ", everyday Vietnamese for "the times clash":</p>
<div class="out">$ git grep -n 'đụng giờ'; echo "mã thoát: $?"
mã thoát: 1
$ git grep -n -i 'trung' -- src
src/dich-vu.mjs:1:import { TOI_DA_PHUT, trungLich } from './lich.mjs';
src/dich-vu.mjs:16:  const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));
src/dich-vu.mjs:17:  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
src/lich.mjs:3:export function trungLich(a, b) {</div>
<p>It finds nothing; exit code 1 (<code>mã thoát: 1</code>) from <code>git grep</code> means no line matched. The code of <code>datlich</code> does not say "đụng giờ", it says <code>trung</code>. The second command finds four lines at once.</p>
<p>A good agent usually tries several words by itself. But it guesses English ones first: <code>conflict</code>, <code>overlap</code>. With names in Vietnamese without accents, as here, they all miss. You know the right word, so say it: <em>"the clash rule, called <code>trungLich</code> in the code"</em>. A small word list in the memory file helps too: "clash = <code>trung</code>, cancel = <code>huy</code>, slot = <code>khung</code>".</p>

<h3>Embeddings in one sentence</h3>
<p><strong>An embedding turns a piece of text into a list of numbers, so that pieces with similar meaning get similar numbers.</strong> That is all. It lets the machine find related pieces that share no words.</p>
<p>The code below is a <strong>toy</strong> to show the idea. Real embedding models learn hundreds of dimensions from huge amounts of data. Here we choose four dimensions of meaning ourselves (clash, time, storage, login) and count words:</p>
<pre><code class="language-javascript">// ĐỒ CHƠI để hiểu ý tưởng, không phải embedding thật. Model embedding tự học hàng trăm chiều từ dữ liệu.
// Ở đây ta tự đặt 4 chiều nghĩa và tự liệt kê từ của mỗi chiều.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const CHIEU = {
  xungDot: ['trung', 'trùng', 'đụng', 'chồng', 'some'],
  thoiGian: ['gio', 'giờ', 'batdau', 'ketthuc', 'phut', 'phút', 'dai', 'ngay'],
  luuTru: ['kho', 'them', 'ds', 'push', 'lưu', 'mất', 'xoahet', 'bộ', 'nhớ'],
  dangNhap: ['phien', 'phiên', 'nguoi', 'authorization', 'bearer', 'đăng', 'nhập'],
};
const tach = (s) =&gt; s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[\\p{L}]+/gu) ?? [];
const veVector = (s) =&gt; Object.values(CHIEU).map((tu) =&gt; tach(s).filter((t) =&gt; tu.includes(t)).length);
const cosin = (a, b) =&gt; {
  const cham = a.reduce((s, x, i) =&gt; s + x * b[i], 0), dai = (v) =&gt; Math.hypot(...v);
  return cham / (dai(a) * dai(b) || 1);
};
// Cắt mỗi tệp thành khối, ranh giới là dòng trống.
const tep = execFileSync('git', ['ls-files', 'src'], { encoding: 'utf8' }).trim().split('\\n');
const khoi = tep.flatMap((t) =&gt; {
  let dong = 1;
  return readFileSync(t, 'utf8').split('\\n\\n').map((k) =&gt; { const o = { cho: t + ':' + dong, k }; dong += k.split('\\n').length + 1; return o; });
});
const hoi = process.argv[2], v = veVector(hoi);
console.log('hỏi:', hoi, JSON.stringify(v));
khoi.map((o) =&gt; ({ ...o, diem: cosin(v, veVector(o.k)) })).sort((a, b) =&gt; b.diem - a.diem).slice(0, 3)
  .forEach((o) =&gt; console.log(o.diem.toFixed(2), o.cho.padEnd(20), o.k.split('\\n')[0].slice(0, 60)));</code></pre>
<div class="out">$ node tim-nghia.mjs 'hai người đặt đụng giờ nhau'
hỏi: hai người đặt đụng giờ nhau [1,1,0,0]
0.96 src/dich-vu.mjs:13   export function datLich({ phong, nguoiDat, ngay, batDau, ket
0.86 src/lich.mjs:1       // Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối
0.71 src/dich-vu.mjs:8    export function kiemGio({ batDau, ketThuc }) {
$ node tim-nghia.mjs 'vì sao tắt máy là mất hết'
hỏi: vì sao tắt máy là mất hết [0,0,1,0]
0.99 src/kho.mjs:1        // Kho lịch trong bộ nhớ. Mỗi lịch: { id, phong, nguoiDat, n
0.82 src/dich-vu.mjs:1    import { TOI_DA_PHUT, trungLich } from './lich.mjs';
0.12 src/dich-vu.mjs:13   export function datLich({ phong, nguoiDat, ngay, batDau, ket
$ node tim-nghia.mjs 'phòng họp có máy chiếu'
hỏi: phòng họp có máy chiếu [0,0,0,0]
0.00 src/api.mjs:1        import { createServer } from 'node:http';
0.00 src/api.mjs:4        // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùn
0.00 src/api.mjs:7        async function docBody(req) {</div>
<ul>
<li>The first question says "đụng giờ", which is not in the code. It still finds <code>datLich</code> and <code>trungLich</code>, because they share the dimensions "clash" and "time".</li>
<li>The second asks why everything is lost when the machine is switched off. The first result is the in-memory booking store, the right place.</li>
<li>The third asks about rooms with a projector, which the project does not have. The machine still returns three results, with score 0. With real embeddings this is harder to notice, because scores are rarely exactly 0. <strong>Search by meaning always returns something</strong>, even when there is no answer.</li>
</ul>
<p>Text search is the opposite: nothing means nothing. So to prove "the project has no X", use text search with several different words.</p>

<h3>Why an agent "cannot see" a file</h3>
<p>Two files contain the word <code>nhacLich</code>. The file <code>src/nhac.mjs</code> was just created and not added to Git. The file <code>dist/nhac.js</code> is in a folder Git ignores:</p>
<div class="out">$ git grep -c nhacLich; echo "mã thoát: $?"
mã thoát: 1
$ git status --short src
?? src/nhac.mjs
$ git grep -c --untracked nhacLich
src/nhac.mjs:1
$ git grep -c --untracked --no-exclude-standard nhacLich
dist/nhac.js:1
src/nhac.mjs:1</div>
<p>One word, three different results, depending on how you search. The first command looks only at files Git tracks. The third adds new files. The last one adds ignored files. Your agent's tools have rules like these too. Claude Code's page (read 30/12/2026) says that its text search skips files in <code>.gitignore</code>, both the Grep tool and the <code>grep</code> it runs in the shell on macOS and Linux. The Glob tool, which searches file names, does not skip them by default.</p>
<p>When the agent says "not found", check in this order:</p>
<ol>
<li><strong>Where is it?</strong> A session opened in a subfolder may only see that folder.</li>
<li><strong>Is it the right branch?</strong> The file may be on another branch or worktree.</li>
<li><strong>Is the file ignored?</strong> Run <code>git check-ignore -v path/to/file</code>.</li>
<li><strong>Is there a deny rule?</strong> You may have forbidden it yourself, as with <code>.env</code>.</li>
<li><strong>Is the word really in the code?</strong> If a name is built at run time, like <code>'huy' + ten</code>, a search for <code>huyLich</code> finds nothing.</li>
<li><strong>Was the result cut?</strong> A very common word gives thousands of lines, and the tool passes only part of them to the model.</li>
</ol>
<p>Many files are ignored <em>on purpose</em>: <code>node_modules</code>, build output. Do not take them out of <code>.gitignore</code> just so the agent can see them. When you need one, give its exact path.</p>

<h3>How to ask so that searching is fast</h3>
<table>
<thead><tr><th>Weak question</th><th>Better question</th></tr></thead>
<tbody>
<tr><td>Where is the booking part?</td><td>Find where <code>TRUNG_GIO</code> is thrown, then trace back to the API path that reaches it</td></tr>
<tr><td>Do we send email anywhere?</td><td>Search <code>mail</code>, <code>smtp</code>, <code>gui</code>, <code>nhac</code> in <code>src</code>. If there is nothing, tell me which words you tried</td></tr>
<tr><td>Read the whole repo and explain it</td><td>Start at <code>src/api.mjs</code>, follow the imports, stop at <code>src/kho.mjs</code></td></tr>
</tbody>
</table>
<p>The three on the right have one thing in common: they give the agent a <strong>real string</strong> to hold on to. Error codes, column names, API paths and text on the screen are the best ones, because they are rare and exact.</p>

<h3>Common mistakes</h3>
<ul>
<li>Believing "the project does not have this" without asking which words the agent searched for.</li>
<li>Switching branches or changing many files, then asking a tool that still uses an old index. Copilot's page says the index is usually updated when you start a new conversation.</li>
<li>Mixing English and Vietnamese names for one idea: <code>trung</code> here, <code>conflict</code> there. People and agents will both miss some.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Choose a feature in your project. Write three words users have for it, then three words the code has. How many are the same?</li>
<li>Add a "user" dimension to <code>tim-nghia.mjs</code> and ask "ai được đặt phòng" (who may book a room). Is the first result right? <em>Hint: the function <code>tach</code> turns <code>nguoiDat</code> into <code>nguoi</code> and <code>dat</code>.</em></li>
<li>Create a file in an ignored folder, then ask your agent to find its content. Does it tell you that the file is ignored?</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. What is an embedding, in one sentence?</summary><p>A way to turn a piece of text into a list of numbers so that pieces with similar meaning get similar numbers.</p></details>
<details><summary>2. You want to be sure nothing calls <code>kiemGioCu</code> any more. Search by meaning or by text?</summary><p>By text. You know the exact name and need a yes or no. Search by meaning would return similar functions.</p></details>
<details><summary>3. You just created a file and the agent says it is not there. What do you think of first?</summary><p>The search tool may only look at files Git tracks, or the session is open in another folder or worktree. Giving the exact path is the fastest test.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/rag-vector-search/learn?lessonSlug=rag-0-1-embedding-la-gi" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">RAG · 0.1: What is an embedding</span><span class="lc-sub">The full story, with real numbers</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/rag-vector-search/learn?lessonSlug=rag-5-1-han-che-vector-thuan" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">RAG · 5.1: Limits of pure vector search</span><span class="lc-sub">Why many systems use both ways</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-3-2-cong-cu-hien-dai" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">IDE and dev tools · 3.2: Modern command-line tools</span><span class="lc-sub">Getting good at ripgrep</span></span></a>

<h3>Summary</h3>
<ul>
<li>An agent only knows the pieces of code that were found and put into its context.</li>
<li>Text search is exact but needs the right word. Search by meaning is flexible but always returns something.</li>
<li>Ignored, untracked, or on another branch: the usual reasons an agent "cannot see" a file.</li>
<li>Give the agent a real string to hold on to: an error code, a function name, an API path.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026. Tool documentation was checked the same day.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1</span>
<h2>Công cụ AI tìm mã trong repo của bạn thế nào</h2>
<p class="lead">Bạn hỏi "chỗ nào xử lý đặt trùng giờ?" và agent trả lời là không có, trong khi nó nằm ngay đó. Agent không nói dối. Nó tìm sai chữ, hoặc công cụ tìm kiếm đã bỏ qua tệp ấy. Bài này cho thấy hai cách tìm mã, và vì sao đôi khi agent "không thấy" tệp.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Nói được embedding là gì trong một câu.</li>
<li>Phân biệt tìm theo chữ và tìm theo nghĩa, biết mỗi cách hỏng ở đâu.</li>
<li>Tìm ra vì sao agent không thấy một tệp, và sửa.</li>
<li>Viết câu hỏi có sẵn từ khóa để agent tìm nhanh hơn.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Repo <code>datlich</code> tại tag <code>goc</code>, in đầy đủ ở <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">bài 2.1</a>. Nó chỉ có bốn tệp trong <code>src</code>, nên bạn kiểm được mọi kết quả bằng mắt.</p>

<h3>Model không có sẵn repo của bạn</h3>
<p>Khi mở phiên mới, model chưa biết gì về mã của bạn. Công cụ phải <em>tìm</em> vài đoạn rồi đưa vào ngữ cảnh. Nếu đoạn đúng không được đưa vào, câu trả lời sẽ thiếu, hoặc tệ hơn là được đoán. Có hai cách tìm chính:</p>
<table>
<thead><tr><th></th><th>Tìm theo chữ</th><th>Tìm theo nghĩa</th></tr></thead>
<tbody>
<tr><td>Cách làm</td><td>Quét tệp tìm đúng chuỗi, như <code>grep</code></td><td>Đổi mã thành dãy số, tìm dãy số gần với câu hỏi</td></tr>
<tr><td>Mạnh khi</td><td>Biết tên hàm, mã lỗi, đường dẫn API</td><td>Chỉ biết mô tả bằng lời</td></tr>
<tr><td>Yếu khi</td><td>Mã dùng chữ khác với câu hỏi</td><td>Cần đúng một cái tên, hoặc chỉ mục đã cũ</td></tr>
<tr><td>Ví dụ công cụ</td><td><a href="https://code.claude.com/docs/en/tools-reference" target="_blank" rel="noopener">grep trong Claude Code</a>: chạy như một lệnh shell trên macOS và Linux, là công cụ Grep riêng trên Windows</td><td><a href="https://docs.github.com/en/copilot/concepts/prompting-and-context/repository-indexing" target="_blank" rel="noopener">Chỉ mục ngữ nghĩa của GitHub Copilot</a></td></tr>
</tbody>
</table>
<p>Các công cụ đổi cách làm khá nhanh, và nhiều công cụ dùng cả hai. Cuối năm 2026, địa chỉ tài liệu của Cursor dẫn sang tài liệu của Grok Build. Trang về lập chỉ mục giờ mở ra một <a href="https://docs.grok.com/build/agents-window/agent/tools/search" target="_blank" rel="noopener">trang của Grok Build</a>, và trang đó nói công cụ tìm khớp chữ bằng chỉ mục đặt trên máy bạn, không lưu embedding của mã. Vì vậy đừng nhớ "công cụ X dùng cách Y". Hãy tra trang chính thức của bản bạn đang dùng.</p>

<h3>Tìm theo chữ hỏng ở đâu</h3>
<div class="out">$ git grep -n 'đụng giờ'; echo "mã thoát: $?"
mã thoát: 1
$ git grep -n -i 'trung' -- src
src/dich-vu.mjs:1:import { TOI_DA_PHUT, trungLich } from './lich.mjs';
src/dich-vu.mjs:16:  const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));
src/dich-vu.mjs:17:  if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
src/lich.mjs:3:export function trungLich(a, b) {</div>
<p>Lệnh đầu không ra gì. Mã thoát 1 của <code>git grep</code> nghĩa là không có dòng nào khớp. Mã của <code>datlich</code> không dùng chữ "đụng giờ", nó dùng <code>trung</code>. Lệnh thứ hai ra ngay bốn dòng.</p>
<p>Agent giỏi thường tự thử vài từ khác nhau. Nhưng nó đoán từ tiếng Anh trước: <code>conflict</code>, <code>overlap</code>. Với mã đặt tên tiếng Việt không dấu như ở đây, những từ đó đều trượt. Bạn biết từ đúng, nên hãy nói luôn: <em>"luật trùng giờ, trong mã gọi là <code>trungLich</code>"</em>. Một bảng từ nhỏ trong tệp bộ nhớ cũng giúp: "đụng giờ = <code>trung</code>, hủy = <code>huy</code>, khung giờ = <code>khung</code>".</p>

<h3>Embedding trong một câu</h3>
<p><strong>Embedding là cách đổi một đoạn chữ thành một dãy số, sao cho hai đoạn gần nghĩa thì có dãy số gần nhau.</strong> Vậy thôi. Nhờ thế, máy tìm được đoạn liên quan dù không trùng chữ nào.</p>
<p>Đoạn mã dưới là <strong>đồ chơi</strong> để thấy ý tưởng. Model embedding thật tự học hàng trăm chiều từ rất nhiều dữ liệu. Ở đây ta tự đặt bốn chiều nghĩa, rồi đếm từ:</p>
<pre><code class="language-javascript">// ĐỒ CHƠI để hiểu ý tưởng, không phải embedding thật. Model embedding tự học hàng trăm chiều từ dữ liệu.
// Ở đây ta tự đặt 4 chiều nghĩa và tự liệt kê từ của mỗi chiều.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const CHIEU = {
  xungDot: ['trung', 'trùng', 'đụng', 'chồng', 'some'],
  thoiGian: ['gio', 'giờ', 'batdau', 'ketthuc', 'phut', 'phút', 'dai', 'ngay'],
  luuTru: ['kho', 'them', 'ds', 'push', 'lưu', 'mất', 'xoahet', 'bộ', 'nhớ'],
  dangNhap: ['phien', 'phiên', 'nguoi', 'authorization', 'bearer', 'đăng', 'nhập'],
};
const tach = (s) =&gt; s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[\\p{L}]+/gu) ?? [];
const veVector = (s) =&gt; Object.values(CHIEU).map((tu) =&gt; tach(s).filter((t) =&gt; tu.includes(t)).length);
const cosin = (a, b) =&gt; {
  const cham = a.reduce((s, x, i) =&gt; s + x * b[i], 0), dai = (v) =&gt; Math.hypot(...v);
  return cham / (dai(a) * dai(b) || 1);
};
// Cắt mỗi tệp thành khối, ranh giới là dòng trống.
const tep = execFileSync('git', ['ls-files', 'src'], { encoding: 'utf8' }).trim().split('\\n');
const khoi = tep.flatMap((t) =&gt; {
  let dong = 1;
  return readFileSync(t, 'utf8').split('\\n\\n').map((k) =&gt; { const o = { cho: t + ':' + dong, k }; dong += k.split('\\n').length + 1; return o; });
});
const hoi = process.argv[2], v = veVector(hoi);
console.log('hỏi:', hoi, JSON.stringify(v));
khoi.map((o) =&gt; ({ ...o, diem: cosin(v, veVector(o.k)) })).sort((a, b) =&gt; b.diem - a.diem).slice(0, 3)
  .forEach((o) =&gt; console.log(o.diem.toFixed(2), o.cho.padEnd(20), o.k.split('\\n')[0].slice(0, 60)));</code></pre>
<div class="out">$ node tim-nghia.mjs 'hai người đặt đụng giờ nhau'
hỏi: hai người đặt đụng giờ nhau [1,1,0,0]
0.96 src/dich-vu.mjs:13   export function datLich({ phong, nguoiDat, ngay, batDau, ket
0.86 src/lich.mjs:1       // Giờ tính bằng phút trong ngày: 9h = 540. Một lịch dài tối
0.71 src/dich-vu.mjs:8    export function kiemGio({ batDau, ketThuc }) {
$ node tim-nghia.mjs 'vì sao tắt máy là mất hết'
hỏi: vì sao tắt máy là mất hết [0,0,1,0]
0.99 src/kho.mjs:1        // Kho lịch trong bộ nhớ. Mỗi lịch: { id, phong, nguoiDat, n
0.82 src/dich-vu.mjs:1    import { TOI_DA_PHUT, trungLich } from './lich.mjs';
0.12 src/dich-vu.mjs:13   export function datLich({ phong, nguoiDat, ngay, batDau, ket
$ node tim-nghia.mjs 'phòng họp có máy chiếu'
hỏi: phòng họp có máy chiếu [0,0,0,0]
0.00 src/api.mjs:1        import { createServer } from 'node:http';
0.00 src/api.mjs:4        // Phiên đăng nhập giả lập để học: mã phiên -&gt; tên người dùn
0.00 src/api.mjs:7        async function docBody(req) {</div>
<ul>
<li>Câu đầu có chữ "đụng giờ", không có trong mã. Vẫn tìm ra <code>datLich</code> và <code>trungLich</code>, vì cả hai cùng nằm ở chiều "xung đột" và "thời gian".</li>
<li>Câu hai hỏi vì sao tắt máy là mất dữ liệu. Kết quả đầu là kho lịch trong bộ nhớ, đúng chỗ.</li>
<li>Câu ba hỏi về máy chiếu, thứ mà dự án không có. Máy vẫn trả ba kết quả, điểm bằng 0. Embedding thật còn khó thấy hơn, vì điểm ít khi bằng 0 tròn trĩnh. <strong>Tìm theo nghĩa luôn trả về một thứ gì đó</strong>, kể cả khi không có câu trả lời.</li>
</ul>
<p>Cách tìm theo chữ thì ngược lại: không có là không có. Vì vậy khi cần chứng minh "dự án không có X", hãy dùng tìm theo chữ, với vài từ khác nhau.</p>

<h3>Vì sao agent "không thấy" một tệp</h3>
<p>Thử hai tệp cùng chứa chữ <code>nhacLich</code>. Tệp <code>src/nhac.mjs</code> vừa tạo, chưa <code>git add</code>. Tệp <code>dist/nhac.js</code> nằm trong thư mục bị Git bỏ qua:</p>
<div class="out">$ git grep -c nhacLich; echo "mã thoát: $?"
mã thoát: 1
$ git status --short src
?? src/nhac.mjs
$ git grep -c --untracked nhacLich
src/nhac.mjs:1
$ git grep -c --untracked --no-exclude-standard nhacLich
dist/nhac.js:1
src/nhac.mjs:1</div>
<p>Cùng một chữ, ba kết quả khác nhau tùy cách tìm. Lệnh đầu chỉ xem tệp Git đang theo dõi. Lệnh thứ ba xem thêm tệp mới. Lệnh cuối xem cả tệp bị bỏ qua. Công cụ của agent cũng có những luật như vậy. Trang của Claude Code (đọc ngày 30/12/2026) ghi rằng phép tìm theo chữ bỏ qua tệp nằm trong <code>.gitignore</code>, cả công cụ Grep lẫn lệnh <code>grep</code> mà nó chạy trong shell trên macOS và Linux. Còn công cụ Glob, tìm theo tên tệp, thì mặc định không bỏ qua.</p>
<p>Khi agent nói "không tìm thấy", hãy kiểm theo thứ tự:</p>
<ol>
<li><strong>Đang đứng ở đâu?</strong> Phiên mở ở thư mục con có thể chỉ thấy thư mục đó.</li>
<li><strong>Đúng nhánh không?</strong> Tệp có thể nằm ở nhánh hoặc worktree khác.</li>
<li><strong>Có bị bỏ qua không?</strong> Chạy <code>git check-ignore -v đường/dẫn</code>.</li>
<li><strong>Có luật cấm đọc không?</strong> Có thể chính bạn đã cấm, như với <code>.env</code>.</li>
<li><strong>Chữ có thật trong mã không?</strong> Tên ghép lúc chạy, như <code>'huy' + ten</code>, thì tìm <code>huyLich</code> sẽ không ra.</li>
<li><strong>Kết quả có bị cắt không?</strong> Từ quá phổ biến cho hàng nghìn dòng, và công cụ chỉ đưa cho model một phần.</li>
</ol>
<p>Nhiều tệp bị bỏ qua là <em>đúng ý</em>: <code>node_modules</code>, bản build. Đừng bỏ chúng khỏi <code>.gitignore</code> chỉ để agent thấy. Khi cần, hãy đưa đường dẫn cụ thể.</p>

<h3>Cách hỏi để tìm nhanh</h3>
<table>
<thead><tr><th>Câu hỏi yếu</th><th>Câu hỏi tốt hơn</th></tr></thead>
<tbody>
<tr><td>Phần đặt lịch nằm đâu?</td><td>Tìm nơi ném lỗi <code>TRUNG_GIO</code>, rồi lần ngược lên đường dẫn API nào gọi tới nó</td></tr>
<tr><td>Có chỗ nào gửi email không?</td><td>Tìm <code>mail</code>, <code>smtp</code>, <code>gui</code>, <code>nhac</code> trong <code>src</code>. Không có thì nói đã tìm những từ nào</td></tr>
<tr><td>Đọc hết repo rồi giải thích</td><td>Bắt đầu từ <code>src/api.mjs</code>, đi theo import, dừng ở <code>src/kho.mjs</code></td></tr>
</tbody>
</table>
<p>Ba câu bên phải có chung một điểm: cho agent một <strong>chuỗi thật</strong> để bám vào. Mã lỗi, tên cột, đường dẫn API và câu chữ trên màn hình là những điểm bám tốt nhất, vì chúng hiếm và chính xác.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Tin câu "dự án không có phần này" mà không hỏi agent đã tìm bằng từ nào.</li>
<li>Vừa đổi nhánh hoặc sửa nhiều tệp, rồi hỏi công cụ đang dùng chỉ mục cũ. Trang của Copilot nói chỉ mục thường được cập nhật khi bạn bắt đầu cuộc trò chuyện mới.</li>
<li>Đặt tên trộn tiếng Anh và tiếng Việt cho cùng một khái niệm: chỗ <code>trung</code>, chỗ <code>conflict</code>. Cả người và agent đều sẽ tìm sót.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Chọn một tính năng trong đồ án của bạn. Viết ba từ mà người dùng gọi nó, rồi ba từ mã gọi nó. Bao nhiêu từ trùng nhau?</li>
<li>Thêm một chiều "người dùng" vào <code>tim-nghia.mjs</code> và hỏi "ai được đặt phòng". Kết quả đầu có đúng không? <em>Gợi ý: hàm <code>tach</code> đổi <code>nguoiDat</code> thành <code>nguoi</code> và <code>dat</code>.</em></li>
<li>Tạo một tệp trong thư mục bị bỏ qua, rồi nhờ agent của bạn tìm nội dung của nó. Nó có nói cho bạn biết là tệp bị bỏ qua không?</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Embedding là gì, trong một câu?</summary><p>Là cách đổi một đoạn chữ thành dãy số, sao cho đoạn gần nghĩa thì có dãy số gần nhau.</p></details>
<details><summary>2. Bạn muốn chắc rằng không còn chỗ nào gọi hàm <code>kiemGioCu</code>. Tìm theo nghĩa hay theo chữ?</summary><p>Theo chữ. Bạn biết đúng tên và cần câu trả lời "có" hoặc "không". Tìm theo nghĩa sẽ trả về những hàm gần giống.</p></details>
<details><summary>3. Bạn vừa tạo tệp mới mà agent nói không thấy. Nghĩ tới điều gì trước?</summary><p>Công cụ tìm có thể chỉ xem tệp Git đang theo dõi, hoặc phiên đang mở ở thư mục hay worktree khác. Đưa đường dẫn cụ thể là cách thử nhanh nhất.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/rag-vector-search/learn?lessonSlug=rag-0-1-embedding-la-gi" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">RAG · 0.1: Embedding là gì</span><span class="lc-sub">Học kỹ, có số thật</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/rag-vector-search/learn?lessonSlug=rag-5-1-han-che-vector-thuan" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">RAG · 5.1: Hạn chế của tìm kiếm vector thuần</span><span class="lc-sub">Vì sao nhiều hệ thống dùng cả hai cách</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-3-2-cong-cu-hien-dai" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">IDE và đồ nghề · 3.2: Công cụ dòng lệnh hiện đại</span><span class="lc-sub">Dùng ripgrep thành thạo</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Agent chỉ biết những đoạn mã được tìm ra và đưa vào ngữ cảnh.</li>
<li>Tìm theo chữ thì chính xác nhưng phải đúng từ. Tìm theo nghĩa thì linh hoạt nhưng luôn trả về một thứ gì đó.</li>
<li>Tệp bị bỏ qua, chưa theo dõi hoặc ở nhánh khác là lý do hay gặp khi agent "không thấy".</li>
<li>Cho agent một chuỗi thật để bám: mã lỗi, tên hàm, đường dẫn API.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026. Tài liệu công cụ được tra cùng ngày.</em></p>
</div>
`,
    },
    {
      title: "7.2 — Feeding the agent the right context: files, docs and references|||7.2 — Mớm đúng ngữ cảnh cho agent: tệp, tài liệu, tham chiếu",
      slug: "ai-7-2-pgvector",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa thiếu thì agent đoán, đưa thừa thì nó lạc. Bốn điểm bám của một phiếu tốt, script gom đúng tệp cần thiết, lấy tài liệu đúng phiên bản, và dấu hiệu ngữ cảnh đã quá dài.",
      content: `
${G07_2}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2</span>
<h2>Giving the right context: which files, which docs, how much</h2>
<p class="lead">Give too little and the agent guesses. Give too much and it gets lost, and you pay for the extra. This lesson shows how to collect just enough files for a task, find library docs for the right version, and notice when the context has grown too long.</p>

<h3>Goals</h3>
<ul>
<li>Name files in the task note, with a clear way to choose them.</li>
<li>Provide docs for the library version you have installed.</li>
<li>Ask the installed version directly instead of trusting the model's memory.</li>
<li>Know when to clean up the context.</li>
</ul>

<h3>Where to start</h3>
<p>The <code>datlich</code> repo at the tag <code>goc</code>, as in <a href="/courses/ai-coding/learn?lessonSlug=ai-7-1-embedding">lesson 7.1</a>. Task notes follow the frame from <a href="/courses/ai-coding/learn?lessonSlug=ai-1-1-giao-viec">lesson 1.1</a>.</p>

<h3>Name the files</h3>
<p>Compare these two:</p>
<div class="out">Weak:    Add a limit of 2 bookings per day.

Better:  Add a limit of 2 bookings per day for one person.
         Change datLich in src/dich-vu.mjs. Get the data through tatCa() in src/kho.mjs.
         Follow the way TRUNG_GIO is thrown in the same function.
         New tests go into test/dat-lich.test.mjs.</div>
<p>The second gives four things to hold on to: where to change, where the data comes from, an example to copy, where tests go. The agent does not have to open the whole repo to guess. The third is forgotten most often. An example from the repo itself teaches your team's style better than a page of conventions.</p>
<p>Not sure which files matter? Follow the imports. This script takes the file to change (<code>tệp cần sửa</code>), every file it uses, and the tests that mention it:</p>
<pre><code class="language-javascript">// Gom đúng những tệp mà một việc cần: tệp đích, mọi tệp nó import, và test có nhắc tới tệp đích.
import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const dich = process.argv[2];
const tatCa = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).trim().split('\\n');
const lay = new Map();
(function theo(tep, lyDo) {
  if (lay.has(tep) || !tatCa.includes(tep)) return;
  lay.set(tep, lyDo);
  for (const [, duong] of readFileSync(tep, 'utf8').matchAll(/from '(\\.[^']+)'/g)) theo(join(dirname(tep), duong), 'được ' + tep + ' import');
})(dich, 'tệp cần sửa');
for (const t of tatCa) if (t.startsWith('test/') &amp;&amp; readFileSync(t, 'utf8').includes(basename(dich))) lay.set(t, 'test của ' + dich);
const co = (ds) =&gt; ds.reduce((s, t) =&gt; s + statSync(t).size, 0);
for (const [t, lyDo] of lay) console.log(String(statSync(t).size).padStart(5), 'byte ', t.padEnd(24), lyDo);
console.log('Gói:', co([...lay.keys()]), 'byte /', 'cả repo:', co(tatCa), 'byte');</code></pre>
<div class="out">$ node goi.mjs src/dich-vu.mjs
  745 byte  src/dich-vu.mjs          tệp cần sửa
  213 byte  src/lich.mjs             được src/dich-vu.mjs import
  376 byte  src/kho.mjs              được src/dich-vu.mjs import
  728 byte  test/dat-lich.test.mjs   test của src/dich-vu.mjs
Gói: 2062 byte / cả repo: 3801 byte
$ node goi.mjs src/lich.mjs
  213 byte  src/lich.mjs             tệp cần sửa
  509 byte  test/lich.test.mjs       test của src/lich.mjs
Gói: 722 byte / cả repo: 3801 byte</div>
<p>To change <code>lich.mjs</code> you need 722 of 3,801 bytes, less than one fifth. This repo is tiny, so sending everything would be fine. In a project with hundreds of files the share is usually much smaller, and the extra starts to do harm.</p>
<p>The script has a clear limit: it goes <em>down</em> to imported files, not <em>up</em> to callers. When you change a function's parameters or return type, you need the callers too:</p>
<div class="out">git grep -n "kiemGio(" -- src test</div>
<p>Most agents can trace this by themselves. You do it first for two reasons: the note becomes shorter and more accurate, and you learn how far the change will spread. The second reason matters more.</p>

<h3>Library docs: the right version</h3>
<p>Models learned from old data in which many versions of a library are mixed. Ask about a function and the answer may be right for version 4 while you have version 6. <a href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac">Lesson 2.3</a> showed what happens then. The cure is to provide documentation, in this order:</p>
<ol>
<li><strong>Ask the installed version itself.</strong> This source is never the wrong version.</li>
<li><strong>Docs and types shipped with the package</strong>: README, <code>CHANGELOG</code> and <code>.d.ts</code> files in <code>node_modules/package-name</code>. In Java, look at the source of the exact version in <code>pom.xml</code>.</li>
<li><strong>The official site</strong>, with the right version selected.</li>
<li><strong>Documentation tools</strong> such as <code>llms.txt</code> or a docs MCP server.</li>
</ol>
<p>An example of the first. Models have seen three ways to group an array in JavaScript: <code>Object.groupBy(ds, ...)</code>, <code>ds.groupBy(...)</code> and <code>ds.group(...)</code>. Which one does your Node have?</p>
<div class="out">$ node -p "[process.version, typeof Object.groupBy, typeof [].groupBy, typeof [].group].join(' | ')"
v22.23.3 | function | undefined | undefined</div>
<p>Only the first. One command ends the discussion. For a package, use <code>npm ls package-name</code> to get the version and write it into the note: <em>"React Router 7, see the types in node_modules/react-router, do not use version 5 syntax"</em>.</p>

<h4>llms.txt and docs over MCP</h4>
<p><code>llms.txt</code> is a <a href="https://llmstxt.org/" target="_blank" rel="noopener">proposal</a>: a site puts a Markdown file at its root that summarises the site and links to plain-text versions of the docs, so an agent can read those instead of messy HTML. It is a voluntary convention, so some sites have it and some do not. The Claude Code docs are one example that does. Try adding <code>/llms.txt</code> to a documentation site you often read.</p>
<p>MCP is a way to connect outside tools to an agent, covered in <a href="/courses/ai-coding/learn?lessonSlug=ai-6-3-mcp">lesson 6.3</a>. Some servers return documentation by library name and version, for example <a href="https://github.com/upstash/context7" target="_blank" rel="noopener">Context7</a>. That is handy, but remember two things. Its own page says the docs are contributed by the community, with no guarantee of accuracy or security. And the content is strangers' text entering your context, exactly the risk in <a href="/courses/ai-coding/learn?lessonSlug=ai-8-3-injection">lesson 8.3</a>. The author did not install or try this server.</p>

<h3>Too long gets worse</h3>
<p>Context windows keep growing, so it is tempting to send everything. A <a href="https://www.trychroma.com/research/context-rot" target="_blank" rel="noopener">report by Chroma</a> (July 2025) tested 18 models and found results less and less reliable as the input grew, even for simple tasks. Those models are old by now, and Chroma sells a database for search. The practical advice still holds, because a small, accurate context is cheaper and easier to check.</p>
<p>Signs that the context is too long or too mixed:</p>
<ul>
<li>The agent forgets a constraint you gave at the start.</li>
<li>It suggests an approach you already rejected.</li>
<li>It mixes function names from this task and the last one.</li>
<li>The tool says it has summarised the conversation. A summary loses details.</li>
</ul>
<p>What to do, from light to strong:</p>
<ol>
<li>Repeat the important constraint in your next message.</li>
<li>Have the agent write the state to a file: what is done, what is left, what was decided. Read that file.</li>
<li>Start a new session with the state file and the task note.</li>
</ol>
<p>Step two is worth turning into a habit. The file outlives every session, and your teammates can read it too.</p>

<h3>What not to paste</h3>
<table>
<thead><tr><th>Often pasted</th><th>Give this instead</th></tr></thead>
<tbody>
<tr><td>The whole log file</td><td>The error line and a few lines around it</td></tr>
<tr><td>The whole <code>package-lock.json</code></td><td>The output of <code>npm ls package-name</code></td></tr>
<tr><td>A screenshot of an error</td><td>The error as text, which can be copied and searched</td></tr>
<tr><td>A whole documentation page</td><td>The section you need, with its link and version</td></tr>
<tr><td>Last year's design document</td><td>First check whether it is still true. See <a href="/courses/ai-coding/learn?lessonSlug=ai-7-4-cai-thien">lesson 7.4</a></td></tr>
</tbody>
</table>

<h3>And pgvector?</h3>
<p>Everything above is about giving context to a coding tool. If your <em>product</em> must find documents to answer its users, that is a different problem. Then you store embeddings in a database, for example PostgreSQL with pgvector. The RAG course teaches it from the start, and you do not need it to use a coding agent.</p>

<h3>Common mistakes</h3>
<ul>
<li>Writing "see the related files". You know which ones, so name them.</li>
<li>Giving an outdated example file. The agent will copy exactly what you want to get rid of.</li>
<li>Leaving out the version, then getting annoyed at old syntax.</li>
<li>Installing five MCP servers "to be complete". Each one takes room in the context and opens another way in.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Take your project's next task. Write a note with all four points: where to change, where the data comes from, an example, where tests go.</li>
<li>Change <code>goi.mjs</code> so it also adds files that import the target. <em>Hint: scan all <code>.mjs</code> files for a <code>from</code> that points to it. The result for <code>src/lich.mjs</code> must include <code>src/dich-vu.mjs</code>.</em></li>
<li>Choose a library you use. Find the installed version, the docs for that version, and whether the site has <code>llms.txt</code>.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why is "follow the way <code>TRUNG_GIO</code> is thrown" a good sentence?</summary><p>It points at a real example in the repo. The agent knows to use <code>LoiNghiepVu</code>, a status code and the right place for the check, without an explanation from you.</p></details>
<details><summary>2. The agent uses a function you suspect is not in the installed version. What is the fastest check?</summary><p>Ask that version: <code>typeof</code> in Node, the <code>.d.ts</code> file in <code>node_modules</code>, or simply compile it.</p></details>
<details><summary>3. In a long session the agent forgets "no new packages". What do you do?</summary><p>Write the state to a file and start a new session with that file and a note containing the constraint. Important constraints belong in project memory and in an automatic check.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-agents/learn?lessonSlug=agt-4-5-context-engineering" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">AI Agents · 4.5: Context engineering</span><span class="lc-sub">When you build an agent yourself</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/rag-vector-search/learn?lessonSlug=rag-3-1-cai-dat-pgvector" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">RAG · 3.1: Installing pgvector</span><span class="lc-sub">Search by meaning in your own product</span></span></a>

<h3>Summary</h3>
<ul>
<li>A good note has four points to hold on to: where to change, where the data comes from, an example, where tests go.</li>
<li>Ask the installed version first, then the docs, and always write the version.</li>
<li>A small accurate context beats a large mixed one.</li>
<li>Write the state to a file, so you can start a new session at any time.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026. Documentation was checked the same day.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2</span>
<h2>Đưa đúng ngữ cảnh: tệp nào, tài liệu nào, bao nhiêu là đủ</h2>
<p class="lead">Đưa thiếu thì agent đoán. Đưa quá nhiều thì nó lạc, và bạn trả tiền cho phần thừa. Bài này dạy cách gom vừa đủ tệp cho một việc, lấy tài liệu thư viện đúng phiên bản, và nhận ra lúc ngữ cảnh đã quá dài.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Chỉ đích danh tệp trong phiếu giao việc, có cách chọn rõ ràng.</li>
<li>Đưa tài liệu đúng phiên bản thư viện đang cài.</li>
<li>Hỏi thẳng bản đang cài thay vì tin trí nhớ của model.</li>
<li>Biết khi nào nên dọn ngữ cảnh.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Repo <code>datlich</code> tại tag <code>goc</code>, như <a href="/courses/ai-coding/learn?lessonSlug=ai-7-1-embedding">bài 7.1</a>. Phiếu giao việc theo khung ở <a href="/courses/ai-coding/learn?lessonSlug=ai-1-1-giao-viec">bài 1.1</a>.</p>

<h3>Chỉ đích danh tệp</h3>
<p>So hai câu này:</p>
<div class="out">Yếu:  Thêm giới hạn đặt phòng tối đa 2 lịch mỗi ngày.

Tốt:  Thêm giới hạn 2 lịch mỗi ngày cho một người.
      Sửa datLich trong src/dich-vu.mjs. Lấy dữ liệu qua tatCa() ở src/kho.mjs.
      Làm theo cách TRUNG_GIO đang ném lỗi, cùng hàm đó.
      Test mới vào test/dat-lich.test.mjs.</div>
<p>Câu dưới cho bốn điểm bám: chỗ sửa, chỗ lấy dữ liệu, mẫu để bắt chước, chỗ đặt test. Agent không phải mở cả repo để đoán. Điều thứ ba hay bị quên nhất. Một đoạn mã mẫu trong chính repo dạy phong cách của nhóm tốt hơn một trang quy ước.</p>
<p>Không biết tệp nào liên quan? Đi theo import. Script này lấy tệp cần sửa, mọi tệp nó dùng tới, và test có nhắc tới nó:</p>
<pre><code class="language-javascript">// Gom đúng những tệp mà một việc cần: tệp đích, mọi tệp nó import, và test có nhắc tới tệp đích.
import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const dich = process.argv[2];
const tatCa = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).trim().split('\\n');
const lay = new Map();
(function theo(tep, lyDo) {
  if (lay.has(tep) || !tatCa.includes(tep)) return;
  lay.set(tep, lyDo);
  for (const [, duong] of readFileSync(tep, 'utf8').matchAll(/from '(\\.[^']+)'/g)) theo(join(dirname(tep), duong), 'được ' + tep + ' import');
})(dich, 'tệp cần sửa');
for (const t of tatCa) if (t.startsWith('test/') &amp;&amp; readFileSync(t, 'utf8').includes(basename(dich))) lay.set(t, 'test của ' + dich);
const co = (ds) =&gt; ds.reduce((s, t) =&gt; s + statSync(t).size, 0);
for (const [t, lyDo] of lay) console.log(String(statSync(t).size).padStart(5), 'byte ', t.padEnd(24), lyDo);
console.log('Gói:', co([...lay.keys()]), 'byte /', 'cả repo:', co(tatCa), 'byte');</code></pre>
<div class="out">$ node goi.mjs src/dich-vu.mjs
  745 byte  src/dich-vu.mjs          tệp cần sửa
  213 byte  src/lich.mjs             được src/dich-vu.mjs import
  376 byte  src/kho.mjs              được src/dich-vu.mjs import
  728 byte  test/dat-lich.test.mjs   test của src/dich-vu.mjs
Gói: 2062 byte / cả repo: 3801 byte
$ node goi.mjs src/lich.mjs
  213 byte  src/lich.mjs             tệp cần sửa
  509 byte  test/lich.test.mjs       test của src/lich.mjs
Gói: 722 byte / cả repo: 3801 byte</div>
<p>Với việc sửa <code>lich.mjs</code>, chỉ cần 722 trên 3.801 byte, chưa tới một phần năm. Repo này nhỏ xíu nên đưa hết cũng được. Trong đồ án vài trăm tệp, tỉ lệ đó thường nhỏ hơn nhiều, và phần thừa bắt đầu gây hại.</p>
<p>Script có giới hạn rõ: nó đi <em>xuống</em> những tệp được import, không đi <em>lên</em> nơi gọi. Khi đổi tham số hay kiểu trả về của một hàm, bạn cần cả nơi gọi:</p>
<div class="out">git grep -n "kiemGio(" -- src test</div>
<p>Phần lớn agent tự làm được việc lần theo này. Bạn làm trước vì hai lý do: phiếu ngắn và trúng hơn, và chính bạn biết thay đổi sẽ lan tới đâu. Lý do thứ hai quan trọng hơn.</p>

<h3>Tài liệu thư viện: đúng phiên bản</h3>
<p>Model học từ dữ liệu cũ, trong đó nhiều phiên bản của một thư viện trộn vào nhau. Hỏi về một hàm, nó có thể trả lời đúng cho bản 4 trong khi bạn cài bản 6. <a href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac">Bài 2.3</a> đã cho thấy hậu quả. Cách phòng là đưa tài liệu, theo thứ tự ưu tiên:</p>
<ol>
<li><strong>Hỏi chính bản đang cài.</strong> Đây là nguồn không bao giờ lệch phiên bản.</li>
<li><strong>Tài liệu và kiểu dữ liệu đi kèm gói</strong>: README, <code>CHANGELOG</code> và tệp <code>.d.ts</code> trong <code>node_modules/tên-gói</code>. Trong Java, xem mã nguồn của đúng phiên bản trong <code>pom.xml</code>.</li>
<li><strong>Trang chính thức</strong>, chọn đúng phiên bản trên trang.</li>
<li><strong>Công cụ tài liệu</strong> như <code>llms.txt</code> hoặc một MCP server tài liệu.</li>
</ol>
<p>Ví dụ cho cách thứ nhất. Model từng gặp ba cách viết phép gom nhóm mảng trong JavaScript: <code>Object.groupBy(ds, ...)</code>, <code>ds.groupBy(...)</code> và <code>ds.group(...)</code>. Cái nào có trong Node của bạn?</p>
<div class="out">$ node -p "[process.version, typeof Object.groupBy, typeof [].groupBy, typeof [].group].join(' | ')"
v22.23.3 | function | undefined | undefined</div>
<p>Chỉ cái đầu. Một dòng lệnh, xong tranh luận. Với một gói, dùng <code>npm ls tên-gói</code> để biết phiên bản, rồi ghi luôn vào phiếu: <em>"React Router 7, xem kiểu trong node_modules/react-router, đừng dùng cú pháp bản 5"</em>.</p>

<h4>llms.txt và MCP tài liệu</h4>
<p><code>llms.txt</code> là một <a href="https://llmstxt.org/" target="_blank" rel="noopener">đề xuất</a>: trang web đặt một tệp Markdown ở gốc, tóm tắt trang và dẫn tới các bản tài liệu dạng chữ gọn, để agent đọc thay cho HTML rối. Nó là quy ước tự nguyện, nên có trang có, có trang không. Tài liệu của Claude Code là một ví dụ có dùng. Hãy thử thêm <code>/llms.txt</code> vào trang tài liệu bạn hay đọc.</p>
<p>MCP là cách nối công cụ ngoài vào agent, học ở <a href="/courses/ai-coding/learn?lessonSlug=ai-6-3-mcp">bài 6.3</a>. Có những server chuyên trả tài liệu theo tên thư viện và phiên bản, ví dụ <a href="https://github.com/upstash/context7" target="_blank" rel="noopener">Context7</a>. Tiện, nhưng hãy nhớ hai điều. Chính trang của nó nói tài liệu do cộng đồng đóng góp và không bảo đảm chính xác hay an toàn. Và nội dung đó là chữ của người lạ đi vào ngữ cảnh, đúng loại rủi ro ở <a href="/courses/ai-coding/learn?lessonSlug=ai-8-3-injection">bài 8.3</a>. Người soạn không cài và không thử server này.</p>

<h3>Dài quá thì kém đi</h3>
<p>Cửa sổ ngữ cảnh ngày càng lớn, nên dễ nghĩ cứ đưa hết vào là xong. Một <a href="https://www.trychroma.com/research/context-rot" target="_blank" rel="noopener">báo cáo của Chroma</a> (7/2025) thử 18 model và thấy kết quả càng kém ổn định khi đầu vào càng dài, ngay cả với việc đơn giản. Các model đó nay đã cũ, và Chroma là công ty bán cơ sở dữ liệu cho tìm kiếm. Nhưng lời khuyên thực tế vẫn đứng vững, vì đưa ít mà trúng thì vừa rẻ vừa dễ kiểm.</p>
<p>Dấu hiệu ngữ cảnh đã quá dài hoặc quá lẫn:</p>
<ul>
<li>Agent quên một ràng buộc bạn đã nói từ đầu.</li>
<li>Nó nhắc lại cách làm đã bị bạn bác bỏ.</li>
<li>Nó lẫn tên hàm của việc này với việc trước.</li>
<li>Công cụ báo đã tóm tắt cuộc trò chuyện. Tóm tắt thì mất chi tiết.</li>
</ul>
<p>Cách xử lý, từ nhẹ tới mạnh:</p>
<ol>
<li>Nhắc lại ràng buộc quan trọng ngay trong câu tiếp theo.</li>
<li>Bảo agent ghi trạng thái ra tệp: đã xong gì, còn gì, quyết định nào đã chốt. Đọc lại tệp đó.</li>
<li>Mở phiên mới, đưa tệp trạng thái và phiếu giao việc.</li>
</ol>
<p>Bước hai đáng làm thành thói quen. Tệp đó sống lâu hơn mọi phiên, và người khác trong nhóm cũng đọc được.</p>

<h3>Những thứ không nên đưa</h3>
<table>
<thead><tr><th>Thứ hay bị dán vào</th><th>Đưa gì thay thế</th></tr></thead>
<tbody>
<tr><td>Cả tệp log</td><td>Dòng lỗi và vài dòng quanh nó</td></tr>
<tr><td>Cả <code>package-lock.json</code></td><td>Kết quả <code>npm ls tên-gói</code></td></tr>
<tr><td>Ảnh chụp thông báo lỗi</td><td>Chữ của lỗi, sao chép được và tìm được</td></tr>
<tr><td>Cả trang tài liệu</td><td>Đúng mục cần dùng, kèm đường dẫn và phiên bản</td></tr>
<tr><td>Tài liệu thiết kế từ năm ngoái</td><td>Kiểm xem còn đúng không đã. Xem <a href="/courses/ai-coding/learn?lessonSlug=ai-7-4-cai-thien">bài 7.4</a></td></tr>
</tbody>
</table>

<h3>Còn pgvector thì sao?</h3>
<p>Mọi thứ ở trên là chuyện bạn đưa ngữ cảnh cho công cụ viết mã. Nếu <em>sản phẩm</em> của bạn cần tự tìm tài liệu để trả lời người dùng, đó là bài toán khác. Khi đó bạn lưu embedding trong cơ sở dữ liệu, ví dụ PostgreSQL với pgvector. Khóa RAG dạy từ đầu, và bạn không cần nó để dùng agent viết mã.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Viết "xem các tệp liên quan". Bạn biết tệp nào, hãy ghi tên.</li>
<li>Đưa tệp mẫu đã lỗi thời. Agent sẽ bắt chước đúng cái bạn đang muốn bỏ.</li>
<li>Không ghi phiên bản, rồi bực mình vì nhận cú pháp cũ.</li>
<li>Cài năm MCP server "cho đủ". Mỗi cái chiếm chỗ trong ngữ cảnh và mở thêm một đường vào.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Lấy việc tiếp theo trong đồ án. Viết phiếu có đủ bốn điểm bám: chỗ sửa, chỗ lấy dữ liệu, mẫu, chỗ đặt test.</li>
<li>Sửa <code>goi.mjs</code> để thêm cả những tệp import tệp đích. <em>Gợi ý: quét mọi tệp <code>.mjs</code>, tìm <code>from</code> trỏ về nó. Kết quả cho <code>src/lich.mjs</code> phải có <code>src/dich-vu.mjs</code>.</em></li>
<li>Chọn một thư viện bạn dùng. Tìm phiên bản đang cài, trang tài liệu đúng phiên bản, và xem trang đó có <code>llms.txt</code> không.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao "làm theo cách <code>TRUNG_GIO</code> đang ném lỗi" là một câu tốt?</summary><p>Nó chỉ vào mẫu có thật trong repo. Agent biết dùng <code>LoiNghiepVu</code>, mã trạng thái và chỗ đặt phép kiểm mà bạn không phải giải thích.</p></details>
<details><summary>2. Agent viết một hàm mà bạn nghi không có trong bản đang cài. Kiểm nhanh nhất bằng gì?</summary><p>Hỏi chính bản đó: <code>typeof</code> trong Node, xem tệp <code>.d.ts</code> trong <code>node_modules</code>, hoặc biên dịch thử.</p></details>
<details><summary>3. Phiên đã dài, agent quên ràng buộc "không thêm gói". Làm gì?</summary><p>Ghi trạng thái ra tệp, mở phiên mới với tệp đó và phiếu có ràng buộc. Ràng buộc quan trọng nên nằm trong bộ nhớ dự án và có phép kiểm.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/ai-agents/learn?lessonSlug=agt-4-5-context-engineering" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">AI Agents · 4.5: Context engineering</span><span class="lc-sub">Khi bạn tự xây agent</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/rag-vector-search/learn?lessonSlug=rag-3-1-cai-dat-pgvector" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">RAG · 3.1: Cài đặt pgvector</span><span class="lc-sub">Tìm theo nghĩa trong sản phẩm của bạn</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Phiếu tốt có bốn điểm bám: chỗ sửa, chỗ lấy dữ liệu, mẫu, chỗ đặt test.</li>
<li>Hỏi bản đang cài trước, rồi mới tới tài liệu, và luôn ghi phiên bản.</li>
<li>Ngữ cảnh ít mà trúng thì tốt hơn nhiều mà lẫn.</li>
<li>Ghi trạng thái ra tệp để mở phiên mới bất cứ lúc nào.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026. Tài liệu được tra cùng ngày.</em></p>
</div>
`,
    },
    {
      title: "7.3 — Q&A over your own codebase: asking the agent to explain and locate|||7.3 — Hỏi đáp trên chính codebase của bạn: nhờ agent giải thích và chỉ chỗ",
      slug: "ai-7-3-rag",
      type: "LESSON",
      isFreePreview: true,
      description: "Đòi mỗi ý có tệp:dòng và nguyên văn, rồi cho máy kiểm. Năm trích dẫn mẫu, trong đó có một cái khớp chữ mà vẫn sai nghĩa. Cách kiểm câu nói không có, và cách so sơ đồ AI vẽ với import thật.",
      content: `
${G07_3}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3</span>
<h2>Asking about a project, and making the AI point to the right place</h2>
<p class="lead">AI answers about your code usually read smoothly, with file names and line numbers, and one mistake hidden among them. This lesson shows how to ask so that every claim has evidence, how to check that evidence by machine in a second, and which part the machine cannot check.</p>

<h3>Goals</h3>
<ul>
<li>Ask "where is X handled?" so that the answer can be verified.</li>
<li>Make the agent copy the exact line of code, then check it with a script.</li>
<li>Know how to check a claim that something does not exist.</li>
<li>Judge an AI-drawn diagram by comparing it with the code.</li>
</ul>

<h3>Where to start</h3>
<p>The <code>datlich</code> repo at the tag <code>goc</code>, as in <a href="/courses/ai-coding/learn?lessonSlug=ai-7-1-embedding">lesson 7.1</a>. <a href="/courses/ai-coding/learn?lessonSlug=ai-3-2-doc-code">Lesson 3.2</a> taught reading an unknown repo and asking for <code>file:line</code>. This lesson goes one step further: ask for the exact text too, so a machine can check instead of your eyes. The AI answers here are <strong>illustrations</strong> written by the author, with common mistakes planted in them.</p>

<h3>A question that demands evidence</h3>
<div class="out">In this repo, where are two clashing bookings blocked?
One line per point, in this form:
  &lt;your claim&gt; at &#96;file:line&#96;: "&lt;that line, copied exactly&gt;"
Claim only what you can read in the code. Put anything you infer under "Guess".
If a part is not in the repo, say which words you searched for.
Do not change any file.</div>
<p>Why the exact text? Line numbers go wrong easily, because models count badly and the code may have just changed. Copied text is harder to invent, and above all <em>a machine can compare it</em>. Asking this way also makes the agent open the real file instead of half remembering it.</p>
<p>The illustrated answer, saved as <code>tra-loi.md</code>. Its five points say: the comparison of two time ranges; where the booking function looks for a clash; where the error is thrown; a database constraint; where the API returns 409:</p>
<pre><code class="language-text">Chỗ nào chặn hai lịch trùng giờ?

1. Phép so hai khoảng giờ nằm ở &#96;src/lich.mjs:4&#96;: "return a.batDau &lt; b.ketThuc &amp;&amp; b.batDau &lt; a.ketThuc;"
2. Hàm đặt lịch tìm lịch trùng ở &#96;src/dich-vu.mjs:14&#96;: "const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));"
3. Nếu trùng thì báo lỗi ở &#96;src/dich-vu.mjs:17&#96;: "if (trung) throw new LoiNghiepVu('TRUNG_LICH', 409);"
4. CSDL có ràng buộc chống trùng ở &#96;src/db/schema.sql:22&#96;: "EXCLUDE USING gist"
5. API trả mã 409 cho người dùng ở &#96;src/api.mjs:25&#96;: "return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });"</code></pre>
<p>At a glance all five sound reasonable. Stop and guess which ones are wrong before reading on.</p>

<h3>Check by machine</h3>
<pre><code class="language-javascript">// Kiểm trích dẫn: câu trong ngoặc kép có đúng là nằm ở tệp:dòng đó không?
import { existsSync, readFileSync } from 'node:fs';
const gon = (s) =&gt; s.replace(/\\s+/g, ' ').trim();
let hong = 0;
for (const [, tep, dong, trich] of readFileSync(process.argv[2], 'utf8').matchAll(/\\x60([\\w./-]+):(\\d+)\\x60[^"\\n]*"([^\\n]+)"/g)) {
  const cho = tep + ':' + dong;
  const bao = (kq, them = '') =&gt; { if (kq !== 'KHỚP    ') hong++; console.log(kq, cho, them); };
  if (!existsSync(tep)) { bao('KHÔNG CÓ', 'tệp không tồn tại'); continue; }
  const ds = readFileSync(tep, 'utf8').split('\\n').map(gon);
  if (ds[dong - 1]?.includes(gon(trich))) { bao('KHỚP    '); continue; }
  const that = ds.findIndex((d) =&gt; d.includes(gon(trich))) + 1;
  bao(that ? 'LỆCH    ' : 'SAI CHỮ ', that ? 'chữ đúng, nhưng nằm ở dòng ' + that : 'dòng đó là: ' + (ds[dong - 1] ?? '(không có)'));
}
process.exitCode = hong ? 1 : 0;</code></pre>
<div class="out">$ node kiem-trich.mjs tra-loi.md
KHỚP     src/lich.mjs:4 
LỆCH     src/dich-vu.mjs:14 chữ đúng, nhưng nằm ở dòng 16
SAI CHỮ  src/dich-vu.mjs:17 dòng đó là: if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
KHÔNG CÓ src/db/schema.sql:22 tệp không tồn tại
KHỚP     src/api.mjs:25</div>
<p>Line by line:</p>
<ul>
<li><strong>Point 1 matches</strong> (<code>KHỚP</code>). Right file, right line, right text.</li>
<li><strong>Point 2 is shifted</strong> (<code>LỆCH</code>): the text is right but on line 16. A light error, common when a file has just changed. Usable; fix the number.</li>
<li><strong>Point 3 has wrong text</strong> (<code>SAI CHỮ</code>). The AI wrote <code>TRUNG_LICH</code>, the code says <code>TRUNG_GIO</code>. This is more dangerous: if you build the user interface on it, the error message will never appear.</li>
<li><strong>Point 4 cites a file that does not exist</strong> (<code>KHÔNG CÓ</code>). This project stores data in memory and has no SQL file. The model has seen many booking projects with such a constraint, so it filled the gap.</li>
<li><strong>Point 5 matches, and is still wrong.</strong> Line 25 exists and is copied correctly. But it returns 404 for an unknown path and has nothing to do with clashes. The right place is line 27, where a business error becomes a status code.</li>
</ul>
<p>Point 5 is the biggest lesson. A machine can answer "is this line real?". It cannot answer "does this line <em>prove</em> the claim?". The second question is yours. What you gain is that you only have to read lines that are real.</p>
<p>When a point fails, send back the script's output: <em>"Points 3 and 4 do not match the code. Open the files again, correct or remove them. Do not replace them with another place you have not opened."</em></p>

<h3>Checking that something is absent</h3>
<p>"The project has no database constraint" cannot be quoted. To check it, you need a search that would certainly find the thing if it existed:</p>
<div class="out">$ git ls-files '*.sql'; git grep -n -i 'gist'; echo "mã thoát: $?"
mã thoát: 1</div>
<p>No SQL files, no word <code>gist</code>. For a claim of absence, ask for three things: which words were searched, in which folder, with which command. Then add one word the agent did not think of. <a href="/courses/ai-coding/learn?lessonSlug=ai-7-1-embedding">Lesson 7.1</a> lists the reasons a search can miss something.</p>
<p>A small trick: try the search on something you <em>know is there</em>. If <code>git grep trungLich</code> finds nothing either, the search is broken, not the code.</p>

<h3>How far can you trust an AI-drawn diagram?</h3>
<p>Diagrams convince because they look good. You ask the AI how the files depend on each other and receive this Mermaid text (an illustration):</p>
<pre><code class="language-text">flowchart LR
  api --&gt; dich-vu
  api --&gt; kho
  dich-vu --&gt; lich
  dich-vu --&gt; kho
  lich --&gt; kho</code></pre>
<p>Mermaid is text, so it can be compared with the code. The script collects all real <code>import</code> lines and checks each arrow (<code>có thật</code> = real, <code>KHÔNG CÓ</code> = not there):</p>
<pre><code class="language-javascript">// So mũi tên trong sơ đồ (Mermaid) với import thật trong src/.
import { readdirSync, readFileSync } from 'node:fs';
const that = new Set(), ve = new Set();
for (const t of readdirSync('src')) for (const [, n] of readFileSync('src/' + t, 'utf8').matchAll(/from '\\.\\/([\\w-]+)\\.mjs'/g)) that.add(t.replace('.mjs', '') + ' --&gt; ' + n);
for (const [m] of readFileSync(process.argv[2], 'utf8').matchAll(/[\\w-]+ --&gt; [\\w-]+/g)) ve.add(m);
for (const m of ve) console.log(that.has(m) ? 'có thật   ' : 'KHÔNG CÓ  ', m);
for (const m of that) if (!ve.has(m)) console.log('VẼ THIẾU  ', m);</code></pre>
<div class="out">$ node so-do.mjs so-do-ai.mmd
có thật    api --&gt; dich-vu
KHÔNG CÓ   api --&gt; kho
có thật    dich-vu --&gt; lich
có thật    dich-vu --&gt; kho
KHÔNG CÓ   lich --&gt; kho</div>
<p>Two of five arrows are not real. <code>api --> kho</code> sounds plausible, and does exist in a later version of this project, in lesson 3.2. At this commit it does not. <code>lich --> kho</code> is simply wrong, and it hides something valuable in the design: the clash rule is a pure function that never touches the data, so it is very easy to test.</p>
<p>Different diagrams deserve different trust:</p>
<table>
<thead><tr><th>Diagram</th><th>How to check it</th><th>Trust</th></tr></thead>
<tbody>
<tr><td>Which file depends on which</td><td>Compare with <code>import</code>; can be automated</td><td>High, after comparing</td></tr>
<tr><td>Tables and foreign keys</td><td>Compare with migrations or the real database</td><td>High, after comparing</td></tr>
<tr><td>Order of calls in one request</td><td>Add <code>console.log</code> or a breakpoint and run it</td><td>Medium. Error branches are often missing</td></tr>
<tr><td>Data flow across several services</td><td>Ask people, read configuration and logs</td><td>Low. The repo does not hold enough information</td></tr>
<tr><td>"Why it was designed this way"</td><td>Commit history, decision log, the person who wrote it</td><td>Treat it as a guess</td></tr>
</tbody>
</table>
<p>If a diagram goes into your project report, <strong>generate</strong> what can be generated from the code instead of asking an AI to look at the code and draw. You can ask the AI to write the generating script. A script can run again when the code changes.</p>

<h3>Use the verified answer</h3>
<p>When every point matches and you have checked that it proves its claim, keep what is worth keeping: a short piece in <code>docs/</code>, with the commit at which you checked it. Next time you and the agent start from there. The commit tells you how old it is, which is the subject of <a href="/courses/ai-coding/learn?lessonSlug=ai-7-4-cai-thien">lesson 7.4</a>.</p>

<h3>Common mistakes</h3>
<ul>
<li>Trusting an answer because it has <code>file:line</code>. A wrong citation looks exactly like a right one.</li>
<li>Checking the first point, finding it right, and skipping the other four. Mistakes are often in the middle and at the end.</li>
<li>Asking "is that correct?" in the same session. The agent easily agrees with you, or with itself. Check against the code.</li>
<li>Pasting an AI diagram into the report, then being asked "where is this arrow in the code?".</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Rewrite point 5 correctly, then run <code>kiem-trich.mjs</code> to make sure the citation matches. <em>Hint: look at the <code>catch</code> block in <code>src/api.mjs</code>.</em></li>
<li>Ask your agent a "where is … handled" question about your project with the form above. How many points match, are shifted, or have wrong text? Does one match but prove nothing?</li>
<li>Change <code>so-do.mjs</code> so it reads the <code>import</code> lines of your React project. Have the AI draw first, then compare.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. Why is asking for the exact text better than only a line number?</summary><p>A machine can compare the text with the real file, and finds it even if the number is off. With only a number you must open every place yourself.</p></details>
<details><summary>2. The script says all citations match. What is left for you?</summary><p>Read each line and ask whether it proves the claim. Point 5 matched in text and was wrong in meaning. Then ask: which place was not mentioned at all?</p></details>
<details><summary>3. The AI says "this project checks permissions nowhere". How do you check?</summary><p>Ask which words it searched, then search more yourself: <code>403</code>, <code>401</code>, <code>nguoi</code>, <code>quyen</code>, <code>authorization</code>. Try the search on something you know exists, to be sure the method works.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Legacy code · 2.5: Drawing what you understood</span><span class="lc-sub">C4 and sequence diagrams drawn by you</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-4-lich-su" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Legacy code · 2.4: Reading history to learn "why"</span><span class="lc-sub">git log and blame</span></span></a>

<h3>Summary</h3>
<ul>
<li>Ask for <code>file:line</code> and exact text for every point, with guesses kept apart.</li>
<li>A machine checks whether a citation is real. A person checks whether it proves anything.</li>
<li>A claim of absence needs the list of words searched and a test on something that exists.</li>
<li>Compare a diagram with the code whenever you can. Treat diagrams of "why" as guesses.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3</span>
<h2>Hỏi về dự án và bắt AI trích đúng chỗ</h2>
<p class="lead">Câu trả lời của AI về mã của bạn thường trôi chảy, có tên tệp, có số dòng, và có một chỗ sai nằm lẫn trong đó. Bài này dạy cách hỏi để mỗi câu đều có bằng chứng, dùng máy kiểm bằng chứng trong một giây, và nhận ra phần mà máy không kiểm được.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Đặt câu hỏi "chỗ nào xử lý X?" để có câu trả lời kiểm được.</li>
<li>Bắt agent chép nguyên văn dòng mã, rồi kiểm bằng script.</li>
<li>Biết cách kiểm một câu nói "không có".</li>
<li>Đánh giá một sơ đồ do AI vẽ bằng cách so với mã.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Repo <code>datlich</code> tại tag <code>goc</code>, như <a href="/courses/ai-coding/learn?lessonSlug=ai-7-1-embedding">bài 7.1</a>. <a href="/courses/ai-coding/learn?lessonSlug=ai-3-2-doc-code">Bài 3.2</a> đã dạy đọc repo lạ và hỏi kèm <code>tệp:dòng</code>. Bài này đi thêm một bước: đòi cả nguyên văn, để máy kiểm thay mắt. Các câu trả lời của AI ở đây là <strong>ví dụ minh họa</strong> do người soạn viết, có cài lỗi hay gặp.</p>

<h3>Câu hỏi đòi bằng chứng</h3>
<div class="out">Trong repo này, chỗ nào chặn hai lịch trùng giờ?
Mỗi ý một dòng, theo mẫu:
  &lt;điều bạn khẳng định&gt; ở &#96;tệp:dòng&#96;: "&lt;chép nguyên văn dòng đó&gt;"
Chỉ khẳng định điều đọc được trong mã. Điều suy ra thì ghi riêng dưới mục "Đoán".
Nếu một phần không có trong repo, nói rõ bạn đã tìm bằng những từ nào.
Không sửa tệp nào.</div>
<p>Vì sao đòi nguyên văn? Số dòng rất dễ sai, vì model đếm kém và mã vừa bị sửa. Câu chép lại thì khó bịa hơn, và quan trọng là <em>máy so được</em>. Hỏi như vậy còn khiến agent phải mở tệp thật thay vì nhớ mang máng.</p>
<p>Câu trả lời minh họa, lưu thành <code>tra-loi.md</code>:</p>
<pre><code class="language-text">Chỗ nào chặn hai lịch trùng giờ?

1. Phép so hai khoảng giờ nằm ở &#96;src/lich.mjs:4&#96;: "return a.batDau &lt; b.ketThuc &amp;&amp; b.batDau &lt; a.ketThuc;"
2. Hàm đặt lịch tìm lịch trùng ở &#96;src/dich-vu.mjs:14&#96;: "const trung = tatCa().some((l) =&gt; l.phong === phong &amp;&amp; l.ngay === ngay &amp;&amp; trungLich(l, lich));"
3. Nếu trùng thì báo lỗi ở &#96;src/dich-vu.mjs:17&#96;: "if (trung) throw new LoiNghiepVu('TRUNG_LICH', 409);"
4. CSDL có ràng buộc chống trùng ở &#96;src/db/schema.sql:22&#96;: "EXCLUDE USING gist"
5. API trả mã 409 cho người dùng ở &#96;src/api.mjs:25&#96;: "return tra(404, { loi: 'KHONG_CO_DUONG_DAN' });"</code></pre>
<p>Đọc lướt thì cả năm ý đều hợp lý. Hãy dừng lại đoán xem ý nào sai trước khi đọc tiếp.</p>

<h3>Kiểm bằng máy</h3>
<pre><code class="language-javascript">// Kiểm trích dẫn: câu trong ngoặc kép có đúng là nằm ở tệp:dòng đó không?
import { existsSync, readFileSync } from 'node:fs';
const gon = (s) =&gt; s.replace(/\\s+/g, ' ').trim();
let hong = 0;
for (const [, tep, dong, trich] of readFileSync(process.argv[2], 'utf8').matchAll(/\\x60([\\w./-]+):(\\d+)\\x60[^"\\n]*"([^\\n]+)"/g)) {
  const cho = tep + ':' + dong;
  const bao = (kq, them = '') =&gt; { if (kq !== 'KHỚP    ') hong++; console.log(kq, cho, them); };
  if (!existsSync(tep)) { bao('KHÔNG CÓ', 'tệp không tồn tại'); continue; }
  const ds = readFileSync(tep, 'utf8').split('\\n').map(gon);
  if (ds[dong - 1]?.includes(gon(trich))) { bao('KHỚP    '); continue; }
  const that = ds.findIndex((d) =&gt; d.includes(gon(trich))) + 1;
  bao(that ? 'LỆCH    ' : 'SAI CHỮ ', that ? 'chữ đúng, nhưng nằm ở dòng ' + that : 'dòng đó là: ' + (ds[dong - 1] ?? '(không có)'));
}
process.exitCode = hong ? 1 : 0;</code></pre>
<div class="out">$ node kiem-trich.mjs tra-loi.md
KHỚP     src/lich.mjs:4 
LỆCH     src/dich-vu.mjs:14 chữ đúng, nhưng nằm ở dòng 16
SAI CHỮ  src/dich-vu.mjs:17 dòng đó là: if (trung) throw new LoiNghiepVu('TRUNG_GIO', 409);
KHÔNG CÓ src/db/schema.sql:22 tệp không tồn tại
KHỚP     src/api.mjs:25</div>
<p>Đọc từng dòng:</p>
<ul>
<li><strong>Ý 1 khớp.</strong> Đúng tệp, đúng dòng, đúng chữ.</li>
<li><strong>Ý 2 lệch dòng.</strong> Mã có thật, chỉ sai số. Lỗi nhẹ, hay gặp khi tệp vừa thay đổi. Dùng được, sửa lại số.</li>
<li><strong>Ý 3 sai chữ.</strong> AI viết <code>TRUNG_LICH</code>, mã thật là <code>TRUNG_GIO</code>. Lỗi này nguy hiểm hơn: nếu bạn viết giao diện dựa theo câu đó, thông báo lỗi sẽ không bao giờ hiện.</li>
<li><strong>Ý 4 trích một tệp không tồn tại.</strong> Dự án này lưu trong bộ nhớ, không có tệp SQL nào. Model đã thấy nhiều dự án đặt lịch có ràng buộc như vậy, nên nó điền vào chỗ trống.</li>
<li><strong>Ý 5 khớp, nhưng vẫn sai.</strong> Dòng 25 có thật và chép đúng. Nhưng nó trả 404 khi không có đường dẫn, không liên quan tới lỗi trùng giờ. Chỗ đúng là dòng 27, nơi lỗi nghiệp vụ được đổi thành mã trạng thái.</li>
</ul>
<p>Ý 5 là bài học lớn nhất. Máy trả lời được câu "dòng này có thật không?". Nó không trả lời được câu "dòng này có <em>chứng minh</em> điều đang nói không?". Câu thứ hai là việc của bạn. Phần được lợi là bạn chỉ còn phải đọc những dòng có thật.</p>
<p>Khi có ý hỏng, trả lại bằng chính kết quả của script: <em>"Ý 3 và 4 không khớp với mã. Mở lại tệp, sửa hoặc bỏ. Đừng thay bằng một chỗ khác nếu bạn chưa mở nó ra."</em></p>

<h3>Kiểm một câu nói "không có"</h3>
<p>"Dự án không có ràng buộc trong cơ sở dữ liệu" là một câu không trích dẫn được. Muốn kiểm nó, bạn cần một phép tìm mà nếu có thì chắc chắn phải thấy:</p>
<div class="out">$ git ls-files '*.sql'; git grep -n -i 'gist'; echo "mã thoát: $?"
mã thoát: 1</div>
<p>Không có tệp SQL, không có chữ <code>gist</code>. Với một câu "không có", hãy đòi ba thứ: đã tìm những từ nào, trong thư mục nào, bằng lệnh gì. Rồi bạn thêm một từ nữa mà agent chưa nghĩ tới. <a href="/courses/ai-coding/learn?lessonSlug=ai-7-1-embedding">Bài 7.1</a> có danh sách lý do khiến một phép tìm bị sót.</p>
<p>Một mẹo nhỏ: thử phép tìm trên thứ mà bạn <em>biết là có</em>. Nếu <code>git grep trungLich</code> cũng không ra gì, thì phép tìm hỏng, chứ không phải mã không có.</p>

<h3>Sơ đồ do AI vẽ tin tới đâu?</h3>
<p>Sơ đồ rất thuyết phục vì nó đẹp. Bạn nhờ AI vẽ các tệp phụ thuộc nhau ra sao, và nhận được đoạn Mermaid này (ví dụ minh họa):</p>
<pre><code class="language-text">flowchart LR
  api --&gt; dich-vu
  api --&gt; kho
  dich-vu --&gt; lich
  dich-vu --&gt; kho
  lich --&gt; kho</code></pre>
<p>Mermaid là chữ, nên so được với mã. Script lấy mọi <code>import</code> thật rồi đối chiếu từng mũi tên:</p>
<pre><code class="language-javascript">// So mũi tên trong sơ đồ (Mermaid) với import thật trong src/.
import { readdirSync, readFileSync } from 'node:fs';
const that = new Set(), ve = new Set();
for (const t of readdirSync('src')) for (const [, n] of readFileSync('src/' + t, 'utf8').matchAll(/from '\\.\\/([\\w-]+)\\.mjs'/g)) that.add(t.replace('.mjs', '') + ' --&gt; ' + n);
for (const [m] of readFileSync(process.argv[2], 'utf8').matchAll(/[\\w-]+ --&gt; [\\w-]+/g)) ve.add(m);
for (const m of ve) console.log(that.has(m) ? 'có thật   ' : 'KHÔNG CÓ  ', m);
for (const m of that) if (!ve.has(m)) console.log('VẼ THIẾU  ', m);</code></pre>
<div class="out">$ node so-do.mjs so-do-ai.mmd
có thật    api --&gt; dich-vu
KHÔNG CÓ   api --&gt; kho
có thật    dich-vu --&gt; lich
có thật    dich-vu --&gt; kho
KHÔNG CÓ   lich --&gt; kho</div>
<p>Hai trên năm mũi tên không có thật. Mũi tên <code>api --> kho</code> nghe hợp lý, và đúng là có ở một phiên bản sau của dự án này, trong bài 3.2. Ở commit này thì chưa. Mũi tên <code>lich --> kho</code> sai hẳn, và nó che mất một điều đáng quý của thiết kế: luật trùng giờ là hàm thuần, không đụng tới dữ liệu, nên rất dễ test.</p>
<p>Mỗi loại sơ đồ có độ tin khác nhau:</p>
<table>
<thead><tr><th>Loại sơ đồ</th><th>Kiểm bằng gì</th><th>Mức tin</th></tr></thead>
<tbody>
<tr><td>Tệp nào phụ thuộc tệp nào</td><td>So với <code>import</code>, tự động được</td><td>Cao, sau khi so</td></tr>
<tr><td>Bảng và khóa ngoại</td><td>So với migration hoặc cơ sở dữ liệu thật</td><td>Cao, sau khi so</td></tr>
<tr><td>Thứ tự gọi trong một request</td><td>Đặt <code>console.log</code> hoặc điểm dừng rồi chạy thật</td><td>Vừa. Hay thiếu nhánh lỗi</td></tr>
<tr><td>Luồng dữ liệu qua nhiều dịch vụ</td><td>Hỏi người, xem cấu hình và log</td><td>Thấp. Repo không chứa đủ thông tin</td></tr>
<tr><td>"Vì sao thiết kế như vậy"</td><td>Lịch sử commit, nhật ký quyết định, người viết</td><td>Coi là đoán</td></tr>
</tbody>
</table>
<p>Nếu sơ đồ sẽ nằm trong báo cáo đồ án, hãy <strong>sinh</strong> phần sinh được từ mã, thay vì nhờ AI nhìn mã rồi vẽ. Bạn có thể nhờ AI viết script sinh. Script thì chạy lại được khi mã đổi.</p>

<h3>Dùng câu trả lời đã kiểm</h3>
<p>Khi mọi ý đã khớp và bạn đã đọc xem chúng có chứng minh đúng điều được nói, hãy ghi lại phần đáng giữ: một đoạn ngắn trong <code>docs/</code>, kèm commit lúc kiểm. Lần sau bạn và agent bắt đầu từ đó. Ghi commit là để biết nó cũ từ bao giờ, chuyện của <a href="/courses/ai-coding/learn?lessonSlug=ai-7-4-cai-thien">bài 7.4</a>.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Thấy có <code>tệp:dòng</code> là tin. Trích dẫn sai trông y hệt trích dẫn đúng.</li>
<li>Kiểm một ý đầu thấy đúng rồi bỏ qua bốn ý sau. Lỗi thường nằm ở những ý giữa và cuối.</li>
<li>Hỏi "có đúng không?" ngay trong phiên đó. Agent dễ đồng ý với bạn, hoặc với chính nó. Hãy kiểm bằng mã.</li>
<li>Dán sơ đồ AI vẽ vào báo cáo rồi bị hỏi "mũi tên này là chỗ nào trong mã?".</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Viết lại ý 5 cho đúng, rồi chạy <code>kiem-trich.mjs</code> để chắc rằng trích dẫn khớp. <em>Gợi ý: xem khối <code>catch</code> trong <code>src/api.mjs</code>.</em></li>
<li>Hỏi agent của bạn một câu "chỗ nào xử lý…" trong đồ án, dùng mẫu ở trên. Bao nhiêu ý khớp, lệch, sai chữ? Có ý nào khớp mà không chứng minh được gì không?</li>
<li>Sửa <code>so-do.mjs</code> để đọc được <code>import</code> của dự án React của bạn. Nhờ AI vẽ sơ đồ trước, rồi so.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Vì sao đòi nguyên văn tốt hơn chỉ đòi số dòng?</summary><p>Máy so được nguyên văn với tệp thật, và tìm ra cả khi số dòng lệch. Chỉ có số dòng thì bạn phải tự mở từng chỗ.</p></details>
<details><summary>2. Script báo mọi trích dẫn đều khớp. Bạn còn phải làm gì?</summary><p>Đọc từng dòng và hỏi: nó có chứng minh điều được khẳng định không? Ý 5 khớp chữ mà vẫn sai nghĩa. Rồi hỏi thêm: còn chỗ nào chưa được nhắc tới?</p></details>
<details><summary>3. AI nói "dự án không kiểm quyền ở đâu cả". Kiểm thế nào?</summary><p>Hỏi nó đã tìm từ nào, rồi tự tìm thêm: <code>403</code>, <code>401</code>, <code>nguoi</code>, <code>quyen</code>, <code>authorization</code>. Thử một phép tìm trên thứ bạn biết là có để chắc cách tìm không hỏng.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-5-so-do" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Đọc code cũ · 2.5: Vẽ lại điều đã hiểu</span><span class="lc-sub">Sơ đồ C4 và sơ đồ tuần tự do chính bạn vẽ</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-4-lich-su" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Đọc code cũ · 2.4: Đọc lịch sử để hiểu "vì sao"</span><span class="lc-sub">git log và blame</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Đòi mỗi ý có <code>tệp:dòng</code> và nguyên văn, phần suy ra để riêng.</li>
<li>Máy kiểm được trích dẫn có thật hay không. Người kiểm nó có chứng minh được gì không.</li>
<li>Câu "không có" cần danh sách từ đã tìm và một phép thử ngược.</li>
<li>Sơ đồ nào so được với mã thì hãy so. Sơ đồ về "vì sao" thì coi là đoán.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
    {
      title: "7.4 — Keeping the agent’s context fresh: conventions, lessons and stale docs|||7.4 — Giữ ngữ cảnh của agent luôn mới: quy ước, bài học và tài liệu cũ",
      slug: "ai-7-4-cai-thien",
      type: "LESSON",
      isFreePreview: true,
      description: "Agent làm đúng theo tài liệu đã sai từ lâu. Dùng lịch sử Git tìm tài liệu chưa theo kịp mã, dọn mà không mất lịch sử, và đo xem luật ghi vào bộ nhớ có ngăn được lỗi cũ quay lại không.",
      content: `
${G07_4}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4</span>
<h2>When the agent answers from outdated documents</h2>
<p class="lead">The agent did exactly what the document says, and the document has been wrong for two months. This kind of mistake is the hardest to see, because nobody did anything wrong. This lesson shows how to find outdated documents with Git history, clean them up, and measure whether a recorded lesson really keeps a mistake from coming back.</p>

<h3>Goals</h3>
<ul>
<li>Recognise three sources of outdated answers.</li>
<li>Find suspicious documents with a small script.</li>
<li>Clean up without losing history.</li>
<li>Turn repeated review comments into rules, then into checks, and measure the result.</li>
</ul>

<h3>Where to start</h3>
<p>The <code>datlich</code> repo at the tag <code>goc</code>, plus two small documents and the change-time feature from <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">lesson 2.1</a>. <a href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an">Lesson 1.2</a> already has <code>kiem-nho.mjs</code>, which catches commands and paths that no longer exist. This lesson looks for a harder kind: the path is still there, but the content has changed.</p>

<h3>Three sources of outdated answers</h3>
<table>
<thead><tr><th>Source</th><th>Sign</th><th>Cure</th></tr></thead>
<tbody>
<tr><td>The model finished learning long ago</td><td>Uses old library syntax, does not know the new version</td><td>Provide docs and the version, as in <a href="/courses/ai-coding/learn?lessonSlug=ai-7-2-pgvector">lesson 7.2</a></td></tr>
<tr><td>Documents in the repo are outdated</td><td>Follows the README exactly, but the README is wrong</td><td>Find them, fix them or put them away</td></tr>
<tr><td>The session is too long</td><td>Mentions code that was changed an hour ago</td><td>Tell it to read the file again, or start a new session</td></tr>
</tbody>
</table>
<p>About the first: every model has a date where its learning stopped. It does not know library versions released later, and usually <em>does not say that it does not know</em>. Do not ask "do you know the latest version?". Give evidence: the installed version, the page listing changes between the two.</p>
<p>The second is the one you control, so this lesson focuses on it. A person reading an old README often gets suspicious. An agent takes it as the truth and writes code to match.</p>

<h3>Find suspicious documents</h3>
<p>The idea: which files does a document mention, and how many times have they changed <em>since</em> the document was last edited? Git knows both. (<code>NGHI</code> = suspicious, <code>ổn</code> = fine, <code>MẤT</code> = missing, <code>đổi 2 lần</code> = changed twice.)</p>
<pre><code class="language-javascript">// Tìm tài liệu có thể đã cũ: tài liệu nhắc tới tệp nào, và tệp đó đã đổi bao nhiêu lần SAU lần sửa tài liệu gần nhất?
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
const git = (...a) =&gt; execFileSync('git', a, { encoding: 'utf8' }).trim();
for (const doc of git('ls-files', '*.md').split('\\n')) {
  const moc = git('log', '-1', '--format=%h', '--', doc);
  const nhac = new Set(readFileSync(doc, 'utf8').match(/\\b(?:src|test|cong|docs)\\/[\\w./-]*\\w\\.\\w+/g) ?? []);
  for (const tep of nhac) {
    if (!existsSync(tep)) { console.log('MẤT  ', doc, '-&gt;', tep); continue; }
    const sau = git('log', '--format=%h %s', moc + '..HEAD', '--', tep).split('\\n').filter(Boolean);
    console.log(sau.length ? 'NGHI ' : 'ổn   ', doc, '-&gt;', tep, sau.length ? '(đổi ' + sau.length + ' lần, gần nhất: ' + sau[0] + ')' : '');
  }
}</code></pre>
<div class="out">$ git log --oneline -4
a84951c Đổi giờ: sửa sau review
1644471 Thêm chức năng đổi giờ
40f4354 Thêm bản đồ mã và cách test
9d0fd08 Bản khởi đầu chương 2: đặt lịch, chống trùng giờ
$ node cu.mjs
NGHI  docs/ban-do.md -&gt; src/lich.mjs (đổi 2 lần, gần nhất: a84951c Đổi giờ: sửa sau review)
NGHI  docs/ban-do.md -&gt; src/dich-vu.mjs (đổi 2 lần, gần nhất: a84951c Đổi giờ: sửa sau review)
NGHI  docs/ban-do.md -&gt; src/api.mjs (đổi 1 lần, gần nhất: 1644471 Thêm chức năng đổi giờ)
ổn    docs/test.md -&gt; test/lich.test.mjs 
MẤT   docs/test.md -&gt; test/mau.mjs</div>
<p>The code map was written before the change-time feature, and all three files it describes have changed. The testing document mentions a file that never existed.</p>
<p>"NGHI" does not mean wrong. <code>src/lich.mjs</code> may have changed while "the time rules live here" is still true. The script only tells you what <em>needs another look</em> and what you can skip. Open the document next to <code>git log -p</code> for that file, fix it, commit. On the next run the line becomes "ổn".</p>
<p>It misses things in two ways. A document without any path is invisible to it. And fixing one typo makes a document look fresh. To be surer, put a line at the top of important documents, <em>"Checked against the code at commit abc1234"</em>, and change it only when you really have checked.</p>
<p>Run the script once a month, or before starting a big feature. Do not make it a gate that blocks PRs straight away: with too many "NGHI" lines, everyone learns to ignore them.</p>

<h3>Clean up without losing anything</h3>
<p>For each suspicious document, choose one of four:</p>
<ol>
<li><strong>Fix it</strong>, if it is still needed and still read.</li>
<li><strong>Replace it with a command.</strong> A list of API paths in the README will go out of date. The line "run <code>git grep -n "req.url ===" src</code> to see them" will not.</li>
<li><strong>Delete it.</strong> Git keeps it. A wrong document is worse than none.</li>
<li><strong>Put it in an archive</strong>, if it explains old decisions. Place it in <code>docs/cu/</code> and write in the very first line:</li>
</ol>
<div class="out">&gt; OUTDATED since 10/12/2026. Replaced by docs/ban-do.md. Read only for history.</div>
<p>That line must be <em>inside the file</em>, not only in the folder name. An agent searching by text can jump into the middle of a file without noticing where it lives. Also write in the project memory: "Do not rely on <code>docs/cu/</code>". If your tool has path-based deny rules, a rule is stronger than a request.</p>
<p>Comments in code are documents too, and they age fastest. A comment "at most 90 minutes" next to the constant 120 confuses people and agents alike. When you review, read the comments around the changed line.</p>
<p>Claude Code's documentation says that when two instructions contradict each other, the model may pick either one, and recommends reviewing memory files from time to time. It also mentions the command <code>/doctor prompt-audit</code>, which looks for outdated or conflicting instructions (<a href="https://code.claude.com/docs/en/memory" target="_blank" rel="noopener">Memory</a>, 27/12/2026). The author has not run this command.</p>

<h3>Write lessons that work</h3>
<p>Every time the agent goes wrong because it lacked project knowledge, you have a lesson. A good line has three parts: <em>what to do, why, and the date</em>.</p>
<div class="out">Weak:    Be careful with time zones.
Better:  Compute dates with Date.UTC, not new Date('...T00:00'). A machine at +7 is one day off. (11/12/2026)</div>
<p>The second says what to write and what to avoid, so the agent can follow it and you can check it. The date helps the next person decide whether to look at it again.</p>

<h3>Measure whether old mistakes come back</h3>
<p>Adding a line to the memory file is easy. The question is whether it works. Record the comments from each review; PR, date and kind are enough. The example data has four kinds: time zone, variable name, edited test, added package:</p>
<pre><code class="language-text">pr,ngay,loai
3,2026-12-01,mui-gio
3,2026-12-01,ten-bien
4,2026-12-03,sua-test
5,2026-12-05,mui-gio
6,2026-12-08,them-goi
7,2026-12-10,mui-gio
8,2026-12-12,sua-test
10,2026-12-17,ten-bien
11,2026-12-19,sua-test
12,2026-12-20,ten-bien</code></pre>
<p>A second file, <code>luat.csv</code>, holds the date each rule was added to memory:</p>
<pre><code class="language-text">loai,ngay
mui-gio,2026-12-11
sua-test,2026-12-13</code></pre>
<pre><code class="language-javascript">// Góp ý nào lặp lại, và sau khi ghi luật vào bộ nhớ thì nó còn xuất hiện không?
import { readFileSync } from 'node:fs';
const doc = (t) =&gt; readFileSync(t, 'utf8').trim().split('\\n').slice(1).map((d) =&gt; d.split(','));
const luat = Object.fromEntries(doc('luat.csv'));
const nhom = Object.groupBy(doc('gop-y.csv'), ([, , loai]) =&gt; loai);
for (const [loai, ds] of Object.entries(nhom)) {
  const tu = luat[loai], sau = tu ? ds.filter(([, ngay]) =&gt; ngay &gt; tu).length : 0;
  const ketLuan = !tu ? (ds.length &gt;= 3 ? 'lặp nhiều, CHƯA có luật' : 'chưa cần luật') : sau ? 'có luật mà VẪN lặp: chuyển thành phép kiểm' : 'chưa thấy lại từ khi có luật';
  console.log(loai.padEnd(10), 'trước', ds.length - sau, '| sau', sau, '|', ketLuan);
}</code></pre>
<div class="out">$ node lap.mjs
mui-gio    trước 3 | sau 0 | chưa thấy lại từ khi có luật
ten-bien   trước 3 | sau 0 | lặp nhiều, CHƯA có luật
sua-test   trước 2 | sau 1 | có luật mà VẪN lặp: chuyển thành phép kiểm
them-goi   trước 1 | sau 0 | chưa cần luật</div>
<p>Each line shows how often it happened before (<code>trước</code>) and after (<code>sau</code>) the rule. Four kinds, four responses:</p>
<ul>
<li><strong>Time zone</strong>: three times before the rule, none after. It seems to work. But how many PRs have touched dates since then? If none, you know nothing yet.</li>
<li><strong>Variable name</strong>: three times, no rule yet. Time to write one.</li>
<li><strong>Edited test</strong>: there is a rule and it still happens. A longer rule or CAPITAL LETTERS usually do not help. Turn it into a check: the gate in <a href="/courses/ai-coding/learn?lessonSlug=ai-9-3-do-danh-gia">lesson 9.3</a> fails when acceptance tests are changed.</li>
<li><strong>Added package</strong>: once. Nothing to do yet.</li>
</ul>
<p>The order is worth remembering: <strong>mention it in the session, write it into memory, turn it into a check</strong>. Each step is firmer than the one before. Once a check exists, delete the matching rule so the memory gets shorter. Memory should hold only what a machine cannot check yet.</p>
<p>To test a new rule quickly, hand over the very task that went wrong, in a new session, from the old commit. Do it a few times, because one success may be luck. <a href="/courses/ai-coding/learn?lessonSlug=ai-8-1-evals">Lesson 8.1</a> turns this into a set of sample tasks.</p>

<h3>Common mistakes</h3>
<ul>
<li>Three documents about the same thing. You fix one and forget two. Keep one place; the others only link to it.</li>
<li>Asking the agent to "update the docs to match the code" and not reading the result. If the code is wrong, now the document is wrong as well.</li>
<li>A memory file that only grows and never shrinks.</li>
<li>Keeping old documents "just in case" right next to the new ones, without a note.</li>
</ul>

<h3>Your turn</h3>
<ol>
<li>Run <code>cu.mjs</code> in your project. Read the first three "NGHI" lines. How many are really wrong? <em>Hint: the script only recognises paths that start with <code>src</code>, <code>test</code>, <code>cong</code> or <code>docs</code>. Adjust the list to your project.</em></li>
<li>Go through your team's last ten review comments and sort them by kind. Which kind appears three times or more?</li>
<li>Pick a rule in your project memory that a machine could check. Write the check, make it fail once, then delete the rule.</li>
</ol>

<h3>Check yourself</h3>
<details><summary>1. The agent followed the README and the code is wrong. Where is the mistake?</summary><p>In the document. Fix the README first and the code second, or the next session will repeat exactly the same mistake.</p></details>
<details><summary>2. Why is "not seen again" no proof that a rule works?</summary><p>Because perhaps no task has touched that topic since the rule was written. You must know how many chances to fail have passed.</p></details>
<details><summary>3. The rule "do not edit tests" exists and the agent still does it. What next?</summary><p>Turn it into an automatic check, like the gate that compares acceptance tests with the original. A request can be forgotten; a gate cannot.</p></details>

<h3>Read next</h3>
<a class="link-card lien-ket-cheo" href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-1-5-readme" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Legacy code · 1.5: The README you wish you had</span><span class="lc-sub">Short documents that age slowly</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Agile · 5.2: Architecture decision records (ADR)</span><span class="lc-sub">Documents that need no updates, because they record one decision at one moment</span></span></a>

<h3>Summary</h3>
<ul>
<li>Outdated answers come from the model, the documents, or a session that is too long. Each has its own cure.</li>
<li>Git shows which documents have fallen behind the code. Only a reader can tell whether they are wrong.</li>
<li>Fix, replace with a command, delete, or archive with an "OUTDATED" line inside the file.</li>
<li>A repeated comment becomes a rule. A rule that is still broken becomes a check.</li>
</ul>
<p><em>Environment: macOS, Node 22.23.3, git 2.51.1, run on 27/12/2026.</em></p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4</span>
<h2>Khi agent trả lời theo tài liệu cũ</h2>
<p class="lead">Agent làm đúng những gì tài liệu viết, còn tài liệu thì đã sai từ hai tháng trước. Đây là loại lỗi khó thấy nhất, vì không ai làm gì sai cả. Bài này dạy cách tìm tài liệu đã cũ bằng lịch sử Git, dọn nó, và đo xem một bài học đã ghi có thật sự ngăn được lỗi quay lại không.</p>

<h3>Mục tiêu</h3>
<ul>
<li>Nhận ra ba nguồn làm agent trả lời theo chuyện cũ.</li>
<li>Tìm tài liệu nghi đã cũ bằng một script nhỏ.</li>
<li>Dọn tài liệu mà không mất lịch sử.</li>
<li>Biến góp ý lặp lại thành luật, rồi thành phép kiểm, và đo kết quả.</li>
</ul>

<h3>Chỗ bắt đầu</h3>
<p>Repo <code>datlich</code> tại tag <code>goc</code>, thêm hai tài liệu nhỏ và phần đổi giờ của <a href="/courses/ai-coding/learn?lessonSlug=ai-2-1-review">bài 2.1</a>. <a href="/courses/ai-coding/learn?lessonSlug=ai-1-2-bo-nho-du-an">Bài 1.2</a> đã có <code>kiem-nho.mjs</code> để bắt lệnh và đường dẫn không còn tồn tại. Bài này tìm loại khó hơn: đường dẫn vẫn còn, nhưng nội dung đã khác.</p>

<h3>Ba nguồn của câu trả lời cũ</h3>
<table>
<thead><tr><th>Nguồn</th><th>Dấu hiệu</th><th>Cách chữa</th></tr></thead>
<tbody>
<tr><td>Model học xong từ trước</td><td>Dùng cú pháp cũ của thư viện, không biết bản mới</td><td>Đưa tài liệu và phiên bản, như <a href="/courses/ai-coding/learn?lessonSlug=ai-7-2-pgvector">bài 7.2</a></td></tr>
<tr><td>Tài liệu trong repo đã cũ</td><td>Làm theo đúng README, nhưng README sai</td><td>Tìm, sửa hoặc cất đi</td></tr>
<tr><td>Phiên làm việc quá dài</td><td>Nhắc lại mã đã bị sửa cách đây một giờ</td><td>Bảo nó đọc lại tệp, hoặc mở phiên mới</td></tr>
</tbody>
</table>
<p>Với nguồn đầu, mọi model đều có ngày dừng học. Thư viện ra bản mới sau ngày đó thì nó không biết, và thường <em>không nói là mình không biết</em>. Đừng hỏi "bạn có biết bản mới nhất không?". Hãy đưa bằng chứng: phiên bản đang cài, trang thay đổi giữa hai bản.</p>
<p>Nguồn thứ hai là phần bạn kiểm soát được, nên bài này tập trung vào đó. Một người đọc README cũ thường thấy nghi. Agent thì coi nó là sự thật và viết mã theo.</p>

<h3>Tìm tài liệu nghi đã cũ</h3>
<p>Ý tưởng: tài liệu nhắc tới tệp nào, và tệp đó đã đổi bao nhiêu lần <em>sau</em> lần sửa tài liệu gần nhất? Git biết cả hai:</p>
<pre><code class="language-javascript">// Tìm tài liệu có thể đã cũ: tài liệu nhắc tới tệp nào, và tệp đó đã đổi bao nhiêu lần SAU lần sửa tài liệu gần nhất?
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
const git = (...a) =&gt; execFileSync('git', a, { encoding: 'utf8' }).trim();
for (const doc of git('ls-files', '*.md').split('\\n')) {
  const moc = git('log', '-1', '--format=%h', '--', doc);
  const nhac = new Set(readFileSync(doc, 'utf8').match(/\\b(?:src|test|cong|docs)\\/[\\w./-]*\\w\\.\\w+/g) ?? []);
  for (const tep of nhac) {
    if (!existsSync(tep)) { console.log('MẤT  ', doc, '-&gt;', tep); continue; }
    const sau = git('log', '--format=%h %s', moc + '..HEAD', '--', tep).split('\\n').filter(Boolean);
    console.log(sau.length ? 'NGHI ' : 'ổn   ', doc, '-&gt;', tep, sau.length ? '(đổi ' + sau.length + ' lần, gần nhất: ' + sau[0] + ')' : '');
  }
}</code></pre>
<div class="out">$ git log --oneline -4
a84951c Đổi giờ: sửa sau review
1644471 Thêm chức năng đổi giờ
40f4354 Thêm bản đồ mã và cách test
9d0fd08 Bản khởi đầu chương 2: đặt lịch, chống trùng giờ
$ node cu.mjs
NGHI  docs/ban-do.md -&gt; src/lich.mjs (đổi 2 lần, gần nhất: a84951c Đổi giờ: sửa sau review)
NGHI  docs/ban-do.md -&gt; src/dich-vu.mjs (đổi 2 lần, gần nhất: a84951c Đổi giờ: sửa sau review)
NGHI  docs/ban-do.md -&gt; src/api.mjs (đổi 1 lần, gần nhất: 1644471 Thêm chức năng đổi giờ)
ổn    docs/test.md -&gt; test/lich.test.mjs 
MẤT   docs/test.md -&gt; test/mau.mjs</div>
<p>Bản đồ mã được viết trước khi có chức năng đổi giờ, và cả ba tệp nó mô tả đã đổi. Tài liệu test nhắc tới một tệp chưa từng tồn tại.</p>
<p>"NGHI" không có nghĩa là sai. Có thể <code>src/lich.mjs</code> đổi mà câu "luật giờ nằm ở đây" vẫn đúng. Script chỉ cho bạn biết chỗ nào <em>cần đọc lại</em>, và chỗ nào có thể bỏ qua. Bạn mở tài liệu cạnh <code>git log -p</code> của tệp đó, sửa, rồi commit. Lần chạy sau dòng ấy thành "ổn".</p>
<p>Có hai cách bỏ sót. Tài liệu không ghi đường dẫn nào thì script không thấy. Và sửa một lỗi chính tả cũng làm tài liệu trông như mới. Muốn chắc hơn, ghi ở đầu tài liệu quan trọng một dòng <em>"Đã đối chiếu với mã tại commit abc1234"</em>, và chỉ đổi dòng đó khi bạn thật sự đối chiếu.</p>
<p>Hãy chạy script mỗi tháng, hoặc trước khi bắt đầu một tính năng lớn. Đừng đặt nó làm cổng chặn PR ngay: quá nhiều "NGHI" thì mọi người sẽ học cách lờ đi.</p>

<h3>Dọn mà không mất</h3>
<p>Với mỗi tài liệu nghi ngờ, chọn một trong bốn:</p>
<ol>
<li><strong>Sửa</strong>, nếu còn cần và còn người đọc.</li>
<li><strong>Thay bằng một lệnh.</strong> Danh sách đường dẫn API trong README sẽ cũ. Dòng "chạy <code>git grep -n "req.url ===" src</code> để xem" thì không.</li>
<li><strong>Xóa.</strong> Git vẫn giữ. Tài liệu sai còn tệ hơn không có.</li>
<li><strong>Cất vào kho cũ</strong>, nếu cần giữ để hiểu quyết định ngày trước. Đặt ở <code>docs/cu/</code> và ghi ngay dòng đầu:</li>
</ol>
<div class="out">&gt; ĐÃ CŨ từ 10/12/2026. Thay bằng docs/ban-do.md. Chỉ đọc để biết lịch sử.</div>
<p>Dòng đó phải nằm <em>trong tệp</em>, không chỉ ở tên thư mục. Agent tìm theo chữ có thể nhảy thẳng vào giữa tệp mà không để ý nó nằm ở đâu. Bạn cũng nên ghi trong bộ nhớ dự án: "Không dùng <code>docs/cu/</code> làm căn cứ". Nếu công cụ có luật cấm đọc theo đường dẫn, dùng luật đó thì chắc hơn lời dặn.</p>
<p>Chú thích trong mã cũng là tài liệu, và cũ nhanh nhất. Một chú thích "tối đa 90 phút" cạnh hằng số 120 sẽ làm cả người lẫn agent phân vân. Khi review, hãy đọc chú thích quanh dòng vừa đổi.</p>
<p>Trang tài liệu của Claude Code nói rằng khi hai chỉ dẫn mâu thuẫn, model có thể chọn một cái bất kỳ, và khuyên xem lại các tệp bộ nhớ định kỳ. Trang đó cũng nhắc tới lệnh <code>/doctor prompt-audit</code> để tìm chỉ dẫn cũ hoặc trái nhau (<a href="https://code.claude.com/docs/en/memory" target="_blank" rel="noopener">Memory</a>, 27/12/2026). Người soạn chưa chạy thử lệnh này.</p>

<h3>Ghi bài học sao cho nó có tác dụng</h3>
<p>Mỗi khi agent sai vì thiếu thông tin về dự án, bạn có một bài học. Dòng ghi tốt có ba phần: <em>điều phải làm, vì sao, ngày nào</em>.</p>
<div class="out">Yếu:  Cẩn thận với múi giờ.
Tốt:  Ngày tính bằng Date.UTC, không dùng new Date('...T00:00'). Máy ở +7 lệch một ngày. (11/12/2026)</div>
<p>Dòng dưới nói rõ phải viết gì và tránh gì, nên agent làm theo được và bạn kiểm được. Ngày giúp người sau biết có nên xem lại không.</p>

<h3>Đo xem lỗi cũ có quay lại không</h3>
<p>Ghi thêm một dòng vào bộ nhớ rất dễ. Câu hỏi là nó có tác dụng không. Hãy ghi lại góp ý trong mỗi lần review, chỉ cần PR, ngày và loại. Đây là dữ liệu ví dụ:</p>
<pre><code class="language-text">pr,ngay,loai
3,2026-12-01,mui-gio
3,2026-12-01,ten-bien
4,2026-12-03,sua-test
5,2026-12-05,mui-gio
6,2026-12-08,them-goi
7,2026-12-10,mui-gio
8,2026-12-12,sua-test
10,2026-12-17,ten-bien
11,2026-12-19,sua-test
12,2026-12-20,ten-bien</code></pre>
<p>Tệp thứ hai, <code>luat.csv</code>, ghi ngày mỗi luật được thêm vào bộ nhớ:</p>
<pre><code class="language-text">loai,ngay
mui-gio,2026-12-11
sua-test,2026-12-13</code></pre>
<pre><code class="language-javascript">// Góp ý nào lặp lại, và sau khi ghi luật vào bộ nhớ thì nó còn xuất hiện không?
import { readFileSync } from 'node:fs';
const doc = (t) =&gt; readFileSync(t, 'utf8').trim().split('\\n').slice(1).map((d) =&gt; d.split(','));
const luat = Object.fromEntries(doc('luat.csv'));
const nhom = Object.groupBy(doc('gop-y.csv'), ([, , loai]) =&gt; loai);
for (const [loai, ds] of Object.entries(nhom)) {
  const tu = luat[loai], sau = tu ? ds.filter(([, ngay]) =&gt; ngay &gt; tu).length : 0;
  const ketLuan = !tu ? (ds.length &gt;= 3 ? 'lặp nhiều, CHƯA có luật' : 'chưa cần luật') : sau ? 'có luật mà VẪN lặp: chuyển thành phép kiểm' : 'chưa thấy lại từ khi có luật';
  console.log(loai.padEnd(10), 'trước', ds.length - sau, '| sau', sau, '|', ketLuan);
}</code></pre>
<div class="out">$ node lap.mjs
mui-gio    trước 3 | sau 0 | chưa thấy lại từ khi có luật
ten-bien   trước 3 | sau 0 | lặp nhiều, CHƯA có luật
sua-test   trước 2 | sau 1 | có luật mà VẪN lặp: chuyển thành phép kiểm
them-goi   trước 1 | sau 0 | chưa cần luật</div>
<p>Bốn loại, bốn cách xử lý:</p>
<ul>
<li><strong>Múi giờ</strong>: ba lần trước khi có luật, không lần nào sau đó. Có vẻ có tác dụng. Nhưng từ đó tới nay có bao nhiêu PR đụng tới ngày tháng? Nếu không có cái nào thì bạn chưa biết gì cả.</li>
<li><strong>Tên biến</strong>: ba lần, chưa ai ghi luật. Đến lúc ghi.</li>
<li><strong>Sửa test</strong>: có luật mà vẫn lặp. Viết luật dài hơn, thêm chữ IN HOA thường không giúp gì. Hãy chuyển nó thành phép kiểm: cổng ở <a href="/courses/ai-coding/learn?lessonSlug=ai-9-3-do-danh-gia">bài 9.3</a> báo hỏng khi test nghiệm thu bị đổi.</li>
<li><strong>Thêm gói</strong>: một lần. Chưa cần làm gì.</li>
</ul>
<p>Thứ tự này đáng nhớ: <strong>nhắc trong phiên, ghi vào bộ nhớ, chuyển thành phép kiểm</strong>. Mỗi bước chắc hơn bước trước. Khi đã có phép kiểm, hãy xóa dòng luật tương ứng để bộ nhớ ngắn lại. Bộ nhớ chỉ nên giữ những điều máy chưa kiểm được.</p>
<p>Muốn thử nhanh một luật mới, giao lại đúng việc từng làm agent sai, trong một phiên mới, từ commit cũ. Làm vài lần, vì một lần đạt có thể là may. <a href="/courses/ai-coding/learn?lessonSlug=ai-8-1-evals">Bài 8.1</a> biến cách này thành bộ việc mẫu.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Để ba tài liệu cùng nói về một chuyện. Sửa một, quên hai. Giữ một nơi, chỗ khác chỉ dẫn đường.</li>
<li>Nhờ agent "cập nhật tài liệu cho khớp với mã" rồi không đọc. Nếu mã đang sai, giờ tài liệu cũng sai theo.</li>
<li>Bộ nhớ chỉ dài ra, không bao giờ ngắn lại.</li>
<li>Giữ tài liệu cũ "phòng khi cần" ngay cạnh tài liệu mới, không ghi chú gì.</li>
</ul>

<h3>Tự làm</h3>
<ol>
<li>Chạy <code>cu.mjs</code> trong đồ án của bạn. Đọc ba dòng "NGHI" đầu tiên. Bao nhiêu dòng thật sự sai? <em>Gợi ý: script chỉ nhận đường dẫn bắt đầu bằng <code>src</code>, <code>test</code>, <code>cong</code>, <code>docs</code>. Sửa danh sách đó cho hợp với dự án.</em></li>
<li>Xem lại mười góp ý review gần nhất của nhóm và xếp loại chúng. Loại nào lặp từ ba lần?</li>
<li>Chọn một dòng luật trong bộ nhớ dự án mà máy kiểm được. Viết phép kiểm, thử cho nó hỏng một lần, rồi xóa dòng luật.</li>
</ol>

<h3>Tự kiểm</h3>
<details><summary>1. Agent làm đúng theo README và mã bị sai. Lỗi ở đâu?</summary><p>Ở tài liệu. Sửa README trước rồi mới sửa mã, nếu không phiên sau sẽ lặp lại đúng lỗi đó.</p></details>
<details><summary>2. Vì sao một luật "chưa thấy lại" chưa chắc đã có tác dụng?</summary><p>Vì có thể từ lúc ghi luật chưa có việc nào đụng tới chuyện đó. Phải biết bao nhiêu cơ hội mắc lỗi đã trôi qua.</p></details>
<details><summary>3. Luật "không sửa test" đã ghi mà agent vẫn sửa. Bước tiếp theo là gì?</summary><p>Chuyển thành phép kiểm chạy tự động, như cổng so test nghiệm thu với bản gốc. Lời dặn thì có thể bị quên, còn cổng thì không.</p></details>

<h3>Đọc tiếp</h3>
<a class="link-card lien-ket-cheo" href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-1-5-readme" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Đọc code cũ · 1.5: Viết README mà bạn ước đã có sẵn</span><span class="lc-sub">Tài liệu ít chữ mà lâu cũ</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr" target="_blank" rel="noopener"><span class="lc-body"><span class="lc-title">Agile · 5.2: Bản ghi quyết định (ADR)</span><span class="lc-sub">Tài liệu không cần cập nhật, vì nó ghi một quyết định tại một thời điểm</span></span></a>

<h3>Tóm tắt</h3>
<ul>
<li>Câu trả lời cũ đến từ model, từ tài liệu, hoặc từ phiên quá dài. Mỗi nguồn có cách chữa riêng.</li>
<li>Git cho biết tài liệu nào chưa theo kịp mã. Người đọc mới biết nó sai hay không.</li>
<li>Sửa, thay bằng lệnh, xóa, hoặc cất đi kèm dòng "ĐÃ CŨ" ngay trong tệp.</li>
<li>Góp ý lặp thì thành luật. Luật vẫn bị vi phạm thì thành phép kiểm.</li>
</ul>
<p><em>Môi trường: macOS, Node 22.23.3, git 2.51.1, chạy ngày 27/12/2026.</em></p>
</div>
`,
    },
  ],
};
