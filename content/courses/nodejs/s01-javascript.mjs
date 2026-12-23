/**
 * Node.js — Chương 1: JavaScript nền tảng cho backend.
 * MỌI output trong bài đều lấy từ việc chạy thật trên Node v22.21.0.
 * Nhắc: backtick trong nội dung = &#96; ; mọi `${` trong code mẫu = \${ .
 */
import G011 from './giang/node-01-1.mjs';

import G012 from './giang/node-01-2.mjs';
import G013 from './giang/node-01-3.mjs';
import G014 from './giang/node-01-4.mjs';
import G015 from './giang/node-01-5.mjs';
const REF = '?ref=%2Fcourses%2Fnodejs%2Flearn&reflabel=Node.js';

export default {
  title: 'Chapter 1 — The JavaScript a backend developer needs|||Chương 1 — JavaScript nền tảng cho backend',
  description: 'Đúng những phần JavaScript mà code backend dùng hằng ngày: phạm vi biến, closure, this, tham chiếu, bất đồng bộ và module.',
  lessons: [
    /* ─────────────────────────── 1.1 ─────────────────────────── */
    {
      title: '1.1 — Variables & scope: var, let, const|||1.1 — Biến & phạm vi: var, let, const',
      slug: 'nodejs-1-1-bien-pham-vi',
      type: 'VIDEO',
      description: 'Vì sao var bị khai tử trong code hiện đại, TDZ là gì, và const KHÔNG có nghĩa là bất biến.',
      content: `${G011}

<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1</span>
<h2>Variables &amp; scope</h2>
<p class="lead">Three ways to declare a variable, but modern backend code uses two. Understanding <em>why</em> <code>var</code> was retired is not history trivia — the bug it causes shows up the first time you put a database call inside a loop.</p>

<h3>The classic loop trap</h3>
<p>Run this and predict the output before you look:</p>
<pre><code class="language-javascript"><span class="tok-keyword">for</span> (<span class="tok-keyword">var</span> i = <span class="tok-number">0</span>; i &lt; <span class="tok-number">3</span>; i++) { <span class="tok-function">setTimeout</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'var  i ='</span>, i), <span class="tok-number">0</span>); }
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> j = <span class="tok-number">0</span>; j &lt; <span class="tok-number">3</span>; j++) { <span class="tok-function">setTimeout</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'let  j ='</span>, j), <span class="tok-number">0</span>); }</code></pre>
<div class="out">var  i = 3
var  i = 3
var  i = 3
let  j = 0
let  j = 1
let  j = 2</div>
<p>With <code>var</code> there is <strong>one single variable</strong> shared by all three callbacks. By the time the callbacks run, the loop has finished and <code>i</code> is 3 — so all three print 3. With <code>let</code>, each iteration gets its <strong>own binding</strong>, which is what you almost always mean.</p>
<div class="pitfall">This is not an academic example. Replace <code>setTimeout</code> with "save this row to the database" and you get three writes that all reference the last item of the list. It is one of the most common bugs in beginner Node code, and it is silent — nothing crashes, the data is just wrong.</div>

<h3>Hoisting and the Temporal Dead Zone</h3>
<p><code>var</code> declarations are hoisted and pre-initialised to <code>undefined</code>. <code>let</code> and <code>const</code> are hoisted too, but stay in a <strong>Temporal Dead Zone</strong> (TDZ) until the declaration line runs — touching them there throws:</p>
<pre><code class="language-javascript"><span class="tok-function">console.log</span>(<span class="tok-string">'var before declaration:'</span>, <span class="tok-keyword">typeof</span> a, a);
<span class="tok-keyword">var</span> a = <span class="tok-number">1</span>;

<span class="tok-keyword">try</span> { <span class="tok-function">console.log</span>(b); <span class="tok-keyword">let</span> b = <span class="tok-number">2</span>; }
<span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'let before declaration:'</span>, e.constructor.name + <span class="tok-string">':'</span>, e.message); }</code></pre>
<div class="out">var before declaration: undefined undefined
let before declaration: ReferenceError: Cannot access 'b' before initialization</div>
<p>The TDZ error is a <em>feature</em>: it turns "I used this variable before I defined it" from a silent <code>undefined</code> into a loud crash pointing at the exact line.</p>

<h3>const does not mean immutable</h3>
<p>This trips up almost everyone. <code>const</code> freezes the <strong>binding</strong>, not the value. You cannot reassign the variable, but you can still mutate the object it points to:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> user = { name: <span class="tok-string">'An'</span> };
user.name = <span class="tok-string">'Bình'</span>;                <span class="tok-comment">// allowed — we mutated the object</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'mutate property:'</span>, user);

<span class="tok-keyword">try</span> { user = {}; }                <span class="tok-comment">// NOT allowed — reassigning the binding</span>
<span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'reassign  :'</span>, e.constructor.name + <span class="tok-string">':'</span>, e.message); }

<span class="tok-keyword">const</span> frozen = Object.<span class="tok-function">freeze</span>({ name: <span class="tok-string">'An'</span> });
frozen.name = <span class="tok-string">'Bình'</span>;              <span class="tok-comment">// silently ignored (non-strict)</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'after freeze:'</span>, frozen);</code></pre>
<div class="out">mutate property: { name: 'Bình' }
reassign  : TypeError: Assignment to constant variable.
after freeze: { name: 'An' }</div>
<div class="callout warn"><code>Object.freeze</code> is <strong>shallow</strong> — it protects the top level only. <code>Object.freeze({a:{b:1}})</code> still lets you change <code>a.b</code>. And in non-strict code the failed write is silent, which is worse than an error.</div>

<h3>The rule to follow</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">const by default</span><span class="v">Start every declaration as const. It documents "this never gets reassigned" for the next reader — usually you, in three months.</span></div>
  <div class="kv"><span class="k">let when you must</span><span class="v">Counters, accumulators, values assigned inside an if/else.</span></div>
  <div class="kv"><span class="k">var never</span><span class="v">There is no case in new code where var is the right answer.</span></div>
</div>
<div class="note-ct">Every service file on this site declares with <code>const</code> first; ESLint is configured to flag a <code>let</code> that is never reassigned. It sounds pedantic until you are reading an unfamiliar 300-line file and can tell at a glance which values move and which don't.</div>
<h3>Which declaration to reach for, in order</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">const by default</span><span class="lz-d">It says the name will not be repointed. Most variables never are, and the reader gets that guarantee for free.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">let only when you reassign</span><span class="lz-d">A loop counter, an accumulator. The editor tells you — assigning to a <code>const</code> is an immediate error.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Never var in new code</span><span class="lz-d">It ignores block scope, so a <code>var</code> inside an <code>if</code> leaks to the whole function. It is also the mechanism behind the classic loop trap above.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">const does not freeze the value</span><span class="lz-d"><code>const a = []</code> then <code>a.push(1)</code> is legal. The name is locked; the object it points at is not.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-318" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 318 — JavaScript Foundations for Node.js</span><span class="lc-sub">Practise scope, closures and async on 10 graded exercises.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-1-3-suy-luan-kieu" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Next in the TypeScript course — 1.3: type inference</span><span class="lc-sub">Same: let can be reassigned, const cannot. Different: in TypeScript that difference also changes the TYPE — let x = "STUDENT" is a string, const x = "STUDENT" is exactly "STUDENT" — and object properties widen even under const, which is a classic compile error.</span></span>
  <span class="lc-cta">OPEN TYPESCRIPT LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Reproduce the classic loop trap: write a <code>for</code> loop with <code>var i</code> that schedules three <code>setTimeout</code> callbacks printing <code>i</code>, see them all print the final value, then fix it by switching to <code>let</code>.</li>
<li>Trigger the Temporal Dead Zone: reference a <code>let</code> variable one line before its declaration and read the exact <code>ReferenceError</code>.</li>
<li>Prove <code>const</code> is not immutable: declare <code>const o = {}</code>, then successfully do <code>o.x = 1</code>, and explain why that is allowed.</li>
</ol>
<p><strong>Done when:</strong> you have seen the var-loop bug and its let fix, hit a TDZ error on purpose, and mutated a const object.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">var</span><span class="v">Function-scoped, hoisted declaration — avoided in modern code.</span></div>
  <div class="kv"><span class="k">let</span><span class="v">Block-scoped, reassignable declaration.</span></div>
  <div class="kv"><span class="k">const</span><span class="v">Block-scoped, non-reassignable binding — the value can still be mutated.</span></div>
  <div class="kv"><span class="k">Scope</span><span class="v">The region of code where a name is visible; block vs function scope.</span></div>
  <div class="kv"><span class="k">Hoisting</span><span class="v">Declarations being moved to the top of their scope at parse time.</span></div>
  <div class="kv"><span class="k">Temporal Dead Zone</span><span class="v">The gap where a let/const name exists but cannot be used yet.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Prefer const by default, let when you must reassign, and never var in new code.</li><li>var is function-scoped and hoisted, which causes the classic loop-closure trap; let fixes it.</li><li>let and const are block-scoped and sit in a Temporal Dead Zone until their declaration runs.</li><li>const stops reassignment, not mutation — a const object or array can still change inside.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1</span>
<h2>Biến &amp; phạm vi</h2>
<p class="lead">Có ba cách khai báo biến, nhưng code backend hiện đại chỉ dùng hai. Hiểu <em>vì sao</em> <code>var</code> bị khai tử không phải chuyện lịch sử cho vui — con bug nó gây ra sẽ xuất hiện ngay lần đầu bạn đặt một lệnh gọi cơ sở dữ liệu vào trong vòng lặp.</p>

<h3>Cái bẫy kinh điển trong vòng lặp</h3>
<p>Chạy đoạn này và tự đoán kết quả trước khi nhìn xuống:</p>
<pre><code class="language-javascript"><span class="tok-keyword">for</span> (<span class="tok-keyword">var</span> i = <span class="tok-number">0</span>; i &lt; <span class="tok-number">3</span>; i++) { <span class="tok-function">setTimeout</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'var  i ='</span>, i), <span class="tok-number">0</span>); }
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> j = <span class="tok-number">0</span>; j &lt; <span class="tok-number">3</span>; j++) { <span class="tok-function">setTimeout</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'let  j ='</span>, j), <span class="tok-number">0</span>); }</code></pre>
<div class="out">var  i = 3
var  i = 3
var  i = 3
let  j = 0
let  j = 1
let  j = 2</div>
<p>Với <code>var</code>, cả ba callback dùng chung <strong>một biến duy nhất</strong>. Tới lúc callback chạy thì vòng lặp đã xong và <code>i</code> bằng 3 — nên cả ba đều in 3. Với <code>let</code>, mỗi vòng lặp có <strong>ràng buộc riêng</strong>, và đó gần như luôn là ý bạn muốn.</p>
<div class="pitfall">Đây không phải ví dụ lý thuyết. Thay <code>setTimeout</code> bằng "lưu bản ghi này xuống cơ sở dữ liệu", bạn được ba lần ghi mà cả ba đều trỏ vào phần tử CUỐI của danh sách. Đó là một trong những bug phổ biến nhất của người mới viết Node, và nó <em>im lặng</em> — không có gì sập, chỉ là dữ liệu sai.</div>

<h3>Hoisting và Vùng chết tạm thời (TDZ)</h3>
<p>Khai báo bằng <code>var</code> được kéo lên đầu và gán sẵn <code>undefined</code>. <code>let</code> và <code>const</code> cũng được kéo lên, nhưng nằm trong <strong>Vùng chết tạm thời</strong> (Temporal Dead Zone) cho tới khi dòng khai báo thực sự chạy — chạm vào đó là ném lỗi:</p>
<pre><code class="language-javascript"><span class="tok-function">console.log</span>(<span class="tok-string">'var trước khai báo:'</span>, <span class="tok-keyword">typeof</span> a, a);
<span class="tok-keyword">var</span> a = <span class="tok-number">1</span>;

<span class="tok-keyword">try</span> { <span class="tok-function">console.log</span>(b); <span class="tok-keyword">let</span> b = <span class="tok-number">2</span>; }
<span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'let trước khai báo:'</span>, e.constructor.name + <span class="tok-string">':'</span>, e.message); }</code></pre>
<div class="out">var trước khai báo: undefined undefined
let trước khai báo: ReferenceError: Cannot access 'b' before initialization</div>
<p>Lỗi TDZ thực ra là một <em>tính năng</em>: nó biến chuyện "tôi lỡ dùng biến trước khi định nghĩa" từ một giá trị <code>undefined</code> âm thầm thành một tiếng nổ to, chỉ thẳng vào đúng dòng gây lỗi.</p>

<h3>const KHÔNG có nghĩa là bất biến</h3>
<p>Chỗ này gần như ai cũng vấp. <code>const</code> khoá cái <strong>ràng buộc</strong>, không khoá giá trị. Bạn không gán lại biến được, nhưng vẫn sửa được nội dung object mà nó trỏ tới:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> user = { name: <span class="tok-string">'An'</span> };
user.name = <span class="tok-string">'Bình'</span>;                <span class="tok-comment">// được — ta sửa nội dung object</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'sửa thuộc tính:'</span>, user);

<span class="tok-keyword">try</span> { user = {}; }                <span class="tok-comment">// KHÔNG được — gán lại ràng buộc</span>
<span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'gán lại  :'</span>, e.constructor.name + <span class="tok-string">':'</span>, e.message); }

<span class="tok-keyword">const</span> frozen = Object.<span class="tok-function">freeze</span>({ name: <span class="tok-string">'An'</span> });
frozen.name = <span class="tok-string">'Bình'</span>;              <span class="tok-comment">// bị bỏ qua âm thầm (không strict)</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'sau freeze:'</span>, frozen);</code></pre>
<div class="out">sửa thuộc tính: { name: 'Bình' }
gán lại  : TypeError: Assignment to constant variable.
sau freeze: { name: 'An' }</div>
<div class="callout warn"><code>Object.freeze</code> chỉ đóng băng <strong>một tầng</strong> — nó bảo vệ tầng ngoài cùng thôi. <code>Object.freeze({a:{b:1}})</code> vẫn cho bạn đổi <code>a.b</code>. Và ở chế độ không strict, lần ghi thất bại đó im lặng — còn tệ hơn cả báo lỗi.</div>

<h3>Nguyên tắc nên theo</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mặc định const</span><span class="v">Cứ khai báo bằng const trước. Nó nói với người đọc sau — thường là chính bạn ba tháng nữa — rằng "giá trị này không bị gán lại".</span></div>
  <div class="kv"><span class="k">let khi buộc phải</span><span class="v">Biến đếm, biến tích luỹ, giá trị được gán bên trong if/else.</span></div>
  <div class="kv"><span class="k">var thì không bao giờ</span><span class="v">Trong code mới, không có tình huống nào var là câu trả lời đúng.</span></div>
</div>
<div class="note-ct">Mọi file service của website này đều khai báo <code>const</code> trước; ESLint được cấu hình để cảnh báo khi một <code>let</code> chẳng bao giờ bị gán lại. Nghe có vẻ khó tính, cho tới lúc bạn phải đọc một file 300 dòng chưa từng thấy và muốn liếc một cái là biết giá trị nào thay đổi, giá trị nào không.</div>
<h3>Nên với tay tới khai báo nào, theo thứ tự</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">const theo mặc định</span><span class="lz-d">Nó nói rằng cái tên này sẽ không bị trỏ lại. Phần lớn biến chẳng bao giờ bị trỏ lại, và người đọc nhận được bảo đảm đó miễn phí.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">let chỉ khi bạn gán lại</span><span class="lz-d">Một biến đếm vòng lặp, một biến cộng dồn. Trình soạn thảo sẽ nhắc bạn — gán vào một <code>const</code> là lỗi ngay lập tức.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đừng bao giờ dùng var trong mã mới</span><span class="lz-d">Nó bỏ qua phạm vi khối, nên một <code>var</code> trong một <code>if</code> rò ra cả hàm. Nó cũng là cơ chế đứng sau cái bẫy vòng lặp kinh điển ở trên.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">const KHÔNG đóng băng giá trị</span><span class="lz-d"><code>const a = []</code> rồi <code>a.push(1)</code> là hợp lệ. Cái tên bị khoá; còn object nó trỏ tới thì không.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-318" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 318 — Nền tảng JavaScript cho Node.js</span><span class="lc-sub">Luyện phạm vi biến, closure và bất đồng bộ qua 10 bài tập có chấm.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-1-3-suy-luan-kieu" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học tiếp ở khoá TypeScript — 1.3: suy luận kiểu</span><span class="lc-sub">Giống: let gán lại được, const thì không. Khác: trong TypeScript khác biệt đó đổi luôn KIỂU — let x = "STUDENT" là string, const x = "STUDENT" đúng là "STUDENT" — và thuộc tính object vẫn bị nới kiểu dù khai const, một lỗi biên dịch kinh điển.</span></span>
  <span class="lc-cta">MỞ BÀI TYPESCRIPT →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tái hiện cái bẫy vòng lặp kinh điển: viết một vòng <code>for</code> với <code>var i</code> lên lịch ba callback <code>setTimeout</code> in <code>i</code>, thấy cả ba in ra giá trị cuối, rồi sửa bằng cách đổi sang <code>let</code>.</li>
<li>Kích hoạt Temporal Dead Zone: tham chiếu một biến <code>let</code> một dòng trước khai báo và đọc đúng <code>ReferenceError</code>.</li>
<li>Chứng minh <code>const</code> không bất biến: khai <code>const o = {}</code>, rồi làm được <code>o.x = 1</code>, và giải thích vì sao được phép.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã thấy bug vòng lặp var và bản sửa bằng let, cố ý gặp lỗi TDZ, và sửa được một object const.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">var</span><span class="v">Khai báo phạm vi hàm, bị hoisting — tránh dùng trong code hiện đại.</span></div>
  <div class="kv"><span class="k">let</span><span class="v">Khai báo phạm vi khối, gán lại được.</span></div>
  <div class="kv"><span class="k">const</span><span class="v">Ràng buộc phạm vi khối, không gán lại được — nhưng giá trị vẫn sửa được.</span></div>
  <div class="kv"><span class="k">Phạm vi (scope)</span><span class="v">Vùng code một tên nhìn thấy được; khối vs hàm.</span></div>
  <div class="kv"><span class="k">Hoisting</span><span class="v">Khai báo bị đưa lên đầu phạm vi lúc phân tích cú pháp.</span></div>
  <div class="kv"><span class="k">Temporal Dead Zone</span><span class="v">Khoảng mà tên let/const đã tồn tại nhưng chưa dùng được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Mặc định dùng const, dùng let khi phải gán lại, và không bao giờ var trong code mới.</li><li>var phạm vi hàm và bị hoisting, gây bẫy closure trong vòng lặp; let sửa được.</li><li>let và const phạm vi khối và nằm trong Temporal Dead Zone tới khi khai báo chạy.</li><li>const chặn gán lại, không chặn sửa — object hay mảng const vẫn đổi bên trong được.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 1.2 ─────────────────────────── */
    {
      title: '1.2 — Functions, closures and this|||1.2 — Hàm, closure và this',
      slug: 'nodejs-1-2-ham-closure-this',
      type: 'VIDEO',
      description: 'Closure là gì và vì sao backend dùng nó khắp nơi; this khác nhau ra sao giữa hàm thường và arrow.',
      content: `${G012}

<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2</span>
<h2>Functions, closures and <code>this</code></h2>
<p class="lead">A closure is a function that remembers the variables around it, even after the code that created them has finished. That one sentence explains database connection pools, rate limiters, caches and middleware factories — all of which you will write later in this course.</p>

<h3>Closure: private state without a class</h3>
<pre><code class="language-javascript"><span class="tok-keyword">function</span> <span class="tok-function">createCounter</span>() {
  <span class="tok-keyword">let</span> count = <span class="tok-number">0</span>;              <span class="tok-comment">// private — nothing outside can touch it</span>
  <span class="tok-keyword">return</span> <span class="tok-keyword">function</span> () { count++; <span class="tok-keyword">return</span> count; };
}
<span class="tok-keyword">const</span> a = <span class="tok-function">createCounter</span>();
<span class="tok-keyword">const</span> b = <span class="tok-function">createCounter</span>();
<span class="tok-function">console.log</span>(<span class="tok-function">a</span>(), <span class="tok-function">a</span>(), <span class="tok-function">a</span>());
<span class="tok-function">console.log</span>(<span class="tok-function">b</span>());
<span class="tok-function">console.log</span>(<span class="tok-string">'is count visible outside?'</span>, <span class="tok-keyword">typeof</span> count);</code></pre>
<div class="out">1 2 3
1
is count visible outside? undefined</div>
<p>Two things to notice. First, <code>a</code> and <code>b</code> have <strong>separate</strong> counters — each call to <code>createCounter</code> creates a fresh scope. Second, <code>count</code> is genuinely unreachable from outside; this is real encapsulation, no class needed.</p>
<div class="callout ok">This shape — a factory function returning a function that closes over configuration — is the single most common pattern in Express. Every middleware you write will look like <code>function requireRole(role) { return (req, res, next) =&gt; { … } }</code>. That inner arrow closes over <code>role</code>.</div>

<h3><code>this</code>: the part everyone gets wrong</h3>
<p>In a regular function, <code>this</code> depends on <strong>how the function is called</strong>, not where it was written. In an arrow function, <code>this</code> is taken from the surrounding scope at definition time and can never be changed:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> service = {
  name: <span class="tok-string">'NotesAPI'</span>,
  greetNormal: <span class="tok-keyword">function</span> () { <span class="tok-keyword">return</span> <span class="tok-string">'Hello from '</span> + <span class="tok-keyword">this</span>.name; },
  greetArrow: () =&gt; <span class="tok-string">'Hello from '</span> + <span class="tok-keyword">this</span>.name,
};
<span class="tok-function">console.log</span>(service.<span class="tok-function">greetNormal</span>());
<span class="tok-function">console.log</span>(service.<span class="tok-function">greetArrow</span>());

<span class="tok-keyword">const</span> detached = service.greetNormal;   <span class="tok-comment">// pulled off the object</span>
<span class="tok-function">console.log</span>(<span class="tok-function">detached</span>());
<span class="tok-function">console.log</span>(<span class="tok-string">'rebound with bind:'</span>, detached.<span class="tok-function">bind</span>(service)());</code></pre>
<div class="out">Hello from NotesAPI
Hello from undefined
Hello from undefined
rebound with bind: Hello from NotesAPI</div>
<p>The third line is the dangerous one: pulling a method off its object <strong>silently</strong> loses <code>this</code>. In a CommonJS file (non-strict) <code>this</code> falls back to the global object, so you get <code>undefined</code> instead of a crash. In an ES module, which is always strict, the same code throws:</p>
<pre><code class="language-javascript"><span class="tok-comment">// same code, but in a .mjs file (ES module = always strict)</span>
<span class="tok-keyword">const</span> detached = service.greetNormal;
<span class="tok-function">detached</span>();</code></pre>
<div class="out">TypeError: Cannot read properties of undefined (reading 'name')</div>
<div class="pitfall">This bites when you pass a method as a callback: <code>app.get('/notes', controller.list)</code> loses <code>this</code> inside <code>list</code>. Fixes, in order of preference: (1) don't use <code>this</code> — export plain functions; (2) <code>controller.list.bind(controller)</code>; (3) wrap it: <code>(req, res) =&gt; controller.list(req, res)</code>.</div>

<h3>When to use which</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Arrow function</span><span class="v">Callbacks, array methods, middleware bodies, anything where you want the surrounding this. This is your default.</span></div>
  <div class="kv"><span class="k">Regular function</span><span class="v">Object methods that need this, and constructors/prototypes. Arrows cannot be used as constructors.</span></div>
  <div class="kv"><span class="k">Honest advice</span><span class="v">Most modern Node code avoids <code>this</code> almost entirely — plain exported functions plus closures are simpler to test and impossible to unbind.</span></div>
</div>
<div class="note-ct">The service layer of this site is written as plain exported async functions, deliberately: <code>export async function shareNote(noteId, userId)</code>. No <code>this</code>, so it can be called from an Express route, a Socket.IO handler or a background job with no binding ceremony.</div>
<h3>What decides the value of this</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">An arrow function has no this of its own</span><span class="lz-d">It takes the one from where it was <em>written</em>. That is why an arrow passed to <code>setTimeout</code> still sees the surrounding object.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">A function expression takes it from the call</span><span class="lz-d"><code>obj.method()</code> gives <code>this = obj</code>; <code>const f = obj.method; f()</code> gives <code>undefined</code> in strict mode. Same function, different receiver.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">call, apply and bind set it explicitly</span><span class="lz-d"><code>bind</code> returns a new function with <code>this</code> fixed — useful, and it creates a new identity every call, which matters for listeners.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">A closure is the other half</span><span class="lz-d">A function keeps the variables it was created with, whatever <code>this</code> ends up being. The two mechanisms are independent and get confused constantly.</span></div>
</div>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MDN — this</span><span class="lc-sub">Every binding rule, in the order the language applies them.</span></span>
</a>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Closures" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">MDN — Closures</span><span class="lc-sub">The mechanism behind private state, and the loop trap from lesson 1.1.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-3-2-callback" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Closures with types — TypeScript 3.2: Function types &amp; callbacks</span><span class="lc-sub">Same: a factory returns a function that remembers its configuration (createCounter here, maxSeats(limit) there) — the shape of requireRole(role). Different: the factory has a return type (Rule), so a callback with the wrong parameters or return is refused before it runs (TS2322), and .map(parseInt) compiles yet returns [7, NaN, 0, 3].</span></span>
  <span class="lc-cta">OPEN TYPESCRIPT LESSON →</span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write a <code>makeCounter()</code> that returns an increment function; call it twice to get two independent counters, proving each closure holds its own private state.</li>
<li>Define an object with a method that uses <code>this</code>, then pass that method as a bare callback (e.g. to <code>setTimeout</code>) and watch <code>this</code> become undefined/global; fix it with an arrow or <code>bind</code>.</li>
<li>Write the same logic once as a regular function and once as an arrow, and show how <code>this</code> differs between them.</li>
</ol>
<p><strong>Done when:</strong> you have two independent closures and have broken then fixed a lost-this bug.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Function</span><span class="v">A reusable block of logic; first-class value in JavaScript.</span></div>
  <div class="kv"><span class="k">Closure</span><span class="v">A function that remembers variables from where it was defined.</span></div>
  <div class="kv"><span class="k">Private state</span><span class="v">Data kept alive by a closure, reachable only through the returned function.</span></div>
  <div class="kv"><span class="k">this</span><span class="v">The call-time receiver; depends on how a function is called, not where it is defined.</span></div>
  <div class="kv"><span class="k">Arrow function</span><span class="v">A function with no own this — it inherits this from the surrounding scope.</span></div>
  <div class="kv"><span class="k">bind / call / apply</span><span class="v">Ways to set this explicitly when calling a regular function.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Closures let a function keep private state from its defining scope — used everywhere on the backend.</li><li>this is decided by how a function is called, which is why bare callbacks lose it.</li><li>Regular functions get their own this; arrow functions inherit the surrounding this.</li><li>Use arrows for callbacks to keep this, and bind/call/apply when you need to set it explicitly.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2</span>
<h2>Hàm, closure và <code>this</code></h2>
<p class="lead">Closure là một hàm nhớ được những biến quanh nó, kể cả khi đoạn code tạo ra chúng đã chạy xong từ lâu. Chỉ một câu đó thôi đã giải thích được connection pool, bộ giới hạn tần suất, cache và các nhà máy sinh middleware — tất cả đều là thứ bạn sẽ tự viết ở phần sau của khoá.</p>

<h3>Closure: trạng thái riêng tư mà không cần class</h3>
<pre><code class="language-javascript"><span class="tok-keyword">function</span> <span class="tok-function">createCounter</span>() {
  <span class="tok-keyword">let</span> count = <span class="tok-number">0</span>;            <span class="tok-comment">// riêng tư — bên ngoài không chạm được</span>
  <span class="tok-keyword">return</span> <span class="tok-keyword">function</span> () { count++; <span class="tok-keyword">return</span> count; };
}
<span class="tok-keyword">const</span> a = <span class="tok-function">createCounter</span>();
<span class="tok-keyword">const</span> b = <span class="tok-function">createCounter</span>();
<span class="tok-function">console.log</span>(<span class="tok-function">a</span>(), <span class="tok-function">a</span>(), <span class="tok-function">a</span>());
<span class="tok-function">console.log</span>(<span class="tok-function">b</span>());
<span class="tok-function">console.log</span>(<span class="tok-string">'count có lộ ra ngoài không?'</span>, <span class="tok-keyword">typeof</span> count);</code></pre>
<div class="out">1 2 3
1
count có lộ ra ngoài không? undefined</div>
<p>Hai điều đáng chú ý. Thứ nhất, <code>a</code> và <code>b</code> có bộ đếm <strong>riêng biệt</strong> — mỗi lần gọi <code>createCounter</code> tạo ra một phạm vi mới toanh. Thứ hai, <code>count</code> thực sự không với tới được từ bên ngoài; đó là đóng gói thật sự, chẳng cần class nào cả.</p>
<div class="callout ok">Hình dạng này — một hàm nhà máy trả về một hàm "ôm" lấy cấu hình — là mẫu phổ biến bậc nhất trong Express. Mọi middleware bạn viết rồi sẽ trông như <code>function requireRole(role) { return (req, res, next) =&gt; { … } }</code>. Cái arrow bên trong đang ôm lấy biến <code>role</code>.</div>

<h3><code>this</code>: chỗ ai cũng hiểu sai</h3>
<p>Trong hàm thường, <code>this</code> phụ thuộc vào <strong>cách hàm được gọi</strong>, không phải nơi hàm được viết. Trong arrow function, <code>this</code> được lấy từ phạm vi bao quanh ngay lúc định nghĩa và không bao giờ đổi được:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> service = {
  name: <span class="tok-string">'NotesAPI'</span>,
  greetNormal: <span class="tok-keyword">function</span> () { <span class="tok-keyword">return</span> <span class="tok-string">'Xin chào từ '</span> + <span class="tok-keyword">this</span>.name; },
  greetArrow: () =&gt; <span class="tok-string">'Xin chào từ '</span> + <span class="tok-keyword">this</span>.name,
};
<span class="tok-function">console.log</span>(service.<span class="tok-function">greetNormal</span>());
<span class="tok-function">console.log</span>(service.<span class="tok-function">greetArrow</span>());

<span class="tok-keyword">const</span> detached = service.greetNormal;   <span class="tok-comment">// tách hàm ra khỏi object</span>
<span class="tok-function">console.log</span>(<span class="tok-function">detached</span>());
<span class="tok-function">console.log</span>(<span class="tok-string">'buộc lại bằng bind:'</span>, detached.<span class="tok-function">bind</span>(service)());</code></pre>
<div class="out">Xin chào từ NotesAPI
Xin chào từ undefined
Xin chào từ undefined
buộc lại bằng bind: Xin chào từ NotesAPI</div>
<p>Dòng thứ ba mới là dòng nguy hiểm: tách một method ra khỏi object sẽ <strong>âm thầm</strong> làm mất <code>this</code>. Trong file CommonJS (không strict), <code>this</code> rơi về đối tượng toàn cục nên bạn nhận <code>undefined</code> thay vì một tiếng nổ. Trong ES module — vốn luôn strict — cùng đoạn code đó ném lỗi:</p>
<pre><code class="language-javascript"><span class="tok-comment">// vẫn code đó, nhưng đặt trong file .mjs (ES module = luôn strict)</span>
<span class="tok-keyword">const</span> detached = service.greetNormal;
<span class="tok-function">detached</span>();</code></pre>
<div class="out">TypeError: Cannot read properties of undefined (reading 'name')</div>
<div class="pitfall">Lỗi này cắn bạn khi truyền một method làm callback: <code>app.get('/notes', controller.list)</code> sẽ làm mất <code>this</code> bên trong <code>list</code>. Cách sửa, xếp theo thứ tự nên dùng: (1) đừng dùng <code>this</code> — cứ export hàm thuần; (2) <code>controller.list.bind(controller)</code>; (3) bọc lại: <code>(req, res) =&gt; controller.list(req, res)</code>.</div>

<h3>Khi nào dùng loại nào</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Arrow function</span><span class="v">Callback, các method của mảng, thân middleware, mọi chỗ bạn muốn giữ this của phạm vi bao ngoài. Đây là lựa chọn mặc định.</span></div>
  <div class="kv"><span class="k">Hàm thường</span><span class="v">Method của object có dùng this, và constructor/prototype. Arrow không dùng làm constructor được.</span></div>
  <div class="kv"><span class="k">Lời khuyên thật lòng</span><span class="v">Phần lớn code Node hiện đại gần như tránh hẳn <code>this</code> — hàm export thuần cộng closure thì dễ test hơn và không thể bị mất ràng buộc.</span></div>
</div>
<div class="note-ct">Tầng service của website này được viết dưới dạng các hàm async export thuần, một cách có chủ đích: <code>export async function shareNote(noteId, userId)</code>. Không có <code>this</code>, nên nó gọi được từ route Express, từ handler Socket.IO hay từ một job chạy nền mà chẳng cần nghi thức bind nào.</div>
<h3>Cái gì quyết định giá trị của this</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Một arrow function không có this của riêng nó</span><span class="lz-d">Nó lấy cái this từ nơi nó được <em>viết ra</em>. Đó là lý do một arrow truyền vào <code>setTimeout</code> vẫn nhìn thấy object bao quanh.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Một function expression lấy this từ chỗ GỌI</span><span class="lz-d"><code>obj.method()</code> cho <code>this = obj</code>; còn <code>const f = obj.method; f()</code> cho <code>undefined</code> ở chế độ nghiêm ngặt. Cùng một hàm, khác bên nhận.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">call, apply và bind đặt nó tường minh</span><span class="lz-d"><code>bind</code> trả về một hàm MỚI với <code>this</code> đã cố định — tiện, và nó tạo một danh tính mới ở mỗi lần gọi, điều đó có ý nghĩa với các listener.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Closure là nửa còn lại</span><span class="lz-d">Một hàm giữ lại những biến mà nó được tạo ra cùng, bất kể <code>this</code> rốt cuộc là gì. Hai cơ chế này độc lập với nhau và bị nhầm lẫn liên tục.</span></div>
</div>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MDN — this</span><span class="lc-sub">Mọi luật gán this, theo đúng thứ tự ngôn ngữ áp dụng chúng.</span></span>
</a>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Closures" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">MDN — Closure</span><span class="lc-sub">Cơ chế đứng sau trạng thái riêng tư, và cái bẫy vòng lặp ở bài 1.1.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-3-2-callback" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Closure có kiểu — TypeScript 3.2: Kiểu hàm &amp; callback</span><span class="lc-sub">Giống: factory trả về một hàm nhớ cấu hình (createCounter ở đây, maxSeats(limit) bên kia) — đúng hình dạng requireRole(role). Khác: factory có kiểu trả về (Rule), nên callback sai tham số hay sai kiểu trả về bị từ chối trước khi chạy (TS2322), và .map(parseInt) biên dịch được mà vẫn trả [7, NaN, 0, 3].</span></span>
  <span class="lc-cta">MỞ BÀI TYPESCRIPT →</span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một <code>makeCounter()</code> trả về một hàm tăng; gọi nó hai lần để có hai bộ đếm độc lập, chứng minh mỗi closure giữ trạng thái riêng.</li>
<li>Định nghĩa một object có method dùng <code>this</code>, rồi truyền method đó như một callback trần (ví dụ vào <code>setTimeout</code>) và thấy <code>this</code> thành undefined/global; sửa bằng arrow hoặc <code>bind</code>.</li>
<li>Viết cùng một logic, một lần bằng hàm thường và một lần bằng arrow, và chỉ ra <code>this</code> khác nhau thế nào.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có hai closure độc lập và đã phá rồi sửa một bug mất-this.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hàm (function)</span><span class="v">Khối logic tái dùng; là giá trị hạng nhất trong JavaScript.</span></div>
  <div class="kv"><span class="k">Closure</span><span class="v">Hàm nhớ được các biến ở nơi nó được định nghĩa.</span></div>
  <div class="kv"><span class="k">Trạng thái riêng</span><span class="v">Dữ liệu được closure giữ sống, chỉ với tới qua hàm trả về.</span></div>
  <div class="kv"><span class="k">this</span><span class="v">Người nhận lúc gọi; phụ thuộc cách gọi, không phải nơi định nghĩa.</span></div>
  <div class="kv"><span class="k">Arrow function</span><span class="v">Hàm không có this riêng — kế thừa this từ phạm vi bao quanh.</span></div>
  <div class="kv"><span class="k">bind / call / apply</span><span class="v">Cách đặt this tường minh khi gọi một hàm thường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Closure cho một hàm giữ trạng thái riêng từ phạm vi định nghĩa — dùng khắp nơi ở backend.</li><li>this do cách gọi hàm quyết định, nên callback trần làm mất nó.</li><li>Hàm thường có this riêng; arrow kế thừa this bao quanh.</li><li>Dùng arrow cho callback để giữ this, và bind/call/apply khi cần đặt this tường minh.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-11-1-closure" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 11.1 — Closure: a function that remembers</span><span class="lc-sub">Closures from zero, run in Chromium: counters, the var-in-a-loop puzzle, private state</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-11-1-closure" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 11.1 — Closure: hàm nhớ được nơi nó sinh ra</span><span class="lc-sub">Closure từ số 0, chạy trong Chromium: bộ đếm, câu đố var trong vòng lặp, state riêng tư</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-11-2-this" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 11.2 — this: four rules</span><span class="lc-sub">The four rules in order, lost this in callbacks, arrow vs regular functions — with real output</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-11-2-this" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 11.2 — this: bốn luật</span><span class="lc-sub">Bốn luật theo thứ tự, mất this trong callback, arrow so với hàm thường — output thật</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-4-3-functions" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 4.3 — functions from zero</span><span class="lc-sub">return, parameters, scope and callbacks before closures</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-4-3-functions" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 4.3 — hàm từ số 0</span><span class="lc-sub">return, tham số, phạm vi và callback trước khi tới closure</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 1.3 ─────────────────────────── */
    {
      title: '1.3 — Objects, arrays and references|||1.3 — Object, mảng và tham chiếu',
      slug: 'nodejs-1-3-object-tham-chieu',
      type: 'VIDEO',
      description: 'Sao chép nông vs sâu, destructuring, spread — và vì sao "sửa bản sao" lại làm hỏng bản gốc.',
      content: `${G013}

<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3</span>
<h2>Objects, arrays and references</h2>
<p class="lead">Primitives are copied by value. Objects and arrays are copied <strong>by reference</strong> — the variable holds an address, not the data. Nearly every "why did my original change?" bug in a backend comes from this one fact.</p>

<h3>Shallow copy is only one level deep</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> original = { name: <span class="tok-string">'An'</span>, address: { city: <span class="tok-string">'Hà Nội'</span> }, tags: [<span class="tok-string">'a'</span>] };

<span class="tok-keyword">const</span> shallow = { ...original };     <span class="tok-comment">// spread = ONE level copied</span>
shallow.name = <span class="tok-string">'Bình'</span>;              <span class="tok-comment">// top level → original safe</span>
shallow.address.city = <span class="tok-string">'Đà Nẵng'</span>;   <span class="tok-comment">// nested → SHARED with original!</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'original after editing shallow copy:'</span>, JSON.<span class="tok-function">stringify</span>(original));

<span class="tok-keyword">const</span> deep = <span class="tok-function">structuredClone</span>(original);  <span class="tok-comment">// built in since Node 17</span>
deep.address.city = <span class="tok-string">'Huế'</span>;
<span class="tok-function">console.log</span>(<span class="tok-string">'original after editing deep copy   :'</span>, JSON.<span class="tok-function">stringify</span>(original));
<span class="tok-function">console.log</span>(<span class="tok-string">'the deep copy                      :'</span>, JSON.<span class="tok-function">stringify</span>(deep));</code></pre>
<div class="out">original after editing shallow copy: {"name":"An","address":{"city":"Đà Nẵng"},"tags":["a"]}
original after editing deep copy   : {"name":"An","address":{"city":"Đà Nẵng"},"tags":["a"]}
the deep copy                      : {"name":"An","address":{"city":"Huế"},"tags":["a"]}</div>
<p>Read the first output line carefully: <code>name</code> stayed <code>'An'</code> (protected), but <code>city</code> became <code>'Đà Nẵng'</code> — the nested object was never copied, both variables point at the same one.</p>
<div class="callout warn">Old tutorials suggest <code>JSON.parse(JSON.stringify(obj))</code> for deep copies. It works for plain data but <strong>destroys</strong> <code>Date</code> (becomes a string), <code>undefined</code>, <code>Map</code>, <code>Set</code>, <code>BigInt</code> (throws) and functions. Use <code>structuredClone</code> — it handles Date, Map and Set correctly.</div>

<h3>Destructuring — how you read request data</h3>
<pre><code class="language-typescript"><span class="tok-comment">// this exact shape appears in every route handler you will write</span>
<span class="tok-keyword">const</span> { title, body = <span class="tok-string">''</span>, tags = [] } = req.body;    <span class="tok-comment">// defaults for missing fields</span>
<span class="tok-keyword">const</span> { page = <span class="tok-number">1</span>, limit = <span class="tok-number">20</span> } = req.query;
<span class="tok-keyword">const</span> { id: noteId } = req.params;                <span class="tok-comment">// rename while extracting</span></code></pre>
<p>Defaults only fire on <code>undefined</code>, not on <code>null</code> or <code>''</code>. That distinction matters when a client sends <code>{"body": null}</code> — you get <code>null</code>, not the default.</p>

<h3>Spread: update without mutating</h3>
<pre><code class="language-javascript"><span class="tok-comment">// merge an update onto an existing record — original untouched</span>
<span class="tok-keyword">const</span> updated = { ...note, title: <span class="tok-string">'New title'</span>, updatedAt: <span class="tok-keyword">new</span> <span class="tok-function">Date</span>() };

<span class="tok-comment">// remove a field safely (never send passwordHash to the client)</span>
<span class="tok-keyword">const</span> { passwordHash, ...safeUser } = user;</code></pre>
<div class="callout ok">That second line is a security habit worth building now: strip secrets by destructuring them <em>out</em>, rather than trusting yourself to remember which fields to include.</div>

<h3>Optional chaining and nullish coalescing</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> city = user?.address?.city ?? <span class="tok-string">'unknown'</span>;   <span class="tok-comment">// no crash if address is missing</span>
<span class="tok-keyword">const</span> limit = req.query.limit ?? <span class="tok-number">20</span>;             <span class="tok-comment">// ?? only falls back on null/undefined</span>
<span class="tok-keyword">const</span> limitBad = <span class="tok-function">Number</span>(req.query.limit) || <span class="tok-number">20</span>;  <span class="tok-comment">// || also replaces 0 and '' — usually a bug</span></code></pre>
<div class="pitfall">Use <code>??</code>, not <code>||</code>, for defaults on numbers. With <code>||</code>, a legitimate <code>limit=0</code> or <code>page=0</code> silently becomes 20 — because <code>0</code> is falsy. This is a real and very annoying pagination bug. One precision: <code>req.query.limit</code> is always a <em>string</em>, so <code>'0'</code> is truthy and plain <code>req.query.limit || 20</code> would keep it. The bug only appears after you convert to a number, as in <code>Number(req.query.limit) || 20</code> — which is exactly what pagination code does next.</div>
<div class="note-ct">On this site the "don't leak secrets" rule is enforced at the serialisation layer: a <code>serializeUser()</code> function builds the response object explicitly, field by field. Adding a column to the database therefore <em>cannot</em> accidentally expose it through the API — the opposite of returning the raw database row.</div>
<h3>Value or reference, and where the line is</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Primitives are copied</span><span class="lz-d">A number, a string, a boolean. Assigning one gives the other variable its own copy, and changing one cannot affect the other.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Objects and arrays are shared</span><span class="lz-d">The variable holds a reference. Two names can point at the same object, and a change through either is visible through both.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Spread copies one level</span><span class="lz-d"><code>{...obj}</code> gives a new top-level object whose nested values are still the same references. This is where most surprises live.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">structuredClone copies all of them</span><span class="lz-d">Deep, built into Node, and it handles Dates and Maps. Slower — reach for it when you actually need depth, not by default.</span></div>
</div>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax" target="_blank" rel="noopener">
  <span class="lc-ico">📤</span>
  <span class="lc-body"><span class="lc-title">MDN — Spread syntax</span><span class="lc-sub">What it copies, what it shares, and where it does not apply.</span></span>
</a>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">MDN — structuredClone()</span><span class="lc-sub">A real deep copy, with the list of types it supports and the ones it throws on.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Make a shallow copy with spread (<code>const b = {...a}</code>), then mutate a nested object inside <code>b</code> and watch <code>a</code> change too — proving the copy is one level deep.</li>
<li>Destructure a fake request body (<code>const { name, email } = req.body</code>) with a default value for a missing field.</li>
<li>Use optional chaining and nullish coalescing (<code>user?.profile?.city ?? "unknown"</code>) on an object where the middle level is missing.</li>
</ol>
<p><strong>Done when:</strong> you have seen a shallow copy leak a nested mutation, and read nested data safely with ?. and ??.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Value vs reference</span><span class="v">Primitives copy by value; objects and arrays copy the reference.</span></div>
  <div class="kv"><span class="k">Shallow copy</span><span class="v">A copy one level deep — nested objects are still shared.</span></div>
  <div class="kv"><span class="k">Deep copy</span><span class="v">A fully independent copy, e.g. via <code>structuredClone</code>.</span></div>
  <div class="kv"><span class="k">Destructuring</span><span class="v">Pulling fields out of an object/array into variables.</span></div>
  <div class="kv"><span class="k">Spread</span><span class="v">Copying/merging into a new object or array without mutating the old one.</span></div>
  <div class="kv"><span class="k">Optional chaining / nullish coalescing</span><span class="v"><code>?.</code> stops on null/undefined; <code>??</code> supplies a fallback.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Objects and arrays are held by reference, so copying the variable does not copy the data.</li><li>Spread and Object.assign make shallow copies — nested objects stay shared.</li><li>Destructuring is how you read request data cleanly, with defaults for missing fields.</li><li>Spread updates without mutating; ?. and ?? read nested data safely.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3</span>
<h2>Object, mảng và tham chiếu</h2>
<p class="lead">Kiểu nguyên thuỷ được sao chép theo giá trị. Object và mảng thì sao chép <strong>theo tham chiếu</strong> — biến giữ một địa chỉ, không giữ dữ liệu. Gần như mọi con bug "sao bản gốc lại đổi?" trong backend đều sinh ra từ đúng sự thật này.</p>

<h3>Sao chép nông chỉ đi được một tầng</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> original = { name: <span class="tok-string">'An'</span>, address: { city: <span class="tok-string">'Hà Nội'</span> }, tags: [<span class="tok-string">'a'</span>] };

<span class="tok-keyword">const</span> shallow = { ...original };          <span class="tok-comment">// spread = chỉ chép MỘT tầng</span>
shallow.name = <span class="tok-string">'Bình'</span>;               <span class="tok-comment">// tầng ngoài → bản gốc an toàn</span>
shallow.address.city = <span class="tok-string">'Đà Nẵng'</span>;  <span class="tok-comment">// tầng trong → DÙNG CHUNG với bản gốc!</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'gốc sau khi sửa bản sao nông:'</span>, JSON.<span class="tok-function">stringify</span>(original));

<span class="tok-keyword">const</span> deep = <span class="tok-function">structuredClone</span>(original);  <span class="tok-comment">// có sẵn từ Node 17</span>
deep.address.city = <span class="tok-string">'Huế'</span>;
<span class="tok-function">console.log</span>(<span class="tok-string">'gốc sau khi sửa bản sao sâu :'</span>, JSON.<span class="tok-function">stringify</span>(original));
<span class="tok-function">console.log</span>(<span class="tok-string">'bản sao sâu                 :'</span>, JSON.<span class="tok-function">stringify</span>(deep));</code></pre>
<div class="out">gốc sau khi sửa bản sao nông: {"name":"An","address":{"city":"Đà Nẵng"},"tags":["a"]}
gốc sau khi sửa bản sao sâu : {"name":"An","address":{"city":"Đà Nẵng"},"tags":["a"]}
bản sao sâu                 : {"name":"An","address":{"city":"Huế"},"tags":["a"]}</div>
<p>Hãy đọc kỹ dòng kết quả đầu tiên: <code>name</code> vẫn là <code>'An'</code> (được bảo vệ), nhưng <code>city</code> đã thành <code>'Đà Nẵng'</code> — object lồng bên trong chưa từng được sao chép, cả hai biến cùng trỏ vào một chỗ.</p>
<div class="callout warn">Tutorial cũ hay bảo dùng <code>JSON.parse(JSON.stringify(obj))</code> để chép sâu. Nó chạy được với dữ liệu thuần, nhưng <strong>phá hỏng</strong> <code>Date</code> (biến thành chuỗi), <code>undefined</code>, <code>Map</code>, <code>Set</code>, <code>BigInt</code> (ném lỗi) và hàm. Hãy dùng <code>structuredClone</code> — nó xử lý đúng cả Date, Map và Set.</div>

<h3>Destructuring — cách bạn đọc dữ liệu từ request</h3>
<pre><code class="language-typescript"><span class="tok-comment">// hình dạng này xuất hiện trong mọi route handler bạn sẽ viết</span>
<span class="tok-keyword">const</span> { title, body = <span class="tok-string">''</span>, tags = [] } = req.body;    <span class="tok-comment">// giá trị mặc định cho trường thiếu</span>
<span class="tok-keyword">const</span> { page = <span class="tok-number">1</span>, limit = <span class="tok-number">20</span> } = req.query;
<span class="tok-keyword">const</span> { id: noteId } = req.params;                <span class="tok-comment">// đổi tên ngay khi lấy ra</span></code></pre>
<p>Giá trị mặc định CHỈ kích hoạt khi gặp <code>undefined</code>, không kích hoạt với <code>null</code> hay <code>''</code>. Khác biệt này quan trọng khi client gửi lên <code>{"body": null}</code> — bạn nhận <code>null</code>, không phải giá trị mặc định.</p>

<h3>Spread: cập nhật mà không sửa bản gốc</h3>
<pre><code class="language-javascript"><span class="tok-comment">// ghép bản cập nhật lên bản ghi cũ — bản gốc không bị đụng</span>
<span class="tok-keyword">const</span> updated = { ...note, title: <span class="tok-string">'Tiêu đề mới'</span>, updatedAt: <span class="tok-keyword">new</span> <span class="tok-function">Date</span>() };

<span class="tok-comment">// loại bỏ một trường an toàn (đừng bao giờ gửi passwordHash cho client)</span>
<span class="tok-keyword">const</span> { passwordHash, ...userAnToan } = user;</code></pre>
<div class="callout ok">Dòng thứ hai là một thói quen bảo mật nên xây ngay từ bây giờ: bóc bí mật ra bằng destructuring, thay vì tin vào trí nhớ của mình về việc "được phép trả những trường nào".</div>

<h3>Optional chaining và toán tử nullish</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> city = user?.address?.city ?? <span class="tok-string">'không rõ'</span>;  <span class="tok-comment">// không nổ nếu thiếu address</span>
<span class="tok-keyword">const</span> limit = req.query.limit ?? <span class="tok-number">20</span>;              <span class="tok-comment">// ?? chỉ thay khi null/undefined</span>
<span class="tok-keyword">const</span> limitSai = <span class="tok-function">Number</span>(req.query.limit) || <span class="tok-number">20</span>;  <span class="tok-comment">// || thay cả 0 và '' — thường là bug</span></code></pre>
<div class="pitfall">Hãy dùng <code>??</code> chứ đừng dùng <code>||</code> để đặt giá trị mặc định cho số. Với <code>||</code>, một giá trị hợp lệ như <code>limit=0</code> hay <code>page=0</code> sẽ âm thầm biến thành 20 — vì <code>0</code> bị coi là "giá trị giả". Đây là một con bug phân trang có thật và rất khó chịu. Nói chính xác hơn: <code>req.query.limit</code> luôn là <em>chuỗi</em>, nên <code>'0'</code> là truthy và <code>req.query.limit || 20</code> trần sẽ giữ nguyên nó. Bug chỉ hiện ra sau khi bạn đổi sang số, như <code>Number(req.query.limit) || 20</code> — đúng thứ mã phân trang làm ngay sau đó.</div>
<div class="note-ct">Ở website này, quy tắc "không để rò rỉ bí mật" được thực thi ngay tại tầng chuyển đổi dữ liệu: hàm <code>serializeUser()</code> dựng object phản hồi một cách tường minh, từng trường một. Nhờ vậy, thêm một cột vào cơ sở dữ liệu <em>không thể</em> vô tình phơi nó ra API — ngược hẳn với kiểu trả thẳng bản ghi thô từ database.</div>
<h3>Giá trị hay tham chiếu, và ranh giới nằm ở đâu</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Giá trị nguyên thuỷ thì được CHÉP</span><span class="lz-d">Một con số, một chuỗi, một boolean. Gán một cái là biến kia có bản sao của riêng nó, và đổi cái này không đụng được cái kia.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Object và mảng thì được DÙNG CHUNG</span><span class="lz-d">Biến giữ một tham chiếu. Hai cái tên có thể trỏ vào cùng một object, và một thay đổi qua bên nào cũng nhìn thấy được từ cả hai.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Phép trải chép một tầng</span><span class="lz-d"><code>{...obj}</code> cho ra một object mới ở tầng trên cùng mà các giá trị lồng bên trong vẫn là đúng những tham chiếu cũ. Phần lớn bất ngờ sống ở đây.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">structuredClone chép hết mọi tầng</span><span class="lz-d">Sâu, có sẵn trong Node, và nó xử lý được cả Date lẫn Map. Chậm hơn — hãy với tay tới nó khi bạn THẬT SỰ cần độ sâu, đừng dùng theo mặc định.</span></div>
</div>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax" target="_blank" rel="noopener">
  <span class="lc-ico">📤</span>
  <span class="lc-body"><span class="lc-title">MDN — Cú pháp trải</span><span class="lc-sub">Nó chép cái gì, dùng chung cái gì, và chỗ nào nó không áp dụng.</span></span>
</a>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">MDN — structuredClone()</span><span class="lc-sub">Một bản chép sâu thật sự, kèm danh sách kiểu nó hỗ trợ và kiểu nó ném lỗi.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo một bản sao nông bằng spread (<code>const b = {...a}</code>), rồi sửa một object lồng bên trong <code>b</code> và thấy <code>a</code> cũng đổi — chứng minh bản sao chỉ sâu một tầng.</li>
<li>Destructure một body request giả (<code>const { name, email } = req.body</code>) kèm giá trị mặc định cho một trường thiếu.</li>
<li>Dùng optional chaining và nullish coalescing (<code>user?.profile?.city ?? "unknown"</code>) trên một object thiếu tầng giữa.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã thấy bản sao nông để lọt một mutation lồng, và đọc dữ liệu lồng an toàn bằng ?. và ??.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Giá trị vs tham chiếu</span><span class="v">Kiểu nguyên thuỷ sao theo giá trị; object và mảng sao theo tham chiếu.</span></div>
  <div class="kv"><span class="k">Sao chép nông</span><span class="v">Bản sao sâu một tầng — object lồng vẫn dùng chung.</span></div>
  <div class="kv"><span class="k">Sao chép sâu</span><span class="v">Bản sao độc lập hoàn toàn, ví dụ qua <code>structuredClone</code>.</span></div>
  <div class="kv"><span class="k">Destructuring</span><span class="v">Rút các trường từ object/mảng ra biến.</span></div>
  <div class="kv"><span class="k">Spread</span><span class="v">Sao/gộp vào object hay mảng mới mà không sửa cái cũ.</span></div>
  <div class="kv"><span class="k">Optional chaining / nullish</span><span class="v"><code>?.</code> dừng khi null/undefined; <code>??</code> cho giá trị dự phòng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Object và mảng giữ theo tham chiếu, nên sao biến không sao dữ liệu.</li><li>Spread và Object.assign tạo bản sao nông — object lồng vẫn chung.</li><li>Destructuring là cách đọc dữ liệu request gọn gàng, có mặc định cho trường thiếu.</li><li>Spread cập nhật không mutate; ?. và ?? đọc dữ liệu lồng an toàn.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 1.4 ─────────────────────────── */
    {
      title: '1.4 — Async: callbacks, Promises, async/await|||1.4 — Bất đồng bộ: callback, Promise, async/await',
      slug: 'nodejs-1-4-bat-dong-bo',
      type: 'VIDEO',
      description: 'Bài quan trọng nhất chương: cách Node xử lý việc chờ đợi, và 4 lỗi async khiến API sập.',
      content: `${G014}

<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4</span>
<h2>Async: callbacks, Promises, async/await</h2>
<p class="lead">This is the most important lesson in the chapter. Almost everything a backend does — read the database, call another API, read a file — takes time, and Node's entire design is about <strong>not standing still</strong> while it waits. Get this wrong and your API is either slow, wrong, or dead.</p>

<h3>Three generations of the same idea</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">2010</div><div class="lz-t">Callbacks</div><div class="lz-d">Pass a function to run "when done". Nests badly.</div></div>
  <div class="lz-step"><div class="lz-k">2015</div><div class="lz-t">Promises</div><div class="lz-d">An object representing a future value. Chainable.</div></div>
  <div class="lz-step"><div class="lz-k">2017</div><div class="lz-t">async / await</div><div class="lz-d">Promises that read like ordinary code. Use this.</div></div>
</div>
<pre><code class="language-javascript"><span class="tok-comment">// callback style — error first, the Node convention</span>
fs.<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>, (err, data) =&gt; {
  <span class="tok-keyword">if</span> (err) <span class="tok-keyword">return</span> <span class="tok-function">handle</span>(err);
  <span class="tok-function">console.log</span>(data);
});

<span class="tok-comment">// async/await — same thing, readable top to bottom</span>
<span class="tok-keyword">const</span> data = <span class="tok-keyword">await</span> fs.promises.<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>);
<span class="tok-function">console.log</span>(data);</code></pre>

<h3>Mistake 1 — forgetting await</h3>
<pre><code class="language-javascript"><span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">getName</span>() { <span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">50</span>); <span class="tok-keyword">return</span> <span class="tok-string">'An'</span>; }

