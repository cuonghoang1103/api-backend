export default {
  title: "22.6 — Server logs: from error 500 to the exact line|||22.6 — Log máy chủ: từ lỗi 500 về đúng dòng log",
  slug: "lnx-22-6-log-may-chu",
  type: 'LESSON',
  isFreePreview: true,
  description: "Năm bước từ câu \"đặt hàng bị lỗi\" tới đúng dòng code: mã yêu cầu, access log, phân biệt 500, 502, 504, log ứng dụng, stack trace. Có trang web mẫu để tự làm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 22 · Lesson 22.6 · The tools already on your machine</span>
<h2>From error 500 to the exact log line</h2>
<p class="lead">A customer writes: "My order failed." No picture, no time, no address. Your server has three log files and a few hundred thousand lines. This lesson walks one single path: from that sentence to <strong>one exact line of code</strong>, in five steps, on a sample website that we broke on purpose.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Ask the customer the one question that saves a day of searching.</li>
  <li>Tell 500, 502 and 504 apart: <strong>who</strong> failed, and <strong>which</strong> log to open.</li>
  <li>Follow one request ID through several log files.</li>
  <li>Read a stack trace down to the file and the line.</li>
  <li>Answer "how many people are affected" with a number.</li>
</ul>
</div>
<p>We do not repeat <code>journalctl</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Lesson 10.3</a>) or the fields of a web log (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log A to Z, 10.2</a>). Here you only learn <strong>the path</strong>. Every log line below was produced by the sample site on our own machine, not by a real server.</p>
<h3>Three notebooks, three writers</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Browser</span><span class="lz-t">sends the request</span><span class="lz-d">sees: 500</span></div>
  <div class="lz-step"><span class="lz-k">Front door (nginx)</span><span class="lz-t"><code>access.log</code>, <code>error.log</code></span><span class="lz-d">knows: who called, what for, which code went back</span></div>
  <div class="lz-step"><span class="lz-k">Application</span><span class="lz-t"><code>app.log</code></span><span class="lz-d">knows: <strong>why</strong> it failed</span></div>
  <div class="lz-step"><span class="lz-k">Database</span><span class="lz-t">a log of its own</span><span class="lz-d">knows: which query failed</span></div>
</div>
<p>The front door knows <strong>that</strong> it failed. The application knows <strong>why</strong>. To connect the two you need something they share: a <strong>request ID</strong>. The front door creates it, hands it to the application, and returns it to the customer.</p>
<h3>Step 1: repeat the fault and get the ID</h3>
<p>To type along, copy the sample site from "Going further" into <code>web-mau.mjs</code> in a new folder, start both parts and send twenty orders first. Your IDs and times will differ from ours.</p>
<pre><code class="language-bash">node web-mau.mjs app &amp; echo $! &gt; app.pid      # keep the process number for later
node web-mau.mjs door &amp;
for i in 1 2 7 1 2 1 2 7 1 2 1 2 1 2 7 1 2 1 2 1; do curl -s localhost:18080/api/order/$i; done</code></pre>
<p>Now the customer's order:</p>
<pre><code class="language-bash">curl -si localhost:18080/api/order/7</code></pre>
<div class="out">HTTP/1.1 500 Internal Server Error
x-request-id: c1a3624a
Date: Mon, 28 Dec 2026 16:22:38 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"error":"Something went wrong","code":"c1a3624a"}</div>
<p><code>x-request-id</code> is the ticket number of exactly this call. The error page should print it too, as in the last line. When a customer reports a fault, the one question to ask is: "<strong>Could you send me the code shown on the error page?</strong>" Without a code, ask for the time and the page address.</p>
<h3>Step 2: read the front door's notebook</h3>
<pre><code class="language-bash">tail -3 access.log</code></pre>
<div class="out">127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/2 HTTP/1.1" 200 rid=d8b36344 ust=200 rt=0.000
127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/1 HTTP/1.1" 200 rid=4fb85999 ust=200 rt=0.001
127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/7 HTTP/1.1" 500 rid=c1a3624a ust=500 rt=0.001</div>
<p>Read the last line from left to right: who called, when, what for, the answer <strong>500</strong>, the ticket number, <code>ust=500</code>, which is the code the <strong>application</strong> returned, and <code>rt</code>, how long it took. Here the application itself admits that it failed. So the next stop is the application's notebook.</p>
<p>Before moving on, count:</p>
<pre><code class="language-bash">grep -oE '" [0-9]{3} ' access.log | sort | uniq -c          # how many errors
grep '" 500 ' access.log | awk '{print $7}' | sort | uniq -c      # on which address</code></pre>
<div class="out">  17 " 200 
   4 " 500 
   4 /api/order/7</div>
