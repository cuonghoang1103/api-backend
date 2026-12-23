/**
 * Node.js — Chương 5: Express, bộ khung của mọi API.
 * Mọi output trong chương này đo thật: Node v22.21.0, express 5.2.1 và 4.22.2.
 */
import G051 from './giang/node-05-1.mjs';

import G052 from './giang/node-05-2.mjs';
import G053 from './giang/node-05-3.mjs';
import G054 from './giang/node-05-4.mjs';
import G055 from './giang/node-05-5.mjs';
const REF = '?ref=%2Fcourses%2Fnodejs%2Flearn&reflabel=Node.js';

export default {
  title: 'Chapter 5 — Express, the skeleton of every API|||Chương 5 — Express, bộ khung của mọi API',
  description: 'Routing, middleware, xử lý lỗi tập trung và một Notes API hoàn chỉnh — bốn thứ mà mọi backend Node đều dựng lại.',
  lessons: [
    /* ─────────────────────────── 5.1 ─────────────────────────── */
    {
      title: '5.1 — From raw http to Express|||5.1 — Từ http thuần tới Express',
      slug: 'nodejs-5-1-tu-http-toi-express',
      type: 'VIDEO',
      description: 'Bốn nỗi khổ của http thuần ở bài 3.5 và cách Express xoá từng cái — kèm phép đếm dòng code thật.',
      content: `${G051}

<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1</span>
<h2>From raw <code>http</code> to Express</h2>
<p class="lead">At the end of lesson 3.5 we had a working HTTP server written with nothing but the core <code>http</code> module — and a list of four things that were painful. This chapter is that list, crossed out one item at a time. Express is not magic: everything it does, you could write yourself. The point is that you would write it the same way every time, badly, in every project.</p>

<h3>The four pains, restated</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">1. Routing by hand</span><span class="v">A pile of <code>if (req.method === 'GET' &amp;&amp; url.pathname === …)</code>. Path parameters mean splitting strings yourself.</span></div>
  <div class="kv"><span class="k">2. Reading the body</span><span class="v">Bodies arrive as a stream. Every route needs the same collect-chunks-then-<code>JSON.parse</code> dance, plus a size limit so nobody can send you a 2GB request.</span></div>
  <div class="kv"><span class="k">3. Repeating yourself for cross-cutting work</span><span class="v">Logging, auth, CORS — needed by every route, with no place to put them once.</span></div>
  <div class="kv"><span class="k">4. Errors everywhere</span><span class="v">A <code>throw</code> inside a handler kills the whole process, so every route ends up wrapped in its own try/catch.</span></div>
</div>

<h3>Installing it</h3>
<pre><code class="language-javascript">npm init -y
npm i express
node -e "console.log(require('express/package.json').version)"</code></pre>
<div class="out">5.2.1</div>
<p>Measured on the same machine, right after that install:</p>
<div class="out">packages in node_modules : 65
node_modules size        : 3.7M</div>
<p>Chapter 4 taught you to look at that number rather than ignore it. 65 packages is a real supply-chain surface — but it is also the entire HTTP layer of a production API, and it is the single most reviewed piece of code in the Node ecosystem.</p>
<div class="callout"><strong>Express 5 vs Express 4.</strong> Express 5 became the default <code>latest</code> tag on npm and most tutorials on the internet still show version 4. Two differences matter enough to mention now: v5 forwards errors from <code>async</code> handlers automatically (lesson 5.4 proves it with a hanging request), and wildcard routes changed from <code>*</code> to a named <code>*splat</code> (lesson 5.2). If you land on an old tutorial and something does not behave, check the version first.</div>

<h3>Your first Express app</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> express <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;

<span class="tok-keyword">const</span> app = express();

app.<span class="tok-fn">get</span>(<span class="tok-string">'/health'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">json</span>({ status: <span class="tok-string">'ok'</span>, uptime: <span class="tok-number">1.23</span> });
});

app.<span class="tok-fn">get</span>(<span class="tok-string">'/text'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">send</span>(<span class="tok-string">'xin chao'</span>);
});

app.<span class="tok-fn">get</span>(<span class="tok-string">'/created'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">status</span>(<span class="tok-number">201</span>).<span class="tok-fn">json</span>({ id: <span class="tok-number">7</span> });
});

app.<span class="tok-fn">listen</span>(<span class="tok-number">3000</span>, () =&gt; <span class="tok-fn">console</span>.log(<span class="tok-string">'listening on 3000'</span>));</code></pre>
<p>Nine meaningful lines. Now look at what those nine lines actually produce on the wire — this is <code>curl -i</code>, headers included, run against the server above:</p>
<pre><code class="language-bash">curl -i http://localhost:3000/health</code></pre>
<div class="out">HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-2xe9J8/s3zIFjfNNUDIyJOIy4PQ"
Date: Mon, 27 Jul 2026 15:28:34 GMT
Connection: keep-alive

{"status":"ok","uptime":1.23}</div>
<p>You wrote <code>res.json({...})</code>. Express serialised the object, set <code>Content-Type</code>, computed <code>Content-Length</code>, and generated an <code>ETag</code> so a repeat request can be answered with 304 and zero bytes of body. In lesson 3.5 you did the first three by hand and skipped the fourth.</p>

<h3><code>res.json</code> vs <code>res.send</code> — not the same thing</h3>
<pre><code class="language-bash">curl -i http://localhost:3000/text</code></pre>
<div class="out">HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 8

xin chao</div>
<div class="pitfall"><code>res.send()</code> guesses the content type from the argument: a string becomes <strong><code>text/html</code></strong>, an object becomes JSON, a Buffer becomes <code>application/octet-stream</code>. That <code>text/html</code> is a real source of confusion — a frontend calling <code>await r.json()</code> on it will throw. For an API, use <code>res.json()</code> everywhere and never think about it again.</div>
<div class="kv-grid">
  <div class="kv"><span class="k">res.json(obj)</span><span class="v">Always <code>application/json</code>. Uses <code>JSON.stringify</code> under the hood, so <code>undefined</code> fields disappear and <code>Date</code> becomes an ISO string.</span></div>
  <div class="kv"><span class="k">res.status(n)</span><span class="v">Only sets the code; it does not send. Chain it: <code>res.status(201).json(...)</code>.</span></div>
  <div class="kv"><span class="k">res.sendStatus(n)</span><span class="v">Sets the code AND sends its text ("Created"). Different function, easily confused with the one above.</span></div>
  <div class="kv"><span class="k">res.end()</span><span class="v">Ends with no body — the correct partner for 204 No Content.</span></div>
</div>

<h3>What you get for free on an unknown route</h3>
<pre><code class="language-bash">curl -i http://localhost:3000/does-not-exist</code></pre>
<div class="out">HTTP/1.1 404 Not Found
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8

&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;…</div>
<p>Express answers unmatched requests with a 404 HTML page. For a JSON API that is the wrong shape — your frontend expects <code>{ error: … }</code> and receives HTML. Lesson 5.4 replaces it with a JSON 404 handler. Notice this is already a lesson in how Express is built: it gives you a default, and every default is replaceable.</p>

<h3>Does it actually save code? Let us count</h3>
<p>The same Notes API — list, read, create, update, delete, with JSON parsing, a body size limit and 404s — written twice, once with the core <code>http</code> module and once with Express. Non-blank lines, counted with <code>grep -cve '^\\s*$'</code>:</p>
<div class="out">raw http, single file                     : 67 lines
  ├─ pure plumbing (send/readJson/dispatch): 27 lines
  └─ your actual business rules            : 40 lines

express
  ├─ routes/notes.routes.js (the 5 routes) : 32 lines
  ├─ app.js (wiring)                       : 15 lines
  ├─ middleware/errors.js                  : 20 lines
  └─ middleware/logger.js                  :  8 lines</div>
<p>Read that honestly: the totals are almost identical. Express did <em>not</em> make the program shorter — and anyone selling you a framework on line count is selling you something. What changed is <strong>which</strong> lines you own. In the raw version, 27 of 67 lines are plumbing you must get right and will copy into your next project. In the Express version those 27 lines are gone, replaced by <code>express.json()</code> and <code>Router()</code>, and the 20 lines of error handling are shared by every route you will ever add — while the raw version's plumbing grows with each one.</p>
<div class="callout ok">A better way to judge a framework: what does adding the <em>eleventh</em> route cost? In Express it costs three lines in a router file. In the raw version it costs another branch in an ever-growing <code>if</code> chain that already handles method, path segments, body reading and errors.</div>

<h3>The mistake everyone makes in week one</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/double'</span>, (req, res) =&gt; {
  <span class="tok-keyword">if</span> (!req.query.token) res.<span class="tok-fn">status</span>(<span class="tok-number">401</span>).<span class="tok-fn">json</span>({ error: <span class="tok-string">'Unauthorized'</span> });  <span class="tok-comment">// no return!</span>
  res.<span class="tok-fn">json</span>({ secret: <span class="tok-string">'private data'</span> });
});</code></pre>
<div class="out">client sees : {"error":"Unauthorized"}   [401]
server logs : [error handler] ERR_HTTP_HEADERS_SENT</div>
<div class="pitfall">The client got the right answer, so this bug hides for months. But the handler kept running and tried to send a second response; Node raised <code>ERR_HTTP_HEADERS_SENT</code> into the error handler. On a route where the second <code>res.json</code> came before an expensive database write, you would also be doing that write for a request you had already rejected. Rule: <strong>every <code>res.*</code> that ends a request gets a <code>return</code> in front of it</strong>, unless it is the last statement in the function.</div>
<div class="note-ct">Every API on cuongthai.com is an Express app of exactly this shape: one <code>app</code>, a stack of middleware, routers mounted under <code>/api/v1/…</code>, then a JSON 404 and one error handler at the bottom. The chapters after this one only add layers to that skeleton — database, auth, uploads, realtime — they never replace it.</div>
<h3>What Express removes, pain by pain</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Routing</span><span class="lz-d"><code>app.get('/notes/:id')</code> instead of parsing <code>req.url</code> and branching. Path parameters arrive parsed.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Body parsing</span><span class="lz-d"><code>express.json()</code> collects the stream and parses it, and answers 400 on malformed JSON instead of crashing the handler.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Middleware</span><span class="lz-d">A chain each request passes through. Authentication, logging and rate limiting become one line each rather than a call at the top of every handler.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Error handling</span><span class="lz-d">A four-argument handler catches what the chain throws — so one throw does not take the process down. Async handlers still need wrapping before Express 5.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Express.js Core Concepts</span><span class="lc-sub">10 exercises on app setup, routing and responses.</span></span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Rebuild the 3.5 raw-http server in Express: a <code>GET /health</code> returning JSON and an automatic 404 — then count the lines against the raw version.</li>
<li>Compare <code>res.json({...})</code> and <code>res.send("...")</code>: inspect the Content-Type header each sets.</li>
<li>Install Express with <code>npm i express</code> and start the app with an npm script.</li>
</ol>
<p><strong>Done when:</strong> your Express version is shorter than the raw one and you can say what res.json sets that res.send does not.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Express</span><span class="v">A minimal web framework on top of the http module.</span></div>
  <div class="kv"><span class="k">app</span><span class="v">The Express application object you attach routes to.</span></div>
  <div class="kv"><span class="k">res.json</span><span class="v">Sends JSON and sets Content-Type: application/json.</span></div>
  <div class="kv"><span class="k">res.send</span><span class="v">Sends a response, guessing the Content-Type from the body.</span></div>
  <div class="kv"><span class="k">Automatic 404</span><span class="v">Express answers unmatched routes without you writing it.</span></div>
  <div class="kv"><span class="k">app.listen</span><span class="v">Starts the server on a port.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Express sits on the http module and removes the four pains of raw http.</li><li>res.json sets the JSON Content-Type for you; res.send guesses from the body.</li><li>Unmatched routes get a 404 for free, no hand-written branch needed.</li><li>It genuinely cuts code — the same API is far shorter than the raw version.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1</span>
<h2>Từ <code>http</code> thuần tới Express</h2>
<p class="lead">Cuối bài 3.5 ta đã có một HTTP server chạy được, viết bằng đúng module lõi <code>http</code> — kèm một danh sách bốn thứ rất cực. Chương này chính là danh sách đó, gạch bỏ từng dòng một. Express không phải phép màu: mọi việc nó làm, bạn tự viết được hết. Vấn đề là bạn sẽ viết đi viết lại y hệt nhau, một cách cẩu thả, ở mọi dự án.</p>

<h3>Nhắc lại bốn nỗi khổ</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">1. Tự định tuyến bằng tay</span><span class="v">Một đống <code>if (req.method === 'GET' &amp;&amp; url.pathname === …)</code>. Muốn có tham số trên đường dẫn thì phải tự cắt chuỗi.</span></div>
  <div class="kv"><span class="k">2. Tự đọc body</span><span class="v">Body đến dưới dạng luồng. Route nào cũng phải lặp lại điệu nhảy gom-chunk-rồi-<code>JSON.parse</code>, cộng thêm giới hạn dung lượng để không ai gửi cho bạn một request 2GB.</span></div>
  <div class="kv"><span class="k">3. Lặp lại phần việc cắt ngang</span><span class="v">Ghi log, xác thực, CORS — route nào cũng cần, mà chẳng có chỗ nào để viết một lần.</span></div>
  <div class="kv"><span class="k">4. Lỗi rải khắp nơi</span><span class="v">Một câu <code>throw</code> trong handler giết cả tiến trình, nên cuối cùng route nào cũng phải tự bọc try/catch riêng.</span></div>
</div>

<h3>Cài đặt</h3>
<pre><code class="language-javascript">npm init -y
npm i express
node -e "console.log(require('express/package.json').version)"</code></pre>
<div class="out">5.2.1</div>
<p>Đo ngay trên cùng máy, sau đúng lệnh cài đó:</p>
<div class="out">số gói trong node_modules : 65
dung lượng node_modules  : 3.7M</div>
<p>Chương 4 đã dạy bạn nhìn vào con số này thay vì lờ nó đi. 65 gói là một bề mặt chuỗi cung ứng thật — nhưng đó cũng là toàn bộ tầng HTTP của một API production, và là đoạn code được nhiều người soi nhất trong cả hệ sinh thái Node.</p>
<div class="callout"><strong>Express 5 và Express 4.</strong> Express 5 đã là bản <code>latest</code> mặc định trên npm, trong khi phần lớn bài hướng dẫn ngoài internet vẫn đang là bản 4. Có hai khác biệt đáng nói ngay: v5 <strong>tự động chuyển lỗi từ handler <code>async</code></strong> sang error handler (bài 5.4 sẽ chứng minh bằng một request bị treo), và route ký tự đại diện đổi từ <code>*</code> sang dạng có tên <code>*splat</code> (bài 5.2). Nếu bạn đọc một bài cũ mà thấy chạy không đúng, việc đầu tiên là kiểm tra phiên bản.</div>

<h3>Ứng dụng Express đầu tiên</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> express <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;

<span class="tok-keyword">const</span> app = express();

app.<span class="tok-fn">get</span>(<span class="tok-string">'/health'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">json</span>({ status: <span class="tok-string">'ok'</span>, uptime: <span class="tok-number">1.23</span> });
});

app.<span class="tok-fn">get</span>(<span class="tok-string">'/text'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">send</span>(<span class="tok-string">'xin chao'</span>);
});

app.<span class="tok-fn">get</span>(<span class="tok-string">'/created'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">status</span>(<span class="tok-number">201</span>).<span class="tok-fn">json</span>({ id: <span class="tok-number">7</span> });
});

app.<span class="tok-fn">listen</span>(<span class="tok-number">3000</span>, () =&gt; <span class="tok-fn">console</span>.log(<span class="tok-string">'listening on 3000'</span>));</code></pre>
<p>Chín dòng có nghĩa. Giờ hãy xem chín dòng đó thật sự tạo ra cái gì trên đường truyền — đây là <code>curl -i</code>, có kèm header, chạy thật với server ở trên:</p>
<pre><code class="language-bash">curl -i http://localhost:3000/health</code></pre>
<div class="out">HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-2xe9J8/s3zIFjfNNUDIyJOIy4PQ"
Date: Mon, 27 Jul 2026 15:28:34 GMT
Connection: keep-alive

{"status":"ok","uptime":1.23}</div>
<p>Bạn chỉ viết <code>res.json({...})</code>. Express đã tự chuyển object thành chuỗi, đặt <code>Content-Type</code>, tính <code>Content-Length</code>, và sinh ra <code>ETag</code> để lần gọi sau có thể trả 304 với body rỗng. Ở bài 3.5 bạn làm ba việc đầu bằng tay, còn việc thứ tư thì bỏ qua.</p>

<h3><code>res.json</code> và <code>res.send</code> — không phải một</h3>
<pre><code class="language-bash">curl -i http://localhost:3000/text</code></pre>
<div class="out">HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 8

xin chao</div>
<div class="pitfall"><code>res.send()</code> tự đoán kiểu nội dung theo tham số: chuỗi thành <strong><code>text/html</code></strong>, object thành JSON, Buffer thành <code>application/octet-stream</code>. Cái <code>text/html</code> đó gây nhầm lẫn thật sự — frontend gọi <code>await r.json()</code> lên nó sẽ ném lỗi. Với một API, hãy dùng <code>res.json()</code> ở mọi chỗ và không bao giờ phải nghĩ về chuyện này nữa.</div>
<div class="kv-grid">
  <div class="kv"><span class="k">res.json(obj)</span><span class="v">Luôn là <code>application/json</code>. Bên trong dùng <code>JSON.stringify</code>, nên trường <code>undefined</code> biến mất và <code>Date</code> thành chuỗi ISO.</span></div>
  <div class="kv"><span class="k">res.status(n)</span><span class="v">Chỉ đặt mã, KHÔNG gửi. Phải nối chuỗi: <code>res.status(201).json(...)</code>.</span></div>
  <div class="kv"><span class="k">res.sendStatus(n)</span><span class="v">Đặt mã VÀ gửi luôn phần chữ ("Created"). Là hàm khác, rất dễ nhầm với hàm trên.</span></div>
  <div class="kv"><span class="k">res.end()</span><span class="v">Kết thúc mà không có body — đúng cặp với mã 204 No Content.</span></div>
</div>

<h3>Bạn được tặng gì khi route không tồn tại</h3>
<pre><code class="language-bash">curl -i http://localhost:3000/does-not-exist</code></pre>
<div class="out">HTTP/1.1 404 Not Found
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8

&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;…</div>
<p>Express trả lời request không khớp bằng một trang HTML 404. Với một API JSON thì đó là hình dạng sai — frontend chờ <code>{ error: … }</code> mà nhận về HTML. Bài 5.4 sẽ thay nó bằng một handler 404 dạng JSON. Để ý rằng đây đã là một bài học về cách Express được thiết kế: nó cho bạn một mặc định, và mọi mặc định đều thay được.</p>

<h3>Nó có thật sự tiết kiệm code không? Đếm thử</h3>
<p>Cùng một Notes API — liệt kê, đọc, tạo, sửa, xoá, có phân tích JSON, có giới hạn dung lượng body và có 404 — viết hai lần, một lần bằng module <code>http</code> lõi và một lần bằng Express. Đếm số dòng không rỗng bằng <code>grep -cve '^\\s*$'</code>:</p>
<div class="out">http thuần, một file                       : 67 dòng
  ├─ ống nước thuần tuý (send/readJson/dispatch): 27 dòng
  └─ nghiệp vụ thật sự của bạn              : 40 dòng

express
  ├─ routes/notes.routes.js (đúng 5 route)  : 32 dòng
  ├─ app.js (lắp ráp)                       : 15 dòng
  ├─ middleware/errors.js                   : 20 dòng
  └─ middleware/logger.js                   :  8 dòng</div>
<p>Hãy đọc con số này một cách trung thực: tổng số dòng gần như bằng nhau. Express <em>không</em> làm chương trình ngắn đi — và ai bán cho bạn một framework bằng lý lẽ "ít dòng hơn" thì đang bán cho bạn một thứ khác. Cái thay đổi là <strong>bạn sở hữu những dòng NÀO</strong>. Ở bản thuần, 27 trong 67 dòng là ống nước mà bạn phải làm cho đúng và sẽ copy sang dự án tiếp theo. Ở bản Express, 27 dòng đó biến mất, đổi lấy <code>express.json()</code> và <code>Router()</code>, còn 20 dòng xử lý lỗi thì được dùng chung cho mọi route bạn thêm về sau — trong khi ống nước của bản thuần thì phình to theo từng route mới.</p>
<div class="callout ok">Có một cách đánh giá framework tốt hơn: thêm route <em>thứ mười một</em> tốn bao nhiêu? Với Express là ba dòng trong một file router. Với bản thuần là thêm một nhánh nữa vào chuỗi <code>if</code> vốn đã phải gánh cả method, cắt đường dẫn, đọc body lẫn bắt lỗi.</div>

<h3>Lỗi mà ai cũng mắc trong tuần đầu</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/double'</span>, (req, res) =&gt; {
  <span class="tok-keyword">if</span> (!req.query.token) res.<span class="tok-fn">status</span>(<span class="tok-number">401</span>).<span class="tok-fn">json</span>({ error: <span class="tok-string">'Unauthorized'</span> });  <span class="tok-comment">// thiếu return!</span>
  res.<span class="tok-fn">json</span>({ secret: <span class="tok-string">'dữ liệu riêng tư'</span> });
});</code></pre>
<div class="out">client nhận : {"error":"Unauthorized"}   [401]
server log  : [error handler] ERR_HTTP_HEADERS_SENT</div>
<div class="pitfall">Client nhận đúng kết quả, nên con bug này nằm im hàng tháng trời. Nhưng handler vẫn chạy tiếp và cố gửi phản hồi thứ hai; Node ném <code>ERR_HTTP_HEADERS_SENT</code> vào error handler. Ở một route mà lệnh <code>res.json</code> thứ hai nằm sau một phép ghi cơ sở dữ liệu tốn kém, bạn còn đang thực hiện phép ghi đó cho một request mà mình đã từ chối. Quy tắc: <strong>mọi lệnh <code>res.*</code> kết thúc request đều phải có <code>return</code> đứng trước</strong>, trừ khi nó là câu lệnh cuối cùng của hàm.</div>
<div class="note-ct">Mọi API trên cuongthai.com đều là một ứng dụng Express đúng hình dạng này: một <code>app</code>, một chồng middleware, các router gắn dưới <code>/api/v1/…</code>, rồi một 404 dạng JSON và một error handler ở đáy. Các chương sau chỉ thêm tầng vào bộ khung đó — cơ sở dữ liệu, xác thực, tải file, realtime — chứ không bao giờ thay thế nó.</div>
<h3>Express gỡ bỏ những gì, theo từng nỗi đau</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Định tuyến</span><span class="lz-d"><code>app.get('/notes/:id')</code> thay vì phân tích <code>req.url</code> rồi rẽ nhánh. Tham số đường dẫn tới nơi đã được phân tích sẵn.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Phân tích thân request</span><span class="lz-d"><code>express.json()</code> gom cái luồng lại rồi phân tích, và trả về 400 khi JSON sai định dạng thay vì làm sập handler.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Middleware</span><span class="lz-d">Một chuỗi mà mọi request đi qua. Xác thực, ghi log và giới hạn tần suất mỗi thứ thành một dòng thay vì một lời gọi ở đầu mỗi handler.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xử lý lỗi</span><span class="lz-d">Một handler bốn đối số hứng thứ mà cái chuỗi ném ra — nên một lệnh ném lỗi không hạ được cả tiến trình. Handler async vẫn cần bọc lại nếu chưa lên Express 5.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Kiến thức cốt lõi Express.js</span><span class="lc-sub">10 bài tập về khởi tạo app, định tuyến và phản hồi.</span></span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng lại server http trần của bài 3.5 bằng Express: một <code>GET /health</code> trả JSON và một 404 tự động — rồi đếm số dòng so với bản trần.</li>
<li>So <code>res.json({...})</code> và <code>res.send("...")</code>: xem header Content-Type mỗi cái đặt.</li>
<li>Cài Express bằng <code>npm i express</code> và khởi động app bằng một npm script.</li>
</ol>
<p><strong>Đạt khi:</strong> bản Express ngắn hơn bản trần và bạn nói được res.json đặt gì mà res.send không.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Express</span><span class="v">Một framework web tối giản nằm trên module http.</span></div>
  <div class="kv"><span class="k">app</span><span class="v">Object ứng dụng Express mà bạn gắn route vào.</span></div>
  <div class="kv"><span class="k">res.json</span><span class="v">Gửi JSON và đặt Content-Type: application/json.</span></div>
  <div class="kv"><span class="k">res.send</span><span class="v">Gửi một phản hồi, đoán Content-Type từ body.</span></div>
  <div class="kv"><span class="k">404 tự động</span><span class="v">Express trả route không khớp mà bạn không phải viết.</span></div>
  <div class="kv"><span class="k">app.listen</span><span class="v">Khởi động server trên một cổng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Express nằm trên module http và bỏ bốn nỗi khổ của http trần.</li><li>res.json đặt Content-Type JSON giúp bạn; res.send đoán từ body.</li><li>Route không khớp được 404 miễn phí, không cần nhánh viết tay.</li><li>Nó thật sự cắt code — cùng một API ngắn hơn bản trần nhiều.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 5.2 ─────────────────────────── */
    {
      title: '5.2 — Routing: params, query and Router|||5.2 — Định tuyến: params, query và Router',
      slug: 'nodejs-5-2-dinh-tuyen',
      type: 'VIDEO',
      description: 'Cách Express khớp đường dẫn, vì sao thứ tự khai báo route là một loại bug, và cách tách route ra file bằng express.Router().',
      content: `${G052}

<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2</span>
<h2>Routing: params, query and <code>Router</code></h2>
<p class="lead">A route is a pair — a method and a path — plus a function. Express keeps them in an ordered list and walks that list top to bottom for every request. Almost everything surprising about routing follows from those two words: <strong>ordered list</strong>.</p>

<h3>The anatomy of a route</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Request arrives</div><div class="lz-d"><code>GET /notes/42?full=1</code></div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Express walks the stack</div><div class="lz-d">in declaration order, top to bottom</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">First match wins</div><div class="lz-d">the first entry whose method AND path match</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">Handler runs</div><div class="lz-d"><code>req.params</code> and <code>req.query</code> are filled in</div></div>
</div>
<pre><code>app.get('/notes/:id', handler)
     │      │       └── path pattern
     │      └── HTTP method: get post put patch delete all
     └── the app (or a Router)</code></pre>

<h3>Path parameters</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/:id'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">json</span>({ params: req.params, query: req.query });
});</code></pre>
<pre><code class="language-bash">curl /notes/42</code></pre>
<div class="out">{"handler":":id","params":{"id":"42"},"query":{}}</div>
<div class="callout warn"><code>req.params.id</code> is the <strong>string</strong> <code>"42"</code>, never the number 42. A URL has no types. <code>Number(req.params.id)</code> is not optional — and neither is checking the result, because <code>Number('abc')</code> is <code>NaN</code> and <code>NaN</code> passed to a database query is a 500 waiting to happen.</div>

<h3>The ordering bug — a live demonstration</h3>
<p>Two routes, declared in the wrong order on purpose:</p>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/:id'</span>, (req, res) =&gt; res.json({ handler: <span class="tok-string">':id'</span>, params: req.params }));
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/new'</span>, (req, res) =&gt; res.json({ handler: <span class="tok-string">'new'</span> }));</code></pre>
<pre><code class="language-bash">curl /notes/new</code></pre>
<div class="out">{"handler":":id","params":{"id":"new"}}</div>
<p>The "new note" page is gone. Express never even looked at the second route: <code>/notes/:id</code> came first in the list and <code>:id</code> happily matched the literal segment <code>new</code>. In a real app the handler would then run <code>SELECT * FROM notes WHERE id = Number('new')</code> and return a 404 or a 500, and you would spend an hour debugging the database.</p>
<pre><code class="language-typescript"><span class="tok-comment">// correct: specific routes BEFORE parameterised ones</span>
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/new'</span>, …);
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/:id'</span>, …);</code></pre>
<div class="out">GET /notes/new → {"handler":"new"}
GET /notes/42  → {"handler":":id","id":"42"}</div>
<div class="pitfall">This class of bug scales badly: the more routes a file has, the more likely a broad pattern shadows a narrow one, and nothing warns you — there is no compile step and no duplicate-route error. The habit that prevents it: <strong>inside a resource, declare from most specific to least specific</strong>, and keep each resource in its own router file so the list stays short enough to read.</div>

<h3>The query string</h3>
<pre><code class="language-bash">curl "/search?q=node&amp;tags=a&amp;tags=b&amp;page=2"</code></pre>
<div class="out">{"q":"node","tags":["a","b"],"page":"2"}</div>
<p>Three things to notice, all of which have caused production incidents:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Everything is a string</span><span class="v"><code>page</code> is <code>"2"</code>. <code>"2" + 1</code> is <code>"21"</code>. Always convert, always with a default: <code>Number(req.query.page ?? 1)</code>.</span></div>
  <div class="kv"><span class="k">A repeated key becomes an array</span><span class="v"><code>tags=a&amp;tags=b</code> gives <code>["a","b"]</code>. A single <code>tags=a</code> gives the string <code>"a"</code>. Code written against one shape breaks on the other — an attacker can flip the type of any query field by repeating it.</span></div>
  <div class="kv"><span class="k">The client controls the whole object</span><span class="v">Never spread <code>req.query</code> straight into a database <code>where</code> clause. Read the fields you expect, by name.</span></div>
</div>
<div class="callout ok">Defensive shape for a list endpoint — clamp the page size so nobody can request a million rows:
<pre><code class="language-javascript"><span class="tok-keyword">const</span> page  = Math.max(<span class="tok-number">1</span>, Number(req.query.page ?? <span class="tok-number">1</span>) || <span class="tok-number">1</span>);
<span class="tok-keyword">const</span> limit = Math.min(<span class="tok-number">50</span>, Math.max(<span class="tok-number">1</span>, Number(req.query.limit ?? <span class="tok-number">10</span>) || <span class="tok-number">10</span>));</code></pre></div>

<h3>Wildcards — and an Express 5 change</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/files/*splat'</span>, (req, res) =&gt; res.json({ params: req.params }));</code></pre>
<pre><code class="language-bash">curl /files/a/b/c.png</code></pre>
<div class="out">{"params":{"splat":["a","b","c.png"]}}</div>
<div class="callout"><strong>Version difference.</strong> Express 4 wrote this as <code>'/files/*'</code> and put the match in <code>req.params[0]</code> as one string. Express 5 requires the wildcard to be <strong>named</strong> and gives you an array of segments. The old optional-parameter syntax <code>'/notes/:id?'</code> was also removed in v5 — declare two routes instead. This is the number-one reason a copy-pasted v4 snippet throws <code>Missing parameter name</code> on startup.</div>

<h3><code>express.Router()</code> — one file per resource</h3>
<p>A single <code>app.js</code> with forty routes is unreadable and guarantees the ordering bug above. A Router is a mini-app: same <code>.get/.post/.use</code> API, mounted under a prefix.</p>
<pre><code class="language-javascript"><span class="tok-comment">// routes/notes.routes.js</span>
<span class="tok-keyword">import</span> { Router } <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;
<span class="tok-keyword">const</span> router = Router();

router.<span class="tok-fn">get</span>(<span class="tok-string">'/'</span>,    listNotes);    <span class="tok-comment">// → GET  /api/v1/notes</span>
router.<span class="tok-fn">post</span>(<span class="tok-string">'/'</span>,   createNote);   <span class="tok-comment">// → POST /api/v1/notes</span>
router.<span class="tok-fn">get</span>(<span class="tok-string">'/:id'</span>, getNote);      <span class="tok-comment">// → GET  /api/v1/notes/:id</span>

<span class="tok-keyword">export default</span> router;</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// app.js</span>
<span class="tok-keyword">import</span> notesRouter <span class="tok-keyword">from</span> <span class="tok-string">'./routes/notes.routes.js'</span>;
app.<span class="tok-fn">use</span>(<span class="tok-string">'/api/v1/notes'</span>, notesRouter);</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">Paths inside are relative</span><span class="v">The router never repeats its own prefix. Change the mount path in one place and every route moves.</span></div>
  <div class="kv"><span class="k">Middleware can be scoped to it</span><span class="v"><code>app.use('/api/v1/admin', requireAdmin, adminRouter)</code> — the guard runs for that subtree only.</span></div>
  <div class="kv"><span class="k">Ordering is now local</span><span class="v">You only have to reason about the order of one resource's routes, not all forty.</span></div>
  <div class="kv"><span class="k">mergeParams for nesting</span><span class="v"><code>Router({ mergeParams: true })</code> lets a child router see the parent's <code>:id</code> — needed for <code>/notes/:noteId/comments</code>.</span></div>
</div>
<div class="note-ct">This site's backend has about 150 router files under <code>src/routes/</code> (counted on 1 Nov 2026 — it was closer to forty when this lesson was first written), one per resource — notes, messages, courses, uploads — each mounted on its own <code>/api/v1/…</code> prefix in one central file. That central file is the fastest way to answer "does this endpoint exist?", and it is also why the deploy script can smoke-test routes by URL: a route that 404s on an unauthenticated GET was never mounted.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Express.js Core Concepts</span><span class="lc-sub">Routing, params and routers, with exercises.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in SDN302 — lesson 2.1: Express routing &amp; your first app</span><span class="lc-sub">If you took SDN302 on Academy, this part will feel familiar. Same: Express routing and organising routes with Router. Different: Courses uses Express 5 and shows real bugs rather than only stating rules. In this lesson we add: anatomy of a route, path parameters, the route-order bug seen first-hand, query strings, wildcards and the Express 5 change. If you have not taken SDN302, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN SDN302 LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Add a route with a path parameter (<code>/notes/:id</code>) and read it from <code>req.params</code>.</li>
<li>Reproduce the ordering bug: put a specific route after a broader one so the broad one shadows it, then fix it by reordering.</li>
<li>Split a resource into its own file with <code>express.Router()</code> and mount it under a base path.</li>
</ol>
<p><strong>Done when:</strong> you read a path param, saw and fixed a route-ordering shadow, and mounted a Router.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Route</span><span class="v">A method + path paired with a handler.</span></div>
  <div class="kv"><span class="k">Path parameter</span><span class="v">A named URL segment read from req.params.</span></div>
  <div class="kv"><span class="k">Query string</span><span class="v">The <code>?key=value</code> part read from req.query.</span></div>
  <div class="kv"><span class="k">Route ordering</span><span class="v">Express matches top-down; order can shadow routes.</span></div>
  <div class="kv"><span class="k">express.Router()</span><span class="v">A mountable group of routes, usually one per resource.</span></div>
  <div class="kv"><span class="k">Mounting</span><span class="v">Attaching a router under a base path with app.use.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A route is a method plus a path; params come from req.params, query from req.query.</li><li>Express matches routes top-down, so declaration order can shadow a route — a real bug.</li><li>express.Router() lets you keep one file per resource.</li><li>Mount routers under a base path to keep the app wiring tidy.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2</span>
<h2>Định tuyến: params, query và <code>Router</code></h2>
<p class="lead">Một route là một cặp — phương thức và đường dẫn — cộng thêm một hàm. Express giữ chúng trong một danh sách có thứ tự và duyệt danh sách đó từ trên xuống cho mỗi request. Gần như mọi điều gây bất ngờ trong định tuyến đều bắt nguồn từ ba chữ đó: <strong>danh sách có thứ tự</strong>.</p>

<h3>Giải phẫu một route</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Request tới</div><div class="lz-d"><code>GET /notes/42?full=1</code></div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Express duyệt chồng</div><div class="lz-d">theo đúng thứ tự khai báo, từ trên xuống</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">Khớp đầu tiên thì thắng</div><div class="lz-d">mục đầu tiên khớp CẢ method LẪN path</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">Handler chạy</div><div class="lz-d"><code>req.params</code> và <code>req.query</code> được điền</div></div>
</div>
<pre><code>app.get('/notes/:id', handler)
     │      │       └── mẫu đường dẫn
     │      └── phương thức HTTP: get post put patch delete all
     └── app (hoặc một Router)</code></pre>

<h3>Tham số trên đường dẫn</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/:id'</span>, (req, res) =&gt; {
  res.<span class="tok-fn">json</span>({ params: req.params, query: req.query });
});</code></pre>
<pre><code class="language-bash">curl /notes/42</code></pre>
<div class="out">{"handler":":id","params":{"id":"42"},"query":{}}</div>
<div class="callout warn"><code>req.params.id</code> là <strong>chuỗi</strong> <code>"42"</code>, không bao giờ là số 42. URL không có kiểu dữ liệu. Việc <code>Number(req.params.id)</code> là bắt buộc — và kiểm tra kết quả cũng bắt buộc, vì <code>Number('abc')</code> ra <code>NaN</code>, mà <code>NaN</code> ném vào truy vấn cơ sở dữ liệu là một lỗi 500 đang chờ tới lượt.</div>

<h3>Bug thứ tự — xem tận mắt</h3>
<p>Hai route, cố tình khai báo sai thứ tự:</p>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/:id'</span>, (req, res) =&gt; res.json({ handler: <span class="tok-string">':id'</span>, params: req.params }));
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/new'</span>, (req, res) =&gt; res.json({ handler: <span class="tok-string">'new'</span> }));</code></pre>
<pre><code class="language-bash">curl /notes/new</code></pre>
<div class="out">{"handler":":id","params":{"id":"new"}}</div>
<p>Trang "tạo ghi chú mới" biến mất. Express thậm chí không thèm nhìn tới route thứ hai: <code>/notes/:id</code> đứng trước trong danh sách và <code>:id</code> khớp ngon lành với đoạn chữ <code>new</code>. Trong ứng dụng thật, handler sẽ chạy <code>SELECT * FROM notes WHERE id = Number('new')</code> rồi trả về 404 hoặc 500, còn bạn thì mất một tiếng đi gỡ lỗi ở cơ sở dữ liệu.</p>
<pre><code class="language-typescript"><span class="tok-comment">// đúng: route cụ thể đứng TRƯỚC route có tham số</span>
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/new'</span>, …);
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/:id'</span>, …);</code></pre>
<div class="out">GET /notes/new → {"handler":"new"}
GET /notes/42  → {"handler":":id","id":"42"}</div>
<div class="pitfall">Loại bug này càng lớn càng nguy: file càng nhiều route thì khả năng một mẫu rộng che mất một mẫu hẹp càng cao, mà chẳng có gì cảnh báo bạn — không có bước biên dịch, cũng không có lỗi "route trùng". Thói quen phòng tránh: <strong>trong cùng một tài nguyên, khai báo từ cụ thể nhất tới chung nhất</strong>, và tách mỗi tài nguyên ra một file router riêng để danh sách đủ ngắn mà đọc hết.</div>

<h3>Chuỗi truy vấn (query string)</h3>
<pre><code class="language-bash">curl "/search?q=node&amp;tags=a&amp;tags=b&amp;page=2"</code></pre>
<div class="out">{"q":"node","tags":["a","b"],"page":"2"}</div>
<p>Ba điều cần để ý, cả ba đều từng gây sự cố trên production:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Mọi thứ đều là chuỗi</span><span class="v"><code>page</code> là <code>"2"</code>. Mà <code>"2" + 1</code> ra <code>"21"</code>. Luôn ép kiểu, và luôn kèm giá trị mặc định: <code>Number(req.query.page ?? 1)</code>.</span></div>
  <div class="kv"><span class="k">Khoá lặp lại thì thành mảng</span><span class="v"><code>tags=a&amp;tags=b</code> cho ra <code>["a","b"]</code>. Còn <code>tags=a</code> một mình cho ra chuỗi <code>"a"</code>. Code viết theo một hình dạng sẽ vỡ với hình dạng kia — và kẻ tấn công có thể đổi kiểu của bất kỳ trường query nào chỉ bằng cách lặp nó.</span></div>
  <div class="kv"><span class="k">Client điều khiển toàn bộ object</span><span class="v">Đừng bao giờ đổ thẳng <code>req.query</code> vào mệnh đề <code>where</code> của cơ sở dữ liệu. Hãy đọc đúng những trường bạn mong đợi, theo tên.</span></div>
</div>
<div class="callout ok">Hình dạng phòng thủ cho một endpoint danh sách — chặn trần số bản ghi để không ai xin được một triệu dòng:
<pre><code class="language-javascript"><span class="tok-keyword">const</span> page  = Math.max(<span class="tok-number">1</span>, Number(req.query.page ?? <span class="tok-number">1</span>) || <span class="tok-number">1</span>);
<span class="tok-keyword">const</span> limit = Math.min(<span class="tok-number">50</span>, Math.max(<span class="tok-number">1</span>, Number(req.query.limit ?? <span class="tok-number">10</span>) || <span class="tok-number">10</span>));</code></pre></div>

<h3>Ký tự đại diện — và một thay đổi ở Express 5</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/files/*splat'</span>, (req, res) =&gt; res.json({ params: req.params }));</code></pre>
<pre><code class="language-bash">curl /files/a/b/c.png</code></pre>
<div class="out">{"params":{"splat":["a","b","c.png"]}}</div>
<div class="callout"><strong>Khác biệt phiên bản.</strong> Express 4 viết cái này là <code>'/files/*'</code> và đặt phần khớp vào <code>req.params[0]</code> dưới dạng một chuỗi. Express 5 bắt buộc ký tự đại diện phải <strong>có tên</strong> và trả về mảng các đoạn. Cú pháp tham số tuỳ chọn kiểu <code>'/notes/:id?'</code> cũng đã bị bỏ ở v5 — hãy khai báo hai route thay thế. Đây là nguyên nhân số một khiến một đoạn code v4 copy về ném lỗi <code>Missing parameter name</code> ngay lúc khởi động.</div>

<h3><code>express.Router()</code> — mỗi tài nguyên một file</h3>
<p>Một file <code>app.js</code> chứa bốn mươi route thì không đọc nổi, và bảo đảm sẽ dính bug thứ tự ở trên. Router là một ứng dụng thu nhỏ: cùng bộ API <code>.get/.post/.use</code>, được gắn dưới một tiền tố.</p>
<pre><code class="language-javascript"><span class="tok-comment">// routes/notes.routes.js</span>
<span class="tok-keyword">import</span> { Router } <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;
<span class="tok-keyword">const</span> router = Router();

router.<span class="tok-fn">get</span>(<span class="tok-string">'/'</span>,    listNotes);    <span class="tok-comment">// → GET  /api/v1/notes</span>
router.<span class="tok-fn">post</span>(<span class="tok-string">'/'</span>,   createNote);   <span class="tok-comment">// → POST /api/v1/notes</span>
router.<span class="tok-fn">get</span>(<span class="tok-string">'/:id'</span>, getNote);      <span class="tok-comment">// → GET  /api/v1/notes/:id</span>

<span class="tok-keyword">export default</span> router;</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// app.js</span>
<span class="tok-keyword">import</span> notesRouter <span class="tok-keyword">from</span> <span class="tok-string">'./routes/notes.routes.js'</span>;
app.<span class="tok-fn">use</span>(<span class="tok-string">'/api/v1/notes'</span>, notesRouter);</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">Đường dẫn bên trong là tương đối</span><span class="v">Router không bao giờ lặp lại tiền tố của chính nó. Đổi chỗ gắn ở một nơi là cả cụm route dời theo.</span></div>
  <div class="kv"><span class="k">Middleware gắn được theo phạm vi</span><span class="v"><code>app.use('/api/v1/admin', requireAdmin, adminRouter)</code> — chốt chặn chỉ chạy cho nhánh cây đó.</span></div>
  <div class="kv"><span class="k">Thứ tự trở thành chuyện cục bộ</span><span class="v">Bạn chỉ phải suy nghĩ về thứ tự route của MỘT tài nguyên, thay vì cả bốn mươi.</span></div>
  <div class="kv"><span class="k">mergeParams khi lồng nhau</span><span class="v"><code>Router({ mergeParams: true })</code> cho router con nhìn thấy <code>:id</code> của cha — cần cho <code>/notes/:noteId/comments</code>.</span></div>
</div>
<div class="note-ct">Backend của website này có khoảng 150 tệp router trong <code>src/routes/</code> (đếm ngày 01/11/2026 — lúc bài này mới viết thì còn chừng bốn mươi), mỗi tài nguyên một file — ghi chú, tin nhắn, khoá học, tải file — và mỗi cái được gắn vào tiền tố <code>/api/v1/…</code> riêng trong một file trung tâm. File trung tâm đó là cách nhanh nhất để trả lời "endpoint này có tồn tại không?", và cũng là lý do script deploy có thể smoke-test route bằng URL: một route trả 404 với lệnh GET không xác thực nghĩa là nó chưa bao giờ được gắn.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Kiến thức cốt lõi Express.js</span><span class="lc-sub">Định tuyến, tham số và router, kèm bài tập.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-1-express-routing" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở SDN302 — bài 2.1: Express routing &amp; app đầu tiên</span><span class="lc-sub">Nếu bạn đã học môn SDN302 ở Academy thì phần này không còn lạ. Giống: định tuyến Express và tổ chức route bằng Router. Khác: Courses dùng Express 5 và đo lỗi thật thay vì chỉ nêu quy tắc. Ở bài này mình học thêm: giải phẫu một route, tham số trên đường dẫn, bug thứ tự route xem tận mắt, query string, ký tự đại diện và thay đổi ở Express 5. Chưa học SDN302 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI SDN302 →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Thêm một route có tham số đường dẫn (<code>/notes/:id</code>) và đọc nó từ <code>req.params</code>.</li>
<li>Tái hiện bug thứ tự: đặt một route cụ thể sau một route rộng hơn để route rộng che nó, rồi sửa bằng cách sắp lại.</li>
<li>Tách một tài nguyên ra file riêng bằng <code>express.Router()</code> và gắn nó dưới một đường dẫn gốc.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đọc được param đường dẫn, thấy và sửa được chuyện route bị che do thứ tự, và gắn được một Router.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Route</span><span class="v">Một method + đường dẫn ghép với một handler.</span></div>
  <div class="kv"><span class="k">Tham số đường dẫn</span><span class="v">Một đoạn URL có tên đọc từ req.params.</span></div>
  <div class="kv"><span class="k">Query string</span><span class="v">Phần <code>?key=value</code> đọc từ req.query.</span></div>
  <div class="kv"><span class="k">Thứ tự route</span><span class="v">Express khớp từ trên xuống; thứ tự có thể che route.</span></div>
  <div class="kv"><span class="k">express.Router()</span><span class="v">Một nhóm route gắn được, thường mỗi tài nguyên một cái.</span></div>
  <div class="kv"><span class="k">Gắn (mount)</span><span class="v">Gắn một router dưới một đường dẫn gốc bằng app.use.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Một route là method cộng đường dẫn; param từ req.params, query từ req.query.</li><li>Express khớp route từ trên xuống, nên thứ tự khai báo có thể che một route — bug thật.</li><li>express.Router() cho bạn giữ mỗi tài nguyên một file.</li><li>Gắn router dưới một đường dẫn gốc để giữ phần nối app gọn gàng.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-6-5-rest-params-query" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 6.5 — REST, params and query strings</span><span class="lc-sub">Path or query, URLSearchParams, values that arrive as strings, and the IDOR bug</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-11-1-express-handlers" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Type these handlers — TS 11.1: Typing Express handlers</span><span class="lc-sub">Same: a route maps a method and path to a handler of (req, res), reading params and query. Different: in TypeScript <code>Handler&lt;P, Q, B, T&gt;</code> types those values, so <code>req.params.id</code> is a checked string and reading a param the route did not declare is a compile error, not a run-time undefined.</span></span>
  <span class="lc-cta">OPEN TYPESCRIPT LESSON →</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-6-5-rest-params-query" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 6.5 — REST, tham số và query string</span><span class="lc-sub">Đường dẫn hay query, URLSearchParams, giá trị đến dạng chuỗi, và lỗi IDOR</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/typescript/learn?lessonSlug=typescript-11-1-express-handlers" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Gõ kiểu các handler này — TS 11.1: Gõ kiểu handler Express</span><span class="lc-sub">Giống: một route ánh xạ một method và path tới một handler của (req, res), đọc params và query. Khác: trong TypeScript <code>Handler&lt;P, Q, B, T&gt;</code> gõ kiểu các giá trị đó, nên <code>req.params.id</code> là một string được kiểm và đọc một param route không khai là một lỗi biên dịch, không phải một undefined lúc chạy.</span></span>
  <span class="lc-cta">MỞ BÀI TYPESCRIPT →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 5.3 ─────────────────────────── */
    {
      title: '5.3 — Middleware: the chain every request walks|||5.3 — Middleware: sợi dây chuyền mọi request đi qua',
      slug: 'nodejs-5-3-middleware',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-5-3-middleware.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-5-3-middleware.jpg',
        scenario: 'nodejs-middleware',
        durationSeconds: 26,
        caption: { en: "Middleware — the chain every request walks", vi: "Middleware — sợi dây chuyền mọi request đi qua" },
      },
      type: 'VIDEO',
      description: 'next(), thứ tự thực thi, express.json và express.static, middleware theo phạm vi, và chuyện gì xảy ra khi bạn quên next().',
      content: `${G053}

<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3</span>
<h2>Middleware: the chain every request walks</h2>
<p class="lead">Middleware is the one idea in Express worth understanding properly. Everything is middleware — body parsing, authentication, logging, your route handlers, even the error handler. Once you see the chain, Express stops having surprises.</p>

<h3>The definition, in one line</h3>
<pre><code class="language-javascript"><span class="tok-keyword">function</span> <span class="tok-fn">middleware</span>(req, res, next) { … }</code></pre>
<p>A function with three arguments that gets <code>req</code>, gets <code>res</code>, and gets a <code>next</code> to call when it is done. It has exactly three legal endings:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Call <code>next()</code></span><span class="v">"I am done, carry on down the chain." The most common ending.</span></div>
  <div class="kv"><span class="k">Send a response</span><span class="v"><code>res.json(…)</code> — the chain STOPS here. Nothing below runs.</span></div>
  <div class="kv"><span class="k">Call <code>next(err)</code></span><span class="v">Jump straight to the error handler, skipping every normal middleware in between (lesson 5.4).</span></div>
</div>
<div class="pitfall">There is a fourth, illegal ending: doing none of the above. The request then hangs until the client gives up. We will watch that happen in a minute — it is one of the hardest bugs to spot by reading code, because a missing <code>next()</code> looks like nothing at all.</div>

<h3>The chain, in execution order</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">app.use(logger)</span><span class="lz-lnote">global — runs for every request</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use(express.json())</span><span class="lz-lnote">global — fills req.body</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use('/api', mw)</span><span class="lz-lnote">path-scoped — only under /api</span></div>
  <div class="lz-layer"><span class="lz-lname">app.get('/api/notes', mw, handler)</span><span class="lz-lnote">route-level — only this route</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use(notFound)</span><span class="lz-lnote">reached only if nothing above responded</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use(errorHandler)</span><span class="lz-lnote">4 arguments — reached only via next(err)</span></div>
</div>
<p>That is not a diagram of a concept; it is the actual file order. Here it is running, with a <code>console.log</code> in each step:</p>
<pre><code class="language-javascript">app.<span class="tok-fn">use</span>((req, res, next) =&gt; { console.log(<span class="tok-string">'1. global logger'</span>); next(); });
app.<span class="tok-fn">use</span>(express.<span class="tok-fn">static</span>(<span class="tok-string">'public'</span>));
app.<span class="tok-fn">use</span>(<span class="tok-string">'/api'</span>, (req, res, next) =&gt; { console.log(<span class="tok-string">'2. only for /api/*'</span>); next(); });
app.<span class="tok-fn">get</span>(<span class="tok-string">'/api/notes'</span>,
  (req, res, next) =&gt; { console.log(<span class="tok-string">'3. route-level middleware'</span>); next(); },
  (req, res)       =&gt; { console.log(<span class="tok-string">'4. final handler'</span>); res.json({ ok: <span class="tok-keyword">true</span> }); });
app.<span class="tok-fn">use</span>((req, res, next) =&gt; { console.log(<span class="tok-string">'X. after the routes'</span>); next(); });
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/new'</span>, (req, res) =&gt; res.json({ handler: <span class="tok-string">'new'</span> }));</code></pre>
<pre><code class="language-bash">curl /api/notes</code></pre>
<div class="out">1. global logger
2. only for /api/*
3. route-level middleware
4. final handler
{"ok":true}</div>
<p><code>X</code> never printed — step 4 ended the response and never called <code>next()</code>, so the chain stopped there. Now the same server with a path that does not match that route:</p>
<pre><code class="language-bash">curl /notes/new</code></pre>
<div class="out">1. global logger
X. after the routes
{"handler":"new"}</div>
<div class="callout">Two lessons in one output. <code>2</code> did not run because <code>/notes/new</code> is not under <code>/api</code>. <code>X</code> DID run, because it sits above the <code>/notes/new</code> route in the file and nothing had responded yet. "After the routes" is only true relative to the routes declared <em>above</em> it — position in the file is the whole API.</div>

<h3>The built-in middleware you will actually use</h3>
<h4><code>express.json()</code> — and what happens without it</h4>
<p>A route registered <strong>before</strong> <code>app.use(express.json())</code> versus one registered after, both sent the same POST body:</p>
<pre><code class="language-bash">curl -X POST /no-parser   -H 'Content-Type: application/json' -d '{"title":"Note 1"}'
curl -X POST /with-parser -H 'Content-Type: application/json' -d '{"title":"Note 1"}'</code></pre>
<div class="out">/no-parser   → {"type":"undefined"}
/with-parser → {"body":{"title":"Note 1"},"type":"object"}</div>
<div class="pitfall">This is the classic "why is <code>req.body</code> undefined" question, and the answer is always one of three things: you forgot <code>express.json()</code>, you registered the route above it, or the client did not send <code>Content-Type: application/json</code> — the parser deliberately ignores bodies of other types. In Express 5 an unparsed body is <code>undefined</code>, so <code>const { title } = req.body</code> throws a TypeError on the destructure. Write <code>req.body ?? {}</code> in handlers that must not crash.</div>
<p>Malformed JSON is rejected by the parser before your handler ever runs:</p>
<pre><code class="language-bash">curl -i -X POST /with-parser -H 'Content-Type: application/json' -d '{title:}'</code></pre>
<div class="out">HTTP/1.1 400 Bad Request
SyntaxError: Expected property name or '}' in JSON at position 1
    at JSON.parse (&lt;anonymous&gt;)
    at parse (/…/node_modules/body-parser/lib/types/json.js:91:21)
    …</div>
<div class="callout danger">Look at what that 400 leaked: absolute paths from the server's filesystem and the internal call stack. That is Express's <em>default</em> error handler, which prints stacks when <code>NODE_ENV</code> is not <code>production</code>. Two fixes, and you want both: set <code>NODE_ENV=production</code> on the server, and install your own error handler (lesson 5.4) so nothing depends on that environment variable being right.</div>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>(express.<span class="tok-fn">json</span>({ limit: <span class="tok-string">'100kb'</span> }));           <span class="tok-comment">// always set a limit</span>
app.<span class="tok-fn">use</span>(express.<span class="tok-fn">urlencoded</span>({ extended: <span class="tok-keyword">true</span> }));      <span class="tok-comment">// HTML form posts</span></code></pre>
<div class="callout warn">The default body limit is 100kb. Raising it to <code>'50mb'</code> "so uploads work" is a bad trade: every request now gets to buffer 50MB of your RAM before you have authenticated anybody. File uploads belong on a streaming path instead — chapter 10.</div>

<h4><code>express.static()</code> — files without a route</h4>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>(express.<span class="tok-fn">static</span>(<span class="tok-string">'public'</span>));</code></pre>
<pre><code class="language-bash">curl -i /hello.txt</code></pre>
<div class="out">HTTP/1.1 200 OK
Accept-Ranges: bytes
Cache-Control: public, max-age=0
Last-Modified: Mon, 27 Jul 2026 15:31:53 GMT
ETag: W/"25-19fa43439c9"
Content-Type: text/plain; charset=utf-8
Content-Length: 37</div>
<p>Content type from the extension, <code>Last-Modified</code>, <code>ETag</code>, and byte-range support — all free. Ask again with the ETag the server just gave you:</p>
<pre><code class="language-bash">curl -H 'If-None-Match: W/"25-19fa43439c9"' -i /hello.txt</code></pre>
<div class="out">304 — size=0 byte</div>
<p>Zero bytes of body on the wire because the browser already has the file. That is <code>express.static</code> implementing conditional requests for you, and it is exactly the machinery lesson 3.5's hand-written server did not have.</p>

<h3>Writing your own — a request logger with real timings</h3>
<pre><code class="language-javascript"><span class="tok-keyword">export function</span> <span class="tok-fn">requestLogger</span>(req, res, next) {
  <span class="tok-keyword">const</span> t0 = process.hrtime.<span class="tok-fn">bigint</span>();
  res.<span class="tok-fn">on</span>(<span class="tok-string">'finish'</span>, () =&gt; {                          <span class="tok-comment">// EventEmitter, lesson 3.4</span>
    <span class="tok-keyword">const</span> ms = Number(process.hrtime.<span class="tok-fn">bigint</span>() - t0) / <span class="tok-number">1e6</span>;
    console.log(\`\${req.method} \${req.originalUrl} \${res.statusCode} \${ms.toFixed(1)}ms\`);
  });
  <span class="tok-fn">next</span>();                                            <span class="tok-comment">// don't block the chain!</span>
}</code></pre>
<div class="out">POST /api/v1/notes 201 4.9ms
POST /api/v1/notes 422 0.9ms
GET /api/v1/notes?page=1&amp;limit=10 200 0.7ms
DELETE /api/v1/notes/2 204 0.7ms</div>
<p>Note the shape of the trick: the middleware itself does almost nothing and calls <code>next()</code> immediately. The measurement happens later, when the <code>finish</code> event fires on the response — that is the EventEmitter pattern from lesson 3.4 doing real work. If you tried to log after <code>next()</code> returned, you would print before the response was actually sent, because <code>next()</code> does not wait for async handlers.</p>
<div class="callout ok"><code>req.originalUrl</code> vs <code>req.url</code>: inside a router mounted at <code>/api/v1/notes</code>, <code>req.url</code> is the path <em>relative to the mount</em> (<code>/42</code>), while <code>req.originalUrl</code> is the full path the client asked for. Logs want the second one.</div>

<h3>Scoped middleware — the shape of every guard</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> requireAdmin = (req, res, next) =&gt; {
  <span class="tok-keyword">if</span> (req.headers[<span class="tok-string">'x-role'</span>] !== <span class="tok-string">'admin'</span>) <span class="tok-keyword">return</span> res.<span class="tok-fn">status</span>(<span class="tok-number">403</span>).<span class="tok-fn">json</span>({ error: <span class="tok-string">'Forbidden'</span> });
  <span class="tok-fn">next</span>();
};
app.<span class="tok-fn">get</span>(<span class="tok-string">'/admin/stats'</span>, requireAdmin, (req, res) =&gt; res.json({ users: <span class="tok-number">128</span> }));</code></pre>
<div class="out">no header      → {"error":"Forbidden"}   [403]
x-role: admin  → {"users":128}           [200]</div>
<p>Every authentication and authorisation system in chapter 8 is this function with a real token check instead of a header comparison. Notice the <code>return</code> in front of <code>res.status(403)</code> — lesson 5.1's rule, in the place it matters most: without it, a rejected request would still run the handler.</p>

<h3>The hang</h3>
<pre><code class="language-javascript">app.<span class="tok-fn">use</span>(<span class="tok-string">'/hang'</span>, (req, res, next) =&gt; {
  console.log(<span class="tok-string">'middleware ran, but never calls next()'</span>);
});                                                  <span class="tok-comment">// ← no next(), no response</span>
app.<span class="tok-fn">get</span>(<span class="tok-string">'/hang'</span>, (req, res) =&gt; res.json({ reached: <span class="tok-keyword">true</span> }));</code></pre>
<pre><code class="language-bash">curl -m 3 /hang</code></pre>
<div class="out">server: middleware ran, but never calls next()
client: (nothing for 3 seconds)
curl exit=28   ← Operation timed out</div>
<div class="pitfall">No error, no log, no crash — the server is perfectly healthy and the request simply never ends. Worse, the connection stays open, so enough of these will exhaust your connection pool and take the whole API down. The most common real-world version is an <code>async</code> middleware with an early <code>return</code> on some branch that forgets both <code>res</code> and <code>next</code>. When a single endpoint "hangs forever" and everything else works, look for the middleware branch that ends without doing either.</div>
<div class="note-ct">The middleware stack on this site, read straight from <code>src/index.ts</code>, in order: <code>trust proxy</code> setting → request ID (stamps <code>X-Request-ID</code>) → security headers (helmet) → CORS → body parsers (<code>express.json</code>, <code>urlencoded</code>, cookie parser) → compression → access log (morgan) → static files (development only; Nginx serves them in production) → rate limiter on <code>/api/</code> → the routers → JSON 404 → error handler. There is no global <code>authenticate</code>: each router chooses per route between <code>authenticate</code> (no valid token ⇒ 401), <code>optionalAuth</code> (decodes the token into <code>req.user</code> if present, never rejects) and <code>requireAdmin</code>. Splitting "decode the token" from "require a token" is deliberate: it lets one endpoint serve both anonymous and logged-in visitors with different content, without writing the route twice. One side effect of the order worth noticing: the access log sits <em>after</em> <code>express.json</code>, so a request whose body is broken JSON is answered 400 by the parser and never reaches the log line — put the logger first if you want to see those.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Express.js Core Concepts</span><span class="lc-sub">Middleware, next() and the request pipeline.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in SDN302 — lesson 2.2: Middleware: the heart of Express</span><span class="lc-sub">If you took SDN302 on Academy, this part will feel familiar. Same: middleware, writing your own logger, and declaration order deciding run order. Different: Courses writes a real timing logger and goes into scoped middleware. In this lesson we add: the chain in its exact run order, the built-in middleware you will actually use, scoped middleware — the shape of every guard. If you have not taken SDN302, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN SDN302 LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/java-web-application-development/learn?lessonSlug=prj301-filter" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in PRJ301 — lesson 8.1: Filter: code that runs before every request</span><span class="lc-sub">If you took PRJ301 on Academy, this part will feel familiar. Same: a chain of links in front of the handler; calling chain.doFilter() / next() lets the request continue, otherwise it stops (the code there is Node.js, not Java — the ideas carry over). Different: A Servlet Filter and Express middleware are the same idea on two platforms. In this lesson we add: the chain in its exact run order, writing a real timing logger, scoped middleware — the shape of every guard. If you have not taken PRJ301, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN PRJ301 LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write a request-logger middleware that records the time at entry, calls <code>next()</code>, and logs method, path and duration after the response finishes.</li>
<li>Add <code>express.json()</code> and read a POST body; then remove it and watch <code>req.body</code> become undefined.</li>
<li>Forget <code>next()</code> in a middleware on purpose and watch the request hang forever.</li>
</ol>
<p><strong>Done when:</strong> you wrote a working logger, saw express.json populate req.body, and reproduced the forgotten-next() hang.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Middleware</span><span class="v">A function with (req, res, next) in the request chain.</span></div>
  <div class="kv"><span class="k">next()</span><span class="v">Passes control to the next middleware; forgetting it hangs the request.</span></div>
  <div class="kv"><span class="k">express.json()</span><span class="v">Built-in middleware that parses a JSON body into req.body.</span></div>
  <div class="kv"><span class="k">express.static()</span><span class="v">Built-in middleware that serves files from a folder.</span></div>
  <div class="kv"><span class="k">Scoped middleware</span><span class="v">Middleware applied to one route or router only.</span></div>
  <div class="kv"><span class="k">Chain order</span><span class="v">Middleware runs in the order it is registered.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Middleware is a (req, res, next) function in the chain every request walks.</li><li>Call next() to continue; forgetting it leaves the request hanging.</li><li>express.json() fills req.body; express.static() serves files.</li><li>Scoped middleware is the shape of every guard — applied to one route or router.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3</span>
<h2>Middleware: sợi dây chuyền mọi request đi qua</h2>
<p class="lead">Middleware là ý tưởng duy nhất trong Express đáng để hiểu cho tới nơi. Mọi thứ đều là middleware — phân tích body, xác thực, ghi log, chính các handler route của bạn, thậm chí cả error handler. Một khi nhìn ra sợi dây chuyền này, Express hết chỗ để làm bạn bất ngờ.</p>

<h3>Định nghĩa, gói trong một dòng</h3>
<pre><code class="language-javascript"><span class="tok-keyword">function</span> <span class="tok-fn">middleware</span>(req, res, next) { … }</code></pre>
<p>Một hàm ba tham số, nhận <code>req</code>, nhận <code>res</code>, và nhận một hàm <code>next</code> để gọi khi xong việc. Nó có đúng ba cái kết hợp lệ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Gọi <code>next()</code></span><span class="v">"Tôi xong rồi, đi tiếp xuống dây chuyền." Đây là cái kết thường gặp nhất.</span></div>
  <div class="kv"><span class="k">Gửi phản hồi</span><span class="v"><code>res.json(…)</code> — dây chuyền DỪNG ở đây. Mọi thứ bên dưới không chạy.</span></div>
  <div class="kv"><span class="k">Gọi <code>next(err)</code></span><span class="v">Nhảy thẳng tới error handler, bỏ qua mọi middleware thường ở giữa (bài 5.4).</span></div>
</div>
<div class="pitfall">Còn một cái kết thứ tư, không hợp lệ: không làm cái nào trong ba cái trên. Request sẽ treo cho tới khi client bỏ cuộc. Lát nữa ta sẽ xem tận mắt — đây là một trong những bug khó phát hiện nhất khi đọc code, vì một lệnh <code>next()</code> bị thiếu trông chẳng khác gì không có gì cả.</div>

<h3>Dây chuyền, theo đúng thứ tự chạy</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">app.use(logger)</span><span class="lz-lnote">toàn cục — chạy với mọi request</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use(express.json())</span><span class="lz-lnote">toàn cục — điền req.body</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use('/api', mw)</span><span class="lz-lnote">theo đường dẫn — chỉ dưới /api</span></div>
  <div class="lz-layer"><span class="lz-lname">app.get('/api/notes', mw, handler)</span><span class="lz-lnote">cấp route — chỉ route này</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use(notFound)</span><span class="lz-lnote">chỉ tới được nếu phía trên chưa ai trả lời</span></div>
  <div class="lz-layer"><span class="lz-lname">app.use(errorHandler)</span><span class="lz-lnote">4 tham số — chỉ tới được qua next(err)</span></div>
</div>
<p>Đó không phải sơ đồ minh hoạ một khái niệm; đó chính là thứ tự thật trong file. Đây là nó đang chạy, mỗi bước cắm một <code>console.log</code>:</p>
<pre><code class="language-javascript">app.<span class="tok-fn">use</span>((req, res, next) =&gt; { console.log(<span class="tok-string">'1. logger toàn cục'</span>); next(); });
app.<span class="tok-fn">use</span>(express.<span class="tok-fn">static</span>(<span class="tok-string">'public'</span>));
app.<span class="tok-fn">use</span>(<span class="tok-string">'/api'</span>, (req, res, next) =&gt; { console.log(<span class="tok-string">'2. chỉ chạy với /api/*'</span>); next(); });
app.<span class="tok-fn">get</span>(<span class="tok-string">'/api/notes'</span>,
  (req, res, next) =&gt; { console.log(<span class="tok-string">'3. middleware riêng của route'</span>); next(); },
  (req, res)       =&gt; { console.log(<span class="tok-string">'4. handler cuối'</span>); res.json({ ok: <span class="tok-keyword">true</span> }); });
app.<span class="tok-fn">use</span>((req, res, next) =&gt; { console.log(<span class="tok-string">'X. sau các route'</span>); next(); });
app.<span class="tok-fn">get</span>(<span class="tok-string">'/notes/new'</span>, (req, res) =&gt; res.json({ handler: <span class="tok-string">'new'</span> }));</code></pre>
<pre><code class="language-bash">curl /api/notes</code></pre>
<div class="out">1. logger toàn cục
2. chỉ chạy với /api/*
3. middleware riêng của route
4. handler cuối
{"ok":true}</div>
<p><code>X</code> không hề in ra — bước 4 đã kết thúc phản hồi và không gọi <code>next()</code>, nên dây chuyền dừng tại đó. Giờ vẫn server đó, nhưng gọi một đường dẫn không khớp route trên:</p>
<pre><code class="language-bash">curl /notes/new</code></pre>
<div class="out">1. logger toàn cục
X. sau các route
{"handler":"new"}</div>
<div class="callout">Một output, hai bài học. <code>2</code> không chạy vì <code>/notes/new</code> không nằm dưới <code>/api</code>. Còn <code>X</code> thì CÓ chạy, vì nó nằm phía trên route <code>/notes/new</code> trong file và lúc đó chưa ai trả lời cả. Chữ "sau các route" chỉ đúng so với những route khai báo <em>phía trên</em> nó — vị trí trong file chính là toàn bộ luật chơi.</div>

<h3>Những middleware có sẵn bạn sẽ dùng thật</h3>
<h4><code>express.json()</code> — và chuyện gì xảy ra khi thiếu nó</h4>
<p>Một route đăng ký <strong>trước</strong> <code>app.use(express.json())</code> so với một route đăng ký sau, cùng nhận một body POST giống hệt nhau:</p>
<pre><code class="language-bash">curl -X POST /no-parser   -H 'Content-Type: application/json' -d '{"title":"Ghi chú 1"}'
curl -X POST /with-parser -H 'Content-Type: application/json' -d '{"title":"Ghi chú 1"}'</code></pre>
<div class="out">/no-parser   → {"type":"undefined"}
/with-parser → {"body":{"title":"Ghi chú 1"},"type":"object"}</div>
<div class="pitfall">Đây chính là câu hỏi kinh điển "sao <code>req.body</code> lại undefined", và câu trả lời luôn là một trong ba: bạn quên <code>express.json()</code>, bạn đăng ký route phía trên nó, hoặc client không gửi <code>Content-Type: application/json</code> — bộ phân tích cố tình bỏ qua body có kiểu khác. Ở Express 5, body chưa phân tích là <code>undefined</code>, nên <code>const { title } = req.body</code> sẽ ném TypeError ngay lúc bóc tách. Hãy viết <code>req.body ?? {}</code> trong những handler không được phép sập.</div>
<p>JSON hỏng bị chặn ngay tại bộ phân tích, handler của bạn còn chưa kịp chạy:</p>
<pre><code class="language-bash">curl -i -X POST /with-parser -H 'Content-Type: application/json' -d '{title:}'</code></pre>
<div class="out">HTTP/1.1 400 Bad Request
SyntaxError: Expected property name or '}' in JSON at position 1
    at JSON.parse (&lt;anonymous&gt;)
    at parse (/…/node_modules/body-parser/lib/types/json.js:91:21)
    …</div>
<div class="callout danger">Hãy nhìn xem cái lỗi 400 đó để lộ những gì: đường dẫn tuyệt đối trên ổ đĩa của server và cả ngăn xếp gọi hàm bên trong. Đó là error handler <em>mặc định</em> của Express, nó in stack khi <code>NODE_ENV</code> khác <code>production</code>. Có hai cách sửa, và bạn nên làm cả hai: đặt <code>NODE_ENV=production</code> trên server, và tự cài error handler của mình (bài 5.4) để không việc gì phải phụ thuộc vào chuyện biến môi trường đó có được đặt đúng hay không.</div>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>(express.<span class="tok-fn">json</span>({ limit: <span class="tok-string">'100kb'</span> }));           <span class="tok-comment">// luôn đặt giới hạn</span>
app.<span class="tok-fn">use</span>(express.<span class="tok-fn">urlencoded</span>({ extended: <span class="tok-keyword">true</span> }));      <span class="tok-comment">// form HTML gửi lên</span></code></pre>
<div class="callout warn">Giới hạn body mặc định là 100kb. Nâng lên <code>'50mb'</code> "cho upload chạy được" là một cuộc đổi chác tồi: từ giờ mọi request đều được phép đệm 50MB RAM của bạn trước khi bạn kịp xác thực ai cả. Tải file lên phải đi bằng đường luồng — chương 10.</div>

<h4><code>express.static()</code> — phục vụ file mà không cần route</h4>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>(express.<span class="tok-fn">static</span>(<span class="tok-string">'public'</span>));</code></pre>
<pre><code class="language-bash">curl -i /hello.txt</code></pre>
<div class="out">HTTP/1.1 200 OK
Accept-Ranges: bytes
Cache-Control: public, max-age=0
Last-Modified: Mon, 27 Jul 2026 15:31:53 GMT
ETag: W/"25-19fa43439c9"
Content-Type: text/plain; charset=utf-8
Content-Length: 37</div>
<p>Kiểu nội dung suy ra từ phần mở rộng, <code>Last-Modified</code>, <code>ETag</code>, và hỗ trợ tải theo khoảng byte — tất cả miễn phí. Giờ hỏi lại với đúng cái ETag mà server vừa đưa:</p>
<pre><code class="language-bash">curl -H 'If-None-Match: W/"25-19fa43439c9"' -i /hello.txt</code></pre>
<div class="out">304 — size=0 byte</div>
<p>Không một byte body nào chạy trên dây, vì trình duyệt đã có sẵn file. Đó là <code>express.static</code> tự cài đặt cơ chế request có điều kiện giúp bạn, và đó đúng là phần bộ máy mà server viết tay ở bài 3.5 không hề có.</p>

<h3>Tự viết một cái — logger đo thời gian thật</h3>
<pre><code class="language-javascript"><span class="tok-keyword">export function</span> <span class="tok-fn">requestLogger</span>(req, res, next) {
  <span class="tok-keyword">const</span> t0 = process.hrtime.<span class="tok-fn">bigint</span>();
  res.<span class="tok-fn">on</span>(<span class="tok-string">'finish'</span>, () =&gt; {                          <span class="tok-comment">// EventEmitter, bài 3.4</span>
    <span class="tok-keyword">const</span> ms = Number(process.hrtime.<span class="tok-fn">bigint</span>() - t0) / <span class="tok-number">1e6</span>;
    console.log(\`\${req.method} \${req.originalUrl} \${res.statusCode} \${ms.toFixed(1)}ms\`);
  });
  <span class="tok-fn">next</span>();                                            <span class="tok-comment">// đừng chặn dây chuyền!</span>
}</code></pre>
<div class="out">POST /api/v1/notes 201 4.9ms
POST /api/v1/notes 422 0.9ms
GET /api/v1/notes?page=1&amp;limit=10 200 0.7ms
DELETE /api/v1/notes/2 204 0.7ms</div>
<p>Để ý hình dạng của mẹo này: bản thân middleware gần như không làm gì và gọi <code>next()</code> ngay lập tức. Phép đo diễn ra sau đó, khi sự kiện <code>finish</code> bắn ra trên response — chính là mẫu EventEmitter của bài 3.4 đang làm việc thật. Nếu bạn thử ghi log sau khi <code>next()</code> trả về, bạn sẽ in ra trước lúc phản hồi thực sự được gửi, vì <code>next()</code> không hề chờ các handler bất đồng bộ.</p>
<div class="callout ok"><code>req.originalUrl</code> và <code>req.url</code>: bên trong một router gắn ở <code>/api/v1/notes</code>, <code>req.url</code> là đường dẫn <em>tương đối so với chỗ gắn</em> (<code>/42</code>), còn <code>req.originalUrl</code> là đường dẫn đầy đủ mà client đã gọi. Log thì cần cái thứ hai.</div>

<h3>Middleware theo phạm vi — hình dạng của mọi chốt chặn</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> requireAdmin = (req, res, next) =&gt; {
  <span class="tok-keyword">if</span> (req.headers[<span class="tok-string">'x-role'</span>] !== <span class="tok-string">'admin'</span>) <span class="tok-keyword">return</span> res.<span class="tok-fn">status</span>(<span class="tok-number">403</span>).<span class="tok-fn">json</span>({ error: <span class="tok-string">'Forbidden'</span> });
  <span class="tok-fn">next</span>();
};
app.<span class="tok-fn">get</span>(<span class="tok-string">'/admin/stats'</span>, requireAdmin, (req, res) =&gt; res.json({ users: <span class="tok-number">128</span> }));</code></pre>
<div class="out">không header    → {"error":"Forbidden"}   [403]
x-role: admin   → {"users":128}           [200]</div>
<p>Mọi hệ thống xác thực và phân quyền ở chương 8 đều chính là hàm này, chỉ thay phép so sánh header bằng phép kiểm tra token thật. Để ý chữ <code>return</code> đứng trước <code>res.status(403)</code> — quy tắc của bài 5.1, ở đúng chỗ nó quan trọng nhất: thiếu nó thì một request đã bị từ chối vẫn chạy tiếp vào handler.</p>

<h3>Cú treo</h3>
<pre><code class="language-javascript">app.<span class="tok-fn">use</span>(<span class="tok-string">'/hang'</span>, (req, res, next) =&gt; {
  console.log(<span class="tok-string">'middleware chạy, nhưng không bao giờ gọi next()'</span>);
});                                                  <span class="tok-comment">// ← không next(), không phản hồi</span>
app.<span class="tok-fn">get</span>(<span class="tok-string">'/hang'</span>, (req, res) =&gt; res.json({ reached: <span class="tok-keyword">true</span> }));</code></pre>
<pre><code class="language-bash">curl -m 3 /hang</code></pre>
<div class="out">server: middleware chạy, nhưng không bao giờ gọi next()
client: (im lặng suốt 3 giây)
curl exit=28   ← Operation timed out</div>
<div class="pitfall">Không lỗi, không log, không sập — server khoẻ mạnh hoàn toàn và request chỉ đơn giản là không bao giờ kết thúc. Tệ hơn, kết nối vẫn mở, nên đủ nhiều cú như vậy sẽ vắt cạn hồ kết nối và kéo sập cả API. Phiên bản hay gặp nhất ngoài đời là một middleware <code>async</code> có nhánh <code>return</code> sớm mà quên cả <code>res</code> lẫn <code>next</code>. Khi một endpoint duy nhất "treo mãi mãi" trong khi mọi thứ khác vẫn chạy, hãy đi tìm cái nhánh middleware kết thúc mà không làm cả hai việc đó.</div>
<div class="note-ct">Chồng middleware của website này, đọc thẳng từ <code>src/index.ts</code>, theo đúng thứ tự: cài đặt <code>trust proxy</code> → mã request (gắn header <code>X-Request-ID</code>) → header bảo mật (helmet) → CORS → đọc thân request (<code>express.json</code>, <code>urlencoded</code>, đọc cookie) → nén → ghi log truy cập (morgan) → file tĩnh (chỉ ở môi trường dev; production để Nginx phục vụ) → giới hạn tần suất trên <code>/api/</code> → các router → 404 dạng JSON → error handler. Không có <code>authenticate</code> toàn cục: mỗi router tự chọn theo từng route giữa <code>authenticate</code> (không có token hợp lệ ⇒ 401), <code>optionalAuth</code> (có token thì giải mã vào <code>req.user</code>, KHÔNG bao giờ từ chối) và <code>requireAdmin</code>. Việc tách "giải mã token" khỏi "bắt buộc phải có token" là cố ý: nhờ đó một endpoint có thể phục vụ cả khách vãng lai lẫn người đã đăng nhập với nội dung khác nhau, mà không phải viết route hai lần. Một hệ quả của thứ tự đáng để ý: log truy cập đứng <em>sau</em> <code>express.json</code>, nên request mang JSON hỏng bị bộ đọc trả 400 trước và không bao giờ tới dòng log — muốn thấy cả những request đó thì đặt logger lên đầu.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Kiến thức cốt lõi Express.js</span><span class="lc-sub">Middleware, next() và đường ống xử lý request.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở SDN302 — bài 2.2: Middleware: trái tim của Express</span><span class="lc-sub">Nếu bạn đã học môn SDN302 ở Academy thì phần này không còn lạ. Giống: middleware, tự viết một logger và thứ tự khai báo quyết định thứ tự chạy. Khác: Courses viết logger đo thời gian thật và đi vào middleware theo phạm vi. Ở bài này mình học thêm: dây chuyền theo đúng thứ tự chạy, những middleware có sẵn dùng thật, middleware theo phạm vi — hình dạng của mọi chốt chặn. Chưa học SDN302 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI SDN302 →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/java-web-application-development/learn?lessonSlug=prj301-filter" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở PRJ301 — bài 8.1: Filter: code chạy trước mọi request</span><span class="lc-sub">Nếu bạn đã học môn PRJ301 ở Academy thì phần này không còn lạ. Giống: một chuỗi mắt xích đứng trước handler, gọi chain.doFilter() / next() thì request đi tiếp, không gọi thì dừng (code ở đó viết bằng Node.js, không phải Java — nhưng ý tưởng dùng được nguyên). Khác: Filter của Servlet và middleware của Express là cùng một ý tưởng ở hai nền tảng. Ở bài này mình học thêm: dây chuyền theo đúng thứ tự chạy, tự viết logger đo thời gian thật, middleware theo phạm vi — hình dạng của mọi chốt chặn. Chưa học PRJ301 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI PRJ301 →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một middleware log-request ghi thời điểm vào, gọi <code>next()</code>, rồi log method, đường dẫn và thời lượng sau khi response xong.</li>
<li>Thêm <code>express.json()</code> và đọc một body POST; rồi gỡ nó và thấy <code>req.body</code> thành undefined.</li>
<li>Cố ý quên <code>next()</code> trong một middleware và xem request treo mãi.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn viết được một logger chạy, thấy express.json điền req.body, và tái hiện được cú treo vì quên next().</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Middleware</span><span class="v">Một hàm có (req, res, next) trong chuỗi request.</span></div>
  <div class="kv"><span class="k">next()</span><span class="v">Chuyển quyền sang middleware kế; quên nó làm treo request.</span></div>
  <div class="kv"><span class="k">express.json()</span><span class="v">Middleware dựng sẵn parse body JSON vào req.body.</span></div>
  <div class="kv"><span class="k">express.static()</span><span class="v">Middleware dựng sẵn phục vụ file từ một thư mục.</span></div>
  <div class="kv"><span class="k">Middleware theo phạm vi</span><span class="v">Middleware chỉ áp cho một route hoặc router.</span></div>
  <div class="kv"><span class="k">Thứ tự chuỗi</span><span class="v">Middleware chạy theo thứ tự nó được đăng ký.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Middleware là một hàm (req, res, next) trong chuỗi mọi request đi qua.</li><li>Gọi next() để đi tiếp; quên nó để request treo lại.</li><li>express.json() điền req.body; express.static() phục vụ file.</li><li>Middleware theo phạm vi là hình dạng của mọi chốt chặn — áp cho một route hoặc router.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 5.4 ─────────────────────────── */
    {
      title: '5.4 — Centralised error handling|||5.4 — Xử lý lỗi tập trung',
      slug: 'nodejs-5-4-xu-ly-loi',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-5-4-xu-ly-loi.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-5-4-xu-ly-loi.jpg',
        scenario: 'nodejs-error-handling',
        durationSeconds: 19,
        caption: { en: "Centralised error handling", vi: "Xử lý lỗi tập trung" },
      },
      type: 'VIDEO',
      description: 'Error middleware 4 tham số, lớp AppError, 404 dạng JSON, và cú treo request kinh điển của Express 4 với handler async.',
      content: `${G054}

<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4</span>
<h2>Centralised error handling</h2>
<p class="lead">In lesson 3.5, a <code>throw</code> inside a handler killed the whole process — every visitor's connection died because one request hit a bad row. This lesson removes that failure mode permanently, with about twenty lines of code you will write once and never touch again.</p>

<h3>The error handler is just middleware with four arguments</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>((err, req, res, next) =&gt; {   <span class="tok-comment">// FOUR parameters — that is the signal</span>
  res.<span class="tok-fn">status</span>(<span class="tok-number">500</span>).<span class="tok-fn">json</span>({ error: <span class="tok-string">'Internal server error'</span> });
});</code></pre>
<div class="callout danger">Express decides a function is an error handler by counting its declared parameters with <code>fn.length</code>, at the moment an error reaches it. Write <code>(err, req, res)</code> with three, and it silently becomes a normal middleware that never runs for errors. Omit the unused <code>next</code> and your error handling quietly disappears — with no warning at startup. If errors are "not reaching the handler", count the parameters first.</div>

<h3>How an error gets there</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">A</div><div class="lz-t">throw in sync code</div><div class="lz-d">Express catches it for you</div></div>
  <div class="lz-step"><div class="lz-k">B</div><div class="lz-t">next(err)</div><div class="lz-d">explicit — works everywhere, any version</div></div>
  <div class="lz-step"><div class="lz-k">C</div><div class="lz-t">throw in async code</div><div class="lz-d">Express 5 catches it · Express 4 does NOT</div></div>
  <div class="lz-step"><div class="lz-k">→</div><div class="lz-t">error handler</div><div class="lz-d">one place, one response shape</div></div>
</div>

<h3>Path C is the one that bites — proof</h3>
<p>The exact same two routes, run on Express 4.22.2 and on Express 5.2.1:</p>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/sync-throw'</span>, (req, res) =&gt; {
  <span class="tok-keyword">throw new</span> Error(<span class="tok-string">'blew up in a sync handler'</span>);
});