<span class="tok-keyword">const</span> missing = <span class="tok-function">getName</span>();          <span class="tok-comment">// no await</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'without await:'</span>, missing);
<span class="tok-function">console.log</span>(<span class="tok-string">'with await   :'</span>, <span class="tok-keyword">await</span> <span class="tok-function">getName</span>());</code></pre>
<div class="out">without await: Promise { &lt;pending&gt; }
with await   : An</div>
<p>An <code>async</code> function <strong>always</strong> returns a Promise. Forget <code>await</code> and you send the client a Promise object, which serialises to <code>{}</code> — the classic "my API returns an empty object" bug.</p>

<h3>Mistake 2 — awaiting things that could run together</h3>
<pre><code class="language-typescript"><span class="tok-comment">// sequential: each await blocks the next</span>
<span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">300</span>); <span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">300</span>); <span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">300</span>);

<span class="tok-comment">// parallel: start all three, then wait for the slowest</span>
<span class="tok-keyword">await</span> Promise.<span class="tok-function">all</span>([<span class="tok-function">sleep</span>(<span class="tok-number">300</span>), <span class="tok-function">sleep</span>(<span class="tok-number">300</span>), <span class="tok-function">sleep</span>(<span class="tok-number">300</span>)]);</code></pre>
<div class="out">sequential: 903 ms
parallel  : 302 ms</div>
<p>Three times faster, same work. The rule: <strong>if B does not need A's result, don't await A before starting B.</strong> A dashboard endpoint that loads user + notes + tags sequentially is three round-trips deep for no reason.</p>
<div class="callout warn">The opposite mistake also exists: firing 5,000 database queries in one <code>Promise.all</code> will exhaust your connection pool and take the database down. Parallel means "a handful at once", not "everything at once". Chapter 16 covers batching.</div>

