/**
 * Node.js — Chương 3: Module lõi (path, fs, Buffer, stream, events, http).
 * MỌI số đo lấy từ chạy thật trên Node v22.21.0 với file mẫu 348 MB.
 * ⚠️ Trong code mẫu, mọi `${` phải viết thành \${ (file này là template literal).
 */
import G031 from './giang/node-03-1.mjs';

import G032 from './giang/node-03-2.mjs';
import G033 from './giang/node-03-3.mjs';
import G034 from './giang/node-03-4.mjs';
import G035 from './giang/node-03-5.mjs';
const REF = '?ref=%2Fcourses%2Fnodejs%2Flearn&reflabel=Node.js';

export default {
  title: 'Chapter 3 — Core modules|||Chương 3 — Các module lõi',
  description: 'path, fs, Buffer, stream, EventEmitter và http — bộ đồ nghề có sẵn trong Node, không cần cài gì.',
  lessons: [
    /* ─────────────────────────── 3.1 ─────────────────────────── */
    {
      title: '3.1 — path and fs|||3.1 — path và fs',
      slug: 'nodejs-3-1-path-fs',
      type: 'VIDEO',
      description: 'Làm việc với đường dẫn cho đúng trên mọi hệ điều hành, và ba phong cách API của fs.',
      content: `${G031}

<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1</span>
<h2><code>path</code> and <code>fs</code></h2>
<p class="lead">Node ships a standard library you never install. Two modules from it appear in almost every backend: <code>path</code> for building file paths safely, and <code>fs</code> for touching the disk. Both have traps that only show up in production.</p>

<h3>Never build a path with string concatenation</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> path = <span class="tok-function">require</span>(<span class="tok-string">'node:path'</span>);

<span class="tok-function">console.log</span>(<span class="tok-string">'join    :'</span>, path.<span class="tok-function">join</span>(<span class="tok-string">'/var/www'</span>, <span class="tok-string">'uploads'</span>, <span class="tok-string">'..'</span>, <span class="tok-string">'images'</span>, <span class="tok-string">'a.png'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'extname :'</span>, path.<span class="tok-function">extname</span>(<span class="tok-string">'bao-cao.final.pdf'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'basename:'</span>, path.<span class="tok-function">basename</span>(<span class="tok-string">'/tmp/anh/meo.jpg'</span>, <span class="tok-string">'.jpg'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'parse   :'</span>, JSON.<span class="tok-function">stringify</span>(path.<span class="tok-function">parse</span>(<span class="tok-string">'/tmp/anh/meo.jpg'</span>)));

<span class="tok-function">console.log</span>(<span class="tok-string">'manual  :'</span>, <span class="tok-string">'/var/www'</span> + <span class="tok-string">'/'</span> + <span class="tok-string">'/uploads'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'join    :'</span>, path.<span class="tok-function">join</span>(<span class="tok-string">'/var/www'</span>, <span class="tok-string">'/uploads'</span>));</code></pre>
<div class="out">join    : /var/www/images/a.png
extname : .pdf
basename: meo
parse   : {"root":"/","dir":"/tmp/anh","base":"meo.jpg","ext":".jpg","name":"meo"}
manual  : /var/www//uploads
join    : /var/www/uploads</div>
<p>Two things <code>join</code> did for free: it resolved the <code>..</code>, and it collapsed the double slash. Manual concatenation produced <code>/var/www//uploads</code> — which usually still works, right up until it doesn't (URL comparisons, cache keys, S3 object keys where <code>//</code> creates an empty folder name).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">path.join</span><span class="v">Glue segments together with the right separator.</span></div>
  <div class="kv"><span class="k">path.resolve</span><span class="v">Produce an ABSOLUTE path, resolved from the current working directory.</span></div>
  <div class="kv"><span class="k">path.extname / basename / parse</span><span class="v">Take a path apart. Use these instead of <code>split('.')</code>.</span></div>
</div>
<div class="pitfall"><strong>The security one.</strong> Never do <code>path.join(uploadDir, req.params.filename)</code> with a user-supplied name. A filename of <code>../../etc/passwd</code> escapes your directory — this is path traversal. Always verify the result stays inside:
<br><br><code>const full = path.resolve(uploadDir, name);<br>if (!full.startsWith(path.resolve(uploadDir) + path.sep)) throw new Error('invalid path');</code></div>

<h3>fs comes in three flavours</h3>
<pre><code class="language-javascript"><span class="tok-comment">// 1. Promise API — what you should use</span>
<span class="tok-keyword">import</span> fs <span class="tok-keyword">from</span> <span class="tok-string">'node:fs/promises'</span>;
<span class="tok-keyword">const</span> text = <span class="tok-keyword">await</span> fs.<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>);

<span class="tok-comment">// 2. Callback API — older, still everywhere in libraries</span>
<span class="tok-keyword">import</span> { readFile } <span class="tok-keyword">from</span> <span class="tok-string">'node:fs'</span>;
<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>, (err, data) =&gt; { <span class="tok-comment">/* … */</span> });

<span class="tok-comment">// 3. Sync API — BLOCKS the event loop</span>
<span class="tok-keyword">import</span> { readFileSync } <span class="tok-keyword">from</span> <span class="tok-string">'node:fs'</span>;
<span class="tok-keyword">const</span> t = <span class="tok-function">readFileSync</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>);</code></pre>
<div class="callout danger">Chapter 2 explained why the third one is dangerous: while <code>readFileSync</code> runs, the entire process serves nobody. The <strong>only</strong> acceptable use is at startup — loading config before the server begins listening. Inside a request handler it is always a bug.</div>

<h3>Everyday recipes</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> fs <span class="tok-keyword">from</span> <span class="tok-string">'node:fs/promises'</span>;

<span class="tok-keyword">await</span> fs.<span class="tok-function">mkdir</span>(<span class="tok-string">'uploads/2026'</span>, { recursive: <span class="tok-keyword">true</span> });   <span class="tok-comment">// no error if it exists</span>
<span class="tok-keyword">await</span> fs.<span class="tok-function">writeFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'hello'</span>, <span class="tok-string">'utf8'</span>);
<span class="tok-keyword">await</span> fs.<span class="tok-function">appendFile</span>(<span class="tok-string">'app.log'</span>, <span class="tok-string">'a line\\n'</span>);
<span class="tok-keyword">const</span> files = <span class="tok-keyword">await</span> fs.<span class="tok-function">readdir</span>(<span class="tok-string">'uploads'</span>);
<span class="tok-keyword">const</span> info  = <span class="tok-keyword">await</span> fs.<span class="tok-function">stat</span>(<span class="tok-string">'note.txt'</span>);        <span class="tok-comment">// size, mtime, isDirectory()</span>
<span class="tok-keyword">await</span> fs.<span class="tok-function">rm</span>(<span class="tok-string">'tmp'</span>, { recursive: <span class="tok-keyword">true</span>, force: <span class="tok-keyword">true</span> });</code></pre>
<h3>Checking existence: don't</h3>
<pre><code class="language-typescript"><span class="tok-comment">// ❌ race condition: the file can vanish between the check and the read</span>
<span class="tok-keyword">if</span> (<span class="tok-function">existsSync</span>(p)) <span class="tok-keyword">await</span> fs.<span class="tok-function">readFile</span>(p);

<span class="tok-comment">// ✅ just try it, and handle the failure</span>
<span class="tok-keyword">try</span> { <span class="tok-keyword">await</span> fs.<span class="tok-function">readFile</span>(p); }
<span class="tok-keyword">catch</span> (err) {
  <span class="tok-keyword">if</span> (err.code === <span class="tok-string">'ENOENT'</span>) { <span class="tok-comment">/* not found */</span> } <span class="tok-keyword">else</span> <span class="tok-keyword">throw</span> err;
}</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">ENOENT</span><span class="v">No such file or directory — the one you handle most.</span></div>
  <div class="kv"><span class="k">EACCES</span><span class="v">Permission denied — very common inside Docker, where the process runs as a non-root user.</span></div>
  <div class="kv"><span class="k">EISDIR / ENOTDIR</span><span class="v">You treated a directory as a file, or vice versa.</span></div>
  <div class="kv"><span class="k">EMFILE</span><span class="v">Too many open files — you are leaking file handles somewhere.</span></div>
</div>
<div class="note-ct">On this site the disk is used far less than you might expect: uploads go straight to Cloudflare R2, not to local storage. That is deliberate — containers are replaceable, so anything written inside one disappears on the next deploy. Treat the container filesystem as scratch space only.</div>
<h3>Building a path that survives every platform</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Never concatenate strings</span><span class="lz-d"><code>dir + '/' + name</code> breaks on Windows, doubles a slash when <code>dir</code> already ends in one, and cannot normalise <code>..</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">path.join for pieces</span><span class="lz-d">It uses the platform separator and collapses redundant slashes. This is the everyday one.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">path.resolve for an absolute path</span><span class="lz-d">It walks right to left until it has an absolute path, filling in from <code>process.cwd()</code> if needed. Use it when the result must not depend on where the process was started.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">And check the result before using it</span><span class="lz-d">A path built from user input can escape its directory. <code>path.resolve</code> then <code>startsWith</code> the intended root is the check that stops traversal.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/path.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">Node.js — path</span><span class="lc-sub">Every function, with the platform differences called out for each.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/fs.html#promises-api" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Node.js — fs/promises</span><span class="lc-sub">The API this course uses: promise-based, awaitable, and no callback nesting.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Build a path two ways: once with string concatenation using <code>/</code>, once with <code>path.join</code>; print both and note why only path.join is portable.</li>
<li>Read a file three ways: <code>fs.readFileSync</code>, the callback <code>fs.readFile</code>, and <code>fs.promises.readFile</code> with await — see the same bytes via three APIs.</li>
<li>Instead of checking existence before reading, just read inside a try/catch and handle <code>ENOENT</code> — avoiding the check-then-act race.</li>
</ol>
<p><strong>Done when:</strong> you built a portable path with path.join and read a file via all three fs styles, handling ENOENT instead of pre-checking.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">path.join</span><span class="v">Joins segments using the correct separator for the OS.</span></div>
  <div class="kv"><span class="k">path.resolve</span><span class="v">Builds an absolute path from segments.</span></div>
  <div class="kv"><span class="k">fs sync API</span><span class="v">Blocking calls ending in <code>Sync</code> — avoid in request handlers.</span></div>
  <div class="kv"><span class="k">fs callback API</span><span class="v">The original async style with a callback.</span></div>
  <div class="kv"><span class="k">fs.promises</span><span class="v">The promise-based fs API for async/await.</span></div>
  <div class="kv"><span class="k">ENOENT</span><span class="v">The "no such file" error code — handle it instead of pre-checking.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Never build paths by concatenating strings — use path.join/path.resolve for portability.</li><li>fs comes in three flavours: sync, callback, and promises.</li><li>Prefer fs.promises with await in server code; avoid the Sync calls under load.</li><li>Do not check existence then act — just act and handle ENOENT to avoid a race.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1</span>
<h2><code>path</code> và <code>fs</code></h2>
<p class="lead">Node đi kèm một thư viện chuẩn mà bạn không phải cài. Hai module trong đó xuất hiện ở hầu hết mọi backend: <code>path</code> để dựng đường dẫn cho an toàn, và <code>fs</code> để đụng vào ổ đĩa. Cả hai đều có bẫy chỉ lộ ra khi lên production.</p>

<h3>Đừng bao giờ dựng đường dẫn bằng cách nối chuỗi</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> path = <span class="tok-function">require</span>(<span class="tok-string">'node:path'</span>);

<span class="tok-function">console.log</span>(<span class="tok-string">'join    :'</span>, path.<span class="tok-function">join</span>(<span class="tok-string">'/var/www'</span>, <span class="tok-string">'uploads'</span>, <span class="tok-string">'..'</span>, <span class="tok-string">'images'</span>, <span class="tok-string">'a.png'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'extname :'</span>, path.<span class="tok-function">extname</span>(<span class="tok-string">'bao-cao.final.pdf'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'basename:'</span>, path.<span class="tok-function">basename</span>(<span class="tok-string">'/tmp/anh/meo.jpg'</span>, <span class="tok-string">'.jpg'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'parse   :'</span>, JSON.<span class="tok-function">stringify</span>(path.<span class="tok-function">parse</span>(<span class="tok-string">'/tmp/anh/meo.jpg'</span>)));

<span class="tok-function">console.log</span>(<span class="tok-string">'nối tay :'</span>, <span class="tok-string">'/var/www'</span> + <span class="tok-string">'/'</span> + <span class="tok-string">'/uploads'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'join    :'</span>, path.<span class="tok-function">join</span>(<span class="tok-string">'/var/www'</span>, <span class="tok-string">'/uploads'</span>));</code></pre>
<div class="out">join    : /var/www/images/a.png
extname : .pdf
basename: meo
parse   : {"root":"/","dir":"/tmp/anh","base":"meo.jpg","ext":".jpg","name":"meo"}
nối tay : /var/www//uploads
join    : /var/www/uploads</div>
<p>Hai việc <code>join</code> làm miễn phí cho bạn: nó xử lý luôn dấu <code>..</code>, và gộp dấu gạch chéo bị lặp. Nối tay thì cho ra <code>/var/www//uploads</code> — thường vẫn chạy được, cho tới lúc không chạy nữa (khi so sánh URL, làm khoá cache, hay làm khoá đối tượng S3 — nơi <code>//</code> tạo ra một thư mục rỗng vô hình).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">path.join</span><span class="v">Dán các đoạn lại với đúng dấu phân cách của hệ điều hành.</span></div>
  <div class="kv"><span class="k">path.resolve</span><span class="v">Cho ra đường dẫn TUYỆT ĐỐI, tính từ thư mục làm việc hiện tại.</span></div>
  <div class="kv"><span class="k">path.extname / basename / parse</span><span class="v">Tháo rời một đường dẫn. Dùng mấy cái này thay cho <code>split('.')</code>.</span></div>
</div>
<div class="pitfall"><strong>Cái bẫy bảo mật.</strong> Đừng bao giờ viết <code>path.join(thuMucUpload, req.params.filename)</code> với tên file do người dùng gửi lên. Một cái tên kiểu <code>../../etc/passwd</code> sẽ thoát khỏi thư mục của bạn — đây là lỗ hổng path traversal. Luôn kiểm tra kết quả có còn nằm bên trong hay không:
<br><br><code>const full = path.resolve(thuMucUpload, name);<br>if (!full.startsWith(path.resolve(thuMucUpload) + path.sep)) throw new Error('đường dẫn không hợp lệ');</code></div>

<h3>fs có ba phong cách</h3>
<pre><code class="language-javascript"><span class="tok-comment">// 1. API Promise — cái bạn nên dùng</span>
<span class="tok-keyword">import</span> fs <span class="tok-keyword">from</span> <span class="tok-string">'node:fs/promises'</span>;
<span class="tok-keyword">const</span> text = <span class="tok-keyword">await</span> fs.<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>);

<span class="tok-comment">// 2. API callback — cũ hơn, vẫn đầy rẫy trong các thư viện</span>
<span class="tok-keyword">import</span> { readFile } <span class="tok-keyword">from</span> <span class="tok-string">'node:fs'</span>;
<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>, (err, data) =&gt; { <span class="tok-comment">/* … */</span> });

<span class="tok-comment">// 3. API đồng bộ — CHẶN event loop</span>
<span class="tok-keyword">import</span> { readFileSync } <span class="tok-keyword">from</span> <span class="tok-string">'node:fs'</span>;
<span class="tok-keyword">const</span> t = <span class="tok-function">readFileSync</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>);</code></pre>
<div class="callout danger">Chương 2 đã giải thích vì sao cái thứ ba nguy hiểm: trong lúc <code>readFileSync</code> chạy, cả tiến trình không phục vụ ai hết. Trường hợp chấp nhận được <strong>duy nhất</strong> là lúc khởi động — nạp cấu hình trước khi server bắt đầu lắng nghe. Nằm trong một request handler thì luôn luôn là bug.</div>

<h3>Vài công thức dùng hằng ngày</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> fs <span class="tok-keyword">from</span> <span class="tok-string">'node:fs/promises'</span>;

<span class="tok-keyword">await</span> fs.<span class="tok-function">mkdir</span>(<span class="tok-string">'uploads/2026'</span>, { recursive: <span class="tok-keyword">true</span> });   <span class="tok-comment">// đã có sẵn cũng không báo lỗi</span>
<span class="tok-keyword">await</span> fs.<span class="tok-function">writeFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'hello'</span>, <span class="tok-string">'utf8'</span>);
<span class="tok-keyword">await</span> fs.<span class="tok-function">appendFile</span>(<span class="tok-string">'app.log'</span>, <span class="tok-string">'một dòng\\n'</span>);
<span class="tok-keyword">const</span> files = <span class="tok-keyword">await</span> fs.<span class="tok-function">readdir</span>(<span class="tok-string">'uploads'</span>);
<span class="tok-keyword">const</span> info  = <span class="tok-keyword">await</span> fs.<span class="tok-function">stat</span>(<span class="tok-string">'note.txt'</span>);        <span class="tok-comment">// kích thước, thời gian sửa, isDirectory()</span>
<span class="tok-keyword">await</span> fs.<span class="tok-function">rm</span>(<span class="tok-string">'tmp'</span>, { recursive: <span class="tok-keyword">true</span>, force: <span class="tok-keyword">true</span> });</code></pre>
<h3>Kiểm tra file có tồn tại không: đừng làm</h3>
<pre><code class="language-typescript"><span class="tok-comment">// ❌ tranh chấp: file có thể biến mất giữa lúc kiểm và lúc đọc</span>
<span class="tok-keyword">if</span> (<span class="tok-function">existsSync</span>(p)) <span class="tok-keyword">await</span> fs.<span class="tok-function">readFile</span>(p);

<span class="tok-comment">// ✅ cứ thử làm, rồi xử lý khi thất bại</span>
<span class="tok-keyword">try</span> { <span class="tok-keyword">await</span> fs.<span class="tok-function">readFile</span>(p); }
<span class="tok-keyword">catch</span> (err) {
  <span class="tok-keyword">if</span> (err.code === <span class="tok-string">'ENOENT'</span>) { <span class="tok-comment">/* không tìm thấy */</span> } <span class="tok-keyword">else</span> <span class="tok-keyword">throw</span> err;
}</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">ENOENT</span><span class="v">Không có file hoặc thư mục đó — mã lỗi bạn xử lý nhiều nhất.</span></div>
  <div class="kv"><span class="k">EACCES</span><span class="v">Không đủ quyền — rất hay gặp trong Docker, nơi tiến trình chạy bằng người dùng không phải root.</span></div>
  <div class="kv"><span class="k">EISDIR / ENOTDIR</span><span class="v">Bạn coi thư mục là file, hoặc ngược lại.</span></div>
  <div class="kv"><span class="k">EMFILE</span><span class="v">Mở quá nhiều file — bạn đang rò rỉ file handle ở đâu đó.</span></div>
</div>
<div class="note-ct">Ở website này ổ đĩa được dùng ít hơn bạn tưởng nhiều: file upload đi thẳng lên Cloudflare R2 chứ không lưu tại máy. Đó là chủ ý — container là thứ thay thế được, nên mọi thứ ghi bên trong nó sẽ biến mất ở lần deploy kế tiếp. Hãy coi hệ thống file của container chỉ là chỗ nháp.</div>
<h3>Dựng một đường dẫn sống được trên mọi nền tảng</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đừng bao giờ nối chuỗi</span><span class="lz-d"><code>dir + '/' + name</code> vỡ trên Windows, nhân đôi dấu gạch chéo khi <code>dir</code> vốn đã kết thúc bằng một cái, và không chuẩn hoá nổi <code>..</code>.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">path.join cho các mảnh ghép</span><span class="lz-d">Nó dùng dấu phân cách của nền tảng và gộp các dấu gạch chéo thừa. Đây là cái dùng hằng ngày.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">path.resolve cho một đường dẫn tuyệt đối</span><span class="lz-d">Nó đi từ phải sang trái cho tới khi có một đường dẫn tuyệt đối, điền thêm từ <code>process.cwd()</code> nếu cần. Hãy dùng nó khi kết quả KHÔNG được phụ thuộc vào chỗ tiến trình được khởi động.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Và hãy kiểm kết quả trước khi dùng</span><span class="lz-d">Một đường dẫn dựng từ đầu vào của người dùng có thể thoát khỏi thư mục của nó. <code>path.resolve</code> rồi <code>startsWith</code> cái gốc dự định chính là phép kiểm chặn được việc đi ngược thư mục.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/path.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">Node.js — path</span><span class="lc-sub">Mọi hàm, có nêu rõ khác biệt giữa các nền tảng cho từng cái.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/fs.html#promises-api" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Node.js — fs/promises</span><span class="lc-sub">API mà khoá này dùng: dựa trên promise, await được, và không lồng callback.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng một đường dẫn hai cách: một lần nối chuỗi bằng <code>/</code>, một lần bằng <code>path.join</code>; in cả hai và ghi vì sao chỉ path.join mới chạy mọi nền tảng.</li>
<li>Đọc một file ba cách: <code>fs.readFileSync</code>, callback <code>fs.readFile</code>, và <code>fs.promises.readFile</code> với await — thấy cùng bộ byte qua ba API.</li>
<li>Thay vì kiểm tồn tại trước khi đọc, cứ đọc trong try/catch và xử lý <code>ENOENT</code> — tránh cuộc đua kiểm-rồi-làm.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã dựng đường dẫn chạy mọi nền tảng bằng path.join và đọc file qua cả ba kiểu fs, xử lý ENOENT thay vì kiểm trước.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">path.join</span><span class="v">Nối các đoạn bằng dấu phân cách đúng cho hệ điều hành.</span></div>
  <div class="kv"><span class="k">path.resolve</span><span class="v">Dựng một đường dẫn tuyệt đối từ các đoạn.</span></div>
  <div class="kv"><span class="k">API fs đồng bộ</span><span class="v">Lời gọi chặn kết thúc bằng <code>Sync</code> — tránh trong handler request.</span></div>
  <div class="kv"><span class="k">API fs callback</span><span class="v">Kiểu async gốc với một callback.</span></div>
  <div class="kv"><span class="k">fs.promises</span><span class="v">API fs dựa trên promise cho async/await.</span></div>
  <div class="kv"><span class="k">ENOENT</span><span class="v">Mã lỗi "không có file" — xử lý nó thay vì kiểm trước.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Đừng dựng đường dẫn bằng nối chuỗi — dùng path.join/path.resolve cho chạy mọi nền tảng.</li><li>fs có ba kiểu: đồng bộ, callback, và promises.</li><li>Ưu tiên fs.promises với await trong code server; tránh lời gọi Sync khi tải cao.</li><li>Đừng kiểm tồn tại rồi làm — cứ làm và xử lý ENOENT để tránh cuộc đua.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 3.2 ─────────────────────────── */
    {
      title: '3.2 — Buffers: binary data|||3.2 — Buffer: dữ liệu nhị phân',
      slug: 'nodejs-3-2-buffer',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-3-2-buffer.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-3-2-buffer.jpg',
        scenario: 'nodejs-buffer',
        durationSeconds: 18,
        caption: { en: "Buffers — characters are not bytes", vi: "Buffer — ký tự không phải là byte" },
      },
      type: 'VIDEO',
      description: 'Vì sao "8 ký tự" lại là 9 byte, và điều gì xảy ra khi bạn cắt buffer sai chỗ.',
      content: `${G032}

<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2</span>
<h2>Buffers: binary data</h2>
<p class="lead">A <code>Buffer</code> is a fixed-length chunk of raw bytes outside V8's normal heap. Whenever Node touches the outside world — files, sockets, images, encryption — the data arrives as bytes, and Buffer is how you hold them.</p>

<h3>Characters are not bytes</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> s = <span class="tok-string">'Xin chào'</span>;
<span class="tok-keyword">const</span> b = Buffer.<span class="tok-function">from</span>(s, <span class="tok-string">'utf8'</span>);

<span class="tok-function">console.log</span>(<span class="tok-string">'string length :'</span>, s.length, <span class="tok-string">'characters'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'buffer length :'</span>, b.length, <span class="tok-string">'bytes'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'hex           :'</span>, b.<span class="tok-function">toString</span>(<span class="tok-string">'hex'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'base64        :'</span>, b.<span class="tok-function">toString</span>(<span class="tok-string">'base64'</span>));</code></pre>
<div class="out">string length : 8 characters
buffer length : 9 bytes
hex           : 58696e206368c3a06f
base64        : WGluIGNow6Bv</div>
<p>Eight characters, nine bytes. The culprit is <code>à</code>: in UTF-8 an ASCII character costs 1 byte, but Vietnamese accented letters cost 2 or 3 (<code>à</code> is 2, <code>ệ</code> is 3) and emoji cost 4. <code>'à'</code> is the two bytes <code>c3 a0</code>.</p>

<h3>Cut in the wrong place and the text breaks</h3>
<pre><code class="language-javascript"><span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> n <span class="tok-keyword">of</span> [<span class="tok-number">6</span>, <span class="tok-number">7</span>, <span class="tok-number">8</span>, <span class="tok-number">9</span>])
  <span class="tok-function">console.log</span>(<span class="tok-string">'subarray(0,'</span> + n + <span class="tok-string">') ='</span>, JSON.<span class="tok-function">stringify</span>(b.<span class="tok-function">subarray</span>(<span class="tok-number">0</span>, n).<span class="tok-function">toString</span>(<span class="tok-string">'utf8'</span>)));</code></pre>
<div class="out">subarray(0,6) = "Xin ch"
subarray(0,7) = "Xin ch�"
subarray(0,8) = "Xin chà"
subarray(0,9) = "Xin chào"</div>
<p>At 7 bytes we sliced <em>through the middle</em> of <code>à</code> and got <code>�</code> — the replacement character. This is the real cause of the mangled text you occasionally see on websites.</p>
<div class="pitfall">This bites when you truncate: "keep the first 100 characters of the description" done as <code>buffer.subarray(0, 100)</code> can cut a multi-byte character in half. Truncate the <strong>string</strong>, not the buffer — and remember a database column defined as <code>VARCHAR(100)</code> counts characters while some encodings count bytes.</div>

<h3>Where you meet Buffers in practice</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">File uploads</span><span class="v">The uploaded file arrives as a Buffer before you send it to storage.</span></div>
  <div class="kv"><span class="k">Stream chunks</span><span class="v">Every <code>data</code> event of a stream hands you a Buffer.</span></div>
  <div class="kv"><span class="k">Crypto &amp; hashing</span><span class="v">Hashes, HMAC signatures and encryption all work on bytes.</span></div>
  <div class="kv"><span class="k">Webhook signatures</span><span class="v">Payment webhooks must be verified against the RAW body bytes — parsing to JSON first changes the bytes and the signature no longer matches.</span></div>
</div>
<pre><code class="language-typescript"><span class="tok-comment">// creating buffers</span>
Buffer.<span class="tok-function">from</span>(<span class="tok-string">'hello'</span>, <span class="tok-string">'utf8'</span>);        <span class="tok-comment">// from a string</span>
Buffer.<span class="tok-function">from</span>([<span class="tok-number">0x48</span>, <span class="tok-number">0x69</span>]);            <span class="tok-comment">// from bytes</span>
Buffer.<span class="tok-function">alloc</span>(<span class="tok-number">1024</span>);                  <span class="tok-comment">// 1 KB of zeros — SAFE</span>
Buffer.<span class="tok-function">concat</span>([a, b]);                <span class="tok-comment">// join several chunks</span></code></pre>
<div class="callout warn">Never use <code>Buffer.allocUnsafe(n)</code> unless you immediately overwrite every byte. It hands you memory that was not cleared — meaning it may still contain fragments of other data that passed through your process. Use <code>Buffer.alloc</code>.</div>
<div class="note-ct">The payment integration on this site verifies webhook signatures against the raw request body for exactly the reason above: Express would otherwise parse the JSON and re-serialise it, changing whitespace and key order, and the HMAC would never match. Chapter 6 shows how to keep the raw body available for just that one route.</div>
<h3>Why a character is not a byte</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A Buffer is a fixed array of bytes</span><span class="lz-d">Not text. It has no encoding until you decide one, and the same bytes read as UTF-8 and as latin1 give different strings.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">UTF-8 uses one to four bytes per character</span><span class="lz-d">ASCII is one, Vietnamese with diacritics is two or three, an emoji is four. So <code>str.length</code> and <code>Buffer.byteLength(str)</code> are different numbers.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Slicing at a byte offset can split a character</span><span class="lz-d">Cutting a UTF-8 sequence in half produces the replacement character. This is the bug behind &quot;the last letter turned into a question mark&quot;.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Use StringDecoder across chunks</span><span class="lz-d">It holds an incomplete sequence until the next chunk completes it — which is exactly what a stream needs.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/buffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Node.js — Buffer</span><span class="lc-sub">Allocation, encodings, and the byteLength/length distinction this lesson turns on.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/string_decoder.html" target="_blank" rel="noopener">
  <span class="lc-ico">✂️</span>
  <span class="lc-body"><span class="lc-title">Node.js — StringDecoder</span><span class="lc-sub">The one-class answer to splitting multi-byte characters across chunk boundaries.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Create a Buffer from a string containing a non-ASCII character (e.g. "é" or "ấ") and print <code>.length</code> — note it is more bytes than characters.</li>
<li>Slice a multi-byte string buffer in the middle of a character and decode it, watching the text break into a replacement character.</li>
<li>Build a Buffer with <code>Buffer.from</code> and read individual bytes to see the raw numbers.</li>
</ol>
<p><strong>Done when:</strong> you have seen byte count differ from character count and corrupted text by slicing a multi-byte character in half.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Buffer</span><span class="v">A fixed-length chunk of raw binary bytes in Node.</span></div>
  <div class="kv"><span class="k">Byte vs character</span><span class="v">One character can be several bytes in UTF-8.</span></div>
  <div class="kv"><span class="k">UTF-8</span><span class="v">The variable-width encoding most text uses on the web.</span></div>
  <div class="kv"><span class="k">Buffer.from</span><span class="v">Creates a Buffer from a string, array or another buffer.</span></div>
  <div class="kv"><span class="k">Encoding</span><span class="v">How bytes map to characters (utf8, base64, hex, ...).</span></div>
  <div class="kv"><span class="k">Slice boundary</span><span class="v">Cutting between bytes of one character corrupts the text.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A Buffer is raw bytes — not characters — and length counts bytes.</li><li>In UTF-8 one character can be several bytes, so "8 chars" may be 9+ bytes.</li><li>Slicing in the middle of a multi-byte character breaks the text.</li><li>You meet Buffers in file reads, network data, crypto and streams.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2</span>
<h2>Buffer: dữ liệu nhị phân</h2>
<p class="lead">Một <code>Buffer</code> là khối byte thô có độ dài cố định, nằm ngoài vùng heap thường của V8. Mỗi khi Node chạm vào thế giới bên ngoài — file, socket, ảnh, mã hoá — dữ liệu về dưới dạng byte, và Buffer là thứ để giữ chúng.</p>

<h3>Ký tự không phải là byte</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> s = <span class="tok-string">'Xin chào'</span>;
<span class="tok-keyword">const</span> b = Buffer.<span class="tok-function">from</span>(s, <span class="tok-string">'utf8'</span>);

<span class="tok-function">console.log</span>(<span class="tok-string">'độ dài chuỗi  :'</span>, s.length, <span class="tok-string">'ký tự'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'độ dài buffer :'</span>, b.length, <span class="tok-string">'byte'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'dạng hex      :'</span>, b.<span class="tok-function">toString</span>(<span class="tok-string">'hex'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'dạng base64   :'</span>, b.<span class="tok-function">toString</span>(<span class="tok-string">'base64'</span>));</code></pre>
<div class="out">độ dài chuỗi  : 8 ký tự
độ dài buffer : 9 byte
dạng hex      : 58696e206368c3a06f
dạng base64   : WGluIGNow6Bv</div>
<p>Tám ký tự, chín byte. Thủ phạm là chữ <code>à</code>: trong UTF-8 một ký tự ASCII tốn 1 byte, nhưng chữ cái tiếng Việt có dấu tốn 2 hoặc 3 byte (<code>à</code> 2 byte, <code>ệ</code> 3 byte), còn emoji tốn 4. Chữ <code>'à'</code> chính là hai byte <code>c3 a0</code>.</p>

<h3>Cắt sai chỗ là hỏng chữ</h3>
<pre><code class="language-javascript"><span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> n <span class="tok-keyword">of</span> [<span class="tok-number">6</span>, <span class="tok-number">7</span>, <span class="tok-number">8</span>, <span class="tok-number">9</span>])
  <span class="tok-function">console.log</span>(<span class="tok-string">'subarray(0,'</span> + n + <span class="tok-string">') ='</span>, JSON.<span class="tok-function">stringify</span>(b.<span class="tok-function">subarray</span>(<span class="tok-number">0</span>, n).<span class="tok-function">toString</span>(<span class="tok-string">'utf8'</span>)));</code></pre>
<div class="out">subarray(0,6) = "Xin ch"
subarray(0,7) = "Xin ch�"
subarray(0,8) = "Xin chà"
subarray(0,9) = "Xin chào"</div>
<p>Tới 7 byte thì ta đã cắt <em>ngay giữa</em> chữ <code>à</code> và nhận về <code>�</code> — ký tự thay thế. Đây chính là nguyên nhân thật sự của những đoạn chữ bị vỡ mà thỉnh thoảng bạn thấy trên các website.</p>
<div class="pitfall">Lỗi này cắn bạn khi cắt ngắn chuỗi: yêu cầu "lấy 100 ký tự đầu của mô tả" mà làm bằng <code>buffer.subarray(0, 100)</code> có thể chặt đôi một ký tự nhiều byte. Hãy cắt <strong>chuỗi</strong>, đừng cắt buffer — và nhớ rằng một cột database khai báo <code>VARCHAR(100)</code> đếm theo ký tự, trong khi vài bảng mã lại đếm theo byte.</div>

<h3>Bạn gặp Buffer ở đâu trong thực tế</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Upload file</span><span class="v">File tải lên về dưới dạng Buffer trước khi bạn đẩy nó sang kho lưu trữ.</span></div>
  <div class="kv"><span class="k">Khúc dữ liệu của stream</span><span class="v">Mỗi sự kiện <code>data</code> của stream đưa cho bạn một Buffer.</span></div>
  <div class="kv"><span class="k">Mã hoá &amp; băm</span><span class="v">Hàm băm, chữ ký HMAC và mã hoá đều làm việc trên byte.</span></div>
  <div class="kv"><span class="k">Chữ ký webhook</span><span class="v">Webhook thanh toán phải được xác minh trên ĐÚNG byte thô của body — phân tích thành JSON trước sẽ làm đổi byte và chữ ký không còn khớp.</span></div>
</div>
<pre><code class="language-typescript"><span class="tok-comment">// các cách tạo buffer</span>
Buffer.<span class="tok-function">from</span>(<span class="tok-string">'hello'</span>, <span class="tok-string">'utf8'</span>);        <span class="tok-comment">// từ chuỗi</span>
Buffer.<span class="tok-function">from</span>([<span class="tok-number">0x48</span>, <span class="tok-number">0x69</span>]);            <span class="tok-comment">// từ các byte</span>
Buffer.<span class="tok-function">alloc</span>(<span class="tok-number">1024</span>);                  <span class="tok-comment">// 1 KB toàn số 0 — AN TOÀN</span>
Buffer.<span class="tok-function">concat</span>([a, b]);                <span class="tok-comment">// nối nhiều khúc lại</span></code></pre>
<div class="callout warn">Đừng bao giờ dùng <code>Buffer.allocUnsafe(n)</code> trừ khi bạn ghi đè ngay lập tức lên từng byte. Nó đưa cho bạn vùng nhớ chưa được xoá — nghĩa là có thể còn sót mảnh dữ liệu khác từng đi qua tiến trình của bạn. Hãy dùng <code>Buffer.alloc</code>.</div>
<div class="note-ct">Phần tích hợp thanh toán của website này xác minh chữ ký webhook trên body thô đúng vì lý do vừa nói: nếu không, Express sẽ phân tích JSON rồi tạo lại chuỗi, làm đổi khoảng trắng và thứ tự khoá, khiến HMAC không bao giờ khớp. Chương 6 sẽ chỉ cách giữ lại body thô cho riêng một route đó.</div>
<h3>Vì sao một ký tự không phải một byte</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Một Buffer là một mảng byte cố định</span><span class="lz-d">Không phải chữ. Nó chẳng có bảng mã nào cho tới khi bạn quyết định một cái, và cùng những byte đó đọc theo UTF-8 với đọc theo latin1 cho ra hai chuỗi khác nhau.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">UTF-8 dùng một tới bốn byte cho mỗi ký tự</span><span class="lz-d">ASCII là một, tiếng Việt có dấu là hai hoặc ba, một emoji là bốn. Nên <code>str.length</code> và <code>Buffer.byteLength(str)</code> là hai con số khác nhau.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cắt theo vị trí byte có thể xé đôi một ký tự</span><span class="lz-d">Cắt một chuỗi UTF-8 làm đôi sẽ cho ra ký tự thay thế. Đây là cái lỗi đứng sau câu &quot;chữ cuối cùng biến thành dấu hỏi&quot;.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hãy dùng StringDecoder khi đi qua các mẩu</span><span class="lz-d">Nó giữ lại một chuỗi byte chưa hoàn chỉnh cho tới khi mẩu kế tiếp hoàn tất nó — và đó đúng là thứ một luồng dữ liệu cần.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/buffer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Node.js — Buffer</span><span class="lc-sub">Cấp phát, bảng mã, và sự phân biệt byteLength/length mà bài này xoay quanh.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/string_decoder.html" target="_blank" rel="noopener">
  <span class="lc-ico">✂️</span>
  <span class="lc-body"><span class="lc-title">Node.js — StringDecoder</span><span class="lc-sub">Câu trả lời gọn trong một lớp cho việc ký tự nhiều byte bị xé qua ranh giới các mẩu.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo một Buffer từ một chuỗi chứa ký tự không-ASCII (ví dụ "é" hay "ấ") và in <code>.length</code> — ghi rằng nó nhiều byte hơn số ký tự.</li>
<li>Cắt một buffer chuỗi nhiều byte ngay giữa một ký tự và giải mã nó, xem chữ vỡ thành ký tự thay thế.</li>
<li>Dựng một Buffer bằng <code>Buffer.from</code> và đọc từng byte để thấy các con số thô.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã thấy số byte khác số ký tự và làm hỏng chữ khi cắt đôi một ký tự nhiều byte.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Buffer</span><span class="v">Một khối byte nhị phân thô dài cố định trong Node.</span></div>
  <div class="kv"><span class="k">Byte vs ký tự</span><span class="v">Một ký tự có thể là nhiều byte trong UTF-8.</span></div>
  <div class="kv"><span class="k">UTF-8</span><span class="v">Mã hoá độ rộng thay đổi mà phần lớn văn bản web dùng.</span></div>
  <div class="kv"><span class="k">Buffer.from</span><span class="v">Tạo một Buffer từ chuỗi, mảng hoặc buffer khác.</span></div>
  <div class="kv"><span class="k">Encoding</span><span class="v">Cách byte ánh xạ sang ký tự (utf8, base64, hex, ...).</span></div>
  <div class="kv"><span class="k">Ranh giới cắt</span><span class="v">Cắt giữa các byte của một ký tự làm hỏng chữ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Buffer là byte thô — không phải ký tự — và length đếm byte.</li><li>Trong UTF-8 một ký tự có thể nhiều byte, nên "8 ký tự" có thể 9+ byte.</li><li>Cắt giữa một ký tự nhiều byte làm vỡ chữ.</li><li>Bạn gặp Buffer khi đọc file, dữ liệu mạng, crypto và stream.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 3.3 ─────────────────────────── */
    {
      title: '3.3 — Streams: the 348 MB experiment|||3.3 — Stream: thí nghiệm với file 348 MB',
      slug: 'nodejs-3-3-stream',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-3-3-stream.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-3-3-stream.jpg',
        scenario: 'nodejs-stream',
        durationSeconds: 18,
        caption: { en: "Streams — the 348 MB experiment", vi: "Stream — thí nghiệm file 348 MB" },
      },
      type: 'VIDEO',
      description: 'Đo RAM khi đọc nguyên file so với đọc theo dòng chảy, backpressure, và pipeline.',
      content: `${G033}

<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3</span>
<h2>Streams: the 348 MB experiment</h2>
<p class="lead">A stream processes data <strong>in pieces as it arrives</strong>, instead of loading everything into memory first. This is the difference between a service that handles a 2 GB upload on a small server and one that crashes. Let's measure it.</p>

<h3>The experiment: count lines in a 348 MB file</h3>
<p>Same task, two approaches. First, read the whole file into memory:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> mb = () =&gt; Math.<span class="tok-function">round</span>(process.<span class="tok-function">memoryUsage</span>().rss / <span class="tok-number">1024</span> / <span class="tok-number">1024</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'RAM before :'</span>, <span class="tok-function">mb</span>(), <span class="tok-string">'MB'</span>);

<span class="tok-keyword">const</span> data = fs.<span class="tok-function">readFileSync</span>(file);        <span class="tok-comment">// ENTIRE file into RAM</span>
<span class="tok-keyword">let</span> lines = <span class="tok-number">0</span>;
<span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> ch <span class="tok-keyword">of</span> data) <span class="tok-keyword">if</span> (ch === <span class="tok-number">10</span>) lines++;
<span class="tok-function">console.log</span>(<span class="tok-string">'RAM after  :'</span>, <span class="tok-function">mb</span>(), <span class="tok-string">'MB'</span>);</code></pre>
<div class="out">RAM before : 37 MB
RAM after  : 395 MB
lines: 6000000 | time: 3662 ms</div>
<p>Now the same count with a stream, reading chunk by chunk:</p>
<pre><code class="language-javascript">fs.<span class="tok-function">createReadStream</span>(file)
  .<span class="tok-function">on</span>(<span class="tok-string">'data'</span>, (chunk) =&gt; { <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> ch <span class="tok-keyword">of</span> chunk) <span class="tok-keyword">if</span> (ch === <span class="tok-number">10</span>) lines++; })
  .<span class="tok-function">on</span>(<span class="tok-string">'end'</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'peak RAM:'</span>, peak, <span class="tok-string">'MB'</span>));</code></pre>
<div class="out">RAM before  : 37 MB
peak RAM    : 120 MB
lines: 6000000 | time: 2544 ms</div>
<div class="kv-grid">
  <div class="kv"><span class="k">readFileSync</span><span class="v">395 MB peak · 3662 ms</span></div>
  <div class="kv"><span class="k">createReadStream</span><span class="v">120 MB peak · 2544 ms</span></div>
  <div class="kv"><span class="k">Verdict</span><span class="v">The stream used a third of the memory AND finished faster — it starts working on the first chunk while the disk is still delivering the rest.</span></div>
</div>
<div class="callout danger">Now scale it up. Ten users uploading a 348 MB file at once: the buffered version needs ~3.5 GB of RAM and the container dies with an out-of-memory kill. The streaming version stays flat. And there is a hard ceiling anyway — <code>fs.readFile</code> / <code>readFileSync</code> refuse any file over 2 GiB (<code>ERR_FS_FILE_TOO_LARGE</code>), no matter how much RAM you have. (The limit belongs to <code>fs</code>, not to Buffer: on 64-bit Node 22 a single Buffer can be far larger.)</div>

<h3>The four kinds of stream</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">R</div><div class="lz-t">Readable</div><div class="lz-d">source of data — file read, HTTP request</div></div>
  <div class="lz-step"><div class="lz-k">W</div><div class="lz-t">Writable</div><div class="lz-d">destination — file write, HTTP response</div></div>
  <div class="lz-step"><div class="lz-k">T</div><div class="lz-t">Transform</div><div class="lz-d">changes data passing through — gzip, encrypt</div></div>
  <div class="lz-step"><div class="lz-k">D</div><div class="lz-t">Duplex</div><div class="lz-d">readable AND writable — a TCP socket</div></div>
</div>

<h3>pipeline: connect them safely</h3>
<p>Compress the same 348 MB file — read, gzip and write, all streaming:</p>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { pipeline } <span class="tok-keyword">from</span> <span class="tok-string">'node:stream/promises'</span>;
<span class="tok-keyword">import</span> { createGzip } <span class="tok-keyword">from</span> <span class="tok-string">'node:zlib'</span>;

<span class="tok-keyword">await</span> <span class="tok-function">pipeline</span>(
  <span class="tok-function">createReadStream</span>(src),
  <span class="tok-function">createGzip</span>(),
  <span class="tok-function">createWriteStream</span>(src + <span class="tok-string">'.gz'</span>),
);</code></pre>
<div class="out">compressed in 1169 ms | peak RAM: 75 MB
original  : 348.0 MB
compressed:  15.0 MB</div>
<p>348 MB down to 15 MB, using 75 MB of memory. At no point did the whole file exist in RAM.</p>
<div class="callout ok">Always use <code>pipeline</code>, never <code>a.pipe(b).pipe(c)</code>. The old <code>.pipe()</code> does not forward errors and does not clean up: if the write fails halfway, the read stream stays open and you leak a file descriptor on every failure. <code>pipeline</code> destroys the whole chain properly and gives you one place to catch errors.</div>

<h3>Backpressure — the idea that makes streams work</h3>
<p>What if you read from a fast disk and write to a slow network? Without coordination, data piles up in memory until the process dies. Streams solve this automatically: when the destination's internal buffer is full, <code>write()</code> returns <code>false</code>, and the source <strong>pauses</strong> until the destination emits <code>drain</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Source reads fast</div><div class="lz-d">chunks flow into the destination</div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Buffer fills up</div><div class="lz-d">write() returns false</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">Source pauses</div><div class="lz-d">memory stops growing</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">'drain' fires</div><div class="lz-d">source resumes</div></div>
</div>
<div class="pitfall">You get backpressure for free with <code>pipeline</code>. You <strong>lose</strong> it the moment you write your own loop that ignores the return value of <code>write()</code> — a classic way to reintroduce the memory blow-up you used streams to avoid.</div>

<h3>Reading a huge file line by line</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> readline <span class="tok-keyword">from</span> <span class="tok-string">'node:readline'</span>;

<span class="tok-keyword">const</span> rl = readline.<span class="tok-function">createInterface</span>({
  input: <span class="tok-function">createReadStream</span>(<span class="tok-string">'big.log'</span>),
  crlfDelay: Infinity,
});
<span class="tok-keyword">for</span> <span class="tok-keyword">await</span> (<span class="tok-keyword">const</span> line <span class="tok-keyword">of</span> rl) {
  <span class="tok-keyword">if</span> (line.<span class="tok-function">includes</span>(<span class="tok-string">'ERROR'</span>)) <span class="tok-function">console.log</span>(line);
}</code></pre>
<div class="note-ct">This is why file downloads on this site stream from storage straight to the response instead of being read into a variable first. A 500 MB video served the buffered way would need 500 MB of RAM per concurrent viewer; streamed, it costs a small constant buffer regardless of file size — and the viewer starts watching immediately instead of waiting for a full download into server memory.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-319" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 319 — Core Modules and the npm Ecosystem</span><span class="lc-sub">10 exercises on fs, streams, buffers and events.</span></span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Count lines in a large file (make one if needed) two ways — read it all into memory, then via a read stream line by line — and compare peak RAM.</li>
<li>Connect a read stream to a write stream with <code>pipeline()</code> and confirm errors propagate (break the destination and watch it fail cleanly).</li>
<li>Describe backpressure in one sentence using what you saw: the writer telling the reader to slow down.</li>
</ol>
<p><strong>Done when:</strong> you measured much lower RAM with the streaming approach and used pipeline() with proper error handling.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stream</span><span class="v">Data processed in chunks over time instead of all at once.</span></div>
  <div class="kv"><span class="k">Readable / Writable</span><span class="v">Streams you read from and write to.</span></div>
  <div class="kv"><span class="k">Transform / Duplex</span><span class="v">Streams that modify data or do both directions.</span></div>
  <div class="kv"><span class="k">pipeline()</span><span class="v">Connects streams and handles errors and cleanup.</span></div>
  <div class="kv"><span class="k">Backpressure</span><span class="v">The mechanism that slows a fast producer for a slow consumer.</span></div>
  <div class="kv"><span class="k">Peak memory</span><span class="v">The highest RAM used — streams keep it bounded.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Streams process data in chunks, keeping memory bounded on huge inputs.</li><li>The four kinds are Readable, Writable, Duplex and Transform.</li><li>Use pipeline() to connect streams safely with error handling and cleanup.</li><li>Backpressure is what lets a slow consumer hold back a fast producer.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3</span>
<h2>Stream: thí nghiệm với file 348 MB</h2>
<p class="lead">Stream xử lý dữ liệu <strong>theo từng khúc ngay khi nó tới</strong>, thay vì nạp hết vào bộ nhớ trước. Đây chính là khác biệt giữa một dịch vụ nhận nổi file 2 GB trên server nhỏ và một dịch vụ sập ngay. Ta đo thử.</p>

<h3>Thí nghiệm: đếm số dòng trong file 348 MB</h3>
<p>Cùng một việc, hai cách làm. Đầu tiên, đọc nguyên file vào bộ nhớ:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> mb = () =&gt; Math.<span class="tok-function">round</span>(process.<span class="tok-function">memoryUsage</span>().rss / <span class="tok-number">1024</span> / <span class="tok-number">1024</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'RAM trước :'</span>, <span class="tok-function">mb</span>(), <span class="tok-string">'MB'</span>);

<span class="tok-keyword">const</span> data = fs.<span class="tok-function">readFileSync</span>(file);        <span class="tok-comment">// nạp TOÀN BỘ file vào RAM</span>
<span class="tok-keyword">let</span> lines = <span class="tok-number">0</span>;
<span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> ch <span class="tok-keyword">of</span> data) <span class="tok-keyword">if</span> (ch === <span class="tok-number">10</span>) lines++;
<span class="tok-function">console.log</span>(<span class="tok-string">'RAM sau   :'</span>, <span class="tok-function">mb</span>(), <span class="tok-string">'MB'</span>);</code></pre>
<div class="out">RAM trước : 37 MB
RAM sau   : 395 MB
số dòng: 6000000 | thời gian: 3662 ms</div>
<p>Giờ vẫn phép đếm đó nhưng bằng stream, đọc theo từng khúc:</p>
<pre><code class="language-javascript">fs.<span class="tok-function">createReadStream</span>(file)
  .<span class="tok-function">on</span>(<span class="tok-string">'data'</span>, (chunk) =&gt; { <span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> ch <span class="tok-keyword">of</span> chunk) <span class="tok-keyword">if</span> (ch === <span class="tok-number">10</span>) lines++; })
  .<span class="tok-function">on</span>(<span class="tok-string">'end'</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'RAM đỉnh:'</span>, dinh, <span class="tok-string">'MB'</span>));</code></pre>
<div class="out">RAM trước   : 37 MB
RAM đỉnh    : 120 MB
số dòng: 6000000 | thời gian: 2544 ms</div>
<div class="kv-grid">
  <div class="kv"><span class="k">readFileSync</span><span class="v">đỉnh 395 MB · 3662 ms</span></div>
  <div class="kv"><span class="k">createReadStream</span><span class="v">đỉnh 120 MB · 2544 ms</span></div>
  <div class="kv"><span class="k">Kết luận</span><span class="v">Stream dùng một phần ba bộ nhớ VÀ còn xong sớm hơn — nó bắt tay xử lý khúc đầu tiên trong lúc ổ đĩa vẫn đang giao phần còn lại.</span></div>
</div>
<div class="callout danger">Giờ nhân quy mô lên. Mười người cùng upload file 348 MB một lúc: cách nạp-hết-vào-RAM cần khoảng 3,5 GB bộ nhớ và container bị hệ điều hành giết vì hết RAM. Cách stream thì vẫn phẳng lì. Mà dù sao cũng có một trần cứng — <code>fs.readFile</code> / <code>readFileSync</code> từ chối mọi file lớn hơn 2 GiB (<code>ERR_FS_FILE_TOO_LARGE</code>), bất kể máy bạn nhiều RAM cỡ nào. (Trần này là của <code>fs</code>, không phải của Buffer: trên Node 22 bản 64-bit, một Buffer đơn lẻ có thể lớn hơn thế nhiều.)</div>

<h3>Bốn loại stream</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">R</div><div class="lz-t">Readable</div><div class="lz-d">nguồn dữ liệu — đọc file, request HTTP</div></div>
  <div class="lz-step"><div class="lz-k">W</div><div class="lz-t">Writable</div><div class="lz-d">đích đến — ghi file, response HTTP</div></div>
  <div class="lz-step"><div class="lz-k">T</div><div class="lz-t">Transform</div><div class="lz-d">biến đổi dữ liệu đi qua — nén, mã hoá</div></div>
  <div class="lz-step"><div class="lz-k">D</div><div class="lz-t">Duplex</div><div class="lz-d">vừa đọc VỪA ghi — một socket TCP</div></div>
</div>

<h3>pipeline: nối chúng lại một cách an toàn</h3>
<p>Nén chính file 348 MB đó — đọc, gzip và ghi, tất cả đều theo dòng chảy:</p>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { pipeline } <span class="tok-keyword">from</span> <span class="tok-string">'node:stream/promises'</span>;
<span class="tok-keyword">import</span> { createGzip } <span class="tok-keyword">from</span> <span class="tok-string">'node:zlib'</span>;

<span class="tok-keyword">await</span> <span class="tok-function">pipeline</span>(
  <span class="tok-function">createReadStream</span>(src),
  <span class="tok-function">createGzip</span>(),
  <span class="tok-function">createWriteStream</span>(src + <span class="tok-string">'.gz'</span>),
);</code></pre>
<div class="out">nén xong sau 1169 ms | RAM đỉnh: 75 MB
gốc : 348.0 MB
nén :  15.0 MB</div>
<p>Từ 348 MB xuống 15 MB, chỉ tốn 75 MB bộ nhớ. Không một khoảnh khắc nào cả file cùng nằm trong RAM.</p>
<div class="callout ok">Hãy luôn dùng <code>pipeline</code>, đừng dùng <code>a.pipe(b).pipe(c)</code>. Cái <code>.pipe()</code> cũ không truyền lỗi đi và không dọn dẹp: nếu việc ghi hỏng giữa chừng, stream đọc vẫn mở và bạn rò rỉ một file descriptor sau mỗi lần lỗi. <code>pipeline</code> huỷ đúng cách cả chuỗi và cho bạn một chỗ duy nhất để bắt lỗi.</div>

<h3>Backpressure — ý tưởng làm nên sức mạnh của stream</h3>
<p>Sẽ ra sao nếu bạn đọc từ ổ đĩa nhanh rồi ghi ra mạng chậm? Không có sự phối hợp thì dữ liệu chất đống trong bộ nhớ cho tới khi tiến trình chết. Stream giải quyết tự động: khi vùng đệm bên nhận đã đầy, <code>write()</code> trả về <code>false</code>, và bên nguồn <strong>tạm dừng</strong> cho tới khi bên nhận phát sự kiện <code>drain</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Nguồn đọc nhanh</div><div class="lz-d">các khúc chảy sang bên nhận</div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Vùng đệm đầy</div><div class="lz-d">write() trả về false</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">Nguồn tạm dừng</div><div class="lz-d">bộ nhớ ngừng phình ra</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">'drain' phát ra</div><div class="lz-d">nguồn chảy tiếp</div></div>
</div>
<div class="pitfall">Bạn được backpressure miễn phí khi dùng <code>pipeline</code>. Bạn <strong>mất</strong> nó ngay khi tự viết vòng lặp mà bỏ qua giá trị trả về của <code>write()</code> — một cách kinh điển để rước lại đúng cái hoạ nổ bộ nhớ mà bạn dùng stream để tránh.</div>

<h3>Đọc file khổng lồ theo từng dòng</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> readline <span class="tok-keyword">from</span> <span class="tok-string">'node:readline'</span>;

<span class="tok-keyword">const</span> rl = readline.<span class="tok-function">createInterface</span>({
  input: <span class="tok-function">createReadStream</span>(<span class="tok-string">'big.log'</span>),
  crlfDelay: Infinity,
});
<span class="tok-keyword">for</span> <span class="tok-keyword">await</span> (<span class="tok-keyword">const</span> line <span class="tok-keyword">of</span> rl) {
  <span class="tok-keyword">if</span> (line.<span class="tok-function">includes</span>(<span class="tok-string">'ERROR'</span>)) <span class="tok-function">console.log</span>(line);
}</code></pre>
<div class="note-ct">Đây là lý do việc tải file trên website này chảy thẳng từ kho lưu trữ ra response thay vì đọc vào một biến trước. Một video 500 MB phục vụ theo kiểu nạp-hết sẽ cần 500 MB RAM cho MỖI người xem cùng lúc; còn theo kiểu stream thì chỉ tốn một vùng đệm nhỏ cố định bất kể file lớn cỡ nào — và người xem bắt đầu xem được ngay thay vì đợi tải trọn vào bộ nhớ server.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-319" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 319 — Module lõi &amp; hệ sinh thái npm</span><span class="lc-sub">10 bài tập về fs, stream, buffer và event.</span></span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Đếm số dòng trong một file lớn (tạo một cái nếu cần) hai cách — đọc hết vào bộ nhớ, rồi qua một read stream theo từng dòng — và so RAM đỉnh.</li>
<li>Nối một read stream với một write stream bằng <code>pipeline()</code> và xác nhận lỗi lan ra (làm hỏng đích và xem nó fail sạch sẽ).</li>
<li>Mô tả backpressure trong một câu dựa trên điều bạn thấy: bên ghi bảo bên đọc chậm lại.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã đo RAM thấp hơn nhiều với cách stream và dùng pipeline() có xử lý lỗi đúng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stream</span><span class="v">Dữ liệu được xử lý theo từng mẩu qua thời gian thay vì một lần.</span></div>
  <div class="kv"><span class="k">Readable / Writable</span><span class="v">Stream bạn đọc từ đó và ghi vào đó.</span></div>
  <div class="kv"><span class="k">Transform / Duplex</span><span class="v">Stream biến đổi dữ liệu hoặc làm cả hai chiều.</span></div>
  <div class="kv"><span class="k">pipeline()</span><span class="v">Nối các stream và lo lỗi cùng dọn dẹp.</span></div>
  <div class="kv"><span class="k">Backpressure</span><span class="v">Cơ chế làm chậm bên sản xuất nhanh cho bên tiêu thụ chậm.</span></div>
  <div class="kv"><span class="k">Bộ nhớ đỉnh</span><span class="v">RAM cao nhất đã dùng — stream giữ nó bị chặn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Stream xử lý dữ liệu theo mẩu, giữ bộ nhớ bị chặn trên đầu vào khổng lồ.</li><li>Bốn loại là Readable, Writable, Duplex và Transform.</li><li>Dùng pipeline() để nối stream an toàn với xử lý lỗi và dọn dẹp.</li><li>Backpressure là thứ cho một bên tiêu thụ chậm ghìm lại một bên sản xuất nhanh.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 3.4 ─────────────────────────── */
    {
      title: '3.4 — EventEmitter|||3.4 — EventEmitter',
      slug: 'nodejs-3-4-eventemitter',
      type: 'VIDEO',
      description: 'Mẫu phát–nghe sự kiện nằm dưới toàn bộ Node, và cái bẫy rò rỉ bộ nhớ đi kèm.',
      content: `${G034}

<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4</span>
<h2>EventEmitter</h2>
<p class="lead">Almost everything asynchronous in Node is an EventEmitter underneath: streams, HTTP servers, sockets, the process itself. It is the publish–subscribe pattern in its simplest possible form — one object emits named events, any number of listeners react.</p>

<h3>Emit and listen</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> { EventEmitter } = <span class="tok-function">require</span>(<span class="tok-string">'node:events'</span>);

<span class="tok-keyword">class</span> <span class="tok-type">NoteStore</span> <span class="tok-keyword">extends</span> <span class="tok-type">EventEmitter</span> {
  <span class="tok-function">save</span>(name) { <span class="tok-keyword">this</span>.<span class="tok-function">emit</span>(<span class="tok-string">'saved'</span>, { name }); }
}

<span class="tok-keyword">const</span> store = <span class="tok-keyword">new</span> <span class="tok-function">NoteStore</span>();
store.<span class="tok-function">on</span>(<span class="tok-string">'saved'</span>, (n) =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'  [log]    saved:'</span>, n.name));
store.<span class="tok-function">on</span>(<span class="tok-string">'saved'</span>, (n) =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'  [email]  notify about:'</span>, n.name));
store.<span class="tok-function">once</span>(<span class="tok-string">'saved'</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'  [once]   only the first time'</span>));

