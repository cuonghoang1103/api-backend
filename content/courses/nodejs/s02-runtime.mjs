/**
 * Node.js — Chương 2: Bên trong runtime (V8, libuv, event loop).
 * MỌI con số trong bài đều đo THẬT trên Node v22.21.0 (máy 10 nhân).
 */
import G021 from './giang/node-02-1.mjs';

import G022 from './giang/node-02-2.mjs';
import G023 from './giang/node-02-3.mjs';
import G024 from './giang/node-02-4.mjs';
import G025 from './giang/node-02-5.mjs';
const REF = '?ref=%2Fcourses%2Fnodejs%2Flearn&reflabel=Node.js';

export default {
  title: 'Chapter 2 — Inside the Node.js runtime|||Chương 2 — Bên trong Node.js runtime',
  description: 'V8, libuv và event loop: vì sao Node nhanh, khi nào nó đứng hình, và cách đo bằng số thật.',
  lessons: [
    /* ─────────────────────────── 2.1 ─────────────────────────── */
    {
      title: '2.1 — What Node.js actually is|||2.1 — Node.js thật ra là cái gì',
      slug: 'nodejs-2-1-runtime-la-gi',
      type: 'VIDEO',
      description: 'V8 + libuv + lớp nối C++: bên trong Node có gì, và "đơn luồng" thật sự nghĩa là gì.',
      content: `${G021}

<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1</span>
<h2>What Node.js actually is</h2>
<p class="lead">Node.js is not a language and not a framework. It is a <strong>runtime</strong>: a program that can execute JavaScript outside a browser, plus a set of libraries for things browsers deliberately forbid — reading files, opening sockets, spawning processes.</p>

<h3>Three parts in one box</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Your JavaScript</span><span class="lz-lnote">your code + npm packages</span></div>
  <div class="lz-layer"><span class="lz-lname">Node standard library</span><span class="lz-lnote">fs, http, crypto… written in JS</span></div>
  <div class="lz-layer"><span class="lz-lname">C++ bindings</span><span class="lz-lnote">the bridge from JS down to the OS</span></div>
  <div class="lz-layer"><span class="lz-lname">V8</span><span class="lz-lnote">compiles &amp; runs JavaScript (same engine as Chrome)</span></div>
  <div class="lz-layer"><span class="lz-lname">libuv</span><span class="lz-lnote">event loop + thread pool + async I/O</span></div>
  <div class="lz-layer"><span class="lz-lname">Operating system</span><span class="lz-lnote">files, network, processes</span></div>
</div>
<p>You can see both engines from inside your own program:</p>
<pre><code class="language-bash">node -p <span class="tok-string">"process.versions.v8"</span>
node -p <span class="tok-string">"process.versions.uv"</span></code></pre>
<div class="out">12.4.254.21-node.33
1.51.0</div>
<div class="kv-grid">
  <div class="kv"><span class="k">V8</span><span class="v">Turns your JavaScript into machine code and runs it. Handles memory and garbage collection. Knows nothing about files or networks.</span></div>
  <div class="kv"><span class="k">libuv</span><span class="v">A C library that provides the event loop, asynchronous file/network I/O, and a small thread pool. This is what makes Node "non-blocking".</span></div>
  <div class="kv"><span class="k">Bindings</span><span class="v">Glue code so <code>fs.readFile</code> in JavaScript ends up calling the operating system, then hands the result back to V8.</span></div>
</div>

<h3>"Single-threaded" — precisely what that means</h3>
<p>The sentence "Node is single-threaded" is true and misleading at the same time. Precisely:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">True</span><span class="v">There is ONE thread running your JavaScript. Two lines of your code never execute simultaneously — so you never need locks or mutexes on your own variables.</span></div>
  <div class="kv"><span class="k">Also true</span><span class="v">Node itself uses SEVERAL threads underneath: libuv keeps a thread pool (4 by default) for file I/O, DNS and crypto. You will measure it in lesson 2.4.</span></div>
  <div class="kv"><span class="k">Consequence</span><span class="v">Waiting is free — the one thread starts thousands of I/O operations and gets on with other work. But computing is expensive — while your code calculates, nothing else in the process can run.</span></div>
</div>
<div class="callout ok">This is the whole trade-off of Node in one line: <strong>brilliant at waiting, terrible at thinking</strong>. An API that spends its time waiting on a database, another API or the disk is exactly the right job. Video encoding, image resizing or password hashing in a tight loop is exactly the wrong one — unless you move it off the main thread (lesson 2.5).</div>

<h3>Where the request actually goes</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Request arrives</div><div class="lz-d">libuv sees the socket become readable</div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Your handler runs</div><div class="lz-d">on the single JS thread, in V8</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">You await the DB</div><div class="lz-d">handler pauses, thread is FREE for others</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">Result comes back</div><div class="lz-d">libuv queues your continuation</div></div>
  <div class="lz-step"><div class="lz-k">5</div><div class="lz-t">Response sent</div><div class="lz-d">handler resumes and finishes</div></div>
</div>
<p>Step 3 is the magic. In a thread-per-request server (classic PHP or Java), that waiting thread sits idle and consumes memory. In Node the same thread immediately picks up the next request. That is why a single Node process can hold tens of thousands of open connections.</p>
<div class="note-ct">This site runs a single Node process per container. It comfortably serves the API, WebSocket chat and file streaming from that one process — precisely because almost everything it does is <em>waiting</em>: for PostgreSQL, for Redis, for Cloudflare R2. The moments it does real computing (image processing) are the moments that need care.</div>
<div class="pitfall">
<p><strong>Trap — reading "single-threaded" as "Node uses one thread".</strong> One thread runs <em>your JavaScript</em>. Underneath, libuv keeps a thread pool — four by default — that handles filesystem work, DNS lookups and some crypto, and the OS handles the network sockets. So a program that feels single-threaded can be saturating four hidden threads, and a CPU-heavy <code>pbkdf2</code> on every login exhausts that pool and stalls every unrelated <code>fs.readFile</code> in the process. The number to know is <code>UV_THREADPOOL_SIZE</code>, and the symptom is filesystem latency rising when nothing about the disk changed.</p>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/cli.html#uv_threadpool_sizesize" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">Node.js — UV_THREADPOOL_SIZE</span><span class="lc-sub">The one environment variable behind the hidden thread pool, and what it defaults to.</span></span>
</a>
<a class="link-card dl" href="https://docs.libuv.org/en/v1.x/design.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">libuv — design overview</span><span class="lc-sub">What actually runs the event loop, and which operations go to the pool rather than the OS.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node -p "process.versions"</code> and point to the three parts the lesson named: V8, uv (libuv), and the Node version wrapping them.</li>
<li>Explain in one sentence what "single-threaded" means here — and what libuv still does on other threads.</li>
<li>Trace, in words, where an incoming HTTP request actually goes: JS on the main thread, then I/O handed to libuv, then the callback back on the loop.</li>
</ol>
<p><strong>Done when:</strong> you can name V8, libuv and the C++ bindings, and say precisely what single-threaded does and does not mean.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">V8</span><span class="v">The engine that compiles and runs your JavaScript.</span></div>
  <div class="kv"><span class="k">libuv</span><span class="v">The C library providing the event loop, async I/O and a thread pool.</span></div>
  <div class="kv"><span class="k">C++ bindings</span><span class="v">The glue exposing libuv and OS features to JavaScript.</span></div>
  <div class="kv"><span class="k">Single-threaded</span><span class="v">Your JS runs on one thread; I/O happens elsewhere.</span></div>
  <div class="kv"><span class="k">Thread pool</span><span class="v">libuv worker threads that handle certain blocking operations.</span></div>
  <div class="kv"><span class="k">Runtime</span><span class="v">The whole box: V8 + libuv + bindings that make Node.js.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Node.js is V8 plus libuv plus C++ bindings packaged as one runtime.</li><li>"Single-threaded" means your JavaScript runs on one thread — not that everything does.</li><li>libuv handles async I/O and keeps a thread pool for certain blocking work.</li><li>A request runs JS on the main thread, hands I/O to libuv, and resumes via a callback.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1</span>
<h2>Node.js thật ra là cái gì</h2>
<p class="lead">Node.js không phải ngôn ngữ, cũng không phải framework. Nó là một <strong>runtime</strong>: một chương trình có khả năng chạy JavaScript bên ngoài trình duyệt, kèm theo bộ thư viện làm những việc mà trình duyệt cố tình cấm — đọc file, mở socket, sinh tiến trình.</p>

<h3>Ba phần trong một hộp</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">JavaScript của bạn</span><span class="lz-lnote">code của bạn + các gói npm</span></div>
  <div class="lz-layer"><span class="lz-lname">Thư viện chuẩn của Node</span><span class="lz-lnote">fs, http, crypto… viết bằng JS</span></div>
  <div class="lz-layer"><span class="lz-lname">Lớp nối C++</span><span class="lz-lnote">cây cầu từ JS xuống hệ điều hành</span></div>
  <div class="lz-layer"><span class="lz-lname">V8</span><span class="lz-lnote">biên dịch &amp; chạy JavaScript (đúng engine của Chrome)</span></div>
  <div class="lz-layer"><span class="lz-lname">libuv</span><span class="lz-lnote">event loop + thread pool + I/O bất đồng bộ</span></div>
  <div class="lz-layer"><span class="lz-lname">Hệ điều hành</span><span class="lz-lnote">file, mạng, tiến trình</span></div>
</div>
<p>Bạn nhìn thấy được cả hai động cơ này ngay từ trong chương trình của mình:</p>
<pre><code class="language-bash">node -p <span class="tok-string">"process.versions.v8"</span>
node -p <span class="tok-string">"process.versions.uv"</span></code></pre>
<div class="out">12.4.254.21-node.33
1.51.0</div>
<div class="kv-grid">
  <div class="kv"><span class="k">V8</span><span class="v">Biến JavaScript của bạn thành mã máy rồi chạy. Lo việc cấp phát bộ nhớ và thu gom rác. Hoàn toàn không biết gì về file hay mạng.</span></div>
  <div class="kv"><span class="k">libuv</span><span class="v">Thư viện C cung cấp event loop, I/O file/mạng bất đồng bộ và một thread pool nhỏ. Đây mới là thứ làm Node "không chặn".</span></div>
  <div class="kv"><span class="k">Lớp nối</span><span class="v">Đoạn code keo dán để <code>fs.readFile</code> trong JavaScript rốt cuộc gọi xuống hệ điều hành, rồi trả kết quả ngược lên cho V8.</span></div>
</div>

<h3>"Đơn luồng" — chính xác thì nghĩa là gì</h3>
<p>Câu "Node là đơn luồng" vừa đúng vừa dễ gây hiểu lầm. Nói cho chính xác:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Đúng</span><span class="v">Chỉ có MỘT luồng chạy JavaScript của bạn. Hai dòng code của bạn không bao giờ chạy đồng thời — nên bạn chẳng cần khoá hay mutex cho biến của mình.</span></div>
  <div class="kv"><span class="k">Cũng đúng</span><span class="v">Bản thân Node dùng NHIỀU luồng bên dưới: libuv giữ một thread pool (mặc định 4) cho I/O file, DNS và crypto. Bài 2.4 bạn sẽ tự đo được nó.</span></div>
  <div class="kv"><span class="k">Hệ quả</span><span class="v">Chờ đợi thì miễn phí — một luồng khởi động hàng nghìn thao tác I/O rồi đi làm việc khác. Nhưng tính toán thì đắt — trong lúc code bạn tính, không gì khác trong tiến trình chạy được.</span></div>
</div>
<div class="callout ok">Toàn bộ đánh đổi của Node gói trong một câu: <strong>xuất sắc khi chờ, thảm hoạ khi nghĩ</strong>. Một API dành phần lớn thời gian chờ database, chờ API khác hay chờ ổ đĩa chính là việc hợp với nó. Mã hoá video, resize ảnh hay băm mật khẩu trong vòng lặp dày đặc thì hoàn toàn ngược lại — trừ khi bạn đẩy nó ra khỏi luồng chính (bài 2.5).</div>

<h3>Một request thực sự đi đâu</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Request tới</div><div class="lz-d">libuv thấy socket có dữ liệu đọc được</div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Handler của bạn chạy</div><div class="lz-d">trên luồng JS duy nhất, bên trong V8</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">Bạn await database</div><div class="lz-d">handler tạm dừng, luồng RẢNH cho request khác</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">Kết quả quay về</div><div class="lz-d">libuv xếp phần tiếp theo của bạn vào hàng đợi</div></div>
  <div class="lz-step"><div class="lz-k">5</div><div class="lz-t">Trả phản hồi</div><div class="lz-d">handler chạy tiếp và kết thúc</div></div>
</div>
<p>Bước 3 mới là phép màu. Ở server kiểu một-luồng-một-request (PHP hay Java cổ điển), cái luồng đang chờ đó nằm không và vẫn ngốn bộ nhớ. Trong Node, đúng luồng ấy lập tức nhặt request kế tiếp. Đó là lý do một tiến trình Node duy nhất giữ được hàng chục nghìn kết nối mở.</p>
<div class="note-ct">Website này chạy một tiến trình Node duy nhất trong mỗi container. Nó phục vụ thoải mái cả API, chat WebSocket lẫn truyền file từ một tiến trình đó — chính vì gần như mọi việc nó làm đều là <em>chờ</em>: chờ PostgreSQL, chờ Redis, chờ Cloudflare R2. Những khoảnh khắc nó thực sự tính toán (xử lý ảnh) mới là lúc phải cẩn thận.</div>
<div class="pitfall">
<p><strong>Bẫy — đọc &quot;đơn luồng&quot; thành &quot;Node dùng một luồng&quot;.</strong> Một luồng chạy <em>JavaScript của bạn</em>. Bên dưới, libuv giữ một pool luồng — mặc định bốn cái — lo phần việc hệ tệp, tra DNS và một số phép mã hoá, còn hệ điều hành lo các socket mạng. Nên một chương trình có cảm giác đơn luồng vẫn có thể đang làm bão hoà bốn cái luồng ẩn, và một phép <code>pbkdf2</code> nặng CPU ở mỗi lần đăng nhập sẽ vắt cạn cái pool đó rồi làm nghẽn mọi <code>fs.readFile</code> chẳng liên quan trong cùng tiến trình. Con số cần biết là <code>UV_THREADPOOL_SIZE</code>, và triệu chứng là độ trễ hệ tệp tăng lên trong khi chẳng có gì về cái đĩa thay đổi cả.</p>
</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/cli.html#uv_threadpool_sizesize" target="_blank" rel="noopener">
  <span class="lc-ico">🧵</span>
  <span class="lc-body"><span class="lc-title">Node.js — UV_THREADPOOL_SIZE</span><span class="lc-sub">Một biến môi trường duy nhất đứng sau cái pool luồng ẩn, và giá trị mặc định của nó.</span></span>
</a>
<a class="link-card dl" href="https://docs.libuv.org/en/v1.x/design.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">libuv — tổng quan thiết kế</span><span class="lc-sub">Thứ thật sự chạy vòng lặp sự kiện, và thao tác nào đi vào pool thay vì đi ra hệ điều hành.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node -p "process.versions"</code> và chỉ ra ba phần bài đã nêu: V8, uv (libuv), và phiên bản Node bọc chúng.</li>
<li>Giải thích trong một câu "đơn luồng" ở đây nghĩa là gì — và libuv vẫn làm gì trên các luồng khác.</li>
<li>Lần theo, bằng lời, một request HTTP thật ra đi đâu: JS trên luồng chính, rồi I/O giao cho libuv, rồi callback quay lại event loop.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn gọi tên được V8, libuv và lớp nối C++, và nói chính xác đơn luồng nghĩa là gì và không là gì.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">V8</span><span class="v">Engine biên dịch và chạy JavaScript của bạn.</span></div>
  <div class="kv"><span class="k">libuv</span><span class="v">Thư viện C cung cấp event loop, I/O bất đồng bộ và một thread pool.</span></div>
  <div class="kv"><span class="k">Lớp nối C++</span><span class="v">Chất keo mở libuv và tính năng hệ điều hành ra cho JavaScript.</span></div>
  <div class="kv"><span class="k">Đơn luồng</span><span class="v">JS của bạn chạy trên một luồng; I/O xảy ra ở nơi khác.</span></div>
  <div class="kv"><span class="k">Thread pool</span><span class="v">Các luồng worker của libuv xử lý vài thao tác chặn.</span></div>
  <div class="kv"><span class="k">Runtime</span><span class="v">Cả cái hộp: V8 + libuv + lớp nối làm nên Node.js.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Node.js là V8 cộng libuv cộng lớp nối C++ đóng thành một runtime.</li><li>"Đơn luồng" nghĩa là JavaScript của bạn chạy trên một luồng — không phải mọi thứ.</li><li>libuv xử lý I/O bất đồng bộ và giữ một thread pool cho vài việc chặn.</li><li>Một request chạy JS trên luồng chính, giao I/O cho libuv, và tiếp tục qua callback.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 2.2 ─────────────────────────── */
    {
      title: '2.2 — The event loop, phase by phase|||2.2 — Event loop, đi qua từng pha',
      slug: 'nodejs-2-2-event-loop',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-2-event-loop.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-2-event-loop.jpg',
        scenario: 'nodejs-event-loop',
        durationSeconds: 40,
        caption: { en: "The event loop, phase by phase", vi: "Event loop, từng pha một" },
      },
      type: 'VIDEO',
      description: 'Sáu pha của vòng lặp, thứ tự thực thi thật, và vì sao setTimeout(0) vs setImmediate không đoán được.',
      content: `${G022}

<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2</span>
<h2>The event loop, phase by phase</h2>
<p class="lead">The event loop is a <code>while</code> loop that never stops: "is there any finished work? run its callback; otherwise wait". Each turn walks the same phases in the same order, over and over, until there is nothing left to wait for — at which point the process exits.</p>

<h3>The six phases</h3>
<div class="lz-map">
  <div class="lz-stage">One turn of the loop (classic numbering, used by the slides and the video)</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">timers</div><div class="lz-nsub">callbacks of setTimeout and setInterval whose time has come</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">pending callbacks</div><div class="lz-nsub">some system-level callbacks deferred from the previous turn</div></div></div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">idle / prepare</div><div class="lz-nsub">internal to Node — you never see this</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">poll</div><div class="lz-nsub">the heart: collect new I/O events, run their callbacks, and WAIT here when idle</div></div></div>
  <div class="lz-node"><div class="lz-badge">5</div><div class="lz-nbody"><div class="lz-ntitle">check</div><div class="lz-nsub">setImmediate callbacks run here</div></div></div>
  <div class="lz-node"><div class="lz-badge">6</div><div class="lz-nbody"><div class="lz-ntitle">close</div><div class="lz-nsub">cleanup, e.g. socket.on('close')</div></div></div>
</div>
<div class="callout warn"><p><strong>Version note — Node.js 20 and later (libuv 1.45+), so also Node 22 used in this course.</strong> The official guide says: "Starting with libuv 1.45.0 (Node.js 20), timers are run after the poll phase in each event loop iteration. In earlier versions, timers were run before polling." For backwards compatibility libuv still runs timers <em>once</em> before entering the loop. So on Node 22 the real order is: <code>timers</code> (once, at start-up) → then every turn: <code>pending</code> → <code>idle/prepare</code> → <code>poll</code> → <code>check</code> → <code>close</code> → <code>timers</code>. The numbering 1–6 above (and in the slides, recorded from the classic diagram) is the pre-Node-20 picture. The rules you use every day do not change: setTimeout callbacks run in the timers phase, setImmediate callbacks in the check phase, and check always comes right after poll. Source: <a href="https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick" target="_blank" rel="noopener">nodejs.org — The Node.js Event Loop</a> (checked 21/12/2026).</p></div>
<p>Two extra queues are not phases: <code>process.nextTick</code> and the microtask queue (Promises). Node drains them after <em>every single callback</em> finishes — not only between phases (since Node 11, timers and immediates also drain them one callback at a time). In a CommonJS file the nextTick queue is drained before the microtask queue. They are jumped to at every opportunity, which is why they always feel "instant".</p>

<h3>Prove the order yourself</h3>
<pre><code class="language-javascript"><span class="tok-function">console.log</span>(<span class="tok-string">'[1] sync: first line'</span>);
<span class="tok-function">setTimeout</span>(()  =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[5] setTimeout 0   — timers phase'</span>), <span class="tok-number">0</span>);
<span class="tok-function">setImmediate</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[6] setImmediate   — check phase'</span>));
Promise.<span class="tok-function">resolve</span>().<span class="tok-function">then</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[4] Promise.then   — microtask'</span>));
process.<span class="tok-function">nextTick</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[3] process.nextTick — its own queue, runs first'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'[2] sync: last line'</span>);</code></pre>
<div class="out">[1] sync: first line
[2] sync: last line
[3] process.nextTick — its own queue, runs first
[4] Promise.then   — microtask
[6] setImmediate   — check phase
[5] setTimeout 0   — timers phase</div>
<p>Read it carefully. All synchronous code finishes <strong>first</strong> — always. Then nextTick. Then microtasks. Only then does the loop start turning. And notice the last two came out in the "wrong" order…</p>
<div class="pitfall"><strong>ES module trap.</strong> Save the same code as <code>.mjs</code> (ES module, which is what we use from chapter 5 on) and the first four lines become <code>[1] [2] [4] [3]</code>: the Promise runs <em>before</em> <code>nextTick</code>. (The last two, <code>[5]</code> and <code>[6]</code>, can still come out in either order, exactly as in the next section.) Reason: an ES module's top-level code itself runs inside a microtask, so the microtask queue is still being drained when <code>nextTick</code> gets its turn. In a CommonJS <code>.js</code>/<code>.cjs</code> file, <code>nextTick</code> wins. Measured on Node 22.23.3.</div>

<h3>setTimeout(0) vs setImmediate: genuinely unpredictable</h3>
<p>Run the same two lines many times and the answer is not fixed. We ran them 300 times on a fast machine: <code>immediate</code> came first 292 times and <code>timeout</code> came first 8 times. It is not a coin flip, but you cannot predict which one you will get on any single run:</p>
<pre><code class="language-typescript"><span class="tok-function">setTimeout</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'timeout '</span>), <span class="tok-number">0</span>);
<span class="tok-function">setImmediate</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'immediate '</span>));</code></pre>
<div class="out">immediate timeout 
immediate timeout 
immediate timeout 
timeout immediate 
immediate timeout</div>
<p>Why? <code>setTimeout(fn, 0)</code> really means "after <em>at least</em> 1 ms": Node raises any delay below 1 ms to 1 ms, so there is no true 0. On Node 20+ libuv runs due timers once just before entering the loop. If the 1 ms deadline has already passed at that moment, the timeout prints first; if not, the timer waits until the end of the first turn, and the check phase (setImmediate) gets there first. Which case you hit depends on how long the process took to start — microseconds of luck. So the order flips randomly. The official guide calls this order "non-deterministic" outside an I/O cycle.</p>
<p>But inside an I/O callback the answer is <strong>always the same</strong>, because an I/O callback runs <em>inside</em> the poll phase, and <code>check</code> comes immediately after poll — before the loop reaches timers again:</p>
<pre><code class="language-typescript">fs.<span class="tok-function">readFile</span>(__filename, () =&gt; {
  <span class="tok-function">setTimeout</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'timeout '</span>), <span class="tok-number">0</span>);
  <span class="tok-function">setImmediate</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'immediate '</span>));
});</code></pre>
<div class="out">immediate timeout immediate timeout immediate timeout immediate timeout immediate timeout</div>
<div class="pitfall">Never write code whose correctness depends on <code>setTimeout(…, 0)</code> beating <code>setImmediate</code>, or on any timer ordering. If two things must happen in order, express that with <code>await</code> — not by hoping the scheduler cooperates. Timing-dependent code passes on your laptop and fails on the server under load.</div>

