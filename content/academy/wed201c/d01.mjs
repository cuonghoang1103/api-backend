/**
 * WED201c — chương 1 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WED201c) 2026-11-30T04:48.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "1.5 — How the web works: browser, URL, HTTP, and the history of HTML|||1.5 — Web chạy thế nào: trình duyệt, URL, HTTP và lịch sử HTML",
      slug: "wed201c-d1-5-web-chay-the-nao",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu trọn đường đi client–server, cấu trúc URL, DNS, HTTP qua DevTools Network, trình duyệt parse HTML thành DOM, lịch sử HTML5 và bộ công cụ VS Code, Live Server.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 1 · Lesson 1.5 · MOOC 1 – Module 1 (Session 1, CLO1)</span>
<h2>From typing a URL to seeing a webpage: how the web, HTTP, browsers and HTML actually work</h2>
<p class="lead">Every time you type <code>https://cuongthai.com</code> or open FPTU's FAP portal and press Enter, a hidden chain of events finishes in a fraction of a second: your browser looks up a server address via DNS, sends an HTTP request, receives raw HTML text, parses that text into the DOM, and paints pixels onto your screen. Understanding this chain — together with how HTML evolved from 1991 to today's Living Standard and why three lines at the top of every file matter — is the exact foundation of <strong>MOOC 1 – Module 1 (Session 1 on FLM, CLO1)</strong>.</p>
<p>In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">Lesson 0.4 — Start here</a> you saw the big picture of HTML, CSS, JavaScript and the grading rules, and in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html">Lesson 1.1</a> you met your first HTML skeleton. If you already studied the overview in <a href="/courses/web-foundations/learn?lessonSlug=wf-0-2-web-hoat-dong">Web Foundations 0.2 — How the web works</a>, treat this lesson as the deeper WED201c exam-focused version aligned with University of Michigan's MOOC 1 – Module 1. After this lesson, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">Lesson 1.6</a> will zoom into the DOM tree and semantic tags in full detail.</p>

<p><img src="https://media.cuongthai.com/images/academy/WED201c/wed201c-d1-5-web-chay-the-nao-a1.webp" alt="Flat vector diagram showing a browser on a laptop looking up an address via a directory icon, requesting a document from a server rack, and transforming the returned markup into a branching tree and rendered webpage layout"></p>

<h3>Client–server model, DNS, and the anatomy of a URL</h3>
<p>The World Wide Web runs on a simple division of labour called the <strong>client–server model</strong>. Think of ordering milk tea over a delivery app. Your phone is the <strong>client</strong> (the software that asks for something), the shop's kitchen is the <strong>server</strong> (the machine that stores resources and responds to requests), and the delivery address with floor and room number is the <strong>URL</strong> (Uniform Resource Locator).</p>
<p>On the web, your browser (Chrome, Edge, Safari, Firefox) is the client, and a remote computer running web server software (such as Nginx, Apache, or a Node.js/Java backend) is the server. There is one catch: computers on the Internet locate each other using numeric <strong>IP addresses</strong> (for example <code>203.0.113.10</code>), not human-friendly names like <code>cuongthai.com</code>. That is why the web relies on <strong>DNS</strong> (Domain Name System) — the Internet's global phonebook that translates a domain name into an IP address before the browser can open a connection.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You enter a URL</span><span class="lz-d">You type an address or click a link in the browser. The browser reads the protocol, domain name, path and query string.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">DNS lookup</span><span class="lz-d">If the IP is not cached locally, the browser asks a DNS resolver to translate the domain name into the server's IP address.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Connect &amp; send HTTP request</span><span class="lz-d">The browser opens a network connection (encrypted with TLS when using <code>https://</code>) and sends an HTTP request asking for a specific path.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Server returns HTTP response</span><span class="lz-d">The server finds or generates the file and replies with a status code (such as <code>200 OK</code>), headers and the HTML text body.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Browser parses &amp; renders</span><span class="lz-d">The browser parses HTML into the DOM, fetches linked CSS, images and JS in extra requests, and paints the page on screen.</span></div>
</div>

<p><strong>Every piece of a URL has a strict job.</strong> Take a real lesson link from this platform: <code>https://cuongthai.com/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi#cau-truc-url</code>. Let us break down every component:</p>
<table>
  <thead>
    <tr><th>Part</th><th>Example</th><th>Role</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Protocol / Scheme</strong></td><td><code>https:</code></td><td>Rule set for talking to the server. <code>https://</code> is encrypted HTTP; <code>http://</code> is plain text; <code>file://</code> opens a local file directly from disk with no server.</td></tr>
    <tr><td><strong>Host / Domain name</strong></td><td><code>cuongthai.com</code></td><td>Identifies which server on the Internet to contact (resolved to an IP via DNS). Locally you often see <code>localhost</code> or <code>127.0.0.1</code>.</td></tr>
    <tr><td><strong>Port</strong></td><td><code>:443</code> or <code>:5500</code></td><td>Which "door" on that server receives the connection. Browsers hide standard default ports: <code>80</code> for HTTP and <code>443</code> for HTTPS. Local tools like Live Server use explicit ports such as <code>5500</code>.</td></tr>
    <tr><td><strong>Path</strong></td><td><code>/academy/courses/web-design/learn</code></td><td>Points to the specific page, file or route inside that server.</td></tr>
    <tr><td><strong>Query string</strong></td><td><code>?lessonSlug=…&amp;lang=vi</code></td><td>Key-value parameters after <code>?</code> (separated by <code>&amp;</code>) sent to the server or read by JavaScript to filter, search or select an item.</td></tr>
    <tr><td><strong>Fragment / Hash</strong></td><td><code>#cau-truc-url</code></td><td>An in-page anchor starting with <code>#</code> that tells the browser to scroll to an element with that <code>id</code>. <strong>Crucial rule: the fragment is NEVER sent to the server.</strong></td></tr>
  </tbody>
</table>

<p>Let us inspect real URLs programmatically using Node.js's standard built-in <code>URL</code> parser (run from <code>chay/wed201c-d1-5-web-chay-the-nao/01-parse-url.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-parse-url.mjs — Dissect URLs into their components using the standard URL API</span>
const sampleUrls = [
  'https://cuongthai.com/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi#cau-truc-url',
  'http://127.0.0.1:5500/01-trang-chuan.html?mode=debug',
  'https://www.coursera.org/learn/html?utm_source=fptu#syllabus'
];

for (const raw of sampleUrls) {
  const u = new URL(raw);
  const defaultPort = u.protocol === 'https:' ? '443 (mặc định)' : u.protocol === 'http:' ? '80 (mặc định)' : '(không có)';
  console.log('URL gốc     :', raw);
  console.log('  protocol  :', u.protocol);
  console.log('  hostname  :', u.hostname);
  console.log('  port      :', u.port || defaultPort);
  console.log('  pathname  :', u.pathname);
  console.log('  search    :', u.search || '(trống)');
  console.log('  hash      :', u.hash || '(trống) — KHÔNG gửi lên server');
  console.log('  sent to server:', u.pathname + u.search);
  console.log('---');
}</code></pre>
<div class="out">URL gốc     : https://cuongthai.com/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi#cau-truc-url
  protocol  : https:
  hostname  : cuongthai.com
  port      : 443 (mặc định)
  pathname  : /academy/courses/web-design/learn
  search    : ?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi
  hash      : #cau-truc-url
  sent to server: /academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi
---
URL gốc     : http://127.0.0.1:5500/01-trang-chuan.html?mode=debug
  protocol  : http:
  hostname  : 127.0.0.1
  port      : 5500
  pathname  : /01-trang-chuan.html
  search    : ?mode=debug
  hash      : (trống) — KHÔNG gửi lên server
  sent to server: /01-trang-chuan.html?mode=debug
---
URL gốc     : https://www.coursera.org/learn/html?utm_source=fptu#syllabus
  protocol  : https:
  hostname  : www.coursera.org
  port      : 443 (mặc định)
  pathname  : /learn/html
  search    : ?utm_source=fptu
  hash      : #syllabus
  sent to server: /learn/html?utm_source=fptu
---</div>

<p><strong>What if something fails along the way?</strong> Watching the exact Chrome error message immediately tells you which step broke: if you misspell a domain name (say <code>cuongthaiii.invalid</code>), DNS lookup fails and Chrome shows <code>ERR_NAME_NOT_RESOLVED</code>. If you open <code>http://127.0.0.1:5500</code> after turning off Live Server, DNS does not fail (the IP is your own laptop), so the browser reaches the port and gets rejected with <code>ERR_CONNECTION_REFUSED</code>. To go much deeper into DNS records, TCP handshakes and TLS certificates, see <a href="/courses/networking-for-developers">Networking for Developers</a>.</p>

<div class="note-ct"><strong>Real production example on cuongthai.com:</strong> When you open this very lesson, DNS resolves <code>cuongthai.com</code> to the VPS IP address. Nginx listens on HTTPS port <code>443</code>, terminates encryption, and routes page requests to the Next.js (React) frontend and API calls to the Node.js + Express + TypeScript backend (backed by PostgreSQL via Prisma), while lesson images are served from Cloudflare R2 object storage. Explore the full architecture later in <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>.</div>

<h3>HTTP request and response — and watching them live in DevTools Network</h3>
<p>Once the browser knows the server's IP, both sides talk using <strong>HTTP</strong> (HyperText Transfer Protocol) — or <strong>HTTPS</strong> when wrapped in TLS encryption. Think of HTTP as a polite pair of structured letters: the browser sends a <strong>Request</strong> ("Please give me <code>/index.html</code>, I accept HTML and Vietnamese/English"), and the server sends back a <strong>Response</strong> ("200 OK, here are 970 bytes of UTF-8 HTML").</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">HTTP Request line</span><span class="lz-v">Method + target path + version, e.g. <code>GET /index.html HTTP/1.1</code>. Common methods: <code>GET</code> (fetch a page/resource) and <code>POST</code> (submit form data).</span></div>
  <div class="lz-layer"><span class="lz-k">Request headers</span><span class="lz-v">Key-value metadata such as <code>Host: cuongthai.com</code>, <code>User-Agent</code> (which browser), <code>Accept</code> (preferred formats) and cookies.</span></div>
  <div class="lz-layer"><span class="lz-k">HTTP Response status</span><span class="lz-v">Version + 3-digit status code + phrase: <code>200 OK</code> (success), <code>301/302</code> (redirect), <code>304 Not Modified</code> (use browser cache), <code>404 Not Found</code> (missing file/wrong path), <code>500 Internal Server Error</code> (server crash).</span></div>
  <div class="lz-layer"><span class="lz-k">Response headers &amp; body</span><span class="lz-v">Metadata like <code>Content-Type: text/html; charset=utf-8</code> and <code>Content-Length</code>, followed by a blank line and the actual payload (HTML text, CSS, JSON or image bytes).</span></div>
</div>

<p><strong>A full request, line by line.</strong> This is what the browser actually sends before the response above comes back:</p>
<pre><code class="language-http">GET /index.html HTTP/1.1
Host: 127.0.0.1:5500
User-Agent: Mozilla/5.0 (Macintosh)
Accept: text/html
</code></pre>
<p>Line 1 is the request line (method, path, version). <code>Host</code> says which site you want (one server can host many). <code>User-Agent</code> names your browser. <code>Accept: text/html</code> says "I prefer HTML". A blank line ends the headers. Open DevTools → Network → click a request → <strong>Request Headers</strong>: you will see the same lines (plus extras such as <code>Accept-Language</code> and <code>Cookie</code>).</p>

<p><strong>Crucial real-world detail: loading ONE web page triggers MANY HTTP requests.</strong> The very first request only downloads the HTML document. As the browser reads that HTML and sees <code>&lt;link rel="stylesheet"&gt;</code>, <code>&lt;img src="…"&gt;</code> or <code>&lt;script src="…"&gt;</code>, it fires off separate HTTP requests for each CSS file, image, font and script. That is why opening Chrome DevTools (<code>F12</code> on Windows or <code>Cmd + Option + I</code> on macOS) → <strong>Network</strong> tab and reloading shows dozens of rows in a waterfall timeline — the first row is the HTML document, followed by every asset it references.</p>

<p>Here is a runnable Node.js simulation (<code>chay/wed201c-d1-5-web-chay-the-nao/02-http-router-demo.mjs</code>) that reads our real sample file <code>01-trang-chuan.html</code> and builds the exact HTTP/1.1 response status lines and headers a web server produces for three common scenarios (<code>200 OK</code>, <code>302 Found</code>, and <code>404 Not Found</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-http-router-demo.mjs — Simulate how a web server turns HTTP Requests into HTTP Responses</span>
import fs from 'node:fs';
import path from 'node:path';

const htmlPath = path.join(path.dirname(new URL(import.meta.url).pathname), '01-trang-chuan.html');
const htmlBody = fs.readFileSync(htmlPath, 'utf8');

function handleHttpRequest(method, targetPath) {
  if (method !== 'GET') {
    return {
      statusLine: 'HTTP/1.1 405 Method Not Allowed',
      headers: { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Chi ho tro phuong thuc GET'
    };
  }
  if (targetPath === '/' || targetPath === '/index.html') {
    return {
      statusLine: 'HTTP/1.1 200 OK',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': String(Buffer.byteLength(htmlBody, 'utf8'))
      },
      body: htmlBody
    };
  }
  if (targetPath === '/trang-cu') {
    return {
      statusLine: 'HTTP/1.1 302 Found',
      headers: { Location: '/' },
      body: ''
    };
  }
  const notFoundText = '404 Not Found: Khong tim thay ' + targetPath;
  return {
    statusLine: 'HTTP/1.1 404 Not Found',
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': String(Buffer.byteLength(notFoundText, 'utf8'))
    },
    body: notFoundText
  };
}

for (const reqPath of ['/', '/trang-cu', '/images/logo-thieu.png']) {
  const res = handleHttpRequest('GET', reqPath);
  console.log('&gt;&gt;&gt; REQUEST : GET ' + reqPath + ' HTTP/1.1');
  console.log('&lt;&lt;&lt; RESPONSE:', res.statusLine);
  for (const [k, v] of Object.entries(res.headers)) {
    console.log('    ' + k + ': ' + v);
  }
  const firstLine = (res.body.split('&#92;n')[0] || '(body rỗng)').trim();
  console.log('    [Body dòng đầu]:', firstLine);
  console.log('---');
}</code></pre>
<div class="out">&gt;&gt;&gt; REQUEST : GET / HTTP/1.1
&lt;&lt;&lt; RESPONSE: HTTP/1.1 200 OK
    Content-Type: text/html; charset=utf-8
    Content-Length: 970
    [Body dòng đầu]: &lt;!DOCTYPE html&gt;
---
&gt;&gt;&gt; REQUEST : GET /trang-cu HTTP/1.1
&lt;&lt;&lt; RESPONSE: HTTP/1.1 302 Found
    Location: /
    [Body dòng đầu]: (body rỗng)
---
&gt;&gt;&gt; REQUEST : GET /images/logo-thieu.png HTTP/1.1
&lt;&lt;&lt; RESPONSE: HTTP/1.1 404 Not Found
    Content-Type: text/plain; charset=utf-8
    Content-Length: 52
    [Body dòng đầu]: 404 Not Found: Khong tim thay /images/logo-thieu.png
---</div>

<p><em>Note:</em> this is a simulated handler function — it opens no network port. A real server such as Live Server does the same job: read the request, pick a status, set headers, send the body.</p>

<p>Want to go deeper into HTTP methods, headers, status codes and REST APIs for your Node.js and Spring Boot track? Follow up with <a href="/courses/web-foundations/learn?lessonSlug=wf-6-1-request-response">Web Foundations 6.1 — Request &amp; Response</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-6-3-status-codes">6.3 — HTTP Status Codes</a>.</p>

<h3>HTTP is stateless: why cookies exist</h3>
<p>Each HTTP request is independent: the server does not remember who you are between two requests, like a clerk with no memory who treats every visitor as a stranger. To "remember" you, the server hands your browser a token in a <code>Set-Cookie</code> response header (for example a session ID after you log in); the browser then attaches it as the <code>Cookie</code> request header on every later request. That is why a login session is really just a cookie — and why stealing the cookie means stealing the session, as the next section shows.</p>

<h3>The attacker's view: URL phishing and unencrypted HTTP on public Wi-Fi</h3>
<p>Knowing how URLs and HTTP really work is not just for passing exams — it protects your own FPTU account, banking login and future users every day. Two real-world attack techniques abuse people who do not read URLs and protocols carefully:</p>
<ul>
  <li><strong>URL spoofing &amp; phishing domains:</strong> Attackers send urgent emails or chat links like <code>https://fpt.edu.vn.xacminh-taikhoan.example/login</code> or use the obscure <code>userinfo@host</code> syntax <code>https://fpt.edu.vn@attacker.example/fap-login</code>. A hasty reader sees <code>fpt.edu.vn</code> at the start and clicks. In reality, the true domain always sits <strong>immediately before the first single <code>/</code> after <code>://</code></strong> (and after any <code>@</code> sign). In 2017, security researcher Xudong Zheng also demonstrated an <strong>IDN homograph attack</strong> in Chrome and Firefox where a domain spelled with Cyrillic lookalike letters appeared visually identical to <code>apple.com</code> in the address bar — Chrome fixed it in version 58, while Firefox advised users to turn on Punycode display (the <code>network.IDN_show_punycode</code> setting) rather than changing its default. Raw Punycode looks like <code>xn--…</code>.</li>
  <li><strong>Eavesdropping on plain HTTP over public Wi-Fi:</strong> Plain <code>http://</code> sends requests, cookies and form data in readable text across the local network. Back in <strong>2010</strong>, developer Eric Butler released <strong>Firesheep</strong>, a Firefox extension that demonstrated how trivially anyone on a coffee-shop Wi-Fi network could hijack unencrypted HTTP session cookies — an event that accelerated the whole web industry's move to default HTTPS. Always check for <code>https://</code> and the exact hostname before entering any password.</li>
</ul>

<p>Run <code>chay/wed201c-d1-5-web-chay-the-nao/04-check-url-spoofing.mjs</code> to see how the browser's own URL parser exposes fake domains instantly:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-check-url-spoofing.mjs — Extract the real hostname to spot phishing links</span>
const suspiciousLinks = [
  'https://fap.fpt.edu.vn/Default.aspx',
  'https://fpt.edu.vn.xacminh-taikhoan.example/login',
  'https://fpt.edu.vn@attacker.example/fap-login',
  'https://cuongthai.com/academy/courses/web-design'
];

for (const link of suspiciousLinks) {
  const u = new URL(link);
  const isOfficialFpt = u.hostname === 'fpt.edu.vn' || u.hostname.endsWith('.fpt.edu.vn');
  const isOfficialCt = u.hostname === 'cuongthai.com' || u.hostname.endsWith('.cuongthai.com');
  const verdict = isOfficialFpt
    ? 'HỢP LỆ (thuộc fpt.edu.vn)'
    : isOfficialCt
      ? 'HỢP LỆ (thuộc cuongthai.com)'
      : 'CẢNH BÁO — tên miền thật là "' + u.hostname + '"!';
  console.log('Link     :', link);
  console.log('  username:', u.username || '(không có)');
  console.log('  hostname:', u.hostname);
  console.log('  Kết luận:', verdict);
  console.log('---');
}</code></pre>
<div class="out">Link     : https://fap.fpt.edu.vn/Default.aspx
  username: (không có)
  hostname: fap.fpt.edu.vn
  Kết luận: HỢP LỆ (thuộc fpt.edu.vn)
---
Link     : https://fpt.edu.vn.xacminh-taikhoan.example/login
  username: (không có)
  hostname: fpt.edu.vn.xacminh-taikhoan.example
  Kết luận: CẢNH BÁO — tên miền thật là "fpt.edu.vn.xacminh-taikhoan.example"!
---
Link     : https://fpt.edu.vn@attacker.example/fap-login
  username: fpt.edu.vn
  hostname: attacker.example
  Kết luận: CẢNH BÁO — tên miền thật là "attacker.example"!
---
Link     : https://cuongthai.com/academy/courses/web-design
  username: (không có)
  hostname: cuongthai.com
  Kết luận: HỢP LỆ (thuộc cuongthai.com)
---</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the left side of a URL or the green padlock alone.</strong> A padlock (<code>https://</code>) only proves the connection to <em>that server</em> is encrypted — attackers can get free HTTPS certificates for <code>fpt.edu.vn.xacminh-taikhoan.example</code> just as easily as legitimate sites. Always read the <strong>hostname</strong> right before the first <code>/</code>, from right to left (<code>.edu.vn</code> → <code>fpt.edu.vn</code>).</p></div>

<h3>How the browser turns HTML text into a visible page: parse → DOM → render</h3>
<p>What arrives inside the HTTP response body is just plain text — a stream of bytes like <code>&lt;h1&gt;Hello&lt;/h1&gt;</code>. Your browser cannot paint raw text tags directly. Inside its rendering engine (Blink in Chrome/Edge, Gecko in Firefox, WebKit in Safari), it runs a clean five-stage pipeline:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Decode bytes</span><span class="lz-d">The browser reads raw bytes from the network and decodes them into characters using the declared character encoding (ideally <code>UTF-8</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Parse HTML → DOM</span><span class="lz-d">The HTML parser breaks characters into start tags, end tags and text, then builds an in-memory parent-child tree called the <strong>DOM</strong> (Document Object Model).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Parse CSS → CSSOM</span><span class="lz-d">As it discovers stylesheets, the browser downloads and parses CSS rules into a matching style tree called the <strong>CSSOM</strong> (CSS Object Model).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Build Render Tree</span><span class="lz-d">The browser combines DOM + CSSOM into the <strong>Render Tree</strong> containing only visible nodes (invisible elements like <code>&lt;head&gt;</code> or <code>display: none</code> are left out).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Layout &amp; Paint</span><span class="lz-d"><strong>Layout</strong> calculates exact coordinates and box sizes on your viewport; <strong>Paint</strong> draws text, backgrounds, borders and images into screen pixels.</span></div>
</div>

<p>Think of it like assembling flat-pack furniture. Raw HTML bytes are the printed instruction sheet; the <strong>DOM</strong> is the structured parts tree in your head; CSS is the finish and room placement plan; <strong>Layout</strong> measures where every shelf fits; and <strong>Paint</strong> is the finished piece standing in the room.</p>
<p>One vital trait of the HTML5 parser: it is <strong>forgiving</strong>. If you forget a closing <code>&lt;/p&gt;</code> or mis-nest two tags, unlike Java or JavaScript, the browser will not crash with a syntax error — it silently guesses what you meant and repairs the DOM tree. That keeps the web resilient, but it also means invalid HTML can produce strange layout bugs if you never check DevTools or the W3C Validator. We will study the DOM tree, parent/child/sibling nodes and silent browser repairs in depth in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">Lesson 1.6</a>, and explore rendering performance (reflow/repaint) later in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">Lesson A.2</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">Web Foundations 15.1 — Browser rendering pipeline</a>.</p>

<h3>The evolution of HTML: from HTML 1 to 4.01, XHTML, HTML5 and the Living Standard</h3>
<p>In Lesson 0.4 you met the timeline of the whole web platform. MOOC 1 – Module 1 zooms specifically into the <strong>history of HTML</strong> because it explains why modern HTML looks the way it does — and why legacy syntax still shows up in old blog posts and exam questions.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1991 — First HTML ("HTML Tags" at CERN)</div><div class="lz-nsub">Tim Berners-Lee published a small set of tags (headings, paragraphs, lists, hyperlinks) so scientists could connect research documents over the Internet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1995–1999 — HTML 2.0 → HTML 3.2 → HTML 4.01</div><div class="lz-nsub">HTML 2.0 (RFC 1866, 1995) standardised forms; HTML 4.01 (W3C Recommendation, Dec 1999) matured tables, forms and encouraged separating presentation into CSS (1996), ending the chaotic "Browser Wars" era of incompatible vendor tags.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Jan 2000 — XHTML 1.0 (Strict XML rules)</div><div class="lz-nsub">W3C reformulated HTML 4.01 as strict XML: lowercase tag names mandatory, every attribute quoted, every tag explicitly closed (even <code>&lt;br /&gt;</code> and <code>&lt;img /&gt;</code>). When served as <code>application/xhtml+xml</code>, a single unclosed tag caused the browser to abort rendering with an error page.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">2004 → 28 Oct 2014 — WHATWG &amp; HTML5</div><div class="lz-nsub">In 2004, engineers from Apple, Mozilla and Opera formed WHATWG to evolve HTML practically for web apps instead of abandoning backwards compatibility. Their work converged with W3C into <strong>HTML5</strong> (W3C Recommendation, 28 October 2014): simple <code>&lt;!DOCTYPE html&gt;</code>, semantic tags, native <code>&lt;audio&gt;</code>/<code>&lt;video&gt;</code>, and standardised error recovery.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">2019–present — HTML Living Standard</div><div class="lz-nsub">In 2019, W3C and WHATWG agreed to maintain a single, continuously updated specification — the <strong>HTML Living Standard</strong> (<code>html.spec.whatwg.org</code>). Features evolve incrementally; there will be no "HTML6".</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Dimension</th><th>HTML 4.01 (1999)</th><th>XHTML 1.0 (2000)</th><th>HTML5 / Living Standard</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>DOCTYPE</strong></td><td>Very long, with an SGML DTD URL</td><td>Very long, with an XML DTD URL</td><td>Short: <code>&lt;!DOCTYPE html&gt;</code></td></tr>
    <tr><td><strong>Syntax strictness</strong></td><td>Loose, inconsistent error handling across browsers</td><td>Strict XML: lowercase, quoted attributes, self-closing <code>/&gt;</code></td><td>Clean &amp; forgiving, with exact standardised parsing rules</td></tr>
    <tr><td><strong>Semantic layout</strong></td><td>Mostly <code>&lt;div id="header"&gt;</code></td><td>Mostly <code>&lt;div id="header"&gt;</code></td><td>Dedicated <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code></td></tr>
    <tr><td><strong>Audio / Video</strong></td><td>Required plugins (e.g. Flash)</td><td>Required plugins</td><td>Native <code>&lt;audio&gt;</code> and <code>&lt;video&gt;</code> elements</td></tr>
  </tbody>
</table>

<p><em>Jargon check:</em> a <strong>DTD</strong> (Document Type Definition) is a rules file listing which tags are allowed; <strong>SGML</strong> and <strong>XML</strong> are the older "parent" markup languages of HTML 4.01 and XHTML. You never need to memorise those long DOCTYPE lines — just know HTML5 replaced them with <code>&lt;!DOCTYPE html&gt;</code>.</p>

<h3>Three non-negotiable declarations: DOCTYPE, charset and lang</h3>
<p>Before writing a single heading or paragraph, every professional HTML5 file begins with three critical declarations. Students often treat them as boilerplate copied blindly — until a broken layout, garbled Vietnamese text or failed validation costs them points in MOOC 1 or the PE exam:</p>
<ul>
  <li><strong><code>&lt;!DOCTYPE html&gt;</code> (Document Type Declaration):</strong> Placed on the very first line. It is <em>not</em> an HTML tag (it has no closing tag) — it is an instruction telling the browser to render in <strong>Standards Mode</strong>. Without it, browsers fall back to <strong>Quirks Mode</strong> (emulating 1990s browser quirks in CSS box sizing and layout). You can test the active mode live in DevTools Console with <code>document.compatMode</code>: <code>"CSS1Compat"</code> means Standards Mode; <code>"BackCompat"</code> means Quirks Mode!</li>
  <li><strong><code>&lt;meta charset="UTF-8"&gt;</code> (Character Encoding):</strong> Declares UTF-8, which supports Vietnamese diacritics, English, Japanese, mathematical symbols and emoji cleanly. Per the HTML Living Standard, place it as early as possible inside <code>&lt;head&gt;</code> — specifically within the <strong>first 1024 bytes</strong> of the file — so the parser does not have to restart or misread characters into gibberish (<em>mojibake</em> like <code>TiÃªng Viá»‡t</code>).</li>
  <li><strong><code>&lt;html lang="vi"&gt;</code> (or <code>lang="en"</code>):</strong> Declares the primary language of the document. Screen readers use it to load the right pronunciation engine (setting <code>lang="en"</code> on a Vietnamese page makes screen readers mangle every word), browsers use it to decide whether to offer translation, search engines use it for regional indexing, and the W3C Validator warns when it is missing.</li>
</ul>
<p>You will also see VS Code add <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;</code> inside <code>&lt;head&gt;</code>. Keep it there — it tells mobile browsers not to zoom the page out like a tiny desktop screen (covered in detail in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Lesson 4.2 — Viewport &amp; media queries</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>&lt;!DOCTYPE html&gt;</code> or leaving <code>lang="en"</code> on a Vietnamese page.</strong> A missing DOCTYPE silently activates Quirks Mode, making your CSS widths and vertical alignment behave differently from every modern guide. And copying VS Code's default <code>&lt;html lang="en"&gt;</code> without changing it to <code>lang="vi"</code> for Vietnamese content breaks screen-reader pronunciation and triggers Chrome's unwanted "Translate this page?" banner.</p></div>

<h3>Tools and workflow tips: VS Code, Live Server and DevTools</h3>
<p>You installed VS Code and a browser in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">Lesson 0.3</a>. MOOC 1 – Module 1 wraps up with <strong>Tools &amp; tips</strong> — the daily habits that separate smooth coding from frustrating mysteries (see also <a href="/courses/web-foundations/learn?lessonSlug=wf-1-2-vscode">Web Foundations 1.2 — VS Code</a> and <a href="/courses/ide-va-do-nghe-dev">IDE &amp; Developer Toolbox</a>):</p>
<ul>
  <li><strong>VS Code Emmet boilerplate:</strong> In a new <code>.html</code> file, type a single exclamation mark <code>!</code> and press <code>Tab</code> (or <code>Enter</code>). VS Code generates a complete HTML5 template with <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html lang="en"&gt;</code>, <code>&lt;meta charset="UTF-8"&gt;</code>, <code>viewport</code> and <code>&lt;title&gt;</code>. Remember to update <code>lang</code> and <code>&lt;title&gt;</code> immediately.</li>
  <li><strong>File naming hygiene:</strong> Always name your home page <code>index.html</code> (all lowercase, no spaces, no Vietnamese accents). Local Windows/macOS filesystems are usually case-insensitive, while Linux web servers (including GitHub Pages and VPS Nginx) treat <code>Index.html</code> and <code>index.html</code> as two completely different files.</li>
  <li><strong>Use Live Server instead of double-clicking <code>file://</code>:</strong> Install the <em>Live Server</em> extension in VS Code and click <strong>Go Live</strong> (bottom-right status bar). Your page opens at <code>http://127.0.0.1:5500/…</code> over real HTTP and auto-reloads whenever you save.</li>
  <li><strong>Three DevTools tabs you need from Day 1:</strong> Press <code>F12</code> (Windows) or <code>Cmd + Option + I</code> (macOS):
    <ol>
      <li><strong>Elements:</strong> Shows the live <em>DOM tree</em> after the browser parsed and repaired your HTML — NOT the raw file!</li>
      <li><strong>Network:</strong> Lists every HTTP request, status code (<code>200</code>, <code>304</code>, <code>404</code>), headers and response body. Tick <strong>Disable cache</strong> while debugging so you never stare at a stale file.</li>
      <li><strong>Console:</strong> Lets you run quick one-liners like <code>document.compatMode</code>, <code>document.characterSet</code>, <code>document.documentElement.lang</code> and <code>location.href</code>.</li>
    </ol>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — double-clicking an HTML file (<code>file://</code>) and assuming it behaves like a real website.</strong> Under <code>file://</code> there is no HTTP server, no HTTP status codes or headers in Network, root-relative links like <code>/images/logo.png</code> point to your hard drive root instead of your project folder, and later JavaScript <code>fetch()</code> or ES Modules get blocked by browser security rules. Always preview through Live Server (<code>http://127.0.0.1:5500</code>).</p></div>

<h3>Step-by-step hands-on walkthrough: see Standards Mode vs Quirks Mode yourself</h3>
<p>Let us put everything together with two real HTML files stored in <code>chay/wed201c-d1-5-web-chay-the-nao/</code>. First, a valid HTML5 page (<code>01-trang-chuan.html</code>):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
  &lt;title&gt;Hồ sơ sinh viên FPTU — Trang chuẩn HTML5&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;h1&gt;Xin chào, mình là Cường — sinh viên Kỹ thuật phần mềm FPTU&lt;/h1&gt;
    &lt;p&gt;Trang thử nghiệm Bài 1.5 môn WED201c (có đủ DOCTYPE, charset UTF-8 và lang="vi").&lt;/p&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;h2&gt;Mục tiêu học kỳ này&lt;/h2&gt;
    &lt;ul&gt;
      &lt;li&gt;Hoàn thành sớm 5 MOOC Coursera để nhận +1 điểm Bonus.&lt;/li&gt;
      &lt;li&gt;Hiểu rõ đường đi của HTTP request và cách trình duyệt dựng cây DOM.&lt;/li&gt;
      &lt;li&gt;Tự tay dựng website dự án xuyên suốt sẵn sàng cho đồ án SWP391 và kỳ OJT.&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/main&gt;
  &lt;footer&gt;
    &lt;p&gt;Mở DevTools (F12) &amp;rarr; Console, gõ &lt;code&gt;document.compatMode&lt;/code&gt; để thấy &lt;strong&gt;CSS1Compat&lt;/strong&gt;.&lt;/p&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>

<p>Second, a deliberately stripped page (<code>02-trang-thieu-khai-bao.html</code>) missing <code>&lt;!DOCTYPE html&gt;</code>, <code>lang</code>, <code>charset</code> and <code>viewport</code>:</p>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
  &lt;title&gt;Trang thieu DOCTYPE va charset&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Trang thiếu khai báo chuẩn (Quirks Mode)&lt;/h1&gt;
  &lt;p&gt;Tệp này cố tình bỏ &amp;lt;!DOCTYPE html&amp;gt;, thuộc tính lang và meta charset để bạn thử nghiệm trong DevTools.&lt;/p&gt;
  &lt;p&gt;Mở DevTools (F12) &amp;rarr; Console, gõ &lt;code&gt;document.compatMode&lt;/code&gt; để thấy &lt;strong&gt;BackCompat&lt;/strong&gt;.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>

<p><strong>What you will observe in your browser (Mac &amp; Windows):</strong></p>
<ol>
  <li>Open the folder containing both files in VS Code and click <strong>Go Live</strong> (Live Server). Open <code>01-trang-chuan.html</code> in Chrome or Edge.</li>
  <li>Press <code>F12</code> (Windows) or <code>Cmd + Option + I</code> (macOS) → open the <strong>Network</strong> tab → press <code>Ctrl + R</code> (or <code>Cmd + R</code>) to reload. Click the row <code>01-trang-chuan.html</code>: under <strong>Headers</strong> you see Request URL <code>http://127.0.0.1:5500/01-trang-chuan.html</code>, Request Method <code>GET</code>, Status Code <code>200 OK</code>, and Response Header <code>Content-Type: text/html; charset=UTF-8</code> (upper or lower case of <code>charset</code> does not matter; our demo prints lowercase <code>utf-8</code>). Under <strong>Response</strong> you see the raw HTML text.</li>
  <li>Switch to the <strong>Console</strong> tab and type <code>document.compatMode</code> → it prints <code>"CSS1Compat"</code> (Standards Mode). Type <code>document.documentElement.lang</code> → <code>"vi"</code>. Type <code>document.characterSet</code> → <code>"UTF-8"</code>.</li>
  <li>Now navigate to <code>02-trang-thieu-khai-bao.html</code> and run <code>document.compatMode</code> again → Chrome immediately prints <code>"BackCompat"</code> (Quirks Mode), and <code>document.documentElement.lang</code> returns <code>""</code> (empty string)!</li>
</ol>

<p>We can also audit both HTML files automatically with a small Node.js script (<code>chay/wed201c-d1-5-web-chay-the-nao/03-inspect-html-head.mjs</code>) that checks the first 1024 bytes for UTF-8 and verifies all five essential head declarations:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-inspect-html-head.mjs — Audit DOCTYPE, lang, charset, viewport and title of HTML files</span>
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const files = ['01-trang-chuan.html', '02-trang-thieu-khai-bao.html'];

function auditHtml(fileName) {
  const content = fs.readFileSync(path.join(dir, fileName), 'utf8');
  const first1024 = Buffer.from(content, 'utf8').subarray(0, 1024).toString('utf8');
  const hasDoctype = /^&#92;s*&lt;!doctype&#92;s+html&gt;/i.test(content);
  const langMatch = content.match(/&lt;html&#92;b[^&gt;]*&#92;blang=["']([^"']+)["']/i);
  const hasCharsetUtf8 = /&lt;meta&#92;b[^&gt;]*&#92;bcharset=["']?utf-8["']?/i.test(first1024);
  const hasViewport = /&lt;meta&#92;b[^&gt;]*&#92;bname=["']viewport["']/i.test(content);
  const titleMatch = content.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i);

  console.log('Tệp:', fileName);
  console.log('  DOCTYPE HTML5 :', hasDoctype ? 'OK (Standards Mode)' : 'THIẾU -&gt; Nguy cơ Quirks Mode!');
  console.log('  html lang     :', langMatch ? 'OK (' + langMatch[1] + ')' : 'THIẾU -&gt; Trình đọc màn hình không biết ngôn ngữ!');
  console.log('  meta charset  :', hasCharsetUtf8 ? 'OK (UTF-8 trong 1024 byte đầu)' : 'THIẾU -&gt; Nguy cơ lỗi dấu tiếng Việt!');
  console.log('  meta viewport :', hasViewport ? 'OK' : 'THIẾU -&gt; Trang sẽ bị thu nhỏ trên điện thoại');
  console.log('  &lt;title&gt;       :', titleMatch ? titleMatch[1].trim() : 'THIẾU');
  console.log('---');
}

for (const f of files) {
  auditHtml(f);
}</code></pre>
<div class="out">Tệp: 01-trang-chuan.html
  DOCTYPE HTML5 : OK (Standards Mode)
  html lang     : OK (vi)
  meta charset  : OK (UTF-8 trong 1024 byte đầu)
  meta viewport : OK
  &lt;title&gt;       : Hồ sơ sinh viên FPTU — Trang chuẩn HTML5
---
Tệp: 02-trang-thieu-khai-bao.html
  DOCTYPE HTML5 : THIẾU -&gt; Nguy cơ Quirks Mode!
  html lang     : THIẾU -&gt; Trình đọc màn hình không biết ngôn ngữ!
  meta charset  : THIẾU -&gt; Nguy cơ lỗi dấu tiếng Việt!
  meta viewport : THIẾU -&gt; Trang sẽ bị thu nhỏ trên điện thoại
  &lt;title&gt;       : Trang thieu DOCTYPE va charset
---</div>

<h3>🎯 What the exam asks</h3>
<p>Topics from MOOC 1 – Module 1 appear regularly in the 60-question WED201c <strong>TE (Theoretical Exam)</strong>, and setting up a clean HTML5 head is your first minute in the 120-minute <strong>PE (Practical Exam)</strong>. Practise these representative exam-style scenarios (never memorise raw answers — understand the <em>why</em>):</p>
<ol>
  <li><strong>TE Scenario 1 (DOCTYPE &amp; Quirks Mode):</strong> A student creates <code>index.html</code> starting directly with <code>&lt;html&gt;</code> and omits <code>&lt;!DOCTYPE html&gt;</code>. What happens when Chrome opens the file?<br>
  <strong>Answer:</strong> Chrome still displays the page, but switches to <strong>Quirks Mode</strong> (<code>document.compatMode === "BackCompat"</code>), which can distort CSS box sizing and layout compared to Standards Mode. <em>Trap:</em> HTML5 does NOT throw a blank error screen when DOCTYPE is missing.</li>
  <li><strong>TE Scenario 2 (URL components):</strong> Given <code>https://example.edu.vn/courses?term=fall#schedule</code>, which part is NOT transmitted in the HTTP request to the web server?<br>
  <strong>Answer:</strong> <code>#schedule</code> (the fragment/hash). The browser strips the fragment before sending <code>GET /courses?term=fall HTTP/1.1</code> and uses <code>#schedule</code> locally to scroll to <code>id="schedule"</code>.</li>
  <li><strong>TE Scenario 3 (XHTML vs HTML5):</strong> Which statement accurately compares XHTML 1.0 (served as XML) and HTML5?<br>
  <strong>Answer:</strong> XHTML follows strict XML syntax (lowercase tags, quoted attributes, explicit closing) where a single syntax error can halt rendering; HTML5 defines forgiving, standardised error-handling rules plus semantic elements and a short <code>&lt;!DOCTYPE html&gt;</code>.</li>
  <li><strong>TE Scenario 4 (<code>lang</code> attribute):</strong> Why should a Vietnamese website declare <code>&lt;html lang="vi"&gt;</code> instead of omitting <code>lang</code>?<br>
  <strong>Answer:</strong> It tells assistive technologies (screen readers) which pronunciation rules to use, helps browsers decide about translation/hyphenation, and improves search-engine indexing and W3C validation. <em>Trap:</em> <code>lang</code> does NOT automatically translate your page text into Vietnamese.</li>
  <li><strong>TE Scenario 5 (HTTP status in DevTools):</strong> Your page loads, but a logo image is broken. In DevTools → Network, the image row is red with status <code>404</code>. What does that mean?<br>
  <strong>Answer:</strong> <code>404 Not Found</code> means the server could not find a file at the requested path — most commonly a typo in <code>src</code>, wrong folder depth, or mismatched uppercase/lowercase file name on a Linux server.</li>
</ol>
<div class="callout warn"><strong>PE 30-second startup habit:</strong> Whenever you start a practical exam task (typically building a multi-section webpage from a mockup or specification), create <code>index.html</code> with <code>!</code> + <code>Tab</code>, immediately verify <code>&lt;!DOCTYPE html&gt;</code>, <code>lang</code>, <code>&lt;meta charset="UTF-8"&gt;</code>, <code>viewport</code> and <code>&lt;title&gt;</code>, then keep DevTools → Network open so any red <code>404</code> on CSS or images is caught in seconds. Practise full timed quizzes in the <a href="/exam?course=WED201c">WED201c Exam Room</a>.</div>

<h3>How teams work in production</h3>
<p>When you join your <a href="/academy/courses/software-development-project">SWP391</a> team or start OJT at FPT Software, nobody guesses why a page looks wrong — engineers open <strong>DevTools Network first</strong>. Within five seconds you can tell whether a bug belongs to front-end markup/CSS (HTML returned <code>200 OK</code> with valid data, rendering is off), a broken asset path (<code>404 Not Found</code>), an auth error (<code>401/403</code>), or a crashing backend (<code>500 Internal Server Error</code>).</p>
<p><code>cuongthai.com</code> runs behind Nginx. On real production sites in general, the web server typically redirects plain HTTP to HTTPS with a <code>301</code>, attaches a correct <code>Content-Type</code> header, and lets returning visitors reuse cached files via <code>304 Not Modified</code> so pages load fast. Good habit for your own team: agree on UTF-8 files and one formatting style (for example a shared <code>.editorconfig</code> plus a formatter such as Prettier) so macOS and Windows laptops do not produce different bytes, and follow the <strong>WHATWG HTML Living Standard</strong> rather than obsolete HTML4 or XHTML habits.</p>

<h3>What interviewers ask</h3>
<p>Junior front-end and full-stack interviewers love questions from this exact lesson because they reveal whether you truly understand the platform you build on:</p>
<ol>
  <li><strong>"What happens from the moment you type a URL into the browser and press Enter until the page appears?"</strong><br>
  <em>Strong concise answer:</em> The browser parses the URL, resolves the domain name to an IP address via DNS (checking cache first), establishes a TCP/TLS connection (for HTTPS) and sends an HTTP <code>GET</code> request. The server returns an HTTP response containing status code, headers and HTML bytes. The browser decodes UTF-8 bytes, parses HTML into the DOM, downloads and parses CSS into the CSSOM (plus images/JS via extra requests), combines DOM + CSSOM into the Render Tree, calculates Layout and Paints pixels onto the screen.</li>
  <li><strong>"Why do we put <code>&lt;!DOCTYPE html&gt;</code> at line 1, and what breaks if it is missing?"</strong><br>
  <em>Strong concise answer:</em> It is a declaration — not an HTML tag — that triggers <strong>Standards Mode</strong> (<code>CSS1Compat</code>). Without it, browsers enter <strong>Quirks Mode</strong> (<code>BackCompat</code>) for backwards compatibility with 1990s pages, causing subtle CSS box-model and layout inconsistencies across browsers.</li>
  <li><strong>"What is the difference between View Page Source and the DevTools Elements panel?"</strong><br>
  <em>Strong concise answer:</em> <strong>View Page Source</strong> (<code>Ctrl+U</code> / <code>Cmd+Option+U</code>) shows the exact raw HTML text sent by the server in the initial HTTP response. <strong>Elements</strong> shows the <em>live DOM tree</em> after the browser has parsed HTML, automatically repaired any broken tags, and executed any JavaScript that modified the page.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a workspace folder named <code>wed201c-bai1-5</code> and add two files: <code>index.html</code> (type <code>!</code> + <code>Tab</code> in VS Code, change <code>lang="vi"</code>, add a Vietnamese title and a short self-introduction inside <code>&lt;body&gt;</code>) and <code>quirks.html</code> (copy the same body, but delete <code>&lt;!DOCTYPE html&gt;</code> and <code>lang</code>).</li>
  <li>Start <strong>Live Server</strong> in VS Code so the page opens at <code>http://127.0.0.1:5500/index.html</code> (do NOT double-click the file).</li>
  <li>Open DevTools (<code>F12</code> / <code>Cmd+Option+I</code>) → <strong>Network</strong> → check <strong>Disable cache</strong> → reload. Click <code>index.html</code> and inspect its <strong>Status Code</strong>, <strong>Request Method</strong>, and <strong>Content-Type</strong> response header.</li>
  <li>Switch to <strong>Console</strong> and run three checks on <code>index.html</code>, then repeat on <code>quirks.html</code>: <code>document.compatMode</code>, <code>document.characterSet</code>, and <code>document.documentElement.lang</code>.</li>
  <li>Finally, open a live website you use daily (such as <code>https://cuongthai.com</code>) with DevTools → Network open, reload, and count how many separate HTTP requests fired (HTML, CSS, JS, images) to render one page.</li>
</ol>
<p><strong>Done when:</strong> DevTools Network shows <code>200 OK</code> and <code>text/html</code> for your Live Server page, <code>document.compatMode</code> prints <code>"CSS1Compat"</code> on <code>index.html</code> and <code>"BackCompat"</code> on <code>quirks.html</code>, and <code>document.documentElement.lang</code> prints <code>"vi"</code> on <code>index.html</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Client–Server model</span><span class="v">Architecture where a client (your browser) sends requests and a remote server stores and returns web resources.</span></div>
  <div class="kv"><span class="k">URL (Uniform Resource Locator)</span><span class="v">The complete address of a web resource: protocol, hostname, optional port, path, query string and fragment.</span></div>
  <div class="kv"><span class="k">DNS (Domain Name System)</span><span class="v">The Internet's directory service that translates human-readable domain names into numeric IP addresses.</span></div>
  <div class="kv"><span class="k">HTTP / HTTPS</span><span class="v">The request–response protocol used to transfer web pages and assets; HTTPS encrypts traffic with TLS.</span></div>
  <div class="kv"><span class="k">DOM (Document Object Model)</span><span class="v">The live parent-child object tree the browser builds in memory after parsing raw HTML text.</span></div>
  <div class="kv"><span class="k">Standards Mode vs Quirks Mode</span><span class="v">Modern standard CSS/HTML rendering triggered by <code>&lt;!DOCTYPE html&gt;</code> versus legacy 1990s compatibility mode when DOCTYPE is missing.</span></div>
  <div class="kv"><span class="k">HTML Living Standard</span><span class="v">The single continuously updated HTML specification maintained by WHATWG (agreed with W3C since 2019).</span></div>
  <div class="kv"><span class="k">UTF-8 (charset)</span><span class="v">Universal character encoding supporting Vietnamese diacritics and virtually every script worldwide, declared via <code>&lt;meta charset="UTF-8"&gt;</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Opening a webpage follows a five-step cycle: read URL → resolve IP via DNS → send HTTP(S) request → receive HTTP response → parse HTML into DOM and render pixels.</li>
  <li>A URL's real domain sits right before the first single <code>/</code> (and after any <code>@</code>); the <code>#fragment</code> stays in the browser and is never sent to the server.</li>
  <li>Loading a single webpage triggers multiple HTTP requests (HTML first, then CSS, images and scripts) — always inspect them in DevTools → Network.</li>
  <li>HTML evolved from Tim Berners-Lee's 1991 tags through HTML 4.01 (1999), strict XML-based XHTML 1.0 (2000), and HTML5 (2014) to today's continuously updated WHATWG HTML Living Standard (2019–present).</li>
  <li>Every HTML file must start with <code>&lt;!DOCTYPE html&gt;</code> (Standards Mode), <code>&lt;html lang="…"&gt;</code> (accessibility &amp; SEO), and <code>&lt;meta charset="UTF-8"&gt;</code> within the first 1024 bytes.</li>
  <li>Develop through VS Code + Live Server (<code>http://127.0.0.1:5500</code>) rather than <code>file://</code>, and use DevTools Elements, Network and Console to verify what the browser actually built.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera MOOC 1 — Introduction to HTML5 (Module 1)</span><span class="lc-sub">Official University of Michigan module aligned with FLM Session 1: History of HTML, How the Web Works, and Tools &amp; Tips.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Overview &amp; Reference</span><span class="lc-sub">Authoritative reference on HTTP requests, responses, headers, status codes and HTTPS.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG — HTML Living Standard</span><span class="lc-sub">The official continuously maintained HTML specification covering DOCTYPE, UTF-8 encoding rules and HTML parsing.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTML Reference</span><span class="lc-sub">Daily reference for HTML elements, global attributes such as lang, and metadata tags.</span></span>
</a>
<a class="link-card" href="/courses/web-foundations/learn?lessonSlug=wf-0-2-web-hoat-dong">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 0.2 — How the web works in one picture</span><span class="lc-sub">Cross-linked companion lesson on /courses; continue to 6.1 HTTP and 15.1 Rendering Pipeline for deeper engineering coverage.</span></span>
</a>
<a class="link-card" href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.6 — The DOM tree and semantic HTML5 in depth</span><span class="lc-sub">Zoom into DOM parent–child–sibling nodes, block vs inline elements, semantic landmarks and heading outlines.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 1 · Bài 1.5 · MOOC 1 – Module 1 (Buổi 1, CLO1)</span>
<h2>Từ lúc gõ URL tới khi trang web hiện ra: web, HTTP, trình duyệt và lịch sử HTML vận hành thế nào</h2>
<p class="lead">Mỗi lần bạn gõ <code>https://cuongthai.com</code> hay mở cổng FAP của trường FPTU rồi nhấn Enter, cả một dây chuyền kín đáo diễn ra chỉ trong nháy mắt: trình duyệt tra địa chỉ máy chủ qua DNS, gửi yêu cầu HTTP, nhận văn bản HTML thô, phân tích cú pháp thành cây DOM rồi vẽ thành từng điểm ảnh trên màn hình. Hiểu thông suốt dây chuyền này — cùng dòng lịch sử HTML từ 1991 tới Living Standard và ba dòng khai báo sống còn đầu mọi tệp HTML — chính là trọn nội dung cốt lõi của <strong>MOOC 1 – Module 1 (Buổi 1 trên FLM, CLO1)</strong>.</p>
<p>Ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d0-4-bat-dau-tai-day">Bài 0.4 — Bắt đầu tại đây</a> bạn đã nắm bức tranh tổng thể 3 ngôn ngữ HTML/CSS/JS và luật qua môn, còn ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html">Bài 1.1</a> bạn đã làm quen bộ khung HTML đầu tiên. Phần nền về đường đi của web bạn có thể đã gặp ở khoá Nền tảng Lập trình Web (<a href="/courses/web-foundations/learn?lessonSlug=wf-0-2-web-hoat-dong">web-foundations bài 0.2 — Web hoạt động thế nào</a>) — ở bài này mình đi sâu theo đúng MOOC 1 – Module 1 của WED201c, chạy công cụ kiểm chứng thật và xoáy thẳng vào các bẫy hay gặp trong đề thi. Học xong bài này, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">Bài 1.6</a> sẽ mổ xẻ sâu cây DOM và các thẻ ngữ nghĩa HTML5.</p>

<p><img src="https://media.cuongthai.com/images/academy/WED201c/wed201c-d1-5-web-chay-the-nao-a1.webp" alt="Minh hoạ phẳng mô tả trình duyệt trên laptop tra cứu địa chỉ qua biểu tượng danh bạ DNS, gửi yêu cầu tới máy chủ, nhận tài liệu HTML rồi dựng thành cây DOM và trang web hoàn chỉnh"></p>

<h3>Mô hình Client–Server, DNS sơ lược và giải phẫu một URL</h3>
<p>Toàn bộ World Wide Web chạy trên một cách phân vai rất đơn giản gọi là <strong>mô hình Client–Server (Khách–Chủ)</strong>. Hãy liên tưởng tới việc bạn đặt trà sữa qua ứng dụng giao hàng. Điện thoại của bạn là <strong>Client (máy khách)</strong> — phần mềm gửi yêu cầu; quán trà sữa là <strong>Server (máy chủ)</strong> — máy tính lưu sẵn dữ liệu và xử lý yêu cầu; còn địa chỉ giao hàng ghi rõ số nhà, tầng, phòng và ghi chú "ít đá" chính là <strong>URL</strong> (Uniform Resource Locator — Bộ định vị tài nguyên thống nhất).</p>
<p>Trên web, <strong>trình duyệt (browser)</strong> như Chrome, Edge, Safari, Firefox đóng vai Client, còn máy tính đặt ở trung tâm dữ liệu chạy phần mềm máy chủ web (như Nginx, Apache hoặc backend Node.js/Java) đóng vai Server. Có một rắc rối nhỏ: máy tính trên Internet chỉ tìm nhau bằng <strong>địa chỉ IP (Internet Protocol address)</strong> dạng số (ví dụ <code>203.0.113.10</code>), không tự hiểu tên chữ như <code>cuongthai.com</code>. Vì vậy Internet có <strong>DNS (Domain Name System — Hệ thống tên miền)</strong>, giống như cuốn danh bạ điện thoại khổng lồ chuyên dịch tên miền dễ nhớ cho người sang địa chỉ IP dạng số cho máy.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn gõ URL</span><span class="lz-d">Bạn nhập địa chỉ vào thanh địa chỉ hoặc bấm liên kết. Trình duyệt tách ngay giao thức, tên miền, đường dẫn và chuỗi truy vấn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tra cứu DNS</span><span class="lz-d">Nếu máy chưa lưu sẵn địa chỉ IP trong bộ nhớ đệm (cache), trình duyệt hỏi máy chủ phân giải DNS để đổi tên miền ra IP.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kết nối &amp; gửi HTTP Request</span><span class="lz-d">Trình duyệt mở kết nối mạng tới IP đó (bọc mã hoá TLS nếu là <code>https://</code>) rồi gửi bản tin yêu cầu HTTP xin đúng đường dẫn cần xem.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Server trả HTTP Response</span><span class="lz-d">Máy chủ tìm tệp hoặc chạy mã sinh trang, rồi trả về mã trạng thái (như <code>200 OK</code>), các header và phần thân chứa văn bản HTML.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trình duyệt parse &amp; vẽ trang</span><span class="lz-d">Trình duyệt phân tích HTML thành cây DOM, gửi thêm các request phụ tải CSS, ảnh, JS rồi vẽ thành trang web bạn nhìn thấy.</span></div>
</div>

<p><strong>Mỗi mảnh ghép trong một URL đều mang một nhiệm vụ rõ ràng.</strong> Hãy lấy chính đường link bài học thật trên web: <code>https://cuongthai.com/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi#cau-truc-url</code> để giải phẫu từng phần:</p>
<table>
  <thead>
    <tr><th>Thành phần</th><th>Ví dụ</th><th>Vai trò thực tế</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Protocol / Scheme (Giao thức)</strong></td><td><code>https:</code></td><td>Luật giao tiếp giữa trình duyệt và máy chủ. <code>https://</code> là HTTP có mã hoá; <code>http://</code> là chữ trơn; <code>file://</code> là mở thẳng tệp trên ổ cứng, không qua máy chủ.</td></tr>
    <tr><td><strong>Host / Domain name (Tên miền / Máy chủ)</strong></td><td><code>cuongthai.com</code></td><td>Cho biết cần liên hệ máy chủ nào trên Internet (DNS sẽ đổi thành IP). Khi chạy thử trên máy cá nhân, bạn hay gặp <code>localhost</code> hoặc <code>127.0.0.1</code>.</td></tr>
    <tr><td><strong>Port (Cổng)</strong></td><td><code>:443</code> hoặc <code>:5500</code></td><td>"Cánh cửa" số mấy trên máy chủ tiếp nhận kết nối. Trình duyệt tự ẩn cổng mặc định: <code>80</code> cho HTTP và <code>443</code> cho HTTPS. Công cụ chạy local như Live Server dùng cổng riêng như <code>5500</code>.</td></tr>
    <tr><td><strong>Path (Đường dẫn)</strong></td><td><code>/academy/courses/web-design/learn</code></td><td>Chỉ đích danh trang, tệp tin hoặc tuyến đường (route) bên trong máy chủ đó.</td></tr>
    <tr><td><strong>Query string (Chuỗi truy vấn)</strong></td><td><code>?lessonSlug=…&amp;lang=vi</code></td><td>Các cặp <code>tên=giá_trị</code> đứng sau dấu <code>?</code> (nối nhau bằng <code>&amp;</code>) gửi lên server hoặc cho JS đọc để lọc, tìm kiếm, chọn đúng bài.</td></tr>
    <tr><td><strong>Fragment / Hash (Mỏ neo)</strong></td><td><code>#cau-truc-url</code></td><td>Đoạn đứng sau dấu <code>#</code> bảo trình duyệt tự cuộn tới phần tử có <code>id</code> tương ứng trong trang. <strong>Luật cực hay ra thi: phần fragment KHÔNG BAO GIỜ được gửi lên server.</strong></td></tr>
  </tbody>
</table>

<p>Hãy chạy thử script Node.js thật dùng đúng bộ phân tích <code>URL</code> chuẩn (tệp <code>chay/wed201c-d1-5-web-chay-the-nao/01-parse-url.mjs</code>) để nhìn tận mắt trình duyệt tách 3 URL thật ra từng mảnh thế nào:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-parse-url.mjs — Giải phẫu URL thành từng phần bằng API URL chuẩn</span>
const sampleUrls = [
  'https://cuongthai.com/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi#cau-truc-url',
  'http://127.0.0.1:5500/01-trang-chuan.html?mode=debug',
  'https://www.coursera.org/learn/html?utm_source=fptu#syllabus'
];

for (const raw of sampleUrls) {
  const u = new URL(raw);
  const defaultPort = u.protocol === 'https:' ? '443 (mặc định)' : u.protocol === 'http:' ? '80 (mặc định)' : '(không có)';
  console.log('URL gốc     :', raw);
  console.log('  protocol  :', u.protocol);
  console.log('  hostname  :', u.hostname);
  console.log('  port      :', u.port || defaultPort);
  console.log('  pathname  :', u.pathname);
  console.log('  search    :', u.search || '(trống)');
  console.log('  hash      :', u.hash || '(trống) — KHÔNG gửi lên server');
  console.log('  sent to server:', u.pathname + u.search);
  console.log('---');
}</code></pre>
<div class="out">URL gốc     : https://cuongthai.com/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi#cau-truc-url
  protocol  : https:
  hostname  : cuongthai.com
  port      : 443 (mặc định)
  pathname  : /academy/courses/web-design/learn
  search    : ?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi
  hash      : #cau-truc-url
  sent to server: /academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao&amp;lang=vi
---
URL gốc     : http://127.0.0.1:5500/01-trang-chuan.html?mode=debug
  protocol  : http:
  hostname  : 127.0.0.1
  port      : 5500
  pathname  : /01-trang-chuan.html
  search    : ?mode=debug
  hash      : (trống) — KHÔNG gửi lên server
  sent to server: /01-trang-chuan.html?mode=debug
---
URL gốc     : https://www.coursera.org/learn/html?utm_source=fptu#syllabus
  protocol  : https:
  hostname  : www.coursera.org
  port      : 443 (mặc định)
  pathname  : /learn/html
  search    : ?utm_source=fptu
  hash      : #syllabus
  sent to server: /learn/html?utm_source=fptu
---</div>

<p><strong>Tình huống “nếu… thì sao”:</strong> Đọc đúng thông báo lỗi của Chrome là bạn đoán ra ngay bước nào đang hỏng! Nếu gõ nhầm tên miền không tồn tại (ví dụ <code>cuongthaiii.invalid</code>), bước tra cứu DNS thất bại và Chrome báo <code>ERR_NAME_NOT_RESOLVED</code>. Còn nếu bạn tắt Live Server rồi vẫn vào <code>http://127.0.0.1:5500</code>, DNS không hề lỗi (vì đó là địa chỉ máy bạn), mà cổng 5500 đóng cửa nên Chrome báo <code>ERR_CONNECTION_REFUSED</code>. Muốn đào sâu bản ghi DNS, bắt tay TCP và chứng chỉ TLS sau này, bạn học tiếp ở khoá <a href="/courses/networking-for-developers">Networking for Developers</a>.</p>

<div class="note-ct"><strong>Tình huống thật ngay trên cuongthai.com:</strong> Khi bạn bấm mở bài học này, DNS đổi <code>cuongthai.com</code> thành địa chỉ IP của máy chủ VPS. Nginx đứng gác ở cổng HTTPS <code>443</code>, giải mã kết nối rồi chuyển yêu cầu trang sang giao diện Next.js (React) và yêu cầu dữ liệu sang backend Node.js + Express + TypeScript (đọc PostgreSQL qua Prisma), còn ảnh minh hoạ được tải về từ kho tệp Cloudflare R2. Bạn có thể xem trọn kiến trúc thật này ở khoá <a href="/courses/inside-cuongthai">Inside cuongthai.com</a>.</div>

<h3>Chu trình Request / Response HTTP — và tự soi tận mắt bằng DevTools Network</h3>
<p>Khi đã tìm ra địa chỉ IP của máy chủ, trình duyệt và máy chủ trao đổi với nhau bằng <strong>HTTP (HyperText Transfer Protocol — Giao thức truyền tải siêu văn bản)</strong>, hoặc <strong>HTTPS (HTTP Secure — HTTP có mã hoá TLS)</strong>. Hãy hình dung HTTP như hai lá thư viết theo đúng mẫu quy định: trình duyệt gửi đi một <strong>Request (yêu cầu)</strong> ("Cho tôi xin tệp <code>/index.html</code>, tôi đọc được HTML"), và máy chủ trả lại một <strong>Response (phản hồi)</strong> ("200 OK, gửi bạn 970 byte văn bản HTML mã UTF-8 đây").</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Dòng yêu cầu (Request line)</span><span class="lz-v">Phương thức + đường dẫn + phiên bản, ví dụ <code>GET /index.html HTTP/1.1</code>. Hay gặp nhất: <code>GET</code> (lấy trang/tài nguyên) và <code>POST</code> (gửi dữ liệu biểu mẫu lên).</span></div>
  <div class="lz-layer"><span class="lz-k">Request headers (Tiêu đề yêu cầu)</span><span class="lz-v">Thông tin phụ dạng cặp tên–giá trị như <code>Host: cuongthai.com</code>, <code>User-Agent</code> (loại trình duyệt), <code>Accept</code> (định dạng chấp nhận) và cookie.</span></div>
  <div class="lz-layer"><span class="lz-k">Dòng trạng thái (Status line)</span><span class="lz-v">Phiên bản + mã 3 chữ số + mô tả: <code>200 OK</code> (thành công), <code>301/302</code> (chuyển hướng sang URL khác), <code>304 Not Modified</code> (dùng bản lưu sẵn trong cache), <code>404 Not Found</code> (không thấy tệp/sai đường dẫn), <code>500 Internal Server Error</code> (máy chủ gặp lỗi nội bộ).</span></div>
  <div class="lz-layer"><span class="lz-k">Response headers &amp; Body</span><span class="lz-v">Thông tin mô tả như <code>Content-Type: text/html; charset=utf-8</code>, <code>Content-Length</code>, cách một dòng trống rồi tới phần thân (body) chứa mã HTML, CSS, JSON hoặc byte ảnh.</span></div>
</div>

<p><strong>Một request đầy đủ, từng dòng.</strong> Đây là thứ trình duyệt thật sự gửi đi trước khi nhận phản hồi ở trên:</p>
<pre><code class="language-http">GET /index.html HTTP/1.1
Host: 127.0.0.1:5500
User-Agent: Mozilla/5.0 (Macintosh)
Accept: text/html
</code></pre>
<p>Dòng 1 là dòng yêu cầu (phương thức, đường dẫn, phiên bản). <code>Host</code> cho biết bạn muốn trang nào (một máy chủ có thể chứa nhiều site). <code>User-Agent</code> khai tên trình duyệt. <code>Accept: text/html</code> nghĩa là "tôi ưu tiên HTML". Một dòng trống kết thúc phần header. Mở DevTools → Network → bấm một request → mục <strong>Request Headers</strong>: bạn thấy y hệt các dòng này (kèm thêm <code>Accept-Language</code>, <code>Cookie</code>…).</p>

<p><strong>Sự thật rất quan trọng mà người mới hay nhầm: mở MỘT trang web KHÔNG chỉ gửi MỘT request!</strong> Yêu cầu đầu tiên chỉ lấy về đúng tệp văn bản HTML. Khi trình duyệt đọc HTML thấy thẻ <code>&lt;link rel="stylesheet"&gt;</code>, <code>&lt;img src="…"&gt;</code> hay <code>&lt;script src="…"&gt;</code>, nó lập tức tự gửi thêm hàng loạt HTTP request phụ để tải từng tệp CSS, từng tấm ảnh, từng tệp font và JavaScript. Đó là lý do khi bạn nhấn <code>F12</code> (Windows) hoặc <code>Cmd + Option + I</code> (macOS) mở <strong>DevTools → tab Network</strong> rồi tải lại trang (<code>Ctrl+R</code> / <code>Cmd+R</code>), bạn sẽ thấy cả một danh sách dài hàng chục dòng chảy xuống như thác nước (waterfall) — dòng đầu tiên là tệp HTML, các dòng sau là toàn bộ tài nguyên mà HTML gọi tới.</p>

<p>Đoạn mã Node.js chạy thật dưới đây (<code>chay/wed201c-d1-5-web-chay-the-nao/02-http-router-demo.mjs</code>) đọc đúng trang mẫu <code>01-trang-chuan.html</code> của chúng ta và dựng ra đúng bản tin phản hồi HTTP/1.1 mà máy chủ web trả về cho 3 tình huống gặp hằng ngày (<code>200 OK</code>, <code>302 Found</code>, và <code>404 Not Found</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-http-router-demo.mjs — Mô phỏng cách web server nhận HTTP Request và trả HTTP Response chuẩn</span>
import fs from 'node:fs';
import path from 'node:path';

const htmlPath = path.join(path.dirname(new URL(import.meta.url).pathname), '01-trang-chuan.html');
const htmlBody = fs.readFileSync(htmlPath, 'utf8');

function handleHttpRequest(method, targetPath) {
  if (method !== 'GET') {
    return {
      statusLine: 'HTTP/1.1 405 Method Not Allowed',
      headers: { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Chi ho tro phuong thuc GET'
    };
  }
  if (targetPath === '/' || targetPath === '/index.html') {
    return {
      statusLine: 'HTTP/1.1 200 OK',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': String(Buffer.byteLength(htmlBody, 'utf8'))
      },
      body: htmlBody
    };
  }
  if (targetPath === '/trang-cu') {
    return {
      statusLine: 'HTTP/1.1 302 Found',
      headers: { Location: '/' },
      body: ''
    };
  }
  const notFoundText = '404 Not Found: Khong tim thay ' + targetPath;
  return {
    statusLine: 'HTTP/1.1 404 Not Found',
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': String(Buffer.byteLength(notFoundText, 'utf8'))
    },
    body: notFoundText
  };
}

for (const reqPath of ['/', '/trang-cu', '/images/logo-thieu.png']) {
  const res = handleHttpRequest('GET', reqPath);
  console.log('&gt;&gt;&gt; REQUEST : GET ' + reqPath + ' HTTP/1.1');
  console.log('&lt;&lt;&lt; RESPONSE:', res.statusLine);
  for (const [k, v] of Object.entries(res.headers)) {
    console.log('    ' + k + ': ' + v);
  }
  const firstLine = (res.body.split('&#92;n')[0] || '(body rỗng)').trim();
  console.log('    [Body dòng đầu]:', firstLine);
  console.log('---');
}</code></pre>
<div class="out">&gt;&gt;&gt; REQUEST : GET / HTTP/1.1
&lt;&lt;&lt; RESPONSE: HTTP/1.1 200 OK
    Content-Type: text/html; charset=utf-8
    Content-Length: 970
    [Body dòng đầu]: &lt;!DOCTYPE html&gt;
---
&gt;&gt;&gt; REQUEST : GET /trang-cu HTTP/1.1
&lt;&lt;&lt; RESPONSE: HTTP/1.1 302 Found
    Location: /
    [Body dòng đầu]: (body rỗng)
---
&gt;&gt;&gt; REQUEST : GET /images/logo-thieu.png HTTP/1.1
&lt;&lt;&lt; RESPONSE: HTTP/1.1 404 Not Found
    Content-Type: text/plain; charset=utf-8
    Content-Length: 52
    [Body dòng đầu]: 404 Not Found: Khong tim thay /images/logo-thieu.png
---</div>

<p><em>Lưu ý:</em> đây là hàm mô phỏng, không mở cổng mạng. Server thật như Live Server làm việc tương tự: đọc request, chọn mã trạng thái, gắn header, gửi thân phản hồi.</p>

<p>Sau này khi bạn đi sâu mảng backend Node.js và Spring Boot, hãy học trọn phần HTTP methods, header, status code và REST API ở <a href="/courses/web-foundations/learn?lessonSlug=wf-6-1-request-response">web-foundations bài 6.1 — Request và response</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-6-3-status-codes">bài 6.3 — Mã trạng thái HTTP</a>.</p>

<h3>HTTP là giao thức phi trạng thái (stateless): vì sao cần cookie</h3>
<p>Mỗi HTTP request đứng độc lập: máy chủ không nhớ bạn là ai giữa hai lần gọi, giống nhân viên mất trí nhớ coi mọi khách đều là người lạ. Để "nhớ" bạn, máy chủ gắn một mã nhận diện vào header phản hồi <code>Set-Cookie</code> (ví dụ mã phiên sau khi bạn đăng nhập); trình duyệt sẽ tự gửi lại mã đó trong header yêu cầu <code>Cookie</code> ở mọi request sau. Vì thế phiên đăng nhập thực chất chỉ là một cookie — và ai lấy được cookie thì lấy được phiên, đúng như phần tiếp theo cho thấy.</p>

<h3>Góc kẻ xấu: lừa đảo giả mạo URL (phishing) và nghe lén HTTP trên Wi-Fi công cộng</h3>
<p>Hiểu cấu trúc URL và HTTP không chỉ để qua môn — nó giúp bạn tránh mất tài khoản FPTU, tài khoản ngân hàng và xây web an toàn hơn khi đi làm. Hai chiêu thức cực phổ biến của kẻ xấu đánh thẳng vào người dùng không biết đọc URL:</p>
<ul>
  <li><strong>Giả mạo tên miền (URL spoofing / phishing):</strong> Kẻ xấu gửi tin nhắn khẩn chứa link kiểu <code>https://fpt.edu.vn.xacminh-taikhoan.example/login</code> hoặc lợi dụng cú pháp ít người để ý <code>userinfo@host</code> như <code>https://fpt.edu.vn@attacker.example/fap-login</code>. Người vội vàng thấy chữ <code>fpt.edu.vn</code> ở đầu liền bấm vào nhập mật khẩu! Thực tế, tên miền thật luôn nằm <strong>ngay trước dấu <code>/</code> đơn đầu tiên sau <code>://</code></strong> (và nằm sau dấu <code>@</code> nếu có). Năm <strong>2017</strong>, nhà nghiên cứu bảo mật Xudong Zheng cũng chứng minh lỗi <strong>IDN homograph attack</strong> (tấn công ký tự nhìn giống hệt nhau) trên Chrome và Firefox, khi dùng ký tự chữ Kirin (Cyrillic) ghép ra tên miền trông y hệt <code>apple.com</code> trên thanh địa chỉ — Chrome sửa lỗi này trong bản 58, còn Firefox khuyên người dùng tự bật hiển thị Punycode (tuỳ chọn <code>network.IDN_show_punycode</code>) chứ không đổi mặc định. Mã Punycode trông như <code>xn--…</code>.</li>
  <li><strong>Nghe lén phiên đăng nhập trên HTTP không mã hoá:</strong> Qua <code>http://</code> thường, toàn bộ yêu cầu, cookie phiên và dữ liệu gửi đi đều chạy dưới dạng chữ trơn trên mạng Wi-Fi chung. Năm <strong>2010</strong>, lập trình viên Eric Butler công bố tiện ích <strong>Firesheep</strong> trên Firefox, chứng minh bất kỳ ai ngồi cùng quán cà phê Wi-Fi đều có thể bắt trộm phiên đăng nhập của người khác dùng HTTP không mã hoá — sự cố này là cú hích lớn buộc toàn ngành web chuyển sang dùng HTTPS mặc định. Cách phòng: luôn kiểm tra đủ hai thứ — có <code>https://</code> và đúng tên miền thật — trước khi gõ bất kỳ mật khẩu nào.</li>
</ul>

<p>Chạy thử script <code>chay/wed201c-d1-5-web-chay-the-nao/04-check-url-spoofing.mjs</code> để xem bộ phân tích <code>URL</code> chuẩn bóc trần tên miền thật của các link lừa đảo trong tích tắc:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-check-url-spoofing.mjs — Phân tích tên miền thật sự để nhận diện link giả mạo (phishing)</span>
const suspiciousLinks = [
  'https://fap.fpt.edu.vn/Default.aspx',
  'https://fpt.edu.vn.xacminh-taikhoan.example/login',
  'https://fpt.edu.vn@attacker.example/fap-login',
  'https://cuongthai.com/academy/courses/web-design'
];

for (const link of suspiciousLinks) {
  const u = new URL(link);
  const isOfficialFpt = u.hostname === 'fpt.edu.vn' || u.hostname.endsWith('.fpt.edu.vn');
  const isOfficialCt = u.hostname === 'cuongthai.com' || u.hostname.endsWith('.cuongthai.com');
  const verdict = isOfficialFpt
    ? 'HỢP LỆ (thuộc fpt.edu.vn)'
    : isOfficialCt
      ? 'HỢP LỆ (thuộc cuongthai.com)'
      : 'CẢNH BÁO — tên miền thật là "' + u.hostname + '"!';
  console.log('Link     :', link);
  console.log('  username:', u.username || '(không có)');
  console.log('  hostname:', u.hostname);
  console.log('  Kết luận:', verdict);
  console.log('---');
}</code></pre>
<div class="out">Link     : https://fap.fpt.edu.vn/Default.aspx
  username: (không có)
  hostname: fap.fpt.edu.vn
  Kết luận: HỢP LỆ (thuộc fpt.edu.vn)
---
Link     : https://fpt.edu.vn.xacminh-taikhoan.example/login
  username: (không có)
  hostname: fpt.edu.vn.xacminh-taikhoan.example
  Kết luận: CẢNH BÁO — tên miền thật là "fpt.edu.vn.xacminh-taikhoan.example"!
---
Link     : https://fpt.edu.vn@attacker.example/fap-login
  username: fpt.edu.vn
  hostname: attacker.example
  Kết luận: CẢNH BÁO — tên miền thật là "attacker.example"!
---
Link     : https://cuongthai.com/academy/courses/web-design
  username: (không có)
  hostname: cuongthai.com
  Kết luận: HỢP LỆ (thuộc cuongthai.com)
---</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ nhìn đầu đường link hoặc thấy ổ khoá HTTPS là tin ngay.</strong> Biểu tượng ổ khoá (<code>https://</code>) chỉ chứng tỏ đường truyền tới <em>máy chủ đó</em> được mã hoá — kẻ xấu hoàn toàn có thể xin chứng chỉ HTTPS miễn phí cho tên miền giả <code>fpt.edu.vn.xacminh-taikhoan.example</code>! Muốn kiểm tra thật giả, luôn đọc phần <strong>hostname</strong> ngay trước dấu <code>/</code> đầu tiên, đọc từ phải sang trái (<code>.edu.vn</code> → <code>fpt.edu.vn</code>).</p></div>

<h3>Trình duyệt biến văn bản HTML thành trang web thế nào: Parse → DOM → Render</h3>
<p>Thứ nằm trong phần thân HTTP Response chỉ là văn bản thuần túy — một chuỗi byte kiểu <code>&lt;h1&gt;Xin chào&lt;/h1&gt;</code>. Màn hình máy tính không tự hiểu dấu ngoặc nhọn. Bên trong lõi hiển thị của trình duyệt (rendering engine — như Blink của Chrome/Edge, Gecko của Firefox, WebKit của Safari), nó chạy qua một dây chuyền 5 bước gọn gàng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giải mã byte</span><span class="lz-d">Trình duyệt đọc chuỗi byte tải về từ mạng và dịch thành ký tự chữ dựa theo bảng mã khai báo (chuẩn nhất là <code>UTF-8</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Parse HTML → DOM</span><span class="lz-d">Bộ phân tích cú pháp (HTML parser) tách ký tự thành thẻ mở, thẻ đóng, văn bản rồi lắp ráp thành cây đối tượng cha–con trong RAM gọi là <strong>DOM (Document Object Model — Mô hình Đối tượng Tài liệu)</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Parse CSS → CSSOM</span><span class="lz-d">Gặp tệp hoặc khối CSS, trình duyệt tải và phân tích quy tắc kiểu dáng thành bản đồ kiểu gọi là <strong>CSSOM (CSS Object Model — Mô hình Đối tượng CSS)</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dựng Render Tree</span><span class="lz-d">Trình duyệt gộp DOM + CSSOM thành <strong>Render Tree (Cây hiển thị)</strong>, chỉ giữ lại những phần tử thật sự hiện ra (bỏ qua <code>&lt;head&gt;</code> hay thẻ bị ẩn bằng <code>display: none</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Layout &amp; Paint</span><span class="lz-d"><strong>Layout (Dàn trang)</strong> tính chính xác toạ độ và kích thước từng chiếc hộp trên khung nhìn; <strong>Paint (Vẽ điểm ảnh)</strong> tô chữ, nền, viền và hình ảnh lên màn hình.</span></div>
</div>

<p>Hãy liên tưởng tới việc lắp một chiếc tủ gỗ mua về tự ráp. Dòng chữ HTML là tờ giấy hướng dẫn in đen trắng; <strong>cây DOM</strong> là sơ đồ khung sườn các ngăn tủ trong đầu bạn; CSS là màu sơn và vị trí kê trong phòng; <strong>Layout</strong> là bước đo thước xem tủ đặt vào góc nào vừa; còn <strong>Paint</strong> là chiếc tủ hoàn chỉnh hiện ra trước mắt.</p>
<p>Một tính cách rất đặc biệt của bộ phân tích HTML5 là sự <strong>khoan dung lỗi (forgiving)</strong>. Nếu bạn quên thẻ đóng <code>&lt;/p&gt;</code> hay lồng chéo thẻ, trình duyệt KHÔNG báo lỗi dừng chương trình như Java hay JavaScript — nó tự đoán ý bạn và sửa âm thầm ngay trong cây DOM. Điều đó giúp web không dễ bị trắng trang, nhưng cũng tạo ra những lỗi giao diện lệch hàng kỳ lạ nếu bạn không soi DevTools hoặc kiểm bằng W3C Validator. Sang <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">Bài 1.6</a> ta sẽ vẽ cây DOM chi tiết và xem trình duyệt tự sửa lỗi ra sao; còn khi muốn học sâu tối ưu tốc độ vẽ (reflow/repaint), xem tiếp <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-2-trinh-duyet-ve">Bài A.2</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-15-1-rendering-pipeline">web-foundations bài 15.1 — Từ HTML tới điểm ảnh</a>.</p>

<h3>Lịch sử HTML: từ HTML 1 → HTML 4.01 → XHTML → HTML5 và Living Standard</h3>
<p>Ở Bài 0.4 bạn đã nắm các mốc lớn của cả nền tảng web (WWW, W3C, CSS, JS). Trong MOOC 1 – Module 1, giảng viên Colleen van Lent đi sâu riêng vào <strong>dòng tiến hoá của HTML</strong> — phần này giải thích vì sao cú pháp HTML5 hôm nay gọn nhẹ đến vậy, và cực hay xuất hiện trong các câu hỏi trắc nghiệm TE:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">1991 — HTML sơ khai (“HTML Tags” tại CERN)</div><div class="lz-nsub">Tim Berners-Lee công bố tập thẻ rất nhỏ (tiêu đề, đoạn văn, danh sách, siêu liên kết <code>&lt;a&gt;</code>) để các nhà khoa học nối tài liệu nghiên cứu với nhau qua Internet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1995–1999 — HTML 2.0 → HTML 3.2 → HTML 4.01</div><div class="lz-nsub">HTML 2.0 (RFC 1866, 1995) chuẩn hoá biểu mẫu; HTML 4.01 (W3C Recommendation, 12/1999) hoàn thiện bảng, biểu mẫu và đẩy mạnh tách phần trang trí sang CSS (12/1996) sau thời “Cuộc chiến trình duyệt” (Browser Wars) đầy thẻ tự chế không tương thích giữa các hãng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">01/2000 — XHTML 1.0 (Nghiêm ngặt theo chuẩn XML)</div><div class="lz-nsub">W3C viết lại HTML 4.01 theo luật chặt của XML: tên thẻ bắt buộc chữ thường, mọi giá trị thuộc tính phải có ngoặc kép, mọi thẻ phải đóng tường minh (kể cả <code>&lt;br /&gt;</code>, <code>&lt;img /&gt;</code>). Khi phục vụ đúng kiểu <code>application/xhtml+xml</code>, chỉ cần quên một thẻ đóng là trình duyệt dừng luôn và báo lỗi cả trang!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">2004 → 28/10/2014 — WHATWG và HTML5</div><div class="lz-nsub">Năm 2004, kỹ sư từ Apple, Mozilla và Opera lập ra tổ chức <strong>WHATWG</strong> để phát triển HTML thực dụng hơn cho ứng dụng web mà không phá hỏng các trang cũ. Thành quả hội tụ cùng W3C thành chuẩn <strong>HTML5</strong> (W3C Recommendation ngày 28/10/2014): <code>&lt;!DOCTYPE html&gt;</code> siêu ngắn, thẻ ngữ nghĩa, <code>&lt;audio&gt;</code>/<code>&lt;video&gt;</code> gốc và quy tắc xử lý lỗi đồng nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">2019–nay — HTML Living Standard (Chuẩn sống)</div><div class="lz-nsub">Từ năm 2019, W3C và WHATWG ký thoả thuận thống nhất chỉ duy trì một bản đặc tả cập nhật liên tục duy nhất — <strong>HTML Living Standard</strong> (<code>html.spec.whatwg.org</code>). Tính năng mới được bổ sung dần, sẽ không có phiên bản “HTML6”.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>HTML 4.01 (1999)</th><th>XHTML 1.0 (2000)</th><th>HTML5 / Living Standard</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>DOCTYPE</strong></td><td>Rất dài, kèm URL DTD SGML</td><td>Rất dài, kèm URL DTD XML</td><td>Ngắn gọn: <code>&lt;!DOCTYPE html&gt;</code></td></tr>
    <tr><td><strong>Độ chặt cú pháp</strong></td><td>Thoải mái nhưng mỗi trình duyệt sửa lỗi một kiểu</td><td>Rất chặt theo XML: chữ thường, ngoặc kép, tự đóng <code>/&gt;</code></td><td>Gọn, khoan dung lỗi và mọi trình duyệt sửa lỗi theo đúng một chuẩn</td></tr>
    <tr><td><strong>Thẻ bố cục ngữ nghĩa</strong></td><td>Chủ yếu dùng <code>&lt;div id="header"&gt;</code></td><td>Chủ yếu dùng <code>&lt;div id="header"&gt;</code></td><td>Có sẵn <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code></td></tr>
    <tr><td><strong>Âm thanh / Video</strong></td><td>Phải cài plugin ngoài (như Flash)</td><td>Phải cài plugin ngoài</td><td>Hỗ trợ gốc bằng <code>&lt;audio&gt;</code> và <code>&lt;video&gt;</code></td></tr>
  </tbody>
</table>

<p><em>Giải nghĩa nhanh:</em> <strong>DTD</strong> (Document Type Definition) là tệp luật mô tả thẻ nào được phép dùng; <strong>SGML</strong> và <strong>XML</strong> là các ngôn ngữ đánh dấu "cha" của HTML 4.01 và XHTML. Bạn không cần thuộc những dòng DOCTYPE dài đó — chỉ cần biết HTML5 đã thay chúng bằng <code>&lt;!DOCTYPE html&gt;</code>.</p>

<h3>Ba khai báo sống còn đầu mọi tệp HTML: DOCTYPE, charset và lang</h3>
<p>Trước khi gõ một tiêu đề hay đoạn văn nào, mọi tệp HTML5 chuẩn đều mở đầu bằng bộ ba khai báo dưới đây. Nhiều sinh viên cứ gõ theo thói quen mà không hiểu tác dụng — tới lúc giao diện tự dưng lệch khung, chữ tiếng Việt biến thành ký tự lạ hoặc chấm bài MOOC/PE mất điểm mới giật mình:</p>
<ul>
  <li><strong><code>&lt;!DOCTYPE html&gt;</code> (Document Type Declaration — Khai báo kiểu tài liệu):</strong> Đặt ở dòng đầu tiên của tệp. Nó <em>không phải</em> thẻ HTML (nên không có thẻ đóng), mà là hiệu lệnh báo cho trình duyệt chạy ở <strong>Standards Mode (Chế độ Chuẩn)</strong>. Nếu thiếu dòng này, trình duyệt tự tụt xuống <strong>Quirks Mode (Chế độ Tương thích ngược thời 1990s)</strong> khiến cách tính kích thước hộp CSS và căn lề sai lệch hẳn! Bạn kiểm tra trực tiếp được ngay trong DevTools Console bằng cách gõ <code>document.compatMode</code>: ra <code>"CSS1Compat"</code> là đang chạy Standards Mode, còn ra <code>"BackCompat"</code> là đang dính Quirks Mode.</li>
  <li><strong><code>&lt;meta charset="UTF-8"&gt;</code> (Character Encoding — Bảng mã ký tự):</strong> Khai báo tệp dùng bảng mã UTF-8 để hiển thị trọn vẹn tiếng Việt có dấu, tiếng Anh, tiếng Nhật lẫn emoji. Theo chuẩn HTML Living Standard, thẻ này phải đặt càng sớm càng tốt trong <code>&lt;head&gt;</code> — cụ thể là nằm trong <strong>1024 byte đầu tiên</strong> của tệp — để trình duyệt không bị dịch sai thành chữ lỗi mã hoá (<em>mojibake</em> kiểu <code>TiÃªng Viá»‡t</code>).</li>
  <li><strong><code>&lt;html lang="vi"&gt;</code> (hoặc <code>lang="en"</code>):</strong> Khai báo ngôn ngữ chính của trang. Trình đọc màn hình (screen reader) của người khiếm thị dựa vào đây để chọn đúng giọng đọc (nếu trang tiếng Việt mà để <code>lang="en"</code>, máy sẽ đọc tiếng Việt bằng giọng phát âm tiếng Anh cực kỳ khó nghe!), trình duyệt dựa vào đây để quyết định có hiện thanh gợi ý dịch không, công cụ tìm kiếm (SEO) hiểu đúng thị trường, và công cụ W3C Validator sẽ báo cảnh báo nếu bạn quên.</li>
</ul>
<p>Ngoài ra, VS Code còn tạo sẵn dòng <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;</code> trong <code>&lt;head&gt;</code>. Cứ giữ nguyên nó — dòng này giúp điện thoại không thu nhỏ cả trang web lại bé xíu như màn hình máy tính (ta sẽ học sâu ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-2-media-query">Bài 4.2 — Viewport &amp; media query</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>&lt;!DOCTYPE html&gt;</code> hoặc để mặc định <code>lang="en"</code> cho trang tiếng Việt.</strong> Thiếu DOCTYPE không làm trình duyệt báo lỗi đỏ mà âm thầm đẩy trang vào Quirks Mode, khiến CSS bạn viết chạy sai so với mọi tài liệu hiện đại. Còn để quên <code>&lt;html lang="en"&gt;</code> khi nội dung viết tiếng Việt sẽ làm trình đọc màn hình phát âm sai hoàn toàn và khiến Chrome cứ bật thông báo “Dịch trang này sang tiếng Việt?” rất khó chịu.</p></div>

<h3>Công cụ và mẹo thực chiến: VS Code, Live Server và DevTools</h3>
<p>Bạn đã cài xong VS Code và trình duyệt ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-cai-dat">Bài 0.3</a>. Phần cuối của MOOC 1 – Module 1 là <strong>Tools &amp; tips (Công cụ &amp; mẹo)</strong> — đây là 4 thói quen làm việc chuyên nghiệp bạn nên tập ngay từ hôm nay (xem sâu thêm ở <a href="/courses/web-foundations/learn?lessonSlug=wf-1-2-vscode">web-foundations bài 1.2 — VS Code</a> và khoá <a href="/courses/ide-va-do-nghe-dev">IDE &amp; Đồ nghề Dev</a>):</p>
<ul>
  <li><strong>Sinh khung nhanh bằng Emmet trong VS Code:</strong> Tạo tệp <code>.html</code> mới, gõ đúng một dấu chấm than <code>!</code> rồi nhấn <code>Tab</code> (hoặc <code>Enter</code>). VS Code tự điền đủ <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html lang="en"&gt;</code>, <code>&lt;meta charset="UTF-8"&gt;</code>, <code>viewport</code> và <code>&lt;title&gt;</code> trong một giây. Việc của bạn là sửa ngay <code>lang</code> và <code>&lt;title&gt;</code> cho đúng trang.</li>
  <li><strong>Đặt tên tệp chuẩn:</strong> Tệp trang chủ luôn đặt là <code>index.html</code> (viết thường toàn bộ, không khoảng trắng, không dấu tiếng Việt). Máy Windows và macOS mặc định ít phân biệt hoa/thường, nhưng máy chủ Linux ngoài đời (GitHub Pages, VPS Nginx) coi <code>Index.html</code> và <code>index.html</code> là hai tệp khác hẳn nhau.</li>
  <li><strong>Dùng Live Server thay vì nhấp đúp mở <code>file://</code>:</strong> Cài tiện ích mở rộng <em>Live Server</em> trong VS Code rồi bấm nút <strong>Go Live</strong> ở góc dưới bên phải. Trang của bạn sẽ chạy trên máy chủ HTTP cục bộ thật tại <code>http://127.0.0.1:5500/…</code> và tự tải lại mỗi khi bạn nhấn lưu (<code>Ctrl+S</code> / <code>Cmd+S</code>).</li>
  <li><strong>Ba tab DevTools cần thuộc lòng từ Buổi 1:</strong> Nhấn <code>F12</code> (Windows) hoặc <code>Cmd + Option + I</code> (macOS):
    <ol>
      <li><strong>Elements (Phần tử):</strong> Hiển thị <em>cây DOM sống</em> sau khi trình duyệt đã đọc và tự sửa lỗi HTML — KHÔNG phải mã nguồn thô gốc!</li>
      <li><strong>Network (Mạng):</strong> Ghi lại mọi HTTP request, mã trạng thái (<code>200</code>, <code>304</code>, <code>404</code>), header và nội dung trả về. Nhớ tick ô <strong>Disable cache</strong> khi đang sửa bài để trình duyệt không hiển thị bản cũ.</li>
      <li><strong>Console (Bảng điều khiển):</strong> Nơi gõ nhanh các lệnh kiểm chứng như <code>document.compatMode</code>, <code>document.characterSet</code>, <code>document.documentElement.lang</code> và <code>location.href</code>.</li>
    </ol>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhấp đúp mở tệp HTML bằng giao thức <code>file://</code> rồi tưởng trang đã giống hệt lúc đưa lên mạng.</strong> Khi mở bằng <code>file://</code>, không hề có máy chủ HTTP nào chạy cả: tab Network không có mã trạng thái/header HTTP thật, đường dẫn gốc kiểu <code>/images/logo.png</code> sẽ trỏ nhầm ra tận gốc ổ cứng thay vì thư mục dự án, và tới Chương 3 khi dùng <code>fetch()</code> hay ES Modules sẽ bị trình duyệt chặn bảo mật. Hãy tạo thói quen mở qua Live Server (<code>http://127.0.0.1:5500</code>).</p></div>

<h3>Chạy thử từng bước: tự mắt thấy Standards Mode khác Quirks Mode ra sao</h3>
<p>Hãy thực hành ngay với hai trang HTML hoàn chỉnh đã lưu sẵn trong <code>chay/wed201c-d1-5-web-chay-the-nao/</code>. Đầu tiên là trang chuẩn HTML5 đầy đủ (<code>01-trang-chuan.html</code>):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
  &lt;title&gt;Hồ sơ sinh viên FPTU — Trang chuẩn HTML5&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;h1&gt;Xin chào, mình là Cường — sinh viên Kỹ thuật phần mềm FPTU&lt;/h1&gt;
    &lt;p&gt;Trang thử nghiệm Bài 1.5 môn WED201c (có đủ DOCTYPE, charset UTF-8 và lang="vi").&lt;/p&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;h2&gt;Mục tiêu học kỳ này&lt;/h2&gt;
    &lt;ul&gt;
      &lt;li&gt;Hoàn thành sớm 5 MOOC Coursera để nhận +1 điểm Bonus.&lt;/li&gt;
      &lt;li&gt;Hiểu rõ đường đi của HTTP request và cách trình duyệt dựng cây DOM.&lt;/li&gt;
      &lt;li&gt;Tự tay dựng website dự án xuyên suốt sẵn sàng cho đồ án SWP391 và kỳ OJT.&lt;/li&gt;
    &lt;/ul&gt;
  &lt;/main&gt;
  &lt;footer&gt;
    &lt;p&gt;Mở DevTools (F12) &amp;rarr; Console, gõ &lt;code&gt;document.compatMode&lt;/code&gt; để thấy &lt;strong&gt;CSS1Compat&lt;/strong&gt;.&lt;/p&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>

<p>Thứ hai là bản cố tình lược bỏ <code>&lt;!DOCTYPE html&gt;</code>, <code>lang</code>, <code>charset</code> và <code>viewport</code> (<code>02-trang-thieu-khai-bao.html</code>) để bạn đối chiếu tận mắt:</p>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
  &lt;title&gt;Trang thieu DOCTYPE va charset&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Trang thiếu khai báo chuẩn (Quirks Mode)&lt;/h1&gt;
  &lt;p&gt;Tệp này cố tình bỏ &amp;lt;!DOCTYPE html&amp;gt;, thuộc tính lang và meta charset để bạn thử nghiệm trong DevTools.&lt;/p&gt;
  &lt;p&gt;Mở DevTools (F12) &amp;rarr; Console, gõ &lt;code&gt;document.compatMode&lt;/code&gt; để thấy &lt;strong&gt;BackCompat&lt;/strong&gt;.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>

<p><strong>Những gì bạn sẽ nhìn thấy trên trình duyệt (cả Mac lẫn Windows):</strong></p>
<ol>
  <li>Mở thư mục chứa hai tệp bằng VS Code rồi nhấn <strong>Go Live</strong> (Live Server). Mở <code>01-trang-chuan.html</code> trên Chrome hoặc Edge.</li>
  <li>Nhấn <code>F12</code> (Windows) hoặc <code>Cmd + Option + I</code> (macOS) → chọn tab <strong>Network</strong> → bấm <code>Ctrl + R</code> (hoặc <code>Cmd + R</code>) để tải lại. Bấm vào dòng <code>01-trang-chuan.html</code>: ở mục <strong>Headers</strong> bạn thấy Request URL <code>http://127.0.0.1:5500/01-trang-chuan.html</code>, Request Method <code>GET</code>, Status Code <code>200 OK</code> và Response Header <code>Content-Type: text/html; charset=UTF-8</code> (chữ hoa hay thường của <code>charset</code> không quan trọng; demo của ta in chữ thường <code>utf-8</code>). Chuyển sang mục <strong>Response</strong> bạn thấy nguyên văn mã HTML thô.</li>
  <li>Sang tab <strong>Console</strong> và gõ <code>document.compatMode</code> → trình duyệt trả về <code>"CSS1Compat"</code> (Standards Mode). Gõ <code>document.documentElement.lang</code> → <code>"vi"</code>. Gõ <code>document.characterSet</code> → <code>"UTF-8"</code>.</li>
  <li>Giờ mở sang <code>02-trang-thieu-khai-bao.html</code> và gõ lại <code>document.compatMode</code> → Chrome lập tức báo <code>"BackCompat"</code> (Quirks Mode), còn <code>document.documentElement.lang</code> trả về chuỗi rỗng <code>""</code>!</li>
</ol>

<p>Ta còn có thể viết một script Node.js nhỏ (<code>chay/wed201c-d1-5-web-chay-the-nao/03-inspect-html-head.mjs</code>) tự động soi 1024 byte đầu và kiểm tra đủ 5 khai báo đầu trang của cả hai tệp HTML mẫu trên:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-inspect-html-head.mjs — Kiểm tra nhanh DOCTYPE, lang, charset, viewport và title của file HTML</span>
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const files = ['01-trang-chuan.html', '02-trang-thieu-khai-bao.html'];

function auditHtml(fileName) {
  const content = fs.readFileSync(path.join(dir, fileName), 'utf8');
  const first1024 = Buffer.from(content, 'utf8').subarray(0, 1024).toString('utf8');
  const hasDoctype = /^&#92;s*&lt;!doctype&#92;s+html&gt;/i.test(content);
  const langMatch = content.match(/&lt;html&#92;b[^&gt;]*&#92;blang=["']([^"']+)["']/i);
  const hasCharsetUtf8 = /&lt;meta&#92;b[^&gt;]*&#92;bcharset=["']?utf-8["']?/i.test(first1024);
  const hasViewport = /&lt;meta&#92;b[^&gt;]*&#92;bname=["']viewport["']/i.test(content);
  const titleMatch = content.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i);

  console.log('Tệp:', fileName);
  console.log('  DOCTYPE HTML5 :', hasDoctype ? 'OK (Standards Mode)' : 'THIẾU -&gt; Nguy cơ Quirks Mode!');
  console.log('  html lang     :', langMatch ? 'OK (' + langMatch[1] + ')' : 'THIẾU -&gt; Trình đọc màn hình không biết ngôn ngữ!');
  console.log('  meta charset  :', hasCharsetUtf8 ? 'OK (UTF-8 trong 1024 byte đầu)' : 'THIẾU -&gt; Nguy cơ lỗi dấu tiếng Việt!');
  console.log('  meta viewport :', hasViewport ? 'OK' : 'THIẾU -&gt; Trang sẽ bị thu nhỏ trên điện thoại');
  console.log('  &lt;title&gt;       :', titleMatch ? titleMatch[1].trim() : 'THIẾU');
  console.log('---');
}

for (const f of files) {
  auditHtml(f);
}</code></pre>
<div class="out">Tệp: 01-trang-chuan.html
  DOCTYPE HTML5 : OK (Standards Mode)
  html lang     : OK (vi)
  meta charset  : OK (UTF-8 trong 1024 byte đầu)
  meta viewport : OK
  &lt;title&gt;       : Hồ sơ sinh viên FPTU — Trang chuẩn HTML5
---
Tệp: 02-trang-thieu-khai-bao.html
  DOCTYPE HTML5 : THIẾU -&gt; Nguy cơ Quirks Mode!
  html lang     : THIẾU -&gt; Trình đọc màn hình không biết ngôn ngữ!
  meta charset  : THIẾU -&gt; Nguy cơ lỗi dấu tiếng Việt!
  meta viewport : THIẾU -&gt; Trang sẽ bị thu nhỏ trên điện thoại
  &lt;title&gt;       : Trang thieu DOCTYPE va charset
---</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Kiến thức của MOOC 1 – Module 1 rất hay xuất hiện trong đề <strong>TE (Theoretical Exam — 60 câu / 60 phút)</strong>, còn việc tạo phần <code>&lt;head&gt;</code> chuẩn là thao tác phút đầu tiên khi bạn bước vào <strong>PE (Practical Exam — 120 phút)</strong>. Hãy luyện kỹ 5 tình huống điển hình kiểu đề thi dưới đây:</p>
<ol>
  <li><strong>Tình huống TE 1 (DOCTYPE &amp; Quirks Mode):</strong> Sinh viên tạo tệp <code>index.html</code> bắt đầu luôn bằng thẻ <code>&lt;html&gt;</code> và bỏ qua <code>&lt;!DOCTYPE html&gt;</code>. Khi mở trên Chrome chuyện gì xảy ra?<br>
  <strong>Đáp án:</strong> Trang vẫn hiện ra nhưng trình duyệt chuyển sang <strong>Quirks Mode</strong> (<code>document.compatMode === "BackCompat"</code>), làm cách tính kích thước hộp CSS và dàn trang có thể lệch so với Standards Mode. <em>Bẫy hay sai:</em> chọn phương án "trình duyệt báo lỗi trắng trang" — HTML5 không bao giờ làm vậy.</li>
  <li><strong>Tình huống TE 2 (Cấu trúc URL):</strong> Cho URL <code>https://example.edu.vn/courses?term=fall#schedule</code>, thành phần nào KHÔNG được gửi lên máy chủ web trong HTTP request?<br>
  <strong>Đáp án:</strong> <code>#schedule</code> (phần fragment/mỏ neo). Trình duyệt cắt phần sau dấu <code>#</code> lại, chỉ gửi <code>GET /courses?term=fall HTTP/1.1</code> rồi tự dùng <code>#schedule</code> để cuộn tới <code>id="schedule"</code>.</li>
  <li><strong>Tình huống TE 3 (XHTML vs HTML5):</strong> Phát biểu nào đúng khi so sánh XHTML 1.0 (chạy kiểu XML) và HTML5?<br>
  <strong>Đáp án:</strong> XHTML bắt buộc cú pháp XML nghiêm ngặt (chữ thường, ngoặc kép, tự đóng thẻ) và một lỗi nhỏ có thể làm trình duyệt từ chối hiển thị; HTML5 có <code>&lt;!DOCTYPE html&gt;</code> ngắn gọn, thẻ ngữ nghĩa và bộ quy tắc tự xử lý lỗi thống nhất giữa mọi trình duyệt.</li>
  <li><strong>Tình huống TE 4 (Thuộc tính <code>lang</code>):</strong> Vì sao trang web tiếng Việt nên ghi <code>&lt;html lang="vi"&gt;</code> thay vì bỏ trống?<br>
  <strong>Đáp án:</strong> Giúp trình đọc màn hình chọn đúng giọng phát âm, giúp trình duyệt nhận diện ngôn ngữ (gợi ý dịch, quy tắc gạch nối), hỗ trợ SEO và đạt chuẩn W3C Validator. <em>Bẫy hay sai:</em> nghĩ rằng gắn <code>lang="vi"</code> sẽ tự dịch nội dung trang sang tiếng Việt.</li>
  <li><strong>Tình huống TE 5 (Mã HTTP trong DevTools):</strong> Trang web mở lên bình thường nhưng ảnh logo bị vỡ. Mở DevTools → Network thấy dòng ảnh tô đỏ với mã <code>404</code>. Lỗi gì đang xảy ra?<br>
  <strong>Đáp án:</strong> <code>404 Not Found</code> — máy chủ không tìm thấy tệp ở đúng đường dẫn trình duyệt xin, thường do gõ sai tên tệp trong <code>src</code>, sai cấp thư mục hoặc lệch chữ hoa/thường trên máy chủ Linux.</li>
</ol>
<div class="callout warn"><strong>Thói quen 30 giây đầu giờ thi PE:</strong> Với các dạng bài thực hành dựng trang theo ảnh/đặc tả thường gặp, hãy tạo <code>index.html</code> bằng <code>!</code> + <code>Tab</code>, rà ngay <code>&lt;!DOCTYPE html&gt;</code>, <code>lang</code>, <code>&lt;meta charset="UTF-8"&gt;</code>, <code>viewport</code> và <code>&lt;title&gt;</code>, rồi mở sẵn DevTools → Network để hễ thiếu ảnh hay sai đường dẫn CSS (báo đỏ <code>404</code>) là phát hiện sửa trong 5 giây. Bạn có thể luyện bộ đề trắc nghiệm tính giờ ngay tại <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi vào làm đồ án nhóm <a href="/academy/courses/software-development-project">SWP391</a> hay đi OJT tại FPT Software, không kỹ sư nào ngồi đoán mò khi trang web bị lỗi — thao tác phản xạ đầu tiên luôn là bật <strong>DevTools → Network</strong>. Chỉ cần nhìn 5 giây là phân ranh giới ngay: lỗi ở Front-end (HTML/API đều <code>200 OK</code> có đủ dữ liệu mà giao diện hiển thị sai), lỗi sai đường dẫn tài nguyên (<code>404 Not Found</code>), lỗi chưa đăng nhập/thiếu quyền (<code>401/403</code>), hay lỗi sập ở Back-end (<code>500 Internal Server Error</code>).</p>
<p><code>cuongthai.com</code> chạy sau Nginx. Nói chung, một site chạy thật thường chuyển HTTP sang HTTPS bằng mã <code>301</code>, gắn đúng header <code>Content-Type</code>, và dùng mã <code>304 Not Modified</code> để người dùng quay lại tận dụng tệp đã lưu, nên tải trang rất nhanh. Lời khuyên cho nhóm của bạn: thống nhất tệp mã UTF-8 và một kiểu định dạng (ví dụ dùng chung <code>.editorconfig</code> cùng công cụ như Prettier) để máy Mac và Windows không sinh ra tệp khác nhau, và viết HTML theo <strong>WHATWG HTML Living Standard</strong> thay vì thói quen cũ thời HTML4/XHTML.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Đây là nhóm câu hỏi "quốc dân" mà phỏng vấn viên Front-end lẫn Full-stack (Node.js/Java) cực thích hỏi sinh viên OJT/Fresher để xem bạn có hiểu bản chất web không:</p>
<ol>
  <li><strong>“Chuyện gì xảy ra từ lúc bạn gõ một URL vào trình duyệt rồi nhấn Enter cho tới khi trang web hiện ra?”</strong><br>
  <em>Cách trả lời ngắn gọn, ghi điểm:</em> Trình duyệt tách URL, tra địa chỉ IP của tên miền qua DNS (kiểm cache trước), mở kết nối TCP/TLS (với HTTPS) và gửi HTTP <code>GET</code> request. Server trả về HTTP response gồm mã trạng thái, header và văn bản HTML. Trình duyệt giải mã UTF-8, phân tích HTML thành cây DOM, gửi thêm request tải CSS dựng CSSOM (cùng ảnh/JS), gộp DOM + CSSOM thành Render Tree, tính Layout rồi Paint ra điểm ảnh trên màn hình.</li>
  <li><strong>“Vì sao phải viết <code>&lt;!DOCTYPE html&gt;</code> ở dòng đầu, thiếu nó thì bị gì?”</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Đó là chỉ thị khai báo kiểu tài liệu (không phải thẻ HTML) để bật <strong>Standards Mode</strong> (<code>CSS1Compat</code>). Thiếu nó, trình duyệt tụt sang <strong>Quirks Mode</strong> (<code>BackCompat</code>) mô phỏng trình duyệt thập niên 1990, khiến kích thước hộp CSS và bố cục có thể sai lệch giữa các trình duyệt.</li>
  <li><strong>“Xem mã bằng <code>View Page Source</code> khác gì với xem trong tab <code>Elements</code> của DevTools?”</strong><br>
  <em>Cách trả lời ngắn gọn:</em> <strong>View Page Source</strong> (<code>Ctrl+U</code> / <code>Cmd+Option+U</code>) là mã HTML thô nguyên bản máy chủ trả về trong HTTP response ban đầu. <strong>Elements</strong> là <em>cây DOM sống</em> sau khi trình duyệt đã phân tích cú pháp, tự sửa các thẻ lỗi và chạy JavaScript làm thay đổi giao diện.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>wed201c-bai1-5</code> trên máy và tạo 2 tệp: <code>index.html</code> (gõ <code>!</code> + <code>Tab</code> trong VS Code, đổi <code>lang="vi"</code>, điền tiêu đề tiếng Việt và vài dòng giới thiệu bản thân trong <code>&lt;body&gt;</code>) và <code>quirks.html</code> (chép cùng phần thân, nhưng xoá <code>&lt;!DOCTYPE html&gt;</code> và thuộc tính <code>lang</code>).</li>
  <li>Bật <strong>Live Server</strong> trong VS Code để mở trang qua địa chỉ <code>http://127.0.0.1:5500/index.html</code> (KHÔNG nhấp đúp mở tệp trực tiếp).</li>
  <li>Nhấn <code>F12</code> (hoặc <code>Cmd+Option+I</code> trên Mac) → mở tab <strong>Network</strong> → tick <strong>Disable cache</strong> → tải lại trang. Bấm vào dòng <code>index.html</code> và đọc <strong>Status Code</strong>, <strong>Request Method</strong>, cùng header <strong>Content-Type</strong>.</li>
  <li>Chuyển sang tab <strong>Console</strong>, gõ lần lượt 3 lệnh trên <code>index.html</code> rồi lặp lại trên <code>quirks.html</code>: <code>document.compatMode</code>, <code>document.characterSet</code>, và <code>document.documentElement.lang</code>.</li>
  <li>Cuối cùng, mở một trang thật bạn hay dùng (ví dụ <code>https://cuongthai.com</code>) khi đang bật tab Network, tải lại trang và đếm xem có bao nhiêu HTTP request riêng lẻ (HTML, CSS, JS, ảnh) được gửi đi để dựng nên một trang.</li>
</ol>
<p><strong>Đạt khi:</strong> DevTools Network hiện <code>200 OK</code> và <code>text/html</code> cho trang chạy qua Live Server; lệnh <code>document.compatMode</code> in ra <code>"CSS1Compat"</code> ở <code>index.html</code> và <code>"BackCompat"</code> ở <code>quirks.html</code>; lệnh <code>document.documentElement.lang</code> in ra <code>"vi"</code> ở <code>index.html</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Client–Server (Mô hình Khách–Chủ)</span><span class="v">Kiến trúc trong đó máy khách (trình duyệt) gửi yêu cầu và máy chủ lưu trữ, xử lý rồi trả tài nguyên web về.</span></div>
  <div class="kv"><span class="k">URL (Bộ định vị tài nguyên thống nhất)</span><span class="v">Địa chỉ đầy đủ của một tài nguyên trên web: giao thức, tên miền, cổng (tuỳ chọn), đường dẫn, chuỗi truy vấn và mỏ neo.</span></div>
  <div class="kv"><span class="k">DNS (Hệ thống tên miền)</span><span class="v">Danh bạ của Internet giúp dịch tên miền dễ đọc (như <code>cuongthai.com</code>) sang địa chỉ IP dạng số.</span></div>
  <div class="kv"><span class="k">HTTP / HTTPS (Giao thức truyền siêu văn bản)</span><span class="v">Giao thức hỏi–đáp dùng để truyền trang web và tài nguyên; bản HTTPS bọc thêm lớp mã hoá bảo mật TLS.</span></div>
  <div class="kv"><span class="k">DOM (Mô hình Đối tượng Tài liệu)</span><span class="v">Cây đối tượng cha–con sống trong bộ nhớ mà trình duyệt dựng ra sau khi phân tích văn bản HTML.</span></div>
  <div class="kv"><span class="k">Standards Mode vs Quirks Mode (Chế độ Chuẩn vs Tương thích cũ)</span><span class="v">Chế độ dựng trang chuẩn hiện đại khi có <code>&lt;!DOCTYPE html&gt;</code> đối lập với chế độ mô phỏng trình duyệt thập niên 1990 khi thiếu DOCTYPE.</span></div>
  <div class="kv"><span class="k">HTML Living Standard (Chuẩn sống HTML)</span><span class="v">Bản đặc tả HTML duy nhất cập nhật liên tục do WHATWG duy trì (thống nhất cùng W3C từ năm 2019).</span></div>
  <div class="kv"><span class="k">UTF-8 (Bảng mã ký tự)</span><span class="v">Bảng mã chuẩn toàn cầu hỗ trợ đầy đủ dấu tiếng Việt và hầu hết chữ viết thế giới, khai báo bằng <code>&lt;meta charset="UTF-8"&gt;</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mở một trang web đi qua 5 bước chính: tách URL → tra IP bằng DNS → gửi HTTP(S) request → nhận HTTP response → phân tích HTML thành DOM và vẽ điểm ảnh.</li>
  <li>Tên miền thật của URL luôn nằm ngay trước dấu <code>/</code> đơn đầu tiên (và sau dấu <code>@</code> nếu có); phần <code>#fragment</code> chỉ dùng trên trình duyệt, không bao giờ gửi lên server.</li>
  <li>Mở một trang web sinh ra nhiều HTTP request (HTML trước, rồi CSS, ảnh, JS) — hãy tập phản xạ soi ngay trong DevTools → Network.</li>
  <li>HTML đi từ bộ thẻ sơ khai 1991 của Tim Berners-Lee qua HTML 4.01 (1999), XHTML 1.0 chặt theo XML (2000), HTML5 (2014) tới bản WHATWG HTML Living Standard (2019–nay).</li>
  <li>Mọi tệp HTML cần đủ 3 khai báo đầu trang: <code>&lt;!DOCTYPE html&gt;</code> (Standards Mode), <code>&lt;html lang="…"&gt;</code> (trợ năng &amp; SEO), và <code>&lt;meta charset="UTF-8"&gt;</code> trong 1024 byte đầu.</li>
  <li>Luôn chạy thử bằng VS Code + Live Server (<code>http://127.0.0.1:5500</code>) thay vì <code>file://</code>, và dùng 3 tab Elements, Network, Console của DevTools để kiểm chứng tận mắt.</li>
</ul>

<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera MOOC 1 — Introduction to HTML5 (Module 1)</span><span class="lc-sub">Module chính thức của Đại học Michigan ứng với Buổi 1 FLM: Lịch sử HTML, Web hoạt động thế nào và Công cụ &amp; mẹo.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tổng quan và tra cứu HTTP</span><span class="lc-sub">Tài liệu chuẩn mực về HTTP request, response, header, mã trạng thái và HTTPS.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">WHATWG — HTML Living Standard</span><span class="lc-sub">Bản đặc tả HTML chuẩn sống chính thức quy định về DOCTYPE, quy tắc 1024 byte của UTF-8 và bộ phân tích cú pháp HTML.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Tài liệu tra cứu HTML</span><span class="lc-sub">Từ điển hằng ngày cho mọi thẻ HTML5, thuộc tính toàn cục như lang và thẻ metadata.</span></span>
</a>
<a class="link-card" href="/courses/web-foundations/learn?lessonSlug=wf-0-2-web-hoat-dong">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 0.2 — Web hoạt động thế nào, trong một bức tranh</span><span class="lc-sub">Bài liên kết chéo trên /courses; học tiếp bài 6.1 HTTP và 15.1 Rendering Pipeline nếu muốn đào sâu góc nhìn kỹ sư.</span></span>
</a>
<a class="link-card" href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.6 — Cây DOM và HTML5 ngữ nghĩa đi sâu</span><span class="lc-sub">Đi sâu vào cấu trúc cây DOM cha–con–anh em, block vs inline, các thẻ ngữ nghĩa và dàn ý heading h1–h6.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — The DOM tree and semantic HTML5 in depth|||1.6 — Cây DOM và HTML5 ngữ nghĩa đi sâu",
      slug: "wed201c-d1-6-dom-ngu-nghia",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Gọi đúng phần tử/thẻ/thuộc tính, vẽ cây DOM từ mã, chọn đúng header/nav/main/article/section/aside/footer, giữ dàn ý h1–h6 và hiểu trình duyệt tự sửa lỗi lồng thẻ.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 1 · Lesson 1.6 · MOOC 1 – Module 2 (Session 2, CLO1)</span>
<h2>The DOM tree and semantic HTML5: write the structure right so browsers, search engines and people all understand it</h2>
<p class="lead">A browser does not "see" your page as a picture. It reads your HTML, builds a <strong>DOM tree</strong> (Document Object Model) and only then paints pixels. After this lesson you will be able to name every part of an HTML snippet, <strong>draw the DOM tree from code</strong>, choose correctly among <code>header / nav / main / article / section / aside / footer</code>, keep the <code>h1–h6</code> outline clean, build a standard page template, and predict how the browser silently "repairs" invalid markup.</p>
<p>This lesson matches <strong>MOOC 1 – Module 2 (Session 2 on FLM, CLO1)</strong> of the Coursera specialization "Web Design for Everybody": the parts on the DOM, HTML5 elements, and tags, syntax, semantics and templates. In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html">Lesson 1.1</a> you saw the page skeleton; in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">Lesson 1.5</a> you learned "parse → DOM → render". Here we open the DOM box. You met the basics in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-1-html-basics">lesson 2.1 — What HTML is: elements, tags, attributes</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-2-3-semantic-html">lesson 2.3 — Semantic HTML</a>; here we go deeper in the WED201c way and in the shape of the exam.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You write HTML</span><span class="lz-d">A string of text: tags, attributes, content.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The parser reads it</span><span class="lz-d">It reads character by character following the HTML specification, repairing mistakes as it goes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The DOM tree</span><span class="lz-d">A tree of "nodes" in memory. CSS and JavaScript work with this tree, not with the text string.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Display + accessibility</span><span class="lz-d">The tree is painted on screen and also turned into an "accessibility tree" for screen readers.</span></div>
</div>

<h3>Elements, tags, attributes: three words people mix up</h3>
<p>Take one line: <code>&lt;a href="tin.html" class="nut"&gt;Xem tin&lt;/a&gt;</code>. Beginners call everything a "tag". Exams and documentation are precise:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tag</span><span class="v">Only the part inside angle brackets: the opening tag <code>&lt;a …&gt;</code> and the closing tag <code>&lt;/a&gt;</code>. The closing tag has an extra slash.</span></div>
  <div class="kv"><span class="k">Element</span><span class="v">The whole unit: opening tag + content + closing tag. In the example, the element is all of <code>&lt;a …&gt;Xem tin&lt;/a&gt;</code>.</span></div>
  <div class="kv"><span class="k">Attribute</span><span class="v">Extra information, written only in the opening tag as <code>name="value"</code>: <code>href</code> and <code>class</code> are two attributes.</span></div>
  <div class="kv"><span class="k">Content</span><span class="v">What sits between the opening and closing tags: text, or other child elements.</span></div>
</div>
<p><strong>Analogy:</strong> an element is a box with a lid. The opening and closing tags are the two edges of the lid, the content is what is inside, and attributes are the stickers on the outside ("fragile", "Cuong's stuff").</p>
<pre><code class="language-html">&lt;a href="tin.html" class="nut"&gt;Xem tin&lt;/a&gt;
&lt;!--  ^ opening tag, 2 attributes  ^ content  ^ closing tag --&gt;

&lt;img src="a.png" alt="Ảnh"&gt;    &lt;!-- phần tử rỗng: KHÔNG có closing tag --&gt;
&lt;input type="text" required&gt;   &lt;!-- boolean attribute: present = on --&gt;</code></pre>

<p><strong>Void elements.</strong> Some elements <em>can never have content</em>, so they have no closing tag: <code>img</code>, <code>br</code>, <code>hr</code>, <code>meta</code>, <code>link</code>, <code>input</code> and a few more (<code>area, base, col, embed, source, track, wbr</code>). Writing <code>&lt;img src="a.png" alt="Ảnh"&gt;</code> is enough. You may see <code>&lt;br /&gt;</code> or <code>&lt;img … /&gt;</code>; that slash is a habit from the XHTML era (see Lesson 1.5) — HTML5 accepts it but ignores it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>&lt;div /&gt;</code> as a "self-closing" tag like JSX.</strong> If you know React/JSX you will want to write <code>&lt;div /&gt;</code>. In plain HTML the <code>/</code> on a <em>non-void</em> element is ignored: the browser treats it as an opening <code>&lt;div&gt;</code>, and that unclosed tag swallows everything after it (you will see this exact case in the "browser repairs" section). Rule of thumb: any element <em>not on the void list</em> always gets a full closing tag.</p></div>

<p><strong>Boolean attributes.</strong> Some attributes switch something on just by <em>being present</em>: <code>disabled</code>, <code>checked</code>, <code>required</code>, <code>hidden</code>. Writing <code>&lt;input required&gt;</code> is enough. Careful: <code>disabled="false"</code> is still <strong>on</strong>, because the mere existence of the attribute counts. To turn it off, remove the attribute. If the same attribute appears twice in one tag, the <em>first</em> one wins (you will see this in case 8 below). Always put values in quotes so spaces do not break them.</p>
<p><strong>Proper nesting.</strong> The element opened last must be closed first — like putting small boxes inside big ones and closing lids from the inside out. <code>&lt;b&gt;&lt;i&gt;text&lt;/i&gt;&lt;/b&gt;</code> is correct; <code>&lt;b&gt;&lt;i&gt;text&lt;/b&gt;&lt;/i&gt;</code> is wrong (crossed lids). On top of that, every element has a rule about <em>who may contain whom</em> (for example <code>ul</code> may directly contain only <code>li</code>) — the block/inline part below continues this.</p>

<p><strong>Special characters (character references, or entities).</strong> In HTML, <code>&lt;</code> means "a tag starts here" and <code>&amp;</code> means "a special character starts here". So if you type <code>&lt;p&gt;</code> straight into the <em>content</em> to show the text "&lt;p&gt;" to the reader, the parser takes it for a real tag: the text vanishes and the DOM gets an unwanted <code>p</code> element. To show the character itself, write <code>&amp;name;</code> (or <code>&amp;#number;</code>):</p>
<table>
  <thead><tr><th>You write</th><th>Browser shows</th><th>Use when</th></tr></thead>
  <tbody>
    <tr><td><code>&amp;lt;</code></td><td>&lt;</td><td>Show a less-than sign, especially when you display HTML code on a page</td></tr>
    <tr><td><code>&amp;gt;</code></td><td>&gt;</td><td>Show a greater-than sign</td></tr>
    <tr><td><code>&amp;amp;</code></td><td>&amp;</td><td>Show an ampersand itself (for example "Q&amp;A", or a URL such as <code>?a=1&amp;amp;b=2</code> inside an attribute)</td></tr>
    <tr><td><code>&amp;nbsp;</code></td><td>(a space)</td><td>A <em>non-breaking</em> space, for example "10&amp;nbsp;km" is never split across two lines. Do not use it for layout: use CSS</td></tr>
    <tr><td><code>&amp;copy;</code></td><td>&copy;</td><td>The copyright sign in a footer</td></tr>
  </tbody>
</table>
<pre><code class="language-html">&lt;!-- Code you write: --&gt;
&lt;p&gt;The tag &amp;lt;p&amp;gt; opens a paragraph. &amp;copy; 2026 Cường &amp;amp; team&lt;/p&gt;
&lt;!-- The reader sees: The tag &lt;p&gt; opens a paragraph. &copy; 2026 Cường &amp; team --&gt;
&lt;!-- The DOM has only ONE p element; the "&lt;p&gt;" in the middle is just text in a text node. --&gt;</code></pre>
<p>The key point: <code>&amp;lt;p&amp;gt;</code> does <em>not</em> create an element, because the parser turns it into the characters <code>&lt;p&gt;</code> inside a text node before it goes into the tree. This is also why this lesson (and every lesson with HTML examples) writes code in <code>&lt;pre&gt;</code> using <code>&amp;lt;</code> in place of <code>&lt;</code>.</p>

<h3>The DOM tree: parent, child, sibling — and drawing the tree from code</h3>
<p>You are a programmer, so you already know two things that look a lot like the DOM: a <strong>folder tree</strong> (folders hold subfolders and files) and <strong>nested JSON</strong> (objects holding objects). The DOM is the same: a tree with its root at the top and branches spreading down. Each point on the tree is a <strong>node</strong>.</p>
<table>
  <thead><tr><th>Node type</th><th>Example</th><th>Note</th></tr></thead>
  <tbody>
    <tr><td><strong>Document</strong></td><td><code>#document</code></td><td>The root of the whole tree; its children are the doctype and <code>&lt;html&gt;</code>.</td></tr>
    <tr><td><strong>Element</strong></td><td><code>&lt;p&gt;</code>, <code>&lt;a&gt;</code></td><td>Each tag produces an element node.</td></tr>
    <tr><td><strong>Text</strong></td><td><code>#text "tại đây"</code></td><td>Text between tags is its own node — <em>including spaces and line breaks</em>.</td></tr>
    <tr><td><strong>Comment</strong></td><td><code>&lt;!-- … --&gt;</code></td><td>The browser still creates a node, but does not display it.</td></tr>
  </tbody>
</table>
<p>Attributes (like <code>href</code>) are not children of an element; they are "stickers" attached to that element node.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Parent</span><span class="v">The node directly above, which contains it.</span></div>
  <div class="kv"><span class="k">Child</span><span class="v">A node directly below.</span></div>
  <div class="kv"><span class="k">Sibling</span><span class="v">Nodes with the same parent.</span></div>
  <div class="kv"><span class="k">Ancestor</span><span class="v">Parent, grandparent, great-grandparent… all the way up to the root.</span></div>
  <div class="kv"><span class="k">Descendant</span><span class="v">Child, grandchild, great-grandchild… down every branch.</span></div>
  <div class="kv"><span class="k">Root</span><span class="v">The root element is <code>&lt;html&gt;</code>; the root of the whole document is <code>#document</code>.</span></div>
</div>

<p><strong>Drawing a tree from code — three rules.</strong> (1) Each opening tag creates a node, placed under the node currently "open". (2) A closing tag takes you back up to the parent. (3) Text between tags is a text node, a child of the element that contains it. Try it with <code>02-cay-dom.html</code> (type it into VS Code and save it in the same folder):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;Cây DOM nhỏ&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Tin mới&lt;/h1&gt;
  &lt;!-- ghi chú: trình duyệt cũng tạo nút cho dòng này --&gt;
  &lt;p&gt;Xem &lt;a href="tin.html"&gt;tại đây&lt;/a&gt;.&lt;/p&gt;
  &lt;img src="a.png" alt="Ảnh minh hoạ"&gt;
  &lt;ul id="ds"&gt;
    &lt;li&gt;Git&lt;/li&gt;
    &lt;li&gt;HTML&lt;/li&gt;
  &lt;/ul&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>The file <code>02-ve-cay.mjs</code> (provided in the folder <code>chay/wed201c-d1-6-dom-ngu-nghia/</code>) is a <em>mini</em> parser for learning only: it builds the same tree you would draw on paper. Run <code>node 02-ve-cay.mjs</code>:</p>
<div class="out">#document
├─ &lt;!DOCTYPE html&gt;
└─ &lt;html lang="vi"&gt;
   ├─ &lt;head&gt;
   │  ├─ &lt;meta charset="UTF-8"&gt;
   │  └─ &lt;title&gt;
   │     └─ #text "Cây DOM nhỏ"
   └─ &lt;body&gt;
      ├─ &lt;h1&gt;
      │  └─ #text "Tin mới"
      ├─ #comment "ghi chú: trình duyệt cũng tạo nút cho dòng này"
      ├─ &lt;p&gt;
      │  ├─ #text "Xem"
      │  ├─ &lt;a href="tin.html"&gt;
      │  │  └─ #text "tại đây"
      │  └─ #text "."
      ├─ &lt;img src="a.png" alt="Ảnh minh hoạ"&gt;
      └─ &lt;ul id="ds"&gt;
         ├─ &lt;li&gt;
         │  └─ #text "Git"
         └─ &lt;li&gt;
            └─ #text "HTML"
</div>
<p>Reading the result: <code>&lt;a&gt;</code> has parent <code>&lt;p&gt;</code>; it has <em>no element siblings</em> but two text siblings ("Xem" and "."). The two <code>&lt;li&gt;</code> are siblings of each other, with the same parent <code>&lt;ul&gt;</code>. <code>&lt;img&gt;</code> has no children because it is a void element.</p>
<div class="out">--- Quan hệ gia đình ---
&lt;a&gt;: cha = &lt;p&gt;; tổ tiên = &lt;p&gt; → &lt;body&gt; → &lt;html&gt;
   anh em (mọi loại nút) = #text "Xem" | #text "."
   anh em PHẦN TỬ liền trước = (không có); liền sau = (không có)
&lt;p&gt;: cha = &lt;body&gt;; tổ tiên = &lt;body&gt; → &lt;html&gt;
   anh em (mọi loại nút) = &lt;h1&gt; | #comment "ghi chú: trình duyệt cũng tạo nút cho dòng này" | &lt;img src="a.png" alt="Ảnh minh hoạ"&gt; | &lt;ul id="ds"&gt;
   anh em PHẦN TỬ liền trước = &lt;h1&gt;; liền sau = &lt;img&gt;
&lt;li&gt;: cha = &lt;ul&gt;; tổ tiên = &lt;ul&gt; → &lt;body&gt; → &lt;html&gt;
   anh em (mọi loại nút) = &lt;li&gt;
   anh em PHẦN TỬ liền trước = (không có); liền sau = &lt;li&gt;
con trực tiếp của &lt;body&gt;: &lt;h1&gt;, #comment, &lt;p&gt;, &lt;img&gt;, &lt;ul&gt;
&lt;ul&gt; có 2 con là phần tử; &lt;body&gt; có tất cả 7 phần tử hậu duệ</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">#document → &lt;html&gt;</div><div class="lz-nsub">The root. <code>&lt;html&gt;</code> has exactly two element children: <code>&lt;head&gt;</code> and <code>&lt;body&gt;</code> (siblings of each other).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">&lt;body&gt; → h1, p, img, ul</div><div class="lz-nsub">Four sibling elements, in exactly the order you wrote them (order in the tree = order in the code).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">&lt;p&gt; → #text, &lt;a&gt;, #text</div><div class="lz-nsub">Text and elements mixed: "Xem ", then the link, then the full stop.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">&lt;ul&gt; → li, li</div><div class="lz-nsub">Two siblings; each <code>&lt;li&gt;</code> has one text node as its child.</div></div></div>
</div>

<p><strong>A surprise: spaces and line breaks are nodes too.</strong> The mini parser above filtered them out to stay short. The real browser keeps them. Measured in Chrome (run <code>node 06-do-nut.mjs</code> — or type it yourself in the Console):</p>
<div class="out">ul viết xuống dòng, thụt lề → childNodes=5 children=2 | #text,li,#text,li,#text
ul viết liền một dòng      → childNodes=2 children=2 | li,li</div>
<p>Same two list items, but with indentation <code>childNodes</code> (all kinds of child nodes) is <strong>5</strong>: whitespace, <code>li</code>, whitespace, <code>li</code>, whitespace; <code>children</code> (element children only) stays <strong>2</strong>. This is where many students get stuck in Chapter 3 when JavaScript asks for "the first child" — use <code>children</code>, <code>firstElementChild</code>, <code>nextElementSibling</code> (see <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-dom">Lesson 3.3 — DOM: find, change, create elements</a>). To go deeper into the DOM and events: <a href="/courses/web-foundations/learn?lessonSlug=wf-4-5-dom-events">Web Foundations lesson 4.5</a>.</p>
<div class="callout ok"><strong>DOM ≠ source code.</strong> "View Source" shows the original HTML string the server sent; the <strong>Elements</strong> tab of DevTools shows the <em>live DOM tree</em> — already repaired by the parser and modified by JavaScript. The two can differ. Lesson 1.5 said so; in the "repairs" section you will see it with your own eyes.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "every line of code is one node".</strong> Wrong. Each <em>tag</em> is an element node, but whitespace between tags also creates text nodes (so <code>childNodes.length</code> is often larger than you expect), and the browser even adds nodes you never wrote (such as <code>&lt;tbody&gt;</code>). To know the truth, do not guess: open Elements and look.</p></div>

<h3>Block and inline: how elements line up</h3>
<p>Every element has a default way of taking up space when displayed, decided by the CSS property <code>display</code> (full CSS in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-css-basics">Lesson 2.1</a>; the box model is explained well in <a href="/courses/web-foundations/learn?lessonSlug=wf-3-2-box-model">Web Foundations lesson 3.2</a>). The two most important kinds:</p>
<table>
  <thead><tr><th></th><th>Block</th><th>Inline</th></tr></thead>
  <tbody>
    <tr><td><strong>Analogy</strong></td><td>A notice board: each one takes a whole row.</td><td>Words in a sentence: one after another, wrapping at the end of the line.</td></tr>
    <tr><td><strong>Width</strong></td><td>By default as wide as the parent allows</td><td>Only as wide as its content</td></tr>
    <tr><td><strong>Line breaks</strong></td><td>Always starts and ends its own line</td><td>No line break; sits in the same line as text</td></tr>
    <tr><td><strong>width / height</strong></td><td>Work</td><td><strong>Ignored</strong></td></tr>
    <tr><td><strong>Examples</strong></td><td><code>div, p, h1–h6, ul, ol, li, header, nav, main, article, section, aside, footer, form, table</code></td><td><code>span, a, strong, em, code, br, img</code> (img is inline but a "replaced element", so you can size it)</td></tr>
  </tbody>
</table>
<p>The third kind is <strong>inline-block</strong>: it sits in a row like inline but behaves like a block inside (you can set width/height). Remember: <code>display</code> is a CSS matter — you can change it. A <code>&lt;div&gt;</code> can become inline with just <code>display: inline</code>, but the <em>meaning</em> of the tag does not change.</p>
<pre><code class="language-css">.o { outline: 2px solid crimson; background: #ffe9e9; }
.to { width: 200px; height: 60px; }
.ib { display: inline-block; }
.dong { display: inline; }</code></pre>
<p>Block/inline also connects to the <strong>"who may contain whom" rule</strong>. HTML5 no longer sorts tags into "block/inline" but into <em>content categories</em>: <strong>flow</strong> (almost everything inside <code>body</code>) and <strong>phrasing</strong> (text and inline-style elements such as <code>span, strong, a</code>). In short: <code>&lt;p&gt;</code> may contain only phrasing content, so it may <em>not</em> contain <code>&lt;div&gt;</code>, <code>&lt;ul&gt;</code> or <code>&lt;h1&gt;</code>. But <code>&lt;a&gt;</code> is "transparent": it can wrap a whole block (such as a clickable <code>article</code>) as long as there is no other interactive element inside (another <code>&lt;a&gt;</code>, a button…). In the "repairs" section you will see how the browser handles <code>&lt;p&gt;&lt;div&gt;</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>&lt;br&gt;</code> or many empty <code>&lt;p&gt;</code> to "make space".</strong> Spacing is CSS's job (<code>margin</code>, <code>padding</code> — Lesson 2.1). <code>&lt;br&gt;</code> is only for a line break <em>inside content</em> (a poem, an address). Misuse makes screen readers announce meaningless empty paragraphs.</p></div>

<h3>The seven semantic regions of HTML5: which one, when</h3>
<p><strong>Semantic HTML</strong> means choosing tags by the <em>meaning</em> of the content, not by how it looks. A pile of <code>&lt;div&gt;</code> looks identical on screen, but to a machine it is "a heap of unlabeled boxes" (people jokingly call it <em>div soup</em>). <strong>Analogy:</strong> a station with signs "Entrance", "Ticket office", "Main hall" lets anyone find the way; a station where every sign says "Area" only works for people who already know it.</p>
<p>Who benefits? (1) Users of a <strong>screen reader</strong> — software that reads the page aloud — can jump straight to the main content or the menu thanks to <strong>landmarks</strong>. (2) Search engines can tell what the main content is. (3) Teammates open your code and understand the layout. (4) Your CSS/JS can select elements more easily. Lesson 1.8 covers accessibility in depth.</p>
<table>
  <thead><tr><th>Tag</th><th>Meaning</th><th>Use when</th><th>Do not use when</th><th>Accessibility landmark</th></tr></thead>
  <tbody>
    <tr><td><code>&lt;header&gt;</code></td><td>Introductory part of the page or of a block</td><td>Logo, page title, top menu; or the title + date of an <code>article</code></td><td>Do not confuse it with <code>&lt;head&gt;</code> (the hidden data part of the document)</td><td><em>banner</em> — only when it is the header of the whole page, not inside article/section/aside/main/nav</td></tr>
    <tr><td><code>&lt;nav&gt;</code></td><td>A <em>major</em> navigation block</td><td>Main menu, table of contents, pagination</td><td>No need to wrap every group of links (a few footer links usually do not need it)</td><td><em>navigation</em> — with several navs give each a different <code>aria-label</code></td></tr>
    <tr><td><code>&lt;main&gt;</code></td><td>The main content, unique to this page</td><td>Exactly once per page</td><td>Not inside header/footer/nav/article/aside; do not put the logo or site-wide menu in it</td><td><em>main</em></td></tr>
    <tr><td><code>&lt;article&gt;</code></td><td>A <strong>self-contained</strong> block that still makes sense elsewhere</td><td>Blog post, news item, comment, product card</td><td>Just grouping for looks (use <code>div</code>)</td><td><em>article</em></td></tr>
    <tr><td><code>&lt;section&gt;</code></td><td>A <strong>thematic group</strong>, usually with a heading</td><td>"About", "Latest posts", each chapter of a long page</td><td>A pure CSS wrapper with no theme — use <code>div</code></td><td><em>region</em> — only when it has a name (<code>aria-label</code>…)</td></tr>
    <tr><td><code>&lt;aside&gt;</code></td><td>Content <em>indirectly related</em></td><td>Sidebar, pull quote, "related posts", ads</td><td>Core content of the page (put it in <code>main</code>)</td><td><em>complementary</em></td></tr>
    <tr><td><code>&lt;footer&gt;</code></td><td>The closing part of the page or of a block</td><td>Copyright, contact, secondary links; or the author name at the end of an <code>article</code></td><td>—</td><td><em>contentinfo</em> — only when it is the footer of the whole page</td></tr>
  </tbody>
</table>
<p>The "landmark" column comes from the HTML-AAM specification (the mapping from HTML to the accessibility tree); that is why a <code>header</code> inside an <code>article</code> does not become the page "banner". Besides these seven there are <code>&lt;figure&gt;/&lt;figcaption&gt;</code> (an image with caption — Lesson 1.7), <code>&lt;time datetime="…"&gt;</code> (a date machines can read) and <code>&lt;address&gt;</code> (contact information for the author/page — not just any postal address).</p>
<p><strong>Meaning at the text level: how <code>&lt;strong&gt;</code> and <code>&lt;em&gt;</code> differ from <code>&lt;b&gt;</code> and <code>&lt;i&gt;</code>.</strong> The seven regions above are semantics for <em>blocks</em>; inside a sentence you can also pick tags by meaning. All four tags <em>look</em> alike (bold or italic), but only the first two carry <em>meaning</em>:</p>
<table>
  <thead><tr><th>Tag</th><th>Meaning</th><th>Default look</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td><code>&lt;strong&gt;</code></td><td><strong>Important</strong>, urgent, needs attention</td><td>Bold</td><td><code>Do &lt;strong&gt;not&lt;/strong&gt; switch off while updating</code></td></tr>
    <tr><td><code>&lt;em&gt;</code></td><td><em>Stress emphasis</em> — read aloud, the stress moves and the sentence changes meaning</td><td>Italic</td><td><code>I did &lt;em&gt;not&lt;/em&gt; say you were wrong</code></td></tr>
    <tr><td><code>&lt;b&gt;</code></td><td>Only <em>bold type</em>, adds no meaning (keywords, product names…)</td><td>Bold</td><td><code>&lt;b&gt;Note:&lt;/b&gt; …</code> when you merely want it to stand out</td></tr>
    <tr><td><code>&lt;i&gt;</code></td><td>Only <em>italic type</em>, adds no meaning (foreign terms, a character's thoughts…)</td><td>Italic</td><td><code>&lt;i lang="la"&gt;in vitro&lt;/i&gt;</code></td></tr>
  </tbody>
</table>
<p>The difference only shows for users who are not looking at the screen: screen readers and search engines may treat <code>strong</code>/<code>em</code> as places to stress, but not <code>b</code>/<code>i</code>. Rule of thumb: <strong>ask "why is this bold?"</strong> — if because the <em>content</em> is important, use <code>strong</code>; if only because of <em>typography</em>, use <code>b</code> (or better, CSS <code>font-weight</code>). Looks can always be changed with CSS; meaning cannot.</p>
<p><strong>Sample TE:</strong> "Which tag tells a screen reader that a warning is important?" Answer: <code>&lt;strong&gt;</code>. Trap: choosing <code>&lt;b&gt;</code> because "both are bold".</p>


<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">Is it the major navigation menu?</span><span class="lz-d">Yes → <code>&lt;nav&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Could you lift it out and it still reads fine?</span><span class="lz-d">Yes (post, comment, product card) → <code>&lt;article&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Is it a group on one theme, worth a heading?</span><span class="lz-d">Yes → <code>&lt;section&gt;</code> (with an h2…).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">Only indirectly related; the page is complete without it?</span><span class="lz-d">Yes → <code>&lt;aside&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 5</span><span class="lz-t">Just need a "box" for CSS?</span><span class="lz-d">→ <code>&lt;div&gt;</code> (or <code>&lt;span&gt;</code> if inline). There is nothing wrong with a div <em>in the right place</em>.</span></div>
</div>

<table>
  <thead><tr><th>Real situation</th><th>How to mark it up</th></tr></thead>
  <tbody>
    <tr><td>A school club's news page: the list of latest news</td><td><code>main › section (h2 "Latest news") › article × n</code></td></tr>
    <tr><td>The comments under a post</td><td><code>article › section (h2 "Comments") › article × n</code> (each comment is a self-contained article)</td></tr>
    <tr><td>A "Related posts" box on the right</td><td><code>aside</code> (outside the core content)</td></tr>
    <tr><td>The top bar with logo + menu on every page</td><td><code>body › header › nav</code></td></tr>
    <tr><td>A 3-column grid used only for styling</td><td><code>div</code> — adds no meaning</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — replacing every <code>&lt;div&gt;</code> with <code>&lt;section&gt;</code>.</strong> After learning the new tags many students turn <em>every</em> div into a section. That is "section soup". Ask again: does this block have a theme and deserve a heading? If not, keep <code>div</code>. Two other common mistakes: (1) two <code>&lt;main&gt;</code> elements on one page; (2) wrapping <code>&lt;nav&gt;</code> around every group of links, so screen readers announce "navigation" again and again.</p></div>
<div class="note-ct"><strong>Applied to the real web:</strong> cuongthai.com runs a Next.js (React) front end. JSX ends up as HTML anyway, so every rule in this lesson still applies: the page frame should have <code>header</code>, <code>main</code> and <code>footer</code>. <strong>React</strong> is a JavaScript library for building web interfaces (you will learn it later). With Next.js the server first sends ready-made HTML so the page shows quickly; then React "attaches" itself to that very tree to make it interactive — this attaching step is called <em>hydration</em>. When the DOM the browser builds from the server-sent HTML differs from the tree React expects to find, React reports a hydration warning; a common cause is invalid nesting such as <code>&lt;p&gt;</code> containing <code>&lt;div&gt;</code> — because the parser already restructured it (see the "repairs" section below). You will learn React in the <a href="/courses/react">React course</a> after this subject.</div>

<h3>Heading outline: the h1–h6 outline of a page</h3>
<p>There are six heading levels, <code>h1</code> to <code>h6</code>. <strong>Analogy:</strong> the table of contents of a book — <code>h1</code> is the book title, <code>h2</code> the chapters, <code>h3</code> the sections inside a chapter. This <strong>outline</strong> is what screen-reader users use to skim a page: they hear the list of headings and jump to the part they need, just as you glance at a table of contents.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">h1</span><span class="lz-v">The topic of the whole page — good practice is one h1 per page, different from <code>&lt;title&gt;</code> (the text on the browser tab).</span></div>
  <div class="lz-layer"><span class="lz-k">h2</span><span class="lz-v">The big parts of the page: "About", "Latest posts".</span></div>
  <div class="lz-layer"><span class="lz-k">h3</span><span class="lz-v">Sub-parts inside an h2 part: the title of each post.</span></div>
  <div class="lz-layer"><span class="lz-k">h4–h6</span><span class="lz-v">Further subdivisions; pages rarely need more than h4.</span></div>
</div>
<p><strong>Four rules for a clean outline.</strong> (1) Have one <code>h1</code> describing the page (the specification does not forbid several, but teaching material, the MOOC and many accessibility checkers recommend one). (2) <em>Do not skip levels going down</em>: after <code>h2</code> comes <code>h3</code>, not <code>h4</code>. Going up is free (at h4, opening a new section with h2 is fine). (3) Choose the level by <em>structure</em>, not font size — big or small is CSS's job. (4) Do not use headings to make text bold; use <code>&lt;strong&gt;</code> for emphasis.</p>
<p>One thing few people mention: the HTML specification once described an "outline algorithm" that let you nest an <code>h1</code> in each <code>section</code> and computed the level automatically. No browser ever implemented it, so it was removed from the specification. Practical conclusion: <strong>the heading level you write is the real level</strong>; no magic fixes it for you.</p>
<p>To check like a company would (automatically, no eyes needed), the file <code>04-kiem-cau-truc.mjs</code> reads two pages — the standard template and a deliberately broken one (<code>04-bai-sai-heading.html</code>) — and prints the semantic regions, the outline and warnings. Its core (it uses regular expressions for brevity; real tools such as axe or Lighthouse use a full parser):</p>
<pre><code class="language-javascript">  const heads = [...html.matchAll(/&lt;h([1-6])[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/h&#92;1&gt;/g)].map((m) =&gt; ({ cap: Number(m[1]), chu: m[2].replace(/&lt;[^&gt;]+&gt;/g, '').trim() }));
  console.log('Dàn ý heading:');
  for (const h of heads) console.log(&#96;&#36;{'  '.repeat(h.cap - 1)}h&#36;{h.cap} &#36;{h.chu || '(RỖNG)'}&#96;);

  const canhBao = [];
  const h1 = heads.filter((h) =&gt; h.cap === 1).length;
  if (h1 === 0) canhBao.push('không có &lt;h1&gt;');
  if (h1 &gt; 1) canhBao.push(&#96;có &#36;{h1} thẻ &lt;h1&gt; (nên có một h1 mô tả trang)&#96;);
  if (heads.length &amp;&amp; heads[0].cap !== 1) canhBao.push(&#96;heading đầu tiên là h&#36;{heads[0].cap}, không phải h1&#96;);
  heads.forEach((h, i) =&gt; {
    if (i &gt; 0 &amp;&amp; h.cap &gt; heads[i - 1].cap + 1) canhBao.push(&#96;nhảy cấp: h&#36;{heads[i - 1].cap} → h&#36;{h.cap} ("&#36;{h.chu}")&#96;);
    if (!h.chu) canhBao.push(&#96;heading h&#36;{h.cap} rỗng&#96;);
  });
  const main = (html.match(/&lt;main[&#92;s&gt;]/g) || []).length;
  if (main !== 1) canhBao.push(&#96;cần đúng 1 &lt;main&gt;, đang có &#36;{main}&#96;);
  if (!/&lt;nav[&#92;s&gt;]/.test(html) &amp;&amp; /class="menu"/.test(html)) canhBao.push('có "menu" dựng bằng div — nên dùng &lt;nav&gt;');
  console.log(canhBao.length ? 'Cảnh báo:&#92;n  - ' + canhBao.join('&#92;n  - ') : 'Cảnh báo: không có');</code></pre>
<div class="out">=== 01-trang-mau.html ===
Vùng: header=1 nav=1 main=1 article=2 section=2 aside=1 footer=1 div=0
Dàn ý heading:
h1 CLB Code Cà Phê
  h2 Giới thiệu
  h2 Bài viết mới
    h3 Workshop Git cho người mới
    h3 Ôn thi WED201c cùng nhau
  h2 Lịch sinh hoạt
Cảnh báo: không có

=== 04-bai-sai-heading.html ===
Vùng: header=0 nav=0 main=0 article=0 section=0 aside=0 footer=0 div=5
Dàn ý heading:
    h3 Menu
h1 Chào mừng
h1 Sự kiện tháng 12
  h2 Workshop Git
      h4 Địa điểm
  h2 (RỖNG)
Cảnh báo:
  - có 2 thẻ &lt;h1&gt; (nên có một h1 mô tả trang)
  - heading đầu tiên là h3, không phải h1
  - nhảy cấp: h2 → h4 ("Địa điểm")
  - heading h2 rỗng
  - cần đúng 1 &lt;main&gt;, đang có 0
  - có "menu" dựng bằng div — nên dùng &lt;nav&gt;</div>
<p>The broken page collects the classic errors: the first heading is h3, two h1s, a jump h2 → h4, an empty heading, no <code>main</code>, and a menu built from <code>div</code>. The template page is clean.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking <code>&lt;h3&gt;</code> because "the text is the size I like".</strong> A heading is structure, not a font style. Picking h4 just because it is smaller punches a hole in the outline, and exams ask exactly this. If you want smaller text on an h2, write CSS for h2.</p></div>

<h3>The standard page template: a skeleton for every project</h3>
<p>Combine the pieces above (plus the <code>head</code> part from Lesson 1.5: DOCTYPE, <code>lang</code>, charset, viewport, title) into the skeleton you will reuse on every page of the running project. Type it as <code>01-trang-mau.html</code> — the very page checked above:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLB Code Cà Phê — Trang chủ&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;h1&gt;CLB Code Cà Phê&lt;/h1&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;ul&gt;
        &lt;li&gt;&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="su-kien.html"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="lien-he.html"&gt;Liên hệ&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/header&gt;

  &lt;main&gt;
    &lt;section&gt;
      &lt;h2&gt;Giới thiệu&lt;/h2&gt;
      &lt;p&gt;Mỗi tối thứ Năm, chúng mình ngồi quán cà phê và cùng code đồ án.&lt;/p&gt;
    &lt;/section&gt;

    &lt;section&gt;
      &lt;h2&gt;Bài viết mới&lt;/h2&gt;
      &lt;article&gt;
        &lt;h3&gt;Workshop Git cho người mới&lt;/h3&gt;
        &lt;p&gt;Đăng ngày &lt;time datetime="2026-11-20"&gt;20/11/2026&lt;/time&gt;&lt;/p&gt;
        &lt;p&gt;Học commit, branch và merge qua một bài tập nhỏ.&lt;/p&gt;
      &lt;/article&gt;
      &lt;article&gt;
        &lt;h3&gt;Ôn thi WED201c cùng nhau&lt;/h3&gt;
        &lt;p&gt;Đăng ngày &lt;time datetime="2026-11-25"&gt;25/11/2026&lt;/time&gt;&lt;/p&gt;
        &lt;p&gt;Cùng luyện đề TE và dựng trang theo yêu cầu kiểu PE.&lt;/p&gt;
      &lt;/article&gt;
    &lt;/section&gt;

    &lt;aside&gt;
      &lt;h2&gt;Lịch sinh hoạt&lt;/h2&gt;
      &lt;p&gt;Thứ Năm hằng tuần, 19:00.&lt;/p&gt;
    &lt;/aside&gt;
  &lt;/main&gt;

  &lt;footer&gt;
    &lt;p&gt;© 2026 CLB Code Cà Phê&lt;/p&gt;
    &lt;address&gt;Liên hệ: &lt;a href="mailto:clb@example.com"&gt;clb@example.com&lt;/a&gt;&lt;/address&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">&lt;head&gt; — data about the page</div><div class="lz-nsub">Not shown on screen: UTF-8 charset, viewport for phones, title for the tab and search results.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">&lt;header&gt; + &lt;nav&gt; — top of the page</div><div class="lz-nsub">The h1 is the page name; the menu is a list of links (<code>ul › li › a</code>) because a menu is, in essence, a list.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">&lt;main&gt; — main content</div><div class="lz-nsub">Holds two <code>section</code>s (each with an h2) and one <code>aside</code>. Posts are <code>article</code>s with an h3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">&lt;footer&gt; — bottom of the page</div><div class="lz-nsub">Copyright and a contact <code>address</code>. Use the domain <code>example.com</code> for sample emails so you never mail a real person by accident.</div></div></div>
</div>
<p>A few things to notice: <code>&lt;time datetime="2026-11-20"&gt;</code> gives machines a standard date even though people read "20/11/2026"; every <code>section</code>/<code>article</code> has a heading; <code>lang="vi"</code> lets screen readers pronounce correctly. In the PE exam, start from this skeleton.</p>

<h3>The browser "repairs" nesting mistakes: you err, it silently changes the tree</h3>
<p>Unlike JavaScript (a syntax error shows <code>SyntaxError</code> and stops), HTML <strong>never reports a syntax error</strong>. The HTML specification defines a tree construction algorithm for <em>every</em> possible input, including invalid input; since every browser follows the same algorithm, the same broken code gives the same tree. The price: you get no warning, and the DOM may be <strong>different</strong> from what you imagined. The file <code>05-tu-sua.mjs</code> asks Chrome (headless) to build the DOM from eight broken snippets and prints the real tree. The manual equivalent: open DevTools → Console, type <code>document.body.innerHTML = '…broken code…'</code>, then type <code>document.body.innerHTML</code> to read it back.</p>
<pre><code class="language-javascript">const cases = [
  ['1. &lt;p&gt; chứa &lt;div&gt;', '&lt;p&gt;Xin chào&lt;div&gt;khối&lt;/div&gt;&lt;/p&gt;'],
  ['2. Thẻ định dạng đóng chéo', '&lt;b&gt;đậm&lt;i&gt;cả hai&lt;/b&gt;chỉ nghiêng&lt;/i&gt;'],
  ['3. Bảng thiếu tbody', '&lt;table&gt;&lt;tr&gt;&lt;td&gt;1&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;'],
  ['4. &lt;li&gt; không đóng', '&lt;ul&gt;&lt;li&gt;A&lt;li&gt;B&lt;/ul&gt;'],
  ['5. Hai liên kết lồng nhau', '&lt;a href="1"&gt;x&lt;a href="2"&gt;y&lt;/a&gt;&lt;/a&gt;'],
  ['6. Div viết kiểu tự đóng', '&lt;div/&gt;chữ&lt;span&gt;sau&lt;/span&gt;'],
  ['7. Quên đóng div', '&lt;div class="the"&gt;&lt;h2&gt;A&lt;/h2&gt;&lt;div class="the"&gt;&lt;h2&gt;B&lt;/h2&gt;&lt;/div&gt;'],
  ['8. Chữ hoa + thuộc tính trùng', '&lt;DIV CLASS="a" class="b"&gt;hoa&lt;/DIV&gt;'],
];</code></pre>
<div class="out">1. &lt;p&gt; chứa &lt;div&gt;
  bạn viết : &lt;p&gt;Xin chào&lt;div&gt;khối&lt;/div&gt;&lt;/p&gt;
  DOM thật : &lt;p&gt;Xin chào&lt;/p&gt;&lt;div&gt;khối&lt;/div&gt;&lt;p&gt;&lt;/p&gt;
2. Thẻ định dạng đóng chéo
  bạn viết : &lt;b&gt;đậm&lt;i&gt;cả hai&lt;/b&gt;chỉ nghiêng&lt;/i&gt;
  DOM thật : &lt;b&gt;đậm&lt;i&gt;cả hai&lt;/i&gt;&lt;/b&gt;&lt;i&gt;chỉ nghiêng&lt;/i&gt;
3. Bảng thiếu tbody
  bạn viết : &lt;table&gt;&lt;tr&gt;&lt;td&gt;1&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
  DOM thật : &lt;table&gt;&lt;tbody&gt;&lt;tr&gt;&lt;td&gt;1&lt;/td&gt;&lt;/tr&gt;&lt;/tbody&gt;&lt;/table&gt;
4. &lt;li&gt; không đóng
  bạn viết : &lt;ul&gt;&lt;li&gt;A&lt;li&gt;B&lt;/ul&gt;
  DOM thật : &lt;ul&gt;&lt;li&gt;A&lt;/li&gt;&lt;li&gt;B&lt;/li&gt;&lt;/ul&gt;
5. Hai liên kết lồng nhau
  bạn viết : &lt;a href="1"&gt;x&lt;a href="2"&gt;y&lt;/a&gt;&lt;/a&gt;
  DOM thật : &lt;a href="1"&gt;x&lt;/a&gt;&lt;a href="2"&gt;y&lt;/a&gt;
6. Div viết kiểu tự đóng
  bạn viết : &lt;div/&gt;chữ&lt;span&gt;sau&lt;/span&gt;
  DOM thật : &lt;div&gt;chữ&lt;span&gt;sau&lt;/span&gt;&lt;/div&gt;
7. Quên đóng div
  bạn viết : &lt;div class="the"&gt;&lt;h2&gt;A&lt;/h2&gt;&lt;div class="the"&gt;&lt;h2&gt;B&lt;/h2&gt;&lt;/div&gt;
  DOM thật : &lt;div class="the"&gt;&lt;h2&gt;A&lt;/h2&gt;&lt;div class="the"&gt;&lt;h2&gt;B&lt;/h2&gt;&lt;/div&gt;&lt;/div&gt;
8. Chữ hoa + thuộc tính trùng
  bạn viết : &lt;DIV CLASS="a" class="b"&gt;hoa&lt;/DIV&gt;
  DOM thật : &lt;div class="a"&gt;hoa&lt;/div&gt;</div>
<table>
  <thead><tr><th>Case</th><th>Why the browser does this</th></tr></thead>
  <tbody>
    <tr><td>1 — <code>&lt;p&gt;</code> containing <code>&lt;div&gt;</code></td><td>A <code>&lt;p&gt;</code> closes itself when a block element starts. The trailing <code>&lt;/p&gt;</code> now has no open <code>p</code> to close, so the browser creates an <em>empty</em> <code>&lt;p&gt;</code> to complete the pair. Result: the <code>div</code> is not inside the <code>p</code> as you thought, and CSS for <code>p</code> also hits an empty paragraph.</td></tr>
    <tr><td>2 — crossed <code>b</code>/<code>i</code></td><td>There is a dedicated algorithm for formatting tags: closing <code>b</code> first splits <code>i</code> in two and reopens it afterwards so the italic text stays italic. The last part, the plain italic text, sits outside <code>b</code>.</td></tr>
    <tr><td>3 — table without <code>tbody</code></td><td>The table model always has a body section, so <code>&lt;tbody&gt;</code> is added automatically. Lesson: the selector <code>table &gt; tr</code> never matches.</td></tr>
    <tr><td>4 — unclosed <code>li</code></td><td>HTML lets you omit <code>&lt;/li&gt;</code>; the next opening <code>li</code> ends the previous one. This is "valid" but better written in full for readability.</td></tr>
    <tr><td>5 — <code>a</code> inside <code>a</code></td><td>A link may not contain a link, so the first is closed when the second opens; the extra <code>&lt;/a&gt;</code> is dropped.</td></tr>
    <tr><td>6 — <code>&lt;div/&gt;</code></td><td>The <code>/</code> on a non-void element is ignored, so the <code>div</code> stays open and swallows what follows — exactly the consequence warned about at the start.</td></tr>
    <tr><td>7 — forgotten <code>&lt;/div&gt;</code></td><td>At the end of the file the browser closes every tag still open for you. You meant two sibling tags, but the second <code>div</code> is actually <em>inside</em> the first; the layout goes off with no message.</td></tr>
    <tr><td>8 — uppercase, duplicate attribute</td><td>Tag and attribute names are case-insensitive and lowercased; for a duplicate attribute the <em>first</em> one is kept.</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the page looks fine, so the HTML is right".</strong> Browsers hide errors so well that you only notice when CSS or JavaScript selects the wrong element. Good habits: (1) format your code (Prettier, or consistent indentation) so your eyes spot a missing tag; (2) always look at <strong>Elements</strong>, not just the source; (3) run the <strong>W3C Markup Validator</strong> (Lesson 1.8 teaches how to read its errors).</p></div>
<div class="callout danger"><strong>Attacker's corner — "mutation XSS" (mXSS).</strong> <em>XSS</em> (cross-site scripting) is when an attacker slips JavaScript into a page that other people then view, so the code runs in their browser (stealing a login session, for example). <code>innerHTML</code> is a DOM property that sets an element's content from an HTML string and makes the browser <em>parse</em> it — which is why it is a favorite route for XSS (the DOM API is covered in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">Lesson 3.7</a> and in Web Foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-4-5-dom-events">Lesson 4.5</a>). "Mutation" XSS is a sneakier variant. Many websites use a <em>sanitizer</em> to strip malicious code out of HTML that users submit. The sanitizer reads the string, checks it, and then the page assigns it to <code>innerHTML</code>, which means parsing <em>one more time</em>. Because the parser has "repair" rules like the ones above, a string that has gone through one more round of parsing can produce a different tree than the one that was checked — the malicious code "mutates" past the filter. Mario Heiderich and co-authors named and published this attack class (mXSS) at the ACM CCS conference in 2013. <strong>How to defend:</strong> if you only need to show text, use <code>textContent</code> instead of <code>innerHTML</code>; if you must allow HTML, use a well-known sanitizer library (such as DOMPurify), keep it updated, and never write your own filter with regex. Lesson for programmers: <em>what you check</em> must be <em>what the browser will build</em>.</div>

<h3>Step-by-step practice: see the tree, regions and outline on your own machine</h3>
<p>Setup: VS Code + Chrome (or Edge), a new folder <code>wed201c-bai1-6</code>, opened with Live Server as in Lesson 1.5 (same on Mac/Windows; open DevTools with <code>F12</code> or <code>Cmd+Option+I</code> on Mac).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Type <code>01-trang-mau.html</code>, open with Live Server</div><div class="lz-nsub">You see a "bare" page — a big h1, the menu as a bulleted list, two sections, one side box. No colour yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DevTools → Elements tab</div><div class="lz-nsub">Click the ▸ arrows to expand nodes. Hover the <code>&lt;main&gt;</code> line: the blue area on the page is its extent. Compare with the tree you drew.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Reveal the regions</div><div class="lz-nsub">Type <code>01-hien-khung.css</code>, add <code>&lt;link rel="stylesheet" href="01-hien-khung.css"&gt;</code> to the <code>head</code> (or open <code>01b-trang-mau-hien-khung.html</code>), press F5. Each region gets a coloured frame and a tag-name label.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">See the accessibility tree</div><div class="lz-nsub">In Elements select <code>&lt;nav&gt;</code>, then open the <strong>Accessibility</strong> pane in the right column (if you do not see it, click » for more panes). You see the role <em>navigation</em>; select <code>&lt;main&gt;</code> and see <em>main</em>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ask the tree in the Console</div><div class="lz-nsub">Type <code>document.body.children.length</code> → <strong>3</strong> (header, main, footer). <code>document.querySelectorAll('article').length</code> → <strong>2</strong>. <code>document.querySelector('main').children.length</code> → <strong>3</strong> (section, section, aside). Note: Live Server may inject its own <code>&lt;script&gt;</code> at the end of <code>body</code>, in which case <code>body</code> shows 4 children — open the file directly in the browser and you get exactly 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Block and inline with <code>03-block-inline.html</code></div><div class="lz-nsub">Open it, select an element and look at <strong>Computed</strong> → <code>display</code>. Item 3: the span with <code>width: 200px</code> does not change; item 4: it becomes a 200×60 box; item 5: two divs share one row.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Break it on purpose</div><div class="lz-nsub">Delete the first <code>&lt;/section&gt;</code> in <code>01-trang-mau.html</code>, save. In Elements the second <code>section</code> has "slipped" inside the first. Undo with <code>Ctrl/Cmd+Z</code>.</div></div></div>
</div>
<p>One more: open any page (for example this lesson page), go to the Console and type <code>[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h =&gt; h.tagName + ' ' + h.textContent.trim())</code> to print its heading outline. It works on any website for a quick check.</p>

<h3>🎯 What the exam asks</h3>
<p>This material sits in MOOC 1 – Module 2, and the <strong>TE</strong> (60 questions / 60 minutes) often asks about HTML tags. Eight sample situations (written by us, same style as the exam):</p>
<ol>
  <li><strong>TE 1 — Void elements.</strong> Which element has <em>no</em> closing tag: <code>&lt;p&gt;</code>, <code>&lt;div&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;span&gt;</code>?<br><strong>Answer:</strong> <code>&lt;img&gt;</code> (same group as <code>br, hr, meta, link, input</code>). <em>Trap:</em> choosing <code>p</code> because "a paragraph is short" — <code>p</code> has content, so it needs a closing tag.</li>
  <li><strong>TE 2 — DOM tree.</strong> For <code>&lt;p&gt;Hi&lt;div&gt;x&lt;/div&gt;&lt;/p&gt;</code>, what does the browser build?<br><strong>Answer:</strong> a <code>p</code> containing "Hi", then a <code>div</code> containing "x" — two <em>siblings</em>, then an extra empty <code>p</code>. Since <code>p</code> may not contain <code>div</code>, the <code>p</code> is closed early. <em>Trap:</em> choosing "div inside p".</li>
  <li><strong>TE 3 — Choosing a tag.</strong> A blog post could be copied to another site and still read fine. Which tag? And the "Related posts" block in the side column?<br><strong>Answer:</strong> <code>&lt;article&gt;</code>; the side column is <code>&lt;aside&gt;</code>. <em>Trap:</em> choosing <code>section</code> for both because "both are blocks".</li>
  <li><strong>TE 4 — Headings.</strong> A page has h1, h2, h4, h2 in that order. What is wrong and how do you fix it?<br><strong>Answer:</strong> a skipped level, h2 → h4. Change it to h3 (if it is a sub-part of the h2) — and if you want smaller text, use CSS. <em>Trap:</em> thinking "h4 is smaller, so it looks better".</li>
  <li><strong>TE 5 — Block/inline.</strong> You set <code>width: 200px</code> on a <code>&lt;span&gt;</code> and nothing changes. Why, and how do you fix it?<br><strong>Answer:</strong> <code>span</code> is inline, so width/height are ignored; use <code>display: inline-block</code> (or <code>block</code>). <em>Trap:</em> choosing "add <code>!important</code>".</li>
  <li><strong>TE 6 — Read the code, count the nodes.</strong> Given the code below (with line breaks and indentation). With <code>u = document.getElementById('u')</code>, what are <code>u.childNodes.length</code> and <code>u.children.length</code>?
<pre><code class="language-html">&lt;ul id="u"&gt;
  &lt;li&gt;Git&lt;/li&gt;
  &lt;li&gt;HTML&lt;/li&gt;
&lt;/ul&gt;</code></pre>
  A. 2 and 2 &nbsp; B. 5 and 2 &nbsp; C. 2 and 5 &nbsp; D. 5 and 5<br><strong>Answer: B</strong> — <code>childNodes</code> = 5, <code>children</code> = 2. <code>childNodes</code> counts every node: whitespace, <code>li</code>, whitespace, <code>li</code>, whitespace; <code>children</code> counts elements only (the two <code>li</code>). Written on one line, <code>&lt;ul id="u"&gt;&lt;li&gt;Git&lt;/li&gt;&lt;li&gt;HTML&lt;/li&gt;&lt;/ul&gt;</code>, both are 2 (measured in Chrome, in the DOM tree section). <em>Trap:</em> choosing A because you forgot that line breaks/indentation are text nodes too.</li>
  <li><strong>TE 7 — Meaning in text.</strong> The sentence "Do <em>not</em> switch off while updating" must tell a screen reader that this is an important warning. Which tag wraps the word "not"?<br><strong>Answer:</strong> <code>&lt;strong&gt;</code> (important); <code>&lt;em&gt;</code> is only for stress; <code>&lt;b&gt;</code>/<code>&lt;i&gt;</code> only change typography and add no meaning. <em>Trap:</em> choosing <code>b</code> because "it looks bold, that's enough".</li>
  <li><strong>TE 8 — Special characters.</strong> You want the page to show the text <code>&lt;p&gt;</code> to the reader (without creating an element). What do you write in the content?<br><strong>Answer:</strong> <code>&amp;lt;p&amp;gt;</code>. Writing <code>&lt;p&gt;</code> directly makes the parser create a new <code>p</code> element and the text disappears. <em>Trap:</em> choosing <code>&amp;nbsp;p&amp;nbsp;</code> or wrapping it in quotes, because quotes do not stop <code>&lt;</code> from opening a tag.</li>
</ol>
<p><strong>Common PE shape:</strong> build a page from a described layout (top with logo + menu, two posts, a side column, a footer). The 30-second checklist: complete <code>head</code> → <code>header › nav</code> → a single <code>main</code> → each post an <code>article</code> with a heading → <code>aside</code> → <code>footer</code> → one <code>h1</code>, no skipped levels → every <code>img</code> has <code>alt</code>. Practise at the <a href="/exam?course=WED201c">WED201c exam room</a>.</p>

<h3>How it is done at a company</h3>
<p>In a team project such as <a href="/academy/courses/software-development-project">SWP391</a>, or during an internship at FPT Software, HTML structure is something <em>code review</em> often points out: "this is div soup, switch to <code>nav</code>/<code>article</code>", "heading skips a level". A typical workflow: the team agrees on one layout skeleton (header, main, footer) from day one so all pages share a structure; accessibility is checked with <strong>Lighthouse</strong> (built into DevTools) or the <strong>axe</strong> extension; React projects add the <code>eslint-plugin-jsx-a11y</code> rules to catch problems while typing; and a feature that "looks right" is still verified in Elements, not just by appearance. Build the habit: write correctly structured HTML first, then CSS.</p>

<h3>What the interviewer will ask</h3>
<ol>
  <li><strong>“Why use semantic tags instead of all divs?”</strong><br><em>Short answer:</em> Semantic tags tell machines the meaning: screen readers jump by landmarks (nav, main…), search engines understand the main content, teammates read the code faster; the look does not change. A div is still fine when you only need a box for CSS.</li>
  <li><strong>“How does the DOM differ from the HTML source? What if you write <code>&lt;p&gt;&lt;div&gt;…</code>?”</strong><br><em>Short answer:</em> The source is the text the server sent; the DOM is an object tree in memory built by the parser, possibly repaired and with added nodes (like <code>tbody</code>). With a <code>p</code> containing a <code>div</code>, the <code>p</code> is closed early so the two become siblings.</li>
  <li><strong>“How does <code>article</code> differ from <code>section</code>?”</strong><br><em>Short answer:</em> <code>article</code> is self-contained and still meaningful elsewhere (post, comment). <code>section</code> is a thematic group inside something bigger and usually has a heading. They can nest in each other.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Copy <code>01-trang-mau.html</code> into the home page of the project topic you chose in Lesson 0.4: rename the club/shop/portfolio and keep the <code>header › nav</code>, <code>main</code>, <code>aside</code>, <code>footer</code> frame.</li>
  <li>On paper or a notes app, <strong>draw the DOM tree</strong> of the <code>&lt;main&gt;</code> part (elements only, ignore whitespace nodes), marking one parent–child pair and one sibling pair.</li>
  <li>Open the Console and type the heading-outline snippet above; fix the code so the outline has no skipped levels.</li>
  <li>Break the page on purpose as in step 7, and take Elements screenshots before/after to compare.</li>
</ol>
<p><strong>Done when:</strong> (1) the printed heading outline starts with H1 and has no pair that jumps more than one level; (2) <code>document.querySelectorAll('main').length</code> returns <strong>1</strong>; (3) you can point out in Elements the exact parent–child pair you drew.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">DOM (Document Object Model)</span><span class="v">The tree of nodes in memory that the browser builds from HTML; CSS and JS work with it.</span></div>
  <div class="kv"><span class="k">Node</span><span class="v">A point on the tree: an element, text, comment or the document.</span></div>
  <div class="kv"><span class="k">Void element</span><span class="v">An element with no content and no closing tag: img, br, hr, meta, link, input…</span></div>
  <div class="kv"><span class="k">Parent / Child / Sibling</span><span class="v">Relations between nodes: one level above, one level below, same parent.</span></div>
  <div class="kv"><span class="k">Block / Inline</span><span class="v">Two ways of taking space: a whole row, or flowing along inside a line.</span></div>
  <div class="kv"><span class="k">Semantic HTML</span><span class="v">Choosing tags by the meaning of the content: nav, main, article…</span></div>
  <div class="kv"><span class="k">Landmark</span><span class="v">A main region of the page that screen readers can jump to: banner, navigation, main…</span></div>
  <div class="kv"><span class="k">Heading outline</span><span class="v">The h1–h6 structure of the page, like a book's table of contents.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An element = opening tag + content + closing tag; attributes live only in the opening tag; void elements have no closing tag, and <code>&lt;div /&gt;</code> is not a self-closing tag.</li>
  <li>The DOM is a tree of nodes (parent, child, sibling); whitespace between tags is also a node, so <code>childNodes</code> differs from <code>children</code>.</li>
  <li>Block takes a whole row and accepts width/height; inline flows along and ignores width/height; <code>display</code> changes how it is shown, not what the tag means.</li>
  <li>Choose tags by meaning: nav, main (exactly one), article (self-contained), section (thematic + heading), aside, header, footer; everything else is div.</li>
  <li>One h1 per page, no skipped heading levels, choose the level by structure, not font size.</li>
  <li>Invalid HTML raises no error: the parser silently repairs the tree (p containing div, tbody added, forgotten closing tags…) — check Elements and the validator.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">MDN — Introduction to the DOM</span><span class="lc-sub">Read to see the DOM tree, node types and how JavaScript reaches them.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — HTML documentation</span><span class="lc-sub">Look up each element (nav, article, section…) with examples and content-model rules.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/sections.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Living Standard — Sections</span><span class="lc-sub">The official specification of body, article, section, nav, aside, headings, header, footer, address.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5 (MOOC 1)</span><span class="lc-sub">Module 2 of the Coursera course matches this lesson.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 1 · Bài 1.6 · MOOC 1 – Module 2 (buổi 2, CLO1)</span>
<h2>Cây DOM và HTML5 ngữ nghĩa: viết đúng cấu trúc để trình duyệt, máy tìm kiếm và người dùng đều hiểu</h2>
<p class="lead">Trình duyệt không "nhìn" trang của bạn như một bức ảnh. Nó đọc mã HTML, dựng thành một <strong>cây DOM</strong> (Document Object Model — mô hình đối tượng tài liệu) rồi mới vẽ ra màn hình. Học xong bài này bạn sẽ: gọi đúng tên từng phần của mã HTML, <strong>vẽ được cây DOM từ mã</strong>, chọn đúng giữa <code>header / nav / main / article / section / aside / footer</code>, giữ dàn ý <code>h1–h6</code> sạch, dựng một trang mẫu chuẩn, và biết trình duyệt âm thầm "sửa" mã sai của bạn ra sao.</p>
<p>Bài này ứng với <strong>MOOC 1 – Module 2 (buổi 2 trên FLM, CLO1)</strong> của chuyên đề Coursera "Web Design for Everybody": các phần "DOM", "HTML5 elements", "tags, syntax, semantics, templates". Ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html">bài 1.1</a> bạn đã thấy bộ xương trang; ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a> bạn biết trình duyệt "parse → DOM → render". Bài này mở nắp cái hộp DOM đó ra xem. Phần nền bạn đã gặp ở khoá Nền tảng Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-1-html-basics">bài 2.1 — HTML là gì: phần tử, thẻ, thuộc tính</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-2-3-semantic-html">bài 2.3 — HTML ngữ nghĩa</a>; ở đây mình đi sâu theo môn WED201c và theo dạng đề thi.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn viết HTML</span><span class="lz-d">Một chuỗi chữ: thẻ, thuộc tính, nội dung.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Parser đọc</span><span class="lz-d">Bộ phân tích (parser) đọc từng ký tự theo luật của đặc tả HTML, tự sửa chỗ sai.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cây DOM</span><span class="lz-d">Một cây các "nút" nằm trong bộ nhớ. CSS và JavaScript làm việc với cây này, không phải với chuỗi chữ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hiển thị + trợ năng</span><span class="lz-d">Cây được vẽ ra màn hình, và cũng được chuyển thành "cây trợ năng" cho trình đọc màn hình.</span></div>
</div>

<h3>Phần tử, thẻ, thuộc tính: ba từ hay bị nhầm</h3>
<p>Lấy một dòng mã: <code>&lt;a href="tin.html" class="nut"&gt;Xem tin&lt;/a&gt;</code>. Người mới hay gọi tất cả là "thẻ". Đề thi và tài liệu thì phân biệt rõ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tag (thẻ)</span><span class="v">Chỉ phần nằm trong dấu ngoặc nhọn: thẻ mở <code>&lt;a …&gt;</code> và thẻ đóng <code>&lt;/a&gt;</code>. Thẻ đóng có thêm dấu gạch chéo.</span></div>
  <div class="kv"><span class="k">Element (phần tử)</span><span class="v">Cả cụm: thẻ mở + nội dung + thẻ đóng. Ở ví dụ trên, phần tử là toàn bộ <code>&lt;a …&gt;Xem tin&lt;/a&gt;</code>.</span></div>
  <div class="kv"><span class="k">Attribute (thuộc tính)</span><span class="v">Thông tin thêm, chỉ viết trong thẻ mở, dạng <code>tên="giá trị"</code>: <code>href</code> và <code>class</code> là hai thuộc tính.</span></div>
  <div class="kv"><span class="k">Content (nội dung)</span><span class="v">Thứ nằm giữa thẻ mở và thẻ đóng: chữ, hoặc các phần tử con khác.</span></div>
</div>
<p><strong>Liên tưởng:</strong> phần tử giống một chiếc hộp có nắp. Thẻ mở và thẻ đóng là hai mép nắp, nội dung là đồ bên trong, thuộc tính là nhãn dán ngoài hộp ("dễ vỡ", "hàng của Cường").</p>
<pre><code class="language-html">&lt;a href="tin.html" class="nut"&gt;Xem tin&lt;/a&gt;
&lt;!--  ^ thẻ mở (2 thuộc tính)  ^ nội dung  ^ thẻ đóng --&gt;

&lt;img src="a.png" alt="Ảnh"&gt;    &lt;!-- phần tử rỗng: KHÔNG có thẻ đóng --&gt;
&lt;input type="text" required&gt;   &lt;!-- thuộc tính boolean: có mặt là bật --&gt;</code></pre>

<p><strong>Phần tử rỗng (void element).</strong> Có những phần tử <em>không bao giờ có nội dung</em> nên không có thẻ đóng: <code>img</code>, <code>br</code>, <code>hr</code>, <code>meta</code>, <code>link</code>, <code>input</code>, và vài cái nữa (<code>area, base, col, embed, source, track, wbr</code>). Bạn viết <code>&lt;img src="a.png" alt="Ảnh"&gt;</code> là đủ. Có thể thấy người ta viết <code>&lt;br /&gt;</code> hoặc <code>&lt;img … /&gt;</code> — dấu gạch chéo đó là thói quen từ thời XHTML (xem bài 1.5), HTML5 chấp nhận nhưng bỏ qua nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>&lt;div /&gt;</code> kiểu "tự đóng" như JSX.</strong> Quen React/JSX bạn sẽ muốn viết <code>&lt;div /&gt;</code>. Trong HTML thường, dấu <code>/</code> trên phần tử <em>không rỗng</em> bị bỏ qua: trình duyệt coi đó là thẻ mở <code>&lt;div&gt;</code> và thẻ chưa đóng sẽ "nuốt" mọi thứ phía sau (bạn sẽ thấy đúng trường hợp này ở phần "trình duyệt tự sửa"). Quy tắc nhớ: phần tử nào <em>không nằm trong danh sách phần tử rỗng</em> thì luôn viết thẻ đóng đầy đủ.</p></div>

<p><strong>Thuộc tính boolean (đúng/sai).</strong> Một số thuộc tính chỉ cần <em>có mặt</em> là bật: <code>disabled</code>, <code>checked</code>, <code>required</code>, <code>hidden</code>. Viết <code>&lt;input required&gt;</code> là đủ. Cẩn thận: <code>disabled="false"</code> vẫn là <strong>bật</strong>, vì chỉ cần thuộc tính tồn tại. Muốn tắt thì xoá hẳn thuộc tính. Thuộc tính trùng tên trong cùng một thẻ thì lấy cái <em>đầu tiên</em> (bạn sẽ thấy ở ca số 8 phía dưới). Giá trị nên luôn đặt trong ngoặc kép để khỏi vỡ khi có dấu cách.</p>
<p><strong>Lồng đúng (proper nesting).</strong> Phần tử nào mở sau thì phải đóng trước — như xếp hộp nhỏ vào hộp to rồi đóng nắp từ trong ra ngoài. <code>&lt;b&gt;&lt;i&gt;chữ&lt;/i&gt;&lt;/b&gt;</code> đúng; <code>&lt;b&gt;&lt;i&gt;chữ&lt;/b&gt;&lt;/i&gt;</code> sai (nắp đóng chéo). Cùng với đó, mỗi phần tử còn có luật <em>"ai được chứa ai"</em> (ví dụ <code>ul</code> chỉ chứa trực tiếp <code>li</code>) — phần block/inline ở dưới sẽ nói tiếp.</p>

<p><strong>Ký tự đặc biệt (character reference, hay entity).</strong> Trong HTML, <code>&lt;</code> báo "một thẻ bắt đầu" và <code>&amp;</code> báo "một ký tự đặc biệt bắt đầu". Vì thế nếu bạn gõ thẳng <code>&lt;p&gt;</code> vào <em>nội dung</em> để hiện chữ "&lt;p&gt;" cho người đọc, parser sẽ hiểu đó là thẻ thật: chữ biến mất và cây DOM có thêm một phần tử <code>p</code> ngoài ý muốn. Muốn hiện đúng ký tự, bạn viết dạng <code>&amp;tên;</code> (hoặc <code>&amp;#số;</code>):</p>
<table>
  <thead><tr><th>Bạn viết</th><th>Trình duyệt hiện</th><th>Dùng khi</th></tr></thead>
  <tbody>
    <tr><td><code>&amp;lt;</code></td><td>&lt;</td><td>Hiện dấu nhỏ hơn (<em>l</em>ess <em>t</em>han), nhất là khi bạn dạy/ghi mã HTML trong trang</td></tr>
    <tr><td><code>&amp;gt;</code></td><td>&gt;</td><td>Hiện dấu lớn hơn (<em>g</em>reater <em>t</em>han)</td></tr>
    <tr><td><code>&amp;amp;</code></td><td>&amp;</td><td>Hiện chính dấu &amp; (ví dụ "Q&amp;A", hay URL có <code>?a=1&amp;amp;b=2</code> trong thuộc tính)</td></tr>
    <tr><td><code>&amp;nbsp;</code></td><td>(dấu cách)</td><td>Dấu cách <em>không ngắt dòng</em> (<em>n</em>on-<em>b</em>reaking <em>sp</em>ace), ví dụ "10&amp;nbsp;km" không bị tách hai dòng. Đừng dùng nó để căn lề: dùng CSS</td></tr>
    <tr><td><code>&amp;copy;</code></td><td>&copy;</td><td>Ký hiệu bản quyền ở chân trang</td></tr>
  </tbody>
</table>
<pre><code class="language-html">&lt;!-- Mã bạn viết: --&gt;
&lt;p&gt;Thẻ &amp;lt;p&amp;gt; mở một đoạn văn. &amp;copy; 2026 Cường &amp;amp; nhóm&lt;/p&gt;
&lt;!-- Người đọc thấy: Thẻ &lt;p&gt; mở một đoạn văn. &copy; 2026 Cường &amp; nhóm --&gt;
&lt;!-- Cây DOM chỉ có MỘT phần tử p; "&lt;p&gt;" ở giữa chỉ là chữ trong nút văn bản. --&gt;</code></pre>
<p>Điểm mấu chốt: <code>&amp;lt;p&amp;gt;</code> <em>không</em> tạo phần tử, vì parser đổi nó thành chữ <code>&lt;p&gt;</code> trong một nút văn bản, rồi mới đưa vào cây. Đây cũng là lý do bài này (và mọi bài có ví dụ HTML) viết mã trong <code>&lt;pre&gt;</code> với <code>&amp;lt;</code> thay cho <code>&lt;</code>.</p>

<h3>Cây DOM: cha, con, anh em — và cách vẽ cây từ mã</h3>
<p>Bạn là dân lập trình nên đã quen hai thứ rất giống DOM: <strong>cây thư mục</strong> (thư mục chứa thư mục con và tệp) và <strong>JSON lồng nhau</strong> (object chứa object). DOM cũng vậy: một cái cây, gốc ở trên, nhánh xoè xuống. Mỗi điểm trên cây gọi là một <strong>node (nút)</strong>.</p>
<table>
  <thead><tr><th>Loại nút</th><th>Ví dụ</th><th>Ghi chú</th></tr></thead>
  <tbody>
    <tr><td><strong>Document (tài liệu)</strong></td><td><code>#document</code></td><td>Gốc của cả cây; con của nó là doctype và <code>&lt;html&gt;</code>.</td></tr>
    <tr><td><strong>Element (phần tử)</strong></td><td><code>&lt;p&gt;</code>, <code>&lt;a&gt;</code></td><td>Mỗi thẻ cho ra một nút phần tử.</td></tr>
    <tr><td><strong>Text (văn bản)</strong></td><td><code>#text "tại đây"</code></td><td>Chữ nằm giữa các thẻ — cũng là một nút riêng, <em>kể cả dấu cách và xuống dòng</em>.</td></tr>
    <tr><td><strong>Comment (ghi chú)</strong></td><td><code>&lt;!-- … --&gt;</code></td><td>Trình duyệt vẫn tạo nút nhưng không hiển thị.</td></tr>
  </tbody>
</table>
<p>Thuộc tính (như <code>href</code>) không phải con của phần tử; nó là "nhãn dán" gắn vào nút phần tử đó.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Parent (cha)</span><span class="v">Nút nằm ngay phía trên, chứa trực tiếp nó.</span></div>
  <div class="kv"><span class="k">Child (con)</span><span class="v">Nút nằm ngay phía dưới.</span></div>
  <div class="kv"><span class="k">Sibling (anh em)</span><span class="v">Các nút cùng cha.</span></div>
  <div class="kv"><span class="k">Ancestor (tổ tiên)</span><span class="v">Cha, ông, cụ… đi ngược lên tới gốc.</span></div>
  <div class="kv"><span class="k">Descendant (hậu duệ)</span><span class="v">Con, cháu, chắt… đi xuống mọi nhánh.</span></div>
  <div class="kv"><span class="k">Root (gốc)</span><span class="v">Gốc của phần tử là <code>&lt;html&gt;</code>; gốc của cả tài liệu là <code>#document</code>.</span></div>
</div>

<p><strong>Cách vẽ cây từ mã — ba luật.</strong> (1) Mỗi thẻ mở sinh một nút, đặt dưới nút đang "mở". (2) Gặp thẻ đóng thì quay lại lên cha. (3) Chữ giữa thẻ là nút text, con của phần tử chứa nó. Thử với tệp <code>02-cay-dom.html</code> (gõ lại vào VS Code, lưu cùng thư mục):</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;Cây DOM nhỏ&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Tin mới&lt;/h1&gt;
  &lt;!-- ghi chú: trình duyệt cũng tạo nút cho dòng này --&gt;
  &lt;p&gt;Xem &lt;a href="tin.html"&gt;tại đây&lt;/a&gt;.&lt;/p&gt;
  &lt;img src="a.png" alt="Ảnh minh hoạ"&gt;
  &lt;ul id="ds"&gt;
    &lt;li&gt;Git&lt;/li&gt;
    &lt;li&gt;HTML&lt;/li&gt;
  &lt;/ul&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Tệp <code>02-ve-cay.mjs</code> (có sẵn trong thư mục <code>chay/wed201c-d1-6-dom-ngu-nghia/</code>) là một bộ phân tích <em>mini</em> chỉ để học: nó dựng đúng cây bạn tự vẽ trên giấy. Chạy <code>node 02-ve-cay.mjs</code>:</p>
<div class="out">#document
├─ &lt;!DOCTYPE html&gt;
└─ &lt;html lang="vi"&gt;
   ├─ &lt;head&gt;
   │  ├─ &lt;meta charset="UTF-8"&gt;
   │  └─ &lt;title&gt;
   │     └─ #text "Cây DOM nhỏ"
   └─ &lt;body&gt;
      ├─ &lt;h1&gt;
      │  └─ #text "Tin mới"
      ├─ #comment "ghi chú: trình duyệt cũng tạo nút cho dòng này"
      ├─ &lt;p&gt;
      │  ├─ #text "Xem"
      │  ├─ &lt;a href="tin.html"&gt;
      │  │  └─ #text "tại đây"
      │  └─ #text "."
      ├─ &lt;img src="a.png" alt="Ảnh minh hoạ"&gt;
      └─ &lt;ul id="ds"&gt;
         ├─ &lt;li&gt;
         │  └─ #text "Git"
         └─ &lt;li&gt;
            └─ #text "HTML"
</div>
<p>Đọc kết quả: <code>&lt;a&gt;</code> có cha là <code>&lt;p&gt;</code>; nó <em>không có anh em là phần tử</em> nhưng có hai anh em là nút chữ ("Xem" và "."). Hai <code>&lt;li&gt;</code> là anh em của nhau, cùng cha <code>&lt;ul&gt;</code>. <code>&lt;img&gt;</code> không có con vì là phần tử rỗng.</p>
<div class="out">--- Quan hệ gia đình ---
&lt;a&gt;: cha = &lt;p&gt;; tổ tiên = &lt;p&gt; → &lt;body&gt; → &lt;html&gt;
   anh em (mọi loại nút) = #text "Xem" | #text "."
   anh em PHẦN TỬ liền trước = (không có); liền sau = (không có)
&lt;p&gt;: cha = &lt;body&gt;; tổ tiên = &lt;body&gt; → &lt;html&gt;
   anh em (mọi loại nút) = &lt;h1&gt; | #comment "ghi chú: trình duyệt cũng tạo nút cho dòng này" | &lt;img src="a.png" alt="Ảnh minh hoạ"&gt; | &lt;ul id="ds"&gt;
   anh em PHẦN TỬ liền trước = &lt;h1&gt;; liền sau = &lt;img&gt;
&lt;li&gt;: cha = &lt;ul&gt;; tổ tiên = &lt;ul&gt; → &lt;body&gt; → &lt;html&gt;
   anh em (mọi loại nút) = &lt;li&gt;
   anh em PHẦN TỬ liền trước = (không có); liền sau = &lt;li&gt;
con trực tiếp của &lt;body&gt;: &lt;h1&gt;, #comment, &lt;p&gt;, &lt;img&gt;, &lt;ul&gt;
&lt;ul&gt; có 2 con là phần tử; &lt;body&gt; có tất cả 7 phần tử hậu duệ</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">#document → &lt;html&gt;</div><div class="lz-nsub">Gốc cây. <code>&lt;html&gt;</code> có đúng hai con phần tử: <code>&lt;head&gt;</code> và <code>&lt;body&gt;</code> (anh em của nhau).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">&lt;body&gt; → h1, p, img, ul</div><div class="lz-nsub">Bốn phần tử anh em, xếp theo đúng thứ tự trong mã (thứ tự trên cây = thứ tự bạn viết).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">&lt;p&gt; → #text, &lt;a&gt;, #text</div><div class="lz-nsub">Chữ và phần tử trộn lẫn: "Xem ", rồi liên kết, rồi dấu chấm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">&lt;ul&gt; → li, li</div><div class="lz-nsub">Hai anh em; mỗi <code>&lt;li&gt;</code> lại có một nút chữ làm con.</div></div></div>
</div>

<p><strong>Điều bất ngờ: dấu cách và xuống dòng cũng là nút.</strong> Trong bộ phân tích mini ở trên mình đã lọc bỏ chúng cho gọn. Nhưng trình duyệt thật giữ chúng. Đo trong Chrome (chạy <code>node 06-do-nut.mjs</code> — hoặc tự gõ trong Console):</p>
<div class="out">ul viết xuống dòng, thụt lề → childNodes=5 children=2 | #text,li,#text,li,#text
ul viết liền một dòng      → childNodes=2 children=2 | li,li</div>
<p>Cùng hai mục <code>li</code>, nhưng viết thụt lề thì <code>childNodes</code> (mọi loại nút con) là <strong>5</strong>: chữ trắng, <code>li</code>, chữ trắng, <code>li</code>, chữ trắng; còn <code>children</code> (chỉ phần tử con) vẫn là <strong>2</strong>. Đây chính là chỗ nhiều bạn mắc kẹt khi sang chương 3 và dùng JavaScript lấy "phần tử đầu tiên" — hãy dùng <code>children</code>, <code>firstElementChild</code>, <code>nextElementSibling</code> (xem <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-dom">bài 3.3 — DOM: tìm, sửa, tạo phần tử</a>). Muốn học sâu hơn về DOM và sự kiện: <a href="/courses/web-foundations/learn?lessonSlug=wf-4-5-dom-events">Nền tảng Web bài 4.5</a>.</p>
<div class="callout ok"><strong>DOM ≠ mã nguồn.</strong> "Xem nguồn trang" (View Source) cho bạn chuỗi HTML gốc server gửi; tab <strong>Elements</strong> của DevTools cho bạn <em>cây DOM đang sống</em> — đã được parser sửa và JavaScript chỉnh. Hai bên có thể khác nhau. Bài 1.5 đã nói điều này; ở phần "tự sửa" bạn sẽ thấy tận mắt.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mỗi dòng mã là một nút".</strong> Sai. Mỗi <em>thẻ</em> là một nút phần tử, nhưng khoảng trắng giữa các thẻ cũng sinh nút chữ (nên <code>childNodes.length</code> hay lớn hơn bạn tưởng), và trình duyệt còn tự thêm nút bạn chưa từng viết (như <code>&lt;tbody&gt;</code>). Muốn biết sự thật: đừng đoán, mở Elements ra xem.</p></div>

<h3>Block và inline: phần tử xếp hàng thế nào</h3>
<p>Mỗi phần tử khi hiển thị có một kiểu "xếp chỗ" mặc định, quyết định bởi thuộc tính CSS <code>display</code> (CSS đầy đủ ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-css-basics">bài 2.1</a>; mô hình hộp giải thích kỹ ở <a href="/courses/web-foundations/learn?lessonSlug=wf-3-2-box-model">Nền tảng Web bài 3.2</a>). Hai kiểu quan trọng nhất:</p>
<table>
  <thead><tr><th></th><th>Block (khối)</th><th>Inline (nội tuyến)</th></tr></thead>
  <tbody>
    <tr><td><strong>Liên tưởng</strong></td><td>Một tấm bảng tin: mỗi tấm chiếm hết một hàng ngang.</td><td>Từng chữ trong câu: nối đuôi nhau, hết hàng thì xuống dòng.</td></tr>
    <tr><td><strong>Chiều ngang</strong></td><td>Mặc định rộng hết chỗ cha cho phép</td><td>Chỉ rộng vừa nội dung</td></tr>
    <tr><td><strong>Xuống dòng</strong></td><td>Luôn bắt đầu dòng mới và kết thúc dòng</td><td>Không xuống dòng; nằm chung hàng với chữ</td></tr>
    <tr><td><strong>width / height</strong></td><td>Có tác dụng</td><td>Bị <strong>bỏ qua</strong></td></tr>
    <tr><td><strong>Ví dụ</strong></td><td><code>div, p, h1–h6, ul, ol, li, header, nav, main, article, section, aside, footer, form, table</code></td><td><code>span, a, strong, em, code, br, img</code> (img là inline, nhưng là "phần tử thay thế" nên đặt được kích thước)</td></tr>
  </tbody>
</table>
<p>Kiểu thứ ba là <strong>inline-block</strong>: xếp ngang hàng như inline nhưng bên trong cư xử như block (đặt được width/height). Và ghi nhớ: <code>display</code> là chuyện CSS — bạn đổi được. Một <code>&lt;div&gt;</code> có thể thành inline chỉ bằng <code>display: inline</code>, nhưng <em>ý nghĩa</em> của thẻ không đổi.</p>
<pre><code class="language-css">.o { outline: 2px solid crimson; background: #ffe9e9; }
.to { width: 200px; height: 60px; }
.ib { display: inline-block; }
.dong { display: inline; }</code></pre>
<p>Block/inline còn liên quan đến <strong>luật "ai được chứa ai"</strong>. HTML5 không còn chia thẻ theo "block/inline" nữa mà chia theo <em>nhóm nội dung</em>: <strong>flow</strong> (nội dung luồng — hầu hết mọi thứ trong <code>body</code>) và <strong>phrasing</strong> (nội dung diễn đạt — chữ và các phần tử kiểu inline như <code>span, strong, a</code>). Đại ý: <code>&lt;p&gt;</code> chỉ được chứa phrasing, nên <em>không</em> được chứa <code>&lt;div&gt;</code>, <code>&lt;ul&gt;</code>, <code>&lt;h1&gt;</code>. Còn <code>&lt;a&gt;</code> thì được "trong suốt": nó có thể bọc cả khối (như cả một thẻ <code>article</code> bấm được) miễn bên trong không có phần tử tương tác khác (một <code>&lt;a&gt;</code> khác, nút…). Ở phần "tự sửa" bạn sẽ thấy trình duyệt xử lý <code>&lt;p&gt;&lt;div&gt;</code> ra sao.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>&lt;br&gt;</code> hoặc nhiều <code>&lt;p&gt;</code> trống để "tạo khoảng cách".</strong> Khoảng cách là việc của CSS (<code>margin</code>, <code>padding</code> — bài 2.1). <code>&lt;br&gt;</code> chỉ để xuống dòng <em>trong nội dung</em> (như thơ, địa chỉ). Dùng sai thì trình đọc màn hình đọc ra những đoạn trống vô nghĩa.</p></div>

<h3>Bảy vùng ngữ nghĩa của HTML5: khi nào dùng cái nào</h3>
<p><strong>Semantic HTML (HTML ngữ nghĩa)</strong> nghĩa là chọn thẻ theo <em>ý nghĩa</em> của nội dung, không theo hình dáng. Một mớ <code>&lt;div&gt;</code> trông giống hệt trên màn hình, nhưng với máy thì nó là "một đống hộp không nhãn" (người ta gọi vui là <em>div soup</em> — canh div). <strong>Liên tưởng:</strong> nhà ga có biển "Cổng vào", "Quầy vé", "Sảnh chính" thì ai cũng tìm được đường; nhà ga mà toàn biển "Khu vực" thì chỉ người quen mới đi được.</p>
<p>Ai hưởng lợi? (1) Người dùng <strong>trình đọc màn hình (screen reader)</strong> — phần mềm đọc trang thành tiếng — có thể nhảy thẳng tới nội dung chính hoặc menu nhờ các "mốc" (<strong>landmark</strong>). (2) Máy tìm kiếm hiểu đâu là nội dung chính của trang. (3) Đồng đội đọc mã mở ra là hiểu bố cục. (4) CSS/JS của bạn chọn phần tử dễ hơn. Bài 1.8 sẽ nói kỹ về trợ năng.</p>
<table>
  <thead><tr><th>Thẻ</th><th>Ý nghĩa</th><th>Dùng khi</th><th>Đừng dùng khi</th><th>Mốc trợ năng</th></tr></thead>
  <tbody>
    <tr><td><code>&lt;header&gt;</code></td><td>Phần mở đầu (giới thiệu) của trang hoặc của một khối</td><td>Logo, tiêu đề trang, menu đầu trang; hoặc tiêu đề + ngày đăng của một <code>article</code></td><td>Đừng nhầm với <code>&lt;head&gt;</code> (phần dữ liệu ẩn của tài liệu)</td><td><em>banner</em> — chỉ khi là header của cả trang, không nằm trong article/section/aside/main/nav</td></tr>
    <tr><td><code>&lt;nav&gt;</code></td><td>Khối điều hướng <em>chính</em></td><td>Menu chính, mục lục, phân trang</td><td>Không cần bọc mọi nhóm liên kết (vài link ở chân trang thường không cần)</td><td><em>navigation</em> — nhiều nav thì đặt <code>aria-label</code> khác nhau</td></tr>
    <tr><td><code>&lt;main&gt;</code></td><td>Nội dung chính, riêng của trang này</td><td>Đúng một lần mỗi trang</td><td>Không đặt trong header/footer/nav/article/aside; không lặp menu, logo của mọi trang</td><td><em>main</em></td></tr>
    <tr><td><code>&lt;article&gt;</code></td><td>Khối <strong>tự đứng được</strong>, đem sang chỗ khác vẫn có nghĩa</td><td>Bài blog, tin, bình luận, thẻ sản phẩm</td><td>Chỉ để gom cho đẹp (dùng <code>div</code>)</td><td><em>article</em></td></tr>
    <tr><td><code>&lt;section&gt;</code></td><td>Một <strong>nhóm theo chủ đề</strong>, thường có heading</td><td>"Giới thiệu", "Bài viết mới", từng chương của trang dài</td><td>Chỉ để tạo khung CSS không có chủ đề — dùng <code>div</code></td><td><em>region</em> — chỉ khi có tên (<code>aria-label</code>…)</td></tr>
    <tr><td><code>&lt;aside&gt;</code></td><td>Nội dung <em>liên quan gián tiếp</em></td><td>Cột bên, ô trích dẫn, "bài liên quan", quảng cáo</td><td>Nội dung cốt lõi của trang (đưa vào <code>main</code>)</td><td><em>complementary</em></td></tr>
    <tr><td><code>&lt;footer&gt;</code></td><td>Phần kết của trang hoặc của một khối</td><td>Bản quyền, liên hệ, liên kết phụ; hoặc tên tác giả cuối <code>article</code></td><td>—</td><td><em>contentinfo</em> — chỉ khi là footer của cả trang</td></tr>
  </tbody>
</table>
<p>Cột "Mốc trợ năng" lấy từ đặc tả HTML-AAM (ánh xạ HTML sang cây trợ năng); chính vì thế <code>header</code> trong <code>article</code> không thành "banner" của cả trang. Ngoài bảy thẻ này còn <code>&lt;figure&gt;/&lt;figcaption&gt;</code> (ảnh kèm chú thích — bài 1.7), <code>&lt;time datetime="…"&gt;</code> (ngày giờ máy đọc được) và <code>&lt;address&gt;</code> (thông tin liên hệ của tác giả/trang — không phải mọi địa chỉ bưu điện).</p>
<p><strong>Ngữ nghĩa ở cấp chữ: <code>&lt;strong&gt;</code>, <code>&lt;em&gt;</code> khác <code>&lt;b&gt;</code>, <code>&lt;i&gt;</code> thế nào.</strong> Bảy vùng ở trên là ngữ nghĩa của <em>khối</em>; trong một câu cũng có thẻ chọn theo nghĩa. Cả bốn thẻ đều đang <em>trông</em> giống nhau (đậm hoặc nghiêng), nhưng chỉ hai thẻ đầu mang <em>ý nghĩa</em>:</p>
<table>
  <thead><tr><th>Thẻ</th><th>Nghĩa</th><th>Mặc định trông</th><th>Ví dụ</th></tr></thead>
  <tbody>
    <tr><td><code>&lt;strong&gt;</code></td><td><strong>Quan trọng</strong>, khẩn cấp, cần chú ý</td><td>Đậm</td><td><code>&lt;strong&gt;Không&lt;/strong&gt; được tắt máy khi đang cập nhật</code></td></tr>
    <tr><td><code>&lt;em&gt;</code></td><td><em>Nhấn giọng</em> — đọc to lên thì đổi trọng âm, đổi nghĩa câu</td><td>Nghiêng</td><td><code>Tôi &lt;em&gt;không&lt;/em&gt; nói anh sai</code></td></tr>
    <tr><td><code>&lt;b&gt;</code></td><td>Chỉ <em>in đậm</em>, không thêm ý nghĩa (từ khoá, tên sản phẩm…)</td><td>Đậm</td><td><code>&lt;b&gt;Lưu ý:&lt;/b&gt; …</code> khi chỉ muốn nổi chữ</td></tr>
    <tr><td><code>&lt;i&gt;</code></td><td>Chỉ <em>in nghiêng</em>, không thêm ý nghĩa (thuật ngữ nước ngoài, suy nghĩ nhân vật…)</td><td>Nghiêng</td><td><code>&lt;i lang="la"&gt;in vitro&lt;/i&gt;</code></td></tr>
  </tbody>
</table>
<p>Khác biệt chỉ lộ ra ở người dùng không nhìn màn hình: trình đọc màn hình và máy tìm kiếm có thể coi <code>strong</code>/<code>em</code> là chỗ cần nhấn, còn <code>b</code>/<code>i</code> thì không. Quy tắc nhớ: <strong>hỏi "vì sao nó đậm?"</strong> — nếu vì <em>nội dung</em> quan trọng thì dùng <code>strong</code>; nếu chỉ vì <em>kiểu chữ</em> thì dùng <code>b</code> (hoặc tốt hơn là CSS <code>font-weight</code>). Hình dạng luôn chỉnh được bằng CSS, nghĩa thì không.</p>
<p><strong>TE mẫu:</strong> "Thẻ nào cho trình đọc màn hình biết một cảnh báo là quan trọng?" Đáp án: <code>&lt;strong&gt;</code>. Bẫy: chọn <code>&lt;b&gt;</code> vì "cùng in đậm".</p>


<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Là menu điều hướng chính?</span><span class="lz-d">Có → <code>&lt;nav&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Tách ra đem nơi khác vẫn đọc hiểu?</span><span class="lz-d">Có (bài viết, bình luận, thẻ sản phẩm) → <code>&lt;article&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Là nhóm cùng chủ đề, đáng có heading?</span><span class="lz-d">Có → <code>&lt;section&gt;</code> (kèm h2…).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Chỉ liên quan gián tiếp, bỏ đi vẫn đủ nghĩa?</span><span class="lz-d">Có → <code>&lt;aside&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 5</span><span class="lz-t">Chỉ cần "cái hộp" để CSS?</span><span class="lz-d">→ <code>&lt;div&gt;</code> (hoặc <code>&lt;span&gt;</code> nếu inline). Không có gì xấu khi dùng div <em>đúng chỗ</em>.</span></div>
</div>

<table>
  <thead><tr><th>Tình huống thật</th><th>Cách đánh dấu</th></tr></thead>
  <tbody>
    <tr><td>Trang tin của một CLB ở trường: danh sách tin mới</td><td><code>main › section (h2 "Tin mới") › article × n</code></td></tr>
    <tr><td>Phần bình luận dưới một bài</td><td><code>article › section (h2 "Bình luận") › article × n</code> (mỗi bình luận là một article tự đứng được)</td></tr>
    <tr><td>Hộp "Bài liên quan" bên phải</td><td><code>aside</code> (ngoài nội dung cốt lõi)</td></tr>
    <tr><td>Thanh logo + menu trên cùng mọi trang</td><td><code>body › header › nav</code></td></tr>
    <tr><td>Một cái lưới 3 cột chỉ để CSS cho đẹp</td><td><code>div</code> — không có nghĩa gì thêm</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thay <code>&lt;div&gt;</code> bằng <code>&lt;section&gt;</code> tràn lan.</strong> Học xong thẻ mới, nhiều bạn đổi <em>mọi</em> div thành section. Thế là "section soup". Hỏi lại: khối này có chủ đề và đáng có heading không? Không thì để <code>div</code>. Hai lỗi khác hay gặp: (1) có hai <code>&lt;main&gt;</code> trong cùng trang; (2) bọc <code>&lt;nav&gt;</code> quanh mọi nhóm liên kết, làm trình đọc màn hình đọc đi đọc lại "điều hướng".</p></div>
<div class="note-ct"><strong>Áp vào web thật:</strong> cuongthai.com chạy giao diện Next.js (React). JSX cuối cùng vẫn ra HTML, nên mọi luật trong bài này vẫn áp dụng: khung trang nên có <code>header</code>, <code>main</code>, <code>footer</code>. <strong>React</strong> là thư viện JavaScript để dựng giao diện web (bạn sẽ học sau). Với Next.js, server gửi sẵn HTML để trang hiện nhanh, rồi React "gắn" lại vào đúng cái cây đó để trang tương tác được — bước gắn này gọi là <em>hydration</em>. Nếu cây DOM trình duyệt dựng từ HTML do server gửi khác với cây React mong đợi, React cảnh báo lỗi hydration; nguyên nhân hay gặp là lồng thẻ sai như <code>&lt;p&gt;</code> chứa <code>&lt;div&gt;</code> — vì parser đã tự sửa cấu trúc đi (xem phần "tự sửa" bên dưới). Học React ở <a href="/courses/react">khoá React</a> sau môn này.</div>

<h3>Heading outline: dàn ý h1–h6 của trang</h3>
<p>Có sáu cấp tiêu đề <code>h1</code> đến <code>h6</code> (heading = tiêu đề). <strong>Liên tưởng:</strong> mục lục một cuốn sách — <code>h1</code> là tên sách, <code>h2</code> là các chương, <code>h3</code> là các mục trong chương. Dàn ý này (<strong>outline</strong>) là cái người dùng trình đọc màn hình hay dùng để lướt trang: họ nghe danh sách tiêu đề rồi nhảy tới đoạn cần đọc, y như bạn liếc mục lục.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">h1</span><span class="lz-v">Chủ đề của cả trang — thực hành chuẩn là mỗi trang một h1, khác với <code>&lt;title&gt;</code> (chữ trên tab trình duyệt).</span></div>
  <div class="lz-layer"><span class="lz-k">h2</span><span class="lz-v">Các phần lớn của trang: "Giới thiệu", "Bài viết mới".</span></div>
  <div class="lz-layer"><span class="lz-k">h3</span><span class="lz-v">Mục con trong một phần h2: tiêu đề từng bài viết.</span></div>
  <div class="lz-layer"><span class="lz-k">h4–h6</span><span class="lz-v">Chia nhỏ hơn nữa; trang thường ít khi cần quá h4.</span></div>
</div>
<p><strong>Bốn luật giữ dàn ý sạch.</strong> (1) Có một <code>h1</code> mô tả trang (đặc tả không cấm nhiều h1, nhưng bài dạy, MOOC và nhiều công cụ kiểm trợ năng đều khuyên một). (2) <em>Không nhảy cấp khi đi xuống</em>: sau <code>h2</code> là <code>h3</code>, không phải <code>h4</code>. Đi lên thì thoải mái (đang ở h4, mở mục mới bằng h2 là đúng). (3) Chọn cấp theo <em>cấu trúc</em>, không theo cỡ chữ — to nhỏ là việc của CSS. (4) Đừng dùng heading để in đậm đoạn chữ; muốn nhấn mạnh dùng <code>&lt;strong&gt;</code>.</p>
<p>Một điều ít người nói: đặc tả HTML từng mô tả một "thuật toán dàn ý" cho phép lồng <code>h1</code> trong từng <code>section</code> rồi tự tính cấp. Không trình duyệt nào cài đặt nó, nên nó đã được gỡ khỏi đặc tả. Kết luận thực tế: <strong>cấp heading bạn viết chính là cấp thật</strong>, không có phép màu nào sửa hộ.</p>
<p>Để kiểm như ở công ty (tự động, không cần mắt), tệp <code>04-kiem-cau-truc.mjs</code> đọc hai trang — trang mẫu chuẩn và một trang cố tình sai (<code>04-bai-sai-heading.html</code>) — rồi in vùng ngữ nghĩa, dàn ý và cảnh báo. Lõi của nó (dùng biểu thức chính quy cho gọn; công cụ thật như axe hay Lighthouse dùng bộ phân tích đầy đủ):</p>
<pre><code class="language-javascript">  const heads = [...html.matchAll(/&lt;h([1-6])[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/h&#92;1&gt;/g)].map((m) =&gt; ({ cap: Number(m[1]), chu: m[2].replace(/&lt;[^&gt;]+&gt;/g, '').trim() }));
  console.log('Dàn ý heading:');
  for (const h of heads) console.log(&#96;&#36;{'  '.repeat(h.cap - 1)}h&#36;{h.cap} &#36;{h.chu || '(RỖNG)'}&#96;);

  const canhBao = [];
  const h1 = heads.filter((h) =&gt; h.cap === 1).length;
  if (h1 === 0) canhBao.push('không có &lt;h1&gt;');
  if (h1 &gt; 1) canhBao.push(&#96;có &#36;{h1} thẻ &lt;h1&gt; (nên có một h1 mô tả trang)&#96;);
  if (heads.length &amp;&amp; heads[0].cap !== 1) canhBao.push(&#96;heading đầu tiên là h&#36;{heads[0].cap}, không phải h1&#96;);
  heads.forEach((h, i) =&gt; {
    if (i &gt; 0 &amp;&amp; h.cap &gt; heads[i - 1].cap + 1) canhBao.push(&#96;nhảy cấp: h&#36;{heads[i - 1].cap} → h&#36;{h.cap} ("&#36;{h.chu}")&#96;);
    if (!h.chu) canhBao.push(&#96;heading h&#36;{h.cap} rỗng&#96;);
  });
  const main = (html.match(/&lt;main[&#92;s&gt;]/g) || []).length;
  if (main !== 1) canhBao.push(&#96;cần đúng 1 &lt;main&gt;, đang có &#36;{main}&#96;);
  if (!/&lt;nav[&#92;s&gt;]/.test(html) &amp;&amp; /class="menu"/.test(html)) canhBao.push('có "menu" dựng bằng div — nên dùng &lt;nav&gt;');
  console.log(canhBao.length ? 'Cảnh báo:&#92;n  - ' + canhBao.join('&#92;n  - ') : 'Cảnh báo: không có');</code></pre>
<div class="out">=== 01-trang-mau.html ===
Vùng: header=1 nav=1 main=1 article=2 section=2 aside=1 footer=1 div=0
Dàn ý heading:
h1 CLB Code Cà Phê
  h2 Giới thiệu
  h2 Bài viết mới
    h3 Workshop Git cho người mới
    h3 Ôn thi WED201c cùng nhau
  h2 Lịch sinh hoạt
Cảnh báo: không có

=== 04-bai-sai-heading.html ===
Vùng: header=0 nav=0 main=0 article=0 section=0 aside=0 footer=0 div=5
Dàn ý heading:
    h3 Menu
h1 Chào mừng
h1 Sự kiện tháng 12
  h2 Workshop Git
      h4 Địa điểm
  h2 (RỖNG)
Cảnh báo:
  - có 2 thẻ &lt;h1&gt; (nên có một h1 mô tả trang)
  - heading đầu tiên là h3, không phải h1
  - nhảy cấp: h2 → h4 ("Địa điểm")
  - heading h2 rỗng
  - cần đúng 1 &lt;main&gt;, đang có 0
  - có "menu" dựng bằng div — nên dùng &lt;nav&gt;</div>
<p>Trang sai gom đủ lỗi kinh điển: heading đầu tiên là h3, hai h1, nhảy h2 → h4, heading rỗng, không có <code>main</code> và menu dựng bằng <code>div</code>. Trang mẫu thì sạch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn <code>&lt;h3&gt;</code> vì "chữ nhỏ vừa ý".</strong> Heading là cấu trúc chứ không phải kiểu chữ. Chọn h4 chỉ vì nó nhỏ khiến dàn ý thủng lỗ, và đề thi hay hỏi đúng chỗ này. Cần chữ nhỏ ở h2 thì viết CSS cho h2.</p></div>

<h3>Template trang chuẩn: bộ khung dùng cho mọi dự án</h3>
<p>Ghép các mảnh trên (cộng với phần <code>head</code> của bài 1.5: DOCTYPE, <code>lang</code>, charset, viewport, title) thành khung bạn dùng cho mọi trang trong dự án xuyên suốt. Gõ lại thành <code>01-trang-mau.html</code> — chính là trang được kiểm ở trên:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLB Code Cà Phê — Trang chủ&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;h1&gt;CLB Code Cà Phê&lt;/h1&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;ul&gt;
        &lt;li&gt;&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="su-kien.html"&gt;Sự kiện&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="lien-he.html"&gt;Liên hệ&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/header&gt;

  &lt;main&gt;
    &lt;section&gt;
      &lt;h2&gt;Giới thiệu&lt;/h2&gt;
      &lt;p&gt;Mỗi tối thứ Năm, chúng mình ngồi quán cà phê và cùng code đồ án.&lt;/p&gt;
    &lt;/section&gt;

    &lt;section&gt;
      &lt;h2&gt;Bài viết mới&lt;/h2&gt;
      &lt;article&gt;
        &lt;h3&gt;Workshop Git cho người mới&lt;/h3&gt;
        &lt;p&gt;Đăng ngày &lt;time datetime="2026-11-20"&gt;20/11/2026&lt;/time&gt;&lt;/p&gt;
        &lt;p&gt;Học commit, branch và merge qua một bài tập nhỏ.&lt;/p&gt;
      &lt;/article&gt;
      &lt;article&gt;
        &lt;h3&gt;Ôn thi WED201c cùng nhau&lt;/h3&gt;
        &lt;p&gt;Đăng ngày &lt;time datetime="2026-11-25"&gt;25/11/2026&lt;/time&gt;&lt;/p&gt;
        &lt;p&gt;Cùng luyện đề TE và dựng trang theo yêu cầu kiểu PE.&lt;/p&gt;
      &lt;/article&gt;
    &lt;/section&gt;

    &lt;aside&gt;
      &lt;h2&gt;Lịch sinh hoạt&lt;/h2&gt;
      &lt;p&gt;Thứ Năm hằng tuần, 19:00.&lt;/p&gt;
    &lt;/aside&gt;
  &lt;/main&gt;

  &lt;footer&gt;
    &lt;p&gt;© 2026 CLB Code Cà Phê&lt;/p&gt;
    &lt;address&gt;Liên hệ: &lt;a href="mailto:clb@example.com"&gt;clb@example.com&lt;/a&gt;&lt;/address&gt;
  &lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">&lt;head&gt; — dữ liệu về trang</div><div class="lz-nsub">Không hiện ra màn hình: charset UTF-8, viewport cho điện thoại, title cho tab và kết quả tìm kiếm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">&lt;header&gt; + &lt;nav&gt; — đầu trang</div><div class="lz-nsub">h1 là tên trang; menu là danh sách liên kết (<code>ul › li › a</code>) vì menu về bản chất là một danh sách.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">&lt;main&gt; — nội dung chính</div><div class="lz-nsub">Chứa hai <code>section</code> (mỗi cái có h2) và một <code>aside</code>. Bài viết là <code>article</code> có h3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">&lt;footer&gt; — chân trang</div><div class="lz-nsub">Bản quyền và <code>address</code> liên hệ. Dùng tên miền <code>example.com</code> cho thư mẫu để khỏi gửi nhầm cho người thật.</div></div></div>
</div>
<p>Vài điểm đáng chú ý: <code>&lt;time datetime="2026-11-20"&gt;</code> cho máy đọc ngày theo dạng chuẩn dù người đọc thấy "20/11/2026"; mọi <code>section</code>/<code>article</code> đều có heading; <code>lang="vi"</code> để trình đọc màn hình đọc đúng giọng. Khi làm đề PE, hãy bắt đầu bằng khung này.</p>

<h3>Trình duyệt tự "sửa" lỗi lồng thẻ: bạn sai, nó lặng lẽ đổi cây</h3>
<p>Khác với JavaScript (sai cú pháp là báo <code>SyntaxError</code> và dừng), HTML <strong>không bao giờ báo lỗi cú pháp</strong>. Đặc tả HTML quy định một thuật toán xây cây (tree construction) cho <em>mọi</em> chuỗi đầu vào, kể cả chuỗi sai; vì mọi trình duyệt làm theo cùng thuật toán nên cùng mã sai cho cùng cây. Cái giá: bạn không thấy cảnh báo, và cây DOM có thể <strong>khác</strong> với điều bạn tưởng. Tệp <code>05-tu-sua.mjs</code> cho Chrome (không giao diện) dựng DOM từ tám đoạn mã sai rồi in cây thật ra. Cách làm tay tương đương: mở DevTools → Console, gõ <code>document.body.innerHTML = '…mã sai…'</code> rồi gõ <code>document.body.innerHTML</code> để đọc lại.</p>
<pre><code class="language-javascript">const cases = [
  ['1. &lt;p&gt; chứa &lt;div&gt;', '&lt;p&gt;Xin chào&lt;div&gt;khối&lt;/div&gt;&lt;/p&gt;'],
  ['2. Thẻ định dạng đóng chéo', '&lt;b&gt;đậm&lt;i&gt;cả hai&lt;/b&gt;chỉ nghiêng&lt;/i&gt;'],
  ['3. Bảng thiếu tbody', '&lt;table&gt;&lt;tr&gt;&lt;td&gt;1&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;'],
  ['4. &lt;li&gt; không đóng', '&lt;ul&gt;&lt;li&gt;A&lt;li&gt;B&lt;/ul&gt;'],
  ['5. Hai liên kết lồng nhau', '&lt;a href="1"&gt;x&lt;a href="2"&gt;y&lt;/a&gt;&lt;/a&gt;'],
  ['6. Div viết kiểu tự đóng', '&lt;div/&gt;chữ&lt;span&gt;sau&lt;/span&gt;'],
  ['7. Quên đóng div', '&lt;div class="the"&gt;&lt;h2&gt;A&lt;/h2&gt;&lt;div class="the"&gt;&lt;h2&gt;B&lt;/h2&gt;&lt;/div&gt;'],
  ['8. Chữ hoa + thuộc tính trùng', '&lt;DIV CLASS="a" class="b"&gt;hoa&lt;/DIV&gt;'],
];</code></pre>
<div class="out">1. &lt;p&gt; chứa &lt;div&gt;
  bạn viết : &lt;p&gt;Xin chào&lt;div&gt;khối&lt;/div&gt;&lt;/p&gt;
  DOM thật : &lt;p&gt;Xin chào&lt;/p&gt;&lt;div&gt;khối&lt;/div&gt;&lt;p&gt;&lt;/p&gt;
2. Thẻ định dạng đóng chéo
  bạn viết : &lt;b&gt;đậm&lt;i&gt;cả hai&lt;/b&gt;chỉ nghiêng&lt;/i&gt;
  DOM thật : &lt;b&gt;đậm&lt;i&gt;cả hai&lt;/i&gt;&lt;/b&gt;&lt;i&gt;chỉ nghiêng&lt;/i&gt;
3. Bảng thiếu tbody
  bạn viết : &lt;table&gt;&lt;tr&gt;&lt;td&gt;1&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
  DOM thật : &lt;table&gt;&lt;tbody&gt;&lt;tr&gt;&lt;td&gt;1&lt;/td&gt;&lt;/tr&gt;&lt;/tbody&gt;&lt;/table&gt;
4. &lt;li&gt; không đóng
  bạn viết : &lt;ul&gt;&lt;li&gt;A&lt;li&gt;B&lt;/ul&gt;
  DOM thật : &lt;ul&gt;&lt;li&gt;A&lt;/li&gt;&lt;li&gt;B&lt;/li&gt;&lt;/ul&gt;
5. Hai liên kết lồng nhau
  bạn viết : &lt;a href="1"&gt;x&lt;a href="2"&gt;y&lt;/a&gt;&lt;/a&gt;
  DOM thật : &lt;a href="1"&gt;x&lt;/a&gt;&lt;a href="2"&gt;y&lt;/a&gt;
6. Div viết kiểu tự đóng
  bạn viết : &lt;div/&gt;chữ&lt;span&gt;sau&lt;/span&gt;
  DOM thật : &lt;div&gt;chữ&lt;span&gt;sau&lt;/span&gt;&lt;/div&gt;
7. Quên đóng div
  bạn viết : &lt;div class="the"&gt;&lt;h2&gt;A&lt;/h2&gt;&lt;div class="the"&gt;&lt;h2&gt;B&lt;/h2&gt;&lt;/div&gt;
  DOM thật : &lt;div class="the"&gt;&lt;h2&gt;A&lt;/h2&gt;&lt;div class="the"&gt;&lt;h2&gt;B&lt;/h2&gt;&lt;/div&gt;&lt;/div&gt;
8. Chữ hoa + thuộc tính trùng
  bạn viết : &lt;DIV CLASS="a" class="b"&gt;hoa&lt;/DIV&gt;
  DOM thật : &lt;div class="a"&gt;hoa&lt;/div&gt;</div>
<table>
  <thead><tr><th>Ca</th><th>Vì sao trình duyệt làm vậy</th></tr></thead>
  <tbody>
    <tr><td>1 — <code>&lt;p&gt;</code> chứa <code>&lt;div&gt;</code></td><td>Thẻ <code>&lt;p&gt;</code> tự đóng khi gặp một phần tử khối. Thẻ <code>&lt;/p&gt;</code> ở cuối giờ không còn <code>p</code> nào mở, nên trình duyệt tạo một <code>&lt;p&gt;</code> <em>rỗng</em> cho đủ cặp. Kết quả: <code>div</code> không nằm trong <code>p</code> như bạn nghĩ, và CSS cho <code>p</code> sẽ dính cả một đoạn rỗng.</td></tr>
    <tr><td>2 — đóng chéo <code>b</code>/<code>i</code></td><td>Có thuật toán riêng cho thẻ định dạng: đóng <code>b</code> trước thì <code>i</code> bị "tách đôi" và mở lại sau đó để phần chữ nghiêng vẫn nghiêng. Đoạn cuối "chỉ nghiêng" nằm ngoài <code>b</code>.</td></tr>
    <tr><td>3 — bảng thiếu <code>tbody</code></td><td>Mô hình bảng luôn có thân bảng, nên <code>&lt;tbody&gt;</code> được tự thêm. Bài học: selector <code>table &gt; tr</code> không bao giờ khớp.</td></tr>
    <tr><td>4 — <code>li</code> không đóng</td><td>HTML cho phép bỏ thẻ đóng <code>&lt;/li&gt;</code>; thẻ mở <code>li</code> kế tiếp kết thúc cái trước. Đây là lỗi "hợp lệ" nhưng nên viết đủ để dễ đọc.</td></tr>
    <tr><td>5 — <code>a</code> lồng <code>a</code></td><td>Liên kết không được chứa liên kết, nên cái đầu bị đóng khi cái thứ hai mở; thẻ <code>&lt;/a&gt;</code> thừa bị bỏ.</td></tr>
    <tr><td>6 — <code>&lt;div/&gt;</code></td><td>Dấu <code>/</code> trên phần tử không rỗng bị bỏ qua, nên <code>div</code> vẫn mở và nuốt phần sau. Hậu quả y như bẫy đã cảnh báo ở đầu bài.</td></tr>
    <tr><td>7 — quên <code>&lt;/div&gt;</code></td><td>Cuối tệp, trình duyệt đóng hộ mọi thẻ còn mở. Bạn định viết hai thẻ ngang hàng, nhưng thẻ <code>div</code> thứ hai thực ra nằm <em>trong</em> thẻ thứ nhất; layout lệch mà không có thông báo.</td></tr>
    <tr><td>8 — chữ hoa, thuộc tính trùng</td><td>Tên thẻ và tên thuộc tính không phân biệt hoa/thường và được hạ xuống chữ thường; trùng thuộc tính thì giữ cái <em>đầu tiên</em>.</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "trang hiện đẹp nghĩa là HTML đúng".</strong> Trình duyệt che lỗi giỏi đến mức bạn chỉ phát hiện khi CSS hay JavaScript chọn sai phần tử. Thói quen tốt: (1) định dạng mã (Prettier hoặc thụt lề đều) để mắt thấy thẻ thiếu; (2) luôn nhìn <strong>Elements</strong> chứ không chỉ nhìn mã nguồn; (3) chạy <strong>W3C Markup Validator</strong> (bài 1.8 sẽ dạy cách đọc lỗi).</p></div>
<div class="callout danger"><strong>Góc kẻ xấu — "mutation XSS" (mXSS).</strong> <em>XSS</em> (cross-site scripting) là khi kẻ xấu chèn mã JavaScript vào một trang mà người khác sẽ xem, khiến mã chạy ngay trong trình duyệt của họ (ví dụ đánh cắp phiên đăng nhập). <code>innerHTML</code> là thuộc tính DOM gán nội dung cho phần tử từ một chuỗi HTML và bắt trình duyệt <em>parse</em> chuỗi đó — nên đây là đường quen thuộc để XSS lọt vào (DOM API học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a> và ở Nền tảng Web <a href="/courses/web-foundations/learn?lessonSlug=wf-4-5-dom-events">bài 4.5</a>). XSS "đột biến" (mutation) là biến thể tinh vi hơn. Nhiều website dùng <em>bộ lọc</em> (sanitizer) để xoá mã độc khỏi HTML người dùng gửi. Bộ lọc đọc chuỗi, kiểm tra, rồi trang gán lại vào <code>innerHTML</code>, tức là parse <em>thêm một lần nữa</em>. Vì parser có những luật "sửa" như trên, chuỗi sau khi đi qua một vòng parse có thể ra cây khác chuỗi lúc kiểm — mã độc "đột biến" thoát khỏi bộ lọc. Nhóm Mario Heiderich và cộng sự đặt tên và công bố kiểu tấn công này (mXSS) tại hội nghị ACM CCS năm 2013. <strong>Cách phòng:</strong> nếu chỉ cần hiện chữ, dùng <code>textContent</code> thay vì <code>innerHTML</code>; nếu phải cho phép HTML, dùng thư viện lọc có tên tuổi (như DOMPurify), luôn cập nhật phiên bản, không tự viết bộ lọc bằng regex. Bài học cho dân lập trình: <em>cái bạn kiểm tra</em> phải là <em>cái trình duyệt sẽ dựng</em>.</div>

<h3>Chạy thử từng bước: nhìn thấy cây, vùng và dàn ý trên máy bạn</h3>
<p>Chuẩn bị: VS Code + Chrome (hoặc Edge), thư mục mới <code>wed201c-bai1-6</code>, mở bằng Live Server như bài 1.5 (Mac/Windows giống nhau; mở DevTools bằng <code>F12</code> hoặc <code>Cmd+Option+I</code> trên Mac).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gõ <code>01-trang-mau.html</code>, mở bằng Live Server</div><div class="lz-nsub">Thấy: trang "trần" — h1 to, menu là danh sách chấm, hai section, một "Lịch sinh hoạt". Chưa có màu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DevTools → tab Elements</div><div class="lz-nsub">Bấm mũi tên ▸ mở từng nút. Rê chuột lên dòng <code>&lt;main&gt;</code>: vùng xanh trên trang là phạm vi của nó. Đối chiếu với cây bạn vẽ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hiện khung các vùng</div><div class="lz-nsub">Gõ <code>01-hien-khung.css</code>, thêm <code>&lt;link rel="stylesheet" href="01-hien-khung.css"&gt;</code> vào <code>head</code> (hoặc mở <code>01b-trang-mau-hien-khung.html</code>), F5. Thấy mỗi vùng có khung màu và nhãn tên thẻ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xem cây trợ năng</div><div class="lz-nsub">Trong Elements, chọn <code>&lt;nav&gt;</code> rồi mở ngăn <strong>Accessibility</strong> ở cột bên phải (nếu không thấy, bấm » để mở thêm). Thấy vai trò <em>navigation</em>; chọn <code>&lt;main&gt;</code> thấy <em>main</em>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi cây trong Console</div><div class="lz-nsub">Gõ <code>document.body.children.length</code> → <strong>3</strong> (header, main, footer). <code>document.querySelectorAll('article').length</code> → <strong>2</strong>. <code>document.querySelector('main').children.length</code> → <strong>3</strong> (section, section, aside). Lưu ý: Live Server có thể chèn thêm một thẻ <code>&lt;script&gt;</code> cuối <code>body</code> của riêng nó, khi đó số con của <code>body</code> hiện 4 — mở tệp trực tiếp bằng trình duyệt thì đúng 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Block và inline với <code>03-block-inline.html</code></div><div class="lz-nsub">Mở, chọn phần tử rồi xem <strong>Computed</strong> → <code>display</code>. Mục 3: span đặt <code>width: 200px</code> mà không đổi; mục 4: thành hộp 200×60; mục 5: hai div chung một hàng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Làm hỏng cố ý</div><div class="lz-nsub">Xoá thẻ <code>&lt;/section&gt;</code> đầu tiên trong <code>01-trang-mau.html</code>, lưu. Mở Elements: <code>section</code> thứ hai "lọt" vào trong section thứ nhất. Hoàn tác bằng <code>Ctrl/Cmd+Z</code>.</div></div></div>
</div>
<p>Thử thêm: mở trang bất kỳ (ví dụ trang bài học này), vào Console và gõ <code>[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h =&gt; h.tagName + ' ' + h.textContent.trim())</code> để in dàn ý heading của nó. Dùng được cho mọi trang web để kiểm tra nhanh.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Kiến thức này nằm ở MOOC 1 – Module 2, và đề <strong>TE</strong> (60 câu / 60 phút) hay hỏi về thẻ HTML. Tám tình huống mẫu (tự viết, cùng dạng đề):</p>
<ol>
  <li><strong>TE 1 — Phần tử rỗng.</strong> Phần tử nào <em>không</em> có thẻ đóng: <code>&lt;p&gt;</code>, <code>&lt;div&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;span&gt;</code>?<br><strong>Đáp án:</strong> <code>&lt;img&gt;</code> (cùng nhóm <code>br, hr, meta, link, input</code>). <em>Bẫy:</em> chọn <code>p</code> vì "đoạn văn ngắn" — <code>p</code> có nội dung nên cần thẻ đóng.</li>
  <li><strong>TE 2 — Cây DOM.</strong> Với <code>&lt;p&gt;Hi&lt;div&gt;x&lt;/div&gt;&lt;/p&gt;</code>, trình duyệt dựng gì?<br><strong>Đáp án:</strong> <code>p</code> chứa "Hi", rồi <code>div</code> chứa "x" — hai <em>anh em</em>, sau đó thêm một <code>p</code> rỗng. Vì <code>p</code> không được chứa <code>div</code> nên <code>p</code> bị đóng sớm. <em>Bẫy:</em> chọn "div nằm trong p".</li>
  <li><strong>TE 3 — Chọn thẻ.</strong> Một bài blog có thể được chép sang trang khác mà vẫn đọc hiểu. Dùng thẻ nào? Còn khối "Bài liên quan" ở cột bên?<br><strong>Đáp án:</strong> <code>&lt;article&gt;</code>; cột bên là <code>&lt;aside&gt;</code>. <em>Bẫy:</em> chọn <code>section</code> cho cả hai vì "đều là một khối".</li>
  <li><strong>TE 4 — Heading.</strong> Trang có thứ tự h1, h2, h4, h2. Lỗi ở đâu, sửa thế nào?<br><strong>Đáp án:</strong> nhảy cấp h2 → h4. Sửa thành h3 (nếu là mục con của h2) — và muốn chữ nhỏ thì chỉnh bằng CSS. <em>Bẫy:</em> nghĩ "h4 nhỏ hơn nên đẹp hơn".</li>
  <li><strong>TE 5 — Block/inline.</strong> Đặt <code>width: 200px</code> cho một <code>&lt;span&gt;</code> mà không đổi. Vì sao, sửa thế nào?<br><strong>Đáp án:</strong> <code>span</code> là inline nên width/height bị bỏ qua; đổi <code>display: inline-block</code> (hoặc <code>block</code>). <em>Bẫy:</em> chọn "thêm <code>!important</code>".</li>
  <li><strong>TE 6 — Đọc mã, đếm nút.</strong> Cho đoạn mã dưới đây (có xuống dòng và thụt lề). Với <code>u = document.getElementById('u')</code>, giá trị <code>u.childNodes.length</code> và <code>u.children.length</code> là bao nhiêu?
<pre><code class="language-html">&lt;ul id="u"&gt;
  &lt;li&gt;Git&lt;/li&gt;
  &lt;li&gt;HTML&lt;/li&gt;
&lt;/ul&gt;</code></pre>
  A. 2 và 2 &nbsp; B. 5 và 2 &nbsp; C. 2 và 5 &nbsp; D. 5 và 5<br><strong>Đáp án: B</strong> — <code>childNodes</code> = 5, <code>children</code> = 2. <code>childNodes</code> đếm mọi nút: chữ trắng, <code>li</code>, chữ trắng, <code>li</code>, chữ trắng; <code>children</code> chỉ đếm phần tử (hai <code>li</code>). Nếu viết liền <code>&lt;ul id="u"&gt;&lt;li&gt;Git&lt;/li&gt;&lt;li&gt;HTML&lt;/li&gt;&lt;/ul&gt;</code> thì cả hai đều là 2 (đã đo ở Chrome, mục "cây DOM"). <em>Bẫy:</em> chọn A vì quên rằng xuống dòng/thụt lề cũng là nút văn bản.</li>
  <li><strong>TE 7 — Ngữ nghĩa chữ.</strong> Câu "<em>Không</em> được tắt máy khi đang cập nhật" cần báo cho trình đọc màn hình biết đây là cảnh báo quan trọng. Dùng thẻ nào bọc chữ "Không"?<br><strong>Đáp án:</strong> <code>&lt;strong&gt;</code> (quan trọng); <code>&lt;em&gt;</code> chỉ để nhấn giọng; <code>&lt;b&gt;</code>/<code>&lt;i&gt;</code> chỉ đổi kiểu chữ, không thêm nghĩa. <em>Bẫy:</em> chọn <code>b</code> vì "thấy đậm là được".</li>
  <li><strong>TE 8 — Ký tự đặc biệt.</strong> Muốn trang hiện đúng chữ <code>&lt;p&gt;</code> cho người đọc (không tạo phần tử), bạn viết gì trong nội dung?<br><strong>Đáp án:</strong> <code>&amp;lt;p&amp;gt;</code>. Viết thẳng <code>&lt;p&gt;</code> thì parser tạo một phần tử <code>p</code> mới và chữ biến mất. <em>Bẫy:</em> chọn <code>&amp;nbsp;p&amp;nbsp;</code> hoặc dùng dấu ngoặc kép bao quanh, vì ngoặc kép không ngăn <code>&lt;</code> mở thẻ.</li>
</ol>
<p><strong>Dạng PE thường gặp:</strong> dựng một trang từ bố cục mô tả (đầu trang có logo + menu, hai bài viết, một cột bên, chân trang). Danh sách kiểm 30 giây: <code>head</code> đầy đủ → <code>header › nav</code> → <code>main</code> duy nhất → mỗi bài viết một <code>article</code> có heading → <code>aside</code> → <code>footer</code> → một <code>h1</code>, không nhảy cấp → mọi <code>img</code> có <code>alt</code>. Luyện đề tại <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở đồ án nhóm <a href="/academy/courses/software-development-project">SWP391</a> hay khi OJT tại FPT Software, cấu trúc HTML là thứ <em>review code</em> (xem nhau code) hay nhắc: "chỗ này div soup, đổi sang <code>nav</code>/<code>article</code>", "heading nhảy cấp". Quy trình thường thấy: nhóm thống nhất một khung layout (header, main, footer) ngay từ đầu để các trang cùng cấu trúc; kiểm trợ năng bằng <strong>Lighthouse</strong> (có sẵn trong DevTools) hoặc tiện ích <strong>axe</strong>; với dự án React thêm quy tắc <code>eslint-plugin-jsx-a11y</code> để bắt lỗi ngay khi gõ; và mọi tính năng "hiển thị đúng" vẫn phải kiểm trên Elements chứ không chỉ nhìn bề ngoài. Hãy tập thói quen: viết HTML đúng cấu trúc trước, rồi mới CSS.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>“Vì sao dùng thẻ ngữ nghĩa thay vì toàn div?”</strong><br><em>Trả lời ngắn:</em> Vì thẻ ngữ nghĩa cho máy biết ý nghĩa: trình đọc màn hình nhảy theo mốc (nav, main…), máy tìm kiếm hiểu nội dung chính, đồng đội đọc mã dễ hơn; giao diện thì không đổi. Div vẫn dùng khi chỉ cần hộp cho CSS.</li>
  <li><strong>“DOM khác mã nguồn HTML thế nào? Nếu viết <code>&lt;p&gt;&lt;div&gt;…</code> thì sao?”</strong><br><em>Trả lời ngắn:</em> Mã nguồn là chuỗi chữ server gửi; DOM là cây đối tượng trong bộ nhớ do parser dựng, có thể đã được sửa và thêm nút (như <code>tbody</code>). Với <code>p</code> chứa <code>div</code>, <code>p</code> bị đóng sớm nên hai thẻ thành anh em.</li>
  <li><strong>“<code>article</code> khác <code>section</code> ở đâu?”</strong><br><em>Trả lời ngắn:</em> <code>article</code> tự đứng được, đem sang nơi khác vẫn có nghĩa (bài viết, bình luận). <code>section</code> là nhóm theo chủ đề trong một thứ lớn hơn và thường có heading. Cả hai có thể lồng nhau.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chép <code>01-trang-mau.html</code> thành trang chủ của đề tài dự án bạn chọn ở bài 0.4: đổi tên CLB/quán/portfolio, giữ khung <code>header › nav</code>, <code>main</code>, <code>aside</code>, <code>footer</code>.</li>
  <li>Lấy giấy hoặc ứng dụng ghi chú, <strong>vẽ cây DOM</strong> của phần <code>&lt;main&gt;</code> (chỉ phần tử, bỏ nút trắng), chỉ rõ một cặp cha–con và một cặp anh em.</li>
  <li>Mở Console và gõ đoạn in dàn ý heading ở trên; sửa mã để dàn ý không còn nhảy cấp.</li>
  <li>Làm hỏng cố ý theo bước 7, rồi chụp màn hình Elements trước/sau để so.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) dàn ý heading in ra bắt đầu bằng H1 và không có cặp nào nhảy hơn một cấp; (2) <code>document.querySelectorAll('main').length</code> trả <strong>1</strong>; (3) bạn chỉ ra được trên Elements đúng cặp cha–con vừa vẽ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">DOM (Document Object Model — mô hình đối tượng tài liệu)</span><span class="v">Cây các nút trong bộ nhớ do trình duyệt dựng từ HTML; CSS và JS làm việc với nó.</span></div>
  <div class="kv"><span class="k">Node (nút)</span><span class="v">Một điểm trên cây: phần tử, văn bản, ghi chú hoặc tài liệu.</span></div>
  <div class="kv"><span class="k">Void element (phần tử rỗng)</span><span class="v">Phần tử không có nội dung và không có thẻ đóng: img, br, hr, meta, link, input…</span></div>
  <div class="kv"><span class="k">Parent / Child / Sibling (cha / con / anh em)</span><span class="v">Quan hệ giữa các nút: trên một bậc, dưới một bậc, cùng cha.</span></div>
  <div class="kv"><span class="k">Block / Inline (khối / nội tuyến)</span><span class="v">Hai kiểu xếp chỗ: chiếm cả hàng hoặc nối đuôi trong dòng.</span></div>
  <div class="kv"><span class="k">Semantic HTML (HTML ngữ nghĩa)</span><span class="v">Chọn thẻ theo ý nghĩa nội dung: nav, main, article…</span></div>
  <div class="kv"><span class="k">Landmark (mốc điều hướng)</span><span class="v">Vùng chính của trang mà trình đọc màn hình cho nhảy tới: banner, navigation, main…</span></div>
  <div class="kv"><span class="k">Heading outline (dàn ý tiêu đề)</span><span class="v">Cấu trúc h1–h6 của trang, giống mục lục sách.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phần tử = thẻ mở + nội dung + thẻ đóng; thuộc tính chỉ nằm trong thẻ mở; phần tử rỗng không có thẻ đóng và <code>&lt;div /&gt;</code> không phải thẻ tự đóng.</li>
  <li>DOM là cây nút (cha, con, anh em); khoảng trắng giữa thẻ cũng là nút, nên <code>childNodes</code> khác <code>children</code>.</li>
  <li>Block chiếm cả hàng và nhận width/height; inline nối đuôi và bỏ qua width/height; <code>display</code> đổi được kiểu hiển thị chứ không đổi ý nghĩa thẻ.</li>
  <li>Chọn thẻ theo ý nghĩa: nav, main (đúng một), article (tự đứng được), section (có chủ đề + heading), aside, header, footer; còn lại là div.</li>
  <li>Một h1 cho mỗi trang, không nhảy cấp heading, chọn cấp theo cấu trúc chứ không theo cỡ chữ.</li>
  <li>HTML sai không báo lỗi: parser lặng lẽ sửa cây (p chứa div, bảng thêm tbody, quên đóng thẻ…) — hãy kiểm Elements và validator.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">MDN — Giới thiệu về DOM</span><span class="lc-sub">Đọc để thấy cây DOM, các loại nút và cách JavaScript truy cập chúng (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Tài liệu HTML</span><span class="lc-sub">Tra từng phần tử (nav, article, section…) với ví dụ và quy tắc chứa nhau.</span></span>
</a>
<a class="link-card" href="https://html.spec.whatwg.org/multipage/sections.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">WHATWG HTML Living Standard — Sections</span><span class="lc-sub">Đặc tả chính thức của body, article, section, nav, aside, heading, header, footer, address.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5 (MOOC 1)</span><span class="lc-sub">Module 2 của khoá trên Coursera ứng với bài này.</span></span>
</a>

</div>
`,
    },
    {
      title: "1.7 — Images, links, multimedia and tables done right|||1.7 — Ảnh, liên kết, đa phương tiện và bảng cho đúng",
      slug: "wed201c-d1-7-anh-lien-ket-bang",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Viết đúng đường dẫn, thẻ a/img/figure/audio/video/track và bảng (th scope, colspan/rowspan), kèm lý do không dùng bảng để dàn trang; có demo chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 1 · Lesson 1.7 · MOOC 1 – Module 2 (Session 2, CLO1)</span>
<h2>Images, links, multimedia and tables done right: every file is found, everyone can read it, and the page does not break</h2>
<p class="lead">A real web page is a whole group of files (HTML, images, CSS, video…) joined by addresses. After this lesson you will write correct <strong>absolute/relative paths</strong> (<code>./</code> <code>../</code> <code>/</code>), use <code>&lt;a&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;figure&gt;</code>, <code>&lt;audio&gt;</code>, <code>&lt;video&gt;</code>, <code>&lt;track&gt;</code>, <code>&lt;table&gt;</code> properly, understand why a page "works on my machine but breaks online", and know why you <strong>never lay out a page with tables</strong>.</p>

<p>This lesson matches <strong>MOOC 1 – Module 2 (Session 2 on FLM, CLO1)</strong> of the Coursera specialization "Web Design for Everybody": the <em>images, hyperlinks, multimedia, tables</em> part. In <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-noi-dung">Lesson 1.2</a> you skimmed these tags; in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">Lesson 1.5</a> you learned URLs and HTTP; in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">Lesson 1.6</a> you learned the DOM tree and semantic tags. This lesson <strong>goes deep on each idea</strong>: paths, anchors, image formats, captions, the grid inside a table, and why we never lay out a page with tables. You met the basics in the Web Foundations course: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-2-text-links-images">lesson 2.2 — Text, links and images</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">lesson 2.5 — Tables, media and accessibility</a>; here we study it the WED201c way and in the shape of the exam.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Address (path)</span><span class="lz-d">Every file needs a correct address, or the browser cannot find it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Links <code>&lt;a&gt;</code></span><span class="lz-d">Connect a page to a page, to a spot inside a page, to an email, to a phone number.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Images <code>&lt;img&gt;</code></span><span class="lz-d">alt, size, format, caption.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Audio, video</span><span class="lz-d">Fallback formats, captions, no surprise sound.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Tables <code>&lt;table&gt;</code></span><span class="lz-d">Only for data with rows and columns — never for page layout.</span></div>
</div>

<h3>Paths: the address of a file</h3>
<p>A real website is not one file but <em>a group of files</em>: several HTML pages, a CSS file, images, videos… One file calls another by a <strong>path</strong> — the "address" of the file. Get one character wrong and the browser cannot find it (a <strong>404 Not Found</strong> error), so the image breaks or the CSS is lost.</p>
<p><strong>Analogy:</strong> you ask a roommate in the FPTU dorm to fetch a book. There are three ways to give directions. <em>The full address</em>: "No. 12 X Street, Hanoi, 3rd floor, room 305" — right for everyone, usable anywhere (an <strong>absolute</strong> path). <em>Directions from where you stand</em>: "out the door, turn right, second room" — short, but only right if you stand in the right place (a <strong>relative</strong> path). <em>Directions from the neighbourhood gate</em>: "enter the gate, go straight, building B" — right if the whole area has one gate (a <strong>root-relative</strong> path).</p>

<table>
  <thead><tr><th>Kind</th><th>Example</th><th>Counted from</th><th>When to use</th></tr></thead>
  <tbody>
    <tr><td>Absolute</td><td><code>https://www.fpt.edu.vn/</code></td><td>Nowhere: it already has protocol + domain</td><td>Pointing to <em>someone else’s</em> page or resource (a CDN, an outside page). Avoid it for your own files: changing the domain breaks everything.</td></tr>
    <tr><td>Relative</td><td><code>../css/style.css</code>, <code>gioi-thieu.html</code></td><td>The <strong>folder that holds the current file</strong></td><td>The default for every file in your own site. Copy the whole site elsewhere and it still works.</td></tr>
    <tr><td>Root-relative</td><td><code>/css/style.css</code></td><td>The root of the domain (the leading <code>/</code>)</td><td>Works when the site sits at the domain root. Breaks when you open the file directly or the site lives in a subfolder (see the trap below).</td></tr>
  </tbody>
</table>
<p>The most important point: a relative path is counted from <strong>the folder that holds the file you are writing</strong> — not from where the visitor stands, and not from the project root. Three symbols to memorise:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>gioi-thieu.html</code> = <code>./gioi-thieu.html</code></span><span class="v">Same folder. <code>./</code> means "this folder"; writing it or not makes no difference.</span></div>
  <div class="kv"><span class="k"><code>pages/lien-he.html</code></span><span class="v">Go down into a subfolder, then take the file.</span></div>
  <div class="kv"><span class="k"><code>../</code></span><span class="v">Up one level (to the parent folder). <code>../../</code> is two levels. You cannot go above the root: extra <code>../</code> simply stops at the root.</span></div>
  <div class="kv"><span class="k"><code>/</code></span><span class="v">Back to the root of the domain, then go down from there.</span></div>
</div>

<h4>The folder structure of a multi-page site</h4>
<pre><code class="language-text">clb-web/
├── index.html            <span class="tok-comment">← home page (the default name when you open a folder)</span>
├── css/
│   └── style.css
├── img/
│   ├── logo.svg
│   └── banner.webp
└── pages/
    ├── gioi-thieu.html
    └── lien-he.html</code></pre>
<p>This is exactly the <code>01-site-dung</code> folder you will type in "Step-by-step practice". The counting rule for every page: <strong>as many folders deep as the file sits below the root, that many <code>../</code> you need to get back to the root</strong>. <code>index.html</code> at the root: depth 0, no <code>../</code> (<code>css/style.css</code>). <code>pages/lien-he.html</code> is depth 1: one <code>../</code> (<code>../css/style.css</code>).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">You are in <code>pages/lien-he.html</code></div><div class="lz-nsub">The current folder is <code>pages/</code>. Every relative path starts here.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">To a page in the same folder: <code>gioi-thieu.html</code></div><div class="lz-nsub">No symbol needed: same <code>pages/</code> folder.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">To the home page: <code>../index.html</code></div><div class="lz-nsub"><code>../</code> goes up to the root, then take <code>index.html</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">To the CSS and the images: <code>../css/style.css</code>, <code>../img/logo.svg</code></div><div class="lz-nsub">Up to the root, then down into <code>css/</code> or <code>img/</code>.</div></div></div>
</div>
<pre><code class="language-html">&lt;!-- file: pages/lien-he.html --&gt;
&lt;link rel="stylesheet" href="../css/style.css"&gt;      <span class="tok-comment">&lt;!-- up 1 level, into css/ --&gt;</span>
&lt;img src="../img/logo.svg" alt="CLB Web FPTU"&gt;
&lt;a href="../index.html"&gt;Trang chủ&lt;/a&gt;                <span class="tok-comment">&lt;!-- up 1 level, take index.html --&gt;</span>
&lt;a href="gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;             <span class="tok-comment">&lt;!-- same folder pages/ --&gt;</span>
&lt;a href="./gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;           <span class="tok-comment">&lt;!-- identical to the line above --&gt;</span>
&lt;a href=&quot;/css/style.css"&gt;…&lt;/a&gt;                       <span class="tok-comment">&lt;!-- counted from the domain ROOT --&gt;</span>
&lt;a href="https://www.fpt.edu.vn/"&gt;FPTU&lt;/a&gt;           <span class="tok-comment">&lt;!-- absolute: someone else's page --&gt;</span></code></pre>
<p>The browser "resolves" a relative path into a full URL with the very standard that Node.js also uses (<code>new URL(rel, base)</code>). Run <code>03-giai-duong-dan.mjs</code> to see each line; <code>base</code> is the address of the page you are writing:</p>
<div class="out">Trang hiện tại: https://clb.example/pages/lien-he.html
  gioi-thieu.html                → https://clb.example/pages/gioi-thieu.html
  ./gioi-thieu.html              → https://clb.example/pages/gioi-thieu.html
  ../index.html                  → https://clb.example/index.html
  ../../index.html               → https://clb.example/index.html
  ../css/style.css               → https://clb.example/css/style.css
  /css/style.css                 → https://clb.example/css/style.css
  #form                          → https://clb.example/pages/lien-he.html#form
  gioi-thieu.html#lich           → https://clb.example/pages/gioi-thieu.html#lich
  ?tab=2                         → https://clb.example/pages/lien-he.html?tab=2
  //cdn.example.net/a.js         → https://cdn.example.net/a.js
  https://fpt.edu.vn/            → https://fpt.edu.vn/
  mailto:clb@example.com         → mailto:clb@example.com
  tel:+84901234567               → tel:+84901234567</div>
<p>Reading the result: <code>../../index.html</code> still gives <code>https://clb.example/index.html</code> (it never goes above the root). <code>#form</code> keeps the same page and only adds the anchor. <code>?tab=2</code> keeps the path and changes the query. <code>//cdn.example.net/a.js</code> (two leading slashes) borrows the current page's protocol. <code>mailto:</code> and <code>tel:</code> are not file paths but "schemes" that open the mail app or the dialer.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "it works on my machine, it breaks online".</strong> Three classic causes, all path errors. <strong>(1) A disk path:</strong> <code>href="C:&#92;Users&#92;An&#92;web&#92;index.html"</code> exists only on An's laptop; on another machine (or online) the browser treats <code>C:</code> as an unknown "scheme" — you will see <code>c:/Users/An/…</code> in the output below. <strong>(2) Upper/lower case:</strong> Windows and macOS (by default) do not tell <code>Logo.svg</code> from <code>logo.svg</code>, but a Linux server — where most websites run — <em>does</em>. On your machine the image shows; on the server it breaks. <strong>(3) Spaces and Vietnamese accents:</strong> <code>ảnh đẹp.jpg</code> is encoded as <code>%E1%BA%A3nh%20%C4%91%E1%BA%B9p.jpg</code> — error-prone and unreadable. <em>How to avoid:</em> file names use <strong>lowercase, no accents, words joined by hyphens</strong> (<code>anh-dep.jpg</code>), always use <code>/</code> in paths, always use relative paths, and run the "link checker" (practice section) before you submit.</p></div>
<div class="out">--- Bẫy 3: đường dẫn Windows và tên có dấu/khoảng trắng ---
Trang hiện tại: https://clb.example/pages/lien-he.html
  C:/Users/An/web/index.html     → c:/Users/An/web/index.html
  ảnh đẹp.jpg                    → https://clb.example/pages/%E1%BA%A3nh%20%C4%91%E1%BA%B9p.jpg

Tên sau khi mã hoá: %E1%BA%A3nh%20%C4%91%E1%BA%B9p.jpg → nên đặt tên tệp là anh-dep.jpg</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — the leading <code>/</code>.</strong> <code>/css/style.css</code> means "from the root of the <em>domain</em>", not "from your project root". Two situations make it wrong: <strong>(a) opening the file directly</strong> by double-click (an address like <code>file:///…</code>): the root is now the root of the <em>disk</em>, so <code>/css/style.css</code> becomes <code>file:///css/style.css</code> — no file there, the page loses its CSS; <strong>(b) the site lives in a subfolder</strong>, like GitHub Pages at <code>https://an.github.io/clb-web/</code>: the root is <code>an.github.io</code>, not <code>an.github.io/clb-web</code>. The two results below prove both. Team projects such as SWP391 hit exactly this error at deployment.</p></div>
<div class="out">--- Bẫy 1: site đặt dưới thư mục con (GitHub Pages dạng /ten-repo/) ---
Trang hiện tại: https://an.github.io/clb-web/pages/lien-he.html
  /css/style.css                 → https://an.github.io/css/style.css
  ../css/style.css               → https://an.github.io/clb-web/css/style.css

--- Bẫy 2: mở tệp trực tiếp (file://) thay vì qua máy chủ ---
Trang hiện tại: file:///Users/an/clb-web/pages/lien-he.html
  /css/style.css                 → file:///css/style.css
  ../css/style.css               → file:///Users/an/clb-web/css/style.css</div>
<div class="callout ok"><strong>Tip.</strong> You can put <code>&lt;base href="…"&gt;</code> in the <code>head</code> to change the "starting point" of every relative path — useful for deployment in a subfolder, but confusing for beginners and for <code>#…</code> anchor links. In this course: just use plain relative paths and skip <code>base</code>. Serving files through a server (Live Server, Lesson 1.5) instead of double-clicking also makes the browser behave as it will online.</div>

<h3>Links <code>&lt;a&gt;</code>: href, target, mailto, tel and #id anchors</h3>
<p><code>&lt;a&gt;</code> (<em>anchor</em>, the link tag) turns text or an image into something clickable. The <code>href</code> attribute (<em>hypertext reference</em>) is where the link goes. An <code>a</code> tag <strong>without</strong> <code>href</code> is just a "placeholder" that cannot be clicked. An everyday picture: <code>href</code> is a signpost reading "Academic Office → 2nd floor" — the words on the sign are the link text, the place it points to is the destination. <code>href</code> accepts many forms:</p>
<table>
  <thead><tr><th>Goes to</th><th>How to write it</th><th>Note</th></tr></thead>
  <tbody>
    <tr><td>Another page in the site</td><td><code>href="pages/lien-he.html"</code></td><td>A relative path (section above).</td></tr>
    <tr><td>Someone else’s page</td><td><code>href="https://www.fpt.edu.vn/"</code></td><td>An absolute URL with <code>https://</code>. Without the scheme the browser reads it as a relative path!</td></tr>
    <tr><td>A spot in the same page</td><td><code>href="#lich"</code></td><td>Jumps to the element with <code>id="lich"</code>.</td></tr>
    <tr><td>A spot in another page</td><td><code>href="gioi-thieu.html#lich"</code></td><td>Loads the page, then scrolls to <code>id="lich"</code>.</td></tr>
    <tr><td>Email</td><td><code>href="mailto:clb@example.com"</code></td><td>Opens the mail app. Add <code>?subject=…&amp;body=…</code> to prefill.</td></tr>
    <tr><td>Phone</td><td><code>href="tel:+84901234567"</code></td><td>Use the international form: <code>+84</code> replaces the leading 0. Tapping on a phone dials.</td></tr>
    <tr><td>A file to download</td><td><code>href="de-cuong.pdf" download</code></td><td>The <code>download</code> attribute suggests downloading instead of opening (it only works for same-origin files).</td></tr>
  </tbody>
</table>
<pre><code class="language-html">&lt;a href="pages/gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;
&lt;a href="pages/gioi-thieu.html#lich"&gt;Lịch sinh hoạt&lt;/a&gt;   <span class="tok-comment">&lt;!-- go to another page and scroll to #lich --&gt;</span>
&lt;a href="#lich"&gt;Nhảy tới lịch ở trang này&lt;/a&gt;
&lt;a href="mailto:clb@example.com?subject=H%E1%BB%8Fi%20v%E1%BB%81%20CLB"&gt;Gửi email&lt;/a&gt;
&lt;a href="tel:+84901234567"&gt;0901 234 567&lt;/a&gt;
&lt;a href="https://www.fpt.edu.vn/" target="_blank" rel="noopener noreferrer"&gt;FPT University&lt;/a&gt;</code></pre>
<p><strong>Link text.</strong> Screen-reader users often pull up the <em>list of all links</em> on a page and skim it. If the list reads "click here, click here, read more, read more" they cannot tell which goes where. Write text that <em>names its destination</em>: "See the club schedule", "Download the syllabus (PDF)". Accented Vietnamese in an email subject must be percent-encoded — program 03 prints the exact <code>mailto</code> line below (using <code>encodeURIComponent</code>):</p>
<div class="out">--- Các phần của một URL ---
  protocol  = https:
  host      = clb.example:8443
  pathname  = /pages/gioi-thieu.html
  search    = ?tab=2
  hash      = #lich

--- Dựng liên kết mailto có tiêu đề tiếng Việt ---
mailto:clb@example.com?subject=H%E1%BB%8Fi%20v%E1%BB%81%20CLB</div>

<h4>target and rel: opening a new tab, and why it needs noopener</h4>
<p><code>target</code> chooses where the link opens: <code>_self</code> (the default, same tab) or <code>_blank</code> (a new tab). Use <code>_blank</code> for links leaving the site or for long documents the reader will come back from; do not use it on every link — users lose control, and screen-reader users may not notice they switched tabs. If you use it, say so in the link text ("(opens in a new tab)"). The other two values matter when a page sits inside a <em>frame</em> (<code>&lt;iframe&gt;</code> — a page embedding another page, like a small window inside a window): <code>_parent</code> opens in the <em>parent</em> frame (the page holding the current frame), while <code>_top</code> opens in the <em>whole window</em>, escaping every nested frame. Exams often ask all four values: <code>_self</code>, <code>_blank</code>, <code>_parent</code>, <code>_top</code>.</p>
<p><strong>Wrapping an image or a whole block.</strong> The content of <code>&lt;a&gt;</code> is not only text: wrap an <code>&lt;img&gt;</code> and the image becomes clickable, e.g. <code>&lt;a href="index.html"&gt;&lt;img src="logo.png" alt="Back to the club home page"&gt;&lt;/a&gt;</code>. When the image is the link's only content, its <code>alt</code> <em>is</em> the link text — describe the <em>destination</em> ("Back to the club home page"), not the picture. HTML5 even allows wrapping a whole block (an <code>a</code> around a <code>div</code>, such as a news card) as long as it contains no other link or button.</p>
<p><code>rel</code> (<em>relationship</em>) describes the relation between two pages. Two values to remember: <code>noopener</code> — the newly opened page does <em>not</em> get a <code>window.opener</code> reference back to your page; <code>noreferrer</code> — additionally, your page's address is not sent to the other site (the HTTP <code>Referer</code> header, see Lesson 1.5).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Your page has an outside link</span><span class="lz-d"><code>target="_blank"</code> without <code>noopener</code> (on an old browser).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The user clicks, a new tab opens</span><span class="lz-d">The other page (if malicious) gets <code>window.opener</code> — a "handle" to your old tab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">It changes the old tab’s address</span><span class="lz-d">The old tab silently navigates to a fake login page.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The user comes back to the old tab</span><span class="lz-d">Thinks they were logged out, types the password into the fake page → stolen. Called <em>reverse tabnabbing</em>.</span></div>
</div>
<p><strong>The attacker's angle.</strong> This is the attack named <em>reverse tabnabbing</em>, described by OWASP. Modern browsers now treat <code>target="_blank"</code> as if it had <code>noopener</code>, so the hole is narrower than before; still, write <code>rel="noopener noreferrer"</code> explicitly because you do not control every visitor's browser, code-checking tools (and exams) still ask for it, and for links <em>posted by users</em> (comments, profiles) you should also add <code>nofollow ugc</code> so search engines do not "vouch" for those links (Google recommends this).</p>

<h4>Anchors #id: jump to a spot in a page</h4>
<p>Any element can carry an <code>id</code>. The link <code>href="#lich"</code> scrolls the page to the element with <code>id="lich"</code>; this is how a "jump to section…" table of contents and a "back to top" button are made. Rules: (1) an <code>id</code> must be <strong>unique</strong> in the whole page; (2) it is <strong>case-sensitive</strong> — <code>#Lich</code> will not reach <code>id="lich"</code>; (3) write it lowercase, no accents, joined by hyphens (<code>lich-sinh-hoat</code>); (4) <code>href="#"</code> or <code>href="#top"</code> scrolls to the top of the page; (5) the part after <code>#</code> (the <em>fragment</em>) is <strong>not sent to the server</strong>: it is only for the browser to scroll. If the <code>id</code> does not exist, no error appears — the page just stays put, which makes it hard to notice (the link checker later catches this).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — using the <code>a</code> tag as a button.</strong> Writing <code>&lt;a href="#" onclick="…"&gt;Save&lt;/a&gt;</code> to run an action is the wrong tool: the <code>a</code> tag is for <em>going to an address</em>; actions (save, send, open a dialog) use <code>&lt;button&gt;</code>. With <code>href="#"</code> each click also jumps to the top and adds <code>#</code> to the address. The reverse is wrong too: using <code>&lt;button&gt;</code> to navigate. Rule of thumb: <strong>go somewhere → a; do something → button</strong>.</p></div>

<h4>The attacker’s angle: an href taken from users (javascript:)</h4>
<p>Many sites let users type "my website" and print it as <code>&lt;a href="…"&gt;</code>. If an attacker enters <code>javascript:alert(1)</code> (or worse: steal cookies, send requests as you), anyone who clicks runs the attacker's code on your page — this is <strong>XSS</strong> (cross-site scripting: injecting code that runs on your page). A filter that "forbids strings starting with <code>javascript:</code>" is <em>not enough</em>: browsers ignore tab/newline characters inside the word, so <code>java&lt;tab&gt;script:…</code> still runs. The right way: <strong>parse the URL, then allow only safe schemes</strong> (an allowlist), never a blocklist.</p>
<pre><code class="language-javascript">function safeHref(input) {
  try {
    const u = new URL(input.trim());   <span class="tok-comment">// no scheme → throws → null</span>
    return ['http:', 'https:'].includes(u.protocol) ? u.href : null;
  } catch { return null; }
}</code></pre>
<div class="out">"https://github.com/an"      ngây thơ cho qua: true  | safeHref: https://github.com/an
"javascript:alert(1)"        ngây thơ cho qua: false | safeHref: null
" JaVaScRiPt:alert(1)"       ngây thơ cho qua: false | safeHref: null
"java&#92;tscript:alert(1)"      ngây thơ cho qua: true  | safeHref: null
"data:text/html,&lt;b&gt;x&lt;/b&gt;"    ngây thơ cho qua: true  | safeHref: null
"www.example.com"            ngây thơ cho qua: true  | safeHref: null
"mailto:an@example.com"      ngây thơ cho qua: true  | safeHref: null</div>
<p>Read the Vietnamese column label <code>ngây thơ cho qua</code> as "naive filter lets it through" (<code>true</code> = the naive filter lets the string pass). The naive filter is the one that forbids the <code>javascript:</code> string: it lets <code>java&#92;tscript:…</code> through (<code>true</code>) — while <code>safeHref</code> returns <code>null</code> for everything that is not http/https. The program also prints the rejected <code>mailto:</code> line: in a "website" field we want only http/https. Learn more about XSS in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">Lesson 3.7</a> and, if you study React, in <a href="/courses/react/learn?lessonSlug=rx-13-4-bao-mat-i18n">React lesson 13.4</a>.</p>


<h3>Images <code>&lt;img&gt;</code>: alt, size and format</h3>
<p><code>&lt;img&gt;</code> (<em>image</em>) is a void element (Lesson 1.6: no closing tag). It needs three things: <code>src</code> (<em>source</em>: the path to the image file), <code>alt</code> (<em>alternative text</em>) and, ideally, <code>width</code>/<code>height</code>. If <code>src</code> is missing or the path is wrong you only see the <code>alt</code> text and a broken-image icon.</p>
<pre><code class="language-html">&lt;img src="img/banner.webp"
     alt="Dải màu xanh chuyển cam với các thanh chữ minh hoạ"
     width="800" height="300"
     loading="lazy" decoding="async"&gt;</code></pre>

<h4>alt: what to write in each situation</h4>
<p><code>alt</code> is what a <strong>screen reader</strong> (software that reads the page aloud for blind users — Lesson 1.8 covers it fully) says in place of the image; it is also the text shown when the image fails to load, and what search engines read to understand the image. The root rule: <strong>ask "if the image vanished, what information would the reader lose?" and write exactly that.</strong> Picture yourself describing a photo over the phone to a friend who cannot see it: you say only what they <em>need to know</em>, not every pixel — that is <code>alt</code>. The same image needs different alt depending on its role:</p>
<table>
  <thead><tr><th>Role of the image</th><th>How to write alt</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td>Carries information (photo, chart)</td><td>Describe the content/meaning, briefly</td><td><code>alt="Biểu đồ cột: số thành viên CLB tăng qua từng học kỳ"</code></td></tr>
    <tr><td>Purely decorative</td><td><strong>Empty alt</strong>: <code>alt=""</code> — screen readers skip it. <em>Never omit the attribute altogether</em>.</td><td><code>&lt;img src="vien-trang-tri.svg" alt=""&gt;</code></td></tr>
    <tr><td>Inside a link/button</td><td>Say <strong>where the link goes</strong>, not what the picture looks like</td><td><code>&lt;a href="index.html"&gt;&lt;img src="logo.svg" alt="CLB Web FPTU — về trang chủ"&gt;&lt;/a&gt;</code></td></tr>
    <tr><td>Image containing text (logo, text banner)</td><td>Copy the exact text in the image</td><td><code>alt="Hội thảo Web 2026 — đăng ký ngay"</code></td></tr>
    <tr><td>Complex image (diagram, map)</td><td>A short alt naming the kind of image + the full description in nearby text or in <code>figcaption</code></td><td>see the <code>figure</code> part below</td></tr>
  </tbody>
</table>
<p>Things <strong>not</strong> to do: start with "Image of…" or "Picture…" (the reader already announces an image); stuff keywords for SEO ("cheap cheap discount…"); use the file name as alt (<code>alt="IMG_0042.jpg"</code>); paste a whole paragraph. And <code>alt</code> is not <code>title</code>: <code>title</code> is only a tooltip on mouse hover, unreliable for keyboard or phone users — do not rely on it.</p>

<h4>width and height: reserve the space before the image arrives</h4>
<p>The image finishes loading after the text. If the browser <em>does not yet know</em> how tall the image is, it places the text right above; when the image arrives it takes up space and <strong>pushes the text down</strong> — a reader loses their line, or taps the wrong button. This is called <strong>layout shift</strong>, and the metric that measures it, <strong>CLS</strong> (Cumulative Layout Shift), is one of the <em>Core Web Vitals</em> Google measures (Lesson <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">A.4</a> covers it). The fix is just two attributes: with <code>width</code> and <code>height</code> the browser can work out the <strong>aspect ratio</strong> and reserves a frame of the right proportion from the start. Like a cinema holding seats before the audience arrives: latecomers do not have to squeeze in and push the whole row along.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Missing width/height</span><span class="lz-t">1. Text appears first</span><span class="lz-d">Image not here yet: the frame is 0 high, the "below" paragraph sits right up.</span></div>
  <div class="lz-step"><span class="lz-k">Missing width/height</span><span class="lz-t">2. Image arrives → pushes text down</span><span class="lz-d">The whole page jumps down by the image height.</span></div>
  <div class="lz-step"><span class="lz-k">With width/height</span><span class="lz-t">1. Space reserved at once</span><span class="lz-d">A 640×400 frame (8:5 ratio) exists as soon as the text shows.</span></div>
  <div class="lz-step"><span class="lz-k">With width/height</span><span class="lz-t">2. Image arrives → text stays put</span><span class="lz-d">The image fills the reserved frame; no layout shift.</span></div>
</div>
<p>Fill in the <strong>real pixel size of the image file</strong> (numbers only, no <code>px</code>). To let the image shrink with the screen, add the CSS <code>img { max-width: 100%; height: auto; }</code> — the <code>width</code>/<code>height</code> still give the browser the ratio. Truly flexible images (<code>srcset</code>, <code>picture</code>, <code>object-fit</code>) belong to <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">Lesson 4.3</a>.</p>
<p><code>loading="lazy"</code> tells the browser to fetch the image only when the user is about to scroll to it — good for images <em>below</em> the first screen. Do <strong>not</strong> put it on the first big image people see (the banner): that forces your most important image to load late. <code>decoding="async"</code> lets the browser decode the image without blocking the rest of the page.</p>

<h4>Image formats: JPG, PNG, GIF, SVG, WebP</h4>
<table>
  <thead><tr><th>Format</th><th>Nature</th><th>Transparency</th><th>Use for</th></tr></thead>
  <tbody>
    <tr><td>JPG / JPEG</td><td>Pixels, <em>lossy</em> compression</td><td>No</td><td>Photographs, smooth gradients</td></tr>
    <tr><td>PNG</td><td>Pixels, <em>lossless</em> compression</td><td>Yes</td><td>Screenshots, graphics that need transparency</td></tr>
    <tr><td>GIF</td><td>Up to 256 colours, can animate</td><td>Yes (on/off)</td><td>Simple animations (nowadays often replaced by video)</td></tr>
    <tr><td>SVG</td><td><strong>Vector</strong>: a text file describing shapes</td><td>Yes</td><td>Logos, icons, simple diagrams — sharp at any size</td></tr>
    <tr><td>WebP</td><td>Pixels, supports both lossy and lossless</td><td>Yes</td><td>A lighter replacement for JPG/PNG; today’s common browsers can all open it</td></tr>
  </tbody>
</table>
<p>A pixel image (<em>raster</em>) is a grid of coloured dots: enlarge it and it turns grainy. A vector image (SVG) is a <em>recipe</em> (a blue rectangle, an orange circle…): enlarging just redraws it, so it is always sharp, and very light for simple shapes. To really see it, the program <code>05-dinh-dang-anh.mjs</code> measures one picture in several formats (PNG exported from Chrome; JPEG and WebP both set to quality 80):</p>
<div class="out">Đồ hoạ phẳng (ít màu, mép sắc)  — tệp "do-hoa"
  .svg       485 byte      0.5 KB  ← nhỏ nhất
  .png      5976 byte      5.8 KB  (gấp 12.3 lần cái nhỏ nhất)
  .webp     2744 byte      2.7 KB  (gấp 5.7 lần cái nhỏ nhất)
  .jpg     15400 byte     15.0 KB  (gấp 31.8 lần cái nhỏ nhất)

Ảnh kiểu ảnh chụp (nhiễu, chuyển màu liên tục)  — tệp "anh-chup"
  .png    516664 byte    504.6 KB  (gấp 5.6 lần cái nhỏ nhất)
  .jpg    149400 byte    145.9 KB  (gấp 1.6 lần cái nhỏ nhất)
  .webp    91962 byte     89.8 KB  ← nhỏ nhất
</div>
<p>These are numbers measured on my machine; yours may differ a little but the <strong>order</strong> is what to remember (the two lossy qualities are set the same only to show the trend, not as an absolute comparison). Three lessons: <strong>(1)</strong> for flat graphics with few colours, SVG is smallest and sharpest; <strong>(2)</strong> for a "photo-like" image full of detail, PNG weighs many times more than JPG/WebP because it keeps every pixel exactly; <strong>(3)</strong> JPG on a flat graphic is <em>heavier</em> than PNG and blurs the edges of text — the wrong format is both heavy and ugly. Quick rule: <strong>logo/icon → SVG; photo → WebP (or JPG); screenshot or transparent background → PNG or WebP.</strong> (Beyond the syllabus: there is also AVIF, lighter still, but not as deeply supported.)</p>
<div class="callout warn"><strong>Two safety/privacy notes.</strong> (1) Embed SVG with the <code>&lt;img&gt;</code> tag: then scripts inside the SVG do not run; but an SVG <em>uploaded by a user</em> and used in other ways (opened directly, or inlined in the page) can carry malicious code — it must be sanitised. (2) Photos from a phone often carry <strong>EXIF data</strong> (metadata), which can include the <em>GPS coordinates of where it was taken</em>. Posting an original photo of your home/room publicly reveals your address; many services strip EXIF automatically, but if your site lets users upload photos you should handle it yourself.</div>
<div class="note-ct"><strong>On a real site.</strong> The lesson illustrations on cuongthai.com sit at <code>media.cuongthai.com</code> as <code>.webp</code> (stored in the Cloudflare R2 file-storage service): lighter than JPG/PNG yet sharp. The site's source (Next.js) usually uses Next's <code>Image</code> and <code>Link</code> components, but in the end the browser still receives the <code>&lt;img&gt;</code> and <code>&lt;a&gt;</code> you are learning.</div>

<h3><code>figure</code> and <code>figcaption</code>: an image with its caption</h3>
<p><code>&lt;figure&gt;</code> wraps a <em>self-contained</em> piece of content that the main text can refer to ("see Figure 1") — usually an image, but it can be a code listing, a chart, a quotation, a table or a video. <code>&lt;figcaption&gt;</code> (<em>figure caption</em>) is the caption tied to it, placed at the <strong>start or end</strong> of the <code>figure</code>. These two tags tell browsers and screen readers "this image and this text belong together" — which two <code>div</code>s side by side cannot say. Like a figure in a textbook: it has a number "Figure 1" and a caption underneath so the text can cite it.</p>
<pre><code class="language-html">&lt;figure&gt;
  &lt;img src="img/banner.webp" alt="Dải màu xanh chuyển cam với các thanh chữ minh hoạ" width="800" height="300"&gt;
  &lt;figcaption&gt;Hình 1. Banner của CLB (ảnh minh hoạ tự vẽ).&lt;/figcaption&gt;
&lt;/figure&gt;</code></pre>
<p><strong>alt and figcaption do not replace each other.</strong> <code>alt</code> says "what this image looks like" for people who <em>cannot see</em> it; <code>figcaption</code> says "what this image is and why it is here" for <em>everyone</em>. Do not paste the same words into both (a screen-reader user would hear it twice). And not every image needs a <code>figure</code>: decorative images or a logo in the menu need no caption. Do not confuse <code>figcaption</code> with <code>caption</code> — <code>caption</code> is the title of a <em>table</em> (next part).</p>

<h3>Audio and video: <code>audio</code>, <code>video</code>, <code>source</code>, <code>track</code></h3>
<p>Before HTML5, playing video needed extra software (a plugin). Now two tags are enough: <code>&lt;audio&gt;</code> and <code>&lt;video&gt;</code>. They hold child tags: <code>&lt;source&gt;</code> (one version of the file), <code>&lt;track&gt;</code> (subtitles/text alongside) and <strong>fallback content</strong> (text shown if the browser does not understand the tag).</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>&lt;video controls …&gt;</code></span><span class="lz-v">The player frame: size, poster, controls.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;source src type&gt;</code> × N</span><span class="lz-v">Several file versions (MP4, WebM…). The browser takes the <em>first one it can play</em>.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;track kind srclang label&gt;</code> × N</span><span class="lz-v">Subtitles / descriptions as WebVTT files (<code>.vtt</code>), one file per language.</span></div>
  <div class="lz-layer"><span class="lz-k">Fallback text</span><span class="lz-v">A browser too old shows this text (add a link to download the file).</span></div>
</div>
<pre><code class="language-html">&lt;video controls width="640" height="360" poster="06-media/poster.jpg" preload="metadata" playsinline&gt;
  &lt;source src="06-media/demo.mp4" type="video/mp4"&gt;
  &lt;source src="06-media/demo.webm" type="video/webm"&gt;
  &lt;track kind="subtitles" src="06-media/phu-de-vi.vtt" srclang="vi" label="Tiếng Việt" default&gt;
  &lt;track kind="subtitles" src="06-media/phu-de-en.vtt" srclang="en" label="English"&gt;
  Trình duyệt của bạn không phát được video. &lt;a href="06-media/demo.mp4"&gt;Tải video MP4&lt;/a&gt;.
&lt;/video&gt;

&lt;audio controls preload="none"&gt;
  &lt;source src="06-media/am-thanh.mp3" type="audio/mpeg"&gt;
  &lt;source src="06-media/am-thanh.ogg" type="audio/ogg"&gt;
  Không phát được. &lt;a href="06-media/am-thanh.mp3"&gt;Tải MP3&lt;/a&gt;.
&lt;/audio&gt;</code></pre>
<table>
  <thead><tr><th>Attribute</th><th>Effect</th></tr></thead>
  <tbody>
    <tr><td><code>controls</code></td><td>Shows the control bar (play/pause, volume, seek). Without it and without JS the user can control nothing.</td></tr>
    <tr><td><code>poster="…"</code></td><td>The image shown before playing (<code>video</code> only).</td></tr>
    <tr><td><code>preload</code></td><td><code>none</code> do not preload · <code>metadata</code> load only info (length, size) · <code>auto</code> let the browser decide. A hint, not an order.</td></tr>
    <tr><td><code>loop</code>, <code>muted</code></td><td>Repeat; start muted.</td></tr>
    <tr><td><code>autoplay</code></td><td>Starts by itself. Most browsers <strong>block</strong> autoplay with sound and allow it only with <code>muted</code>. Do not use it with sound.</td></tr>
    <tr><td><code>playsinline</code></td><td>On iPhone, play inside the page instead of going fullscreen.</td></tr>
    <tr><td><code>width</code>, <code>height</code></td><td>Like images: reserve space, avoid layout shift.</td></tr>
  </tbody>
</table>
<p><strong>Why several <code>&lt;source&gt;</code> tags.</strong> A video file is a "box" (<em>container</em>: MP4, WebM) holding a picture stream compressed by a <em>codec</em> (an encoder, such as H.264 or VP9) and a sound stream (AAC, Opus). Different browsers understand different sets. You list several versions and write the <code>type</code> (MIME type — a label naming the file kind, such as <code>video/mp4</code>, <code>video/webm</code>) so the browser can <em>skip what it cannot play without downloading it</em>, then it uses the first that works. MP4 (H.264 + AAC) is the most common choice; WebM (VP9 + Opus) is an open fallback.</p>

<h4>track: captions, and why they are not "decoration"</h4>
<p><code>&lt;track&gt;</code> points to a <strong>WebVTT</strong> file (<code>.vtt</code>) — a very simple text file: a first line <code>WEBVTT</code>, then each "cue" with a start time <code>--&gt;</code> end time and the words. The <code>kind</code> attribute: <code>subtitles</code> (translated speech), <code>captions</code> (speech <em>and</em> important sounds, for deaf/hard-of-hearing users), <code>descriptions</code> (describing visuals for blind users), <code>chapters</code> (a table of contents), <code>metadata</code> (data for JS code). <code>srclang</code> is the language code (<code>vi</code>, <code>en</code>), <code>label</code> is the name in the CC menu, <code>default</code> pre-selects one.</p>
<pre><code class="language-text">WEBVTT

00:00:00.000 --&gt; 00:00:01.500
Đây là video thử nghiệm dài ba giây.

00:00:01.500 --&gt; 00:00:03.000
Bạn đang thấy bảng thử màu của ffmpeg.</code></pre>
<p>Under the WCAG guidelines (Lesson 1.8 covers them): prerecorded video with sound needs <strong>captions</strong> (criterion 1.2.2, level A), and audio that auto-plays for more than a few seconds needs a way to pause/stop it (criterion 1.4.2). For podcasts/audio-only, add a text <strong>transcript</strong>. Think of cinema subtitles, or watching a video on mute in the canteen: without text the whole content is lost. Captions also help viewers in a library, on a bus, or learners of English (like you with Coursera videos!). <em>Note when trying it yourself:</em> the browser loads <code>.vtt</code> files only when the page is served through a server (like Live Server); if you double-click the file, some browsers show no captions.</p>
<p><strong>YouTube videos</strong> are usually embedded with the <code>iframe</code> tag (a frame showing another page). Always give it a <code>title</code> describing the frame and <code>loading="lazy"</code>:</p>
<pre><code class="language-html">&lt;iframe src="https://www.youtube.com/embed/MA_ID_VIDEO" title="Giới thiệu CLB Web FPTU" width="560" height="315" loading="lazy" allowfullscreen&gt;&lt;/iframe&gt;
<span class="tok-comment">&lt;!-- MA_ID_VIDEO is a placeholder: fill in your real video ID --&gt;</span></code></pre>
<p>Do not stuff heavy videos into the project's Git repository (GitHub limits file size, and every clone downloads the whole pile): keep videos on YouTube / a file-storage service / a CDN (<em>content delivery network</em> — a network of servers that hold copies of files close to users so they load fast) and just embed or link. Keep inside the site only short, light clips (like a few-second demo) and always compress them.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — auto-playing sound, and missing captions.</strong> Two frequent errors in class projects: (1) writing <code>autoplay</code> on background music — browsers block it (so the music does not play) or, if it plays, users get startled and close the whole tab; (2) shipping a video with speech but no <code>track</code> — deaf users, silent viewers and people who cannot hear well all lose the content. The right way: no autoplay with sound; <code>controls</code> always on; captions or at least a transcript.</p></div>


<h3>Tables <code>table</code>: data with rows and columns</h3>
<p>A table is for <strong>two-dimensional data</strong>: a grade sheet, a timetable, a price list, a club schedule. Think of your FLM timetable: each cell has meaning thanks to its <em>row header</em> (which day) and <em>column header</em> (which slot). It is like a printed grade sheet: your eye follows a row (the subject) and a column (the attempt) to land on one number. A well-formed table has these parts:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>&lt;table&gt;</code></span><span class="lz-v">The whole table.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;caption&gt;</code></span><span class="lz-v">The title of the table — it must be the <em>first child</em> of <code>table</code>. Tells everyone (and screen readers) what the table is about.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;thead&gt;</code></span><span class="lz-v">The head part: the column-header row(s).</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;tbody&gt;</code></span><span class="lz-v">The body part: the data rows.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;tfoot&gt;</code></span><span class="lz-v">The foot part (optional): totals, notes. Put it after <code>tbody</code>.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;tr&gt;</code> → <code>&lt;th&gt;</code> / <code>&lt;td&gt;</code></span><span class="lz-v">Each <code>tr</code> (table row) is a row; inside are cells: <code>th</code> (table header — a <em>heading</em> cell) and <code>td</code> (table data — a <em>data</em> cell).</span></div>
</div>
<pre><code class="language-html">&lt;table&gt;
  &lt;caption&gt;Lịch sinh hoạt CLB tuần 1&lt;/caption&gt;
  &lt;thead&gt;
    &lt;tr&gt;
      &lt;th rowspan="2" scope="col"&gt;Buổi&lt;/th&gt;
      &lt;th colspan="2" scope="colgroup"&gt;Nội dung&lt;/th&gt;
    &lt;/tr&gt;
    &lt;tr&gt;
      &lt;th scope="col"&gt;Chủ đề&lt;/th&gt;
      &lt;th scope="col"&gt;Phòng&lt;/th&gt;
    &lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Thứ 2&lt;/th&gt;&lt;td&gt;HTML&lt;/td&gt;&lt;td&gt;Alpha 201&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Thứ 4&lt;/th&gt;&lt;td&gt;CSS&lt;/td&gt;&lt;td&gt;Alpha 305&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Thứ 6&lt;/th&gt;&lt;td colspan="2"&gt;Nghỉ — thi giữa kỳ&lt;/td&gt;&lt;/tr&gt;
  &lt;/tbody&gt;
  &lt;tfoot&gt;
    &lt;tr&gt;&lt;td colspan="3"&gt;Giờ sinh hoạt: 18:00–20:00&lt;/td&gt;&lt;/tr&gt;
  &lt;/tfoot&gt;
&lt;/table&gt;</code></pre>
<p><strong>What is <code>scope</code>?</strong> It says what a <code>th</code> heading cell applies to: <code>col</code> (the whole column below), <code>row</code> (the whole row to the right), <code>colgroup</code>/<code>rowgroup</code> (a group of columns/rows). That way a screen reader, when the user moves onto the cell "HTML", can also announce "Topic" and "Monday" — instead of reading a string of unrelated words. Very complex tables (headings nested in several levels) additionally use the <code>headers</code> attribute pointing to the <code>id</code> of heading cells; at this course's level a correct <code>scope</code> is enough.</p>

<h4>colspan and rowspan: merging cells, and how to count the grid</h4>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>colspan="2"</code></span><span class="v">The cell spreads <strong>horizontally</strong> across 2 <em>columns</em>. That row is written with <em>fewer cells</em> in the code.</span></div>
  <div class="kv"><span class="k"><code>rowspan="2"</code></span><span class="v">The cell spreads <strong>vertically</strong> down 2 <em>rows</em>. The rows below are written with <em>one cell fewer</em> at exactly that column, because the spot is already taken.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Go row by row, left → right</span><span class="lz-d">Put each cell into the first free grid slot of the row.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">A cell with colspan = n</span><span class="lz-d">Takes n adjacent grid slots in the same row.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">A cell with rowspan = m</span><span class="lz-d">Takes the same column in m consecutive rows — lower rows must <em>skip</em> those slots.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Columns = the fullest row</span><span class="lz-d">Every row must fill exactly that many columns, no more, no less.</span></div>
</div>
<p>The program <code>07-luoi-bang.mjs</code> does exactly the steps above on the table code above and prints the grid. The mark <code>← gộp</code> means a slot reached by a cell on its left spreading horizontally; <code>↑ gộp</code> means a slot reached by a cell above spreading downward:</p>
<div class="out">Bảng 1 (lấy từ 07-bang.html): 6 hàng × 3 cột
  hàng 1 | Buổi      | Nội dung  | ← gộp     
  hàng 2 | ↑ gộp     | Chủ đề    | Phòng     
  hàng 3 | Thứ 2     | HTML      | Alpha 201 
  hàng 4 | Thứ 4     | CSS       | Alpha 305 
  hàng 5 | Thứ 6     | Nghỉ — th | ← gộp     
  hàng 6 | Giờ sinh  | ← gộp     | ← gộp     
  Không có cảnh báo.</div>
<p>Reading the result: the table is <strong>6 rows × 3 columns</strong> (thead 2 rows + tbody 3 rows + tfoot 1 row). "Buổi" occupies rows 1–2 of column 1 (<code>rowspan="2"</code>), so row 2 is written with only <em>two</em> cells ("Chủ đề", "Phòng"). "Nội dung" occupies columns 2–3 of row 1 (<code>colspan="2"</code>). The same program catches mistakes when you count wrongly:</p>
<div class="out">Bảng sai (hàng so le): 3 hàng × 4 cột
  hàng 1 | A         | B         | C         | (trống)   
  hàng 2 | 1         | 2         | (trống)   | (trống)   
  hàng 3 | 3         | 4         | 5         | 6         
  ⚠ hàng 1: thiếu ô ở cột 4 (hàng ngắn hơn các hàng khác)
  ⚠ hàng 2: thiếu ô ở cột 3 (hàng ngắn hơn các hàng khác)
  ⚠ hàng 2: thiếu ô ở cột 4 (hàng ngắn hơn các hàng khác)
…
Bảng rowspan tràn: 3 hàng × 2 cột
  hàng 1 | X         | 1         
  hàng 2 | ↑ gộp     | 2         
  hàng 3 | ↑ gộp     | (trống)   
  ⚠ rowspan kéo dài quá hàng cuối: bảng có 2 hàng nhưng lưới cần 3
  ⚠ hàng 3: thiếu ô ở cột 2 (hàng ngắn hơn các hàng khác)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — miscounting cells with rowspan/colspan.</strong> Two common errors: (1) forgetting that a <code>rowspan</code> cell above already took the spot, so you write a <em>full</em> set of cells in the lower row → the table skews and one cell spills into an extra column; (2) a <code>rowspan</code> bigger than the rows that remain (the "rowspan overflow" table above) — the browser clips it to fit, but it is still a code error that the validator reports. In an exam, "how many columns?" must <strong>not</strong> be answered by counting the cells of the first row: you must include <code>colspan</code> and the slots taken by <code>rowspan</code>. Remember: <strong>col = column = horizontal; row = row = vertical</strong>.</p></div>
<p><strong>A few more rules.</strong> (1) The browser adds <code>tbody</code> if you forget (Lesson 1.6) — better write it yourself. (2) Borders, spacing and background colour of a table are done with <strong>CSS</strong> (<code>border</code>, <code>border-collapse</code>, <code>padding</code>); the old attributes <code>border</code>, <code>cellpadding</code>, <code>bgcolor</code>, <code>width</code> on the table tags are obsolete. (3) Do not use empty cells or <code>&lt;br&gt;</code> to "make space": use <code>padding</code>/<code>margin</code>. (4) Do not nest tables inside tables. (5) A wide table on a phone: wrap it in a <code>div</code> with the CSS <code>overflow-x: auto</code> so the table scrolls sideways instead of making the whole page overflow (the file <code>07-bang.html</code> has an example).</p>

<h3>Why we never use tables for page layout</h3>
<p>In the 1990s HTML had no layout tools and CSS was not yet supported evenly by browsers. People "borrowed" tables: one big table with invisible borders, each cell a region (header, sidebar, content, footer), plus 1-pixel transparent GIFs to adjust spacing. It worked — but it was a <em>trick from an era without tools</em>, not the right way. Today Flexbox and Grid (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">Lesson 2.10</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">Lesson 2.11</a>) do exactly that job.</p>
<table>
  <thead><tr><th>Reason</th><th>What happens when you lay out with a table</th></tr></thead>
  <tbody>
    <tr><td>Wrong meaning</td><td><code>table</code> tells browsers/screen readers "this is <em>data</em> with rows and columns". Some screen readers guess it is only a layout table, others do not — listeners may hear "table, 3 rows, 2 columns" for something that is not data and get each cell read like a matrix. Using the right tag removes the guessing.</td></tr>
    <tr><td>Not responsive</td><td>A fixed column (say a 220 px sidebar) does not know how to stack on a phone; content is squeezed or the page overflows sideways. With Grid one <code>@media</code> switches to one column.</td></tr>
    <tr><td>Mixing structure with presentation</td><td>The code fills with <code>width</code>, <code>bgcolor</code>, <code>cellspacing</code> (obsolete presentational attributes). To change the layout you must rewrite the HTML instead of editing a few CSS lines.</td></tr>
    <tr><td>Source order forced by cells</td><td>If the sidebar sits before the content in the code, screen-reader users hear the sidebar first. With CSS you choose the best <em>source</em> order for listeners, then position things <em>visually</em> independently.</td></tr>
  </tbody>
</table>
<p>The same layout (header, sidebar, content, footer), written two ways — you can see at once which code is cleaner:</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- THE OLD WAY — do not do this (08-dan-trang-bang.html) --&gt;</span>
&lt;table width="100%" cellspacing="0"&gt;
  &lt;tr&gt;&lt;td colspan="2" bgcolor="#dbe7ff"&gt;Đầu trang&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;
    &lt;td width="220" bgcolor="#f2f2f2"&gt;Cột bên&lt;/td&gt;
    &lt;td&gt;Nội dung chính&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;&lt;td colspan="2" bgcolor="#dbe7ff"&gt;Chân trang&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;</code></pre>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- THE RIGHT WAY — semantic tags + CSS Grid (08-dan-trang-css.html) --&gt;</span>
&lt;div class="trang"&gt;
  &lt;header&gt;Đầu trang&lt;/header&gt;
  &lt;aside&gt;Cột bên&lt;/aside&gt;
  &lt;main&gt;Nội dung chính&lt;/main&gt;
  &lt;footer&gt;Chân trang&lt;/footer&gt;
&lt;/div&gt;

&lt;style&gt;
  .trang { display: grid; grid-template-columns: 220px 1fr; }
  /* .trang: turn the box into a grid; column 1 is exactly 220px wide, column 2 takes the rest (1fr = one share of the free space) */
  header, footer { grid-column: 1 / -1; }
  /* grid-column: 1 / -1 = stretch from the first grid line to the last one, i.e. cover both columns */
  @media (max-width: 600px) { .trang { grid-template-columns: 1fr; } }
  /* @media: this rule applies only when the screen is at most 600px wide (a phone) — then there is one column, so the blocks stack */
&lt;/style&gt;</code></pre>
<p>The 3-row × 2-column grid the CSS above creates (each cell names the tag sitting there):</p>
<table>
  <thead><tr><th>Row</th><th>Column 1 (220px)</th><th>Column 2 (1fr — the rest)</th></tr></thead>
  <tbody>
    <tr><td>1</td><td colspan="2"><code>&lt;header&gt;</code> — spans both columns (<code>grid-column: 1 / -1</code>)</td></tr>
    <tr><td>2</td><td><code>&lt;aside&gt;</code> (sidebar)</td><td><code>&lt;main&gt;</code> (main content)</td></tr>
    <tr><td>3</td><td colspan="2"><code>&lt;footer&gt;</code> — spans both columns</td></tr>
  </tbody>
</table>
<p>On the right: the <code>header</code>, <code>aside</code>, <code>main</code>, <code>footer</code> tags already state their roles (Lesson 1.6); CSS handles position; one <code>@media</code> line stacks the page on narrow screens. (You have not studied Grid yet — just read it for the gist; Lesson 2.11 teaches each line.) <strong>A real exception:</strong> HTML email. Many email clients support CSS very poorly, so email builders still use tables for layout — then add <code>role="presentation"</code> to the <code>table</code> to say "this is only a layout frame, not data". For web pages, there is no exception.</p>
<div class="callout ok"><strong>Deciding rule:</strong> ask "if the borders disappeared, would people still need rows and columns to understand the content?" Yes (grade sheet, price list) → <code>table</code>. No (just placing blocks side by side) → CSS.</div>

<h3>Step-by-step practice: see paths, images, media and tables on your own machine</h3>
<p>Setup: VS Code + Chrome (or Edge) + Node.js, a new folder <code>wed201c-bai1-7</code>, open pages with Live Server as in Lesson 1.5 (Mac/Windows alike; open DevTools with <code>F12</code> or <code>Cmd+Option+I</code> on Mac). All sample files are in the lesson's folder; type each one again so your hands remember.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLB Web FPTU — Trang chủ&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;a href="index.html"&gt;&lt;img src="img/logo.svg" alt="CLB Web FPTU — về trang chủ" width="120" height="40"&gt;&lt;/a&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;ul&gt;
        &lt;li&gt;&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="pages/gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="pages/lien-he.html"&gt;Liên hệ&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;h1&gt;CLB Web FPTU&lt;/h1&gt;
    &lt;figure&gt;
      &lt;img src="img/banner.webp" alt="Dải màu xanh chuyển cam với các thanh chữ minh hoạ" width="800" height="300"&gt;
      &lt;figcaption&gt;Hình 1. Banner của CLB (ảnh minh hoạ tự vẽ).&lt;/figcaption&gt;
    &lt;/figure&gt;
    &lt;p&gt;Chào mừng bạn! Xem &lt;a href="pages/gioi-thieu.html#lich"&gt;lịch sinh hoạt&lt;/a&gt; hoặc &lt;a href="pages/lien-he.html"&gt;liên hệ&lt;/a&gt; với chúng mình.&lt;/p&gt;
  &lt;/main&gt;
  &lt;footer&gt;&lt;p&gt;&amp;copy; 2026 CLB Web FPTU&lt;/p&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Build the correct site: folder <code>01-site-dung</code></div><div class="lz-nsub">Create the folder tree as in the diagram above (<code>index.html</code> at the top; <code>pages/</code>, <code>css/</code>, <code>img/</code>), type the home page as the code above, then the two pages in <code>pages/</code> from the sample files (their paths have <code>../</code>). Open <code>index.html</code> with Live Server and click through all three pages. You should see: the logo, the banner with its caption, the schedule table on the About page, and a correct menu on all three pages.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DevTools → Network: every line is OK</div><div class="lz-nsub">Open the <strong>Network</strong> tab and press F5. Each file (page, CSS, logo, banner) is one line, with <em>Status</em> <strong>200</strong>. In <strong>Elements</strong>, hover an image: a small box shows its rendered size and intrinsic size.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Break a path on purpose</div><div class="lz-nsub">In <code>pages/lien-he.html</code> change <code>../css/style.css</code> to <code>css/style.css</code> and save. You should see: the page loses its styling (plain text). Network shows a <strong>red</strong> line with status <strong>404</strong> for <code>pages/css/style.css</code> — exactly the path the browser resolved. Fix it back.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run the path-resolving program</div><div class="lz-nsub">In a terminal: <code>node 03-giai-duong-dan.mjs</code>. Compare each line with the "Paths" part above; change <code>base</code> to your own page address and try other paths.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The link checker catches the broken site</div><div class="lz-nsub"><code>node 04-kiem-site.mjs</code> (add a folder path to check your own site). You should see: the correct site reports 0 errors; the <code>02-site-hong</code> site reports wrong case, spaces, missing files, wrong anchors, disk paths… (result right below). Open each file in <code>02-site-hong</code> and fix it until it reports 0 errors.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Images: <code>05-anh.html</code> and a slow network</div><div class="lz-nsub">Open <code>05-anh.html</code>: five alt situations — item 4 has a deliberately wrong path so the <em>alt text</em> shows next to a broken-image icon. Then open <code>05-anh-thieu-kich-thuoc.html</code>, in Network choose <strong>Throttling → Slow 4G</strong> (or Slow 3G depending on your Chrome), press F5: the "BELOW the image" paragraph is pushed down when the image arrives in the top half, while in the bottom half (with width/height) it stays put. Run <code>node 05-dinh-dang-anh.mjs</code> to see the format sizes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Media: <code>06-media.html</code></div><div class="lz-nsub">Open with Live Server: an audio player and a video player with a poster image. Click <strong>CC</strong> (or the ⋮ menu → Subtitles) and pick "Tiếng Việt" or "English". In Network, Chrome usually loads only <code>demo.mp4</code> and not <code>demo.webm</code> (because mp4 comes first and plays). Try deleting the mp4 <code>source</code> line to watch it switch to webm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Tables: <code>07-bang.html</code> + <code>node 07-luoi-bang.mjs</code></div><div class="lz-nsub">You should see: the "Buổi" cell two rows tall, the "Nội dung" cell two columns wide, the "Thứ 6" row merged across two columns. In Elements, pick any cell and look at its <code>rowspan</code>/<code>colspan</code>. Then compare with the grid printed by Node. Try changing <code>colspan="2"</code> on the Friday row to <code>colspan="3"</code> and rerun the program: it reports the mismatch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Table layout versus CSS: <code>08-…</code></div><div class="lz-nsub">Open <code>08-dan-trang-bang.html</code> and <code>08-dan-trang-css.html</code>. Click the device icon in DevTools (<code>Ctrl+Shift+M</code>, Mac: <code>Cmd+Shift+M</code>) and pick a narrow screen ~360 px. Table page: the sidebar still takes 220 px and the content column is squeezed. CSS page: the sidebar stacks above.</div></div></div>
</div>
<div class="out">== 01-site-dung: 3 trang, 26 đường dẫn đã kiểm ==
Kết quả: 0 lỗi, 0 cảnh báo

== 02-site-hong: 3 trang, 15 đường dẫn đã kiểm ==
  LỖI  index.html: img "img/Logo.svg" — không có tệp img/Logo.svg (có "logo.svg" — sai hoa/thường)
  LỖI  index.html: a "pages/gioi thieu.html" — có khoảng trắng trong đường dẫn
  LỖI  index.html: a "pages/gioi thieu.html" — không có tệp pages/gioi thieu.html
  LỖI  index.html: img "img/banner.png" — không có tệp img/banner.png
  LỖI  index.html: a "pages/gioi-thieu.html#lich-sinh-hoat" — pages/gioi-thieu.html không có phần tử id="lich-sinh-hoat"
  LỖI  index.html: img "img/banner.png" — thiếu alt
  LỖI  pages/lien-he.html: link "css/style.css" — không có tệp pages/css/style.css
  LỖI  pages/lien-he.html: a "C:&#92;Users&#92;An&#92;web&#92;index.html" — đường dẫn tuyệt đối của ổ đĩa, chỉ chạy trên máy bạn
  LỖI  pages/lien-he.html: a "#lien-hee" — pages/lien-he.html không có phần tử id="lien-hee"
  cảnh báo  index.html: a "/pages/lien-he.html" — đường dẫn bắt đầu bằng "/" chỉ đúng khi site nằm ở gốc tên miền
  cảnh báo  index.html: img "img/banner.png" — thiếu width/height (trang dễ bị nhảy bố cục)
  cảnh báo  pages/gioi-thieu.html: a "../index.html" — liên kết chỉ chứa ảnh có alt="" nên không có tên cho trình đọc màn hình
  cảnh báo  pages/gioi-thieu.html: table — thiếu &lt;caption&gt;
  cảnh báo  pages/gioi-thieu.html: table — có &lt;th&gt; không có scope
  cảnh báo  pages/lien-he.html: a "https://www.fpt.edu.vn/" — target="_blank" nên kèm rel="noopener noreferrer"
Kết quả: 9 lỗi, 6 cảnh báo</div>
<p>The core of the "link checker" is a function that tests whether a file <em>really</em> exists with exactly the right upper/lower case — because your Mac/Windows machine "forgives" this error but a Linux server does not:</p>
<pre><code class="language-javascript">function tonTai(root, relPath) {
  let cur = root;
  for (const seg of relPath.split('/').filter(Boolean)) {
    const ten = fs.existsSync(cur) &amp;&amp; fs.statSync(cur).isDirectory() ? fs.readdirSync(cur) : [];
    if (ten.includes(seg)) { cur = path.join(cur, seg); continue; }   <span class="tok-comment">// match EXACTLY each segment</span>
    const gan = ten.find((x) =&gt; x.toLowerCase() === seg.toLowerCase());
    return { ok: false, goiY: gan ? 'có "' + gan + '" — sai hoa/thường' : null };
  }
  return { ok: true };
}</code></pre>
<p>Reading the result above: every <code>LỖI</code> (error) line matches a tip you just learned — <code>img/Logo.svg</code> (case), <code>gioi thieu.html</code> (space), <code>#lien-hee</code> (an anchor with no <code>id</code>), <code>C:&#92;Users…</code> (a disk path), and the <code>cảnh báo</code> (warning) lines about <code>target="_blank"</code>, a missing <code>caption</code>/<code>scope</code>, images lacking <code>width</code>/<code>height</code>. Real tools (the <em>W3C validator</em> in Lesson 1.8, <em>Lighthouse</em>, link checkers like linkinator or lychee) do this more thoroughly, but the idea is the same.</p>

<h3>🎯 What the exam asks</h3>
<p>This material is in MOOC 1 – Module 2; the <strong>TE</strong> (60 questions / 60 minutes) often asks about HTML tags, attributes and reading code. Five sample situations (self-written, same type of question):</p>
<ol>
  <li><strong>TE 1 — Paths.</strong> A site has <code>index.html</code>, <code>pages/lien-he.html</code> and <code>img/logo.svg</code>. Inside <code>lien-he.html</code> you want to insert the logo. Which line is right? A. <code>img/logo.svg</code> · B. <code>../img/logo.svg</code> · C. <code>./img/logo.svg</code> · D. <code>/pages/img/logo.svg</code><br><strong>Answer: B.</strong> The file sits in <code>pages/</code>: you must go <code>../</code> up to the root and down into <code>img/</code>. A and C both become <code>pages/img/logo.svg</code> (does not exist); D goes from the domain root into <code>pages/img/</code>. <em>Trap:</em> picking A because "the image is in img".</li>
  <li><strong>TE 2 — alt.</strong> A decorative line between two paragraphs, done with <code>&lt;img&gt;</code>. Which is best? A. omit <code>alt</code> completely · B. <code>alt="nice line"</code> · C. <code>alt=""</code> · D. <code>alt="image"</code><br><strong>Answer: C.</strong> A decorative image uses an empty <code>alt</code> so screen readers skip it; omitting the attribute is an error (the file name may be read aloud). <em>Trap:</em> picking B because "having alt is good" — but needless alt wastes the listener’s time.</li>
  <li><strong>TE 3 — Counting columns.</strong> Given the table below, how many columns does it have, and which grid slots does cell A occupy?
<pre><code class="language-html">&lt;table&gt;
  &lt;tr&gt;&lt;td rowspan="2"&gt;A&lt;/td&gt;&lt;td colspan="2"&gt;B&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td&gt;C&lt;/td&gt;&lt;td&gt;D&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td&gt;E&lt;/td&gt;&lt;td&gt;F&lt;/td&gt;&lt;td&gt;G&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;</code></pre>
A. 2 columns; A occupies row 1 · B. 3 columns; A occupies rows 1–2 in column 1 · C. 4 columns; A occupies rows 1–2 in column 1 · D. 3 columns; A occupies columns 1–2 in row 1<br><strong>Answer: B.</strong> Row 3 has 3 cells, so the table has 3 columns. Row 1: A in column 1 (reaching down to row 2), B merges columns 2–3. Row 2 only has C, D going into columns 2, 3. <code>rowspan</code> spreads <em>vertically</em>, <code>colspan</code> <em>horizontally</em> — D swaps the two. <em>Trap:</em> counting the cells of the first row (2) and picking A.</li>
  <li><strong>TE 4 — Outside links.</strong> A link opens an outside page in a new tab. Which attribute <em>stops the new page from controlling your tab</em> (even on old browsers)? A. <code>rel="nofollow"</code> · B. <code>target="_self"</code> · C. <code>rel="noopener noreferrer"</code> · D. <code>download</code><br><strong>Answer: C.</strong> <code>noopener</code> blocks <code>window.opener</code>; <code>noreferrer</code> also withholds your page address. <code>nofollow</code> only tells search engines not to "vouch" for the link — unrelated to tab security. <em>Trap:</em> picking A because "rel" sounds familiar.</li>
  <li><strong>TE 5 — Video.</strong> You want a video to play across browsers that understand different formats. What do you write? A. two <code>src</code> attributes on the same <code>video</code> tag · B. several <code>source</code> tags (each with a <code>type</code>) inside <code>video</code> · C. several <code>track</code> tags · D. an <code>embed</code> tag with a plugin<br><strong>Answer: B.</strong> The browser walks the <code>source</code> tags in order and takes the first it can play. A tag cannot have two <code>src</code> attributes (the second is ignored); <code>track</code> is for captions, not video versions. <em>Trap:</em> picking C because "track" sounds like a "video stream".</li>
</ol>
<p><strong>Quick review (often in the exam):</strong> <code>target</code> has four values: <code>_self</code> (this tab, the default), <code>_blank</code> (new tab), <code>_parent</code> (parent frame), <code>_top</code> (the whole window, escaping all frames). The last two only matter when the page sits inside an <code>iframe</code>. And <code>&lt;a href="index.html"&gt;&lt;img src="logo.png" alt="Back to home"&gt;&lt;/a&gt;</code> is a clickable image: the image's <code>alt</code> is then the link text.</p>
<p><strong>A common PE type:</strong> building a page from a description/mock-up with images, a table, internal links and sub-pages. A 30-second checklist: every image/CSS/page path is correct and <em>case-correct</em> (open each one) → every <code>img</code> has <code>alt</code> (+ <code>width</code>/<code>height</code>) → captioned images use <code>figure</code>/<code>figcaption</code> → the table has <code>caption</code>, <code>thead</code>, <code>th scope</code>, correct merged cells → <code>#id</code> anchors point to the right place → outside links have <code>target="_blank" rel="noopener noreferrer"</code> → file names lowercase, no spaces → submit the right file. Common ways to lose marks: wrong image path, wrong case, forgetting <code>alt</code>, using a table to split page columns. Practise more in the <a href="/exam?course=WED201c">WED201c exam room</a>.</p>

<h3>How it is done at a company</h3>
<p>In team projects like <a href="/academy/courses/software-development-project">SWP391</a> or during OJT at FPT Software, the mistakes in this lesson show up exactly at <em>code review</em> and <em>deployment</em>: "the image shows on my machine but vanishes on the server" (case, absolute paths), "the sub-page lost its CSS" (missing <code>../</code> or a leading <code>/</code>), "alt is missing". How professional teams handle it: agree on a <strong>naming convention</strong> (lowercase, no accents, hyphens) and the <strong>folder tree</strong> from day one; designers hand over images as SVG (logos/icons) and WebP/JPG (photos), already compressed and correctly sized; the CMS (content management system) has a required <code>alt</code> field; checks are added to the automated pipeline (CI — <em>continuous integration</em>: a server automatically runs the checks every time someone pushes code): an HTML validator, a broken-link checker, Lighthouse and axe (two tools that score a page's performance and accessibility and list the problems), and for React the <code>eslint-plugin-jsx-a11y</code> rules (catching an <code>img</code> without <code>alt</code> as you type). Outside links get <code>rel="noopener noreferrer"</code> by default, user-posted links also get <code>nofollow ugc</code>, and user-entered addresses are always filtered with an allowlist (like <code>safeHref</code> above). Heavy videos live on a file-storage service/CDN (a network of servers delivering files close to users), not in the Git repository. Layout is always CSS; tables are only for data — the one exception you will meet is email code.</p>

<h3>The interviewer will ask</h3>
<ol>
  <li><strong>“Why should images have width and height when CSS exists?”</strong><br><em>Short answer:</em> Because the page renders while the image has <em>not yet arrived</em>: with these two attributes the browser reserves a frame of the right proportion, so the page does not shift (low CLS, better experience and Lighthouse score). CSS <code>max-width:100%; height:auto</code> still scales it because the ratio is known.</li>
  <li><strong>“How do relative, absolute and root-relative paths differ? When do you use which?”</strong><br><em>Short answer:</em> Absolute has the full protocol + domain, used for other parties’ resources; relative is counted from the current file’s folder, the default inside a site because it works wherever the site moves; root-relative (<code>/…</code>) is handy when the site sits at the domain root but breaks under <code>file://</code> or when deployed in a subfolder.</li>
  <li><strong>“When do you use a table? Why not lay out a page with tables?”</strong><br><em>Short answer:</em> Tables are for two-dimensional data (with <code>caption</code>, <code>th scope</code>) because they carry meaning that screen readers use. Table layout is semantically wrong, hard to make responsive and mixes structure with presentation; use Flexbox/Grid. The only practical exception is HTML email.</li>
</ol>



<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>In the project folder of the <strong>topic you chose in Lesson 0.4</strong>, create <code>index.html</code>, <code>pages/gioi-thieu.html</code>, <code>css/</code>, <code>img/</code>. All file names lowercase, no accents, joined by hyphens.</li>
  <li>Put an SVG logo and a WebP/JPG image into <code>img/</code> (self-drawn or licensed). In <code>index.html</code>: the logo is a link home (alt names the destination), the image sits in a <code>figure</code> with <code>figcaption</code>, a descriptive <code>alt</code> and correct <code>width</code>/<code>height</code>. The two-page menu uses relative paths that are <em>correct on both pages</em>.</li>
  <li>On the About page add a table (schedule, menu or price list of your topic) with <code>caption</code>, <code>thead</code>, <code>th scope</code> and <strong>at least one</strong> <code>colspan</code> or <code>rowspan</code>; an <code>#id</code> anchor jumping to the table; one <code>mailto:</code> link, one <code>tel:</code> link and one outside link with <code>target="_blank" rel="noopener noreferrer"</code>.</li>
  <li>Run <code>node 04-kiem-site.mjs path-to-your-project-folder</code> and fix until it reports 0 errors; then open DevTools → Network, press F5 on both pages and check there is no red 404 line. Finally run <code>node 07-luoi-bang.mjs</code> (change the file it reads) to compare your table grid.</li>
</ol>
<p><strong>Done when:</strong> (1) the link checker prints <code>0 lỗi</code> (0 errors) for your project folder; (2) Network shows no 404 on either page; (3) the table grid printed by program 07 matches the table you drew on paper.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Relative path</span><span class="v">A file address counted from the folder of the current file: <code>../img/logo.svg</code>.</span></div>
  <div class="kv"><span class="k">Absolute URL / root-relative</span><span class="v">Has the full protocol + domain; or starts with <code>/</code>, counted from the domain root.</span></div>
  <div class="kv"><span class="k">Fragment / anchor</span><span class="v">The part after <code>#</code> in a URL, pointing to an element with an <code>id</code>; not sent to the server.</span></div>
  <div class="kv"><span class="k">alt text</span><span class="v">Text standing in for an image: for screen readers, when the image fails, and for search engines. Decorative image: <code>alt=""</code>.</span></div>
  <div class="kv"><span class="k">CLS / layout shift</span><span class="v">Content pushed around when an image arrives late; avoided with <code>width</code>/<code>height</code>.</span></div>
  <div class="kv"><span class="k">Vector / raster</span><span class="v">SVG is a recipe of shapes (sharp at any size); JPG/PNG/WebP are grids of pixels.</span></div>
  <div class="kv"><span class="k">WebVTT / track</span><span class="v">A <code>.vtt</code> file with time-coded captions, attached to a video with <code>&lt;track&gt;</code>.</span></div>
  <div class="kv"><span class="k">colspan / rowspan</span><span class="v">A cell spreading across several columns / several rows; other rows are written with correspondingly fewer cells.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A relative path is counted from <em>the folder of the current file</em>: <code>./</code> same folder, <code>../</code> up one level, <code>/</code> from the domain root; file names lowercase, no accents, no spaces.</li>
  <li><code>a</code> goes somewhere (button does something); an outside link opened in a new tab carries <code>rel="noopener noreferrer"</code>; <code>#id</code> jumps inside a page (unique, case-sensitive); an href from users must be filtered with an allowlist (against <code>javascript:</code>).</li>
  <li>Every <code>img</code> needs an <code>alt</code> fitting its role (decorative: <code>alt=""</code>) and <code>width</code>/<code>height</code> to avoid layout shift; <code>figure</code>/<code>figcaption</code> tie an image to its caption.</li>
  <li>Choose the format by content: SVG for logos/icons, WebP/JPG for photos, PNG for transparency or screenshots; the wrong one is both heavy and ugly.</li>
  <li><code>video</code>/<code>audio</code> use several <code>source</code> tags with <code>type</code> as fallbacks, <code>controls</code> always on, <code>track</code> for captions, no autoplay with sound.</li>
  <li>Tables are only for data: <code>caption</code>, <code>thead</code>/<code>tbody</code>, <code>th scope</code>; <code>colspan</code> = horizontal, <code>rowspan</code> = vertical, and count the occupied slots too; page layout is always CSS (Flexbox/Grid), never tables.</li>
</ul>

<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-2-2-text-links-images" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 2.2 — Text, links and images</span><span class="lc-sub">The same topic’s groundwork in the /courses track: relative links, alt, srcset.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 2.5 — Tables, media and accessibility</span><span class="lc-sub">Well-formed tables, audio/video and accessibility, from the job angle.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;a&gt;: the Anchor element</span><span class="lc-sub">Look up every value of href, target, rel, download — with mailto/tel/anchor examples.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;img&gt;: the Image Embed element</span><span class="lc-sub">alt, width/height, loading, decoding and the table of supported image formats.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;video&gt;: the Video Embed element</span><span class="lc-sub">Attributes, multiple sources, caption tracks and the autoplay policy.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;table&gt;: the Table element</span><span class="lc-sub">Structure of caption/thead/tbody/tfoot, scope, colspan/rowspan.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/html/images" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn HTML: Images</span><span class="lc-sub">A lesson on images from Google’s web.dev team: alt, sizes, formats, responsive.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5 (MOOC 1)</span><span class="lc-sub">Module 2 of the Coursera course matches this lesson.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 1 · Bài 1.7 · MOOC 1 – Module 2 (buổi 2, CLO1)</span>
<h2>Ảnh, liên kết, đa phương tiện và bảng cho đúng: để mọi tệp được tìm thấy, mọi người đọc được và trang không vỡ</h2>
<p class="lead">Một trang web thật là cả một nhóm tệp (HTML, ảnh, CSS, video…) nối với nhau bằng địa chỉ. Học xong bài này bạn sẽ viết đúng <strong>đường dẫn tuyệt đối/tương đối</strong> (<code>./</code> <code>../</code> <code>/</code>), dùng đúng <code>&lt;a&gt;</code>, <code>&lt;img&gt;</code>, <code>&lt;figure&gt;</code>, <code>&lt;audio&gt;</code>, <code>&lt;video&gt;</code>, <code>&lt;track&gt;</code>, <code>&lt;table&gt;</code>, hiểu vì sao có trang "ở máy em chạy, lên mạng thì hỏng", và biết vì sao <strong>không bao giờ dùng bảng để dàn trang</strong>.</p>

<p>Bài này ứng với <strong>MOOC 1 – Module 2 (buổi 2 trên FLM, CLO1)</strong> của chuyên đề Coursera "Web Design for Everybody": phần <em>images, hyperlinks, multimedia, tables</em> (ảnh, siêu liên kết, đa phương tiện, bảng). Ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-noi-dung">bài 1.2</a> bạn đã xem lướt các thẻ này; ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a> bạn biết URL và HTTP; ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a> bạn biết cây DOM và thẻ ngữ nghĩa. Bài này <strong>đi sâu từng ý</strong>: đường dẫn, neo, định dạng ảnh, phụ đề, lưới của bảng, và vì sao không dàn trang bằng bảng. Phần nền bạn đã gặp ở khoá Nền tảng Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-2-text-links-images">bài 2.2 — Chữ, liên kết và ảnh</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">bài 2.5 — Bảng, media và khả năng tiếp cận</a>; ở đây mình học theo cách của WED201c và theo dạng đề thi.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Địa chỉ (đường dẫn)</span><span class="lz-d">Mọi tệp phải có một địa chỉ đúng thì trình duyệt mới tìm thấy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Liên kết <code>&lt;a&gt;</code></span><span class="lz-d">Nối trang với trang, với một đoạn trong trang, với email, điện thoại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ảnh <code>&lt;img&gt;</code></span><span class="lz-d">alt, kích thước, định dạng, chú thích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Âm thanh, video</span><span class="lz-d">Nhiều định dạng dự phòng, phụ đề, không tự phát tiếng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bảng <code>&lt;table&gt;</code></span><span class="lz-d">Chỉ cho dữ liệu có hàng và cột — không dàn trang.</span></div>
</div>

<h3>Đường dẫn: địa chỉ của một tệp</h3>
<p>Một trang web thật không phải một tệp mà là <em>cả một nhóm tệp</em>: vài trang HTML, tệp CSS, ảnh, video… Trang này gọi tệp kia bằng một <strong>đường dẫn (path)</strong> — chính là "địa chỉ" của tệp. Sai một ký tự là trình duyệt không tìm thấy (lỗi <strong>404 Not Found</strong> — không tìm thấy), ảnh vỡ, CSS mất.</p>
<p><strong>Liên tưởng:</strong> bạn nhờ bạn cùng phòng ký túc xá FPTU lấy giúp một cuốn sách. Có ba cách chỉ đường. <em>Địa chỉ đầy đủ</em>: "Số 12 phố X, Hà Nội, tầng 3, phòng 305" — đúng với mọi người, ở đâu cũng dùng được (đường dẫn <strong>tuyệt đối</strong>). <em>Chỉ từ chỗ đang đứng</em>: "ra cửa, rẽ phải, phòng thứ hai" — ngắn, nhưng chỉ đúng khi bạn đứng đúng chỗ (đường dẫn <strong>tương đối</strong>). <em>Chỉ từ cổng khu phố</em>: "vào cổng, đi thẳng, toà B" — đúng nếu cả khu là một cổng (đường dẫn <strong>tính từ gốc</strong>).</p>

<table>
  <thead><tr><th>Loại</th><th>Ví dụ</th><th>Tính từ đâu</th><th>Khi nào dùng</th></tr></thead>
  <tbody>
    <tr><td>Tuyệt đối (absolute)</td><td><code>https://www.fpt.edu.vn/</code></td><td>Không tính từ đâu: đã đủ giao thức + tên miền</td><td>Trỏ tới trang/tài nguyên của <em>người khác</em> (CDN, trang ngoài). Với tệp của chính site mình thì tránh: đổi tên miền là vỡ.</td></tr>
    <tr><td>Tương đối (relative)</td><td><code>../css/style.css</code>, <code>gioi-thieu.html</code></td><td><strong>Thư mục chứa tệp hiện tại</strong></td><td>Mặc định cho mọi tệp trong site của bạn. Chép cả site sang chỗ khác vẫn chạy.</td></tr>
    <tr><td>Tính từ gốc (root-relative)</td><td><code>/css/style.css</code></td><td>Gốc của tên miền (dấu <code>/</code> đầu tiên)</td><td>Chạy tốt khi site nằm ở gốc tên miền. Vỡ khi mở tệp trực tiếp hoặc site nằm trong thư mục con (xem bẫy bên dưới).</td></tr>
  </tbody>
</table>
<p>Chữ quan trọng nhất: đường dẫn tương đối được tính từ <strong>thư mục chứa tệp đang viết</strong> — không phải từ chỗ người xem đang đứng, và không phải từ thư mục gốc của dự án. Ba ký hiệu cần thuộc:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>gioi-thieu.html</code> = <code>./gioi-thieu.html</code></span><span class="v">Cùng thư mục. Dấu <code>./</code> nghĩa là "thư mục này"; viết hay không viết đều như nhau.</span></div>
  <div class="kv"><span class="k"><code>pages/lien-he.html</code></span><span class="v">Đi xuống một thư mục con rồi lấy tệp.</span></div>
  <div class="kv"><span class="k"><code>../</code></span><span class="v">Lên một cấp (ra thư mục cha). <code>../../</code> là lên hai cấp. Không thể lên quá gốc: thừa <code>../</code> thì dừng ở gốc.</span></div>
  <div class="kv"><span class="k"><code>/</code></span><span class="v">Về gốc của tên miền, rồi đi xuống từ đó.</span></div>
</div>

<h4>Cấu trúc thư mục của một site nhiều trang</h4>
<pre><code class="language-text">clb-web/
├── index.html            <span class="tok-comment">← trang chủ (tên mặc định khi vào thư mục)</span>
├── css/
│   └── style.css
├── img/
│   ├── logo.svg
│   └── banner.webp
└── pages/
    ├── gioi-thieu.html
    └── lien-he.html</code></pre>
<p>Đây đúng là thư mục <code>01-site-dung</code> bạn sẽ gõ ở phần "Chạy thử". Quy tắc đếm cho mọi trang: <strong>tệp nằm sâu bao nhiêu thư mục so với gốc thì cần bấy nhiêu lần <code>../</code> để về gốc</strong>. <code>index.html</code> ở gốc: sâu 0, không cần <code>../</code> (<code>css/style.css</code>). <code>pages/lien-he.html</code> sâu 1: cần một <code>../</code> (<code>../css/style.css</code>).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đang ở <code>pages/lien-he.html</code></div><div class="lz-nsub">Thư mục hiện tại là <code>pages/</code>. Mọi đường dẫn tương đối bắt đầu từ đây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tới trang cùng thư mục: <code>gioi-thieu.html</code></div><div class="lz-nsub">Không cần ký hiệu nào: cùng thư mục <code>pages/</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tới trang chủ: <code>../index.html</code></div><div class="lz-nsub"><code>../</code> lên gốc, rồi lấy <code>index.html</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tới CSS và ảnh: <code>../css/style.css</code>, <code>../img/logo.svg</code></div><div class="lz-nsub">Lên gốc, rồi đi xuống <code>css/</code> hoặc <code>img/</code>.</div></div></div>
</div>
<pre><code class="language-html">&lt;!-- file: pages/lien-he.html --&gt;
&lt;link rel="stylesheet" href="../css/style.css"&gt;      <span class="tok-comment">&lt;!-- lên 1 cấp, vào css/ --&gt;</span>
&lt;img src="../img/logo.svg" alt="CLB Web FPTU"&gt;
&lt;a href="../index.html"&gt;Trang chủ&lt;/a&gt;                <span class="tok-comment">&lt;!-- lên 1 cấp, lấy index.html --&gt;</span>
&lt;a href="gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;             <span class="tok-comment">&lt;!-- cùng thư mục pages/ --&gt;</span>
&lt;a href="./gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;           <span class="tok-comment">&lt;!-- y hệt dòng trên --&gt;</span>
&lt;a href=&quot;/css/style.css"&gt;…&lt;/a&gt;                       <span class="tok-comment">&lt;!-- tính từ GỐC tên miền --&gt;</span>
&lt;a href="https://www.fpt.edu.vn/"&gt;FPTU&lt;/a&gt;           <span class="tok-comment">&lt;!-- tuyệt đối: trang của người khác --&gt;</span></code></pre>
<p>Trình duyệt "giải" đường dẫn tương đối thành URL đầy đủ bằng đúng chuẩn mà Node.js cũng dùng (<code>new URL(rel, base)</code>). Chạy chương trình <code>03-giai-duong-dan.mjs</code> để xem từng dòng; <code>base</code> là địa chỉ của trang đang viết:</p>
<div class="out">Trang hiện tại: https://clb.example/pages/lien-he.html
  gioi-thieu.html                → https://clb.example/pages/gioi-thieu.html
  ./gioi-thieu.html              → https://clb.example/pages/gioi-thieu.html
  ../index.html                  → https://clb.example/index.html
  ../../index.html               → https://clb.example/index.html
  ../css/style.css               → https://clb.example/css/style.css
  /css/style.css                 → https://clb.example/css/style.css
  #form                          → https://clb.example/pages/lien-he.html#form
  gioi-thieu.html#lich           → https://clb.example/pages/gioi-thieu.html#lich
  ?tab=2                         → https://clb.example/pages/lien-he.html?tab=2
  //cdn.example.net/a.js         → https://cdn.example.net/a.js
  https://fpt.edu.vn/            → https://fpt.edu.vn/
  mailto:clb@example.com         → mailto:clb@example.com
  tel:+84901234567               → tel:+84901234567</div>
<p>Đọc kết quả: <code>../../index.html</code> vẫn ra <code>https://clb.example/index.html</code> (không lên quá gốc). <code>#form</code> giữ nguyên trang và chỉ thêm phần neo. <code>?tab=2</code> giữ nguyên đường dẫn, đổi phần truy vấn. <code>//cdn.example.net/a.js</code> (hai dấu gạch chéo đầu) mượn giao thức của trang hiện tại. <code>mailto:</code> và <code>tel:</code> không phải đường dẫn tệp mà là "giao thức" mở ứng dụng thư/gọi điện.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ở máy em chạy, lên mạng thì hỏng".</strong> Ba nguyên nhân kinh điển, đều lỗi đường dẫn. <strong>(1) Đường dẫn của ổ đĩa:</strong> <code>href="C:&#92;Users&#92;An&#92;web&#92;index.html"</code> chỉ tồn tại trên laptop của An; ở máy khác (hay trên mạng) trình duyệt coi <code>C:</code> là một "giao thức" lạ — bạn sẽ thấy <code>c:/Users/An/…</code> trong kết quả bên dưới. <strong>(2) Hoa/thường:</strong> Windows và macOS (mặc định) không phân biệt <code>Logo.svg</code> với <code>logo.svg</code>, nhưng máy chủ Linux — nơi hầu hết website chạy — <em>có phân biệt</em>. Ở máy em thấy ảnh, đẩy lên server thì ảnh vỡ. <strong>(3) Khoảng trắng và dấu tiếng Việt:</strong> <code>ảnh đẹp.jpg</code> bị mã hoá thành <code>%E1%BA%A3nh%20%C4%91%E1%BA%B9p.jpg</code>, dễ sai, khó đọc. <em>Cách tránh:</em> tên tệp chỉ gồm <strong>chữ thường, không dấu, nối bằng gạch ngang</strong> (<code>anh-dep.jpg</code>), luôn dùng dấu <code>/</code> trong đường dẫn, luôn dùng đường dẫn tương đối, và chạy "người kiểm liên kết" (phần Chạy thử) trước khi nộp.</p></div>
<div class="out">--- Bẫy 3: đường dẫn Windows và tên có dấu/khoảng trắng ---
Trang hiện tại: https://clb.example/pages/lien-he.html
  C:/Users/An/web/index.html     → c:/Users/An/web/index.html
  ảnh đẹp.jpg                    → https://clb.example/pages/%E1%BA%A3nh%20%C4%91%E1%BA%B9p.jpg

Tên sau khi mã hoá: %E1%BA%A3nh%20%C4%91%E1%BA%B9p.jpg → nên đặt tên tệp là anh-dep.jpg</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dấu <code>/</code> ở đầu đường dẫn.</strong> <code>/css/style.css</code> nghĩa là "từ gốc của <em>tên miền</em>", không phải "từ gốc dự án của bạn". Hai tình huống làm nó sai: <strong>(a) mở tệp trực tiếp</strong> bằng cách nhấp đúp (địa chỉ dạng <code>file:///…</code>): gốc lúc này là gốc của <em>ổ đĩa</em>, nên <code>/css/style.css</code> thành <code>file:///css/style.css</code> — không có tệp nào ở đó, trang mất CSS; <strong>(b) site nằm trong thư mục con</strong> như GitHub Pages dạng <code>https://an.github.io/clb-web/</code>: gốc là <code>an.github.io</code>, không phải <code>an.github.io/clb-web</code>. Hai kết quả bên dưới chứng minh cả hai. Đồ án nhóm SWP391 hay dính đúng lỗi này khi triển khai.</p></div>
<div class="out">--- Bẫy 1: site đặt dưới thư mục con (GitHub Pages dạng /ten-repo/) ---
Trang hiện tại: https://an.github.io/clb-web/pages/lien-he.html
  /css/style.css                 → https://an.github.io/css/style.css
  ../css/style.css               → https://an.github.io/clb-web/css/style.css

--- Bẫy 2: mở tệp trực tiếp (file://) thay vì qua máy chủ ---
Trang hiện tại: file:///Users/an/clb-web/pages/lien-he.html
  /css/style.css                 → file:///css/style.css
  ../css/style.css               → file:///Users/an/clb-web/css/style.css</div>
<div class="callout ok"><strong>Mẹo.</strong> Có thể đặt <code>&lt;base href="…"&gt;</code> trong <code>head</code> để đổi "điểm xuất phát" của mọi đường dẫn tương đối — hữu ích khi triển khai ở thư mục con, nhưng dễ gây rối cho người mới và cho liên kết neo <code>#…</code>. Ở môn này: cứ dùng đường dẫn tương đối thuần, đừng dùng <code>base</code>. Chạy tệp qua máy chủ (Live Server, bài 1.5) thay vì nhấp đúp cũng giúp trình duyệt hành xử giống như khi lên mạng thật.</div>

<h3>Liên kết <code>&lt;a&gt;</code>: href, target, mailto, tel và neo #id</h3>
<p><code>&lt;a&gt;</code> (<em>anchor</em> — mỏ neo, thẻ liên kết) biến chữ hoặc ảnh thành thứ bấm được. Thuộc tính <code>href</code> (<em>hypertext reference</em> — tham chiếu siêu văn bản) là nơi liên kết đi tới. Một thẻ <code>a</code> <strong>không có</strong> <code>href</code> chỉ là "chỗ giữ chỗ", không bấm được. Hình dung đời thường: <code>href</code> như tấm biển chỉ đường ghi "Phòng Đào tạo → tầng 2" — chữ trên biển là chữ liên kết, chỗ biển chỉ tới là đích đến. <code>href</code> nhận nhiều dạng:</p>
<table>
  <thead><tr><th>Đi tới</th><th>Viết thế nào</th><th>Ghi chú</th></tr></thead>
  <tbody>
    <tr><td>Trang khác trong site</td><td><code>href="pages/lien-he.html"</code></td><td>Đường dẫn tương đối (phần trên).</td></tr>
    <tr><td>Trang của người khác</td><td><code>href="https://www.fpt.edu.vn/"</code></td><td>URL tuyệt đối, có <code>https://</code>. Thiếu giao thức thì trình duyệt hiểu là đường dẫn tương đối!</td></tr>
    <tr><td>Một chỗ trong cùng trang</td><td><code>href="#lich"</code></td><td>Nhảy tới phần tử có <code>id="lich"</code>.</td></tr>
    <tr><td>Một chỗ ở trang khác</td><td><code>href="gioi-thieu.html#lich"</code></td><td>Tải trang rồi cuộn tới <code>id="lich"</code>.</td></tr>
    <tr><td>Email</td><td><code>href="mailto:clb@example.com"</code></td><td>Mở ứng dụng thư. Thêm <code>?subject=…&amp;body=…</code> để điền sẵn.</td></tr>
    <tr><td>Điện thoại</td><td><code>href="tel:+84901234567"</code></td><td>Viết dạng quốc tế: <code>+84</code> thay cho số 0 đầu. Bấm trên điện thoại là gọi.</td></tr>
    <tr><td>Tệp để tải về</td><td><code>href="de-cuong.pdf" download</code></td><td>Thuộc tính <code>download</code> gợi ý trình duyệt tải về thay vì mở (chỉ có tác dụng với tệp cùng nguồn).</td></tr>
  </tbody>
</table>
<pre><code class="language-html">&lt;a href="pages/gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;
&lt;a href="pages/gioi-thieu.html#lich"&gt;Lịch sinh hoạt&lt;/a&gt;   <span class="tok-comment">&lt;!-- sang trang khác và cuộn tới #lich --&gt;</span>
&lt;a href="#lich"&gt;Nhảy tới lịch ở trang này&lt;/a&gt;
&lt;a href="mailto:clb@example.com?subject=H%E1%BB%8Fi%20v%E1%BB%81%20CLB"&gt;Gửi email&lt;/a&gt;
&lt;a href="tel:+84901234567"&gt;0901 234 567&lt;/a&gt;
&lt;a href="https://www.fpt.edu.vn/" target="_blank" rel="noopener noreferrer"&gt;FPT University&lt;/a&gt;</code></pre>
<p><strong>Chữ của liên kết (link text).</strong> Người dùng trình đọc màn hình thường gọi ra <em>danh sách mọi liên kết</em> của trang rồi lướt qua. Nếu danh sách là "bấm vào đây, bấm vào đây, xem thêm, xem thêm" thì họ không biết cái nào đi đâu. Hãy viết chữ <em>tự nói được đích đến</em>: "Xem lịch sinh hoạt", "Tải đề cương (PDF)". Với tiêu đề email, tiếng Việt có dấu phải được mã hoá phần trăm — chương trình 03 in ra đúng dòng <code>mailto</code> bên dưới (dùng <code>encodeURIComponent</code>):</p>
<div class="out">--- Các phần của một URL ---
  protocol  = https:
  host      = clb.example:8443
  pathname  = /pages/gioi-thieu.html
  search    = ?tab=2
  hash      = #lich

--- Dựng liên kết mailto có tiêu đề tiếng Việt ---
mailto:clb@example.com?subject=H%E1%BB%8Fi%20v%E1%BB%81%20CLB</div>

<h4>target và rel: mở tab mới, và vì sao phải kèm "noopener"</h4>
<p><code>target</code> chọn nơi mở liên kết: <code>_self</code> (mặc định, mở ngay tab này) hoặc <code>_blank</code> (mở tab mới). Dùng <code>_blank</code> cho liên kết ra ngoài site hoặc tài liệu dài mà người đọc sẽ quay lại; đừng dùng cho mọi liên kết, vì người dùng mất quyền tự chọn và người dùng đọc màn hình có thể không nhận ra họ vừa sang tab khác. Nếu dùng, hãy ghi chú trong chữ liên kết ("(mở tab mới)"). Hai giá trị còn lại dùng khi trang nằm trong <em>khung</em> (<code>&lt;iframe&gt;</code> — một trang nhúng trang khác, như cửa sổ nhỏ nằm trong cửa sổ): <code>_parent</code> mở ở khung <em>cha</em> (trang đang chứa khung hiện tại), còn <code>_top</code> mở ở <em>toàn bộ cửa sổ</em>, thoát khỏi mọi khung lồng nhau. Đề thi hay hỏi đủ bốn giá trị: <code>_self</code>, <code>_blank</code>, <code>_parent</code>, <code>_top</code>.</p>
<p><strong>Bọc ảnh hoặc cả khối.</strong> Nội dung của <code>&lt;a&gt;</code> không chỉ là chữ: bọc <code>&lt;img&gt;</code> thì ảnh thành nút bấm, ví dụ <code>&lt;a href="index.html"&gt;&lt;img src="logo.png" alt="Về trang chủ CLB"&gt;&lt;/a&gt;</code>. Khi ảnh là nội dung duy nhất của liên kết, <code>alt</code> <em>chính là</em> chữ của liên kết — hãy tả <em>đích đến</em> ("Về trang chủ CLB"), đừng tả hình. HTML5 còn cho bọc cả một khối (thẻ <code>a</code> bao quanh một <code>div</code>, như thẻ tin tức) miễn là bên trong không có liên kết hay nút khác.</p>
<p><code>rel</code> (<em>relationship</em> — mối quan hệ) mô tả quan hệ giữa hai trang. Hai giá trị đáng nhớ: <code>noopener</code> — trang mới mở <em>không</em> nhận được tham chiếu <code>window.opener</code> trỏ về trang của bạn; <code>noreferrer</code> — thêm nữa, không gửi địa chỉ trang bạn cho trang kia (tiêu đề <code>Referer</code> của HTTP, xem lại bài 1.5).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trang của bạn có liên kết ngoài</span><span class="lz-d"><code>target="_blank"</code> mà không có <code>noopener</code> (trên trình duyệt cũ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Người dùng bấm, tab mới mở</span><span class="lz-d">Trang kia (nếu có mã độc) nhận được <code>window.opener</code> — "tay nắm" vào tab cũ của bạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nó đổi địa chỉ tab cũ</span><span class="lz-d">Tab cũ lặng lẽ chuyển sang một trang đăng nhập giả.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Người dùng quay lại tab cũ</span><span class="lz-d">Tưởng bị đăng xuất, nhập mật khẩu vào trang giả → bị đánh cắp. Gọi là <em>reverse tabnabbing</em>.</span></div>
</div>
<p><strong>Góc kẻ xấu.</strong> Đây là kiểu tấn công có tên <em>reverse tabnabbing</em>, được OWASP mô tả. Ngày nay trình duyệt hiện đại đã tự coi <code>target="_blank"</code> như có <code>noopener</code>, nên lỗ hổng hẹp hơn xưa; nhưng vẫn nên <em>viết rõ</em> <code>rel="noopener noreferrer"</code> vì: bạn không kiểm soát trình duyệt của mọi người dùng, công cụ kiểm mã (và đề thi) vẫn hỏi, và với liên kết do <em>người dùng đăng</em> (bình luận, hồ sơ) còn nên thêm <code>nofollow ugc</code> để máy tìm kiếm không "tin" các liên kết đó (Google khuyến nghị).</p>

<h4>Neo #id: nhảy tới một chỗ trong trang</h4>
<p>Mọi phần tử đều có thể mang <code>id</code>. Liên kết <code>href="#lich"</code> cuộn trang tới phần tử có <code>id="lich"</code>; đây là cách làm mục lục "nhảy tới phần…" và nút "lên đầu trang". Quy tắc: (1) <code>id</code> phải <strong>duy nhất</strong> trong cả trang; (2) <strong>phân biệt hoa/thường</strong> — <code>#Lich</code> không tới được <code>id="lich"</code>; (3) nên đặt bằng chữ thường, không dấu, nối gạch ngang (<code>lich-sinh-hoat</code>); (4) <code>href="#"</code> hoặc <code>href="#top"</code> cuộn về đầu trang; (5) phần sau dấu <code>#</code> (gọi là <em>fragment</em> — mảnh) <strong>không được gửi lên máy chủ</strong>: nó chỉ dành cho trình duyệt cuộn trang. Nếu <code>id</code> không tồn tại, không có lỗi nào hiện ra — trang chỉ đứng yên, nên rất khó thấy (người kiểm liên kết ở phần sau bắt lỗi này).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng thẻ <code>a</code> làm nút bấm.</strong> Viết <code>&lt;a href="#" onclick="…"&gt;Lưu&lt;/a&gt;</code> để chạy một hành động là sai việc: thẻ <code>a</code> dành cho <em>đi tới địa chỉ</em>; hành động (lưu, gửi, mở hộp thoại) dùng <code>&lt;button&gt;</code>. Với <code>href="#"</code>, mỗi lần bấm trang còn nhảy về đầu và thêm <code>#</code> vào địa chỉ. Ngược lại, dùng <code>&lt;button&gt;</code> để chuyển trang cũng sai. Câu nhớ: <strong>đi tới nơi nào đó → a; làm việc gì đó → button</strong>.</p></div>

<h4>Góc kẻ xấu: href lấy từ người dùng (javascript:)</h4>
<p>Nhiều web cho người dùng nhập "website của tôi" rồi in ra <code>&lt;a href="…"&gt;</code>. Nếu kẻ xấu nhập <code>javascript:alert(1)</code> (hoặc mã tệ hơn: lấy cookie, gửi yêu cầu thay bạn), thì ai bấm liên kết sẽ chạy mã của kẻ xấu trên trang của bạn — đây là <strong>XSS</strong> (cross-site scripting: chèn mã chạy trên trang). Bộ lọc "cấm chuỗi bắt đầu bằng <code>javascript:</code>" <em>không đủ</em>: trình duyệt bỏ qua ký tự tab/xuống dòng nằm giữa chữ, nên <code>java&lt;tab&gt;script:…</code> vẫn chạy. Cách đúng: <strong>phân tích URL rồi chỉ cho phép giao thức an toàn</strong> (danh sách cho phép — allowlist), không dùng danh sách cấm.</p>
<pre><code class="language-javascript">function safeHref(input) {
  try {
    const u = new URL(input.trim());   <span class="tok-comment">// không có scheme → ném lỗi → null</span>
    return ['http:', 'https:'].includes(u.protocol) ? u.href : null;
  } catch { return null; }
}</code></pre>
<div class="out">"https://github.com/an"      ngây thơ cho qua: true  | safeHref: https://github.com/an
"javascript:alert(1)"        ngây thơ cho qua: false | safeHref: null
" JaVaScRiPt:alert(1)"       ngây thơ cho qua: false | safeHref: null
"java&#92;tscript:alert(1)"      ngây thơ cho qua: true  | safeHref: null
"data:text/html,&lt;b&gt;x&lt;/b&gt;"    ngây thơ cho qua: true  | safeHref: null
"www.example.com"            ngây thơ cho qua: true  | safeHref: null
"mailto:an@example.com"      ngây thơ cho qua: true  | safeHref: null</div>
<p>Cột "ngây thơ cho qua" (<code>true</code> = bộ lọc ngây thơ cho lọt) là bộ lọc cấm chuỗi <code>javascript:</code>: nó cho lọt <code>java&#92;tscript:…</code> (<code>true</code>) — còn <code>safeHref</code> trả <code>null</code> cho mọi thứ không phải http/https. Chương trình này in cả dòng <code>mailto:</code> bị từ chối: vì ở ô "website", ta chỉ muốn http/https. Hãy học thêm về XSS ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-7-dom-api">bài 3.7</a> và, nếu bạn học React, ở <a href="/courses/react/learn?lessonSlug=rx-13-4-bao-mat-i18n">React bài 13.4</a>.</p>


<h3>Ảnh <code>&lt;img&gt;</code>: alt, kích thước và định dạng</h3>
<p><code>&lt;img&gt;</code> (<em>image</em> — ảnh) là phần tử rỗng (bài 1.6: không có thẻ đóng). Nó cần ba thứ: <code>src</code> (<em>source</em> — nguồn: đường dẫn tới tệp ảnh), <code>alt</code> (<em>alternative text</em> — chữ thay thế) và nên có <code>width</code>/<code>height</code> (chiều rộng/cao). Thiếu <code>src</code> hay sai đường dẫn thì chỉ còn thấy chữ <code>alt</code> và một biểu tượng ảnh vỡ.</p>
<pre><code class="language-html">&lt;img src="img/banner.webp"
     alt="Dải màu xanh chuyển cam với các thanh chữ minh hoạ"
     width="800" height="300"
     loading="lazy" decoding="async"&gt;</code></pre>

<h4>alt: viết gì cho từng tình huống</h4>
<p><code>alt</code> là thứ <strong>trình đọc màn hình</strong> (phần mềm đọc to trang cho người khiếm thị — bài 1.8 sẽ học kỹ) đọc thay cho ảnh; cũng là chữ hiện ra khi ảnh không tải được, và là thứ máy tìm kiếm đọc để hiểu ảnh. Quy tắc gốc: <strong>hỏi "nếu ảnh biến mất, người đọc cần mất đi thông tin gì?" rồi viết đúng thông tin đó.</strong> Hình dung bạn đang gọi điện tả một tấm ảnh cho người bạn không nhìn được: bạn chỉ nói những gì họ <em>cần biết</em>, không đọc từng điểm ảnh — đó chính là <code>alt</code>. Cùng một ảnh, tuỳ vai trò mà alt khác nhau:</p>
<table>
  <thead><tr><th>Vai trò của ảnh</th><th>alt viết thế nào</th><th>Ví dụ</th></tr></thead>
  <tbody>
    <tr><td>Mang thông tin (ảnh chụp, biểu đồ)</td><td>Mô tả nội dung/ý nghĩa, ngắn gọn</td><td><code>alt="Biểu đồ cột: số thành viên CLB tăng qua từng học kỳ"</code></td></tr>
    <tr><td>Chỉ để trang trí</td><td><strong>alt rỗng</strong>: <code>alt=""</code> — người đọc màn hình bỏ qua. <em>Không được bỏ hẳn thuộc tính alt</em>.</td><td><code>&lt;img src="vien-trang-tri.svg" alt=""&gt;</code></td></tr>
    <tr><td>Nằm trong liên kết/nút</td><td>Nói liên kết <strong>đi đâu</strong>, không tả hình</td><td><code>&lt;a href="index.html"&gt;&lt;img src="logo.svg" alt="CLB Web FPTU — về trang chủ"&gt;&lt;/a&gt;</code></td></tr>
    <tr><td>Ảnh chứa chữ (logo, banner chữ)</td><td>Chép đúng chữ trong ảnh</td><td><code>alt="Hội thảo Web 2026 — đăng ký ngay"</code></td></tr>
    <tr><td>Ảnh phức tạp (sơ đồ, bản đồ)</td><td>alt ngắn nêu loại ảnh + mô tả đầy đủ ở văn bản kế bên hoặc trong <code>figcaption</code></td><td>xem phần <code>figure</code> bên dưới</td></tr>
  </tbody>
</table>
<p>Những điều <strong>không</strong> nên làm: bắt đầu bằng "Hình ảnh của…" hay "Ảnh…" (trình đọc đã tự báo đây là ảnh); nhồi từ khoá cho SEO ("giá rẻ giá rẻ khuyến mãi…"); đặt tên tệp làm alt (<code>alt="IMG_0042.jpg"</code>); chép cả đoạn văn dài. Và <code>alt</code> khác <code>title</code>: <code>title</code> chỉ là chú giải hiện khi rê chuột, không đáng tin cho người dùng bàn phím hay điện thoại — đừng dựa vào nó.</p>

<h4>width và height: chừa chỗ trước khi ảnh về</h4>
<p>Ảnh tải xong sau chữ. Nếu trình duyệt <em>chưa biết</em> ảnh cao bao nhiêu, nó xếp chữ ngay sát lên trên; khi ảnh về, ảnh chiếm chỗ và <strong>đẩy chữ xuống</strong> — người đọc đang đọc dở bị trôi mất dòng, hoặc bấm nhầm nút. Hiện tượng này gọi là <strong>layout shift</strong> (nhảy bố cục), và chỉ số đo nó, <strong>CLS</strong> (Cumulative Layout Shift), là một trong các <em>Core Web Vitals</em> mà Google đo (bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d7-4-seo-hieu-nang">A.4</a> sẽ học). Cách chữa chỉ là hai thuộc tính: khi có <code>width</code> và <code>height</code>, trình duyệt tính được <strong>tỉ lệ khung hình</strong> và giữ sẵn một khung đúng tỉ lệ ngay từ đầu. Giống như rạp chiếu phim giữ sẵn ghế cho khách trước khi họ tới: khách đến muộn không phải chen vào và đẩy cả hàng ghế.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thiếu width/height</span><span class="lz-t">1. Chữ hiện trước</span><span class="lz-d">Ảnh chưa về: khung cao 0, đoạn "bên dưới" nằm sát trên.</span></div>
  <div class="lz-step"><span class="lz-k">Thiếu width/height</span><span class="lz-t">2. Ảnh về → đẩy chữ xuống</span><span class="lz-d">Cả trang giật xuống một khoảng bằng chiều cao ảnh.</span></div>
  <div class="lz-step"><span class="lz-k">Có width/height</span><span class="lz-t">1. Giữ chỗ ngay</span><span class="lz-d">Khung 640×400 (tỉ lệ 8:5) có sẵn khi chữ hiện.</span></div>
  <div class="lz-step"><span class="lz-k">Có width/height</span><span class="lz-t">2. Ảnh về → chữ đứng yên</span><span class="lz-d">Ảnh lấp vào khung đã chừa; không có layout shift.</span></div>
</div>
<p>Điền <strong>kích thước thật của tệp ảnh</strong> (đơn vị là điểm ảnh, chỉ ghi số, không ghi <code>px</code>). Nếu muốn ảnh co theo màn hình, thêm CSS <code>img { max-width: 100%; height: auto; }</code> — khi đó <code>width</code>/<code>height</code> vẫn giữ tỉ lệ cho trình duyệt. Ảnh co giãn thật sự (<code>srcset</code>, <code>picture</code>, <code>object-fit</code>) là chuyện của <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-3-anh-chu-linh-hoat">bài 4.3</a>.</p>
<p><code>loading="lazy"</code> bảo trình duyệt chỉ tải ảnh khi người dùng sắp cuộn tới — tốt cho ảnh <em>ở dưới</em> màn hình đầu. <strong>Không</strong> đặt nó cho ảnh lớn đầu tiên nhìn thấy (ảnh banner): làm vậy là tự bắt ảnh quan trọng nhất tải chậm. <code>decoding="async"</code> cho phép giải mã ảnh không chặn phần còn lại của trang.</p>

<h4>Định dạng ảnh: JPG, PNG, GIF, SVG, WebP</h4>
<table>
  <thead><tr><th>Định dạng</th><th>Bản chất</th><th>Nền trong suốt</th><th>Dùng cho</th></tr></thead>
  <tbody>
    <tr><td>JPG / JPEG</td><td>Điểm ảnh, nén <em>mất chi tiết</em> (lossy)</td><td>Không</td><td>Ảnh chụp, chuyển màu mượt</td></tr>
    <tr><td>PNG</td><td>Điểm ảnh, nén <em>không mất</em> (lossless)</td><td>Có</td><td>Ảnh chụp màn hình, đồ hoạ cần nền trong suốt</td></tr>
    <tr><td>GIF</td><td>Tối đa 256 màu, có thể động</td><td>Có (1 mức)</td><td>Ảnh động đơn giản (ngày nay thường thay bằng video)</td></tr>
    <tr><td>SVG</td><td><strong>Vector</strong>: tệp văn bản mô tả hình vẽ</td><td>Có</td><td>Logo, biểu tượng, sơ đồ đơn giản — phóng cỡ nào cũng nét</td></tr>
    <tr><td>WebP</td><td>Điểm ảnh, hỗ trợ cả nén mất và không mất</td><td>Có</td><td>Thay thế JPG/PNG khi muốn nhẹ hơn; các trình duyệt phổ biến hiện nay đều mở được</td></tr>
  </tbody>
</table>
<p>Ảnh điểm ảnh (<em>raster</em>) là lưới các chấm màu: phóng to sẽ vỡ hạt. Ảnh vector (SVG) là <em>công thức</em> (một hình chữ nhật xanh, một hình tròn cam…): phóng to chỉ là vẽ lại, nên luôn nét, và rất nhẹ với hình đơn giản. Để thấy thật sự, chương trình <code>05-dinh-dang-anh.mjs</code> đo cùng một hình ở nhiều định dạng (PNG xuất từ Chrome; JPEG và WebP đều đặt chất lượng 80):</p>
<div class="out">Đồ hoạ phẳng (ít màu, mép sắc)  — tệp "do-hoa"
  .svg       485 byte      0.5 KB  ← nhỏ nhất
  .png      5976 byte      5.8 KB  (gấp 12.3 lần cái nhỏ nhất)
  .webp     2744 byte      2.7 KB  (gấp 5.7 lần cái nhỏ nhất)
  .jpg     15400 byte     15.0 KB  (gấp 31.8 lần cái nhỏ nhất)

Ảnh kiểu ảnh chụp (nhiễu, chuyển màu liên tục)  — tệp "anh-chup"
  .png    516664 byte    504.6 KB  (gấp 5.6 lần cái nhỏ nhất)
  .jpg    149400 byte    145.9 KB  (gấp 1.6 lần cái nhỏ nhất)
  .webp    91962 byte     89.8 KB  ← nhỏ nhất
</div>
<p>Đây là số đo trên máy mình; máy bạn có thể lệch chút nhưng <strong>thứ tự</strong> mới là điều cần nhớ (chất lượng hai bên đặt giống nhau chỉ để thấy xu hướng, không phải phép so sánh tuyệt đối). Ba bài học: <strong>(1)</strong> với đồ hoạ phẳng ít màu, SVG nhỏ nhất và nét nhất; <strong>(2)</strong> với "ảnh giống ảnh chụp" nhiều chi tiết, PNG nặng gấp nhiều lần JPG/WebP vì nó giữ nguyên từng điểm ảnh; <strong>(3)</strong> JPG trên đồ hoạ phẳng lại <em>nặng hơn</em> PNG và làm mờ mép chữ — chọn sai định dạng thì vừa nặng vừa xấu. Quy tắc chọn nhanh: <strong>logo/biểu tượng → SVG; ảnh chụp → WebP (hoặc JPG); ảnh chụp màn hình hoặc cần nền trong suốt → PNG hoặc WebP.</strong> (Ngoài giáo trình: còn định dạng AVIF nhẹ hơn nữa nhưng ít nơi hỗ trợ sâu bằng.)</p>
<div class="callout warn"><strong>Hai lưu ý an toàn/riêng tư.</strong> (1) Nhúng SVG bằng thẻ <code>&lt;img&gt;</code>: khi đó mã script bên trong SVG không chạy; nhưng SVG do <em>người dùng tải lên</em> mà bạn nhúng theo cách khác (mở trực tiếp, hay chèn thẳng vào trang) có thể chứa mã độc — phải lọc. (2) Ảnh chụp từ điện thoại thường mang theo <strong>dữ liệu EXIF</strong> (siêu dữ liệu), có thể gồm <em>toạ độ GPS nơi chụp</em>. Đăng ảnh nhà/phòng trọ nguyên bản lên mạng công khai là lộ địa chỉ; nhiều dịch vụ tự xoá EXIF, nhưng web của bạn thì nên tự xử lý nếu cho người dùng tải ảnh.</div>
<div class="note-ct"><strong>Ở web thật.</strong> Ảnh minh hoạ của bài học trên cuongthai.com được đặt ở <code>media.cuongthai.com</code> dưới dạng <code>.webp</code> (lưu ở dịch vụ lưu tệp Cloudflare R2): nhẹ hơn JPG/PNG mà vẫn nét. Mã nguồn web (Next.js) thường dùng component <code>Image</code> và <code>Link</code> của Next, nhưng cuối cùng trình duyệt vẫn nhận <code>&lt;img&gt;</code> và <code>&lt;a&gt;</code> mà bạn đang học.</div>

<h3><code>figure</code> và <code>figcaption</code>: ảnh kèm chú thích</h3>
<p><code>&lt;figure&gt;</code> (hình minh hoạ) bọc một nội dung <em>tự đứng được</em> mà văn bản chính có thể nhắc tới ("xem Hình 1") — thường là ảnh, nhưng cũng có thể là đoạn mã, biểu đồ, trích dẫn, bảng hay video. <code>&lt;figcaption&gt;</code> (<em>figure caption</em> — chú thích hình) là lời chú thích gắn với nó, đặt ở <strong>đầu hoặc cuối</strong> của <code>figure</code>. Hai thẻ này cho trình duyệt và trình đọc màn hình biết "ảnh và chữ này đi cùng nhau" — thứ mà hai thẻ <code>div</code> đặt cạnh nhau không nói được. Giống hình trong giáo trình: có số "Hình 1" và dòng chú thích dưới hình, để cả đoạn văn trích dẫn được.</p>
<pre><code class="language-html">&lt;figure&gt;
  &lt;img src="img/banner.webp" alt="Dải màu xanh chuyển cam với các thanh chữ minh hoạ" width="800" height="300"&gt;
  &lt;figcaption&gt;Hình 1. Banner của CLB (ảnh minh hoạ tự vẽ).&lt;/figcaption&gt;
&lt;/figure&gt;</code></pre>
<p><strong>alt và figcaption không thay nhau.</strong> <code>alt</code> là "ảnh này trông ra sao" dành cho người <em>không thấy</em> ảnh; <code>figcaption</code> là "ảnh này là gì, vì sao nó ở đây" dành cho <em>mọi người</em>. Đừng chép nguyên văn hai cái giống nhau (người đọc màn hình sẽ nghe hai lần). Và không phải ảnh nào cũng cần <code>figure</code>: ảnh trang trí hay logo trong menu thì không cần chú thích. Lưu ý đừng nhầm <code>figcaption</code> với <code>caption</code> — <code>caption</code> là tiêu đề của <em>bảng</em> (phần sau).</p>

<h3>Âm thanh và video: <code>audio</code>, <code>video</code>, <code>source</code>, <code>track</code></h3>
<p>Trước HTML5, muốn phát video phải cài thêm phần mềm (plugin). Nay chỉ cần hai thẻ: <code>&lt;audio&gt;</code> (âm thanh) và <code>&lt;video&gt;</code> (video). Chúng chứa các thẻ con: <code>&lt;source&gt;</code> (một phiên bản tệp), <code>&lt;track&gt;</code> (phụ đề/văn bản kèm) và <strong>nội dung dự phòng</strong> (chữ hiện ra nếu trình duyệt không hiểu thẻ).</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>&lt;video controls …&gt;</code></span><span class="lz-v">Khung phát: kích thước, poster, nút điều khiển.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;source src type&gt;</code> × N</span><span class="lz-v">Nhiều phiên bản tệp (MP4, WebM…). Trình duyệt lấy cái <em>đầu tiên nó phát được</em>.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;track kind srclang label&gt;</code> × N</span><span class="lz-v">Phụ đề / mô tả bằng tệp WebVTT (<code>.vtt</code>), mỗi ngôn ngữ một tệp.</span></div>
  <div class="lz-layer"><span class="lz-k">Chữ dự phòng</span><span class="lz-v">Trình duyệt quá cũ sẽ hiện chữ này (nên kèm liên kết tải tệp).</span></div>
</div>
<pre><code class="language-html">&lt;video controls width="640" height="360" poster="06-media/poster.jpg" preload="metadata" playsinline&gt;
  &lt;source src="06-media/demo.mp4" type="video/mp4"&gt;
  &lt;source src="06-media/demo.webm" type="video/webm"&gt;
  &lt;track kind="subtitles" src="06-media/phu-de-vi.vtt" srclang="vi" label="Tiếng Việt" default&gt;
  &lt;track kind="subtitles" src="06-media/phu-de-en.vtt" srclang="en" label="English"&gt;
  Trình duyệt của bạn không phát được video. &lt;a href="06-media/demo.mp4"&gt;Tải video MP4&lt;/a&gt;.
&lt;/video&gt;

&lt;audio controls preload="none"&gt;
  &lt;source src="06-media/am-thanh.mp3" type="audio/mpeg"&gt;
  &lt;source src="06-media/am-thanh.ogg" type="audio/ogg"&gt;
  Không phát được. &lt;a href="06-media/am-thanh.mp3"&gt;Tải MP3&lt;/a&gt;.
&lt;/audio&gt;</code></pre>
<table>
  <thead><tr><th>Thuộc tính</th><th>Tác dụng</th></tr></thead>
  <tbody>
    <tr><td><code>controls</code></td><td>Hiện thanh điều khiển (phát/dừng, âm lượng, thanh tua). Thiếu nó và không có JS thì người dùng không điều khiển được gì.</td></tr>
    <tr><td><code>poster="…"</code></td><td>Ảnh hiện trước khi bấm phát (chỉ cho <code>video</code>).</td></tr>
    <tr><td><code>preload</code></td><td><code>none</code> không tải trước · <code>metadata</code> chỉ tải thông tin (độ dài, kích thước) · <code>auto</code> để trình duyệt tự quyết. Gợi ý, không bắt buộc.</td></tr>
    <tr><td><code>loop</code>, <code>muted</code></td><td>Lặp lại; tắt tiếng sẵn.</td></tr>
    <tr><td><code>autoplay</code></td><td>Tự phát. Phần lớn trình duyệt <strong>chặn</strong> tự phát có tiếng; chỉ cho phép khi kèm <code>muted</code>. Đừng dùng với tiếng.</td></tr>
    <tr><td><code>playsinline</code></td><td>Trên iPhone, phát ngay trong trang thay vì bật toàn màn hình.</td></tr>
    <tr><td><code>width</code>, <code>height</code></td><td>Giống ảnh: chừa chỗ trước, tránh nhảy bố cục.</td></tr>
  </tbody>
</table>
<p><strong>Vì sao phải có nhiều <code>&lt;source&gt;</code>.</strong> Tệp video là một "hộp" (<em>container</em>: MP4, WebM) chứa luồng hình đã nén bằng một <em>codec</em> (bộ mã hoá, ví dụ H.264 hay VP9) và luồng tiếng (AAC, Opus). Các trình duyệt khác nhau hiểu những bộ khác nhau. Bạn liệt kê vài phiên bản, ghi <code>type</code> (kiểu MIME — nhãn cho biết kiểu tệp, như <code>video/mp4</code>, <code>video/webm</code>) để trình duyệt <em>tự bỏ qua cái nó không phát được mà không tải về</em>, và nó dùng cái đầu tiên chạy được. MP4 (H.264 + AAC) là lựa chọn phổ biến nhất; WebM (VP9 + Opus) là phương án mở dự phòng.</p>

<h4>track: phụ đề và vì sao nó không phải "trang trí"</h4>
<p><code>&lt;track&gt;</code> trỏ tới một tệp <strong>WebVTT</strong> (<code>.vtt</code>) — tệp chữ rất đơn giản: dòng đầu <code>WEBVTT</code>, rồi từng "câu" gồm thời gian bắt đầu <code>--&gt;</code> kết thúc và lời. Thuộc tính <code>kind</code>: <code>subtitles</code> (dịch lời thoại), <code>captions</code> (lời thoại <em>và</em> tiếng động quan trọng, dành cho người điếc/nghe kém), <code>descriptions</code> (mô tả hình ảnh cho người khiếm thị), <code>chapters</code> (mục lục), <code>metadata</code> (dữ liệu cho mã JS). <code>srclang</code> là mã ngôn ngữ (<code>vi</code>, <code>en</code>), <code>label</code> là tên hiện trong menu CC, <code>default</code> chọn sẵn một bản.</p>
<pre><code class="language-text">WEBVTT

00:00:00.000 --&gt; 00:00:01.500
Đây là video thử nghiệm dài ba giây.

00:00:01.500 --&gt; 00:00:03.000
Bạn đang thấy bảng thử màu của ffmpeg.</code></pre>
<p>Theo hướng dẫn WCAG (bài 1.8 học kỹ hơn): video thu sẵn có tiếng cần <strong>phụ đề</strong> (tiêu chí 1.2.2, mức A), và âm thanh tự phát quá vài giây phải có cách dừng/tắt (tiêu chí 1.4.2). Với podcast/âm thanh thuần, hãy kèm <strong>bản chép lời (transcript)</strong> bằng chữ. Hình dung phụ đề phim chiếu rạp hay xem video khi tắt tiếng ở căng-tin: không có chữ thì mất cả nội dung. Phụ đề còn giúp người xem trong thư viện, trên xe buýt, hoặc người học tiếng Anh (như bạn với video Coursera!). <em>Lưu ý khi tự thử:</em> trình duyệt chỉ nạp tệp <code>.vtt</code> khi trang được phục vụ qua máy chủ (như Live Server); nếu nhấp đúp mở tệp, một số trình duyệt không hiện phụ đề.</p>
<p><strong>Video từ YouTube</strong> thường nhúng bằng thẻ <code>iframe</code> (khung nhúng trang khác). Hãy luôn đặt <code>title</code> mô tả khung và <code>loading="lazy"</code>:</p>
<pre><code class="language-html">&lt;iframe src="https://www.youtube.com/embed/MA_ID_VIDEO" title="Giới thiệu CLB Web FPTU" width="560" height="315" loading="lazy" allowfullscreen&gt;&lt;/iframe&gt;
<span class="tok-comment">&lt;!-- MA_ID_VIDEO là chỗ trống để bạn điền mã video thật --&gt;</span></code></pre>
<p>Đừng nhét video nặng vào kho mã Git của dự án (GitHub giới hạn kích thước tệp, và mỗi lần ai đó clone là tải lại cả đống): hãy để video ở YouTube/dịch vụ lưu tệp/CDN (<em>content delivery network</em> — mạng máy chủ phân phối tệp, đặt bản sao gần người dùng nên tải nhanh) rồi chỉ nhúng hoặc liên kết. Ngược lại, chỉ giữ trong site các đoạn ngắn, nhẹ (như video minh hoạ vài giây) và luôn nén lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — video/âm thanh tự phát có tiếng, và thiếu phụ đề.</strong> Hai lỗi thường gặp ở đồ án: (1) viết <code>autoplay</code> cho nhạc nền — trình duyệt chặn (nên nhạc không chạy) hoặc, nếu chạy được, người dùng giật mình tắt cả tab; (2) đưa video có lời nói mà không có <code>track</code> — người điếc, người xem im lặng và người nghe không rõ đều mất nội dung. Cách làm đúng: không autoplay có tiếng; <code>controls</code> luôn bật; có phụ đề hoặc ít nhất bản chép lời.</p></div>


<h3>Bảng <code>table</code>: dữ liệu có hàng và cột</h3>
<p>Bảng dùng cho <strong>dữ liệu có hai chiều</strong>: bảng điểm, thời khoá biểu, bảng giá, lịch sinh hoạt. Hãy nghĩ tới thời khoá biểu trên FLM: mỗi ô có nghĩa nhờ <em>đầu hàng</em> (thứ mấy) và <em>đầu cột</em> (tiết mấy). Giống bảng điểm in trên giấy: mắt dò theo hàng (tên môn) và cột (lần thi) để tìm ra một con số. Một bảng đúng chuẩn gồm các phần sau:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>&lt;table&gt;</code></span><span class="lz-v">Toàn bộ bảng.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;caption&gt;</code></span><span class="lz-v">Tiêu đề của bảng — phải là <em>con đầu tiên</em> của <code>table</code>. Giúp mọi người (và trình đọc màn hình) biết bảng nói về gì.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;thead&gt;</code></span><span class="lz-v">Phần đầu: hàng tiêu đề cột.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;tbody&gt;</code></span><span class="lz-v">Phần thân: các hàng dữ liệu.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;tfoot&gt;</code></span><span class="lz-v">Phần chân (tuỳ chọn): tổng, ghi chú. Đặt sau <code>tbody</code>.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>&lt;tr&gt;</code> → <code>&lt;th&gt;</code> / <code>&lt;td&gt;</code></span><span class="lz-v">Mỗi <code>tr</code> (table row) là một hàng; bên trong là các ô: <code>th</code> (table header — ô <em>tiêu đề</em>) và <code>td</code> (table data — ô <em>dữ liệu</em>).</span></div>
</div>
<pre><code class="language-html">&lt;table&gt;
  &lt;caption&gt;Lịch sinh hoạt CLB tuần 1&lt;/caption&gt;
  &lt;thead&gt;
    &lt;tr&gt;
      &lt;th rowspan="2" scope="col"&gt;Buổi&lt;/th&gt;
      &lt;th colspan="2" scope="colgroup"&gt;Nội dung&lt;/th&gt;
    &lt;/tr&gt;
    &lt;tr&gt;
      &lt;th scope="col"&gt;Chủ đề&lt;/th&gt;
      &lt;th scope="col"&gt;Phòng&lt;/th&gt;
    &lt;/tr&gt;
  &lt;/thead&gt;
  &lt;tbody&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Thứ 2&lt;/th&gt;&lt;td&gt;HTML&lt;/td&gt;&lt;td&gt;Alpha 201&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Thứ 4&lt;/th&gt;&lt;td&gt;CSS&lt;/td&gt;&lt;td&gt;Alpha 305&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;th scope="row"&gt;Thứ 6&lt;/th&gt;&lt;td colspan="2"&gt;Nghỉ — thi giữa kỳ&lt;/td&gt;&lt;/tr&gt;
  &lt;/tbody&gt;
  &lt;tfoot&gt;
    &lt;tr&gt;&lt;td colspan="3"&gt;Giờ sinh hoạt: 18:00–20:00&lt;/td&gt;&lt;/tr&gt;
  &lt;/tfoot&gt;
&lt;/table&gt;</code></pre>
<p><strong><code>scope</code> là gì?</strong> Nó nói ô tiêu đề <code>th</code> áp cho cái gì: <code>col</code> (cả cột bên dưới), <code>row</code> (cả hàng bên phải), <code>colgroup</code>/<code>rowgroup</code> (một nhóm cột/hàng). Nhờ đó trình đọc màn hình, khi người dùng di chuyển qua ô "HTML", có thể đọc kèm "Chủ đề" và "Thứ 2" — thay vì đọc một dãy chữ rời rạc. Bảng quá phức tạp (tiêu đề lồng nhiều tầng) thì dùng thêm thuộc tính <code>headers</code> trỏ tới <code>id</code> của các ô tiêu đề; ở mức môn này chỉ cần <code>scope</code> đúng.</p>

<h4>colspan và rowspan: gộp ô, và cách đếm lưới</h4>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>colspan="2"</code></span><span class="v">Ô trải <strong>ngang</strong> qua 2 <em>cột</em> (column = cột). Hàng đó viết <em>ít ô hơn</em> mã.</span></div>
  <div class="kv"><span class="k"><code>rowspan="2"</code></span><span class="v">Ô trải <strong>dọc</strong> xuống 2 <em>hàng</em> (row = hàng). Các hàng bên dưới viết <em>bớt một ô</em> ở đúng cột đó, vì chỗ ấy đã bị chiếm.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đi từng hàng, trái → phải</span><span class="lz-d">Đặt mỗi ô vào ô lưới trống đầu tiên của hàng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ô có colspan = n</span><span class="lz-d">Chiếm n ô lưới liền nhau trong cùng hàng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ô có rowspan = m</span><span class="lz-d">Chiếm cùng cột ở m hàng liên tiếp — hàng dưới phải <em>bỏ qua</em> các ô lưới đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Số cột = hàng đầy nhất</span><span class="lz-d">Mỗi hàng phải lấp đủ đúng số cột, không thừa không thiếu.</span></div>
</div>
<p>Chương trình <code>07-luoi-bang.mjs</code> làm đúng các bước trên với mã bảng bên trên và in ra lưới. Ký hiệu <code>← gộp</code> là ô bị ô bên trái trải ngang tới; <code>↑ gộp</code> là ô bị ô bên trên trải dọc xuống:</p>
<div class="out">Bảng 1 (lấy từ 07-bang.html): 6 hàng × 3 cột
  hàng 1 | Buổi      | Nội dung  | ← gộp     
  hàng 2 | ↑ gộp     | Chủ đề    | Phòng     
  hàng 3 | Thứ 2     | HTML      | Alpha 201 
  hàng 4 | Thứ 4     | CSS       | Alpha 305 
  hàng 5 | Thứ 6     | Nghỉ — th | ← gộp     
  hàng 6 | Giờ sinh  | ← gộp     | ← gộp     
  Không có cảnh báo.</div>
<p>Đọc kết quả: bảng có <strong>6 hàng × 3 cột</strong> (thead 2 hàng + tbody 3 hàng + tfoot 1 hàng). "Buổi" chiếm hàng 1–2 của cột 1 (<code>rowspan="2"</code>), nên hàng 2 chỉ viết <em>hai</em> ô ("Chủ đề", "Phòng"). "Nội dung" chiếm cột 2–3 của hàng 1 (<code>colspan="2"</code>). Cùng chương trình bắt lỗi khi bạn đếm sai:</p>
<div class="out">Bảng sai (hàng so le): 3 hàng × 4 cột
  hàng 1 | A         | B         | C         | (trống)   
  hàng 2 | 1         | 2         | (trống)   | (trống)   
  hàng 3 | 3         | 4         | 5         | 6         
  ⚠ hàng 1: thiếu ô ở cột 4 (hàng ngắn hơn các hàng khác)
  ⚠ hàng 2: thiếu ô ở cột 3 (hàng ngắn hơn các hàng khác)
  ⚠ hàng 2: thiếu ô ở cột 4 (hàng ngắn hơn các hàng khác)
…
Bảng rowspan tràn: 3 hàng × 2 cột
  hàng 1 | X         | 1         
  hàng 2 | ↑ gộp     | 2         
  hàng 3 | ↑ gộp     | (trống)   
  ⚠ rowspan kéo dài quá hàng cuối: bảng có 2 hàng nhưng lưới cần 3
  ⚠ hàng 3: thiếu ô ở cột 2 (hàng ngắn hơn các hàng khác)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đếm sai ô khi dùng rowspan/colspan.</strong> Hai lỗi hay gặp: (1) quên rằng ô <code>rowspan</code> ở hàng trên đã chiếm chỗ, nên viết <em>đủ</em> ô ở hàng dưới → bảng bị lệch, một ô tràn sang cột thừa; (2) <code>rowspan</code> lớn hơn số hàng còn lại (bảng "rowspan tràn" ở trên) — trình duyệt tự cắt cho vừa nhưng đó vẫn là lỗi mã mà validator báo. Trong đề thi, câu "bảng có mấy cột?" <strong>không</strong> được đếm số ô của hàng đầu tiên: phải tính cả <code>colspan</code> và các ô bị <code>rowspan</code> chiếm. Ghi nhớ: <strong>col = cột = ngang; row = hàng = dọc</strong>.</p></div>
<p><strong>Vài quy tắc khác.</strong> (1) Trình duyệt tự thêm <code>tbody</code> nếu bạn quên (bài 1.6) — nên tự viết. (2) Viền, khoảng cách, màu nền của bảng làm bằng <strong>CSS</strong> (<code>border</code>, <code>border-collapse</code>, <code>padding</code>); các thuộc tính cũ <code>border</code>, <code>cellpadding</code>, <code>bgcolor</code>, <code>width</code> trên thẻ bảng đã lỗi thời. (3) Đừng dùng ô trống hay <code>&lt;br&gt;</code> để "tạo khoảng cách": dùng <code>padding</code>/<code>margin</code>. (4) Đừng lồng bảng trong bảng. (5) Bảng rộng trên điện thoại: bọc trong một <code>div</code> có CSS <code>overflow-x: auto</code> để bảng cuộn ngang thay vì làm cả trang tràn (tệp <code>07-bang.html</code> có ví dụ).</p>

<h3>Vì sao không dùng bảng để dàn trang</h3>
<p>Những năm 1990, HTML chưa có công cụ dàn trang và CSS còn chưa được trình duyệt hỗ trợ đồng đều. Người ta "mượn" bảng: một bảng lớn có viền vô hình, mỗi ô là một vùng (đầu trang, cột bên, nội dung, chân trang), kèm những ảnh GIF trong suốt 1 điểm ảnh để canh khoảng cách. Nó chạy được — nhưng đó là <em>mẹo của thời thiếu công cụ</em>, không phải cách làm đúng. Ngày nay có Flexbox và Grid (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-10-flexbox">bài 2.10</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-11-grid">bài 2.11</a>) làm đúng việc đó.</p>
<table>
  <thead><tr><th>Lý do</th><th>Chuyện gì xảy ra khi dàn trang bằng bảng</th></tr></thead>
  <tbody>
    <tr><td>Sai ý nghĩa</td><td><code>table</code> nói với trình duyệt/trình đọc màn hình "đây là <em>dữ liệu</em> có hàng và cột". Một số phần mềm đọc đoán được đây chỉ là bảng bố cục, số khác thì không — người nghe có thể bị báo "bảng, 3 hàng, 2 cột" cho thứ chẳng phải dữ liệu và bị đọc từng ô như một ma trận. Dùng đúng thẻ thì khỏi phải đoán.</td></tr>
    <tr><td>Không co giãn (responsive)</td><td>Cột cứng (ví dụ cột bên rộng 220 px) không biết xếp chồng trên điện thoại; nội dung bị bóp hẹp hoặc trang tràn ngang. Với Grid chỉ cần một <code>@media</code> để đổi sang một cột.</td></tr>
    <tr><td>Trộn cấu trúc với trình bày</td><td>Mã đầy <code>width</code>, <code>bgcolor</code>, <code>cellspacing</code> (thuộc tính trình bày đã lỗi thời). Muốn đổi bố cục là phải đập mã HTML, thay vì sửa vài dòng CSS.</td></tr>
    <tr><td>Thứ tự mã bị ép theo ô</td><td>Cột bên nằm trước nội dung trong mã thì người đọc màn hình nghe cột bên trước. Với CSS, bạn chọn thứ tự <em>mã</em> tốt nhất cho người nghe, rồi sắp vị trí <em>hiển thị</em> độc lập.</td></tr>
  </tbody>
</table>
<p>Cùng một bố cục (đầu trang, cột bên, nội dung, chân trang), hai cách viết — thấy ngay mã nào sạch hơn:</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- CÁCH CŨ — đừng làm (08-dan-trang-bang.html) --&gt;</span>
&lt;table width="100%" cellspacing="0"&gt;
  &lt;tr&gt;&lt;td colspan="2" bgcolor="#dbe7ff"&gt;Đầu trang&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;
    &lt;td width="220" bgcolor="#f2f2f2"&gt;Cột bên&lt;/td&gt;
    &lt;td&gt;Nội dung chính&lt;/td&gt;
  &lt;/tr&gt;
  &lt;tr&gt;&lt;td colspan="2" bgcolor="#dbe7ff"&gt;Chân trang&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;</code></pre>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- CÁCH ĐÚNG — thẻ ngữ nghĩa + CSS Grid (08-dan-trang-css.html) --&gt;</span>
&lt;div class="trang"&gt;
  &lt;header&gt;Đầu trang&lt;/header&gt;
  &lt;aside&gt;Cột bên&lt;/aside&gt;
  &lt;main&gt;Nội dung chính&lt;/main&gt;
  &lt;footer&gt;Chân trang&lt;/footer&gt;
&lt;/div&gt;

&lt;style&gt;
  .trang { display: grid; grid-template-columns: 220px 1fr; }
  /* .trang: chia khung thành lưới; cột 1 rộng đúng 220px, cột 2 lấy phần còn lại (1fr = một phần chỗ trống) */
  header, footer { grid-column: 1 / -1; }
  /* grid-column: 1 / -1 = trải từ đường kẻ đầu tiên tới đường kẻ cuối cùng, tức chiếm cả hai cột */
  @media (max-width: 600px) { .trang { grid-template-columns: 1fr; } }
  /* @media: luật chỉ áp dụng khi màn hình rộng tối đa 600px (điện thoại) — lúc đó chỉ còn một cột nên các khối xếp chồng */
&lt;/style&gt;</code></pre>
<p>Sơ đồ lưới 3 hàng × 2 cột mà đoạn CSS trên tạo ra (mỗi ô ghi thẻ nào ngồi ở đó):</p>
<table>
  <thead><tr><th>Hàng</th><th>Cột 1 (220px)</th><th>Cột 2 (1fr — phần còn lại)</th></tr></thead>
  <tbody>
    <tr><td>1</td><td colspan="2"><code>&lt;header&gt;</code> — trải cả hai cột (<code>grid-column: 1 / -1</code>)</td></tr>
    <tr><td>2</td><td><code>&lt;aside&gt;</code> (cột bên)</td><td><code>&lt;main&gt;</code> (nội dung chính)</td></tr>
    <tr><td>3</td><td colspan="2"><code>&lt;footer&gt;</code> — trải cả hai cột</td></tr>
  </tbody>
</table>
<p>Bên phải: các thẻ <code>header</code>, <code>aside</code>, <code>main</code>, <code>footer</code> đã nói rõ vai trò (bài 1.6); CSS lo vị trí; một dòng <code>@media</code> làm trang xếp chồng trên màn hẹp. (Bạn chưa học Grid — chỉ cần đọc hiểu đại ý; bài 2.11 sẽ dạy từng dòng.) <strong>Ngoại lệ có thật:</strong> thư email HTML. Nhiều phần mềm đọc email hỗ trợ CSS rất hạn chế nên dân làm email vẫn dùng bảng để dàn bố cục — khi đó thêm <code>role="presentation"</code> vào <code>table</code> để báo "đây chỉ là khung bố cục, không phải dữ liệu". Với trang web, không có ngoại lệ nào.</p>
<div class="callout ok"><strong>Quy tắc chốt:</strong> hỏi "nếu bỏ viền đi, người ta vẫn cần cột và hàng để hiểu nội dung không?" Có (bảng điểm, bảng giá) → <code>table</code>. Không (chỉ để xếp khối cạnh nhau) → CSS.</div>

<h3>Chạy thử từng bước: nhìn thấy đường dẫn, ảnh, media và bảng trên máy bạn</h3>
<p>Chuẩn bị: VS Code + Chrome (hoặc Edge) + Node.js, thư mục mới <code>wed201c-bai1-7</code>, mở trang bằng Live Server như bài 1.5 (Mac/Windows giống nhau; mở DevTools bằng <code>F12</code> hoặc <code>Cmd+Option+I</code> trên Mac). Toàn bộ tệp mẫu có sẵn trong thư mục của bài; bạn gõ lại từng tệp để tay nhớ.</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CLB Web FPTU — Trang chủ&lt;/title&gt;
  &lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;header&gt;
    &lt;a href="index.html"&gt;&lt;img src="img/logo.svg" alt="CLB Web FPTU — về trang chủ" width="120" height="40"&gt;&lt;/a&gt;
    &lt;nav aria-label="Menu chính"&gt;
      &lt;ul&gt;
        &lt;li&gt;&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="pages/gioi-thieu.html"&gt;Giới thiệu&lt;/a&gt;&lt;/li&gt;
        &lt;li&gt;&lt;a href="pages/lien-he.html"&gt;Liên hệ&lt;/a&gt;&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/nav&gt;
  &lt;/header&gt;
  &lt;main&gt;
    &lt;h1&gt;CLB Web FPTU&lt;/h1&gt;
    &lt;figure&gt;
      &lt;img src="img/banner.webp" alt="Dải màu xanh chuyển cam với các thanh chữ minh hoạ" width="800" height="300"&gt;
      &lt;figcaption&gt;Hình 1. Banner của CLB (ảnh minh hoạ tự vẽ).&lt;/figcaption&gt;
    &lt;/figure&gt;
    &lt;p&gt;Chào mừng bạn! Xem &lt;a href="pages/gioi-thieu.html#lich"&gt;lịch sinh hoạt&lt;/a&gt; hoặc &lt;a href="pages/lien-he.html"&gt;liên hệ&lt;/a&gt; với chúng mình.&lt;/p&gt;
  &lt;/main&gt;
  &lt;footer&gt;&lt;p&gt;&amp;copy; 2026 CLB Web FPTU&lt;/p&gt;&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dựng site đúng: thư mục <code>01-site-dung</code></div><div class="lz-nsub">Tạo cây thư mục như sơ đồ ở trên (<code>index.html</code> ở trên; <code>pages/</code>, <code>css/</code>, <code>img/</code>), gõ trang chủ như mã trên, rồi hai trang trong <code>pages/</code> theo tệp mẫu (đường dẫn có <code>../</code>). Mở <code>index.html</code> bằng Live Server, bấm qua ba trang. Thấy: logo, banner có chú thích, bảng lịch ở trang Giới thiệu, menu đúng ở cả ba trang.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DevTools → Network: mọi dòng đều xanh</div><div class="lz-nsub">Mở tab <strong>Network</strong>, bấm F5. Mỗi tệp (trang, CSS, logo, banner) là một dòng, cột <em>Status</em> là <strong>200</strong>. Rê vào ảnh trong tab <strong>Elements</strong>: hộp nhỏ hiện kích thước hiển thị và kích thước gốc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Làm hỏng cố ý một đường dẫn</div><div class="lz-nsub">Trong <code>pages/lien-he.html</code> đổi <code>../css/style.css</code> thành <code>css/style.css</code>, lưu. Thấy: trang mất kiểu (chữ "trần"). Network có dòng <strong>đỏ</strong> status <strong>404</strong> cho <code>pages/css/style.css</code> — chính là đường dẫn trình duyệt đã giải ra. Sửa lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy chương trình giải đường dẫn</div><div class="lz-nsub">Trong terminal: <code>node 03-giai-duong-dan.mjs</code>. Đối chiếu từng dòng với phần "Đường dẫn" ở trên; sửa <code>base</code> thành địa chỉ trang của bạn và thử đường dẫn khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Người kiểm liên kết bắt lỗi site hỏng</div><div class="lz-nsub"><code>node 04-kiem-site.mjs</code> (kèm đường dẫn thư mục để kiểm site của bạn). Thấy: site đúng báo 0 lỗi; site <code>02-site-hong</code> báo lỗi hoa/thường, khoảng trắng, thiếu tệp, neo sai, đường dẫn ổ đĩa… (kết quả ngay bên dưới). Mở từng tệp trong <code>02-site-hong</code> và sửa tới khi 0 lỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ảnh: <code>05-anh.html</code> và giả lập mạng chậm</div><div class="lz-nsub">Mở <code>05-anh.html</code>: năm tình huống alt — mục 4 cố ý sai đường dẫn nên hiện <em>chữ alt</em> cạnh biểu tượng ảnh vỡ. Rồi mở <code>05-anh-thieu-kich-thuoc.html</code>, trong Network chọn <strong>Throttling → Slow 4G</strong> (hoặc Slow 3G tuỳ bản Chrome), bấm F5: đoạn "DƯỚI ảnh" bị đẩy xuống khi ảnh về ở nửa trên, còn ở nửa dưới (có width/height) thì đứng yên. Chạy <code>node 05-dinh-dang-anh.mjs</code> xem kích thước các định dạng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Media: <code>06-media.html</code></div><div class="lz-nsub">Mở bằng Live Server: có trình phát âm thanh và video với ảnh poster. Bấm nút <strong>CC</strong> (hoặc menu ⋮ → Phụ đề) chọn "Tiếng Việt" hoặc "English". Trong Network, ở Chrome thường chỉ thấy <code>demo.mp4</code> được tải, không thấy <code>demo.webm</code> (vì mp4 đứng trước và phát được). Thử xoá dòng <code>source</code> mp4 để xem nó chuyển sang webm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Bảng: <code>07-bang.html</code> + <code>node 07-luoi-bang.mjs</code></div><div class="lz-nsub">Thấy: ô "Buổi" cao hai hàng, ô "Nội dung" rộng hai cột, hàng "Thứ 6" gộp hai cột. Trong Elements, chọn một ô bất kỳ rồi xem thuộc tính <code>rowspan</code>/<code>colspan</code>. Rồi so với lưới in ra từ Node. Thử đổi <code>colspan="2"</code> ở hàng Thứ 6 thành <code>colspan="3"</code> và chạy lại chương trình: nó báo lệch.</div></div></div>
  <div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Bảng dàn trang so với CSS: <code>08-…</code></div><div class="lz-nsub">Mở <code>08-dan-trang-bang.html</code> và <code>08-dan-trang-css.html</code>. Bấm biểu tượng thiết bị trong DevTools (<code>Ctrl+Shift+M</code>, Mac: <code>Cmd+Shift+M</code>), chọn màn hẹp ~360 px. Trang bảng: cột bên vẫn chiếm 220 px, cột nội dung bị bóp hẹp. Trang CSS: cột bên tự xếp chồng lên trên.</div></div></div>
</div>
<div class="out">== 01-site-dung: 3 trang, 26 đường dẫn đã kiểm ==
Kết quả: 0 lỗi, 0 cảnh báo

== 02-site-hong: 3 trang, 15 đường dẫn đã kiểm ==
  LỖI  index.html: img "img/Logo.svg" — không có tệp img/Logo.svg (có "logo.svg" — sai hoa/thường)
  LỖI  index.html: a "pages/gioi thieu.html" — có khoảng trắng trong đường dẫn
  LỖI  index.html: a "pages/gioi thieu.html" — không có tệp pages/gioi thieu.html
  LỖI  index.html: img "img/banner.png" — không có tệp img/banner.png
  LỖI  index.html: a "pages/gioi-thieu.html#lich-sinh-hoat" — pages/gioi-thieu.html không có phần tử id="lich-sinh-hoat"
  LỖI  index.html: img "img/banner.png" — thiếu alt
  LỖI  pages/lien-he.html: link "css/style.css" — không có tệp pages/css/style.css
  LỖI  pages/lien-he.html: a "C:&#92;Users&#92;An&#92;web&#92;index.html" — đường dẫn tuyệt đối của ổ đĩa, chỉ chạy trên máy bạn
  LỖI  pages/lien-he.html: a "#lien-hee" — pages/lien-he.html không có phần tử id="lien-hee"
  cảnh báo  index.html: a "/pages/lien-he.html" — đường dẫn bắt đầu bằng "/" chỉ đúng khi site nằm ở gốc tên miền
  cảnh báo  index.html: img "img/banner.png" — thiếu width/height (trang dễ bị nhảy bố cục)
  cảnh báo  pages/gioi-thieu.html: a "../index.html" — liên kết chỉ chứa ảnh có alt="" nên không có tên cho trình đọc màn hình
  cảnh báo  pages/gioi-thieu.html: table — thiếu &lt;caption&gt;
  cảnh báo  pages/gioi-thieu.html: table — có &lt;th&gt; không có scope
  cảnh báo  pages/lien-he.html: a "https://www.fpt.edu.vn/" — target="_blank" nên kèm rel="noopener noreferrer"
Kết quả: 9 lỗi, 6 cảnh báo</div>
<p>Phần cốt lõi của "người kiểm liên kết" là hàm kiểm một tệp có <em>thật sự</em> tồn tại với đúng chữ hoa/thường — vì máy Mac/Windows của bạn "tha" lỗi này nhưng server Linux thì không:</p>
<pre><code class="language-javascript">function tonTai(root, relPath) {
  let cur = root;
  for (const seg of relPath.split('/').filter(Boolean)) {
    const ten = fs.existsSync(cur) &amp;&amp; fs.statSync(cur).isDirectory() ? fs.readdirSync(cur) : [];
    if (ten.includes(seg)) { cur = path.join(cur, seg); continue; }   <span class="tok-comment">// khớp CHÍNH XÁC từng đoạn</span>
    const gan = ten.find((x) =&gt; x.toLowerCase() === seg.toLowerCase());
    return { ok: false, goiY: gan ? 'có "' + gan + '" — sai hoa/thường' : null };
  }
  return { ok: true };
}</code></pre>
<p>Đọc kết quả ở trên: mỗi dòng <code>LỖI</code> khớp một mẹo bạn vừa học — <code>img/Logo.svg</code> (hoa/thường), <code>gioi thieu.html</code> (khoảng trắng), <code>#lien-hee</code> (neo không có <code>id</code>), <code>C:&#92;Users…</code> (đường dẫn ổ đĩa), và dòng <code>cảnh báo</code> về <code>target="_blank"</code>, thiếu <code>caption</code>/<code>scope</code>, ảnh thiếu <code>width</code>/<code>height</code>. Công cụ thật (<em>W3C validator</em> ở bài 1.8, <em>Lighthouse</em>, các bộ kiểm liên kết như linkinator hay lychee) làm việc này kỹ hơn, nhưng ý tưởng y hệt.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Kiến thức này nằm ở MOOC 1 – Module 2; đề <strong>TE</strong> (60 câu / 60 phút) hay hỏi thẻ HTML, thuộc tính và đọc mã. Năm tình huống mẫu (tự viết, cùng dạng đề):</p>
<ol>
  <li><strong>TE 1 — Đường dẫn.</strong> Site có <code>index.html</code>, <code>pages/lien-he.html</code> và <code>img/logo.svg</code>. Trong <code>lien-he.html</code> muốn chèn logo. Dòng nào đúng? A. <code>img/logo.svg</code> · B. <code>../img/logo.svg</code> · C. <code>./img/logo.svg</code> · D. <code>/pages/img/logo.svg</code><br><strong>Đáp án: B.</strong> Tệp đang ở <code>pages/</code>: phải <code>../</code> lên gốc rồi xuống <code>img/</code>. A và C đều thành <code>pages/img/logo.svg</code> (không tồn tại); D là từ gốc tên miền đi vào <code>pages/img/</code>. <em>Bẫy:</em> chọn A vì "ảnh nằm trong img".</li>
  <li><strong>TE 2 — alt.</strong> Một đường kẻ trang trí giữa hai đoạn văn, dùng <code>&lt;img&gt;</code>. Cách viết phù hợp nhất? A. bỏ hẳn <code>alt</code> · B. <code>alt="đường kẻ đẹp"</code> · C. <code>alt=""</code> · D. <code>alt="image"</code><br><strong>Đáp án: C.</strong> Ảnh trang trí dùng <code>alt</code> rỗng để trình đọc màn hình bỏ qua; bỏ hẳn thuộc tính là lỗi (có thể bị đọc cả tên tệp). <em>Bẫy:</em> chọn B vì "có alt thì tốt" — nhưng alt thừa làm người nghe mất thời gian.</li>
  <li><strong>TE 3 — Đếm cột.</strong> Cho bảng dưới đây, bảng có mấy cột, và ô A chiếm những ô lưới nào?
<pre><code class="language-html">&lt;table&gt;
  &lt;tr&gt;&lt;td rowspan="2"&gt;A&lt;/td&gt;&lt;td colspan="2"&gt;B&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td&gt;C&lt;/td&gt;&lt;td&gt;D&lt;/td&gt;&lt;/tr&gt;
  &lt;tr&gt;&lt;td&gt;E&lt;/td&gt;&lt;td&gt;F&lt;/td&gt;&lt;td&gt;G&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;</code></pre>
A. 2 cột; A chiếm hàng 1 · B. 3 cột; A chiếm hàng 1–2 ở cột 1 · C. 4 cột; A chiếm hàng 1–2 ở cột 1 · D. 3 cột; A chiếm cột 1–2 ở hàng 1<br><strong>Đáp án: B.</strong> Hàng 3 có 3 ô nên bảng có 3 cột. Hàng 1: A ở cột 1 (kéo xuống hàng 2), B gộp cột 2–3. Hàng 2 chỉ còn C, D vào cột 2, 3. <code>rowspan</code> trải <em>dọc</em>, <code>colspan</code> trải <em>ngang</em> — D đảo hai thứ. <em>Bẫy:</em> đếm số ô hàng đầu (2) rồi chọn A.</li>
  <li><strong>TE 4 — Liên kết ra ngoài.</strong> Liên kết mở trang ngoài trong tab mới. Thuộc tính nào <em>ngăn trang mới điều khiển tab của bạn</em> (kể cả trên trình duyệt cũ)? A. <code>rel="nofollow"</code> · B. <code>target="_self"</code> · C. <code>rel="noopener noreferrer"</code> · D. <code>download</code><br><strong>Đáp án: C.</strong> <code>noopener</code> chặn <code>window.opener</code>; <code>noreferrer</code> thêm việc không gửi địa chỉ trang bạn. <code>nofollow</code> chỉ nói với máy tìm kiếm đừng "tin" liên kết — không liên quan tới an ninh tab. <em>Bẫy:</em> chọn A vì quen tai "rel".</li>
  <li><strong>TE 5 — Video.</strong> Muốn video chạy trên nhiều trình duyệt dù chúng hiểu định dạng khác nhau, bạn viết gì? A. hai thuộc tính <code>src</code> trên cùng thẻ <code>video</code> · B. nhiều thẻ <code>source</code> (mỗi cái có <code>type</code>) bên trong <code>video</code> · C. nhiều thẻ <code>track</code> · D. thẻ <code>embed</code> kèm plugin<br><strong>Đáp án: B.</strong> Trình duyệt duyệt các <code>source</code> theo thứ tự và lấy cái đầu tiên nó phát được. Một thẻ không thể có hai thuộc tính <code>src</code> (cái thứ hai bị bỏ); <code>track</code> là phụ đề, không phải phiên bản video. <em>Bẫy:</em> chọn C vì "track" nghe giống "luồng video".</li>
</ol>
<p><strong>Ôn nhanh (hay vào đề):</strong> <code>target</code> có bốn giá trị: <code>_self</code> (tab này, mặc định), <code>_blank</code> (tab mới), <code>_parent</code> (khung cha), <code>_top</code> (cả cửa sổ, thoát mọi khung). Hai giá trị sau chỉ có nghĩa khi trang nằm trong <code>iframe</code>. Và <code>&lt;a href="index.html"&gt;&lt;img src="logo.png" alt="Về trang chủ"&gt;&lt;/a&gt;</code> là ảnh bấm được: <code>alt</code> của ảnh lúc này là chữ của liên kết.</p>
<p><strong>Dạng PE thường gặp:</strong> dựng một trang theo mô tả/hình mẫu có ảnh, bảng, liên kết nội bộ và trang con. Danh sách kiểm 30 giây: đường dẫn mọi ảnh/CSS/trang đúng và <em>đúng hoa/thường</em> (mở thử từng cái) → mọi <code>img</code> có <code>alt</code> (+ <code>width</code>/<code>height</code>) → ảnh có chú thích dùng <code>figure</code>/<code>figcaption</code> → bảng có <code>caption</code>, <code>thead</code>, <code>th scope</code>, gộp ô đúng → neo <code>#id</code> trỏ đúng chỗ → liên kết ngoài có <code>target="_blank" rel="noopener noreferrer"</code> → tên tệp chữ thường, không dấu cách → nộp đúng tệp. Lỗi mất điểm hay gặp: sai đường dẫn ảnh, sai hoa/thường, quên <code>alt</code>, dùng bảng để chia cột trang. Luyện thêm ở <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong đồ án nhóm <a href="/academy/courses/software-development-project">SWP391</a> hay khi OJT ở FPT Software, các lỗi trong bài này xuất hiện đúng ở khâu <em>review code</em> và <em>triển khai</em>: "ảnh ở máy anh hiện mà lên server mất" (hoa/thường, đường dẫn tuyệt đối), "trang con mất CSS" (thiếu <code>../</code> hay dấu <code>/</code> đầu), "thiếu alt". Cách nhóm chuyên nghiệp xử lý: thống nhất <strong>quy ước đặt tên</strong> (chữ thường, không dấu, gạch ngang) và <strong>cây thư mục</strong> ngay từ đầu; designer giao ảnh dạng SVG (logo/biểu tượng) và WebP/JPG (ảnh chụp), đã nén và có kích thước đúng; CMS (hệ quản trị nội dung) có ô nhập <code>alt</code> bắt buộc; thêm công cụ kiểm trong quy trình tự động (CI — <em>continuous integration</em>: máy chủ tự chạy các bài kiểm mỗi lần ai đó đẩy mã lên): bộ kiểm HTML (validator), bộ kiểm liên kết hỏng, Lighthouse và axe (hai công cụ tự chấm hiệu năng và trợ năng của trang, cho ra danh sách lỗi), và với React thì quy tắc <code>eslint-plugin-jsx-a11y</code> (bắt <code>img</code> thiếu <code>alt</code> ngay khi gõ). Liên kết ngoài mặc định thêm <code>rel="noopener noreferrer"</code>, liên kết do người dùng đăng thêm <code>nofollow ugc</code>, và địa chỉ do người dùng nhập luôn được lọc theo danh sách cho phép (như <code>safeHref</code> ở trên). Video nặng để ở dịch vụ lưu tệp/CDN (mạng máy chủ phân phối tệp gần người dùng), không bỏ vào kho Git. Dàn trang luôn bằng CSS; bảng chỉ cho dữ liệu — ngoại lệ duy nhất bạn sẽ gặp là mã email.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>“Vì sao ảnh nên có width và height khi đã có CSS?”</strong><br><em>Trả lời ngắn:</em> Vì HTML/CSS chạy khi ảnh <em>chưa về</em>: có hai thuộc tính này, trình duyệt giữ sẵn khung đúng tỉ lệ nên trang không bị nhảy bố cục (CLS thấp, trải nghiệm và điểm Lighthouse tốt hơn). CSS <code>max-width:100%; height:auto</code> vẫn co giãn được vì tỉ lệ đã biết.</li>
  <li><strong>“Đường dẫn tương đối, tuyệt đối và tính từ gốc khác nhau thế nào? Khi nào dùng cái nào?”</strong><br><em>Trả lời ngắn:</em> Tuyệt đối có đủ giao thức + tên miền, dùng cho tài nguyên của bên khác; tương đối tính từ thư mục của tệp hiện tại, dùng mặc định trong site vì chuyển site đi đâu cũng chạy; tính từ gốc (<code>/…</code>) tiện khi site ở gốc tên miền nhưng vỡ khi mở bằng <code>file://</code> hay triển khai trong thư mục con.</li>
  <li><strong>“Khi nào dùng bảng? Vì sao không dàn trang bằng bảng?”</strong><br><em>Trả lời ngắn:</em> Bảng cho dữ liệu hai chiều (có <code>caption</code>, <code>th scope</code>) vì nó mang ý nghĩa mà trình đọc màn hình dùng. Dàn trang bằng bảng sai nghĩa, khó responsive và trộn cấu trúc với trình bày; dùng Flexbox/Grid. Ngoại lệ thực tế duy nhất là HTML email.</li>
</ol>



<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Trong thư mục dự án của <strong>đề tài bạn chọn ở bài 0.4</strong>, tạo <code>index.html</code>, <code>pages/gioi-thieu.html</code>, <code>css/</code>, <code>img/</code>. Mọi tên tệp chữ thường, không dấu, nối bằng gạch ngang.</li>
  <li>Đặt vào <code>img/</code> một logo SVG và một ảnh WebP/JPG (tự vẽ hoặc ảnh được phép dùng). Ở <code>index.html</code>: logo là liên kết về trang chủ (alt nói đích đến), ảnh nằm trong <code>figure</code> có <code>figcaption</code>, <code>alt</code> mô tả, <code>width</code>/<code>height</code> đúng. Menu hai trang dùng đường dẫn tương đối <em>đúng ở cả hai trang</em>.</li>
  <li>Ở trang giới thiệu thêm một bảng (lịch, thực đơn hoặc bảng giá của đề tài) có <code>caption</code>, <code>thead</code>, <code>th scope</code> và <strong>ít nhất một</strong> <code>colspan</code> hoặc <code>rowspan</code>; một neo <code>#id</code> nhảy tới bảng; một liên kết <code>mailto:</code>, một <code>tel:</code> và một liên kết ngoài có <code>target="_blank" rel="noopener noreferrer"</code>.</li>
  <li>Chạy <code>node 04-kiem-site.mjs đường-dẫn-tới-thư-mục-dự-án</code> và sửa tới khi báo 0 lỗi; rồi mở DevTools → Network, bấm F5 ở cả hai trang và kiểm không có dòng đỏ 404. Cuối cùng chạy <code>node 07-luoi-bang.mjs</code> (sửa tên tệp đọc) để đối chiếu lưới bảng của bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) người kiểm liên kết in <code>0 lỗi</code> cho thư mục dự án của bạn; (2) Network không có dòng 404 ở cả hai trang; (3) lưới bảng do chương trình 07 in ra khớp với bảng bạn vẽ trên giấy.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Relative path (đường dẫn tương đối)</span><span class="v">Địa chỉ tệp tính từ thư mục chứa tệp hiện tại: <code>../img/logo.svg</code>.</span></div>
  <div class="kv"><span class="k">Absolute URL (URL tuyệt đối) / root-relative (tính từ gốc)</span><span class="v">Có đủ giao thức + tên miền; hoặc bắt đầu bằng <code>/</code> tính từ gốc tên miền.</span></div>
  <div class="kv"><span class="k">Fragment / anchor (mảnh / neo)</span><span class="v">Phần sau <code>#</code> trong URL, trỏ tới phần tử có <code>id</code>; không gửi lên máy chủ.</span></div>
  <div class="kv"><span class="k">alt text (chữ thay thế)</span><span class="v">Chữ thay cho ảnh: cho trình đọc màn hình, khi ảnh lỗi và cho máy tìm kiếm. Ảnh trang trí: <code>alt=""</code>.</span></div>
  <div class="kv"><span class="k">CLS / layout shift (nhảy bố cục)</span><span class="v">Nội dung bị đẩy chỗ khi ảnh về muộn; tránh bằng <code>width</code>/<code>height</code>.</span></div>
  <div class="kv"><span class="k">Vector / raster (ảnh vector / ảnh điểm ảnh)</span><span class="v">SVG là công thức hình vẽ (nét ở mọi cỡ); JPG/PNG/WebP là lưới điểm ảnh.</span></div>
  <div class="kv"><span class="k">WebVTT / track (tệp phụ đề / thẻ track)</span><span class="v">Tệp <code>.vtt</code> chứa phụ đề theo mốc thời gian, gắn vào video bằng <code>&lt;track&gt;</code>.</span></div>
  <div class="kv"><span class="k">colspan / rowspan (gộp cột / gộp hàng)</span><span class="v">Ô trải ngang qua nhiều cột / trải dọc qua nhiều hàng; hàng khác phải viết bớt ô tương ứng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đường dẫn tương đối tính từ <em>thư mục của tệp hiện tại</em>: <code>./</code> cùng thư mục, <code>../</code> lên một cấp, <code>/</code> từ gốc tên miền; tên tệp chữ thường, không dấu, không khoảng trắng.</li>
  <li><code>a</code> để đi tới nơi khác (button để làm việc); liên kết ngoài mở tab mới thì kèm <code>rel="noopener noreferrer"</code>; <code>#id</code> nhảy trong trang (duy nhất, phân biệt hoa/thường); href lấy từ người dùng phải lọc bằng danh sách cho phép (chống <code>javascript:</code>).</li>
  <li>Mỗi <code>img</code> cần <code>alt</code> đúng vai trò (trang trí: <code>alt=""</code>) và <code>width</code>/<code>height</code> để không nhảy bố cục; <code>figure</code>/<code>figcaption</code> gắn ảnh với chú thích.</li>
  <li>Chọn định dạng theo nội dung: SVG cho logo/biểu tượng, WebP/JPG cho ảnh chụp, PNG khi cần nền trong suốt hay ảnh màn hình; chọn sai thì vừa nặng vừa xấu.</li>
  <li><code>video</code>/<code>audio</code> dùng nhiều <code>source</code> có <code>type</code> làm dự phòng, <code>controls</code> luôn bật, <code>track</code> cho phụ đề, không autoplay có tiếng.</li>
  <li>Bảng chỉ cho dữ liệu: <code>caption</code>, <code>thead</code>/<code>tbody</code>, <code>th scope</code>; <code>colspan</code> = ngang, <code>rowspan</code> = dọc, và phải đếm cả ô bị chiếm; dàn trang luôn bằng CSS (Flexbox/Grid), không dùng bảng.</li>
</ul>

<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-2-2-text-links-images" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 2.2 — Chữ, liên kết và ảnh</span><span class="lc-sub">Phần nền cùng chủ đề trong khoá /courses: liên kết tương đối, alt, srcset.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 2.5 — Bảng, media và khả năng tiếp cận</span><span class="lc-sub">Bảng đúng chuẩn, audio/video và trợ năng, theo hướng đi làm.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;a&gt;: the Anchor element</span><span class="lc-sub">Tra mọi giá trị của href, target, rel, download — kèm ví dụ mailto/tel/neo.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img" target="_blank" rel="noopener">
  <span class="lc-ico">🖼</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;img&gt;: the Image Embed element</span><span class="lc-sub">alt, width/height, loading, decoding và bảng định dạng ảnh được hỗ trợ.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;video&gt;: the Video Embed element</span><span class="lc-sub">Thuộc tính, nhiều source, track phụ đề và chính sách autoplay.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">MDN — &lt;table&gt;: the Table element</span><span class="lc-sub">Cấu trúc caption/thead/tbody/tfoot, scope, colspan/rowspan.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/html/images" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn HTML: Images</span><span class="lc-sub">Bài học về ảnh từ đội web.dev của Google: alt, kích thước, định dạng, responsive.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5 (MOOC 1)</span><span class="lc-sub">Module 2 của khoá Coursera ứng với bài này.</span></span>
</a>

</div>
`,
    },
    {
      title: "1.8 — Accessibility, human factors, validation and publishing|||1.8 — Trợ năng, yếu tố con người, kiểm chuẩn và xuất bản",
      slug: "wed201c-d1-8-tro-nang-xuat-ban",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Trợ năng và WCAG 2.2 (POUR), alt/label/thứ tự Tab/tương phản, ARIA đúng lúc, đọc lỗi W3C validator và đưa site lên GitHub Pages không dính lỗi hoa/thường.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 1 · Lesson 1.8 · MOOC 1 – Module 3 (Session 3, CLO1)</span>
<h2>Accessibility, human factors, validation and publishing: so everyone can use the page, the code is valid and the site is really online</h2>
<p class="lead">A beautiful page that a screen-reader user cannot order from, a keyboard-only user cannot press a button on, or that loses its images once online, is a broken page. After this lesson you will <strong>understand who needs accessibility and WCAG 2.2 (the four POUR principles)</strong>, write correct <strong>alt, labels, tab order and colour contrast</strong>, know <strong>when ARIA is needed</strong> (and why "no ARIA is better than bad ARIA"), <strong>read W3C validator errors</strong>, and <strong>publish a site on GitHub Pages</strong> without tripping over case or <code>index.html</code>.</p>

<p>This lesson matches <strong>MOOC 1 – Module 3 (Session 3 on FLM, CLO1)</strong> of the Coursera specialization "Web Design for Everybody": the <em>Accessibility</em>, <em>Human factors</em>, <em>Validate code</em> and <em>Putting code on the web</em> parts. <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-a11y-xuat-ban">Lesson 1.4</a> skimmed "five checks"; this lesson <strong>goes deep</strong>: why, how to measure, how to fix, and how to check things yourself instead of trusting someone's word. Forms are in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-form">lesson 1.3</a>, semantics in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6</a>, images/paths in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a> — this lesson reuses them, it does not repeat them. You also met the basics in Web Foundations: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">lesson 2.5 — Tables, media and accessibility</a>; here we study it the WED201c way and in the shape of the exam.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Understand users</span><span class="lz-d">Who uses a screen reader, who uses only a keyboard, who has low vision.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Do it right in HTML</span><span class="lz-d">alt, label, tab order, contrast.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">ARIA when HTML falls short</span><span class="lz-d">Only a supplement, never a replacement.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Validate</span><span class="lz-d">W3C validator + accessibility checks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Publish</span><span class="lz-d">GitHub Pages, index.html, upper/lower case.</span></div>
</div>

<h3>What is accessibility, and who needs it?</h3>
<p><strong>Accessibility</strong> (shortened to <strong>a11y</strong> — the letter a, 11 letters in the middle, the letter y) means designing so that <strong>everyone can use the page</strong>, including people with disabilities or in difficult situations. <strong>Analogy:</strong> a building with only steps keeps wheelchair users out; add a <em>ramp</em> and wheelchairs get in — and so do people pushing prams, pulling suitcases, or with a broken leg. Web accessibility works the same way: fixing for one group usually helps <em>everyone</em>.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Blind / screen-reader users</span><span class="v">They do not look at the page; software reads it aloud and they operate it by keyboard.</span></div>
  <div class="kv"><span class="k">Low vision</span><span class="v">They zoom in; they need enough contrast and a layout that survives zoom.</span></div>
  <div class="kv"><span class="k">Colour blindness</span><span class="v">Some colour pairs look alike — never use colour as the only signal.</span></div>
  <div class="kv"><span class="k">Keyboard-only users</span><span class="v">Hand tremor, injury or assistive devices — everything must be reachable by Tab/Enter.</span></div>
  <div class="kv"><span class="k">Deaf / hard of hearing</span><span class="v">They need captions for video and audio.</span></div>
  <div class="kv"><span class="k">Cognitive difficulties</span><span class="v">They need clear language, familiar layout, understandable errors and no rush.</span></div>
  <div class="kv"><span class="k">Temporary / situational</span><span class="v">A broken arm, glare outdoors, a noisy place, one free hand on a bus — everyone is "temporarily disabled" sometimes.</span></div>
</div>

<h4>How does a screen reader read a page?</h4>
<p>A <strong>screen reader</strong> is software that reads the page aloud. Names to know: <strong>NVDA</strong> (free, Windows), <strong>JAWS</strong> (paid, Windows), <strong>Narrator</strong> (built into Windows), <strong>VoiceOver</strong> (built into macOS and iPhone; on a Mac toggle it with <code>Cmd+F5</code>), <strong>TalkBack</strong> (Android). It does <em>not</em> read a screenshot. It reads a structure the browser builds from the DOM (learned in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>) called the <strong>accessibility tree</strong>: each node has a <em>name</em>, a <em>role</em> (button, link, text box, heading…) and a <em>state</em> (expanded, checked…). That is why semantic HTML matters: right tag ⇒ right role, for free.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">HTML</span><span class="lz-t">Code you write</span><span class="lz-d">Tags, attributes, text.</span></div>
  <div class="lz-step"><span class="lz-k">DOM</span><span class="lz-t">Element tree</span><span class="lz-d">The browser parses the HTML.</span></div>
  <div class="lz-step"><span class="lz-k">Accessibility tree</span><span class="lz-t">Name + role + state</span><span class="lz-d">Keeps what matters to the user.</span></div>
  <div class="lz-step"><span class="lz-k">Output</span><span class="lz-t">Speech / braille</span><span class="lz-d">Example: "Submit, button".</span></div>
</div>
<p>Experienced users do not listen start to finish like a book. They <strong>jump</strong>: by heading (key <code>H</code> in NVDA/JAWS), by landmark (<code>main</code>, <code>nav</code>), by list of links, by form field. For a web builder this means: headings at the right level, proper landmarks, link text that makes sense alone, form fields with names, tables with <code>caption</code> and <code>th scope</code> (details in the Forms section).</p>
<div class="callout warn"><p><strong>A real case</strong> — In 2019, a blind user in the US (Guillermo Robles) sued Domino's Pizza because he could not order pizza on its website and app with a screen reader. The US Ninth Circuit Court of Appeals held that the ADA applies to the website and app of a business that connects to physical stores, and that requiring accessibility does not violate the business's due-process rights; it reversed the dismissal and sent the case back to the lower court to continue (it did not order Domino's to fix anything). <em>Lesson:</em> accessibility is not just kindness — it can be a legal requirement. Also, the yearly WebAIM Million reports (WebAIM automatically scans the home pages of the million most popular sites) keep finding that most home pages have automatically detectable accessibility errors, with <em>low-contrast text</em> and <em>images without alt</em> always among the top ones — exactly what this lesson teaches you to fix.</p></div>

<h3>WCAG 2.2 and the four POUR principles</h3>
<p><strong>WCAG</strong> (Web Content Accessibility Guidelines) is the W3C standard. <strong>WCAG 2.2</strong> became a W3C Recommendation (an official standard) in October 2023; it is backward compatible with 2.1 (a page that meets 2.2 also meets 2.1). WCAG is organised into <strong>four principles</strong>, remembered by the word <strong>POUR</strong>:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">Perceivable — Can be perceived</div><div class="lz-nsub">Information must not be invisible to any sense: images have alt, videos have captions, text has enough contrast.</div></div></div>
  <div class="lz-node"><span class="lz-badge">O</span><div class="lz-nbody"><div class="lz-ntitle">Operable — Can be operated</div><div class="lz-nsub">Works by keyboard, gives enough time, causes no seizures, shows where you are (focus).</div></div></div>
  <div class="lz-node"><span class="lz-badge">U</span><div class="lz-nbody"><div class="lz-ntitle">Understandable — Can be understood</div><div class="lz-nsub">Declared language, clear labels, predictable behaviour, error messages that help you fix.</div></div></div>
  <div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Robust — Robust</div><div class="lz-nsub">Code is standard enough for many browsers and assistive tools to interpret: correct elements, complete name–role–value.</div></div></div>
</div>
<p>Under the four principles are <strong>success criteria</strong> (SC), each with a number (for example 1.4.3) and a <strong>level</strong>: <strong>A</strong> (minimum), <strong>AA</strong> (what laws and contracts usually ask for), <strong>AAA</strong> (highest, not required site-wide). A realistic project target is <strong>AA</strong>. The table connects everything you will do today to its criterion — you do <em>not</em> need to memorise numbers, but know which principle each belongs to:</p>
<table>
  <thead><tr><th>What you do</th><th>Principle</th><th>SC (level)</th></tr></thead>
  <tbody>
    <tr><td>Images have suitable <code>alt</code></td><td>P</td><td>1.1.1 Non-text Content (A)</td></tr>
    <tr><td>Real headings, lists, <code>label</code>s</td><td>P</td><td>1.3.1 Info and Relationships (A)</td></tr>
    <tr><td>Not colour alone as a signal</td><td>P</td><td>1.4.1 Use of Color (A)</td></tr>
    <tr><td>Text contrast ≥ 4.5:1 (large text ≥ 3:1)</td><td>P</td><td>1.4.3 Contrast (Minimum) (AA)</td></tr>
    <tr><td>Text zooms to 200% without breaking</td><td>P</td><td>1.4.4 Resize Text (AA)</td></tr>
    <tr><td>Everything works by keyboard</td><td>O</td><td>2.1.1 Keyboard (A)</td></tr>
    <tr><td>"Skip to main content" link</td><td>O</td><td>2.4.1 Bypass Blocks (A)</td></tr>
    <tr><td>A descriptive <code>&lt;title&gt;</code> per page</td><td>O</td><td>2.4.2 Page Titled (A)</td></tr>
    <tr><td>Visible focus ring</td><td>O</td><td>2.4.7 Focus Visible (AA)</td></tr>
    <tr><td>Big enough click target (at least 24×24 CSS px) — new in 2.2</td><td>O</td><td>2.5.8 Target Size (Minimum) (AA)</td></tr>
    <tr><td><code>lang</code> on <code>&lt;html&gt;</code></td><td>U</td><td>3.1.1 Language of Page (A)</td></tr>
    <tr><td>Every field has a label; errors in text</td><td>U</td><td>3.3.1 / 3.3.2 (A)</td></tr>
    <tr><td>Every component has name + role + state</td><td>R</td><td>4.1.2 Name, Role, Value (A)</td></tr>
  </tbody>
</table>
<p>WCAG 2.2 adds a group of new criteria (such as a minimum target size, an alternative to drag-and-drop, focus not being hidden) and <em>removes</em> criterion 4.1.1 Parsing, because modern browsers now handle broken markup consistently. The WED201c exam does not ask for criterion numbers, but often asks <strong>what the four POUR letters mean</strong> and <strong>which example belongs to which principle</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "A page that passes the W3C validator is an accessible page".</strong> Wrong. The validator checks HTML <em>syntax</em> (open/close tags, valid attributes). <code>&lt;img src="a.png" alt="image"&gt;</code> is valid but the alt is useless. Accessibility also needs keyboard, colour and listening tests. The two checks complement each other; neither replaces the other.</p></div>


<h3>Text alternatives (alt): good and bad</h3>
<p><code>alt</code> is text standing in for an image: a screen reader reads it instead of "seeing" the image; it also appears when the image fails to load. The question that picks the alt is <strong>"if the image vanished, what information would the reader lose?"</strong> — write exactly that. <strong>Analogy:</strong> you are phoning a friend to describe the page; what would you say about this picture so they understand the page?</p>
<table>
  <thead><tr><th>Kind of image</th><th>How to write alt</th><th>Good example</th><th>Bad example</th></tr></thead>
  <tbody>
    <tr><td>Informative</td><td>Briefly describe the content</td><td><code>alt="Sinh viên FPTU nhận giải nhất cuộc thi lập trình"</code></td><td><code>alt="ảnh"</code>, <code>alt="IMG_2041.jpg"</code></td></tr>
    <tr><td>Decorative</td><td>Empty <code>alt</code> so it is skipped</td><td><code>alt=""</code></td><td>Omitting <code>alt</code> entirely</td></tr>
    <tr><td>Image inside a link/button</td><td>Describe <em>what happens</em>, not the picture</td><td><code>alt="Về trang chủ"</code></td><td><code>alt="logo màu xanh"</code></td></tr>
    <tr><td>Image containing text</td><td>Repeat the text in the image</td><td><code>alt="Logo CLB Lập trình FPTU"</code></td><td><code>alt="hình tròn màu xanh"</code></td></tr>
    <tr><td>Complex chart</td><td>Short alt with the takeaway + full description in the page (paragraph/table)</td><td><code>alt="Biểu đồ cột: số thành viên tăng qua các tháng"</code></td><td>Stuffing 5 sentences of data into alt</td></tr>
  </tbody>
</table>
<p>Three habits: (1) <strong>do not begin with "image of…"</strong> — the reader already says "image"; (2) <strong>do not stuff keywords</strong> for SEO; (3) a decorative image gets <code>alt=""</code> (empty, <em>but present</em>) — with the attribute missing, some readers announce the file name, and the validator reports an error. The cleanest way for decorative images to need no alt is to put them in CSS (<code>background-image</code>) — lesson 2.8.</p>
<pre><code class="language-html">&lt;!-- BAD --&gt;
&lt;img src="IMG_2041.jpg"&gt;
&lt;img src="giai-nhat.jpg" alt="ảnh"&gt;
&lt;a href="index.html"&gt;&lt;img src="logo.svg" alt="logo màu xanh"&gt;&lt;/a&gt;

&lt;!-- GOOD --&gt;
&lt;img src="giai-nhat.jpg" alt="Nhóm sinh viên FPTU cầm cúp giải nhất cuộc thi lập trình" width="640" height="360"&gt;
&lt;img src="duong-ke.svg" alt="" width="640" height="8"&gt;
&lt;a href="index.html"&gt;&lt;img src="logo.svg" alt="Về trang chủ CLB Lập trình FPTU" width="48" height="48"&gt;&lt;/a&gt;</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Having alt is enough".</strong> <code>alt="image"</code>, <code>alt="photo"</code>, <code>alt="IMG_2041.jpg"</code> pass the "has alt?" check but are useless — worse, they waste the listener's time. Tools only know <em>whether</em> it exists; <em>quality</em> is your judgement. Exams like to show a decorative image and ask for the right alt: the answer is <code>alt=""</code>.</p></div>

<h3>Forms: tie each label to its input</h3>
<p>An input without a name is announced as just "edit text" — the listener does not know what to type. The standard way to name it is the <code>&lt;label&gt;</code> element. Two ways (revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-form">lesson 1.3</a>): <strong>(a)</strong> the label's <code>for</code> equals the input's <code>id</code>; <strong>(b)</strong> wrap the input inside the label. Bonus: clicking the label text moves the cursor into the field (a bigger click target — good for hand tremor and phones). Two traps: <strong><code>placeholder</code> is not a label</strong> (it vanishes when you type, is often too pale, and many readers do not treat it as a reliable name) and <strong>duplicate <code>id</code>s</strong> (the label only attaches to the first field).</p>
<pre><code class="language-html">  &lt;form action="#" method="post"&gt;
    &lt;p&gt;&lt;label for="ten"&gt;Họ và tên&lt;/label&gt;&lt;br&gt;
       &lt;input type="text" id="ten" name="ten" autocomplete="name" required&gt;&lt;/p&gt;
    &lt;p&gt;&lt;label for="email"&gt;Email&lt;/label&gt;&lt;br&gt;
       &lt;input type="email" id="email" name="email" autocomplete="email" required aria-describedby="email-goi-y"&gt;
       &lt;br&gt;&lt;small id="email-goi-y" class="goi-y"&gt;Ví dụ: ten@example.com&lt;/small&gt;&lt;/p&gt;
    &lt;button class="nut" type="submit"&gt;Gửi đăng ký&lt;/button&gt;
  &lt;/form&gt;</code></pre>
<p>Three valuable details above: <code>type="email"</code> (a phone keyboard shows @ and the browser does a basic email check), <code>autocomplete="name"</code>/<code>"email"</code> (the browser autofills — WCAG calls this "identify input purpose"; it helps people who struggle to type or to remember), and <code>aria-describedby</code> pointing to the hint line so a screen reader appends the hint after the field name. How to show errors after a wrong submit (with JavaScript) is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">lesson 3.9</a>; the principle here: <strong>errors must be said in words, placed next to the field, and not just painted red</strong>.</p>
<h4>Radio/checkbox groups: <code>fieldset</code> and <code>legend</code></h4>
<p>Each radio or checkbox has its own <code>label</code> ("In person", "Online"), but the listener also needs the <em>shared question</em> of the whole group. For radio/checkbox groups, wrap them in a <code>&lt;fieldset&gt;</code> and put the question in a <code>&lt;legend&gt;</code>; screen readers typically announce the group name before the choices. <strong>Analogy:</strong> the <code>legend</code> is the heading of a question box on a paper survey; each <code>label</code> is one tick-box beneath it.</p>
<pre><code class="language-html">&lt;fieldset&gt;
  &lt;legend&gt;Hình thức tham dự&lt;/legend&gt;
  &lt;label&gt;&lt;input type="radio" name="hinh-thuc" value="truc-tiep"&gt; Trực tiếp&lt;/label&gt;
  &lt;label&gt;&lt;input type="radio" name="hinh-thuc" value="truc-tuyen"&gt; Trực tuyến&lt;/label&gt;
&lt;/fieldset&gt;</code></pre>
<p>Radios in one group share the same <code>name</code> (so only one can be chosen). Rule of thumb: <strong>a single field ⇒ <code>label</code>; a group of choices ⇒ <code>fieldset</code> + <code>legend</code> (each choice still has its <code>label</code>)</strong>. For <strong>data tables</strong>, readers rely on <code>&lt;caption&gt;</code> (the table's name) and <code>&lt;th scope="col"&gt;</code>/<code>scope="row"</code> (whether a header cell belongs to a column or a row) — revisit <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a>. Do not use the <code>title</code> attribute as the main name for a field or table: it appears only on mouse hover, keyboard and touch users almost never see it, and readers do not always announce it.</p>


<h3>Keyboard: tab order, focus and the "skip" link</h3>
<p>Many people never use a mouse. They press <code>Tab</code> to move to the next element, <code>Shift+Tab</code> to go back, <code>Enter</code> to follow a link or press a button, <code>Space</code> to press a button/tick a checkbox. The default tab order is the <strong>order of elements in the HTML source</strong> (not the order you see on screen!) and it stops only at <em>focusable</em> elements:</p>
<table>
  <thead><tr><th>Element</th><th>Tab stops?</th><th>Note</th></tr></thead>
  <tbody>
    <tr><td><code>&lt;a href&gt;</code>, <code>&lt;button&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;select&gt;</code>, <code>&lt;textarea&gt;</code></td><td>Yes, automatically</td><td>Enter/Space and role built in.</td></tr>
    <tr><td><code>&lt;a&gt;</code> without <code>href</code></td><td>No</td><td>Just plain text.</td></tr>
    <tr><td><code>&lt;div onclick&gt;</code>, <code>&lt;span onclick&gt;</code></td><td>No</td><td>Clickable by mouse, not by keyboard — the classic bug.</td></tr>
    <tr><td><code>tabindex="0"</code></td><td>Yes, in source order</td><td>Makes an ordinary element focusable (only for custom widgets; you must handle keys yourself).</td></tr>
    <tr><td><code>tabindex="-1"</code></td><td>No (focus only via JS)</td><td>Used when code moves focus, e.g. into a dialog.</td></tr>
    <tr><td><code>tabindex="1"</code>, <code>"2"</code>…</td><td>Jumps AHEAD of everything</td><td><strong>Do not use</strong>: breaks natural order, hard to maintain.</td></tr>
  </tbody>
</table>
<p>To change the tab order, <strong>change the order in the HTML source</strong>; do not assign <code>tabindex</code> numbers. Second, <strong>make focus visible</strong>: the focus ring says "where am I". The line <code>*:focus { outline: none; }</code> erases it and is the most common accessibility mistake of beginners. If the default ring is ugly, <em>replace</em> it with a nicer one; do not delete it. The pseudo-class <code>:focus-visible</code> shows the ring only when needed (keyboard), not on mouse click (pseudo-classes are covered in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">lesson 2.9</a>). Third, with a long menu at the top, a keyboard user would have to Tab through it on every page before reaching the content ⇒ add a <strong>skip link</strong> as the first element:</p>
<pre><code class="language-css">  :focus-visible { outline: 3px solid #0b5cad; outline-offset: 2px; }
  .bo-qua { position: absolute; left: -999px; }
  .bo-qua:focus { left: 8px; top: 8px; background: #ffffff; padding: 8px; }</code></pre>
<pre><code class="language-html">&lt;a class="bo-qua" href="#noi-dung"&gt;Skip to main content&lt;/a&gt;
...
&lt;main id="noi-dung"&gt;</code></pre>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tab order = source order</span><span class="lz-v">To reorder, edit the HTML; never assign positive <code>tabindex</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Use focusable elements</span><span class="lz-v">Action ⇒ <code>&lt;button&gt;</code>; navigation ⇒ <code>&lt;a href&gt;</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Focus always visible</span><span class="lz-v">No bare <code>outline: none</code>; use a nicer <code>:focus-visible</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">No keyboard trap</span><span class="lz-v">If you can enter a component you must be able to leave it (e.g. dialog closes with Esc).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>&lt;div onclick&gt;</code> as a button.</strong> It works when you test with a mouse so you think it is fine, but Tab skips it, a screen reader does not announce a button, and Enter/Space do nothing. The proper fix is just a different tag: <code>&lt;button type="button"&gt;</code>. A classic front-end interview question.</p></div>

<h3>Colour contrast: measure it with a formula, not by eye</h3>
<p>Your eyes — good screen, indoors, young — see pale grey text as "still readable"; older people, low-vision users, or you outdoors in sunlight do not. WCAG measures with the <strong>contrast ratio</strong> between two colours, from <strong>1:1</strong> (identical) to <strong>21:1</strong> (black on white). How it is computed: each colour has a <em>relative luminance</em> L (0 = black, 1 = white, computed from R, G, B with weights 0.2126 / 0.7152 / 0.0722 — the eye is most sensitive to green); ratio = (brighter L + 0.05) ÷ (darker L + 0.05). The AA thresholds:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Normal text</span><span class="v">≥ 4,5 : 1</span></div>
  <div class="kv"><span class="k">Large text (≥ 24px, or ≥ ~18.7px and bold)</span><span class="v">≥ 3 : 1</span></div>
  <div class="kv"><span class="k">UI components and graphics (input borders, icons, focus ring)</span><span class="v">≥ 3 : 1 (1.4.11)</span></div>
</div>
<p>Run the calculator (file <code>04-tuong-phan.mjs</code>, under 25 lines) on the colour pairs that appear in the sample pages:</p>
<pre><code class="language-javascript">function kenh(c) { // 0..255 -&gt; to linear luminance
  const s = c / 255;
  return s &lt;= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
export function doSang(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n &gt;&gt; 16) &amp; 255, g = (n &gt;&gt; 8) &amp; 255, b = n &amp; 255;
  return 0.2126 * kenh(r) + 0.7152 * kenh(g) + 0.0722 * kenh(b);
}
export function tiLe(a, b) {
  const [hi, lo] = [doSang(a), doSang(b)].sort((x, y) =&gt; y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const cat2 = (x) =&gt; (Math.floor(x * 100) / 100).toFixed(2); // truncate, do NOT round up</code></pre>
<div class="out">Cặp màu                         tỉ lệ    chữ thường(4.5)  chữ lớn(3)
chữ #777777 trên nền trắng      4.47:1   TRƯỢT            ĐẠT
chữ #767676 trên nền trắng      4.54:1   ĐẠT              ĐẠT
chữ #333333 trên nền trắng      12.63:1  ĐẠT              ĐẠT
chữ trắng trên nút #0a84ff      3.64:1   TRƯỢT            ĐẠT
chữ trắng trên nút #0b5cad      6.66:1   ĐẠT              ĐẠT
chữ #b00020 trên nền trắng      7.32:1   ĐẠT              ĐẠT
chữ #ff0000 trên nền trắng      3.99:1   TRƯỢT            ĐẠT
chữ #595959 trên nền trắng      7.00:1   ĐẠT              ĐẠT</div>
<p>Reading the result: <strong>#777777 on white is only 4.47:1</strong> — it fails normal text even though it "looks okay"; nudge it to <strong>#767676</strong> and it passes (the lightest grey that still passes on white). <strong>White text on the #0a84ff button is only 3.64:1</strong> — fails, while #0b5cad passes. Pure red #ff0000 on white fails too. Note we <em>truncate</em>, not round: 4.499 does not count as 4.5. This program truncates to two decimals, so it can differ by 0.01 from DevTools (which shows 4.48 for #777777); the pass/fail verdict does not change. On screen, open the colour picker in DevTools and it shows the "Contrast ratio" with AA/AAA pass/fail marks.</p>
<p>The second colour rule: <strong>never use colour as the only signal</strong>. An error shown only in red is missed by colour-blind and screen-reader users; add words ("Error: email is missing @") or an icon. Links inside paragraphs also need an underline or some other cue besides colour.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pale grey text looks "refined" so it is nice.</strong> Pale grey on white, white text over a photo, and white text on a light-coloured button are the most common real-world contrast failures. Do not guess: measure. For text over an image, measure at the <em>brightest</em> spot behind the text, or add a dark overlay.</p></div>

<h3>Human factors: designing for real people</h3>
<p>The "Human factors" part of the MOOC makes one big point: real users are not like you — different ages, devices, situations, languages. Below are the small technical details that turn that idea into doable work:</p>
<table>
  <thead><tr><th>User situation</th><th>What you do</th></tr></thead>
  <tbody>
    <tr><td>A screen reader must pick the right voice</td><td><code>&lt;html lang="vi"&gt;</code>; a stretch of another language gets <code>&lt;span lang="en"&gt;</code>.</td></tr>
    <tr><td>People who need bigger text</td><td>Use relative units for text (<code>rem</code>, lesson 2.8); <strong>never</strong> lock zoom with <code>user-scalable=no</code> in the viewport tag.</td></tr>
    <tr><td>Zoom to 400% or a small screen</td><td>Content reflows to one column without horizontal scrolling (lesson 4.2).</td></tr>
    <tr><td>Big fingers, one hand, on the move</td><td>Large enough targets (at least 24×24 CSS px per WCAG 2.2; 44px is more comfortable) with spacing.</td></tr>
    <tr><td>People sensitive to motion or flashing</td><td>Nothing flashing more than three times a second; respect <code>prefers-reduced-motion</code> (lesson 2.9); no auto-playing sound/video.</td></tr>
    <tr><td>People who need time to read</td><td>Do not auto-dismiss messages after seconds or auto-advance slides with no pause.</td></tr>
    <tr><td>First-time visitors</td><td>The same menu on every page, button text that names the action ("Submit registration" not "OK"), a different title per page.</td></tr>
    <tr><td>Slow network, weak device</td><td>Compressed images, light pages, key content readable even before JS or images load.</td></tr>
  </tbody>
</table>
<p><strong>Try it now:</strong> in Chrome DevTools open <em>⋮ → More tools → Rendering</em>, find <em>Emulate vision deficiencies</em>, and choose "Blurred vision", "Protanopia", "Achromatopsia"… to see your page through other eyes. If the "Submit" button is no longer recognisable once colour is gone, you lack a cue besides colour.</p>


<h3>ARIA: when you need it — and why "no ARIA is better than bad ARIA"</h3>
<p><strong>ARIA</strong> (Accessible Rich Internet Applications) is a set of attributes defined by W3C to <em>tell the accessibility tree extra things</em> that HTML cannot express. Three kinds: <strong>roles</strong> (<code>role="dialog"</code>, <code>role="alert"</code>…), <strong>properties</strong> (<code>aria-label</code>, <code>aria-describedby</code>, <code>aria-controls</code>…), <strong>states</strong> (change over time: <code>aria-expanded</code>, <code>aria-current</code>, <code>aria-hidden</code>…). <strong>Analogy:</strong> HTML is the printed sign on each room; ARIA is a sticky note stuck on the sign. A correct note is handy; a wrong one (writing "First-aid room" on the storeroom) is worse than none, because people trust signs and walk into the wrong room. Hence the famous line in the W3C ARIA Authoring Practices: <strong>"No ARIA is better than bad ARIA"</strong>. ARIA does <em>not</em> give an element behaviour: putting <code>role="button"</code> on a <code>&lt;div&gt;</code> only changes the <em>name</em> the reader announces; it does not make it tabbable or pressable with Enter.</p>
<h4>Five rules of ARIA use (condensed from W3C "Using ARIA")</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Prefer native HTML</span><span class="lz-v">If a native element exists (<code>button</code>, <code>nav</code>, <code>label</code>…), use it instead of ARIA.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Do not change native meaning</span><span class="lz-v">Not <code>&lt;h2 role="button"&gt;</code>; put a <code>&lt;button&gt;</code> inside the heading.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Every ARIA control must be keyboard-operable</span><span class="lz-v">Once you give an interactive role you own focus and keys.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Never hide focusable elements</span><span class="lz-v">No <code>aria-hidden="true"</code> or <code>role="presentation"</code> on something Tab can reach.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Every interactive element has a name</span><span class="lz-v">An icon-only button needs <code>aria-label</code> or hidden text.</span></div>
</div>
<p><strong>So when is ARIA truly needed?</strong> When HTML has no element for what you build. The usual cases at this course's level:</p>
<table>
  <thead><tr><th>Need</th><th>How</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>Icon-only button (☰, ✕)</td><td><code>&lt;button aria-label="Mở menu"&gt;☰&lt;/button&gt;</code></td><td>Gives the button a <em>name</em> a reader can say.</td></tr>
    <tr><td>Button that expands/collapses a region</td><td><code>aria-expanded</code> + <code>aria-controls</code></td><td>HTML has no "open" state for a JS-built button.</td></tr>
    <tr><td>More than one navigation bar</td><td><code>&lt;nav aria-label="Chính"&gt;</code> / <code>"Chân trang"</code></td><td>Tells same-type landmarks apart.</td></tr>
    <tr><td>Current page in the menu</td><td><code>aria-current="page"</code></td><td>Beyond colour/bold, tells readers "this is the current page".</td></tr>
    <tr><td>A message that appears without focus ("Saved")</td><td><code>role="status"</code> (polite) / <code>role="alert"</code> (urgent)</td><td>A "live region": readers announce it when content changes.</td></tr>
    <tr><td>Extra hint for a field</td><td><code>aria-describedby="id-goi-y"</code></td><td>Links the hint text to the input.</td></tr>
    <tr><td>Hide decoration from readers</td><td><code>aria-hidden="true"</code> (only on NON-focusable things)</td><td>E.g. an icon next to text that already says it.</td></tr>
  </tbody>
</table>
<p>The page <code>05-aria.html</code> puts a real button next to a fake one. The key parts:</p>
<pre><code class="language-html">&lt;h2&gt;A. Nút thật (&amp;lt;button&amp;gt;)&lt;/h2&gt;
&lt;button id="nut-menu" aria-expanded="false" aria-controls="menu"&gt;Menu&lt;/button&gt;
&lt;ul id="menu" hidden&gt;
  &lt;li&gt;&lt;a href="lich.html"&gt;Lịch sinh hoạt&lt;/a&gt;&lt;/li&gt;
  &lt;li&gt;&lt;a href="quy-che.html"&gt;Quy chế&lt;/a&gt;&lt;/li&gt;
&lt;/ul&gt;

&lt;h2&gt;B. Nút giả (div role="button" — thiếu tabindex và phím)&lt;/h2&gt;
&lt;div class="nut-gia" role="button" id="nut-gia"&gt;Menu giả&lt;/div&gt;</code></pre>
<pre><code class="language-javascript">  var nut = document.getElementById('nut-menu');
  var menu = document.getElementById('menu');
  nut.addEventListener('click', function () {
    var mo = nut.getAttribute('aria-expanded') === 'true';
    nut.setAttribute('aria-expanded', String(!mo));
    menu.hidden = mo;
  });</code></pre>
<p>The real button gives you for free: focus with Tab, press with Enter/Space, announced as "button". The ARIA you add is just <code>aria-expanded</code> (flip <code>"false"</code> to <code>"true"</code> with JS on every click — if you forget, the reader says the wrong thing) and <code>aria-controls</code> (points to the <code>id</code> of the controlled region). The fake <code>&lt;div role="button"&gt;</code> only has the name: Tab skips it (it cannot take focus); a mouse click works but Enter/Space do nothing. To make it right you must add <code>tabindex="0"</code>, handle Enter and Space, add focus styles… i.e. rewrite what <code>&lt;button&gt;</code> already has. That is <em>rule 1</em>.</p>
<h4>Inspect the accessibility tree in DevTools</h4>
<p>In Chrome: right-click an element → <em>Inspect</em>; in the right pane of the <em>Elements</em> tab choose <strong>Accessibility</strong>. You see the computed <em>Name</em>, <em>Role</em> and ARIA attributes. For the real button Role is "button" and Name is "Menu"; the fake one also shows Role "button", but its <em>Focusable</em> entry says it cannot take focus. This is how you <strong>check for yourself</strong> instead of trusting the lesson.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — bad ARIA makes the page worse.</strong> Three frequent mistakes: (1) <code>&lt;button role="link"&gt;</code> or any role that contradicts the tag; (2) <code>aria-hidden="true"</code> on an element Tab can still reach — keyboard users land on an "invisible" button; (3) an <code>aria-label</code> that differs from the visible text (a voice-control user says "click Submit" but the hidden label is "Submit-btn-01", so it fails to match). WebAIM Million reports also tend to find that pages <em>with</em> ARIA have more detectable errors on average than pages without — correlation, not causation, but enough to remind us to use ARIA carefully.</p></div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 — the right HTML element</span><span class="lz-v"><code>button</code>, <code>a</code>, <code>label</code>, <code>nav</code>, <code>h1</code>… Do first; solves most things.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 — built-in HTML attributes</span><span class="lz-v"><code>alt</code>, <code>lang</code>, <code>for</code>, <code>required</code>, <code>hidden</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 — ARIA as a supplement</span><span class="lz-v">Only to add names/states HTML lacks.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 — fully custom widget</span><span class="lz-v">Follow ARIA Authoring Practices patterns and own the keyboard. Avoid if you can.</span></div>
</div>


<h3>Validation: the W3C Markup Validator and how to read its errors</h3>
<p>A <strong>validator</strong> reads your HTML and checks it against the HTML specification. W3C's is the <strong>Nu Html Checker</strong> at <code>validator.w3.org</code> (three ways to submit: <em>Validate by URI</em> — paste the address of a published page; <em>by File Upload</em>; <em>by Direct Input</em> — paste the code). CSS has its own checker at <code>jigsaw.w3.org/css-validator</code>. <strong>Analogy:</strong> a spell-checker — it does not say the essay is good, only where rules are broken. Browsers are very forgiving: given broken markup they repair it by one standardised algorithm (lesson 1.6 showed this), so modern browsers end up with the same DOM tree — but the result may <em>not be what you intended</em> (for example <code>&lt;li&gt;</code> inside a <code>&lt;div&gt;</code>, or mis-nested <code>&lt;b&gt;</code>). Such code is <em>fragile</em>: it works today but breaks when you restructure the page, and it corrupts accessibility too (the accessibility tree is built from that very "repaired" DOM). The MOOC grades this, and at work it runs in CI.</p>
<p>Try the page <code>06-trang-loi-validator.html</code>, which deliberately contains typical errors:</p>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
&lt;title&gt;Thử validator&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div&gt;
  &lt;li&gt;Mục lạc chỗ&lt;/li&gt;
&lt;/div&gt;
&lt;img src="logo.svg"&gt;
&lt;p id="a"&gt;Một&lt;/p&gt;
&lt;p id="a"&gt;Hai&lt;/p&gt;
&lt;table align="center"&gt;&lt;tr&gt;&lt;td&gt;x&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
&lt;p&gt;Chưa đóng &lt;b&gt;đậm&lt;/p&gt;&lt;/b&gt;
&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Paste it into the validator's <em>Direct Input</em>. You will see messages at level <strong>Error</strong> (breaks the spec), <strong>Warning</strong> (should fix) and <strong>Info</strong>. The exact wording changes between tool versions, but the <em>kinds</em> of message are familiar. A reading guide:</p>
<table>
  <thead><tr><th>Kind of message (approximate wording)</th><th>What it means</th><th>Fix</th></tr></thead>
  <tbody>
    <tr><td>Start tag seen without seeing a doctype first</td><td>The opening declaration is missing</td><td>Add <code>&lt;!DOCTYPE html&gt;</code> on line 1</td></tr>
    <tr><td>Consider adding a "lang" attribute to the "html" start tag</td><td>(Warning) Language not declared</td><td><code>&lt;html lang="vi"&gt;</code></td></tr>
    <tr><td>Element "head" is missing a required instance of child element "title"</td><td>Missing <code>&lt;title&gt;</code> (or charset)</td><td>Add a descriptive <code>&lt;title&gt;</code></td></tr>
    <tr><td>An "img" element must have an "alt" attribute</td><td>Image without <code>alt</code></td><td>Add <code>alt</code> (or <code>alt=""</code> if decorative)</td></tr>
    <tr><td>Duplicate ID "a"</td><td>Two elements share an <code>id</code></td><td>Make every <code>id</code> unique</td></tr>
    <tr><td>Element "li" not allowed as child of element "div"</td><td>Wrong parent–child: <code>li</code> belongs in <code>ul</code>/<code>ol</code></td><td>Wrap in the right parent</td></tr>
    <tr><td>The "align" attribute on the "table" element is obsolete</td><td>An obsolete presentational attribute</td><td>Move it to CSS</td></tr>
    <tr><td>End tag "p" seen, but there were open elements / Stray end tag "div"</td><td>Mis-nested or surplus closing tag</td><td>Close tags in reverse order of opening</td></tr>
  </tbody>
</table>
<h4>Sample result: which line of file 06 produces which message</h4>
<p>Count the lines of <code>06-trang-loi-validator.html</code> from 1 (line 1 is <code>&lt;html&gt;</code>). The table below is what you <em>should see</em> when you paste it into the validator — each deliberate error in the code sits on exactly one row. The wording is <strong>approximate</strong>: this code has not been run through the real W3C server, so text and order may differ by version.</p>
<table>
  <thead><tr><th>Line</th><th>Code excerpt</th><th>Message (approximate)</th><th>Level</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>&lt;html&gt;</code></td><td>Start tag seen without seeing a doctype first. Expected <code>&lt;!DOCTYPE html&gt;</code>.</td><td>Error</td></tr>
    <tr><td>1</td><td><code>&lt;html&gt;</code></td><td>Consider adding a "lang" attribute to the "html" start tag.</td><td>Warning</td></tr>
    <tr><td>2–4</td><td><code>&lt;head&gt;…&lt;/head&gt;</code></td><td>No <code>&lt;meta charset&gt;</code> ⇒ may show "The character encoding was not declared…" (version-dependent)</td><td>Error</td></tr>
    <tr><td>7</td><td><code>&lt;li&gt;…&lt;/li&gt;</code></td><td>Element "li" not allowed as child of element "div" in this context.</td><td>Error</td></tr>
    <tr><td>9</td><td><code>&lt;img src="logo.svg"&gt;</code></td><td>An "img" element must have an "alt" attribute, except under certain conditions.</td><td>Error</td></tr>
    <tr><td>11</td><td><code>&lt;p id="a"&gt;</code></td><td>Duplicate ID "a". (line 10 is the first occurrence)</td><td>Error</td></tr>
    <tr><td>12</td><td><code>&lt;table align="center"&gt;</code></td><td>The "align" attribute on the "table" element is obsolete. Use CSS instead.</td><td>Error</td></tr>
    <tr><td>13</td><td><code>&lt;/p&gt;</code></td><td>End tag "p" seen, but there were open elements. / Unclosed element "b".</td><td>Error</td></tr>
    <tr><td>13</td><td><code>&lt;/b&gt;</code></td><td>Stray end tag "b". (or a close variant, e.g. "violates nesting rules")</td><td>Error</td></tr>
    <tr><td>14</td><td><code>&lt;/div&gt;</code></td><td>Stray end tag "div". (the <code>div</code> from line 6 was already closed on line 8)</td><td>Error</td></tr>
  </tbody>
</table>
<p>In total expect roughly <strong>9–10 Errors and 1–2 Warnings</strong>; the exact count can differ by tool version — do not worry if your real screen differs by a few lines. The "End tag p seen…" and "Stray end tag" messages both come from lines 13–14: <code>&lt;b&gt;…&lt;/p&gt;&lt;/b&gt;</code> closes <code>p</code> while <code>b</code> is still open, and the <code>&lt;/div&gt;</code> on line 14 closes an element that is no longer open. Note that line 7 (<code>li</code> in <code>div</code>) is reported even though the browser still displays it "normally" — which is the point of this section.</p>
<p><strong>How to read the list:</strong> (1) each message has a <em>line number</em> and an excerpt — go to that line; (2) <strong>fix the first error, then re-check</strong>: one wrongly closed tag often causes many errors after it, and fixing one can remove ten; (3) Warnings do not break the page, but a grader may still deduct marks; (4) re-validate until it reports "Document checking completed. No errors or warnings to show." (or similar). With a small checker I wrote (not W3C's — just to show the principle), run on the three sample pages the result is:</p>
<pre><code class="language-bash">node 03-kiem-a11y-mini.mjs 01-trang-te.html 02-trang-tot.html 06-trang-loi-validator.html</code></pre>
<div class="out">== 01-trang-te.html
  ✗ thẻ &lt;html&gt; thiếu lang (trình đọc màn hình không biết đọc tiếng gì)
  ✗ &lt;title&gt; "Trang" quá chung chung
  ✗ ảnh thiếu alt: &lt;img src="logo.svg"&gt;
  ✗ ô nhập không có label: &lt;input type="text" id="ten" placeholder="Họ và tên"&gt;
  ✗ ô nhập không có label: &lt;input type="text" id="ten" placeholder="Email"&gt;
  ✗ ô email nên dùng type="email": &lt;input type="text" id="ten" placeholder="Email"&gt;
  ✗ id trùng "ten" ×2
  ✗ tabindex dương (3) làm rối thứ tự Tab
  ✗ tabindex dương (1) làm rối thứ tự Tab
  ✗ &lt;div&gt; có onclick nhưng không focus được bằng Tab: &lt;div class="nut" onclick="alert('Đã gửi')"&gt;
  ✗ chữ liên kết vô nghĩa khi đứng một mình: "vào đây"
  ✗ chữ liên kết vô nghĩa khi đứng một mình: "vào đây"
  ✗ tiêu đề đầu tiên là h4, không phải h1
  ✗ CSS xoá outline mà không thay bằng viền focus khác
  → 14 vấn đề

== 02-trang-tot.html
  ✓ không thấy lỗi nào trong các phép kiểm này
  → 0 vấn đề

== 06-trang-loi-validator.html
  ✗ thiếu &lt;!DOCTYPE html&gt;
  ✗ thẻ &lt;html&gt; thiếu lang (trình đọc màn hình không biết đọc tiếng gì)
  ✗ thiếu &lt;meta charset&gt;
  ✗ ảnh thiếu alt: &lt;img src="logo.svg"&gt;
  ✗ id trùng "a" ×2
  ✗ không có thẻ tiêu đề nào
  → 6 vấn đề</div>
<p>Look closely: <code>01-trang-te.html</code> has 14 problems, <code>02-trang-tot.html</code> is clean for these checks, and our tiny checker does <em>not</em> see the "<code>li</code> inside <code>div</code>" or the mis-nested <code>&lt;b&gt;</code> on page 06 — W3C's real validator sees all of it. It also <em>does not measure colour contrast</em> (it misses the two colour errors on page 01 — white text on <code>#0a84ff</code> and <code>color: red</code>; use <code>04-tuong-phan.mjs</code> or DevTools). That is the point: <strong>automated tools catch only part of it</strong>; the rest is listening, tabbing and reading with your eyes.</p>
<div class="callout warn"><p><strong>Valid ≠ accessible, and invalid is not harmless.</strong> Valid markup can still have meaningless alt or poor contrast. Conversely, invalid markup (for example a duplicate <code>id</code>) <em>directly</em> breaks accessibility: <code>label for</code> attaches to the wrong field. WCAG 2.2 dropped its separate parsing criterion (4.1.1) because browsers handle syntax errors more consistently than before, but validating remains a good habit: it catches duplicate <code>id</code>s and misplaced elements — errors that cause accessibility errors. Two more automated tools worth using: <strong>Lighthouse</strong> (DevTools → Lighthouse tab → pick Accessibility) and <strong>WAVE</strong> / <strong>axe DevTools</strong> (browser extensions); see also lessons <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — panicking at 30 errors and fixing from the bottom up.</strong> Fix from the top down and re-check after a few fixes. Many errors below are just "aftershocks" of one unclosed tag above. An exam may show a snippet and ask for "the root error" — the answer is the <em>first</em> wrong place.</p></div>

<h3>Putting the site on the web: static hosting and GitHub Pages</h3>
<p>So far the page has lived only on your machine (an address like <code>file:///…</code> or <code>localhost</code>). For others to see it, the files must sit on an always-on <strong>server</strong> with a public address. A site made only of HTML/CSS/JS/images — no server-side code — is a <strong>static site</strong>, and its home is <strong>static hosting</strong>: the server does one job, take an address and return that file (the request–response cycle from <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>). <strong>Analogy:</strong> a librarian — you give a shelf number, they hand over that exact book; they invent nothing. Popular static hosts: <strong>GitHub Pages</strong>, Netlify, Vercel, Cloudflare Pages. The MOOC uses a simple free route and so do we: <strong>GitHub Pages</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create a public repo</span><span class="lz-d">On github.com → New repository, set Public. The home file is exactly <code>index.html</code> in the root.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Push the files</span><span class="lz-d">With Git (commands below) or Add file → Upload files.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Turn on Pages</span><span class="lz-d">Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main, folder / (root) → Save.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wait and open</span><span class="lz-d">A few minutes later the site is at <code>https://&lt;username&gt;.github.io/&lt;repo&gt;/</code>.</span></div>
</div>
<pre><code class="language-bash">git init
git add .
git commit -m "Trang dau tien"
git branch -M main
git remote add origin https://github.com/&lt;ten-nguoi-dung&gt;/&lt;ten-repo&gt;.git
git push -u origin main</code></pre>
<p>(Illustration only: replace <code>&lt;ten-nguoi-dung&gt;</code> and <code>&lt;ten-repo&gt;</code>; basic Git is in Web Foundations <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">lesson 1.3 — Git</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-1-4-github">lesson 1.4 — GitHub</a>. To go beyond static hosting — builds, environment variables, hosting with a server — see <a href="/courses/web-foundations/learn?lessonSlug=wf-14-3-deploy">lesson 14.3 — Putting it on a host</a>.)</p>
<div class="callout warn"><p><strong>Before typing the commands above:</strong> you need a GitHub account and an empty repo. GitHub no longer accepts your account password for <code>git push</code> over HTTPS (typing it gets rejected); use a <strong>Personal Access Token</strong> (GitHub → Settings → Developer settings) as the "password", or sign in through <strong>GitHub Desktop</strong> / VS Code, or use an SSH key. Create a <code>.gitignore</code> file (listing what must not be uploaded, such as <code>.env</code>) <em>before</em> <code>git add .</code> — see the "Attacker corner" box below. <strong>If Git feels daunting, for this lesson just use Add file → Upload files</strong> on the repo page: the result is identical.</p></div>
<h4>Two kinds of GitHub Pages address</h4>
<table>
  <thead><tr><th>Kind</th><th>Repo name</th><th>Address</th></tr></thead>
  <tbody>
    <tr><td>User site</td><td><code>&lt;tên-người-dùng&gt;.github.io</code></td><td><code>https://&lt;tên-người-dùng&gt;.github.io/</code></td></tr>
    <tr><td>Project site</td><td>any name, e.g. <code>clb-lap-trinh</code></td><td><code>https://&lt;tên-người-dùng&gt;.github.io/clb-lap-trinh/</code></td></tr>
  </tbody>
</table>
<p>Look at the second address: the site lives in the <em>subfolder</em> <code>/clb-lap-trinh/</code>. A consequence tied to <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a>: a <code>&lt;link&gt;</code> pointing at <code>/css/style.css</code> (starting with <code>/</code>) goes to <code>https://&lt;username&gt;.github.io/css/style.css</code> — <em>not</em> your project folder ⇒ the CSS is lost. <strong>Relative</strong> paths (<code>css/style.css</code>) work everywhere.</p>
<h4>Why must the home file be named <code>index.html</code>?</h4>
<p>When a browser requests an address ending in a folder (for example <code>https://…/clb-lap-trinh/</code>) without a file name, the server must choose a file to return. The universal web-server convention: <strong>look for a default file named <code>index.html</code> in that folder</strong> (the <em>default document</em>). Name it <code>home.html</code>, <code>trangchu.html</code> or <code>Index.html</code> and the server will not find it ⇒ a 404 or a directory listing. Your own server does the same — for example nginx (the server software sitting in front of your <code>cuongthai.com</code> web) has the configuration line:</p>
<pre><code class="language-text">server {
    root /var/www/clb-lap-trinh;
    index index.html;
}</code></pre>
<h4>Upper/lower case: the "works on my machine, breaks online" bug</h4>
<p>GitHub Pages (and most real servers) run on Linux, where <code>logo.svg</code> and <code>Logo.svg</code> are <strong>two different files</strong>. Windows and macOS by default do not distinguish (though they still remember the case you typed). So you mistype the case, it still works on your machine, then online the image or CSS vanishes.</p>
<table>
  <thead><tr><th>Where it runs</th><th>File names case-sensitive?</th></tr></thead>
  <tbody>
    <tr><td>Windows (NTFS)</td><td>Not by default</td></tr>
    <tr><td>macOS (APFS)</td><td>Not by default (can be configured differently when formatting)</td></tr>
    <tr><td>Linux (GitHub Pages, VPS, real servers)</td><td><strong>Yes</strong></td></tr>
    <tr><td>Domain names (<code>CuongThai.com</code> = <code>cuongthai.com</code>)</td><td>No (only the path after the domain is case-sensitive)</td></tr>
  </tbody>
</table>
<p>The cure: the convention of <strong>lowercase file names, no accents, no spaces, joined with hyphens</strong> (as in lesson 1.7), and <em>check before you push</em>. The checker <code>07-kiem-hoa-thuong.mjs</code> compares each path segment with the real file names on disk, on the sample site <code>07-site-hoa-thuong/</code> (a few deliberate mistakes):</p>
<pre><code class="language-javascript">function giai(tuThuMuc, ref) {
  let cur = tuThuMuc;
  const thuc = [];
  for (const doan of ref.split('/')) {
    if (doan === '' || doan === '.') continue;
    if (doan === '..') { cur = path.dirname(cur); thuc.push('..'); continue; }
    let ten = [];
    try { ten = fs.readdirSync(cur); } catch { return { kq: 'KHONG-CO' }; }
    if (ten.includes(doan)) { cur = path.join(cur, doan); thuc.push(doan); continue; }
    const gan = ten.find((t) =&gt; t.toLowerCase() === doan.toLowerCase());
    if (gan) { cur = path.join(cur, gan); thuc.push(gan); continue; }
    return { kq: 'KHONG-CO' };
  }
  return { kq: thuc.join('/') === ref ? 'OK' : 'SAI-HOA-THUONG', that: thuc.join('/') };
}</code></pre>
<div class="out">SAI HOA/THƯỜNG  css/Style.css  →  tên thật: css/style.css
OK       img/logo.svg
OK       gioi-thieu.html
SAI HOA/THƯỜNG  Lien-He.html  →  tên thật: lien-he.html
bỏ qua   https://example.com/
bỏ qua   #cuoi
SAI HOA/THƯỜNG  img/Logo.SVG  →  tên thật: img/logo.svg
KHÔNG CÓ tai-lieu/ke-hoach.html

Hệ điều hành của máy này: darwin
existsSync("css/Style.css") = true (true = hệ tệp của máy bạn KHÔNG phân biệt hoa/thường)</div>
<p>Note the last line: on this Mac, <code>fs.existsSync("css/Style.css")</code> returns <code>true</code> — the machine "forgives" the mistake, and if you only ever open the page locally you will never know. On a Linux server the result is <code>false</code>. For the same reason, a rename that changes only case (<code>Logo.svg</code> → <code>logo.svg</code>) in Git on Windows/Mac sometimes is not recorded; the safe way is two steps via a temporary name: <code>git mv Logo.svg tam.svg</code> then <code>git mv tam.svg logo.svg</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Index.html", "Logo.PNG" and folders starting with an underscore.</strong> Three classics on GitHub Pages: (1) the file is <code>Index.html</code> or <code>home.html</code> instead of <code>index.html</code>; (2) mismatched case as above; (3) GitHub Pages by default processes the site with the Jekyll tool, which <em>ignores</em> files and folders starting with <code>_</code> (for example <code>_assets/</code>) — files inside are not served. The cure: do not start names with an underscore, or add an empty file named <code>.nojekyll</code> to the root. Also wait a few minutes after pushing and press "Ctrl+F5" to bypass the browser cache.</p></div>
<div class="callout danger"><p><strong>Attacker corner / publishing safely</strong> — A public repo ⇒ <em>everything in it is public</em>, including old commit history. Beginners often push a <code>.env</code> file, API keys, passwords, or photos with personal data; deleting them in a later commit <strong>does not remove</strong> them from history, and automated tools scan public repos for leaked keys. Prevention: never put secrets in a static site (everything in a page is downloaded by the viewer's browser), use <code>.gitignore</code>, and if you did push one, treat that key as <em>leaked</em> — revoke it and create a new one (see the <a href="/courses/git">Git &amp; GitHub</a> course and <a href="/courses/web-foundations/learn?lessonSlug=wf-14-2-env-secrets">lesson 14.2 — Environment variables and secrets</a>). If you later attach a custom domain, do not leave a DNS record pointing at GitHub Pages when no site uses it: someone else can claim that subdomain (a <em>subdomain takeover</em>).</p></div>


<h3>Step-by-step practice: see accessibility, validation and publishing on your own machine</h3>
<p>Do this on your machine (Windows or Mac) with VS Code and Chrome. Create a folder <code>bai-1-8</code> and copy the lesson files in (the samples live in <code>chay/wed201c-d1-8-tro-nang-xuat-ban/</code>: <code>01-trang-te.html</code>, <code>02-trang-tot.html</code>, <code>logo.svg</code>…). If you prefer to type it yourself, here is the "bad" page — type it exactly:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Trang&lt;/title&gt;
&lt;style&gt;
  body { font-family: sans-serif; color: #777777; background: #ffffff; }
  *:focus { outline: none; }
  .nut { background: #0a84ff; color: #ffffff; padding: 8px 16px; display: inline-block; cursor: pointer; }
  .loi { color: red; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div&gt;CLB Lập trình FPTU&lt;/div&gt;
&lt;img src="logo.svg"&gt;
&lt;p&gt;Bấm &lt;a href="lich.html"&gt;vào đây&lt;/a&gt; để xem lịch. Bấm &lt;a href="quy-che.html"&gt;vào đây&lt;/a&gt; để đọc quy chế.&lt;/p&gt;
&lt;div&gt;Tên: &lt;input type="text" id="ten" placeholder="Họ và tên"&gt;&lt;/div&gt;
&lt;div&gt;Email: &lt;input type="text" id="ten" placeholder="Email"&gt;&lt;/div&gt;
&lt;div class="loi"&gt;Email chưa đúng&lt;/div&gt;
&lt;div class="nut" onclick="alert('Đã gửi')"&gt;Gửi&lt;/div&gt;
&lt;h4&gt;Liên hệ&lt;/h4&gt;
&lt;a href="#" tabindex="3"&gt;Facebook&lt;/a&gt; &lt;a href="#" tabindex="1"&gt;Zalo&lt;/a&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tab through the bad page</div><div class="lz-nsub">Open <code>01-trang-te.html</code> in Chrome. Put the mouse aside and press <code>Tab</code> repeatedly. You will see: (a) no focus ring; (b) Tab reaches "Zalo" before "Facebook" though Facebook comes first (because of <code>tabindex</code>); (c) the "Gửi" button is never selected.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Look at the accessibility tree</div><div class="lz-nsub">F12 → Elements tab → select the <code>&lt;img&gt;</code> tag → right pane <em>Accessibility</em>. Name is empty. Then select an <code>&lt;input&gt;</code>: Name is empty too (placeholder does not replace a label). Select <code>div.nut</code>: Role is not button.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lighthouse</div><div class="lz-nsub">F12 → Lighthouse tab → tick only <em>Accessibility</em> → <em>Analyze page load</em>. Note the score and the "Failing" list (alt, labels, contrast, link names…). Repeat with the good page in step 6 to compare.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run the small checker</div><div class="lz-nsub">In the VS Code terminal (inside the lesson folder): <code>node 03-kiem-a11y-mini.mjs 01-trang-te.html 02-trang-tot.html</code>. The output matches the validation section above: 14 problems for the bad page, 0 for the good one.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Fix them one by one</div><div class="lz-nsub">Copy <code>01</code> to <code>mine.html</code> and fix each item in the list (add <code>lang="vi"</code>, <code>alt</code>, <code>&lt;label for&gt;</code>, turn the <code>div</code> into a <code>button</code>, remove <code>tabindex</code>, change <code>#777777</code> to <code>#595959</code>, replace <code>*:focus</code> with <code>:focus-visible</code>…). <strong>Add two colour fixes the small checker CANNOT measure:</strong> change the <code>.nut</code> background to <code>#0b5cad</code> (white on <code>#0a84ff</code> is only 3.64:1) and the <code>.loi</code> colour to <code>#b00020</code> (<code>red</code> on white is only 3.99:1), then measure with <code>04-tuong-phan.mjs</code>. Re-run the checker after every few fixes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Compare with the good page</div><div class="lz-nsub">Open <code>02-trang-tot.html</code>. Tab: the first Tab reveals the "Skip to main content" link; a thick blue focus ring is clearly visible on every element; clicking the text "Họ và tên" moves the cursor into the field. Press Enter on the skip link and watch focus jump into the content.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Other eyes</div><div class="lz-nsub">DevTools → ⋮ → More tools → Rendering → <em>Emulate vision deficiencies</em>: try "Achromatopsia" on both pages. Then zoom the browser (<code>Ctrl +</code> / <code>Cmd +</code>) to 200%: is the good page still readable?</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Real vs fake button</div><div class="lz-nsub">Open <code>05-aria.html</code>. Tab to "Menu": Enter opens/closes the list, and in DevTools you see <code>aria-expanded</code> flip between <code>false</code>/<code>true</code>. Tab never reaches the fake "Menu giả". Press "Lưu" and notice "Đã lưu thành công" — a screen reader will announce it by itself (optional: turn on VoiceOver with <code>Cmd+F5</code> on Mac, or NVDA/Narrator on Windows).</div></div></div>
  <div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Validator</div><div class="lz-nsub">Go to <code>validator.w3.org</code> → <em>Validate by Direct Input</em> → paste the content of <code>06-trang-loi-validator.html</code> → <em>Check</em>. Fix the first error, re-check, repeat until clean. Then paste <code>02-trang-tot.html</code> to see what a clean page looks like.</div></div></div>
  <div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">Publish</div><div class="lz-nsub">Put <code>02-trang-tot.html</code> (renamed <code>index.html</code>) and <code>logo.svg</code> in a public repo following the four steps above. Open the <code>.github.io</code> address, then deliberately change <code>logo.svg</code> in the HTML to <code>Logo.svg</code>, push again and watch the image break online while still showing on your machine. Fix and push once more.</div></div></div>
</div>

<h3>🎯 What the exam asks</h3>
<p>This material belongs to MOOC 1 – Module 3; the <strong>TE</strong> (60 questions / 60 minutes) often asks about HTML tags/attributes, reading code and spotting errors. Seven sample scenarios (self-written, same style):</p>
<ol>
  <li><strong>TE 1 — alt.</strong> A decorative icon sits next to the text "Download" (the text already says it all). The correct way? A. omit <code>alt</code> · B. <code>alt="icon"</code> · C. <code>alt=""</code> · D. <code>alt="download icon"</code><br><strong>Answer: C.</strong> A decorative image needs an empty <code>alt</code> so readers skip it; omitting the attribute is an error. <em>Trap:</em> choosing B/D because "having alt is good" — but it causes redundant reading ("download icon, Download").</li>
  <li><strong>TE 2 — label.</strong> Given <code>&lt;label for="mail"&gt;Email&lt;/label&gt;&lt;input id="email" type="email"&gt;</code>. What happens when you click the text "Email"? A. the cursor enters the field · B. nothing · C. the form submits · D. a syntax error<br><strong>Answer: B.</strong> <code>for</code> must equal <code>id</code>: here "mail" ≠ "email" so the label is attached to no field. <em>Trap:</em> skimming and picking A.</li>
  <li><strong>TE 3 — Tab order.</strong> A page has three links A, B, C in source order; B has <code>tabindex="1"</code>. Pressing Tab repeatedly, the focus order is? A. A,B,C · B. B,A,C · C. C,B,A · D. B,C,A<br><strong>Answer: B.</strong> A positive <code>tabindex</code> goes ahead of everything else, then source order (A, C). <em>Trap:</em> picking A because you assume Tab always follows the source.</li>
  <li><strong>TE 4 — ARIA.</strong> A developer wants a keyboard-operable button. The best way? A. <code>&lt;div role="button"&gt;</code> · B. <code>&lt;span onclick&gt;</code> · C. <code>&lt;button&gt;</code> · D. an <code>&lt;a&gt;</code> without href<br><strong>Answer: C.</strong> ARIA rule 1: use the native element when it exists. A only renames; it adds no keyboard behaviour. <em>Trap:</em> picking A because "ARIA looks more professional".</li>
  <li><strong>TE 5 — Publishing.</strong> The image <code>&lt;img src="Images/Logo.png"&gt;</code> shows on a Windows machine but disappears on GitHub Pages; the real file is <code>images/logo.png</code>. Cause? A. GitHub blocks png · B. the Linux server is case-sensitive · C. missing <code>alt</code> · D. no <code>.nojekyll</code> yet<br><strong>Answer: B.</strong> Windows ignores case so the mismatch passes; Linux treats it as a different file. <em>Trap:</em> picking D because it sounds exotic — it only concerns folders starting with <code>_</code>.</li>
  <li><strong>TE 6 — POUR.</strong> Match each example to a principle (A. Perceivable · B. Operable · C. Understandable · D. Robust): (i) adding <code>alt</code> to an image; (ii) the whole page usable by keyboard alone.<br><strong>Answer: (i) A, (ii) B.</strong> <code>alt</code> lets people who cannot see the image still <em>perceive</em> the information (Perceivable); keyboard is a way to <em>operate</em> (Operable). <em>Trap:</em> choosing D for (ii) because "a keyboard is a device" — Robust is about code standard enough for assistive tools to interpret correctly.</li>
  <li><strong>TE 7 — Contrast.</strong> Text <code>#777</code> (short for <code>#777777</code>) on a white background, normal 16px non-bold size. Does it meet level AA? A. Yes, the eye can still read it · B. No, because about 4.47–4.48:1 &lt; 4.5:1 · C. Yes, because ≥ 3:1 · D. It cannot be measured by a formula<br><strong>Answer: B.</strong> Normal text needs ≥ 4.5:1; #777 on white is just under 4.48 (tools truncate or round, so you see 4.47 or 4.48) — the verdict is still fail. <em>Trap:</em> picking C because the 3:1 threshold is only for large text and UI components.</li>
</ol>
<p><strong>PE style</strong> — A practical exam typically gives a prepared page or asks you to build one with a form and images, and may also grade code quality (this is preparation advice, not a promise that "the exam always has X"). Prepare: every image has a sensible <code>alt</code>; every input has a correctly attached <code>label</code>; <code>lang</code>, <code>title</code>, <code>meta charset</code> present; use <code>button</code> for buttons; lowercase file names, home page exactly <code>index.html</code>; run the validator before submitting. Common mark-losers: duplicate <code>id</code>, missing <code>alt</code>, wrong <code>label for</code>, wrong-case image paths, submitting the wrong file. Practise more at the <a href="/exam?course=WED201c">WED201c exam room</a>.</p>

<h3>How it is done at a company</h3>
<p>At a company, accessibility and validation <strong>do not rely on one person's memory</strong>; they live in the process. In the team project <a href="/academy/courses/software-development-project">SWP391</a> or an OJT at FPT Software you will meet: (1) <strong>lint rules</strong> that catch issues as you type — with React there is <code>eslint-plugin-jsx-a11y</code> (flags <code>img</code> without <code>alt</code>, <code>div onclick</code>…), see <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">React course lesson 8.4 — Accessible components</a>; (2) <strong>automated checks in CI</strong> (continuous integration — a server runs tests on every push): axe, Lighthouse CI, validator, broken-link checkers; (3) a <strong>design system</strong> (a shared set of UI components) with colours that already pass contrast and buttons/inputs built correctly, so devs think less; (4) <strong>manual checks before release</strong>: Tab through the page, try a screen reader, zoom to 200%; (5) the <em>Definition of Done</em> checklist for UI tasks usually has a line "keyboard-operable, meets AA". For public-sector contracts, overseas clients, or the laws where a product is sold, WCAG level AA is often mandatory (the European Union has an accessibility law covering many digital products sold in the bloc from the end of June 2025). On publishing: static sites/docs usually go to static hosting with a <em>preview per pull request</em>; real apps (like your <code>cuongthai.com</code>: Next.js + Node.js in Docker behind nginx on a VPS) add a build step, environment variables and HTTPS — see the <a href="/courses/deploy-vps">Deploy to a VPS course</a> when you need it. Common point: <em>nobody drags files onto production by FTP</em>; everything goes through Git for history and rollback.</p>

<h3>The interviewer will ask</h3>
<ol>
  <li><strong>“Why not use <code>&lt;div onclick&gt;</code> as a button?”</strong><br><em>Short answer:</em> It cannot take focus by Tab, has no "button" role for readers, and Enter/Space do not activate it — only a mouse works. <code>&lt;button&gt;</code> gives all three for free; rebuilding it with ARIA is long and error-prone.</li>
  <li><strong>“What is POUR? Give one example for each letter.”</strong><br><em>Short answer:</em> Perceivable (alt text, video captions), Operable (keyboard use, focus ring), Understandable (<code>lang</code>, clear labels, helpful errors), Robust (correct HTML, name–role–value so assistive tech can interpret). The usual target is level AA.</li>
  <li><strong>“When do you use ARIA? What does ‘No ARIA is better than bad ARIA’ mean?”</strong><br><em>Short answer:</em> Only when HTML has no element for what I am building (an icon button needs <code>aria-label</code>, a disclosure button needs <code>aria-expanded</code>, a message region <code>role="status"</code>). Wrong ARIA (a role contradicting the tag, <code>aria-hidden</code> on focusable elements) makes readers say wrong things, which is worse than none; ARIA also adds no keyboard behaviour.</li>
  <li><strong>“The site works locally but images/CSS vanish on GitHub Pages. What do you check?”</strong><br><em>Short answer:</em> Open DevTools → Network to see which file returns 404; compare file names with paths letter by letter including case (Linux servers are case-sensitive); check paths starting with <code>/</code> when the site lives under <code>/repo-name/</code>; the home file is named <code>index.html</code>; folders starting with <code>_</code> are skipped by Jekyll.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Scenario: the school programming club asks you to fix its old sign-up page <code>01-trang-te.html</code> so everyone can use it, and publish it.</li>
    <li>Run <code>node 03-kiem-a11y-mini.mjs 01-trang-te.html</code> and fix a copy <code>mine.html</code> until it reports 0 problems (note: this small checker <strong>does not measure contrast</strong>, so "0 problems" does not mean the colour errors are gone). Use <code>04-tuong-phan.mjs</code> (add your colour pairs to the <code>cap</code> array) to pick text colours with ≥ 4.5:1.</li>
    <li>Tab through the whole page by keyboard (no mouse); run Lighthouse → Accessibility; paste into validator.w3.org until no Error remains.</li>
    <li>Self-mark: compare <code>mine.html</code> with <code>02-trang-tot.html</code> — that file is the model answer (do not open it until you have finished). For every difference, ask why.</li>
    <li>Rename to <code>index.html</code>, publish on GitHub Pages in four steps; open the public address on your phone.</li>
  </ol>
  <p><strong>Done when:</strong> the small checker prints "0 vấn đề" (0 problems); the colours <code>#595959</code>, <code>#0b5cad</code>, <code>#b00020</code> (on/with a white background) all measure ≥ 4.5:1 with <code>04-tuong-phan.mjs</code>; Lighthouse Accessibility lists no contrast, alt or label item under Failing (record your real score; do not chase a preset number); the validator shows no Error; the <code>https://….github.io/…</code> address opens the page with image and CSS intact.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Accessibility / a11y</span><span class="v">Designing so everyone, including people with disabilities, can use the page.</span></div>
  <div class="kv"><span class="k">Screen reader</span><span class="v">Software that reads the page aloud, like NVDA, JAWS, VoiceOver.</span></div>
  <div class="kv"><span class="k">WCAG POUR</span><span class="v">Perceivable, Operable, Understandable, Robust — the four WCAG principles.</span></div>
  <div class="kv"><span class="k">Contrast ratio</span><span class="v">From 1:1 to 21:1; normal text needs ≥ 4.5:1 (level AA).</span></div>
  <div class="kv"><span class="k">ARIA</span><span class="v">role/property/state attributes adding meaning to the accessibility tree; only when HTML falls short.</span></div>
  <div class="kv"><span class="k">Validator (validator)</span><span class="v">A tool checking code against the spec; the W3C Markup Validator for HTML.</span></div>
  <div class="kv"><span class="k">Static hosting (static hosting)</span><span class="v">A server that only returns HTML/CSS/JS/image files; e.g. GitHub Pages.</span></div>
  <div class="kv"><span class="k">Case-sensitive (case-sensitive)</span><span class="v">Linux treats <code>Logo.svg</code> and <code>logo.svg</code> as different files.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Accessibility means designing for everyone; screen readers read the accessibility tree that semantic HTML creates.</li>
  <li>WCAG 2.2 has four POUR principles; the realistic target is level AA.</li>
  <li>Three basics: purposeful alt (<code>alt=""</code> for decorative images), <code>label for</code> matching <code>id</code>, tab order following the source with focus always visible; text needs ≥ 4.5:1 contrast and colour is never the only signal.</li>
  <li>ARIA only supplements when HTML falls short; "No ARIA is better than bad ARIA"; use the native element first.</li>
  <li>Validate with the W3C validator: fix the first error first; valid does not mean accessible — also check with Tab, Lighthouse and your ears.</li>
  <li>Publishing: home file named <code>index.html</code>, lowercase file names because Linux servers are case-sensitive, relative paths, never push secrets to a public repo.</li>
</ul>
<p>📌 Read more (official):</p>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5 (MOOC 1)</span><span class="lc-sub">The course behind this subject: Module 3 covers accessibility, human factors, validation and putting code on the web.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Accessibility</span><span class="lc-sub">Accessibility explained from scratch, with HTML, CSS and ARIA examples.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Understanding WCAG</span><span class="lc-sub">The four POUR principles and WCAG criteria explained in plain words.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — ARIA</span><span class="lc-sub">Look up ARIA roles, properties and states, with warnings on when not to use it.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Debugging_HTML" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">MDN — Debugging HTML</span><span class="lc-sub">How to use a validator and read its errors to fix HTML.</span></span>
</a>
<a class="link-card" href="https://pages.github.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">GitHub Pages</span><span class="lc-sub">The official page: create a free static site from a repo.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/accessibility" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn Accessibility</span><span class="lc-sub">A short Google course on accessibility with working examples.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 1 · Bài 1.8 · MOOC 1 – Module 3 (buổi 3, CLO1)</span>
<h2>Trợ năng, yếu tố con người, kiểm chuẩn và xuất bản: để ai cũng dùng được trang, mã đạt chuẩn và site thật sự nằm trên mạng</h2>
<p class="lead">Một trang đẹp mà người dùng trình đọc màn hình không đặt được đơn, người chỉ dùng bàn phím không bấm được nút, hay lên mạng thì mất ảnh là một trang hỏng. Học xong bài này bạn sẽ <strong>hiểu ai cần trợ năng và WCAG 2.2 (bốn nguyên tắc POUR)</strong>, viết đúng <strong>alt, label, thứ tự Tab, tương phản màu</strong>, biết <strong>khi nào cần ARIA</strong> (và vì sao "không ARIA còn hơn ARIA tồi"), <strong>đọc được lỗi của W3C validator</strong>, và <strong>đưa site lên GitHub Pages</strong> mà không dính lỗi hoa/thường hay <code>index.html</code>.</p>

<p>Bài này ứng với <strong>MOOC 1 – Module 3 (buổi 3 trên FLM, CLO1)</strong> của chuyên đề Coursera "Web Design for Everybody": các phần <em>Accessibility</em> (trợ năng), <em>Human factors</em> (yếu tố con người), <em>Validate code</em> (kiểm chuẩn mã) và <em>Putting code on the web</em> (đưa mã lên mạng). Bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-a11y-xuat-ban">1.4</a> đã điểm nhanh "năm phép kiểm"; bài này <strong>đi sâu</strong>: vì sao, đo bằng gì, sửa thế nào, và làm sao để tự kiểm được chứ không tin lời người khác. Nền về biểu mẫu ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-form">bài 1.3</a>, ngữ nghĩa ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a>, ảnh/đường dẫn ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a> — bài này dùng lại, không giảng lại. Phần nền bạn cũng đã gặp ở khoá Nền tảng Web: <a href="/courses/web-foundations/learn?lessonSlug=wf-2-5-tables-media-a11y">bài 2.5 — Bảng, media và khả năng tiếp cận</a>; ở đây ta học theo kiểu môn WED201c và theo dạng đề thi.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Hiểu người dùng</span><span class="lz-d">Ai dùng trình đọc màn hình, ai chỉ dùng bàn phím, ai nhìn kém.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Làm đúng bằng HTML</span><span class="lz-d">alt, label, thứ tự Tab, tương phản.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ARIA khi HTML thiếu</span><span class="lz-d">Chỉ bổ sung, không thay thế.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm chuẩn</span><span class="lz-d">W3C validator + bộ kiểm trợ năng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xuất bản</span><span class="lz-d">GitHub Pages, index.html, chữ hoa/thường.</span></div>
</div>

<h3>Trợ năng (accessibility) là gì, và ai cần nó?</h3>
<p><strong>Trợ năng</strong> (accessibility, viết tắt <strong>a11y</strong> — chữ a, 11 chữ cái ở giữa, chữ y) là việc thiết kế để <strong>mọi người đều dùng được trang web</strong>, kể cả người có khiếm khuyết hoặc đang gặp hoàn cảnh khó. <strong>Liên tưởng:</strong> một toà nhà có bậc thang thì người ngồi xe lăn không vào được; thêm <em>đường dốc</em> thì xe lăn vào được — nhưng cũng người đẩy xe nôi, người xách vali, người bị gãy chân. Trợ năng trên web cũng vậy: sửa cho một nhóm thường làm lợi cho <em>tất cả</em>.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Người mù / dùng trình đọc màn hình</span><span class="v">Không nhìn trang; một phần mềm đọc to nội dung và hướng dẫn thao tác bằng bàn phím.</span></div>
  <div class="kv"><span class="k">Người nhìn kém (low vision)</span><span class="v">Phóng to trang, cần chữ đủ tương phản, cần trang không vỡ khi phóng to.</span></div>
  <div class="kv"><span class="k">Người mù màu (color blindness)</span><span class="v">Khó phân biệt một số cặp màu — đừng chỉ dùng màu để báo lỗi/trạng thái.</span></div>
  <div class="kv"><span class="k">Người chỉ dùng bàn phím</span><span class="v">Do khó dùng chuột (run tay, chấn thương, thiết bị hỗ trợ) — mọi thứ phải với tới bằng Tab/Enter.</span></div>
  <div class="kv"><span class="k">Người điếc / khiếm thính</span><span class="v">Cần phụ đề (captions) cho video và âm thanh.</span></div>
  <div class="kv"><span class="k">Người có khó khăn nhận thức</span><span class="v">Cần chữ rõ, bố cục quen thuộc, thông báo lỗi dễ hiểu, không bị hối thúc.</span></div>
  <div class="kv"><span class="k">Tạm thời / hoàn cảnh</span><span class="v">Gãy tay, đứng ngoài nắng chói, đang ở nơi ồn, chỉ rảnh một tay trên tàu — ai cũng có lúc là "người khuyết tật tạm thời".</span></div>
</div>

<h4>Trình đọc màn hình đọc trang bằng cách nào?</h4>
<p><strong>Trình đọc màn hình</strong> (screen reader) là phần mềm đọc to nội dung trang. Các tên bạn nên biết: <strong>NVDA</strong> (miễn phí, Windows), <strong>JAWS</strong> (trả phí, Windows), <strong>Narrator</strong> (có sẵn trong Windows), <strong>VoiceOver</strong> (có sẵn trong macOS và iPhone; trên Mac bật/tắt bằng <code>Cmd+F5</code>), <strong>TalkBack</strong> (Android). Nó <em>không đọc ảnh chụp màn hình</em>. Nó đọc một cấu trúc do trình duyệt dựng ra từ DOM (đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>) gọi là <strong>cây trợ năng</strong> (accessibility tree): mỗi nút trong cây có <em>tên</em> (name), <em>vai trò</em> (role: nút, liên kết, ô nhập, tiêu đề…) và <em>trạng thái</em> (state: đang mở, đã chọn…). Vì vậy HTML ngữ nghĩa quan trọng: thẻ đúng ⇒ vai trò đúng, miễn phí.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">HTML</span><span class="lz-t">Mã bạn viết</span><span class="lz-d">Thẻ, thuộc tính, chữ.</span></div>
  <div class="lz-step"><span class="lz-k">DOM</span><span class="lz-t">Cây phần tử</span><span class="lz-d">Trình duyệt phân tích HTML.</span></div>
  <div class="lz-step"><span class="lz-k">Cây trợ năng</span><span class="lz-t">Tên + vai trò + trạng thái</span><span class="lz-d">Chỉ giữ thứ có ý nghĩa với người dùng.</span></div>
  <div class="lz-step"><span class="lz-k">Đầu ra</span><span class="lz-t">Giọng nói / chữ nổi</span><span class="lz-d">Ví dụ: "Gửi đăng ký, nút".</span></div>
</div>
<p>Người dùng thành thạo không nghe từ đầu đến cuối như đọc sách. Họ <strong>nhảy</strong>: theo tiêu đề (phím <code>H</code> trong NVDA/JAWS), theo vùng mốc (<code>main</code>, <code>nav</code>), theo danh sách liên kết, theo ô biểu mẫu. Hệ quả cho người làm web: tiêu đề đúng cấp, vùng mốc đúng, chữ liên kết có nghĩa khi đứng một mình, ô nhập có tên, bảng có <code>caption</code> và <code>th scope</code> (chi tiết ở mục Biểu mẫu).</p>
<div class="callout warn"><p><strong>Sự cố thật</strong> — Năm 2019, một người dùng mù ở Mỹ (Guillermo Robles) kiện chuỗi Domino's Pizza vì không đặt được pizza trên website và app bằng trình đọc màn hình. Toà phúc thẩm liên bang vòng 9 phán rằng luật ADA áp dụng cho cả website và app của doanh nghiệp có liên hệ với cửa hàng thực, và việc đòi hỏi khả năng tiếp cận không vi phạm quyền được xét xử công bằng của doanh nghiệp; toà huỷ quyết định bác đơn và trả vụ về toà cấp dưới xét tiếp (bài không nói toà ra lệnh buộc Domino's sửa). <em>Bài học:</em> trợ năng không chỉ là "tốt bụng" mà có thể là yêu cầu pháp lý. Ngoài ra, các báo cáo WebAIM Million (WebAIM tự động quét trang chủ của một triệu website phổ biến nhất hằng năm) liên tục cho thấy phần lớn trang chủ có lỗi trợ năng phát hiện được tự động, trong đó <em>chữ thiếu tương phản</em> và <em>ảnh thiếu alt</em> luôn nằm trong nhóm lỗi hàng đầu — đúng những thứ bài này dạy sửa.</p></div>

<h3>WCAG 2.2 và bốn nguyên tắc POUR</h3>
<p><strong>WCAG</strong> (Web Content Accessibility Guidelines — Hướng dẫn trợ năng nội dung web) là chuẩn của W3C. <strong>WCAG 2.2</strong> trở thành W3C Recommendation (khuyến nghị chính thức) vào tháng 10/2023; nó tương thích ngược với 2.1 (trang đạt 2.2 thì cũng đạt 2.1). WCAG tổ chức thành <strong>bốn nguyên tắc</strong>, nhớ bằng chữ <strong>POUR</strong> (nghĩa là "rót"):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">Perceivable — Nhận biết được</div><div class="lz-nsub">Thông tin không được "vô hình" với giác quan nào: ảnh có alt, video có phụ đề, chữ đủ tương phản.</div></div></div>
  <div class="lz-node"><span class="lz-badge">O</span><div class="lz-nbody"><div class="lz-ntitle">Operable — Thao tác được</div><div class="lz-nsub">Dùng được bằng bàn phím, đủ thời gian, không gây co giật, thấy rõ đang ở đâu (focus).</div></div></div>
  <div class="lz-node"><span class="lz-badge">U</span><div class="lz-nbody"><div class="lz-ntitle">Understandable — Hiểu được</div><div class="lz-nsub">Khai báo ngôn ngữ, nhãn rõ, hành vi dự đoán được, thông báo lỗi giúp người dùng sửa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">R</span><div class="lz-nbody"><div class="lz-ntitle">Robust — Vững chắc</div><div class="lz-nsub">Mã đủ chuẩn để nhiều trình duyệt và công cụ hỗ trợ hiểu đúng: dùng thẻ đúng nghĩa, tên–vai trò–giá trị đủ.</div></div></div>
</div>
<p>Dưới bốn nguyên tắc là các <strong>tiêu chí thành công</strong> (success criteria, viết tắt SC), mỗi cái có số (ví dụ 1.4.3) và một <strong>mức</strong>: <strong>A</strong> (tối thiểu), <strong>AA</strong> (mức luật và hợp đồng thường đòi hỏi), <strong>AAA</strong> (cao nhất, không đòi cho cả site). Mục tiêu thực tế của dự án thường là <strong>AA</strong>. Bảng dưới nối từng thứ bạn sẽ làm hôm nay với tiêu chí tương ứng — bạn <em>không</em> cần thuộc số, nhưng nên biết nó thuộc nguyên tắc nào:</p>
<table>
  <thead><tr><th>Việc bạn làm</th><th>Nguyên tắc</th><th>SC (mức)</th></tr></thead>
  <tbody>
    <tr><td>Ảnh có <code>alt</code> phù hợp</td><td>P</td><td>1.1.1 Non-text Content (A)</td></tr>
    <tr><td>Dùng thẻ tiêu đề, danh sách, <code>label</code> đúng nghĩa</td><td>P</td><td>1.3.1 Info and Relationships (A)</td></tr>
    <tr><td>Không chỉ dùng màu để báo hiệu</td><td>P</td><td>1.4.1 Use of Color (A)</td></tr>
    <tr><td>Tương phản chữ ≥ 4,5:1 (chữ lớn ≥ 3:1)</td><td>P</td><td>1.4.3 Contrast (Minimum) (AA)</td></tr>
    <tr><td>Phóng to chữ 200% không vỡ</td><td>P</td><td>1.4.4 Resize Text (AA)</td></tr>
    <tr><td>Mọi thứ dùng được bằng bàn phím</td><td>O</td><td>2.1.1 Keyboard (A)</td></tr>
    <tr><td>Liên kết "bỏ qua tới nội dung chính"</td><td>O</td><td>2.4.1 Bypass Blocks (A)</td></tr>
    <tr><td><code>&lt;title&gt;</code> mô tả từng trang</td><td>O</td><td>2.4.2 Page Titled (A)</td></tr>
    <tr><td>Thấy rõ viền focus</td><td>O</td><td>2.4.7 Focus Visible (AA)</td></tr>
    <tr><td>Vùng bấm đủ lớn (tối thiểu 24×24 điểm CSS) — mới ở 2.2</td><td>O</td><td>2.5.8 Target Size (Minimum) (AA)</td></tr>
    <tr><td><code>lang</code> trên <code>&lt;html&gt;</code></td><td>U</td><td>3.1.1 Language of Page (A)</td></tr>
    <tr><td>Mỗi ô nhập có nhãn; báo lỗi bằng chữ</td><td>U</td><td>3.3.1 / 3.3.2 (A)</td></tr>
    <tr><td>Mọi thành phần có tên + vai trò + trạng thái</td><td>R</td><td>4.1.2 Name, Role, Value (A)</td></tr>
  </tbody>
</table>
<p>WCAG 2.2 thêm một nhóm tiêu chí mới (như kích thước vùng bấm tối thiểu, thao tác kéo thả phải có cách thay thế, viền focus không bị che) và <em>bỏ</em> tiêu chí 4.1.1 Parsing vì trình duyệt hiện đại đã xử lý mã lỗi thống nhất. Đề thi WED201c không hỏi số tiêu chí, nhưng hay hỏi <strong>ý nghĩa bốn chữ POUR</strong> và <strong>ví dụ nào thuộc nguyên tắc nào</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Trang đạt chuẩn W3C validator là trang dễ tiếp cận".</strong> Sai. Validator chỉ kiểm <em>cú pháp</em> HTML (thẻ đóng/mở, thuộc tính hợp lệ). Một trang <code>&lt;img src="a.png" alt="ảnh"&gt;</code> hợp lệ nhưng alt vô dụng. Ngược lại, "dễ tiếp cận" cần kiểm cả bằng bàn phím, màu sắc, và nghe thử. Hai việc bổ sung nhau, không thay nhau.</p></div>


<h3>Văn bản thay thế (alt): tốt và xấu</h3>
<p><code>alt</code> là chữ thay cho ảnh: trình đọc màn hình đọc nó thay vì "nhìn" ảnh; nó cũng hiện ra khi ảnh không tải được. Câu hỏi để chọn alt là <strong>"nếu ảnh biến mất, người đọc cần mất đi thông tin gì?"</strong> — viết đúng thông tin đó. <strong>Liên tưởng:</strong> bạn đang gọi điện kể cho bạn nghe về trang web; bạn sẽ nói gì về tấm ảnh này để họ hiểu trang?</p>
<table>
  <thead><tr><th>Loại ảnh</th><th>Cách viết alt</th><th>Ví dụ tốt</th><th>Ví dụ xấu</th></tr></thead>
  <tbody>
    <tr><td>Ảnh mang thông tin</td><td>Mô tả nội dung ngắn gọn</td><td><code>alt="Sinh viên FPTU nhận giải nhất cuộc thi lập trình"</code></td><td><code>alt="ảnh"</code>, <code>alt="IMG_2041.jpg"</code></td></tr>
    <tr><td>Ảnh trang trí</td><td><code>alt</code> rỗng để bị bỏ qua</td><td><code>alt=""</code></td><td>Bỏ hẳn thuộc tính <code>alt</code></td></tr>
    <tr><td>Ảnh làm nút/liên kết</td><td>Mô tả <em>việc sẽ xảy ra</em>, không mô tả hình</td><td><code>alt="Về trang chủ"</code></td><td><code>alt="logo màu xanh"</code></td></tr>
    <tr><td>Ảnh có chữ (logo, banner)</td><td>Chép lại đúng chữ trong ảnh</td><td><code>alt="Logo CLB Lập trình FPTU"</code></td><td><code>alt="hình tròn màu xanh"</code></td></tr>
    <tr><td>Biểu đồ phức tạp</td><td>alt ngắn nêu kết luận + mô tả đầy đủ ngay trong trang (đoạn văn/bảng)</td><td><code>alt="Biểu đồ cột: số thành viên tăng qua các tháng"</code></td><td>Nhét 5 câu số liệu vào alt</td></tr>
  </tbody>
</table>
<p>Ba thói quen: (1) <strong>đừng mở đầu bằng "hình ảnh của…"</strong> — trình đọc đã tự nói "hình" rồi; (2) <strong>đừng nhồi từ khoá</strong> cho SEO; (3) nếu ảnh trang trí thì <code>alt=""</code> (rỗng, <em>nhưng có mặt</em>) — thiếu hẳn thuộc tính thì có trình đọc sẽ đọc cả tên tệp, và validator báo lỗi. Cách tốt nhất để ảnh trang trí khỏi cần alt là đưa nó vào CSS (<code>background-image</code>) — bài 2.8.</p>
<pre><code class="language-html">&lt;!-- XẤU --&gt;
&lt;img src="IMG_2041.jpg"&gt;
&lt;img src="giai-nhat.jpg" alt="ảnh"&gt;
&lt;a href="index.html"&gt;&lt;img src="logo.svg" alt="logo màu xanh"&gt;&lt;/a&gt;

&lt;!-- TỐT --&gt;
&lt;img src="giai-nhat.jpg" alt="Nhóm sinh viên FPTU cầm cúp giải nhất cuộc thi lập trình" width="640" height="360"&gt;
&lt;img src="duong-ke.svg" alt="" width="640" height="8"&gt;
&lt;a href="index.html"&gt;&lt;img src="logo.svg" alt="Về trang chủ CLB Lập trình FPTU" width="48" height="48"&gt;&lt;/a&gt;</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Có alt là xong".</strong> <code>alt="ảnh"</code>, <code>alt="image"</code>, <code>alt="IMG_2041.jpg"</code> vượt qua bộ kiểm "có alt không" nhưng vô ích — còn tệ hơn vì làm người nghe mất thời gian. Công cụ tự động chỉ biết <em>có hay không</em>; <em>chất lượng</em> phải do bạn xét. Đề thi hay cho một ảnh trang trí rồi hỏi cách viết đúng: đáp án là <code>alt=""</code>.</p></div>

<h3>Biểu mẫu: gắn label với input</h3>
<p>Ô nhập không có tên thì trình đọc chỉ nói "ô soạn thảo" — người nghe không biết gõ gì. Cách gắn tên chuẩn là thẻ <code>&lt;label&gt;</code>. Có hai cách (xem lại <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-form">bài 1.3</a>): <strong>(a)</strong> <code>for</code> của label trùng <code>id</code> của input; <strong>(b)</strong> bọc input bên trong label. Lợi ích thêm: bấm vào chữ label thì con trỏ nhảy vào ô (vùng bấm to hơn — tốt cho người run tay và điện thoại). Hai bẫy: <strong><code>placeholder</code> không phải label</strong> (biến mất khi gõ, màu thường quá nhạt, nhiều trình đọc không coi là tên đáng tin) và <strong><code>id</code> trùng nhau</strong> (label chỉ gắn vào ô đầu tiên).</p>
<pre><code class="language-html">  &lt;form action="#" method="post"&gt;
    &lt;p&gt;&lt;label for="ten"&gt;Họ và tên&lt;/label&gt;&lt;br&gt;
       &lt;input type="text" id="ten" name="ten" autocomplete="name" required&gt;&lt;/p&gt;
    &lt;p&gt;&lt;label for="email"&gt;Email&lt;/label&gt;&lt;br&gt;
       &lt;input type="email" id="email" name="email" autocomplete="email" required aria-describedby="email-goi-y"&gt;
       &lt;br&gt;&lt;small id="email-goi-y" class="goi-y"&gt;Ví dụ: ten@example.com&lt;/small&gt;&lt;/p&gt;
    &lt;button class="nut" type="submit"&gt;Gửi đăng ký&lt;/button&gt;
  &lt;/form&gt;</code></pre>
<p>Ba chi tiết đáng giá trong đoạn trên: <code>type="email"</code> (bàn phím điện thoại hiện ký tự @ và trình duyệt kiểm sơ dạng email), <code>autocomplete="name"</code>/<code>"email"</code> (trình duyệt tự điền — WCAG gọi là "xác định mục đích ô nhập", giúp cả người có khó khăn gõ phím lẫn người khó nhớ), và <code>aria-describedby</code> trỏ tới dòng gợi ý để trình đọc đọc thêm gợi ý sau tên ô. Cách hiện lỗi sau khi người dùng gửi sai (bằng JavaScript) nằm ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d3-9-validate-form">bài 3.9</a>; nguyên tắc ở đây: <strong>lỗi phải nói bằng chữ, đặt cạnh ô, và không chỉ tô đỏ</strong>.</p>
<h4>Nhóm radio/checkbox: <code>fieldset</code> và <code>legend</code></h4>
<p>Mỗi radio hay checkbox có <code>label</code> riêng ("Trực tiếp", "Trực tuyến"), nhưng người nghe cũng cần biết <em>câu hỏi chung</em> của cả nhóm. Với nhóm radio/checkbox, hãy bọc chúng trong <code>&lt;fieldset&gt;</code> và đặt câu hỏi vào <code>&lt;legend&gt;</code>; trình đọc màn hình thường đọc tên nhóm trước các lựa chọn. <strong>Liên tưởng:</strong> <code>legend</code> là tiêu đề của một khung câu hỏi trong phiếu khảo sát giấy; mỗi <code>label</code> là một ô tích bên dưới.</p>
<pre><code class="language-html">&lt;fieldset&gt;
  &lt;legend&gt;Hình thức tham dự&lt;/legend&gt;
  &lt;label&gt;&lt;input type="radio" name="hinh-thuc" value="truc-tiep"&gt; Trực tiếp&lt;/label&gt;
  &lt;label&gt;&lt;input type="radio" name="hinh-thuc" value="truc-tuyen"&gt; Trực tuyến&lt;/label&gt;
&lt;/fieldset&gt;</code></pre>
<p>Các radio trong cùng nhóm dùng chung <code>name</code> (để chọn một trong hai). Quy tắc nhớ: <strong>một ô nhập lẻ ⇒ <code>label</code>; một nhóm lựa chọn ⇒ <code>fieldset</code> + <code>legend</code> (và mỗi lựa chọn vẫn có <code>label</code>)</strong>. Với <strong>bảng dữ liệu</strong>, trình đọc dựa vào <code>&lt;caption&gt;</code> (tên bảng) và <code>&lt;th scope="col"&gt;</code>/<code>scope="row"</code> (ô tiêu đề thuộc cột hay hàng) — xem lại <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a>. Đừng dùng thuộc tính <code>title</code> làm tên chính cho ô nhập hay bảng: nó chỉ hiện khi rê chuột, người dùng bàn phím và cảm ứng gần như không thấy, và trình đọc không phải lúc nào cũng đọc.</p>


<h3>Bàn phím: thứ tự Tab, focus và liên kết "bỏ qua"</h3>
<p>Nhiều người không bao giờ dùng chuột. Họ nhấn <code>Tab</code> để nhảy sang phần tử kế, <code>Shift+Tab</code> để lùi, <code>Enter</code> để mở liên kết hoặc bấm nút, <code>Space</code> để bấm nút/đánh dấu ô chọn. Thứ tự Tab mặc định là <strong>thứ tự các phần tử trong mã HTML</strong> (không phải thứ tự bạn thấy trên màn hình!) và chỉ dừng ở phần tử <em>focus được</em>:</p>
<table>
  <thead><tr><th>Phần tử</th><th>Tab dừng lại?</th><th>Ghi chú</th></tr></thead>
  <tbody>
    <tr><td><code>&lt;a href&gt;</code>, <code>&lt;button&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;select&gt;</code>, <code>&lt;textarea&gt;</code></td><td>Có, tự động</td><td>Có sẵn phím Enter/Space, có sẵn vai trò.</td></tr>
    <tr><td><code>&lt;a&gt;</code> không có <code>href</code></td><td>Không</td><td>Chỉ là chữ thường.</td></tr>
    <tr><td><code>&lt;div onclick&gt;</code>, <code>&lt;span onclick&gt;</code></td><td>Không</td><td>Chuột bấm được, bàn phím không — lỗi kinh điển.</td></tr>
    <tr><td><code>tabindex="0"</code></td><td>Có, theo thứ tự mã</td><td>Làm một phần tử thường focus được (chỉ dùng cho thành phần tự chế, và bạn phải tự xử lý phím).</td></tr>
    <tr><td><code>tabindex="-1"</code></td><td>Không (chỉ focus bằng JS)</td><td>Dùng khi cần chuyển focus bằng mã, ví dụ vào hộp thoại.</td></tr>
    <tr><td><code>tabindex="1"</code>, <code>"2"</code>…</td><td>Nhảy lên TRƯỚC mọi thứ</td><td><strong>Đừng dùng</strong>: phá thứ tự tự nhiên, rất khó bảo trì.</td></tr>
  </tbody>
</table>
<p>Muốn đổi thứ tự Tab, hãy <strong>đổi thứ tự trong mã HTML</strong>, đừng gán số <code>tabindex</code>. Thứ hai là <strong>thấy được focus</strong>: viền focus cho biết "tôi đang ở đâu". Dòng <code>*:focus { outline: none; }</code> xoá nó đi là lỗi trợ năng phổ biến nhất của người mới. Nếu viền mặc định xấu thì <em>thay</em> bằng viền đẹp hơn, đừng xoá. Pseudo-class <code>:focus-visible</code> chỉ hiện viền khi cần (bàn phím), không hiện khi bấm chuột (chi tiết pseudo-class ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d2-9-vi-tri-hieu-ung">bài 2.9</a>). Thứ ba, trang có thanh menu dài ở đầu thì người dùng bàn phím phải Tab qua hết mỗi trang mới tới nội dung ⇒ thêm <strong>liên kết "bỏ qua"</strong> (skip link) làm phần tử đầu tiên:</p>
<pre><code class="language-css">  :focus-visible { outline: 3px solid #0b5cad; outline-offset: 2px; }
  .bo-qua { position: absolute; left: -999px; }
  .bo-qua:focus { left: 8px; top: 8px; background: #ffffff; padding: 8px; }</code></pre>
<pre><code class="language-html">&lt;a class="bo-qua" href="#noi-dung"&gt;Bỏ qua, tới nội dung chính&lt;/a&gt;
...
&lt;main id="noi-dung"&gt;</code></pre>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thứ tự Tab = thứ tự mã</span><span class="lz-v">Muốn đổi thứ tự thì sửa HTML, không gán <code>tabindex</code> dương.</span></div>
  <div class="lz-layer"><span class="lz-k">Dùng phần tử focus được</span><span class="lz-v">Hành động ⇒ <code>&lt;button&gt;</code>; chuyển trang ⇒ <code>&lt;a href&gt;</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Luôn thấy focus</span><span class="lz-v">Không <code>outline: none</code> trần; dùng <code>:focus-visible</code> đẹp hơn.</span></div>
  <div class="lz-layer"><span class="lz-k">Không bẫy bàn phím</span><span class="lz-v">Vào được một thành phần thì phải ra được bằng bàn phím (ví dụ hộp thoại đóng bằng Esc).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>&lt;div onclick&gt;</code> làm nút.</strong> Nó chạy khi bạn thử bằng chuột nên bạn tưởng ổn, nhưng Tab bỏ qua nó, trình đọc không nói đây là nút, Enter/Space không làm gì. Sửa chuẩn chỉ cần đổi thẻ: <code>&lt;button type="button"&gt;</code>. Đây là câu hỏi phỏng vấn front-end kinh điển.</p></div>

<h3>Tương phản màu: đo bằng công thức, không bằng mắt</h3>
<p>Mắt bạn trên màn hình tốt, trong phòng, ở tuổi trẻ thấy chữ xám nhạt "vẫn đọc được"; người lớn tuổi, người nhìn kém, hay bạn đứng ngoài nắng thì không. WCAG đo bằng <strong>tỉ lệ tương phản</strong> (contrast ratio) giữa hai màu, từ <strong>1:1</strong> (giống nhau) tới <strong>21:1</strong> (đen trên trắng). Cách tính: mỗi màu có một <em>độ sáng tương đối</em> L (0 = đen, 1 = trắng, tính từ R, G, B với trọng số 0,2126 / 0,7152 / 0,0722 — mắt người nhạy nhất với xanh lá); tỉ lệ = (L sáng + 0,05) ÷ (L tối + 0,05). Ngưỡng mức AA:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Chữ thường</span><span class="v">≥ 4,5 : 1</span></div>
  <div class="kv"><span class="k">Chữ lớn (≥ 24px, hoặc ≥ ~18,7px và đậm)</span><span class="v">≥ 3 : 1</span></div>
  <div class="kv"><span class="k">Thành phần giao diện và đồ hoạ (viền ô nhập, biểu tượng, viền focus)</span><span class="v">≥ 3 : 1 (1.4.11)</span></div>
</div>
<p>Chạy hàm tính (tệp <code>04-tuong-phan.mjs</code>, dưới 25 dòng) trên các cặp màu có mặt trong trang mẫu:</p>
<pre><code class="language-javascript">function kenh(c) { // 0..255 -&gt; độ sáng tuyến tính
  const s = c / 255;
  return s &lt;= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
export function doSang(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n &gt;&gt; 16) &amp; 255, g = (n &gt;&gt; 8) &amp; 255, b = n &amp; 255;
  return 0.2126 * kenh(r) + 0.7152 * kenh(g) + 0.0722 * kenh(b);
}
export function tiLe(a, b) {
  const [hi, lo] = [doSang(a), doSang(b)].sort((x, y) =&gt; y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const cat2 = (x) =&gt; (Math.floor(x * 100) / 100).toFixed(2); // cắt, KHÔNG làm tròn lên</code></pre>
<div class="out">Cặp màu                         tỉ lệ    chữ thường(4.5)  chữ lớn(3)
chữ #777777 trên nền trắng      4.47:1   TRƯỢT            ĐẠT
chữ #767676 trên nền trắng      4.54:1   ĐẠT              ĐẠT
chữ #333333 trên nền trắng      12.63:1  ĐẠT              ĐẠT
chữ trắng trên nút #0a84ff      3.64:1   TRƯỢT            ĐẠT
chữ trắng trên nút #0b5cad      6.66:1   ĐẠT              ĐẠT
chữ #b00020 trên nền trắng      7.32:1   ĐẠT              ĐẠT
chữ #ff0000 trên nền trắng      3.99:1   TRƯỢT            ĐẠT
chữ #595959 trên nền trắng      7.00:1   ĐẠT              ĐẠT</div>
<p>Đọc kết quả: <strong>#777777 trên trắng chỉ 4,47:1</strong> — trượt chữ thường dù mắt thấy "cũng được"; nhích thành <strong>#767676</strong> thì đạt (đây là màu xám nhạt nhất còn đạt trên nền trắng). <strong>Chữ trắng trên nút xanh #0a84ff chỉ 3,64:1</strong> — trượt, trong khi #0b5cad đạt. Đỏ thuần #ff0000 trên trắng cũng trượt. Lưu ý <em>cắt</em> chứ không làm tròn: 4,499 không được tính là 4,5. Chương trình này cắt (truncate) hai chữ số thập phân nên có thể lệch 0,01 so với DevTools (hiện 4,48 cho #777777); kết luận đạt/trượt không đổi. Với màn hình, đặt chuột lên ô màu trong DevTools → bảng chọn màu sẽ hiện luôn "Contrast ratio" kèm dấu đạt/trượt AA, AAA.</p>
<p>Quy tắc thứ hai của màu: <strong>đừng dùng màu làm tín hiệu duy nhất</strong>. Lỗi chỉ tô đỏ thì người mù màu và người dùng trình đọc không nhận ra; hãy thêm chữ ("Lỗi: email thiếu @") hoặc biểu tượng. Liên kết trong đoạn văn cũng cần gạch chân hoặc dấu hiệu khác ngoài màu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chữ xám nhạt trông "tinh tế" nên đẹp.</strong> Chữ xám nhạt trên trắng, chữ trắng trên ảnh nền, chữ trắng trên nút màu sáng là các lỗi tương phản phổ biến nhất ngoài đời. Đừng đoán: đo. Với chữ trên ảnh, đo ở chỗ ảnh <em>sáng nhất</em> sau chữ, hoặc thêm lớp phủ tối.</p></div>

<h3>Yếu tố con người (human factors): thiết kế cho người thật</h3>
<p>Phần "Human factors" của MOOC nhắc một ý lớn: người dùng thật không giống bạn — khác tuổi, khác thiết bị, khác hoàn cảnh, khác ngôn ngữ. Dưới đây là các chi tiết kỹ thuật nhỏ biến ý đó thành việc làm được:</p>
<table>
  <thead><tr><th>Hoàn cảnh người dùng</th><th>Việc bạn làm</th></tr></thead>
  <tbody>
    <tr><td>Trình đọc màn hình phải chọn giọng đúng tiếng</td><td><code>&lt;html lang="vi"&gt;</code>; đoạn tiếng Anh xen vào thì <code>&lt;span lang="en"&gt;</code>.</td></tr>
    <tr><td>Người cần phóng to chữ</td><td>Dùng đơn vị tương đối cho chữ (<code>rem</code>, bài 2.8); <strong>đừng</strong> khoá zoom bằng <code>user-scalable=no</code> trong thẻ viewport.</td></tr>
    <tr><td>Phóng to 400% hay màn hình nhỏ</td><td>Nội dung xếp lại một cột, không phải cuộn ngang (bài 4.2).</td></tr>
    <tr><td>Ngón tay to, một tay, đang đi</td><td>Vùng bấm đủ lớn (tối thiểu 24×24 điểm CSS theo WCAG 2.2; 44px thoải mái hơn) và có khoảng cách.</td></tr>
    <tr><td>Người dễ bị chóng mặt hoặc co giật do ánh sáng</td><td>Không nhấp nháy quá ba lần mỗi giây; tôn trọng <code>prefers-reduced-motion</code> (bài 2.9); không tự phát âm thanh/video.</td></tr>
    <tr><td>Người cần thời gian đọc</td><td>Đừng tự đóng thông báo sau vài giây hay tự chuyển slide mà không cho dừng.</td></tr>
    <tr><td>Người lạ với trang</td><td>Menu giống nhau ở mọi trang, chữ nút nói rõ việc ("Gửi đăng ký" thay vì "OK"), tiêu đề mỗi trang khác nhau.</td></tr>
    <tr><td>Mạng chậm, máy yếu</td><td>Ảnh nén, trang nhẹ, nội dung quan trọng vẫn đọc được khi JS hay ảnh chưa tải.</td></tr>
  </tbody>
</table>
<p><strong>Thử ngay:</strong> trong Chrome DevTools mở menu <em>⋮ → More tools → Rendering</em>, tìm mục <em>Emulate vision deficiencies</em> (giả lập khiếm khuyết thị giác) rồi chọn "Blurred vision", "Protanopia", "Achromatopsia"… để thấy trang của bạn qua mắt người khác. Nếu nút "Gửi" không còn nhận ra được khi mất màu, bạn thiếu tín hiệu ngoài màu.</p>


<h3>ARIA: khi nào cần — và vì sao "không ARIA còn hơn ARIA tồi"</h3>
<p><strong>ARIA</strong> (Accessible Rich Internet Applications — "ứng dụng internet phong phú có thể tiếp cận") là một bộ thuộc tính do W3C định nghĩa để <em>nói thêm</em> với cây trợ năng những điều HTML không diễn tả được. Có ba loại: <strong>role</strong> (vai trò: <code>role="dialog"</code>, <code>role="alert"</code>…), <strong>property</strong> (đặc tính: <code>aria-label</code>, <code>aria-describedby</code>, <code>aria-controls</code>…), <strong>state</strong> (trạng thái đổi theo thời gian: <code>aria-expanded</code>, <code>aria-current</code>, <code>aria-hidden</code>…). <strong>Liên tưởng:</strong> HTML là biển tên đã in sẵn cho từng phòng; ARIA là mảnh giấy dán tay lên biển. Dán đúng thì tiện; dán sai (ghi "Phòng Y tế" lên phòng kho) còn tệ hơn không dán, vì người dùng tin biển và đi nhầm. Đó là lý do câu nổi tiếng trong tài liệu W3C (hướng dẫn ARIA Authoring Practices): <strong>"No ARIA is better than bad ARIA"</strong> — không có ARIA còn tốt hơn ARIA tồi. ARIA <em>không</em> làm phần tử tự có hành vi: gắn <code>role="button"</code> lên <code>&lt;div&gt;</code> chỉ đổi cái <em>tên</em> mà trình đọc nói, không làm nó Tab được hay bấm được bằng Enter.</p>
<h4>Năm quy tắc dùng ARIA (rút gọn từ hướng dẫn "Using ARIA" của W3C)</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Ưu tiên HTML gốc</span><span class="lz-v">Có thẻ sẵn (<code>button</code>, <code>nav</code>, <code>label</code>…) thì dùng thẻ, đừng dùng ARIA.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Đừng đổi nghĩa thẻ gốc</span><span class="lz-v">Không viết <code>&lt;h2 role="button"&gt;</code>; bọc một <code>&lt;button&gt;</code> trong tiêu đề.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Mọi điều khiển ARIA phải dùng được bằng bàn phím</span><span class="lz-v">Đã đặt role tương tác thì bạn tự lo focus và phím.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Không giấu phần tử đang focus được</span><span class="lz-v">Không <code>aria-hidden="true"</code> hay <code>role="presentation"</code> lên thứ Tab tới được.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Mọi phần tử tương tác có tên</span><span class="lz-v">Nút chỉ có biểu tượng phải có <code>aria-label</code> hoặc chữ ẩn.</span></div>
</div>
<p><strong>Vậy khi nào ARIA cần thật?</strong> Khi HTML thiếu thẻ cho thứ bạn làm. Những chỗ thường gặp ở mức môn này:</p>
<table>
  <thead><tr><th>Nhu cầu</th><th>Cách làm</th><th>Vì sao</th></tr></thead>
  <tbody>
    <tr><td>Nút chỉ có biểu tượng (☰, ✕)</td><td><code>&lt;button aria-label="Mở menu"&gt;☰&lt;/button&gt;</code></td><td>Cho nút một <em>tên</em> mà trình đọc nói được.</td></tr>
    <tr><td>Nút bung/thu một vùng</td><td><code>aria-expanded</code> + <code>aria-controls</code></td><td>HTML không có trạng thái "đang mở" cho nút tự viết bằng JS.</td></tr>
    <tr><td>Có nhiều thanh điều hướng</td><td><code>&lt;nav aria-label="Chính"&gt;</code> / <code>"Chân trang"</code></td><td>Phân biệt các vùng mốc cùng loại.</td></tr>
    <tr><td>Trang hiện tại trong menu</td><td><code>aria-current="page"</code></td><td>Ngoài màu/đậm, báo cho trình đọc "đây là trang đang mở".</td></tr>
    <tr><td>Thông báo xuất hiện không cần focus ("Đã lưu")</td><td><code>role="status"</code> (lịch sự) / <code>role="alert"</code> (khẩn)</td><td>Vùng "live": trình đọc tự đọc khi nội dung đổi.</td></tr>
    <tr><td>Gợi ý/mô tả thêm cho một ô</td><td><code>aria-describedby="id-goi-y"</code></td><td>Nối đoạn gợi ý với ô nhập.</td></tr>
    <tr><td>Giấu thứ trang trí khỏi trình đọc</td><td><code>aria-hidden="true"</code> (chỉ trên thứ KHÔNG focus được)</td><td>Ví dụ biểu tượng cạnh chữ đã đủ nghĩa.</td></tr>
  </tbody>
</table>
<p>Trang <code>05-aria.html</code> đặt cạnh nhau một nút thật và một nút giả. Phần quan trọng:</p>
<pre><code class="language-html">&lt;h2&gt;A. Nút thật (&amp;lt;button&amp;gt;)&lt;/h2&gt;
&lt;button id="nut-menu" aria-expanded="false" aria-controls="menu"&gt;Menu&lt;/button&gt;
&lt;ul id="menu" hidden&gt;
  &lt;li&gt;&lt;a href="lich.html"&gt;Lịch sinh hoạt&lt;/a&gt;&lt;/li&gt;
  &lt;li&gt;&lt;a href="quy-che.html"&gt;Quy chế&lt;/a&gt;&lt;/li&gt;
&lt;/ul&gt;

&lt;h2&gt;B. Nút giả (div role="button" — thiếu tabindex và phím)&lt;/h2&gt;
&lt;div class="nut-gia" role="button" id="nut-gia"&gt;Menu giả&lt;/div&gt;</code></pre>
<pre><code class="language-javascript">  var nut = document.getElementById('nut-menu');
  var menu = document.getElementById('menu');
  nut.addEventListener('click', function () {
    var mo = nut.getAttribute('aria-expanded') === 'true';
    nut.setAttribute('aria-expanded', String(!mo));
    menu.hidden = mo;
  });</code></pre>
<p>Nút thật cho bạn miễn phí: focus bằng Tab, bấm bằng Enter/Space, được đọc là "nút". Phần ARIA bạn thêm chỉ là <code>aria-expanded</code> (đổi từ <code>"false"</code> sang <code>"true"</code> bằng JS mỗi lần bấm — nếu quên đổi thì trình đọc nói sai) và <code>aria-controls</code> (trỏ tới <code>id</code> của vùng được điều khiển). Nút giả <code>&lt;div role="button"&gt;</code> chỉ có cái tên: Tab bỏ qua nó (không focus được); chuột bấm được nhưng Enter/Space không làm gì. Để nó đúng bạn phải tự thêm <code>tabindex="0"</code>, bắt phím Enter và Space, thêm kiểu focus… — tức là viết lại những gì <code>&lt;button&gt;</code> đã có. Đó là lý do <em>luật số 1</em>.</p>
<h4>Xem cây trợ năng bằng DevTools</h4>
<p>Trong Chrome: chuột phải vào phần tử → <em>Inspect</em>; ở khung bên phải của tab <em>Elements</em> chọn tab <strong>Accessibility</strong>. Bạn thấy <em>Name</em> (tên), <em>Role</em> (vai trò) và các thuộc tính ARIA đã được tính ra. Với nút thật, Role là "button" và Name là "Menu"; với nút giả cũng thấy Role "button" nhưng phần <em>Focusable</em> sẽ cho biết nó không focus được. Đây là cách <strong>tự kiểm</strong> mà không phải tin lời bài viết.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ARIA tồi làm trang tệ hơn.</strong> Ba lỗi hay gặp: (1) <code>&lt;button role="link"&gt;</code> hay <code>role</code> sai nghĩa thẻ; (2) <code>aria-hidden="true"</code> trên phần tử vẫn Tab tới được — người dùng bàn phím rơi vào một nút "tàng hình"; (3) <code>aria-label</code> khác hẳn chữ đang hiện (người dùng điều khiển bằng giọng nói nói "bấm Gửi" nhưng nhãn ẩn là "Submit-btn-01" nên không khớp). Báo cáo WebAIM Million cũng thường ghi nhận các trang <em>có</em> ARIA lại có trung bình nhiều lỗi phát hiện được hơn trang không có — là tương quan chứ không phải nhân quả, nhưng đủ nhắc ta dùng ARIA thận trọng.</p></div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 — HTML đúng thẻ</span><span class="lz-v"><code>button</code>, <code>a</code>, <code>label</code>, <code>nav</code>, <code>h1</code>… Làm trước, giải quyết phần lớn.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 — Thuộc tính HTML sẵn có</span><span class="lz-v"><code>alt</code>, <code>lang</code>, <code>for</code>, <code>required</code>, <code>hidden</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 — ARIA bổ sung</span><span class="lz-v">Chỉ để thêm tên/trạng thái mà HTML không có.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 4 — Thành phần tự chế hoàn toàn</span><span class="lz-v">Phải làm theo mẫu của ARIA Authoring Practices và tự lo bàn phím. Cố tránh.</span></div>
</div>


<h3>Kiểm chuẩn: W3C Markup Validator và cách đọc lỗi</h3>
<p><strong>Validator</strong> (bộ kiểm chuẩn) là công cụ đọc HTML của bạn và đối chiếu với đặc tả HTML. Của W3C là <strong>Nu Html Checker</strong> ở trang <code>validator.w3.org</code> (ba cách đưa mã vào: <em>Validate by URI</em> — dán địa chỉ trang đã đưa lên mạng; <em>by File Upload</em> — tải tệp lên; <em>by Direct Input</em> — dán thẳng mã). CSS có bộ kiểm riêng ở <code>jigsaw.w3.org/css-validator</code>. <strong>Liên tưởng:</strong> như máy soát lỗi chính tả — nó không bảo bài văn hay, chỉ chỉ ra chỗ sai quy tắc. Trình duyệt rất "dễ tính": gặp mã sai nó tự sửa theo một thuật toán đã được chuẩn hoá (bài 1.6 đã cho thấy), nên các trình duyệt hiện đại ra cùng một cây DOM — nhưng kết quả có thể <em>không như ý định của bạn</em> (ví dụ <code>&lt;li&gt;</code> nằm trong <code>&lt;div&gt;</code>, hay <code>&lt;b&gt;</code> lồng sai). Mã như vậy <em>dễ vỡ</em>: chạy được hôm nay, nhưng đổi cấu trúc trang là hỏng, và nó làm sai cả trợ năng (cây trợ năng dựng từ chính cây DOM đã bị "sửa" ấy). Chuyện này MOOC chấm điểm, và ở công ty nó chạy trong CI.</p>
<p>Thử với trang <code>06-trang-loi-validator.html</code>, cố tình chứa nhiều lỗi điển hình:</p>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
&lt;title&gt;Thử validator&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div&gt;
  &lt;li&gt;Mục lạc chỗ&lt;/li&gt;
&lt;/div&gt;
&lt;img src="logo.svg"&gt;
&lt;p id="a"&gt;Một&lt;/p&gt;
&lt;p id="a"&gt;Hai&lt;/p&gt;
&lt;table align="center"&gt;&lt;tr&gt;&lt;td&gt;x&lt;/td&gt;&lt;/tr&gt;&lt;/table&gt;
&lt;p&gt;Chưa đóng &lt;b&gt;đậm&lt;/p&gt;&lt;/b&gt;
&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<p>Dán nó vào <em>Direct Input</em> của validator. Bạn sẽ thấy danh sách các thông báo mức <strong>Error</strong> (lỗi — sai đặc tả), <strong>Warning</strong> (cảnh báo — nên sửa) và <strong>Info</strong> (thông tin). Lời lẽ chính xác thay đổi theo phiên bản công cụ, nhưng các <em>dạng</em> thông báo thì quen thuộc. Bảng đọc lỗi:</p>
<table>
  <thead><tr><th>Dạng thông báo (diễn đạt gần đúng)</th><th>Nghĩa là gì</th><th>Cách sửa</th></tr></thead>
  <tbody>
    <tr><td>Start tag seen without seeing a doctype first</td><td>Thiếu dòng khai báo đầu tệp</td><td>Thêm <code>&lt;!DOCTYPE html&gt;</code> ở dòng 1</td></tr>
    <tr><td>Consider adding a "lang" attribute to the "html" start tag</td><td>(Cảnh báo) Chưa khai báo ngôn ngữ</td><td><code>&lt;html lang="vi"&gt;</code></td></tr>
    <tr><td>Element "head" is missing a required instance of child element "title"</td><td>Thiếu <code>&lt;title&gt;</code> (hoặc thiếu charset)</td><td>Thêm <code>&lt;title&gt;</code> mô tả trang</td></tr>
    <tr><td>An "img" element must have an "alt" attribute</td><td>Ảnh thiếu <code>alt</code></td><td>Thêm <code>alt</code> (hoặc <code>alt=""</code> nếu trang trí)</td></tr>
    <tr><td>Duplicate ID "a"</td><td>Hai phần tử cùng <code>id</code></td><td>Đổi để mỗi <code>id</code> duy nhất</td></tr>
    <tr><td>Element "li" not allowed as child of element "div"</td><td>Sai quan hệ cha–con: <code>li</code> phải nằm trong <code>ul</code>/<code>ol</code></td><td>Bọc đúng thẻ cha</td></tr>
    <tr><td>The "align" attribute on the "table" element is obsolete</td><td>Thuộc tính trình bày đã lỗi thời</td><td>Chuyển sang CSS</td></tr>
    <tr><td>End tag "p" seen, but there were open elements / Stray end tag "div"</td><td>Lồng sai hoặc đóng thừa thẻ</td><td>Đóng thẻ theo thứ tự ngược với lúc mở</td></tr>
  </tbody>
</table>
<h4>Mẫu kết quả: dòng nào của mã 06 sinh ra thông báo nào</h4>
<p>Đếm dòng của <code>06-trang-loi-validator.html</code> từ 1 (dòng 1 là <code>&lt;html&gt;</code>). Bảng dưới là thứ bạn <em>sẽ thấy</em> khi dán nó vào validator — mỗi lỗi cố ý trong mã nằm ở đúng một hàng. Lời lẽ ghi là <strong>diễn đạt gần đúng</strong>: tôi chưa chạy mã này qua máy chủ W3C thật, nên chữ và thứ tự có thể lệch theo phiên bản.</p>
<table>
  <thead><tr><th>Dòng</th><th>Trích mã</th><th>Thông báo (gần đúng)</th><th>Mức</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>&lt;html&gt;</code></td><td>Start tag seen without seeing a doctype first. Expected <code>&lt;!DOCTYPE html&gt;</code>.</td><td>Error</td></tr>
    <tr><td>1</td><td><code>&lt;html&gt;</code></td><td>Consider adding a "lang" attribute to the "html" start tag.</td><td>Warning</td></tr>
    <tr><td>2–4</td><td><code>&lt;head&gt;…&lt;/head&gt;</code></td><td>Không có <code>&lt;meta charset&gt;</code> ⇒ có thể hiện "The character encoding was not declared…" (tuỳ phiên bản)</td><td>Error</td></tr>
    <tr><td>7</td><td><code>&lt;li&gt;…&lt;/li&gt;</code></td><td>Element "li" not allowed as child of element "div" in this context.</td><td>Error</td></tr>
    <tr><td>9</td><td><code>&lt;img src="logo.svg"&gt;</code></td><td>An "img" element must have an "alt" attribute, except under certain conditions.</td><td>Error</td></tr>
    <tr><td>11</td><td><code>&lt;p id="a"&gt;</code></td><td>Duplicate ID "a". (dòng 10 là lần xuất hiện đầu tiên)</td><td>Error</td></tr>
    <tr><td>12</td><td><code>&lt;table align="center"&gt;</code></td><td>The "align" attribute on the "table" element is obsolete. Use CSS instead.</td><td>Error</td></tr>
    <tr><td>13</td><td><code>&lt;/p&gt;</code></td><td>End tag "p" seen, but there were open elements. / Unclosed element "b".</td><td>Error</td></tr>
    <tr><td>13</td><td><code>&lt;/b&gt;</code></td><td>Stray end tag "b". (hoặc dạng gần giống, ví dụ "violates nesting rules")</td><td>Error</td></tr>
    <tr><td>14</td><td><code>&lt;/div&gt;</code></td><td>Stray end tag "div". (<code>div</code> ở dòng 6 đã đóng ở dòng 8)</td><td>Error</td></tr>
  </tbody>
</table>
<p>Tổng cộng bạn sẽ thấy khoảng <strong>9–10 Error và 1–2 Warning</strong>; con số chính xác có thể lệch theo phiên bản công cụ — đừng lo nếu màn hình thật khác vài dòng. Hai dòng "Stray end tag" và "End tag p seen…" đều đến từ dòng 13–14: <code>&lt;b&gt;đậm&lt;/p&gt;&lt;/b&gt;</code> đóng <code>p</code> khi <code>b</code> còn mở, rồi <code>&lt;/div&gt;</code> ở dòng 14 đóng một thẻ không còn mở. Lưu ý lỗi ở dòng 7 (<code>li</code> trong <code>div</code>) được báo dù trình duyệt vẫn hiển thị "bình thường" — đúng ý của mục này.</p>
<p><strong>Cách đọc danh sách lỗi:</strong> (1) mỗi thông báo có <em>số dòng</em> và đoạn mã trích — đi tới đúng dòng; (2) <strong>sửa lỗi đầu tiên trước, rồi kiểm lại</strong>: một thẻ đóng sai thường kéo theo hàng loạt lỗi phía sau, sửa một thường làm biến mất mười; (3) Warning không làm trang hỏng nhưng bài chấm vẫn có thể trừ điểm; (4) cuối kiểm lại tới khi báo "Document checking completed. No errors or warnings to show." (hoặc câu tương đương). Với bộ kiểm nhỏ do mình viết (không phải của W3C — chỉ để bạn thấy nguyên lý), chạy trên ba trang mẫu cho kết quả:</p>
<pre><code class="language-bash">node 03-kiem-a11y-mini.mjs 01-trang-te.html 02-trang-tot.html 06-trang-loi-validator.html</code></pre>
<div class="out">== 01-trang-te.html
  ✗ thẻ &lt;html&gt; thiếu lang (trình đọc màn hình không biết đọc tiếng gì)
  ✗ &lt;title&gt; "Trang" quá chung chung
  ✗ ảnh thiếu alt: &lt;img src="logo.svg"&gt;
  ✗ ô nhập không có label: &lt;input type="text" id="ten" placeholder="Họ và tên"&gt;
  ✗ ô nhập không có label: &lt;input type="text" id="ten" placeholder="Email"&gt;
  ✗ ô email nên dùng type="email": &lt;input type="text" id="ten" placeholder="Email"&gt;
  ✗ id trùng "ten" ×2
  ✗ tabindex dương (3) làm rối thứ tự Tab
  ✗ tabindex dương (1) làm rối thứ tự Tab
  ✗ &lt;div&gt; có onclick nhưng không focus được bằng Tab: &lt;div class="nut" onclick="alert('Đã gửi')"&gt;
  ✗ chữ liên kết vô nghĩa khi đứng một mình: "vào đây"
  ✗ chữ liên kết vô nghĩa khi đứng một mình: "vào đây"
  ✗ tiêu đề đầu tiên là h4, không phải h1
  ✗ CSS xoá outline mà không thay bằng viền focus khác
  → 14 vấn đề

== 02-trang-tot.html
  ✓ không thấy lỗi nào trong các phép kiểm này
  → 0 vấn đề

== 06-trang-loi-validator.html
  ✗ thiếu &lt;!DOCTYPE html&gt;
  ✗ thẻ &lt;html&gt; thiếu lang (trình đọc màn hình không biết đọc tiếng gì)
  ✗ thiếu &lt;meta charset&gt;
  ✗ ảnh thiếu alt: &lt;img src="logo.svg"&gt;
  ✗ id trùng "a" ×2
  ✗ không có thẻ tiêu đề nào
  → 6 vấn đề</div>
<p>Nhìn kỹ: trang <code>01-trang-te.html</code> bị 14 vấn đề, <code>02-trang-tot.html</code> sạch trong các phép kiểm này, và bộ kiểm nhỏ của ta <em>không</em> thấy lỗi "<code>li</code> trong <code>div</code>" hay lồng sai <code>&lt;b&gt;</code> ở trang 06 — validator thật của W3C thấy hết. Nó cũng <em>không đo tương phản màu</em> (hai lỗi màu ở trang 01 — chữ trắng trên <code>#0a84ff</code> và <code>color: red</code> — nó không báo; dùng <code>04-tuong-phan.mjs</code> hoặc DevTools). Đó là điểm: <strong>công cụ tự động chỉ bắt một phần</strong>; việc còn lại là nghe thử, Tab thử và đọc bằng mắt.</p>
<div class="callout warn"><p><strong>Valid ≠ accessible, accessible ≠ valid-but-ignored.</strong> Mã hợp lệ vẫn có thể có alt vô nghĩa hay tương phản kém. Ngược lại, mã không hợp lệ (ví dụ <code>id</code> trùng) <em>trực tiếp</em> làm hỏng trợ năng: <code>label for</code> gắn nhầm ô. WCAG 2.2 đã bỏ tiêu chí riêng về parsing (4.1.1) vì trình duyệt xử lý lỗi cú pháp nhất quán hơn xưa, nhưng giữ kiểm chuẩn vẫn là thói quen tốt: nó bắt <code>id</code> trùng, thẻ sai chỗ — những lỗi sinh ra lỗi trợ năng. Hai công cụ tự động đáng dùng thêm: <strong>Lighthouse</strong> (DevTools → tab Lighthouse → chọn Accessibility) và <strong>WAVE</strong> / <strong>axe DevTools</strong> (tiện ích trình duyệt); xem thêm bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d4-5-thu-nghiem-kiem-tra">4.5</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d5-4-kiem-sua-nop">5.4</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy 30 lỗi liền hoảng và sửa từ dưới lên.</strong> Sửa từ trên xuống và kiểm lại sau mỗi vài lỗi. Nhiều lỗi phía dưới chỉ là "dư chấn" của một thẻ chưa đóng phía trên. Đề thi có thể cho một đoạn mã và hỏi "lỗi gốc là gì" — đáp án là chỗ <em>đầu tiên</em> sai.</p></div>

<h3>Đưa site lên mạng: hosting tĩnh và GitHub Pages</h3>
<p>Từ đầu tới giờ trang chỉ nằm trong máy bạn (địa chỉ kiểu <code>file:///…</code> hay <code>localhost</code>). Muốn người khác xem, tệp phải nằm trên một <strong>máy chủ</strong> (server) luôn bật, có địa chỉ công khai. Site chỉ gồm HTML/CSS/JS/ảnh — không có mã chạy phía máy chủ — gọi là <strong>site tĩnh</strong> (static site), và nơi chứa nó là <strong>hosting tĩnh</strong>: máy chủ chỉ làm một việc, nhận địa chỉ rồi trả đúng tệp (cơ chế request–response bạn đã học ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>). <strong>Liên tưởng:</strong> thủ thư — bạn đưa số kệ, ông đưa đúng cuốn sách; không sáng tác thêm gì. Các dịch vụ hosting tĩnh phổ biến: <strong>GitHub Pages</strong>, Netlify, Vercel, Cloudflare Pages. MOOC dùng cách miễn phí đơn giản, và ta cũng chọn <strong>GitHub Pages</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo repo công khai</span><span class="lz-d">Trên github.com → New repository, để Public. Tệp trang chủ tên đúng <code>index.html</code>, nằm ở thư mục gốc.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đẩy tệp lên</span><span class="lz-d">Bằng Git (lệnh dưới) hoặc nút Add file → Upload files.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bật Pages</span><span class="lz-d">Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main, folder / (root) → Save.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chờ và mở</span><span class="lz-d">Vài phút sau site có ở <code>https://&lt;tên-người-dùng&gt;.github.io/&lt;tên-repo&gt;/</code>.</span></div>
</div>
<pre><code class="language-bash">git init
git add .
git commit -m "Trang dau tien"
git branch -M main
git remote add origin https://github.com/&lt;ten-nguoi-dung&gt;/&lt;ten-repo&gt;.git
git push -u origin main</code></pre>
<p>(Chỉ minh hoạ: bạn thay <code>&lt;ten-nguoi-dung&gt;</code> và <code>&lt;ten-repo&gt;</code>; các lệnh Git cơ bản đã ở khoá <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">Nền tảng Web bài 1.3 — Git</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-1-4-github">bài 1.4 — GitHub</a>. Muốn đi xa hơn hosting tĩnh — build, biến môi trường, hosting có máy chủ — xem <a href="/courses/web-foundations/learn?lessonSlug=wf-14-3-deploy">bài 14.3 — Đưa lên hosting</a>.)</p>
<div class="callout warn"><p><strong>Trước khi gõ lệnh trên:</strong> cần có tài khoản GitHub và đã tạo repo rỗng. GitHub không còn nhận mật khẩu tài khoản khi <code>git push</code> qua HTTPS (nhập mật khẩu sẽ bị từ chối); hãy dùng <strong>Personal Access Token</strong> (GitHub → Settings → Developer settings) làm "mật khẩu", hoặc đăng nhập bằng <strong>GitHub Desktop</strong> / VS Code, hoặc dùng khoá SSH. Tạo tệp <code>.gitignore</code> (liệt kê thứ không được đưa lên, như <code>.env</code>) <em>trước</em> <code>git add .</code> — xem hộp "Góc kẻ xấu" bên dưới. <strong>Nếu ngại Git, với bài này cứ dùng Add file → Upload files</strong> trên trang repo: kết quả giống hệt.</p></div>
<h4>Hai kiểu địa chỉ GitHub Pages</h4>
<table>
  <thead><tr><th>Kiểu</th><th>Tên repo</th><th>Địa chỉ</th></tr></thead>
  <tbody>
    <tr><td>Site của người dùng</td><td><code>&lt;tên-người-dùng&gt;.github.io</code></td><td><code>https://&lt;tên-người-dùng&gt;.github.io/</code></td></tr>
    <tr><td>Site của dự án</td><td>tên bất kỳ, ví dụ <code>clb-lap-trinh</code></td><td><code>https://&lt;tên-người-dùng&gt;.github.io/clb-lap-trinh/</code></td></tr>
  </tbody>
</table>
<p>Nhìn địa chỉ kiểu hai: site nằm trong <em>thư mục con</em> <code>/clb-lap-trinh/</code>. Hệ quả nối với <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a>: đường dẫn <code>/css/style.css</code> trong thẻ <code>&lt;link&gt;</code> (bắt đầu bằng <code>/</code>) sẽ đi tới <code>https://&lt;tên-người-dùng&gt;.github.io/css/style.css</code> — <em>không phải</em> thư mục dự án của bạn ⇒ mất CSS. Dùng đường dẫn <strong>tương đối</strong> (<code>css/style.css</code>) thì chạy ở mọi nơi.</p>
<h4>Vì sao tệp trang chủ phải tên <code>index.html</code>?</h4>
<p>Khi trình duyệt xin một địa chỉ kết thúc bằng thư mục (ví dụ <code>https://…/clb-lap-trinh/</code>) mà không nêu tên tệp, máy chủ phải chọn một tệp trả về. Quy ước chung của máy chủ web: <strong>tìm tệp mặc định tên <code>index.html</code> trong thư mục đó</strong> (gọi là "tài liệu mặc định" — <em>default document</em>). Đặt tên <code>home.html</code>, <code>trangchu.html</code>, <code>Index.html</code> thì máy chủ không thấy ⇒ lỗi 404 hoặc danh sách thư mục. Máy chủ của riêng bạn cũng làm vậy — ví dụ trong nginx (phần mềm máy chủ đứng trước web <code>cuongthai.com</code> của bạn) có dòng cấu hình:</p>
<pre><code class="language-text">server {
    root /var/www/clb-lap-trinh;
    index index.html;
}</code></pre>
<h4>Chữ hoa/thường: lỗi "máy em chạy, lên mạng thì hỏng"</h4>
<p>GitHub Pages (và hầu hết máy chủ thật) chạy trên Linux, nơi <code>logo.svg</code> và <code>Logo.svg</code> là <strong>hai tệp khác nhau</strong>. Windows và macOS thì mặc định không phân biệt (dù vẫn lưu đúng chữ bạn đặt). Vậy bạn viết nhầm hoa/thường, máy bạn vẫn chạy, rồi lên mạng thì ảnh hoặc CSS biến mất.</p>
<table>
  <thead><tr><th>Nơi chạy</th><th>Tên tệp phân biệt hoa/thường?</th></tr></thead>
  <tbody>
    <tr><td>Windows (NTFS)</td><td>Mặc định không</td></tr>
    <tr><td>macOS (APFS)</td><td>Mặc định không (có thể cấu hình khác khi định dạng ổ)</td></tr>
    <tr><td>Linux (GitHub Pages, VPS, máy chủ thật)</td><td><strong>Có</strong></td></tr>
    <tr><td>Tên miền (<code>CuongThai.com</code> = <code>cuongthai.com</code>)</td><td>Không (chỉ phần đường dẫn sau tên miền mới phân biệt)</td></tr>
  </tbody>
</table>
<p>Thuốc chữa: quy ước <strong>tên tệp chữ thường, không dấu, không dấu cách, nối bằng gạch ngang</strong> (như bài 1.7), và <em>kiểm trước khi đẩy lên</em>. Bộ kiểm <code>07-kiem-hoa-thuong.mjs</code> so từng đoạn đường dẫn với tên tệp thật trên đĩa, trên site mẫu <code>07-site-hoa-thuong/</code> (cố tình viết sai vài chỗ):</p>
<pre><code class="language-javascript">function giai(tuThuMuc, ref) {
  let cur = tuThuMuc;
  const thuc = [];
  for (const doan of ref.split('/')) {
    if (doan === '' || doan === '.') continue;
    if (doan === '..') { cur = path.dirname(cur); thuc.push('..'); continue; }
    let ten = [];
    try { ten = fs.readdirSync(cur); } catch { return { kq: 'KHONG-CO' }; }
    if (ten.includes(doan)) { cur = path.join(cur, doan); thuc.push(doan); continue; }
    const gan = ten.find((t) =&gt; t.toLowerCase() === doan.toLowerCase());
    if (gan) { cur = path.join(cur, gan); thuc.push(gan); continue; }
    return { kq: 'KHONG-CO' };
  }
  return { kq: thuc.join('/') === ref ? 'OK' : 'SAI-HOA-THUONG', that: thuc.join('/') };
}</code></pre>
<div class="out">SAI HOA/THƯỜNG  css/Style.css  →  tên thật: css/style.css
OK       img/logo.svg
OK       gioi-thieu.html
SAI HOA/THƯỜNG  Lien-He.html  →  tên thật: lien-he.html
bỏ qua   https://example.com/
bỏ qua   #cuoi
SAI HOA/THƯỜNG  img/Logo.SVG  →  tên thật: img/logo.svg
KHÔNG CÓ tai-lieu/ke-hoach.html

Hệ điều hành của máy này: darwin
existsSync("css/Style.css") = true (true = hệ tệp của máy bạn KHÔNG phân biệt hoa/thường)</div>
<p>Chú ý dòng cuối: trên máy Mac này, <code>fs.existsSync("css/Style.css")</code> trả <code>true</code> — nghĩa là máy "tha" lỗi, và nếu bạn chỉ mở trang trên máy, bạn sẽ không bao giờ biết. Trên máy chủ Linux kết quả là <code>false</code>. Cũng vì thế đổi tên chỉ khác hoa/thường (<code>Logo.svg</code> → <code>logo.svg</code>) trong Git trên Windows/Mac đôi khi không được ghi nhận; cách chắc chắn là đổi hai bước qua một tên tạm: <code>git mv Logo.svg tam.svg</code> rồi <code>git mv tam.svg logo.svg</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Index.html", "Logo.PNG" và thư mục bắt đầu bằng gạch dưới.</strong> Ba lỗi kinh điển khi lên GitHub Pages: (1) tệp tên <code>Index.html</code> hay <code>home.html</code> thay vì <code>index.html</code>; (2) hoa/thường lệch như trên; (3) GitHub Pages mặc định xử lý site bằng công cụ Jekyll, công cụ này <em>bỏ qua</em> tệp và thư mục bắt đầu bằng <code>_</code> (ví dụ <code>_assets/</code>) — tệp trong đó không được phục vụ. Cách chữa: đừng đặt tên bắt đầu bằng gạch dưới, hoặc thêm một tệp rỗng tên <code>.nojekyll</code> vào thư mục gốc. Ngoài ra nhớ chờ vài phút sau khi đẩy và bấm "Ctrl+F5" để bỏ bộ nhớ đệm trình duyệt.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu / an toàn khi xuất bản</strong> — Repo công khai ⇒ <em>mọi thứ trong đó là công khai</em>, kể cả lịch sử commit cũ. Người mới hay lỡ đẩy tệp <code>.env</code>, khoá API, mật khẩu, ảnh chứa thông tin cá nhân; xoá ở commit sau <strong>không xoá</strong> khỏi lịch sử, và có công cụ quét tự động kho công khai để tìm khoá bị lộ. Cách phòng: không bao giờ đưa bí mật vào site tĩnh (mọi thứ trong trang đều tải về trình duyệt người xem được), dùng tệp <code>.gitignore</code>, và nếu lỡ đẩy lên thì coi khoá đó <em>đã lộ</em> — thu hồi và tạo khoá mới (xem khoá <a href="/courses/git">Git &amp; GitHub</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-14-2-env-secrets">bài 14.2 — Biến môi trường và khoá bí mật</a>). Nếu sau này bạn gắn tên miền riêng, đừng để bản ghi DNS trỏ tới GitHub Pages mà không còn site nào dùng nó: người khác có thể chiếm lại tên miền phụ đó (hiện tượng <em>subdomain takeover</em>).</p></div>


<h3>Chạy thử từng bước: nhìn thấy trợ năng, kiểm chuẩn và xuất bản trên máy bạn</h3>
<p>Làm trên máy bạn (Windows hoặc Mac) với VS Code và Chrome. Tạo thư mục <code>bai-1-8</code>, chép các tệp của bài vào (các tệp mẫu nằm trong thư mục <code>chay/wed201c-d1-8-tro-nang-xuat-ban/</code>: <code>01-trang-te.html</code>, <code>02-trang-tot.html</code>, <code>logo.svg</code>…). Nếu bạn muốn tự gõ, đây là trang "tệ" — gõ y hệt:</p>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;title&gt;Trang&lt;/title&gt;
&lt;style&gt;
  body { font-family: sans-serif; color: #777777; background: #ffffff; }
  *:focus { outline: none; }
  .nut { background: #0a84ff; color: #ffffff; padding: 8px 16px; display: inline-block; cursor: pointer; }
  .loi { color: red; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div&gt;CLB Lập trình FPTU&lt;/div&gt;
&lt;img src="logo.svg"&gt;
&lt;p&gt;Bấm &lt;a href="lich.html"&gt;vào đây&lt;/a&gt; để xem lịch. Bấm &lt;a href="quy-che.html"&gt;vào đây&lt;/a&gt; để đọc quy chế.&lt;/p&gt;
&lt;div&gt;Tên: &lt;input type="text" id="ten" placeholder="Họ và tên"&gt;&lt;/div&gt;
&lt;div&gt;Email: &lt;input type="text" id="ten" placeholder="Email"&gt;&lt;/div&gt;
&lt;div class="loi"&gt;Email chưa đúng&lt;/div&gt;
&lt;div class="nut" onclick="alert('Đã gửi')"&gt;Gửi&lt;/div&gt;
&lt;h4&gt;Liên hệ&lt;/h4&gt;
&lt;a href="#" tabindex="3"&gt;Facebook&lt;/a&gt; &lt;a href="#" tabindex="1"&gt;Zalo&lt;/a&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tab qua trang tệ</div><div class="lz-nsub">Mở <code>01-trang-te.html</code> trong Chrome. Đặt chuột xuống, nhấn <code>Tab</code> nhiều lần. Bạn sẽ thấy: (a) không thấy viền focus; (b) Tab tới "Zalo" trước "Facebook" dù Facebook nằm trước (do <code>tabindex</code>); (c) nút "Gửi" không bao giờ được chọn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nhìn cây trợ năng</div><div class="lz-nsub">F12 → tab Elements → chọn thẻ <code>&lt;img&gt;</code> → khung phải chọn <em>Accessibility</em>. Name để trống. Chọn tiếp <code>&lt;input&gt;</code>: Name cũng trống (placeholder không thay được label). Chọn <code>div.nut</code>: Role không phải button.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lighthouse</div><div class="lz-nsub">F12 → tab Lighthouse → chỉ tích <em>Accessibility</em> → <em>Analyze page load</em>. Ghi lại điểm và danh sách "Failing" (alt, label, tương phản, tên liên kết…). Làm lại bước này với trang tốt ở bước 6 để so.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bộ kiểm nhỏ</div><div class="lz-nsub">Trong terminal của VS Code (đứng trong thư mục bài): <code>node 03-kiem-a11y-mini.mjs 01-trang-te.html 02-trang-tot.html</code>. Output đúng như phần kiểm chuẩn ở trên: 14 vấn đề với trang tệ, 0 với trang tốt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Sửa từng lỗi</div><div class="lz-nsub">Sao chép <code>01</code> thành <code>mine.html</code>, sửa từng lỗi theo danh sách (thêm <code>lang="vi"</code>, <code>alt</code>, <code>&lt;label for&gt;</code>, đổi <code>div</code> thành <code>button</code>, bỏ <code>tabindex</code>, đổi màu <code>#777777</code> thành <code>#595959</code>, đổi <code>*:focus</code> thành <code>:focus-visible</code>…). <strong>Thêm hai lỗi màu mà bộ kiểm nhỏ KHÔNG đo được:</strong> đổi nền <code>.nut</code> thành <code>#0b5cad</code> (chữ trắng trên <code>#0a84ff</code> chỉ 3,64:1) và màu <code>.loi</code> thành <code>#b00020</code> (<code>red</code> trên trắng chỉ 3,99:1), rồi đo bằng <code>04-tuong-phan.mjs</code>. Chạy lại bộ kiểm sau mỗi vài lỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">So với trang tốt</div><div class="lz-nsub">Mở <code>02-trang-tot.html</code>. Tab: lần Tab đầu hiện liên kết "Bỏ qua, tới nội dung chính"; viền focus xanh dày thấy rõ ở mọi phần tử; bấm vào chữ "Họ và tên" thì con trỏ nhảy vào ô. Nhấn Enter trên liên kết "Bỏ qua" và quan sát focus nhảy vào phần nội dung.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Mắt người khác</div><div class="lz-nsub">DevTools → ⋮ → More tools → Rendering → <em>Emulate vision deficiencies</em>: thử "Achromatopsia" lên cả hai trang. Rồi phóng to trình duyệt (<code>Ctrl +</code> / <code>Cmd +</code>) tới 200%: trang tốt vẫn đọc được?</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Nút thật vs nút giả</div><div class="lz-nsub">Mở <code>05-aria.html</code>. Tab tới "Menu": Enter bung/thu danh sách, và ở DevTools bạn thấy <code>aria-expanded</code> đổi giữa <code>false</code>/<code>true</code>. Tab không bao giờ tới "Menu giả". Bấm "Lưu" rồi để ý dòng "Đã lưu thành công" — một trình đọc màn hình sẽ tự đọc nó (tuỳ chọn: bật VoiceOver bằng <code>Cmd+F5</code> trên Mac, hoặc NVDA/Narrator trên Windows).</div></div></div>
  <div class="lz-node"><span class="lz-badge">9</span><div class="lz-nbody"><div class="lz-ntitle">Validator</div><div class="lz-nsub">Vào <code>validator.w3.org</code> → <em>Validate by Direct Input</em> → dán nội dung <code>06-trang-loi-validator.html</code> → <em>Check</em>. Sửa lỗi đầu tiên, kiểm lại, lặp tới khi hết lỗi. Dán tiếp <code>02-trang-tot.html</code> để xem trang sạch trông thế nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">10</span><div class="lz-nbody"><div class="lz-ntitle">Xuất bản</div><div class="lz-nsub">Đưa <code>02-trang-tot.html</code> (đổi tên thành <code>index.html</code>) và <code>logo.svg</code> lên một repo công khai theo bốn bước ở trên. Mở địa chỉ <code>.github.io</code>, rồi cố tình đổi <code>logo.svg</code> trong HTML thành <code>Logo.svg</code>, đẩy lại và xem ảnh vỡ khi lên mạng nhưng vẫn hiện ở máy bạn. Sửa lại và đẩy lần nữa.</div></div></div>
</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Nội dung này thuộc MOOC 1 – Module 3; đề <strong>TE</strong> (60 câu / 60 phút) hay hỏi thẻ/thuộc tính HTML, đọc mã và nhận ra lỗi. Bảy tình huống mẫu (tự viết, cùng dạng đề):</p>
<ol>
  <li><strong>TE 1 — alt.</strong> Một biểu tượng trang trí cạnh chữ "Tải xuống" (chữ đã đủ nghĩa). Cách viết đúng? A. bỏ <code>alt</code> · B. <code>alt="biểu tượng"</code> · C. <code>alt=""</code> · D. <code>alt="icon download"</code><br><strong>Đáp án: C.</strong> Ảnh trang trí cần <code>alt</code> rỗng để trình đọc bỏ qua; bỏ hẳn thuộc tính là lỗi. <em>Bẫy:</em> chọn B/D vì "có alt là tốt" — nhưng sẽ đọc thừa ("biểu tượng tải xuống, Tải xuống").</li>
  <li><strong>TE 2 — label.</strong> Cho <code>&lt;label for="mail"&gt;Email&lt;/label&gt;&lt;input id="email" type="email"&gt;</code>. Bấm vào chữ "Email" thì điều gì xảy ra? A. con trỏ vào ô · B. không gì cả · C. gửi form · D. báo lỗi cú pháp<br><strong>Đáp án: B.</strong> <code>for</code> phải trùng <code>id</code>: ở đây "mail" ≠ "email" nên label không gắn với ô nào. <em>Bẫy:</em> đọc lướt và chọn A.</li>
  <li><strong>TE 3 — Thứ tự Tab.</strong> Trang có ba liên kết A, B, C theo thứ tự trong mã; B có <code>tabindex="1"</code>. Nhấn Tab liên tục, thứ tự focus là? A. A,B,C · B. B,A,C · C. C,B,A · D. B,C,A<br><strong>Đáp án: B.</strong> <code>tabindex</code> dương được đưa lên trước các phần tử còn lại, rồi mới tới thứ tự mã (A, C). <em>Bẫy:</em> chọn A vì tưởng Tab luôn theo mã.</li>
  <li><strong>TE 4 — ARIA.</strong> Developer muốn có một nút bấm được bằng bàn phím. Cách tốt nhất? A. <code>&lt;div role="button"&gt;</code> · B. <code>&lt;span onclick&gt;</code> · C. <code>&lt;button&gt;</code> · D. <code>&lt;a&gt;</code> không có href<br><strong>Đáp án: C.</strong> Quy tắc số 1 của ARIA: có thẻ gốc thì dùng thẻ gốc. A chỉ đổi tên, không thêm hành vi bàn phím. <em>Bẫy:</em> chọn A vì "có ARIA thì chuyên nghiệp hơn".</li>
  <li><strong>TE 5 — Xuất bản.</strong> Ảnh <code>&lt;img src="Images/Logo.png"&gt;</code> hiện trên máy Windows nhưng mất khi lên GitHub Pages; tệp thật là <code>images/logo.png</code>. Nguyên nhân? A. GitHub chặn ảnh png · B. máy chủ Linux phân biệt hoa/thường · C. thiếu <code>alt</code> · D. chưa có <code>.nojekyll</code><br><strong>Đáp án: B.</strong> Windows không phân biệt hoa/thường nên bỏ qua lệch; Linux coi là tệp khác. <em>Bẫy:</em> chọn D vì nghe "lạ" — nó chỉ liên quan thư mục bắt đầu bằng <code>_</code>.</li>
  <li><strong>TE 6 — POUR.</strong> Nối mỗi ví dụ với nguyên tắc (A. Perceivable · B. Operable · C. Understandable · D. Robust): (i) thêm <code>alt</code> cho ảnh; (ii) dùng được toàn bộ trang chỉ bằng bàn phím.<br><strong>Đáp án: (i) A, (ii) B.</strong> <code>alt</code> giúp người không nhìn được vẫn <em>nhận biết</em> thông tin (Perceivable); bàn phím là cách <em>thao tác</em> (Operable). <em>Bẫy:</em> chọn D cho (ii) vì "bàn phím là một thiết bị" — Robust nói về mã đủ chuẩn để công cụ hỗ trợ hiểu đúng.</li>
  <li><strong>TE 7 — Tương phản.</strong> Chữ <code>#777</code> (viết tắt của <code>#777777</code>) trên nền trắng, cỡ chữ thường 16px không đậm. Có đạt mức AA không? A. Đạt, vì mắt vẫn đọc được · B. Không, vì khoảng 4,47–4,48:1 &lt; 4,5:1 · C. Đạt, vì ≥ 3:1 · D. Không thể đo bằng công thức<br><strong>Đáp án: B.</strong> Chữ thường cần ≥ 4,5:1; #777 trên trắng chỉ ngót nghét 4,48 (công cụ cắt hay làm tròn nên hiện 4,47 hoặc 4,48) — kết luận vẫn là trượt. <em>Bẫy:</em> chọn C vì ngưỡng 3:1 chỉ dành cho chữ lớn và thành phần giao diện.</li>
</ol>
<p><strong>Dạng PE</strong> — Đề thực hành thường cho một trang dựng sẵn hoặc yêu cầu dựng một trang có biểu mẫu và ảnh, rồi chấm cả chất lượng mã (đây là dạng chuẩn bị, không phải cam kết "đề luôn có"). Hãy chuẩn bị: mỗi ảnh có <code>alt</code> hợp lý; mỗi ô nhập có <code>label</code> gắn đúng; <code>lang</code>, <code>title</code>, <code>meta charset</code> đủ; dùng <code>button</code> cho nút; tên tệp chữ thường, trang chủ đúng <code>index.html</code>; chạy validator trước khi nộp. Lỗi mất điểm hay gặp: <code>id</code> trùng, <code>alt</code> thiếu, <code>label for</code> sai id, sai hoa/thường đường dẫn ảnh, nộp sai tệp. Luyện thêm ở <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty, trợ năng và kiểm chuẩn <strong>không dựa vào trí nhớ của từng người</strong> mà nằm trong quy trình. Khi làm đồ án nhóm <a href="/academy/courses/software-development-project">SWP391</a> hay OJT ở FPT Software, bạn sẽ gặp: (1) <strong>bộ quy tắc lint</strong> bắt lỗi ngay khi gõ — với React có <code>eslint-plugin-jsx-a11y</code> (bắt <code>img</code> thiếu <code>alt</code>, <code>div onclick</code>…), xem <a href="/courses/react/learn?lessonSlug=rx-8-4-a11y">khoá React bài 8.4 — Component dễ tiếp cận</a>; (2) <strong>kiểm tự động trong CI</strong> (continuous integration — máy chủ tự chạy bài kiểm mỗi lần đẩy mã): axe, Lighthouse CI, validator, bộ kiểm liên kết hỏng; (3) <strong>design system</strong> (bộ thành phần giao diện dùng chung) đã sẵn màu đạt tương phản và nút/ô nhập đúng chuẩn, để dev ít phải tự nghĩ; (4) <strong>kiểm tay trước khi phát hành</strong>: Tab hết trang, thử một trình đọc màn hình, phóng to 200%; (5) trong checklist <em>Definition of Done</em> (định nghĩa "xong") của task giao diện thường có dòng "dùng được bằng bàn phím, đạt AA". Với hợp đồng công, khách nước ngoài, hay luật nơi sản phẩm bán, mức AA của WCAG thường là yêu cầu bắt buộc (Liên minh châu Âu có luật trợ năng áp dụng cho nhiều sản phẩm số bán trong khối từ cuối tháng 6/2025). Về xuất bản: site tĩnh/tài liệu thường lên các dịch vụ hosting tĩnh với <em>preview mỗi pull request</em>; ứng dụng thật (như <code>cuongthai.com</code> của bạn: Next.js + Node.js chạy Docker sau nginx trên VPS) có thêm bước build, biến môi trường, HTTPS — xem <a href="/courses/deploy-vps">khoá Deploy lên VPS</a> khi bạn cần. Điểm chung: <em>không ai mở FTP kéo thả tệp lên production</em>; mọi thứ qua Git để có lịch sử và quay lui được.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>“Vì sao không nên dùng <code>&lt;div onclick&gt;</code> làm nút?”</strong><br><em>Trả lời ngắn:</em> Vì nó không focus được bằng Tab, không có vai trò "button" cho trình đọc, Enter/Space không kích hoạt — chỉ chuột dùng được. Dùng <code>&lt;button&gt;</code> cho ra cả ba thứ miễn phí; tự làm lại bằng ARIA thì dài và dễ sai.</li>
  <li><strong>“POUR là gì? Cho một ví dụ mỗi chữ.”</strong><br><em>Trả lời ngắn:</em> Perceivable (ảnh có alt, phụ đề cho video), Operable (dùng được bằng bàn phím, viền focus), Understandable (<code>lang</code>, nhãn rõ, lỗi dễ hiểu), Robust (HTML đúng nghĩa, tên–vai trò–giá trị để công cụ hỗ trợ hiểu). Mức mục tiêu thông thường là AA.</li>
  <li><strong>“Khi nào dùng ARIA? ‘No ARIA is better than bad ARIA’ nghĩa là gì?”</strong><br><em>Trả lời ngắn:</em> Chỉ khi HTML không có thẻ cho thứ mình làm (nút biểu tượng cần <code>aria-label</code>, nút bung cần <code>aria-expanded</code>, vùng thông báo <code>role="status"</code>). ARIA sai (role sai thẻ, <code>aria-hidden</code> trên phần tử focus được) khiến trình đọc nói sai, tệ hơn không có; ARIA cũng không thêm hành vi bàn phím.</li>
  <li><strong>“Site chạy trên máy bạn nhưng lên GitHub Pages thì mất ảnh/CSS. Bạn kiểm gì?”</strong><br><em>Trả lời ngắn:</em> Mở DevTools → Network xem tệp nào 404; so tên tệp với đường dẫn đúng từng chữ hoa/thường (máy chủ Linux phân biệt); kiểm đường dẫn bắt đầu bằng <code>/</code> khi site nằm trong thư mục con <code>/ten-repo/</code>; tệp trang chủ tên <code>index.html</code>; thư mục bắt đầu bằng <code>_</code> bị Jekyll bỏ qua.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Tình huống: CLB Lập trình của trường nhờ bạn sửa trang đăng ký cũ <code>01-trang-te.html</code> để mọi bạn dùng được, rồi đưa lên mạng.</li>
    <li>Chạy <code>node 03-kiem-a11y-mini.mjs 01-trang-te.html</code> và sửa bản sao <code>mine.html</code> cho tới khi báo 0 vấn đề (lưu ý: bộ kiểm nhỏ này <strong>không đo tương phản</strong>, nên "0 vấn đề" chưa có nghĩa là hết lỗi màu). Dùng <code>04-tuong-phan.mjs</code> (thêm cặp màu của bạn vào mảng <code>cap</code>) để chọn màu chữ đạt ≥ 4,5:1.</li>
    <li>Tab hết trang bằng bàn phím (không chạm chuột); chạy Lighthouse → Accessibility; dán vào validator.w3.org tới khi không còn Error.</li>
    <li>Tự chấm: so <code>mine.html</code> với <code>02-trang-tot.html</code> — tệp này chính là đáp án mẫu (đừng mở trước khi tự làm xong). Khác chỗ nào thì hỏi vì sao.</li>
    <li>Đổi tên thành <code>index.html</code>, đưa lên GitHub Pages theo bốn bước; mở địa chỉ công khai trên điện thoại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bộ kiểm nhỏ in "0 vấn đề"; ba cặp màu <code>#595959</code>, <code>#0b5cad</code>, <code>#b00020</code> (trên/với nền trắng) đều ≥ 4,5:1 khi đo bằng <code>04-tuong-phan.mjs</code>; Lighthouse Accessibility không còn mục tương phản, alt hay label nào trong danh sách Failing (hãy ghi lại điểm thực của bạn, đừng chạy theo một con số định sẵn); validator không còn Error; địa chỉ <code>https://….github.io/…</code> mở được trang đủ ảnh, đủ CSS.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Accessibility / a11y (trợ năng)</span><span class="v">Thiết kế để mọi người, kể cả người khuyết tật, dùng được trang.</span></div>
  <div class="kv"><span class="k">Screen reader (trình đọc màn hình)</span><span class="v">Phần mềm đọc to nội dung trang, như NVDA, JAWS, VoiceOver.</span></div>
  <div class="kv"><span class="k">WCAG POUR</span><span class="v">Perceivable, Operable, Understandable, Robust — bốn nguyên tắc của WCAG.</span></div>
  <div class="kv"><span class="k">Contrast ratio (tỉ lệ tương phản)</span><span class="v">Từ 1:1 đến 21:1; chữ thường cần ≥ 4,5:1 (mức AA).</span></div>
  <div class="kv"><span class="k">ARIA</span><span class="v">Thuộc tính role/property/state bổ sung ý nghĩa cho cây trợ năng; chỉ khi HTML thiếu.</span></div>
  <div class="kv"><span class="k">Validator (bộ kiểm chuẩn)</span><span class="v">Công cụ đối chiếu mã với đặc tả; W3C Markup Validator cho HTML.</span></div>
  <div class="kv"><span class="k">Static hosting (hosting tĩnh)</span><span class="v">Máy chủ chỉ trả lại tệp HTML/CSS/JS/ảnh; ví dụ GitHub Pages.</span></div>
  <div class="kv"><span class="k">Case-sensitive (phân biệt hoa/thường)</span><span class="v">Linux coi <code>Logo.svg</code> và <code>logo.svg</code> là hai tệp khác nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trợ năng là thiết kế cho mọi người; trình đọc màn hình đọc cây trợ năng do HTML ngữ nghĩa tạo ra.</li>
  <li>WCAG 2.2 gồm bốn nguyên tắc POUR; mục tiêu thực tế là mức AA.</li>
  <li>Ba việc nền: alt đúng mục đích (<code>alt=""</code> cho ảnh trang trí), <code>label for</code> khớp <code>id</code>, thứ tự Tab theo mã và luôn thấy viền focus; chữ cần tương phản ≥ 4,5:1 và màu không là tín hiệu duy nhất.</li>
  <li>ARIA chỉ để bổ sung khi HTML thiếu; "No ARIA is better than bad ARIA"; dùng thẻ gốc trước.</li>
  <li>Kiểm chuẩn bằng W3C validator: sửa lỗi đầu tiên trước; valid không có nghĩa là dễ tiếp cận — kiểm thêm bằng Tab, Lighthouse và tai nghe.</li>
  <li>Xuất bản: trang chủ tên <code>index.html</code>, tên tệp chữ thường vì máy chủ Linux phân biệt hoa/thường, dùng đường dẫn tương đối, không đẩy bí mật lên repo công khai.</li>
</ul>
<p>📌 Đọc/tra thêm (tiếng Anh, chính thức):</p>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5 (MOOC 1)</span><span class="lc-sub">Khoá gốc của môn: Module 3 nói về accessibility, human factors, validate và đưa code lên web.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Accessibility</span><span class="lc-sub">Giải thích trợ năng từ gốc, có ví dụ HTML, CSS, ARIA.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — Understanding WCAG</span><span class="lc-sub">Giải thích bốn nguyên tắc POUR và các tiêu chí WCAG bằng lời dễ đọc.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — ARIA</span><span class="lc-sub">Tra role, property và state của ARIA, kèm cảnh báo khi nào không nên dùng.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Debugging_HTML" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">MDN — Debugging HTML</span><span class="lc-sub">Cách dùng validator và đọc lỗi để sửa HTML.</span></span>
</a>
<a class="link-card" href="https://pages.github.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">GitHub Pages</span><span class="lc-sub">Trang chính thức: tạo site tĩnh miễn phí từ một repo.</span></span>
</a>
<a class="link-card" href="https://web.dev/learn/accessibility" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">web.dev — Learn Accessibility</span><span class="lc-sub">Khoá học ngắn của Google về trợ năng, có ví dụ chạy được.</span></span>
</a>

</div>
`,
    },
    {
      title: "1.9 — 🧪 Lab 1: Rescue a broken multi-page site + 🛠 Project milestone 1|||1.9 — 🧪 Lab 1: Cứu website nhiều trang bị hỏng + 🛠 Mốc dự án 1",
      slug: "wed201c-d1-9-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 1: sửa một site HTML5 nhiều trang bằng bộ chấm tự động và DevTools, rồi dựng khung HTML5 đạt chuẩn cho đề tài dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 1 · Lesson 1.9 · 🧪 Lab + 🛠 Project milestone 1 · MOOC 1 – Modules 1–3 (Sessions 1–3, CLO1)</span>
<h2>Chapter 1 lab: rescue a broken multi-page website, then build a solid HTML5 skeleton for your own project</h2>
<p class="lead">You inherit a multi-page site written by someone else, packed with the mistakes of Chapter 1: no doctype, broken paths, images without alt, sloppy tables and forms. When you finish, you can find and fix each mistake with DevTools and an automatic checker, and then run the same routine on the site of your course-long project.</p>
<p>This lesson matches <strong>MOOC 1 – Modules 1, 2 and 3 (Sessions 1–3 on FLM, CLO1)</strong> of the Coursera specialization “Web Design for Everybody”: how the web works, the DOM tree, HTML5 elements, images–links–tables, then accessibility, validation and putting code online. The lab teaches no new theory — it makes you <strong>use</strong> what <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">1.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">1.7</a> and <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a> taught. Where you forget something, jump back to that lesson; do not re-read the whole chapter.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the broken site</span><span class="lz-d">Type the 6 starter files and the checker on your machine.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run the checker</span><span class="lz-d">Read the ✗ list: each line names the file and the problem.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix group by group</span><span class="lz-d">Fix one group A→G, rerun, watch the score rise.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Inspect with DevTools</span><span class="lz-d">Network, Console, Elements, the Tab key — what the checker cannot see.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Report + apply to your project</span><span class="lz-d">Write BAO-CAO.md, then do Project Milestone 1.</span></div></div>
<h3>Scenario and brief: taking over someone else’s site</h3>
<p><strong>Scenario (made up, but very much like an OJT term).</strong> “Hoa Lac Bike Shop” is an imaginary shop near the dormitory. A senior student built it a 3-page site and then moved on. On their machine it “works fine”; but once on a real server the pages lose their CSS and logo, screen-reader users cannot book a repair, and on a phone the text is tiny. <strong>You</strong> are asked to fix it. In real jobs you take over other people’s code more often than you write fresh code — so “read the errors, fix them systematically” is worth more than “type fast”.</p>
<p><strong>The brief:</strong> rebuild the broken site, run the checker, fix until it scores 8/8 automatic points, use DevTools for the remaining 2 points, and write a short report. Afterwards you do <strong>Project Milestone 1</strong> on the topic you registered in lesson 0.4.</p>
<h3>The map: seven groups of mistakes — each is a lesson of Chapter 1</h3>
<p>The checker splits the mistakes into 7 groups A–G. The table says where each one lives and which lesson teaches how to avoid it.</p>
<table><thead><tr><th>Group</th><th>Mistakes planted in the site</th><th>Where you learned it</th></tr></thead><tbody><tr><td>A</td><td>No doctype, lang, charset or viewport; three pages share one <code>&lt;title&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">lesson 1.5</a></td></tr><tr><td>B</td><td><code>&lt;div class="header"&gt;</code> instead of <code>&lt;header&gt;</code>; two <code>&lt;h1&gt;</code>; <code>&lt;h1&gt;</code> jumping straight to <code>&lt;h4&gt;</code>; a page with no <code>&lt;h1&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6</a></td></tr><tr><td>C</td><td>Wrong case (<code>Style.css</code>), wrong extension (<code>.htm</code>), wrong depth (<code>../css/</code>), missing #id anchor, link text “click here”, no <code>rel="noopener"</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a></td></tr><tr><td>D</td><td>Images without alt, alt that is only a file name, missing width/height</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a> + <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td></tr><tr><td>E</td><td>A table with no <code>&lt;caption&gt;</code>, no <code>&lt;thead&gt;</code>/<code>&lt;tbody&gt;</code>, column headings written as <code>&lt;td&gt;&lt;b&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">lesson 1.7</a></td></tr><tr><td>F</td><td>Inputs with no label, <code>for</code> not matching <code>id</code>, email as <code>type="text"</code>, missing <code>name</code>, a “submit button” that is an <code>&lt;a&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-form">lesson 1.3</a> + <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td></tr><tr><td>G</td><td><code>&lt;div&gt;</code> inside <code>&lt;p&gt;</code>, a missing <code>&lt;/div&gt;</code>, grey #999 text on white, <code>outline: none</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">lesson 1.6</a> + <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td></tr></tbody></table>
<p>To revise forms and semantic HTML from another angle: you already studied this groundwork in the Web Programming Foundations course, <a href="/courses/web-foundations/learn?lessonSlug=wf-2-3-semantic-html">lesson 2.3</a> and <a href="/courses/web-foundations/learn?lessonSlug=wf-2-4-forms">lesson 2.4</a>; here we go through it as real work and as the exam asks.</p>
<h3>Step 0 — Prepare the folder and tools</h3>
<p>Create a folder <code>lab-1</code> and open it in VS Code (File → Open Folder). Inside it make exactly this structure. Folder and file names are <strong>lowercase</strong>, no accents, no spaces — do not “prettify” them, because the upper/lower-case mistake lives in the code, not in the file names. You need Node.js (typing <code>node -v</code> in the terminal must print a version number) and the VS Code Live Server extension (used in lesson 1.5).</p>
<pre><code class="language-text">lab-1/
├── kiem-lab.mjs
└── tiem-xe/
    ├── index.html
    ├── bang-gia.html
    ├── dat-lich.html
    ├── css/
    │   └── style.css
    └── img/
        ├── logo.svg
        └── xe.svg</code></pre>
<h3>Starter code: the broken “Bike Shop” site</h3>
<p class="note-ct">The six files below were run for real through the checker further down; the output in this lesson is the output of exactly these files. Type them as they are — including what looks wrong, because those are the planted mistakes. If you “fix” something while typing, your starting score will differ from the number in the lesson.</p>
<h4>tiem-xe/index.html</h4>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
&lt;title&gt;Tiệm xe đạp&lt;/title&gt;
&lt;link rel="stylesheet" href="css/Style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div class="header"&gt;
&lt;img src="img/Logo.svg" width="48" height="48"&gt;
&lt;div class="nav"&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.htm"&gt;Đặt lịch&lt;/a&gt;
&lt;/div&gt;
&lt;/div&gt;
&lt;div class="main"&gt;
&lt;h1&gt;Tiệm xe đạp Hoà Lạc&lt;/h1&gt;
&lt;h1&gt;Sửa nhanh, giá sinh viên&lt;/h1&gt;
&lt;p&gt;Bơm vá, thay sên, chỉnh phanh. Cách cổng ký túc xá năm phút đi bộ.
&lt;div class="hero"&gt;&lt;img src="img/xe.svg"&gt;&lt;/div&gt;
&lt;/p&gt;
&lt;h4&gt;Dịch vụ nổi bật&lt;/h4&gt;
&lt;p&gt;Xem bảng giá &lt;a href="bang-gia.html"&gt;tại đây&lt;/a&gt;.&lt;/p&gt;
&lt;p&gt;Nhắn Zalo cho thợ: &lt;a href="https://example.com/" target="_blank"&gt;click here&lt;/a&gt;&lt;/p&gt;
&lt;/div&gt;
&lt;div class="footer"&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/bang-gia.html</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Tiệm xe đạp&lt;/title&gt;
&lt;link rel="stylesheet" href="../css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h2&gt;Bảng giá sửa chữa&lt;/h2&gt;
&lt;p&gt;Giá đã gồm công thợ, phụ tùng tính riêng. &lt;a href="index.html#dich-vu"&gt;Xem dịch vụ&lt;/a&gt;&lt;/p&gt;
&lt;table&gt;
&lt;tr&gt;&lt;td&gt;&lt;b&gt;Dịch vụ&lt;/b&gt;&lt;/td&gt;&lt;td&gt;&lt;b&gt;Thời gian&lt;/b&gt;&lt;/td&gt;&lt;td&gt;&lt;b&gt;Giá (đồng)&lt;/b&gt;&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Vá lốp&lt;/td&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;20.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Thay sên&lt;/td&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;60.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;30.000&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;
&lt;img src="img/xe.svg" alt="img_xe.svg" width="320" height="200"&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/dat-lich.html</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Tiệm xe đạp&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
&lt;form action="#" method="post"&gt;
&lt;div&gt;
&lt;input type="text" name="ten" placeholder="Họ tên"&gt;
&lt;input type="text" name="email" placeholder="Email"&gt;
&lt;input type="text" placeholder="Số điện thoại"&gt;
&lt;label for="loai"&gt;Loại xe&lt;/label&gt;
&lt;select id="loai-xe" name="loai"&gt;
&lt;option&gt;Xe đạp thường&lt;/option&gt;
&lt;option&gt;Xe đạp thể thao&lt;/option&gt;
&lt;/select&gt;
&lt;textarea name="ghichu" placeholder="Ghi chú"&gt;&lt;/textarea&gt;
&lt;a class="btn" href="#"&gt;Gửi&lt;/a&gt;
&lt;/form&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/css/style.css</h4>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #999999; background: #ffffff; margin: 0; }
.header { background: #0b5cad; color: #ffffff; padding: 12px 16px; }
.nav a { color: #ffffff; margin-right: 12px; }
.btn { background: #f5a623; color: #ffffff; padding: 8px 16px; }
a:focus { outline: none; }
table { border-collapse: collapse; }
td, th { border: 1px solid #999999; padding: 6px 10px; }
.footer { background: #333333; color: #cccccc; padding: 12px; }</code></pre>
<h4>tiem-xe/img/logo.svg</h4>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"&gt;&lt;circle cx="24" cy="24" r="22" fill="#0b5cad"/&gt;&lt;circle cx="24" cy="24" r="8" fill="#ffffff"/&gt;&lt;/svg&gt;</code></pre>
<h4>tiem-xe/img/xe.svg</h4>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"&gt;&lt;rect width="320" height="200" fill="#eaf2fb"/&gt;&lt;circle cx="90" cy="130" r="40" fill="none" stroke="#0b5cad" stroke-width="6"/&gt;&lt;circle cx="230" cy="130" r="40" fill="none" stroke="#0b5cad" stroke-width="6"/&gt;&lt;path d="M90 130 L140 70 L210 70 L230 130 M140 70 L170 130 L90 130" fill="none" stroke="#333333" stroke-width="6"/&gt;&lt;/svg&gt;</code></pre>
<p>The two .svg files are images drawn with text (vector), so you only type them; no image to download. Open <code>index.html</code> with Live Server: you will see a page that looks “almost fine” — that is exactly the trap of a broken site.</p>
<h3>The automatic checker kiem-lab.mjs: a “marker” that reads your code for you</h3>
<p>This is a small Node.js program (no packages). It reads every <code>.html</code> and <code>.css</code> file in the site folder, applies <strong>29 rules</strong> split into 7 groups, and prints ✓ or ✗ for each rule with the file and the spot. The idea to remember: <strong>a rule = a function that takes the whole site and returns a list of problems; an empty list means pass</strong>. Companies call this kind of tool a <em>linter</em> (a static checker: it reads code without running it). You do not need to understand every regex; just read the <code>NHOM</code> table to see what each rule code checks.</p>
<p>Save the code below as <code>lab-1/kiem-lab.mjs</code> (next to the <code>tiem-xe</code> folder).</p>
<pre><code class="language-javascript">// kiem-lab.mjs — the automatic checker for the Chapter 1 lab (no packages to install).
// Run: node kiem-lab.mjs tiem-xe     (tiem-xe = your site folder)
// This is a SMALL checker that reads HTML with regular expressions; it does not replace the W3C Validator or Lighthouse.
import fs from 'node:fs';
import path from 'node:path';

const VOID = new Set(['meta', 'link', 'img', 'input', 'br', 'hr', 'source', 'track', 'col', 'area', 'base', 'wbr']);
const CHI_DONG = new Set(['div', 'section', 'article', 'aside', 'header', 'footer', 'nav', 'main', 'form', 'table', 'ul', 'ol', 'select', 'a', 'span', 'head', 'body', 'html']);
const KHOI = new Set(['div', 'ul', 'ol', 'table', 'form', 'section', 'article', 'header', 'footer', 'nav', 'main', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p']);

function docThuoc(chuoi) {
  const kq = {};
  for (const m of chuoi.matchAll(/([a-zA-Z_:][-&#92;w:.]*)(?:&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s"'&gt;]+)))?/g)) kq[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return kq;
}

function phanTich(html) {
  const the = [];
  for (const m of html.matchAll(/&lt;!--[&#92;s&#92;S]*?--&gt;|&lt;(&#92;/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'"&gt;])*)&gt;/g)) {
    if (!m[2]) continue;
    the.push({ ten: m[2].toLowerCase(), dong: m[1] === '/', a: docThuoc(m[3]), vt: m.index });
  }
  return the;
}

function tonTai(goc, rel) {
  let cur = goc;
  for (const doan of rel.split('/')) {
    if (!doan || doan === '.') continue;
    if (doan === '..') { cur = path.dirname(cur); continue; }
    let ten = [];
    try { ten = fs.readdirSync(cur); } catch { return { ok: false }; }
    if (ten.includes(doan)) { cur = path.join(cur, doan); continue; }
    const gan = ten.find((t) =&gt; t.toLowerCase() === doan.toLowerCase());
    return { ok: false, goiY: gan ? &#96;tên thật là "&#36;{gan}"&#96; : null };
  }
  return { ok: true };
}

function doSang(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) =&gt; c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) =&gt; parseInt(h.slice(i, i + 2), 16) / 255).map((s) =&gt; (s &lt;= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function tiLe(a, b) {
  const [hi, lo] = [doSang(a), doSang(b)].sort((x, y) =&gt; y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function docSite(goc) {
  const trang = [];
  for (const e of fs.readdirSync(goc, { withFileTypes: true }).sort((a, b) =&gt; a.name.localeCompare(b.name))) {
    if (e.isFile() &amp;&amp; e.name.endsWith('.html')) {
      const html = fs.readFileSync(path.join(goc, e.name), 'utf8');
      trang.push({ ten: e.name, html, the: phanTich(html) });
    }
  }
  const css = [];
  const thuMucCss = path.join(goc, 'css');
  if (fs.existsSync(thuMucCss)) for (const t of fs.readdirSync(thuMucCss)) if (t.endsWith('.css')) css.push({ ten: 'css/' + t, noi: fs.readFileSync(path.join(thuMucCss, t), 'utf8') });
  return { goc, trang, css };
}

const mo = (p, ten) =&gt; p.the.filter((t) =&gt; t.ten === ten &amp;&amp; !t.dong);
const moiTrang = (site, f) =&gt; site.trang.flatMap((p) =&gt; f(p).map((s) =&gt; &#96;&#36;{p.ten}: &#36;{s}&#96;));

const NHOM = [
  { ma: 'A', ten: 'Khung trang', diem: 1.0, luat: [
    ['A1', 'có &lt;!DOCTYPE html&gt; ở dòng đầu', (s) =&gt; moiTrang(s, (p) =&gt; (/^&#92;s*&lt;!doctype html&gt;/i.test(p.html) ? [] : ['thiếu &lt;!DOCTYPE html&gt;']))],
    ['A2', 'thẻ &lt;html&gt; có lang', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'html')[0]?.a.lang ? [] : ['&lt;html&gt; thiếu lang']))],
    ['A3', 'có &lt;meta charset="utf-8"&gt;', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'meta').some((t) =&gt; /utf-?8/i.test(t.a.charset ?? '')) ? [] : ['thiếu &lt;meta charset="utf-8"&gt;']))],
    ['A4', 'có meta viewport', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'meta').some((t) =&gt; t.a.name === 'viewport') ? [] : ['thiếu meta viewport']))],
    ['A5', 'mỗi trang một &lt;title&gt; riêng, không rỗng', (s) =&gt; {
      const loi = [], thay = {};
      for (const p of s.trang) {
        const m = p.html.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i), t = m ? m[1].trim() : '';
        if (!t) loi.push(&#96;&#36;{p.ten}: thiếu &lt;title&gt;&#96;);
        else (thay[t] ??= []).push(p.ten);
      }
      for (const [t, ds] of Object.entries(thay)) if (ds.length &gt; 1) loi.push(&#96;&#36;{ds.join(', ')}: trùng &lt;title&gt; "&#36;{t}"&#96;);
      return loi;
    }],
  ] },
  { ma: 'B', ten: 'Ngữ nghĩa và tiêu đề', diem: 1.5, luat: [
    ['B1', 'có đủ header, nav, main, footer', (s) =&gt; moiTrang(s, (p) =&gt; ['header', 'nav', 'main', 'footer'].filter((t) =&gt; mo(p, t).length === 0).map((t) =&gt; &#96;thiếu &lt;&#36;{t}&gt;&#96;))],
    ['B2', 'không dùng &lt;div&gt; mang tên vùng thay cho thẻ ngữ nghĩa', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'div').filter((t) =&gt; /^(header|nav|main|footer|menu)$/i.test(t.a.class ?? '') || /^(header|nav|main|footer|menu)$/i.test(t.a.id ?? '')).map((t) =&gt; &#96;&lt;div class="&#36;{t.a.class ?? t.a.id}"&gt; nên là thẻ ngữ nghĩa&#96;))],
    ['B3', 'đúng một &lt;h1&gt; mỗi trang', (s) =&gt; moiTrang(s, (p) =&gt; { const n = mo(p, 'h1').length; return n === 1 ? [] : [&#96;có &#36;{n} thẻ &lt;h1&gt;&#96;]; })],
    ['B4', 'tiêu đề không nhảy cấp', (s) =&gt; moiTrang(s, (p) =&gt; {
      const cap = p.the.filter((t) =&gt; /^h[1-6]$/.test(t.ten) &amp;&amp; !t.dong).map((t) =&gt; Number(t.ten[1])), loi = [];
      for (let i = 1; i &lt; cap.length; i++) if (cap[i] &gt; cap[i - 1] + 1) loi.push(&#96;nhảy cấp h&#36;{cap[i - 1]} → h&#36;{cap[i]}&#96;);
      if (cap.length &amp;&amp; cap[0] !== 1) loi.push(&#96;tiêu đề đầu tiên là h&#36;{cap[0]}, không phải h1&#96;);
      return loi;
    })],
  ] },
  { ma: 'C', ten: 'Đường dẫn và liên kết', diem: 1.5, luat: [
    ['C1', 'mọi href/src nội bộ trỏ tới tệp CÓ THẬT (đúng hoa/thường)', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [];
      for (const t of p.the) {
        if (t.dong) continue;
        const url = (t.ten === 'a' || t.ten === 'link') ? t.a.href : (['img', 'script', 'source', 'track'].includes(t.ten) ? t.a.src : undefined);
        if (url === undefined || /^(https?:|mailto:|tel:|#|&#92;/&#92;/)/i.test(url)) continue;
        const duong = url.split('#')[0].split('?')[0];
        if (!duong) continue;
        const rel = duong.startsWith('/') ? duong.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(p.ten), duong));
        const r = tonTai(s.goc, rel);
        if (!r.ok) loi.push(&#96;&lt;&#36;{t.ten}&gt; "&#36;{url}" không có tệp&#36;{r.goiY ? &#96; (&#36;{r.goiY})&#96; : ''}&#96;);
      }
      return loi;
    })],
    ['C2', 'neo #id trỏ tới id có thật', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [];
      for (const t of p.the) {
        if (t.dong || t.ten !== 'a' || !t.a.href || !t.a.href.includes('#') || /^(https?:|mailto:|tel:)/i.test(t.a.href)) continue;
        const [duong, id] = t.a.href.split('#');
        const dich = duong ? s.trang.find((q) =&gt; q.ten === path.posix.normalize(path.posix.join(path.posix.dirname(p.ten), duong))) : p;
        if (id &amp;&amp; dich &amp;&amp; !dich.the.some((x) =&gt; x.a.id === id)) loi.push(&#96;"&#36;{t.a.href}" — &#36;{dich.ten} không có id="&#36;{id}"&#96;);
      }
      return loi;
    })],
    ['C3', 'chữ liên kết có nghĩa khi đứng một mình', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [];
      for (const m of p.html.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)) {
        const chu = m[1].replace(/&lt;[^&gt;]+&gt;/g, '').trim().toLowerCase();
        if (['tại đây', 'click here', 'here', 'xem thêm', 'vào đây', 'bấm vào đây'].includes(chu)) loi.push(&#96;chữ liên kết "&#36;{chu}" vô nghĩa khi đứng một mình&#96;);
      }
      return loi;
    })],
    ['C4', 'target="_blank" luôn kèm rel="noopener"', (s) =&gt; moiTrang(s, (p) =&gt; p.the.filter((t) =&gt; t.ten === 'a' &amp;&amp; !t.dong &amp;&amp; t.a.target === '_blank' &amp;&amp; !/noopener/i.test(t.a.rel ?? '')).map((t) =&gt; &#96;"&#36;{t.a.href}" mở tab mới mà thiếu rel="noopener"&#96;))],
    ['C5', 'mọi trang đều có liên kết tới mọi trang khác', (s) =&gt; moiTrang(s, (p) =&gt; {
      const dich = new Set(p.the.filter((t) =&gt; t.ten === 'a' &amp;&amp; !t.dong &amp;&amp; t.a.href).map((t) =&gt; path.posix.normalize(t.a.href.split('#')[0].split('?')[0] || p.ten)));
      return s.trang.filter((q) =&gt; q.ten !== p.ten &amp;&amp; !dich.has(q.ten)).map((q) =&gt; &#96;không có liên kết tới &#36;{q.ten}&#96;);
    })],
  ] },
  { ma: 'D', ten: 'Ảnh', diem: 1.0, luat: [
    ['D1', 'mọi &lt;img&gt; có alt', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'img').filter((t) =&gt; t.a.alt === undefined).map((t) =&gt; &#96;&lt;img src="&#36;{t.a.src}"&gt; thiếu alt&#96;))],
    ['D2', 'mọi &lt;img&gt; có width và height', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'img').filter((t) =&gt; !t.a.width || !t.a.height).map((t) =&gt; &#96;&lt;img src="&#36;{t.a.src}"&gt; thiếu width/height&#96;))],
    ['D3', 'alt mô tả được, không phải tên tệp', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'img').filter((t) =&gt; t.a.alt &amp;&amp; (/&#92;.(jpe?g|png|svg|webp|gif)$/i.test(t.a.alt) || /^(img|image|hinh|anh|photo)[-_ ]?&#92;d*$/i.test(t.a.alt.trim()))).map((t) =&gt; &#96;alt="&#36;{t.a.alt}" chỉ là tên tệp&#96;))],
  ] },
  { ma: 'E', ten: 'Bảng', diem: 1.0, luat: [
    ['E1', 'mỗi &lt;table&gt; có &lt;caption&gt;', (s) =&gt; moiTrang(s, (p) =&gt; p.html.split(/&lt;table&#92;b/i).slice(1).filter((x) =&gt; !/&lt;caption/i.test(x.split(/&lt;&#92;/table&gt;/i)[0])).map(() =&gt; '&lt;table&gt; thiếu &lt;caption&gt;'))],
    ['E2', 'mọi &lt;th&gt; có scope', (s) =&gt; moiTrang(s, (p) =&gt; p.the.filter((t) =&gt; t.ten === 'th' &amp;&amp; !t.dong &amp;&amp; !t.a.scope).map(() =&gt; '&lt;th&gt; thiếu scope'))],
    ['E3', 'có &lt;thead&gt; và &lt;tbody&gt;', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'table').length &amp;&amp; !(mo(p, 'thead').length &amp;&amp; mo(p, 'tbody').length) ? ['bảng thiếu &lt;thead&gt;/&lt;tbody&gt;'] : []))],
  ] },
  { ma: 'F', ten: 'Biểu mẫu', diem: 1.0, luat: [
    ['F1', 'mỗi ô nhập có &lt;label for&gt; khớp id', (s) =&gt; moiTrang(s, (p) =&gt; {
      const nhan = new Set(mo(p, 'label').map((t) =&gt; t.a.for).filter(Boolean));
      return p.the.filter((t) =&gt; !t.dong &amp;&amp; ['input', 'select', 'textarea'].includes(t.ten) &amp;&amp; !['hidden', 'submit', 'button'].includes(t.a.type)).filter((t) =&gt; !(t.a.id &amp;&amp; nhan.has(t.a.id))).map((t) =&gt; &#96;&lt;&#36;{t.ten}&#36;{t.a.name ? &#96; name="&#36;{t.a.name}"&#96; : ''}&gt; chưa có label khớp id&#96;);
    })],
    ['F2', 'email dùng type="email", điện thoại dùng type="tel"', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'input').filter((t) =&gt; (/mail/i.test(t.a.name ?? '') &amp;&amp; t.a.type !== 'email') || (/(sdt|tel|phone|dien)/i.test(t.a.name ?? '') &amp;&amp; t.a.type !== 'tel')).map((t) =&gt; &#96;name="&#36;{t.a.name}" đang là type="&#36;{t.a.type ?? 'text'}"&#96;))],
    ['F3', 'mọi ô nhập có name', (s) =&gt; moiTrang(s, (p) =&gt; p.the.filter((t) =&gt; !t.dong &amp;&amp; ['input', 'select', 'textarea'].includes(t.ten) &amp;&amp; !['submit', 'button'].includes(t.a.type) &amp;&amp; !t.a.name).map((t) =&gt; &#96;&lt;&#36;{t.ten}&gt; thiếu name&#96;))],
    ['F4', 'form có nút gửi thật và ít nhất một ô required', (s) =&gt; moiTrang(s, (p) =&gt; {
      if (!mo(p, 'form').length) return [];
      const loi = [];
      const guiDuoc = mo(p, 'button').some((t) =&gt; (t.a.type ?? 'submit') === 'submit') || mo(p, 'input').some((t) =&gt; t.a.type === 'submit');
      if (!guiDuoc) loi.push('form chưa có nút gửi (button type="submit")');
      if (!p.the.some((t) =&gt; !t.dong &amp;&amp; t.a.required !== undefined)) loi.push('chưa có ô nào required');
      return loi;
    })],
  ] },
  { ma: 'G', ten: 'Hợp lệ, tương phản, focus', diem: 1.0, luat: [
    ['G1', 'không lồng khối vào &lt;p&gt;', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [], ngan = [];
      for (const t of p.the) {
        if (VOID.has(t.ten)) continue;
        if (!t.dong) {
          if (KHOI.has(t.ten) &amp;&amp; ngan.at(-1) === 'p') loi.push(&#96;&lt;&#36;{t.ten}&gt; nằm trong &lt;p&gt;&#96;);
          ngan.push(t.ten);
        } else {
          const i = ngan.lastIndexOf(t.ten);
          if (i &gt;= 0) ngan.length = i;
        }
      }
      return loi;
    })],
    ['G2', 'thẻ đóng đủ và đúng thứ tự', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [], ngan = [];
      for (const t of p.the) {
        if (VOID.has(t.ten) || !CHI_DONG.has(t.ten)) continue;
        if (!t.dong) { ngan.push(t.ten); continue; }
        if (ngan.at(-1) === t.ten) ngan.pop();
        else if (ngan.includes(t.ten)) { loi.push(&#96;&lt;/&#36;{t.ten}&gt; đóng khi &lt;&#36;{ngan.at(-1)}&gt; còn mở&#96;); while (ngan.at(-1) !== t.ten) ngan.pop(); ngan.pop(); }
        else loi.push(&#96;&lt;/&#36;{t.ten}&gt; thừa, không có thẻ mở&#96;);
      }
      for (const t of ngan) loi.push(&#96;&lt;&#36;{t}&gt; không được đóng&#96;);
      return loi;
    })],
    ['G3', 'id không trùng trong một trang', (s) =&gt; moiTrang(s, (p) =&gt; {
      const dem = {};
      for (const t of p.the) if (!t.dong &amp;&amp; t.a.id) dem[t.a.id] = (dem[t.a.id] ?? 0) + 1;
      return Object.entries(dem).filter(([, n]) =&gt; n &gt; 1).map(([id, n]) =&gt; &#96;id="&#36;{id}" xuất hiện &#36;{n} lần&#96;);
    })],
    ['G4', 'chữ và nền trong CSS đạt tương phản 4,5:1', (s) =&gt; s.css.flatMap((c) =&gt; {
      const loi = [];
      for (const m of c.noi.matchAll(/([^{}]+)&#92;{([^{}]*)&#92;}/g)) {
        const mauChu = m[2].match(/(?&lt;![-&#92;w])color&#92;s*:&#92;s*(#[0-9a-f]{3,6})&#92;b/i)?.[1];
        const mauNen = m[2].match(/background(?:-color)?&#92;s*:&#92;s*(#[0-9a-f]{3,6})&#92;b/i)?.[1] ?? (m[1].trim() === 'body' ? '#ffffff' : undefined);
        if (!mauChu || !mauNen) continue;
        const t = tiLe(mauChu, mauNen);
        if (t &lt; 4.5) loi.push(&#96;&#36;{c.ten}: "&#36;{m[1].trim()}" chữ &#36;{mauChu} trên &#36;{mauNen} = &#36;{(Math.floor(t * 100) / 100).toFixed(2)}:1&#96;);
      }
      return loi;
    })],
    ['G5', 'không xoá viền focus mà không thay thế', (s) =&gt; s.css.flatMap((c) =&gt; (/outline&#92;s*:&#92;s*(none|0)&#92;b/i.test(c.noi) &amp;&amp; !/:focus(-visible)?&#92;s*&#92;{[^}]*outline&#92;s*:&#92;s*[^;}]*&#92;d/i.test(c.noi) ? [&#96;&#36;{c.ten}: có outline:none mà không có viền focus thay thế&#96;] : []))],
  ] },
];

const arg = process.argv[2];
if (!arg) { console.log('Cách dùng: node kiem-lab.mjs &lt;thu-muc-site&gt;'); process.exit(2); }
const goc = path.resolve(process.cwd(), arg);
const site = docSite(goc);
console.log(&#96;== Kiểm site: &#36;{path.basename(goc)} (&#36;{site.trang.length} trang HTML, &#36;{site.css.length} tệp CSS) ==&#96;);
let tong = 0;
for (const n of NHOM) {
  let dat = 0;
  const dong = [];
  for (const [ma, ten, kiem] of n.luat) {
    const loi = kiem(site);
    if (!loi.length) { dat++; dong.push(&#96;  ✓ &#36;{ma} &#36;{ten}&#96;); continue; }
    dong.push(&#96;  ✗ &#36;{ma} &#36;{ten}&#96;);
    for (const l of loi.slice(0, 4)) dong.push(&#96;      - &#36;{l}&#96;);
    if (loi.length &gt; 4) dong.push(&#96;      - … và &#36;{loi.length - 4} chỗ nữa&#96;);
  }
  const d = (n.diem * dat) / n.luat.length;
  tong += d;
  console.log(&#96;[&#36;{n.ma}] &#36;{n.ten}: &#36;{d.toFixed(2)}/&#36;{n.diem.toFixed(1)}&#96;);
  for (const l of dong) console.log(l);
}
console.log(&#96;Điểm tự động: &#36;{tong.toFixed(2)} / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)&#96;);</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green 8/8 does not mean the site is good.</strong> The checker only tests what a <em>machine can count</em>: is there an alt, is there a label. It cannot tell whether alt=“bike” really describes the picture, whether the link text is clear, whether the colours look good or whether the headings fit the content. That is why the rubric keeps 2 points for checking by eye and with DevTools. How to avoid it: treat the checker as the first filter, not the final verdict.</p></div>
<h3>First run: the “before” score</h3>
<p>Open a terminal in the <code>lab-1</code> folder (VS Code: Terminal → New Terminal) and run:</p>
<pre><code class="language-bash">node kiem-lab.mjs tiem-xe</code></pre>
<div class="out">== Kiểm site: tiem-xe (3 trang HTML, 1 tệp CSS) ==
[A] Khung trang: 0.00/1.0
  ✗ A1 có &lt;!DOCTYPE html&gt; ở dòng đầu
      - index.html: thiếu &lt;!DOCTYPE html&gt;
  ✗ A2 thẻ &lt;html&gt; có lang
      - index.html: &lt;html&gt; thiếu lang
  ✗ A3 có &lt;meta charset="utf-8"&gt;
      - dat-lich.html: thiếu &lt;meta charset="utf-8"&gt;
      - index.html: thiếu &lt;meta charset="utf-8"&gt;
  ✗ A4 có meta viewport
      - index.html: thiếu meta viewport
  ✗ A5 mỗi trang một &lt;title&gt; riêng, không rỗng
      - bang-gia.html, dat-lich.html, index.html: trùng &lt;title&gt; "Tiệm xe đạp"
[B] Ngữ nghĩa và tiêu đề: 0.00/1.5
  ✗ B1 có đủ header, nav, main, footer
      - index.html: thiếu &lt;header&gt;
      - index.html: thiếu &lt;nav&gt;
      - index.html: thiếu &lt;main&gt;
      - index.html: thiếu &lt;footer&gt;
  ✗ B2 không dùng &lt;div&gt; mang tên vùng thay cho thẻ ngữ nghĩa
      - index.html: &lt;div class="header"&gt; nên là thẻ ngữ nghĩa
      - index.html: &lt;div class="nav"&gt; nên là thẻ ngữ nghĩa
      - index.html: &lt;div class="main"&gt; nên là thẻ ngữ nghĩa
      - index.html: &lt;div class="footer"&gt; nên là thẻ ngữ nghĩa
  ✗ B3 đúng một &lt;h1&gt; mỗi trang
      - bang-gia.html: có 0 thẻ &lt;h1&gt;
      - index.html: có 2 thẻ &lt;h1&gt;
  ✗ B4 tiêu đề không nhảy cấp
      - bang-gia.html: tiêu đề đầu tiên là h2, không phải h1
      - index.html: nhảy cấp h1 → h4
[C] Đường dẫn và liên kết: 0.00/1.5
  ✗ C1 mọi href/src nội bộ trỏ tới tệp CÓ THẬT (đúng hoa/thường)
      - bang-gia.html: &lt;link&gt; "../css/style.css" không có tệp
      - index.html: &lt;link&gt; "css/Style.css" không có tệp (tên thật là "style.css")
      - index.html: &lt;img&gt; "img/Logo.svg" không có tệp (tên thật là "logo.svg")
      - index.html: &lt;a&gt; "dat-lich.htm" không có tệp
  ✗ C2 neo #id trỏ tới id có thật
      - bang-gia.html: "index.html#dich-vu" — index.html không có id="dich-vu"
  ✗ C3 chữ liên kết có nghĩa khi đứng một mình
      - index.html: chữ liên kết "tại đây" vô nghĩa khi đứng một mình
      - index.html: chữ liên kết "click here" vô nghĩa khi đứng một mình
  ✗ C4 target="_blank" luôn kèm rel="noopener"
      - index.html: "https://example.com/" mở tab mới mà thiếu rel="noopener"
  ✗ C5 mọi trang đều có liên kết tới mọi trang khác
      - dat-lich.html: không có liên kết tới index.html
      - index.html: không có liên kết tới dat-lich.html
…
[D] Ảnh: 0.00/1.0
[E] Bảng: 0.33/1.0
[F] Biểu mẫu: 0.00/1.0
[G] Hợp lệ, tương phản, focus: 0.20/1.0
Điểm tự động: 0.53 / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)</div>
<p>Read the output like a report card: the line <code>[A] Khung trang: 0.00/1.0</code> is the group score; each <code>✗ B3 …</code> line is a failed rule, and the dash line below says <em>which file and where</em>. The last line is the automatic score; 0.53 is your “before” score (if you typed correctly). Two lines deserve attention: at <code>C1</code> the checker even hints “the real name is style.css” — it compares names <strong>case-sensitively</strong>, as a Linux server would.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Layer 3 — Human + DevTools</span><span class="lz-v">Meaning and experience: does the alt fit the picture, can you see where you are when pressing Tab, does Network show a 404.</span></div><div class="lz-layer"><span class="lz-k">Layer 2 — W3C Validator</span><span class="lz-v">Syntax by the HTML standard: misplaced tags, invalid attributes (lesson 1.8).</span></div><div class="lz-layer"><span class="lz-k">Layer 1 — the kiem-lab checker</span><span class="lz-v">Fast, runnable hundreds of times: catches mechanical mistakes in seconds.</span></div></div>
<p>The three layers complement each other; this lab uses layers 1 and 3, while layer 2 appears in the Project Milestone.</p>
<h3>Lab requirements (do them in order)</h3>
<ol><li>Type the broken site and <code>kiem-lab.mjs</code>; run the checker and <strong>save a screenshot/copy of the “before” output</strong> as evidence.</li><li>Fix <strong>groups A and B</strong> (page frame + semantics), rerun: the score must rise and these two groups lose their ✗.</li><li>Fix <strong>group C</strong> (paths, links). Then open Live Server, open DevTools → Network tab, reload every page: <strong>no red 404 row</strong> is left.</li><li>Fix <strong>groups D and E</strong> (images, table). Alt must describe the picture with a meaningful phrase, not the file name.</li><li>Fix <strong>group F</strong> (form). Clicking the text “Họ tên” must move the cursor into its field; clicking the submit button must really submit the form (the browser blocks it if a required field is empty).</li><li>Fix <strong>group G</strong> (validity, contrast, focus). Press Tab through the page: the focus ring is always clearly visible.</li><li>Reach <strong>8.00 / 8.00</strong> automatic points; typing <code>document.compatMode</code> in the Console of all 3 pages prints <code>"CSS1Compat"</code>.</li><li>Write <code>BAO-CAO.md</code> (≤ 15 lines): the <strong>3 most harmful mistakes</strong> you found — for each, who is affected (a screen-reader user? a phone visitor? a visitor of a Linux server?) and how to prevent it from the start.</li></ol>
<div class="callout ok"><p><strong>A professional habit:</strong> after each group you fix, save a checkpoint with Git (you learned Git in the foundations course, <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">lesson 1.3</a>). One small commit per group (“fix group A”, “fix group B”…) reads like a diary, and if you break something, going back to the previous checkpoint takes seconds.</p></div>
<h3>Grading rubric (10 points in total)</h3>
<p>Each group’s score = its maximum × (rules passed ÷ rules in the group). The checker prints this number for you; you only add the 2 self-graded points.</p>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Pass when</th></tr></thead><tbody><tr><td>A. Page frame</td><td>1.0</td><td>5/5 A rules pass</td></tr><tr><td>B. Semantics and headings</td><td>1.5</td><td>4/4 B rules pass</td></tr><tr><td>C. Paths and links</td><td>1.5</td><td>5/5 C rules pass</td></tr><tr><td>D. Images</td><td>1.0</td><td>3/3 D rules pass</td></tr><tr><td>E. Table</td><td>1.0</td><td>3/3 E rules pass</td></tr><tr><td>F. Form</td><td>1.0</td><td>4/4 F rules pass</td></tr><tr><td>G. Validity, contrast, focus</td><td>1.0</td><td>5/5 G rules pass</td></tr><tr><td>Self-graded 1 — DevTools</td><td>1.0</td><td>Network shows no 404 on all 3 pages; <code>document.compatMode</code> = <code>"CSS1Compat"</code> on all 3 pages; the focus ring is clearly visible with Tab</td></tr><tr><td>Self-graded 2 — Report</td><td>1.0</td><td>BAO-CAO.md names 3 harmful mistakes + who is affected + how to prevent them</td></tr><tr><td><strong>Total</strong></td><td><strong>10</strong></td><td></td></tr></tbody></table>
<h3>Look with your eyes and DevTools: what the checker cannot see</h3>
<p>Do these steps <strong>twice</strong>: once with the broken site (before fixing) and once with the fixed site. Open it with Live Server from the <code>lab-1</code> folder (right-click <code>index.html</code> → Open with Live Server); the address looks like <code>http://127.0.0.1:5500/tiem-xe/index.html</code> (the port may differ). Open DevTools with F12 (Mac: Cmd+Option+I).</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Console: <code>document.compatMode</code></div><div class="lz-nsub">Type it in the Console of each page. A page with no doctype (the broken index.html) prints <code>"BackCompat"</code> = Quirks Mode; a page with a doctype prints <code>"CSS1Compat"</code>. Also type <code>document.documentElement.lang</code>: a page with no lang prints an empty string.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Network: look for red rows</div><div class="lz-nsub">Reload (Ctrl/Cmd+R) with the Network tab open. The broken bang-gia.html asks for <code>../css/style.css</code> → a red 404 row (going up one level from <code>/tiem-xe/</code> lands in the wrong place). Click “Đặt lịch” on the broken index.html → 404 because <code>dat-lich.htm</code> does not exist.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Elements: read the DOM tree</div><div class="lz-nsub">Open the broken index.html and find the text “Bơm vá…”: the <code>&lt;p&gt;</code> is cut in two — the browser closes the <code>&lt;p&gt;</code> before the <code>&lt;div&gt;</code>, and the final <code>&lt;/p&gt;</code> creates an empty <code>&lt;p&gt;&lt;/p&gt;</code>. This is what lesson 1.6 called “the browser silently repairing the tree”.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Keyboard: the Tab key</div><div class="lz-nsub">On the broken dat-lich.html press Tab many times: links receive focus but <strong>show no ring</strong> because of <code>a:focus { outline: none; </code>}. The “button” Gửi is an <code>&lt;a href="#"&gt;</code>, so pressing Enter only jumps to the top, sending nothing.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mouse: click a label</div><div class="lz-nsub">Click the text “Loại xe”: in the broken version nothing happens because <code>for="loai"</code> does not match <code>id="loai-xe"</code>; in the fixed version the select gets focus.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Device: phone mode</div><div class="lz-nsub">Turn on the Device Toolbar (Ctrl/Cmd+Shift+M) and pick a phone. A page without meta viewport (the broken index.html) shows as a shrunken desktop page; a page with the viewport uses the real screen width.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “it works on my machine” may still fail on a server.</strong> On Windows and macOS the default file system is <strong>not</strong> case-sensitive, so <code>css/Style.css</code> still loads <code>style.css</code> and <code>img/Logo.svg</code> still finds <code>logo.svg</code> — Network stays clean. But a Linux server (and GitHub Pages) treats the two names as different and returns 404, so the page loses its CSS and logo. Likewise, <code>../css/style.css</code> only works “by luck” if the server root happens to be <code>tiem-xe</code>. How to avoid it: always write lowercase file names, use relative paths of the right depth, and <strong>let the checker compare names case-sensitively</strong> (rule C1).</p></div>
<h3>Hints in three levels — try first, open the next level only when stuck</h3>
<h4>Level 1 — how to think</h4>
<ul><li>Do not fix at random. Run the checker, pick ONE group, fix it, rerun. The score must rise each time; if it drops, you just broke something else.</li><li>Every mistake here appeared in lessons 1.5–1.8. For each ✗ line ask: “what will the browser, the screen-reader user or the Linux server see here?”.</li><li>Fix in the order A → G: if the page frame is wrong, everything after it stands on a wrong base.</li></ul>
<h4>Level 2 — where to look</h4>
<table><thead><tr><th>Group</th><th>Look at</th></tr></thead><tbody><tr><td>A</td><td>The first lines of <code>index.html</code>; are the <code>&lt;title&gt;</code> tags of the three pages identical?</td></tr><tr><td>B</td><td>The <code>&lt;div class="…"&gt;</code> named like a page region; the number of <code>&lt;h1&gt;</code> per page; the heading level after <code>&lt;h1&gt;</code>.</td></tr><tr><td>C</td><td>Each <code>href</code>/<code>src</code>: upper/lower case, file extension, which folder you stand in; the text between <code>&lt;a&gt;</code> and <code>&lt;/a&gt;</code>; <code>target="_blank"</code>.</td></tr><tr><td>D–E</td><td>Does every <code>&lt;img&gt;</code> have all three attributes; does the table have <code>&lt;caption&gt;</code>, <code>&lt;thead&gt;</code>, <code>&lt;tbody&gt;</code> and are header cells real <code>&lt;th&gt;</code>?</td></tr><tr><td>F</td><td>The <code>for</code> ↔ <code>id</code> pair of each label; the <code>type</code> of the email and phone fields; what is used to submit.</td></tr><tr><td>G</td><td>The line where <code>&lt;p&gt;</code> contains a block; the <code>&lt;div&gt;</code>…<code>&lt;/div&gt;</code> pairs in dat-lich.html; the two colours in <code>body</code> and <code>.btn</code>; the <code>outline</code> line.</td></tr></tbody></table>
<h4>Level 3 — close to the solution</h4>
<ul><li>At the top of <code>index.html</code> add <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html lang="vi"&gt;</code>, <code>&lt;meta charset="utf-8"&gt;</code>, the viewport meta; give each page its own <code>&lt;title&gt;</code> that states what the page is.</li><li>Change <code>&lt;div class="header"&gt;</code> → <code>&lt;header&gt;</code>, <code>&lt;div class="nav"&gt;</code> → <code>&lt;nav&gt;</code>, <code>&lt;div class="main"&gt;</code> → <code>&lt;main&gt;</code>, <code>&lt;div class="footer"&gt;</code> → <code>&lt;footer&gt;</code> (and the closing tags). Merge the two <code>&lt;h1&gt;</code> into one <code>&lt;h1&gt;</code> plus a <code>&lt;p&gt;</code>; change <code>&lt;h4&gt;</code> to <code>&lt;h2&gt;</code>.</li><li><code>Style.css</code> → <code>style.css</code>; <code>Logo.svg</code> → <code>logo.svg</code>; <code>dat-lich.htm</code> → <code>dat-lich.html</code>; <code>../css/style.css</code> → <code>css/style.css</code>; add <code>id="dich-vu"</code> to a heading in index.html; link text must say where it leads; add <code>rel="noopener noreferrer"</code>; add the missing link to each <code>&lt;nav&gt;</code>.</li><li>Table: add <code>&lt;caption&gt;</code>, wrap the first row in <code>&lt;thead&gt;</code> and the rest in <code>&lt;tbody&gt;</code>, change <code>&lt;td&gt;&lt;b&gt;</code> to <code>&lt;th scope="col"&gt;</code>. Form: each field gets a <code>&lt;label for="x"&gt;</code> + <code>id="x"</code> pair; email <code>type="email"</code>, phone <code>type="tel"</code>; add <code>required</code> to mandatory fields; change <code>&lt;a class="btn"&gt;</code> to <code>&lt;button type="submit"&gt;</code>; add the missing <code>&lt;/div&gt;</code>.</li><li>CSS: change <code>#999999</code> to a darker colour (for example <code>#333333</code>); darken the button background; replace <code>a:focus { outline: none; </code>} with a clear <code>:focus-visible</code> ring such as <code>outline: 3px solid #f5a623</code>.</li></ul>
<h3>✅ Reference solution (read only after you finish)</h3>
<p>The table below lists each mistake and its fix. After the table come the four fixed files. You need not match word for word — only a checker score of 8.00 and a clean DevTools.</p>
<table><thead><tr><th>Group</th><th>Mistake</th><th>Fix and reason</th></tr></thead><tbody><tr><td>A</td><td>index.html lacks doctype, lang, charset, viewport</td><td>Add the four declarations — without a doctype the browser enters Quirks Mode; without lang a screen reader does not know the language; without the viewport a phone renders like a desktop.</td></tr><tr><td>A</td><td>All three pages share the <code>&lt;title&gt;</code> “Tiệm xe đạp”</td><td>One title per page: it shows on the tab and in search results, and the screen reader reads it first.</td></tr><tr><td>B</td><td><code>&lt;div class="header|nav|main|footer"&gt;</code></td><td>Change to <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;footer&gt;</code>: screen readers can jump between regions, and code readers understand at once.</td></tr><tr><td>B</td><td>Two <code>&lt;h1&gt;</code>; <code>&lt;h1&gt;</code> → <code>&lt;h4&gt;</code>; bang-gia.html starts with an <code>&lt;h2&gt;</code></td><td>Exactly one <code>&lt;h1&gt;</code> per page; heading levels go one step at a time (<code>h1</code> → <code>h2</code>) because headings are the outline of the page.</td></tr><tr><td>C</td><td><code>Style.css</code>, <code>Logo.svg</code> wrong case</td><td>Write lowercase exactly like the real file name — a Linux server tells them apart.</td></tr><tr><td>C</td><td><code>dat-lich.htm</code>, <code>../css/style.css</code></td><td>The right <code>.html</code> extension; bang-gia.html sits beside the css folder so use <code>css/style.css</code>.</td></tr><tr><td>C</td><td><code>index.html#dich-vu</code> has no target</td><td>Add <code>id="dich-vu"</code> to the heading “Dịch vụ nổi bật”.</td></tr><tr><td>C</td><td>“click here” links; no rel; menu missing links</td><td>Link text says where it leads; a new tab comes with noopener; every page carries all three menu links.</td></tr><tr><td>D</td><td>Images without alt; alt=“img_xe.svg”; missing width/height</td><td>alt describes the picture; width/height reserve space so the page does not jump when the image arrives.</td></tr><tr><td>E</td><td>A table of only td, no caption/thead/tbody</td><td><code>&lt;caption&gt;</code> names the table; the first row is <code>&lt;th scope="col"&gt;</code> inside <code>&lt;thead&gt;</code>; data goes in <code>&lt;tbody&gt;</code>.</td></tr><tr><td>F</td><td>Inputs without labels, for not matching id</td><td>The pair <code>&lt;label for="x"&gt;</code> ↔ <code>id="x"</code>: clicking the label focuses the field and screen readers announce the field’s name.</td></tr><tr><td>F</td><td>email <code>type="text"</code>; phone field with no name; the “button” is an <code>&lt;a&gt;</code></td><td><code>type="email"</code>/<code>type="tel"</code>; add <code>name</code>; <code>&lt;button type="submit"&gt;</code> — a link cannot submit a form; add <code>required</code> so the browser blocks empty fields.</td></tr><tr><td>G</td><td><code>&lt;div&gt;</code> inside <code>&lt;p&gt;</code>; missing <code>&lt;/div&gt;</code></td><td>Move the <code>&lt;div&gt;</code> out of the <code>&lt;p&gt;</code> (the browser cuts the paragraph itself); in dat-lich.html wrap each label + field pair in a properly closed <code>&lt;div&gt;</code>.</td></tr><tr><td>G</td><td>#999 text on white; white on orange button; <code>outline: none</code></td><td>#333333 text on white; button background #0b5cad; a clear <code>3px solid</code> focus ring. These pairs reach the 4.5:1 threshold computed in lesson 1.8.</td></tr></tbody></table>
<h4>tiem-xe/index.html (fixed)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Tiệm xe đạp Hoà Lạc — sửa nhanh, giá sinh viên&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header class="header"&gt;
&lt;img src="img/logo.svg" width="48" height="48" alt="Logo tiệm xe đạp Hoà Lạc"&gt;
&lt;nav class="nav"&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main class="main"&gt;
&lt;h1&gt;Tiệm xe đạp Hoà Lạc&lt;/h1&gt;
&lt;p&gt;Sửa nhanh, giá sinh viên. Bơm vá, thay sên, chỉnh phanh. Cách cổng ký túc xá năm phút đi bộ.&lt;/p&gt;
&lt;div class="hero"&gt;&lt;img src="img/xe.svg" width="320" height="200" alt="Chiếc xe đạp thể thao đang chờ sửa"&gt;&lt;/div&gt;
&lt;h2 id="dich-vu"&gt;Dịch vụ nổi bật&lt;/h2&gt;
&lt;p&gt;Xem &lt;a href="bang-gia.html"&gt;bảng giá sửa chữa&lt;/a&gt; hoặc &lt;a href="dat-lich.html"&gt;đặt lịch trước&lt;/a&gt;.&lt;/p&gt;
&lt;p&gt;Nhắn Zalo cho thợ: &lt;a href="https://example.com/" target="_blank" rel="noopener noreferrer"&gt;mở Zalo của tiệm (tab mới)&lt;/a&gt;&lt;/p&gt;
&lt;/main&gt;
&lt;footer class="footer"&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/bang-gia.html (fixed)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Bảng giá sửa chữa — Tiệm xe đạp Hoà Lạc&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h1&gt;Bảng giá sửa chữa&lt;/h1&gt;
&lt;p&gt;Giá đã gồm công thợ, phụ tùng tính riêng. &lt;a href="index.html#dich-vu"&gt;Xem các dịch vụ&lt;/a&gt;&lt;/p&gt;
&lt;table&gt;
&lt;caption&gt;Giá một số dịch vụ sửa xe đạp&lt;/caption&gt;
&lt;thead&gt;
&lt;tr&gt;&lt;th scope="col"&gt;Dịch vụ&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá (đồng)&lt;/th&gt;&lt;/tr&gt;
&lt;/thead&gt;
&lt;tbody&gt;
&lt;tr&gt;&lt;td&gt;Vá lốp&lt;/td&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;20.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Thay sên&lt;/td&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;60.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;30.000&lt;/td&gt;&lt;/tr&gt;
&lt;/tbody&gt;
&lt;/table&gt;
&lt;img src="img/xe.svg" alt="Xe đạp thể thao trên giá sửa" width="320" height="200"&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/dat-lich.html (fixed)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Đặt lịch sửa xe — Tiệm xe đạp Hoà Lạc&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
&lt;form action="#" method="post"&gt;
&lt;div&gt;
&lt;label for="ten"&gt;Họ tên&lt;/label&gt;
&lt;input type="text" id="ten" name="ten" required&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="email"&gt;Email&lt;/label&gt;
&lt;input type="email" id="email" name="email" required&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="sdt"&gt;Số điện thoại&lt;/label&gt;
&lt;input type="tel" id="sdt" name="sdt"&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="loai-xe"&gt;Loại xe&lt;/label&gt;
&lt;select id="loai-xe" name="loai"&gt;
&lt;option&gt;Xe đạp thường&lt;/option&gt;
&lt;option&gt;Xe đạp thể thao&lt;/option&gt;
&lt;/select&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="ghichu"&gt;Ghi chú&lt;/label&gt;
&lt;textarea id="ghichu" name="ghichu"&gt;&lt;/textarea&gt;
&lt;/div&gt;
&lt;button type="submit" class="btn"&gt;Gửi yêu cầu&lt;/button&gt;
&lt;/form&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/css/style.css (fixed)</h4>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #333333; background: #ffffff; margin: 0; }
.header { background: #0b5cad; color: #ffffff; padding: 12px 16px; }
.nav a { color: #ffffff; margin-right: 12px; }
.btn { background: #0b5cad; color: #ffffff; padding: 8px 16px; border: 0; }
a:focus-visible, .btn:focus-visible { outline: 3px solid #f5a623; outline-offset: 2px; }
table { border-collapse: collapse; }
td, th { border: 1px solid #999999; padding: 6px 10px; }
.footer { background: #333333; color: #cccccc; padding: 12px; }</code></pre>
<p>Run the checker again on the fixed version:</p>
<pre><code class="language-bash">node kiem-lab.mjs tiem-xe</code></pre>
<div class="out">== Kiểm site: tiem-xe (3 trang HTML, 1 tệp CSS) ==
[A] Khung trang: 1.00/1.0
[B] Ngữ nghĩa và tiêu đề: 1.50/1.5
[C] Đường dẫn và liên kết: 1.50/1.5
[D] Ảnh: 1.00/1.0
[E] Bảng: 1.00/1.0
[F] Biểu mẫu: 1.00/1.0
[G] Hợp lệ, tương phản, focus: 1.00/1.0
Điểm tự động: 8.00 / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)</div>
<p>The files <code>img/logo.svg</code> and <code>img/xe.svg</code> stay unchanged. The automatic score is the full 8.00; the remaining 2 points you grade with DevTools (clean Network, <code>CSS1Compat</code> on all three pages, a ring visible with Tab) and your report.</p>
<h3>🚀 Extra challenges for strong learners</h3>
<ol><li><strong>Add a rule to the checker.</strong> For example rule H1: “a link that contains only an image must have a non-empty alt”. Follow the professional order: write the rule → watch it <em>fail</em> on a deliberately wrong page → fix the page → watch it pass.</li><li><strong>Add a skip link</strong> “Skip navigation” (the first link on the page pointing to <code>#noi-dung</code> on the <code>&lt;main&gt;</code>) and test it with Tab: the very first Tab press must land on it.</li><li><strong>Run the W3C Markup Validator</strong> on the three pages and compare with the checker: which mistakes does one catch that the other misses? Put the comparison table in BAO-CAO.md.</li><li><strong>Publish to GitHub Pages</strong> (lesson 1.8), first the unfixed version and then the fixed one, and compare the real internet page with the Live Server page.</li><li><strong>Add a fourth page</strong> <code>lien-he.html</code> with the right routine: run the checker after each step. Rule C5 forces you to add a link to the new page into the menu of all three old pages — a real pain of multi-page sites and the reason companies use shared templates/components.</li></ol>
<h3>🛠 Project Milestone 1: a multi-page HTML5 skeleton for your topic</h3>
<p>This milestone applies to the topic you registered in lesson 0.4. The table says what it means for each suggested topic; a self-chosen topic follows the same requirements — if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h3>✅ Required</h3>
<ol><li>Create a Git repository for your project, structured like the sample site: <code>index.html</code> + at least <strong>2 child pages</strong> (≥ 3 linked pages in total), folders <code>css/</code>, <code>img/</code>. Folder and file names lowercase, no accents.</li><li>Every page uses the standard frame: <code>&lt;!DOCTYPE html&gt;</code>, <code>lang="vi"</code>, <code>charset</code>, viewport, its own <code>&lt;title&gt;</code>, <code>&lt;header&gt;</code> + <code>&lt;nav&gt;</code> + <code>&lt;main&gt;</code> + <code>&lt;footer&gt;</code>, exactly one <code>&lt;h1&gt;</code>, headings stepping one level at a time.</li><li>The navigation menu is identical on every page and uses relative paths of the right depth (each page links to every other page).</li><li>At least 3 images with correct alt (decorative ones get empty alt), 1 proper table (caption, thead/tbody, th scope) and 1 proper form (label, type, name, required, submit button).</li><li>Run <code>node kiem-lab.mjs &lt;site-folder&gt;</code> → <strong>8.00 / 8.00</strong>; run the W3C Markup Validator on every page → <strong>no Error left</strong> (read any Warning and decide).</li><li>README.md contains: the topic name, a site map (list of pages and the links between them), a screenshot of the checker output, and 3 lessons you took from the lab.</li><li>Commit and tag the finished state moc-1.</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Mark the current page in the menu with <code>aria-current="page"</code> (an ARIA attribute telling screen readers “this is the page you are on”).</li><li>Add a skip link, and try tabbing through the whole site with only the keyboard while still submitting the form.</li><li>Make your own <code>404.html</code> page (GitHub Pages serves it when a visitor requests an address that does not exist), publish the site to GitHub Pages, open it at the real address and check Network.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody><tr><td>Personal portfolio</td><td>3 pages: about (index), projects (a skills table with a caption), contact (a form); portrait photo with correct alt</td></tr><tr><td>FPTU club page</td><td>About the club, weekly schedule (table), member registration (form); event photos with figure/figcaption</td></tr><tr><td>Café / bubble-tea shop</td><td>Shop story, menu (price table, one h2 per drink group), table reservation (form)</td></tr><tr><td>Tech product landing page</td><td>A feature page split into clear section/article, a version comparison table (th scope for rows and columns), a pre-order form</td></tr><tr><td>Travel and food blog</td><td>Each post is an article with a clean h1–h3 outline, a budget table, a newsletter form</td></tr><tr><td>Event / conference portal</td><td>Overview, schedule (table with colspan), speakers (figure + figcaption), attendee registration (form)</td></tr><tr><td>Self-chosen topic</td><td>Keep ≥ 3 linked pages and 1 table + 1 form; if the topic does not need a table/form, write in the README how you substitute</td></tr></tbody></table>
<h3>▶️ Minimal working example — sample topic “Bike Shop”</h3>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. The solution site of this lab is exactly milestone 1 of this topic: three pages, a shared menu, images with alt, a table, a form. The checker output below was run for REAL on that site (Node.js v26) and pasted unchanged.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>index.html</code> — home</div><div class="lz-nsub">Introduces the shop, bike photo, ways in to prices and booking.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>bang-gia.html</code> — prices</div><div class="lz-nsub">One proper table: caption, thead, tbody, th scope.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>dat-lich.html</code> — booking</div><div class="lz-nsub">A form with labels, email/tel types, required, a submit button.</div></div></div></div>
<pre><code class="language-bash">cd lab-1
node kiem-lab.mjs tiem-xe
git init
git add .
git commit -m "milestone 1: semantic multi-page skeleton"
git tag moc-1</code></pre>
<p>The command <code>node kiem-lab.mjs tiem-xe</code> gives the output shown in the solution section (<code>8.00 / 8.00</code>). For your own project replace <code>tiem-xe</code> with your site folder; the checker reads any site of a similar layout (the <code>.html</code> pages at the root, CSS inside <code>css/</code>).</p>
<h3>💡 Hints for the milestone — one layer at a time</h3>
<ul><li>Level 1: draw the site map on paper (how many pages, which page links to which) before you type any code.</li><li>Level 2: build ONE page that scores 8/8 as the mould, then copy the mould to the other pages and change only content + title + h1.</li><li>Level 3: run the checker after each new page; rule C5 will remind you to update the menu on every page.</li></ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The checker prints 8.00 / 8.00 for your site, and the W3C Markup Validator reports no Error on any page</li><li>DevTools → Network shows no 404 on any page; Tab walks through the page with a clear focus ring</li><li>The repo has the tag moc-1 and a README with all 4 parts</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone</li><li>a screenshot of the checker output 8.00 / 8.00 and one of Network with no red rows</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>
<p>To make this milestone feel even more like a real project with Git and repository structure: <a href="/courses/web-foundations/learn?lessonSlug=wf-moc-2">Project Milestone 2 of the Web Programming Foundations course</a>.</p>
<h3>What this lab trains for the PE (the 120-minute practical exam)</h3>
<p>The content of individual PE questions has not been verified, so this is the kind of work that is <strong>commonly seen / worth preparing</strong>, not a promise that “the exam always has it”. In a practical exam where you build a page in limited time, the mistakes that most often cost marks are all in this lab: <strong>a wrong image/CSS path, a forgotten viewport, a forgotten alt, a form without labels, a table without header cells, submitting the wrong file</strong>. The most valuable habit the lab builds: before handing in, run a “checker” (by hand or by machine) through exactly this list. More thorough preparation is in <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">lesson T.2</a> and the <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-final-exam-pe">PE — Practical exam</a> page; practise in the <a href="/exam?course=WED201c">WED201c exam room</a>.</p>
<h3>How teams work in production</h3>
<ul><li>When you receive someone else’s code, the first job is not to edit but to <strong>run the checking tools</strong> (an HTML/CSS linter, a link checker, Lighthouse) to get an objective list of problems, then split the fixes into small commits — exactly the “one commit per group” rhythm of the lab.</li><li>These checks usually sit in CI (a system that runs automatically when you push code): a pull request with mechanical errors such as a missing alt is blocked before a reviewer wastes time on it.</li><li>Human reviewers still check what machines cannot see: is the alt meaningful, do the headings form a real outline, try Tab on the keyboard — exactly “layer 3” in the three-layer diagram.</li></ul>
<h3>What interviewers ask</h3>
<ul><li><strong>“Why use <code>&lt;nav&gt;</code> instead of <code>&lt;div class="nav"&gt;</code>?”</strong> — Because a semantic tag tells browsers, search engines and screen readers what the region is (a screen-reader user can jump straight to navigation), while <code>&lt;div&gt;</code> carries no meaning.</li><li><strong>“The site works on your machine but loses its CSS on the server — usual causes?”</strong> — Wrong file-name case, an absolute disk path, a wrong <code>../</code> depth, a file not committed/pushed, or a site inside a sub-folder so paths starting with “/” are wrong.</li><li><strong>“Besides looking at it, how do you check HTML quality?”</strong> — The W3C validator for syntax, Lighthouse/axe for accessibility, a linter in CI, and manual keyboard walks plus DevTools Network.</li></ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Copy the fixed site to a scratch folder, then <strong>break three things</strong>: change <code>css/style.css</code> to <code>css/Style.css</code> in index.html; delete the <code>alt</code> attribute of the logo; insert <code>&lt;h4&gt;Giờ mở cửa&lt;/h4&gt;</code> right after the <code>&lt;h1&gt;</code>.</li><li><strong>Predict before you run</strong>: write down the three rule codes that will flip from ✓ to ✗ and the new automatic score.</li><li>Run the checker and compare with your prediction; for each ✗ line say which Chapter 1 lesson teaches it.</li></ol><p><strong>Done when:</strong> you predicted all three codes (<code>B4</code>, <code>C1</code>, <code>D1</code>) <em>before</em> running, and your output shows exactly those three ✗ lines.</p></div>
<p>The result I ran for real with exactly the three changes above (only the ✗ lines, group titles and the last line are kept):</p>
<div class="out">[A] Khung trang: 1.00/1.0
[B] Ngữ nghĩa và tiêu đề: 1.13/1.5
  ✗ B4 tiêu đề không nhảy cấp
      - index.html: nhảy cấp h1 → h4
[C] Đường dẫn và liên kết: 1.20/1.5
  ✗ C1 mọi href/src nội bộ trỏ tới tệp CÓ THẬT (đúng hoa/thường)
      - index.html: &lt;link&gt; "css/Style.css" không có tệp (tên thật là "style.css")
[D] Ảnh: 0.67/1.0
  ✗ D1 mọi &lt;img&gt; có alt
      - index.html: &lt;img src="img/logo.svg"&gt; thiếu alt
[E] Bảng: 1.00/1.0
[F] Biểu mẫu: 1.00/1.0
[G] Hợp lệ, tương phản, focus: 1.00/1.0
Điểm tự động: 6.99 / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)</div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Lab</span><span class="v">An exercise where you work by hand on your machine, with a brief and a grading rule, not just reading.</span></div><div class="kv"><span class="k">Milestone</span><span class="v">A checkpoint with a deliverable inside the course-long project; milestone 1 is the HTML5 skeleton.</span></div><div class="kv"><span class="k">Rubric</span><span class="v">A table of criteria, maximum points and pass conditions — known in advance so you can aim at it.</span></div><div class="kv"><span class="k">Linter</span><span class="v">A tool that reads code without running it to report errors and bad habits — kiem-lab.mjs is a small one.</span></div><div class="kv"><span class="k">Case-sensitive</span><span class="v">Style.css and style.css are two different names; Linux servers tell them apart, Windows/macOS by default do not.</span></div><div class="kv"><span class="k">Quirks Mode</span><span class="v">The mode a browser enters without a doctype, rendering in old-fashioned ways; document.compatMode = "BackCompat".</span></div><div class="kv"><span class="k">Sitemap</span><span class="v">The list of the site’s pages and the links between them — drawn before coding.</span></div><div class="kv"><span class="k">CI (continuous integration)</span><span class="v">A system that automatically runs checks whenever code is pushed to the repository.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Chapter 1 packs into seven groups of mistakes A–G: page frame, semantics, paths, images, table, form, validity/contrast/focus.</li><li>Fix systematically: run the checker, pick one group, fix, rerun, commit — the score must rise after each step.</li><li>“Works on my machine” is not enough: case and path depth only fail on a Linux server; the Network tab and the checker catch them early.</li><li>A machine checker only tests what can be counted; the meaning of alt, the heading outline and the keyboard experience must be checked by a person with DevTools.</li><li>Project Milestone 1: ≥ 3 linked pages, the standard frame, one table, one form, checker 8.00 and no Error in the W3C Validator.</li><li>After the lab, take the <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-10-quiz">lesson 1.10 — Chapter 1 quiz</a> to lock in the chapter.</li></ul>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5</span><span class="lc-sub">MOOC 1 of the specialization: where you earn the certificate needed to sit the exam.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Debugging_HTML" target="_blank" rel="noopener"><span class="lc-ico">🛠</span><span class="lc-body"><span class="lc-title">MDN — Debugging HTML</span><span class="lc-sub">How to read HTML errors and let the browser/validator point at the mistake.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility" target="_blank" rel="noopener"><span class="lc-ico">♿</span><span class="lc-body"><span class="lc-title">MDN — Accessibility</span><span class="lc-sub">Revise the accessibility mistakes (alt, label, focus, contrast) used in the lab.</span></span></a>
<a class="link-card" href="https://pages.github.com/" target="_blank" rel="noopener"><span class="lc-ico">🚀</span><span class="lc-body"><span class="lc-title">GitHub Pages</span><span class="lc-sub">Where to publish the site for free for the extra challenge and the Project Milestone.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 1 · Bài 1.9 · 🧪 Lab + 🛠 Mốc dự án 1 · MOOC 1 – Module 1–3 (buổi 1–3, CLO1)</span>
<h2>Lab chương 1: cứu một website nhiều trang bị hỏng, rồi dựng khung HTML5 vững chắc cho dự án của bạn</h2>
<p class="lead">Bạn nhận một site nhiều trang do người khác viết, đầy đủ các lỗi của chương 1: thiếu doctype, sai đường dẫn, ảnh không alt, bảng và biểu mẫu cẩu thả. Làm xong bạn tự tìm ra và sửa từng lỗi bằng DevTools cùng một bộ chấm tự động, rồi dùng đúng quy trình đó cho site của dự án xuyên suốt.</p>
<p>Phần này ứng với <strong>MOOC 1 – Module 1, 2 và 3 (buổi 1–3 trên FLM, CLO1)</strong> của chuyên đề Coursera “Web Design for Everybody”: từ cách web chạy, cây DOM, phần tử HTML5, ảnh–liên kết–bảng, cho tới trợ năng (accessibility), kiểm chuẩn (validate) và đưa mã lên mạng. Lab không dạy kiến thức mới — nó bắt bạn <strong>dùng</strong> những gì <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">1.6</a>, <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">1.7</a> và <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a> đã dạy. Chỗ nào quên, bấm quay lại bài đó; đừng đọc lại cả chương.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng site hỏng</span><span class="lz-d">Gõ lại 6 tệp khởi đầu và bộ chấm trên máy bạn.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy bộ chấm</span><span class="lz-d">Đọc danh sách ✗: mỗi dòng nói tệp nào, lỗi gì.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa từng nhóm</span><span class="lz-d">Sửa một nhóm A→G, chạy lại, thấy điểm tăng.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Soi bằng DevTools</span><span class="lz-d">Network, Console, Elements, phím Tab — những gì máy chấm không thấy.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Báo cáo + áp vào dự án</span><span class="lz-d">Viết BAO-CAO.md, rồi làm Mốc dự án 1.</span></div></div>
<h3>Bối cảnh và đề bài: nhận lại một site của người khác</h3>
<p><strong>Tình huống (giả định, nhưng rất giống kỳ OJT).</strong> “Tiệm xe đạp Hoà Lạc” là một tiệm tưởng tượng gần ký túc xá. Một anh khoá trên đã dựng cho tiệm một site 3 trang rồi chuyển việc. Trên máy anh ấy thì “chạy ngon”; nhưng khi đưa lên máy chủ thật, trang mất CSS, mất logo, người dùng đọc màn hình không đặt lịch nổi, và trên điện thoại chữ bé xíu. Người ta giao cho <strong>bạn</strong> sửa. Đi làm thật, bạn nhận mã của người khác nhiều hơn là viết mã mới từ đầu — vì thế kỹ năng “đọc lỗi, sửa có hệ thống” đáng giá hơn kỹ năng “gõ nhanh”.</p>
<p><strong>Đề bài:</strong> dựng lại site hỏng, chạy bộ chấm, sửa cho tới khi bộ chấm đạt 8/8 điểm tự động, soi thêm bằng DevTools cho 2 điểm còn lại, và viết một báo cáo ngắn. Sau đó bạn làm <strong>Mốc dự án 1</strong> trên đề tài đã đăng ký ở bài 0.4.</p>
<h3>Bản đồ: bảy nhóm lỗi — mỗi nhóm là một bài của chương 1</h3>
<p>Bộ chấm chia lỗi thành 7 nhóm A–G. Bảng này nói lỗi nằm ở đâu và bài nào dạy cách tránh.</p>
<table><thead><tr><th>Nhóm</th><th>Lỗi gài trong site</th><th>Học ở đâu</th></tr></thead><tbody><tr><td>A</td><td>Thiếu doctype, lang, charset, viewport; ba trang trùng <code>&lt;title&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-5-web-chay-the-nao">bài 1.5</a></td></tr><tr><td>B</td><td><code>&lt;div class="header"&gt;</code> thay cho <code>&lt;header&gt;</code>; hai <code>&lt;h1&gt;</code>; <code>&lt;h1&gt;</code> nhảy thẳng <code>&lt;h4&gt;</code>; trang không có <code>&lt;h1&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a></td></tr><tr><td>C</td><td>Sai hoa/thường (<code>Style.css</code>), sai đuôi (<code>.htm</code>), sai độ sâu (<code>../css/</code>), neo #id không có, chữ liên kết “tại đây”, thiếu <code>rel="noopener"</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a></td></tr><tr><td>D</td><td>Ảnh thiếu alt, alt chỉ là tên tệp, thiếu width/height</td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a> + <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td></tr><tr><td>E</td><td>Bảng không <code>&lt;caption&gt;</code>, không <code>&lt;thead&gt;</code>/<code>&lt;tbody&gt;</code>, tiêu đề cột là <code>&lt;td&gt;&lt;b&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-7-anh-lien-ket-bang">bài 1.7</a></td></tr><tr><td>F</td><td>Ô nhập không label, <code>for</code> lệch <code>id</code>, email để <code>type="text"</code>, thiếu <code>name</code>, “nút gửi” là thẻ <code>&lt;a&gt;</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-html-form">bài 1.3</a> + <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td></tr><tr><td>G</td><td><code>&lt;div&gt;</code> nằm trong <code>&lt;p&gt;</code>, thiếu <code>&lt;/div&gt;</code>, chữ xám #999 trên nền trắng, <code>outline: none</code></td><td><a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-6-dom-ngu-nghia">bài 1.6</a> + <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-8-tro-nang-xuat-ban">1.8</a></td></tr></tbody></table>
<p>Muốn ôn phần form và HTML ngữ nghĩa theo cách khác: phần nền này bạn đã học ở khoá Nền tảng Lập trình Web, <a href="/courses/web-foundations/learn?lessonSlug=wf-2-3-semantic-html">bài 2.3</a> và <a href="/courses/web-foundations/learn?lessonSlug=wf-2-4-forms">bài 2.4</a>; ở đây mình đi theo đúng dạng việc thật và dạng đề thi.</p>
<h3>Bước 0 — Chuẩn bị thư mục và công cụ</h3>
<p>Tạo thư mục <code>lab-1</code>, mở bằng VS Code (File → Open Folder). Bên trong đặt đúng cấu trúc sau. Tên thư mục và tệp viết <strong>chữ thường</strong>, không dấu, không khoảng trắng — tuyệt đối không “sửa cho đẹp” vì lỗi hoa/thường nằm ở phần mã, không phải ở tên tệp. Bạn cần Node.js (gõ <code>node -v</code> trong terminal phải ra số phiên bản) và tiện ích Live Server của VS Code (đã dùng ở bài 1.5).</p>
<pre><code class="language-text">lab-1/
├── kiem-lab.mjs
└── tiem-xe/
    ├── index.html
    ├── bang-gia.html
    ├── dat-lich.html
    ├── css/
    │   └── style.css
    └── img/
        ├── logo.svg
        └── xe.svg</code></pre>
<h3>Mã khởi đầu: site “Tiệm xe đạp” đang hỏng</h3>
<p class="note-ct">Sáu tệp dưới đây đã được chạy thật qua bộ chấm ở dưới; output trong bài là output của chính các tệp này. Hãy gõ y nguyên — kể cả chỗ trông sai, vì đó là các lỗi gài sẵn. Nếu bạn “sửa nhầm” khi gõ, điểm khởi đầu của bạn sẽ khác con số trong bài.</p>
<h4>tiem-xe/index.html</h4>
<pre><code class="language-html">&lt;html&gt;
&lt;head&gt;
&lt;title&gt;Tiệm xe đạp&lt;/title&gt;
&lt;link rel="stylesheet" href="css/Style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;div class="header"&gt;
&lt;img src="img/Logo.svg" width="48" height="48"&gt;
&lt;div class="nav"&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.htm"&gt;Đặt lịch&lt;/a&gt;
&lt;/div&gt;
&lt;/div&gt;
&lt;div class="main"&gt;
&lt;h1&gt;Tiệm xe đạp Hoà Lạc&lt;/h1&gt;
&lt;h1&gt;Sửa nhanh, giá sinh viên&lt;/h1&gt;
&lt;p&gt;Bơm vá, thay sên, chỉnh phanh. Cách cổng ký túc xá năm phút đi bộ.
&lt;div class="hero"&gt;&lt;img src="img/xe.svg"&gt;&lt;/div&gt;
&lt;/p&gt;
&lt;h4&gt;Dịch vụ nổi bật&lt;/h4&gt;
&lt;p&gt;Xem bảng giá &lt;a href="bang-gia.html"&gt;tại đây&lt;/a&gt;.&lt;/p&gt;
&lt;p&gt;Nhắn Zalo cho thợ: &lt;a href="https://example.com/" target="_blank"&gt;click here&lt;/a&gt;&lt;/p&gt;
&lt;/div&gt;
&lt;div class="footer"&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/div&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/bang-gia.html</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Tiệm xe đạp&lt;/title&gt;
&lt;link rel="stylesheet" href="../css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h2&gt;Bảng giá sửa chữa&lt;/h2&gt;
&lt;p&gt;Giá đã gồm công thợ, phụ tùng tính riêng. &lt;a href="index.html#dich-vu"&gt;Xem dịch vụ&lt;/a&gt;&lt;/p&gt;
&lt;table&gt;
&lt;tr&gt;&lt;td&gt;&lt;b&gt;Dịch vụ&lt;/b&gt;&lt;/td&gt;&lt;td&gt;&lt;b&gt;Thời gian&lt;/b&gt;&lt;/td&gt;&lt;td&gt;&lt;b&gt;Giá (đồng)&lt;/b&gt;&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Vá lốp&lt;/td&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;20.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Thay sên&lt;/td&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;60.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;30.000&lt;/td&gt;&lt;/tr&gt;
&lt;/table&gt;
&lt;img src="img/xe.svg" alt="img_xe.svg" width="320" height="200"&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/dat-lich.html</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Tiệm xe đạp&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
&lt;form action="#" method="post"&gt;
&lt;div&gt;
&lt;input type="text" name="ten" placeholder="Họ tên"&gt;
&lt;input type="text" name="email" placeholder="Email"&gt;
&lt;input type="text" placeholder="Số điện thoại"&gt;
&lt;label for="loai"&gt;Loại xe&lt;/label&gt;
&lt;select id="loai-xe" name="loai"&gt;
&lt;option&gt;Xe đạp thường&lt;/option&gt;
&lt;option&gt;Xe đạp thể thao&lt;/option&gt;
&lt;/select&gt;
&lt;textarea name="ghichu" placeholder="Ghi chú"&gt;&lt;/textarea&gt;
&lt;a class="btn" href="#"&gt;Gửi&lt;/a&gt;
&lt;/form&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/css/style.css</h4>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #999999; background: #ffffff; margin: 0; }
.header { background: #0b5cad; color: #ffffff; padding: 12px 16px; }
.nav a { color: #ffffff; margin-right: 12px; }
.btn { background: #f5a623; color: #ffffff; padding: 8px 16px; }
a:focus { outline: none; }
table { border-collapse: collapse; }
td, th { border: 1px solid #999999; padding: 6px 10px; }
.footer { background: #333333; color: #cccccc; padding: 12px; }</code></pre>
<h4>tiem-xe/img/logo.svg</h4>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"&gt;&lt;circle cx="24" cy="24" r="22" fill="#0b5cad"/&gt;&lt;circle cx="24" cy="24" r="8" fill="#ffffff"/&gt;&lt;/svg&gt;</code></pre>
<h4>tiem-xe/img/xe.svg</h4>
<pre><code class="language-html">&lt;svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"&gt;&lt;rect width="320" height="200" fill="#eaf2fb"/&gt;&lt;circle cx="90" cy="130" r="40" fill="none" stroke="#0b5cad" stroke-width="6"/&gt;&lt;circle cx="230" cy="130" r="40" fill="none" stroke="#0b5cad" stroke-width="6"/&gt;&lt;path d="M90 130 L140 70 L210 70 L230 130 M140 70 L170 130 L90 130" fill="none" stroke="#333333" stroke-width="6"/&gt;&lt;/svg&gt;</code></pre>
<p>Hai tệp .svg là ảnh vẽ bằng chữ (vector) nên bạn chỉ cần gõ, không cần tải ảnh nào. Mở thử <code>index.html</code> bằng Live Server: bạn sẽ thấy một trang trông “gần như ổn” — đó chính là cái bẫy của site hỏng.</p>
<h3>Bộ chấm tự động kiem-lab.mjs: một “giám khảo” đọc mã giúp bạn</h3>
<p>Đây là một chương trình Node.js nhỏ (không cài gói nào). Nó đọc mọi tệp <code>.html</code> và <code>.css</code> trong thư mục site, áp <strong>29 luật</strong> chia thành 7 nhóm, rồi in ✓ hoặc ✗ cho từng luật kèm tệp và chỗ sai. Ý tưởng cần nhớ: <strong>một luật = một hàm nhận cả site và trả về danh sách lỗi; danh sách rỗng nghĩa là đạt</strong>. Công ty gọi kiểu công cụ này là <em>linter</em> (bộ kiểm tĩnh: đọc mã mà không chạy nó). Bạn không cần hiểu từng dòng regex; chỉ cần đọc phần bảng <code>NHOM</code> để biết mỗi mã luật kiểm gì.</p>
<p>Lưu mã sau thành <code>lab-1/kiem-lab.mjs</code> (cùng cấp với thư mục <code>tiem-xe</code>).</p>
<pre><code class="language-javascript">// kiem-lab.mjs — bộ chấm tự động cho Lab chương 1 (không cần cài gói nào).
// Chạy: node kiem-lab.mjs tiem-xe     (tiem-xe = thư mục site của bạn)
// Đây là bộ chấm NHỎ đọc HTML bằng biểu thức chính quy; không thay được W3C Validator hay Lighthouse.
import fs from 'node:fs';
import path from 'node:path';

const VOID = new Set(['meta', 'link', 'img', 'input', 'br', 'hr', 'source', 'track', 'col', 'area', 'base', 'wbr']);
const CHI_DONG = new Set(['div', 'section', 'article', 'aside', 'header', 'footer', 'nav', 'main', 'form', 'table', 'ul', 'ol', 'select', 'a', 'span', 'head', 'body', 'html']);
const KHOI = new Set(['div', 'ul', 'ol', 'table', 'form', 'section', 'article', 'header', 'footer', 'nav', 'main', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p']);

function docThuoc(chuoi) {
  const kq = {};
  for (const m of chuoi.matchAll(/([a-zA-Z_:][-&#92;w:.]*)(?:&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s"'&gt;]+)))?/g)) kq[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return kq;
}

function phanTich(html) {
  const the = [];
  for (const m of html.matchAll(/&lt;!--[&#92;s&#92;S]*?--&gt;|&lt;(&#92;/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'"&gt;])*)&gt;/g)) {
    if (!m[2]) continue;
    the.push({ ten: m[2].toLowerCase(), dong: m[1] === '/', a: docThuoc(m[3]), vt: m.index });
  }
  return the;
}

function tonTai(goc, rel) {
  let cur = goc;
  for (const doan of rel.split('/')) {
    if (!doan || doan === '.') continue;
    if (doan === '..') { cur = path.dirname(cur); continue; }
    let ten = [];
    try { ten = fs.readdirSync(cur); } catch { return { ok: false }; }
    if (ten.includes(doan)) { cur = path.join(cur, doan); continue; }
    const gan = ten.find((t) =&gt; t.toLowerCase() === doan.toLowerCase());
    return { ok: false, goiY: gan ? &#96;tên thật là "&#36;{gan}"&#96; : null };
  }
  return { ok: true };
}

function doSang(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) =&gt; c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) =&gt; parseInt(h.slice(i, i + 2), 16) / 255).map((s) =&gt; (s &lt;= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function tiLe(a, b) {
  const [hi, lo] = [doSang(a), doSang(b)].sort((x, y) =&gt; y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function docSite(goc) {
  const trang = [];
  for (const e of fs.readdirSync(goc, { withFileTypes: true }).sort((a, b) =&gt; a.name.localeCompare(b.name))) {
    if (e.isFile() &amp;&amp; e.name.endsWith('.html')) {
      const html = fs.readFileSync(path.join(goc, e.name), 'utf8');
      trang.push({ ten: e.name, html, the: phanTich(html) });
    }
  }
  const css = [];
  const thuMucCss = path.join(goc, 'css');
  if (fs.existsSync(thuMucCss)) for (const t of fs.readdirSync(thuMucCss)) if (t.endsWith('.css')) css.push({ ten: 'css/' + t, noi: fs.readFileSync(path.join(thuMucCss, t), 'utf8') });
  return { goc, trang, css };
}

const mo = (p, ten) =&gt; p.the.filter((t) =&gt; t.ten === ten &amp;&amp; !t.dong);
const moiTrang = (site, f) =&gt; site.trang.flatMap((p) =&gt; f(p).map((s) =&gt; &#96;&#36;{p.ten}: &#36;{s}&#96;));

const NHOM = [
  { ma: 'A', ten: 'Khung trang', diem: 1.0, luat: [
    ['A1', 'có &lt;!DOCTYPE html&gt; ở dòng đầu', (s) =&gt; moiTrang(s, (p) =&gt; (/^&#92;s*&lt;!doctype html&gt;/i.test(p.html) ? [] : ['thiếu &lt;!DOCTYPE html&gt;']))],
    ['A2', 'thẻ &lt;html&gt; có lang', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'html')[0]?.a.lang ? [] : ['&lt;html&gt; thiếu lang']))],
    ['A3', 'có &lt;meta charset="utf-8"&gt;', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'meta').some((t) =&gt; /utf-?8/i.test(t.a.charset ?? '')) ? [] : ['thiếu &lt;meta charset="utf-8"&gt;']))],
    ['A4', 'có meta viewport', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'meta').some((t) =&gt; t.a.name === 'viewport') ? [] : ['thiếu meta viewport']))],
    ['A5', 'mỗi trang một &lt;title&gt; riêng, không rỗng', (s) =&gt; {
      const loi = [], thay = {};
      for (const p of s.trang) {
        const m = p.html.match(/&lt;title&gt;([&#92;s&#92;S]*?)&lt;&#92;/title&gt;/i), t = m ? m[1].trim() : '';
        if (!t) loi.push(&#96;&#36;{p.ten}: thiếu &lt;title&gt;&#96;);
        else (thay[t] ??= []).push(p.ten);
      }
      for (const [t, ds] of Object.entries(thay)) if (ds.length &gt; 1) loi.push(&#96;&#36;{ds.join(', ')}: trùng &lt;title&gt; "&#36;{t}"&#96;);
      return loi;
    }],
  ] },
  { ma: 'B', ten: 'Ngữ nghĩa và tiêu đề', diem: 1.5, luat: [
    ['B1', 'có đủ header, nav, main, footer', (s) =&gt; moiTrang(s, (p) =&gt; ['header', 'nav', 'main', 'footer'].filter((t) =&gt; mo(p, t).length === 0).map((t) =&gt; &#96;thiếu &lt;&#36;{t}&gt;&#96;))],
    ['B2', 'không dùng &lt;div&gt; mang tên vùng thay cho thẻ ngữ nghĩa', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'div').filter((t) =&gt; /^(header|nav|main|footer|menu)$/i.test(t.a.class ?? '') || /^(header|nav|main|footer|menu)$/i.test(t.a.id ?? '')).map((t) =&gt; &#96;&lt;div class="&#36;{t.a.class ?? t.a.id}"&gt; nên là thẻ ngữ nghĩa&#96;))],
    ['B3', 'đúng một &lt;h1&gt; mỗi trang', (s) =&gt; moiTrang(s, (p) =&gt; { const n = mo(p, 'h1').length; return n === 1 ? [] : [&#96;có &#36;{n} thẻ &lt;h1&gt;&#96;]; })],
    ['B4', 'tiêu đề không nhảy cấp', (s) =&gt; moiTrang(s, (p) =&gt; {
      const cap = p.the.filter((t) =&gt; /^h[1-6]$/.test(t.ten) &amp;&amp; !t.dong).map((t) =&gt; Number(t.ten[1])), loi = [];
      for (let i = 1; i &lt; cap.length; i++) if (cap[i] &gt; cap[i - 1] + 1) loi.push(&#96;nhảy cấp h&#36;{cap[i - 1]} → h&#36;{cap[i]}&#96;);
      if (cap.length &amp;&amp; cap[0] !== 1) loi.push(&#96;tiêu đề đầu tiên là h&#36;{cap[0]}, không phải h1&#96;);
      return loi;
    })],
  ] },
  { ma: 'C', ten: 'Đường dẫn và liên kết', diem: 1.5, luat: [
    ['C1', 'mọi href/src nội bộ trỏ tới tệp CÓ THẬT (đúng hoa/thường)', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [];
      for (const t of p.the) {
        if (t.dong) continue;
        const url = (t.ten === 'a' || t.ten === 'link') ? t.a.href : (['img', 'script', 'source', 'track'].includes(t.ten) ? t.a.src : undefined);
        if (url === undefined || /^(https?:|mailto:|tel:|#|&#92;/&#92;/)/i.test(url)) continue;
        const duong = url.split('#')[0].split('?')[0];
        if (!duong) continue;
        const rel = duong.startsWith('/') ? duong.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(p.ten), duong));
        const r = tonTai(s.goc, rel);
        if (!r.ok) loi.push(&#96;&lt;&#36;{t.ten}&gt; "&#36;{url}" không có tệp&#36;{r.goiY ? &#96; (&#36;{r.goiY})&#96; : ''}&#96;);
      }
      return loi;
    })],
    ['C2', 'neo #id trỏ tới id có thật', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [];
      for (const t of p.the) {
        if (t.dong || t.ten !== 'a' || !t.a.href || !t.a.href.includes('#') || /^(https?:|mailto:|tel:)/i.test(t.a.href)) continue;
        const [duong, id] = t.a.href.split('#');
        const dich = duong ? s.trang.find((q) =&gt; q.ten === path.posix.normalize(path.posix.join(path.posix.dirname(p.ten), duong))) : p;
        if (id &amp;&amp; dich &amp;&amp; !dich.the.some((x) =&gt; x.a.id === id)) loi.push(&#96;"&#36;{t.a.href}" — &#36;{dich.ten} không có id="&#36;{id}"&#96;);
      }
      return loi;
    })],
    ['C3', 'chữ liên kết có nghĩa khi đứng một mình', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [];
      for (const m of p.html.matchAll(/&lt;a&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/a&gt;/gi)) {
        const chu = m[1].replace(/&lt;[^&gt;]+&gt;/g, '').trim().toLowerCase();
        if (['tại đây', 'click here', 'here', 'xem thêm', 'vào đây', 'bấm vào đây'].includes(chu)) loi.push(&#96;chữ liên kết "&#36;{chu}" vô nghĩa khi đứng một mình&#96;);
      }
      return loi;
    })],
    ['C4', 'target="_blank" luôn kèm rel="noopener"', (s) =&gt; moiTrang(s, (p) =&gt; p.the.filter((t) =&gt; t.ten === 'a' &amp;&amp; !t.dong &amp;&amp; t.a.target === '_blank' &amp;&amp; !/noopener/i.test(t.a.rel ?? '')).map((t) =&gt; &#96;"&#36;{t.a.href}" mở tab mới mà thiếu rel="noopener"&#96;))],
    ['C5', 'mọi trang đều có liên kết tới mọi trang khác', (s) =&gt; moiTrang(s, (p) =&gt; {
      const dich = new Set(p.the.filter((t) =&gt; t.ten === 'a' &amp;&amp; !t.dong &amp;&amp; t.a.href).map((t) =&gt; path.posix.normalize(t.a.href.split('#')[0].split('?')[0] || p.ten)));
      return s.trang.filter((q) =&gt; q.ten !== p.ten &amp;&amp; !dich.has(q.ten)).map((q) =&gt; &#96;không có liên kết tới &#36;{q.ten}&#96;);
    })],
  ] },
  { ma: 'D', ten: 'Ảnh', diem: 1.0, luat: [
    ['D1', 'mọi &lt;img&gt; có alt', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'img').filter((t) =&gt; t.a.alt === undefined).map((t) =&gt; &#96;&lt;img src="&#36;{t.a.src}"&gt; thiếu alt&#96;))],
    ['D2', 'mọi &lt;img&gt; có width và height', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'img').filter((t) =&gt; !t.a.width || !t.a.height).map((t) =&gt; &#96;&lt;img src="&#36;{t.a.src}"&gt; thiếu width/height&#96;))],
    ['D3', 'alt mô tả được, không phải tên tệp', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'img').filter((t) =&gt; t.a.alt &amp;&amp; (/&#92;.(jpe?g|png|svg|webp|gif)$/i.test(t.a.alt) || /^(img|image|hinh|anh|photo)[-_ ]?&#92;d*$/i.test(t.a.alt.trim()))).map((t) =&gt; &#96;alt="&#36;{t.a.alt}" chỉ là tên tệp&#96;))],
  ] },
  { ma: 'E', ten: 'Bảng', diem: 1.0, luat: [
    ['E1', 'mỗi &lt;table&gt; có &lt;caption&gt;', (s) =&gt; moiTrang(s, (p) =&gt; p.html.split(/&lt;table&#92;b/i).slice(1).filter((x) =&gt; !/&lt;caption/i.test(x.split(/&lt;&#92;/table&gt;/i)[0])).map(() =&gt; '&lt;table&gt; thiếu &lt;caption&gt;'))],
    ['E2', 'mọi &lt;th&gt; có scope', (s) =&gt; moiTrang(s, (p) =&gt; p.the.filter((t) =&gt; t.ten === 'th' &amp;&amp; !t.dong &amp;&amp; !t.a.scope).map(() =&gt; '&lt;th&gt; thiếu scope'))],
    ['E3', 'có &lt;thead&gt; và &lt;tbody&gt;', (s) =&gt; moiTrang(s, (p) =&gt; (mo(p, 'table').length &amp;&amp; !(mo(p, 'thead').length &amp;&amp; mo(p, 'tbody').length) ? ['bảng thiếu &lt;thead&gt;/&lt;tbody&gt;'] : []))],
  ] },
  { ma: 'F', ten: 'Biểu mẫu', diem: 1.0, luat: [
    ['F1', 'mỗi ô nhập có &lt;label for&gt; khớp id', (s) =&gt; moiTrang(s, (p) =&gt; {
      const nhan = new Set(mo(p, 'label').map((t) =&gt; t.a.for).filter(Boolean));
      return p.the.filter((t) =&gt; !t.dong &amp;&amp; ['input', 'select', 'textarea'].includes(t.ten) &amp;&amp; !['hidden', 'submit', 'button'].includes(t.a.type)).filter((t) =&gt; !(t.a.id &amp;&amp; nhan.has(t.a.id))).map((t) =&gt; &#96;&lt;&#36;{t.ten}&#36;{t.a.name ? &#96; name="&#36;{t.a.name}"&#96; : ''}&gt; chưa có label khớp id&#96;);
    })],
    ['F2', 'email dùng type="email", điện thoại dùng type="tel"', (s) =&gt; moiTrang(s, (p) =&gt; mo(p, 'input').filter((t) =&gt; (/mail/i.test(t.a.name ?? '') &amp;&amp; t.a.type !== 'email') || (/(sdt|tel|phone|dien)/i.test(t.a.name ?? '') &amp;&amp; t.a.type !== 'tel')).map((t) =&gt; &#96;name="&#36;{t.a.name}" đang là type="&#36;{t.a.type ?? 'text'}"&#96;))],
    ['F3', 'mọi ô nhập có name', (s) =&gt; moiTrang(s, (p) =&gt; p.the.filter((t) =&gt; !t.dong &amp;&amp; ['input', 'select', 'textarea'].includes(t.ten) &amp;&amp; !['submit', 'button'].includes(t.a.type) &amp;&amp; !t.a.name).map((t) =&gt; &#96;&lt;&#36;{t.ten}&gt; thiếu name&#96;))],
    ['F4', 'form có nút gửi thật và ít nhất một ô required', (s) =&gt; moiTrang(s, (p) =&gt; {
      if (!mo(p, 'form').length) return [];
      const loi = [];
      const guiDuoc = mo(p, 'button').some((t) =&gt; (t.a.type ?? 'submit') === 'submit') || mo(p, 'input').some((t) =&gt; t.a.type === 'submit');
      if (!guiDuoc) loi.push('form chưa có nút gửi (button type="submit")');
      if (!p.the.some((t) =&gt; !t.dong &amp;&amp; t.a.required !== undefined)) loi.push('chưa có ô nào required');
      return loi;
    })],
  ] },
  { ma: 'G', ten: 'Hợp lệ, tương phản, focus', diem: 1.0, luat: [
    ['G1', 'không lồng khối vào &lt;p&gt;', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [], ngan = [];
      for (const t of p.the) {
        if (VOID.has(t.ten)) continue;
        if (!t.dong) {
          if (KHOI.has(t.ten) &amp;&amp; ngan.at(-1) === 'p') loi.push(&#96;&lt;&#36;{t.ten}&gt; nằm trong &lt;p&gt;&#96;);
          ngan.push(t.ten);
        } else {
          const i = ngan.lastIndexOf(t.ten);
          if (i &gt;= 0) ngan.length = i;
        }
      }
      return loi;
    })],
    ['G2', 'thẻ đóng đủ và đúng thứ tự', (s) =&gt; moiTrang(s, (p) =&gt; {
      const loi = [], ngan = [];
      for (const t of p.the) {
        if (VOID.has(t.ten) || !CHI_DONG.has(t.ten)) continue;
        if (!t.dong) { ngan.push(t.ten); continue; }
        if (ngan.at(-1) === t.ten) ngan.pop();
        else if (ngan.includes(t.ten)) { loi.push(&#96;&lt;/&#36;{t.ten}&gt; đóng khi &lt;&#36;{ngan.at(-1)}&gt; còn mở&#96;); while (ngan.at(-1) !== t.ten) ngan.pop(); ngan.pop(); }
        else loi.push(&#96;&lt;/&#36;{t.ten}&gt; thừa, không có thẻ mở&#96;);
      }
      for (const t of ngan) loi.push(&#96;&lt;&#36;{t}&gt; không được đóng&#96;);
      return loi;
    })],
    ['G3', 'id không trùng trong một trang', (s) =&gt; moiTrang(s, (p) =&gt; {
      const dem = {};
      for (const t of p.the) if (!t.dong &amp;&amp; t.a.id) dem[t.a.id] = (dem[t.a.id] ?? 0) + 1;
      return Object.entries(dem).filter(([, n]) =&gt; n &gt; 1).map(([id, n]) =&gt; &#96;id="&#36;{id}" xuất hiện &#36;{n} lần&#96;);
    })],
    ['G4', 'chữ và nền trong CSS đạt tương phản 4,5:1', (s) =&gt; s.css.flatMap((c) =&gt; {
      const loi = [];
      for (const m of c.noi.matchAll(/([^{}]+)&#92;{([^{}]*)&#92;}/g)) {
        const mauChu = m[2].match(/(?&lt;![-&#92;w])color&#92;s*:&#92;s*(#[0-9a-f]{3,6})&#92;b/i)?.[1];
        const mauNen = m[2].match(/background(?:-color)?&#92;s*:&#92;s*(#[0-9a-f]{3,6})&#92;b/i)?.[1] ?? (m[1].trim() === 'body' ? '#ffffff' : undefined);
        if (!mauChu || !mauNen) continue;
        const t = tiLe(mauChu, mauNen);
        if (t &lt; 4.5) loi.push(&#96;&#36;{c.ten}: "&#36;{m[1].trim()}" chữ &#36;{mauChu} trên &#36;{mauNen} = &#36;{(Math.floor(t * 100) / 100).toFixed(2)}:1&#96;);
      }
      return loi;
    })],
    ['G5', 'không xoá viền focus mà không thay thế', (s) =&gt; s.css.flatMap((c) =&gt; (/outline&#92;s*:&#92;s*(none|0)&#92;b/i.test(c.noi) &amp;&amp; !/:focus(-visible)?&#92;s*&#92;{[^}]*outline&#92;s*:&#92;s*[^;}]*&#92;d/i.test(c.noi) ? [&#96;&#36;{c.ten}: có outline:none mà không có viền focus thay thế&#96;] : []))],
  ] },
];

const arg = process.argv[2];
if (!arg) { console.log('Cách dùng: node kiem-lab.mjs &lt;thu-muc-site&gt;'); process.exit(2); }
const goc = path.resolve(process.cwd(), arg);
const site = docSite(goc);
console.log(&#96;== Kiểm site: &#36;{path.basename(goc)} (&#36;{site.trang.length} trang HTML, &#36;{site.css.length} tệp CSS) ==&#96;);
let tong = 0;
for (const n of NHOM) {
  let dat = 0;
  const dong = [];
  for (const [ma, ten, kiem] of n.luat) {
    const loi = kiem(site);
    if (!loi.length) { dat++; dong.push(&#96;  ✓ &#36;{ma} &#36;{ten}&#96;); continue; }
    dong.push(&#96;  ✗ &#36;{ma} &#36;{ten}&#96;);
    for (const l of loi.slice(0, 4)) dong.push(&#96;      - &#36;{l}&#96;);
    if (loi.length &gt; 4) dong.push(&#96;      - … và &#36;{loi.length - 4} chỗ nữa&#96;);
  }
  const d = (n.diem * dat) / n.luat.length;
  tong += d;
  console.log(&#96;[&#36;{n.ma}] &#36;{n.ten}: &#36;{d.toFixed(2)}/&#36;{n.diem.toFixed(1)}&#96;);
  for (const l of dong) console.log(l);
}
console.log(&#96;Điểm tự động: &#36;{tong.toFixed(2)} / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)&#96;);</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xanh 8/8 chưa có nghĩa là site tốt.</strong> Bộ chấm chỉ kiểm điều <em>máy đếm được</em>: có alt hay không, có nhãn hay không. Nó không biết alt=“xe” có mô tả đúng bức ảnh không, chữ liên kết có dễ hiểu không, màu có đẹp không, hay tiêu đề có hợp nội dung không. Vì vậy rubric còn 2 điểm tự chấm bằng mắt và DevTools. Cách tránh: coi bộ chấm như bước lọc đầu, không phải bản án cuối.</p></div>
<h3>Chạy lần đầu: điểm “trước khi sửa”</h3>
<p>Mở terminal ở thư mục <code>lab-1</code> (VS Code: Terminal → New Terminal) và chạy:</p>
<pre><code class="language-bash">node kiem-lab.mjs tiem-xe</code></pre>
<div class="out">== Kiểm site: tiem-xe (3 trang HTML, 1 tệp CSS) ==
[A] Khung trang: 0.00/1.0
  ✗ A1 có &lt;!DOCTYPE html&gt; ở dòng đầu
      - index.html: thiếu &lt;!DOCTYPE html&gt;
  ✗ A2 thẻ &lt;html&gt; có lang
      - index.html: &lt;html&gt; thiếu lang
  ✗ A3 có &lt;meta charset="utf-8"&gt;
      - dat-lich.html: thiếu &lt;meta charset="utf-8"&gt;
      - index.html: thiếu &lt;meta charset="utf-8"&gt;
  ✗ A4 có meta viewport
      - index.html: thiếu meta viewport
  ✗ A5 mỗi trang một &lt;title&gt; riêng, không rỗng
      - bang-gia.html, dat-lich.html, index.html: trùng &lt;title&gt; "Tiệm xe đạp"
[B] Ngữ nghĩa và tiêu đề: 0.00/1.5
  ✗ B1 có đủ header, nav, main, footer
      - index.html: thiếu &lt;header&gt;
      - index.html: thiếu &lt;nav&gt;
      - index.html: thiếu &lt;main&gt;
      - index.html: thiếu &lt;footer&gt;
  ✗ B2 không dùng &lt;div&gt; mang tên vùng thay cho thẻ ngữ nghĩa
      - index.html: &lt;div class="header"&gt; nên là thẻ ngữ nghĩa
      - index.html: &lt;div class="nav"&gt; nên là thẻ ngữ nghĩa
      - index.html: &lt;div class="main"&gt; nên là thẻ ngữ nghĩa
      - index.html: &lt;div class="footer"&gt; nên là thẻ ngữ nghĩa
  ✗ B3 đúng một &lt;h1&gt; mỗi trang
      - bang-gia.html: có 0 thẻ &lt;h1&gt;
      - index.html: có 2 thẻ &lt;h1&gt;
  ✗ B4 tiêu đề không nhảy cấp
      - bang-gia.html: tiêu đề đầu tiên là h2, không phải h1
      - index.html: nhảy cấp h1 → h4
[C] Đường dẫn và liên kết: 0.00/1.5
  ✗ C1 mọi href/src nội bộ trỏ tới tệp CÓ THẬT (đúng hoa/thường)
      - bang-gia.html: &lt;link&gt; "../css/style.css" không có tệp
      - index.html: &lt;link&gt; "css/Style.css" không có tệp (tên thật là "style.css")
      - index.html: &lt;img&gt; "img/Logo.svg" không có tệp (tên thật là "logo.svg")
      - index.html: &lt;a&gt; "dat-lich.htm" không có tệp
  ✗ C2 neo #id trỏ tới id có thật
      - bang-gia.html: "index.html#dich-vu" — index.html không có id="dich-vu"
  ✗ C3 chữ liên kết có nghĩa khi đứng một mình
      - index.html: chữ liên kết "tại đây" vô nghĩa khi đứng một mình
      - index.html: chữ liên kết "click here" vô nghĩa khi đứng một mình
  ✗ C4 target="_blank" luôn kèm rel="noopener"
      - index.html: "https://example.com/" mở tab mới mà thiếu rel="noopener"
  ✗ C5 mọi trang đều có liên kết tới mọi trang khác
      - dat-lich.html: không có liên kết tới index.html
      - index.html: không có liên kết tới dat-lich.html
…
[D] Ảnh: 0.00/1.0
[E] Bảng: 0.33/1.0
[F] Biểu mẫu: 0.00/1.0
[G] Hợp lệ, tương phản, focus: 0.20/1.0
Điểm tự động: 0.53 / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)</div>
<p>Đọc output như đọc bảng điểm: dòng <code>[A] Khung trang: 0.00/1.0</code> là điểm nhóm; mỗi dòng <code>✗ B3 …</code> là một luật trượt, dòng gạch đầu ngay dưới nói <em>tệp nào, chỗ nào</em>. Dòng cuối cho điểm tự động; con số 0.53 là điểm “trước khi sửa” của bạn (nếu bạn gõ đúng). Hai dòng đáng chú ý: ở <code>C1</code>, bộ chấm còn gợi ý “tên thật là style.css” — nó so tên <strong>có phân biệt hoa/thường</strong> như máy chủ Linux sẽ làm.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Lớp 3 — Người + DevTools</span><span class="lz-v">Ý nghĩa và trải nghiệm: alt có đúng ảnh không, bấm Tab có thấy mình ở đâu, Network có 404 không.</span></div><div class="lz-layer"><span class="lz-k">Lớp 2 — W3C Validator</span><span class="lz-v">Cú pháp theo chuẩn HTML: thẻ sai chỗ, thuộc tính không hợp lệ (bài 1.8).</span></div><div class="lz-layer"><span class="lz-k">Lớp 1 — Bộ chấm kiem-lab</span><span class="lz-v">Nhanh, chạy được hàng trăm lần: bắt lỗi cơ học trong vài giây.</span></div></div>
<p>Ba lớp kiểm bổ sung nhau; lab này dùng lớp 1 và 3, còn lớp 2 nằm ở Mốc dự án.</p>
<h3>Yêu cầu của lab (làm theo thứ tự)</h3>
<ol><li>Gõ lại site hỏng và <code>kiem-lab.mjs</code>; chạy bộ chấm và <strong>chụp/ghi lại output “trước”</strong> làm bằng chứng.</li><li>Sửa <strong>nhóm A và B</strong> (khung trang + ngữ nghĩa), chạy lại: điểm phải tăng và hai nhóm này hết ✗.</li><li>Sửa <strong>nhóm C</strong> (đường dẫn, liên kết). Sau đó mở Live Server, mở DevTools → tab Network, tải lại từng trang: <strong>không còn dòng đỏ 404</strong> nào.</li><li>Sửa <strong>nhóm D và E</strong> (ảnh, bảng). Alt phải mô tả đúng bức ảnh bằng một cụm từ có nghĩa, không phải tên tệp.</li><li>Sửa <strong>nhóm F</strong> (biểu mẫu). Bấm vào chữ “Họ tên” phải thấy con trỏ nhảy vào ô; bấm “Gửi yêu cầu” phải thật sự gửi biểu mẫu (trình duyệt chặn lại nếu ô required còn trống).</li><li>Sửa <strong>nhóm G</strong> (hợp lệ, tương phản, focus). Bấm phím Tab qua trang: luôn thấy rõ viền focus.</li><li>Đạt <strong>8.00 / 8.00</strong> điểm tự động; Console gõ <code>document.compatMode</code> trên cả 3 trang đều ra <code>"CSS1Compat"</code>.</li><li>Viết <code>BAO-CAO.md</code> (≤ 15 dòng): <strong>3 lỗi nguy hiểm nhất</strong> bạn tìm thấy — mỗi lỗi nói ai bị ảnh hưởng (người dùng đọc màn hình? khách trên điện thoại? khách ở máy chủ Linux?) và cách phòng từ đầu.</li></ol>
<div class="callout ok"><p><strong>Mẹo làm việc như dân chuyên nghiệp:</strong> sau mỗi nhóm bạn sửa xong, tự lưu một mốc bằng Git (bạn đã học Git ở khoá nền tảng, <a href="/courses/web-foundations/learn?lessonSlug=wf-1-3-git">bài 1.3</a>). Mỗi nhóm một commit nhỏ (“sửa nhóm A”, “sửa nhóm B”…) đọc lại như nhật ký, và nếu lỡ làm hỏng, quay về mốc trước chỉ mất vài giây.</p></div>
<h3>Rubric chấm (tổng 10 điểm)</h3>
<p>Điểm mỗi nhóm = điểm tối đa × (số luật đạt ÷ số luật của nhóm). Bộ chấm in sẵn con số này, bạn chỉ cần cộng thêm 2 điểm tự chấm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody><tr><td>A. Khung trang</td><td>1.0</td><td>5/5 luật A đạt</td></tr><tr><td>B. Ngữ nghĩa và tiêu đề</td><td>1.5</td><td>4/4 luật B đạt</td></tr><tr><td>C. Đường dẫn và liên kết</td><td>1.5</td><td>5/5 luật C đạt</td></tr><tr><td>D. Ảnh</td><td>1.0</td><td>3/3 luật D đạt</td></tr><tr><td>E. Bảng</td><td>1.0</td><td>3/3 luật E đạt</td></tr><tr><td>F. Biểu mẫu</td><td>1.0</td><td>4/4 luật F đạt</td></tr><tr><td>G. Hợp lệ, tương phản, focus</td><td>1.0</td><td>5/5 luật G đạt</td></tr><tr><td>Tự chấm 1 — DevTools</td><td>1.0</td><td>Network không có 404 ở cả 3 trang; <code>document.compatMode</code> = <code>"CSS1Compat"</code> ở cả 3 trang; Tab thấy rõ viền focus</td></tr><tr><td>Tự chấm 2 — Báo cáo</td><td>1.0</td><td>BAO-CAO.md nêu đúng 3 lỗi nguy hiểm + ai bị ảnh hưởng + cách phòng</td></tr><tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td></td></tr></tbody></table>
<h3>Soi bằng mắt và DevTools: những điều bộ chấm không thấy</h3>
<p>Làm các bước sau <strong>hai lần</strong>: một lần với site hỏng (trước khi sửa) và một lần với site đã sửa. Mở bằng Live Server từ thư mục <code>lab-1</code> (chuột phải <code>index.html</code> → Open with Live Server), địa chỉ sẽ dạng <code>http://127.0.0.1:5500/tiem-xe/index.html</code> (cổng có thể khác). Mở DevTools bằng F12 (Mac: Cmd+Option+I).</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Console: <code>document.compatMode</code></div><div class="lz-nsub">Gõ vào tab Console trên mỗi trang. Trang thiếu doctype (index.html hỏng) in <code>"BackCompat"</code> = Quirks Mode; trang đủ doctype in <code>"CSS1Compat"</code>. Gõ thêm <code>document.documentElement.lang</code>: trang thiếu lang in chuỗi rỗng.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Network: tìm dòng đỏ</div><div class="lz-nsub">Tải lại trang (Ctrl/Cmd+R) khi tab Network đang mở. Trang bang-gia.html hỏng xin <code>../css/style.css</code> → dòng đỏ 404 (vì từ <code>/tiem-xe/</code> đi lên một cấp là sai chỗ). Bấm “Đặt lịch” trên index.html hỏng → 404 vì tệp <code>dat-lich.htm</code> không tồn tại.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Elements: xem cây DOM</div><div class="lz-nsub">Mở index.html hỏng, tìm đoạn “Bơm vá…”: đoạn <code>&lt;p&gt;</code> bị cắt đôi — trình duyệt tự đóng <code>&lt;p&gt;</code> trước <code>&lt;div&gt;</code>, và <code>&lt;/p&gt;</code> ở cuối tạo ra một <code>&lt;p&gt;&lt;/p&gt;</code> rỗng. Đây là điều bài 1.6 gọi là “trình duyệt lặng lẽ sửa cây”.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bàn phím: phím Tab</div><div class="lz-nsub">Trên dat-lich.html hỏng, bấm Tab nhiều lần: liên kết nhận focus nhưng <strong>không thấy viền</strong> vì <code>a:focus { outline: none; </code>}. “Nút” Gửi là thẻ <code>&lt;a href="#"&gt;</code> nên bấm Enter chỉ nhảy lên đầu trang, không gửi gì.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chuột: bấm vào nhãn</div><div class="lz-nsub">Bấm vào chữ “Loại xe”: ở bản hỏng không có gì xảy ra vì <code>for="loai"</code> không khớp <code>id="loai-xe"</code>; ở bản đã sửa, ô chọn nhận focus.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Thiết bị: chế độ điện thoại</div><div class="lz-nsub">Bật Device Toolbar (Ctrl/Cmd+Shift+M) và chọn một điện thoại. Trang thiếu meta viewport (index.html hỏng) hiện như bản desktop bị thu nhỏ; trang có viewport dùng đúng độ rộng màn hình.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “trên máy tôi chạy được” chưa chắc chạy trên máy chủ.</strong> Trên Windows và macOS, hệ tệp mặc định <strong>không</strong> phân biệt hoa/thường, nên <code>css/Style.css</code> vẫn tải được tệp <code>style.css</code> và <code>img/Logo.svg</code> vẫn tìm ra <code>logo.svg</code> — Network không đỏ. Nhưng máy chủ Linux (và GitHub Pages) coi hai tên là khác nhau và trả 404, trang mất CSS và logo. Tương tự, <code>../css/style.css</code> chỉ chạy được “nhờ may” nếu thư mục gốc server đặt ngay ở <code>tiem-xe</code>. Cách tránh: viết tên tệp luôn chữ thường, dùng đường dẫn tương đối đúng độ sâu, và <strong>để bộ chấm so tên có phân biệt hoa/thường</strong> (luật C1).</p></div>
<h3>Gợi ý theo ba bậc — tự làm trước, kẹt mới mở bậc kế</h3>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul><li>Đừng sửa lung tung. Chạy bộ chấm, chọn MỘT nhóm, sửa, chạy lại. Mỗi lần điểm phải tăng; nếu giảm, bạn vừa làm hỏng thứ khác.</li><li>Mọi lỗi ở đây đã xuất hiện trong bài 1.5–1.8. Với mỗi dòng ✗ hãy hỏi: “trình duyệt, người đọc màn hình hoặc máy chủ Linux sẽ thấy gì ở chỗ này?”.</li><li>Sửa theo thứ tự A → G: khung trang sai thì mọi thứ sau đều đứng trên nền sai.</li></ul>
<h4>Bậc 2 — chỉ vào đâu để nhìn</h4>
<table><thead><tr><th>Nhóm</th><th>Nhìn vào</th></tr></thead><tbody><tr><td>A</td><td>Mấy dòng đầu của <code>index.html</code>; thẻ <code>&lt;title&gt;</code> của cả ba trang có giống nhau không?</td></tr><tr><td>B</td><td>Các <code>&lt;div class="…"&gt;</code> có tên giống một vùng trang; số thẻ <code>&lt;h1&gt;</code> trên mỗi trang; cấp tiêu đề sau <code>&lt;h1&gt;</code>.</td></tr><tr><td>C</td><td>Từng <code>href</code>/<code>src</code>: chữ hoa/thường, đuôi tệp, đang đứng ở thư mục nào; chữ nằm giữa <code>&lt;a&gt;</code> và <code>&lt;/a&gt;</code>; <code>target="_blank"</code>.</td></tr><tr><td>D–E</td><td>Từng <code>&lt;img&gt;</code> có đủ ba thuộc tính; bảng có đủ <code>&lt;caption&gt;</code>, <code>&lt;thead&gt;</code>, <code>&lt;tbody&gt;</code> và ô tiêu đề là <code>&lt;th&gt;</code> gì?</td></tr><tr><td>F</td><td>Cặp <code>for</code> ↔ <code>id</code> của từng nhãn; <code>type</code> của ô email, điện thoại; thứ dùng để gửi.</td></tr><tr><td>G</td><td>Dòng có <code>&lt;p&gt;</code> chứa khối; cặp <code>&lt;div&gt;</code>…<code>&lt;/div&gt;</code> trong dat-lich.html; hai màu trong <code>body</code> và <code>.btn</code>; dòng <code>outline</code>.</td></tr></tbody></table>
<h4>Bậc 3 — gần lời giải</h4>
<ul><li>Thêm đầu <code>index.html</code>: <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html lang="vi"&gt;</code>, <code>&lt;meta charset="utf-8"&gt;</code>, meta viewport; đặt mỗi trang một <code>&lt;title&gt;</code> nêu đúng nội dung trang.</li><li>Đổi <code>&lt;div class="header"&gt;</code> → <code>&lt;header&gt;</code>, <code>&lt;div class="nav"&gt;</code> → <code>&lt;nav&gt;</code>, <code>&lt;div class="main"&gt;</code> → <code>&lt;main&gt;</code>, <code>&lt;div class="footer"&gt;</code> → <code>&lt;footer&gt;</code> (đổi cả thẻ đóng). Gộp hai <code>&lt;h1&gt;</code> thành một <code>&lt;h1&gt;</code> và một đoạn <code>&lt;p&gt;</code>; đổi <code>&lt;h4&gt;</code> thành <code>&lt;h2&gt;</code>.</li><li><code>Style.css</code> → <code>style.css</code>; <code>Logo.svg</code> → <code>logo.svg</code>; <code>dat-lich.htm</code> → <code>dat-lich.html</code>; <code>../css/style.css</code> → <code>css/style.css</code>; thêm <code>id="dich-vu"</code> vào một tiêu đề trong index.html; chữ liên kết phải nói nó dẫn tới đâu; thêm <code>rel="noopener noreferrer"</code>; thêm liên kết còn thiếu vào mỗi <code>&lt;nav&gt;</code>.</li><li>Bảng: thêm <code>&lt;caption&gt;</code>, bọc hàng đầu trong <code>&lt;thead&gt;</code>, các hàng còn lại trong <code>&lt;tbody&gt;</code>, đổi <code>&lt;td&gt;&lt;b&gt;</code> thành <code>&lt;th scope="col"&gt;</code>. Form: mỗi ô một cặp <code>&lt;label for="x"&gt;</code> + <code>id="x"</code>; email <code>type="email"</code>, điện thoại <code>type="tel"</code>; thêm <code>required</code> cho ô bắt buộc; đổi <code>&lt;a class="btn"&gt;</code> thành <code>&lt;button type="submit"&gt;</code>; thêm <code>&lt;/div&gt;</code> còn thiếu.</li><li>CSS: đổi <code>#999999</code> thành màu đậm hơn (ví dụ <code>#333333</code>); đổi nền nút cho tối hơn; thay <code>a:focus { outline: none; </code>} bằng một viền <code>:focus-visible</code> rõ như <code>outline: 3px solid #f5a623</code>.</li></ul>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bảng dưới liệt kê từng lỗi và cách sửa. Sau bảng là bốn tệp đã sửa. Bạn không cần giống từng chữ — chỉ cần bộ chấm đạt 8.00 và DevTools sạch.</p>
<table><thead><tr><th>Nhóm</th><th>Lỗi</th><th>Cách sửa và lý do</th></tr></thead><tbody><tr><td>A</td><td>index.html thiếu doctype, lang, charset, viewport</td><td>Thêm bốn khai báo — thiếu doctype thì trình duyệt vào Quirks Mode; thiếu lang thì trình đọc màn hình không biết đọc tiếng gì; thiếu viewport thì điện thoại vẽ như desktop.</td></tr><tr><td>A</td><td>Ba trang cùng <code>&lt;title&gt;</code> “Tiệm xe đạp”</td><td>Mỗi trang một tiêu đề riêng: nó hiện trên tab, kết quả tìm kiếm và được trình đọc màn hình đọc đầu tiên.</td></tr><tr><td>B</td><td><code>&lt;div class="header|nav|main|footer"&gt;</code></td><td>Đổi thành <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;footer&gt;</code>: trình đọc màn hình cho phép nhảy giữa các vùng, và người đọc mã hiểu ngay.</td></tr><tr><td>B</td><td>Hai <code>&lt;h1&gt;</code>; <code>&lt;h1&gt;</code> → <code>&lt;h4&gt;</code>; bang-gia.html mở đầu bằng <code>&lt;h2&gt;</code></td><td>Mỗi trang đúng một <code>&lt;h1&gt;</code>; cấp tiêu đề đi từng bậc (<code>h1</code> → <code>h2</code>) vì tiêu đề là dàn ý của trang.</td></tr><tr><td>C</td><td><code>Style.css</code>, <code>Logo.svg</code> sai hoa/thường</td><td>Viết đúng chữ thường như tên tệp thật — máy chủ Linux phân biệt.</td></tr><tr><td>C</td><td><code>dat-lich.htm</code>, <code>../css/style.css</code></td><td>Đúng đuôi <code>.html</code>; bang-gia.html nằm cùng cấp với thư mục css nên dùng <code>css/style.css</code>.</td></tr><tr><td>C</td><td><code>index.html#dich-vu</code> không có đích</td><td>Thêm <code>id="dich-vu"</code> vào tiêu đề “Dịch vụ nổi bật”.</td></tr><tr><td>C</td><td>“tại đây”, “click here”; thiếu rel; menu thiếu liên kết</td><td>Chữ liên kết tự nói nó dẫn đi đâu; mở tab mới thì kèm noopener; mọi trang đều có đủ ba liên kết trong menu.</td></tr><tr><td>D</td><td>Ảnh thiếu alt; alt=“img_xe.svg”; thiếu width/height</td><td>alt mô tả nội dung ảnh; width/height giữ chỗ để trang không giật khi ảnh tải xong.</td></tr><tr><td>E</td><td>Bảng chỉ có td, không caption/thead/tbody</td><td><code>&lt;caption&gt;</code> đặt tên bảng; hàng đầu là <code>&lt;th scope="col"&gt;</code> trong <code>&lt;thead&gt;</code>; dữ liệu trong <code>&lt;tbody&gt;</code>.</td></tr><tr><td>F</td><td>Ô nhập không label, for lệch id</td><td>Cặp <code>&lt;label for="x"&gt;</code> ↔ <code>id="x"</code>: bấm nhãn là vào ô, trình đọc màn hình đọc đúng tên ô.</td></tr><tr><td>F</td><td>email <code>type="text"</code>; ô điện thoại thiếu name; “nút” là <code>&lt;a&gt;</code></td><td><code>type="email"</code>/<code>type="tel"</code>; thêm <code>name</code>; <code>&lt;button type="submit"&gt;</code> — một liên kết không gửi được biểu mẫu; thêm <code>required</code> để trình duyệt chặn ô trống.</td></tr><tr><td>G</td><td><code>&lt;div&gt;</code> trong <code>&lt;p&gt;</code>; thiếu <code>&lt;/div&gt;</code></td><td>Đưa <code>&lt;div&gt;</code> ra ngoài <code>&lt;p&gt;</code> (trình duyệt tự cắt đoạn); trong dat-lich.html bọc mỗi cặp nhãn + ô trong một <code>&lt;div&gt;</code> đóng đủ.</td></tr><tr><td>G</td><td>Chữ #999 trên trắng; nút trắng trên cam; <code>outline: none</code></td><td>Chữ #333333 trên trắng; nút nền #0b5cad; viền focus <code>3px solid</code> rõ ràng. Các cặp màu này đạt ngưỡng 4,5:1 mà bài 1.8 đã tính.</td></tr></tbody></table>
<h4>tiem-xe/index.html (đã sửa)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Tiệm xe đạp Hoà Lạc — sửa nhanh, giá sinh viên&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header class="header"&gt;
&lt;img src="img/logo.svg" width="48" height="48" alt="Logo tiệm xe đạp Hoà Lạc"&gt;
&lt;nav class="nav"&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main class="main"&gt;
&lt;h1&gt;Tiệm xe đạp Hoà Lạc&lt;/h1&gt;
&lt;p&gt;Sửa nhanh, giá sinh viên. Bơm vá, thay sên, chỉnh phanh. Cách cổng ký túc xá năm phút đi bộ.&lt;/p&gt;
&lt;div class="hero"&gt;&lt;img src="img/xe.svg" width="320" height="200" alt="Chiếc xe đạp thể thao đang chờ sửa"&gt;&lt;/div&gt;
&lt;h2 id="dich-vu"&gt;Dịch vụ nổi bật&lt;/h2&gt;
&lt;p&gt;Xem &lt;a href="bang-gia.html"&gt;bảng giá sửa chữa&lt;/a&gt; hoặc &lt;a href="dat-lich.html"&gt;đặt lịch trước&lt;/a&gt;.&lt;/p&gt;
&lt;p&gt;Nhắn Zalo cho thợ: &lt;a href="https://example.com/" target="_blank" rel="noopener noreferrer"&gt;mở Zalo của tiệm (tab mới)&lt;/a&gt;&lt;/p&gt;
&lt;/main&gt;
&lt;footer class="footer"&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/bang-gia.html (đã sửa)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Bảng giá sửa chữa — Tiệm xe đạp Hoà Lạc&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h1&gt;Bảng giá sửa chữa&lt;/h1&gt;
&lt;p&gt;Giá đã gồm công thợ, phụ tùng tính riêng. &lt;a href="index.html#dich-vu"&gt;Xem các dịch vụ&lt;/a&gt;&lt;/p&gt;
&lt;table&gt;
&lt;caption&gt;Giá một số dịch vụ sửa xe đạp&lt;/caption&gt;
&lt;thead&gt;
&lt;tr&gt;&lt;th scope="col"&gt;Dịch vụ&lt;/th&gt;&lt;th scope="col"&gt;Thời gian&lt;/th&gt;&lt;th scope="col"&gt;Giá (đồng)&lt;/th&gt;&lt;/tr&gt;
&lt;/thead&gt;
&lt;tbody&gt;
&lt;tr&gt;&lt;td&gt;Vá lốp&lt;/td&gt;&lt;td&gt;15 phút&lt;/td&gt;&lt;td&gt;20.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Thay sên&lt;/td&gt;&lt;td&gt;30 phút&lt;/td&gt;&lt;td&gt;60.000&lt;/td&gt;&lt;/tr&gt;
&lt;tr&gt;&lt;td&gt;Chỉnh phanh&lt;/td&gt;&lt;td&gt;20 phút&lt;/td&gt;&lt;td&gt;30.000&lt;/td&gt;&lt;/tr&gt;
&lt;/tbody&gt;
&lt;/table&gt;
&lt;img src="img/xe.svg" alt="Xe đạp thể thao trên giá sửa" width="320" height="200"&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/dat-lich.html (đã sửa)</h4>
<pre><code class="language-html">&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Đặt lịch sửa xe — Tiệm xe đạp Hoà Lạc&lt;/title&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;header&gt;
&lt;nav&gt;
&lt;a href="index.html"&gt;Trang chủ&lt;/a&gt;
&lt;a href="bang-gia.html"&gt;Bảng giá&lt;/a&gt;
&lt;a href="dat-lich.html"&gt;Đặt lịch&lt;/a&gt;
&lt;/nav&gt;
&lt;/header&gt;
&lt;main&gt;
&lt;h1&gt;Đặt lịch sửa xe&lt;/h1&gt;
&lt;form action="#" method="post"&gt;
&lt;div&gt;
&lt;label for="ten"&gt;Họ tên&lt;/label&gt;
&lt;input type="text" id="ten" name="ten" required&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="email"&gt;Email&lt;/label&gt;
&lt;input type="email" id="email" name="email" required&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="sdt"&gt;Số điện thoại&lt;/label&gt;
&lt;input type="tel" id="sdt" name="sdt"&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="loai-xe"&gt;Loại xe&lt;/label&gt;
&lt;select id="loai-xe" name="loai"&gt;
&lt;option&gt;Xe đạp thường&lt;/option&gt;
&lt;option&gt;Xe đạp thể thao&lt;/option&gt;
&lt;/select&gt;
&lt;/div&gt;
&lt;div&gt;
&lt;label for="ghichu"&gt;Ghi chú&lt;/label&gt;
&lt;textarea id="ghichu" name="ghichu"&gt;&lt;/textarea&gt;
&lt;/div&gt;
&lt;button type="submit" class="btn"&gt;Gửi yêu cầu&lt;/button&gt;
&lt;/form&gt;
&lt;/main&gt;
&lt;footer&gt;© 2026 Tiệm xe đạp Hoà Lạc&lt;/footer&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<h4>tiem-xe/css/style.css (đã sửa)</h4>
<pre><code class="language-css">body { font-family: Arial, sans-serif; color: #333333; background: #ffffff; margin: 0; }
.header { background: #0b5cad; color: #ffffff; padding: 12px 16px; }
.nav a { color: #ffffff; margin-right: 12px; }
.btn { background: #0b5cad; color: #ffffff; padding: 8px 16px; border: 0; }
a:focus-visible, .btn:focus-visible { outline: 3px solid #f5a623; outline-offset: 2px; }
table { border-collapse: collapse; }
td, th { border: 1px solid #999999; padding: 6px 10px; }
.footer { background: #333333; color: #cccccc; padding: 12px; }</code></pre>
<p>Chạy lại bộ chấm trên bản đã sửa:</p>
<pre><code class="language-bash">node kiem-lab.mjs tiem-xe</code></pre>
<div class="out">== Kiểm site: tiem-xe (3 trang HTML, 1 tệp CSS) ==
[A] Khung trang: 1.00/1.0
[B] Ngữ nghĩa và tiêu đề: 1.50/1.5
[C] Đường dẫn và liên kết: 1.50/1.5
[D] Ảnh: 1.00/1.0
[E] Bảng: 1.00/1.0
[F] Biểu mẫu: 1.00/1.0
[G] Hợp lệ, tương phản, focus: 1.00/1.0
Điểm tự động: 8.00 / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)</div>
<p>Hai tệp <code>img/logo.svg</code> và <code>img/xe.svg</code> giữ nguyên. Điểm tự động đã đủ 8.00; 2 điểm còn lại bạn chấm bằng DevTools (Network sạch, <code>CSS1Compat</code> ở cả ba trang, Tab thấy viền) và báo cáo của bạn.</p>
<h3>🚀 Thử thách thêm cho người giỏi</h3>
<ol><li><strong>Viết thêm một luật vào bộ chấm.</strong> Ví dụ luật H1: “liên kết chỉ chứa ảnh phải có alt khác rỗng”. Làm đúng thứ tự chuyên nghiệp: viết luật → cho nó <em>trượt</em> trên một trang cố tình sai → sửa trang → thấy luật đạt.</li><li><strong>Thêm skip link</strong> “Bỏ qua điều hướng” (liên kết đầu trang trỏ tới <code>#noi-dung</code> của <code>&lt;main&gt;</code>) và kiểm bằng phím Tab: lần Tab đầu tiên phải rơi vào nó.</li><li><strong>Chạy W3C Markup Validator</strong> trên ba trang, so với bộ chấm: lỗi nào bên này bắt được mà bên kia bỏ sót? Ghi lại bảng so sánh vào BAO-CAO.md.</li><li><strong>Đưa lên GitHub Pages</strong> (bài 1.8) bản chưa sửa rồi bản đã sửa, so sánh trang trên Internet thật với trang trên Live Server.</li><li><strong>Thêm trang thứ tư</strong> <code>lien-he.html</code> bằng quy trình đúng: chạy bộ chấm sau mỗi bước. Luật C5 sẽ ép bạn thêm liên kết tới trang mới vào menu của cả ba trang cũ — đó là nỗi đau thật của site nhiều trang và là lý do công ty dùng template/thành phần dùng chung.</li></ol>
<h3>🛠 Mốc dự án 1: khung HTML5 nhiều trang cho đề tài của bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.4. Bảng bên dưới cho biết với từng đề tài gợi ý thì mốc này nghĩa là gì; đề tài tự chọn làm theo đúng các yêu cầu chung — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Tạo một kho Git cho dự án, cấu trúc như site mẫu: <code>index.html</code> + ít nhất <strong>2 trang con</strong> (tổng ≥ 3 trang liên kết nhau), thư mục <code>css/</code>, <code>img/</code>. Tên thư mục và tệp chữ thường, không dấu.</li><li>Mỗi trang dùng khung chuẩn: <code>&lt;!DOCTYPE html&gt;</code>, <code>lang="vi"</code>, <code>charset</code>, viewport, <code>&lt;title&gt;</code> riêng, <code>&lt;header&gt;</code> + <code>&lt;nav&gt;</code> + <code>&lt;main&gt;</code> + <code>&lt;footer&gt;</code>, đúng một <code>&lt;h1&gt;</code>, tiêu đề đi từng cấp.</li><li>Menu điều hướng giống hệt nhau trên mọi trang, dùng đường dẫn tương đối đúng độ sâu (mỗi trang có liên kết tới mọi trang khác).</li><li>Có ít nhất 3 ảnh với alt đúng (ảnh trang trí thì alt rỗng), 1 bảng đúng chuẩn (caption, thead/tbody, th scope) và 1 biểu mẫu đúng chuẩn (label, type, name, required, nút gửi).</li><li>Chạy <code>node kiem-lab.mjs &lt;thư-mục-site&gt;</code> → <strong>8.00 / 8.00</strong>; chạy W3C Markup Validator trên mọi trang → <strong>không còn Error</strong> (Warning thì đọc và quyết định).</li><li>README.md gồm: tên đề tài, sơ đồ site (danh sách trang và liên kết giữa chúng), ảnh chụp output bộ chấm, 3 điều bạn rút ra từ lab.</li><li>Commit và gắn tag moc-1 cho trạng thái hoàn thành mốc.</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Đánh dấu trang hiện tại trong menu bằng <code>aria-current="page"</code> (thuộc tính ARIA báo cho trình đọc màn hình biết “đây là trang đang xem”).</li><li>Thêm skip link, và thử Tab qua toàn site chỉ bằng bàn phím mà vẫn đặt được “đơn” trên biểu mẫu.</li><li>Làm trang <code>404.html</code> riêng (GitHub Pages dùng tệp này khi người dùng vào địa chỉ không tồn tại) rồi đưa site lên GitHub Pages, mở bằng địa chỉ thật và kiểm Network.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody><tr><td>Portfolio cá nhân</td><td>3 trang: giới thiệu (index), dự án (bảng kỹ năng có caption), liên hệ (biểu mẫu); ảnh chân dung có alt đúng</td></tr><tr><td>Trang giới thiệu CLB FPTU</td><td>Giới thiệu CLB, lịch sinh hoạt hằng tuần (bảng), đăng ký thành viên (biểu mẫu); ảnh sự kiện dùng figure/figcaption</td></tr><tr><td>Quán cà phê / trà sữa</td><td>Câu chuyện quán, thực đơn (bảng giá, mỗi nhóm đồ uống một h2), đặt bàn (biểu mẫu)</td></tr><tr><td>Landing page sản phẩm công nghệ</td><td>Trang nổi bật chia section/article rõ, bảng so sánh phiên bản (th scope cả hàng lẫn cột), biểu mẫu đặt trước</td></tr><tr><td>Blog du lịch và ẩm thực</td><td>Mỗi bài viết là một article với dàn ý h1–h3 chuẩn, bảng dự trù chi phí, biểu mẫu nhận tin</td></tr><tr><td>Cổng sự kiện / hội thảo</td><td>Tổng quan, lịch trình (bảng có colspan), diễn giả (figure + figcaption), đăng ký tham dự (biểu mẫu)</td></tr><tr><td>Đề tài tự chọn</td><td>Giữ đủ ≥ 3 trang liên kết nhau và 1 bảng + 1 biểu mẫu; nếu đề tài không cần bảng/biểu mẫu thì ghi trong README cách bạn thay thế</td></tr></tbody></table>
<h3>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Tiệm xe đạp”</h3>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý: nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Site lời giải của lab chính là mốc 1 của đề tài này: ba trang, menu chung, ảnh có alt, một bảng, một biểu mẫu. Output của bộ chấm bên dưới đã chạy THẬT trên site đó (Node.js v26) và dán nguyên văn.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>index.html</code> — trang chủ</div><div class="lz-nsub">Giới thiệu tiệm, ảnh xe, đường vào bảng giá và đặt lịch.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>bang-gia.html</code> — bảng giá</div><div class="lz-nsub">Một bảng đúng chuẩn: caption, thead, tbody, th scope.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>dat-lich.html</code> — đặt lịch</div><div class="lz-nsub">Biểu mẫu có label, type email/tel, required, nút gửi.</div></div></div></div>
<pre><code class="language-bash">cd lab-1
node kiem-lab.mjs tiem-xe
git init
git add .
git commit -m "milestone 1: semantic multi-page skeleton"
git tag moc-1</code></pre>
<p>Lệnh <code>node kiem-lab.mjs tiem-xe</code> cho output ở phần lời giải (<code>8.00 / 8.00</code>). Với dự án của bạn, thay <code>tiem-xe</code> bằng thư mục site của bạn; bộ chấm đọc được bất kỳ site nào cấu trúc tương tự (các trang <code>.html</code> ở gốc, CSS trong <code>css/</code>).</p>
<h3>💡 Gợi ý cho mốc — mở từng tầng một</h3>
<ul><li>Tầng 1: vẽ sơ đồ site trên giấy (mấy trang, trang nào dẫn tới trang nào) rồi mới gõ code.</li><li>Tầng 2: dựng MỘT trang đạt 8/8 làm khuôn, rồi sao chép khuôn đó ra các trang còn lại và chỉ thay nội dung + title + h1.</li><li>Tầng 3: chạy bộ chấm sau mỗi trang mới; luật C5 sẽ nhắc bạn cập nhật menu ở mọi trang.</li></ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bộ chấm in 8.00 / 8.00 cho site của bạn, và W3C Markup Validator không báo Error nào trên mọi trang</li><li>DevTools → Network không có 404 ở cả mọi trang; Tab đi hết trang với viền focus rõ</li><li>Repo có tag moc-1 và README đủ 4 mục</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp output bộ chấm 8.00 / 8.00 và ảnh Network không có dòng đỏ</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>
<p>Muốn làm mốc này kiểu dự án thật hơn nữa với Git và cấu trúc kho mã: <a href="/courses/web-foundations/learn?lessonSlug=wf-moc-2">Mốc dự án 2 của khoá Nền tảng Lập trình Web</a>.</p>
<h3>Lab này luyện gì cho PE (bài thi thực hành 120 phút)</h3>
<p>Nội dung từng câu của PE chưa được kiểm chứng, nên đây là dạng việc <strong>thường gặp / nên chuẩn bị</strong>, không phải lời hứa “đề luôn có”. Với một bài thực hành dựng trang trong thời gian giới hạn, những lỗi hay làm mất điểm đều nằm trong lab này: <strong>sai đường dẫn ảnh/CSS, quên viewport, quên alt, form không có label, bảng thiếu thẻ tiêu đề, nộp sai tệp</strong>. Thói quen quý nhất lab tạo ra: trước khi nộp, chạy một “bộ chấm” (tay hoặc máy) qua đúng danh sách này. Chuẩn bị đầy đủ hơn nằm ở <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d6-2-on-pe">bài T.2</a> và bài <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-final-exam-pe">PE — Thi thực hành</a>; thi thử ở <a href="/exam?course=WED201c">Phòng thi WED201c</a>.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li>Khi nhận mã của người khác, việc đầu tiên không phải sửa mà là <strong>chạy các công cụ kiểm</strong> (linter HTML/CSS, bộ kiểm liên kết, Lighthouse) để có danh sách lỗi khách quan, rồi chia thành các commit nhỏ — đúng nhịp “mỗi nhóm một commit” của lab.</li><li>Các kiểm tra này thường được đặt vào CI (hệ thống tự chạy khi bạn đẩy mã): PR có lỗi cơ học như thiếu alt thì bị chặn trước khi người review mất công đọc.</li><li>Người review mã vẫn kiểm phần máy không thấy: alt có hợp nghĩa không, tiêu đề có đúng dàn ý không, thử Tab bằng bàn phím — đúng “lớp 3” trong sơ đồ ba lớp.</li></ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul><li><strong>“Vì sao dùng <code>&lt;nav&gt;</code> thay vì <code>&lt;div class="nav"&gt;</code>?”</strong> — Vì thẻ ngữ nghĩa cho trình duyệt, công cụ tìm kiếm và trình đọc màn hình biết vùng đó là gì (người dùng đọc màn hình nhảy thẳng tới vùng điều hướng), còn <code>&lt;div&gt;</code> không mang ý nghĩa nào.</li><li><strong>“Site chạy trên máy bạn nhưng lên server thì mất CSS — nguyên nhân thường gặp?”</strong> — Sai hoa/thường tên tệp, đường dẫn tuyệt đối của ổ đĩa, sai độ sâu <code>../</code>, tệp chưa được commit/đẩy lên, hoặc site nằm ở thư mục con nên đường dẫn bắt đầu bằng “/” sai.</li><li><strong>“Ngoài nhìn bằng mắt, bạn kiểm chất lượng HTML bằng cách nào?”</strong> — Validator của W3C cho cú pháp, Lighthouse/axe cho trợ năng, linter trong CI, và tự duyệt bằng bàn phím cùng DevTools Network.</li></ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Sao chép site đã sửa ra một thư mục thử, rồi <strong>phá ba chỗ</strong>: đổi <code>css/style.css</code> thành <code>css/Style.css</code> trong index.html; xoá thuộc tính <code>alt</code> của logo; chèn <code>&lt;h4&gt;Giờ mở cửa&lt;/h4&gt;</code> ngay sau <code>&lt;h1&gt;</code>.</li><li><strong>Dự đoán trước khi chạy</strong>: ghi ra giấy ba mã luật sẽ chuyển từ ✓ sang ✗ và điểm tự động mới.</li><li>Chạy bộ chấm và so với dự đoán; với mỗi dòng ✗, chỉ ra bài nào của chương 1 dạy điều đó.</li></ol><p><strong>Đạt khi:</strong> bạn dự đoán đúng cả ba mã (<code>B4</code>, <code>C1</code>, <code>D1</code>) <em>trước</em> khi chạy, và output của bạn có đúng ba dòng ✗ đó.</p></div>
<p>Kết quả mình đã chạy thật cho đúng ba thay đổi trên (chỉ giữ các dòng ✗, tiêu đề nhóm và dòng cuối):</p>
<div class="out">[A] Khung trang: 1.00/1.0
[B] Ngữ nghĩa và tiêu đề: 1.13/1.5
  ✗ B4 tiêu đề không nhảy cấp
      - index.html: nhảy cấp h1 → h4
[C] Đường dẫn và liên kết: 1.20/1.5
  ✗ C1 mọi href/src nội bộ trỏ tới tệp CÓ THẬT (đúng hoa/thường)
      - index.html: &lt;link&gt; "css/Style.css" không có tệp (tên thật là "style.css")
[D] Ảnh: 0.67/1.0
  ✗ D1 mọi &lt;img&gt; có alt
      - index.html: &lt;img src="img/logo.svg"&gt; thiếu alt
[E] Bảng: 1.00/1.0
[F] Biểu mẫu: 1.00/1.0
[G] Hợp lệ, tương phản, focus: 1.00/1.0
Điểm tự động: 6.99 / 8.00   (còn 2 điểm tự chấm bằng DevTools và báo cáo — xem rubric)</div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Lab (bài thực hành)</span><span class="v">Bài bắt bạn tự tay làm trên máy, có đề, có tiêu chí chấm, không chỉ đọc.</span></div><div class="kv"><span class="k">Milestone (mốc dự án)</span><span class="v">Một cột mốc có đầu ra nộp được trong dự án xuyên suốt; mốc 1 là khung HTML5.</span></div><div class="kv"><span class="k">Rubric (bảng tiêu chí chấm điểm)</span><span class="v">Bảng nêu từng tiêu chí, điểm tối đa và điều kiện đạt — biết trước để làm đúng.</span></div><div class="kv"><span class="k">Linter (bộ kiểm tĩnh)</span><span class="v">Công cụ đọc mã mà không chạy nó, để báo lỗi và thói quen xấu — kiem-lab.mjs là một linter nhỏ.</span></div><div class="kv"><span class="k">Case-sensitive (phân biệt hoa/thường)</span><span class="v">Style.css và style.css là hai tên khác nhau; máy chủ Linux phân biệt, Windows/macOS mặc định thì không.</span></div><div class="kv"><span class="k">Quirks Mode (chế độ tương thích ngược)</span><span class="v">Chế độ trình duyệt vào khi thiếu doctype, dựng trang theo cách cũ; document.compatMode = "BackCompat".</span></div><div class="kv"><span class="k">Sitemap (sơ đồ site)</span><span class="v">Danh sách các trang của site và liên kết giữa chúng — vẽ trước khi code.</span></div><div class="kv"><span class="k">CI (tích hợp liên tục)</span><span class="v">Hệ thống tự chạy kiểm tra mỗi khi đẩy mã lên kho.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Chương 1 gói trong bảy nhóm lỗi A–G: khung trang, ngữ nghĩa, đường dẫn, ảnh, bảng, biểu mẫu, hợp lệ/tương phản/focus.</li><li>Sửa có hệ thống: chạy bộ chấm, chọn một nhóm, sửa, chạy lại, commit — điểm phải tăng sau mỗi bước.</li><li>“Chạy trên máy tôi” chưa đủ: hoa/thường và độ sâu đường dẫn chỉ nổ lỗi trên máy chủ Linux; Network tab và bộ chấm phát hiện sớm.</li><li>Bộ chấm máy chỉ kiểm điều đếm được; ý nghĩa của alt, dàn ý tiêu đề và trải nghiệm bàn phím phải do người kiểm bằng DevTools.</li><li>Mốc dự án 1: ≥ 3 trang liên kết nhau, khung chuẩn, một bảng, một biểu mẫu, bộ chấm 8.00 và W3C Validator không Error.</li><li>Sau lab, làm <a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-10-quiz">bài 1.10 — Kiểm tra chương 1</a> để chốt chương.</li></ul>
<a class="link-card" href="https://www.coursera.org/learn/html" target="_blank" rel="noopener"><span class="lc-ico">🎓</span><span class="lc-body"><span class="lc-title">Coursera — Introduction to HTML5</span><span class="lc-sub">MOOC 1 của chuyên đề: nơi bạn lấy chứng chỉ để đủ điều kiện thi.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Debugging_HTML" target="_blank" rel="noopener"><span class="lc-ico">🛠</span><span class="lc-body"><span class="lc-title">MDN — Debugging HTML</span><span class="lc-sub">Cách đọc lỗi HTML và để trình duyệt/validator chỉ chỗ sai.</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility" target="_blank" rel="noopener"><span class="lc-ico">♿</span><span class="lc-body"><span class="lc-title">MDN — Accessibility</span><span class="lc-sub">Ôn nhóm lỗi trợ năng (alt, label, focus, tương phản) trong lab.</span></span></a>
<a class="link-card" href="https://pages.github.com/" target="_blank" rel="noopener"><span class="lc-ico">🚀</span><span class="lc-body"><span class="lc-title">GitHub Pages</span><span class="lc-sub">Nơi đưa site lên mạng miễn phí để thử thách thêm và Mốc dự án.</span></span></a>
</div>
`,
    },
    {
      title: "1.10 — Chapter 1 quiz|||1.10 — Kiểm tra Chương 1",
      slug: "wed201c-d1-10-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về URL, DOCTYPE, cây DOM, heading, đường dẫn, rowspan, label và chữ hoa/thường trên máy chủ.",
      content: `
<div class="ml-en">
<span class="eyebrow">WED201c · Chapter 1 · Lesson 1.10 · Quiz</span>
<h2>Chapter 1 quiz: eight questions to see what has stuck</h2>
<p class="lead">Eight scenario questions covering the four teaching lessons of chapter 1 (lessons 1.5 to 1.8), in lesson order. Answer from memory first, without reopening the lessons; for any wrong answer, go back to the lesson named in the explanation.</p>
<h3>Self-check before you start</h3>
<p>If you can nod to all six lines below, go ahead; for any line you are unsure about, reopen the matching lesson (in brackets) for about ten minutes.</p>
<ul>
<li>I can point out the real domain in a URL, even when an attacker inserts an <code>@</code> sign (lesson 1.5).</li>
<li>I know what the <code>&lt;!DOCTYPE html&gt;</code> line does and can check it with <code>document.compatMode</code> (lesson 1.5).</li>
<li>I can predict the DOM tree when tags are nested wrongly, and I know the browser repairs the markup instead of reporting an error (lesson 1.6).</li>
<li>I can order headings h1 to h6 without skipping levels and pick the right semantic element (lesson 1.6).</li>
<li>I can write correct relative paths (<code>./</code>, <code>../</code>, <code>/</code>) and count the cells of <code>rowspan</code>/<code>colspan</code> correctly (lesson 1.7).</li>
<li>I can connect <code>label for</code> to <code>id</code> and I know why file names must be lowercase on a Linux server (lesson 1.8).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: question 3 (the browser repairs tags).</strong> Many people pick "the div is a child of the p exactly as written" because they believe the browser keeps their markup. In fact the HTML parser never rejects markup; it silently repairs the tree, so the real tree differs from what you typed. How to avoid it: always inspect the Elements tab of DevTools, not the source.</p></div>
<h3>Chapter 1 in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lesson 1.5</span><span class="lz-t">How the web works</span><span class="lz-d">URL, HTTP, DNS, DOCTYPE, charset, lang → questions 1, 2</span></div><div class="lz-step"><span class="lz-k">Lesson 1.6</span><span class="lz-t">DOM and semantics</span><span class="lz-d">DOM tree, headings, browser repairs → questions 3, 4</span></div><div class="lz-step"><span class="lz-k">Lesson 1.7</span><span class="lz-t">Images, links, tables</span><span class="lz-d">Paths, rowspan/colspan → questions 5, 6</span></div><div class="lz-step"><span class="lz-k">Lesson 1.8</span><span class="lz-t">Accessibility and publishing</span><span class="lz-d">label for, letter case on the server → questions 7, 8</span></div></div>
<h3>Check three answers yourself with Node</h3>
<p>Three questions (1, 5, 6) can be checked with a few lines of JavaScript in Node, no browser needed. After running it you no longer have to trust the explanation, because the machine has answered. Save it as <code>01-kiem-dap-an.mjs</code> and run <code>node 01-kiem-dap-an.mjs</code>. Note for English readers: the comments and output labels in the code are in Vietnamese on purpose, so the output matches the saved <code>.txt</code> file. "Cau 1/5/6" means "Câu 1/5/6" (questions 1, 5, 6); "hostname that" is the real hostname; "phan truoc @" is the part before the <code>@</code>; "cot bi chiem boi rowspan" is the columns occupied by rowspan; "hang 2 can 2 the td" is "row 2 needs 2 <code>td</code> elements" (<code>the td</code> = the <code>td</code> tag); <code>soCot</code> is the column count and <code>biChiem</code> the occupied columns.</p>
<pre><code class="language-javascript">// Tự kiểm 3 đáp án của quiz 1.10 bằng Node (không cần DOM).

// Câu 1: tên miền thật của URL có dấu @
const u = new URL('https://fpt.edu.vn@diem-danh.example/login');
console.log('Cau 1 - hostname that:', u.hostname);
console.log('Cau 1 - userinfo (phan truoc @):', u.username);

// Câu 5: đường dẫn ../img/logo.png tính từ pages/gioi-thieu.html
const trang = 'https://site.example/pages/gioi-thieu.html';
for (const p of ['img/logo.png', './img/logo.png', '../img/logo.png', 'pages/img/logo.png']) {
  console.log('Cau 5 -', p.padEnd(20), '=&gt;', new URL(p, trang).pathname);
}

// Câu 6: đếm ô còn thiếu ở hàng 2 khi hàng 1 có rowspan
const soCot = 3;
const hang1 = [{ ten: 'A', rowspan: 2, colspan: 1 }, { ten: 'B', rowspan: 1, colspan: 1 }, { ten: 'C', rowspan: 1, colspan: 1 }];
const biChiem = hang1.filter((o) =&gt; o.rowspan &gt; 1).reduce((t, o) =&gt; t + o.colspan, 0);
console.log('Cau 6 - cot bi chiem boi rowspan:', biChiem, '=&gt; hang 2 can', soCot - biChiem, 'the td');</code></pre>
<div class="out">Cau 1 - hostname that: diem-danh.example
Cau 1 - userinfo (phan truoc @): fpt.edu.vn
Cau 5 - img/logo.png         =&gt; /pages/img/logo.png
Cau 5 - ./img/logo.png       =&gt; /pages/img/logo.png
Cau 5 - ../img/logo.png      =&gt; /img/logo.png
Cau 5 - pages/img/logo.png   =&gt; /pages/pages/img/logo.png
Cau 6 - cot bi chiem boi rowspan: 1 =&gt; hang 2 can 2 the td</div>
<p>Reading the result: the "hostname that" line shows that the part before <code>@</code> is only userinfo; the three wrong paths all land in the <code>pages/</code> folder and only <code>../img/logo.png</code> gives the correct <code>/img/logo.png</code>; and the rowspan occupies one column, so row 2 needs only 2 <code>td</code> elements.</p>
<h3>How to read your score</h3>
<p>7/8 or more: ready for chapter 2. 5–6/8: review the lesson named in the explanation of each question you missed. Below 5/8: redo the lab (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">lesson 1.9</a>) and try again. For a firmer base in semantic HTML: web-foundations course, lesson 2.3 (card below).</p>
<h3>📌 Further reading</h3>
<a class="link-card" href="/courses/web-foundations/learn?lessonSlug=wf-2-3-semantic-html">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Web Foundations 2.3 — Semantic HTML</span><span class="lc-sub">Revisit semantic elements from a job-oriented angle; supports questions 3 and 4.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — HTML</span><span class="lc-sub">Look up every element and attribute of chapter 1, with examples.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WED201c · Chương 1 · Bài 1.10 · Kiểm tra</span>
<h2>Kiểm tra chương 1: tám câu để biết điều gì đã đọng lại</h2>
<p class="lead">Tám câu tình huống phủ bốn bài dạy của chương 1 (bài 1.5 đến 1.8), theo đúng thứ tự bài. Làm bằng trí nhớ trước, chưa mở lại bài; câu nào sai thì quay về đúng bài được chỉ ra trong lời giải thích.</p>
<h3>Tự kiểm trước khi làm</h3>
<p>Nếu bạn gật đầu được với cả sáu dòng dưới đây thì cứ vào làm; dòng nào chưa chắc thì mở lại bài tương ứng (ghi trong ngoặc) khoảng mười phút.</p>
<ul>
<li>Tôi chỉ ra được tên miền thật trong một URL, kể cả khi kẻ xấu chèn dấu <code>@</code> (bài 1.5).</li>
<li>Tôi biết dòng <code>&lt;!DOCTYPE html&gt;</code> làm gì và kiểm bằng <code>document.compatMode</code> (bài 1.5).</li>
<li>Tôi đoán được cây DOM khi mã lồng thẻ sai, và biết trình duyệt tự sửa chứ không báo lỗi (bài 1.6).</li>
<li>Tôi xếp được heading h1 đến h6 không nhảy cấp, và chọn đúng thẻ ngữ nghĩa (bài 1.6).</li>
<li>Tôi viết đúng đường dẫn tương đối (<code>./</code>, <code>../</code>, <code>/</code>) và đếm đúng ô của <code>rowspan</code>/<code>colspan</code> (bài 1.7).</li>
<li>Tôi gắn được <code>label for</code> với <code>id</code> và hiểu vì sao tên tệp phải chữ thường khi đưa lên máy chủ Linux (bài 1.8).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: câu 3 (trình duyệt tự sửa thẻ).</strong> Nhiều bạn chọn "div là con của p đúng như đã viết" vì tin trình duyệt giữ nguyên mã. Thực tế bộ phân tích HTML không bao giờ từ chối mã mà lặng lẽ sửa cây, nên cây thật khác mã bạn gõ. Cách tránh: luôn soi tab Elements của DevTools, không soi mã nguồn.</p></div>
<h3>Mạch chương 1 trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bài 1.5</span><span class="lz-t">Web chạy thế nào</span><span class="lz-d">URL, HTTP, DNS, DOCTYPE, charset, lang → câu 1, 2</span></div><div class="lz-step"><span class="lz-k">Bài 1.6</span><span class="lz-t">DOM và ngữ nghĩa</span><span class="lz-d">Cây DOM, heading, trình duyệt tự sửa → câu 3, 4</span></div><div class="lz-step"><span class="lz-k">Bài 1.7</span><span class="lz-t">Ảnh, liên kết, bảng</span><span class="lz-d">Đường dẫn, rowspan/colspan → câu 5, 6</span></div><div class="lz-step"><span class="lz-k">Bài 1.8</span><span class="lz-t">Trợ năng và xuất bản</span><span class="lz-d">label for, chữ hoa/thường trên máy chủ → câu 7, 8</span></div></div>
<h3>Tự tay kiểm ba đáp án bằng Node</h3>
<p>Ba câu (1, 5, 6) kiểm được bằng vài dòng JavaScript chạy trong Node, không cần trình duyệt. Chạy xong bạn không phải tin lời giải thích nữa vì máy đã trả lời. Lưu thành <code>01-kiem-dap-an.mjs</code> rồi chạy <code>node 01-kiem-dap-an.mjs</code>.</p>
<pre><code class="language-javascript">// Tự kiểm 3 đáp án của quiz 1.10 bằng Node (không cần DOM).

// Câu 1: tên miền thật của URL có dấu @
const u = new URL('https://fpt.edu.vn@diem-danh.example/login');
console.log('Cau 1 - hostname that:', u.hostname);
console.log('Cau 1 - userinfo (phan truoc @):', u.username);

// Câu 5: đường dẫn ../img/logo.png tính từ pages/gioi-thieu.html
const trang = 'https://site.example/pages/gioi-thieu.html';
for (const p of ['img/logo.png', './img/logo.png', '../img/logo.png', 'pages/img/logo.png']) {
  console.log('Cau 5 -', p.padEnd(20), '=&gt;', new URL(p, trang).pathname);
}

// Câu 6: đếm ô còn thiếu ở hàng 2 khi hàng 1 có rowspan
const soCot = 3;
const hang1 = [{ ten: 'A', rowspan: 2, colspan: 1 }, { ten: 'B', rowspan: 1, colspan: 1 }, { ten: 'C', rowspan: 1, colspan: 1 }];
const biChiem = hang1.filter((o) =&gt; o.rowspan &gt; 1).reduce((t, o) =&gt; t + o.colspan, 0);
console.log('Cau 6 - cot bi chiem boi rowspan:', biChiem, '=&gt; hang 2 can', soCot - biChiem, 'the td');</code></pre>
<div class="out">Cau 1 - hostname that: diem-danh.example
Cau 1 - userinfo (phan truoc @): fpt.edu.vn
Cau 5 - img/logo.png         =&gt; /pages/img/logo.png
Cau 5 - ./img/logo.png       =&gt; /pages/img/logo.png
Cau 5 - ../img/logo.png      =&gt; /img/logo.png
Cau 5 - pages/img/logo.png   =&gt; /pages/pages/img/logo.png
Cau 6 - cot bi chiem boi rowspan: 1 =&gt; hang 2 can 2 the td</div>
<p>Đọc kết quả: dòng "hostname that" cho thấy phần trước <code>@</code> chỉ là userinfo; ba đường dẫn sai đều rơi vào thư mục <code>pages/</code>, chỉ <code>../img/logo.png</code> ra đúng <code>/img/logo.png</code>; còn rowspan chiếm một cột nên hàng 2 chỉ cần 2 thẻ <code>td</code>.</p>
<h3>Cách đọc điểm</h3>
<p>Đạt 7/8 trở lên: sẵn sàng sang chương 2. 5–6/8: xem lại bài được ghi trong lời giải của câu sai. Dưới 5/8: làm lại lab (<a href="/academy/courses/web-design/learn?lessonSlug=wed201c-d1-9-lab">bài 1.9</a>) rồi thử lại. Muốn nền vững hơn về HTML ngữ nghĩa: khoá web-foundations bài 2.3 (thẻ bên dưới).</p>
<h3>📌 Đọc thêm</h3>
<a class="link-card" href="/courses/web-foundations/learn?lessonSlug=wf-2-3-semantic-html">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Nền tảng Web 2.3 — HTML ngữ nghĩa</span><span class="lc-sub">Ôn lại thẻ ngữ nghĩa theo hướng đi làm, bổ trợ câu 3 và 4.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MDN — HTML</span><span class="lc-sub">Tra cứu mọi thẻ và thuộc tính của chương 1, có ví dụ.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A student receives the message \"Verify your account: https://fpt.edu.vn@diem-danh.example/login\". Which host will the browser actually connect to?|||Sinh viên nhận tin: \"Xác minh tài khoản: https://fpt.edu.vn@diem-danh.example/login\". Trình duyệt thật sự kết nối tới máy chủ nào?",
            "options": [
              "fpt.edu.vn, because it comes first|||fpt.edu.vn, vì nó đứng đầu",
              "diem-danh.example, because the host comes after the @|||diem-danh.example, vì tên miền thật nằm sau dấu @",
              "login, because it is the last word|||login, vì là từ cuối cùng",
              "https, because it is the first word|||https, vì là từ đầu tiên"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. In a URL, the part before @ is only \"userinfo\" (a username); the real host sits right after the @ and before the first single /. Option A is the trap: attackers put a trusted name first so a hurried reader trusts the link. Node's new URL(...) confirms hostname = diem-danh.example.|||B đúng. Trong URL, phần đứng trước @ chỉ là \"userinfo\" (tên đăng nhập); tên miền thật nằm ngay sau @ và trước dấu / đơn đầu tiên. A là cái bẫy: kẻ xấu đặt tên đáng tin lên đầu để người vội vàng tin link. new URL(...) của Node xác nhận hostname = diem-danh.example."
          },
          {
            "question": "A page opens with <html lang=\"vi\"> as its very first line (no DOCTYPE line). In DevTools Console, document.compatMode returns \"BackCompat\". What does this mean, and what fixes it?|||Trang bắt đầu ngay bằng <html lang=\"vi\"> (không có dòng DOCTYPE). Trong DevTools Console, document.compatMode trả về \"BackCompat\". Điều đó nghĩa là gì và sửa thế nào?",
            "options": [
              "The page uses HTML5 features; add a <meta charset> line|||Trang dùng tính năng HTML5; hãy thêm dòng <meta charset>",
              "The server is offline; reload with Ctrl+F5|||Máy chủ đang tắt; tải lại bằng Ctrl+F5",
              "The CSS file is missing; check the <link> path|||Thiếu tệp CSS; hãy kiểm tra đường dẫn <link>",
              "The browser is in Quirks Mode; add <!DOCTYPE html> as the first line|||Trình duyệt đang ở Quirks Mode; hãy thêm <!DOCTYPE html> làm dòng đầu tiên"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Without a DOCTYPE the browser falls back to Quirks Mode (old-browser behaviour, reported as \"BackCompat\"); <!DOCTYPE html> switches to Standards Mode (\"CSS1Compat\"). A is tempting because charset is also a head declaration, but it controls text encoding, not the rendering mode.|||D đúng. Thiếu DOCTYPE thì trình duyệt tụt về Quirks Mode (cách chạy của trình duyệt đời cũ, báo là \"BackCompat\"); <!DOCTYPE html> đưa về Standards Mode (\"CSS1Compat\"). A hấp dẫn vì charset cũng là khai báo đầu trang, nhưng nó quy định bảng mã chữ chứ không quy định chế độ hiển thị."
          },
          {
            "question": "Given the source <p>Xin chào <div>Tin mới</div></p>, what tree does the browser build?|||Với mã nguồn <p>Xin chào <div>Tin mới</div></p>, trình duyệt dựng ra cây nào?",
            "options": [
              "The p closes before the div, so the div is a sibling after it, and the stray </p> adds an empty p|||p đóng trước div, nên div là anh em nằm sau nó, và </p> thừa tạo thêm một p rỗng",
              "The div becomes a child of the p, exactly as written|||div trở thành con của p đúng như đã viết",
              "The browser stops and shows a syntax error on screen|||Trình duyệt dừng lại và hiện lỗi cú pháp lên màn hình",
              "The div is deleted because a p cannot be followed by a div|||div bị xoá vì sau p không được có div"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A p cannot contain a div, so the parser auto-closes the p when it meets <div>; the later </p> has no open p, so the parser creates an empty one. B is the trap: HTML never refuses your markup, it silently repairs it, so always check the Elements panel instead of trusting what you typed.|||A đúng. p không được chứa div nên bộ phân tích tự đóng p khi gặp <div>; </p> đến sau không còn p nào đang mở nên nó tạo thêm một p rỗng. B là cái bẫy: HTML không bao giờ từ chối mã của bạn mà lặng lẽ sửa, nên hãy soi bảng Elements thay vì tin vào điều mình gõ."
          },
          {
            "question": "A page has <h1>Tiệm xe</h1>, then <h2>Sản phẩm</h2>, then <h4>Giá</h4> directly under it. Which verdict is right?|||Trang có <h1>Tiệm xe</h1>, rồi <h2>Sản phẩm</h2>, rồi <h4>Giá</h4> nằm ngay dưới. Nhận xét nào đúng?",
            "options": [
              "Correct, because h4 is smaller and \"Giá\" is a small detail|||Đúng, vì h4 nhỏ hơn và \"Giá\" là chi tiết nhỏ",
              "Wrong, because every heading must be an h1|||Sai, vì mọi heading đều phải là h1",
              "The outline skips a level (h2 to h4): use h3, and shrink it with CSS if needed|||Dàn ý nhảy cấp (h2 sang h4): hãy dùng h3, muốn chữ nhỏ thì chỉnh bằng CSS",
              "Wrong, because h2 cannot come right after h1|||Sai, vì h2 không được đứng ngay sau h1"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Going down must be one level at a time (h2 then h3); the heading level describes structure, while size is CSS's job. A is the common trap of choosing a heading by how big it looks.|||C đúng. Đi xuống phải từng cấp một (h2 rồi h3); cấp heading mô tả cấu trúc, còn cỡ chữ là việc của CSS. A là cái bẫy quen thuộc: chọn heading theo độ to nhỏ nhìn thấy."
          },
          {
            "question": "Folder: site/index.html, site/pages/gioi-thieu.html, site/img/logo.png. Which src in gioi-thieu.html shows the logo?|||Thư mục: site/index.html, site/pages/gioi-thieu.html, site/img/logo.png. Trong gioi-thieu.html, src nào hiện được logo?",
            "options": [
              "img/logo.png (it would look in pages/img/)|||img/logo.png (sẽ tìm trong pages/img/)",
              "pages/img/logo.png (it would look in pages/pages/img/)|||pages/img/logo.png (sẽ tìm trong pages/pages/img/)",
              "../img/logo.png (go up one folder, then into img)|||../img/logo.png (lên một thư mục rồi vào img)",
              "./img/logo.png (it would look in pages/img/)|||./img/logo.png (sẽ tìm trong pages/img/)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. A relative path starts from the folder of the current file (pages/); ../ goes up to site/. A and D both resolve to pages/img/logo.png, the usual mistake of counting from the site root instead of from the file. Node's new URL confirms each result.|||C đúng. Đường dẫn tương đối tính từ thư mục của tệp hiện tại (pages/); ../ lên site/. A và D đều ra pages/img/logo.png, lỗi quen thuộc là đếm từ gốc site thay vì từ vị trí tệp. new URL của Node xác nhận từng kết quả."
          },
          {
            "question": "A 3-column table: row 1 is <td rowspan=\"2\">A</td><td>B</td><td>C</td>. How many <td> must row 2 contain?|||Bảng 3 cột: hàng 1 là <td rowspan=\"2\">A</td><td>B</td><td>C</td>. Hàng 2 phải có bao nhiêu thẻ <td>?",
            "options": [
              "2, because A already occupies the first column of row 2|||2, vì A đã chiếm cột đầu của hàng 2",
              "3, because every row needs a cell for every column|||3, vì hàng nào cũng cần đủ ô cho mọi cột",
              "1, because rowspan=\"2\" means two cells are merged|||1, vì rowspan=\"2\" nghĩa là gộp hai ô",
              "0, because row 2 is merged into row 1|||0, vì hàng 2 đã gộp vào hàng 1"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. rowspan stretches A downward, so it already fills column 1 of row 2; you write only the 2 remaining cells. B forgets to count cells occupied from above. Always count the occupied cells too.|||A đúng. rowspan kéo ô A xuống dưới nên nó đã chiếm cột 1 của hàng 2; bạn chỉ viết 2 ô còn lại. B quên đếm ô bị chiếm từ hàng trên. Luôn đếm cả ô bị chiếm."
          },
          {
            "question": "Screen-reader users hear only \"edit text, blank\" on the email field: <label>Email</label><input type=\"email\" id=\"email\">. What is the best fix?|||Người dùng trình đọc màn hình chỉ nghe \"edit text, blank\" ở ô email: <label>Email</label><input type=\"email\" id=\"email\">. Cách sửa tốt nhất là gì?",
            "options": [
              "Replace the label with a placeholder attribute|||Thay label bằng thuộc tính placeholder",
              "Write <label for=\"email\"> so it matches the input's id|||Viết <label for=\"email\"> để khớp với id của input",
              "Add aria-hidden=\"true\" to the input|||Thêm aria-hidden=\"true\" vào input",
              "Make the label text bigger with CSS|||Làm chữ của label to hơn bằng CSS"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. for must equal the input's id; then the label becomes the field's accessible name and clicking it focuses the field. A is tempting but a placeholder disappears while typing and is not a reliable name. C would hide the field from the screen reader entirely.|||B đúng. for phải trùng id của input; khi đó label thành tên trợ năng của ô và bấm vào label thì con trỏ nhảy vào ô. A hấp dẫn nhưng placeholder biến mất khi gõ và không phải tên đáng tin. C sẽ giấu hẳn ô khỏi trình đọc màn hình."
          },
          {
            "question": "On a Windows PC the site shows <img src=\"img/Logo.png\"> fine, but after publishing to a Linux web server the image is broken (404). The file on disk is img/logo.png. Why?|||Trên máy Windows site hiện đúng <img src=\"img/Logo.png\">, nhưng sau khi đưa lên máy chủ Linux ảnh bị hỏng (404). Tệp trên đĩa là img/logo.png. Vì sao?",
            "options": [
              "Linux cannot display PNG files|||Linux không hiển thị được tệp PNG",
              "The image is too large for the server|||Ảnh quá lớn so với máy chủ",
              "The page is missing <!DOCTYPE html>|||Trang thiếu <!DOCTYPE html>",
              "Linux paths are case-sensitive: Logo.png is not logo.png|||Đường dẫn trên Linux phân biệt hoa/thường: Logo.png khác logo.png"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Windows and macOS usually ignore letter case in file names, so the mistake stays hidden locally; Linux servers treat Logo.png and logo.png as different files. Fix: lowercase file names, no spaces or accents, and make the src match exactly. C is unrelated: DOCTYPE affects rendering mode, not file lookup.|||D đúng. Windows và macOS thường bỏ qua hoa/thường trong tên tệp nên lỗi bị che khi chạy máy mình; máy chủ Linux coi Logo.png và logo.png là hai tệp khác nhau. Cách sửa: tên tệp chữ thường, không dấu, không khoảng trắng, và src khớp từng chữ. C không liên quan: DOCTYPE ảnh hưởng chế độ hiển thị chứ không phải việc tìm tệp."
          }
        ]
      },
    },
  ],
};