store.<span class="tok-function">save</span>(<span class="tok-string">'note-1'</span>);
store.<span class="tok-function">save</span>(<span class="tok-string">'note-2'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'listeners on saved:'</span>, store.<span class="tok-function">listenerCount</span>(<span class="tok-string">'saved'</span>));</code></pre>
<div class="out">  [log]    saved: note-1
  [email]  notify about: note-1
  [once]   only the first time
  [log]    saved: note-2
  [email]  notify about: note-2
listeners on saved: 2</div>
<p>Three things worth noticing. Listeners run <strong>in registration order</strong>. <code>once</code> removed itself after firing — the count dropped from 3 to 2. And emitting is <strong>synchronous</strong>: <code>emit()</code> does not return until every listener has finished.</p>
<div class="pitfall"><code>emit</code> being synchronous surprises people. If one listener does slow work, the emitter waits — and so does the event loop. Also, if a listener throws, the exception propagates back to whoever called <code>emit()</code>, potentially crashing an unrelated part of your code.</div>

<h3>The 'error' event is special</h3>
<pre><code class="language-javascript"><span class="tok-comment">// An EventEmitter with NO 'error' listener THROWS when it emits one</span>
<span class="tok-keyword">const</span> e = <span class="tok-keyword">new</span> <span class="tok-function">EventEmitter</span>();
e.<span class="tok-function">emit</span>(<span class="tok-string">'error'</span>, <span class="tok-keyword">new</span> <span class="tok-function">Error</span>(<span class="tok-string">'boom'</span>));   <span class="tok-comment">// → uncaught, process dies</span>