<h3>Why timers are never exact</h3>
<p><code>setTimeout(fn, 100)</code> promises "not earlier than 100 ms", never "exactly at 100 ms". If the loop is busy when the deadline arrives, your callback waits its turn. In lesson 2.4 you will measure a timer that should have fired every 100 ms arriving <strong>2873 ms</strong> late.</p>
<div class="note-ct">This matters for scheduled jobs. A "run every minute" timer in a busy process drifts. That is why real scheduling on this site uses cron-style jobs that check the clock, rather than counting on <code>setInterval</code> to stay accurate over hours.</div>
<a class="link-card dl" href="https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Node.js — The event loop, timers and nextTick</span><span class="lc-sub">The official phase-by-phase walkthrough this lesson follows.</span></span>
</a>
<a class="link-card dl" href="https://www.youtube.com/watch?v=cCOL7MC4Pl0" target="_blank" rel="noopener">
  <span class="lc-ico">🎥</span>
  <span class="lc-body"><span class="lc-title">Jake Archibald — In the loop</span><span class="lc-sub">The talk that made the browser and Node loops legible to a generation of developers.</span></span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in SDN302 — lesson 1.1: Node.js, the event loop &amp; modules</span><span class="lc-sub">If you took SDN302 on Academy, this part will feel familiar. Same: the event loop and why Node does not block while waiting for I/O. Different: Academy explains the event loop in simplified form; Courses walks through its phases. In this lesson we add: six phases, proving the run order yourself, setTimeout(0) vs setImmediate, why timers are never exact; lesson 2.4 also measures event-loop blocking with real numbers. If you have not taken SDN302, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN SDN302 LESSON →</span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Write a script mixing <code>setTimeout(fn, 0)</code>, <code>setImmediate(fn)</code>, a resolved Promise <code>.then</code>, and a synchronous log; predict the print order, then run it.</li>
<li>Run the <code>setTimeout(0)</code> vs <code>setImmediate</code> race several times and observe the order is not stable.</li>
<li>Explain why a timer set to 100 ms almost never fires at exactly 100 ms.</li>
</ol>
<p><strong>Done when:</strong> your predicted order matched the run for the deterministic parts, and you saw the timer-vs-immediate race flip.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event loop</span><span class="v">The cycle that picks what runs next across its phases.</span></div>
  <div class="kv"><span class="k">Phase</span><span class="v">One stage of the loop (timers, poll, check, close, ...).</span></div>
  <div class="kv"><span class="k">Timers phase</span><span class="v">Where setTimeout/setInterval callbacks run.</span></div>
  <div class="kv"><span class="k">Check phase</span><span class="v">Where setImmediate callbacks run.</span></div>
  <div class="kv"><span class="k">Poll phase</span><span class="v">Where I/O callbacks are processed and the loop may wait.</span></div>
  <div class="kv"><span class="k">Timer drift</span><span class="v">Timers fire at or after their delay, never earlier or exactly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>The event loop walks fixed phases each turn. On Node 20+ (libuv 1.45+): timers once at start-up, then pending → poll → check → close → timers every turn.</li><li>nextTick and microtasks are drained after every callback, not only between phases.</li><li>setTimeout callbacks run in the timers phase; setImmediate in the check phase.</li><li>setTimeout(0) vs setImmediate ordering is genuinely unpredictable outside I/O.</li><li>Timers fire at or after their delay, so they are never exact.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2</span>
<h2>Event loop, đi qua từng pha</h2>
<p class="lead">Event loop là một vòng <code>while</code> không bao giờ dừng: "có việc nào xong chưa? xong thì chạy callback của nó; chưa thì chờ". Mỗi vòng nó đi qua cùng các pha theo cùng một thứ tự, lặp đi lặp lại, cho tới khi không còn gì để chờ — lúc đó tiến trình thoát.</p>

<h3>Sáu pha</h3>
<div class="lz-map">
  <div class="lz-stage">Một vòng của loop (cách đánh số kinh điển, dùng trong slide và video)</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">timers</div><div class="lz-nsub">callback của setTimeout và setInterval đã tới hạn</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">pending callbacks</div><div class="lz-nsub">vài callback mức hệ thống bị hoãn từ vòng trước</div></div></div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">idle / prepare</div><div class="lz-nsub">nội bộ của Node — bạn không bao giờ thấy</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">poll</div><div class="lz-nsub">trái tim: gom sự kiện I/O mới, chạy callback của chúng, và NẰM CHỜ ở đây khi rảnh</div></div></div>
  <div class="lz-node"><div class="lz-badge">5</div><div class="lz-nbody"><div class="lz-ntitle">check</div><div class="lz-nsub">callback của setImmediate chạy ở đây</div></div></div>
  <div class="lz-node"><div class="lz-badge">6</div><div class="lz-nbody"><div class="lz-ntitle">close</div><div class="lz-nsub">dọn dẹp, ví dụ socket.on('close')</div></div></div>