app.<span class="tok-fn">get</span>(<span class="tok-string">'/async-throw'</span>, <span class="tok-keyword">async</span> (req, res) =&gt; {
  <span class="tok-keyword">await new</span> Promise((r) =&gt; setTimeout(r, <span class="tok-number">10</span>));
  <span class="tok-keyword">throw new</span> Error(<span class="tok-string">'blew up AFTER an await'</span>);
});</code></pre>
<p><strong>Express 4.22.2:</strong></p>
<div class="out">GET /sync-throw
  server : [error handler] caught: blew up in a sync handler
  client : {"error":"blew up in a sync handler"}   [500]

GET /async-throw
  server : !! unhandledRejection: blew up AFTER an await
  client : (nothing — 5 second timeout)
  curl exit=28,  http status = 000</div>
<p><strong>Express 5.2.1, identical code:</strong></p>
<div class="out">GET /sync-throw   → {"error":{"code":"INTERNAL","message":"…"}}   [500]
GET /async-throw  → {"error":{"code":"INTERNAL","message":"…"}}   [500]</div>
<div class="pitfall">On Express 4 the async route <strong>never answers</strong>. The client waits forever; the error only shows up as an <code>unhandledRejection</code> in the logs, disconnected from the request that caused it. Since every real route is async — you await the database — this is the single most common cause of "our API randomly hangs" in Express 4 codebases. The old fix was to wrap every handler: <code>const wrap = fn =&gt; (req, res, next) =&gt; Promise.resolve(fn(req, res, next)).catch(next);</code> — you will still see this in a lot of code, and on Express 5 you no longer need it.</div>
<div class="callout warn">Express 5 catches a rejected promise <em>returned by the handler</em>. It cannot catch an error thrown inside a callback you scheduled yourself — <code>setTimeout(() =&gt; { throw new Error('x') }, 10)</code> still crashes the process, because by the time it runs, the request's call stack is long gone. If you must throw from a callback, plumb it through <code>next(err)</code>.</div>

