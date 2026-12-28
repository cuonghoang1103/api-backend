export default {
  title: "22.7 — DevTools: is it the browser or the server?|||22.7 — DevTools: lỗi nằm ở trình duyệt hay ở máy chủ?",
  slug: "lnx-22-7-devtools",
  type: 'LESSON',
  isFreePreview: true,
  description: "Đọc Network và Console trên một trang mẫu có năm chỗ hỏng: 404, 500, CORS, lỗi JavaScript, chậm. Kiểm lại bằng curl, gửi bằng chứng không lộ token.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.7 · The tools already on your machine</span>
<h2>DevTools: is it the browser or the server?</h2>
<p class="lead">"The website is blank." The frontend person says it is the server, the backend person says it is the frontend. Meanwhile every browser holds the evidence, one key press away. This lesson teaches two tabs, <strong>Network</strong> and <strong>Console</strong>, and one habit: say "who failed" with a line you can see, not with a feeling.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Open DevTools on all three systems and record a fault that happens while the page loads.</li>
  <li>Read four columns of Network in the right order.</li>
  <li>Look at a Console line and know whether it is the frontend, the server or CORS.</li>
  <li>Reduce seven red lines to the real number of causes.</li>
  <li>Double-check with <code>curl</code>, and send your team exactly what they need.</li>
</ul>
</div>
<p><strong>How we checked.</strong> The broken page below is our own sample. The Network and Console listings come from a <strong>real Chrome 159</strong> running without a window, read through the same protocol DevTools uses and printed as text. Button and menu names follow Chrome's documentation. This lesson is about diagnosis only; for hunting bugs in code, go to <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-2-log-de-debug">Debugging with a method</a>.</p>
<h3>Open it the right way</h3>
<table><thead><tr><th>System</th><th>Straight to the Console</th><th>Back to the last panel</th></tr></thead><tbody>
<tr><td>Windows, Linux</td><td><code>Ctrl + Shift + J</code></td><td><code>F12</code> or <code>Ctrl + Shift + I</code></td></tr>
<tr><td>macOS</td><td><code>Cmd + Option + J</code></td><td><code>Cmd + Option + I</code></td></tr>
</tbody></table>
<p>Four things to do <strong>before</strong> you reload the page, or the evidence is gone:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">open the <strong>Network</strong> tab</span><span class="lz-d">it records only while it is open</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">tick <strong>Preserve log</strong></span><span class="lz-d">changing pages will not clear the list</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">tick <strong>Disable cache</strong></span><span class="lz-d">you see what a first-time visitor sees</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">reload and <strong>repeat the fault</strong></span><span class="lz-d">only then start reading</span></div>
</div>
<h3>The Network tab: four columns, in order</h3>
<p>This is the sample page, broken in five different places:</p>
<pre><code class="language-bash">cat ~/loi/net.txt</code></pre>
<div class="out">Name        Status       Type        Time
localhost   200          document    23 ms
stlye.css   404          stylesheet  13 ms
app.js      200          script      13 ms
price       500          fetch       14 ms
stock       CORS error   fetch       20 ms
report      200          fetch       1504 ms
favicon.ico 204          other       5 ms</div>
<p>Read <strong>Status, Type, Time, Name</strong>:</p>
<ol>
  <li><strong>Status</strong> first. Is anything 400 or higher, or a word instead of a number? Three here: <code>404</code>, <code>500</code>, <code>CORS error</code>.</li>
  <li><strong>Type</strong> tells you what broke. A broken <code>stylesheet</code> makes the page ugly, a broken <code>script</code> kills it, a broken <code>fetch</code> leaves data missing.</li>
  <li><strong>Time</strong> tells you who is slow. <code>report</code> answered 200 but took 1.5 seconds. A nice code does not mean all is well.</li>
  <li><strong>Name</strong>: click it for details. <strong>Headers</strong> shows what was sent and the full address. <strong>Response</strong> shows what the server returned, <strong>word for word</strong>.</li>
</ol>
<p>If the list is too long, press <strong>Fetch/XHR</strong> to keep only the calls for data.</p>
<h3>Which code belongs to whom</h3>
<table><thead><tr><th>You see</th><th>Usually belongs to</th><th>Look next at</th></tr></thead><tbody>
<tr><td><code>404</code></td><td>the frontend calls a wrong address, or the server lacks the file</td><td>read the name carefully: <code>stlye.css</code> is misspelt</td></tr>
<tr><td><code>401</code>, <code>403</code></td><td>an expired sign-in or missing rights</td><td>Headers: was a cookie or token sent</td></tr>
<tr><td><code>400</code>, <code>422</code></td><td>the frontend sent missing or wrong data</td><td>Payload is what was sent, Response often says what is missing</td></tr>
<tr><td><code>500</code> and above</td><td>the server</td><td>take the request ID to <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">Lesson 22.6</a></td></tr>
<tr><td><code>CORS error</code></td><td>the server's configuration, not the network</td><td>the CORS section below</td></tr>
<tr><td>No line at all</td><td>the code never called</td><td>Console: did a JavaScript error stop it earlier</td></tr>
</tbody></table>
<p>The last row is the one people forget. If you press a button and Network <strong>adds no line</strong>, the fault never left the browser. The backend person cannot help you.</p>
<h3>The Console tab: seven red lines, how many causes?</h3>
<pre><code class="language-bash">cat ~/loi/con.txt</code></pre>
<div class="out">stlye.css:0  Failed to load resource: the server responded with a status of 404 (Not Found)
app.js:4  Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')
price:0  Failed to load resource: the server responded with a status of 500 (Internal Server Error)
Access to fetch at 'http://localhost:18091/stock' from origin 'http://localhost:18090' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
stock:0  Failed to load resource: net::ERR_FAILED
app.js:2  Uncaught (in promise) TypeError: Failed to fetch
Uncaught (in promise) SyntaxError: Unexpected token '&lt;', "&lt;h1&gt;Intern"... is not valid JSON</div>
<p>Seven lines, but only <strong>four</strong> causes. Put them together:</p>
<ul>
  <li><strong>One</strong>: <code>stlye.css</code> 404. A spelling mistake.</li>
  <li><strong>Two</strong>: <code>app.js:4</code>, <code>reading 'addEventListener'</code> of <code>null</code>. The code looks for a button that does not exist (<code>#mau</code> instead of <code>#mua</code>). Purely frontend; Network saw nothing.</li>
  <li><strong>Three</strong>: <code>price</code> 500 <strong>and</strong> the line <code>Unexpected token '&lt;'</code> at the end. Two lines, one story.</li>
  <li><strong>Four</strong>: the CORS line, <code>net::ERR_FAILED</code> and <code>Failed to fetch</code>. Three lines, one story.</li>
</ul>
<p>The fifth fault, the slow report, has <strong>no red line at all</strong>. Only the Time column sees it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>Unexpected token '&lt;'</code>, so let's fix the JSON.</strong> It means: the code expected JSON and received an <strong>HTML page</strong>, which begins with <code>&lt;</code>. Usually that is the server's error page or a sign-in page. Do not change the code that reads JSON. Open Response and see what the server really returned.</p></div>
<p>Checking with <code>curl</code> shows that HTML page at once:</p>
<pre><code class="language-bash">curl -si localhost:18090/api/price | grep -iE '^HTTP|content-type|&lt;h1&gt;'</code></pre>
<div class="out">HTTP/1.1 500 Internal Server Error
content-type: text/html
&lt;h1&gt;Internal Server Error&lt;/h1&gt;</div>
<h3>CORS: <code>curl</code> works, the browser does not</h3>
<p>This line costs many people a whole day, because the address is perfectly alive:</p>
<pre><code class="language-bash">curl -s -o /dev/null -w '%{http_code}&#92;n' localhost:18091/stock
curl -s localhost:18091/stock; echo
curl -si localhost:18091/stock | grep -ci access-control-allow-origin</code></pre>
<div class="out">200
{"stock":3}
0</div>
<p><code>curl</code> gets 200 and the full data. The server is healthy, the network is fine. But the final <strong>0</strong> says that the answer lacks the line <code>Access-Control-Allow-Origin</code>. The page on port 18090 asks for data on port 18091, and to a browser these are two different <strong>origins</strong>. The browser lets the code read the answer only when the other server <strong>agrees with that very line</strong>.</p>
<p>So the place to fix is <strong>the server being called</strong>: add the exact address of your website to its allowed list.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — installing an extension that switches CORS off.</strong> Your machine is happy and your users are still broken. Worse, your own browser loses a layer of protection when you visit your bank or mailbox. And do not answer <code>*</code> on an address with private data. Fix the server, for exactly one address.</p></div>
<p>To read each tab as deeply as a log file: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-1-console">Console, 9.1</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-2-network">Network, 9.2</a> in the Log course.</p>
<h3>Slow: which part is slow</h3>
<p>Click a line and open its <strong>Timing</strong> tab. <code>curl</code> gives the same answer:</p>
<pre><code class="language-bash">curl -s -o /dev/null -w 'connect %{time_connect}  first byte %{time_starttransfer}  total %{time_total}&#92;n' localhost:18090/api/report</code></pre>
<div class="out">connect 0.000257  first byte 1.502025  total 1.502092</div>
<p>Connecting was almost instant, the <strong>first byte</strong> took 1.5 seconds, and then everything arrived at once. So the server <strong>thinks</strong> for a long time; the network is not slow. The other way round, an early first byte and an endless download, means a file that is too big or a weak connection. More in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Lesson 19.6</a>.</p>
<h3>What to send your team</h3>
<p>Right-click the failed line, <strong>Copy as cURL</strong>. Your teammate pastes it into a terminal and has exactly your call, without one more question.</p>
<pre><code class="language-bash">curl 'https://web-cua-ban.example/api/price' -H 'authorization: Bearer &lt;XOÁ TRƯỚC KHI GỬI&gt;'      # what Copy as cURL looks like</code></pre>
<p><strong>Read it before you send it.</strong> That command carries your cookies and tokens: whoever has it is inside your account. Remove both. The same goes for a HAR file exported from Network: by default Chrome leaves out cookies and <code>Authorization</code>, but the content of the pages stays in. How to clean one is in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-3-har">Log A to Z, 9.3</a>.</p>
<h3>What to tell the person</h3>
<p>To the user: "Your connection is fine, the fault is ours. Please try again in 30 minutes." To your team: "<code>GET /api/price</code> returns 500 with an HTML body instead of JSON. The frontend breaks after that in <code>app.js:1</code>. The curl command is attached, token removed." There is no "probably" in it.</p>
<h3>When to stop and pass it on</h3>
<ul>
  <li>A 5xx line: you have the evidence, hand it to the backend person with the request ID.</li>
  <li>Someone else's website: do not change what is being sent "just to see". Look, do not break.</li>
  <li>Somebody asks you to paste strange text into the Console to "receive a gift": that is a scam. Stop at once.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🐢</span><div class="lz-nbody"><div class="lz-ntitle">Slow the network down</div><div class="lz-nsub">Network, the No throttling box: pretend to be on a slow connection. A page that is fine at home may break on weak 4G.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧭</span><div class="lz-nbody"><div class="lz-ntitle">Initiator</div><div class="lz-nsub">This column points at the line of code that made the call. Click to go there.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🦊</span><div class="lz-nbody"><div class="lz-ntitle">Other browsers</div><div class="lz-nsub">Firefox, Edge and Safari all have Network and Console. In Safari, enable the features for web developers in Settings first.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🤖</span><div class="lz-nbody"><div class="lz-ntitle">With commands</div><div class="lz-nsub">Chrome can run without a window, and code can read Network and Console. That is how this lesson was checked.</div></div></div>
</div>
<p>The sample page, for breaking and searching on your own:</p>
<pre><code class="language-bash">// trang-loi.mjs — one page with five different faults. Local only, no packages.
// node trang-loi.mjs   then open http://localhost:18090
import http from 'node:http';

const TRANG = &#96;&lt;!doctype html&gt;&lt;meta charset="utf-8"&gt;&lt;title&gt;Broken shop&lt;/title&gt;
&lt;link rel="stylesheet" href="css/stlye.css"&gt;
&lt;h1&gt;Broken shop&lt;/h1&gt;&lt;button id="mua"&gt;Buy&lt;/button&gt;&lt;p id="gia"&gt;&lt;/p&gt;
&lt;script src="/app.js"&gt;&lt;/script&gt;&#96;;

const APP = &#96;fetch('/api/price').then((r) =&gt; r.json()).then((d) =&gt; { gia.textContent = d.total; });
fetch('http://localhost:18091/stock').then((r) =&gt; r.json());
fetch('/api/report');
document.querySelector('#mau').addEventListener('click', () =&gt; {});
&#96;;

const tra = (res, st, loai, than) =&gt; { res.writeHead(st, { 'content-type': loai }); res.end(than); };

http.createServer((req, res) =&gt; {
  if (req.url === '/') return tra(res, 200, 'text/html', TRANG);
  if (req.url === '/app.js') return tra(res, 200, 'text/javascript', APP);
  if (req.url === '/api/price') return tra(res, 500, 'text/html', '&lt;h1&gt;Internal Server Error&lt;/h1&gt;');
  if (req.url === '/api/report') return setTimeout(() =&gt; tra(res, 200, 'application/json', '{"ok":true}'), 1500);
  if (req.url === '/favicon.ico') return tra(res, 204, 'image/x-icon');
  tra(res, 404, 'text/plain', 'not found');
}).listen(18090, 'localhost');

http.createServer((req, res) =&gt; tra(res, 200, 'application/json', '{"stock":3}')).listen(18091, 'localhost');</code></pre>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "You press a button and nothing happens. Where do you look?"<br><em>Sample:</em> "I open Network and press again. No new line means JavaScript, so I go to the Console. A new line means I read Status and Response."<br><em>Follow-up:</em> "The line says 200 and the screen still does not change. Now what?"</li>
  <li><strong>Intermediate:</strong> "The API works with curl but the website reports CORS. Why?"<br><em>Sample:</em> "CORS is a rule of browsers, curl does not follow it. The server lacks the line that allows the website's address, so the fix is on the server."<br><em>Follow-up:</em> "What is an OPTIONS preflight, and when does it happen?"</li>
  <li><strong>Hard:</strong> "A user sees a blank page, on your machine it is fine. How do you collect evidence?"<br><em>Sample:</em> "I ask for a picture of the Console and a cleaned HAR file, compare the versions of the script files, and try with Disable cache and a private window."<br><em>Follow-up:</em> "What if the user cannot open DevTools?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>DevTools</th><th>Command</th></tr></thead><tbody>
<tr><td>The status code</td><td>Network, Status</td><td><code>curl -s -o /dev/null -w '%{http_code}&#92;n' URL</code></td></tr>
<tr><td>What the server returned</td><td>Network, Response</td><td><code>curl -s URL</code></td></tr>
<tr><td>Is CORS allowed</td><td>Console</td><td><code>curl -si URL | grep -i access-control</code></td></tr>
<tr><td>Which part is slow</td><td>Network, Timing</td><td><code>curl -w '%{time_starttransfer} %{time_total}&#92;n' …</code></td></tr>
<tr><td>Repeat exactly this call</td><td>Copy as cURL</td><td>paste into a terminal</td></tr>
<tr><td>JavaScript errors</td><td>Console</td><td>no simple command for that</td></tr>
</tbody></table>
<p>Every block with output was run; the Copy as cURL line shows the shape only and is not meant to be run.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> Node.js and a browser. Copy the sample page into a file <code>trang-loi.mjs</code>.</p>
<pre><code class="language-bash">mkdir trang-loi &amp;&amp; cd trang-loi      # put the file from Going further here
node trang-loi.mjs                   # Ctrl+C to stop</code></pre>
<ol>
  <li>Open <code>http://localhost:18090</code> and do the four things before reloading.</li>
  <li>Without reading the code, find all five faults. One line for each: who failed, and which line proves it.</li>
  <li>Group the red lines in the Console by cause. Did you get four?</li>
  <li>Use <code>curl</code> to prove that the <code>stock</code> address is alive.</li>
  <li>Fix one fault at a time and reload after each. Which red lines disappear together?</li>
</ol>
<p><strong>Done when:</strong> the Console is clean, and you can say which faults were the frontend's and which the server's.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>You press "Buy" and no new line appears in Network. Where is the fault?<br>A. In the browser, before anything was sent<br>B. In the database<br>C. On the server, which hides the request<br>D. In the user's Wi-Fi, because lost calls are never listed</li>
  <li>"Unexpected token '&lt;' ... is not valid JSON". What most likely arrived?<br>A. A JSON file with a missing comma<br>B. Nothing, the connection was cut<br>C. An HTML page<br>D. A picture that the browser tried to read as text</li>
  <li><code>curl</code> returns 200, the browser says "blocked by CORS policy". Where do you fix it?<br>A. In the user's browser settings<br>B. On the server being called<br>C. In the DNS records of the website<br>D. Nowhere, since curl proves that everything works</li>
  <li>First byte after 1.5 s, complete after 1.503 s. What is slow?<br>A. The download<br>B. The screen drawing<br>C. The name lookup, which happens after the first byte<br>D. The server's thinking</li>
  <li>What must you do before sending a "Copy as cURL" command to a colleague?<br>A. Remove cookies and tokens<br>B. Shorten the address so that it fits on one line<br>C. Run it once more<br>D. Change GET to POST</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">DevTools</span><span class="v">the developer tools built into every browser</span></div>
  <div class="kv"><span class="k">Fetch / XHR</span><span class="v">a call for data made by the page's code</span></div>
  <div class="kv"><span class="k">Origin</span><span class="v">protocol, domain and port together; if one differs, it is another origin</span></div>
  <div class="kv"><span class="k">CORS</span><span class="v">the way a server allows a page from another origin to read its answer</span></div>
  <div class="kv"><span class="k">HAR</span><span class="v">a file with everything the Network tab saw</span></div>
  <div class="kv"><span class="k">TTFB</span><span class="v">time to first byte: how long the server was thinking</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>A.</strong> No line means the code never made a call. Look at the Console.</li>
  <li><strong>C.</strong> HTML starts with <code>&lt;</code>. Open Response to see which page it is.</li>
  <li><strong>B.</strong> The called server has to allow your page's origin in its answer.</li>
  <li><strong>D.</strong> Almost all the time passed before the first byte.</li>
  <li><strong>A.</strong> With them, anyone can act as you.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Open Network first, tick Preserve log and Disable cache, and only then repeat the fault.</li>
  <li>Status, Type, Time, Name. No line at all means the fault is still inside the browser.</li>
  <li>Many red lines can share one cause. Group them before you fix.</li>
  <li><code>Unexpected token '&lt;'</code> means HTML arrived instead of JSON.</li>
  <li><code>curl</code> works and the browser refuses: fix CORS on the server.</li>
  <li>Remove cookies and tokens before you send anything.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">22.8, tools worth installing</a>.</p>
<a class="link-card" href="https://developer.chrome.com/docs/devtools/network/reference" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Chrome: the Network panel</span><span class="lc-sub">every column, filters, Copy as cURL, HAR</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/devtools/open" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Chrome: open DevTools</span><span class="lc-sub">shortcuts for each system</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">MDN: CORS</span><span class="lc-sub">why the rule exists and what the server must send</span></span>
</a>
<a class="link-card" href="https://firefox-source-docs.mozilla.org/devtools-user/network_monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Firefox: Network Monitor</span><span class="lc-sub">the same job in Firefox</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.7 · Công cụ có sẵn trên máy</span>
<h2>DevTools: lỗi nằm ở trình duyệt hay ở máy chủ?</h2>
<p class="lead">"Web bị trắng trang." Người làm giao diện nói do máy chủ, người làm máy chủ nói do giao diện. Trong khi đó mọi trình duyệt đều có sẵn bằng chứng, bấm một phím là hiện. Bài này dạy hai thẻ, <strong>Network</strong> và <strong>Console</strong>, và một thói quen: nói "ai hỏng" bằng một dòng nhìn thấy được, không bằng cảm giác.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Mở DevTools trên cả ba hệ, và ghi lại được lỗi xảy ra lúc tải trang.</li>
  <li>Đọc bốn cột của Network, theo đúng thứ tự.</li>
  <li>Nhìn một dòng Console và biết lỗi của giao diện, của máy chủ, hay của phép CORS.</li>
  <li>Tách bảy dòng đỏ thành đúng số nguyên nhân thật.</li>
  <li>Kiểm lại bằng <code>curl</code>, và gửi cho đồng đội đúng thứ họ cần.</li>
</ul>
</div>
<p><strong>Bọn mình kiểm thế nào.</strong> Trang hỏng dưới đây là trang mẫu tự viết. Hai bảng Network và Console lấy từ <strong>Chrome 159 thật</strong>, chạy không cửa sổ, đọc qua đúng giao thức mà DevTools dùng, rồi in ra chữ. Tên nút và menu theo tài liệu Chrome. Bài chỉ lo phần chẩn đoán; tìm lỗi trong code thì sang khoá <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-2-log-de-debug">Debug có phương pháp</a>.</p>
<h3>Mở đúng cách</h3>
<table><thead><tr><th>Hệ</th><th>Mở thẳng Console</th><th>Mở chỗ đang xem dở</th></tr></thead><tbody>
<tr><td>Windows, Linux</td><td><code>Ctrl + Shift + J</code></td><td><code>F12</code> hoặc <code>Ctrl + Shift + I</code></td></tr>
<tr><td>macOS</td><td><code>Cmd + Option + J</code></td><td><code>Cmd + Option + I</code></td></tr>
</tbody></table>
<p>Bốn việc phải làm <strong>trước</strong> khi tải lại trang, nếu không bằng chứng trôi mất:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">mở thẻ <strong>Network</strong></span><span class="lz-d">nó chỉ ghi từ lúc được mở</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">bật <strong>Preserve log</strong></span><span class="lz-d">chuyển trang không xoá danh sách</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">bật <strong>Disable cache</strong></span><span class="lz-d">thấy đúng như người mới vào lần đầu</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">tải lại, <strong>làm lại lỗi</strong></span><span class="lz-d">rồi mới đọc</span></div>
</div>
<h3>Thẻ Network: bốn cột, đúng thứ tự</h3>
<p>Đây là trang mẫu, có năm chỗ hỏng khác nhau:</p>
<pre><code class="language-bash">cat ~/loi/net.txt</code></pre>
<div class="out">Name        Status       Type        Time
localhost   200          document    23 ms
stlye.css   404          stylesheet  13 ms
app.js      200          script      13 ms
price       500          fetch       14 ms
stock       CORS error   fetch       20 ms
report      200          fetch       1504 ms
favicon.ico 204          other       5 ms</div>
<p>Đọc theo thứ tự <strong>Status, Type, Time, Name</strong>:</p>
<ol>
  <li><strong>Status</strong> trước. Có dòng nào từ 400 trở lên, hay ghi chữ thay vì số? Ở đây có ba: <code>404</code>, <code>500</code>, <code>CORS error</code>.</li>
  <li><strong>Type</strong> cho biết hỏng cái gì. <code>stylesheet</code> hỏng thì trang xấu, <code>script</code> hỏng thì trang chết, <code>fetch</code> hỏng thì thiếu dữ liệu.</li>
  <li><strong>Time</strong> cho biết ai chậm. <code>report</code> trả 200 nhưng mất 1,5 giây. Mã đẹp không có nghĩa là ổn.</li>
  <li><strong>Name</strong>: bấm vào để xem chi tiết. <strong>Headers</strong> là gửi gì và địa chỉ đầy đủ. <strong>Response</strong> là máy chủ trả <strong>nguyên văn</strong> gì.</li>
</ol>
<p>Danh sách quá dài thì bấm <strong>Fetch/XHR</strong> để chỉ còn các lần gọi dữ liệu.</p>
<h3>Mã nào thì của ai</h3>
<table><thead><tr><th>Thấy</th><th>Thường là của</th><th>Xem tiếp ở đâu</th></tr></thead><tbody>
<tr><td><code>404</code></td><td>giao diện gọi sai địa chỉ, hoặc máy chủ chưa có tệp</td><td>đọc kỹ tên: <code>stlye.css</code> viết sai chính tả</td></tr>
<tr><td><code>401</code>, <code>403</code></td><td>đăng nhập hết hạn, hoặc thiếu quyền</td><td>thẻ Headers, có gửi cookie hay token không</td></tr>
<tr><td><code>400</code>, <code>422</code></td><td>giao diện gửi thiếu hoặc sai dữ liệu</td><td>Payload là thứ đã gửi, Response thường nói thiếu gì</td></tr>
<tr><td><code>500</code> trở lên</td><td>máy chủ</td><td>lấy mã yêu cầu, sang <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-6-log-may-chu">Bài 22.6</a></td></tr>
<tr><td><code>CORS error</code></td><td>cấu hình máy chủ, không phải mạng</td><td>mục CORS ngay dưới đây</td></tr>
<tr><td>Không có dòng nào</td><td>code chưa hề gọi</td><td>Console: có lỗi JavaScript chặn trước không</td></tr>
</tbody></table>
<p>Dòng cuối hay bị bỏ quên nhất. Bấm nút mà Network <strong>không thêm dòng nào</strong> nghĩa là lỗi chưa ra khỏi trình duyệt. Người lo máy chủ không giúp được gì.</p>
<h3>Thẻ Console: bảy dòng đỏ, mấy nguyên nhân?</h3>
<pre><code class="language-bash">cat ~/loi/con.txt</code></pre>
<div class="out">stlye.css:0  Failed to load resource: the server responded with a status of 404 (Not Found)
app.js:4  Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')
price:0  Failed to load resource: the server responded with a status of 500 (Internal Server Error)
Access to fetch at 'http://localhost:18091/stock' from origin 'http://localhost:18090' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
stock:0  Failed to load resource: net::ERR_FAILED
app.js:2  Uncaught (in promise) TypeError: Failed to fetch
Uncaught (in promise) SyntaxError: Unexpected token '&lt;', "&lt;h1&gt;Intern"... is not valid JSON</div>
<p>Bảy dòng, nhưng chỉ <strong>bốn</strong> nguyên nhân. Ghép lại:</p>
<ul>
  <li><strong>Một</strong>: <code>stlye.css</code> 404. Sai chính tả.</li>
  <li><strong>Hai</strong>: <code>app.js:4</code>, <code>reading 'addEventListener'</code> của <code>null</code>. Code đi tìm một nút không tồn tại (<code>#mau</code> thay vì <code>#mua</code>). Lỗi thuần giao diện, Network không hề thấy.</li>
  <li><strong>Ba</strong>: <code>price</code> 500, <strong>và</strong> dòng <code>Unexpected token '&lt;'</code> ở cuối. Hai dòng, một chuyện.</li>
  <li><strong>Bốn</strong>: dòng CORS, dòng <code>net::ERR_FAILED</code> và dòng <code>Failed to fetch</code>. Ba dòng, một chuyện.</li>
</ul>
<p>Còn chỗ hỏng thứ năm, trang báo cáo chậm, <strong>không có dòng đỏ nào</strong>. Chỉ cột Time thấy nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>Unexpected token '&lt;'</code> nên đi sửa JSON.</strong> Câu này nghĩa là: code chờ dữ liệu JSON mà nhận được một <strong>trang HTML</strong>, bắt đầu bằng dấu <code>&lt;</code>. Thường đó là trang báo lỗi của máy chủ, hoặc trang đăng nhập. Đừng sửa chỗ đọc JSON. Mở thẻ Response xem máy chủ thật sự trả về cái gì.</p></div>
<p>Kiểm bằng <code>curl</code>, thấy ngay trang HTML ấy:</p>
<pre><code class="language-bash">curl -si localhost:18090/api/price | grep -iE '^HTTP|content-type|&lt;h1&gt;'</code></pre>
<div class="out">HTTP/1.1 500 Internal Server Error
content-type: text/html
&lt;h1&gt;Internal Server Error&lt;/h1&gt;</div>
<h3>CORS: <code>curl</code> chạy được mà trình duyệt thì không</h3>
<p>Dòng này làm nhiều người mất cả ngày, vì địa chỉ hoàn toàn sống:</p>
<pre><code class="language-bash">curl -s -o /dev/null -w '%{http_code}&#92;n' localhost:18091/stock
curl -s localhost:18091/stock; echo
curl -si localhost:18091/stock | grep -ci access-control-allow-origin</code></pre>
<div class="out">200
{"stock":3}
0</div>
<p><code>curl</code> nhận 200 và dữ liệu đầy đủ. Máy chủ khoẻ, mạng thông. Nhưng con số <strong>0</strong> cuối cùng nói rằng câu trả lời thiếu dòng <code>Access-Control-Allow-Origin</code>. Trang ở cổng 18090 hỏi dữ liệu ở cổng 18091, với trình duyệt đó là hai <strong>nguồn</strong> khác nhau. Trình duyệt chỉ cho code đọc câu trả lời khi máy chủ bên kia <strong>đồng ý bằng dòng ấy</strong>.</p>
<p>Vì vậy chỗ sửa là <strong>máy chủ được gọi</strong>: thêm đúng địa chỉ trang web của bạn vào danh sách cho phép.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cài tiện ích tắt CORS cho xong.</strong> Máy bạn hết lỗi, còn người dùng thì vẫn hỏng y nguyên. Tệ hơn, trình duyệt của bạn mất một lớp bảo vệ khi vào ngân hàng hay hộp thư. Cũng đừng trả <code>*</code> cho một địa chỉ có dữ liệu riêng. Sửa ở máy chủ, đúng một địa chỉ.</p></div>
<p>Đọc sâu từng thẻ như đọc một tệp log: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-1-console">Console, 9.1</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-2-network">Network, 9.2</a> của khoá Log.</p>
<h3>Chậm: chậm ở đoạn nào</h3>
<p>Bấm vào một dòng, mở thẻ <strong>Timing</strong>. <code>curl</code> cho cùng câu trả lời:</p>
<pre><code class="language-bash">curl -s -o /dev/null -w 'connect %{time_connect}  first byte %{time_starttransfer}  total %{time_total}&#92;n' localhost:18090/api/report</code></pre>
<div class="out">connect 0.000257  first byte 1.502025  total 1.502092</div>
<p>Nối tới máy chủ gần như tức thì, nhưng <strong>byte đầu tiên</strong> mất 1,5 giây, rồi tải xong ngay. Nghĩa là máy chủ <strong>nghĩ</strong> lâu, không phải mạng chậm. Nếu ngược lại, byte đầu tới nhanh mà tải mãi không xong, thì tệp quá to hoặc mạng yếu. Xem thêm <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Bài 19.6</a>.</p>
<h3>Gửi cho đồng đội thứ gì</h3>
<p>Bấm phải vào dòng hỏng, <strong>Copy as cURL</strong>. Đồng đội dán vào terminal là có đúng lần gọi của bạn, không phải hỏi thêm câu nào.</p>
<pre><code class="language-bash">curl 'https://web-cua-ban.example/api/price' -H 'authorization: Bearer &lt;XOÁ TRƯỚC KHI GỬI&gt;'      # dạng của Copy as cURL</code></pre>
<p><strong>Đọc trước khi gửi.</strong> Lệnh đó mang theo cookie và token của bạn: ai có nó là vào được tài khoản của bạn. Xoá hai thứ ấy đi. Tệp HAR xuất từ Network cũng vậy: Chrome mặc định bỏ cookie và <code>Authorization</code>, nhưng nội dung trang thì vẫn còn. Cách làm sạch ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-3-har">Log A đến Z, 9.3</a>.</p>
<h3>Nói gì với người nhờ</h3>
<p>Với người dùng: "Mạng của bạn không sao, lỗi bên mình. Bạn thử lại sau 30 phút nhé." Với đồng đội: "<code>GET /api/price</code> trả 500, thân là HTML chứ không phải JSON. Giao diện vỡ theo ở <code>app.js:1</code>. Lệnh curl đính kèm, đã bỏ token." Không có chữ "chắc là".</p>
<h3>Khi nào dừng và chuyển cho người khác</h3>
<ul>
  <li>Dòng 5xx: bạn đã có bằng chứng, chuyển cho người lo máy chủ cùng mã yêu cầu.</li>
  <li>Trang của người khác: đừng thử sửa dữ liệu gửi đi để "xem sao". Chỉ xem, không phá.</li>
  <li>Ai đó bảo bạn dán một đoạn lạ vào Console để "nhận quà": đó là lừa đảo. Dừng ngay.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🐢</span><div class="lz-nbody"><div class="lz-ntitle">Bóp mạng</div><div class="lz-nsub">Network, ô No throttling: giả làm mạng chậm. Trang chạy tốt ở nhà bạn có thể vỡ trên 4G yếu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧭</span><div class="lz-nbody"><div class="lz-ntitle">Initiator</div><div class="lz-nsub">Cột này chỉ đúng dòng code đã gọi yêu cầu. Bấm vào là tới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🦊</span><div class="lz-nbody"><div class="lz-ntitle">Trình duyệt khác</div><div class="lz-nsub">Firefox, Edge, Safari đều có Network và Console. Safari phải bật tính năng cho nhà phát triển trong Settings trước.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🤖</span><div class="lz-nbody"><div class="lz-ntitle">Bằng lệnh</div><div class="lz-nsub">Chrome có chế độ không cửa sổ, đọc được Network và Console từ code. Bài này dùng đúng cách đó.</div></div></div>
</div>
<p>Trang mẫu, để bạn tự làm hỏng và tự tìm:</p>
<pre><code class="language-bash">// trang-loi.mjs — one page with five different faults. Local only, no packages.
// node trang-loi.mjs   then open http://localhost:18090
import http from 'node:http';

const TRANG = &#96;&lt;!doctype html&gt;&lt;meta charset="utf-8"&gt;&lt;title&gt;Broken shop&lt;/title&gt;
&lt;link rel="stylesheet" href="css/stlye.css"&gt;
&lt;h1&gt;Broken shop&lt;/h1&gt;&lt;button id="mua"&gt;Buy&lt;/button&gt;&lt;p id="gia"&gt;&lt;/p&gt;
&lt;script src="/app.js"&gt;&lt;/script&gt;&#96;;

const APP = &#96;fetch('/api/price').then((r) =&gt; r.json()).then((d) =&gt; { gia.textContent = d.total; });
fetch('http://localhost:18091/stock').then((r) =&gt; r.json());
fetch('/api/report');
document.querySelector('#mau').addEventListener('click', () =&gt; {});
&#96;;

const tra = (res, st, loai, than) =&gt; { res.writeHead(st, { 'content-type': loai }); res.end(than); };

http.createServer((req, res) =&gt; {
  if (req.url === '/') return tra(res, 200, 'text/html', TRANG);
  if (req.url === '/app.js') return tra(res, 200, 'text/javascript', APP);
  if (req.url === '/api/price') return tra(res, 500, 'text/html', '&lt;h1&gt;Internal Server Error&lt;/h1&gt;');
  if (req.url === '/api/report') return setTimeout(() =&gt; tra(res, 200, 'application/json', '{"ok":true}'), 1500);
  if (req.url === '/favicon.ico') return tra(res, 204, 'image/x-icon');
  tra(res, 404, 'text/plain', 'not found');
}).listen(18090, 'localhost');

http.createServer((req, res) =&gt; tra(res, 200, 'application/json', '{"stock":3}')).listen(18091, 'localhost');</code></pre>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Bấm nút mà không có gì xảy ra. Em xem gì?"<br><em>Mẫu:</em> "Mở Network, bấm lại. Không có dòng mới thì lỗi ở JavaScript, em sang Console. Có dòng mới thì em đọc Status và Response."<br><em>Đào sâu:</em> "Dòng đó trả 200 mà màn hình vẫn không đổi thì sao?"</li>
  <li><strong>Trung bình:</strong> "API gọi bằng curl thì chạy, trên web thì báo CORS. Vì sao?"<br><em>Mẫu:</em> "CORS là luật của trình duyệt, curl không theo. Máy chủ thiếu dòng cho phép địa chỉ trang web, nên sửa ở máy chủ."<br><em>Đào sâu:</em> "Yêu cầu preflight OPTIONS là gì, khi nào có?"</li>
  <li><strong>Khó:</strong> "Người dùng báo trắng trang, máy em thì bình thường. Em lấy bằng chứng thế nào?"<br><em>Mẫu:</em> "Em xin ảnh Console và tệp HAR đã làm sạch, so phiên bản tệp script, thử với Disable cache và cửa sổ ẩn danh."<br><em>Đào sâu:</em> "Người dùng không biết mở DevTools thì sao?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>DevTools</th><th>Lệnh</th></tr></thead><tbody>
<tr><td>Mã trả về</td><td>Network, Status</td><td><code>curl -s -o /dev/null -w '%{http_code}&#92;n' URL</code></td></tr>
<tr><td>Máy chủ trả gì</td><td>Network, Response</td><td><code>curl -s URL</code></td></tr>
<tr><td>Có cho phép CORS không</td><td>Console</td><td><code>curl -si URL | grep -i access-control</code></td></tr>
<tr><td>Chậm ở đâu</td><td>Network, Timing</td><td><code>curl -w '%{time_starttransfer} %{time_total}&#92;n' …</code></td></tr>
<tr><td>Lặp lại đúng lần gọi</td><td>Copy as cURL</td><td>dán vào terminal</td></tr>
<tr><td>Lỗi JavaScript</td><td>Console</td><td>không có lệnh tương đương đơn giản</td></tr>
</tbody></table>
<p>Các khối có kết quả đều chạy thật; dòng mẫu Copy as cURL là hình dạng, không phải lệnh để chạy.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> Node.js và một trình duyệt. Chép trang mẫu vào tệp <code>trang-loi.mjs</code>.</p>
<pre><code class="language-bash">mkdir trang-loi &amp;&amp; cd trang-loi      # chép tệp ở mục Nâng cao vào đây
node trang-loi.mjs                   # Ctrl+C để dừng</code></pre>
<ol>
  <li>Mở <code>http://localhost:18090</code>, làm đủ bốn việc trước khi tải lại.</li>
  <li>Không đọc code, tìm cả năm chỗ hỏng. Ghi mỗi chỗ một dòng: ai hỏng, bằng chứng là dòng nào.</li>
  <li>Ghép các dòng đỏ trong Console thành nguyên nhân. Bạn ra bốn chứ?</li>
  <li>Dùng <code>curl</code> chứng minh địa chỉ <code>stock</code> vẫn sống.</li>
  <li>Sửa lần lượt từng chỗ, tải lại sau mỗi lần. Dòng đỏ nào biến mất cùng nhau?</li>
</ol>
<p><strong>Đạt khi:</strong> Console sạch, và bạn nói được chỗ nào của giao diện, chỗ nào của máy chủ.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Bấm "Mua" mà Network không có dòng mới. Lỗi ở đâu?<br>A. Trong trình duyệt, trước khi gửi đi thứ gì<br>B. Trong cơ sở dữ liệu<br>C. Ở máy chủ, nó giấu yêu cầu đi<br>D. Ở Wi-Fi của người dùng, vì lần gọi bị mất không bao giờ hiện</li>
  <li>"Unexpected token '&lt;' ... is not valid JSON". Nhiều khả năng đã nhận được gì?<br>A. Tệp JSON thiếu dấu phẩy<br>B. Không gì cả, mạng bị cắt<br>C. Một trang HTML<br>D. Một tấm ảnh mà trình duyệt cố đọc thành chữ</li>
  <li><code>curl</code> trả 200, trình duyệt báo "blocked by CORS policy". Sửa ở đâu?<br>A. Trong cài đặt trình duyệt của người dùng<br>B. Ở máy chủ được gọi<br>C. Trong bản ghi DNS của trang web<br>D. Không cần sửa, vì curl đã chứng minh mọi thứ chạy</li>
  <li>Byte đầu sau 1,5 giây, xong sau 1,503 giây. Cái gì chậm?<br>A. Việc tải xuống<br>B. Việc vẽ màn hình<br>C. Việc tra tên miền, xảy ra sau byte đầu tiên<br>D. Máy chủ xử lý</li>
  <li>Phải làm gì trước khi gửi lệnh "Copy as cURL" cho đồng nghiệp?<br>A. Xoá cookie và token<br>B. Rút ngắn địa chỉ cho vừa một dòng<br>C. Chạy lại một lần<br>D. Đổi GET thành POST</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">DevTools</span><span class="v">bộ công cụ cho nhà phát triển có sẵn trong trình duyệt</span></div>
  <div class="kv"><span class="k">Fetch / XHR</span><span class="v">lần gọi dữ liệu do code của trang thực hiện</span></div>
  <div class="kv"><span class="k">Nguồn (origin)</span><span class="v">bộ ba giao thức, tên miền, cổng; khác một thứ là khác nguồn</span></div>
  <div class="kv"><span class="k">CORS</span><span class="v">cách máy chủ cho phép trang ở nguồn khác đọc câu trả lời của nó</span></div>
  <div class="kv"><span class="k">HAR</span><span class="v">tệp ghi lại mọi thứ thẻ Network đã thấy</span></div>
  <div class="kv"><span class="k">TTFB</span><span class="v">thời gian tới byte đầu tiên, tức là máy chủ nghĩ bao lâu</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>A.</strong> Không có dòng nghĩa là code chưa hề gọi. Xem Console.</li>
  <li><strong>C.</strong> HTML bắt đầu bằng <code>&lt;</code>. Mở Response xem đó là trang nào.</li>
  <li><strong>B.</strong> Máy chủ được gọi phải cho phép nguồn của trang bạn trong câu trả lời.</li>
  <li><strong>D.</strong> Gần như toàn bộ thời gian trôi qua trước byte đầu tiên.</li>
  <li><strong>A.</strong> Có chúng thì ai cũng đóng vai bạn được.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mở Network trước, bật Preserve log và Disable cache, rồi mới làm lại lỗi.</li>
  <li>Status, Type, Time, Name. Không có dòng nào nghĩa là lỗi còn trong trình duyệt.</li>
  <li>Nhiều dòng đỏ có thể là một nguyên nhân. Ghép trước khi sửa.</li>
  <li><code>Unexpected token '&lt;'</code> nghĩa là nhận HTML thay vì JSON.</li>
  <li><code>curl</code> chạy mà trình duyệt chặn: sửa CORS ở máy chủ.</li>
  <li>Xoá cookie và token trước khi gửi.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-8-cong-cu-cai-them">22.8, những công cụ đáng cài thêm</a>.</p>
<a class="link-card" href="https://developer.chrome.com/docs/devtools/network/reference" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Chrome: thẻ Network</span><span class="lc-sub">mọi cột, bộ lọc, Copy as cURL, HAR</span></span>
</a>
<a class="link-card" href="https://developer.chrome.com/docs/devtools/open" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Chrome: mở DevTools</span><span class="lc-sub">phím tắt trên từng hệ</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">MDN: CORS</span><span class="lc-sub">vì sao có luật này và máy chủ phải trả gì</span></span>
</a>
<a class="link-card" href="https://firefox-source-docs.mozilla.org/devtools-user/network_monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Firefox: Network Monitor</span><span class="lc-sub">cùng việc, trên Firefox</span></span>
</a>
</div>
`,
};