</div>
<div class="callout warn"><p><strong>Ghi chú phiên bản — Node.js 20 trở lên (libuv 1.45+), tức cả Node 22 của khoá này.</strong> Tài liệu chính thức viết: "Starting with libuv 1.45.0 (Node.js 20), timers are run after the poll phase in each event loop iteration. In earlier versions, timers were run before polling." (Từ libuv 1.45.0, tức Node.js 20, timers chạy SAU pha poll trong mỗi vòng; bản cũ chạy timers TRƯỚC poll.) Để giữ tương thích, libuv vẫn chạy timers <em>một lần</em> trước khi vào vòng lặp. Vậy trên Node 22 thứ tự thật là: <code>timers</code> (một lần lúc khởi động) → rồi mỗi vòng: <code>pending</code> → <code>idle/prepare</code> → <code>poll</code> → <code>check</code> → <code>close</code> → <code>timers</code>. Cách đánh số 1–6 ở trên (và trong slide, dựng theo sơ đồ kinh điển) là bức tranh trước Node 20. Các luật dùng hằng ngày không đổi: callback setTimeout chạy ở pha timers, setImmediate ở pha check, và check luôn đứng ngay sau poll. Nguồn: <a href="https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick" target="_blank" rel="noopener">nodejs.org — The Node.js Event Loop</a> (kiểm 21/12/2026).</p></div>
<p>Có hai hàng đợi phụ không phải là pha: <code>process.nextTick</code> và hàng đợi microtask (Promise). Node xả cạn chúng sau <em>từng callback</em> chạy xong — không chỉ giữa các pha (từ Node 11, cả timers và setImmediate cũng xả sau từng callback một). Trong tệp CommonJS, hàng nextTick được xả trước hàng microtask. Chúng được nhảy vào ở mọi cơ hội, nên lúc nào cũng có cảm giác "tức thì".</p>

<h3>Tự chứng minh thứ tự</h3>
<pre><code class="language-javascript"><span class="tok-function">console.log</span>(<span class="tok-string">'[1] đồng bộ: dòng đầu'</span>);
<span class="tok-function">setTimeout</span>(()  =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[5] setTimeout 0   — pha timers'</span>), <span class="tok-number">0</span>);
<span class="tok-function">setImmediate</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[6] setImmediate   — pha check'</span>));
Promise.<span class="tok-function">resolve</span>().<span class="tok-function">then</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[4] Promise.then   — microtask'</span>));
process.<span class="tok-function">nextTick</span>(() =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'[3] process.nextTick — hàng đợi riêng, chạy trước'</span>));
<span class="tok-function">console.log</span>(<span class="tok-string">'[2] đồng bộ: dòng cuối'</span>);</code></pre>
<div class="out">[1] đồng bộ: dòng đầu
[2] đồng bộ: dòng cuối
[3] process.nextTick — hàng đợi riêng, chạy trước
[4] Promise.then   — microtask
[6] setImmediate   — pha check
[5] setTimeout 0   — pha timers</div>
<p>Hãy đọc kỹ. Toàn bộ code đồng bộ chạy xong <strong>trước tiên</strong> — luôn luôn. Rồi tới nextTick. Rồi microtask. Chỉ sau đó vòng lặp mới bắt đầu quay. Và để ý hai dòng cuối ra "sai" thứ tự…</p>
<div class="pitfall"><strong>Bẫy ES module.</strong> Lưu đúng đoạn mã đó thành <code>.mjs</code> (ES module, thứ ta dùng từ chương 5 trở đi) thì bốn dòng đầu thành <code>[1] [2] [4] [3]</code>: Promise chạy <em>trước</em> <code>nextTick</code>. (Hai dòng cuối <code>[5]</code> và <code>[6]</code> vẫn có thể ra theo thứ tự nào cũng được, y như mục ngay sau đây.) Lý do: bản thân mã cấp cao nhất của ES module chạy bên trong một microtask, nên hàng đợi microtask vẫn đang được xả khi tới lượt <code>nextTick</code>. Với file CommonJS <code>.js</code>/<code>.cjs</code> thì <code>nextTick</code> thắng. Đo thật trên Node 22.23.3.</div>

<h3>setTimeout(0) vs setImmediate: thật sự không đoán được</h3>
<p>Chạy đúng hai dòng đó nhiều lần thì kết quả không cố định. Chúng tôi chạy 300 lần trên một máy nhanh: <code>immediate</code> ra trước 292 lần, <code>timeout</code> ra trước 8 lần. Không phải tung đồng xu 50/50, nhưng bạn không thể đoán được lần chạy cụ thể nào sẽ ra gì:</p>
<pre><code class="language-typescript"><span class="tok-function">setTimeout</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'timeout '</span>), <span class="tok-number">0</span>);
<span class="tok-function">setImmediate</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'immediate '</span>));</code></pre>
<div class="out">immediate timeout 
immediate timeout 
immediate timeout 
timeout immediate 
immediate timeout</div>
<p>Vì sao? <code>setTimeout(fn, 0)</code> thật ra nghĩa là "sau <em>ít nhất</em> 1 mili giây": Node nâng mọi độ trễ dưới 1 ms lên thành 1 ms nên không có mốc 0 thật. Từ Node 20, libuv chạy các timer đã tới hạn một lần ngay trước khi vào vòng lặp. Nếu lúc đó hạn 1 ms đã trôi qua thì timeout in trước; nếu chưa, timer phải đợi tới cuối vòng đầu tiên, và pha check (setImmediate) tới trước. Rơi vào trường hợp nào phụ thuộc vào tiến trình khởi động mất bao lâu — vài micro giây may rủi. Nên thứ tự đảo lung tung. Tài liệu chính thức gọi thứ tự này là "non-deterministic" (không tất định) khi ở ngoài một chu kỳ I/O.</p>
<p>Nhưng bên trong một callback I/O thì câu trả lời <strong>luôn luôn như nhau</strong>, vì callback I/O chạy <em>ngay trong</em> pha poll, mà <code>check</code> nằm ngay sau poll — trước khi vòng lặp quay lại timers:</p>
<pre><code class="language-typescript">fs.<span class="tok-function">readFile</span>(__filename, () =&gt; {
  <span class="tok-function">setTimeout</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'timeout '</span>), <span class="tok-number">0</span>);
  <span class="tok-function">setImmediate</span>(() =&gt; process.stdout.<span class="tok-function">write</span>(<span class="tok-string">'immediate '</span>));
});</code></pre>
<div class="out">immediate timeout immediate timeout immediate timeout immediate timeout immediate timeout</div>
<div class="pitfall">Đừng bao giờ viết code mà tính đúng đắn của nó phụ thuộc vào việc <code>setTimeout(…, 0)</code> có thắng <code>setImmediate</code> hay không, hay phụ thuộc vào thứ tự bất kỳ của timer. Nếu hai việc buộc phải xảy ra theo thứ tự, hãy diễn đạt bằng <code>await</code> — chứ đừng hy vọng bộ lập lịch chiều mình. Code phụ thuộc thời điểm sẽ chạy ngon trên laptop và gãy trên server lúc tải cao.</div>

<h3>Vì sao timer không bao giờ chính xác</h3>
<p><code>setTimeout(fn, 100)</code> hứa "không sớm hơn 100 ms", chứ không bao giờ hứa "đúng 100 ms". Nếu vòng lặp đang bận lúc tới hạn, callback của bạn phải xếp hàng chờ. Ở bài 2.4 bạn sẽ tự đo một timer lẽ ra chạy mỗi 100 ms nhưng tới trễ <strong>2873 ms</strong>.</p>
<div class="note-ct">Điều này quan trọng với các job chạy theo lịch. Một timer kiểu "chạy mỗi phút" trong tiến trình bận sẽ trôi dạt dần. Đó là lý do việc hẹn giờ thật trên website này dùng job kiểu cron có kiểm tra đồng hồ, thay vì trông cậy <code>setInterval</code> giữ được độ chính xác suốt nhiều giờ.</div>
<a class="link-card dl" href="https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Node.js — Vòng lặp sự kiện, timer và nextTick</span><span class="lc-sub">Bản đi qua từng pha chính thức mà bài này đi theo.</span></span>
</a>
<a class="link-card dl" href="https://www.youtube.com/watch?v=cCOL7MC4Pl0" target="_blank" rel="noopener">
  <span class="lc-ico">🎥</span>
  <span class="lc-body"><span class="lc-title">Jake Archibald — In the loop</span><span class="lc-sub">Bài nói đã làm vòng lặp của trình duyệt và của Node trở nên dễ đọc với cả một thế hệ lập trình viên.</span></span>
</a>

<a class="link-card lien-ket-cheo" href="/courses/server-side-development-nodejs-express-mongodb/learn?lessonSlug=sdn302-1-1-node-event-loop" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở SDN302 — bài 1.1: Node.js, event loop &amp; module</span><span class="lc-sub">Nếu bạn đã học môn SDN302 ở Academy thì phần này không còn lạ. Giống: event loop và vì sao Node không bị chặn khi chờ I/O. Khác: Academy giải thích event loop ở dạng đơn giản hoá; Courses đi qua từng pha của nó. Ở bài này mình học thêm: sáu pha, tự chứng minh thứ tự chạy, setTimeout(0) so với setImmediate, vì sao timer không bao giờ chính xác; bài 2.4 còn đo chuyện chặn event loop bằng số thật. Chưa học SDN302 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI SDN302 →</span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Viết một script trộn <code>setTimeout(fn, 0)</code>, <code>setImmediate(fn)</code>, một Promise đã resolve <code>.then</code>, và một log đồng bộ; đoán thứ tự in, rồi chạy.</li>
<li>Chạy cuộc đua <code>setTimeout(0)</code> vs <code>setImmediate</code> vài lần và thấy thứ tự không ổn định.</li>
<li>Giải thích vì sao một timer đặt 100 ms gần như không bao giờ nổ đúng 100 ms.</li>
</ol>
<p><strong>Đạt khi:</strong> thứ tự bạn đoán khớp phần tất định, và bạn đã thấy cuộc đua timer-vs-immediate đảo chiều.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event loop</span><span class="v">Vòng lặp chọn cái gì chạy tiếp qua các pha của nó.</span></div>
  <div class="kv"><span class="k">Pha (phase)</span><span class="v">Một chặng của vòng lặp (timers, poll, check, close, ...).</span></div>
  <div class="kv"><span class="k">Pha timers</span><span class="v">Nơi callback setTimeout/setInterval chạy.</span></div>
  <div class="kv"><span class="k">Pha check</span><span class="v">Nơi callback setImmediate chạy.</span></div>
  <div class="kv"><span class="k">Pha poll</span><span class="v">Nơi callback I/O được xử lý và vòng lặp có thể chờ.</span></div>
  <div class="kv"><span class="k">Timer drift</span><span class="v">Timer nổ đúng hoặc sau độ trễ, không bao giờ sớm hay đúng khít.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Mỗi vòng, event loop đi qua các pha cố định. Từ Node 20 (libuv 1.45): timers chạy một lần lúc khởi động, rồi mỗi vòng pending → poll → check → close → timers.</li><li>nextTick và microtask được xả sau từng callback, không chỉ giữa các pha.</li><li>Callback setTimeout chạy ở pha timers; setImmediate ở pha check.</li><li>Thứ tự setTimeout(0) vs setImmediate thật sự không đoán được ngoài ngữ cảnh I/O.</li><li>Timer nổ đúng hoặc sau độ trễ, nên không bao giờ chính xác.</li></ul>
</div>

<div class="ml-en">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-5-1-event-loop" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 5.1 — the event loop in the browser</span><span class="lc-sub">Predicting sync, microtask and timer order, and a frozen page measured in frames</span></span>
  <span class="lc-cta">Open lesson</span>
