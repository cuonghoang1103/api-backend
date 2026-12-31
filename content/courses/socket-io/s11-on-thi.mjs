import G11_1 from './giang/sio-11-1.mjs';
const REF = '?ref=%2Fcourses%2Fsocket-io%2Flearn&reflabel=Socket.IO';

export default {
  title: 'Chapter 11 — What survived measurement, and a final exam|||Chương 11 — Cái sống qua đo lường, và đề thi cuối',
  slug: 'io-ch11-on-thi',
  description: 'Hai bài. Bài 11.1 sắp mọi phát hiện thành ba cột (luôn đúng, chỉ đúng khi đo, luôn sai). Bài 11.2 là đề thi cuối 12 câu / 1080s.',
  sortOrder: 12,
  lessons: [

    {
      title: '11.1 — What survived measurement|||11.1 — Cái SỐNG QUA đo lường',
      slug: 'io-11-1-song-qua',
      type: 'VIDEO',
      description: 'Ba cột. Cột A: luôn đúng, không cần đo lại. Cột B: chỉ đúng khi bạn đo — con số của kho khác sẽ khác. Cột C: trực giác nói, nhưng đo cho ra sai.',
      content: `
${G11_1}
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1</span>
<h2>What survived measurement</h2>
<p class="lead">Ten chapters generated numbers, patterns, and claims. Some hold in any socket.io project. Some are properties of THIS codebase. Some were things I believed at the start that measurement proved wrong. This lesson sorts everything into those three columns.</p>

<h3>Column A — ALWAYS TRUE</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Socket.IO is 4 layers</span><span class="lz-lnote">Wire → engine.io → socket.io → your code. Every bug is diagnosed by layer. Lesson 0.1</span></div>
<div class="lz-layer"><span class="lz-lname">A client on its defaults starts on polling</span><span class="lz-lnote">It then upgrades to WebSocket if the proxy allows. A client that sets <code>transports</code> itself starts on the first entry. Lesson 0.2</span></div>
<div class="lz-layer"><span class="lz-lname">Two sids: engine.io ≠ socket.io</span><span class="lz-lnote">socket.id vs socket.conn.id. One engine.io connection carries several namespaces. Lesson 0.3</span></div>
<div class="lz-layer"><span class="lz-lname">The default is at-most-once</span><span class="lz-lnote">Emit is fire-and-forget. No exception when a packet is lost. Lesson 6.1</span></div>
<div class="lz-layer"><span class="lz-lname">io.to(A).to(B) is a union</span><span class="lz-lnote">A OR B, each socket once — the same as <code>[A, B]</code>; there is no intersection operator. Lesson 3.1</span></div>
<div class="lz-layer"><span class="lz-lname">The sid changes on reconnect</span><span class="lz-lnote">Track state by userId, not socket.id. Lessons 1.3 and 1.5</span></div>
<div class="lz-layer"><span class="lz-lname">Redis adapter ≠ sticky sessions</span><span class="lz-lnote">A cluster needs BOTH. The adapter broadcasts across workers; stickiness routes polling back to the same worker. Lessons 2.3 and 5.1</span></div>
<div class="lz-layer"><span class="lz-lname">WebRTC media does NOT travel over socket.io</span><span class="lz-lnote">Socket.io carries only signalling (2 KB, 5-20 packets — measured in 7.1 for a video call: 28 frames, 30,622 B). The media goes peer-to-peer over RTP/UDP. Lesson 7.1</span></div>
</div>

<h3>Column B — ONLY TRUE ONCE MEASURED</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">This repo: pingInterval 25s, pingTimeout 60s</span><span class="lz-lnote">Other repos set them differently. Measure again; the principle &quot;pingInterval &lt; proxy_read_timeout&quot; always holds. Lesson 2.2</span></div>
<div class="lz-layer"><span class="lz-lname">An average audience of 30 (friends + thread peers)</span><span class="lz-lnote">Other repos will differ — perhaps 5 (a tight-knit app) or 300 (an open social network). But the principle of emitPresenceTo(audience) over io.emit always holds. Lesson 4.1</span></div>
<div class="lz-layer"><span class="lz-lname">This repo runs 3 WS servers</span><span class="lz-lnote">socket.io + Hocuspocus + raw ws. Measure it on your own repo — it may be just 1 (enough) or 5 (too many)</span></div>
<div class="lz-layer"><span class="lz-lname">device.gateway.ts is 1,035 lines</span><span class="lz-lnote">A repo with no devices will differ. If it has them, ~1,000 lines to bridge raw ws and socket.io is a reasonable cost. Lesson 9.1</span></div>
<div class="lz-layer"><span class="lz-lname">Handshake 26ms + 9ms to connect</span><span class="lz-lnote">Latency depends on the network. Vietnam → a Singapore data centre is usually 30-100ms. A local sandbox is faster</span></div>
</div>

<h3>Column C — ALWAYS FALSE (intuition against measurement)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;the transport array decides the order things are tried&quot;</span><span class="lz-lnote">HALF TRUE. On the client, yes: this repo&#39;s <code>[&#39;websocket&#39;, &#39;polling&#39;]</code> opens a WebSocket first — but engine.io-client 6.6 never tries the second entry unless <code>tryAllTransports: true</code>. On the server the array only declares what is ALLOWED. Lessons 0.2, 10.2</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;polling is 133× heavier than WebSocket&quot;</span><span class="lz-lnote">AN OVER-SIMPLIFICATION. At the socket.io LAYER they are identical. The real overhead is in the HTTP headers per poll cycle, 2.7-133× depending on burstiness. Lesson 2.1 corrects lesson 0.2</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;socket.io delivers reliably because WebSocket's TCP guarantees it&quot;</span><span class="lz-lnote">FALSE. TCP guarantees delivery WITHIN a connection. If the connection breaks, in-flight packets are LOST. A reconnect does NOT replay. Lesson 6.1</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;a disconnect means the user is offline&quot;</span><span class="lz-lnote">FALSE. A user may have 3 tabs open — closing 1 does not put them offline. You need reference counting (a Set&lt;socketId&gt; per userId). Lesson 4.3</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;the Redis adapter replaces sticky sessions&quot;</span><span class="lz-lnote">FALSE. The adapter broadcasts across workers. Stickiness routes polling. Two different problems. Lesson 2.3</span></div>
<div class="lz-layer"><span class="lz-lname">INTUITION: &quot;stream video by emitting binary over socket.io&quot;</span><span class="lz-lnote">FALSE, and expensive. It costs 8 Mbps through the server, 100-500ms of latency, and gives you no jitter buffer. WebRTC is the answer. Lesson 7.1</span></div>
</div>

<h3>One measurement I GOT WRONG</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">Lesson 0.2's &quot;133×&quot;</span><span class="lz-nsub">an over-simple estimate</span></span>
<span class="lz-nbody">I worked it out with a simple division (800 header bytes / 6 WS frame bytes = 133) and never measured. Lesson 2.1 ran a real probe: at the socket.io LAYER they are identical and the overhead lives in the HTTP headers. The &quot;133×&quot; number has the RIGHT direction but the WRONG mechanism. It stays in the course because the lesson &quot;a number must ship with its measurement&quot; is worth recording.</span>
</div>
</div>

<div class="callout ok">
<p><strong>Keeping my mistake in the course is deliberate.</strong> Every engineer measures something wrong eventually. Learning how the stumble happens is learning not to stumble again. Lesson 2.1 documents exactly what I got wrong and how it was corrected.</p>
</div>

<h3>How to use the three-column table on YOUR repo</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Column A applies directly</span><span class="lz-d">No measurement needed. As long as socket.io 4.x is the tool, every line in column A holds.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Column B must be re-measured</span><span class="lz-d">Run the probes from Chapters 0-9 on your own repo. Your numbers will differ, but the principles usually will not.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Column C is the checklist for when you are unsure</span><span class="lz-d">Before writing a PR based on socket.io intuition, check it against column C. If it matches something there, measure again.</span></div>
</div>

<div class="callout">
<p><strong>One sentence.</strong> The eight items in column A are socket.io rules that apply to any repo; the five in column B are this repo's measurements, which you must re-run yourself; the six in column C are intuitions that lost to measurement — including an estimation error of mine in lesson 0.2 that lesson 2.1 corrects and that is kept as a lesson in its own right.</p>
</div>

<div class="pitfall">
<p><strong>Trap — quoting a Column B number without the condition that made it true.</strong> &quot;WebSocket is 40× lighter than polling&quot; was measured with a specific payload size, a specific header set, and a specific poll interval. Halve the poll interval or send a 4 KB message and the ratio moves by an order of magnitude. That is why this lesson has three columns rather than a list of facts: Column A survives any conditions, Column B survives only its own, and Column C is what happens when a Column B claim loses its footnote. The measurement this lesson admits getting wrong is the honest reminder — a number is only as portable as the sentence describing how it was taken.</p>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>From column A, list two socket.io rules you can apply to ANY project without re-measuring.</li>
<li>Pick one column B number and write the exact conditions under which it holds — then name one change that would move it.</li>
<li>Explain the column C estimation error from lesson 0.2 that 2.1 corrects, and why it is kept rather than deleted.</li>
</ol>
<p><strong>Done when:</strong> you can tell a portable rule (A) from a repo-specific measurement (B) and name one intuition that lost to data (C).</p></div>

<h3>🔬 Measured: the three columns, re-run on 14/11/2026</h3>
<p>Column A against socket.io 4.8.3 (one server with <code>connectionStateRecovery</code>, one without), then column B re-read on today&#39;s repo:</p>
<div class="out">$ node song.mjs      # chạy lại các khẳng định của bài 11.1: socket.io 4.8.3 thật + kho hôm nay
A engine.io sid ≠ socket.io id                         ⇒ lTJ0q2… ≠ j7c4zk… · ĐÚNG
A "luôn bắt đầu bằng polling" — client mặc định        ⇒ transport mở đầu: polling
C "luôn bắt đầu bằng polling" — client ['websocket','polling'] (kho) ⇒ transport mở đầu: websocket
A io.to(A).to(B): socket ở cả A và B nhận mấy lần      ⇒ 1 lần
A sid sau khi nối lại (mặc định)                       ⇒ ĐỔI · recovered=false
A sid sau khi nối lại (connectionStateRecovery)        ⇒ GIỮ NGUYÊN · recovered=true
A 5 tin phát lúc client đang rớt (mặc định)            ⇒ nhận 0/5
A 5 tin phát lúc client đang rớt (connectionStateRecovery) ⇒ nhận 5/5
B kho: pingInterval / pingTimeout                      ⇒ pingInterval: 25000 pingTimeout: 60000
B kho: điểm cuối WebSocket gắn vào server HTTP         ⇒ 4 (bài 11.1 nói 3)
B kho: device.gateway.ts                               ⇒ 1113 dòng (bài 11.1 nói 1.035)
B kho: mọi tệp gateway (không tính test)               ⇒ 4000 dòng · 8 tệp</div>
<div class="callout info"><p><strong>Column A needs its conditions written in.</strong> “Starts with polling” holds only for the default client. “The sid changes on reconnect” and “a reconnect does not replay” hold only <em>without</em> <code>connectionStateRecovery</code>: with it the sid was kept and 5/5 missed events arrived (the client must have received at least one event, and the break must be abrupt). Column B already drifted: 4 WebSocket endpoints (page: 3), <code>device.gateway.ts</code> 1,113 lines (page: 1,035), gateway code 4,000 lines in 8 files.</p></div>
<p>How much the measurements corrected — this course&#39;s own run log, and the repo:</p>
<div class="out">$ awk '/^## 5\\./,/^## 6\\./' KE-HOACH-SOCKET-IO.md | grep -cE "^- [0-9]+\\.[0-9]:"     # sổ chạy thật của khoá: bao nhiêu bài có chỗ bị đo sửa
50
$ awk '/^## 5\\./,/^## 6\\./' KE-HOACH-SOCKET-IO.md | grep -oE "\\bSAI\\b" | wc -l     # bao nhiêu khẳng định bị ghi thẳng là SAI
      32</div>
<div class="out">$ git log --since=2026-11-13 --format='%h %ad %s' --date=short -- src/socket src/index.ts frontend/src/store/messagingStore.ts | grep fix | cut -c1-110
ce69e2c7f 2026-11-14 fix(shutdown): đóng cả hai kênh đồng soạn thảo Hocuspocus (ghi chú + Docs CT Work) khi tắ
82084b1e2 2026-11-13 fix(realtime): không bao giờ gắn Redis adapter MUỘN (Redis tắt lúc khởi động ⇒ getRedis t
3981e9a00 2026-11-13 fix(messenger): người bị chặn giữa phiên không còn nhận "đã offline" (lọc lại audience lú</div>
<h3>🔁 Run it yourself</h3>
<pre><code class="language-bash"><span class="tok-comment"># lab c11: song.mjs — chạy lại các khẳng định của bài trên socket.io 4.8.3 thật (cổng 19990 bật connectionStateRecovery, 19991 mặc định) + đọc lại kho</span>
node song.mjs
<span class="tok-comment"># đọc lại số của kho (cột B) trên kho CỦA BẠN:</span>
grep -oE 'ping(Interval|Timeout): [0-9]+' src/socket/*.ts ; wc -l src/socket/*.ts</code></pre>
<h3>🔗 Go deeper in other courses</h3>
<a class="link-card lien-ket-cheo" href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that" target="_blank" rel="noopener"><span class="lc-ico">🔭</span><span class="lc-body"><span class="lc-title">Observability · 1.4 — What one log line really costs, measured</span><span class="lc-sub">The same habit: a number with its measurement sentence</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-4-co-y-lam-hong" target="_blank" rel="noopener"><span class="lc-ico">🌐</span><span class="lc-body"><span class="lc-title">Networking for Developers · 13.4 — Break it on purpose, then diagnose</span><span class="lc-sub">Practice that keeps column C honest</span></span></a>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Column A</span><span class="v">socket.io rules that hold in any repo.</span></div>
  <div class="kv"><span class="k">Column B</span><span class="v">This repo's measurements — re-run them yourself.</span></div>
  <div class="kv"><span class="k">Column C</span><span class="v">Intuitions that lost to measurement.</span></div>
  <div class="kv"><span class="k">Measurement condition</span><span class="v">The payload, headers and interval a number was taken under.</span></div>
  <div class="kv"><span class="k">Portable claim</span><span class="v">A column A rule that survives any conditions.</span></div>
  <div class="kv"><span class="k">Kept error</span><span class="v">The 0.2 estimate corrected by 2.1, retained as a lesson.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Column A: eight socket.io rules that apply to any repo.</li><li>Column B: five measurements specific to this repo — re-run them yourself.</li><li>Column C: six intuitions that lost to measurement.</li><li>A measured number is only as portable as the sentence describing how it was taken.</li><li>The 0.2 estimation error, corrected in 2.1, is kept as a lesson in its own right.</li></ul>

<h3>Sources</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Socket.IO documentation</span><span class="lc-sub">socket.io/docs/v4 — the main source for column A.</span></span></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1</span>
<h2>Cái SỐNG QUA đo lường</h2>
<p class="lead">Mười chương tạo ra con số, pattern, và claim. Một số đúng ở mọi socket.io project. Một số là property của KHO NÀY. Một số là thứ tôi tin từ đầu mà đo lường chứng minh sai. Bài này sắp mọi thứ vào ba cột đó.</p>

<h3>Cột A — LUÔN ĐÚNG</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Socket.IO là 4 tầng</span><span class="lz-lnote">Wire → engine.io → socket.io → your code. Mọi bug diagnose theo tầng. Bài 0.1</span></div>
<div class="lz-layer"><span class="lz-lname">Client để mặc định bắt đầu bằng polling</span><span class="lz-lnote">Sau đó upgrade WebSocket nếu proxy cho phép. Client tự đặt <code>transports</code> thì bắt đầu bằng phần tử đầu. Bài 0.2</span></div>
<div class="lz-layer"><span class="lz-lname">Two sids: engine.io ≠ socket.io</span><span class="lz-lnote">socket.id vs socket.conn.id. Một engine.io connection nuôi nhiều namespace. Bài 0.3</span></div>
<div class="lz-layer"><span class="lz-lname">Default là at-most-once</span><span class="lz-lnote">Emit fire-and-forget. Không exception khi packet mất. Bài 6.1</span></div>
<div class="lz-layer"><span class="lz-lname">io.to(A).to(B) là union</span><span class="lz-lnote">A HOẶC B, mỗi socket một lần — giống <code>[A, B]</code>; không có toán tử giao. Bài 3.1</span></div>
<div class="lz-layer"><span class="lz-lname">Sid đổi ở reconnect</span><span class="lz-lnote">Track state theo userId, không socket.id. Bài 1.3 + 1.5</span></div>
<div class="lz-layer"><span class="lz-lname">Redis adapter ≠ sticky sessions</span><span class="lz-lnote">Cluster cần CẢ HAI. Adapter broadcast cross-worker, sticky routes polling to same worker. Bài 2.3 + 5.1</span></div>
<div class="lz-layer"><span class="lz-lname">WebRTC media KHÔNG qua socket.io</span><span class="lz-lnote">Socket.io chỉ signalling (2 KB, 5-20 packets — đo ở 7.1 cho cuộc gọi video: 28 khung, 30.622 B). Media qua RTP/UDP P2P. Bài 7.1</span></div>
</div>

<h3>Cột B — CHỈ ĐÚNG KHI ĐO</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Kho này: pingInterval 25s, pingTimeout 60s</span><span class="lz-lnote">Kho khác đặt khác. Đo lại; nguyên tắc &quot;pingInterval &lt; proxy_read_timeout&quot; luôn đúng. Bài 2.2</span></div>
<div class="lz-layer"><span class="lz-lname">Audience trung bình 30 (friends + thread peers)</span><span class="lz-lnote">Kho khác sẽ khác — có thể 5 (tight-knit app) hoặc 300 (open social). Nhưng nguyên tắc emitPresenceTo(audience) thay io.emit luôn đúng. Bài 4.1</span></div>
<div class="lz-layer"><span class="lz-lname">Kho có 3 WS servers</span><span class="lz-lnote">socket.io + Hocuspocus + raw ws. Đo trên kho bạn — có thể chỉ 1 (đủ) hoặc 5 (thừa)</span></div>
<div class="lz-layer"><span class="lz-lname">device.gateway.ts 1.035 dòng</span><span class="lz-lnote">Kho không có device sẽ khác. Nếu có, cost ~1000 dòng để bridge raw ws + socket.io là hợp lý. Bài 9.1</span></div>
<div class="lz-layer"><span class="lz-lname">Handshake 26ms + 9ms cho connect</span><span class="lz-lnote">Latency phụ thuộc network. VN → SG data center thường 30-100ms. Local sandbox nhanh hơn</span></div>
</div>

<h3>Cột C — LUÔN SAI (trực giác vs đo lường)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;transport array quyết thứ tự thử&quot;</span><span class="lz-lnote">ĐÚNG MỘT NỬA. Ở client thì đúng: kho đặt <code>[&#39;websocket&#39;, &#39;polling&#39;]</code> nên mở WebSocket trước — nhưng engine.io-client 6.6 không thử phần tử thứ hai nếu thiếu <code>tryAllTransports: true</code>. Ở server, mảng chỉ khai báo cái được PHÉP. Bài 0.2, 10.2</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;polling nặng hơn WebSocket 133×&quot;</span><span class="lz-lnote">SAI OVER-SIMPLIFICATION. Ở TẦNG socket.io, giống nhau. Overhead thật ở HTTP header per poll cycle, 2.7-133× tuỳ burstiness. Bài 2.1 sửa lại 0.2</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;socket.io reliable delivery vì WebSocket TCP bảo đảm&quot;</span><span class="lz-lnote">SAI. TCP bảo đảm TRONG connection. Nếu connection break, packet trong-flight MẤT. Reconnect KHÔNG replay. Bài 6.1</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;disconnect nghĩa là user offline&quot;</span><span class="lz-lnote">SAI. User có thể mở 3 tab — đóng 1 tab không offline. Cần reference counting (Set&lt;socketId&gt; per userId). Bài 4.3</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;Redis adapter thay sticky sessions&quot;</span><span class="lz-lnote">SAI. Adapter broadcast cross-worker. Sticky routes polling. Hai vấn đề khác nhau. Bài 2.3</span></div>
<div class="lz-layer"><span class="lz-lname">TRỰC GIÁC: &quot;stream video qua socket.io emit binary&quot;</span><span class="lz-lnote">SAI, và đắt. Cost 8 Mbps qua server + latency 100-500ms + không có jitter buffer. WebRTC là answer. Bài 7.1</span></div>
</div>

<h3>Một phép đo tôi ĐÃ LÀM SAI</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">Bài 0.2 &quot;133×&quot;</span><span class="lz-nsub">ước lượng quá đơn giản</span></span>
<span class="lz-nbody">Tôi tính bằng phép nhân đơn giản (800 byte header / 6 byte WS frame = 133) mà không đo. Bài 2.1 chạy probe thật: ở TẦNG socket.io giống nhau, overhead ở HTTP header. Con số &quot;133×&quot; ĐÚNG chiều nhưng SAI cơ chế. Giữ lại trong khoá học vì bài học &quot;số phải có phép đo đi kèm&quot; đáng ghi.</span>
</div>
</div>

<div class="callout ok">
<p><strong>Giữ lỗi của tôi trong khoá là cố ý.</strong> Mọi engineer đo lường sai lúc nào đó. Học cách vấp là học cách không vấp nữa. Bài 2.1 tài liệu chính xác lỗi tôi làm và cách sửa.</p>
</div>

<h3>Cách dùng bảng ba cột ở kho CỦA BẠN</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Cột A áp thẳng</span><span class="lz-d">Không cần đo. Nếu socket.io 4.x vẫn là công cụ, mọi câu trong cột A đúng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cột B đo lại</span><span class="lz-d">Chạy probe của Chương 0-9 trên kho bạn. Số bạn khác, nhưng nguyên tắc thường giống.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Cột C là danh sách kiểm khi hoài nghi</span><span class="lz-d">Trước khi viết PR dựa trên trực giác về socket.io, đối chiếu cột C. Nếu match, đo lại.</span></div>
</div>

<div class="callout">
<p><strong>Một câu.</strong> Tám điều trong cột A là quy luật socket.io áp cho mọi kho; năm điều trong cột B là phép đo của kho này bạn phải chạy lại; sáu điều trong cột C là trực giác thua đo lường — bao gồm một lỗi ước lượng của tôi ở bài 0.2 mà bài 2.1 sửa và giữ lại làm bài học.</p>
</div>

<div class="pitfall">
<p><strong>Bẫy — trích một con số ở Cột B mà bỏ mất cái điều kiện đã làm nó đúng.</strong> &quot;WebSocket nhẹ hơn polling 40 lần&quot; là đo với một cỡ dữ liệu cụ thể, một bộ header cụ thể, và một chu kỳ hỏi cụ thể. Giảm chu kỳ hỏi đi một nửa hoặc gửi một thông điệp 4 KB là cái tỷ lệ đó dịch đi cả một bậc độ lớn. Đó là lý do bài này có ba cột chứ không phải một danh sách sự kiện: Cột A sống sót qua mọi điều kiện, Cột B chỉ sống sót qua điều kiện của chính nó, và Cột C là thứ xảy ra khi một khẳng định Cột B đánh mất cái chú thích của nó. Cái phép đo mà bài này thừa nhận là đã làm sai chính là lời nhắc thành thật — một con số chỉ mang đi được xa bằng đúng cái câu mô tả nó đã được đo ra sao.</p>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Từ cột A, liệt kê hai quy luật socket.io bạn áp được cho BẤT KỲ project nào mà không cần đo lại.</li>
<li>Chọn một con số cột B và viết đúng điều kiện nó đúng — rồi gọi tên một thay đổi sẽ làm nó dịch đi.</li>
<li>Giải thích lỗi ước lượng cột C ở bài 0.2 mà 2.1 sửa, và vì sao nó được giữ lại thay vì xoá.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn phân biệt được một quy luật mang đi được (A) với một phép đo riêng của kho (B) và gọi tên một trực giác đã thua dữ liệu (C).</p></div>

<h3>🔬 Đo thật: ba cột, chạy lại ngày 14/11/2026</h3>
<p>Cột A trên socket.io 4.8.3 (một server bật <code>connectionStateRecovery</code>, một server mặc định), rồi cột B đọc lại trên kho hôm nay:</p>
<div class="out">$ node song.mjs      # chạy lại các khẳng định của bài 11.1: socket.io 4.8.3 thật + kho hôm nay
A engine.io sid ≠ socket.io id                         ⇒ lTJ0q2… ≠ j7c4zk… · ĐÚNG
A "luôn bắt đầu bằng polling" — client mặc định        ⇒ transport mở đầu: polling
C "luôn bắt đầu bằng polling" — client ['websocket','polling'] (kho) ⇒ transport mở đầu: websocket
A io.to(A).to(B): socket ở cả A và B nhận mấy lần      ⇒ 1 lần
A sid sau khi nối lại (mặc định)                       ⇒ ĐỔI · recovered=false
A sid sau khi nối lại (connectionStateRecovery)        ⇒ GIỮ NGUYÊN · recovered=true
A 5 tin phát lúc client đang rớt (mặc định)            ⇒ nhận 0/5
A 5 tin phát lúc client đang rớt (connectionStateRecovery) ⇒ nhận 5/5
B kho: pingInterval / pingTimeout                      ⇒ pingInterval: 25000 pingTimeout: 60000
B kho: điểm cuối WebSocket gắn vào server HTTP         ⇒ 4 (bài 11.1 nói 3)
B kho: device.gateway.ts                               ⇒ 1113 dòng (bài 11.1 nói 1.035)
B kho: mọi tệp gateway (không tính test)               ⇒ 4000 dòng · 8 tệp</div>
<div class="callout info"><p><strong>Cột A phải viết kèm điều kiện.</strong> “Bắt đầu bằng polling” chỉ đúng với client mặc định. “Sid đổi khi nối lại” và “nối lại không phát lại” chỉ đúng khi <em>không</em> bật <code>connectionStateRecovery</code>: bật lên thì sid giữ nguyên và nhận đủ 5/5 tin lúc vắng (client phải đã nhận ít nhất một tin, và mạng phải đứt đột ngột). Cột B đã trôi: 4 điểm cuối WebSocket (bài nói 3), <code>device.gateway.ts</code> 1.113 dòng (bài nói 1.035), mã gateway 4.000 dòng trong 8 tệp.</p></div>
<p>Đo lường đã sửa bao nhiêu — sổ chạy thật của khoá, và kho:</p>
<div class="out">$ awk '/^## 5\\./,/^## 6\\./' KE-HOACH-SOCKET-IO.md | grep -cE "^- [0-9]+\\.[0-9]:"     # sổ chạy thật của khoá: bao nhiêu bài có chỗ bị đo sửa
50
$ awk '/^## 5\\./,/^## 6\\./' KE-HOACH-SOCKET-IO.md | grep -oE "\\bSAI\\b" | wc -l     # bao nhiêu khẳng định bị ghi thẳng là SAI
      32</div>
<div class="out">$ git log --since=2026-11-13 --format='%h %ad %s' --date=short -- src/socket src/index.ts frontend/src/store/messagingStore.ts | grep fix | cut -c1-110
ce69e2c7f 2026-11-14 fix(shutdown): đóng cả hai kênh đồng soạn thảo Hocuspocus (ghi chú + Docs CT Work) khi tắ
82084b1e2 2026-11-13 fix(realtime): không bao giờ gắn Redis adapter MUỘN (Redis tắt lúc khởi động ⇒ getRedis t
3981e9a00 2026-11-13 fix(messenger): người bị chặn giữa phiên không còn nhận "đã offline" (lọc lại audience lú</div>
<h3>🔁 Tự chạy lại</h3>
<pre><code class="language-bash"><span class="tok-comment"># lab c11: song.mjs — chạy lại các khẳng định của bài trên socket.io 4.8.3 thật (cổng 19990 bật connectionStateRecovery, 19991 mặc định) + đọc lại kho</span>
node song.mjs
<span class="tok-comment"># đọc lại số của kho (cột B) trên kho CỦA BẠN:</span>
grep -oE 'ping(Interval|Timeout): [0-9]+' src/socket/*.ts ; wc -l src/socket/*.ts</code></pre>
<h3>🔗 Học sâu hơn ở khoá khác</h3>
<a class="link-card lien-ket-cheo" href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that" target="_blank" rel="noopener"><span class="lc-ico">🔭</span><span class="lc-body"><span class="lc-title">Observability · 1.4 — Một dòng log thật sự tốn bao nhiêu, đo thật</span><span class="lc-sub">Cùng thói quen: con số đi kèm câu mô tả cách đo</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/networking-for-developers/learn?lessonSlug=netdev-13-4-co-y-lam-hong" target="_blank" rel="noopener"><span class="lc-ico">🌐</span><span class="lc-body"><span class="lc-title">Networking for Developers · 13.4 — Cố tình làm hỏng rồi chẩn đoán</span><span class="lc-sub">Cách luyện để cột C luôn trung thực</span></span></a>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cột A</span><span class="v">Các quy luật socket.io đúng ở mọi kho.</span></div>
  <div class="kv"><span class="k">Cột B</span><span class="v">Các phép đo của kho này — tự chạy lại.</span></div>
  <div class="kv"><span class="k">Cột C</span><span class="v">Các trực giác đã thua đo lường.</span></div>
  <div class="kv"><span class="k">Điều kiện đo</span><span class="v">Payload, header và chu kỳ mà một con số được đo dưới đó.</span></div>
  <div class="kv"><span class="k">Khẳng định mang đi được</span><span class="v">Một quy luật cột A sống sót qua mọi điều kiện.</span></div>
  <div class="kv"><span class="k">Lỗi được giữ</span><span class="v">Ước lượng ở 0.2 do 2.1 sửa, giữ lại làm bài học.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Cột A: tám quy luật socket.io áp cho mọi kho.</li><li>Cột B: năm phép đo riêng của kho này — tự chạy lại.</li><li>Cột C: sáu trực giác đã thua đo lường.</li><li>Một con số đo được chỉ mang đi xa bằng đúng câu mô tả nó được đo ra sao.</li><li>Lỗi ước lượng ở 0.2, được sửa ở 2.1, giữ lại làm một bài học riêng.</li></ul>

<h3>Nguồn</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Socket.IO documentation</span><span class="lc-sub">socket.io/docs/v4 — nguồn chính cho cột A.</span></span></div>
</div>
`,
    },

    {
      title: '11.2 — Final exam|||11.2 — Đề thi cuối',
      slug: 'io-11-2-de-thi',
      type: 'QUIZ',
      description: 'Mười hai câu, mười tám phút. Rút từ mười chương đầu — sáu câu cơ chế (cột A), bốn câu đo lường (cột B), hai câu trực giác thua đo (cột C).',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Final exam</span>
<h2>Final exam</h2>
<p class="lead">Twelve questions across eleven chapters. Everything here was measured against the repo's own socket layer or read off a real wire capture.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">•</span><span class="lz-t">The threads that run through the whole course</span><span class="lz-d">Socket.IO is engine.io plus a protocol; one worker only knows its own sockets; the default delivery guarantee is at-most-once; and presence is where an O(N²) fan-out hides.</span></div>
<div class="lz-step"><span class="lz-k">•</span><span class="lz-t">The failures that are silent</span><span class="lz-d">A missing adapter, a dropped message with no ack, a namespace where a room belonged, a local socket count in a cluster — none of these raise an error. They give a wrong answer confidently, which is the shape of nearly every hard bug in this course.</span></div>
<div class="lz-step"><span class="lz-k">•</span><span class="lz-t">Where Socket.IO is the wrong tool</span><span class="lz-d">Documents want a CRDT. Microcontrollers want raw WebSocket. Media wants WebRTC and, for groups, an SFU. Knowing the boundary is as useful as knowing the API.</span></div>
</div>
<p>12 questions, 25 minutes. Answer from the mechanism, not from memory — every option is plausible if you are guessing.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài thi cuối</span>
<h2>Bài thi cuối</h2>
<p class="lead">Mười hai câu trải mười một chương. Mọi thứ ở đây đều được đo trên chính lớp socket của kho hoặc đọc ra từ một bản bắt gói thật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">•</span><span class="lz-t">Những sợi chỉ xuyên suốt cả khoá</span><span class="lz-d">Socket.IO là engine.io cộng một giao thức; một worker chỉ biết socket của chính nó; bảo đảm giao nhận mặc định là at-most-once; và presence là nơi một cú toả O(N²) ẩn mình.</span></div>
<div class="lz-step"><span class="lz-k">•</span><span class="lz-t">Những thất bại im lặng</span><span class="lz-d">Một adapter bị thiếu, một thông điệp rơi mà không có ack, một namespace ở chỗ lẽ ra là room, một phép đếm socket local trong cluster — không cái nào nêu lên lỗi. Chúng đưa ra một câu trả lời sai một cách tự tin, và đó là hình dạng của gần như mọi bug khó trong khoá này.</span></div>
<div class="lz-step"><span class="lz-k">•</span><span class="lz-t">Chỗ Socket.IO là công cụ sai</span><span class="lz-d">Tài liệu cần một CRDT. Vi điều khiển cần WebSocket thuần. Media cần WebRTC và, với nhóm, một SFU. Biết ranh giới cũng hữu ích ngang biết API.</span></div>
</div>
<p>12 câu, 25 phút. Hãy trả lời từ cơ chế, đừng trả lời từ trí nhớ — mọi phương án đều hợp lý nếu bạn đang đoán.</p>
</div>
`,
      quiz: {
        timeLimitSeconds: 1080,
        questions: [
          {
            question: 'You see raw wire frame `42["chat:msg",{}]`. Which layer emits each digit?|||Bạn thấy raw wire frame `42["chat:msg",{}]`. Tầng nào phát mỗi chữ số?',
            options: [
              '4 is Engine.IO MESSAGE and 2 is Socket.IO EVENT|||4 là MESSAGE của Engine.IO và 2 là EVENT của Socket.IO',
              '4 is Engine.IO OPEN and 2 is Socket.IO ACK|||4 là OPEN của Engine.IO và 2 là ACK của Socket.IO',
              '4 is Socket.IO EVENT and 2 is Engine.IO MESSAGE|||Socket.IO dùng 4 cho EVENT và Engine.IO dùng 2 cho MESSAGE',
              '4 is Socket.IO ACK and 2 is Engine.IO PING|||4 là ACK của Socket.IO và 2 là PING của Engine.IO',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'The Engine.IO envelope comes first. The Socket.IO event packet contains the event name and arguments.|||Gói bao Engine.IO đứng trước. Gói sự kiện Socket.IO chứa tên sự kiện và đối số.',
          },
          {
            question: 'With engine.io-client 6.6 and client transports: ["websocket", "polling"], what is tried first?|||Với engine.io-client 6.6 và transports: ["websocket", "polling"] ở client, transport nào được thử trước?',
            options: [
              'Polling, because the client always starts with HTTP|||Polling vì client luôn bắt đầu với HTTP',
              'WebSocket, because it comes first in the client list|||WebSocket vì đứng đầu danh sách client',
              'Both, because the client races all transports|||Cả hai vì client thử đồng thời mọi transport',
              'Either, because the server decides the order|||Một trong hai vì server quyết định thứ tự',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'The client tries the first configured transport. In the tested version, trying other transports after an initial failure requires tryAllTransports: true.|||Client thử transport đầu tiên đã cấu hình. Với phiên bản trong phép thử, muốn thử transport khác sau lần đầu lỗi cần tryAllTransports: true.',
          },
          {
            question: '`socket.id` and `socket.conn.id` differ. Why?|||`socket.id` và `socket.conn.id` khác. Vì sao?',
            options: [
              'They identify a namespace socket and its underlying connection|||Chúng nhận diện socket trong namespace và kết nối bên dưới',
              'They identify the connection before and after an upgrade|||Chúng nhận diện kết nối trước và sau nâng cấp',
              'They identify a logged-in user and a browser tab|||Chúng nhận diện người đăng nhập và tab trình duyệt',
              'They identify the current room and the previous room|||Chúng nhận diện room hiện tại và room trước đó',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'The namespace socket has its own ID even when several namespaces share one underlying connection.|||Socket trong namespace có ID riêng ngay cả khi nhiều namespace dùng chung kết nối bên dưới.',
          },
          {
            question: 'A client disconnects before receiving a server event. What happens by default?|||Client ngắt trước khi nhận sự kiện từ server. Mặc định điều gì xảy ra?',
            options: [
              'The event may be lost without replay|||Sự kiện có thể mất mà không được phát lại',
              'The server queues the event for the next connection|||Server xếp hàng sự kiện cho lần kết nối sau',
              'The server throws an exception on disconnect|||Server ném ngoại lệ khi ngắt kết nối',
              'The adapter stores the event for later delivery|||Adapter lưu sự kiện để gửi sau',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'A reconnect does not replay missed server events by default. Persist important data and fetch missed records separately.|||Kết nối lại mặc định không phát lại sự kiện server đã lỡ. Lưu dữ liệu quan trọng và lấy riêng bản ghi còn thiếu.',
          },
          {
            question: '`io.to("A").to("B").emit("x")` semantics?|||`io.to("A").to("B").emit("x")` semantics?',
            options: [
              'Every socket in either room receives the event once|||Mỗi socket thuộc ít nhất một room nhận một lần',
              'Only sockets belonging to both rooms receive it once|||Chỉ socket thuộc đồng thời hai room nhận một lần',
              'Only sockets in the first room receive it|||Chỉ socket trong room đầu tiên nhận được',
              'Sockets in both rooms receive it twice|||Socket thuộc hai room nhận hai lần',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'The adapter takes the union of rooms and delivers once to each matching socket.|||Adapter lấy hợp các room và gửi một lần cho mỗi socket khớp.',
          },
          {
            question: 'Which key keeps user-level state across reconnects when socket.id changes?|||Key nào giữ trạng thái cấp người dùng qua các lần kết nối lại khi socket.id đổi?',
            options: [
              'By authenticated user ID|||Theo ID người dùng đã xác thực',
              'By the current socket ID|||Theo ID socket hiện tại',
              'By the current transport ID|||Theo ID transport hiện tại',
              'By the latest connection timestamp|||Theo timestamp kết nối gần nhất',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'A user can have several sockets over time or across tabs. The authenticated identity remains stable.|||Người dùng có thể có nhiều socket qua thời gian hoặc giữa các tab. Danh tính đã xác thực vẫn ổn định.',
          },
          {
            question: '4-worker cluster, no sticky sessions. What happens to polling clients?|||Cluster 4 worker, không sticky. Polling client bị gì?',
            options: [
              'A request can reach a worker with no matching sid|||Request có thể đến worker không biết sid đó',
              'The adapter migrates each session to a new worker|||Adapter chuyển từng phiên sang worker mới',
              'The proxy retries every request on the original worker|||Proxy thử lại mọi request trên worker ban đầu',
              'The client routes requests based on its namespace|||Client định tuyến request theo namespace',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'Without affinity the next polling request can reach a worker that lacks the session and returns HTTP 400.|||Thiếu định tuyến cố định, request polling kế có thể tới worker không có phiên và nhận HTTP 400.',
          },
          {
            question: '10,000 users reconnect one at a time. Each reconnect broadcasts to everyone already back including the sender. How many deliveries?|||10.000 người lần lượt kết nối lại. Mỗi lần đều broadcast tới những người đã về gồm cả người gửi. Có bao nhiêu lượt gửi?',
            options: [
              'About 50 million deliveries, growing quadratically|||Khoảng 50 triệu lượt gửi, tăng theo bậc hai',
              'About 10,000 deliveries, growing linearly|||Khoảng 10.000 lượt gửi, tăng tuyến tính',
              'About 100 million deliveries to a fixed audience|||Khoảng 100 triệu lượt gửi tới nhóm cố định',
              'About 5,000 deliveries with batching by default|||Khoảng 5.000 lượt gửi nhờ mặc định gom nhóm',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'The sum from 1 through 10,000 is 50,005,000. Restricting each broadcast to interested contacts reduces fan-out.|||Tổng từ 1 đến 10.000 là 50.005.000. Chỉ broadcast tới liên hệ cần nhận sẽ giảm số lượt gửi.',
          },
          {
            question: 'What is the payment risk if retries use no idempotency key?|||Thanh toán có rủi ro gì nếu thử lại mà không dùng idempotency key?',
            options: [
              'A lost ack can lead to a duplicate charge on retry|||Mất ack có thể dẫn tới tính tiền trùng khi thử lại',
              'A lost ack always cancels the original charge|||Mất ack luôn huỷ khoản thu ban đầu',
              'A retry automatically reuses the server’s transaction ID|||Lần thử lại tự dùng lại ID giao dịch của server',
              'A retry is safe whenever the transport is WebSocket|||Thử lại luôn an toàn khi transport là WebSocket',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'The first payment may have succeeded even though the acknowledgement never arrived. Deduplicate retries using a stable key.|||Thanh toán đầu có thể đã thành công dù ack không tới. Dùng key ổn định để nhận diện lượt thử lại.',
          },
          {
            question: 'How does media travel in a WebRTC call with a direct ICE route?|||Media đi thế nào trong cuộc gọi WebRTC có đường ICE trực tiếp?',
            options: [
              'Over WebRTC directly between peers|||Qua WebRTC trực tiếp giữa hai peer',
              'Over Socket.IO as binary events|||Qua Socket.IO dưới dạng sự kiện nhị phân',
              'Over the signalling channel as SDP messages|||Qua kênh signalling dưới dạng message SDP',
              'Over HTTP as polling responses|||Qua HTTP dưới dạng phản hồi polling',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'The signalling channel negotiates the session. WebRTC carries media directly when the selected path allows it.|||Kênh signalling thương lượng phiên. WebRTC truyền media trực tiếp khi đường đã chọn cho phép.',
          },
          {
            question: 'What uplink demand does a four-peer video mesh place on each participant?|||Mạng video mesh bốn peer yêu cầu mỗi người gửi bao nhiêu luồng?',
            options: [
              'Each peer sends three outgoing video streams|||Mỗi peer gửi ba luồng video đi',
              'Each peer sends one stream to the signalling server|||Mỗi peer gửi một luồng tới server signalling',
              'Each peer sends four streams including a local copy|||Mỗi peer gửi bốn luồng gồm cả bản cục bộ',
              'Each peer sends only to the active speaker|||Mỗi peer chỉ gửi tới người đang nói',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'Each peer sends video to three others. A forwarding server can reduce the number of uploads per participant.|||Mỗi peer gửi video tới ba người khác. Server chuyển tiếp có thể giảm số luồng tải lên của từng người.',
          },
          {
            question: 'In the lesson’s diagnostic sequence, what comes first when the client misses events?|||Trong quy trình chẩn đoán của bài, kiểm tra gì đầu tiên khi client bỏ lỡ sự kiện?',
            options: [
              'Check whether the client is connected|||Kiểm tra client đã kết nối chưa',
              'Check whether the UI applied the state update|||Kiểm tra UI đã áp dụng cập nhật state chưa',
              'Check whether the event handler ran|||Kiểm tra handler sự kiện đã chạy chưa',
              'Check whether the server emitted to the right room|||Kiểm tra server đã phát tới đúng room chưa',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'Start with the connection, then check the wire event, the handler and the expected side effect.|||Bắt đầu từ kết nối rồi kiểm tra sự kiện trên đường truyền, handler và tác động mong đợi.',
          },
        ],
      },
    },

  ],
};