<p>These numbers change the whole story. Not "ordering is broken" but "<strong>ordering item 7</strong> is broken, every single time", while 17 other calls were fine. You know what to look for before opening the code.</p>
<h3>Step 3: who failed? Reading 500, 502, 504</h3>
<table><thead><tr><th>Code</th><th>Who says it</th><th>Means</th><th>Open which log</th></tr></thead><tbody>
<tr><td>500</td><td>the application</td><td>it runs, but stumbled over an error</td><td>the application's log</td></tr>
<tr><td>502</td><td>the front door</td><td>it called and nobody answered, or the answer made no sense</td><td>the front door's <code>error.log</code>, then check that the application is alive</td></tr>
<tr><td>503</td><td>usually the front door</td><td>overloaded or in maintenance</td><td>configuration, limits</td></tr>
<tr><td>504</td><td>the front door</td><td>somebody answered the phone but took too long</td><td>the application's log, slow queries</td></tr>
</tbody></table>
<p>We stopped the application and called again to see a real 502:</p>
<pre><code class="language-bash">kill $(cat app.pid)      # pretend that the app died
curl -si localhost:18080/api/order/1 | head -1
tail -1 access.log
tail -1 error.log
grep -c "$(tail -1 access.log | grep -o 'rid=[0-9a-f]*' | cut -d= -f2)" app.log</code></pre>
<div class="out">HTTP/1.1 502 Bad Gateway
127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/1 HTTP/1.1" 502 rid=37e836c1 ust=- rt=0.001
2026-12-28 23:22:38 [error] connect() failed (ECONNREFUSED), request: "GET /api/order/1", rid=37e836c1
0</div>
<p>Look at the <strong>0</strong> in the last line: the application's log has nothing about this call, and <strong>never will</strong>. The request never arrived. Someone who does not know this can spend the whole morning searching the application's log.</p>
<p>And here is a 504, a report page that takes three seconds while the front door waits only one:</p>
<pre><code class="language-bash">node web-mau.mjs app &amp; echo $! &gt; app.pid; sleep 1      # start the app again first
curl -si localhost:18080/api/report | head -1
tail -1 access.log</code></pre>
<div class="out">HTTP/1.1 504 Gateway Timeout
127.0.0.1 - - [2026-12-28 23:22:39] "GET /api/report HTTP/1.1" 504 rid=ab5cb3aa ust=- rt=1.003</div>
<p><code>rt=1.003</code> is almost exactly the waiting limit. Many 504 lines with the same round <code>rt</code> are the sign of a <strong>timeout</strong>, not of random trouble.</p>
<h3>Step 4: follow the ID into the application's notebook</h3>
<pre><code class="language-bash">rid=$(grep '" 500 ' access.log | tail -1 | grep -o 'rid=[0-9a-f]*' | cut -d= -f2)      # the code the customer sent you
grep "$rid" app.log | jq -r '.time, .msg, (.stack | split("&#92;n")[1:3][])'</code></pre>
<div class="out">2026-12-28T16:22:38.762Z
Cannot read properties of undefined (reading 'valueOf')
    at tinhTien (file:///Users/an/web/web-mau.mjs:12:17)
    at Server.app (file:///Users/an/web/web-mau.mjs:21:23)</div>
<p>Three things to read, in this order:</p>
<ol>
  <li><strong>The message</strong>: <code>Cannot read properties of undefined (reading 'valueOf')</code>. Something does not exist and the code uses it anyway.</li>
  <li><strong>The first <code>at</code> line that belongs to your own code</strong>: function <code>tinhTien</code> ("calculate money"), file <code>web-mau.mjs</code>, line <strong>12</strong>. The <code>at</code> lines below tell who called it.</li>
  <li><strong>The time</strong>: <code>16:22:38Z</code>. The front door wrote <code>23:22:38</code>.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — two notebooks, two time zones.</strong> The letter <code>Z</code> means UTC, seven hours behind Vietnam. Those two lines are <strong>the same second</strong>. If you search the application's log by the clock on your wall, you will find "no errors at all". That is why you search by ID, not by time.</p></div>
<h3>Step 5: open the exact line of code</h3>
<pre><code class="language-bash">sed -n '10,13p' web-mau.mjs</code></pre>
<div class="out">function tinhTien(ma, soLuong) {
  const h = HANG[ma];
  return (h.gia.valueOf() * soLuong).toFixed(0);
}</div>
<p>Line 12 uses <code>h.gia</code> (the price). Item 7 in the data has a name but <strong>no price</strong>. Put together in one sentence: "Item 7 has no price, so every order containing it has failed since it was added."</p>
<p>Notice that there are two things to fix: enter the price, <strong>and</strong> make the code say "this item has no price" instead of falling over. Fix only one and you will meet again next month.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — restarting the application at the first error.</strong> A restart cures a 502 caused by a dead application. For this 500 it changes nothing: the price is still missing. Worse, if the log lives only inside a container, recreating the container <strong>destroys the evidence</strong>. Save the log first, restart later.</p></div>
<h3>Where are the logs on a real server</h3>
<p>The path is the same, only the notebooks lie elsewhere (this block was not run, because we do not touch a live server to write a lesson):</p>
<pre><code class="language-bash">journalctl -u ung-dung --since '10 min ago' | grep &lt;mã&gt;       # run by systemd
docker logs --since 10m -t &lt;container&gt; 2&gt;&amp;1 | grep &lt;mã&gt;        # run in a container
sudo grep &lt;mã&gt; /var/log/nginx/access.log                       # the front door is nginx
sudo tail -n 50 /var/log/nginx/error.log</code></pre>
<p><code>docker logs</code> shows what the application prints to the screen. <code>2&gt;&amp;1</code> lets <code>grep</code> see the error lines too. Nginx does not write a request ID by itself; you add a format (from nginx's documentation, not run):</p>
<pre><code class="language-text">log_format co_ma '$remote_addr [$time_iso8601] "$request" $status '
                 'rid=$request_id ust=$upstream_status rt=$request_time';
access_log /var/log/nginx/access.log co_ma;
proxy_set_header X-Request-ID $request_id;      # pass the code on to the app</code></pre>
<h3>What to tell the person</h3>
<p>To the customer: "Found it: orders with the ruler fail because we forgot its price. Everything else can be ordered. It will be fixed in about an hour and I will write to you." To your team: "500 on <code>/api/order/7</code>, 4 out of 4, <code>web-mau.mjs:12</code>, <code>gia</code> missing. Sample ID attached." Two people need two different sentences.</p>
<h3>When to stop and call someone</h3>
<ul>
  <li>The errors grow by the minute: tell people now, go back to the previous version, find the cause later.</li>
  <li>The log contains passwords, cards or customer data: stop copying it anywhere and tell the person in charge.</li>
  <li>It looks like an attack: do not clean up, keep the logs as they are (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-9-tan-cong-web">Log A to Z, 10.9</a>).</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧮</span><div class="lz-nbody"><div class="lz-ntitle">Sort them in one go</div><div class="lz-nsub">Put the returned code next to the application's code and see at once who fails most. See the block below.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧵</span><div class="lz-nbody"><div class="lz-ntitle">Pass the ID on</div><div class="lz-nsub">When the application calls another service, send the ID along. One command then finds the whole chain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔕</span><div class="lz-nbody"><div class="lz-ntitle">Do not log whole requests</div><div class="lz-nsub">Log the ID, the address, the message. Never passwords, tokens or card numbers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📉</span><div class="lz-nbody"><div class="lz-ntitle">Before and after a release</div><div class="lz-nsub">Count errors per minute around the release. A jump at that very moment is suspect number one.</div></div></div>
</div>
<pre><code class="language-bash">awk '$8 ~ /HTTP/ {print $9, $11}' access.log | sort | uniq -c | sort -rn</code></pre>
<div class="out">  17 200 ust=200
   4 500 ust=500
   1 504 ust=-
   1 502 ust=-</div>
<p>The complete sample site, written by us, no packages needed:</p>
<pre><code class="language-bash">// web-mau.mjs — a tiny shop that breaks on purpose. Local only, no packages.
// node web-mau.mjs app   the application, port 18081, writes app.log
// node web-mau.mjs door  the front door, port 18080, writes access.log and error.log
import http from 'node:http';
import { appendFileSync as ghi } from 'node:fs';
import { randomBytes } from 'node:crypto';

const HANG = { 1: { ten: 'pen', gia: 5000 }, 2: { ten: 'book', gia: 12000 }, 7: { ten: 'ruler' } };

function tinhTien(ma, soLuong) {
  const h = HANG[ma];
  return (h.gia.valueOf() * soLuong).toFixed(0);
}

function app(req, res) {
  const ma = req.url.split('/').pop();
  const dong = { time: new Date().toISOString(), rid: req.headers['x-request-id'], url: req.url };
  const tra = (st, noi) =&gt; { res.writeHead(st, { 'content-type': 'application/json' }); res.end(JSON.stringify(noi) + '&#92;n'); };
  if (ma === 'report') return setTimeout(() =&gt; tra(200, { ok: true }), 3000);
  try {
    tra(200, { total: tinhTien(ma, 2) });
    ghi('app.log', JSON.stringify({ level: 'info', ...dong, msg: 'order ok' }) + '&#92;n');
  } catch (e) {
    ghi('app.log', JSON.stringify({ level: 'error', ...dong, msg: e.message, stack: e.stack }) + '&#92;n');
    tra(500, { error: 'Something went wrong', code: dong.rid });
  }
}

function door(req, res) {
  const rid = randomBytes(4).toString('hex'), t0 = Date.now(), gio = new Date().toLocaleString('sv');
  const xong = (st, ust, than) =&gt; {
    if (!res.headersSent) { res.writeHead(st, { 'x-request-id': rid }); res.end(than); }
    ghi('access.log', &#96;127.0.0.1 - - [&#36;{gio}] "&#36;{req.method} &#36;{req.url} HTTP/1.1" &#36;{st} rid=&#36;{rid} ust=&#36;{ust} rt=&#36;{((Date.now() - t0) / 1000).toFixed(3)}&#92;n&#96;);
  };
  const hong = (st, vi) =&gt; { ghi('error.log', &#96;&#36;{gio} [error] &#36;{vi}, request: "&#36;{req.method} &#36;{req.url}", rid=&#36;{rid}&#92;n&#96;); xong(st, '-', &#96;&#36;{st}&#92;n&#96;); };
  const len = http.request({ port: 18081, host: '127.0.0.1', path: req.url, headers: { 'x-request-id': rid } }, (r) =&gt; {
    let b = ''; r.on('data', (d) =&gt; (b += d)); r.on('end', () =&gt; xong(r.statusCode, r.statusCode, b));
  });
  len.setTimeout(1000, () =&gt; len.destroy(new Error('timeout')));
  len.on('error', (e) =&gt; (e.message === 'timeout' ? hong(504, 'upstream timed out') : hong(502, &#96;connect() failed (&#36;{e.code})&#96;)));
  len.end();
}

const vai = { app: [app, 18081], door: [door, 18080] }[process.argv[2]];
http.createServer(vai[0]).listen(vai[1], '127.0.0.1');</code></pre>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "What is the difference between 500 and 502?"<br><em>Sample:</em> "500 comes from the application: alive, but it hit an error. 502 comes from the front door: it called and got no proper answer. That is why a 502 often has no line in the application's log."<br><em>Follow-up:</em> "And 504?"</li>
  <li><strong>Intermediate:</strong> "A customer reports an error but does not remember when. How do you search?"<br><em>Sample:</em> "I ask for the code on the error page. Without it I filter the access log by page address and 5xx codes, and ask what they were doing to narrow it down."<br><em>Follow-up:</em> "If the system has no request IDs yet, where do you add them?"</li>
  <li><strong>Hard:</strong> "Fifty 504 errors an hour, and the application logs no error. Explain."<br><em>Sample:</em> "The front door loses patience first, while the application finishes and calls it a success. I compare the processing time in its log with the front door's limit, then look for the slow part."<br><em>Follow-up:</em> "Is raising the limit a fix?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th></tr></thead><tbody>
<tr><td>Errors by code</td><td><code>grep -oE '" [0-9]{3} ' access.log | sort | uniq -c</code></td></tr>
<tr><td>Which page fails</td><td><code>grep '" 500 ' access.log | awk '{print $7}' | sort | uniq -c</code></td></tr>
<tr><td>Follow one request ID</td><td><code>grep &lt;id&gt; app.log | jq .</code></td></tr>
<tr><td>Is the application alive</td><td><code>systemctl status …</code>, <code>docker ps</code></td></tr>
<tr><td>What the front door complains about</td><td><code>tail error.log</code></td></tr>
</tbody></table>
<p>Every block with output was run on the sample site; the three blocks about real servers, nginx and the practice were not run word for word.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> Node.js, <code>curl</code>, <code>jq</code>. Copy the sample site into a file <code>web-mau.mjs</code> in a new folder.</p>
<pre><code class="language-bash">mkdir web-mau &amp;&amp; cd web-mau                  # put the file from Going further here
node web-mau.mjs app &amp; node web-mau.mjs door &amp;
for i in 1 2 7 1 2 7; do curl -s localhost:18080/api/order/$i; done
jobs                                         # see the two background jobs
kill %1 %2                                   # stop them when you are done</code></pre>
<ol>
  <li>Run the block above. Take one ID from a failed answer and find it in both log files.</li>
  <li>Go from that ID to a file name and a line number. No peeking at the code first.</li>
  <li>Fix the data of item 7, run again, count the errors once more.</li>
  <li>Stop only the application and call again. Prove with <code>grep</code> that its log knows nothing.</li>
  <li>Write two answers: one for the customer, one for your team.</li>
</ol>
<p><strong>Done when:</strong> starting from a request ID you reach the line of code in under two minutes.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>The page returns 502 and the application's log has no line about it. What is the best explanation?<br>A. The log level is too low<br>B. The request never reached the application<br>C. The browser made it up<br>D. Someone deleted exactly this line from the application's log</li>
  <li>The access log says 23:22:38, the application's log says 16:22:38Z. How far apart are they?<br>A. Seven hours<br>B. One day<br>C. The same second<br>D. It cannot be known, because two files never share a clock</li>
  <li>4 of 21 calls failed, all for item 7. What do you do first?<br>A. Look at what is different about item 7<br>B. Restart the application<br>C. Buy a bigger server<br>D. Close the whole shop until the cause is known for certain</li>
  <li>Which line of a stack trace do you read first?<br>A. The last one<br>B. Any line from a library, because libraries contain most bugs<br>C. The longest one<br>D. The message, then the first line in your own code</li>
  <li>Why save the logs before restarting a container?<br>A. Restarting is forbidden without logs<br>B. Recreating it can remove the only copy<br>C. Logs make the restart faster<br>D. The new container needs the old log in order to start</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Request ID</span><span class="v">the ticket number of one call, present in every log</span></div>
  <div class="kv"><span class="k">Front door (reverse proxy)</span><span class="v">the program that takes requests from outside and passes them to the application, for example nginx</span></div>
  <div class="kv"><span class="k">Upstream</span><span class="v">the application behind the front door</span></div>
  <div class="kv"><span class="k">Stack trace</span><span class="v">the list of functions calling each other when the error happened</span></div>
  <div class="kv"><span class="k">UTC</span><span class="v">the world's reference time; Vietnam is UTC plus 7</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> The front door writes 502 when nobody behind it answers properly.</li>
  <li><strong>C.</strong> Z is UTC. Vietnam is UTC+7.</li>
  <li><strong>A.</strong> The count already points to the data of one item.</li>
  <li><strong>D.</strong> The message says what, your first own line says where.</li>
  <li><strong>B.</strong> Logs kept only inside the container disappear with it.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Five steps: get the ID, the front door's log, who failed, the application's log, the line of code.</li>
  <li>500: read the application's log. 502: check that it is alive. 504: look for what is slow.</li>
  <li>Count before you fix: is everything broken, or one item?</li>
  <li>Search by ID, not by time: two logs may use two time zones.</li>
  <li>Save the log before you restart.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7, DevTools: is it the browser or the server</a>.</p>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_log_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">nginx: log formats</span><span class="lc-sub">how to add fields to the access log</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/container/logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker: docker logs</span><span class="lc-sub">the flags <code>--since</code>, <code>-t</code>, <code>--tail</code></span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">MDN: HTTP status codes</span><span class="lc-sub">the meaning of each 5xx code</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 22 · Bài 22.6 · Công cụ có sẵn trên máy</span>
<h2>Từ lỗi 500 về đúng dòng log</h2>
<p class="lead">Khách nhắn: "Mình đặt hàng bị lỗi." Không ảnh, không giờ, không địa chỉ. Máy chủ của bạn có ba tệp log và vài trăm nghìn dòng. Bài này đi một đường duy nhất: từ câu nói đó tới <strong>đúng một dòng code</strong>, qua năm bước, trên một trang web mẫu mà bọn mình cố tình làm hỏng.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Hỏi khách đúng một câu để khỏi phải mò cả ngày log.</li>
  <li>Phân biệt 500, 502, 504: <strong>ai</strong> hỏng, và nên mở tệp log <strong>nào</strong>.</li>
  <li>Đi theo một mã yêu cầu xuyên qua nhiều tệp log.</li>
  <li>Đọc stack trace để tới đúng tệp, đúng dòng.</li>
  <li>Trả lời "bao nhiêu người bị" bằng con số.</li>
</ul>
</div>
<p>Bài này không dạy lại <code>journalctl</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Bài 10.3</a>) hay cách đọc từng trường log web (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log A đến Z, 10.2</a>). Ở đây chỉ có <strong>đường đi</strong>. Mọi dòng log trong bài do trang mẫu sinh ra trên máy của bọn mình, không phải log máy chủ thật.</p>
<h3>Ba cuốn sổ, ba người ghi</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trình duyệt</span><span class="lz-t">gửi yêu cầu</span><span class="lz-d">thấy: 500</span></div>
  <div class="lz-step"><span class="lz-k">Cửa trước (nginx)</span><span class="lz-t"><code>access.log</code>, <code>error.log</code></span><span class="lz-d">biết: ai gọi, gọi gì, trả mã nào</span></div>
  <div class="lz-step"><span class="lz-k">Ứng dụng</span><span class="lz-t"><code>app.log</code></span><span class="lz-d">biết: <strong>vì sao</strong> hỏng</span></div>
  <div class="lz-step"><span class="lz-k">Cơ sở dữ liệu</span><span class="lz-t">log riêng của nó</span><span class="lz-d">biết: câu truy vấn nào hỏng</span></div>
</div>
<p>Cửa trước biết <strong>có</strong> lỗi. Ứng dụng biết <strong>vì sao</strong>. Muốn nối hai cuốn sổ lại phải có một thứ chung: một <strong>mã yêu cầu</strong>. Cửa trước đẻ ra mã, chuyền vào ứng dụng, và trả luôn cho khách.</p>
<h3>Bước 1: tự làm lại lỗi, lấy mã</h3>
<p>Muốn gõ theo, chép trang mẫu ở mục Nâng cao vào tệp <code>web-mau.mjs</code> trong một thư mục mới, bật cả hai phần và gửi trước hai mươi đơn. Mã và giờ của bạn sẽ khác trong bài.</p>
<pre><code class="language-bash">node web-mau.mjs app &amp; echo $! &gt; app.pid      # giữ số tiến trình để lát nữa dùng
node web-mau.mjs door &amp;
for i in 1 2 7 1 2 1 2 7 1 2 1 2 1 2 7 1 2 1 2 1; do curl -s localhost:18080/api/order/$i; done</code></pre>
<p>Giờ tới đơn của khách:</p>
<pre><code class="language-bash">curl -si localhost:18080/api/order/7</code></pre>
<div class="out">HTTP/1.1 500 Internal Server Error
x-request-id: c1a3624a
Date: Mon, 28 Dec 2026 16:22:38 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"error":"Something went wrong","code":"c1a3624a"}</div>
<p><code>x-request-id</code> là số phiếu của đúng lần gọi này. Trang lỗi cũng nên in nó ra, như ở dòng cuối. Khi khách báo lỗi, câu hỏi duy nhất cần hỏi là: "<strong>Bạn chụp giúp mình cái mã trên trang lỗi được không?</strong>" Không có mã thì hỏi giờ và địa chỉ trang.</p>
<h3>Bước 2: xem sổ của cửa trước</h3>
<pre><code class="language-bash">tail -3 access.log</code></pre>
<div class="out">127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/2 HTTP/1.1" 200 rid=d8b36344 ust=200 rt=0.000
127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/1 HTTP/1.1" 200 rid=4fb85999 ust=200 rt=0.001
127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/7 HTTP/1.1" 500 rid=c1a3624a ust=500 rt=0.001</div>
<p>Đọc dòng cuối từ trái sang: ai gọi, lúc nào, gọi gì, trả <strong>500</strong>, số phiếu, <code>ust=500</code> là mã mà <strong>ứng dụng</strong> trả về, và <code>rt</code> là mất bao lâu. Ở đây ứng dụng tự nhận nó hỏng. Vậy bước tới là sổ của ứng dụng.</p>
<p>Trước khi đi tiếp, đếm:</p>
<pre><code class="language-bash">grep -oE '" [0-9]{3} ' access.log | sort | uniq -c          # bao nhiêu lỗi
grep '" 500 ' access.log | awk '{print $7}' | sort | uniq -c      # lỗi ở địa chỉ nào</code></pre>
<div class="out">  17 " 200 
   4 " 500 
   4 /api/order/7</div>
<p>Con số này đổi hẳn câu chuyện. Không phải "đặt hàng bị lỗi", mà là "<strong>đặt mặt hàng số 7</strong> bị lỗi, lần nào cũng lỗi", còn 17 lần khác vẫn ổn. Bạn đã biết phải tìm cái gì trước khi mở code.</p>
<h3>Bước 3: ai hỏng? Đọc 500, 502, 504</h3>
<table><thead><tr><th>Mã</th><th>Ai nói câu này</th><th>Nghĩa là</th><th>Mở tệp nào</th></tr></thead><tbody>
<tr><td>500</td><td>ứng dụng</td><td>ứng dụng chạy, nhưng vấp lỗi</td><td>log ứng dụng</td></tr>
<tr><td>502</td><td>cửa trước</td><td>gọi vào mà không ai bắt máy, hoặc trả lời vô nghĩa</td><td><code>error.log</code> của cửa trước, rồi xem ứng dụng còn sống không</td></tr>
<tr><td>503</td><td>thường là cửa trước</td><td>đang quá tải hay bảo trì</td><td>cấu hình, giới hạn</td></tr>
<tr><td>504</td><td>cửa trước</td><td>có người bắt máy nhưng trả lời quá lâu</td><td>log ứng dụng, truy vấn chậm</td></tr>
</tbody></table>
<p>Bọn mình tắt ứng dụng rồi gọi lại để thấy một ca 502 thật:</p>
<pre><code class="language-bash">kill $(cat app.pid)      # giả làm ứng dụng chết
curl -si localhost:18080/api/order/1 | head -1
tail -1 access.log
tail -1 error.log
grep -c "$(tail -1 access.log | grep -o 'rid=[0-9a-f]*' | cut -d= -f2)" app.log</code></pre>
<div class="out">HTTP/1.1 502 Bad Gateway
127.0.0.1 - - [2026-12-28 23:22:38] "GET /api/order/1 HTTP/1.1" 502 rid=37e836c1 ust=- rt=0.001
2026-12-28 23:22:38 [error] connect() failed (ECONNREFUSED), request: "GET /api/order/1", rid=37e836c1
0</div>
<p>Đọc con số <strong>0</strong> ở dòng cuối: log ứng dụng không có gì về lần gọi này, và <strong>không bao giờ có</strong>. Yêu cầu chưa hề tới nơi. Người không biết điều này có thể ngồi lục log ứng dụng cả buổi sáng.</p>
<p>Còn đây là ca 504, một trang báo cáo mất ba giây trong khi cửa trước chỉ chờ một giây:</p>
<pre><code class="language-bash">node web-mau.mjs app &amp; echo $! &gt; app.pid; sleep 1      # bật lại ứng dụng trước đã
curl -si localhost:18080/api/report | head -1
tail -1 access.log</code></pre>
<div class="out">HTTP/1.1 504 Gateway Timeout
127.0.0.1 - - [2026-12-28 23:22:39] "GET /api/report HTTP/1.1" 504 rid=ab5cb3aa ust=- rt=1.003</div>
<p><code>rt=1.003</code> gần như đúng bằng giới hạn chờ. Nhiều dòng 504 cùng một con số <code>rt</code> tròn trịa là dấu hiệu của <strong>hết giờ</strong>, không phải của sự cố ngẫu nhiên.</p>
<h3>Bước 4: theo mã vào sổ của ứng dụng</h3>
<pre><code class="language-bash">rid=$(grep '" 500 ' access.log | tail -1 | grep -o 'rid=[0-9a-f]*' | cut -d= -f2)      # mã khách gửi cho bạn
grep "$rid" app.log | jq -r '.time, .msg, (.stack | split("&#92;n")[1:3][])'</code></pre>
<div class="out">2026-12-28T16:22:38.762Z
Cannot read properties of undefined (reading 'valueOf')
    at tinhTien (file:///Users/an/web/web-mau.mjs:12:17)
    at Server.app (file:///Users/an/web/web-mau.mjs:21:23)</div>
<p>Ba thứ cần đọc, theo thứ tự:</p>
<ol>
  <li><strong>Câu lỗi</strong>: <code>Cannot read properties of undefined (reading 'valueOf')</code>. Có thứ gì đó không tồn tại mà code cứ dùng.</li>
  <li><strong>Dòng <code>at</code> đầu tiên thuộc về code của bạn</strong>: hàm <code>tinhTien</code>, tệp <code>web-mau.mjs</code>, dòng <strong>12</strong>. Các dòng <code>at</code> bên dưới cho biết ai gọi tới nó.</li>
  <li><strong>Giờ</strong>: <code>16:22:38Z</code>. Sổ của cửa trước ghi <code>23:22:38</code>.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai cuốn sổ, hai múi giờ.</strong> Chữ <code>Z</code> nghĩa là giờ UTC, chậm hơn giờ Việt Nam 7 tiếng. Hai dòng trên là <strong>cùng một giây</strong>. Tìm log ứng dụng theo giờ trên đồng hồ treo tường thì bạn sẽ thấy "không có lỗi nào cả". Đây là lý do nên tìm theo mã, không theo giờ.</p></div>
<h3>Bước 5: mở đúng dòng code</h3>
<pre><code class="language-bash">sed -n '10,13p' web-mau.mjs</code></pre>
<div class="out">function tinhTien(ma, soLuong) {
  const h = HANG[ma];
  return (h.gia.valueOf() * soLuong).toFixed(0);
}</div>
<p>Dòng 12 lấy <code>h.gia</code>. Mặt hàng số 7 trong dữ liệu có tên mà <strong>không có giá</strong>. Ghép lại thành một câu: "Mặt hàng số 7 thiếu giá, nên mọi đơn có nó đều hỏng từ khi nó được thêm vào."</p>
<p>Để ý có hai việc phải sửa: điền giá cho mặt hàng, <strong>và</strong> làm cho code báo "mặt hàng này chưa có giá" thay vì ngã. Chỉ sửa một việc thì tháng sau gặp lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy lỗi là khởi động lại ứng dụng.</strong> Khởi động lại chữa được 502 vì ứng dụng chết. Với ca 500 này nó không đổi gì: dữ liệu vẫn thiếu giá. Tệ hơn, nếu log chỉ nằm trong container thì tạo lại container là <strong>mất luôn bằng chứng</strong>. Lưu log trước, khởi động lại sau.</p></div>
<h3>Trên máy chủ thật thì đọc log ở đâu</h3>
<p>Đường đi giống hệt, chỉ khác chỗ để sổ (khối này chưa chạy, vì bọn mình không đụng máy chủ thật để soạn bài):</p>
<pre><code class="language-bash">journalctl -u ung-dung --since '10 min ago' | grep &lt;mã&gt;       # chạy bằng systemd
docker logs --since 10m -t &lt;container&gt; 2&gt;&amp;1 | grep &lt;mã&gt;        # chạy trong container
sudo grep &lt;mã&gt; /var/log/nginx/access.log                       # cửa trước là nginx
sudo tail -n 50 /var/log/nginx/error.log</code></pre>
<p><code>docker logs</code> lấy những gì ứng dụng in ra màn hình. <code>2&gt;&amp;1</code> là để <code>grep</code> thấy cả dòng lỗi. Nginx không tự ghi mã yêu cầu, phải thêm định dạng (theo tài liệu nginx, chưa chạy):</p>
<pre><code class="language-text">log_format co_ma '$remote_addr [$time_iso8601] "$request" $status '
                 'rid=$request_id ust=$upstream_status rt=$request_time';
access_log /var/log/nginx/access.log co_ma;
proxy_set_header X-Request-ID $request_id;      # chuyền mã vào ứng dụng</code></pre>
<h3>Nói gì với người nhờ</h3>
<p>Với khách: "Mình tìm ra rồi: đơn có cây thước bị lỗi do bên mình thiếu giá. Các mặt hàng khác đặt bình thường. Khoảng một tiếng nữa sửa xong, mình nhắn lại." Với đồng đội: "500 ở <code>/api/order/7</code>, 4 trên 4 lần, <code>web-mau.mjs:12</code>, thiếu <code>gia</code>. Mã mẫu đính kèm." Hai người cần hai câu khác nhau.</p>
<h3>Khi nào dừng và gọi thêm người</h3>
<ul>
  <li>Lỗi tăng từng phút: báo ngay, quay lại bản trước, tìm nguyên nhân sau.</li>
  <li>Log có mật khẩu, thẻ, dữ liệu khách: dừng việc chép log ra ngoài và báo người phụ trách.</li>
  <li>Dấu vết giống tấn công: đừng dọn dẹp, giữ nguyên log (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-9-tan-cong-web">Log A đến Z, 10.9</a>).</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🧮</span><div class="lz-nbody"><div class="lz-ntitle">Xếp loại một lượt</div><div class="lz-nsub">Ghép mã trả về với mã của ứng dụng để thấy ngay ai hỏng nhiều nhất. Xem khối bên dưới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧵</span><div class="lz-nbody"><div class="lz-ntitle">Truyền mã đi tiếp</div><div class="lz-nsub">Ứng dụng gọi dịch vụ khác thì gửi kèm mã. Cả chuỗi tìm được bằng một lệnh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔕</span><div class="lz-nbody"><div class="lz-ntitle">Đừng ghi cả yêu cầu</div><div class="lz-nsub">Ghi mã, địa chỉ, câu lỗi. Không ghi mật khẩu, token, số thẻ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📉</span><div class="lz-nbody"><div class="lz-ntitle">Trước và sau bản mới</div><div class="lz-nsub">Đếm lỗi mỗi phút quanh giờ đưa bản mới lên. Nhảy lên đúng lúc đó là nghi phạm số một.</div></div></div>
</div>
<pre><code class="language-bash">awk '$8 ~ /HTTP/ {print $9, $11}' access.log | sort | uniq -c | sort -rn</code></pre>
<div class="out">  17 200 ust=200
   4 500 ust=500
   1 504 ust=-
   1 502 ust=-</div>
<p>Trang mẫu đầy đủ, tự viết, không cần cài gói nào:</p>
<pre><code class="language-bash">// web-mau.mjs — a tiny shop that breaks on purpose. Local only, no packages.
// node web-mau.mjs app   the application, port 18081, writes app.log
// node web-mau.mjs door  the front door, port 18080, writes access.log and error.log
import http from 'node:http';
import { appendFileSync as ghi } from 'node:fs';
import { randomBytes } from 'node:crypto';

const HANG = { 1: { ten: 'pen', gia: 5000 }, 2: { ten: 'book', gia: 12000 }, 7: { ten: 'ruler' } };

function tinhTien(ma, soLuong) {
  const h = HANG[ma];
  return (h.gia.valueOf() * soLuong).toFixed(0);
}

function app(req, res) {
  const ma = req.url.split('/').pop();
  const dong = { time: new Date().toISOString(), rid: req.headers['x-request-id'], url: req.url };
  const tra = (st, noi) =&gt; { res.writeHead(st, { 'content-type': 'application/json' }); res.end(JSON.stringify(noi) + '&#92;n'); };
  if (ma === 'report') return setTimeout(() =&gt; tra(200, { ok: true }), 3000);
  try {
    tra(200, { total: tinhTien(ma, 2) });
    ghi('app.log', JSON.stringify({ level: 'info', ...dong, msg: 'order ok' }) + '&#92;n');
  } catch (e) {
    ghi('app.log', JSON.stringify({ level: 'error', ...dong, msg: e.message, stack: e.stack }) + '&#92;n');
    tra(500, { error: 'Something went wrong', code: dong.rid });
  }
}

function door(req, res) {
  const rid = randomBytes(4).toString('hex'), t0 = Date.now(), gio = new Date().toLocaleString('sv');
  const xong = (st, ust, than) =&gt; {
    if (!res.headersSent) { res.writeHead(st, { 'x-request-id': rid }); res.end(than); }
    ghi('access.log', &#96;127.0.0.1 - - [&#36;{gio}] "&#36;{req.method} &#36;{req.url} HTTP/1.1" &#36;{st} rid=&#36;{rid} ust=&#36;{ust} rt=&#36;{((Date.now() - t0) / 1000).toFixed(3)}&#92;n&#96;);
  };
  const hong = (st, vi) =&gt; { ghi('error.log', &#96;&#36;{gio} [error] &#36;{vi}, request: "&#36;{req.method} &#36;{req.url}", rid=&#36;{rid}&#92;n&#96;); xong(st, '-', &#96;&#36;{st}&#92;n&#96;); };
  const len = http.request({ port: 18081, host: '127.0.0.1', path: req.url, headers: { 'x-request-id': rid } }, (r) =&gt; {
    let b = ''; r.on('data', (d) =&gt; (b += d)); r.on('end', () =&gt; xong(r.statusCode, r.statusCode, b));
  });
  len.setTimeout(1000, () =&gt; len.destroy(new Error('timeout')));
  len.on('error', (e) =&gt; (e.message === 'timeout' ? hong(504, 'upstream timed out') : hong(502, &#96;connect() failed (&#36;{e.code})&#96;)));
  len.end();
}

const vai = { app: [app, 18081], door: [door, 18080] }[process.argv[2]];
http.createServer(vai[0]).listen(vai[1], '127.0.0.1');</code></pre>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Khác nhau giữa 500 và 502?"<br><em>Mẫu:</em> "500 do ứng dụng trả: nó sống nhưng vấp lỗi. 502 do cửa trước trả: nó gọi mà ứng dụng không trả lời tử tế. Vì thế 502 thường không có dòng nào trong log ứng dụng."<br><em>Đào sâu:</em> "Còn 504 thì sao?"</li>
  <li><strong>Trung bình:</strong> "Khách báo lỗi mà không nhớ giờ. Em tìm thế nào?"<br><em>Mẫu:</em> "Xin mã trên trang lỗi. Không có thì em lọc access log theo địa chỉ trang và mã 5xx, rồi hỏi khách làm gì để thu hẹp."<br><em>Đào sâu:</em> "Nếu hệ thống chưa có mã yêu cầu, em thêm vào từ đâu?"</li>
  <li><strong>Khó:</strong> "Có 50 lỗi 504 mỗi giờ, ứng dụng không ghi lỗi nào. Giải thích?"<br><em>Mẫu:</em> "Cửa trước hết kiên nhẫn trước, còn ứng dụng vẫn chạy xong và cho là thành công. Em so thời gian xử lý trong log ứng dụng với giới hạn chờ của cửa trước, rồi tìm phần chậm."<br><em>Đào sâu:</em> "Tăng giới hạn chờ có phải là cách sửa không?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th></tr></thead><tbody>
<tr><td>Đếm lỗi theo mã</td><td><code>grep -oE '" [0-9]{3} ' access.log | sort | uniq -c</code></td></tr>
<tr><td>Trang nào hỏng</td><td><code>grep '" 500 ' access.log | awk '{print $7}' | sort | uniq -c</code></td></tr>
<tr><td>Theo một mã yêu cầu</td><td><code>grep &lt;mã&gt; app.log | jq .</code></td></tr>
<tr><td>Ứng dụng còn sống không</td><td><code>systemctl status …</code>, <code>docker ps</code></td></tr>
<tr><td>Cửa trước than gì</td><td><code>tail error.log</code></td></tr>
</tbody></table>
<p>Mọi khối có kết quả đều chạy thật trên trang mẫu; ba khối về máy chủ thật, nginx và phần thực hành chưa chạy nguyên văn.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> Node.js, <code>curl</code>, <code>jq</code>. Chép trang mẫu vào tệp <code>web-mau.mjs</code> trong một thư mục mới.</p>
<pre><code class="language-bash">mkdir web-mau &amp;&amp; cd web-mau                  # chép tệp ở mục Nâng cao vào đây
node web-mau.mjs app &amp; node web-mau.mjs door &amp;
for i in 1 2 7 1 2 7; do curl -s localhost:18080/api/order/$i; done
jobs                                         # xem hai việc nền
kill %1 %2                                   # làm xong thì dừng</code></pre>
<ol>
  <li>Chạy khối trên. Lấy một mã từ câu trả lời lỗi và tìm nó trong cả hai tệp log.</li>
  <li>Đi từ mã đó tới tên tệp và số dòng. Không được mở code trước.</li>
  <li>Sửa dữ liệu cho mặt hàng 7, chạy lại, đếm lỗi lần nữa.</li>
  <li>Dừng riêng ứng dụng, gọi lại. Chứng minh bằng <code>grep</code> rằng log ứng dụng không biết gì.</li>
  <li>Viết hai câu trả lời: một cho khách, một cho đồng đội.</li>
</ol>
<p><strong>Đạt khi:</strong> từ một mã yêu cầu, bạn tới được dòng code trong dưới hai phút.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Trang trả 502 và log ứng dụng không có dòng nào. Giải thích hợp lý nhất?<br>A. Mức log đặt quá thấp<br>B. Yêu cầu chưa hề tới ứng dụng<br>C. Trình duyệt tự bịa ra<br>D. Có người xoá đúng dòng đó trong log ứng dụng</li>
  <li>Access log ghi 23:22:38, log ứng dụng ghi 16:22:38Z. Cách nhau bao lâu (giờ Việt Nam)?<br>A. Bảy tiếng<br>B. Một ngày<br>C. Cùng một giây<br>D. Không biết được, vì hai tệp không bao giờ chung đồng hồ</li>
  <li>4 trên 21 lần gọi bị lỗi, đều là mặt hàng 7. Làm gì trước?<br>A. Xem mặt hàng 7 khác gì các mặt hàng kia<br>B. Khởi động lại ứng dụng<br>C. Thuê máy chủ lớn hơn<br>D. Đóng cả cửa hàng tới khi biết chắc nguyên nhân</li>
  <li>Đọc dòng nào của stack trace trước?<br>A. Dòng cuối cùng<br>B. Dòng nào thuộc thư viện, vì thư viện nhiều lỗi nhất<br>C. Dòng dài nhất<br>D. Câu lỗi, rồi dòng đầu tiên thuộc code của bạn</li>
  <li>Vì sao lưu log trước khi khởi động lại container?<br>A. Không có log thì không được khởi động lại<br>B. Tạo lại container có thể mất bản duy nhất<br>C. Có log thì khởi động lại nhanh hơn<br>D. Container mới cần log cũ mới chạy được</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mã yêu cầu (request ID)</span><span class="v">số phiếu gắn với một lần gọi, có mặt trong mọi cuốn log</span></div>
  <div class="kv"><span class="k">Cửa trước (reverse proxy)</span><span class="v">chương trình nhận yêu cầu từ ngoài rồi chuyển vào ứng dụng, ví dụ nginx</span></div>
  <div class="kv"><span class="k">Upstream</span><span class="v">ứng dụng đứng sau cửa trước</span></div>
  <div class="kv"><span class="k">Stack trace</span><span class="v">danh sách hàm đang gọi nhau lúc lỗi xảy ra</span></div>
  <div class="kv"><span class="k">UTC</span><span class="v">giờ gốc của thế giới; giờ Việt Nam là UTC cộng 7</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Cửa trước ghi 502 khi phía sau không ai trả lời tử tế.</li>
  <li><strong>C.</strong> Z là UTC. Việt Nam là UTC+7.</li>
  <li><strong>A.</strong> Con số đã chỉ thẳng vào dữ liệu của một mặt hàng.</li>
  <li><strong>D.</strong> Câu lỗi nói chuyện gì, dòng đầu tiên của bạn nói ở đâu.</li>
  <li><strong>B.</strong> Log chỉ nằm trong container thì mất cùng container.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Năm bước: lấy mã, sổ cửa trước, ai hỏng, sổ ứng dụng, dòng code.</li>
  <li>500 thì đọc log ứng dụng. 502 thì xem ứng dụng còn sống không. 504 thì tìm chỗ chậm.</li>
  <li>Đếm trước khi sửa: hỏng tất cả hay chỉ một mặt hàng?</li>
  <li>Tìm theo mã, đừng tìm theo giờ: hai cuốn sổ có thể khác múi giờ.</li>
  <li>Lưu log trước khi khởi động lại.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-22-7-devtools">22.7, DevTools: lỗi nằm ở trình duyệt hay ở máy chủ</a>.</p>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_log_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">nginx: định dạng log</span><span class="lc-sub">cách thêm trường vào access log</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/container/logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker: docker logs</span><span class="lc-sub">các cờ <code>--since</code>, <code>-t</code>, <code>--tail</code></span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">MDN: mã trạng thái HTTP</span><span class="lc-sub">nghĩa của từng mã 5xx</span></span>
</a>
</div>
`,
};