</a>
</div>
<div class="ml-vi">
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-5-1-event-loop" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 5.1 — event loop trong trình duyệt</span><span class="lc-sub">Đoán thứ tự đồng bộ, microtask, hẹn giờ, và trang đơ đo bằng khung hình</span></span>
  <span class="lc-cta">Mở bài</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 2.3 ─────────────────────────── */
    {
      title: '2.3 — nextTick, microtasks and starvation|||2.3 — nextTick, microtask và chuyện bỏ đói hàng đợi',
      slug: 'nodejs-2-3-microtask',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-3-microtask.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-3-microtask.jpg',
        scenario: 'nodejs-microtask',
        durationSeconds: 21,
        caption: { en: "nextTick, microtasks and starvation", vi: "nextTick, microtask và bỏ đói hàng đợi" },
      },
      type: 'VIDEO',
      description: 'Hai hàng đợi ưu tiên nằm ngoài sáu pha, thứ tự giữa chúng, và cách chúng làm treo cả tiến trình.',
      content: `${G023}

<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3</span>
<h2>nextTick, microtasks and starvation</h2>
<p class="lead">Two queues sit outside the six phases and jump the line at every opportunity: <code>process.nextTick</code> and the microtask queue (Promises, <code>queueMicrotask</code>). They are the reason <code>await</code> feels instant — and the reason a careless recursion can freeze a server solid.</p>

<h3>The priority order</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1st</div><div class="lz-t">Synchronous code</div><div class="lz-d">runs to completion, always</div></div>
  <div class="lz-step"><div class="lz-k">2nd</div><div class="lz-t">nextTick queue</div><div class="lz-d">drained COMPLETELY</div></div>
  <div class="lz-step"><div class="lz-k">3rd</div><div class="lz-t">Microtask queue</div><div class="lz-d">Promises — also drained completely</div></div>
  <div class="lz-step"><div class="lz-k">4th</div><div class="lz-t">Next loop phase</div><div class="lz-d">timers / poll / check…</div></div>
</div>
<p>The word that matters is <strong>completely</strong>. Node does not run "a few" nextTicks and move on — it empties the queue, including anything added while it was emptying. Same for microtasks.</p>

<h3>Both queues drain before any timer</h3>
<pre><code class="language-javascript"><span class="tok-keyword">let</span> n = <span class="tok-number">0</span>;
<span class="tok-function">setTimeout</span>(() =&gt; { <span class="tok-function">console.log</span>(<span class="tok-string">'does setTimeout still get to run?'</span>); <span class="tok-function">console.log</span>(<span class="tok-string">'nextTick ran:'</span>, n, <span class="tok-string">'times'</span>); }, <span class="tok-number">0</span>);

<span class="tok-keyword">function</span> <span class="tok-function">recurse</span>() { <span class="tok-keyword">if</span> (++n &lt; <span class="tok-number">1e6</span>) process.<span class="tok-function">nextTick</span>(recurse); }
<span class="tok-function">recurse</span>();
<span class="tok-function">console.log</span>(<span class="tok-string">'queued a million nextTicks'</span>);</code></pre>
<div class="out">queued a million nextTicks
does setTimeout still get to run?
nextTick ran: 1000000 times</div>
<p>All one million nextTicks ran <strong>before</strong> the timer callback — the loop never reached the timers phase until the queue was empty. Here the chain ended (after about 64 ms on our machine) so the timer still fired. Make the recursion unbounded, though, and the queue never empties: the timer never runs, no I/O is ever polled, and the process is frozen while using 100% CPU.</p>
<div class="pitfall">A <code>process.nextTick</code> that schedules itself with no exit condition is one of the few ways to hang Node completely — no error, no crash, just a dead process that answers nothing. Recursion inside microtasks (a <code>.then()</code> that re-queues itself forever) does the same.</div>

<h3>nextTick vs Promise: which to use</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">process.nextTick</span><span class="v">Node-specific, highest priority. Legitimate uses are rare: mostly library authors deferring a callback so it never fires synchronously.</span></div>
  <div class="kv"><span class="k">queueMicrotask</span><span class="v">The standard equivalent, same priority as Promise callbacks. Prefer this if you genuinely need to defer.</span></div>
  <div class="kv"><span class="k">Promise / await</span><span class="v">What you should use 99% of the time. Same queue as queueMicrotask.</span></div>
  <div class="kv"><span class="k">setImmediate</span><span class="v">Use when you want to yield to the loop — let pending I/O run before continuing. This is the tool for splitting heavy work (lesson 2.5).</span></div>
</div>
<div class="callout warn">If your instinct says "I'll use nextTick to make this run sooner" — stop. Running <em>sooner</em> than the event loop means running <em>before</em> pending I/O, which starves the very requests you are trying to serve. Reach for <code>setImmediate</code> instead: it politely waits its turn.</div>
<div class="note-ct">In practice you will write <code>await</code> thousands of times and <code>process.nextTick</code> approximately never. Knowing it exists matters mainly for reading library source and for understanding why a stack trace shows your callback running "later" than you expected.</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/process.html#processnexttickcallback-args" target="_blank" rel="noopener">
  <span class="lc-ico">⏭️</span>
  <span class="lc-body"><span class="lc-title">Node.js — process.nextTick()</span><span class="lc-sub">Including the warning about starving the loop, straight from the API docs.</span></span>
</a>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">MDN — Promise</span><span class="lc-sub">Where the microtask queue comes from, and why it drains before any timer.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Schedule a <code>process.nextTick</code>, a <code>Promise.resolve().then</code>, and a <code>setTimeout(0)</code> in one tick; predict the order (nextTick, then microtask, then timer) and verify.</li>
<li>Starve the loop: recursively schedule <code>process.nextTick</code> and show a <code>setTimeout</code> never gets to run.</li>
<li>Explain when you would reach for a Promise over process.nextTick in application code.</li>
</ol>
<p><strong>Done when:</strong> you have confirmed the nextTick-then-microtask-then-timer order and reproduced starvation.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">process.nextTick</span><span class="v">A callback run before any other queue, after the current operation.</span></div>
  <div class="kv"><span class="k">Microtask</span><span class="v">A Promise-reaction callback, drained right after the current callback (so before the next phase).</span></div>
  <div class="kv"><span class="k">Microtask queue</span><span class="v">Where resolved-Promise callbacks wait their turn.</span></div>
  <div class="kv"><span class="k">Priority order</span><span class="v">nextTick drains first, then microtasks, then the loop continues.</span></div>
  <div class="kv"><span class="k">Starvation</span><span class="v">Endlessly refilling a high-priority queue so timers/I/O never run.</span></div>
  <div class="kv"><span class="k">Drain</span><span class="v">Emptying a queue completely before moving on.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>nextTick and microtasks are two priority queues outside the six phases.</li><li>In a CommonJS file nextTick runs first, then the microtask (Promise) queue, before any timer (in an ES module the top-level code already runs inside a microtask, so Promises can come first — see lesson 2.2).</li><li>Both queues fully drain after every callback (not only between phases), which is why they can starve the loop. Source: nodejs.org — The Node.js Event Loop, section process.nextTick().</li><li>Prefer Promises in application code; reserve nextTick for low-level needs.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3</span>
<h2>nextTick, microtask và chuyện bỏ đói hàng đợi</h2>
<p class="lead">Có hai hàng đợi nằm ngoài sáu pha và chen ngang ở mọi cơ hội: <code>process.nextTick</code> và hàng đợi microtask (Promise, <code>queueMicrotask</code>). Chúng là lý do <code>await</code> cho cảm giác tức thì — và cũng là lý do một vòng đệ quy bất cẩn có thể đóng băng cả server.</p>

<h3>Thứ tự ưu tiên</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">1</div><div class="lz-t">Code đồng bộ</div><div class="lz-d">chạy tới hết, luôn luôn</div></div>
  <div class="lz-step"><div class="lz-k">2</div><div class="lz-t">Hàng đợi nextTick</div><div class="lz-d">xả CẠN HOÀN TOÀN</div></div>
  <div class="lz-step"><div class="lz-k">3</div><div class="lz-t">Hàng đợi microtask</div><div class="lz-d">Promise — cũng xả cạn hoàn toàn</div></div>
  <div class="lz-step"><div class="lz-k">4</div><div class="lz-t">Pha kế tiếp của loop</div><div class="lz-d">timers / poll / check…</div></div>
</div>
<p>Từ khoá quan trọng là <strong>cạn hoàn toàn</strong>. Node không chạy "vài cái" nextTick rồi đi tiếp — nó xả sạch hàng đợi, kể cả những cái được thêm vào trong lúc đang xả. Microtask cũng vậy.</p>

<h3>Cả hai hàng đợi đều xả xong trước mọi timer</h3>
<pre><code class="language-javascript"><span class="tok-keyword">let</span> n = <span class="tok-number">0</span>;
<span class="tok-function">setTimeout</span>(() =&gt; { <span class="tok-function">console.log</span>(<span class="tok-string">'setTimeout còn chạy được không?'</span>); <span class="tok-function">console.log</span>(<span class="tok-string">'nextTick đã chạy:'</span>, n, <span class="tok-string">'lần'</span>); }, <span class="tok-number">0</span>);

<span class="tok-keyword">function</span> <span class="tok-function">recurse</span>() { <span class="tok-keyword">if</span> (++n &lt; <span class="tok-number">1e6</span>) process.<span class="tok-function">nextTick</span>(recurse); }
<span class="tok-function">recurse</span>();
<span class="tok-function">console.log</span>(<span class="tok-string">'đã xếp 1 triệu nextTick vào hàng đợi'</span>);</code></pre>
<div class="out">đã xếp 1 triệu nextTick vào hàng đợi
setTimeout còn chạy được không?
nextTick đã chạy: 1000000 lần</div>
<p>Cả một triệu nextTick chạy <strong>trước</strong> callback của timer — vòng lặp không hề chạm tới pha timers cho tới khi hàng đợi rỗng. Ở đây chuỗi nextTick có điểm dừng (khoảng 64 ms trên máy chúng tôi) nên timer vẫn được chạy. Nhưng cho vòng đệ quy chạy vô hạn thì hàng đợi không bao giờ rỗng: timer không bao giờ chạy, không I/O nào được thăm dò, và tiến trình đóng băng trong khi ngốn 100% CPU.</p>
<div class="pitfall">Một <code>process.nextTick</code> tự xếp lại chính nó mà không có điều kiện dừng là một trong số ít cách làm treo Node hoàn toàn — không lỗi, không sập, chỉ là một tiến trình chết lâm sàng không trả lời gì cả. Đệ quy trong microtask (một <code>.then()</code> tự xếp lại mình mãi mãi) cũng y hệt.</div>

<h3>nextTick hay Promise: dùng cái nào</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">process.nextTick</span><span class="v">Riêng của Node, ưu tiên cao nhất. Trường hợp dùng chính đáng rất hiếm: chủ yếu là tác giả thư viện muốn hoãn một callback để nó không bao giờ chạy đồng bộ.</span></div>
  <div class="kv"><span class="k">queueMicrotask</span><span class="v">Bản tương đương theo chuẩn, cùng mức ưu tiên với callback của Promise. Nếu thật sự cần hoãn thì ưu tiên cái này.</span></div>
  <div class="kv"><span class="k">Promise / await</span><span class="v">Thứ bạn nên dùng trong 99% trường hợp. Cùng hàng đợi với queueMicrotask.</span></div>
  <div class="kv"><span class="k">setImmediate</span><span class="v">Dùng khi bạn muốn nhường lượt cho vòng lặp — để I/O đang chờ được chạy trước khi mình đi tiếp. Đây là công cụ để chia nhỏ việc nặng (bài 2.5).</span></div>
</div>
<div class="callout warn">Nếu bản năng mách bảo "dùng nextTick cho nó chạy sớm hơn" — hãy dừng lại. Chạy <em>sớm hơn</em> vòng lặp nghĩa là chạy <em>trước</em> các I/O đang chờ, tức là bỏ đói chính những request bạn đang cố phục vụ. Hãy với tay lấy <code>setImmediate</code>: nó lịch sự xếp hàng chờ tới lượt.</div>
<div class="note-ct">Thực tế bạn sẽ viết <code>await</code> hàng nghìn lần và viết <code>process.nextTick</code> gần như không bao giờ. Biết nó tồn tại chủ yếu có ích khi đọc mã nguồn thư viện, và để hiểu vì sao một vết stack cho thấy callback của bạn chạy "muộn hơn" bạn tưởng.</div>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/process.html#processnexttickcallback-args" target="_blank" rel="noopener">
  <span class="lc-ico">⏭️</span>
  <span class="lc-body"><span class="lc-title">Node.js — process.nextTick()</span><span class="lc-sub">Kèm cả lời cảnh báo về việc bỏ đói vòng lặp, lấy thẳng từ tài liệu API.</span></span>
</a>
<a class="link-card dl" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">MDN — Promise</span><span class="lc-sub">Hàng đợi microtask từ đâu ra, và vì sao nó được rút cạn trước mọi timer.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Lên lịch một <code>process.nextTick</code>, một <code>Promise.resolve().then</code>, và một <code>setTimeout(0)</code> trong một tick; đoán thứ tự (nextTick, rồi microtask, rồi timer) và kiểm chứng.</li>
<li>Bỏ đói vòng lặp: đệ quy lên lịch <code>process.nextTick</code> và chỉ ra một <code>setTimeout</code> không bao giờ được chạy.</li>
<li>Giải thích khi nào bạn chọn Promise thay vì process.nextTick trong code ứng dụng.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã xác nhận thứ tự nextTick-rồi-microtask-rồi-timer và tái hiện được chuyện bỏ đói.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">process.nextTick</span><span class="v">Callback chạy trước mọi hàng đợi khác, sau thao tác hiện tại.</span></div>
  <div class="kv"><span class="k">Microtask</span><span class="v">Callback phản ứng Promise, được rút cạn ngay sau callback đang chạy (nên trước pha kế tiếp).</span></div>
  <div class="kv"><span class="k">Hàng đợi microtask</span><span class="v">Nơi callback Promise-đã-resolve chờ tới lượt.</span></div>
  <div class="kv"><span class="k">Thứ tự ưu tiên</span><span class="v">nextTick rút trước, rồi microtask, rồi vòng lặp đi tiếp.</span></div>
  <div class="kv"><span class="k">Bỏ đói (starvation)</span><span class="v">Liên tục nạp lại hàng đợi ưu tiên cao để timer/I/O không chạy.</span></div>
  <div class="kv"><span class="k">Rút cạn (drain)</span><span class="v">Làm rỗng hoàn toàn một hàng đợi trước khi đi tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>nextTick và microtask là hai hàng đợi ưu tiên nằm ngoài sáu pha.</li><li>Trong tệp CommonJS, nextTick chạy trước, rồi hàng đợi microtask (Promise), trước mọi timer (trong ES module, code cấp cao nhất đã chạy bên trong một microtask nên Promise có thể chạy trước — xem bài 2.2).</li><li>Cả hai hàng đợi rút cạn sau từng callback (không chỉ giữa các pha), nên chúng có thể bỏ đói vòng lặp. Nguồn: nodejs.org — The Node.js Event Loop, mục process.nextTick().</li><li>Ưu tiên Promise trong code ứng dụng; dành nextTick cho nhu cầu cấp thấp.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 2.4 ─────────────────────────── */
    {
      title: '2.4 — Blocking the loop: measured|||2.4 — Chặn event loop: đo bằng số thật',
      slug: 'nodejs-2-4-chan-event-loop',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-4-chan-event-loop.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-4-chan-event-loop.jpg',
        scenario: 'nodejs-blocking',
        durationSeconds: 28,
        caption: { en: "Blocking the loop — measured", vi: "Chặn event loop — đo bằng số thật" },
      },
      type: 'VIDEO',
      description: 'Đo chính xác điều gì xảy ra khi một phép tính nặng chạy trên luồng chính, và khám phá thread pool ẩn của libuv.',
      content: `${G024}

<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4</span>
<h2>Blocking the loop — measured</h2>
<p class="lead">Everything so far has been theory. Now we measure it. The technique: run a heartbeat timer every 100 ms and record how late it actually arrives. That number — <strong>event loop lag</strong> — is the single most important health metric a Node service has.</p>