<span class="tok-comment">// Always attach one</span>
e.<span class="tok-function">on</span>(<span class="tok-string">'error'</span>, (err) =&gt; logger.<span class="tok-function">error</span>(err));</code></pre>
<p>This is why an unhandled stream or socket error can kill your server: streams are emitters, and an emitted <code>'error'</code> with no listener becomes an uncaught exception.</p>

<h3>The memory leak warning you will meet</h3>
<pre><code>(node:1234) MaxListenersExceededWarning: Possible EventEmitter memory leak
detected. 11 saved listeners added to [NoteStore]. Use emitter.setMaxListeners()
to increase limit</code></pre>
<div class="callout warn">Node warns at 11 listeners on one event. This is almost never solved by raising the limit — it means you are <strong>adding listeners without removing them</strong>, typically inside a request handler or a React-style effect. Every request adds one more, memory grows, and eventually the process dies. The fix is <code>off()</code> / <code>once()</code>, not <code>setMaxListeners(100)</code>.</div>
<pre><code class="language-javascript"><span class="tok-comment">// register and clean up</span>
<span class="tok-keyword">const</span> onSaved = (n) =&gt; <span class="tok-function">handle</span>(n);
store.<span class="tok-function">on</span>(<span class="tok-string">'saved'</span>, onSaved);
<span class="tok-comment">// later, when the consumer goes away:</span>
store.<span class="tok-function">off</span>(<span class="tok-string">'saved'</span>, onSaved);</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">on / off</span><span class="v">Add and remove a listener. Removal needs the SAME function reference — an inline arrow cannot be removed.</span></div>
  <div class="kv"><span class="k">once</span><span class="v">Auto-removes after the first emit. Use it for one-shot things like 'ready' or 'close'.</span></div>
  <div class="kv"><span class="k">emit</span><span class="v">Synchronous. Returns true if at least one listener was called.</span></div>