<h3>Mistake 3 — assuming all-or-nothing</h3>
<pre><code class="language-javascript"><span class="tok-keyword">try</span> { <span class="tok-keyword">await</span> Promise.<span class="tok-function">all</span>([<span class="tok-function">sleep</span>(<span class="tok-number">10</span>), <span class="tok-function">failing</span>()]); }
<span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'Promise.all   → throws immediately:'</span>, e.message); }

<span class="tok-keyword">const</span> results = <span class="tok-keyword">await</span> Promise.<span class="tok-function">allSettled</span>([<span class="tok-function">sleep</span>(<span class="tok-number">10</span>), <span class="tok-function">failing</span>()]);
<span class="tok-function">console.log</span>(<span class="tok-string">'allSettled    →'</span>, results.<span class="tok-function">map</span>(r =&gt; r.status));</code></pre>
<div class="out">Promise.all   → throws immediately: DB connection lost
allSettled    → [ 'fulfilled', 'rejected' ]</div>
<div class="kv-grid">
  <div class="kv"><span class="k">Promise.all</span><span class="v">Rejects as soon as ONE fails. Use when you need every result to continue.</span></div>
  <div class="kv"><span class="k">Promise.allSettled</span><span class="v">Never rejects; reports each outcome. Use for "send 10 notifications, some may fail".</span></div>
  <div class="kv"><span class="k">Promise.race</span><span class="v">First to settle wins — the standard way to add a timeout.</span></div>
  <div class="kv"><span class="k">Promise.any</span><span class="v">First to SUCCEED wins; ignores failures until all fail.</span></div>