<h3>The experiment</h3>
<pre><code class="language-javascript"><span class="tok-keyword">let</span> prev = Date.<span class="tok-function">now</span>(), max = <span class="tok-number">0</span>;
<span class="tok-keyword">const</span> beat = <span class="tok-function">setInterval</span>(() =&gt; {
  <span class="tok-keyword">const</span> late = Date.<span class="tok-function">now</span>() - prev - <span class="tok-number">100</span>;   <span class="tok-comment">// should be ~0</span>
  <span class="tok-keyword">if</span> (late &gt; max) max = late;
  prev = Date.<span class="tok-function">now</span>();
}, <span class="tok-number">100</span>);

<span class="tok-function">setTimeout</span>(() =&gt; {
  <span class="tok-function">console.log</span>(<span class="tok-string">'→ heavy computation started (synchronous)...'</span>);
  <span class="tok-keyword">const</span> t = Date.<span class="tok-function">now</span>();
  <span class="tok-keyword">let</span> s = <span class="tok-number">0</span>;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>; i &lt; <span class="tok-number">3e9</span>; i++) s += i;    <span class="tok-comment">// CPU-bound, synchronous</span>
  <span class="tok-function">console.log</span>(<span class="tok-string">'→ finished after'</span>, Date.<span class="tok-function">now</span>() - t, <span class="tok-string">'ms'</span>);
}, <span class="tok-number">300</span>);

<span class="tok-function">setTimeout</span>(() =&gt; {
  <span class="tok-function">console.log</span>(<span class="tok-string">'→ heartbeat was LATE by up to:'</span>, max, <span class="tok-string">'ms'</span>);
  <span class="tok-function">clearInterval</span>(beat);
}, <span class="tok-number">3800</span>);</code></pre>
<div class="out">→ heavy computation started (synchronous)...
→ finished after 2871 ms
→ heartbeat was LATE by up to: 2873 ms</div>
<p>Read those two numbers together. The computation took 2871 ms, and the heartbeat was late by 2873 ms — <strong>the same number</strong>. During that entire time the process could not: accept a request, respond to one, read from the database, answer a health check, or close a socket. From outside, the server looked dead.</p>
<div class="callout danger">If 200 users hit that endpoint, they do not each wait 2.9 seconds — they queue. The 200th waits roughly <strong>ten minutes</strong>. This is how a single unoptimised endpoint takes down an entire API, and why "it's fast on my machine with one user" proves nothing.</div>

<h3>What counts as blocking</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Blocking (bad)</span><span class="v">Big loops, JSON.parse on a huge payload, synchronous crypto, regex backtracking, <code>fs.readFileSync</code>, image processing in-process.</span></div>
  <div class="kv"><span class="k">Not blocking (fine)</span><span class="v">Anything you <code>await</code>: database queries, HTTP calls, async file reads. Waiting is free.</span></div>
  <div class="kv"><span class="k">Sneaky</span><span class="v">A regex on user input can backtrack exponentially — a string of about 30 characters already hangs the loop for seconds (7 s measured in our run), and every extra character roughly doubles that. This is a real denial-of-service class (ReDoS).</span></div>
</div>

<h3>The hidden thread pool</h3>
<p>Earlier we said Node uses more threads underneath. Here is the proof. <code>crypto.pbkdf2</code> is asynchronous but genuinely CPU-heavy, so libuv runs it on its thread pool — 4 threads by default. Fire eight of them at once:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> t = Date.<span class="tok-function">now</span>();
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">1</span>; i &lt;= <span class="tok-number">8</span>; i++) {
  crypto.<span class="tok-function">pbkdf2</span>(<span class="tok-string">'pw'</span>, <span class="tok-string">'salt'</span>, <span class="tok-number">200000</span>, <span class="tok-number">64</span>, <span class="tok-string">'sha512'</span>, () =&gt;
    <span class="tok-function">console.log</span>(<span class="tok-string">'  task'</span>, i, <span class="tok-string">'done after'</span>, Date.<span class="tok-function">now</span>() - t, <span class="tok-string">'ms'</span>));
}</code></pre>
<div class="out">  task 1 done after 49 ms
  task 3 done after 54 ms
  task 4 done after 61 ms
  task 2 done after 63 ms
  task 5 done after 100 ms
  task 6 done after 113 ms
  task 7 done after 121 ms
  task 8 done after 131 ms</div>
<p>Look at the gap. Tasks 1–4 finish around 50–63 ms; tasks 5–8 only start once a thread frees up and land at 100–131 ms. Two clean waves — you are literally watching a pool of four workers. Raise the pool and the waves disappear:</p>
<pre><code>UV_THREADPOOL_SIZE=8 node pool.js</code></pre>
<div class="out">  task 1 done after 57 ms
  task 7 done after 58 ms
  task 3 done after 60 ms
  task 5 done after 64 ms
  task 2 done after 68 ms
  task 4 done after 69 ms
  task 8 done after 70 ms
  task 6 done after 77 ms</div>
<div class="pitfall">Do not raise <code>UV_THREADPOOL_SIZE</code> above your CPU core count and expect magic — the threads then just compete for the same cores. And note what the pool does <strong>not</strong> cover: your own JavaScript loops never go to the pool. Only file I/O, DNS lookups, zlib and crypto do.</div>

<h3>Measure it in your own service</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { monitorEventLoopDelay } <span class="tok-keyword">from</span> <span class="tok-string">'node:perf_hooks'</span>;
<span class="tok-keyword">const</span> h = <span class="tok-function">monitorEventLoopDelay</span>({ resolution: <span class="tok-number">20</span> });
h.<span class="tok-function">enable</span>();

<span class="tok-function">setInterval</span>(() =&gt; {
  <span class="tok-comment">// the histogram also counts the 20 ms sampling gap itself: subtract it</span>
  <span class="tok-function">console.log</span>(<span class="tok-string">'loop lag p99 (ms):'</span>, (h.<span class="tok-function">percentile</span>(<span class="tok-number">99</span>) / <span class="tok-number">1e6</span> - <span class="tok-number">20</span>).<span class="tok-function">toFixed</span>(<span class="tok-number">1</span>));
  h.<span class="tok-function">reset</span>();
}, <span class="tok-number">10000</span>);</code></pre>
<p>One detail that fools almost everyone: the numbers include the <code>resolution</code> itself. Measured on Node 22, an idle loop with <code>resolution: 20</code> reports a p99 of about 21 ms — only about 1 ms of it is real delay. Subtract the resolution before you compare with the thresholds below.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">under 10 ms</span><span class="v">Healthy. The loop is keeping up.</span></div>
  <div class="kv"><span class="k">50–100 ms</span><span class="v">Something is doing real work on the main thread. Investigate.</span></div>
  <div class="kv"><span class="k">over 500 ms</span><span class="v">Users are already feeling it. Requests are queueing behind computation.</span></div>
</div>
<div class="note-ct">This is why image resizing on this site is done by <em>sharp</em> — a native library that releases the JavaScript thread and works on libuv's pool — instead of a pure-JS image library. Same API shape from your side, completely different behaviour under load.</div>
<h3>What counts as blocking, and what does not</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A long synchronous loop blocks</span><span class="lz-d">Parsing a 50 MB JSON, a nested loop over ten thousand items, a regex that backtracks. The thread cannot run anything else until it returns.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">A Sync API blocks</span><span class="lz-d"><code>readFileSync</code>, <code>execSync</code>, <code>crypto.pbkdf2Sync</code>. Convenient in a script, and a stalled server in a request handler.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">An await does not block</span><span class="lz-d">The handler pauses and the thread is free. This is the whole design — a request waiting on the database costs nothing.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">But a pool-backed call can queue</span><span class="lz-d"><code>fs</code> and some crypto go to libuv's four threads. Four concurrent hashes and the fifth waits, without anything looking blocked.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Node.js — Don't block the event loop</span><span class="lc-sub">The official guide, with the partitioning and offloading strategies.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Node.js — monitorEventLoopDelay</span><span class="lc-sub">Measuring the lag directly, which turns &quot;it feels slow&quot; into a histogram.</span></span>
</a>


<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Block the loop on purpose: run a tight <code>while</code> loop for a couple of seconds and show that a pending HTTP request or timer is frozen until it finishes.</li>
<li>Measure event-loop lag before and during the blocking work (e.g. with a repeating timer that prints how late it fires).</li>
<li>Move one blocking operation (like synchronous crypto or a big JSON parse) off the main thread and re-measure the lag.</li>
</ol>
<p><strong>Done when:</strong> you measured loop lag spike while blocking and saw it fall after moving the work off the main thread.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Blocking</span><span class="v">Running synchronous CPU work that stops the event loop.</span></div>
  <div class="kv"><span class="k">Event-loop lag</span><span class="v">How late scheduled callbacks fire — the blocking symptom.</span></div>
  <div class="kv"><span class="k">Main thread</span><span class="v">The single thread your JavaScript runs on.</span></div>
  <div class="kv"><span class="k">libuv thread pool</span><span class="v">Hidden threads that run certain async operations in parallel.</span></div>
  <div class="kv"><span class="k">Synchronous API</span><span class="v">A fs/crypto call ending in <code>Sync</code> that blocks until done.</span></div>
  <div class="kv"><span class="k">CPU-bound work</span><span class="v">Work limited by computation, not I/O — the thing that blocks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Heavy synchronous work on the main thread freezes every pending request.</li><li>The symptom is event-loop lag — scheduled callbacks firing late.</li><li>libuv has a hidden thread pool, but your JS still runs on one thread.</li><li>Measure the lag in your own service before assuming where the stall is.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4</span>
<h2>Chặn event loop — đo bằng số thật</h2>
<p class="lead">Từ đầu tới giờ toàn lý thuyết. Giờ ta đo. Kỹ thuật: cho một timer "nhịp tim" chạy mỗi 100 ms rồi ghi lại nó thực sự tới trễ bao nhiêu. Con số đó — <strong>độ trễ event loop</strong> — là chỉ số sức khoẻ quan trọng bậc nhất của một dịch vụ Node.</p>

<h3>Thí nghiệm</h3>
<pre><code class="language-javascript"><span class="tok-keyword">let</span> prev = Date.<span class="tok-function">now</span>(), max = <span class="tok-number">0</span>;
<span class="tok-keyword">const</span> nhip = <span class="tok-function">setInterval</span>(() =&gt; {
  <span class="tok-keyword">const</span> late = Date.<span class="tok-function">now</span>() - prev - <span class="tok-number">100</span>;   <span class="tok-comment">// lẽ ra phải ~0</span>
  <span class="tok-keyword">if</span> (late &gt; max) max = late;
  prev = Date.<span class="tok-function">now</span>();
}, <span class="tok-number">100</span>);

<span class="tok-function">setTimeout</span>(() =&gt; {
  <span class="tok-function">console.log</span>(<span class="tok-string">'→ bắt đầu tính toán nặng (đồng bộ)...'</span>);
  <span class="tok-keyword">const</span> t = Date.<span class="tok-function">now</span>();
  <span class="tok-keyword">let</span> s = <span class="tok-number">0</span>;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>; i &lt; <span class="tok-number">3e9</span>; i++) s += i;    <span class="tok-comment">// nặng CPU, đồng bộ</span>
  <span class="tok-function">console.log</span>(<span class="tok-string">'→ tính xong sau'</span>, Date.<span class="tok-function">now</span>() - t, <span class="tok-string">'ms'</span>);
}, <span class="tok-number">300</span>);

<span class="tok-function">setTimeout</span>(() =&gt; {
  <span class="tok-function">console.log</span>(<span class="tok-string">'→ nhịp tim bị trễ TỐI ĐA:'</span>, max, <span class="tok-string">'ms'</span>);
  <span class="tok-function">clearInterval</span>(nhip);
}, <span class="tok-number">3800</span>);</code></pre>
<div class="out">→ bắt đầu tính toán nặng (đồng bộ)...
→ tính xong sau 2871 ms
→ nhịp tim bị trễ TỐI ĐA: 2873 ms</div>
<p>Hãy đọc hai con số đó cùng nhau. Phép tính mất 2871 ms, và nhịp tim trễ 2873 ms — <strong>cùng một con số</strong>. Suốt quãng thời gian đó tiến trình không thể: nhận request, trả lời request, đọc database, đáp health check, hay đóng một socket. Nhìn từ bên ngoài, server như đã chết.</p>
<div class="callout danger">Nếu 200 người cùng gọi endpoint đó, họ không phải mỗi người chờ 2,9 giây — họ xếp hàng. Người thứ 200 chờ khoảng <strong>mười phút</strong>. Đó là cách một endpoint chưa tối ưu duy nhất hạ gục cả API, và là lý do câu "máy tôi chạy nhanh mà" với một người dùng chẳng chứng minh được gì.</div>

<h3>Cái gì được tính là chặn</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chặn (xấu)</span><span class="v">Vòng lặp lớn, JSON.parse một payload khổng lồ, crypto đồng bộ, regex quay lui, <code>fs.readFileSync</code>, xử lý ảnh ngay trong tiến trình.</span></div>
  <div class="kv"><span class="k">Không chặn (ổn)</span><span class="v">Mọi thứ bạn <code>await</code>: truy vấn database, gọi HTTP, đọc file bất đồng bộ. Chờ đợi là miễn phí.</span></div>
  <div class="kv"><span class="k">Ngấm ngầm</span><span class="v">Một regex chạy trên dữ liệu người dùng nhập có thể quay lui theo cấp số nhân — một chuỗi khoảng 30 ký tự đã đủ làm treo vòng lặp vài giây (đo thật: 7 s), và mỗi ký tự thêm vào làm thời gian tăng gần gấp đôi. Đây là một loại tấn công từ chối dịch vụ có thật (ReDoS).</span></div>
</div>

<h3>Thread pool ẩn</h3>
<p>Ở trên ta có nói Node dùng nhiều luồng bên dưới. Đây là bằng chứng. <code>crypto.pbkdf2</code> là bất đồng bộ nhưng thực sự nặng CPU, nên libuv chạy nó trên thread pool — mặc định 4 luồng. Bắn tám cái cùng lúc:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> t = Date.<span class="tok-function">now</span>();
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">1</span>; i &lt;= <span class="tok-number">8</span>; i++) {
  crypto.<span class="tok-function">pbkdf2</span>(<span class="tok-string">'mk'</span>, <span class="tok-string">'muoi'</span>, <span class="tok-number">200000</span>, <span class="tok-number">64</span>, <span class="tok-string">'sha512'</span>, () =&gt;
    <span class="tok-function">console.log</span>(<span class="tok-string">'  tác vụ'</span>, i, <span class="tok-string">'xong sau'</span>, Date.<span class="tok-function">now</span>() - t, <span class="tok-string">'ms'</span>));
}</code></pre>
<div class="out">  tác vụ 1 xong sau 49 ms
  tác vụ 3 xong sau 54 ms
  tác vụ 4 xong sau 61 ms
  tác vụ 2 xong sau 63 ms
  tác vụ 5 xong sau 100 ms
  tác vụ 6 xong sau 113 ms
  tác vụ 7 xong sau 121 ms
  tác vụ 8 xong sau 131 ms</div>