</div>
<div class="note-ct">The realtime layer of this site is built on emitters end to end: a Socket.IO connection is an emitter, and the chat service emits domain events like "message created" that both the socket layer and the notification layer subscribe to. That is the payoff of this pattern — the code that saves a message does not need to know who cares.</div>
<h3>The four things to know about an emitter</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">emit is synchronous</span><span class="lz-d">Listeners run in order, in the same tick, before <code>emit</code> returns. A slow listener blocks the emitter — this is not a queue.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The error event is special</span><span class="lz-d">With no listener for <code>'error'</code>, Node throws and the process exits. Every emitter you keep around needs one.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Listeners are not removed for you</span><span class="lz-d"><code>on</code> adds, and only <code>off</code> or <code>once</code> removes. An emitter that outlives its listeners is the classic leak.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Eleven is a warning, not a limit</span><span class="lz-d"><code>MaxListenersExceededWarning</code> at eleven listeners on one event is Node guessing you forgot an <code>off</code>. Usually it is right.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Node.js — Events</span><span class="lc-sub">The full API, including once, off, and the error-event rule.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/events.html#emittersetmaxlistenersn" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Node.js — setMaxListeners</span><span class="lc-sub">What the warning means, and when raising the limit is legitimate rather than a cover-up.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Make an <code>EventEmitter</code>, register a listener with <code>.on</code>, and emit the event with a payload a few times.</li>
<li>Emit an <code>error</code> event with no error listener and watch it throw and crash — then add a listener and see it handled.</li>
<li>Add more than ten listeners to one event and trigger the MaxListenersExceededWarning, then raise the limit or remove listeners.</li>
</ol>
<p><strong>Done when:</strong> you have emitted and handled events, crashed on an unhandled error event, and seen the leak warning.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EventEmitter</span><span class="v">The emit/listen building block under much of Node.</span></div>
  <div class="kv"><span class="k">.on / .emit</span><span class="v">Register a listener; fire an event with a payload.</span></div>
  <div class="kv"><span class="k">.once</span><span class="v">A listener that runs a single time then detaches.</span></div>
  <div class="kv"><span class="k">'error' event</span><span class="v">A special event that throws if nobody is listening.</span></div>
  <div class="kv"><span class="k">Listener leak</span><span class="v">Too many listeners on one emitter — a common memory bug.</span></div>
  <div class="kv"><span class="k">removeListener / off</span><span class="v">Detach a listener so it can be garbage-collected.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>EventEmitter is the publish/subscribe pattern underpinning streams, HTTP and more.</li><li>Use .on to listen and .emit to fire; .once runs a listener a single time.</li><li>The error event is special — with no listener it throws and crashes the process.</li><li>Forgetting to remove listeners leaks memory; watch for the max-listeners warning.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4</span>