</div>

<h3>Mistake 4 — the one that kills the process</h3>
<p>try/catch only catches what happens <em>inside</em> its block, synchronously. A throw inside a callback escapes it entirely:</p>
<pre><code class="language-javascript"><span class="tok-keyword">try</span> {
  <span class="tok-function">setTimeout</span>(() =&gt; { <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> <span class="tok-function">Error</span>(<span class="tok-string">'boom in callback'</span>); }, <span class="tok-number">0</span>);
  <span class="tok-function">console.log</span>(<span class="tok-string">'try/catch finished, feeling safe'</span>);
} <span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'caught?'</span>, e.message); }</code></pre>
<div class="out">try/catch finished, feeling safe
→ escapes to uncaughtException: boom in callback</div>
<p>And an unhandled rejected Promise <strong>terminates the process</strong> in modern Node:</p>
<pre><code class="language-javascript">Promise.<span class="tok-function">reject</span>(<span class="tok-keyword">new</span> <span class="tok-function">Error</span>(<span class="tok-string">'nobody catches me'</span>));
<span class="tok-function">setTimeout</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'does this line run?'</span>), <span class="tok-number">100</span>);</code></pre>
<div class="out">Error: nobody catches me
    at Object.&lt;anonymous&gt; …
Node.js v22.21.0
[process exits with code 1 — "does this line run?" never prints]</div>
<div class="pitfall">This is why an unhandled async error in one request can take down a server that was happily serving thousands of others. Express 4 does <strong>not</strong> catch errors thrown inside async handlers — you must wrap them. <strong>Express 5</strong> (the version this course uses) does: a rejected async handler becomes a normal <code>500</code> response and the server stays alive (measured on Express 5.3). The danger that remains is errors Express never sees — a rejected promise nobody awaits, or a throw inside a timer or event callback. Chapter 5 builds the error-handling chain; for now just register a safety net:
<br><br><code>process.on('unhandledRejection', (err) =&gt; { logger.error(err); });</code></div>

