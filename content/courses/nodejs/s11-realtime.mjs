/**
 * Node.js — Chương 11: Realtime (WebSocket & Socket.IO).
 * Mọi output là đo thật: Node v22.21.0, ws 8.19.0, socket.io 4.8.3 + socket.io-client,
 * @socket.io/redis-adapter 8.3.0 + ioredis (Redis 7 trong Docker), express 5.2.1.
 * Cấu hình production lấy từ src/socket/messaging.socket.ts của chính cuongthai.com.
 */
import G111 from './giang/node-11-1.mjs';

import G112 from './giang/node-11-2.mjs';
import G113 from './giang/node-11-3.mjs';
import G114 from './giang/node-11-4.mjs';
const REF = '?ref=%2Fcourses%2Fnodejs%2Flearn&reflabel=Node.js';

export default {
  title: 'Chapter 11 — Realtime with WebSocket and Socket.IO|||Chương 11 — Realtime với WebSocket và Socket.IO',
  description: 'Vì sao hỏi liên tục là cách đắt nhất để biết tin mới, WebSocket thật sự tốn bao nhiêu, Socket.IO mua gì bằng bộ nhớ, xác thực một lần nhưng phân quyền mọi lần, và chuyện gì xảy ra khi bạn chạy hai tiến trình.',
  lessons: [
    /* ─────────────────────────── 11.1 ─────────────────────────── */
    {
      title: '11.1 — From asking repeatedly to being told: WebSocket|||11.1 — Từ hỏi đi hỏi lại tới được báo: WebSocket',
      slug: 'nodejs-11-1-websocket-co-ban',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-11-1-websocket-co-ban.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-11-1-websocket-co-ban.jpg',
        scenario: 'websocket',
        durationSeconds: 7,
        caption: { en: "The upgrade handshake, then messages both ways", vi: "Bắt tay nâng cấp, rồi tin nhắn đi hai chiều" },
      },
      type: 'VIDEO',
      description: 'Bắt tay Upgrade in ra nguyên văn, và phép đo trả lời câu hỏi "polling đắt tới mức nào": 799 byte cho mỗi lần hỏi mà câu trả lời là KHÔNG.',
      content: `${G111}

<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1</span>
<h2>From asking repeatedly to being told: WebSocket</h2>
<p class="lead">Every request so far in this course has been the client's idea. The browser asks, the server answers, the connection closes. That model has carried us through ten chapters and it breaks on exactly one requirement: <em>the server knows something first</em>. A message arrives, a friend comes online, a background job finishes. HTTP has no way to say so, so for twenty years we faked it by asking again and again. This lesson measures what that fake costs and what replaces it.</p>

<h3>Three ways to learn about something you did not ask for</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-t">Polling</span><span class="lz-d">"anything new?" every N seconds. Simple, works everywhere, and pays full HTTP price for an answer that is almost always "no"</span></div>
  <div class="lz-step"><span class="lz-t">SSE (Server-Sent Events)</span><span class="lz-d">one long-lived HTTP response the server keeps writing into. One-way (server → client), plain HTTP, auto-reconnects. Perfect for notifications and progress bars</span></div>
  <div class="lz-step"><span class="lz-t">WebSocket</span><span class="lz-d">one TCP connection, both directions, tiny frames. The right answer when the client also talks back: chat, typing indicators, collaborative editing, games</span></div>
</div>
<p>Pick the weakest one that solves the problem. A "new post" banner does not need a bidirectional socket; a chat does.</p>

<h3>The handshake, printed byte for byte</h3>
<p>A WebSocket connection begins life as an ordinary HTTP GET. This is a real request captured by a raw <code>http</code> server:</p>
<div class="out">--- REQUEST BẮT TAY (client → server) ---
GET /socket HTTP/1.1
sec-websocket-version: 13
sec-websocket-key: O67OtnHy8iWBoa5aPG0r2w==
connection: Upgrade
upgrade: websocket
sec-websocket-extensions: permessage-deflate; client_max_window_bits
host: 127.0.0.1:4300

--- PHẢN HỒI BẮT TAY (server → client) ---
HTTP/1.1 101 Switching Protocols
upgrade: websocket
connection: Upgrade
sec-websocket-accept: Upm+pYUvMCSMenoyLWVjZht5jas=</div>
<p>Three consequences of that shape, and each one is a support ticket later. It is <strong>HTTP on the way in</strong>, so cookies, TLS, and your reverse proxy all apply — which is why authentication can reuse the same cookie as REST (lesson 11.3). It ends in <strong>101 Switching Protocols</strong>, so after that line the socket is no longer speaking HTTP; a proxy that does not understand <code>Upgrade</code> will hang or 400. And <code>sec-websocket-accept</code> is derived from the client's key with a fixed algorithm — it proves the peer really is a WebSocket server, not a cache replaying an old response.</p>
<p>Once open, a round trip is essentially free:</p>
<div class="out">RTT một vòng qua WS đã mở: 0,885ms</div>

<h3>Measurement 1 — what polling actually costs</h3>
<p>Twenty polls of a realistic endpoint — an authenticated <code>GET /api/v1/messages/unread</code> with a JWT cookie, a browser <code>User-Agent</code> and <code>Accept-Language</code>, over a <strong>keep-alive</strong> connection so we are being generous — where every answer is <code>{"unread":0,"messages":[]}</code>. Bytes counted at the TCP socket:</p>
<div class="out">A) POLLING — 20 lần hỏi "có tin mới không?" (đáp án: KHÔNG), keep-alive:
   client → server: 10.280 byte | server → client: 5.700 byte | tổng 15.980 byte
   trung bình mỗi lần: 799 byte</div>
<p>799 bytes to be told nothing happened. The response body is 47 bytes; the rest is headers — the cookie alone is ~250 bytes and it rides along on <em>every single poll</em>. And that is the best case: without keep-alive, add a TCP handshake and a TLS handshake per poll.</p>

<h3>Measurement 2 — the same information over a socket</h3>
<p>One handshake, then twenty <strong>real</strong> messages pushed down (not twenty "nothing happened"s):</p>
<div class="out">B) WEBSOCKET — bắt tay 1 lần rồi đẩy 20 tin THẬT xuống:
   client → server: 591 byte | server → client: 1.491 byte | tổng 2.082 byte
   payload gốc mỗi tin: 66 byte</div>
<p>Twenty deliveries for 2,082 bytes, handshake included — a WebSocket frame carrying 66 bytes of JSON costs about 68–72 bytes on the wire, because the frame header is 2–6 bytes and there are no headers, no cookies, no URL. Compare like for like: polling spent 15,980 bytes to deliver <em>zero</em> messages; the socket spent 2,082 to deliver twenty.</p>

<h3>Measurement 3 — multiply by your user count</h3>
<p>The per-request numbers look small until you put a real audience behind them. Ten thousand people with the tab open, polling every 3 seconds, for one hour:</p>
<div class="out">C) Quy đổi 1 GIỜ, 10.000 người dùng đang mở tab:
   polling 3 giây/lần: 8,93 GB, 12.000.000 request
   websocket rỗi     : chỉ bắt tay + ping/pong định kỳ, 0 request/giây</div>
<p>Twelve million requests an hour, 8.93GB of traffic, to transmit nothing. Each of those requests also runs your auth middleware, hits the database for the session, and occupies an event-loop tick. This is the number that turns "realtime is complicated" into "polling is unaffordable" — and note it gets <em>worse</em> as you shorten the interval, which is exactly what people do when they want it to feel faster.</p>

<div class="callout">
<p>Polling is not always wrong. If an event happens once an hour and a minute of latency is fine, a one-minute poll is 60 requests an hour per user and needs no new infrastructure. The trap is using a 2-second poll to imitate realtime — that is where you pay socket-level cost for polling-level latency.</p>
</div>

<h3>The smallest useful server</h3>
<pre><code class="language-javascript"><span class="tok-kw">import</span> { WebSocketServer } <span class="tok-kw">from</span> <span class="tok-str">'ws'</span>;
<span class="tok-kw">const</span> server = http.createServer(app);        <span class="tok-cmt">// the SAME HTTP server as Express</span>
<span class="tok-kw">const</span> wss = <span class="tok-kw">new</span> WebSocketServer({ server });

wss.on(<span class="tok-str">'connection'</span>, (ws, req) =&gt; {
  ws.on(<span class="tok-str">'message'</span>, (data) =&gt; {
    <span class="tok-cmt">// data is a Buffer — NOT an object. You choose the format yourself.</span>
    <span class="tok-kw">const</span> msg = JSON.parse(data.toString());
    ws.send(JSON.stringify({ echo: msg }));
  });
  ws.on(<span class="tok-str">'close'</span>, () =&gt; { <span class="tok-cmt">/* cleanup */</span> });
});
server.listen(<span class="tok-num">3001</span>);</code></pre>
<p>Note it shares the HTTP server. One port, one TLS certificate, one reverse-proxy rule. The upgrade only happens for requests carrying the <code>Upgrade</code> header; everything else is still Express.</p>

<div class="pitfall">
<p><strong>Five things that bite on day one.</strong> (1) <strong>The reverse proxy</strong>: nginx needs <code>proxy_http_version 1.1</code> plus <code>proxy_set_header Upgrade $http_upgrade;</code> and <code>Connection "upgrade"</code>, or the handshake never gets its <code>101</code> — while your local dev works fine. Measured behind nginx 1.27 without those lines: Socket.IO answers <code>400 {"code":3,"message":"Bad request"}</code>, and a raw <code>ws</code> server attached to Express receives a plain GET, so the client gets Express's own <code>200</code> (or a <code>404</code>) instead of <code>101</code>. (2) Sending an object instead of a string: the <code>ws</code> library's <code>ws.send(obj)</code> throws a <code>TypeError</code> at once, but the browser-standard <code>WebSocket.send(obj)</code> (also built into Node 22) silently transmits the string <code>"[object Object]"</code> — always <code>JSON.stringify</code> first. (3) An idle proxy timeout (nginx default <code>proxy_read_timeout 60s</code>) kills a quiet socket; heartbeats are what keep it alive (lesson 11.3). (4) There is no built-in reconnect in raw <code>ws</code> — a laptop that sleeps comes back with a dead socket and no events. (5) A WebSocket does not send cookies on <em>frames</em>, only on the handshake, so authorization state must be captured at connect time.</p>
</div>

<div class="note-ct">
<p><strong>How cuongthai.com does it.</strong> The socket layer lives in <code>src/socket/messaging.socket.ts</code> and attaches to the same HTTP server Express uses: <code>const server = http.createServer(app)</code> in <code>src/index.ts</code>, then <code>initSocketServer(server)</code>. It is Socket.IO rather than raw <code>ws</code> — the next lesson measures what that choice costs — configured with <code>transports: ['websocket', 'polling']</code>, keeping the long-poll fallback on purpose: the comment in the code says WebSocket-only "would break users behind corporate proxies that strip the upgrade header". The events it carries are the ordinary product surface: <code>thread:new-message</code>, <code>thread:read</code>, <code>presence:update</code>, <code>social:notification</code>, <code>post:reacted</code>, and a deliberately tiny <code>feed:has-new</code> that carries only a count — the client then calls REST to fetch the actual posts, so the socket payload stays small no matter how big the feed is.</p>
</div>

<h3>What to take away</h3>
<p>WebSocket is not "faster HTTP" — it is a different question. Polling asks; a socket is told. The handshake is HTTP so everything you know about cookies and proxies still applies, and after 101 the per-message cost drops to almost nothing. Use SSE when the traffic is one-way, and keep polling for anything that genuinely changes once an hour.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-936" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 936 — WebSockets &amp; Realtime Fundamentals</span><span class="lc-sub">10 exercises: the handshake, message frames, and the life of a connection.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-614" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 614 — WebSocket and Real-Time Communication</span><span class="lc-sub">10 exercises: WebSocket inside a real Express API.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-10-3-realtime" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Same flow in API Design — lesson 10.4: Polling, SSE or WebSocket — choosing the contract</span><span class="lc-sub">Same: four ways to get an event to a screen, and "pick the weakest that works". API Design measured the delay and the idle cost on one LabFlow flow (polling every 2 s: 1.1 s late on average; 100 idle clients × 30 s: 1,500 requests) plus SSE resume with Last-Event-ID. This lesson measures the bytes: 839 B per empty poll, 71 B per pushed message, and the handshake byte by byte.</span></span>
  <span class="lc-cta">OPEN API DESIGN LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-2-1-overhead" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Socket.IO — lesson 2.1: Where the overhead really is</span><span class="lc-sub">Same conclusion from the other side: at the Socket.IO layer polling and websocket carry the same payload; the real cost lives one layer below. That layer is what this lesson counts at the TCP socket — HTTP headers and the cookie on every poll versus a 2-byte frame header.</span></span>
  <span class="lc-cta">OPEN SOCKET.IO LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Print the HTTP Upgrade handshake byte for byte (the request and the 101 response) and identify the Upgrade/Connection headers.</li>
<li>Measure polling cost: hit an endpoint every second for a minute and sum the bytes, most of them answering "nothing new".</li>
<li>Build the smallest useful WebSocket server with <code>ws</code> and push a message to a connected client without it asking.</li>
</ol>
<p><strong>Done when:</strong> you read the 101 handshake, measured polling overhead, and pushed a server-initiated message over a socket.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">WebSocket</span><span class="v">A persistent two-way connection over one TCP socket.</span></div>
  <div class="kv"><span class="k">Upgrade handshake</span><span class="v">The HTTP request that switches a connection to WebSocket (101).</span></div>
  <div class="kv"><span class="k">Polling</span><span class="v">Repeatedly asking the server for updates.</span></div>
  <div class="kv"><span class="k">Server push</span><span class="v">The server sending data without a request.</span></div>
  <div class="kv"><span class="k">ws</span><span class="v">A minimal WebSocket library for Node.</span></div>
  <div class="kv"><span class="k">101 Switching Protocols</span><span class="v">The status that confirms the upgrade.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>WebSocket upgrades one HTTP connection into a persistent two-way channel.</li><li>Polling wastes bytes repeatedly asking when the usual answer is "nothing new".</li><li>A socket lets the server push updates the instant they happen.</li><li>The cost difference multiplies by your user count.</li></ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1</span>
<h2>Từ hỏi đi hỏi lại tới được báo: WebSocket</h2>
<p class="lead">Mọi request từ đầu khoá tới giờ đều là ý của client. Trình duyệt hỏi, máy chủ trả lời, kết nối đóng. Mô hình đó cõng chúng ta qua mười chương và gãy ở đúng một yêu cầu: <em>máy chủ biết trước một chuyện gì đó</em>. Một tin nhắn tới, một người bạn vừa online, một tác vụ nền vừa xong. HTTP không có cách nào nói ra, nên suốt hai mươi năm chúng ta giả vờ bằng cách hỏi đi hỏi lại. Bài này đo xem trò giả vờ đó tốn bao nhiêu và thứ gì thay thế nó.</p>

<h3>Ba cách để biết một chuyện mà bạn không hỏi</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-t">Polling (hỏi liên tục)</span><span class="lz-d">"có gì mới không?" mỗi N giây. Đơn giản, chạy ở đâu cũng được, và trả nguyên giá HTTP cho một câu trả lời gần như luôn là "không"</span></div>
  <div class="lz-step"><span class="lz-t">SSE (Server-Sent Events)</span><span class="lz-d">một phản hồi HTTP sống lâu mà máy chủ cứ ghi thêm vào. Một chiều (server → client), thuần HTTP, tự kết nối lại. Hoàn hảo cho thông báo và thanh tiến trình</span></div>
  <div class="lz-step"><span class="lz-t">WebSocket</span><span class="lz-d">một kết nối TCP, hai chiều, khung tin bé xíu. Câu trả lời đúng khi client cũng cần nói lại: chat, báo "đang nhập", soạn thảo cùng nhau, game</span></div>
</div>
<p>Hãy chọn thứ YẾU NHẤT mà vẫn giải quyết được bài toán. Một banner "có bài mới" không cần socket hai chiều; một khung chat thì cần.</p>

<h3>Cái bắt tay, in ra từng byte</h3>
<p>Một kết nối WebSocket bắt đầu đời mình như một request HTTP GET bình thường. Đây là request THẬT bắt được bằng một server <code>http</code> thô:</p>
<div class="out">--- REQUEST BẮT TAY (client → server) ---
GET /socket HTTP/1.1
sec-websocket-version: 13
sec-websocket-key: O67OtnHy8iWBoa5aPG0r2w==
connection: Upgrade
upgrade: websocket
sec-websocket-extensions: permessage-deflate; client_max_window_bits
host: 127.0.0.1:4300

--- PHẢN HỒI BẮT TAY (server → client) ---
HTTP/1.1 101 Switching Protocols
upgrade: websocket
connection: Upgrade
sec-websocket-accept: Upm+pYUvMCSMenoyLWVjZht5jas=</div>
<p>Ba hệ quả của cái hình dạng đó, và mỗi cái đều là một phiếu hỗ trợ về sau. Lúc đi vào nó <strong>vẫn là HTTP</strong>, nên cookie, TLS và reverse proxy của bạn đều có hiệu lực — đó là lý do phần xác thực dùng lại được đúng cái cookie của REST (bài 11.3). Nó kết thúc bằng <strong>101 Switching Protocols</strong>, nên sau dòng đó socket không còn nói HTTP nữa; một proxy không hiểu <code>Upgrade</code> sẽ làm nó treo hoặc trả 400. Và <code>sec-websocket-accept</code> được suy ra từ khoá của client bằng một thuật toán cố định — nó chứng minh đầu bên kia đúng là một máy chủ WebSocket, không phải một tầng cache đang phát lại phản hồi cũ.</p>
<p>Khi đã mở rồi, một vòng đi-về gần như miễn phí:</p>
<div class="out">RTT một vòng qua WS đã mở: 0,885ms</div>

<h3>Phép đo 1 — polling thật ra tốn bao nhiêu</h3>
<p>Hai mươi lần hỏi một endpoint thực tế — <code>GET /api/v1/messages/unread</code> có xác thực, kèm cookie JWT, <code>User-Agent</code> của trình duyệt và <code>Accept-Language</code>, đi trên kết nối <strong>keep-alive</strong> cho rộng lượng — mà mọi câu trả lời đều là <code>{"unread":0,"messages":[]}</code>. Byte đếm ở tầng socket TCP:</p>
<div class="out">A) POLLING — 20 lần hỏi "có tin mới không?" (đáp án: KHÔNG), keep-alive:
   client → server: 10.280 byte | server → client: 5.700 byte | tổng 15.980 byte
   trung bình mỗi lần: 799 byte</div>
<p>799 byte để được báo rằng không có gì xảy ra. Thân phản hồi chỉ 47 byte; phần còn lại là header — riêng cookie đã ~250 byte và nó đi kèm trong <em>từng lần hỏi một</em>. Mà đó mới là trường hợp tốt nhất: bỏ keep-alive đi thì mỗi lần hỏi còn cộng thêm một lần bắt tay TCP và một lần bắt tay TLS.</p>

<h3>Phép đo 2 — cũng chừng ấy thông tin nhưng đi qua socket</h3>
<p>Một lần bắt tay, rồi hai mươi tin nhắn <strong>THẬT</strong> được đẩy xuống (không phải hai mươi câu "không có gì"):</p>
<div class="out">B) WEBSOCKET — bắt tay 1 lần rồi đẩy 20 tin THẬT xuống:
   client → server: 591 byte | server → client: 1.491 byte | tổng 2.082 byte
   payload gốc mỗi tin: 66 byte</div>
<p>Hai mươi lần giao tin hết 2.082 byte, tính cả bắt tay — một khung WebSocket chở 66 byte JSON tốn khoảng 68–72 byte trên đường truyền, vì phần đầu khung chỉ 2–6 byte và không có header, không cookie, không URL. So sánh cho công bằng: polling tiêu 15.980 byte để giao <em>không</em> tin nào; socket tiêu 2.082 byte để giao hai mươi tin.</p>

<h3>Phép đo 3 — nhân với số người dùng của bạn</h3>
<p>Con số cho mỗi request trông bé cho tới khi bạn đặt một lượng khán giả thật đằng sau nó. Mười nghìn người mở tab, hỏi 3 giây một lần, trong một giờ:</p>
<div class="out">C) Quy đổi 1 GIỜ, 10.000 người dùng đang mở tab:
   polling 3 giây/lần: 8,93 GB, 12.000.000 request
   websocket rỗi     : chỉ bắt tay + ping/pong định kỳ, 0 request/giây</div>
<p>Mười hai triệu request một giờ, 8,93GB lưu lượng, để truyền đi con số không. Mỗi request trong đó còn chạy middleware xác thực của bạn, hỏi cơ sở dữ liệu về phiên, và chiếm một nhịp của event loop. Đây là con số biến câu "realtime phức tạp lắm" thành câu "polling không trả nổi tiền" — và để ý là nó còn <em>tệ hơn</em> khi bạn rút ngắn chu kỳ, mà rút ngắn chu kỳ đúng là việc người ta làm khi muốn nó "mượt hơn".</p>

<div class="callout">
<p>Polling không phải lúc nào cũng sai. Nếu một sự kiện xảy ra mỗi giờ một lần và trễ một phút vẫn ổn, thì hỏi mỗi phút một lần là 60 request/giờ/người và chẳng cần hạ tầng mới nào. Cái bẫy là dùng chu kỳ 2 giây để BẮT CHƯỚC realtime — đó là chỗ bạn trả cái giá của socket mà nhận độ trễ của polling.</p>
</div>

<h3>Máy chủ nhỏ nhất còn dùng được</h3>
<pre><code class="language-javascript"><span class="tok-kw">import</span> { WebSocketServer } <span class="tok-kw">from</span> <span class="tok-str">'ws'</span>;
<span class="tok-kw">const</span> server = http.createServer(app);        <span class="tok-cmt">// CÙNG server HTTP với Express</span>
<span class="tok-kw">const</span> wss = <span class="tok-kw">new</span> WebSocketServer({ server });

wss.on(<span class="tok-str">'connection'</span>, (ws, req) =&gt; {
  ws.on(<span class="tok-str">'message'</span>, (data) =&gt; {
    <span class="tok-cmt">// data là Buffer — KHÔNG phải object. Bạn tự chọn định dạng.</span>
    <span class="tok-kw">const</span> msg = JSON.parse(data.toString());
    ws.send(JSON.stringify({ echo: msg }));
  });
  ws.on(<span class="tok-str">'close'</span>, () =&gt; { <span class="tok-cmt">/* dọn dẹp */</span> });
});
server.listen(<span class="tok-num">3001</span>);</code></pre>
<p>Để ý nó dùng chung server HTTP. Một cổng, một chứng chỉ TLS, một luật reverse proxy. Việc nâng cấp giao thức chỉ xảy ra với những request mang header <code>Upgrade</code>; mọi thứ còn lại vẫn là Express.</p>

<div class="pitfall">
<p><strong>Năm thứ cắn bạn ngay ngày đầu.</strong> (1) <strong>Reverse proxy</strong>: nginx cần <code>proxy_http_version 1.1</code> cộng <code>proxy_set_header Upgrade $http_upgrade;</code> và <code>Connection "upgrade"</code>, nếu không cái bắt tay không bao giờ nhận được <code>101</code> — trong khi máy bạn chạy vẫn ngon. Đo thật sau nginx 1.27 thiếu ba dòng đó: Socket.IO trả <code>400 {"code":3,"message":"Bad request"}</code>, còn một server <code>ws</code> thô gắn chung Express nhận về một GET thường, nên client nhận <code>200</code> của chính Express (hoặc <code>404</code>) thay vì <code>101</code>. (2) Gửi object thay vì chuỗi: <code>ws.send(obj)</code> của thư viện <code>ws</code> ném <code>TypeError</code> ngay, nhưng <code>WebSocket.send(obj)</code> chuẩn của trình duyệt (Node 22 cũng có sẵn) âm thầm gửi chuỗi <code>"[object Object]"</code> — luôn <code>JSON.stringify</code> trước. (3) Thời gian chờ nhàn rỗi của proxy (nginx mặc định <code>proxy_read_timeout 60s</code>) giết một socket đang im lặng; nhịp tim là thứ giữ nó sống (bài 11.3). (4) <code>ws</code> thuần KHÔNG có sẵn cơ chế kết nối lại — một chiếc laptop ngủ dậy sẽ mang theo một socket chết và không sự kiện nào cả. (5) WebSocket không gửi cookie theo <em>từng khung tin</em>, chỉ gửi lúc bắt tay, nên trạng thái phân quyền phải được chốt ngay lúc kết nối.</p>
</div>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào.</strong> Tầng socket nằm ở <code>src/socket/messaging.socket.ts</code> và gắn vào đúng cái server HTTP mà Express đang dùng: <code>const server = http.createServer(app)</code> trong <code>src/index.ts</code>, rồi <code>initSocketServer(server)</code>. Nó dùng Socket.IO chứ không phải <code>ws</code> thuần — bài kế tiếp đo xem lựa chọn đó tốn gì — và cấu hình <code>transports: ['websocket', 'polling']</code>, cố tình giữ lại đường lui long-poll: comment trong code ghi rằng chỉ-WebSocket "sẽ làm hỏng trải nghiệm của người dùng ngồi sau proxy công ty có bóc header upgrade". Các sự kiện nó chở đều là bề mặt sản phẩm bình thường: <code>thread:new-message</code>, <code>thread:read</code>, <code>presence:update</code>, <code>social:notification</code>, <code>post:reacted</code>, và một sự kiện <code>feed:has-new</code> cố ý làm thật bé chỉ mang theo một con số đếm — client sau đó gọi REST để lấy bài viết thật, nhờ vậy payload của socket luôn nhỏ bất kể feed to tới đâu.</p>
</div>

<h3>Đọng lại gì</h3>
<p>WebSocket không phải "HTTP nhanh hơn" — nó là một câu hỏi khác. Polling thì đi hỏi; socket thì được báo. Cái bắt tay là HTTP nên mọi hiểu biết của bạn về cookie và proxy vẫn dùng được, và sau mã 101 thì giá mỗi tin nhắn rơi xuống gần như bằng không. Dùng SSE khi luồng chỉ một chiều, và cứ giữ polling cho những thứ thật sự chỉ đổi mỗi giờ một lần.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-936" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 936 — WebSockets &amp; Realtime Fundamentals</span><span class="lc-sub">10 bài tập: bắt tay, khung tin, và vòng đời một kết nối.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-614" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 614 — WebSocket and Real-Time Communication</span><span class="lc-sub">10 bài tập: WebSocket trong một API Express thật.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-10-3-realtime" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cùng luồng ở API Design — bài 10.4: Polling, SSE hay WebSocket — chọn hợp đồng</span><span class="lc-sub">Giống: bốn cách đưa một sự kiện lên màn hình, và "chọn cái yếu nhất mà vẫn đủ". API Design đã đo độ trễ và giá lúc rỗi trên một luồng LabFlow (polling 2 giây: trễ trung bình 1,1 s; 100 client rỗi × 30 s: 1.500 request) cùng cách nối lại SSE bằng Last-Event-ID. Bài này đo byte: 839 B mỗi lần hỏi rỗng, 71 B mỗi tin đẩy xuống, và cái bắt tay từng byte.</span></span>
  <span class="lc-cta">MỞ BÀI API DESIGN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-2-1-overhead" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Socket.IO — bài 2.1: Overhead thật sự nằm ở đâu</span><span class="lc-sub">Cùng kết luận nhìn từ phía kia: ở lớp Socket.IO, polling và websocket chở cùng một payload; giá thật nằm ở lớp bên dưới. Lớp đó chính là thứ bài này đếm ngay ở socket TCP — header HTTP và cookie đi theo mỗi lần hỏi so với 2 byte đầu khung.</span></span>
  <span class="lc-cta">MỞ BÀI SOCKET.IO →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>In cái bắt tay HTTP Upgrade từng byte (request và phản hồi 101) và chỉ ra header Upgrade/Connection.</li>
<li>Đo chi phí polling: gọi một endpoint mỗi giây trong một phút và cộng số byte, phần lớn chỉ trả lời "không có gì mới".</li>
<li>Dựng server WebSocket nhỏ nhất hữu ích bằng <code>ws</code> và đẩy một tin nhắn tới một client đã kết nối mà nó không hỏi.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đọc cái bắt tay 101, đo phụ phí polling, và đẩy một tin nhắn do server khởi xướng qua socket.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">WebSocket</span><span class="v">Một kết nối hai chiều bền trên một socket TCP.</span></div>
  <div class="kv"><span class="k">Bắt tay Upgrade</span><span class="v">Request HTTP chuyển một kết nối sang WebSocket (101).</span></div>
  <div class="kv"><span class="k">Polling</span><span class="v">Hỏi server cập nhật lặp đi lặp lại.</span></div>
  <div class="kv"><span class="k">Server push</span><span class="v">Server gửi dữ liệu mà không cần request.</span></div>
  <div class="kv"><span class="k">ws</span><span class="v">Một thư viện WebSocket tối giản cho Node.</span></div>
  <div class="kv"><span class="k">101 Switching Protocols</span><span class="v">Mã trạng thái xác nhận việc nâng cấp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>WebSocket nâng một kết nối HTTP thành một kênh hai chiều bền.</li><li>Polling phí byte khi hỏi lặp lại mà câu trả lời thường là "không có gì mới".</li><li>Một socket cho server đẩy cập nhật ngay khoảnh khắc chúng xảy ra.</li><li>Chênh lệch chi phí nhân lên theo số người dùng của bạn.</li></ul>
</div>
`,
    },
    /* ─────────────────────────── 11.2 ─────────────────────────── */
    {
      title: '11.2 — ws or Socket.IO: what convenience costs|||11.2 — ws hay Socket.IO: cái giá của sự tiện nghi',
      slug: 'nodejs-11-2-ws-vs-socketio-rooms',
      type: 'VIDEO',
      description: 'Socket.IO thêm gì so với WebSocket trần, và cái giá đo được: 5.000 kết nối tốn +51MB với ws, +110MB với Socket.IO — cùng mô hình room đã cứu feed khỏi một vụ phát tin toàn cục.',
      content: `${G112}

<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2</span>
<h2>ws or Socket.IO: what convenience costs</h2>
<p class="lead">Raw WebSocket gives you a pipe. Everything a real product needs on top of that pipe — reconnecting after a tunnel, knowing which sockets belong to which conversation, a fallback for the user behind a hostile proxy, waiting for an acknowledgement — you either write yourself or you adopt. Socket.IO is the common answer, and it is not free. This lesson measures the difference at 1,000 and 5,000 connections and then builds the abstraction that matters most: rooms.</p>

<h3>What Socket.IO is, precisely</h3>
<p>It is a protocol <em>on top of</em> WebSocket, not a wrapper around it. That distinction is why a Socket.IO client cannot talk to a raw <code>ws</code> server, and vice versa. What you get for that incompatibility:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Automatic reconnection</span><span class="v">exponential backoff, built in. In raw <code>ws</code> you write it — and you will get the backoff wrong the first time</span></div>
  <div class="kv"><span class="k">A fallback path</span><span class="v">if the upgrade is blocked, it runs over HTTP long-polling instead. The user never learns their office proxy is broken</span></div>
  <div class="kv"><span class="k">Named events plus acks</span><span class="v"><code>socket.emit('thread:join', id, (res) =&gt; …)</code> — named events and a callback that fires when the other side has actually handled it</span></div>
  <div class="kv"><span class="k">Rooms and namespaces</span><span class="v">the addressing model this whole lesson is really about</span></div>
  <div class="kv"><span class="k">Adapter</span><span class="v">a pluggable way to make broadcasts cross process boundaries — lesson 11.4</span></div>
</div>

<h3>Measurement 1 — memory per connection</h3>
<p>Identical hardware, identical payloads. Server RSS measured with zero connections, then again once every client is connected:</p>
<div class="out">                       RSS nền   1.000 kết nối   5.000 kết nối
ws (raw)             69,9MB    82,2MB (+12,3)  121,1MB (+51,2)
socket.io              70,3MB   106,6MB (+36,3)  179,9MB (+109,6)

thời gian mở 5.000 kết nối:  ws 1.107ms  |  socket.io 1.769ms</div>
<p>Roughly <strong>10KB per connection for ws and 22KB for Socket.IO</strong>. Both are small — 5,000 concurrent users cost 51MB or 110MB, which any VPS can hold. Put that next to chapter 10's numbers for perspective: four people uploading 120MB videos into memory cost 729MB, seven times what 5,000 idle sockets cost. Connections are cheap; what flows through them is not.</p>

<h3>Measurement 2 — broadcasting to everyone</h3>
<p>One message to every connected client, timed from the server's <code>emit()</code> call to the last client's receipt:</p>
<div class="out">1.000 client:  ws emit 17,0ms   → tin đầu 4,9ms, tin cuối 25,3ms
5.000 client:  ws emit 37,6ms   → tin đầu 4,0ms, tin cuối 55,1ms
5.000 client:  io emit 49,9ms   → tin đầu 3,1ms, tin cuối 91,7ms</div>
<p>Read the gap between "first" and "last". A broadcast is a loop: the server writes to socket 1, then socket 2, and the five-thousandth client waits for 4,999 writes ahead of it. <code>emit()</code> returning in 37ms does not mean delivery took 37ms — it means the <em>event loop was blocked for 37ms</em> doing the fan-out, which is 37ms during which no HTTP request is served either. This is the realtime version of chapter 2's lesson, and it is why the shape of your rooms is a performance decision.</p>

<h3>Rooms: the addressing model</h3>
<p>A room is nothing more than a named set of sockets. Joining is a hash-set insert; emitting to a room iterates only that set. The design question is what you name them:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-t">user:&lt;id&gt;</span><span class="lz-d">every socket that belongs to this person — phone, laptop, three tabs. The right target for anything addressed to a HUMAN: notifications, unread counts</span></div>
  <div class="lz-node"><span class="lz-t">thread:&lt;id&gt;</span><span class="lz-d">the conversation. Both participants join; a new message goes here once instead of being addressed per person</span></div>
  <div class="lz-node"><span class="lz-t">post:&lt;id&gt;</span><span class="lz-d">the sockets currently LOOKING at this post. Scoped to what is on screen, not to who the user is</span></div>
  <div class="lz-node"><span class="lz-t">socket.id</span><span class="lz-d">every socket is automatically in a room named after itself — that is how a direct reply to one tab works</span></div>
</div>
<pre><code class="language-typescript">io.on(<span class="tok-str">'connection'</span>, (socket) =&gt; {
  socket.join(<span class="tok-str">&#96;user:\${userId}&#96;</span>);                 <span class="tok-cmt">// every device belonging to this person</span>
  socket.on(<span class="tok-str">'thread:join'</span>, (id) =&gt; socket.join(<span class="tok-str">&#96;thread:\${id}&#96;</span>));
});

io.to(<span class="tok-str">&#96;thread:\${threadId}&#96;</span>).emit(<span class="tok-str">'thread:new-message'</span>, msg);   <span class="tok-cmt">// the whole room</span>
socket.to(<span class="tok-str">&#96;thread:\${threadId}&#96;</span>).emit(<span class="tok-str">'thread:typing'</span>, t);      <span class="tok-cmt">// the whole room EXCEPT me</span>
io.to(<span class="tok-str">&#96;user:\${receiverId}&#96;</span>).emit(<span class="tok-str">'social:notification'</span>, n);   <span class="tok-cmt">// one person</span></code></pre>
<p>The difference between <code>io.to(room)</code> and <code>socket.to(room)</code> is one character and it is the bug behind "why do I see my own typing indicator": <code>io.to</code> includes the sender, <code>socket.to</code> excludes them.</p>

<h3>Acknowledgements: when you need to know it arrived</h3>
<p>An <code>emit</code> is fire-and-forget. Socket.IO's ack turns one into a request/response:</p>
<pre><code class="language-javascript"><span class="tok-cmt">// client</span>
socket.emit(<span class="tok-str">'thread:join'</span>, <span class="tok-num">42</span>, (res) =&gt; {
  <span class="tok-kw">if</span> (!res.ok) showError(res.reason);
});
<span class="tok-cmt">// server</span>
socket.on(<span class="tok-str">'thread:join'</span>, (id, ack) =&gt; {
  <span class="tok-kw">const</span> allowed = checkParticipant(id);
  <span class="tok-kw">if</span> (allowed) socket.join(<span class="tok-str">&#96;thread:\${id}&#96;</span>);
  ack?.({ ok: allowed, reason: allowed ? <span class="tok-kw">null</span> : <span class="tok-str">'NOT_PARTICIPANT'</span> });
});</code></pre>
<p>Use acks for anything the UI must react to. Without one, a rejected join looks exactly like a successful join that never delivers events — the client is left guessing.</p>

<h3>Which one should you pick</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Choose <code>ws</code> raw</span><span class="lz-lnote">when the client is not a browser (a device, another server), the protocol is yours to define, or the connection count is enormous and the 12KB matters. You accept writing reconnect, heartbeat and routing yourself</span></div>
  <div class="lz-layer"><span class="lz-lname">Choose Socket.IO</span><span class="lz-lnote">when browsers are the client and you want rooms, reconnection and cross-process broadcast without writing them. Cost: ~2× memory per connection and a protocol only its own client speaks</span></div>
</div>

<div class="note-ct">
<p><strong>How cuongthai.com does it.</strong> Socket.IO, with the room scheme above — <code>user:&lt;id&gt;</code>, <code>admin:&lt;id&gt;</code>, <code>thread:&lt;id&gt;</code>, <code>post:&lt;id&gt;</code> — and two decisions worth stealing. First, <strong>thread rooms are auto-joined at connect</strong>: on every connection the server queries the user's threads once and joins all of them. That was a bugfix, not a design flourish; the comment in <code>messaging.socket.ts</code> records the symptom — a user sitting on <code>/messages</code> who had not clicked into a conversation received nothing, so the unread badge froze until they refreshed. Second, <strong><code>post:reacted</code> used to be a global <code>io.emit</code></strong>: every like on any post woke up every connected socket on the site. It now goes only to <code>post:&lt;id&gt;</code>, which the feed subscribes to for the posts currently in view (capped at 500 ids per <code>post:subscribe</code> call — note: per CALL, not per socket. The counter resets on every call, so a client that simply calls again keeps joining: a copy of this handler, measured, let one socket sit in 100,000 rooms for +58.6MB of server RAM. A real per-socket cap counts what the socket holds: <code>if (socket.rooms.size &gt; 500) break;</code>). The measurement above explains why that mattered: a global emit is an O(all sockets) loop on the event loop for every single click of a like button. Presence went the same way — instead of broadcasting "user X is online" to everybody, the server computes an <em>audience</em> (friends ∪ chat peers) and emits only to those user rooms, because the old version was an O(N²) storm every time a deploy made everyone reconnect at once.</p>
</div>

<div class="pitfall">
<p><strong>Five room mistakes.</strong> (1) <code>io.emit()</code> as a habit — it is a broadcast to every socket on the server, and it will not show up as a problem until you have users. (2) Forgetting that <strong>rooms are lost on reconnect</strong>: a new connection means a new socket with no rooms, so joining must happen in the <code>connect</code> handler, not once at page load. (3) Using <code>socket.id</code> as a user identifier — it changes on every reconnect and one user has several. (4) Joining a room per entity the client asks for, with no cap: an attacker joins a million rooms and your memory is theirs. (5) Doing the fan-out yourself with a loop over <code>io.sockets.sockets</code> — that is the O(all sockets) pattern rooms exist to avoid.</p>
</div>

<h3>What to take away</h3>
<p>Socket.IO costs about twice the memory per connection and buys reconnection, fallback, acks and rooms. Connections themselves are cheap; broadcasts are not, because a fan-out is a loop on your event loop. Design the rooms so that every message reaches the smallest correct set of sockets — that one decision matters more than which library you picked.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-939" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 939 — Rooms &amp; Namespaces</span><span class="lc-sub">10 exercises: the addressing model of realtime.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-940" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 940 — Broadcasting &amp; Acknowledgements</span><span class="lc-sub">10 exercises: broadcasting to the right scope and waiting for acknowledgements.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Socket.IO — lesson 3.4: Broadcast semantics: to, in, except, volatile</span><span class="lc-sub">Same: io.to(room) includes the sender, socket.to(room) excludes it — the typing-indicator bug. Socket.IO goes further with except() and volatile emits. Measured while writing these lessons: chaining io.to(A).to(B) is a UNION (a socket only in A, only in B or in both each received it once).</span></span>
  <span class="lc-cta">OPEN SOCKET.IO LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Run the same chat with raw <code>ws</code> and with Socket.IO and measure memory per connection at a few thousand sockets.</li>
<li>Use rooms to broadcast only to a subset of clients, instead of every connection.</li>
<li>Use an acknowledgement callback to confirm one message was received, and note when you actually need that.</li>
</ol>
<p><strong>Done when:</strong> you measured the per-connection memory of both, broadcast to a room, and used an ack.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Socket.IO</span><span class="v">A library adding rooms, reconnection and fallbacks over WebSocket.</span></div>
  <div class="kv"><span class="k">Per-connection memory</span><span class="v">RAM each open socket costs — higher with Socket.IO.</span></div>
  <div class="kv"><span class="k">Room</span><span class="v">A named group of sockets you can broadcast to.</span></div>
  <div class="kv"><span class="k">Broadcast</span><span class="v">Sending one message to many sockets at once.</span></div>
  <div class="kv"><span class="k">Acknowledgement</span><span class="v">A callback confirming a message was received.</span></div>
  <div class="kv"><span class="k">Convenience cost</span><span class="v">The extra memory/overhead features add.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Socket.IO adds rooms, reconnection and fallbacks — at a measurable memory cost.</li><li>Rooms are the addressing model: broadcast to a subset, not everyone.</li><li>Acknowledgements tell you a message arrived, when that matters.</li><li>Choose raw ws for lean broadcasting, Socket.IO when you want its conveniences.</li></ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2</span>
<h2>ws hay Socket.IO: cái giá của sự tiện nghi</h2>
<p class="lead">WebSocket trần cho bạn một cái ống. Mọi thứ mà một sản phẩm thật cần đắp thêm lên cái ống đó — kết nối lại sau khi chui qua hầm, biết socket nào thuộc cuộc trò chuyện nào, một đường lui cho người dùng ngồi sau proxy khó tính, chờ một lời xác nhận — bạn hoặc tự viết, hoặc đi mượn. Socket.IO là câu trả lời phổ biến, và nó không miễn phí. Bài này đo phần chênh ở mức 1.000 và 5.000 kết nối, rồi dựng lên tầng trừu tượng quan trọng nhất: room.</p>

<h3>Socket.IO chính xác là cái gì</h3>
<p>Nó là một giao thức nằm <em>trên</em> WebSocket, không phải một lớp bọc quanh WebSocket. Chính điểm khác biệt đó là lý do client Socket.IO không nói chuyện được với server <code>ws</code> thuần, và ngược lại. Đổi lấy sự không tương thích ấy, bạn được:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tự kết nối lại</span><span class="v">có sẵn, kèm giãn cách tăng dần. Với <code>ws</code> thuần bạn phải tự viết — và lần đầu bạn sẽ viết sai phần giãn cách</span></div>
  <div class="kv"><span class="k">Đường lui (fallback)</span><span class="v">nếu việc nâng cấp giao thức bị chặn, nó chạy bằng HTTP long-polling. Người dùng không bao giờ phải biết proxy công ty họ hỏng</span></div>
  <div class="kv"><span class="k">Sự kiện có tên + ack</span><span class="v"><code>socket.emit('thread:join', id, (res) =&gt; …)</code> — sự kiện có tên và một callback chỉ chạy khi đầu kia ĐÃ xử lý xong</span></div>
  <div class="kv"><span class="k">Room và namespace</span><span class="v">mô hình địa chỉ mà thật ra cả bài này nói về nó</span></div>
  <div class="kv"><span class="k">Adapter</span><span class="v">một cách cắm-thêm để việc phát tin vượt qua ranh giới tiến trình — bài 11.4</span></div>
</div>

<h3>Phép đo 1 — bộ nhớ cho mỗi kết nối</h3>
<p>Cùng phần cứng, cùng payload. RSS của máy chủ đo lúc chưa có kết nối nào, rồi đo lại khi mọi client đã nối:</p>
<div class="out">                       RSS nền   1.000 kết nối   5.000 kết nối
ws (thuần)             69,9MB    82,2MB (+12,3)  121,1MB (+51,2)
socket.io              70,3MB   106,6MB (+36,3)  179,9MB (+109,6)

thời gian mở 5.000 kết nối:  ws 1.107ms  |  socket.io 1.769ms</div>
<p>Tức khoảng <strong>10KB cho mỗi kết nối với ws và 22KB với Socket.IO</strong>. Cả hai đều nhỏ — 5.000 người dùng đồng thời tốn 51MB hoặc 110MB, con VPS nào cũng gánh được. Đặt cạnh những con số của chương 10 để thấy tỷ lệ: bốn người upload video 120MB vào bộ nhớ tốn 729MB, gấp bảy lần chỗ mà 5.000 socket rỗi tiêu tốn. Kết nối thì rẻ; thứ chảy qua nó mới đắt.</p>

<h3>Phép đo 2 — phát tin cho tất cả</h3>
<p>Một tin nhắn tới mọi client đang nối, bấm giờ từ lúc máy chủ gọi <code>emit()</code> tới lúc client cuối cùng nhận:</p>
<div class="out">1.000 client:  ws emit 17,0ms   → tin đầu 4,9ms, tin cuối 25,3ms
5.000 client:  ws emit 37,6ms   → tin đầu 4,0ms, tin cuối 55,1ms
5.000 client:  io emit 49,9ms   → tin đầu 3,1ms, tin cuối 91,7ms</div>
<p>Hãy đọc khoảng cách giữa "tin đầu" và "tin cuối". Phát tin là một vòng lặp: máy chủ ghi vào socket 1, rồi socket 2, và client thứ năm nghìn phải đợi 4.999 lượt ghi đứng trước nó. <code>emit()</code> trả về sau 37ms KHÔNG có nghĩa là giao tin mất 37ms — nó có nghĩa là <em>event loop bị chặn 37ms</em> để rải tin, tức 37ms đó không request HTTP nào được phục vụ. Đây là phiên bản realtime của bài học chương 2, và đó là lý do hình dạng các room của bạn là một quyết định về hiệu năng.</p>

<h3>Room: mô hình địa chỉ</h3>
<p>Một room chẳng qua là một tập hợp socket có tên. Vào phòng là một phép chèn vào tập băm; phát tin vào phòng chỉ duyệt đúng tập đó. Câu hỏi thiết kế nằm ở chỗ bạn đặt tên chúng thế nào:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-t">user:&lt;id&gt;</span><span class="lz-d">mọi socket thuộc về người này — điện thoại, laptop, ba cái tab. Đích đúng cho mọi thứ gửi tới một CON NGƯỜI: thông báo, số tin chưa đọc</span></div>
  <div class="lz-node"><span class="lz-t">thread:&lt;id&gt;</span><span class="lz-d">cuộc trò chuyện. Cả hai bên cùng vào; một tin nhắn mới chỉ gửi vào đây một lần thay vì gửi riêng cho từng người</span></div>
  <div class="lz-node"><span class="lz-t">post:&lt;id&gt;</span><span class="lz-d">những socket đang NHÌN bài viết này. Phạm vi theo thứ đang hiện trên màn hình, không theo người dùng là ai</span></div>
  <div class="lz-node"><span class="lz-t">socket.id</span><span class="lz-d">mỗi socket tự động nằm trong một room mang tên chính nó — đó là cách trả lời riêng cho đúng một cái tab</span></div>
</div>
<pre><code class="language-typescript">io.on(<span class="tok-str">'connection'</span>, (socket) =&gt; {
  socket.join(<span class="tok-str">&#96;user:\${userId}&#96;</span>);                 <span class="tok-cmt">// mọi thiết bị của người này</span>
  socket.on(<span class="tok-str">'thread:join'</span>, (id) =&gt; socket.join(<span class="tok-str">&#96;thread:\${id}&#96;</span>));
});

io.to(<span class="tok-str">&#96;thread:\${threadId}&#96;</span>).emit(<span class="tok-str">'thread:new-message'</span>, msg);   <span class="tok-cmt">// cả phòng</span>
socket.to(<span class="tok-str">&#96;thread:\${threadId}&#96;</span>).emit(<span class="tok-str">'thread:typing'</span>, t);      <span class="tok-cmt">// cả phòng TRỪ mình</span>
io.to(<span class="tok-str">&#96;user:\${receiverId}&#96;</span>).emit(<span class="tok-str">'social:notification'</span>, n);   <span class="tok-cmt">// một người</span></code></pre>
<p>Khác biệt giữa <code>io.to(room)</code> và <code>socket.to(room)</code> đúng một ký tự, và nó là con bug đằng sau câu hỏi "sao tôi nhìn thấy chính mình đang nhập vậy": <code>io.to</code> bao gồm cả người gửi, <code>socket.to</code> loại người gửi ra.</p>

<h3>Ack: khi bạn cần biết tin đã tới</h3>
<p>Một lệnh <code>emit</code> là bắn-rồi-quên. Cơ chế ack của Socket.IO biến nó thành một cặp hỏi/đáp:</p>
<pre><code class="language-javascript"><span class="tok-cmt">// client</span>
socket.emit(<span class="tok-str">'thread:join'</span>, <span class="tok-num">42</span>, (res) =&gt; {
  <span class="tok-kw">if</span> (!res.ok) showError(res.reason);
});
<span class="tok-cmt">// server</span>
socket.on(<span class="tok-str">'thread:join'</span>, (id, ack) =&gt; {
  <span class="tok-kw">const</span> allowed = checkParticipant(id);
  <span class="tok-kw">if</span> (allowed) socket.join(<span class="tok-str">&#96;thread:\${id}&#96;</span>);
  ack?.({ ok: allowed, reason: allowed ? <span class="tok-kw">null</span> : <span class="tok-str">'NOT_PARTICIPANT'</span> });
});</code></pre>
<p>Hãy dùng ack cho mọi thứ mà giao diện phải phản ứng theo. Không có nó, một lần vào phòng bị từ chối trông y hệt một lần vào phòng thành công nhưng chẳng bao giờ có sự kiện nào tới — client chỉ còn nước đoán.</p>

<h3>Nên chọn cái nào</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Chọn <code>ws</code> thuần</span><span class="lz-lnote">khi client không phải trình duyệt (một thiết bị, một máy chủ khác), khi giao thức là do bạn tự định nghĩa, hoặc khi số kết nối khổng lồ tới mức 12KB có ý nghĩa. Bạn chấp nhận tự viết phần kết nối lại, nhịp tim và định tuyến</span></div>
  <div class="lz-layer"><span class="lz-lname">Chọn Socket.IO</span><span class="lz-lnote">khi client là trình duyệt và bạn muốn có room, kết nối lại và phát tin xuyên tiến trình mà không phải tự viết. Giá phải trả: bộ nhớ mỗi kết nối gấp ~2 lần và một giao thức chỉ client của chính nó mới nói được</span></div>
</div>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào.</strong> Dùng Socket.IO, với đúng sơ đồ room ở trên — <code>user:&lt;id&gt;</code>, <code>admin:&lt;id&gt;</code>, <code>thread:&lt;id&gt;</code>, <code>post:&lt;id&gt;</code> — và hai quyết định đáng học lỏm. Thứ nhất, <strong>các phòng thread được tự động vào ngay lúc kết nối</strong>: mỗi lần có kết nối, máy chủ hỏi cơ sở dữ liệu một lần lấy danh sách thread của người dùng rồi vào hết. Đó là một bản vá lỗi chứ không phải nét vẽ cho đẹp; comment trong <code>messaging.socket.ts</code> ghi lại triệu chứng — một người đang ở <code>/messages</code> mà chưa bấm vào cuộc trò chuyện nào thì không nhận được gì cả, nên huy hiệu tin chưa đọc đứng hình cho tới khi họ tải lại trang. Thứ hai, <strong><code>post:reacted</code> trước đây là một lệnh <code>io.emit</code> toàn cục</strong>: mỗi lượt thả tim vào bất kỳ bài nào cũng đánh thức mọi socket đang nối trên toàn site. Giờ nó chỉ đi vào <code>post:&lt;id&gt;</code>, phòng mà feed đăng ký cho những bài đang hiển thị (giới hạn 500 id mỗi lần gọi <code>post:subscribe</code> — chú ý: theo LẦN GỌI, không theo socket. Bộ đếm về 0 sau mỗi lần gọi, nên client cứ gọi lại là vào tiếp: một bản sao đúng handler này, đo thật, cho một socket nằm trong 100.000 phòng, tốn thêm 58,6MB RAM máy chủ. Giới hạn thật theo socket phải đếm thứ socket đang giữ: <code>if (socket.rooms.size &gt; 500) break;</code>). Phép đo ở trên giải thích vì sao chuyện đó quan trọng: một lệnh phát toàn cục là một vòng lặp O(mọi socket) nằm trên event loop, cho từng cú bấm nút thích. Phần hiển thị đang-online cũng đi theo đúng con đường ấy — thay vì phát "người X vừa online" cho tất cả, máy chủ tính ra một <em>tập khán giả</em> (bạn bè ∪ người đang chat cùng) rồi chỉ phát vào các phòng user đó, vì bản cũ là một cơn bão O(N²) mỗi lần deploy khiến tất cả cùng kết nối lại một lúc.</p>
</div>

<div class="pitfall">
<p><strong>Năm lỗi về room.</strong> (1) Gõ <code>io.emit()</code> theo thói quen — đó là phát cho mọi socket trên máy chủ, và nó sẽ không lộ ra là vấn đề cho tới khi bạn có người dùng thật. (2) Quên rằng <strong>room mất sạch khi kết nối lại</strong>: kết nối mới là một socket mới không thuộc phòng nào, nên việc vào phòng phải nằm trong handler <code>connect</code> chứ không phải chạy một lần lúc mở trang. (3) Dùng <code>socket.id</code> làm định danh người dùng — nó đổi sau mỗi lần kết nối lại và một người có nhiều cái. (4) Cho vào phòng theo mọi thực thể client yêu cầu mà không đặt trần: kẻ tấn công vào một triệu phòng và bộ nhớ của bạn thành của họ. (5) Tự rải tin bằng vòng lặp trên <code>io.sockets.sockets</code> — đó đúng là kiểu O(mọi socket) mà room sinh ra để tránh.</p>
</div>

<h3>Đọng lại gì</h3>
<p>Socket.IO tốn khoảng gấp đôi bộ nhớ cho mỗi kết nối và mua về phần kết nối lại, đường lui, ack và room. Bản thân kết nối thì rẻ; phát tin thì không, vì rải tin là một vòng lặp nằm trên event loop của bạn. Hãy thiết kế room sao cho mỗi tin nhắn chạm tới tập socket ĐÚNG và NHỎ NHẤT — riêng quyết định đó còn quan trọng hơn việc bạn chọn thư viện nào.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-939" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 939 — Rooms &amp; Namespaces</span><span class="lc-sub">10 bài tập: mô hình địa chỉ của realtime.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-940" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 940 — Broadcasting &amp; Acknowledgements</span><span class="lc-sub">10 bài tập: phát tin đúng phạm vi và chờ xác nhận.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-3-4-broadcast" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Socket.IO — bài 3.4: Ngữ nghĩa broadcast: to, in, except, volatile</span><span class="lc-sub">Giống: io.to(room) gồm cả người gửi, socket.to(room) bỏ người gửi — con bug chỉ báo đang gõ. Socket.IO đi xa hơn với except() và emit volatile. Đo khi soạn các bài này: nối io.to(A).to(B) là phép HỢP (socket chỉ ở A, chỉ ở B hay ở cả hai đều nhận đúng một lần).</span></span>
  <span class="lc-cta">MỞ BÀI SOCKET.IO →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy cùng một chat bằng <code>ws</code> trần và bằng Socket.IO và đo bộ nhớ mỗi kết nối ở vài nghìn socket.</li>
<li>Dùng room để phát chỉ tới một nhóm con client, thay vì mọi kết nối.</li>
<li>Dùng một callback xác nhận để biết một tin nhắn đã tới, và ghi khi nào bạn thật sự cần điều đó.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đo được bộ nhớ mỗi kết nối của cả hai, phát tới một room, và dùng một ack.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Socket.IO</span><span class="v">Thư viện thêm room, kết nối lại và dự phòng trên WebSocket.</span></div>
  <div class="kv"><span class="k">Bộ nhớ mỗi kết nối</span><span class="v">RAM mỗi socket mở tốn — cao hơn với Socket.IO.</span></div>
  <div class="kv"><span class="k">Room</span><span class="v">Một nhóm socket có tên mà bạn phát tới được.</span></div>
  <div class="kv"><span class="k">Broadcast</span><span class="v">Gửi một tin nhắn tới nhiều socket cùng lúc.</span></div>
  <div class="kv"><span class="k">Acknowledgement</span><span class="v">Một callback xác nhận một tin nhắn đã tới.</span></div>
  <div class="kv"><span class="k">Giá của tiện nghi</span><span class="v">Phần bộ nhớ/phụ phí mà các tính năng thêm vào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Socket.IO thêm room, kết nối lại và dự phòng — với một giá bộ nhớ đo được.</li><li>Room là mô hình định địa chỉ: phát tới một nhóm con, không phải tất cả.</li><li>Acknowledgement cho bạn biết một tin nhắn đã tới, khi điều đó quan trọng.</li><li>Chọn ws trần để phát gọn nhẹ, Socket.IO khi muốn các tiện nghi của nó.</li></ul>
</div>
`,
    },
    /* ─────────────────────────── 11.3 ─────────────────────────── */
    {
      title: '11.3 — Authenticate once, authorize every time|||11.3 — Xác thực một lần, phân quyền mọi lần',
      slug: 'nodejs-11-3-xac-thuc-phan-quyen-socket',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-11-3-xac-thuc-phan-quyen-socket.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-11-3-xac-thuc-phan-quyen-socket.jpg',
        scenario: 'websocket',
        durationSeconds: 8,
        caption: { en: "Joining a room that is not yours", vi: "Vào một phòng không phải của mình" },
      },
      type: 'VIDEO',
      description: 'JWT trong lúc bắt tay, và lỗ hổng cả bài này xoay quanh: một dòng thiếu kiểm quyền cho phép người lạ đọc tin nhắn riêng tư theo thời gian thực — tái hiện, rồi vá trên chính production.',
      content: `${G113}

<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3</span>
<h2>Authenticate once, authorize every time</h2>
<p class="lead">A REST request carries its credentials every time, so the middleware runs on every call and it is hard to forget. A socket is the opposite: the cookie arrives once, at the handshake, and then a thousand events flow through a connection nobody re-checks. That asymmetry is where realtime security goes wrong, and this lesson ends with a hole found in this site's own production code while the lesson was being written — reproduced, measured, and fixed.</p>

<h3>Where the credential comes from</h3>
<p>The handshake is HTTP, so all three of the usual places work — and the third is the one you want in a browser:</p>
<pre><code class="language-javascript">io.use(<span class="tok-kw">async</span> (socket, next) =&gt; {
  <span class="tok-cmt">// 1. socket.handshake.auth.token  — passed by the client (JS must read it ⇒ cannot be httpOnly)</span>
  <span class="tok-cmt">// 2. the Authorization header     — usable by non-browser clients</span>
  <span class="tok-cmt">// 3. an httpOnly cookie           — the browser sends it on the handshake ⇒ SAFEST</span>
  <span class="tok-kw">const</span> token = extractToken(socket.request);
  <span class="tok-kw">if</span> (!token) <span class="tok-kw">return</span> next(<span class="tok-kw">new</span> Error(<span class="tok-str">'NO_TOKEN'</span>));
  <span class="tok-kw">try</span> {
    <span class="tok-kw">const</span> payload = jwt.verify(token, SECRET);
    socket.data.userId = payload.userId;      <span class="tok-cmt">// attached to the socket; the client is no longer trusted</span>
    next();
  } <span class="tok-kw">catch</span> (e) { next(e); }
});</code></pre>
<p>Never put the token in the query string. It ends up in access logs, in <code>Referer</code> headers, and in your monitoring tool's URL field — chapter 9's lesson, arriving through a different door.</p>

<h3>Measurement 1 — four tokens through the handshake</h3>
<div class="out">token hợp lệ             → KẾT NỐI ĐƯỢC
không token              → BỊ TỪ CHỐI: NO_TOKEN
token hết hạn            → BỊ TỪ CHỐI: jwt expired
token tự ký khoá sai     → BỊ TỪ CHỐI: invalid signature</div>
<p>Rejection surfaces on the client as a <code>connect_error</code> event, not as a thrown exception — a client that only listens for <code>connect</code> will sit there silently forever, which is why an unauthenticated socket usually presents as "realtime just doesn't work" rather than as an error.</p>

<h3>Measurement 2 — the hole: authenticated is not authorized</h3>
<p>User 7 is a participant in thread 42 and nothing else. They connect with a perfectly valid token — every check above passes — and then emit one event. Two server implementations, side by side:</p>
<pre><code class="language-typescript"><span class="tok-cmt">// ❌ THE WRONG WAY — precisely the line that once ran in this site's production</span>
socket.on(<span class="tok-str">'join:unsafe'</span>, (room) =&gt; { socket.join(room); });

<span class="tok-cmt">// ✅ THE RIGHT WAY — authorise EVERY event</span>
socket.on(<span class="tok-str">'join:safe'</span>, (threadId) =&gt; {
  <span class="tok-kw">if</span> (!socket.data.threads.includes(threadId)) <span class="tok-kw">return</span> socket.emit(<span class="tok-str">'error:forbidden'</span>, { threadId });
  socket.join(<span class="tok-str">&#96;thread:\${threadId}&#96;</span>);
});</code></pre>
<p>User 7 asks for thread 99, which belongs to two other people:</p>
<div class="out">   join:unsafe → ĐÃ VÀO thread:99 (không ai kiểm!)
   join:safe   → TỪ CHỐI thread 99 (không phải người trong cuộc)
   ⚠️  socket lậu NHẬN ĐƯỢC tin riêng tư: {"threadId":99,"body":"Chuyển khoản 50 triệu nhé"}</div>
<p>That is the whole attack. No stolen token, no XSS, no privilege escalation — a legitimately logged-in user emitted one event with a number they do not own. Thread ids are sequential integers, so "guessing" is a <code>for</code> loop. And because it happens over a socket, <strong>nothing appears in your REST access logs</strong>: no <code>GET /threads/99</code>, no 403, nothing to alert on.</p>

<div class="note-ct">
<p><strong>How cuongthai.com does it — and what was wrong until this lesson.</strong> The handshake middleware in <code>src/socket/messaging.socket.ts</code> was already careful: it reads the token with <code>tokenBatTay()</code>: first <code>socket.handshake.auth.token</code> (it travels inside the first packet on every transport and never lands in a URL — added after the site measured on 17/09/2026 that a client forcing <code>transports: ['websocket']</code> never sends an <code>Authorization</code> header, because the browser WebSocket API cannot set headers), then the same <code>extractToken</code> as the REST middleware (the web's path = the <code>httpOnly</code> <code>backend_token</code> cookie, never exposed to JS), verifies it, loads the user, refuses if the account is disabled or locked, and — the part most implementations skip — <strong>re-checks <code>roleVersion</code> against the database</strong>, so a token issued before a password change or a role edit is rejected even though its signature is still valid.</p>
<p>The authorization side was not careful. The explicit opt-in handler read, in full: <code>socket.on('thread:join', (threadId) =&gt; { if (typeof threadId === 'number') socket.join(&#96;thread:\${threadId}&#96;); })</code> — a type check standing in for a permission check, exactly the <code>join:unsafe</code> above. Any logged-in account could join any conversation's room and receive its <code>thread:new-message</code> events live, message bodies included. It has been fixed: the handler now runs the same participation query the REST layer uses in <code>MessagesService.assertParticipant</code> (ADMIN threads: the user or the assigned admin; USER threads: the two sides), short-circuits when the room was already auto-joined at connect, <strong>fails closed</strong> if the database call throws, and answers a refusal with <code>thread:join-denied</code> plus a warning log. <code>thread:typing</code> had the same shape — anyone could push "… is typing" into a stranger's chat — and now requires the socket to already be a member of that room.</p>
<p>The lesson generalises past this one bug: <strong>every socket event handler is an endpoint</strong>. It just does not look like one, because it has no URL, no route table, and no middleware chain to hang the check on.</p>
</div>

<h3>Measurement 3 — the connection that is dead and does not know it</h3>
<p>A closed tab sends a TCP FIN and the server sees <code>disconnect</code> instantly. A phone that walks into a lift sends nothing at all. To measure the second case honestly you have to simulate a black hole — a TCP proxy that stops forwarding without closing anything. With <code>pingInterval: 1000, pingTimeout: 2000</code>:</p>
<div class="out">máy chủ phát hiện chết sau 3010ms (disconnect: ping timeout)</div>
<p>That is <code>pingInterval + pingTimeout</code> — the worst case: the server sends a ping on the interval, then waits the timeout for a pong. (Re-measured: if the lift starts right after a pong, 3,003ms; if it also swallows the pong already on its way, only <code>pingTimeout</code>: 2,000ms. Socket.IO defaults, worst case: 45,003ms; this site's 25,000 + 60,000: 85,003ms.) Socket.IO's defaults are <strong>25,000ms + 20,000ms = up to 45 seconds</strong> before a vanished client is noticed. Until then it counts as online, sits in every room, and receives messages into the void.</p>

<h3>Measurement 4 — what reconnecting does and does not restore</h3>
<div class="out">kết nối, socket id: JBrWhg
→ "rút dây". Máy chủ phát 5 tin trong lúc client offline…
tự kết nối lại sau 1.053ms | id MỚI: eUE1ya (cũ: JBrWhg)
5 tin phát lúc offline → client nhận: 0 → MẤT TRẮNG
⇒ kết nối lại KHÔNG phát lại tin cũ, và id đổi ⇒ mọi room phải JOIN LẠI.</div>
<p>Two facts that shape every realtime UI. <strong>The socket id changes</strong>, so anything you keyed by it is gone and every room must be re-joined inside the <code>connect</code> handler. And <strong>messages sent while the client was away are lost</strong> — by default Socket.IO does not buffer for a disconnected socket. (Since 4.6 it can: with <code>connectionStateRecovery</code> the same test kept the socket id and replayed 5/5 messages. But it lives in one process's memory — after a server restart it was 0/5 again — and it does not work behind the classic <code>@socket.io/redis-adapter</code>, which this site uses: measured <code>recovered = false</code>, 0/5.) The pattern that fixes it is not a bigger buffer, it is a different division of labour:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-t">The socket is the signal</span><span class="lz-d">"something new exists, with an id above X" — fast, tiny, and allowed to be lost</span></div>
  <div class="lz-step"><span class="lz-t">REST is the truth</span><span class="lz-d">on reconnect, call <code>GET /messages?since=&lt;last id seen&gt;</code> to fetch exactly what was missed</span></div>
  <div class="lz-step"><span class="lz-t">The client is the referee</span><span class="lz-d">it merges both sources and de-duplicates by id — because the same message can arrive down both paths</span></div>
</div>
<p>Design so that a lost socket message is a cosmetic delay, never lost data. If your product's correctness depends on a frame arriving, you have built a message queue out of a UI transport.</p>

<div class="pitfall">
<p><strong>Six realtime security and reliability mistakes.</strong> (1) Checking permissions only at the handshake — that is authentication; authorization belongs in every handler. (2) Token in the query string: it lands in nginx logs and <code>Referer</code> headers. (3) Trusting a <code>userId</code> that arrives in the event payload instead of reading <code>socket.data.userId</code> set at connect. (4) No rate limit per socket — one connection can emit thousands of events per second, and none of them touch your HTTP rate limiter. (5) Assuming <code>disconnect</code> fires promptly: with defaults you have up to 45 seconds of a ghost user showing as online. (6) Treating the socket as a reliable delivery channel and never writing the catch-up REST path — it works perfectly until the first tunnel, lift, or deploy.</p>
</div>

<h3>What to take away</h3>
<p>Authenticate at the handshake, with the same token rules as REST, and re-check anything the database might have invalidated since. Then treat every <code>socket.on</code> as an endpoint that needs its own authorization — the absence of a URL does not make it less public. And design for the connection dying without notice, because it will, and the fix is a REST catch-up rather than a bigger buffer.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-941" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 941 — Authentication &amp; Middleware</span><span class="lc-sub">10 exercises: authenticating at the handshake and checking permission on every event.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-944" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 944 — Reconnection &amp; Reliability</span><span class="lc-sub">10 exercises: losing the network, reconnecting, and recovering what was missed.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Socket.IO — lesson 1.3: Reconnect: what actually happens, and what does not</span><span class="lc-sub">Same: a reconnect brings a new sid, empty rooms, and the events sent meanwhile are lost. Socket.IO 1.3 times every step of the reconnect; this lesson adds the fix (rejoin + GET ?since=, 5/5 recovered) and measures connectionStateRecovery: same id and 5/5 on one process, 0/5 after a restart, and not supported behind the classic Redis adapter.</span></span>
  <span class="lc-cta">OPEN SOCKET.IO LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-2-2-ping" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Socket.IO — lesson 2.2: pingInterval and pingTimeout: two numbers, four modes</span><span class="lc-sub">Same: this site runs 25,000 + 60,000 ms, so a vanished client can stay "online" up to 85 s. Socket.IO 2.2 compares four settings and the proxy-timeout trap; this lesson measures detection with a TCP black hole: 3,003 ms right after a pong, 2,000 ms if the pong is lost too, 45,003 ms with defaults, 85,003 ms with this site's values.</span></span>
  <span class="lc-cta">OPEN SOCKET.IO LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Authenticate the socket at the handshake by validating a JWT, rejecting the connection if it is missing or invalid.</li>
<li>Reproduce the hole: let an authenticated user subscribe to another user's private room because the handler never checks ownership; then add the per-event authorization.</li>
<li>Add a heartbeat (ping/pong) so a dead connection that still looks open is detected and dropped.</li>
</ol>
<p><strong>Done when:</strong> you authenticate at the handshake, authorize each event, and detect a half-open connection with a heartbeat.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Handshake auth</span><span class="v">Validating credentials when the socket connects.</span></div>
  <div class="kv"><span class="k">Authenticated vs authorized</span><span class="v">Who you are vs what you may do — check both.</span></div>
  <div class="kv"><span class="k">Per-event authorization</span><span class="v">Checking permission on every message, not just at connect.</span></div>
  <div class="kv"><span class="k">Private room</span><span class="v">A room only certain users may join.</span></div>
  <div class="kv"><span class="k">Heartbeat</span><span class="v">Periodic ping/pong detecting dead connections.</span></div>
  <div class="kv"><span class="k">Half-open connection</span><span class="v">A socket that looks alive but is gone.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Authenticate once at the handshake with a JWT, rejecting bad connections early.</li><li>Authenticated is not authorized — check permission on every event.</li><li>Missing per-event checks let a user read another user's private messages.</li><li>A heartbeat detects half-open connections that still look alive.</li></ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3</span>
<h2>Xác thực một lần, phân quyền mọi lần</h2>
<p class="lead">Một request REST mang theo thông tin xác thực trong từng lần gọi, nên middleware chạy ở mọi lần và rất khó quên. Socket thì ngược lại: cookie tới đúng một lần, lúc bắt tay, rồi cả nghìn sự kiện chảy qua một kết nối mà không ai kiểm lại. Chính sự bất đối xứng đó là chỗ bảo mật realtime đi sai, và bài này kết bằng một lỗ hổng tìm thấy trong chính code production của site này ngay trong lúc soạn bài — tái hiện, đo, rồi vá.</p>

<h3>Thông tin xác thực đến từ đâu</h3>
<p>Cái bắt tay là HTTP, nên cả ba chỗ quen thuộc đều dùng được — và chỗ thứ ba mới là thứ bạn muốn trên trình duyệt:</p>
<pre><code class="language-javascript">io.use(<span class="tok-kw">async</span> (socket, next) =&gt; {
  <span class="tok-cmt">// 1. socket.handshake.auth.token  — client tự truyền (phải lấy từ JS ⇒ không httpOnly được)</span>
  <span class="tok-cmt">// 2. header Authorization         — dùng được cho client không phải trình duyệt</span>
  <span class="tok-cmt">// 3. cookie httpOnly              — trình duyệt tự gửi khi bắt tay ⇒ AN TOÀN NHẤT</span>
  <span class="tok-kw">const</span> token = extractToken(socket.request);
  <span class="tok-kw">if</span> (!token) <span class="tok-kw">return</span> next(<span class="tok-kw">new</span> Error(<span class="tok-str">'NO_TOKEN'</span>));
  <span class="tok-kw">try</span> {
    <span class="tok-kw">const</span> payload = jwt.verify(token, SECRET);
    socket.data.userId = payload.userId;      <span class="tok-cmt">// bám vào socket, KHÔNG tin client nữa</span>
    next();
  } <span class="tok-kw">catch</span> (e) { next(e); }
});</code></pre>
<p>Tuyệt đối đừng đặt token trong query string. Nó sẽ nằm lại trong log truy cập, trong header <code>Referer</code>, và trong ô URL của công cụ giám sát — đúng bài học chương 9, đi vào bằng một cánh cửa khác.</p>

<h3>Phép đo 1 — bốn loại token đi qua cái bắt tay</h3>
<div class="out">token hợp lệ             → KẾT NỐI ĐƯỢC
không token              → BỊ TỪ CHỐI: NO_TOKEN
token hết hạn            → BỊ TỪ CHỐI: jwt expired
token tự ký khoá sai     → BỊ TỪ CHỐI: invalid signature</div>
<p>Việc bị từ chối hiện ra ở client dưới dạng sự kiện <code>connect_error</code>, không phải một ngoại lệ được ném ra — một client chỉ lắng nghe <code>connect</code> sẽ ngồi im lặng mãi mãi, và đó là lý do một socket chưa xác thực thường biểu hiện thành câu "realtime tự nhiên không chạy" chứ không thành một thông báo lỗi.</p>

<h3>Phép đo 2 — cái lỗ: đã xác thực KHÔNG có nghĩa là có quyền</h3>
<p>Người dùng 7 là người trong cuộc của thread 42 và không của gì khác. Họ kết nối bằng một token hoàn toàn hợp lệ — mọi lớp kiểm ở trên đều qua — rồi emit đúng một sự kiện. Hai cách cài đặt phía máy chủ, đặt cạnh nhau:</p>
<pre><code class="language-typescript"><span class="tok-cmt">// ❌ CÁCH SAI — chính xác là dòng từng nằm trong production của site này</span>
socket.on(<span class="tok-str">'join:unsafe'</span>, (room) =&gt; { socket.join(room); });

<span class="tok-cmt">// ✅ CÁCH ĐÚNG — kiểm quyền cho TỪNG sự kiện</span>
socket.on(<span class="tok-str">'join:safe'</span>, (threadId) =&gt; {
  <span class="tok-kw">if</span> (!socket.data.threads.includes(threadId)) <span class="tok-kw">return</span> socket.emit(<span class="tok-str">'error:forbidden'</span>, { threadId });
  socket.join(<span class="tok-str">&#96;thread:\${threadId}&#96;</span>);
});</code></pre>
<p>Người dùng 7 xin vào thread 99, vốn là của hai người khác:</p>
<div class="out">   join:unsafe → ĐÃ VÀO thread:99 (không ai kiểm!)
   join:safe   → TỪ CHỐI thread 99 (không phải người trong cuộc)
   ⚠️  socket lậu NHẬN ĐƯỢC tin riêng tư: {"threadId":99,"body":"Chuyển khoản 50 triệu nhé"}</div>
<p>Toàn bộ đòn tấn công chỉ có thế. Không trộm token, không XSS, không leo thang đặc quyền — một người dùng đăng nhập hợp pháp emit một sự kiện kèm một con số không thuộc về mình. Id của thread là số nguyên tuần tự, nên "đoán" ở đây là một vòng <code>for</code>. Và vì chuyện xảy ra qua socket nên <strong>không có gì hiện lên trong log truy cập REST</strong>: không <code>GET /threads/99</code>, không lỗi 403, không có gì để mà cảnh báo.</p>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào — và chỗ đã sai cho tới đúng bài học này.</strong> Middleware bắt tay trong <code>src/socket/messaging.socket.ts</code> vốn đã cẩn thận: nó đọc token bằng <code>tokenBatTay()</code>: trước hết <code>socket.handshake.auth.token</code> (đi trong gói đầu tiên trên mọi transport và không bao giờ nằm trong URL — thêm vào sau khi website đo ngày 17/09/2026 rằng client ép <code>transports: ['websocket']</code> không bao giờ gửi header <code>Authorization</code>, vì API WebSocket của trình duyệt không đặt được header), rồi tới đúng <code>extractToken</code> của middleware REST (đường của trang web = cookie <code>backend_token</code> có <code>httpOnly</code>, không bao giờ lộ ra cho JS), xác minh chữ ký, nạp người dùng, từ chối nếu tài khoản bị tắt hoặc bị khoá, và — phần mà phần lớn nơi khác bỏ qua — <strong>kiểm lại <code>roleVersion</code> với cơ sở dữ liệu</strong>, nên một token phát trước lúc đổi mật khẩu hay đổi vai trò sẽ bị từ chối dù chữ ký vẫn còn đúng.</p>
<p>Phía phân quyền thì không cẩn thận. Handler cho phép client chủ động vào phòng, nguyên văn, là: <code>socket.on('thread:join', (threadId) =&gt; { if (typeof threadId === 'number') socket.join(&#96;thread:\${threadId}&#96;); })</code> — một phép kiểm KIỂU DỮ LIỆU đứng thay cho một phép kiểm QUYỀN, đúng y <code>join:unsafe</code> ở trên. Bất kỳ tài khoản nào đã đăng nhập cũng có thể vào phòng của bất kỳ cuộc trò chuyện nào và nhận realtime các sự kiện <code>thread:new-message</code> của nó, kèm nguyên nội dung tin nhắn. Chỗ này đã được vá: handler giờ chạy đúng truy vấn kiểm người-trong-cuộc mà tầng REST dùng trong <code>MessagesService.assertParticipant</code> (thread ADMIN: người dùng hoặc admin được gán; thread USER: hai bên), đi đường tắt khi phòng đã được tự động vào lúc kết nối, <strong>fail closed</strong> nếu truy vấn cơ sở dữ liệu ném lỗi, và trả lời từ chối bằng <code>thread:join-denied</code> kèm một dòng log cảnh báo. <code>thread:typing</code> cùng hình dạng lỗi — ai cũng đẩy được "đang nhập…" vào khung chat của người lạ — nay bắt buộc socket phải ĐANG là thành viên của phòng đó.</p>
<p>Bài học tổng quát hơn con bug này: <strong>mỗi handler sự kiện socket là một endpoint</strong>. Chỉ là nó không trông giống endpoint, vì không có URL, không có bảng route, và không có chuỗi middleware nào để treo phép kiểm lên.</p>
</div>

<h3>Phép đo 3 — kết nối đã chết mà không biết mình chết</h3>
<p>Một cái tab đóng lại sẽ gửi gói TCP FIN và máy chủ thấy <code>disconnect</code> ngay lập tức. Một chiếc điện thoại đi vào thang máy thì không gửi gì cả. Muốn đo trường hợp thứ hai cho trung thực thì phải mô phỏng một hố đen — một proxy TCP ngừng chuyển tiếp mà không đóng gì hết. Với <code>pingInterval: 1000, pingTimeout: 2000</code>:</p>
<div class="out">máy chủ phát hiện chết sau 3010ms (disconnect: ping timeout)</div>
<p>Đó là <code>pingInterval + pingTimeout</code> — trường hợp xấu nhất: máy chủ gửi ping theo chu kỳ, rồi chờ hết thời hạn để nhận pong. (Đo lại: thang máy bắt đầu ngay sau một pong thì 3.003ms; nuốt luôn cái pong đang trên đường thì chỉ còn <code>pingTimeout</code>: 2.000ms. Mặc định Socket.IO, xấu nhất: 45.003ms; cấu hình 25.000 + 60.000 của website này: 85.003ms.) Mặc định của Socket.IO là <strong>25.000ms + 20.000ms = tối đa 45 giây</strong> trước khi một client biến mất bị phát hiện. Từ giờ tới lúc đó nó vẫn được tính là đang online, vẫn nằm trong mọi phòng, và vẫn nhận tin nhắn vào hư không.</p>

<h3>Phép đo 4 — kết nối lại khôi phục cái gì và KHÔNG khôi phục cái gì</h3>
<div class="out">kết nối, socket id: JBrWhg
→ "rút dây". Máy chủ phát 5 tin trong lúc client offline…
tự kết nối lại sau 1.053ms | id MỚI: eUE1ya (cũ: JBrWhg)
5 tin phát lúc offline → client nhận: 0 → MẤT TRẮNG
⇒ kết nối lại KHÔNG phát lại tin cũ, và id đổi ⇒ mọi room phải JOIN LẠI.</div>
<p>Hai sự thật định hình mọi giao diện realtime. <strong>Id của socket đổi</strong>, nên mọi thứ bạn đánh khoá theo nó đều mất, và mọi phòng phải được vào lại bên trong handler <code>connect</code>. Và <strong>những tin phát trong lúc client vắng mặt thì mất luôn</strong> — mặc định Socket.IO không đệm cho một socket đã ngắt. (Từ bản 4.6 thì có thể: bật <code>connectionStateRecovery</code>, cùng phép thử giữ nguyên id socket và phát bù 5/5 tin. Nhưng nó nằm trong RAM của một tiến trình — server khởi động lại là lại 0/5 — và không chạy sau <code>@socket.io/redis-adapter</code> cổ điển mà website này dùng: đo được <code>recovered = false</code>, 0/5.) Mẫu hình sửa chuyện này không phải là một cái đệm to hơn, mà là một cách chia việc khác:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-t">Socket = tín hiệu</span><span class="lz-d">"có gì đó mới, id lớn hơn X" — nhanh, bé, và được phép mất</span></div>
  <div class="lz-step"><span class="lz-t">REST = sự thật</span><span class="lz-d">lúc kết nối lại, gọi <code>GET /messages?since=&lt;id cuối cùng thấy&gt;</code> để lấy đúng phần đã lỡ</span></div>
  <div class="lz-step"><span class="lz-t">Client = trọng tài</span><span class="lz-d">gộp hai nguồn, khử trùng lặp theo id — vì cùng một tin có thể tới cả hai đường</span></div>
</div>
<p>Hãy thiết kế sao cho một tin socket bị mất chỉ là một khoảng trễ về mặt hình thức, không bao giờ là mất dữ liệu. Nếu tính đúng đắn của sản phẩm phụ thuộc vào việc một khung tin phải tới nơi, thì bạn đang dựng một hàng đợi tin nhắn bằng một phương tiện vốn chỉ để chở giao diện.</p>

<div class="pitfall">
<p><strong>Sáu lỗi bảo mật và độ tin cậy của realtime.</strong> (1) Chỉ kiểm quyền lúc bắt tay — đó là XÁC THỰC; PHÂN QUYỀN thuộc về từng handler. (2) Token nằm trong query string: nó rơi vào log nginx và header <code>Referer</code>. (3) Tin vào <code>userId</code> gửi kèm trong payload sự kiện thay vì đọc <code>socket.data.userId</code> đã chốt lúc kết nối. (4) Không giới hạn tần suất trên mỗi socket — một kết nối có thể emit hàng nghìn sự kiện mỗi giây, và không sự kiện nào đi qua bộ giới hạn tần suất HTTP của bạn. (5) Tưởng rằng <code>disconnect</code> nổ ngay: với cấu hình mặc định bạn có tới 45 giây một người dùng ma vẫn hiện là đang online. (6) Coi socket là kênh giao tin đáng tin cậy và không bao giờ viết đường REST bù lại — nó chạy hoàn hảo cho tới cái hầm, cái thang máy, hay lần deploy đầu tiên.</p>
</div>

<h3>Đọng lại gì</h3>
<p>Hãy xác thực lúc bắt tay, bằng đúng luật token của REST, và kiểm lại những gì cơ sở dữ liệu có thể đã vô hiệu hoá từ lúc đó. Rồi đối xử với mỗi <code>socket.on</code> như một endpoint cần phép kiểm quyền của riêng nó — việc không có URL không làm nó bớt công khai. Và hãy thiết kế cho tình huống kết nối chết không báo trước, vì nó sẽ chết, và cách chữa là một đường REST bù lại chứ không phải một cái đệm to hơn.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-941" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 941 — Authentication &amp; Middleware</span><span class="lc-sub">10 bài tập: xác thực lúc bắt tay và kiểm quyền mỗi sự kiện.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-944" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 944 — Reconnection &amp; Reliability</span><span class="lc-sub">10 bài tập: mất mạng, kết nối lại, và bù phần đã lỡ.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-1-3-reconnect" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Socket.IO — bài 1.3: Reconnect: cái thật sự xảy ra và cái KHÔNG</span><span class="lc-sub">Giống: kết nối lại mang sid mới, room rỗng, và sự kiện phát trong lúc đó mất. Socket.IO 1.3 đo thời gian từng bước kết nối lại; bài này thêm cách sửa (vào lại room + GET ?since=, lấy lại 5/5) và đo connectionStateRecovery: cùng id và 5/5 trên một tiến trình, 0/5 sau khi khởi động lại, và không chạy sau Redis adapter cổ điển.</span></span>
  <span class="lc-cta">MỞ BÀI SOCKET.IO →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-2-2-ping" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Socket.IO — bài 2.2: pingInterval và pingTimeout: hai số, bốn mode</span><span class="lc-sub">Giống: website này chạy 25.000 + 60.000 ms, nên một client biến mất có thể vẫn "online" tới 85 giây. Socket.IO 2.2 so bốn cấu hình và bẫy timeout của proxy; bài này đo thời gian phát hiện bằng một "hố đen" TCP: 3.003 ms nếu vừa nhận pong, 2.000 ms nếu pong cũng mất, 45.003 ms với mặc định, 85.003 ms với cấu hình của website.</span></span>
  <span class="lc-cta">MỞ BÀI SOCKET.IO →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Xác thực socket lúc bắt tay bằng cách validate một JWT, từ chối kết nối nếu thiếu hoặc không hợp lệ.</li>
<li>Tái hiện lỗ hổng: cho một người dùng đã xác thực đăng ký vào room riêng của người khác vì handler không kiểm quyền sở hữu; rồi thêm phân quyền theo từng sự kiện.</li>
<li>Thêm một nhịp tim (ping/pong) để một kết nối chết mà vẫn trông còn mở bị phát hiện và loại bỏ.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn xác thực lúc bắt tay, phân quyền từng sự kiện, và phát hiện một kết nối nửa-mở bằng nhịp tim.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Xác thực lúc bắt tay</span><span class="v">Validate thông tin khi socket kết nối.</span></div>
  <div class="kv"><span class="k">Đã xác thực vs được phép</span><span class="v">Bạn là ai vs bạn được làm gì — kiểm cả hai.</span></div>
  <div class="kv"><span class="k">Phân quyền theo sự kiện</span><span class="v">Kiểm quyền trên mọi tin nhắn, không chỉ lúc kết nối.</span></div>
  <div class="kv"><span class="k">Room riêng</span><span class="v">Một room chỉ một số người dùng được vào.</span></div>
  <div class="kv"><span class="k">Nhịp tim</span><span class="v">Ping/pong định kỳ phát hiện kết nối chết.</span></div>
  <div class="kv"><span class="k">Kết nối nửa-mở</span><span class="v">Một socket trông còn sống nhưng đã mất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Xác thực một lần lúc bắt tay bằng JWT, từ chối kết nối xấu sớm.</li><li>Đã xác thực không phải được phép — kiểm quyền trên mọi sự kiện.</li><li>Thiếu kiểm theo sự kiện cho một người đọc tin nhắn riêng của người khác.</li><li>Một nhịp tim phát hiện kết nối nửa-mở vẫn trông còn sống.</li></ul>
</div>
`,
    },
    /* ─────────────────────────── 11.4 ─────────────────────────── */
    {
      title: '11.4 — More than one process: adapters, sticky sessions, backpressure|||11.4 — Nhiều hơn một tiến trình: adapter, sticky session, và áp lực ngược',
      slug: 'nodejs-11-4-scale-adapter-backpressure',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-11-4-scale-adapter-backpressure.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-11-4-scale-adapter-backpressure.jpg',
        scenario: 'websocket',
        durationSeconds: 7,
        caption: { en: "Two processes, and the message that reaches nobody", vi: "Hai tiến trình, và tin nhắn không tới được ai" },
      },
      type: 'VIDEO',
      description: 'Ngày bạn chạy tiến trình thứ hai, realtime im lặng hỏng: chứng minh bằng đo, vá bằng adapter Redis 5,02ms, cộng hai cái bẫy — LB luân phiên giết long-polling và một client đọc chậm ăn 192MB RAM.',
      content: `${G114}

<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4</span>
<h2>More than one process: adapters, sticky sessions, backpressure</h2>
<p class="lead">Everything so far assumed one Node process holding every socket. The day you add a second one — a second container, a <code>cluster</code> worker, a rolling deploy where old and new run side by side — realtime breaks in the quietest way possible: nothing errors, some users just stop receiving. This lesson reproduces that, fixes it, and then measures the two other things that only show up once real users are on the other end.</p>

<h3>Measurement 1 — the bug that produces no error</h3>
<p>Two identical Socket.IO processes. A client connects to process A; process B emits to the room the client is in — which is what happens when the client's socket lives on one container and the HTTP request that triggers the event lands on the other:</p>
<div class="out">########## KHÔNG có adapter ##########
  client nối vào TIẾN TRÌNH A (:4310)
  A /count: {"localConns":1,"socketsInRoomClusterWide":1}
  B /count: {"localConns":0,"socketsInRoomClusterWide":0}
  phát từ TIẾN TRÌNH B (:4311) → {"emitMs":0.42,"local":0}
  ❌ client (ở A) KHÔNG nhận được gì</div>
<p>Look at process B: <code>emit</code> returned in 0.42ms and reported success. Rooms are an <strong>in-memory map inside one process</strong>, so B's room is genuinely empty — it fanned out to nobody, correctly and instantly. Nothing to log, nothing to alert on. Symptom in production: "messages arrive sometimes", which people blame on the network for weeks.</p>

<h3>Measurement 2 — the adapter</h3>
<p>Same test, with <code>@socket.io/redis-adapter</code> attached on both processes. The adapter publishes every broadcast to a Redis channel and each process replays it to its own local sockets:</p>
<pre><code class="language-javascript"><span class="tok-kw">import</span> { createAdapter } <span class="tok-kw">from</span> <span class="tok-str">'@socket.io/redis-adapter'</span>;
<span class="tok-kw">const</span> pub = <span class="tok-kw">new</span> Redis(REDIS_URL);
<span class="tok-kw">const</span> sub = pub.duplicate();          <span class="tok-cmt">// MUST be its own connection: a client in SUBSCRIBE mode cannot run other commands</span>
io.adapter(createAdapter(pub, sub));</code></pre>
<div class="out">########## CÓ adapter Redis ##########
  A /count: {"localConns":1,"socketsInRoomClusterWide":1}
  B /count: {"localConns":0,"socketsInRoomClusterWide":1}   ← B giờ THẤY socket ở A
  phát từ TIẾN TRÌNH B (:4313) → {"emitMs":1.13,"local":0}
  ✅ client (ở A) NHẬN ĐƯỢC sau 5,02ms</div>
<p>Cross-process delivery in 5.02ms, and <code>fetchSockets()</code> on B now reports the socket living on A — the adapter makes room membership a cluster-wide question. The cost is one Redis round trip per broadcast and two extra Redis connections per process.</p>

<h3>Measurement 3 — sticky sessions, and why "websocket-only" is a real choice</h3>
<p>Two processes behind a round-robin load balancer that sends each new TCP connection to the other process — no session affinity. Same client, two transport settings:</p>
<div class="out">transport=polling    qua LB luân phiên → HỎNG: xhr post error
transport=websocket  qua LB luân phiên → OK</div>
<p>The reason is structural. HTTP long-polling is <em>many</em> requests carrying one session id, so request 2 landing on the process that has never heard of that session fails. A WebSocket is <em>one</em> connection that lives on whichever process accepted it — once upgraded, affinity is automatic. Hence the two valid configurations:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Enable sticky sessions</span><span class="lz-lnote">the load balancer routes by cookie or IP hash so every request of a session lands on the same process. Keeps the long-poll fallback working for users behind upgrade-stripping proxies</span></div>
  <div class="lz-layer"><span class="lz-lname">Or <code>transports: ['websocket']</code></span><span class="lz-lnote">no sticky needed, because there is only ever one connection. Price: users whose proxy blocks the upgrade get nothing at all</span></div>
</div>
<p>Note what the adapter does <em>not</em> do: it fans broadcasts across processes, it does not make a session portable between them. Redis adapter and sticky sessions solve different halves.</p>

<h3>Measurement 4 — one slow client, 192MB</h3>
<p>A client that stops reading — a phone on a dying connection, a laptop mid-suspend — does not disappear. TCP applies backpressure, and everything the server keeps sending piles up in <em>your</em> memory:</p>
<div class="out">Client ngừng đọc. Máy chủ vẫn send() 3000 tin × 64KB = 187,5MB
  ws.bufferedAmount = 187,0MB  ← đang nằm trong RAM máy chủ
  RSS 65,1MB → 257,5MB (+192,4MB)
  readyState = 1 (1 = OPEN) → send() KHÔNG hề báo lỗi</div>
<p>The socket still reports <code>OPEN</code>. <code>send()</code> returns normally. One client cost 192MB and there is no error anywhere. The guard is to look before you write:</p>
<pre><code class="language-javascript"><span class="tok-kw">const</span> LIMIT = <span class="tok-num">1</span> * <span class="tok-num">1024</span> * <span class="tok-num">1024</span>;               <span class="tok-cmt">// a 1MB queue per socket</span>
<span class="tok-kw">if</span> (ws.bufferedAmount &gt; LIMIT) {
  <span class="tok-cmt">// this client cannot keep up: drop the message, or close and make them refetch over REST</span>
  <span class="tok-kw">return</span>;
}
ws.send(payload);</code></pre>
<div class="out">với ngưỡng 1,0MB: bỏ 100/100 tin thay vì phình RAM vô hạn</div>
<p>Dropping frames is the correct behaviour, and it is only acceptable because of the design rule from lesson 11.3: the socket is a signal, REST is the truth. A client that missed frames refetches and is whole again.</p>

<h3>The other shared resource: the event loop</h3>
<p>Every socket on a process shares one event loop. Chapter 2 measured a 3-second synchronous block; on an HTTP server that means slow requests, on a realtime server it means <strong>heartbeats stop being answered</strong>. Block for longer than <code>pingTimeout</code> and clients start disconnecting <em>themselves</em>, then all reconnect at once — a thundering herd caused by a single slow loop. This is also why the image work in chapter 10 is queued: CPU spent on one upload is latency added to every open socket.</p>

<div class="note-ct">
<p><strong>How cuongthai.com does it.</strong> <code>attachRedisAdapter()</code> in <code>src/socket/messaging.socket.ts</code> duplicates the shared node-redis client (the <code>redis</code> package, not ioredis) twice (one publisher, one subscriber — a subscribed connection cannot run other commands) and attaches the adapter, wrapped in a try/catch that <strong>falls back to the in-memory adapter and logs a warning</strong> if Redis is unreachable. That is the right trade for this deployment: with a single backend container, in-memory rooms are correct and realtime keeps working through a Redis outage; the moment a second instance exists, the adapter is what stops measurement 1 from happening. The transports stay <code>['websocket', 'polling']</code> — the fallback is kept deliberately for users behind upgrade-stripping proxies — which is exactly the configuration that <em>requires</em> sticky sessions before scaling out, and is worth writing on the wall before the second container ships. Ping settings are <code>pingInterval: 25000, pingTimeout: 60000</code>, more forgiving than the defaults: it tolerates a phone on a bad connection, at the cost of a ghost showing as online for up to 85 seconds.</p>
</div>

<div class="pitfall">
<p><strong>Six things that break at the second process.</strong> (1) No adapter — measurement 1, silent. (2) Sharing one Redis connection for pub and sub: a subscribed client refuses other commands and everything hangs. (3) Adding a second container without sticky sessions while long-polling is enabled. (4) In-memory state on the socket server (an online-users <code>Set</code>, a rooms map) — each process has its own, so "who is online" is now per-process; that state has to move to Redis. (5) A deploy that restarts every container at once: every client reconnects in the same second, which is a self-inflicted flood — stagger it or make reconnect backoff jittered. (6) Never bounding <code>bufferedAmount</code>, so one bad network becomes an OOM.</p>
</div>

<h3>What to take away</h3>
<p>Rooms live in one process's memory, so the second process makes them wrong — the adapter is not an optimisation, it is what keeps the model true. Sticky sessions are a separate problem and only disappear if you give up the long-poll fallback. And on the machine itself, remember what every socket shares: your memory, through send buffers, and your event loop, through everything else.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-942" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 942 — Scaling with the Redis Adapter</span><span class="lc-sub">10 exercises: broadcasting across processes and the sticky-session problem.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-947" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 947 — Production Patterns &amp; Security</span><span class="lc-sub">10 exercises: running realtime for real on several processes.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Socket.IO — lesson 5.1: Why Redis adapter: cross-worker broadcast</span><span class="lc-sub">Same: without an adapter a broadcast reaches only the sockets of the process that emits, silently; this site attaches the adapter best-effort. Socket.IO 5.1 adds the per-broadcast overhead and the channel layout; this lesson reproduces the silent bug with two processes (emit 0.34 ms, nothing delivered) and the fix (delivered in 2.23 ms), and shows why pub and sub need two connections.</span></span>
  <span class="lc-cta">OPEN SOCKET.IO LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Go deeper in Socket.IO — lesson 2.3: Sticky sessions: why one client goes to one worker</span><span class="lc-sub">Same: long-polling is many requests on one session, so request 2 landing on another worker gets 400 "Session ID unknown"; ip_hash or a cookie hash fixes it. Socket.IO 2.3 covers the nginx options and how to verify stickiness; this lesson measures it behind a round-robin balancer: polling failed, a client forcing transports: ['websocket'] worked, polling + sticky worked.</span></span>
  <span class="lc-cta">OPEN SOCKET.IO LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-10-3-realtime" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Same problem in API Design — lesson 10.4: More than one server</span><span class="lc-sub">Same: with events in process memory, a dashboard on the second LabFlow instance saw 0 of 10 bookings; with a Redis Stream every instance reads, 10 of 10 — and the stream doubles as the replay log for Last-Event-ID. This lesson solves the same problem for Socket.IO with Redis Pub/Sub (the adapter), which delivers to live sockets but keeps nothing.</span></span>
  <span class="lc-cta">OPEN API DESIGN LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Reproduce the two-process bug: run two instances and show a message sent on one is not seen by clients on the other.</li>
<li>Add the Redis adapter so broadcasts reach every process, and confirm the message now arrives.</li>
<li>Simulate one slow client and watch the server's send buffer (and memory) grow — the backpressure problem.</li>
</ol>
<p><strong>Done when:</strong> you saw the silent two-process bug, fixed it with the Redis adapter, and observed backpressure from a slow client.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Horizontal scaling</span><span class="v">Running more than one server process.</span></div>
  <div class="kv"><span class="k">Adapter</span><span class="v">A bridge (e.g. Redis) relaying events between processes.</span></div>
  <div class="kv"><span class="k">Sticky sessions</span><span class="v">Routing a client to the same process each time.</span></div>
  <div class="kv"><span class="k">Backpressure</span><span class="v">A slow consumer causing the server buffer to grow.</span></div>
  <div class="kv"><span class="k">Silent bug</span><span class="v">A failure with no error — messages just do not arrive.</span></div>
  <div class="kv"><span class="k">websocket-only</span><span class="v">Skipping polling fallback to avoid round-robin breakage.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>With more than one process, broadcasts do not cross processes — a silent bug.</li><li>A Redis adapter relays events so every process delivers the message.</li><li>Round-robin load balancing breaks long-polling; sticky sessions or websocket-only fix it.</li><li>One slow client creates backpressure that can eat server memory.</li></ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4</span>
<h2>Nhiều hơn một tiến trình: adapter, sticky session, và áp lực ngược</h2>
<p class="lead">Mọi thứ tới giờ đều giả định một tiến trình Node giữ toàn bộ socket. Ngày bạn thêm tiến trình thứ hai — một container nữa, một worker <code>cluster</code>, hay một lần deploy cuốn chiếu mà bản cũ và bản mới chạy song song — realtime hỏng theo cách im lặng nhất có thể: không lỗi nào cả, chỉ là vài người dùng ngừng nhận được. Bài này tái hiện chuyện đó, vá nó, rồi đo hai thứ còn lại vốn chỉ lộ ra khi có người dùng thật ở đầu bên kia.</p>

<h3>Phép đo 1 — con bug không sinh ra lỗi nào</h3>
<p>Hai tiến trình Socket.IO y hệt nhau. Client kết nối vào tiến trình A; tiến trình B phát tin vào đúng cái phòng client đang ở — đúng chuyện xảy ra khi socket của client nằm ở container này còn request HTTP kích hoạt sự kiện lại rơi vào container kia:</p>
<div class="out">########## KHÔNG có adapter ##########
  client nối vào TIẾN TRÌNH A (:4310)
  A /count: {"localConns":1,"socketsInRoomClusterWide":1}
  B /count: {"localConns":0,"socketsInRoomClusterWide":0}
  phát từ TIẾN TRÌNH B (:4311) → {"emitMs":0.42,"local":0}
  ❌ client (ở A) KHÔNG nhận được gì</div>
<p>Hãy nhìn tiến trình B: <code>emit</code> trả về sau 0,42ms và báo thành công. Room là một <strong>bản đồ trong bộ nhớ của MỘT tiến trình</strong>, nên phòng của B thật sự rỗng — nó đã rải tin cho không ai cả, một cách đúng đắn và tức thì. Không có gì để ghi log, không có gì để cảnh báo. Triệu chứng trên production: "tin nhắn lúc tới lúc không", và người ta đổ cho đường mạng suốt mấy tuần.</p>

<h3>Phép đo 2 — adapter</h3>
<p>Vẫn phép thử đó, gắn thêm <code>@socket.io/redis-adapter</code> ở cả hai tiến trình. Adapter công bố mọi lệnh phát tin lên một kênh Redis và mỗi tiến trình phát lại nó cho đám socket cục bộ của mình:</p>
<pre><code class="language-javascript"><span class="tok-kw">import</span> { createAdapter } <span class="tok-kw">from</span> <span class="tok-str">'@socket.io/redis-adapter'</span>;
<span class="tok-kw">const</span> pub = <span class="tok-kw">new</span> Redis(REDIS_URL);
<span class="tok-kw">const</span> sub = pub.duplicate();          <span class="tok-cmt">// PHẢI là kết nối riêng: một client đang SUBSCRIBE không chạy lệnh khác được</span>
io.adapter(createAdapter(pub, sub));</code></pre>
<div class="out">########## CÓ adapter Redis ##########
  A /count: {"localConns":1,"socketsInRoomClusterWide":1}
  B /count: {"localConns":0,"socketsInRoomClusterWide":1}   ← B giờ THẤY socket ở A
  phát từ TIẾN TRÌNH B (:4313) → {"emitMs":1.13,"local":0}
  ✅ client (ở A) NHẬN ĐƯỢC sau 5,02ms</div>
<p>Giao tin xuyên tiến trình trong 5,02ms, và <code>fetchSockets()</code> ở B giờ báo cáo cả cái socket đang sống ở A — adapter biến "ai đang ở trong phòng" thành một câu hỏi ở phạm vi cả cụm. Cái giá là một vòng đi-về Redis cho mỗi lệnh phát tin và hai kết nối Redis phụ cho mỗi tiến trình.</p>

<h3>Phép đo 3 — sticky session, và vì sao "chỉ dùng websocket" là một lựa chọn thật</h3>
<p>Hai tiến trình đứng sau một bộ cân bằng tải luân phiên, mỗi kết nối TCP mới được đẩy sang tiến trình còn lại — không có tính dính phiên. Cùng một client, hai cấu hình transport:</p>
<div class="out">transport=polling    qua LB luân phiên → HỎNG: xhr post error
transport=websocket  qua LB luân phiên → OK</div>
<p>Lý do nằm ở cấu trúc. HTTP long-polling là <em>nhiều</em> request cùng mang một id phiên, nên request thứ 2 rơi vào tiến trình chưa từng nghe nói tới phiên đó là hỏng. Còn WebSocket là <em>một</em> kết nối sống trên đúng tiến trình đã nhận nó — nâng cấp xong là tính dính có sẵn. Từ đó có hai cấu hình hợp lệ:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Bật sticky session</span><span class="lz-lnote">bộ cân bằng tải định tuyến theo cookie hoặc băm IP để mọi request của một phiên rơi về cùng một tiến trình. Giữ được đường lui long-poll cho người dùng ngồi sau proxy bóc header upgrade</span></div>
  <div class="lz-layer"><span class="lz-lname">Hoặc <code>transports: ['websocket']</code></span><span class="lz-lnote">không cần sticky nữa, vì chỉ có duy nhất một kết nối. Giá phải trả: người dùng mà proxy chặn việc nâng cấp sẽ không nhận được gì hết</span></div>
</div>
<p>Để ý thứ adapter KHÔNG làm: nó rải tin xuyên tiến trình, nó không làm cho một phiên di chuyển được giữa các tiến trình. Adapter Redis và sticky session giải hai nửa khác nhau.</p>

<h3>Phép đo 4 — một client chậm, 192MB</h3>
<p>Một client ngừng đọc — điện thoại trên đường mạng đang tắt dần, laptop đang ngủ dở — không hề biến mất. TCP tạo áp lực ngược, và mọi thứ máy chủ vẫn tiếp tục gửi sẽ chất đống trong bộ nhớ của <em>bạn</em>:</p>
<div class="out">Client ngừng đọc. Máy chủ vẫn send() 3000 tin × 64KB = 187,5MB
  ws.bufferedAmount = 187,0MB  ← đang nằm trong RAM máy chủ
  RSS 65,1MB → 257,5MB (+192,4MB)
  readyState = 1 (1 = OPEN) → send() KHÔNG hề báo lỗi</div>
<p>Socket vẫn báo <code>OPEN</code>. <code>send()</code> vẫn trả về bình thường. Một client tốn 192MB và không có lỗi nào ở đâu cả. Cách chặn là nhìn trước khi ghi:</p>
<pre><code class="language-javascript"><span class="tok-kw">const</span> LIMIT = <span class="tok-num">1</span> * <span class="tok-num">1024</span> * <span class="tok-num">1024</span>;               <span class="tok-cmt">// 1MB hàng đợi cho mỗi socket</span>
<span class="tok-kw">if</span> (ws.bufferedAmount &gt; LIMIT) {
  <span class="tok-cmt">// khách này không theo kịp: bỏ tin, hoặc đóng và bắt họ tải lại từ REST</span>
  <span class="tok-kw">return</span>;
}
ws.send(payload);</code></pre>
<div class="out">với ngưỡng 1,0MB: bỏ 100/100 tin thay vì phình RAM vô hạn</div>
<p>Bỏ bớt khung tin là hành vi ĐÚNG, và nó chỉ chấp nhận được nhờ nguyên tắc thiết kế ở bài 11.3: socket là tín hiệu, REST mới là sự thật. Một client bị lỡ vài khung tin chỉ cần tải lại là đầy đủ trở lại.</p>

<h3>Tài nguyên dùng chung còn lại: event loop</h3>
<p>Mọi socket trên một tiến trình đều dùng chung một event loop. Chương 2 đã đo một lần chặn đồng bộ 3 giây; trên một máy chủ HTTP điều đó nghĩa là request chậm, còn trên một máy chủ realtime thì nghĩa là <strong>nhịp tim không được trả lời</strong>. Chặn lâu hơn <code>pingTimeout</code> là các client bắt đầu TỰ ngắt kết nối, rồi cùng nối lại một lúc — một cơn bão do chính một vòng lặp chậm gây ra. Đó cũng là lý do phần xử lý ảnh ở chương 10 phải xếp hàng: CPU tiêu cho một lần upload là độ trễ cộng vào mọi socket đang mở.</p>

<div class="note-ct">
<p><strong>cuongthai.com làm thế nào.</strong> <code>attachRedisAdapter()</code> trong <code>src/socket/messaging.socket.ts</code> nhân đôi client node-redis dùng chung (gói <code>redis</code>, không phải ioredis) thành hai (một để công bố, một để lắng nghe — một kết nối đang subscribe thì không chạy lệnh khác được) rồi gắn adapter, bọc trong try/catch để <strong>quay về adapter trong bộ nhớ và ghi log cảnh báo</strong> nếu Redis không với tới được. Đó là đánh đổi đúng cho cách triển khai này: với một container backend duy nhất, room trong bộ nhớ là đúng và realtime vẫn chạy xuyên qua một sự cố Redis; nhưng ngay khi có instance thứ hai, adapter chính là thứ ngăn phép đo 1 xảy ra. Phần transport vẫn để <code>['websocket', 'polling']</code> — đường lui được giữ có chủ đích cho người dùng sau proxy bóc header upgrade — và đó đúng là cấu hình <em>đòi hỏi</em> sticky session trước khi mở rộng ra nhiều máy, một điều đáng viết lên tường trước khi container thứ hai ra đời. Cấu hình nhịp tim là <code>pingInterval: 25000, pingTimeout: 60000</code>, rộng lượng hơn mặc định: nó chịu đựng được chiếc điện thoại sóng yếu, đổi lại một người dùng ma có thể hiện là đang online tới 85 giây.</p>
</div>

<div class="pitfall">
<p><strong>Sáu thứ vỡ ngay ở tiến trình thứ hai.</strong> (1) Không có adapter — đúng phép đo 1, im lặng. (2) Dùng chung một kết nối Redis cho cả publish lẫn subscribe: client đang subscribe từ chối mọi lệnh khác và mọi thứ treo. (3) Thêm container thứ hai mà không bật sticky session trong khi long-polling vẫn đang bật. (4) Giữ trạng thái trong bộ nhớ của máy chủ socket (một <code>Set</code> người đang online, một bản đồ phòng) — mỗi tiến trình có bản riêng, nên "ai đang online" giờ là câu trả lời theo từng tiến trình; trạng thái đó phải chuyển sang Redis. (5) Một lần deploy khởi động lại mọi container cùng lúc: mọi client nối lại trong cùng một giây, đó là cơn lũ tự mình gây ra — hãy làm lệch pha hoặc thêm nhiễu ngẫu nhiên vào khoảng chờ kết nối lại. (6) Không bao giờ chặn <code>bufferedAmount</code>, để một đường mạng tồi biến thành một cú OOM.</p>
</div>

<h3>Đọng lại gì</h3>
<p>Room sống trong bộ nhớ của MỘT tiến trình, nên tiến trình thứ hai làm cho chúng sai — adapter không phải một phép tối ưu, nó là thứ giữ cho mô hình còn đúng. Sticky session là bài toán tách biệt và chỉ biến mất nếu bạn từ bỏ đường lui long-poll. Còn trên chính cái máy đó, hãy nhớ mọi socket đang dùng chung cái gì: bộ nhớ của bạn, qua các bộ đệm gửi, và event loop của bạn, qua mọi thứ còn lại.</p>

<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-942" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 942 — Scaling with the Redis Adapter</span><span class="lc-sub">10 bài tập: phát tin xuyên tiến trình và bài toán sticky session.</span></span>
</a>
<a class="link-card codelab" href="/code-lab/socket-io${REF}#module-947" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 947 — Production Patterns &amp; Security</span><span class="lc-sub">10 bài tập: chạy realtime thật trên nhiều tiến trình.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Socket.IO — bài 5.1: Vì sao Redis adapter: broadcast qua worker</span><span class="lc-sub">Giống: không có adapter thì một lần phát chỉ tới socket của tiến trình đang phát, im lặng; website này gắn adapter theo kiểu cố gắng hết sức. Socket.IO 5.1 thêm chi phí mỗi lần phát và cách đặt kênh; bài này dựng lại con bug im lặng bằng hai tiến trình (emit 0,34 ms, không ai nhận) và cách sửa (nhận sau 2,23 ms), và cho thấy vì sao pub với sub cần hai kết nối.</span></span>
  <span class="lc-cta">MỞ BÀI SOCKET.IO →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/socket-io/learn?lessonSlug=io-2-3-sticky" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn ở Socket.IO — bài 2.3: Sticky sessions: vì sao một client về một worker</span><span class="lc-sub">Giống: long-polling là nhiều request trên một phiên, nên request thứ hai rơi vào worker khác nhận 400 "Session ID unknown"; ip_hash hoặc băm cookie sửa được. Socket.IO 2.3 nói các lựa chọn nginx và cách kiểm sticky; bài này đo sau một load balancer luân phiên: polling hỏng, client ép transports: ['websocket'] chạy, polling + sticky chạy.</span></span>
  <span class="lc-cta">MỞ BÀI SOCKET.IO →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-10-3-realtime" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Cùng bài toán ở API Design — bài 10.4: Nhiều hơn một server</span><span class="lc-sub">Giống: sự kiện nằm trong bộ nhớ tiến trình thì dashboard ở instance LabFlow thứ hai thấy 0/10 lượt đặt; dùng Redis Stream mọi instance cùng đọc, 10/10 — và stream kiêm luôn nhật ký phát bù cho Last-Event-ID. Bài này giải cùng bài toán cho Socket.IO bằng Redis Pub/Sub (adapter), giao tới socket đang sống nhưng không giữ lại gì.</span></span>
  <span class="lc-cta">MỞ BÀI API DESIGN →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Tái hiện bug hai-tiến-trình: chạy hai instance và chỉ ra một tin nhắn gửi ở một cái không được client ở cái kia thấy.</li>
<li>Thêm adapter Redis để broadcast tới mọi tiến trình, và xác nhận tin nhắn giờ tới nơi.</li>
<li>Mô phỏng một client chậm và xem bộ đệm gửi của server (và bộ nhớ) phình lên — bài toán áp lực ngược.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy bug hai-tiến-trình âm thầm, sửa bằng adapter Redis, và quan sát áp lực ngược từ một client chậm.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mở rộng ngang</span><span class="v">Chạy nhiều hơn một tiến trình server.</span></div>
  <div class="kv"><span class="k">Adapter</span><span class="v">Một cầu nối (ví dụ Redis) chuyển tiếp sự kiện giữa các tiến trình.</span></div>
  <div class="kv"><span class="k">Sticky session</span><span class="v">Định tuyến một client về cùng một tiến trình mỗi lần.</span></div>
  <div class="kv"><span class="k">Áp lực ngược</span><span class="v">Một bên tiêu thụ chậm làm bộ đệm server phình.</span></div>
  <div class="kv"><span class="k">Bug âm thầm</span><span class="v">Một lỗi không có báo lỗi — tin nhắn chỉ là không tới.</span></div>
  <div class="kv"><span class="k">websocket-only</span><span class="v">Bỏ dự phòng polling để tránh vỡ do luân phiên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Với nhiều hơn một tiến trình, broadcast không qua được tiến trình — một bug âm thầm.</li><li>Một adapter Redis chuyển tiếp sự kiện để mọi tiến trình giao tin nhắn.</li><li>Cân bằng tải luân phiên làm vỡ long-polling; sticky session hoặc websocket-only sửa được.</li><li>Một client chậm tạo áp lực ngược có thể ăn bộ nhớ server.</li></ul>
</div>
`,
    },
    /* ─────────────────────────── 11.5 ─────────────────────────── */
    {
      title: '11.5 — Quiz: realtime|||11.5 — Kiểm tra: realtime',
      slug: 'nodejs-11-5-quiz',
      type: 'QUIZ',
      description: 'Chín câu về chi phí của polling, bộ nhớ mỗi kết nối, room, phân quyền theo sự kiện, nhịp tim, adapter, sticky session và áp lực ngược.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Every question below is settled by a measurement in lessons 11.1 to 11.4 — the 799 bytes a poll costs to say "nothing happened", the process that broadcast to nobody and reported success, the 192MB one slow client took. Realtime is the area where things fail without producing an error, so prefer the output block over your intuition.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mọi câu dưới đây đều được phân định bởi một phép đo trong bài 11.1 tới 11.4 — 799 byte mà một lần polling tốn để nói "không có gì xảy ra", cái tiến trình phát tin cho không ai mà vẫn báo thành công, 192MB mà một client chậm ăn mất. Realtime là mảng mà mọi thứ hỏng NHƯNG KHÔNG sinh ra lỗi, nên hãy tin khối kết quả đo hơn là tin trực giác.</p>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'A poll of an authenticated endpoint that answers with an unread count cost 799 bytes per request over keep-alive, while the JSON body is 47 bytes. Where did the rest go?|||Một lần polling tới endpoint có xác thực, trả về số tin chưa đọc, tốn 799 byte mỗi request trên kết nối keep-alive, trong khi thân JSON chỉ 47 byte. Chỗ còn lại đi đâu?',
            options: [
              'Repeated TCP and TLS handshakes negotiated on each polling request|||Các lượt bắt tay TCP và TLS phải lặp lại trên từng request polling',
              'Request and response HTTP headers resent in full on every poll|||Header HTTP của request và phản hồi bị gửi lại ở mỗi lần hỏi',
              'Extra metadata added by Express during JSON response serialization|||Phần dữ liệu phụ do Express chèn thêm khi tuần tự hoá phản hồi JSON',
              'Socket buffer padding added to align each payload to a fixed size|||Phần đệm mà bộ đệm socket thêm vào để payload đạt kích thước cố định',
            ],
            correctIndex: 1,
            explanation: 'With HTTP keep-alive, every poll still sends full request and response headers such as the auth cookie (~250 bytes), User-Agent, Accept-Language, and server headers, which easily exceed a small JSON body. Keep-alive reuses the existing TCP and TLS connection, so handshakes are not repeated per request. Express serializes JSON directly without injecting hidden metadata, and TCP sockets stream bytes rather than padding HTTP payloads to a fixed block size.|||Dù dùng HTTP keep-alive, mỗi lần polling vẫn gửi lại trọn bộ header request và phản hồi như cookie xác thực (~250 byte), User-Agent, Accept-Language và các header từ máy chủ, vượt xa thân JSON nhỏ. Keep-alive tái sử dụng kết nối TCP và TLS sẵn có nên không bắt tay lại mỗi request. Express tuần tự hoá JSON trực tiếp mà không chèn dữ liệu phụ, còn socket TCP truyền dòng byte chứ không đệm payload HTTP lên kích thước cố định.',
            points: 1,
          },
          {
            question: 'ws held 5,000 connections in +51.2MB and Socket.IO in +109.6MB. Given chapter 10 measured 729MB for four concurrent 120MB uploads, what is the right conclusion?|||ws giữ 5.000 kết nối hết +51,2MB còn Socket.IO hết +109,6MB. Biết chương 10 đo được 729MB cho bốn lượt upload 120MB đồng thời, kết luận đúng là gì?',
            options: [
              'Socket.IO uses too much RAM for production, so prefer raw ws instead|||Socket.IO tốn quá nhiều RAM cho production nên cần đổi sang ws thuần',
              'Idle connections are cheap, so choose a library for its features, not RAM|||Kết nối rỗi rất rẻ, nên chọn thư viện theo tính năng chứ không theo RAM',
              'Server memory grows quadratically as open connections keep increasing|||Bộ nhớ máy chủ tăng theo bình phương khi số lượng kết nối mở tăng lên',
              'Holding 5,000 connections puts a Node process near its memory limit|||Giữ 5.000 kết nối đã đưa một tiến trình Node tới gần giới hạn bộ nhớ',
            ],
            correctIndex: 1,
            explanation: 'At roughly 10 to 22KB per socket, 5,000 idle connections use far less RAM than four concurrent 120MB uploads (729MB), showing that data flowing through sockets dominates memory usage; choose ws vs Socket.IO for features like reconnect, rooms, and fallback. Socket.IO\'s extra ~58MB at 5,000 sockets is modest on a production server, memory scales roughly linearly with connection count rather than quadratically, and 5,000 sockets is well below a Node process\'s capacity.|||Với khoảng 10 đến 22KB mỗi socket, 5.000 kết nối rỗi tốn ít RAM hơn nhiều so với bốn lượt upload 120MB đồng thời (729MB), cho thấy dữ liệu chảy qua kết nối mới là thứ tốn bộ nhớ; hãy chọn ws hay Socket.IO dựa trên tính năng như tự kết nối lại, room và fallback. Mức chênh khoảng 58MB của Socket.IO ở 5.000 kết nối là nhỏ trên máy chủ production, bộ nhớ tăng gần tuyến tính chứ không theo bình phương, và 5.000 socket còn rất xa giới hạn của tiến trình Node.',
            points: 1,
          },
          {
            question: 'Broadcasting to 5,000 clients returned from emit() in 37.6ms while the last client received at 55.1ms. What does the 37.6ms actually represent?|||Phát tin cho 5.000 client thì emit() trả về sau 37,6ms trong khi client cuối cùng nhận lúc 55,1ms. Con số 37,6ms thật ra là gì?',
            options: [
              'Network delivery latency from the server out to the slowest client|||Độ trễ đường truyền mạng từ máy chủ đến client nhận tin chậm nhất',
              'Time the event loop stayed blocked writing to all 5,000 sockets|||Thời gian event loop bị chặn khi ghi lần lượt vào 5.000 socket',
              'Time Socket.IO spent serializing the broadcast payload a single time|||Thời gian Socket.IO dùng để tuần tự hoá payload phát tin đúng một lần',
              'Round-trip time for the Redis adapter to relay the broadcast|||Thời gian khứ hồi để adapter Redis chuyển tiếp tin phát đi',
            ],
            correctIndex: 1,
            explanation: 'Broadcasting with `emit()` runs a synchronous JavaScript loop that writes to socket 1 through socket 5,000, blocking the event loop for 37.6ms during which no HTTP requests or timers are served. Network delivery to the slowest client is reflected in the 55.1ms end-to-end time, not the synchronous return time. Serializing one small payload takes microseconds rather than tens of milliseconds, and this single-process broadcast did not involve a Redis adapter.|||Phát tin bằng `emit()` chạy một vòng lặp JavaScript đồng bộ ghi lần lượt vào socket 1 đến 5.000, chặn event loop suốt 37,6ms khiến không request HTTP hay bộ hẹn giờ nào được phục vụ. Độ trễ mạng tới client chậm nhất nằm trong mốc nhận cuối 55,1ms chứ không phải thời gian trả về đồng bộ của `emit()`. Tuần tự hoá một payload nhỏ chỉ tốn cỡ micro giây, và phép đo một tiến trình này không dùng adapter Redis.',
            points: 1,
          },
          {
            question: 'A logged-in user with a fully valid token emitted thread:join with a thread id belonging to two other people, and started receiving that conversation\'s messages live. What was missing?|||Một người dùng đã đăng nhập với token hoàn toàn hợp lệ emit thread:join kèm id cuộc trò chuyện của hai người khác, và bắt đầu nhận tin nhắn của cuộc đó theo thời gian thực. Thứ còn thiếu là gì?',
            options: [
              'Token validation inside the initial `io.use` handshake middleware|||Kiểm tra chữ ký token trong middleware bắt tay `io.use` lúc kết nối',
              'Per-event authorization checks inside the `thread:join` handler|||Kiểm tra phân quyền cho từng sự kiện trong handler `thread:join`',
              'Strict CORS origin rules configured on the Socket.IO server|||Cấu hình quy tắc nguồn CORS chặt chẽ trên máy chủ Socket.IO',
              'Per-socket rate limiting applied to the `thread:join` event|||Giới hạn tần suất gọi sự kiện `thread:join` cho từng socket',
            ],
            correctIndex: 1,
            explanation: 'Handshake middleware only handles authentication (proving who connected), so every event handler must still perform authorization to verify the user belongs to that thread; checking `typeof threadId === \'number\'` does not check permissions. Token validation already succeeded because the user held a valid token. CORS only restricts browser origins and cannot stop a logged-in user on the same site, while rate limiting only slows enumeration rather than blocking unauthorized room joins.|||Middleware bắt tay chỉ lo xác thực (chứng minh ai đang kết nối), nên mỗi handler sự kiện vẫn phải phân quyền để kiểm tra người dùng có thuộc cuộc trò chuyện đó không; kiểm `typeof threadId === \'number\'` không phải kiểm quyền. Kiểm tra token đã qua vì người dùng có token hợp lệ. CORS chỉ giới hạn nguồn trình duyệt nên không chặn được người dùng đã đăng nhập trên cùng trang, còn giới hạn tần suất chỉ làm chậm việc dò id chứ không ngăn vào phòng trái phép.',
            points: 1,
          },
          {
            question: 'With pingInterval 1000 and pingTimeout 2000, a client whose network black-holed was detected as gone after 3010ms. What follows for the Socket.IO defaults (25000 / 20000)?|||Với pingInterval 1000 và pingTimeout 2000, một client bị mất mạng kiểu hố đen được phát hiện là đã chết sau 3010ms. Từ đó suy ra gì cho cấu hình mặc định của Socket.IO (25000 / 20000)?',
            options: [
              'TCP detects the silent drop immediately and fires disconnect right away|||TCP phát hiện kết nối đứt ngay lập tức và báo ngắt kết nối tức thì',
              'The user can stay online in rooms for up to 45 seconds undetected|||Người dùng có thể vẫn hiện online trong các phòng tới 45 giây',
              'The client detects the dead link first and notifies the server quickly|||Client tự phát hiện đường mạng đứt trước rồi chủ động báo cho máy chủ',
              'The server closes the socket after 20 seconds without waiting for ping|||Máy chủ tự đóng kết nối sau 20 giây mà không chờ đến lượt gửi ping',
            ],
            correctIndex: 1,
            explanation: 'In a network black hole, worst-case detection is `pingInterval + pingTimeout` (25,000 + 20,000 = 45,000ms), during which the user stays listed as online, remains in rooms, and has messages sent into the void. TCP does not signal an immediate disconnect when no FIN or RST packet arrives. A black-holed client cannot send packets to inform the server, and the 20-second `pingTimeout` only begins after the server waits up to 25 seconds for the next ping.|||Khi mạng rơi vào hố đen, thời gian phát hiện xấu nhất là `pingInterval + pingTimeout` (25.000 + 20.000 = 45.000ms); suốt lúc đó người dùng vẫn được tính là online, còn ở trong các phòng và nhận tin vào hư không. TCP không báo đứt ngay khi không có gói FIN hay RST nào gửi tới. Client bị mất mạng kiểu hố đen không thể gửi gói báo cho máy chủ, còn mốc `pingTimeout` 20 giây chỉ bắt đầu tính sau khi máy chủ đợi tới 25 giây để gửi ping kế tiếp.',
            points: 1,
          },
          {
            question: 'After a reconnect the client got a NEW socket id and received 0 of the 5 messages emitted while it was offline. What is the correct design response?|||Sau khi kết nối lại, client nhận một socket id MỚI và nhận 0 trong số 5 tin phát lúc nó offline. Phản ứng thiết kế đúng là gì?',
            options: [
              'Enlarge the server socket buffer so missed messages replay on reconnect|||Tăng bộ đệm phía máy chủ để các tin bị lỡ tự phát lại khi nối lại',
              'Rejoin rooms on `connect`, fetch missed messages over REST, and dedupe by id|||Vào lại phòng ở `connect`, gọi REST lấy tin đã lỡ và khử trùng theo id',
              'Key client state by `socket.id` so each reconnect resets state cleanly|||Gắn trạng thái client theo `socket.id` để mỗi lần nối lại tự làm mới',
              'Disable automatic reconnect and ask users to reload the page manually|||Tắt tự động kết nối lại rồi nhắc người dùng tải lại trang thủ công',
            ],
            correctIndex: 1,
            explanation: 'Treat the socket as a signal and REST as the source of truth: re-join rooms inside the `connect` handler, fetch missed items via `GET ...?since=<last id>`, and deduplicate by id. Socket.IO does not replay missed events by default (and `connectionStateRecovery` lives in single-process RAM and fails across restarts or the classic Redis adapter). Keying state by `socket.id` breaks because the id changes on reconnect, and disabling reconnection hurts UX without solving missed messages.|||Hãy coi socket là tín hiệu còn REST là sự thật: vào lại phòng trong handler `connect`, gọi `GET ...?since=<id cuối>` lấy tin đã lỡ và khử trùng theo id. Mặc định Socket.IO không đệm tin cho socket đã ngắt (ngay cả `connectionStateRecovery` cũng chỉ nằm trong RAM một tiến trình, mất khi khởi động lại và không chạy sau Redis adapter cổ điển). Gắn trạng thái theo `socket.id` bị gãy vì id đổi khi nối lại, còn tắt tự nối lại làm kém trải nghiệm mà không bù được tin lỡ.',
            points: 1,
          },
          {
            question: 'Two Socket.IO processes, no adapter: a client on process A got nothing when process B emitted to its room, and B\'s emit() returned in 0.42ms reporting success. Why is this so dangerous?|||Hai tiến trình Socket.IO, không adapter: client ở tiến trình A không nhận được gì khi tiến trình B phát vào phòng của nó, và emit() của B trả về sau 0,42ms báo thành công. Vì sao chuyện này nguy hiểm đến thế?',
            options: [
              'Because Redis went down in the background without triggering an alert|||Vì dịch vụ Redis đã sập ngầm phía sau mà không phát ra cảnh báo nào',
              'Because B\'s local room was empty, so `emit()` gave no log or error|||Vì phòng của B rỗng nên `emit()` im lặng không báo lỗi hay log',
              'Because the client should have opened sockets to both server processes|||Vì lẽ ra client phải kết nối đồng thời tới cả hai tiến trình server',
              'Because `emit()` is async and 0.42ms is too fast to have delivered it|||Vì `emit()` là bất đồng bộ nên 0,42ms quá nhanh để kịp gửi tin đi',
            ],
            correctIndex: 1,
            explanation: 'Each Socket.IO process stores rooms in its own in-memory map, so B\'s room was genuinely empty; `emit()` succeeded in 0.42ms with no error, no log, and nothing to alert on, producing intermittent missing messages in production. No Redis adapter was configured here, so Redis downtime is irrelevant. Clients connect to one process at a time rather than every server, and 0.42ms was simply the real time to loop over zero local sockets.|||Mỗi tiến trình Socket.IO giữ danh sách room trong bộ nhớ riêng, nên phòng của B thật sự rỗng; `emit()` chạy xong sau 0,42ms mà không có lỗi, không log và không cảnh báo nào, tạo ra lỗi âm thầm "tin nhắn lúc tới lúc không" trên production. Tình huống này vốn không gắn adapter Redis nên không phải lỗi Redis sập. Client chỉ nối tới một tiến trình chứ không nối vào mọi máy chủ, và 0,42ms là thời gian thật để duyệt tập 0 socket cục bộ.',
            points: 1,
          },
          {
            question: 'Behind a round-robin load balancer, transport=polling failed with "xhr post error" while transport=websocket worked. Does the Redis adapter fix the polling case?|||Đứng sau một bộ cân bằng tải luân phiên, transport=polling hỏng với "xhr post error" còn transport=websocket thì chạy. Adapter Redis có sửa được trường hợp polling không?',
            options: [
              'Yes, because the adapter shares polling session state across processes|||Có, vì adapter tự đồng bộ trạng thái phiên polling giữa các tiến trình',
              'No, because the adapter relays broadcasts rather than session state|||Không, vì adapter rải tin phát đi chứ không làm phiên di chuyển được',
              'Yes, as long as both processes connect to the same Redis instance|||Có, miễn là hai tiến trình đều kết nối tới cùng một máy chủ Redis',
              'No, because HTTP long-polling support was removed in Socket.IO 4|||Không, vì giao thức HTTP long-polling đã bị bỏ ở bản Socket.IO 4',
            ],
            correctIndex: 1,
            explanation: 'The Redis adapter fans out broadcasts across processes, but it does not make an Engine.IO session portable across workers. HTTP long-polling sends multiple requests carrying one session id, so without sticky sessions a follow-up request hits another process that does not know that session; fix it with sticky sessions or by using `transports: [\'websocket\']` when fallback is not needed. Sharing one Redis server does not transfer polling sessions, and HTTP long-polling is still supported in Socket.IO 4.|||Adapter Redis dùng để rải tin phát xuyên tiến trình chứ không làm cho phiên Engine.IO di chuyển được giữa các worker. HTTP long-polling gửi nhiều request mang chung một id phiên, nên nếu thiếu sticky session thì request kế tiếp rơi sang tiến trình không biết phiên đó; cách sửa là bật sticky session hoặc dùng `transports: [\'websocket\']` khi không cần đường dự phòng. Dùng chung một máy chủ Redis không tự đồng bộ phiên polling, và HTTP long-polling vẫn được hỗ trợ trong Socket.IO 4.',
            points: 1,
          },
          {
            question: 'A client stopped reading; the server kept calling send() and ws.bufferedAmount reached 187MB while RSS grew 192.4MB — with readyState still OPEN and no error. What is the fix?|||Một client ngừng đọc; máy chủ vẫn gọi send() và ws.bufferedAmount lên tới 187MB trong khi RSS tăng 192,4MB — readyState vẫn là OPEN và không lỗi nào. Cách sửa là gì?',
            options: [
              'Catch errors from `send()` and retry writes with exponential backoff|||Bắt lỗi từ `send()` rồi thử gửi lại với thời gian giãn cách tăng dần',
              'Check `bufferedAmount` first and drop or close past a threshold|||Kiểm `bufferedAmount` trước khi ghi rồi bỏ tin hoặc đóng socket',
              'Enable `permessage-deflate` so `bufferedAmount` stays compressed|||Bật `permessage-deflate` để nén `bufferedAmount` ngay trong bộ nhớ',
              'Move the socket `send()` loop into a dedicated worker thread|||Đưa vòng lặp gọi `send()` sang chạy ở một worker thread riêng',
            ],
            correctIndex: 1,
            explanation: 'Check `ws.bufferedAmount` before writing and enforce a per-socket limit (such as 1MB): either terminate the socket so the client reconnects and catches up from REST, or drop frames when updates can be superseded or gaps are detected and resynced via REST. Catching errors from `send()` will not trigger because `send()` returns normally while `readyState` stays `OPEN`. Enabling `permessage-deflate` compresses payloads but does not cap an unread queue, and moving `send()` to a worker thread still accumulates unsent bytes in memory for a stalled client.|||Hãy kiểm `ws.bufferedAmount` trước khi ghi và đặt ngưỡng cho mỗi socket (chẳng hạn 1MB): đóng socket (`ws.terminate()`) để client kết nối lại rồi bù dữ liệu từ REST, hoặc bỏ khung tin khi dữ liệu có thể ghi đè hay có cơ chế phát hiện thiếu tin để đồng bộ lại qua REST. Bắt lỗi `send()` không kích hoạt vì `send()` vẫn trả về bình thường khi `readyState` còn `OPEN`. Bật `permessage-deflate` giúp nén payload nhưng không giới hạn hàng đợi chưa đọc, còn chuyển `send()` sang worker thread vẫn khiến byte chưa gửi dồn ứ trong RAM cho client ngừng đọc.',
            points: 1,
          },
        ],
      },
    },
    /* END-LESSONS */
  ],
};