<h2>EventEmitter</h2>
<p class="lead">Gần như mọi thứ bất đồng bộ trong Node đều là EventEmitter ở bên dưới: stream, server HTTP, socket, và cả bản thân tiến trình. Đây là mẫu phát–đăng ký ở dạng đơn giản nhất có thể — một đối tượng phát ra sự kiện có tên, bao nhiêu người nghe cũng được.</p>

<h3>Phát và nghe</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> { EventEmitter } = <span class="tok-function">require</span>(<span class="tok-string">'node:events'</span>);

<span class="tok-keyword">class</span> <span class="tok-type">NoteStore</span> <span class="tok-keyword">extends</span> <span class="tok-type">EventEmitter</span> {
  <span class="tok-function">save</span>(name) { <span class="tok-keyword">this</span>.<span class="tok-function">emit</span>(<span class="tok-string">'daLuu'</span>, { name }); }
}

<span class="tok-keyword">const</span> store = <span class="tok-keyword">new</span> <span class="tok-function">NoteStore</span>();
store.<span class="tok-function">on</span>(<span class="tok-string">'daLuu'</span>, (n) =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'  [log]    đã lưu:'</span>, n.name));
store.<span class="tok-function">on</span>(<span class="tok-string">'daLuu'</span>, (n) =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'  [email]  gửi thông báo về:'</span>, n.name));
store.<span class="tok-function">once</span>(<span class="tok-string">'daLuu'</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'  [once]   chỉ chạy lần đầu'</span>));

store.<span class="tok-function">save</span>(<span class="tok-string">'ghi-chu-1'</span>);
store.<span class="tok-function">save</span>(<span class="tok-string">'ghi-chu-2'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'số listener của daLuu:'</span>, store.<span class="tok-function">listenerCount</span>(<span class="tok-string">'daLuu'</span>));</code></pre>
<div class="out">  [log]    đã lưu: ghi-chu-1
  [email]  gửi thông báo về: ghi-chu-1
  [once]   chỉ chạy lần đầu
  [log]    đã lưu: ghi-chu-2
  [email]  gửi thông báo về: ghi-chu-2