<h3>Rules to internalise</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Await everything that returns a Promise</span><span class="v">Or deliberately handle it with .catch(). Never leave one floating.</span></div>
  <div class="kv"><span class="k">Independent work runs in parallel</span><span class="v">Promise.all for a handful; batches for many.</span></div>
  <div class="kv"><span class="k">Errors need an owner</span><span class="v">Either a try/catch or a .catch() — decide which, don't hope.</span></div>
  <div class="kv"><span class="k">async in array callbacks is a trap</span><span class="v"><code>arr.forEach(async …)</code> does NOT wait. Use <code>for…of</code> with await, or map + Promise.all.</span></div>
</div>
<div class="note-ct">The 24-hour logout bug mentioned in lesson 0.1 lived in exactly this territory: the access token expired, the refresh call failed, and nothing awaited or handled that failure — so every subsequent request just returned 401 with no clue why. The fix was an interceptor that refreshes once and retries, plus proper error propagation.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-318" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practise async — Module 318</span><span class="lc-sub">Promise chaining, error handling and parallelism exercises with solutions.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-3-3-overload-void" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Why TypeScript lets this crash through — TS 3.3: Overloads &amp; the void-return subtlety</span><span class="lc-sub">Same: an unhandled rejected Promise ends the Node process; forEach(async …) waits for nothing. Different: a <code>=&gt; void</code> callback slot accepts an async function with tsc 0 errors (measured: exit code 1); type the slot as a Promise you await, or lint with no-misused-promises.</span></span>
  <span class="lc-cta">OPEN TYPESCRIPT LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Reproduce Mistake 1 (forgetting await): call an async function without <code>await</code>, log its return value, and see a pending Promise instead of the result.</li>
<li>Reproduce Mistake 2: run two independent awaits in sequence, time it, then run them together with <code>Promise.all</code> and compare the times.</li>
<li>Reproduce Mistake 4: throw inside an async handler with no try/catch and watch the unhandled rejection; then wrap it correctly.</li>
</ol>
<p><strong>Done when:</strong> you have triggered the forgotten-await, the needless-sequential, and the unhandled-rejection bugs, and fixed each.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Callback</span><span class="v">A function passed in to run when an async operation finishes — the oldest style.</span></div>
  <div class="kv"><span class="k">Promise</span><span class="v">An object representing a future value: pending, fulfilled, or rejected.</span></div>
  <div class="kv"><span class="k">async / await</span><span class="v">Syntax that lets you write Promise code as if it were sequential.</span></div>
  <div class="kv"><span class="k">Promise.all</span><span class="v">Runs several Promises together and waits for all to resolve.</span></div>
  <div class="kv"><span class="k">Unhandled rejection</span><span class="v">A rejected Promise with no catch — can crash the process.</span></div>
  <div class="kv"><span class="k">Event loop</span><span class="v">What lets Node do other work while an async operation is pending.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Callbacks, Promises and async/await are three generations of the same waiting idea.</li><li>Forgetting await returns a pending Promise, not the value — a top bug source.</li><li>Independent awaits should run together with Promise.all, not one after another.</li><li>An async throw with no try/catch becomes an unhandled rejection that can kill the process.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4</span>
<h2>Bất đồng bộ: callback, Promise, async/await</h2>
<p class="lead">Đây là bài quan trọng nhất chương. Hầu như mọi việc backend làm — đọc cơ sở dữ liệu, gọi API khác, đọc file — đều tốn thời gian, và toàn bộ thiết kế của Node xoay quanh chuyện <strong>không đứng yên</strong> trong lúc chờ. Sai chỗ này thì API của bạn hoặc chậm, hoặc sai, hoặc chết.</p>

<h3>Ba thế hệ của cùng một ý tưởng</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">2010</div><div class="lz-t">Callback</div><div class="lz-d">Truyền vào một hàm để chạy "khi xong". Lồng nhau rất tệ.</div></div>
  <div class="lz-step"><div class="lz-k">2015</div><div class="lz-t">Promise</div><div class="lz-d">Một object đại diện cho giá trị tương lai. Nối chuỗi được.</div></div>
  <div class="lz-step"><div class="lz-k">2017</div><div class="lz-t">async / await</div><div class="lz-d">Promise nhưng đọc như code thường. Hãy dùng cái này.</div></div>
</div>
<pre><code class="language-javascript"><span class="tok-comment">// kiểu callback — lỗi đứng trước, quy ước của Node</span>
fs.<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>, (err, data) =&gt; {
  <span class="tok-keyword">if</span> (err) <span class="tok-keyword">return</span> <span class="tok-function">xuLyLoi</span>(err);
  <span class="tok-function">console.log</span>(data);
});

<span class="tok-comment">// async/await — vẫn việc đó, đọc từ trên xuống dưới</span>
<span class="tok-keyword">const</span> data = <span class="tok-keyword">await</span> fs.promises.<span class="tok-function">readFile</span>(<span class="tok-string">'note.txt'</span>, <span class="tok-string">'utf8'</span>);
<span class="tok-function">console.log</span>(data);</code></pre>

<h3>Lỗi 1 — quên await</h3>
<pre><code class="language-javascript"><span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">getName</span>() { <span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">50</span>); <span class="tok-keyword">return</span> <span class="tok-string">'An'</span>; }

<span class="tok-keyword">const</span> missing = <span class="tok-function">getName</span>();        <span class="tok-comment">// không await</span>
<span class="tok-function">console.log</span>(<span class="tok-string">'không await:'</span>, missing);
<span class="tok-function">console.log</span>(<span class="tok-string">'có await   :'</span>, <span class="tok-keyword">await</span> <span class="tok-function">getName</span>());</code></pre>
<div class="out">không await: Promise { &lt;pending&gt; }
có await   : An</div>
<p>Hàm <code>async</code> <strong>luôn luôn</strong> trả về một Promise. Quên <code>await</code> là bạn gửi cho client một object Promise, và nó được chuyển thành <code>{}</code> — đúng con bug kinh điển "API của tôi trả về object rỗng".</p>

<h3>Lỗi 2 — chờ tuần tự những việc chạy song song được</h3>
<pre><code class="language-typescript"><span class="tok-comment">// tuần tự: mỗi await chặn cái kế tiếp</span>
<span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">300</span>); <span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">300</span>); <span class="tok-keyword">await</span> <span class="tok-function">sleep</span>(<span class="tok-number">300</span>);

<span class="tok-comment">// song song: khởi động cả ba, rồi chờ cái chậm nhất</span>
<span class="tok-keyword">await</span> Promise.<span class="tok-function">all</span>([<span class="tok-function">sleep</span>(<span class="tok-number">300</span>), <span class="tok-function">sleep</span>(<span class="tok-number">300</span>), <span class="tok-function">sleep</span>(<span class="tok-number">300</span>)]);</code></pre>
<div class="out">tuần tự  : 903 ms
song song: 302 ms</div>
<p>Nhanh gấp ba, cùng khối lượng công việc. Nguyên tắc: <strong>nếu B không cần kết quả của A thì đừng await A trước khi khởi động B.</strong> Một endpoint dashboard nạp user + ghi chú + thẻ theo kiểu tuần tự là đi ba vòng mạng chồng nhau một cách vô cớ.</p>
<div class="callout warn">Có cả lỗi ngược lại: bắn 5.000 truy vấn trong một <code>Promise.all</code> sẽ vắt kiệt connection pool và làm sập cơ sở dữ liệu. Song song nghĩa là "vài cái một lúc", không phải "tất cả cùng lúc". Chương 16 sẽ nói về chia lô.</div>

<h3>Lỗi 3 — tưởng cứ được ăn cả ngã về không</h3>
<pre><code class="language-javascript"><span class="tok-keyword">try</span> { <span class="tok-keyword">await</span> Promise.<span class="tok-function">all</span>([<span class="tok-function">sleep</span>(<span class="tok-number">10</span>), <span class="tok-function">failing</span>()]); }
<span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'Promise.all   → ném ngay:'</span>, e.message); }

<span class="tok-keyword">const</span> result = <span class="tok-keyword">await</span> Promise.<span class="tok-function">allSettled</span>([<span class="tok-function">sleep</span>(<span class="tok-number">10</span>), <span class="tok-function">failing</span>()]);
<span class="tok-function">console.log</span>(<span class="tok-string">'allSettled    →'</span>, result.<span class="tok-function">map</span>(r =&gt; r.status));</code></pre>
<div class="out">Promise.all   → ném ngay: DB mất kết nối
allSettled    → [ 'fulfilled', 'rejected' ]</div>
<div class="kv-grid">
  <div class="kv"><span class="k">Promise.all</span><span class="v">Ném lỗi ngay khi MỘT cái hỏng. Dùng khi bạn cần đủ mọi kết quả mới đi tiếp được.</span></div>
  <div class="kv"><span class="k">Promise.allSettled</span><span class="v">Không bao giờ ném; báo cáo kết cục từng cái. Dùng cho kiểu "gửi 10 thông báo, vài cái hỏng cũng được".</span></div>
  <div class="kv"><span class="k">Promise.race</span><span class="v">Cái nào xong trước thì thắng — cách chuẩn để gắn thời gian chờ tối đa.</span></div>
  <div class="kv"><span class="k">Promise.any</span><span class="v">Cái nào THÀNH CÔNG trước thì thắng; bỏ qua các lỗi cho tới khi hỏng hết.</span></div>