<h3>An error class that carries an HTTP status</h3>
<p>A raw <code>Error</code> has only a message, so the handler cannot tell "note not found" (404, the client's problem) from "database is down" (500, our problem). Give the error the two facts the HTTP layer needs:</p>
<pre><code class="language-bash"><span class="tok-keyword">export class</span> AppError <span class="tok-keyword">extends</span> Error {
  <span class="tok-fn">constructor</span>(status, code, message) {
    <span class="tok-fn">super</span>(message);
    <span class="tok-keyword">this</span>.status = status;   <span class="tok-comment">// HTTP status</span>
    <span class="tok-keyword">this</span>.code = code;       <span class="tok-comment">// stable machine-readable string</span>
  }
}</code></pre>
<pre><code class="language-typescript"><span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">404</span>, <span class="tok-string">'NOTE_NOT_FOUND'</span>, <span class="tok-string">'Note 42 does not exist'</span>);
<span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">422</span>, <span class="tok-string">'VALIDATION_FAILED'</span>, <span class="tok-string">'title is required'</span>);</code></pre>
<div class="out">GET /app-error   → {"error":{"code":"NOTE_NOT_FOUND","message":"Không tìm thấy ghi chú"}}   [404]
GET /next-error  → {"error":{"code":"VALIDATION_FAILED","message":"title không được để trống"}} [422]</div>
<div class="callout ok">Why both a <code>status</code> and a <code>code</code>? The status is for HTTP and for proxies. The <code>code</code> is for your frontend: it can branch on <code>NOTE_NOT_FOUND</code> forever, while the human-readable message is free to change, get translated, or get rewritten by a designer. Never make a client parse the message string.</div>

<h3>The full handler</h3>
<pre><code class="language-typescript"><span class="tok-keyword">export function</span> <span class="tok-fn">errorHandler</span>(err, req, res, next) {
  <span class="tok-keyword">const</span> status = err.status || <span class="tok-number">500</span>;

  <span class="tok-comment">// 5xx = our bug: log the whole stack, we need it</span>
  <span class="tok-keyword">if</span> (status &gt;= <span class="tok-number">500</span>) console.error(<span class="tok-string">'[500]'</span>, err.stack);

  res.<span class="tok-fn">status</span>(status).<span class="tok-fn">json</span>({
    error: {
      code: err.code || <span class="tok-string">'INTERNAL'</span>,
      <span class="tok-comment">// 4xx messages are written FOR the client; 5xx messages are not</span>
      message: status &gt;= <span class="tok-number">500</span> ? <span class="tok-string">'Internal server error'</span> : err.message,
    },
  });
}</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">Never echo a 500 message</span><span class="v">Internal messages leak table names, file paths and query fragments. Log them, do not send them.</span></div>
  <div class="kv"><span class="k">Always log 5xx with the stack</span><span class="v">A 500 you cannot reproduce is a 500 you cannot fix. 4xx are normal traffic — logging every one of them is just noise.</span></div>
  <div class="kv"><span class="k">One response shape, everywhere</span><span class="v"><code>{ error: { code, message } }</code>. The frontend writes ONE error handler instead of guessing per endpoint.</span></div>
  <div class="kv"><span class="k">Keep the 4th parameter</span><span class="v">Even unused. It is the only reason Express treats this as an error handler.</span></div>
</div>

<h3>The JSON 404 — and why order matters again</h3>
<pre><code class="language-typescript"><span class="tok-comment">// AFTER every route, BEFORE the error handler</span>
app.<span class="tok-fn">use</span>((req, res) =&gt; {
  res.<span class="tok-fn">status</span>(<span class="tok-number">404</span>).<span class="tok-fn">json</span>({
    error: { code: <span class="tok-string">'NOT_FOUND'</span>, message: \`Cannot \${req.method} \${req.path}\` },
  });
});

app.<span class="tok-fn">use</span>(errorHandler);   <span class="tok-comment">// LAST</span></code></pre>
<pre><code class="language-bash">curl /api/v1/khong-co</code></pre>
<div class="out">{"error":{"code":"NOT_FOUND","message":"Cannot GET /api/v1/khong-co"}}   [404]</div>
<div class="pitfall">Put these two above your routers and every request becomes a 404, because <code>app.use</code> with no path matches everything. It is the most common way to break a working app while "tidying up" the file — and the symptom (every endpoint suddenly 404s, including ones you did not touch) sends people hunting in completely the wrong place.</div>

<h3>The two errors that still kill the process</h3>
<p>Express catches errors <em>inside a request</em>. Two categories live outside any request, and both end the process by default in modern Node:</p>
<pre><code class="language-typescript">process.<span class="tok-fn">on</span>(<span class="tok-string">'unhandledRejection'</span>, (reason) =&gt; {
  console.error(<span class="tok-string">'unhandledRejection'</span>, reason);
  process.<span class="tok-fn">exit</span>(<span class="tok-number">1</span>);        <span class="tok-comment">// log, then let the supervisor restart us</span>
});
process.<span class="tok-fn">on</span>(<span class="tok-string">'uncaughtException'</span>, (err) =&gt; {
  console.error(<span class="tok-string">'uncaughtException'</span>, err);
  process.<span class="tok-fn">exit</span>(<span class="tok-number">1</span>);
});</code></pre>
<div class="callout warn">Note what these handlers do <strong>not</strong> do: keep running. After an uncaught exception the process state is unknown — a half-finished transaction, a released lock, a corrupted module-level cache. Log it and exit; let Docker or systemd start a clean process. A server that "survives" an uncaught exception is a server quietly serving wrong data. This is exactly why lesson 1.4 spent time on <code>unhandledRejection</code>.</div>

<h3>Where validation errors come from</h3>
<p>Most 4xx responses in a real API are not thrown by you — they come from a library. The pattern is always the same: catch a known error type, convert it to your shape.</p>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>((err, req, res, next) =&gt; {
  <span class="tok-comment">// body-parser's malformed-JSON error</span>
  <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.parse.failed'</span>)
    err = <span class="tok-keyword">new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">400</span>, <span class="tok-string">'INVALID_JSON'</span>, <span class="tok-string">'Request body is not valid JSON'</span>);
  <span class="tok-comment">// body too large</span>
  <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.too.large'</span>)
    err = <span class="tok-keyword">new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">413</span>, <span class="tok-string">'PAYLOAD_TOO_LARGE'</span>, <span class="tok-string">'Request body is too large'</span>);
  <span class="tok-comment">// … then the generic handling below</span>
});</code></pre>
<p>Chapter 7 adds Prisma's <code>P2002</code> (unique constraint) → 409 Conflict, and chapter 8 adds JWT's <code>TokenExpiredError</code> → 401. They all plug into this one function, which is the entire point of centralising.</p>
<div class="note-ct">This site's error handler does exactly the above and one thing more: it attaches a short request id to every 5xx, logs it beside the stack, and returns it in the response. When someone reports "it failed", the id in their screenshot finds the exact stack trace in the logs in one grep — instead of guessing which of four hundred 500s that day was theirs.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Express.js Core Concepts</span><span class="lc-sub">Error middleware and response shapes, with exercises.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in SDN302 — lesson 2.2: Middleware: the heart of Express</span><span class="lc-sub">If you took SDN302 on Academy, this part will feel familiar. Same: an error handler is a four-argument middleware. Different: Courses shows three ways an error reaches the handler and which one Express 4 misses. In this lesson we add: a throw inside async code (Express 5 catches it, Express 4 does not, with proof), an error class carrying an HTTP code, JSON 404s, two kinds of error that still kill the process. If you have not taken SDN302, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN SDN302 LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write a four-argument error handler <code>(err, req, res, next)</code> and mount it last; make a route throw and watch it respond with JSON.</li>
<li>Create an <code>AppError</code> class carrying an HTTP status, throw it, and have the handler use <code>err.status</code>.</li>
<li>In Express 4, throw inside an async handler with no try/catch and watch the request hang; fix it by forwarding the error to next.</li>
</ol>
<p><strong>Done when:</strong> you have one central error handler returning JSON, an AppError with a status, and a fixed async-throw hang.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Error handler</span><span class="v">Middleware with four args that catches errors.</span></div>
  <div class="kv"><span class="k">AppError</span><span class="v">A custom error class carrying an HTTP status code.</span></div>
  <div class="kv"><span class="k">next(err)</span><span class="v">Forwards an error to the error-handling middleware.</span></div>
  <div class="kv"><span class="k">Async throw</span><span class="v">In Express 4, async rejections are not caught automatically.</span></div>
  <div class="kv"><span class="k">JSON 404</span><span class="v">A not-found handler returning a consistent JSON body.</span></div>
  <div class="kv"><span class="k">Order matters</span><span class="v">The error handler must be mounted after all routes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>The error handler is just middleware with four arguments, mounted last.</li><li>A custom AppError carries an HTTP status so the handler can respond correctly.</li><li>In Express 4 an async throw without try/catch hangs the request — forward it to next.</li><li>A JSON 404 and the error handler must sit after the routes; order matters again.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4</span>
<h2>Xử lý lỗi tập trung</h2>
<p class="lead">Ở bài 3.5, một câu <code>throw</code> trong handler giết cả tiến trình — kết nối của mọi người dùng chết theo chỉ vì một request đụng phải một bản ghi hỏng. Bài này xoá vĩnh viễn kiểu hỏng đó, bằng khoảng hai mươi dòng code bạn viết một lần rồi không bao giờ đụng lại.</p>

<h3>Error handler chỉ là middleware có bốn tham số</h3>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>((err, req, res, next) =&gt; {   <span class="tok-comment">// BỐN tham số — đó chính là tín hiệu</span>
  res.<span class="tok-fn">status</span>(<span class="tok-number">500</span>).<span class="tok-fn">json</span>({ error: <span class="tok-string">'Lỗi hệ thống'</span> });
});</code></pre>
<div class="callout danger">Express xác định một hàm có phải error handler hay không bằng cách <strong>đếm số tham số khai báo</strong> qua <code>fn.length</code>, vào lúc có lỗi đi tới hàm đó. Viết <code>(err, req, res)</code> ba tham số thì nó lặng lẽ trở thành middleware thường và không bao giờ chạy cho lỗi. Bỏ cái <code>next</code> không dùng đi là toàn bộ phần xử lý lỗi của bạn biến mất — mà không có cảnh báo nào lúc khởi động. Nếu lỗi "không tới được handler", việc đầu tiên là đếm tham số.</div>

<h3>Lỗi đi tới đó bằng đường nào</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">A</div><div class="lz-t">throw trong code đồng bộ</div><div class="lz-d">Express tự bắt giúp bạn</div></div>
  <div class="lz-step"><div class="lz-k">B</div><div class="lz-t">next(err)</div><div class="lz-d">tường minh — chạy ở mọi nơi, mọi phiên bản</div></div>
  <div class="lz-step"><div class="lz-k">C</div><div class="lz-t">throw trong code async</div><div class="lz-d">Express 5 bắt được · Express 4 thì KHÔNG</div></div>
  <div class="lz-step"><div class="lz-k">→</div><div class="lz-t">error handler</div><div class="lz-d">một chỗ, một hình dạng phản hồi</div></div>
</div>

<h3>Đường C mới là đường cắn người — bằng chứng</h3>
<p>Y hệt hai route đó, chạy trên Express 4.22.2 và trên Express 5.2.1:</p>
<pre><code class="language-typescript">app.<span class="tok-fn">get</span>(<span class="tok-string">'/sync-throw'</span>, (req, res) =&gt; {
  <span class="tok-keyword">throw new</span> Error(<span class="tok-string">'nổ ở handler đồng bộ'</span>);
});

app.<span class="tok-fn">get</span>(<span class="tok-string">'/async-throw'</span>, <span class="tok-keyword">async</span> (req, res) =&gt; {
  <span class="tok-keyword">await new</span> Promise((r) =&gt; setTimeout(r, <span class="tok-number">10</span>));
  <span class="tok-keyword">throw new</span> Error(<span class="tok-string">'nổ SAU một lệnh await'</span>);
});</code></pre>
<p><strong>Express 4.22.2:</strong></p>
<div class="out">GET /sync-throw
  server : [error handler] đã bắt được: nổ ở handler đồng bộ
  client : {"error":"nổ ở handler đồng bộ"}   [500]

GET /async-throw
  server : !! unhandledRejection: nổ SAU một lệnh await
  client : (không gì cả — hết 5 giây timeout)
  curl exit=28,  http status = 000</div>
<p><strong>Express 5.2.1, cùng một đoạn code:</strong></p>
<div class="out">GET /sync-throw   → {"error":{"code":"INTERNAL","message":"…"}}   [500]
GET /async-throw  → {"error":{"code":"INTERNAL","message":"…"}}   [500]</div>
<div class="pitfall">Trên Express 4, route async <strong>không bao giờ trả lời</strong>. Client chờ vô tận; lỗi chỉ hiện ra dưới dạng <code>unhandledRejection</code> trong log, tách rời khỏi request đã gây ra nó. Mà mọi route thật đều là async — vì bạn phải await cơ sở dữ liệu — nên đây là nguyên nhân số một của câu than "API của bọn tôi thỉnh thoảng treo" trong các code base Express 4. Cách chữa ngày xưa là bọc mọi handler: <code>const wrap = fn =&gt; (req, res, next) =&gt; Promise.resolve(fn(req, res, next)).catch(next);</code> — bạn vẫn sẽ thấy nó trong rất nhiều code, và trên Express 5 thì không cần nữa.</div>
<div class="callout warn">Express 5 bắt được promise bị từ chối <em>do handler trả về</em>. Nó KHÔNG bắt được lỗi ném ra bên trong một callback do chính bạn hẹn giờ — <code>setTimeout(() =&gt; { throw new Error('x') }, 10)</code> vẫn làm sập tiến trình, vì lúc nó chạy thì ngăn xếp của request đã tan từ lâu. Nếu buộc phải ném từ trong callback, hãy dẫn nó ra bằng <code>next(err)</code>.</div>

<h3>Một lớp lỗi mang theo mã HTTP</h3>
<p>Một <code>Error</code> trần chỉ có message, nên handler không thể phân biệt "không tìm thấy ghi chú" (404, lỗi của client) với "cơ sở dữ liệu sập" (500, lỗi của ta). Hãy gắn vào lỗi đúng hai dữ kiện mà tầng HTTP cần:</p>
<pre><code class="language-bash"><span class="tok-keyword">export class</span> AppError <span class="tok-keyword">extends</span> Error {
  <span class="tok-fn">constructor</span>(status, code, message) {
    <span class="tok-fn">super</span>(message);
    <span class="tok-keyword">this</span>.status = status;   <span class="tok-comment">// mã trạng thái HTTP</span>
    <span class="tok-keyword">this</span>.code = code;       <span class="tok-comment">// chuỗi ổn định cho máy đọc</span>
  }
}</code></pre>
<pre><code class="language-typescript"><span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">404</span>, <span class="tok-string">'NOTE_NOT_FOUND'</span>, <span class="tok-string">'Không tìm thấy ghi chú'</span>);
<span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">422</span>, <span class="tok-string">'VALIDATION_FAILED'</span>, <span class="tok-string">'title không được để trống'</span>);</code></pre>
<div class="out">GET /app-error   → {"error":{"code":"NOTE_NOT_FOUND","message":"Không tìm thấy ghi chú"}}   [404]
GET /next-error  → {"error":{"code":"VALIDATION_FAILED","message":"title không được để trống"}} [422]</div>
<div class="callout ok">Vì sao cần cả <code>status</code> lẫn <code>code</code>? Mã trạng thái dành cho HTTP và cho các proxy. Còn <code>code</code> dành cho frontend của bạn: nó có thể rẽ nhánh theo <code>NOTE_NOT_FOUND</code> mãi mãi, trong khi câu chữ dành cho người đọc thì được tự do thay đổi, được dịch, hoặc bị người thiết kế viết lại. Đừng bao giờ bắt client phải bóc tách chuỗi message.</div>

<h3>Bản handler đầy đủ</h3>
<pre><code class="language-typescript"><span class="tok-keyword">export function</span> <span class="tok-fn">errorHandler</span>(err, req, res, next) {
  <span class="tok-keyword">const</span> status = err.status || <span class="tok-number">500</span>;

  <span class="tok-comment">// 5xx = bug của mình: ghi cả stack, ta cần nó</span>
  <span class="tok-keyword">if</span> (status &gt;= <span class="tok-number">500</span>) console.error(<span class="tok-string">'[500]'</span>, err.stack);

  res.<span class="tok-fn">status</span>(status).<span class="tok-fn">json</span>({
    error: {
      code: err.code || <span class="tok-string">'INTERNAL'</span>,
      <span class="tok-comment">// message của 4xx viết CHO client; của 5xx thì không</span>
      message: status &gt;= <span class="tok-number">500</span> ? <span class="tok-string">'Lỗi hệ thống'</span> : err.message,
    },
  });
}</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">Đừng bao giờ trả nguyên message của 500</span><span class="v">Message nội bộ để lộ tên bảng, đường dẫn file và mảnh câu truy vấn. Hãy ghi log, đừng gửi đi.</span></div>
  <div class="kv"><span class="k">Luôn log 5xx kèm stack</span><span class="v">Một lỗi 500 không tái hiện được là một lỗi 500 không sửa được. Còn 4xx là lưu lượng bình thường — log hết chỉ tổ ồn.</span></div>
  <div class="kv"><span class="k">Một hình dạng phản hồi, ở mọi nơi</span><span class="v"><code>{ error: { code, message } }</code>. Frontend viết MỘT chỗ bắt lỗi thay vì đoán mò theo từng endpoint.</span></div>
  <div class="kv"><span class="k">Giữ tham số thứ tư</span><span class="v">Kể cả khi không dùng. Đó là lý do duy nhất khiến Express coi hàm này là error handler.</span></div>
</div>

<h3>404 dạng JSON — và một lần nữa, thứ tự quyết định</h3>
<pre><code class="language-typescript"><span class="tok-comment">// SAU mọi route, TRƯỚC error handler</span>
app.<span class="tok-fn">use</span>((req, res) =&gt; {
  res.<span class="tok-fn">status</span>(<span class="tok-number">404</span>).<span class="tok-fn">json</span>({
    error: { code: <span class="tok-string">'NOT_FOUND'</span>, message: \`Cannot \${req.method} \${req.path}\` },
  });
});

app.<span class="tok-fn">use</span>(errorHandler);   <span class="tok-comment">// CUỐI CÙNG</span></code></pre>
<pre><code class="language-bash">curl /api/v1/khong-co</code></pre>
<div class="out">{"error":{"code":"NOT_FOUND","message":"Cannot GET /api/v1/khong-co"}}   [404]</div>
<div class="pitfall">Đặt hai thứ này lên trên các router thì mọi request đều thành 404, vì <code>app.use</code> không kèm đường dẫn sẽ khớp tất cả. Đây là cách phổ biến nhất để làm hỏng một ứng dụng đang chạy ngon trong lúc "dọn dẹp cho gọn file" — và triệu chứng của nó (mọi endpoint bỗng dưng 404, kể cả những cái bạn không hề đụng vào) đẩy người ta đi tìm nguyên nhân ở nơi hoàn toàn sai.</div>

<h3>Hai loại lỗi vẫn giết được tiến trình</h3>
<p>Express bắt lỗi <em>bên trong một request</em>. Có hai loại nằm ngoài mọi request, và trong Node hiện đại thì mặc định cả hai đều kết liễu tiến trình:</p>
<pre><code class="language-typescript">process.<span class="tok-fn">on</span>(<span class="tok-string">'unhandledRejection'</span>, (reason) =&gt; {
  console.error(<span class="tok-string">'unhandledRejection'</span>, reason);
  process.<span class="tok-fn">exit</span>(<span class="tok-number">1</span>);        <span class="tok-comment">// ghi log, rồi để bộ giám sát khởi động lại</span>
});
process.<span class="tok-fn">on</span>(<span class="tok-string">'uncaughtException'</span>, (err) =&gt; {
  console.error(<span class="tok-string">'uncaughtException'</span>, err);
  process.<span class="tok-fn">exit</span>(<span class="tok-number">1</span>);
});</code></pre>
<div class="callout warn">Hãy để ý điều mà hai handler này <strong>không</strong> làm: chạy tiếp. Sau một ngoại lệ không bắt được, trạng thái tiến trình là không xác định — một giao dịch dở dang, một khoá đã nhả, một bộ nhớ đệm cấp module bị sai. Hãy ghi log rồi thoát; để Docker hoặc systemd dựng lên một tiến trình sạch. Một server "sống sót" qua ngoại lệ không bắt được là một server đang lặng lẽ phục vụ dữ liệu sai. Đây đúng là lý do bài 1.4 đã dành thời gian cho <code>unhandledRejection</code>.</div>

<h3>Lỗi kiểm tra dữ liệu đến từ đâu</h3>
<p>Phần lớn phản hồi 4xx trong một API thật không do bạn ném ra — chúng đến từ thư viện. Khuôn mẫu luôn giống nhau: bắt một loại lỗi đã biết, đổi nó sang hình dạng của mình.</p>
<pre><code class="language-typescript">app.<span class="tok-fn">use</span>((err, req, res, next) =&gt; {
  <span class="tok-comment">// lỗi JSON hỏng của body-parser</span>
  <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.parse.failed'</span>)
    err = <span class="tok-keyword">new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">400</span>, <span class="tok-string">'INVALID_JSON'</span>, <span class="tok-string">'Body của request không phải JSON hợp lệ'</span>);
  <span class="tok-comment">// body quá lớn</span>
  <span class="tok-keyword">if</span> (err.type === <span class="tok-string">'entity.too.large'</span>)
    err = <span class="tok-keyword">new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">413</span>, <span class="tok-string">'PAYLOAD_TOO_LARGE'</span>, <span class="tok-string">'Body của request quá lớn'</span>);
  <span class="tok-comment">// … rồi tới phần xử lý chung bên dưới</span>
});</code></pre>
<p>Chương 7 sẽ thêm mã <code>P2002</code> của Prisma (vi phạm ràng buộc duy nhất) → 409 Conflict, chương 8 thêm <code>TokenExpiredError</code> của JWT → 401. Tất cả đều cắm vào đúng một hàm này, và đó chính là toàn bộ ý nghĩa của chữ "tập trung".</p>
<div class="note-ct">Error handler của website này làm đúng những việc trên, cộng thêm một việc nữa: gắn một mã request ngắn vào mọi lỗi 5xx, ghi mã đó cạnh stack trong log và trả nó về trong phản hồi. Khi ai đó báo "nó lỗi rồi", cái mã trong ảnh chụp màn hình của họ tìm ra đúng stack trace trong log chỉ bằng một lệnh grep — thay vì phải đoán xem trong bốn trăm lỗi 500 hôm đó thì cái nào là của họ.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Kiến thức cốt lõi Express.js</span><span class="lc-sub">Middleware xử lý lỗi và hình dạng phản hồi, kèm bài tập.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-2-2-middleware" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở SDN302 — bài 2.2: Middleware: trái tim của Express</span><span class="lc-sub">Nếu bạn đã học môn SDN302 ở Academy thì phần này không còn lạ. Giống: error handler là middleware nhận bốn tham số. Khác: Courses chỉ ra ba đường để lỗi tới handler và đường nào làm Express 4 bỏ sót. Ở bài này mình học thêm: lỗi throw trong code async (Express 5 bắt được, Express 4 thì không, kèm bằng chứng), lớp lỗi mang mã HTTP, 404 dạng JSON, hai loại lỗi vẫn giết được tiến trình. Chưa học SDN302 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI SDN302 →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một error handler bốn tham số <code>(err, req, res, next)</code> và gắn nó cuối cùng; cho một route ném lỗi và xem nó trả JSON.</li>
<li>Tạo một lớp <code>AppError</code> mang mã trạng thái HTTP, ném nó, và cho handler dùng <code>err.status</code>.</li>
<li>Trong Express 4, ném trong một handler async không try/catch và xem request treo; sửa bằng cách chuyển lỗi sang next.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một error handler tập trung trả JSON, một AppError mang status, và một cú treo async-throw đã sửa.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Error handler</span><span class="v">Middleware bốn tham số bắt lỗi.</span></div>
  <div class="kv"><span class="k">AppError</span><span class="v">Một lớp lỗi tự định nghĩa mang mã trạng thái HTTP.</span></div>
  <div class="kv"><span class="k">next(err)</span><span class="v">Chuyển một lỗi sang middleware xử lý lỗi.</span></div>
  <div class="kv"><span class="k">Async throw</span><span class="v">Trong Express 4, rejection async không được bắt tự động.</span></div>
  <div class="kv"><span class="k">JSON 404</span><span class="v">Một handler not-found trả một body JSON nhất quán.</span></div>
  <div class="kv"><span class="k">Thứ tự quan trọng</span><span class="v">Error handler phải gắn sau mọi route.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Error handler chỉ là middleware bốn tham số, gắn cuối cùng.</li><li>Một AppError tự định nghĩa mang mã HTTP để handler trả lời đúng.</li><li>Trong Express 4 một throw async không try/catch làm treo request — chuyển nó sang next.</li><li>JSON 404 và error handler phải đứng sau các route; thứ tự lại quan trọng.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 5.5 ─────────────────────────── */
    {
      title: '5.5 — Assembling the Notes API|||5.5 — Ráp thành Notes API hoàn chỉnh',
      slug: 'nodejs-5-5-notes-api',
      type: 'VIDEO',
      description: 'Cấu trúc thư mục theo tầng, đủ 5 route CRUD chạy thật, tách app khỏi server để test được, và tắt server đúng cách.',
      content: `${G055}

<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5</span>
<h2>Assembling the Notes API</h2>
<p class="lead">Everything from this chapter, in one working application — the project we introduced in lesson 0.4. It stores notes in memory for now; chapter 7 swaps that for PostgreSQL by changing exactly one file, which is the point of the structure below.</p>

<h3>The file layout</h3>
<pre><code>src/
├── index.mjs                  ← starts the server, handles signals
├── app.mjs                    ← builds the Express app (no listen!)
├── routes/
│   └── notes.routes.mjs       ← HTTP: paths, status codes, validation
├── services/
│   └── notes.service.mjs      ← business rules, zero HTTP knowledge
└── middleware/
    ├── errors.mjs             ← AppError, notFound, errorHandler
    └── logger.mjs             ← request logger</code></pre>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">index.mjs</span><span class="lz-lnote">process concerns: port, signals, shutdown</span></div>
  <div class="lz-layer"><span class="lz-lname">app.mjs</span><span class="lz-lnote">wiring: middleware order, mount points</span></div>
  <div class="lz-layer"><span class="lz-lname">routes/</span><span class="lz-lnote">HTTP translation: params in, status codes out</span></div>
  <div class="lz-layer"><span class="lz-lname">services/</span><span class="lz-lnote">the actual rules — no req, no res</span></div>
</div>
<div class="callout ok">The one rule that keeps this honest: <strong>a service file never imports <code>req</code> or <code>res</code></strong>. If a service needs the user id, it takes a <code>userId</code> argument. That single restriction is what lets you call the same function from a route, a background job (chapter 13) and a test (chapter 14) without a fake HTTP request.</div>

<h3>app.mjs — the wiring, in order</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> express <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;
<span class="tok-keyword">import</span> notesRouter <span class="tok-keyword">from</span> <span class="tok-string">'./routes/notes.routes.mjs'</span>;
<span class="tok-keyword">import</span> { notFound, errorHandler } <span class="tok-keyword">from</span> <span class="tok-string">'./middleware/errors.mjs'</span>;
<span class="tok-keyword">import</span> { requestLogger } <span class="tok-keyword">from</span> <span class="tok-string">'./middleware/logger.mjs'</span>;

<span class="tok-keyword">export function</span> <span class="tok-fn">createApp</span>() {
  <span class="tok-keyword">const</span> app = <span class="tok-fn">express</span>();
  app.<span class="tok-fn">disable</span>(<span class="tok-string">'x-powered-by'</span>);                    <span class="tok-comment">// stop advertising the stack</span>
  app.<span class="tok-fn">use</span>(requestLogger);                          <span class="tok-comment">// first: logs even a 400 for broken JSON</span>
  app.<span class="tok-fn">use</span>(express.<span class="tok-fn">json</span>({ limit: <span class="tok-string">'100kb'</span> }));

  app.<span class="tok-fn">get</span>(<span class="tok-string">'/health'</span>, (req, res) =&gt; res.<span class="tok-fn">json</span>({ status: <span class="tok-string">'ok'</span> }));
  app.<span class="tok-fn">use</span>(<span class="tok-string">'/api/v1/notes'</span>, notesRouter);

  app.<span class="tok-fn">use</span>(notFound);                               <span class="tok-comment">// after routes</span>
  app.<span class="tok-fn">use</span>(errorHandler);                           <span class="tok-comment">// last</span>
  <span class="tok-keyword">return</span> app;
}</code></pre>
<div class="callout"><strong>Why <code>createApp()</code> returns the app instead of listening.</strong> A function that builds an app can be called by a test with no port, no socket and no cleanup — chapter 14 does exactly that. It also means you can build two apps in one process. Any file that calls <code>app.listen()</code> at import time is a file you cannot test without starting a server.</div>

<h3>The router — HTTP, and nothing else</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> router = <span class="tok-fn">Router</span>();

router.<span class="tok-fn">get</span>(<span class="tok-string">'/'</span>, (req, res) =&gt; {
  <span class="tok-keyword">const</span> page  = Number(req.query.page ?? <span class="tok-number">1</span>);
  <span class="tok-keyword">const</span> limit = Math.<span class="tok-fn">min</span>(Number(req.query.limit ?? <span class="tok-number">10</span>), <span class="tok-number">50</span>);
  res.<span class="tok-fn">json</span>(service.<span class="tok-fn">list</span>({ page, limit, q: req.query.q }));
});

router.<span class="tok-fn">get</span>(<span class="tok-string">'/:id'</span>, (req, res) =&gt; {
  <span class="tok-keyword">const</span> note = service.<span class="tok-fn">get</span>(Number(req.params.id));
  <span class="tok-keyword">if</span> (!note) <span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">404</span>, <span class="tok-string">'NOTE_NOT_FOUND'</span>, \`Note \${req.params.id} does not exist\`);
  res.<span class="tok-fn">json</span>(note);
});

router.<span class="tok-fn">post</span>(<span class="tok-string">'/'</span>, (req, res) =&gt; {
  <span class="tok-keyword">const</span> { title, body } = req.body ?? {};
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> title !== <span class="tok-string">'string'</span> || title.<span class="tok-fn">trim</span>() === <span class="tok-string">''</span>)
    <span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">422</span>, <span class="tok-string">'VALIDATION_FAILED'</span>, <span class="tok-string">'title is required'</span>);
  <span class="tok-keyword">const</span> note = service.<span class="tok-fn">create</span>({ title: title.<span class="tok-fn">trim</span>(), body: body ?? <span class="tok-string">''</span> });
  res.<span class="tok-fn">status</span>(<span class="tok-number">201</span>).<span class="tok-fn">location</span>(\`/api/v1/notes/\${note.id}\`).<span class="tok-fn">json</span>(note);
});

router.<span class="tok-fn">patch</span>(<span class="tok-string">'/:id'</span>, (req, res) =&gt; { … });
router.<span class="tok-fn">delete</span>(<span class="tok-string">'/:id'</span>, (req, res) =&gt; {
  <span class="tok-keyword">if</span> (!service.<span class="tok-fn">remove</span>(Number(req.params.id)))
    <span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">404</span>, <span class="tok-string">'NOTE_NOT_FOUND'</span>, <span class="tok-string">'…'</span>);
  res.<span class="tok-fn">status</span>(<span class="tok-number">204</span>).<span class="tok-fn">end</span>();
});</code></pre>
<p>Notice how little is there. No try/catch — a thrown <code>AppError</code> lands in the error handler by itself (that is lesson 5.4 paying for itself). No JSON parsing — <code>express.json()</code> did it. No 404 page — <code>notFound</code> handles it. What is left is the part only you can write: which status code, which validation, which service call.</p>

<h3>Running the whole thing</h3>
<p>Every response below is real output from this exact code, captured with <code>curl</code>. The server log line is printed by the logger middleware.</p>
<pre><code class="language-bash">curl -i -X POST /api/v1/notes -H 'Content-Type: application/json' \\
     -d '{"title":"Learning Express","body":"chapter 5"}'</code></pre>
<div class="out">HTTP/1.1 201 Created
Location: /api/v1/notes/1
Content-Type: application/json; charset=utf-8

{"id":1,"title":"Learning Express","body":"chapter 5","createdAt":"2026-07-27T15:00:00.000Z"}

server log: POST /api/v1/notes 201 4.9ms</div>
<p>201 with a <code>Location</code> header pointing at the created resource — that is what "created" means in HTTP, and chapter 6 will make a habit of it. Now the same endpoint with a bad body:</p>
<pre><code class="language-bash">curl -X POST /api/v1/notes -H 'Content-Type: application/json' -d '{"body":"no title"}'</code></pre>
<div class="out">{"error":{"code":"VALIDATION_FAILED","message":"title is required"}}   [422]
server log: POST /api/v1/notes 422 0.9ms</div>
<pre><code class="language-bash">curl "/api/v1/notes?page=1&amp;limit=10"</code></pre>
<div class="out">{"items":[
   {"id":1,"title":"Learning Express","body":"chapter 5","createdAt":"…"},
   {"id":2,"title":"Second note","body":"","createdAt":"…"}
 ],"page":1,"limit":10,"total":2}</div>
<pre><code class="language-bash">curl "/api/v1/notes?q=express"</code></pre>
<div class="out">{"items":[{"id":1,"title":"Learning Express",…}],"page":1,"limit":10,"total":1}</div>
<pre><code class="language-bash">curl /api/v1/notes/999</code></pre>
<div class="out">{"error":{"code":"NOTE_NOT_FOUND","message":"Note 999 does not exist"}}   [404]</div>
<pre><code class="language-bash">curl -X PATCH /api/v1/notes/1 -H 'Content-Type: application/json' -d '{"body":"edited"}'
curl -X DELETE /api/v1/notes/2
curl /api/v1/khong-co</code></pre>
<div class="out">PATCH  → {"id":1,"title":"Learning Express","body":"edited",…}          [200]
DELETE → (empty body)                                                   [204]
404    → {"error":{"code":"NOT_FOUND","message":"Cannot GET /api/v1/khong-co"}}</div>
<div class="callout ok">Read the whole log column together: 201 · 422 · 200 · 200 · 404 · 200 · 204 · 404, every one under 5ms, every error the same JSON shape. That consistency is not politeness — it is what lets a frontend write one <code>catch</code> block and one loading state for an entire API.</div>

<h3>Shutting down without dropping requests</h3>
<p>Every deploy stops the old process. If you stop it wrongly, the requests in flight at that moment die with it — for a user that is a spinner that never resolves, or worse, a payment whose response never arrived.</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> server = <span class="tok-fn">createApp</span>().<span class="tok-fn">listen</span>(PORT);

<span class="tok-keyword">function</span> <span class="tok-fn">shutdown</span>(signal) {
  console.log(\`\${signal}: no longer accepting connections, draining…\`);
  server.<span class="tok-fn">close</span>(() =&gt; {          <span class="tok-comment">// stop accepting, finish what is in flight</span>
    console.log(<span class="tok-string">'all in-flight requests done — clean exit'</span>);
    process.<span class="tok-fn">exit</span>(<span class="tok-number">0</span>);
  });
  setTimeout(() =&gt; process.<span class="tok-fn">exit</span>(<span class="tok-number">1</span>), <span class="tok-number">10_000</span>).<span class="tok-fn">unref</span>();   <span class="tok-comment">// hard cap</span>
}
process.<span class="tok-fn">on</span>(<span class="tok-string">'SIGTERM'</span>, () =&gt; <span class="tok-fn">shutdown</span>(<span class="tok-string">'SIGTERM'</span>));
process.<span class="tok-fn">on</span>(<span class="tok-string">'SIGINT'</span>,  () =&gt; <span class="tok-fn">shutdown</span>(<span class="tok-string">'SIGINT'</span>));</code></pre>
<p>Tested for real: a request to a route that takes 3 seconds, then <code>SIGTERM</code> half a second later.</p>
<div class="out">server: /slow started (takes 3s)
server: SIGTERM: no longer accepting connections, draining…
server: /slow responded
server: all in-flight requests done — clean exit
client: {"done":true}   [200]      ← the slow request SURVIVED
process: exited</div>
<div class="callout warn"><code>server.close()</code> stops <em>new</em> connections and waits for open ones. Note what it is not: <code>process.exit()</code> on the spot, which is what an unhandled <code>SIGTERM</code> effectively does — Docker sends SIGTERM, waits ~10 seconds, then sends SIGKILL. Without this handler every deploy silently kills whatever was in flight. The <code>unref()</code>'d timeout is the safety net for the opposite failure: a leaked keep-alive connection that would otherwise keep the process alive forever.</div>
<div class="pitfall">Under keep-alive, a browser connection can hold <code>server.close()</code> open for seconds even with no active request. Since Node 19, <code>close()</code> already drops the connections that are idle <em>at the moment you call it</em> — so calling <code>server.closeIdleConnections()</code> once, right after, changes nothing (measured on Node 22: about 8.5 s either way). The connection that bites is the one that is <em>busy</em> when shutdown starts and turns idle a moment later: it is now keep-alive idle, and it stays open until <code>server.keepAliveTimeout</code> (5 s by default) expires. The fix is to keep sweeping until the server has closed: <code>const sweep = setInterval(() =&gt; server.closeIdleConnections(), 100);</code> and <code>clearInterval(sweep)</code> in the <code>close</code> callback — measured: 8.5 s → 2.5 s. Without it your "graceful" shutdown often ends up hitting the hard-kill timeout anyway.</div>

<h3>What this app still lacks — the rest of the course</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Data disappears on restart</span><span class="v">A <code>Map</code> in memory. Chapter 7 replaces the service internals with PostgreSQL + Prisma — the router does not change.</span></div>
  <div class="kv"><span class="k">Validation is hand-written</span><span class="v">Chapter 6 introduces a schema validator so rules are declared once and errors are consistent.</span></div>
  <div class="kv"><span class="k">Everybody sees every note</span><span class="v">Chapter 8 adds users, JWT and ownership checks.</span></div>
  <div class="kv"><span class="k">Nothing is tested</span><span class="v">Chapter 14 tests <code>createApp()</code> without opening a port — the reason it is a function.</span></div>
</div>
<div class="note-ct">This exact skeleton — <code>index</code> / <code>app</code> / <code>routes</code> / <code>services</code> / <code>middleware</code> — is the shape of the backend running cuongthai.com, and the deliberate boundary is the same one drawn above: routes speak HTTP, services speak business. The times that boundary got blurred (a service reaching for <code>req.user</code>, a route running a query directly) are exactly the files that later became painful to test and to reuse from a background job.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Express.js Core Concepts</span><span class="lc-sub">Build and structure a full Express application.</span></span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Lay out the app by layers (app, router, service) and wire the five CRUD routes for notes so they run end to end.</li>
<li>Separate <code>app</code> from <code>server</code> (export the app, start the listener elsewhere) so the app is testable without a live port.</li>
<li>Add a graceful shutdown on SIGTERM that stops accepting new requests and lets in-flight ones finish.</li>
</ol>
<p><strong>Done when:</strong> the five-route Notes API runs, the app is exported separately from the listener, and shutdown is graceful.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Layered structure</span><span class="v">Splitting app wiring, routing and business logic.</span></div>
  <div class="kv"><span class="k">CRUD</span><span class="v">Create, Read, Update, Delete — the five core operations.</span></div>
  <div class="kv"><span class="k">app vs server</span><span class="v">Export the app; start the HTTP listener separately for tests.</span></div>
  <div class="kv"><span class="k">Router layer</span><span class="v">HTTP concerns only — no business logic.</span></div>
  <div class="kv"><span class="k">Graceful shutdown</span><span class="v">Stop new requests, let in-flight ones finish on SIGTERM.</span></div>
  <div class="kv"><span class="k">Separation of concerns</span><span class="v">Each layer has one job.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>The Notes API comes together in layers: app wiring, router, and service.</li><li>Separating app from server makes the app testable without binding a port.</li><li>The router handles HTTP only; business logic lives in the service.</li><li>Graceful shutdown on SIGTERM avoids dropping in-flight requests.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5</span>
<h2>Ráp thành Notes API hoàn chỉnh</h2>
<p class="lead">Tất cả những gì có trong chương này, gộp lại thành một ứng dụng chạy được — chính là dự án đã giới thiệu ở bài 0.4. Tạm thời nó lưu ghi chú trong bộ nhớ; chương 7 sẽ đổi sang PostgreSQL bằng cách sửa đúng một file, và đó chính là lý do tồn tại của cấu trúc dưới đây.</p>

<h3>Bố cục thư mục</h3>
<pre><code>src/
├── index.mjs                  ← khởi động server, xử lý tín hiệu
├── app.mjs                    ← dựng ứng dụng Express (KHÔNG listen!)
├── routes/
│   └── notes.routes.mjs       ← HTTP: đường dẫn, mã trạng thái, kiểm tra dữ liệu
├── services/
│   └── notes.service.mjs      ← nghiệp vụ, không biết gì về HTTP
└── middleware/
    ├── errors.mjs             ← AppError, notFound, errorHandler
    └── logger.mjs             ← logger cho request</code></pre>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">index.mjs</span><span class="lz-lnote">việc của tiến trình: cổng, tín hiệu, tắt máy</span></div>
  <div class="lz-layer"><span class="lz-lname">app.mjs</span><span class="lz-lnote">lắp ráp: thứ tự middleware, chỗ gắn router</span></div>
  <div class="lz-layer"><span class="lz-lname">routes/</span><span class="lz-lnote">phiên dịch HTTP: nhận tham số, trả mã trạng thái</span></div>
  <div class="lz-layer"><span class="lz-lname">services/</span><span class="lz-lnote">luật nghiệp vụ thật — không req, không res</span></div>
</div>
<div class="callout ok">Một quy tắc duy nhất giữ cho cấu trúc này trung thực: <strong>file service không bao giờ đụng tới <code>req</code> hay <code>res</code></strong>. Nếu service cần id người dùng, nó nhận một tham số <code>userId</code>. Đúng một ràng buộc đó cho phép bạn gọi cùng một hàm từ route, từ một tác vụ nền (chương 13) và từ một bài test (chương 14) mà không cần dựng request HTTP giả.</div>

<h3>app.mjs — phần lắp ráp, theo đúng thứ tự</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> express <span class="tok-keyword">from</span> <span class="tok-string">'express'</span>;
<span class="tok-keyword">import</span> notesRouter <span class="tok-keyword">from</span> <span class="tok-string">'./routes/notes.routes.mjs'</span>;
<span class="tok-keyword">import</span> { notFound, errorHandler } <span class="tok-keyword">from</span> <span class="tok-string">'./middleware/errors.mjs'</span>;
<span class="tok-keyword">import</span> { requestLogger } <span class="tok-keyword">from</span> <span class="tok-string">'./middleware/logger.mjs'</span>;

<span class="tok-keyword">export function</span> <span class="tok-fn">createApp</span>() {
  <span class="tok-keyword">const</span> app = <span class="tok-fn">express</span>();
  app.<span class="tok-fn">disable</span>(<span class="tok-string">'x-powered-by'</span>);                    <span class="tok-comment">// thôi quảng cáo mình chạy bằng gì</span>
  app.<span class="tok-fn">use</span>(requestLogger);                          <span class="tok-comment">// đầu tiên: log cả request JSON hỏng (400)</span>
  app.<span class="tok-fn">use</span>(express.<span class="tok-fn">json</span>({ limit: <span class="tok-string">'100kb'</span> }));

  app.<span class="tok-fn">get</span>(<span class="tok-string">'/health'</span>, (req, res) =&gt; res.<span class="tok-fn">json</span>({ status: <span class="tok-string">'ok'</span> }));
  app.<span class="tok-fn">use</span>(<span class="tok-string">'/api/v1/notes'</span>, notesRouter);

  app.<span class="tok-fn">use</span>(notFound);                               <span class="tok-comment">// sau các route</span>
  app.<span class="tok-fn">use</span>(errorHandler);                           <span class="tok-comment">// cuối cùng</span>
  <span class="tok-keyword">return</span> app;
}</code></pre>
<div class="callout"><strong>Vì sao <code>createApp()</code> trả về app thay vì tự listen.</strong> Một hàm dựng app có thể được bài test gọi mà không cần cổng, không cần socket, không cần dọn dẹp — chương 14 làm đúng như vậy. Nó cũng cho phép bạn dựng hai app trong cùng một tiến trình. Còn file nào gọi <code>app.listen()</code> ngay lúc import thì đó là file bạn không thể test nếu không khởi động cả server.</div>

<h3>Router — chỉ HTTP, không gì khác</h3>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> router = <span class="tok-fn">Router</span>();

router.<span class="tok-fn">get</span>(<span class="tok-string">'/'</span>, (req, res) =&gt; {
  <span class="tok-keyword">const</span> page  = Number(req.query.page ?? <span class="tok-number">1</span>);
  <span class="tok-keyword">const</span> limit = Math.<span class="tok-fn">min</span>(Number(req.query.limit ?? <span class="tok-number">10</span>), <span class="tok-number">50</span>);
  res.<span class="tok-fn">json</span>(service.<span class="tok-fn">list</span>({ page, limit, q: req.query.q }));
});

router.<span class="tok-fn">get</span>(<span class="tok-string">'/:id'</span>, (req, res) =&gt; {
  <span class="tok-keyword">const</span> note = service.<span class="tok-fn">get</span>(Number(req.params.id));
  <span class="tok-keyword">if</span> (!note) <span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">404</span>, <span class="tok-string">'NOTE_NOT_FOUND'</span>, \`Note \${req.params.id} does not exist\`);
  res.<span class="tok-fn">json</span>(note);
});

router.<span class="tok-fn">post</span>(<span class="tok-string">'/'</span>, (req, res) =&gt; {
  <span class="tok-keyword">const</span> { title, body } = req.body ?? {};
  <span class="tok-keyword">if</span> (<span class="tok-keyword">typeof</span> title !== <span class="tok-string">'string'</span> || title.<span class="tok-fn">trim</span>() === <span class="tok-string">''</span>)
    <span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">422</span>, <span class="tok-string">'VALIDATION_FAILED'</span>, <span class="tok-string">'title là bắt buộc'</span>);
  <span class="tok-keyword">const</span> note = service.<span class="tok-fn">create</span>({ title: title.<span class="tok-fn">trim</span>(), body: body ?? <span class="tok-string">''</span> });
  res.<span class="tok-fn">status</span>(<span class="tok-number">201</span>).<span class="tok-fn">location</span>(\`/api/v1/notes/\${note.id}\`).<span class="tok-fn">json</span>(note);
});

router.<span class="tok-fn">patch</span>(<span class="tok-string">'/:id'</span>, (req, res) =&gt; { … });
router.<span class="tok-fn">delete</span>(<span class="tok-string">'/:id'</span>, (req, res) =&gt; {
  <span class="tok-keyword">if</span> (!service.<span class="tok-fn">remove</span>(Number(req.params.id)))
    <span class="tok-keyword">throw new</span> <span class="tok-fn">AppError</span>(<span class="tok-number">404</span>, <span class="tok-string">'NOTE_NOT_FOUND'</span>, <span class="tok-string">'…'</span>);
  res.<span class="tok-fn">status</span>(<span class="tok-number">204</span>).<span class="tok-fn">end</span>();
});</code></pre>
<p>Hãy để ý xem có bao nhiêu thứ trong đó. Không try/catch — một <code>AppError</code> được ném ra sẽ tự rơi vào error handler (bài 5.4 bắt đầu sinh lời). Không phân tích JSON — <code>express.json()</code> đã làm. Không trang 404 — <code>notFound</code> lo rồi. Thứ còn lại chính là phần chỉ bạn mới viết được: chọn mã trạng thái nào, kiểm tra dữ liệu ra sao, gọi service nào.</p>

<h3>Chạy thử toàn bộ</h3>
<p>Mọi phản hồi dưới đây là output thật của đúng đoạn code này, lấy bằng <code>curl</code>. Dòng log của server do middleware logger in ra.</p>
<pre><code class="language-bash">curl -i -X POST /api/v1/notes -H 'Content-Type: application/json' \\
     -d '{"title":"Học Express","body":"chương 5"}'</code></pre>
<div class="out">HTTP/1.1 201 Created
Location: /api/v1/notes/1
Content-Type: application/json; charset=utf-8

{"id":1,"title":"Học Express","body":"chương 5","createdAt":"2026-07-27T15:00:00.000Z"}

log server: POST /api/v1/notes 201 4.9ms</div>
<p>201 kèm header <code>Location</code> trỏ tới tài nguyên vừa tạo — đó mới là ý nghĩa của chữ "created" trong HTTP, và chương 6 sẽ biến việc này thành thói quen. Giờ vẫn endpoint đó nhưng body sai:</p>
<pre><code class="language-bash">curl -X POST /api/v1/notes -H 'Content-Type: application/json' -d '{"body":"không có tiêu đề"}'</code></pre>
<div class="out">{"error":{"code":"VALIDATION_FAILED","message":"title là bắt buộc"}}   [422]
log server: POST /api/v1/notes 422 0.9ms</div>
<pre><code class="language-bash">curl "/api/v1/notes?page=1&amp;limit=10"</code></pre>
<div class="out">{"items":[
   {"id":1,"title":"Học Express","body":"chương 5","createdAt":"…"},
   {"id":2,"title":"Ghi chú thứ hai","body":"","createdAt":"…"}
 ],"page":1,"limit":10,"total":2}</div>
<pre><code class="language-bash">curl "/api/v1/notes?q=express"</code></pre>
<div class="out">{"items":[{"id":1,"title":"Học Express",…}],"page":1,"limit":10,"total":1}</div>
<pre><code class="language-bash">curl /api/v1/notes/999</code></pre>
<div class="out">{"error":{"code":"NOTE_NOT_FOUND","message":"Note 999 does not exist"}}   [404]</div>
<pre><code class="language-bash">curl -X PATCH /api/v1/notes/1 -H 'Content-Type: application/json' -d '{"body":"đã sửa"}'
curl -X DELETE /api/v1/notes/2
curl /api/v1/khong-co</code></pre>
<div class="out">PATCH  → {"id":1,"title":"Học Express","body":"đã sửa",…}               [200]
DELETE → (body rỗng)                                                    [204]
404    → {"error":{"code":"NOT_FOUND","message":"Cannot GET /api/v1/khong-co"}}</div>
<div class="callout ok">Hãy đọc cả cột log cùng lúc: 201 · 422 · 200 · 200 · 404 · 200 · 204 · 404, cái nào cũng dưới 5ms, và mọi lỗi đều chung một hình dạng JSON. Sự nhất quán đó không phải để cho đẹp — nó chính là thứ cho phép frontend viết đúng một khối <code>catch</code> và một trạng thái tải cho cả API.</div>

<h3>Tắt server mà không đánh rơi request</h3>
<p>Mỗi lần deploy đều dừng tiến trình cũ. Nếu bạn dừng sai cách, những request đang dở ngay lúc đó sẽ chết theo — với người dùng đó là cái vòng xoay quay mãi không dứt, hoặc tệ hơn, một giao dịch thanh toán không bao giờ nhận được phản hồi.</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> server = <span class="tok-fn">createApp</span>().<span class="tok-fn">listen</span>(PORT);

<span class="tok-keyword">function</span> <span class="tok-fn">shutdown</span>(signal) {
  console.log(\`\${signal}: ngừng nhận kết nối mới, đang xả nốt…\`);
  server.<span class="tok-fn">close</span>(() =&gt; {          <span class="tok-comment">// ngừng nhận, làm nốt việc đang dở</span>
    console.log(<span class="tok-string">'mọi request đang dở đã xong — thoát sạch'</span>);
    process.<span class="tok-fn">exit</span>(<span class="tok-number">0</span>);
  });
  setTimeout(() =&gt; process.<span class="tok-fn">exit</span>(<span class="tok-number">1</span>), <span class="tok-number">10_000</span>).<span class="tok-fn">unref</span>();   <span class="tok-comment">// trần cứng</span>
}
process.<span class="tok-fn">on</span>(<span class="tok-string">'SIGTERM'</span>, () =&gt; <span class="tok-fn">shutdown</span>(<span class="tok-string">'SIGTERM'</span>));
process.<span class="tok-fn">on</span>(<span class="tok-string">'SIGINT'</span>,  () =&gt; <span class="tok-fn">shutdown</span>(<span class="tok-string">'SIGINT'</span>));</code></pre>
<p>Thử thật: gọi một route mất 3 giây, rồi nửa giây sau bắn <code>SIGTERM</code>.</p>
<div class="out">server: /slow bắt đầu (mất 3s)
server: SIGTERM: ngừng nhận kết nối mới, đang xả nốt…
server: /slow trả về xong
server: mọi request đang dở đã xong — thoát sạch
client: {"done":true}   [200]      ← request chậm SỐNG SÓT
tiến trình: đã thoát</div>
<div class="callout warn"><code>server.close()</code> chặn kết nối <em>mới</em> và chờ những kết nối đang mở. Hãy để ý nó KHÔNG phải là <code>process.exit()</code> ngay tại chỗ — mà đó lại đúng là điều xảy ra khi <code>SIGTERM</code> không được xử lý: Docker gửi SIGTERM, chờ khoảng 10 giây, rồi gửi SIGKILL. Thiếu handler này thì mỗi lần deploy đều lặng lẽ giết mọi thứ đang dở. Cái timeout có <code>unref()</code> là lưới an toàn cho kiểu hỏng ngược lại: một kết nối keep-alive bị rò khiến tiến trình sống mãi không chịu thoát.</div>
<div class="pitfall">Với keep-alive, một kết nối trình duyệt có thể giữ <code>server.close()</code> treo thêm vài giây dù không còn request nào chạy. Từ Node 19, <code>close()</code> đã tự cắt những kết nối đang rảnh <em>đúng lúc bạn gọi nó</em> — nên gọi <code>server.closeIdleConnections()</code> một lần ngay sau đó không đổi được gì (đo trên Node 22: khoảng 8,5 giây dù có hay không). Kết nối gây chuyện là kết nối đang <em>bận</em> lúc bắt đầu tắt rồi rảnh ra ngay sau đó: lúc này nó là kết nối keep-alive rảnh, và nó nằm đó tới khi hết <code>server.keepAliveTimeout</code> (mặc định 5 giây). Cách sửa là quét lặp lại cho tới khi server đóng xong: <code>const sweep = setInterval(() =&gt; server.closeIdleConnections(), 100);</code> rồi <code>clearInterval(sweep)</code> trong callback của <code>close</code> — đo thật: 8,5 giây → 2,5 giây. Không có nó thì cú tắt "êm ái" của bạn thường vẫn kết thúc bằng việc chạm trần thời gian rồi bị giết cứng.</div>

<h3>Ứng dụng này còn thiếu gì — phần còn lại của khoá học</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dữ liệu bay sạch khi khởi động lại</span><span class="v">Đang là một <code>Map</code> trong RAM. Chương 7 thay ruột service bằng PostgreSQL + Prisma — router không đổi một dòng.</span></div>
  <div class="kv"><span class="k">Kiểm tra dữ liệu viết tay</span><span class="v">Chương 6 đưa vào bộ kiểm theo lược đồ để luật khai báo một lần và lỗi trả về nhất quán.</span></div>
  <div class="kv"><span class="k">Ai cũng thấy ghi chú của mọi người</span><span class="v">Chương 8 thêm người dùng, JWT và kiểm tra quyền sở hữu.</span></div>
  <div class="kv"><span class="k">Chưa có test nào</span><span class="v">Chương 14 test <code>createApp()</code> mà không mở cổng nào — chính là lý do nó được viết thành hàm.</span></div>
</div>
<div class="note-ct">Đúng bộ khung này — <code>index</code> / <code>app</code> / <code>routes</code> / <code>services</code> / <code>middleware</code> — là hình dạng của backend đang chạy cuongthai.com, và ranh giới cố ý cũng chính là ranh giới vẽ ở trên: route nói tiếng HTTP, service nói tiếng nghiệp vụ. Những lần ranh giới đó bị nhoè đi (một service với tay lấy <code>req.user</code>, một route chạy thẳng câu truy vấn) đúng là những file về sau trở nên khổ sở khi muốn test hoặc muốn dùng lại từ một tác vụ nền.</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-320" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 320 — Kiến thức cốt lõi Express.js</span><span class="lc-sub">Dựng và tổ chức một ứng dụng Express đầy đủ.</span></span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Bố trí app theo tầng (app, router, service) và nối năm route CRUD cho notes để chạy end-to-end.</li>
<li>Tách <code>app</code> khỏi <code>server</code> (xuất app, khởi động listener ở nơi khác) để app test được mà không cần cổng sống.</li>
<li>Thêm tắt mềm khi SIGTERM: ngừng nhận request mới và để các request đang chạy kết thúc.</li>
</ol>
<p><strong>Đạt khi:</strong> Notes API năm route chạy được, app được xuất tách khỏi listener, và tắt máy diễn ra mềm.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cấu trúc theo tầng</span><span class="v">Tách phần nối app, định tuyến và logic nghiệp vụ.</span></div>
  <div class="kv"><span class="k">CRUD</span><span class="v">Create, Read, Update, Delete — năm thao tác cốt lõi.</span></div>
  <div class="kv"><span class="k">app vs server</span><span class="v">Xuất app; khởi động listener HTTP riêng để test.</span></div>
  <div class="kv"><span class="k">Tầng router</span><span class="v">Chỉ lo HTTP — không logic nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Tắt mềm</span><span class="v">Ngừng request mới, để request đang chạy kết thúc khi SIGTERM.</span></div>
  <div class="kv"><span class="k">Tách mối quan tâm</span><span class="v">Mỗi tầng một việc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Notes API ráp lại theo tầng: nối app, router, và service.</li><li>Tách app khỏi server làm app test được mà không cần gắn cổng.</li><li>Router chỉ lo HTTP; logic nghiệp vụ nằm ở service.</li><li>Tắt mềm khi SIGTERM tránh làm rớt các request đang chạy.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 5.6 QUIZ ─────────────────────────── */
    {
      title: '5.6 — Chapter 5 quiz|||5.6 — Kiểm tra chương 5',
      slug: 'nodejs-5-6-quiz',
      type: 'QUIZ',
      description: 'Tám câu về định tuyến, middleware, xử lý lỗi và cấu trúc ứng dụng Express.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Half of these questions are about ordering — route order, middleware order, handler order. That is not an accident: in Express, order is the program. The other half are the three bugs that cost real teams real days: a hanging request, an unparsed body, and an error handler that was never an error handler.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Một nửa số câu ở đây nói về thứ tự — thứ tự route, thứ tự middleware, thứ tự handler. Đó không phải ngẫu nhiên: trong Express, thứ tự chính là chương trình. Nửa còn lại là ba con bug từng ngốn của những đội thật những ngày làm việc thật: một request bị treo, một body không được phân tích, và một error handler chưa từng là error handler.</p>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'You declare app.get("/notes/:id") BEFORE app.get("/notes/new"). What does GET /notes/new return?|||Bạn khai báo app.get("/notes/:id") TRƯỚC app.get("/notes/new"). Vậy GET /notes/new trả về gì?',
            options: [
              'The "new" handler — Express prefers exact matches|||Handler "new" — Express ưu tiên khớp chính xác',
              'The ":id" handler, with params.id === "new"|||Handler ":id", với params.id === "new"',
              'A 404, because two routes conflict|||Lỗi 404, vì hai route xung đột nhau',
              'An error at startup about duplicate routes|||Một lỗi lúc khởi động báo route bị trùng',
            ],
            correctIndex: 1,
            explanation: 'Express checks routes in declaration order from top to bottom and runs the first match. Because `/notes/:id` is registered first, `:id` captures `"new"` into `req.params.id`; declare specific routes like `/notes/new` before parameterized ones. Express does not prioritize exact paths over parameters, and overlapping routes neither return a 404 nor throw a startup error—the later route simply becomes unreachable.|||Express duyệt các route theo đúng thứ tự khai báo từ trên xuống và chạy route khớp đầu tiên. Vì `/notes/:id` đứng trước, `:id` khớp ngay với `"new"` và gán `req.params.id` bằng `"new"`; cách sửa là đặt route cụ thể như `/notes/new` lên trước route có tham số. Express không ưu tiên khớp tĩnh hơn tham số, còn hai route trùng phạm vi không gây lỗi 404 hay lỗi lúc khởi động mà chỉ khiến route đứng sau thành code chết.',
            points: 1,
          },
          {
            question: 'A middleware runs, logs a line, and neither responds nor calls next(). What does the client see?|||Một middleware chạy, in ra một dòng log, rồi không phản hồi cũng không gọi next(). Client nhận được gì?',
            options: [
              'A 500 error because Express flags the unfinished middleware|||Lỗi 500 vì Express tự phát hiện middleware không phản hồi',
              'A 404 response from the built-in fallback handler at the end|||Phản hồi 404 từ handler dự phòng ở cuối dây chuyền route',
              'No response because the request hangs until it times out|||Không gì cả vì request bị treo cho tới khi hết giờ chờ',
              'The response from the next matching route in the chain|||Phản hồi từ route khớp kế tiếp tự động chạy ngay sau',
            ],
            correctIndex: 2,
            explanation: 'A middleware must end the response, call `next()`, or call `next(err)`. When it does none of these, Express keeps the connection open and waits until the client times out, while other routes keep working normally. Express does not flag a silent return as a 500 error, does not advance to the next matching route on its own, and does not reach the 404 fallback handler without `next()`.|||Mỗi middleware phải gửi phản hồi, gọi `next()` hoặc gọi `next(err)`. Khi bỏ qua cả ba, Express vẫn giữ mở kết nối và chờ cho tới khi client hết giờ chờ, dù các route khác vẫn chạy bình thường. Express không coi việc hàm tự kết thúc là lỗi 500, không tự chuyển sang route khớp kế tiếp và cũng không thể đi tiếp xuống handler 404 dự phòng nếu thiếu `next()`.',
            points: 1,
          },
          {
            question: 'req.body is undefined in your Express 5 POST handler. Which is NOT one of the three usual causes?|||req.body bị undefined trong handler POST viết bằng Express 5. Điều nào KHÔNG nằm trong ba nguyên nhân thường gặp?',
            options: [
              'The `express.json()` middleware was not added to parse the body|||Middleware `express.json()` chưa được đăng ký để phân tích body',
              'The POST route was declared above `express.json()` in the file|||Route POST được khai báo phía trên `express.json()` trong file',
              'The client omitted the `Content-Type: application/json` header|||Client không gửi header `Content-Type: application/json`',
              'The request body exceeds the default `100kb` limit when parsing JSON|||Request body vượt quá giới hạn mặc định `100kb` khi phân tích JSON',
            ],
            correctIndex: 3,
            explanation: 'With `express.json()` using its default `100kb` limit, an oversized request body is rejected with `413 Payload Too Large` before the POST handler runs instead of leaving `req.body` as `undefined`. By contrast, skipping `express.json()` means no middleware parses the body, and declaring the POST route above it runs the handler before the parser executes. Likewise, omitting `Content-Type: application/json` in Express 5 causes `express.json()` to ignore the body so `req.body` remains `undefined` (Express 4 initializes `{}` instead).|||Khi `express.json()` dùng giới hạn mặc định `100kb`, request body vượt ngưỡng này bị chặn bằng lỗi `413 Payload Too Large` trước khi handler POST kịp chạy, chứ không để `req.body` là `undefined`. Ngược lại, chưa đăng ký `express.json()` khiến không middleware nào phân tích body, còn khai báo route POST phía trên nó khiến handler chạy trước bước phân tích. Tương tự, ở Express 5, nếu client không gửi `Content-Type: application/json`, `express.json()` sẽ bỏ qua body nên `req.body` giữ nguyên `undefined` (khác Express 4 tự gán `{}`).',
            points: 1,
          },
          {
            question: 'How does Express recognise a function as an error handler?|||Express nhận ra một hàm là error handler bằng cách nào?',
            options: [
              'It is registered with a dedicated `app.error()` helper|||Hàm được đăng ký bằng phương thức riêng `app.error()`',
              'It declares exactly four parameters in its signature|||Hàm khai báo đúng bốn tham số trong phần định nghĩa',
              'Its first parameter is named `err` or `error` in code|||Tham số đầu tiên của hàm đặt tên là `err` hoặc `error`',
              'It is the last middleware registered in the file|||Hàm được đặt làm middleware cuối cùng trong file',
            ],
            correctIndex: 1,
            explanation: 'Express checks a function\'s declared parameter count via `fn.length` when an error reaches it: only a function with four parameters (`err, req, res, next`) is treated as an error handler, so you must keep `next` even if unused. Express has no `app.error()` method, does not inspect parameter names like `err`, and placing a three-parameter middleware last still makes it a regular middleware that will not receive errors.|||Khi có lỗi đi tới, Express kiểm số tham số khai báo của hàm qua `fn.length`: chỉ hàm có đủ bốn tham số (`err, req, res, next`) mới được coi là error handler, nên phải giữ `next` kể cả khi không dùng. Express không có phương thức `app.error()`, không dựa vào tên tham số `err`, và đặt một middleware ba tham số ở cuối file thì nó vẫn chỉ là middleware thường, không nhận lỗi.',
            points: 1,
          },
          {
            question: 'An async handler throws after an await. What happens on Express 4 vs Express 5?|||Một handler async ném lỗi sau lệnh await. Express 4 và Express 5 xử lý khác nhau thế nào?',
            options: [
              'Both versions catch the rejected promise and call the error handler|||Cả hai phiên bản đều bắt promise lỗi và chuyển tới error handler',
              'Express 4 ignores the rejection, Express 5 calls the error handler|||Express 4 bỏ mặc promise lỗi, Express 5 gọi tới error handler',
              'Both versions crash the Node process right after the await throws|||Cả hai phiên bản đều làm sập tiến trình ngay khi promise bị lỗi',
              'Express 4 returns 500 while Express 5 leaves the request hanging|||Express 4 gửi mã 500 qua error handler, Express 5 làm treo request',
            ],
            correctIndex: 1,
            explanation: 'Express 5 automatically catches rejected promises returned by async handlers and forwards them to the error handler, whereas Express 4 ignores them so no response is sent, leaving the request hanging when an `unhandledRejection` listener keeps the process alive (on Node.js 15+ without a listener, the default `--unhandled-rejections=throw` instead crashes the process, which is why Express 4 apps needed a wrapper or `next(err)`). Both versions do not handle it identically, Express 5 does not crash the process, and the reversed behavior between v4 and v5 is incorrect.|||Express 5 tự bắt promise bị từ chối từ handler async và chuyển sang error handler, còn Express 4 bỏ qua nên không gửi phản hồi, khiến request bị treo nếu có listener `unhandledRejection` giữ tiến trình sống (trên Node.js 15+ mặc định `--unhandled-rejections=throw`, thiếu listener sẽ làm sập tiến trình, nên v4 cần bọc handler hoặc gọi `next(err)`). Vì vậy hai phiên bản không xử lý như nhau, Express 5 không làm sập tiến trình, và phương án đảo ngược giữa v4 với v5 là sai.',
            points: 1,
          },
          {
            question: 'Where must the JSON 404 handler and the error handler be registered?|||Handler 404 dạng JSON và error handler phải được đăng ký ở đâu?',
            options: [
              'At the very top of the file before any route handler|||Ở ngay đầu file trước khi khai báo bất kỳ route nào',
              'Anywhere because Express sorts the 404 and error handler|||Ở đâu cũng được vì Express tự xếp 404 và error handler',
              'After all routes, 404 first and error handler last|||Sau mọi route, đặt 404 trước, error handler cuối',
              'Inside each router file right after its local endpoints|||Bên trong từng file router ngay sau các route cục bộ',
            ],
            correctIndex: 2,
            explanation: 'Express runs middleware strictly in registration order. Placing the JSON 404 handler after all routes ensures it runs when no route matches, and putting the error handler last lets it catch errors thrown or forwarded from anywhere above it. Mounting them at the top intercepts every request with 404, Express does not reorder middleware by type, and placing a catch-all 404 inside one router file can block routes mounted later.|||Express chạy middleware theo đúng thứ tự đăng ký. Đặt handler 404 sau mọi route giúp nó chỉ chạy khi không có route nào khớp, còn đặt error handler cuối cùng để bắt mọi lỗi ném ra hay chuyển xuống từ phía trên. Đặt lên đầu file sẽ khiến mọi request đều thành 404, Express không tự sắp xếp middleware theo loại, còn đặt 404 bên trong từng file router dễ chặn mất các route gắn sau đó.',
            points: 1,
          },
          {
            question: 'Why should the error handler NOT return err.message to the client for a 500?|||Vì sao error handler KHÔNG nên trả err.message về cho client khi lỗi 500?',
            options: [
              'Serializing the internal error message slows down failed responses|||Việc tuần tự hóa nội dung lỗi làm chậm quá trình gửi phản hồi lỗi',
              'Internal messages leak file paths, table names, and query details|||Thông báo nội bộ dễ lộ đường dẫn file, tên bảng và câu truy vấn',
              'Express refuses to send error messages on 500 status responses|||Express mặc định chặn việc gửi thông báo lỗi khi trả mã 500',
              'Node strips the message property on unexpected 500 server errors|||Node tự xóa chuỗi message khi phát sinh lỗi 500 ngoài dự kiến',
            ],
            correctIndex: 1,
            explanation: 'Raw 500 error messages often expose internal details such as file paths, database table names, or SQL fragments that help attackers probe the server. Log the full stack trace on the server instead, and send the client a generic message like `Internal error` with a request ID. Sending a short string is not a performance bottleneck, Express does not block you from returning `err.message`, and Node does not clear the message on 500 errors.|||Thông báo gốc của lỗi 500 thường chứa chi tiết nội bộ như đường dẫn file, tên bảng hay mảnh câu truy vấn, dễ giúp kẻ tấn công dò hệ thống. Hãy ghi log kèm stack trên server và chỉ gửi cho client thông báo chung như `Internal error` kèm mã request. Trả thêm một chuỗi ngắn không gây chậm đáng kể, Express không cấm bạn gửi `err.message`, và Node cũng không tự xóa chuỗi thông báo của lỗi 500.',
            points: 1,
          },
          {
            question: 'Why does app.mjs export createApp() instead of calling app.listen() itself?|||Vì sao app.mjs xuất ra createApp() thay vì tự gọi app.listen()?',
            options: [
              'To make the HTTP server start up faster during deployment|||Để server HTTP khởi động nhanh hơn mỗi lần triển khai',
              'To let tests build the app without a port, socket, or cleanup|||Để bài test dựng app không cần cổng, socket hay dọn dẹp',
              'To satisfy a factory pattern required by Express version 5|||Để đáp ứng mẫu hàm khởi tạo bắt buộc từ bản Express 5',
              'To reduce the number of npm packages loaded at startup|||Để giảm bớt số lượng gói npm cần nạp khi khởi chạy',
            ],
            correctIndex: 1,
            explanation: 'Exporting `createApp()` separates app assembly from network startup so tests can instantiate the app without opening a port or socket and without teardown conflicts, and you can even build multiple instances in one process while `index.mjs` handles `listen()` and shutdown signals. It does not speed up server boot, is not required by Express 5, and loads the exact same dependencies.|||Xuất `createApp()` giúp tách phần lắp ráp app khỏi việc mở cổng, để bài test dựng được app mà không cần cổng, không mở socket, không phải dọn dẹp và còn tạo được nhiều bản app trong một tiến trình, trong khi `index.mjs` lo `listen()` và tắt mềm. Cách tách này không giúp server khởi động nhanh hơn, không phải yêu cầu của Express 5, và cũng không giảm số gói phụ thuộc.',
            points: 1,
          },
        ],
      },
    },
  ],
};