số listener của daLuu: 2</div>
<p>Ba điều đáng để ý. Các listener chạy <strong>theo đúng thứ tự đăng ký</strong>. Cái <code>once</code> tự gỡ mình ra sau khi chạy — số đếm tụt từ 3 xuống 2. Và việc phát sự kiện là <strong>đồng bộ</strong>: <code>emit()</code> chưa trả về chừng nào mọi listener chưa chạy xong.</p>
<div class="pitfall">Chuyện <code>emit</code> chạy đồng bộ làm nhiều người bất ngờ. Nếu một listener làm việc chậm, bên phát phải chờ — và event loop cũng chờ theo. Ngoài ra, nếu một listener ném lỗi, ngoại lệ đó dội ngược về nơi đã gọi <code>emit()</code>, có thể làm sập một phần code chẳng liên quan gì.</div>

<h3>Sự kiện 'error' là trường hợp đặc biệt</h3>
<pre><code class="language-javascript"><span class="tok-comment">// Một EventEmitter KHÔNG có listener 'error' sẽ NÉM khi phát sự kiện đó</span>
<span class="tok-keyword">const</span> e = <span class="tok-keyword">new</span> <span class="tok-function">EventEmitter</span>();
e.<span class="tok-function">emit</span>(<span class="tok-string">'error'</span>, <span class="tok-keyword">new</span> <span class="tok-function">Error</span>(<span class="tok-string">'nổ'</span>));   <span class="tok-comment">// → không ai bắt, tiến trình chết</span>

<span class="tok-comment">// Luôn gắn một cái</span>
e.<span class="tok-function">on</span>(<span class="tok-string">'error'</span>, (err) =&gt; logger.<span class="tok-function">error</span>(err));</code></pre>
<p>Đây là lý do một lỗi stream hay lỗi socket không được xử lý có thể giết server của bạn: stream chính là emitter, và một sự kiện <code>'error'</code> phát ra mà không có ai nghe sẽ trở thành ngoại lệ không được bắt.</p>

<h3>Cảnh báo rò rỉ bộ nhớ mà bạn sẽ gặp</h3>
<pre><code>(node:1234) MaxListenersExceededWarning: Possible EventEmitter memory leak
detected. 11 daLuu listeners added to [NoteStore]. Use emitter.setMaxListeners()
to increase limit</code></pre>
<div class="callout warn">Node cảnh báo khi một sự kiện có 11 listener. Chuyện này gần như không bao giờ được giải quyết bằng cách nâng giới hạn lên — nó có nghĩa bạn đang <strong>thêm listener mà không gỡ ra</strong>, thường là bên trong một request handler. Mỗi request lại thêm một cái, bộ nhớ phình dần, và cuối cùng tiến trình chết. Cách sửa là <code>off()</code> / <code>once()</code>, chứ không phải <code>setMaxListeners(100)</code>.</div>
<pre><code class="language-javascript"><span class="tok-comment">// đăng ký rồi dọn dẹp</span>
<span class="tok-keyword">const</span> onSaved = (n) =&gt; <span class="tok-function">xuLy</span>(n);
store.<span class="tok-function">on</span>(<span class="tok-string">'daLuu'</span>, onSaved);
<span class="tok-comment">// về sau, khi bên tiêu thụ không cần nữa:</span>
store.<span class="tok-function">off</span>(<span class="tok-string">'daLuu'</span>, onSaved);</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">on / off</span><span class="v">Thêm và gỡ listener. Muốn gỡ phải có ĐÚNG tham chiếu hàm đó — một arrow viết thẳng tại chỗ thì không gỡ được.</span></div>
  <div class="kv"><span class="k">once</span><span class="v">Tự gỡ sau lần phát đầu tiên. Dùng cho những việc một-lần như 'ready' hay 'close'.</span></div>
  <div class="kv"><span class="k">emit</span><span class="v">Chạy đồng bộ. Trả về true nếu có ít nhất một listener được gọi.</span></div>