</div>

<h3>Lỗi 4 — con lỗi giết cả tiến trình</h3>
<p>try/catch chỉ bắt được những gì xảy ra <em>bên trong</em> khối của nó, theo kiểu đồng bộ. Một lệnh throw nằm trong callback sẽ thoát ra ngoài hoàn toàn:</p>
<pre><code class="language-javascript"><span class="tok-keyword">try</span> {
  <span class="tok-function">setTimeout</span>(() =&gt; { <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> <span class="tok-function">Error</span>(<span class="tok-string">'nổ trong callback'</span>); }, <span class="tok-number">0</span>);
  <span class="tok-function">console.log</span>(<span class="tok-string">'try/catch chạy xong, tưởng an toàn'</span>);
} <span class="tok-keyword">catch</span> (e) { <span class="tok-function">console.log</span>(<span class="tok-string">'bắt được?'</span>, e.message); }</code></pre>
<div class="out">try/catch chạy xong, tưởng an toàn
→ rơi vào uncaughtException: nổ trong callback</div>
<p>Và một Promise bị từ chối mà không ai bắt sẽ <strong>chấm dứt cả tiến trình</strong> trong Node hiện đại:</p>
<pre><code class="language-javascript">Promise.<span class="tok-function">reject</span>(<span class="tok-keyword">new</span> <span class="tok-function">Error</span>(<span class="tok-string">'không ai bắt'</span>));
<span class="tok-function">setTimeout</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'dòng này có chạy không?'</span>), <span class="tok-number">100</span>);</code></pre>
<div class="out">Error: không ai bắt
    at Object.&lt;anonymous&gt; …
Node.js v22.21.0
[tiến trình thoát với mã 1 — "dòng này có chạy không?" KHÔNG bao giờ in ra]</div>
<div class="pitfall">Đây chính là lý do một lỗi async không được xử lý trong MỘT request có thể hạ gục cả server đang phục vụ ngon lành hàng nghìn request khác. Express 4 <strong>không</strong> bắt lỗi ném ra từ handler async — bạn phải tự bọc. <strong>Express 5</strong> (bản khoá này dùng) thì có: handler async bị reject sẽ thành response <code>500</code> bình thường và server vẫn sống (đo thật trên Express 5.3). Mối nguy còn lại là những lỗi Express không nhìn thấy — một promise bị reject mà không ai await, hoặc một lỗi ném trong timer hay callback sự kiện. Chương 5 sẽ dựng chuỗi xử lý lỗi; còn bây giờ hãy đặt sẵn một tấm lưới an toàn:
<br><br><code>process.on('unhandledRejection', (err) =&gt; { logger.error(err); });</code></div>

<h3>Những nguyên tắc cần thấm</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">await mọi thứ trả về Promise</span><span class="v">Hoặc chủ động xử lý bằng .catch(). Đừng bao giờ để một cái trôi nổi.</span></div>
  <div class="kv"><span class="k">Việc độc lập thì chạy song song</span><span class="v">Promise.all cho vài cái; chia lô khi nhiều.</span></div>
  <div class="kv"><span class="k">Lỗi phải có chủ</span><span class="v">Hoặc try/catch, hoặc .catch() — phải quyết định, đừng hy vọng.</span></div>
  <div class="kv"><span class="k">async trong callback của mảng là cái bẫy</span><span class="v"><code>arr.forEach(async …)</code> KHÔNG chờ. Hãy dùng <code>for…of</code> kèm await, hoặc map + Promise.all.</span></div>
</div>
<div class="note-ct">Con bug "tự đăng xuất sau 24 giờ" nhắc ở bài 0.1 nằm đúng trong địa hạt này: access token hết hạn, lệnh gọi làm mới thất bại, và chẳng có ai await hay xử lý thất bại đó — nên mọi request sau đó chỉ trả về 401 mà không rõ vì sao. Cách sửa là một lớp chặn tự làm mới token một lần rồi thử lại, cộng với việc truyền lỗi cho đúng chỗ.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-318" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện bất đồng bộ — Module 318</span><span class="lc-sub">Bài tập nối chuỗi Promise, xử lý lỗi và chạy song song, có lời giải.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-3-3-overload-void" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Vì sao TypeScript để lọt cú sập này — TS 3.3: Overload &amp; điều tinh tế của void</span><span class="lc-sub">Giống: Promise bị reject không ai xử lý làm tiến trình Node kết thúc; forEach(async …) không chờ gì. Khác: chỗ callback <code>=&gt; void</code> nhận hàm async mà tsc 0 lỗi (đo: thoát mã 1); gõ kiểu chỗ đó là Promise rồi await, hoặc bật lint no-misused-promises.</span></span>
  <span class="lc-cta">MỞ BÀI TYPESCRIPT →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tái hiện Lỗi 1 (quên await): gọi một hàm async mà không <code>await</code>, log giá trị trả về, và thấy một Promise đang chờ thay vì kết quả.</li>