<p>Hãy nhìn khoảng hụt ở giữa. Tác vụ 1–4 xong quanh 50–63 ms; tác vụ 5–8 chỉ bắt đầu khi có luồng rảnh ra và về đích ở 100–131 ms. Hai đợt sóng rõ rệt — bạn đang tận mắt nhìn một nhóm bốn thợ. Nâng số thợ lên thì sóng biến mất:</p>
<pre><code>UV_THREADPOOL_SIZE=8 node pool.js</code></pre>
<div class="out">  tác vụ 1 xong sau 57 ms
  tác vụ 7 xong sau 58 ms
  tác vụ 3 xong sau 60 ms
  tác vụ 5 xong sau 64 ms
  tác vụ 2 xong sau 68 ms
  tác vụ 4 xong sau 69 ms
  tác vụ 8 xong sau 70 ms
  tác vụ 6 xong sau 77 ms</div>
<div class="pitfall">Đừng nâng <code>UV_THREADPOOL_SIZE</code> vượt số nhân CPU rồi mong phép màu — lúc đó các luồng chỉ giành nhau đúng mấy cái nhân ấy. Và để ý cái mà pool <strong>không</strong> gánh: vòng lặp JavaScript của chính bạn không bao giờ được đưa vào pool. Chỉ I/O file, tra cứu DNS, zlib và crypto mới vào.</div>

<h3>Đo ngay trong dịch vụ của bạn</h3>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> { monitorEventLoopDelay } <span class="tok-keyword">from</span> <span class="tok-string">'node:perf_hooks'</span>;
<span class="tok-keyword">const</span> h = <span class="tok-function">monitorEventLoopDelay</span>({ resolution: <span class="tok-number">20</span> });
h.<span class="tok-function">enable</span>();

<span class="tok-function">setInterval</span>(() =&gt; {
  <span class="tok-comment">// biểu đồ tính luôn cả khoảng lấy mẫu 20 ms: trừ nó đi</span>
  <span class="tok-function">console.log</span>(<span class="tok-string">'độ trễ loop p99 (ms):'</span>, (h.<span class="tok-function">percentile</span>(<span class="tok-number">99</span>) / <span class="tok-number">1e6</span> - <span class="tok-number">20</span>).<span class="tok-function">toFixed</span>(<span class="tok-number">1</span>));
  h.<span class="tok-function">reset</span>();
}, <span class="tok-number">10000</span>);</code></pre>
<p>Một chi tiết đánh lừa gần như tất cả mọi người: con số đo được tính luôn cả <code>resolution</code>. Đo thật trên Node 22, một vòng lặp đang rảnh với <code>resolution: 20</code> cho p99 khoảng 21 ms — trong đó chỉ khoảng 1 ms là độ trễ thật. Hãy trừ resolution đi trước khi so với các ngưỡng dưới đây.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">dưới 10 ms</span><span class="v">Khoẻ. Vòng lặp đang theo kịp.</span></div>
  <div class="kv"><span class="k">50–100 ms</span><span class="v">Có thứ gì đó đang làm việc thật trên luồng chính. Cần điều tra.</span></div>
  <div class="kv"><span class="k">trên 500 ms</span><span class="v">Người dùng đã cảm nhận được rồi. Request đang xếp hàng sau các phép tính.</span></div>
</div>
<div class="note-ct">Đây chính là lý do việc resize ảnh trên website này giao cho <em>sharp</em> — một thư viện native nhả luồng JavaScript ra và làm việc trên pool của libuv — thay vì một thư viện ảnh viết thuần JS. Nhìn từ phía bạn thì API giống hệt nhau, nhưng hành vi khi tải cao thì khác một trời một vực.</div>
<h3>Cái gì được tính là chặn, và cái gì không</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Một vòng lặp đồng bộ dài thì CHẶN</span><span class="lz-d">Phân tích một file JSON 50 MB, một vòng lặp lồng trên mười nghìn phần tử, một biểu thức chính quy quay lui. Luồng không chạy được gì khác cho tới khi nó trả về.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Một API bản Sync thì CHẶN</span><span class="lz-d"><code>readFileSync</code>, <code>execSync</code>, <code>crypto.pbkdf2Sync</code>. Tiện trong một script, và là một máy chủ đứng hình khi nằm trong handler request.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Một phép await thì KHÔNG chặn</span><span class="lz-d">Handler tạm dừng và luồng được tự do. Đó là toàn bộ thiết kế — một request đang chờ cơ sở dữ liệu chẳng tốn gì cả.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nhưng một lời gọi đi qua pool thì có thể phải XẾP HÀNG</span><span class="lz-d"><code>fs</code> và một số phép mã hoá đi vào bốn luồng của libuv. Bốn phép băm song song là cái thứ năm phải chờ, mà chẳng có gì trông như bị chặn.</span></div>
</div>
<a class="link-card dl" href="https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Node.js — Đừng chặn vòng lặp sự kiện</span><span class="lc-sub">Hướng dẫn chính thức, kèm các chiến lược chia nhỏ và đẩy việc ra ngoài.</span></span>
</a>
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Node.js — monitorEventLoopDelay</span><span class="lc-sub">Đo trực tiếp độ trễ, thứ biến &quot;thấy chậm chậm&quot; thành một biểu đồ tần suất.</span></span>
</a>