</div>
<div class="note-ct">Tầng realtime của website này được dựng trên emitter từ đầu tới cuối: một kết nối Socket.IO chính là emitter, và dịch vụ chat phát ra các sự kiện nghiệp vụ kiểu "vừa tạo tin nhắn" để cả tầng socket lẫn tầng thông báo cùng đăng ký nghe. Đó chính là phần thưởng của mẫu này — đoạn code lưu tin nhắn không cần biết ai đang quan tâm tới nó.</div>
<h3>Bốn điều cần biết về một emitter</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">emit là ĐỒNG BỘ</span><span class="lz-d">Các listener chạy theo thứ tự, trong cùng một tick, trước khi <code>emit</code> trả về. Một listener chậm sẽ chặn cả emitter — đây không phải một hàng đợi.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sự kiện error là đặc biệt</span><span class="lz-d">Không có listener nào cho <code>'error'</code> thì Node ném lỗi và tiến trình thoát. Mọi emitter bạn giữ lại lâu dài đều cần một cái.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Listener không tự được gỡ giùm bạn</span><span class="lz-d"><code>on</code> thêm vào, và chỉ <code>off</code> hoặc <code>once</code> mới gỡ ra. Một emitter sống lâu hơn các listener của nó chính là cái rò rỉ kinh điển.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Mười một là một cảnh báo, không phải một giới hạn</span><span class="lz-d"><code>MaxListenersExceededWarning</code> khi có mười một listener trên một sự kiện là Node đoán rằng bạn quên một lệnh <code>off</code>. Thường thì nó đoán đúng.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/events.html" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Node.js — Events</span><span class="lc-sub">Toàn bộ API, gồm once, off, và luật về sự kiện error.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/events.html#emittersetmaxlistenersn" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Node.js — setMaxListeners</span><span class="lc-sub">Cảnh báo đó nghĩa là gì, và khi nào nâng giới hạn là chính đáng chứ không phải che đậy.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo một <code>EventEmitter</code>, đăng ký một listener bằng <code>.on</code>, và emit sự kiện kèm payload vài lần.</li>
<li>Emit một sự kiện <code>error</code> không có listener error và xem nó ném lỗi và sập — rồi thêm một listener và thấy nó được xử lý.</li>
<li>Thêm hơn mười listener vào một sự kiện và kích hoạt cảnh báo MaxListenersExceeded, rồi nâng giới hạn hoặc gỡ listener.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã emit và xử lý sự kiện, sập vì sự kiện error không có listener, và thấy cảnh báo rò rỉ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">EventEmitter</span><span class="v">Khối phát/nghe nằm dưới phần lớn Node.</span></div>
  <div class="kv"><span class="k">.on / .emit</span><span class="v">Đăng ký một listener; phát một sự kiện kèm payload.</span></div>
  <div class="kv"><span class="k">.once</span><span class="v">Một listener chạy đúng một lần rồi tự gỡ.</span></div>
  <div class="kv"><span class="k">Sự kiện 'error'</span><span class="v">Một sự kiện đặc biệt ném lỗi nếu không ai nghe.</span></div>
  <div class="kv"><span class="k">Rò rỉ listener</span><span class="v">Quá nhiều listener trên một emitter — bug bộ nhớ hay gặp.</span></div>
  <div class="kv"><span class="k">removeListener / off</span><span class="v">Gỡ một listener để nó được thu gom rác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>EventEmitter là mẫu publish/subscribe nằm dưới stream, HTTP và nhiều thứ.</li><li>Dùng .on để nghe và .emit để phát; .once chạy listener đúng một lần.</li><li>Sự kiện error đặc biệt — không có listener thì nó ném và làm sập tiến trình.</li><li>Quên gỡ listener gây rò rỉ bộ nhớ; để ý cảnh báo quá số listener.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 3.5 ─────────────────────────── */
    {
      title: '3.5 — An HTTP server with no framework|||3.5 — Server HTTP không dùng framework',
      slug: 'nodejs-3-5-http-server',
      type: 'VIDEO',
      description: 'Tự tay dựng API bằng module http để hiểu Express thật ra đã làm giúp bạn những gì.',
      content: `${G035}

<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5</span>
<h2>An HTTP server with no framework</h2>
<p class="lead">Before we reach for Express in chapter 5, build one API by hand. Twenty minutes here will teach you more about what Express does than a week of using it — because you will feel every problem it solves.</p>

<h3>The whole server</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { createServer } <span class="tok-keyword">from</span> <span class="tok-string">'node:http'</span>;

<span class="tok-keyword">const</span> notes = [{ id: <span class="tok-number">1</span>, title: <span class="tok-string">'First note'</span> }];

<span class="tok-keyword">const</span> server = <span class="tok-function">createServer</span>((req, res) =&gt; {
  <span class="tok-keyword">const</span> url = <span class="tok-keyword">new</span> <span class="tok-function">URL</span>(req.url, <span class="tok-string">'http://'</span> + req.headers.host);

  <span class="tok-keyword">if</span> (req.method === <span class="tok-string">'GET'</span> &amp;&amp; url.pathname === <span class="tok-string">'/notes'</span>) {
    res.<span class="tok-function">writeHead</span>(<span class="tok-number">200</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json; charset=utf-8'</span> });
    <span class="tok-keyword">return</span> res.<span class="tok-function">end</span>(JSON.<span class="tok-function">stringify</span>(notes));
  }

  <span class="tok-keyword">if</span> (req.method === <span class="tok-string">'POST'</span> &amp;&amp; url.pathname === <span class="tok-string">'/notes'</span>) {
    <span class="tok-keyword">let</span> body = <span class="tok-string">''</span>;                          <span class="tok-comment">// the body arrives in CHUNKS</span>
    req.<span class="tok-function">on</span>(<span class="tok-string">'data'</span>, (c) =&gt; { body += c; });
    req.<span class="tok-function">on</span>(<span class="tok-string">'end'</span>, () =&gt; {
      <span class="tok-keyword">const</span> note = { id: notes.length + <span class="tok-number">1</span>, ...JSON.<span class="tok-function">parse</span>(body) };
      notes.<span class="tok-function">push</span>(note);
      res.<span class="tok-function">writeHead</span>(<span class="tok-number">201</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json; charset=utf-8'</span> });
      res.<span class="tok-function">end</span>(JSON.<span class="tok-function">stringify</span>(note));
    });
    <span class="tok-keyword">return</span>;
  }

  res.<span class="tok-function">writeHead</span>(<span class="tok-number">404</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json'</span> });
  res.<span class="tok-function">end</span>(JSON.<span class="tok-function">stringify</span>({ error: <span class="tok-string">'Not Found'</span> }));
});

server.<span class="tok-function">listen</span>(<span class="tok-number">3123</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'http://localhost:3123'</span>));</code></pre>
<p>Run it, then call it:</p>
<pre><code class="language-bash">curl -i http://localhost:3123/notes
curl -i -X POST http://localhost:3123/notes -d <span class="tok-string">'{"title":"Second note"}'</span>
curl http://localhost:3123/notes</code></pre>
<div class="out">HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Connection: keep-alive

HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

[{"id":1,"title":"First note"},{"id":2,"title":"Second note"}]</div>
<p>That is a working REST API in about 25 lines, with no dependencies at all.</p>

<h3>Notice what was painful</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">The body arrives in chunks</span><span class="v">You had to collect <code>data</code> events yourself. <code>req</code> is a readable stream — exactly what lesson 3.3 described.</span></div>
  <div class="kv"><span class="k">Routing is manual</span><span class="v">Every route is an if. Add ten endpoints with URL parameters like <code>/notes/:id</code> and this becomes unreadable.</span></div>
  <div class="kv"><span class="k">No error safety</span><span class="v">A malformed JSON body makes <code>JSON.parse</code> throw inside a callback — and chapter 1 showed that kills the process.</span></div>
  <div class="kv"><span class="k">Repetition everywhere</span><span class="v">You write the same headers and <code>JSON.stringify</code> in every branch.</span></div>
</div>
<div class="callout ok">Those four annoyances are, almost exactly, the four things Express gives you: body parsing, a router with parameters, an error-handling layer, and helpers like <code>res.json()</code>. Knowing this, Express will feel like an obvious convenience rather than magic.</div>

<h3>Streaming a response</h3>
<pre><code class="language-javascript"><span class="tok-comment">// serve a large file WITHOUT loading it into memory</span>
<span class="tok-keyword">import</span> { pipeline } <span class="tok-keyword">from</span> <span class="tok-string">'node:stream/promises'</span>;

<span class="tok-keyword">if</span> (url.pathname === <span class="tok-string">'/download'</span>) {
  res.<span class="tok-function">writeHead</span>(<span class="tok-number">200</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/octet-stream'</span> });
  <span class="tok-keyword">await</span> <span class="tok-function">pipeline</span>(<span class="tok-function">createReadStream</span>(<span class="tok-string">'big.zip'</span>), res);   <span class="tok-comment">// res IS a writable stream</span>
}</code></pre>
<p><code>res</code> is a writable stream and <code>req</code> is a readable one. Once that clicks, uploads, downloads and proxies all become the same idea.</p>
<div class="pitfall">Every response must end <strong>exactly once</strong>. Forget <code>res.end()</code> and the client hangs until it times out; call it twice and you get <code>ERR_STREAM_WRITE_AFTER_END</code>. The classic cause is forgetting <code>return</code> after sending a response — execution continues and sends a second one; if that second one sets the status again (<code>res.writeHead</code>), Node 22 throws <code>ERR_HTTP_HEADERS_SENT</code> instead. Measured: with no handler around them, both errors bring the whole process down.</div>
<div class="note-ct">Express is a thin layer over exactly this API. That is why you can always drop down to <code>req</code>/<code>res</code> inside an Express handler when you need something the framework does not wrap — as this site does for streaming media with HTTP Range support.</div>
<h3>What the raw http module makes you do by hand</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Parse the URL yourself</span><span class="lz-d"><code>req.url</code> is a string. Routing, path parameters and the query string are all yours to split.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Collect the body from a stream</span><span class="lz-d"><code>req</code> is a readable stream, so a JSON body arrives in chunks you concatenate and parse — including the error case when it is not JSON.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Set every header and status</span><span class="lz-d">Nothing is defaulted for you. Forget <code>Content-Type</code> and the browser guesses, usually wrong.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">And handle errors on every path</span><span class="lz-d">An uncaught throw in a handler takes the process down, because there is no framework layer to catch it.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Express.js Core Concepts</span><span class="lc-sub">Ready for chapter 5 — 10 exercises on routing and middleware.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in SDN302 — lesson 1.2: APIs, HTTP &amp; your first Node server</span><span class="lc-sub">If you took SDN302 on Academy, this part will feel familiar. Same: building a server with Node's plain http module. Different: Courses uses that server to show the pain points and lead into Express. In this lesson we add: what the bare server makes you do by hand, streaming the response, and what the raw http module leaves to you. If you have not taken SDN302, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN SDN302 LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Build a server with only the <code>http</code> module that returns JSON for <code>GET /health</code> and 404 for anything else — by hand, no framework.</li>
<li>Add a <code>POST</code> route and collect the request body yourself from the data/end events, then parse the JSON.</li>
<li>List three things you had to do manually (routing, body parsing, content-type) that Express will do for you in Chapter 5.</li>
</ol>
<p><strong>Done when:</strong> you have a raw http server handling GET and POST with hand-parsed bodies, and a list of what Express removes.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">http module</span><span class="v">Node's built-in HTTP server/client, with no framework.</span></div>
  <div class="kv"><span class="k">createServer</span><span class="v">Starts an HTTP server with a request handler.</span></div>
  <div class="kv"><span class="k">req / res</span><span class="v">The request and response objects — streams underneath.</span></div>
  <div class="kv"><span class="k">Routing by hand</span><span class="v">Branching on method and URL yourself.</span></div>
  <div class="kv"><span class="k">Body parsing</span><span class="v">Collecting request data chunks and parsing them yourself.</span></div>
  <div class="kv"><span class="k">Content-Type</span><span class="v">The header telling the client how to read the response.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>The raw http module can serve an API, but you do routing and parsing by hand.</li><li>req and res are streams, so request bodies arrive in chunks you must collect.</li><li>You set status codes and Content-Type manually on every response.</li><li>Seeing this pain is the point — it is exactly what Express removes in Chapter 5.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5</span>
<h2>Server HTTP không dùng framework</h2>
<p class="lead">Trước khi với tay lấy Express ở chương 5, hãy tự tay dựng một API. Hai mươi phút ở đây dạy bạn về Express nhiều hơn cả một tuần dùng nó — vì bạn sẽ tự cảm nhận từng vấn đề mà nó giải quyết.</p>

<h3>Toàn bộ server</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { createServer } <span class="tok-keyword">from</span> <span class="tok-string">'node:http'</span>;

<span class="tok-keyword">const</span> notes = [{ id: <span class="tok-number">1</span>, title: <span class="tok-string">'Ghi chú đầu tiên'</span> }];

<span class="tok-keyword">const</span> server = <span class="tok-function">createServer</span>((req, res) =&gt; {
  <span class="tok-keyword">const</span> url = <span class="tok-keyword">new</span> <span class="tok-function">URL</span>(req.url, <span class="tok-string">'http://'</span> + req.headers.host);

  <span class="tok-keyword">if</span> (req.method === <span class="tok-string">'GET'</span> &amp;&amp; url.pathname === <span class="tok-string">'/notes'</span>) {
    res.<span class="tok-function">writeHead</span>(<span class="tok-number">200</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json; charset=utf-8'</span> });
    <span class="tok-keyword">return</span> res.<span class="tok-function">end</span>(JSON.<span class="tok-function">stringify</span>(notes));
  }

  <span class="tok-keyword">if</span> (req.method === <span class="tok-string">'POST'</span> &amp;&amp; url.pathname === <span class="tok-string">'/notes'</span>) {
    <span class="tok-keyword">let</span> body = <span class="tok-string">''</span>;                          <span class="tok-comment">// body về theo TỪNG KHÚC</span>
    req.<span class="tok-function">on</span>(<span class="tok-string">'data'</span>, (c) =&gt; { body += c; });
    req.<span class="tok-function">on</span>(<span class="tok-string">'end'</span>, () =&gt; {
      <span class="tok-keyword">const</span> note = { id: notes.length + <span class="tok-number">1</span>, ...JSON.<span class="tok-function">parse</span>(body) };
      notes.<span class="tok-function">push</span>(note);
      res.<span class="tok-function">writeHead</span>(<span class="tok-number">201</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json; charset=utf-8'</span> });
      res.<span class="tok-function">end</span>(JSON.<span class="tok-function">stringify</span>(note));
    });
    <span class="tok-keyword">return</span>;
  }

  res.<span class="tok-function">writeHead</span>(<span class="tok-number">404</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/json'</span> });
  res.<span class="tok-function">end</span>(JSON.<span class="tok-function">stringify</span>({ error: <span class="tok-string">'Not Found'</span> }));
});

server.<span class="tok-function">listen</span>(<span class="tok-number">3123</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'http://localhost:3123'</span>));</code></pre>
<p>Chạy nó lên, rồi gọi vào:</p>
<pre><code class="language-bash">curl -i http://localhost:3123/notes
curl -i -X POST http://localhost:3123/notes -d <span class="tok-string">'{"title":"Ghi chú thứ hai"}'</span>
curl http://localhost:3123/notes</code></pre>
<div class="out">HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Connection: keep-alive

HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

[{"id":1,"title":"Ghi chú đầu tiên"},{"id":2,"title":"Ghi chú thứ hai"}]</div>
<p>Đó là một REST API chạy được trong khoảng 25 dòng, hoàn toàn không phụ thuộc gói nào.</p>

<h3>Hãy để ý những chỗ vừa nãy làm bạn khổ</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Body về theo từng khúc</span><span class="v">Bạn phải tự gom các sự kiện <code>data</code>. <code>req</code> chính là một stream đọc — đúng thứ bài 3.3 mô tả.</span></div>
  <div class="kv"><span class="k">Định tuyến làm bằng tay</span><span class="v">Mỗi route là một câu if. Thêm mười endpoint có tham số kiểu <code>/notes/:id</code> là đoạn này không đọc nổi nữa.</span></div>
  <div class="kv"><span class="k">Không có lưới an toàn cho lỗi</span><span class="v">Một body JSON méo mó làm <code>JSON.parse</code> ném lỗi ngay trong callback — và chương 1 đã cho thấy điều đó giết tiến trình.</span></div>
  <div class="kv"><span class="k">Lặp lại khắp nơi</span><span class="v">Bạn viết đi viết lại đúng mấy dòng header và <code>JSON.stringify</code> ở mọi nhánh.</span></div>
</div>
<div class="callout ok">Bốn nỗi khổ đó, gần như chính xác, là bốn thứ Express đưa cho bạn: phân tích body, một bộ định tuyến có tham số, một tầng xử lý lỗi, và các hàm tiện ích như <code>res.json()</code>. Biết điều này rồi, Express sẽ giống một tiện nghi hiển nhiên chứ không còn là phép thuật.</div>

<h3>Trả phản hồi theo dòng chảy</h3>
<pre><code class="language-javascript"><span class="tok-comment">// phục vụ file lớn mà KHÔNG nạp vào bộ nhớ</span>
<span class="tok-keyword">import</span> { pipeline } <span class="tok-keyword">from</span> <span class="tok-string">'node:stream/promises'</span>;

<span class="tok-keyword">if</span> (url.pathname === <span class="tok-string">'/download'</span>) {
  res.<span class="tok-function">writeHead</span>(<span class="tok-number">200</span>, { <span class="tok-string">'Content-Type'</span>: <span class="tok-string">'application/octet-stream'</span> });
  <span class="tok-keyword">await</span> <span class="tok-function">pipeline</span>(<span class="tok-function">createReadStream</span>(<span class="tok-string">'big.zip'</span>), res);   <span class="tok-comment">// res CHÍNH LÀ stream ghi</span>
}</code></pre>
<p><code>res</code> là một stream ghi còn <code>req</code> là một stream đọc. Khi điều đó vỡ ra trong đầu, thì upload, download và proxy đều trở thành cùng một ý tưởng.</p>
<div class="pitfall">Mỗi phản hồi phải kết thúc <strong>đúng một lần</strong>. Quên <code>res.end()</code> thì client treo cho tới lúc hết giờ chờ; gọi hai lần thì nhận <code>ERR_STREAM_WRITE_AFTER_END</code>. Nguyên nhân kinh điển là quên <code>return</code> sau khi đã gửi phản hồi — code chạy tiếp và gửi thêm cái thứ hai; nếu cái thứ hai đặt lại mã trạng thái (<code>res.writeHead</code>) thì Node 22 ném <code>ERR_HTTP_HEADERS_SENT</code>. Đo thật: không có gì bắt thì cả hai lỗi đều làm sập cả tiến trình.</div>
<div class="note-ct">Express là một lớp mỏng phủ lên đúng cái API này. Đó là lý do bạn luôn có thể tụt xuống dùng thẳng <code>req</code>/<code>res</code> bên trong một handler Express khi cần thứ mà framework không bọc sẵn — như website này vẫn làm khi truyền media có hỗ trợ HTTP Range.</div>
<h3>Module http trần bắt bạn tự làm những gì</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tự phân tích URL</span><span class="lz-d"><code>req.url</code> là một chuỗi. Định tuyến, tham số đường dẫn và chuỗi truy vấn đều là việc bạn phải tự cắt ra.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tự gom phần thân từ một luồng</span><span class="lz-d"><code>req</code> là một luồng đọc được, nên một thân JSON tới theo từng mẩu mà bạn phải nối lại rồi phân tích — kể cả xử lý trường hợp lỗi khi nó không phải JSON.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tự đặt mọi header và mã trạng thái</span><span class="lz-d">Chẳng có gì được đặt mặc định giùm bạn. Quên <code>Content-Type</code> là trình duyệt đoán, và thường đoán sai.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Và tự xử lỗi trên mọi nhánh</span><span class="lz-d">Một lệnh ném lỗi không bắt trong handler sẽ hạ luôn tiến trình, vì chẳng có tầng framework nào ở đó để hứng nó.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Các khái niệm lõi của Express</span><span class="lc-sub">Chuẩn bị cho chương 5 — 10 bài tập về định tuyến và middleware.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-2-http-server" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở SDN302 — bài 1.2: API, HTTP &amp; server Node đầu tiên</span><span class="lc-sub">Nếu bạn đã học môn SDN302 ở Academy thì phần này không còn lạ. Giống: dựng server bằng module http thuần của Node. Khác: Courses dùng server đó để chỉ ra những chỗ khó chịu và dẫn sang Express. Ở bài này mình học thêm: những chỗ bắt bạn tự làm tay, trả phản hồi theo dòng chảy, module http trần bắt bạn tự làm những gì. Chưa học SDN302 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI SDN302 →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng một server chỉ bằng module <code>http</code> trả JSON cho <code>GET /health</code> và 404 cho mọi thứ khác — bằng tay, không framework.</li>
<li>Thêm một route <code>POST</code> và tự thu body request từ sự kiện data/end, rồi parse JSON.</li>
<li>Liệt kê ba thứ bạn phải tự làm (routing, parse body, content-type) mà Express sẽ làm giúp ở Chương 5.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một server http trần xử lý GET và POST với body tự parse, và một danh sách thứ Express bỏ bớt.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">module http</span><span class="v">Server/client HTTP dựng sẵn của Node, không framework.</span></div>
  <div class="kv"><span class="k">createServer</span><span class="v">Khởi động một server HTTP với một handler request.</span></div>
  <div class="kv"><span class="k">req / res</span><span class="v">Object request và response — bên dưới là stream.</span></div>
  <div class="kv"><span class="k">Routing bằng tay</span><span class="v">Tự rẽ nhánh theo method và URL.</span></div>
  <div class="kv"><span class="k">Parse body</span><span class="v">Tự thu các mẩu dữ liệu request và parse chúng.</span></div>
  <div class="kv"><span class="k">Content-Type</span><span class="v">Header nói cho client cách đọc response.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Module http trần phục vụ được một API, nhưng bạn tự làm routing và parse.</li><li>req và res là stream, nên body request về theo mẩu mà bạn phải tự thu.</li><li>Bạn tự đặt mã trạng thái và Content-Type trên mỗi response.</li><li>Thấy cái cực này mới là mục tiêu — đó đúng là thứ Express bỏ bớt ở Chương 5.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-6-4-headers-json" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 6.4 — headers and JSON</span><span class="lc-sub">Content-Type and 415, Accept and CSV, ETag and 304 in a real browser, what JSON drops</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-6-4-headers-json" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 6.4 — header và JSON</span><span class="lc-sub">Content-Type và 415, Accept và CSV, ETag và 304 trong trình duyệt thật, JSON làm rơi gì</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 3.6 QUIZ ─────────────────────────── */
    {
      title: '3.6 — Chapter 3 quiz|||3.6 — Kiểm tra chương 3',
      slug: 'nodejs-3-6-quiz',
      type: 'QUIZ',
      description: 'Tám câu về path, fs, Buffer, stream, EventEmitter và http.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">These modules are the raw material of every Node backend. If you can answer all eight without looking, you can read most library source code — because libraries are built from exactly these pieces.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mấy module này là vật liệu thô của mọi backend Node. Nếu trả lời được cả tám câu mà không cần nhìn lại, bạn đã đọc được phần lớn mã nguồn thư viện — vì thư viện cũng được ghép từ đúng những mảnh này.</p>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'Why use path.join() instead of concatenating strings with "/"?|||Vì sao nên dùng path.join() thay vì nối chuỗi bằng dấu "/"?',
            options: [
              'Prepends `process.cwd()` so relative segments become a full root path|||Ghép thêm `process.cwd()` để các đoạn tương đối thành đường dẫn từ gốc',
              'Uses the OS separator, collapses `//`, and resolves `..` segments|||Dùng dấu phân cách của hệ điều hành, gộp `//` và xử lý đoạn `..`',
              'Blocks `..` traversal so user filenames cannot escape the target folder|||Chặn đi ngược `..` để tên file người dùng không thoát khỏi thư mục',
              'Checks the filesystem for `ENOENT` and creates missing parent folders|||Kiểm tra lỗi `ENOENT` trên ổ đĩa và tự tạo các thư mục cha còn thiếu',
            ],
            correctIndex: 1,
            explanation: '`path.join()` adapts to the current OS separator (`\\` on Windows, `/` on POSIX), collapses duplicate slashes like `//` that can break cache or S3 keys, and normalizes `..` segments. Building an absolute path from `process.cwd()` is what `path.resolve()` does, not `path.join()`. It also does not block path traversal on its own (you must resolve and check `startsWith`), nor does it touch the filesystem or create directories.|||`path.join()` dùng đúng dấu phân cách của hệ điều hành (`\\` trên Windows, `/` trên POSIX), gộp các dấu `//` thừa dễ làm hỏng khoá cache hay S3, và chuẩn hoá các đoạn `..`. Việc dựng đường dẫn tuyệt đối từ `process.cwd()` là nhiệm vụ của `path.resolve()`, không phải `path.join()`. Hàm này cũng không tự chặn path traversal (cần resolve rồi kiểm tra `startsWith`), và chỉ xử lý chuỗi chứ không chạm ổ đĩa hay tạo thư mục.',
            points: 1,
          },
          {
            question: 'When is fs.readFileSync acceptable in a server?|||Khi nào dùng fs.readFileSync trong server là chấp nhận được?',
            options: [
              'Inside route handlers when reading small files from local disk|||Trong route handler khi đọc các tệp nhỏ nằm trên ổ đĩa máy chủ',
              'Inside async route handlers when wrapped in a proper try/catch block|||Trong route handler async khi đã bọc lệnh đọc trong khối try/catch',
              'During startup to load config files before the server is listening|||Lúc khởi động để nạp cấu hình trước khi server bắt đầu lắng nghe',
              'During live server traffic when the file is cached in OS memory|||Khi server đang chạy nếu tệp đích đã được hệ điều hành cache',
            ],
            correctIndex: 2,
            explanation: '`fs.readFileSync()` blocks the event loop until the read finishes, halting all other requests. Using it at startup to load config before the server listens is fine because no clients are being served yet. Calling it in route handlers—even for small files, inside `async` functions with `try/catch`, or when OS-cached—still blocks the single thread under load; use `fs/promises` with `await` instead.|||`fs.readFileSync()` chặn toàn bộ event loop cho tới khi đọc xong nên không thể phục vụ ai khác. Dùng nó lúc khởi động để nạp cấu hình trước khi server lắng nghe thì ổn vì chưa có request nào. Đặt nó trong route handler—dù là tệp nhỏ, nằm trong hàm `async` có `try/catch`, hay đã có cache hệ điều hành—vẫn chặn luồng chính khi có tải; hãy dùng `fs/promises` với `await`.',
            points: 1,
          },
          {
            question: 'The string "Xin chào" is 8 characters. How many bytes in UTF-8?|||Chuỗi "Xin chào" có 8 ký tự. Trong UTF-8 nó chiếm bao nhiêu byte?',
            options: ['8 bytes, matching the JavaScript string length|||8 byte, bằng đúng với độ dài chuỗi JavaScript', '9 bytes, one more than the character count|||9 byte, nhiều hơn số ký tự đúng một byte', '16 bytes, using two bytes for each character|||16 byte, mỗi ký tự đều tốn hai byte bộ nhớ', 'Varies by operating system and locale setup|||Thay đổi tuỳ theo hệ điều hành và vùng miền'],
            correctIndex: 1,
            explanation: 'In UTF-8, ASCII characters take 1 byte each, while accented Vietnamese letters take 2 or 3 bytes. In `"Xin chào"`, the 7 ASCII characters (including the space) take 1 byte each and `à` takes 2 bytes (`c3 a0`), totaling 9 bytes. It is not 8 because `str.length` counts UTF-16 code units rather than UTF-8 bytes, not 16 because UTF-8 is variable-width (1–4 bytes) rather than fixed 2-byte, and UTF-8 encoding is identical across operating systems.|||Trong UTF-8, mỗi ký tự ASCII tốn 1 byte, còn chữ tiếng Việt có dấu tốn 2 hoặc 3 byte. Với `"Xin chào"`, 7 ký tự ASCII (tính cả dấu cách) chiếm 7 byte và chữ `à` chiếm 2 byte (`c3 a0`), tổng là 9 byte. Không phải 8 vì `str.length` đếm đơn vị UTF-16 chứ không đếm byte UTF-8, không phải 16 vì UTF-8 có độ dài linh hoạt 1–4 byte chứ không cố định 2 byte, và chuẩn UTF-8 giống nhau trên mọi hệ điều hành.',
            points: 1,
          },
          {
            question: 'Reading a 348 MB file: readFileSync peaked at 395 MB RAM. What did createReadStream peak at?|||Đọc file 348 MB: readFileSync đạt đỉnh 395 MB RAM. Còn createReadStream đạt đỉnh bao nhiêu?',
            options: [
              'Around 120 MB, about a third of the sync peak|||Khoảng 120 MB, bằng gần một phần ba bản sync',
              'Around 395 MB, matching the full sync RAM usage|||Khoảng 395 MB, ngang bằng mức RAM của bản sync',
              'Around 700 MB, adding overhead from stream buffers|||Khoảng 700 MB, tốn thêm RAM cho vùng đệm stream',
              'Nearly 0 MB, bypassing RAM to read from disk|||Gần 0 MB, đọc thẳng từ đĩa mà không tốn RAM',
            ],
            correctIndex: 0,
            explanation: 'In the experiment, `createReadStream()` peaked at 120 MB RAM and also finished faster because it processed ~64 KB chunks as they arrived instead of loading all 348 MB at once. It does not match 395 MB because processed chunks are discarded instead of keeping the whole file in memory. Streams do not double RAM to 700 MB, nor do they use 0 MB—the Node process and its chunk buffers still occupy memory.|||Trong thí nghiệm, `createReadStream()` đạt đỉnh 120 MB RAM và còn xong sớm hơn vì xử lý từng mẩu khoảng 64 KB ngay khi tới thay vì nạp hết 348 MB một lúc. Nó không tốn 395 MB vì mỗi mẩu xử lý xong đều được bỏ đi chứ không giữ cả tệp trong RAM. Stream không làm bộ nhớ phình lên 700 MB, và cũng không thể là 0 MB vì bản thân tiến trình Node cùng vùng đệm mẩu vẫn cần RAM.',
            points: 1,
          },
          {
            question: 'Why prefer pipeline() over a.pipe(b).pipe(c)?|||Vì sao nên dùng pipeline() thay cho a.pipe(b).pipe(c)?',
            options: [
              'Using `.pipe()` skips backpressure so fast sources can overflow memory|||Dùng `.pipe()` bỏ qua backpressure khiến nguồn đọc nhanh làm tràn RAM',
              'Using `pipeline()` forwards errors and destroys streams on failure|||Dùng `pipeline()` chuyển lỗi đi và huỷ sạch các stream khi có lỗi',
              'Using `.pipe()` fails when chaining Transform streams like gzip|||Dùng `.pipe()` không nối được các stream Transform như nén gzip',
              'Using `pipeline()` runs each stream stage on a separate worker thread|||Dùng `pipeline()` chạy từng chặng stream trên một luồng xử lý riêng',
            ],
            correctIndex: 1,
            explanation: '`pipeline()` forwards errors from any stage to one place and destroys every stream in the chain on failure, preventing leaked file descriptors (`EMFILE`) that `.pipe()` leaves open when a write fails. `.pipe()` does handle backpressure and can chain Transform streams like gzip, while `pipeline()` still runs on Node\'s event loop rather than spawning worker threads for each stage.|||`pipeline()` gom lỗi từ mọi chặng về một chỗ và huỷ toàn bộ chuỗi stream khi có lỗi, tránh rò rỉ file descriptor (dẫn tới `EMFILE`) như `.pipe()` vốn để stream đọc mở khi bên ghi hỏng. `.pipe()` vẫn có backpressure và nối được Transform như gzip, còn `pipeline()` vẫn chạy trên event loop chứ không tách từng chặng ra luồng xử lý riêng.',
            points: 1,
          },
          {
            question: 'What is backpressure?|||Backpressure là gì?',
            options: [
              'An error event fired when a writable stream closes before the source|||Sự kiện lỗi phát ra khi stream ghi đóng trước bên nguồn đọc',
              'The signal that pauses a fast source when the destination buffer is full|||Cơ chế tạm dừng bên nguồn đọc nhanh khi vùng đệm bên nhận đã đầy',
              'Automatic chunk compression used before writing to a slow socket|||Cơ chế tự động nén từng mẩu dữ liệu trước khi ghi ra mạng chậm',
              'A built-in retry loop that resends failed chunks until writes pass|||Vòng lặp tự động thử ghi lại các mẩu hỏng cho tới khi xong',
            ],
            correctIndex: 1,
            explanation: 'Backpressure coordinates a fast producer with a slow consumer: when the destination buffer reaches its `highWaterMark`, `write()` returns `false` and the source pauses until `\'drain\'` fires, keeping memory bounded. It is not an early-close error, does not compress chunks, and is not a retry loop for failed writes; `pipeline()` handles it automatically.|||Backpressure điều phối bên đọc nhanh với bên ghi chậm: khi vùng đệm bên nhận chạm ngưỡng `highWaterMark`, `write()` trả về `false` để bên nguồn tạm dừng cho tới khi sự kiện `\'drain\'` phát ra, giữ bộ nhớ không phình to. Nó không phải lỗi đóng stream sớm, không tự nén dữ liệu, và cũng không phải vòng lặp thử ghi lại mẩu lỗi; `pipeline()` xử lý sẵn cơ chế này.',
            points: 1,
          },
          {
            question: 'An EventEmitter emits "error" with no listener attached. What happens?|||Một EventEmitter phát sự kiện "error" mà không có listener nào. Chuyện gì xảy ra?',
            options: [
              'The event is silently ignored like any other unlistened event|||Sự kiện bị bỏ qua âm thầm giống như mọi sự kiện thường khác',
              'Node logs a warning to stderr and continues serving other requests|||Node in một cảnh báo ra stderr rồi vẫn tiếp tục chạy bình thường',
              'Node throws an uncaught exception that can terminate the process|||Node ném ngoại lệ không được bắt và có thể làm sập tiến trình',
              'The emitter queues the event until a listener is later attached|||Emitter xếp sự kiện vào hàng đợi chờ có listener đăng ký sau',
            ],
            correctIndex: 2,
            explanation: '`\'error\'` is a special event in `EventEmitter`: emitting it with no listener causes Node to throw synchronously, which crashes the process if nothing catches it (such as a surrounding `try/catch` or a process-level handler). Attaching a listener with `.on(\'error\', ...)` handles it safely. Unlike regular events with no listeners, `\'error\'` is not silently ignored and does not merely log a warning to stderr. An `EventEmitter` is also not a message queue: `emit()` runs synchronously and does not buffer events for listeners attached later.|||`\'error\'` là sự kiện đặc biệt trong `EventEmitter`: phát ra mà không có listener thì Node ném lỗi đồng bộ, khiến tiến trình sập nếu không bị bắt lại (như bằng `try/catch` bọc lời gọi `emit()` hoặc handler cấp tiến trình). Để xử lý an toàn, hãy gắn listener bằng `.on(\'error\', ...)`. Khác với sự kiện thường vốn bị bỏ qua khi không ai nghe, `\'error\'` không bị lờ đi và cũng không chỉ in cảnh báo ra stderr. `EventEmitter` cũng không phải hàng đợi tin nhắn: `emit()` chạy đồng bộ và không giữ sự kiện cho listener đăng ký sau.',
            points: 1,
          },
          {
            question: 'In a raw http server, why must you collect req "data" events?|||Trong server http thuần, vì sao phải gom các sự kiện "data" của req?',
            options: [
              '`req` is a readable stream whose request body arrives in separate chunks|||`req` là một stream đọc nên phần thân request đến theo từng mẩu riêng',
              '`req` delivers each JSON key and value inside its own `data` event|||`req` gửi từng cặp khoá giá trị JSON qua từng sự kiện `data`',
              '`req.body` stays empty until a `data` listener triggers JSON parsing|||`req.body` vẫn rỗng cho tới khi listener `data` gọi parse JSON',
              '`req` emits encrypted chunks that your handler must decode first|||`req` phát từng mẩu bị mã hoá mà handler phải tự giải mã trước',
            ],
            correctIndex: 0,
            explanation: 'In Node\'s raw `http` module, `req` is a Readable stream, so the request body arrives in chunks via `data` events until `end` fires, after which you concatenate and parse it (wrapping `JSON.parse` in `try/catch`). `data` events emit raw byte chunks rather than individual JSON fields, raw `http` does not provide a built-in `req.body` (middleware like Express adds that), and chunks are not encrypted by Node.|||Trong module `http` thuần của Node, `req` là một Readable stream nên body của request tới theo từng mẩu qua sự kiện `data` cho tới khi `end` phát ra, rồi bạn mới nối lại và parse (nhớ bọc `JSON.parse` trong `try/catch`). Sự kiện `data` trả về các mẩu byte thô chứ không tách từng khoá JSON, `http` thuần không tạo sẵn `req.body` (framework như Express mới thêm vào), và các mẩu này không bị Node mã hoá.',
            points: 1,
          },
        ],
      },
    },
  ],
};