<li>Tái hiện Lỗi 2: chạy hai await độc lập tuần tự, đo giờ, rồi chạy chúng cùng lúc bằng <code>Promise.all</code> và so thời gian.</li>
<li>Tái hiện Lỗi 4: ném lỗi trong một handler async không try/catch và xem unhandled rejection; rồi bọc lại cho đúng.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã gây ra bug quên-await, bug tuần-tự-thừa, và bug unhandled-rejection, rồi sửa từng cái.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Callback</span><span class="v">Hàm truyền vào để chạy khi một thao tác async xong — kiểu cũ nhất.</span></div>
  <div class="kv"><span class="k">Promise</span><span class="v">Object biểu diễn một giá trị tương lai: đang chờ, hoàn thành, hoặc bị từ chối.</span></div>
  <div class="kv"><span class="k">async / await</span><span class="v">Cú pháp cho bạn viết code Promise như thể tuần tự.</span></div>
  <div class="kv"><span class="k">Promise.all</span><span class="v">Chạy nhiều Promise cùng lúc và chờ tất cả hoàn thành.</span></div>
  <div class="kv"><span class="k">Unhandled rejection</span><span class="v">Một Promise bị từ chối không có catch — có thể làm sập tiến trình.</span></div>
  <div class="kv"><span class="k">Event loop</span><span class="v">Thứ cho Node làm việc khác trong khi một thao tác async còn chờ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Callback, Promise và async/await là ba thế hệ của cùng một ý tưởng chờ đợi.</li><li>Quên await trả về một Promise đang chờ, không phải giá trị — nguồn bug hàng đầu.</li><li>Các await độc lập nên chạy cùng lúc bằng Promise.all, không phải lần lượt.</li><li>Một throw async không try/catch thành unhandled rejection có thể giết tiến trình.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-5-3-async-await" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 5.3 — async/await from zero</span><span class="lc-sub">Missing await, 600 ms versus 200 ms, and forEach that does not wait</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-8-4-exclude-returntype-awaited" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">What you have after await, in the type — TS 8.4: ReturnType & Awaited</span><span class="lc-sub">Same: an async function hands back a Promise, and you only have the value once you await it. Different: in TypeScript <code>Awaited&lt;ReturnType&lt;typeof fetchBooking&gt;&gt;</code> is the resolved type — <code>Booking</code>, not <code>Promise&lt;Booking&gt;</code> — read straight from the function, so a wrapper never re-declares a type that already exists.</span></span>
  <span class="lc-cta">OPEN TYPESCRIPT LESSON →</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-5-3-async-await" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 5.3 — async/await từ số 0</span><span class="lc-sub">Thiếu await, 600 ms so với 200 ms, và forEach không chờ</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-8-4-exclude-returntype-awaited" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Thứ bạn có sau await, trong kiểu — TS 8.4: ReturnType & Awaited</span><span class="lc-sub">Giống: một hàm async trả về một Promise, và bạn chỉ có giá trị khi đã await nó. Khác: trong TypeScript <code>Awaited&lt;ReturnType&lt;typeof fetchBooking&gt;&gt;</code> là kiểu đã resolve — <code>Booking</code>, không phải <code>Promise&lt;Booking&gt;</code> — đọc thẳng từ hàm, nên một wrapper không bao giờ khai lại một kiểu đã tồn tại.</span></span>
  <span class="lc-cta">MỞ BÀI TYPESCRIPT →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 1.5 ─────────────────────────── */
    {
      title: '1.5 — Modules: CommonJS vs ES Modules|||1.5 — Module: CommonJS và ES Modules',
      slug: 'nodejs-1-5-module',
      type: 'VIDEO',
      description: 'Hai hệ module cùng tồn tại trong Node, khác nhau ở đâu, và chọn cái nào cho dự án mới.',
      content: `${G015}

<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5</span>
<h2>Modules: CommonJS vs ES Modules</h2>
<p class="lead">Node has <strong>two</strong> module systems. CommonJS (<code>require</code>) is the original; ES Modules (<code>import</code>) is the standard the whole JavaScript world converged on. You will meet both — most tutorials use one, most new projects the other — so you need to recognise which file you are in.</p>

<h3>Side by side</h3>
<pre><code class="language-javascript"><span class="tok-comment">// ─── CommonJS ─── math.cjs</span>
<span class="tok-keyword">function</span> <span class="tok-function">add</span>(a, b) { <span class="tok-keyword">return</span> a + b; }
module.exports = { add };

<span class="tok-comment">// use.cjs</span>
<span class="tok-keyword">const</span> { add } = <span class="tok-function">require</span>(<span class="tok-string">'./math.cjs'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'CJS  :'</span>, <span class="tok-function">add</span>(<span class="tok-number">2</span>, <span class="tok-number">3</span>), <span class="tok-string">'| __dirname available:'</span>, <span class="tok-keyword">typeof</span> __dirname);</code></pre>
<div class="out">CJS  : 5 | __dirname available: string</div>
<pre><code class="language-javascript"><span class="tok-comment">// ─── ES Modules ─── math.mjs</span>
<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">add</span>(a, b) { <span class="tok-keyword">return</span> a + b; }

<span class="tok-comment">// use.mjs</span>
<span class="tok-keyword">import</span> { add } <span class="tok-keyword">from</span> <span class="tok-string">'./math.mjs'</span>;
<span class="tok-function">console.log</span>(<span class="tok-string">'ESM  :'</span>, <span class="tok-function">add</span>(<span class="tok-number">2</span>, <span class="tok-number">3</span>), <span class="tok-string">'| __dirname:'</span>, <span class="tok-keyword">typeof</span> __dirname);
<span class="tok-keyword">const</span> x = <span class="tok-keyword">await</span> Promise.<span class="tok-function">resolve</span>(<span class="tok-string">'top-level await works'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'ESM  :'</span>, x);</code></pre>
<div class="out">ESM  : 5 | __dirname: undefined
ESM  : top-level await works</div>
<p>Two differences already visible: ESM has <strong>no <code>__dirname</code></strong>, and ESM allows <code>await</code> at the top level of a file. CommonJS does not:</p>
<pre><code class="language-javascript"><span class="tok-comment">// tla.cjs</span>
<span class="tok-keyword">const</span> x = <span class="tok-keyword">await</span> Promise.<span class="tok-function">resolve</span>(<span class="tok-string">'ok'</span>);</code></pre>
<div class="out">SyntaxError: await is only valid in async functions and the top level bodies of modules</div>

<h3>Getting <code>__dirname</code> back in ESM</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { fileURLToPath } <span class="tok-keyword">from</span> <span class="tok-string">'node:url'</span>;
<span class="tok-keyword">import</span> path <span class="tok-keyword">from</span> <span class="tok-string">'node:path'</span>;

<span class="tok-keyword">const</span> __dirname = path.<span class="tok-function">dirname</span>(<span class="tok-function">fileURLToPath</span>(<span class="tok-keyword">import</span>.meta.url));</code></pre>

<h3>How Node decides which mode a file is in</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">.mjs</span><span class="v">Always an ES module.</span></div>
  <div class="kv"><span class="k">.cjs</span><span class="v">Always CommonJS.</span></div>
  <div class="kv"><span class="k">.js</span><span class="v">Depends on the nearest package.json: <code>"type": "module"</code> → ESM, <code>"type": "commonjs"</code> → CommonJS. With no <code>type</code> at all, Node 22 reads the code: a file that uses <code>import</code> runs as ESM, anything else as CommonJS.</span></div>
</div>
<div class="pitfall">The most common error in this area reads: <em>"Cannot use import statement outside a module"</em>. It means you wrote <code>import</code> in a file Node is treating as CommonJS — in Node 22 that happens when package.json says <code>"type": "commonjs"</code> (a <code>.js</code> file with no <code>type</code> at all and an <code>import</code> in it just runs as ESM; older Node versions threw this error there too). Fix: add <code>"type": "module"</code> to package.json, or rename the file to <code>.mjs</code>. The mirror-image error — <em>"require is not defined in ES module scope"</em> — means the opposite.</div>

<h3>Which should you choose?</h3>
<p><strong>ES Modules, for anything new.</strong> It is the language standard, it works in browsers and Node alike, it enables top-level await, and the whole ecosystem is moving there. CommonJS remains everywhere in older packages and tutorials, so you must be able to read it — but you do not need to write it.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">ESM imports are static</span><span class="v">Resolved before the file runs — you cannot <code>import</code> conditionally inside an if. Use <code>await import('…')</code> for dynamic loading.</span></div>
  <div class="kv"><span class="k">ESM requires file extensions</span><span class="v"><code>import './math.js'</code> — not <code>'./math'</code>. CommonJS was lenient; ESM is not.</span></div>
  <div class="kv"><span class="k">You can import CJS from ESM</span><span class="v">Usually as a default import (named imports can fail). The reverse also works since Node 22.12: <code>require()</code> loads an ES module, and only breaks with <code>ERR_REQUIRE_ASYNC_MODULE</code> when it has top-level <code>await</code>. Older Node versions could not — that is why some packages still say "ESM only".</span></div>
</div>
<div class="note-ct">This site's backend is <code>"type": "module"</code> — pure ESM, TypeScript compiled to ESM output. That is exactly why its maintenance scripts are written with <code>import</code> and can use top-level <code>await</code> without wrapping everything in an async main function.</div>
<h3>How Node decides whether a file is CJS or ESM</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The extension wins first</span><span class="lz-d"><code>.mjs</code> is always ESM; <code>.cjs</code> is always CommonJS. Explicit, and it settles the question without reading anything else.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Then package.json type</span><span class="lz-d"><code>"type": "module"</code> makes every <code>.js</code> in that package ESM. <code>"commonjs"</code> makes them CJS. Absent, Node 22 inspects the code: <code>import</code>/<code>export</code> syntax means ESM, otherwise CJS.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The nearest package.json wins</span><span class="lz-d">Node walks up from the file. A subdirectory with its own <code>package.json</code> overrides the root, which is how one repo holds both.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">And the two mix, with caveats</span><span class="lz-d">ESM can <code>import</code> CJS. Since Node 22.12, CJS can <code>require()</code> an ES module too — unless that module (or something it imports) uses top-level <code>await</code>, which fails with <code>ERR_REQUIRE_ASYNC_MODULE</code>; use <code>import()</code> there. Interop is much better than it was, but older Node versions and "ESM only" packages still cause migration pain.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/packages.html#determining-module-system" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Node.js — Determining module system</span><span class="lc-sub">The exact resolution rules, including the dual-package cases.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/esm.html#interoperability-with-commonjs" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Node.js — ESM and CommonJS interop</span><span class="lc-sub">What can import what, and the named-export limitation that trips people up.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write the same small module twice: once with <code>module.exports</code> / <code>require</code> (CJS) and once with <code>export</code> / <code>import</code> (ESM).</li>
<li>In an ESM file, get <code>__dirname</code> back using <code>import.meta.url</code> and <code>fileURLToPath</code>.</li>
<li>Flip one project between modes by adding/removing <code>"type": "module"</code> in package.json and observe which syntax then works.</li>
</ol>
<p><strong>Done when:</strong> you have the same module in both systems and know which package.json setting selects each.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CommonJS (CJS)</span><span class="v">The original Node module system: <code>require</code> and <code>module.exports</code>.</span></div>
  <div class="kv"><span class="k">ES Modules (ESM)</span><span class="v">The standard system: <code>import</code> and <code>export</code>.</span></div>
  <div class="kv"><span class="k">"type": "module"</span><span class="v">The package.json field that makes .js files ESM.</span></div>
  <div class="kv"><span class="k">.mjs / .cjs</span><span class="v">Extensions that force ESM or CJS regardless of package.json.</span></div>
  <div class="kv"><span class="k">import.meta.url</span><span class="v">The ESM way to find the current file path (no __dirname).</span></div>
  <div class="kv"><span class="k">Named vs default export</span><span class="v">Export several bindings by name, or one default value.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Node supports two module systems: CommonJS (require) and ES Modules (import).</li><li>package.json "type" plus the .mjs/.cjs extensions decide which mode a file is in.</li><li>ESM has no __dirname — rebuild it from import.meta.url when needed.</li><li>Choose ESM for new projects; it is the standard and matches browser JavaScript.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5</span>
<h2>Module: CommonJS và ES Modules</h2>
<p class="lead">Node có <strong>hai</strong> hệ module. CommonJS (<code>require</code>) là hệ nguyên bản; ES Modules (<code>import</code>) là chuẩn mà cả thế giới JavaScript đã hội tụ về. Bạn sẽ gặp cả hai — phần lớn tutorial dùng hệ này, phần lớn dự án mới dùng hệ kia — nên cần nhận ra mình đang ở trong loại file nào.</p>

<h3>Đặt cạnh nhau</h3>
<pre><code class="language-javascript"><span class="tok-comment">// ─── CommonJS ─── math.cjs</span>
<span class="tok-keyword">function</span> <span class="tok-function">add</span>(a, b) { <span class="tok-keyword">return</span> a + b; }
module.exports = { add };

<span class="tok-comment">// dung.cjs</span>
<span class="tok-keyword">const</span> { add } = <span class="tok-function">require</span>(<span class="tok-string">'./math.cjs'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'CJS  :'</span>, <span class="tok-function">add</span>(<span class="tok-number">2</span>, <span class="tok-number">3</span>), <span class="tok-string">'| __dirname có sẵn:'</span>, <span class="tok-keyword">typeof</span> __dirname);</code></pre>
<div class="out">CJS  : 5 | __dirname có sẵn: string</div>
<pre><code class="language-javascript"><span class="tok-comment">// ─── ES Modules ─── math.mjs</span>
<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">add</span>(a, b) { <span class="tok-keyword">return</span> a + b; }

<span class="tok-comment">// dung.mjs</span>
<span class="tok-keyword">import</span> { add } <span class="tok-keyword">from</span> <span class="tok-string">'./math.mjs'</span>;
<span class="tok-function">console.log</span>(<span class="tok-string">'ESM  :'</span>, <span class="tok-function">add</span>(<span class="tok-number">2</span>, <span class="tok-number">3</span>), <span class="tok-string">'| __dirname:'</span>, <span class="tok-keyword">typeof</span> __dirname);
<span class="tok-keyword">const</span> x = <span class="tok-keyword">await</span> Promise.<span class="tok-function">resolve</span>(<span class="tok-string">'top-level await chạy được'</span>);
<span class="tok-function">console.log</span>(<span class="tok-string">'ESM  :'</span>, x);</code></pre>
<div class="out">ESM  : 5 | __dirname: undefined
ESM  : top-level await chạy được</div>
<p>Đã thấy ngay hai khác biệt: ESM <strong>không có <code>__dirname</code></strong>, và ESM cho phép dùng <code>await</code> ngay ở cấp cao nhất của file. CommonJS thì không:</p>
<pre><code class="language-javascript"><span class="tok-comment">// tla.cjs</span>
<span class="tok-keyword">const</span> x = <span class="tok-keyword">await</span> Promise.<span class="tok-function">resolve</span>(<span class="tok-string">'ok'</span>);</code></pre>
<div class="out">SyntaxError: await is only valid in async functions and the top level bodies of modules</div>

<h3>Lấy lại <code>__dirname</code> trong ESM</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { fileURLToPath } <span class="tok-keyword">from</span> <span class="tok-string">'node:url'</span>;
<span class="tok-keyword">import</span> path <span class="tok-keyword">from</span> <span class="tok-string">'node:path'</span>;

<span class="tok-keyword">const</span> __dirname = path.<span class="tok-function">dirname</span>(<span class="tok-function">fileURLToPath</span>(<span class="tok-keyword">import</span>.meta.url));</code></pre>

<h3>Node quyết định file thuộc hệ nào bằng cách nào</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">.mjs</span><span class="v">Luôn là ES module.</span></div>
  <div class="kv"><span class="k">.cjs</span><span class="v">Luôn là CommonJS.</span></div>
  <div class="kv"><span class="k">.js</span><span class="v">Phụ thuộc package.json gần nhất: <code>"type": "module"</code> → ESM, <code>"type": "commonjs"</code> → CommonJS. Không khai <code>type</code> thì Node 22 tự đọc mã: file có <code>import</code> chạy như ESM, còn lại chạy như CommonJS.</span></div>
</div>
<div class="pitfall">Lỗi hay gặp nhất ở khu vực này là: <em>"Cannot use import statement outside a module"</em>. Nó có nghĩa bạn viết <code>import</code> trong một file mà Node đang coi là CommonJS — ở Node 22 điều đó xảy ra khi package.json ghi <code>"type": "commonjs"</code> (file <code>.js</code> không khai <code>type</code> mà có <code>import</code> thì cứ chạy như ESM; các bản Node cũ hơn vẫn ném lỗi này cả ở trường hợp đó). Cách sửa: thêm <code>"type": "module"</code> vào package.json, hoặc đổi đuôi file thành <code>.mjs</code>. Lỗi soi gương của nó — <em>"require is not defined in ES module scope"</em> — nghĩa là ngược lại.</div>

<h3>Nên chọn hệ nào?</h3>
<p><strong>ES Modules, cho mọi thứ mới.</strong> Đó là chuẩn của ngôn ngữ, chạy được cả trên trình duyệt lẫn Node, cho phép top-level await, và cả hệ sinh thái đang dịch chuyển về đó. CommonJS vẫn còn ở khắp nơi trong các gói cũ và tutorial cũ, nên bạn phải đọc được nó — nhưng không cần viết nó nữa.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">import của ESM là tĩnh</span><span class="v">Được phân giải trước khi file chạy — bạn không thể <code>import</code> có điều kiện trong một câu if. Muốn nạp động thì dùng <code>await import('…')</code>.</span></div>
  <div class="kv"><span class="k">ESM bắt buộc ghi đuôi file</span><span class="v"><code>import './math.js'</code> — chứ không phải <code>'./math'</code>. CommonJS dễ tính, ESM thì không.</span></div>
  <div class="kv"><span class="k">Có thể import CJS từ ESM</span><span class="v">Thường dưới dạng default import (named import có thể lỗi). Chiều ngược lại cũng chạy từ Node 22.12: <code>require()</code> nạp được ES module, chỉ lỗi <code>ERR_REQUIRE_ASYNC_MODULE</code> khi nó có top-level <code>await</code>. Các bản Node cũ thì không — đó là lý do vài gói vẫn ghi "ESM only".</span></div>
</div>
<div class="note-ct">Backend của website này đặt <code>"type": "module"</code> — thuần ESM, TypeScript biên dịch ra ESM. Đó chính là lý do các script bảo trì của nó viết bằng <code>import</code> và dùng được <code>await</code> ở cấp cao nhất mà không phải bọc mọi thứ vào một hàm main async.</div>
<h3>Node quyết định một file là CJS hay ESM thế nào</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Phần mở rộng thắng trước tiên</span><span class="lz-d"><code>.mjs</code> luôn là ESM; <code>.cjs</code> luôn là CommonJS. Tường minh, và nó dập tắt câu hỏi mà chẳng cần đọc gì thêm.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Rồi tới trường type trong package.json</span><span class="lz-d"><code>"type": "module"</code> làm mọi file <code>.js</code> trong package đó thành ESM. <code>"commonjs"</code> thì chúng là CJS. Không khai gì, Node 22 soi mã: có cú pháp <code>import</code>/<code>export</code> là ESM, không thì CJS.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">package.json GẦN NHẤT thắng</span><span class="lz-d">Node đi ngược lên từ file đó. Một thư mục con có <code>package.json</code> riêng sẽ đè lên cái ở gốc, và đó là cách một kho chứa được cả hai.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Và hai bên trộn được, có điều kiện</span><span class="lz-d">ESM có thể <code>import</code> CJS. Từ Node 22.12, CJS cũng <code>require()</code> được một ES module — trừ khi module đó (hoặc thứ nó import) dùng top-level <code>await</code>, lúc đó lỗi <code>ERR_REQUIRE_ASYNC_MODULE</code>; hãy dùng <code>import()</code>. Khả năng phối hợp tốt hơn trước nhiều, nhưng các bản Node cũ và gói "ESM only" vẫn gây khó khi chuyển đổi.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/packages.html#determining-module-system" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Node.js — Xác định hệ module</span><span class="lc-sub">Các luật giải chính xác, gồm cả những ca gói kép.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/esm.html#interoperability-with-commonjs" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Node.js — ESM và CommonJS phối hợp</span><span class="lc-sub">Cái gì import được cái gì, và cái giới hạn về named export hay làm người ta vấp.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết cùng một module nhỏ hai lần: một lần bằng <code>module.exports</code> / <code>require</code> (CJS) và một lần bằng <code>export</code> / <code>import</code> (ESM).</li>
<li>Trong một file ESM, lấy lại <code>__dirname</code> bằng <code>import.meta.url</code> và <code>fileURLToPath</code>.</li>
<li>Chuyển một dự án qua lại giữa hai chế độ bằng cách thêm/bỏ <code>"type": "module"</code> trong package.json và xem cú pháp nào khi đó chạy.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có cùng một module ở cả hai hệ và biết thiết lập package.json nào chọn từng cái.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CommonJS (CJS)</span><span class="v">Hệ module gốc của Node: <code>require</code> và <code>module.exports</code>.</span></div>
  <div class="kv"><span class="k">ES Modules (ESM)</span><span class="v">Hệ chuẩn: <code>import</code> và <code>export</code>.</span></div>
  <div class="kv"><span class="k">"type": "module"</span><span class="v">Trường package.json làm cho file .js thành ESM.</span></div>
  <div class="kv"><span class="k">.mjs / .cjs</span><span class="v">Phần mở rộng ép ESM hoặc CJS bất kể package.json.</span></div>
  <div class="kv"><span class="k">import.meta.url</span><span class="v">Cách ESM tìm đường dẫn file hiện tại (không có __dirname).</span></div>
  <div class="kv"><span class="k">Named vs default export</span><span class="v">Xuất nhiều ràng buộc theo tên, hoặc một giá trị mặc định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Node hỗ trợ hai hệ module: CommonJS (require) và ES Modules (import).</li><li>"type" trong package.json cộng phần mở rộng .mjs/.cjs quyết định chế độ của file.</li><li>ESM không có __dirname — dựng lại từ import.meta.url khi cần.</li><li>Chọn ESM cho dự án mới; nó là chuẩn và khớp với JavaScript trình duyệt.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-5-5-es-modules" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 5.5 — ES modules in the browser</span><span class="lc-sub">Exports, run-once state and the real errors: missing .js, file:// blocked</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-9-4-target-lib-module" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">The same rules, as a tsconfig flag — TS 9.4: target, lib, module &amp; noEmit</span><span class="lc-sub">Same: how an import becomes a file, and why a relative import needs its extension. Different: in TypeScript <code>module: nodenext</code> is the flag that makes tsc follow Node’s ESM rules — a bare import is TS2835, and <code>allowImportingTsExtensions</code> lets you write the <code>.ts</code>.</span></span>
  <span class="lc-cta">OPEN TYPESCRIPT LESSON →</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-5-5-es-modules" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 5.5 — ES module trong trình duyệt</span><span class="lc-sub">Export, trạng thái chạy một lần và lỗi thật: thiếu .js, file:// bị chặn</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-9-4-target-lib-module" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cùng luật đó, dưới dạng một cờ tsconfig — TS 9.4: target, lib, module &amp; noEmit</span><span class="lc-sub">Giống: một import thành một tệp ra sao, và vì sao một import tương đối cần phần mở rộng. Khác: trong TypeScript <code>module: nodenext</code> là cờ làm tsc theo luật ESM của Node — một import trần là TS2835, và <code>allowImportingTsExtensions</code> cho bạn viết <code>.ts</code>.</span></span>
  <span class="lc-cta">MỞ BÀI TYPESCRIPT →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 1.6 QUIZ ─────────────────────────── */
    {
      title: '1.6 — Chapter 1 quiz|||1.6 — Kiểm tra chương 1',
      slug: 'nodejs-1-6-quiz',
      type: 'QUIZ',
      description: 'Tám câu kiểm tra lại phạm vi biến, closure, tham chiếu, bất đồng bộ và module.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Eight questions on the whole chapter. Answer from memory first — if you have to look something up, that is exactly the lesson worth re-reading. You can retake it as often as you like; the score is not stored.</p>
<div class="callout ok">Aim for 7/8. Anything below 6 means one of the five lessons did not land — the questions are grouped in lesson order, so the ones you miss point straight at what to revisit.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Tám câu cho toàn chương. Hãy trả lời bằng trí nhớ trước — nếu phải mở lại tra cứu thì đó đúng là bài đáng đọc lại. Bạn làm lại bao nhiêu lần cũng được; điểm không được lưu.</p>
<div class="callout ok">Hãy nhắm 7/8. Dưới 6 nghĩa là một trong năm bài chưa thấm — các câu hỏi xếp theo thứ tự bài, nên câu nào sai sẽ chỉ thẳng vào chỗ cần xem lại.</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'A loop using var creates three setTimeout callbacks printing i. What do they print?|||Một vòng lặp dùng var tạo ba callback setTimeout in ra i. Chúng in ra gì?',
            options: ['0, 1, 2', '3, 3, 3', '2, 2, 2', 'undefined'],
            correctIndex: 1,
            explanation: 'With `var`, all three callbacks share a single `i` variable, and they run after the loop finishes when `i` has already reached `3`, so each logs `3`. Use `let` (or `for...of` with `const`) so each iteration gets its own binding. `0, 1, 2` is what `let` produces, not `var`. `2, 2, 2` misses that `i++` runs one last time before `i < 3` becomes false. `undefined` is wrong because `var` is function-scoped and stays alive in the closure with value `3`.|||Với `var`, cả ba callback dùng chung một biến `i`, và chúng chỉ chạy sau khi vòng lặp kết thúc lúc `i` đã đạt `3`, nên cả ba đều in `3`. Dùng `let` (hoặc `for...of` với `const`) để mỗi vòng có ràng buộc riêng. `0, 1, 2` là kết quả khi dùng `let`, không phải `var`. `2, 2, 2` quên mất `i++` còn tăng `i` lên `3` trước khi điều kiện `i < 3` sai. `undefined` sai vì `var` sống theo phạm vi hàm và vẫn được closure giữ với giá trị `3`.',
            points: 1,
          },
          {
            question: 'What happens when you read a let variable before its declaration line?|||Chuyện gì xảy ra khi bạn đọc một biến let trước dòng khai báo của nó?',
            options: [
              'It returns `undefined` until the declaration runs|||Nó trả về `undefined` cho đến khi dòng khai báo chạy',
              'It returns `null` before the declaration runs|||Nó trả về `null` cho tới khi dòng khai báo chạy',
              'It throws a `ReferenceError` at that read line|||Nó ném ra lỗi `ReferenceError` ngay tại dòng đọc',
              'It silently adds a new property on `globalThis`|||Nó âm thầm tạo một thuộc tính mới trên `globalThis`',
            ],
            correctIndex: 2,
            explanation: 'A `let` binding is hoisted to the top of its block scope, yet it remains in the Temporal Dead Zone (TDZ) until its declaration line executes, so reading it earlier throws a `ReferenceError`. Returning `undefined` is `var` behavior, because `var` is hoisted to its function or global scope and initialized to `undefined`. JavaScript does not auto-initialize variables to `null`, since `null` represents an explicit empty value. Reading a `let` variable also does not add a `globalThis` property; implicit globals occur when assigning to an undeclared identifier in non-strict mode.|||Biến `let` được kéo lên đầu phạm vi khối (hoisting), nhưng nằm trong Vùng chết tạm thời (Temporal Dead Zone) cho tới khi dòng khai báo chạy, nên đọc trước đó sẽ ném `ReferenceError`. Trả về `undefined` là hành vi của `var`, vì `var` được kéo lên đầu phạm vi hàm hoặc toàn cục và gán sẵn `undefined`. JavaScript không tự khởi tạo biến thành `null` vì `null` là giá trị trống do lập trình viên tự gán. Đọc biến `let` cũng không tạo thuộc tính trên `globalThis`; biến toàn cục ngầm xảy ra khi gán vào tên chưa khai báo ở chế độ không strict.',
            points: 1,
          },
          {
            question: 'Given const user = { name: "An" }, which line throws?|||Cho const user = { name: "An" }, dòng nào ném lỗi?',
            options: [
              'user.name = "Binh"',
              'user = {}',
              'Object.freeze(user)',
              'delete user.name',
            ],
            correctIndex: 1,
            explanation: '`const` locks the variable binding so it cannot be reassigned, which is why `user = {}` throws `TypeError: Assignment to constant variable`. It does not make the referenced object immutable, so mutating properties with `user.name = "Binh"` or removing them with `delete user.name` succeeds. `Object.freeze(user)` also runs without throwing; it freezes the object\'s top-level properties in place without reassigning `user`.|||`const` khoá ràng buộc của tên biến để không bị gán lại, nên `user = {}` ném `TypeError: Assignment to constant variable`. Tuy nhiên `const` không làm object trở nên bất biến, nên sửa thuộc tính bằng `user.name = "Binh"` hay xoá bằng `delete user.name` đều chạy bình thường. `Object.freeze(user)` cũng không ném lỗi; nó đóng băng tầng ngoài cùng của object tại chỗ mà không gán lại biến `user`.',
            points: 1,
          },
          {
            question: 'Why does a method lose "this" when passed directly as a callback?|||Vì sao một method bị mất "this" khi được truyền thẳng làm callback?',
            options: [
              'Because `this` is set by the call site, not the definition|||Vì `this` phụ thuộc vào cách gọi hàm, không phải nơi viết',
              'Because passing a method breaks its `this` closure chain|||Vì truyền method đi làm đứt chuỗi closure giữ lấy `this`',
              'Because `this` is cleared once the outer function exits|||Vì `this` bị xoá ngay khi hàm bao ngoài chạy kết thúc',
              'Because strict mode removes `this` from callback calls|||Vì chế độ strict gỡ bỏ `this` khi gọi hàm dạng callback',
            ],
            correctIndex: 0,
            explanation: 'In regular functions, `this` depends on how the function is called: `obj.method()` sets `this` to `obj`, while passing `obj.method` directly invokes it standalone without a receiver. Fix this with `.bind(obj)`, an arrow wrapper `() => obj.method()`, or plain functions without `this`. Closures track lexical variables separately from `this` and stay intact when passed around. Exiting an outer function is not the cause, since synchronous callbacks also lose `this`. Strict mode does not remove `this`; it makes an unbound `this` `undefined` instead of the global object.|||Ở hàm thường, `this` phụ thuộc vào cách gọi: `obj.method()` gán `this` là `obj`, còn truyền thẳng `obj.method` làm callback khiến hàm bị gọi một mình không có đối tượng đứng trước dấu chấm. Cách sửa là dùng `.bind(obj)`, bọc bằng arrow `() => obj.method()`, hoặc viết hàm thuần không dùng `this`. Closure giữ biến độc lập với `this` và không bị đứt khi truyền hàm. Nguyên nhân không phải do hàm ngoài kết thúc vì callback đồng bộ cũng mất `this`. Chế độ strict không gỡ `this`; nó chỉ khiến `this` không ràng buộc thành `undefined` thay vì đối tượng toàn cục.',
            points: 1,
          },
          {
            question: 'After const copy = { ...original }, you change copy.address.city. What happens to original.address.city?|||Sau const copy = { ...original }, bạn đổi copy.address.city. Điều gì xảy ra với original.address.city?',
            options: [
              'It keeps its old value untouched inside `original`|||Nó giữ nguyên giá trị cũ bên trong `original`',
              'It updates to match the new value assigned via `copy`|||Nó cập nhật theo giá trị mới vừa gán qua `copy`',
              'It turns into `undefined` after editing via `copy`|||Nó biến thành `undefined` khi sửa qua `copy`',
              'It throws a `TypeError` on the nested `copy` write|||Nó ném lỗi `TypeError` khi ghi lồng ở `copy`',
            ],
            correctIndex: 1,
            explanation: 'Object spread (`{ ...original }`) performs a shallow copy: it creates a new top-level object, but nested objects like `address` are still copied by reference. Because `copy.address` and `original.address` point to the same object on the heap, changing `copy.address.city` also updates `original.address.city` (use `structuredClone(original)` when you need a deep copy). It does not stay unchanged because spread does not clone nested levels. Mutating a shared nested property neither resets it to `undefined` nor throws a `TypeError` (`const` locks the `copy` binding, not nested properties).|||Toán tử spread (`{ ...original }`) chỉ sao chép nông một tầng: nó tạo object mới ở tầng ngoài, còn các object lồng như `address` vẫn được chép theo tham chiếu. Vì `copy.address` và `original.address` trỏ tới cùng một object trên heap, sửa `copy.address.city` sẽ làm `original.address.city` đổi theo (dùng `structuredClone(original)` khi cần sao chép sâu). Giá trị cũ không giữ nguyên vì spread không nhân bản tầng lồng. Việc sửa thuộc tính lồng cũng không biến nó thành `undefined` và không ném `TypeError` vì `const` chỉ khoá tên biến `copy`, không khoá nội dung bên trong.',
            points: 1,
          },
          {
            question: 'An async function is called WITHOUT await. What does the variable hold?|||Một hàm async được gọi mà KHÔNG có await. Biến nhận được giữ cái gì?',
            options: [
              'The resolved value from the `return` statement|||Giá trị đã giải quyết từ câu lệnh `return` của hàm',
              'An `undefined` value until the work finishes|||Giá trị `undefined` cho tới khi công việc xong',
              'A `Promise` object wrapping the future result|||Một đối tượng `Promise` đại diện kết quả sau này',
              'A reference to the `async` function itself|||Tham chiếu tới chính hàm `async` vừa được gọi',
            ],
            correctIndex: 2,
            explanation: 'An `async` function immediately returns a `Promise` (typically pending while it waits on async work), and without `await` the variable stores that `Promise` itself—serializing it to JSON even produces `{}` as a classic bug. You need `await` (or `.then()`) to unwrap the resolved value from `return`. It does not return `undefined` while waiting, because the `async` call returns a `Promise` right away. Calling the function with `()` executes it rather than returning a reference to the function itself.|||Một hàm `async` trả về ngay lập tức một `Promise` (thường ở trạng thái pending khi đang chờ tác vụ bất đồng bộ); gọi mà không có `await` khiến biến giữ chính `Promise` đó, và nếu đưa vào JSON sẽ thành `{}`. Để lấy giá trị đã giải quyết từ `return`, bạn phải dùng `await` (hoặc `.then()`). Biến không giữ `undefined`, vì lời gọi `async` trả về `Promise` ngay lập tức thay vì đợi xong mới có giá trị. Có dấu `()` nghĩa là hàm đã được gọi thực thi, không phải trả về tham chiếu tới chính hàm đó.',
            points: 1,
          },
          {
            question: 'You must run 3 independent queries. Which is correct AND fastest?|||Bạn phải chạy 3 truy vấn độc lập nhau. Cách nào vừa đúng vừa nhanh nhất?',
            options: [
              'await q1(); await q2(); await q3();',
              'await Promise.all([q1(), q2(), q3()]);',
              'q1(); q2(); q3();  // no await|||q1(); q2(); q3();  // không await',
              'arr.forEach(async q => await q());',
            ],
            correctIndex: 1,
            explanation: '`await Promise.all([q1(), q2(), q3()])` starts all three independent queries concurrently and waits until all finish, so total time is roughly the slowest query rather than the sum of all three. Chaining `await q1(); await q2(); await q3();` works but runs them sequentially, wasting time waiting for each one before starting the next. Calling `q1(); q2(); q3();` without `await` does not wait for completion and leaves rejections unhandled. `arr.forEach(async q => await q())` is a classic trap because `forEach` ignores returned Promises and does not wait for them.|||`await Promise.all([q1(), q2(), q3()])` khởi động cả ba truy vấn độc lập cùng lúc và đợi tất cả hoàn thành, nên tổng thời gian chỉ xấp xỉ truy vấn chậm nhất thay vì cộng dồn cả ba. Viết `await q1(); await q2(); await q3();` vẫn chạy đúng nhưng tuần tự, mất thời gian chờ từng cái xong mới chạy cái tiếp theo. Gọi `q1(); q2(); q3();` không có `await` sẽ không chờ kết quả và để lọt lỗi rejection không ai xử lý. `arr.forEach(async q => await q())` là cái bẫy kinh điển vì `forEach` bỏ qua Promise trả về và không hề chờ.',
            points: 1,
          },
          {
            question: 'You wrote import in a .js file and got "Cannot use import statement outside a module". Why?|||Bạn viết import trong file .js và nhận lỗi "Cannot use import statement outside a module". Vì sao?',
            options: [
              'Node requires the `.cjs` extension for `import`|||Node đòi dùng phần mở rộng `.cjs` để chạy `import`',
              'Node is treating this `.js` file as CommonJS|||Node đang coi file `.js` này thuộc hệ CommonJS',
              'Node expects `import` inside an `async` function|||Node yêu cầu đặt `import` bên trong một hàm `async`',
              'Node disables ESM syntax in plain `.js` files|||Node không cho chạy cú pháp ESM ở file đuôi `.js`',
            ],
            correctIndex: 1,
            explanation: 'That error appears when you use ES Module `import` syntax in a file Node parses as CommonJS, such as when the nearest `package.json` sets `"type": "commonjs"` (or omits `"type"` on older Node versions). Fix it by setting `"type": "module"` in `package.json` or renaming the file to `.mjs`. Plain `.js` files do support ESM once configured (and Node 22 can even auto-detect ESM when `"type"` is omitted). `.cjs` forces CommonJS rather than ESM. Requiring an `async` function applies to `await` in CommonJS, not static `import`, which must stay at the top level of an ES module.|||Lỗi này xuất hiện khi bạn dùng cú pháp `import` của ES Modules trong một file mà Node đang xử lý như CommonJS, ví dụ `package.json` gần nhất ghi `"type": "commonjs"` (hoặc không khai `"type"` trên bản Node cũ). Cách sửa là đặt `"type": "module"` trong `package.json` hoặc đổi đuôi file thành `.mjs`. File `.js` vẫn chạy được ESM khi cấu hình đúng (Node 22 còn tự nhận ESM nếu không khai `"type"`). Đuôi `.cjs` ép chạy CommonJS chứ không phải ESM. Yêu cầu nằm trong hàm `async` là của `await` ở CommonJS, còn `import` tĩnh phải nằm ở cấp cao nhất của ES module.',
            points: 1,
          },
        ],
      },
    },
  ],
};