<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Chặn vòng lặp có chủ đích: chạy một vòng <code>while</code> chặt trong vài giây và chỉ ra một request HTTP hay timer đang chờ bị đóng băng tới khi nó xong.</li>
<li>Đo độ trễ event-loop trước và trong lúc việc chặn (ví dụ bằng một timer lặp in ra nó nổ muộn bao nhiêu).</li>
<li>Đưa một thao tác chặn (như crypto đồng bộ hoặc parse JSON lớn) ra khỏi luồng chính và đo lại độ trễ.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã đo độ trễ vòng lặp vọt lên khi chặn và thấy nó giảm sau khi đưa việc ra khỏi luồng chính.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chặn (blocking)</span><span class="v">Chạy việc CPU đồng bộ làm dừng event loop.</span></div>
  <div class="kv"><span class="k">Độ trễ event-loop</span><span class="v">Callback đã lên lịch nổ muộn bao nhiêu — triệu chứng của chặn.</span></div>
  <div class="kv"><span class="k">Luồng chính</span><span class="v">Luồng duy nhất JavaScript của bạn chạy trên đó.</span></div>
  <div class="kv"><span class="k">Thread pool libuv</span><span class="v">Các luồng ẩn chạy vài thao tác async song song.</span></div>
  <div class="kv"><span class="k">API đồng bộ</span><span class="v">Một lời gọi fs/crypto kết thúc bằng <code>Sync</code> chặn tới khi xong.</span></div>
  <div class="kv"><span class="k">Việc nặng CPU</span><span class="v">Việc giới hạn bởi tính toán, không phải I/O — thứ gây chặn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Việc đồng bộ nặng trên luồng chính đóng băng mọi request đang chờ.</li><li>Triệu chứng là độ trễ event-loop — callback đã lên lịch nổ muộn.</li><li>libuv có thread pool ẩn, nhưng JS của bạn vẫn chạy trên một luồng.</li><li>Đo độ trễ trong chính dịch vụ của bạn trước khi đoán chỗ nào đang treo.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 2.5 ─────────────────────────── */
    {
      title: '2.5 — Getting heavy work off the loop|||2.5 — Đưa việc nặng ra khỏi event loop',
      slug: 'nodejs-2-5-worker-threads',
      simulation: {
        url: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-5-worker-threads.mp4',
        poster: 'https://media.cuongthai.com/videos/courses/nodejs/nodejs-2-5-worker-threads.jpg',
        scenario: 'nodejs-worker',
        durationSeconds: 22,
        caption: { en: "Getting heavy work off the loop", vi: "Đưa việc nặng ra khỏi event loop" },
      },
      type: 'VIDEO',
      description: 'Ba cách xử lý việc nặng CPU — worker threads, chia nhỏ, nhiều tiến trình — kèm số đo và cái giá của từng cách.',
      content: `${G025}

<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5</span>
<h2>Getting heavy work off the loop</h2>
<p class="lead">We measured the disease in 2.4: 2871 ms of computation froze the whole process. Now the cures. There are three, they are not interchangeable, and each has a price.</p>

<h3>Cure 1 — worker threads (the real fix)</h3>
<p>A worker thread is a separate JavaScript thread with its own V8 instance and its own event loop. Same computation, moved off the main thread:</p>
<pre><code class="language-javascript"><span class="tok-comment">// worker.js</span>
<span class="tok-keyword">const</span> { parentPort } = <span class="tok-function">require</span>(<span class="tok-string">'node:worker_threads'</span>);
<span class="tok-keyword">let</span> s = <span class="tok-number">0</span>;
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>; i &lt; <span class="tok-number">3e9</span>; i++) s += i;
parentPort.<span class="tok-function">postMessage</span>(s);

<span class="tok-comment">// main.js — heartbeat still running, same as before</span>
<span class="tok-keyword">const</span> { Worker } = <span class="tok-function">require</span>(<span class="tok-string">'node:worker_threads'</span>);
<span class="tok-keyword">const</span> w = <span class="tok-keyword">new</span> <span class="tok-function">Worker</span>(<span class="tok-string">'./worker.js'</span>);
w.<span class="tok-function">on</span>(<span class="tok-string">'message'</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'worker finished'</span>));</code></pre>
<div class="out">→ handing heavy work to a worker...
→ worker finished after 2883 ms
→ heartbeat was LATE by up to: 2 ms   (main thread stayed free!)</div>
<p>Compare with lesson 2.4: <strong>2873 ms of lag → 2 ms</strong>. The work still takes just as long (2883 ms — a hair slower, because starting a worker costs a few milliseconds), but the server keeps answering every other request throughout.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Cost</span><span class="v">A worker is not free: ~10–30 ms to start and its own memory (a fresh V8 heap). Don't spawn one per request — keep a small pool.</span></div>
  <div class="kv"><span class="k">No shared state</span><span class="v">Workers don't share variables. You pass messages (data is copied), or use SharedArrayBuffer for raw bytes.</span></div>
  <div class="kv"><span class="k">Use for</span><span class="v">Genuine CPU work: parsing huge files, compression, image/video processing, cryptography, heavy data transformation.</span></div>
</div>

<h3>Cure 2 — split the work into chunks</h3>
<p>If you cannot move the work, you can slice it and let the loop breathe between slices using <code>setImmediate</code>:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> TOTAL = <span class="tok-number">3e9</span>, CHUNK = <span class="tok-number">3e7</span>;
<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>, s = <span class="tok-number">0</span>;
<span class="tok-keyword">function</span> <span class="tok-function">runChunk</span>() {
  <span class="tok-keyword">let</span> j = i, acc = s;                      <span class="tok-comment">// local copies: V8 keeps them in registers</span>
  <span class="tok-keyword">const</span> end = Math.<span class="tok-function">min</span>(j + CHUNK, TOTAL);
  <span class="tok-keyword">for</span> (; j &lt; end; j++) acc += j;
  i = j; s = acc;                          <span class="tok-comment">// save progress for the next slice</span>
  <span class="tok-keyword">if</span> (i &lt; TOTAL) <span class="tok-function">setImmediate</span>(runChunk);   <span class="tok-comment">// yield to the loop</span>
}
<span class="tok-function">runChunk</span>();</code></pre>
<div class="out">→ finished after 2903 ms · heartbeat late by up to: 23 ms</div>
<p>Lag dropped from 2873 ms to 23 ms, and the job took about the same 2.9 s. Yielding a hundred times costs almost nothing.</p>
<div class="callout warn">The trap is the loop variables. Written the obvious way — <code>for (; i &lt; end; i++) s += i</code> straight on the outer <code>i</code> and <code>s</code> — the same job took <strong>20408 ms</strong>, about 7× slower. It is not the yielding: the same slices run back-to-back with no <code>setImmediate</code> at all still took 19772 ms. Variables captured from an outer scope live in a heap object, so every read and write goes to memory instead of a register. Keep a hot loop on local variables. Chunking still has real costs: the work stays on the main thread (each slice blocks for one slice's worth of time, and the job finishes later when requests share the thread), the code is more complex, and it never uses a second core. Prefer a worker when the work is genuinely heavy.</div>

<h3>Cure 3 — more processes (cluster)</h3>
<p>One Node process uses one core. A machine with 4 cores can run 4 processes sharing the same port, each with its own event loop:</p>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> cluster <span class="tok-keyword">from</span> <span class="tok-string">'node:cluster'</span>;
<span class="tok-keyword">import</span> os <span class="tok-keyword">from</span> <span class="tok-string">'node:os'</span>;

<span class="tok-keyword">if</span> (cluster.isPrimary) {
  <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>; i &lt; os.<span class="tok-function">cpus</span>().length; i++) cluster.<span class="tok-function">fork</span>();
} <span class="tok-keyword">else</span> {
  <span class="tok-function">startServer</span>();   <span class="tok-comment">// each worker process listens on the same port</span>
}</code></pre>
<p>This multiplies capacity, but it does <strong>not</strong> save you from a blocking endpoint — it just means one frozen process out of four instead of one out of one. Cluster is for using all your cores, not for fixing bad code.</p>
<div class="pitfall">With multiple processes, in-memory state stops working. A rate-limit counter or cache in a plain JavaScript variable is now per-process — four processes, four different counters, four different answers. This is exactly why shared state moves to Redis (chapter 12).</div>

<h3>How to choose</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Work takes &gt; 50 ms of CPU</span><span class="v">Worker thread, or hand it to a background queue (chapter 13) if the user doesn't need the answer immediately.</span></div>
  <div class="kv"><span class="k">Work is a big loop you control</span><span class="v">Chunk it with setImmediate — short slices, hot loop on local variables.</span></div>
  <div class="kv"><span class="k">You have spare cores</span><span class="v">Cluster (or several containers) to multiply capacity.</span></div>
  <div class="kv"><span class="k">Best of all</span><span class="v">Don't do the work during the request. Precompute it, cache it, or queue it.</span></div>
</div>
<div class="note-ct">On this site, video and image processing never happens inside a request. The upload endpoint stores the file and returns immediately; the heavy work runs elsewhere. That is the pattern to internalise: <strong>a request should decide and delegate, not compute.</strong></div>
<h3>Choosing where heavy work goes</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chunk it, if it can be interrupted</span><span class="lz-d">Split the loop and yield with <code>setImmediate</code>. Cheapest option, no new process, and the loop stays responsive between chunks.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">A worker thread, for CPU in this process</span><span class="lz-d">Real parallelism, shared memory via <code>SharedArrayBuffer</code>, and a message-passing boundary. Right for image work, hashing, parsing.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">A cluster, to use all cores for requests</span><span class="lz-d">Several processes behind one port. It does not make one slow handler faster — it makes N of them run at once.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">A queue, when the work outlives the request</span><span class="lz-d">Chapter 13. The user gets an id immediately and the work happens elsewhere, which is the only option that survives a restart.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-324" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 324 — Performance, Caching and Scaling</span><span class="lc-sub">10 exercises on workers, clustering and keeping the loop free.</span></span>
</a>

<h3>🧪 Practice (10–15 min)</h3>
<div class="callout ok"><ol>
<li>Take the blocking computation from 2.4 and move it into a <code>worker_threads</code> Worker; confirm the main loop stays responsive while it runs.</li>
<li>Try the chunking approach instead: break the work into pieces that yield with <code>setImmediate</code> between them, and compare responsiveness.</li>
<li>Note when cluster/more-processes is the right tool rather than a worker, and why.</li>
</ol>
<p><strong>Done when:</strong> you ran the heavy work in a worker thread without freezing the loop and can say when chunking or clustering fits better.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">worker_threads</span><span class="v">Real OS threads for CPU-bound work, with message passing.</span></div>
  <div class="kv"><span class="k">Worker</span><span class="v">A separate thread running a script, isolated from the main one.</span></div>
  <div class="kv"><span class="k">Chunking</span><span class="v">Splitting work so the loop runs between pieces.</span></div>
  <div class="kv"><span class="k">cluster</span><span class="v">Multiple Node processes sharing a port for more CPU.</span></div>
  <div class="kv"><span class="k">Message passing</span><span class="v">How main and worker exchange data (postMessage / events).</span></div>
  <div class="kv"><span class="k">CPU-bound vs I/O-bound</span><span class="v">Computation-heavy work vs waiting-heavy work — different cures.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Worker threads are the real fix for CPU-bound work — they run it off the main loop.</li><li>Chunking keeps the loop alive by yielding between pieces, with less isolation.</li><li>Cluster adds more processes for throughput across CPU cores.</li><li>Choose by the shape of the work and measure the cost of each option.</li></ul>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5</span>
<h2>Đưa việc nặng ra khỏi event loop</h2>
<p class="lead">Bài 2.4 ta đã đo được căn bệnh: 2871 ms tính toán làm đóng băng cả tiến trình. Giờ tới thuốc chữa. Có ba loại, không thay thế cho nhau được, và mỗi loại đều có giá của nó.</p>

<h3>Thuốc 1 — worker threads (cách chữa thật sự)</h3>
<p>Worker thread là một luồng JavaScript riêng biệt, có bản V8 riêng và event loop riêng. Vẫn phép tính đó, nhưng dời ra khỏi luồng chính:</p>
<pre><code class="language-javascript"><span class="tok-comment">// worker.js</span>
<span class="tok-keyword">const</span> { parentPort } = <span class="tok-function">require</span>(<span class="tok-string">'node:worker_threads'</span>);
<span class="tok-keyword">let</span> s = <span class="tok-number">0</span>;
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>; i &lt; <span class="tok-number">3e9</span>; i++) s += i;
parentPort.<span class="tok-function">postMessage</span>(s);

<span class="tok-comment">// main.js — nhịp tim vẫn chạy, y như thí nghiệm trước</span>
<span class="tok-keyword">const</span> { Worker } = <span class="tok-function">require</span>(<span class="tok-string">'node:worker_threads'</span>);
<span class="tok-keyword">const</span> w = <span class="tok-keyword">new</span> <span class="tok-function">Worker</span>(<span class="tok-string">'./worker.js'</span>);
w.<span class="tok-function">on</span>(<span class="tok-string">'message'</span>, () =&gt; <span class="tok-function">console.log</span>(<span class="tok-string">'worker xong'</span>));</code></pre>
<div class="out">→ giao việc nặng cho worker...
→ worker tính xong sau 2883 ms
→ nhịp tim bị trễ TỐI ĐA: 2 ms   (luồng chính vẫn rảnh!)</div>
<p>So với bài 2.4: <strong>từ 2873 ms độ trễ xuống còn 2 ms</strong>. Công việc vẫn tốn từng ấy thời gian (2883 ms — nhỉnh hơn chút vì khởi động worker mất vài mili giây), nhưng server vẫn trả lời mọi request khác suốt quãng đó.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Cái giá</span><span class="v">Worker không miễn phí: mất ~10–30 ms để khởi động và tốn bộ nhớ riêng (một vùng heap V8 mới). Đừng sinh một worker cho mỗi request — hãy giữ một nhóm nhỏ dùng lại.</span></div>
  <div class="kv"><span class="k">Không dùng chung biến</span><span class="v">Worker không chia sẻ biến. Bạn truyền thông điệp (dữ liệu được sao chép), hoặc dùng SharedArrayBuffer cho dữ liệu byte thô.</span></div>
  <div class="kv"><span class="k">Dùng cho</span><span class="v">Việc nặng CPU thật sự: phân tích file khổng lồ, nén, xử lý ảnh/video, mật mã, biến đổi dữ liệu lớn.</span></div>
</div>

<h3>Thuốc 2 — chia việc thành từng lô</h3>
<p>Nếu không dời việc đi được, bạn có thể xắt nhỏ nó ra và để vòng lặp thở giữa các lát bằng <code>setImmediate</code>:</p>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> TOTAL = <span class="tok-number">3e9</span>, CHUNK = <span class="tok-number">3e7</span>;
<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>, s = <span class="tok-number">0</span>;
<span class="tok-keyword">function</span> <span class="tok-function">runChunk</span>() {
  <span class="tok-keyword">let</span> j = i, acc = s;                      <span class="tok-comment">// bản sao cục bộ: V8 giữ chúng trong thanh ghi</span>
  <span class="tok-keyword">const</span> end = Math.<span class="tok-function">min</span>(j + CHUNK, TOTAL);
  <span class="tok-keyword">for</span> (; j &lt; end; j++) acc += j;
  i = j; s = acc;                          <span class="tok-comment">// lưu tiến độ cho lát sau</span>
  <span class="tok-keyword">if</span> (i &lt; TOTAL) <span class="tok-function">setImmediate</span>(runChunk);   <span class="tok-comment">// nhường lượt cho vòng lặp</span>
}
<span class="tok-function">runChunk</span>();</code></pre>
<div class="out">→ xong sau 2903 ms · nhịp tim trễ tối đa: 23 ms</div>
<p>Độ trễ giảm từ 2873 ms xuống 23 ms, còn công việc vẫn mất khoảng 2,9 giây như cũ. Nhường lượt một trăm lần gần như không tốn gì.</p>
<div class="callout warn">Cái bẫy nằm ở biến của vòng lặp. Viết theo kiểu hiển nhiên — <code>for (; i &lt; end; i++) s += i</code> thẳng trên <code>i</code> và <code>s</code> ở ngoài hàm — cùng công việc đó mất <strong>20408 ms</strong>, chậm khoảng 7 lần. Thủ phạm không phải việc nhường lượt: chạy đúng các lát đó liền nhau, không có <code>setImmediate</code> nào, vẫn mất 19772 ms. Biến bắt từ phạm vi bên ngoài nằm trong một object trên heap, nên mỗi lần đọc ghi đều phải ra bộ nhớ thay vì nằm trong thanh ghi. Vòng lặp nóng thì hãy chạy trên biến cục bộ. Chia lô vẫn có cái giá thật: việc vẫn nằm trên luồng chính (mỗi lát chặn đúng bằng thời gian của lát đó, và công việc xong muộn hơn khi phải chia luồng với request), code phức tạp hơn, và không bao giờ dùng tới nhân CPU thứ hai. Việc thật sự nặng thì nên ưu tiên worker.</div>

<h3>Thuốc 3 — nhiều tiến trình (cluster)</h3>
<p>Một tiến trình Node dùng một nhân CPU. Máy 4 nhân có thể chạy 4 tiến trình cùng chia nhau một cổng, mỗi tiến trình có event loop riêng:</p>
<pre><code class="language-javascript"><span class="tok-keyword">import</span> cluster <span class="tok-keyword">from</span> <span class="tok-string">'node:cluster'</span>;
<span class="tok-keyword">import</span> os <span class="tok-keyword">from</span> <span class="tok-string">'node:os'</span>;

<span class="tok-keyword">if</span> (cluster.isPrimary) {
  <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = <span class="tok-number">0</span>; i &lt; os.<span class="tok-function">cpus</span>().length; i++) cluster.<span class="tok-function">fork</span>();
} <span class="tok-keyword">else</span> {
  <span class="tok-function">startServer</span>();   <span class="tok-comment">// mỗi tiến trình con cùng lắng nghe một cổng</span>
}</code></pre>
<p>Cách này nhân năng lực lên, nhưng <strong>không</strong> cứu bạn khỏi một endpoint gây chặn — nó chỉ khiến bạn có một tiến trình đóng băng trên bốn, thay vì một trên một. Cluster là để dùng hết số nhân CPU, không phải để chữa code tồi.</p>
<div class="pitfall">Khi chạy nhiều tiến trình, trạng thái lưu trong bộ nhớ hết hiệu lực. Một bộ đếm rate-limit hay một cache nằm trong biến JavaScript thường giờ là của riêng từng tiến trình — bốn tiến trình, bốn bộ đếm khác nhau, bốn câu trả lời khác nhau. Đó chính xác là lý do trạng thái dùng chung phải dời sang Redis (chương 12).</div>

<h3>Chọn thế nào</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Việc tốn &gt; 50 ms CPU</span><span class="v">Worker thread, hoặc đẩy sang hàng đợi nền (chương 13) nếu người dùng không cần câu trả lời ngay.</span></div>
  <div class="kv"><span class="k">Việc là một vòng lặp lớn bạn kiểm soát được</span><span class="v">Chia lô bằng setImmediate — lát ngắn, vòng lặp nóng chạy trên biến cục bộ.</span></div>
  <div class="kv"><span class="k">Bạn còn dư nhân CPU</span><span class="v">Cluster (hoặc nhiều container) để nhân năng lực phục vụ.</span></div>
  <div class="kv"><span class="k">Tốt nhất trong mọi cách</span><span class="v">Đừng làm việc đó ngay trong request. Hãy tính trước, cache lại, hoặc xếp vào hàng đợi.</span></div>
</div>
<div class="note-ct">Ở website này, xử lý video và ảnh không bao giờ diễn ra bên trong một request. Endpoint upload lưu file rồi trả về ngay lập tức; phần việc nặng chạy ở chỗ khác. Đó là mẫu hình cần thấm: <strong>một request nên quyết định và giao việc, chứ không nên ngồi tính.</strong></div>
<h3>Chọn chỗ để đẩy công việc nặng sang</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chia nhỏ, nếu nó ngắt quãng được</span><span class="lz-d">Cắt vòng lặp ra rồi nhường lượt bằng <code>setImmediate</code>. Phương án rẻ nhất, không thêm tiến trình nào, và vòng lặp vẫn phản hồi được giữa các mẩu.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Một worker thread, cho việc nặng CPU trong chính tiến trình này</span><span class="lz-d">Song song thật, chia sẻ bộ nhớ qua <code>SharedArrayBuffer</code>, và một ranh giới truyền thông điệp. Đúng cho xử lý ảnh, băm, phân tích cú pháp.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Một cụm (cluster), để dùng hết các nhân cho request</span><span class="lz-d">Nhiều tiến trình sau một cổng. Nó KHÔNG làm một handler chậm nhanh lên — nó làm N cái chạy được cùng lúc.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Một hàng đợi, khi công việc sống lâu hơn cái request</span><span class="lz-d">Chương 13. Người dùng nhận một id ngay lập tức và phần việc xảy ra ở nơi khác, đó là phương án duy nhất sống sót qua một lần khởi động lại.</span></div>
</div>
<a class="link-card codelab" href="/code-lab/nodejs-express${REF}#module-324" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Module 324 — Hiệu năng, Cache và Mở rộng</span><span class="lc-sub">10 bài tập về worker, cluster và giữ cho event loop luôn rảnh.</span></span>
</a>

<h3>🧪 Thực hành (10–15 phút)</h3>
<div class="callout ok"><ol>
<li>Lấy phép tính chặn từ 2.4 và đưa vào một Worker của <code>worker_threads</code>; xác nhận vòng lặp chính vẫn phản hồi trong lúc nó chạy.</li>
<li>Thử cách chia nhỏ thay vào đó: tách việc thành từng mẩu nhường chỗ bằng <code>setImmediate</code> giữa các mẩu, và so độ phản hồi.</li>
<li>Ghi chú khi nào cluster/nhiều-tiến-trình là công cụ đúng thay vì worker, và vì sao.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã chạy việc nặng trong worker thread không làm đóng băng vòng lặp và nói được khi nào chia nhỏ hay cluster hợp hơn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">worker_threads</span><span class="v">Luồng hệ điều hành thật cho việc nặng CPU, trao đổi bằng tin nhắn.</span></div>
  <div class="kv"><span class="k">Worker</span><span class="v">Một luồng riêng chạy một script, tách biệt khỏi luồng chính.</span></div>
  <div class="kv"><span class="k">Chia nhỏ (chunking)</span><span class="v">Tách việc để vòng lặp chạy giữa các mẩu.</span></div>
  <div class="kv"><span class="k">cluster</span><span class="v">Nhiều tiến trình Node chung một cổng để có thêm CPU.</span></div>
  <div class="kv"><span class="k">Trao đổi tin nhắn</span><span class="v">Cách luồng chính và worker trao dữ liệu (postMessage / sự kiện).</span></div>
  <div class="kv"><span class="k">Nặng CPU vs nặng I/O</span><span class="v">Việc nặng tính toán vs nặng chờ đợi — cách chữa khác nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Worker threads là cách sửa thật cho việc nặng CPU — chạy nó ngoài vòng lặp chính.</li><li>Chia nhỏ giữ vòng lặp sống bằng cách nhường chỗ giữa các mẩu, ít cô lập hơn.</li><li>Cluster thêm tiến trình để tăng thông lượng trên các nhân CPU.</li><li>Chọn theo hình dạng việc và đo cái giá của mỗi phương án.</li></ul>
</div>
`,
    },

    /* ─────────────────────────── 2.6 QUIZ ─────────────────────────── */
    {
      title: '2.6 — Chapter 2 quiz|||2.6 — Kiểm tra chương 2',
      slug: 'nodejs-2-6-quiz',
      type: 'QUIZ',
      description: 'Tám câu về runtime, event loop, thứ tự thực thi và cách xử lý việc nặng CPU.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">This chapter is the one that separates people who "use Node" from people who <em>understand</em> it. If a question feels uncertain, go back and re-run that experiment — the numbers teach faster than the prose.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Đây là chương phân biệt người "dùng được Node" với người <em>hiểu</em> Node. Câu nào thấy chưa chắc, hãy quay lại chạy lại đúng thí nghiệm đó — những con số dạy nhanh hơn lời văn nhiều.</p>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'Which two components make up the core of the Node.js runtime?|||Hai thành phần nào tạo nên lõi của Node.js runtime?',
            options: [
              'V8 and libuv',
              'V8 and npm',
              'Chrome and Express|||Chrome và Express',
              'libuv and TypeScript|||libuv và TypeScript',
            ],
            correctIndex: 0,
            explanation: 'The Node.js runtime is built on two core engines: V8 compiles and executes JavaScript, while libuv provides the event loop, async I/O, and thread pool, connected via C++ bindings. `npm` is a package manager rather than a runtime engine. Chrome is a browser that also embeds V8, and Express is a JavaScript web framework. TypeScript is a typed superset of JavaScript that compiles to JS before running.|||Lõi của Node.js runtime gồm hai động cơ: V8 biên dịch và chạy JavaScript, còn libuv cung cấp event loop, I/O bất đồng bộ và thread pool, nối với nhau qua lớp C++ bindings. `npm` là trình quản lý gói chứ không phải động cơ chạy. Chrome là trình duyệt cũng dùng V8, còn Express là framework viết bằng JavaScript. TypeScript là ngôn ngữ mở rộng thêm kiểu dữ liệu, cần biên dịch sang JavaScript trước khi chạy.',
            points: 1,
          },
          {
            question: 'What runs FIRST after all synchronous code finishes?|||Cái gì chạy ĐẦU TIÊN sau khi toàn bộ code đồng bộ chạy xong?',
            options: [
              'Expired `setTimeout` callbacks in the timers phase|||Các callback `setTimeout` đã tới hạn ở pha timers',
              'Pending `setImmediate` callbacks in the check phase|||Các callback `setImmediate` đang chờ ở pha check',
              'Callbacks waiting in the `process.nextTick` queue|||Các callback trong hàng đợi `process.nextTick`',
              'Completed I/O callbacks from the `poll` phase|||Các callback I/O đã hoàn thành ở pha `poll`',
            ],
            correctIndex: 2,
            explanation: 'Right after synchronous code completes, Node.js drains the `process.nextTick` queue (along with the microtask queue) before entering the event loop phases. `setTimeout` callbacks run in the timers phase, I/O callbacks run in the poll phase, and `setImmediate` callbacks run in the check phase, so all three wait until `process.nextTick` is completely empty.|||Ngay sau khi code đồng bộ chạy xong, Node.js xả cạn hàng đợi `process.nextTick` (cùng hàng đợi microtask) trước khi bước vào các pha của event loop. Callback của `setTimeout` thuộc pha timers, callback I/O thuộc pha poll, còn callback của `setImmediate` thuộc pha check, nên cả ba đều phải đợi đến khi hàng đợi `process.nextTick` trống hẳn.',
            points: 1,
          },
          {
            question: 'At the top level of a script, does setTimeout(fn, 0) run before setImmediate(fn)?|||Ở cấp cao nhất của một script, setTimeout(fn, 0) có chạy trước setImmediate(fn) không?',
            options: [
              '`setTimeout` runs first because a 0 ms timer expires right away|||`setTimeout` chạy trước vì mức trễ 0 ms hết hạn ngay lập tức',
              '`setImmediate` runs first because check runs ahead of the timers phase|||`setImmediate` chạy trước vì pha check đi trước pha timers mỗi vòng',
              'The order is unpredictable as `setTimeout` and `setImmediate` race|||Thứ tự không đoán được vì `setTimeout` và `setImmediate` đua nhau',
              'The OS decides whether `setTimeout` or `setImmediate` runs first|||Do hệ điều hành chọn `setTimeout` hay `setImmediate` chạy trước',
            ],
            correctIndex: 2,
            explanation: 'At the top level, the order is non-deterministic because Node.js clamps `setTimeout(fn, 0)` to 1 ms. On Node 20+, libuv runs expired timers once before entering the loop: if 1 ms has elapsed during startup, `setTimeout` runs first; otherwise it waits until the end of the first iteration and `setImmediate` wins. Thus 0 ms does not expire instantaneously, check does not universally precede timers, and the race depends on startup timing rather than OS-specific rules.|||Ở cấp cao nhất, thứ tự không tất định vì Node.js nâng `setTimeout(fn, 0)` lên tối thiểu 1 ms. Từ Node 20, libuv chạy các timer đã tới hạn một lần ngay trước khi vào vòng lặp: nếu quá trình khởi động đã qua 1 ms thì `setTimeout` chạy trước, nếu chưa thì `setImmediate` ở pha check thắng. Do đó 0 ms không hết hạn tức thì, pha check không đi trước pha timers trong mọi tình huống, và kết quả phụ thuộc thời gian khởi động chứ không do quy tắc cố định của hệ điều hành.',
            points: 1,
          },
          {
            question: 'Inside an I/O callback (e.g. after fs.readFile), which runs first?|||Bên trong một callback I/O (ví dụ sau fs.readFile), cái nào chạy trước?',
            options: [
              'The `setImmediate` callback executes first|||Callback của `setImmediate` chạy trước tiên',
              'The `setTimeout` callback at 0 ms runs first|||Callback của `setTimeout` với 0 ms chạy trước',
              'Either `setTimeout` or `setImmediate` can win|||Thứ tự `setTimeout` và `setImmediate` ngẫu nhiên',
              'Whichever is registered first in `fs.readFile`|||Cái nào gọi trước trong `fs.readFile` chạy trước',
            ],
            correctIndex: 0,
            explanation: 'An I/O callback like `fs.readFile` executes in the poll phase, and the check phase (`setImmediate`) comes immediately after poll, before the loop reaches close and timers. Therefore `setImmediate` runs before `setTimeout(fn, 0)` here, even when `setTimeout` is registered first in code. The order is deterministic inside I/O callbacks, unlike at the top level of a script.|||Callback I/O như `fs.readFile` chạy trong pha poll, còn pha check (nơi chạy `setImmediate`) nằm ngay sau poll, trước khi vòng lặp đi qua close rồi mới tới pha timers. Vì vậy `setImmediate` chạy trước `setTimeout(fn, 0)` ngay cả khi `setTimeout` được gọi trước trong code. Thứ tự bên trong callback I/O là xác định, khác với khi gọi ở cấp cao nhất của script.',
            points: 1,
          },
          {
            question: 'A synchronous loop takes 2871 ms. What happens to a setInterval(fn, 100) heartbeat?|||Một vòng lặp đồng bộ mất 2871 ms. Chuyện gì xảy ra với nhịp tim setInterval(fn, 100)?',
            options: [
              'It keeps firing every 100 ms on a separate thread|||Nó vẫn chạy đều mỗi 100 ms trên một luồng khác',
              'It is delayed by roughly 2873 ms until the loop ends|||Nó bị trễ khoảng 2873 ms cho tới khi vòng lặp xong',
              'It is cancelled automatically after missed ticks|||Nó bị huỷ tự động sau khi lỡ vài nhịp liên tiếp',
              'It fires 28 times back to back once the loop ends|||Nó chạy dồn 28 lần liên tiếp ngay sau vòng lặp',
            ],
            correctIndex: 1,
            explanation: 'JavaScript runs on a single main thread, so a 2871 ms synchronous loop blocks the event loop and prevents any timer callback from running until it finishes, causing roughly 2873 ms of lag. Timers do not run on a separate thread, Node.js does not auto-cancel a delayed `setInterval`, and missed intervals are not replayed 28 times in a burst afterward.|||JavaScript chạy trên một luồng chính duy nhất, nên vòng lặp đồng bộ 2871 ms chặn cứng event loop và khiến không callback timer nào chạy được cho tới khi nó xong, gây độ trễ khoảng 2873 ms. Timer không chạy trên luồng khác, Node.js không tự huỷ `setInterval` bị trễ, và các nhịp đã lỡ cũng không chạy dồn 28 lần liên tiếp sau đó.',
            points: 1,
          },
          {
            question: 'What is the DEFAULT size of the libuv thread pool?|||Kích thước MẶC ĐỊNH của thread pool libuv là bao nhiêu?',
            options: ['A single thread for the `libuv` pool|||Một luồng duy nhất trong pool `libuv`', 'A set of 4 threads in the `libuv` pool|||Nhóm gồm 4 luồng trong pool của `libuv`', 'A group of 8 threads in the `libuv` pool|||Nhóm gồm 8 luồng chạy trong pool `libuv`', 'One `libuv` thread per machine CPU core|||Bằng đúng số nhân CPU của máy cho `libuv`'],
            correctIndex: 1,
            explanation: 'By default, libuv creates a thread pool of 4 threads to handle blocking operations such as file I/O, DNS lookups, zlib compression, and crypto functions like `crypto.pbkdf2`. It is not limited to 1 thread (only your JavaScript main thread is single-threaded), it does not default to 8 threads unless configured via `UV_THREADPOOL_SIZE=8`, and it does not automatically match the machine\'s CPU core count.|||Mặc định, libuv tạo một thread pool gồm 4 luồng để xử lý các tác vụ chặn như I/O file, tra cứu DNS, nén zlib và mã hoá như `crypto.pbkdf2`. Pool này không phải 1 luồng (chỉ luồng chạy JavaScript của bạn là đơn luồng), không mặc định là 8 luồng trừ khi bạn đặt `UV_THREADPOOL_SIZE=8`, và cũng không tự động lấy bằng số nhân CPU của máy.',
            points: 1,
          },
          {
            question: 'Which work does the libuv thread pool NOT handle?|||Loại việc nào KHÔNG được thread pool của libuv gánh?',
            options: [
              'Async file reads such as `fs.readFile`|||Đọc file bất đồng bộ bằng `fs.readFile`',
              'Password hashing using `crypto.pbkdf2`|||Băm mật khẩu bằng hàm `crypto.pbkdf2`',
              'Hostname lookups via `dns.lookup` calls|||Tra cứu tên miền bằng hàm `dns.lookup`',
              'Your own JavaScript `for`-loop computation|||Vòng lặp `for` JavaScript do bạn tự viết',
            ],
            correctIndex: 3,
            explanation: 'Your own JavaScript code, including any `for`-loop, executes directly on the single V8 main thread and is not offloaded to the libuv thread pool. By contrast, libuv uses its thread pool for blocking C/OS operations that lack uniform async OS APIs, including file I/O like `fs.readFile`, CPU-heavy crypto such as `crypto.pbkdf2`, and hostname lookups via `dns.lookup`.|||Code JavaScript của bạn, kể cả các vòng lặp `for`, chạy trực tiếp trên luồng chính V8 chứ không được đẩy vào thread pool của libuv. Ngược lại, thread pool của libuv được dùng cho các thao tác chặn như I/O file (`fs.readFile`), các hàm mã hoá nặng như `crypto.pbkdf2`, nén zlib và tra cứu tên miền qua `dns.lookup`.',
            points: 1,
          },
          {
            question: 'Moving a 2871 ms computation to a worker thread changed loop lag from 2873 ms to what?|||Chuyển phép tính 2871 ms sang worker thread làm độ trễ vòng lặp đổi từ 2873 ms xuống còn bao nhiêu?',
            options: [
              'About 2 ms while the worker ran the task|||Khoảng 2 ms trong lúc worker chạy phép tính',
              'About 1400 ms by splitting the work in half|||Khoảng 1400 ms vì thời gian trễ giảm một nửa',
              'Still 2873 ms because workers share the loop|||Vẫn 2873 ms vì worker vẫn chặn event loop chính',
              'Exactly 0 ms and the work finished instantly|||Đúng 0 ms và phép tính cũng xong ngay tức thì',
            ],
            correctIndex: 0,
            explanation: 'In the experiment, moving the loop to a worker thread dropped max event-loop lag from 2873 ms to about 2 ms because a worker has its own V8 instance and event loop, keeping the main thread free. Workers do not share the main event loop, nor do they merely halve the lag. The lag is also not strictly 0 ms, and the computation itself still took roughly 2.9 seconds (slightly longer due to worker startup overhead).|||Trong thí nghiệm, chuyển vòng lặp sang worker thread giúp độ trễ event loop tối đa giảm từ 2873 ms xuống khoảng 2 ms vì worker có bản V8 và event loop riêng, giữ luồng chính rảnh để phục vụ việc khác. Worker không dùng chung event loop chính và cũng không chỉ giảm một nửa độ trễ. Độ trễ không bằng đúng 0 ms, còn bản thân phép tính vẫn mất khoảng 2,9 giây (nhỉnh hơn chút do tốn thời gian khởi động worker).',
            points: 1,
          },
        ],
      },
    },
  ],
};
